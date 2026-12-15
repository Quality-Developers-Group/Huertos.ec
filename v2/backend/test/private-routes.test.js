// M3-02 (#71), HUC-002: todas las rutas privadas de la API rechazan con 401 las peticiones sin sesión,
// antes de consultar la base de datos. Las rutas se leen de los routers: una ruta nueva en un router ya
// montado queda cubierta sola. Un router nuevo en server.js hace fallar la prueba hasta añadirlo a MOUNTS.
// Si una ruta debe ser pública, hay que añadirla a PUBLIC_ROUTES.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

// Una base inalcanzable: si una ruta consulta datos sin sesión, la prueba falla en vez de tocar una base real.
process.env.DATABASE_URL = 'postgres://sin:acceso@127.0.0.1:1/ninguna'

const { default: express } = await import('express')
const { default: session } = await import('express-session')
const { sessionMiddleware } = await import('../src/config/sessions.js')
const { default: authRoutes } = await import('../src/routes/auth.routes.js')
const { default: gremiosRoutes } = await import('../src/routes/gremios.routes.js')
const { default: huertosRoutes } = await import('../src/routes/huertos.routes.js')
const { default: plantasRoutes } = await import('../src/routes/plantas.routes.js')
const { default: perfilRoutes } = await import('../src/routes/perfil.routes.js')
const { default: recordatoriosRoutes } = await import('../src/routes/recordatorios.routes.js')
const { createMspRouter } = await import('../src/routes/msp.routes.js')
const { createMapaRouter } = await import('../src/routes/mapa.routes.js')
const { createEvidenciasRouter, createEvidenciasMspRouter } = await import('../src/routes/evidencias.routes.js')

const queries = []
const db = { query: async (sql) => { queries.push(sql); throw new Error('Consulta sin sesión.') } }
const transaction = async () => { queries.push('transaction'); throw new Error('Transacción sin sesión.') }
const storage = {}

// Las mismas rutas y en el mismo orden que src/server.js.
const MOUNTS = [
  ['/api/auth', authRoutes],
  ['/api/gremios', gremiosRoutes],
  ['/api/mapa', createMapaRouter(db)],
  ['/api/huertos/:id/evidencias', createEvidenciasRouter({ db, storage })],
  ['/api/huertos', huertosRoutes],
  ['/api/plantas', plantasRoutes],
  ['/api/perfil', perfilRoutes],
  ['/api/recordatorios', recordatoriosRoutes],
  ['/api/msp/evidencias', createEvidenciasMspRouter({ db, transaction, storage })],
  ['/api/msp', createMspRouter({ db, transaction })],
]

// Públicas por diseño: configuración de presencia, acceso, registro, cierre de sesión y catálogo de plantas.
const PUBLIC_ROUTES = new Set([
  'GET /api/auth/presence-config',
  'POST /api/auth/login',
  'POST /api/auth/registro',
  'POST /api/auth/logout',
  'GET /api/plantas/',
  'GET /api/plantas/:id',
])

function declaredRoutes() {
  const routes = []
  for (const [prefix, router] of MOUNTS) {
    for (const layer of router.stack) {
      if (!layer.route) continue
      for (const method of Object.keys(layer.route.methods)) {
        routes.push({ method: method.toUpperCase(), path: prefix + layer.route.path })
      }
    }
  }
  return routes
}

const concrete = (path) => path.replace(/:[A-Za-z]+\??/g, '1')

test('todas las rutas privadas responden 401 sin sesión y sin consultar la base', async () => {
  const app = express()
  app.use(express.json())
  app.use(sessionMiddleware(new session.MemoryStore()))
  for (const [prefix, router] of MOUNTS) app.use(prefix, router)

  const routes = declaredRoutes()
  const privateRoutes = routes.filter(({ method, path }) => !PUBLIC_ROUTES.has(`${method} ${path}`))
  assert.ok(privateRoutes.length >= 42, `Se esperaban al menos 42 rutas privadas y hay ${privateRoutes.length}.`)

  const server = await new Promise((resolve) => { const s = app.listen(0, '127.0.0.1', () => resolve(s)) })
  const base = `http://127.0.0.1:${server.address().port}`
  const failures = []
  try {
    for (const { method, path } of privateRoutes) {
      const before = queries.length
      const res = await fetch(base + concrete(path), {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: method === 'GET' ? undefined : '{}',
      })
      if (res.status !== 401) failures.push(`${method} ${path} respondió ${res.status}`)
      if (queries.length !== before) failures.push(`${method} ${path} consultó la base sin sesión`)
    }
  } finally {
    server.closeAllConnections()
    await new Promise((resolve) => server.close(resolve))
  }
  assert.deepEqual(failures, [])
})

test('las rutas públicas declaradas existen en los routers', () => {
  const declared = new Set(declaredRoutes().map(({ method, path }) => `${method} ${path}`))
  for (const route of PUBLIC_ROUTES) assert.ok(declared.has(route), `${route} ya no existe; quítala de PUBLIC_ROUTES.`)
})

test('la prueba monta los mismos routers que src/server.js', () => {
  const server = readFileSync(new URL('../src/server.js', import.meta.url), 'utf8')
  const mounted = [...server.matchAll(/app\.use\(\s*'(\/api[^']*)'/g)].map((m) => m[1])
  assert.deepEqual(MOUNTS.map(([prefix]) => prefix), mounted,
    'server.js monta un router que esta prueba no revisa: añádelo a MOUNTS en el mismo orden.')
})
