// M1-10 (#53): migraciones 009-012 sobre un PostgreSQL aislado (el mismo servicio del CI).
// Se omite sin CHECKLIST_TEST_DATABASE_URL. Usa una base temporal propia: otras pruebas
// confirman un esquema huertos en gr2_checklist_test mientras corren en paralelo.
// Cada prueba ocurre en una transacción revertida y la base se elimina al terminar.
import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import pg from 'pg'

const url = process.env.CHECKLIST_TEST_DATABASE_URL
const files = [
  '20261209_009_perfil_ministerio.sql',
  '20261209_010_ficha_auditoria_ministerio.sql',
  '20261209_011_evidencias_huerto.sql',
  '20261209_012_sesiones_persistentes.sql',
]
const tables = ['usuario_ministerio', 'revision_huerto', 'auditoria_ministerio', 'evidencia_huerto', 'sesion_usuario']

// Subconjunto de las tablas reales (tipos y claves verificados en la base compartida).
const BASE = `CREATE SCHEMA huertos;
  SET LOCAL search_path=huertos,public;
  CREATE TABLE usuario(id_usuario bigint PRIMARY KEY, nombres varchar NOT NULL DEFAULT 'Prueba');
  CREATE TABLE usuario_general(id_usuario bigint PRIMARY KEY REFERENCES usuario(id_usuario),
    nombre_usuario text NOT NULL UNIQUE, puntos integer NOT NULL DEFAULT 0, last_seen timestamptz);
  CREATE TABLE gremio(id_gremio bigint PRIMARY KEY);
  CREATE TABLE huerto(id_huerto bigint PRIMARY KEY, id_gremio bigint NOT NULL REFERENCES gremio(id_gremio));
  CREATE TABLE provincia(id_provincia bigint PRIMARY KEY, nombre text NOT NULL);
  CREATE TABLE tipo_suelo(id_suelo bigint PRIMARY KEY);
  CREATE TABLE tipo_riego(id_riego bigint PRIMARY KEY);
  CREATE TABLE tipo_abono(id_abono bigint PRIMARY KEY);
  CREATE TABLE "subdiseño_huerto"("id_diseño" bigint, "id_subdiseño" bigint, PRIMARY KEY("id_diseño","id_subdiseño"));
  CREATE TABLE subcerca_seguridad(id_cerca bigint, id_subcerca bigint, PRIMARY KEY(id_cerca,id_subcerca));
  CREATE TABLE tareas_huerto(id_tarea bigint PRIMARY KEY);
  INSERT INTO usuario(id_usuario) VALUES (1),(2),(3),(4);
  INSERT INTO usuario_general(id_usuario,nombre_usuario) VALUES (1,'ana');
  INSERT INTO gremio VALUES (10);
  INSERT INTO huerto VALUES (42,10);
  INSERT INTO provincia VALUES (18,'Tungurahua');
  INSERT INTO tipo_suelo VALUES (1); INSERT INTO tipo_riego VALUES (1); INSERT INTO tipo_abono VALUES (1);
  INSERT INTO "subdiseño_huerto" VALUES (1,1); INSERT INTO subcerca_seguridad VALUES (1,1);
  INSERT INTO tareas_huerto VALUES (7);`

const FICHA = `INSERT INTO revision_huerto(id_huerto,revisado_por,fecha_visita,id_provincia,parroquia,area_m2,
  "id_diseño","id_subdiseño",id_cerca,id_subcerca,id_suelo,id_riego,id_abono)
  VALUES (42,$1,'2026-12-09',18,'Huachi',$2,1,$3,1,1,1,1,1)`
const EVIDENCIA = `INSERT INTO evidencia_huerto(id_huerto,subida_por,ruta_archivo,tipo_mime,tamano_bytes,
  estado,revisada_por,revisada_en,comentario_revision) VALUES (42,$1,$2,$3,$4,$5,$6,$7,$8)`

const database = `gr2_msp_test_${process.pid}`
let isolatedUrl

async function admin(sql) {
  const db = new pg.Client({ connectionString: url })
  await db.connect()
  try { await db.query(sql) } finally { await db.end() }
}

before(async () => {
  if (!url) return
  const target = new URL(url)
  assert.ok(['localhost', '127.0.0.1'].includes(target.hostname))
  assert.equal(target.pathname, '/gr2_checklist_test')
  await admin(`DROP DATABASE IF EXISTS ${database} WITH (FORCE)`)
  await admin(`CREATE DATABASE ${database}`)
  target.pathname = `/${database}`
  isolatedUrl = target.href
})

after(async () => {
  if (url) await admin(`DROP DATABASE IF EXISTS ${database} WITH (FORCE)`)
})

