// Dónde se puede construir, cuánto cuesta y las órdenes de construir.
(function () {
  const J = JUEGO, G = J.geometria;
  const porVertice = G.vertices.map((p, v) => G.aristas.map((a, i) => i).filter(i => G.aristas[i].v.includes(v)));
  J.aristasDe = v => porVertice[v];
  J.otroExtremo = (arista, v) => G.aristas[arista].v.find(x => x !== v);
  J.lugarLibre = (e, v) => !!G.vertices[v] && !e.edificios[v] &&
    J.aristasDe(v).every(a => !e.edificios[J.otroExtremo(a, v)]);
  J.lugares = function (e, tipo, j) {
    const vertices = G.vertices.map((v, i) => i), mio = a => e.caminos[a] === j;
    if (tipo === 'ciudad') return vertices.filter(v => e.edificios[v] && e.edificios[v].jugador === j && e.edificios[v].tipo === 'pueblo');
    if (tipo === 'pueblo') return vertices.filter(v => J.lugarLibre(e, v) && J.aristasDe(v).some(mio));
    // Un pueblo rival corta el paso.
    return G.aristas.map((a, i) => i).filter(a => e.caminos[a] === undefined && G.aristas[a].v.some(v => {
      const casa = e.edificios[v];
      return casa ? casa.jugador === j : J.aristasDe(v).some(mio);
    }));
  };
  // Devuelve por qué no se puede pagar, o null.
  J.falta = function (e, tipo, j = e.turno) {
    const usadas = tipo === 'camino' ? Object.values(e.caminos).filter(x => x === j).length
      : Object.values(e.edificios).filter(x => x.jugador === j && x.tipo === tipo).length;
    if (usadas >= J.CONFIG.piezas[tipo]) return 'No te quedan piezas';
    const costo = J.CONFIG.costos[tipo];
    return Object.keys(costo).some(r => e.jugadores[j].mano[r] < costo[r]) ? 'No te alcanzan los recursos' : null;
  };
  function construir(tipo) {
    return function (e, o) {
      const libre = tipo === 'camino' && e.espera === 'gratis';
      if (!libre) {
        if (e.fase !== 'turnos' || !e.tiro || e.espera) return 'Ahora no puedes construir';
        const error = J.falta(e, tipo, o.jugador);
        if (error) return error;
      }
      const id = tipo === 'camino' ? o.arista : o.vertice;
      if (!J.lugares(e, tipo, o.jugador).includes(id)) return 'Ahí no se puede construir';
      for (const r in libre ? {} : J.CONFIG.costos[tipo]) {
        e.jugadores[o.jugador].mano[r] -= J.CONFIG.costos[tipo][r];
        e.banco[r] += J.CONFIG.costos[tipo][r];
      }
      if (tipo === 'camino') e.caminos[id] = o.jugador;
      else e.edificios[id] = { jugador: o.jugador, tipo };
      if (libre) { e.gratis--; J.revisarGratis(e); }
      e.registro.push(e.jugadores[o.jugador].nombre + ' construyó: ' + tipo);
    };
  }
  J.ordenes.construirCamino = construir('camino');
  J.ordenes.construirPueblo = construir('pueblo');
  J.ordenes.construirCiudad = construir('ciudad');
})();
