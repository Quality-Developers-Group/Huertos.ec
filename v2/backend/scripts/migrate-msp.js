// M1-10 (#53) y M2-09 (#64): migraciones 009-012 y 017-019 (perfil MSP, ficha, auditoría, evidencias, sesiones, altitud, rol en la auditoría y auditoría de acciones de HUC-002).
// Sin argumentos simula todo en una transacción y la revierte. --apply la confirma.
import { readFile } from 'node:fs/promises'
import { pool, schema } from '../src/config/db.js'

const apply = process.argv.includes('--apply')
const files = [
  '20261209_009_perfil_ministerio.sql',
  '20261209_010_ficha_auditoria_ministerio.sql',
  '20261209_011_evidencias_huerto.sql',
  '20261209_012_sesiones_persistentes.sql',
  '20261212_017_ficha_altitud.sql',
  '20261214_018_auditoria_rol.sql',
  '20261216_019_auditoria_acciones.sql',
]
const created = ['usuario_ministerio', 'revision_huerto', 'auditoria_ministerio', 'evidencia_huerto', 'sesion_usuario', 'auditoria_acciones']
const required = ['usuario', 'usuario_general', 'huerto', 'provincia', 'tipo_suelo', 'tipo_riego', 'tipo_abono',
  'subdiseño_huerto', 'subcerca_seguridad', 'tareas_huerto']

async function existing(db, names) {
  const { rows } = await db.query(`SELECT name FROM unnest($1::text[]) AS name
    WHERE to_regclass(format('huertos.%I', name)) IS NOT NULL`, [names])
  return rows.map((row) => row.name)
}

let db
try {
  if (schema !== 'huertos') throw new Error('Este conjunto SQL requiere DB_SCHEMA=huertos.')
  db = await pool.connect()
  await db.query('BEGIN')
  await db.query("SET LOCAL lock_timeout='5s'")
  await db.query("SET LOCAL statement_timeout='30s'")
  await db.query("SELECT pg_advisory_xact_lock(hashtext('huertos.msp.migrations'))")
  const present = await existing(db, required)
  const absent = required.filter((name) => !present.includes(name))
  if (absent.length) throw new Error(`Faltan tablas base: ${absent.join(', ')}. No se modificó nada.`)
  const before = await existing(db, created)
  console.log(before.length ? `Ya presentes: ${before.join(', ')}` : 'Ninguna tabla MSP presente.')
  for (const file of files) {
    await db.query(await readFile(new URL(`../database/migrations/${file}`, import.meta.url), 'utf8'))
  }
  const after = await existing(db, created)
  if (after.length !== created.length) throw new Error('Las tablas resultantes no coinciden con lo esperado.')
  console.log(`Tablas MSP verificadas: ${after.join(', ')}`)
  await db.query(apply ? 'COMMIT' : 'ROLLBACK')
  console.log(apply ? 'Migraciones 009-012 y 017-019 confirmadas.' : 'Simulación terminada; cambios revertidos. Usa --apply para confirmar.')
} catch (error) {
  if (db) await db.query('ROLLBACK').catch(() => {})
  console.error('No se aplicaron las migraciones MSP:', error.code || error.message)
  process.exitCode = 1
} finally {
  db?.release()
  await pool.end()
}
