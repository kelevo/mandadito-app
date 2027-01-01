## Context

Ver `proposal.md` (*Why* y *What Changes*) y las especificaciones en `specs/`.

Estado actual tras completar `semanas-storage-local`:
- `MandaditoLogo.tsx` usa actualmente un ícono de `MaterialIcons` + texto Fredoka en lugar del SVG oficial `docs/assets-utiles/LogoCompletoConMAzul.svg`.
- `YearMonthFilter.tsx` coloca el `ScrollView` de meses dentro de un contenedor `flex: 1` con `overflow: 'hidden'` a la derecha del botón de año (`gap: 8`), produciendo un corte vertical recto visible al hacer scroll.
- `FloatingTabBar.tsx` solo estiliza la píldora blanca/oscura sin un contenedor trasero con `BlurView`.
- `PendingAlertBanner.tsx` se muestra siempre que `pendingCount > 0`, incluso antes de que el surtido esté activo.
- `WeekActionModal.tsx` y `useSemanasStore.ts` solo validan que `etiquetaRango` no esté vacío, permitiendo duplicados y días imposibles (ej. `32 de diciembre` o `30 de febrero`).

## Goals / Non-Goals

**Goals:**
- Renderizar el vector exacto de `docs/assets-utiles/LogoCompletoConMAzul.svg` con `react-native-svg` cambiando dinámicamente el `fill` de los trazos de texto (`#1D1D1B` en Light ↔ `#FFFFFF` en Dark).
- Lograr un botón flotante de año con sombra limpia sobre el scroll horizontal de meses sin recorte rectangular artificial.
- Incorporar `expo-blur` (`BlurView`) en el contenedor inferior flotante (esquinas superiores `20px`, tinte translúcido y blur equivalente a Figma `Blur 8`).
- Implementar validación determinista y reutilizable de rangos de semana y detección de duplicados tanto en la UI (`WeekActionModal`) como en el store (`useSemanasStore`).
- Ocultar `PendingAlertBanner` por defecto hasta que `semana.surtidoActivo === true`.

**Non-Goals:**
- Configurar un transformer custom de Metro para importar archivos `.svg` directamente (no es necesario para un solo logo y evita complejidad de bundler; encapsulamos los paths exactos en `MandaditoLogo.tsx`).
- Implementar la pantalla de *El Mandadito* o activar `surtidoActivo` manualmente desde UI.

## Decisions

### 1. Logo SVG con `react-native-svg` embebido en `MandaditoLogo.tsx`
- **Decisión:** Instalar `react-native-svg` vía `npx @expo/agent-cli install react-native-svg` y renderizar directamente el `<Svg viewBox="0 0 153 33">` con el `<Path>` de la "M" en `#7692FF` y los 8 `<Path>` de `"andadito"` usando `fill={isDark ? '#FFFFFF' : '#1D1D1B'}`.
- **Alternativa considerada:** `react-native-svg-transformer` o convertir el SVG a dos PNGs. Se descartó el transformer porque requiere modificar `metro.config.js` y reiniciar Metro; y los PNGs pierden nitidez y duplican assets.

### 2. Selector de año flotante sin recorte brusco (`YearMonthFilter.tsx`)
- **Decisión:**
  - Envolver la fila en un contenedor relativo (`position: 'relative'`, `height: 44`, `justifyContent: 'center'`).
  - El `ScrollView` horizontal de meses ocupa el **100% del ancho** del contenedor, con `contentContainerStyle={{ paddingLeft: 92, paddingRight: 16 }}` para que en reposo el primer chip arranque limpio a la derecha del botón de año.
  - El botón de año (`2026 ⌄`, altura `36`, radio `18`) se posiciona en `position: 'absolute', left: 0, zIndex: 10` con fondo `#7692FF` y sombra difusa (`shadowColor: '#091540'`, `shadowOffset: { width: 4, height: 3 }`, `shadowOpacity: 0.22`, `shadowRadius: 8`, `elevation: 6`).
  - Al hacer scroll, los chips se deslizan directamente **por debajo** de la píldora redondeada del año sin ningún borde rectangular opaco que los corte.
- **Alternativa considerada:** `MaskedView` con gradiente de opacidad lateral. Se descartó porque en Figma (`media_1798845430542_768c94c6.png`) el chip visible continúa hasta tocar el borde curvo del botón `2026 ⌄` bajo su sombra, sin difuminado alfa artificial.

