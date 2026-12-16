# Evaluación de Calidad en Uso (`HUC-005` — ISO/IEC 25019)

## 1. Contexto y metodología

Esta sección documenta los resultados de la evaluación de **Calidad en Uso** (`HUC-005`, Issue `#75` / `M3-06`) realizada el **16 de diciembre de 2026** sobre la versión V2 de **Huertos.ec** mediante un cuestionario breve en Google Forms aplicado tras el uso directo de la aplicación.

- **Formulario aplicado (público):** [Evaluación de Calidad en Uso — Huertos.ec (V2)](https://docs.google.com/forms/d/e/1FAIpQLSf281wco08odJJj9Tpo5dh4D1-f6I01nr5Utk_OwRqytEoRcQ/viewform?usp=header)
- **Participantes (`n = 3`):**
  - 2 participantes externos del laboratorio probando desde **Computador / Laptop**.
  - 1 evaluación en **Celular / Tablet** enfocada en simular la experiencia de un **adulto mayor** para detectar fricciones de legibilidad y fatiga visual.

---

## 2. Resumen cuantitativo de respuestas

| Pregunta / Dimensión | Respuestas (`n = 3`) | Detalle obtenido | Promedio / Cumplimiento |
| :--- | :---: | :--- | :---: |
| **1. Dispositivo utilizado** *(Cobertura de contexto)* | 3 | Computador / Laptop: **2 (66.7 %)** · Celular / Tablet: **1 (33.3 %)** | 2 tipos de dispositivo cubiertos |
| **2. Completar tareas principales de forma rápida y sin ayuda** *(Efectividad y eficiencia, 1–5)* | 3 | Puntajes: `3` (1 / 33.3 %), `4` (1 / 33.3 %), `5` (1 / 33.3 %) | **4.00 / 5** (80 %) |
| **3. Claridad, legibilidad y adaptación a pantalla** *(Accesibilidad y adaptabilidad, 1–5)* | 3 | Puntajes: `3` (1 / 33.3 %), `4` (1 / 33.3 %), `5` (1 / 33.3 %) | **4.00 / 5** (80 %) |
| **4. Identificación de contraindicaciones y aviso médico** *(Libertad de riesgo)* | 3 | *"Sí, se entiende claramente"*: **3 (100 %)** · *"Parcialmente / No lo vi"*: **0 (0 %)** | **100 %** sin incidentes de riesgo |
| **5. Satisfacción general y recomendación** *(Satisfacción percibida, 1–5)* | 3 | Puntajes: `4` (1 / 33.3 %), `5` (2 / 66.7 %) | **4.67 / 5** (**100 % ≥ 4**) |

### Respuestas individuales registradas

| Participante | Fecha/hora | Dispositivo | P2 (Tareas) | P3 (Legibilidad) | P4 (Aviso médico) | P5 (Satisfacción) |
| :--- | :--- | :--- | :---: | :---: | :--- | :---: |
| **Participante 1** *(simulación adulto mayor)* | 16/12/2026, 3:27 p. m. | Celular / Tablet | 3 | 3 | Sí, se entiende claramente | 4 |
| **Participante 2** *(usuario externo lab.)* | 16/12/2026, 3:27 p. m. | Computador / Laptop | 5 | 5 | Sí, se entiende claramente | 5 |
| **Participante 3** *(usuario externo lab.)* | 16/12/2026, 3:27 p. m. | Computador / Laptop | 4 | 4 | Sí, se entiende claramente | 5 |

---

## 3. Verificación frente a criterios de `HUC-005`

| Criterio ISO 25019 | Meta definida | Resultado observado | Estado |
| :--- | :--- | :--- | :---: |
| **Efectividad y eficiencia** | Tareas completadas sin asistencia; 0 bloqueos críticos | Promedio **4.00 / 5** (ninguna respuesta < 3) | Cumple |
| **Satisfacción percibida** | ≥ 80 % de respuestas satisfactorias (4 o 5) | **100 %** (3 de 3 con puntaje 4 o 5; promedio **4.67 / 5**) | Cumple |
| **Libertad de riesgo en salud** | 100 % identifica contraindicaciones y aviso de no sustitución médica | **100 %** (3 de 3 respondió *"Sí, se entiende claramente"*) | Cumple |
| **Cobertura de contexto** | Al menos 2 tipos de dispositivos reales (PC y celular/tableta) | **2 dispositivos** cubiertos (66.7 % PC, 33.3 % Celular/Tablet) | Cumple |

---

## 4. Hallazgo de usabilidad y mejora recomendada para V3

Durante la evaluación enfocada en la experiencia de una **persona mayor** (Participante 1, móvil), se identificó un punto débil específico en **legibilidad y confort visual** (puntaje `3/5` en P2 y P3):

- **Observación:** la tipografía de estilo retro/pixelado empleada en tarjetas y formularios, combinada con la densidad de elementos en pantallas pequeñas, dificulta la lectura prolongada y puede generar **fatiga visual o sensación de mareo** en personas adultas mayores.
- **Mejora propuesta para V3:** incorporar un **modo de lectura accesible / alto contraste** (opción en *Ajustes* para alternar a una fuente *sans-serif* estándar con mayor tamaño base y espaciado entre líneas).

---

## 5. Evidencia visual de Google Forms

**Resumen — Total de respuestas (`3`) y Preguntas 1 y 2:**

![Resumen de respuestas P1 y P2](capturas/calidad_en_uso/01_encuesta_resumen_p1_p2.png)

**Resumen — Preguntas 3 y 4:**

![Resumen de respuestas P3 y P4](capturas/calidad_en_uso/02_encuesta_resumen_p3_p4.png)

**Resumen — Preguntas 4 y 5:**

![Resumen de respuestas P4 y P5](capturas/calidad_en_uso/03_encuesta_resumen_p4_p5.png)
