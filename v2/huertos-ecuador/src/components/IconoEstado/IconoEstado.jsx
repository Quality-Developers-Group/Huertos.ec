import { useState } from 'react'
import styles from './IconoEstado.module.css'

function IconoEstado({ id, src, emoji, etiqueta, descripcion }) {
  const [srcFallido, setSrcFallido] = useState(null)
  const idTooltip = `tooltip-${id}`

  return (
    <button type="button" className={styles.contenedor} aria-describedby={idTooltip}>
      <span className={styles.circulo}>
        {!src || srcFallido === src
          ? <span aria-hidden="true">{emoji}</span>
          : <img key={src} src={src} alt="" onError={() => setSrcFallido(src)} />}

        <span id={idTooltip} role="tooltip" className={styles.tooltip}>
          {descripcion}
        </span>
      </span>
      <span className={styles.etiqueta}>{etiqueta}</span>
    </button>
  )
}

export default IconoEstado
