// Visor de obras y formulario de contacto, iguales en el perfil y en las categorias.
// Se carga despues de datos.js y antes del script de cada pagina.
{
  const cerrar = '<button class="redondo" data-cerrar aria-label="Cerrar"><svg class="icono" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button>';
  document.body.insertAdjacentHTML('beforeend', `
<dialog class="visor" id="visor" aria-label="Obra">
  ${cerrar}
  <div class="lamina">
    <img id="v-img" alt="">
    <video id="v-clip" controls loop muted playsinline hidden></video>
    <button class="redondo flecha" id="v-ant" aria-label="Anterior"><svg class="icono" viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg></button>
    <button class="redondo flecha" id="v-sig" aria-label="Siguiente"><svg class="icono" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></button>
  </div>
  <div class="pie-obra">
    <button class="boton" id="v-contactar">Contactar al artista</button>
    <button class="boton suave" id="v-perfil">Ver perfil del artista</button>
  </div>
</dialog>
<dialog id="contacto" aria-labelledby="c-titulo">
  ${cerrar}
  <form id="formulario">
    <h2 id="c-titulo">Contactar al artista</h2>
    <label>Tu nombre <input id="c-nombre" required autocomplete="name"></label>
    <label>Tu correo <input id="c-correo" type="email" required autocomplete="email"></label>
    <label>Mensaje <textarea id="c-mensaje" rows="4" required></textarea></label>
    <button class="boton">Enviar mensaje</button>
    <p id="c-estado" role="status"></p>
  </form>
</dialog>`);
}

const visor = $('#visor');
const clip = $('#v-clip');
visor.addEventListener('close', () => clip.pause());
let serie = [], actual = 0;
function ver(lista, i) {
  serie = lista;
  actual = (i + lista.length) % lista.length;
  const o = lista[actual];
  $('#v-img').src = rutaObra(o.img);
  $('#v-img').alt = o.titulo;
  $('#v-img').hidden = !!o.video;
  clip.hidden = !o.video;
  clip.pause();
  if (o.video) {
    clip.poster = rutaObra(o.img);
    clip.src = o.video;
    clip.setAttribute('aria-label', o.titulo);
    if (!menosMovimiento) clip.play().catch(() => {}); // si el navegador lo impide, queda el boton de reproducir
  }
  document.querySelectorAll('.flecha').forEach((f) => { f.hidden = lista.length < 2; });
  if (!visor.open) visor.showModal();
}
$('#v-ant').addEventListener('click', () => ver(serie, actual - 1));
$('#v-sig').addEventListener('click', () => ver(serie, actual + 1));
visor.addEventListener('keydown', (e) => {
  if (e.target === clip) return; // las flechas adelantan el video
  if (e.key === 'ArrowLeft') ver(serie, actual - 1);
  if (e.key === 'ArrowRight') ver(serie, actual + 1);
});

// ---------- Contacto (sin servidor: es un prototipo) ----------
let sugerido = '';
function contactar(id, obra) {
  const campo = $('#c-mensaje');
  const nuevo = obra ? `Hola, me interesa tu obra “${obra.titulo}”.` : '';
  $('#c-titulo').textContent = `Contactar a ${ARTISTAS[id].nombre}`;
  // Sugiere un mensaje segun la foto, sin pisar lo que la persona ya escribio
  if (!campo.value || campo.value === sugerido) campo.value = nuevo;
  sugerido = nuevo;
  $('#c-estado').textContent = '';
  $('#contacto').showModal();
}
$('#v-contactar').addEventListener('click', () => contactar(serie[actual].artista, serie[actual]));
$('#formulario').addEventListener('submit', (e) => {
  e.preventDefault();
  e.target.reset();
  $('#c-estado').textContent = 'Formulario válido. En este prototipo el mensaje no se envía.';
});
document.querySelectorAll('dialog').forEach((d) => d.addEventListener('click', (e) => {
  if (e.target === d || e.target.closest('[data-cerrar]')) d.close();
}));
