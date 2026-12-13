import { test } from 'node:test'
import assert from 'node:assert/strict'
import { advertenciaAltitud, consultarElevacion, exigirConfirmacionAltitud, registrarAltitudPendiente } from '../src/data/elevacion.js'

test('respeta ambos límites, admite cero y conserva rangos desconocidos sin alerta', () => {
  for (const metros of [0, 1000, 1400]) assert.equal(advertenciaAltitud(metros, '0', '1400'), null)
  for (const metros of [null, '', ' ', undefined]) assert.equal(advertenciaAltitud(metros, 800, 1400), null)
  assert.equal(advertenciaAltitud(2850, null, 1400), null)
  assert.equal(advertenciaAltitud(2850, 1500, 1400), null)
  assert.deepEqual(advertenciaAltitud(-1, 0, 1400), { huerto: -1, minima: 0, maxima: 1400 })
})

test('exige confirmación exacta para la advertencia vigente', () => {
  const planta = { altitud_minima: '0', altitud_maxima: '1400' }
  for (const confirmacion of [undefined, true, { huerto: 2850, minima: 0, maxima: 1500 }]) {
    assert.throws(() => exigirConfirmacionAltitud(2850, planta, confirmacion), {
      status: 409, advertenciaAltitud: { huerto: 2850, minima: 0, maxima: 1400 },
    })
  }
  assert.doesNotThrow(() => exigirConfirmacionAltitud(2850, planta, { huerto: 2850, minima: 0, maxima: 1400 }))
})

test('consulta coordenadas válidas y degrada a null con HTTP, JSON o timeout fallido', async () => {
  const noLlamar = () => assert.fail('no enviar coordenadas inválidas')
  assert.equal(await consultarElevacion(null, 0, noLlamar), null)
  assert.equal(await consultarElevacion(91, -78, noLlamar), null)
  assert.equal(await consultarElevacion(0, '-79', async (url, options) => {
    assert.equal(url.pathname, '/v1/elevation')
    assert.equal(url.searchParams.get('latitude'), '0')
    assert.equal(url.searchParams.get('longitude'), '-79')
    assert.ok(options.signal instanceof AbortSignal)
    return Response.json({ elevation: [0] })
  }), 0)
  for (const respuesta of [new Response(null, { status: 503 }), Response.json({ elevation: [] }), new Response('INVALID')]) {
    assert.equal(await consultarElevacion(0, -79, async () => respuesta), null)
  }
  assert.equal(await consultarElevacion(0, -79, async () => { throw new DOMException('Tiempo agotado', 'TimeoutError') }), null)
})

test('conserva la altitud existente y persiste pendientes con coordenadas verificadas', async () => {
  const gremio = { id_gremio: '8', latitud: '-1.2', longitud: '-78.7', altitud_msnm: null }
  const db = { query: async (sql, params) => {
    assert.match(sql, /altitud_msnm IS NULL AND latitud=\$3 AND longitud=\$4/)
    assert.deepEqual(params, ['8', 2600, '-1.2', '-78.7'])
    return { rows: [{ altitud_msnm: '2600' }] }
  } }
  assert.equal(await registrarAltitudPendiente({}, { ...gremio, altitud_msnm: '0' }), 0)
  assert.equal(await registrarAltitudPendiente({}, gremio, async () => null), null)
  assert.equal(await registrarAltitudPendiente(db, gremio, async () => 2600), 2600)
})
