import * as L from 'leaflet';
import { sectoresGeojson } from "geojs/sectores.js";
import { redHidricaGeojson } from "geojs/red_hidrica.js";
import { embalseRoggeroGeojson } from "geojs/embalse_roggero.js";
import { unidadesHumedalGeojson } from "geojs/unidades_humedal.js";
import { muestreoArtropodosGeojson } from "geojs/muestreo_artropodos.js";
import { muestreoAguaGeojson } from "geojs/muestreo_agua.js";
import { muestreoSedimentosGeojson } from "geojs/muestreo_sedimentos.js";
import { SIMBOLOGIA, estiloMapa, etiquetaClase } from "modulos/simbologia.js";

// Orden de dibujo, de abajo hacia arriba. Cada capa va en su propio panel de
// Leaflet, así el orden se mantiene aunque se oculte y se vuelva a mostrar una
// capa desde las referencias (sin paneles, la que se vuelve a agregar queda arriba).
const PANELES = ['sectores', 'unidadesHumedal', 'embalseRoggero', 'redHidrica'];
// Sitios de muestreo, encima de todo, también de las etiquetas. Artrópodos
// arriba de los demás puntos.
const PANELES_PUNTOS = ['muestreoSedimentos', 'muestreoAgua', 'muestreoArtropodos'];

export function crearPaneles(map) {
  // 400 es el panel de capas vectoriales por defecto; 600, el de marcadores
  // (etiquetas); 650 y 700, los de tooltips y popups, que quedan arriba de los puntos.
  PANELES.forEach((nombre, i) => {
    map.createPane(nombre).style.zIndex = 401 + i;
  });
  PANELES_PUNTOS.forEach((nombre, i) => {
    map.createPane(nombre).style.zIndex = 601 + i;
  });
}

// Una capa L.geoJson por cada clase de la simbología, agrupadas en `capa`.
// mostrarClase(valor, visible) agrega o quita del mapa la capa de una clase.
function capaPorClases(geojson, nombreCapa, opciones) {
  const { campo, clases } = SIMBOLOGIA[nombreCapa];

  const valores = new Set(clases.map(clase => clase.valor));
  const sinClase = geojson.features.filter(f => !valores.has(f.properties[campo]));
  if (sinClase.length > 0) {
    console.error(
      `${nombreCapa}: ${sinClase.length} features con ${campo} fuera de las clases de simbologia.js; no se dibujan.`,
      [...new Set(sinClase.map(f => f.properties[campo]))]
    );
  }

  // Orden de dibujo entre clases: el de aparición en los datos (como en QGIS,
  // que dibuja en el orden de las features), no el de la leyenda. Las clases
  // sin features van al final.
  const valoresEnDatos = [...new Set(geojson.features.map(f => f.properties[campo]))];
  const ordenDibujo = [
    ...valoresEnDatos.filter(valor => valores.has(valor)),
    ...[...valores].filter(valor => !valoresEnDatos.includes(valor)),
  ];

  // Las subcapas se crean en el orden de dibujo: el featureGroup las agrega al
  // mapa en el orden en que se crearon, no en el del arreglo que recibe.
  const capasPorValor = new Map(ordenDibujo.map(valor => [
    valor,
    L.geoJson(geojson, {
      ...opciones,
      pane: nombreCapa,
      filter: feature => feature.properties[campo] === valor,
      style: feature => estiloMapa(nombreCapa, feature),
    }),
  ]));
  const capa = L.featureGroup([...capasPorValor.values()]);

  function mostrarClase(valor, visible) {
    const capaClase = capasPorValor.get(valor);
    if (visible) {
      // Se agrega arriba de todo: las clases que van encima se vuelven a subir.
      capa.addLayer(capaClase);
      ordenDibujo.slice(ordenDibujo.indexOf(valor) + 1)
        .map(v => capasPorValor.get(v))
        .filter(capaEncima => capa.hasLayer(capaEncima))
        .forEach(capaEncima => capaEncima.bringToFront());
    } else {
      capa.removeLayer(capaClase);
    }
  }

  return { capa, mostrarClase };
}

export function crearSectores () {
  const sectores = {
    "nombre": "sectores"
  }

  // Capa, con una subcapa por tramo para ocultarlos por separado.
  const { capa, mostrarClase } = capaPorClases(
    sectoresGeojson,
    'sectores',
    {
      // Sin eventos: el click pasa a las unidades de humedal que estén debajo.
      interactive: false
    }
  );
  sectores.capa = capa;
  sectores.mostrarClase = mostrarClase;

  return sectores;
};


