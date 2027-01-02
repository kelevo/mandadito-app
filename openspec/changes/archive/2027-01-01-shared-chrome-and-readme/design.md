## Context

Ver `proposal.md` (*Why* y *What Changes*) y `specs/shared-layout-chrome/spec.md`.

Actualmente:
- `semanas.tsx` y `recetas.tsx` renderizan `<MandaditoLogo />` dentro de contenedores con estilos locales distintos (`paddingTop`, `marginBottom` variables).
- `ajustes.tsx`, `(tabs)/semana/[id].tsx`, `mandadito/[semanaId].tsx` y `receta/[id].tsx` duplican cada una su propia fila `topHeader` + `backButton` + `MandaditoLogo` + `headerSpacer`.
- El Footer (`FloatingTabBar` + `BottomBlurDock`) ya existe como componentes reutilizables, pero faltaba formalizarlo junto con `AppHeader` como regla obligatoria en `AGENTS.md` y `openspec/config.yaml`.
- `README.md` aún incluye las 9 capturas de Figma, una tabla de tokens hexadecimales y la sección de `docs/assets-utiles/`, y no refleja todavía `DetalleSemana` como implementada ni incluye sección de "Contribuir".

## Goals / Non-Goals

**Goals:**
- Crear `src/components/navigation/AppHeader.tsx` con una geometría fija (`height: 40`, `marginTop: 8`, `marginBottom: 22`) compartida por ambas variantes (`logo-only` y `with-back`) para que el logo permanezca anclado en la misma posición en toda la app.
- Eliminar código duplicado de encabezados en las 6 pantallas actuales.
- Consolidar en `AGENTS.md` y `openspec/config.yaml` las reglas obligatorias de Header (`AppHeader`) y Footer (`FloatingTabBar` + `BottomBlurDock`).
- Reescribir `README.md` aplicando estrictamente las 4 reglas solicitadas y validando todos los enlaces relativos.

**Non-Goals:**
- Modificar comportamiento de negocio, rutas o lógica del store.
- Cambiar el diseño visual de `FloatingTabBar` o `BottomBlurDock` (ya cumplen las especificaciones).

## Decisions

### 1. API de `AppHeader` (`src/components/navigation/AppHeader.tsx`)
- **Decisión:** Exponer props mínimas y estrictas:
  ```ts
  interface AppHeaderProps {
    variant: 'logo-only' | 'with-back';
    onBackPress?: () => void;
    backAccessibilityLabel?: string;
    horizontalPadding?: number; // default 0 cuando vive dentro de un ScrollView con paddingHorizontal: 20, o 20 si va fuera
  }
  ```
  - Ambas variantes renderizan exactamente una fila `height: 40`, `marginTop: 8`, `marginBottom: 22`, `flexDirection: 'row'`, `alignItems: 'center'`, `justifyContent: 'space-between'`, con un slot izquierdo (`38×38`), `<MandaditoLogo />` centrado (`151×32`) y un slot derecho (`38×38`).
  - En `variant="logo-only"`, el slot izquierdo es un `<View style={styles.slot} />` vacío; en `variant="with-back"`, renderiza el botón circular (`arrow-back`, `38×38`, `borderRadius: 19`, `borderWidth: 1`) que ejecuta `onBackPress ?? (() => router.back())`.
- **Alternativa considerada:** Dos componentes separados (`LogoHeader` y `BackHeader`). Se descartó porque un único componente con dos variantes garantiza por construcción que altura, padding y posición del logo sean idénticos.

### 2. Gobernanza en `AGENTS.md` y `openspec/config.yaml`
- **Decisión:** Agregar en `AGENTS.md` (sección *Convenciones Visuales y de UI*) y en `openspec/config.yaml` (bloque `context`) la regla explícita de que **todas las vistas nuevas y existentes deben usar `AppHeader` (`logo-only` o `with-back`) como Header único y `FloatingTabBar` + `BottomBlurDock` como Footer único**.

### 3. Estructura de `README.md`
- **Decisión:** Mantener el documento conciso (~130–160 líneas), escaneable y enfocado en contribuidores:
  1. Hero centrado con `LogoCompletoConMAzul.svg` (`width="240"`) + badges concisos.
  2. Qué es Mandadito (bullets cortos).
  3. Vista rápida: fila única de 3 capturas (`Semanas.jpg`, `DetalleSemana.jpg`, `Mandadito.jpg`) + enlace a `./docs/figma-views/`.
  4. Estado actual (`✅ Implementado` incluyendo `DetalleSemana` y `AppHeader`/`Footer` unificados, y `🚧 Roadmap`).
  5. Arquitectura y Stack Tecnológico (árbol conciso + tabla de stack).
  6. Instalación, ejecución local y validación (`typecheck`, `lint`, `smoke --ios`).
  7. Desarrollo con OpenSpec (breve, enlazando `MANDADITO_SPEC.md`, `AGENTS.md`, `openspec/config.yaml` y cambios).
  8. Contribuir (fork, branch, PR) + Licencia MIT (`LICENSE`).

## Risks / Trade-offs

- **[Pantallas donde `AppHeader` va fuera vs. dentro del `ScrollView`]** → En `ajustes.tsx`, `recetas.tsx`, `mandadito/[semanaId].tsx` y `receta/[id].tsx`, el header va fuera del `ScrollView` (fijo arriba, requiere `horizontalPadding={20}`), mientras que en `semanas.tsx` y `semana/[id].tsx` el `ScrollView` ya tiene `paddingHorizontal: 20` (requiere `horizontalPadding={0}`). *Mitigación:* exponer `horizontalPadding` opcional (default `0`) y mantener idéntico `paddingTop: 12` en la raíz de todas las vistas para que el logo quede exactamente a la misma distancia del notch/status bar.
