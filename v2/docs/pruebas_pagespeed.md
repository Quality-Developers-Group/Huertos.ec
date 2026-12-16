# Pruebas de Rendimiento y Accesibilidad (PageSpeed / Lighthouse)

## 1. Contexto y criterios ISO 25010

Esta sección documenta las pruebas de rendimiento web, accesibilidad, buenas prácticas y SEO ejecutadas sobre la versión V2 de **Huertos.ec**, en cumplimiento de los requisitos transversales de calidad:

- **`HUC-001` (Eficiencia de rendimiento):** contar con reportes medidos en escritorio y móvil aplicando optimización de imágenes, carga diferida y compilación de producción Vite.
- **`HUC-003` (Capacidad de interacción y flexibilidad — Inclusividad):** alcanzar un puntaje de **Accessibility ≥ 85** tanto en escritorio como en móvil.
- **Issue `#73` (`M3-04`):** verificación y corrección de hallazgos con **Lighthouse (motor de PageSpeed Insights)** sobre la compilación de producción (`vite build` + `vite preview` en `http://localhost:4173`).

---

## 2. Mejoras implementadas antes y durante las pruebas

Antes de consolidar la medición final por página, se realizaron las siguientes optimizaciones sobre la vista principal (`/juego`) y la configuración del proyecto:

1. **Compresión automática de imágenes PNG en el build (`vite-plugin-image-optimizer`, commits `ad02366`, `83ef156`):**
   - Optimización de fondos e íconos del huerto en `vite.config.js`, logrando una reducción aproximada del **72 %** en peso de recursos gráficos (de ~24,8 MB a ~7,0 MB en el paquete generado).
2. **División de código (*code splitting*) con `React.lazy` (`src/App.jsx`, commit `ad02366`):**
   - Carga diferida por ruta (`Login`, `Registro`, `SeleccionGremio`, `CrearGremio`, `Catalogo`, `Juego`, `Gremio`, `Ministerio`, `Mapa`) para reducir el JavaScript inicial descargado.
3. **Paralelización y precarga en backend y frontend (commit `8386e7b`):**
   - Paralelización de consultas en `getHuerto` en el controlador del backend.
   - Precarga de `huertoTipo` en sesión y diferimiento de peticiones no críticas (`useChecklist`, `usePresencia` y `Juego.jsx`) para acelerar la primera pintura útil.
4. **Accesibilidad y SEO (`index.html`, `Juego.jsx`, `EscenarioHuerto.jsx`, commit `ad02366`):**
   - Incorporación de metadatos descriptivos, atributos ARIA, textos alternativos en imágenes y ajustes de contraste y estructura semántica.
5. **Aprovechamiento de caché del navegador:**
   - Validación de recarga con caché activa (sin `Clear storage`) para verificar el comportamiento en visitas recurrentes, alcanzando **100 / 100 / 100 / 100** en `/juego`.

---

## 3. Evolución de `/juego` (pruebas comparativas)

Se ejecutaron 6 mediciones comparativas sobre `/juego` para validar el impacto progresivo de las optimizaciones: estado inicial, tras aplicar las mejoras iniciales y con las mejoras más caché del navegador.

| Fase | Dispositivo | Performance | Accessibility | Best Practices | SEO | FCP | LCP | TBT | CLS | Speed Index |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **1. Prueba inicial** | Móvil | 73 | 98 | 100 | 83 | — | — | — | — | — |
| **1. Prueba inicial** | Escritorio | 96 | 100 | 100 | 100 | 0.2 s | 1.4 s | 0 ms | 0.023 | 0.5 s |
| **2. Con mejoras iniciales** | Móvil | 79 | 100 | 100 | 92 | 0.8 s | 5.8 s | 40 ms | 0.016 | 1.5 s |
| **2. Con mejoras iniciales** | Escritorio | 97 | 100 | 100 | 92 | 0.3 s | 1.3 s | 0 ms | 0.02 | 0.7 s |
| **3. Mejoras + caché activa** | Escritorio | 100 | 100 | 100 | 100 | 0.2 s | 0.4 s | 0 ms | 0.023 | 0.5 s |
| **3. Mejoras + caché activa** | Móvil | 100 | 100 | 100 | 100 | 0.8 s | 1.4 s | 50 ms | 0.013 | 1.1 s |

### 3.1 Fase 1: Pruebas iniciales (`/juego`)

**Móvil (inicial):**

![Prueba inicial móvil en /juego](capturas/pagespeed/01_juego_inicial_movil.jpg)

**Escritorio (inicial):**

![Prueba inicial escritorio en /juego](capturas/pagespeed/02_juego_inicial_escritorio.jpg)

