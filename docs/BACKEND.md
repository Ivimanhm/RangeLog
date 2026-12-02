# Backend Rust y Tauri

## Responsabilidades y dependencias

El backend está en `src/backend`. El punto de entrada público sigue siendo `rangelog_lib::run`, usado por escritorio y Android. `lib.rs` declara los módulos y reexporta esa entrada; `app/bootstrap.rs` configura plugins, abre el almacenamiento privado, registra el estado y conecta los comandos con Tauri.

El flujo de una operación es:

```text
Frontend → commands → AppState → AppService
                                   ├── validation
                                   ├── repositories → SQLite
                                   └── storage → directorio privado photos/
```

| Módulo | Responsabilidad |
| --- | --- |
| `app/bootstrap.rs` | Inicio nativo, plugins y registro de comandos |
| `commands/` | Adaptar los argumentos Tauri y delegar en los servicios |
| `app/state.rs` | Serializar acceso mediante `Mutex<AppService>` |
| `services/` | Ejecutar casos de uso y coordinar transacciones con archivos |
| `models/` | Tipos serializables compartidos con el frontend |
| `validation/` | Validar sesiones sin depender de Tauri ni de SQL |
| `database/` | Abrir SQLite, configurar pragmas y ejecutar migraciones |
| `repositories/` | Consultas parametrizadas y registros de datos, sin operaciones de archivos |
| `storage/photos.rs` | Manejar archivos de fotos sin conocer consultas SQL |
| `storage/photo_batch.rs` | Retirar los archivos nuevos si una operación falla |
| `error.rs` | Conservar el contrato de errores de texto |

La conexión y el almacén de fotografías son internos de `AppService`. Los comandos delegan en el servicio y no contienen SQL ni manipulan rutas. Los modelos y `AppService` están disponibles como API Rust para pruebas de integración; los repositorios y el almacenamiento permanecen privados.

## Estructura de src

```text
src/
├── lib.rs
├── main.rs
├── error.rs
├── app/
│   ├── bootstrap.rs
│   ├── state.rs
│   └── mod.rs
├── commands/                 Adaptadores Tauri por operación
│   ├── app_data.rs
│   ├── backups.rs
│   ├── preferences.rs
│   ├── sessions.rs
│   └── mod.rs
├── services/                 Casos de uso y transacciones
│   ├── service.rs            AppService y coordinación común
│   ├── app_data.rs           Construcción del estado del frontend
│   ├── backups.rs
│   ├── preferences.rs
│   ├── sessions.rs
│   └── mod.rs
├── repositories/             Solo acceso a filas SQLite
│   ├── records.rs            Registros internos de consulta
│   ├── sessions.rs
│   ├── targets.rs
│   ├── photos.rs
│   ├── preferences.rs
│   └── mod.rs
├── storage/
│   ├── photos.rs             Archivos y codificación de fotos
│   ├── photo_batch.rs        Limpieza de archivos nuevos al fallar
│   └── mod.rs
├── database/
│   ├── connection.rs
│   ├── migrations.rs
│   └── mod.rs
├── models/                   Datos serializables y referencia interna de foto
└── validation/               Reglas de sesión sin I/O
```

Los `mod.rs` declaran o exportan módulos; no alojan casos de uso ni consultas. En la raíz quedan las entradas convencionales y el pequeño módulo de errores compartido por todas las capas. No se introducen interfaces genéricas ni dependencias nuevas.

## Contrato de comandos

Los nombres, argumentos y resultados conservan el contrato de la primera versión:

| Comando | Argumentos del frontend | Resultado |
| --- | --- | --- |
| `load_state` | Ninguno | `{ sessions, preferences }` |
| `save_session` | `{ session }` | Éxito o error de texto |
| `delete_session` | `{ id }` | Éxito o error de texto |
| `set_preferences` | `{ patch }` | Éxito o error de texto |
| `restore_backup` | `{ data }` | Éxito o error de texto |

`commands/app_data.rs`, `sessions.rs`, `preferences.rs` y `backups.rs` agrupan esas operaciones. El estado Tauri se inyecta internamente: no forma parte del JSON enviado por Preact.

Los modelos conservan sus campos originales: sesión con `id`, `date`, `distance`, `notes` y `targets`; diana con `id`, `score`, `shots` y `photo`; fotografía con `data`, `name` y `mime`. Las preferencias siguen siendo un objeto JSON.

## SQLite y migraciones

