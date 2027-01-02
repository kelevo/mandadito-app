## Purpose

Define la identidad visual (temas Light y Dark, tipografía Fredoka e iconografía) y la estructura de navegación principal con barra inferior flotante de tres pestañas para Mandadito.

## Requirements

### Requirement: Sistema de tokens de color Light y Dark
La aplicación SHALL proporcionar un tema Light y un tema Dark basados en la paleta definida en `MANDADITO_SPEC.md` (`#7692FF`, `#7486D6`, `#ABD2FA`, `#091540`, `#101D54`, `#1B2CC1`, `#1E2D6B`, `#EEF1FF`, `#BA1A1A`) y aplicar los colores semánticos correspondientes a fondos, tarjetas, bordes, acentos y alertas.

#### Scenario: Renderizado en modo Light por defecto
- **WHEN** la aplicación inicia sin preferencia previa de tema oscuro
- **THEN** el fondo principal MUST utilizar `#EEF1FF`, las tarjetas `#FFFFFF`, el énfasis activo `#1B2CC1` o `#7692FF` y los estados de alerta `#BA1A1A`

#### Scenario: Cambio a modo Dark
- **WHEN** el usuario cambia la preferencia de apariencia a modo Dark desde Ajustes
- **THEN** el fondo principal MUST actualizarse a `#091540`, las tarjetas a `#101D54`, los bordes sutiles a `#1E2D6B` y los textos MUST mantener contraste legible

### Requirement: Tipografía Fredoka e iconografía consistente
La aplicación SHALL cargar la familia tipográfica Fredoka en sus pesos Regular, Medium, SemiBold y Bold antes de mostrar las pantallas principales, y SHALL usar iconos vectoriales consistentes en encabezados, tarjetas y barra de navegación.

#### Scenario: Carga de fuentes al iniciar la app
- **WHEN** la aplicación arranca
- **THEN** la pantalla de carga o splash MUST permanecer visible hasta que las fuentes Fredoka estén listas (o hasta completar con fallback seguro en caso de error de carga)

### Requirement: Barra inferior flotante de tres pestañas
La aplicación SHALL mostrar una barra de navegación inferior flotante con bordes redondeados y exactamente tres pestañas: `Semanas`, `Recetas` y `Ajustes`, resaltando visualmente la pestaña activa.

#### Scenario: Navegación entre pestañas principales
- **WHEN** el usuario toca cualquiera de las pestañas (`Semanas`, `Recetas` o `Ajustes`) en la barra inferior flotante
- **THEN** la aplicación MUST mostrar la vista correspondiente y resaltar la pestaña activa con el color de énfasis (`#1B2CC1`)

#### Scenario: Pantalla base de Ajustes en modo offline-first
- **WHEN** el usuario abre la pestaña `Ajustes`
- **THEN** la vista MUST mostrar el checkbox `"¿Guardar recetas en Google Drive?"` vinculado al flujo de autenticación y desconexión de Google Drive, el campo editable del nombre de carpeta con valor inicial `Recetas de Mandadito`, el estado de cuenta vinculada cuando exista y el selector de tema Light/Dark sin depender de una pantalla de Login obligatoria al inicio
