-- M1-10 (#53): perfil del personal del Ministerio de Salud Pública (MSP).
-- Base para HU-011 (M2-08). Aplicar en una transacción con scripts/migrate-msp.js.
-- Idempotente. No modifica jugadores, gremios ni puntos existentes.
--
-- Una cuenta del Ministerio es un registro de usuario con fila en usuario_ministerio
-- y SIN fila en usuario_general. Al no ser usuario_general no puede unirse a un
-- gremio, sembrar ni sumar puntos (miembro_gremio y tareas exigen usuario_general).

CREATE TABLE IF NOT EXISTS huertos.usuario_ministerio (
  id_usuario bigint PRIMARY KEY REFERENCES huertos.usuario(id_usuario) ON DELETE CASCADE,
  nombre_usuario text NOT NULL
    CHECK (nombre_usuario = btrim(nombre_usuario) AND length(nombre_usuario) BETWEEN 3 AND 50),
  cargo text CHECK (cargo IS NULL OR length(btrim(cargo)) BETWEEN 1 AND 100),
  activo boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  modified_at timestamptz NOT NULL DEFAULT now()
);

-- El login compara con LOWER(); la unicidad también ignora mayúsculas.
CREATE UNIQUE INDEX IF NOT EXISTS usuario_ministerio_nombre_unico
  ON huertos.usuario_ministerio (lower(nombre_usuario));

COMMENT ON TABLE huertos.usuario_ministerio IS
  'Perfil MSP (supervisor). Excluyente con usuario_general: una cuenta es jugador o Ministerio, nunca ambas.';
COMMENT ON COLUMN huertos.usuario_ministerio.activo IS
  'Desactivar en lugar de borrar: la auditoría y las revisiones conservan la referencia.';

-- Un mismo usuario no puede ser jugador y Ministerio, y el nombre de usuario
-- debe ser único entre ambos perfiles (el login busca en los dos).
CREATE OR REPLACE FUNCTION huertos.validar_perfil_exclusivo() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  -- Serializa solo las altas o cambios de nombre; son poco frecuentes.
  PERFORM pg_advisory_xact_lock(hashtext('huertos.perfil_usuario'));
  IF TG_TABLE_NAME = 'usuario_ministerio' THEN
    IF EXISTS (SELECT 1 FROM huertos.usuario_general WHERE id_usuario = NEW.id_usuario) THEN
      RAISE EXCEPTION 'El usuario % ya es jugador; no puede ser también del Ministerio.', NEW.id_usuario
        USING ERRCODE = 'check_violation';
    END IF;
    IF EXISTS (SELECT 1 FROM huertos.usuario_general WHERE lower(nombre_usuario) = lower(NEW.nombre_usuario)) THEN
      RAISE EXCEPTION 'El nombre de usuario ya está en uso.' USING ERRCODE = 'unique_violation';
    END IF;
  ELSE
    IF EXISTS (SELECT 1 FROM huertos.usuario_ministerio WHERE id_usuario = NEW.id_usuario) THEN
      RAISE EXCEPTION 'El usuario % pertenece al Ministerio; no puede ser jugador.', NEW.id_usuario
        USING ERRCODE = 'check_violation';
    END IF;
    IF EXISTS (SELECT 1 FROM huertos.usuario_ministerio WHERE lower(nombre_usuario) = lower(NEW.nombre_usuario)) THEN
      RAISE EXCEPTION 'El nombre de usuario ya está en uso.' USING ERRCODE = 'unique_violation';
    END IF;
  END IF;
  RETURN NEW;
END $$;

CREATE OR REPLACE TRIGGER perfil_ministerio_exclusivo
  BEFORE INSERT OR UPDATE OF id_usuario, nombre_usuario ON huertos.usuario_ministerio
  FOR EACH ROW EXECUTE FUNCTION huertos.validar_perfil_exclusivo();

-- Solo altas y cambios de nombre: los cambios de puntos, rango o last_seen no lo disparan.
CREATE OR REPLACE TRIGGER perfil_jugador_exclusivo
  BEFORE INSERT OR UPDATE OF id_usuario, nombre_usuario ON huertos.usuario_general
  FOR EACH ROW EXECUTE FUNCTION huertos.validar_perfil_exclusivo();

-- Igual que el resto del esquema: RLS activo y sin políticas. El backend usa el
-- rol propietario; los roles públicos de Supabase no tienen acceso.
ALTER TABLE huertos.usuario_ministerio ENABLE ROW LEVEL SECURITY;
