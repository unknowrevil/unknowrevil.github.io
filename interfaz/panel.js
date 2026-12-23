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
  const svg = (t, d) => `<th title="${t}"><svg viewBox="0 0 24 24">${d}</svg></th>`;
  const cabecera = '<tr><th></th>' + svg('Puntos de victoria', '<path d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7-6.2-3.6-6.2 3.6 1.4-7L2 9.3l7-.8z" fill="#ffd23f"/>')
    + svg('Cartas en la mano', '<g fill="#f7e6bd" stroke="#3b2412"><rect x="3" y="6" width="9" height="14" rx="1.5" transform="rotate(-18 7 13)"/><rect x="12" y="6" width="9" height="14" rx="1.5" transform="rotate(18 17 13)"/><rect x="7.500" y="3" width="9" height="15" rx="1.5"/></g>')
    + svg('Cartas de desarrollo', '<rect x="4" y="2" width="16" height="20" rx="2" fill="#7b4fa8" stroke="#f7e6bd" stroke-width="1.5"/><path d="M12 6l1.8 4.2 4.2 1.8-4.2 1.8L12 18l-1.8-4.2L6 12l4.2-1.8z" fill="#ffe58a"/>')
    + svg('Camino más largo', '<path d="M7 2h10l5 20H2z" fill="#9b9da3"/><path d="M12 3v4M12 10v4M12 17v4" stroke="#fff" stroke-width="2"/>')
    + svg('Caballeros', '<path d="M4 21V11a8 8 0 0116 0v10h-6v-6h-4v6z" fill="#cfd4dc" stroke="#4a4f59"/><path d="M6 11h12M12 11v5" stroke="#3b2412" stroke-width="2"/><path d="M12 3c2-3 6-3 7-1-3 0-4 1-5 2z" fill="#d23a34"/>') + '</tr>';
  // Orden: más puntos arriba.
  const filas = e.orden.slice().sort((a, b) => J.puntos(e, b) - J.puntos(e, a));
  const lider = J.puntos(e, filas[0]);
  document.getElementById('jugadores').innerHTML = cabecera + filas.map(i => {
    const j = e.jugadores[i], visibles = J.puntos(e, i), ocultos = J.puntos(e, i, true) - visibles;
    const extra = ocultos && (e.fase === 'fin' || i === 0) ? `<sup title="Ocultos">+${ocultos}</sup>` : '';
    return `<tr class="${i === e.turno ? 'activo' : ''}"><td><i style="background:${j.color}"></i>${j.nombre.replace('Bot ', '🤖')}${lider && visibles === lider ? ' 👑' : ''}</td>
      <td><b>${visibles}</b>${extra}</td><td>${total(j.mano)}</td><td>${j.cartas.length + j.nuevas.length}</td>
      <td class="${e.premios.camino === i ? 'premio' : ''}">${e.largos[i]}</td><td class="${e.premios.ejercito === i ? 'premio' : ''}">${j.caballeros}</td></tr>`;
  }).join('');
  const hist = document.getElementById('historial');
  document.getElementById('verHistorial').onclick = () => { hist.hidden = !hist.hidden; };
  document.getElementById('mano').innerHTML = Object.entries(yo.mano).map(([k, n]) => `<li class="${n ? '' : 'vacia'}">${J.icono(k)}<b>${n}</b>${k}</li>`).join('');
  document.getElementById('historial').innerHTML = e.registro.slice(-10).map(t => `<li>${t}</li>`).join('');
};