export function crearRedHidrica () {

  const redHidrica = {
    "nombre": "red_hidrica"
  }

  // Capa
  redHidrica.capa = L.geoJson(
    redHidricaGeojson,
    {
      style: feature => estiloMapa('redHidrica', feature),
      pane: 'redHidrica',
      // Sin eventos: el click pasa a las unidades de humedal que estén debajo.
      interactive: false
    }
  );

  return redHidrica;
};


export function crearEmbalseRoggero () {

  const embalseRoggero = {
    "nombre": "embalse_roggero"
  }

  // Capa
  embalseRoggero.capa = L.geoJson(
    embalseRoggeroGeojson,
    {
      style: feature => estiloMapa('embalseRoggero', feature),
      pane: 'embalseRoggero',
      // Sin eventos: el click pasa a las unidades de humedal que estén debajo.
      interactive: false
    }
  );

  return embalseRoggero;
};


export function crearUnidadesHumedal () {

  const unidadesHumedal = {
    "nombre": "unidades_humedal"
  }

  // Capa, con una subcapa por clase de humedal para ocultarlas por separado.
  const { capa, mostrarClase } = capaPorClases(unidadesHumedalGeojson, 'unidadesHumedal', {});
  unidadesHumedal.capa = capa;
  unidadesHumedal.mostrarClase = mostrarClase;

  // Popup en el punto del click, con la unidad más alta bajo el puntero.
  // bindPopup detiene la propagación del click hacia el mapa.
  unidadesHumedal.capa.bindPopup(capa => popupUnidadHumedal(capa.feature));

  return unidadesHumedal;
};


const URL_DATOS_UNIDADES_HUMEDAL = 'https://ri.conicet.gov.ar/items/eddf35a8-5018-4943-92a2-b197dba0eebd';
const URL_INFORME_UNIDADES_HUMEDAL = 'https://zenodo.org/records/23666516';

function popupUnidadHumedal(feature) {
  const div = L.DomUtil.create('div', 'popup_humedal');
  div.innerHTML = `
    <strong><span></span></strong><br>
    <a href="${URL_DATOS_UNIDADES_HUMEDAL}" target="_blank" rel="noopener">Datos</a> -
    <a href="${URL_INFORME_UNIDADES_HUMEDAL}" target="_blank" rel="noopener">Informe</a>`;
  // textContent: el nombre viene de los datos, no se interpreta como HTML.
  div.querySelector('span').textContent = etiquetaClase('unidadesHumedal', feature);
  return div;
}


// Sitios de muestreo: datos y título del popup de cada tipo. Las claves son
// las de SIMBOLOGIA y PANELES_PUNTOS; el enlace al eje, el de la clase en SIMBOLOGIA.
const SITIOS_MUESTREO = {
  muestreoArtropodos: { geojson: muestreoArtropodosGeojson, titulo: 'Muestreo de artrópodos' },
  muestreoAgua:       { geojson: muestreoAguaGeojson,       titulo: 'Muestreo de agua' },
  muestreoSedimentos: { geojson: muestreoSedimentosGeojson, titulo: 'Muestreo de sedimentos' },
};

// nombreCapa: una de las claves de SITIOS_MUESTREO.
export function crearSitiosMuestreo (nombreCapa) {
  const { geojson, titulo } = SITIOS_MUESTREO[nombreCapa];
  const { enlace } = SIMBOLOGIA[nombreCapa].clases[0];

  const sitios = {
    "nombre": nombreCapa
  }

  // Un círculo de tamaño fijo en px por punto, en el panel de su tipo.
  sitios.capa = L.geoJson(geojson, {
    pointToLayer: (feature, latlng) => L.circleMarker(latlng, {
      ...estiloMapa(nombreCapa, feature),
      pane: nombreCapa,
    }),
  });

  // El punto está en un panel encima de las demás capas, así que el click lo
  // recibe él y no la unidad de humedal ni el punto de abajo; bindPopup además
  // detiene la propagación hacia el mapa. Popup igual para todos los puntos del tipo.
  sitios.capa.bindPopup(`
    <strong>${titulo}</strong><br>
    <a href="${enlace.url}" target="_blank" rel="noopener">${enlace.texto}</a>`);

  return sitios;
};
