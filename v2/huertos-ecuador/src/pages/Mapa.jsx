import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MapContainer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import marcadorLocal from 'leaflet/dist/images/marker-icon.png'
import { pinGremio } from '../data/iconosHuerto'
import { useApiData } from '../hooks/useApiData'
import Button from '../components/Button/Button'
import CapaOpenStreetMap from '../components/MapaMiniatura/CapaOpenStreetMap'
import VisitaGremio from '../components/VisitaGremio/VisitaGremio'
import styles from './css/Mapa.module.css'

const pin = L.icon({ iconUrl: pinGremio, iconSize: [56, 56], iconAnchor: [28, 49], popupAnchor: [0, -42] })
const respaldo = L.icon({ iconUrl: marcadorLocal, iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [0, -38] })

function destinoRegreso() {
  try {
    const usuario = JSON.parse(localStorage.getItem('usuario_actual'))
    if (usuario?.rol === 'ministerio') return '/msp'
    return localStorage.getItem('huerto_activo_id') ? '/juego' : '/seleccion-gremio'
  } catch { return '/' }
}

function AjustarMapa() {
  const mapa = useMap()
  useEffect(() => {
    const cambios = new ResizeObserver(() => mapa.invalidateSize())
    cambios.observe(mapa.getContainer())
    return () => cambios.disconnect()
  }, [mapa])
  return null
}

function TarjetaMapa({ gremio, onVisitar, vecinos, onSiguiente }) {
  const { lat, lng, altitudMsnm, puntos, cultivosActivos } = gremio
  const indice = vecinos.indexOf(gremio.id)
  return (
    <div className={styles.resumen}>
      {vecinos.length > 1 &&
        <div className={styles.coincidencia}>
          <Button onClick={() => onSiguiente(vecinos[(indice + 1) % vecinos.length])}>Siguiente</Button>
          <span role="status">{indice + 1} de {vecinos.length}</span>
        </div>}
      <h2>{gremio.nombre}</h2>
      <dl>
        <dt>Ubicación aprox.</dt><dd>{lat.toFixed(2)}°, {lng.toFixed(2)}°</dd>
        <dt>Altitud</dt><dd>{altitudMsnm == null ? 'Sin registro' : `${altitudMsnm.toLocaleString('es-EC')} m s. n. m.`}</dd>
        <dt>Puntos acumulados</dt><dd>{Number(puntos).toLocaleString('es-EC')}</dd>
        <dt>Cultivos activos</dt><dd>{cultivosActivos}</dd>
      </dl>
      <div className={styles.acciones}>
        <Button onClick={() => onVisitar(gremio, false)}>Ver gremio</Button>
        {gremio.tieneHuerto && <Button onClick={() => onVisitar(gremio, true)}>Ver huerto</Button>}
      </div>
    </div>
  )
}

function Marcadores({ gremios, referencias, onVisitar, onSeleccionar }) {
  const [icono, setIcono] = useState(pin)
  useEffect(() => {
    const imagen = new Image()
    imagen.onerror = () => setIcono(respaldo)
    imagen.src = pinGremio
    return () => { imagen.onerror = null }
  }, [])
  const ubicaciones = new Map()
  for (const g of gremios) {
    const lugar = `${g.lat},${g.lng}`
    if (!ubicaciones.has(lugar)) ubicaciones.set(lugar, [])
    ubicaciones.get(lugar).push(g.id)
  }
  function abrirSiguiente(id) {
    referencias.current.get(id)?.openPopup()
  }
  return gremios.map(g => (
    <Marker key={g.id} position={[g.lat, g.lng]} icon={icono} title={g.nombre} alt={g.nombre}
      zIndexOffset={ubicaciones.get(`${g.lat},${g.lng}`)[0] === g.id ? 1 : 0}
      ref={marker => {
        if (marker) referencias.current.set(g.id, marker)
        else referencias.current.delete(g.id)
      }}
      eventHandlers={{
        popupopen: () => onSeleccionar(g.id),
        popupclose: () => onSeleccionar(prev => prev === g.id ? '' : prev),
      }}>
      <Popup maxWidth={270} autoPanPadding={[12, 12]}>
        <TarjetaMapa gremio={g} onVisitar={onVisitar} vecinos={ubicaciones.get(`${g.lat},${g.lng}`)} onSiguiente={abrirSiguiente} />
      </Popup>
    </Marker>
  ))
}

export default function Mapa() {
  const navigate = useNavigate()
  const { data, error, cargando, recargar } = useApiData('/api/mapa/gremios')
  const gremios = (data ?? []).filter(g => Number.isFinite(g.lat) && Number.isFinite(g.lng)
    && Math.abs(g.lat) <= 90 && Math.abs(g.lng) <= 180)
  const [falloCapa, setFalloCapa] = useState(false)
  const [intento, setIntento] = useState(0)
  const [seleccion, setSeleccion] = useState('')
  const [visita, setVisita] = useState(null)
  const referencias = useRef(new Map())
  const mapa = useRef(null)

  function localizar(id) {
    const marcador = referencias.current.get(id)
    if (!marcador) return
    mapa.current.setView(marcador.getLatLng(), Math.max(mapa.current.getZoom(), 12), { animate: false })
    marcador.openPopup()
  }

  function reintentarMapa() {
    setFalloCapa(false)
    setIntento(n => n + 1)
  }

  return (
    <main className={styles.pagina}>
      <header className={styles.barra}>
        <h1>Mapa nacional de huertos comunitarios — Ecuador</h1>
        <Button onClick={() => navigate(destinoRegreso())}>Regresar</Button>
        {gremios.length > 0 &&
          <select aria-label="Localizar un gremio" value={seleccion} onChange={e => localizar(e.target.value)}>
            <option value="" disabled>Gremios ({gremios.length})</option>
            {gremios.map(g => <option key={g.id} value={g.id}>{g.nombre}</option>)}
          </select>}
      </header>
      {cargando && <p role="status">Cargando gremios…</p>}
      {error && <p role="alert">No se pudieron cargar los gremios. <Button onClick={recargar}>Reintentar</Button></p>}
      {data && !gremios.length && <p role="status">Aún no hay gremios con ubicación registrada.</p>}
      {falloCapa && <p role="alert">No se pudo cargar el mapa de OpenStreetMap. Puedes seguir consultando los gremios.{' '}
        <Button onClick={reintentarMapa}>Reintentar mapa</Button></p>}
      <MapContainer ref={mapa} className={styles.mapa} bounds={[[-5.2, -81.6], [1.6, -74.76]]} zoomSnap={0.25}>
        <AjustarMapa />
        <CapaOpenStreetMap key={intento} onError={() => setFalloCapa(true)} />
        <Marcadores gremios={gremios} referencias={referencias} onSeleccionar={setSeleccion}
          onVisitar={(gremio, huerto) => setVisita({ gremio, huerto })} />
      </MapContainer>
      {visita && <VisitaGremio gremio={visita.gremio} iniciarEnHuerto={visita.huerto} onCerrar={() => setVisita(null)} />}
    </main>
  )
}
