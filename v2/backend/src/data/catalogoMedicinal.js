import { fasesCrecimiento } from './fases.js'
import { growthDays } from './postgres.js'
import { preparacionesMsp } from './preparacionesMsp.js'

const AVISO_MSP = 'Información orientativa sobre usos tradicionales. No sustituye la valoración ni la prescripción de un profesional de la salud.'

const precaucionesPorEspecie = new Map([
  ['bixa orellana', {
    texto: 'Un sangrado abundante después del parto requiere atención médica urgente.',
    fuente: 'OMS · Hemorragia posparto',
    url: 'https://www.who.int/publications/i/item/9789240115637/',
  }],
  ['matricaria chamomilla', {
    texto: 'Puede causar reacciones alérgicas. Se han notificado interacciones con warfarina.',
    fuente: 'NCCIH · Manzanilla',
    url: 'https://www.nccih.nih.gov/health/chamomile',
  }],
  ['manihot esculenta', {
    texto: 'La yuca contiene compuestos que pueden liberar cianuro. Evita ingerir jugo de hojas crudas.',
    fuente: 'OMS · Cianuro en alimentos',
    url: 'https://www.who.int/docs/default-source/wash-documents/wash-chemicals/cyanide-background-document.pdf#page=12',
  }],
  ['annona cherimola', {
    texto: 'Evita el contacto de las semillas y sus extractos con los ojos. Se han documentado lesiones corneales.',
    fuente: 'Revista Peruana de Medicina Experimental y Salud Pública',
    url: 'https://paperity.org/p/190922888/ulceras-corneales-producidas-por-el-macerado-de-semillas-de-chirimoya-annona-cherimola',
  }],
])

const texto = (valor) => typeof valor === 'string' && valor.trim() ? valor.trim() : null
const lista = (valor) => Array.isArray(valor) ? valor.map(texto).filter(Boolean) : []

function usoMedicinalResponse(planta) {
  const uso = planta.uso_medicinal
  const fuente = texto(uso?.fuente)
  if (!fuente) return null

  const nombre = texto(planta.nombre_comun)?.toLowerCase()
  const especie = texto(planta.nombre_cientifico)?.toLowerCase()
  const clave = `${nombre}|${especie}`
  const preparacion = preparacionesMsp[clave]
  const precaucion = precaucionesPorEspecie.get(especie)

  return {
    usos: lista(uso.usos),
    indicaciones: preparacion?.indicaciones ?? [],
    partesUsadas: preparacion?.partes ?? [],
    formasPreparacion: preparacion?.formas ?? [],
    contraindicaciones: lista(uso.contraindicaciones),
    precaucionesVerificadas: precaucion ? [precaucion] : [],
    cualidadAndina: texto(uso.cualidadAndina),
    fuente,
    aviso: texto(uso.aviso) ?? AVISO_MSP,
  }
}

function altitudEnMetros(value) {
  const text = String(value ?? '').trim()
  if (!/^[+-]?\d+(?:\.\d+)?$/.test(text)) return null
  const altitude = Number(text)
  return Number.isFinite(altitude) ? altitude : null
}

export function plantResponse(p) {
  const soloConsulta = p.catalogo_referencia === true
  return {
    id: Number(p.id_planta),
    nombre: p.nombre_comun,
    nombreCientifico: p.nombre_cientifico,
    tipo: p.tipo,
    region: p.region || (soloConsulta ? null : 'Sierra'),
    ciclo: p.ciclo_cultivo,
    diasCrecimiento: soloConsulta && !p.ciclo_cultivo ? null : growthDays(p.ciclo_cultivo),
    resumen: p.descripcion || p.ciclo_cultivo,
    cuidados: p.cuidados || {},
    imagen: p.imagen || '',
    imagenMuerta: p.imagen_muerta || '',
    fases: p.fases || [],
    altitudMinima: altitudEnMetros(p.altitud_minima),
    altitudMaxima: altitudEnMetros(p.altitud_maxima),
    soloConsulta,
    usoMedicinal: usoMedicinalResponse(p),
  }
}

export function plantaVisibleEnCatalogo(planta, incluirReferencias) {
  return plantaDisponibleEnCatalogo(planta)
    || (incluirReferencias && planta?.catalogo_referencia === true)
}

// El catálogo del juego requiere las cinco imágenes de crecimiento y cosecha.
// Las especies retiradas permanecen disponibles solo para su historial anterior.
export function plantaDisponibleEnCatalogo(planta) {
  if(!planta||planta.catalogo_activo===false)return false
  const fases=fasesCrecimiento(planta.fases)
  return [1,2,3,4,5].every(numero=>fases.some(f=>Number(f.fase)===numero
    &&typeof f.imagen==='string'&&f.imagen.trim().length>0))
}
