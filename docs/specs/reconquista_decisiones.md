# Decisiones: mapa de la cuenca del Río Reconquista

Por qué el mapa es como es. Cómo es hoy: `reconquista.md`.

- Una entrada por decisión, en orden cronológico; las nuevas van al final.
- Título: fecha y tema, `## AAAA-MM-DD · Tema`. Así se nombran desde otras entradas.
- Las entradas no se reescriben: los números y nombres son los de esa fecha.
- Cuando una decisión nueva cambia una anterior, al final de la anterior se agrega:
  - "Reemplazada por «fecha · tema»", si deja de valer entera;
  - "Modificada por «fecha · tema»: qué cambió", si algo de lo que dice ya no es cierto.

  Lo que solo amplía una decisión anterior (por ejemplo, una casilla más en las referencias) no se marca.

## 2026-11-20 · Simbología unificada
Simbología unificada en `simbologia.js`; el estilo de la leyenda se define como ajustes sobre el del mapa (`leyenda`), no como una copia.

## 2026-11-20 · Embalse del Dique Roggero
Embalse del Dique Roggero desde OSM. Se usa el espejo de agua (relación 1859580), no la presa (relación 3812049, el muro). Se dibuja debajo de la red hídrica para que los cursos queden encima.

## 2026-11-20 · Etiquetas de cursos de agua
Etiquetas con el nombre de los arroyos Arias, La Choza y El Durazno y del Río de la Reconquista, en `etiquetas.js`. Cada una se ubica por `fid` y fracción del largo de la línea; el texto es `Name`. Una sola inclinación por etiqueta, la de la cuerda entre los extremos de la etiqueta sobre la línea, recalculada con cada zoom. Itálica serif de 12 px en el azul de la red hídrica, con halo blanco. Se ocultan por debajo del zoom 10. El Arias se etiqueta una sola vez, sobre la feature larga (fid 102); la otra feature con ese nombre (fid 118, 4 km, aislada al norte) no se etiqueta.

Modificada por «2026-12-01 · Color de las etiquetas»: el color ya no está copiado en `map.css`.

## 2026-11-20 · Captura reproducible por commit
Captura reproducible por commit con `scripts/exportar_mapa.py`. Zoom 10 fijo; viewport 882 × 624, el más chico en proporción √2 apaisada en el que la cuenca queda a 8 px o más de los controles (referencias, minimapa, zoom, escala, créditos) y a 10 px o más del borde. Escala 2: texto y vectores nítidos, teselas del mapa base ampliadas.

Modificada por «2026-11-20 · Centro del mapa corrido» y «2026-11-23 · Viewport de la captura en 16:10»: el viewport pasó a 920 × 624 y después a 1000 × 625.

## 2026-11-20 · Escala corrida a la derecha del zoom
Escala gráfica corrida a la derecha de los botones de zoom (`margin-left: 54px` en `map.css`), también en el mapa web, para poder recortar los botones de la captura.

Reemplazada por «2026-12-01 · Controles reubicados».

## 2026-11-20 · Centro del mapa corrido
Centro del mapa corrido al sureste 55 × 15 px en zoom 10 respecto del centro de la cuenca (`DESPLAZAMIENTO_CENTRO` en `map.js`), también en el mapa web: con el minimapa abajo a la derecha, la cuenca centrada se veía descentrada. El viewport de la captura pasa a 920 × 624 (ya no en proporción √2), elegidos a ojo entre variantes de desplazamiento y viewport. El minimapa arranca centrado en el mismo punto que el mapa principal.

Modificada por «2026-11-23 · Viewport de la captura en 16:10» (viewport de 1000 × 625) y por «2026-12-01 · Controles reubicados» (el minimapa ya no está abajo a la derecha; el desplazamiento se mantiene porque se ve bien).

## 2026-11-23 · Unidades de humedal
Unidades de humedal con el estilo de `unidades_humedal.qml` (categorías por `UH_nombre`, relleno opaco, borde de 0.26 mm ≈ 1 px). Se dibujan sobre los sectores y debajo del embalse y la red hídrica. En las referencias van después de Cursos de agua, bajo el título "Unidades de Humedal", con las seis clases de `UH_nombre` (propiedad `seccion` en `simbologia.js`). El orden de las capas en `SIMBOLOGIA` es el de la leyenda; el de dibujo, `PANELES` en `capas.js` (ver "Orden de dibujo").

