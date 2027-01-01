## Purpose

Define las reglas de validación de calendario y unicidad al crear o duplicar semanas para impedir semanas con rangos de fechas duplicados o días que excedan la duración real del mes.

## ADDED Requirements

### Requirement: Prevención de semanas duplicadas con el mismo rango de fechas
El sistema SHALL impedir crear o duplicar una semana si ya existe otra semana registrada con el mismo rango de fechas en el mismo año y mes (comparación normalizada insensible a mayúsculas, espacios extra o ceros a la izquierda en los días).

#### Scenario: Intento de crear una semana con rango ya existente
- **WHEN** el usuario intenta crear una semana con el rango `"13 al 19 de diciembre"` en `2026` cuando esa semana ya existe
- **THEN** el sistema MUST rechazar la operación, mantener sin cambios el listado de semanas y mostrar un mensaje de error claro en español indicando que ya existe una semana con ese rango

#### Scenario: Intento de duplicar una semana manteniendo el mismo rango
- **WHEN** el usuario intenta duplicar la semana `"13 al 19 de diciembre"` con el mismo rango `"13 al 19 de diciembre"` (o variante equivalente como `"13  al  19 de Diciembre"`) en el mismo año y mes
- **THEN** el sistema MUST bloquear la duplicación y mostrar un mensaje de error claro

### Requirement: Validación de días dentro de los límites reales del calendario
El sistema SHALL validar los días de inicio y fin al crear o duplicar una semana de acuerdo con el calendario real del año y mes correspondientes, rechazando días menores a `1` o mayores a la cantidad real de días del mes (incluyendo años bisiestos para febrero).

#### Scenario: Día fuera del límite del mes (ej. 30 de febrero o 32 de diciembre)
- **WHEN** el usuario intenta crear o duplicar una semana con un rango que incluye un día inexistente en el mes (por ejemplo `"25 al 30 de febrero"` en `2026` o `"28 al 32 de diciembre"`)
- **THEN** el sistema MUST rechazar la creación y mostrar un mensaje indicando el máximo de días válidos del mes correspondiente

#### Scenario: Semana válida que cruza fin de mes
- **WHEN** el usuario crea o duplica una semana cuyo rango cruza de un mes al siguiente con días válidos en cada mes (por ejemplo `"29 de noviembre al 05 de diciembre"` o `"27 de diciembre al 01 de enero"`)
- **THEN** el sistema MUST aceptar el rango si no está duplicado y guardar la semana correctamente

#### Scenario: Rango invertido dentro del mismo mes
- **WHEN** el usuario intenta crear una semana dentro del mismo mes donde el día de inicio es mayor que el día de fin (por ejemplo `"20 al 15 de diciembre"`)
- **THEN** el sistema MUST rechazar la operación y mostrar un mensaje indicando que la fecha de inicio no puede ser posterior a la fecha de fin
