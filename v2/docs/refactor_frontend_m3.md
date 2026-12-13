# Refactor del frontend V2 (M3-01)

El [#70](https://github.com/Quality-Developers-Group/Huertos.ec/issues/70) es una actividad transversal de M3 con dependencia de M2. El Issue no define una historia nueva. La revisión usa las historias de M2, el catálogo de QA y los objetivos de mantenibilidad de la matriz ISO.

## Requisitos y regresión

| Historia y evidencia | Criterios que deben conservarse |
| --- | --- |
| HU-007, [#88](https://github.com/Quality-Developers-Group/Huertos.ec/issues/88), QA-V205 | Puntos y rango se actualizan una sola vez por acción. La tabla de miembros ordena por puntos y presenta el rol de gremio y el rango en columnas propias. El cambio afecta la presentación de la tabla y las acciones de la parcela. |
| HU-017, [#85](https://github.com/Quality-Developers-Group/Huertos.ec/issues/85), QA-V202 | Búsqueda por nombre, región, piso y compatibilidad combinables. Mantener los límites del intervalo, mostrar las cotas en la ficha y permitir restablecer los filtros cuando el resultado está vacío. Objetivo de respuesta del filtro ≤ 300 ms. |
| HU-016, [#84](https://github.com/Quality-Developers-Group/Huertos.ec/issues/84), QA-V201 | Al integrar el PR #118, verificar ficha de uso medicinal, aviso y contraindicaciones. Incluir una planta sin receta y una ficha de solo consulta. El refactor modifica las vistas de fases y cuidados del mismo modal. |
| HU-018, [#86](https://github.com/Quality-Developers-Group/Huertos.ec/issues/86), QA-V203 | Al integrar el PR #119, probar siembra compatible, confirmación explícita fuera de rango y continuidad cuando falte la elevación. Los límites exactos son compatibles. |
| HU-019 y HU-011, [#87](https://github.com/Quality-Developers-Group/Huertos.ec/issues/87), [#89](https://github.com/Quality-Developers-Group/Huertos.ec/issues/89), QA-V204 y QA-V206 | Al integrar el PR #117, verificar las diez prácticas, porcentaje, autor, fecha, rechazos 401/403 y consulta MSP de solo lectura. Mantener visible el acceso del jugador desde el panel de actividades. |
| HU-001, QA-R001–QA-R006 | Repetir acceso normal, credenciales inválidas y contexto de usuario. El refactor conserva los puntos de entrada del juego y del gremio. |
| HU-012, QA-V207, y HU-014/HU-015, QA-V208 | La ficha física y su auditoría corresponden al #64. La evidencia fotográfica y su revisión corresponden al alcance condicional de #65 y #69. |
| HUC-001, [#92](https://github.com/Quality-Developers-Group/Huertos.ec/issues/92), QA-C001 | CI correcto y cero defectos críticos abiertos para el cierre de M3. El p95 de API bajo carga y la evaluación web del despliegue se registran en la regresión #74. |

Los escenarios y sus pasos se mantienen en el [catálogo QA](qa54/catalogo.md).

## Resultados de desarrollo

- ESLint partió de cero errores y advertencias tras el #42. `pnpm lint` ahora devuelve fallo si aparece una advertencia en CI.
- El perfil recomendado de `eslint-plugin-sonarjs@4.2.3`, ejecutado en `v2/huertos-ecuador/src`, pasó de 17 hallazgos a cero. La línea base tenía 12 condicionales anidados, tres funciones por encima de 15 de complejidad cognitiva y dos bloques multilínea ambiguos. Se mantuvieron las reglas activas y el escáner se ejecutó fuera de las dependencias del repositorio.
- La revisión desacopló el cálculo de la cuadrícula de la parcela, la tabla de miembros, las vistas de la ficha y el cálculo de intersección de filtros. Se conservan los flujos, mensajes y contratos de API.
- Firefox a 1440, 768 y 360 px verificó filtros, restablecimiento, recuperación ante falla de elevación, pestañas de la ficha, orden por puntos, columnas de rol y rango y guardado del perfil. Con 47 registros del catálogo, el cambio de región se reflejó en 7–8 ms hasta el siguiente cuadro en esa prueba local.

## Cierre y evidencia pendiente

El análisis oficial de SonarQube Cloud depende de la vinculación del repositorio en el [#46](https://github.com/Quality-Developers-Group/Huertos.ec/issues/46). Cuando esté disponible, registrar el enlace del análisis del commit probado y comprobar el Quality Gate de Sonar, duplicación ≤ 3 % y cero defectos críticos según la [matriz ISO](matriz_calidad_iso.md). El análisis local mide las reglas JavaScript indicadas. La duplicación y el Quality Gate de Sonar quedan pendientes de esa ejecución. [Análisis de repositorios GitHub en SonarQube Cloud](https://docs.sonarsource.com/sonarqube-cloud/getting-started/github).

Para QA, revisar los escenarios disponibles en el PR del #70 y registrar en Qase la versión y los resultados. Tras integrar M2, repetir QA-V201, QA-V203, QA-V204 y QA-V206 sobre el conjunto integrado. El PR #118 modifica el mismo bloque de pestañas de `ModalPlanta.jsx`. La prueba de fusión detectó un conflicto en ese archivo. Al integrar ambos, conservar la vista medicinal y los componentes de fases y cuidados.
