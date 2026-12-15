import { useEffect, useRef, useState } from 'react'
import { useAhora } from '../../hooks/useAhora'
import { useApiData } from '../../hooks/useApiData'
import { iconoHuerto } from '../../data/iconosHuerto'
import Button from '../Button/Button'
import BotonLateral from '../BotonLateral/BotonLateral'
import PanelGremio from '../DatosGremio/PanelGremio'
import EscenarioHuerto from '../EscenarioHuerto/EscenarioHuerto'
import ModalInfoCultivo from '../ModalInfoCultivo/ModalInfoCultivo'
import juego from '../../pages/css/Juego.module.css'
import styles from './VisitaGremio.module.css'

const botonGremio = {
  clave: 'gremio', nombre: 'Ver gremio', etiqueta: 'Gremio',
  icono: { src: iconoHuerto('herramientas', 'gremio') },
  descripcion: 'Consulta los miembros y la clasificación del gremio.',
}

function Dialogo({ clase, titulo, onCerrar, children }) {
  const dialogo = useRef(null)
  useEffect(() => {
    const elemento = dialogo.current
    elemento.showModal()
    return () => elemento.close()
  }, [])

  return (
    <dialog ref={dialogo} className={clase} aria-labelledby={titulo} onCancel={onCerrar}>
      {children}
    </dialog>
  )
}

function FichaGremio({ gremio, onCerrar, onVerHuerto }) {
  const { data, cargando, error, recargar } = useApiData(`/api/mapa/gremios/${gremio.id}/miembros`)
  let estadoMiembros
  if (cargando) estadoMiembros = <p role="status">Cargando miembros…</p>
  if (error) estadoMiembros = <p role="alert">No se pudieron cargar los miembros. <Button onClick={recargar}>Reintentar</Button></p>

  return (
    <Dialogo clase={styles.ficha} titulo="gremio-titulo" onCerrar={onCerrar}>
      <PanelGremio gremio={{ ...gremio, miembros: data }} soloMiembros
        estadoMiembros={estadoMiembros} onCerrar={onCerrar}
        accion={gremio.tieneHuerto && <Button onClick={onVerHuerto}>Ver huerto</Button>} />
    </Dialogo>
  )
}

function Terreno({ huerto }) {
  const [zona, setZona] = useState(1)
  const [cultivo, setCultivo] = useState(null)
  const ahora = useAhora()
  const sinParcela = huerto.cultivos.filter(c => !c.cosechado && (!c.zona || !c.parcela))
  return (
    <>
      <div className={juego.pantalla} style={{ '--fondo': `url(/huertos/${huerto.tipo}.png)` }}>
        <EscenarioHuerto tipo={huerto.tipo} cultivos={huerto.cultivos} zonas={huerto.parcelas.zonas}
          zonaActual={zona} setZona={setZona} ahora={ahora} onVerInfo={setCultivo} mostrarZonaUnica />
      </div>
      {sinParcela.length > 0 &&
        <select className={styles.sinParcela} aria-label="Cultivos sin parcela" value=""
          onChange={e => setCultivo(sinParcela.find(c => c.id === e.target.value))}>
          <option value="" disabled>Sin parcela ({sinParcela.length})</option>
          {sinParcela.map(c => <option key={c.id} value={c.id}>{c.planta.nombre} · ×{c.cantidad}</option>)}
        </select>}
      {cultivo && <ModalInfoCultivo cultivo={cultivo} zona={cultivo.zona} parcela={cultivo.parcela}
        ahora={ahora} onCerrar={() => setCultivo(null)} />}
    </>
  )
}

function Huertos({ id }) {
  const { data, error, cargando, recargar } = useApiData(`/api/mapa/gremios/${id}/huertos`)
  const [indice, setIndice] = useState(0)
  if (cargando) return <p role="status">Cargando huerto…</p>
  if (error) return <p role="alert">No se pudo cargar el huerto. <Button onClick={recargar}>Reintentar</Button></p>
  if (!data?.length) return <p>Este gremio aún no tiene huerto.</p>
  return (
    <>
      {data.length > 1 &&
        <select className={styles.selector} aria-label="Elegir huerto" value={indice} onChange={e => setIndice(Number(e.target.value))}>
          {data.map((h, i) => <option key={h.id} value={i}>Huerto {i + 1}</option>)}
        </select>}
      <Terreno key={data[indice].id} huerto={data[indice]} />
    </>
  )
}

function VisitaHuerto({ gremio, onCerrar }) {
  const [mostrarFicha, setMostrarFicha] = useState(false)
  const cerrarFicha = () => setMostrarFicha(false)
  return (
    <>
      <Dialogo clase={styles.visita} titulo="visita-titulo" onCerrar={onCerrar}>
        <header className={styles.barra}>
          <h2 id="visita-titulo">{gremio.nombre}</h2>
          <Button onClick={onCerrar}>Regresar</Button>
        </header>
        <Huertos id={gremio.id} />
        <div className={styles.acceso}>
          <BotonLateral boton={botonGremio} onSeleccionar={() => setMostrarFicha(true)} />
        </div>
      </Dialogo>
      {mostrarFicha && <FichaGremio gremio={gremio} onCerrar={cerrarFicha} onVerHuerto={cerrarFicha} />}
    </>
  )
}

export default function VisitaGremio({ gremio, iniciarEnHuerto, onCerrar }) {
  const [verHuerto, setVerHuerto] = useState(iniciarEnHuerto)
  if (verHuerto) return <VisitaHuerto gremio={gremio} onCerrar={onCerrar} />
  return <FichaGremio gremio={gremio} onCerrar={onCerrar} onVerHuerto={() => setVerHuerto(true)} />
}
