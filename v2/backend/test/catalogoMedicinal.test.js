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
    uso_medicinal: { fuente: 'MSP (2017)', usos: ['dato de prueba'], preparacion: 'campo interno' },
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

test('publica la ficha medicinal estructurada con su advertencia y fuente', () => {
  const { usoMedicinal } = plantResponse({
    ...planta,
    nombre_comun: ' Albahaca ',
    nombre_cientifico: 'Ocimum basilicum',
    uso_medicinal: {
      usos: ['Uso tradicional', null, ''],
      indicaciones: ['Texto narrativo importado'],
      contraindicaciones: ['Precaución documentada'],
      cualidadAndina: 'Caliente',
      fuente: 'MSP (2017), anexo 2.1',
      aviso: 'Información orientativa.',
      preparacion: 'Texto interno de la preparación.',
    },
  })
  assert.deepEqual(usoMedicinal, {
    usos: ['Uso tradicional'],
    indicaciones: ['Gases estomacales', 'Menstruación irregular y sangrado abundante'],
    partesUsadas: ['Hojas', 'Tallos'],
    formasPreparacion: ['Infusión', 'Zumo'],
    contraindicaciones: ['Precaución documentada'],
    precaucionesVerificadas: [],
    cualidadAndina: 'Caliente',
    fuente: 'MSP (2017), anexo 2.1',
    aviso: 'Información orientativa.',
  })
})

test('reconoce precauciones verificadas por especie sin exponer instrucciones de la importación', () => {
  const { usoMedicinal } = plantResponse({
    ...planta,
    nombre_comun: 'Manzanilla',
    nombre_cientifico: 'Matricaria chamomilla',
    uso_medicinal: {
      fuente: 'MSP (2017)',
      preparacion: 'Dosis no publicable',
      indicaciones: ['Receta interna'],
    },
  })
  assert.match(usoMedicinal.precaucionesVerificadas[0].texto, /warfarina/)
  assert.equal(usoMedicinal.precaucionesVerificadas[0].url, 'https://www.nccih.nih.gov/health/chamomile')
  assert.doesNotMatch(JSON.stringify(usoMedicinal), /Dosis no publicable|Receta interna/)
})

test('distingue una ficha de clasificación de una planta sin fuente medicinal', () => {
  const { usoMedicinal } = plantResponse({
    ...planta,
    nombre_comun: 'Anís',
    nombre_cientifico: 'Pimpinella anisum',
    uso_medicinal: { usos: ['Clasificación andina'], cualidadAndina: 'Caliente', fuente: 'MSP (2017), anexo 5' },
  })
  assert.deepEqual(usoMedicinal.formasPreparacion, [])
  assert.deepEqual(usoMedicinal.partesUsadas, [])
  assert.deepEqual(usoMedicinal.indicaciones, [])
  assert.equal(usoMedicinal.cualidadAndina, 'Caliente')
  assert.match(usoMedicinal.aviso, /no sustituye/i)
  assert.equal(plantResponse(planta).usoMedicinal, null)
  assert.equal(plantResponse({ ...planta, uso_medicinal: { usos: ['Sin fuente'] } }).usoMedicinal, null)
})

test('prioriza partesUsadas, formasPreparacion e indicacionesEstructuradas desde uso_medicinal', () => {
  const { usoMedicinal } = plantResponse({
    ...planta,
    nombre_comun: 'Salvia',
    nombre_cientifico: 'Salvia officinalis',
    uso_medicinal: {
      usos: ['Astringente'],
      partesUsadas: ['Hojas'],
      formasPreparacion: ['Infusión de hojas para uso digestivo y gargarismos'],
      indicacionesEstructuradas: ['Afecciones de garganta y digestión'],
      contraindicaciones: ['Evitar dosis altas en embarazo y lactancia'],
      cualidadAndina: 'Caliente',
      fuente: 'MSP (2017), Anexo 3',
      precaucionesVerificadas: [
        {
          texto: 'No ingerir aceite esencial puro de salvia.',
          fuente: 'NCCIH · Sage',
          url: 'https://www.nccih.nih.gov/health/sage',
        },
      ],
    },
  })
  assert.deepEqual(usoMedicinal.partesUsadas, ['Hojas'])
  assert.deepEqual(usoMedicinal.formasPreparacion, ['Infusión de hojas para uso digestivo y gargarismos'])
  assert.deepEqual(usoMedicinal.indicaciones, ['Afecciones de garganta y digestión'])
  assert.equal(usoMedicinal.precaucionesVerificadas.length, 1)
  assert.equal(usoMedicinal.precaucionesVerificadas[0].fuente, 'NCCIH · Sage')
})
