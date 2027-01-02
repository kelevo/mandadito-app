## 1. Validación Pura y Extensión del Store Local

- [x] 1.1 Crear `src/utils/ingredientValidation.ts` con `parseDecimalQuantity` (soporte decimales con normalización `,` → `.` y validación `> 0`), `validateIngredientInput` y `validateMealInput`, verificando todos los casos límite con pruebas unitarias ejecutadas en Node.
- [x] 1.2 Añadir `updateComida(semanaId, comidaId, updatedFields)` en `src/store/useSemanasStore.ts` y el selector puro `getAvailableComplementos(semanas, excludeComidaId?)` en `src/store/selectors.ts`, verificando compilación con `npx @expo/agent-cli typecheck`.

## 2. Modal Reutilizable de Ingrediente y Tarjeta con Swipe

- [x] 2.1 Crear `src/components/detalle-semana/IngredientRowItem.tsx` mostrando nombre, cantidad + unidad y badge de grupo (`#ABD2FA`), soportando toque para editar y *swipe* izquierda/derecha (`ReanimatedSwipeable` + acción `#BA1A1A`) para eliminar de la lista temporal.
- [x] 2.2 Crear `src/components/detalle-semana/IngredientFormModal.tsx` (reutilizable para crear y editar ingrediente) con nombre validado, input decimal (`decimal-pad`), selector de `"Unidad / presentación"` (`KG`, `G`, `Piezas`, `L`, `ML`, `Lata`, `Manojo`, `Monto ($)`), selector exclusivo de grupo (`Carnes`, `Lacteos`, `Frutas y verduras`, `General`, `Condimentos`, `Otro`), soporte Light/Dark, fondo con `BlurView` (`intensity={16}`) y cierre con `X` o toque fuera.

## 3. Modal de Comida e Integración en DetalleSemana

- [x] 3.1 Crear `src/components/detalle-semana/MealFormModal.tsx` (basado en `docs/figma-views/DetalleSemana_agregarComida.jpg`) con `GestureHandlerRootView`, `BlurView` (`intensity={16}`), cierre en `X` o toque fuera, selector de tipo (`Comida`, `Desayuno`, `Cena`, `Merienda`), input de nombre validado, selector opcional de platillo complementario existente con desvinculación (`×`), lista de ingredientes en contenedor de alto fijo (`height: 248`) con scroll interno + edición al tocar + swipe-to-delete, capa superpuesta segura para `IngredientFormModal` y botón `Guardar comida`.
- [x] 3.2 Integrar `MealFormModal` en `src/app/(tabs)/semana/[id].tsx` (reemplazando y eliminando `AddMealPlaceholderModal.tsx`) conectado a `addComida` / `updateComida` de `useSemanasStore`, verificando persistencia local inmediata en `AsyncStorage`.

## 4. Documentación, Verificación y Entrega

- [x] 4.1 Actualizar `README.md` reflejando en `✅ Implementado` y `🚧 Roadmap` los modales de *Agregar / Editar comida* y *Agregar / Editar ingrediente*, y verificar que todos los enlaces relativos del README existan.
- [x] 4.2 Ejecutar `npx @expo/agent-cli typecheck`, `npx @expo/agent-cli lint` y `npx @expo/agent-cli smoke --ios --route /semana/2026-12-13` confirmando 0 errores y 0 advertencias; al finalizar, entregar título conciso y descripción lista para el Merge Request.
