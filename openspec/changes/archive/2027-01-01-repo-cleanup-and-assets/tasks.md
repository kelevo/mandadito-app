## 1. Reorganización de Assets y Limpieza de `docs/`

- [x] 1.1 Crear `assets/images/`, mover `docs/assets-utiles/LogoCompletoConMAzul.svg` a `assets/images/logo-mandadito.svg` y `docs/assets-utiles/ImagenLogin.png` a `assets/images/login-basket-3d.png`, eliminar `docs/assets-utiles/Logo.ai`, `docs/assets-utiles/LogoCompleto.svg` y la carpeta `docs/assets-utiles/`, verificando que ambos archivos existan en `assets/images/`.
- [x] 1.2 Eliminar `docs/figma-views/Ajustes.jpg` y verificar que en `docs/figma-views/` queden exactamente las 8 capturas esperadas (3 del README + 5 vistas pendientes).

## 2. Reubicación de `MANDADITO_SPEC.md` y Actualización de Referencias

- [x] 2.1 Mover `MANDADITO_SPEC.md` a `docs/PRODUCT_SPEC.md` y actualizar sus referencias internas (rutas de `docs/figma-views/` y `assets/images/login-basket-3d.png`), verificando que `MANDADITO_SPEC.md` ya no exista en la raíz.
- [x] 2.2 Actualizar todas las referencias a `MANDADITO_SPEC.md` y `docs/assets-utiles/LogoCompletoConMAzul.svg` en `README.md`, `AGENTS.md` y `openspec/config.yaml` para que apunten a `docs/PRODUCT_SPEC.md` y `assets/images/logo-mandadito.svg`.

## 3. Verificación Final

- [x] 3.1 Verificar mediante comando que todos los enlaces relativos en `README.md` existan en disco y ejecutar `npx @expo/agent-cli typecheck` y `npx @expo/agent-cli lint` confirmando 0 errores.
