-- HUC-002 (no repudio): registro inmutable de las operaciones críticas de jugadores y del Ministerio.
-- Requiere las migraciones 009 (perfil MSP), 010 y 018 (auditoría del Ministerio). Idempotente.
--
-- Operaciones críticas registradas:
--   - registrar_cuenta, crear_gremio, unirse_gremio, generar_invitacion,
--     editar_perfil_gremio (HU-010), editar_descripcion_perfil: desde el backend, en la misma transacción;
--   - otorgar_puntos: trigger sobre participantes_tarea, cubre toda acreditación de puntos;
--   - acciones de escritura del Ministerio (registrar_ficha, aprobar_evidencia, rechazar_evidencia):
--     copiadas desde auditoria_ministerio por trigger. Las consultas quedan solo en auditoria_ministerio.

CREATE TABLE IF NOT EXISTS huertos.auditoria_acciones (
  id_auditoria bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_usuario bigint NOT NULL REFERENCES huertos.usuario(id_usuario),
  rol text NOT NULL CONSTRAINT auditoria_acciones_rol_valido CHECK (rol IN ('jugador', 'ministerio')),
  accion text NOT NULL CONSTRAINT auditoria_acciones_accion_valida CHECK (accion ~ '^[a-z][a-z_]{2,49}$'),
  entidad text NOT NULL CONSTRAINT auditoria_acciones_entidad_valida CHECK (entidad ~ '^[a-z][a-z_]{2,49}$'),
  id_entidad bigint,
  detalle jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(detalle) = 'object'),
  registrado_en timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS auditoria_acciones_usuario
  ON huertos.auditoria_acciones (id_usuario, registrado_en DESC);
CREATE INDEX IF NOT EXISTS auditoria_acciones_entidad
  ON huertos.auditoria_acciones (entidad, id_entidad, registrado_en DESC);

COMMENT ON TABLE huertos.auditoria_acciones IS
  'Operaciones críticas de jugadores y del Ministerio (HUC-002). Solo inserción: no admite UPDATE, DELETE ni TRUNCATE.';
COMMENT ON COLUMN huertos.auditoria_acciones.rol IS
  'Rol de quien actúa. Lo asigna el trigger auditoria_acciones_autor desde la base, no la aplicación.';
COMMENT ON COLUMN huertos.auditoria_acciones.registrado_en IS
  'Instante del evento. timestamptz se almacena en UTC.';

-- El rol sale de la base: una cuenta es del Ministerio o jugador (perfil excluyente de la 009).
CREATE OR REPLACE FUNCTION huertos.completar_rol_auditoria_acciones() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM huertos.usuario_ministerio m WHERE m.id_usuario = NEW.id_usuario) THEN
    NEW.rol := 'ministerio';
  ELSIF EXISTS (SELECT 1 FROM huertos.usuario_general g WHERE g.id_usuario = NEW.id_usuario) THEN
    NEW.rol := 'jugador';
  ELSE
    RAISE EXCEPTION 'El usuario % no tiene perfil de jugador ni de Ministerio.', NEW.id_usuario
      USING ERRCODE = 'foreign_key_violation';
  END IF;
  NEW.registrado_en := now();
  RETURN NEW;
END $$;

CREATE OR REPLACE TRIGGER auditoria_acciones_autor
  BEFORE INSERT ON huertos.auditoria_acciones
  FOR EACH ROW EXECUTE FUNCTION huertos.completar_rol_auditoria_acciones();

CREATE OR REPLACE FUNCTION huertos.bloquear_cambios_auditoria_acciones() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'La auditoría de acciones no se puede modificar ni borrar.'
    USING ERRCODE = 'insufficient_privilege';
END $$;

CREATE OR REPLACE TRIGGER auditoria_acciones_inmutable
  BEFORE UPDATE OR DELETE ON huertos.auditoria_acciones
  FOR EACH ROW EXECUTE FUNCTION huertos.bloquear_cambios_auditoria_acciones();

CREATE OR REPLACE TRIGGER auditoria_acciones_sin_truncate
  BEFORE TRUNCATE ON huertos.auditoria_acciones
  FOR EACH STATEMENT EXECUTE FUNCTION huertos.bloquear_cambios_auditoria_acciones();

-- Las acciones de escritura del Ministerio también quedan en auditoria_acciones.
CREATE OR REPLACE FUNCTION huertos.copiar_auditoria_ministerio() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.accion NOT LIKE 'consultar%' THEN
    INSERT INTO huertos.auditoria_acciones(id_usuario, accion, entidad, id_entidad, detalle)
    VALUES (
      NEW.id_usuario,
      NEW.accion,
      CASE WHEN NEW.id_huerto IS NOT NULL THEN 'huerto' WHEN NEW.id_gremio IS NOT NULL THEN 'gremio' ELSE 'ministerio' END,
      COALESCE(NEW.id_huerto, NEW.id_gremio),
      NEW.detalle || jsonb_build_object('id_auditoria_ministerio', NEW.id_auditoria)
    );
  END IF;
  RETURN NEW;
END $$;

CREATE OR REPLACE TRIGGER auditoria_ministerio_a_acciones
  AFTER INSERT ON huertos.auditoria_ministerio
  FOR EACH ROW EXECUTE FUNCTION huertos.copiar_auditoria_ministerio();

-- Toda acreditación de puntos pasa por participantes_tarea.puntos_otorgados
-- (trigger acreditar_recompensa_tarea), así que se audita en ese mismo punto.
CREATE OR REPLACE FUNCTION huertos.auditar_puntos_otorgados() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.puntos_otorgados IS NOT NULL
     AND (TG_OP = 'INSERT' OR OLD.puntos_otorgados IS DISTINCT FROM NEW.puntos_otorgados) THEN
    INSERT INTO huertos.auditoria_acciones(id_usuario, accion, entidad, id_entidad, detalle)
    VALUES (NEW.id_usuario, 'otorgar_puntos', 'tarea', NEW.id_tarea,
      jsonb_build_object('puntos', NEW.puntos_otorgados));
  END IF;
  RETURN NEW;
END $$;

DO $$
BEGIN
  IF to_regclass('huertos.participantes_tarea') IS NOT NULL THEN
    CREATE OR REPLACE TRIGGER auditar_puntos_otorgados
      AFTER INSERT OR UPDATE OF puntos_otorgados ON huertos.participantes_tarea
      FOR EACH ROW EXECUTE FUNCTION huertos.auditar_puntos_otorgados();
  END IF;
END $$;

ALTER TABLE huertos.auditoria_acciones ENABLE ROW LEVEL SECURITY;
