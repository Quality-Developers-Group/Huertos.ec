# Huertos.ec

Juego web para gestionar huertos comunitarios en Ecuador. Los jugadores se agrupan en gremios, siembran plantas en las parcelas de su huerto, siguen sus fases de crecimiento, completan actividades (riego, abono, cosecha, secado) y suman puntos para el ranking.

La gestión de V2 corresponde a **QualityDevelopersGroup**. El [plan de gestión V2](docs/gestion.md) reúne roles, hitos, criterios de cierre, evidencias y pendientes para el video y el informe final.

## Tecnologías

| Parte | Tecnología |
|---|---|
| Frontend | React 19, Vite, React Router, Leaflet |
| Backend | Node.js, Express 4, `express-session` |
| Base de datos | PostgreSQL en Supabase (esquema `huertos`) |
| Imágenes de plantas e iconos | Supabase Storage (bucket `huertos-assets`) |

El backend siempre trabaja contra PostgreSQL: si no puede conectarse a la base, no arranca.

## Estructura

```text
v2/
├── README.md
├── backend/
│   ├── .env.example          Variables de entorno de ejemplo
│   ├── database/             SQL: esquema, datos iniciales y plantas
│   │   └── migrations/       Migraciones del checklist de actividades (001–006)
│   ├── scripts/              Ejecutores de migraciones, carga de imágenes a Supabase y utilidades
│   ├── src/
│   │   ├── config/           Conexión a la base, sesiones y presencia
│   │   ├── controllers/      Controladores HTTP
│   │   ├── data/             Reglas de negocio y consultas
│   │   ├── routes/           Rutas de la API
│   │   └── server.js         Punto de entrada
│   ├── storage/plantas/      Imágenes originales de las plantas (se suben a Supabase Storage)
│   └── test/                 Pruebas con node:test
└── huertos-ecuador/          Frontend
    ├── public/huertos/       Fondos de cada tipo de huerto
    ├── src/
    │   ├── assets/iconos/    Iconos del juego
    │   ├── components/       Componentes (uno por carpeta, con su CSS module)
    │   ├── data/             Configuración del mapeo de parcelas, fases e iconos
    │   ├── hooks/            Hooks de datos (huerto, perfil, clima, checklist…)
    │   ├── pages/            Páginas y su CSS en pages/css
    │   └── services/         Llamadas a la API del checklist
    └── test/                 Pruebas con node:test
```

## Requisitos

- Node.js 24 para reproducir el entorno de CI.
- pnpm (`npm install -g pnpm`).
- Acceso a la base PostgreSQL del proyecto (cadena de conexión de Supabase).

## Configuración

Crea `backend/.env` a partir de `backend/.env.example`:

| Variable | Obligatoria | Uso |
|---|---|---|
| `DATABASE_URL` | Sí | Cadena de conexión de PostgreSQL / Supabase |
| `PORT` | No | Puerto del backend (por defecto `3001`) |
| `DB_SCHEMA` | No | Esquema de la base (por defecto `huertos`) |
| `SESSION_SECRET` | En producción | Firma de la cookie de sesión |
| `FRONTEND_URL` | En producción | Origen permitido por CORS (por defecto `http://localhost:5173`) |
| `HARVEST_STATE_ID` | No | ID del estado "cosechado" (por defecto `6`) |
| `SUPABASE_SERVICE_ROLE_KEY` | Solo para los scripts de carga de imágenes | Acceso a Supabase Storage (`SUPABASE_URL` es opcional: se deduce de `DATABASE_URL`) |

`backend/.env` no se sube al repositorio.

## Ejecutar en local

Necesitas dos terminales.

```bash
# Terminal 1: backend en http://localhost:3001
cd backend
pnpm install
pnpm dev
```

```bash
# Terminal 2: frontend en http://localhost:5173
cd huertos-ecuador
pnpm install
pnpm dev
```

Vite redirige `/api/*` al backend, así que en desarrollo no hay problemas de CORS. Para comprobar el backend abre `http://localhost:3001/api/health`.

`pnpm dev:prueba` (en `backend`) arranca el backend sin las restricciones de fechas, hora y fase lunar del checklist, para probar actividades a mano. No funciona con `NODE_ENV=production`.

## Mapa nacional y visitas (HU-021)

Entra en `/mapa` desde **Mapa** en el juego o **Mapa nacional** en el panel MSP. Pulsa un pin o elige un gremio en el selector. Si varios comparten el punto, **Siguiente** recorre sus fichas. La tarjeta muestra coordenadas aproximadas y conserva la altitud sin registro cuando falta el dato.

