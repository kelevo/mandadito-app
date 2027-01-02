## 1. Extensión del Store Local y Selectores

- [x] 1.1 Añadir el selector puro `getComidasByDia(semana, dia)` en `src/store/selectors.ts` y las acciones persistentes `addComida(semanaId, comida)` y `removeComida(semanaId, comidaId)` en `src/store/useSemanasStore.ts`, además de asignar un `recetaId` de ejemplo al desayuno de `Dom` en `src/store/seedData.ts`, verificando compilación con `npx @expo/agent-cli typecheck`.

## 2. Integración de Navegación con Barra Inferior Flotante Persistente

- [x] 2.1 Mover la ruta `src/app/semana/[id].tsx` a `src/app/(tabs)/semana/[id].tsx`, actualizar `src/app/(tabs)/_layout.tsx`, `src/app/_layout.tsx` y `src/components/navigation/FloatingTabBar.tsx` para mantener visible la barra flotante con `Semanas` activa al estar en `/semana/[id]` (sin doble blur junto a `BottomBlurDock`), verificando que la navegación desde `Semanas` y entre pestañas funcione sin advertencias.
- [x] 2.2 Crear la ruta placeholder `src/app/receta/[id].tsx` registrada en `src/app/_layout.tsx` para recibir `{ id, semanaId, comidaId, mode }` y mostrar si la navegación provino de una receta vinculada (`recetaId`) o de una comida sin receta precargando sus ingredientes, verificando compilación con `npx @expo/agent-cli typecheck`.

## 3. Componentes de la Pantalla DetalleSemana

- [x] 3.1 Crear `src/components/detalle-semana/DaySelector.tsx` con la fila horizontal de los 7 chips (`Dom`–`Sáb`), estado activo en `#1B2CC1` con texto blanco y mapa `DIA_FULL_NAME` (`Domingo`–`Sábado`), verificando soporte Light/Dark.
- [x] 3.2 Crear `src/components/detalle-semana/MealCard.tsx` mostrando `tipo`, `nombre`, ícono de archivo (`MaterialIcons`) a la derecha únicamente cuando exista `recetaId`, sub-línea con ícono de clip cuando exista `complementoNombre`, gesto *swipe-to-delete* izquierda/derecha (`ReanimatedSwipeable` + fondo `#BA1A1A` con confirmación) y handler `onPress` para los dos caminos de receta, verificando tipos con `npx @expo/agent-cli typecheck`.
- [x] 3.3 Crear `src/components/detalle-semana/AddMealPlaceholderModal.tsx` (precargado con `semanaId`, etiqueta de semana y `dia` activo, fondo con `BlurView` `intensity={16}`, botón `X` y cierre al tocar fuera) para dejar conectado el botón circular `+` (`#7692FF`) mientras se implementa el formulario completo en una propuesta posterior.

## 4. Pantalla Completa DetalleSemana

- [x] 4.1 Implementar `src/app/(tabs)/semana/[id].tsx` integrando: header con botón circular atrás (`arrow-back`) y `MandaditoLogo` centrado, `PendingAlertBanner` condicional (`surtidoActivo && pendingCount > 0`), título `"Semana del <rango>"`, `DaySelector`, encabezado del día en Fredoka Bold + botón `+`, listado de `MealCard` con estado vacío amigable, `BottomBlurDock` con CTA `"Ver mandadito"` (`/mandadito/[semanaId]`) y soporte completo Light/Dark.

## 5. Verificación Integral

- [x] 5.1 Ejecutar `npx @expo/agent-cli typecheck` y `npx @expo/agent-cli lint` confirmando 0 errores y 0 advertencias.
- [x] 5.2 Ejecutar verificación en simulador (`npx @expo/agent-cli smoke --ios` o `--android`) y validar la navegación a `/semana/2026-12-13`, cambio de días `Dom`–`Sáb`, indicadores de receta y complemento, *swipe-to-delete* persistente y barra inferior flotante visible con `Semanas` activa.
