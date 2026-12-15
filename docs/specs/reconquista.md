# Mapa de la cuenca del Río Reconquista

Ubicación: `pue/mapas/cuenca_reconquista/`

## Propósito
Mapa base de presentación del Proyecto de Unidad Ejecutora. Se ve en https://iiia.conicet.gov.ar/pue/.

## Restricciones
- Sitio estático en GitHub Pages, publicado desde `main` (Jekyll por defecto, sin build propio).
- Leaflet 1.9.4 como módulo ES desde unpkg, resuelto con `importmap`.
- Datos como módulos JS (`export const`) en `js/geojs/`.
- Acceso: la página del IIIA (no admite mapas web ni iframes) muestra una captura del mapa que enlaza a la GitHub Page. Cuando cambia el aspecto del mapa hay que actualizar la captura en esa página.

## Mapa base
- Principal: Argenmap gris (IGN), zoom 5 a 20.
- Minimapa: Argenmap (IGN), zoom máximo 15, zoom del principal menos 5, recuadro de la vista actual.

## Controles
| esquina | control |
|---|---|
| arriba a la izquierda | minimapa |
| arriba a la derecha | botones de zoom |
| abajo a la izquierda | escala gráfica |
| abajo a la derecha | referencias, encima de los créditos |

Cada control se ubica con su `position` de Leaflet, en `map.js` y `referencias.js`. Todos quedan a 10 px de los bordes de la ventana, salvo los créditos, que van pegados al borde como es habitual en Leaflet. La escala necesita un ajuste en `map.css`, porque `leaflet.css` la deja a 5 px. Con 1000 × 625 px y las casillas visibles, la cuenca queda a 46 px del minimapa y a 51 px de las referencias (344 px de alto con la sección "Sitios de muestreo").

## Créditos
Abajo a la derecha, sin el prefijo de Leaflet, cada uno con enlace: IIIA + Argenmap + Leaflet + OpenStreetMap. OpenStreetMap va por el embalse del Dique Roggero.

## Capas
| capa | archivo | geometría | atributos | en la leyenda |
|---|---|---|---|---|
| Sectores | `sectores.js` | 3 Polygon | `Tramo` | 3 clases por `Tramo` |
| Red hídrica | `red_hidrica.js` | 174 MultiLineString | `fid`, `Name`, `Tipo` | "Cursos de agua" |
| Embalse Dique Roggero | `embalse_roggero.js` | 1 Polygon con 2 islas | tags de OSM y `@id`, `@version`, `@timestamp` | no; se oculta con "Cursos de agua" |
| Unidades de humedal | `unidades_humedal.js` | 3929 MultiPolygon, algunos inválidos | `UH_nombre`, `Tipo_UH_id`, `UH_id`, `Area_ha`, `Perim_km`, `UPH_cod`, `UPH_nombre`, `SUPH_id` | 6 clases por `UH_nombre` |
| Sitios de muestreo de artrópodos | `muestreo_artropodos.js` | 1 Point | ninguno | "Artrópodos", en "Sitios de muestreo" |
| Sitios de muestreo de agua | `muestreo_agua.js` | 12 Point | ninguno | "Agua", en "Sitios de muestreo" |
| Sitios de muestreo de sedimentos | `muestreo_sedimentos.js` | 7 Point | ninguno | "Sedimentos", en "Sitios de muestreo" |

Todas en CRS84 (lon/lat WGS84). La red hídrica trae una coordenada z igual a 0.

Los sitios de muestreo vienen de `sitios_muestreo_{artropodos,agua,sedimentos}.geojsonl`, convertidos con `--sin-propiedades`: las notas y nombres de los datos no se publican. En agua hay dos sitios repetidos (a 0,5 y 1 m); se dejan los 12 como vienen.

Para convertir una capa nueva (`.geojson` o `.geojsonl`, en CRS84) al formato de `js/geojs/`: `python3 scripts/geojson_a_js.py ENTRADA [--salida ARCHIVO.js] [--variable NOMBRE] [--sin-propiedades]`.

