# Listado de Herramientas y Tecnologías de Desarrollo

**Estudiantes:** Aguirre Mateo, Camino Emilio, Jibaja Velky, Mosquera Karen, Oviedo Jorge, Tamayo Oscar<br>
**Actualización V2:** 17-12-2026

A continuación se describen las herramientas, lenguajes y tecnologías utilizadas durante el desarrollo del proyecto **Huertos.ec** y el motivo por el cual se empleó cada una.

---

## 1. Desarrollo Frontend (Interfaz de Usuario)

Herramientas utilizadas para construir las pantallas, el diseño visual y la interacción del jugador dentro de la plataforma:

- **HTML5:** Se utilizó para definir la estructura base de la aplicación web y organizar el contenido de las páginas, formularios y ventanas del sistema.
- **CSS3 (CSS Modules):** Se utilizó para dar estilo a todas las pantallas, botones, tarjetas y diseño del huerto, manteniendo los estilos ordenados por cada componente sin que se mezclen entre sí.
- **JavaScript (ES6+):** Es el lenguaje de programación principal del proyecto, empleado para programar toda la lógica de las pantallas, validaciones de formularios, cálculo de fases lunares, consulta del clima e interacción con el huerto.
- **React:** Biblioteca principal de interfaz de usuario con la que se construyeron los componentes reutilizables del sistema (como el huerto interactivo, las parcelas, el catálogo de plantas, los modales y el panel del gremio) y el manejo de estados con hooks.
- **Vite:** Herramienta de construcción y servidor de desarrollo rápido para levantar el proyecto en local y compilar la versión final del frontend.
- **React Router:** Se utilizó para manejar la navegación entre las distintas pantallas (inicio de sesión, registro, selección de gremio, creación de gremio, catálogo de plantas, juego y gremio) sin recargar el navegador.
- **Leaflet y React-Leaflet:** Bibliotecas de mapas interactivos empleadas para mostrar el mapa del Ecuador y permitir a los jugadores seleccionar y ver la ubicación geográfica real de cada gremio y huerto.
- **`vite-plugin-image-optimizer` (Sharp):** Plugin de compilación utilizado para comprimir automáticamente las imágenes PNG del huerto en el build de producción (~72 % de ahorro de peso).
- **`qrcode.react` y `@yudiel/react-qr-scanner`:** Librerías empleadas para generar y escanear códigos QR al invitar y unir jugadores a un gremio (`HU-003`).

---

## 2. Desarrollo Backend y Base de Datos

Tecnologías encargadas de procesar las peticiones del sistema, manejar las sesiones de los usuarios y guardar la información del proyecto:

- **Node.js y Express:** Se utilizaron para construir el servidor y las rutas de la API REST que conectan el frontend con la base de datos, gestionando el inicio de sesión, los gremios, las parcelas del huerto, los recordatorios y los puntos.
- **Supabase (PostgreSQL):** Plataforma utilizada para el almacenamiento en la nube del proyecto. Internamente maneja una base de datos relacional en PostgreSQL donde se guardan los usuarios, gremios, huertos, catálogo de plantas, actividades, sesiones y puntajes, además de almacenar los íconos e imágenes de las plantas.
- **pnpm:** Gestor de paquetes utilizado tanto en el frontend como en el backend para instalar las librerías de forma rápida y asegurar que todo el equipo trabaje con las mismas versiones.
- **Seguridad y sesiones (`bcryptjs`, `helmet`, `express-rate-limit`, `express-session` + `connect-pg-simple`):** Paquetes utilizados para cifrado de contraseñas, cabeceras de seguridad HTTP, control de tasa de peticiones y persistencia de sesiones en PostgreSQL (`HU-001`, `HUC-002`).

---

## 3. Entorno de Desarrollo y Control de Versiones

Programas utilizados por el equipo en el día a día para escribir, organizar y compartir el código:

- **Visual Studio Code (VS Code):** Editor de código principal utilizado por todos los integrantes del grupo para escribir el código del frontend, del backend y las consultas SQL, así como para ejecutar las pruebas en la terminal integrada.
- **Git y GitHub:** Se utilizaron para el control de versiones del código fuente, permitiendo trabajar en ramas separadas por cada integrante, revisar cambios y unir el trabajo del equipo en un solo repositorio compartido.
- **ESLint y `eslint-plugin-sonarjs`:** Herramientas de análisis estático utilizadas en frontend y backend para detectar errores, code smells y mantener un estilo de programación limpio y uniforme.
- **Node.js Test Runner (`node:test`):** Framework nativo empleado para ejecutar las pruebas unitarias y de integración automatizadas del backend y del frontend.

---

## 4. Generación de Imágenes y Recursos Visuales

Herramientas utilizadas para crear el apartado gráfico del juego:

- **Banana Pro:** Se utilizó para generar imágenes e ilustraciones gráficas con un estilo visual consistente para los escenarios y elementos del juego.
- **ChatGPT (Generación de Imágenes):** Se utilizó junto a Banana Pro para crear y ajustar los íconos, fondos de los tipos de huerto, estados del clima, fases de la luna y dibujos de las plantas en sus distintas etapas de crecimiento.

---

## 5. Asistentes de Inteligencia Artificial para Mejora de Código

Herramientas de apoyo utilizadas durante la programación y depuración del sistema:

- **Claude:** Se utilizó como asistente para revisar lógica de programación, proponer mejoras en la estructura de componentes y agilizar ajustes en el código.
- **Antigravity:** Se utilizó para realizar ajustes técnicos en el código, verificar el funcionamiento de las rutas del servidor y apoyar en la elaboración y validación de las pruebas y documentación del proyecto.

---

## 6. Documentación y Despliegue

