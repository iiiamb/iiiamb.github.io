// Simbología de las capas del mapa y del panel de referencias.
//
// Cada capa tiene:
//   tipo:    'poligono', 'linea' o 'punto' (cómo se dibuja la muestra en la leyenda).
//            Los puntos son L.circleMarker: el estilo lleva además radius (px).
//   enLeyenda: true si la capa aparece en el panel de referencias.
//   seccion: título que agrupa las clases de la capa en la leyenda (opcional):
//            { titulo, enlace }, con enlace opcional { texto, url } que se muestra
//            después del título y abre en una pestaña nueva.
//   campo:   propiedad del GeoJSON que define la clase (sin campo, una sola clase).
//   mapa:    estilo común a todas las clases, con opciones de Leaflet
//            (color, weight, opacity, fillColor, fillOpacity).
//   leyenda: lo que cambia en la muestra de la leyenda respecto del mapa.
//            En la leyenda, opacity es la opacidad de toda la muestra.
//   clases:  en el orden de la leyenda; valor (del campo), etiqueta y estilo propio.
//            enlace opcional { texto, url }: se muestra después de la etiqueta y
//            abre en una pestaña nueva (los sitios de muestreo lo usan también en el popup).
//
// El orden de las capas acá es el orden en la leyenda. El orden de dibujo en el
// mapa lo da PANELES en capas.js.
//
// Estilo en el mapa:     { ...mapa, ...clase.estilo }
// Estilo en la leyenda:  { ...mapa, ...clase.estilo, ...leyenda }

// Común a los sitios de muestreo; cada tipo agrega su fillColor.
const ESTILO_PUNTO = { radius: 6, color: '#ffffff', weight: 1.5, opacity: 1, fillOpacity: 1 };

