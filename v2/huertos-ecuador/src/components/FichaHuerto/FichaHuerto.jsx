import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../Button/Button'
import { goToLogin, idPositivo } from '../../authSession'
import styles from './FichaHuerto.module.css'

const hoy = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const VACIO = {
  fechaVisita: '', areaM2: '', idDiseno: '', idSubdiseno: '', idCerca: '', idSubcerca: '',
  idSuelo: '', idRiego: '', idAbono: '', altitudMsnm: '', observaciones: '',
}

// Mismas reglas que el servidor: el cliente avisa al instante, el servidor decide.
function validar(v) {
  const e = {}
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v.fechaVisita) || v.fechaVisita > hoy()) e.fechaVisita = 'Ingresa una fecha de visita válida que no sea futura.'
  const area = Number(v.areaM2)
  if (v.areaM2 === '' || !Number.isFinite(area) || Math.round(area * 100) / 100 < 0.01 || area > 1_000_000) {
    e.areaM2 = 'El área debe estar entre 0,01 y 1 000 000 m² (máximo 2 decimales).'
  }
  if (!v.idDiseno) e.idDiseno = 'Elige un diseño de huerto.'
  if (!v.idSubdiseno) e.idSubdiseno = 'Elige el tipo de huerto.'
  if (!v.idCerca) e.idCerca = 'Elige un tipo de cerca.'
  if (!v.idSubcerca) e.idSubcerca = 'Elige el material de la cerca.'
  if (!v.idSuelo) e.idSuelo = 'Elige un tipo de suelo.'
  if (!v.idRiego) e.idRiego = 'Elige un tipo de riego.'
  if (!v.idAbono) e.idAbono = 'Elige un tipo de abono.'
  if (v.altitudMsnm !== '' && !(Number.isInteger(Number(v.altitudMsnm)) && Number(v.altitudMsnm) >= 0 && Number(v.altitudMsnm) <= 6400)) {
    e.altitudMsnm = 'La altitud debe ser un entero entre 0 y 6400 m s. n. m.'
  }
  if (v.observaciones.length > 1000) e.observaciones = 'Máximo 1000 caracteres.'
  return e
}

const desdeFicha = (f) => !f ? { ...VACIO, fechaVisita: hoy() } : {
  fechaVisita: hoy(), areaM2: String(f.areaM2), idDiseno: String(f.idDiseno), idSubdiseno: String(f.idSubdiseno),
  idCerca: String(f.idCerca), idSubcerca: String(f.idSubcerca), idSuelo: String(f.idSuelo), idRiego: String(f.idRiego),
  idAbono: String(f.idAbono), altitudMsnm: f.altitudMsnm == null ? '' : String(f.altitudMsnm), observaciones: f.observaciones || '',
}

