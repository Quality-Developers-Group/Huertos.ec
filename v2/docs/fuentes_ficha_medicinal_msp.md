# Ficha medicinal y advertencias (HU-016)

El JSON interno curado en #49 aporta los usos tradicionales, la cualidad andina y las referencias documentales. Contrastamos el nombre común, el nombre científico y la referencia de cada ficha publicada en Supabase con el JSON. Los 46 registros con ficha coincidieron en su referencia. Los Lineamientos documentan partes, formas de preparación y contraindicaciones tradicionales para algunas plantas. El resto se muestra con la clasificación disponible. [Lineamientos del MSP, anexos 2.1, 3 y 5](https://www.salud.gob.ec/wp-content/uploads/2022/09/MSP-Lineamientos-implementaci%D0%B2n-huertos-medicinales-PNA-2017-2.pdf).

La investigación anterior aporta el contraste de identidad, región y altitud. Sus herbarios, observaciones y trabajos agronómicos sustentan esos campos geográficos. Para advertencias sanitarias revisamos fuentes específicas. [Fuentes de región y altitud](fuentes_geografia_plantas_msp.md).

| Ficha | Contraste aplicado |
| --- | --- |
| Menta / Hierbabuena | Supabase tiene dos fichas llamadas Menta y Hierbabuena con el mismo nombre científico. El JSON cura Hierbabuena. El MSP menciona «menta» por nombre común en su clasificación y reúne ambas en la columna caliente. Kew registra «yerbabuena» como nombre de *Mentha spicata*. La ficha de Menta atribuye la clasificación al nombre común del MSP y omite preparación, dosis y partes medicinales. [MSP, p. 73](https://www.salud.gob.ec/wp-content/uploads/2022/09/MSP-Lineamientos-implementaci%D0%B2n-huertos-medicinales-PNA-2017-2.pdf#page=74), [Kew](https://www.kew.org/plants/spearmint). |
| Achiote | El JSON recoge un uso posparto. La ficha muestra primero la advertencia de atención urgente para el sangrado abundante después del parto. [OMS, guía de hemorragia posparto](https://www.who.int/publications/i/item/9789240115637/). |
| Manzanilla | La ficha incorpora el riesgo de alergia y las interacciones notificadas con warfarina. [NCCIH, fichas de manzanilla](https://www.nccih.nih.gov/health/chamomile). |
| Yuca | La documentación geográfica corrobora la identidad. La OMS documenta compuestos que liberan cianuro en la yuca y datos sobre las hojas. La ficha advierte sobre la ingestión de jugo de hojas crudas. [OMS, documento sobre cianuro, tabla 3](https://www.who.int/docs/default-source/wash-documents/wash-chemicals/cyanide-background-document.pdf#page=12). |
| Chirimoya | La documentación previa corrobora la identidad y las localidades. Un reporte sobre la misma especie documenta lesiones corneales por exposición al extracto de semillas. [Haro et al., 2008](https://paperity.org/p/190922888/ulceras-corneales-producidas-por-el-macerado-de-semillas-de-chirimoya-annona-cherimola). |

## Supabase y QA

Ejecutar [la migración 015](../backend/database/migrations/20261212_015_ficha_medicinal_menta.sql) en el SQL Editor, después de la carga del #52. Completa Menta si la ficha sigue vacía y conserva cualquier ficha con fuente ya registrada. La historia original se escribió para 29 plantas. Al verificar Supabase había 31 activas y 16 de consulta.

En **Catálogo de plantas → Ver ficha → Uso medicinal**, comprobar Achiote para preparación y advertencia, Menta para clasificación y ausencia de receta, y Chirimoya como ficha de consulta. El caso [QA-V201](qa54/catalogo.md) también pide revisar el listado y el detalle de plantas mediante la API. La ficha distingue las precauciones del registro tradicional de las advertencias contrastadas con fuentes sanitarias.
