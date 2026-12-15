import { fondoHuerto } from '../../data/parcelasHuerto'
import { iconoHuerto } from '../../data/iconosHuerto'
import Parcela from '../Parcela/Parcela'
import styles from '../../pages/css/Juego.module.css'

export default function EscenarioHuerto({ tipo, cultivos, zonas, zonaActual, setZona, ahora,
  cosechaAnimada, riegoAnimado, mostrarZonaUnica = false, ...acciones }) {
  const fondo = fondoHuerto(tipo)
  const habilitadas = fondo.parcelas.slice(0, zonas[zonaActual - 1].length)
  const porParcela = new Map()
  for (const cultivo of cultivos) {
    if (cultivo.zona === zonaActual && !cultivo.cosechado) porParcela.set(cultivo.parcela, cultivo)
  }

  return (
    <>
      <div className={styles.escenario}
        style={{ '--relacion': fondo.relacion }}>
        <img
          className={styles.escenarioFondo}
          src={`/huertos/${tipo}.png`}
          alt=""
          fetchPriority="high"
          decoding="async"
        />
        {habilitadas.map((rect, i) => (
          <Parcela
            key={`${zonaActual}-${i}`}
            numero={i + 1}
            rect={rect}
            relacion={fondo.relacion}
            tierra={fondo.tierra?.[i]}
            cultivo={porParcela.get(i + 1)}
            ahora={ahora}
            cosechando={cosechaAnimada != null && porParcela.get(i + 1)?.id === cosechaAnimada}
            regando={riegoAnimado != null && porParcela.get(i + 1)?.id === riegoAnimado}
            {...acciones}
          />
        ))}
      </div>
      {(mostrarZonaUnica || zonas.length > 1) && (
        <nav className={styles.zonas} aria-label="Zonas del huerto">
          <button type="button" onClick={() => setZona(zonaActual - 1)} disabled={zonaActual === 1} aria-label="Zona anterior"><img src={iconoHuerto('navegacion', 'flecha_izquierda')} alt="" /></button>
          <span>Zona {zonaActual} de {zonas.length}</span>
          <button type="button" onClick={() => setZona(zonaActual + 1)} disabled={zonaActual === zonas.length} aria-label="Zona siguiente"><img src={iconoHuerto('navegacion', 'flecha_derecha')} alt="" /></button>
        </nav>
      )}
    </>
  )
}
