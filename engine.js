'use strict';

// Reglas de la partida. Este archivo no toca la interfaz: modifica `state` y anota en
// `state.events` lo que pasó, para que game.js y battle.js lo muestren.
const HAND_SIZE = 5;
const MAX_UNITS = 5;
const MAX_HEALTH = 10000;
const DECK_SIZE = 24;
const MAX_COPIES = 2;
const MAX_UNION = 3;
const TRAIT_BONUS = 500;
const TERRAIN_BONUS = 300;
const FATIGUE = 500;
let state = null;

const otherSide = (side) => side === 'player' ? 'ai' : 'player';
const getSide = (side) => state[side];
const cardOf = (id) => CARD_LIBRARY[id];
const leaderOf = (side) => LEADERS[getSide(side).leader];
const unitsOf = (side) => getSide(side).slots.filter(Boolean);
const findUnit = (side, uid) => unitsOf(side).find(u => u.uid === uid);
const starterDeck = (leader) => LEADERS[leader].deck.flatMap(id => [id, id]);
const pickRandom = (items) => items[Math.floor(Math.random() * items.length)];
// En un duelo de dos personas el registro habla siempre de los protagonistas por su nombre y no revela cartas tapadas.
const say = (side, aiText, playerText) => side === 'ai' || state.duel ? aiText : playerText;
const isEquip = (id) => cardOf(id).effect === 'equip';
const isTrap = (id) => cardOf(id).effect === 'trap';
const isPerson = (id) => cardOf(id).type === 'personaje';
const canUnite = (id) => cardOf(id).type !== 'evento' || isEquip(id);

function shuffle(items) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** 24 cartas, hasta 2 copias de cada una, sin cartas de unión. */
function isValidDeck(ids) {
  if (!Array.isArray(ids) || ids.length !== DECK_SIZE) return false;
  const count = {};
  return ids.every(id => Object.hasOwn(CARD_LIBRARY, id) && !cardOf(id).token && (count[id] = (count[id] || 0) + 1) <= MAX_COPIES);
}

/** Mazo de la IA: el inicial del protagonista; en difícil cambia las últimas cartas por sus refuerzos y en Leyenda se arma con toda la colección. El estilo suma las suyas en lugar de las primeras. */
function aiDeckFor(leader, level, style = null, recruits = true) {
  if (level === 'leyenda') return suggestDeck(leader, LEGEND_DECKS[style] || 'uniones', Object.fromEntries(COLLECTIBLE.map(id => [id, MAX_COPIES]))).ids;
  const { deck, elite } = LEADERS[leader];
  const base = level === 'dificil' ? [...deck.slice(0, -elite.length), ...elite] : [...deck];
  const recruit = recruits && level !== 'facil' && RECRUITS[leader];
  if (recruit && !base.includes(recruit)) {
    const spot = base.findIndex(x => isPerson(x) && cardOf(x).trait === cardOf(recruit).trait);
    if (spot >= 0) base[spot] = recruit;
  }
  for (const id of STYLES[style]?.extra || []) if (!base.includes(id)) base[base.findIndex(x => isPerson(x) && x !== recruit)] = id;
  return base.flatMap(id => [id, id]);
}

function makeSide(leader, deck, extra = {}) {
  const health = extra.health || MAX_HEALTH;
  return {
    leader, name: extra.name || LEADERS[leader].name, portrait: extra.portrait || leader,
    health, maxHealth: health, deck: shuffle(deck), hand: [], slots: Array(MAX_UNITS).fill(null),
    fallen: [], turnCount: 0, plays: 0, fatigue: 0, powerUsed: false, trap: null, sprung: 0, sworn: false,
  };
}

/** Prepara una partida. `options`: { deck, level, mission, choice (la decisión tomada antes de esa batalla: 0 o 1), other (jugar esa batalla del otro lado), rival, march, cup, daily, weekly } (todo opcional; sin rival, sale uno al azar). */
function createMatch(leader, options = {}) {
  const mission = options.mission || null;
  if (mission && options.other) return createOther(mission, options.eased);
  const level = mission ? mission.level : (options.level || 'normal');
  // Un rival de campaña puede no ser protagonista: en ese caso usa el poder y el mazo de otro (like).
  const guest = mission && RIVALS[mission.rival];
  const rival = guest ? guest.like : mission ? mission.rival : options.rival || pickRandom(Object.keys(LEADERS).filter(id => id !== leader && id !== options.march?.last));
  state = {
    player: makeSide(leader, options.deck || starterDeck(leader)),
    ai: makeSide(rival, aiDeckFor(rival, level, level !== 'facil' && STYLE_OF[mission ? mission.rival : rival], !mission), mission ? { health: mission.health, name: guest?.name, portrait: mission.rival } : {}),
    terrain: mission ? mission.terrain : options.daily ? options.daily.terrain : null,
    missionId: mission ? mission.id : null,
    choice: mission && CHOICES[mission.id][options.choice] ? options.choice : null,
    march: options.march || null,
    cup: options.cup || null,
    daily: options.daily ? { key: options.daily.key, rule: options.daily.rule } : null,
    weekly: options.weekly || null, // Prueba de la semana, con sus reglas (ver weekly.js).
    level,
    nextUid: 1,
    currentSide: 'player',
    gameOver: false,
    winner: null,
    log: [],
    events: [],
  };
  if (state.march) {
    // La marcha: duelos seguidos. Se conserva la resistencia y cada rival tiene más que el anterior.
    state.player.health = state.march.health;
    state.ai.health = state.ai.maxHealth = 5500 + state.march.step * 500;
  }
  // Algunas batallas empiezan con aliados ya en el campo.
  (mission?.allies || []).forEach(id => placeUnit('player', { cardId: id }, 'defense'));
  const choice = state.choice === null ? null : CHOICES[mission.id][state.choice];
  if (choice) applyChoice(choice);
  if (state.daily) prepareDaily();
  if (state.weekly) prepareWeekly(state.weekly);
  addLog(`Comienza la partida: ${state.player.name} contra ${state.ai.name}.`);
  startTurn('player');
  state.player.plays += choice?.plays || 0;
  state.events = [];
  return state;
}

