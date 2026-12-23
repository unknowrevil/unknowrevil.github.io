// La única puerta de entrada de jugadas (personas, bots y red).
JUEGO.ordenes = {};
JUEGO.aplicarOrden = function (estado, orden) {
  const no = error => ({ ok: false, error });
  if (!orden || !Object.prototype.hasOwnProperty.call(JUEGO.ordenes, orden.tipo)) return no('Orden desconocida');
  if (estado.fase === 'fin') return no('La partida terminó');
  if (!['descartar', 'responderTrato'].includes(orden.tipo) && orden.jugador !== estado.turno) return no('No es tu turno');
  const error = JUEGO.ordenes[orden.tipo](estado, orden);
  if (error) return no(error);
  if (/^(construir|jugarCarta)/.test(orden.tipo)) JUEGO.actualizarPremios(estado);
  JUEGO.revisarVictoria(estado);
  return { ok: true };
};
