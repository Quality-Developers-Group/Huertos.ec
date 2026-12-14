import { useId, useState } from 'react'
import { useApiData } from '../../hooks/useApiData'
import { resolverEvidencia, subirEvidencia, validarArchivo } from '../../services/evidencias'
import styles from './Evidencias.module.css'

const ETIQUETA = { pendiente: 'Pendiente de revisión', aprobada: 'Aprobada', rechazada: 'Rechazada' }
const fecha = (valor) => new Date(valor).toLocaleString('es-EC')

function Miniatura({ evidencia }) {
  return evidencia.url
    ? <a href={evidencia.url} target="_blank" rel="noreferrer">
        <img className={styles.miniatura} src={evidencia.url} loading="lazy" alt={evidencia.descripcion || 'Foto de respaldo del huerto'} />
      </a>
    : <p className={styles.sinImagen}>La imagen no está disponible por ahora.</p>
}

// HU-014: el jugador sube fotos de respaldo y ve el estado de cada una.
export function EvidenciasHuerto({ huertoId }) {
  const ids = useId()
  const { data: lista, error: errorLista, recargar } = useApiData(`/api/huertos/${encodeURIComponent(huertoId)}/evidencias`)
  const [archivo, setArchivo] = useState(null)
  const [vista, setVista] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [progreso, setProgreso] = useState(null)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')

  function elegir(event) {
    if (vista) URL.revokeObjectURL(vista)
    const elegido = event.target.files?.[0] || null
    setMensaje('')
    const problema = elegido ? validarArchivo(elegido) : ''
    setError(problema)
    setArchivo(problema ? null : elegido)
    setVista(elegido && !problema ? URL.createObjectURL(elegido) : '')
  }

  async function enviar(event) {
    event.preventDefault()
    const problema = validarArchivo(archivo)
    if (problema) return setError(problema)
    setError(''); setMensaje(''); setProgreso(0)
    try {
      await subirEvidencia(huertoId, archivo, { descripcion, onProgreso: setProgreso })
      setMensaje('Foto enviada. Quedó pendiente de revisión del Ministerio.')
      setArchivo(null); setVista(''); setDescripcion(''); event.target.reset()
      recargar()
    } catch (e) { setError(e.message) } finally { setProgreso(null) }
  }

  return (
    <section className={styles.bloque} aria-busy={progreso !== null}>
      <h3>Fotos de respaldo</h3>
      <form onSubmit={enviar} className={styles.formulario}>
        <label htmlFor={`${ids}-foto`}>Foto del trabajo realizado (JPG, PNG o WebP, máximo 5 MB)</label>
        <input id={`${ids}-foto`} type="file" accept="image/jpeg,image/png,image/webp" onChange={elegir} disabled={progreso !== null} />
        {vista && <img className={styles.vista} src={vista} alt="Vista previa de la foto seleccionada" />}
        <label htmlFor={`${ids}-desc`}>Descripción (opcional)</label>
        <textarea id={`${ids}-desc`} maxLength={500} rows={2} value={descripcion} onChange={(e) => setDescripcion(e.target.value)} disabled={progreso !== null} />
        {progreso !== null && <progress max="100" value={progreso} aria-label="Progreso de la subida">{progreso}%</progress>}
        <button type="submit" disabled={!archivo || progreso !== null}>{progreso !== null ? `Subiendo… ${progreso}%` : 'Enviar a revisión'}</button>
      </form>
      {(error || errorLista) && <p role="alert" className={styles.error}>{error || errorLista}</p>}
      {mensaje && <p role="status">{mensaje}</p>}
      {lista && !lista.length && <p>Aún no has subido fotos.</p>}
      <ul className={styles.lista}>
        {lista?.map((e) => (
          <li key={e.id} className={styles.item}>
            <Miniatura evidencia={e} />
            <div>
              <strong className={styles[e.estado]}>{ETIQUETA[e.estado]}</strong>
              <p>Subida el <time dateTime={e.subidaEn}>{fecha(e.subidaEn)}</time></p>
              {e.descripcion && <p>{e.descripcion}</p>}
              {e.estado === 'rechazada' && <p role="note">Motivo del Ministerio: {e.comentarioRevision}. Puedes subir una nueva foto.</p>}
              {e.estado === 'aprobada' && e.comentarioRevision && <p>Comentario: {e.comentarioRevision}</p>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Tarjeta({ evidencia, onResuelta }) {
  const id = useId()
  const [comentario, setComentario] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const [error, setError] = useState('')
  async function decidir(decision) {
    if (decision === 'rechazada' && !comentario.trim()) return setError('Escribe el motivo del rechazo.')
    setOcupado(true); setError('')
    try { await resolverEvidencia(evidencia.id, decision, comentario); onResuelta() }
    catch (e) { setError(e.message); setOcupado(false) }
  }
  return (
    <li className={styles.item}>
      <Miniatura evidencia={evidencia} />
      <div>
        <strong>{evidencia.gremio}</strong> · {evidencia.subidaPor}
        <p><time dateTime={evidencia.subidaEn}>{fecha(evidencia.subidaEn)}</time></p>
        {evidencia.descripcion && <p>{evidencia.descripcion}</p>}
        <label htmlFor={`${id}-c`}>Comentario (obligatorio para rechazar)</label>
        <textarea id={`${id}-c`} maxLength={500} rows={2} value={comentario} onChange={(e) => setComentario(e.target.value)} disabled={ocupado} />
        {error && <p role="alert" className={styles.error}>{error}</p>}
        <div className={styles.botones}>
          <button disabled={ocupado} onClick={() => decidir('aprobada')}>Aprobar</button>
          <button disabled={ocupado} onClick={() => decidir('rechazada')}>Rechazar</button>
        </div>
      </div>
    </li>
  )
}

// HU-015: bandeja del Ministerio.
export function BandejaEvidencias() {
  const { data: lista, error, recargar } = useApiData('/api/msp/evidencias?estado=pendiente')
  return (
    <section className={styles.bloque}>
      <h3>Fotos pendientes de revisión</h3>
      {error && <p role="alert" className={styles.error}>{error} <button onClick={recargar}>Reintentar</button></p>}
      {lista && !lista.length && <p>No hay fotos pendientes.</p>}
      <ul className={styles.lista}>
        {lista?.map((e) => <Tarjeta key={e.id} evidencia={e} onResuelta={recargar} />)}
      </ul>
    </section>
  )
}
