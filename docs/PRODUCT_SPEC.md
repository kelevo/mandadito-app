# Mandadito — Esquema Funcional, Identidad Visual y Guía de Implementación (v1.0.0)

> Documento base para el repositorio open-source **`mandadito-app`** (React Native + Expo + TypeScript).  
> Diseñado para uso personal (Android inicialmente, con portabilidad a iOS) y preparado para flujo **Spec-Driven Development** con **OpenSpec** y **Antigravity IDE**.

---

## 1. Visión del Producto y Problemática

Cada fin de semana (sábado o domingo) se arma la lista para el mercado y el súper con frutas, verduras, lácteos, carnes y abarrotes destinados a desayunos, comidas, cenas y complementos de la semana.

**Mandadito** resuelve esto mediante:
- Planeación semanal ordenada por **año → mes → semana** (con color dinámico por semana).
- Vista diaria con selector de días (`Dom`–`Sáb`), **swipe-to-delete** en tarjetas de comida e indicador visual cuando una comida ya tiene receta vinculada.
- **Consolidación inteligente** de ingredientes por semana en la vista **Mandadito** (sumando cantidades compatibles y conservando el origen por platillo).
- Respaldo de recetas en **Google Drive** (carpeta configurable, por defecto `Recetas de Mandadito`) y dos caminos al abrir una comida:
  1. **Sin receta:** abre el editor precargado con los ingredientes del mandadito relacionados a la comida para nutrirla con pasos, complementos y tags.
  2. **Con receta:** abre la vista de lectura/edición de la receta.

---

## 2. Identidad Visual, Paleta de Colores y Tipografía

- **Tipografía principal:** **Fredoka** (`Regular`, `Medium`, `SemiBold`, `Bold` — cargar vía `expo-font` o `@expo-google-fonts/fredoka`).
- **Iconografía:** `@expo/vector-icons` (`MaterialIcons`).
- **Barra inferior flotante (3 pestañas):** `Semanas`, `Recetas`, `Ajustes`.

### 2.1 Tokens de Color (`Colores.jpg`)

| Token | Hex | Rol principal |
| :--- | :--- | :--- |
| `primary` | `#7692FF` | Botones principales / acento interactivo |
| `secondary` | `#7486D6` | Acento secundario / estados intermedios |
| `tertiary` | `#ABD2FA` | Detalles suaves / badges secundarios |
| `surface` | `#091540` | Fondo base en Modo Dark / texto oscuro de alto contraste |
| `surfaceCard` | `#101D54` | Tarjetas y contenedores en Modo Dark |
| `chipActive` | `#1B2CC1` | Chips activos, semana actual, títulos de énfasis |
| `outlineSubtle` | `#1E2D6B` | Bordes sutiles en Modo Dark |
| `primarySoft` | `#EEF1FF` | Fondo base en Modo Light |
| `error` | `#BA1A1A` | Alertas, eliminación y cierre de sesión |

### 2.2 Mapeo por Tema

- **Modo Light (base Figma):**
  - Fondo: `#EEF1FF` (`primarySoft`)
  - Tarjetas: `#FFFFFF` (borde sutil `#E2E8F8` o `#1E2D6B` en énfasis)
  - Énfasis / activo: `#1B2CC1` (`chipActive`) y `#7692FF` (`primary`)
  - Apoyo: `#ABD2FA` (`tertiary`)
  - Error / borrar: `#BA1A1A` (`error`)
- **Modo Dark:**
  - Fondo: `#091540` (`surface`)
  - Tarjetas: `#101D54` (`surfaceCard`)
  - Bordes: `#1E2D6B` (`outlineSubtle`)
  - Énfasis / activo: `#1B2CC1` (`chipActive`) y `#7692FF` (`primary`)
  - Apoyo: `#7486D6` (`secondary`) / `#ABD2FA` (`tertiary`)
  - Error / borrar: `#BA1A1A` (`error`)

### 2.3 Assets Estáticos