Modificada por «2026-12-01 · Enlace Eje 1 en Unidades de Humedal»: el título lleva el enlace y `seccion` pasa a ser un objeto.

## 2026-11-23 · Popup de las unidades de humedal
Popup al hacer click en una unidad de humedal: la clase en negrita (etiqueta de la leyenda, corregida, en lugar del valor crudo de `UH_nombre`) y debajo los enlaces a los datos (RI CONICET) y al informe (Zenodo). Si hay unidades superpuestas, solo la de arriba. Las demás capas tienen `interactive: false`: no reciben el click y lo dejan pasar a las unidades que estén debajo. El click sobre una unidad no llega al mapa.

Modificada por «2026-12-15 · Sitios de muestreo»: los sitios de muestreo sí reciben el click.

## 2026-11-23 · Casillas en las referencias
Casillas en las referencias para mostrar u ocultar: cada tramo de los sectores, cada clase de unidad de humedal y, con una sola casilla, "Cursos de agua" (red hídrica, embalse Roggero y etiquetas). Sectores y unidades de humedal se arman con una subcapa `L.geoJson` por clase (`capaPorClases` en `capas.js`). Cada capa va en su propio panel de Leaflet (`PANELES` y `crearPaneles` en `capas.js`) para que al volver a mostrarla no quede arriba de las demás. Así, el orden de dibujo entre capas lo fija `PANELES`, no el orden en que `map.js` las agrega. Entre clases de una misma capa, el orden de dibujo es el de aparición en los datos (como en QGIS), no el de la leyenda, y se restablece al volver a mostrar una clase; en las unidades de humedal, Cubeta queda arriba. Si los datos alternaran clases, ese orden intercalado se perdería.

## 2026-11-23 · Viewport de la captura en 16:10
Viewport de la captura de 920 × 624 a 1000 × 625 (16:10), sin cambiar el centro del mapa. Con las casillas y la sección de unidades de humedal, las referencias se superponían con la cuenca. Medido en el navegador: el ancho mínimo para dejar 8 px entre referencias y cuenca es 959 px; 3:2 (936) no alcanza. Con 1000 × 625, la cuenca queda a 29 px de las referencias, 114 px o más de los demás controles y 49 px o más del borde.

## 2026-11-23 · Captura sin casillas
La captura oculta las casillas de las referencias (`?captura` en la URL). Sin casillas, las referencias miden 223 px de ancho (242 con casillas) y quedan a 48 px de la cuenca con el viewport de 1000 × 625.

## 2026-12-01 · Color de las etiquetas
El color de las etiquetas de cursos de agua se toma del de la red hídrica en `simbologia.js` (`COLOR_ETIQUETAS` en `etiquetas.js`) en lugar de estar copiado en `map.css`. Se puede reemplazar por un color escrito a mano.

## 2026-12-01 · "artificial" en la leyenda
La etiqueta de la clase "Humedal artifical y aguas profundas" se corrige a "artificial"; el valor en `simbologia.js` y en los datos queda como viene.

## 2026-12-01 · Captura de un commit fijo
La captura usa por defecto un commit fijo (`4d469d6`) en lugar de `HEAD`, para que los cambios al mapa que vienen después no entren en la captura de la página del IIIA.

Reemplazada por «2026-12-15 · Captura de HEAD y etiqueta del esquema viejo».

## 2026-12-01 · Controles reubicados
Controles reubicados porque el lado derecho del mapa quedaba sobrecargado: minimapa arriba a la izquierda, zoom arriba a la derecha y referencias abajo a la derecha (encima de los créditos). La escala sigue abajo a la izquierda: sin los botones de zoom a la izquierda, ya no hace falta el `margin-left: 54px`. En su lugar queda a 10 px de los bordes, como los demás controles; con los 5 px de `leaflet.css` se veía más pegada que los botones de zoom. `DESPLAZAMIENTO_CENTRO` se mantiene porque así se ve bien, aunque ya no sirve para alejar la cuenca del minimapa. La captura no incluye este cambio (usa el commit `4d469d6`).

Modificada por «2026-12-15 · Captura de HEAD y etiqueta del esquema viejo»: la captura ya incluye este cambio.

