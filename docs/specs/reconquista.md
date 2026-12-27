# Mapa de la cuenca del Río Reconquista

Mapa de presentación del Proyecto de Unidad Ejecutora (PUE), en `pue/mapas/cuenca_reconquista/`. Este documento describe cómo es hoy; por qué es así está en `reconquista_decisiones.md` y lo que falta, en `docs/pendientes.md`.

## Resumen

**Verlo localmente.** Desde la raíz del repo, con el servidor sin caché (evita tener que recargar con Ctrl+F5):

```bash
python3 scripts/servidor.py 8000
```

y abrir http://localhost:8000/pue/mapas/cuenca_reconquista/

**Capturarlo.** `python3 scripts/exportar_mapa.py` escribe `capturas/cuenca_reconquista_<sha>.png` con el mapa de `HEAD`. `--commit REF` captura otro commit (`--commit mapa-base-2026-11-20`: el esquema viejo, sin unidades de humedal) y `--sin-zoom` oculta los botones de zoom. Revisar la imagen: si salió sin mapa base, repetirla unos minutos después. Ver "Captura en PNG".

**Agregar una capa.** `python3 scripts/geojson_a_js.py` la convierte al formato de `js/geojs/`. Ver "Capas".

**Dónde está cada parte.** Rutas dentro de `pue/mapas/cuenca_reconquista/`, salvo `scripts/`:
- `index.html`: carga Leaflet y define el `importmap` → "Restricciones".
- `js/map.js`: arma el mapa: mapa base, vista inicial, controles, créditos, capas y qué hace cada casilla de las referencias → "Mapa base y vista inicial", "Controles", "Créditos", "Referencias".
- `js/modules/minimap.js`: minimapa → "Mapa base y vista inicial".
- `js/geojs/`: datos, un archivo por capa → "Capas".
- `js/modules/capas.js`: capas de Leaflet, paneles y popups → "Capas", "Orden de dibujo", "Popups".
- `js/modules/simbologia.js`: estilo, clases y enlaces de cada capa → "Simbología".
- `js/modules/referencias.js`: panel de referencias → "Referencias".
- `js/modules/desplegable.js`: barra para plegar el minimapa y las referencias → "Controles".
- `js/modules/etiquetas.js`: nombres de los cursos de agua → "Etiquetas de cursos de agua".
- `css/map.css`: controles, referencias y etiquetas.
- `scripts/servidor.py`, `scripts/geojson_a_js.py`, `scripts/exportar_mapa.py`: servidor local, conversión de capas y captura.

En este documento, "px" son píxeles CSS del mapa en el navegador (en la captura, del viewport). Los píxeles del PNG se indican como "px de la imagen".

