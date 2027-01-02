## Purpose

Define el comportamiento observable del modal/bottom sheet de Agregar y Editar comida dentro de una semana y día específicos, incluyendo selección de tipo, nombre validado, vinculación de complemento existente, gestión de ingredientes en un contenedor de alto fijo con scroll interno y swipe-to-delete, y persistencia local.

## ADDED Requirements

### Requirement: Creación y edición de comida con tipo y nombre validado
El modal de comida SHALL mostrar el contexto de semana y día activos, permitir elegir un tipo de comida (`Comida`, `Desayuno`, `Cena`, `Merienda`) y capturar el nombre del platillo, rechazando el guardado si el nombre está vacío o contiene solo espacios.

#### Scenario: Guardar una nueva comida válida
- **WHEN** el usuario selecciona el tipo `Comida`, escribe `"Pollo enchilado"`, agrega al menos un ingrediente y toca `"Guardar comida"`
- **THEN** el sistema MUST guardar la nueva comida en la semana y día activos, cerrar el modal y persistir el cambio en el almacenamiento local

#### Scenario: Intento de guardar sin nombre de comida
- **WHEN** el usuario deja el campo `"Nombre de la comida"` vacío y toca `"Guardar comida"`
- **THEN** el sistema MUST bloquear el guardado, mantener el modal abierto y mostrar un mensaje de validación claro en español

### Requirement: Vinculación opcional de platillo complementario existente
El modal de comida SHALL permitir vincular de forma opcional un platillo complementario seleccionándolo únicamente de platillos o recetas existentes previamente (sin crear uno nuevo inline en este paso), y SHALL permitir desvincular el complemento seleccionado.

#### Scenario: Vincular y desvincular un complemento existente
- **WHEN** el usuario toca `"Vincular +"` y selecciona un platillo existente (ej. `"Sopa fría"`)
- **THEN** el modal MUST mostrar el chip activo del complemento con acción de cierre (`"Sopa fría ×"`)
- **WHEN** el usuario toca el chip del complemento para desvincularlo
- **THEN** el complemento MUST limpiarse sin eliminar el platillo original del catálogo

### Requirement: Lista de ingredientes con alto fijo, scroll interno, edición al tocar y swipe-to-delete
La sección `"Ingredientes"` dentro del modal de comida SHALL presentar los ingredientes temporales en un contenedor de alto fijo con desplazamiento vertical interno (dimensionado para mostrar 3 a 4 elementos visibles sin expandir ni desplazar todo el modal), permitiendo tocar cualquier ingrediente para editarlo en el modal de ingrediente y deslizarlo izquierda/derecha para eliminarlo de la lista temporal.

#### Scenario: Editar ingrediente existente al tocar su tarjeta
- **WHEN** el usuario toca la tarjeta de un ingrediente en la lista temporal (ej. `"Cebolla — 0.5 KG"`)
- **THEN** el sistema MUST abrir el modal de ingrediente en modo edición precargado con sus valores actuales y actualizar la tarjeta al guardar

#### Scenario: Eliminar ingrediente mediante swipe izquierda o derecha
- **WHEN** el usuario desliza la tarjeta de un ingrediente hacia la izquierda o hacia la derecha
- **THEN** el sistema MUST eliminar el ingrediente de la lista temporal del modal sin afectar otras comidas

### Requirement: Comportamiento consistente de cierre y blur del modal
El modal de comida SHALL renderizarse sobre un fondo con *blur* ligero (`intensity={16}` + scrim sutil) y SHALL cerrarse tanto al tocar el botón circular `X` como al tocar fuera del contenido del bottom sheet.

#### Scenario: Cierre tocando fuera del modal o en X
- **WHEN** el usuario toca el área difuminada fuera del bottom sheet o el botón circular `X`
- **THEN** el modal MUST cerrarse sin guardar cambios no confirmados
