import styles from '../../pages/css/Gremio.module.css'

// '2026-02-28' -> '2026/02/28' sin pasar por Date (evita desfases de zona horaria)
function formatearFecha(fecha) {
  return fecha ? String(fecha).slice(0, 10).replaceAll('-', '/') : '—'
}

export default function DatosGremio({ gremio, mostrarEdicion, borrador, setBorrador, maxDescripcion }) {
  return (
    <dl className={styles.datos}>
      <div className={styles.dato}>
        <dt>Nombre:</dt>
        <dd className={styles.nombre}>{gremio.nombre}</dd>
      </div>

      <div className={styles.dato}>
        <dt>Descripción:</dt>
        <dd>
          {mostrarEdicion ? (
            <>
              <textarea
                className={styles.textarea}
                value={borrador.descripcion}
                maxLength={maxDescripcion}
                onChange={(e) => setBorrador((b) => ({ ...b, descripcion: e.target.value }))}
                aria-label="Descripción del gremio"
                rows={2}
              />
              <span className={styles.contador}>{borrador.descripcion.length}/{maxDescripcion}</span>
            </>
          ) : (
            <>
              {gremio.descripcion || 'Sin descripción.'}{' '}
            </>
          )}
        </dd>
      </div>

      <div className={styles.dato}>
        <dt>Fama:</dt>
        <dd>{gremio.nivel ? `Rango ${gremio.rango} (Nivel ${gremio.nivel})` : '—'}</dd>
      </div>

      <div className={styles.dato}>
        <dt>Clasificación:</dt>
        <dd>{gremio.clasificacion ? `${gremio.clasificacion}º (Posición global)` : '—'}</dd>
      </div>

      <div className={styles.dato}>
        <dt>Creado en:</dt>
        <dd>{formatearFecha(gremio.creadoEn)}</dd>
      </div>
    </dl>
  )
}
