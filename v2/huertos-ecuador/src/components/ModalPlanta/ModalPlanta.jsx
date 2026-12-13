import { useEffect, useId, useState } from 'react'
import { mostrarRangoAltitud } from '../../data/filtrosPlantas.js'
import styles from './ModalPlanta.module.css'

import iconoSueloLocal from '../../assets/iconos/suelo.png'
import iconoAmbienteLocal from '../../assets/iconos/ambiente.png'
import iconoAbonoLocal from '../../assets/iconos/abono.png'
import iconoExtrasLocal from '../../assets/iconos/extras.png'

const BUCKET_ICONS_BASE = 'https://aceafqbfposisfmjxgkj.supabase.co/storage/v1/object/public/huertos-assets/iconos'
const LINEAMIENTOS_MSP = 'https://www.salud.gob.ec/wp-content/uploads/2022/09/MSP-Lineamientos-implementaci%D0%B2n-huertos-medicinales-PNA-2017-2.pdf'

export function UsoMedicinal({ uso }) {
  const datos = uso && [
    ['Partes utilizadas', uso.partesUsadas],
    ['Formas de preparación documentadas', uso.formasPreparacion],
    ['Indicaciones de uso tradicional', uso.indicaciones],
    ['Clasificación y usos tradicionales', uso.usos],
  ].filter(([, valores]) => valores?.length)

  return (
    <div className={styles.medicinal}>
      <p className={styles.aviso}><strong>Aviso médico.</strong> Esta información sobre usos tradicionales es orientativa y no sustituye la valoración ni la prescripción de un profesional de la salud.</p>
      {!uso ? <p>Sin información medicinal documentada en esta ficha.</p> : <>
        <p><strong>Cualidad andina</strong> <span className={styles.cualidad} data-cualidad={uso.cualidadAndina?.toLowerCase()}>{uso.cualidadAndina ?? 'Sin registro'}</span></p>
        <div className={styles.precauciones}>
          <h3>Contraindicaciones y precauciones</h3>
          {uso.precaucionesVerificadas?.length > 0 && <ul>
            {uso.precaucionesVerificadas.map(({ texto, fuente, url }) => (
              <li key={texto}>{texto} <a href={url} target="_blank" rel="noreferrer">{fuente}</a></li>
            ))}
          </ul>}
          {uso.contraindicaciones?.length > 0 ? <>
            <p>Precauciones del registro tradicional</p>
            <ul>{uso.contraindicaciones.map(texto => <li key={texto}>{texto}</li>)}</ul>
          </> : <p>El MSP no registra precauciones específicas en esta ficha.</p>}
        </div>
        {datos.map(([etiqueta, valores]) => (
          <section key={etiqueta}>
            <h3>{etiqueta}</h3>
            <ul>{valores.map(texto => <li key={texto}>{texto}</li>)}</ul>
          </section>
        ))}
        {!uso.formasPreparacion?.length && <p>Sin preparación detallada en el Anexo 2.1 para esta ficha.</p>}
        <p className={styles.fuente}>Fuente <a href={LINEAMIENTOS_MSP} target="_blank" rel="noreferrer">{uso.fuente}</a></p>
      </>}
    </div>
  )
}

// Iconos y etiquetas servidos desde el bucket de Supabase con respaldo local en PNG
const CATEGORIAS = [
  { clave: 'suelo',    etiqueta: 'Suelo',    icono: `${BUCKET_ICONS_BASE}/suelo.png?v=4`,    fallback: iconoSueloLocal },
  { clave: 'ambiente', etiqueta: 'Ambiente', icono: `${BUCKET_ICONS_BASE}/ambiente.png?v=4`, fallback: iconoAmbienteLocal },
  { clave: 'abono',    etiqueta: 'Abono',    icono: `${BUCKET_ICONS_BASE}/abono.png?v=4`,    fallback: iconoAbonoLocal },
  { clave: 'extras',   etiqueta: 'Extras',   icono: `${BUCKET_ICONS_BASE}/extras.png?v=4`,   fallback: iconoExtrasLocal },
]

