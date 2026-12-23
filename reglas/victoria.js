// Puntos y ganador.
JUEGO.puntos = function (e, j, conOcultos) {
  let total = Object.values(e.edificios).filter(c => c.jugador === j).reduce((t, c) => t + (c.tipo === 'ciudad' ? 2 : 1), 0);
  total += Object.values(e.premios).filter(x => x === j).length * 2;
  if (conOcultos) total += e.jugadores[j].cartas.concat(e.jugadores[j].nuevas).filter(c => c === 'punto').length;
  return total;
};
// Solo se gana en el turno propio.
JUEGO.revisarVictoria = function (e) {
  if (e.fase !== 'turnos' || JUEGO.puntos(e, e.turno, true) < JUEGO.CONFIG.puntosParaGanar) return;
  e.fase = 'fin'; e.ganador = e.turno; e.espera = null; e.trato = null;
  e.registro.push(e.jugadores[e.turno].nombre + ' gana la partida');
};
