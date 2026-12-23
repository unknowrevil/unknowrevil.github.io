// Toques propios: ambiente del tablero y estadísticas. Se apagan en config.js.
(function () {
  const C = JUEGO.CONFIG.toques;
  const ambientes = { 'Día': ['#21566b', 0.75, 0.75, '#ffe2b0'], 'Atardecer': ['#6b3d4a', 0.6, 0.8, '#ff9a55'], 'Noche': ['#0c1b30', 0.4, 0.3, '#9fb8ff'] };
  let caja = null;
  JUEGO.iniciarToques = function (vista) {
    if (C.aspectos) {
      const lista = document.createElement('select');
      lista.innerHTML = Object.keys(ambientes).map(n => `<option>${n}</option>`).join('');
      lista.onchange = () => {
        const [fondo, cielo, sol, color] = ambientes[lista.value];
        vista.escena.background.set(fondo);
        vista.escena.traverse(o => {
          if (o.isHemisphereLight) o.intensity = cielo;
          if (o.isDirectionalLight) { o.intensity = sol; o.color.set(color); }
        });
      };
      document.getElementById('ambiente').append(lista);
    }
    if (C.estadisticas) {
      const boton = document.createElement('button');
      caja = document.createElement('div'); caja.id = 'barras'; caja.hidden = true;
      boton.textContent = 'Estadísticas';
      boton.onclick = () => { caja.hidden = !caja.hidden; };
      document.getElementById('barra').append(boton, caja);
    }
  };
  JUEGO.pintarEstadisticas = function (e) {
    if (!caja) return;
    const n = Array(13).fill(0);
    (e.tiradas || []).forEach(s => n[s]++);
    const max = Math.max(1, ...n);
    caja.innerHTML = n.slice(2).map((v, i) => `<span title="${v} veces"><em style="height:${v / max * 60}px"></em>${i + 2}</span>`).join('');
  };
})();
