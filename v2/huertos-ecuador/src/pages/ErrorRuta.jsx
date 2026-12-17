import { Link } from 'react-router-dom'

export default function ErrorRuta({ prohibido = false }) {
  return (
    <main className="pagina">
      <h1>{prohibido ? '403 · Acceso prohibido' : '404 · Página no encontrada'}</h1>
      <p>{prohibido ? 'Solo el personal del MSP puede acceder a este panel.' : 'La dirección que ingresaste no existe.'}</p>
      <Link to={prohibido ? '/juego' : '/'}>{prohibido ? 'Volver al huerto' : 'Volver al inicio'}</Link>
    </main>
  )
}
