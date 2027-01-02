## MODIFIED Requirements

### Requirement: Barra inferior flotante de tres pestañas
La aplicación SHALL mostrar una barra de navegación inferior flotante con bordes redondeados y exactamente tres pestañas: `Semanas`, `Recetas` y `Ajustes`, resaltando visualmente la pestaña activa.

#### Scenario: Navegación entre pestañas principales
- **WHEN** el usuario toca cualquiera de las pestañas (`Semanas`, `Recetas` o `Ajustes`) en la barra inferior flotante
- **THEN** la aplicación MUST mostrar la vista correspondiente y resaltar la pestaña activa con el color de énfasis (`#1B2CC1`)

#### Scenario: Pantalla base de Ajustes en modo offline-first
- **WHEN** el usuario abre la pestaña `Ajustes`
- **THEN** la vista MUST mostrar el checkbox `"¿Guardar recetas en Google Drive?"` vinculado al flujo de autenticación y desconexión de Google Drive, el campo editable del nombre de carpeta con valor inicial `Recetas de Mandadito`, el estado de cuenta vinculada cuando exista y el selector de tema Light/Dark sin depender de una pantalla de Login obligatoria al inicio
