# RangeLog

Cuaderno personal de tiro deportivo para Android: sesiones, fotografías de dianas, puntuaciones, observaciones, estadísticas y copias completas. Funciona sin conexión, sin cuentas y sin servidores externos.

**Versión:** [VERSION](VERSION). **Tecnologías:** Preact, TypeScript, Tauri 2, Rust y SQLite.

## Empezar

Los dos scripts principales están en `package/scripts/android/`. Estos comandos se ejecutan desde la raíz con PowerShell en Windows:

```powershell
# Compilar un APK optimizado y firmado para instalación
.\package\scripts\android\build.ps1

# Abrir la app en desarrollo en el móvil por ADB, con recarga de cambios
.\package\scripts\android\debug.ps1
```

La compilación genera un único APK en `package/build/RangeLog-<VERSION>-arm64.apk`, junto a su archivo `.sha256`. Al compilar otra versión o arquitectura se sustituye el entregable anterior después de verificar la nueva firma. Para instalarlo manualmente, cópialo al teléfono y ábrelo desde su gestor de archivos. Requiere Android 8 o posterior y un procesador ARM64.

El debug abre la misma aplicación `es.rangelog.app` con la firma local compartida. Conecta el frontend al móvil por USB y recarga los cambios mientras mantienes abierta la consola. La compilación de distribución sigue generando un APK autónomo que funciona sin conexión.

Prepara el equipo siguiendo [DEVELOPMENT.md](docs/DEVELOPMENT.md). Para comprobar únicamente herramientas y versiones:

```powershell
.\package\scripts\android\build.ps1 -ComprobarEntorno
.\package\scripts\android\debug.ps1 -ComprobarEntorno
```

## Organización

```text
RangeLog/
├── .gitignore         Reglas generales de archivos locales y generados
├── README.md          Presentación y acceso a la documentación
├── VERSION            Versión de referencia
├── docs/              Uso, arquitectura, desarrollo y verificación
├── package/           APK firmado, SHA-256 y scripts
│   ├── build/          Un único APK firmado y su SHA-256
│   └── scripts/
│       └── android/    Compilación, debug por ADB y puente Tauri
├── src/
│   ├── frontend/       Interfaz Preact, recursos y configuración npm
│   └── backend/        Tauri, Rust, SQLite y proyecto Android
└── tests/              Pruebas de frontend, backend y resultados
```

## Documentación

| Documento | Contenido |
| --- | --- |
| [Uso](docs/USER_GUIDE.md) | Sesiones, calculadora, estadísticas y copias |
| [Desarrollo y scripts](docs/DEVELOPMENT.md) | Preparar el equipo, compilar y depurar en el móvil |
| [Distribución de carpetas](docs/STRUCTURE.md) | Estructura final para Android |
| [Arquitectura](docs/ARCHITECTURE.md) | Carpetas, flujo de datos, SQLite y fotografías |
| [Frontend](docs/FRONTEND.md) | Pantallas, estado, componentes, adaptadores y pruebas |
| [Backend](docs/BACKEND.md) | Organización Rust, comandos, repositorios y pruebas |
| [Versionado](docs/VERSIONING.md) | Mantener VERSION y los manifiestos coherentes |
| [Empaquetado Android](docs/PACKAGES.md) | Scripts y ubicación accesible del APK |
| [Dirección visual](docs/ARTWORK.md) | Referencias, ilustraciones y prompt utilizado |
| [Icono de la aplicación](docs/APP_ICON.md) | Original, referencia y tamaños Android |
