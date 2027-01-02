## 1. Configuración de Expo Router y Fuentes

- [x] 1.1 Instalar `expo-router`, `expo-linking`, `expo-constants`, `react-native-safe-area-context`, `react-native-screens`, `expo-font` y `@expo-google-fonts/fredoka` usando `npx @expo/agent-cli install` y verificar compatibilidad ejecutando `npx @expo/agent-cli status`.
- [x] 1.2 Actualizar `package.json` (`"main": "expo-router/entry"`) y `app.json` (`scheme: "mandadito"`, plugins `expo-router` y `expo-font`), y confirmar que la configuración sea válida con `npx @expo/agent-cli status`.

## 2. Esquema de Dominio, Almacenamiento Local y Puerto de Respaldo

- [x] 2.1 Crear los tipos TypeScript en `src/types/mandadito.ts` (`UnidadMedida`, `GrupoCompra`, `IngredienteItem`, `ComidaSlot`, `SemanaPlan`, `Receta`, `EstadoSemana`) alineados a `MANDADITO_SPEC.md` y verificar compilación con `npx @expo/agent-cli typecheck`.
- [x] 2.2 Definir el puerto desacoplado `BackupStoragePort` y el adaptador por defecto `LocalBackupAdapter` (carpeta default `Recetas de Mandadito`, sin llamadas de red) en `src/services/backup/`, verificando que pueda inyectarse o mockearse de forma independiente.
- [x] 2.3 Crear el conjunto de datos iniciales de ejemplo (`src/store/seedData.ts`) para `2026` (semanas completadas, semana actual con comidas y 4 productos pendientes por surtir, y semanas pendientes) y verificar que cumpla estrictamente los tipos de `src/types/mandadito.ts`.
- [x] 2.4 Implementar `useSemanasStore` (`src/store/useSemanasStore.ts`), `useSettingsStore` (`src/store/useSettingsStore.ts`) y los selectores puros (`src/store/selectors.ts` para conteo de comidas, conteo de pendientes y estado de semana) con `persist` sobre `AsyncStorage` y semilla idempotente (`hasSeeded`), verificando persistencia y duplicación con reinicio de estado.

## 3. Sistema de Temas Light/Dark y Tipografía Fredoka

- [x] 3.1 Crear `src/theme/tokens.ts` y `src/theme/typography.ts` con la paleta exacta de `MANDADITO_SPEC.md` (`#7692FF`, `#7486D6`, `#ABD2FA`, `#091540`, `#101D54`, `#1B2CC1`, `#1E2D6B`, `#EEF1FF`, `#BA1A1A`) para modos Light y Dark y pesos de `Fredoka` (`Regular`, `Medium`, `SemiBold`, `Bold`), verificando tipos con `npx @expo/agent-cli typecheck`.
- [x] 3.2 Implementar `ThemeProvider` y el hook `useAppTheme()` en `src/theme/ThemeProvider.tsx` conectado a `useSettingsStore`, verificando que el cambio entre modo Light y Dark actualice dinámicamente los tokens expuestos.

## 4. Navegación Base y Barra Inferior Flotante

- [x] 4.1 Crear `src/app/_layout.tsx` (carga de fuentes `Fredoka`, `GestureHandlerRootView`, `SafeAreaProvider`, `ThemeProvider` y `<Stack>`) y `src/app/index.tsx` redirigiendo a `/(tabs)/semanas`, retirando los entrypoints legacy `App.tsx` e `index.ts` y verificando que el bundle arranque sin errores.
- [x] 4.2 Implementar el componente `FloatingTabBar` (`src/components/navigation/FloatingTabBar.tsx`) y `src/app/(tabs)/_layout.tsx` con las 3 pestañas (`Semanas`, `Recetas`, `Ajustes`), íconos `MaterialIcons` y estilo flotante redondeado de `docs/figma-views/Semanas.jpg`, verificando la navegación entre las 3 pestañas.
- [x] 4.3 Crear las pantallas base `src/app/(tabs)/ajustes.tsx` (toggle local de respaldo en Drive, input de carpeta `Recetas de Mandadito`, selector Light/Dark y botón `Cerrar sesión` deshabilitado/informativo según `docs/figma-views/Ajustes.jpg`), `src/app/(tabs)/recetas.tsx` (placeholder base) y las rutas placeholder `src/app/semana/[id].tsx` y `src/app/mandadito/[semanaId].tsx`, verificando que todas las rutas sean navegables.

## 5. Pantalla Principal Semanas

- [x] 5.1 Implementar el encabezado con logo `Mandadito`, la alerta superior interactiva de productos pendientes (`"Te faltan por surtir N productos en la semana actual"`, borde/texto `#BA1A1A`) y el saludo en `src/components/semanas/`, verificando que al tocar la alerta navegue a `/mandadito/[semanaId]` y se oculte cuando pendientes sea `0`.
- [x] 5.2 Implementar el filtro de año fijo (`2026 ⌄` con selector modal de años) acoplado a un `ScrollView` horizontal de meses dentro de un contenedor con `overflow: 'hidden'` (`src/components/semanas/YearMonthFilter.tsx`), verificando visualmente que los meses no encimen letras sobre el botón de año al hacer scroll.
- [x] 5.3 Implementar la lista de tarjetas de semanas (`src/components/semanas/WeekCard.tsx`) ordenadas cronológicamente con color dinámico, diferenciación visual entre `Completada`, semana actual (`N comidas | M productos por surtir`) y `Pendiente`, y el botón inferior `Ver mandadito`, verificando navegación hacia `/semana/[id]` y `/mandadito/[semanaId]`.
- [x] 5.4 Implementar el modal/acción de crear nueva semana o duplicar una semana existente (copiando comidas e ingredientes con `comprado: false` y nuevos IDs) integrado en `src/app/(tabs)/semanas.tsx`, verificando que la nueva semana aparezca inmediatamente en la lista y persista tras reiniciar la app.

## 6. Verificación Integral y Calidad

- [x] 6.1 Ejecutar `npx @expo/agent-cli typecheck` y `npx @expo/agent-cli lint` y corregir cualquier advertencia o error reportado.
- [x] 6.2 Ejecutar verificación visual en emulador/simulador (`npx @expo/agent-cli smoke --android` o `--ios`) comprobando modo Light/Dark, scroll horizontal clippeado de meses, creación/duplicación de semanas y persistencia tras recarga.
