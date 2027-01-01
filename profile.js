'use strict';

// Progreso de quien juega: colección, mazos, sobres, campaña y partida en curso.
// Se guarda en localStorage; si el navegador no lo permite, el juego funciona igual sin guardar.
const PROFILE_KEY = 'patria-tcg:perfil';
const MATCH_KEY = 'patria-tcg:partida';
const PACK_SIZE = 3;
const GOLD_RATE = .3; // Cuánto pesa una carta dorada frente a una copia que falta.
const LEADER_IDS = Object.keys(LEADERS);
const COLLECTIBLE = Object.keys(CARD_LIBRARY).filter(id => !CARD_LIBRARY[id].token);
const UNION_IDS = [...[TRAIT_UNIONS, MIXED_UNIONS].flatMap(Object.values).flat(), ...Object.keys(REGION_UNIONS), ...Object.keys(HISTORIC_UNIONS)];
// Perfiles de la versión 1.x: cartas y batallas que cambiaron de nombre.
const RENAMED = { restauradores:'exodo', pactofederal:'congreso', ligainterior:'bandera', tablada:'latablada1829' };
let profile = null;

function readStore(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
}
function writeStore(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch { return false; }
}

function newProfile() {
  const owned = Object.fromEntries(STARTER_CARDS.map(id => [id, MAX_COPIES]));
  return {
    owned,
    leader: 'sanmartin',
    decks: Object.fromEntries(LEADER_IDS.map(id => [id, starterDeck(id)])),
    packs: 2,
    halfPack: 0,
    done: [],
    other: [],   // Batallas ganadas del otro lado.
    stats: Object.fromEntries(LEADER_IDS.map(id => [id, { won:0, lost:0 }])),
    before: { won:0, lost:0 }, // Partidas jugadas en la versión 1.x.
    level: 'normal',
    sound: true,
    learned: false,
    music: 60,   // Volumen de la música y de los efectos, de 0 a 100.
    effects: 80,
    unions: [],  // Uniones descubiertas.
    medals: [],  // Logros conseguidos.
    lastDaily: '', // Fecha del último desafío del día ganado.
    dailies: 0,  // Desafíos del día ganados.
    weekly: { key:'', won:[] }, // Pruebas ganadas de la semana (ver weekly.js).
    trivia: { key:'', picks:[] }, // Ronda de trivia del día (ver trivia.js).
    rounds: 0,   // Rondas de trivia ganadas.
    perfects: 0, // Rondas con las cinco respuestas bien.
    weeks: 0,    // Semanas con las tres pruebas ganadas.
    tries: {}, choices: {},   // Derrotas en cada batalla de la campaña que falta ganar.
    march: null, // La marcha en pausa: { leader, step, health, last }.
    best: 0,     // Récord de la marcha: rivales vencidos seguidos.
    cup: null,   // El torneo en curso o el último jugado (ver cup.js).
    cups: 0,     // Torneos ganados.
    gold: [],    // Cartas que ya salieron en su versión dorada.
    streak: { level: '', wins: 0 }, // Victorias seguidas en partidas sueltas de un mismo nivel.
    speed: 'completas', // Velocidad de las escenas.
    version: 3,
  };
}