async function connect() {
  const db = new pg.Client({ connectionString: isolatedUrl })
  await db.connect()
  try {
    await db.query('BEGIN')
    await db.query(BASE)
    for (const file of files) {
      await db.query(await readFile(new URL(`../database/migrations/${file}`, import.meta.url), 'utf8'))
    }
    return db
  } catch (error) {
    // Sin esto la conexión queda abierta y el proceso de pruebas no termina.
    await db.end().catch(() => {})
    throw error
  }
}

// Cada intento fallido se aísla en un savepoint para no abortar la transacción de la prueba.
async function rejects(db, sql, params, code) {
  await db.query('SAVEPOINT intento')
  await assert.rejects(db.query(sql, params), (error) => {
    assert.equal(error.code, code, `${error.code}: ${error.message}`)
    return true
  })
  await db.query('ROLLBACK TO SAVEPOINT intento')
}

test('MSP 009-012: se reaplican sin cambios y todas las tablas nuevas tienen RLS', { skip: !url }, async () => {
  const db = await connect()
  try {
    for (const file of files) {
      await db.query(await readFile(new URL(`../database/migrations/${file}`, import.meta.url), 'utf8'))
    }
    const { rows } = await db.query(`SELECT relname, relrowsecurity FROM pg_class
      WHERE relnamespace='huertos'::regnamespace AND relname = ANY($1) ORDER BY relname`, [tables])
    assert.deepEqual(rows.map((r) => r.relname), [...tables].sort())
    assert.ok(rows.every((r) => r.relrowsecurity), 'RLS activo en todas las tablas nuevas')
  } finally { await db.query('ROLLBACK').catch(() => {}); await db.end() }
})

test('MSP 009: una cuenta es jugador o Ministerio, nunca ambas, con nombre único entre perfiles', { skip: !url }, async () => {
  const db = await connect()
  try {
    await db.query(`INSERT INTO usuario_ministerio(id_usuario,nombre_usuario,cargo) VALUES (2,'Inspector','Técnico MSP')`)
    // Un jugador no puede volverse Ministerio, ni al revés.
    await rejects(db, `INSERT INTO usuario_ministerio(id_usuario,nombre_usuario) VALUES (1,'otro')`, [], '23514')
    await rejects(db, `INSERT INTO usuario_general(id_usuario,nombre_usuario) VALUES (2,'jugador2')`, [], '23514')
    // El nombre no se repite entre perfiles ni cambiando mayúsculas.
    await rejects(db, `INSERT INTO usuario_ministerio(id_usuario,nombre_usuario) VALUES (3,'ANA')`, [], '23505')
    await rejects(db, `INSERT INTO usuario_general(id_usuario,nombre_usuario) VALUES (3,'inspector')`, [], '23505')
    await rejects(db, `INSERT INTO usuario_ministerio(id_usuario,nombre_usuario) VALUES (3,'INSPECTOR')`, [], '23505')
    await rejects(db, `INSERT INTO usuario_ministerio(id_usuario,nombre_usuario) VALUES (3,' con espacios ')`, [], '23514')
    // Los cambios cotidianos del jugador no se ven afectados.
    await db.query(`UPDATE usuario_general SET puntos=puntos+10, last_seen=now() WHERE id_usuario=1`)
    await db.query(`INSERT INTO usuario_general(id_usuario,nombre_usuario) VALUES (3,'beto')`)
    assert.equal((await db.query('SELECT puntos FROM usuario_general WHERE id_usuario=1')).rows[0].puntos, 10)
  } finally { await db.query('ROLLBACK').catch(() => {}); await db.end() }
})

test('MSP 010: la ficha valida datos y catálogos; la auditoría es de solo inserción', { skip: !url }, async () => {
  const db = await connect()
  try {
    await db.query(`INSERT INTO usuario_ministerio(id_usuario,nombre_usuario) VALUES (2,'inspector')`)
    await db.query(FICHA, [2, 120.5, 1])
    await rejects(db, FICHA, [2, 0, 1], '23514') // área no positiva
    await rejects(db, FICHA, [1, 50, 1], '23503') // un jugador no registra fichas
    await rejects(db, FICHA, [2, 50, 99], '23503') // subdiseño inexistente
    await db.query(FICHA, [2, 130, 1])
    const vigente = await db.query(`SELECT area_m2 FROM revision_huerto WHERE id_huerto=42
      ORDER BY fecha_visita DESC, id_revision DESC LIMIT 1`)
    assert.equal(vigente.rows[0].area_m2, '130.00', 'la revisión más reciente es la ficha vigente')

    await db.query(`INSERT INTO auditoria_ministerio(id_usuario,accion,id_gremio,detalle)
      VALUES (2,'consultar_gremio',10,'{"vista":"miembros"}')`)
    await rejects(db, `UPDATE auditoria_ministerio SET accion='otra_accion'`, [], '42501')
    await rejects(db, `DELETE FROM auditoria_ministerio`, [], '42501')
    await rejects(db, `INSERT INTO auditoria_ministerio(id_usuario,accion,detalle) VALUES (2,'consultar','[]')`, [], '23514')
    await rejects(db, `INSERT INTO auditoria_ministerio(id_usuario,accion) VALUES (2,'Accion Libre')`, [], '23514')
    await rejects(db, `INSERT INTO auditoria_ministerio(id_usuario,accion) VALUES (1,'consultar')`, [], '23503')
    assert.equal((await db.query('SELECT count(*)::int AS n FROM auditoria_ministerio')).rows[0].n, 1)
  } finally { await db.query('ROLLBACK').catch(() => {}); await db.end() }
})

