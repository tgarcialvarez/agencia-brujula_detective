"use strict";
// ===================== Agencia Brújula =====================
const $ = (s) => document.querySelector(s);
const azar = (n) => Math.floor(Math.random() * n);
const elegir = (a) => a[azar(a.length)];
const barajar = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = azar(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const porId = Object.fromEntries(CIUDADES.map((c) => [c.id, c]));
const TODOS = SOSPECHOSOS.concat([JEFA]);
const sospechoso = (id) => TODOS.find((s) => s.id === id);

const RANGOS = [
  { nombre: "Aspirante", casos: 0, ciudades: 4 },
  { nombre: "Agente", casos: 2, ciudades: 5 },
  { nombre: "Agente especial", casos: 5, ciudades: 6 },
  { nombre: "Agente de élite", casos: 9, ciudades: 7 },
  { nombre: "Leyenda de la Agencia", casos: 14, ciudades: 8 },
];
const DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
const LIMITE = 6 * 24 + 17; // domingo 17:00 (horas desde lunes 00:00)
const LUGARES = [
  ["Aeropuerto", "✈️"], ["Biblioteca", "📚"], ["Mercado", "🧺"], ["Museo", "🏛️"], ["Puerto", "⚓"], ["Banco", "🏦"],
  ["Hotel", "🛎️"], ["Café", "☕"], ["Estación de tren", "🚉"], ["Embajada", "🏢"], ["Oficina de turismo", "🗺️"], ["Taxi", "🚕"],
];
const TESOROS = ["la corona de esmeraldas", "el violín centenario", "la carta náutica más antigua", "el globo terráqueo de plata",
  "el manuscrito iluminado", "la máscara ceremonial de oro", "el telescopio de latón del observatorio", "la partitura original del himno",
  "el reloj astronómico de bolsillo", "la brújula del primer explorador", "el tapiz de seda", "el meteorito de hierro"];
const SITIOS = ["del museo nacional", "de la biblioteca histórica", "del archivo de la ciudad", "de la colección real", "del palacio de congresos"];

// ---------- Persistencia (opcional) ----------
const guardar = (k, v) => { try { localStorage.setItem("brujula." + k, JSON.stringify(v)); } catch (e) {} };
const cargar = (k, d) => { try { const v = localStorage.getItem("brujula." + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };

let perfil = cargar("perfil", { nombre: "", casos: 0, fallos: 0, sonido: true });
let caso = cargar("caso", null);

function rango() { let r = RANGOS[0]; for (const x of RANGOS) if (perfil.casos >= x.casos) r = x; return r; }
function idxRango() { return RANGOS.indexOf(rango()); }

// ---------- Sonido ----------
let audio;
function pitido(f = 660, d = 0.08, tipo = "square", vol = 0.05) {
  if (!perfil.sonido) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = tipo; o.frequency.value = f; g.gain.value = vol;
    o.connect(g); g.connect(audio.destination); o.start();
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + d); o.stop(audio.currentTime + d);
  } catch (e) {}
}
const melodia = (notas) => notas.forEach((n, i) => setTimeout(() => pitido(n, 0.14, "triangle", 0.06), i * 140));

// ---------- Geografía ----------
function distanciaKm(a, b) {
  const R = 6371, r = Math.PI / 180;
  const dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
const horasVuelo = (a, b) => Math.max(2, Math.round(1.5 + distanciaKm(a, b) / 850));

// ---------- Generación del caso ----------
function nuevoCaso() {
  const r = rango(), ir = idxRango();
  const jefa = ir === RANGOS.length - 1 && perfil.casos >= RANGOS[ir].casos + 3 && Math.random() < 0.5;
  const ladron = jefa ? JEFA : elegir(SOSPECHOSOS);
  const n = r.ciudades + (jefa ? 1 : 0);
  // Ruta encadenada: cada salto va a una de las 30 ciudades más cercanas, para que los vuelos
  // no se coman la semana entera en los rangos altos.
  const ruta = [elegir(CIUDADES).id];
  while (ruta.length < n) {
    const aqui = porId[ruta[ruta.length - 1]];
    const cerca = CIUDADES.filter((c) => !ruta.includes(c.id))
      .sort((x, y) => distanciaKm(aqui, x) - distanciaKm(aqui, y)).slice(0, 30);
    ruta.push(elegir(cerca).id);
  }
  // Rasgos repartidos por los testigos de la ruta (todas menos la última)
  const huecos = [];
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < 3; j++) huecos.push([i, j]);
  const claves = barajar(Object.keys(RASGOS));
  const extra = ir < 2 ? barajar(Object.keys(RASGOS)).slice(0, 2) : [];
  const reparto = {};
  barajar(huecos).slice(0, claves.length + extra.length).forEach((h, k) => { reparto[h.join("-")] = claves.concat(extra)[k]; });
  // Lugares y pistas de cada ciudad de la ruta
  const ciudades = {};
  ruta.forEach((id, i) => {
    const lug = barajar(LUGARES).slice(0, 3);
    const testigos = lug.map((l, j) => {
      const t = { lugar: l[0], icono: l[1] };
      if (i < n - 1) t.pista = generarPista(porId[ruta[i + 1]], ir);
      const rs = reparto[i + "-" + j];
      if (rs) t.rasgo = rs;
      return t;
    });
    if (i === n - 1) {
      const esc = azar(3);
      testigos.forEach((t, j) => { t.final = j === esc; if (!t.final) t.rasgo = elegir(Object.keys(RASGOS)); });
    }
    ciudades[id] = { testigos };
  });
  const inicio = porId[ruta[0]];
  caso = {
    ladron: ladron.id, ruta, paso: 0, ciudad: ruta[0], anterior: null,
    hora: 9, visitas: {}, notas: [], orden: null, fin: null, ciudades,
    botin: `${elegir(TESOROS)} ${elegir(SITIOS)} de ${inicio.ciudad}`,
    destinos: null, vistas: [ruta[0]],
  };
  caso.destinos = calcularDestinos();
  guardar("caso", caso);
}

function generarPista(dest, ir) {
  const tipos = ["lugar", "lugar", "bandera", "moneda", "idioma", "region"];
  if (!dest.esCapital && dest.capital) tipos.push("capital");
  if (ir >= 3) tipos.splice(tipos.indexOf("bandera"), 1); // en rangos altos, menos banderas
  const t = elegir(tipos);
  switch (t) {
    case "lugar": return { tipo: t, texto: elegir(dest.pistas) };
    case "bandera": return { tipo: t, texto: "Sacó del bolsillo una banderita como esta y dijo que pronto la vería ondear por todas partes:", bandera: dest.id };
    case "moneda": return { tipo: t, texto: elegir([`Cambió dinero por ${dest.moneda}.`, `Preguntó a cuánto estaba ${dest.moneda}.`]) };
    case "idioma": return { tipo: t, texto: elegir([`Repasaba un libro de frases en ${dest.idioma}.`, `Quería aprender algunas palabras en ${dest.idioma}.`]) };
    case "region": return { tipo: t, texto: `Dijo que su próximo destino estaba en ${dest.region}.` };
    case "capital": return { tipo: t, texto: `Preguntó si desde su destino salían trenes o vuelos hacia ${dest.capital}, la capital del país.` };
  }
}

function calcularDestinos() {
  const enRuta = caso.ruta[caso.paso] === caso.ciudad;
  const set = new Set();
  const sig = enRuta && caso.paso < caso.ruta.length - 1 ? porId[caso.ruta[caso.paso + 1]] : null;
  if (sig) set.add(sig.id);
  if (!enRuta) set.add(caso.ruta[caso.paso]); // fuera de ruta: siempre se puede volver a la última ciudad buena
  if (caso.anterior && caso.anterior !== caso.ciudad) set.add(caso.anterior);
  const libres = CIUDADES.filter((c) => c.id !== caso.ciudad && !caso.ruta.includes(c.id));
  // Los señuelos no deben compartir moneda, idioma ni región con el destino correcto (si no, la pista no sirve)
  const claros = sig ? libres.filter((c) => c.moneda !== sig.moneda && c.idioma !== sig.idioma && c.region !== sig.region) : libres;
  const resto = barajar(libres.filter((c) => !claros.includes(c))).map((c) => c.id).concat(barajar(claros).map((c) => c.id));
  while (set.size < 4 && resto.length) set.add(resto.pop());
  return barajar([...set]);
}

// ---------- Reloj ----------
function textoHora(h) {
  const d = Math.floor(h / 24), hh = Math.floor(h % 24);
  return `${DIAS[Math.min(d, 6)]} ${String(hh).padStart(2, "0")}:00`;
}
function pasarHoras(n) {
  caso.hora += n;
  const hh = caso.hora % 24;
  let durmio = false;
  if (hh >= 23 || hh < 7) { caso.hora += hh >= 23 ? (24 - hh) + 7 : 7 - hh; durmio = true; }
  if (caso.hora >= LIMITE && !caso.fin) terminar("tiempo");
  return durmio;
}

// ---------- Pantallas ----------
function mostrar(id) {
  document.querySelectorAll(".pantalla").forEach((p) => p.hidden = p.id !== id);
  window.scrollTo(0, 0);
}

function pintarInicio() {
  $("#nombre").value = perfil.nombre || "";
  $("#rango-inicio").textContent = perfil.nombre ? `${rango().nombre} · ${perfil.casos} ${perfil.casos === 1 ? "caso resuelto" : "casos resueltos"}` : "Nuevo recluta";
  $("#btn-continuar").hidden = !(caso && !caso.fin);
  $("#btn-sonido").textContent = perfil.sonido ? "🔊 Sonido" : "🔇 Sin sonido";
  mostrar("inicio");
}

function empezar() {
  perfil.nombre = $("#nombre").value.trim() || "Agente";
  guardar("perfil", perfil);
  nuevoCaso();
  const l = sospechoso(caso.ladron), c = porId[caso.ciudad];
  $("#brief-texto").innerHTML = `
    <p class="sello">URGENTE · CONFIDENCIAL</p>
    <p><b>${perfil.nombre}</b>, ${rango().nombre.toLowerCase()} de la Agencia Brújula:</p>
    <p>Han robado <b>${caso.botin}</b>.</p>
    <p>Las cámaras grabaron a ${l.sexo === "Mujer" ? "una mujer" : "un hombre"} del sindicato <b>NIEBLA</b> saliendo del edificio.</p>
    <p>Sigue su rastro por el mundo, reúne pistas, consigue una <b>orden de arresto</b> y atrapa a quien lo hizo antes del <b>domingo a las 17:00</b>.</p>
    ${l.jefa ? '<p class="alerta">Atención: todo indica que esta vez actúa la propia Condesa Bruma.</p>' : ""}`;
  caso.notas.push({ ciudad: c.ciudad, texto: `Sospechoso: ${l.sexo === "Mujer" ? "mujer" : "hombre"}.` });
  guardar("caso", caso);
  melodia([523, 659, 784]);
  mostrar("briefing");
}

function pintarJuego(msg) {
  const c = porId[caso.ciudad];
  $("#hud-ciudad").textContent = c.ciudad;
  $("#hud-pais").textContent = c.pais;
  $("#hud-bandera").src = `banderas/${c.id}.svg`;
  $("#hud-bandera").alt = `Bandera de ${c.pais}`;
  $("#hud-hora").textContent = textoHora(caso.hora);
  const pct = Math.max(0, Math.min(100, ((LIMITE - caso.hora) / (LIMITE - 9)) * 100));
  $("#hud-barra").style.width = pct + "%";
  $("#hud-barra").classList.toggle("poco", pct < 25);
  $("#hud-orden").textContent = caso.orden ? `Orden: ${sospechoso(caso.orden).nombre}` : "Sin orden de arresto";
  $("#hud-orden").classList.toggle("ok", !!caso.orden);
  dibujarMapa();
  if (msg !== undefined) $("#dialogo").innerHTML = msg;
  else if (!$("#dialogo").innerHTML) $("#dialogo").innerHTML = bienvenida(c);
  guardar("caso", caso);
}

function bienvenida(c) {
  let s = `<p class="tit">Llegas a ${c.ciudad}</p><p>${c.esCapital ? `Capital de ${c.pais}` : c.pais}. ${c.region[0].toUpperCase() + c.region.slice(1)}.</p>`;
  s += `<p class="mini">Moneda: ${c.moneda} · Idioma: ${c.idioma}</p>`;
  if (c.dato) s += `<p class="dato">📌 Dato actualizado: ${c.dato}</p>`;
  s += `<p class="mini">Toca <b>Investigar</b> para hablar con testigos.</p>`;
  return s;
}

// ----- Investigar -----
function hojaInvestigar() {
  const enRuta = caso.ruta[caso.paso] === caso.ciudad;
  const lugares = enRuta ? caso.ciudades[caso.ciudad].testigos : lugaresFalsos();
  const v = caso.visitas[caso.ciudad] || 0;
  let s = `<h3>¿Dónde preguntas?</h3><p class="mini">Cada pregunta cuesta tiempo (${v + 1} h la próxima).</p>`;
  lugares.forEach((t, i) => { s += `<button class="opcion" data-lugar="${i}"><span class="ico">${t.icono}</span>${t.lugar}</button>`; });
  abrirHoja(s, (e) => { const b = e.target.closest("[data-lugar]"); if (b) { cerrarHoja(); investigar(+b.dataset.lugar); } });
}

function lugaresFalsos() {
  // Lugares deterministas para ciudades fuera de ruta
  caso.falsos = caso.falsos || {};
  if (!caso.falsos[caso.ciudad]) caso.falsos[caso.ciudad] = barajar(LUGARES).slice(0, 3).map((l) => ({ lugar: l[0], icono: l[1] }));
  return caso.falsos[caso.ciudad];
}

function investigar(i) {
  const c = porId[caso.ciudad];
  const enRuta = caso.ruta[caso.paso] === caso.ciudad;
  const v = caso.visitas[caso.ciudad] || 0;
  caso.visitas[caso.ciudad] = v + 1;
  const durmio = pasarHoras(v + 1);
  if (caso.fin) return;
  const l = sospechoso(caso.ladron);
  const t = enRuta ? caso.ciudades[caso.ciudad].testigos[i] : lugaresFalsos()[i];
  pitido(880, 0.05);
  let s = `<p class="tit">${t.icono} ${t.lugar}</p>`;
  if (durmio) s += `<p class="mini">😴 Dormiste unas horas en el hotel.</p>`;
  if (!enRuta) {
    s += `<p>“${elegir(["No he visto a nadie con esa descripción.", "Aquí no ha pasado nadie así, lo siento.", "¿Una persona sospechosa? No, hoy todo ha estado tranquilo.", "Ni idea. Quizá se equivocó de ciudad."])}”</p>`;
  } else if (caso.paso === caso.ruta.length - 1) {
    if (t.final) return encuentro();
    s += `<p>“¡Tenga cuidado! Esa persona anda muy cerca de aquí.”</p>`;
    if (t.rasgo) s += fraseRasgo(t.rasgo, l, c);
  } else {
    s += `<p>“${elegir(["Sí, estuvo aquí.", "Claro que la recuerdo.", "Pasó por aquí hace poco.", "Sí, sí, hablé con esa persona."])} ${t.pista.texto}”</p>`;
    if (t.pista.bandera) s += `<img class="bandera-pista" src="banderas/${t.pista.bandera}.svg" alt="Bandera misteriosa">`;
    if (!caso.notas.some((n) => n.ciudad === c.ciudad && n.texto === t.pista.texto)) caso.notas.push({ ciudad: c.ciudad, texto: t.pista.texto, bandera: t.pista.bandera });
    if (t.rasgo) s += fraseRasgo(t.rasgo, l, c);
  }
  pintarJuego(s);
}

function fraseRasgo(k, l, c) {
  const f = elegir(FRASES_RASGO[k][l[k]]);
  if (!caso.notas.some((n) => n.rasgo === k)) caso.notas.push({ ciudad: c.ciudad, texto: `${RASGOS[k].nombre}: ${l[k]}`, rasgo: k });
  return `<p class="rasgo">🔎 “${f}”</p>`;
}

// ----- Viajar -----
function hojaViajar() {
  const c = porId[caso.ciudad];
  let s = `<h3>¿A dónde vuelas?</h3>`;
  caso.destinos.forEach((id) => {
    const d = porId[id];
    s += `<button class="opcion" data-dest="${id}"><span class="ico">🛫</span><span><b>${d.ciudad}</b><br><small>${d.pais} · ${horasVuelo(c, d)} h de vuelo</small></span></button>`;
  });
  abrirHoja(s, (e) => { const b = e.target.closest("[data-dest]"); if (b) { cerrarHoja(); viajar(b.dataset.dest); } });
}

function viajar(id) {
  const desde = porId[caso.ciudad], hasta = porId[id];
  const h = horasVuelo(desde, hasta);
  melodia([392, 523]);
  animarVuelo(desde, hasta, () => {
    caso.anterior = caso.ciudad;
    caso.ciudad = id;
    if (caso.paso < caso.ruta.length - 1 && caso.ruta[caso.paso + 1] === id) caso.paso++;
    if (!caso.vistas.includes(id)) caso.vistas.push(id);
    const durmio = pasarHoras(h);
    if (caso.fin) return;
    caso.destinos = calcularDestinos();
    let s = bienvenida(hasta);
    if (durmio) s = `<p class="mini">😴 Llegaste de noche y dormiste en el hotel.</p>` + s;
    pintarJuego(s);
  });
}

// ----- Orden de arresto -----
let filtro = {};
function hojaOrden() {
  filtro = Object.assign({}, caso.filtro || {});
  pintarOrden();
}
function pintarOrden() {
  const lista = (sospechoso(caso.ladron).jefa ? TODOS : SOSPECHOSOS).filter((p) => Object.entries(filtro).every(([k, v]) => !v || p[k] === v));
  let s = `<h3>Expediente y orden de arresto</h3><p class="mini">Marca lo que sabes. Cuando quede una sola persona, emite la orden (1 h).</p><div class="rasgos">`;
  for (const [k, r] of Object.entries(RASGOS)) {
    s += `<label>${r.nombre}<select data-rasgo="${k}"><option value="">¿?</option>${r.valores.map((v) => `<option ${filtro[k] === v ? "selected" : ""}>${v}</option>`).join("")}</select></label>`;
  }
  s += `</div><div class="fichas">`;
  lista.forEach((p) => { s += `<div class="ficha">${avatarSVG(p, 56)}<div><b>${p.nombre}</b><small>${p.sexo} · ${p.aficion} · ${p.pelo} · ${p.rasgo} · ${p.vehiculo}</small><em>${p.bio}</em></div></div>`; });
  if (!lista.length) s += `<p class="mini">Nadie coincide. Revisa tus notas.</p>`;
  s += `</div>`;
  s += lista.length === 1
    ? `<button class="principal" id="emitir">Emitir orden contra ${lista[0].nombre}</button>`
    : `<p class="mini centro">Coinciden ${lista.length} sospechosos.</p>`;
  abrirHoja(s, (e) => {
    if (e.target.id === "emitir") {
      caso.orden = lista[0].id; caso.filtro = filtro;
      pasarHoras(1); cerrarHoja(); melodia([659, 784, 988]);
      if (!caso.fin) pintarJuego(`<p class="tit">📄 Orden emitida</p><p>La Interagencia ha emitido una orden de arresto contra <b>${lista[0].nombre}</b>.</p>`);
    }
  }, (e) => {
    const sel = e.target.closest("[data-rasgo]");
    if (sel) { filtro[sel.dataset.rasgo] = sel.value; caso.filtro = filtro; guardar("caso", caso); pintarOrden(); }
  });
}

// ----- Notas -----
function hojaNotas() {
  let s = `<h3>Cuaderno de pistas</h3>`;
  if (!caso.notas.length) s += `<p class="mini">Aún no tienes pistas.</p>`;
  [...caso.notas].reverse().forEach((n) => {
    s += `<div class="nota ${n.rasgo ? "r" : ""}"><small>${n.ciudad}</small>${n.texto}${n.bandera ? `<img src="banderas/${n.bandera}.svg" alt="">` : ""}</div>`;
  });
  s += `<p class="mini">Ruta: ${caso.vistas.map((id) => porId[id].ciudad).join(" → ")}</p>`;
  abrirHoja(s);
}

// ----- Final -----
function encuentro() {
  const l = sospechoso(caso.ladron);
  if (!caso.orden) return terminar("sinorden");
  if (caso.orden !== l.id) return terminar("ordenmal");
  terminar("ganado");
}

function terminar(motivo) {
  caso.fin = motivo;
  const l = sospechoso(caso.ladron);
  const c = porId[caso.ciudad];
  let titulo, texto, gano = motivo === "ganado";
  const antes = rango().nombre;
  if (gano) { perfil.casos++; } else perfil.fallos++;
  guardar("perfil", perfil);
  guardar("caso", caso);
  const ahora = rango().nombre;
  if (gano) {
    titulo = "¡Caso resuelto!";
    texto = `<p>En ${c.ciudad} acorralas a <b>${l.nombre}</b> justo cuando intentaba escapar en ${l.vehiculo.toLowerCase() === "moto" ? "su moto" : "su " + l.vehiculo.toLowerCase()}.</p><p>Recuperas ${caso.botin}.</p>`;
    if (l.jefa) texto += `<p class="dato">¡Has capturado a la Condesa Bruma! El sindicato NIEBLA se disuelve... por ahora.</p>`;
    if (ahora !== antes) texto += `<p class="ascenso">⭐ ¡Ascenso! Ahora eres <b>${ahora}</b>.</p>`;
    melodia([523, 659, 784, 1047, 784, 1047]);
    try { navigator.vibrate && navigator.vibrate([80, 40, 160]); } catch (e) {}
  } else {
    melodia([392, 330, 262]);
    titulo = motivo === "tiempo" ? "Se acabó el tiempo" : "Se escapó";
    if (motivo === "tiempo") texto = `<p>Son las 17:00 del domingo. ${l.nombre} ha desaparecido con ${caso.botin}.</p>`;
    else if (motivo === "sinorden") texto = `<p>Encuentras a <b>${l.nombre}</b> en ${c.ciudad}, pero sin una orden de arresto no puedes detenerle. Se marcha sonriendo.</p>`;
    else texto = `<p>Encuentras a <b>${l.nombre}</b>, pero tu orden era contra <b>${sospechoso(caso.orden).nombre}</b>. Hay que dejarle ir.</p>`;
    const ultima = porId[caso.ruta[caso.ruta.length - 1]];
    texto += `<p class="mini">Su escondite estaba en ${ultima.ciudad}. Ruta real: ${caso.ruta.map((id) => porId[id].ciudad).join(" → ")}.</p>`;
  }
  $("#final-avatar").innerHTML = avatarSVG(l, 120);
  $("#final-titulo").textContent = titulo;
  $("#final-texto").innerHTML = texto + `<p class="mini">${perfil.nombre} · ${ahora} · ${perfil.casos} ${perfil.casos === 1 ? "caso resuelto" : "casos resueltos"}</p>`;
  cerrarHoja();
  mostrar("final");
}

// ---------- Hoja inferior ----------
let hojaClick = null, hojaChange = null;
function abrirHoja(html, onClick, onChange) {
  $("#hoja-cont").innerHTML = html;
  hojaClick = onClick || null; hojaChange = onChange || null;
  $("#hoja").hidden = false;
  requestAnimationFrame(() => $("#hoja").classList.add("abierta"));
}
function cerrarHoja() { $("#hoja").classList.remove("abierta"); $("#hoja").hidden = true; }

// ---------- Mapa ----------
const proy = (c) => [c.lng + 180, 90 - c.lat];
function dibujarMapa(extra) {
  const c = porId[caso.ciudad];
  const [x, y] = proy(c);
  let s = `<path d="${MAPA_TIERRA}" class="tierra"/>`;
  // ruta recorrida
  const pts = caso.vistas.map((id) => proy(porId[id]));
  if (pts.length > 1) s += `<polyline points="${pts.map((p) => p.join(",")).join(" ")}" class="recorrido"/>`;
  caso.destinos.forEach((id) => { const [dx, dy] = proy(porId[id]); s += `<circle cx="${dx}" cy="${dy}" r="1.6" class="destino"/>`; });
  s += `<circle cx="${x}" cy="${y}" r="5" class="pulso"/><circle cx="${x}" cy="${y}" r="2.2" class="aqui"/>`;
  if (extra) s += extra;
  // encuadre centrado en la ciudad actual (ventana de 200x110 grados)
  const w = 150, h = 82.5;
  const vx = Math.max(0, Math.min(360 - w, x - w / 2)), vy = Math.max(5, Math.min(152 - h, y - h / 2));
  $("#mapa").setAttribute("viewBox", `${vx} ${vy} ${w} ${h}`);
  $("#mapa").innerHTML = s;
}

function animarVuelo(a, b, fin) {
  const [x1, y1] = proy(a), [x2, y2] = proy(b);
  const mx = (x1 + x2) / 2, my = Math.min(y1, y2) - Math.abs(x2 - x1) * 0.25 - 6;
  const minx = Math.min(x1, x2) - 15, maxx = Math.max(x1, x2) + 15, miny = Math.min(my, y1, y2) - 10, maxy = Math.max(y1, y2) + 15;
  const w = Math.max(maxx - minx, (maxy - miny) * 1.8), h = w / 1.8;
  $("#mapa").setAttribute("viewBox", `${(minx + maxx) / 2 - w / 2} ${(miny + maxy) / 2 - h / 2} ${w} ${h}`);
  $("#mapa").innerHTML = `<path d="${MAPA_TIERRA}" class="tierra"/><path d="M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}" class="arco"/><circle cx="${x2}" cy="${y2}" r="${w / 120}" class="destino"/><text id="avion" font-size="${w / 22}" text-anchor="middle" dominant-baseline="middle">✈</text>`;
  $("#dialogo").innerHTML = `<p class="tit">Volando a ${b.ciudad}…</p>`;
  const avion = $("#avion"), t0 = performance.now(), dur = 1600;
  bloquear(true);
  (function paso(t) {
    const k = Math.min(1, (t - t0) / dur), u = 1 - k;
    const px = u * u * x1 + 2 * u * k * mx + k * k * x2, py = u * u * y1 + 2 * u * k * my + k * k * y2;
    const dx = 2 * u * (mx - x1) + 2 * k * (x2 - mx), dy = 2 * u * (my - y1) + 2 * k * (y2 - my);
    avion.setAttribute("transform", `translate(${px} ${py}) rotate(${Math.atan2(dy, dx) * 180 / Math.PI})`);
    if (k < 1) requestAnimationFrame(paso); else { bloquear(false); fin(); }
  })(t0);
}
function bloquear(b) { document.querySelectorAll(".acciones button").forEach((x) => x.disabled = b); }

// ---------- Ayuda ----------
function ayuda() {
  $("#ayuda").hidden = false;
}

// ---------- Eventos ----------
document.addEventListener("DOMContentLoaded", () => {
  $("#btn-nuevo").onclick = () => {
    if (caso && !caso.fin) {
      if (!confirm("Tienes un caso sin terminar. ¿Abandonarlo y empezar otro?")) return;
      perfil.fallos++;
    }
    empezar();
  };
  $("#btn-continuar").onclick = () => { $("#dialogo").innerHTML = ""; mostrar("juego"); pintarJuego(); };
  $("#btn-ayuda").onclick = ayuda;
  $("#ayuda-cerrar").onclick = () => $("#ayuda").hidden = true;
  $("#btn-sonido").onclick = () => { perfil.sonido = !perfil.sonido; guardar("perfil", perfil); pintarInicio(); };
  $("#btn-aceptar").onclick = () => { $("#dialogo").innerHTML = ""; mostrar("juego"); pintarJuego(); };
  $("#a-investigar").onclick = hojaInvestigar;
  $("#a-viajar").onclick = hojaViajar;
  $("#a-orden").onclick = hojaOrden;
  $("#a-notas").onclick = hojaNotas;
  $("#btn-menu").onclick = pintarInicio;
  $("#btn-otro").onclick = empezar;
  $("#btn-volver").onclick = pintarInicio;
  $("#hoja-fondo").onclick = cerrarHoja;
  $("#hoja-cerrar").onclick = cerrarHoja;
  $("#hoja-cont").addEventListener("click", (e) => hojaClick && hojaClick(e));
  $("#hoja-cont").addEventListener("change", (e) => hojaChange && hojaChange(e));
  pintarInicio();
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
});
