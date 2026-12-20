// Carga bajo demanda de dashboards de Tableau Public o Power BI. Sin JavaScript
// queda el enlace para abrirlos en el proveedor. Ver /privacidad/#contenido-externo.
for (const visor of document.querySelectorAll('.visor-externo')) {
  const boton = visor.querySelector('[data-cargar]');
  boton.hidden = false;
  boton.addEventListener('click', () => {
    const iframe = document.createElement('iframe');
    iframe.src = visor.dataset.src;
    iframe.title = visor.dataset.titulo;
    iframe.height = visor.dataset.alto;
    iframe.allowFullscreen = true;
    visor.replaceChildren(iframe);
    iframe.focus();
  });
}
