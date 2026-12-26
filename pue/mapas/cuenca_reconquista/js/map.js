import * as L from 'leaflet';
import { crearPaneles, crearSectores, crearUnidadesHumedal, crearEmbalseRoggero, crearRedHidrica, crearSitiosMuestreo } from 'modulos/capas.js';
import { crearReferencias } from 'modulos/referencias.js'
import { crearEtiquetasCursos } from 'modulos/etiquetas.js';
import { minimap } from "modulos/minimap.js";
import { crearDesplegable } from 'modulos/desplegable.js';

function init () {

  // Modo captura (?captura en la URL, lo usa scripts/exportar_mapa.py):
  // las referencias se muestran sin casillas (ver map.css).
  if (new URLSearchParams(location.search).has('captura')) {
    document.documentElement.classList.add('captura');
  }

  // En pantallas angostas (celular) el minimapa y las referencias arrancan plegados.
  const pantallaAngosta = window.matchMedia('(max-width: 600px)').matches;

  const URL_ARGENMAP_GRIS = 'https://wms.ign.gob.ar/geoserver/gwc/service/tms/1.0.0/mapabase_gris@EPSG%3A3857@png/{z}/{x}/{-y}.png'
  // Capa argenmap gris
  const argenmapGris = L.tileLayer(
    URL_ARGENMAP_GRIS,
    {
      minZoom: 5, // Las capas que van al mapa principal tienen zoom minimo
      maxZoom: 20
    }
  );

  // Cuenca (sectores)
  const cuenca = crearSectores();
  const centroideBbox = cuenca.capa.getBounds().getCenter();

  // Centro del mapa: el de la cuenca corrido al sureste (px en ZOOM_INICIAL),
  // así la cuenca queda corrida hacia arriba a la izquierda. Elegido a ojo.
  const ZOOM_INICIAL = 10;
  const DESPLAZAMIENTO_CENTRO = L.point(55, 15);
  const centroMapa = L.CRS.EPSG3857.pointToLatLng(
    L.CRS.EPSG3857.latLngToPoint(centroideBbox, ZOOM_INICIAL).add(DESPLAZAMIENTO_CENTRO),
    ZOOM_INICIAL
  );

  // Mapa principal
  const map = L.map(
    'map',
    {
      attributionControl: false,
      center: centroMapa,
      zoom: ZOOM_INICIAL,
      // Los botones de zoom se agregan abajo, arriba a la derecha.
      zoomControl: false,
      layers: [argenmapGris]
    }
  );

  // Ubicación de los controles: minimapa arriba a la izquierda, zoom arriba a
  // la derecha, escala abajo a la izquierda, referencias y créditos abajo a la
  // derecha.

  // Botones de zoom
  L.control.zoom({ position: 'topright' }).addTo(map);

  // Scalebar
  const scalebar = L.control.scale(
    {
      position: 'bottomleft',
      imperial: false
    }
  );
  scalebar.addTo(map);


  //=====
  // Créditos
  //=====

  // Crear el control
  const attrCtrl = L.control.attribution(
    {
      prefix: null,
      position: 'bottomright',
    }
  );

  // Agregarlo al mapa
  attrCtrl.addTo(map);

  // Construir hiperlink anchors
  const iiiaAttr = '<a href="https://iiia.conicet.gov.ar/" title="IIIA | Instituto de Investigación e Ingeniería Ambiental" target="_blank">IIIA</a>';
  const osmAttr = '<a href="https://www.openstreetmap.org" title="OpenStreetMap" target="_blank">OpenStreetMap</a>';
  const argenmapAttr = '<a href="https://www.ign.gob.ar/AreaServicios/Argenmap/Introduccion" title="Introducción | Instituto Geográfico Nacional" target="_blank">Argenmap</a>';
  const leafletAttr = '<a href="https://leafletjs.com/" title="Leaflet - a JavaScript library for interactive maps" target="_blank">Leaflet</a>';
  // Construir el contenido html
  const attrContents = [iiiaAttr, argenmapAttr, leafletAttr, osmAttr].join(' + ');
  // Asignar contenido al elemento del control
  attrCtrl.getContainer().innerHTML = attrContents;


  //=====
  // Control minimapa
  //=====

  const mmCtrl = L.control({position: 'topleft'});

  // onAdd(): Crear y devolver el elemento DOM del panel
  mmCtrl.onAdd = function (map) {
    const { panel, contenido } = crearDesplegable({
      clase: 'mm_panel',
      titulo: 'Ubicación',
      hacia: 'abajo',
      abierto: !pantallaAngosta,
      // Plegado, el minimapa mide 0 px: al abrirlo hay que recalcular su tamaño y vista.
      alAbrir: () => {
        mm.invalidateSize();
        mm.setView(map.getBounds().getCenter(), map.getZoom() - 5);
      },
    });
    // crear el contenedor para el minimapa
    const container = L.DomUtil.create('div', 'mm_container', contenido);
    container.id = "minimap";

    return panel;
  };
  // Agregar al mapa principal
  mmCtrl.addTo(map);

  // Crear el minimap dentro del elemento div con id minimap del control
  const mm = minimap(
    'minimap',
    centroMapa,
    map.getZoom() - 5
  );

  // Crear la capa recuadro dentro del minimapa
  const recuadro = L.rectangle(
    map.getBounds(),
    {
      color: "#ff7800",
      weight: 1,
      interactive:false
    }
  );
  recuadro.addTo(mm);

  //  Dragend (actualizar el minimapa en base a los nuevos bounds del mapa)
  map.on('zoomend moveend', function (event) {
    mm.setView(map.getBounds().getCenter(), map.getZoom() - 5 );
    recuadro.setBounds(map.getBounds());
  });

  // Paneles que fijan el orden de dibujo de las capas.
  crearPaneles(map);

  // Capas vectoriales. Cada una va en su panel, así que el orden de dibujo lo da
  // PANELES en capas.js y no el orden en que se agregan acá.

  // Agregar capa de sectores al mapa principal
  cuenca.capa.addTo(map);

  // Agregar unidades de humedal.
  const unidadesHumedal = crearUnidadesHumedal();
  unidadesHumedal.capa.addTo(map);

  // Agregar embalse del Dique Roggero.
  const embalseRoggero = crearEmbalseRoggero();
  embalseRoggero.capa.addTo(map);

  // Agregar red hídrica.
  const redHidrica = crearRedHidrica();
  redHidrica.capa.addTo(map);

  // Agregar etiquetas de cursos de agua (se muestran según el zoom).
  const etiquetasCursos = crearEtiquetasCursos(map);

  // Agregar sitios de muestreo (paneles encima de todo, ver PANELES_PUNTOS).
  const muestreoArtropodos = crearSitiosMuestreo('muestreoArtropodos');
  const muestreoAgua = crearSitiosMuestreo('muestreoAgua');
  const muestreoSedimentos = crearSitiosMuestreo('muestreoSedimentos');
  [muestreoArtropodos, muestreoAgua, muestreoSedimentos].forEach(sitios => sitios.capa.addTo(map));

  // Casilla de una capa de una sola clase: la agrega o la quita del mapa.
  const mostrarCapa = capa => (valor, visible) => visible ? capa.addTo(map) : capa.remove();

  // Agregar referencias, con lo que hace cada casilla al tildarla o destildarla.
  const referencias = crearReferencias({
    sectores: cuenca.mostrarClase,
    unidadesHumedal: unidadesHumedal.mostrarClase,
    // Cursos de agua: red hídrica, embalse y etiquetas, juntos.
    redHidrica: (valor, visible) => {
      [redHidrica.capa, embalseRoggero.capa].forEach(capa => visible ? capa.addTo(map) : capa.remove());
      etiquetasCursos.mostrar(visible);
    },
    muestreoArtropodos: mostrarCapa(muestreoArtropodos.capa),
    muestreoAgua: mostrarCapa(muestreoAgua.capa),
    muestreoSedimentos: mostrarCapa(muestreoSedimentos.capa),
  }, !pantallaAngosta);
  referencias.addTo(map);
};

init();
