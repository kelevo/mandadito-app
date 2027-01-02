## Purpose

Define el comportamiento observable de la vista RecetaCompletaEditarComplementar y sus modales de ingredientes y pasos, cubriendo tanto el Camino 1 (nutrir una comida sin receta) como el Camino 2 (editar una receta existente) con persistencia local.

## ADDED Requirements

### Requirement: Soporte de los dos caminos (Camino 1 precargado y Camino 2 edición)
La vista `RecetaCompletaEditarComplementar` SHALL permitir editar una receta existente (`recetaId`) o crear una receta nueva precargada con el nombre y los ingredientes de una comida sin receta (`semanaId` y `comidaId`), vinculando automáticamente el nuevo `recetaId` a dicha comida al guardar.

#### Scenario: Camino 1 — Convertir comida sin receta en receta
- **WHEN** el usuario toca en `DetalleSemana` una comida que no tiene `recetaId`
- **THEN** la aplicación MUST abrir `RecetaCompletaEditarComplementar` precargada con el nombre y los ingredientes de esa comida
- **WHEN** el usuario agrega pasos de preparación y toca `"Guardar receta"`
- **THEN** el sistema MUST persistir la nueva receta en almacenamiento local, asignar su `recetaId` a la comida origen en la semana y navegar a `RecetaCompleta`

#### Scenario: Camino 2 — Editar una receta existente
- **WHEN** el usuario toca `"Editar receta"` desde `RecetaCompleta`
- **THEN** la aplicación MUST abrir `RecetaCompletaEditarComplementar` precargada con título, ingredientes y pasos actuales
- **WHEN** el usuario modifica ingredientes o pasos y toca `"Guardar receta"`
- **THEN** el sistema MUST actualizar la receta en almacenamiento local y reflejar los cambios en `RecetaCompleta`

### Requirement: Gestión de ingredientes reutilizando el modal de ingrediente
En `RecetaCompletaEditarComplementar`, la sección `"Ingredientes"` SHALL incluir un botón `+` para agregar nuevos ingredientes, permitir tocar cualquier ingrediente para editarlo y permitir eliminarlo mediante *swipe-to-delete*, reutilizando el contrato del modal de ingrediente (selección previa de unidad/presentación, máscaras dinámicas, decimales `> 0` y grupo exclusivo).

#### Scenario: Agregar y editar ingrediente dentro de una receta
- **WHEN** el usuario toca `+` en `"Ingredientes"`, selecciona unidad `KG`, captura nombre y cantidad `0.25` y guarda
- **THEN** el ingrediente MUST aparecer en la lista de ingredientes de la receta con su badge `"0.25 KG."`

### Requirement: Modal de agregar y editar pasos de preparación
La sección `"Pasos de preparación"` SHALL incluir un botón `+` que abre `StepFormModal` (con fondo blur, cierre en `X` y toque fuera), mostrando la numeración del paso (`Paso N`), validando que la descripción no esté vacía, permitiendo tocar un paso existente para editarlo y eliminarlo mediante *swipe-to-delete* con renumeración automática.

#### Scenario: Agregar un paso de preparación válido
- **WHEN** el usuario toca `+` en `"Pasos de preparación"`, escribe `"Sofreír la verdura y agregar los huevos batidos."` y toca `"Guardar paso"`
- **THEN** el paso MUST agregarse numerado al final de la lista de pasos

#### Scenario: Intento de guardar un paso vacío
- **WHEN** el usuario intenta guardar un paso con texto vacío o solo espacios
- **THEN** el modal MUST bloquear el guardado y mostrar un mensaje de validación claro en español