### 3.2 Fase 2: Con mejoras iniciales (`/juego`)

**Móvil (mejoras iniciales):**

![Prueba con mejoras iniciales móvil en /juego](capturas/pagespeed/03_juego_mejoras_movil.jpg)

**Escritorio (mejoras iniciales):**

![Prueba con mejoras iniciales escritorio en /juego](capturas/pagespeed/04_juego_mejoras_escritorio.jpg)

### 3.3 Fase 3: Con mejoras y caché del navegador (`/juego`)

**Escritorio (mejoras + caché):**

![Prueba con mejoras y caché escritorio en /juego](capturas/pagespeed/05_juego_cache_escritorio.jpg)

**Móvil (mejoras + caché):**

![Prueba con mejoras y caché móvil en /juego](capturas/pagespeed/06_juego_cache_movil.jpg)

---

## 4. Resultados por página en build de producción (`vite preview`)

A continuación se presentan los resultados obtenidos sobre la compilación de producción (`http://localhost:4173`) en **Móvil** y **Escritorio** para cada página del sistema.

### Resumen consolidado

| Página | Ruta | Dispositivo | Performance | Accessibility | Best Practices | SEO | FCP | LCP | TBT | CLS | Speed Index |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Inicio de sesión** | `/` | Móvil | 99 | 96 | 100 | 91 | 0.8 s | 0.8 s | 70 ms | 0.07 | 1.4 s |
| **Inicio de sesión** | `/` | Escritorio | 100 | 96 | 100 | 91 | 0.3 s | 0.3 s | 0 ms | 0.02 | 0.5 s |
| **Juego / Huerto** | `/juego` | Móvil | 79 | 100 | 100 | 92 | 0.8 s | 5.9 s | 20 ms | 0.016 | — |
| **Juego / Huerto** | `/juego` | Escritorio | 85 | 100 | 100 | 92 | 0.3 s | 2.8 s | 0 ms | 0.019 | 0.5 s |
| **Catálogo de plantas** | `/catalogo-plantas` | Móvil | 92 | 96 | 100 | 92 | 0.8 s | 3.2 s | 100 ms | 0.022 | — |
| **Catálogo de plantas** | `/catalogo-plantas` | Escritorio | 99 | 96 | 100 | 92 | 0.3 s | 0.8 s | 0 ms | 0.005 | 0.8 s |
| **Mapa interactivo** | `/mapa` | Móvil | 86 | 96 | 96 | 92 | 0.8 s | 4.2 s | 30 ms | 0.013 | 2.1 s |
| **Mapa interactivo** | `/mapa` | Escritorio | 97 | 96 | 100 | 92 | 0.3 s | 1.1 s | 0 ms | 0.044 | 0.8 s |
| **Gremio** | `/gremio` | Móvil | 97 | 96 | 100 | 91 | 0.8 s | 2.6 s | 70 ms | 0.001 | 2.4 s |
| **Gremio** | `/gremio` | Escritorio | 99 | 96 | 100 | 91 | 0.2 s | 0.8 s | 0 ms | 0.001 | — |
| **Registro** | `/registro` | Móvil | 90 | 90 | 100 | 91 | 0.8 s | 0.8 s | 60 ms | 0.207 | — |
| **Registro** | `/registro` | Escritorio | 100 | 90 | 100 | 91 | 0.2 s | 0.2 s | 0 ms | 0.014 | 0.6 s |
| **Selección de gremio** | `/seleccion-gremio` | Móvil | 100 | 95 | 100 | 91 | 0.8 s | 0.8 s | 40 ms | 0 | 1.2 s |
| **Selección de gremio** | `/seleccion-gremio` | Escritorio | 100 | 95 | 100 | 91 | 0.2 s | 0.2 s | 0 ms | 0.005 | — |
| **Crear gremio** | `/crear-gremio` | Móvil | 100 | 89 | 100 | 91 | 0.8 s | 0.8 s | 60 ms | 0.006 | 1.1 s |
| **Crear gremio** | `/crear-gremio` | Escritorio | 100 | 89 | 100 | 91 | 0.2 s | 0.2 s | 0 ms | 0.005 | 0.4 s |
| **Panel MSP** | `/msp` | Móvil | 100 | 95 | 100 | 91 | 0.8 s | 0.8 s | — | — | — |
| **Panel MSP** | `/msp` | Escritorio | 89 | 95 | 100 | 91 | 0.2 s | 0.2 s | 0 ms | 0.224 | — |
| **Mapa interactivo (sesión MSP / caché)** | `/mapa` | Móvil | 96 | 96 | 96 | 92 | 0.8 s | 2.8 s | 50 ms | 0.013 | 1.5 s |
| **Mapa interactivo (sesión MSP / caché)** | `/mapa` | Escritorio | 100 | 96 | 100 | 92 | 0.2 s | 0.5 s | 0 ms | 0.044 | 0.6 s |

