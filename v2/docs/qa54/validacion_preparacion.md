# Validación de la preparación #54

Base revisada: `f758c6f`, `origin/main` al preparar estos archivos. Node.js `24.22.3`, pnpm `11.25.0`, Python `3.12.16`. CI especifica pnpm 10; las instalaciones locales usaron el lockfile congelado y no lo cambiaron.

Los criterios de los 28 casos se actualizaron con el commit `a67a7f0` de la rama `docs/historias-v2`. La fuente está enlazada en el [catálogo](catalogo.md). Los resultados funcionales de la tabla corresponden a la revisión inicial de `main`.

## Resultado inicial de las comprobaciones

| Comprobación | Resultado observado | Límite |
| --- | --- | --- |
| `pnpm test` en `v2/backend` | 47 correctas, 0 fallidas, 5 omitidas | No se configuró `CHECKLIST_TEST_DATABASE_URL`; falta integración PostgreSQL |
| `pnpm test` en `v2/huertos-ecuador` | 4 correctas, 0 fallidas | Corresponden a la suite existente |
| `pnpm lint` en el frontend V2 | Correcto | No equivale a aceptación funcional |
| `pnpm build` en el frontend V2 | Correcto; aviso de bundle de 771,68 kB | La advertencia preexistente supera 500 kB; no se corrigió en esta preparación |
| CSV Qase y fuente JSON | 28 títulos con IDs locales únicos y pasos y resultados esperados coincidentes. Todos en Draft | Qase asigna sus propios IDs durante la importación |
| Postman | JSON legible y sintaxis válida en las 16 solicitudes | La comprobación local se registra abajo |
| JMeter 5.6.3 | Carga del JMX confirmada con `loops=0` | La comprobación local se registra abajo |
| Selenium 4.54.0 | Sintaxis correcta. Chrome quedó bloqueado al iniciar en el entorno de preparación | Jorge completó la comprobación en Windows |
| `python -m mkdocs build` | Correcto | Verifica la compilación de la documentación |
| Límite V1 | `git diff --exit-code v1.0 -- backend huertos-ecuador docs` correcto | Los cambios de documentación se prepararon en V2 y en la navegación de MkDocs |

## Comprobaciones de Jorge en Qase y Windows

| Herramienta | Resultado observado | Evidencia para adjuntar |
| --- | --- | --- |
| [Qase, proyecto HEC](https://app.qase.io/project/HEC) | 28 casos importados en 4 suites: 15 de regresión, 7 funcionales, 1 condicional y 5 de calidad. El caso `HEC-18` incluye el resultado esperado del paso 3 | Capturas del repositorio y del caso `HEC-18` |
| Postman, 9 de diciembre de 2026 (Ecuador) | Colección de 16 solicitudes y entorno `Huertos - QA local` preparados. `GET /api/health` respondió `200 OK`, `status: ok`, en 19 ms | `54-postman-coleccion-y-entorno.png` y `54-postman-health.png` |
| Selenium, 10 de diciembre de 2026 (Ecuador) | `QA-R001` a `QA-R004` pasaron en Chrome. Se verificaron el formulario de inicio de sesión, el control de visibilidad de contraseña, la validación del registro vacío y el acceso con una cuenta de prueba. Resumen `Ran 4 tests in 23.050s` y `OK` | `54-selenium-resultados.png` |
| JMeter 5.6.3, 10 de diciembre de 2026 a las 10:52 (Ecuador) | Disponibilidad API y catálogo respondieron HTTP 200. JMeter registró `success=true` para ambas solicitudes, con 47 ms y 1517 ms respectivamente. Total de 2 muestras y 0 errores | `54-jmeter-resultados.png`, `54-jmeter-20261210-105211.jtl` y `54-jmeter-20261210-105211-reporte/` |

Jorge confirmó el commit `f758c6f` de la copia probada en Windows. El frontend se sirvió en `http://localhost:5173` y el backend en el puerto `3001`. La ejecución de Postman se limitó a Health. La ejecución de JMeter fue de un usuario y una iteración. La validación completa de los casos de Qase y la medición de HUC-001 corresponden a las etapas de ejecución.

## Dependencias que faltan

- Incluir el enlace de Qase en la #54 y verificar los IDs de las suites restantes para completar la matriz de trazabilidad.
- Confirmar con el equipo el alcance condicional de fotografías y revisar los casos preparados a partir de los criterios de Emilio.
- Adjuntar las evidencias a la #54 y solicitar revisión de otro integrante.

## Registro de apoyo

Se utilizó ChatGPT/Codex para revisar el repositorio, proponer casos derivados de las HU existentes y preparar los archivos de las herramientas. Jorge y el revisor del equipo deben validar contenido, alcance, importación y resultados antes de aprobarlos.
