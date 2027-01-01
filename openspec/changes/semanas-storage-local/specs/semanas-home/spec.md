## Purpose

Define el comportamiento observable de la pantalla principal Semanas, incluyendo la alerta de productos pendientes, el filtrado por año y mes con scroll clippeado, el listado de tarjetas semanales y la creación o duplicación de semanas.

## ADDED Requirements

### Requirement: Alerta superior interactiva de productos pendientes
La pantalla `Semanas` SHALL mostrar en la parte superior una alerta interactiva con borde y texto en color de error (`#BA1A1A`) cuando la semana actual tenga productos pendientes por surtir, indicando la cantidad exacta de productos pendientes.

#### Scenario: Semana actual con productos pendientes
- **WHEN** la semana actual tiene 4 ingredientes o artículos extra sin marcar como comprados
- **THEN** la pantalla MUST mostrar la alerta con el mensaje `"Te faltan por surtir 4 productos en la semana actual"`
- **WHEN** el usuario toca la alerta
- **THEN** la aplicación MUST navegar a la vista de `Mandadito` correspondiente a la semana actual

#### Scenario: Semana actual sin productos pendientes
- **WHEN** todos los ingredientes y extras de la semana actual están marcados como comprados (0 pendientes)
- **THEN** la alerta de productos pendientes MUST ocultarse o mostrar un estado positivo sin estilo de error

### Requirement: Selector fijo de año con meses en scroll horizontal clippeado
La pantalla `Semanas` SHALL mostrar un selector fijo de año a la izquierda (por ejemplo `2026`) seguido de una lista horizontal desplazable de meses del año seleccionado, contenida en un área con recorte (`overflow: hidden`) para que los chips de meses nunca se encimen sobre el selector de año ni sobrepongan texto.

#### Scenario: Cambio de mes seleccionado
- **WHEN** el usuario desplaza la barra horizontal de meses y selecciona un mes (por ejemplo `Diciembre`)
- **THEN** el chip del mes seleccionado MUST resaltarse con color activo (`#1B2CC1`) y texto blanco, y la lista inferior MUST filtrarse para mostrar únicamente las semanas de ese año y mes

#### Scenario: Cambio de año seleccionado
- **WHEN** el usuario toca el selector fijo de año y elige otro año disponible
- **THEN** el selector MUST actualizar el año visible y refrescar las semanas mostradas para el año y mes activos

### Requirement: Tarjetas de semanas ordenadas con color dinámico y estado
La pantalla `Semanas` SHALL listar las semanas del año y mes seleccionados en orden cronológico, diferenciando visualmente semanas completadas (`Completada`), pendientes (`Pendiente`) y la semana actual (resaltada con su color dinámico o color activo y resumen de comidas y productos por surtir).

#### Scenario: Visualización de estados de semana
- **WHEN** el mes seleccionado contiene semanas pasadas completadas, la semana actual y semanas futuras pendientes
- **THEN** las semanas completadas MUST mostrarse con estilo atenuado y etiqueta `Completada`, la semana actual MUST mostrarse destacada con el conteo de comidas y productos por surtir (ej. `"21 comidas | 4 productos por surtir"`), y las semanas futuras MUST mostrarse con etiqueta `Pendiente`

#### Scenario: Apertura de detalle o mandadito desde Semanas
- **WHEN** el usuario toca una tarjeta de semana
- **THEN** la aplicación MUST navegar hacia la ruta de detalle de esa semana (`semana/[id]`)
- **WHEN** el usuario toca el botón principal `Ver mandadito`
- **THEN** la aplicación MUST navegar hacia la vista de mandadito (`mandadito/[semanaId]`) de la semana actual (o la primera semana visible si no hay semana actual)

### Requirement: Creación y duplicación de semanas
La pantalla `Semanas` SHALL permitir al usuario crear una nueva semana vacía o duplicar una semana existente (copiando sus comidas e ingredientes con estado de compra reiniciado a no comprado) y asignarle un color dinámico del tema.

#### Scenario: Crear una nueva semana
- **WHEN** el usuario activa la acción para crear una semana e ingresa o confirma su rango de fechas
- **THEN** el sistema MUST agregar la nueva `SemanaPlan` al año y mes correspondientes con estado inicial `Pendiente`, persistirla localmente y mostrarla de inmediato en el listado

#### Scenario: Duplicar una semana existente
- **WHEN** el usuario elige duplicar una semana existente hacia una nueva semana destino
- **THEN** el sistema MUST crear una nueva `SemanaPlan` copiando las comidas e ingredientes de la semana origen con todos los `comprado` en `false`, generar nuevos identificadores únicos y persistir el resultado localmente