/** Arma un perfil válido a partir de datos guardados, descartando lo que no sirva. */
function sanitizeProfile(saved) {
  const base = newProfile();
  const count = (value) => Number.isInteger(value) && value > 0 ? value : 0;
  if (saved && typeof saved === 'object') {
    const old = saved.stats?.unitarios ? saved.stats : null;
    const formerId = (id) => Object.keys(RENAMED).find(key => RENAMED[key] === id);
    for (const id of COLLECTIBLE) {
      const copies = Math.min(MAX_COPIES, Math.max(count(saved.owned?.[id]), count(saved.owned?.[formerId(id)]), base.owned[id] || 0));
      if (copies) base.owned[id] = copies;
    }
    for (const id of LEADER_IDS) {
      const deck = saved.decks?.[id];
      if (saved.version === 3 && isValidDeck(deck) && ownsDeck(base, deck)) base.decks[id] = deck;
      base.stats[id] = { won: count(saved.stats?.[id]?.won), lost: count(saved.stats?.[id]?.lost) };
    }
    base.before = old
      ? { won: count(old.unitarios?.won) + count(old.federales?.won), lost: count(old.unitarios?.lost) + count(old.federales?.lost) }
      : { won: count(saved.before?.won), lost: count(saved.before?.lost) };
    if (Object.hasOwn(LEADERS, saved.leader)) base.leader = saved.leader;
    if (Number.isInteger(saved.packs) && saved.packs >= 0) base.packs = saved.packs;
    base.halfPack = count(saved.halfPack) ? 1 : 0;
    if (Array.isArray(saved.done)) base.done = CAMPAIGN.map(m => m.id).filter(id => saved.done.includes(id) || saved.done.includes(formerId(id)));
    if (Array.isArray(saved.other)) base.other = CAMPAIGN.map(m => m.id).filter(id => saved.other.includes(id) && base.done.includes(id));
    if (Object.hasOwn(AI_LEVELS, saved.level)) base.level = saved.level;
    base.sound = saved.sound !== false;
    base.learned = saved.version === 3 && saved.learned === true;
    for (const key of ['music', 'effects']) if (Number.isInteger(saved[key]) && saved[key] >= 0 && saved[key] <= 100) base[key] = saved[key];
    if (Array.isArray(saved.unions)) base.unions = UNION_IDS.filter(id => saved.unions.includes(id));
    base.best = count(saved.best);
    if (Array.isArray(saved.medals)) base.medals = MEDALS.map(m => m.id).filter(id => saved.medals.includes(id));
    if (/^\d{4}-\d\d-\d\d$/.test(saved.lastDaily)) base.lastDaily = saved.lastDaily;
    base.dailies = count(saved.dailies);
    if (/^\d{4}-\d\d-\d\d$/.test(saved.weekly?.key) && Array.isArray(saved.weekly.won)) base.weekly = { key: saved.weekly.key, won: [0, 1, 2].filter(n => saved.weekly.won.includes(n)) };
    base.weeks = count(saved.weeks);
    if (/^\d{4}-\d\d-\d\d$/.test(saved.trivia?.key) && Array.isArray(saved.trivia.picks) && saved.trivia.picks.length <= 5 && saved.trivia.picks.every(n => [0, 1, 2, 3].includes(n))) base.trivia = { key: saved.trivia.key, picks: [...saved.trivia.picks] };
    base.rounds = count(saved.rounds);
    base.perfects = count(saved.perfects);
    for (const { id } of CAMPAIGN) for (const key of [id, otherKey(id)]) if (count(saved.tries?.[key])) base.tries[key] = saved.tries[key];
    for (const { id } of CAMPAIGN) if (Array.isArray(saved.choices?.[id])) base.choices[id] = [0, 1].filter(n => saved.choices[id].includes(n));
    const m = saved.march;
    if (m && Object.hasOwn(LEADERS, m.leader) && count(m.step) > 1 && count(m.health) && m.health <= MAX_HEALTH) base.march = { leader: m.leader, step: m.step, health: m.health, last: Object.hasOwn(LEADERS, m.last) ? m.last : null };
    base.cup = sanitizeCup(saved.cup);
    base.cups = count(saved.cups);
    if (Array.isArray(saved.gold)) base.gold = COLLECTIBLE.filter(id => saved.gold.includes(id) && base.owned[id] === MAX_COPIES);
    if (Object.hasOwn(AI_LEVELS, saved.streak?.level)) base.streak = { level: saved.streak.level, wins: count(saved.streak.wins) };
    if (saved.speed === 'rapidas') base.speed = saved.speed;
  }
  return base;
}
function loadProfile() {
  profile = sanitizeProfile(readStore(PROFILE_KEY));
  return profile;
}
const saveProfile = () => writeStore(PROFILE_KEY, profile);

