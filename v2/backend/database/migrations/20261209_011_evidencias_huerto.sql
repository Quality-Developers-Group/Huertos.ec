-- M1-10 (#53): evidencias fotográficas de los jugadores y su revisión por el MSP.
-- Base para HU-014/HU-015 (M2-10, alcance condicional). Requiere 009.
-- Si HU-014/015 pasan a V3, este archivo puede retirarse sin afectar a 009, 010 ni 012.
--
-- La imagen se guarda en Supabase Storage (bucket huertos-assets); aquí solo la
-- ruta y sus metadatos. No se usa BYTEA para no inflar la base compartida.

CREATE TABLE IF NOT EXISTS huertos.evidencia_huerto (
  id_evidencia bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_huerto bigint NOT NULL REFERENCES huertos.huerto(id_huerto),
  subida_por bigint NOT NULL REFERENCES huertos.usuario_general(id_usuario),
  id_tarea bigint REFERENCES huertos.tareas_huerto(id_tarea),
  -- Ruta relativa al bucket: evidencias/<id_huerto>/<archivo>. Sin "..".
  ruta_archivo text NOT NULL UNIQUE
    CHECK (ruta_archivo ~ '^evidencias/[0-9]+/[A-Za-z0-9._-]{1,120}$' AND ruta_archivo !~ '\.\.'),
  tipo_mime text NOT NULL CHECK (tipo_mime IN ('image/jpeg', 'image/png', 'image/webp')),
  tamano_bytes integer NOT NULL CHECK (tamano_bytes BETWEEN 1 AND 5242880),
  descripcion text CHECK (descripcion IS NULL OR length(descripcion) <= 500),
  estado text NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'aprobada', 'rechazada')),
  revisada_por bigint REFERENCES huertos.usuario_ministerio(id_usuario),
  revisada_en timestamptz,
  comentario_revision text CHECK (comentario_revision IS NULL OR length(comentario_revision) <= 500),
  subida_en timestamptz NOT NULL DEFAULT now(),
  -- Pendiente <=> sin revisor; revisor y fecha de revisión van juntos.
  CONSTRAINT evidencia_revision_coherente CHECK ((estado = 'pendiente') = (revisada_por IS NULL)),
  CONSTRAINT evidencia_revision_fecha CHECK ((revisada_por IS NULL) = (revisada_en IS NULL)),
  -- Un rechazo siempre explica el motivo al jugador.
  CONSTRAINT evidencia_rechazo_con_motivo
    CHECK (estado <> 'rechazada' OR length(btrim(coalesce(comentario_revision, ''))) > 0)
);

CREATE INDEX IF NOT EXISTS evidencia_huerto_por_huerto
  ON huertos.evidencia_huerto (id_huerto, subida_en DESC);
CREATE INDEX IF NOT EXISTS evidencia_huerto_pendientes
  ON huertos.evidencia_huerto (subida_en) WHERE estado = 'pendiente';

COMMENT ON TABLE huertos.evidencia_huerto IS
  'Fotos de evidencia (HU-014) y su revisión por el Ministerio (HU-015). El archivo vive en Supabase Storage.';

ALTER TABLE huertos.evidencia_huerto ENABLE ROW LEVEL SECURITY;
