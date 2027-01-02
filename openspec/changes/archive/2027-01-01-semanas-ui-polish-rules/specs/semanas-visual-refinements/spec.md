## Purpose

Define los ajustes de fidelidad visual respecto a Figma para el encabezado con logo vectorial oficial, el selector flotante de año sobre el scroll horizontal de meses, el efecto de desenfoque en el contenedor inferior de navegación y la visibilidad condicional de la alerta de surtido.

## ADDED Requirements

### Requirement: Logo oficial SVG adaptativo a tema Light y Dark
La aplicación SHALL mostrar en el encabezado superior el logotipo vectorial oficial de `docs/assets-utiles/LogoCompletoConMAzul.svg`, manteniendo la letra "M" en azul (`#7692FF`) y adaptando el color del texto `"andadito"` según el tema activo.

#### Scenario: Logo en modo Light
- **WHEN** la aplicación se renderiza en modo Light
- **THEN** la "M" del logotipo MUST mostrarse en `#7692FF` y el texto `"andadito"` MUST mostrarse en negro (`#1D1D1B`)

#### Scenario: Logo en modo Dark
- **WHEN** la aplicación cambia a modo Dark
- **THEN** la "M" del logotipo MUST mantenerse en `#7692FF` y el texto `"andadito"` MUST cambiar a blanco (`#FFFFFF`)

### Requirement: Selector de año flotante con sombra sin recorte rectangular
El selector de año en la pantalla `Semanas` SHALL flotar directamente sobre el borde izquierdo del `ScrollView` horizontal de meses usando elevación y sombra suave, sin ningún contenedor rectangular opaco que genere un corte vertical brusco sobre los chips de meses al desplazarse.

#### Scenario: Scroll horizontal de meses bajo el selector de año
- **WHEN** el usuario desplaza horizontalmente los chips de meses en la pantalla `Semanas`
- **THEN** los chips MUST deslizarse suavemente por detrás del botón redondeado del año y la sombra del botón MUST indicar que flota por encima de la lista

#### Scenario: Años disponibles alimentados por las semanas registradas
- **WHEN** el usuario abre el selector de año
- **THEN** la lista MUST mostrar dinámicamente los años presentes en las semanas almacenadas (por ahora el año actual `2026` con sus meses y semanas)

### Requirement: Contenedor inferior flotante con efecto Background Blur
El área inferior donde flotan la barra de navegación de tres pestañas (`Semanas`, `Recetas`, `Ajustes`) y el botón de acción inferior SHALL utilizar un contenedor con esquinas superiores redondeadas (`20px`) y efecto de desenfoque de fondo (*background blur*) con tinte translúcido para estilizar el contenido que se desplaza por detrás.

#### Scenario: Desplazamiento de contenido detrás de la navegación inferior
- **WHEN** el usuario hace scroll en una pantalla con barra inferior flotante
- **THEN** el contenido que pasa por debajo del área inferior MUST verse suavemente desenfocado a través del contenedor translúcido con *background blur*

### Requirement: Alerta de productos pendientes oculta hasta activar el surtido
La alerta superior `"Te faltan por surtir N productos en la semana actual"` SHALL permanecer oculta mientras la semana actual no tenga el flujo de surtido activo (`surtidoActivo === true`).

#### Scenario: Semana actual sin surtido activo (estado inicial)
- **WHEN** la semana actual tiene productos pendientes pero `surtidoActivo` es `false` o indefinido
- **THEN** la alerta superior de productos pendientes MUST NOT mostrarse en la pantalla `Semanas`

#### Scenario: Semana actual con surtido activo y productos pendientes
- **WHEN** la semana actual tiene `surtidoActivo` en `true` y al menos 1 producto pendiente por surtir
- **THEN** la alerta superior MUST mostrarse indicando la cantidad exacta de productos pendientes y navegar a `Mandadito` al tocarla
