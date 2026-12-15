-- M2-09 (#64): HU-012 pide altitud y no exige provincia ni parroquia (el gremio ya tiene coordenadas).
-- Requiere 010. Idempotente. No modifica filas existentes.
ALTER TABLE huertos.revision_huerto
  ADD COLUMN IF NOT EXISTS altitud_msnm integer CHECK (altitud_msnm BETWEEN 0 AND 6400),
  ALTER COLUMN id_provincia DROP NOT NULL,
  ALTER COLUMN parroquia DROP NOT NULL;

COMMENT ON COLUMN huertos.revision_huerto.altitud_msnm IS
  'Altitud verificada en la visita (m s. n. m.). Es un dato de la ficha; no reemplaza gremio.altitud_msnm.';
