// Bot sencillo: busca números frecuentes y recursos variados.
(function () {
  const J = JUEGO;
  const PESO = { campo: 1.15, montana: 1.1, bosque: 1.05, colina: 1.05, pasto: 0.9 };
  function valor(e, v, jugador) {
    const recursos = vertice => J.geometria.hexes.filter(h => h.vertices.includes(vertice)).map(h => e.tablero.casillas[h.id]);
    const tengo = new Set(Object.keys(e.edificios).filter(k => e.edificios[k].jugador === jugador)
      .flatMap(k => recursos(+k).map(c => c.terreno)));
    let total = 0;
    recursos(v).forEach(c => {
      if (!c.numero) return;
      total += (6 - Math.abs(7 - c.numero)) * PESO[c.terreno];
      if (!tengo.has(c.terreno)) { total += 1.5; tengo.add(c.terreno); }
    });
    return total + J.iaPuerto(e, v);
  }
  const mejor = (lista, puntaje) => lista.reduce((a, b) => puntaje(b) > puntaje(a) ? b : a);
  function robo(e, jugador) {
    const cartas = j => Object.values(e.jugadores[j].mano).reduce((a, b) => a + b, 0);
    if (e.espera === 'descartar') {
      const quedan = Object.assign({}, e.jugadores[jugador].mano), fuera = {}, costo = J.iaMeta(e, jugador);
      for (let i = 0; i < e.descartes[jugador]; i++) {
        const r = mejor(Object.keys(quedan).filter(x => quedan[x] > 0), x => quedan[x] - (costo[x] || 0));
        quedan[r]--; fuera[r] = (fuera[r] || 0) + 1;
      }
      return { tipo: 'descartar', jugador, cartas: fuera };
    }
    if (e.espera === 'robar') return { tipo: 'robar', jugador, victima: mejor(e.victimas, j => J.puntos(e, j) * 10 + cartas(j)) };
    // Tapa el mejor número de los rivales sin taparse a sí mismo.
    return { tipo: 'moverLadron', jugador, casilla: mejor(J.casillasLadron(e), id => {
      const n = e.tablero.casillas[id].numero, puntos = n ? 6 - Math.abs(7 - n) : 0;
      return J.geometria.hexes[id].vertices.map(v => e.edificios[v]).filter(Boolean)
        .reduce((t, c) => t + (c.jugador === jugador ? -40 : (puntos + 0.5) * J.puntos(e, c.jugador) * (c.tipo === 'ciudad' ? 2 : 1)), 0);
    }) };
  }
  function camino(e, jugador, caminos) {
    return { tipo: 'construirCamino', jugador, arista: mejor(caminos, a =>
      Math.max(...J.geometria.aristas[a].v.map(u => J.lugarLibre(e, u) ? valor(e, u, jugador)
        : Math.max(0, ...J.aristasDe(u).map(b => J.otroExtremo(b, u)).filter(w => J.lugarLibre(e, w)).map(w => valor(e, w, jugador) / 2))))) };
  }
  function turno(e, jugador) {
    const carta = J.botCarta(e, jugador);
    if (carta) return carta;
    if (!e.tiro) return { tipo: 'tirarDados', jugador };
    const puede = t => !J.falta(e, t, jugador) ? J.lugares(e, t, jugador) : [];
    const ciudades = puede('ciudad');
    if (ciudades.length) return { tipo: 'construirCiudad', jugador, vertice: mejor(ciudades, v => valor(e, v, jugador)) };
    const pueblos = puede('pueblo');
    if (pueblos.length) return { tipo: 'construirPueblo', jugador, vertice: mejor(pueblos, v => valor(e, v, jugador)) };
    // Solo hace caminos si todavía no tiene dónde poner un pueblo.
    const sinSitio = !J.lugares(e, 'pueblo', jugador).length;
    const premio = e.premios.camino !== jugador && e.largos[jugador] >= 4;
    const caminos = sinSitio || premio ? puede('camino') : [];
    if (caminos.length && J.iaConviene(e, jugador, 'camino')) {
      if (!premio) return camino(e, jugador, caminos);
      const largo = a => { e.caminos[a] = jugador; const n = J.largoCamino(e, jugador); delete e.caminos[a]; return n; };
      return { tipo: 'construirCamino', jugador, arista: mejor(caminos, largo) };
    }
    if (e.mazo.length && !J.falta(e, 'carta', jugador) && J.iaConviene(e, jugador, 'carta')) return { tipo: 'comprarCarta', jugador };
    return J.botTrato(e, jugador) || { tipo: 'terminarTurno', jugador };
  }
  J.bot = function (e) {
    const jugador = J.quienActua(e);
    if (e.espera === 'gratis') return camino(e, jugador, J.lugares(e, 'camino', jugador));
    if (e.espera === 'respuestas') return { tipo: 'responderTrato', jugador, acepta: J.botResponde(e, jugador) };
    if (e.espera === 'cerrar') return { tipo: 'cerrarTrato', jugador, con: e.orden.find(i => e.trato.respuestas[i]) };
    if (['descartar', 'ladron', 'robar'].includes(e.espera)) return robo(e, jugador);
    if (e.fase === 'turnos') return turno(e, jugador);
    const op = J.opciones(e);
    if (e.espera === 'pueblo') return { tipo: 'ponerPueblo', jugador, vertice: mejor(op, v => valor(e, v, jugador)) };
    return { tipo: 'ponerCamino', jugador, arista: mejor(op, a => {
      const u = J.otroExtremo(a, e.ultimo);
      return Math.max(0, ...J.aristasDe(u).map(b => J.otroExtremo(b, u))
        .filter(w => w !== e.ultimo && J.lugarLibre(e, w)).map(w => valor(e, w, jugador)));
    }) };
  };
})();
