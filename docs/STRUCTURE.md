# Distribución de carpetas

Estructura de referencia de RangeLog. Se omite el contenido de dependencias, cachés y salidas generadas.

```text
RangeLog/
├── docs/
├── package/
│   ├── build/
│   └── scripts/
│       └── android/
├── src/
│   ├── backend/
│   │   ├── capabilities/
│   │   ├── gen/
│   │   │   ├── android/
│   │   │   └── schemas/
│   │   ├── icons/
│   │   ├── migrations/
│   │   ├── src/
│   │   │   ├── app/
│   │   │   ├── commands/
│   │   │   ├── database/
│   │   │   ├── models/
│   │   │   ├── repositories/
│   │   │   ├── services/
│   │   │   ├── storage/
│   │   │   └── validation/
│   │   └── target/
│   └── frontend/
│       ├── dist/
│       ├── node_modules/
│       └── src/
│           ├── app/
│           ├── assets/
│           ├── components/
│           ├── hooks/
│           ├── i18n/
│           ├── layouts/
│           ├── models/
│           ├── pages/
│           ├── repositories/
│           ├── services/
│           ├── state/
│           ├── styles/
│           ├── utils/
│           └── validation/
└── tests/
    ├── backend/
    │   ├── android/
    │   ├── shared/
    │   └── unit/
    │       ├── app/
    │       ├── services/
    │       └── validation/
    ├── build/
    └── frontend/
        ├── backups/
        ├── browser/
        ├── configuration/
        ├── hooks/
        ├── navigation/
        └── shared/
```

La raíz conserva también `README.md`, `VERSION` y el `.gitignore` general. Los manifiestos y configuraciones viven en sus proyectos. Todas las pruebas están bajo `tests`; sus resultados generados se guardan bajo `tests/build`.

La distribución sigue la referencia común con los módulos que necesita esta aplicación local de tiro deportivo. `models`, `repositories`, `state` y `validation` mantienen sus responsabilidades. No se crean módulos de credenciales, SFTP o servidores que la app no utiliza.

El proyecto Android existente se conserva en `src/backend/gen/android`, la ubicación utilizada por Tauri: contiene configuración y código propios. No se duplica como plantilla. La app solo se distribuye para Android: se retiran las carpetas de otras plataformas y los iconos iOS. Todos los scripts de compilación y debug están en `package/scripts/android`.

El APK firmado queda directamente en `package/build/RangeLog-<VERSION>-arm64.apk`, junto a su SHA-256. El certificado local permanece en `src/backend/.signing` y no se distribuye con el instalador. `tests/backend/android` reserva el lugar de futuras pruebas nativas; actualmente no hay pruebas automatizadas en esa carpeta.
