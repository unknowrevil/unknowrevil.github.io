// Sonidos creados por código.
(function () {
  let ctx = null, activo = true;
  try { activo = localStorage.getItem('sonido') !== 'no'; } catch (x) {}
  const boton = document.getElementById('sonido');
  const rotulo = () => { boton.textContent = activo ? 'Sonido: sí' : 'Sonido: no'; };
  boton.onclick = () => { activo = !activo; rotulo(); try { localStorage.setItem('sonido', activo ? 'si' : 'no'); } catch (x) {} };
  rotulo();
  addEventListener('pointerdown', () => { ctx = ctx || new AudioContext(); ctx.resume(); });
  function nota(f, dur, cuando, tipo = 'sine', vol = 0.14) {
    const t = ctx.currentTime + cuando, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo; o.frequency.value = f;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + dur);
  }
  const melodia = (notas, paso) => notas.forEach((f, i) => nota(f, 0.3, i * paso, 'triangle'));
  JUEGO.sonarOrden = function (e, o) {
    if (!activo || !ctx) return;
    if (e.fase === 'fin') return melodia([523, 659, 784, 1047, 784, 1047], 0.16);
    if (o.tipo === 'tirarDados') {
      for (let i = 0; i < 7; i++) nota(180 + Math.random() * 400, 0.05, i * 0.11, 'square', 0.06);
      if (e.dados[0] + e.dados[1] === 7) nota(98, 0.8, 0.85, 'sawtooth', 0.1);
    } else if (/^(poner|construir)/.test(o.tipo)) { nota(190, 0.1, 0.35, 'triangle', 0.25); nota(120, 0.15, 0.45, 'triangle', 0.2); }
    else if (/Ladron|robar/.test(o.tipo)) melodia([220, 165], 0.18);
    else if (/Trato|Banco/.test(o.tipo)) melodia([988, 1319], 0.08);
    else if (/Carta/.test(o.tipo)) melodia([659, 880, 1175], 0.07);
    else if (o.tipo === 'terminarTurno' && e.turno === 0) melodia([587, 880], 0.14);
  };
})();
