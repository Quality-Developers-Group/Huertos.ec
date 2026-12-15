// M3-02 (#71): cabeceras de seguridad, límite de intentos y errores del cuerpo de la petición.
import helmet from 'helmet'
import { rateLimit, ipKeyGenerator } from 'express-rate-limit'

const MINUTE = 60 * 1000

// La API solo responde JSON: helmet añade nosniff, HSTS, frameguard y una CSP restrictiva,
// y quita X-Powered-By para no revelar el framework.
export const securityHeaders = () => helmet()

const tooMany = (mensaje) => (req, res, next, options) => res.status(options.statusCode).json({ error: mensaje })

// Login: solo cuentan los intentos fallidos, por IP y usuario, para frenar la fuerza bruta
// sin bloquear a otros usuarios que comparten la misma red.
export function loginLimiter({ limit = 10, windowMs = 15 * MINUTE } = {}) {
  return rateLimit({
    windowMs, limit,
    skipSuccessfulRequests: true,
    standardHeaders: 'draft-8', legacyHeaders: false,
    keyGenerator: (req) => `${ipKeyGenerator(req.ip)}:${String(req.body?.usuario ?? '').trim().toLowerCase()}`,
    handler: tooMany('Demasiados intentos fallidos. Espera unos minutos antes de volver a intentarlo.'),
  })
}

// Registro: limita la creación masiva de cuentas desde una misma IP. Solo cuentan las cuentas creadas:
// un usuario repetido o un dato inválido no gasta intentos.
export function registrationLimiter({ limit = 20, windowMs = 60 * MINUTE } = {}) {
  return rateLimit({
    windowMs, limit,
    skipFailedRequests: true,
    standardHeaders: 'draft-8', legacyHeaders: false,
    handler: tooMany('Se crearon demasiadas cuentas desde esta conexión. Intenta más tarde.'),
  })
}

// Un JSON mal formado o demasiado grande es un error del cliente (400/413), no del servidor (500).
export function bodyErrorHandler(err, req, res, next) {
  if (err?.type === 'entity.parse.failed') return res.status(400).json({ error: 'El cuerpo de la petición no es un JSON válido.' })
  if (err?.type === 'entity.too.large') return res.status(413).json({ error: 'El cuerpo de la petición es demasiado grande.' })
  return next(err)
}
