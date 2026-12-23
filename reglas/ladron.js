// El 7: descartar, mover el ladrón y robar.
(function () {
  const J = JUEGO;
  const total = mano => Object.values(mano).reduce((a, b) => a + b, 0);
  J.quienActua = e => e.espera === 'descartar' ? +Object.keys(e.descartes)[0] : e.espera === 'respuestas' ? e.orden.find(i => i !== e.turno && !(i in e.trato.respuestas)) : e.turno;
  J.casillasLadron = e => e.tablero.casillas.map(c => c.id).filter(id => id !== e.tablero.ladron);
  J.salioSiete = function (e) {
    e.descartes = {};
    e.jugadores.forEach((j, i) => {
      const n = total(j.mano);
      if (n > J.CONFIG.limiteMano) e.descartes[i] = Math.floor(n / 2);
    });
    e.espera = Object.keys(e.descartes).length ? 'descartar' : 'ladron';
  };
  J.ordenes.descartar = function (e, o) {
    if (e.espera !== 'descartar' || !Object.prototype.hasOwnProperty.call(e.descartes, o.jugador)) return 'No tienes que descartar';
    const mano = e.jugadores[o.jugador].mano, cartas = Object.entries(o.cartas || {});
    const valido = cartas.every(([r, n]) => Object.prototype.hasOwnProperty.call(mano, r) && Number.isInteger(n) && n >= 0 && n <= mano[r]);
    if (!valido || total(o.cartas || {}) !== e.descartes[o.jugador]) return 'Elige la cantidad exacta';
    cartas.forEach(([r, n]) => { mano[r] -= n; e.banco[r] += n; });
    e.registro.push(e.jugadores[o.jugador].nombre + ' descartó ' + e.descartes[o.jugador] + ' cartas');
    delete e.descartes[o.jugador];
    if (!Object.keys(e.descartes).length) e.espera = 'ladron';
  };
  function robarA(e, victima) {
    const mano = e.jugadores[victima].mano;
    const cartas = Object.keys(mano).flatMap(r => Array(mano[r]).fill(r));
    const r = cartas[Math.floor(J.azarDe(e) * cartas.length)];
    mano[r]--; e.jugadores[e.turno].mano[r]++;
    e.ultimoRobo = { a: e.turno, de: victima, recurso: r };
    e.registro.push(e.jugadores[e.turno].nombre + ' robó una carta a ' + e.jugadores[victima].nombre);
    e.espera = null;
  }
  J.ordenes.moverLadron = function (e, o) {
    if (e.espera !== 'ladron' || !J.casillasLadron(e).includes(o.casilla)) return 'El ladrón debe ir a otra casilla';
    e.tablero.ladron = o.casilla;
    e.registro.push(e.jugadores[o.jugador].nombre + ' movió el ladrón');
    const vecinos = J.geometria.hexes[o.casilla].vertices.map(v => e.edificios[v]).filter(Boolean).map(c => c.jugador);
    e.victimas = [...new Set(vecinos)].filter(j => j !== e.turno && total(e.jugadores[j].mano) > 0);
    if (e.victimas.length > 1) e.espera = 'robar';
    else if (e.victimas.length) robarA(e, e.victimas[0]);
    else e.espera = null;
  };
  J.ordenes.robar = function (e, o) {
    if (e.espera !== 'robar' || !e.victimas.includes(o.victima)) return 'No puedes robarle';
    robarA(e, o.victima);
  };
})();
