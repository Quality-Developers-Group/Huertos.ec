import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import Header from '../components/Header/Header'
import Button from '../components/Button/Button'
import Tarjeta from '../components/Tarjeta/Tarjeta'
import ModalUnirse from "../components/ModalUnirse/ModalUnirse"
import ErrorRuta from './ErrorRuta'
import videoFondo from "../assets/video-fondo.mp4"
import styles from './css/SeleccionGremio.module.css'

function SeleccionGremioContenido({ usuario }) {
    const navigate = useNavigate()
    const [error, setError] = useState('')
    const huertoActivo = localStorage.getItem('huerto_activo_id')
    useEffect(() => {
        if (usuario?.gremioId && huertoActivo) {
            navigate('/juego', { replace: true })
        }
    }, [usuario, huertoActivo, navigate])
    async function cerrarSesion() {
        try {
            const res = await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' })
            if (!res.ok) throw new Error('No se pudo cerrar la sesión.')
            localStorage.removeItem('usuario_actual')
            localStorage.removeItem('gremio_activo')
            localStorage.removeItem('huerto_activo_id')
            navigate('/')
        } catch {
            setError('No se pudo cerrar la sesión. Inténtalo de nuevo.')
        }
    }
    const [modalAbierto, setModalAbierto] = useState(false)

    return (
        <div className={`pagina ${styles.conVideo}`}>

            <video className={styles.video} autoPlay muted loop playsInline>
                <source src={videoFondo}/>
            </video>

            <div className={styles.capa}></div>

            <Header
            pregunta="Hasta pronto!"
            textoEnlace="Cerrar Sesión"
            onAccion={cerrarSesion}
            destino="/"
            />
            <main className={styles.contenido}>
                {error && <p className={styles.aviso} role="alert">{error}</p>}
                {usuario?.gremioId && !huertoActivo && <p className={styles.aviso} role="status">Tu gremio aún no tiene un huerto configurado.</p>}
                <Tarjeta ancho={600} aria-labelledby="Selección">
                    <h1 className={styles.titulo}>Selecciona una Opción</h1>
                    <div className={styles.botones}>
                        <Button className={styles.boton} variante='bloque' onClick={() => setModalAbierto(true)}> Unirme a un Gremio </Button>
                        <Button className={styles.boton} as={Link} to="/crear-gremio" variante='bloque'> Crear un Gremio </Button>
                    </div>
                </Tarjeta>

                {modalAbierto && <ModalUnirse onCerrar={() => setModalAbierto(false)} />}
            </main>
        </div>

    )
}

function SeleccionGremio() {
    const [usuario] = useState(() => {
        try { return JSON.parse(localStorage.getItem('usuario_actual')) } catch { return null }
    })
    if (!usuario) return <Navigate to="/" replace />
    if (usuario.rol === 'ministerio') return <ErrorRuta prohibido />
    return <SeleccionGremioContenido usuario={usuario} />
}

export default SeleccionGremio