- Ilustración 3D del Login: `assets/images/login-basket-3d.png`
- Capturas de referencia de Figma: `docs/figma-views/`

---

## 3. Referencia de Vistas (Figma)

1. **Splash minimalista (Arranque *offline-first*)**
   - Pantalla inicial con únicamente el logotipo oficial de **Mandadito** centrado (`MandaditoLogo`, Light/Dark) mientras cargan las fuentes Fredoka y los stores locales, transitando directamente a **Semanas** sin Login obligatorio.
2. **Semanas (Home)** — `./docs/figma-views/Semanas_3.jpg`
   - Alerta superior interactiva de productos pendientes en la semana actual.
   - Selector de año fijo (`2026`) + `ScrollView` horizontal de meses (`overflow: 'hidden'`, sin encimar letras).
   - Tarjetas de semanas con indicador/color dinámico, estado (`Completada`, `Pendiente`, semana actual) y botón **Ver mandadito**.
3. **Detalle de Semana** — `./docs/figma-views/DetalleSemana_3.jpg`
   - Selector de días (`Dom`–`Sáb`) sincronizado con el encabezado del día y botón `+` para agregar comida.
   - Cards de comidas: tocar para abrir receta/edición; deslizar izquierda/derecha para eliminar.
   - Ícono de archivo si ya tiene receta; sub-línea si tiene complemento (ej. `Complemento: Sopa fría`).
   - CTA **Ver mandadito**.
4. **Modal Agregar Comida** — `./docs/figma-views/DetalleSemana_agregarComida_2.jpg`
   - Bottom sheet: tipo de comida, nombre, complemento opcional, lista de ingredientes con categoría y botón `+` para ingredientes.
5. **Modal Agregar Ingrediente** — `./docs/figma-views/AgregarComida_agregarIngrediente_2.jpg`
   - Nombre, cantidad/peso/monto, unidad (`KG`, `Piezas`, etc. vía select) y grupo (`Frutas y verduras`, `Carnes`, `Lacteos`, `Condimentos`, `General`, `Otro`).
6. **El Mandadito (Checklist Consolidada)** — `./docs/figma-views/Mandadito_2.jpg`
   - Consolidación semanal de ingredientes (suma cantidades compatibles, conserva origen por platillo) agrupada por categoría, filtros por chip, sección `Ya surtido` y botón **Agregar articulo extra**.
7. **Receta Completa (Lectura)** — `./docs/figma-views/RecetaCompleta_2.jpg`
   - Ingredientes con cantidades, pasos numerados, estado de sincronización con Google Drive y botón **Editar receta**.
8. **Editar / Nutrir Receta** — `./docs/figma-views/RecetaCompletaEditarComplementar_2.jpg`
   - **Camino 1 (sin receta):** precarga ingredientes del mandadito relacionados a la comida para completar pasos, tags y guardar en Drive.
   - **Camino 2 (con receta):** edición de ingredientes, pasos y complementos.
9. **Ajustes** — `./docs/figma-views/Ajustes_2.jpg`
   - Checkbox `"¿Guardar recetas en Google Drive?"` con OAuth/permisos de Google Drive, verificación de carpeta existente, desconexión con advertencia temática (conservando recetas locales), nombre de carpeta (`Recetas de Mandadito`) y selector de apariencia Light/Dark.

---

## 4. Diagrama de Navegación

```text
[Splash Minimalista (MandaditoLogo)]
       │
       ▼
[App Principal — Bottom Nav Flotante]
 ├── Semanas ──► DetalleSemana ──► [Modal Agregar Comida] ──► [Modal Agregar Ingrediente]
 │                    │
 │                    ├──► Mandadito (Checklist consolidada + extras)
 │                    └──► Receta (Camino 1: precargada / Camino 2: completa)
 ├── Recetas ──► Detalle / Editar Receta
 └── Ajustes (Google Drive OAuth, carpeta, desconexión, apariencia)
```

---

## 5. Esquema de Datos (TypeScript / JSON)

