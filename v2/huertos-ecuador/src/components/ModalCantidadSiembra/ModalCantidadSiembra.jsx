import { useEffect, useRef, useState } from 'react'
import styles from './ModalCantidadSiembra.module.css'

const MAX_PLANTAS = 9999

// maximo = plantas que caben en la parcela (capacidadParcela). m2 = área real de la parcela.
function ModalCantidadSiembra({ planta, parcela, zona, maximo = MAX_PLANTAS, m2, enviando, onConfirmar, onCerrar,
  error, advertenciaAltitud, onElegirOtraPlanta }) {
  const tope = Math.max(1, Math.min(Math.trunc(Number(maximo)) || 1, MAX_PLANTAS))
  const [cantidad, setCantidad] = useState('1')
  const [parteCosecha,setParteCosecha]=useState('')
  const [ritual,setRitual]=useState(false)
  const valor = Number(cantidad)
  const valida = Number.isInteger(valor) && valor >= 1 && valor <= tope
  const aviso = useRef(null)
  const listaParaEnviar = valida && parteCosecha && ritual && !enviando

  useEffect(() => {
    if (advertenciaAltitud) aviso.current?.focus()
  }, [advertenciaAltitud])

  function confirmar(altitud) {
    if (!listaParaEnviar) return
    onConfirmar(valor, { parteCosecha, confirmaciones: { ritualAmanecer: ritual, ...(altitud && { altitud }) } })
  }

  function enviar(event) {
    event.preventDefault()
    if (!advertenciaAltitud) confirmar()
  }

  return (
    <div
      className={styles.overlay}
      role="presentation"
      onMouseDown={(event) => { if (event.target === event.currentTarget && !enviando) onCerrar() }}
    >
      <form className={styles.modal} role="dialog" aria-modal="true" aria-labelledby="cantidad-titulo" onSubmit={enviar}>
        <button className={styles.cerrar} type="button" onClick={onCerrar} disabled={enviando} aria-label="Cerrar">×</button>
        <h2 id="cantidad-titulo">Sembrar {planta.nombre}</h2>
        <p>Zona {zona} · Parcela {parcela}{m2 ? ` (${m2} m²)` : ''}</p>
        <label htmlFor="cantidad-plantas">¿Cuántas plantas sembraste en esta parcela?</label>
        <input
          id="cantidad-plantas"
          type="number"
          inputMode="numeric"
          min="1"
          max={tope}
          step="1"
          value={cantidad}
          onChange={(event) => setCantidad(event.target.value)}
          readOnly={tope === 1 || Boolean(advertenciaAltitud)}
          autoFocus
          required
        />
        <p>{tope === 1 ? 'Esta parcela admite 1 planta.' : `Máximo ${tope} plantas en esta parcela.`}</p>
        <label>Parte que cosecharás<select required value={parteCosecha} onChange={e=>setParteCosecha(e.target.value)} disabled={enviando || Boolean(advertenciaAltitud)}>
          <option value="">Selecciona</option>{['hojas','flores','frutos','semillas','raices'].map(p=><option key={p}>{p}</option>)}</select></label>
        <label><input type="checkbox" checked={ritual} onChange={e=>setRitual(e.target.checked)} disabled={enviando || Boolean(advertenciaAltitud)}/>Confirmo que realicé el ritual al amanecer</label>
        {error&&<p role="alert">{error}</p>}
        {advertenciaAltitud ? <>
          <p className={styles.advertencia} role="alert" tabIndex={-1} ref={aviso}>
            Tu huerto está a <strong>{advertenciaAltitud.huerto} m s. n. m.</strong> El rango registrado para {planta.nombre} es de <strong>{advertenciaAltitud.minima} a {advertenciaAltitud.maxima} m s. n. m.</strong>
          </p>
          <button className={styles.alternativa} type="button" onClick={onElegirOtraPlanta} disabled={enviando}>Elegir otra planta</button>
          <button className={styles.confirmar} type="button" onClick={() => confirmar(advertenciaAltitud)} disabled={!listaParaEnviar}>
            {enviando ? 'Guardando…' : 'Sembrar de todas formas'}
          </button>
        </> : <button className={styles.confirmar} type="submit" disabled={!listaParaEnviar}>
          {enviando ? 'Guardando…' : 'Sembrar'}
        </button>}
      </form>
    </div>
  )
}

export default ModalCantidadSiembra
