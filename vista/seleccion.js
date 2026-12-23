// Marcas brillantes donde puedes construir, y clics.
JUEGO.crearSeleccion = function (vista, alElegir) {
  const grupo = new THREE.Group(); vista.escena.add(grupo);
  const punto = new THREE.CylinderGeometry(0.16, 0.16, 0.08, 20);
  const barra = new THREE.BoxGeometry(0.17, 0.08, 0.6);
  const disco = new THREE.CylinderGeometry(0.5, 0.5, 0.03, 32);
  const luz = () => new THREE.MeshBasicMaterial({ color: '#fff3a8', transparent: true, opacity: 0.6 });
  const rayo = new THREE.Raycaster(), raton = new THREE.Vector2();
  let inicio = null;
  function bajo(ev) {
    raton.set(ev.clientX / innerWidth * 2 - 1, 1 - ev.clientY / innerHeight * 2);
    rayo.setFromCamera(raton, vista.camara);
    const toque = rayo.intersectObjects(grupo.children)[0];
    return toque && toque.object;
  }
  vista.lienzo.addEventListener('pointerdown', ev => { inicio = [ev.clientX, ev.clientY]; });
  vista.lienzo.addEventListener('pointerup', ev => {
    if (!inicio || Math.hypot(ev.clientX - inicio[0], ev.clientY - inicio[1]) > 5) return;
    const m = bajo(ev); if (m) alElegir(m.userData.id);
  });
  vista.lienzo.addEventListener('pointermove', ev => {
    const m = bajo(ev);
    grupo.children.forEach(c => { c.material.opacity = c.userData.luz[c === m ? 1 : 0]; });
  });
  return function mostrar(tipo, ids) {
    grupo.clear();
    ids.forEach(id => {
      const m = new THREE.Mesh(tipo === 'camino' ? barra : tipo === 'casilla' ? disco : punto, luz());
      m.userData.luz = tipo === 'casilla' ? [0.25, 0.55] : [0.6, 1];
      m.material.opacity = m.userData.luz[0];
      if (tipo === 'casilla') { const h = JUEGO.geometria.hexes[id]; m.position.set(h.x, 0.22, h.z); }
      else if (tipo !== 'camino') { const p = JUEGO.geometria.vertices[id]; m.position.set(p.x, tipo === 'ciudad' ? 0.48 : 0.07, p.z); }
      else JUEGO.ubicarArista(m, id, 0.07);
      m.userData.id = id; grupo.add(m);
    });
  };
};
