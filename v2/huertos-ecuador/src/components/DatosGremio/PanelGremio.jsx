import { useState } from 'react'
import RankingGremios from '../RankingGremios/RankingGremios'
import DatosGremio from './DatosGremio'
import styles from '../../pages/css/Gremio.module.css'

const PESTANAS = [
  { clave: 'comunidad', titulo: 'Comunidad' },
  { clave: 'miembros',  titulo: 'Miembros' },
  { clave: 'ranking', titulo: 'Ranking de gremios' },
]

function MiembrosGremio({ miembros }) {
  if (!miembros.length) return <p className={styles.vacio}>Este gremio aún no tiene miembros.</p>
  return (
    <div className={styles.tablaScroll}>
      <table className={styles.tabla}>
        <thead>
          <tr>
            <th scope="col">Ranking</th>
            <th scope="col">Jugador</th>
            <th scope="col">Rol</th>
            <th scope="col">Rango</th>
            <th scope="col">En Línea</th>
          </tr>
        </thead>
        <tbody>
          {miembros.map((m, i) => (
            <tr key={m.id ?? m.nombre}>
              <td>{i + 1}</td>
              <td>{m.nombre}</td>
              <td>{m.rol}</td>
              <td>{m.rango ?? '—'}</td>
              <td>
                <span className={`${styles.punto} ${m.enLinea ? styles.conectado : ''}`} aria-hidden="true" />
                {m.enLinea ? 'en línea' : 'desconectado'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function PanelGremio({ gremio, accion, onCerrar, etiquetaCerrar = 'Cerrar gremio',
  soloMiembros = false, edicion, estadoMiembros, children }) {
  const pestanas = soloMiembros ? PESTANAS.filter(p => p.clave === 'miembros') : PESTANAS
  const [pestana, setPestana] = useState(pestanas[0].clave)
  const titulo = pestanas.find(p => p.clave === pestana).titulo
  const miembros = gremio.miembros
  const enLinea = miembros?.filter(m => m.enLinea).length

  return (
    <div className={styles.ventana}>
      <div className={styles.pestanas} role="tablist" aria-label="Secciones del gremio">
        {pestanas.map((p) => (
          <button
            key={p.clave}
            type="button"
            role="tab"
            id={`tab-${p.clave}`}
            aria-selected={pestana === p.clave}
            aria-controls="panel-gremio"
            className={`${styles.pestana} ${pestana === p.clave ? styles.activa : ''}`}
            onClick={() => setPestana(p.clave)}
          >
            {p.titulo}
          </button>
        ))}
      </div>

      <section className={styles.tarjeta} aria-labelledby="gremio-titulo">
        <header className={styles.encabezado}>
          <span className={styles.logo} aria-hidden="true">
            {gremio.emblema ? <img src={gremio.emblema} alt="" /> : '🦁'}
          </span>
          <h1 id="gremio-titulo">
            {titulo} - Gremio: {gremio.nombre} - {miembros ? `(En línea: ${enLinea} / ${miembros.length})` : `(${gremio.miembrosCount} miembros)`}
          </h1>
          {accion}
          <button
            className={styles.cerrar}
            type="button"
            onClick={onCerrar}
            aria-label={etiquetaCerrar}
          >
            ×
          </button>
        </header>

        <div id="panel-gremio" role="tabpanel" aria-labelledby={`tab-${pestana}`}>
          <p>Puntos acumulados del gremio: {gremio.puntos ?? 0}</p>
          {pestana === 'ranking' && <RankingGremios />}
          {pestana === 'comunidad' && (
            <>
              <div className={styles.cuerpo}>
                <div className={styles.emblema}>
                  {gremio.emblema
                    ? <img src={gremio.emblema} alt={`Emblema de ${gremio.nombre}`} />
                    : <span aria-hidden="true">🦁</span>}
                </div>

                <DatosGremio gremio={gremio} {...edicion} />
              </div>

              {children}
            </>
          )}

          {pestana === 'miembros' && (estadoMiembros || <MiembrosGremio miembros={miembros ?? []} />)}

        </div>
      </section>
    </div>
  )
}
