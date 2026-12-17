import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../components/Button/Button'
// HU-014/015 (Backlog V3): ocultado temporalmente para la entrega V2
// import { BandejaEvidencias } from '../components/Evidencias/Evidencias'
import FichaHuerto from '../components/FichaHuerto/FichaHuerto'
import { SaberesMinisterio } from '../components/SaberesAncestrales/SaberesAncestrales'
import { clearSession, goToLogin } from '../authSession'
import ErrorRuta from './ErrorRuta'
import styles from './css/Ministerio.module.css'

const fecha = (valor) => new Date(valor).toLocaleDateString('es-EC', { dateStyle: 'medium' })

// HU-011: panel de solo lectura. El servidor es quien decide el acceso; aquí solo se redirige.
function Ministerio() {
  const navigate = useNavigate()
  const [prohibido, setProhibido] = useState(false)
  const [gremios, setGremios] = useState(null)
  const [seleccionado, setSeleccionado] = useState(null)
  const [detalle, setDetalle] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const control = new AbortController()
    const ruta = seleccionado ? `/api/msp/gremios/${seleccionado}` : '/api/msp/gremios'
    async function cargar() {
      const res = await fetch(ruta, { credentials: 'include', signal: control.signal })
      if (res.status === 401) return goToLogin()
      if (res.status === 403) return setProhibido(true)
      const datos = await res.json()
      if (!res.ok) return setError(datos.error || 'No se pudo cargar la información.')
      setError('')
      if (seleccionado) setDetalle(datos)
      else setGremios(datos)
    }
    cargar().catch((fallo) => { if (fallo.name !== 'AbortError') setError('No se pudo conectar con el servidor.') })
    return () => control.abort()
  }, [seleccionado])

  function volver() {
    setSeleccionado(null)
    setDetalle(null)
    setError('')
  }

  async function salir() {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }).catch(() => {})
    clearSession()
    navigate('/', { replace: true })
  }

  if (prohibido) return <ErrorRuta prohibido />
  if (!gremios && !error) return <main className="pagina"><p role="status">Comprobando acceso…</p></main>

  const gremio = detalle && String(detalle.id) === String(seleccionado) ? detalle : null

  return (
    <div className="pagina">
      <header className={styles.barra}>
        <h1 className={styles.titulo}>Panel de Supervisión MSP (Solo lectura)</h1>
        <Button onClick={() => navigate('/mapa')}>Mapa nacional</Button>
        <Button onClick={salir}>Cerrar sesión</Button>
      </header>

      <main className={styles.contenido}>
        {error && <p className={styles.error} role="alert">{error}</p>}

        {!seleccionado && (
          <section aria-labelledby="msp-gremios">
            <h2 id="msp-gremios">Gremios registrados</h2>
            {!gremios && !error && <p role="status">Cargando…</p>}
            {gremios?.length === 0 && <p>Todavía no hay gremios.</p>}
            <ul className={styles.lista}>
              {gremios?.map((g) => (
                <li key={g.id}>
                  <button type="button" className={styles.gremio} onClick={() => setSeleccionado(g.id)}>
                    <strong>{g.nombre}</strong>
                    <span>{g.miembrosCount} miembros · {g.puntos} puntos</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* HU-014/015 (Backlog V3): ocultado temporalmente para la entrega V2
        {!seleccionado && <BandejaEvidencias />} */}

        {seleccionado && (
          <>
            <Button onClick={volver}>← Volver a los gremios</Button>
            {!gremio && !error && <p role="status">Cargando…</p>}
            {gremio && (
              <>
                <section className={styles.bloque}>
                  <h2>{gremio.nombre}</h2>
                  <p>{gremio.puntos} puntos · {Number(gremio.areaTotal)} m² · Lat {gremio.latitud}, Lng {gremio.longitud}</p>
                </section>

                {gremio.huertoId && <FichaHuerto huertoId={gremio.huertoId} />}

                <section className={styles.bloque}>
                  <h3>Miembros</h3>
                  <div className={styles.tablaScroll}>
                    <table className={styles.tabla}>
                      <thead>
                        <tr><th>Nombre</th><th>Usuario</th><th>Rango</th><th>Rol en el gremio</th><th>Puntos</th></tr>
                      </thead>
                      <tbody>
                        {gremio.miembros.map((m) => (
                          <tr key={m.id}><td>{m.nombre}</td><td>{m.usuario}</td><td>{m.rango}</td><td>{m.rolGremio}</td><td>{m.puntos}</td></tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>

                <section className={styles.bloque}>
                  <h3>Cultivos del huerto</h3>
                  {gremio.cultivos.length === 0 ? <p>Sin cultivos registrados.</p> : (
                    <ul>
                      {gremio.cultivos.map((c) => (
                        <li key={`${c.huertoId}-${c.plantaId}-${c.fechaSiembra}`}>
                          {c.planta} · {c.cantidad} · sembrado el {fecha(c.fechaSiembra)}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                <div className={styles.bloque}>
                  <SaberesMinisterio key={gremio.id} gremioId={gremio.id} />
                </div>

                <section className={styles.bloque}>
                  <h3>Actividades realizadas</h3>
                  {gremio.actividades.length === 0 ? <p>Sin actividades completadas.</p> : (
                    <ul>
                      {gremio.actividades.map((a) => (
                        <li key={a.id}>{a.actividad} · {a.completadaPor} · {fecha(a.completadaEn)}</li>
                      ))}
                    </ul>
                  )}
                </section>
              </>
            )}
          </>
        )}
      </main>
    </div>
  )
}

export default Ministerio