/** La decisión que se tomó en la historia, según la campaña. */
const realChoice = (mission) => CHOICES[mission.id].findIndex(c => c.real);

/** Una batalla del otro lado: se juega con el rival de la campaña y un mazo prestado, contra quien era protagonista. */
function createOther(mission, eased = false) {
  const { level, health: full, setup, deck = 'leyenda' } = OTHER_SIDE[mission.id];
  const health = eased ? Math.round(full * .7 / 500) * 500 : full;
  const guest = RIVALS[mission.rival];
  const mine = guest ? guest.like : mission.rival;
  const choice = realChoice(mission);
  createMatch(mine, { rival: mission.hero, level, deck: aiDeckFor(mine, deck, STYLE_OF[mission.rival]) });
  Object.assign(state, { missionId: mission.id, other: true, eased, choice, terrain: mission.terrain, log: [] });
  state.player = makeSide(mine, [...state.player.deck, ...state.player.hand], { name: guest?.name, portrait: mission.rival });
  state.ai.health = state.ai.maxHealth = health;
  (mission.allies || []).forEach(id => placeUnit('ai', { cardId: id }, 'defense'));
  applyChoice(CHOICES[mission.id][choice], state.ai, state.player);
  if (setup) applyChoice(setup);
  for (const side of [state.ai, state.player]) side.maxHealth = side.health;
  addLog(`Comienza la partida: ${state.player.name} contra ${state.ai.name}.`);
  startTurn('player');
  state.player.plays += setup?.plays || 0;
  state.events = [];
  return state;
}

/** Aplica la decisión que se tomó antes de una batalla de la campaña: `player` es quien decidió. */
function applyChoice(choice, player = state.player, ai = state.ai) {
  if (choice.hp) player.health += choice.hp;
  if (choice.foe) ai.health += choice.foe;
  for (const p of [player, ai]) p.maxHealth = Math.max(p.maxHealth, p.health);
  if (choice.foe < 0) ai.maxHealth = ai.health;
  if (choice.noPower) player.powerUsed = true;
  if (choice.terrain) state.terrain = choice.terrain;
  if (choice.ally) placeUnit(player === state.player ? 'player' : 'ai', { cardId: choice.ally }, 'defense');
  if (choice.trap) player.trap = choice.trap;
  if (choice.foeTrap) ai.trap = choice.foeTrap;
}

/**
 * Dos personas en el mismo dispositivo. 'player' es siempre quien tiene el turno y 'ai' quien espera:
 * al pasar el turno se intercambian. `decks` es opcional; `score` son las victorias de esta serie.
 */
function createDuel(first, second, { decks = {}, saved = false, score = {} } = {}) {
  createMatch(first, { rival: second, deck: decks[first] });
  state.ai = makeSide(second, decks[second] || starterDeck(second));
  state.player.opens = true;
  state.duel = { saved, score: { [first]: score[first] || 0, [second]: score[second] || 0 }, recap: [] };
  state.log = [];
  addLog(`Comienza el duelo: ${state.player.name} contra ${state.ai.name}.`);
  addLog(`— Turno 1 de ${state.player.name} —`);
  return state;
}

/** Termina el turno de quien juega y le deja la mesa a la otra persona. */
function passDuelTurn() {
  if (state.gameOver) return false;
  const start = state.log.findIndex(line => line.startsWith('—'));
  state.duel.recap = state.log.slice(0, start < 0 ? undefined : start).reverse();
  [state.player, state.ai] = [state.ai, state.player];
  startTurn('player');
  return true;
}

/** Desafío del día: aplica la regla que vale desde el comienzo. */
function prepareDaily() {
  for (const side of ['player', 'ai']) {
    const p = getSide(side);
    if (state.daily.rule === 'corto') p.health = p.maxHealth = 5000;
    if (state.daily.rule === 'refuerzos') for (let i = 0; i < 2; i++) placeUnit(side, { cardId: p.deck.splice(p.deck.findLastIndex(id => cardOf(id).type === 'personaje'), 1)[0] }, 'defense');
  }
}

/** Prueba de la semana: aplica las desventajas que valen desde el comienzo. */
function prepareWeekly({ health, foe, siege }) {
  const { player, ai } = state;
  if (health) player.health = player.maxHealth = health;
  if (foe) ai.health = ai.maxHealth = foe;
  if (!siege) return;
  for (let i = 0; i < 2; i++) placeUnit('ai', { cardId: ai.deck.splice(ai.deck.findLastIndex(isPerson), 1)[0] }, 'defense');
  ai.trap = 'emboscada';
}

