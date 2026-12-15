// HU-011: consultas de solo lectura del personal del Ministerio (MSP) y su auditoría.
import bcrypt from 'bcryptjs'
import { httpError, sendError } from './postgres.js'
import { isValidBirthDate } from './registration.js'

// El rol se comprueba en la base en cada petición: una cuenta desactivada pierde el acceso al instante.
export const requireMinistry = (db) => async (req, res, next) => {
  try {
    if (!req.session?.usuarioId || req.session.source !== 'postgres') {
      throw httpError(401, 'Tu sesión terminó. Inicia sesión nuevamente.')
    }
    const { rows } = await db.query(
      'SELECT nombre_usuario AS usuario, cargo FROM usuario_ministerio WHERE id_usuario=$1 AND activo',
      [req.session.usuarioId])
    if (!rows.length) throw httpError(403, 'Solo el personal del Ministerio puede acceder.')
    req.msp = { id: req.session.usuarioId, ...rows[0] }
    next()
  } catch (error) {
    sendError(res, error)
  }
}

export async function recordAudit(db, usuarioId, accion, gremioId = null, { huertoId = null, detalle = {} } = {}) {
  await db.query('INSERT INTO auditoria_ministerio(id_usuario,accion,id_gremio,id_huerto,detalle) VALUES($1,$2,$3,$4,$5)',
    [usuarioId, accion, gremioId, huertoId, JSON.stringify(detalle)])
}

export async function readGuildDetail(db, gremioId) {
  const guild = (await db.query(`SELECT id_gremio::text AS id, nombre_gremio AS nombre, area_total AS "areaTotal",
    puntos_gremio AS puntos, latitud, longitud FROM gremio WHERE id_gremio=$1`, [gremioId])).rows[0]
  if (!guild) throw httpError(404, 'Gremio no encontrado.')
  const miembros = await db.query(`SELECT u.id_usuario::text AS id, concat_ws(' ',u.nombres,u.apellidos) AS nombre,
    ug.nombre_usuario AS usuario, ug.rango, ug.puntos, m.rol AS "rolGremio"
    FROM miembro_gremio m JOIN usuario u USING(id_usuario) JOIN usuario_general ug USING(id_usuario)
    WHERE m.id_gremio=$1 ORDER BY ug.puntos DESC, u.id_usuario`, [gremioId])
  const cultivos = await db.query(`SELECT h.id_huerto::text AS "huertoId", p.id_planta::text AS "plantaId",
    p.nombre_comun AS planta, hp.fecha_siembra AS "fechaSiembra", hp.cantidad
    FROM huerto h JOIN huerto_planta hp ON hp.id_huerto=h.id_huerto JOIN planta p ON p.id_planta=hp.id_planta
    WHERE h.id_gremio=$1 ORDER BY hp.fecha_siembra DESC`, [gremioId])
  const actividades = await db.query(`SELECT t.id_tarea::text AS id, a.nombre AS actividad,
    t.completada_en AS "completadaEn", ug.nombre_usuario AS "completadaPor"
    FROM huerto h JOIN tareas_huerto t ON t.id_huerto=h.id_huerto
    JOIN actividades a ON a.codigo=t.codigo_actividad
    LEFT JOIN usuario_general ug ON ug.id_usuario=t.completada_por
    WHERE h.id_gremio=$1 AND t.completada_en IS NOT NULL
    ORDER BY t.completada_en DESC LIMIT 50`, [gremioId])
  const huerto = (await db.query('SELECT id_huerto::text AS id FROM huerto WHERE id_gremio=$1 ORDER BY id_huerto LIMIT 1', [gremioId])).rows[0]
  return { ...guild, huertoId: huerto?.id || null, miembros: miembros.rows, cultivos: cultivos.rows, actividades: actividades.rows }
}

// Alta administrativa: no existe ninguna ruta HTTP que cree cuentas del Ministerio.
// `db` debe ser un cliente dentro de una transacción.
export async function createMinistryAccount(db, { usuario, nombres, apellidos, fechaNacimiento, genero, cargo, contrasena }) {
  if (![usuario, nombres, apellidos].every((v) => typeof v === 'string' && v.trim())) {
    throw httpError(400, 'Usuario, nombres y apellidos son obligatorios.')
  }
  if (/\s/.test(usuario.trim())) throw httpError(400, 'El nombre de usuario no puede tener espacios.')
  if (typeof contrasena !== 'string' || contrasena.length < 8) {
    throw httpError(400, 'La contraseña debe tener al menos 8 caracteres.')
  }
  if (!['M', 'F', 'NB', 'O'].includes(genero)) throw httpError(400, 'Género inválido (M, F, NB u O).')
  if (!isValidBirthDate(fechaNacimiento)) throw httpError(400, 'Fecha de nacimiento inválida (AAAA-MM-DD).')
  const hash = await bcrypt.hash(contrasena, 12)
  const { rows } = await db.query(`INSERT INTO usuario(nombres,apellidos,contrasenia_hash,fecha_nacimiento,genero)
    VALUES($1,$2,$3,$4,$5) RETURNING id_usuario`, [nombres.trim(), apellidos.trim(), hash, fechaNacimiento, genero])
  await db.query('INSERT INTO usuario_ministerio(id_usuario,nombre_usuario,cargo) VALUES($1,$2,$3)',
    [rows[0].id_usuario, usuario.trim(), cargo?.trim() || null])
  return Number(rows[0].id_usuario)
}
