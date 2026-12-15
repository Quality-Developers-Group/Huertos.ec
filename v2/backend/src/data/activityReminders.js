import { catalogDays, daysBetween, ignoreTemporalRestrictions, localDate, localMinutes, lunarWindow, nextLunarEventDate, sunny } from './checklistEnvironment.js'

const DAY=86400000
const shift=(date,days)=>new Date(Date.parse(date)+days*DAY).toISOString().slice(0,10)
const active=t=>!t.completada_en && Number(t.id_estado)!==Number(process.env.HARVEST_STATE_ID||6)
const RECIPIENTS=new Set(['balcon','botellas','colgantes','escaleras','llantas','maceteros','pared','terraza','ventana'])
const newestFirst=(a,b)=>new Date(b)-new Date(a)
const oldestFirst=(a,b)=>new Date(a)-new Date(b)
export function matureCrop(task,env) {
  const days=catalogDays(task.ciclo_cultivo)
  return active(task)&&!!days&&(ignoreTemporalRestrictions(env)||new Date(env.ahora)-new Date(task.fecha_exacta)>=days*DAY)
}

function reminder(tipo,texto,task,extra) {
  const crop=task?.id_planta?{cultivo:{plantaId:String(task.id_planta),fechaSiembra:task.fecha_exacta}}:{}
  const target=task?{tareaId:task.id,zonaId:task.id_zona,nombre:task.zona_nombre,...crop}:{}
  return {tipo,texto,recordatorioActivo:true,...target,...extra}
}

// Riego periódico: diario en el suelo; semanal en recipientes, contado desde la siembra o el último riego.
function waterDue({plantedCrops,sectionWaters,wateredToday},ctx) {
  if(!RECIPIENTS.has(ctx.tipoHuerto)||ctx.ignoreTime)return !wateredToday
  const lastWater=sectionWaters.map(t=>t.completada_en).sort(newestFirst)[0]
  return daysBetween(lastWater||plantedCrops.map(c=>c.fechaSiembra).sort(oldestFirst)[0],ctx.env.ahora,ctx.zone)>=7
}

function sowingDue(section,ctx) {
  if(section.requiereNuevoCiclo||!section.preparadaEn)return false
  return ctx.ignoreTime||(new Date(ctx.env.ahora)-new Date(section.preparadaEn)>=14*DAY&&ctx.phaseOn(ctx.tomorrow,[1,2]))
}

function sectionReminders(section,ctx) {
  const plantedCrops=ctx.crops.filter(c=>c.activo&&c.zonaId===section.id)
  const planted=plantedCrops.length>0
  const sectionWaters=ctx.waters.filter(t=>t.id_zona===section.id)
  // Un riego registrado hoy satisface el aviso también en modo de prueba.
  const wateredToday=sectionWaters.some(t=>localDate(t.completada_en,ctx.zone)===ctx.today)
  if(planted&&waterDue({plantedCrops,sectionWaters,wateredToday},ctx)) {
    const weekly=RECIPIENTS.has(ctx.tipoHuerto)
    ctx.add(weekly?'riego_semanal':'riego_diario',weekly
      ?'Revisa tus plantas en recipientes: ya pasaron siete días desde la siembra o el último riego.'
      :'No olvides regar tus plantas hoy para mantenerlas con vida y saludables.',null,{zonaId:section.id,nombre:section.nombre})
  }
  const sown=ctx.details.some(t=>t.codigo_actividad==='siembra'&&t.completada_en&&String(t.ciclo_contexto)===section.cicloId)
  if(!planted&&!sown&&sowingDue(section,ctx)) {
    ctx.add('siembra','¡Falta 1 día para la luna creciente o llena! Prepárate para salir al amanecer a sembrar tus cultivos.',null,
      {zonaId:section.id,nombre:section.nombre,anticipado:true})
  }
}

