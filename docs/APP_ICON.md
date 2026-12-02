# Icono de RangeLog

El original está en `src/backend/icons/source.png`. Se generó con la herramienta integrada de imágenes, tomando como referencia la imagen aportada por el usuario: astronauta, diana con centro ámbar, estación espacial y horizonte terrestre, con el nombre RangeLog en blanco y ámbar. El fondo es opaco, sin borde redondeado incorporado; Android aplica la máscara del lanzador.

La indicación de generación pidió una ilustración cuadrada cinematográfica en negro y grafito, anillos de diana blancos, centro ámbar con el número 10, casco a la izquierda, estación arriba a la derecha y Tierra a la derecha. Se pidió mantener los elementos esenciales en la zona central para admitir máscaras circulares, sin interfaz ni maqueta de teléfono.

`src/backend/icons/manifest.json` define el fondo oscuro y la escala de la capa frontal adaptativa. Para regenerar los tamaños con Tauri, desde `src/frontend`:

```powershell
npm.cmd run tauri -- icon ../backend/icons/manifest.json --output .cache/app-icons
```

Se copian los archivos Android resultantes a `src/backend/icons/android/` y a `src/backend/gen/android/app/src/main/res/`, conservando los demás recursos de la aplicación. Los archivos comunes de icono de Tauri se actualizan en `src/backend/icons/`; las salidas auxiliares de otras plataformas permanecen en la caché y no se incorporan al proyecto Android.
