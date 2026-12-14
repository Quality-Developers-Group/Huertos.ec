// HU-014 / HU-015: fotos de respaldo de los jugadores y su revisión por el Ministerio.
import { randomUUID } from 'node:crypto'
import { httpError, requireMember } from './postgres.js'
import { recordAudit } from './msp.js'

export const MAX_BYTES = 5 * 1024 * 1024
export const MIME_TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }
const ESTADOS = ['pendiente', 'aprobada', 'rechazada']

// El tipo declarado por el cliente no basta: se comprueba la firma real del archivo.
export function detectMime(buffer) {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'image/jpeg'
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png'
  if (buffer.length >= 12 && buffer.toString('latin1', 0, 4) === 'RIFF' && buffer.toString('latin1', 8, 12) === 'WEBP') return 'image/webp'
  return null
}

export function validateImage(buffer, declaredMime) {
  if (!Buffer.isBuffer(buffer) || !buffer.length) throw httpError(400, 'Adjunta una imagen JPG, PNG o WebP de hasta 5 MB.')
  if (buffer.length > MAX_BYTES) throw httpError(413, 'La imagen supera los 5 MB permitidos.')
  const real = detectMime(buffer)
  if (!real || real !== declaredMime) throw httpError(415, 'El archivo no es una imagen JPG, PNG o WebP válida.')
  return real
}

const positiveId = (value, message) => {
  const id = Number(value)
  if (!Number.isSafeInteger(id) || id <= 0) throw httpError(400, message)
  return id
}

const present = async (storage, row) => ({
  id: String(row.id), huertoId: String(row.huertoId), tareaId: row.tareaId && String(row.tareaId),
  descripcion: row.descripcion, estado: row.estado, comentarioRevision: row.comentarioRevision,
  subidaEn: row.subidaEn, revisadaEn: row.revisadaEn, tamanoBytes: row.tamanoBytes,
  ...(row.subidaPor !== undefined ? { subidaPor: row.subidaPor } : {}),
  ...(row.gremio !== undefined ? { gremio: row.gremio, gremioId: String(row.gremioId) } : {}),
  url: await storage.signedUrl(row.ruta),
})

const COLUMNS = `e.id_evidencia AS id, e.id_huerto AS "huertoId", e.id_tarea AS "tareaId", e.descripcion,
  e.estado, e.comentario_revision AS "comentarioRevision", e.subida_en AS "subidaEn",
  e.revisada_en AS "revisadaEn", e.tamano_bytes AS "tamanoBytes", e.ruta_archivo AS ruta`

export async function uploadEvidence({ db, storage, usuarioId, huertoId, buffer, mime, tareaId, descripcion }) {
  const huerto = positiveId(huertoId, 'ID de huerto inválido.')
  const type = validateImage(buffer, mime)
  const text = descripcion == null || descripcion === '' ? null : String(descripcion).trim()
  if (text && text.length > 500) throw httpError(400, 'La descripción admite hasta 500 caracteres.')
  await requireMember(db, usuarioId, huerto)
  const tarea = tareaId == null || tareaId === '' ? null : positiveId(tareaId, 'ID de actividad inválido.')
  if (tarea && !(await db.query('SELECT 1 FROM tareas_huerto WHERE id_tarea=$1 AND id_huerto=$2', [tarea, huerto])).rows.length) {
    throw httpError(404, 'Esa actividad no pertenece a tu huerto.')
  }
  const ruta = `evidencias/${huerto}/${randomUUID()}.${MIME_TYPES[type]}`
  await storage.upload(ruta, buffer, type)
  try {
    const { rows } = await db.query(`INSERT INTO evidencia_huerto(id_huerto,subida_por,id_tarea,ruta_archivo,tipo_mime,tamano_bytes,descripcion)
      VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id_evidencia AS id, id_huerto AS "huertoId", id_tarea AS "tareaId",
      descripcion, estado, comentario_revision AS "comentarioRevision", subida_en AS "subidaEn",
      revisada_en AS "revisadaEn", tamano_bytes AS "tamanoBytes", ruta_archivo AS ruta`,
    [huerto, usuarioId, tarea, ruta, type, buffer.length, text])
    return present(storage, rows[0])
  } catch (error) {
    await storage.remove(ruta) // sin fila no debe quedar el archivo huérfano
    throw error
  }
}

export async function listGardenEvidence({ db, storage, usuarioId, huertoId }) {
  const huerto = positiveId(huertoId, 'ID de huerto inválido.')
  await requireMember(db, usuarioId, huerto)
  const { rows } = await db.query(`SELECT ${COLUMNS} FROM evidencia_huerto e WHERE e.id_huerto=$1
    ORDER BY e.subida_en DESC, e.id_evidencia DESC LIMIT 100`, [huerto])
  return Promise.all(rows.map((row) => present(storage, row)))
}

export async function listForReview({ db, storage, estado = 'pendiente' }) {
  if (estado !== 'todas' && !ESTADOS.includes(estado)) throw httpError(400, 'Estado de revisión inválido.')
  const { rows } = await db.query(`SELECT ${COLUMNS}, ug.nombre_usuario AS "subidaPor",
      g.nombre_gremio AS gremio, g.id_gremio AS "gremioId"
    FROM evidencia_huerto e
    JOIN huerto h ON h.id_huerto=e.id_huerto JOIN gremio g ON g.id_gremio=h.id_gremio
    JOIN usuario_general ug ON ug.id_usuario=e.subida_por
    WHERE ($1='todas' OR e.estado=$1) ORDER BY e.subida_en, e.id_evidencia LIMIT 100`, [estado])
  return Promise.all(rows.map((row) => present(storage, row)))
}

// Decisión atómica e idempotente: una evidencia ya revisada responde 409 y no se vuelve a decidir.
export async function resolveEvidence({ transaction, storage, ministerioId, id, decision, comentario }) {
  const evidenciaId = positiveId(id, 'ID de evidencia inválido.')
  if (!['aprobada', 'rechazada'].includes(decision)) throw httpError(400, 'La decisión debe ser "aprobada" o "rechazada".')
  const motivo = typeof comentario === 'string' ? comentario.trim() : ''
  if (motivo.length > 500) throw httpError(400, 'El comentario admite hasta 500 caracteres.')
  if (decision === 'rechazada' && !motivo) throw httpError(400, 'Escribe el motivo del rechazo para que el gremio pueda corregirlo.')
  const row = await transaction(async (db) => {
    const current = (await db.query(`SELECT e.estado, e.id_huerto AS "huertoId", h.id_gremio AS "gremioId"
      FROM evidencia_huerto e JOIN huerto h ON h.id_huerto=e.id_huerto
      WHERE e.id_evidencia=$1 FOR UPDATE OF e`, [evidenciaId])).rows[0]
    if (!current) throw httpError(404, 'Evidencia no encontrada.')
    if (current.estado !== 'pendiente') throw httpError(409, 'Esta evidencia ya fue revisada.')
    const { rows } = await db.query(`UPDATE evidencia_huerto e SET estado=$2, revisada_por=$3, revisada_en=now(), comentario_revision=$4
      WHERE e.id_evidencia=$1 RETURNING ${COLUMNS}`, [evidenciaId, decision, ministerioId, motivo || null])
    await recordAudit(db, ministerioId, decision === 'aprobada' ? 'aprobar_evidencia' : 'rechazar_evidencia',
      current.gremioId, { huertoId: current.huertoId, detalle: { evidenciaId, decision, comentario: motivo || null } })
    return rows[0]
  })
  return present(storage, row)
}
