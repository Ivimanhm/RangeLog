# Backend de RangeLog

Proyecto Rust y Tauri 2. Mantiene el almacenamiento SQLite y las fotografías privadas, expone los comandos usados por Preact e inicia la aplicación nativa.

## Estructura

```text
backend/
├── Cargo.toml          Dependencias y perfiles de compilación
├── Cargo.lock          Versiones resueltas de las dependencias
├── build.rs            Integración de compilación con Tauri
├── tauri.conf.json     Configuración de la app y del frontend incorporado
├── capabilities/       Permisos de los plugins Tauri
├── icons/              Iconos fuente y recursos Android
├── migrations/         Migraciones SQL versionadas
├── src/
│   ├── lib.rs          Declaración de módulos y entrada pública
│   ├── main.rs         Entrada de escritorio
│   ├── error.rs        Errores de texto compatibles con el frontend
│   ├── app/            Arranque nativo y estado compartido
│   ├── commands/       Comandos por sesiones, preferencias, copias y estado
│   ├── services/       Casos de uso y coordinación de transacciones y fotos
│   ├── models/         Contratos de sesión, diana, foto y datos globales
│   ├── validation/     Reglas de las sesiones
│   ├── database/       Apertura de SQLite y aplicación de migraciones
│   ├── repositories/   Consultas SQL y registros de sesiones, dianas y fotos
│   └── storage/        Escritura, lectura y limpieza de fotos
├── gen/android/        Proyecto Android, incluidos ajustes propios
├── gen/schemas/        Esquemas generados por Tauri, ignorados por Git
├── .signing/           Certificado local privado, ignorado por Git
└── target/             Compilaciones intermedias, ignoradas por Git
```

Los cuatro archivos de configuración de la raíz pertenecen al proyecto Cargo/Tauri. `gen/android` incluye código y configuración propios, como `MainActivity.kt`, permisos, FileProvider y el paquete debug; no se debe borrar como si fuera una caché. Los directorios de compilación de Gradle dentro de él sí son archivos generados e ignorados.

Dentro de `src`, los `mod.rs` solo declaran o exportan módulos. `app/bootstrap.rs` configura Tauri y `app/state.rs` protege `AppService` con un mutex. Los comandos delegan en servicios, los repositorios no leen fotografías y el almacenamiento no ejecuta SQL. Las pruebas de operaciones completas están en `tests/backend/unit/services/services.rs` (desde la raíz).

El certificado se conserva fuera de `target`: `cargo clean` no debe eliminarlo. Los datos personales de la app instalada no están en esta carpeta; Android los guarda en su directorio privado.

## Comprobar y compilar

Desde la raíz del repositorio:

```powershell
cargo fmt --manifest-path src/backend/Cargo.toml -- --check
cargo check --manifest-path src/backend/Cargo.toml --locked
cargo test --manifest-path src/backend/Cargo.toml --locked
.\package\scripts\android\build.ps1
.\package\scripts\android\debug.ps1
```

Tauri incorpora `../frontend/dist`. Los scripts Android siguen en `package/scripts/android`; no se duplican en el backend. La versión se mantiene coordinada con `VERSION` y los manifiestos.

El detalle de responsabilidades, comandos y persistencia está en [BACKEND.md](../../docs/BACKEND.md). También puedes consultar [arquitectura](../../docs/ARCHITECTURE.md), [desarrollo](../../docs/DEVELOPMENT.md) y [versionado](../../docs/VERSIONING.md).


Las pruebas están centralizadas en [tests](../../tests/README.md) y Cargo registra explícitamente sus rutas. El único APK de distribución se genera en `package/build`, desde la raíz. Consulta la [distribución final](../../docs/STRUCTURE.md).