// Tutorial: tres situaciones preparadas. Cada carta: [id, posición].
const LESSONS = [
  { name:'Atacar', rival:'lopez', health:2000, hand:['mitre', 'delcarril', 'buenosaires', 'cartademayo', 'castelli'],
    mine:[['dorrego', 'attack']], foes:[['bustos', 'attack']],
    done:'Ganás cuando la resistencia rival llega a 0. En cada turno hacés una jugada y después atacás. Sable vence a Lanza, Lanza a Pluma y Pluma a Sable.' },
  { name:'Unir', rival:'paz', health:1500, hand:['rodriguez', 'mitre', 'buenosaires', 'cartademayo', 'delcarril'],
    mine:[['dorrego', 'attack']], foes:[['paz', 'defense']],
    done:'Unir dos o tres cartas también es una sola jugada. Contra un personaje en defensa se compara tu ataque con su defensa: si lo superás, cae, pero el rival no pierde resistencia.' },
  { name:'Aguantar', rival:'quiroga', health:1400, own:1000, hand:['mitre', 'cadenas', 'delcarril', 'buenosaires', 'cartademayo'],
    mine:[], foes:[['quiroga', 'attack']],
    done:'En defensa, si un personaje cae, no perdés resistencia. Las emboscadas saltan solas y no gastan la jugada. El poder de tu protagonista se usa una vez por partida.' },
];

/** Prepara una lección del tutorial (desde 0). Las dos primeras se ganan en un turno; la tercera, en dos. */
function createTutorial(lesson = 0) {
  const l = LESSONS[lesson];
  createMatch('sanmartin', { rival: l.rival });
  Object.assign(state, { tutorial: true, lesson, level: 'facil' });
  Object.assign(state.player, { hand: [...l.hand], turnCount: 4, health: l.own || state.player.health });
  Object.assign(state.ai, { hand: Array(5).fill('ibarra'), health: l.health, turnCount: 4 });
  for (const [side, cards] of [['player', l.mine], ['ai', l.foes]]) for (const [cardId, position] of cards) placeUnit(side, { cardId }, position).hidden = false;
  state.events = [];
  return state;
}

/** En el tutorial el rival no juega cartas: solo ataca si puede. */
function lessonAction() {
  const unit = unitsOf('ai').find(u => canAttack('ai', u));
  return unit ? { type:'attack', uid: unit.uid, target: unitsOf('player')[0]?.uid } : null;
}

function addLog(message) {
  state.log.unshift(message);
  state.log = state.log.slice(0, 120);
}

// ───────────── Turnos ─────────────

/** Repone la mano hasta 5 cartas. Si el mazo no alcanza, hay agotamiento: 500, 1000, 1500… */
function startTurn(side) {
  const p = getSide(side);
  state.currentSide = side;
  p.turnCount += 1;
  p.plays = state.daily?.rule === 'doble' ? 2 : 1;
  if (state.other && side === 'ai' && p.turnCount === 1) p.plays += (CHOICES[state.missionId][state.choice].plays || 0) + (!state.eased && OTHER_SIDE[state.missionId].setup?.foePlays || 0);
  if (state.daily?.rule === 'recarga' && p.turnCount === 4 && p.powerUsed) { p.powerUsed = false; addLog(`${say(side, `${p.name} recupera`, 'Recuperás')} su poder.`.replace('Recuperás su', 'Recuperás tu')); }
  for (const unit of unitsOf(side)) Object.assign(unit, { attacked: false, moved: false, turnAtk: 0 });
  unitsOf(otherSide(side)).forEach(unit => { unit.turnAtk = 0; });
  getSide(otherSide(side)).sworn = false; // El juramento dura un solo turno.
  addLog(`— ${say(side, `Turno ${p.turnCount} de ${p.name}`, `Tu turno ${p.turnCount}`)} —`);
  if (side === 'player' && state.weekly?.turns && p.turnCount > state.weekly.turns) {
    addLog('Se terminó el tiempo de la prueba.');
    return finishMatch('ai');
  }
  const drawn = refill(side);
  if (drawn) state.events.push({ type:'draw', side, count: drawn });
  if (p.hand.length < HAND_SIZE) {
    p.fatigue += 1;
    addLog(`${say(side, `${p.name} no puede`, 'No podés')} completar la mano: ${p.fatigue * FATIGUE} de daño por agotamiento.`);
    hurt(side, p.fatigue * FATIGUE);
  }
}

/** La primera mano trae siempre al menos un personaje, si el mazo tiene: cambia una de las que iban a salir por otra de más abajo. */
function firstPerson(p) {
  const from = p.deck.length - (HAND_SIZE - p.hand.length);
  if (from <= 0 || [...p.hand, ...p.deck.slice(from)].some(isPerson)) return;
  const below = p.deck.slice(0, from).flatMap((id, i) => isPerson(id) ? [i] : []);
  if (!below.length) return;
  const i = pickRandom(below), j = from + Math.floor(Math.random() * (p.deck.length - from));
  [p.deck[i], p.deck[j]] = [p.deck[j], p.deck[i]];
}

function refill(side) {
  const p = getSide(side);
  const before = p.hand.length;
  if (p.turnCount === 1) firstPerson(p);
  while (p.hand.length < HAND_SIZE && p.deck.length) p.hand.push(p.deck.pop());
  return p.hand.length - before;
}

// ───────────── Valores ─────────────

function unitStats(unit) {
  const card = cardOf(unit.cardId);
  const terrain = state.terrain && cardOf(state.terrain).trait === card.trait ? TERRAIN_BONUS : 0;
  return {
    attack: Math.max(0, card.attack + (unit.bonusAtk || 0) + (unit.turnAtk || 0) + terrain),
    defense: Math.max(0, card.defense + (unit.bonusDef || 0) + terrain),
  };
}

/** Ventaja de rasgo de A sobre B: 500, o 0 si no la tiene. */
const traitEdge = (a, b) => TRAITS[cardOf(a.cardId).trait].beats === cardOf(b.cardId).trait ? TRAIT_BONUS : 0;

