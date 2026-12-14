export const REGIONES_ECUADOR = ['Costa', 'Sierra', 'Amazonía', 'Galápagos']

export const PISOS_ALTITUDINALES = [
  { id: '0-1000', etiqueta: '0–1000 m', min: 0, max: 1000 },
  { id: '1000-2200', etiqueta: '1000–2200 m', min: 1000, max: 2200 },
  { id: '2200-3200', etiqueta: '2200–3200 m', min: 2200, max: 3200 },
  { id: 'mas-3200', etiqueta: 'Más de 3200 m', min: 3200, max: Infinity },
]

const normalizar = (texto) => String(texto ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()

function coincideRegion(regionPlanta, region) {
  if (!region) return true
  const texto = normalizar(regionPlanta)
  if (region === 'Sierra') return /sierra|paramo|valles/.test(texto)
  if (region === 'Amazonía') return texto.includes('amaz')
  return texto.includes(normalizar(region))
}

function tieneRango({ altitudMinima, altitudMaxima }) {
  return Number.isFinite(altitudMinima) && Number.isFinite(altitudMaxima) && altitudMinima <= altitudMaxima
}

export function mostrarRangoAltitud(planta) {
  if (!tieneRango(planta)) return 'Altitud sin registrar'
  return `${planta.altitudMinima}–${planta.altitudMaxima} m\u00a0s.\u00a0n.\u00a0m.`
}

function intersectaPiso({ altitudMinima, altitudMaxima }, piso) {
  if (!piso) return true
  const alcanzaMinimo = piso.max === Infinity ? altitudMaxima > piso.min : altitudMaxima >= piso.min
  return alcanzaMinimo && altitudMinima <= piso.max
}

export function filtrarPlantas(plantas, {
  busqueda = '', tipo = '', region = '', piso = '', altitudHuerto = null, compatibles = altitudHuerto != null,
}) {
  const termino = normalizar(busqueda)
  const intervalo = PISOS_ALTITUDINALES.find((opcion) => opcion.id === piso)

  return plantas.filter((planta) => {
    if (compatibles && planta.soloConsulta) return false
    if (tipo && planta.tipo !== tipo) return false
    if (!coincideRegion(planta.region, region)) return false
    if (termino && ![planta.nombre, planta.nombreCientifico, planta.tipo, planta.region]
      .some((campo) => normalizar(campo).includes(termino))) return false
    if (!intervalo && altitudHuerto == null) return true
    if (!tieneRango(planta)) return false

    const { altitudMinima, altitudMaxima } = planta
    return intersectaPiso(planta, intervalo)
      && (altitudHuerto == null || (altitudMinima <= altitudHuerto && altitudHuerto <= altitudMaxima))
  })
}
