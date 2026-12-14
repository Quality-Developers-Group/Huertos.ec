import { authenticatedFetch, goToLogin } from '../authSession'

export const TIPOS_PERMITIDOS = ['image/jpeg', 'image/png', 'image/webp']
export const MAX_BYTES = 5 * 1024 * 1024

export function validarArchivo(archivo) {
  if (!archivo) return 'Selecciona una foto.'
  if (!TIPOS_PERMITIDOS.includes(archivo.type)) return 'Formato no permitido. Usa JPG, PNG o WebP.'
  if (archivo.size > MAX_BYTES) return 'La foto pesa más de 5 MB. Elige una más liviana.'
  return ''
}

async function json(response, mensaje) {
  const result = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(result.error || mensaje)
  return result
}

export async function listarEvidencias(huertoId, { signal } = {}) {
  return json(await authenticatedFetch(`/api/huertos/${encodeURIComponent(huertoId)}/evidencias`, { signal }),
    'No se pudieron consultar las fotos.')
}

// XMLHttpRequest: fetch no informa el avance de la subida.
export function subirEvidencia(huertoId, archivo, { descripcion = '', onProgreso } = {}) {
  return new Promise((resolve, reject) => {
    const query = descripcion.trim() ? `?descripcion=${encodeURIComponent(descripcion.trim())}` : ''
    const xhr = new XMLHttpRequest()
    xhr.open('POST', `/api/huertos/${encodeURIComponent(huertoId)}/evidencias${query}`)
    xhr.withCredentials = true
    xhr.setRequestHeader('Content-Type', archivo.type)
    xhr.upload.onprogress = (e) => { if (e.lengthComputable) onProgreso?.(Math.round((e.loaded / e.total) * 100)) }
    xhr.onerror = () => reject(new Error('No hay conexión con el servidor. Intenta de nuevo.'))
    xhr.onload = () => {
      let cuerpo = {}
      try { cuerpo = JSON.parse(xhr.responseText) } catch { /* cuerpo vacío */ }
      if (xhr.status === 401) { goToLogin(); return reject(new Error('Tu sesión terminó.')) }
      if (xhr.status >= 200 && xhr.status < 300) return resolve(cuerpo)
      reject(new Error(cuerpo.error || 'No se pudo subir la foto.'))
    }
    xhr.send(archivo)
  })
}

export async function listarParaRevision(estado, { signal } = {}) {
  return json(await authenticatedFetch(`/api/msp/evidencias?estado=${encodeURIComponent(estado)}`, { signal }),
    'No se pudieron consultar las fotos.')
}

export async function resolverEvidencia(id, decision, comentario) {
  return json(await authenticatedFetch(`/api/msp/evidencias/${encodeURIComponent(id)}/resolucion`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ decision, comentario }),
  }), 'No se pudo registrar la decisión.')
}
