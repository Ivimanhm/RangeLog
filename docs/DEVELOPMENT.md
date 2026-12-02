# Desarrollo, compilación y debug móvil

## Preparar el equipo

Los scripts están preparados para Windows PowerShell 5.1 o PowerShell 7 en Windows. Instala Node.js 22.12 o posterior, npm, Rust estable con MSVC, las herramientas C++ de Visual Studio Build Tools y un JDK 17 o posterior.

En Android SDK instala Platform 37, Platform Tools, Build Tools y NDK. El proyecto utiliza `compileSdk` y `targetSdk` 37; la versión mínima de instalación es API 26.

Configura las rutas según tu instalación; estos valores son un ejemplo del equipo actual:

```powershell
$env:JAVA_HOME = 'C:\Program Files\Eclipse Adoptium\jdk-17.0.20.101-hotspot'
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
$env:NDK_HOME = "$env:ANDROID_HOME\ndk\30.0.16248370"
rustup target add aarch64-linux-android armv7-linux-androideabi i686-linux-android x86_64-linux-android
npm --prefix src/frontend ci
```

Los scripts aceptan `ANDROID_SDK_ROOT` si falta `ANDROID_HOME`. Si no has definido `NDK_HOME`, buscan la versión numérica más reciente en `ANDROID_HOME/ndk`. No modifican la configuración permanente de Windows.

El debug utiliza `cargo-tauri`, igual que el script USB de PersoBuilder. Comprueba `cargo tauri --version`; si falta, instálalo con `cargo install tauri-cli --version "^2" --locked`. La sesión validada utiliza `tauri-cli 2.11.4`.

El proyecto Android ya está generado en `src/backend/gen/android`. No ejecutes `android init` como paso habitual: contiene ajustes propios de cámara, teclado, áreas seguras, firma compartida y conexión con el frontend separado.

