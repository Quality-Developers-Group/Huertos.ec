-- Las recompensas actualizan puntos y rango dentro de la misma transacción.
ALTER TABLE huertos.usuario_general
  ADD COLUMN IF NOT EXISTS rango text GENERATED ALWAYS AS (
    CASE
      WHEN puntos > 250 THEN 'Maestro'
      WHEN puntos > 120 THEN 'Oficial'
      WHEN puntos > 50 THEN 'Aprendiz'
      ELSE 'Novato'
    END
  ) STORED;
