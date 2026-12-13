import { test } from 'node:test'
import assert from 'node:assert/strict'
import { canEditGuildProfile, guildDescription, updateGuildProfile } from '../src/data/guildProfile.js'

function database(rank, role = 'Miembro') {
  const calls = []
  return { calls, async query(sql, params) {
    calls.push({sql,params})
    if (sql.startsWith('SELECT ug.rango')) return {rows:rank ? [{rango:rank,rol:role}] : []}
    return {rows:[{descripcion:params[1],anuncios:params[2]}]}
  } }
}

test('la edición requiere rango Oficial o Maestro', () => {
  for (const rank of ['Oficial','Maestro',' oficial ','MAESTRO']) assert.equal(canEditGuildProfile(rank),true)
  for (const rank of ['Fundador','Miembro','Aprendiz','Novato','Líder de Gremio','',undefined]) assert.equal(canEditGuildProfile(rank),false)
})

for (const [rank,role] of [['Oficial','Miembro'],['Maestro','Fundador']]) test(`${rank} con rol ${role} consulta su rango y membresía antes de guardar`,async () => {
  const db=database(rank,role)
  const result=await updateGuildProfile(db,5,9,{descripcion:'  Huerto comunitario  ',anuncios:' Reunión el viernes '})
  assert.deepEqual(db.calls[0].params,[9,5])
  assert.match(db.calls[0].sql,/JOIN usuario_general ug USING\(id_usuario\)/)
  assert.match(db.calls[0].sql,/FOR SHARE OF m, ug/)
  assert.deepEqual(result,{descripcion:'Huerto comunitario',anuncios:'Reunión el viernes',puedeEditar:true})
})

for (const [rank,role] of [['Novato','Fundador'],['Aprendiz','Maestro'],[null,null]]) test(`rechaza ${rank || 'usuario ajeno'} aunque falsee el rango o el usuario en el cuerpo`,async () => {
  const db=database(rank,role)
  await assert.rejects(updateGuildProfile(db,5,9,{descripcion:'Cambio',anuncios:'Cambio',rol:'Fundador',rango:'Maestro',usuarioId:99}),{status:403})
  assert.equal(db.calls.length,1)
})

test('valida tipos, límites y limpieza de anuncios sin alterar otros datos',async () => {
  for (const body of [{descripcion:'x'.repeat(121),anuncios:''},{descripcion:'Ok',anuncios:'x'.repeat(161)},{descripcion:42,anuncios:''},{descripcion:'Ok'}]) {
    const db=database('Oficial')
    await assert.rejects(updateGuildProfile(db,1,2,body),{status:400})
    assert.equal(db.calls.length,1)
  }
  assert.equal((await updateGuildProfile(database('Maestro'),1,2,{descripcion:'',anuncios:''})).anuncios,'')
  assert.throws(()=>guildDescription('',true),{status:400})
  assert.equal(guildDescription(' Descripción inicial ',true),'Descripción inicial')
})
