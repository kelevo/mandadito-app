# 🛒 Mandadito

Aplicación móvil open-source hecha con **React Native + Expo + TypeScript** para planear comidas semanales, consolidar automáticamente la lista de compras (*El Mandadito*) y respaldar tu recetario en **Google Drive**.

> Diseñada para uso personal (Android inicialmente, con portabilidad a iOS) y estructurada bajo un flujo **Spec-Driven Development** con **OpenSpec** y **Antigravity IDE**.

---

## ✨ Funcionalidades Principales

- **Planeación semanal ordenada:** organiza tus semanas por **año → mes → semana** con color dinámico por semana y estado (`Completada`, `Pendiente`, semana actual).
- **Vista diaria intuitiva:** selector de días (`Dom`–`Sáb`), tarjetas de comidas con **swipe-to-delete**, complementos opcionales e indicador visual cuando una comida ya tiene receta vinculada.
- **Consolidación inteligente (*El Mandadito*):** agrupa ingredientes de toda la semana por categoría (`Frutas y verduras`, `Carnes`, `Lacteos`, `Condimentos`, `General`, `Otro`), suma cantidades con unidades compatibles, conserva el origen por platillo y permite agregar artículos extra y marcar lo ya surtido.
- **Recetas con dos caminos:**
  1. **Sin receta:** al tocar una comida, abre el editor precargado con sus ingredientes del mandadito para completar pasos, complementos y tags.
  2. **Con receta:** abre la vista de lectura/edición de la receta completa.
- **Respaldo en Google Drive:** sincronización configurable en carpeta dedicada (por defecto `Recetas de Mandadito`).
- **Modo Light y Dark:** tokens de color dedicados y tipografía **Fredoka**.

---

## 🎨 Vistas de Referencia (Figma)

Las capturas de diseño se encuentran en [`docs/figma-views/`](./docs/figma-views/):

| Pantalla | Referencia | Descripción |
| :--- | :--- | :--- |
| **Login** | [`Login.jpg`](./docs/figma-views/Login.jpg) | Logo, ilustración 3D e inicio de sesión con Google |
| **Semanas (Home)** | [`Semanas.jpg`](./docs/figma-views/Semanas.jpg) | Alerta de pendientes, selector fijo de año + scroll horizontal de meses y tarjetas de semana |
| **Detalle de Semana** | [`DetalleSemana.jpg`](./docs/figma-views/DetalleSemana.jpg) | Selector `Dom`–`Sáb`, tarjetas de comida con swipe-to-delete y CTA *Ver mandadito* |
| **Agregar Comida** | [`DetalleSemana_agregarComida.jpg`](./docs/figma-views/DetalleSemana_agregarComida.jpg) | Bottom sheet para tipo, nombre, complemento e ingredientes |
| **Agregar Ingrediente** | [`AgregarComida_agregarIngrediente.jpg`](./docs/figma-views/AgregarComida_agregarIngrediente.jpg) | Nombre, cantidad/monto, unidad (`KG`, `Piezas`, etc.) y grupo de compra |
| **El Mandadito** | [`Mandadito.jpg`](./docs/figma-views/Mandadito.jpg) | Checklist semanal consolidada por categoría, filtros, *Ya surtido* y extras |
| **Receta Completa** | [`RecetaCompleta.jpg`](./docs/figma-views/RecetaCompleta.jpg) | Vista de lectura con ingredientes, pasos numerados y estado de Drive |
| **Editar / Nutrir Receta** | [`RecetaCompletaEditarComplementar.jpg`](./docs/figma-views/RecetaCompletaEditarComplementar.jpg) | Edición completa o creación precargada desde ingredientes del mandadito |
| **Ajustes** | [`Ajustes.jpg`](./docs/figma-views/Ajustes.jpg) | Respaldo en Google Drive, nombre de carpeta y cierre de sesión |

---

## 🖌️ Identidad Visual

- **Tipografía:** `Fredoka` (`Regular`, `Medium`, `SemiBold`, `Bold`)
- **Iconografía:** `@expo/vector-icons` (`MaterialIcons`)
- **Paleta de colores:**

| Token | Hex | Rol principal |
| :--- | :--- | :--- |
| `primary` | `#7692FF` | Botones principales / acento interactivo |
| `secondary` | `#7486D6` | Acento secundario / estados intermedios |
| `tertiary` | `#ABD2FA` | Detalles suaves / badges secundarios |
| `surface` | `#091540` | Fondo base en Modo Dark / texto de alto contraste |
| `surfaceCard` | `#101D54` | Tarjetas y contenedores en Modo Dark |
| `chipActive` | `#1B2CC1` | Chips activos, semana actual y énfasis |
| `outlineSubtle` | `#1E2D6B` | Bordes sutiles en Modo Dark |
| `primarySoft` | `#EEF1FF` | Fondo base en Modo Light |
| `error` | `#BA1A1A` | Alertas, eliminación y cierre de sesión |

