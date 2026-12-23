globalThis.JUEGO = globalThis.JUEGO || {};
JUEGO.CONFIG = {
  terrenos: { bosque:4, pasto:4, campo:4, colina:3, montana:3, desierto:1 },
  numeros: [2,3,3,4,4,5,5,6,6,8,8,9,9,10,10,11,11,12],
  puertos: ['3:1','3:1','3:1','3:1','madera','lana','trigo','ladrillo','mineral']
};
JUEGO.CONFIG.recursoDe = { bosque:'madera', pasto:'lana', campo:'trigo', colina:'ladrillo', montana:'mineral' };
JUEGO.CONFIG.bancoPorRecurso = 19;
JUEGO.CONFIG.jugadores = [
  { nombre:'Tú', color:'#2f6fdb' }, { nombre:'Bot Rojo', color:'#d23b32' },
  { nombre:'Bot Blanco', color:'#f2f2ec' }, { nombre:'Bot Naranja', color:'#ee8a1d' }
];
JUEGO.CONFIG.costos = {
  camino: { madera:1, ladrillo:1 },
  pueblo: { madera:1, ladrillo:1, lana:1, trigo:1 },
  ciudad: { trigo:2, mineral:3 }
};
JUEGO.CONFIG.piezas = { camino:15, pueblo:5, ciudad:4 };
JUEGO.CONFIG.limiteMano = 7;
JUEGO.CONFIG.mazo = { caballero:14, punto:5, caminos:2, abundancia:2, monopolio:2 };
JUEGO.CONFIG.costos.carta = { lana:1, trigo:1, mineral:1 };
JUEGO.CONFIG.toques = { estadisticas: true, aspectos: true };
JUEGO.CONFIG.puntosParaGanar = 10;
JUEGO.CONFIG.minimoCamino = 5;
JUEGO.CONFIG.minimoEjercito = 3;
