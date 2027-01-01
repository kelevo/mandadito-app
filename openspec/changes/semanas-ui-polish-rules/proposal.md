## Why

Tras la revisión visual y funcional de la primera implementación de la pantalla **Semanas** (`semanas-storage-local`), se detectaron detalles visuales que difieren de Figma (logo oficial en SVG, sombra flotante del selector de año sin recorte rectangular brusco, efecto *background blur* en el contenedor inferior de navegación y visibilidad condicional de la alerta de surtido) así como la necesidad de validar reglas de calendario y unicidad al crear o duplicar semanas para evitar rangos duplicados o fechas inválidas.

## What Changes

Tomando como referencia **`MANDADITO_SPEC.md`** (Secciones 2, 3 y 5), **`docs/figma-views/`** (`Semanas.jpg`, `Ajustes.jpg`) y el recurso vectorial **`docs/assets-utiles/LogoCompletoConMAzul.svg`**:

1. **Logo oficial SVG adaptativo (`MandaditoLogo`):** reemplazar el logo temporal por el vector exacto de `docs/assets-utiles/LogoCompletoConMAzul.svg` (la "M" en `#7692FF` y el texto `"andadito"` en `#1D1D1B` en modo Light, cambiando automáticamente el texto a `#FFFFFF` en modo Dark).
2. **Selector de año flotante sin recorte brusco (`YearMonthFilter`):** eliminar el recorte rectangular vertical que cortaba los chips de meses junto al botón de año; hacer que el `ScrollView` horizontal de meses se deslice por debajo del botón flotante `2026 ⌄`, el cual flota con sombra suave y elevación sobre el borde izquierdo (manteniendo que los años disponibles se nutren dinámicamente de las semanas registradas).
3. **Reglas de validación al crear y duplicar semanas:**
   - Impedir la creación o duplicación de una semana con el mismo rango de fechas (duplicado exacto o solapado idéntico en el mismo año/mes).
   - Impedir rangos con días inválidos que excedan los días reales del mes correspondiente (incluyendo años bisiestos y validación correcta de rangos que cruzan fin de mes, ej. `29 de noviembre al 05 de diciembre` o `27 de diciembre al 01 de enero`).
4. **Efecto *Background Blur* en el contenedor inferior flotante:** envolver el área inferior de navegación flotante (donde conviven la barra de 3 pestañas `Semanas`, `Recetas`, `Ajustes` y el CTA inferior) con un contenedor con esquinas superiores redondeadas (`20px`), tinte translúcido (`#FFFFFF` al `10%` en Light / tinte oscuro translúcido en Dark) y desenfoque de fondo (*background blur* equivalente a Blur `8` en Figma) para estilizar el scroll que pasa detrás.
5. **Visibilidad diferida de la alerta de productos pendientes:** ocultar por defecto el banner `"Te faltan por surtir N productos en la semana actual"` mientras la semana actual no esté marcada como en proceso activo de surtido (`surtidoActivo`), de modo que no aparezca hasta que el flujo de surtido de *El Mandadito* esté activo en la app.

### Alcance (In Scope / Out of Scope)

- **In Scope:**
  - Integración de `react-native-svg` y `expo-blur` vía `npx @expo/agent-cli install`.
  - Actualización de `MandaditoLogo`, `YearMonthFilter`, `FloatingTabBar` (con fondo *blur*), `PendingAlertBanner`, `WeekActionModal` y `useSemanasStore`.
  - Utilidades puras de validación de rangos de fechas y detección de duplicados (`src/utils/weekDateValidation.ts`) con mensajes claros en español.
- **Out of Scope:**
  - Implementación del flujo completo de *El Mandadito* o activación manual del surtido (solo se prepara la bandera `surtidoActivo` en `SemanaPlan` con valor inicial `false`).
  - Flujo de Login con Google OAuth o sincronización real con Google Drive.
  - Cambios en `DetalleSemana` o `Recetas`.

## Capabilities

### New Capabilities

- `semanas-visual-refinements`: Ajustes de fidelidad visual de Mandadito — logo SVG oficial adaptativo Light/Dark (`LogoCompletoConMAzul.svg`), botón flotante de año con sombra sobre el scroll horizontal de meses sin recorte rectangular, contenedor inferior con *background blur* y visibilidad condicional de la alerta de surtido activo.
- `semanas-date-validation`: Reglas de negocio y validación de calendario para creación y duplicación de semanas, impidiendo rangos duplicados y días fuera de los límites reales de cada mes (incluyendo años bisiestos y cruces de mes).

### Modified Capabilities

<!-- Ninguna capacidad archivada en openspec/specs/ se modifica directamente en este cambio. -->

## Impact

- **Dependencias nuevas (vía `npx @expo/agent-cli install`):** `react-native-svg`, `expo-blur`.
- **Componentes afectados:** `src/components/common/MandaditoLogo.tsx`, `src/components/semanas/YearMonthFilter.tsx`, `src/components/semanas/PendingAlertBanner.tsx`, `src/components/semanas/WeekActionModal.tsx`, `src/components/navigation/FloatingTabBar.tsx`, `src/app/(tabs)/semanas.tsx`, `src/app/(tabs)/ajustes.tsx`.
- **Modelo y estado afectados:** `src/types/mandadito.ts` (propiedad opcional `surtidoActivo?: boolean`), `src/store/useSemanasStore.ts` (validación en `createSemana` y `duplicateSemana`) y nuevo módulo puro `src/utils/weekDateValidation.ts`.
