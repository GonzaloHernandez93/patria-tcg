'use strict';

// Escenas: combate, unión de cartas y presentación de una carta. Solo muestran lo que
// engine.js ya resolvió (state.events); no deciden nada. Un toque o una tecla las saltea.
const PACE = { completas:1, rapidas:.45 };
const running = new Set();
let skipping = false;
let sceneRun = 0; // Cambia al salir de la partida: lo que haya quedado a medias se detiene ahí.

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Anima un elemento y espera a que termine, según la velocidad elegida. */
async function anim(el, frames, ms, options = {}) {
  if (!el) return;
  const run = sceneRun;
  const still = calm() && !options.pause;
  const a = el.animate(frames, { fill:'both', easing:'ease-out', ...options, pause:undefined, duration: skipping || still ? 1 : ms * PACE[profile.speed] });
  running.add(a);
  await a.finished.catch(() => {});
  running.delete(a);
  if (run !== sceneRun) await new Promise(() => {}); // La escena se abandonó: no sigue.
}
const pause = (ms) => anim($('scene'), [{ outlineColor:'transparent' }, { outlineColor:'transparent' }], ms, { pause:true });
function skipScene() {
  if (onTap) return onTap();
  skipping = true;
  running.forEach(a => a.finish());
}

function abortScenes() {
  onTap = null;
  sceneRun += 1;
  running.forEach(a => a.cancel());
  running.clear();
  skipping = false;
  $('scene').getAnimations().forEach(a => a.cancel());
  $('scene').className = 'hidden';
  $('scene').innerHTML = '';
  $('fx').innerHTML = '';
  aim = loaded = null;
}

function openScene(html, kind) {
  skipping = false;
  $('scene').className = `scene ${kind}`;
  $('scene').innerHTML = `${html}<p class="scene-skip">Tocá para saltear</p>`;
  return anim($('scene'), [{ opacity:0 }, { opacity:1 }], 160);
}
async function closeScene() {
  await anim($('scene'), [{ opacity:1 }, { opacity:0 }], 160);
  $('scene').className = 'hidden';
  $('scene').innerHTML = '';
  $('scene').getAnimations().forEach(a => a.cancel());
  skipping = false;
}

const bigCard = (id, extra = '') => `<div class="big-card ${extra}"><div class="big-face ${cardClass(id)}">${cardFace(id)}</div><div class="big-back card-back"></div></div>`;
const portraitCard = (side) => `<div class="big-card hero-card"><div class="big-face card r-L"><span class="card-top"><strong>${getSide(side).name}</strong></span><span class="card-art">${artFor(getSide(side).portrait)}</span></div></div>`;

const STRIKES = {
  sable: '<path class="cut" d="M8 92Q64 74 94 6Q78 78 8 92Z"/><path class="cut thin" d="M26 98Q74 78 100 30"/>',
  lanza: '<path class="cut" d="M0 50L100 44L100 56Z"/><path class="cut thin" d="M12 30L84 44M12 72L84 56"/>',
  pluma: '<circle class="blot" cx="50" cy="50" r="20"/><circle class="blot" cx="22" cy="68" r="8"/><circle class="blot" cx="74" cy="22" r="10"/><circle class="blot" cx="84" cy="66" r="6"/><circle class="blot" cx="34" cy="24" r="6"/><path class="cut ink" d="M50 50L14 30M50 50L88 40M50 50L60 92"/>',
};

const pose = (el, part) => el.querySelectorAll(`.${part}`);
const each = (nodes, frames, ms, options) => Promise.all([...nodes].map(n => anim(n, frames, ms, options)));
const turn = (...degrees) => degrees.map(d => ({ transform:`rotate(${d}deg)` }));

/** Mueve algo en bucle hasta que se llame a la función devuelta. */
function loop(nodes, frames, ms, delay = 0) {
  if (calm()) return () => {};
  const all = [...nodes].map(n => n.animate(frames, { duration:ms, iterations:Infinity, direction:'alternate', easing:'ease-in-out', delay }));
  return () => all.forEach(a => a.cancel());
}

/** La carta se acuesta en el piso y la figura se levanta sobre ella. */
async function emerge(fighter) {
  const card = fighter.querySelector('.big-card'), body = fighter.querySelector('.body');
  playSound('rise');
  anim(fighter.querySelector('.beam'), [{ opacity:0, transform:'scaleY(.1)' }, { opacity:.9, transform:'scaleY(1)', offset:.4 }, { opacity:0, transform:'scaleY(1)' }], 760);
  await Promise.all([
    anim(card, [{ transform:'none' }, { transform:'rotateX(78deg) scale(1.1)' }], 420),
    anim(body, [{ opacity:0, transform:'translateY(18%) scale(.25)' }, { opacity:1, transform:'translateY(-7%) scale(1.06)', offset:.7 }, { opacity:1, transform:'none' }], 560, { delay: skipping || calm() ? 0 : 140 * PACE[profile.speed] }),
  ]);
  loop(pose(body, 'torso'), [{ transform:'none' }, { transform:'translateY(1.6px)' }], 900);
}