`database/connection.rs` abre `rangelog.sqlite` en el directorio privado indicado por Tauri. Activa claves externas, modo WAL y espera de bloqueo de 5 segundos. `database/migrations.rs` consulta `PRAGMA user_version`, aplica la migración inicial a una base nueva y rechaza esquemas más recientes que los soportados.

Los SQL se mantienen en `src/backend/migrations`. La versión del esquema sigue siendo `1`: esta refactorización no cambia tablas, claves, nombres de archivo ni datos guardados. Las bases anteriores y sus fotos se abren sin exportarlas ni recrearlas.

Los repositorios se separan por tabla: `sessions.rs`, `targets.rs`, `photos.rs` y `preferences.rs`. `records.rs` define los registros internos devueltos por las consultas. Los repositorios no dependen de `storage`: la unión de filas e imágenes para producir el JSON se realiza en `services/app_data.rs`. El orden de sesiones sigue siendo fecha descendente y, a igualdad de fecha, identificador descendente; las dianas respetan su posición.

## Transacciones y fotografías

`AppService` coordina guardados y restauraciones. Los pasos son:

1. Validar las sesiones y abrir la transacción SQLite.
2. Escribir filas y archivos nuevos, registrando cada archivo creado en un `PhotoBatch`.
3. Confirmar SQLite.
4. Confirmar el lote de archivos y limpiar fotos antiguas que ya no tienen referencia.

Si una operación falla antes de confirmar, la transacción revierte los cambios. Al liberar `PhotoBatch`, se eliminan únicamente sus archivos nuevos. Los archivos antiguos no se limpian antes de la confirmación. El lote registra una ruta antes de escribir para poder limpiar también un archivo parcialmente escrito.

Las fotos conservan el formato privado anterior: nombres aleatorios `.bin`, contenido de imagen original recibido y metadatos de nombre/MIME en SQLite. El almacenamiento decodifica/codifica base64, aplica el límite existente y hace las operaciones de archivos. El servicio obtiene del repositorio las referencias vigentes y se las pasa al almacenamiento para limpiar archivos. `models::PhotoReference` es un tipo interno para esa referencia; no añade campos al contrato JSON.

Una restauración reemplaza sesiones y preferencias dentro de una transacción. Solo conserva de la copia la fecha duradera `licenseRenewalDate`; los borradores, cálculos y claves desconocidas no se restauran. La fecha acepta un día real en formato `AAAA-MM-DD` o `null` para quitarla; se valida tanto al actualizar preferencias como al restaurar. Las copias anteriores sin esta clave siguen siendo válidas. La limpieza de fotos antiguas es posterior a la confirmación y mantiene el carácter de mejor esfuerzo de la primera versión.

## Pruebas

Las pruebas están separadas del código de producción, en `tests/backend/unit`:

- `app/contracts.rs`: compatibilidad de nombres y estructura JSON.
- `services/services.rs`: operaciones completas sobre SQLite real y archivos: persistencia tras reapertura, varias dianas, edición, borrado, restauración, reversión de filas y fotos, base previa del esquema 1 y rechazo de esquemas futuros.
- `validation/validation.rs`: fechas y años bisiestos, distancias, puntuaciones, secuencias, dianas duplicadas y tipos de imagen.
- `../shared/mod.rs`: datos de prueba y directorios temporales exclusivos de cada caso.

Los casos trabajan con SQLite real y archivos temporales. No abren el directorio privado del usuario ni utilizan las claves de firma. La prueba de una restauración fallida provoca una colisión SQL después de escribir una foto; la de guardado falla en una segunda foto y comprueba que la primera nueva se retira.

## Archivos propios y generados

`Cargo.toml`, `Cargo.lock`, `build.rs` y `tauri.conf.json` permanecen en la raíz convencional del backend. Los permisos Tauri están en `capabilities`, los iconos en `icons` y el proyecto Android en `gen/android`.

Dentro de `gen/android` conviven archivos propios con salidas de herramientas. Los manifiestos, scripts de Gradle, su wrapper, recursos y `MainActivity.kt` deben conservarse. Los directorios `build`, `.gradle`, `.kotlin`, `.tauri`, bibliotecas generadas y esquemas quedan excluidos por el `.gitignore` general.

Los entregables firmados están en `package`, desde la raíz; `.signing` guarda el certificado local fuera de los directorios que limpia Cargo. `package` contiene los APK y los scripts de compilación y debug Android.


Cargo registra las pruebas externas mediante `[[test]]` en `Cargo.toml`; se siguen ejecutando con `cargo test --manifest-path src/backend/Cargo.toml`. Las rutas de recursos de las pruebas parten de `CARGO_MANIFEST_DIR`.