/** Suma propia de un personaje en un combate: `when` es 'charge' si ataca o 'guard' si defiende. */
const skillEdge = (unit, when) => cardOf(unit.cardId).skill?.on === when ? cardOf(unit.cardId).skill.amount : 0;

/** Anticipa un combate sin ejecutarlo. */
function forecast(attacker, defender) {
  const guard = defender.position === 'defense';
  const attack = unitStats(attacker).attack + traitEdge(attacker, defender) + skillEdge(attacker, 'charge');
  const reply = unitStats(defender)[guard ? 'defense' : 'attack'] + traitEdge(defender, attacker) + (guard ? skillEdge(defender, 'guard') : 0);
  const diff = attack - reply;
  return {
    attack, reply, guard, diff,
    defenderFalls: diff > 0 || (diff === 0 && !guard),
    attackerFalls: !guard && diff <= 0,
    toDefender: diff > 0 && !guard ? diff : 0,
    toAttacker: diff < 0 ? -diff : 0,
  };
}

/** Quien empieza la partida no ataca en su primer turno. */
const canAttack = (side, unit) => !!unit && state.currentSide === side && unit.position === 'attack' && !unit.attacked && !getSide(side).sworn
  && !((state.duel ? getSide(side).opens : side === 'player') && getSide(side).turnCount === 1);
const canMove = (side, unit) => !!unit && state.currentSide === side && !unit.moved && !unit.attacked;

// ───────────── Uniones ─────────────

/** Une a un personaje con otra carta ({ cardId, bonusAtk, bonusDef }). Si no combinan, queda solo el último personaje (failed). */
function unitePair(a, b) {
  const [ca, cb] = [cardOf(a.cardId), cardOf(b.cardId)];
  const bonusAtk = (a.bonusAtk || 0) + (b.bonusAtk || 0);
  const bonusDef = (a.bonusDef || 0) + (b.bonusDef || 0);
  if (isEquip(cb.id)) return { cardId: ca.id, bonusAtk: bonusAtk + cb.atk, bonusDef: bonusDef + cb.def };
  const historic = Object.keys(HISTORIC_UNIONS).find(id => HISTORIC_UNIONS[id].some(pair => ca.id !== cb.id && pair.includes(ca.id) && pair.includes(cb.id)));
  const tier = (ca.tier || 0) + (cb.tier || 0);
  const place = cb.type === 'provincia';
  const result = place ? Object.keys(REGION_UNIONS).find(id => REGION_UNIONS[id].includes(cb.id))
    : historic || (ca.trait === cb.trait ? TRAIT_UNIONS[ca.trait][tier] : MIXED_UNIONS[[ca.trait, cb.trait].sort().join('+')][Math.min(tier, 1)]);
  if (!result || cardOf(result).attack <= Math.max(ca.attack, cb.attack || 0)) return { ...(place ? a : b), failed: true };
  return { cardId: result, bonusAtk, bonusDef };
}

/** Une varias cartas en orden. steps guarda cada resultado, para mostrarlo. */
function uniteAll(materials) {
  const steps = [];
  // Siempre se empieza por un personaje: los refuerzos y las provincias se le suman.
  const first = Math.max(0, materials.findIndex(m => isPerson(m.cardId)));
  let current = materials[first];
  let failed = false;
  for (const next of materials.filter((_, i) => i !== first)) {
    current = unitePair(current, next);
    failed = failed || !!current.failed;
    steps.push({ with: next.cardId, result: current.cardId, failed: !!current.failed });
    delete current.failed;
  }
  return { ...current, steps, failed };
}

// ───────────── Jugar cartas ─────────────

/** Si un personaje tiene algo ganado que se le pueda sacar. */
const improved = (unit) => unit.bonusAtk > 0 || unit.bonusDef > 0;
const eventTargets = (side, card) => card.effect === 'equip' ? unitsOf(side) : card.target === 'enemy' ? unitsOf(otherSide(side)) : [];

