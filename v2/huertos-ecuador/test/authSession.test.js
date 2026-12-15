import { test } from 'node:test'
import assert from 'node:assert/strict'
import { authenticatedFetch, guardarGremioActivo, guardarUsuarioActual, idPositivo } from '../src/authSession.js'

function browser(t) {
  const entries = new Map([['usuario_actual','usuario'],['gremio_activo','gremio'],['huerto_activo_id','1']])
  const redirects = []
  for (const [name, value] of Object.entries({
    localStorage: {
      removeItem: (key) => entries.delete(key),
      setItem: (key, value) => entries.set(key, value),
    },
    window: { location: { pathname: '/juego', replace: (url) => redirects.push(url) } },
  })) {
    const original = Object.getOwnPropertyDescriptor(globalThis, name)
    Object.defineProperty(globalThis, name, { configurable: true, value })
    t.after(() => original ? Object.defineProperty(globalThis, name, original) : delete globalThis[name])
  }
  return { entries, redirects }
}

test('el contexto conserva el ID del huerto de la API y limpia una selección anterior', (t) => {
  const { entries } = browser(t)
  guardarGremioActivo({ id: 10 }, '42')
  assert.equal(JSON.parse(entries.get('gremio_activo')).id, 10)
  assert.equal(entries.get('huerto_activo_id'), '42')

  guardarGremioActivo({ id: 10 }, null)
  assert.equal(entries.has('huerto_activo_id'), false)
  guardarGremioActivo(null, null)
  assert.equal(entries.has('gremio_activo'), false)
  assert.equal(entries.get('usuario_actual'), 'usuario')
})

test('sesión vencida: limpia el usuario anterior y regresa al login', async (t) => {
  const state = browser(t)
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(options.credentials, 'include')
    return { status: 401 }
  })
  await authenticatedFetch('/api/huertos/1')
  assert.equal(state.entries.size, 0)
  assert.deepEqual(state.redirects, ['/'])
})

test('fallo temporal del servidor: conserva la sesión y permite reintentar', async (t) => {
  const state = browser(t)
  t.mock.method(globalThis, 'fetch', async () => ({ status: 503 }))
  assert.equal((await authenticatedFetch('/api/huertos/1')).status, 503)
  assert.equal(state.entries.size, 3)
  assert.equal(state.redirects.length, 0)
})

test('idPositivo solo acepta enteros positivos (HUC-002, SonarCloud)', () => {
  for (const valido of [1, '42', 9007199254740991]) assert.equal(idPositivo(valido), Number(valido))
  for (const invalido of [0, -3, 1.5, '1/../usuarios', '', null, undefined, 'abc', Infinity, '9007199254740993']) {
    assert.equal(idPositivo(invalido), null, `aceptó ${invalido}`)
  }
})

test('el usuario y el gremio se guardan solo con sus campos conocidos y con su tipo', (t) => {
  const { entries } = browser(t)
  guardarUsuarioActual({
    id: 7, usuario: 'ana', nombre: 'Ana Pérez', rol: 'jugador', descripcion: null, puntos: 120, rango: 'Novato',
    gremioId: 3, gremioNombre: 'Los Andes', rolGremio: 'lider', huertoId: '9', extra: '<script>', puntosFalsos: 1e9,
  })
  assert.deepEqual(JSON.parse(entries.get('usuario_actual')), {
    id: 7, usuario: 'ana', nombre: 'Ana Pérez', rol: 'jugador', descripcion: null, puntos: 120, rango: 'Novato',
    gremioId: 3, gremioNombre: 'Los Andes', rolGremio: 'lider', huertoId: 9,
  })

  // Cuenta del Ministerio: no se agregan los campos del jugador que no vienen.
  guardarUsuarioActual({ id: 2, usuario: 'msp', nombre: 'Sup', rol: 'ministerio', cargo: 'Técnico' })
  assert.deepEqual(JSON.parse(entries.get('usuario_actual')), { id: 2, usuario: 'msp', nombre: 'Sup', rol: 'ministerio', cargo: 'Técnico' })

  // Un tipo inesperado se guarda como null en vez de propagarse.
  guardarUsuarioActual({ id: '1 OR 1=1', puntos: '999', nombre: { html: true } })
  assert.deepEqual(JSON.parse(entries.get('usuario_actual')), { id: null, puntos: null, nombre: null })

  guardarGremioActivo({ id: 4, nombre: 'G', areaTotal: 50, puntos: 10, ubicacion: { lat: -0.18, lng: '-78' }, direccion: 'Lat', otro: 1 }, 'x')
  assert.deepEqual(JSON.parse(entries.get('gremio_activo')), { id: 4, nombre: 'G', areaTotal: 50, puntos: 10, direccion: 'Lat', ubicacion: { lat: -0.18, lng: null } })
  assert.equal(entries.has('huerto_activo_id'), false, 'un huerto inválido no se guarda')
})
