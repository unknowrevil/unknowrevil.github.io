// Cámara, luces, mar y marco de madera.
JUEGO.crearEscena = function () {
  const render = new THREE.WebGLRenderer({ antialias: true });
  render.setPixelRatio(Math.min(devicePixelRatio, 2));
  render.shadowMap.enabled = true; render.shadowMap.type = THREE.PCFSoftShadowMap;
  document.body.appendChild(render.domElement);
  const escena = new THREE.Scene(); escena.background = new THREE.Color('#21566b');
  const camara = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  escena.add(new THREE.HemisphereLight('#fff6e0', '#4a3a2a', 0.75));
  const sol = new THREE.DirectionalLight('#ffe2b0', 0.75);
  sol.position.set(5, 9, 4); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 });
  escena.add(sol);
  function disco(radio, alto, lados, y, material) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(radio, radio, alto, lados), material);
    m.position.y = y; m.receiveShadow = true; escena.add(m); return m;
  }
  disco(11, 0.3, 64, -0.62, JUEGO.madera('#6d4326', '#38200f', 3));
  disco(5.9, 0.2, 6, -0.38, JUEGO.madera('#b07a43', '#6b4020', 2)).rotation.y = Math.PI / 6;
  disco(5.55, 0.12, 6, -0.27, new THREE.MeshStandardMaterial({ color: '#2f86a6', roughness: 0.3 })).rotation.y = Math.PI / 6;

  let giro = 0, alto = 0.95, dist = 14.5, arrastre = null;
  const lienzo = render.domElement;
  lienzo.onpointerdown = e => { arrastre = e; lienzo.setPointerCapture(e.pointerId); };
  lienzo.onpointerup = () => { arrastre = null; };
  lienzo.onpointermove = e => {
    if (!arrastre) return;
    giro -= (e.clientX - arrastre.clientX) * 0.006;
    alto = Math.min(1.5, Math.max(0.45, alto + (e.clientY - arrastre.clientY) * 0.005));
    arrastre = e;
  };
  lienzo.addEventListener('wheel', e => { dist = Math.min(22, Math.max(7, dist + e.deltaY * 0.01)); });
  const ajustar = () => {
    render.setSize(innerWidth, innerHeight);
    camara.aspect = innerWidth / innerHeight; camara.updateProjectionMatrix();
  };
  addEventListener('resize', ajustar); ajustar();
  const giratorias = [], cuadro = [];
  render.setAnimationLoop(() => {
    if (document.body.classList.contains('enmenu')) giro += 0.0015; // la isla gira en el menú
    camara.position.set(Math.sin(giro) * Math.cos(alto) * dist, Math.sin(alto) * dist, Math.cos(giro) * Math.cos(alto) * dist);
    camara.lookAt(0, 0, 0);
    giratorias.forEach(f => { f.rotation.y = Math.PI / 2 + giro; });
    cuadro.forEach(f => f(giro));
    render.render(escena, camara);
  });
  return { escena, giratorias, camara, lienzo, cuadro };
};
