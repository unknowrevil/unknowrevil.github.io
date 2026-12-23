// Crear, guardar y cargar la partida.
JUEGO.azarDe = function (estado) {
  const v = JUEGO.crearAzar(estado.azar)();
  estado.azar = (estado.azar + 0x6D2B79F5) >>> 0;
  return v;
};
JUEGO.crearPartida = function (semilla, cuantos) {
  const C = JUEGO.CONFIG;
  const sinCartas = n => Object.fromEntries(Object.values(C.recursoDe).map(r => [r, n]));
  const e = {
    azar: (semilla ^ 0x9E3779B9) >>> 0, tablero: JUEGO.crearTablero(semilla),
    jugadores: C.jugadores.slice(0, cuantos).map((j, i) => ({ nombre: j.nombre, color: j.color, esBot: i > 0, mano: sinCartas(0), cartas: [], nuevas: [], caballeros: 0 })),
    banco: sinCartas(C.bancoPorRecurso), edificios: {}, caminos: {},
    fase: 'colocacion', paso: 0, espera: 'pueblo', ultimo: null, registro: []
  };
  // Sorteo de quién empieza: dos dados; los empatados repiten.
  const dado = () => 1 + Math.floor(JUEGO.azarDe(e) * 6);
  let aspirantes = e.jugadores.map((j, i) => i);
  while (aspirantes.length > 1) {
    const tiros = aspirantes.map(i => {
      const t = dado() + dado();
      e.registro.push(e.jugadores[i].nombre + ': ' + t + ' en los dados');
      return t;
    });
    const max = Math.max(...tiros);
    aspirantes = aspirantes.filter((i, k) => tiros[k] === max);
  }
  e.orden = e.jugadores.map((j, i) => (aspirantes[0] + i) % cuantos);
  e.turno = e.orden[0];
  const mazo = Object.entries(C.mazo).flatMap(([carta, n]) => Array(n).fill(carta));
  e.mazo = JUEGO.barajar(mazo, () => JUEGO.azarDe(e)); e.jugadas = [];
  e.premios = { camino: null, ejercito: null }; e.largos = e.jugadores.map(() => 0);
  e.registro.push('Empieza ' + e.jugadores[e.turno].nombre);
  return e;
};
JUEGO.guardar = e => JSON.stringify(e);
JUEGO.cargar = texto => JSON.parse(texto);
