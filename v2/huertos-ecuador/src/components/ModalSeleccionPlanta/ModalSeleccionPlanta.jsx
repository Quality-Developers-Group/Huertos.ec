import { useEffect } from 'react'
import { usePlantas } from '../../hooks/usePlantas'
import { useFiltrosPlantas } from '../../hooks/useFiltrosPlantas'
import FiltrosPlantas from '../FiltrosPlantas/FiltrosPlantas'
import Button from '../Button/Button'
import styles from './ModalSeleccionPlanta.module.css'
import TarjetaPlanta from '../TarjetaPlanta/TarjetaPlanta'

function ModalSeleccionPlanta({ onSeleccionar, onCerrar, ubicacion, altitudMsnm }) {
  const { plantas, cargando, error } = usePlantas()
  const estadoFiltros = useFiltrosPlantas(plantas, ubicacion, altitudMsnm)
  const { visibles, restablecer } = estadoFiltros

  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape') onCerrar()
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onCerrar])

  return (
    <div
      className={styles.overlay}
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onCerrar()
      }}
    >
      <section
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-seleccion-planta-titulo"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className={styles.cerrar}
          type="button"
          onClick={onCerrar}
          aria-label="Cerrar"
        >
          ×
        </button>

        <h2 className={styles.titulo} id="modal-seleccion-planta-titulo">
          Selecciona una Planta
        </h2>

        <FiltrosPlantas estado={estadoFiltros} />

        {cargando && <p className={styles.estado} role="status">Cargando plantas…</p>}
        {error && <p className={styles.estado} role="alert">{error}</p>}
        {!cargando && !error && visibles.length === 0 && (
          <div className={styles.estado}>
            <p role="status">No se encontraron plantas con esos filtros.</p>
            <Button onClick={restablecer}>Restablecer filtros</Button>
          </div>
        )}
        {!cargando && !error && visibles.length > 0 && (
          <div className={styles.grid}>
            {visibles.map((planta) => (
              <TarjetaPlanta
                key={planta.id}
                planta={planta}
                variante="compacta"
                onSeleccionar={onSeleccionar}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default ModalSeleccionPlanta
