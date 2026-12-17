# Huertos.ec V2 · Guía para testers

**[Abrir Huertos.ec en Netlify](https://huertos-ec.netlify.app/)**. Para probar la web publicada, solo necesitas Internet, un navegador actualizado y la cuenta de prueba que te entregue el equipo. Si te asignaron otra dirección de evaluación, usa esa dirección durante todo el recorrido.

| Acceso recibido | Qué puedes probar | Por dónde empezar |
|---|---|---|
| Una cuenta de jugador o del Ministerio de Salud Pública (MSP) | Inicio de sesión, mapa y funciones de tu perfil | [Pruebas desde el navegador](#pruebas-desde-el-navegador). No necesitas instalar nada ni configurar `.env`. |
| Una cadena de Supabase que empieza por `postgresql://` | Arranque local, búsqueda de plantas y consulta de fichas | [Instalación local](#instalacion-local). Sigue los pasos 1 a 4. |

**La contraseña de Supabase va únicamente en el archivo local `.env`.** El formulario del juego requiere una cuenta de la aplicación. Iniciar sesión guarda datos en la base, incluso si solo quieres mirar el mapa. Si solo recibiste acceso de lectura y debes evaluar el juego completo, solicita al equipo una URL de pruebas y una cuenta del perfil correspondiente.

## Qué tecnologías intervienen en la prueba

| Qué estás probando | Cómo funciona |
|---|---|
| Abrir el juego | Netlify entrega la web al navegador. React muestra las pantallas y actualiza lo que ves al elegir un gremio. |
| Entrar con tu cuenta | Render aloja el servidor. Node.js lo ejecuta y Express recibe las solicitudes del juego, como el inicio de sesión. |
| Consultar un huerto | El servidor busca los datos en PostgreSQL, la base de datos alojada en Supabase. Las imágenes del juego se cargan desde Supabase Storage. |
| Explorar el mapa | OpenStreetMap aporta el mapa y Leaflet permite acercarlo y seleccionar los pines de los gremios. |

Estas tecnologías ya están disponibles en el sitio publicado. Para la instalación local, **pnpm** descarga las dependencias y **Vite** inicia la web en tu equipo. Los pasos de instalación indican cuándo usar cada uno.

## Pruebas desde el navegador

1. Abre el [juego](https://huertos-ec.netlify.app/) en una ventana privada. Inicia sesión con la cuenta asignada y recarga la página. Comprueba que la sesión sigue abierta. Si la primera entrada tarda, consulta [Acceso al sitio publicado](#acceso-al-sitio-publicado).
2. Si eres **jugador**, usa una cuenta con gremio y huerto. En el juego pulsa **Mapa**. Si eres **supervisor del MSP**, abre **Mapa nacional** desde el panel.
3. Selecciona un pin. Si hay varios gremios en el mismo punto, pulsa **Siguiente** y comprueba que cambian el contador y el nombre. Elige un gremio que tenga huerto y pulsa **Ver gremio**. Debes ver únicamente la pestaña **Miembros** del gremio elegido.
4. Desde la ficha pulsa **Ver huerto**. Si hay varias zonas, cambia de zona. Abre **Gremio** y cierra la ficha. Debes seguir en la misma zona y no deben aparecer herramientas para modificar el huerto visitado.
5. Pulsa **Regresar** para volver al mapa. Al terminar, cierra la sesión.

Si tu evaluación se limita a la web, puedes terminar aquí. Si encontraste un problema, [registra el fallo](#como-reportar-un-fallo).

### Acceso al sitio publicado

Tras un periodo sin uso, el servidor puede tardar cerca de un minuto en responder. Para comprobar el sitio de esta guía, sigue estos pasos.

1. Abre el [estado del servicio](https://huertos-ec.netlify.app/api/health). Si la primera solicitud vence, espera un minuto y vuelve a abrirla. Busca `"status":"ok"`.
2. Abre los [datos del catálogo](https://huertos-ec.netlify.app/api/plantas). Debes ver una lista de plantas. Si ves `[]`, un error o la pantalla de inicio, indica al equipo qué apareció en ambos enlaces.
3. Vuelve a [Huertos.ec](https://huertos-ec.netlify.app/). Si aparece una pantalla de acceso de Netlify, pide al equipo que confirme la visibilidad del sitio. El usuario del juego se introduce únicamente en la pantalla de Huertos.ec.

## Instalación local

Sigue esta sección solo si te pidieron ejecutar V2 en tu equipo. El acceso de lectura permite consultar el catálogo. Para probar el inicio de sesión o visitar gremios, usa la web publicada con una cuenta de prueba.

### 1. Prepara tu equipo

Necesitas conexión a Internet y un navegador actualizado. Usa el último parche disponible de las versiones indicadas.

| Herramienta | Versión para esta guía | Cómo comprobarla |
|---|---|---|
| [Node.js](https://nodejs.org/es/download) con npm incluido | 24.x desde 24.0.0 | `node --version` y `npm --version` |
| [pnpm](https://pnpm.io/installation) | 10.x desde 10.0.0 | `pnpm --version` |
| [Git](https://git-scm.com/downloads) para clonar el código | 2.0 o posterior. Opcional si descargas el ZIP | `git --version` |

Instala primero Node.js. Si falta pnpm o tienes otra versión, ejecuta `npm install --global pnpm@10` y vuelve a abrir la terminal. En Windows, si PowerShell bloquea `npm.ps1` o `pnpm.ps1`, usa `npm.cmd` y `pnpm.cmd` en los comandos o abre el Símbolo del sistema (CMD).

Con la conexión de Supabase no necesitas instalar PostgreSQL, Docker, la CLI de Supabase ni React por separado.

Descarga el repositorio una vez, desde la carpeta donde quieras guardarlo.

```sh
git clone https://github.com/Quality-Developers-Group/Huertos.ec.git
cd Huertos.ec
```

Si usas el ZIP de **Code → Download ZIP**, extráelo y abre la carpeta que contiene `v2` y `mkdocs.yml`. Esta es la **raíz del repositorio**. Si ya tienes el código, empieza en esa raíz. Las carpetas `backend` y `huertos-ecuador` de la raíz pertenecen a V1. Trabaja siempre dentro de `v2`.

### 2. Configura la conexión de solo lectura

Pide al equipo la **cadena de conexión PostgreSQL completa** del usuario de lectura por un canal privado. Debe comenzar con `postgresql://`. Una invitación al panel de Supabase, la URL `https://…supabase.co` o una clave de API no sirven para `DATABASE_URL`.

En `v2/backend` duplica [v2/backend/.env.example](https://github.com/Quality-Developers-Group/Huertos.ec/blob/main/v2/backend/.env.example) con el nombre exacto `.env`. Si ya existe, revisa su contenido sin sobrescribirlo. Activa la visualización de archivos ocultos y extensiones para evitar `.env.txt`.

Para hacer esa copia desde la raíz, elige el comando de tu terminal. Úsalo solo si `.env` todavía no existe.

| Terminal | Comando |
|---|---|
| PowerShell | `Copy-Item v2/backend/.env.example v2/backend/.env` |
| CMD | `copy v2\backend\.env.example v2\backend\.env` |
| macOS o Linux | `cp v2/backend/.env.example v2/backend/.env` |

Abre `v2/backend/.env` en un editor de texto. Sustituye todo lo que hay después de `DATABASE_URL=` por la cadena recibida, en una sola línea. El siguiente ejemplo es ficticio.

```dotenv
DATABASE_URL=postgresql://lector.PROYECTO:CLAVE_CODIFICADA@aws-0-REGION.pooler.supabase.com:5432/postgres
DB_SCHEMA=huertos
PORT=3001
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
SESSION_SECRET=
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
```

Guarda el archivo. Deja vacíos los tres últimos valores, tal como aparecen en el ejemplo. No crees otro `.env` en el frontend.

Si te entregaron el usuario y la contraseña por separado, solicita la cadena completa al equipo. Pégala tal como la recibiste. No uses conversores en línea ni compartas el archivo `.env`. Si cambias este archivo con la API en marcha, detén la API con **Ctrl+C** y vuelve a iniciarla.

### 3. Inicia los dos servicios

Abre **dos terminales en la raíz del repositorio**. Ejecuta cada línea en orden. Si una falla, detente y consulta [Problemas frecuentes](#problemas-frecuentes).

**Terminal 1 · API**

```sh
cd v2/backend
pnpm install --frozen-lockfile
pnpm start
```

Espera el mensaje de la API en el puerto 3001 y deja esta terminal abierta. Abre [localhost:3001/api/health](http://localhost:3001/api/health). Debes ver `"status":"ok"`. Esta respuesta confirma el arranque. En el paso 4 comprobarás la lectura de datos.

**Terminal 2 · Interfaz**

```sh
cd v2/huertos-ecuador
pnpm install --frozen-lockfile
pnpm exec vite --port 5173 --strictPort
```

Deja abierta esta terminal también. Vite envía las solicitudes `/api` a `http://localhost:3001`.

### 4. Comprueba la instalación

Usa una ventana privada para evitar datos de sesiones anteriores.

| Abre en el navegador | Resultado esperado |
|---|---|
| [Inicio](http://localhost:5173/) | Aparece la pantalla de acceso. Con el lector, continúa sin registrarte ni iniciar sesión. |
| [API a través de la interfaz](http://localhost:5173/api/health) | La respuesta también incluye `"status":"ok"`. |
| [Datos del catálogo](http://localhost:5173/api/plantas?incluirReferencias=true) | Aparece una lista en formato JSON. Con datos de evaluación debe incluir plantas. |
| [Catálogo de plantas](http://localhost:5173/catalogo-plantas) | Escribe un nombre de la lista en **Buscar planta**, pulsa **Ver Ficha** y verifica que coincida. Sin un huerto con ubicación, **Compatibles con mi huerto** queda desactivado. |

Para detener el entorno pulsa **Ctrl+C** en cada terminal. Para volver a iniciarlo repite el paso 3. Puedes omitir ambas instalaciones si no cambiaron las dependencias.

## Problemas frecuentes

| Síntoma | Qué revisar |
|---|---|
| No se encuentra `package.json` o se inicia otra versión | Comprueba que la ruta termina en `v2/backend` o `v2/huertos-ecuador`. Empieza cada terminal en la raíz. |
| Falla `--frozen-lockfile` | Verifica Node 24 y pnpm 10. Comprueba que `package.json` y `pnpm-lock.yaml` pertenecen a la misma revisión. No borres el archivo de versiones. |
| `Falta DATABASE_URL` o la API usa otra base | Revisa el nombre y la ruta de `.env`. Una variable ya definida en la terminal tiene prioridad. Abre una terminal limpia y reinicia la API. |
| `28P01` | Comprueba que copiaste la cadena completa en una sola línea. Si persiste, pide al equipo que verifique el usuario y la contraseña. |
| `ENOTFOUND` o tiempo de espera agotado | Comprueba tu conexión a Internet. Pide al equipo que confirme el servidor, el puerto y que el proyecto de Supabase esté activo. |
| `EADDRINUSE` o puerto ocupado | Detén la instancia anterior si es tuya. Mantén 3001 y 5173. Cambiar solo `PORT` rompe la conexión con Vite. |
| La API responde en 3001 pero falla en 5173 | Confirma que ambas terminales siguen abiertas y que usaste los puertos del paso 3. Abre la interfaz desde `localhost`. |
| La API indica `ok` pero el catálogo está vacío o devuelve 503 | Prueba la URL de datos del paso 4. `[]` es una lista vacía. Pide revisar datos y políticas de acceso. Si la API registra `42501` faltan permisos y con `42P01` falta una tabla o el esquema es incorrecto. |
| El mapa devuelve 401 o el acceso falla con el lector | Se necesita una sesión de la aplicación en la instancia de pruebas. No uses credenciales administrativas. |

## Cómo reportar un fallo

Indica si usaste la web publicada o la instalación local. Incluye la fecha, la hora con zona horaria, la ruta, el perfil, el navegador, los pasos para repetir el problema, qué esperabas y qué ocurrió. Si trabajaste en local, añade la salida de `node --version` y `pnpm --version`. Adjunta el código de error si aparece. Oculta contraseñas, cadenas de conexión, cookies y datos personales en las capturas.

[Guía del equipo de desarrollo (v2/README.md)](https://github.com/Quality-Developers-Group/Huertos.ec/blob/main/v2/README.md)
