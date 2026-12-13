// HU-014: almacenamiento de las fotos en Supabase Storage (bucket privado huertos-assets).
// Se inyecta en las rutas para poder probarlas sin red. Sin credenciales el servicio queda
// desactivado y responde 503; nunca se guarda la imagen en la base compartida.
import { createClient } from '@supabase/supabase-js'
import { httpError } from './postgres.js'

export const BUCKET = 'huertos-assets'
const SIGNED_SECONDS = 600

export function supabaseUrl(env) {
  if (env.SUPABASE_URL) return env.SUPABASE_URL
  // Conexión por pooler (usuario postgres.<ref>) o directa (host db.<ref>.supabase.co).
  const match = env.DATABASE_URL?.match(/postgres\.([a-zA-Z0-9_-]+):|@db\.([a-zA-Z0-9_-]+)\.supabase\.co/)
  const ref = match?.[1] || match?.[2]
  return ref ? `https://${ref}.supabase.co` : null
}

export function createSupabaseStorage(env = process.env) {
  const url = supabaseUrl(env)
  const key = env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return unavailableStorage()
  const bucket = createClient(url, key, { auth: { persistSession: false } }).storage.from(BUCKET)
  return {
    async upload(path, buffer, contentType) {
      const { error } = await bucket.upload(path, buffer, { contentType, upsert: false })
      if (error) throw httpError(502, 'No se pudo guardar la imagen. Intenta de nuevo.')
    },
    async remove(path) { await bucket.remove([path]).catch(() => {}) },
    async signedUrl(path) {
      const { data, error } = await bucket.createSignedUrl(path, SIGNED_SECONDS)
      return error ? null : data.signedUrl
    },
  }
}

export function unavailableStorage() {
  const fail = () => { throw httpError(503, 'El almacenamiento de imágenes no está configurado.') }
  return { upload: fail, remove: async () => {}, signedUrl: async () => null }
}
