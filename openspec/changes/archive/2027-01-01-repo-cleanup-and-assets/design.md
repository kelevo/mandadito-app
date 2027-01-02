## Context

Ver `proposal.md` (*Why* y *What Changes*). Es un cambio de higiene de repositorio (`skip_specs: true`) sin impacto en el comportamiento en tiempo de ejecución de la app.

## Goals / Non-Goals

**Goals:**
- Consolidar los assets gráficos de producto bajo `assets/images/` con nombres consistentes en kebab-case (`logo-mandadito.svg`, `login-basket-3d.png`).
- Reducir el peso del repositorio eliminando `Logo.ai` (1.4 MB) y assets duplicados o ya implementados (`LogoCompleto.svg`, `Ajustes.jpg`).
- Dejar la raíz del repositorio limpia moviendo `MANDADITO_SPEC.md` a `docs/PRODUCT_SPEC.md` sin romper ningún enlace en `README.md`, `AGENTS.md` ni `openspec/config.yaml`.

**Non-Goals:**
- Cambiar la implementación inline de `MandaditoLogo.tsx` (que usa `react-native-svg` para alternar el color del texto entre Light y Dark).
- Eliminar `docs/PRODUCT_SPEC.md` o las 5 capturas de Figma de pantallas pendientes.

## Decisions

### 1. Fuente única del logo en `assets/images/logo-mandadito.svg`
- **Decisión:** Guardar una sola copia del SVG oficial en `assets/images/logo-mandadito.svg` para el `README.md` y como referencia canónica del vector usado en `MandaditoLogo.tsx`.
- **Alternativa considerada:** Duplicar el SVG en `docs/` y `assets/`. Se descartó porque duplica archivos sin beneficio técnico.

### 2. Reubicación de `MANDADITO_SPEC.md` a `docs/PRODUCT_SPEC.md`
- **Decisión:** Moverlo a `docs/PRODUCT_SPEC.md` en lugar de fusionarlo en `AGENTS.md` para no engordar el prompt de sistema en cada turno del agente, manteniendo intactas las reglas de pantallas aún no especificadas en `openspec/specs/`.

## Risks / Trade-offs

- **[Enlaces rotos tras mover archivos]** → `README.md`, `AGENTS.md` y `openspec/config.yaml` referencian `docs/assets-utiles/LogoCompletoConMAzul.svg` y `MANDADITO_SPEC.md`. *Mitigación:* actualizar todas las referencias en el mismo cambio y ejecutar una comprobación automatizada de existencia de rutas.
