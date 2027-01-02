## Purpose

Define el flujo desacoplado de autenticación con Google, solicitud de permisos de Google Drive, desconexión de cuenta y verificación de carpeta existente centralizado dentro de la vista Ajustes con modales temáticos de advertencia.

## ADDED Requirements

### Requirement: Activación de respaldo en Google Drive con inicio de sesión y permisos
Al marcar el checkbox `"¿Guardar recetas en Google Drive?"` en `Ajustes`, el sistema SHALL invocar el puerto de respaldo desacoplado para solicitar inicio de sesión con Google y permisos de Google Drive, activando el respaldo solo si la autorización es concedida y revirtiendo el checkbox con feedback claro si el usuario cancela o rechaza permisos.

#### Scenario: Autorización exitosa de Google Drive
- **WHEN** el usuario marca `"¿Guardar recetas en Google Drive?"` y concede inicio de sesión y permisos de Drive
- **THEN** el sistema MUST mantener el checkbox activo, almacenar de forma segura la sesión y mostrar el estado de la cuenta vinculada en `Ajustes`

#### Scenario: Cancelación o rechazo de permisos de Google Drive
- **WHEN** el usuario marca `"¿Guardar recetas en Google Drive?"` pero cancela el inicio de sesión o rechaza los permisos solicitados
- **THEN** el sistema MUST revertir el checkbox a desmarcado, no guardar sesión remota y mostrar un mensaje claro indicando que el respaldo en Google Drive no se activó

### Requirement: Desactivación de Google Drive con advertencia temática de conservación local
Al desmarcar el checkbox `"¿Guardar recetas en Google Drive?"`, el sistema SHALL mostrar un modal temático propio de Mandadito (tokens Light/Dark, Fredoka, `BlurView`, `MaterialIcons`, sin alerta nativa) advirtiendo que las recetas locales se conservarán pero la cuenta de Google vinculada se eliminará de la app, y SHALL revocar/limpiar la sesión únicamente tras confirmación explícita.

#### Scenario: Cancelar desactivación de Google Drive
- **WHEN** el usuario desmarca el checkbox y toca `"Cancelar"` o toca fuera del modal temático
- **THEN** la cuenta vinculada y el checkbox MUST permanecer activos sin cambios

#### Scenario: Confirmar desactivación de Google Drive
- **WHEN** el usuario desmarca el checkbox y confirma la desconexión en el modal temático
- **THEN** el sistema MUST limpiar la sesión local, desactivar `driveBackupEnabled` y conservar intactas todas las recetas almacenadas localmente

### Requirement: Detección y advertencia explícita al reactivar con una carpeta existente en Drive
Cuando el usuario active o reactive el respaldo en Google Drive con un nombre de carpeta que ya existe en su Drive, el sistema SHALL detectar la existencia previa de dicha carpeta y SHALL mostrar un modal temático advirtiendo explícitamente que la carpeta ya existe y que su contenido será eliminado si continúa, permitiendo al usuario confirmar la sobrescritura o cancelar para cambiar el nombre de la carpeta.

#### Scenario: Carpeta existente detectada — usuario elige cambiar el nombre
- **WHEN** el usuario reactiva Google Drive con el mismo nombre de carpeta existente (ej. `"Recetas de Mandadito"`) y elige `"Cambiar nombre"` en el modal temático
- **THEN** el sistema MUST cancelar la limpieza de la carpeta, mantener el checkbox desmarcado y enfocar/habilitar la edición del nombre de carpeta sin eliminar datos en Drive

#### Scenario: Carpeta existente detectada — usuario confirma sobrescribir
- **WHEN** el usuario reactiva Google Drive con una carpeta existente y confirma explícitamente `"Continuar y limpiar"` en el modal temático
- **THEN** el sistema MUST ejecutar la limpieza/preparación de la carpeta a través del puerto desacoplado y activar el respaldo en Google Drive
