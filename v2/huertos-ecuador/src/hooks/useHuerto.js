import { useEffect, useMemo } from 'react'
import { useApiData } from './useApiData'

const CACHE_PREFIX = 'huerto_cache_'

function leerCacheHuerto(id) {
  if (!id || typeof sessionStorage === 'undefined') return null
  try {
    const raw = sessionStorage.getItem(`${CACHE_PREFIX}${id}`)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function useHuerto(huertoIdProp) {
  const id = huertoIdProp || localStorage.getItem('huerto_activo_id')
  const cacheInicial = useMemo(() => leerCacheHuerto(id), [id])
  const { data, cargando, error, status, recargar } = useApiData(id ? `/api/huertos/${id}` : null)

  useEffect(() => {
    if (!id || !data || typeof sessionStorage === 'undefined') return
    try {
      sessionStorage.setItem(`${CACHE_PREFIX}${id}`, JSON.stringify(data))
    } catch {
      // Ignorar si sessionStorage no está disponible o está lleno.
    }
  }, [id, data])

  const huerto = data ?? cacheInicial
  return { huerto, cargando: cargando && !huerto, error: huerto ? '' : error, prohibido: status === 403, recargar }
}
