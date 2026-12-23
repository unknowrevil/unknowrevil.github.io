// Uso: node pruebas/simular.js
['../config','../reglas/azar','../reglas/hexagonos','../reglas/tablero','../reglas/estado','../reglas/ordenes',
  '../reglas/construccion','../reglas/preparacion','../reglas/produccion','../reglas/ladron','../reglas/comercio','../reglas/cartas','../reglas/premios','../reglas/victoria','../ia/cartas-bot','../ia/evaluar','../ia/comercio-bot','../ia/bot'].forEach(f => require(f));
const assert = require('assert'), J = globalThis.JUEGO;
for (let s = 0; s < 1000; s++) {
  const n = 3 + s % 2;
  let e = J.crearPartida(s, n);
  const turnos = [];
  assert(!J.aplicarOrden(e, { tipo: 'ponerPueblo', jugador: (e.turno + 1) % n, vertice: 0 }).ok);
  while (e.fase === 'colocacion') {
    if (e.espera === 'pueblo') turnos.push(e.turno);
    else assert(!J.aplicarOrden(e, { tipo: 'ponerCamino', jugador: e.turno, arista: 999 }).ok);
    assert(J.aplicarOrden(e, J.bot(e)).ok);
    e = J.cargar(J.guardar(e));
  }
  assert.deepStrictEqual(turnos, e.orden.concat(e.orden.slice().reverse()));
  assert.strictEqual(Object.keys(e.edificios).length, 2 * n);
  assert.strictEqual(Object.keys(e.caminos).length, 2 * n);
  Object.keys(e.edificios).forEach(v => J.aristasDe(+v).forEach(a => assert(!e.edificios[J.otroExtremo(a, +v)])));
  for (const r in e.banco) assert.strictEqual(e.banco[r] + e.jugadores.reduce((t, j) => t + j.mano[r], 0), 19);
}
const usados = {};
let ciudades = 0, descartes = 0, robos = 0;
for (let s = 0; s < 200; s++) {
  let e = J.crearPartida(s, 3 + s % 2);
  while (e.fase === 'colocacion') J.aplicarOrden(e, J.bot(e));
  assert(!J.aplicarOrden(e, { tipo: 'construirCamino', jugador: e.turno, arista: 0 }).ok);
  assert(!J.aplicarOrden(e, { tipo: 'terminarTurno', jugador: e.turno }).ok);
  for (let i = 0; i < 5000 && e.fase !== 'fin'; i++) {
    const o = J.bot(e);
    usados[o.tipo + (o.tipo === 'responderTrato' && o.acepta ? ' sí' : '')] = (usados[o.tipo + (o.tipo === 'responderTrato' && o.acepta ? ' sí' : '')] || 0) + 1;
    const suma = j => Object.values(e.jugadores[j].mano).reduce((a, b) => a + b, 0), antes = suma(o.jugador);
    if (o.tipo === 'descartar') assert(!J.aplicarOrden(e, { ...o, cartas: {} }).ok);
    if (o.tipo === 'moverLadron') assert(!J.aplicarOrden(e, { ...o, casilla: e.tablero.ladron }).ok);
    if (e.espera) assert(!J.aplicarOrden(e, { tipo: 'terminarTurno', jugador: e.turno }).ok);
    assert(J.aplicarOrden(e, o).ok, o.tipo);
    if (o.tipo === 'descartar') { assert(antes > 7); assert.strictEqual(suma(o.jugador), antes - Math.floor(antes / 2)); descartes++; }
    if (o.tipo === 'moverLadron') assert.strictEqual(e.tablero.ladron, o.casilla);
    if (o.tipo === 'robar') robos++;
    assert.strictEqual(e.mazo.length + e.jugadas.length + e.jugadores.reduce((t, j) => t + j.cartas.length + j.nuevas.length, 0), 25);
    if (i % 7 === 0) e = J.cargar(J.guardar(e));
    if (o.tipo === 'tirarDados') assert(!J.aplicarOrden(e, o).ok);
    for (const r in e.banco) {
      assert(e.banco[r] >= 0 && e.jugadores.every(j => j.mano[r] >= 0));
      assert.strictEqual(e.banco[r] + e.jugadores.reduce((t, j) => t + j.mano[r], 0), 19);
    }
  }
  assert.strictEqual(e.fase, 'fin', 'partida sin terminar ' + s);
  assert(J.puntos(e, e.ganador, true) >= 10);
  e.jugadores.forEach((x, j) => ['pueblo', 'ciudad'].forEach(t =>
    assert(Object.values(e.edificios).filter(c => c.jugador === j && c.tipo === t).length <= J.CONFIG.piezas[t])));
  ciudades += Object.values(e.edificios).filter(c => c.tipo === 'ciudad').length;
}
// Comercio: tasas y tratos inválidos.
{
  const t = J.crearPartida(2, 3), j = t.turno;
  Object.assign(t, { fase: 'turnos', tiro: true, espera: null });
  Object.assign(t.jugadores[j].mano, { madera: 4 });
  const intento = (tipo, doy, recibo) => J.aplicarOrden(t, { tipo, jugador: j, doy, recibo }).ok;
  assert(!intento('proponerTrato', { madera: 1 }, { madera: 1 }));
  assert(!intento('proponerTrato', { madera: 1 }, {}));
  assert(!intento('comerciarBanco', { madera: 3 }, { lana: 1 }));
  assert(intento('comerciarBanco', { madera: 4 }, { lana: 1 }));
  const p = t.tablero.puertos.find(x => x.tipo !== '3:1');
  t.edificios[J.geometria.aristas[p.arista].v[0]] = { jugador: j, tipo: 'pueblo' };
  assert.strictEqual(J.tasa(t, j, p.tipo), 2);
}
console.log('Jugadas de comercio:', usados.comerciarBanco, 'con banco,', usados.proponerTrato, 'ofertas,', usados['responderTrato sí'], 'aceptadas');
// Cartas: no la del mismo turno, una por turno y caballero antes de los dados.
{
  const t = J.crearPartida(3, 3), j = t.turno, yo = t.jugadores[j];
  Object.assign(t, { fase: 'turnos', tiro: false, espera: null });
  const jugar = carta => J.aplicarOrden(t, { tipo: 'jugarCarta', jugador: j, carta }).ok;
  yo.nuevas = ['caballero']; assert(!jugar('caballero'));
  yo.cartas = ['caballero', 'caballero']; assert(jugar('caballero'));
  assert(!J.aplicarOrden(t, { tipo: 'tirarDados', jugador: j }).ok);
  assert(J.aplicarOrden(t, { tipo: 'moverLadron', jugador: j, casilla: J.casillasLadron(t)[0] }).ok);
  assert(!jugar('caballero'));
  assert(J.aplicarOrden(t, { tipo: 'tirarDados', jugador: j }).ok);
}
console.log('Cartas: compradas', usados.comprarCarta, 'jugadas', usados.jugarCarta);
// Camino cortado, premio y victoria solo en tu turno.
{
  const t = J.crearPartida(4, 3), G = J.geometria, otro = t.orden[1];
  G.aristas.forEach((a, i) => { if (a.hexes.includes(0)) t.caminos[i] = 0; });
  J.actualizarPremios(t);
  assert.strictEqual(t.largos[0], 6); assert.strictEqual(t.premios.camino, 0);
  t.edificios[G.hexes[0].vertices[0]] = { jugador: 1, tipo: 'pueblo' };
  t.edificios[G.hexes[0].vertices[3]] = { jugador: 1, tipo: 'pueblo' };
  J.actualizarPremios(t);
  assert.strictEqual(t.largos[0], 3); assert.strictEqual(t.premios.camino, null);
  Object.assign(t, { fase: 'turnos', tiro: true, espera: null });
  t.jugadores[otro].cartas = Array(10).fill('punto');
  J.revisarVictoria(t); assert.strictEqual(t.fase, 'turnos');
  J.aplicarOrden(t, { tipo: 'terminarTurno', jugador: t.turno });
  assert.strictEqual(t.ganador, otro);
}
console.log('Puntos, premios y victoria correctos; las 200 partidas terminaron.');
// Banco sin cartas suficientes.
const e = J.crearPartida(1, 3), c = e.tablero.casillas.find(x => x.numero && x.id !== e.tablero.ladron);
const h = J.geometria.hexes[c.id], r = J.CONFIG.recursoDe[c.terreno];
e.edificios[h.vertices[0]] = { jugador: 0, tipo: 'ciudad' };
e.edificios[h.vertices[2]] = { jugador: 1, tipo: 'pueblo' };
e.banco[r] = 1; J.repartir(e, c.numero);
assert.strictEqual(e.banco[r], 1);
delete e.edificios[h.vertices[2]]; J.repartir(e, c.numero);
assert.strictEqual(e.jugadores[0].mano[r], 1);
console.log('OK: turnos, banco y ladrón. Descartes:', descartes, 'Robos a elección:', robos);