/** Devuelve por qué no se puede hacer la jugada, o '' si se puede. baseUid: personaje propio del campo que se suma a la unión. */
function whyNotPlay(side, indexes, baseUid = null) {
  const p = getSide(side);
  const ids = indexes.map(i => p.hand[i]);
  if (!ids.length || ids.some(id => !id) || new Set(indexes).size !== ids.length) return 'Elegí una carta.';
  const trap = ids.length === 1 && !baseUid && isTrap(ids[0]);
  if (trap) return p.trap ? 'Ya tenés una emboscada preparada.' : ''; // No gasta la jugada del turno.
  if (!p.plays) return 'Ya hiciste tu jugada de este turno.';
  const base = baseUid && findUnit(side, baseUid);
  if (baseUid && !base) return 'Ese personaje ya no está en el campo.';
  if (base && base.attacked) return 'Un personaje que ya atacó no puede unirse este turno.';
  const total = ids.length + (base ? 1 : 0);
  if (total > 1) {
    if (total > MAX_UNION) return `Podés unir hasta ${MAX_UNION} cartas.`;
    if (!ids.every(canUnite)) return 'Solo se unen personajes, refuerzos y provincias.';
    if (!base && !ids.some(isPerson)) return 'Falta un personaje en esa unión.';
    if (state.weekly?.single && ids.filter(id => !isEquip(id)).length + (base ? 1 : 0) > 1) return 'En esta prueba no se puede unir: solo sumar refuerzos.';
  }
  const card = cardOf(ids[0]);
  if (total === 1 && card.type === 'provincia') return state.terrain === card.id ? 'Ese terreno ya está en juego.' : '';
  if (total === 1 && card.type === 'evento') {
    if (card.effect === 'equip') return 'Elegí al personaje que recibe el refuerzo.';
    if (['destroy', 'weakenAll', 'expose'].includes(card.effect) && !unitsOf(otherSide(side)).length) return 'El rival no tiene personajes en el campo.';
    if (card.effect === 'heal' && p.health >= p.maxHealth) return 'Ya tenés toda tu resistencia.';
    if (card.effect === 'rescue') return !p.fallen.length ? 'Todavía no cayó ningún personaje tuyo.' : p.slots.includes(null) ? '' : 'Tu campo está completo.';
    if (card.effect === 'scout' && !getSide(otherSide(side)).trap && !unitsOf(otherSide(side)).some(u => u.hidden)) return 'El rival no tiene emboscadas ni cartas boca abajo.';
    if (card.effect === 'healEach' && p.health >= p.maxHealth) return 'Ya tenés toda tu resistencia.';
    if (card.effect === 'strip' && !unitsOf(otherSide(side)).some(improved)) return 'Ningún personaje rival tiene mejoras.';
    if (card.effect === 'oath' && getSide(otherSide(side)).sworn) return 'El rival ya juró no atacar.';
    if (card.effect === 'summon' && !p.slots.includes(null)) return 'Tu campo está completo.';
    if (card.effect === 'charge' && !strongest(unitsOf(side).filter(u => !u.attacked))) return 'Necesitás un personaje que todavía no haya atacado.';
    if (['surge', 'boostAll', 'healEach', 'burnEach', 'defend'].includes(card.effect) && !unitsOf(side).length) return 'Necesitás un personaje en el campo.';
    return '';
  }
  if (!base && !p.slots.includes(null)) return 'Tu campo está completo: unilas a un personaje que ya tengas.';
  return '';
}

/** Hace la jugada del turno: una carta o una unión. `options`: { position, baseUid, targetUid }. */
function playCards(side, indexes, options = {}) {
  const { position = 'attack', baseUid = null, targetUid = null } = options;
  if (state.gameOver || state.currentSide !== side || whyNotPlay(side, indexes, baseUid)) return false;
  const p = getSide(side);
  const ids = indexes.map(i => p.hand[i]);
  const card = cardOf(ids[0]);
  const single = ids.length === 1 && !baseUid;
  const target = single && card.target ? eventTargets(side, card).find(u => u.uid === targetUid) : null;
  if (single && card.target && !target) return false;
  p.hand = p.hand.filter((_, i) => !indexes.includes(i));
  if (single && isTrap(card.id)) {
    p.trap = card.id;
    state.events.push({ type:'trap-set', side, cardId:card.id });
    addLog(say(side, `${p.name} prepara una emboscada.`, `Preparaste ${card.name}.`));
    return true;
  }
  p.plays -= 1;
  if (single && card.type === 'provincia') {
    state.terrain = card.id;
    state.events.push({ type:'card', side, cardId:card.id });
    addLog(`${say(side, `${p.name} ocupa`, 'Ocupaste')} ${card.name}.`);
  } else if (single && card.type === 'evento') {
    state.events.push({ type:'card', side, cardId:card.id });
    addLog(`${say(side, `${p.name} juega`, 'Jugaste')} ${card.name}.`);
    resolveEvent(side, card, target);
  } else {
    const base = baseUid && findUnit(side, baseUid);
    const materials = [...(base ? [{ cardId: base.cardId, bonusAtk: base.bonusAtk, bonusDef: base.bonusDef }] : []), ...ids.map(cardId => ({ cardId }))];
    const { steps, failed, ...made } = uniteAll(materials);
    let slot = p.slots.indexOf(null);
    if (base) { slot = p.slots.indexOf(base); p.slots[slot] = null; }
    const unit = placeUnit(side, made, position, slot);
    if (steps.length) {
      unit.hidden = false;
      state.events.push({ type:'union', side, uid:unit.uid, materials: materials.map(m => m.cardId), steps });
      addLog(`${say(side, `${p.name} une`, 'Uniste')} ${materials.map(m => cardOf(m.cardId).name).join(' + ')}: ${failed && steps.at(-1).failed ? 'no combinan y queda' : 'aparece'} ${cardOf(made.cardId).name}.`);
      const { arrive } = cardOf(made.cardId);
      if (arrive && !steps.at(-1).failed && cardOf(steps.at(-1).with).effect !== 'equip') resolveEvent(side, arrive, null);
    } else {
      state.events.push({ type:'place', side, uid:unit.uid });
      addLog(say(side, `${p.name} pone una carta boca abajo.`, `Pusiste a ${cardOf(made.cardId).name} en ${position === 'attack' ? 'ataque' : 'defensa'}.`));
      useSkill(side, unit, 'enter');
    }
  }
  return true;
}

function placeUnit(side, made, position, slot = getSide(side).slots.indexOf(null)) {
  const unit = { uid: `unit-${state.nextUid++}`, cardId: made.cardId, bonusAtk: made.bonusAtk || 0, bonusDef: made.bonusDef || 0, turnAtk: 0, position, hidden: state.daily?.rule !== 'descubierto', attacked: false, moved: false };
  getSide(side).slots[slot] = unit;
  return unit;
}

const strongest = (units) => units.reduce((best, u) => !best || unitStats(u).attack > unitStats(best).attack ? u : best, null);

