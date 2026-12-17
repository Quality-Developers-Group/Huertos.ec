# Seguimiento de diciembre

Resumen operativo de la entrega V2 durante diciembre de 2026, basado en el plan de gestión del equipo **QualityDevelopersGroup** y el [tablero general](https://github.com/orgs/Quality-Developers-Group/projects/1).

## Hitos del plan (M1–M4)

| Hito | Rango de Issues | Enfoque principal |
|---|---|---|
| **M1 · Base y diseño** | `#44` – `#55` | Tablero Kanban, etiquetas ISO, CI, HU/HUC, matriz ISO 25010/25019, wireframes, datos MSP y preparación QA |
| **M2 · Funcionalidades y calidad** | `#56` – `#69` | Catálogo medicinal, filtros por región/altitud, rangos y roles de gremio, saberes ancestrales, login persistente, perfil MSP y mapa |
| **M3 · Refactorización y seguridad** | `#70` – `#76` | Refactorización frontend/backend, `HUC-002` auditoría y seguridad, PageSpeed/Lighthouse, Qase, JMeter y calidad en uso |
| **M4 · Cierre y entrega** | `#77` – `#83` | Pruebas finales, actualización de documentación V2, despliegue en producción, video, informe y etiqueta `v2.0` |

## Decisiones clave y recorte de alcance

- **Separación de versiones:** Todo el desarrollo nuevo reside en `v2/backend/`, `v2/huertos-ecuador/` y `v2/docs/`, conservando `v1.0` intacta en la raíz.
- **Tablero público:** Desde el 9 de diciembre el Project general de la organización es público para consulta docente.
- **Pase a Backlog V3:** Las historias `HU-013` (bodega), `HU-014` y `HU-015` (evidencias fotográficas y revisión MSP) y `HU-020` (Foro con Asistente IA) quedaron fuera del alcance de V2 (sus accesos visuales fueron ocultados en la interfaz).

## Avance por cortes de revisión

### 8–11 de diciembre · Arranque, ESLint y estructura V2

- Se corrigieron las advertencias de ESLint del frontend (`#42`, PR `#43`) dejando cero errores y cero advertencias, y se validaron invitación por código/QR, ingreso al gremio y consulta de clima.
- Se consolidó la separación de carpetas V2 (PR `#97`) y se migraron las 60 tarjetas al tablero general de la organización.

### 12 de diciembre · Revisión de hitos y dependencias

- Se confirmaron las entregas de gestión (`#44`, `#45`), las HU/HUC en `v2/docs/`, la matriz de calidad ISO y la preparación de QA (`#54`).
- Se priorizó el cierre de dependencias de seguridad (`#62`, `#63`, `#64`), refactorización (`#70`, `#71`) y pruebas integradas en CI.

### 15–17 de diciembre · Calidad, seguridad, catálogo y cierre

- **SonarCloud y CI:** Integrado el análisis automático sobre `v2` junto con el `Quality gate` obligatorio en GitHub Actions (`#46`, PRs `#136` y `#137`).
- **Rendimiento y calidad en uso:** Ejecutada la auditoría PageSpeed/Lighthouse sobre las 9 rutas V2 (`#73`) y la evaluación de Calidad en Uso (`#75`).
- **Catálogo completo y despliegue:** Completadas las 63 plantas en PostgreSQL con sus fases, cuidados y fichas medicinales, y verificado el despliegue en Netlify y Render.