| Consulta con sesión | Información disponible |
|---|---|
| `GET /api/mapa/gremios` | Coordenadas, nombre, altitud, puntos, total de miembros y cultivos activos. |
| `GET /api/mapa/gremios/:id/miembros` | Alias, rol, rango y estado de conexión de los miembros del gremio, ordenados por puntos. |
| `GET /api/mapa/gremios/:id/huertos` | Diseños, zonas, parcelas y cultivos de los huertos del gremio seleccionado. |

La ficha del mapa muestra únicamente **Miembros**. El botón lateral **Gremio** abre la misma ficha sobre el huerto visitado. Al cerrarla se conserva la zona actual. Las flechas permiten recorrer las zonas y **Regresar** vuelve al mapa. Si hay cultivos antiguos sin parcela, se pueden consultar desde **Sin parcela**.

La visita conserva el gremio activo y excluye anuncios internos, nombres civiles, códigos de invitación y herramientas del jugador. El servidor comprueba que el perfil MSP siga activo y registra sus consultas en la auditoría.

La vista reutiliza OpenStreetMap y los archivos públicos `iconos/ecuador.png` e `iconos/ubicacion.png` de `huertos-assets`. Requiere las migraciones existentes hasta la 016. Si fallan los mosaicos, los pines y el selector siguen operativos mientras se reintenta la carga.

## Base de datos

### Archivos SQL

| Archivo | Contenido |
|---|---|
| `backend/database/01_esquema.sql` | Modelo completo de referencia. Contiene `DROP`: **no ejecutarlo en la base compartida**. |
| `backend/database/02_datos_iniciales.sql` | Datos de catálogo iniciales |
| `backend/database/03_plantas_ecuador.sql` | Plantas andinas con sus seis fases e imágenes |
| `backend/database/migrations/*.sql` | Migraciones del checklist y del catálogo, en orden numérico |

### Migraciones

Se ejecutan desde `backend`. Los scripts con `--apply` trabajan en una transacción; sin `--apply` solo revisan o simulan.

| Comando | Qué hace |
|---|---|
| `pnpm db:migrate` | Agrega `usuario_general.last_seen` (presencia) si falta |
| `node scripts/migrate-guild-profile.js` | Agrega `descripcion` y `anuncios` a `gremio` |
| `node scripts/checklist-migrations.js [--apply]` | Migraciones 002 y 003 |
| `node scripts/migrate-activities.js [--apply]` | Migración 004: secciones, puntos y ranking |
| `node scripts/migrate-recurring-fertilizer.js [--apply]` | Migración 005: abono recurrente |
| `node scripts/migrate-medicinal-catalog.js [--apply]` | Migración 006: catálogo medicinal |

### Saberes ancestrales (HU-019)

Ejecuta [la migración 014](backend/database/migrations/20261212_014_saberes_ancestrales.sql) en el SQL Editor de Supabase antes de desplegar el backend. Crea el catálogo de diez prácticas y el registro de cumplimiento por huerto. La migración se puede volver a ejecutar y conserva el progreso.

En el juego, abre **Recordatorios → Saberes ancestrales**. Cada miembro puede marcar o desmarcar una práctica y consultar el avance, el usuario y la fecha del último cambio. Las marcas son independientes de los puntos de las actividades del juego. El personal del MSP puede consultar el avance desde el detalle del gremio, después de aplicar las migraciones 009 y 010 de su perfil.

