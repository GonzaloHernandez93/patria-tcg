'use strict';

// Decisiones de la IA. aiNextAction devuelve la próxima acción o null si termina el turno:
//   { type:'play', indexes, options } · { type:'power', target } · { type:'attack', uid, target } · { type:'move', uid }
// No espía: a las cartas boca abajo les supone valores medios. Sirve para cualquier lado.
const AI_LEVELS = { facil:'Fácil', normal:'Normal', dificil:'Difícil', leyenda:'Leyenda' };
const LEVEL_NOTES = {
  facil:'El rival juega distraído. Para empezar.',
  normal:'El rival cuida sus ataques y usa mazos sencillos.',
  dificil:'El rival forma uniones de tres cartas y suma refuerzos a su mazo.',
  leyenda:'El rival usa mazos armados con todas las cartas. Ganar da un sobre más.',
};
/** En estos niveles la IA piensa mejor; en Leyenda, además, usa mazos armados con todas las cartas. */
const isHard = (level) => level === 'dificil' || level === 'leyenda';
const UNKNOWN = { attack:1500, defense:1500 };

/** Estilo con el que juega un lado. Solo lo tiene el rival; quien juega con la IA de prueba decide de forma pareja. */
const PLAIN = { risk:1.5, bold:0, guard:.85 };
const styleOf = (side) => side === 'ai' && STYLES[STYLE_OF[state.ai.portrait]] || PLAIN;

const visibleStats = (unit) => unit.hidden ? UNKNOWN : unitStats(unit);
/** Resultado esperado de un ataque, sin usar información oculta. */
function aiForecast(attacker, defender) {
  if (!defender.hidden) return forecast(attacker, defender);
  const guard = defender.position === 'defense';
  const attack = unitStats(attacker).attack + skillEdge(attacker, 'charge');
  const diff = attack - UNKNOWN[guard ? 'defense' : 'attack'];
  return { diff, guard, defenderFalls: diff > 0, attackerFalls: !guard && diff <= 0, toDefender: guard ? 0 : Math.max(0, diff), toAttacker: Math.max(0, -diff) };
}

/** Combinaciones que la IA considera: sueltas, pares y (en difícil) tríos, también sobre su campo. */
function aiOptions(side, level) {
  const { hand } = getSide(side);
  const sets = hand.map((_, i) => [i]);
  if (level !== 'facil') {
    for (let i = 0; i < hand.length; i++) for (let j = 0; j < hand.length; j++) {
      if (i === j) continue;
      if (i < j) sets.push([i, j]);
      if (isHard(level)) for (let k = 0; k < hand.length; k++) if (k !== i && k !== j && i < j) sets.push([i, j, k]);
    }
  }
  const bases = level === 'facil' && getSide(side).slots.includes(null) ? [null] : [null, ...unitsOf(side).map(u => u.uid)];
  return bases.flatMap(baseUid => sets.filter(set => set.length + (baseUid ? 1 : 0) <= MAX_UNION).map(indexes => ({ indexes, baseUid })))
    .filter(o => !whyNotPlay(side, o.indexes, o.baseUid));
}

function aiChoosePlay(side, level) {
  const me = getSide(side);
  const trap = me.trap ? -1 : me.hand.findIndex(isTrap);
  if (trap >= 0 && (level !== 'facil' || me.turnCount > 2)) return { type:'play', indexes:[trap], options:{} };
  if (!me.plays) return null;
  const style = styleOf(side);
  const bait = style.bold > 0 && me.trap ? 400 : 0; // Con una emboscada lista, conviene que lo ataquen.
  const foes = unitsOf(otherSide(side));
  const threat = Math.max(0, ...foes.map(u => visibleStats(u).attack));
  const mine = unitsOf(side);
  const stalled = me.turnCount > 12; // Una partida trabada se destraba jugando cualquier carta: el mazo se termina.
  let best = null;
  for (const { indexes, baseUid } of aiOptions(side, level)) {
    const card = cardOf(me.hand[indexes[0]]);
    const options = { baseUid };
    let score;
    if (indexes.length === 1 && !baseUid && card.type !== 'personaje') {
      score = aiScoreEvent(side, card, options) * (style.events || 1);
    } else {
      const base = baseUid && findUnit(side, baseUid);
      const made = uniteAll([...(base ? [base] : []), ...indexes.map(i => ({ cardId: me.hand[i] }))]);
      if (made.failed && !stalled) continue;
      const { arrive } = cardOf(made.cardId);
      const stats = unitStats({ ...made, turnAtk: 0 });
      stats.attack += skillEdge(made, 'charge');
      stats.defense += skillEdge(made, 'guard');
      const strong = !foes.length || stats.attack > threat;
      options.position = (style.bold < 0 ? !foes.length || stats.attack > threat - style.bold : strong) || stats.attack >= stats.defense + 600 - style.bold - bait ? 'attack' : 'defense';
      score = Math.max(stats.attack, options.position === 'defense' ? stats.defense * style.guard : 0) + (strong ? 500 : 0) + (mine.length < 2 ? 300 : 0);
      if (arrive && made.steps.length) score += arrive.effect === 'burn' && getSide(otherSide(side)).health <= arrive.amount ? 9999 : (arrive.amount || 200) * .6;
      if (!made.steps.length) score += aiSkillValue(side, made);
      if (base) score -= Math.max(unitStats(base).attack, unitStats(base).defense) * .75 + 300;
      score -= (indexes.length - 1) * (me.deck.length > 8 ? 250 : 550);
      if (style.unite && made.steps.some(s => cardOf(s.result).tier)) score += style.unite;
    }
    if (level === 'facil') score *= .4 + Math.random() * .6;
    if ((score > 0 || stalled) && (!best || score > best.score)) best = { type:'play', indexes, options, score };
  }
  return best;
}

