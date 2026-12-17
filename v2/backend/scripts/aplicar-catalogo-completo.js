import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { createClient } from '@supabase/supabase-js'
import { checkDbConnection, transaction } from '../src/config/db.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const BUCKET = 'huertos-assets'
const BASE_URL = 'https://aceafqbfposisfmjxgkj.supabase.co/storage/v1/object/public/huertos-assets/plantas/'

const dataset = JSON.parse(
  readFileSync(path.resolve(__dirname, '../database/catalogo_63_plantas.json'), 'utf8')
)

function buildFases(p) {
  const nombres = ['Germinación', 'Plántula', 'Desarrollo', p.fase4 || 'Floración', 'Cosecha', 'Marchita']
  return nombres.map((nombre, idx) => {
    const num = idx + 1
    const obj = {
      fase: num,
      nombre,
      imagen: `${BASE_URL}${p.carpeta}/${p.prefijo}${num}.png`,
    }
    if (num === 6) obj.muerta = true
    return obj
  })
}

async function verifyBucketAssets(plantas) {
  let supabaseUrl = process.env.SUPABASE_URL
  if (!supabaseUrl && process.env.DATABASE_URL) {
    const match = process.env.DATABASE_URL.match(/postgres\.([a-zA-Z0-9_-]+):/)
    if (match) supabaseUrl = `https://${match[1]}.supabase.co`
  }
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY || process.env.SUPABASE_ANON_KEY
  if (!supabaseUrl || !supabaseKey) {
    throw new Error('Faltan credenciales de Supabase Storage en backend/.env para verificar el bucket.')
  }

  const sb = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } })
  const carpetas = [...new Set(plantas.map(p => p.carpeta))]
  const filesByFolder = new Map()

  for (const folder of carpetas) {
    const { data, error } = await sb.storage.from(BUCKET).list(`plantas/${folder}`, { limit: 50 })
    if (error) throw new Error(`Error listando bucket plantas/${folder}: ${error.message}`)
    filesByFolder.set(folder, new Set((data || []).map(f => f.name)))
  }

  const missing = []
  for (const p of plantas) {
    const set = filesByFolder.get(p.carpeta)
    for (let n = 1; n <= 6; n++) {
      const fname = `${p.prefijo}${n}.png`
      if (!set || !set.has(fname)) missing.push(`plantas/${p.carpeta}/${fname}`)
    }
  }
  if (missing.length) {
    throw new Error(`Faltan archivos en el bucket (${missing.length}): ${missing.slice(0, 10).join(', ')}`)
  }
  console.log(`[BUCKET] Verificados ${plantas.length * 6} archivos PNG en ${carpetas.length} carpetas.`)
}

