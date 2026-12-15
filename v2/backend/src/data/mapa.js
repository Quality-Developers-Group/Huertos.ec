import { cropResponse, httpError } from './postgres.js'
import { distribucionHuerto, tipoDesdeImagen } from './parcelas.js'
import { presenceConfig } from '../config/presence.js'
import { guildRole } from './guildMembership.js'

const estadoCosechado = () => Number(process.env.HARVEST_STATE_ID || 6)

// Contar miembros y cultivos por separado evita multiplicar filas al unirlos.
export async function leerMarcadores(db) {
  const { rows } = await db.query(`
    WITH huertos AS (
      SELECT h.id_gremio, count(hp.id_planta)::int AS activos
      FROM huerto h LEFT JOIN huerto_planta hp ON hp.id_huerto=h.id_huerto AND hp.id_estado<>$1
      GROUP BY h.id_gremio
    ), miembros AS (
      SELECT id_gremio, count(*)::int AS total FROM miembro_gremio GROUP BY id_gremio
    )
    SELECT g.id_gremio::text AS id, g.nombre_gremio AS nombre, g.latitud::float8 AS lat,
      g.longitud::float8 AS lng, g.altitud_msnm::float8 AS "altitudMsnm",
      g.puntos_gremio AS puntos, COALESCE(m.total,0) AS "miembrosCount",
      h.id_gremio IS NOT NULL AS "tieneHuerto", COALESCE(h.activos,0) AS "cultivosActivos"
    FROM gremio g LEFT JOIN huertos h USING(id_gremio) LEFT JOIN miembros m USING(id_gremio)
    WHERE g.latitud BETWEEN -90 AND 90 AND g.longitud BETWEEN -180 AND 180
      AND (g.latitud<>0 OR g.longitud<>0)
    ORDER BY g.nombre_gremio, g.id_gremio`, [estadoCosechado()])
  return rows
}

// La visita muestra el alias y el estado actual, sin nombres civiles ni fechas de conexión.
export async function leerMiembrosMapa(db, gremioId) {
  const { rows } = await db.query(`
    SELECT u.nombre_usuario AS nombre, m.rol, u.rango,
      COALESCE(u.last_seen > CURRENT_TIMESTAMP - ($2 * interval '1 millisecond'), FALSE) AS "enLinea"
    FROM miembro_gremio m JOIN usuario_general u USING(id_usuario)
    WHERE m.id_gremio=$1
    ORDER BY u.puntos DESC, m.id_usuario`, [gremioId, presenceConfig.onlineWindowMs])
  return rows.map(({ nombre, rol, rango, enLinea }) => ({ nombre, rol: guildRole(rol), rango, enLinea }))
}

// La visita no inicia ciclos, completa altitudes ni carga el checklist de los miembros.
export async function leerHuertosVisitables(db, gremioId) {
  const { rows } = await db.query(`
    SELECT h.id_huerto, g.area_total, sd.imagen AS fondo, sd.num_parcelas,
      hp.id_planta, hp.fecha_siembra, hp.fecha_siembra::text AS fecha_exacta,
      hp.cantidad, hp.zona, hp.parcela, hp.id_estado, hp.observaciones,
      p.nombre_comun, p.nombre_cientifico, p.ciclo_cultivo, p.fases, p.imagen, p.imagen_muerta
    FROM huerto h JOIN gremio g USING(id_gremio)
    JOIN subdiseño_huerto sd ON sd.id_diseño=h.id_diseño AND sd.id_subdiseño=h.id_subdiseño
    LEFT JOIN huerto_planta hp ON hp.id_huerto=h.id_huerto AND hp.id_estado<>$2
    LEFT JOIN planta p ON p.id_planta=hp.id_planta
    WHERE h.id_gremio=$1 ORDER BY h.id_huerto, hp.fecha_siembra`, [gremioId, estadoCosechado()])
  if (!rows.length) throw httpError(404, 'Este gremio no tiene un huerto disponible.')

  const huertos = new Map()
  for (const fila of rows) {
    const id = String(fila.id_huerto)
    if (!huertos.has(id)) {
      const tipo = tipoDesdeImagen(fila.fondo)
      huertos.set(id, { id, tipo, parcelas: distribucionHuerto(fila.area_total, tipo, fila.num_parcelas), cultivos: [] })
    }
    if (fila.id_planta != null) huertos.get(id).cultivos.push(cropResponse(fila))
  }
  return Array.from(huertos.values())
}