function sparks(at, kind) {
  if (calm() || skipping) return;
  for (let i = 0; i < 16; i++) {
    const s = document.createElement('i');
    s.className = `spark ${kind}`;
    Object.assign(s.style, { left:`${at.x}px`, top:`${at.y}px` });
    $('scene').append(s);
    const angle = Math.random() * Math.PI * 2, far = 70 + Math.random() * 150;
    anim(s, [{ transform:'scale(1)', opacity:1 }, { transform:`translate(${Math.cos(angle) * far}px, ${Math.sin(angle) * far + 50}px) rotate(300deg) scale(.2)`, opacity:0 }], 480 + Math.random() * 320);
  }
}

/** Polvo que levantan los pies. */
function dust(body, toward) {
  if (calm() || skipping) return;
  const r = body.getBoundingClientRect();
  for (let i = 0; i < 9; i++) {
    const d = document.createElement('i');
    d.className = 'dust';
    Object.assign(d.style, { left:`${r.left + r.width / 2 + toward * i * 9}px`, top:`${r.bottom - 14}px` });
    $('scene').append(d);
    anim(d, [{ transform:'scale(.3)', opacity:0 }, { transform:`translate(${-toward * 18}px, -8px) scale(1)`, opacity:.75, offset:.3 }, { transform:`translate(${-toward * (50 + Math.random() * 40)}px, ${-24 - Math.random() * 26}px) scale(2)`, opacity:0 }], 620, { delay:i * 34 * PACE[profile.speed] });
  }
}

const centerOf = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };

// La figura de la derecha está espejada por CSS. Por eso, al mover un cuerpo, +x siempre es hacia el rival y −x, hacia atrás.
const ARMS = { lanza:[36, 62], sable:[-70, 56], pluma:[-50, 56] }; // Brazo preparado y brazo al golpear, desde la postura de ataque.
const GUARD_ARMS = { lanza:[-22, 18], sable:[-34, 88], pluma:[-60, 44] }; // Lo mismo, para quien estaba en defensa.
const armsOf = (fighter, trait) => (fighter.classList.contains('guard-stance') ? GUARD_ARMS : ARMS)[trait];
const run = (body) => {
  const stops = [loop(pose(body, 'leg-a'), turn(6, -46), 95), loop(pose(body, 'leg-b'), turn(-12, 38), 95), loop(pose(body, 'skirt'), [{ transform:'skewX(-6deg)' }, { transform:'skewX(6deg)' }], 95)];
  return () => stops.forEach(stop => stop());
};

/** Golpe de una figura a otra, según el rasgo. Termina en el momento del impacto y devuelve cómo volver al lugar.
    `heavy` toma más impulso. Al volver, `thrown` es que la defensa la rechazó. */
async function strikeWith(from, to, trait, heavy = false) {
  const body = from.querySelector('.body'), target = to.querySelector('.body');
  const toward = from.classList.contains('left') ? 1 : -1;
  const a = centerOf(body), b = centerOf(target);
  const gap = Math.max(0, Math.abs(b.x - a.x) - body.getBoundingClientRect().width * (trait === 'lanza' ? .82 : .6));
  const move = (x, more = '') => `translateX(${x}px) ${more}`;
  const arms = pose(body, 'arm');
  if (trait === 'pluma') {
    // La pluma ataca de lejos: levanta el brazo y lanza la tinta.
    await Promise.all([each(arms, turn(0, -38), 260), anim(body, [{ transform:'none' }, { transform:move(-10, 'rotate(-4deg)') }], 260)]);
    playSound(trait);
    each(arms, turn(-38, 42), 150);
    anim(body, [{ transform:move(-10) }, { transform:move(22, 'rotate(5deg)') }], 150);
    await Promise.all([0, 1, 2].map(async (i) => {
      const shot = document.createElement('i');
      shot.className = `shot ${toward < 0 ? 'flip' : ''}`;
      shot.innerHTML = '<svg viewBox="0 0 60 30"><path d="M2 15C16 2 40 0 58 13C42 28 18 28 2 15Z"/></svg>';
      Object.assign(shot.style, { left:`${a.x + toward * 40}px`, top:`${a.y - 10}px` });
      $('scene').append(shot);
      const dx = b.x - a.x - toward * 40, lift = [-46, 0, 34][i];
      await anim(shot, [{ transform:'translate(-50%,-50%) scale(.4)', opacity:0 }, { transform:`translate(calc(-50% + ${dx / 2}px), calc(-50% + ${lift}px)) scale(1)`, opacity:1, offset:.5 }, { transform:`translate(calc(-50% + ${dx}px), -50%) scale(.9)`, opacity:1 }], 300, { delay: skipping ? 0 : i * 60 * PACE[profile.speed], easing:'ease-in' });
      shot.remove();
    }));
    return async (thrown) => { each(arms, turn(42, 0), 260); await anim(body, thrown ? [{ transform:move(22) }, { transform:move(-52, 'rotate(-12deg)'), offset:.45 }, { transform:'none' }] : [{ transform:move(22) }, { transform:'none' }], thrown ? 520 : 260); };
  }
  const halt = run(body);
  const [ready, hit] = armsOf(from, trait);
  const lean = heavy ? [-62, 'rotate(-13deg)'] : [-34, 'rotate(-6deg)'];
  await Promise.all([each(arms, turn(0, ready), heavy ? 380 : 230), anim(body, [{ transform:'none' }, { transform:move(...lean) }], heavy ? 380 : 230)]);
  playSound(heavy ? 'gallop' : 'steps');
  dust(body, toward);
  anim($('scene').querySelector('.streaks'), [{ opacity:0 }, { opacity:heavy ? 1 : .8, offset:.3 }, { opacity:0 }], 420);
  await anim(body, [{ transform:move(...lean) }, { transform:move(gap * .7, `translateY(${trait === 'sable' ? -46 : -6}px) rotate(6deg)`), offset:.7 }, { transform:move(gap, 'rotate(9deg)') }], heavy ? 260 : trait === 'lanza' ? 330 : 380, { easing:'cubic-bezier(.5,0,.9,.7)' });
  playSound(trait);
  each(arms, turn(ready, hit), 110);
  return async (thrown) => {
    each(arms, turn(hit, 0), 380);
    await anim(body, thrown
      ? [{ transform:move(gap, 'rotate(9deg)') }, { transform:move(gap * .35, 'translateY(-54px) rotate(-26deg)'), offset:.4, easing:'ease-in' }, { transform:move(-46, 'rotate(-14deg)'), offset:.75 }, { transform:'none' }]
      : [{ transform:move(gap, 'rotate(9deg)') }, { transform:move(gap * .4, 'translateY(-22px)'), offset:.5 }, { transform:'none' }], thrown ? 640 : 400);
    halt();
  };
}

