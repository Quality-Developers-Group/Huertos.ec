// HU-011 de punta a punta: login diferenciado, /api/msp/* de solo lectura, 401/403 y auditoría.
// Se omite sin CHECKLIST_TEST_DATABASE_URL. Usa una base temporal propia y la elimina al terminar.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import express from 'express'
import session from 'express-session'
import bcrypt from 'bcryptjs'
import pg from 'pg'
import { createLogin } from '../src/controllers/auth.controller.js'
import { sessionMiddleware } from '../src/config/sessions.js'
import { createMspRouter } from '../src/routes/msp.routes.js'
import { createMinistryAccount } from '../src/data/msp.js'
import { requireUser, sendError } from '../src/data/postgres.js'
import { BASE } from './support/mspSchema.js'

const url = process.env.CHECKLIST_TEST_DATABASE_URL
const database = `gr2_msp_api_test_${process.pid}`

async function admin(sql) {
  const db = new pg.Client({ connectionString: url })
  await db.connect()
  try { await db.query(sql) } finally { await db.end() }
}

test('PostgreSQL HU-011: solo el supervisor MSP consulta gremios, sin poder jugar y quedando auditado', { skip: !url }, async () => {
  const target = new URL(url)
  assert.ok(['localhost', '127.0.0.1'].includes(target.hostname))
  assert.equal(target.pathname, '/gr2_checklist_test')
  await admin(`DROP DATABASE IF EXISTS ${database} WITH (FORCE)`)
  await admin(`CREATE DATABASE ${database}`)
  target.pathname = `/${database}`
  const pool = new pg.Pool({ connectionString: target.href, options: '-c search_path=huertos,public', max: 3 })
  let server
  try {
    await pool.query(BASE)
    for (const file of ['20261209_009_perfil_ministerio.sql', '20261209_010_ficha_auditoria_ministerio.sql']) {
      await pool.query(await readFile(new URL(`../database/migrations/${file}`, import.meta.url), 'utf8'))
    }
    const jugador = (await pool.query('INSERT INTO usuario(nombres,apellidos,contrasenia_hash) VALUES($1,$2,$3) RETURNING id_usuario',
      ['Ana', 'Paz', await bcrypt.hash('clave-jugador', 4)])).rows[0].id_usuario
    await pool.query(`INSERT INTO usuario_general(id_usuario,nombre_usuario,puntos,rango,last_seen) VALUES($1,'ana',60,'Aprendiz',now())`, [jugador])
    await pool.query(`INSERT INTO gremio VALUES(10,'Huachi',1800,60,-1.25,-78.62);
      INSERT INTO huerto VALUES(42,10);
      INSERT INTO planta VALUES(9,'Menta');
      INSERT INTO huerto_planta VALUES(42,9,'2026-12-01T10:00Z',3);
      INSERT INTO actividades VALUES('riego','Regar');`)
    await pool.query(`INSERT INTO miembro_gremio VALUES($1,10,'Maestro')`, [jugador])
    await pool.query(`INSERT INTO tareas_huerto VALUES(1,'riego',42,'2026-12-02T10:00Z',$1),(2,'riego',42,NULL,NULL)`, [jugador])
    const alta = {
      usuario: 'supervisor', nombres: 'Luis', apellidos: 'Vera', fechaNacimiento: '1990-01-31',
      genero: 'M', cargo: 'Técnico zonal', contrasena: 'clave-ministerio',
    }
    const client = await pool.connect()
    let supervisor
    try { supervisor = await createMinistryAccount(client, alta) } finally { client.release() }

    const db = { query: (text, params) => pool.query(text, params) }
    const app = express()
    app.use(express.json())
    app.use(sessionMiddleware(new session.MemoryStore()))
    app.post('/api/auth/login', createLogin({ dbQuery: db.query }))
    app.get('/api/juego', (req, res) => {
      try { res.json({ id: requireUser(req) }) } catch (error) { sendError(res, error) }
    })
    app.use('/api/msp', createMspRouter({ db, transaction: async () => { throw new Error('no se usa') } }))
    server = await new Promise((resolve) => { const s = app.listen(0, '127.0.0.1', () => resolve(s)) })
    const base = `http://127.0.0.1:${server.address().port}`

    async function entrar(usuario, contrasena) {
      const res = await fetch(`${base}/api/auth/login`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ usuario, contrasena }),
      })
      return { status: res.status, body: await res.json(), cookie: res.headers.get('set-cookie')?.split(';')[0] }
    }
    const pedir = (ruta, cookie, method = 'GET') => fetch(`${base}${ruta}`, { method, headers: cookie ? { cookie } : {} })

    for (const ruta of ['/api/msp/yo', '/api/msp/gremios', '/api/msp/gremios/10']) {
      assert.equal((await pedir(ruta)).status, 401, `anónimo en ${ruta}`)
    }
    const player = await entrar('ana', 'clave-jugador')
    assert.equal(player.body.usuario.rol, 'jugador')
    for (const ruta of ['/api/msp/yo', '/api/msp/gremios', '/api/msp/gremios/10']) {
      assert.equal((await pedir(ruta, player.cookie)).status, 403, `jugador en ${ruta}`)
    }
    assert.equal((await pedir('/api/juego', player.cookie)).status, 200)

    const msp = await entrar('SUPERVISOR', 'clave-ministerio')
    assert.equal(msp.status, 200)
    assert.equal(msp.body.usuario.rol, 'ministerio')
    assert.equal(msp.body.gremio, null)
    assert.equal((await pedir('/api/juego', msp.cookie)).status, 403, 'el supervisor no participa en el juego')

    const lista = await (await pedir('/api/msp/gremios', msp.cookie)).json()
    assert.deepEqual(lista.map((g) => [g.nombre, g.miembrosCount]), [['Huachi', 1]])
    const detalle = await (await pedir('/api/msp/gremios/10', msp.cookie)).json()
    assert.deepEqual(detalle.miembros.map((m) => [m.usuario, m.rango, m.puntos]), [['ana', 'Aprendiz', 60]])
    assert.deepEqual(detalle.cultivos.map((c) => [c.planta, c.cantidad]), [['Menta', 3]])
    assert.deepEqual(detalle.actividades.map((a) => [a.actividad, a.completadaPor]), [['Regar', 'ana']])
    assert.ok(!JSON.stringify(detalle).includes('contrasenia'))
    assert.equal((await pedir('/api/msp/gremios/999', msp.cookie)).status, 404)
    assert.equal((await pedir('/api/msp/gremios/abc', msp.cookie)).status, 400)
    assert.equal((await pedir('/api/msp/gremios/10', msp.cookie, 'DELETE')).status, 404, 'no hay rutas de escritura')

    const auditoria = (await pool.query('SELECT accion, id_gremio FROM auditoria_ministerio ORDER BY id_auditoria')).rows
    assert.deepEqual(auditoria, [{ accion: 'consultar_gremios', id_gremio: null }, { accion: 'consultar_gremio', id_gremio: '10' }])

    // Desactivar la cuenta corta el acceso aunque la sesión siga abierta.
    await pool.query('UPDATE usuario_ministerio SET activo=false WHERE id_usuario=$1', [supervisor])
    assert.equal((await pedir('/api/msp/gremios', msp.cookie)).status, 403)
    assert.equal((await entrar('supervisor', 'clave-ministerio')).status, 401)
  } finally {
    if (server) {
      server.closeAllConnections()
      await new Promise((resolve) => server.close(resolve))
    }
    await pool.end()
    await admin(`DROP DATABASE IF EXISTS ${database} WITH (FORCE)`)
  }
})