function generateMigrationSql(plantas, avisoMsp) {
  const esc = (v) => v === null || v === undefined ? 'NULL' : `'${String(v).replace(/'/g, "''")}'`
  const jsonb = (obj) => `'${JSON.stringify(obj).replace(/'/g, "''")}'::jsonb`
  const lines = [
    '-- Migración 019: Catálogo completo y actualizado de 63 plantas (transaccional e idempotente)',
    '-- Generado por scripts/aplicar-catalogo-completo.js',
    'BEGIN;',
    '',
    '-- 1. Asegurar familias botánicas faltantes',
    `INSERT INTO huertos.familia_botanica (nombre, descripcion)`,
    `SELECT f.nombre, f.descripcion FROM (VALUES`,
    `  ('Amaryllidaceae', 'Familia de bulbos aromáticos como ajo y cebolla'),`,
    `  ('Amaranthaceae', 'Familia de amaranto y quínoa, granos y hojas andinas'),`,
    `  ('Caricaceae', 'Familia del chihualcán y papayas andinas'),`,
    `  ('Asparagaceae', 'Familia del penco (agave) y espárragos'),`,
    `  ('Cactaceae', 'Familia de cactus columnares andinos como San Pedro')`,
    `) AS f(nombre, descripcion)`,
    `WHERE NOT EXISTS (SELECT 1 FROM huertos.familia_botanica fb WHERE lower(btrim(fb.nombre)) = lower(f.nombre));`,
    '',
  ]

  for (const p of plantas) {
    const fases = buildFases(p)
    const img = `${BASE_URL}${p.carpeta}/${p.prefijo}5.png`
    const imgMuerta = `${BASE_URL}${p.carpeta}/${p.prefijo}6.png`
    const uso = { ...p.uso_medicinal, aviso: avisoMsp }

    lines.push(`-- ${p.nombre_comun} (${p.nombre_cientifico})`)
    lines.push(`DO $$`)
    lines.push(`DECLARE v_id BIGINT; v_fam BIGINT; v_tipo BIGINT;`)
    lines.push(`BEGIN`)
    lines.push(`  SELECT id_familia INTO v_fam FROM huertos.familia_botanica WHERE lower(btrim(nombre)) = lower(${esc(p.familia)}) LIMIT 1;`)
    lines.push(`  SELECT id_tipo_planta INTO v_tipo FROM huertos.tipo_planta WHERE lower(btrim(nombre)) = lower(${esc(p.tipo)}) LIMIT 1;`)
    lines.push(`  SELECT id_planta INTO v_id FROM huertos.planta WHERE lower(btrim(nombre_comun)) = lower(${esc(p.nombre_comun)}) AND id_planta NOT IN (1,3,4,5,6,8) LIMIT 1;`)
    lines.push(`  IF v_id IS NOT NULL THEN`)
    lines.push(`    UPDATE huertos.planta SET`)
    lines.push(`      id_familia = v_fam, id_tipo_planta = v_tipo,`)
    lines.push(`      nombre_alternativo = COALESCE(NULLIF(btrim(nombre_alternativo), ''), ${esc(p.nombre_alternativo)}),`)
    lines.push(`      region = ${esc(p.region)}, altitud_minima = ${p.altitud_minima}, altitud_maxima = ${p.altitud_maxima},`)
    lines.push(`      ciclo_cultivo = ${esc(p.ciclo_cultivo)}, descripcion = ${esc(p.descripcion)},`)
    lines.push(`      cuidados = ${jsonb(p.cuidados)}, imagen = ${esc(img)}, imagen_muerta = ${esc(imgMuerta)},`)
    lines.push(`      fases = ${jsonb(fases)}, catalogo_activo = true, catalogo_referencia = false,`)
    lines.push(`      uso_medicinal = COALESCE(uso_medicinal, '{}'::jsonb) || ${jsonb(uso)}, modified_at = now()`)
    lines.push(`    WHERE id_planta = v_id;`)
    lines.push(`  ELSE`)
    lines.push(`    INSERT INTO huertos.planta (`)
    lines.push(`      id_familia, id_tipo_planta, nombre_comun, nombre_cientifico, nombre_alternativo,`)
    lines.push(`      region, altitud_minima, altitud_maxima, ciclo_cultivo, descripcion,`)
    lines.push(`      cuidados, imagen, imagen_muerta, fases, catalogo_activo, catalogo_referencia, uso_medicinal`)
    lines.push(`    ) VALUES (`)
    lines.push(`      v_fam, v_tipo, ${esc(p.nombre_comun)}, ${esc(p.nombre_cientifico)}, ${esc(p.nombre_alternativo)},`)
    lines.push(`      ${esc(p.region)}, ${p.altitud_minima}, ${p.altitud_maxima}, ${esc(p.ciclo_cultivo)}, ${esc(p.descripcion)},`)
    lines.push(`      ${jsonb(p.cuidados)}, ${esc(img)}, ${esc(imgMuerta)}, ${jsonb(fases)}, true, false, ${jsonb(uso)}`)
    lines.push(`    );`)
    lines.push(`  END IF;`)
    lines.push(`END $$;`)
    lines.push('')
  }

  lines.push('COMMIT;')
  const outPath = path.resolve(__dirname, '../database/migrations/20261216_019_catalogo_completo_63_plantas.sql')
  writeFileSync(outPath, lines.join('\n'), 'utf8')
  console.log(`[SQL] Migración escrita en ${outPath}`)
}

