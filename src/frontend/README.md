# Frontend de RangeLog

Proyecto Preact con TypeScript estricto. Todo el código está en `src/`; las pruebas están en `tests/frontend/`, desde la raíz del repositorio.

```text
frontend/
├── src/
│   ├── app/            Composición de la aplicación
│   ├── assets/art/     Ilustraciones empaquetadas por Vite
│   ├── components/     Controles y componentes compartidos
│   ├── hooks/          Preferencias, Atrás, notificaciones y copias
│   ├── i18n/           Textos y formatos españoles
│   ├── layouts/        Cabecera y navegación
│   ├── models/         Contratos de datos
│   ├── pages/          Pantallas y componentes específicos
│   ├── repositories/   Adaptadores Tauri e IndexedDB
│   ├── services/       Persistencia, copias, CSV, archivos y fotos
│   ├── state/          Contexto, proveedor y controlador
│   ├── styles/         Base, estructura, componentes y páginas
│   ├── utils/          Fechas, creación, ordenación y suma de sesiones
│   ├── validation/     Reglas de sesión
│   └── main.tsx        Montaje de Preact
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── vite.config.ts
├── vitest.config.ts
├── playwright.config.ts
├── dist/               Salida generada, ignorada por Git
└── node_modules/       Dependencias locales, ignoradas por Git
```

Desde esta carpeta:

```powershell
npm ci
npm run dev
npm run check
npm test
npm run test:e2e
npm run build
```

TypeScript comprueba la aplicación y las pruebas externas. Vitest y Playwright descubren las pruebas en `tests/frontend`; sus resultados quedan en `tests/build/frontend/playwright`, desde la raíz. El alias `@/` apunta a `src/frontend/src`.

Los scripts están en `package/scripts`. Los accesos npm Android llaman a `package/scripts/android/build.ps1` y `debug.ps1`; el puente Tauri está en `package/scripts/android/tauri.mjs`.

Consulta [FRONTEND.md](../../docs/FRONTEND.md), [estructura](../../docs/STRUCTURE.md), [desarrollo](../../docs/DEVELOPMENT.md) y [pruebas](../../tests/README.md).