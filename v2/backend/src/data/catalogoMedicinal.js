import { fasesCrecimiento } from './fases.js'
import { growthDays } from './postgres.js'
import { preparacionesMsp } from './preparacionesMsp.js'
import { altitudEnMetros } from './elevacion.js'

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

function precaucionesVerificadasList(especie, extras) {
  const resultado = []
  const vistos = new Set()
  const agregar = (item) => {
    const t = texto(item?.texto)
    const f = texto(item?.fuente)
    const u = texto(item?.url)
    if (!t || !f || !u || vistos.has(t)) return
    vistos.add(t)
    resultado.push({ texto: t, fuente: f, url: u })
  }
  const base = precaucionesPorEspecie.get(especie)
  if (base) agregar(base)
  if (Array.isArray(extras)) {
    for (const item of extras) agregar(item)
  }
  return resultado
}

function usoMedicinalResponse(planta) {
  const uso = planta.uso_medicinal
  const fuente = texto(uso?.fuente)
  if (!fuente) return null

  const nombre = texto(planta.nombre_comun)?.toLowerCase()
  const especie = texto(planta.nombre_cientifico)?.toLowerCase()
  const clave = `${nombre}|${especie}`
  const preparacion = preparacionesMsp[clave]

  const partesJson = lista(uso.partesUsadas)
  const formasJson = lista(uso.formasPreparacion)
  const indicacionesJson = lista(uso.indicacionesEstructuradas)

  return {
    usos: lista(uso.usos),
    indicaciones: indicacionesJson.length ? indicacionesJson : (preparacion?.indicaciones ?? []),
    partesUsadas: partesJson.length ? partesJson : (preparacion?.partes ?? []),
    formasPreparacion: formasJson.length ? formasJson : (preparacion?.formas ?? []),
    contraindicaciones: lista(uso.contraindicaciones),
    precaucionesVerificadas: precaucionesVerificadasList(especie, uso.precaucionesVerificadas),
    cualidadAndina: texto(uso.cualidadAndina),
    fuente,
    aviso: texto(uso.aviso) ?? AVISO_MSP,
  }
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
