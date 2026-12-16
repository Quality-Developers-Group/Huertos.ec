import { query } from '../config/db.js'
import bcrypt from 'bcryptjs'
import { randomBytes } from 'node:crypto'
import { startSession, COOKIE_NAME, cookieOptions } from '../config/sessions.js'
import { touchSharedPresence } from '../data/sharedPresence.js'
import { guildRole } from '../data/guildMembership.js'
import { tipoDesdeImagen } from '../data/parcelas.js'

// HU-001: la misma respuesta si falla el usuario o la contraseña.
const CREDENCIALES_INCORRECTAS = 'Usuario o contraseña incorrectos.'
// Hash sin cuenta asociada: iguala el tiempo de respuesta cuando el usuario no existe.
const HASH_SENUELO = bcrypt.hashSync(randomBytes(16).toString('hex'), 12)

export const createLogin = ({ dbQuery = query } = {}) => async function login(req, res) {
  try {
    const { usuario, contrasena } = req.body || {}

    if (typeof usuario !== 'string' || typeof contrasena !== 'string' || !usuario.trim() || !contrasena) {
      return res.status(400).json({ error: 'Ingresa tu nombre de usuario y tu contraseña.' })
    }

    try {
      const sql = `
        SELECT u.ID_usuario,
               COALESCE(to_jsonb(u)->>'nombres', to_jsonb(u)->>'nombre', '') AS nombres,
               COALESCE(to_jsonb(u)->>'apellidos', to_jsonb(u)->>'apellido', '') AS apellidos,
               COALESCE(to_jsonb(u)->>'contrasenia_hash', to_jsonb(u)->>'contraseña') AS contrasenia_hash,
               COALESCE(to_jsonb(ug)->>'nombre_usuario', to_jsonb(u)->>'nombre_usuario') AS nombre_usuario,
               COALESCE(to_jsonb(ug)->>'descripcion', to_jsonb(ug)->>'descripción') AS descripcion, ug.Puntos,
               to_jsonb(ug)->>'rango' AS rango,
               g.ID_gremio, g.Nombre_Gremio, g.Area_total, g.Puntos_Gremio, g.Latitud, g.Longitud,
               mg.Rol AS Rol_En_Gremio, h.ID_Huerto, sd.imagen AS imagen_huerto, ug.last_seen,
               um.nombre_usuario AS usuario_msp, um.cargo AS cargo_msp
        FROM Usuario u
        LEFT JOIN Usuario_General ug ON u.ID_usuario = ug.ID_usuario
        LEFT JOIN usuario_ministerio um ON um.id_usuario = u.ID_usuario AND um.activo
        LEFT JOIN Miembro_Gremio mg ON u.ID_usuario = mg.ID_usuario
        LEFT JOIN Gremio g ON mg.ID_gremio = g.ID_gremio
        LEFT JOIN Huerto h ON h.ID_gremio = g.ID_gremio
        LEFT JOIN subdiseño_huerto sd ON sd.id_diseño = h.id_diseño AND sd.id_subdiseño = h.id_subdiseño
        WHERE LOWER(COALESCE(um.nombre_usuario, to_jsonb(ug)->>'nombre_usuario', to_jsonb(u)->>'nombre_usuario')) = LOWER($1)
        ORDER BY g.ID_gremio, h.ID_Huerto
        LIMIT 1
      `
      const { rows } = await dbQuery(sql, [usuario.trim()])
      const user = rows[0]

      // Verificar contraseña con bcrypt
      const valida = await bcrypt.compare(contrasena, user?.contrasenia_hash || HASH_SENUELO)

      if (!user?.contrasenia_hash || !valida) {
        return res.status(401).json({ error: CREDENCIALES_INCORRECTAS })
      }

      // HU-011: el supervisor no es jugador; no tiene gremio, puntos ni presencia.
      if (user.usuario_msp) {
        await startSession(req, user.id_usuario, 'postgres', 'ministerio')
        return res.json({
          mensaje: 'Inicio de sesión exitoso',
          usuario: {
            id: Number(user.id_usuario),
            usuario: user.usuario_msp,
            nombre: `${user.nombres || ''} ${user.apellidos || ''}`.trim() || user.usuario_msp,
            rol: 'ministerio',
            cargo: user.cargo_msp || null,
          },
          gremio: null,
        })
      }

      await startSession(req, user.id_usuario, 'postgres')
      await touchSharedPresence(req, user.last_seen, dbQuery)
      // Construir objeto gremio si pertenece a uno
      const gremioIdNum = user.id_gremio ? Number(user.id_gremio) : null
      const gremioObj = gremioIdNum
        ? {
            id: gremioIdNum,
            nombre: user.nombre_gremio,
            areaTotal: Number(user.area_total || 0),
            puntos: Number(user.puntos_gremio || 0),
            ubicacion: {
              lat: Number(user.latitud || -0.1807),
              lng: Number(user.longitud || -78.4678),
            },
            direccion: `Lat: ${user.latitud}, Lng: ${user.longitud}`,
          }
        : null

      return res.json({
        mensaje: 'Inicio de sesión exitoso',
        usuario: {
          id: Number(user.id_usuario),
          usuario: user.nombre_usuario,
          rol: 'jugador',
          nombre: `${user.nombres || ''} ${user.apellidos || ''}`.trim() || user.nombre_usuario,
          descripcion: user.descripcion,
          puntos: Number(user.puntos || 0),
          rango: user.rango || 'Novato',
          gremioId: gremioIdNum,
          gremioNombre: user.nombre_gremio || null,
          rolGremio: gremioIdNum ? guildRole(user.rol_en_gremio) : null,
          huertoId: user.id_huerto ? Number(user.id_huerto) : null,
          huertoTipo: user.imagen_huerto ? tipoDesdeImagen(user.imagen_huerto) : null,
        },
        gremio: gremioObj,
      })
    } catch (dbErr) {
      console.warn('[Auth] Error consultando PostgreSQL:', dbErr.message)
      return res.status(503).json({ error: 'No se pudo iniciar sesión en la base de datos.' })
    }
  } catch (error) {
    console.error('[Auth.login]', error)
    return res.status(500).json({ error: 'Error interno en el servidor.' })
  }
}

export const login = createLogin()

export async function logout(req, res) {
  await new Promise((resolve) => {
    req.session.destroy((err) => {
      if (err) {
        res.status(500).json({ error: 'No se pudo cerrar la sesión.' })
      } else {
        res.clearCookie(COOKIE_NAME, cookieOptions)
        res.json({ mensaje: 'Sesión cerrada.' })
      }
      resolve()
    })
  })
}

export async function presence(req, res) {
  if (!req.session.usuarioId) return res.status(401).json({ error: 'Tu sesión terminó. Inicia sesión nuevamente.' })
  try {
    await touchSharedPresence(req)
  } catch (error) {
    console.error('[Presencia]', error.code || 'ERROR')
    return res.status(503).json({ error: 'No se pudo actualizar la presencia. Inténtalo más tarde.' })
  }
  res.json({ lastSeen: req.session.sharedLastSeen || req.session.lastSeen, nextUpdateAt: req.session.presenceDueAt || null })
}