### 3. Contenedor inferior con *Background Blur* (`expo-blur`)
- **Decisión:** Instalar `expo-blur` vía `npx @expo/agent-cli install expo-blur`. Crear un componente reutilizable `BottomBlurContainer` (o integrarlo en `FloatingTabBar.tsx` cubriendo la zona inferior) con:
  - `borderTopLeftRadius: 20`, `borderTopRightRadius: 20`, `overflow: 'hidden'`.
  - `<BlurView intensity={24} tint={isDark ? 'dark' : 'light'} experimentalBlurMethod="dimezisBlurView" style={StyleSheet.absoluteFill} />` (la escala `intensity` de `expo-blur` en 20–28 equivale visualmente al `Blur: 8` de Figma) + capa de tinte translúcido (`rgba(255, 255, 255, 0.10)` en Light / `rgba(9, 21, 64, 0.35)` en Dark).
  - En `semanas.tsx` y `ajustes.tsx`, asegurar que el área inferior con blur cubra desde arriba del botón CTA (`Ver mandadito` / `Cerrar sesión`) hasta el borde inferior de la pantalla (matching exactamente la captura de Figma `362 × 141`, donde el contenedor blur envuelve el CTA y la barra de 3 pestañas).
- **Alternativa considerada:** Solo fondo semitransparente sin blur. Se descartó porque el requerimiento especifica *background blur* como en Figma.

### 4. Validación estructurada de rangos y duplicados (`src/utils/weekDateValidation.ts`)
- **Decisión:**
  - En `WeekActionModal.tsx`, permitir ingresar/seleccionar **día inicio**, **mes inicio** (default: mes seleccionado), **día fin** y **mes fin** (default: mismo mes, con opción rápida de mes siguiente para cruces de fin de mes), generando automáticamente la `etiquetaRango` normalizada (ej. `"13 al 19 de diciembre"` o `"29 de noviembre al 05 de diciembre"`) y manteniendo una función pura `validateWeekRange(...)` que también valida cadenas de texto si se invoca directamente desde el store.
  - Reglas en `validateWeekRange`:
    1. Calcular `getDaysInMonth(year, month)` con `new Date(year, month, 0).getDate()` (maneja años bisiestos automáticamente).
    2. Validar `1 <= startDay <= getDaysInMonth(startYear, startMonth)` y `1 <= endDay <= getDaysInMonth(endYear, endMonth)`.
    3. Validar orden cronológico (`startDate <= endDate`) y duración razonable (rango válido sin invertir fechas).
    4. Normalizar clave de comparación (ej. `normalizeRangeKey(anio, mes, etiquetaRango)` + comparación de fecha inicio/fin cuando estén presentes) y rechazar si coincide con cualquier `SemanaPlan` existente.
  - En `useSemanasStore.ts`, `createSemana` y `duplicateSemana` ejecutan esta validación y retornan `{ ok: true, semana } | { ok: false, error: string }` para garantizar la invariante incluso fuera de la UI.
- **Alternativa considerada:** Dejar solo un `TextInput` libre con regex frágil. Se descartó porque un input estructurado de día inicio / día fin (con mes opcional de cruce) hace imposible teclear formatos rotos y valida al instante contra los días reales del mes, además de que el validador puro respalda la regla en el store.

### 5. Visibilidad condicional de `PendingAlertBanner`
- **Decisión:** Añadir `surtidoActivo?: boolean` a `SemanaPlan` en `src/types/mandadito.ts` (por defecto `false` en `SEED_SEMANAS` y semanas nuevas). En `PendingAlertBanner` y `semanas.tsx`, renderizar la alerta **solo cuando** `currentSemana?.surtidoActivo === true && currentPendingCount > 0`.

## Risks / Trade-offs

- **[`expo-blur` en Android]** → El blur nativo en Android usa `experimentalBlurMethod="dimezisBlurView"` y puede variar ligeramente en intensidad respecto a iOS. *Mitigación:* combinar `BlurView` con un overlay translúcido sutil (`rgba`) para garantizar legibilidad en ambas plataformas y ambos temas.
- **[Migración de estado persistido en `AsyncStorage`]** → Si un usuario ya tenía semanas guardadas de la ejecución anterior en simulador, `surtidoActivo` será `undefined` (tratado como `false`), lo cual oculta correctamente la alerta sin romper compatibilidad ni requerir borrar datos.
- **[Cambio de firma de `createSemana`/`duplicateSemana`]** → Retornar `{ ok: true, semana } | { ok: false, error }` cambia el valor de retorno respecto a `semanas-storage-local`, pero solo lo consume `semanas.tsx` (actualizado en el mismo cambio).