La primera compilación descarga dependencias y requiere Internet; la aplicación instalada funciona sin conexión. Referencia: [requisitos oficiales de Tauri](https://v2.tauri.app/start/prerequisites/).

## Compilar

Desde la raíz:

```powershell
.\package\scripts\android\build.ps1
.\package\scripts\android\build.ps1 -Arquitectura armv7
.\package\scripts\android\build.ps1 -ComprobarEntorno
```

Por defecto compila release ARM64. Admite `aarch64`, `armv7`, `x86_64` e `i686`. Verifica herramientas, dependencias y versiones antes de compilar; utiliza Tauri, construye el frontend, firma el APK y verifica la firma. El nombre procede de `VERSION`:

```text
package/build/RangeLog-<VERSION>-arm64.apk
package/build/RangeLog-<VERSION>-arm64.apk.sha256
```

Se reutiliza el certificado local de pruebas `src/backend/.signing/rangelog-test.keystore`. Consérvalo para actualizar instalaciones anteriores. Es un certificado de pruebas con la contraseña convencional `android`; la distribución pública requiere tu propia firma de producción. El script no publica nada.

## Lanzar en el móvil en modo debug

1. Activa las opciones de desarrollador y **Depuración USB** en el teléfono.
2. Conecta un cable USB que permita datos, desbloquea el teléfono y acepta la autorización del ordenador.
3. Ejecuta desde la raíz:

```powershell
.\package\scripts\android\debug.ps1
```

El script consulta `adb`, comprueba el teléfono y ejecuta `cargo tauri android dev --host=127.0.0.1` desde `src/backend`, siguiendo el flujo USB de PersoBuilder. Con un único dispositivo no pasa un nombre al ejecutor; si hay varios, utiliza el nombre del móvil seleccionado. Usa el mismo identificador `es.rangelog.app` y la misma firma local que el APK de distribución. Antes de actualizar una instalación existente compara su certificado con el local; si no coincide, se detiene sin desinstalar ni borrar datos.

Si hay varios teléfonos, selecciona el número de serie mostrado por `adb devices`:

```powershell
& "$env:ANDROID_HOME\platform-tools\adb.exe" devices
.\package\scripts\android\debug.ps1 -Dispositivo SERIAL
.\package\scripts\android\debug.ps1 -Dispositivo SERIAL -Logs
```

Mantén la consola abierta mientras desarrollas. El ejecutor muestra los registros; `-Logs` aumenta el detalle. Ctrl+C detiene el desarrollo. El frontend se sirve desde Vite por el puerto 1420 y `adb reverse` lo conecta por USB al móvil, sin necesitar Wi-Fi. Al terminar se retira el reenvío si lo creó el script.

Solo puede haber una sesión de debug de RangeLog activa. Antes de consultar la firma o compilar, el script comprueba el bloqueo de sesión y que el puerto 1420 esté libre. Si hay una sesión o un servidor Vite abierto, detenlo con Ctrl+C en su consola antes de ejecutar el script de nuevo. El bloqueo se libera también cuando el arranque falla. El script no termina servidores ajenos automáticamente.

Vite excluye `.cache` de su vigilancia. Esa carpeta contiene el bloqueo exclusivo de la sesión y archivos temporales; intentar vigilar el bloqueo en Windows provoca `EBUSY`. Los cambios de `src` siguen bajo vigilancia y conservan la recarga de desarrollo.

La aplicación se llama **RangeLog** y utiliza la misma base de datos que la instalación normal. Los cambios del frontend se recargan y los de Rust se recompilan mientras el ejecutor está activo. Android requiere instalar un binario interno para ejecutar código nativo; Tauri se encarga de ese paso por ADB, sin generar otro entregable APK en `package` ni una segunda aplicación `.debug`. El APK producido por `build.ps1` sigue siendo autónomo y funciona sin el servidor de desarrollo.

`-ComprobarEntorno` en cualquiera de los dos scripts solo verifica herramientas y versiones: no compila, instala ni comprueba una ejecución real en el teléfono.

Si la política de PowerShell impide ejecutar scripts, puedes usar una excepción solo para ese proceso:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\package\scripts\android\build.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File .\package\scripts\android\debug.ps1
```

## Vista previa y comandos técnicos

Los comandos npm se ejecutan desde `src/frontend`, o desde la raíz con `npm --prefix src/frontend ...`:

```powershell
npm --prefix src/frontend run dev           # Navegador: http://127.0.0.1:1420
npm --prefix src/frontend run android:build # Equivale a package/scripts/android/build.ps1
npm --prefix src/frontend run android:dev   # Equivale a package/scripts/android/debug.ps1
npm --prefix src/frontend run android:debug # Mismo inicio directo por ADB que android:dev
```

El navegador utiliza IndexedDB y no comparte datos con Android. Para capturas: `node package/scripts/capture.mjs`; se guardan en `docs/screenshots`.

## Comprobaciones antes de entregar

```powershell
npm --prefix src/frontend run check
npm --prefix src/frontend test
npm --prefix src/frontend run test:e2e
cargo test --manifest-path src/backend/Cargo.toml
npm --prefix src/frontend run build
.\package\scripts\android\build.ps1
```

Las pruebas de interacción usan Microsoft Edge mediante Playwright. Si necesitas Chromium, cambia `channel: 'msedge'` en `playwright.config.ts` e instala el navegador con `npx playwright install chromium` desde `src/frontend`.

El código de aplicación está en `src/frontend/src`. Todas las pruebas del frontend están en `tests/frontend`, agrupadas por tema; Vitest ejecuta los `*.test.ts` y Playwright los `*.spec.ts`. Los resultados quedan en `tests/build/frontend/playwright`. `npm test` descubre todas las unitarias; no depende del nombre de un archivo concreto. El mapa de responsabilidades está en [FRONTEND.md](FRONTEND.md).

Compilar no verifica cámara, selección de documentos o navegación física: esas comprobaciones requieren ejecutar la aplicación en Android.

Desde `src/frontend`, `npm run doctor` ejecuta React Doctor con una versión fija y falla si quedan errores o advertencias. `doctor.config.mjs` documenta las excepciones para atributos válidos de Preact, las casillas de disparos sin estado, el diálogo nativo y la URL de imagen liberada en `finally`. El análisis conserva el resto de las reglas; los informes temporales se guardan en la caché, sin generar documentos de revisión.

## Problemas habituales

| Mensaje o síntoma | Comprobación |
| --- | --- |
| Falta Node, npm o Cargo | Revisa la instalación y PATH; abre otra consola si acabas de instalarlos. |
| Faltan dependencias | Ejecuta `npm --prefix src/frontend ci`. |
| VERSION no coincide | Sigue [VERSIONING.md](VERSIONING.md); no se cambian versiones silenciosamente. |
| No hay móvil | Revisa cable, modo USB, autorización y `adb devices`. |
| `unauthorized` u `offline` | Desbloquea el móvil, acepta la autorización y reconecta el cable. |
| Varios móviles | Usa `-Dispositivo SERIAL`. Los emuladores se excluyen de este script. |
| Firma instalada diferente | Recupera el certificado original de esa instalación. El script cancela el inicio antes de actualizar y no desinstala la app. |
| Gradle o SDK no compatibles | Revisa SDK 37, Build Tools, JDK y NDK según la salida real. |
