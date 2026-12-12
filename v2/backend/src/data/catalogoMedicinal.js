import { fasesCrecimiento } from './fases.js'
import { growthDays } from './postgres.js'

function altitudEnMetros(value) {
  const text = String(value ?? '').trim()
  if (!/^[+-]?\d+(?:\.\d+)?$/.test(text)) return null
  const altitude = Number(text)
  return Number.isFinite(altitude) ? altitude : null
}

export function plantResponse(p) {
  return {
    id: Number(p.id_planta),
    nombre: p.nombre_comun,
    nombreCientifico: p.nombre_cientifico,
    tipo: p.tipo,
    region: p.region || 'Sierra',
    ciclo: p.ciclo_cultivo,
    diasCrecimiento: growthDays(p.ciclo_cultivo),
    resumen: p.descripcion || p.ciclo_cultivo,
    cuidados: p.cuidados || {},
    imagen: p.imagen || '',
    imagenMuerta: p.imagen_muerta || '',
    fases: p.fases || [],
    altitudMinima: altitudEnMetros(p.altitud_minima),
    altitudMaxima: altitudEnMetros(p.altitud_maxima),
  }
}

// El catálogo del juego requiere las cinco imágenes de crecimiento y cosecha.
// Las especies retiradas permanecen disponibles solo para su historial anterior.
export function plantaDisponibleEnCatalogo(planta) {
  if(!planta||planta.catalogo_activo===false)return false
  const fases=fasesCrecimiento(planta.fases)
  return [1,2,3,4,5].every(numero=>fases.some(f=>Number(f.fase)===numero
    &&typeof f.imagen==='string'&&f.imagen.trim().length>0))
}
