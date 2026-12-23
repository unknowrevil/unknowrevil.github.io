// Camino más largo y ejército más grande.
(function () {
  const J = JUEGO;
  J.largoCamino = function (e, j) {
    const usadas = new Set();
    function seguir(v, salida) {
      // Un pueblo rival corta el camino.
      if (!salida && e.edificios[v] && e.edificios[v].jugador !== j) return 0;
      let max = 0;
      J.aristasDe(v).forEach(a => {
        if (e.caminos[a] !== j || usadas.has(a)) return;
        usadas.add(a);
        max = Math.max(max, 1 + seguir(J.otroExtremo(a, v)));
        usadas.delete(a);
      });
      return max;
    }
    const inicios = Object.keys(e.caminos).filter(a => e.caminos[a] === j).flatMap(a => J.geometria.aristas[a].v);
    return Math.max(0, ...[...new Set(inicios)].map(v => seguir(v, true)));
  };
  // El dueño conserva el premio mientras nadie lo supere.
  function dueno(valores, actual, minimo) {
    const max = Math.max(...valores);
    if (max < minimo) return null;
    if (actual !== null && valores[actual] === max) return actual;
    const lideres = valores.map((v, i) => i).filter(i => valores[i] === max);
    return lideres.length === 1 ? lideres[0] : null;
  }
  J.actualizarPremios = function (e) {
    e.largos = e.jugadores.map((x, j) => J.largoCamino(e, j));
    e.premios.camino = dueno(e.largos, e.premios.camino, J.CONFIG.minimoCamino);
    e.premios.ejercito = dueno(e.jugadores.map(x => x.caballeros), e.premios.ejercito, J.CONFIG.minimoEjercito);
  };
})();
