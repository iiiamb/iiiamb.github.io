# iiiamb.github.io

Sitio estático del IIIA (CONICET-UNSAM) en GitHub Pages. El contenido principal es el mapa de la cuenca del Río Reconquista del PUE, en `pue/mapas/cuenca_reconquista/`. Se modifica poco.

- Pendientes: `docs/pendientes.md`. Al resolver un punto, borrarlo en el mismo commit.
- Especificaciones: `docs/specs/`, un archivo por mapa. Las decisiones de diseño se registran ahí.
- Con cada cambio en el código, revisar la documentación (`docs/specs/`, `docs/pendientes.md`, este archivo y los comentarios del código) y ajustarla al cambio en el mismo commit.
- `CLAUDE.md`, `docs/`, `scripts/` y `capturas/` están excluidos de la publicación en `_config.yml`. `capturas/` (salida de `scripts/exportar_mapa.py`) tampoco va a git.

## Convenciones
- JavaScript: camelCase para variables y funciones, MAYÚSCULAS para constantes, nombres en castellano. Clases CSS e ids del DOM quedan como están.
- Las propiedades de los GeoJSON se dejan como vienen de los datos.
- Sin build ni dependencias locales: Leaflet por CDN e `importmap`.

## Verificación local
Desde la raíz del repo, con el servidor sin caché (evita tener que recargar con Ctrl+F5):

```bash
python3 scripts/servidor.py 8000
```

y abrir http://localhost:8000/pue/mapas/cuenca_reconquista/

## Captura
`python3 scripts/exportar_mapa.py` captura `HEAD`; `--commit REF` captura otro commit (el esquema viejo, sin unidades de humedal: `--commit mapa-base-2026-11-20`); `--sin-zoom` oculta los botones de zoom. Revisar la imagen: si sale sin mapa base (el IGN está lento), repetirla unos minutos después, no enseguida. Detalles en `docs/specs/reconquista.md`, "Captura en PNG".

Con el sandbox de Claude Code, correr el script directamente fuera del sandbox: Chromium headless necesita crear su propio sandbox y adentro falla con "No usable sandbox". No usar `--no-sandbox` de Chromium. El navegador integrado de la app no está afectado.
