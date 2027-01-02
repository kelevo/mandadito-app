## Why

Para iniciar el MVP de **Mandadito v1.0.0** de forma incremental y usable sin bloquearnos por integraciones externas, necesitamos establecer la base visual, la navegación principal y la persistencia local *offline-first*. Implementar primero la pantalla principal **Semanas** junto con el sistema de temas, la barra inferior flotante y el almacenamiento local desacoplado permite validar la experiencia central de planeación semanal antes de incorporar Google OAuth y la sincronización real con Google Drive en propuestas posteriores.

## What Changes

Tomando como referencia **`MANDADITO_SPEC.md`** (Secciones 1, 2, 3, 4 y 5) y las capturas en **`docs/figma-views/`** (`Semanas.jpg` y `Ajustes.jpg`, referenciadas como `Semanas_3.jpg` y `Ajustes_2.jpg` en la especificación):

- **Migración a Expo Router (`src/app/`) y navegación base:** configurar Expo Router como punto de entrada de la app con barra inferior flotante personalizada de 3 pestañas (`Semanas`, `Recetas`, `Ajustes`), dejando `Recetas` y `Ajustes` con sus pantallas base (incluyendo preferencias locales de respaldo en Drive y selección de tema Light/Dark en `Ajustes`).
- **Sistema de diseño (Tema Light/Dark + Tipografía):** definir los tokens de color de `MANDADITO_SPEC.md` (`#7692FF`, `#7486D6`, `#ABD2FA`, `#091540`, `#101D54`, `#1B2CC1`, `#1E2D6B`, `#EEF1FF`, `#BA1A1A`), cargar la familia tipográfica **Fredoka** (`Regular`, `Medium`, `SemiBold`, `Bold`) e integrar `@expo/vector-icons` (`MaterialIcons`).
- **Pantalla principal `Semanas`:** implementar el encabezado con logo **Mandadito**, alerta superior interactiva de productos pendientes en la semana actual, saludo, filtro de año fijo (`2026`) acoplado a un `ScrollView` horizontal de meses con *clipping* limpio (`overflow: 'hidden'`) sin encimar texto, tarjetas de semanas ordenadas por año/mes con color dinámico y estado (`Completada`, `Pendiente`, semana actual), CTA `Ver mandadito` y acción para crear o duplicar una semana.
- **Almacenamiento local *offline-first* y puerto de respaldo:** definir los tipos de dominio (`SemanaPlan`, `ComidaSlot`, `IngredienteItem`, `UnidadMedida`, `GrupoCompra`, `Receta`), implementar el store de Zustand persistido con `@react-native-async-storage/async-storage`, precargar datos semilla de ejemplo al primer inicio y definir una interfaz/puerto de repositorio desacoplado (`BackupStoragePort`) con adaptador local/stub para la futura integración con Google Drive.

### Alcance (In Scope / Out of Scope)

- **In Scope:**
  - Configuración base de **Expo Router** (`src/app/`) y barra inferior flotante de 3 pestañas (`Semanas`, `Recetas`, `Ajustes`).
  - Tokens de tema Light/Dark, carga de fuente **Fredoka** y uso de `MaterialIcons`.
  - Pantalla **Semanas** completa (alerta de pendientes, selector de año + meses clippeado, tarjetas con color dinámico y estado, crear/duplicar semana, navegación preparada hacia `semana/[id]` y `mandadito/[semanaId]`).
  - Pantalla **Ajustes** en modo local (toggle de respaldo en Drive, nombre de carpeta por defecto `Recetas de Mandadito` y selector de tema Light/Dark; sin sesión real de Google).
  - Store Zustand con persistencia local en AsyncStorage, datos iniciales de ejemplo e interfaz desacoplada para futura sincronización con Google Drive.
- **Out of Scope:**
  - Autenticación real con Google OAuth y pantalla funcional de Login.
  - Subida, descarga o listado real de archivos en Google Drive.
  - Pantallas completas de `DetalleSemana`, modales de comida/ingrediente, checklist consolidada de `El Mandadito` y editor de `Recetas` (se cubrirán en cambios posteriores; aquí solo se preparan rutas/placeholders mínimos de navegación si se toca una tarjeta o el CTA).
  - Generación inteligente de menús con IA o tokens externos.

## Capabilities

### New Capabilities

- `theme-and-navigation`: Sistema de tokens de tema Light/Dark, tipografía Fredoka, iconografía MaterialIcons, enrutamiento con Expo Router (`src/app/`) y barra inferior flotante de 3 pestañas (`Semanas`, `Recetas`, `Ajustes`).
- `semanas-home`: Vista principal de `Semanas` con alerta interactiva de pendientes, selector de año fijo y meses con scroll horizontal clippeado, tarjetas de semanas con color dinámico/estado y creación o duplicación de semanas.
- `local-storage-repository`: Modelo de datos TypeScript, persistencia local *offline-first* con Zustand + AsyncStorage, datos iniciales de ejemplo y puerto desacoplado para respaldo futuro en Google Drive.

### Modified Capabilities

<!-- Ninguna capacidad existente en openspec/specs/ se modifica en este primer cambio. -->

## Impact

- **Dependencias nuevas (vía `npx @expo/agent-cli install`):** `expo-router`, `expo-linking`, `expo-constants`, `react-native-safe-area-context`, `react-native-screens`, `expo-font`, `@expo-google-fonts/fredoka`.
- **Configuración del proyecto:** actualización de `package.json` (`main: "expo-router/entry"`) y `app.json` (`scheme`, plugin `expo-router` y `expo-font`).
- **Estructura de código:** creación de `src/app/`, `src/theme/`, `src/types/`, `src/store/`, `src/services/` y `src/components/` (reemplazando el punto de entrada `App.tsx` / `index.ts` por Expo Router).
- **Documentación/Specs:** introduce las primeras 3 capacidades base en `openspec/changes/semanas-storage-local/specs/`.