/** Si el efecto propio de un personaje cambiaría algo ahora. Si no, no salta ni descubre la carta. */
function skillHelps(side, unit, foe) {
  const p = getSide(side);
  const { skill } = cardOf(unit.cardId);
  const mates = unitsOf(side).filter(u => u !== unit);
  const enemies = unitsOf(otherSide(side));
  switch (skill.effect) {
    case 'surge': return unitsOf(side).some(u => canAttack(side, u));
    case 'boostTop': case 'boostAll': return mates.length > 0;
    case 'heal': case 'healEach': return p.health < p.maxHealth;
    case 'scout': return !!getSide(otherSide(side)).trap || enemies.some(u => u.hidden);
    case 'weakenTop': return enemies.length > 0;
    case 'weakenKiller': return !!foe && enemies.includes(foe);
    case 'summon': return p.slots.includes(null);
    case 'comeback': return !p.returned && p.fallen.includes(unit.cardId);
    default: return true;
  }
}

/** Activa el efecto propio de un personaje si corresponde a este momento. `foe` es su rival en el combate. */
function useSkill(side, unit, when, foe = null) {
  const { skill, name } = cardOf(unit.cardId);
  if (state.gameOver || skill?.on !== when || !skillHelps(side, unit, foe)) return;
  const p = getSide(side);
  const { effect, amount } = skill;
  unit.hidden = false;
  state.events.push({ type:'skill', side, uid:unit.uid, cardId:unit.cardId });
  addLog(`${skill.name}: salta el efecto de ${name}.`);
  const from = state.events.length;
  switch (effect) {
    case 'boostTop': boost(strongest(unitsOf(side).filter(u => u !== unit)), amount, amount); break;
    case 'boostSelf': boost(unit, amount, amount); break;
    case 'weakenTop': boost(strongest(unitsOf(otherSide(side))), -amount, -amount); break;
    case 'weakenKiller': boost(foe, -amount, -amount); break;
    case 'summon': callUp(side, 1); break;
    case 'comeback':
      p.returned = true;
      p.fallen.splice(p.fallen.lastIndexOf(unit.cardId), 1);
      p.deck.push(unit.cardId);
      break;
    default: resolveEvent(side, skill, null);
  }
  state.events.slice(from).forEach(e => { if (e.type === 'health') e.skill = true; });
}

function resolveEvent(side, card, target) {
  const enemySide = otherSide(side);
  switch (card.effect) {
    case 'heal': heal(side, card.amount); break;
    case 'burn': hurt(enemySide, card.amount); break;
    case 'destroy': target.hidden = false; removeUnit(enemySide, target); useSkill(enemySide, target, 'fall'); break;
    case 'weakenAll': unitsOf(enemySide).forEach(u => boost(u, -card.amount, -card.amount)); break;
    case 'boostAll': unitsOf(side).forEach(u => boost(u, card.amount, card.amount)); break;
    case 'surge': unitsOf(side).forEach(u => boost(u, card.amount, 0, true)); break;
    case 'expose': unitsOf(enemySide).forEach(u => { u.hidden = false; u.position = 'attack'; }); break;
    case 'healEach': heal(side, card.amount * unitsOf(side).length); break;
    case 'rescue': {
      const unit = placeUnit(side, { cardId: getSide(side).fallen.pop() }, 'defense');
      unit.hidden = false;
      state.events.push({ type:'place', side, uid:unit.uid });
      addLog(`Vuelve ${cardOf(unit.cardId).name}.`);
      break;
    }
    case 'scout': {
      const enemy = getSide(enemySide);
      if (enemy.trap) {
        state.events.push({ type:'disarm', side: enemySide, cardId: enemy.trap });
        addLog(`Queda desarmada la emboscada de ${enemy.name}: ${cardOf(enemy.trap).name}.`);
        enemy.trap = null;
      }
      unitsOf(enemySide).forEach(u => { u.hidden = false; });
      break;
    }
    case 'extra': getSide(side).plays += card.amount; break;
    case 'summon': callUp(side, card.amount); break;
    case 'drain': hurt(enemySide, card.amount); if (!state.gameOver) heal(side, card.amount); break;
    case 'burnEach': hurt(enemySide, card.amount * unitsOf(side).length); break;
    case 'defend': unitsOf(side).forEach(u => boost(u, 0, card.amount)); break;
    case 'oath':
      getSide(enemySide).sworn = true;
      state.events.push({ type:'oath', side: enemySide });
      addLog(say(enemySide, `${getSide(enemySide).name} no puede atacar en su próximo turno.`, 'No podés atacar en tu próximo turno.'));
      break;
    case 'strip': unitsOf(enemySide).filter(improved).forEach(u => boost(u, -Math.max(0, u.bonusAtk), -Math.max(0, u.bonusDef))); break;
    case 'charge': {
      const unit = strongest(unitsOf(side).filter(u => !u.attacked));
      unit.position = 'attack';
      boost(unit, card.amount, 0, true);
      break;
    }
    case 'reveal': unitsOf(enemySide).forEach(u => { u.hidden = false; }); break;
  }
}

/** Llegan Paisanos al campo, en defensa, hasta `count` o hasta que no quede lugar. */
function callUp(side, count) {
  for (let i = 0; i < count && getSide(side).slots.includes(null); i++) {
    const unit = placeUnit(side, { cardId:'gaucho' }, 'defense');
    unit.hidden = false;
    state.events.push({ type:'place', side, uid:unit.uid });
  }
}

function boost(unit, atk, def, thisTurn = false) {
  if (thisTurn) unit.turnAtk += atk; else { unit.bonusAtk += atk; unit.bonusDef += def; }
  const amount = atk || def;
  state.events.push({ type:'boost', uid:unit.uid, good: amount > 0, text: `${amount > 0 ? '+' : '−'}${Math.abs(amount)}${atk && def ? '' : atk ? ' ATQ' : ' DEF'}` });
}

