## Context

Ver `proposal.md` (*Why* y *What Changes*) y `specs/detalle-semana/spec.md` para los requisitos observables.

Estado actual del proyecto:
- `src/app/semana/[id].tsx` es actualmente un placeholder fuera del grupo `(tabs)`, por lo que al abrir una semana la barra inferior flotante (`FloatingTabBar`) desaparece.
- `useSemanasStore` (`src/store/useSemanasStore.ts`) maneja `createSemana` y `duplicateSemana` persistidos en `AsyncStorage`, pero aún no expone mutaciones para agregar o eliminar `ComidaSlot` dentro de una semana.
- `react-native-gesture-handler` (`~3.3.0`), `react-native-reanimated` (`4.7.1`), `react-native-worklets`, `expo-blur` y `react-native-svg` ya están instalados y configurados (`GestureHandlerRootView` ya envuelve la app en `src/app/_layout.tsx`).
- Las convenciones UI de `AGENTS.md` exigen `MandaditoLogo` (`151×32`), `BottomBlurDock` + `FloatingTabBar` (`insets.bottom + 14`) y modales con `BlurView` (`intensity={16}`) + cierre al tocar fuera.

## Goals / Non-Goals

**Goals:**
- Mantener `FloatingTabBar` visible con la pestaña `Semanas` resaltada al entrar en `/semana/[id]`, sin duplicar la barra de navegación.
- Implementar tarjetas de comida con gesto fluido de *swipe-to-delete* en ambas direcciones (izquierda y derecha) usando `ReanimatedSwipeable` de `react-native-gesture-handler/ReanimatedSwipeable`.
- Dejar preparados los dos caminos de navegación desde una tarjeta (`receta/[id]` vs `receta/nueva`) y el modal placeholder de *Agregar comida* respetando las convenciones de blur y cierre externo.
- Mantener la persistencia inmediata en `AsyncStorage` al eliminar (o agregar) comidas en `useSemanasStore`.

**Non-Goals:**
- Construir el formulario completo de *Agregar comida* o el sub-modal *Agregar ingrediente* (se abordarán en su propia propuesta OpenSpec).
- Construir la pantalla completa de *Recetas* o *El Mandadito* (solo ruta placeholder `src/app/receta/[id].tsx` para validar los dos caminos).

## Decisions

### 1. Ubicación de `semana/[id].tsx` dentro del grupo `(tabs)`
- **Decisión:** Mover `src/app/semana/[id].tsx` → `src/app/(tabs)/semana/[id].tsx` y declararla en `src/app/(tabs)/_layout.tsx` como pantalla oculta en el tab bar (`options={{ href: null }}`), actualizando `FloatingTabBar.tsx` para:
  - Incluir `'semana/[id]'` en `ROUTES_WITH_BOTTOM_DOCK` (evitando doble blur junto a `BottomBlurDock`).
  - Considerar la pestaña `semanas` como activa (`isFocused`) cuando `route.name === 'semanas'` y la ruta actual sea `'semanas'` o `'semana/[id]'`.
  - Mantener la URL pública idéntica (`/semana/[id]`) porque `(tabs)` es un grupo de rutas de Expo Router omitido en la URL.
- **Alternativa considerada:** Mantener `src/app/semana/[id].tsx` en el `Stack` raíz y renderizar manualmente una copia de `FloatingTabBar`. Se descartó porque duplica estado de navegación y rompe las transiciones consistentes del tab navigator.

### 2. Implementación de *Swipe-to-Delete* con `ReanimatedSwipeable`
- **Decisión:** Usar `ReanimatedSwipeable` de `react-native-gesture-handler/ReanimatedSwipeable` en `src/components/detalle-semana/MealCard.tsx` con `renderLeftActions` y `renderRightActions` mostrando el fondo `#BA1A1A` con el ícono `delete` de `MaterialIcons`. Al disparar `onSwipeableOpen` (o al presionar la acción revelada), mostrar un `Alert.alert` de confirmación breve (`"Eliminar comida"` con `Cancelar` / `Eliminar`) que cierra el swipe si se cancela o ejecuta `removeComida(semanaId, comida.id)` si se confirma, evitando borrados accidentales durante el scroll vertical.
- **Alternativa considerada:** Eliminación instantánea sin confirmación ni undo. Se descartó porque en pantallas móviles un gesto horizontal involuntario podría borrar una comida con todos sus ingredientes sin posibilidad de recuperarla (en una fase futura se puede añadir un toast de "Deshacer").

### 3. Mapeo de días y formateo del título de semana
- **Decisión:** Definir un mapa tipado `DIA_FULL_NAME: Record<DiaSemana, string>` (`Dom` → `Domingo`, ..., `Sáb` → `Sábado`) en `src/components/detalle-semana/DaySelector.tsx`. Para el título de semana, crear un helper simple que antepone `"Semana del "` a `semana.etiquetaRango` si aún no comienza por `"Semana"` (ej. `"13 al 19 de diciembre"` → `"Semana del 13 al 19 de diciembre"`).

### 4. Extensión de `useSemanasStore` y datos semilla
- **Decisión:** Añadir a `src/store/useSemanasStore.ts`:
  - `addComida(semanaId: string, comida: Omit<ComidaSlot, 'id'>): ComidaSlot | null`
  - `removeComida(semanaId: string, comidaId: string): void`
  - Selector puro `getComidasByDia(semana: SemanaPlan, dia: DiaSemana): ComidaSlot[]` en `src/store/selectors.ts`.
  - En `src/store/seedData.ts`, asignar `recetaId: 'receta-seed-huevos'` al desayuno de `Dom` en la semana actual (`2026-12-13`) para poder comprobar visualmente tanto tarjetas con ícono de archivo como tarjetas con complemento (`Complemento: Sopa fría`) y tarjetas simples.

### 5. Dos caminos al tocar una comida (`src/app/receta/[id].tsx`)
- **Decisión:** Crear una ruta placeholder `src/app/receta/[id].tsx` registrada en `src/app/_layout.tsx` que lee `{ id, semanaId, comidaId, mode }` de `useLocalSearchParams` y muestra claramente si llegó por **Camino 2** (receta existente `id`) o **Camino 1** (nueva receta precargada con los ingredientes de `comidaId`).

## Risks / Trade-offs

- **[Conflicto de gestos entre ScrollView vertical y Swipe horizontal]** → En Android/iOS un swipe sensible puede interferir con el scroll vertical. *Mitigación:* configurar `friction={2}`, `leftThreshold={48}`, `rightThreshold={48}` y `activeOffsetX={[-20, 20]}` en `ReanimatedSwipeable`.
- **[Ruta `semana/[id]` movida a `(tabs)`]** → Al eliminar `src/app/semana/[id].tsx` y crear `src/app/(tabs)/semana/[id].tsx`, recordar quitar `<Stack.Screen name="semana/[id]" />` de `src/app/_layout.tsx` para evitar advertencias de Expo Router sobre pantallas no encontradas.
- **[Datos ya persistidos en simulador sin `recetaId`]** → Los datos semilla modificados solo aplican a instalaciones frescas (`!hasSeeded`), por lo que no rompen estados existentes en `AsyncStorage`.
