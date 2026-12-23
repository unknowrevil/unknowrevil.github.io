// Las 19 casillas, sus 54 esquinas y 72 bordes.
JUEGO.geometria = (function () {
  const hexes = [], vertices = [], aristas = [], mapaV = {}, mapaA = {};
  for (let r = -2; r <= 2; r++) for (let q = -2; q <= 2; q++) {
    if (Math.abs(q + r) > 2) continue;
    const h = { id: hexes.length, x: Math.sqrt(3) * (q + r / 2), z: 1.5 * r, vertices: [], vecinos: [] };
    hexes.push(h);
    for (let i = 0; i < 6; i++) {
      const a = Math.PI / 180 * (60 * i - 30), x = h.x + Math.cos(a), z = h.z + Math.sin(a);
      const k = Math.round(x * 100) + ',' + Math.round(z * 100);
      if (!(k in mapaV)) { mapaV[k] = vertices.length; vertices.push({ x, z }); }
      h.vertices.push(mapaV[k]);
    }
    for (let i = 0; i < 6; i++) {
      const v = [h.vertices[i], h.vertices[(i + 1) % 6]].sort((a, b) => a - b), k = v.join('-');
      if (!(k in mapaA)) { mapaA[k] = aristas.length; aristas.push({ v, hexes: [] }); }
      const e = aristas[mapaA[k]];
      e.hexes.forEach(o => { h.vecinos.push(o); hexes[o].vecinos.push(h.id); });
      e.hexes.push(h.id);
    }
  }
  return { hexes, vertices, aristas };
})();
