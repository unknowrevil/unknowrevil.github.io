// Sorteo de terrenos, números y puertos.
JUEGO.crearTablero = function (semilla) {
  const C = JUEGO.CONFIG, G = JUEGO.geometria, azar = JUEGO.crearAzar(semilla);
  const lista = [];
  for (const t in C.terrenos) for (let i = 0; i < C.terrenos[t]; i++) lista.push(t);
  const casillas = JUEGO.barajar(lista, azar).map((terreno, id) => ({ id, terreno, numero: null }));
  const rojo = n => n === 6 || n === 8;
  do {
    const nums = JUEGO.barajar(C.numeros, azar);
    casillas.forEach(c => { c.numero = c.terreno === 'desierto' ? null : nums.pop(); });
  } while (casillas.some(c => rojo(c.numero) && G.hexes[c.id].vecinos.some(v => rojo(casillas[v].numero))));
  // Puertos repartidos por la costa, separados 3, 3 y 4 bordes.
  const angulo = a => {
    const [p, q] = G.aristas[a].v.map(i => G.vertices[i]);
    return Math.atan2(p.z + q.z, p.x + q.x);
  };
  const costa = G.aristas.map((e, i) => i).filter(i => G.aristas[i].hexes.length === 1)
    .sort((a, b) => angulo(a) - angulo(b));
  const tipos = JUEGO.barajar(C.puertos, azar);
  const puertos = [0,3,6,10,13,16,20,23,26].map((p, i) => ({ arista: costa[p], tipo: tipos[i] }));
  return { casillas, puertos, ladron: casillas.find(c => c.terreno === 'desierto').id };
};
