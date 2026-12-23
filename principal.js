// Arranca la partida y conecta reglas, vista y panel.
(function () {
  const J = JUEGO, vista = J.crearEscena();
  const anim = J.crearAnimaciones(vista);
  J.iniciarToques(vista);
  const menu = document.getElementById('menu');
  let estado, mesa, piezas, espera, modo = null, comerciando = false;
  const mostrar = J.crearSeleccion(vista, id => {
    if (estado.espera === 'ladron') return jugar({ tipo: 'moverLadron', jugador: 0, casilla: id });
    const inicio = estado.fase === 'colocacion', que = inicio ? estado.espera : estado.espera === 'gratis' ? 'camino' : modo;
    jugar({ tipo: (inicio ? 'poner' : 'construir') + que[0].toUpperCase() + que.slice(1), jugador: 0, vertice: id, arista: id });
  });
  function jugar(orden) {
    const r = J.aplicarOrden(estado, orden);
    if (r.ok) {
      if (orden.tipo === 'tirarDados') anim.tirar(estado.dados);
      J.sonarOrden(estado, orden); modo = null; comerciando = false; refrescar(); }
    else document.getElementById('aviso').textContent = r.error;
  }
  function pulsar(id) {
    if (id === 'dados') jugar({ tipo: 'tirarDados', jugador: 0 });
    else if (id === 'fin') jugar({ tipo: 'terminarTurno', jugador: 0 });
    else if (id === 'carta') jugar({ tipo: 'comprarCarta', jugador: 0 });
    else if (id === 'comercio') { comerciando = !comerciando; modo = null; refrescar(); }
    else { modo = modo === id ? null : id; comerciando = false; refrescar(); }
  }
  function refrescar() {
    if (piezas) vista.escena.remove(piezas);
    piezas = J.dibujarPiezas(estado); vista.escena.add(piezas); anim.piezas(piezas);
    const mio = J.quienActua(estado) === 0;
    J.pintarDialogo(estado, jugar);
    J.pintarCartas(estado, jugar);
    J.pintarEstadisticas(estado);
    J.pintarComercio(estado, jugar, comerciando, () => { comerciando = false; refrescar(); });
    if (estado.espera === 'ladron') mostrar('casilla', mio ? J.casillasLadron(estado) : []);
    else if (estado.fase === 'colocacion') mostrar(estado.espera, mio ? J.opciones(estado) : []);
    else if (estado.espera === 'gratis') mostrar('camino', mio ? J.lugares(estado, 'camino', 0) : []);
    else mostrar(modo, mio && modo ? J.lugares(estado, modo, 0) : []);
    J.pintarPanel(estado, modo); J.pintarAcciones(estado, modo, pulsar);
    clearTimeout(espera);
    if (!mio && estado.fase !== 'fin' && menu.hidden) espera = setTimeout(() => jugar(J.bot(estado)), anim.espera());
  }
  function nueva() {
    anim.reiniciar(); comerciando = false; modo = null; estado = J.crearPartida(Math.floor(Math.random() * 4294967296), +document.getElementById('cuantos').value);
    if (mesa) vista.escena.remove(mesa);
    mesa = new THREE.Group(); vista.giratorias.length = 0;
    estado.tablero.casillas.forEach(c => {
      const h = J.geometria.hexes[c.id], t = J.crearTerreno(c.terreno);
      t.position.set(h.x, 0, h.z); mesa.add(t);
      if (c.numero) {
        const f = J.crearFicha(c.numero);
        f.position.set(h.x, 0.14, h.z); mesa.add(f); vista.giratorias.push(f);
      }
    });
    estado.tablero.puertos.forEach(p => mesa.add(J.crearPuerto(p)));
    vista.escena.add(mesa); refrescar();
  }
  const $ = id => document.getElementById(id);
  function verMenu(abierto, config) {
    menu.hidden = !abierto; document.body.classList.toggle('enmenu', abierto);
    $('principal').hidden = config; $('config').hidden = !config;
  }
  $('solo').onclick = () => verMenu(true, true);
  $('volver').onclick = () => verMenu(true, false);
  $('abrirMenu').onclick = () => { clearTimeout(espera); $('continuar').hidden = false; verMenu(true, false); };
  $('continuar').onclick = () => { verMenu(false, false); refrescar(); };
  $('nuevo').onclick = () => { verMenu(false, false); nueva(); };
  $('emblema').innerHTML = Object.keys(J.crearPartida(1, 3).jugadores[0].mano).map(r => `<span class="hex ${r}">${J.icono(r)}</span>`).join('');
  verMenu(true, false);
  nueva();
})();
