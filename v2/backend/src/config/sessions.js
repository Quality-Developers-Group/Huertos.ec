import session from 'express-session'
import connectPgSimple from 'connect-pg-simple'
import { randomBytes } from 'node:crypto'
import { pool, schema } from './db.js'

export const COOKIE_NAME = 'huertos.sid'
export const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
}

const SESSION_TABLE = 'sesion_usuario'

// Sesiones en PostgreSQL (migración 012): sobreviven reinicios y despliegues.
// Sin la tabla, solo fuera de producción se usa memoria para no bloquear el desarrollo.
export async function createSessionStore({ db = pool, production = process.env.NODE_ENV === 'production' } = {}) {
  const { rows } = await db.query('SELECT to_regclass($1) IS NOT NULL AS existe', [`${schema}.${SESSION_TABLE}`])
  if (rows[0].existe) {
    const PgStore = connectPgSimple(session)
    return new PgStore({ pool: db, schemaName: schema, tableName: SESSION_TABLE })
  }
  const aviso = `Falta la tabla ${schema}.${SESSION_TABLE}. Aplica la migración 012 con: node scripts/migrate-msp.js --apply`
  if (production) throw new Error(aviso)
  console.warn(`[Sesiones] ${aviso}. Mientras tanto se guardan en memoria y se pierden al reiniciar.`)
  return new session.MemoryStore()
}

export function sessionMiddleware(store) {
  const secret = process.env.SESSION_SECRET
  if (!secret && process.env.NODE_ENV === 'production') {
    throw new Error('SESSION_SECRET es obligatorio en producción.')
  }
  return session({
    name: COOKIE_NAME,
    secret: secret || randomBytes(32).toString('hex'),
    store,
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: { ...cookieOptions, maxAge: 24 * 60 * 60 * 1000 },
  })
}

export async function startSession(req, usuarioId, source, rol = 'jugador') {
  await new Promise((resolve, reject) => req.session.regenerate((err) => err ? reject(err) : resolve()))
  req.session.usuarioId = Number(usuarioId)
  req.session.source = source
  req.session.rol = rol
  req.session.lastSeen = new Date().toISOString()
  await new Promise((resolve, reject) => req.session.save((err) => err ? reject(err) : resolve()))
}