// HU-012: ficha física verificada del huerto. Cada guardado crea una revisión nueva.
function FichaHuerto({ huertoId }) {
  const navigate = useNavigate()
  // El ID llega de la API: solo se usa en la URL si es un entero positivo.
  const id = idPositivo(huertoId)
  const [catalogos, setCatalogos] = useState(null)
  const [ficha, setFicha] = useState(undefined)
  const [valores, setValores] = useState(null)
  const [errores, setErrores] = useState({})
  const [mensaje, setMensaje] = useState('')
  const [guardando, setGuardando] = useState(false)

  async function pedir(ruta, opciones) {
    const res = await fetch(ruta, { credentials: 'include', ...opciones })
    if (res.status === 401) { goToLogin(); return null }
    if (res.status === 403) { navigate('/juego', { replace: true }); return null }
    return res
  }

  useEffect(() => {
    let activo = true
    async function cargar() {
      if (!id) return setMensaje('El huerto seleccionado no es válido.')
      const [c, f] = await Promise.all([pedir('/api/msp/catalogos'), pedir(`/api/msp/huertos/${id}/ficha`)])
      if (!activo || !c || !f) return
      const datosFicha = await f.json()
      if (!c.ok || !f.ok) return setMensaje(datosFicha.error || 'No se pudo cargar la ficha.')
      setCatalogos(await c.json())
      setFicha(datosFicha)
      setValores(desdeFicha(datosFicha.vigente))
    }
    cargar().catch(() => { if (activo) setMensaje('No se pudo conectar con el servidor.') })
    return () => { activo = false }
    // pedir solo usa navigate, estable entre renders
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  function cambiar(evento) {
    const { name, value } = evento.target
    const nuevos = { ...valores, [name]: value }
    if (name === 'idDiseno') nuevos.idSubdiseno = ''
    if (name === 'idCerca') nuevos.idSubcerca = ''
    setValores(nuevos)
    setMensaje('')
    if (Object.keys(errores).length) setErrores(validar(nuevos))
  }

  async function guardar(evento) {
    evento.preventDefault()
    const encontrados = validar(valores)
    setErrores(encontrados)
    if (Object.keys(encontrados).length) return setMensaje('Revisa los campos marcados.')
    setGuardando(true)
    try {
      const res = await pedir(`/api/msp/huertos/${id}/ficha`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(valores),
      })
      if (!res) return
      const datos = await res.json()
      if (!res.ok) {
        // Se conservan los datos escritos y se señala cada campo.
        setErrores(datos.campos || {})
        return setMensaje(datos.error || 'No se pudo guardar la ficha.')
      }
      setFicha(datos)
      setValores(desdeFicha(datos.vigente))
      setErrores({})
      setMensaje('Ficha guardada. La revisión quedó registrada en la auditoría.')
    } catch {
      setMensaje('No se pudo conectar con el servidor. Tus datos siguen en el formulario.')
    } finally {
      setGuardando(false)
    }
  }

  if (!valores || !catalogos) {
    return <section className={styles.bloque}><h3>Ficha física del huerto</h3><p role="status">{mensaje || 'Cargando…'}</p></section>
  }

  const diseno = catalogos.disenos.find((d) => String(d.id) === valores.idDiseno)
  const cerca = catalogos.cercas.find((c) => String(c.id) === valores.idCerca)
  const nombre = (lista, id) => lista.find((i) => i.id === id)?.nombre
  const vigente = ficha?.vigente

  function selector(campo, etiqueta, opciones, deshabilitado = false) {
    return (
      <div className={`${styles.campo} ${errores[campo] ? styles.conError : ''}`}>
        <label htmlFor={`ficha-${campo}`}>{etiqueta}</label>
        <select id={`ficha-${campo}`} name={campo} value={valores[campo]} onChange={cambiar} disabled={deshabilitado}
          aria-invalid={Boolean(errores[campo])} aria-describedby={errores[campo] ? `ficha-${campo}-error` : undefined}>
          <option value="">Selecciona…</option>
          {opciones.map((o) => <option key={o.id} value={o.id}>{o.nombre}</option>)}
        </select>
        {errores[campo] && <span className={styles.errorTexto} id={`ficha-${campo}-error`} role="alert">⚠ {errores[campo]}</span>}
      </div>
    )
  }
  function entrada(campo, etiqueta, props = {}) {
    return (
      <div className={`${styles.campo} ${errores[campo] ? styles.conError : ''}`}>
        <label htmlFor={`ficha-${campo}`}>{etiqueta}</label>
        <input id={`ficha-${campo}`} name={campo} value={valores[campo]} onChange={cambiar}
          aria-invalid={Boolean(errores[campo])} aria-describedby={errores[campo] ? `ficha-${campo}-error` : undefined} {...props} />
        {errores[campo] && <span className={styles.errorTexto} id={`ficha-${campo}-error`} role="alert">⚠ {errores[campo]}</span>}
      </div>
    )
  }

  return (
    <section className={styles.bloque} aria-labelledby="ficha-titulo">
      <h3 id="ficha-titulo">Ficha física del huerto</h3>
      {vigente ? (
        <p className={styles.resumen}>
          Última revisión: {vigente.fechaVisita} por {vigente.revisadoPor} · {vigente.areaM2} m² ·{' '}
          {nombre(catalogos.disenos, vigente.idDiseno)} · suelo {nombre(catalogos.suelos, vigente.idSuelo)?.toLowerCase()}
          {vigente.altitudMsnm != null && ` · ${vigente.altitudMsnm} m s. n. m.`}
        </p>
      ) : <p className={styles.resumen}>Todavía no hay una ficha registrada para este huerto.</p>}

      <form noValidate onSubmit={guardar}>
        <div className={styles.grilla}>
          {entrada('fechaVisita', 'Fecha de la visita', { type: 'date', max: hoy() })}
          {entrada('areaM2', 'Área (m²)', { type: 'number', min: '0', step: '0.01', inputMode: 'decimal' })}
          {selector('idDiseno', 'Diseño del huerto', catalogos.disenos)}
          {selector('idSubdiseno', 'Tipo de huerto', diseno?.subdisenos || [], !diseno)}
          {selector('idCerca', 'Tipo de cerca', catalogos.cercas)}
          {selector('idSubcerca', 'Material de la cerca', cerca?.subcercas || [], !cerca)}
          {selector('idSuelo', 'Suelo', catalogos.suelos)}
          {selector('idRiego', 'Riego', catalogos.riegos)}
          {selector('idAbono', 'Abono', catalogos.abonos)}
          {entrada('altitudMsnm', 'Altitud (m s. n. m., opcional)', { type: 'number', min: '0', max: '6400', step: '1', inputMode: 'numeric' })}
        </div>
        <div className={`${styles.campo} ${errores.observaciones ? styles.conError : ''}`}>
          <label htmlFor="ficha-observaciones">Observaciones técnicas (opcional)</label>
          <textarea id="ficha-observaciones" name="observaciones" rows="3" value={valores.observaciones} onChange={cambiar} />
          {errores.observaciones && <span className={styles.errorTexto} role="alert">⚠ {errores.observaciones}</span>}
        </div>
        <Button type="submit" disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar ficha'}</Button>
        <p className={styles.mensaje} role="status" aria-live="polite">{mensaje}</p>
      </form>

      {ficha?.revisiones.length > 1 && (
        <details>
          <summary>Historial de revisiones ({ficha.revisiones.length})</summary>
          <ul>
            {ficha.revisiones.map((r) => (
              <li key={r.id}>{r.fechaVisita} · {r.revisadoPor} · {r.areaM2} m² · {nombre(catalogos.disenos, r.idDiseno)}</li>
            ))}
          </ul>
        </details>
      )}
    </section>
  )
}

export default FichaHuerto