function heal(side, amount) {
  const p = getSide(side);
  const healed = Math.min(p.maxHealth - p.health, amount);
  p.health += healed;
  state.events.push({ type:'health', side, amount: healed });
}

function hurt(side, amount) {
  const p = getSide(side);
  p.health = Math.max(0, p.health - amount);
  state.events.push({ type:'health', side, amount: -amount });
  if (!p.health) finishMatch(otherSide(side));
}

function removeUnit(side, unit) {
  const p = getSide(side);
  p.slots[p.slots.indexOf(unit)] = null;
  p.fallen.push(unit.cardId);
  state.events.push({ type:'fall', side, uid:unit.uid });
  addLog(`${cardOf(unit.cardId).name} deja el campo.`);
}

// ───────────── Combate ─────────────

function changePosition(side, uid) {
  const unit = findUnit(side, uid);
  if (state.gameOver || !canMove(side, unit)) return false;
  unit.position = unit.position === 'attack' ? 'defense' : 'attack';
  unit.moved = true;
  return true;
}

/** Si el otro lado tiene una emboscada, se activa. Devuelve true si el ataque no sigue. */
function springTrap(side, attacker) {
  const p = getSide(otherSide(side));
  if (!p.trap) return false;
  const card = cardOf(p.trap);
  p.trap = null;
  p.sprung += 1;
  attacker.hidden = false;
  const amount = card.trap === 'reflect' ? Math.floor(unitStats(attacker).attack / 200) * 100 : card.amount;
  state.events.push({ type:'trap', side: otherSide(side), cardId: card.id, victim: attacker.cardId, amount });
  addLog(`¡${card.name}! ${say(side, `${p.name} sorprende`, `${p.name} te sorprende`)} cuando ataca ${cardOf(attacker.cardId).name}.`);
  if (card.trap === 'weaken') boost(attacker, -card.amount, 0);
  if (card.trap === 'steal') {
    boost(attacker, -amount, 0);
    const heir = strongest(unitsOf(otherSide(side)));
    if (heir) boost(heir, amount, 0);
  }
  if (card.trap === 'weakenAll') unitsOf(side).forEach(u => boost(u, -amount, -amount));
  if (card.trap === 'boostAll') unitsOf(otherSide(side)).forEach(u => boost(u, amount, amount));
  if (card.trap === 'heal') heal(otherSide(side), amount);
  if (card.trap === 'burn' || card.trap === 'reflect') hurt(side, amount);
  if (card.trap === 'block') Object.assign(attacker, { attacked: true, position: 'defense' });
  return state.gameOver || card.trap === 'block';
}

/** Ataca a un personaje, o a la resistencia rival si targetUid es null y el campo rival está vacío. */
function attack(side, attackerUid, targetUid = null) {
  const enemySide = otherSide(side);
  const attacker = findUnit(side, attackerUid);
  const defender = targetUid && findUnit(enemySide, targetUid);
  if (state.gameOver || !canAttack(side, attacker) || (targetUid ? !defender : unitsOf(enemySide).length)) return false;
  if (springTrap(side, attacker)) return true;
  const direct = unitStats(attacker).attack + skillEdge(attacker, 'charge');
  const result = defender ? forecast(attacker, defender) : { attack: direct, reply: 0, guard: false, defenderFalls: false, attackerFalls: false, toDefender: direct, toAttacker: 0 };
  // Todo lo que la escena de combate necesita, tal como estaba antes de resolver.
  state.events.push({
    type:'battle', side, ...result, terrain: state.terrain,
    attacker: { ...attacker }, defender: defender ? { ...defender } : null,
    attackerEdge: defender ? traitEdge(attacker, defender) : 0, defenderEdge: defender ? traitEdge(defender, attacker) : 0,
    attackerSkill: skillEdge(attacker, 'charge'), defenderSkill: result.guard ? skillEdge(defender, 'guard') : 0,
    health: { player: state.player.health, ai: state.ai.health },
  });
  attacker.attacked = true;
  attacker.hidden = false;
  const name = cardOf(attacker.cardId).name;
  const rival = defender ? cardOf(defender.cardId).name : 'la resistencia rival';
  const outcome = !defender ? `${result.toDefender} de daño directo`
    : result.defenderFalls && result.attackerFalls ? 'caen los dos'
    : result.defenderFalls ? `cae ${rival}${result.toDefender ? ` y su lado pierde ${result.toDefender}` : ''}`
    : result.attackerFalls ? `cae ${name} y su lado pierde ${result.toAttacker}`
    : result.toAttacker ? `la defensa aguanta y ${name} pierde ${result.toAttacker} de resistencia` : 'nadie cae';
  addLog(`${name} (${result.attack}) ataca a ${rival}${defender ? ` (${result.reply})` : ''}: ${outcome}.`);
  if (defender) defender.hidden = false;
  if (result.defenderFalls) removeUnit(enemySide, defender);
  if (result.attackerFalls) removeUnit(side, attacker);
  if (result.toDefender) hurt(enemySide, result.toDefender);
  if (result.toAttacker) hurt(side, result.toAttacker);
  if (result.defenderFalls) useSkill(enemySide, defender, 'fall', attacker);
  if (result.attackerFalls) useSkill(side, attacker, 'fall', defender);
  if (result.defenderFalls && !result.attackerFalls) useSkill(side, attacker, 'win');
  if (result.attackerFalls && !result.defenderFalls) useSkill(enemySide, defender, 'win');
  return true;
}

