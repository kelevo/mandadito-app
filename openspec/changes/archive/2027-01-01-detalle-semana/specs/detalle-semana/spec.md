## Purpose

Define el comportamiento observable de la pantalla DetalleSemana para consultar y gestionar las comidas de cada día de una semana seleccionada, incluyendo navegación diaria, indicadores visuales de receta y complemento, eliminación mediante swipe, dos caminos hacia recetas y acceso directo a El Mandadito.

## ADDED Requirements

### Requirement: Header contextual de la semana y retorno a Semanas
La pantalla `DetalleSemana` SHALL mostrar un botón circular de regreso (`arrow-back`) a la izquierda que navega de vuelta a `Semanas`, el logotipo oficial adaptativo `MandaditoLogo` centrado, la alerta interactiva de productos pendientes cuando la semana tenga surtido activo con productos pendientes, y el título formateado con el rango de fechas de la semana (ej. `"Semana del 13 al 19 de diciembre"`).

#### Scenario: Apertura de una semana existente
- **WHEN** el usuario navega a `DetalleSemana` para la semana `"13 al 19 de diciembre"`
- **THEN** la pantalla MUST mostrar el botón circular de regreso, el logo oficial centrado y el título `"Semana del 13 al 19 de diciembre"`

#### Scenario: Regreso a la vista Semanas
- **WHEN** el usuario toca el botón circular atrás en el encabezado
- **THEN** la aplicación MUST regresar a la vista principal `Semanas`

#### Scenario: Alerta interactiva de productos pendientes en DetalleSemana
- **WHEN** la semana seleccionada tiene `surtidoActivo` en `true` y 4 productos pendientes por surtir
- **THEN** la pantalla MUST mostrar la alerta `"Te faltan por surtir 4 productos en la semana actual"` y al tocarla MUST navegar a `/mandadito/[semanaId]`

### Requirement: Selector de días sincronizado con el encabezado diario
La pantalla `DetalleSemana` SHALL mostrar una fila horizontal de siete chips seleccionables (`Dom`, `Lun`, `Mar`, `Mié`, `Jue`, `Vie`, `Sáb`) donde el día activo se resalta con `#1B2CC1` y texto blanco, sincronizado con el encabezado grande en tipografía Fredoka Bold que muestra el nombre completo del día (`Domingo`–`Sábado`) y un botón circular `+` (`#7692FF`) a la derecha.

#### Scenario: Cambio de día seleccionado
- **WHEN** el usuario toca el chip `Mié` en el selector de días
- **THEN** el chip `Mié` MUST pasar a estado activo (`#1B2CC1` con texto blanco), el encabezado del día MUST actualizarse a `"Miércoles"` y el listado MUST mostrar únicamente las comidas asignadas a `Mié`

#### Scenario: Disparo del flujo de Agregar comida
- **WHEN** el usuario toca el botón circular `+` junto al nombre del día activo
- **THEN** la aplicación MUST abrir el modal/flujo de *Agregar comida* precargado con el identificador de la semana y el día seleccionados, respetando el fondo con blur ligero y cierre al tocar fuera o en el botón `X`

### Requirement: Tarjetas de comidas con indicadores de receta, complemento y estado vacío
La pantalla `DetalleSemana` SHALL renderizar una tarjeta por cada `ComidaSlot` del día seleccionado mostrando su `tipo` (`Desayuno`, `Comida`, `Cena`, etc.) y `nombre`, mostrando un ícono de archivo a la derecha únicamente cuando exista `recetaId`, una sub-línea con ícono de clip cuando exista `complementoNombre` (ej. `"Complemento: Sopa fría"`), y un estado vacío amigable cuando el día no tenga comidas.

#### Scenario: Comida con receta vinculada y comida con complemento
- **WHEN** el día seleccionado contiene una comida con `recetaId` definido y otra comida sin `recetaId` pero con `complementoNombre: "Sopa fría"`
- **THEN** la primera tarjeta MUST mostrar el ícono de archivo a la derecha y no mostrar sub-línea de complemento, y la segunda tarjeta MUST omitir el ícono de archivo y mostrar el ícono de clip con `"Complemento: Sopa fría"`

#### Scenario: Día sin comidas registradas
- **WHEN** el usuario selecciona un día que no tiene comidas asignadas
- **THEN** la pantalla MUST mostrar un estado vacío amigable con una acción directa para abrir el flujo de agregar comida para ese día

### Requirement: Eliminación de comidas mediante swipe-to-delete con persistencia local
Cada tarjeta de comida SHALL soportar deslizamiento horizontal hacia la izquierda o hacia la derecha para revelar la acción de eliminación en color de error (`#BA1A1A`) y eliminar la comida del día en el almacenamiento local persistente.

#### Scenario: Eliminar una comida deslizando la tarjeta
- **WHEN** el usuario desliza una tarjeta de comida hacia la izquierda o hacia la derecha y confirma/completa la eliminación
- **THEN** la comida MUST desaparecer inmediatamente de la lista del día y la eliminación MUST persistir tras reiniciar la aplicación

### Requirement: Navegación de dos caminos al tocar una comida
Al tocar una tarjeta de comida, la aplicación SHALL distinguir automáticamente si la comida ya tiene una receta vinculada o no y navegar con el contexto correspondiente.

#### Scenario: Toque en comida con receta vinculada (Camino 2)
- **WHEN** el usuario toca una tarjeta de comida que tiene `recetaId` definido
- **THEN** la aplicación MUST navegar a la ruta de receta en modo lectura/edición (`/receta/[recetaId]`) pasando el contexto de la semana y comida

#### Scenario: Toque en comida sin receta vinculada (Camino 1)
- **WHEN** el usuario toca una tarjeta de comida sin `recetaId`
- **THEN** la aplicación MUST navegar a la ruta de receta en modo creación precargada (`/receta/nueva`) pasando `semanaId` y `comidaId` para precargar los ingredientes de esa comida

### Requirement: CTA Ver mandadito y barra inferior flotante persistente
La pantalla `DetalleSemana` SHALL mostrar en la parte inferior el botón ancho redondeado `"Ver mandadito"` (`#7692FF`) dentro del contenedor con *background blur* (`BottomBlurDock`) junto con la barra inferior flotante de tres pestañas (`Semanas` activa, `Recetas`, `Ajustes`).

#### Scenario: Navegación al mandadito de la semana y pestaña Semanas activa
- **WHEN** el usuario visualiza `DetalleSemana`
- **THEN** la barra inferior flotante MUST permanecer visible con `Semanas` marcada como pestaña activa
- **WHEN** el usuario toca el botón `"Ver mandadito"`
- **THEN** la aplicación MUST navegar a `/mandadito/[semanaId]` correspondiente a la semana abierta
