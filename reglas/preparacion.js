// Colocación inicial en serpiente.
(function () {
  const J = JUEGO;
  J.opciones = function (e) {
    if (e.fase !== 'colocacion') return [];
    if (e.espera === 'pueblo') return J.geometria.vertices.map((v, i) => i).filter(i => J.lugarLibre(e, i));
    return J.aristasDe(e.ultimo).filter(a => e.caminos[a] === undefined);
  };
  J.ordenes.ponerPueblo = function (e, o) {
    if (e.espera !== 'pueblo' || !J.opciones(e).includes(o.vertice)) return 'Ahí no puedes poner un pueblo';
    const j = e.jugadores[o.jugador];
    e.edificios[o.vertice] = { jugador: o.jugador, tipo: 'pueblo' };
    e.ultimo = o.vertice; e.espera = 'camino';
    e.registro.push(j.nombre + ' puso un pueblo');
    if (e.paso < e.orden.length) return;
    // El segundo pueblo cobra sus terrenos.
    J.geometria.hexes.filter(h => h.vertices.includes(o.vertice)).forEach(h => {
      const r = J.CONFIG.recursoDe[e.tablero.casillas[h.id].terreno];
      if (r) { j.mano[r]++; e.banco[r]--; e.registro.push(j.nombre + ' recibe 1 ' + r); }
    });
  };
  J.ordenes.ponerCamino = function (e, o) {
    if (e.espera !== 'camino' || !J.opciones(e).includes(o.arista)) return 'El camino debe salir de tu nuevo pueblo';
    e.caminos[o.arista] = o.jugador;
    const vuelta = e.orden.concat(e.orden.slice().reverse());
    e.paso++;
    if (e.paso === vuelta.length) {
      e.fase = 'turnos'; e.espera = null; e.turno = e.orden[0];
      e.registro.push('Colocación terminada');
    } else { e.turno = vuelta[e.paso]; e.espera = 'pueblo'; }
  };
})();