// ───────────── Poder del protagonista ─────────────

function powerTargets(side) {
  const { power } = leaderOf(side);
  if (power.effect === 'again') return unitsOf(side).filter(u => u.attacked);
  if (power.effect === 'capture') return unitsOf(otherSide(side)).filter(u => !u.hidden && unitStats(u).attack <= power.amount);
  return power.target === 'ally' ? unitsOf(side) : power.target === 'enemy' ? unitsOf(otherSide(side)) : [];
}

/** Devuelve por qué no se puede usar el poder, o '' si se puede. */
function whyNotPower(side) {
  const p = getSide(side);
  const { power } = leaderOf(side);
  if (p.powerUsed) return 'Ya usaste tu poder en esta partida.';
  if (side === 'player' && state.weekly?.noPower) return 'En esta prueba no podés usar tu poder.';
  if (power.effect === 'again' && !powerTargets(side).length) return 'Necesitás un personaje que ya haya atacado este turno.';
  if (power.effect === 'capture' && !powerTargets(side).length) return `El rival no tiene personajes descubiertos con ${power.amount} de ataque o menos.`;
  if (power.effect === 'rescue' && !p.fallen.length) return 'Todavía no cayó ningún personaje tuyo.';
  if (power.effect === 'spy' && !unitsOf(otherSide(side)).length) return 'El rival no tiene personajes en el campo.';
  if (power.target && !powerTargets(side).length) return power.target === 'enemy' ? 'El rival no tiene personajes en el campo.' : 'Necesitás un personaje en el campo.';
  if (['surge', 'defend', 'boostAll'].includes(power.effect) && !unitsOf(side).length) return 'Necesitás un personaje en el campo.';
  if (['summon', 'rescue', 'capture'].includes(power.effect) && !p.slots.includes(null)) return 'Tu campo está completo.';
  if (power.effect === 'heal' && p.health >= p.maxHealth) return 'Ya tenés toda tu resistencia.';
  if (power.effect === 'extra' && p.plays) return 'Primero hacé tu jugada normal.';
  return '';
}

function usePower(side, targetUid = null) {
  if (state.gameOver || state.currentSide !== side || whyNotPower(side)) return false;
  const p = getSide(side);
  const { power } = leaderOf(side);
  const target = power.target ? powerTargets(side).find(u => u.uid === targetUid) : null;
  if (power.target && !target) return false;
  p.powerUsed = true;
  // Cartas para la escena. Una carta que sigue tapada no se le muestra a quien juega.
  const affected = target ? [target] : ['boostAll', 'surge', 'defend'].includes(power.effect) ? unitsOf(side) : power.effect === 'spy' ? unitsOf(otherSide(side)) : [];
  const cards = affected.map(u => ({ cardId: u.cardId, shown: !u.hidden || ['spy', 'expose'].includes(power.effect) || (side === 'player') === (power.target !== 'enemy') }));
  if (power.effect === 'rescue') cards.push({ cardId: p.fallen.at(-1), shown: true });
  state.events.push({ type:'power', side, cards });
  addLog(`${say(side, `${p.name} usa`, 'Usaste')} ${power.name}.`);
  switch (power.effect) {
    case 'again': target.attacked = false; state.events.push({ type:'boost', uid:target.uid, good:true, text:'¡Otra vez!' }); break;
    case 'boost': boost(target, power.amount, power.amount); break;
    case 'rage': boost(target, power.amount, 0, true); break;
    case 'weaken': boost(target, -power.amount, -power.amount); break;
    case 'expose': target.hidden = false; target.position = target.position === 'attack' ? 'defense' : 'attack'; break;
    case 'spy': unitsOf(otherSide(side)).forEach(u => { u.hidden = false; boost(u, -power.amount, 0); }); break;
    case 'boostAll': unitsOf(side).forEach(u => boost(u, power.amount, power.amount)); break;
    case 'rescue': placeUnit(side, { cardId: p.fallen.pop() }, 'defense').hidden = false; break;
    case 'capture': {
      const enemy = getSide(otherSide(side));
      enemy.slots[enemy.slots.indexOf(target)] = null;
      p.slots[p.slots.indexOf(null)] = target;
      Object.assign(target, { attacked: false, moved: false });
      break;
    }
    case 'burn': hurt(otherSide(side), power.amount); break;
    case 'heal': heal(side, power.amount); break;
    case 'summon': for (let i = 0; i < power.amount && p.slots.includes(null); i++) placeUnit(side, { cardId:'gaucho' }, 'defense').hidden = false; break;
    case 'defend': unitsOf(side).forEach(u => boost(u, 0, power.amount)); break;
    case 'surge': unitsOf(side).forEach(u => boost(u, power.amount, 0, true)); break;
    case 'extra': p.plays += power.amount; break;
    case 'redraw':
      p.deck = shuffle([...p.deck, ...p.hand]);
      p.hand = [];
      state.events.push({ type:'draw', side, count: refill(side) });
      hurt(otherSide(side), power.amount);
      break;
  }
  return true;
}

function finishMatch(winner) {
  if (state.gameOver) return;
  state.gameOver = true;
  state.winner = winner;
  addLog(`${getSide(winner).name} gana la partida.`);
}

/** Calificación de una victoria: S, A, B o C, según la resistencia que queda y los turnos usados. */
function matchRank(match) {
  const points = match.player.health / match.player.maxHealth * 60 + Math.max(0, 12 - match.player.turnCount) * 6;
  return points >= 78 ? 'S' : points >= 55 ? 'A' : points >= 32 ? 'B' : 'C';
}
