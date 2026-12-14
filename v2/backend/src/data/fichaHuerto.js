// HU-012: ficha física verificada del huerto real. Cada visita crea una revisión nueva (historial);
// no modifica el huerto del juego, para no alterar parcelas ni cultivos existentes.
import { httpError } from './postgres.js'
import { isValidBirthDate } from './registration.js'
import { recordAudit } from './msp.js'

const ids = (rows) => rows.map((r) => ({ ...r, id: Number(r.id) }))

export async function readCatalogs(db) {
  const [disenos, subdisenos, cercas, subcercas, suelos, riegos, abonos] = await Promise.all([
    db.query('SELECT "id_diseño" AS id, nombre FROM "diseño_huerto" ORDER BY 1'),
    db.query('SELECT "id_diseño" AS padre, "id_subdiseño" AS id, nombre FROM "subdiseño_huerto" ORDER BY 2'),
    db.query('SELECT id_cerca AS id, nombre FROM cerca_seguridad ORDER BY 1'),
    db.query('SELECT id_cerca AS padre, id_subcerca AS id, nombre FROM subcerca_seguridad ORDER BY 2'),
    db.query('SELECT id_suelo AS id, nombre FROM tipo_suelo ORDER BY 1'),
    db.query('SELECT id_riego AS id, nombre FROM tipo_riego ORDER BY 1'),
    db.query('SELECT id_abono AS id, nombre FROM tipo_abono ORDER BY 1'),
  ])
  const hijos = (padres, filas) => ids(padres.rows).map((p) => ({
    ...p, hijos: ids(filas.rows).filter((f) => Number(f.padre) === p.id).map(({ id, nombre }) => ({ id, nombre })),
  }))
  return {
    disenos: hijos(disenos, subdisenos).map(({ hijos: subdisenos, ...d }) => ({ ...d, subdisenos })),
    cercas: hijos(cercas, subcercas).map(({ hijos: subcercas, ...c }) => ({ ...c, subcercas })),
    suelos: ids(suelos.rows),
    riegos: ids(riegos.rows),
    abonos: ids(abonos.rows),
  }
}

const asId = (value) => (typeof value === 'number' || (typeof value === 'string' && /^\d+$/.test(value))) && Number(value) > 0
  ? Number(value) : null

// Devuelve los valores limpios y un error por campo, para señalarlos todos a la vez.
export function validateFicha(body, catalogos, now = new Date()) {
  const b = body && typeof body === 'object' ? body : {}
  const errores = {}
  const values = {}

  if (isValidBirthDate(b.fechaVisita, now)) values.fechaVisita = b.fechaVisita
  else errores.fechaVisita = 'Ingresa una fecha de visita válida que no sea futura.'

  const area = typeof b.areaM2 === 'string' && b.areaM2.trim() !== '' ? Number(b.areaM2) : b.areaM2
  // La columna guarda 2 decimales: se redondea antes de validar para que 0.001 no pase como positivo y llegue a la base como 0.00.
  const areaRedondeada = typeof area === 'number' && Number.isFinite(area) ? Math.round(area * 100) / 100 : null
  if (areaRedondeada !== null && areaRedondeada >= 0.01 && areaRedondeada <= 1_000_000) values.areaM2 = areaRedondeada
  else errores.areaM2 = 'El área debe estar entre 0,01 y 1 000 000 m² (máximo 2 decimales).'

  const diseno = catalogos.disenos.find((d) => d.id === asId(b.idDiseno))
  if (diseno) values.idDiseno = diseno.id
  else errores.idDiseno = 'Elige un diseño de huerto.'
  const subdiseno = diseno?.subdisenos.find((s) => s.id === asId(b.idSubdiseno))
  if (subdiseno) values.idSubdiseno = subdiseno.id
  else if (diseno) errores.idSubdiseno = 'Elige un tipo que pertenezca al diseño elegido.'
  else errores.idSubdiseno = 'Elige primero el diseño.'

  const cerca = catalogos.cercas.find((c) => c.id === asId(b.idCerca))
  if (cerca) values.idCerca = cerca.id
  else errores.idCerca = 'Elige un tipo de cerca.'
  const subcerca = cerca?.subcercas.find((s) => s.id === asId(b.idSubcerca))
  if (subcerca) values.idSubcerca = subcerca.id
  else if (cerca) errores.idSubcerca = 'Elige un material que pertenezca a la cerca elegida.'
  else errores.idSubcerca = 'Elige primero la cerca.'

  for (const [campo, lista, mensaje] of [['idSuelo', catalogos.suelos, 'Elige un tipo de suelo.'],
    ['idRiego', catalogos.riegos, 'Elige un tipo de riego.'], ['idAbono', catalogos.abonos, 'Elige un tipo de abono.']]) {
    const item = lista.find((i) => i.id === asId(b[campo]))
    if (item) values[campo] = item.id
    else errores[campo] = mensaje
  }

  const altitud = b.altitudMsnm === '' || b.altitudMsnm == null ? null : Number(b.altitudMsnm)
  if (altitud === null) values.altitudMsnm = null
  else if (Number.isInteger(altitud) && altitud >= 0 && altitud <= 6400) values.altitudMsnm = altitud
  else errores.altitudMsnm = 'La altitud debe ser un número entero entre 0 y 6400 m s. n. m.'

  const observaciones = typeof b.observaciones === 'string' ? b.observaciones.trim() : ''
  if (b.observaciones != null && typeof b.observaciones !== 'string') errores.observaciones = 'Las observaciones deben ser texto.'
  else if (observaciones.length > 1000) errores.observaciones = 'Las observaciones admiten hasta 1000 caracteres.'
  else values.observaciones = observaciones || null

  return { errores, values }
}

