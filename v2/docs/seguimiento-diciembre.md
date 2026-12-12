# Seguimiento de gestión: diciembre de 2026

Revisión del 8 de diciembre. Fuente: plan_gestion_calidad_v2.pdf, secciones 4, 5, 6 y 8. Equipo QualityDevelopersGroup.

## Actividades del plan

Los 40 Issues tienen responsable y milestone; sus cuerpos identifican dependencias. El estado de ejecución lo confirma cada responsable con evidencia.

| Actividad | Issue |
|---|---|
| M1-01 | [#44](https://github.com/Quality-Developers-Group/Huertos.ec/issues/44) |
| M1-02 | [#45](https://github.com/Quality-Developers-Group/Huertos.ec/issues/45) |
| M1-03 | [#46](https://github.com/Quality-Developers-Group/Huertos.ec/issues/46) |
| M1-04 | [#47](https://github.com/Quality-Developers-Group/Huertos.ec/issues/47) |
| M1-05 | [#48](https://github.com/Quality-Developers-Group/Huertos.ec/issues/48) |
| M1-06 | [#49](https://github.com/Quality-Developers-Group/Huertos.ec/issues/49) |
| M1-07 | [#50](https://github.com/Quality-Developers-Group/Huertos.ec/issues/50) |
| M1-08 | [#51](https://github.com/Quality-Developers-Group/Huertos.ec/issues/51) |
| M1-09 | [#52](https://github.com/Quality-Developers-Group/Huertos.ec/issues/52) |
| M1-10 | [#53](https://github.com/Quality-Developers-Group/Huertos.ec/issues/53) |
| M1-11 | [#54](https://github.com/Quality-Developers-Group/Huertos.ec/issues/54) |
| M1-12 | [#55](https://github.com/Quality-Developers-Group/Huertos.ec/issues/55) |
| M2-01 | [#56](https://github.com/Quality-Developers-Group/Huertos.ec/issues/56) |
| M2-02 | [#57](https://github.com/Quality-Developers-Group/Huertos.ec/issues/57) |
| M2-03 | [#58](https://github.com/Quality-Developers-Group/Huertos.ec/issues/58) |
| M2-04 | [#59](https://github.com/Quality-Developers-Group/Huertos.ec/issues/59) |
| M2-05 | [#60](https://github.com/Quality-Developers-Group/Huertos.ec/issues/60) |
| M2-06 | [#61](https://github.com/Quality-Developers-Group/Huertos.ec/issues/61) |
| M2-07 | [#62](https://github.com/Quality-Developers-Group/Huertos.ec/issues/62) |
| M2-08 | [#63](https://github.com/Quality-Developers-Group/Huertos.ec/issues/63) |
| M2-09 | [#64](https://github.com/Quality-Developers-Group/Huertos.ec/issues/64) |
| M2-10 | [#65](https://github.com/Quality-Developers-Group/Huertos.ec/issues/65) |
| M2-11 | [#66](https://github.com/Quality-Developers-Group/Huertos.ec/issues/66) |
| M2-12 | [#67](https://github.com/Quality-Developers-Group/Huertos.ec/issues/67) |
| M2-13 | [#68](https://github.com/Quality-Developers-Group/Huertos.ec/issues/68) |
| M2-14 | [#69](https://github.com/Quality-Developers-Group/Huertos.ec/issues/69) |
| M3-01 | [#70](https://github.com/Quality-Developers-Group/Huertos.ec/issues/70) |
| M3-02 | [#71](https://github.com/Quality-Developers-Group/Huertos.ec/issues/71) |
| M3-03 | [#72](https://github.com/Quality-Developers-Group/Huertos.ec/issues/72) |
| M3-04 | [#73](https://github.com/Quality-Developers-Group/Huertos.ec/issues/73) |
| M3-05 | [#74](https://github.com/Quality-Developers-Group/Huertos.ec/issues/74) |
| M3-06 | [#75](https://github.com/Quality-Developers-Group/Huertos.ec/issues/75) |
| M3-07 | [#76](https://github.com/Quality-Developers-Group/Huertos.ec/issues/76) |
| M4-01 | [#77](https://github.com/Quality-Developers-Group/Huertos.ec/issues/77) |
| M4-02 | [#78](https://github.com/Quality-Developers-Group/Huertos.ec/issues/78) |
| M4-03 | [#79](https://github.com/Quality-Developers-Group/Huertos.ec/issues/79) |
| M4-04 | [#80](https://github.com/Quality-Developers-Group/Huertos.ec/issues/80) |
| M4-05 | [#81](https://github.com/Quality-Developers-Group/Huertos.ec/issues/81) |
| M4-06 | [#82](https://github.com/Quality-Developers-Group/Huertos.ec/issues/82) |
| M4-07 | [#83](https://github.com/Quality-Developers-Group/Huertos.ec/issues/83) |

## Seguimiento histórico del arranque (8–9 de diciembre)

- Emilio: publicar las HU/HUC y enlazar los Issues de construcción y QA; no rehacer historias ya preparadas.
- Óscar: revisar diariamente estados y bloqueos. El [Project general de la organización](https://github.com/orgs/Quality-Developers-Group/projects/1) contiene las 60 tarjetas y está vinculado al repositorio. Es público para consulta; los compañeros conservan edición y los propietarios tienen administración. Las vistas y los campos se copiaron del tablero personal, conservado como respaldo.
- Mateo: conectar SonarCloud y validar el CI del PR #43.
- Equipo y QA: revisar la corrección de ESLint #42 incluida en el PR #43 y verificar invitación, ingreso al gremio y clima. El análisis local ya termina sin errores ni advertencias; falta la validación funcional de estos flujos.
- Jorge: preparar Qase y validar los entregables de M1.
- Equipo: revisar y aprobar el PR #43 cuando todos los controles pasen.

No se declara que el kickoff del 7 ocurrió ni se cierran tareas sin evidencia. El informe, video, mediciones y etiqueta v2.0 se completan en M4.

## Corrección de ESLint del 8 de diciembre

Se corrigió la carga asíncrona del código de invitación, se documentaron los dos casos de recuperación de datos locales al unirse, se eliminó una redirección duplicada al juego y se completaron las dependencias del clima. El análisis local termina con cero errores y cero advertencias; las cuatro pruebas existentes del frontend pasan y la compilación finaliza correctamente. Se conserva la advertencia de tamaño del bundle. No se desactivaron reglas de ESLint. QA debe comprobar también los flujos interactivos antes de cerrar #42.

## Organización de versiones

Por decisión de Óscar y Emilio, se adopta la copia en v2/backend/ y v2/huertos-ecuador/, con documentos en v2/docs/. Las carpetas originales conservan v1.0. Los cambios y correcciones previos del PR se trasladaron a la copia V2. Todos los controles locales pasan desde las rutas nuevas (47 pruebas backend y 4 frontend; 5 integraciones PostgreSQL pendientes de CI localmente). El alcance del PDF de Emilio conserva prioridad; no se añadieron funcionalidades al reorganizar.

La separación de versiones se revisa en el [PR #97](https://github.com/Quality-Developers-Group/Huertos.ec/pull/97). El PR #43 de preparación inicial ya fue fusionado por el equipo. La nueva estructura requiere su propia aprobación y CI antes de fusionarse.

## Migración del Kanban del 9 de diciembre

El seguimiento se realiza en https://github.com/orgs/Quality-Developers-Group/projects/1 y también se abre desde la pestaña Projects de Huertos.ec. Se verificó la importación completa, la consulta pública, los permisos Write de Emilio, Karen, Velky y Jorge y la administración de los propietarios. La migración no cambia responsables, hitos, prioridades ni el alcance del plan de Emilio.

## Revisión del gestor del 12 de diciembre

Base consultada: main `4e2c0b0`. Esta revisión sustituye los pendientes de arranque como estado actual; las entradas anteriores conservan su fecha. No se modifica el código ni se fusionan PR pendientes.

### Configuración y dependencias de Mateo

La configuración de #44 está entregada: Project general, etiquetas de rol e ISO, cuatro milestones, plantillas de HU/HUC y defectos y plantilla de PR. La protección de main se consultó de nuevo: exige una aprobación, `Quality gate` y cumplimiento por administradores. #45 dispone del backlog M1–M4 y de las HU/HUC publicadas por Emilio en #102 y #103. Ambos entregables se presentan a revisión por pares; su estado administrativo abierto no impide usar la configuración.

| Trabajo de Mateo | Dependencia comprobada | Siguiente paso |
|---|---|---|
| #46 CI y SonarCloud | Configuración #44 disponible; Quality CI de main correcto | Conectar SonarCloud y registrar su análisis; CI verde no acredita SonarCloud |
| #62 Login y sesiones | Migración #53 integrada mediante #101 | Implementar y probar persistencia y controles de acceso según #93 |
| #63 Supervisión MSP | HU #89 publicada y migraciones #53 integradas | Implementar perfil y permisos; enlazar PR y evidencia |
| #64 Ficha física y auditoría | Depende del perfil #63 | Continuar después del contrato de permisos MSP |
| #65 Fotos y revisión MSP | Depende de #63 y de decisión conjunta Óscar–Emilio en #69 | Confirmar alcance antes de comprometer implementación y aceptación |
| #72 Despliegue V2 | Requiere candidato revisado y configuración de entorno | Publicar URL, commit y comprobación CORS/cookies; desbloquea mediciones de QA y Karen |

Prioridad de coordinación: Mateo puede avanzar en #46 y #62 sin esperar otra configuración del gestor. Las tarjetas anteriores identifican dependencias, no afirman que esas tareas estén en ejecución. Cada integrante mantiene como máximo dos tareas activas.

### Control de alcance pendiente con Emilio

El punto de control de HU-014/015 fue el 10 de diciembre a las 18:00 de Ecuador. #101 se abrió ese día a las 04:52 UTC y se fusionó a las 14:56 UTC, antes del corte; contiene migraciones y pruebas PostgreSQL para evidencias, pero no acredita el flujo completo de subida y revisión. Por ello no se declara automáticamente terminada ni excluida la funcionalidad. Se solicita a Emilio confirmar en #69 si esa entrega cumple el avance exigido y mantener V2 o acordar el paso a V3 con su ajuste de especificación y QA-V208. Hasta esa confirmación, #65 conserva alcance condicional. No se borran migraciones integradas.

Foro IA y HU-013 siguen en V3 según la especificación de Emilio. La HU-021 incorporada por Emilio en #104 se reconoce como requisito publicado; queda pendiente concretar su tarea de implementación y validación, sin sumar alcance por cuenta del gestor. No se cambian retrospectivamente las fechas del plan.

### Revisión y participación

| Evidencia en GitHub | Estado consultado | Acción de seguimiento |
|---|---|---|
| #102 y #103, documentación de Emilio | Integradas; #47, #48 y #49 cerradas | Utilizar criterios publicados y mantener trazabilidad |
| #101, migraciones MSP | Integrada; #53 cerrada | Mateo continúa implementación dependiente |
| #106, preparación QA de Jorge | Integrada; #54 cerrada | Ejecutar PR en #68 y regresión en #74; no repetir preparación |
| #108, filtros región/altura | Integrada; #57 cerrada | Incluir en regresión de V2 |
| #109, migración 007 y contrato de plantas | PR abierto para #52 | Revisión de contrato y QA antes de fusionar |
| #110, ESLint y clima | PR abierto para #42 | Jorge registra validación funcional; no cerrar solo por lint |
| #111, alcance Track A | PR abierto para #39 | Revisión de documentación y dependencias |
| #112, separación rol/rango | PR abierto para #59 | Revisar regresión y orden backend–migración descrito en el PR |

Los cuatro PR abiertos muestran CI correcto en la consulta; no se convierte ese resultado en aprobación funcional. #59 permanece abierto aunque el tablero lo mostraba en Hecho: requiere volver a revisión por #112. También #39, #42 y #52 cuentan con PR abierto y corresponden a revisión, no a trabajo nuevo. Los contenedores de historias agrupan trabajo de varios roles y no equivalen a tareas simultáneas de programación del analista.

No se atribuye falta de participación a Karen ni a otro integrante por no observar un PR en esta consulta. La participación se registra con entregables y revisiones verificables; #76 queda abierto hasta consolidar la evidencia de los seis integrantes.

### Próximas entregas del gestor

- #55: herramientas actualizadas con la preparación QA integrada y distinción entre CI y SonarCloud; pendiente revisión de otro integrante.
- #69: seguimiento y decisión conjunta del alcance fotográfico; registrar conclusión y su efecto en especificación y casos.
- #76: revisar defectos y evidencia de participación durante M3, sin inventar ejecuciones.
- #81–#83: cerrar versión con Mateo, coordinar video y preparar informe cuando existan despliegue, pruebas y revisión. El guion y la estructura del informe están en [Gestión V2](gestion.md); el PDF final y la etiqueta v2.0 todavía no se declaran entregados.

Apoyo de IA: ChatGPT/Codex consultó Issues, PR, CI y configuración del repositorio y actualizó este seguimiento y el listado de herramientas. La revisión humana del PR permanece pendiente.
