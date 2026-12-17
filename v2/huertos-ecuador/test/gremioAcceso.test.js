import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter, Navigate } from 'react-router-dom'

function mockStorage(t, initial = {}) {
  const entries = new Map(Object.entries(initial))
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key) => (entries.has(key) ? entries.get(key) : null),
      setItem: (key, value) => entries.set(key, String(value)),
      removeItem: (key) => entries.delete(key),
    },
  })
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original)
    else delete globalThis.localStorage
  })
  return entries
}

test('Gremio redirige a /seleccion-gremio cuando el jugador tiene gremio pero no huerto activo', async (t) => {
  const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
  try {
    const { default: Gremio } = await vite.ssrLoadModule('/src/pages/Gremio.jsx')
    const { default: ErrorRuta } = await vite.ssrLoadModule('/src/pages/ErrorRuta.jsx')

    const evaluarGuard = () => {
      let resultado = null
      function Sonda() {
        resultado = Gremio()
        return null
      }
      renderToStaticMarkup(React.createElement(Sonda))
      return resultado
    }

    // 1. Jugador con gremioId = 12 y sin huerto_activo_id -> /seleccion-gremio
    const entries = mockStorage(t, {
      usuario_actual: JSON.stringify({ id: 1, rol: 'jugador', gremioId: 12 }),
    })
    let salida = evaluarGuard()
    assert.equal(salida.type, Navigate)
    assert.equal(salida.props.to, '/seleccion-gremio')
    assert.equal(salida.props.replace, true)

    // 2. Mismo jugador con gremio_activo pero aún sin huerto_activo_id -> /seleccion-gremio
    entries.set('gremio_activo', JSON.stringify({ id: 12 }))
    salida = evaluarGuard()
    assert.equal(salida.type, Navigate)
    assert.equal(salida.props.to, '/seleccion-gremio')
    assert.equal(salida.props.replace, true)

    // 3. Jugador con gremioId = 12 y huerto_activo_id = '5' -> renderiza la ficha del gremio
    entries.set('huerto_activo_id', '5')
    const html = renderToStaticMarkup(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/gremio'] },
        React.createElement(Gremio),
      ),
    )
    assert.match(html, /Cargando gremio\.\.\./)

    // 4. Sin usuario_actual -> /
    entries.clear()
    salida = evaluarGuard()
    assert.equal(salida.type, Navigate)
    assert.equal(salida.props.to, '/')
    assert.equal(salida.props.replace, true)

    // 5. Usuario ministerio -> ErrorRuta prohibido
    entries.set('usuario_actual', JSON.stringify({ id: 2, rol: 'ministerio' }))
    salida = evaluarGuard()
    assert.equal(salida.type, ErrorRuta)
    assert.equal(salida.props.prohibido, true)
  } finally {
    await vite.close()
  }
})
