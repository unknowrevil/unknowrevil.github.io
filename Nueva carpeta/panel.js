// Jugadores, puntos, dados, tu mano y el historial.
JUEGO.pintarPanel = function (e, modo) {
  const J = JUEGO, yo = e.jugadores[0], total = m => Object.values(m).reduce((a, b) => a + b, 0);
  const actor = J.quienActua(e), r = e.ultimoRobo;
  const textos = { descartar: 'Salió un 7: elige qué descartar.', ladron: 'Haz clic en la casilla adonde irá el ladrón.', robar: 'Elige a quién robar.',
    respuestas: 'Te ofrecen un trato.', cerrar: 'Elige con quién cerrar el trato.', gratis: 'Pon tus caminos gratis.' };
  const robo = !r ? '' : r.a === 0 ? ' Robaste 1 ' + r.recurso + '.' : r.de === 0 ? ' Te robaron 1 ' + r.recurso + '.' : '';
  document.getElementById('aviso').textContent =
    e.fase === 'fin' ? (e.ganador === 0 ? '¡Ganaste!' : 'Ganó ' + e.jugadores[e.ganador].nombre + '.')
    : (actor !== 0 ? 'Juega ' + e.jugadores[actor].nombre + '…'
    : e.fase === 'colocacion' ? 'Te toca: haz clic en una marca para poner tu ' + e.espera + '.'
    : textos[e.espera] || (!e.tiro ? 'Te toca: tira los dados.'
    : modo ? 'Haz clic en una marca amarilla.' : 'Construye o termina tu turno.')) + robo;
  document.getElementById('dados').textContent = e.dados ? e.dados.map(d => String.fromCharCode(9855 + d)).join(' ') : '';
  document.getElementById('jugadores').innerHTML = e.orden.map(i => {
    const j = e.jugadores[i], visibles = J.puntos(e, i), ocultos = J.puntos(e, i, true) - visibles;
    const extra = !ocultos ? '' : e.fase === 'fin' || i === 0 ? ` (+${ocultos})` : '';
    return `<li class="${i === e.turno ? 'activo' : ''}"><i style="background:${j.color}"></i>${j.nombre} <b>★${visibles}</b>${extra}
      <small><span title="Cartas">✋ ${total(j.mano)}</span><span title="Cartas de desarrollo">🃏 ${j.cartas.length + j.nuevas.length}</span><span title="Camino${e.premios.camino === i ? ' más largo, +2' : ''}" class="${e.premios.camino === i ? 'premio' : ''}">🛣 ${e.largos[i]}</span><span title="Caballeros${e.premios.ejercito === i ? ', mayor ejército +2' : ''}" class="${e.premios.ejercito === i ? 'premio' : ''}">⚔ ${j.caballeros}</span></small></li>`;
  }).join('');
  document.getElementById('mano').innerHTML = Object.entries(yo.mano).map(([k, n]) => `<li class="${n ? '' : 'vacia'}">${J.icono(k)}<b>${n}</b>${k}</li>`).join('');
  document.getElementById('historial').innerHTML = e.registro.slice(-3).map(t => `<li>${t}</li>`).join('');
};
