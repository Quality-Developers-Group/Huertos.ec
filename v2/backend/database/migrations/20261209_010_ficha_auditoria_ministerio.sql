-- M1-10 (#53): ficha física del huerto real y auditoría de acciones del Ministerio.
-- Base para HU-012 (M2-09) y para la supervisión protegida de HU-011 (M2-08).
-- Requiere 009. Idempotente. No modifica los datos del juego: el diseño y los
-- catálogos de huerto siguen siendo los del juego; la ficha guarda lo verificado
-- en la visita presencial.

-- Cada visita crea una revisión nueva; la ficha vigente es la más reciente.
-- Así "actualizar la ficha" conserva el historial completo.
CREATE TABLE IF NOT EXISTS huertos.revision_huerto (
  id_revision bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_huerto bigint NOT NULL REFERENCES huertos.huerto(id_huerto),
  revisado_por bigint NOT NULL REFERENCES huertos.usuario_ministerio(id_usuario),
  fecha_visita date NOT NULL,
  id_provincia bigint NOT NULL REFERENCES huertos.provincia(id_provincia),
  parroquia text NOT NULL CHECK (length(btrim(parroquia)) BETWEEN 2 AND 100),
  area_m2 numeric(10,2) NOT NULL CHECK (area_m2 > 0),
  "id_diseño" bigint NOT NULL,
  "id_subdiseño" bigint NOT NULL,
  id_cerca bigint NOT NULL,
  id_subcerca bigint NOT NULL,
  id_suelo bigint NOT NULL REFERENCES huertos.tipo_suelo(id_suelo),
  id_riego bigint NOT NULL REFERENCES huertos.tipo_riego(id_riego),
  id_abono bigint NOT NULL REFERENCES huertos.tipo_abono(id_abono),
  observaciones text CHECK (observaciones IS NULL OR length(observaciones) <= 1000),
  registrado_en timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY ("id_diseño", "id_subdiseño") REFERENCES huertos."subdiseño_huerto"("id_diseño", "id_subdiseño"),
  FOREIGN KEY (id_cerca, id_subcerca) REFERENCES huertos.subcerca_seguridad(id_cerca, id_subcerca)
);

CREATE INDEX IF NOT EXISTS revision_huerto_vigente
  ON huertos.revision_huerto (id_huerto, fecha_visita DESC, id_revision DESC);

COMMENT ON TABLE huertos.revision_huerto IS
  'Ficha física verificada por el MSP (HU-012). Una fila por visita; la vigente es la más reciente.';

-- Registro de solo inserción. Sin claves foráneas a gremio ni huerto, para que
-- el historial no bloquee ni pierda datos si esas filas cambian.
CREATE TABLE IF NOT EXISTS huertos.auditoria_ministerio (
  id_auditoria bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_usuario bigint NOT NULL REFERENCES huertos.usuario_ministerio(id_usuario),
  accion text NOT NULL CHECK (accion ~ '^[a-z][a-z_]{2,49}$'),
  id_gremio bigint,
  id_huerto bigint,
  detalle jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(detalle) = 'object'),
  registrado_en timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS auditoria_ministerio_usuario
  ON huertos.auditoria_ministerio (id_usuario, registrado_en DESC);
CREATE INDEX IF NOT EXISTS auditoria_ministerio_gremio
  ON huertos.auditoria_ministerio (id_gremio, registrado_en DESC) WHERE id_gremio IS NOT NULL;

COMMENT ON TABLE huertos.auditoria_ministerio IS
  'Acciones del personal MSP (consultas, fichas, revisiones). Solo inserción: no admite UPDATE ni DELETE.';
COMMENT ON COLUMN huertos.auditoria_ministerio.accion IS
  'Código en snake_case, p. ej. consultar_gremio, registrar_ficha, revisar_evidencia.';

CREATE OR REPLACE FUNCTION huertos.bloquear_cambios_auditoria() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'La auditoría del Ministerio no se puede modificar ni borrar.'
    USING ERRCODE = 'insufficient_privilege';
END $$;

CREATE OR REPLACE TRIGGER auditoria_ministerio_inmutable
  BEFORE UPDATE OR DELETE ON huertos.auditoria_ministerio
  FOR EACH ROW EXECUTE FUNCTION huertos.bloquear_cambios_auditoria();

ALTER TABLE huertos.revision_huerto ENABLE ROW LEVEL SECURITY;
ALTER TABLE huertos.auditoria_ministerio ENABLE ROW LEVEL SECURITY;
