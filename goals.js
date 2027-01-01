'use strict';

// Metas de largo plazo: el desafío del día y los logros.

// ───────────── Desafío del día ─────────────
// Sale de la fecha, sin servidor: el mismo día, a todos les toca el mismo duelo. Los mazos se mezclan en cada intento.
const DAILY_PACKS = 2;
const DAILY_RULES = {
  doble: { name:'Doble jugada', text:'Cada turno, los dos tienen dos jugadas.' },
  descubierto: { name:'Cartas a la vista', text:'Todos los personajes entran descubiertos.' },
  corto: { name:'Duelo corto', text:'Los dos empiezan con 5000 de resistencia.' },
  refuerzos: { name:'Refuerzos', text:'Los dos empiezan con dos personajes en defensa.' },
  recarga: { name:'Segundo aire', text:'En el turno 4, los dos recuperan su poder.' },
};
const dayKey = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

/** Números al azar que se repiten para la misma semilla. */
function seededRandom(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return () => {
    h = h + 0x6D2B79F5 | 0;
    let t = Math.imul(h ^ h >>> 15, 1 | h);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function dailyChallenge(key = dayKey()) {
  const random = seededRandom(`patria ${key}`);
  const pick = (list) => list[Math.floor(random() * list.length)];
  const hero = pick(LEADER_IDS); // El terreno favorece a su rasgo, para que ningún día sea imposible.
  const rival = pick(LEADER_IDS.filter(id => id !== hero));
  return { key, hero, rival, rule: pick(Object.keys(DAILY_RULES)), terrain: pick(COLLECTIBLE.filter(id => cardOf(id).type === 'provincia' && cardOf(id).trait === cardOf(hero).trait)), level: 'normal' };
}
const dailyDone = (key = dayKey()) => profile.lastDaily === key;

// ───────────── Logros ─────────────
// have/need: metas que se acumulan. feat: hazañas de una sola partida ganada. art: carta que ilustra la medalla.
const wins = () => LEADER_IDS.reduce((sum, id) => sum + profile.stats[id].won, profile.before.won);
const WOMEN_LEADERS = ['azurduy', 'macacha', 'remedios', 'mariquita', 'ares'];
const MEDALS = [
  { id:'primera', name:'Bautismo de fuego', text:'Ganá tu primera partida.', art:'patricios', need:1, have: wins },
  { id:'veterano', name:'Tropa veterana', text:'Ganá 25 partidas.', art:'granaderos', need:25, have: wins },
  { id:'media', name:'A mitad de camino', text:'Ganá 8 batallas de la campaña.', art:'cruce', need:8, have: () => profile.done.length },
  { id:'campania', name:'De 1811 a 1862', text:'Completá la campaña.', art:'constitucion', need: CAMPAIGN.length, have: () => profile.done.length },
  { id:'caminos', name:'¿Y si hubiera sido distinto?', text:'Ganá 5 batallas de la campaña con cada una de sus dos decisiones.', art:'chasquis', need:5, have: () => CAMPAIGN.filter(m => choiceWon(m.id, 0) && choiceWon(m.id, 1)).length },
  { id:'otrolado', name:'Del otro lado', text:'Ganá una batalla de la campaña del lado contrario.', art:'yatasto', need:1, have: () => profile.other.length },
  { id:'otrolados', name:'Dos campanas', text:'Ganá todas las batallas de la campaña también del lado contrario.', art:'congreso', need: CAMPAIGN.length, have: () => profile.other.length },
  { id:'union', name:'La unión hace la fuerza', text:'Descubrí tu primera unión.', art:'yatasto', need:1, have: () => profile.unions.length },
  { id:'uniones', name:'Tejer alianzas', text:'Descubrí 15 uniones.', art:'sociedad', need:15, have: () => profile.unions.length },
  { id:'album', name:'Álbum completo', text:'Descubrí todas las uniones.', art:'congreso', need: UNION_IDS.length, have: () => profile.unions.length },
  { id:'regiones', name:'Un país entero', text:'Formá las cinco milicias regionales.', art:'cuyanos', need: Object.keys(REGION_UNIONS).length, have: () => Object.keys(REGION_UNIONS).filter(id => profile.unions.includes(id)).length },
  { id:'tercera', name:'Tercer nivel', text:'Formá el Ejército Libertador, el Pueblo en armas o las Provincias Unidas.', art:'libertador', need:1, have: () => Object.values(TRAIT_UNIONS).filter(ids => profile.unions.includes(ids[2])).length },
  { id:'todos', name:'Los dieciséis', text:'Ganá al menos una vez con cada protagonista.', art:'primerajunta', need: LEADER_IDS.length, have: () => LEADER_IDS.filter(id => profile.stats[id].won).length },
  { id:'ellas', name:'Mujeres al frente', text:'Ganá con Azurduy, Macacha, Remedios, Mariquita y Eulalia Ares.', art:'soldadas', need: WOMEN_LEADERS.length, have: () => WOMEN_LEADERS.filter(id => profile.stats[id].won).length },
  { id:'marcha3', name:'Buen paso', text:'Vencé a 3 rivales seguidos en La marcha.', art:'montonera', need:3, have: () => profile.best },
  { id:'marcha7', name:'Marcha forzada', text:'Vencé a 7 rivales seguidos en La marcha.', art:'lanceros', need:7, have: () => profile.best },
  { id:'torneo', name:'La copa es tuya', text:'Ganá un torneo de ocho.', art:'copa', need:1, have: () => profile.cups },
  { id:'torneos', name:'Vitrina llena', text:'Ganá 3 torneos de ocho.', art:'copa', need:3, have: () => profile.cups },
  { id:'desafio', name:'Desafío aceptado', text:'Ganá un desafío del día.', art:'revolucion', need:1, have: () => profile.dailies },
  { id:'desafios', name:'Siempre a mano', text:'Ganá 10 desafíos del día. No hace falta que sean seguidos.', art:'asamblea', need:10, have: () => profile.dailies },
  { id:'prueba', name:'A prueba', text:'Ganá una de las pruebas de la semana.', art:'baterias', need:1, have: () => profile.weeks || profile.weekly.won.length },
  { id:'semanas', name:'Mes cumplido', text:'Ganá las tres pruebas en 4 semanas. No hace falta que sean seguidas.', art:'congreso', need:4, have: () => profile.weeks },
  { id:'trivia', name:'Buena memoria', text:'Ganá 5 rondas de la trivia del día. No hace falta que sean seguidas.', art:'universidad', need:5, have: () => profile.rounds },
  { id:'diez', name:'Diez felicitado', text:'Respondé bien las cinco preguntas de una trivia del día.', art:'escuelas', need:1, have: () => profile.perfects },
  { id:'coleccion', name:'Colección completa', text:'Conseguí las dos copias de todas las cartas.', art:'bandera', need: COLLECTIBLE.length * MAX_COPIES, have: () => COLLECTIBLE.length * MAX_COPIES - missingCopies().length },
  { id:'doradas', name:'Brillo propio', text:'Conseguí 10 cartas doradas.', art:'constitucion', need:10, have: () => profile.gold.length },
  { id:'ilesa', name:'Sin un rasguño', text:'Ganá una partida con toda la resistencia.', art:'andes', feat: (m) => m.player.health === m.player.maxHealth && !m.march },
  { id:'nadie', name:'Nadie queda atrás', text:'Ganá sin que caiga ningún personaje tuyo.', art:'exodo', feat: (m) => !m.player.fallen.length },
  { id:'rapida', name:'Carga relámpago', text:'Ganá en 3 turnos o menos.', art:'sanlorenzo', feat: (m) => m.player.turnCount <= 3 },
  { id:'filo', name:'Por un pelo', text:'Ganá con 1000 de resistencia o menos.', art:'obligado', feat: (m) => m.player.health <= 1000 },
  { id:'propia', name:'Con lo puesto', text:'Ganá en Difícil o Leyenda sin usar tu poder.', art:'baterias', feat: (m) => isHard(m.level) && !m.player.powerUsed },
  { id:'celada', name:'Cayeron en la celada', text:'Ganá una partida en la que el rival cayó en 2 emboscadas.', art:'emboscada', feat: (m) => m.player.sprung >= 2 },
  { id:'maestria', name:'Estrategia impecable', text:'Ganá en Difícil o Leyenda con calificación S.', art:'latablada', feat: (m) => isHard(m.level) && matchRank(m) === 'S' },
  { id:'leyenda', name:'De leyenda', text:'Ganá una partida en Leyenda.', art:'granaderos', feat: (m) => m.level === 'leyenda' },
];

/** Entrega los logros recién cumplidos (1 sobre cada uno). `match`: la partida que acaba de terminar, si la hay. */
function claimMedals(match = null) {
  const won = match?.winner === 'player' ? match : null;
  const fresh = MEDALS.filter(m => !profile.medals.includes(m.id) && (m.feat ? won && m.feat(won) : m.have() >= m.need));
  if (!fresh.length) return [];
  profile.medals.push(...fresh.map(m => m.id));
  profile.packs += fresh.length;
  saveProfile();
  return fresh;
}
