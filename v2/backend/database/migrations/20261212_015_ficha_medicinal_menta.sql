BEGIN;

-- El JSON curado incluye Hierbabuena. Menta es otra ficha del juego con
-- el mismo nombre científico y tiene menciones propias en el MSP 2017.
UPDATE huertos.planta
SET uso_medicinal = jsonb_build_object(
  'usos', jsonb_build_array('El MSP incluye la menta, por nombre común, en la clasificación tradicional de plantas vermífugas.'),
  'cualidadAndina', 'Caliente',
  'fuente', 'MSP (2017), Anexo 5, p. 73',
  'contraindicaciones', jsonb_build_array()
)
WHERE lower(btrim(nombre_comun)) = 'menta'
  AND lower(btrim(nombre_cientifico)) = 'mentha spicata'
  AND catalogo_activo IS TRUE
  AND NULLIF(btrim(uso_medicinal->>'fuente'), '') IS NULL;

COMMIT;
