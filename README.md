<div align="center">

<br />

<img src="./assets/images/logo-mandadito.svg" alt="Mandadito" width="240" />

<br />
<br />

**App móvil *open-source* y *offline-first* para planear comidas semanales, consolidar la lista de compras (*El Mandadito*) y respaldar recetas en Google Drive.**

<p>
  <img src="https://img.shields.io/badge/Expo-SDK%2058-000020?style=flat-square&logo=expo&logoColor=white" alt="Expo SDK 58" />
  <img src="https://img.shields.io/badge/React%20Native-0.88-61DAFB?style=flat-square&logo=react&logoColor=091540" alt="React Native 0.88" />
  <img src="https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript Strict" />
  <img src="https://img.shields.io/badge/Expo%20Router-File--Based-1B2CC1?style=flat-square" alt="Expo Router" />
  <img src="https://img.shields.io/badge/Zustand-Offline--First-7692FF?style=flat-square" alt="Zustand" />
  <img src="https://img.shields.io/badge/License-MIT-success?style=flat-square" alt="MIT License" />
</p>

<br />

<img src="./docs/figma-views/portadareadme.png" alt="Portada Mandadito" width="100%" />

</div>

---

## ¿Qué es Mandadito?

**Mandadito** centraliza la planeación semanal de comidas y las compras del mercado o súper en una sola app para Android e iOS:

- **Arranque *offline-first* inmediato** mediante un **Splash minimalista** con el logotipo oficial (sin pantalla de Login obligatoria).
- **Planeación semanal ordenada** por año, mes y semana, con color dinámico y seguimiento de estado (`Completada`, `Actual`, `Pendiente`).
- **Vista diaria con gestos nativos** (`Dom`–`Sáb`), *swipe-to-delete*, complementos e indicador de receta vinculada.
- **Lista consolidada (*El Mandadito*)** que suma cantidades compatibles por ingrediente y categoría conservando el origen por platillo.
- **Recetario en dos caminos:** consulta/edita recetas completas o crea una nueva receta precargada desde los ingredientes de cualquier comida.
- **Respaldo opcional en Google Drive desde Ajustes** (OAuth desacoplado, carpeta configurable `Recetas de Mandadito`, verificación de carpeta existente y desconexión conservando recetas locales).

---

## Arquitectura y Stack

```text
src/
├── app/                   # Rutas Expo Router ((tabs)/semanas, recetas, ajustes, semana/[id], receta/[id], receta/editar, mandadito)
├── components/
│   ├── common/            # AppSplashScreen, MandaditoLogo, SwipeableDeleteRow, ConfirmDeleteModal, ThemedConfirmModal
│   ├── navigation/        # AppHeader, FloatingTabBar, BottomBlurDock
│   ├── semanas/           # YearMonthFilter, WeekCard, WeekActionModal, PendingAlertBanner
│   ├── detalle-semana/    # DaySelector, MealCard, MealFormModal, IngredientFormModal, IngredientRowItem
│   └── recetas/           # StepFormModal
├── services/backup/       # Puerto desacoplado BackupStoragePort + LocalBackupAdapter + GoogleDriveBackupAdapter
├── store/                 # Zustand + AsyncStorage (semanas, recetas, ajustes, seed, selectores)
├── theme/                 # Tokens Light/Dark, tipografía Fredoka y ThemeProvider
├── types/                 # Interfaces del dominio (SemanaPlan, ComidaSlot, IngredienteItem, Receta)
└── utils/                 # Validación de semanas, duplicados y cantidades/máscaras de ingredientes
```

| Capa | Tecnologías |
| :--- | :--- |
| **Framework** | Expo `~58.1`, React Native `0.88`, React `19.3`, TypeScript `~6.0` |
| **Navegación** | `expo-router`, `expo-linking`, `react-native-screens`, `react-native-safe-area-context` |
| **Estado y Datos** | `zustand`, `@react-native-async-storage/async-storage`, `expo-secure-store` |
| **Auth y Respaldo** | `expo-auth-session`, `expo-web-browser`, `expo-crypto` (Google Drive desacoplado en Ajustes) |
| **UI y Gestos** | `react-native-svg`, `expo-blur`, `react-native-gesture-handler`, `react-native-reanimated`, `@expo-google-fonts/fredoka`, `@expo/vector-icons` |
| **Calidad** | ESLint `^9` (`eslint-config-expo`), TypeScript strict, `@expo/agent-cli` |

---

## Instalación, Ejecución y Validación

### Requisitos
- Node.js (LTS)
- Android Studio (emulador Android), Xcode (simulador iOS) o dispositivo con Expo Go

### Desarrollo local

```bash
# Instalar dependencias
npm install --legacy-peer-deps

# Iniciar Expo
npm start
# o directamente en plataforma:
npm run android
npm run ios
```

Para agregar dependencias compatibles con Expo SDK 58 usa siempre `npx @expo/agent-cli install <paquete>`.

### Validación

```bash
npx @expo/agent-cli typecheck     # Verificación de tipos
npx @expo/agent-cli lint          # ESLint
npx @expo/agent-cli smoke --ios   # Bundle + ejecución + captura en simulador
```

---

## Desarrollo con OpenSpec

Mandadito usa **Spec-Driven Development** con **OpenSpec** antes de implementar nuevas funcionalidades:

- **Especificación base:** [`docs/PRODUCT_SPEC.md`](./docs/PRODUCT_SPEC.md)
- **Convenciones de arquitectura y UI:** [`AGENTS.md`](./AGENTS.md)
- **Configuración OpenSpec:** [`openspec/config.yaml`](./openspec/config.yaml)
- **Especificaciones activas:** [`openspec/specs/`](./openspec/specs/)
- **Historial archivado:** [`openspec/changes/archive/`](./openspec/changes/archive/)

---

## Contribuir

Las contribuciones son bienvenidas:

1. Haz un **fork** del repositorio.
2. Crea una rama descriptiva (`git checkout -b feat/mi-mejora`).
3. Sigue las convenciones de [`AGENTS.md`](./AGENTS.md) y valida con `npx @expo/agent-cli typecheck` y `npx @expo/agent-cli lint`.
4. Abre un **Pull Request** describiendo el cambio y su verificación.

---

## Licencia

Distribuido bajo licencia **MIT**. Consulta [`LICENSE`](./LICENSE).