## Simbología
Definida en un solo lugar, `js/modules/simbologia.js`, que usan las capas y el panel de referencias. La leyenda parte del estilo del mapa y puede ajustarlo: en el mapa los polígonos son semitransparentes para dejar ver el mapa base, en la leyenda (fondo blanco) se usa otra opacidad para que los colores se parezcan a los que se ven en el mapa.

Cada clase se identifica por el `valor` del campo tal como viene en los datos; su `etiqueta` (en la leyenda y en el popup) puede corregirlo. En las unidades de humedal, las etiquetas llevan tildes (Bañado, Cañada, Planicie de inundación) y dicen "Humedal artificial y aguas profundas", aunque en los datos figura "artifical".

Los sitios de muestreo son `L.circleMarker` (tamaño fijo en px, `radius` en el estilo), todos con el mismo estilo (`ESTILO_PUNTO`: radio 6, relleno opaco, borde blanco de 1.5 px) y un color por tipo: artrópodos magenta `#d81b60`, agua azul marino `#283593` y sedimentos ámbar `#ff8f00`. En la leyenda, la muestra es un círculo del mismo radio. Cada tipo tiene en su clase un `enlace` a la página del PUE de su trabajo, que se muestra después de la etiqueta en la leyenda y en el popup.

El orden de las capas en `SIMBOLOGIA` es el de la leyenda, no el de dibujo.

## Orden de dibujo
De abajo hacia arriba: sectores, unidades de humedal, embalse, red hídrica, etiquetas y, encima de todo, los sitios de muestreo de sedimentos, agua y artrópodos. Lo fijan `PANELES` y `PANELES_PUNTOS` en `capas.js`: cada capa va en su propio panel de Leaflet, con z-index de 401 a 404 y, los sitios de muestreo, de 601 a 603; las etiquetas son marcadores y van en el panel de marcadores de Leaflet (600). Los popups (700) quedan arriba de todo. El orden en que `map.js` agrega las capas no influye. Dentro de sectores y unidades de humedal, las clases se dibujan en el orden en que aparecen en los datos (ver la decisión del 2026-11-23 sobre las casillas).

## Etiquetas de cursos de agua
En `etiquetas.js`, sobre la red hídrica: Arroyo Arias (fid 102), Arroyo La Choza (fid 53), Arroyo El Durazno (fid 54) y Río de la Reconquista (fid 55). El texto es `Name`. Cada etiqueta va centrada en una fracción del largo de la línea (`posicion` en `ETIQUETAS_CURSOS`), arriba de la línea y separada 3 px de ella, con una sola inclinación que se recalcula con cada zoom.

- Itálica serif (Georgia) de 12 px con halo blanco, en `map.css`.
- Color: `COLOR_ETIQUETAS` en `etiquetas.js`, que toma el de la red hídrica de `simbologia.js` (hoy `#005ce6`). Para usar otro, se reemplaza por un color escrito a mano.
- Visibles desde el zoom 10 (`ZOOM_MINIMO_ETIQUETAS`). Se ocultan junto con la casilla "Cursos de agua".
- `ETIQUETAS_CURSOS` también acepta `lado: 'abajo'` y `texto`, que ninguna etiqueta usa ahora.

## Interacciones
- Actuales: zoom, desplazamiento, minimapa sincronizado, escala, referencias, etiquetas de cursos de agua desde zoom 10, popup al hacer click en una unidad de humedal o en un sitio de muestreo, casillas en las referencias para ocultar capas, enlace "Eje 1" junto al título "Unidades de Humedal" de las referencias y enlace al eje junto a cada tipo de sitio de muestreo.
- Previstas: ver `docs/pendientes.md`.

## Captura en PNG
`python3 scripts/exportar_mapa.py [--commit REF] [--salida ARCHIVO] [--sin-zoom]` extrae el commit con `git archive`, lo sirve en localhost y lo captura con Chromium headless. Por defecto escribe `capturas/cuenca_reconquista_<sha>.png` (excluido de Jekyll y de git).

