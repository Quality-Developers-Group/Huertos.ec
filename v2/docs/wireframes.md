# Wireframes de Pantallas — Huertos.ec V2

**Issue relacionado:** [#50 — `[M1-07]` Preparar wireframes de pantallas V2](https://github.com/Quality-Developers-Group/Huertos.ec/issues/50)  
**Responsable:** Karen Mosquera (`2005Kamt`) · **Rol:** Diseñadora  
**Fuentes de requisitos:** [Historias de Usuario V2](historias_usuario.md), [Datos Curados MSP](datos_msp_plantas.md) y [Matriz de Calidad ISO](matriz_calidad_iso.md)

> **Visor interactivo:** Puedes abrir [wireframes/wireframes_v2.html](wireframes/wireframes_v2.html) en cualquier navegador para alternar entre **PC (1280px)** y **Celular (375px)**, así como entre **Estado ideal** y **Estado de error / excepción** en las 7 vistas.

---

## Alcance de diseño en V2

- **Incluidos en V2:** supervisión del Ministerio de Salud Pública (`HU-011`, `HU-012`), pestaña medicinal con contraindicaciones y aviso médico (`HU-016`), filtros por región y altitud (`HU-017`), alerta de altitud al sembrar (`HU-018`), checklist de saberes ancestrales (`HU-019`), mapa nacional del Ecuador (`HU-021`) y adaptación responsiva con mensajes de error claros (`HUC-003` / `M2-11`).
- **Alcance condicional:** subida y revisión de evidencias fotográficas (`HU-014` y `HU-015`), sujeto a confirmación en [#69](https://github.com/Quality-Developers-Group/Huertos.ec/issues/69).
- **Fuera de alcance V2 (Backlog V3):** inventario de bodega (`HU-013`) y Foro IA (`HU-020`). En `Juego.jsx` se omite el botón «Foro» del menú lateral.

---

## 1. Panel de Supervisión MSP, Ficha Física y Evidencias (`HU-011`, `HU-012`, `HU-014`, `HU-015`)

![Wireframe Panel MSP, Ficha Física y Evidencias](wireframes/wf_01_panel_msp.svg)

| Elemento | Requisitos cubiertos | Comportamiento y estados de error |
|---|---|---|
| Encabezado `"Panel de Supervisión MSP (Solo lectura)"` | `HU-011`, `HUC-003` | Distingue inequívocamente el perfil MSP del modo jugador en PC y móvil; oculta botones de siembra, riego y cosecha. |
| Selector de gremio y resumen | `HU-011`, `HUC-002` | Muestra miembros, rangos, puntos, cultivos y `%` de saberes ancestrales. Jugadores o anónimos reciben `HTTP 401/403` y redirección. |
| Formulario de Ficha Física | `HU-012`, `HUC-002` | Captura fecha de visita, área (`> 0`), diseño, cerca, suelo, riego, abono y observaciones; registra en `auditoria_ministerio`. Ante error preserva los campos escritos. |
| Subida y revisión de fotos *(condicional)* | `HU-014`, `HU-015` | Jugador sube `JPG/PNG/WEBP` ≤ 5 MB con vista previa; MSP revisa miniaturas (`loading="lazy"`), aprueba o rechaza con motivo obligatorio (`HTTP 409` si ya fue resuelta). |

---

## 2. Catálogo con Filtros de Altitud, Uso Medicinal y Alerta de Siembra (`HU-016`, `HU-017`, `HU-018`)

![Wireframe Catálogo, Uso Medicinal y Alerta de Altitud](wireframes/wf_02_catalogo_uso_medicinal.svg)

| Elemento | Requisitos cubiertos | Comportamiento y estados de error |
|---|---|---|
| Barra de filtros en `Catalogo.jsx` y `ModalSeleccionPlanta.jsx` | `HU-004`, `HU-017` | Combina búsqueda, tipo, región (Costa, Sierra, Amazonía), piso altitudinal y `Compatibles con mi huerto`. Sin coincidencias muestra botón `Restablecer filtros`. |
| 3.ª pestaña `Uso medicinal` en `ModalPlanta.jsx` | `HU-016`, `HUC-003` | Presenta partes usadas, preparación, indicaciones, insignia `Caliente`/`Fresca`, fuente MSP, bloque destacado de **contraindicaciones** y **aviso médico permanente**. Si no hay receta en Anexo 2.1, muestra clasificación del Anexo 5/3 sin inventar dosis. |
| Alerta no bloqueante en `ModalCantidadSiembra.jsx` | `HU-018` | Compara `altitud_msnm` del huerto con `[altitudMinima, altitudMaxima]` y ofrece `"Elegir otra planta"` o `"Sembrar de todas formas"`. Si Open-Meteo Elevation falla, permite sembrar sin errores rotos. |

---

## 3. Checklist de Saberes Ancestrales y Mapa Nacional (`HU-019`, `HU-021`)

![Wireframe Saberes Ancestrales y Mapa Nacional](wireframes/wf_03_saberes_mapa.svg)

| Elemento | Requisitos cubiertos | Comportamiento y estados de error |
|---|---|---|
| Pestaña `Saberes ancestrales` en `PanelActividades.jsx` | `HU-019` | Lista los 10 ítems oficiales MSP (Fases I–IV), barra de porcentaje de cumplimiento, trazabilidad (usuario/fecha) y fuentes MSP (2017). Solo lectura para MSP; `HTTP 401/403` para externos. |
| Mapa interactivo en `/mapa` (`React-Leaflet`) | `HU-021`, `HUC-003` | Centrado en Ecuador con zoom táctil y ratón. Al pulsar un pin abre tarjeta con nombre, ubicación, altitud (`m s. n. m.`), puntos y cultivos activos. Omite gremios sin coordenadas y muestra aviso de recuperación si fallan mosaicos OSM. |

---

## 4. Adaptación Móvil, Navegación V2 y Manejo de Errores (`HUC-003`, `M2-11`)

![Wireframe Adaptación Móvil y Navegación V2](wireframes/wf_04_responsive_movil.svg)

### Reglas transversales de diseño para implementación (`#66`)

1. **Puntos de ruptura:** diseño fluido para **celular (`360px–480px`)**, **tableta (`640px–1024px`)** y **escritorio (`1280px+`)** con cero desbordamiento horizontal (`scrollWidth <= innerWidth`).
2. **Modales y tablas en móvil:** ancho `min(100%, ...)`, desplazamiento vertical interno sin recortar botones de cierre o confirmación, y tablas con contenedor desplazable cuando sea necesario.
3. **Mensajes de error y accesibilidad:** todos los errores en español con `role="alert"`, contadores visibles de caracteres (`120` y `160` en gremio/perfil), botones deshabilitados cuando faltan datos obligatorios (ej. 6 dígitos en `ModalUnirse`), y **conservación del borrador ingresado** ante fallos de validación o red.
4. **Uso de IA en el diseño:** se utilizó **Antigravity** para estructurar los wireframes interactivos en HTML y los diagramas SVG a partir de las historias de usuario y componentes reales de `v2/huertos-ecuador/`; la diseñadora revisa criterios de aceptación, cobertura de pantallas y adaptación responsiva antes de pasar a implementación.
