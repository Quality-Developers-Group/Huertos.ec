# Análisis de SonarCloud (M1-03)

El [#46](https://github.com/Quality-Developers-Group/Huertos.ec/issues/46) pide validar el CI, conectar SonarCloud y registrar su resultado. Este documento registra el panel, el commit analizado y los resultados, y las correcciones hechas para cumplir HUC-002 ([#93](https://github.com/Quality-Developers-Group/Huertos.ec/issues/93)) y HUC-004 ([#95](https://github.com/Quality-Developers-Group/Huertos.ec/issues/95)).

## Conexión

- **Panel:** [Quality-Developers-Group_Huertos.ec](https://sonarcloud.io/project/overview?id=Quality-Developers-Group_Huertos.ec), organización `quality-developers-group`, visibilidad pública.
- **Modo:** análisis automático de SonarCloud. No necesita workflow ni token en GitHub: SonarCloud analiza cada push a `main` y cada pull request, y comenta el resultado en el PR.
- **Alcance:** solo `v2`. La V1 queda fuera del análisis.
- **Configuración:** [`.sonarcloud.properties`](https://github.com/Quality-Developers-Group/Huertos.ec/blob/main/.sonarcloud.properties) en la raíz del repositorio.

## Línea base: `main` en `8dd2c48` (15 de diciembre de 2026)

Primer análisis registrado, después de fusionar el PR #133.

| Métrica | Resultado | Objetivo (HUC-002 / HUC-004) |
| --- | --- | --- |
| Quality Gate | Aprobado (evalúa solo el código nuevo) | Aprobado |
| Vulnerabilidades | 6 (seguridad **C**) | 0 (seguridad **A**) |
| Bugs | 20, uno bloqueante (fiabilidad **E**) | 0 críticos |
| Code smells | 14 (mantenibilidad **A**) | — |
| Security hotspots | 0 | — |
| Duplicación | 7,8 % | ≤ 3 % |

## Correcciones de este análisis

### Vulnerabilidades (6 de 6)

En todas, el dato viene de una respuesta del propio backend o del `localStorage`, y termina en una URL o en el `localStorage`. La corrección valida el dato antes de usarlo.

| Hallazgo | Ubicación | Corrección |
| --- | --- | --- |
| API traversal y falsificación de petición (S7044, S8476) | `FichaHuerto.jsx` | El ID del huerto que llega de la API solo se usa en la URL si es un entero positivo (`idPositivo`). |
| Falsificación de petición (S8476) | `authSession.js`, por el ID que `usePerfil.js` lee del navegador | `usePerfil` valida el ID antes de armar la URL. |
| Envenenamiento del almacenamiento (S8475) ×3 | `Login.jsx`, `authSession.js` | El usuario y el gremio se guardan solo con sus campos conocidos y con su tipo (`guardarUsuarioActual`, `guardarGremioActivo`). El ID del huerto se guarda solo si es válido. |

### Bugs de nuestro código

| Hallazgo | Ubicación | Corrección |
| --- | --- | --- |
| `UPDATE` sin `WHERE` (bloqueante) | Migración `20261108_004` | El recálculo inicial de puntos de los gremios se reescribe con un `JOIN` explícito. Da el mismo resultado, comprobado con gremios sin miembros y con puntos nulos. Solo se ejecuta en instalaciones nuevas y en las pruebas: en Supabase ya está aplicada. |
| Función pasada directo a `forEach` | `checklistRules.js` | Se pasa solo el mensaje. Comportamiento idéntico en 5000 casos aleatorios. |
| Promesa sin manejar | `FichaHuerto.jsx`, `Ministerio.jsx`, `scripts/upload-storage.js` | El error se maneja con `.catch`, con los mismos mensajes que antes. |
| `NaN` global y objeto literal como valor por defecto | `sharedPresence.js`, `recordatorios.routes.js` | `Number.NaN` y una constante del módulo. |

### Duplicación

El 98 % de las líneas duplicadas (1215 de 1244) está en `v2/backend/database`. Son las semillas de plantas, los datos iniciales y el esquema base, que las migraciones repiten a propósito. Son datos y esquema, no lógica, así que `.sonarcloud.properties` los excluye **solo del cálculo de duplicación**: SonarCloud sigue buscando bugs y vulnerabilidades en ellos. Sin esos archivos, la duplicación estimada es del 0,18 %.

## Resultado del PR #137

SonarCloud analiza cada pull request y lo agrega como check del CI («SonarCloud Code Analysis»).

- **Primer análisis:** el Quality Gate falló por una vulnerabilidad que seguía abierta, el guardado del gremio en el navegador (seguridad B en código nuevo). Se corrigió validando también la ubicación del gremio con la misma lista de campos y tipos.
- **Análisis final (`88db5b8`):** Quality Gate **aprobado**. El código nuevo tiene 0 vulnerabilidades, 0 bugs, 0 code smells, seguridad y fiabilidad **A** y 0 % de duplicación.

## Pendiente

- **Bugs del resto del frontend** (15 de los 20): promesas sin manejar en hooks y modales, un `sort` sin función de comparación en `Catalogo.jsx`, un botón sin `type` y una propiedad CSS repetida. Corresponden al refactor del frontend ([#70](https://github.com/Quality-Developers-Group/Huertos.ec/issues/70)).
- **Code smells del frontend** (12 de los 14): elementos interactivos no nativos, `autoFocus`, `tabIndex` y `parseFloat`. También corresponden al #70. Los 2 del backend se corrigieron aquí.
- **Registrar el análisis de `main`** después de fusionar este PR.
