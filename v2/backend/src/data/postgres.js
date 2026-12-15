import { fasesCrecimiento } from './fases.js'

export function httpError(status, message) {
  return Object.assign(new Error(message), { status })
}

export function requireUser(req) {
  if (!req.session?.usuarioId || req.session.source !== 'postgres') throw httpError(401, 'Tu sesión terminó. Inicia sesión nuevamente.')
  // HU-011: el supervisor del Ministerio solo revisa; no usa las rutas del juego.
  if (req.session.rol === 'ministerio') throw httpError(403, 'Las cuentas del Ministerio no participan en el juego.')
  return req.session.usuarioId
}

export async function requireMember(db, usuarioId, huertoId, { bloquear = false } = {}) {
  const { rows } = await db.query(`SELECT h.id_huerto, h.id_gremio FROM huerto h
    JOIN miembro_gremio m ON m.id_gremio=h.id_gremio AND m.id_usuario=$1
    WHERE h.id_huerto=$2${bloquear ? ' FOR SHARE OF m' : ''}`, [usuarioId, huertoId])
  if (!rows.length) throw httpError(403, 'No perteneces al gremio de este huerto.')
  return rows[0]
}

// Días de un ciclo como "60 días" o "60-90 días" (en un rango, el segundo valor); 60 si no se reconoce.
// Recorre cada número y comprueba lo que le sigue con expresiones ancladas (sticky), sin retroceso ilimitado.
const CYCLE_NUMBER=/\d+/g
const CYCLE_RANGE=/\s*-\s*(\d+)/y
const CYCLE_DAYS=/\s*d[ií]as/iy
const daysAt=(text,index)=>{ CYCLE_DAYS.lastIndex=index; return CYCLE_DAYS.test(text) }
export function growthDays(cycle) {
  const text = String(cycle || '')
  for (const number of text.matchAll(CYCLE_NUMBER)) {
    const end = number.index + number[0].length
    CYCLE_RANGE.lastIndex = end
    const range = CYCLE_RANGE.exec(text)
    if (range && daysAt(text, CYCLE_RANGE.lastIndex)) return Number(range[1])
    if (daysAt(text, end)) return Number(number[0])
  }
  return 60
}

export function cropResponse(row) {
  let metadata = {}
  try { metadata = JSON.parse(row.observaciones) } catch { /* Observaciones antiguas son texto libre. */ }
  const fecha = new Date(row.fecha_siembra).toISOString()
  return {
    id: `${row.id_planta}:${row.fecha_exacta || fecha}`,
    plantaId: String(row.id_planta),
    fechaSiembra: row.fecha_exacta || fecha,
    planta: {
      nombre: row.nombre_comun,
      nombreCientifico: row.nombre_cientifico || '',
      ciclo: row.ciclo_cultivo || '',
      imagen: row.imagen || '',
      diasCrecimiento: growthDays(row.ciclo_cultivo),
      // Solo fases de crecimiento (la última es la de cosecha); la muerta va en imagenMuerta.
      fases: fasesCrecimiento(row.fases).map((f) => ({ fase: Number(f.fase), nombre: f.nombre || '', imagen: f.imagen || '' })),
      imagenes: fasesCrecimiento(row.fases).map((f) => f.imagen),
      imagenMuerta: row.imagen_muerta || (Array.isArray(row.fases) ? row.fases.find(f => f.muerta)?.imagen : '') || '',
    },
    sembradoEn: fecha,
    x: Number.isFinite(metadata.x) ? metadata.x : 50,
    y: Number.isFinite(metadata.y) ? metadata.y : 50,
    cantidad: Number(row.cantidad) || 1,
    zona: row.zona == null ? null : Number(row.zona),
    parcela: row.parcela == null ? null : Number(row.parcela),
    cosechado: metadata.cosechado === true || Number(row.id_estado) === Number(process.env.HARVEST_STATE_ID || 6),
  }
}

export function sendError(res, error) {
  console.error('[PostgreSQL]', error.code || error.status || error.stack || 'ERROR')
  return res.status(error.status || 503).json({
    error: error.status ? error.message : 'No se pudo guardar o consultar la base de datos.',
    ...(error.advertenciaAltitud && { advertenciaAltitud: error.advertenciaAltitud }),
  })
}