test('MSP 011: evidencias con archivo seguro y revisión coherente del Ministerio', { skip: !url }, async () => {
  const db = await connect()
  try {
    await db.query(`INSERT INTO usuario_ministerio(id_usuario,nombre_usuario) VALUES (2,'inspector')`)
    const ok = ['evidencias/42/riego-1.jpg', 'image/jpeg', 2048, 'pendiente', null, null, null]
    await db.query(EVIDENCIA, [1, ...ok])
    await rejects(db, EVIDENCIA, [1, 'evidencias/42/a.gif', 'image/gif', 10, 'pendiente', null, null, null], '23514')
    await rejects(db, EVIDENCIA, [1, 'evidencias/42/b.jpg', 'image/jpeg', 6 * 1024 * 1024, 'pendiente', null, null, null], '23514')
    await rejects(db, EVIDENCIA, [1, '../secreto.jpg', 'image/jpeg', 10, 'pendiente', null, null, null], '23514')
    await rejects(db, EVIDENCIA, [1, 'evidencias/42/..', 'image/jpeg', 10, 'pendiente', null, null, null], '23514')
    await rejects(db, EVIDENCIA, [1, 'evidencias/42/c.jpg', 'image/jpeg', 10, 'aprobada', null, null, null], '23514')
    await rejects(db, EVIDENCIA, [1, 'evidencias/42/d.jpg', 'image/jpeg', 10, 'aprobada', 2, null, null], '23514')
    await rejects(db, EVIDENCIA, [1, 'evidencias/42/e.jpg', 'image/jpeg', 10, 'rechazada', 2, new Date(), ' '], '23514')
    await rejects(db, EVIDENCIA, [2, 'evidencias/42/f.jpg', 'image/jpeg', 10, 'pendiente', null, null, null], '23503')
    await rejects(db, EVIDENCIA, [1, ...ok], '23505') // misma ruta dos veces
    await db.query(`UPDATE evidencia_huerto SET estado='rechazada', revisada_por=2, revisada_en=now(),
      comentario_revision='La foto no muestra el huerto.' WHERE ruta_archivo=$1`, [ok[0]])
    const { rows } = await db.query('SELECT estado, revisada_por FROM evidencia_huerto')
    assert.deepEqual(rows, [{ estado: 'rechazada', revisada_por: '2' }])
  } finally { await db.query('ROLLBACK').catch(() => {}); await db.end() }
})

test('MSP 012: el almacén de sesiones admite el upsert y la limpieza de un store de express-session', { skip: !url }, async () => {
  const db = await connect()
  try {
    const upsert = `INSERT INTO sesion_usuario(sess,expire,sid) SELECT $1, to_timestamp($2), $3
      ON CONFLICT (sid) DO UPDATE SET sess=$1, expire=to_timestamp($2) RETURNING sid`
    const now = Math.floor(Date.now() / 1000)
    await db.query(upsert, [{ usuarioId: 5, source: 'postgres' }, now + 3600, 'abc'])
    await db.query(upsert, [{ usuarioId: 5, source: 'postgres', lastSeen: 'x' }, now + 7200, 'abc'])
    await db.query(upsert, [{ usuarioId: 6 }, now - 60, 'vencida'])
    const vigentes = await db.query('SELECT sid, sess FROM sesion_usuario WHERE expire >= to_timestamp($1)', [now])
    assert.deepEqual(vigentes.rows, [{ sid: 'abc', sess: { usuarioId: 5, source: 'postgres', lastSeen: 'x' } }])
    await db.query('DELETE FROM sesion_usuario WHERE expire < to_timestamp($1)', [now])
    assert.equal((await db.query('SELECT count(*)::int AS n FROM sesion_usuario')).rows[0].n, 1)
    const index = await db.query(`SELECT 1 FROM pg_indexes WHERE schemaname='huertos' AND indexname='sesion_usuario_expire'`)
    assert.equal(index.rowCount, 1)
  } finally { await db.query('ROLLBACK').catch(() => {}); await db.end() }
})
