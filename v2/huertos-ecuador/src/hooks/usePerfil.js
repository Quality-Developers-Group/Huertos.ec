import { useApiData } from './useApiData'
import { authenticatedFetch, idPositivo } from '../authSession'
export function usePerfil(usuarioIdRecibido) {
  // El ID puede venir del navegador: solo se usa en la URL si es un entero positivo.
  const usuarioId = idPositivo(usuarioIdRecibido)
  const { data, recargar, ...state } = useApiData(usuarioId ? `/api/perfil/${usuarioId}` : null)
  async function guardarDescripcion(descripcion) {
    const res = await authenticatedFetch(`/api/perfil/${usuarioId}/descripcion`, {
      method: 'PUT', credentials: 'include', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ descripcion }),
    })
    const result = await res.json()
    if (!res.ok) throw new Error(result.error || 'No se pudo guardar el perfil.')
    recargar()
  }
  return { perfil: data, guardarDescripcion, recargar, ...state }
}