/** Las dos figuras corren y chocan en el medio. Con `struggle`, forcejean antes de que alguna ceda. Devuelve cuánto avanzó cada una. */
async function meet(one, two, traits, struggle) {
  const bodies = [one, two].map(f => f.querySelector('.body'));
  const [a, b] = bodies.map(centerOf);
  const half = Math.max(0, (Math.abs(b.x - a.x) - bodies[0].getBoundingClientRect().width * .62) / 2);
  const middle = { x: (a.x + b.x) / 2, y: Math.min(a.y, b.y) };
  const both = (frames, ms, options) => Promise.all(bodies.map((body, i) => anim(body, frames(i), ms, options)));
  const halts = bodies.map(run);
  bodies.forEach((body, i) => each(pose(body, 'arm'), turn(0, armsOf([one, two][i], traits[i])[0]), 240));
  await both(() => [{ transform:'none' }, { transform:'translateX(-34px) rotate(-6deg)' }], 240);
  playSound('gallop');
  dust(bodies[0], a.x < b.x ? 1 : -1);
  dust(bodies[1], a.x < b.x ? -1 : 1);
  anim($('scene').querySelector('.streaks'), [{ opacity:0 }, { opacity:.8, offset:.3 }, { opacity:0 }], 420);
  await both(() => [{ transform:'translateX(-34px) rotate(-6deg)' }, { transform:`translateX(${half}px) rotate(8deg)` }], 320, { easing:'cubic-bezier(.5,0,.9,.7)' });
  const crash = () => { playSound('block'); sparks(middle, 'steel'); shake(9); };
  bodies.forEach((body, i) => each(pose(body, 'arm'), turn(...armsOf([one, two][i], traits[i])), 100));
  playSound(traits[0]);
  crash();
  anim($('scene').querySelector('.flash'), [{ opacity:.5 }, { opacity:0 }], 220);
  let at = 0;
  for (const shift of struggle ? [-26, 22, -14] : []) {
    await both(i => [at, shift].map(x => ({ transform:`translateX(${half + (i ? -x : x)}px) rotate(${8 + (i ? -x : x) / 5}deg)` })), 250, { easing:'ease-in-out' });
    at = shift;
    crash();
  }
  halts.forEach(halt => halt());
  return half;
}

/** Sale despedida desde el choque hasta su lugar, ya vencida. */
const thrownBack = (fighter, from) => anim(fighter.querySelector('.body'), [{ transform:`translateX(${from}px) rotate(8deg)`, filter:'brightness(3)' }, { transform:`translateX(${from * .4}px) translateY(-34px) rotate(-16deg)`, filter:'brightness(1.4)', offset:.5 }, { transform:'translateX(-26px) rotate(-7deg)', filter:'brightness(1)' }], 380);

const shake = (force) => anim($('scene').querySelector('.ring'), [0, 1, -.86, .64, -.43, .2, 0].map((k, i) => ({ transform:`translate(${k * force}px, ${i % 2 ? 5 : -3}px)` })), 340);

