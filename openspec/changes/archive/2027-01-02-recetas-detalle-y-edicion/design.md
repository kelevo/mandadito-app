## Context

Ver `proposal.md` (*Why* y *What Changes*) y las especificaciones en `specs/`.

Estado actual del repositorio:
- `src/app/receta/[id].tsx` es actualmente un placeholder fuera de `(tabs)` (sin `FloatingTabBar`).
- `src/app/(tabs)/recetas.tsx` es un placeholder sin store de recetas.
- `MealCard.tsx` usa `Alert.alert` nativo para confirmar eliminación y tanto `MealCard.tsx` como `IngredientRowItem.tsx` renderizan la acción roja `#BA1A1A` al ras del borde de la tarjeta redondeada, dejando ver un pequeño triángulo/hueco en las esquinas curvas al deslizar.
- `IngredientFormModal.tsx` ya implementa selección previa obligatoria de `Unidad / presentación`, máscaras dinámicas (`$1,234.55`, `KG.`, `L.`, `Piezas`), decimales `> 0` y grupo exclusivo, pero actualmente se renderiza como overlay absoluto dentro de `MealFormModal`. Para reutilizarlo también desde `RecetaCompletaEditarComplementar` (pantalla normal, no `<Modal>`), podemos soportar un prop opcional `useNativeModal?: boolean` (default `false` cuando se apila dentro de `MealFormModal`, y `true` cuando se abre desde una pantalla normal como `RecetaCompletaEditarComplementar`!).

## Goals / Non-Goals

**Goals:**
- Unificar la lógica de *swipe-to-delete* sin huecos visuales y la confirmación temática en dos componentes reutilizables (`SwipeableDeleteRow` y `ConfirmDeleteModal`) usados en toda la app.
- Implementar `useRecetasStore` persistido en `AsyncStorage` con datos semilla alineados a `RecetaCompleta.jpg` y `seedData.ts`.
- Mantener `AppHeader` (`with-back`) y `FloatingTabBar` (`Recetas` activa) + `BottomBlurDock` en `RecetaCompleta` y `RecetaCompletaEditarComplementar`.
- Respetar el límite de `maxHeight: 40%` del alto útil de la pantalla para `Ingredientes` y `Preparación` en `RecetaCompleta` con scroll interno independiente.

**Non-Goals:**
- Sincronización real con Google Drive o autenticación OAuth.
- Reordenamiento drag-and-drop de pasos (se mantienen ordenados secuencialmente con alta/edición/eliminación y renumeración automática).

## Decisions

### 1. Rutas de Recetas dentro de `(tabs)` para mantener `FloatingTabBar` visible
- **Decisión:** Mover `src/app/receta/[id].tsx` → `src/app/(tabs)/receta/[id].tsx` y crear `src/app/(tabs)/receta/editar.tsx`, declarando ambas con `href: null` en `src/app/(tabs)/_layout.tsx` y actualizando `FloatingTabBar.tsx`:
  - Añadir `'receta/[id]'` y `'receta/editar'` a `ROUTES_WITH_BOTTOM_DOCK`.
  - Marcar la pestaña `recetas` como `isFocused` cuando `activeRouteName` sea `'recetas'`, `'receta/[id]'` o `'receta/editar'`.
  - Cuando `/receta/nueva` se recibe con `mode=from-comida` (Camino 1 desde `DetalleSemana`), `src/app/(tabs)/receta/[id].tsx` redirige inmediatamente (o renderiza directamente) a `/receta/editar?semanaId=...&comidaId=...&mode=from-comida` para abrir el editor precargado en un solo paso.

### 2. Cálculo del 40% máximo para `Ingredientes` y `Preparación` en `RecetaCompleta`
- **Decisión:** Usar `useWindowDimensions()` restando el espacio ocupado por header (`AppHeader`), safe areas, título y `BottomBlurDock` para calcular `availableBodyHeight`, y aplicar `maxHeight: Math.round(availableBodyHeight * 0.4)` a cada tarjeta (`Ingredientes` y `Preparación`) con un `<ScrollView nestedScrollEnabled>` interno. Así ambas secciones conviven siempre en pantalla sin desbordar ni ocultarse detrás del `BottomBlurDock`.

### 3. Solapamiento sin huecos en `SwipeableDeleteRow.tsx`
- **Decisión:** Crear `src/components/common/SwipeableDeleteRow.tsx`:
  - Contenedor externo con `borderRadius` (default `16`) y `overflow: 'hidden'`.
  - Contenedor de tarjeta frontal con `zIndex: 2` y `borderRadius` idéntico.
  - Acciones izquierda y derecha con fondo `#BA1A1A` extendido hacia el interior de la tarjeta usando `marginRight: -borderRadius` (en acción izquierda, compensado con `paddingRight: borderRadius`) y `marginLeft: -borderRadius` (en acción derecha, compensado con `paddingLeft: borderRadius`). De este modo el fondo rojo siempre queda por detrás de las esquinas redondeadas de la tarjeta con **cero huecos visibles** durante todo el gesto.
  - Al dispararse `onSwipeableOpen`, abre `ConfirmDeleteModal`; al cancelar (o tocar fuera), ejecuta `swipeableRef.current?.close()` para devolver suavemente la tarjeta a su sitio.

### 4. Modal temático `ConfirmDeleteModal.tsx`
- **Decisión:** Crear `src/components/common/ConfirmDeleteModal.tsx` con `Modal transparent animationType="fade"`, `BlurView` (`intensity={16}`), scrim clickeable para cerrar, tarjeta centrada (`borderRadius: 24`, `colors.card`, `colors.borderSubtle`), ícono `delete-outline` en badge suave `#BA1A1A`, título y descripción en `Fredoka`, y dos botones pill (`Cancelar` con borde `colors.border` y `Eliminar` en `#BA1A1A` con texto blanco).

### 5. Reutilización de `IngredientFormModal` en pantallas normales y dentro de modales
- **Decisión:** Añadir la prop opcional `wrapInModal?: boolean` (default `false`) a `IngredientFormModal.tsx`: cuando es `false` (dentro de `MealFormModal`), se renderiza como overlay interno evitando doble `<Modal>` en iOS; cuando es `true` (en `RecetaCompletaEditarComplementar`), se envuelve en `<Modal visible={visible} transparent animationType="slide">` con `GestureHandlerRootView`.

### 6. Vinculación bidireccional en Camino 1 (`linkRecetaToComida`)
- **Decisión:** Añadir `linkRecetaToComida(semanaId, comidaId, recetaId, updatedIngredientes, updatedNombre?)` en `useSemanasStore.ts` para que al guardar una nueva receta nacida de una comida sin receta, la tarjeta en `DetalleSemana` muestre automáticamente el ícono de archivo (`recetaId`) y conserve sincronizados sus ingredientes.

## Risks / Trade-offs

- **[Altura disponible en pantallas pequeñas (ej. iPhone SE)]** → Si el 40% del alto útil resulta ajustado, un `minHeight` excesivo podría causar recorte. *Mitigación:* usar `maxHeight` (no `height` fija) en `RecetaCompleta` para que las tarjetas se ajusten al contenido cuando tienen pocos elementos y solo activen scroll interno al superar el 40%.
- **[Swipe dentro de ScrollView en pantallas de edición]** → Configurar `friction={2}` y `leftThreshold={48}` / `rightThreshold={48}` en `SwipeableDeleteRow` para distinguir con claridad scroll vertical vs. swipe horizontal.
