# iiiamb.github.io

Sitio estático del IIIA (CONICET-UNSAM) en GitHub Pages. El contenido principal es el mapa de la cuenca del Río Reconquista del PUE, en `pue/mapas/cuenca_reconquista/`. Se modifica poco.

Antes de trabajar en un mapa, leer el resumen al principio de su spec: cómo verlo localmente, cómo capturarlo y dónde está cada parte del código.

`CLAUDE.md`, `docs/`, `scripts/` y `capturas/` están excluidos de la publicación en `_config.yml`. `capturas/` (salida de `scripts/exportar_mapa.py`) tampoco va a git.

## Documentación
- `docs/specs/<mapa>.md`: cómo es el mapa hoy. Empieza con un resumen; después, una sección por parte, que arranca nombrando su código (archivos, funciones, constantes). Cada dato va en una sola sección; las demás la nombran.
- `docs/specs/<mapa>_decisiones.md`: por qué es así. Una entrada fechada por decisión, al final. Las anteriores no se reescriben: si una decisión nueva las cambia, se les agrega "Reemplazada por" o "Modificada por" (formato al principio del archivo).
- `docs/pendientes.md`: lo que falta. Al resolver un punto, borrarlo.
- Con cada cambio en el código, en el mismo commit: actualizar la sección del spec que corresponde, registrar la decisión si la hubo y revisar pendientes, este archivo y los comentarios del código.

## Convenciones
- JavaScript: camelCase para variables y funciones, MAYÚSCULAS para constantes, nombres en castellano. Clases CSS e ids del DOM quedan como están.
- Los nombres de las propiedades de los GeoJSON se dejan como vienen de los datos. Las que el mapa no usa se pueden descartar al convertir (`--sin-propiedades`).
- Sin build ni dependencias locales: Leaflet por CDN e `importmap`.

## Claude Code
- Para ver cambios en el navegador, usar el servidor local del resumen del spec; si el usuario ya lo tiene corriendo, no levantar otro.
- `scripts/exportar_mapa.py` se corre directamente fuera del sandbox: Chromium headless necesita crear su propio sandbox y adentro falla con "No usable sandbox". No usar `--no-sandbox` de Chromium. El navegador integrado de la app no está afectado.
- Después de capturar, mirar la imagen: si salió sin mapa base, el IGN está lento; repetir unos minutos después, no enseguida.
