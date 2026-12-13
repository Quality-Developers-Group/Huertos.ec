// M2-07 (#62): criterios de HU-001 sobre el inicio de sesión y el almacén de sesiones.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import bcrypt from 'bcryptjs'
import { createLogin } from '../src/controllers/auth.controller.js'
import { createSessionStore } from '../src/config/sessions.js'

const hash = bcrypt.hashSync('clave-correcta', 4)
const jugador = {
  id_usuario: '5', nombres: 'Ana', apellidos: 'Paz', contrasenia_hash: hash, nombre_usuario: 'ana',
  descripcion: 'Riego', puntos: 130, rango: 'Oficial', id_gremio: '10', nombre_gremio: 'Huachi',
  area_total: '1800', puntos_gremio: '420', latitud: '-1.25', longitud: '-78.62', rol_en_gremio: 'Maestro',
  id_huerto: '42', last_seen: new Date().toISOString(),
}

async function intentar(body, filas = [jugador]) {
  const login = createLogin({ dbQuery: async () => ({ rows: filas }) })
  const req = { body, session: { regenerate: (done) => done(), save: (done) => done() } }
  const res = {
    statusCode: 200,
    status(code) { this.statusCode = code; return this },
    json(data) { this.body = data; return this },
  }
  await login(req, res)
  return { req, res }
}

test('login: usuario inexistente y contraseña errónea responden exactamente igual (HU-001)', async () => {
  const sinUsuario = await intentar({ usuario: 'nadie', contrasena: 'clave-correcta' }, [])
  const malaClave = await intentar({ usuario: 'ana', contrasena: 'otra-clave' })
  for (const { req, res } of [sinUsuario, malaClave]) {
    assert.equal(res.statusCode, 401)
    assert.deepEqual(res.body, { error: 'Usuario o contraseña incorrectos.' })
    assert.equal(req.session.usuarioId, undefined)
  }
})

test('login: sin usuario o sin contraseña responde 400', async () => {
  for (const body of [{}, { usuario: 'ana' }, { contrasena: 'x' }, { usuario: '  ', contrasena: 'x' }, undefined]) {
    assert.equal((await intentar(body)).res.statusCode, 400)
  }
})

test('login: abre la sesión y devuelve el huerto, el rango y los datos reales del gremio', async () => {
  const { req, res } = await intentar({ usuario: ' ana ', contrasena: 'clave-correcta' })
  assert.equal(res.statusCode, 200)
  assert.equal(req.session.usuarioId, 5)
  assert.equal(res.body.usuario.gremioId, 10)
  assert.equal(res.body.usuario.huertoId, 42, 'el huerto no es el id del gremio')
  assert.equal(res.body.usuario.rango, 'Oficial')
  assert.equal(res.body.usuario.rolGremio, 'Miembro')
  assert.deepEqual(res.body.gremio, {
    id: 10, nombre: 'Huachi', areaTotal: 1800, puntos: 420,
    ubicacion: { lat: -1.25, lng: -78.62 }, direccion: 'Lat: -1.25, Lng: -78.62',
  })
  assert.ok(!JSON.stringify(res.body).includes(hash), 'el hash nunca sale del servidor')
})

test('login: un jugador sin gremio no recibe huerto ni gremio', async () => {
  const solo = { ...jugador, id_gremio: null, nombre_gremio: null, rol_en_gremio: null, id_huerto: null }
  const { res } = await intentar({ usuario: 'ana', contrasena: 'clave-correcta' }, [solo])
  assert.equal(res.body.usuario.gremioId, null)
  assert.equal(res.body.usuario.huertoId, null)
  assert.equal(res.body.gremio, null)
})

test('sesiones: sin la tabla, producción no arranca y desarrollo avisa y usa memoria', async (t) => {
  const db = { query: async () => ({ rows: [{ existe: false }] }) }
  await assert.rejects(createSessionStore({ db, production: true }), /migración 012/)
  const aviso = t.mock.method(console, 'warn', () => {})
  const store = await createSessionStore({ db, production: false })
  assert.equal(store.constructor.name, 'MemoryStore')
  assert.equal(aviso.mock.callCount(), 1)
})