function ModalPlanta({ planta, onCerrar }) {
  // En el modal del catálogo solo se muestran las fases activas hasta Cosecha (marchita queda oculta)
  const fases = (planta.fases ?? []).filter(
    (f) => !f.muerta && f.nombre?.toLowerCase() !== 'marchita'
  )
  const cuidados = planta.cuidados ?? {}
  const [pestana, setPestana] = useState(planta.soloConsulta ? 'medicinal' : 'fases')
  const id = useId()
  const pestanas = planta.soloConsulta
    ? [['medicinal', 'Uso medicinal']]
    : [['fases', 'Fases'], ['cuidados', 'Cuidados'], ['medicinal', 'Uso medicinal']]

  function navegarPestanas(event, indice) {
    const movimientos = {
      ArrowLeft: (indice + pestanas.length - 1) % pestanas.length,
      ArrowRight: (indice + 1) % pestanas.length,
      Home: 0,
      End: pestanas.length - 1,
    }
    if (!Object.hasOwn(movimientos, event.key)) return
    event.preventDefault()
    const destino = movimientos[event.key]
    setPestana(pestanas[destino][0])
    event.currentTarget.parentElement.children[destino].focus()
  }

  // Solo las categorías que tienen texto
  const categorias = CATEGORIAS
    .map((c) => ({ ...c, textos: [].concat(cuidados[c.clave] ?? []) }))
    .filter((c) => c.textos.length > 0)

  useEffect(() => {
    function alPulsar(e) {
      if (e.key === 'Escape') onCerrar()
    }
    window.addEventListener('keydown', alPulsar)
    return () => window.removeEventListener('keydown', alPulsar)
  }, [onCerrar])

  return (
    <div
      className={styles.overlay}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onCerrar() }}
    >
      <div className={styles.ventana} role="dialog" aria-modal="true" aria-labelledby={`${id}-titulo`}>
        <div className={styles.pestanas} role="tablist" aria-label="Información de la planta">
          {pestanas.map(([clave, etiqueta], indice) => (
            <button key={clave} type="button" role="tab"
              id={`${id}-${clave}`} aria-controls={`${id}-panel`}
              aria-selected={pestana === clave} tabIndex={pestana === clave ? 0 : -1}
              className={`${styles.pestana} ${pestana === clave ? styles.activa : ''}`}
              onClick={() => setPestana(clave)} onKeyDown={(event) => navegarPestanas(event, indice)}>
              {etiqueta}
            </button>
          ))}
        </div>

        <section
          className={styles.modal}
        >
          <button className={styles.cerrar} type="button" onClick={onCerrar} aria-label="Cerrar">
            ×
          </button>

          <div className={styles.contenido}>
            <header className={styles.encabezado}>
              <h2 id={`${id}-titulo`}>{planta.nombre}</h2>
              <p>{planta.tipo} · {planta.region ?? 'Región sin registrar'}</p>
              <p>{mostrarRangoAltitud(planta)}</p>
              {planta.soloConsulta && <p>Solo consulta · {planta.nombreCientifico}</p>}
            </header>

            <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-${pestana}`} className={styles.panel}>
              {pestana === 'medicinal' ? <UsoMedicinal uso={planta.usoMedicinal} /> : pestana === 'fases' ? (
                fases.length === 0 ? (
                  <p className={styles.vacio}>Esta planta aún no tiene fases registradas.</p>
                ) : (
                  <ul className={styles.fases}>
                    {fases.map((f, i) => (
                      <li key={f.nombre} className={styles.fase}>
                        <div className={styles.foto}>
                          {f.imagen
                            ? <img src={f.imagen} alt={`${planta.nombre} en fase de ${f.nombre}`} loading="lazy" />
                            : <span aria-hidden="true">🌱</span>}
                        </div>
                        <span className={styles.faseNombre}>{i + 1}. {f.nombre}</span>
                      </li>
                    ))}
                  </ul>
                )
              ) : categorias.length === 0 ? (
                <p className={styles.vacio}>Sin cuidados registrados.</p>
              ) : (
                <ul className={styles.listaCuidados}>
                  {categorias.map(({ clave, etiqueta, icono, fallback, textos }) => (
                    <li key={clave} className={styles.fila}>
                      <div className={styles.iconoCuidado}>
                        <img
                          src={icono}
                          alt=""
                          loading="lazy"
                          onError={(e) => {
                            if (fallback && e.currentTarget.src !== fallback) {
                              e.currentTarget.src = fallback
                            }
                          }}
                        />
                      </div>
                      <div className={styles.info}>
                        <span className={styles.etiqueta}>{etiqueta}</span>
                        <ul className={styles.textos}>
                          {textos.map((t, i) => <li key={i}>{t}</li>)}
                        </ul>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

export default ModalPlanta
