// HU-012: validación de la ficha física (servidor). Un error por campo, sin consultar la base.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { validateFicha } from '../src/data/fichaHuerto.js'

const catalogos = {
  disenos: [{ id: 1, nombre: 'En tierra', subdisenos: [{ id: 1, nombre: 'Surcos' }] },
    { id: 2, nombre: 'Vertical', subdisenos: [{ id: 3, nombre: 'Paredes' }] }],
  cercas: [{ id: 1, nombre: 'Cerca viva', subcercas: [{ id: 1, nombre: 'Higuerilla' }] }],
  suelos: [{ id: 1, nombre: 'Franco' }], riegos: [{ id: 1, nombre: 'Goteo' }], abonos: [{ id: 1, nombre: 'Compost' }],
}
const hoy = new Date(2026, 11, 12, 12)
const valida = {
  fechaVisita: '2026-12-10', areaM2: '120.5', idDiseno: 1, idSubdiseno: '1', idCerca: 1, idSubcerca: 1,
  idSuelo: 1, idRiego: 1, idAbono: 1, altitudMsnm: '2750', observaciones: '  Suelo húmedo  ',
}

test('ficha válida: devuelve valores limpios y sin errores', () => {
  const { errores, values } = validateFicha(valida, catalogos, hoy)
  assert.deepEqual(errores, {})
  assert.deepEqual(values, {
    fechaVisita: '2026-12-10', areaM2: 120.5, idDiseno: 1, idSubdiseno: 1, idCerca: 1, idSubcerca: 1,
    idSuelo: 1, idRiego: 1, idAbono: 1, altitudMsnm: 2750, observaciones: 'Suelo húmedo',
  })
  assert.equal(validateFicha({ ...valida, altitudMsnm: '', observaciones: '' }, catalogos, hoy).values.altitudMsnm, null)
})

test('ficha incompleta: señala cada campo faltante', () => {
  const { errores } = validateFicha({}, catalogos, hoy)
  assert.deepEqual(Object.keys(errores).sort(), ['areaM2', 'fechaVisita', 'idAbono', 'idCerca', 'idDiseno',
    'idRiego', 'idSubcerca', 'idSubdiseno', 'idSuelo'])
  assert.deepEqual(Object.keys(validateFicha(undefined, catalogos, hoy).errores).length, 9)
})

test('ficha inválida: área, fecha, altitud, catálogos y subtipos ajenos', () => {
  for (const areaM2 of [0, -5, '0', 'abc', null, 1_000_001, Infinity, 0.001, '0.001', 0.004, 1e-9]) {
    assert.ok(validateFicha({ ...valida, areaM2 }, catalogos, hoy).errores.areaM2, `área ${areaM2}`)
  }
  for (const fechaVisita of ['2026-12-13', '2026-02-30', '10/12/2026', '']) {
    assert.ok(validateFicha({ ...valida, fechaVisita }, catalogos, hoy).errores.fechaVisita, fechaVisita)
  }
  for (const altitudMsnm of ['-1', '6401', '12.5', 'alta']) {
    assert.ok(validateFicha({ ...valida, altitudMsnm }, catalogos, hoy).errores.altitudMsnm, altitudMsnm)
  }
  assert.ok(validateFicha({ ...valida, idSuelo: 99 }, catalogos, hoy).errores.idSuelo)
  assert.ok(validateFicha({ ...valida, idSuelo: '1; DROP' }, catalogos, hoy).errores.idSuelo)
  assert.ok(validateFicha({ ...valida, idSubdiseno: 3 }, catalogos, hoy).errores.idSubdiseno, 'Paredes no es de En tierra')
  assert.ok(validateFicha({ ...valida, observaciones: 'x'.repeat(1001) }, catalogos, hoy).errores.observaciones)
  assert.ok(validateFicha({ ...valida, observaciones: 5 }, catalogos, hoy).errores.observaciones)
})

test('el área se redondea a 2 decimales antes de validar: 0.005 es válida y 0.001 no', () => {
  assert.equal(validateFicha({ ...valida, areaM2: 0.005 }, catalogos, hoy).values.areaM2, 0.01)
  assert.equal(validateFicha({ ...valida, areaM2: '0.01' }, catalogos, hoy).values.areaM2, 0.01)
  assert.equal(validateFicha({ ...valida, areaM2: 120.456 }, catalogos, hoy).values.areaM2, 120.46)
  assert.match(validateFicha({ ...valida, areaM2: 0.001 }, catalogos, hoy).errores.areaM2, /0,01/)
})
