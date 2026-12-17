# Referencia de retroalimentación V1

Resumen de las observaciones recibidas sobre la versión 1.0 (*ISWD652 Calidad de Software*, período 2026B) y cómo orientaron la segunda entrega.

## Aspectos funcionales señalados

- Ampliar la experiencia del huerto virtual con mapa nacional, rankings, saberes ancestrales, usos medicinales, gamificación y validación institucional (MSP).
- Fortalecer el catálogo de plantas, el manejo de fuentes y consentimientos, y la trazabilidad de actividades.

## Atributos de calidad priorizados

- **Interacción y usabilidad:** Flujos claros en catálogo, selección de plantas, mapa y panel del huerto en escritorio y móvil.
- **Fiabilidad y seguridad:** Sesiones persistentes, control de acceso por roles, auditoría de operaciones críticas y manejo seguro de errores.
- **Mantenibilidad y flexibilidad:** Separación modular entre frontend y backend, análisis estático (ESLint + SonarCloud) y pruebas automatizadas.

## Aplicación en V2

- El código y la documentación de la segunda entrega se mantienen en `v2/backend/`, `v2/huertos-ecuador/` y `v2/docs/`, preservando `v1.0` intacta.
- El alcance operativo y los criterios de terminado siguen el plan de gestión V2 y los tableros de Issues y PRs contra `main`.
- **Pruebas de V2:** [Huertos.ec V2](https://huertos-ec.netlify.app/) · [Guía para testers (`v2/README_TESTERS.md`)](https://github.com/Quality-Developers-Group/Huertos.ec/blob/main/v2/README_TESTERS.md) · [Casos de prueba y evidencias](casos_prueba.md)
