# Versión de la aplicación

`VERSION`, en la raíz, contiene una única línea con la versión de referencia, actualmente `1.0.0`. Se utiliza el formato numérico `MAYOR.MENOR.PARCHE`, sin prefijos ni sufijos.

Los scripts comprueban su coincidencia con los manifiestos y usan su valor para el nombre del APK. Una discrepancia detiene el proceso antes de compilar: no se corrigen versiones silenciosamente.

## Cambiar la versión

Desde la raíz, para preparar por ejemplo `1.0.1`:

1. Cambia `VERSION` a `1.0.1`.
2. Actualiza npm y su archivo lock:

   ```powershell
   npm --prefix src/frontend version 1.0.1 --no-git-tag-version
   ```

3. Cambia `version` en `src/backend/tauri.conf.json` y en la sección `[package]` de `src/backend/Cargo.toml`.
4. Ejecuta `cargo check --manifest-path src/backend/Cargo.toml` para actualizar la entrada `rangelog` de `Cargo.lock` y comprobar el backend.
5. Ejecuta `./package/scripts/android/build.ps1 -ComprobarEntorno`, las pruebas y después `./package/scripts/android/build.ps1`.
6. Documenta los cambios y su validación. Conserva el certificado para permitir actualizaciones.

Se comprueban el manifiesto npm, las dos entradas de versión propias de `package-lock.json`, Tauri y la versión del paquete Rust en `Cargo.toml` y `Cargo.lock`. Las versiones de las dependencias no tienen que coincidir con `VERSION`.

## Nombres y Android

| Destino | Resultado |
| --- | --- |
| `aarch64` | `RangeLog-<VERSION>-arm64.apk` |
| `armv7` | `RangeLog-<VERSION>-armv7.apk` |
| `x86_64` | `RangeLog-<VERSION>-x86_64.apk` |
| `i686` | `RangeLog-<VERSION>-x86.apk` |

El APK optimizado se guarda en `package/build`, acompañado por `.apk.sha256`. Se conserva un único APK: compilar otra versión o arquitectura sustituye el entregable anterior después de firmar y verificar el nuevo. `apksigner` verifica la firma antes de escribir la suma.

Tauri genera la versión Android a partir de su manifiesto. El desarrollo por ADB mantiene el identificador `es.rangelog.app`, el nombre de versión y el certificado local compartido con la compilación optimizada. Los binarios internos que necesita Tauri permanecen en la salida de Gradle; `debug.ps1` no publica otro APK en `package`.

## Tres versiones diferentes

- **Aplicación:** `VERSION`, actualmente `1.0.0`, visible como `v1.0.0` en la cabecera.
- **Base de datos:** `PRAGMA user_version`, actualmente `1`; solo aumenta cuando hay una migración de esquema.
- **Formato de copia:** campo `version` del JSON, actualmente `1`; solo cambia si cambia el contrato de exportación/restauración.

Publicar una versión de la app no obliga a modificar las otras dos. Si el esquema o las copias cambian, hay que implementar y probar su compatibilidad por separado.
