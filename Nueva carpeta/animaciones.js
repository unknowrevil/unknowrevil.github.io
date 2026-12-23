// Dados en 3D y piezas que caen.
JUEGO.crearAnimaciones = function (vista) {
  const puntos = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  const caras = [3, 4, 1, 6, 2, 5].map(n => new THREE.MeshStandardMaterial({ roughness: 0.4, map: JUEGO.lienzo(128, 128, g => {
    g.fillStyle = '#f7ead0'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#4a2a14';
    puntos[n].forEach(p => { g.beginPath(); g.arc(32 + (p % 3) * 32, 32 + Math.floor(p / 3) * 32, 12, 0, 7); g.fill(); });
  }) }));
  // Giro necesario para que cada valor quede arriba.
  const q = Math.PI / 2, arriba = [[0, 0], [-q, 0], [0, q], [0, -q], [q, 0], [2 * q, 0]];
  const dados = [0, 1].map(() => {
    const d = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.85), caras);
    d.visible = false; d.castShadow = true; d.rotation.order = 'YXZ'; vista.escena.add(d); return d;
  });
  // Número grande con el total de la tirada.
  const total = document.createElement('div'); total.id = 'total'; total.hidden = true; document.body.appendChild(total);
  let inicio = 0, giroActual = 0, conocidas = null, caidas = [];
  vista.cuadro.push(giro => {
    giroActual = giro;
    const ahora = performance.now(), t = ahora - inicio, k = Math.min(1, t / 1200), r = (1 - k) * (1 - k);
    total.hidden = !dados[0].visible || t < 1300;
    dados.forEach(d => {
      if (!d.visible) return;
      if (t > 3500) { d.visible = false; return; }
      const u = d.userData, [x, z] = arriba[u.valor - 1];
      d.rotation.set(x + r * 14, u.yaw + r * 6, z + r * 11);
      // Entra volando, rebota 3 veces y queda quieto sobre la isla.
      d.position.set(u.x + u.dx * r, 0.85 + 3.5 * r + Math.abs(Math.sin(k * Math.PI * 3)) * (1 - k) * 1.5, u.z + u.dz * r);
    });
    caidas = caidas.filter(c => {
      const p = Math.min(1, (ahora - c.t) / 450);
      c.objeto.position.y = c.y + (1 - p) * (1 - p) * 1.5;
      return p < 1;
    });
  });
  return {
    tirar(valores) {
      inicio = performance.now();
      const s = Math.sin(giroActual), c = Math.cos(giroActual);
      total.textContent = valores[0] + valores[1];
      total.hidden = true;
      dados.forEach((d, i) => {
        const lado = (i - 0.5) * 1.5 + Math.random() * 0.4 - 0.2, frente = 0.6 + Math.random() * 0.8;
        d.userData = { valor: valores[i], yaw: giroActual + Math.random() - 0.5,
          x: s * frente + c * lado, z: c * frente - s * lado, dx: s * 4 + c * lado, dz: c * 4 - s * lado };
        d.visible = true;
      });
    },
    // Los bots esperan a que se vea la tirada.
    espera() { return Math.max(900, inicio ? inicio + 2400 - performance.now() : 0); },
    piezas(grupo) {
      grupo.children.forEach(o => {
        if (conocidas && !conocidas.has(o.userData.id)) caidas.push({ objeto: o, y: o.position.y, t: performance.now() });
      });
      conocidas = new Set(grupo.children.map(o => o.userData.id));
    },
    reiniciar() { inicio = 0; total.hidden = true; conocidas = null; caidas = []; dados.forEach(d => { d.visible = false; }); }
  };
};
