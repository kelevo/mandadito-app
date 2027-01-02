## Why

En `DetalleSemana` los dos caminos al tocar una comida (con `recetaId` vs. sin `recetaId`) apuntan actualmente a una pantalla placeholder (`src/app/receta/[id].tsx`), por lo que el usuario aún no puede consultar recetas completas ni nutrir o editar ingredientes y pasos de preparación. Además, las tarjetas con *swipe-to-delete* presentan un pequeño hueco visual en las esquinas redondeadas al deslizarse y utilizan `Alert.alert` nativo en lugar de un modal temático acorde a la identidad visual de Mandadito.

## What Changes

Tomando como referencia **`docs/PRODUCT_SPEC.md`** (Secciones 1, 2, 3, 5 y 6), **`AGENTS.md`** (Header `AppHeader`, Footer `FloatingTabBar` + `BottomBlurDock`, modales con `BlurView` y cierre al tocar fuera) y las capturas **`docs/figma-views/RecetaCompleta.jpg`** y **`docs/figma-views/RecetaCompletaEditarComplementar.jpg`**:

1. **Store persistente de Recetas (`useRecetasStore`):**
   - Implementar `src/store/useRecetasStore.ts` con Zustand + `AsyncStorage` (incluyendo receta semilla `receta-seed-huevos` alineada a `seedData.ts` y `RecetaCompleta.jpg`), acciones `createReceta`, `updateReceta`, `deleteReceta` y vinculación automática de `recetaId` en `useSemanasStore` al guardar una receta creada desde una comida sin receta (Camino 1).
2. **Vista `RecetaCompleta` (`src/app/(tabs)/receta/[id].tsx`):**
   - `AppHeader variant="with-back"`, título de la receta en Fredoka Bold (`#1B2CC1`) y `FloatingTabBar` visible con la pestaña `Recetas` activa.
   - Sección `Ingredientes` (con conteo `N artículos`, filas con divisores y badges de cantidad/unidad) con **altura máxima del 40% del alto disponible** y scroll interno cuando se requiera.
   - Sección `Preparación` (pasos numerados con badges circulares) con **altura máxima del 40% del alto disponible** y scroll interno cuando se requiera.
   - Botón `"Editar receta"` dentro de `BottomBlurDock` navegando a la vista de edición.
   - Label de respaldo debajo de `"Editar receta"` (`"Receta sincronizada correctamente en Google Drive"`) visible **únicamente** cuando la preferencia `driveBackupEnabled` esté activa en `Ajustes` (sin llamadas de red ni OAuth real).
3. **Vista `RecetaCompletaEditarComplementar` (`src/app/(tabs)/receta/editar.tsx`):**
   - Soporta tanto **Camino 1** (precargada con nombre e ingredientes de una comida sin `recetaId`, vinculándola al guardar) como **Camino 2** (edición de una receta existente).
   - Título editable/visible de la receta, sección `Ingredientes` con botón `+` (reutilizando `IngredientFormModal` con selección previa de unidad y máscaras dinámicas), sección `Pasos de preparación` con botón `+` y nuevo modal `StepFormModal` para agregar o editar pasos (numeración automática y validación de texto no vacío).
   - Soporte de toque para editar y *swipe-to-delete* en ingredientes y pasos, más botón `"Guardar receta"` en `BottomBlurDock`.
4. **Corrección transversal de Swipe-to-Delete y Confirmación Temática en toda la app:**
   - Crear `src/components/common/SwipeableDeleteRow.tsx` aplicando solapamiento controlado (`zIndex` + margen negativo equivalente al radio de borde) para que la tarjeta deslizada cubra el borde interno del fondo rojo `#BA1A1A` sin huecos ni cortes visibles en las esquinas redondeadas.
   - Crear `src/components/common/ConfirmDeleteModal.tsx` (modal temático Light/Dark con `BlurView` `intensity={16}`, tipografía Fredoka, ícono `MaterialIcons`, bordes redondeados y cierre al tocar fuera) reemplazando `Alert.alert` en `MealCard.tsx` y aplicándolo de forma uniforme en todas las eliminaciones por swipe (comidas, ingredientes y pasos).
