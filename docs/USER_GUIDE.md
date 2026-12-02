# Uso de RangeLog

## Inicio

Muestra la mejor puntuación de sesión, la media global, el total de sesiones y la fecha más reciente. El gráfico representa las últimas diez sesiones en orden cronológico. Puedes abrir el detalle de una sesión reciente o iniciar un registro nuevo.

Una sesión puede tener varias dianas. Su puntuación es la **suma de las puntuaciones de todas sus dianas**. La media global promedia las puntuaciones de sesión; no normaliza por número de disparos, dianas o distancia. Un cero es válido.

## Sesiones

1. Pulsa **Registrar sesión** en Inicio o Sesiones. Si has empezado una sesión durante esta apertura, volverás a ella.
2. Introduce fecha y distancia en metros. Las sesiones nuevas comienzan con 25 metros; las sesiones y borradores existentes conservan su distancia.
3. Añade una o varias dianas. Cada una tiene puntuación, fotografía opcional y, si usas la calculadora, secuencia de disparos.
4. Usa **Cámara** o **Galería** para añadir una foto. El permiso de cámara se solicita al usarla.
5. Añade observaciones si lo necesitas y pulsa **Guardar sesión**.

Al volver o cambiar de pestaña con una sesión sin guardar aparece **¿Salir sin guardar?**. **Seguir editando** conserva el formulario; **Descartar y salir** elimina los cambios y reinicia la calculadora. Ir a calcular una diana forma parte de la misma sesión y no la abandona. Cerrar la aplicación o recargar la vista descarta los cambios sin guardar. Pulsa **Guardar sesión** para conservarlos entre aperturas. **Descartar borrador** también solicita confirmación.

El historial se ordena por fecha descendente y admite filtros por fechas. Abre una fila para consultar sus dianas, ampliar fotografías, editar o eliminar la sesión. La eliminación pide confirmación y quita también sus fotografías de los datos guardados.

Las fotos se convierten a JPEG con un lado máximo de 1920 px para limitar espacio. Guarda el original fuera de RangeLog si necesitas conservar su resolución inicial.

Pulsa una fotografía en el editor, el detalle de sesión o la galería para abrir el visor. Pellizca con dos dedos para ampliar hasta seis veces y arrastra para explorar la diana. También puedes usar los botones de zoom, la rueda del ratón y el doble toque. **Restablecer zoom** devuelve la imagen a su tamaño inicial. El zoom afecta solo a la fotografía; el resto de la interfaz mantiene su escala.

## Calculadora

Cada pulsación entre 0 y 10 añade un disparo. Se muestran total, número de disparos, media, máximo y secuencia. **Deshacer** retira el último valor y **Reiniciar** borra el cálculo después de confirmar.

Puedes añadir más de diez disparos. La secuencia muestra como máximo diez casillas cuadradas por fila, con cada fila centrada.

- Desde una diana, **Guardar** devuelve el resultado a esa diana conservando el borrador.
- Desde la pestaña independiente, **Guardar** lleva la puntuación a una sesión nueva; todavía debes pulsar **Guardar sesión** para registrarla.
- Al abandonar la calculadora con cambios aparece una confirmación. Si vuelves a la diana y descartas el cálculo, se conserva su puntuación anterior. Si abandonas una sesión sin guardar y confirmas el descarte, la siguiente sesión empieza de cero.
- Editar manualmente una puntuación borra su secuencia de disparos para evitar incoherencias.

## Datos

Incluye estadísticas, sesiones por mes, galería ampliable y filtros por intervalo de fechas. En **Renovación del carnet**, elige el mes y pulsa el día de tu fecha límite. La fecha se guarda automáticamente y se conserva al cerrar la aplicación. **Quitar fecha** solicita confirmación. Este calendario guarda la fecha elegida; no programa notificaciones.

El CSV exporta una fila por diana con fecha, distancia, puntuación, secuencia y observaciones. Usa punto y coma como separador y no contiene fotografías. En Estadísticas, la exportación respeta el intervalo seleccionado.

## Copias y restauración

En **Datos → Exportar / Importar** puedes crear una copia JSON de todas las sesiones guardadas, sus fotografías y la fecha de renovación del carnet. No incluye el borrador ni el cálculo transitorio. Las copias anteriores sin fecha de renovación siguen siendo compatibles.

Para recuperar datos, selecciona una copia válida y revisa la confirmación. La restauración **reemplaza todos los datos actuales**; no mezcla archivos. Exporta una copia primero si quieres conservarlos. El archivo se valida antes de restaurar y la escritura nativa es transaccional.

Los datos están en el almacenamiento privado de la aplicación. Android los elimina al desinstalar. Guarda copias fuera de RangeLog regularmente. La importación admite hasta 250 MB; la primera versión carga las fotografías en memoria y no está optimizada para archivos personales de gran tamaño.

## Navegador y debug

El navegador usa IndexedDB y Android usa SQLite. No comparten los datos automáticamente. El debug por ADB utiliza la misma aplicación Android y sus datos. Las antiguas instalaciones con el identificador `.debug` conservan su almacenamiento separado: si tienes datos allí, puedes exportarlos y restaurarlos en la aplicación actual.

No se incluyen reconocimiento automático de dianas, cuentas ni sincronización en la nube.
