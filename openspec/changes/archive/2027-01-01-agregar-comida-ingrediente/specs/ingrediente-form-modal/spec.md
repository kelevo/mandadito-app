## Purpose

Define el comportamiento observable del modal/bottom sheet reutilizable para agregar y editar ingredientes, incluyendo normalización de cantidades decimales, selección de unidad o presentación y selección exclusiva de grupo de compra.

## ADDED Requirements

### Requirement: Validación de nombre y cantidad decimal positiva
El modal de ingrediente SHALL requerir un nombre no vacío y una cantidad numérica estrictamente mayor a `0`, aceptando enteros y decimales (ej. `1.5`, `0.25`, `30`) y normalizando comas decimales (`,`) a punto (`.`) según el teclado regional del dispositivo.

#### Scenario: Captura de cantidad decimal con coma o punto
- **WHEN** el usuario escribe `"Piezas de pollo"` como nombre y `"1,5"` (o `"1.5"`) como cantidad
- **THEN** el sistema MUST normalizar la cantidad al número `1.5` y permitir guardar el ingrediente

#### Scenario: Cantidad inválida igual a cero, negativa o no numérica
- **WHEN** el usuario ingresa `"0"`, `""` o un texto no numérico en el campo de cantidad y toca `"Guardar ingrediente"`
- **THEN** el sistema MUST rechazar el guardado y mostrar un mensaje indicando que la cantidad debe ser mayor a `0`

### Requirement: Selector de unidad o presentación de compra
El modal de ingrediente SHALL proporcionar un selector de `"Unidad / presentación"` que soporte las unidades del dominio (`KG`, `G`, `Piezas`, `L`, `ML`, `Lata`, `Manojo`, `Monto` mostrado como `Monto ($)`).

#### Scenario: Selección de unidad de presentación
- **WHEN** el usuario abre el selector de `"Unidad / presentación"` y elige `Monto ($)` o `KG`
- **THEN** el valor seleccionado MUST reflejarse en el campo y persistirse en la propiedad `unidad` del `IngredienteItem`

### Requirement: Selector exclusivo de grupo de compra
El modal de ingrediente SHALL mostrar los seis grupos de compra (`Carnes`, `Lacteos`, `Frutas y verduras`, `General`, `Condimentos`, `Otro`) garantizando que exactamente un solo grupo pueda estar seleccionado a la vez.

#### Scenario: Cambio de grupo exclusivo
- **WHEN** el grupo `"Frutas y verduras"` está activo y el usuario toca `"Carnes"`
- **THEN** `"Carnes"` MUST pasar a estado activo (`#1B2CC1` con texto blanco) y `"Frutas y verduras"` MUST volver a estado inactivo

### Requirement: Reutilización del modal para creación y edición
El mismo modal de ingrediente SHALL soportar tanto la creación de un ingrediente nuevo (campos iniciales limpios con defaults seguros) como la edición de un ingrediente existente (campos precargados con su `nombre`, `cantidad`, `unidad` y `grupo`), cerrándose mediante botón `X` o toque fuera del contenido sobre fondo con blur ligero.

#### Scenario: Precarga en modo edición
- **WHEN** el modal se abre con un `IngredienteItem` existente (`{ nombre: "Limón", cantidad: 0.5, unidad: "KG", grupo: "Frutas y verduras" }`)
- **THEN** el título MUST reflejar modo edición (`"Editar ingrediente"`), los campos MUST mostrarse precargados y al guardar MUST conservar el `id` original del ingrediente
