# Pruebas de RangeLog

Esta carpeta reúne todas las pruebas. Sus datos y fotografías quedan fuera del código de producción.

| Ruta | Contenido |
| --- | --- |
| `frontend/backups/` | Fotos, exportación y restauración confirmada |
| `frontend/browser/` | Sesiones y calculadora en navegador |
| `frontend/configuration/` | Selección de adaptadores y contrato de comandos |
| `frontend/hooks/` | Recuperación de borrador y calculadora |
| `frontend/navigation/` | Pantallas de 360 px, filtros y calendario |
| `frontend/shared/` | Pruebas de datos, foto de prueba y acceso a Playwright |
| `backend/unit/app/` | Contratos JSON |
| `backend/unit/services/` | SQLite real, fotos, restauración y reversión |
| `backend/unit/validation/` | Reglas de sesiones y dianas |
| `backend/shared/` | Directorios temporales y datos de prueba Rust |
| `backend/android/` | Reserva para futuras pruebas específicas de Android |
| `build/frontend/playwright/` | Resultados generados, ignorados por Git |

Desde la raíz:

```powershell
npm --prefix src/frontend run check
npm --prefix src/frontend test
npm --prefix src/frontend run test:e2e
cargo test --manifest-path src/backend/Cargo.toml --locked
```

Las dependencias JavaScript se instalan una sola vez en `src/frontend/node_modules`. El `package.json` de `tests/frontend` solo declara ESM; no requiere `npm install`. Su `tsconfig.json` reutiliza los tipos y alias del frontend. `shared/playwright.ts` carga la misma instalación que el ejecutor. Vitest tiene alias explícitos para sus dependencias y las simulaciones Tauri.

Vitest descubre todos los `*.test.ts` y Playwright todos los `*.spec.ts` dentro de `tests/frontend`. Playwright inicia Vite y Microsoft Edge con un contexto aislado por prueba. La foto de prueba está en `frontend/shared/fixtures/target.jpg`; no se usan datos del móvil.

```powershell
npm --prefix src/frontend run test:e2e -- draft.spec.ts
```

Cargo registra explícitamente los tres ejecutables de prueba. Aunque se agrupan bajo `backend/unit` siguiendo la distribución común, son pruebas de integración que consumen la API pública; algunas utilizan SQLite y archivos reales en directorios temporales.

Las pruebas de navegador y de contrato no sustituyen la comprobación física de cámara, selector de documentos y botón Atrás de Android. No hay pruebas Android automatizadas en la carpeta reservada.