const sectionFree=(task,due)=>due&&task.id_zona&&task.ciclo_vigente&&!task.seccion_ocupada
const clearSky=env=>sunny(env)&&env.clima.codigo===0

function harvestWeather(ctx) {
  const {env,zone,today}=ctx
  if(ctx.ignoreTime)return true
  return localMinutes(env.ahora,zone)>=480&&clearSky(env)&&Number.isFinite(env.clima.temperatura)&&env.clima.temperatura>=22
    &&(ctx.phaseOn(today,[1,2])||ctx.phaseOn(shift(today,-1),[1,2]))
}

function dewDried(ctx) {
  const {env}=ctx
  if(ctx.ignoreTime)return true
  return localMinutes(env.ahora,ctx.zone)>=480&&env.clima?.esDia===1&&env.clima.precipitacion===0
    &&env.clima.observadaEn&&Math.abs(new Date(env.ahora)-new Date(env.clima.observadaEn))<=30*60000
}

function harvestReminders(task,ctx) {
  if(!matureCrop(task,ctx.env))return
  if(ctx.ignoreTime&&ctx.waters.some(w=>w.id_zona===task.id_zona))ctx.add('riego_previo_cosecha','Modo de prueba: ya hay un riego registrado en la sección de este cultivo. Revisa los demás requisitos de cosecha.',task)
  if(!ctx.ignoreTime&&task.regada_dos_dias)ctx.add('riego_previo_cosecha','Han pasado dos días desde que regaste esta planta. ¡El suelo está listo para la cosecha! Revisa también los demás requisitos.',task)
  if(harvestWeather(ctx))
    ctx.add('cosecha_clima','El clima está cálido, con al menos 22 °C y sol radiante, y la noche tuvo luna creciente o llena. ¡Condiciones ideales para cosechar!',task)
  if(dewDried(ctx))
    ctx.add('cosecha_rocio','Ya pasaron las 08:00 y no está lloviendo. Comprueba que el rocío de la mañana se haya secado por completo antes de recolectar.',task)
  if(['hojas','flores','frutos'].includes(task.parte_cosecha)&&(ctx.ignoreTime||ctx.phaseOn(ctx.tomorrow,[1,2])))
    ctx.add('cosecha_lunar','Mañana la luna está en fase creciente o llena. Es el momento idóneo para cosechar hojas, flores y frutos.',task,{anticipado:true})
  if(['semillas','raices'].includes(task.parte_cosecha)&&(ctx.ignoreTime||ctx.phaseOn(ctx.today,[3])))
    ctx.add('cosecha_lunar','Nos encontramos en cuarto menguante. ¡Aprovecha para cosechar semillas y raíces!',task)
}

