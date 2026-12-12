import { readFileSync, writeFileSync } from 'node:fs'

const [entrada, salida] = process.argv.slice(2)
if (!entrada || !salida) {
  console.error('Uso: node scripts/generar-carga-msp.js <JSON del MSP> <destino SQL privado>')
  process.exit(1)
}

const fuente = JSON.parse(readFileSync(entrada, 'utf8').replace(/^\uFEFF/, ''))
const grupos = [fuente.plantas_catalogo_actual, fuente.plantas_adicionales_anexo21_msp]
if (!grupos.every(grupo => Array.isArray(grupo) && grupo.length)
    || !fuente.aviso_medico_obligatorio?.trim()) {
  throw new Error('Faltan las colecciones del catálogo o el aviso editorial.')
}

const claves = new Set()
const fichas = grupos.flatMap((grupo, indice) => grupo.map(planta => {
  const nombre = planta.nombre_comun?.trim()
  const cientifico = planta.nombre_cientifico?.trim()
  const familia = planta.familia_botanica?.trim()
  if (!nombre || !cientifico || (indice === 1 && !familia)
      || !Array.isArray(planta.usos_medicinales_msp)
      || !Array.isArray(planta.contraindicaciones_msp) || !planta.fuente_msp) {
    throw new Error('El JSON contiene una ficha incompleta.')
  }
  const clave = JSON.stringify([nombre.toLowerCase(), cientifico.toLowerCase()])
  if (claves.has(clave)) throw new Error('El JSON contiene una ficha duplicada.')
  claves.add(clave)
  return {
    nombre,
    cientifico,
    alternativo: planta.nombre_alternativo_ancestral?.trim() || null,
    familia: familia?.toLowerCase() === 'compositae' ? 'Asteraceae' : familia,
    anexo: indice === 1,
    uso: {
      usos: planta.usos_medicinales_msp,
      indicaciones: planta.indicaciones_msp,
      preparacion: planta.preparacion_dosis_msp,
      contraindicaciones: planta.contraindicaciones_msp,
      cosecha: planta.cosecha_manejo_msp,
      cualidadAndina: planta.cualidad_andina,
      fuente: planta.fuente_msp,
      aviso: fuente.aviso_medico_obligatorio,
    },
  }
}))

const ddl = readFileSync(new URL('../database/migrations/20261209_007_uso_medicinal.sql', import.meta.url), 'utf8')
const json = JSON.stringify(fichas)
let etiqueta = '$datos_msp$'
while (json.includes(etiqueta)) etiqueta = etiqueta.replace(/\$$/, '_$')

writeFileSync(salida, `-- Carga privada del MSP. Ejecutar el archivo completo en el SQL Editor.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

${ddl}

CREATE TEMP TABLE carga_msp ON COMMIT DROP AS
SELECT * FROM jsonb_to_recordset(${etiqueta}${json}${etiqueta}::jsonb)
AS ficha(nombre text, cientifico text, alternativo text, familia text, anexo boolean, uso jsonb);

-- Una coincidencia exige nombre común y científico. No absorbe variantes como Ají/Pimiento.
CREATE TEMP TABLE coincidencias_msp ON COMMIT DROP AS
SELECT f.nombre, f.cientifico, p.id_planta
FROM carga_msp f
LEFT JOIN huertos.planta p
  ON lower(btrim(p.nombre_comun)) = lower(f.nombre)
 AND lower(btrim(p.nombre_cientifico)) = lower(f.cientifico);

DO $verificar$
BEGIN
  IF EXISTS (
    SELECT 1 FROM coincidencias_msp GROUP BY nombre, cientifico HAVING count(*) > 1
  ) OR EXISTS (
    SELECT 1 FROM carga_msp f JOIN coincidencias_msp c USING (nombre, cientifico)
    WHERE NOT f.anexo AND c.id_planta IS NULL
  ) THEN
    RAISE EXCEPTION 'Verifica que cada planta existente del JSON tenga una coincidencia exacta en el catálogo.';
  END IF;
  IF (SELECT count(*) FROM huertos.tipo_planta WHERE lower(btrim(nombre)) = 'planta medicinal') <> 1 THEN
    RAISE EXCEPTION 'El tipo Planta medicinal debe existir una sola vez.';
  END IF;
END
$verificar$;

LOCK TABLE huertos.familia_botanica IN SHARE ROW EXCLUSIVE MODE;
INSERT INTO huertos.familia_botanica (nombre, descripcion)
SELECT DISTINCT f.familia, 'Familia botánica registrada en el catálogo del MSP.'
FROM carga_msp f JOIN coincidencias_msp c USING (nombre, cientifico)
WHERE c.id_planta IS NULL
  AND NOT EXISTS (
    SELECT 1 FROM huertos.familia_botanica b WHERE lower(btrim(b.nombre)) = lower(f.familia)
  );

DO $familias$
BEGIN
  IF EXISTS (
    SELECT 1 FROM carga_msp f JOIN coincidencias_msp c USING (nombre, cientifico)
    WHERE c.id_planta IS NULL AND (
      SELECT count(*) FROM huertos.familia_botanica b WHERE lower(btrim(b.nombre)) = lower(f.familia)
    ) <> 1
  ) THEN
    RAISE EXCEPTION 'Cada ficha nueva debe resolver una sola familia botánica.';
  END IF;
END
$familias$;

UPDATE huertos.planta p
SET uso_medicinal = f.uso, modified_at = now()
FROM carga_msp f JOIN coincidencias_msp c USING (nombre, cientifico)
WHERE p.id_planta = c.id_planta AND p.uso_medicinal IS DISTINCT FROM f.uso;

INSERT INTO huertos.planta (
  id_familia, id_tipo_planta, nombre_comun, nombre_cientifico, nombre_alternativo,
  catalogo_activo, catalogo_referencia, region, altitud_minima, altitud_maxima, ciclo_cultivo, uso_medicinal
)
SELECT b.id_familia, t.id_tipo_planta, f.nombre, f.cientifico, f.alternativo,
  false, true, NULL, NULL, NULL, NULL, f.uso
FROM carga_msp f
JOIN coincidencias_msp c USING (nombre, cientifico)
JOIN huertos.familia_botanica b ON lower(btrim(b.nombre)) = lower(f.familia)
JOIN huertos.tipo_planta t ON lower(btrim(t.nombre)) = 'planta medicinal'
WHERE c.id_planta IS NULL;

SELECT count(*) AS fichas_msp,
       count(*) FILTER (WHERE p.catalogo_activo) AS fichas_cultivables,
       count(*) FILTER (WHERE p.catalogo_referencia) AS fichas_solo_consulta
FROM huertos.planta p JOIN carga_msp f
  ON lower(btrim(p.nombre_comun)) = lower(f.nombre)
 AND lower(btrim(p.nombre_cientifico)) = lower(f.cientifico)
 AND p.uso_medicinal = f.uso;

COMMIT;
`, { flag: 'wx' })
