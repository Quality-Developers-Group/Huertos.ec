// M2-07 (#62): las sesiones se guardan en PostgreSQL y sobreviven un reinicio del backend.
// Se omite sin CHECKLIST_TEST_DATABASE_URL. Usa una base temporal propia y la elimina al terminar.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import express from 'express'
import pg from 'pg'
import { createSessionStore, sessionMiddleware, startSession } from '../src/config/sessions.js'

const url = process.env.CHECKLIST_TEST_DATABASE_URL
const database = `gr2_sesiones_test_${process.pid}`

async function admin(sql) {
  const db = new pg.Client({ connectionString: url })
  await db.connect()
  try { await db.query(sql) } finally { await db.end() }
}

// Un "backend": almacén y servidor nuevos sobre la misma base.
async function startBackend(pool) {
  const store = await createSessionStore({ db: pool, production: true })
  const app = express()
  app.use(sessionMiddleware(store))
  app.post('/entrar', async (req, res) => { await startSession(req, 5, 'postgres'); res.end() })
  app.post('/salir', (req, res) => req.session.destroy(() => res.end()))
  app.get('/yo', (req, res) => res.status(req.session.usuarioId ? 200 : 401).json({ id: req.session.usuarioId || null }))
  const server = await new Promise((resolve) => { const s = app.listen(0, '127.0.0.1', () => resolve(s)) })
  return {
    base: `http://127.0.0.1:${server.address().port}`,
    async stop() {
      server.closeAllConnections()
      await new Promise((resolve) => server.close(resolve))
      await store.close()
    },
  }
}

test('PostgreSQL: la sesión sobrevive un reinicio y el cierre de sesión la elimina', { skip: !url }, async () => {
  const target = new URL(url)
  assert.ok(['localhost', '127.0.0.1'].includes(target.hostname))
  assert.equal(target.pathname, '/gr2_checklist_test')
  const previousSecret = process.env.SESSION_SECRET
  process.env.SESSION_SECRET = 'secreto-solo-para-esta-prueba'
  await admin(`DROP DATABASE IF EXISTS ${database} WITH (FORCE)`)
  await admin(`CREATE DATABASE ${database}`)
  target.pathname = `/${database}`
  const pool = new pg.Pool({ connectionString: target.href, max: 2 })
  let backend
  try {
    await pool.query('CREATE SCHEMA huertos')
    await pool.query(await readFile(new URL('../database/migrations/20261209_012_sesiones_persistentes.sql', import.meta.url), 'utf8'))

    backend = await startBackend(pool)
    const login = await fetch(`${backend.base}/entrar`, { method: 'POST' })
    const setCookie = login.headers.get('set-cookie')
    assert.match(setCookie, /^huertos\.sid=/)
    assert.match(setCookie, /HttpOnly/)
    assert.match(setCookie, /SameSite=Lax/)
    const headers = { cookie: setCookie.split(';')[0] }
    assert.equal((await pool.query('SELECT count(*)::int AS n FROM huertos.sesion_usuario')).rows[0].n, 1)

    await backend.stop()
    backend = await startBackend(pool)
    const despues = await fetch(`${backend.base}/yo`, { headers })
    assert.equal(despues.status, 200)
    assert.deepEqual(await despues.json(), { id: 5 })

    await fetch(`${backend.base}/salir`, { method: 'POST', headers })
    assert.equal((await fetch(`${backend.base}/yo`, { headers })).status, 401)
    assert.equal((await pool.query('SELECT count(*)::int AS n FROM huertos.sesion_usuario')).rows[0].n, 0)
  } finally {
    await backend?.stop()
    await pool.end()
    await admin(`DROP DATABASE IF EXISTS ${database} WITH (FORCE)`)
    if (previousSecret === undefined) delete process.env.SESSION_SECRET
    else process.env.SESSION_SECRET = previousSecret
  }
})
