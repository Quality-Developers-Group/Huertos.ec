BEGIN;

CREATE TABLE IF NOT EXISTS huertos.saber_ancestral (
  codigo text PRIMARY KEY,
  orden smallint NOT NULL UNIQUE CHECK (orden > 0),
  fase text NOT NULL,
  titulo text NOT NULL,
  descripcion text NOT NULL,
  referencia text NOT NULL
);

CREATE TABLE IF NOT EXISTS huertos.huerto_saber_ancestral (
  id_huerto bigint NOT NULL REFERENCES huertos.huerto(id_huerto) ON DELETE CASCADE,
  codigo text NOT NULL REFERENCES huertos.saber_ancestral(codigo),
  cumplido boolean NOT NULL,
  actualizado_por bigint NOT NULL REFERENCES huertos.usuario_general(id_usuario),
  actualizado_en timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (id_huerto, codigo)
);

ALTER TABLE huertos.saber_ancestral ENABLE ROW LEVEL SECURITY;
ALTER TABLE huertos.huerto_saber_ancestral ENABLE ROW LEVEL SECURITY;

-- Catálogo editorial de HU-019, basado en los diez registros curados en #49.
INSERT INTO huertos.saber_ancestral (codigo, orden, fase, titulo, descripcion, referencia) VALUES
  ('prep_luna_oscura', 1, 'Preparación', 'Preparar el suelo en luna oscura',
    'Retirar la maleza en Yana Killa, incorporar abono orgánico y dejar reposar el suelo 15 días antes de sembrar.', 'Fase II, p. 33; Anexo 4, p. 69'),
  ('siembra_luna_horarios', 2, 'Siembra', 'Sembrar desde las 08:00 en creciente o luna llena',
    'Programar la siembra durante Wiñak Killa o Pura Killa y aprovechar el ambiente fresco de la mañana.', 'Fase III, pp. 42, 45–46'),
  ('ritual_siembra', 3, 'Siembra', 'Agradecer a la tierra antes de sembrar',
    'Registrar el ritual tradicional de bendición o agradecimiento con las semillas, estacas o plántulas que se usarán.', 'Fase III, Tabla 7, pp. 42–43'),
  ('asociacion_sin_fumigacion', 4, 'Cuidado', 'Asociar cultivos y evitar fumigaciones químicas',
    'Usar asociaciones protectoras documentadas, como albahaca, borraja, hierbabuena, manzanilla u ortiga, según el huerto.', 'Fase III, pp. 40–41, 47; Anexo 3, p. 66'),
  ('senaletica_intercultural', 5, 'Cuidado', 'Colocar señalética intercultural',
    'Registrar el nombre local o kichwa, el nombre común, el nombre científico, la familia y el uso general. Usar rojo para caliente y verde o blanco para fresco según la clasificación documentada.', 'Fase III, Gráfico 1, p. 46'),
  ('riego_respetuoso', 6, 'Cuidado', 'Regar y bañar las plantas con cuidado',
    'Regar por surcos, con regadera o con la manguera a ras del suelo. Evitar chorros fuertes sobre las hojas.', 'Fase III, p. 47'),
  ('cosecha_lunar_rocio', 7, 'Cosecha', 'Cosechar tras secarse el rocío',
    'Cosechar a mano después de las 08:00 y cuando el rocío se haya secado. Elegir cuarto creciente o luna llena para hojas, flores y frutos, y cuarto menguante para semillas y raíces. Registrar el agradecimiento cuando corresponda.', 'Fase III, pp. 48–49'),
  ('limpieza_sin_lavar', 8, 'Post-cosecha', 'Limpiar a mano las plantas destinadas a secado',
    'Regar uno o dos días antes de cosechar y limpiar a mano el material destinado a secado, evitando el lavado posterior al corte.', 'Fase III, p. 50'),
  ('secado_sombra', 9, 'Post-cosecha', 'Secar a la sombra y con ventilación',
    'Revisar el material durante el periodo de secado de 10 a 15 días y mantenerlo protegido del sol directo y la humedad.', 'Fase III, pp. 50–51'),
  ('etiquetado_caducidad', 10, 'Post-cosecha', 'Empacar y etiquetar según la región',
    'Registrar el empaque de 100 g y una etiqueta con los nombres, el peso, el uso general, las precauciones, la cualidad andina y la caducidad documentada: 6 meses en Costa y Amazonía o 12 meses en Sierra.', 'Fase III, pp. 51–52')
ON CONFLICT (codigo) DO UPDATE
SET orden=EXCLUDED.orden, fase=EXCLUDED.fase, titulo=EXCLUDED.titulo,
    descripcion=EXCLUDED.descripcion, referencia=EXCLUDED.referencia;

COMMIT;
