## Purpose

Define el arranque offline-first de Mandadito sin pantalla de Login obligatoria, presentando un Splash minimalista centrado con el logotipo oficial y transitando limpiamente a la vista principal Semanas al terminar la carga inicial.

## ADDED Requirements

### Requirement: Arranque offline-first sin pantalla de Login obligatoria
La aplicación SHALL iniciar directamente hacia la navegación principal (`Semanas`) tras completar el Splash inicial sin bloquear el acceso mediante una pantalla de Login ni *auth guards* obligatorios.

#### Scenario: Apertura inicial sin cuenta de Google vinculada
- **WHEN** el usuario abre Mandadito sin haber iniciado sesión en Google
- **THEN** la aplicación MUST completar la carga inicial y mostrar la pestaña `Semanas` completamente funcional en modo local

### Requirement: Splash minimalista con logotipo oficial centrado
Durante la carga de fuentes tipográficas (`Fredoka`) y la rehidratación del almacenamiento local, la aplicación SHALL mostrar una pantalla Splash minimalista compuesta únicamente por el logotipo oficial `MandaditoLogo` centrado sobre el color de fondo del tema activo (`#EEF1FF` en Light o `#091540` en Dark) y SHALL transitar suavemente a `Semanas` una vez completada la inicialización.

#### Scenario: Renderizado del Splash en modo Light y Dark
- **WHEN** la aplicación está cargando fuentes o rehidratando los stores locales
- **THEN** la pantalla MUST mostrar únicamente `MandaditoLogo` centrado con los colores adaptados al tema activo y sin texto ni botones adicionales
- **WHEN** las fuentes y el estado local terminan de cargar
- **THEN** el Splash MUST desaparecer con una transición limpia revelando la vista principal `Semanas`