```ts
export type UnidadMedida =
  | 'KG'
  | 'G'
  | 'Piezas'
  | 'L'
  | 'ML'
  | 'Lata'
  | 'Manojo'
  | 'Monto';

export type GrupoCompra =
  | 'Frutas y verduras'
  | 'Carnes'
  | 'Lacteos'
  | 'Condimentos'
  | 'General'
  | 'Otro';

export interface IngredienteItem {
  id: string;
  nombre: string;
  cantidad: number;
  unidad: UnidadMedida;
  grupo: GrupoCompra;
  comprado?: boolean;
  origenComidaIds?: string[];
}

export interface ComidaSlot {
  id: string;
  dia: 'Dom' | 'Lun' | 'Mar' | 'Mié' | 'Jue' | 'Vie' | 'Sáb';
  tipo: 'Desayuno' | 'Comida' | 'Cena' | 'Merienda' | string;
  nombre: string;
  recetaId?: string;
  complementoNombre?: string;
  complementoRecetaId?: string;
  ingredientes: IngredienteItem[];
}

export interface SemanaPlan {
  id: string; // ej. "2026-12-13"
  anio: number;
  mes: number; // 1-12
  etiquetaRango: string; // "Semana del 13 al 19 de diciembre"
  colorHex: string;
  comidas: ComidaSlot[];
  extrasMandadito: IngredienteItem[];
}

export interface Receta {
  id: string;
  nombre: string;
  tagsProteina: string[]; // ej. ["Pollo"], ["Res"], ["Huevo"]
  complementoIds: string[];
  ingredientes: IngredienteItem[];
  pasos: string[];
  driveFileId?: string;
  actualizadaEn: string; // ISO-8601
}
```

---

## 6. Reglas de Negocio Clave

1. **Consolidación en El Mandadito:** Agrupar por `nombre` normalizado + `grupo`; sumar `cantidad` cuando coincida `unidad`. Si difieren unidades, mostrar desglose y conservar `origenComidaIds`.
2. **Dos caminos al tocar una comida:**
   - Si `recetaId` existe → abrir vista de lectura/edición de receta.
   - Si no existe → abrir editor precargado con `comida.ingredientes` para convertirla en receta y guardarla en Google Drive.
3. **Evolución v1.x (post-MVP):** Habilitar *Generación inteligente* al alcanzar ~30 recetas (modo aleatorio con regla anti-proteína consecutiva o token de IA opcional del usuario).

---

## 7. Setup Inicial en Mac (Expo + React Native + TypeScript)

```bash
npx create-expo-app@latest mandadito-app --template blank-typescript
cd mandadito-app

mkdir -p assets/images docs/figma-views specs src/{components,screens,store,services,theme,types}

npx expo install react-native-gesture-handler react-native-reanimated expo-secure-store @react-native-async-storage/async-storage expo-font @expo-google-fonts/fredoka
npm install zustand @expo/vector-icons

git init
git branch -M main
```

---

## 8. Flujo con Antigravity IDE (`/plan`) + OpenSpec

```text
/plan Prepara la arquitectura y el plan de implementación OpenSpec para Mandadito v1.0.0 a partir de MANDADITO_SPEC.md y las capturas en docs/figma-views/.

Restricciones:
- No regeneres el scaffolding base; trabaja sobre Expo + TypeScript + Zustand + MaterialIcons ya creados.
- Respeta los dos caminos al tocar una comida (con receta vs. sin receta precargada), swipe-to-delete en DetalleSemana, scroll horizontal clippeado tras el selector fijo de año en Semanas, y consolidación semanal en Mandadito.
- Separa tokens Light/Dark (Colores.jpg) y tipografía Fredoka, y deja desacoplado el servicio de Google Drive (carpeta "Recetas de Mandadito") para poder mockearlo en tests.
- Genera la propuesta y artefactos de cambio bajo openspec/changes/mandadito-v1-mvp (sin modificar código de app todavía).
```
