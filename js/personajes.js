// Personajes originales de "Agencia Brújula". Todos inventados para este juego.
const RASGOS = {
  sexo:     { nombre: "Sexo",      valores: ["Mujer", "Hombre"] },
  aficion:  { nombre: "Afición",   valores: ["Ajedrez", "Alpinismo", "Cocina", "Música", "Tenis"] },
  pelo:     { nombre: "Pelo",      valores: ["Castaño", "Negro", "Pelirrojo", "Rubio"] },
  rasgo:    { nombre: "Señas",     valores: ["Anillo", "Cicatriz", "Gafas", "Sombrero", "Tatuaje"] },
  vehiculo: { nombre: "Vehículo",  valores: ["Descapotable", "Limusina", "Moto", "Todoterreno"] },
};

const SOSPECHOSOS = [
  { id: "lola",   nombre: "Lola Ganzúa",       sexo: "Mujer",  aficion: "Ajedrez",   pelo: "Pelirrojo", rasgo: "Tatuaje",  vehiculo: "Moto",         piel: "#f1c7a3", bio: "Abre cualquier cerradura en menos de un minuto." },
  { id: "bruno",  nombre: "Bruno Sigilo",      sexo: "Hombre", aficion: "Alpinismo", pelo: "Negro",     rasgo: "Cicatriz", vehiculo: "Todoterreno",  piel: "#c68e63", bio: "Escala fachadas como quien sube una escalera." },
  { id: "nina",   nombre: "Nina Trampas",      sexo: "Mujer",  aficion: "Música",    pelo: "Rubio",     rasgo: "Anillo",   vehiculo: "Descapotable", piel: "#f5d5bd", bio: "Distrae a los guardias con su violín." },
  { id: "rufo",   nombre: "Rufo Atracón",      sexo: "Hombre", aficion: "Cocina",    pelo: "Castaño",   rasgo: "Gafas",    vehiculo: "Limusina",     piel: "#e8b893", bio: "Roba recetas antiguas... y lo que haya en la vitrina." },
  { id: "greta",  nombre: "Greta Espejismo",   sexo: "Mujer",  aficion: "Tenis",     pelo: "Negro",     rasgo: "Sombrero", vehiculo: "Todoterreno",  piel: "#8d5a3b", bio: "Maestra del disfraz: nunca parece la misma." },
  { id: "max",    nombre: "Max Humareda",      sexo: "Hombre", aficion: "Música",    pelo: "Pelirrojo", rasgo: "Anillo",   vehiculo: "Moto",         piel: "#f3cfb3", bio: "Experto en bombas de humo para escapar." },
  { id: "paca",   nombre: "Paca Pellizco",     sexo: "Mujer",  aficion: "Cocina",    pelo: "Castaño",   rasgo: "Cicatriz", vehiculo: "Moto",         piel: "#d9a27a", bio: "Carterista legendaria de los mercados." },
  { id: "otto",   nombre: "Otto Escurridizo",  sexo: "Hombre", aficion: "Ajedrez",   pelo: "Rubio",     rasgo: "Sombrero", vehiculo: "Descapotable", piel: "#f6dcc8", bio: "Planea cada golpe con diez jugadas de ventaja." },
  { id: "irina",  nombre: "Irina Penumbra",    sexo: "Mujer",  aficion: "Alpinismo", pelo: "Castaño",   rasgo: "Gafas",    vehiculo: "Limusina",     piel: "#e9c09e", bio: "Desactiva alarmas a oscuras." },
  { id: "tadeo",  nombre: "Tadeo Picaporte",   sexo: "Hombre", aficion: "Tenis",     pelo: "Rubio",     rasgo: "Tatuaje",  vehiculo: "Limusina",     piel: "#eec4a2", bio: "Se cuela por cualquier puerta de servicio." },
  { id: "sofia",  nombre: "Sofía Sombra",      sexo: "Mujer",  aficion: "Ajedrez",   pelo: "Negro",     rasgo: "Gafas",    vehiculo: "Moto",         piel: "#6f4a33", bio: "Hacker del sindicato; borra cámaras de seguridad." },
  { id: "lucas",  nombre: "Lucas Rapiña",      sexo: "Hombre", aficion: "Alpinismo", pelo: "Pelirrojo", rasgo: "Sombrero", vehiculo: "Descapotable", piel: "#f0c9a8", bio: "Coleccionista de trofeos ajenos." },
];

const JEFA = { id: "bruma", nombre: "Condesa Bruma", sexo: "Mujer", aficion: "Música", pelo: "Negro", rasgo: "Anillo", vehiculo: "Limusina", piel: "#e3b591", bio: "Fundadora del sindicato NIEBLA. Nadie la ha visto dos veces en el mismo país.", jefa: true };

const COLOR_PELO = { "Castaño": "#6b3f1f", "Negro": "#1c1b22", "Pelirrojo": "#c2471d", "Rubio": "#e3b84a" };

