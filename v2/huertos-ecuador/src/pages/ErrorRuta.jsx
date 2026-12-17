import { useNavigate } from 'react-router-dom'
import Button from '../components/Button/Button'
import Tarjeta from '../components/Tarjeta/Tarjeta'
import styles from './css/ErrorRuta.module.css'

export default function ErrorRuta({ prohibido = false }) {
  const navigate = useNavigate()
  const puedeVolver = window.history.length > 1
  const codigo = prohibido ? '403' : '404'
  const titulo = prohibido ? 'Acceso denegado' : 'Parece que te perdiste'
  const descripcion = prohibido
    ? 'No tienes los permisos necesarios para ingresar aquí.'
    : 'La ruta que buscas no existe o fue movida.'

  return (
    <main className="pagina">
      <div className={styles.contenido}>
        <Tarjeta ancho={460}>
          <div className={styles.caja}>
            <h1 className={prohibido ? `${styles.codigo} ${styles.codigoProhibido}` : styles.codigo}>
              {codigo}
            </h1>
            <h2 className={styles.titulo}>{titulo}</h2>
            <p className={styles.descripcion}>{descripcion}</p>
            {puedeVolver && (
              <div className={styles.accion}>
                <Button onClick={() => navigate(-1)} variante="bloque">
                  Volver
                </Button>
              </div>
            )}
          </div>
        </Tarjeta>
      </div>
    </main>
  )
}
