## Why

Requerir una pantalla de Login con Google al abrir la app agrega fricción innecesaria a una experiencia *offline-first* donde el usuario puede planear semanas y usar *El Mandadito* sin cuenta externa. Reemplazar el Login inicial por un **Splash minimalista** con el logotipo de Mandadito y centralizar la autenticación con Google, permisos de Google Drive y gestión de sesión/carpeta dentro de **Ajustes** simplifica el arranque y protege los datos del usuario con advertencias temáticas explícitas.

## What Changes

Tomando como referencia **`docs/PRODUCT_SPEC.md`** (Secciones 1, 2, 3 y 4) y **`AGENTS.md`**:

1. **Eliminación del Login obligatorio al arrancar:**
   - La app no bloquea el arranque con una pantalla de Login ni con *auth guards*; al concluir el Splash navega directamente a las pestañas principales (`/(tabs)/semanas`).
   - En `Ajustes`, el botón estático/deshabilitado `"Cerrar sesión"` se reemplaza por el flujo de vinculación y desconexión ligado al checkbox `"¿Guardar recetas en Google Drive?"` (mostrando el estado de cuenta vinculada cuando esté activa).
2. **Splash simple al inicio (`AppSplashScreen`):**
   - Pantalla inicial minimalista con únicamente el logotipo oficial de Mandadito (`MandaditoLogo`) centrado sobre el fondo temático (`#EEF1FF` en Light / `#091540` en Dark).
   - Transición suave hacia `/(tabs)/semanas` una vez cargadas las fuentes **Fredoka** y rehidratados los stores locales (`useSemanasStore`, `useRecetasStore`, `useSettingsStore`).
3. **Google Drive y OAuth desacoplado en `Ajustes`:**
   - Extender el puerto `BackupStoragePort` (`src/services/backup/BackupStoragePort.ts`) con contrato de autenticación y gestión de carpeta en Drive (`signInAndRequestDriveAccess`, `signOutAndRevoke`, `folderExists`, `clearAndPrepareFolder`, `getConnectedAccount`) respaldado por:
     - Un adaptador listo para OAuth + Google Drive REST API (`GoogleDriveBackupAdapter`, usando `expo-auth-session` / `expo-web-browser` + `expo-secure-store` cuando existan client IDs configurados) y
     - Un adaptador local/mock inyectable (`LocalBackupAdapter`) que simula los flujos de autorización, cancelación y detección de carpeta existente para desarrollo *offline-first* y pruebas unitarias.
   - **Al marcar el checkbox `"¿Guardar recetas en Google Drive?"`:**
     - Solicita inicio de sesión con Google y permisos de Google Drive (`drive.file`).
     - Si el usuario cancela o rechaza permisos, revierte el checkbox a desmarcado y muestra feedback temático claro.
     - Si la carpeta configurada ya existe en Drive (al volver a activar con el mismo nombre), advierte explícitamente con un modal temático de Mandadito que la carpeta ya existe y que se eliminará su contenido para sobrescribirla, permitiendo **Confirmar y sobrescribir** o **Cambiar nombre de carpeta**.
   - **Al desmarcar el checkbox (desactivar Google Drive):**
     - Muestra un modal temático de Mandadito (`ThemedConfirmModal`, misma estética Light/Dark, Fredoka, `BlurView`, `MaterialIcons`, sin alertas nativas) advirtiendo que las recetas locales se conservarán pero la cuenta de Google vinculada se eliminará de la app.
     - Al confirmar, limpia la sesión en `expo-secure-store`, revoca/desconecta el adaptador y desactiva la sincronización remota.
4. **Documentación y entrega:**
   - Actualizar `README.md` (arquitectura, flujo de arranque con Splash, Google Drive opcional en Ajustes y eliminación de referencias al Login inicial) y `AGENTS.md` / `docs/PRODUCT_SPEC.md`.
   - Al finalizar la implementación, entregar título conciso y descripción lista para el Merge Request.

### Alcance (In Scope / Out of Scope)

- **In Scope:**
  - Componente `src/components/common/AppSplashScreen.tsx` y coordinación de arranque en `src/app/_layout.tsx` (esperando fuentes Fredoka + hidratación de stores locales).
  - Extensión de `BackupStoragePort`, `LocalBackupAdapter` y creación de `GoogleDriveBackupAdapter` desacoplado (`src/services/backup/`) + estado de cuenta conectada en `useSettingsStore`.
  - Modal temático reutilizable `src/components/common/ThemedConfirmModal.tsx` (o extensión de `ConfirmDeleteModal`) para las advertencias de desconexión de cuenta y sobrescritura de carpeta existente en Drive (reemplazando también el `Alert.alert` residual de `ajustes.tsx`).
  - Actualización completa de `src/app/(tabs)/ajustes.tsx` con los 3 flujos (activar + OAuth, desactivar + advertencia de conservación local/eliminación de cuenta, reactivar con carpeta existente + advertencia de borrado de contenido o cambio de nombre).
  - Actualización de `README.md` y `AGENTS.md` (eliminando referencias a Login obligatorio).
- **Out of Scope:**
  - Generación inteligente de menús con IA.
  - Cambios en la lógica de consolidación de *El Mandadito*.
  - Provisión de credenciales privadas de Google Cloud (el adaptador real lee variables `EXPO_PUBLIC_GOOGLE_*` si se configuran, operando limpiamente con el adaptador local desacoplado en su ausencia).

## Capabilities

### New Capabilities

- `splash-startup`: Pantalla inicial Splash minimalista centrada con el logotipo oficial `MandaditoLogo` (Light/Dark), transición limpia a `/(tabs)/semanas` tras cargar fuentes y estado local, sin pantalla de Login obligatoria al inicio.
- `drive-auth-in-settings`: Flujo desacoplado de vinculación, permisos, desconexión y verificación de carpeta existente de Google Drive centralizado en `Ajustes`, con modales temáticos de advertencia y reversión segura ante cancelación.

### Modified Capabilities

- `theme-and-navigation`: Actualizar el requisito `Barra inferior flotante de tres pestañas` eliminando la referencia al botón `"Cerrar sesión"` deshabilitado en `Ajustes` y alineándolo a la gestión de sesión/respaldo vinculada al checkbox de Google Drive.

## Impact

- **Arranque y navegación:** `src/app/_layout.tsx`, `src/components/common/AppSplashScreen.tsx`.
- **Servicios y estado:** `src/services/backup/BackupStoragePort.ts`, `src/services/backup/LocalBackupAdapter.ts`, `src/services/backup/GoogleDriveBackupAdapter.ts`, `src/store/useSettingsStore.ts`.
- **UI de Ajustes y modales:** `src/app/(tabs)/ajustes.tsx`, `src/components/common/ThemedConfirmModal.tsx` (eliminando `Alert.alert` de `ajustes.tsx`).
- **Documentación:** `README.md`, `AGENTS.md`.
- **Dependencias opcionales (vía `npx @expo/agent-cli install` si se agregan para OAuth):** `expo-auth-session`, `expo-web-browser`, `expo-crypto` (compatibles con Expo Go).
