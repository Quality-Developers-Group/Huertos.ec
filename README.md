# Huertos.ec — QualityDevelopersGroup

Juego web de huertos comunitarios medicinales. La segunda iteración incorpora requisitos funcionales y de calidad a partir de la retroalimentación de V1.

## Versiones y carpetas

| Contenido | Ubicación | Uso |
|---|---|---|
| Código V1 | `backend/` y `huertos-ecuador/` | Copia preservada de la etiqueta `v1.0` |
| Documentos V1 | `docs/` | Documentación de la primera entrega |
| Código V2 | `v2/backend/` y `v2/huertos-ecuador/` | Todos los cambios nuevos de implementación y pruebas |
| Documentos V2 | `v2/docs/` | Requisitos, arquitectura, herramientas, pruebas y gestión de la segunda entrega |
| Guía de desarrollo V2 | [v2/README.md](v2/README.md) | Configuración, variables, migraciones y pruebas |
| Pruebas V2 | [Huertos.ec V2](https://huertos-ec.netlify.app/) · [Guía para testers](v2/README_TESTERS.md) | Entorno desplegado de pruebas y recorrido guiado con cuenta de prueba |

Los cambios de V2 se revisan mediante ramas y PR contra main; la carpeta de la versión no sustituye el flujo de revisión. No editar el código V1 para implementar V2. No copiar node_modules, builds, archivos .env ni datos temporales al control de versiones.

## Inicio rápido V2

Requisitos: Node.js 24, pnpm 10 y PostgreSQL del proyecto. Crear `v2/backend/.env` usando `v2/backend/.env.example`, con las credenciales autorizadas del equipo. El archivo real permanece local. No se ejecutan migraciones automáticamente al crear esta copia.

Backend, desde la raíz del repositorio:

```powershell
cd v2/backend
pnpm install --frozen-lockfile
pnpm dev
```

Frontend, en otra terminal desde la raíz:

```powershell
cd v2/huertos-ecuador
pnpm install --frozen-lockfile
pnpm dev
```

Abrir la dirección localhost indicada por Vite. Los puertos predeterminados son 3001 y 5173; detener previamente los servidores V1 si usan esos mismos puertos.

## Verificación y documentación

Ejecutar `pnpm test` en `v2/backend/`. En `v2/huertos-ecuador/`, ejecutar `pnpm test`, `pnpm lint` y `pnpm build`. Quality CI usa exclusivamente esas rutas de V2 y PostgreSQL temporal para las pruebas de integración.

Instalar mkdocs-material y ejecutar `mkdocs build` o `mkdocs serve` desde la raíz. La configuración raíz publica `v2/docs/`; `.github/workflows/docs.yml` usa esa misma configuración.

## Tablero del equipo

[Kanban general de QualityDevelopersGroup](https://github.com/orgs/Quality-Developers-Group/projects/1). Es público para consulta y está vinculado a la pestaña Projects del repositorio. El equipo tiene permisos de edición; usar este tablero para el seguimiento de V2.

## Trabajo y entrega

[Gestión V2](v2/docs/gestion.md) · [Actividades e hitos](v2/docs/seguimiento-diciembre.md) · [Retroalimentación V1](v2/docs/retroalimentacion-v1.md)

Antes de fusionar: PR aprobado por otro integrante, Quality gate correcto y validación de QA. La etiqueta v1.0 permite recuperar la primera versión. v2.0 se crea al cierre de la segunda entrega, con sus evidencias, despliegue, video e informe.

Para desplegar V2, usar las raíces `v2/backend` y `v2/huertos-ecuador`. La reorganización no cambia por sí sola la configuración del hosting ni ejecuta SQL en Supabase.
