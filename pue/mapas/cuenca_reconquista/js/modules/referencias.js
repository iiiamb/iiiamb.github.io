import * as L from 'leaflet';
import { entradasLeyenda } from 'modulos/simbologia.js';
import { crearDesplegable } from 'modulos/desplegable.js';

// mostrar: por cada capa de la leyenda (nombre en SIMBOLOGIA), una función
// (valor, visible) que muestra u oculta la clase con ese valor.
// abierto: si el panel arranca desplegado.
export function crearReferencias(mostrar, abierto) {
  // Abajo a la derecha, sobre los créditos (en las esquinas de abajo, Leaflet
  // apila cada control nuevo encima de los anteriores).
  const panelReferencias = L.control({ position: 'bottomright' });

  panelReferencias.onAdd = function () {
    const { panel, contenido: div } = crearDesplegable({
      clase: 'legend',
      titulo: 'Referencias',
      hacia: 'arriba',
      abierto,
    });

    // Enlace opcional después del título de una sección o de la etiqueta de una
    // clase, en una pestaña nueva. rel="noopener": la página abierta no puede
    // acceder a esta (window.opener).
    const enlaceHtml = (enlace, clase) => enlace
      ? `<span class="${clase}"> - <a href="${enlace.url}" target="_blank" rel="noopener">${enlace.texto}</a></span>`
      : '';

    entradasLeyenda().forEach(({ tipo, nombreCapa, valor, etiqueta, estilo, enlace }) => {
      if (tipo === 'seccion') {
        div.innerHTML += `<h5 class="ref_seccion">${etiqueta}${enlaceHtml(enlace, 'ref_seccion_enlace')}</h5>`;
        return;
      }

      let muestra;
      if (tipo === 'poligono') {
        muestra = `<i class="ref_muestra" style="opacity: ${estilo.opacity}; background: ${estilo.fillColor}; border: ${estilo.weight}px solid ${estilo.color};"></i>`;
      } else if (tipo === 'linea') {
        muestra = `
          <svg class="ref_muestra" width="18" height="12">
            <polyline points="0,8 6,4 12,6 18,2" style="stroke:${estilo.color}; stroke-width:${estilo.weight}; stroke-opacity:${estilo.opacity}" />
          </svg>`;
      } else if (tipo === 'punto') {
        // Mismo radio que en el mapa (6 px con borde: 14 px de diámetro).
        muestra = `
          <svg class="ref_muestra" width="18" height="14">
            <circle cx="9" cy="7" r="${estilo.radius}" style="fill:${estilo.fillColor}; fill-opacity:${estilo.fillOpacity}; stroke:${estilo.color}; stroke-width:${estilo.weight}; stroke-opacity:${estilo.opacity}" />
          </svg>`;
      }
      // Sin data-valor cuando la capa tiene una sola clase.
      const atributoValor = valor === undefined ? '' : `data-valor="${valor}"`;
      div.innerHTML += `
        <label class="ref_item">
          <input type="checkbox" checked data-capa="${nombreCapa}" ${atributoValor}>
          ${muestra}
          <span>${etiqueta}${enlaceHtml(enlace, 'ref_item_enlace')}</span>
        </label>`;
    });

    // Después de armar todo el HTML: cada innerHTML += recrea los elementos y
    // perdería los eventos agregados antes.
    div.querySelectorAll('input[data-capa]').forEach(casilla => {
      const mostrarCapa = mostrar[casilla.dataset.capa];
      if (mostrarCapa === undefined) {
        throw new Error(`crearReferencias: falta la función para mostrar la capa '${casilla.dataset.capa}'.`);
      }
      casilla.addEventListener('change', () => mostrarCapa(casilla.dataset.valor, casilla.checked));
    });

    return panel;
  };

  return panelReferencias;
}
