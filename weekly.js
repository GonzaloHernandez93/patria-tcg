'use strict';

// Pruebas de la semana: tres duelos con una regla en contra, los mismos para todos de lunes a domingo. Salen de la fecha, sin servidor.
// Vive en profile.weekly: { key: lunes de esa semana, won: pruebas ganadas }. Ganar las tres da una carta dorada.
//   lend: qué personajes lleva el mazo prestado. Las demás se juegan con el mazo propio.
//   health y foe: resistencia inicial de cada lado. turns: turnos para ganar. level: nivel del rival, si no es el de siempre para esa prueba.
const WEEKLY_WOMEN = 'azurduy macacha remedios mariquita ezcurra cespedes pedraza echevarria cuenca camila manuelita manso gorriti chacha escalada meneses delfina rosende moro ares tenorio eduarda paula loreto chapanay'.split(' ');
const WEEKLY_RULES = {
  sable: { name:'Solo Sable', text:'Tu mazo prestado lleva únicamente personajes de Sable.', level:'dificil', lend: c => c.trait === 'sable' },
  lanza: { name:'Solo Lanza', text:'Tu mazo prestado lleva únicamente personajes de Lanza.', level:'dificil', lend: c => c.trait === 'lanza' },
  pluma: { name:'Solo Pluma', text:'Tu mazo prestado lleva únicamente personajes de Pluma.', level:'dificil', lend: c => c.trait === 'pluma' },
  mujeres: { name:'Ellas al mando', text:'Todos los personajes de tu mazo prestado son mujeres.', level:'dificil', lend: c => WEEKLY_WOMEN.includes(c.id) },
  comunes: { name:'Sin grandes nombres', text:'Todos los personajes de tu mazo prestado son cartas comunes.', lend: c => c.rarity === 'COMÚN' },
  media: { name:'A media fuerza', text:'Empezás con 5000 de resistencia, y tu rival, con 10000.', health:5000 },
  sinpoder: { name:'Sin ayuda', text:'No podés usar el poder de tu protagonista.', noPower:true },
  sueltas: { name:'Cada cual por su lado', text:'Nadie puede unir personajes, ni vos ni tu rival. Los refuerzos sí se pueden sumar.', single:true },
  rodeado: { name:'Terreno tomado', text:'Tu rival empieza con dos personajes en defensa y una emboscada preparada.', siege:true },
  reloj: { name:'Contra reloj', text:'Tenés 6 turnos para ganar. Si no alcanza, perdés.', turns:6 },
  curtido: { name:'Hueso duro', text:'Tu rival empieza con 14000 de resistencia.', foe:14000 },
};
// Las reglas rotan semana a semana, para que ninguna se repita en dos seguidas: un mazo prestado y dos con el mazo propio, la última en Difícil.
const WEEKLY_TURNS = [['sable', 'mujeres', 'lanza', 'comunes', 'pluma'], ['reloj', 'sueltas', 'rodeado'], ['sinpoder', 'media', 'curtido']];
const WEEKLY_LEVELS = ['normal', 'normal', 'dificil'];
const WEEKLY_PACKS = 1; // Sobre de más la primera vez que se gana cada prueba.

/** El lunes de la semana de una fecha: así se llama cada semana. */
const weekKey = (date = new Date()) => dayKey(new Date(date.getFullYear(), date.getMonth(), date.getDate() - (date.getDay() + 6) % 7));
/** Días que le quedan a la semana, contando el de hoy. */
const weekDaysLeft = (date = new Date()) => 7 - (date.getDay() + 6) % 7;

/** Las tres pruebas de una semana. `hero` solo figura en la del mazo prestado; `rivals` trae un suplente por si coincide con quien juega. */
function weeklyTrials(key = weekKey()) {
  const week = Math.floor(Date.parse(`${key}T00:00:00Z`) / 6048e5);
  const random = seededRandom(`patria semana ${key}`);
  const draw = (list) => list.splice(Math.floor(random() * list.length), 1)[0];
  return [week, week, week + Math.floor(week / 3)].map((turn, n) => {
    const rule = WEEKLY_TURNS[n][turn % WEEKLY_TURNS[n].length];
    const { lend } = WEEKLY_RULES[rule];
    const fits = lend && LEADER_IDS.filter(id => lend(cardOf(id)));
    const hero = lend ? draw(fits.length ? fits : [...LEADER_IDS]) : null;
    const pool = LEADER_IDS.filter(id => id !== hero);
    return { key, n, rule, level: WEEKLY_RULES[rule].level || WEEKLY_LEVELS[n], hero, rivals: [draw(pool), draw(pool)] };
  });
}
/** El mazo prestado de una prueba: el mejor que se puede armar cumpliendo la regla. */
const weeklyDeck = ({ hero, rule }) => suggestDeck(hero, 'uniones', Object.fromEntries(COLLECTIBLE.filter(id => !isPerson(id) || WEEKLY_RULES[rule].lend(cardOf(id))).map(id => [id, MAX_COPIES]))).ids;

/** Todo lo que hace falta para empezar una prueba: { leader, options }. */
function weeklyMatch(trial, leader = profile.leader) {
  const who = trial.hero || leader;
  const { health, foe, turns, single, noPower, siege } = WEEKLY_RULES[trial.rule];
  return { leader: who, options: { ...(trial.hero ? { deck: weeklyDeck(trial) } : {}), rival: trial.rivals.find(id => id !== who), level: trial.level, weekly: { key: trial.key, n: trial.n, rule: trial.rule, health, foe, turns, single, noPower, siege } } };
}

const weeklyWon = (key = weekKey()) => profile.weekly.key === key ? profile.weekly.won : [];

/** Anota una prueba ganada. Devuelve null si no suma (ya estaba ganada o es de una semana anterior) o { packs, all, gold }. */
function winTrial({ key, n }) {
  if (key < profile.weekly.key || weeklyWon(key).includes(n)) return null;
  profile.weekly = { key, won: [...weeklyWon(key), n] };
  const prize = { packs: WEEKLY_PACKS, all: profile.weekly.won.length === WEEKLY_TURNS.length, gold: null };
  if (!prize.all) return prize;
  profile.weeks += 1;
  const pool = missingGold();
  prize.gold = pool.length ? pickRandom(pool) : null;
  if (prize.gold) profile.gold.push(prize.gold);
  return prize;
}

/** Revisa una prueba guardada en una partida en curso; las reglas se vuelven a leer de acá. */
function sanitizeTrial(saved) {
  if (!/^\d{4}-\d\d-\d\d$/.test(saved.key) || !Object.hasOwn(WEEKLY_RULES, saved.rule) || !Object.hasOwn(WEEKLY_TURNS, saved.n)) return null;
  const { health, foe, turns, single, noPower, siege } = WEEKLY_RULES[saved.rule];
  return { key: saved.key, n: saved.n, rule: saved.rule, health, foe, turns, single, noPower, siege };
}
