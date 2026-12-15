import { useEffect, useMemo, useState } from 'react'
import { filtrarPlantas } from '../data/filtrosPlantas.js'

const SIN_FILTROS = { busqueda: '', tipo: '', region: '', piso: '', compatibles: false }

export function useFiltrosPlantas(plantas, ubicacion, altitudRegistrada) {
  const [filtros, setFiltros] = useState(SIN_FILTROS)
  const [elevacion, setElevacion] = useState(null)
  const { lat, lng } = ubicacion ?? {}
  const tieneAltitud = Number.isFinite(altitudRegistrada)
  const tieneUbicacion = tieneAltitud || (Number.isFinite(lat) && Math.abs(lat) <= 90 && Number.isFinite(lng) && Math.abs(lng) <= 180)
  const consultarAltitud = filtros.compatibles && tieneUbicacion && !tieneAltitud

  useEffect(() => {
    if (!consultarAltitud) return
    const controller = new AbortController()

    async function cargarElevacion() {
      try {
        const url = new URL('https://api.open-meteo.com/v1/elevation')
        url.search = new URLSearchParams({ latitude: lat, longitude: lng })
        const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(5000)])
        const response = await fetch(url, { signal })
        if (!response.ok) throw new Error('Consulta de elevación fallida.')
        const { elevation } = await response.json()
        if (!Number.isFinite(elevation?.[0])) throw new Error('Altitud no disponible.')
        if (!controller.signal.aborted) setElevacion({ lat, lng, metros: elevation[0] })
      } catch {
        if (!controller.signal.aborted) setElevacion({ lat, lng, metros: null })
      }
    }

    void cargarElevacion()
    return () => controller.abort()
  }, [lat, lng, consultarAltitud])

  const resultado = consultarAltitud && elevacion?.lat === lat && elevacion?.lng === lng ? elevacion : null
  const altitudHuerto = filtros.compatibles && tieneAltitud ? altitudRegistrada : resultado?.metros ?? null
  const visibles = useMemo(() => filtrarPlantas(plantas, { ...filtros, altitudHuerto }), [plantas, filtros, altitudHuerto])

  function cambiar(campo, valor) {
    if (campo === 'compatibles') setElevacion(null)
    setFiltros((actuales) => {
      if (campo === 'compatibles' && valor) return { ...SIN_FILTROS, compatibles: true }
      return { ...actuales, [campo]: valor }
    })
  }

  function restablecer() {
    setFiltros(SIN_FILTROS)
    setElevacion(null)
  }

  return {
    filtros, cambiar, restablecer, visibles, tieneUbicacion, altitudHuerto,
    consultandoAltitud: consultarAltitud && !resultado,
    altitudNoDisponible: resultado?.metros === null,
  }
}
