// Comercio con el banco, los puertos y entre jugadores.
(function () {
  const J = JUEGO;
  const total = c => Object.values(c).reduce((a, b) => a + b, 0);
  const valido = c => !!c && Object.entries(c).every(([r, n]) =>
    Object.values(J.CONFIG.recursoDe).includes(r) && Number.isInteger(n) && n >= 0);
  const abierto = e => e.fase === 'turnos' && e.tiro && !e.espera;
  const pasar = (de, a, cartas) => { for (const r in cartas) { de[r] -= cartas[r]; a[r] += cartas[r]; } };
  J.tasa = function (e, j, r) {
    const mios = e.tablero.puertos.filter(p => J.geometria.aristas[p.arista].v
      .some(v => e.edificios[v] && e.edificios[v].jugador === j)).map(p => p.tipo);
    return mios.includes(r) ? 2 : mios.includes('3:1') ? 3 : 4;
  };
  function errorBasico(e, j, doy, recibo) {
    if (!valido(doy) || !valido(recibo) || !total(doy) || !total(recibo)) return 'Elige qué das y qué recibes';
    if (Object.keys(doy).some(r => doy[r] && recibo[r])) return 'No puedes cambiar un recurso por el mismo';
    return Object.keys(doy).some(r => doy[r] > e.jugadores[j].mano[r]) ? 'No tienes esas cartas' : null;
  }
  J.errorBanco = function (e, j, doy, recibo) {
    const error = errorBasico(e, j, doy, recibo);
    if (error) return error;
    let derecho = 0;
    for (const r in doy) {
      if (doy[r] % J.tasa(e, j, r)) return 'La cantidad no cuadra con tu tasa';
      derecho += doy[r] / J.tasa(e, j, r);
    }
    if (derecho !== total(recibo)) return 'La cantidad no cuadra con tu tasa';
    return Object.keys(recibo).some(r => recibo[r] > e.banco[r]) ? 'El banco no tiene suficiente' : null;
  };
  J.ordenes.comerciarBanco = function (e, o) {
    const error = !abierto(e) ? 'Ahora no puedes comerciar' : J.errorBanco(e, o.jugador, o.doy, o.recibo);
    if (error) return error;
    pasar(e.jugadores[o.jugador].mano, e.banco, o.doy);
    pasar(e.banco, e.jugadores[o.jugador].mano, o.recibo);
    e.registro.push(e.jugadores[o.jugador].nombre + ' comerció con el banco');
  };
  J.ordenes.proponerTrato = function (e, o) {
    const error = !abierto(e) ? 'Ahora no puedes comerciar' : errorBasico(e, o.jugador, o.doy, o.recibo);
    if (error) return error;
    e.trato = { doy: { ...o.doy }, recibo: { ...o.recibo }, respuestas: {} };
    e.ofertas = (e.ofertas || 0) + 1;
    e.espera = 'respuestas';
  };
  J.ordenes.responderTrato = function (e, o) {
    if (e.espera !== 'respuestas' || !e.orden.includes(o.jugador) || o.jugador === e.turno || o.jugador in e.trato.respuestas) return 'No puedes responder';
    const mano = e.jugadores[o.jugador].mano;
    if (o.acepta && Object.keys(e.trato.recibo).some(r => e.trato.recibo[r] > mano[r])) return 'No tienes esas cartas';
    e.trato.respuestas[o.jugador] = !!o.acepta;
    e.registro.push(e.jugadores[o.jugador].nombre + (o.acepta ? ' acepta el trato' : ' rechaza el trato'));
    if (Object.keys(e.trato.respuestas).length < e.orden.length - 1) return;
    if (Object.values(e.trato.respuestas).includes(true)) e.espera = 'cerrar';
    else { e.trato = null; e.espera = null; }
  };
  J.ordenes.cerrarTrato = function (e, o) {
    if (e.espera !== 'cerrar' || (o.con !== null && e.trato.respuestas[o.con] !== true)) return 'No puedes cerrar ese trato';
    if (o.con !== null) {
      const yo = e.jugadores[o.jugador], otro = e.jugadores[o.con];
      pasar(yo.mano, otro.mano, e.trato.doy);
      pasar(otro.mano, yo.mano, e.trato.recibo);
      e.registro.push(yo.nombre + ' comerció con ' + otro.nombre);
    }
    e.trato = null; e.espera = null;
  };
})();
