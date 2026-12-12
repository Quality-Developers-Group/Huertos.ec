# Diseño del Producto — Versión 2

**Issue relacionado:** [#38 — `[DIS-V2-01]` Diseñar vistas V2 y actualizar arquitectura y MER](https://github.com/Quality-Developers-Group/Huertos.ec/issues/38)  
**Responsable:** Karen Mosquera (`2005Kamt`) · **Rol:** Diseñadora

Este documento presenta el Modelo Entidad-Relación físico de Supabase por dominios, los diagramas de secuencia de las diez historias de usuario base y las reglas de rangos y puntajes del juego.

---

## 1. Modelo Entidad-Relación (Supabase V2)

La base de datos en PostgreSQL (esquema `huertos` en Supabase) organiza las tablas en cuatro dominios funcionales. Las migraciones `001`–`012` construyen el esquema de forma incremental; las migraciones `008`–`012` son exclusivas de V2.

### 1.1. MER Completo — Esquema `huertos`

Visión general de todas las tablas del esquema con sus claves y relaciones principales.

![MER Completo — Esquema huertos](diagramas/mer_supabase.svg)

---

### 1.2. Dominio 1 — Identidad, Sesiones y Comunidad

Gestiona las cuentas (`usuario`), los perfiles excluyentes (`usuario_general` para jugadores, `usuario_ministerio` para supervisores MSP), la persistencia de sesiones (`sesion_usuario`) y la pertenencia al gremio (`miembro_gremio`). El rango es una columna `GENERATED ALWAYS` que se recalcula automáticamente al acumular puntos (migración `008`).

![Dominio 1 — Identidad, Sesiones y Comunidad](diagramas/mer_1_usuarios_gremios.svg)

---

### 1.3. Dominio 2 — Huerto y Configuración Física

Registra el espacio físico del gremio (`huerto`) georreferenciado, su altitud real (`altitud_msnm`, HU-018) obtenida de Open-Meteo al crear el gremio, y los catálogos de configuración verificados por el MSP en visitas presenciales (`revision_huerto`, HU-012): diseño, cerca, suelo, riego y abono.

![Dominio 2 — Huerto y Configuración Física](diagramas/mer_2_huerto_configuracion.svg)

---

### 1.4. Dominio 3 — Catálogo de Plantas Ecuatorianas

Almacena las especies nativas activas (`planta` con `catalogo_activo=true`) junto con sus rangos altitudinales (`altitud_minima`, `altitud_maxima`), región geográfica y el campo `uso_medicinal` en formato JSONB con preparación, indicaciones, calidad andina, contraindicaciones y aviso médico (HU-016, Lineamientos MSP 2017). Los filtros por región y piso altitudinal se calculan en cliente en ≤300 ms (HU-017).

![Dominio 3 — Catálogo de Plantas Ecuatorianas](diagramas/mer_3_catalogo_plantas.svg)

---

### 1.5. Dominio 4 — Zonas, Cultivos, Tareas y Evidencias

Registra las secciones del huerto (`zonas_huerto`), los ciclos de preparación lunar (`ciclos_zona`), los cultivos sembrados (`huerto_planta`) y las actividades del checklist (`tareas_huerto`, `participantes_tarea`). Incluye la tabla `evidencia_huerto` para las fotografías subidas por jugadores y revisadas por el MSP (HU-014/HU-015, alcance condicional). Los triggers `acreditar_recompensa_tarea` y `sincronizar_puntos_gremio` garantizan acreditación atómica e inmutable de puntos.

![Dominio 4 — Zonas, Cultivos, Tareas y Evidencias](diagramas/mer_4_cultivos_tareas.svg)

---

## 2. Diagramas de Secuencia — Historias Base (HU-001 a HU-010)

Los diagramas muestran el flujo entre la SPA React, el servidor Express (`v2/backend`) y la base de datos Supabase para cada historia implementada.

### HU-001 — Registro e Inicio de Sesión del Jugador

![Secuencia HU-001](diagramas/secuencia_01_registro_login.svg)

---

### HU-002 — Creación y Ubicación Real del Gremio

![Secuencia HU-002](diagramas/secuencia_02_crear_gremio.svg)

---

### HU-003 — Unirse a un Gremio con Código o QR

![Secuencia HU-003](diagramas/secuencia_03_unirse_gremio.svg)

---

### HU-004 — Consulta y Filtrado del Catálogo de Plantas

Incluye el flujo del detalle medicinal (HU-016) y los filtros por región y altitud (HU-017).

![Secuencia HU-004](diagramas/secuencia_04_catalogo_plantas.svg)

---

### HU-005 — Siembra por Parcelas y Verificación de Altitud

Incluye la advertencia no bloqueante de compatibilidad altitudinal (HU-018).

![Secuencia HU-005](diagramas/secuencia_05_siembra_parcela.svg)

---

### HU-006 — Consulta del Clima Actual y Fase Lunar

![Secuencia HU-006](diagramas/secuencia_06_clima_luna.svg)

---

### HU-007 — Completar Recordatorios, Cosechar y Subir de Rango

Incluye los triggers de acreditación atómica de puntos y la columna de rango `GENERATED ALWAYS`.

![Secuencia HU-007](diagramas/secuencia_07_cuidado_cosecha_puntos.svg)

---

### HU-008 — Ver Perfil del Jugador y Editar Habilidades

![Secuencia HU-008](diagramas/secuencia_08_perfil_habilidades.svg)

---

### HU-009 — Ver Miembros en Línea y Ranking de Gremios

![Secuencia HU-009](diagramas/secuencia_09_miembros_en_linea_ranking.svg)

---

### HU-010 — Edición de Descripción y Anuncios por Oficiales y Maestros

![Secuencia HU-010](diagramas/secuencia_10_editar_anuncios_gremio.svg)

---

## 3. Rangos y Puntajes del Juego

### 3.1. Rangos del Jugador (`usuario_general.rango`)

El rango es una columna `GENERATED ALWAYS AS` en PostgreSQL: se recalcula automáticamente al acumular puntos (migración `20261209_008_rango_jugador.sql`).

| Rango | Puntos | Privilegios en el Gremio |
| :--- | :---: | :--- |
| **Novato** | 0 – 50 | Rango inicial al registrarse. Participa en tareas básicas individuales del huerto. |
| **Aprendiz** | 51 – 120 | Participante activo que colabora en riegos, siembras y cosechas. |
| **Oficial** | 121 – 250 | Puede editar la descripción y publicar anuncios del gremio. |
| **Maestro** | > 250 | Máximo reconocimiento; coordina actividades y edita avisos. |

### 3.2. Actividades y Puntos Otorgados

Los puntos se definen en la tabla `actividades` (migración `001`) y se acreditan atómicamente al completar cada tarea.

| Actividad del Huerto | Modalidad | Puntos |
| :--- | :---: | :---: |
| **Retiro de maleza** | Individual | 15 |
| **Preparación de tierra** | Grupal | 30 por inscrito |
| **Siembra en parcela** | Individual | 30 |
| **Colocación de señalética** | Individual | 25 |
| **Riego de parcela** | Individual | 5 |
| **Aplicación de abono orgánico** | Grupal | 20 |
| **Limpieza integral del huerto** | Grupal | 30 por inscrito |
| **Ritual ancestral de agradecimiento** | Grupal (opcional) | 20 por inscrito |
| **Cosecha de cultivo maduro** | Individual | 35 |
| **Secado y almacenamiento** | Individual o Grupal | 20 |

---

## Declaración de apoyo con IA (Issue #38)

Se utilizó **Kiro** para generar los diagramas PlantUML de MER por dominio y los diagramas de secuencia de las diez historias base, tomando como fuente los archivos de migración SQL (`001`–`012`) en `v2/backend/database/migrations/` y las historias en `v2/docs/historias_usuario.md`. Los SVG se renderizaron desde el servidor oficial de PlantUML. La verificación de coherencia con `v2/docs/arquitectura.md` y el MER conceptual corresponde a `2005Kamt`.
