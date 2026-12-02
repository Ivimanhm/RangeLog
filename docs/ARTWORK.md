# Dirección visual y recursos

Se analizaron las referencias antes de programar: escenas espaciales distintas por pantalla; fondo negro continuo; texto blanco roto; acento ámbar; bordes finos; iconos lineales; números de puntuación prominentes y navegación inferior fija con línea indicadora.

Los componentes reutilizados son cabecera ilustrada, navegación, botones, campos, paneles, indicadores, filas de sesión, modales y gráfico SVG. Los estados vacíos usan una retícula orbital sencilla. Las ilustraciones no contienen texto, botones ni controles de la aplicación.

Se utilizó la herramienta integrada `image_gen` (habilidad `imagegen`), sin API ni clave externa. El resultado fue una lámina de cuatro escenas, dividida en cuatro JPEG para el empaquetado local. No se utilizaron capturas del usuario como fondos de interfaz. No se generaron ilustraciones nuevas para los códigos HTTP porque esta aplicación local no tiene rutas HTTP de errores.

Archivos finales:

- `src/frontend/src/assets/art/home.jpg`: astronauta y agujero negro.
- `src/frontend/src/assets/art/sessions.jpg`: nave de exploración y astronauta.
- `src/frontend/src/assets/art/calculator.jpg`: interior de cabina, Tierra y estación.
- `src/frontend/src/assets/art/data.jpg`: estación orbital sobre la Tierra.

Prompt final enviado a la herramienta integrada:

```text
Use case: stylized-concept. Asset type: local background artwork for RangeLog, a mobile app. Create a cinematic monochrome science fiction illustration contact sheet with FOUR equal horizontal panoramic panels stacked vertically, no gaps, each panel 1536 by 512 proportions, total image portrait. Panel 1: astronaut seated on rocky moon foreground left, enormous luminous gravitational black hole with thin ivory accretion disk on right, star field. Panel 2: angular exploration shuttle landed on moon at left, standing lone astronaut at right against mountainous horizon. Panel 3: inside a dark spacecraft cockpit, view of Earth horizon and a distant ring shaped modular space station through angular windows. Panel 4: a large rotating modular ring shaped space station orbiting Earth seen from outside. Filmic detailed graphite and etched silver illustration, near-black backgrounds, ivory highlights, subtle warm gray grain, restrained realistic textures. Each panel independent full width composition. All panels darkest in upper quarter and fade to black at bottom to accept interface overlay. No text, numbers, UI, borders, logos, or orange glow. Inspired by reference's cinematic dark space scenes, not paper error illustrations. This is artwork only, never phone mockups.
```
