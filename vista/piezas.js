// Pueblos y caminos.
(function () {
  const muro = new THREE.BoxGeometry(0.22, 0.14, 0.26);
  const techo = new THREE.CylinderGeometry(0.16, 0.16, 0.29, 3);
  techo.rotateX(-Math.PI / 2);
  const tramo = new THREE.BoxGeometry(0.11, 0.09, 0.66);
  function malla(geo, color) {
    const m = new THREE.Mesh(geo, JUEGO.mat(color)); m.castShadow = m.receiveShadow = true; return m;
  }
  JUEGO.ubicarArista = function (objeto, arista, y) {
    const [a, b] = JUEGO.geometria.aristas[arista].v.map(i => JUEGO.geometria.vertices[i]);
    objeto.position.set((a.x + b.x) / 2, y, (a.z + b.z) / 2);
    objeto.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
  };
  const capa = new THREE.ConeGeometry(0.15, 0.44, 12), cabeza = new THREE.SphereGeometry(0.085, 12, 10);
  JUEGO.dibujarPiezas = function (e) {
    const g = new THREE.Group();
    for (const a in e.caminos) {
      const m = malla(tramo, e.jugadores[e.caminos[a]].color);
      JUEGO.ubicarArista(m, +a, 0.03); m.userData.id = 'c' + a; g.add(m);
    }
    for (const v in e.edificios) {
      const color = e.jugadores[e.edificios[v].jugador].color, p = JUEGO.geometria.vertices[v];
      const casa = new THREE.Group(), base = malla(muro, color), tejado = malla(techo, color);
      base.position.y = 0.07; tejado.position.y = 0.22; casa.add(base, tejado);
      if (e.edificios[v].tipo === 'ciudad') {
        const torre = malla(muro, color), punta = malla(techo, color);
        torre.scale.set(0.8, 2.3, 0.6); torre.position.set(-0.17, 0.16, 0);
        punta.scale.set(0.75, 0.9, 0.65); punta.position.set(-0.17, 0.37, 0);
        casa.add(torre, punta); casa.scale.setScalar(1.15);
      }
      casa.position.set(p.x, 0, p.z); casa.userData.id = 'e' + v + e.edificios[v].tipo; g.add(casa);
    }
    const h = JUEGO.geometria.hexes[e.tablero.ladron];
    const cuerpo = malla(capa, '#2b2630'), testa = malla(cabeza, '#2b2630');
    cuerpo.position.set(h.x + 0.4, 0.22, h.z + 0.1); testa.position.set(h.x + 0.4, 0.47, h.z + 0.1);
    cuerpo.userData.id = 'l' + e.tablero.ladron; testa.userData.id = 't' + e.tablero.ladron;
    g.add(cuerpo, testa);
    return g;
  };
})();
