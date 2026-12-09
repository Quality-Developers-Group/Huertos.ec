-- El dataset curado del MSP se entrega por separado.
-- NULL indica que aún no se ha incorporado una ficha medicinal.
ALTER TABLE huertos.planta
  ADD COLUMN IF NOT EXISTS uso_medicinal jsonb;
