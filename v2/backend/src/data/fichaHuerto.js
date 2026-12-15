// HU-012: ficha física verificada del huerto real. Cada visita crea una revisión nueva (historial);
// no modifica el huerto del juego, para no alterar parcelas ni cultivos existentes.
import { httpError } from './postgres.js'
import { isValidBirthDate } from './registration.js'
import { recordAudit } from './msp.js'

const ids = (rows) => rows.map((r) => ({ ...r, id: Number(r.id) }))

// Una sola consulta: dentro de la transacción de guardado las consultas van en serie, y con una base
// remota cada ida y vuelta cuesta ~100 ms. Siete consultas separadas dejaban el guardado sobre 1,5 s (HU-012).
const CATALOGOS = `SELECT
  (SELECT coalesce(json_agg(json_build_object('id',"id_diseño",'nombre',nombre) ORDER BY "id_diseño"),'[]') FROM "diseño_huerto") AS disenos,
  (SELECT coalesce(json_agg(json_build_object('padre',"id_diseño",'id',"id_subdiseño",'nombre',nombre) ORDER BY "id_subdiseño"),'[]') FROM "subdiseño_huerto") AS subdisenos,
  (SELECT coalesce(json_agg(json_build_object('id',id_cerca,'nombre',nombre) ORDER BY id_cerca),'[]') FROM cerca_seguridad) AS cercas,
  (SELECT coalesce(json_agg(json_build_object('padre',id_cerca,'id',id_subcerca,'nombre',nombre) ORDER BY id_subcerca),'[]') FROM subcerca_seguridad) AS subcercas,
  (SELECT coalesce(json_agg(json_build_object('id',id_suelo,'nombre',nombre) ORDER BY id_suelo),'[]') FROM tipo_suelo) AS suelos,
  (SELECT coalesce(json_agg(json_build_object('id',id_riego,'nombre',nombre) ORDER BY id_riego),'[]') FROM tipo_riego) AS riegos,
  (SELECT coalesce(json_agg(json_build_object('id',id_abono,'nombre',nombre) ORDER BY id_abono),'[]') FROM tipo_abono) AS abonos`

export async function readCatalogs(db) {
  const { disenos, subdisenos, cercas, subcercas, suelos, riegos, abonos } = (await db.query(CATALOGOS)).rows[0]
  const hijos = (padres, filas) => ids(padres).map((p) => ({
    ...p, hijos: ids(filas).filter((f) => Number(f.padre) === p.id).map(({ id, nombre }) => ({ id, nombre })),
  }))
  return {
    disenos: hijos(disenos, subdisenos).map(({ hijos: subdisenos, ...d }) => ({ ...d, subdisenos })),
    cercas: hijos(cercas, subcercas).map(({ hijos: subcercas, ...c }) => ({ ...c, subcercas })),
    suelos: ids(suelos),
    riegos: ids(riegos),
    abonos: ids(abonos),
  }
}

const asId = (value) => (typeof value === 'number' || (typeof value === 'string' && /^\d+$/.test(value))) && Number(value) > 0
  ? Number(value) : null

// Cada validador anota en r el valor limpio de su campo o su error.
function validarFechaVisita(b, r, now) {
  if (isValidBirthDate(b.fechaVisita, now)) r.values.fechaVisita = b.fechaVisita
  else r.errores.fechaVisita = 'Ingresa una fecha de visita válida que no sea futura.'
}

function validarArea(b, r) {
  const area = typeof b.areaM2 === 'string' && b.areaM2.trim() !== '' ? Number(b.areaM2) : b.areaM2
  // La columna guarda 2 decimales: se redondea antes de validar para que 0.001 no pase como positivo y llegue a la base como 0.00.
  const redondeada = typeof area === 'number' && Number.isFinite(area) ? Math.round(area * 100) / 100 : null
  if (redondeada !== null && redondeada >= 0.01 && redondeada <= 1_000_000) r.values.areaM2 = redondeada
  else r.errores.areaM2 = 'El área debe estar entre 0,01 y 1 000 000 m² (máximo 2 decimales).'
}

// Un elemento del catálogo y su opción dependiente: diseño y tipo, o cerca y material.
function validarPar(b, r, { lista, campo, hijos, campoHijo, falta, faltaHijo, faltaPadre }) {
  const padre = lista.find((p) => p.id === asId(b[campo]))
  if (padre) r.values[campo] = padre.id
  else r.errores[campo] = falta
  const hijo = padre?.[hijos].find((h) => h.id === asId(b[campoHijo]))
  if (hijo) r.values[campoHijo] = hijo.id
  else r.errores[campoHijo] = padre ? faltaHijo : faltaPadre
}

function validarAltitud(b, r) {
  const altitud = b.altitudMsnm === '' || b.altitudMsnm == null ? null : Number(b.altitudMsnm)
  if (altitud === null) r.values.altitudMsnm = null
  else if (Number.isInteger(altitud) && altitud >= 0 && altitud <= 6400) r.values.altitudMsnm = altitud
  else r.errores.altitudMsnm = 'La altitud debe ser un número entero entre 0 y 6400 m s. n. m.'
}