function avatarSVG(p, tam) {
  const h = COLOR_PELO[p.pelo];
  const mujer = p.sexo === "Mujer";
  let s = `<svg viewBox="0 0 100 100" width="${tam}" height="${tam}" aria-hidden="true">`;
  s += `<rect width="100" height="100" rx="18" fill="${p.jefa ? "#3a1d4a" : "#1f3347"}"/>`;
  // cuerpo / gabardina
  s += `<path d="M18 100 Q22 72 50 70 Q78 72 82 100Z" fill="${p.jefa ? "#7b2d5b" : "#a7743f"}"/>`;
  s += `<path d="M44 72 L50 86 L56 72Z" fill="#f4efe6"/>`;
  if (mujer) s += `<path d="M26 52 Q24 20 50 18 Q76 20 74 52 L74 74 Q50 80 26 74Z" fill="${h}"/>`;
  s += `<rect x="44" y="58" width="12" height="14" fill="${p.piel}"/>`;
  s += `<ellipse cx="50" cy="44" rx="19" ry="22" fill="${p.piel}"/>`;
  if (!mujer) s += `<path d="M30 42 Q30 18 50 18 Q70 18 70 42 Q66 30 50 30 Q34 30 30 42Z" fill="${h}"/>`;
  else s += `<path d="M31 40 Q34 22 50 22 Q66 22 69 40 Q60 30 50 31 Q40 30 31 40Z" fill="${h}"/>`;
  // ojos y boca
  s += `<circle cx="43" cy="45" r="2.2" fill="#222"/><circle cx="57" cy="45" r="2.2" fill="#222"/>`;
  s += `<path d="M44 55 Q50 ${p.jefa ? 53 : 58} 56 55" stroke="#7a3b2e" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  if (p.rasgo === "Gafas") s += `<g stroke="#111" stroke-width="2" fill="rgba(180,220,255,.35)"><circle cx="43" cy="45" r="6"/><circle cx="57" cy="45" r="6"/><path d="M49 45h2"/></g>`;
  if (p.rasgo === "Sombrero") s += `<ellipse cx="50" cy="26" rx="30" ry="6" fill="#2b2b30"/><path d="M34 26 Q36 8 50 8 Q64 8 66 26Z" fill="#2b2b30"/><rect x="35" y="20" width="30" height="4" fill="#b03a2e"/>`;
  if (p.rasgo === "Cicatriz") s += `<path d="M60 50 l6 8 M61 55 l3 -2 M63 58 l3 -2" stroke="#a33" stroke-width="1.6"/>`;
  if (p.rasgo === "Tatuaje") s += `<path d="M30 88 l3 -7 l3 7 l-7 -4 h8z" fill="#2a6fdb"/>`;
  if (p.rasgo === "Anillo") s += `<circle cx="72" cy="90" r="5" fill="none" stroke="#f5c542" stroke-width="2.5"/><circle cx="72" cy="85" r="2" fill="#9be7ff"/>`;
  s += `</svg>`;
  return s;
}

// Frases de testigos sobre rasgos del sospechoso
const FRASES_RASGO = {
  sexo: { Mujer: ["Era una mujer, de eso estoy seguro.", "La persona que buscan es una mujer; me habló con prisa."], Hombre: ["Era un hombre, lo recuerdo bien.", "Un hombre con mucha prisa, sí."] },
  aficion: {
    Ajedrez: ["Llevaba un tablero de ajedrez de viaje bajo el brazo.", "Me retó a una partida de ajedrez rápido."],
    Alpinismo: ["Tenía cuerdas y mosquetones de escalada en la mochila.", "Hablaba de su próxima cumbre de alpinismo."],
    Cocina: ["Me preguntó por recetas típicas; dijo que le encanta cocinar.", "Llevaba un juego de cuchillos de chef."],
    Música: ["Iba tarareando una melodía y cargaba un estuche de violín.", "Me dijo que no puede vivir sin música."],
    Tenis: ["Llevaba una raqueta de tenis en la espalda.", "Comentó que tenía un partido de tenis pendiente."],
  },
  pelo: {
    Castaño: ["Tenía el pelo castaño.", "Recuerdo su pelo castaño."], Negro: ["Tenía el pelo negro azabache.", "Pelo negro, muy cuidado."],
    Pelirrojo: ["Era pelirrojo o pelirroja, imposible no fijarse.", "Tenía el pelo rojo como el fuego."], Rubio: ["Tenía el pelo rubio.", "Me fijé en su pelo rubio."],
  },
  rasgo: {
    Anillo: ["Llevaba un anillo con una piedra azul enorme.", "Me fijé en un anillo dorado muy llamativo."],
    Cicatriz: ["Tenía una cicatriz en la mejilla.", "Me llamó la atención una cicatriz en su cara."],
    Gafas: ["Llevaba gafas redondas.", "Se ajustaba las gafas todo el rato."],
    Sombrero: ["Llevaba un sombrero de ala ancha.", "No se quitó el sombrero en ningún momento."],
    Tatuaje: ["Tenía un tatuaje de estrella en la muñeca.", "Vi que llevaba un tatuaje en el brazo."],
  },
  vehiculo: {
    Descapotable: ["Se fue en un descapotable rojo.", "Aparcó un descapotable en la puerta."],
    Limusina: ["Le esperaba una limusina negra.", "Bajó de una limusina, ¡imagínese!"],
    Moto: ["Se marchó en una moto a toda velocidad.", "Llevaba un casco de moto en la mano."],
    Todoterreno: ["Conducía un todoterreno lleno de barro.", "Lo vi subir a un todoterreno."],
  },
};