El checklist parte del JSON del MSP curado en [#49](https://github.com/Quality-Developers-Group/Huertos.ec/issues/49). En la app también se enlaza el [contraste de fuentes de región y altitud](https://github.com/Quality-Developers-Group/Huertos.ec/blob/main/v2/docs/fuentes_geografia_plantas_msp.md) para consultar los datos completados del catálogo.

La migración 001 (`checklist_baseline`) ya está aplicada en la base compartida: no volver a ejecutarla allí. En la base compartida ya están aplicadas de la 001 a la 006.

Aplica `backend/database/migrations/20261209_008_rango_jugador.sql` en la base de V2 antes de desplegar el backend que consulta el rango. El rango del jugador se calcula en PostgreSQL a partir de sus puntos y se actualiza con cada recompensa.

La migración `backend/database/migrations/20261212_013_roles_gremio.sql` separa la membresía del rango. El creador es **Fundador** y quienes ingresan por invitación son **Miembro**. Los miembros con rango **Oficial** o **Maestro** pueden editar la descripción y los anuncios de su gremio. Despliega el backend que guarda **Miembro** al unirse antes de aplicar la restricción SQL. Si la migración indica que un gremio tiene un fundador ambiguo o ausente, confirma el creador y corrige el registro de membresía antes de repetirla.
La migración `007` agrega `uso_medicinal` y `catalogo_referencia` a `huertos.planta`. Desde `v2/backend`, genera la carga privada con `node scripts/generar-carga-msp.js <ruta-al-json> <ruta-al-sql>` y ejecuta el SQL completo en Supabase. El archivo generado incluye la migración y la carga en una transacción. Conserva el JSON y el SQL generado fuera del repositorio.

### Altitud al sembrar (HU-018)

Ejecuta [la migración 016](backend/database/migrations/20261212_016_altitud_gremio.sql) en el SQL Editor de Supabase antes de desplegar el backend. Agrega `huertos.gremio.altitud_msnm` como dato opcional y reutiliza las cotas de `huertos.planta` cargadas en el #52. Desde `v2/backend`, `node scripts/completar-altitud-gremios.js` cuenta los gremios pendientes y `node scripts/completar-altitud-gremios.js --apply` completa los que tienen coordenadas válidas.

El juego muestra la cota en la información del huerto. Si el valor está fuera del rango registrado de una planta, la primera confirmación muestra las cotas y ofrece **Elegir otra planta** o **Sembrar de todas formas**. Los extremos cuentan como compatibles. Si la elevación está pendiente, la app vuelve a consultarla al abrir el huerto o al intentar sembrar. Una falla del proveedor permite continuar con la creación o la siembra. El dato procede del modelo Copernicus DEM GLO-90 a través de la API de elevación de Open-Meteo. [API de elevación](https://open-meteo.com/en/docs/elevation-api) · [Copernicus DEM](https://doi.org/10.5270/ESA-c5d3d65).

La carga incorpora las ubicaciones contrastadas en el [documento de fuentes](docs/fuentes_geografia_plantas_msp.md). Completa región y altitud vacías en fichas de consulta que ya existan y conserva los datos de las plantas habilitadas para siembra.

`GET /api/plantas` devuelve las plantas disponibles para sembrar. El catálogo incluye las fichas de consulta con `GET /api/plantas?incluirReferencias=true`. Las fichas de consulta aparecen también en `GET /api/plantas/:id`. Ambas rutas usan el mismo contrato para [HU-016](https://github.com/Quality-Developers-Group/Huertos.ec/issues/84) y [HU-017](https://github.com/Quality-Developers-Group/Huertos.ec/issues/85).

- `usoMedicinal` contiene `usos`, `indicaciones`, `partesUsadas`, `formasPreparacion`, `contraindicaciones`, `cualidadAndina`, `fuente` y `aviso`. Los campos de lista sin datos respaldados devuelven `[]`. Una planta sin fuente medicinal devuelve `usoMedicinal: null`. La proyección pública usa categorías de preparación y conserva el texto de la receta y su dosificación en la carga privada.
- `altitudMinima` y `altitudMaxima` son números en metros sobre el nivel del mar. Un valor desconocido se devuelve como `null`.

Aplica `backend/database/migrations/20261209_008_rango_jugador.sql` en la base de V2 antes de desplegar el backend que consulta el rango. La migración calcula el rango de los jugadores existentes a partir de sus puntos y lo mantiene actualizado con cada recompensa. El rol de cada miembro sigue determinando sus permisos en el gremio.

### Imágenes en Supabase Storage

| Comando | Qué sube |
|---|---|
| `node scripts/upload-storage.js` | `backend/storage/plantas` → `huertos-assets/plantas` |
| `node scripts/upload-iconos.js` | `huertos-ecuador/src/assets/iconos` → `huertos-assets/iconos` |

## Pruebas

```bash
cd backend && pnpm test
cd huertos-ecuador && pnpm test
```

Las pruebas de `backend/test/checklist.postgres.test.js` se omiten salvo que `CHECKLIST_TEST_DATABASE_URL` apunte a una base local `gr2_checklist_test`. `node scripts/run-checklist-postgres.js` crea esa base temporal en el puerto 55439, ejecuta esas pruebas y la detiene; requiere PostgreSQL 18 instalado (la ruta de los binarios se cambia con `POSTGRES_BIN`). No usa `DATABASE_URL` ni escribe en Supabase.

Para ejecutar los controles del frontend, usa `pnpm test`, `pnpm lint` y `pnpm build` desde `huertos-ecuador/`. Para la documentación, instala `mkdocs-material` y ejecuta `mkdocs build` desde la raíz del repositorio (un nivel por encima de v2/). El workflow `Quality CI` ejecuta esos controles en cada PR hacia `main` y usa PostgreSQL temporal para las pruebas de integración del backend.

## Contribuir a V2

Todos los cambios de código de esta iteración se realizan en `v2/backend/` o `v2/huertos-ecuador/` desde la raíz del repositorio. Los documentos se actualizan en `v2/docs/`. Las rutas de los comandos de esta guía parten de la carpeta `v2/`. Para un despliegue V2, configurar Root Directory como `v2/backend` y `v2/huertos-ecuador`, respectivamente; no cambiar un despliegue existente hasta validar la nueva versión.

1. Crear o tomar un Issue con responsable, milestone, etiquetas y criterios de aceptación.
2. Crear una rama para ese Issue y usar commits con prefijos `feat:`, `fix:`, `refactor:`, `test:` o `docs:`.
3. Abrir el PR contra `main` con `Closes #N`, resultados de verificación y documentación actualizada.
4. Obtener una aprobación de otro integrante, CI en verde y validación de QA antes de cerrar el trabajo.

## Funcionamiento

### Huerto y parcelas

- Cada tipo de huerto (surcos, camadas, botellas, macetas…) tiene un fondo con sus parcelas dibujadas (`huertos-ecuador/src/data/parcelasHuerto.js`) y un área por parcela (`backend/src/data/parcelas.js`; los dos archivos deben coincidir).
- El área total del gremio se reparte en parcelas. Cuando hay más parcelas de las que caben en un fondo, se habilitan zonas adicionales. Ejemplo con surcos (100 m² por parcela, 6 por fondo): 100 m² habilitan 1 parcela; 800 m² habilitan la zona 1 completa y 2 parcelas en la zona 2.
- Una botella admite una planta; en el resto de tipos la cantidad depende del área de la parcela.
- Las plantas avanzan de fase según los días de `ciclo_cultivo`. En el terreno llegan hasta la fase 4; la fase 5 aparece en la animación de cosecha. Solo se puede cosechar en la fase 4.

La altitud del terreno usada por «Compatibles con mi huerto» procede del [modelo de elevación Copernicus DEM GLO-90](https://doi.org/10.5270/ESA-c5d3d65), consultado mediante la [API de elevación de Open-Meteo](https://open-meteo.com/en/docs/elevation-api).

### Actividades, puntos y ranking

El checklist (`/api/recordatorios/huerto/:huertoId/...`) genera las tareas de cada cultivo (siembra, riego, abono, señalética, cosecha, secado y rituales) según la fecha local del huerto, la fase lunar y el clima de Open-Meteo. Al completar una tarea se otorgan puntos mediante triggers de la base y se actualiza el ranking de gremios.

### Presencia de los miembros

Cada usuario guarda su última actividad en `usuario_general.last_seen`. Los intervalos se configuran en `backend/src/config/presence.js`:

- `PRESENCE_UPDATE_MINUTES`: intervalo mínimo entre escrituras.
- `PRESENCE_ONLINE_MINUTES`: tiempo durante el que un usuario se muestra en línea. Debe ser mayor que el anterior.

Después de cambiarlos, reinicia el backend y recarga el navegador.

## API

| Ruta | Métodos |
|---|---|
| `/api/health` | `GET` |
| `/api/auth` | `POST /login`, `POST /registro`, `POST /logout`, `POST /presence`, `GET /presence-config` |
| `/api/gremios` | `GET /`, `GET /configuracion`, `GET /:id`, `PATCH /:id/perfil`, `POST /`, `POST /unirse`, `POST /:id/invitacion` |
| `/api/huertos` | `GET /:id`, `POST /:id/sembrar`, `POST /:id/cosechar` |
| `/api/plantas` | `GET /`, `GET /:id` |
| `/api/perfil` | `GET /:id?`, `PUT /:id/descripcion` |
| `/api/recordatorios/huerto/:huertoId` | `GET /`, `GET /panel`, `POST /sincronizar`, `POST /zonas`, `POST /ciclos`, `PUT /cultivos/configuracion`, `POST /cultivos/finalizar`, `POST /programar`, `POST /siembras`, `POST /secados`, `POST /riegos`, `POST /tareas/:tareaId/completar`, `POST /tareas/:tareaId/inscribirse` |
