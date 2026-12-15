import { test } from 'node:test'
import assert from 'node:assert/strict'
import pg from 'pg'
import { leerMarcadores, leerMiembrosMapa } from '../src/data/mapa.js'

const url = process.env.CHECKLIST_TEST_DATABASE_URL

test('mapa: omite coordenadas inválidas y cuenta cultivos activos sin multiplicar miembros', { skip: !url }, async () => {
  const destino = new URL(url)
  assert.ok(['localhost', '127.0.0.1'].includes(destino.hostname))
  assert.equal(destino.pathname, '/gr2_checklist_test')
  const db = new pg.Client({ connectionString: url })
  await db.connect()
  try {
    await db.query(`
      CREATE TEMP TABLE gremio(id_gremio int, nombre_gremio text, latitud numeric, longitud numeric,
        altitud_msnm numeric, puntos_gremio int, descripcion text, created_at timestamptz, anuncios text);
      CREATE TEMP TABLE miembro_gremio(id_gremio int, id_usuario int);
      CREATE TEMP TABLE huerto(id_huerto int, id_gremio int);
      CREATE TEMP TABLE huerto_planta(id_huerto int, id_planta int, id_estado int);
      INSERT INTO gremio VALUES
        (1,'Antiguo',NULL,-78,NULL,400), (2,'Erróneo',-92,-200,NULL,300), (3,'Vacío',0,0,NULL,200),
        (4,'Quito',0,-78,2850,100), (5,'Vecino',0,-78,NULL,80);
      UPDATE gremio SET descripcion='Comunidad', anuncios='Reunión privada' WHERE id_gremio=4;
      INSERT INTO miembro_gremio VALUES (4,1),(4,2);
      INSERT INTO huerto VALUES (8,4),(9,4);
      INSERT INTO huerto_planta VALUES (8,1,1),(8,2,6),(9,1,1);`)
    const marcadores = await leerMarcadores(db)
    assert.deepEqual(marcadores.map(g => g.id), ['4', '5'])
    const [quito, vecino] = marcadores
    assert.ok(!Object.hasOwn(quito, 'descripcion'))
    assert.equal(quito.miembrosCount, 2)
    assert.equal(quito.cultivosActivos, 2)
    assert.equal(quito.altitudMsnm, 2850)
    assert.equal(quito.lat, 0)
    assert.equal(vecino.altitudMsnm, null)
    assert.equal(vecino.tieneHuerto, false)
    assert.equal(vecino.cultivosActivos, 0)
    assert.ok(!Object.hasOwn(quito, 'anuncios'))
    await db.query(`
      CREATE TEMP TABLE usuario_general(id_usuario int, nombre_usuario text, rango text, puntos int, last_seen timestamptz);
      ALTER TABLE miembro_gremio ADD COLUMN rol text DEFAULT 'Miembro';
      UPDATE miembro_gremio SET rol='Fundador' WHERE id_usuario=2;
      INSERT INTO miembro_gremio VALUES (5,3,'Fundador');
      INSERT INTO usuario_general VALUES
        (1,'Luna','Novato',10,NULL), (2,'Sol','Maestro',90,now()), (3,'Otro','Oficial',100,now());`)
    assert.deepEqual(await leerMiembrosMapa(db, 4), [
      { nombre: 'Sol', rol: 'Fundador', rango: 'Maestro', enLinea: true },
      { nombre: 'Luna', rol: 'Miembro', rango: 'Novato', enLinea: false },
    ])
  } finally { await db.end() }
})
