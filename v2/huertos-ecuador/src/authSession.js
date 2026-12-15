export function clearSession() {
  for (const key of ['usuario_actual', 'gremio_activo', 'huerto_activo_id']) localStorage.removeItem(key)
  if (typeof sessionStorage !== 'undefined') {
    for (let i = sessionStorage.length - 1; i >= 0; i--) {
      const key = sessionStorage.key(i)
      if (key?.startsWith('huerto_cache_')) sessionStorage.removeItem(key)
    }
  }
}

// HUC-002 (SonarCloud): lo que llega del servidor o del navegador se valida antes de guardarlo
// o de usarlo en una URL. Un ID solo puede ser un entero positivo.
export function idPositivo(valor) {
  const id = Number(valor)
  return Number.isSafeInteger(id) && id > 0 ? id : null
}

const texto = (valor) => (typeof valor === 'string' ? valor : null)
const numero = (valor) => (typeof valor === 'number' && Number.isFinite(valor) ? valor : null)

// Copia solo los campos conocidos y con su tipo; los que no vienen no se agregan.
function soloCampos(origen, campos) {
  const limpio = {}
  for (const [campo, tipo] of Object.entries(campos)) {
    if (Object.hasOwn(origen, campo)) limpio[campo] = tipo(origen[campo])
  }
  return limpio
}

const CAMPOS_USUARIO = {
  id: idPositivo, usuario: texto, nombre: texto, rol: texto, cargo: texto, descripcion: texto, puntos: numero,
  rango: texto, gremioId: idPositivo, gremioNombre: texto, rolGremio: texto, huertoId: idPositivo, huertoTipo: texto,
}
const CAMPOS_UBICACION = { lat: numero, lng: numero }
const CAMPOS_GREMIO = { id: idPositivo, nombre: texto, areaTotal: numero, puntos: numero, direccion: texto }

export function guardarUsuarioActual(usuario) {
  if (!usuario || typeof usuario !== 'object') return localStorage.removeItem('usuario_actual')
  localStorage.setItem('usuario_actual', JSON.stringify(soloCampos(usuario, CAMPOS_USUARIO)))
}

export function guardarGremioActivo(gremio, huertoId) {
  if (gremio && typeof gremio === 'object') {
    const limpio = soloCampos(gremio, CAMPOS_GREMIO)
    if (gremio.ubicacion && typeof gremio.ubicacion === 'object') limpio.ubicacion = soloCampos(gremio.ubicacion, CAMPOS_UBICACION)
    localStorage.setItem('gremio_activo', JSON.stringify(limpio))
  } else localStorage.removeItem('gremio_activo')

  const huerto = idPositivo(huertoId)
  if (huerto) localStorage.setItem('huerto_activo_id', String(huerto))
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
