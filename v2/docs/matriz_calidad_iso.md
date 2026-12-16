# Matriz de Priorización y Evaluación de Calidad — Huertos.ec V2

**Normas aplicadas:** ISO 25000, ISO 25010 e ISO 25019  
**Responsable:** Emilio Camino — Analista · **Issue:** #47

> **Guía para el equipo evaluador:** Cada tabla suma exactamente **100 %** y utiliza los niveles de importancia de la plantilla ISO 25000: `A` = Alta, `M` = Media, `B` = Baja y `NA` = No aplica.

---

## 1. Calidad del Producto — ISO 25010

| Característica ISO 25010 | Peso | Subcaracterística | Prioridad | Aplica | Métrica y fórmula | Umbral deseado | Cómo evaluar |
|---|---:|---|---|:-:|---|---|---|
| **Adecuación funcional** | **20 %** | Completitud funcional | `A` | `Si` | Completitud de la implementación funcional: `X = A / B` | `0` | Contrastar las historias implementadas contra las historias de usuario planteadas usando Qase y Selenium. |
| | | Exactitud y correctitud funcional | `A` | `Si` | Exactitud de elementos de datos: `X = A / B` | `1` | Verificar contra el PDF del MSP que las 29 plantas tienen partes usadas, preparación, contraindicaciones y altitudes correctas, corriendo las pruebas automatizadas. |
| | | Pertinencia funcional | `A` | `Si` | Pertinencia de funciones frente al objetivo: `X = A / B` | `1` | Comprobar que el mapa de huertos, los saberes ancestrales, las actividades con evidencias y la validación MSP cumplen los objetivos del proyecto comunitario. |
| **Usabilidad** | **20 %** | Capacidad para reconocer su adecuación | `A` | `Si` | Integridad de descripción: `X = A / B` | `1` | Comprobar que cada pantalla explica claramente su propósito, incluido el encabezado del modo supervisor MSP y las fichas medicinales. |
| | | Capacidad de aprendizaje | `A` | `Si` | Funciones evidentes: `X = A / B`; Efectividad de documentación: `X = A / B` | `1` | Verificar que un usuario nuevo entiende cómo consultar plantas, sembrar y usar el checklist sin capacitación previa, apoyado en la documentación. |
| | | Facilidad de operación | `A` | `Si` | Recuperabilidad de error: `X = A / B`; Claridad de mensajes: `X = A / B`; Consistencia operacional: `X = A / B` | `1`, `1` y `0` | Comprobar que todos los mensajes de error son claros en español, que no hay botones incompletos y que no existan enlaces rotos (verificados mediante pruebas funcionales y auditoría PageSpeed / Lighthouse). |
| | | Protección contra errores de usuario | `A` | `Si` | Verificación de entradas válidas: `X = A / B`; Prevención del uso incorrecto: `X = A / B` | `1` | Probar las validaciones de todos los formularios, la alerta de confirmación al sembrar fuera de altitud, los consentimientos de registro y el aviso de contraindicaciones medicinales. |
| | | Involucramiento del usuario | `A` | `Si` | Participación en mecánicas del huerto: `X = A / B` | `1` | Verificar que la gamificación con puntos, rangos, actividades, rankings y progreso visual del huerto motiva la interacción continua del usuario. |
| | | Inclusividad | `A` | `Si` | Accesibilidad física y digital: `X = A / B` | PageSpeed ≥ `85` | Revisar el puntaje de accesibilidad en PageSpeed Insights en escritorio y móvil, comprobando contraste, etiquetas, textos alternativos y lenguaje comprensible. |
| | | Estética de la interfaz de usuario | `NA` | `No` | Personalización de la apariencia: `X = A / B` | `NA` | No aplica en esta versión. |
| **Seguridad** | **20 %** | Confidencialidad | `A` | `Si` | Control de acceso: `X = A / B`; Encriptación de datos: `X = A / B` | `1` | Verificar con Postman y pruebas automatizadas que las contraseñas están cifradas, las cookies son seguras y las rutas privadas rechazan accesos sin permiso con HTTP 401 o 403. |
| | | Integridad | `A` | `Si` | Prevención de corrupción de datos: `X = A / B` | `0` | Comprobar transacciones atómicas en base de datos, validación de archivos subidos y calificación A en Seguridad sin vulnerabilidades en SonarCloud. |
| | | Autenticidad | `A` | `Si` | Métodos de autenticación: `X = A` | Login Jugador y MSP | Probar el inicio y cierre de sesión para jugador y supervisor MSP, verificando que las cuentas MSP solo se crean de forma administrativa y no desde el registro público. |
| | | No repudio | `A` | `Si` | Registro de eventos con no repudio: `X = A / B` | `1` | Verificar que cada cambio en la ficha física o revisión de evidencias queda guardado de forma inmutable en la tabla de auditoría con usuario, rol, acción y fecha. |
| | | Responsabilidad | `A` | `Si` | Capacidad de auditoría de acceso: `X = A / B` | `1` | Comprobar que las sesiones persisten en base de datos y que las acciones críticas quedan trazadas en la auditoría del sistema. |
| **Fiabilidad** | **12 %** | Ausencia de fallos | `A` | `Si` | Eliminación de errores: `X = A / B`; Cobertura de pruebas: `X = A / B` | `1` | Revisar las pruebas automatizadas, el resultado del CI y los casos ejecutados en Qase verificando cero fallos críticos abiertos. |
| | | Disponibilidad | `A` | `Si` | Tiempo de servicio: `X = A / B`; Tiempo medio de inactividad: `X = A / T` | `1` y `0/min` | Comprobar que la aplicación desplegada permanece en línea y sin caídas durante toda la ventana de evaluación. |
| | | Tolerancia a fallos | `A` | `Si` | Anulación de operación incorrecta: `X = A / B`; Prevención de fallas: `X = A / B` | `0` y `1` | Probar que no se puedan sumar puntos dos veces por la misma acción y que la app no se bloquee si falla el servicio de clima o elevación. |
| | | Capacidad de recuperación | `NA` | `No` | Tiempo medio de recuperación: `X = A / T` | `NA` | No aplica en esta versión. |
| **Mantenibilidad** | **12 %** | Modularidad | `A` | `Si` | Acoplamiento de módulos | Bajo | Revisar en SonarCloud que el proyecto mantiene una separación limpia entre rutas, controladores, servicios y componentes. |
| | | Reusabilidad | `M` | `Si` | Ejecución de reusabilidad: `X = A / B` | `1` | Verificar que los modales, tarjetas, botones y la lógica del checklist se reutilizan en las distintas pantallas. |
| | | Fácil de analizar | `A` | `Si` | Capacidad de pistas de auditoría: `X = A / B` | `1` y `0` errores ESLint | Comprobar los registros de errores del servidor, la tabla de auditoría y la ejecución limpia de ESLint sin errores. |
| | | Fácil de modificar | `A` | `Si` | Complejidad ciclomática: `X = A + 1`; Localización de impacto: `X = A / B` | Duplicación ≤ `3 %` y `0` bugs críticos | Revisar que el Quality Gate de SonarCloud aprueba con complejidad controlada, baja duplicación y sin bugs críticos. |
| | | Capacidad para ser probado | `A` | `Si` | Completitud de funciones de pruebas: `X = A / B` | `1` | Ejecutar las pruebas automatizadas del backend y frontend en CI y revisar la suite completa de casos en Qase. |
| **Portabilidad** | **10 %** | Adaptabilidad | `A` | `Si` | Adaptabilidad en hardware y software: `X = A / B` | `0` fallos | Probar los flujos principales en computador, laptop, tableta y celular, y en Chrome, Edge y Firefox usando pruebas responsivas en navegador y auditoría PageSpeed / Lighthouse (móvil y escritorio). |
| | | Escalabilidad | `A` | `Si` | Respuesta estable al aumentar carga concurrente: `X = A / T` | 10 a 25 usuarios con `0 %` errores 5xx | Ejecutar pruebas de carga incremental en JMeter y verificar que el servidor sin estado en memoria y la base en PostgreSQL sostienen el aumento de usuarios sin degradación crítica. |
| | | Instalabilidad | `NA` | `No` | Eficiencia y facilidad de instalación | `NA` | No aplica al usuario final por ser una aplicación web. |
| | | Reemplazabilidad | `NA` | `No` | Consistencia, inclusividad y uso continuo | `NA` | No aplica en esta versión. |
| **Eficiencia de rendimiento** | **4 %** | Comportamiento temporal | `M` | `Si` | Tiempo de respuesta: `X = B - A`; Rendimiento: `X = A / T` | API ≤ `1,5 s`; filtros ≤ `300 ms` | Medir los tiempos de respuesta de la API con JMeter y la velocidad de carga y filtros con PageSpeed Insights. |
| | | Utilización de recursos | `M` | `Si` | Utilización de CPU y memoria | Sin degradación visible | Revisar los reportes de PageSpeed Insights en escritorio y móvil, verificando carga diferida de imágenes y peso del sitio. |
| | | Capacidad | `M` | `Si` | Peticiones online y accesos simultáneos: `X = A / T` | 10 a 25 usuarios con `0 %` errores 5xx | Verificar la capacidad sostenida de peticiones simultáneas en el reporte de JMeter. |
| **Compatibilidad** | **2 %** | Coexistencia | `B` | `Si` | Coexistencia disponible: `X = A / B` | `1` | Verificar que la aplicación funciona de forma estable en Chrome, Edge y Firefox sin conflictos con el navegador. |
| | | Interoperabilidad | `M` | `Si` | Conectividad externa: `X = A / B`; Intercambio de datos: `X = A / B` | `1` | Comprobar con Postman y pruebas de integración que los datos de clima, elevación, mapas y almacenamiento se intercambian sin errores. |
| **TOTAL ISO 25010** | **100 %** | | | | | | |

