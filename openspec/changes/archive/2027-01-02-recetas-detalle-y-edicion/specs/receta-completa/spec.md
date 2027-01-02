## Purpose

Define el comportamiento observable de la vista RecetaCompleta para consultar los ingredientes y pasos de preparación de una receta con límites proporcionales de altura y scroll interno, acceso a edición y estado condicional de respaldo en Google Drive.

## ADDED Requirements

### Requirement: Encabezado, título y navegación de RecetaCompleta
La pantalla `RecetaCompleta` SHALL utilizar `AppHeader` en variante `with-back`, mostrar el título de la receta en tipografía Fredoka Bold (`#1B2CC1` en Light / acento en Dark) y mantener visible la barra inferior flotante (`FloatingTabBar`) con la pestaña `Recetas` resaltada.

#### Scenario: Apertura de una receta existente
- **WHEN** el usuario abre una comida que tiene `recetaId` vinculado o selecciona una receta desde la pestaña `Recetas`
- **THEN** la aplicación MUST mostrar `RecetaCompleta` con el botón atrás en `AppHeader`, el nombre de la receta en Fredoka Bold y `Recetas` activa en la barra inferior flotante

### Requirement: Secciones Ingredientes y Preparación con altura máxima del 40% y scroll interno
Las secciones `"Ingredientes"` y `"Preparación"` en `RecetaCompleta` SHALL acotar cada contenedor a una altura máxima del `40%` del alto disponible de la vista y SHALL habilitar desplazamiento vertical interno cuando el contenido exceda dicho límite, manteniendo ambas secciones accesibles en pantalla.

#### Scenario: Receta con múltiples ingredientes y pasos
- **WHEN** la receta contiene más ingredientes o pasos de los que caben en el 40% del alto disponible
- **THEN** cada tarjeta (`Ingredientes` y `Preparación`) MUST conservar una altura máxima del 40% del área útil y permitir scroll interno independiente sin ocultar la otra sección

#### Scenario: Visualización de ingredientes y pasos numerados
- **WHEN** se renderiza una receta con 4 ingredientes y 3 pasos
- **THEN** la tarjeta `Ingredientes` MUST mostrar el contador `"4 artículos"`, el nombre de cada ingrediente y su badge de cantidad/unidad, y la tarjeta `Preparación` MUST mostrar cada paso con su número en badge circular

### Requirement: Botón Editar receta y etiqueta condicional de Google Drive
La pantalla `RecetaCompleta` SHALL mostrar el botón `"Editar receta"` dentro de `BottomBlurDock` para navegar a `RecetaCompletaEditarComplementar`, y SHALL mostrar debajo del botón la etiqueta `"Receta sincronizada correctamente en Google Drive"` únicamente cuando el respaldo en Google Drive esté habilitado en `Ajustes`.

#### Scenario: Respaldo en Google Drive desactivado en Ajustes
- **WHEN** la preferencia `driveBackupEnabled` está en `false`
- **THEN** la etiqueta `"Receta sincronizada correctamente en Google Drive"` MUST NOT renderizarse debajo de `"Editar receta"`

#### Scenario: Respaldo en Google Drive activado en Ajustes
- **WHEN** la preferencia `driveBackupEnabled` está en `true`
- **THEN** la etiqueta `"Receta sincronizada correctamente en Google Drive"` MUST renderizarse con ícono de nube debajo del botón `"Editar receta"`
