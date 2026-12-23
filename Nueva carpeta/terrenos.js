// Cada terreno en 3D. El centro queda libre para la ficha del número.
(function () {
  const G = {
    cil: new THREE.CylinderGeometry(1, 1, 1, 7), cono: new THREE.ConeGeometry(1, 1, 7),
    bola: new THREE.IcosahedronGeometry(1, 1), roca: new THREE.DodecahedronGeometry(1),
    caja: new THREE.BoxGeometry(1, 1, 1)
  };
  function pieza(grupo, geo, color, x, y, z, sx, sy, sz) {
    const m = new THREE.Mesh(G[geo], JUEGO.mat(color));
    m.position.set(x, y, z); m.scale.set(sx, sy, sz);
    m.castShadow = m.receiveShadow = true; grupo.add(m); return m;
  }
  // Puntos repartidos en un anillo alrededor del centro.
  function anillo(n, radio, hacer) {
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + Math.random() * 0.25, r = radio + (Math.random() - 0.5) * 0.1;
      hacer(Math.cos(a) * r, Math.sin(a) * r, i);
    }
  }
  function grupo(padre, x, y, z) {
    const o = new THREE.Group(); o.position.set(x, y, z); padre.add(o); return o;
  }
  // Cada loseta guarda sus animaciones: f(segundos).
  const mover = (g, f) => g.userData.anim.push(f);
  const azar = (a, b) => a + Math.random() * (b - a);

  function arbol(g, x, z, pino) {
    const s = azar(0.8, 1.25), fase = x * 4 + z * 3;
    pieza(g, 'cil', '#6b4226', x, 0.08 * s, z, 0.028, 0.16 * s, 0.028);
    const copa = grupo(g, x, 0.13 * s, z);
    if (pino) ['#1c5631', '#27703d', '#358a4a'].forEach((c, i) =>
      pieza(copa, 'cono', c, 0, (0.06 + i * 0.09) * s, 0, (0.14 - i * 0.033) * s, 0.16 * s, (0.14 - i * 0.033) * s));
    else [['#3f8f3c', 0, 0.09, 0, 0.11], ['#57a845', 0.07, 0.13, 0.03, 0.075], ['#4b9a3f', -0.07, 0.12, -0.02, 0.08], ['#72bd50', 0, 0.19, 0, 0.075]]
      .forEach(([c, dx, dy, dz, r]) => pieza(copa, 'bola', c, dx * s, dy * s, dz * s, r * s, r * s, r * s));
    mover(g, t => { copa.rotation.z = Math.sin(t * 1.6 + fase) * 0.09; copa.rotation.x = Math.sin(t * 1.1 + fase) * 0.05; });
  }
  function pajaro(g, i) {
    const p = grupo(g, 0, 0, 0), color = i ? '#f4f1e8' : '#2f3b52';
    pieza(p, 'bola', color, 0, 0, 0, 0.045, 0.022, 0.022);
    pieza(p, 'bola', '#f0a030', 0.048, 0, 0, 0.014, 0.01, 0.01);
    const alas = [-1, 1].map(l => {
      const a = grupo(p, 0, 0, 0); pieza(a, 'caja', color, 0, 0, l * 0.05, 0.035, 0.006, 0.09); a.userData.l = l; return a;
    });
    const r = azar(0.4, 0.65), v = azar(0.6, 0.9), f = i * 3 + azar(0, 2);
    mover(g, t => {
      const a = t * v + f;
      p.position.set(Math.cos(a) * r, 0.68 + Math.sin(t * 2 + f) * 0.06, Math.sin(a) * r);
      p.rotation.y = -a - Math.PI / 2;
      alas.forEach(al => { al.rotation.x = -al.userData.l * Math.sin(t * 11 + f) * 0.7; });
    });
  }
  function oveja(g, a0, i) {
    const o = grupo(g, 0, 0, 0);
    [[0, 0.13, 0, 0.1], [-0.05, 0.15, 0, 0.075], [0.04, 0.155, 0, 0.072]].forEach(([x, y, z, r]) =>
      pieza(o, 'bola', '#f8f4e8', x, y, z, r, r * 0.85, r * 0.9));
    const cuello = grupo(o, 0.075, 0.15, 0);
    pieza(cuello, 'bola', '#3a2d24', 0.06, 0.02, 0, 0.048, 0.042, 0.036);
    [-0.035, 0.035].forEach(z => pieza(cuello, 'bola', '#3a2d24', 0.04, 0.05, z, 0.014, 0.01, 0.022));
    pieza(cuello, 'bola', '#f8f4e8', 0.04, 0.062, 0, 0.026, 0.02, 0.026);
    const patas = [-0.05, 0.05].flatMap(x => [-0.04, 0.04].map(z => pieza(o, 'cil', '#3a2d24', x, 0.04, z, 0.012, 0.08, 0.012)));
    const fase = i * 2.7 + azar(0, 2), r = 0.57;
    mover(g, t => {
      // Camina 4 s y luego pasta 5 s; en la siguiente vuelta regresa.
      const n = Math.floor((t + fase) / 9), c = (t + fase) % 9, k = Math.min(1, c / 4), ida = n % 2 === 0;
      const p = k * k * (3 - 2 * k), a = a0 + (ida ? p : 1 - p) * 0.55;
      o.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
      o.rotation.y = -a - Math.PI / 2 + (ida ? 0 : Math.PI);
      patas.forEach((m, j) => { m.rotation.z = c < 4 ? Math.sin(t * 10 + (j % 3 ? Math.PI : 0)) * 0.4 : 0; });
      cuello.rotation.z = c < 4.3 ? 0 : -1.05 + Math.sin(t * 9) * 0.1;
    });
  }
  function molino(g, x, z) {
    pieza(g, 'cil', '#e9dcc0', x, 0.17, z, 0.09, 0.34, 0.09);
    pieza(g, 'cono', '#a8432c', x, 0.41, z, 0.13, 0.15, 0.13);
    pieza(g, 'caja', '#5a3820', x, 0.06, z + 0.085, 0.045, 0.1, 0.02);
    const aspas = grupo(g, x, 0.33, z + 0.12);
    pieza(aspas, 'bola', '#5a3820', 0, 0, 0, 0.028, 0.028, 0.028);
    for (let i = 0; i < 4; i++) {
      const a = grupo(aspas, 0, 0, 0); a.rotation.z = i * Math.PI / 2;
      pieza(a, 'caja', '#5a3820', 0, 0.13, 0, 0.014, 0.25, 0.012);
      pieza(a, 'caja', '#fbf4df', 0.035, 0.15, 0, 0.06, 0.18, 0.008);
    }
    mover(g, t => { aspas.rotation.z = -t * 1.3; });
  }
  // Personita con pico que golpea hacia +x.
  function minero(g, x, z, mira, i) {
    const p = grupo(g, x, 0, z); p.rotation.y = mira;
    [-0.022, 0.022].forEach(d => pieza(p, 'caja', '#2e3a55', 0, 0.035, d, 0.028, 0.07, 0.028));
    pieza(p, 'caja', i ? '#c9472f' : '#2f78b8', 0, 0.11, 0, 0.055, 0.085, 0.08);
    pieza(p, 'bola', '#e8b48a', 0, 0.185, 0, 0.033, 0.033, 0.033);
    pieza(p, 'bola', '#ffc926', 0, 0.208, 0, 0.042, 0.026, 0.042);
    const brazo = grupo(p, 0.02, 0.14, 0);
    pieza(brazo, 'caja', '#8a5a30', 0.06, 0, 0, 0.12, 0.014, 0.014);
    pieza(brazo, 'caja', '#d7dbe2', 0.12, 0, 0, 0.022, 0.09, 0.022);
    const chispa = pieza(p, 'roca', '#ffe27a', 0.15, 0.08, 0, 0.022, 0.022, 0.022);
    mover(g, t => {
      const c = (t * 1.4 + i * 0.5) % 1;
      brazo.rotation.z = c < 0.75 ? -0.5 + c / 0.75 * 1.8 : 1.3 - (c - 0.75) / 0.25 * 1.8;
      chispa.visible = c < 0.15; chispa.position.y = 0.08 + c * 0.4;
    });
  }
  const crear = {
    bosque(g) {
      anillo(11, 0.68, (x, z, i) => arbol(g, x, z, i % 3 !== 0));
      anillo(6, 0.47, (x, z, i) => arbol(g, x, z, i % 2 === 0));
      pajaro(g, 0); pajaro(g, 1);
    },
    pasto(g) {
      for (let i = 0; i < 4; i++) oveja(g, i * Math.PI / 2, i);
      anillo(22, 0.73, (x, z, i) => {
        pieza(g, 'cono', i % 2 ? '#5e9a35' : '#71ad3c', x, 0.03, z, 0.028, 0.07, 0.028);
        if (i % 5 === 0) pieza(g, 'bola', i % 2 ? '#fff' : '#ffd23f', x * 0.92, 0.02, z * 0.92, 0.022, 0.018, 0.022);
      });
    },
    campo(g) {
      const mx = -0.4, mz = -0.45;
      molino(g, mx, mz);
      for (let x = -0.72; x <= 0.73; x += 0.16) for (let z = -0.72; z <= 0.73; z += 0.16) {
        const d = Math.hypot(x, z);
        if (d < 0.4 || d > 0.8 || Math.hypot(x - mx, z - mz) < 0.26) continue;
        const mata = grupo(g, x, 0, z);
        [[-0.035, -0.02], [0.035, -0.03], [0, 0.035]].forEach(([dx, dz]) => {
          pieza(mata, 'cil', '#c99a2e', dx, 0.07, dz, 0.007, 0.14, 0.007);
          pieza(mata, 'bola', '#f6cf4a', dx, 0.165, dz, 0.022, 0.05, 0.022);
        });
        mover(g, t => { mata.rotation.z = Math.sin(t * 2.2 - x * 5 - z * 3) * 0.22; });
      }
    },
    colina(g) {
      // Cantera en escalones.
      [['#a8482a', 0.46, 0.07, 0.3], ['#c05a33', 0.34, 0.14, 0.22], ['#d96f41', 0.2, 0.21, 0.13]].forEach(([c, an, al, fo], i) =>
        pieza(g, 'caja', c, -0.05, al / 2, -0.62 + (0.3 - fo) / 2 - i * 0.005, an + 0.12, al, fo));
      // Pilas de ladrillos.
      [[-0.55, 0.15], [-0.3, 0.55]].forEach(([x, z]) => {
        for (let f = 0; f < 3; f++) for (let k = 0; k < 3 - f; k++)
          pieza(g, 'caja', (f + k) % 2 ? '#c4532c' : '#e0784a', x + (k - (2 - f) / 2) * 0.105, 0.028 + f * 0.053, z, 0.095, 0.047, 0.065);
      });
      // Horno con humo.
      const hx = 0.52, hz = 0.22;
      pieza(g, 'bola', '#8f3f27', hx, 0.02, hz, 0.19, 0.2, 0.19);
      pieza(g, 'cil', '#7a3420', hx + 0.06, 0.26, hz, 0.04, 0.2, 0.04);
      pieza(g, 'caja', '#ffb12e', hx - 0.02, 0.05, hz + 0.18, 0.07, 0.08, 0.03);
      for (let i = 0; i < 3; i++) {
        const humo = pieza(g, 'bola', '#eee7dc', hx, 0, hz, 0.03, 0.03, 0.03);
        mover(g, t => {
          const c = (t * 0.45 + i / 3) % 1;
          humo.position.set(hx + 0.06 + c * 0.14, 0.38 + c * 0.42, hz);
          humo.scale.setScalar(Math.sin(c * Math.PI) * 0.065 + 0.008);
        });
      }
      anillo(9, 0.74, (x, z) => pieza(g, 'roca', '#a9502f', x, 0.02, z, 0.045, 0.035, 0.045));
      minero(g, 0.14, -0.36, Math.PI / 2 + 0.3, 1);
    },
    montana(g) {
      [[-0.34, -0.5, 0.56], [0.14, -0.6, 0.42], [-0.62, -0.1, 0.36], [0.57, -0.28, 0.32]].forEach(([x, z, h]) => {
        pieza(g, 'cono', '#6f727b', x, h / 2, z, h * 0.48, h, h * 0.48);
        pieza(g, 'cono', '#f7f9fa', x, h * 0.83, z, h * 0.168, h * 0.35, h * 0.168);
        pieza(g, 'roca', '#868a94', x + 0.11, 0.06, z + 0.1, 0.11, 0.1, 0.1).rotation.set(x * 9, z * 7, 0);
      });
      // Entrada de la mina.
      pieza(g, 'roca', '#7b7e88', -0.45, 0.07, 0.45, 0.18, 0.17, 0.14);
      pieza(g, 'caja', '#1c1a1e', -0.4, 0.07, 0.56, 0.11, 0.13, 0.03);
      [-0.465, -0.335].forEach(x => pieza(g, 'caja', '#8a5a30', x, 0.08, 0.575, 0.025, 0.16, 0.025));
      pieza(g, 'caja', '#8a5a30', -0.4, 0.165, 0.575, 0.17, 0.028, 0.035);
      // Rocas con vetas y cristales.
      [[0.56, 0.3], [0.13, 0.62]].forEach(([x, z], i) => {
        pieza(g, 'roca', '#9ca1ac', x, 0.055, z, 0.1, 0.09, 0.09);
        [[0, 0.14, 0], [0.05, 0.11, 0.03], [-0.04, 0.11, 0.05]].forEach(([dx, y, dz], k) =>
          pieza(g, 'cono', i ? '#f4d46a' : '#8fe0ef', x + dx, y, z + dz, 0.025, 0.09 - k * 0.015, 0.025));
      });
      minero(g, 0.38, 0.42, 0.6, 0);
      minero(g, -0.08, 0.6, 0, 1);
      anillo(8, 0.75, (x, z) => pieza(g, 'roca', '#5d5f66', x, 0.02, z, 0.045, 0.035, 0.045));
    },
    desierto(g) {
      anillo(4, 0.5, (x, z) => pieza(g, 'bola', '#d9b97a', x, 0, z, 0.25, 0.07, 0.16));
      pieza(g, 'cil', '#3f7a45', 0, 0.22, -0.1, 0.055, 0.44, 0.055);
      pieza(g, 'cil', '#3f7a45', 0.11, 0.27, -0.1, 0.035, 0.18, 0.035);
      pieza(g, 'caja', '#3f7a45', 0.06, 0.19, -0.1, 0.12, 0.05, 0.05);
    }
  };
  const suelo = { bosque:'#3f7d3a', pasto:'#8fc24a', campo:'#dcaa35', colina:'#bd6a3c', montana:'#93939a', desierto:'#e5c98b' };
  const loseta = new THREE.CylinderGeometry(0.95, 0.95, 0.16, 6);
  JUEGO.crearTerreno = function (terreno) {
    const g = new THREE.Group(), base = new THREE.Mesh(loseta, JUEGO.mat(suelo[terreno]));
    base.position.y = -0.08; base.receiveShadow = base.castShadow = true; g.add(base);
    g.userData.anim = [];
    crear[terreno](g);
    // La base mueve su loseta en cada fotograma; al quitar la mesa, se detiene sola.
    base.onBeforeRender = () => { const t = performance.now() / 1000; g.userData.anim.forEach(f => f(t)); };
    return g;
  };
})();