---

## 2. Calidad en Uso — ISO 25019

| Característica ISO 25019 | Peso | Subcaracterística | Prioridad | Aplica | Métrica y fórmula | Umbral deseado | Cómo evaluar |
|---|---:|---|---|:-:|---|---|---|
| **Efectividad** | **30 %** | Efectividad | `A` | `Si` | Completitud de la tarea: `X = A / B`; Objetivos completados: `X = A / B`; Tareas con errores: `X = A / B`; Intensidad de error: `X = A / B` | ≥ `85 %` completadas; ≤ `15 %` con error | Realizar una sesión guiada con 3 a 5 usuarios reales completando 4 tareas clave: consultar uso medicinal, sembrar con alerta de altitud, usar el checklist ancestral y supervisar como MSP. |
| **Eficiencia** | **15 %** | Eficiencia | `M` | `Si` | Tiempo de la tarea: `X = A / B`; Tiempo relativo: `X = A / B`; Eficiencia de la tarea: `X = A / T` | Cercano al tiempo experto | Cronometrar cuánto tarda cada usuario en completar las 4 tareas clave y compararlo con el tiempo de un usuario experto. |
| **Satisfacción** | **25 %** | Utilidad | `A` | `Si` | Nivel de satisfacción: `X = A / B`; Uso discrecional: `X = A / B`; Porcentaje de quejas: `X = A / B` | ≥ `80 %` satisfactorio | Aplicar un cuestionario de 10 preguntas al terminar la sesión para medir satisfacción y recoger quejas o mejoras. |
| **Libertad de Riesgo** | **20 %** | Financiera | `NA` | `No` | Retorno de inversión, ganancias y errores económicos | `NA` | No aplica en esta versión. |
| | | Salud y Seguridad | `A` | `Si` | Problemas de salud y seguridad: `X = A / B`; Seguridad de las personas afectadas: `X = A / B` | `0` incidentes | Confirmar en la sesión que todos los usuarios identifican las contraindicaciones de las plantas y el aviso de que la información no sustituye atención médica. |
| | | Ambiental | `NA` | `No` | Impacto ambiental: `X = A / B` | `NA` | No aplica en esta versión. |
| **Cobertura de contexto** | **10 %** | Completitud de contexto | `M` | `Si` | Completitud de contexto: `X = A / B` | `0` contextos inaceptables | Probar la aplicación en al menos dos dispositivos reales, como computador y celular o tableta, con perfiles de jugador y supervisor MSP. |
| | | Flexibilidad | `M` | `Si` | Función flexible del diseño: `X = A / B` | `1` | Comprobar que las 4 tareas clave se pueden completar igual de bien al cambiar entre escritorio y móvil. |
| **TOTAL ISO 25019** | **100 %** | | | | | | |