/** Cuánto suma el efecto propio de un personaje jugado sin unir. */
function aiSkillValue(side, made) {
  const { skill } = cardOf(made.cardId);
  if (!skill || skill.on === 'guard' || skill.on === 'charge') return 0; // Ya están en sus valores.
  if (skill.on !== 'enter') return 150;
  const me = getSide(side);
  const foes = unitsOf(otherSide(side));
  const mine = unitsOf(side);
  switch (skill.effect) {
    case 'surge': return mine.filter(u => canAttack(side, u)).length * skill.amount;
    case 'boostTop': return mine.length ? skill.amount * 2 : 0;
    case 'heal': case 'healEach': return Math.min(me.maxHealth - me.health, skill.amount * (skill.effect === 'heal' ? 1 : mine.length + 1)) * .7;
    case 'scout': return (getSide(otherSide(side)).trap ? 500 : 0) + foes.filter(u => u.hidden).length * 150;
    case 'weakenTop': return foes.length ? skill.amount * 1.6 : 0;
    default: return 0;
  }
}

function aiScoreEvent(side, card, options) {
  const me = getSide(side);
  const foeSide = otherSide(side);
  const foes = unitsOf(foeSide);
  const mine = unitsOf(side);
  const count = (units, trait) => units.filter(u => !u.hidden || findUnit(side, u.uid)).filter(u => cardOf(u.cardId).trait === trait).length;
  switch (card.effect) {
    case 'heal': return me.maxHealth - me.health >= card.amount ? 700 + (me.health < 3000 ? 1200 : 0) : 0;
    case 'healEach': { const gain = Math.min(me.maxHealth - me.health, card.amount * mine.length); return gain >= card.amount ? gain * .7 + (me.health < 3000 ? 900 : 0) : 0; }
    case 'rescue': return cardOf(me.fallen.at(-1)).attack + 300;
    case 'scout': return (getSide(foeSide).trap ? 900 : 0) + foes.filter(u => u.hidden).length * 250;
    case 'burn': return getSide(foeSide).health <= card.amount ? 9999 : 1500;
    case 'destroy': {
      const best = [...foes].sort((a, b) => visibleStats(b).attack - visibleStats(a).attack)[0];
      options.targetUid = best.uid;
      return visibleStats(best).attack + 300;
    }
    case 'weakenAll': return foes.length * 750;
    case 'drain': return getSide(foeSide).health <= card.amount ? 9999 : 1050 + Math.min(me.maxHealth - me.health, card.amount) * .6;
    case 'burnEach': return getSide(foeSide).health <= card.amount * mine.length ? 9999 : mine.length > 1 ? card.amount * mine.length * 1.4 : 0;
    case 'defend': return mine.filter(u => u.position === 'defense').length * card.amount * 1.6;
    case 'summon': return me.slots.filter(s => !s).length >= 2 ? 1100 : 0;
    case 'extra': return me.hand.length > 2 && me.deck.length > 4 && me.slots.includes(null) ? 2400 : 0;
    case 'strip': return foes.reduce((sum, u) => sum + Math.max(0, u.bonusAtk) + Math.max(0, u.bonusDef) * .6, 0) * 1.3;
    case 'oath': {
      const danger = Math.max(0, ...foes.map(f => visibleStats(f).attack)) - Math.max(0, ...mine.map(u => unitStats(u).attack));
      return foes.length && danger > 0 ? 900 + danger * .5 + (me.health < 3500 ? 900 : 0) : 0;
    }
    case 'charge': {
      const unit = strongest(mine.filter(u => !u.attacked));
      if (!canAttack(side, { ...unit, position:'attack' })) return 0;
      if (!foes.length) return unit.position === 'attack' ? 1100 : 2000;
      const gain = Math.max(...foes.map(f => { const { attack } = unitStats(unit), wall = f.position === 'defense' ? visibleStats(f).defense : visibleStats(f).attack; return attack <= wall && attack + card.amount > wall ? visibleStats(f).attack : 0; }));
      return gain ? gain * .9 + 200 : 0;
    }
    case 'boostAll': return mine.length * card.amount * 2;
    case 'surge': return mine.filter(u => canAttack(side, u)).length * 700;
    case 'expose': return foes.filter(u => u.position === 'defense').length * 800;
    default: return (count(mine, card.trait) - count(foes, card.trait)) * 700; // Terreno
  }
}