/** Sello que resume el combate, como estampado a mano. */
function seal(text, mood = '') {
  const el = document.createElement('p');
  el.className = `scene-seal ${mood}`;
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<b>${text}</b>`;
  $('scene').append(el);
  playSound('stamp');
  return anim(el.firstChild, [{ opacity:0, transform:'scale(2.3) rotate(4deg)' }, { opacity:1, transform:'scale(.94) rotate(-5deg)', offset:.7 }, { opacity:1, transform:'scale(1) rotate(-4deg)' }], 260, { easing:'ease-in' });
}

/** Destello, temblor y retroceso en quien recibe el golpe. */
async function impact(to, trait, held, heavy = false) {
  const body = to.querySelector('.body');
  const away = to.classList.contains('left') ? -1 : 1;
  const at = centerOf(body);
  const strike = $('scene').querySelector('.strike');
  strike.innerHTML = STRIKES[trait];
  strike.classList.toggle('flip', away < 0);
  Object.assign(strike.style, { left:`${at.x}px`, top:`${at.y}px` });
  sparks(at, held ? 'steel' : trait);
  anim(strike, [{ opacity:1, scale:'.7' }, { opacity:1, scale:'1.05', offset:.35 }, { opacity:0, scale:'1.15' }], 460);
  anim($('scene').querySelector('.flash'), [{ opacity:.5 }, { opacity:0 }], 220);
  if (held) { playSound('block'); anim(to.querySelector('.shield'), [{ opacity:1, transform:'scale(1.25)' }, { opacity:.75, transform:'none' }], 380); }
  if (heavy) playSound('cannon');
  await pause(heavy ? 170 : 70); // Un instante congelado hace sentir el golpe.
  shake(heavy ? 30 : 14);
  const push = held ? 12 : 44;
  await anim(body, [{ transform:'none', filter:'brightness(3)' }, { transform:`translateX(${-push}px) rotate(${held ? -2 : -11}deg)`, filter:'brightness(1.6)', offset:.35 }, { transform:held ? 'none' : `translateX(${-push * .6}px) rotate(-7deg)`, filter:'brightness(1)' }], heavy ? 160 : 360);
}

/** Se corre justo antes del golpe. */
function dodge(fighter) {
  const body = fighter.querySelector('.body');
  playSound('wind');
  return anim(body, [{ transform:'none' }, { transform:'translateX(-74px) translateY(-14px) rotate(-10deg)', offset:.4 }, { transform:'translateX(-60px) rotate(-6deg)', offset:.7 }, { transform:'none' }], 620);
}

/** La figura cae y su carta se parte. */
async function fallDown(fighter, launched = false) {
  const body = fighter.querySelector('.body');
  playSound('death');
  if (launched) return anim(body, [{ transform:'translateX(-26px) rotate(-7deg)', opacity:1 }, { transform:'translateX(-46vw) translateY(-46vh) rotate(-420deg) scale(.7)', opacity:1 }], 620, { easing:'cubic-bezier(.2,.6,.6,1)' });
  await anim(body, [{ transform:'translateX(-26px) rotate(-7deg)', opacity:1 }, { transform:'translateX(-60px) translateY(8%) rotate(-82deg)', opacity:1, offset:.65, easing:'ease-out' }, { transform:'translateX(-60px) translateY(8%) rotate(-82deg)', opacity:0 }], 760, { easing:'ease-in' });
}

/** Qué clase de combate fue. De esto depende cómo se cuenta. */
function outcomeOf(e) {
  if (!e.defender) return 'direct';
  if (e.defenderFalls && e.attackerFalls) return 'tie';
  if (e.attackerFalls) return 'counter';
  if (!e.defenderFalls) return e.toAttacker ? 'bounce' : 'stale';
  const margin = e.attack - e.reply;
  return margin >= 1000 ? 'crush' : margin <= 200 ? 'narrow' : 'win';
}
const SEALS = { crush:'¡Aplastante!', narrow:'Por muy poco', tie:'Caen los dos', counter:'¡Contragolpe!', bounce:'¡Rechazado!', stale:'Nadie cede' };

/** Escena de combate: las cartas se enfrentan, las figuras salen de ellas y pelean. El lado del jugador va a la izquierda. */
async function battleScene(e) {
  const foeSide = otherSide(e.side);
  const place = (side) => side === 'player' ? 'left' : 'right';
  const { attacker, defender } = e;
  const fighter = (side, unit, value, label) => `<div class="fighter ${place(side)} ${label === 'DEF' ? 'guard-stance' : ''}">
      <div class="stand">${unit ? bigCard(unit.cardId, unit.hidden && side === 'ai' ? 'face-down' : '') : portraitCard(side)}<i class="beam"></i>
        <div class="facing"><div class="body">${figureFor(unit ? unit.cardId : getSide(side).portrait, undefined, label === 'DEF' ? 'guard' : 'ready')}<i class="shield"></i></div></div></div>
      ${unit ? `<div class="readout"><small>${label === 'DEF' ? 'DEFENSA' : 'ATAQUE'}</small><b>${value}</b><em></em></div>` : '<div class="readout empty"><small>ATAQUE</small><b>0</b></div>'}</div>`;
  const bar = (side) => `<div class="scene-health ${place(side)}"><span>${getSide(side).name}</span><b>${e.health[side]}</b><i><u style="width:${e.health[side] / getSide(side).maxHealth * 100}%"></u></i></div>`;
  const parts = {
    [e.side]: fighter(e.side, attacker, e.attack - e.attackerEdge - (e.attackerSkill || 0), 'ATQ'),
    [foeSide]: fighter(foeSide, defender, e.reply - e.defenderEdge - (e.defenderSkill || 0), e.guard ? 'DEF' : 'ATQ'),
  };
  await openScene(`<div class="backdrop">${groundFor(e.terrain || 'campo')}</div><div class="streaks"></div>
    ${bar('player')}${bar('ai')}<div class="ring">${parts.player}${parts.ai}</div>
    <svg class="strike" viewBox="0 0 100 100" aria-hidden="true"></svg><div class="flash"></div><b class="versus-mark">contra</b>
    <p class="scene-title" role="status"></p>`, 'battle');
  const q = (s) => $('scene').querySelector(s);
  const mine = q(`.fighter.${place(e.side)}`), theirs = q(`.fighter.${place(foeSide)}`);
  const toward = e.side === 'player' ? 1 : -1;
  const title = (text) => { q('.scene-title').textContent = text; };
  const name = cardOf(attacker.cardId).name;
  title(defender ? `${name} ataca` : `${name}: ataque directo`);

  // 1. Entran las cartas y se descubren las ocultas.
  await Promise.all([[mine, -toward], [theirs, toward]].map(([el, d]) => anim(el, [{ transform:`translateX(${d * 90}%)`, opacity:0 }, { transform:'none', opacity:1 }], 340)));
  if (defender) anim(q('.versus-mark'), [{ opacity:0, scale:'2.4' }, { opacity:1, scale:'1', offset:.3 }, { opacity:1, scale:'1', offset:.75 }, { opacity:0, scale:'.8' }], 900);
  const covered = $('scene').querySelectorAll('.face-down');
  if (covered.length) {
    playSound('draw');
    await Promise.all([...covered].map(el => anim(el, [{ transform:'rotateY(180deg)' }, { transform:'rotateY(0deg)' }], 420)));
    covered.forEach(el => el.classList.remove('face-down'));
  }
  await pause(420);

  // 2. Salen las figuras.
  await Promise.all([emerge(mine), emerge(theirs)]);
  if (e.guard) {
    each(pose(theirs, 'arm'), turn(0, -26), 200);
    anim(theirs.querySelector('.shield'), [{ opacity:0, transform:'scale(.4)' }, { opacity:.75, transform:'none' }], 260);
  }
  await pause(180);

  // 3. Ventaja de rasgo y efectos propios.
  for (const [el, unit, loser, edge, skill, total] of [[mine, attacker, defender, e.attackerEdge, e.attackerSkill, e.attack], [theirs, defender, attacker, e.defenderEdge, e.defenderSkill, e.reply]]) {
    if (!edge && !skill) continue;
    el.querySelector('em').innerHTML = [edge && `+${edge} · ${TRAITS[cardOf(unit.cardId).trait].name} vence a ${TRAITS[cardOf(loser.cardId).trait].name}`, skill && `+${skill} · ${cardOf(unit.cardId).skill.name}`].filter(Boolean).join('<br>');
    el.querySelector('.readout b').textContent = total;
    playSound('buff');
    await anim(el.querySelector('.readout'), [{ transform:'scale(1)' }, { transform:'scale(1.22)' }, { transform:'scale(1)' }], 420);
    await pause(240);
  }

  // 4. El choque se cuenta distinto según cómo termina.
  const trait = cardOf(attacker.cardId).trait;
  const answer = defender && cardOf(defender.cardId).trait;
  const foe = defender && cardOf(defender.cardId).name;
  const kind = outcomeOf(e);
  const hurtSide = e.toDefender ? foeSide : e.toAttacker ? e.side : null;
  const final = !!hurtSide && (e.toDefender || e.toAttacker) >= e.health[hurtSide];
  // Verde si te conviene, rojo si no.
  const good = e.defenderFalls || !defender ? e.side === 'player' : e.side === 'ai';
  const stamp = () => final ? seal('¡Golpe final!', good ? 'good' : 'bad') : SEALS[kind] && seal(SEALS[kind], kind === 'tie' || kind === 'stale' ? '' : good ? 'good' : 'bad');
  if (final) {
    playSound('drum');
    $('scene').classList.add('last-blow');
    await pause(380);
  }
  const falls = [];
  const down = (el, launched) => falls.push(fallDown(el, launched), shatter(el.querySelector('.stand')));
  if (kind === 'tie' || kind === 'narrow') {
    const half = await meet(mine, theirs, [trait, answer], kind === 'narrow');
    if (kind === 'tie') {
      await Promise.all([thrownBack(mine, half), thrownBack(theirs, half)]);
      title('Caen los dos');
      down(mine);
    } else {
      const body = mine.querySelector('.body');
      await Promise.all([thrownBack(theirs, half), anim(body, [{ transform:`translateX(${half - 14}px) rotate(5deg)` }, { transform:`translateX(${half + 26}px) rotate(12deg)` }], 240)]);
      title(`${foe} cae`);
      each(pose(mine, 'arm'), turn(armsOf(mine.closest('.fighter'), trait)[1], 0), 420);
      falls.push(anim(body, [{ transform:`translateX(${half + 26}px) rotate(12deg)` }, { transform:'none' }], 460));
    }
    down(theirs);
    await stamp();
  } else if (kind === 'counter') {
    // Esquiva y contesta.
    const back = strikeWith(mine, theirs, trait);
    await pause(trait === 'pluma' ? 420 : 380);
    await Promise.all([back.then(rest => rest()), dodge(theirs)]);
    title(`${foe} contesta`);
    const rest = await strikeWith(theirs, mine, answer);
    await impact(mine, answer, false);
    title(`${name} cae`);
    falls.push(rest());
    down(mine);
    await stamp();
  } else {
    const held = kind === 'bounce' || kind === 'stale';
    const heavy = kind === 'crush' || final;
    const back = await strikeWith(mine, theirs, trait, heavy);
    if (kind === 'bounce') anim(theirs.querySelector('.shield'), [{ opacity:1, scale:'1.7' }, { opacity:1, scale:'1' }], 420);
    await impact(theirs, trait, held, heavy);
    title(!defender ? `${e.toDefender} de daño directo` : e.defenderFalls ? `${foe} cae` : kind === 'bounce' ? 'La defensa aguanta' : 'Nadie cae');
    if (kind === 'bounce') playSound('block');
    if (e.defenderFalls) down(theirs, heavy);
    falls.push(back(kind === 'bounce'));
    await stamp();
  }

  // 5. Resistencia.
  if (falls.length) dust(e.defenderFalls ? theirs.querySelector('.body') : mine.querySelector('.body'), e.defenderFalls ? -toward : toward);
  if (hurtSide) falls.push(drainHealth(hurtSide, e.health[hurtSide], e.toDefender || e.toAttacker, place(hurtSide)));
  await Promise.all(falls);
  if (e.defenderFalls && !e.attackerFalls) each(pose(mine, 'arm'), turn(0, -30, -20), 260); // Gesto de victoria.
  await pause(620);
  await closeScene();
}

/** Parte la carta en dos y la hace caer. */
async function shatter(stand) {
  const card = stand.firstElementChild;
  const lying = getComputedStyle(card).transform;
  const halves = ['polygon(0 0,62% 0,38% 100%,0 100%)', 'polygon(62% 0,100% 0,100% 100%,38% 100%)'].map(clip => {
    const half = card.cloneNode(true);
    half.classList.add('half');
    half.style.clipPath = clip;
    half.style.transform = lying;
    stand.append(half);
    return half;
  });
  card.style.visibility = 'hidden';
  await Promise.all(halves.map((half, i) => anim(half, [{ translate:'0 0', rotate:'0deg', opacity:1 }, { translate:`${i ? 30 : -30}% 6%`, rotate:`${i ? 9 : -9}deg`, opacity:0 }], 700, { easing:'ease-in' })));
}

async function drainHealth(side, before, amount, at) {
  const box = $('scene').querySelector(`.scene-health.${at}`);
  const after = Math.max(0, before - amount);
  const pop = document.createElement('strong');
  pop.className = `damage ${at}`;
  pop.textContent = `−${amount}`;
  $('scene').append(pop);
  playSound('hero');
  box.querySelector('u').style.width = `${after / getSide(side).maxHealth * 100}%`;
  const steps = 14;
  const count = (async () => {
    for (let i = 1; i <= steps; i++) {
      box.querySelector('b').textContent = Math.round(before - (before - after) * i / steps);
      await pause(34);
    }
  })();
  await Promise.all([count, anim(pop, [{ opacity:0, scale:.4 }, { opacity:1, scale:1.25, offset:.25 }, { opacity:1, scale:1 }], 560)]);
}

/** Las cartas giran, se juntan y aparece el resultado. */
async function unionScene(e, isNew) {
  const unit = findUnit(e.side, e.uid);
  await openScene(`<div class="backdrop dusk">${groundFor(state.terrain || 'campo')}</div><div class="burst"></div><div class="union-ring">${e.materials.map(id => `<div class="orbit">${bigCard(id)}</div>`).join('')}</div><div class="union-result">${unit ? `${bigCard(unit.cardId)}<div class="body">${figureFor(unit.cardId)}</div>` : ''}</div><p class="scene-title" role="status">${e.side === 'player' ? 'Uniste' : `${getSide(e.side).name} une`} ${e.materials.length} cartas</p>`, 'union');
  const cards = [...$('scene').querySelectorAll('.orbit')];
  const result = $('scene').querySelector('.union-result');
  const spread = (i) => (i - (cards.length - 1) / 2) * 112;
  await Promise.all(cards.map((el, i) => anim(el, [{ transform:`translateX(${spread(i)}%) translateY(60%)`, opacity:0 }, { transform:`translateX(${spread(i)}%)`, opacity:1 }], 320)));
  await pause(380);
  const good = !e.steps.at(-1).failed;
  playSound(good ? 'union' : 'weaken');
  await Promise.all(cards.map((el, i) => anim(el, [{ transform:`translateX(${spread(i)}%) rotate(0)`, opacity:1 }, { transform:`translateX(${spread(i) * .5}%) rotate(180deg) scale(.8)`, opacity:1, offset:.6 }, { transform:'rotate(360deg) scale(.2)', opacity:0 }], 620, { easing:'ease-in' })));
  if (good) anim($('scene').querySelector('.burst'), [{ opacity:0, transform:'scale(.2) rotate(0)' }, { opacity:1, transform:'scale(1) rotate(40deg)', offset:.4 }, { opacity:.7, transform:'scale(1.1) rotate(80deg)' }], 1300);
  const card = unit && cardOf(unit.cardId);
  const s = unit && unitStats(unit);
  const pair = result.querySelector('.pair');
  if (pair && s) pair.outerHTML = statPair(s.attack, s.defense); // Los mismos números que el título, con terreno y mejoras.
  $('scene').querySelector('.scene-title').textContent = !unit ? '' : good ? `${card.name}: ${s.attack} / ${s.defense}` : `No combinan: queda ${card.name}`;
  await anim(result, [{ opacity:0, transform:'scale(.3)' }, { opacity:1, transform:'scale(1.12)', offset:.6 }, { opacity:1, transform:'none' }], 420);
  if (good && unit) {
    if (isNew) $('scene').querySelector('.scene-title').insertAdjacentHTML('beforeend', '<small>¡Unión descubierta!</small>');
    const figure = result.querySelector('.body');
    anim(result.querySelector('.big-card'), [{ transform:'none' }, { transform:matchMedia('(max-aspect-ratio:3/4)').matches ? 'translateY(-70%) rotate(-4deg)' : 'translateX(-80%) rotate(-5deg)' }], 420);
    await anim(figure, [{ opacity:0, transform:'translateY(14%) scale(.4)' }, { opacity:1, transform:'translateY(-4%) scale(1.05)', offset:.7 }, { opacity:1, transform:'none' }], 480);
    each(pose(figure, 'arm'), turn(0, -42, -24), 420);
  }
  await pause(950);
  await closeScene();
}

/** Muestra una carta o un poder en el centro. */
async function showcase(title, html) {
  await openScene(`<div class="burst soft"></div><div class="union-result">${html}</div><p class="scene-title" role="status">${title}</p>`, 'show');
  await anim($('scene').querySelector('.union-result'), [{ opacity:0, transform:'translateY(30%) rotateY(70deg)' }, { opacity:1, transform:'none' }], 340);
  each(pose($('scene'), 'arm'), turn(0, -46, -30), 380);
  await pause(1000);
  await closeScene();
}

/** Cartel del efecto propio de un personaje: cruza la mesa y se va. Un toque lo adelanta. */
async function skillBanner(e) {
  const c = cardOf(e.cardId);
  const el = document.createElement('div');
  el.className = `skill-banner ${e.side}`;
  el.setAttribute('role', 'status');
  el.innerHTML = `<span class="mini">${artFor(c.id)}</span><span><b>${c.skill.name}</b><small>${shortName(c.name)} · ${c.ability.replace(/ Una vez por partida\.$/, '')}</small></span>`;
  $('fx').append(el);
  playSound('horn');
  const from = e.side === 'player' ? -1 : 1;
  if (!calm()) el.animate([{ transform:`translateX(${from * 110}vw)` }, { transform:'none' }], { duration:260, easing:'cubic-bezier(.2,.8,.3,1)' });
  let hurry;
  const tapped = new Promise(done => { hurry = done; });
  addEventListener('pointerdown', hurry, { once:true });
  addEventListener('keydown', hurry, { once:true });
  await Promise.race([tapped, new Promise(done => setTimeout(done, 1700 * (profile.speed === 'rapidas' ? .6 : 1)))]);
  removeEventListener('pointerdown', hurry);
  removeEventListener('keydown', hurry);
  el.remove();
}

// ───────────── Flecha de ataque ─────────────
// Como las de los mapas de batallas: maciza, con cola en V y punta ancha. Va de borde a borde, sin tapar las cartas.

const middle = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width / 2, h: r.height / 2 }; };
/** Punto donde la línea hacia `to` sale del rectángulo `from`. `inside` lo mete un poco hacia adentro. */
function rim(from, to, inside = 0) {
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  const far = Math.hypot(dx, dy) || 1;
  const k = Math.min(from.w / (Math.abs(dx) || .01), from.h / (Math.abs(dy) || .01)) - inside / far;
  return { x: from.x + dx * k, y: from.y + dy * k };
}

/** Contorno de la flecha entre `start` y `end` (de 0 a 1) del recorrido. */
function arrowShape({ a, b, w }, start, end) {
  const [dx, dy] = [b.x - a.x, b.y - a.y];
  const far = Math.hypot(dx, dy) || 1;
  const bend = Math.min(30, far * .1) * (dx < 0 ? 1 : -1);
  const c = { x: a.x + dx / 2 - dy / far * bend, y: a.y + dy / 2 + dx / far * bend };
  const at = (t) => {
    const [x, y] = ['x', 'y'].map(k => (1 - t) ** 2 * a[k] + 2 * t * (1 - t) * c[k] + t * t * b[k]);
    const [vx, vy] = ['x', 'y'].map(k => (1 - t) * (c[k] - a[k]) + t * (b[k] - c[k]));
    const v = Math.hypot(vx, vy) || 1;
    return { x, y, ux: vx / v, uy: vy / v };
  };
  const spot = (q, along, side) => `${(q.x + q.ux * along - q.uy * side).toFixed(1)} ${(q.y + q.uy * along + q.ux * side).toFixed(1)}`;
  const long = Math.max(.01, far * (end - start));
  const s = Math.min(1, long / (w * 3)); // Si el tramo es corto, toda la flecha se achica.
  const head = w * 1.75 * s;
  const neck = Math.max(start, end - head / far);
  const body = Array.from({ length: 13 }, (_, i) => at(start + (neck - start) * i / 12));
  const width = (i) => w * s * (.62 - .2 * i / 12);
  const edge = (sign) => body.map((q, i) => spot(q, 0, width(i) * sign));
  return `M${[...edge(1), spot(body[12], -head * .16, w * s * 1.15), spot(at(end), 0, 0), spot(body[12], -head * .16, -w * s * 1.15), ...edge(-1).reverse(), spot(body[0], w * s * .55, 0)].join('L')}Z`;
}

const arrowSvg = () => '<svg class="arrow"><path class="under"/><path class="face"/></svg>';
function paintArrow(el, path, start, end) {
  const d = arrowShape(path, start, end);
  el.querySelectorAll('path').forEach(p => p.setAttribute('d', d));
}
/** Recorrido entre dos elementos de la mesa. Si están casi pegados, la punta entra un poco en el objetivo. */
function route(from, to) {
  const [m, n] = [middle(from), middle(to)];
  const w = Math.max(15, Math.min(25, m.w * .4));
  const dir = Math.sign(n.y - m.y);
  if (to.classList.contains('unit') && Math.abs(n.y - m.y) > m.h + n.h) {
    // De una fila a la otra: corre por la franja del medio, sin pisar a las cartas vecinas.
    const lean = Math.max(-1, Math.min(1, (n.x - m.x) / 200));
    const a = { x: m.x + lean * m.w * .6, y: m.y + dir * (m.h - 4) };
    const b = { x: n.x - lean * n.w * .6, y: n.y - dir * n.h };
    b.y += dir * Math.max(2, w * 2.7 - Math.abs(b.y - a.y));
    return { a, b, w };
  }
  const a = rim(m, n, 4);
  const gap = Math.hypot(rim(n, m).x - a.x, rim(n, m).y - a.y);
  return { a, b: rim(n, m, Math.max(2, w * 3 - gap)), w };
}

/** Dibuja cuadro a cuadro mientras corre una animación de la misma duración. */
async function tween(el, ms, draw, ease = (p) => p) {
  const total = ms * PACE[profile.speed];
  const begin = performance.now();
  let live = true;
  const step = () => {
    if (!live || !el.isConnected) return;
    draw(ease(Math.min(1, (performance.now() - begin) / total)));
    requestAnimationFrame(step);
  };
  step();
  await anim(el, [{ outlineColor:'transparent' }, { outlineColor:'transparent' }], ms);
  live = false;
  draw(1);
}

let aim = null;    // Flecha de anticipo a la vista: { key, path }.
let loaded = null; // La que quedó apuntando al confirmar el ataque: se dispara sin volver a dibujarse.

/** Anticipo mientras se elige a quién atacar. Crece una vez y queda quieta; al cambiar de rival, gira hacia él. */
function aimLine(from, to) {
  const key = `${from.dataset.uid}>${to.dataset.uid}`;
  const path = route(from, to);
  const before = aim?.key.split('>')[0] === from.dataset.uid ? aim : null;
  const el = document.createElement('div');
  el.className = 'aim-line';
  el.innerHTML = arrowSvg();
  $('fx').append(el);
  aim = { key, path };
  if (calm() || before?.key === key) return paintArrow(el, path, 0, 1);
  const mix = (p, q, k) => ({ x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k });
  const begin = performance.now();
  const step = () => {
    if (!el.isConnected) return;
    const p = Math.min(1, (performance.now() - begin) / 170);
    const k = 1 - (1 - p) ** 3;
    if (before) paintArrow(el, { ...path, a: mix(before.path.a, path.a, k), b: mix(before.path.b, path.b, k) }, 0, 1);
    else paintArrow(el, path, 0, Math.max(.08, k));
    if (p < 1) requestAnimationFrame(step);
  };
  step();
}
function clearAim(fire = false) {
  loaded = fire ? aim : null;
  aim = null;
  document.querySelector('.aim-line')?.remove();
}

/** El ataque: la flecha sale, la carta embiste y el objetivo acusa el golpe. */
async function showArrow(e) {
  const from = document.querySelector(`.unit[data-uid="${e.attacker.uid}"]`);
  const to = e.defender ? document.querySelector(`.unit[data-uid="${e.defender.uid}"]`) : $(`${otherSide(e.side)}-hero`);
  const ready = loaded && e.defender && loaded.key === `${e.attacker.uid}>${e.defender.uid}` ? loaded : null;
  loaded = null;
  if (!from || !to) return;
  skipping = false;
  const path = route(from, to);
  const el = document.createElement('div');
  el.className = `strike-line ${e.side === 'ai' ? 'rival' : ''}`; // Las tuyas, amarillas; las del rival, rojas.
  el.innerHTML = arrowSvg();
  $('fx').append(el);
  if (calm()) {
    paintArrow(el, path, 0, 1);
    await pause(420);
    return el.remove();
  }
  const far = Math.hypot(path.b.x - path.a.x, path.b.y - path.a.y) || 1;
  const push = (k) => ({ translate: `${((path.b.x - path.a.x) / far * k).toFixed(1)}px ${((path.b.y - path.a.y) / far * k).toFixed(1)}px` });
  const tile = from.querySelector('.tile');
  // Toma impulso…
  if (ready) paintArrow(el, path, 0, 1);
  await Promise.all([
    anim(tile, [push(0), push(-9)], 170, { easing:'ease-out' }),
    ready ? null : tween(el, 260, (p) => paintArrow(el, path, 0, Math.max(.08, p)), (p) => 1 - (1 - p) ** 2.4),
  ]);
  // …y embiste: la cola alcanza a la punta.
  await Promise.all([
    anim(tile, [push(-9), push(20)], 150, { easing:'cubic-bezier(.6,0,.9,.5)' }),
    tween(el, 150, (p) => paintArrow(el, path, p * .8, 1), (p) => p * p),
  ]);
  el.remove();
  await Promise.all([
    anim(tile, [push(20), push(0)], 210, { fill:'none' }),
    anim(to, [push(0), push(11), push(-4), push(0)], 230, { fill:'none' }),
  ]);
  tile?.getAnimations().forEach(a => a.effect.getTiming().fill === 'both' && a.cancel());
}
