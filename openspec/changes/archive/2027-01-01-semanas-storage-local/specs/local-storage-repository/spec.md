## Purpose

Define el contrato de persistencia local offline-first para planes semanales y preferencias de la aplicación, la precarga de datos iniciales de ejemplo y el puerto desacoplado de respaldo para la futura integración con Google Drive.

## ADDED Requirements

### Requirement: Modelo de dominio y persistencia local offline-first
El sistema SHALL almacenar localmente las semanas (`SemanaPlan`), sus comidas (`ComidaSlot`), ingredientes (`IngredienteItem`), artículos extra (`extrasMandadito`) y preferencias locales (tema, respaldo en Drive habilitado y nombre de carpeta) de modo que sobrevivan al cierre y reapertura de la aplicación sin requerir conexión a internet.

#### Scenario: Persistencia tras reinicio de la aplicación
- **WHEN** el usuario crea o duplica una semana o modifica el nombre de carpeta en Ajustes y reinicia la aplicación
- **THEN** al rehidratar el estado local, el sistema MUST restaurar exactamente las semanas y preferencias guardadas previamente

### Requirement: Precarga de datos semilla en primer inicio
El sistema SHALL detectar cuando el almacenamiento local está vacío en el primer inicio y SHALL precargar un conjunto representativo de semanas de ejemplo para el año `2026` (incluyendo semanas completadas, una semana actual con comidas y 4 productos pendientes por surtir, y semanas pendientes) para que la app sea explorable de inmediato.

#### Scenario: Primer inicio con almacenamiento vacío
- **WHEN** la aplicación se abre por primera vez sin datos persistidos
- **THEN** el sistema MUST poblar el almacenamiento local con el conjunto de datos iniciales de ejemplo y marcar la semilla como inicializada

#### Scenario: Inicios subsecuentes con datos existentes
- **WHEN** la aplicación se abre y ya existen datos persistidos (incluso si el usuario eliminó todas las semanas manualmente)
- **THEN** el sistema MUST NOT sobrescribir ni volver a inyectar los datos semilla

### Requirement: Puerto de repositorio desacoplado para respaldo futuro en Google Drive
El sistema SHALL definir un contrato/puerto de respaldo desacoplado para operaciones de sincronización de datos y recetas (con carpeta configurable por defecto `Recetas de Mandadito`) y SHALL operar en esta versión mediante una implementación local/stub que no realiza llamadas de red externas.

#### Scenario: Operación offline con adaptador local por defecto
- **WHEN** la aplicación ejecuta cualquier operación de lectura o escritura de semanas o preferencias con el adaptador local activo
- **THEN** la operación MUST completarse localmente sin errores de red ni dependencia de credenciales de Google

#### Scenario: Sustitución del adaptador en pruebas o futuras versiones
- **WHEN** una prueba unitaria o una futura implementación de Google Drive inyecta un adaptador compatible con el puerto de respaldo
- **THEN** la lógica de estado de la aplicación MUST interactuar con dicho adaptador sin requerir cambios en los componentes de UI
