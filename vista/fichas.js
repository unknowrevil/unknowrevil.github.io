// Fichas de número y puertos.
(function () {
  const disco = new THREE.CylinderGeometry(0.31, 0.33, 0.1, 32);
  JUEGO.crearFicha = function (n) {
    const cara = JUEGO.lienzo(256, 256, g => {
      g.fillStyle = '#f3ddaf'; g.fillRect(0, 0, 256, 256);
      g.fillStyle = g.strokeStyle = (n === 6 || n === 8) ? '#b3261e' : '#3b2412';
      g.textAlign = 'center'; g.font = 'bold 128px Georgia'; g.fillText(n, 128, 154);
      const puntos = 6 - Math.abs(7 - n);
      for (let i = 0; i < puntos; i++) {
        g.beginPath(); g.arc(128 + (i - (puntos - 1) / 2) * 30, 200, 11, 0, 7); g.fill();
      }
    });
    const borde = JUEGO.mat('#b98a52');
    const m = new THREE.Mesh(disco, [borde, new THREE.MeshStandardMaterial({ map: cara, roughness: 0.7 }), borde]);
    m.castShadow = true; return m;
  };
  JUEGO.crearPuerto = function (puerto) {
    const Geo = JUEGO.geometria, e = Geo.aristas[puerto.arista], h = Geo.hexes[e.hexes[0]];
    const [a, b] = e.v.map(i => Geo.vertices[i]);
    const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2;
    const px = mx + (mx - h.x) * 0.85, pz = mz + (mz - h.z) * 0.85;
    const g = new THREE.Group();
    [a, b].forEach(v => {
      const tabla = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, Math.hypot(px - v.x, pz - v.z)), JUEGO.mat('#8a5a30'));
      tabla.position.set((px + v.x) / 2, -0.08, (pz + v.z) / 2);
      tabla.lookAt(px, -0.08, pz); g.add(tabla);
    });
    const texto = puerto.tipo === '3:1' ? '3:1' : '2:1 ' + puerto.tipo;
    const cartel = new THREE.Sprite(new THREE.SpriteMaterial({ map: JUEGO.lienzo(256, 96, c => {
      c.fillStyle = '#6a4224'; c.fillRect(0, 0, 256, 96);
      c.strokeStyle = '#e8c583'; c.lineWidth = 8; c.strokeRect(4, 4, 248, 88);
      c.fillStyle = '#f9e8c4'; c.textAlign = 'center'; c.font = 'bold 40px Georgia'; c.fillText(texto, 128, 62);
    }) }));
    cartel.position.set(px, 0.24, pz); cartel.scale.set(0.9, 0.34, 1); g.add(cartel);
    return g;
  };
})();
