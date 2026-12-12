// Clasificación editorial de los Lineamientos MSP (2017), anexo 2.1.
// Las fichas históricas guardan las recetas como texto libre. La API solo usa
// las partes de la planta principal y las formas que se pudieron identificar.
export const preparacionesMsp = {
  'achiote|bixa orellana': {
    partes: ['Hojas'], formas: ['Cocción', 'Baño'],
    indicaciones: ['Prostatitis', 'Hemorragias posparto'],
  },
  'albahaca|ocimum basilicum': {
    partes: ['Hojas', 'Tallos'], formas: ['Infusión', 'Zumo'],
    indicaciones: ['Gases estomacales', 'Menstruación irregular y sangrado abundante'],
  },
  'cola de caballo|equisetum bogotense': {
    partes: ['Tallo'], formas: ['Cocción'],
    indicaciones: ['Afecciones urinarias', 'Reumatismo y dolores del cuerpo'],
  },
  'hierba luisa|cymbopogon citratus': {
    partes: ['Hojas'], formas: ['Vaporización', 'Cocción'],
    indicaciones: ['Gripe', 'Producción de leche materna'],
  },
  'jengibre|zingiber officinale': {
    partes: ['Rizoma'], formas: ['Emplasto'],
    indicaciones: ['Inflamaciones y golpes', 'Cólicos'],
  },
  'manzanilla|matricaria chamomilla': {
    partes: [], formas: ['Lavado'],
    indicaciones: ['Uso tradicional complementario en el posparto'],
  },
  'sangre de drago|croton lechleri': {
    partes: ['Látex'], formas: [],
    indicaciones: ['Mencionada como ingrediente en una ficha del anexo 2.1'],
  },
  'achicoria|cichorium intybus': {
    partes: ['Flores', 'Hojas'], formas: ['Infusión'],
    indicaciones: ['Afecciones de la vesícula'],
  },
  'algodón|gossypium barbadense': {
    partes: ['Semillas', 'Raíz'], formas: [],
    indicaciones: ['Dolor de oído', 'Sangrado menstrual abundante'],
  },
  'palo de serpiente|cespedesia spathulata': {
    partes: ['Raíz'], formas: ['Cocción', 'Zumo'],
    indicaciones: ['Diarrea, tos y gripe', 'Sangrado menstrual abundante'],
  },
  'chirimoya|annona cherimola': {
    partes: ['Semillas'], formas: [],
    indicaciones: ['Uso tradicional registrado contra los piojos'],
  },
  'chukri yuyu|kalanchoe pinnata': {
    partes: ['Hojas'], formas: ['Lavado'],
    indicaciones: ['Heridas, fracturas y lisiaduras'],
  },
  'lumbricina|spigelia anthelmia': {
    partes: [], formas: [],
    indicaciones: ['Uso tradicional registrado como desparasitante intestinal'],
  },
  'guayaba|psidium guajava': {
    partes: ['Fruto'], formas: [],
    indicaciones: ['Diarrea y vómito'],
  },
  'capulí|prunus serotina': {
    partes: ['Hojas'], formas: ['Limpia tradicional'],
    indicaciones: ['Mal aire y espanto en la tradición local'],
  },
  'limón sutil|citrus aurantifolia': {
    partes: ['Fruto'], formas: ['Zumo'],
    indicaciones: ['Cólicos'],
  },
  'yuca|manihot esculenta': {
    partes: ['Hojas'], formas: ['Limpia tradicional', 'Zumo'],
    indicaciones: ['Fiebre'],
  },
  'aguacate|persea americana': {
    partes: ['Hojas'], formas: [],
    indicaciones: ['Neuralgias'],
  },
  'ají|capsicum annuum': {
    partes: [], formas: ['Limpia tradicional'],
    indicaciones: ['Mal viento en la tradición local'],
  },
  'guayusa|ilex guayusa': {
    partes: ['Hojas'], formas: [],
    indicaciones: ['Espanto y dolores del cuerpo'],
  },
}
