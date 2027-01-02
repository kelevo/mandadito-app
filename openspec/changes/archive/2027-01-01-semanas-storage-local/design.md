## Context

Ver `proposal.md` (sección *Why*) para la motivación del cambio y las specs en `specs/` para los requisitos observables.

Estado actual del repositorio:
- Proyecto Expo SDK `~58` + React Native `0.88` + React `19` + TypeScript (`strict: true`), actualmente con plantilla `blank-typescript` (`index.ts` → `App.tsx`) y directorios vacíos en `src/`.
- Ya están instalados `zustand`, `@react-native-async-storage/async-storage`, `expo-secure-store`, `react-native-gesture-handler`, `react-native-reanimated` y `@expo/vector-icons`.
- Aún faltan instalar `expo-router` (y sus peer dependencies recomendadas por Expo) así como `expo-font` y `@expo-google-fonts/fredoka`.
- No existe backend ni autenticación real; toda la operación en este cambio es 100% *offline-first*.

## Goals / Non-Goals

**Goals:**
- Migrar limpiamente el punto de entrada a **Expo Router** (`src/app/`) con layout raíz, grupo `(tabs)` y rutas destino preparadas (`semana/[id]`, `mandadito/[semanaId]`).
- Centralizar tokens Light/Dark y escalas tipográficas (`Fredoka`) en `src/theme/` para evitar colores hardcodeados en pantallas.
- Diseñar un store Zustand tipado y persistido en `AsyncStorage` con rehidratación segura, control explícito de semilla inicial (`hasSeeded`) y selectores puros para conteos de comidas y productos pendientes.
- Aislar la frontera de respaldo externo tras una interfaz `BackupStoragePort` en `src/services/backup/` con un adaptador `LocalNoopBackupAdapter` inyectable.

**Non-Goals:**
- Implementar OAuth con Google (`expo-auth-session` / Google Sign-In) ni flujos de `(auth)/login`.
- Implementar llamadas HTTP a la API de Google Drive.
- Construir el contenido completo de `DetalleSemana`, `Mandadito` o `Recetas` (solo rutas placeholder navegables para que los botones de `Semanas` respondan sin errores).

## Decisions

### 1. Enrutamiento basado en archivos con Expo Router (`src/app/`)
- **Decisión:** Adoptar `expo-router` configurando `"main": "expo-router/entry"` en `package.json`, `scheme: "mandadito"` en `app.json` y moviendo las rutas a `src/app/`:
  - `src/app/_layout.tsx` (carga de fuentes `Fredoka`, `ThemeProvider`, `GestureHandlerRootView`, `SafeAreaProvider` y `<Stack>`).
  - `src/app/(tabs)/_layout.tsx` (`<Tabs>` con `tabBar` personalizado para la barra inferior flotante).
  - `src/app/(tabs)/semanas.tsx` (pestaña inicial), `src/app/(tabs)/recetas.tsx` (placeholder base), `src/app/(tabs)/ajustes.tsx` (preferencias locales).
  - `src/app/semana/[id].tsx` y `src/app/mandadito/[semanaId].tsx` (pantallas placeholder mínimas que reciben el parámetro `id`/`semanaId` para verificar la navegación desde `Semanas`).
  - `src/app/index.tsx` redirigiendo a `/(tabs)/semanas` mientras Login esté fuera de alcance.
- **Alternativa considerada:** Mantener `App.tsx` + `@react-navigation` manual. Se descartó porque `expo-router` es el estándar de Expo SDK 58, ofrece rutas tipadas y simplificará los *deep links* de Google OAuth en la siguiente fase.

### 2. Arquitectura de Tema Light/Dark (`src/theme/`)
- **Decisión:** Crear `src/theme/tokens.ts` (paleta base y mapeos `lightTheme` / `darkTheme`), `src/theme/typography.ts` (mapa de familias `Fredoka_400Regular`, `Fredoka_500Medium`, `Fredoka_600SemiBold`, `Fredoka_700Bold`) y un hook `useAppTheme()` que lee la preferencia del store (`light` | `dark` | `system`) combinada con `useColorScheme()`.
- **Alternativa considerada:** Usar NativeWind o StyleSheet con constantes sueltas. Se descartó agregar Tailwind/NativeWind en esta etapa para mantener el stack ligero, cero fricción con Metro y 100% alineado a `MANDADITO_SPEC.md`.

### 3. Selector fijo de año + `ScrollView` de meses clippeado
- **Decisión:** Estructurar el filtro en una fila flex (`flexDirection: 'row'`, `alignItems: 'center'`):
  - Izquierda: botón fijo de año (`2026 ⌄`) con ancho intrínseco y `zIndex` superior, que abre un modal/popover liviano para elegir año.
  - Derecha: contenedor `flex: 1` con `overflow: 'hidden'` que envuelve el `ScrollView horizontal` de chips de meses (`showsHorizontalScrollIndicator={false}`), asegurando que los chips desaparezcan limpiamente en el borde derecho del botón de año sin encimar letras.
