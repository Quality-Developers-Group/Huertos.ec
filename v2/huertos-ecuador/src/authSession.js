export function clearSession() {
  for (const key of ['usuario_actual', 'gremio_activo', 'huerto_activo_id']) localStorage.removeItem(key)
}

export function guardarGremioActivo(gremio, huertoId) {
  if (gremio) localStorage.setItem('gremio_activo', JSON.stringify(gremio))
  else localStorage.removeItem('gremio_activo')

  if (huertoId != null) localStorage.setItem('huerto_activo_id', String(huertoId))
  else localStorage.removeItem('huerto_activo_id')
}

export function goToLogin() {
  clearSession()
  if (window.location.pathname !== '/') window.location.replace('/')
}

export async function authenticatedFetch(url, options = {}) {
  const response = await fetch(url, { ...options, credentials: 'include' })
  if (response.status === 401) goToLogin()
  return response
}
