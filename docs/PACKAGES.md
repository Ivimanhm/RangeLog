# Organización de package

`package` contiene las herramientas de empaquetado y la carpeta `build`, que conserva un único APK Android de distribución.

```text
package/
├── build/
│   ├── RangeLog-<VERSION>-arm64.apk
│   └── RangeLog-<VERSION>-arm64.apk.sha256
└── scripts/
    ├── android/
    │   ├── build.ps1
    │   ├── debug.ps1
    │   ├── AndroidTools.psm1
    │   └── tauri.mjs
    └── capture.mjs     Capturas web para la documentación
```

Desde la raíz:

```powershell
.\package\scripts\android\build.ps1
.\package\scripts\android\debug.ps1
node package/scripts/capture.mjs
```

La aplicación es solo para Android y todos sus scripts están en `scripts/android`. Los `.ps1` se ejecutan con PowerShell desde el equipo de desarrollo. `debug.ps1` abre la misma app por ADB con recarga de cambios; no crea una segunda aplicación `.debug` ni un entregable APK adicional en `package`. Los parámetros están en [DEVELOPMENT.md](DEVELOPMENT.md).

El APK se genera en `package/build/RangeLog-<VERSION>-arm64.apk`, junto a su SHA-256. Los entregables están ignorados por Git. El certificado sigue en `src/backend/.signing`, fuera de las salidas que limpia Cargo. Los archivos intermedios de Rust y Gradle permanecen en sus rutas convencionales; Vite genera `src/frontend/dist` y Playwright escribe en `tests/build/frontend/playwright`.

El script firma y verifica primero en una caché temporal. Solo después publica el nuevo APK y retira los APK anteriores de `package/build`, sus hashes antiguos y firmas `.idsig`. Se mantienen las firmas integradas v2/v3 y no se genera un archivo `.idsig` adicional. Cambiar versión o arquitectura no acumula entregables en esta carpeta.

`android/tauri.mjs` localiza los dos proyectos y utiliza las dependencias del frontend. `capture.mjs` también reutiliza esas dependencias y guarda las capturas en `docs/screenshots`.

El arranque USB de `debug.ps1` utiliza `cargo tauri` desde el backend, como PersoBuilder. Durante esa sesión, el puente que utiliza Gradle también ejecuta `cargo tauri` para mantener el mismo ejecutor en todo el flujo.
