// HU-011: /api/msp/*. Solo lectura; cada consulta queda en la auditoría antes de entregar los datos.
import { Router } from 'express'
import { requireMinistry, readGuildDetail, recordAudit } from '../data/msp.js'
import { readGuildRanking } from '../data/guildRanking.js'
import { httpError, sendError } from '../data/postgres.js'
import { readSaberes } from '../data/saberesAncestrales.js'

export function createMspRouter({ db }) {
  const router = Router()
  const handle = (operation) => async (req, res) => {
    try { await operation(req, res) } catch (error) { sendError(res, error) }
  }

  router.use(requireMinistry(db))
  router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next() })

  router.get('/yo', (req, res) => res.json(req.msp))
  router.get('/gremios', handle(async (req, res) => {
    const gremios = await readGuildRanking(db)
    await recordAudit(db, req.msp.id, 'consultar_gremios')
    res.json(gremios)
  }))
  router.get('/gremios/:id', handle(async (req, res) => {
    const id = Number(req.params.id)
    if (!Number.isSafeInteger(id) || id <= 0) throw httpError(400, 'ID de gremio inválido.')
    const detail = await readGuildDetail(db, id)
    await recordAudit(db, req.msp.id, 'consultar_gremio', id)
    res.json(detail)
  }))
  router.get('/gremios/:id/saberes', handle(async (req, res) => {
    const id = Number(req.params.id)
    if (!Number.isSafeInteger(id) || id <= 0) throw httpError(400, 'ID de gremio inválido.')
    const guild = await db.query('SELECT 1 FROM gremio WHERE id_gremio=$1', [id])
    if (!guild.rows.length) throw httpError(404, 'Gremio no encontrado.')
    const huertos = await db.query('SELECT id_huerto::text AS id FROM huerto WHERE id_gremio=$1 ORDER BY id_huerto', [id])
    const resultado = await Promise.all(huertos.rows.map(async ({ id: huertoId }) => ({
      id: huertoId,
      ...await readSaberes(db, huertoId),
    })))
    await recordAudit(db, req.msp.id, 'consultar_saberes', id)
    res.json(resultado)
  }))

  return router
}
