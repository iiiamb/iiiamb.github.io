import * as L from 'leaflet';

// Panel con una barra (título y flecha) que pliega y despliega su contenido.
// hacia: 'abajo' o 'arriba', el lado hacia el que se despliega. La barra queda
// del lado del borde del mapa y el contenido se abre hacia el centro.
// La flecha apunta hacia donde se va a mover el contenido al hacer click.
export function crearDesplegable({ clase, titulo, hacia, abierto, alAbrir = () => {} }) {
  if (hacia !== 'abajo' && hacia !== 'arriba') {
    throw new Error(`crearDesplegable: hacia debe ser 'abajo' o 'arriba', se recibió '${hacia}'.`);
  }

  const panel = L.DomUtil.create('div', `desplegable hacia_${hacia} ${clase}`);
  L.DomEvent.disableClickPropagation(panel);
  L.DomEvent.disableScrollPropagation(panel);

  const barra = L.DomUtil.create('button', 'desplegable_barra', panel);
  barra.type = 'button';
  barra.innerHTML = `<span>${titulo}</span><span class="desplegable_flecha" aria-hidden="true"></span>`;

  const contenido = L.DomUtil.create('div', 'desplegable_contenido', panel);

  function mostrar(abrir) {
    panel.classList.toggle('plegado', !abrir);
    barra.setAttribute('aria-expanded', abrir);
  }
  mostrar(abierto);

  // alAbrir solo al abrir con la barra, no al crear el panel.
  barra.addEventListener('click', () => {
    const abrir = panel.classList.contains('plegado');
    mostrar(abrir);
    if (abrir) alAbrir();
  });

  return { panel, contenido };
}
