# Preparación de QA — Issue #54

Responsable: Jorge Oviedo (`Yaisein`). Rama local: `jorge/issue-54-preparacion-qa`.

Esta carpeta contiene los casos y las herramientas de [#54](https://github.com/Quality-Developers-Group/Huertos.ec/issues/54). Jorge importó los casos en Qase y verificó las herramientas en Windows. Los resultados están en [validación de la preparación](validacion_preparacion.md). La ejecución de PR corresponde a #68, la regresión completa a #74 y la consolidación final a #79.

## Alcance y dependencia

La regresión parte de P-001 a P-010 de V1. Los 15 casos de regresión incorporan los criterios actualizados de HU-001 a HU-010 para volver a probar esos flujos sobre V2. Los resultados históricos se conservan en la documentación de V1.

Los 13 casos restantes cubren siete historias funcionales V2, un caso condicional de fotografías y cinco HUC. La fuente es la [especificación de Emilio en v2/docs/historias_usuario.md](https://github.com/Quality-Developers-Group/Huertos.ec/blob/a67a7f0531e4e953860e9eba37d71041a9417f32/v2/docs/historias_usuario.md), publicada en `docs/historias-v2` en el commit `a67a7f0`. Al revisar el repositorio, `main` seguía en `f758c6f`. #48 y #84–#96 se conservan como referencias de seguimiento.

La especificación ubica HU-013 y el Foro IA en el backlog de V3. QA-V208 documenta los criterios de HU-014/HU-015 y conserva su ejecución condicionada a la decisión del equipo tras el control del 10 de diciembre a las 18:00, hora de Ecuador. El plan contempla añadir Insular solo si el equipo confirma su inclusión.

## Archivos

| Archivo | Uso |
| --- | --- |
| [qase/huertos_casos.csv](qase/huertos_casos.csv) | 28 casos en formato Qase CSV V2; todos en borrador |
| [qase/prueba_importacion.csv](qase/prueba_importacion.csv) | Un caso para comprobar el importador antes de importar el conjunto |
| [qase/trazabilidad.csv](qase/trazabilidad.csv) | Relación ID local → HU/HUC → herramienta → ID Qase; completar después de importar |
| [qase/casos_fuente.json](qase/casos_fuente.json) | Datos legibles de los casos y pasos, sin resultados inventados |
| [catalogo.md](catalogo.md) | Resumen de los 28 casos y su trazabilidad |
| [postman/huertos.postman_collection.json](postman/huertos.postman_collection.json) | 16 solicitudes con verificaciones de lectura, validación de login y sesión |
| [postman/local.postman_environment.json](postman/local.postman_environment.json) | Variables de entorno vacías para credenciales de prueba |
| [selenium/test_smoke.py](selenium/test_smoke.py) | Tres comprobaciones de UI sin base de datos y un login opcional con cuenta QA |
| [jmeter/huertos_smoke.jmx](jmeter/huertos_smoke.jmx) | Comprobación inicial de dos endpoints públicos; una persona virtual y una iteración |
| [registro_ejecucion.csv](registro_ejecucion.csv) | Plantilla vacía para registrar resultados observados |
| [validacion_preparacion.md](validacion_preparacion.md) | Comprobaciones de esta preparación y sus límites |

## 1. Crear Qase desde cero

1. Registrarse e iniciar sesión en [Qase](https://app.qase.io/). Completar personalmente la verificación del correo y las pantallas de acceso.
2. Crear un workspace para el equipo si todavía no existe uno. Nombre sugerido: `QualityDevelopersGroup`.
3. En Projects, seleccionar **Create New Project**.
4. El proyecto del equipo usa el nombre `Huertos.ec`, el código `HEC` y cubre la regresión V1 y la validación funcional y de calidad de V2.
5. Seleccionar acceso privado inicialmente. El acceso de revisores se configura según el acuerdo del equipo.

Jorge creó el proyecto con el código `HEC`. Qase asigna IDs como `HEC-18`. Las referencias locales como `QA-R001` se conservan en los títulos. [Repositorio de Huertos.ec en Qase](https://app.qase.io/project/HEC).

## 2. Importar y revisar los casos

El CSV usa el formato V2 de la plantilla oficial: encabezado `v2.id`, `steps_actions`, `steps_result` (singular), `steps_data`, y pasos numerados con texto entre comillas. Seleccionar fuente **Qase.io**, no **Qase.io CSV (deprecated)**.

1. En Repository, abrir **… → Import Data** y seleccionar **Qase.io**.
2. En el proyecto recién creado, importar `qase/prueba_importacion.csv`. Revisar título, suite, estado Draft, precondiciones y los dos pasos con sus resultados esperados. La importación real aún no se ha comprobado en esta sesión.
3. Si el caso se importó correctamente, eliminar únicamente ese caso de prueba recién creado y su suite vacía en el proyecto nuevo. No borrar casos previos del equipo.
4. Importar `qase/huertos_casos.csv` una sola vez en un proyecto nuevo. Verificar **28 casos y cuatro suites**. Los nombres son Regresión V1 sobre V2, Funcional V2, V2 condicional y Calidad V2. Si se importó una edición previa, cotejar los IDs de Qase antes de actualizar esos casos para evitar duplicados.
5. Registrar los IDs que Qase asigne en `qase/trazabilidad.csv`. Si el proyecto ya contenía casos, revisar los posibles duplicados antes de repetir una importación.
6. Mantener los casos en Draft hasta la revisión del equipo. Confirmar el alcance de QA-V208 antes de incluirlo en una ejecución de aceptación.

Si falla el importador, descargar una exportación CSV de un caso creado manualmente en ese mismo workspace y contrastar encabezados y valores configurados, conservando los datos fuente. No considerar la importación completada sin comprobar los pasos en Qase.

## 3. Preparar Postman

1. Arrancar el backend V2 con sus variables locales y una base de prueba. Instalar dependencias y ejecutar comandos desde `v2/backend`, como indica el README del proyecto.
2. Importar la colección y el entorno de esta carpeta.
3. Seleccionar el entorno `Huertos - QA local` y configurar `baseUrl`, `qaUser` y `qaPassword` localmente. Usar una cuenta ficticia existente. Para el criterio de mensaje uniforme, configurar `qaUnknownUser` con un nombre confirmado como inexistente y `qaWrongPassword` con una contraseña ficticia distinta de la válida.
4. Mantener habilitado el Cookie Jar. Borrar las cookies anteriores de ese host antes de la ejecución. Ejecutar la colección completa en orden en Collection Runner, una iteración.
5. Adjuntar el resumen y los fallos a una ejecución nueva, indicando commit, entorno y hora. No exportar contraseñas ni cookies junto con la evidencia.

La colección consulta catálogo, perfil y ranking; también abre y cierra la sesión de la cuenta QA. No crea usuarios ni cambia cultivos o puntos. No representa la cobertura completa de todos los casos manuales. Una respuesta 503 por base inaccesible es un bloqueo del entorno que se debe investigar, no un aprobado.

## 4. Preparar Selenium en Windows

Con Python y Chrome instalados, desde la raíz del repositorio en PowerShell:

```powershell
python -m venv v2/docs/qa54/.venv
v2/docs/qa54/.venv/Scripts/python.exe -m pip install -r v2/docs/qa54/selenium/requirements.txt
$env:QA_BASE_URL = 'http://localhost:5173'
v2/docs/qa54/.venv/Scripts/python.exe v2/docs/qa54/selenium/test_smoke.py
```

El frontend V2 debe estar encendido. Los tres primeros casos no requieren backend. El cuarto aparece **omitido** hasta configurar `QA_USER` y `QA_PASSWORD` en el entorno local con una cuenta de prueba y tener backend/base disponibles. Para ver el navegador, usar `$env:QA_HEADLESS = '0'`.

Selenium Manager resuelve el controlador cuando no se indica uno. Si se necesita una instalación concreta, `CHROME_BINARY` selecciona el ejecutable Chrome y `CHROMEDRIVER_PATH` su controlador compatible. No añadir estos binarios al repositorio.

## 5. Preparar JMeter

Instalar Apache JMeter y Java. El JMX se validó con JMeter 5.6.3. Abrirlo en la interfaz de JMeter para revisar el plan. Desde esta carpeta, con el backend local disponible:

```powershell
New-Item -ItemType Directory -Force results | Out-Null
jmeter -n -t jmeter/huertos_smoke.jmx -Jhost=127.0.0.1 -Jport=3001 -Jprotocol=http -l results/smoke.jtl -e -o results/smoke-report
```

Usar un nombre de JTL nuevo y una carpeta de reporte vacía en cada ejecución. Este smoke genera dos solicitudes GET: `/api/health` y `/api/plantas`, con comprobación HTTP 200. No mide toda la experiencia de usuario y no acredita HUC-001.

HUC-001 exige 10 a 25 usuarios concurrentes, p95 ≤ 1,5 s y 0 % de errores HTTP 5xx sobre plantas, gremios, huertos y rutas MSP. Para la ejecución de aceptación, incorporar las consultas autenticadas con cuentas QA y las rutas MSP disponibles. Registrar entorno, rampa, duración y valores reales de cada ejecución junto con el JTL. El JMX de esta carpeta se usa para la comprobación inicial de dos rutas públicas.

## 6. Registrar ejecución y defectos

Crear las ejecuciones separadas por objetivo: smoke, regresión y requisitos V2 aprobados. Registrar URL del entorno, commit real, base de prueba, navegador/herramienta, fecha y hora de Ecuador, ID de Qase y cuenta/rol QA sin contraseña.

Un resultado **Passed** requiere coincidencia entre lo esperado y lo observado. Usar **Failed** si se reproduce un defecto, **Blocked** si faltan precondiciones, y dejar sin ejecutar los casos que no se han probado. Un borrador sin criterio aprobado no sirve como evidencia de aceptación.

Cada defecto debe indicar título, HU/caso, versión, entorno, precondiciones, pasos, resultado esperado, observado, severidad justificada y evidencia. Adjuntar enlaces a la issue y al resultado de Qase. Restaurar los datos que se modificaron durante la prueba.

## Criterios pendientes para cerrar #54

- [x] Proyecto `HEC` creado y 28 casos importados en 4 suites. Se verificaron los pasos y el resultado esperado de `HEC-18`.
- [ ] Registrar el enlace de Qase y confirmar los IDs pendientes en la matriz de trazabilidad.
- [x] Criterios de la rama `docs/historias-v2` incorporados a los casos.
- [ ] Casos revisados por el equipo y alcance de HU-014/HU-015 confirmado.
- [x] Postman importado con el entorno QA local. La solicitud `01 - Health` devolvió HTTP 200.
- [x] Selenium y JMeter comprobados en Windows. Selenium pasó 4 pruebas y JMeter obtuvo HTTP 200 en las 2 solicitudes del plan inicial.
- [ ] Otro integrante revisó los entregables; documentación y checks requeridos del PR correctos.
- [x] Commit de las comprobaciones locales registrado: `f758c6f`.
- [ ] Enlazar las evidencias de la preparación en GitHub.

Estos archivos todavía no se han publicado en GitHub. Para su revisión, crear un PR de esta rama contra `main`, enlazar #54 y usar la plantilla del repositorio. El cierre corresponde después de la revisión y validación.

## Fuentes de formato y herramientas

- [Qase: proyectos](https://docs.qase.io/en/articles/5563706-projects)
- [Qase: importación](https://docs.qase.io/en/articles/5563719-import-test-cases)
- [Qase: pasos y formatos CSV](https://docs.qase.io/en/articles/14441496-qase-csv-adding-test-steps)
- [Plantilla oficial Qase CSV](https://docs.google.com/spreadsheets/d/1i3PKFDLyChVRSMMv8N97wsF5V0USzK-8kYz66hG4L5o/edit)
- [Postman: pruebas](https://learning.postman.com/docs/tests-and-scripts/write-scripts/test-scripts/)
- [Selenium: esperas](https://www.selenium.dev/documentation/webdriver/waits/)
- [JMeter: componentes](https://jmeter.apache.org/usermanual/component_reference.html)