// Código para llevar el progreso a otro dispositivo. PATRIA2 va comprimido e incluye la partida en curso; PATRIA1 es el de versiones
// anteriores, que se sigue leyendo y se usa si el navegador no sabe comprimir.
const CODE_PREFIX = 'PATRIA1.', CODE_PREFIX_2 = 'PATRIA2.';
const CODE_LIMIT = 200000;
const throughStream = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
async function exportProgress() {
  const old = CODE_PREFIX + btoa(JSON.stringify(profile));
  try {
    const bytes = await throughStream(new TextEncoder().encode(JSON.stringify({ profile, match: readStore(MATCH_KEY) })), new CompressionStream('deflate-raw'));
    return CODE_PREFIX_2 + btoa(Array.from(bytes, b => String.fromCharCode(b)).join('')).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
  } catch { return old; }
}
/** Lee un código sin aplicar nada: devuelve { profile, match } ya revisado, o null si no sirve. */
async function readProgress(code) {
  try {
    const clean = code.replace(/\s/g, '');
    if (clean.length > CODE_LIMIT) return null;
    let data = null, match = null;
    if (clean.startsWith(CODE_PREFIX)) data = JSON.parse(atob(clean.slice(CODE_PREFIX.length)));
    else if (clean.startsWith(CODE_PREFIX_2)) {
      const raw = atob(clean.slice(CODE_PREFIX_2.length).replaceAll('-', '+').replaceAll('_', '/'));
      ({ profile: data, match } = JSON.parse(new TextDecoder().decode(await throughStream(Uint8Array.from(raw, c => c.charCodeAt(0)), new DecompressionStream('deflate-raw')))));
    }
    if (!data || !data.owned || typeof data.owned !== 'object' || !data.decks || typeof data.decks !== 'object') return null;
    return { profile: sanitizeProfile(data), match: match && typeof match === 'object' ? match : null };
  } catch { return null; }
}
/** Reemplaza el progreso de este navegador por el leído. loadMatch revisa la partida cuando se abre. */
function applyProgress(read) {
  profile = read.profile;
  state = null;
  writeStore(MATCH_KEY, read.match);
  return saveProfile();
}

const countCopies = (deck, id) => deck.filter(x => x === id).length;
const ownsDeck = (who, deck) => deck.every(id => countCopies(deck, id) <= (who.owned[id] || 0));

/** El nivel que conviene probar después de tres victorias seguidas, o ''. */
const STREAK_WINS = 3;
function nextLevel(level) {
  const levels = Object.keys(AI_LEVELS);
  return profile.streak.level === level && profile.streak.wins >= STREAK_WINS && levels[levels.indexOf(level) + 1] || '';
}

/** Copias que faltan para completar la colección. */
function missingCopies() {
  return COLLECTIBLE.flatMap(id => Array(MAX_COPIES - (profile.owned[id] || 0)).fill(id));
}
/** Cartas que todavía pueden salir doradas: las que ya tienen sus dos copias. */
const missingGold = () => COLLECTIBLE.filter(id => profile.owned[id] === MAX_COPIES && !profile.gold.includes(id));
/** Regala una carta dorada al azar, o null si ya no falta ninguna. */
function giveGold() {
  const pool = missingGold();
  const gold = pool.length ? pickRandom(pool) : null;
  if (gold) profile.gold.push(gold);
  return gold;
}
const collectionDone = () => !missingCopies().length && !missingGold().length;
const packsAvailable = () => collectionDone() ? 0 : profile.packs;

/** Abre un sobre: salen copias que faltan o versiones doradas, con más chances para las rarezas comunes. La mejor queda al final. */
function openPack() {
  if (!packsAvailable()) return [];
  const cards = [];
  while (cards.length < PACK_SIZE) {
    const copies = missingCopies();
    const pool = [...copies.map(id => ({ id, gold: false, weight: RARITY_WEIGHT[cardOf(id).rarity] })), ...missingGold().map(id => ({ id, gold: true, weight: RARITY_WEIGHT[cardOf(id).rarity] * GOLD_RATE }))];
    if (!pool.length) break;
    let roll = Math.random() * pool.reduce((sum, x) => sum + x.weight, 0);
    const { id, gold } = pool.find(x => (roll -= x.weight) < 0) || pool.at(-1);
    cards.push({ id, gold, isNew: !profile.owned[id] });
    if (gold) profile.gold.push(id); else profile.owned[id] = (profile.owned[id] || 0) + 1;
  }
  const worth = (c) => c.gold * 10 - RARITY_WEIGHT[cardOf(c.id).rarity];
  cards.sort((a, b) => worth(a) - worth(b));
  profile.packs -= 1;
  saveProfile();
  return cards;
}

/** Anota una unión; devuelve true si es la primera vez que aparece. */
function discoverUnion(id) {
  if (!UNION_IDS.includes(id) || profile.unions.includes(id)) return false;
  profile.unions.push(id);
  saveProfile();
  return true;
}