5. **Documentación y entrega:**
   - Actualizar `README.md` y la sección de `AGENTS.md` (convención de `SwipeableDeleteRow` + `ConfirmDeleteModal`).
   - Al concluir la implementación, entregar título conciso y descripción lista para el Merge Request.

### Alcance (In Scope / Out of Scope)

- **In Scope:**
  - `src/store/useRecetasStore.ts` + método `linkRecetaToComida` en `src/store/useSemanasStore.ts`.
  - Vistas `src/app/(tabs)/receta/[id].tsx` (`RecetaCompleta`) y `src/app/(tabs)/receta/editar.tsx` (`RecetaCompletaEditarComplementar`), moviendo la ruta placeholder fuera del stack raíz para mantener `FloatingTabBar` visible con `Recetas` activa.
  - Listado básico de recetas guardadas en `src/app/(tabs)/recetas.tsx` para poder abrir cualquier receta desde la pestaña `Recetas`.
  - Modal reutilizable `src/components/recetas/StepFormModal.tsx` y reutilización de `IngredientFormModal.tsx`.
  - Componentes transversales `src/components/common/SwipeableDeleteRow.tsx` y `src/components/common/ConfirmDeleteModal.tsx`, aplicados en `MealCard.tsx`, `IngredientRowItem.tsx` y los listados de edición de recetas.
  - Actualización de `README.md` y `AGENTS.md`.
- **Out of Scope:**
  - Autenticación real con Google OAuth o subida/descarga real hacia Google Drive.
  - Generación inteligente con IA o filtrado avanzado por etiquetas de proteína.

## Capabilities

### New Capabilities

- `receta-completa`: Vista de lectura de receta completa con secciones `Ingredientes` y `Preparación` acotadas al 40% máximo del alto disponible con scroll interno, botón `Editar receta` y etiqueta condicional de sincronización en Google Drive según `Ajustes`.
- `receta-editor-y-modales`: Vista de edición y nutrición de recetas que soporta los dos caminos (Camino 1 precargada desde comida sin receta con vinculación automática, Camino 2 edición de receta existente), gestión de ingredientes (`IngredientFormModal`) y modal de pasos de preparación (`StepFormModal`).
- `swipe-delete-and-confirm-modal`: Componente transversal de *swipe-to-delete* sin huecos visuales en esquinas redondeadas y modal temático propio de Mandadito (Light/Dark, Fredoka, `BlurView`, `MaterialIcons`) en reemplazo de alertas nativas de confirmación de eliminación.

### Modified Capabilities

<!-- Ninguna especificación archivada en openspec/specs/ se elimina ni rompe; las rutas /receta/[id] siguen operando con el mismo contrato de parámetros. -->

## Impact

- **Nuevo store:** `src/store/useRecetasStore.ts` (`AsyncStorage`, clave `mandadito-recetas-v1`).
- **Rutas Expo Router:** mover `src/app/receta/[id].tsx` → `src/app/(tabs)/receta/[id].tsx`, crear `src/app/(tabs)/receta/editar.tsx`, actualizar `src/app/(tabs)/_layout.tsx`, `src/app/_layout.tsx`, `src/components/navigation/FloatingTabBar.tsx` y `src/app/(tabs)/recetas.tsx`.
- **Componentes nuevos y refactorizados:** `src/components/common/SwipeableDeleteRow.tsx`, `src/components/common/ConfirmDeleteModal.tsx`, `src/components/recetas/StepFormModal.tsx`, actualización de `MealCard.tsx` e `IngredientRowItem.tsx`.
- **Documentación:** `README.md` y `AGENTS.md`.
- **Dependencias:** ninguna dependencia nueva requerida.