## Restricciones
- Sitio estático en GitHub Pages, publicado desde `main` (Jekyll por defecto, sin build propio).
- Leaflet 1.9.4 como módulo ES desde unpkg, resuelto con `importmap` en `index.html`.
- El mapa ocupa toda la ventana: `html`, `body` y `#map` con `width: 100%` y `height: 100%` (estilos en línea en `index.html`). No usar `100vh`: en el celular es el alto sin la barra de direcciones, y la parte de abajo del mapa queda fuera de la pantalla.
- Datos como módulos JS (`export const`) en `js/geojs/`.
- La página del PUE (https://iiia.conicet.gov.ar/pue/) no admite mapas web ni iframes: muestra una captura del mapa que enlaza a la GitHub Page. Cuando cambia el aspecto del mapa hay que actualizar esa captura.

## Mapa base y vista inicial
Código: `js/map.js` (`ZOOM_INICIAL`, `DESPLAZAMIENTO_CENTRO`), `js/modules/minimap.js`.

- Mapa base: Argenmap gris (IGN), zoom 5 a 20.
- Vista inicial: zoom 10, con el centro de la cuenca corrido 55 px al este y 15 px al sur (medidos en zoom 10), así la cuenca queda un poco arriba a la izquierda.
- Minimapa: Argenmap en color (IGN), zoom máximo 15. Sigue al mapa principal con 5 niveles de zoom menos, centrado en el mismo punto, y muestra la vista actual con un recuadro naranja. No responde a clicks, arrastre ni rueda.

## Controles
Código: `position` de cada control en `js/map.js` y `js/modules/referencias.js`; barra para plegar en `js/modules/desplegable.js` (`crearDesplegable`); estilos en `css/map.css`.

- Arriba a la izquierda: minimapa.
- Arriba a la derecha: botones de zoom.
- Abajo a la izquierda: escala gráfica (métrica).
- Abajo a la derecha: referencias, encima de los créditos.

Todos quedan a 10 px de los bordes de la ventana, salvo los créditos, que van pegados al borde como es habitual en Leaflet. La escala necesita un ajuste en `map.css`, porque `leaflet.css` la deja a 5 px. Con 1000 × 625 px y las casillas visibles, la cuenca queda a 35 px del minimapa y a 41 px de las referencias (245 × 335 px), medidos como la distancia mínima entre el borde del panel y el contorno de los sectores.

Minimapa y referencias se pliegan con una barra con título ("Ubicación", "Referencias") y una flecha tipo ">" que apunta hacia donde se moverá el contenido al hacer click. La barra queda del lado del borde del mapa: arriba en el minimapa, que se despliega hacia abajo, y abajo en las referencias, que se despliegan hacia arriba. En pantallas de hasta 600 px de ancho (`pantallaAngosta` en `map.js`) arrancan plegados; en las demás, desplegados. Al desplegar el minimapa, `map.js` recalcula su tamaño y su vista, porque plegado mide 0 px.

## Créditos
Código: `js/map.js`.

Abajo a la derecha, sin el prefijo de Leaflet, cada uno con enlace: PUE | IIIA + Argenmap + Leaflet + OpenStreetMap. PUE | IIIA enlaza a la página del PUE (https://iiia.conicet.gov.ar/pue/), porque el mapa es de ese proyecto. OpenStreetMap va por el embalse del Dique Roggero. Los enlaces se abren en una pestaña nueva. El texto que aparece al pasar el mouse (`title`) es siempre el título de la página a la que apunta el enlace, tal como lo da esa página.

## Capas
Código: datos en `js/geojs/`; las capas de Leaflet se crean en `js/modules/capas.js` (`crearSectores`, `crearRedHidrica`, `crearEmbalseRoggero`, `crearUnidadesHumedal`, `crearSitiosMuestreo`) y se agregan en `js/map.js`.

- Sectores (`sectores.js`): 3 Polygon con `Tramo`. En la leyenda, 3 clases por `Tramo`.
- Red hídrica (`red_hidrica.js`): 174 MultiLineString con `fid`, `Name` y `Tipo`, y coordenada z igual a 0. En la leyenda, "Cursos de agua".
- Embalse Dique Roggero (`embalse_roggero.js`): 1 Polygon con 2 islas, de OSM: el espejo de agua (relación 1859580), no la presa (relación 3812049). Trae los tags de OSM y `@id`, `@version`, `@timestamp`. No está en la leyenda; se oculta con "Cursos de agua".
- Unidades de humedal (`unidades_humedal.js`): 3929 MultiPolygon, algunos inválidos, con `UH_nombre`, `Tipo_UH_id`, `UH_id`, `Area_ha`, `Perim_km`, `UPH_cod`, `UPH_nombre` y `SUPH_id`. En la leyenda, 6 clases por `UH_nombre`.
- Sitios de muestreo de artrópodos (`muestreo_artropodos.js`, 1 Point), agua (`muestreo_agua.js`, 12 Point) y sedimentos (`muestreo_sedimentos.js`, 7 Point), sin propiedades. En la leyenda, un tipo cada uno, en "Sitios de muestreo". Vienen de `sitios_muestreo_{artropodos,agua,sedimentos}.geojsonl`, convertidos con `--sin-propiedades` para no publicar las notas y nombres de los datos. En agua hay dos sitios repetidos (a 0,5 y 1 m); quedan los 12 como vienen.

Todas en CRS84 (lon/lat WGS84).

Para convertir una capa nueva (`.geojson` o `.geojsonl`, en CRS84) al formato de `js/geojs/`: `python3 scripts/geojson_a_js.py ENTRADA [--salida ARCHIVO.js] [--variable NOMBRE] [--sin-propiedades]`.

## Simbología
Código: `js/modules/simbologia.js` (`SIMBOLOGIA`, `ESTILO_PUNTO`), que usan las capas y el panel de referencias.

- La leyenda parte del estilo del mapa y puede ajustarlo: en el mapa los polígonos de los sectores son semitransparentes para dejar ver el mapa base; en la leyenda (fondo blanco) se usa otra opacidad para que los colores se parezcan a los que se ven en el mapa.
- Cada clase se identifica por el `valor` del campo tal como viene en los datos; su `etiqueta` (en la leyenda y en el popup) puede corregirlo. En las unidades de humedal, las etiquetas llevan tildes (Bañado, Cañada, Planicie de inundación) y dicen "Humedal artificial y aguas profundas", aunque en los datos figura "artifical".
- Unidades de humedal: estilo de `unidades_humedal.qml` (QGIS), con relleno opaco y borde de 0.26 mm ≈ 1 px.
- Sitios de muestreo: `L.circleMarker` (tamaño fijo en px, `radius` en el estilo), todos con `ESTILO_PUNTO` (radio 6, relleno opaco, borde blanco de 1.5 px) y un color por tipo: artrópodos magenta `#d81b60`, agua azul marino `#283593` y sedimentos ámbar `#ff8f00`. En la leyenda, la muestra es un círculo del mismo radio.
- Una clase o una sección puede tener un `enlace` (`{ texto, url }`), que se muestra en las referencias y, en los sitios de muestreo, también en el popup.
- El orden de las capas en `SIMBOLOGIA` es el de la leyenda, no el de dibujo.

## Referencias
Código: `js/modules/referencias.js` (arma el panel con `entradasLeyenda` de `simbologia.js`); qué hace cada casilla, en `crearReferencias` de `js/map.js`; estilos en `css/map.css`.

- Contenido, en orden: los 3 tramos de los sectores, "Cursos de agua", la sección "Unidades de Humedal - Eje 1" con sus 6 clases y la sección "Sitios de muestreo" con "Artrópodos - Eje 2", "Agua - Eje 2" y "Sedimentos - Eje 3".
- Casillas para mostrar u ocultar cada tramo, cada clase de unidad de humedal y cada tipo de sitio de muestreo. "Cursos de agua" oculta juntos la red hídrica, el embalse y las etiquetas. En la captura (`?captura`) no se muestran.
- Enlaces: después del título de una sección (`seccion.enlace`) o de la etiqueta de una clase (`enlace` de la clase), con un guion y sin negrita (en las secciones, solo el título va en negrita). Se abren en una pestaña nueva, con `rel="noopener"`. Hacer click en un enlace no cambia la casilla.
  - "Eje 1": página del PUE sobre el trabajo con que se hizo el inventario de unidades de humedal.
  - "Eje 2" y "Eje 3": página del trabajo de cada tipo de muestreo (artrópodos y agua tienen páginas distintas del Eje 2).

## Orden de dibujo
Código: `PANELES`, `PANELES_PUNTOS`, `crearPaneles` y `capaPorClases` en `js/modules/capas.js`.

- De abajo hacia arriba: sectores, unidades de humedal, embalse, red hídrica, etiquetas y, encima de todo, los sitios de muestreo de sedimentos, agua y artrópodos.
- Cada capa va en su propio panel de Leaflet, así el orden se mantiene al ocultarla y volver a mostrarla desde las referencias: z-index de 401 a 404 para las capas de `PANELES` y de 601 a 603 para los sitios de muestreo (`PANELES_PUNTOS`). Las etiquetas son marcadores y van en el panel de marcadores de Leaflet (600); los popups (700) quedan arriba de todo. El orden en que `map.js` agrega las capas no influye.
- Sectores y unidades de humedal tienen una subcapa `L.geoJson` por clase (`capaPorClases`), para ocultarlas por separado. Entre clases, el orden de dibujo es el de aparición en los datos (como en QGIS), no el de la leyenda, y se restablece al volver a mostrar una clase; en las unidades de humedal, Cubeta queda arriba. Si los datos alternaran clases, ese orden intercalado se perdería.
- Los sitios de muestreo que se superponen se dibujan uno sobre otro, sin ningún tratamiento especial (por ejemplo, en Moreno hay un sitio de agua a 18 m de uno de sedimentos).

## Popups
Código: `popupUnidadHumedal` y `crearSitiosMuestreo` (con `SITIOS_MUESTREO`) en `js/modules/capas.js`.

- Unidad de humedal: la etiqueta de la clase en negrita y debajo los enlaces "Datos" (RI CONICET) e "Informe" (Zenodo).
- Sitio de muestreo: "Muestreo de artrópodos", "Muestreo de agua" o "Muestreo de sedimentos" en negrita y debajo el enlace al eje de la clase en `simbologia.js`, en una pestaña nueva.
- Qué recibe el click: lo que está más arriba. Los sitios de muestreo, en sus paneles encima de todo, lo reciben antes que las unidades de humedal, y entre puntos superpuestos solo el de arriba. Sectores, red hídrica y embalse tienen `interactive: false`: dejan pasar el click a las unidades de humedal de abajo. Entre unidades superpuestas, solo la de arriba. El click que abre un popup no llega al mapa.

## Etiquetas de cursos de agua
Código: `js/modules/etiquetas.js` (`ETIQUETAS_CURSOS`, `ZOOM_MINIMO_ETIQUETAS`, `COLOR_ETIQUETAS`); estilo en `css/map.css`.

- Sobre la red hídrica: Arroyo Arias (fid 102), Arroyo La Choza (fid 53), Arroyo El Durazno (fid 54) y Río de la Reconquista (fid 55). El texto es `Name`. El Arias se etiqueta una sola vez; la otra feature con ese nombre (fid 118, 4 km, aislada al norte) no se etiqueta.
- Cada etiqueta va centrada en una fracción del largo de la línea (`posicion` en `ETIQUETAS_CURSOS`), arriba de la línea y separada 3 px de ella. Tiene una sola inclinación, la de la cuerda entre los extremos de la etiqueta sobre la línea, que se recalcula con cada zoom.
- Itálica serif (Georgia) de 12 px con halo blanco.
- Color: `COLOR_ETIQUETAS`, que toma el de la red hídrica de `simbologia.js` (hoy `#005ce6`). Para usar otro, se reemplaza por un color escrito a mano.
- Visibles desde el zoom 10. Se ocultan junto con la casilla "Cursos de agua".
- `ETIQUETAS_CURSOS` también acepta `lado: 'abajo'` y `texto`, que ninguna etiqueta usa ahora.

## Captura en PNG
Código: `scripts/exportar_mapa.py` (`VIEWPORT`, `ESCALA`, `DPI`); modo captura en `js/map.js` y `css/map.css`.

`python3 scripts/exportar_mapa.py [--commit REF] [--salida ARCHIVO] [--sin-zoom]` extrae el commit con `git archive`, lo sirve en localhost y lo captura con Chromium headless. Por defecto escribe `capturas/cuenca_reconquista_<sha>.png` (excluido de Jekyll y de git).

- Sin `--commit`, captura `HEAD` (avisa si hay cambios sin commitear en el mapa, que no entran). Con `--commit`, cualquier commit, rama o etiqueta. Del commit se toma solo el mapa; viewport, escala y dpi son los del script con que se corre.
- Viewport 1000 × 625 px (16:10), escala 2: 2000 × 1250 px de la imagen, marcado a 300 dpi (169 × 106 mm).
- Abre el mapa con `?captura`: `map.js` agrega la clase `captura` a `<html>` y `map.css` oculta las casillas de las referencias. Minimapa y referencias salen desplegados, con sus barras y flechas como en el mapa web. Sin casillas, las referencias miden 226 × 335 px y quedan a 59 px de la cuenca; el minimapa mide 200 × 264 px y queda a 35 px (misma medición que en "Controles").
- Los botones de zoom quedan en la captura, salvo con `--sin-zoom`: el script agrega al `index.html` de la copia extraída un estilo que los oculta, así que funciona con cualquier commit sin cambiar el mapa. La salida por defecto lleva entonces el sufijo `_sin_zoom`.
- Chromium headless necesita crear su propio sandbox: dentro del sandbox de Claude Code falla con "No usable sandbox", así que el script se corre fuera de él (ver `CLAUDE.md`).
- No depende solo del commit: Leaflet (fijado en 1.9.4) y las teselas del IGN se descargan al capturar. Dos corridas seguidas difieren en unos pocos píxeles del minimapa (diferencia máxima 2/255).
- Chromium no espera a que lleguen todas las teselas: si el IGN responde lento, la captura sale sin mapa base o con huecos, así que hay que revisar la imagen. Si salió incompleta, repetirla unos minutos después y no enseguida: las corridas inmediatas vuelven a salir igual mientras el IGN siga lento. El 2026-12-15, con teselas que tardaban de 10 a 40 s, `HEAD` salió completo, pero `mapa-base-2026-11-20` (que carga más rápido, sin unidades de humedal) salió sin mapa base tres veces seguidas; unos minutos después, salió completo.

### Esquema viejo: etiqueta `mapa-base-2026-11-20`
Marca `daf2282`, el último commit antes de las unidades de humedal, para volver a ese estado si hace falta (por ejemplo, para cambiar el mapa base o los cursos de agua y capturarlo sin las capas nuevas): `python3 scripts/exportar_mapa.py --commit mapa-base-2026-11-20`.

- Capas: sectores, red hídrica, embalse y etiquetas de cursos de agua; sin unidades de humedal, casillas ni sitios de muestreo.
- Controles en la ubicación de entonces: zoom arriba a la izquierda, referencias arriba a la derecha, minimapa abajo a la derecha. La escala gráfica está corrida a la derecha de los botones de zoom (`margin-left: 54px`), así que se pueden recortar hasta 100 px de la imagen desde la izquierda para sacar los botones sin cortar la escala (o capturar con `--sin-zoom`).
- En ese commit el script usaba un viewport de 920 × 624; el script actual lo captura a 1000 × 625.
