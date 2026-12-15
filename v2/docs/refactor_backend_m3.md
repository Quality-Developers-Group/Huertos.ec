# Refactor y revisión de seguridad del backend V2 (M3-02)

El [#71](https://github.com/Quality-Developers-Group/Huertos.ec/issues/71) es una actividad transversal de M3 con dependencia de M2. No define una historia nueva. Aplica al backend (`v2/backend/src`) los objetivos de mantenibilidad y seguridad de la [matriz ISO](matriz_calidad_iso.md), con el mismo método que el [refactor del frontend](refactor_frontend_m3.md).

## Requisitos y regresión

| Historia y evidencia | Qué debe conservarse o cumplirse |
| --- | --- |
| HUC-004, [#95](https://github.com/Quality-Developers-Group/Huertos.ec/issues/95), QA-C004 | Mantenibilidad: complejidad cognitiva ≤ 15 por función y cero hallazgos del perfil SonarJS. Duplicación ≤ 3 % y cero defectos críticos en SonarCloud. |
| HUC-002, [#93](https://github.com/Quality-Developers-Group/Huertos.ec/issues/93), QA-C002 | Seguridad: sesiones, acceso por rol, protección contra abuso y registros de auditoría. |
| Checklist del huerto: avisos, actividades, riego y siembra | Avisos, disponibilidad de actividades, generación de tareas, riego y siembra devuelven los mismos resultados y mensajes que antes. |
| HU-001, QA-R001–QA-R006 | Login, registro y sesión. Los límites de intentos no deben afectar a los inicios de sesión correctos ni a los registros con datos corregidos. |

## Resultados de desarrollo

El perfil recomendado de `eslint-plugin-sonarjs@4.2.3` se ejecutó sobre `v2/backend/src`. **Pasó de 11 hallazgos a cero.**

Para que no vuelvan a aparecer, el backend tiene ahora su propio `pnpm lint` (`eslint.config.js`) con las reglas recomendadas de ESLint y SonarJS, y el job «Backend tests» del CI lo ejecuta antes de las pruebas y falla con cualquier aviso. Las reglas de ESLint añadieron 4 hallazgos, también corregidos: una variable `__dirname` sin uso y un error sin `cause` en `db.js`, una comparación negada en `checklistRules.js` y un parámetro `env` sin uso en `createZone`.

| Hallazgo | Ubicación | Cambio |
| --- | --- | --- |
| Complejidad cognitiva 86 | `activityReminders.js` | Un manejador por actividad, los avisos por sección en su propia función y las condiciones de clima, rocío y luna con nombre propio. |
| Complejidad cognitiva 91 | `checklistRules.js` (`availability`) | Comprobaciones comunes separadas, una regla por actividad y la consulta del riego previo a la cosecha aislada. Los motivos conservan su orden. |
| Complejidad cognitiva 33 y 27 | `checklistWorkflow.js` (`synchronize`, `configureCrop`) | La sincronización se divide en ciclos, cultivos, limpieza y ritual. La asignación de sección y ciclo del cultivo se extrae a dos funciones. |
| 4 ternarios anidados | `activityReminders.js`, `checklistRules.js`, `checklistWorkflow.js`, `watering.js` | Sentencias o funciones con nombre. |
| Expresión regular superlineal | `postgres.js` (`growthDays`) | Búsqueda por número con expresiones ancladas. Con 40 000 dígitos el original tardaba 581 ms y la nueva versión menos de 1 ms. El texto viene del catálogo de plantas, no del usuario, por lo que el riesgo era bajo. |
| Expresión regular con complejidad 22 | `watering.js` | Se separan la fecha y hora de la zona horaria. Acepta exactamente los mismos formatos. |
| Cabecera `X-Powered-By` | `server.js` | Se desactiva. |
| Complejidad cognitiva 35 | `fichaHuerto.js` (`validateFicha`, llegó con el PR #124) | Un validador por campo y uno común para los pares diseño y tipo, y cerca y material. Conserva los mensajes y su orden. |

## Revisión de seguridad

| Aspecto | Estado | Detalle |
| --- | --- | --- |
| Inyección SQL | Correcto | Todas las consultas usan parámetros. Las interpolaciones en SQL son nombres de columnas o tablas fijos del código. |
| Contraseñas | Correcto | bcrypt y un hash señuelo para usuarios inexistentes, de modo que el tiempo de respuesta no revela si el usuario existe. |
| Sesiones | Correcto | Guardadas en PostgreSQL, se regeneran al iniciar sesión, cookie `httpOnly` y `secure` en producción. `SESSION_SECRET` es obligatorio en producción. |
| Acceso por rol | Correcto | Las rutas MSP comprueban el rol en la base en cada petición. Las cuentas del Ministerio no usan las rutas del juego. |
| **Rutas privadas sin sesión** | **Prueba automática nueva** | `private-routes.test.js` lee las rutas de los routers y comprueba que las 42 privadas respondan 401 sin sesión y sin consultar la base. Una ruta nueva en un router ya montado queda cubierta sola. Si `server.js` monta un router nuevo, la prueba falla hasta añadirlo. Una ruta pública hay que declararla en la prueba. Públicas por diseño: login, registro, logout, configuración de presencia y catálogo de plantas. |
| Errores | Correcto | Los errores de base de datos responden con un mensaje genérico, sin detalles internos. |
| Dependencias | Correcto | `pnpm audit --prod`: sin vulnerabilidades conocidas. |
| **Fuerza bruta en login** | **Corregido** | Tras 10 intentos fallidos en 15 minutos por IP y usuario, responde 429. Los inicios de sesión correctos no cuentan y otros usuarios de la misma red no se bloquean. |
| **Creación masiva de cuentas** | **Corregido** | Máximo 20 cuentas creadas por hora desde una misma IP. Los intentos fallidos, como un usuario repetido, no cuentan. |
| **Cabeceras de seguridad** | **Corregido** | `helmet`: `nosniff`, HSTS, `frame-ancestors`, CSP restrictiva y sin `X-Powered-By`. |
| **JSON mal formado** | **Corregido** | Respondía 500. Ahora responde 400, o 413 si el cuerpo es demasiado grande. |
| Registro de accesos | Ajustado | En producción usa el formato estándar `combined`; en desarrollo, el formato breve. |

## Verificación

- **Pruebas del backend:** 101 de 101 con PostgreSQL 16 local, incluidas las de integración, la ficha física y el mapa. Entre ellas hay 9 nuevas de este refactor, en `security.test.js`, `watering.test.js` y `private-routes.test.js`, para cabeceras, límites, JSON inválido, ReDoS, formatos de fecha y rutas privadas.
- **Lint:** `pnpm lint` en `v2/backend`, 0 errores y 0 avisos.
- **Equivalencia:** el código original y el refactorizado se ejecutaron con las mismas 5000 entradas aleatorias. La base de datos se simuló y se registró cada consulta. Resultado: **0 diferencias** en resultados, errores y secuencia de consultas (78 571 consultas comparadas en la sincronización). Se recorrieron los 15 tipos de aviso, los 4 estados de disponibilidad y todos los errores de configuración de cultivos. La validación de la ficha se comparó aparte con 20 000 entradas aleatorias, también con 0 diferencias en valores, errores y su orden.
- **Servidor real contra Supabase:**
  - responde `/api/health` con las cabeceras de seguridad y sin `X-Powered-By`;
  - un JSON mal formado devuelve 400;
  - el undécimo intento fallido devuelve 429 sin bloquear a otro usuario;
  - CORS sigue permitiendo el origen del frontend.

## Cierre y pendientes

- **SonarCloud:** conectado en modo de análisis automático. La línea base, las correcciones y los resultados están en [Análisis de SonarCloud](sonarcloud.md) ([#46](https://github.com/Quality-Developers-Group/Huertos.ec/issues/46)).
- **Fotos de evidencia:** el bucket `huertos-assets` de Supabase es público y lo comparten los íconos del juego. La app entrega las fotos con URL firmadas, pero quien conozca la ruta de una foto podría abrirla sin firma. Se recomienda mover las evidencias a un bucket privado propio. Es una decisión del equipo, porque cambia la configuración de Supabase.
- **Despliegue ([#72](https://github.com/Quality-Developers-Group/Huertos.ec/issues/72)):**
  - configurar `NODE_ENV=production`, `SESSION_SECRET` y `FRONTEND_URL`;
  - si el frontend y la API quedan en dominios distintos, la cookie necesitará `SameSite=None`, porque con `lax` el navegador no la envía en peticiones entre sitios;
  - los límites de 10 intentos fallidos cada 15 minutos y 20 cuentas por hora son una propuesta de este refactor; ninguna historia fija esos valores, así que el equipo puede ajustarlos;
  - los límites guardan sus contadores en memoria, lo cual sirve con una sola instancia; con varias instancias haría falta un almacén compartido;
  - los límites usan la IP que entrega `trust proxy`, configurado para un solo proxy, como el de Render; si la plataforma tiene otro número de proxies, hay que ajustarlo o un cliente podría falsear su IP con `X-Forwarded-For`.
- **Auditoría de acciones:** HUC-002 pide un registro inmutable de toda operación crítica en `auditoria_acciones`. Hoy existe `auditoria_ministerio`, que es inmutable y guarda usuario, rol, cargo, acción, entidad y fecha, pero solo cubre las acciones del Ministerio. Falta confirmar con Emilio si el criterio se refiere a esa tabla o si también deben auditarse acciones de los jugadores.
- **QA:** repetir QA-R001 a QA-R006 (login y registro) y los casos del checklist sobre la versión integrada, y registrar el resultado en Qase.