export const SIMBOLOGIA = {
  sectores: {
    tipo: 'poligono',
    enLeyenda: true,
    campo: 'Tramo',
    mapa: { color: '#607d8b', weight: 1, opacity: 1, fillOpacity: 0.6 },
    leyenda: { opacity: 0.7 },
    clases: [
      { valor: 'Cuenca Alta',  etiqueta: 'Cuenca Alta',  estilo: { fillColor: '#b3e5fc' } },
      { valor: 'Cuenca Media', etiqueta: 'Cuenca Media', estilo: { fillColor: '#b2dfdb' } },
      { valor: 'Cuenca Baja',  etiqueta: 'Cuenca Baja',  estilo: { fillColor: '#d1c4e9' } },
    ],
  },
  embalseRoggero: {
    tipo: 'poligono',
    enLeyenda: false,
    mapa: { color: '#005ce6', weight: 0.5, opacity: 0.9, fillColor: '#005ce6', fillOpacity: 0.2 },
    leyenda: { },
    clases: [
      { etiqueta: 'Embalse Dique Roggero' },
    ],
  },
  redHidrica: {
    tipo: 'linea',
    enLeyenda: true,
    mapa: { color: '#005ce6', weight: 0.5, opacity: 0.9 },
    leyenda: { opacity: 1 },
    clases: [
      { etiqueta: 'Cursos de agua' },
    ],
  },
  // Estilo de unidades_humedal.qml (QGIS): borde de 0.26 mm ≈ 1 px, relleno opaco.
  // Los valores van como vienen en los datos (sin tildes y con "artifical");
  // las etiquetas, corregidas.
  unidadesHumedal: {
    tipo: 'poligono',
    enLeyenda: true,
    seccion: {
      titulo: 'Unidades de Humedal',
      // Página del PUE sobre el trabajo con que se hizo el inventario de unidades de humedal.
      enlace: {
        texto: 'Eje 1',
        url: 'https://iiia.conicet.gov.ar/pue/analisis-estructural-y-funcional-de-los-humedales-de-la-cuenca-del-rio-reconquista/',
      },
    },
    campo: 'UH_nombre',
    mapa: { weight: 1, opacity: 1, fillOpacity: 1 },
    leyenda: { },
    clases: [
      { valor: 'Banado',                              etiqueta: 'Bañado',                              estilo: { color: '#fff299', fillColor: '#fff299' } },
      { valor: 'Canada',                              etiqueta: 'Cañada',                              estilo: { color: '#a0e188', fillColor: '#a0e188' } },
      { valor: 'Canal activo',                        etiqueta: 'Canal activo',                        estilo: { color: '#232323', fillColor: '#000000' } },
      { valor: 'Cubeta',                              etiqueta: 'Cubeta',                              estilo: { color: '#010adc', fillColor: '#010adc' } },
      { valor: 'Humedal artifical y aguas profundas', etiqueta: 'Humedal artificial y aguas profundas', estilo: { color: '#49b1ff', fillColor: '#49b1ff' } },
      { valor: 'Planicie de inundacion',              etiqueta: 'Planicie de inundación',              estilo: { color: '#b690fd', fillColor: '#c889fa' } },
    ],
  },
  // Sitios de muestreo: círculos del mismo tamaño y borde blanco (ESTILO_PUNTO),
  // un color por tipo. El enlace va a la página del PUE del trabajo de cada tipo
  // (en la leyenda y en el popup).
  muestreoArtropodos: {
    tipo: 'punto',
    enLeyenda: true,
    seccion: { titulo: 'Sitios de muestreo' },
    mapa: { ...ESTILO_PUNTO, fillColor: '#d81b60' },
    leyenda: { },
    clases: [
      { etiqueta: 'Artrópodos', enlace: { texto: 'Eje 2', url: 'https://iiia.conicet.gov.ar/pue/productos-de-transformacion-de-ivermectina/' } },
    ],
  },
  muestreoAgua: {
    tipo: 'punto',
    enLeyenda: true,
    mapa: { ...ESTILO_PUNTO, fillColor: '#283593' },
    leyenda: { },
    clases: [
      { etiqueta: 'Agua', enlace: { texto: 'Eje 2', url: 'https://iiia.conicet.gov.ar/pue/caracterizacion_integral_de_la_calidad_del_agua/' } },
    ],
  },
  muestreoSedimentos: {
    tipo: 'punto',
    enLeyenda: true,
    mapa: { ...ESTILO_PUNTO, fillColor: '#ff8f00' },
    leyenda: { },
    clases: [
      { etiqueta: 'Sedimentos', enlace: { texto: 'Eje 3', url: 'https://iiia.conicet.gov.ar/pue/los-contaminantes-terminan-en-los-sedimentos-y-que-hacemos/' } },
    ],
  },
};

function buscarClase(capa, feature) {
  if (!capa.campo) return capa.clases[0];
  return capa.clases.find(clase => clase.valor === feature.properties[capa.campo]);
}

// Estilo de una feature en el mapa (función style de L.geoJson).
export function estiloMapa(nombreCapa, feature) {
  const capa = SIMBOLOGIA[nombreCapa];
  return { ...capa.mapa, ...buscarClase(capa, feature)?.estilo };
}

// Etiqueta de la clase de una feature (la de la leyenda); si no hay clase, el valor del campo.
export function etiquetaClase(nombreCapa, feature) {
  const capa = SIMBOLOGIA[nombreCapa];
  return buscarClase(capa, feature)?.etiqueta ?? feature.properties[capa.campo];
}

// Entradas del panel de referencias, en orden de capas y de clases.
// Solo las capas con enLeyenda: true. Si la capa tiene seccion, una entrada
// de tipo 'seccion' va antes de sus clases.
export function entradasLeyenda() {
  return Object.entries(SIMBOLOGIA)
    .filter(([, capa]) => capa.enLeyenda)
    .flatMap(([nombreCapa, capa]) => [
      ...(capa.seccion ? [{ tipo: 'seccion', etiqueta: capa.seccion.titulo, enlace: capa.seccion.enlace }] : []),
      ...capa.clases.map(clase => ({
        tipo: capa.tipo,
        nombreCapa,
        valor: clase.valor,
        etiqueta: clase.etiqueta,
        enlace: clase.enlace,
        // Los estilos de la leyenda sobreescriben a los del mapa.
        estilo: { ...capa.mapa, ...clase.estilo, ...capa.leyenda },
      })),
    ]);
}
