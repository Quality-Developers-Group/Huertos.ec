import { test } from 'node:test'
import assert from 'node:assert/strict'
import { plantaDisponibleEnCatalogo, plantaVisibleEnCatalogo, plantResponse } from '../src/data/catalogoMedicinal.js'

const planta={catalogo_activo:true,fases:Array.from({length:5},(_,i)=>({fase:i+1,imagen:`/plantas/Menta/menta${i+1}.png`}))}

test('serializa las altitudes de PostgreSQL como números y devuelve null cuando faltan', () => {
  const respuesta = plantResponse({ ...planta, altitud_minima: '0', altitud_maxima: '2200.5' })
  assert.equal(respuesta.altitudMinima, 0)
  assert.equal(respuesta.altitudMaxima, 2200.5)
  const sinAltitud = plantResponse({ ...planta, altitud_minima: '', altitud_maxima: 'sin dato' })
  assert.equal(sinAltitud.altitudMinima, null)
  assert.equal(sinAltitud.altitudMaxima, null)
})

test('catálogo medicinal exige imágenes de las cinco fases y permite conservar el historial de especies retiradas',()=>{
  assert.equal(plantaDisponibleEnCatalogo(planta),true)
  assert.equal(plantaDisponibleEnCatalogo({...planta,catalogo_activo:false}),false)
  for(const fases of [null,[],planta.fases.slice(1),planta.fases.map(f=>({...f,imagen:' '})),
    planta.fases.map(f=>({...f,fase:1})),planta.fases.map(f=>({...f,muerta:true}))]) {
    assert.equal(plantaDisponibleEnCatalogo({...planta,fases}),false)
  }
})

test('la ficha de consulta requiere inclusión explícita y conserva los datos de cultivo desconocidos', () => {
  const ficha = {
    catalogo_activo: false,
    catalogo_referencia: true,
    ciclo_cultivo: null,
    uso_medicinal: { usos: ['dato de prueba'], preparacion: 'campo interno' },
  }
  assert.equal(plantaDisponibleEnCatalogo(ficha), false)
  assert.equal(plantaVisibleEnCatalogo(ficha, false), false)
  assert.equal(plantaVisibleEnCatalogo(ficha, true), true)
  assert.equal(plantaVisibleEnCatalogo({ ...ficha, catalogo_referencia: false }, true), false)
  const respuesta = plantResponse(ficha)
  assert.equal(respuesta.soloConsulta, true)
  assert.equal(respuesta.region, null)
  assert.equal(respuesta.altitudMinima, null)
  assert.equal(respuesta.altitudMaxima, null)
  assert.equal(respuesta.diasCrecimiento, null)
  assert.deepEqual(respuesta.usoMedicinal.usos, ['dato de prueba'])
  assert.equal(respuesta.usoMedicinal.preparacion, undefined)
})