- **Alternativa considerada:** `ScrollView` de ancho completo con el botón de año en `position: 'absolute'`. Se descartó porque deja texto asomándose o solapado bajo bordes redondeados si no se agrega un masking complejo.

### 4. Store Zustand + Persistencia en `AsyncStorage` y Seed Idempotente
- **Decisión:** Separar el estado en dos stores o slices claros bajo `src/store/`:
  - `useSemanasStore`: `semanas: SemanaPlan[]`, `selectedYear`, `selectedMonth`, `hasSeeded: boolean`, `hasHydrated: boolean`, acciones `createSemana`, `duplicateSemana`, `setSelectedYear`, `setSelectedMonth`, `seedIfEmpty`.
  - `useSettingsStore`: `themeMode: 'light' | 'dark' | 'system'`, `driveBackupEnabled: boolean`, `driveFolderName: string` (default `'Recetas de Mandadito'`).
  - Ambos usan `persist` de `zustand/middleware` con `createJSONStorage(() => AsyncStorage)` y `version: 1` para soportar migraciones futuras.
  - Los cálculos derivados (conteo de comidas, conteo de ingredientes/extras pendientes por surtir y estado `Completada` | `Actual` | `Pendiente`) viven en funciones puras en `src/store/selectors.ts` para facilitar pruebas unitarias.
- **Alternativa considerada:** SQLite (`expo-sqlite`) desde el día 1. Se descartó porque el volumen de datos personales (decenas de semanas y cientos de ingredientes) cabe cómodamente en JSON serializado y `AsyncStorage` ya está instalado y definido en `MANDADITO_SPEC.md`.

### 5. Puerto desacoplado de respaldo (`src/services/backup/`)
- **Decisión:** Definir `BackupStoragePort` en `src/services/backup/BackupStoragePort.ts` con métodos asíncronos mínimos (`isAvailable()`, `getFolderName()`, `syncSnapshot(payload)`, `restoreSnapshot()`) y una implementación por defecto `LocalBackupAdapter` que registra/retorna estado local sin red. El adaptador activo se expone vía factory/inyección para poder sustituirlo por `GoogleDriveBackupAdapter` o mocks en tests sin tocar UI ni stores.
- **Alternativa considerada:** Escribir llamadas directas a Google Drive dentro de los stores cuando se implemente Drive. Se descartó porque acoplaría pruebas unitarias y pantallas al SDK externo.

## Risks / Trade-offs

- **[Migración a Expo Router en SDK 58]** → Al cambiar `main` a `expo-router/entry` pueden requerirse plugins o peer dependencies exactas (`expo-linking`, `react-native-screens`, `react-native-safe-area-context`). *Mitigación:* instalar todo con `npx @expo/agent-cli install` y validar con `npx @expo/agent-cli status`, `typecheck` y `lint`.
- **[Carga asíncrona de fuentes Fredoka]** → Un render previo a la carga de fuentes puede causar parpadeo tipográfico o error en Android. *Mitigación:* retener el splash o mostrar un contenedor de carga limpio hasta que `useFonts` resuelva (incluyendo manejo de `fontError`).
- **[Rehidratación asíncrona de AsyncStorage vs. Seed inicial]** → Si la semilla corre antes de que `AsyncStorage` termine de hidratar, podría sobrescribir datos del usuario. *Mitigación:* disparar `seedIfEmpty()` exclusivamente en `onRehydrateStorage` cuando `!state.hasSeeded && state.semanas.length === 0`.
- **[Cálculo de "semana actual" con datos semilla de 2026]** → Si la fecha real del dispositivo difiere del mes semilla (`Diciembre 2026`), la alerta superior podría mostrar 0 pendientes en demo. *Mitigación:* marcar explícitamente una semana semilla vigente o seleccionar como año/mes inicial el de la semana activa más cercana a la fecha actual (con fallback al mes con semana activa en los datos semilla).

## Migration Plan

1. Instalar dependencias compatibles vía `npx @expo/agent-cli install`.
2. Configurar `package.json` (`main: "expo-router/entry"`) y `app.json` (`scheme`, plugins).
3. Eliminar los archivos legacy `App.tsx` e `index.ts` una vez creado `src/app/_layout.tsx` y `src/app/index.tsx` (y remover la carpeta vacía `src/screens/` si ya no se utiliza).
4. En caso de rollback, restaurar `index.ts`/`App.tsx` y `"main": "index.ts"` en `package.json`.
