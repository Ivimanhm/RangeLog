# Frontend Preact y TypeScript

## Entradas y organización

El proyecto está en `src/frontend`. Su raíz contiene los manifiestos, la entrada HTML, los archivos de configuración y la carpeta de código `src`. `dist` y `.cache` son salidas locales ignoradas por Git. El árbol general está en el [README del frontend](../src/frontend/README.md).

`index.html` carga `src/main.tsx`. Este monta `AppProvider` y `App`, carga las fuentes empaquetadas y los estilos. `src/app/App.tsx` compone la pantalla activa, el editor, la navegación y los diálogos globales. Las importaciones con `@/` parten de `src/frontend/src`; el alias se comparte entre TypeScript, Vite y Vitest.

## Pantallas y componentes

| Ruta dentro de src | Responsabilidad |
| --- | --- |
| `pages/home/Home.tsx` | Resumen, evolución y últimas sesiones |
| `pages/sessions/Sessions.tsx` | Historial y filtros de fechas |
| `pages/calculator/Calculator.tsx` | Secuencia de disparos, resultado y reinicio confirmado |
| `pages/editor/Editor.tsx` | Formulario, borrador y confirmaciones de descarte y borrado |
| `pages/editor/components/TargetCard.tsx` | Controles de una diana, puntuación y selección de fotografía |
| `pages/data/Data.tsx` | Composición de las vistas de datos y selección de filtros |
| `pages/data/components/` | Calendario, estadísticas, galería, herramientas de copia y confirmación de restauración |
| `hooks/data/useBackupActions.ts` | Preparar exportaciones, leer y validar la copia seleccionada |

Un componente usado por una sola pantalla vive junto a ella. Los compartidos están en `components/`: `ui` contiene botón, campo, modal, estado vacío y título de sección; `sessions`, fila, detalle y filtros de fechas; `charts`, el gráfico SVG; `feedback`, la notificación temporal. Cabecera y navegación están en `layouts/`. Los componentes de presentación reciben datos y acciones por propiedades; las pantallas consultan el estado compartido.

Los archivos `index.ts` exportan las entradas de cada grupo. No concentran lógica de negocio. No se conserva el antiguo archivo `components/ui.tsx` con varios componentes mezclados.

## Estado y navegación

`state/AppProvider.tsx` crea el controlador. `state/context.ts` define su contexto y tipo, y `state/useApp.ts` permite consumirlo. `state/useAppController.ts` coordina navegación, carga, guardado, borrado, restauración y el intercambio entre borrador y calculadora.

Los comportamientos con ciclo de vida se separan en `hooks/`:

- `usePreferences.ts`: cola de escrituras de preferencias y actualización del borrador sobre su valor más reciente. Antes de restaurar se espera a esa cola.
- `useBackNavigation.ts`: botón Atrás de Android, historial del navegador y cierre prioritario del último diálogo abierto.
- `useToast.ts`: mensaje temporal y limpieza de su temporizador.

La pila de diálogos permanece en `services/navigation.ts`. Los borradores, disparos y referencias de calculadora se mantienen solo en memoria: `usePreferences` excluye esos campos de las escrituras y el controlador limpia los valores persistidos por versiones anteriores al cargar. Cerrar la aplicación o recargar descarta los cambios sin guardar. Al abandonar la pantalla de calculadora, el controlador limpia `shots` y `calculatorTarget`, conservando el borrador durante la apertura actual. Los filtros y diálogos de cada pantalla conservan su estado local.

## Servicios, modelos y persistencia

```text
Pantallas → estado / hooks → servicios → repositorios
                                           ├── tauri.ts → comandos Rust → SQLite
                                           └── browser.ts → IndexedDB de vista previa
```

`services/storage.ts` conserva las operaciones `load`, `save`, `remove`, `preferences` y `restore`. Valida las sesiones antes de guardarlas y delega en el adaptador seleccionado por `repositories/index.ts`.

`repositories/contract.ts` define `AppRepository`; `tauri.ts` contiene los cinco nombres de comandos y sus argumentos, y `browser.ts` contiene la apertura de IndexedDB y su cola de mutaciones. La aplicación instalada sigue usando SQLite como fuente de verdad. La base del navegador conserva el nombre `rangelog-preview`, la versión `1`, el almacén `state` y la clave `app`; no se borran datos de la vista previa al reorganizar archivos.

