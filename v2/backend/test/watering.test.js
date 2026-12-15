import { test } from 'node:test'
import assert from 'node:assert/strict'
import { wateringInput } from '../src/data/watering.js'

const claveSolicitud = '23f70b94-af20-46c5-9f88-7db0887a6cac'
const crop = { plantaId: '9007199254740993', fechaSiembra: '2026-11-08 10:00:00.123456+00' }

test('riego conserva bigint y microsegundos; normaliza el orden de la selección', () => {
  const result = wateringInput({ claveSolicitud: claveSolicitud.toUpperCase(), cultivos: [crop,
    { ...crop, plantaId: '2' }], puntos: 999, usuarioId: '99' })
  assert.equal(result.claveSolicitud, claveSolicitud)
  assert.deepEqual(result.cultivos, [{ ...crop, plantaId: '2' }, crop])
  assert.deepEqual(Object.keys(result), ['claveSolicitud', 'cultivos'])
})

test('riego rechaza cuerpos, claves, selecciones y cultivos inválidos', () => {
  for (const body of [undefined, {}, { claveSolicitud, cultivos: [] },
    { claveSolicitud: 'otra', cultivos: [crop] }, { claveSolicitud, cultivos: Array(101).fill(crop) },
    { claveSolicitud, cultivos: [null] }, { claveSolicitud, cultivos: [{ ...crop, plantaId: '-1' }] },
    { claveSolicitud, cultivos: [{ ...crop, fechaSiembra: '2026-11-08' }] }]) {
    assert.throws(() => wateringInput(body), { status: 400 })
  }
})

test('riego acepta la fecha de siembra con segundos, fracción opcional y zona horaria', () => {
  const acepta = (fechaSiembra) => wateringInput({ claveSolicitud, cultivos: [{ plantaId: '3', fechaSiembra }] }).cultivos[0].fechaSiembra
  for (const fecha of ['2026-11-08T10:00:00Z', '2026-11-08 10:00:00+05', '2026-11-08T10:00:00.1-0530', '2026-11-08 10:00:00.123456+05:30']) {
    assert.equal(acepta(fecha), fecha)
  }
  for (const fecha of ['2026-11-08T10:00:00', '2026-11-08T10:00:00.1234567Z', '2026-11-08T10:00:00z', '2026-11-08T10:00:00+5',
    '2026-11-08T10:00:00+05:3', '2026-11-08T10:00:00ZZ', '2026-11-08T10:00Z', '2026-13-08T10:00:00Z']) {
    assert.throws(() => acepta(fecha), { status: 400 }, fecha)
  }
})
