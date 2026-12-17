import { useCallback, useEffect, useState } from 'react'
import { authenticatedFetch } from '../authSession'

export function useApiData(url) {
  const [data, setData] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [status, setStatus] = useState(null)
  const [revision, setRevision] = useState(0)
  const recargar = useCallback(() => setRevision((n) => n + 1), [])
  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      let httpStatus = null
      try {
        if (!url) {
          setStatus(null)
          throw new Error('Selecciona un gremio e inicia sesión para continuar.')
        }
        const res = await authenticatedFetch(url, { signal: controller.signal })
        httpStatus = res.status
        if (!controller.signal.aborted) setStatus(httpStatus)
        if (res.status === 401) return
        const result = await res.json()
        if (!res.ok) throw new Error(result.error || 'No se pudo consultar el servidor.')
        if (!controller.signal.aborted) { setData(result); setError('') }
      } catch (err) {
        if (!controller.signal.aborted) { setData(null); setError(err.message); setStatus(httpStatus) }
      } finally {
        if (!controller.signal.aborted) setCargando(false)
      }
    }
    void load()
    return () => controller.abort()
  }, [url, revision])
  return { data, cargando, error, status, recargar }
}
