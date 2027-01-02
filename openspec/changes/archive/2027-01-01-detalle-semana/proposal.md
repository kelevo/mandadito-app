## Why

Tras completar la vista principal de **Semanas** y el almacenamiento local *offline-first* (`semanas-storage-local` y `semanas-ui-polish-rules`), el usuario necesita poder entrar a cualquier semana para consultar y administrar sus comidas día por día. Implementar la pantalla **DetalleSemana** desbloquea el núcleo operativo de planeación diaria (navegación `Dom`–`Sáb`, visualización de comidas con indicadores de receta/complemento, eliminación por *swipe* y puntos de entrada hacia *Agregar comida*, *Recetas* y *El Mandadito*).

## What Changes

Tomando como referencia **`MANDADITO_SPEC.md`** (Secciones 2, 3, 4, 5 y 6), **`AGENTS.md`** (Convenciones Visuales y de UI) y la captura **`docs/figma-views/DetalleSemana.jpg`** (referenciada como `DetalleSemana_4.jpg`):

1. **Header y contexto de semana:**
   - Botón circular atrás (`arrow-back` de `MaterialIcons`) que regresa a `Semanas` y logo oficial `MandaditoLogo` centrado (`151×32`, adaptativo Light/Dark).
   - Alerta superior interactiva (`PendingAlertBanner`) cuando la semana tenga productos pendientes y surtido activo, navegando a `/mandadito/[semanaId]` al tocarla.
   - Título con el rango de fechas de la semana seleccionada (ej. `"Semana del 13 al 19 de diciembre"`).
2. **Selector de días (`Dom`–`Sáb`) y encabezado del día:**
   - Fila horizontal de 7 chips (`Dom`, `Lun`, `Mar`, `Mié`, `Jue`, `Vie`, `Sáb`) con estado activo en `#1B2CC1` y texto blanco.
   - Encabezado sincronizado con el nombre completo del día seleccionado (`Domingo`–`Sábado`) en Fredoka Bold y botón circular `+` (`#7692FF`) a la derecha que dispara el flujo/modal placeholder de *Agregar comida* precargado con la semana y el día activos.
3. **Listado de comidas (`ComidaSlot`) e interacciones:**
   - Tarjetas mostrando `tipo` (`Desayuno`, `Comida`, `Cena`, etc.), `nombre`, ícono de archivo (`MaterialIcons`) a la derecha **solo cuando exista `recetaId`**, y sub-línea con ícono de clip cuando exista `complementoNombre` (ej. `Complemento: Sopa fría`).
   - Estado vacío amigable cuando el día seleccionado no tiene comidas registradas.
   - **Swipe-to-delete** izquierda/derecha (`react-native-gesture-handler` + `react-native-reanimated`) para eliminar una comida del día con persistencia inmediata en Zustand (`AsyncStorage`).
   - **Toque en tarjeta con dos caminos preparados:** navega a la ruta placeholder de receta en modo lectura/edición si existe `recetaId`, o en modo editor precargado con `comida.ingredientes` si no existe `recetaId`.
4. **CTA inferior y barra flotante visible:**
   - Botón ancho redondeado `"Ver mandadito"` (`#7692FF`) dentro de `BottomBlurDock` navegando a `/mandadito/[semanaId]`.
   - Mantener visible `FloatingTabBar` con la pestaña `Semanas` activa al estar dentro de `DetalleSemana`, moviendo la ruta `semana/[id].tsx` al grupo `(tabs)` (conservando la URL `/semana/[id]`).
5. **Extensión del store local (`useSemanasStore`):**
   - Añadir acciones `addComida(semanaId, comida)` y `removeComida(semanaId, comidaId)` persistidas automáticamente en `AsyncStorage`, además de incluir una receta de ejemplo vinculada (`recetaId`) en los datos semilla para poder visualizar ambos estados de tarjeta.

### Alcance (In Scope / Out of Scope)

- **In Scope:**
  - Pantalla completa `DetalleSemana` en `src/app/(tabs)/semana/[id].tsx` (reemplazando el placeholder anterior en `src/app/semana/[id].tsx`).
  - Componentes dedicados bajo `src/components/detalle-semana/` (`DaySelector.tsx`, `MealCard.tsx` con *swipe-to-delete*, `AddMealPlaceholderModal.tsx` con blur y cierre al tocar fuera).
  - Ruta placeholder `src/app/receta/[id].tsx` para validar los dos caminos de navegación desde una tarjeta de comida (`recetaId` existente vs. `nueva` precargada desde `comidaId`).
  - Acciones `addComida` y `removeComida` en `src/store/useSemanasStore.ts` y selector `getComidasByDia` en `src/store/selectors.ts`.
  - Soporte completo Light/Dark con tokens de `src/theme/`, tipografía Fredoka y `MaterialIcons`.
- **Out of Scope:**
  - Implementación completa de los formularios de *Agregar comida* y *Agregar ingrediente* (solo modal placeholder precargado con `semanaId` y `dia`).
  - Implementación completa de *El Mandadito* (consolidación de checklist) y *Recetas* (lectura/edición completa).
  - Autenticación con Google OAuth y sincronización real con Google Drive.

## Capabilities

### New Capabilities

- `detalle-semana`: Vista diaria de una semana seleccionada con encabezado contextual, selector de días `Dom`–`Sáb`, listado de comidas (`ComidaSlot`) con indicadores de receta y complemento, eliminación mediante *swipe* izquierda/derecha persistida localmente, navegación de dos caminos hacia recetas, botón `+` hacia el flujo de agregar comida y barra inferior flotante con CTA `Ver mandadito`.

### Modified Capabilities

<!-- Ninguna capacidad archivada en openspec/specs/ se modifica directamente en este cambio. -->

## Impact

- **Rutas Expo Router:** mover `src/app/semana/[id].tsx` a `src/app/(tabs)/semana/[id].tsx` (misma URL `/semana/[id]`, manteniendo visible `FloatingTabBar` con `Semanas` activa) y crear ruta placeholder `src/app/receta/[id].tsx`.
- **Componentes nuevos:** `src/components/detalle-semana/DaySelector.tsx`, `src/components/detalle-semana/MealCard.tsx`, `src/components/detalle-semana/AddMealPlaceholderModal.tsx`.
- **Navegación compartida:** actualizar `src/components/navigation/FloatingTabBar.tsx` y `src/app/(tabs)/_layout.tsx` para reconocer la ruta oculta `semana/[id]` y marcar `Semanas` como pestaña activa.
- **Estado y datos:** añadir `addComida` y `removeComida` en `src/store/useSemanasStore.ts`, `getComidasByDia` en `src/store/selectors.ts` y un `recetaId` de ejemplo en `src/store/seedData.ts`.
- **Dependencias:** no requiere instalar nuevos paquetes (`react-native-gesture-handler`, `react-native-reanimated`, `expo-blur`, `react-native-svg` y `@expo/vector-icons` ya están instalados).