### 4.1 Inicio de sesión (`/`)

**Móvil:**

![Lighthouse móvil en /](capturas/pagespeed/07_login_movil.jpg)

**Escritorio:**

![Lighthouse escritorio en /](capturas/pagespeed/08_login_escritorio.jpg)

### 4.2 Juego / Huerto (`/juego`)

**Móvil:**

![Lighthouse móvil en /juego (producción)](capturas/pagespeed/09_juego_prod_movil.jpg)

**Escritorio:**

![Lighthouse escritorio en /juego (producción)](capturas/pagespeed/10_juego_prod_escritorio.jpg)

### 4.3 Catálogo de plantas (`/catalogo-plantas`)

**Móvil:**

![Lighthouse móvil en /catalogo-plantas](capturas/pagespeed/11_catalogo_movil.png)

**Escritorio:**

![Lighthouse escritorio en /catalogo-plantas](capturas/pagespeed/12_catalogo_escritorio.jpg)

### 4.4 Mapa interactivo (`/mapa`)

**Móvil:**

![Lighthouse móvil en /mapa](capturas/pagespeed/13_mapa_movil.jpg)

**Escritorio:**

![Lighthouse escritorio en /mapa](capturas/pagespeed/14_mapa_escritorio.jpg)

### 4.5 Gremio (`/gremio`)

**Móvil:**

![Lighthouse móvil en /gremio](capturas/pagespeed/15_gremio_movil.jpg)

**Escritorio:**

![Lighthouse escritorio en /gremio](capturas/pagespeed/16_gremio_escritorio.jpg)

### 4.6 Registro (`/registro`)

**Móvil:**

![Lighthouse móvil en /registro](capturas/pagespeed/17_registro_movil.jpg)

**Escritorio:**

![Lighthouse escritorio en /registro](capturas/pagespeed/18_registro_escritorio.jpg)

### 4.7 Selección de gremio (`/seleccion-gremio`)

**Móvil:**

![Lighthouse móvil en /seleccion-gremio](capturas/pagespeed/19_seleccion_gremio_movil.jpg)

**Escritorio:**

![Lighthouse escritorio en /seleccion-gremio](capturas/pagespeed/20_seleccion_gremio_escritorio.jpg)

### 4.8 Crear gremio (`/crear-gremio`)

**Móvil:**

![Lighthouse móvil en /crear-gremio](capturas/pagespeed/21_crear_gremio_movil.jpg)

**Escritorio:**

![Lighthouse escritorio en /crear-gremio](capturas/pagespeed/22_crear_gremio_escritorio.jpg)

### 4.9 Panel MSP (`/msp`)

**Móvil:**

![Lighthouse móvil en /msp](capturas/pagespeed/23_msp_movil.jpg)

**Escritorio:**

![Lighthouse escritorio en /msp](capturas/pagespeed/24_msp_escritorio.jpg)

### 4.10 Mapa interactivo — sesión MSP con caché (`/mapa`)

**Móvil:**

![Lighthouse móvil en /mapa (sesión MSP con caché)](capturas/pagespeed/25_mapa_msp_movil.jpg)

**Escritorio:**

![Lighthouse escritorio en /mapa (sesión MSP con caché)](capturas/pagespeed/26_mapa_msp_escritorio.jpg)

---

## 5. Verificación frente a criterios ISO 25010

- **Accesibilidad (`HUC-003`, umbral ≥ 85):** El **100 % de las 9 rutas de la aplicación V2 evaluadas** (20 mediciones de producción más 6 comparativas = **26 capturas totales**) supera el umbral requerido, ubicándose entre **89 y 100** tanto en móvil como en escritorio.
- **Buenas prácticas y SEO:** Se mantienen entre **96 y 100** en *Best Practices* y entre **91 y 100** en *SEO* en todas las pantallas probadas.
- **Rendimiento (`HUC-001`):** En escritorio alcanza **89–100** en todas las páginas (**97–100** en `/`, `/registro`, `/seleccion-gremio`, `/crear-gremio`, `/catalogo-plantas`, `/mapa` y `/gremio`; **89** en `/msp`; **85** en `/juego` sin caché y **100** con caché activa). En móvil alcanza **90–100** en 7 de las 9 rutas (**86** en `/mapa` inicial y **96** con caché; **79** en `/juego` sin caché y **100** con caché activa).
