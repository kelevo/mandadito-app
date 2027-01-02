## 1. Dependencias Nativas para SVG y Blur

- [x] 1.1 Instalar `react-native-svg` y `expo-blur` usando `npx @expo/agent-cli install react-native-svg expo-blur` y verificar compatibilidad con Expo Go ejecutando `npx @expo/agent-cli status`.

## 2. Logo Oficial SVG Adaptativo (Light/Dark)

- [x] 2.1 Reemplazar la implementación de `src/components/common/MandaditoLogo.tsx` por el SVG vectorial exacto de `docs/assets-utiles/LogoCompletoConMAzul.svg` (`viewBox="0 0 153 33"`), manteniendo la "M" en `#7692FF` y cambiando los trazos de texto de `#1D1D1B` (modo Light) a `#FFFFFF` (modo Dark), y verificar compilación con `npx @expo/agent-cli typecheck`.

## 3. Selector de Año Flotante sin Recorte Rectangular

- [x] 3.1 Refactorizar `src/components/semanas/YearMonthFilter.tsx` para que el `ScrollView` horizontal de meses ocupe el ancho completo (con `paddingLeft` inicial adecuado) y el botón `2026 ⌄` flote encima en `position: 'absolute'` con sombra difusa y `zIndex` elevado sin contenedor rectangular opaco de recorte, verificando visualmente en simulador que los chips pasen por debajo de la píldora redondeada.

## 4. Contenedor Inferior con Background Blur

- [x] 4.1 Actualizar `src/components/navigation/FloatingTabBar.tsx` (y el área del botón inferior en `src/app/(tabs)/semanas.tsx` y `src/app/(tabs)/ajustes.tsx`) para envolver la zona inferior flotante con `BlurView` de `expo-blur`, bordes superiores redondeados (`20px`) y tinte translúcido adaptado a Light/Dark (`#FFFFFF` al `10%` en Light y tinte oscuro en Dark), verificando visualmente el desenfoque sobre el scroll.

## 5. Ocultamiento Condicional de la Alerta de Surtido

- [x] 5.1 Agregar la propiedad opcional `surtidoActivo?: boolean` a `SemanaPlan` en `src/types/mandadito.ts` (con valor `false` por defecto en `src/store/seedData.ts` y semanas nuevas) y actualizar `src/app/(tabs)/semanas.tsx` para renderizar `PendingAlertBanner` únicamente cuando `currentSemana?.surtidoActivo === true && currentPendingCount > 0`, verificando que en el estado inicial la alerta no se muestre.

## 6. Reglas de Validación de Fechas y Unicidad de Semanas

- [x] 6.1 Crear el módulo puro `src/utils/weekDateValidation.ts` con `getDaysInMonth`, normalización de rangos, validación de días reales del mes (incluyendo años bisiestos y cruces de fin de mes), detección de rangos invertidos y detección de semanas duplicadas, verificando todos los casos límite con un script de validación o tests unitarios.
- [x] 6.2 Integrar `validateWeekRange` en `createSemana` y `duplicateSemana` de `src/store/useSemanasStore.ts` devolviendo `{ ok: true, semana } | { ok: false, error }` y actualizar `src/components/semanas/WeekActionModal.tsx` y `src/app/(tabs)/semanas.tsx` para capturar inicio/fin estructurados (con opción de cruce al mes siguiente) y mostrar mensajes de error claros en español cuando la validación falle.

## 7. Verificación Integral

- [x] 7.1 Ejecutar `npx @expo/agent-cli typecheck` y `npx @expo/agent-cli lint` confirmando 0 errores y 0 advertencias.
- [x] 7.2 Ejecutar `npx @expo/agent-cli smoke --ios` (o `--android`) y revisar la captura resultante comprobando el logo SVG oficial, el selector de año flotante sin recorte, el *background blur* en la zona inferior y la ausencia de la alerta de surtido por defecto.
