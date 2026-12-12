# Arquitectura y Diseño del Producto — Versión 2

**Issue relacionado:** [#51 — `[M1-08]` Actualizar MER y arquitectura V2](https://github.com/Quality-Developers-Group/Huertos.ec/issues/51)  
**Responsable:** Karen Mosquera (`2005Kamt`) · **Rol:** Diseñadora

El sistema **Huertos.ec V2** utiliza una arquitectura Cliente-Servidor organizada en tres capas principales: el frontend web en React (`v2/huertos-ecuador/`), el servidor backend en Node.js con Express (`v2/backend/`) y la base de datos y almacenamiento en la nube con Supabase. Las carpetas originales de la raíz (`huertos-ecuador/`, `backend/` y `docs/`) preservan intacta la versión `v1.0`.

---

## 1. Partes del Sistema

1. **Frontend (`v2/huertos-ecuador/`):** Aplicación web SPA desarrollada con **React 19** y **Vite**. Provee las pantallas del juego, el catálogo de plantas medicinales ecuatorianas con filtros por región y altitud, el mapa interactivo con **Leaflet / React-Leaflet**, los paneles del gremio y el diseño visual de la vista de supervisión del MSP y el mapa nacional (`/mapa`).
2. **Backend (`v2/backend/`):** Servidor desarrollado con **Node.js 24** y **Express 4** que expone la API REST (`/api/*`). Gestiona autenticación y sesiones (`express-session` con cookies firmadas `huertos.sid`), reglas agronómicas, fases lunares, cálculo automático de rangos, permisos por rol y trazabilidad en PostgreSQL.
3. **Base de Datos, Almacenamiento y Servicios Externos:**
   - **Supabase (PostgreSQL y Storage):** Almacena el esquema `huertos` (tablas base y migraciones `001`–`012`) con **Row Level Security (RLS)** habilitado, y sirve las imágenes de plantas, iconos y evidencias desde el bucket `huertos-assets`.
   - **Open-Meteo API:** Provee clima actual (`/v1/forecast`) y elevación del terreno (`/v1/elevation`, modelo Copernicus DEM GLO-90) según las coordenadas reales del huerto, con manejo tolerante a fallos.
   - **OpenStreetMap:** Provee las capas cartográficas consumidas mediante Leaflet.

---

## 2. Diagrama de Arquitectura por Capas (V2)

![Diagrama de Arquitectura por Capas - Huertos.ec V2](diagramas/arquitectura_capas.svg)

Huertos.ec V2 diferencia dos actores principales: **Jugador** y **Supervisor MSP (solo lectura)**. La **capa de presentación** (`v2/huertos-ecuador`) se comunica vía HTTP/JSON con cookies `HttpOnly` hacia la **capa de API y seguridad** (`v2/backend`), encargada del enrutamiento, verificación de sesión y control de acceso basado en roles (RBAC). La **capa de lógica de negocio y persistencia** (`v2/backend/src/data`) aplica las reglas de siembra, compatibilidad altitudinal, fases lunares, saberes ancestrales y auditoría inmutable, persistiendo en **Supabase (PostgreSQL + Storage)**.

---

## 3. Diagrama de Despliegue (V2)

![Diagrama de Despliegue - Arquitectura de Huertos.ec V2](diagramas/despliegue.svg)

| Componente | Ubicación en repo / servicio | Función principal en V2 |
|---|---|---|
| **Navegador Web (SPA)** | `v2/huertos-ecuador/` | Interfaz responsiva para PC, tablet y celular; mapas React-Leaflet y gestión de estado mediante hooks. |
| **Servidor Node.js + Express** | `v2/backend/` | API REST (`/api/*` y rutas MSP de Track B), middleware `trust proxy` para cookies seguras, RBAC y reglas de negocio. |
| **Supabase PostgreSQL** | Esquema `huertos` (`001`–`012`) | Persistencia relacional, triggers de auditoría inmutable, rango calculado y tabla de sesiones `sesion_usuario`. |
| **Supabase Storage** | Bucket `huertos-assets` | Imágenes de plantas medicinales (`storage/plantas`), iconos del juego y ruta para evidencias fotográficas. |
| **Open-Meteo + OpenStreetMap** | APIs externas HTTPS | Clima actual, altitud real en `m s. n. m.` y mosaicos cartográficos del Ecuador. |

---

## 4. Modelo Entidad-Relación Conceptual (V2)

![Modelo Conceptual de Dominio - Huertos.ec V2](diagramas/mer_conceptual.svg)

### Entidades principales y ampliaciones de V2

- **Identidad y Perfiles excluyentes (`20261209_009_perfil_ministerio.sql`, `20261209_008_rango_jugador.sql`, `20261209_012_sesiones_persistentes.sql`):**
  - `USUARIO`: tabla maestra de credenciales (`nombre_usuario`, contraseña con `bcrypt`).
  - `USUARIO_GENERAL` (Jugador): acumula `puntos`, marca de actividad `last_seen` y columna generada **`rango`** (`Novato`, `Aprendiz`, `Oficial`, `Maestro`).
  - `USUARIO_MINISTERIO` (Supervisor MSP): cuenta administrativa excluyente con `usuario_general` (validada por trigger `validar_perfil_exclusivo`) para consultas de solo lectura y verificación presencial.
  - `SESION_USUARIO`: almacén persistente (`sid`, `sess`, `expire`) en PostgreSQL para `express-session`.
- **Comunidad, Huerto y Cultivos:**
  - `GREMIO`: comunidad con `codigo_invitacion` de 6 dígitos, `puntos_gremio`, `descripcion` y `anuncios`. Relación N:M con jugadores mediante `miembro_gremio` (que conserva el `rol` dentro del gremio: Fundador, Maestro, Oficial, Miembro).
  - `HUERTO`: espacio físico georreferenciado (`ubicacion`, `latitud`, `longitud`, `area_total`), con soporte V2 para altitud real (`altitud_msnm`, `HU-018`).
  - `ZONAS_HUERTO` (Parcelas), `CICLOS_ZONA` y `TAREAS_HUERTO` (`20261108_001` a `005`): secciones del huerto, preparación por fases lunares y actividades individuales/grupales.
  - `PLANTA` (`20261109_006_catalogo_medicinal.sql`): especies ecuatorianas activas (`catalogo_activo`), rangos `altitud_minima`/`altitud_maxima` (`HU-017`) e información medicinal (`uso_medicinal`, `HU-016`).
- **Supervisión MSP y Trazabilidad (`20261209_010`, `20261209_011`):**
  - `REVISION_HUERTO`: historial de fichas físicas verificadas en visita presencial por el MSP (`fecha_visita`, `area_m2`, diseño, cerca, suelo, riego, abono y observaciones).
  - `AUDITORIA_MINISTERIO`: bitácora de **solo inserción** protegida por trigger `bloquear_cambios_auditoria` (`BEFORE UPDATE OR DELETE`).
  - `EVIDENCIA_HUERTO` *(alcance condicional `HU-014`/`HU-015`)*: metadatos y ruta en Supabase Storage (`evidencias/<id_huerto>/<archivo>`) con estado `pendiente`, `aprobada` o `rechazada` y motivo obligatorio.

*(Nota de alcance: las entidades de inventario de bodega `HU-013` y Foro IA `HU-020` pertenecen al Backlog V3 y no forman parte de la arquitectura activa de V2).*

---

## 5. Rangos y Puntajes del Juego

### 5.1. Rangos del Jugador (`usuario_general.rango`)

| Rango | Puntos Requeridos | Privilegios y Rol en el Gremio |
|---| :---: |---|
| **Novato** | 0 – 50 | Rango inicial al registrarse. Participa en tareas básicas del huerto. |
| **Aprendiz** | 51 – 120 | Participante activo que colabora en riegos, siembras y cosechas. |
| **Oficial** | 121 – 250 | Miembro con liderazgo comunitario; puede editar descripción y anuncios de su gremio. |
| **Maestro** | > 250 | Máximo reconocimiento dentro de la comunidad; coordina actividades y edita avisos. |

### 5.2. Actividades y Puntos Otorgados

| Actividad del Huerto | Modalidad | Puntos Otorgados |
|---| :---: | :---: |
| **Retiro de maleza** | Individual | 15 puntos |
| **Preparación de tierra** | Grupal | 30 puntos por inscrito |
| **Siembra en parcela** | Individual | 30 puntos |
| **Colocación de señalética** | Individual | 25 puntos |
| **Riego de parcela** | Individual | 5 puntos |
| **Aplicación de abono orgánico** | Grupal | 20 puntos |
| **Limpieza integral del huerto** | Grupal | 30 puntos por inscrito |
| **Ritual ancestral de agradecimiento** | Grupal (opcional) | 20 puntos por inscrito |
| **Cosecha de cultivo maduro** | Individual | 35 puntos |
| **Secado y almacenamiento** | Individual o Grupal | 20 puntos |

---

## 6. Especificaciones Técnicas de Implementación (V2)

??? note "Detalle Técnico: Estructura de Carpetas del Proyecto V2"

    ```text
    Huertos.ec/
    ├── v2/
    │   ├── huertos-ecuador/          # Frontend V2 (React 19 + Vite)
    │   │   ├── public/               # Recursos estáticos y fondos de huertos
    │   │   ├── src/
    │   │   │   ├── assets/iconos/    # Iconos locales de respaldo
    │   │   │   ├── components/       # Modales, FiltrosPlantas, Parcela, PanelActividades, RankingGremios
    │   │   │   ├── data/             # Fases, filtros altitudinales, herramientas, parcelas
    │   │   │   ├── hooks/            # useHuerto, useGremio, useClima, useChecklist, useFiltrosPlantas...
    │   │   │   ├── pages/            # Login, Registro, SeleccionGremio, CrearGremio, Catalogo, Juego, Gremio
    │   │   │   └── services/         # Cliente HTTP del checklist
    │   │   └── test/                 # Suite de pruebas node:test en serie
    │   │
    │   ├── backend/                  # Backend V2 (Node.js 24 + Express 4)
    │   │   ├── database/
    │   │   │   ├── 01_esquema.sql    # Referencia legada (no ejecutar en BD compartida)
    │   │   │   ├── 02_datos_iniciales.sql / 03_plantas_ecuador.sql
    │   │   │   └── migrations/       # Migraciones incrementales 001–006 y 008–012
    │   │   ├── scripts/              # Ejecutores de migración, BD de prueba y carga a Storage
    │   │   ├── src/
    │   │   │   ├── config/           # Conexión pg Pool, sesiones y presencia
    │   │   │   ├── controllers/      # Controladores HTTP (auth, supabase)
    │   │   │   ├── data/             # Reglas agronómicas, cálculo lunar, checklist y recompensas
    │   │   │   ├── routes/           # Endpoints REST (/api/*)
    │   │   │   └── server.js         # Servidor Express y healthcheck
    │   │   └── test/                 # Pruebas unitarias y de integración PostgreSQL
    │   │
    │   └── docs/                     # Documentación V2 publicada con MkDocs Material
    └── (backend/, huertos-ecuador/, docs/)  # Código y docs V1 preservados (etiqueta v1.0)
    ```

??? note "Detalle Técnico: Rutas de la API REST en V2"

    | Módulo | Método | Ruta | Propósito |
    |---|---|---|---|
    | **Salud** | `GET` | `/api/health` | Verifica disponibilidad del servicio Express. |
    | **Autenticación** | `POST` | `/api/auth/registro` | Registra un jugador nuevo con rango inicial `Novato` y 0 puntos. |
    | | `POST` | `/api/auth/login` | Autentica credenciales y emite cookie de sesión (`huertos.sid`). |
    | | `POST` | `/api/auth/presence` | Actualiza marca de actividad en línea (`last_seen`). |
    | | `GET` | `/api/auth/presence-config` | Retorna intervalos configurados de presencia. |
    | | `POST` | `/api/auth/logout` | Invalida la sesión activa. |
    | **Gremios** | `GET` | `/api/gremios` | Lista comunidades ordenadas para ranking. |
    | | `GET` | `/api/gremios/configuracion` | Catálogos de configuración física del huerto. |
    | | `GET` | `/api/gremios/:id` | Detalle del gremio, integrantes y huerto asignado. |
    | | `POST` | `/api/gremios` | Crea un gremio con geolocalización y código de 6 dígitos. |
    | | `PATCH` | `/api/gremios/:id/perfil` | Permite a Oficiales y Maestros actualizar descripción y anuncios. |
    | | `POST` | `/api/gremios/unirse` | Incorpora al jugador mediante código de invitación o QR. |
    | | `POST` | `/api/gremios/:id/invitacion` | Genera o renueva código de invitación vigente. |
    | **Plantas** | `GET` | `/api/plantas` | Catálogo activo de especies nativas con altitudes. |
    | | `GET` | `/api/plantas/:id` | Ficha detallada de una planta. |
    | **Huertos y Recordatorios** | `GET` | `/api/huertos/:id` | Grilla de parcelas y estado de cultivos sembrados. |
    | | `POST` | `/api/huertos/:id/sembrar` | Registra siembra directa con idempotencia (`claveSolicitud`). |
    | | `POST` | `/api/huertos/:id/cosechar` | Registra cosecha de cultivo maduro. |
    | | `GET` | `/api/recordatorios/huerto/:huertoId` | Lista tareas y estado del huerto. |
    | | `GET` | `/api/recordatorios/huerto/:huertoId/panel` | Panel completo (zonas, cultivos, recordatorios, clima/luna). |
    | | `POST` | `/api/recordatorios/huerto/:huertoId/siembras` | Siembras y cálculo de recompensas en checklist. |
    | | `POST` | `/api/recordatorios/huerto/:huertoId/riegos` | Registro de riego (+5 puntos). |
    | | `POST` | `/api/recordatorios/huerto/:huertoId/tareas/:tareaId/completar` | Completa tarea y acredita puntos atómicamente. |
    | | `POST` | `/api/recordatorios/huerto/:huertoId/tareas/:tareaId/inscribirse` | Inscripción en actividades grupales. |
    | **Perfil** | `GET` | `/api/perfil/:id?` | Consulta información, puntos y rango del jugador autenticado. |
    | | `PUT` | `/api/perfil/:id/descripcion` | Actualiza descripción de habilidades del jugador. |
    | **Supervisión MSP (Track B)** | `GET/POST` | `/api/msp/*` *(en integración V2)* | Endpoints dedicados de solo lectura para gremios, registro de `revision_huerto` (`HU-012`) y revisión condicional de evidencias (`HU-015`). |

??? note "Detalle Técnico: Seguridad, Integridad y Calidad (ISO 25010)"

    - **Confidencialidad y Sesiones:** Contraseñas almacenadas con `bcrypt`, cookie `huertos.sid` con atributos `HttpOnly`, `SameSite=Lax` y `Secure` en producción (`trust proxy = 1` en `server.js`), y migración `012` (`sesion_usuario`) para persistencia sin depender de memoria volátil.
    - **Segregación de Roles y RLS:** Triggers en PostgreSQL impiden que un usuario pertenezca simultáneamente a `usuario_general` y `usuario_ministerio`. Todas las tablas nuevas de V2 tienen **Row Level Security (RLS)** habilitado sin exposición pública en Supabase.
    - **Integridad Transaccional y No Repudio:** La entrega de puntos, actualización de ranking e inserción en `auditoria_ministerio` se ejecutan bajo transacciones atómicas en PostgreSQL; `auditoria_ministerio` bloquea `UPDATE` y `DELETE` mediante trigger.

---

## Declaración de apoyo con IA (Issue #51)

Se utilizó **Antigravity** para contrastar el esquema base (`01_esquema.sql`), las migraciones de V2 (`001`–`006` y `008`–`012`) y las rutas en `v2/backend/src/routes/`, actualizar los diagramas PlantUML (`mer_conceptual.puml`, `arquitectura_capas.puml`, `despliegue.puml`) y redactar esta actualización de `v2/docs/arquitectura.md`. La verificación de alcance V2 y consistencia con los wireframes (`#50`) corresponde a `2005Kamt`.