Sin `--commit`, captura `HEAD` (avisa si hay cambios sin commitear en el mapa, que no entran). Con `--commit`, cualquier commit, rama o etiqueta. Del commit se toma solo el mapa; viewport, escala y dpi son los del script con que se corre.

Chromium headless necesita crear su propio sandbox: dentro del sandbox de Claude Code falla con "No usable sandbox", así que el script se corre fuera de él (ver `CLAUDE.md`).

Unidades: en esta especificación, "px" son píxeles CSS del mapa en el navegador (en la captura, del viewport). Los píxeles del PNG se indican como "px de la imagen"; con escala 2, cada px CSS son 2 px de la imagen.

- Viewport 1000 × 625 px (16:10), escala 2: 2000 × 1250 px de la imagen, marcado a 300 dpi (169 × 106 mm).
- Abre el mapa con `?captura`: `map.js` agrega la clase `captura` a `<html>` y `map.css` oculta las casillas de las referencias. Los botones de zoom quedan en la captura, salvo con `--sin-zoom`: el script agrega al `index.html` de la copia extraída un estilo que los oculta, así que funciona con cualquier commit (también con la etiqueta del esquema viejo) sin cambiar el mapa. La salida por defecto lleva entonces el sufijo `_sin_zoom`.
- Sin casillas, las referencias miden 226 × 344 px y quedan a 70 px de la cuenca (medido en `5f9b775`).
- No depende solo del commit: Leaflet (fijado en 1.9.4) y las teselas del IGN se descargan al capturar. Dos corridas seguidas difieren en unos pocos píxeles del minimapa (diferencia máxima 2/255). Chromium no espera a que lleguen todas las teselas: si el IGN responde lento, la captura sale sin mapa base o con huecos, así que hay que revisar la imagen. Si salió incompleta, repetirla unos minutos después y no enseguida: las corridas inmediatas vuelven a salir igual mientras el IGN siga lento. El 2026-12-15, con teselas que tardaban de 10 a 40 s, `HEAD` salió completo, pero `mapa-base-2026-11-20` (que carga más rápido, sin unidades de humedal) salió sin mapa base tres veces seguidas; unos minutos después, salió completo.

### Esquema viejo: etiqueta `mapa-base-2026-11-20`
Marca `daf2282`, el último commit antes de las unidades de humedal, para volver a ese estado si hace falta (por ejemplo, para cambiar el mapa base o los cursos de agua y capturarlo sin las capas nuevas): `python3 scripts/exportar_mapa.py --commit mapa-base-2026-11-20`.

- Capas: sectores, red hídrica, embalse y etiquetas de cursos de agua; sin unidades de humedal, casillas ni sitios de muestreo.
- Controles en la ubicación de entonces: zoom arriba a la izquierda, referencias arriba a la derecha, minimapa abajo a la derecha. La escala gráfica está corrida a la derecha de los botones de zoom (`margin-left: 54px`), así que se pueden recortar hasta 100 px de la imagen desde la izquierda para sacar los botones sin cortar la escala.
- En ese commit el script usaba un viewport de 920 × 624; el script actual lo captura a 1000 × 625.

## Decisiones
Registrar acá las decisiones de diseño con fecha.

