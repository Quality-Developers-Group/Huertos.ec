export default function IconoHerramienta({icono, className}) {
  function usarRespaldo({ currentTarget }) {
    if (icono.respaldo && currentTarget.src !== icono.respaldo) currentTarget.src = icono.respaldo
  }
  return icono?.src
    ? <img className={className} src={icono.src} alt="" onError={usarRespaldo} style={{display:'block',width:'var(--tamano-icono, 1em)',height:'var(--tamano-icono, 1em)',objectFit:'contain',imageRendering:'pixelated'}} />
    : <span>{icono?.emoji||''}</span>
}
