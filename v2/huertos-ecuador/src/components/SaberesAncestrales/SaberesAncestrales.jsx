import { useId, useState } from 'react'
import { useApiData } from '../../hooks/useApiData'
import { guardarSaber } from '../../services/checklist'
import styles from './SaberesAncestrales.module.css'

function ListaSaberes({ datos, titulo = 'Saberes ancestrales', guardar, guardando = false }) {
  const id = useId()
  return (
    <section className={styles.lista} aria-labelledby={id} aria-busy={guardando}>
      <h3 id={id}>{titulo}</h3>
      <p aria-live="polite">{datos.cumplidos} de {datos.total} cumplidos · {datos.porcentaje}%</p>
      <progress aria-label="Avance de saberes ancestrales" max={datos.total || 1} value={datos.cumplidos} />
      <div className={styles.fuentes}>
        <a href={datos.fuentes.msp} target="_blank" rel="noreferrer">Lineamientos MSP (2017)</a>
        <a href={datos.fuentes.geografia} target="_blank" rel="noreferrer">Fuentes de región y altitud de plantas</a>
      </div>
      <ul>
        {datos.items.map(item => (
          <li key={item.codigo} className={styles.item}>
            <span className={styles.fase}>{item.fase}</span>
            {guardar ? (
              <label>
                <input type="checkbox" checked={item.cumplido} disabled={guardando}
                  onChange={event => guardar(item.codigo, event.target.checked)} />
                <strong>{item.titulo}</strong>
              </label>
            ) : <p><strong>{item.titulo}</strong></p>}
            <p>{item.descripcion}</p>
            <p><strong>{item.cumplido ? 'Cumplido' : 'Pendiente'}</strong> · {item.referencia}</p>
            {item.actualizadoEn && (
              <p>Último registro por {item.actualizadoPor} · <time dateTime={item.actualizadoEn}>
                {new Date(item.actualizadoEn).toLocaleString('es-EC')}
              </time></p>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}

export function SaberesHuerto({ huertoId }) {
  const { data, cargando, error, recargar } = useApiData(
    `/api/recordatorios/huerto/${encodeURIComponent(huertoId)}/saberes`
  )
  const [respuesta, setRespuesta] = useState(null)
  const [guardando, setGuardando] = useState(false)
  const [errorGuardado, setErrorGuardado] = useState('')
  const datos = respuesta ?? data

  async function guardar(codigo, cumplido) {
    setGuardando(true)
    setErrorGuardado('')
    try {
      setRespuesta(await guardarSaber(huertoId, codigo, cumplido))
    } catch (fallo) {
      setErrorGuardado(fallo.message)
    } finally {
      setGuardando(false)
    }
  }

  if (cargando) return <p role="status">Cargando saberes ancestrales…</p>
  if (error) return <p role="alert">{error} <button onClick={recargar}>Reintentar consulta</button></p>
  if (!datos) return null
  return <>
    {errorGuardado && <p role="alert">{errorGuardado}</p>}
    <ListaSaberes datos={datos} guardar={guardar} guardando={guardando} />
  </>
}

export function SaberesMinisterio({ gremioId }) {
  const { data, cargando, error, recargar } = useApiData(
    `/api/msp/gremios/${encodeURIComponent(gremioId)}/saberes`
  )
  if (cargando) return <p role="status">Cargando saberes ancestrales…</p>
  if (error) return <p role="alert">{error} <button onClick={recargar}>Reintentar consulta</button></p>
  if (!data?.length) return <p>El gremio aún no tiene huertos registrados.</p>
  return data.map(huerto => (
    <ListaSaberes key={huerto.id} datos={huerto} titulo={data.length > 1 ? `Saberes ancestrales · Huerto ${huerto.id}` : undefined} />
  ))
}