---

## 🧭 Navegación y Arquitectura

```text
[Login con Google]
       │
       ▼
[App Principal — Bottom Nav Flotante]
 ├── Semanas ──► DetalleSemana ──► [Modal Agregar Comida] ──► [Modal Agregar Ingrediente]
 │                    │
 │                    ├──► Mandadito (Checklist consolidada + extras)
 │                    └──► Receta (Camino 1: precargada / Camino 2: completa)
 ├── Recetas ──► Detalle / Editar Receta
 └── Ajustes (Google Drive, carpeta, sesión)
```

### Estructura del Repositorio

```text
mandadito-app/
├── src/
│   ├── app/              # Rutas y pantallas con Expo Router
│   ├── components/       # Componentes de UI reutilizables
│   ├── store/            # Estado global (Zustand)
│   ├── services/         # Integraciones externas (Google Drive, Auth)
│   ├── theme/            # Tokens Light/Dark y tipografía
│   └── types/            # Tipos e interfaces TypeScript del dominio
├── openspec/             # Especificaciones vivas y cambios (OpenSpec SDD)
├── docs/figma-views/     # Capturas de referencia de Figma
├── assets/               # Íconos, splash e ilustraciones
├── MANDADITO_SPEC.md     # Especificación funcional y esquema de datos
└── AGENTS.md             # Reglas e instrucciones para agentes de IA
```

---

## 🛠️ Stack Tecnológico

- **Expo** (`~58`) & **React Native** (`0.88`) + **React** (`19`) + **TypeScript**
- **Expo Router** para navegación basada en archivos (`src/app/`)
- **Zustand** para gestión de estado
- **AsyncStorage** y **Expo Secure Store** para persistencia local y credenciales
- **React Native Gesture Handler** y **Reanimated** para gestos (*swipe-to-delete*) y animaciones
- **@expo/vector-icons** (`MaterialIcons`)

---

## 🚀 Instalación y Ejecución Local

### Requisitos
- Node.js (LTS recomendado)
- Expo CLI / `@expo/agent-cli`
- Android Studio (emulador Android) o Xcode (simulador iOS) o dispositivo físico con Expo Go / development build

### Pasos

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar el servidor de desarrollo
npm start
# o directamente en plataforma:
npm run android
npm run ios
```

Para instalar nuevos paquetes compatibles con la versión de Expo del proyecto, usa siempre:

```bash
npx @expo/agent-cli install <paquete>
```

Y antes de abrir un PR o cerrar una tarea:

```bash
npx @expo/agent-cli typecheck
npx @expo/agent-cli lint
```

---

## 📋 Flujo Spec-Driven Development (OpenSpec)

Este proyecto utiliza **OpenSpec** para planificar, especificar y verificar cada cambio antes de escribir código:

- **Especificación base:** [`MANDADITO_SPEC.md`](./MANDADITO_SPEC.md)
- **Guía para agentes:** [`AGENTS.md`](./AGENTS.md)
- **Configuración y artefactos OpenSpec:** [`openspec/config.yaml`](./openspec/config.yaml), `openspec/specs/` y `openspec/changes/`
- **Skills habilitadas (perfil `custom` completo):** `explore`, `propose`, `new`, `continue`, `ff`, `apply`, `verify`, `update`, `sync`, `archive`, `bulk-archive`, `onboard`.

Comandos útiles de OpenSpec:

```bash
openspec status      # Estado de artefactos del cambio activo
openspec list        # Listar cambios activos (--specs para especificaciones)
openspec doctor      # Validar salud de la configuración OpenSpec
```

---

## 🗺️ Roadmap

- **v1.0.0 (MVP):** Login con Google, navegación con Expo Router, Semanas, Detalle de Semana con *swipe-to-delete*, modales de comida e ingrediente, consolidación en *El Mandadito*, Recetas (2 caminos) y respaldo en Google Drive.
- **v1.x (Evolución):** Generación inteligente de menú semanal al alcanzar ~30 recetas (modo aleatorio con regla anti-proteína consecutiva o token de IA opcional del usuario).

---

## 📄 Licencia

Distribuido bajo licencia **MIT**. Consulta el archivo [`LICENSE`](./LICENSE) para más detalles.
