import { httpError, requireMember, requireUser, sendError } from './postgres.js'
import { validId } from './taskParticipation.js'

const fuentes = {
  msp: 'https://www.salud.gob.ec/wp-content/uploads/2022/09/MSP-Lineamientos-implementaci%D0%B2n-huertos-medicinales-PNA-2017-2.pdf',
  geografia: 'https://github.com/Quality-Developers-Group/Huertos.ec/blob/main/v2/docs/fuentes_geografia_plantas_msp.md',
}

export async function readSaberes(db, huertoId) {
  const { rows: items } = await db.query(`
    SELECT s.codigo, s.fase, s.titulo, s.descripcion, s.referencia,
      COALESCE(r.cumplido, false) AS cumplido, r.actualizado_en AS "actualizadoEn",
      u.nombre_usuario AS "actualizadoPor"
    FROM saber_ancestral s
    LEFT JOIN huerto_saber_ancestral r ON r.codigo=s.codigo AND r.id_huerto=$1
    LEFT JOIN usuario_general u ON u.id_usuario=r.actualizado_por
    ORDER BY s.orden`, [huertoId])
  const cumplidos = items.filter(item => item.cumplido).length
  const total = items.length
  return { items, cumplidos, total, porcentaje: total ? Math.round(cumplidos * 100 / total) : 0, fuentes }
}

export function saberesHandler(db, runTransaction, actualizar = false) {
  return async (req, res) => {
    try {
      const usuario = requireUser(req)
      const huerto = validId(req.params.huertoId, 'huerto')
      const resultado = actualizar
        ? await runTransaction(async (client) => {
            await requireMember(client, usuario, huerto, { bloquear: true })
            const { codigo } = req.params
            const { cumplido } = req.body ?? {}
            if (typeof cumplido !== 'boolean') throw httpError(400, 'Indica si el saber fue cumplido.')
            const { rows } = await client.query('SELECT codigo FROM saber_ancestral WHERE codigo=$1', [codigo])
            if (!rows.length) throw httpError(404, 'Saber ancestral no encontrado.')
            await client.query(`
              INSERT INTO huerto_saber_ancestral (id_huerto,codigo,cumplido,actualizado_por)
              VALUES ($1,$2,$3,$4)
              ON CONFLICT (id_huerto,codigo) DO UPDATE SET
                cumplido=EXCLUDED.cumplido, actualizado_por=EXCLUDED.actualizado_por, actualizado_en=now()
              WHERE huerto_saber_ancestral.cumplido IS DISTINCT FROM EXCLUDED.cumplido`,
            [huerto, codigo, cumplido, usuario])
            return readSaberes(client, huerto)
          })
        : await leerComoMiembro(db, usuario, huerto)
      res.set('Cache-Control', 'no-store').json(resultado)
    } catch (error) {
      sendError(res, error)
    }
  }
}

async function leerComoMiembro(db, usuario, huerto) {
  await requireMember(db, usuario, huerto)
  return readSaberes(db, huerto)
}
