// Qué quiere construir un bot y si le conviene gastar.
(function () {
  const J = JUEGO;
  const falta = (mano, costo) => Object.keys(costo).reduce((t, r) => t + Math.max(0, costo[r] - mano[r]), 0);
  function metaTipo(e, j) {
    const hay = t => J.lugares(e, t, j).length && J.falta(e, t, j) !== 'No te quedan piezas';
    const o = [];
    if (hay('ciudad')) o.push(['ciudad', -0.5]);
    if (hay('pueblo')) o.push(['pueblo', -1]);
    else if (hay('camino')) o.push(['camino', 0]);
    if (e.mazo.length || !o.length) o.push(['carta', 1.5]);
    const peso = x => falta(e.jugadores[j].mano, J.CONFIG.costos[x[0]]) + x[1];
    return o.sort((a, b) => peso(a) - peso(b))[0][0];
  }
  J.iaMeta = (e, j) => J.CONFIG.costos[metaTipo(e, j)];
  J.iaConviene = function (e, j, tipo) {
    const mano = e.jugadores[j].mano, meta = J.iaMeta(e, j), despues = { ...mano };
    if (metaTipo(e, j) === tipo || Object.values(mano).reduce((a, b) => a + b, 0) > 7) return true;
    for (const r in J.CONFIG.costos[tipo]) despues[r] -= J.CONFIG.costos[tipo][r];
    return falta(despues, meta) <= falta(mano, meta);
  };
  J.iaPuerto = function (e, v) {
    const p = e.tablero.puertos.find(x => J.geometria.aristas[x.arista].v.includes(v));
    return !p ? 0 : p.tipo === '3:1' ? 1 : 1.5;
  };
})();