## 2026-12-01 · Enlace Eje 1 en Unidades de Humedal
En las referencias, el título de la sección dice "Unidades de Humedal - Eje 1". "Eje 1" enlaza a la página del PUE sobre el trabajo con que se hizo el inventario de unidades de humedal (https://iiia.conicet.gov.ar/pue/analisis-estructural-y-funcional-de-los-humedales-de-la-cuenca-del-rio-reconquista/). Se abre en una pestaña nueva, con `rel="noopener"`. Solo el título va en negrita; el guion y el enlace, no. `seccion` en `simbologia.js` pasa a ser `{ titulo, enlace: { texto, url } }`, con el enlace opcional. Con las casillas visibles, las referencias miden 245 px de ancho.

## 2026-12-15 · Sitios de muestreo
Sitios de muestreo de artrópodos, agua y sedimentos, cada tipo en su capa (`crearSitiosMuestreo` en `capas.js`), sin las propiedades de los datos (`--sin-propiedades` en `geojson_a_js.py`). Se dibujan encima de todo, también de las etiquetas, en paneles de z-index 601 a 603; artrópodos arriba de agua y sedimentos. Como están encima, el click en un punto lo recibe el punto y no la unidad de humedal de abajo, y `bindPopup` no lo deja llegar al mapa. Popup: "Muestreo de <tipo>" en negrita y debajo el enlace al eje (artrópodos y agua, Eje 2, cada uno a su página; sedimentos, Eje 3), en una pestaña nueva. En las referencias, después de Unidades de Humedal, la sección "Sitios de muestreo" con una casilla por tipo y, junto a cada uno, el enlace a su eje: "Artrópodos - Eje 2", "Agua - Eje 2" y "Sedimentos - Eje 3" (el enlace se define en la clase, en `simbologia.js`, y lo usan la leyenda y el popup; hacer click en él no cambia la casilla). Todos los puntos del mismo tamaño y estilo, el del punto de artrópodos; entre agua y sedimentos no se hace nada especial donde se superponen (el sitio de agua de Moreno está a 18 m de uno de sedimentos): el click lo recibe el de arriba y no pasa al de abajo. Colores elegidos para que se vean sobre el río y sobre el fondo verdoso de la cuenca media y se distingan entre sí: el cian se perdía sobre el río y el naranja se parecía al magenta; un marrón se confundía con el mapa base.

## 2026-12-15 · Captura de HEAD y etiqueta del esquema viejo
La captura vuelve a usar `HEAD` por defecto, con `--commit` para capturar otro commit. El esquema viejo, sin unidades de humedal, queda marcado con la etiqueta `mapa-base-2026-11-20` (`daf2282`) en lugar de un commit escrito en el script.

## 2026-12-15 · Captura sin botones de zoom
Opción `--sin-zoom` en `exportar_mapa.py` para capturar sin los botones de zoom. El estilo que los oculta se inserta en la copia extraída del commit, no en el mapa: no cambia el mapa publicado y sirve para commits anteriores a la opción.

## 2026-12-26 · Minimapa y referencias plegables
Minimapa y referencias se pueden plegar, en escritorio y en el celular: en el celular los dos paneles tapaban casi toda la pantalla. Cada uno tiene una barra delgada con título ("Ubicación" para el minimapa, "Referencias") y una flecha tipo ">" que apunta hacia donde se moverá el contenido al hacer click; la barra reemplaza al título "Referencias" que estaba dentro del panel. La barra queda del lado del borde del mapa y el contenido se abre hacia el centro: el minimapa, arriba a la izquierda, se despliega hacia abajo; las referencias, abajo a la derecha, hacia arriba. Desplegados, el minimapa muestra la flecha hacia arriba y las referencias hacia abajo. En pantallas de hasta 600 px de ancho arrancan plegados; en las demás, desplegados. En la captura salen desplegados y sin flecha. Con la barra, el minimapa pasa de 250 a 264 px de alto y las referencias, de 344 a 335.

Modificada por «2026-12-26 · Flechas en la captura»: la captura muestra las flechas.

## 2026-12-26 · Alto del mapa en el celular
`<html>` pasa de `width: 100vw; height: 100vh` a `width: 100%; height: 100%`. En los navegadores de celular, `100vh` es el alto de la pantalla sin la barra de direcciones: mientras la barra se ve, la página era más alta que lo visible y quedaban fuera la barra de las referencias, la escala y los créditos. `100vw` incluye el ancho de la barra de desplazamiento.

## 2026-12-26 · Flechas en la captura
La captura muestra las barras de los paneles con sus flechas, igual que el mapa web; solo oculta las casillas de las referencias. Los botones de zoom también quedan.