const SELECT_REVISION = `SELECT r.id_revision::text AS id, r.fecha_visita::text AS "fechaVisita", r.area_m2::float8 AS "areaM2",
  r."id_diseño" AS "idDiseno", r."id_subdiseño" AS "idSubdiseno", r.id_cerca AS "idCerca", r.id_subcerca AS "idSubcerca",
  r.id_suelo AS "idSuelo", r.id_riego AS "idRiego", r.id_abono AS "idAbono", r.altitud_msnm AS "altitudMsnm",
  r.observaciones, r.registrado_en AS "registradoEn", m.nombre_usuario AS "revisadoPor"
  FROM revision_huerto r JOIN usuario_ministerio m ON m.id_usuario=r.revisado_por
  WHERE r.id_huerto=$1 ORDER BY r.fecha_visita DESC, r.id_revision DESC`
const CAMPOS_ID = ['idDiseno', 'idSubdiseno', 'idCerca', 'idSubcerca', 'idSuelo', 'idRiego', 'idAbono']
const normalizar = (row) => row && Object.fromEntries(Object.entries(row).map(([k, v]) => [k, CAMPOS_ID.includes(k) ? Number(v) : v]))

export async function readFicha(db, huertoId, limite = 10) {
  const { rows } = await db.query(`${SELECT_REVISION} LIMIT ${Number(limite)}`, [huertoId])
  const revisiones = rows.map(normalizar)
  return { huertoId: Number(huertoId), vigente: revisiones[0] || null, revisiones }
}

export async function saveFicha(tx, { mspId, huertoId, body }) {
  // Serializa guardados simultáneos del mismo huerto y mantiene coherente la comparación con la anterior.
  const huerto = (await tx.query('SELECT id_huerto, id_gremio FROM huerto WHERE id_huerto=$1 FOR UPDATE', [huertoId])).rows[0]
  if (!huerto) throw httpError(404, 'Huerto no encontrado.')
  const { errores, values } = validateFicha(body, await readCatalogs(tx))
  if (Object.keys(errores).length) {
    throw Object.assign(httpError(400, 'Revisa los campos marcados.'), { campos: errores })
  }
  const anterior = normalizar((await tx.query(`${SELECT_REVISION} LIMIT 1`, [huertoId])).rows[0])
  const { rows } = await tx.query(`INSERT INTO revision_huerto(id_huerto,revisado_por,fecha_visita,area_m2,"id_diseño","id_subdiseño",
    id_cerca,id_subcerca,id_suelo,id_riego,id_abono,altitud_msnm,observaciones)
    VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING id_revision::text AS id`,
  [huertoId, mspId, values.fechaVisita, values.areaM2, values.idDiseno, values.idSubdiseno, values.idCerca,
    values.idSubcerca, values.idSuelo, values.idRiego, values.idAbono, values.altitudMsnm, values.observaciones])
  const cambios = anterior
    ? Object.fromEntries(Object.entries(values).filter(([k, v]) => anterior[k] !== v).map(([k, v]) => [k, [anterior[k], v]]))
    : null
  // Misma transacción: si la auditoría falla, la ficha no se guarda.
  await recordAudit(tx, mspId, 'registrar_ficha', Number(huerto.id_gremio), {
    huertoId, detalle: { revision: rows[0].id, primeraFicha: !anterior, cambios, ...(anterior ? {} : { valores: values }) },
  })
  return readFicha(tx, huertoId)
}
