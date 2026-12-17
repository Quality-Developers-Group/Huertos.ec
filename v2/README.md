# Huertos.ec V2 · Guía del equipo

Juego web de huertos comunitarios del Ecuador. La interfaz usa React y Vite. La API usa Node.js y Express. Los datos viven en PostgreSQL y las imágenes en Supabase Storage.

¿Vas a evaluar la aplicación? Abre la [guía para testers](README_TESTERS.md). Incluye el recorrido con una cuenta de prueba y la instalación con un usuario de Supabase de solo lectura.

[Instalación local](#instalación-local) · [Migraciones](#migraciones) · [Pruebas](#pruebas) · [Preparar una evaluación](#preparar-una-evaluación) · [Despliegue](#despliegue)

## Instalación local

### Requisitos

Usa una terminal con acceso a Internet. Para reproducir [Quality CI](../.github/workflows/ci.yml), usa Node 24 y pnpm 10. Instala el último parche de esas series.

| Herramienta | Versión para esta guía | Cómo comprobarla |
|---|---|---|
| [Node.js](https://nodejs.org/es/download) con npm incluido | 24.x desde 24.0.0 | `node --version` y `npm --version` |
| [pnpm](https://pnpm.io/installation) | 10.x desde 10.0.0 | `pnpm --version` |
| [Git](https://git-scm.com/downloads) para clonar el código | 2.0 o posterior. Opcional si descargas el ZIP | `git --version` |

Instala primero Node.js. Si falta pnpm o tienes otra versión, ejecuta `npm install --global pnpm@10` y vuelve a abrir la terminal. En Windows, si PowerShell bloquea `npm.ps1` o `pnpm.ps1`, usa `npm.cmd` y `pnpm.cmd` en los comandos o abre el Símbolo del sistema (CMD).

Usa un navegador actualizado. Con Supabase remoto no necesitas instalar PostgreSQL, Docker, la CLI de Supabase ni React por separado. Solo las pruebas de integración locales requieren una instancia de PostgreSQL 16 como la de CI.

Descarga el repositorio una vez, desde la carpeta donde quieras guardarlo.

```sh
git clone https://github.com/Quality-Developers-Group/Huertos.ec.git
cd Huertos.ec
```

Si usas el ZIP de **Code → Download ZIP**, extráelo y abre la carpeta que contiene `v2` y `mkdocs.yml`. Esta es la **raíz del repositorio**. Si ya tienes el código, empieza en esa raíz. Las carpetas `backend` y `huertos-ecuador` de la raíz pertenecen a V1. Trabaja siempre dentro de `v2`.

### Configuración de desarrollo

Solicita por un canal privado la conexión PostgreSQL de **desarrollo** con permisos para leer y escribir los datos del juego, las sesiones y la auditoría. Para trabajar en local utiliza una base de V2 actualizada con datos de prueba. Si falta el esquema operativo, revisa [Migraciones](#migraciones) antes de arrancar.

En `v2/backend` duplica [.env.example](backend/.env.example) con el nombre exacto `.env`. Si ya existe, revisa su contenido sin sobrescribirlo. Activa la visualización de archivos ocultos y extensiones para evitar `.env.txt`.

Para hacer esa copia desde la raíz, elige el comando de tu terminal. Úsalo solo si `.env` todavía no existe.

| Terminal | Comando |
|---|---|
| PowerShell | `Copy-Item v2/backend/.env.example v2/backend/.env` |
| CMD | `copy v2\backend\.env.example v2\backend\.env` |
| macOS o Linux | `cp v2/backend/.env.example v2/backend/.env` |

Abre `v2/backend/.env`. La plantilla ilustra la conexión de un lector. **Sustituye todo el valor de `DATABASE_URL`** por la cadena de desarrollo, en una sola línea.

| Variable | Valor local |
|---|---|
| `DATABASE_URL` | Cadena completa que empieza por `postgresql://`. |
| `DB_SCHEMA` | `huertos` |
| `PORT` y `FRONTEND_URL` | `3001` y `http://localhost:5173` |
| `NODE_ENV` | `development` |
| `SESSION_SECRET` | Vacío para sesiones locales que caducan al reiniciar. Para mantenerlas, usa un secreto estable propio del entorno y la migración 012. |
| `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` | Déjalas vacías salvo que necesites gestionar fotos en un proyecto de pruebas autorizado. Consulta [Despliegue](#despliegue). |

**Nunca compartas el archivo `.env`**, tampoco en capturas, incidencias o el repositorio. No pongas secretos en variables `VITE_*`. El servidor lee el archivo al arrancar. Reinícialo si lo cambias.

### Arranque

Abre **dos terminales en la raíz del repositorio**. Ejecuta cada línea en orden. Si una falla, detente y consulta [Problemas frecuentes](#problemas-frecuentes).

**Terminal 1 · API**

```sh
cd v2/backend
pnpm install --frozen-lockfile
pnpm start
```

Espera el mensaje de la API en el puerto 3001 y deja esta terminal abierta. Abre [localhost:3001/api/health](http://localhost:3001/api/health). Debes ver `"status":"ok"`. Esta respuesta confirma el arranque. Comprueba también la lectura de datos cuando arranque la interfaz.

**Terminal 2 · Interfaz**

```sh
cd v2/huertos-ecuador
pnpm install --frozen-lockfile
pnpm exec vite --port 5173 --strictPort
```

Deja abierta esta terminal también. El comando inicia el Vite instalado en el proyecto y evita que `pnpm dev` vuelva a instalar paquetes con `predev`. Vite envía las solicitudes `/api` a `http://localhost:3001`.

### Verificar el entorno

Usa una ventana privada para evitar datos de sesiones anteriores.

| Abre en el navegador | Resultado esperado |
|---|---|
| [Inicio](http://localhost:5173/) | Aparece la pantalla de acceso. Inicia sesión con una cuenta de prueba y recarga la página para confirmar que la sesión se mantiene. |
| [API a través de la interfaz](http://localhost:5173/api/health) | La respuesta también incluye `"status":"ok"`. |
| [Datos del catálogo](http://localhost:5173/api/plantas?incluirReferencias=true) | Aparece una lista en formato JSON. Con datos de evaluación debe incluir plantas. |
| [Catálogo de plantas](http://localhost:5173/catalogo-plantas) | Escribe un nombre de la lista en **Buscar planta**, pulsa **Ver Ficha** y verifica que coincida. Sin un huerto con ubicación, **Compatibles con mi huerto** queda desactivado. |

Para detener el entorno pulsa **Ctrl+C** en cada terminal. Para volver a iniciarlo repite los comandos de arranque. Puedes omitir ambas instalaciones si no cambiaron las dependencias.

## Problemas frecuentes

| Síntoma | Qué revisar |
|---|---|
| No se encuentra `package.json` o se inicia otra versión | Comprueba que la ruta termina en `v2/backend` o `v2/huertos-ecuador`. Empieza cada terminal en la raíz. |
| Falla `--frozen-lockfile` | Verifica Node 24 y pnpm 10. Comprueba que `package.json` y `pnpm-lock.yaml` pertenecen a la misma revisión. No borres el archivo de versiones. |
| `Falta DATABASE_URL` o la API usa otra base | Revisa el nombre y la ruta de `.env`. Una variable ya definida en la terminal tiene prioridad. Abre una terminal limpia y reinicia la API. |
| `28P01`, `ENOTFOUND` o tiempo de espera agotado | Revisa usuario y contraseña para el primer error. Para los otros, verifica servidor, red y puerto con el equipo. Confirma que el proyecto esté activo y la conexión sea la del pooler. |
| `EADDRINUSE` o puerto ocupado | Detén la instancia anterior si es tuya. Mantén 3001 y 5173. Cambiar solo `PORT` rompe la conexión con Vite. |
| La API responde en 3001 pero falla en 5173 | Comprueba las dos terminales y [vite.config.js](huertos-ecuador/vite.config.js). Abre la interfaz desde `localhost`. |
| Salud correcta pero catálogo vacío o con error 503 | Comprueba `/api/plantas?incluirReferencias=true`. `[]` es una lista vacía. Revisa los datos y las políticas de acceso. Si la API registra `42501` faltan permisos y con `42P01` falta una tabla o el esquema es incorrecto. |
| El mapa devuelve 401 | Inicia sesión con una cuenta de prueba. Verifica la cookie `huertos.sid` y los permisos de la API sobre `huertos.sesion_usuario`. |

## Migraciones

Solo para quien administra la base. **Arrancar la aplicación no ejecuta migraciones.** Si ya tienes una base de V2 actualizada, pasa a [Pruebas](#pruebas).

### Antes de cambiar datos

1. Pide al responsable del entorno el registro de migraciones aplicadas y una copia de pruebas sin datos personales. Si partes de cero, solicita una copia del esquema operativo `huertos` con sus catálogos y el número de la última migración incluida. Restaura primero esa copia en una base separada.
2. **No ejecutes `01_esquema.sql` en una base compartida.** Contiene `DROP` y tablas del modelo anterior. Los archivos `01`, `02` y `03` de `backend/database` no reconstruyen por sí solos el entorno de V2. La migración 001 necesita las tablas operativas previas.
3. Haz un respaldo y comprueba que puedes restaurarlo. Ensaya en la copia. En `v2/backend/.env` usa la conexión de migración autorizada, con `DB_SCHEMA=huertos`. El editor SQL y la terminal deben apuntar al mismo proyecto. Desde `v2/backend` comprueba el destino sin imprimir la contraseña.

```sh
node --input-type=module -e "import {pool} from './src/config/db.js'; console.log((await pool.query('SELECT current_database(), current_user, current_schema()')).rows); await pool.end()"
```

Verifica el usuario, el esquema `huertos` y el identificador del proyecto en la conexión. Varias bases pueden llamarse `postgres`. Si no sabes qué se aplicó o el esquema no coincide, detente y consulta al responsable.

### Orden de aplicación

Aplica **solo los pasos pendientes**, uno a la vez. Todos los comandos parten de `v2/backend`. Para los archivos SQL abre [database/migrations](backend/database/migrations), identifica el número entre guiones bajos y pega el archivo completo en el editor SQL del proyecto. Si el archivo ya contiene `BEGIN;` y `COMMIT;`, conserva ambos. Para los demás archivos manuales, añade `BEGIN;` al inicio y `COMMIT;` al final en la misma ejecución.

En las filas 002–003, 004, 005, 006 y MSP, ejecuta primero el comando **sin** `--apply`. Si el cambio está pendiente y el ensayo es correcto, añade `--apply` al final. Por ejemplo, para confirmar el grupo MSP ejecuta `node scripts/migrate-msp.js --apply`. Algunas revisiones ejecutan SQL y después revierten la transacción. Requieren permisos de migración incluso para simular.

| Paso | Acción | Resultado |
|---|---|---|
| Presencia y perfil | Si faltan columnas, ejecuta `pnpm db:migrate` y `node scripts/migrate-guild-profile.js`, respectivamente. **Ambos escriben inmediatamente**. | El primero solo agrega `usuario_general.last_seen`. El segundo prepara `gremio.descripcion` y `gremio.anuncios`. |
| 001 | Solo si la copia operativa es anterior al checklist, aplica `001_checklist_baseline` en una transacción. No la repitas en la base compartida. | Actividades, tareas y participantes. |
| 002–003 | `node scripts/checklist-migrations.js` | Solicitudes, zonas, ciclos y lotes. |
| 004 | `node scripts/migrate-activities.js` | Secciones y puntos. Comprueba que las diferencias de totales sean cero. |
| 005 | `node scripts/migrate-recurring-fertilizer.js` | Abono recurrente. |
| 006 | `node scripts/migrate-medicinal-catalog.js` | Catálogo activo, ciclos y cosechas. |
| 007 | Aplica `007_uso_medicinal` o la carga privada descrita debajo. | Campos de uso medicinal y fichas de consulta. |
| 008 | Aplica `008_rango_jugador`. | Rango calculado por puntos. |
| 009–012, 017 y 018 | `node scripts/migrate-msp.js` | Perfil (009), ficha y auditoría (010), evidencias (011), sesiones (012), altitud de la ficha (017) y rol de auditoría (018). No repitas los archivos del grupo por separado. |
| 013 | Con la API que ya guarda el rol `Miembro` al unirse, aplica `013_roles_gremio`. | Un fundador por gremio con miembros. Si el script detecta ambigüedad, confirma el fundador antes de corregir los registros y reintentar. |
| 014 | Aplica `014_saberes_ancestrales`. | Diez prácticas y su avance. |
| 015 | Aplica `015_ficha_medicinal_menta`. | Completa la ficha de Menta si falta la fuente. |
| 016 | Aplica `016_altitud_gremio`. | Altitud opcional del gremio, distinta de la altitud de la ficha MSP. |

**Carga privada de 007.** Si tienes el JSON autorizado, genera el archivo con `node scripts/generar-carga-msp.js "RUTA_JSON" "RUTA_SQL"`. Sustituye ambas rutas por archivos fuera del repositorio. Revisa y ejecuta el SQL generado completo. Ya incluye 007 y su transacción. Sin el JSON, el cambio de estructura por sí solo no importa las fichas.

**Altitud opcional.** Después de 016, `node scripts/completar-altitud-gremios.js` cuenta los pendientes. Añade `--apply` solo si corresponde consultar el proveedor de elevación y guardar los resultados.

### Comprueba el resultado

Ejecuta estas consultas en el editor SQL del entorno actualizado. Las dos tablas deben aparecer, el conteo debe dar 10 y las consultas con `LIMIT 0` deben terminar sin errores. Estas comprobaciones no sustituyen el registro de migraciones.

```sql
SELECT current_database(), current_user,
       to_regclass('huertos.sesion_usuario') AS sesiones,
       to_regclass('huertos.evidencia_huerto') AS evidencias,
       (SELECT count(*) FROM huertos.saber_ancestral) AS saberes;
SELECT rango, last_seen FROM huertos.usuario_general LIMIT 0;
SELECT descripcion, anuncios, altitud_msnm FROM huertos.gremio LIMIT 0;
SELECT altitud_msnm FROM huertos.revision_huerto LIMIT 0;
SELECT rol, cargo FROM huertos.auditoria_ministerio LIMIT 0;
SELECT catalogo_activo, catalogo_referencia, uso_medicinal FROM huertos.planta LIMIT 0;
```

Registra los pasos aplicados, la fecha, el entorno y el resultado. Si falla un paso, detente y revisa qué se confirmó antes de repetirlo. Restaura la conexión habitual de la aplicación al terminar y reinicia el servidor. No dejes credenciales de migración en el servicio.

## Pruebas

En desarrollo, `pnpm dev` en `v2/backend` reinicia la API cuando cambias código. El comando `pnpm dev:prueba` relaja las restricciones de fecha, hora y fase lunar del checklist. Úsalo solo con datos de prueba. Conserva el valor predeterminado `HARVEST_STATE_ID=6` salvo que la base tenga otro identificador para el estado cosechado.

Ejecuta `pnpm lint` y `pnpm test` en `v2/backend` y `v2/huertos-ecuador`. En `v2/huertos-ecuador` ejecuta también `pnpm build`. Para probar la compilación con la API local activa, usa `pnpm preview --port 4173 --strictPort` y repite las [comprobaciones locales](#verificar-el-entorno) sustituyendo 5173 por 4173.

Sin `CHECKLIST_TEST_DATABASE_URL` el backend omite pruebas de integración. Para reproducir CI, usa PostgreSQL 16 **local y desechable** en UTC, con un usuario que pueda crear bases. En el editor SQL de esa instancia local, ejecuta `CREATE DATABASE gr2_checklist_test;` con ese usuario si la base de prueba aún no existe. Debe estar vacía. No uses Supabase ni la base de desarrollo. Desde `v2/backend` define la variable solo en la terminal de pruebas. Sustituye `USUARIO`, `CLAVE` y el puerto por los de tu instancia local.

```powershell
# PowerShell
$env:CHECKLIST_TEST_DATABASE_URL = 'postgresql://USUARIO:CLAVE@127.0.0.1:5432/gr2_checklist_test'
pnpm test
```

```sh
# macOS o Linux
CHECKLIST_TEST_DATABASE_URL='postgresql://USUARIO:CLAVE@127.0.0.1:5432/gr2_checklist_test' pnpm test
```

Comprueba que el resumen indique cero fallos y cero pruebas omitidas. En Windows, [run-checklist-postgres.js](backend/scripts/run-checklist-postgres.js) es una alternativa para el archivo del checklist. Usa `POSTGRES_BIN` para indicar la carpeta `bin` de PostgreSQL si difiere de la ruta predeterminada de PostgreSQL 18.

Para validar el sitio de documentación usa Python 3.12 como en CI. Desde la raíz del repositorio, en un entorno virtual, ejecuta `python -m pip install mkdocs-material` y luego `mkdocs build`. El sitio usa `v2/docs`. Revisa también ambos README en la vista previa de Markdown.

### Qué se comprobó para el [issue #80](https://github.com/Quality-Developers-Group/Huertos.ec/issues/80)

En una copia limpia de `9584fac` con Node 24.24.0, pnpm 10.34.10 y PostgreSQL 16.16 local se probaron las migraciones 001 a 018 sobre tablas de prueba con datos ficticios. Pasaron 101 pruebas del backend, 13 del frontend, ambos controles de lint y la compilación. Con un lector sin permiso para guardar sesiones, el catálogo devolvió datos en desarrollo y en la vista previa. Al retirar el permiso de lectura de `tipo_planta`, el catálogo falló aunque la ruta de salud siguió respondiendo. Por eso se comprueban ambas rutas.

Esta prueba no valida las credenciales, las políticas ni los archivos del proyecto real de Supabase.

## Preparar una evaluación

Entrega la [guía para testers](README_TESTERS.md) y confirma qué recorrido debe seguir cada persona.

- **Catálogo local.** Comprueba que el lector puede conectarse a PostgreSQL, usar el esquema `huertos` y consultar `planta` y `tipo_planta` con las políticas vigentes. Verifica que no pueda escribir ni acceder a sesiones o datos personales. Prueba la consulta del catálogo con ese lector antes de enviar la cadena completa por un canal privado.
- **Juego y panel MSP.** Entrega la URL de una instancia aislada cuya API pueda escribir sesiones, presencia y auditoría. Proporciona cuentas de prueba según el perfil. Para comprobar el cambio de zona, prepara un gremio con un huerto de varias zonas. Para probar **Siguiente**, incluye dos gremios en el mismo punto.

Para preparar la cadena del lector, usa el servidor y el puerto de [Connect → Session pooler](https://supabase.com/docs/guides/database/connecting-to-postgres) y el nombre completo del usuario lector con el identificador del proyecto. [Codifica los caracteres especiales](https://www.postgresql.org/docs/16/libpq-connect.html#LIBPQ-CONNSTRING-URIS) de la contraseña una sola vez. Por ejemplo, `a#b:c` se escribe `a%23b%3Ac`. No envíes el archivo `.env` del equipo ni claves de servicio.

## Despliegue

Publica primero en un entorno de pruebas. Usa el mismo commit en ambos servicios. Configura la plataforma para usar Node 24 y pnpm 10. Las rutas de trabajo se indican desde la raíz del repositorio.

| Servicio | Directorio de trabajo | Instalación y compilación | Inicio o salida |
|---|---|---|---|
| API de Node.js | `v2/backend` | `pnpm install --frozen-lockfile` | `pnpm start`. Ruta de salud `/api/health`. |
| Sitio estático | `v2/huertos-ecuador` | `pnpm install --frozen-lockfile --prod=false` y después `pnpm build` | Publica el contenido de `dist`. Vite se necesita durante la compilación. |

1. **Prepara la base.** Revisa las [migraciones](#migraciones) pendientes y conserva el respaldo. Si actualizas desde una versión anterior a 013, coordina una ventana de mantenimiento. Prepara primero las columnas que necesita la API nueva, activa la versión que escribe `Miembro` y aplica 013 antes de reabrir el acceso.
2. **Configura la API** en las variables privadas de la plataforma. Usa `NODE_ENV=production`, `DB_SCHEMA=huertos` y una `DATABASE_URL` de aplicación autorizada para leer y escribir los datos del juego, las sesiones y la auditoría. Usa el `PORT` que asigne la plataforma o 3001 si no lo asigna. En `FRONTEND_URL` pon el origen público exacto, por ejemplo `https://juego.example.org`, sin ruta ni barra final.
3. **Define `SESSION_SECRET`** una sola vez por entorno. Genera el valor localmente con `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` y guárdalo en el administrador de secretos. Mantén el mismo valor entre reinicios. En producción el servidor exige este secreto y la tabla de sesiones de 012.
4. **Revisa el almacenamiento.** V2 oculta las fotos en el juego y en el panel MSP. Para evaluar la interfaz deja vacías las claves de Storage. Si el equipo prueba la API de evidencias, configura solo en el servidor `SUPABASE_URL` con la URL HTTPS del proyecto y `SUPABASE_SERVICE_ROLE_KEY` con la clave de servicio autorizada. Sin configurar el almacenamiento, la carga devuelve 503. Usa imágenes de prueba sin datos personales. Los iconos usan direcciones públicas del proyecto que no cambian al modificar `DATABASE_URL`.
5. **Publica la API y después el sitio con HTTPS.** El navegador pide rutas relativas. Configura en el servidor web las reglas de abajo, en ese orden. El proxy de Vite solo funciona en desarrollo y en la vista previa local.
6. **Valida antes de abrir al público.** Comprueba `/api/health` y `/api/plantas?incluirReferencias=true` en el dominio publicado. Recarga `/catalogo-plantas` directamente. Con una cuenta de prueba entra, recarga y confirma que la sesión continúa. Prueba el mapa y cierra sesión. Si falla, conserva los registros sin secretos y vuelve a la última versión compatible. Coordina con el responsable de datos cualquier restauración antes de sobrescribir cambios.

| Orden | Solicitud | Regla del servidor web |
|---|---|---|
| 1 | `/api/*` | Reenvía internamente al backend conservando `/api`, la consulta, el método, el cuerpo y las cookies. Por ejemplo, `/api/health` debe llegar a `/api/health` y devolver JSON. |
| 2 | Archivo existente | Sirve el archivo de `dist`. |
| 3 | Cualquier otra ruta de la aplicación | Sirve `/index.html` con estado 200, sin cambiar la URL. React resuelve la pantalla. |

La API espera un proxy de confianza y usa cookies seguras en producción. El proxy debe informar del protocolo HTTPS con `X-Forwarded-Proto`. Si el inicio de sesión se pierde, comprueba HTTPS, el envío de `huertos.sid` y el acceso a `sesion_usuario`. Si la API devuelve HTML, revisa el orden de las reglas.

## Contribuir a V2

El [plan de gestión V2](docs/gestion.md) de QualityDevelopersGroup detalla los roles, hitos y evidencias. Mantén el código en `v2/backend` y `v2/huertos-ecuador` y la documentación en `v2/docs` y las dos guías de `v2/`.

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

### Mapa nacional y visitas (HU-021)

Entra en `/mapa` desde **Mapa** en el juego o **Mapa nacional** en el panel MSP. Pulsa un pin o elige un gremio en el selector. Si varios comparten el punto, **Siguiente** recorre sus fichas. La tarjeta muestra coordenadas aproximadas y conserva la altitud sin registro cuando falta el dato.

| Consulta con sesión | Información disponible |
|---|---|
| `GET /api/mapa/gremios` | Coordenadas, nombre, altitud, puntos, total de miembros y cultivos activos. |
| `GET /api/mapa/gremios/:id/miembros` | Alias, rol, rango y estado de conexión de los miembros del gremio, ordenados por puntos. |
| `GET /api/mapa/gremios/:id/huertos` | Diseños, zonas, parcelas y cultivos de los huertos del gremio seleccionado. |

La ficha del mapa muestra únicamente **Miembros**. El botón lateral **Gremio** abre la misma ficha sobre el huerto visitado. Al cerrarla se conserva la zona actual. Las flechas permiten recorrer las zonas y **Regresar** vuelve al mapa. Si hay cultivos antiguos sin parcela, se pueden consultar desde **Sin parcela**.

La visita conserva el gremio activo y excluye anuncios internos, nombres civiles, códigos de invitación y herramientas del jugador. El servidor comprueba que el perfil MSP siga activo y registra sus consultas en la auditoría.

La vista reutiliza OpenStreetMap y los archivos públicos `iconos/ecuador.png` e `iconos/ubicacion.png` de `huertos-assets`. Consulta las [migraciones](#migraciones) antes de desplegar. Si fallan los mosaicos, los pines y el selector siguen operativos mientras se reintenta la carga.

### Saberes ancestrales (HU-019)

En el juego, abre **Recordatorios → Saberes ancestrales**. Cada miembro puede marcar o desmarcar una práctica y consultar el avance, el usuario y la fecha del último cambio. Las marcas son independientes de los puntos de las actividades del juego. El personal del MSP puede consultar el avance desde el detalle del gremio, después de aplicar las migraciones 009 y 010 de su perfil.

El checklist parte del JSON del MSP curado en [#49](https://github.com/Quality-Developers-Group/Huertos.ec/issues/49). En la app también se enlaza el [contraste de fuentes de región y altitud](https://github.com/Quality-Developers-Group/Huertos.ec/blob/main/v2/docs/fuentes_geografia_plantas_msp.md) para consultar los datos completados del catálogo.

### Altitud al sembrar (HU-018)

El juego muestra la cota en la información del huerto. Si el valor está fuera del rango registrado de una planta, la primera confirmación muestra las cotas y ofrece **Elegir otra planta** o **Sembrar de todas formas**. Los extremos cuentan como compatibles. Si la elevación está pendiente, la app vuelve a consultarla al abrir el huerto o al intentar sembrar. Una falla del proveedor permite continuar con la creación o la siembra. El dato procede del modelo Copernicus DEM GLO-90 a través de la API de elevación de Open-Meteo. [API de elevación](https://open-meteo.com/en/docs/elevation-api) · [Copernicus DEM](https://doi.org/10.5270/ESA-c5d3d65).

### Catálogo medicinal

La carga incorpora las ubicaciones contrastadas en el [documento de fuentes](docs/fuentes_geografia_plantas_msp.md). Completa región y altitud vacías en fichas de consulta que ya existan y conserva los datos de las plantas habilitadas para siembra.

`GET /api/plantas` devuelve las plantas disponibles para sembrar. El catálogo incluye las fichas de consulta con `GET /api/plantas?incluirReferencias=true`. Las fichas de consulta aparecen también en `GET /api/plantas/:id`. Ambas rutas usan el mismo contrato para [HU-016](https://github.com/Quality-Developers-Group/Huertos.ec/issues/84) y [HU-017](https://github.com/Quality-Developers-Group/Huertos.ec/issues/85).

- `usoMedicinal` contiene `precaucionesVerificadas`, `usos`, `indicaciones`, `partesUsadas`, `formasPreparacion`, `contraindicaciones`, `cualidadAndina`, `fuente` y `aviso`. Los campos de lista sin datos respaldados devuelven `[]`. Una planta sin fuente medicinal devuelve `usoMedicinal: null`. La proyección pública usa categorías de preparación y conserva el texto de la receta y su dosificación en la carga privada.
- `altitudMinima` y `altitudMaxima` son números en metros sobre el nivel del mar. Un valor desconocido se devuelve como `null`.

### Imágenes en Supabase Storage

Solo para responsables de Storage. Desde `v2/backend`, confirma el destino y los permisos antes de subir recursos a `huertos-assets`.

| Comando | Qué sube |
|---|---|
| `node scripts/upload-storage.js` | `backend/storage/plantas` → `huertos-assets/plantas` |
| `node scripts/upload-iconos.js` | `huertos-ecuador/src/assets/iconos` → `huertos-assets/iconos` |

## API

Estas son las rutas principales del juego. Consulta las [rutas del servidor](backend/src/routes) para ver también las de supervisión y evidencias.

| Ruta | Métodos |
|---|---|
| `/api/health` | `GET` |
| `/api/auth` | `POST /login`, `POST /registro`, `POST /logout`, `POST /presence`, `GET /presence-config` |
| `/api/gremios` | `GET /`, `GET /configuracion`, `GET /:id`, `PATCH /:id/perfil`, `POST /`, `POST /unirse`, `POST /:id/invitacion` |
| `/api/huertos` | `GET /:id`, `POST /:id/sembrar`, `POST /:id/cosechar` |
| `/api/plantas` | `GET /`, `GET /:id` |
| `/api/perfil` | `GET /:id?`, `PUT /:id/descripcion` |
| `/api/recordatorios/huerto/:huertoId` | `GET /`, `GET /panel`, `POST /sincronizar`, `POST /zonas`, `POST /ciclos`, `PUT /cultivos/configuracion`, `POST /cultivos/finalizar`, `POST /programar`, `POST /siembras`, `POST /secados`, `POST /riegos`, `POST /tareas/:tareaId/completar`, `POST /tareas/:tareaId/inscribirse` |
