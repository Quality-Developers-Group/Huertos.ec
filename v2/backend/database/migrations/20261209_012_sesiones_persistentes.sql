-- M1-10 (#53): almacén de sesiones en PostgreSQL.
-- Hoy express-session usa MemoryStore: cada reinicio o despliegue cierra todas las
-- sesiones y no escala a más de una instancia. M2-07 (#62) conectará el almacén.
-- Idempotente e independiente de 009-011.
--
-- Columnas sid/sess/expire: formato que esperan connect-pg-simple y los almacenes
-- compatibles con express-session.

CREATE TABLE IF NOT EXISTS huertos.sesion_usuario (
  sid varchar NOT NULL PRIMARY KEY,
  sess json NOT NULL,
  expire timestamptz NOT NULL
);

-- Para borrar en lote las sesiones vencidas.
CREATE INDEX IF NOT EXISTS sesion_usuario_expire ON huertos.sesion_usuario (expire);

COMMENT ON TABLE huertos.sesion_usuario IS
  'Sesiones de express-session (cookie huertos.sid). Contiene datos de sesión: nunca exponer por API.';

ALTER TABLE huertos.sesion_usuario ENABLE ROW LEVEL SECURITY;

-- Defensa adicional en Supabase: los roles públicos no deben leer sesiones aunque
-- en el futuro se exponga el esquema. En PostgreSQL sin Supabase estos roles no existen.
DO $$
DECLARE rol text;
BEGIN
  FOREACH rol IN ARRAY ARRAY['anon', 'authenticated'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = rol) THEN
      EXECUTE format('REVOKE ALL ON huertos.sesion_usuario FROM %I', rol);
    END IF;
  END LOOP;
END $$;
