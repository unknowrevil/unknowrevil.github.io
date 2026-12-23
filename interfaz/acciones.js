// Botones para jugar tu turno.
JUEGO.pintarAcciones = function (e, modo, alPulsar) {
  const mio = e.fase === 'turnos' && e.turno === 0 && !e.espera;
  const listo = t => mio && e.tiro && !JUEGO.falta(e, t, 0) && JUEGO.lugares(e, t, 0).length > 0;
  const costo = t => Object.entries(JUEGO.CONFIG.costos[t]).map(([r, n]) => JUEGO.icono(r).repeat(n)).join('');
  const barra = document.getElementById('acciones');
  const botones = [['dados', 'Tirar dados', mio && !e.tiro], ['camino', 'Camino', listo('camino')],
    ['pueblo', 'Pueblo', listo('pueblo')], ['ciudad', 'Ciudad', listo('ciudad')], ['carta', 'Comprar carta', mio && e.tiro && e.mazo.length > 0 && !JUEGO.falta(e, 'carta', 0)], ['comercio', 'Comerciar', mio && e.tiro], ['fin', 'Terminar turno', mio && e.tiro]]
  const html = lista => lista.map(([id, texto, activo]) => `<button data-id="${id}" class="${id === modo ? 'elegido' : ''}" ${activo ? '' : 'disabled'}>${{ dados: '🎲 ', comercio: '🤝 ', fin: '✅ ' }[id] || ''}${texto}${JUEGO.CONFIG.costos[id] ? `<small>${costo(id)}</small>` : ''}</button>`).join('');
  const turno = document.getElementById('turno'), delTurno = ['dados', 'comercio', 'fin'];
  barra.innerHTML = html(botones.filter(b => !delTurno.includes(b[0])));
  turno.innerHTML = html(delTurno.map(id => botones.find(b => b[0] === id)));
  barra.onclick = turno.onclick = ev => { const b = ev.target.closest('button'); if (b) alPulsar(b.dataset.id); };
};
