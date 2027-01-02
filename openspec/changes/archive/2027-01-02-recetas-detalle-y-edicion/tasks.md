## 1. Corrección Transversal de Swipe-to-Delete y Modal Temático

- [x] 1.1 Crear `src/components/common/ConfirmDeleteModal.tsx` (modal temático Light/Dark con `BlurView` `intensity={16}`, tipografía Fredoka, ícono `MaterialIcons`, bordes redondeados y cierre en `Cancelar` o al tocar fuera) y `src/components/common/SwipeableDeleteRow.tsx` (solapamiento limpio con `zIndex` y margen negativo igual al `borderRadius` para eliminar huecos en esquinas redondeadas).
- [x] 1.2 Refactorizar `src/components/detalle-semana/MealCard.tsx` e `src/components/detalle-semana/IngredientRowItem.tsx` para usar `SwipeableDeleteRow` + `ConfirmDeleteModal` (eliminando `Alert.alert` nativo), verificando tipos con `npx @expo/agent-cli typecheck`.

## 2. Store Persistente de Recetas y Vinculación con Comidas

- [x] 2.1 Crear `src/store/useRecetasStore.ts` persistido en `AsyncStorage` (`mandadito-recetas-v1`) con semilla inicial idempotente (`receta-seed-huevos` con los ingredientes y pasos de `RecetaCompleta.jpg`), `createReceta`, `updateReceta`, `deleteReceta`, y añadir `linkRecetaToComida` en `src/store/useSemanasStore.ts`.

## 3. Modales de Receta (Pasos e Ingredientes Reutilizable)

- [x] 3.1 Añadir soporte opcional `wrapInModal?: boolean` en `src/components/detalle-semana/IngredientFormModal.tsx` para reutilizarlo tanto dentro de `MealFormModal` como desde `RecetaCompletaEditarComplementar` sin duplicar lógica.
- [x] 3.2 Crear `src/components/recetas/StepFormModal.tsx` (agregar y editar pasos de preparación con numeración `Paso N`, validación de texto no vacío, `BlurView` `intensity={16}`, cierre en `X` y toque fuera, soporte Light/Dark).

## 4. Vistas RecetaCompleta, RecetaCompletaEditarComplementar y Navegación

- [x] 4.1 Mover `src/app/receta/[id].tsx` a `src/app/(tabs)/receta/[id].tsx`, actualizar `src/app/_layout.tsx`, `src/app/(tabs)/_layout.tsx` y `src/components/navigation/FloatingTabBar.tsx` para mantener `FloatingTabBar` visible con `Recetas` activa en `receta/[id]` y `receta/editar` (sin doble blur junto a `BottomBlurDock`).
- [x] 4.2 Implementar `RecetaCompleta` en `src/app/(tabs)/receta/[id].tsx` (`AppHeader variant="with-back"`, título Fredoka Bold, secciones `Ingredientes` y `Preparación` con `maxHeight: 40%` del alto disponible y scroll interno, redirección a `/receta/editar` en Camino 1, botón `"Editar receta"` y etiqueta condicional `"Receta sincronizada correctamente en Google Drive"` visible solo cuando `driveBackupEnabled === true`).
- [x] 4.3 Implementar `RecetaCompletaEditarComplementar` en `src/app/(tabs)/receta/editar.tsx` soportando Camino 1 (precargada desde comida sin receta con vinculación al guardar) y Camino 2 (edición de receta existente), secciones `Ingredientes` y `Pasos de preparación` con `+`, tap para editar, `SwipeableDeleteRow` + `ConfirmDeleteModal`, y actualizar `src/app/(tabs)/recetas.tsx` para listar las recetas guardadas y abrir `RecetaCompleta`.

## 5. Documentación, Verificación y Entrega

- [x] 5.1 Actualizar `README.md` (estructura de archivos) y `AGENTS.md` (convención de `SwipeableDeleteRow` y `ConfirmDeleteModal`).
- [x] 5.2 Ejecutar `npx @expo/agent-cli typecheck`, `npx @expo/agent-cli lint` y `npx @expo/agent-cli smoke --ios --route /receta/receta-seed-huevos` confirmando 0 errores y 0 advertencias; al finalizar, entregar título conciso y descripción lista para el Merge Request.
