# Arquitectura de RangeLog

## Distribución

| Ubicación | Responsabilidad |
| --- | --- |
| `README.md` | Presentación y comandos de entrada |
| `VERSION` | Versión de referencia validada antes de empaquetar |
| `package/scripts/android/build.ps1`, `package/scripts/android/debug.ps1` | Compilación y ejecución Android |
| `docs/` | Documentación y capturas |
| `package/build/` | Un único APK de distribución y su SHA-256 |
| `src/frontend/dist/` | Frontend compilado que Tauri incorpora al APK |
| `src/backend/.signing/` | Certificado local de pruebas, excluido del control de versiones |
| `src/frontend/.cache/`, `tests/build/frontend/playwright/` | Cachés y resultados de pruebas |
| `package/scripts/android/` | Compilación, debug y módulo compartido de comprobación del entorno |
| `src/frontend/` | Interfaz, recursos y configuración TypeScript |
| `src/backend/` | Tauri, Rust, SQLite, migraciones y Android |

Los manifiestos npm están dentro del frontend. Rust conserva su propia carpeta `src` dentro del backend. Los archivos generados por Cargo y Gradle permanecen en sus ubicaciones convencionales y están ignorados. El APK firmado queda en `package/build` y los scripts en `package/scripts`; el certificado se conserva fuera de `target`, en `src/backend/.signing`, para que `cargo clean` no lo elimine. Todas las pruebas están centralizadas en `tests`.

## Frontend

| Carpeta | Contenido |
| --- | --- |
| `src/app/` | Composición de la aplicación |
| `src/pages/` | Pantallas con sus componentes y hooks específicos |
| `src/components/` | Controles, estructura, sesiones, gráfico y avisos compartidos |
| `src/state/` | Contexto, proveedor y controlador |
| `src/services/` | Persistencia, copias, CSV, fotografías, archivos y navegación de modales |
| `src/repositories/` | Contrato y adaptadores separados para Tauri e IndexedDB |
| `src/validation/` | Validación de sesiones independiente de la interfaz |
| `src/hooks/`, `src/layouts/`, `src/utils/` | Hooks, estructura visual y funciones puras |
| `src/models/` | Contratos de sesión, diana, fotografía, preferencias y copia |
| `src/i18n/` | Catálogo español agrupado por responsabilidad y formatos locales |
| `src/styles/` | Base, estructura, componentes, páginas y ajustes móviles |
| `src/assets/art/` | Ilustraciones empaquetadas, sin CDN |
| `../../tests/frontend/` | Pruebas temáticas; resultados en `../../tests/build` |
| `../../package/scripts/` | Lanzador Tauri y capturas |

`src/main.tsx` monta Preact y `src/app/App.tsx` compone las pantallas. `src/state/useAppController.ts` mantiene el estado visible y delega en servicios. `src/services/storage.ts` valida y delega en `src/repositories`, que selecciona comandos Tauri en la app instalada e IndexedDB en el navegador. El detalle está en [FRONTEND.md](FRONTEND.md).

## Backend y comunicación

`src/backend/src/app/bootstrap.rs` inicia Tauri y registra los comandos de `commands/`:

- `load_state`: recupera sesiones, dianas, fotografías y preferencias.
- `save_session`: valida y guarda una sesión completa.
- `delete_session`: elimina una sesión y limpia sus fotos después de confirmar la escritura.
- `set_preferences`: conserva el borrador, el cálculo y sus referencias.
- `restore_backup`: sustituye los datos mediante una transacción.

`models/` define los contratos Rust y `validation/` sus reglas. `services/` coordina los casos de uso y sus transacciones; `database/` abre SQLite y aplica migraciones; `repositories/` contiene exclusivamente consultas y registros SQL; `storage/` gestiona archivos privados y lotes de fotos. `app/state.rs` protege `AppService` con un mutex. El detalle está en [BACKEND.md](BACKEND.md).

El frontend envía objetos serializables mediante `invoke`. Las imágenes se transportan como datos base64; al guardar una sesión, el servicio Rust coordina la escritura de archivos con nombres aleatorios y el registro de sus referencias en SQLite. Al cargar, reconstruye los datos necesarios para mostrarlas.

## Persistencia

| Tabla SQLite | Contenido |
| --- | --- |
| `sessions` | Identificador, fecha, distancia y observaciones |
| `targets` | Varias dianas por sesión: posición, puntuación y secuencia de disparos |
| `photos` | Una fotografía por diana: referencia privada, nombre y MIME |
| `preferences` | Valores JSON para borrador, calculadora y fecha de renovación del carnet |

Las claves externas y los borrados en cascada mantienen la relación sesión → dianas → fotos. Las fotos de sesiones guardadas están en `photos/` dentro del directorio privado. El borrador transitorio se conserva como JSON, incluida su imagen mientras no se guarde.

Las migraciones se versionan con `PRAGMA user_version`. La migración inicial es transaccional. En futuras versiones se deben añadir migraciones que conserven datos, sin reconstruir la base desde cero.

Las escrituras confirman primero los cambios SQLite y después limpian archivos antiguos. Si una restauración falla, se revierte la transacción y se eliminan únicamente los archivos nuevos creados durante el intento.

## Copias

El JSON es una exportación lógica versionada: incluye sesiones, fotografías y fecha de renovación del carnet, no una copia del archivo SQLite abierto. Se valida en TypeScript y de nuevo al escribir en Rust. Omite borrador/cálculo y reemplaza los datos actuales tras confirmar. El CSV es una salida de consulta sin imágenes.

La versión de la app, la del formato de copia y la del esquema SQLite son independientes; consulta [VERSIONING.md](VERSIONING.md).

## Empaquetado y Android

Vite genera `src/frontend/dist`; Tauri incorpora esa carpeta al binario junto a SQLite y los recursos. `package/scripts/android/tauri.mjs` configura `TAURI_APP_PATH` y `TAURI_FRONTEND_PATH` para encontrar el backend hermano. Gradle invoca npm desde el frontend mediante `rootDirRel`.

El manifiesto Android declara la cámara y usa FileProvider; `MainActivity.kt` reserva las áreas del sistema y del teclado. Compilación y desarrollo usan `es.rangelog.app`, sin sufijo `.debug`, y comparten el certificado local para permitir actualizaciones sin desinstalar. El debug usa `tauri android dev`, ADB y un puerto USB hacia Vite; mantiene la misma base de datos. El APK de distribución incorpora los recursos locales y funciona sin el servidor de desarrollo.

El contenedor nativo aplica una sola vez los márgenes de barras, recortes de pantalla y teclado, y devuelve `WindowInsetsCompat.CONSUMED` para que WebView no vuelva a añadirlos como áreas seguras CSS. Este patrón evita el margen duplicado; la referencia está en la [guía de áreas de ventana de Android](https://developer.android.com/develop/ui/views/layout/edge-to-edge). La navegación web mantiene una altura útil de 64 px y controles de al menos 44 px.

No hay servidor de aplicación, autenticación, telemetría ni sincronización externa. La carga inicial y las copias completas mantienen las fotografías en memoria; conviene comprobar su rendimiento con colecciones grandes.
