-- Huertos.ec V2 | Acceso de la API de Render a PostgreSQL.
-- Ejecutar el archivo completo en el SQL Editor como propietario de las tablas.
-- Requiere el rol de conexión huertos_backend y las migraciones hasta la 019.
-- No ejecutar con la cuenta de evaluadores. No modifica datos del juego.
-- Las operaciones autorizadas abarcan todas las filas. La API autoriza a cada jugador.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL search_path = pg_catalog;

DO $permisos$
DECLARE
  rol oid;
  fila record;
  operacion text;
  permiso text;
  filtro text;
  comprobacion text;
  nombre text;
  secuencia record;
BEGIN
  SELECT oid INTO rol FROM pg_roles WHERE rolname = 'huertos_backend'
    AND rolcanlogin AND NOT (rolsuper OR rolbypassrls OR rolcreaterole OR rolcreatedb OR rolreplication);
  IF rol IS NULL THEN
    RAISE EXCEPTION 'Falta huertos_backend con LOGIN o el rol tiene privilegios administrativos.';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_auth_members WHERE member = rol)
     OR EXISTS (SELECT 1 FROM pg_auth_members m JOIN pg_roles u ON u.oid = m.member
                WHERE m.roleid = rol AND u.rolname NOT IN ('postgres', 'supabase_admin'))
     OR has_schema_privilege(rol, 'huertos', 'CREATE') THEN
    RAISE EXCEPTION 'Revisa las membresías de huertos_backend y el permiso CREATE del esquema huertos.';
  END IF;
  EXECUTE format('GRANT CONNECT ON DATABASE %I TO huertos_backend', current_database());
  GRANT USAGE ON SCHEMA huertos TO huertos_backend;

  -- Cada fila define la tabla, columnas de inserción, columnas de actualización
  -- y columna para bloqueo. NULL significa que no se concede esa operación.
  -- La auditoría solo recibe eventos. Solo se pueden eliminar sesiones.
  FOR fila IN SELECT * FROM (VALUES
    ('actividades', NULL, NULL, 'codigo'),
    ('cerca_seguridad', NULL, NULL, NULL),
    ('diseño_huerto', NULL, NULL, NULL),
    ('planta', NULL, NULL, NULL),
    ('saber_ancestral', NULL, NULL, NULL),
    ('subcerca_seguridad', NULL, NULL, NULL),
    ('subdiseño_huerto', NULL, NULL, NULL),
    ('tipo_abono', NULL, NULL, NULL),
    ('tipo_planta', NULL, NULL, NULL),
    ('tipo_riego', NULL, NULL, NULL),
    ('tipo_suelo', NULL, NULL, NULL),
    ('usuario_ministerio', NULL, NULL, NULL),
    ('usuario', 'nombres,apellidos,contrasenia_hash,fecha_nacimiento,genero', NULL, NULL),
    ('usuario_general', 'id_usuario,nombre_usuario,descripcion,puntos',
      'descripcion,modified_at,last_seen,puntos', NULL),
    ('sesion_usuario', 'sid,sess,expire', 'sess,expire', NULL),
    ('gremio', 'nombre_gremio,area_total,latitud,longitud,descripcion,anuncios,altitud_msnm',
      'descripcion,anuncios,modified_at,altitud_msnm,puntos_gremio', NULL),
    ('miembro_gremio', 'id_usuario,id_gremio,fecha_ingreso,rol', NULL, 'id_usuario'),
    ('invitacion_gremio', 'codigo,id_gremio,creado_por,expira_en', 'usos', NULL),
    ('huerto', 'id_gremio,id_cerca,id_subcerca,id_abono,id_suelo,id_riego,id_diseño,id_subdiseño', NULL, 'id_huerto'),
    ('huerto_planta', 'id_huerto,id_planta,fecha_siembra,cantidad,id_estado,observaciones,zona,parcela',
      'zona,parcela,id_estado,observaciones,modified_at', NULL),
    ('huerto_saber_ancestral', 'id_huerto,codigo,cumplido,actualizado_por',
      'cumplido,actualizado_por,actualizado_en', NULL),
    ('checklist_configuracion', 'id_huerto,zona_horaria', NULL, NULL),
    ('ciclos_zona', 'id_zona,id_huerto', NULL, 'id_ciclo'),
    ('cultivos_checklist', 'id_huerto,id_planta,fecha_siembra,parte_cosecha,id_ciclo,finalizado_en',
      'parte_cosecha,id_ciclo,conservado_tras_cosecha,finalizado_en', NULL),
    ('lotes_cosecha', 'id_huerto,id_tarea_cosecha', 'modalidad,secado_iniciado_en,responsable_id', NULL),
    ('participantes_tarea', 'id_tarea,id_usuario', 'puntos_otorgados', NULL),
    ('solicitudes_checklist', 'id_usuario,clave_solicitud,id_huerto,accion,contenido', 'resultado', NULL),
    ('tareas_huerto', 'id_huerto,codigo_actividad,clave_generacion,modalidad,id_planta,fecha_siembra,id_ciclo,id_lote,programada_para,responsable_id,id_zona',
      'confirmaciones,id_zona,completada_en,completada_por', NULL),
    ('zonas_huerto', 'id_huerto,nombre,zona_mapa,parcela_mapa', 'nombre,zona_mapa,parcela_mapa', NULL),
    ('auditoria_acciones', 'id_usuario,accion,entidad,id_entidad,detalle', NULL, NULL),
    ('auditoria_ministerio', 'id_usuario,accion,id_gremio,id_huerto,detalle', NULL, NULL),
    ('evidencia_huerto', 'id_huerto,subida_por,id_tarea,ruta_archivo,tipo_mime,tamano_bytes,descripcion',
      'estado,revisada_por,revisada_en,comentario_revision', NULL),
    ('revision_huerto', 'id_huerto,revisado_por,fecha_visita,area_m2,id_diseño,id_subdiseño,id_cerca,id_subcerca,id_suelo,id_riego,id_abono,altitud_msnm,observaciones', NULL, NULL)
  ) AS matriz(tabla, insertar, actualizar, bloqueo)
  LOOP
    IF NOT EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'huertos'
                   AND tablename = fila.tabla AND rowsecurity AND tableowner <> 'huertos_backend') THEN
      RAISE EXCEPTION 'Revisa huertos.% (tabla ausente, RLS desactivado o propietario incorrecto).', fila.tabla;
    END IF;
    IF EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'huertos' AND tablename = fila.tabla
               AND ('public' = ANY(roles) OR 'huertos_backend' = ANY(roles))
               AND policyname NOT IN ('v2_api_select','v2_api_insert','v2_api_update','v2_api_delete')) THEN
      RAISE EXCEPTION 'Hay políticas adicionales para la API en huertos.%. Revísalas antes de continuar.', fila.tabla;
    END IF;

    FOREACH operacion IN ARRAY ARRAY['SELECT','INSERT','UPDATE','DELETE'] LOOP
      permiso := CASE operacion
        WHEN 'SELECT' THEN CASE WHEN fila.tabla NOT IN ('auditoria_ministerio','auditoria_acciones') THEN 'SELECT' END
        WHEN 'INSERT' THEN 'INSERT (' || fila.insertar || ')'
        WHEN 'UPDATE' THEN 'UPDATE (' || coalesce(fila.actualizar, fila.bloqueo) || ')'
        WHEN 'DELETE' THEN CASE WHEN fila.tabla = 'sesion_usuario' THEN 'DELETE' END
      END;
      IF permiso IS NULL THEN CONTINUE; END IF;
      -- FOR SHARE y FOR UPDATE requieren UPDATE en una columna. En las tablas
      -- marcadas solo para bloqueo, WITH CHECK (false) impide guardar cambios.
      nombre := 'v2_api_' || lower(operacion);
      filtro := CASE WHEN operacion <> 'INSERT' THEN 'true' END;
      comprobacion := CASE WHEN operacion = 'UPDATE' AND fila.bloqueo IS NOT NULL THEN 'false'
                            WHEN operacion IN ('INSERT','UPDATE') THEN 'true' END;
      IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'huertos'
                     AND tablename = fila.tabla AND policyname = nombre) THEN
        EXECUTE format('CREATE POLICY %I ON huertos.%I FOR %s TO huertos_backend%s%s',
          nombre, fila.tabla, operacion, coalesce(' USING (' || filtro || ')',''),
          coalesce(' WITH CHECK (' || comprobacion || ')',''));
      ELSIF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'huertos'
        AND tablename = fila.tabla AND policyname = nombre AND cmd = operacion
        AND roles = ARRAY['huertos_backend']::name[] AND permissive = 'PERMISSIVE'
        AND qual IS NOT DISTINCT FROM filtro AND with_check IS NOT DISTINCT FROM comprobacion) THEN
        RAISE EXCEPTION 'La política % de huertos.% ya existe con otra definición.', nombre, fila.tabla;
      END IF;
      EXECUTE format('GRANT %s ON huertos.%I TO huertos_backend', permiso, fila.tabla);
    END LOOP;

    -- Solo secuencias SERIAL propiedad de estas tablas. IDENTITY se gestiona internamente.
    IF fila.insertar IS NOT NULL THEN
      FOR secuencia IN
        SELECT s.relname FROM pg_depend d JOIN pg_class s ON s.oid = d.objid
        WHERE d.classid = 'pg_class'::regclass AND d.refclassid = 'pg_class'::regclass
          AND d.refobjid = format('huertos.%I', fila.tabla)::regclass AND d.deptype = 'a'
          AND s.relkind = 'S' AND s.relnamespace = 'huertos'::regnamespace
      LOOP
        EXECUTE format('GRANT USAGE ON SEQUENCE huertos.%I TO huertos_backend', secuencia.relname);
      END LOOP;
    END IF;
  END LOOP;
END
$permisos$;
COMMIT;

-- Resumen esperado para V2. Los conteos son de políticas, no de registros.
SELECT count(DISTINCT tablename) AS tablas_configuradas,
       count(*) FILTER (WHERE cmd='SELECT') AS lectura,
       count(*) FILTER (WHERE cmd='INSERT') AS insercion,
       count(*) FILTER (WHERE cmd='UPDATE' AND with_check='true') AS actualizacion,
       count(*) FILTER (WHERE cmd='UPDATE' AND with_check='false') AS solo_bloqueo,
       count(*) FILTER (WHERE cmd='DELETE') AS borrado_sesiones
FROM pg_policies WHERE schemaname='huertos' AND roles=ARRAY['huertos_backend']::name[]
  AND policyname IN ('v2_api_select','v2_api_insert','v2_api_update','v2_api_delete');
