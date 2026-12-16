import { useMemo, useState } from 'react'
import { usePlantas } from '../hooks/usePlantas'
import { useHuerto } from '../hooks/useHuerto'
import { useFiltrosPlantas } from '../hooks/useFiltrosPlantas'
import FiltrosPlantas from '../components/FiltrosPlantas/FiltrosPlantas'
import Button from '../components/Button/Button'
import TarjetaPlanta from '../components/TarjetaPlanta/TarjetaPlanta'
import Header from '../components/Header/Header'
import ModalPlanta from '../components/ModalPlanta/ModalPlanta'
import styles from './css/Catalogo.module.css'

function Catalogo() {
  const { plantas, cargando, error } = usePlantas({ incluirReferencias: true })
  const { huerto } = useHuerto()
  const estadoFiltros = useFiltrosPlantas(plantas, huerto?.ubicacion, huerto?.altitudMsnm)
  const { visibles, restablecer } = estadoFiltros
  const [plantaAbierta, setPlantaAbierta] = useState(null)
  const tipos = useMemo(() => [...new Set(plantas.map((planta) => planta.tipo))].sort((a, b) => String(a).localeCompare(String(b), 'es')), [plantas])

  return (
    <div className={styles.box}>
      <Header pregunta="" textoEnlace="Regresar" destino="/juego" />

      <main className={styles.contenido}>
        <h1 className={styles.titulo}>Catálogo de plantas</h1>
        <p className={styles.subtitulo}>Explora plantas para el huerto y fichas de consulta</p>

        <section className={styles.filtros} aria-label="filtro-plantas">
          <h2 className={styles.tituloFiltro}>Filtro de Búsquedas</h2>

          <FiltrosPlantas estado={estadoFiltros} tipos={tipos} />
        </section>

        {cargando && <p className={styles.estado} role="status">Cargando plantas...</p>}
        {error && <p className={styles.estado} role="alert">⚠ {error}</p>}
        {!cargando && !error && visibles.length === 0 && (
          <div className={styles.vacio}>
            <p role="status">No se encontraron plantas con esos filtros.</p>
            <Button onClick={restablecer}>Restablecer filtros</Button>
          </div>
        )}

        <div className={styles.grid}>
          {visibles.map((planta) => (
            <TarjetaPlanta key={planta.id} planta={planta} onVerFicha={setPlantaAbierta} />
          ))}
        </div>

        {plantaAbierta && (
          <ModalPlanta
            key={plantaAbierta.id}
            planta={plantaAbierta}
            onCerrar={() => setPlantaAbierta(null)}
          />
        )}
      </main>
    </div>
  )
}

export default Catalogo