const MARCH_REST = 1500; // Resistencia que se recupera entre un rival y otro de la marcha.
/** Próximo duelo de la marcha después de ganar uno. */
const nextMarch = (match) => ({ leader: match.player.leader, last: match.ai.leader, step: match.march.step + 1, health: Math.min(MAX_HEALTH, match.player.health + MARCH_REST) });
const marchLevel = (step) => step < 3 ? 'facil' : step < 7 ? 'normal' : 'dificil';

const findMission = (id) => CAMPAIGN.find(m => m.id === id) || null;
/** Con dos derrotas en una batalla, se ofrece jugarla en Fácil. */
const helpOffered = (mission) => mission.level !== 'facil' && (profile.tries[mission.id] || 0) >= 2;
/** Cómo se anotan las derrotas de una batalla jugada del otro lado. */
const otherKey = (id) => `otro:${id}`;
/** Del otro lado, la ayuda es que el rival empiece con menos resistencia. */
const otherHelp = (id) => (profile.tries[otherKey(id)] || 0) >= 2;
/** Próxima batalla del otro lado que ya se puede jugar y falta ganar. */
const nextOther = () => CAMPAIGN.find(m => profile.done.includes(m.id) && !profile.other.includes(m.id)) || null;
const stepPaths = (step) => step.paths || [step];
/** Batallas que abren una batalla: la anterior del camino o, si es la primera, el final de cualquier camino del tramo previo. */
const missionBefore = (id) => {
  const step = CAMPAIGN_MAP.findIndex(s => stepPaths(s).some(p => p.missions.includes(id)));
  const { missions } = stepPaths(CAMPAIGN_MAP[step]).find(p => p.missions.includes(id));
  const at = missions.indexOf(id);
  return at ? [missions[at - 1]] : step ? stepPaths(CAMPAIGN_MAP[step - 1]).map(p => p.missions.at(-1)) : [];
};
/** Batallas que siguen a una: más de una si ahí se abre una bifurcación. */
const missionsAfter = (id) => CAMPAIGN.filter(m => missionBefore(m.id).includes(id));
/** Las ya ganadas siguen abiertas. */
const missionUnlocked = (id) => profile.done.includes(id) || !missionBefore(id).length || missionBefore(id).some(x => profile.done.includes(x));
const choiceWon = (id, n) => !!profile.choices[id]?.includes(n);

/** Registra el final de una partida y devuelve la recompensa: { packs, half, firstTime, daily, trial, medals, rank }. */
function recordResult(match, surrendered = false) {
  const won = match.winner === 'player';
  const stats = profile.stats[match.player.leader];
  const cup = match.cup && profile.cup?.live ? profile.cup : null;
  if (cup) advanceCup(cup, won, match[match.winner].health || MAX_HEALTH);
  if (match.missionId) {
    const key = match.other ? otherKey(match.missionId) : match.missionId;
    if (won) delete profile.tries[key]; else profile.tries[key] = (profile.tries[key] || 0) + 1;
  }
  const single = !match.missionId && !match.cup && !match.march && !match.daily && !match.weekly;
  if (single) profile.streak = { level: match.level, wins: won ? (profile.streak.level === match.level ? profile.streak.wins : 0) + 1 : 0 };
  const reward = { packs: 0, half: false, firstTime: false, otherGold: null, daily: false, trial: null, cup: false, medals: [], rank: '' };
  if (won) {
    if (!match.other) stats.won += 1; // Del otro lado no se juega con un protagonista: esas victorias se cuentan aparte.
    reward.rank = matchRank(match);
    reward.packs = reward.rank === 'S' ? 2 : 1;
    if (single && match.level === 'leyenda') reward.packs += 1;
    if (match.march) {
      reward.packs = 1;
      profile.march = nextMarch(match);
      profile.best = Math.max(profile.best, match.march.step);
    }
    if (match.cup) reward.packs = 1;
    if (cup && cupChampion(cup)) {
      profile.cups += 1;
      reward.packs += CUP_PACKS;
      reward.cup = true;
    }
    if (match.other) {
      if (!profile.other.includes(match.missionId)) {
        profile.other.push(match.missionId);
        reward.packs += 1;
        reward.firstTime = true;
        // Cada cinco, una carta dorada.
        if (profile.other.length % 5 === 0) reward.otherGold = giveGold();
      }
    } else if (match.missionId && match.choice !== null && !choiceWon(match.missionId, match.choice)) (profile.choices[match.missionId] ||= []).push(match.choice);
    if (match.missionId && !match.other && !profile.done.includes(match.missionId)) {
      profile.done.push(match.missionId);
      reward.packs += 1;
      reward.firstTime = true;
    }
    if (match.daily && !dailyDone(match.daily.key)) {
      profile.lastDaily = match.daily.key;
      profile.dailies += 1;
      reward.packs += DAILY_PACKS;
      reward.daily = true;
    }
    if (match.weekly) {
      reward.trial = winTrial(match.weekly);
      reward.packs += reward.trial?.packs || 0;
    }
  } else {
    if (!match.other) stats.lost += 1;
    if (!surrendered) {
      profile.halfPack += 1;
      if (profile.halfPack === 2) { profile.halfPack = 0; reward.packs = 1; } else reward.half = true;
    }
  }
  profile.packs += reward.packs;
  saveProfile();
  reward.medals = claimMedals(match);
  reward.packs += reward.medals.length;
  return reward;
}