function aiChoosePower(side, level) {
  if (whyNotPower(side) || (level === 'facil' && Math.random() < .7)) return null;
  const { power } = leaderOf(side);
  const me = getSide(side);
  const foes = unitsOf(otherSide(side));
  const ready = unitsOf(side).filter(u => canAttack(side, u));
  const top = (units) => [...units].sort((a, b) => visibleStats(b).attack - visibleStats(a).attack)[0];
  const threat = foes.length ? visibleStats(top(foes)).attack : 0;
  const on = (unit) => unit ? { type:'power', target:unit.uid } : null;
  const plain = { type:'power', target:null };
  switch (power.effect) {
    case 'again': return on(top(powerTargets(side).filter(u => !foes.length || foes.some(f => aiForecast(u, f).diff > 0))));
    case 'boost': case 'rage': { const u = top(ready); return u && foes.length && unitStats(u).attack <= threat && unitStats(u).attack + power.amount > threat ? on(u) : null; }
    case 'weaken': return threat >= 1900 ? on(top(foes)) : null;
    case 'expose': return on(foes.find(f => !f.hidden && f.position === 'defense' && ready.some(u => unitStats(u).attack > unitStats(f).attack && unitStats(u).attack <= unitStats(f).defense)));
    case 'burn': return getSide(otherSide(side)).health <= power.amount || me.turnCount > 5 ? plain : null;
    case 'heal': return me.maxHealth - me.health >= power.amount && me.health < 5000 ? plain : null;
    case 'summon': return me.slots.filter(s => !s).length >= 2 && me.turnCount > 1 ? plain : null;
    case 'rescue': return cardOf(me.fallen.at(-1)).attack >= 1500 || me.turnCount > 4 ? plain : null;
    case 'capture': return on(top(powerTargets(side)));
    case 'boostAll': return unitsOf(side).length >= 2 ? plain : null;
    case 'spy': return foes.length >= 2 || threat >= 1900 ? plain : null;
    case 'defend': return unitsOf(side).filter(u => u.position === 'defense').length >= 2 ? plain : null;
    case 'surge': return ready.length >= 2 || (ready.length && !foes.length) ? plain : null;
    case 'redraw': return me.turnCount > 2 && me.deck.length > 5 ? plain : null;
    default: return plain;
  }
}

function aiChooseAttack(side, level) {
  const foes = unitsOf(otherSide(side));
  const ready = unitsOf(side).filter(u => canAttack(side, u));
  if (!ready.length) return null;
  if (!foes.length) return { type:'attack', uid: ready[0].uid, target: null };
  let best = null;
  for (const unit of ready) for (const foe of foes) {
    const r = aiForecast(unit, foe);
    let score = (r.defenderFalls ? 600 + visibleStats(foe).attack : 0) + r.toDefender - r.toAttacker * styleOf(side).risk - (r.attackerFalls ? 400 + unitStats(unit).attack : 0);
    if (r.defenderFalls && r.attackerFalls && styleOf(side).risk < 1) score += 400; // Acepta el cambio de uno por uno.
    score -= unitStats(unit).attack * .1; // Entre dos que ganan, ataca con el más débil.
    if (level === 'facil') score += Math.random() * 1600 - 800;
    if (score > 0 && (!best || score > best.score)) best = { type:'attack', uid: unit.uid, target: foe.uid, score };
  }
  return best;
}

/** Pone en ataque a quien puede ganar y protege a quien quedó expuesto. */
function aiChooseMove(side, level) {
  if (level === 'facil' && Math.random() < .6) return null;
  const foes = unitsOf(otherSide(side));
  for (const unit of unitsOf(side).filter(u => canMove(side, u))) {
    const { attack, defense } = unitStats(unit);
    if (unit.position === 'defense') {
      const opening = !foes.length || foes.some(f => aiForecast(unit, f).diff > 200 - Math.min(200, styleOf(side).bold));
      if (opening && canAttack(side, { ...unit, position:'attack' })) return { type:'move', uid:unit.uid };
    } else if (styleOf(side).bold <= 0 && !aiChooseAttack(side, level) && foes.some(f => visibleStats(f).attack > attack) && defense >= attack - 500) return { type:'move', uid:unit.uid };
  }
  return null;
}

function aiNextAction(side, level) {
  return aiChoosePlay(side, level) || aiChoosePower(side, level) || aiChooseAttack(side, level) || aiChooseMove(side, level);
}

function applyAction(side, action) {
  if (action.type === 'play') return playCards(side, action.indexes, action.options);
  if (action.type === 'power') return usePower(side, action.target);
  if (action.type === 'move') return changePosition(side, action.uid);
  return attack(side, action.uid, action.target);
}
