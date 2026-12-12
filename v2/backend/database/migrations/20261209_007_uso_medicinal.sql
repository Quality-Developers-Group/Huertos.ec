-- El dataset curado del MSP se entrega por separado.
-- NULL indica que aún no se ha incorporado una ficha medicinal.
ALTER TABLE huertos.planta
  ADD COLUMN IF NOT EXISTS uso_medicinal jsonb,
  ADD COLUMN IF NOT EXISTS catalogo_referencia boolean NOT NULL DEFAULT false,
  ALTER COLUMN altitud_minima DROP NOT NULL,
  ALTER COLUMN altitud_maxima DROP NOT NULL,
  ALTER COLUMN ciclo_cultivo DROP NOT NULL;

ALTER TABLE huertos.planta
  DROP CONSTRAINT IF EXISTS planta_datos_cultivo_requeridos,
  ADD CONSTRAINT planta_datos_cultivo_requeridos CHECK (
    (catalogo_referencia AND NOT catalogo_activo)
    OR (NOT catalogo_referencia AND altitud_minima IS NOT NULL
      AND altitud_maxima IS NOT NULL AND ciclo_cultivo IS NOT NULL)
  );
