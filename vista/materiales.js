// Colores y madera pintada por código.
(function () {
  const cache = {};
  JUEGO.mat = color => cache[color] || (cache[color] =
    new THREE.MeshStandardMaterial({ color, roughness: 0.75, flatShading: true }));
  JUEGO.lienzo = function (w, h, pintar) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    pintar(c.getContext('2d'));
    const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t;
  };
  JUEGO.madera = function (base, veta, repetir) {
    const t = JUEGO.lienzo(256, 256, g => {
      g.fillStyle = base; g.fillRect(0, 0, 256, 256);
      g.strokeStyle = veta;
      for (let i = 0; i < 70; i++) {
        const y = Math.random() * 256;
        g.globalAlpha = 0.15 + Math.random() * 0.35; g.lineWidth = 1 + Math.random() * 3;
        g.beginPath(); g.moveTo(0, y);
        g.bezierCurveTo(80, y + 9, 170, y - 9, 256, y); g.stroke();
      }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repetir, repetir);
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 });
  };
})();
