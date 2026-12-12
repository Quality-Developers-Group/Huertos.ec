import { test } from 'node:test'
import assert from 'node:assert/strict'
import { filtrarPlantas, mostrarRangoAltitud } from '../src/data/filtrosPlantas.js'

const plantas = [
  { nombre: 'Menta', tipo: 'Hierba', region: 'Valles andinos', altitudMinima: 1000, altitudMaxima: 3100 },
  { nombre: 'Llantén', tipo: 'Hierba', region: 'Sierra y Amazonía', altitudMinima: 2200, altitudMaxima: 3200 },
  { nombre: 'Ortiga', tipo: 'Hierba', region: 'Páramo', altitudMinima: 3200, altitudMaxima: 3800 },
  { nombre: 'Achiote', tipo: 'Arbusto', region: 'Costa, Amazonía', altitudMinima: 0, altitudMaxima: 950 },
  { nombre: 'Sin rango', tipo: 'Hierba', region: 'Sierra', altitudMinima: null, altitudMaxima: 3000 },
]

const nombres = (filtros) => filtrarPlantas(plantas, filtros).map((planta) => planta.nombre)

test('combina búsqueda sin tildes, región, tipo y piso altitudinal', () => {
  assert.deepEqual(nombres({ busqueda: 'llanten', region: 'Sierra', tipo: 'Hierba', piso: '2200-3200' }), ['Llantén'])
  assert.deepEqual(nombres({ region: 'Amazonía' }), ['Llantén', 'Achiote'])
  assert.deepEqual(nombres({ region: 'Costa', busqueda: 'ortiga' }), [])
})

test('intersecta rangos incluyendo sus límites y excluye 3200 del piso abierto superior', () => {
  assert.deepEqual(nombres({ piso: '0-1000' }), ['Menta', 'Achiote'])
  assert.deepEqual(nombres({ piso: '2200-3200' }), ['Menta', 'Llantén', 'Ortiga'])
  assert.deepEqual(nombres({ piso: 'mas-3200' }), ['Ortiga'])
})

test('admite altitud cero y combina la compatibilidad del huerto con el filtro regional', () => {
  assert.deepEqual(nombres({ altitudHuerto: 0 }), ['Achiote'])
  assert.deepEqual(nombres({ altitudHuerto: 2200, region: 'Amazonía' }), ['Llantén'])
  assert.deepEqual(nombres({}), plantas.map((planta) => planta.nombre))
})

test('muestra el rango y mantiene un estado explícito cuando faltan datos', () => {
  assert.equal(mostrarRangoAltitud(plantas[0]), '1000–3100 m\u00a0s.\u00a0n.\u00a0m.')
  assert.equal(mostrarRangoAltitud(plantas[4]), 'Altitud sin registrar')
  assert.deepEqual(filtrarPlantas([{ altitudMinima: 3000, altitudMaxima: 1000 }], { piso: '1000-2200' }), [])
})

test('una ficha de consulta entra por región y piso, y queda fuera de la compatibilidad del huerto', () => {
  const ficha = {
    nombre: 'Guayaba',
    region: 'Costa / Sierra / Amazonía / Galápagos',
    altitudMinima: 4,
    altitudMaxima: 2780,
    soloConsulta: true,
  }
  assert.deepEqual(filtrarPlantas([ficha], { region: 'Galápagos', piso: '0-1000' }), [ficha])
  assert.deepEqual(filtrarPlantas([ficha], { region: 'Galápagos', piso: 'mas-3200' }), [])
  assert.deepEqual(filtrarPlantas([ficha], { altitudHuerto: 1000 }), [])
  assert.deepEqual(filtrarPlantas([ficha], { compatibles: true }), [])
})
