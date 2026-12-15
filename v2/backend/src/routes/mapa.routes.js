import { Router } from 'express'
import { requireMinistry, recordAudit } from '../data/msp.js'
import { requireUser, httpError, sendError } from '../data/postgres.js'
import { leerMarcadores, leerMiembrosMapa, leerHuertosVisitables } from '../data/mapa.js'

export function createMapaRouter(db) {
  const router = Router()
  const validarMinisterio = requireMinistry(db)
  router.use((req, res, next) => {
    res.set('Cache-Control', 'no-store')
    if (req.session?.rol === 'ministerio') return validarMinisterio(req, res, next)
    try {
      requireUser(req)
      next()
    } catch (error) { sendError(res, error) }
  })

  router.get('/gremios', async (req, res) => {
    try {
      const gremios = await leerMarcadores(db)
      if (req.msp) await recordAudit(db, req.msp.id, 'consultar_mapa')
      res.json(gremios)
    } catch (error) { sendError(res, error) }
  })

  const consultarGremio = (consulta, accion) => async (req, res) => {
    try {
      const id = Number(req.params.id)
      if (!Number.isSafeInteger(id) || id <= 0) throw httpError(400, 'ID de gremio inválido.')
      const resultado = await consulta(db, id)
      if (req.msp) await recordAudit(db, req.msp.id, accion, id)
      res.json(resultado)
    } catch (error) { sendError(res, error) }
  }
  router.get('/gremios/:id/miembros', consultarGremio(leerMiembrosMapa, 'consultar_miembros_mapa'))
  router.get('/gremios/:id/huertos', consultarGremio(leerHuertosVisitables, 'visitar_huertos'))
  return router
}
