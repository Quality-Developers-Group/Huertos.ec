import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

test('la visita permite consultar cultivos sin acciones ni permisos del jugador', async () => {
  const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
  try {
    const render = async (nombre, props, carpeta = nombre) => {
      const componente = await vite.ssrLoadModule(`/src/components/${carpeta}/${nombre}.jsx`)
      return renderToStaticMarkup(React.createElement(componente.default, props))
    }
    const cultivo = { id: '1', zona: 1, parcela: 1, cantidad: 3, sembradoEn: '2026-01-10', planta: { nombre: 'Menta' } }
    const ahora = Date.parse('2026-11-01')
    const terreno = await render('EscenarioHuerto', {
      tipo: 'surcos', cultivos: [cultivo], ahora, zonaActual: 1, zonas: [[100, 100], [100]], onVerInfo() {},
    })
    assert.match(terreno, /Menta .*Ver información/)
    assert.match(terreno, /disabled="" aria-label="Parcela 2: libre"/)
    assert.match(terreno, /Zona 1 de 2/)
    const info = await render('ModalInfoCultivo', { cultivo, ahora })
    assert.match(info, /Sin parcela asignada/)
    const gremio = {
      nombre: 'Quito Sur', descripcion: 'Huerto comunitario', puntos: 1380,
      miembros: [{ nombre: 'Andes', rol: 'Fundador', rango: 'Maestro', enLinea: true }],
    }
    const visita = await render('PanelGremio', { gremio, soloMiembros: true }, 'DatosGremio')
    assert.equal(visita.match(/role="tab"/g).length, 1)
    assert.match(visita, /Miembros.*Quito Sur.*En línea: 1 \/ 1.*1380.*Andes.*Fundador.*Maestro/)
    assert.doesNotMatch(terreno + info + visita, /Sembrar|Cosechar|Regar|textarea|Invitar|Solo lectura|Comunidad|Ranking de gremios/)
    const panelPropio = await render('PanelGremio', { gremio }, 'DatosGremio')
    assert.equal(panelPropio.match(/role="tab"/g).length, 3)
    assert.match(panelPropio, /Comunidad.*Miembros.*Ranking de gremios.*Huerto comunitario/)
    const unica = await render('EscenarioHuerto', {
      tipo: 'surcos', cultivos: [], ahora, zonaActual: 1, zonas: [[100]], mostrarZonaUnica: true,
    })
    assert.match(unica, /Zona 1 de 1/)
    const propio = await render('ModalInfoCultivo', { cultivo, ahora, onCosechar() {} })
    assert.match(propio, /Activar herramienta Cosechar/)
  } finally { await vite.close() }
})
