// HU-012 de punta a punta: guardar, actualizar, validar y auditar la ficha física del huerto.
// Se omite sin CHECKLIST_TEST_DATABASE_URL. Usa una base temporal propia y la elimina al terminar.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import express from 'express'
import session from 'express-session'
import bcrypt from 'bcryptjs'
import pg from 'pg'
import { createLogin } from '../src/controllers/auth.controller.js'
import { sessionMiddleware } from '../src/config/sessions.js'
import { createMspRouter } from '../src/routes/msp.routes.js'
import { createMinistryAccount } from '../src/data/msp.js'
import { BASE } from './support/mspSchema.js'

const url = process.env.CHECKLIST_TEST_DATABASE_URL
const database = `gr2_ficha_test_${process.pid}`

async function admin(sql) {
  const db = new pg.Client({ connectionString: url })
  await db.connect()
  try { await db.query(sql) } finally { await db.end() }
}

test('PostgreSQL HU-012: la ficha se valida, versiona y audita; solo el supervisor la escribe', { skip: !url }, async () => {
  const target = new URL(url)
  assert.ok(['localhost', '127.0.0.1'].includes(target.hostname))
  assert.equal(target.pathname, '/gr2_checklist_test')
  await admin(`DROP DATABASE IF EXISTS ${database} WITH (FORCE)`)
  await admin(`CREATE DATABASE ${database}`)
  target.pathname = `/${database}`
  const pool = new pg.Pool({ connectionString: target.href, options: '-c search_path=huertos,public', max: 4 })
  let server
  try {
    await pool.query(BASE)
    const migrar = async (file) => pool.query(await readFile(new URL(`../database/migrations/${file}`, import.meta.url), 'utf8'))
    for (const file of ['20261209_009_perfil_ministerio.sql', '20261209_010_ficha_auditoria_ministerio.sql',
      '20261212_017_ficha_altitud.sql', '20261214_018_auditoria_rol.sql']) await migrar(file)
    // Las migraciones 017 y 018 son idempotentes.
    await migrar('20261212_017_ficha_altitud.sql')
    await migrar('20261214_018_auditoria_rol.sql')
    const jugador = (await pool.query('INSERT INTO usuario(nombres,apellidos,contrasenia_hash) VALUES($1,$2,$3) RETURNING id_usuario',
      ['Ana', 'Paz', await bcrypt.hash('clave-jugador', 4)])).rows[0].id_usuario
    await pool.query(`INSERT INTO usuario_general(id_usuario,nombre_usuario) VALUES($1,'ana')`, [jugador])
    await pool.query(`INSERT INTO gremio VALUES(10,'Huachi',1800,0,-1.25,-78.62); INSERT INTO huerto VALUES(42,10)`)
    const client = await pool.connect()
    try {
      await createMinistryAccount(client, { usuario: 'supervisor', nombres: 'Luis', apellidos: 'Vera',
        fechaNacimiento: '1990-01-31', genero: 'M', cargo: 'Técnico de salud comunitaria', contrasena: 'clave-ministerio' })
    } finally { client.release() }

    async function transaction(operation) {
      const db = await pool.connect()
      try {
        await db.query('BEGIN')
        const result = await operation(db)
        await db.query('COMMIT')
        return result
      } catch (error) {
        await db.query('ROLLBACK')
        throw error
      } finally { db.release() }
    }
    const app = express()
    app.use(express.json())
    app.use(sessionMiddleware(new session.MemoryStore()))
    app.post('/api/auth/login', createLogin({ dbQuery: (t, p) => pool.query(t, p) }))
    app.use('/api/msp', createMspRouter({ db: { query: (t, p) => pool.query(t, p) }, transaction }))
    server = await new Promise((resolve) => { const s = app.listen(0, '127.0.0.1', () => resolve(s)) })
    const base = `http://127.0.0.1:${server.address().port}`
    const entrar = async (usuario, contrasena) => (await fetch(`${base}/api/auth/login`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ usuario, contrasena }),
    })).headers.get('set-cookie').split(';')[0]
    const pedir = (ruta, cookie, method = 'GET', body) => fetch(`${base}${ruta}`, {
      method, headers: { 'Content-Type': 'application/json', ...(cookie ? { cookie } : {}) },
      ...(method === 'GET' ? {} : { body: JSON.stringify(body) }),
    })
    const msp = await entrar('supervisor', 'clave-ministerio')
    const player = await entrar('ana', 'clave-jugador')
    const ficha = { fechaVisita: '2026-12-10', areaM2: 120.5, idDiseno: 1, idSubdiseno: 1, idCerca: 1, idSubcerca: 1,
      idSuelo: 1, idRiego: 1, idAbono: 1, altitudMsnm: 2750, observaciones: 'Primera visita' }

    // Roles: anónimo 401, jugador 403, en todas las rutas nuevas.
    for (const [ruta, method] of [['/api/msp/catalogos', 'GET'], ['/api/msp/huertos/42/ficha', 'GET'], ['/api/msp/huertos/42/ficha', 'PUT']]) {
      assert.equal((await pedir(ruta, null, method, ficha)).status, 401, `anónimo ${method} ${ruta}`)
      assert.equal((await pedir(ruta, player, method, ficha)).status, 403, `jugador ${method} ${ruta}`)
    }
    assert.equal((await pool.query('SELECT count(*)::int AS n FROM revision_huerto')).rows[0].n, 0)

    const catalogos = await (await pedir('/api/msp/catalogos', msp)).json()
    assert.deepEqual(catalogos.disenos.map((d) => [d.nombre, d.subdisenos.map((s) => s.nombre)]),
      [['En tierra', ['Surcos', 'Camadas']], ['Vertical', ['Paredes']]])
    assert.deepEqual((await (await pedir('/api/msp/huertos/42/ficha', msp)).json()).vigente, null)

    // Ficha inválida: 400 con un mensaje por campo y nada guardado.
    const mala = await pedir('/api/msp/huertos/42/ficha', msp, 'PUT', { ...ficha, areaM2: 0, idSuelo: 99, idSubdiseno: 3 })
    assert.equal(mala.status, 400)
    const cuerpo = await mala.json()
    assert.deepEqual(Object.keys(cuerpo.campos).sort(), ['areaM2', 'idSubdiseno', 'idSuelo'])
    // Un área que se redondea a 0.00 se rechaza con 400 en el campo, no con 503.
    for (const areaM2 of [0.001, '0.004']) {
      const chica = await pedir('/api/msp/huertos/42/ficha', msp, 'PUT', { ...ficha, areaM2 })
      assert.equal(chica.status, 400, `área ${areaM2}`)
      assert.deepEqual(Object.keys((await chica.json()).campos), ['areaM2'])
    }
    assert.equal((await pedir('/api/msp/huertos/999/ficha', msp, 'PUT', ficha)).status, 404)
    assert.equal((await pedir('/api/msp/huertos/abc/ficha', msp, 'PUT', ficha)).status, 400)
    assert.equal((await pool.query('SELECT count(*)::int AS n FROM revision_huerto')).rows[0].n, 0)
    assert.equal((await pool.query(`SELECT count(*)::int AS n FROM auditoria_ministerio WHERE accion='registrar_ficha'`)).rows[0].n, 0)

    // Primera ficha y actualización: se conserva el historial y la vigente es la última.
    const primera = await (await pedir('/api/msp/huertos/42/ficha', msp, 'PUT', ficha)).json()
    assert.equal(primera.vigente.areaM2, 120.5)
    assert.equal(primera.vigente.revisadoPor, 'supervisor')
    assert.equal(primera.vigente.altitudMsnm, 2750)
    const segunda = await (await pedir('/api/msp/huertos/42/ficha', msp, 'PUT',
      { ...ficha, fechaVisita: '2026-12-11', areaM2: 150, idSuelo: 2, altitudMsnm: '' })).json()
    assert.equal(segunda.revisiones.length, 2)
    assert.equal(segunda.vigente.areaM2, 150)
    assert.equal(segunda.vigente.altitudMsnm, null)
    assert.equal(segunda.revisiones[1].areaM2, 120.5)

    // Auditoría: una fila por guardado, con el resumen de cambios, y no se puede alterar.
    const auditoria = (await pool.query(`SELECT id_usuario, rol, cargo, accion, id_gremio, id_huerto, detalle, registrado_en
      FROM auditoria_ministerio WHERE accion='registrar_ficha' ORDER BY id_auditoria`)).rows
    assert.equal(auditoria.length, 2)
    // HU-012: cada evento guarda como datos propios quién actuó, con qué rol y cargo, y cuándo (UTC).
    const supervisorId = (await pool.query(`SELECT id_usuario FROM usuario_ministerio WHERE nombre_usuario='supervisor'`)).rows[0].id_usuario
    for (const evento of auditoria) {
      assert.deepEqual([evento.id_usuario, evento.rol, evento.cargo], [supervisorId, 'ministerio', 'Técnico de salud comunitaria'])
      assert.ok(evento.registrado_en instanceof Date)
    }
    assert.deepEqual([auditoria[0].id_gremio, auditoria[0].id_huerto], ['10', '42'])
    assert.equal(auditoria[0].detalle.primeraFicha, true)
    assert.equal(auditoria[0].detalle.valores.areaM2, 120.5)
    assert.deepEqual(auditoria[1].detalle.cambios, {
      fechaVisita: ['2026-12-10', '2026-12-11'], areaM2: [120.5, 150], idSuelo: [1, 2], altitudMsnm: [2750, null],
    })
    await assert.rejects(pool.query('UPDATE auditoria_ministerio SET accion=accion'), { code: '42501' })
    await assert.rejects(pool.query(`UPDATE auditoria_ministerio SET rol='ministerio', cargo='Otro'`), { code: '42501' })

    // El rol y el cargo los pone la base: lo que envíe quien inserta se descarta.
    const forzado = (await pool.query(`INSERT INTO auditoria_ministerio(id_usuario,rol,cargo,accion)
      VALUES($1,'ministerio','Director falso','consultar_gremios') RETURNING rol, cargo`, [supervisorId])).rows[0]
    assert.deepEqual(forzado, { rol: 'ministerio', cargo: 'Técnico de salud comunitaria' })
    // El cargo queda fijado al momento del evento: si después cambia, los eventos anteriores no se alteran.
    await pool.query(`UPDATE usuario_ministerio SET cargo='Coordinador zonal' WHERE id_usuario=$1`, [supervisorId])
    assert.equal((await pedir('/api/msp/huertos/42/ficha', msp, 'PUT', { ...ficha, fechaVisita: '2026-12-12' })).status, 200)
    const cargos = (await pool.query(`SELECT cargo FROM auditoria_ministerio WHERE accion='registrar_ficha' ORDER BY id_auditoria`)).rows
    assert.deepEqual(cargos.map((c) => c.cargo), ['Técnico de salud comunitaria', 'Técnico de salud comunitaria', 'Coordinador zonal'])

    // Si la auditoría falla, la ficha tampoco se guarda (misma transacción).
    await pool.query(`CREATE FUNCTION huertos.fallar() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'falla'; END $$;
      CREATE TRIGGER fallar BEFORE INSERT ON huertos.auditoria_ministerio FOR EACH ROW WHEN (NEW.accion='registrar_ficha') EXECUTE FUNCTION huertos.fallar()`)
    assert.equal((await pedir('/api/msp/huertos/42/ficha', msp, 'PUT', { ...ficha, areaM2: 999 })).status, 503)
    assert.equal((await pool.query('SELECT count(*)::int AS n FROM revision_huerto')).rows[0].n, 3)
    await pool.query('DROP TRIGGER fallar ON huertos.auditoria_ministerio')

    // Consultar también queda auditado.
    assert.equal((await pedir('/api/msp/huertos/42/ficha', msp)).status, 200)
    assert.equal((await pool.query(`SELECT count(*)::int AS n FROM auditoria_ministerio WHERE accion='consultar_ficha'`)).rows[0].n, 2)
  } finally {
    if (server) {
      server.closeAllConnections()
      await new Promise((resolve) => server.close(resolve))
    }
    await pool.end()
    await admin(`DROP DATABASE IF EXISTS ${database} WITH (FORCE)`)
  }
})
