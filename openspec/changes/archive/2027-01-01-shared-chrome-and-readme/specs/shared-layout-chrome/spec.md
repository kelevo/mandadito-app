## Purpose

Define el contrato de consistencia visual para el encabezado (Header con logo y variante opcional de flecha atrás) y el pie de navegación flotante (Footer con las tres pestañas) en todas las vistas de Mandadito, así como los estándares de documentación pública en README.md.

## ADDED Requirements

### Requirement: Componente único de Header con dos variantes consistentes
Todas las pantallas de Mandadito (excepto Login cuando se implemente) SHALL utilizar un único componente reutilizable de encabezado que exponga exactamente dos variantes (`logo-only` y `with-back`) con altura fija, tamaño de logo (`151×32`) y márgenes superior e inferior idénticos para evitar desplazamientos visuales del logo al navegar entre vistas.

#### Scenario: Pantalla raíz con variante solo logo
- **WHEN** el usuario visualiza una pantalla de nivel superior como `Semanas` o `Recetas`
- **THEN** el encabezado MUST renderizarse con la variante `logo-only` mostrando el logo oficial centrado con las mismas dimensiones y espaciados definidos globalmente

#### Scenario: Pantalla secundaria con variante con flecha de regreso
- **WHEN** el usuario visualiza una pantalla con retorno como `DetalleSemana`, `Ajustes`, `Mandadito` o `Receta`
- **THEN** el encabezado MUST renderizarse con la variante `with-back` mostrando el botón circular con flecha atrás a la izquierda y el logo oficial exactamente centrado en la misma posición vertical y horizontal que en la variante `logo-only`

### Requirement: Footer flotante uniforme en todas las vistas principales
Todas las vistas dentro de la navegación principal SHALL compartir el mismo contenedor inferior flotante con las tres pestañas (`Semanas`, `Recetas`, `Ajustes`), manteniendo idéntico despeje inferior respecto a los botones del sistema (`insets.bottom + 14`) y efecto de *background blur* (`BottomBlurDock` cuando la vista incluya CTA inferior).

#### Scenario: Navegación entre Semanas, DetalleSemana, Recetas y Ajustes
- **WHEN** el usuario navega entre cualquier vista de la navegación principal
- **THEN** el contenedor inferior de las tres pestañas MUST conservar exactamente la misma posición, altura, bordes redondeados, sombra y despeje inferior sin saltos de layout

### Requirement: README público limpio, escaneable y sin enlaces rotos
El archivo `README.md` SHALL presentar el proyecto con enfoque open-source conciso: logo SVG principal centrado, badges del stack y licencia MIT, descripción breve, galería compacta de una sola fila con las tres vistas clave (`Semanas.jpg`, `DetalleSemana.jpg`, `Mandadito.jpg`) más enlace a `./docs/figma-views/`, estado real actualizado, arquitectura, instalación/validación, sección de OpenSpec, guía breve de contribución y licencia MIT, omitiendo secciones internas de assets auxiliares y tablas detalladas de tokens hexadecimales.

#### Scenario: Verificación de contenido y enlaces en README.md
- **WHEN** un desarrollador abre `README.md` en el repositorio
- **THEN** todos los enlaces e imágenes relativos MUST apuntar a archivos o carpetas existentes y el documento MUST reflejar el estado real implementado (incluyendo `DetalleSemana`) sin tablas de tokens hexadecimales ni listados de `Logo.ai` o `ImagenLogin.png`
