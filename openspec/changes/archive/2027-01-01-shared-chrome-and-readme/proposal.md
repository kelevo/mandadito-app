## Why

Al crecer el número de pantallas de Mandadito (`Semanas`, `DetalleSemana`, `Recetas`, `Ajustes`, `Mandadito`, `Receta`), cada vista estaba duplicando estilos propios para el encabezado del logo y la flecha de retorno, generando pequeñas diferencias de altura o espaciado al navegar entre pantallas. Al mismo tiempo, `README.md` incluía secciones internas de diseño (paleta hexadecimal detallada y assets de Figma/Illustrator) que restan claridad para un repositorio open-source público. Este cambio estandariza un **Header (`AppHeader`)** y **Footer (`FloatingTabBar` + `BottomBlurDock`)** únicos en toda la app, documenta esas reglas en `AGENTS.md` y reescribe `README.md` con enfoque open-source limpio y escaneable.

## What Changes

Tomando como referencia **`MANDADITO_SPEC.md`** (Secciones 2, 3 y 4), **`docs/figma-views/`** (`Semanas.jpg`, `DetalleSemana.jpg`, `Ajustes.jpg`, `Mandadito.jpg`) y **`AGENTS.md`**:

1. **Componente reutilizable de Header (`AppHeader`):**
   - Crear `src/components/navigation/AppHeader.tsx` con dos variantes oficiales y exactamente el mismo tamaño de logo (`151×32`), altura (`40px`) y espaciados (`marginTop: 8`, `marginBottom: 22`) en todas las vistas para que el logo nunca cambie de posición entre pantallas:
     - `variant="logo-only"` (ej. `Semanas`, `Recetas`): muestra únicamente `MandaditoLogo` centrado.
     - `variant="with-back"` (ej. `DetalleSemana`, `Ajustes`, `Mandadito`, `Receta`): muestra botón circular de regreso (`arrow-back`, `38×38`, `borderRadius: 19`) a la izquierda, `MandaditoLogo` centrado y espaciador simétrico (`38px`) a la derecha.
   - Refactorizar todas las vistas existentes (`semanas.tsx`, `recetas.tsx`, `ajustes.tsx`, `(tabs)/semana/[id].tsx`, `mandadito/[semanaId].tsx`, `receta/[id].tsx`) para consumir `AppHeader`.
2. **Estandarización de Footer (`FloatingTabBar` + `BottomBlurDock`) y reglas en `AGENTS.md`:**
   - Formalizar que todas las pantallas principales de la app usen el mismo contenedor inferior de navegación (`FloatingTabBar` con `Semanas`, `Recetas`, `Ajustes`) y, cuando incluyan botón CTA inferior, `BottomBlurDock` con las mismas dimensiones, *background blur* y despeje `insets.bottom + 14`.
   - Documentar explícitamente las reglas de Header (`AppHeader`) y Footer (`FloatingTabBar` + `BottomBlurDock`) en `AGENTS.md` y `openspec/config.yaml` para todas las futuras propuestas de OpenSpec.
3. **Reescritura profesional de `README.md`:**
   - Eliminar la sección *"Identidad Visual y Assets"* (sin listar `Logo.ai`, logo monocromático ni ilustración 3D) y la tabla detallada de tokens hexadecimales (manteniendo solo `./docs/assets-utiles/LogoCompletoConMAzul.svg` centrado al inicio).
   - Reducir la galería de Figma a una sola fila compacta de 3 vistas clave (`Semanas.jpg`, `DetalleSemana.jpg`, `Mandadito.jpg`) con enlace a `./docs/figma-views/` para el resto.
   - Conservar badges concisos, descripción y bullets breves, estado real actualizado (`✅ Implementado` incluyendo `DetalleSemana` y `🚧 Roadmap`), arquitectura limpia, tabla de Stack Tecnológico, instalación/ejecución/validación (`typecheck`, `lint`, `smoke --ios`), sección breve de OpenSpec, nueva sección **Contribuir** (fork, branch, PR) y cierre con Licencia MIT.
   - Verificar que todos los enlaces relativos del `README.md` existan realmente en el repositorio.

### Alcance (In Scope / Out of Scope)

- **In Scope:**
  - Nuevo componente `src/components/navigation/AppHeader.tsx` con variantes `logo-only` y `with-back`.
  - Adopción de `AppHeader` en todas las pantallas actuales (`src/app/(tabs)/semanas.tsx`, `recetas.tsx`, `ajustes.tsx`, `semana/[id].tsx`, `src/app/mandadito/[semanaId].tsx`, `src/app/receta/[id].tsx`).
  - Actualización de reglas de Header y Footer en `AGENTS.md` y `openspec/config.yaml`.
  - Reescritura completa y escaneable de `README.md` con verificación de enlaces relativos.
- **Out of Scope:**
  - Nuevas pantallas funcionales (modales de comida/ingrediente, El Mandadito completo, Recetas completas o Login).
  - Cambios en la lógica de negocio o en el esquema de datos de `useSemanasStore`.

## Capabilities

### New Capabilities

- `shared-layout-chrome`: Estandarización obligatoria del encabezado (`AppHeader` con variantes `logo-only` y `with-back` de dimensiones y espaciados idénticos) y del pie de navegación flotante (`FloatingTabBar` + `BottomBlurDock`) en todas las vistas de Mandadito, respaldada por reglas en `AGENTS.md` y documentación pública profesional en `README.md`.

### Modified Capabilities

<!-- Ninguna capacidad archivada en openspec/specs/ se modifica directamente en este cambio. -->

## Impact

- **Nuevo componente:** `src/components/navigation/AppHeader.tsx`.
- **Pantallas refactorizadas:** `src/app/(tabs)/semanas.tsx`, `src/app/(tabs)/recetas.tsx`, `src/app/(tabs)/ajustes.tsx`, `src/app/(tabs)/semana/[id].tsx`, `src/app/mandadito/[semanaId].tsx`, `src/app/receta/[id].tsx`.
- **Documentación y gobernanza:** `README.md`, `AGENTS.md` y `openspec/config.yaml`.
- **Dependencias:** ninguna dependencia nueva requerida.
