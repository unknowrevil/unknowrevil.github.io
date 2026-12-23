// Cómo comercian los bots: buscan lo que les falta para su próxima obra.
(function () {
  const J = JUEGO;
  const meta = (e, j) => J.iaMeta(e, j);
  const sobra = (e, j, costo, r) => e.jugadores[j].mano[r] - (costo[r] || 0);
  J.botResponde = function (e, j) {
    const costo = meta(e, j), t = e.trato, suma = c => Object.values(c).reduce((a, b) => a + b, 0);
    // No ayuda a quien está por ganar.
    return J.puntos(e, e.turno) < 8 && suma(t.doy) >= suma(t.recibo)
      && Object.keys(t.recibo).every(r => !t.recibo[r] || sobra(e, j, costo, r) >= t.recibo[r])
      && Object.keys(t.doy).some(r => t.doy[r] && sobra(e, j, costo, r) < 0);
  };
  J.botTrato = function (e, j) {
    const costo = meta(e, j), recursos = Object.keys(e.banco);
    const falta = recursos.find(r => sobra(e, j, costo, r) < 0);
    if (!falta) return null;
    const banco = recursos.find(r => sobra(e, j, costo, r) >= J.tasa(e, j, r));
    if (banco && e.banco[falta]) return { tipo: 'comerciarBanco', jugador: j, doy: { [banco]: J.tasa(e, j, banco) }, recibo: { [falta]: 1 } };
    const doy = recursos.find(r => sobra(e, j, costo, r) > 0);
    return doy && !e.ofertas ? { tipo: 'proponerTrato', jugador: j, doy: { [doy]: 1 }, recibo: { [falta]: 1 } } : null;
  };
})();
