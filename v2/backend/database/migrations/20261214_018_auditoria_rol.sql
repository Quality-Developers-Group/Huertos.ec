-- M2-09 (#64): HU-012 pide que cada evento de auditoría guarde el rol de quien actúa
-- como dato propio, no solo como referencia a usuario_ministerio.
-- Requiere 010. Idempotente.
--
-- rol y cargo los completa la base al insertar, a partir del perfil del usuario: la
-- aplicación no puede enviarlos ni falsearlos. El cargo se copia en ese momento, así el
-- evento conserva el cargo que tenía la persona aunque después cambie.
--
-- Las filas anteriores a esta migración reciben rol='ministerio' (todas referencian
-- usuario_ministerio). Su cargo queda NULL: la auditoría no admite UPDATE y no se
-- reescribe el historial.

ALTER TABLE huertos.auditoria_ministerio
  ADD COLUMN IF NOT EXISTS rol text NOT NULL DEFAULT 'ministerio'
    CONSTRAINT auditoria_ministerio_rol_valido CHECK (rol = 'ministerio'),
  ADD COLUMN IF NOT EXISTS cargo text;

COMMENT ON COLUMN huertos.auditoria_ministerio.rol IS
  'Rol de quien actúa, guardado en el evento (HU-012). Lo asigna el trigger auditoria_ministerio_autor.';
COMMENT ON COLUMN huertos.auditoria_ministerio.cargo IS
  'Cargo del supervisor al momento del evento. NULL en eventos anteriores a la migración 018 o sin cargo registrado.';

CREATE OR REPLACE FUNCTION huertos.completar_autor_auditoria() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  NEW.rol := 'ministerio';
  SELECT m.cargo INTO NEW.cargo FROM huertos.usuario_ministerio m WHERE m.id_usuario = NEW.id_usuario;
  RETURN NEW;
END $$;

CREATE OR REPLACE TRIGGER auditoria_ministerio_autor
  BEFORE INSERT ON huertos.auditoria_ministerio
  FOR EACH ROW EXECUTE FUNCTION huertos.completar_autor_auditoria();
