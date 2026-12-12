BEGIN;

SET LOCAL lock_timeout = '5s';
LOCK TABLE huertos.miembro_gremio IN ACCESS EXCLUSIVE MODE;

DO $$
DECLARE
  gremios_por_revisar bigint[];
BEGIN
  SELECT array_agg(id_gremio ORDER BY id_gremio)
  INTO gremios_por_revisar
  FROM (
    SELECT id_gremio
    FROM huertos.miembro_gremio
    GROUP BY id_gremio
    HAVING count(*) FILTER (
      WHERE lower(btrim(rol)) IN ('fundador', 'líder de gremio', 'lider de gremio')
    ) <> 1
  ) AS gremios;

  IF gremios_por_revisar IS NOT NULL THEN
    RAISE EXCEPTION 'Confirma quién fundó cada gremio antes de continuar. IDs: %', gremios_por_revisar;
  END IF;
END $$;

WITH roles AS (
  SELECT id_usuario, id_gremio,
    CASE WHEN lower(btrim(rol)) IN ('fundador', 'líder de gremio', 'lider de gremio')
         THEN 'Fundador' ELSE 'Miembro' END AS rol
  FROM huertos.miembro_gremio
)
UPDATE huertos.miembro_gremio AS miembro
SET rol = roles.rol, modified_at = now()
FROM roles
WHERE miembro.id_usuario = roles.id_usuario AND miembro.id_gremio = roles.id_gremio
  AND miembro.rol IS DISTINCT FROM roles.rol;

ALTER TABLE huertos.miembro_gremio
  ALTER COLUMN rol SET DEFAULT 'Miembro',
  DROP CONSTRAINT IF EXISTS miembro_gremio_rol_valido,
  ADD CONSTRAINT miembro_gremio_rol_valido CHECK (rol IN ('Fundador', 'Miembro'));

CREATE UNIQUE INDEX IF NOT EXISTS miembro_gremio_fundador_unico
  ON huertos.miembro_gremio (id_gremio) WHERE rol = 'Fundador';

COMMIT;