// El tutorial no se guarda, para no pisar una partida en curso.
function saveMatch() {
  if (state && state.tutorial) return false;
  if (state && !state.cup) forfeitCup();
  return writeStore(MATCH_KEY, state && !state.gameOver ? { ...state, version: 3, events: [] } : null);
}
const clearMatch = () => writeStore(MATCH_KEY, null);

/** Recupera la partida guardada, o null si no hay o no es compatible. */
function loadMatch() {
  const saved = readStore(MATCH_KEY);
  try {
    if (!saved || saved.version !== 3 || saved.gameOver || saved.currentSide !== 'player') return null;
    const whole = (...values) => values.every(Number.isInteger);
    const known = (id) => Object.hasOwn(CARD_LIBRARY, id);
    for (const side of [saved.player, saved.ai]) {
      const units = side.slots.filter(Boolean);
      if (!Object.hasOwn(CARD_LIBRARY, side.trap) || !isTrap(side.trap)) side.trap = null;
      side.sprung = Number.isInteger(side.sprung) ? side.sprung : 0;
      side.sworn = side.sworn === true;
      if (!Array.isArray(side.fallen) || !side.fallen.every(known)) side.fallen = [];
      if (!Object.hasOwn(LEADERS, side.leader) || typeof side.name !== 'string' || !Object.hasOwn(PEOPLE, side.portrait)) return null;
      if (![...side.deck, ...side.hand].every(known) || side.hand.length > HAND_SIZE || side.slots.length !== MAX_UNITS) return null;
      if (!whole(side.health, side.maxHealth, side.turnCount, side.plays, side.fatigue) || side.health < 1 || side.maxHealth < side.health) return null;
      if (!units.every(u => typeof u.uid === 'string' && known(u.cardId) && cardOf(u.cardId).type === 'personaje' && ['attack', 'defense'].includes(u.position) && whole(u.bonusAtk, u.bonusDef, u.turnAtk))) return null;
    }
    if (saved.terrain !== null && cardOf(saved.terrain)?.type !== 'provincia') return null;
    if (saved.duel && !(Array.isArray(saved.duel.recap) && saved.duel.recap.every(line => typeof line === 'string') && [saved.player, saved.ai].every(side => whole(saved.duel.score?.[side.leader])))) return null;
    if (saved.daily && !(typeof saved.daily.key === 'string' && Object.hasOwn(DAILY_RULES, saved.daily.rule))) return null;
    saved.weekly = saved.weekly ? sanitizeTrial(saved.weekly) : null;
    if (saved.cup && !Object.hasOwn(CUP_ROUNDS, saved.cup.round)) return null;
    if (!(findMission(saved.missionId) && [0, 1].includes(saved.choice))) saved.choice = null;
    saved.other = saved.other === true && saved.choice !== null;
    if (saved.march && !whole(saved.march.step, saved.march.health)) return null;
    if (!Object.hasOwn(AI_LEVELS, saved.level) || !Array.isArray(saved.log) || !whole(saved.nextUid)) return null;
    return { ...saved, events: [] };
  } catch { return null; }
}
