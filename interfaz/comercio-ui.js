// Ventana de comercio: armar, responder y cerrar tratos.
JUEGO.pintarComercio = function (e, jugar, abierto, cerrar) {
  const J = JUEGO, caja = document.getElementById('trato'), t = e.trato, mano = e.jugadores[0].mano;
  const texto = c => Object.entries(c).filter(x => x[1]).map(([r, n]) => n + ' ' + r).join(' y ');
  caja.hidden = false;
  if (e.espera === 'respuestas' && J.quienActua(e) === 0) {
    const puede = Object.keys(t.recibo).every(r => t.recibo[r] <= mano[r]);
    caja.innerHTML = `<h2>${e.jugadores[e.turno].nombre} propone un trato</h2><p>Recibes ${texto(t.doy)}<br>Entregas ${texto(t.recibo)}</p>
      <button data-a="1" ${puede ? '' : 'disabled'}>Aceptar</button> <button data-a="0">Rechazar</button>`;
    caja.onclick = ev => { const a = ev.target.dataset.a; if (a) jugar({ tipo: 'responderTrato', jugador: 0, acepta: a === '1' }); };
  } else if (e.espera === 'cerrar' && e.turno === 0) {
    caja.innerHTML = '<h2>Aceptaron tu oferta</h2>' + e.orden.filter(i => t.respuestas[i])
      .map(i => `<button data-c="${i}">Cambiar con ${e.jugadores[i].nombre}</button>`).join(' ') + ' <button data-c="no">Cancelar</button>';
    caja.onclick = ev => { const c = ev.target.dataset.c; if (c) jugar({ tipo: 'cerrarTrato', jugador: 0, con: c === 'no' ? null : +c }); };
  } else if (abierto && e.turno === 0 && e.tiro && !e.espera) {
    const cero = () => Object.fromEntries(Object.keys(mano).map(r => [r, 0]));
    const lados = { doy: cero(), recibo: cero() };
    const control = (l, r) => `<button data-l="${l}" data-r="${r}" data-d="-1">−</button> <b>${lados[l][r]}</b> <button data-l="${l}" data-r="${r}" data-d="1">+</button>`;
    const hay = l => Object.values(lados[l]).some(n => n);
    const pintar = () => {
      caja.innerHTML = '<h2>Comerciar</h2><table><tr><th></th><th>Das</th><th>Recibes</th></tr>' + Object.keys(mano).map(r =>
        `<tr><td>${r} (${mano[r]}), banco ${J.tasa(e, 0, r)}:1</td><td>${control('doy', r)}</td><td>${control('recibo', r)}</td></tr>`).join('')
        + `</table><button data-x="comerciarBanco" ${J.errorBanco(e, 0, lados.doy, lados.recibo) ? 'disabled' : ''}>Cambiar con el banco</button>
        <button data-x="proponerTrato" ${hay('doy') && hay('recibo') ? '' : 'disabled'}>Ofrecer a los bots</button> <button data-x="salir">Cerrar</button>`;
    };
    caja.onclick = ev => {
      const d = ev.target.dataset;
      if (d.x === 'salir') return cerrar();
      if (d.x) return jugar({ tipo: d.x, jugador: 0, doy: lados.doy, recibo: lados.recibo });
      if (!d.r) return;
      const n = lados[d.l][d.r] + Number(d.d), otro = d.l === 'doy' ? 'recibo' : 'doy';
      if (n >= 0 && !(n && lados[otro][d.r]) && (d.l === 'recibo' || n <= mano[d.r])) lados[d.l][d.r] = n;
      pintar();
    };
    pintar();
  } else caja.hidden = true;
};
