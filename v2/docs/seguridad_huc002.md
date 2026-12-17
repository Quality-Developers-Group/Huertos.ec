# HUC-002: evidencia de seguridad (#93)

Revisión de los cuatro criterios de HUC-002 contra el código de V2. Cada criterio indica dónde está implementado y cómo se verifica.

## 1. Confidencialidad de credenciales y sesiones

| Requisito | Evidencia |
|---|---|
| Contraseñas con bcrypt | Registro de jugadores y alta de cuentas MSP con bcrypt, costo 12 (`supabase.controller.js`, `data/msp.js`). El login compara con `bcrypt.compare`. |
| Mensaje único sin enumeración | El login responde siempre `Usuario o contraseña incorrectos.` (401). Si el usuario no existe, compara contra un hash señuelo para que el tiempo de respuesta no lo delate (`auth.controller.js`). Postman 09 y 10 (QA-R005). |
| Sesiones en PostgreSQL | `express-session` con `connect-pg-simple`, tabla `sesion_usuario` (migración 012). |
| Cookies `HttpOnly`, `SameSite=Lax`, `Secure` en producción | `config/sessions.js`: `httpOnly: true`, `sameSite: 'lax'`, `secure` cuando `NODE_ENV=production`. |
| Sin secretos en el repositorio ni en el frontend | Solo se versionan los `.env.example`. El frontend no lee variables `import.meta.env` ni contiene claves; la clave de servicio de Supabase solo la usa el backend. |

## 2. Autenticidad y segregación de cuentas

| Requisito | Evidencia |
|---|---|
| Autenticación diferenciada jugador / MSP | El login asigna el rol `ministerio` o jugador desde la base y lo guarda en la sesión del servidor. |
| Sin cuentas MSP desde el registro público | `POST /api/auth/registro` solo inserta en `usuario_general`. Las cuentas MSP se crean con `scripts/crear-usuario-msp.js`. El trigger `validar_perfil_exclusivo` (migración 009) impide que una cuenta sea jugador y MSP a la vez. |
| Sesión validada en cada solicitud privada | `requireUser` y `requireMinistry` leen la sesión persistida en PostgreSQL en cada petición. |

## 3. Integridad y control de acceso por rol

| Requisito | Evidencia |
|---|---|
| 401 sin sesión en el 100 % de las rutas privadas | `test/private-routes.test.js` recorre las 42 rutas privadas y falla si se monta un router nuevo sin cubrir. |
| 403 para roles no autorizados | Jugador en rutas MSP y MSP en rutas del juego: `test/msp-api.postgres.test.js`, `test/ficha.postgres.test.js`. Edición de perfil ajeno y de perfil de gremio sin rango Oficial/Maestro: `test/auditoria-acciones.postgres.test.js`. |
| Colección Postman | `docs/qa54/postman/huertos.postman_collection.json`, peticiones 15 a 24: jugador en panel MSP (403), jugador guardando ficha MSP (403), perfil ajeno (403), panel MSP sin sesión (401), login MSP con rol `ministerio`, panel MSP como supervisor (200) y supervisor en ruta del juego (403). Requiere `qaMspUser` y `qaMspPassword` en el entorno local. Ejecución del 16/12/2026 con newman contra el backend local conectado a Supabase: 24 de 24 peticiones y 58 de 58 comprobaciones correctas. |

## 4. No repudio, responsabilidad y análisis estático

La migración `20261216_019_auditoria_acciones.sql` crea `auditoria_acciones`, con usuario, rol, acción, entidad, id de la entidad, detalle y fecha (`timestamptz`, almacenada en UTC).

- **Inmutable:** triggers que rechazan `UPDATE`, `DELETE` y `TRUNCATE`.
- **Rol y fecha asignados por la base:** el trigger `auditoria_acciones_autor` pone `jugador` o `ministerio` según el perfil de la cuenta y la hora del servidor; la aplicación no puede falsearlos.
- **Misma transacción:** el evento se escribe junto con el cambio. Si el evento falla, el cambio se deshace.

Operaciones críticas registradas:

| Acción | Entidad | Origen |
|---|---|---|
| `registrar_cuenta` | usuario | Registro público |
| `crear_gremio` | gremio | Creación de gremio |
| `solicitar_invitacion` | gremio | Código de invitación |
| `unirse_gremio` | gremio | Ingreso con código |
| `editar_perfil_gremio` | gremio | Descripción y anuncios (HU-010) |
| `editar_descripcion_perfil` | usuario | Perfil del jugador |
| `otorgar_puntos` | tarea | Trigger en `participantes_tarea`: cubre toda acreditación de puntos |
| `registrar_ficha`, `aprobar_evidencia`, `rechazar_evidencia` | huerto | Copiadas desde `auditoria_ministerio` por trigger |

Las consultas del Ministerio (`consultar_*`) siguen solo en `auditoria_ministerio`, que también es inmutable y guarda rol y cargo.

Verificación: `test/auditoria-acciones.postgres.test.js` ejecuta cada operación contra PostgreSQL y comprueba los eventos, que los intentos rechazados no dejan registro, que el rol no se puede falsear, que la tabla no admite cambios y que la operación se deshace si el evento no se escribe.

**SonarCloud:** 0 vulnerabilidades y Seguridad A en `main` desde el PR #137 (ver [sonarcloud.md](sonarcloud.md)).

**Prueba en Supabase (16/12/2026):** con cuentas temporales de jugador y de Ministerio se ejecutaron registro, creación de gremio, invitación, ingreso, edición de perfil y guardado de ficha. Quedaron exactamente 7 eventos con el rol correcto; los intentos rechazados (perfil ajeno y perfil de gremio sin rango) no dejaron ninguno. En una transacción revertida se comprobó además que el rol falseado se corrige, que `UPDATE`, `DELETE` y `TRUNCATE` se rechazan, que la acreditación de puntos sigue funcionando y registra `otorgar_puntos`, y que las consultas del Ministerio no se copian. Al terminar se borraron las cuentas y sus datos, y las 39 tablas volvieron a su conteo anterior.

## Despliegue

La migración 019 ya está aplicada en Supabase (16/12/2026). En otro entorno, aplicarla **antes** de desplegar este cambio con `node scripts/migrate-msp.js` (simulación) y luego `--apply`; sin la tabla, las operaciones auditadas fallarían.
