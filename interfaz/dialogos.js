// Ventanas para descartar y elegir a quién robar.
JUEGO.pintarDialogo = function (e, jugar) {
  const caja = document.getElementById('dialogo');
  if (e.fase === 'fin') {
    caja.hidden = false;
    caja.innerHTML = `<h2>${e.ganador === 0 ? '¡Ganaste!' : 'Ganó ' + e.jugadores[e.ganador].nombre}</h2>`
      + e.jugadores.map((j, i) => `<p>${j.nombre}: ${JUEGO.puntos(e, i, true)} puntos</p>`).join('') + '<button id="otra">Jugar otra vez</button>';
    caja.onclick = ev => { if (ev.target.id === 'otra') document.getElementById('nuevo').click(); };
    return;
  }
  const toca = JUEGO.quienActua(e) === 0 && (e.espera === 'descartar' || e.espera === 'robar');
  caja.hidden = !toca;
  if (!toca) return;
  if (e.espera === 'robar') {
    caja.innerHTML = '<h2>¿A quién le robas?</h2>' + e.victimas.map(v => `<button data-v="${v}">${e.jugadores[v].nombre}</button>`).join(' ');
    caja.onclick = ev => { const v = ev.target.dataset.v; if (v !== undefined) jugar({ tipo: 'robar', jugador: 0, victima: +v }); };
    return;
  }
  const n = e.descartes[0], mano = e.jugadores[0].mano;
  const elegidas = Object.fromEntries(Object.keys(mano).map(r => [r, 0]));
  const van = () => Object.values(elegidas).reduce((a, b) => a + b, 0);
  const pintar = () => {
    caja.innerHTML = `<h2>Salió un 7: descarta ${n} cartas</h2>` + Object.keys(mano).map(r =>
      `<p>${r} (tienes ${mano[r]}) <button data-r="${r}" data-d="-1">−</button> <b>${elegidas[r]}</b> <button data-r="${r}" data-d="1">+</button></p>`).join('')
      + `<button data-ok ${van() === n ? '' : 'disabled'}>Descartar ${van()} de ${n}</button>`;
  };
  caja.onclick = ev => {
    const d = ev.target.dataset;
    if (d.ok !== undefined) return jugar({ tipo: 'descartar', jugador: 0, cartas: elegidas });
    if (!d.r) return;
    const nuevo = elegidas[d.r] + Number(d.d);
    if (nuevo >= 0 && nuevo <= mano[d.r] && van() + Number(d.d) <= n) elegidas[d.r] = nuevo;
    pintar();
  };
  pintar();
};
