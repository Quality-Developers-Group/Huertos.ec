// HU-011: crea una cuenta de supervisor del Ministerio. No hay registro público.
// Uso: node scripts/crear-usuario-msp.js --usuario supervisor_msp --nombres Ana --apellidos Paz
//        --fecha-nacimiento 1990-01-31 --genero F [--cargo "Técnica zonal"]
// La contraseña se toma de la variable MSP_PASSWORD; si no existe, se genera y se muestra una vez.
import { parseArgs } from 'node:util'
import { randomBytes } from 'node:crypto'
import { pool, transaction } from '../src/config/db.js'
import { createMinistryAccount } from '../src/data/msp.js'

try {
  const { values } = parseArgs({
    options: {
      usuario: { type: 'string' }, nombres: { type: 'string' }, apellidos: { type: 'string' },
      'fecha-nacimiento': { type: 'string' }, genero: { type: 'string' }, cargo: { type: 'string' },
    },
  })
  const generated = process.env.MSP_PASSWORD ? null : randomBytes(12).toString('base64url')
  await transaction((db) => createMinistryAccount(db, {
    ...values,
    fechaNacimiento: values['fecha-nacimiento'],
    contrasena: process.env.MSP_PASSWORD || generated,
  }))
  console.log(`Cuenta del Ministerio creada: ${values.usuario}`)
  if (generated) console.log(`Contraseña (se muestra solo ahora): ${generated}`)
} catch (error) {
  console.error('No se creó la cuenta:', error.code === '23505' ? 'ese nombre de usuario ya existe.' : error.message)
  process.exitCode = 1
} finally {
  await pool.end()
}