async function run() {
  await checkDbConnection()
  await verifyBucketAssets(dataset.plantas)
  generateMigrationSql(dataset.plantas, dataset.aviso_msp)

  const summary = await transaction(async (db) => {
    const nuevasFamilias = [
      ['Amaryllidaceae', 'Familia de bulbos aromáticos como ajo y cebolla'],
      ['Amaranthaceae', 'Familia de amaranto y quínoa, granos y hojas andinas'],
      ['Caricaceae', 'Familia del chihualcán y papayas andinas'],
      ['Asparagaceae', 'Familia del penco (agave) y espárragos'],
      ['Cactaceae', 'Familia de cactus columnares andinos como San Pedro'],
    ]
    for (const [nombre, descripcion] of nuevasFamilias) {
      await db.query(
        `INSERT INTO huertos.familia_botanica (nombre, descripcion)
         SELECT $1, $2
         WHERE NOT EXISTS (SELECT 1 FROM huertos.familia_botanica WHERE lower(btrim(nombre)) = lower($1))`,
        [nombre, descripcion]
      )
    }

    let updated = 0
    let inserted = 0

    for (const p of dataset.plantas) {
      const famRes = await db.query(
        'SELECT id_familia FROM huertos.familia_botanica WHERE lower(btrim(nombre)) = lower($1) LIMIT 1',
        [p.familia]
      )
      const tipoRes = await db.query(
        'SELECT id_tipo_planta FROM huertos.tipo_planta WHERE lower(btrim(nombre)) = lower($1) LIMIT 1',
        [p.tipo]
      )
      if (!famRes.rows.length) throw new Error(`Familia no encontrada: ${p.familia}`)
      if (!tipoRes.rows.length) throw new Error(`Tipo de planta no encontrado: ${p.tipo}`)

      const idFamilia = famRes.rows[0].id_familia
      const idTipo = tipoRes.rows[0].id_tipo_planta
      const fases = buildFases(p)
      const img = `${BASE_URL}${p.carpeta}/${p.prefijo}5.png`
      const imgMuerta = `${BASE_URL}${p.carpeta}/${p.prefijo}6.png`
      const uso = { ...p.uso_medicinal, aviso: dataset.aviso_msp }

      const existing = await db.query(
        `SELECT id_planta FROM huertos.planta
         WHERE lower(btrim(nombre_comun)) = lower($1) AND id_planta NOT IN (1,3,4,5,6,8)
         LIMIT 1`,
        [p.nombre_comun]
      )

      if (existing.rows.length) {
        await db.query(
          `UPDATE huertos.planta SET
             id_familia = $2,
             id_tipo_planta = $3,
             nombre_alternativo = COALESCE(NULLIF(btrim(nombre_alternativo), ''), $4),
             region = $5,
             altitud_minima = $6,
             altitud_maxima = $7,
             ciclo_cultivo = $8,
             descripcion = $9,
             cuidados = $10::jsonb,
             imagen = $11,
             imagen_muerta = $12,
             fases = $13::jsonb,
             catalogo_activo = true,
             catalogo_referencia = false,
             uso_medicinal = COALESCE(uso_medicinal, '{}'::jsonb) || $14::jsonb,
             modified_at = now()
           WHERE id_planta = $1`,
          [
            existing.rows[0].id_planta,
            idFamilia,
            idTipo,
            p.nombre_alternativo,
            p.region,
            p.altitud_minima,
            p.altitud_maxima,
            p.ciclo_cultivo,
            p.descripcion,
            JSON.stringify(p.cuidados),
            img,
            imgMuerta,
            JSON.stringify(fases),
            JSON.stringify(uso),
          ]
        )
        updated++
      } else {
        await db.query(
          `INSERT INTO huertos.planta (
             id_familia, id_tipo_planta, nombre_comun, nombre_cientifico, nombre_alternativo,
             region, altitud_minima, altitud_maxima, ciclo_cultivo, descripcion,
             cuidados, imagen, imagen_muerta, fases, catalogo_activo, catalogo_referencia, uso_medicinal
           ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb,$12,$13,$14::jsonb,true,false,$15::jsonb)`,
          [
            idFamilia,
            idTipo,
            p.nombre_comun,
            p.nombre_cientifico,
            p.nombre_alternativo,
            p.region,
            p.altitud_minima,
            p.altitud_maxima,
            p.ciclo_cultivo,
            p.descripcion,
            JSON.stringify(p.cuidados),
            img,
            imgMuerta,
            JSON.stringify(fases),
            JSON.stringify(uso),
          ]
        )
        inserted++
      }
    }

    // Validación estricta dentro de la transacción antes de COMMIT
    const check = await db.query(`
      SELECT
        count(*) FILTER (WHERE catalogo_activo) AS activas,
        count(*) FILTER (WHERE catalogo_referencia) AS referencias,
        count(*) FILTER (WHERE id_planta IN (1,3,4,5,6,8) AND NOT catalogo_activo AND NOT catalogo_referencia) AS retiradas_intactas,
        count(*) FILTER (WHERE catalogo_activo AND (
          NULLIF(btrim(region), '') IS NULL
          OR altitud_minima IS NULL OR altitud_maxima IS NULL OR altitud_minima >= altitud_maxima
          OR ciclo_cultivo IS NULL OR ciclo_cultivo !~* '[0-9]+[[:space:]]*d[ií]as'
          OR NULLIF(btrim(descripcion), '') IS NULL
          OR jsonb_array_length(COALESCE(cuidados->'suelo', '[]'::jsonb)) = 0
          OR jsonb_array_length(COALESCE(cuidados->'ambiente', '[]'::jsonb)) = 0
          OR jsonb_array_length(COALESCE(cuidados->'abono', '[]'::jsonb)) = 0
          OR jsonb_array_length(COALESCE(cuidados->'extras', '[]'::jsonb)) = 0
          OR NULLIF(btrim(imagen), '') IS NULL
          OR NULLIF(btrim(imagen_muerta), '') IS NULL
          OR jsonb_array_length(COALESCE(fases, '[]'::jsonb)) <> 6
          OR NULLIF(btrim(uso_medicinal->>'cualidadAndina'), '') IS NULL
          OR jsonb_array_length(COALESCE(uso_medicinal->'partesUsadas', '[]'::jsonb)) = 0
          OR jsonb_array_length(COALESCE(uso_medicinal->'formasPreparacion', '[]'::jsonb)) = 0
          OR jsonb_array_length(COALESCE(uso_medicinal->'indicacionesEstructuradas', '[]'::jsonb)) = 0
          OR jsonb_array_length(COALESCE(uso_medicinal->'usos', '[]'::jsonb)) = 0
          OR jsonb_array_length(COALESCE(uso_medicinal->'contraindicaciones', '[]'::jsonb)) = 0
          OR NULLIF(btrim(uso_medicinal->>'aviso'), '') IS NULL
          OR NULLIF(btrim(uso_medicinal->>'fuente'), '') IS NULL
        )) AS incompletas
      FROM huertos.planta
    `)
    const row = check.rows[0]
    if (Number(row.activas) !== 63 || Number(row.referencias) !== 0 || Number(row.retiradas_intactas) !== 6 || Number(row.incompletas) !== 0) {
      throw new Error(`Validación transaccional falló: ${JSON.stringify(row)}`)
    }
    return { updated, inserted, ...row }
  })

  console.log('[TX COMMITTED]', summary)
  process.exit(0)
}

run().catch((err) => {
  console.error('[TX ROLLED BACK]', err.message)
  process.exit(1)
})
