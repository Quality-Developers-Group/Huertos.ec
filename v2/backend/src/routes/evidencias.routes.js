// HU-014 (jugador sube y consulta) y HU-015 (Ministerio revisa). La imagen viaja como cuerpo binario.
import express, { Router } from 'express'
import { requireMinistry, recordAudit } from '../data/msp.js'
import { httpError, requireUser, sendError } from '../data/postgres.js'
import { MAX_BYTES, MIME_TYPES, listForReview, listGardenEvidence, resolveEvidence, uploadEvidence } from '../data/evidencias.js'

const handle = (operation) => async (req, res) => {
  try { await operation(req, res) } catch (error) { sendError(res, error) }
}

// Se registra antes de express.json() global solo para tipos de imagen; otro tipo ni se lee.
const rawImage = express.raw({ type: Object.keys(MIME_TYPES), limit: MAX_BYTES })
const bodyErrors = (error, req, res, next) => {
  if (error?.type === 'entity.too.large') return sendError(res, httpError(413, 'La imagen supera los 5 MB permitidos.'))
  next(error)
}

export function createEvidenciasRouter({ db, storage }) {
  const router = Router({ mergeParams: true })
  router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next() })
  router.post('/', rawImage, bodyErrors, handle(async (req, res) => {
    const usuarioId = requireUser(req)
    const mime = req.is(Object.keys(MIME_TYPES))
    if (!mime) throw httpError(415, 'Envía una imagen JPG, PNG o WebP.')
    const evidencia = await uploadEvidence({ db, storage, usuarioId, huertoId: req.params.id,
      buffer: req.body, mime, tareaId: req.query.tareaId, descripcion: req.query.descripcion })
    res.status(201).json(evidencia)
  }))
  router.get('/', handle(async (req, res) => {
    res.json(await listGardenEvidence({ db, storage, usuarioId: requireUser(req), huertoId: req.params.id }))
  }))
  return router
}

export function createEvidenciasMspRouter({ db, transaction, storage }) {
  const router = Router()
  router.use(requireMinistry(db))
  router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next() })
  router.get('/', handle(async (req, res) => {
    const estado = req.query.estado || 'pendiente'
    const lista = await listForReview({ db, storage, estado })
    await recordAudit(db, req.msp.id, 'consultar_evidencias', null, { detalle: { estado } })
    res.json(lista)
  }))
  router.post('/:id/resolucion', express.json({ limit: '4kb' }), handle(async (req, res) => {
    res.json(await resolveEvidence({ transaction, storage, ministerioId: req.msp.id, id: req.params.id,
      decision: req.body?.decision, comentario: req.body?.comentario }))
  }))
  return router
}
