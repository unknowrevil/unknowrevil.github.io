// Tus cartas de desarrollo.
JUEGO.pintarCartas = function (e, jugar) {
  const textos = { caballero: ['Caballero', 'Mueve el ladrón y roba.'], caminos: ['Construir caminos', 'Dos caminos gratis.'],
    abundancia: ['Año de abundancia', 'Dos recursos del banco.'], monopolio: ['Monopolio', 'Todos te entregan un recurso.'],
    punto: ['Punto de victoria', 'Se queda oculta.'] };
  const yo = e.jugadores[0], lista = document.getElementById('cartas'), caja = document.getElementById('carta');
  const puede = e.fase === 'turnos' && e.turno === 0 && !e.espera && !e.jugoCarta;
  const todas = yo.cartas.map(c => [c, false]).concat(yo.nuevas.map(c => [c, true]));
  const dibujo = { caballero: '⚔️', caminos: '🛤️', abundancia: '🌾', monopolio: '💰', punto: '🏆' };
  const grupos = {};
  todas.forEach(([c, nueva]) => { const k = c + nueva; (grupos[k] = grupos[k] || { c, nueva, n: 0 }).n++; });
  lista.innerHTML = Object.values(grupos).map(({ c, nueva, n }) => `<li title="${textos[c][1]}"><em>${dibujo[c]}</em><b>${textos[c][0]}</b>${n > 1 ? `<span>×${n}</span>` : ''}${c === 'punto' ? ''
    : `<button data-c="${c}" ${puede && !nueva ? '' : 'disabled'}>Jugar</button>`}</li>`).join('');
  caja.hidden = true;
  const enviar = extra => jugar({ tipo: 'jugarCarta', jugador: 0, ...extra });
  lista.onclick = ev => {
    const c = ev.target.dataset.c;
    if (!c) return;
    if (c === 'caballero' || c === 'caminos') return enviar({ carta: c });
    const elegidos = [], cuantos = Math.min(2, Object.values(e.banco).reduce((a, b) => a + b, 0));
    const pintar = () => {
      caja.innerHTML = `<h2>${textos[c][0]}</h2>` + Object.keys(e.banco).map(r =>
        `<button data-r="${r}" ${c === 'abundancia' && e.banco[r] <= elegidos.filter(x => x === r).length ? 'disabled' : ''}>${r}</button>`).join(' ')
        + ` <button data-r="no">Cancelar</button><p>${elegidos.join(' y ')}</p>`;
    };
    caja.onclick = x => {
      const r = x.target.dataset.r;
      if (!r) return;
      if (r === 'no') { caja.hidden = true; return; }
      if (c === 'monopolio') return enviar({ carta: c, recurso: r });
      elegidos.push(r);
      if (elegidos.length < cuantos) return pintar();
      const recursos = {};
      elegidos.forEach(k => { recursos[k] = (recursos[k] || 0) + 1; });
      enviar({ carta: c, recursos });
    };
    document.getElementById('trato').hidden = true;
    caja.hidden = false; pintar();
  };
};
