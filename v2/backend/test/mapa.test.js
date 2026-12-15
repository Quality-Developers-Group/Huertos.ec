import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import express from 'express'
import { createMapaRouter } from '../src/routes/mapa.routes.js'

const jugador = { usuarioId: 9, rol: 'jugador', source: 'postgres' }
const ministerio = { ...jugador, rol: 'ministerio' }

async function iniciar(t, sesion, query) {
  const app = express()
  app.disable('x-powered-by')
  app.use((req, res, next) => { req.session = sesion; next() })
  app.use('/api/mapa', createMapaRouter({ query }))
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => server.close())
  return (ruta = '', method = 'GET') => fetch(`http://127.0.0.1:${server.address().port}/api/mapa/gremios${ruta}`, { method })
}

test('mapa: exige sesión y rechaza usuarios MSP desactivados', async t => {
  const sinSesion = await iniciar(t, null, assert.fail)
  assert.equal((await sinSesion()).status, 401)
  assert.equal((await sinSesion('/4/huertos')).status, 401)
  assert.equal((await sinSesion('/4/miembros')).status, 401)
  const sinPermiso = await iniciar(t, ministerio, async () => ({ rows: [] }))
  assert.equal((await sinPermiso()).status, 403)
})

test('mapa: el MSP activo deja registro de la consulta', async t => {
  const consultas = []
  const listar = await iniciar(t, ministerio, async (sql, params) => {
    consultas.push({ sql, params })
    return { rows: sql.includes('usuario_ministerio') ? [{ usuario: 'msp' }] : [] }
  })
  const res = await listar()
  assert.equal(res.status, 200)
  assert.equal(res.headers.get('cache-control'), 'no-store')
  assert.match(consultas[2].sql, /INSERT INTO auditoria_ministerio/)
  assert.deepEqual(consultas[2].params.slice(0, 2), [9, 'consultar_mapa'])
})

test('mapa: no ofrece operaciones del juego y valida el identificador antes de consultar', async t => {
  const consultar = await iniciar(t, jugador, assert.fail)
  assert.equal((await consultar('/0/huertos')).status, 400)
  assert.equal((await consultar('/abc/miembros')).status, 400)
  for (const metodo of ['POST', 'PATCH', 'DELETE']) {
    assert.equal((await consultar('/2/huertos', metodo)).status, 404)
    assert.equal((await consultar('/2/miembros', metodo)).status, 404)
  }
})

test('visita: consulta los miembros por gremio y limita los datos de presencia', async t => {
  const consultar = await iniciar(t, jugador, async (sql, params) => {
    assert.equal(params[0], 25)
    assert.match(sql, /WHERE m.id_gremio=\$1/)
    return { rows: [{ nombre: 'Andes', rol: 'Fundador', rango: 'Maestro', enLinea: true, id_usuario: 12, last_seen: new Date() }] }
  })
  const res = await consultar('/25/miembros')
  assert.equal(res.status, 200)
  assert.equal(res.headers.get('cache-control'), 'no-store')
  assert.deepEqual(await res.json(), [{ nombre: 'Andes', rol: 'Fundador', rango: 'Maestro', enLinea: true }])
})

test('visita: usa el gremio seleccionado, separa sus huertos y omite los datos internos', async t => {
  const base = { fondo: 'surcos.png', area_total: 800, num_parcelas: 6 }
  const consultas = []
  const consultar = await iniciar(t, jugador, async (sql, params) => {
    consultas.push({ sql, params })
    return { rows: [
      { ...base, id_huerto: 4, id_planta: 3, nombre_comun: 'Menta', fecha_siembra: '2026-11-01',
        observaciones: 'texto privado', zona: 1, parcela: 2, cantidad: 5, id_estado: 1 },
      { ...base, id_huerto: 8, id_planta: null },
    ] }
  })
  const res = await consultar('/37/huertos')
  const huertos = await res.json()
  assert.equal(res.status, 200)
  assert.equal(consultas.length, 1)
  assert.equal(consultas[0].params[0], 37)
  assert.match(consultas[0].sql, /WHERE h.id_gremio=\$1/)
  assert.deepEqual(huertos.map(h => h.id), ['4', '8'])
  assert.equal(huertos[0].parcelas.zonas.length, 2)
  assert.equal(huertos[0].cultivos[0].planta.nombre, 'Menta')
  assert.deepEqual(huertos[1].cultivos, [])
  assert.doesNotMatch(JSON.stringify(huertos), /texto privado|observaciones|codigo|miembros/)
})
