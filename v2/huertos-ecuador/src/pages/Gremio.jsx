import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useGremio } from '../hooks/useGremio'
import Header from '../components/Header/Header'
import Button from '../components/Button/Button'
import ModalInvitar from '../components/ModalInvitar/ModalInvitar'
import PanelGremio from '../components/DatosGremio/PanelGremio'
import ErrorRuta from './ErrorRuta'
import styles from './css/Gremio.module.css'

const MAX_DESCRIPCION = 120
const MAX_ANUNCIO = 160

function GremioContenido() {
  const navigate = useNavigate()
  const { gremio, cargando, error, prohibido, reintentar, guardarPerfil } = useGremio()
  const [editando, setEditando] = useState(false)
  const [borrador, setBorrador] = useState({ descripcion: '', anuncios: '' })
  const [guardando, setGuardando] = useState(false)
  const [errorGuardado, setErrorGuardado] = useState('')
  const [mensajeGuardado, setMensajeGuardado] = useState('')
  const puedeEditar = gremio?.puedeEditar === true
  const mostrarEdicion = editando && puedeEditar
  const [modalInvitar, setModalInvitar] = useState(false)

  function empezarEdicion() {
    if (!puedeEditar) return
    setErrorGuardado('')
    setMensajeGuardado('')
    setBorrador({ descripcion: gremio.descripcion ?? '', anuncios: gremio.anuncios ?? '' })
    setEditando(true)
  }

  async function guardar() {
    if (!puedeEditar || guardando) return
    setGuardando(true)
    setErrorGuardado('')
    try {
      await guardarPerfil({ descripcion: borrador.descripcion.trim(), anuncios: borrador.anuncios.trim() })
      setEditando(false)
      setMensajeGuardado('Descripción y anuncios guardados.')
    } catch (err) { setErrorGuardado(err.message) }
    finally { setGuardando(false) }
  }

  if (prohibido) return <ErrorRuta prohibido />

  return (
    <div className="pagina">
      <Header pregunta="" textoEnlace="Regresar" destino="/juego" />

      <main className={styles.contenido}>
        {error && <div role="alert"><p>{error}</p><Button onClick={reintentar}>Reintentar</Button></div>}
        {cargando ? (
          <p className={styles.estado} role="status">Cargando gremio...</p>
        ) : (
          gremio && <PanelGremio gremio={gremio} onCerrar={() => navigate('/juego')}
            etiquetaCerrar="Cerrar y volver al juego"
            accion={<Button onClick={() => setModalInvitar(true)}>✉️ Invitar</Button>}
            edicion={{ mostrarEdicion, borrador, setBorrador, maxDescripcion: MAX_DESCRIPCION }}>
            <div className={styles.anuncios}>
              <h2>Anuncios del Gremio</h2>
              {mostrarEdicion ? (
                <>
                  <textarea
                    className={styles.textarea}
                    value={borrador.anuncios}
                    maxLength={MAX_ANUNCIO}
                    onChange={(e) => setBorrador((b) => ({ ...b, anuncios: e.target.value }))}
                    aria-label="Anuncio del gremio"
                    rows={3}
                  />
                  <span className={styles.contador}>{borrador.anuncios.length}/{MAX_ANUNCIO}</span>
                </>
              ) : (
                <p>{gremio.anuncios || 'No hay anuncios por ahora.'}</p>
              )}
            </div>

            <div className={styles.pie}>
              {errorGuardado && <p role="alert">{errorGuardado}</p>}
              {mensajeGuardado && <p role="status">{mensajeGuardado}</p>}
              {mostrarEdicion ? (
                <>
                  <Button onClick={guardar} disabled={guardando}>{guardando ? 'Guardando...' : 'Guardar'}</Button>
                  <Button onClick={() => setEditando(false)} disabled={guardando}>Cancelar</Button>
                </>
              ) : (
                <>
                  {puedeEditar && <Button onClick={empezarEdicion}>Editar Perfil del Gremio</Button>}
                </>
              )}
            </div>
          </PanelGremio>
        )}

        {modalInvitar && (
          <ModalInvitar
            gremioId={gremio?.id}
            gremioNombre={gremio?.nombre}
            onCerrar={() => setModalInvitar(false)}
          />
        )}
      </main>
    </div>
  )
}

function Gremio() {
  const [sesion] = useState(() => {
    try {
      const usuario = JSON.parse(localStorage.getItem('usuario_actual'))
      const gremioActivo = JSON.parse(localStorage.getItem('gremio_activo'))
      const huertoId = localStorage.getItem('huerto_activo_id')
      return { usuario, gremioId: gremioActivo?.id ?? usuario?.gremioId ?? null, huertoId }
    } catch {
      return { usuario: null, gremioId: null, huertoId: null }
    }
  })
  if (!sesion.usuario) return <Navigate to="/" replace />
  if (sesion.usuario.rol === 'ministerio') return <ErrorRuta prohibido />
  if (!sesion.gremioId || !sesion.huertoId) return <Navigate to="/seleccion-gremio" replace />
  return <GremioContenido />
}

export default Gremio
