import { fasesCrecimiento } from './fases.js'
import { growthDays } from './postgres.js'

function altitudEnMetros(value) {
  const text = String(value ?? '').trim()
  if (!/^[+-]?\d+(?:\.\d+)?$/.test(text)) return null
  const altitude = Number(text)
  return Number.isFinite(altitude) ? altitude : null
}

export function plantResponse(p) {
  const soloConsulta = p.catalogo_referencia === true
  const uso = p.uso_medicinal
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
    usoMedicinal: uso ? {
      usos: uso.usos,
      contraindicaciones: uso.contraindicaciones,
      fuente: uso.fuente,
      aviso: uso.aviso,
    } : null,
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