- 2026-11-20: simbología unificada en `simbologia.js`; el estilo de la leyenda se define como ajustes sobre el del mapa (`leyenda`), no como una copia.
- 2026-11-20: embalse del Dique Roggero desde OSM. Se usa el espejo de agua (relación 1859580), no la presa (relación 3812049, el muro). Se dibuja debajo de la red hídrica para que los cursos queden encima.
- 2026-11-20: etiquetas con el nombre de los arroyos Arias, La Choza y El Durazno y del Río de la Reconquista, en `etiquetas.js`. Cada una se ubica por `fid` y fracción del largo de la línea; el texto es `Name`. Una sola inclinación por etiqueta, la de la cuerda entre los extremos de la etiqueta sobre la línea, recalculada con cada zoom. Itálica serif de 12 px en el azul de la red hídrica, con halo blanco. Se ocultan por debajo del zoom 10. El Arias se etiqueta una sola vez, sobre la feature larga (fid 102); la otra feature con ese nombre (fid 118, 4 km, aislada al norte) no se etiqueta.
- 2026-11-20: captura reproducible por commit con `scripts/exportar_mapa.py`. Zoom 10 fijo; viewport 882 × 624, el más chico en proporción √2 apaisada en el que la cuenca queda a 8 px o más de los controles (referencias, minimapa, zoom, escala, créditos) y a 10 px o más del borde. Escala 2: texto y vectores nítidos, teselas del mapa base ampliadas.
- 2026-11-20: escala gráfica corrida a la derecha de los botones de zoom (`margin-left: 54px` en `map.css`), también en el mapa web, para poder recortar los botones de la captura.
- 2026-11-20: centro del mapa corrido al sureste 55 × 15 px en zoom 10 respecto del centro de la cuenca (`DESPLAZAMIENTO_CENTRO` en `map.js`), también en el mapa web: con el minimapa abajo a la derecha, la cuenca centrada se veía descentrada. El viewport de la captura pasa a 920 × 624 (ya no en proporción √2), elegidos a ojo entre variantes de desplazamiento y viewport. El minimapa arranca centrado en el mismo punto que el mapa principal.
- 2026-11-23: unidades de humedal con el estilo de `unidades_humedal.qml` (categorías por `UH_nombre`, relleno opaco, borde de 0.26 mm ≈ 1 px). Se dibujan sobre los sectores y debajo del embalse y la red hídrica. En las referencias van después de Cursos de agua, bajo el título "Unidades de Humedal", con las seis clases de `UH_nombre` (propiedad `seccion` en `simbologia.js`). El orden de las capas en `SIMBOLOGIA` es el de la leyenda; el de dibujo, `PANELES` en `capas.js` (ver "Orden de dibujo").
- 2026-11-23: popup al hacer click en una unidad de humedal: la clase en negrita (etiqueta de la leyenda, corregida, en lugar del valor crudo de `UH_nombre`) y debajo los enlaces a los datos (RI CONICET) y al informe (Zenodo). Si hay unidades superpuestas, solo la de arriba. Las demás capas tienen `interactive: false`: no reciben el click y lo dejan pasar a las unidades que estén debajo. El click sobre una unidad no llega al mapa.
- 2026-11-23: casillas en las referencias para mostrar u ocultar: cada tramo de los sectores, cada clase de unidad de humedal y, con una sola casilla, "Cursos de agua" (red hídrica, embalse Roggero y etiquetas). Sectores y unidades de humedal se arman con una subcapa `L.geoJson` por clase (`capaPorClases` en `capas.js`). Cada capa va en su propio panel de Leaflet (`PANELES` y `crearPaneles` en `capas.js`) para que al volver a mostrarla no quede arriba de las demás. Así, el orden de dibujo entre capas lo fija `PANELES`, no el orden en que `map.js` las agrega. Entre clases de una misma capa, el orden de dibujo es el de aparición en los datos (como en QGIS), no el de la leyenda, y se restablece al volver a mostrar una clase; en las unidades de humedal, Cubeta queda arriba. Si los datos alternaran clases, ese orden intercalado se perdería.
- 2026-11-23: viewport de la captura de 920 × 624 a 1000 × 625 (16:10), sin cambiar el centro del mapa. Con las casillas y la sección de unidades de humedal, las referencias se superponían con la cuenca. Medido en el navegador: el ancho mínimo para dejar 8 px entre referencias y cuenca es 959 px; 3:2 (936) no alcanza. Con 1000 × 625, la cuenca queda a 29 px de las referencias, 114 px o más de los demás controles y 49 px o más del borde.
- 2026-11-23: la captura oculta las casillas de las referencias (`?captura` en la URL). Sin casillas, las referencias miden 223 px de ancho (242 con casillas) y quedan a 48 px de la cuenca con el viewport de 1000 × 625.
- 2026-12-01: el color de las etiquetas de cursos de agua se toma del de la red hídrica en `simbologia.js` (`COLOR_ETIQUETAS` en `etiquetas.js`) en lugar de estar copiado en `map.css`. Se puede reemplazar por un color escrito a mano.
- 2026-12-01: la etiqueta de la clase "Humedal artifical y aguas profundas" se corrige a "artificial"; el valor en `simbologia.js` y en los datos queda como viene.
- 2026-12-01: la captura usa por defecto un commit fijo (`4d469d6`) en lugar de `HEAD`, para que los cambios al mapa que vienen después no entren en la captura de la página del IIIA.
- 2026-12-01: controles reubicados porque el lado derecho del mapa quedaba sobrecargado: minimapa arriba a la izquierda, zoom arriba a la derecha y referencias abajo a la derecha (encima de los créditos). La escala sigue abajo a la izquierda: sin los botones de zoom a la izquierda, ya no hace falta el `margin-left: 54px`. En su lugar queda a 10 px de los bordes, como los demás controles; con los 5 px de `leaflet.css` se veía más pegada que los botones de zoom. `DESPLAZAMIENTO_CENTRO` se mantiene porque así se ve bien, aunque ya no sirve para alejar la cuenca del minimapa. La captura no incluye este cambio (usa el commit `4d469d6`).
- 2026-12-01: en las referencias, el título de la sección dice "Unidades de Humedal - Eje 1". "Eje 1" enlaza a la página del PUE sobre el trabajo con que se hizo el inventario de unidades de humedal (https://iiia.conicet.gov.ar/pue/analisis-estructural-y-funcional-de-los-humedales-de-la-cuenca-del-rio-reconquista/). Se abre en una pestaña nueva, con `rel="noopener"`. Solo el título va en negrita; el guion y el enlace, no. `seccion` en `simbologia.js` pasa a ser `{ titulo, enlace: { texto, url } }`, con el enlace opcional. Con las casillas visibles, las referencias miden 245 px de ancho.
- 2026-12-15: sitios de muestreo de artrópodos, agua y sedimentos, cada tipo en su capa (`crearSitiosMuestreo` en `capas.js`), sin las propiedades de los datos (`--sin-propiedades` en `geojson_a_js.py`). Se dibujan encima de todo, también de las etiquetas, en paneles de z-index 601 a 603; artrópodos arriba de agua y sedimentos. Como están encima, el click en un punto lo recibe el punto y no la unidad de humedal de abajo, y `bindPopup` no lo deja llegar al mapa. Popup: "Muestreo de <tipo>" en negrita y debajo el enlace al eje (artrópodos y agua, Eje 2, cada uno a su página; sedimentos, Eje 3), en una pestaña nueva. En las referencias, después de Unidades de Humedal, la sección "Sitios de muestreo" con una casilla por tipo y, junto a cada uno, el enlace a su eje: "Artrópodos - Eje 2", "Agua - Eje 2" y "Sedimentos - Eje 3" (el enlace se define en la clase, en `simbologia.js`, y lo usan la leyenda y el popup; hacer click en él no cambia la casilla). Todos los puntos del mismo tamaño y estilo, el del punto de artrópodos; entre agua y sedimentos no se hace nada especial donde se superponen (el sitio de agua de Moreno está a 18 m de uno de sedimentos): el click lo recibe el de arriba y no pasa al de abajo. Colores elegidos para que se vean sobre el río y sobre el fondo verdoso de la cuenca media y se distingan entre sí: el cian se perdía sobre el río y el naranja se parecía al magenta; un marrón se confundía con el mapa base.
- 2026-12-15: la captura vuelve a usar `HEAD` por defecto, con `--commit` para capturar otro commit (reemplaza la decisión del 2026-12-01 sobre el commit fijo `4d469d6`). El esquema viejo, sin unidades de humedal, queda marcado con la etiqueta `mapa-base-2026-11-20` (`daf2282`) en lugar de un commit escrito en el script.
- 2026-12-15: opción `--sin-zoom` en `exportar_mapa.py` para capturar sin los botones de zoom. El estilo que los oculta se inserta en la copia extraída del commit, no en el mapa: no cambia el mapa publicado y sirve para commits anteriores a la opción.
