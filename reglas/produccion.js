// Dados, reparto de recursos y fin de turno.
(function () {
  const J = JUEGO;
  J.repartir = function (e, suma) {
    const pide = {};
    J.geometria.hexes.forEach(h => {
      const c = e.tablero.casillas[h.id];
      if (c.numero !== suma || e.tablero.ladron === h.id) return;
      const r = J.CONFIG.recursoDe[c.terreno];
      h.vertices.forEach(v => {
        const casa = e.edificios[v];
        if (!casa) return;
        pide[r] = pide[r] || {};
        pide[r][casa.jugador] = (pide[r][casa.jugador] || 0) + (casa.tipo === 'ciudad' ? 2 : 1);
      });
    });
    for (const r in pide) {
      const quienes = Object.keys(pide[r]);
      const total = quienes.reduce((t, j) => t + pide[r][j], 0);
      // Si el banco no alcanza y son varios, nadie recibe.
      if (total > e.banco[r] && quienes.length > 1) { e.registro.push('El banco no alcanza: nadie recibe ' + r); continue; }
      quienes.forEach(j => {
        const n = Math.min(pide[r][j], e.banco[r]);
        if (!n) return;
        e.jugadores[j].mano[r] += n; e.banco[r] -= n;
        e.registro.push(e.jugadores[j].nombre + ' recibe ' + n + ' ' + r);
      });
    }
  };
  J.ordenes.tirarDados = function (e) {
    if (e.fase !== 'turnos' || e.tiro || e.espera) return 'Ahora no puedes tirar';
    e.dados = [0, 1].map(() => 1 + Math.floor(J.azarDe(e) * 6));
    e.tiro = true;
    (e.tiradas = e.tiradas || []).push(e.dados[0] + e.dados[1]);
    const suma = e.dados[0] + e.dados[1];
    e.registro.push(e.jugadores[e.turno].nombre + ' sacó ' + suma);
    if (e.ultimoRobo && (e.ultimoRobo.a === e.turno || e.ultimoRobo.de === e.turno)) delete e.ultimoRobo;
    if (suma === 7) J.salioSiete(e); else J.repartir(e, suma);
  };
  J.ordenes.terminarTurno = function (e) {
    if (e.fase !== 'turnos' || !e.tiro || e.espera) return 'Primero tira los dados';
    const quien = e.jugadores[e.turno];
    quien.cartas.push(...quien.nuevas); quien.nuevas = []; e.jugoCarta = false;
    e.turno = e.orden[(e.orden.indexOf(e.turno) + 1) % e.orden.length];
    e.tiro = false; e.ofertas = 0;
  };
})();
