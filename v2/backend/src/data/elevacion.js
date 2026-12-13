import { httpError } from './postgres.js'

export function altitudEnMetros(value) {
  const text = String(value ?? '').trim()
  if (!/^[+-]?\d+(?:\.\d+)?$/.test(text)) return null
  const altitude = Number(text)
  return Number.isFinite(altitude) ? altitude : null
}

export async function consultarElevacion(latitud, longitud, fetcher = fetch) {
  const lat = altitudEnMetros(latitud)
  const lng = altitudEnMetros(longitud)
  if (lat === null || lng === null || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null
  const url = new URL('https://api.open-meteo.com/v1/elevation')
  url.search = new URLSearchParams({ latitude: lat, longitude: lng })
  try {
    const respuesta = await fetcher(url, { signal: AbortSignal.timeout(2000) })
    if (!respuesta.ok) return null
    const { elevation } = await respuesta.json()
    const metros = elevation?.[0]
    return Number.isFinite(metros) ? metros : null
  } catch {
    return null
  }
}

export async function registrarAltitudPendiente(db, gremio, consultar = consultarElevacion) {
  const actual = altitudEnMetros(gremio.altitud_msnm)
  if (actual !== null) return actual

  const metros = await consultar(gremio.latitud, gremio.longitud)
  if (metros === null) return null
  const { rows } = await db.query(`UPDATE gremio SET altitud_msnm=$2
    WHERE id_gremio=$1 AND altitud_msnm IS NULL AND latitud=$3 AND longitud=$4
    RETURNING altitud_msnm`, [gremio.id_gremio, metros, gremio.latitud, gremio.longitud])
  if (rows.length) return altitudEnMetros(rows[0].altitud_msnm)
  const vigente = await db.query('SELECT altitud_msnm FROM gremio WHERE id_gremio=$1', [gremio.id_gremio])
  return altitudEnMetros(vigente.rows[0]?.altitud_msnm)
}

export function advertenciaAltitud(altitud, minima, maxima) {
  const huerto = altitudEnMetros(altitud)
  const min = altitudEnMetros(minima)
  const max = altitudEnMetros(maxima)
  if (huerto === null || min === null || max === null || min > max || (min <= huerto && huerto <= max)) return null
  return { huerto, minima: min, maxima: max }
}

export function exigirConfirmacionAltitud(huerto, planta, confirmacion) {
  const advertencia = advertenciaAltitud(huerto, planta.altitud_minima, planta.altitud_maxima)
  if (advertencia && !Object.keys(advertencia).every(campo => advertencia[campo] === confirmacion?.[campo])) {
    throw Object.assign(httpError(409, 'La altitud del huerto está fuera del rango de esta planta.'), { advertenciaAltitud: advertencia })
  }
}
