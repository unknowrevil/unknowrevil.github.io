// Cartas de desarrollo: comprar y jugar.
(function () {
  const J = JUEGO;
  const quedanCaminos = (e, j) => J.CONFIG.piezas.camino - Object.values(e.caminos).filter(x => x === j).length;
  J.revisarGratis = function (e) {
    if (e.gratis > 0 && quedanCaminos(e, e.turno) > 0 && J.lugares(e, 'camino', e.turno).length) return;
    e.gratis = 0; e.espera = null;
  };
  J.ordenes.comprarCarta = function (e, o) {
    if (e.fase !== 'turnos' || !e.tiro || e.espera) return 'Ahora no puedes comprar';
    if (!e.mazo.length) return 'No quedan cartas';
    const error = J.falta(e, 'carta', o.jugador);
    if (error) return error;
    const j = e.jugadores[o.jugador];
    for (const r in J.CONFIG.costos.carta) { j.mano[r]--; e.banco[r]++; }
    j.nuevas.push(e.mazo.pop());
    e.registro.push(j.nombre + ' compró una carta de desarrollo');
  };
  J.ordenes.jugarCarta = function (e, o) {
    const j = e.jugadores[o.jugador], c = o.carta;
    if (e.fase !== 'turnos' || e.espera) return 'Ahora no puedes jugar una carta';
    if (e.jugoCarta) return 'Solo una carta por turno';
    if (c === 'punto' || !j.cartas.includes(c)) return 'No puedes jugar esa carta';
    if (c === 'caminos') {
      if (quedanCaminos(e, o.jugador) < 1 || !J.lugares(e, 'camino', o.jugador).length) return 'No tienes dónde poner caminos';
      e.gratis = 2; e.espera = 'gratis';
    } else if (c === 'caballero') {
      j.caballeros++; e.espera = 'ladron';
    } else if (c === 'abundancia') {
      const pedidos = Object.entries(o.recursos || {});
      const total = pedidos.reduce((t, x) => t + x[1], 0), enBanco = Object.values(e.banco).reduce((a, b) => a + b, 0);
      if (!pedidos.every(([r, n]) => Object.prototype.hasOwnProperty.call(e.banco, r) && Number.isInteger(n) && n >= 0 && n <= e.banco[r])
        || total !== Math.min(2, enBanco)) return 'Elige dos recursos del banco';
      pedidos.forEach(([r, n]) => { j.mano[r] += n; e.banco[r] -= n; });
    } else {
      const r = o.recurso;
      if (!Object.prototype.hasOwnProperty.call(e.banco, r)) return 'Elige un recurso';
      e.jugadores.forEach(x => { if (x !== j) { j.mano[r] += x.mano[r]; x.mano[r] = 0; } });
      e.registro.push('Monopolio de ' + r);
    }
    j.cartas.splice(j.cartas.indexOf(c), 1);
    e.jugadas.push(c); e.jugoCarta = true;
    e.registro.push(j.nombre + ' jugó: ' + c);
  };
})();
