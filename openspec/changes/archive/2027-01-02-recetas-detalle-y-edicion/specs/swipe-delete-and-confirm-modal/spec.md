## Purpose

Define la corrección transversal de la experiencia visual del gesto swipe-to-delete sin huecos en esquinas redondeadas y el modal temático propio de Mandadito para confirmar eliminaciones en toda la aplicación.

## ADDED Requirements

### Requirement: Solapamiento limpio entre tarjeta redondeada y fondo de eliminación en swipe-to-delete
Todos los elementos con *swipe-to-delete* en la aplicación (comidas en `DetalleSemana`, ingredientes en `MealFormModal`, e ingredientes y pasos en `RecetaCompletaEditarComplementar`) SHALL solapar sutilmente la tarjeta deslizada por encima del fondo rojo de eliminación (`#BA1A1A`) de modo que nunca se muestre un hueco o corte blanco entre las esquinas redondeadas de la tarjeta y el contenedor de la acción de borrado.

#### Scenario: Deslizamiento horizontal izquierda o derecha de una tarjeta redondeada
- **WHEN** el usuario desliza parcialmente o completamente una tarjeta con bordes redondeados hacia la izquierda o hacia la derecha
- **THEN** la tarjeta MUST permanecer visualmente por encima (`zIndex`) del fondo `#BA1A1A` sin exponer huecos en las esquinas curvas

### Requirement: Modal temático de confirmación de eliminación de Mandadito
Toda confirmación de eliminación disparada por *swipe-to-delete* SHALL mostrarse mediante un modal temático propio de Mandadito que respete los tokens Light/Dark, tipografía Fredoka, bordes redondeados, ícono de `MaterialIcons`, fondo con blur ligero (`intensity={16}`) y cierre al tocar fuera o en `"Cancelar"`, reemplazando cualquier alerta nativa del sistema operativo.

#### Scenario: Confirmar o cancelar eliminación en modal temático
- **WHEN** el usuario completa el gesto *swipe-to-delete* sobre una comida, ingrediente o paso
- **THEN** la aplicación MUST mostrar el modal temático de confirmación con el nombre del elemento y botones `"Cancelar"` y `"Eliminar"` (`#BA1A1A`)
- **WHEN** el usuario toca `"Cancelar"` o toca fuera del modal
- **THEN** el modal MUST cerrarse y el elemento deslizado MUST regresar a su posición original sin eliminarse
- **WHEN** el usuario toca `"Eliminar"`
- **THEN** el modal MUST cerrarse y el elemento MUST eliminarse inmediatamente
