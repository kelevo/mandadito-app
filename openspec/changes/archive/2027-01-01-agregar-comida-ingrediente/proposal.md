## Why

Actualmente la pantalla **DetalleSemana** (`src/app/(tabs)/semana/[id].tsx`) muestra un modal placeholder al presionar el botón `+`, por lo que el usuario aún no puede registrar nuevas comidas ni capturar o editar sus ingredientes desde la app. Implementar los modales completos de **Agregar / Editar comida** y **Agregar / Editar ingrediente** cierra el flujo principal de planeación diaria y alimenta con datos reales la futura consolidación de *El Mandadito*.

## What Changes

Tomando como referencia **`docs/PRODUCT_SPEC.md`** (Secciones 3, 5 y 6), **`AGENTS.md`** (Convenciones Visuales y de UI) y las capturas **`docs/figma-views/DetalleSemana_agregarComida.jpg`** y **`docs/figma-views/AgregarComida_agregarIngrediente.jpg`**:

1. **Modal / Bottom Sheet "Agregar / Editar comida" (`MealFormModal`):**
   - Reemplaza `AddMealPlaceholderModal` en `DetalleSemana`, precargando el contexto de semana y día activos (y soportando modo edición cuando se recibe un `ComidaSlot` existente).
   - Selector de tipo de comida (`Comida`, `Desayuno`, `Cena`, `Merienda`).
   - Input de nombre de la comida con validación de campo no vacío.
   - Sección opcional de platillo complementario (`¿Tiene platillo complementario? (opcional)`): permite vincular únicamente platillos/recetas existentes previamente en el almacenamiento local (sin creación inline) y desvincular el complemento seleccionado tocando el chip (`×`).
   - Sección `Ingredientes` con botón circular `+` (`#7692FF`) y **contenedor de alto fijo con scroll interno** (dimensionado para mostrar ~3–4 ingredientes visibles sin expandir ni scrollear todo el modal):
     - Tocar un ingrediente abre el mismo modal de ingrediente precargado en modo edición.
     - *Swipe* izquierda/derecha (`ReanimatedSwipeable` + fondo `#BA1A1A`) elimina el ingrediente de la lista temporal.
   - Botón `Guardar comida` que persiste la creación o edición en `useSemanasStore` (`AsyncStorage`).
   - Respeta las convenciones de `AGENTS.md`: `BlurView` (`intensity={16}`) + scrim, cierre con botón `X` y al tocar fuera del modal.

2. **Modal / Bottom Sheet "Agregar / Editar ingrediente" (`IngredientFormModal`):**
   - Reutilizable tanto para crear un ingrediente nuevo como para editar uno existente.
   - Input de nombre del ingrediente (validación no vacío).
   - Input numérico decimal (`Peso/piezas/monto` / `Cantidad`) que acepta decimales (`1.5`, `0.25`, `30`), normaliza coma `,` a punto `.` según locale y valida valor numérico `> 0`.
   - Selector de forma de adquisición/presentación (`Unidad / presentación`) con soporte para `KG`, `G`, `Piezas`, `L`, `ML`, `Lata`, `Manojo` y `Monto ($)` (mapeado a `'Monto'`).
   - Selector exclusivo de grupo de compra (solo uno activo a la vez: `Carnes`, `Lacteos`, `Frutas y verduras`, `General`, `Condimentos`, `Otro`).

3. **Extensión del store local (`useSemanasStore` y `selectors.ts`):**
   - Añadir `updateComida(semanaId, comidaId, updatedFields)` en `useSemanasStore.ts` para soportar edición completa de una comida existente junto con `addComida`.
   - Añadir selector puro `getAvailableComplementos(semanas, excludeComidaId?)` en `selectors.ts` que reúne platillos existentes únicos (nombre + opcional `recetaId`) para el selector de platillo complementario.

4. **Documentación y entrega:**
   - Actualizar `README.md` (estado `✅ Implementado` y `🚧 Roadmap`) al completar la implementación.
   - Al concluir `/openspec-apply-change`, entregar un título conciso y una descripción lista para el Merge Request.

### Alcance (In Scope / Out of Scope)

- **In Scope:**
  - `src/components/detalle-semana/MealFormModal.tsx` (crear y editar comida, selector de complemento existente y lista fija con scroll interno + swipe-to-delete).
  - `src/components/detalle-semana/IngredientFormModal.tsx` (crear y editar ingrediente con normalización decimal, unidad/presentación y grupo exclusivo).
  - `src/utils/ingredientValidation.ts` (normalización coma/punto y validación numérica `> 0` y de campos obligatorios).
  - Integración en `src/app/(tabs)/semana/[id].tsx` (retirando `AddMealPlaceholderModal.tsx`), extensión de `useSemanasStore.ts` (`updateComida`) y `selectors.ts` (`getAvailableComplementos`).
  - Soporte Light/Dark, tipografía Fredoka, `MaterialIcons` y actualización de `README.md`.
- **Out of Scope:**
  - Creación inline de nuevos platillos complementarios desde el modal de comida.
  - Autenticación real con Google OAuth o sincronización directa con Google Drive (el puerto `BackupStoragePort` permanece desacoplado).
  - Pantalla completa de *El Mandadito*, *Recetas* o generación inteligente con IA.

## Capabilities

### New Capabilities

- `comida-form-modal`: Modal/Bottom Sheet de creación y edición de comidas dentro de un día de la semana, con selector de tipo, nombre validado, vinculación/desvinculación de platillo complementario existente y lista de ingredientes en contenedor de alto fijo con scroll interno, tap para editar y swipe-to-delete.
- `ingrediente-form-modal`: Modal/Bottom Sheet reutilizable para crear y editar ingredientes con entrada decimal normalizada (coma/punto, `> 0`), selector de unidad/presentación (`KG`, `G`, `Piezas`, `L`, `ML`, `Lata`, `Manojo`, `Monto ($)`) y selector exclusivo de grupo de compra.

### Modified Capabilities

<!-- Ninguna especificación existente en openspec/specs/ cambia sus requisitos base; este cambio implementa el flujo completo detrás del disparador "+" ya especificado en detalle-semana. -->

## Impact

- **Componentes nuevos:** `src/components/detalle-semana/MealFormModal.tsx`, `src/components/detalle-semana/IngredientFormModal.tsx`, `src/components/detalle-semana/IngredientRowItem.tsx` (tarjeta con *swipe-to-delete* dentro del modal).
- **Componente retirado:** `src/components/detalle-semana/AddMealPlaceholderModal.tsx` (reemplazado por `MealFormModal.tsx`).
- **Utilidades y estado:** `src/utils/ingredientValidation.ts`, `src/store/useSemanasStore.ts` (`updateComida`), `src/store/selectors.ts` (`getAvailableComplementos`).
- **Pantalla y documentación:** `src/app/(tabs)/semana/[id].tsx`, `README.md`.
- **Dependencias:** no se requieren nuevos paquetes.
