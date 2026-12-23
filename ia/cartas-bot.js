// Cuándo juegan sus cartas los bots.
JUEGO.botCarta = function (e, jugador) {
  const J = JUEGO, yo = e.jugadores[jugador];
  if (e.jugoCarta) return null;
  const orden = extra => ({ tipo: 'jugarCarta', jugador, ...extra });
  // Guarda el caballero hasta que le sirva.
  const tapado = J.geometria.hexes[e.tablero.ladron].vertices.some(v => e.edificios[v] && e.edificios[v].jugador === jugador);
  const dueno = e.premios.ejercito, n = yo.caballeros + 1;
  const premio = dueno !== jugador && n >= J.CONFIG.minimoEjercito && (dueno === null || n > e.jugadores[dueno].caballeros);
  const tiene = yo.cartas.filter(c => c === 'caballero').length;
  if (tiene && (tapado || premio || tiene > 1)) return orden({ carta: 'caballero' });
  if (yo.cartas.includes('caminos') && J.lugares(e, 'camino', jugador).length
    && Object.values(e.caminos).filter(x => x === jugador).length < J.CONFIG.piezas.camino) return orden({ carta: 'caminos' });
  if (yo.cartas.includes('abundancia')) {
    const banco = { ...e.banco }, mano = { ...yo.mano }, recursos = {};
    for (let i = 0; i < 2; i++) {
      const r = Object.keys(banco).filter(x => banco[x] > 0).sort((a, b) => mano[a] - mano[b])[0];
      if (r) { banco[r]--; mano[r]++; recursos[r] = (recursos[r] || 0) + 1; }
    }
    return orden({ carta: 'abundancia', recursos });
  }
  if (yo.cartas.includes('monopolio')) {
    // Solo usa información pública: lo que no está en el banco ni en su mano.
    const fuera = r => J.CONFIG.bancoPorRecurso - e.banco[r] - yo.mano[r];
    const r = Object.keys(e.banco).sort((a, b) => fuera(b) - fuera(a))[0];
    if (fuera(r) >= 3) return orden({ carta: 'monopolio', recurso: r });
  }
  return null;
};
