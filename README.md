<div align="center">

<br />

<img src="./docs/assets-utiles/LogoCompletoConMAzul.svg" alt="Mandadito Logo" width="260" />

<br />
<br />

**Planea tus comidas semanales, consolida automáticamente tu lista de compras (*El Mandadito*) y respalda tu recetario en Google Drive.**

<p>
  <img src="https://img.shields.io/badge/Expo-SDK%2058-000020?style=flat-square&logo=expo&logoColor=white" alt="Expo SDK 58" />
  <img src="https://img.shields.io/badge/React%20Native-0.88-61DAFB?style=flat-square&logo=react&logoColor=091540" alt="React Native 0.88" />
  <img src="https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Navigation-Expo%20Router-1B2CC1?style=flat-square" alt="Expo Router" />
  <img src="https://img.shields.io/badge/State-Zustand%20%2B%20AsyncStorage-7692FF?style=flat-square" alt="Zustand" />
  <img src="https://img.shields.io/badge/Workflow-OpenSpec%20SDD-7486D6?style=flat-square" alt="OpenSpec SDD" />
  <img src="https://img.shields.io/badge/License-MIT-success?style=flat-square" alt="MIT License" />
</p>

[Estado del Proyecto](#-estado-actual-del-proyecto) •
[Vistas de Diseño](#-vistas-de-diseño-figma) •
[Identidad y Assets](#-identidad-visual-y-assets) •
[Arquitectura](#-arquitectura-y-estructura) •
[Instalación](#-instalación-y-ejecución-local) •
[OpenSpec SDD](#-flujo-spec-driven-development-openspec)

</div>

---

## 💡 ¿Qué es Mandadito?

Cada fin de semana toca armar la lista para el mercado y el súper con frutas, verduras, lácteos, carnes y abarrotes para las comidas de la semana. **Mandadito** es una aplicación móvil *open-source* y *offline-first* (diseñada inicialmente para Android con portabilidad a iOS) que centraliza ese flujo:

- **Planeación semanal ordenada** por **año → mes → semana**, con color dinámico por semana y estado (`Completada`, `Actual`, `Pendiente`).
- **Vista diaria con gestos nativos** (`Dom`–`Sáb`, *swipe-to-delete*, complementos e indicador de receta vinculada).
- **Consolidación inteligente (*El Mandadito*)** que suma cantidades compatibles por ingrediente/categoría y conserva el origen por platillo.
- **Recetario con dos caminos:** nutre nuevas recetas directamente desde los ingredientes de una comida o consulta/edita recetas completas.
- **Respaldo desacoplado en Google Drive** (carpeta configurable, por defecto `Recetas de Mandadito`).

---

## 📊 Estado Actual del Proyecto

### ✅ Implementado (Base Offline-First + Vista Semanas)

- **Navegación y Diseño Base (`Expo Router` + `Fredoka` + `MaterialIcons`):**
  - Enrutamiento basado en archivos en `src/app/` con pestañas `Semanas`, `Recetas` y `Ajustes`.
  - **Temas Light y Dark** con tokens centralizados (`src/theme/`) y selector en `Ajustes` (`Claro`, `Oscuro`, `Sistema`).
  - **Logo SVG oficial adaptativo** (`MandaditoLogo` con `react-native-svg`, "M" en `#7692FF` y texto `#1D1D1B` en Light / `#FFFFFF` en Dark).
  - **Barra inferior flotante con *Background Blur*** (`FloatingTabBar` + `BottomBlurDock` usando `expo-blur`, bordes superiores `20px` y despeje inferior sobre los botones del sistema).
- **Pantalla `Semanas`:**
  - Selector fijo flotante de año (`2026 ⌄`) con sombra direccional de Figma sobre el `ScrollView` horizontal de meses sin recorte rectangular brusco.
  - Tarjetas de semanas ordenadas cronológicamente con color dinámico, estado (`Completada`, semana actual con conteo de comidas/pendientes y `Pendiente`) y acceso rápido a duplicación.
  - Alerta superior de productos pendientes preparada con visibilidad condicional (`surtidoActivo`, oculta hasta activar el flujo de surtido).
  - Modal de **Crear / Duplicar semana** con *blur* ligero en el fondo, cierre al tocar fuera del modal y **validación de calendario real** (`src/utils/weekDateValidation.ts`): impide semanas duplicadas, rangos invertidos y días inexistentes en el mes (incluyendo años bisiestos y cruces de fin de mes).
- **Persistencia Local y Arquitectura Desacoplada:**
  - Stores de **Zustand** persistidos con `AsyncStorage` (`useSemanasStore`, `useSettingsStore`), datos iniciales semilla idempotentes para `2026` y selectores puros.
  - Puerto de respaldo desacoplado (`BackupStoragePort` + `LocalBackupAdapter`) listo para conectar Google Drive sin modificar UI ni stores.
- **Calidad:** `typecheck`, `lint` (ESLint flat config de Expo) y prueba `smoke --ios` en verde.

### 🚧 Próximas Fases (Roadmap)

- [ ] **Detalle de Semana:** selector diario `Dom`–`Sáb`, *swipe-to-delete* y modales *Agregar Comida* / *Agregar Ingrediente*.
- [ ] **El Mandadito:** checklist semanal consolidada por categoría, filtros, *Ya surtido*, artículos extra y activación de `surtidoActivo`.
- [ ] **Recetario (2 caminos):** lectura completa, edición y creación precargada desde ingredientes del mandadito.
- [ ] **Google OAuth + Google Drive:** pantalla de Login con Google y adaptador `GoogleDriveBackupAdapter`.
- [ ] **v1.x (Post-MVP):** generación inteligente de menú semanal (~30 recetas, regla anti-proteína consecutiva o token de IA opcional).

---

## 📱 Vistas de Diseño (Figma)

Referencias visuales ubicadas en [`docs/figma-views/`](./docs/figma-views/):

<table>
  <tr>
    <td align="center" width="33%">
      <img src="./docs/figma-views/Semanas.jpg" alt="Semanas" width="210" /><br />
      <strong>Semanas (Home)</strong><br />
      <sub>✅ Implementada</sub>
    </td>
    <td align="center" width="33%">
      <img src="./docs/figma-views/Ajustes.jpg" alt="Ajustes" width="210" /><br />
      <strong>Ajustes</strong><br />
      <sub>✅ Base local + Tema</sub>
    </td>
    <td align="center" width="33%">
      <img src="./docs/figma-views/Login.jpg" alt="Login" width="210" /><br />
      <strong>Login con Google</strong><br />
      <sub>🚧 Próximamente</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="33%">
      <img src="./docs/figma-views/DetalleSemana.jpg" alt="Detalle de Semana" width="210" /><br />
      <strong>Detalle de Semana</strong><br />
      <sub>🚧 Próximamente</sub>
    </td>
    <td align="center" width="33%">
      <img src="./docs/figma-views/DetalleSemana_agregarComida.jpg" alt="Agregar Comida" width="210" /><br />
      <strong>Modal Agregar Comida</strong><br />
      <sub>🚧 Próximamente</sub>
    </td>
    <td align="center" width="33%">
      <img src="./docs/figma-views/AgregarComida_agregarIngrediente.jpg" alt="Agregar Ingrediente" width="210" /><br />
      <strong>Modal Agregar Ingrediente</strong><br />
      <sub>🚧 Próximamente</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="33%">
      <img src="./docs/figma-views/Mandadito.jpg" alt="El Mandadito" width="210" /><br />
      <strong>El Mandadito (Checklist)</strong><br />
      <sub>🚧 Próximamente</sub>
    </td>
    <td align="center" width="33%">
      <img src="./docs/figma-views/RecetaCompleta.jpg" alt="Receta Completa" width="210" /><br />
      <strong>Receta Completa</strong><br />
      <sub>🚧 Próximamente</sub>
    </td>
    <td align="center" width="33%">
      <img src="./docs/figma-views/RecetaCompletaEditarComplementar.jpg" alt="Editar Receta" width="210" /><br />
      <strong>Editar / Nutrir Receta</strong><br />
      <sub>🚧 Próximamente</sub>
    </td>
  </tr>
</table>

---

## 🎨 Identidad Visual y Assets

Recursos gráficos originales en [`docs/assets-utiles/`](./docs/assets-utiles/) (incluye archivo editable [`Logo.ai`](./docs/assets-utiles/Logo.ai)):

<table>
  <tr>
    <td align="center" width="33%">
      <img src="./docs/assets-utiles/LogoCompletoConMAzul.svg" alt="Logo con M Azul" width="190" /><br />
      <strong>Logo Oficial (M Azul)</strong><br />
      <sub><code>LogoCompletoConMAzul.svg</code></sub>
    </td>
    <td align="center" width="33%">
      <img src="./docs/assets-utiles/LogoCompleto.svg" alt="Logo Monocromático" width="190" /><br />
      <strong>Logo Monocromático</strong><br />
      <sub><code>LogoCompleto.svg</code></sub>
    </td>
    <td align="center" width="33%">
      <img src="./docs/assets-utiles/ImagenLogin.png" alt="Ilustración 3D Login" width="150" /><br />
      <strong>Ilustración 3D (Login)</strong><br />
      <sub><code>ImagenLogin.png</code></sub>
    </td>
  </tr>
</table>

### Tipografía y Paleta de Colores

- **Tipografía:** **Fredoka** (`Regular`, `Medium`, `SemiBold`, `Bold` vía `@expo-google-fonts/fredoka`)
- **Iconografía:** `@expo/vector-icons` (`MaterialIcons`)

| Token | Hex | Rol principal |
| :--- | :--- | :--- |
| `primary` | `#7692FF` | Botones principales / acento interactivo / "M" del logo |
| `secondary` | `#7486D6` | Acento secundario / estados intermedios |
| `tertiary` | `#ABD2FA` | Detalles suaves / badges secundarios |
| `surface` | `#091540` | Fondo base en Modo Dark / texto de alto contraste |
| `surfaceCard` | `#101D54` | Tarjetas y contenedores en Modo Dark |
| `chipActive` | `#1B2CC1` | Chips activos, semana actual y títulos de énfasis |
| `outlineSubtle` | `#1E2D6B` | Bordes sutiles en Modo Dark |
| `primarySoft` | `#EEF1FF` | Fondo base en Modo Light |
| `error` | `#BA1A1A` | Alertas, eliminación y cierre de sesión |

---

## 🧭 Arquitectura y Estructura

```text
[Login con Google (próximamente)]
       │
       ▼
[App Principal — FloatingTabBar + BottomBlurDock]
 ├── Semanas ──► DetalleSemana ──► [Modal Agregar Comida] ──► [Modal Agregar Ingrediente]
 │                    │
 │                    ├──► Mandadito (Checklist consolidada + extras)
 │                    └──► Receta (Camino 1: precargada / Camino 2: completa)
 ├── Recetas ──► Detalle / Editar Receta
 └── Ajustes (Tema Light/Dark, Google Drive local, carpeta)
```

### Estructura Actual del Repositorio

```text
mandadito-app/
├── src/
│   ├── app/                                # Rutas Expo Router
│   │   ├── _layout.tsx                     # Root Layout (Fredoka, ThemeProvider, Stack)
│   │   ├── index.tsx                       # Redirección inicial a /(tabs)/semanas
│   │   ├── (tabs)/
│   │   │   ├── _layout.tsx                 # Tabs con FloatingTabBar
│   │   │   ├── semanas.tsx                 # Pantalla principal Semanas
│   │   │   ├── recetas.tsx                 # Vista base Recetas
│   │   │   └── ajustes.tsx                 # Preferencias locales y selector de tema
│   │   ├── semana/[id].tsx                 # Ruta destino Detalle de Semana
│   │   └── mandadito/[semanaId].tsx        # Ruta destino El Mandadito
│   ├── components/
│   │   ├── common/MandaditoLogo.tsx        # Logo SVG oficial adaptativo Light/Dark
│   │   ├── navigation/
│   │   │   ├── FloatingTabBar.tsx          # Barra inferior flotante de 3 pestañas
│   │   │   └── BottomBlurDock.tsx          # Contenedor inferior con Background Blur
│   │   └── semanas/
│   │       ├── PendingAlertBanner.tsx      # Alerta condicional de surtido activo
│   │       ├── YearMonthFilter.tsx         # Selector flotante de año + scroll de meses
│   │       ├── WeekCard.tsx                # Tarjeta de semana con estado y color dinámico
│   │       └── WeekActionModal.tsx         # Modal con blur para crear/duplicar semanas
│   ├── services/backup/                    # Puerto desacoplado (BackupStoragePort + LocalBackupAdapter)
│   ├── store/                              # Zustand + AsyncStorage (semanas, ajustes, seed, selectores)
│   ├── theme/                              # Tokens Light/Dark, tipografía y ThemeProvider
│   ├── types/mandadito.ts                  # Interfaces TypeScript del dominio
│   └── utils/weekDateValidation.ts         # Reglas de calendario real y unicidad de semanas
├── openspec/                               # Especificaciones y cambios (OpenSpec SDD)
├── docs/
│   ├── assets-utiles/                      # Logos vectoriales (.svg, .ai) e ilustración 3D
│   └── figma-views/                        # Capturas de referencia de Figma
├── MANDADITO_SPEC.md                       # Especificación funcional y esquema de datos
└── AGENTS.md                               # Reglas y convenciones UI para agentes de IA
```

---

## 🛠️ Stack Tecnológico

| Categoría | Tecnologías |
| :--- | :--- |
| **Core** | Expo `~58.1`, React Native `0.88`, React `19.3`, TypeScript `~6.0` |
| **Navegación** | `expo-router`, `expo-linking`, `react-native-screens`, `react-native-safe-area-context` |
| **Estado y Persistencia** | `zustand`, `@react-native-async-storage/async-storage`, `expo-secure-store` |
| **UI, SVG y Efectos** | `react-native-svg`, `expo-blur`, `expo-font`, `@expo-google-fonts/fredoka`, `@expo/vector-icons` (`MaterialIcons`) |
| **Gestos y Animaciones** | `react-native-gesture-handler`, `react-native-reanimated`, `react-native-worklets` |
| **Calidad** | ESLint `^9` (`eslint-config-expo`), TypeScript strict, `@expo/agent-cli` |

---

## 🚀 Instalación y Ejecución Local

### Requisitos
- Node.js (LTS recomendado)
- Android Studio (emulador Android), Xcode (simulador iOS) o dispositivo físico con Expo Go

### Comandos

```bash
# 1. Instalar dependencias
npm install --legacy-peer-deps

# 2. Iniciar servidor de desarrollo
npm start
# o directamente en plataforma:
npm run android
npm run ios
```

Para instalar nuevos paquetes compatibles con Expo SDK 58:

```bash
npx @expo/agent-cli install <paquete>
```

### Validación y Smoke Test

```bash
npx @expo/agent-cli typecheck     # Verificación de tipos TypeScript
npx @expo/agent-cli lint          # ESLint (eslint-config-expo)
npx @expo/agent-cli smoke --ios   # Compilación de bundle + ejecución + captura en simulador
```

---

## 📋 Flujo Spec-Driven Development (OpenSpec)

Este repositorio sigue **Spec-Driven Development** con **OpenSpec** (perfil `custom` con las 12 skills en `.agents/skills/`):

- **Especificación funcional base:** [`MANDADITO_SPEC.md`](./MANDADITO_SPEC.md)
- **Convenciones de arquitectura y UI:** [`AGENTS.md`](./AGENTS.md)
- **Configuración OpenSpec:** [`openspec/config.yaml`](./openspec/config.yaml)
- **Cambios completados listos para archivar:**
  - [`semanas-storage-local`](./openspec/changes/semanas-storage-local/) — Base Expo Router, temas Light/Dark, almacenamiento local y pantalla `Semanas`.
  - [`semanas-ui-polish-rules`](./openspec/changes/semanas-ui-polish-rules/) — Logo SVG oficial, sombra direccional del selector de año, *Background Blur* inferior, alerta condicional y validación de rangos/duplicados.

```bash
openspec list        # Ver cambios activos (--specs para especificaciones principales)
openspec status      # Estado de artefactos de un cambio
openspec doctor      # Validar configuración del repositorio OpenSpec
```

---

## 📄 Licencia

Distribuido bajo licencia **MIT**. Consulta el archivo [`LICENSE`](./LICENSE) para más información.
