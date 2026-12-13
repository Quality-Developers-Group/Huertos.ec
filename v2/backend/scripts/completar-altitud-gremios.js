import { checkDbConnection, pool, query } from '../src/config/db.js'
import { registrarAltitudPendiente } from '../src/data/elevacion.js'

try {
  await checkDbConnection()
  const { rows } = await query(`SELECT id_gremio, latitud, longitud, altitud_msnm
    FROM gremio WHERE altitud_msnm IS NULL AND latitud BETWEEN -90 AND 90 AND longitud BETWEEN -180 AND 180
    ORDER BY id_gremio`)
  if (process.argv.includes('--apply')) {
    let completados = 0
    for (const gremio of rows) {
      if (await registrarAltitudPendiente({ query }, gremio) !== null) completados++
    }
    console.log(`${completados} de ${rows.length} gremios pendientes tienen altitud registrada.`)
  } else {
    console.log(`${rows.length} gremios con coordenadas válidas y altitud pendiente. Usa --apply para guardar.`)
  }
} catch (error) {
  console.error('No se pudo completar la altitud:', error.code || error.message)
  process.exitCode = 1
} finally {
  await pool.end()
}
