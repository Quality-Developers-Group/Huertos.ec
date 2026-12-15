export const BUCKET_ICONS_BASE = 'https://aceafqbfposisfmjxgkj.supabase.co/storage/v1/object/public/huertos-assets/iconos'
export const pinGremio = `${BUCKET_ICONS_BASE}/ubicacion.png`
export const mapaEcuador = `${BUCKET_ICONS_BASE}/ecuador.png`

// Vite incluye los PNG en la compilación y cambia su URL cuando cambia la imagen.
const imagenes = import.meta.glob('../assets/iconos/huerto/**/*.png', {
  eager: true,
  query: '?url',
  import: 'default',
})

export function iconoHuerto(grupo, nombre) {
  return imagenes[`../assets/iconos/huerto/${grupo}/${nombre}.png`]
}