`models/session.ts` define fotografía, diana y sesión. Las funciones de creación, suma y ordenación están en `utils/session.ts`; la fecha local, en `utils/date.ts`. `models/app.ts` define página, preferencias y datos globales; `models/backup.ts`, el contrato de copia. `validation/session.ts` contiene las reglas de sesión. Los recursos están en `assets/art/` y se incorporan a `dist/assets` con nombres versionados por Vite. El procesamiento de copias está en `services/backup.ts`; CSV, en `services/csv.ts`; exportación de archivos, en `services/files.ts`; preparación y compresión de fotos, en `services/photos.ts`.

La copia JSON conserva su formato y versión. Incluye la preferencia duradera `licenseRenewalDate`, validada en `validation/preferences.ts`, y descarta borrador, calculadora y claves desconocidas. Antes de restaurar se valida y se pide confirmación. Las fotografías siguen llegando al backend para guardarse en el directorio privado, sin permisos generales de almacenamiento.

`pages/data/components/RenewalCalendar.tsx` permite seleccionar la fecha límite del carnet y confirma su eliminación. La selección usa la cola de preferencias. Las sesiones nuevas se crean a 25 metros; no se modifican sesiones ni borradores existentes. La secuencia de la calculadora admite más de diez disparos y distribuye las casillas en filas centradas de hasta diez.

## Textos y estilos

`i18n/es.ts` contiene los textos de páginas, controles, avisos y errores, agrupados por pantalla o responsabilidad, además de los formatos españoles de fechas y números. Los textos con valores variables usan funciones del catálogo. Los identificadores técnicos, clases CSS y nombres de comandos no se traducen.

La cabecera muestra la versión del manifiesto npm, alineada con `VERSION` y los manifiestos nativos. La etiqueta permanece visible también a 360 px.

Los mensajes deben ser directos y describir datos, acciones o errores: «No hay sesiones», «Sin fotografía» o «Copia de seguridad». No se incluyen lemas, frases motivacionales ni pies de página decorativos. En los campos, el foco utiliza un único borde ámbar interior, sin contorno adicional en la etiqueta ni transiciones. Los botones y los controles de fotografía mantienen su indicador de teclado.

`styles/index.css` declara el orden de carga: base, estructura, estilos de componentes y páginas, reglas adaptables y ajustes táctiles de `touch.css`. La división conserva el orden original de la cascada. Al añadir una regla, debe situarse en el archivo de su componente o página y comprobarse su prioridad; no se deben volver a acumular todas las reglas en un único archivo.

La cabecera adapta su altura a la pantalla con una regla compartida: Inicio, Sesiones, Calculadora, Datos y editor reservan el mismo tamaño para su imagen. No se aplican alturas particulares por página. Las tarjetas de Inicio utilizan una distribución compacta. Si no hay sesiones, el gráfico muestra un indicador de 80 px en lugar de una cuadrícula vacía. El estado inicial y el botón principal se comprueban tanto a 360 × 800 como al área útil de 384 × 748 del móvil validado, sin quedar ocultos detrás de la navegación. En Android las áreas seguras ya las reserva el contenedor nativo y no se suman de nuevo en el WebView.

Las barras de desplazamiento están ocultas en páginas, diálogos y zonas internas mediante CSS. `MainActivity.kt` desactiva además los indicadores del WebView de Android. El desplazamiento permanece habilitado; no se utiliza `overflow: hidden` para ocultar las barras.

## Pruebas y compilación

Todas las pruebas están en `tests/frontend/`, desde la raíz, con [instrucciones propias](../tests/README.md). Vitest descubre los `*.test.ts` y Playwright los `*.spec.ts` en carpetas temáticas. Los resultados se guardan en `tests/build/frontend/playwright/` y están ignorados por el `.gitignore` general.

`npm run check` comprueba TypeScript estricto y los símbolos sin uso. `npm test` ejecuta las unitarias; `npm run test:e2e`, los recorridos; `npm run build`, la comprobación de tipos y la compilación Vite. El empaquetado Tauri continúa incorporando `src/frontend/dist`; los scripts conservan sus rutas. Consulta [DEVELOPMENT.md](DEVELOPMENT.md).