// Un aviso por tipo de actividad pendiente. Cada regla recibe si la fecha programada ya llegó (due).
const TASK_REMINDERS=new Map([
  ['retiro_maleza',(task,ctx,due)=>{
    if(sectionFree(task,due)&&(ctx.ignoreTime||(clearSky(ctx.env)&&ctx.phaseOn(ctx.today,[0]))))
      ctx.add('retiro_maleza','El día está completamente soleado y nos encontramos en luna oscura. Es el momento perfecto para retirar la maleza.',task)
  }],
  ['preparacion_tierra',(task,ctx,due)=>{
    if(sectionFree(task,due)&&task.maleza_retirada_en&&(ctx.ignoreTime||lunarWindow(ctx.env.ahora,ctx.zone,[0])))
      ctx.add('preparacion_tierra','Has terminado de quitar la maleza y estamos en la ventana de luna oscura. La tierra está lista para ser preparada.',task)
  }],
  ['senaletica',(task,ctx,due)=>{
    if(due&&active(task))ctx.add('senaletica','Organiza tu espacio colocando la señalética correspondiente en las zonas del huerto.',task)
  }],
  ['secado_almacenamiento',(task,ctx)=>{
    if(task.secado_iniciado_en&&(ctx.ignoreTime||daysBetween(task.secado_iniciado_en,ctx.env.ahora,ctx.zone)>=10))
      ctx.add('secado_almacenamiento','Han pasado al menos 10 días desde que guardaste tu cosecha a la sombra. Revisa que esté seca antes de empacar, etiquetar y almacenar.',task)
  }],
  ['limpieza_huerto',(task,ctx,due)=>{
    if(!due||ctx.cleaningShown)return
    if(ctx.ignoreTime||!ctx.lastCleaning||daysBetween(ctx.lastCleaning,ctx.env.ahora,ctx.zone)>=7) {
      ctx.add('limpieza_huerto','Tu huerto necesita un poco de atención. Date una vuelta para limpiarlo y dejarlo impecable.',task)
      ctx.cleaningShown=true
    }
  }],
  ['abono_organico',(task,ctx,due)=>{
    if(due&&active(task)&&(ctx.ignoreTime||daysBetween(task.ultimo_abono||task.fecha_exacta,ctx.env.ahora,ctx.zone)>=20))
      ctx.add('abono_organico','Es hora de nutrir la tierra. No olvides aplicar abono orgánico a tus cultivos.',task)
  }],
  ['ritual_agradecimiento',(task,ctx)=>{
    const {today}=ctx
    if(ctx.ignoreTime||(['14','15'].includes(today.slice(-2))&&task.clave_generacion===`ritual:${today.slice(0,8)}15`))
      ctx.add('ritual_agradecimiento','Tómate un momento del día 15 para realizar el ritual de agradecimiento a la Pachamama y honrar a la tierra. Esta actividad es opcional.',task,{anticipado:today.slice(-2)==='14'})
  }],
  ['riego',(task,ctx,due)=>{
    const wateredSection=ctx.waters.some(t=>t.id_zona===task.id_zona&&(ctx.ignoreTime||localDate(t.completada_en,ctx.zone)===ctx.today))
    if(task.seccion_ocupada&&due&&!wateredSection)
      ctx.add('riego',`Tienes un riego programado pendiente en ${task.zona_nombre}.`,task)
  }],
  ['cosecha',harvestReminders],
])

// Una tarea programada y un aviso periódico no deben pedir dos veces el mismo riego.
const withoutDuplicateWatering=reminders=>reminders.filter(r=>!['riego_diario','riego_semanal'].includes(r.tipo)
  ||!reminders.some(other=>other.tipo==='riego'&&other.zonaId===r.zonaId))

// Los avisos son derivados: leerlos no crea actividades ni entrega recompensas.
export function activityReminders({details,zones,crops,env,tipoHuerto='surcos'}) {
  const ignoreTime=ignoreTemporalRestrictions(env)
  if(!env.zonaHoraria&&!ignoreTime)return []
  if(!env.zonaHoraria)env={...env,zonaHoraria:'UTC'}
  const zone=env.zonaHoraria,today=localDate(env.ahora,zone)
  const reminders=[]
  const waters=details.filter(t=>t.codigo_actividad==='riego'&&t.completada_en)
  const ctx={env,zone,ignoreTime,today,tomorrow:shift(today,1),tipoHuerto,details,crops,waters,cleaningShown:false,
    lastCleaning:details.filter(t=>t.codigo_actividad==='limpieza_huerto'&&t.completada_en).map(t=>t.completada_en).sort(newestFirst)[0],
    phaseOn:(date,quarters)=>nextLunarEventDate(env.ahora,zone,quarters,`${date}T12:00:00Z`)===date,
    add:(tipo,texto,task,extra={})=>reminders.push(reminder(tipo,texto,task,extra))}
  for(const section of zones) sectionReminders(section,ctx)
  for(const task of details.filter(t=>!t.completada_en)) {
    const due=ignoreTime||!task.programada_para||localDate(task.programada_para,zone)<=today
    TASK_REMINDERS.get(task.codigo_actividad)?.(task,ctx,due)
  }
  return withoutDuplicateWatering(reminders)
}
