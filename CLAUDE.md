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
