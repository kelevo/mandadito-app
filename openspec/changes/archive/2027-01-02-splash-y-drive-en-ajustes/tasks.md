## 1. Splash Simple y Arranque Offline-First

- [x] 1.1 Crear `src/components/common/AppSplashScreen.tsx` mostrando únicamente `MandaditoLogo` centrado sobre el fondo temático Light/Dark (`#EEF1FF` / `#091540`) con transición suave de salida.
- [x] 1.2 Integrar `AppSplashScreen` en `src/app/_layout.tsx` esperando la carga de fuentes `Fredoka` y la rehidratación de los stores locales (con fallback de timeout seguro) y asegurando arranque directo a `/(tabs)/semanas` sin pantalla de Login ni *auth guards*.

## 2. Puerto Desacoplado de Google Drive y Estado de Sesión

- [x] 2.1 Instalar `expo-auth-session`, `expo-web-browser` y `expo-crypto` con `npx @expo/agent-cli install` (si se requieren para `GoogleDriveBackupAdapter`) y verificar compatibilidad con `npx @expo/agent-cli status`.
- [x] 2.2 Extender `src/services/backup/BackupStoragePort.ts` (`signInAndRequestDriveAccess`, `signOutAndRevoke`, `folderExists`, `clearAndPrepareFolder`, `getConnectedAccount`), actualizar `LocalBackupAdapter.ts` (con memoria de carpetas existentes y soporte de mocks) e implementar `GoogleDriveBackupAdapter.ts` desacoplado con `expo-secure-store`.
- [x] 2.3 Actualizar `src/store/useSettingsStore.ts` con `connectedDriveEmail` y `knownDriveFolders` persistidos en `AsyncStorage`, verificando tipos con `npx @expo/agent-cli typecheck`.

## 3. Modales Temáticos y Flujo Completo en Ajustes

- [x] 3.1 Crear `src/components/common/ThemedConfirmModal.tsx` (modal temático Light/Dark con `BlurView` `intensity={16}`, Fredoka, `MaterialIcons`, `if (!visible) return null;`, cierre al tocar fuera) para advertencias de cuenta y carpeta.
- [x] 3.2 Refactorizar `src/app/(tabs)/ajustes.tsx` eliminando el botón `"Cerrar sesión"` legacy y `Alert.alert`, e implementando:
  - Activación del checkbox `"¿Guardar recetas en Google Drive?"` con OAuth/permisos y reversión + feedback inline si se cancela o rechaza.
  - Desactivación del checkbox con modal temático advirtiendo conservación de recetas locales y eliminación de la cuenta vinculada.
  - Detección de carpeta existente al reactivar con modal temático advirtiendo eliminación de contenido y opción de confirmar o cambiar el nombre de carpeta (enfocando el `TextInput`).
  - Actualizar `src/components/navigation/FloatingTabBar.tsx` (`ROUTES_WITH_BOTTOM_DOCK`) si `Ajustes` ya no usa `BottomBlurDock` al retirar el botón inferior `"Cerrar sesión"`.

## 4. Documentación, Verificación y Entrega

- [x] 4.1 Actualizar `README.md`, `AGENTS.md` y `docs/PRODUCT_SPEC.md` (eliminando referencias al Login inicial obligatorio, reflejando el Splash minimalista y el flujo de Google Drive en Ajustes) y verificar todos los enlaces relativos.
- [x] 4.2 Ejecutar pruebas unitarias de los flujos del puerto de Drive (activar, cancelar, desactivar, carpeta existente), `npx @expo/agent-cli typecheck`, `npx @expo/agent-cli lint` y `npx @expo/agent-cli smoke --ios --route /ajustes`, y entregar título conciso y descripción lista para el Merge Request.
