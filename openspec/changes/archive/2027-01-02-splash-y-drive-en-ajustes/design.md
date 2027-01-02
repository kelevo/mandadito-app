## Context

Ver `proposal.md` (*Why* y *What Changes*) y las especificaciones en `specs/`.

Estado actual del repositorio:
- `src/app/_layout.tsx` muestra actualmente un `<ActivityIndicator>` simple mientras `useFonts` carga `Fredoka`, y `src/app/index.tsx` redirige a `/(tabs)/semanas`.
- `src/app/(tabs)/ajustes.tsx` contiene un checkbox local `driveBackupEnabled`, un campo `driveFolderName`, un selector Light/Dark y un botón rojo `"Cerrar sesión"` que abre un `Alert.alert` nativo informativo.
- `src/services/backup/BackupStoragePort.ts` define `isAvailable`, `getFolderName`, `setFolderName`, `syncSnapshot` y `restoreSnapshot`, con `LocalBackupAdapter` como implementación por defecto.
- Ya existe `ConfirmDeleteModal.tsx` (estética temática Light/Dark con `BlurView` y Fredoka), que podemos generalizar o acompañar con `ThemedConfirmModal.tsx` para soportar variantes de advertencia (`warning` / `danger`) y acciones personalizadas.

## Goals / Non-Goals

**Goals:**
- Reemplazar el indicador de carga genérico de `_layout.tsx` por `AppSplashScreen` (únicamente `MandaditoLogo` centrado sobre `colors.background` con transición suave de opacidad al concluir la carga de fuentes + hidratación de los 3 stores locales).
- Extender `BackupStoragePort` para modelar de forma limpia y mockeable el ciclo completo de autenticación Google + verificación/limpieza de carpeta en Drive (`signInAndRequestDriveAccess`, `signOutAndRevoke`, `folderExists`, `clearAndPrepareFolder`, `getConnectedAccount`).
- Proveer `GoogleDriveBackupAdapter` (compatible con `expo-auth-session` + `expo-secure-store` cuando existan variables `EXPO_PUBLIC_GOOGLE_*`) y `LocalBackupAdapter` (simulación determinista de cuenta, carpeta creada previamente y cancelación para pruebas/offline-first).
- Eliminar el botón estático `"Cerrar sesión"` y cualquier `Alert.alert` de `ajustes.tsx`, centralizando todo en el checkbox `"¿Guardar recetas en Google Drive?"` con modales temáticos de Mandadito.

**Non-Goals:**
- Configurar secretos OAuth reales de producción dentro del repositorio (se leerán opcionalmente de `process.env.EXPO_PUBLIC_GOOGLE_*`).
- Implementar subida en segundo plano de archivos JSON por cada edición de receta (el adaptador sincroniza snapshot a demanda / al activar).

## Decisions

### 1. Splash minimalista en `src/app/_layout.tsx` + `src/components/common/AppSplashScreen.tsx`
- **Decisión:** Renderizar `AppSplashScreen` (solo `<MandaditoLogo width={200} height={43} />` centrado sobre `colors.background`) mientras `!fontsLoaded && !fontError` o mientras no hayan rehidratado `useSemanasStore` y `useRecetasStore` (con un breve fade-out animado de `250ms` con `Animated` para una transición pulida hacia `/(tabs)/semanas`).
- **Alternativa considerada:** Crear una ruta dedicada `src/app/splash.tsx` con `router.replace`. Se descartó porque un overlay controlado en `_layout.tsx` evita parpadeos de navegación y garantiza que las pestañas y el estado local ya estén listos antes de desvanecer el Splash.

### 2. Contrato extendido de `BackupStoragePort` y adaptadores desacoplados
- **Decisión:** Ampliar `src/services/backup/BackupStoragePort.ts` con:
  - `ConnectedDriveAccount`: `{ email: string; displayName?: string; connectedAt: string }`
  - `DriveAuthResult`: `{ status: 'granted'; account: ConnectedDriveAccount } | { status: 'cancelled' } | { status: 'error'; message: string }`
  - Métodos: `getConnectedAccount()`, `signInAndRequestDriveAccess()`, `signOutAndRevoke()`, `folderExists(folderName: string)`, `clearAndPrepareFolder(folderName: string)`.
  - **`LocalBackupAdapter`** mantiene en memoria/AsyncStorage el registro de carpetas ya creadas previamente (`knownFolders: Set<string>`) de modo que al activar Drive con `"Recetas de Mandadito"`, luego desactivar, y volver a activar con `"Recetas de Mandadito"`, `folderExists("Recetas de Mandadito")` retorna `true` y dispara la advertencia temática real de carpeta existente!
  - **`GoogleDriveBackupAdapter`** implementa el mismo puerto usando Google OAuth (`expo-auth-session` / `expo-web-browser` + `expo-secure-store`) y Google Drive REST API v3 (`files.list` / `files.delete` / `files.create`) cuando `EXPO_PUBLIC_GOOGLE_CLIENT_ID` (o variantes iOS/Android) está configurado; de lo contrario, el factory `getBackupStoragePort()` usa `LocalBackupAdapter` de forma transparente.

### 3. Modal temático reutilizable `ThemedConfirmModal.tsx`
- **Decisión:** Crear `src/components/common/ThemedConfirmModal.tsx` (siguiendo las convenciones de `AGENTS.md`: `BlurView` `intensity={16}`, scrim clickeable, `if (!visible) return null;`, tokens Light/Dark, tipografía Fredoka, ícono `MaterialIcons` configurable en tono `warning` o `danger`, botones `cancelLabel` y `confirmLabel`).
- Usarlo en `ajustes.tsx` para:
  1. **Desactivar Google Drive:** título `"Desactivar respaldo en Google Drive"`, mensaje explicando que las recetas creadas localmente se conservarán intactas, pero la cuenta vinculada se eliminará de la app; botones `"Cancelar"` y `"Desconectar cuenta"`.
  2. **Carpeta existente al reactivar:** título `"La carpeta ya existe en Google Drive"`, mensaje advirtiendo que la carpeta `"<nombre>"` ya existe y se eliminará su contenido si continúa; botones `"Cambiar nombre"` y `"Continuar y limpiar"`.
  3. **Feedback de cancelación/error de permisos:** banner temático inline dentro de `Ajustes` (sin `Alert.alert` nativo).

### 4. Actualización de `useSettingsStore.ts`
- **Decisión:** Añadir `connectedDriveEmail: string | null`, `knownDriveFolders: string[]` (para persistir localmente carpetas ya inicializadas por el adaptador offline) y acciones `setConnectedDriveEmail`, `registerDriveFolder`.

## Risks / Trade-offs

- **[Splash bloqueado si falla hidratación de AsyncStorage]** → Si `AsyncStorage` tarda demasiado o falla, la app no debe quedarse atascada en el Splash. *Mitigación:* incluir un timeout de seguridad (`1500ms`) para liberar el Splash incluso si la hidratación tardara.
- **[Diferencia entre flujo OAuth real y modo local sin Client ID]** → Sin `EXPO_PUBLIC_GOOGLE_CLIENT_ID`, no es posible abrir la pantalla real de Google OAuth en Expo Go. *Mitigación:* el puerto desacoplado permite probar el 100% de la UX (activar, cancelar, desconectar, detectar carpeta existente, sobrescribir o cambiar nombre) con `LocalBackupAdapter` y cambiar a `GoogleDriveBackupAdapter` automáticamente en cuanto se definan las variables de entorno OAuth.
