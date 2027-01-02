## Context

Ver `proposal.md` (*Why* y *What Changes*) y las especificaciones en `specs/comida-form-modal/spec.md` y `specs/ingrediente-form-modal/spec.md`.

Estado actual del código:
- `src/app/(tabs)/semana/[id].tsx` usa actualmente `AddMealPlaceholderModal` al tocar el botón `+`.
- `useSemanasStore.ts` ya implementa `addComida` y `removeComida` persistidos en `AsyncStorage`, pero falta `updateComida` para soportar edición de una comida existente.
- `src/types/mandadito.ts` ya define `UnidadMedida`, `GrupoCompra`, `IngredienteItem`, `ComidaSlot` y `TipoComida`.
- `AGENTS.md` exige que todos los modales usen `BlurView` (`intensity={16}`) + scrim sutil y se cierren tanto con botón `X` como al tocar fuera del contenido.

## Goals / Non-Goals

**Goals:**
- Construir un flujo modal limpio de dos niveles (`MealFormModal` → `IngredientFormModal`) que funcione sin problemas en iOS y Android (incluyendo `KeyboardAvoidingView` y gestos `ReanimatedSwipeable` dentro de un `<Modal>`).
- Mantener la lista de ingredientes dentro de `MealFormModal` con altura fija (`height: 248`) y `ScrollView` interno (`nestedScrollEnabled`), evitando que el bottom sheet crezca indefinidamente o desplace los controles superiores.
- Aislar la normalización y validación de cantidades decimales (`,`, `.`, `> 0`) en un módulo puro `src/utils/ingredientValidation.ts` fácilmente verificable con tests unitarios.
- Mantener 100% desacoplado el puerto `BackupStoragePort` (sin tocar Google Drive ni Auth).

**Non-Goals:**
- Crear nuevos platillos complementarios inline desde el selector de complementos.
- Modificar `AppHeader`, `FloatingTabBar` o `BottomBlurDock`.

## Decisions

### 1. Gestos (`ReanimatedSwipeable`) dentro de `<Modal>` en React Native
- **Decisión:** En Android, los gestos de `react-native-gesture-handler` dentro de un `<Modal>` nativo requieren envolver el contenido del modal en un `<GestureHandlerRootView style={{ flex: 1 }}>`. Envolveremos el contenedor raíz de `MealFormModal` con `GestureHandlerRootView` para que el *swipe-to-delete* en `IngredientRowItem` funcione de manera idéntica en iOS y Android.
- **Alternativa considerada:** Usar `Animated.PanResponder` manual. Se descartó para mantener consistencia con `MealCard.tsx` (`ReanimatedSwipeable`) y aprovechar el stack ya instalado.

### 2. Apilamiento seguro de `IngredientFormModal` sobre `MealFormModal`
- **Decisión:** En iOS, abrir dos `<Modal>` nativos simultáneos puede fallar o bloquear la presentación del segundo modal. En lugar de montar dos `<Modal>` nativos apilados al mismo tiempo, renderizaremos `IngredientFormModal` como una capa/sheet interna superpuesta dentro del mismo `<Modal>` (o alternando visibilidad limpiamente preservando el estado del formulario en `MealFormModal`), logrando exactamente el efecto visual de `AgregarComida_agregarIngrediente.jpg` (donde el sheet de ingrediente aparece encima del sheet de comida atenuado con blur) con 0 bugs en iOS!
- **Alternativa considerada:** Dos `<Modal visible={...}>` anidados. Se descartó porque en iOS UIKit rechaza presentar un segundo `UIViewController` modal mientras el primero está activo o en transición.

### 3. Normalización de decimales (`src/utils/ingredientValidation.ts`)
- **Decisión:** Crear `parseDecimalQuantity(raw: string): number | null` que:
  1. Elimina espacios y reemplaza comas `,` por puntos `.`.
  2. Verifica formato numérico válido (`/^\d+(\.\d+)?$/`).
  3. Convierte con `Number(...)` y valida `Number.isFinite(n) && n > 0`.
  - Crear `validateIngredientInput(...)` y `validateMealInput(...)` como funciones puras reutilizadas en la UI y verificables con Node `--experimental-strip-types`.

### 4. Selector de platillo complementario existente (`getAvailableComplementos`)
- **Decisión:** Añadir `getAvailableComplementos(semanas: SemanaPlan[], excludeComidaId?: string)` en `src/store/selectors.ts` que extrae platillos únicos existentes (`{ nombre, recetaId? }`) de las comidas registradas (y de un pequeño catálogo semilla si no hay otros, o únicamente los existentes en `semanas`, mostrando un mensaje claro si aún no hay otros platillos disponibles). Al pulsar `"Vincular +"`, se despliega una lista inline o sub-panel dentro del modal para elegir uno existente; al elegirlo, aparece el chip `"<Nombre> ×"` que desvincula al tocarse.

### 5. Etiquetas de `Unidad / presentación`
- **Decisión:** Mantener los valores exactos del tipo `UnidadMedida` (`'KG' | 'G' | 'Piezas' | 'L' | 'ML' | 'Lata' | 'Manojo' | 'Monto'`) y mapear la etiqueta visual de `'Monto'` a `'Monto ($)'` mediante un mapa `UNIDAD_LABELS` en `IngredientFormModal.tsx`, asegurando compatibilidad 100% con `MANDADITO_SPEC.md` / `docs/PRODUCT_SPEC.md` y la futura consolidación en *El Mandadito*.

## Risks / Trade-offs

- **[Conflicto de scroll entre lista fija de ingredientes y swipe-to-delete]** → Al estar `IngredientRowItem` dentro de un `ScrollView` de alto fijo (`height: 248`), un swipe sensible podría interferir con el scroll vertical. *Mitigación:* usar `friction={2}`, `leftThreshold={44}`, `rightThreshold={44}` y `nestedScrollEnabled`.
- **[Entrada decimal en teclados regionales ES-MX / ES-ES]** → Algunos teclados Android muestran coma `,` en lugar de punto `.` con `keyboardType="decimal-pad"`. *Mitigación:* aceptar dígitos, `.` y `,` al escribir y normalizar en `parseDecimalQuantity`.
