## Why

La raíz del repositorio y la carpeta `docs/` conservan archivos temporales de diseño (`docs/assets-utiles/`, `Logo.ai` de 1.4 MB, `Ajustes.jpg` ya implementada y `MANDADITO_SPEC.md` en la raíz) que conviene reorganizar para mantener el repositorio ligero, ordenado y listo para contribuidores open-source sin perder referencias de pantallas aún pendientes.

## What Changes

1. **Reubicación y limpieza de `docs/assets-utiles/`:**
   - Mover `docs/assets-utiles/LogoCompletoConMAzul.svg` → `assets/images/logo-mandadito.svg` como fuente vectorial única (referenciada por `README.md` y documentada en `AGENTS.md`, mientras `MandaditoLogo.tsx` sigue renderizando sus trazos inline con `react-native-svg`).
   - Mover `docs/assets-utiles/ImagenLogin.png` → `assets/images/login-basket-3d.png` (ruta prevista para la futura pantalla de Login).
   - Eliminar `docs/assets-utiles/Logo.ai`, `docs/assets-utiles/LogoCompleto.svg` y borrar la carpeta `docs/assets-utiles/`.
2. **Limpieza selectiva de `docs/figma-views/`:**
   - Eliminar `docs/figma-views/Ajustes.jpg` (pantalla ya implementada y no usada en `README.md`).
   - Conservar las 3 capturas usadas en `README.md` (`Semanas.jpg`, `DetalleSemana.jpg`, `Mandadito.jpg`) y las 5 vistas pendientes por construir (`Login.jpg`, `DetalleSemana_agregarComida.jpg`, `AgregarComida_agregarIngrediente.jpg`, `RecetaCompleta.jpg`, `RecetaCompletaEditarComplementar.jpg`).
3. **Reubicación de `MANDADITO_SPEC.md` → `docs/PRODUCT_SPEC.md`:**
   - Mover `MANDADITO_SPEC.md` a `docs/PRODUCT_SPEC.md` para dejar la raíz del proyecto limpia y mantener `AGENTS.md` ligero (sin inflar el contexto de cada turno del agente), conservando intactas las definiciones de vistas futuras hasta completar el MVP v1.0.0.
   - Actualizar todas las referencias en `README.md`, `AGENTS.md` y `openspec/config.yaml` (y las rutas internas de `docs/PRODUCT_SPEC.md`) para que ningún enlace quede roto.

### Alcance (In Scope / Out of Scope)

- **In Scope:**
  - Movimiento y limpieza de archivos en `assets/images/`, `docs/assets-utiles/`, `docs/figma-views/` y `docs/PRODUCT_SPEC.md`.
  - Actualización de enlaces y referencias en `README.md`, `AGENTS.md`, `openspec/config.yaml` y `docs/PRODUCT_SPEC.md`.
  - Verificación de enlaces relativos y ejecución de `typecheck` y `lint`.
- **Out of Scope:**
  - Cambios funcionales en código de la aplicación (`src/`).
  - Eliminación de vistas de Figma pendientes por implementar.

## Capabilities

### New Capabilities

<!-- Ninguna: cambio puro de organización de repositorio, assets y documentación (`skip_specs: true` en `.openspec.yaml`). -->

### Modified Capabilities

<!-- Ninguna capacidad existente cambia su comportamiento observable. -->

## Impact

- **Assets:** creación de `assets/images/logo-mandadito.svg` y `assets/images/login-basket-3d.png`; eliminación de `docs/assets-utiles/` y `docs/figma-views/Ajustes.jpg`.
- **Documentación:** `MANDADITO_SPEC.md` → `docs/PRODUCT_SPEC.md`; actualización de rutas en `README.md`, `AGENTS.md` y `openspec/config.yaml`.
- **Código de app (`src/`):** sin cambios de comportamiento.
