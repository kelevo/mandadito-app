## 1. Componente Único de Header (`AppHeader`)

- [x] 1.1 Crear `src/components/navigation/AppHeader.tsx` con variantes `logo-only` y `with-back`, altura fija `40px`, slots simétricos `38×38`, logo `MandaditoLogo` (`151×32`) y espaciados estándar (`marginTop: 8`, `marginBottom: 22`), verificando tipos con `npx @expo/agent-cli typecheck`.
- [x] 1.2 Refactorizar `src/app/(tabs)/semanas.tsx`, `src/app/(tabs)/recetas.tsx`, `src/app/(tabs)/ajustes.tsx`, `src/app/(tabs)/semana/[id].tsx`, `src/app/mandadito/[semanaId].tsx` y `src/app/receta/[id].tsx` para usar `AppHeader` (eliminando encabezados locales duplicados y asegurando que el logo mantenga posición idéntica en todas las vistas).

## 2. Reglas de Header y Footer para Futuras Propuestas OpenSpec

- [x] 2.1 Actualizar `AGENTS.md` (sección *Convenciones Visuales y de UI*) y `openspec/config.yaml` para documentar la regla obligatoria de reutilizar `AppHeader` (`logo-only` / `with-back`) como Header único y `FloatingTabBar` + `BottomBlurDock` como Footer único en todas las vistas.

## 3. Reescritura Profesional de `README.md`

- [x] 3.1 Reescribir `README.md` aplicando todas las reglas open-source: logo principal SVG centrado, badges concisos, sin sección *"Identidad Visual y Assets"* ni tabla de tokens hexadecimales, galería compacta de 1 fila con 3 vistas clave (`Semanas.jpg`, `DetalleSemana.jpg`, `Mandadito.jpg`) + enlace a `./docs/figma-views/`, estado real actualizado, arquitectura/stack, instalación/validación, sección breve de OpenSpec, sección **Contribuir** (fork, branch, PR) y Licencia MIT.
- [x] 3.2 Verificar mediante comando que todos los enlaces relativos a archivos y carpetas en `README.md` existan realmente en el repositorio.

## 4. Verificación Integral

- [x] 4.1 Ejecutar `npx @expo/agent-cli typecheck` y `npx @expo/agent-cli lint` confirmando 0 errores y 0 advertencias.
