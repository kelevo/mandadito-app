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

</div>

---

## ¿Qué es Mandadito?

**Mandadito** centraliza la planeación semanal de comidas y las compras del mercado o súper en una sola app para Android e iOS:

- **Planeación semanal ordenada** por año, mes y semana, con color dinámico y seguimiento de estado (`Completada`, `Actual`, `Pendiente`).
- **Vista diaria con gestos nativos** (`Dom`–`Sáb`), *swipe-to-delete*, complementos e indicador de receta vinculada.
- **Lista consolidada (*El Mandadito*)** que suma cantidades compatibles por ingrediente y categoría conservando el origen por platillo.
- **Recetario en dos caminos:** consulta/edita recetas completas o crea una nueva receta precargada desde los ingredientes de cualquier comida.
- **Respaldo desacoplado en Google Drive** (carpeta configurable, por defecto `Recetas de Mandadito`).

---

## Vistas Clave

<table>
  <tr>
    <td align="center" width="33%">
      <img src="./docs/figma-views/Semanas.jpg" alt="Semanas" width="220" /><br />
      <strong>Semanas</strong>
    </td>
    <td align="center" width="33%">
      <img src="./docs/figma-views/DetalleSemana.jpg" alt="Detalle de Semana" width="220" /><br />
      <strong>Detalle de Semana</strong>
    </td>
    <td align="center" width="33%">
      <img src="./docs/figma-views/Mandadito.jpg" alt="El Mandadito" width="220" /><br />
      <strong>El Mandadito</strong>
    </td>
  </tr>
</table>

Consulta todas las pantallas de diseño en [`docs/figma-views/`](./docs/figma-views/).

---

## Estado del Proyecto

### ✅ Implementado
- **Navegación y tema:** Expo Router (`src/app/`), temas Light/Dark centralizados (`src/theme/`), tipografía Fredoka y `MaterialIcons`.
- **Header y Footer unificados:** `AppHeader` (`logo-only` y `with-back`) con logo SVG adaptativo y barra inferior flotante (`FloatingTabBar` + `BottomBlurDock` con *background blur*).
- **Pantalla `Semanas`:** selector flotante de año + scroll horizontal de meses, tarjetas con color dinámico y estado, y modal de crear/duplicar semana con validación de calendario real y bloqueo de duplicados.
- **Pantalla `DetalleSemana`:** selector diario `Dom`–`Sáb`, tarjetas de comidas con ícono de receta y complemento, *swipe-to-delete* izquierda/derecha persistido localmente y navegación preparada hacia los dos caminos de recetas.
- **Modales `Agregar / Editar comida` y `Agregar / Editar ingrediente`:** selector de tipo, vinculación opcional de complemento existente, lista de ingredientes en contenedor de alto fijo con scroll interno + edición al tocar + *swipe-to-delete*, entrada decimal normalizada (`,` / `.`, `> 0`), unidad/presentación (`KG`, `G`, `Piezas`, `L`, `ML`, `Lata`, `Manojo`, `Monto ($)`) y grupo de compra exclusivo.
- **Persistencia *offline-first*:** Zustand + `AsyncStorage`, datos semilla idempotentes, pantalla `Ajustes` en modo local y puerto desacoplado (`BackupStoragePort` + `LocalBackupAdapter`) listo para Google Drive.

### 🚧 Roadmap
- [ ] **El Mandadito:** consolidación semanal por categoría, filtros, *Ya surtido* y artículos extra.
- [ ] **Recetario:** lectura completa y creación/edición precargada desde ingredientes.
- [ ] **Google OAuth + Google Drive:** inicio de sesión y adaptador `GoogleDriveBackupAdapter`.
- [ ] **v1.x:** generación inteligente de menú semanal (~30 recetas, regla anti-proteína consecutiva o token de IA opcional).

---

## Arquitectura y Stack

```text
src/
├── app/                   # Rutas Expo Router ((tabs)/semanas, recetas, ajustes, semana/[id], mandadito, receta)
├── components/
│   ├── common/            # MandaditoLogo (SVG adaptativo Light/Dark)
│   ├── navigation/        # AppHeader, FloatingTabBar, BottomBlurDock
│   ├── semanas/           # YearMonthFilter, WeekCard, WeekActionModal, PendingAlertBanner
│   └── detalle-semana/    # DaySelector, MealCard, MealFormModal, IngredientFormModal, IngredientRowItem
├── services/backup/       # Puerto desacoplado BackupStoragePort + LocalBackupAdapter
├── store/                 # Zustand + AsyncStorage (semanas, ajustes, seed, selectores)
├── theme/                 # Tokens Light/Dark, tipografía Fredoka y ThemeProvider
├── types/                 # Interfaces del dominio (SemanaPlan, ComidaSlot, IngredienteItem, Receta)
└── utils/                 # Validación de semanas, duplicados y cantidades decimales de ingredientes
```

| Capa | Tecnologías |
| :--- | :--- |
| **Framework** | Expo `~58.1`, React Native `0.88`, React `19.3`, TypeScript `~6.0` |
| **Navegación** | `expo-router`, `expo-linking`, `react-native-screens`, `react-native-safe-area-context` |
| **Estado y Datos** | `zustand`, `@react-native-async-storage/async-storage`, `expo-secure-store` |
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
- **Historial archivado:** [`openspec/changes/archive/`](./openspec/changes/archive/) (`semanas-storage-local`, `semanas-ui-polish-rules`, `detalle-semana`, `shared-chrome-and-readme`).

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
