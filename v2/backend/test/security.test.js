// M3-02 (#71): cabeceras de seguridad, límite de intentos, errores del cuerpo de la petición y ReDoS.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import express from 'express'
import { bodyErrorHandler, loginLimiter, registrationLimiter, securityHeaders } from '../src/config/security.js'
import { growthDays } from '../src/data/postgres.js'

async function serve(app, fn) {
  const server = await new Promise((resolve) => { const s = app.listen(0, '127.0.0.1', () => resolve(s)) })
  try { return await fn(`http://127.0.0.1:${server.address().port}`) } finally {
    server.closeAllConnections()
    await new Promise((resolve) => server.close(resolve))
  }
}
const post = (url, body, raw) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: raw ?? JSON.stringify(body) })

test('las cabeceras de seguridad ocultan el framework y evitan la detección de tipo', async () => {
  const app = express()
  app.disable('x-powered-by')
  app.use(securityHeaders())
  app.get('/api/health', (req, res) => res.json({ status: 'ok' }))
  await serve(app, async (base) => {
    const res = await fetch(`${base}/api/health`)
    assert.equal(res.status, 200)
    assert.equal(res.headers.get('x-powered-by'), null)
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff')
    assert.equal(res.headers.get('x-frame-options'), 'SAMEORIGIN')
    assert.match(res.headers.get('strict-transport-security'), /max-age=\d+/)
  })
})

test('el login bloquea con 429 tras los intentos fallidos, solo para esa IP y ese usuario', async () => {
  const app = express()
  app.use(express.json())
  // Contraseña correcta: "buena". Cualquier otra responde 401.
  app.post('/login', loginLimiter({ limit: 3, windowMs: 60_000 }), (req, res) =>
    req.body.contrasena === 'buena' ? res.json({ ok: true }) : res.status(401).json({ error: 'Credenciales incorrectas.' }))
  await serve(app, async (base) => {
    // Los inicios de sesión correctos no cuentan.
    for (let i = 0; i < 5; i++) assert.equal((await post(`${base}/login`, { usuario: 'ana', contrasena: 'buena' })).status, 200)
    for (let i = 0; i < 3; i++) assert.equal((await post(`${base}/login`, { usuario: 'Ana ', contrasena: 'mala' })).status, 401)
    const bloqueado = await post(`${base}/login`, { usuario: 'ana', contrasena: 'buena' })
    assert.equal(bloqueado.status, 429)
    assert.match((await bloqueado.json()).error, /Demasiados intentos fallidos/)
    assert.ok(bloqueado.headers.get('retry-after'))
    // Otro usuario desde la misma red sigue pudiendo entrar.
    assert.equal((await post(`${base}/login`, { usuario: 'luis', contrasena: 'buena' })).status, 200)
  })
})

test('el registro limita la creación masiva de cuentas por IP, sin contar los intentos fallidos', async () => {
  const app = express()
  app.use(express.json())
  // El usuario "repetido" responde 409, como un nombre de usuario ya en uso.
  app.post('/registro', registrationLimiter({ limit: 2, windowMs: 60_000 }), (req, res) =>
    req.body.usuario === 'repetido' ? res.status(409).json({ error: 'En uso.' }) : res.status(201).json({ ok: true }))
  await serve(app, async (base) => {
    for (let i = 0; i < 5; i++) assert.equal((await post(`${base}/registro`, { usuario: 'repetido' })).status, 409)
    assert.equal((await post(`${base}/registro`, { usuario: 'a' })).status, 201)
    assert.equal((await post(`${base}/registro`, { usuario: 'b' })).status, 201)
    const res = await post(`${base}/registro`, { usuario: 'c' })
    assert.equal(res.status, 429)
    assert.match((await res.json()).error, /demasiadas cuentas/)
  })
})

test('un JSON inválido o demasiado grande responde 400 o 413, no 500', async () => {
  const app = express()
  app.use(express.json({ limit: '1kb' }))
  app.post('/eco', (req, res) => res.json(req.body))
  app.use(bodyErrorHandler)
  app.use((err, req, res, next) => res.status(500).json({ error: 'inesperado' })) // eslint-disable-line no-unused-vars
  await serve(app, async (base) => {
    const mal = await post(`${base}/eco`, null, '{"usuario": ')
    assert.equal(mal.status, 400)
    assert.match((await mal.json()).error, /JSON válido/)
    assert.equal((await post(`${base}/eco`, { texto: 'x'.repeat(5000) })).status, 413)
    assert.deepEqual(await (await post(`${base}/eco`, { a: 1 })).json(), { a: 1 })
  })
})

test('los días del ciclo se leen igual que antes y sin retroceso exponencial (ReDoS)', () => {
  for (const [ciclo, dias] of [['60 días', 60], ['30-45 días', 45], [' 7 - 9 Días', 9], ['90dias', 90], ['60-0 días', 0],
    ['Ciclo de 120 DÍAS aprox.', 120], ['sin dato', 60], ['', 60], [null, 60], ['45', 60], ['3 semanas', 60]]) {
    assert.equal(growthDays(ciclo), dias, String(ciclo))
  }
  // Antes, un texto largo de solo dígitos tardaba de forma cuadrática (40 000 dígitos: ~0,6 s).
  const inicio = performance.now()
  assert.equal(growthDays(`${'1 '.repeat(20000)}x`), 60)
  assert.equal(growthDays('9'.repeat(50000)), 60)
  assert.ok(performance.now() - inicio < 1000, 'el análisis debe ser lineal')
})