function validarObservaciones(b, r) {
  const observaciones = typeof b.observaciones === 'string' ? b.observaciones.trim() : ''
  if (b.observaciones != null && typeof b.observaciones !== 'string') r.errores.observaciones = 'Las observaciones deben ser texto.'
  else if (observaciones.length > 1000) r.errores.observaciones = 'Las observaciones admiten hasta 1000 caracteres.'
  else r.values.observaciones = observaciones || null
}

// Devuelve los valores limpios y un error por campo, para señalarlos todos a la vez.
export function validateFicha(body, catalogos, now = new Date()) {
  const b = body && typeof body === 'object' ? body : {}
  const r = { errores: {}, values: {} }
  validarFechaVisita(b, r, now)
  validarArea(b, r)
  validarPar(b, r, { lista: catalogos.disenos, campo: 'idDiseno', hijos: 'subdisenos', campoHijo: 'idSubdiseno',
    falta: 'Elige un diseño de huerto.', faltaHijo: 'Elige un tipo que pertenezca al diseño elegido.', faltaPadre: 'Elige primero el diseño.' })
  validarPar(b, r, { lista: catalogos.cercas, campo: 'idCerca', hijos: 'subcercas', campoHijo: 'idSubcerca',
    falta: 'Elige un tipo de cerca.', faltaHijo: 'Elige un material que pertenezca a la cerca elegida.', faltaPadre: 'Elige primero la cerca.' })
  for (const [campo, lista, mensaje] of [['idSuelo', catalogos.suelos, 'Elige un tipo de suelo.'],
    ['idRiego', catalogos.riegos, 'Elige un tipo de riego.'], ['idAbono', catalogos.abonos, 'Elige un tipo de abono.']]) {
    const item = lista.find((i) => i.id === asId(b[campo]))
    if (item) r.values[campo] = item.id
    else r.errores[campo] = mensaje
  }
  validarAltitud(b, r)
  validarObservaciones(b, r)
  return r
}

const SELECT_REVISION = `SELECT r.id_revision::text AS id, r.fecha_visita::text AS "fechaVisita", r.area_m2::float8 AS "areaM2",
  r."id_diseño" AS "idDiseno", r."id_subdiseño" AS "idSubdiseno", r.id_cerca AS "idCerca", r.id_subcerca AS "idSubcerca",
  r.id_suelo AS "idSuelo", r.id_riego AS "idRiego", r.id_abono AS "idAbono", r.altitud_msnm AS "altitudMsnm",
  r.observaciones, r.registrado_en AS "registradoEn", m.nombre_usuario AS "revisadoPor"
  FROM revision_huerto r JOIN usuario_ministerio m ON m.id_usuario=r.revisado_por
  WHERE r.id_huerto=$1 ORDER BY r.fecha_visita DESC, r.id_revision DESC`
const CAMPOS_ID = ['idDiseno', 'idSubdiseno', 'idCerca', 'idSubcerca', 'idSuelo', 'idRiego', 'idAbono']
const normalizar = (row) => row && Object.fromEntries(Object.entries(row).map(([k, v]) => [k, CAMPOS_ID.includes(k) ? Number(v) : v]))

export async function readFicha(db, huertoId, limite = 10) {
  const { rows } = await db.query(`${SELECT_REVISION} LIMIT ${Number(limite)}`, [huertoId])
  const revisiones = rows.map(normalizar)
  return { huertoId: Number(huertoId), vigente: revisiones[0] || null, revisiones }
}

export async function saveFicha(tx, { mspId, huertoId, body }) {
  // Serializa guardados simultáneos del mismo huerto y mantiene coherente la comparación con la anterior.
  const huerto = (await tx.query('SELECT id_huerto, id_gremio FROM huerto WHERE id_huerto=$1 FOR UPDATE', [huertoId])).rows[0]
  if (!huerto) throw httpError(404, 'Huerto no encontrado.')
  const { errores, values } = validateFicha(body, await readCatalogs(tx))
  if (Object.keys(errores).length) {
    throw Object.assign(httpError(400, 'Revisa los campos marcados.'), { campos: errores })
  }
  const anterior = normalizar((await tx.query(`${SELECT_REVISION} LIMIT 1`, [huertoId])).rows[0])
  const { rows } = await tx.query(`INSERT INTO revision_huerto(id_huerto,revisado_por,fecha_visita,area_m2,"id_diseño","id_subdiseño",
    id_cerca,id_subcerca,id_suelo,id_riego,id_abono,altitud_msnm,observaciones)
    VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING id_revision::text AS id`,
  [huertoId, mspId, values.fechaVisita, values.areaM2, values.idDiseno, values.idSubdiseno, values.idCerca,
    values.idSubcerca, values.idSuelo, values.idRiego, values.idAbono, values.altitudMsnm, values.observaciones])
  const cambios = anterior
    ? Object.fromEntries(Object.entries(values).filter(([k, v]) => anterior[k] !== v).map(([k, v]) => [k, [anterior[k], v]]))
    : null
  // Misma transacción: si la auditoría falla, la ficha no se guarda.
  await recordAudit(tx, mspId, 'registrar_ficha', Number(huerto.id_gremio), {
    huertoId, detalle: { revision: rows[0].id, primeraFicha: !anterior, cambios, ...(anterior ? {} : { valores: values }) },
  })
  return readFicha(tx, huertoId)
}
