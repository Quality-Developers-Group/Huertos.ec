# Huertos.ec V2 · Guía del equipo

Huertos.ec es un juego web de huertos comunitarios del Ecuador. Esta guía explica cómo instalarlo, preparar la base de datos y publicar una versión.

¿Vas a evaluar la aplicación? Abre la [guía para testers](README_TESTERS.md). Incluye el recorrido con una cuenta de prueba y la instalación con un usuario de Supabase de solo lectura.

[Tecnologías](#tecnologías) · [Instalación local](#instalación-local) · [Migraciones](#migraciones) · [Pruebas](#pruebas) · [Preparar una evaluación](#preparar-una-evaluación) · [Despliegue](#despliegue) · [Actualizar una versión](#actualizar-una-versión)

## Tecnologías

Al abrir el catálogo, el navegador solicita `/api/plantas`. La API recibe la petición, consulta las plantas y sus tipos en PostgreSQL y devuelve una lista en formato JSON. React usa esa lista para mostrar las fichas. La conexión a la base queda en el servidor.

| Tecnología | Para qué se usa en V2 |
|---|---|
| React 19 y React Router 7 | React dibuja las pantallas y actualiza los cultivos y las fichas. React Router elige la pantalla según la URL, por ejemplo `/mapa`. |
| Vite 8 y pnpm 10 | pnpm instala las versiones fijadas en cada `pnpm-lock.yaml`. Vite sirve la web en desarrollo y genera la carpeta `dist` para publicarla. |
| Node.js 24 y Express 4 | Node.js ejecuta el servidor JavaScript. Express organiza las rutas de la API, valida el acceso y devuelve las respuestas. |
| PostgreSQL y Supabase | PostgreSQL guarda usuarios, gremios, cultivos y sesiones. Supabase aloja la base y ofrece el Session pooler para gestionar conexiones. El servidor consulta la base con el cliente `pg`. |
| Supabase Storage | Guarda imágenes e iconos del juego en el depósito `huertos-assets`. Los archivos públicos se cargan por URL. |
| Leaflet, React Leaflet y OpenStreetMap | OpenStreetMap aporta el mapa base. Leaflet permite moverlo y acercarlo. React Leaflet integra los pines con los datos de los gremios. |
| Open-Meteo y Astronomy Engine | Open-Meteo proporciona datos meteorológicos y de altitud. Astronomy Engine calcula las fases lunares que usa el juego para programar tareas. |
| Netlify y Render | Netlify publica la web y reenvía las peticiones de la API a Render, donde se ejecuta el servidor. |
| GitHub Actions, ESLint y SonarJS | GitHub Actions ejecuta las pruebas y compilaciones. ESLint revisa el código y el complemento SonarJS añade reglas de calidad al backend. |

Consulta las dependencias de la [interfaz](huertos-ecuador/package.json) y la [API](backend/package.json). Para instalar V2 basta con las herramientas de [Requisitos](#requisitos).

| Para trabajar en… | Abre la web en… | Quién recibe las solicitudes `/api` |
|---|---|---|
| Desarrollo local | `http://localhost:5173` | Vite las envía a la API local en el puerto 3001. Usa una base de desarrollo. |
| Sitio publicado | El enlace HTTPS de Netlify | Netlify las envía a Render. La API en Render se conecta a Supabase. |

Si solo vas a publicar una actualización, ve a [Actualizar una versión](#actualizar-una-versión). Conserva los servicios y usuarios que ya funcionan.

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

Solicita por un canal privado la conexión PostgreSQL de **desarrollo** con permisos para consultar y guardar partidas, gestionar sesiones y registrar eventos de auditoría. Para trabajar en local utiliza una base de V2 actualizada con datos de prueba. Si falta el esquema operativo, revisa [Migraciones](#migraciones) antes de arrancar.

En `v2/backend` duplica [.env.example](backend/.env.example) con el nombre exacto `.env`. Si ya existe, revisa su contenido sin sobrescribirlo. Activa la visualización de archivos ocultos y extensiones para evitar `.env.txt`.

Para hacer esa copia desde la raíz, elige el comando de tu terminal. Úsalo solo si `.env` todavía no existe.

| Terminal | Comando |
|---|---|
| PowerShell | `Copy-Item v2/backend/.env.example v2/backend/.env` |
| CMD | `copy v2\backend\.env.example v2\backend\.env` |
| macOS o Linux | `cp v2/backend/.env.example v2/backend/.env` |

Abre `v2/backend/.env`. La plantilla ilustra la conexión de un lector. **Sustituye todo el valor de `DATABASE_URL`** por la cadena de desarrollo, en una sola línea. Si te corresponde armarla, sigue el [formato del Session pooler](#cadena-de-conexión) con el rol y el proyecto de desarrollo. El frontend funciona sin archivo `.env`.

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

Espera el mensaje de la API en el puerto 3001 y deja esta terminal abierta. Abre [la ruta de salud](http://localhost:3001/api/health) y comprueba que aparece `"status":"ok"`. Abre después [el catálogo de la API](http://localhost:3001/api/plantas). En la base de prueba con plantas habilitadas debes ver una lista con datos. Si falla aquí, revisa la conexión y los permisos antes de iniciar Vite.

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
| 009–012 y 017–019 | `node scripts/migrate-msp.js` | Perfil (009), ficha y auditoría (010), evidencias (011), sesiones (012), altitud de la ficha (017), rol de auditoría (018) y registro de acciones críticas (019). No repitas los archivos del grupo por separado. |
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
SELECT accion, entidad, registrado_en FROM huertos.auditoria_acciones LIMIT 0;
SELECT catalogo_activo, catalogo_referencia, uso_medicinal FROM huertos.planta LIMIT 0;
```

Registra los pasos aplicados, la fecha, el entorno y el resultado. Si falla un paso, detente y revisa qué se confirmó antes de repetirlo. Restaura la conexión habitual de la aplicación al terminar y reinicia el servidor. No dejes credenciales de migración en el servicio.

## Pruebas

En desarrollo, `pnpm dev` en `v2/backend` reinicia la API cuando cambias código. El comando `pnpm dev:prueba` relaja las restricciones de fecha, hora y fase lunar del checklist. Úsalo solo con datos de prueba. Conserva el valor predeterminado `HARVEST_STATE_ID=6` salvo que la base tenga otro identificador para el estado cosechado.

Ejecuta `pnpm lint` y `pnpm test` en `v2/backend` y `v2/huertos-ecuador`. En `v2/huertos-ecuador` ejecuta también `pnpm build`. Para probar la compilación con la API local activa, usa `pnpm preview --port 4173 --strictPort` y repite las [comprobaciones locales](#verificar-el-entorno) sustituyendo 5173 por 4173.

Sin `CHECKLIST_TEST_DATABASE_URL` el backend omite pruebas de integración. Para reproducir CI, usa PostgreSQL 16 **local y desechable** con un usuario que pueda crear bases. No uses Supabase ni la base de desarrollo.

1. Desde el editor SQL de la instancia local, crea una base vacía con `CREATE DATABASE gr2_checklist_test;` si todavía no existe.
2. Ejecuta por separado `ALTER DATABASE gr2_checklist_test SET timezone TO 'UTC';`. Abre una conexión nueva a esa base y ejecuta `SHOW timezone;`. Debe decir `UTC`. Con otra zona, una misma fecha puede aparecer con `-05` en lugar de `+00` y fallar la prueba del checklist.
3. Desde `v2/backend` define la variable solo en la terminal de pruebas. Sustituye `USUARIO`, `CLAVE` y el puerto por los de tu instancia local.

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

Prepara la [cadena de conexión](#cadena-de-conexión) con el rol lector. Para evaluar la web, entrega la URL de Netlify y las cuentas de prueba. Nunca envíes el archivo `.env` del equipo, la conexión de Render ni claves de servicio.

## Despliegue

**[Abrir el juego en Netlify](https://huertos-ec.netlify.app/)** · [Estado de Render](https://huertos-ec.onrender.com/api/health) · [Catálogo a través de Netlify](https://huertos-ec.netlify.app/api/plantas)

La web se publica manualmente en Netlify. Render ejecuta la API desde GitHub. Supabase conserva la base y los archivos. Elige **Free** en cada servicio y revisa sus límites de uso antes de una evaluación. No hace falta comprar un dominio ni crear otra base en Render.

Para un entorno nuevo, sigue estos pasos en orden. Los enlaces de arriba son los del proyecto publicado. Si creas una copia de pruebas, usa su propia base, su propia API y su propio sitio en todos los pasos.

[1. Supabase](#1-preparar-supabase) · [2. Render](#2-publicar-la-api-en-render) · [3. Netlify](#3-publicar-la-web-en-netlify) · [4. Verificación](#4-verificar-el-despliegue) · [Problemas de despliegue](#si-falla-el-despliegue)

### 1. Preparar Supabase

1. Comprueba el proyecto, el respaldo y las [migraciones](#migraciones). La API necesita el esquema operativo `huertos` y la tabla `sesion_usuario` de la migración 012. Si actualizas desde una versión anterior a 013, coordina una ventana de mantenimiento. Activa la API que escribe el rol `Miembro` antes de aplicar 013 y reabrir el acceso.
2. En **SQL Editor**, como administrador, comprueba si ya existe la cuenta de la API.

```sql
SELECT rolname, rolcanlogin, rolbypassrls
FROM pg_roles WHERE rolname = 'huertos_backend';
```

Si aparece `huertos_backend` con `true` y `false`, respectivamente, conserva la cuenta y su contraseña. Si los valores son distintos, revisa el rol con el administrador. **Solo si la consulta no devuelve filas**, crea el rol en ese proyecto.

```sql
CREATE ROLE huertos_backend LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE
  NOREPLICATION NOBYPASSRLS CONNECTION LIMIT 10;
ALTER ROLE huertos_backend SET search_path TO huertos, public;
```

El rol nuevo todavía no tiene contraseña. El administrador puede asignarla con el cliente [psql](https://www.postgresql.org/docs/16/app-psql.html) de PostgreSQL 16. Copia el servidor y la referencia de **Connect → Session pooler**. Sustituye `HOST_POOLER` y `PROYECTO` en la siguiente línea y ejecútala en la terminal.

```sh
psql "host=HOST_POOLER port=5432 dbname=postgres user=postgres.PROYECTO sslmode=require" -W
```

Introduce la contraseña de base de datos de `postgres` cuando la pida. Dentro de psql escribe `\password huertos_backend`, introduce dos veces una contraseña única generada por tu gestor de contraseñas y sal con `\q`. Guarda esa contraseña para Render. Así evitas dejarla en el [historial SQL](https://supabase.com/kb/troubleshooting/provisioning-credentials-without-log-exposure). Solo el administrador necesita psql para este paso.

#### Permisos de la API

En la primera configuración y al actualizar desde la migración 018, completa primero las [migraciones](#migraciones) hasta la 019. Luego revisa y ejecuta [permisos_huertos_backend.sql](despliegue/permisos_huertos_backend.sql) completo en **SQL Editor** como propietario de las tablas. Este paso permite a la API registrar acciones críticas en `auditoria_acciones`. Si falta el permiso de inserción, también falla la operación que genera el registro, por ejemplo, crear un gremio.

El script exige que las tablas necesarias tengan activa la seguridad por fila (RLS). Concede las operaciones indicadas a `huertos_backend` sobre todas las filas de esas tablas. La API comprueba qué puede hacer cada jugador. El único permiso de borrado que concede es para sesiones. **Nunca entregues esta cuenta a testers.**

| Tablas configuradas | Lectura | Inserción | Actualización | Solo bloqueo | Borrado de sesiones |
|---|---|---|---|---|---|
| 33 | 31 | 21 | 13 | 4 | 1 |

Estos son los conteos de políticas esperados para esta versión. Si el script se detiene, revisa la tabla, la política o el rol indicados. Mantén RLS activo. El script no retira permisos previos de una cuenta reutilizada.

#### Cadena de conexión

En Supabase abre [Connect → Session pooler](https://supabase.com/docs/guides/database/connecting-to-postgres). Copia la dirección del proyecto. En el usuario sustituye solo `postgres` por el nombre del rol. Conserva el punto, el identificador del proyecto, el servidor, el puerto `5432` y la base `/postgres`.

```text
postgresql://huertos_backend.PROYECTO:CLAVE_CODIFICADA@HOST_POOLER:5432/postgres
```

Sustituye los tres marcadores en mayúsculas. Usa la clave de **ese rol**. [Codifica los caracteres especiales](https://www.postgresql.org/docs/16/libpq-connect.html#LIBPQ-CONNSTRING-URIS) de la contraseña una sola vez dentro de la URL. Por ejemplo, `a#b:c` se escribe `a%23b%3Ac`. Una cadena ya preparada se pega tal cual. Si se divulga una clave, cámbiala y actualiza los servicios que la usen.

### 2. Publicar la API en Render

En [Render](https://dashboard.render.com/) elige **New → Web Service** y conecta el [repositorio de GitHub](https://github.com/Quality-Developers-Group/Huertos.ec). Elige un nombre disponible y completa estos campos del [servicio web](https://render.com/docs/web-services).

| Campo | Valor |
|---|---|
| Branch | `main` |
| Root Directory | `v2/backend` |
| Language / Runtime | Node |
| Build Command | `npx --yes pnpm@10 install --frozen-lockfile` |
| Start Command | `node src/server.js` |
| Instance Type | Free |
| Health Check Path | `/api/health` |

En **Environment** añade cada variable por separado, sin comillas. Render asigna `PORT` automáticamente.

| Variable | Valor |
|---|---|
| `NODE_VERSION` | `24` |
| `NODE_ENV` | `production` |
| `DATABASE_URL` | Cadena completa del Session pooler para `huertos_backend`. |
| `DB_SCHEMA` | `huertos` |
| `SESSION_SECRET` | Secreto aleatorio propio del entorno. Genera uno con el comando de abajo y consérvalo entre reinicios. |
| `FRONTEND_URL` | `https://huertos-ec.netlify.app` para el sitio actual. Para uno nuevo, completa este campo al recibir su URL en el paso 3. |

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Ejecuta el comando en una terminal privada. Copia solo el resultado en `SESSION_SECRET`. La interfaz de V2 oculta las fotos. Deja fuera `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` salvo que pruebes la API de evidencias. En ese caso configura ambas solo en Render con el proyecto autorizado y usa imágenes de prueba. Sin almacenamiento configurado, la carga de evidencias devuelve 503. Cambiar `DATABASE_URL` no cambia las direcciones públicas de los iconos.

Pulsa **Deploy Web Service**. En **Logs** busca la conexión exitosa a PostgreSQL y el puerto de escucha. Copia la URL HTTPS que asignó Render. Abre en ella `/api/health` y después `/api/plantas`. Deben devolver `"status":"ok"` y una lista de plantas si el catálogo está cargado. Un 404 en `/` es normal. La pantalla de acceso se sirve en Netlify.

### 3. Publicar la web en Netlify

Usa el mismo commit que desplegó Render. Comprueba el identificador con `git rev-parse HEAD` desde la raíz. Abre [las reglas de Netlify](despliegue/_redirects) y verifica el destino de la primera línea. Para un entorno distinto, cambia en tu copia el dominio por el de su API antes de publicar. Conserva `/api/:splat` y el orden.

```text
/api/*  https://huertos-ec.onrender.com/api/:splat  200
/*  /index.html  200
```

La primera regla envía las solicitudes de la API a Render. La segunda permite recargar las rutas de React. Vite solo proporciona su propio proxy en desarrollo y en la vista previa local.

En una terminal desde la raíz, ejecuta las cuatro líneas. Repite la copia de `_redirects` después de **cada** compilación porque Vite vuelve a generar `dist`.

```sh
cd v2/huertos-ecuador
pnpm install --frozen-lockfile --prod=false
pnpm build
node -e "require('node:fs').copyFileSync('../despliegue/_redirects','dist/_redirects')"
```

1. Comprueba que `dist` contiene `index.html`, `_redirects` sin extensión, `favicon.svg`, `assets/` y `huertos/`. Esta carpeta ya está lista para subir. No necesitas crear otra carpeta ni renombrarla.
2. Inicia sesión en [Netlify Drop](https://app.netlify.com/drop) y arrastra **solo la carpeta `dist`**. No subas el repositorio ni el archivo `.env`. Este método no requiere variables de entorno en Netlify.
3. Copia la URL de producción. En **Render → Environment**, guarda ese origen HTTPS en `FRONTEND_URL`, sin ruta ni barra final. Pulsa **Save and deploy** y espera a que la API esté activa.
4. Comprueba el sitio con los pasos siguientes. Si necesitas acceso público y el sitio es privado, usa [Make public](https://docs.netlify.com/manage/security/secure-access-to-sites/project-visibility/) y repite las comprobaciones desde una ventana privada.

### 4. Verificar el despliegue

Prueba estas rutas **en el dominio de Netlify**. Los enlaces corresponden al sitio actual.

| Prueba | Resultado esperado |
|---|---|
| [Salud](https://huertos-ec.netlify.app/api/health) | JSON con `"status":"ok"`. Comprueba el reenvío y el servidor. |
| [Datos](https://huertos-ec.netlify.app/api/plantas?incluirReferencias=true) | Lista JSON con plantas y fichas de consulta. Comprueba la lectura de la base. |
| [Catálogo](https://huertos-ec.netlify.app/catalogo-plantas) | Al recargar la ruta se mantiene la página y puedes abrir una ficha. |
| [Inicio](https://huertos-ec.netlify.app/) | Entra con una cuenta de prueba, recarga, abre el mapa y cierra sesión. Sigue el [recorrido del tester](README_TESTERS.md#pruebas-desde-el-navegador). |

### Si falla el despliegue

En **Render → Logs** selecciona el intervalo de la prueba y busca `[PostgreSQL]` junto a la petición fallida. La vista de la compilación puede terminar antes de que llegue la petición.

| Síntoma | Acción |
|---|---|
| `28P01` al arrancar | Revisa la pareja usuario y contraseña en `DATABASE_URL`. El usuario lleva el formato `huertos_backend.PROYECTO`. |
| Salud correcta y catálogo con 503 | Prueba la misma ruta en Render. `42501` indica permisos insuficientes. Revisa los [permisos de la API](#permisos-de-la-api) sobre el esquema, `planta` y `tipo_planta`. Con `42P01`, comprueba `DB_SCHEMA` y las migraciones. |
| Catálogo vacío `[]` | Comprueba las plantas habilitadas y las políticas de lectura. Con RLS activo y sin una política aplicable, el rol puede ver cero filas. |
| Netlify devuelve HTML en `/api` o 404 al recargar una pantalla | Revisa el archivo `dist/_redirects`, su orden y el dominio de Render. Vuelve a subir la carpeta corregida. |
| Se pierde la sesión | Comprueba HTTPS, `FRONTEND_URL`, el secreto estable, la cookie `huertos.sid` y los permisos sobre `sesion_usuario`. Usa siempre la misma URL de Netlify. |
| La primera solicitud tarda o vence | [Render Free](https://render.com/docs/free) suspende la API tras 15 minutos sin tráfico. El arranque puede tardar cerca de un minuto y el [proxy de Netlify](https://docs.netlify.com/manage/routing/redirects/rewrites-proxies/) espera 26 segundos. Abre la ruta de salud de Render, espera el JSON y vuelve a probar el catálogo. |

### Actualizar una versión

1. Registra el commit y los despliegues actuales. Revisa si hay migraciones pendientes y haz las [pruebas](#pruebas). Si incorporas la 019, coordina una ventana de mantenimiento para aplicar la migración y los [permisos de la API](#permisos-de-la-api) antes de reabrir el acceso. Mantén una copia de la versión anterior.
2. Comprueba qué commit publicó Render desde `main`. Si el despliegue automático está desactivado, usa **Manual Deploy → Deploy latest commit**. Verifica las dos rutas de la API.
3. [Compila la web y copia las reglas](#3-publicar-la-web-en-netlify) con esa misma revisión. En el **proyecto existente** de Netlify, abre **Deploys** y arrastra el nuevo `dist` a la zona de [despliegue manual](https://docs.netlify.com/manage/projects/add-new-project/). Actualizar GitHub por sí solo no cambia esta web.
4. [Verifica el despliegue](#4-verificar-el-despliegue) y registra el resultado. Si algo falla, recupera las versiones compatibles de la web y la API. Revertir el código no revierte los datos. Coordina cualquier restauración con quien administra Supabase.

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