Herramientas y plataformas utilizadas para desplegar la aplicación en producción, alojar sus recursos y publicar la documentación del proyecto:

- **Netlify (Netlify Drop y reglas `_redirects`):** Plataforma utilizada para publicar el frontend compilado con Vite ([huertos-ecuador](https://huertos-ec.netlify.app/)), sirviendo la carpeta `dist/`, manteniendo la navegación SPA de React Router (`/* /index.html 200`) y reenviando las peticiones `/api/*` hacia el servidor en Render.
- **Render (Web Service):** Servicio en la nube donde se despliega el backend Node.js/Express ([huertos-ec.onrender.com](https://huertos-ec.onrender.com/api/health)) con Node 24 y configuración de variables de entorno (`DATABASE_URL`, `DB_SCHEMA`, `SESSION_SECRET`, `FRONTEND_URL`).
- **Supabase (PostgreSQL con Session Pooler y Supabase Storage):** Infraestructura en la nube utilizada en producción para alojar la base de datos relacional PostgreSQL (conectada desde Render mediante Session Pooler) y el almacenamiento público de imágenes e íconos en el bucket `huertos-assets`.
- **MkDocs (Material for MkDocs):** Se utilizó para construir el sitio web de documentación a partir de los archivos Markdown de `v2/docs/`, organizando las historias de usuario, la arquitectura, las herramientas y los casos de prueba.
- **GitHub Actions y GitHub Pages:** Se utilizaron para automatizar los controles de calidad en integración continua (`ci.yml`) y la compilación y publicación de la documentación (`docs.yml`) al subir cambios al repositorio.

## 7. Gestión y aseguramiento de calidad en V2

**Equipo QualityDevelopersGroup.** La gestión de V2 utiliza Issues para requisitos y defectos, Milestones para los cuatro hitos y Pull Requests para la revisión por pares. GitHub Projects organiza el trabajo en cinco estados. La configuración y su evidencia se registran en el plan de gestión V2.

El workflow `ci.yml` integrado en main comprueba la conservación de V1, las pruebas del backend y del frontend V2, ESLint, la compilación del frontend y MkDocs. El backend se prueba con PostgreSQL 16 temporal en GitHub Actions. CI utiliza Node.js 24 y pnpm 10. El check obligatorio de protección de main es `Quality gate`; **SonarCloud** está conectado en modo de análisis automático sobre `v2` y documentado en [sonarcloud.md](sonarcloud.md) (PRs `#136` y `#137`, `#46` cerrado).

Las historias **`HU-013`** (bodega), **`HU-014` y `HU-015`** (evidencia fotográfica y revisión MSP) y **`HU-020`** (Foro con Asistente IA) quedan en **Backlog V3** según el recorte definido en `M2-14` (`#69`). El botón Foro ya se ocultó en V2 mediante el PR `#99` (`#61`) y la bandeja de evidencias fotográficas (`BandejaEvidencias`) se ocultó temporalmente en `Ministerio.jsx` (PR `#139`).

ChatGPT y Codex se usaron como apoyo para preparar la configuración de gestión, las plantillas de Issue y PR, el borrador de CI y la documentación de arranque. El equipo debe revisar los cambios y comprobar sus resultados antes de aprobarlos.

### Herramientas previstas para la evaluación de V2

| Herramienta | Uso y responsable | Estado |
|---|---|---|
| Qase.io | Jorge: suites por HU, ejecuciones y evidencias | Proyecto HEC con 28 casos importados en cuatro suites; preparación #54 integrada en PR #106. Ejecución de aceptación en #68 y #74 |
| SonarCloud | Mateo / Óscar: análisis estático, seguridad y Quality Gate | Conectado en análisis automático sobre `v2` y documentado en [sonarcloud.md](sonarcloud.md) (PRs `#136` y `#137`, `#46` cerrado) |
| Postman | Jorge: contratos de API y respuestas 401/403 | Colección de 16 solicitudes versionada en `qa54/postman/`; comprobación Health documentada. Ejecución completa en #74 |
| Selenium WebDriver y Python | Jorge: flujos de interfaz y regresión | Script `qa54/selenium/test_smoke.py`; cuatro comprobaciones en Chrome documentadas. Regresión completa en #74 |
| Apache JMeter | Jorge: latencia p95 bajo carga ligera | JMX versionado (`qa54/jmeter/huertos_smoke.jmx`) y comprobación inicial documentada. Medición p95 bajo carga pendiente en #74 (`Refs #92`) |
| PageSpeed Insights / Lighthouse (Chrome DevTools) | Emilio: medir y corregir hallazgos (#73) | Ejecutado en compilación de producción (`vite build` + `vite preview`) sobre las **9 rutas V2** en móvil y escritorio (26 capturas); documentado en [pruebas_pagespeed.md](pruebas_pagespeed.md) (PR `#139`) |
| Google Forms | Emilio: evaluación de Calidad en Uso (`HUC-005`) | Cuestionario de 5 ítems aplicado a participantes externos (`n = 3`, PC y móvil); documentado en [calidad_en_uso.md](calidad_en_uso.md) (`#75`, PR `#139`) |

> **Nota sobre herramientas descartadas en V2:** `SortSite` fue descartado en V2 por complejidad operativa y reemplazado por auditoría completa con **PageSpeed Insights / Lighthouse** (móvil y escritorio por ruta) junto con verificación funcional directa de enlaces y adaptabilidad responsiva (`#73`, `#94`).

La evidencia de preparación está en [QA #54](qa54/validacion_preparacion.md). Sus resultados corresponden a la versión identificada allí; no acreditan la regresión completa del main actual. Las versiones de las bibliotecas se consultan en los manifiestos y lockfiles de `v2/backend/` y `v2/huertos-ecuador/`.
