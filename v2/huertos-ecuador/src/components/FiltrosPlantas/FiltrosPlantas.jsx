import { PISOS_ALTITUDINALES, REGIONES_ECUADOR } from '../../data/filtrosPlantas.js'
import styles from './FiltrosPlantas.module.css'

function FiltrosPlantas({ estado, tipos, autoFocus = false }) {
  const { filtros, cambiar, tieneUbicacion, altitudHuerto, consultandoAltitud, altitudNoDisponible } = estado

  return (
    <div className={styles.filtros}>
      <div className={styles.campos}>
        <label>
          Buscar planta
          <input type="search" value={filtros.busqueda} onChange={(e) => cambiar('busqueda', e.target.value)} autoFocus={autoFocus} />
        </label>
        {tipos && (
          <label>
            Tipo
            <select value={filtros.tipo} onChange={(e) => cambiar('tipo', e.target.value)}>
              <option value="">Todos los tipos</option>
              {tipos.map((tipo) => <option key={tipo}>{tipo}</option>)}
            </select>
          </label>
        )}
        <label>
          Región
          <select value={filtros.region} onChange={(e) => cambiar('region', e.target.value)}>
            <option value="">Todas las regiones</option>
            {REGIONES_ECUADOR.map((region) => <option key={region}>{region}</option>)}
          </select>
        </label>
        <label>
          Piso altitudinal
          <select value={filtros.piso} onChange={(e) => cambiar('piso', e.target.value)}>
            <option value="">Todas las altitudes</option>
            {PISOS_ALTITUDINALES.map(({ id, etiqueta }) => <option key={id} value={id}>{etiqueta}</option>)}
          </select>
        </label>
      </div>
      <label className={styles.compatibles}>
        <input
          type="checkbox"
          checked={filtros.compatibles && tieneUbicacion}
          onChange={(e) => cambiar('compatibles', e.target.checked)}
          disabled={!tieneUbicacion}
        />
        Compatibles con mi huerto
      </label>
      {!tieneUbicacion && <p className={styles.ayuda}>Disponible cuando el huerto tiene una ubicación.</p>}
      {consultandoAltitud && <p className={styles.ayuda} role="status">Consultando la altitud del huerto…</p>}
      {altitudNoDisponible && <p className={styles.ayuda} role="status">No se pudo consultar la altitud. Puedes usar los otros filtros.</p>}
      {altitudHuerto != null && (
        <>
          <p className={styles.ayuda} role="status">Tu huerto está a {altitudHuerto} m s. n. m.</p>
          <details className={styles.ayuda}>
            <summary>Fuente de la altitud</summary>
            <a href="https://open-meteo.com/en/docs/elevation-api">Open-Meteo</a> y <a href="https://doi.org/10.5270/ESA-c5d3d65">Copernicus</a>
          </details>
        </>
      )}
    </div>
  )
}

export default FiltrosPlantas
