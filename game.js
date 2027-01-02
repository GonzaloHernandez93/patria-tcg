'use strict';

// Interfaz: pantallas, partida, animaciones y eventos. Las reglas están en engine.js.
const $ = (id) => document.getElementById(id);
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const TYPE_NAMES = { personaje:'Personaje', provincia:'Provincia', evento:'Evento' };
const TYPE_TABS = { todas:'Todas', personaje:'Personajes', provincia:'Provincias', evento:'Eventos' };

let screen = 'home';
let toastTimer = null;
let shownLeader = null;    // Protagonista en pantalla: se elige en el inicio y en Mazos.
let rivalChoice = '';      // Vacío: rival al azar.
let filter = { type:'todas', trait:'', owned:false, text:'' };
let draft = null;          // Mazo en edición; se guarda solo cuando es válido.
let revealed = [];         // Cartas del último sobre abierto.
// Lo que se está eligiendo en la partida.
let picked = [];           // Cartas de la mano marcadas, en orden.
let baseUid = null;        // Personaje propio del campo que se suma a la unión.
let cupParty = false;      // Recién se ganó la copa: papel picado una sola vez.
let aimed = null;          // Rival señalado: se muestra el cruce antes de atacar.
let chosen = null;         // Personaje propio elegido para atacar o cambiar de posición.
let aiming = null;         // 'power' o 'event': falta tocar a un objetivo.
let busy = false;          // Juega la IA o se está mostrando una escena.
let usingKeyboard = false;
let tearing = false; // Hay un sobre abriéndose.

function showToast(message) {
  $('toast').textContent = message;
  // Un <dialog> modal tapa todo lo demás: el aviso se muda adentro mientras esté abierto.
  ($('modal').open ? $('modal') : document.body).append($('toast'));
  $('toast').classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').classList.remove('show'), 2600);
}

// ───────────── Cartas ─────────────

const TRAIT_ICONS = {
  sable: '<path d="M14.500 1C12.500 6.500 9 10 5 11.600L3.900 10.500C8 8.500 11.500 5.500 14.500 1ZM2.500 9.500L6.500 13.500 5.500 14.500 4.200 13.300 2.300 15.200.8 13.700 2.700 11.800 1.500 10.500Z"/>',
  lanza: '<path d="M15 1L13.700 6.300 11.900 4.900 2.300 14.900 1.100 13.700 11 4 9.700 2.300Z"/>',
  pluma: '<path d="M15 1C8 1.500 3.500 5 3.300 10.500L1 14.300 2.200 15 4.400 11.500C10 12 14 8 15 1ZM11.500 4L5 10.300C5.500 7.300 8 5 11.500 4Z"/>',
};
const traitBadge = (trait) => `<i class="trait t-${trait}" title="${TRAITS[trait].name}"><svg viewBox="0 0 16 16" aria-hidden="true">${TRAIT_ICONS[trait]}</svg><span class="sr-only">${TRAITS[trait].name}</span></i>`;
const RARITY_NAMES = { 'COMÚN':'Común', 'RARA':'Rara', 'ÉPICA':'Épica', 'LEGENDARIA':'Legendaria' };
const statPair = (attack, defense) => `<span class="pair"><i class="atk"><small>ATQ</small>${attack}</i><i class="def"><small>DEF</small>${defense}</i></span>`;

const SKILL_WHEN = { enter:'Al entrar', fall:'Al caer', win:'Al vencer', guard:'Al defender', charge:'Al atacar' };
const skillTag = (id) => cardOf(id).skill ? `<i class="skill-tag">${SKILL_WHEN[cardOf(id).skill.on]}</i>` : '';

function cardFace(id) {
  const c = cardOf(id);
  return `<span class="card-top">${c.trait ? traitBadge(c.trait) : '<i class="trait t-evento"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0L10 5.500 16 5.700 11.200 9.200 13 15 8 11.500 3 15 4.800 9.200 0 5.700 6 5.500Z"/></svg></i>'}<strong><span class="long">${c.name}</span><span class="short" style="--n:${Math.max(8, shortName(c.name).length)}">${shortName(c.name)}</span></strong></span>
    <span class="card-art">${artFor(id)}${pips(id)}${skillTag(id)}</span>
    ${c.type === 'personaje' ? statPair(c.attack, c.defense) : `<span class="card-text">${c.ability}</span>`}`;
}
/** Marca dorada: solo para las cartas propias. */
const gilded = (id) => profile.gold.includes(id) ? 'gilded' : '';
const cardClass = (id) => `card ${cardOf(id).type} r-${cardOf(id).rarity[0]} k-${cardOf(id).type === 'personaje' ? cardOf(id).trait : cardOf(id).type}`;
/** La rareza se cuenta en rombos, como las pintas de un naipe. */
const pips = (id) => `<i class="pips" title="${RARITY_NAMES[cardOf(id).rarity]}">${'<b></b>'.repeat(Object.keys(RARITY_NAMES).indexOf(cardOf(id).rarity) + 1)}</i>`;

/** Uniones históricas en las que participa una carta. */
const unionsWith = (id) => Object.entries(HISTORIC_UNIONS).flatMap(([result, pairs]) => pairs.filter(pair => pair.includes(id)).map(pair => ({ result, other: pair.find(x => x !== id) })));

/** Retrato de época con su crédito, si hay uno de uso libre. */
const historicPortrait = (id) => {
  const r = PORTRAITS[id];
  return r ? `<figure class="historic"><img src="assets/retratos/${id}.jpg" alt="Retrato histórico de ${cardOf(id).name}" width="240" height="300"><figcaption><b>Retrato histórico</b>${r.author}${r.date ? `, ${r.date}` : ''}. ${r.license}, <a href="${r.source}" target="_blank" rel="noopener">Wikimedia Commons</a></figcaption></figure>` : '';
};
function showDetail(id, unit) {
  const c = cardOf(id);
  const s = unit && unitStats(unit);
  const unions = unionsWith(id);
  openModal(`<div class="detail"><div class="${cardClass(id)} ${unit || state?.duel ? '' : gilded(id)}">${cardFace(id)}</div><div>
    <h2 class="modal-title" id="modal-title">${c.name}</h2>
    <p class="detail-kind">${[c.role || TYPE_NAMES[c.type], c.years, RARITY_NAMES[c.rarity]].filter(Boolean).join(' · ')}</p>
    ${c.trait && c.type === 'personaje' ? `<p>${traitBadge(c.trait)} ${TRAITS[c.trait].name}: vence a ${TRAITS[TRAITS[c.trait].beats].name}.</p>${c.ability ? `<p>${c.skill ? `<b>${c.skill.name}.</b> ${c.ability}` : `<b>${c.ability}</b>`}</p>` : ''}` : c.ability ? `<p>${c.ability}</p>` : ''}
    ${s ? `<p><b>En el campo ahora:</b> ataque ${s.attack}, defensa ${s.defense}, en posición de ${unit.position === 'attack' ? 'ataque' : 'defensa'}.</p>` : ''}
    <p class="detail-quote">${LEADERS[id]?.bio || c.quote}</p>
    ${unions.length ? `<p><b>Uniones históricas:</b></p><ul class="union-list">${unions.map(u => `<li>con ${cardOf(u.other).name}: <b>${cardOf(u.result).name}</b> (${cardOf(u.result).attack} / ${cardOf(u.result).defense})</li>`).join('')}</ul>` : ''}${historicPortrait(id)}</div></div>`);
}

function showLeader(side) {
  const p = getSide(side);
  const { power } = leaderOf(side);
  const l = LEADERS[p.leader];
  openModal(`<div class="detail"><div class="portrait">${artFor(p.portrait)}</div><div>
    <h2 class="modal-title" id="modal-title">${p.name}</h2>
    ${p.portrait !== p.leader ? '' : `<p class="detail-kind">${l.title} · ${l.years}</p><p>${l.bio}</p>`}
    <p class="power-box"><b>${power.name}</b> <span>${p.powerUsed ? 'Ya se usó.' : 'Una vez por partida.'}</span><br>${power.text}</p>
    <p>${side === 'ai' ? 'Le quedan' : 'Te quedan'} ${p.deck.length} cartas en el mazo.</p>${p.trap ? `<p><b>Emboscada preparada.</b> ${side === 'player' ? `${cardOf(p.trap).name}: ${cardOf(p.trap).ability.replace('Emboscada: ', '')}` : 'Salta con tu primer ataque.'}</p>` : ''}${historicPortrait(p.portrait)}</div></div>`);
}

// ───────────── Ventanas ─────────────

function openModal(content, { closable = true } = {}) {
  $('modal-content').innerHTML = content;
  $('modal').dataset.closable = closable;
  $('modal-close').classList.toggle('hidden', !closable);
  if (!$('modal').open) $('modal').showModal();
  $('modal').scrollTop = 0;
}
const closeModal = () => { if ($('modal').open) $('modal').close(); };

function confirmModal(title, text, action, label) {
  openModal(`<h2 class="modal-title" id="modal-title">${title}</h2><p>${text}</p><div class="result-actions"><button class="main-button" ${action}>${label}</button><button class="quiet-button" data-action="close-modal">Cancelar</button></div>`);
}

function showRules() {
  const rules = [
    ['Objetivo', `Reducí la resistencia del rival a 0. Se empieza con ${MAX_HEALTH}; en la campaña el rival puede tener otra cantidad.`],
    ['Tu turno', 'Tu mano se completa hasta 5 cartas. Hacés una sola jugada: una carta o una unión. Después atacás con tus personajes, incluso con el recién puesto.'],
    ['Ataque y defensa', 'Cada personaje está en ataque (parado) o en defensa (acostado). Podés cambiar su posición una vez por turno, si todavía no atacó. Solo se ataca desde la posición de ataque.'],
    ['Combate contra ataque', 'Se comparan los dos ataques. Cae el menor y su dueño pierde la diferencia. Si empatan, caen los dos.'],
    ['Combate contra defensa', 'Se compara tu ataque con su defensa. Si la superás, cae sin que el rival pierda resistencia. Si no alcanza, la diferencia la perdés vos.'],
    ['Ataque directo', 'Si el rival no tiene personajes, tu ataque completo va contra su resistencia.'],
    ['Rasgos', `Sable vence a Lanza, Lanza vence a Pluma y Pluma vence a Sable. Quien tiene la ventaja suma ${TRAIT_BONUS} en ese combate. Al elegir a tu atacante, los sellos sobre cada rival muestran quién manda.`],
    ['Antes de atacar', 'Elegí a tu atacante y señalá a un rival: el panel muestra el cruce completo y cómo termina. Con el mouse alcanza con pasar por encima; con el dedo, el primer toque lo muestra y el segundo ataca. Una carta tapada no se adelanta.'],
    ['Uniones', `Marcá 2 o 3 cartas para unirlas, o sumá cartas a un personaje de tu campo. Dos personajes forman una tropa según sus rasgos; con un tercero, una mejor. Una tropa de tres cartas más otro personaje del mismo rasgo llega al tercer nivel. Si no combinan, queda solo el último personaje.`],
    ['Uniones históricas y regionales', 'Hay uniones históricas entre personas determinadas. Un personaje con una provincia forma la milicia de esa región. Muchas tropas tienen un efecto al aparecer. «Ver uniones» te muestra todas las que podés hacer.'],
    ['Efectos propios', 'Algunos personajes tienen un efecto ligado a su historia: la cinta de la carta dice cuándo salta. Los de «Al entrar» solo funcionan si jugás la carta sola, sin unirla ni sumarle refuerzos, y la dejan descubierta. Una unión pierde los efectos de sus partes.'],
    ['Emboscadas', 'Se preparan tapadas y no gastan la jugada. Saltan solas con el primer ataque del rival. Podés tener una preparada por vez. El baqueano desarma la del rival.'],
    ['Refuerzos', 'Son eventos que se le dan a un personaje de la mano o del campo, y duran mientras siga en juego.'],
    ['Terrenos', `Las provincias favorecen a un rasgo: ${TERRAIN_BONUS} más de ataque y defensa para todos los personajes de ese rasgo, tuyos y rivales. Hay uno solo en juego.`],
    ['Boca abajo', 'Los personajes entran ocultos para el otro jugador y se descubren al combatir. Las uniones entran descubiertas.'],
    ['Tu protagonista', 'Cada uno tiene un poder que se usa una vez por partida y no gasta la jugada del turno.'],
    ['Quién empieza', 'Empezás vos, pero no podés atacar en tu primer turno.'],
    ['Agotamiento', `Si el mazo no alcanza para completar la mano, perdés ${FATIGUE} de resistencia, y ${FATIGUE} más cada turno siguiente. Unir muchas cartas gasta el mazo más rápido.`],
    ['Mazos y sobres', `Cada protagonista tiene su mazo de ${DECK_SIZE} cartas, con hasta ${MAX_COPIES} copias de cada una. Una victoria da 1 sobre; con calificación S, 2; la primera vez que ganás una batalla de campaña, 1 más. Cada dos derrotas recibís 1.`],
    ['Campaña', 'Tiene dos bifurcaciones: con terminar un camino alcanza para seguir, y el otro queda abierto. Antes de cada batalla elegís cómo encararla; cada opción trae una ventaja y un riesgo. «Así fue» señala lo que se hizo de verdad; cuando las fuentes no coinciden o es una tradición, la etiqueta lo dice. Las otras opciones son una licencia del juego. Cada batalla ganada se puede jugar después del otro lado, con un mazo prestado.'],
    ['Mazos sugeridos', 'En «Mazos», el juego puede armarte uno según cómo te guste jugar: al ataque, a la defensiva, con grandes uniones o con efectos propios. Usa solo cartas que tenés y no cambia nada hasta que lo guardás.'],
    ['Desafío del día', `Un duelo con personaje, mazo, terreno y regla especial, que cambia cada día. Se puede intentar las veces que quieras; la primera victoria del día suma ${DAILY_PACKS} sobres.`],
    ['Pruebas de la semana', `Tres duelos con una regla en contra, que cambian cada lunes. En la primera te prestan el mazo; en las otras dos usás tu protagonista y el tuyo. Cada una se puede intentar las veces que quieras y da ${WEEKLY_PACKS} sobre más la primera vez. Si ganás las tres, te llevás una carta dorada.`],
    ['Logros', `Hay ${MEDALS.length} metas, y cada una da un sobre. Las encontrás en el inicio.`],
    ['Dos jugadores', 'Un duelo entre dos personas en el mismo dispositivo. Al terminar cada turno la mesa se tapa, y al destaparla se lee lo que hizo el rival. No da sobres ni logros. La revancha la empieza quien perdió.'],
    ['Dificultad', `${Object.entries(AI_LEVELS).map(([id, name]) => `<b>${name}:</b> ${LEVEL_NOTES[id]}`).join(' ')} Con ${STREAK_WINS} victorias seguidas, el juego te propone subir.`],
    ['Estilos de los rivales', `Cada rival juega a su manera, y antes de empezar se ve cuál le toca. ${Object.values(STYLES).map(s => `<b>${s.name}:</b> ${s.text} ${s.tip}`).join(' ')}`],
    ['Torneo', `Ocho protagonistas y eliminación directa: cuartos de final, semifinal y final. Cada duelo se juega con toda la resistencia y los rivales se ponen más difíciles en cada ronda. Los otros duelos los juega la IA, y ahí mismo ves quién pasa. Entre rondas podés cambiar tu mazo. Cada victoria da 1 sobre, y ganar el torneo, ${CUP_PACKS} más. Si perdés, te rendís o empezás otra partida en el medio de un duelo, quedás afuera.`],
    ['La marcha', `Duelos seguidos con el mismo personaje. Entre uno y otro recuperás ${MARCH_REST} de resistencia, y cada rival tiene más que el anterior. Cada victoria da 1 sobre. Podés dejarla entre un duelo y otro y seguirla después.`],
    ['Controles', 'Clic derecho, tecla I o mantener apretado muestra una carta en grande. P usa el poder, E termina el turno, Escape cancela y cualquier toque saltea una escena.'],
    ['Historia y juego', 'Los mazos mezclan a personas de distintas épocas y con ideas opuestas. Es una licencia del juego: las reseñas cuentan la historia real.'],
  ];
  openModal(`<h2 class="modal-title" id="modal-title">Reglas</h2><div class="rules-grid">${rules.map(([t, p]) => `<article class="rule-item"><strong>${t}</strong><p>${p}</p></article>`).join('')}</div>`);
}

function showLog() {
  openModal(`<h2 class="modal-title" id="modal-title">Registro de la partida</h2><p>Lo más reciente primero.</p><ol class="log-list">${state.log.map(line => `<li class="${line.startsWith('—') ? 'log-turn' : ''}">${line}</li>`).join('')}</ol>`);
}

const progressLine = (who) => { const total = COLLECTIBLE.length * MAX_COPIES, have = COLLECTIBLE.reduce((sum, id) => sum + (who.owned[id] || 0), 0); return `Campaña: ${who.done.length} de ${CAMPAIGN.length}. Colección: ${have} de ${total}.`; };
function showProgress() {
  const played = LEADER_IDS.filter(id => profile.stats[id].won + profile.stats[id].lost);
  const all = [...played.map(id => profile.stats[id]), profile.before].reduce((sum, s) => ({ won: sum.won + s.won, lost: sum.lost + s.lost }), { won:0, lost:0 });
  openModal(`<h2 class="modal-title" id="modal-title">Tu progreso</h2>
    <p>${plural(all.won, 'victoria', 'victorias')} y ${plural(all.lost, 'derrota', 'derrotas')}. ${progressLine(profile)}</p>
    ${played.length ? `<ul class="records">${played.map(id => `<li><span class="mini">${artFor(id)}</span><b>${LEADERS[id].name}</b><span>${profile.stats[id].won} ganadas, ${profile.stats[id].lost} perdidas</span></li>`).join('')}</ul>` : ''}
    <h3 class="progress-head">Llevarlo a otro dispositivo</h3>
    <p>Se guarda solo en este navegador. Mandate el archivo o el código, y abrilo en el otro. Incluye la partida en curso.</p>
    <div class="result-actions"><button class="main-button" data-action="send-progress">${canShareFile() ? 'Compartir archivo' : 'Guardar archivo'}</button><button class="quiet-button" data-action="copy-progress">Copiar código</button></div>
    <label for="export-code">Tu código</label><textarea id="export-code" readonly rows="2"></textarea>
    <h3 class="progress-head">Traerlo de otro dispositivo</h3>
    <div class="result-actions"><button class="quiet-button" data-action="pick-progress">Abrir archivo</button></div><input id="import-file" type="file" accept=".txt,text/plain" hidden>
    <label for="import-code">O pegá el código</label><textarea id="import-code" rows="2" spellcheck="false" autocomplete="off"></textarea>
    <div class="result-actions"><button class="quiet-button" data-action="import-progress">Recuperar progreso</button><button class="quiet-button danger" data-action="reset-progress">Borrar todo</button></div>`);
  exportProgress().then(code => { if ($('export-code')) $('export-code').value = code; });
}

async function copyProgress() {
  $('export-code').select();
  try { await navigator.clipboard.writeText($('export-code').value); showToast('Código copiado.'); }
  catch { showToast('El código quedó seleccionado: copialo con Ctrl+C o el menú del teléfono.'); }
}

const progressFile = (text) => new File([text], `patriada-progreso-${dayKey()}.txt`, { type:'text/plain' });
const canShareFile = () => { try { return matchMedia('(pointer: coarse)').matches && navigator.canShare({ files: [progressFile('')] }); } catch { return false; } };
async function sendProgress() {
  const file = progressFile($('export-code').value);
  if (canShareFile()) {
    try { return await navigator.share({ files: [file], title:'Progreso de Patriada' }); }
    catch (error) { if (error.name === 'AbortError') return; } // Si no se pudo compartir, se descarga.
  }
  const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(file), download: file.name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  showToast('Archivo guardado en tus descargas.');
}

/** Muestra lo que trae el código y pide permiso antes de reemplazar lo que hay. */
let incoming = null;
async function offerProgress(code) {
  incoming = await readProgress(code);
  if (!incoming) return showToast('Ese código no es válido. Revisá que esté completo.');
  confirmModal('¿Reemplazar tu progreso?', `<b>El que traés:</b> ${progressLine(incoming.profile)}<br><b>El de este dispositivo, que se pierde:</b> ${progressLine(profile)}`, 'data-action="import-yes"', 'Reemplazar');
}

const renderSoundButton = () => { $('sound-button').textContent = profile.sound ? 'Sonido' : 'Sin sonido'; };
function showSound() {
  const slider = (key, label) => `<label class="slider" for="${key}-volume"><span>${label}</span><input id="${key}-volume" type="range" min="0" max="100" step="5" value="${profile[key]}" data-volume="${key}" ${profile.sound ? '' : 'disabled'}><output>${profile[key]}</output></label>`;
  openModal(`<h2 class="modal-title" id="modal-title">Sonido</h2>${slider('music', 'Música')}${slider('effects', 'Efectos')}
    <p>Suena una zamba en el inicio, una marcha en la campaña y una chacarera en los duelos. Cuando a alguien le queda poca resistencia, empieza el malambo.</p>
    <div class="result-actions"><button class="quiet-button" data-action="mute">${profile.sound ? 'Silenciar todo' : 'Activar sonido'}</button></div>`);
}

// ───────────── Pantallas ─────────────

const deckChanged = () => screen === 'collection' && [...draft].sort().join() !== [...profile.decks[profile.leader]].sort().join();

/** Ejecuta `next`, avisando antes si hay cambios del mazo sin guardar. */
let afterDiscard = null;
function leaveDeck(next) {
  if (!deckChanged()) return next();
  afterDiscard = next;
  const valid = draft.length === DECK_SIZE;
  openModal(`<h2 class="modal-title" id="modal-title">Tu mazo tiene cambios sin guardar</h2><p>${valid ? 'Podés guardarlos antes de salir.' : `Tiene ${draft.length} cartas y necesita ${DECK_SIZE} para guardarse.`}</p>
    <div class="result-actions">${valid ? '<button class="main-button" data-action="deck-save-leave">Guardar y salir</button>' : '<button class="main-button" data-action="close-modal">Seguir editando</button>'}<button class="quiet-button" data-action="deck-discard">Descartar cambios</button></div>`);
}

function go(next) {
  abortScenes();
  closeModal();
  screen = next;
  document.body.dataset.screen = next;
  document.body.classList.remove('covered');
  document.querySelectorAll('.screen').forEach(el => el.classList.toggle('hidden', el.id !== `screen-${next}`));
  document.querySelectorAll('.topbar-nav [data-screen]').forEach(el => {
    if (el.dataset.screen === next) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current');
  });
  if (next !== 'game') state = null; // La partida queda guardada; también detiene el turno de la IA.
  if (next === 'packs') revealed = [];
  if (next === 'trivia') triviaView = null;
  if (next === 'home') announceMedals();
  if (next === 'collection') draft = [...profile.decks[profile.leader]];
  renderScreen();
  syncMusic();
  scrollTo(0, 0);
  if (next === 'home') takeUpdate();
}

function renderScreen() {
  const packs = packsAvailable();
  $('nav-packs').textContent = packs || '';
  renderSoundButton();
  ({ home:renderHome, campaign:renderCampaign, collection:renderCollection, album:renderAlbum, medals:renderMedals, cup:renderCup, weekly:renderWeekly, trivia:renderTrivia, packs:renderPacks, game:render })[screen]();
  centerRoster();
}

/** Para los cuadros muy anchos: repite el paisaje espejado a cada lado, así no se ve dónde termina. */
const widen = (art) => art.replace(/<image[^>]*paisajes[^>]*?(\/>|><\/image>)/, (land) => `<g transform="translate(240 0) scale(-1 1)">${land}</g><g transform="translate(1680 0) scale(-1 1)">${land}</g>${land}`);

function renderHome() {
  const saved = loadMatch();
  const mission = saved && findMission(saved.missionId);
  const l = LEADERS[profile.leader];
  const s = profile.stats[l.id];
  if (rivalChoice === l.id) rivalChoice = '';
  $('screen-home').innerHTML = `
    <div class="hero">
      <div class="hero-portrait" data-fresh="${shownLeader !== l.id}">${artFor(l.id)}</div>
      <div class="hero-copy">
        ${saved ? `<button class="resume" data-action="resume"><span><strong>Continuar partida</strong><small>${mission ? `${mission.title}${saved.other ? ', del otro lado' : ''}` : saved.daily ? 'Desafío del día' : saved.weekly ? `Prueba de la semana, «${WEEKLY_RULES[saved.weekly.rule].name}»` : saved.cup ? `Torneo, ${CUP_ROUNDS[saved.cup.round].toLowerCase()}` : saved.duel ? 'Dos jugadores' : AI_LEVELS[saved.level]}: ${saved.player.name} (${saved.player.health}) contra ${saved.ai.name} (${saved.ai.health}), turno ${saved.player.turnCount}</small></span><b>→</b></button>` : ''}
        <div class="hero-name"><p class="hero-title">${l.title}</p><h1>${l.name}</h1><p class="hero-years">${l.years} · ${l.place}</p></div>
        <p class="hero-bio">${l.bio}</p>
        <p class="power-box"><b>${l.power.name}</b> <span>Poder, una vez por partida.</span><br>${l.power.text} <button class="text-button" data-action="preview-power">Ver el ataque</button></p>
        <div class="setup">
          <div><span class="field-label" id="level-label">Dificultad</span><div class="tabs" role="group" aria-labelledby="level-label">${Object.entries(AI_LEVELS).map(([id, name]) => `<button data-action="level" data-id="${id}" aria-pressed="${profile.level === id}">${name}</button>`).join('')}</div></div>
          <div><label class="field-label" for="rival">Rival</label><select id="rival"><option value="">Al azar</option>${LEADER_IDS.filter(id => id !== l.id).map(id => `<option value="${id}" ${rivalChoice === id ? 'selected' : ''}>${LEADERS[id].name}</option>`).join('')}</select></div>
          <div class="setup-notes"><p>${LEVEL_NOTES[profile.level]}</p><p id="rival-style" ${rivalChoice ? '' : 'hidden'}>${styleNote(rivalChoice)}</p></div>
        </div>
        <div class="actions">${newcomer() && !saved ? '<button class="main-button big" data-action="tutorial">Aprender a jugar</button><button class="quiet-button" data-action="start">Jugar sin tutorial</button>' : '<button class="main-button big" data-action="start">Jugar</button><button class="quiet-button" data-action="go" data-screen="collection">Editar su mazo</button>'}${s.won + s.lost ? `<span class="record">${plural(s.won, 'victoria', 'victorias')}, ${plural(s.lost, 'derrota', 'derrotas')}</span>` : ''}</div>
      </div>
    </div>
    <section class="roster-band" aria-labelledby="roster-title"><h2 id="roster-title">Elegí a tu personaje</h2>${roster()}</section>
    <section class="home-links" aria-label="Modos y colección">
      <button class="home-link campaign-link" data-action="go" data-screen="campaign"><span class="mini">${artFor('cruce')}</span><span><strong>Campaña</strong><small>${profile.done.length} de ${CAMPAIGN.length} batallas ganadas, de 1811 a 1862${profile.other.length ? `. Del otro lado, ${profile.other.length}` : nextOther() ? '. Se abrió «Del otro lado»' : ''}</small></span></button>
      <button class="home-link weekly-link" data-action="go" data-screen="weekly"><span class="mini">${widen(artFor('baterias'))}</span><span><strong>Pruebas de la semana</strong><small>${weeklySummary()}</small></span></button>
      <button class="home-link daily-link" data-action="daily"><span class="mini">${artFor(dailyChallenge().hero)}</span><span><strong>Desafío del día</strong><small>${DAILY_RULES[dailyChallenge().rule].name}. ${dailyDone() ? 'Ganado: mañana hay otro' : !collectionDone() ? `Ganalo y sumá ${DAILY_PACKS} sobres` : 'Todavía sin ganar'}</small></span></button>
      <button class="home-link march-link" data-action="march"><span class="mini">${artFor('montonera')}</span><span><strong>La marcha</strong><small>${profile.march ? `En pausa: ${LEADERS[profile.march.leader].name}, rival ${profile.march.step}, con ${profile.march.health} de resistencia.` : `Duelos seguidos con ${l.name}, sin recuperar toda la resistencia.`} ${profile.best ? `Récord: ${plural(profile.best, 'rival', 'rivales')}` : 'Todavía sin récord'}</small></span></button>
      <button class="home-link" data-action="go" data-screen="cup"><span class="mini">${artFor('copa')}</span><span><strong>Torneo</strong><small>${cupSummary()}</small></span></button>
      <button class="home-link" data-action="duel"><span class="mini">${artFor('yatasto')}</span><span><strong>Dos jugadores</strong><small>Un duelo en este dispositivo, pasándoselo en cada turno</small></span></button>
      <button class="home-link trivia-link" data-action="go" data-screen="trivia"><span class="mini">${artFor('escuelas')}</span><span><strong>Trivia del día</strong><small>${triviaSummary()}</small></span></button>
      <div class="home-shelf"><button class="shelf-link" data-action="go" data-screen="album"><span class="mini">${artFor('soldadas')}</span><span><strong>Álbum de uniones</strong><small>${profile.unions.length} de ${UNION_IDS.length} descubiertas</small></span></button>
      <button class="shelf-link" data-action="go" data-screen="medals"><span class="mini">${artFor('constitucion')}</span><span><strong>Logros</strong><small>${profile.medals.length} de ${MEDALS.length} conseguidos</small></span></button>
      <button class="shelf-link" data-action="tutorial"><span class="mini">${artFor('cartademayo')}</span><span><strong>Aprender a jugar</strong><small>${profile.learned ? 'Repetir el tutorial' : 'Tres lecciones cortas'}</small></span></button>
      <button class="shelf-link" data-action="progress"><span class="mini">${artFor('bandera')}</span><span><strong>Tu progreso</strong><small>Victorias, respaldo y otro dispositivo</small></span></button>${installLink()}</div>
      <p class="game-version">Versión ${GAME_VERSION}</p>
    </section>`;
  shownLeader = l.id;
}

const roster = () => `<div class="roster" role="group" aria-label="Protagonista">${LEADER_IDS.map(id => `<button data-action="leader" data-id="${id}" aria-pressed="${id === profile.leader}"><span class="face">${artFor(id)}</span><b>${shortName(LEADERS[id].name)}</b></button>`).join('')}</div>`;

let otherView = false; // Qué vuelta de la campaña se está mirando.
const sideTabs = () => !profile.done.length ? '' : `<div class="tabs side-tabs" role="group" aria-label="Vuelta de la campaña"><button data-action="side" data-id="0" aria-pressed="${!otherView}">La campaña</button><button data-action="side" data-id="1" aria-pressed="${otherView}">Del otro lado${nextOther() && !otherView ? '<i class="new-dot" title="Hay batallas para jugar"></i>' : ''}</button></div>`;
/** La segunda vuelta: las mismas batallas, jugadas con quien antes era el rival. */
function renderOther() {
  $('screen-campaign').innerHTML = `${sideTabs()}<div class="page-head"><div><h1>Del otro lado</h1><p>Toda batalla tuvo otra mitad. Jugás con quien era tu rival y con su mazo; enfrente tenés a quien llevaste en la campaña, que ya tomó la decisión que tomó en la historia. Se abre cada batalla que ganás. ${missingGold().length || !collectionDone() ? 'Cada cinco victorias, una carta dorada.' : ''}</p></div><p class="tally"><b>${profile.other.length}</b> de ${CAMPAIGN.length}</p></div>
    <ol class="missions">${CAMPAIGN.map(otherCard).join('')}</ol>`;
}
function otherCard(m, i) {
  const open = profile.done.includes(m.id);
  const done = profile.other.includes(m.id);
  const side = OTHER_SIDE[m.id];
  const choice = CHOICES[m.id][realChoice(m)];
  return `<li class="mission ${done ? 'done' : open ? 'next' : 'locked'}"><b class="milestone" aria-hidden="true">${done ? '<svg viewBox="0 0 16 16"><path d="M2 8.500L6 12.500 14 3.500"/></svg>' : i + 1}</b><span class="versus" aria-hidden="true"><span class="ground">${widen(artFor(m.terrain))}</span><span class="bust">${artFor(m.rival)}</span><span class="bust foe">${artFor(m.hero)}</span></span><div>
        <h2>${m.title}</h2><p class="mission-date">${m.date}. Jugás con ${rivalName(m)}</p>${open ? `<p>${side.intro}</p>
        ${done ? `<p class="outcome"><b>Qué fue de ${shortName(rivalName(m))}:</b> ${side.fate}</p>` : ''}
        <p class="mission-meta">${LEADERS[m.hero].name} eligió «${choice.name}». Resistencia rival: ${side.health + (choice.hp || 0)}. ${AI_LEVELS[side.level]}. ${m.allies ? `Empieza con ${alliesNames(m)} en el campo.` : ''} ${setupText(m.id)}</p>` : ''}</div>
        ${open ? `<div class="mission-actions"><button class="${done ? 'quiet-button' : 'main-button'}" data-action="mission" data-id="otro:${m.id}">${done ? 'Repetir' : 'Combatir'} <span class="sr-only">${m.title}, del otro lado</span></button>${otherHelpButton(m)}</div>` : `<span class="lock">Ganá ${m.title} en la campaña</span>`}</li>`;
}
const otherHelpButton = (m) => otherHelp(m.id) ? `<button class="quiet-button" data-action="mission" data-id="otro:${m.id}:facil">Con un rival más débil</button>` : '';
function renderCampaign() {
  if (otherView && profile.done.length) return renderOther();
  $('screen-campaign').innerHTML = `${sideTabs()}<div class="page-head"><div><h1>Campaña</h1><p>Quince combates, de 1811 a 1862, con dos bifurcaciones y una decisión antes de cada batalla. Jugás con quien estuvo al mando y con el mazo que le armaste.</p></div><p class="tally"><b>${profile.done.length}</b> de ${CAMPAIGN.length}</p></div>
    ${CAMPAIGN_MAP.map(step => step.paths
      ? `<section class="fork"><header><h2>${step.title}</h2><p>${step.text}</p></header><div class="fork-paths">${step.paths.map(p => `<div class="fork-path"><h3>${p.name}<small>${p.missions.filter(id => profile.done.includes(id)).length} de ${p.missions.length}</small></h3>${missionList(p.missions)}</div>`).join('')}</div></section>`
      : missionList(step.missions)).join('')}`;
}
/** En pantallas donde los protagonistas van en una tira, deja a la vista al elegido. */
function centerRoster() {
  const strip = $(`screen-${screen}`).querySelector('.roster');
  const chosen = strip?.querySelector('[aria-pressed=true]');
  if (chosen) strip.scrollLeft = chosen.offsetLeft - strip.offsetLeft - (strip.clientWidth - chosen.offsetWidth) / 2;
}
const missionList = (ids) => `<ol class="missions">${ids.map(id => missionCard(findMission(id))).join('')}</ol>`;
function missionCard(m) {
  const done = profile.done.includes(m.id);
  const open = missionUnlocked(m.id);
  const won = CHOICES[m.id].filter((_, n) => choiceWon(m.id, n));
  return `<li class="mission ${done ? 'done' : open ? 'next' : 'locked'}"><b class="milestone" aria-hidden="true">${done ? '<svg viewBox="0 0 16 16"><path d="M2 8.500L6 12.500 14 3.500"/></svg>' : CAMPAIGN.indexOf(m) + 1}</b><span class="versus" aria-hidden="true"><span class="ground">${widen(artFor(m.terrain))}</span><span class="bust">${artFor(m.hero)}</span><span class="bust foe">${artFor(m.rival)}</span></span><div>
        <h2>${m.title}</h2><p class="mission-date">${m.date}</p><p>${m.intro}</p>
        ${done ? `<p class="outcome"><b>Lo que pasó:</b> ${m.outcome}</p>` : ''}
        ${won.length ? `<p class="mission-won"><b>Ganaste con:</b> ${won.map(c => c.name).join(' y ')}.</p>` : ''}
        <p class="mission-meta">Jugás con ${LEADERS[m.hero].name} contra ${rivalName(m)}. Resistencia rival: ${m.health}. ${AI_LEVELS[m.level]}. Terreno inicial: ${cardOf(m.terrain).name}. ${alliesText(m)}</p><p class="mission-style">${styleNote(m.rival)}</p></div>
        ${open ? `<div class="mission-actions"><button class="${done ? 'quiet-button' : 'main-button'}" data-action="mission" data-id="${m.id}">${done ? 'Repetir' : 'Combatir'} <span class="sr-only">${m.title}</span></button>${helpButton(m, 'quiet-button')}</div>` : `<span class="lock">${missionBefore(m.id).length > 1 ? 'Terminá uno de los caminos' : `Ganá ${findMission(missionBefore(m.id)[0]).title}`}</span>`}</li>`;
}
/** Ventajas y riesgos de una decisión, en palabras. */
function choiceEffects(c) {
  const signed = (n) => `${n > 0 ? '+' : '−'}${Math.abs(n)}`;
  const trapText = (id) => cardOf(id).ability.replace('Emboscada: ', '');
  const good = [c.plays && 'Una jugada más en tu primer turno', c.ally && `${c.ally === 'gaucho' ? 'Un Paisano' : cardOf(c.ally).name} (${cardOf(c.ally).attack}/${cardOf(c.ally).defense}) ya está en tu campo`,
    c.trap && `«${cardOf(c.trap).name}» preparada: ${trapText(c.trap)}`, c.hp > 0 && `${signed(c.hp)} de resistencia para vos`, c.foe < 0 && `${signed(c.foe)} de resistencia para el rival`];
  const bad = [c.noPower && 'Empezás sin tu poder', c.hp < 0 && `${signed(c.hp)} de resistencia para vos`, c.foe > 0 && `${signed(c.foe)} de resistencia para el rival`, c.foeTrap && 'El rival tiene una emboscada preparada', c.terrain && `Se pelea en ${cardOf(c.terrain).name}: favorece a ${TRAITS[cardOf(c.terrain).trait].name}`];
  return { good: good.filter(Boolean), bad: bad.filter(Boolean) };
}
/** La decisión que tomó el rival, contada desde el otro lado. */
const foeChoice = (c) => [c.plays && 'Tiene una jugada más en su primer turno', c.ally && `${c.ally === 'gaucho' ? 'Un Paisano' : cardOf(c.ally).name} ya está en su campo`, c.trap && 'Tiene una emboscada preparada', c.foeTrap && `Empezás con «${cardOf(c.foeTrap).name}» preparada`,
  c.hp && `Empieza con ${Math.abs(c.hp)} de resistencia ${c.hp > 0 ? 'de más' : 'de menos'}`, c.foe && `Vos empezás con ${Math.abs(c.foe)} ${c.foe > 0 ? 'de más' : 'de menos'}`, c.noPower && 'No puede usar su poder'].filter(Boolean).join('. ') + '.';
/** Con qué más empieza cada lado en una batalla del otro lado, aparte de la decisión del rival. */
const setupText = (id, eased) => { const s = OTHER_SIDE[id].setup; return !s ? '' : [s.plays && 'Tenés una jugada más en tu primer turno', s.foePlays && !eased && 'El rival tiene una jugada más en su primer turno', s.hp && `Empezás con ${Math.abs(s.hp)} de resistencia ${s.hp > 0 ? 'de más' : 'de menos'}`].filter(Boolean).map(t => t + '.').join(' '); };
/** Antes de una batalla de la campaña, elegir entre dos maneras de encararla. */
function showChoice(mission, eased) {
  openModal(`<div class="choice"><h2 class="modal-title" id="modal-title">${mission.title}: ¿qué hacés?</h2><p>${mission.intro}</p>
    <div class="choice-pair">${CHOICES[mission.id].map((c, n) => {
      const { good, bad } = choiceEffects(c);
      return `<button class="choice-card" data-action="choose" data-id="${mission.id}:${eased ? 'facil' : ''}:${n}"><strong>${c.name}</strong>${c.real || choiceWon(mission.id, n) ? `<span class="choice-marks">${c.real ? `<em>${c.real === true ? 'Así fue' : c.real}</em>` : ''}${choiceWon(mission.id, n) ? '<em class="won">Ya ganaste así</em>' : ''}</span>` : ''}<span>${c.text}</span>
        <span class="choice-effects">${good.map(t => `<i class="gain">${t}</i>`).join('')}${bad.map(t => `<i class="cost">${t}</i>`).join('')}</span></button>`;
    }).join('')}</div>
    <div class="result-actions"><button class="quiet-button" data-action="go" data-screen="campaign">Volver a la campaña</button></div></div>`, { closable:false });
}
const alliesNames = (m) => m.allies.every(id => id === 'gaucho') && m.allies.length === 2 ? 'dos Paisanos' : m.allies.map(id => id === 'gaucho' ? 'un Paisano' : cardOf(id).name).join(' y ');
const alliesText = (m) => m.allies ? `Empezás con ${alliesNames(m)} en el campo.` : '';
const helpButton = (m, kind) => helpOffered(m) ? `<button class="${kind}" data-action="mission" data-id="${m.id}:facil">Probar en Fácil</button>` : '';
/** Cómo juega un rival y, si se pide, qué conviene hacer. */
const styleNote = (id, withTip) => { const s = STYLES[STYLE_OF[id]]; return s ? `<b>${s.name}.</b> ${s.text}${withTip ? ` ${s.tip}` : ''}` : 'Cada rival tiene su manera de jugar.'; };
const fighterName = (id) => (RIVALS[id] || LEADERS[id]).name;
const rivalName = (m) => fighterName(m.rival);

/** Propone un mazo por cada manera de jugar, armado con la colección. */
function showDeckStyles() {
  const l = LEADERS[profile.leader];
  openModal(`<div class="choice"><h2 class="modal-title" id="modal-title">¿Cómo querés jugar?</h2><p>Cada mazo se arma con las cartas que ya tenés, para ${l.name}. Después podés cambiarle lo que quieras. Cuando consigas cartas nuevas, volvé a pedirlo.</p>
    <div class="choice-pair">${Object.entries(DECK_STYLES).map(([id, s]) => {
      const { ids, focus, pairs, stars } = suggestDeck(profile.leader, id, profile.owned);
      const people = ids.filter(isPerson);
      const fresh = [...new Set(ids)].reduce((sum, x) => sum + Math.max(0, countCopies(ids, x) - countCopies(draft, x)), 0);
      const skilled = people.filter(x => cardOf(x).skill).length;
      return `<button class="choice-card deck-choice" data-action="deck-style" data-id="${id}"><strong>${s.name}</strong><span>${s.text}</span>
        <span class="deck-stars" aria-hidden="true">${stars.map(x => `<span class="mini">${artFor(x)}</span>`).join('')}</span>
        <span class="deck-names">${stars.map(x => shortName(cardOf(x).name)).join(', ')}</span>
        <span class="deck-facts"><span>${traitBadge(focus)} ${people.filter(x => cardOf(x).trait === focus).length} de ${TRAITS[focus].name}</span><span>${plural(pairs.length, 'unión histórica', 'uniones históricas')}</span><span>${skilled} con efecto</span></span>
        <span class="deck-tip">${s.tip}</span><b>${fresh ? `Cambia ${plural(fresh, 'carta', 'cartas')}` : 'Es el que tenés ahora'}</b></button>`;
    }).join('')}</div></div>`);
}

function renderCollection() {
  const l = LEADERS[profile.leader];
  const order = { personaje:0, provincia:1, evento:2 };
  const cards = COLLECTIBLE.map(cardOf).sort((a, b) => order[a.type] - order[b.type] || (b.attack || 0) - (a.attack || 0) || a.name.localeCompare(b.name));
  const plain = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const shown = cards.filter(c => (filter.type === 'todas' || c.type === filter.type) && (!filter.trait || c.trait === filter.trait) && (!filter.owned || profile.owned[c.id]) && plain(`${c.name} ${c.ability || ''} ${c.role || ''}`).includes(plain(filter.text.trim())));
  const inDeck = cards.filter(c => draft.includes(c.id));
  const changed = deckChanged();
  const tally = Object.keys(TRAITS).map(t => [t, draft.filter(id => cardOf(id).type === 'personaje' && cardOf(id).trait === t).length]);
  $('screen-collection').innerHTML = `<div class="page-head"><div><h1>Mazo de ${l.name}</h1><p>Poder: <b>${l.power.name}</b>. ${l.power.text} Tocá una carta para sumarla; clic derecho o mantener apretado para verla en grande.</p></div></div>
    ${roster()}
    <div class="filters">
      <div class="tabs" role="group" aria-label="Tipo de carta">${Object.entries(TYPE_TABS).map(([id, name]) => `<button data-action="filter-type" data-id="${id}" aria-pressed="${filter.type === id}">${name}</button>`).join('')}</div>
      <div class="tabs" role="group" aria-label="Rasgo">${Object.entries(TRAITS).map(([id, t]) => `<button data-action="filter-trait" data-id="${id}" aria-pressed="${filter.trait === id}">${traitBadge(id)} ${t.name}</button>`).join('')}</div>
      <button class="quiet-button toggle" data-action="filter-owned" data-id="owned" aria-pressed="${filter.owned}">Solo las que tengo</button>
      <input id="search" type="search" placeholder="Buscar por nombre o efecto" aria-label="Buscar carta" value="${filter.text.replace(/[&"<]/g, ch => `&#${ch.charCodeAt(0)};`)}">
    </div>
    <div class="builder"><div class="card-grid">${shown.map(c => {
      const own = profile.owned[c.id] || 0;
      const used = countCopies(draft, c.id);
      return `<button class="${cardClass(c.id)} ${gilded(c.id)} ${own ? '' : 'missing'}" data-card="${c.id}" data-action="deck-add" data-id="${c.id}">${cardFace(c.id)}<span class="copies">${own ? `Usás ${used} de ${own}` : 'No la tenés'}</span></button>`;
    }).join('') || '<p class="no-cards">Ninguna carta coincide con esos filtros.</p>'}</div>
    <aside class="deck-panel"><h2>Mazo <b class="${draft.length === DECK_SIZE ? 'ok' : 'bad'}">${draft.length} / ${DECK_SIZE}</b></h2>
      <p class="tally-row">${tally.map(([t, n]) => `<span>${traitBadge(t)} ${n} de ${TRAITS[t].name}</span>`).join('')}</p>
      <ul>${inDeck.map(c => `<li><button data-action="deck-remove" data-id="${c.id}" data-card="${c.id}" aria-label="Quitar una copia de ${c.name}">${c.trait ? traitBadge(c.trait) : '<i class="trait t-evento">★</i>'}<span>${c.name}</span><b>×${countCopies(draft, c.id)}</b><em>−</em></button></li>`).join('')}</ul>
      <p class="deck-state">${draft.length !== DECK_SIZE ? `${draft.length < DECK_SIZE ? `Faltan ${DECK_SIZE - draft.length}` : `Sobran ${draft.length - DECK_SIZE}`} para poder guardarlo.` : changed ? 'Listo para guardar.' : 'Guardado.'}</p>
      <button class="main-button" data-action="deck-save" ${changed && draft.length === DECK_SIZE ? '' : 'disabled'}>Guardar mazo</button>
      <button class="quiet-button suggest" data-action="deck-styles">Sugerirme un mazo</button>
      <button class="quiet-button" data-action="deck-reset">Usar mazo inicial</button>
    </aside></div>`;
}

function editDeck(id, delta) {
  if (delta > 0) {
    const own = profile.owned[id] || 0;
    if (!own) return showToast('Todavía no tenés esta carta. Aparece en los sobres.');
    if (countCopies(draft, id) >= own) return showToast(own < MAX_COPIES ? 'Ya usás tu única copia.' : `Máximo ${MAX_COPIES} copias por carta.`);
    if (draft.length >= DECK_SIZE) return showToast('El mazo está completo. Quitá una carta primero.');
    draft.push(id);
  } else if (draft.includes(id)) draft.splice(draft.indexOf(id), 1);
  keepFocus(renderCollection);
}

function renderAlbum() {
  const found = (id) => profile.unions.includes(id);
  const recipe = (id) => {
    const pairs = HISTORIC_UNIONS[id];
    if (REGION_UNIONS[id]) return `Un personaje con ${REGION_UNIONS[id].map(x => cardOf(x).name).join(', ').replace(/, ([^,]*)$/, ' o $1')}`;
    const mix = Object.entries(MIXED_UNIONS).find(([, ids]) => ids.includes(id));
    if (mix) { const [a, b] = mix[0].split('+').map(t => TRAITS[t].name); return cardOf(id).tier === 1 ? `${a} con ${b}` : `Una tropa de dos cartas más ${a} o ${b}, de otro rasgo`; }
    if (!pairs) return cardOf(id).tier === 3 ? `Una tropa de tres cartas en tu campo, más otro personaje de ${TRAITS[cardOf(id).trait].name}` : `${cardOf(id).tier === 1 ? 'Dos' : 'Tres'} personajes de ${TRAITS[cardOf(id).trait].name}`;
    const [a, b] = pairs[0].map(x => cardOf(x).name);
    return found(id) ? pairs.map(pair => pair.map(x => cardOf(x).name).join(' + ')).join('<br>') : `Pista: una de las dos partes es ${a.length > b.length ? b : a}`;
  };
  $('screen-album').innerHTML = `<div class="page-head"><div><h1>Álbum de uniones</h1><p>Cada unión que formás queda registrada con sus integrantes y su historia.</p></div><p class="tally"><b>${profile.unions.length}</b> de ${UNION_IDS.length}</p></div>
    <div class="album">${UNION_IDS.map(id => found(id)
      ? `<button class="album-page" data-action="detail" data-card="${id}"><span class="album-figure r-${cardOf(id).rarity[0]}">${figureFor(id)}</span><strong>${cardOf(id).name}</strong>${statPair(cardOf(id).attack, cardOf(id).defense)}<small>${recipe(id)}</small>${cardOf(id).arrive ? `<small><b>${cardOf(id).ability}</b></small>` : ''}</button>`
      : `<div class="album-page unknown"><span class="album-figure">${figureFor(id)}</span><strong>Sin descubrir</strong><small>${recipe(id)}</small></div>`).join('')}</div>`;
}

/** Abre un sobre: se rasga y las cartas vuelan a su lugar. */
async function tearPack() {
  if (tearing || !packsAvailable()) return;
  const deal = () => { revealed = openPack().map(c => ({ ...c, up: calm() || profile.speed === 'rapidas' })); renderPacks(); return revealed; };
  if (calm()) { playSound('pack'); deal(); }
  else {
    tearing = true;
    if (revealed.length) { revealed = []; renderPacks(); }
    await tearScene(document.querySelector('.pack:not(.empty)'), deal);
    tearing = false;
  }
  announceMedals();
  renderScreen();
  $('screen-packs').querySelector('.reveal button')?.focus({ preventScroll:true });
}

/** Da vuelta una carta del sobre. Las legendarias se anuncian y las doradas tienen su propia escena. */
async function flipCard(index) {
  const c = revealed[index];
  if (!c || c.up || tearing) return;
  c.up = true;
  const scene = c.gold && !calm();
  if (!scene) playSound(c.gold || cardOf(c.id).rarity === 'LEGENDARIA' ? 'legend' : 'play');
  keepFocus(renderPacks);
  const slot = $('screen-packs').querySelectorAll('.reveal .slot')[index];
  if (scene) {
    tearing = true;
    await goldScene(slot, `<div class="${cardClass(c.id)} gilded">${cardFace(c.id)}</div>`, cardOf(c.id).name);
    tearing = false;
  } else slot.classList.add('turning');
  slot.querySelector('button')?.focus({ preventScroll:true });
}
async function flipAll() {
  const batch = revealed;
  for (let i = 0; i < batch.length; i++) {
    if (batch[i].up) continue;
    if (screen !== 'packs' || revealed !== batch) return;
    await flipCard(i);
    if (!calm()) await sleep(320);
  }
}
const packSlot = (c, i) => {
  if (!c.up) return `<div class="slot"><button class="card-back" data-action="flip-card" data-id="${i}" aria-label="Dar vuelta la carta ${i + 1}"></button><span class="slot-note">Tocala</span></div>`;
  const legend = cardOf(c.id).rarity === 'LEGENDARIA';
  return `<div class="slot ${c.gold ? 'is-gold' : legend ? 'is-legend' : ''}"><button class="${cardClass(c.id)} ${c.gold ? 'gilded' : ''}" data-action="detail" data-card="${c.id}">${cardFace(c.id)}</button><span class="slot-note">${c.gold ? '¡Dorada!' : legend ? '¡Legendaria!' : c.isNew ? 'Nueva' : 'Segunda copia'}</span></div>`;
};

function renderPacks() {
  const missing = missingCopies().length;
  const packs = packsAvailable();
  const total = COLLECTIBLE.length * MAX_COPIES;
  const closed = revealed.some(c => !c.up);
  $('screen-packs').innerHTML = `<div class="page-head"><div><h1>Sobres</h1>${revealed.length && !collectionDone() ? '' : `<p>${collectionDone() ? '¡Completaste todo! Tenés cada carta, también en su versión dorada.' : `Cada sobre trae ${PACK_SIZE} cartas: copias que te faltan o versiones doradas de las que ya tenés completas. Las doradas no cambian el juego: son para lucirlas.`}</p>`}</div></div>
    <div class="pack-table">
      <p class="pack-count"><span>Colección <b>${total - missing} de ${total}</b></span><span>Doradas <b>${profile.gold.length} de ${COLLECTIBLE.length}</b></span></p>
      ${revealed.length
      ? `<div class="reveal">${revealed.map(packSlot).join('')}</div>`
      : `<button class="pack ${packs ? '' : 'empty'}" data-action="open-pack" ${packs ? '' : 'disabled'} aria-label="Abrir un sobre"><span class="pack-art">${artFor(profile.leader)}</span><strong>PATRIADA</strong><small>${PACK_SIZE} cartas</small></button>`}
      ${closed ? '<button class="main-button" data-action="flip-all">Dar vuelta todas</button>' : collectionDone() ? '' : `<button class="main-button" data-action="open-pack" ${packs ? '' : 'disabled'}>${packs ? `Abrir ${revealed.length ? 'otro' : 'un'} sobre (${packs})` : 'No te quedan sobres'}</button>`}
      ${!collectionDone() && !packs && !closed ? `<p>Ganá una partida para conseguir otro.${profile.halfPack ? ' También te falta una sola derrota para recibir uno de consuelo.' : ''}</p>` : ''}
      ${revealed.length && !closed ? '<button class="quiet-button" data-action="go" data-screen="collection">Ir a mis mazos</button>' : ''}</div>`;
}

// ───────────── Partida: dibujo ─────────────

// Apellido para el campo: "Estanislao López" → "López".
const SHORT_NAMES = { 'Asamblea del Año XIII':'Asamblea', 'Poncho y facón':'El facón', 'La fragua de Beltrán':'La fragua', 'Reglamento de Tierras':'Reglamento', 'Patente de corso':'El corso', 'Juramento de Salta':'Juramento', 'Bloqueo del puerto':'Bloqueo', 'Carga de Junín':'Junín', 'Toma de Martín García':'M. García', 'Defensa de Patagones':'Patagones', 'Robo de caballada':'Caballada', 'Blandengues de la frontera':'Blandengues', 'Dragones de la Patria':'Dragones', 'Regimiento de Pardos y Morenos':'Pardos y M.', 'Chasquis de la revolución':'Chasquis', 'Cabildo abierto':'Cabildo', 'Gauchos del Norte':'Gauchos', 'Milicias de Cuyo':'Cuyanos', 'Jinetes del Litoral':'Litoral', 'Vecinos en armas':'Vecinos', 'Milicias serranas':'Serranos', 'Pueblo en armas':'Pueblo', 'Provincias Unidas':'Provincias', 'Vencedores de Ituzaingó':'Ituzaingó', 'Logia Lautaro':'Logia', 'Vanguardia de Cuyo':'Vanguardia', 'Coalición del Norte':'Coalición', 'El pedido de clemencia':'Clemencia', 'Sociedad de Beneficencia':'Beneficencia', 'Reconquista de Buenos Aires':'Reconquista', 'Los años de la organización':'Organización', 'Expedición al Alto Perú':'Alto Perú', 'Emboscada en el monte':'Emboscada', 'Defensa de las azoteas':'Azoteas', 'Cadenas en el Paraná':'Cadenas',
  'La primera bandera':'Bandera', 'Cartas a Moreno':'Cartas', 'Espías de Salta':'Espías', 'Defensoras de Buenos Aires':'Defensoras', 'Escuelas para todos':'Escuelas', 'El Chacho y la Chacha':'Los Chachos', 'Soldadas de la patria':'Soldadas', 'Damas patriotas':'Damas', 'Prensa de mujeres':'Prensa', 'Los Restauradores':'Restaurad.', 'Eulalia Ares':'Eulalia',
  'José de San Martín':'San Martín', 'Salvador María del Carril':'Del Carril', 'María Remedios del Valle':'Remedios', 'Juan Cruz Varela':'J. C. Varela', 'Mariquita Sánchez':'Mariquita', 'Macacha Güemes':'Macacha',
  'Regimiento de Patricios':'Patricios', 'Sociedad Patriótica':'Sociedad', 'Granaderos a Caballo':'Granaderos', 'Lanceros de la frontera':'Lanceros', 'Congreso de las Provincias':'Congreso', 'Abrazo de Yatasto':'Yatasto', 'Ejército de los Andes':'Los Andes', 'Los Infernales':'Infernales',
  'Guerrilla del Norte':'Guerrilla', 'Ejército del Norte':'Ejército', 'Liga de los Pueblos Libres':'Liga', 'Jinetes de los Llanos':'Jinetes', 'Gobierno de Paraná':'Paraná', 'Generación del 37':'Del 37', 'Los hermanos Varela':'Varela', 'Toma de Montevideo':'Montevideo', 'Vencedores de Oncativo':'Oncativo', 'Baterías del Paraná':'Baterías', 'Universidad de Buenos Aires':'Universidad',
  'Combate de San Lorenzo':'San Lorenzo', 'Vuelta de Obligado':'Obligado', 'Batalla de La Tablada':'La Tablada', 'Carta de Mayo':'Carta', 'Éxodo Jujeño':'Éxodo', 'Revolución de Mayo':'Revolución', 'Cruce de los Andes':'El cruce',
  'La primera bandera nacional':'Bandera', 'Juan Gregorio de Las Heras':'Las Heras', 'Vicente López y Planes':'L. y Planes', 'Loreto Sánchez Peón':'Loreto', 'Paula Albarracín':'Doña Paula', 'Eduarda Mansilla':'Eduarda', 'Felipe Varela':'F. Varela', 'Andresito Guacurarí':'Andresito', 'Martina Chapanay':'La Chapanay', 'Canje de prisioneros':'Canje', 'Himno Nacional':'Himno', 'El sable corvo':'Sable corvo', 'El baqueano':'Baqueano', 'Tierra arrasada':'T. arrasada', 'Toque de clarín':'Clarín', 'Hospital de campaña':'Hospital',
  'Vencedores de Cepeda':'Cepeda', 'Ramírez y la Delfina':'R. y Delfina', 'Las Misiones de Andresito':'Misiones', 'Columna de Uspallata':'Uspallata', 'El rescate de San Lorenzo':'El rescate', 'Vencedores de La Florida':'La Florida', 'Corsarios del Plata':'Corsarios', 'Campaña de la Sierra':'La Sierra', 'Oficiales de granaderos':'Oficiales', 'La jura del 9 de julio':'La jura', 'El himno en lo de Mariquita':'El himno', 'El telar de doña Paula':'El telar', 'Los Mansilla':'Los Mansilla', 'Las últimas montoneras':'Montoneras', 'Soldados por la libertad':'Libertad' };
const regionOf = (id) => Object.keys(REGION_UNIONS).find(key => REGION_UNIONS[key].includes(id));
const shortName = (name) => SHORT_NAMES[name] || (/^(Buenos|San|Santa|Santiago|La|Entre) /.test(name) ? name.split(' del ')[0] : name.split(' ').pop());
const myTurn = () => state && state.currentSide === 'player' && !busy && !state.gameOver;
const clearPick = () => { picked = []; baseUid = null; chosen = null; aimed = null; aiming = null; };
const pickedCard = () => picked.length === 1 && !baseUid ? cardOf(state.player.hand[picked[0]]) : null;

/** Resultado de unir lo marcado, o null si no hay unión posible. */
function pickedUnion() {
  const ids = picked.map(i => state.player.hand[i]);
  const base = baseUid && findUnit('player', baseUid);
  if (!ids.every(canUnite) || (!base && !ids.some(isPerson))) return null;
  return uniteAll([...(base ? [base] : []), ...ids.map(cardId => ({ cardId }))]);
}

/** Lo que saldría al sumar esto a lo marcado, o null si no combina. Sirve para iluminar las cartas y anticipar el resultado. */
function combines(extra) {
  if (!picked.length || picked.length + (baseUid ? 1 : 0) >= MAX_UNION) return null;
  const ids = picked.map(i => state.player.hand[i]);
  if (!ids.every(canUnite) || !canUnite(extra.cardId)) return null;
  const base = baseUid && findUnit('player', baseUid);
  const list = [...(base ? [base] : []), ...ids.map(cardId => ({ cardId }))];
  const parts = extra.uid ? [extra, ...list] : [...list, extra];
  const made = parts.some(m => isPerson(m.cardId)) ? uniteAll(parts) : null;
  return made && !made.failed ? made : null;
}

/** Etiqueta con el ataque que tendría la unión. */
const makesTag = (made) => made ? `<em class="makes">${shortName(cardOf(made.cardId).name)}<b>${unitStats(made).attack}</b></em>` : '';

/** Uniones posibles con la mano y el campo: la mejor forma de cada una, de mayor a menor. */
function possibleUnions() {
  const { hand } = state.player;
  const sets = [];
  hand.forEach((_, i) => { sets.push([i]); hand.forEach((_, j) => { if (j !== i) { sets.push([i, j]); hand.forEach((_, k) => { if (k !== i && k !== j) sets.push([i, j, k]); }); } }); });
  const best = new Map();
  for (const base of [null, ...unitsOf('player')]) for (const set of sets) {
    if (set.length + (base ? 1 : 0) < 2 || whyNotPlay('player', set, base?.uid)) continue;
    const made = uniteAll([...(base ? [base] : []), ...set.map(i => ({ cardId: hand[i] }))]);
    if (made.failed || !cardOf(made.cardId).tier || made.cardId === base?.cardId) continue;
    const { attack, defense } = unitStats(made);
    const known = best.get(made.cardId);
    const cost = set.length + (base ? 1.5 : 0);
    if (!known || cost < known.cost || (cost === known.cost && attack > known.attack)) best.set(made.cardId, { id: made.cardId, set, base, attack, defense, cost });
  }
  return [...best.values()].sort((a, b) => b.attack - a.attack);
}

function showUnions() {
  const list = possibleUnions();
  openModal(`<h2 class="modal-title" id="modal-title">Uniones posibles</h2>${list.length ? `<p>Con tu mano y tu campo de ahora. Tocá una para prepararla.</p>
    <ul class="possible">${list.map(u => `<li><button data-action="pick-union" data-set="${u.set.join()}" data-base="${u.base?.uid || ''}"><span class="mini">${artFor(u.id)}</span><span><strong>${cardOf(u.id).name}${profile.unions.includes(u.id) ? '' : ' <em class="fresh">Nueva</em>'}</strong><small>${[...(u.base ? [`${shortName(cardOf(u.base.cardId).name)} (en el campo)`] : []), ...u.set.map(i => shortName(cardOf(state.player.hand[i]).name))].join(' + ')}</small>${cardOf(u.id).arrive ? `<small>${cardOf(u.id).ability}</small>` : ''}</span>${statPair(u.attack, u.defense)}</button></li>`).join('')}</ul>` : '<p>Con estas cartas no hay ninguna unión que mejore lo que tenés.</p>'}`);
}

/** De qué lado se espera un toque para elegir objetivo. */
function targetSide() {
  if (aiming === 'power') return leaderOf('player').power.target === 'ally' ? 'player' : 'ai';
  if (aiming === 'event') return 'ai';
  return null;
}
const canAim = (side, unit) => targetSide() === side && (aiming !== 'power' || powerTargets('player').includes(unit));

/** Quién manda por rasgo, en dos sellos: «Sable > Lanza». Sin ventaja no se muestra nada. */
function edgeMark(attacker, defender) {
  const [mine, theirs] = [traitEdge(attacker, defender), traitEdge(defender, attacker)];
  if (!mine && !theirs) return '';
  const [a, b] = [cardOf(attacker.cardId).trait, cardOf(defender.cardId).trait];
  return `<em class="edge ${mine ? 'good' : 'bad'}">${traitBadge(a)}<b>${mine ? 'le gana a' : 'pierde con'}</b><u>${mine ? '&gt;' : '&lt;'}</u>${traitBadge(b)}</em>`;
}

/** Resultado del ataque sobre cada rival, antes de atacar. */
function forecastTag(unit) {
  const attacker = chosen && findUnit('player', chosen);
  if (!attacker || !canAttack('player', attacker)) return '';
  if (unit.hidden) return ''; // Una carta tapada no lleva ninguna marca.
  const r = forecast(attacker, unit);
  const tag = r.defenderFalls
    ? r.attackerFalls ? '<em class="tag">Empate</em>' : `<em class="tag good"><span class="${r.toDefender ? 'word' : ''}">Ganás${r.toDefender ? `</span> +${r.toDefender}` : '</span>'}</em>`
    : r.toAttacker ? `<em class="tag bad"><span class="word">Perdés</span> −${r.toAttacker}</em>` : '<em class="tag">Aguanta</em>';
  return `<span class="omen">${tag}${edgeMark(attacker, unit)}</span>`;
}

/** Con una carta de la mano elegida, qué rivales le convienen por rasgo. */
function pickedEdge(unit) {
  const made = !aiming && picked.length && !unit.hidden && pickedUnion();
  const mark = made && !made.failed ? edgeMark(made, unit) : '';
  return mark && `<span class="omen">${mark}</span>`;
}

/** El cruce completo contra el rival señalado: de dónde sale cada número y cómo termina. */
function matchupHTML(attacker, unit) {
  const sum = (a, b, when) => traitEdge(a, b) + (when ? skillEdge(a, when) : 0);
  const row = (u, total, edge, kind) => `<li>${traitBadge(cardOf(u.cardId).trait)}<b>${shortName(cardOf(u.cardId).name)}</b><span>${edge ? `<i class="base">${total - edge} </i><em>+${edge}</em>` : kind}</span><strong>${total}</strong></li>`;
  const buttons = `<button class="main-button" data-action="strike">Atacar</button><button class="quiet-button" data-action="cancel">Cancelar</button>`;
  const warn = state.ai.trap ? '<span class="warn">Hay una emboscada: puede cambiarlo.</span>' : '';
  if (unit.hidden) {
    const t = TRAITS[cardOf(attacker.cardId).trait];
    return `<div class="panel-text"><strong>Carta tapada</strong><span>Atacás con ${unitStats(attacker).attack + skillEdge(attacker, 'charge')}. Sumás ${TRAIT_BONUS} si es ${TRAITS[t.beats].name}.</span>${warn}</div>${buttons}`;
  }
  const r = forecast(attacker, unit);
  const foe = shortName(cardOf(unit.cardId).name);
  const title = r.defenderFalls && r.attackerFalls ? 'Caen los dos' : r.defenderFalls ? `Ganás${r.toDefender ? `: le sacás ${r.toDefender}` : `: cae ${foe}`}` : r.attackerFalls ? `Cae ${shortName(cardOf(attacker.cardId).name)} y perdés ${r.toAttacker}` : r.toAttacker ? `Aguanta y perdés ${r.toAttacker}` : `${foe} aguanta`;
  return `<div class="panel-text matchup ${r.defenderFalls ? r.attackerFalls ? '' : 'good' : 'bad'}"><strong>${title}</strong><ul>${row(attacker, r.attack, sum(attacker, unit, 'charge'), 'ataque')}${row(unit, r.reply, sum(unit, attacker, r.guard && 'guard'), r.guard ? 'defensa' : 'ataque')}</ul>${warn}</div>${buttons}`;
}

/** Señala a un rival sin atacarlo todavía: panel con el cruce y flecha de anticipo. */
function aimAt(uid) {
  if (aimed === uid) return;
  aimed = uid;
  $('panel').innerHTML = panelHTML();
  drawAim();
}
function drawAim() {
  const shown = aim;
  clearAim();
  document.querySelector('.unit.aimed')?.classList.remove('aimed');
  const attacker = chosen && findUnit('player', chosen);
  const unit = aimed && findUnit('ai', aimed);
  if (screen !== 'game' || !unit || !attacker || !myTurn() || !canAttack('player', attacker)) { aimed = null; return; }
  const target = unitEl(unit.uid);
  aim = shown;
  target.classList.add('aimed');
  if (state.tutorial) renderCoach();
  aimLine(unitEl(attacker.uid), target);
}

function renderUnit(unit, side) {
  const covered = unit.hidden && side === 'ai';
  const guard = unit.position === 'defense';
  const attacker = chosen && findUnit('player', chosen);
  const attackable = side === 'ai' && !!attacker && canAttack('player', attacker);
  const classes = ['unit', guard && 'guard', canAim(side, unit) || attackable ? 'targetable' : '', (chosen === unit.uid || baseUid === unit.uid) && 'selected',
    side === 'player' && myTurn() && !aiming && (picked.length ? combines(unit) && 'match' : canAttack('player', unit) && 'ready'), side === 'player' && unit.attacked && 'spent'].filter(Boolean).join(' ');
  const c = cardOf(unit.cardId);
  const s = unitStats(unit);
  const tone = (now, base) => now > base ? 'up' : now < base ? 'down' : '';
  const label = covered ? `Carta rival boca abajo, en ${guard ? 'defensa' : 'ataque'}` : `${c.name}, ${TRAITS[c.trait].name}, ataque ${s.attack}, defensa ${s.defense}, en ${guard ? 'defensa' : 'ataque'}${unit.hidden ? '. El rival todavía no la vio' : ''}`;
  return `<button class="${classes}" data-action="unit" data-side="${side}" data-uid="${unit.uid}" ${covered ? '' : `data-card="${unit.cardId}"`} aria-label="${label}">
    <span class="tile r-${covered ? 'C' : c.rarity[0]}">${covered ? '<span class="card-back"></span>' : `${artFor(unit.cardId).replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" ')}${traitBadge(c.trait)}${side === 'player' && unit.hidden ? '<i class="veil" title="El rival todavía no la vio"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2.800L3.200 1.600 14.400 12.800 13.200 14ZM8 3.500C11.500 3.500 14 6 15.200 8C14.700 8.900 13.900 9.900 12.900 10.700L10.900 8.700C11.300 6.800 9.700 5 7.600 5.300L6 3.800C6.600 3.600 7.300 3.500 8 3.500ZM.8 8C1.400 6.900 2.400 5.800 3.700 4.900L5.300 6.600C4.500 8.900 6.700 11.200 9.100 10.500L10.500 11.900C6.500 13.500 2.600 11.200.8 8Z"/></svg></i>' : ''}`}</span>
    <span class="plate ${covered ? 'blank' : ''}">${covered ? '' : `<strong>${shortName(c.name)}</strong><span><i class="atk ${guard ? 'off' : ''} ${tone(s.attack, c.attack)}">${s.attack}</i><i class="def ${guard ? '' : 'off'} ${tone(s.defense, c.defense)}">${s.defense}</i></span>`}</span>
    ${attackable ? forecastTag(unit) : side === 'ai' && myTurn() ? pickedEdge(unit) : ''}${side === 'player' && myTurn() && !aiming && baseUid !== unit.uid && picked.length ? makesTag(combines(unit)) : ''}</button>`;
}

function renderSide(side) {
  const p = getSide(side);
  $(`${side}-name`).textContent = p.name;
  $(`${side}-avatar`).innerHTML = `<span class="face-clip">${artFor(p.portrait)}</span>` + (p.trap ? '<i class="trap-mark" title="Emboscada preparada"><i class="card-back"></i></i>' : '');
  $(`${side}-count`).textContent = side === 'ai' ? `Mazo ${p.deck.length}${state.duel ? '' : ' · '}${state.duel ? '' : state.daily ? DAILY_RULES[state.daily.rule].name : state.weekly ? `${WEEKLY_RULES[state.weekly.rule].name}${state.weekly.turns ? `, turno ${state.player.turnCount} de ${state.weekly.turns}` : ''}` : AI_LEVELS[state.level]}` : `Mazo ${p.deck.length}`;
  $(`${side}-health`).textContent = p.health;
  $(`${side}-health-bar`).style.width = `${p.health / p.maxHealth * 100}%`;
  $(`${side}-hero`).classList.toggle('low', p.health <= 2500);
  $(`${side}-field`).innerHTML = p.slots.map(u => u ? renderUnit(u, side) : '<div class="empty-slot"></div>').join('');
}

/** Panel con lo que se está por hacer y los botones para confirmarlo. */
function panelHTML() {
  const p = state.player;
  const cancel = '<button class="quiet-button" data-action="cancel">Cancelar</button>';
  const text = (title, detail = '') => `<div class="panel-text"><strong>${title}</strong>${detail ? `<span>${detail}</span>` : ''}</div>`;
  if (state.gameOver) return text('La partida terminó');
  if (!myTurn()) return text(state.currentSide === 'ai' ? `Juega ${state.ai.name}…` : '');
  if (aiming) return text('Elegí un objetivo', aiming === 'power' ? leaderOf('player').power.text : pickedCard().ability) + cancel;
  if (picked.length) {
    const card = pickedCard();
    if (card && card.type !== 'personaje') {
      const reason = whyNotPlay('player', picked);
      if (card.effect === 'equip') return text(card.name, 'Tocá al personaje que lo recibe: de tu mano o de tu campo.') + cancel;
      return text(card.name, reason || (isTrap(card.id) ? `${card.ability} No gasta tu jugada.` : card.type === 'provincia' ? `${card.ability} O unila a un personaje: forma ${cardOf(regionOf(card.id)).name}.` : card.ability)) + (reason ? '' : `<button class="main-button" data-action="play">${card.type === 'provincia' ? 'Ocupar' : isTrap(card.id) ? 'Preparar' : 'Usar'}</button>`) + cancel;
    }
    const made = pickedUnion();
    if (!made) return text('Falta un personaje', 'Sumá a quien va a recibir esas cartas.') + cancel;
    const reason = whyNotPlay('player', picked, baseUid);
    const c = cardOf(made.cardId);
    const s = unitStats(made);
    const union = made.steps.length > 0;
    const title = made.failed ? `No combinan: queda ${c.name}` : union ? `Unión: ${c.name}` : c.name;
    return `<span class="panel-art">${artFor(c.id)}</span>${text(title, reason || `${TRAITS[c.trait].name} · ATQ ${s.attack} · DEF ${s.defense}${union && !made.failed && c.arrive || c.skill && (!union || c.skill.on !== 'enter') ? `. ${c.ability}` : ''}`)}${reason ? '' : `<button class="main-button" data-action="play" data-position="attack">En ataque</button><button class="quiet-button" data-action="play" data-position="defense">En defensa</button>`}${cancel}`;
  }
  const unit = chosen && findUnit('player', chosen);
  if (unit) {
    const foe = aimed && canAttack('player', unit) && findUnit('ai', aimed);
    if (foe) return matchupHTML(unit, foe);
    const t = TRAITS[cardOf(unit.cardId).trait];
    const loses = Object.values(TRAITS).find(x => TRAITS[x.beats] === t);
    const ready = canAttack('player', unit);
    const flip = canMove('player', unit) ? `<button class="quiet-button" data-action="move">Pasar a ${unit.position === 'attack' ? 'defensa' : 'ataque'}</button>` : '';
    const direct = ready && !unitsOf('ai').length;
    const detail = ready && state.ai.trap ? 'Cuidado: el rival tiene una emboscada, que salta con el primer ataque.' : direct ? 'El campo rival está vacío.' : ready ? `${t.name}: +${TRAIT_BONUS} contra ${TRAITS[t.beats].name}, débil ante ${loses.name}. Señalá a un rival.` : unit.attacked ? 'Ya atacó este turno.' : state.player.sworn ? 'Este turno no podés atacar, por el Juramento de Salta.' : unit.position === 'defense' ? 'En defensa no ataca.' : 'No podés atacar en tu primer turno.';
    return text(cardOf(unit.cardId).name, detail) + (direct ? '<button class="main-button" data-action="attack-hero">Ataque directo</button>' : '') + flip + cancel;
  }
  if (p.plays) return text('Hacé tu jugada', 'Tocá una carta, o varias para unirlas.') + (state.tutorial ? '' : '<button class="quiet-button" data-action="unions">Ver uniones</button>');
  return unitsOf('player').some(u => canAttack('player', u)) ? text('Atacá', 'Tocá a un personaje tuyo que esté iluminado.') : text('Turno completo', p.sworn ? 'Por el Juramento de Salta, este turno no podés atacar.' : 'Ya podés terminarlo.');
}

/** Consejo según la situación y qué conviene tocar: [texto, selector]. No obliga a seguir un orden. */
function coachStep() {
  if (state.gameOver || busy || !myTurn()) return [''];
  return state.tutorial ? [lessonAttack, lessonUnite, lessonHold][state.lesson]() : [firstGameTip()];
}
const handSel = (id) => `#player-hand [data-card="${id}"]`;
const unitSel = (unit) => `.unit[data-uid="${unit.uid}"]`;
const mineIs = (id) => unitsOf('player').find(u => u.cardId === id);
const has = (id) => state.player.hand.includes(id);
const pickedIds = () => picked.map(i => state.player.hand[i]);
const inPanel = (action) => `#panel [data-action="${action}"]`;
const PUT_ATTACK = '#panel [data-position="attack"]';
const PUT_DEFENSE = '#panel [data-position="defense"]';
const retryStep = () => ['Así ya no se gana en este turno. Tocá «Repetir» y probá de nuevo.', '#log-button'];

/** Lleva a atacar: primero a los personajes rivales y después directo a la resistencia. */
function strikeStep(why) {
  const foe = unitsOf('ai')[0];
  const ready = unitsOf('player').filter(u => canAttack('player', u));
  const unit = chosen && ready.find(u => u.uid === chosen);
  if (!ready.length) return retryStep();
  if (foe) {
    const able = ready.filter(u => { const r = forecast(u, foe); return r.defenderFalls && !r.attackerFalls; });
    if (!able.length) return retryStep();
    if (unit && !able.includes(unit)) return [`${shortName(cardOf(unit.cardId).name)} no le gana. Elegí a ${shortName(cardOf(able[0].cardId).name)}.`, unitSel(able[0])];
    if (unit && aimed === foe.uid) return ['Acá ves cómo termina el cruce, antes de hacerlo. Tocá «Atacar».', inPanel('strike')];
    return unit ? [why, unitSel(foe)] : [`Ahora atacá. Tocá a ${shortName(cardOf(able[0].cardId).name)} para elegirlo.`, unitSel(able[0])];
  }
  if (ready.reduce((sum, u) => sum + unitStats(u).attack, 0) < state.ai.health && state.player.powerUsed) return retryStep();
  return unit ? ['Sin personajes que lo cubran, el golpe va entero a su resistencia. Tocá «Ataque directo».', inPanel('attack-hero')]
    : [`El campo rival quedó vacío. Tocá a ${shortName(cardOf(ready[0].cardId).name)}.`, unitSel(ready[0])];
}

function lessonAttack() {
  if (!state.player.plays || !has('mitre') && !picked.length) return strikeStep('Bustos es de Lanza y Sable vence a Lanza: sumás 500. Tocá a Bustos.');
  const ids = pickedIds();
  if (!ids.length) return ['Ganás si la resistencia rival, arriba a la derecha, llega a 0. Primero sumá a alguien: tocá a Mitre en tu mano.', handSel('mitre')];
  return ids.length === 1 && ids[0] === 'mitre' && !baseUid ? ['Lo amarillo es su ataque y lo celeste, su defensa. Ponelo en ataque.', PUT_ATTACK]
    : ['Para esta lección alcanza con Mitre solo. Tocá «Cancelar».', inPanel('cancel')];
}

function lessonUnite() {
  if (!state.player.plays || !(has('rodriguez') && has('mitre')) && !picked.length) return strikeStep('Paz está acostado: en defensa. Se compara tu ataque con su defensa, 1800. Tocalo.');
  const ids = pickedIds();
  if (!ids.length) return ['Paz defiende con 1800 y ninguna carta tuya llega sola. Uní dos: tocá a Rodríguez.', handSel('rodriguez')];
  if (baseUid || !(has('rodriguez') && has('mitre')) || !ids.every(id => ['rodriguez', 'mitre'].includes(id))) return ['Esa combinación no alcanza. Tocá «Cancelar» y uní a Rodríguez con Mitre.', inPanel('cancel')];
  if (ids.length === 1) return ['Las cartas que combinan se iluminan. Sumá al otro personaje de Sable.', handSel(ids[0] === 'mitre' ? 'rodriguez' : 'mitre')];
  return ['Dos de Sable forman el Regimiento de Patricios, con 1900 de ataque. Ponelo en ataque.', PUT_ATTACK];
}

function lessonHold() {
  const { player, ai } = state;
  const mitre = mineIs('mitre');
  const ids = pickedIds();
  const quiroga = unitsOf('ai')[0];
  if (quiroga?.position === 'attack') {
    if (ids[0] === 'cadenas') return ['Cuando el rival ataque, esto lo frena. No gasta tu jugada. Tocá «Preparar».', inPanel('play')];
    if (player.plays) {
      if (!ids.length && !has('mitre')) return retryStep();
      if (!ids.length) return ['Quiroga ataca con 2300 y te quedan 1000 de resistencia: tenés que cubrirte. Tocá a Mitre.', handSel('mitre')];
      return ids.length === 1 && ids[0] === 'mitre' ? ['En defensa, si cae, vos no perdés resistencia. Tocá «En defensa».', PUT_DEFENSE] : ['Primero cubrite con Mitre. Tocá «Cancelar».', inPanel('cancel')];
    }
    if (!player.trap && player.hand.includes('cadenas')) return ['Ahora una emboscada: queda tapada y salta sola. Tocá «Cadenas».', handSel('cadenas')];
    return player.trap ? ['Ya estás cubierto. Terminá el turno y mirá qué hace Quiroga.', '#end-turn'] : retryStep();
  }
  if (!mitre) return unitsOf('player').some(u => canAttack('player', u)) ? strikeStep('Tocá al rival para ver el cruce.') : retryStep();
  if (aiming) return ['Elegí a Mitre, que ya atacó.', unitSel(mitre)];
  if (ids.length) return ['Con Mitre alcanza para ganar. Tocá «Cancelar».', inPanel('cancel')];
  if (mitre.position === 'defense') {
    if (mitre.moved) return retryStep();
    return chosen === mitre.uid ? ['Pasalo a ataque: cada personaje puede cambiar de posición una vez por turno.', inPanel('move')] : ['Las cadenas frenaron a Quiroga y lo dejaron en defensa. Es tu turno: tocá a Mitre.', unitSel(mitre)];
  }
  if (canAttack('player', mitre)) return strikeStep('Quiroga pega fuerte, pero defiende con 1200. Tocalo.');
  return player.powerUsed || ai.health > unitStats(mitre).attack ? retryStep() : ['Falta un golpe. Usá el poder de San Martín, «Cruzar los Andes»: Mitre puede atacar otra vez.', '#power-button'];
}

function renderCoach() {
  const [advice, spot] = coachStep();
  $('coach').textContent = advice;
  $('coach').classList.toggle('hidden', !advice);
  $('screen-game').classList.toggle('lesson', !!state.tutorial);
  document.querySelectorAll('.here').forEach(el => el.classList.remove('here'));
  if (spot) document.querySelector(spot)?.classList.add('here');
}

const newcomer = () => !profile.learned && !profile.before.won && !profile.before.lost && LEADER_IDS.every(id => !profile.stats[id].won && !profile.stats[id].lost);
/** Los dos primeros turnos de la primera partida de verdad. */
function firstGameTip() {
  const { player, duel, daily } = state;
  if (duel || daily || state.weekly || player.turnCount > 2 || LEADER_IDS.some(id => profile.stats[id].won || profile.stats[id].lost) || profile.before.won || profile.before.lost) return '';
  if (picked.length || chosen || aiming) return '';
  if (player.turnCount === 1) return player.plays ? 'En tu primer turno todavía no podés atacar. Poné un personaje, o uní dos si se iluminan.' : 'Terminá el turno. Desde el próximo ya podés atacar.';
  return player.plays && unitsOf('ai').some(u => u.hidden) ? 'Las cartas rivales entran boca abajo: recién ves cuáles son cuando combaten.' : '';
}

const renderSpeed = () => { $('speed-button').textContent = profile.speed === 'completas' ? 'Escenas: completas' : 'Escenas: rápidas'; };

const unitEl = (uid) => document.querySelector(`.unit[data-uid="${uid}"]`);
function render() {
  if (!state) return;
  keepFocus(() => {
    renderSide('ai');
    renderSide('player');
    $('panel').innerHTML = panelHTML();
    $('player-hand').innerHTML = state.player.hand.map((id, index) => {
      const order = picked.indexOf(index);
      const active = myTurn() && (state.player.plays || (isTrap(id) && !state.player.trap));
      return `<button class="${cardClass(id)} ${state.duel ? '' : gilded(id)} ${order >= 0 ? 'picked' : ''} ${active && order < 0 && combines({ cardId:id }) ? 'match' : ''} ${active ? '' : 'resting'}" data-action="pick-card" data-index="${index}" data-card="${id}" aria-pressed="${order >= 0}">${cardFace(id)}${order >= 0 && picked.length + (baseUid ? 1 : 0) > 1 ? `<b class="order">${order + 1 + (baseUid ? 1 : 0)}</b>` : ''}${active && order < 0 ? makesTag(combines({ cardId:id })) : ''}</button>`;
    }).join('') || '<p class="empty-hand">No te quedan cartas.</p>';
  });
  const mine = state.currentSide === 'player';
  $('ai-hand').innerHTML = '<i class="card-back"></i>'.repeat(state.ai.hand.length);
  $('turn-indicator').textContent = state.gameOver ? 'Fin' : state.tutorial && mine ? `Lección ${state.lesson + 1} de ${LESSONS.length}` : mine ? `Tu turno ${state.player.turnCount}` : 'Turno rival';
  $('turn-indicator').classList.toggle('ai', !mine);
  const ground = state.terrain && cardOf(state.terrain);
  $('terrain').innerHTML = ground ? `<span class="mini">${artFor(ground.id)}</span><span>${ground.name} ${traitBadge(ground.trait)} +${TERRAIN_BONUS}</span>` : 'Sin terreno';
  $('terrain').disabled = !ground;
  if (ground) $('terrain').dataset.card = ground.id; else delete $('terrain').dataset.card;
  if ($('field-art').dataset.land !== (state.terrain || 'campo')) {
    $('field-art').dataset.land = state.terrain || 'campo';
    $('field-art').innerHTML = groundFor(state.terrain || 'campo');
  }
  const { power } = leaderOf('player');
  const block = whyNotPower('player');
  $('power-button').innerHTML = `<small>${state.player.powerUsed ? 'Poder usado' : 'Poder'}</small><b>${power.name}</b>`;
  $('power-button').title = `${power.text}${block ? ` (${block})` : ''}`;
  $('power-button').className = `power-button ${aiming === 'power' ? 'selected' : ''} ${myTurn() && !block ? 'playable' : 'spent'}`;
  const attacker = chosen && findUnit('player', chosen);
  $('ai-hero').classList.toggle('targetable', !!attacker && canAttack('player', attacker) && !unitsOf('ai').length);
  renderCoach();
  $('log-button').textContent = state.tutorial ? 'Repetir' : 'Registro';
  $('surrender-button').textContent = state.tutorial ? 'Salir' : 'Rendirse';
  renderSpeed();
  fitTable();
  drawAim();
  syncMusic();
  $('end-turn').disabled = !myTurn();
  $('end-turn').classList.toggle('pulse', !!myTurn() && !state.player.plays && !unitsOf('player').some(u => canAttack('player', u)));
}

/** Redibujar reemplaza los botones: se devuelve el foco al equivalente para quien juega con teclado. */
function keepFocus(draw) {
  const el = document.activeElement;
  const key = el && ['uid', 'index', 'id'].find(k => el.dataset?.[k] !== undefined);
  const selector = key && `[data-action="${el.dataset.action}"][data-${key}="${CSS.escape(el.dataset[key])}"]`;
  const inScreen = el?.closest?.('.screen');
  draw();
  if (inScreen && !el.isConnected) ((selector && inScreen.querySelector(selector)) || inScreen.querySelector('.panel .main-button') || inScreen.querySelector('#end-turn:enabled'))?.focus({ preventScroll:true });
}

// ───────────── Partida: escenas y efectos ─────────────

/** Muestra lo que pasó desde el último dibujo: primero las escenas, después la mesa actualizada con sus efectos. */
/** Qué hizo una emboscada, contado a quien mira la pantalla. */
function trapNews({ side, cardId, victim, amount }) {
  const mine = side === 'player';
  const who = shortName(cardOf(victim).name);
  switch (cardOf(cardId).trap) {
    case 'burn': case 'reflect': return `${mine ? 'El rival pierde' : 'Perdés'} ${amount} de resistencia`;
    case 'weaken': return `${who} pierde ${amount} de ataque`;
    case 'steal': return `${who} pierde ${amount} de ataque, y ${mine ? 'los gana un personaje tuyo' : 'los gana un rival'}`;
    case 'weakenAll': return `${mine ? 'Los personajes rivales' : 'Tus personajes'} pierden ${amount} de ataque y defensa`;
    case 'boostAll': return `${mine ? 'Tus personajes' : 'Los personajes rivales'} ganan ${amount} de ataque y defensa`;
    case 'heal': return `${mine ? 'Recuperás' : 'El rival recupera'} ${amount} de resistencia`;
    default: return `Se anula el ataque de ${who}`;
  }
}

async function playEvents() {
  const match = state;
  const events = match.events;
  match.events = [];
  const fought = events.some(e => e.type === 'battle');
  for (const e of events) {
    if (state !== match) return;
    if (e.type === 'battle') { await showArrow(e); if (state === match) await battleScene(e); }
    if (e.type === 'union') await unionScene(e, e.side === 'player' && !match.tutorial && !match.duel && !e.steps.at(-1).failed && discoverUnion(e.steps.at(-1).result));
    if (e.type === 'card') { playSound('play'); await showcase(e.side === 'player' ? 'Jugaste' : `${getSide(e.side).name} juega`, `<div class="${cardClass(e.cardId)} big-face">${cardFace(e.cardId)}</div>`); }
    if (e.type === 'trap-set') { playSound('set'); showToast(e.side === 'player' ? 'Emboscada preparada: salta cuando el rival ataque.' : `${getSide(e.side).name} prepara una emboscada.`); }
    if (e.type === 'trap') { playSound('trap'); await showcase(`${e.side === 'player' ? '¡Tu emboscada!' : '¡Te emboscaron!'}<small>${trapNews(e)}</small>`, `<div class="${cardClass(e.cardId)} big-face">${cardFace(e.cardId)}</div>`); }
    if (e.type === 'disarm') { playSound('weaken'); showToast(`${e.side === 'player' ? 'Te desarmaron la emboscada' : 'Emboscada rival desarmada'}: ${cardOf(e.cardId).name}.`); }
    if (e.type === 'oath') showToast(e.side === 'player' ? 'En tu próximo turno no podés atacar.' : 'El rival no puede atacar en su próximo turno.');
    if (e.type === 'skill') await skillBanner(e);
    if (e.type === 'power') { const { leader, portrait, name } = getSide(e.side); await powerScene({ leader, portrait, name, side: e.side, cards: e.cards }); }
  }
  if (state !== match) return;
  const boxes = new Map([...document.querySelectorAll('.unit')].map(el => [el.dataset.uid, el]));
  const rects = new Map([...boxes].map(([uid, el]) => [uid, el.getBoundingClientRect()]));
  render();
  for (const e of events) {
    const el = e.uid && document.querySelector(`.unit[data-uid="${e.uid}"]`);
    if (e.type === 'draw') { playSound('draw'); if (e.side === 'player' && !calm()) [...document.querySelectorAll('.hand-row .card')].slice(-e.count).forEach((card, i) => card.animate([{ transform:'translate(60vw, -30vh) rotate(24deg) scale(.6)', opacity:0 }, { transform:'none', opacity:1 }], { duration:380, delay:i * 90, easing:'cubic-bezier(.2,.8,.3,1)', fill:'backwards' })); }
    if (e.type === 'place' || e.type === 'union') {
      if (e.type === 'place') playSound('play');
      if (el && !calm()) el.animate([{ transform:`translateY(${e.side === 'player' ? 130 : -130}px) scale(1.5) rotate(-6deg)`, opacity:0 }, { transform:'scale(1.12)', opacity:1, offset:.6 }, { transform:'scale(.96)', offset:.82 }, { transform:'none', opacity:1 }], { duration:420, easing:'ease-out' });
    }
    if (e.type === 'boost' && el) { playSound(e.good ? 'buff' : 'weaken'); floatText(el.getBoundingClientRect(), e.text, e.good); }
    if (e.type === 'health' && (!fought || e.skill)) { playSound(e.amount < 0 ? 'hero' : 'heal'); floatText($(`${e.side}-hero`).getBoundingClientRect(), `${e.amount < 0 ? '−' : '+'}${Math.abs(e.amount)}`, e.amount >= 0); }
    if (e.type === 'fall' && !fought && boxes.has(e.uid)) { playSound('death'); fadeGhost(boxes.get(e.uid), rects.get(e.uid)); }
  }
}

function floatText(box, text, good) {
  const el = document.createElement('b');
  el.className = `float ${good ? 'good' : 'bad'}`;
  el.textContent = text;
  el.style.left = `${Math.min(innerWidth - 60, Math.max(60, box.left + box.width / 2))}px`;
  el.style.top = `${box.top + box.height / 2}px`;
  $('fx').append(el);
  setTimeout(() => el.remove(), 1200);
}

function fadeGhost(el, box) {
  if (calm()) return;
  Object.assign(el.style, { position:'fixed', left:`${box.left}px`, top:`${box.top}px`, width:`${box.width}px`, height:`${box.height}px` });
  $('fx').append(el);
  el.animate([{ opacity:1 }, { opacity:0, transform:'scale(.7) rotate(8deg)' }], { duration:520 }).finished.finally(() => el.remove());
}

// ───────────── Partida: flujo ─────────────

function launch(leader, options) {
  if (!options.daily && !options.other && !(options.weekly && options.deck)) profile.leader = leader; // Un mazo prestado no cambia a tu protagonista.
  saveProfile();
  createMatch(leader, { deck: profile.decks[leader], ...options });
  delete $('screen-game').dataset.fit;
  enterMatch();
  saveMatch();
  const mission = findMission(state.missionId);
  // El diálogo aparece solo la primera vez; después queda a mano en un botón.
  const met = state.other ? profile.other.includes(mission.id) || profile.tries[otherKey(mission.id)] : mission && (profile.done.includes(mission.id) || profile.tries[mission.id]);
  if (mission && !met) talkScene(mission, state.other).then(showMatchIntro);
  else showMatchIntro();
}

function showMatchIntro() {
  const mission = findMission(state.missionId);
  openModal(`<div class="face-off before"><span class="portrait">${artFor(state.player.portrait)}</span><b>contra</b><span class="portrait">${artFor(state.ai.portrait)}</span></div>
    <div class="result-panel"><h2 class="modal-title" id="modal-title">${mission ? mission.title : state.daily ? 'Desafío del día' : state.weekly ? WEEKLY_RULES[state.weekly.rule].name : state.ai.name}</h2>${mission ? `<p class="match-date">${mission.date}</p>` : ''}
    <p>${state.daily ? `${state.player.name} contra ${state.ai.name}. <b>${DAILY_RULES[state.daily.rule].name}:</b> ${DAILY_RULES[state.daily.rule].text}` : state.weekly ? `Prueba de la semana, en nivel ${AI_LEVELS[state.level].toLowerCase()}. ${state.player.name} contra ${state.ai.name}. <b>${WEEKLY_RULES[state.weekly.rule].text}</b>` : state.other ? `${OTHER_SIDE[mission.id].intro} ${mission.allies ? `${state.ai.name} empieza con ${alliesNames(mission)} en el campo.` : ''}` : mission ? `${mission.intro} ${alliesText(mission)}` : state.cup ? `Torneo, ${CUP_ROUNDS[state.cup.round].toLowerCase()}. Nivel ${AI_LEVELS[state.level].toLowerCase()}. ${state.cup.round === 2 ? 'Quien gane se lleva la copa.' : 'Quien pierda queda afuera.'}` : state.march ? `La marcha, rival ${state.march.step}. Empezás con ${state.player.health} de resistencia y ${state.ai.name} con ${state.ai.health}. Nivel ${AI_LEVELS[state.level].toLowerCase()}.` : `Rival en nivel ${AI_LEVELS[state.level].toLowerCase()}. Empezás vos; en tu primer turno todavía no se ataca.`}</p>
    ${state.other ? `<p class="chosen"><b>${state.ai.name} eligió «${CHOICES[mission.id][state.choice].name}».</b> ${foeChoice(CHOICES[mission.id][state.choice])} ${setupText(mission.id, state.eased)}</p>` : mission && state.choice !== null ? `<p class="chosen"><b>${CHOICES[mission.id][state.choice].name}.</b> ${Object.values(choiceEffects(CHOICES[mission.id][state.choice])).flat().map(t => t.replace(/\.$/, '')).join('. ')}.</p>` : ''}
    <p class="style-box">${styleNote(state.ai.portrait, true)}</p>
    <div class="result-actions"><button class="main-button big" data-action="begin">Empezar</button>${mission ? '<button class="quiet-button" data-action="replay-talk">Ver el diálogo</button>' : ''}</div></div>`, { closable:false });
}

const launchMarch = ({ leader, ...march }) => {
  profile.march = null; // Desde acá, la marcha vive en la partida guardada.
  launch(leader, { march, level: marchLevel(march.step) });
};

// ───────────── Torneo ─────────────

function cupSummary() {
  const cup = profile.cup;
  const record = profile.cups ? `Ganaste ${plural(profile.cups, 'torneo', 'torneos')}.` : '';
  if (!cup || cupChampion(cup)) return `Ocho protagonistas, tres rondas y una copa. ${record}`;
  return `${CUP_ROUNDS[cup.rounds.length]}: ${shortName(LEADERS[cup.leader].name)} contra ${shortName(LEADERS[cupRival(cup)].name)}.`;
}

/** Un lugar del cuadro. `result`: { won, health } si ese duelo ya se jugó. */
function cupSeat(id, cup, result) {
  if (!id) return '<span class="cup-seat empty">Por definirse</span>';
  const me = id === cup.leader;
  return `<span class="cup-seat ${me ? 'me' : ''} ${result ? result.won ? 'won' : 'out' : ''}"><span class="face">${artFor(id)}</span><span><b>${shortName(LEADERS[id].name)}</b><small>${result ? result.won ? `Ganó con ${result.health}` : 'Afuera' : me ? 'Vos' : ''}</small></span></span>`;
}

function cupBoard(cup) {
  const column = (round) => {
    const list = round <= cup.rounds.length ? cupEntrants(cup, round) : [];
    const played = cup.rounds[round];
    return `<li class="cup-round"><h2>${CUP_ROUNDS[round]}</h2><ol>${Array.from({ length: 4 >> round }, (_, i) => {
      const seat = (id) => cupSeat(id, cup, played && { won: played[i].id === id, health: played[i].health });
      const pair = [list[i * 2], list[i * 2 + 1]];
      return `<li class="cup-match ${!played && pair.includes(cup.leader) ? 'now' : ''}"><div>${pair.map(seat).join('')}</div></li>`;
    }).join('')}</ol></li>`;
  };
  const champion = cupChampion(cup);
  return `<ol class="cup-board" aria-label="Cuadro del torneo">${[0, 1, 2].map(column).join('')}<li class="cup-round cup-final"><h2>Copa</h2><div class="cup-prize ${champion ? 'taken' : ''}"><span class="face">${artFor(champion || 'copa')}</span><b>${champion ? LEADERS[champion].name : 'Sin dueño'}</b></div></li></ol>`;
}

function renderCup() {
  const cup = profile.cup;
  const head = (title, text) => `<div class="page-head"><div><h1>${title}</h1><p>${text}</p></div>${profile.cups ? `<p class="tally"><b>${profile.cups}</b> ${profile.cups === 1 ? 'copa' : 'copas'}</p>` : ''}</div>`;
  const levels = `<div><span class="field-label" id="cup-level">Dificultad</span><div class="tabs" role="group" aria-labelledby="cup-level">${Object.entries(AI_LEVELS).map(([id, name]) => `<button data-action="level" data-id="${id}" aria-pressed="${profile.level === id}">${name}</button>`).join('')}</div></div>`;
  let html;
  if (!cup) {
    html = `${head('Torneo', `Ocho protagonistas, eliminación directa. Cada victoria da 1 sobre; la copa, ${CUP_PACKS} más. Elegí con quién jugar.`)}${roster()}
      <div class="cup-setup">${levels}<p>${CUP_ROUNDS.map((name, i) => `${name}: <b>${AI_LEVELS[CUP_LEVELS[profile.level][i]]}</b>`).join(' · ')}</p><button class="main-button big" data-action="cup-draw">Sortear el cuadro</button></div>`;
  } else {
    const champion = cupChampion(cup);
    const rival = cupRival(cup);
    const mine = champion === cup.leader;
    const lostIn = cup.rounds.findIndex(round => !round.some(w => w.id === cup.leader));
    const paused = cup.live && !!loadMatch()?.cup;
    html = champion
      ? `${head(mine ? '¡La copa es tuya!' : 'Torneo terminado', mine ? `${LEADERS[champion].name} ganó los tres duelos.` : `Quedaste afuera en ${['cuartos de final', 'la semifinal', 'la final'][lostIn]}. La copa es de ${LEADERS[champion].name}.`)}${cupBoard(cup)}
        <div class="cup-next"><button class="main-button big" data-action="cup-new">Jugar otro torneo</button></div>`
      : `${head(CUP_ROUNDS[cup.rounds.length], `Jugás con ${LEADERS[cup.leader].name} contra ${LEADERS[rival].name}, en nivel ${AI_LEVELS[cupLevel(cup)].toLowerCase()}.`)}${cupBoard(cup)}
        <div class="cup-next"><p>${styleNote(rival, true)}</p><button class="main-button big" data-action="${paused ? 'resume' : 'cup-play'}">${paused ? 'Seguir el duelo' : 'Jugar el duelo'}</button>${paused ? '' : `<button class="quiet-button" data-action="cup-deck">Cambiar el mazo</button>`}<button class="quiet-button danger" data-action="cup-quit">Abandonar</button></div>`;
    if (mine && cupParty) html += `<div class="confetti" aria-hidden="true">${Array.from({ length: 40 }, (_, i) => `<i style="left:${i * 37 % 100}%;animation-delay:${i * 53 % 160 / 100}s;animation-duration:${2.4 + i * 29 % 140 / 100}s"></i>`).join('')}</div>`;
    cupParty = false;
  }
  $('screen-cup').innerHTML = html;
}

function launchCup() {
  const cup = profile.cup;
  cup.live = true;
  launch(cup.leader, { cup: { round: cup.rounds.length }, rival: cupRival(cup), level: cupLevel(cup) });
}

function enterMatch() {
  clearPick();
  busy = false;
  go('game');
}

const warnReplace = () => `Si empezás otra, la que está guardada se pierde${loadMatch()?.cup ? ' y quedás afuera del torneo' : ''}.`;

/** Empieza una partida rápida o una batalla; si hay otra guardada, avisa antes de reemplazarla. */
function requestStart(missionId, confirmed = false) {
  if (!confirmed && loadMatch()) {
    return confirmModal('Tenés una partida en curso', warnReplace(), `data-action="force-start" data-id="${missionId || ''}"`, 'Empezar otra');
  }
  closeModal();
  if (missionId === 'march') return launchMarch(profile.march || { leader: profile.leader, step:1, health:MAX_HEALTH });
  if (missionId === 'cup') return launchCup();
  if (missionId === 'daily') {
    const day = dailyChallenge();
    return launch(day.hero, { deck: starterDeck(day.hero), rival: day.rival, level: day.level, daily: day });
  }
  if (missionId?.startsWith('weekly:')) {
    const { leader, options } = weeklyMatch(weeklyTrials()[missionId.at(-1)]);
    return launch(leader, options);
  }
  if (missionId?.startsWith('otro:')) {
    const [, id, eased] = missionId.split(':');
    return launch(null, { mission: findMission(id), other: true, eased: !!eased });
  }
  const [id, eased, choice] = (missionId || '').split(':');
  const mission = findMission(id);
  if (mission && !choice) return showChoice(mission, eased);
  if (mission) launch(mission.hero, { choice: Number(choice), mission: eased && helpOffered(mission) ? { ...mission, level:'facil' } : mission });
  else launch(profile.leader, { level: profile.level, rival: rivalChoice || undefined });
}

/** Presenta el desafío de hoy. */
function showDaily() {
  const day = dailyChallenge();
  const rule = DAILY_RULES[day.rule];
  openModal(`<div class="face-off"><span class="portrait">${artFor(day.hero)}</span><b>contra</b><span class="portrait">${artFor(day.rival)}</span></div>
    <div class="result-panel"><h2 class="modal-title" id="modal-title">Desafío del día</h2>
    <p>Jugás con ${LEADERS[day.hero].name} y un mazo prestado contra ${LEADERS[day.rival].name}, en ${cardOf(day.terrain).name}.</p>
    <p class="power-box"><b>${rule.name}</b><br>${rule.text}</p>
    <p>${dailyDone() ? 'Ya lo ganaste hoy. Mañana hay otro; mientras tanto, podés repetirlo.' : `Podés intentarlo las veces que quieras${!collectionDone() ? `. La primera victoria del día suma ${DAILY_PACKS} sobres` : ''}.`}</p>
    <div class="result-actions"><button class="main-button" data-action="mission" data-id="daily">${dailyDone() ? 'Repetir' : 'Aceptar el desafío'}</button><button class="quiet-button" data-action="close-modal">Ahora no</button></div></div>`);
}

// ───────────── Pruebas de la semana ─────────────

const weekLeft = () => weekDaysLeft() === 1 ? 'Terminan hoy' : `Quedan ${weekDaysLeft()} días`;
function weeklySummary() {
  const won = weeklyWon().length;
  return won === WEEKLY_TURNS.length ? 'Ganaste las tres. El lunes hay otras' : `${weeklyTrials().map(t => WEEKLY_RULES[t.rule].name).join(', ')}. ${won ? `Ganaste ${won} de 3. ` : ''}${weekLeft()}`;
}

function renderWeekly() {
  const won = weeklyWon();
  const all = won.length === WEEKLY_TURNS.length;
  const mine = LEADERS[profile.leader];
  const prize = missingGold().length ? 'una carta dorada' : '';
  $('screen-weekly').innerHTML = `<div class="page-head"><div><h1>Pruebas de la semana</h1><p>${all ? 'Ganaste las tres. El lunes hay otras; mientras tanto, podés repetirlas.' : `Tres duelos con una regla en contra. Probá las veces que quieras${collectionDone() ? '' : `: cada prueba da ${WEEKLY_PACKS} sobre más la primera vez`}${prize ? `, y ganar las tres, ${prize}` : ''}.`}</p></div><p class="tally"><b>${won.length}</b> de 3<small>${weekLeft()}</small></p></div>
    <ol class="trials">${weeklyTrials().map(t => {
      const { leader, options } = weeklyMatch(t);
      const done = won.includes(t.n);
      return `<li class="trial ${done ? 'won' : ''}"><div class="trial-art" aria-hidden="true"><span>${artFor(leader)}</span><span>${artFor(options.rival)}</span></div>${done ? '<b class="trial-seal">Ganada</b>' : ''}
        <div class="trial-body"><h2>${WEEKLY_RULES[t.rule].name}</h2><p class="trial-rule">${WEEKLY_RULES[t.rule].text}</p>
        <p>${LEADERS[leader].name}, con ${t.hero ? 'un mazo prestado' : 'tu mazo'}, contra ${LEADERS[options.rival].name}. Nivel ${AI_LEVELS[t.level].toLowerCase()}.</p>
        <button class="${done ? 'quiet-button' : 'main-button'}" data-action="mission" data-id="weekly:${t.n}">${done ? 'Repetir' : 'Jugar'} <span class="sr-only">${WEEKLY_RULES[t.rule].name}</span></button></div></li>`;
    }).join('')}</ol>
    <section aria-labelledby="weekly-who"><div class="trial-who"><h2 id="weekly-who">Las dos últimas, con ${mine.name}</h2><button class="quiet-button" data-action="go" data-screen="collection">Editar su mazo</button></div>${roster()}</section>`;
}

const medalFace = (m, on = true) => `<span class="medal ${on ? '' : 'off'}">${artFor(m.art)}</span>`;
function renderMedals() {
  const has = (m) => profile.medals.includes(m.id);
  $('screen-medals').innerHTML = `<div class="page-head"><div><h1>Logros</h1><p>${!collectionDone() ? 'Cada logro da un sobre.' : 'Ya tenés todas las cartas: ahora, por la gloria.'}</p></div><p class="tally"><b>${profile.medals.length}</b> de ${MEDALS.length}</p></div>
    <ul class="medals">${[...MEDALS].sort((a, b) => has(b) - has(a)).map(m => {
      const have = m.need && Math.min(m.need, m.have());
      return `<li class="${has(m) ? 'won' : ''}">${medalFace(m, has(m))}<div><strong>${m.name}</strong><p>${m.text}</p>${has(m) ? '<b class="got">Conseguido</b>' : m.need > 1 ? `<span class="meter"><i style="width:${have / m.need * 100}%"></i></span><small>${have} de ${m.need}</small>` : ''}</div></li>`;
    }).join('')}</ul>`;
}
/** Avisa de logros cumplidos fuera de una partida (al abrir sobres o al recuperar un progreso). */
function announceMedals() {
  const fresh = claimMedals();
  if (fresh.length) showToast(fresh.length === 1 ? `Nuevo logro: ${fresh[0].name}` : `Conseguiste ${fresh.length} logros nuevos`);
}

/** Si hay una marcha en pausa, deja elegir entre seguirla o empezar otra. */
function showMarch() {
  const m = profile.march;
  if (!m) return requestStart('march');
  openModal(`<div class="result-panel"><div class="result-portrait">${artFor(m.leader)}</div><h2 class="modal-title" id="modal-title">La marcha</h2>
    <p>${LEADERS[m.leader].name} venció a ${plural(m.step - 1, 'rival', 'rivales')} y sigue con ${m.health} de resistencia.</p>
    <div class="result-actions"><button class="main-button" data-action="march-resume">Seguir la marcha</button><button class="quiet-button" data-action="march-new">Empezar otra con ${shortName(LEADERS[profile.leader].name)}</button></div></div>`);
}

function startTutorial(lesson = 0) {
  createTutorial(lesson);
  enterMatch();
}

function resumeMatch() {
  const saved = loadMatch();
  if (!saved) return renderScreen();
  state = saved;
  enterMatch();
  if (state.duel) handOver();
}

/** Muestra el resultado de una acción propia y sigue la partida. */
async function afterPlayerAction() {
  const match = state;
  clearPick();
  if (!match.gameOver) saveMatch();
  busy = true;
  document.querySelectorAll('.targetable, .ready, .match').forEach(el => el.classList.remove('targetable', 'ready', 'match'));
  await playEvents();
  if (state !== match) return;
  busy = false;
  render();
  if (match.gameOver) endMatch();
}

function pickCard(index) {
  if (!myTurn()) return;
  const id = state.player.hand[index];
  if (!state.player.plays && (!isTrap(id) || state.player.trap)) return showToast(isTrap(id) ? 'Ya tenés una emboscada preparada.' : 'Ya hiciste tu jugada de este turno.');
  chosen = null;
  aiming = null;
  if (picked.includes(index)) picked = picked.filter(i => i !== index);
  else if (picked.length && canUnite(id) && picked.every(i => canUnite(state.player.hand[i]))) {
    if (picked.length + (baseUid ? 1 : 0) >= MAX_UNION) return showToast(`Podés unir hasta ${MAX_UNION} cartas.`);
    picked.push(index);
  } else { picked = [index]; baseUid = null; }
  if (!picked.length) baseUid = null;
  playSound('pick');
  render();
}

function playPicked(position) {
  if (!myTurn() || !picked.length) return;
  const card = pickedCard();
  if (card?.target) { aiming = 'event'; return render(); }
  if (playCards('player', picked, { position, baseUid })) afterPlayerAction();
}

function playerMove() {
  if (!myTurn() || !changePosition('player', chosen)) return;
  playSound('draw');
  if (!canAttack('player', findUnit('player', chosen))) chosen = null;
  saveMatch();
  render();
}

function playerUsePower() {
  if (!myTurn()) return;
  const again = aiming === 'power';
  clearPick();
  const reason = whyNotPower('player');
  if (again || reason) { render(); return reason && showToast(reason); }
  if (leaderOf('player').power.target) { aiming = 'power'; return render(); }
  if (usePower('player')) afterPlayerAction();
}

function strike() {
  const uid = aimed;
  aimed = null;
  clearAim(true);
  return !!uid && attack('player', chosen, uid) && afterPlayerAction();
}

function handleUnitClick(side, uid) {
  const unit = findUnit(side, uid);
  if (!unit) return;
  const look = () => unit.hidden && side === 'ai' ? showToast('Está boca abajo: se descubre al combatir.') : showDetail(unit.cardId, unit);
  if (!myTurn()) return busy ? undefined : look();
  if (aiming) {
    if (!canAim(side, unit)) return showToast(targetSide() === 'ai' ? 'Elegí a un personaje rival.' : leaderOf('player').power.effect === 'again' ? 'Elegí a un personaje que ya haya atacado.' : 'Elegí a un personaje tuyo.');
    const done = aiming === 'power' ? usePower('player', uid) : playCards('player', picked, { targetUid: uid });
    return done && afterPlayerAction();
  }
  if (side === 'ai') {
    const attacker = chosen && findUnit('player', chosen);
    if (!attacker || !canAttack('player', attacker)) return look();
    // Con el mouse el cruce ya se vio al pasar por encima; con el dedo, el primer toque lo muestra.
    if (aimed !== uid) return aimAt(uid);
    return strike();
  }
  if (picked.length) {
    if (!picked.every(i => canUnite(state.player.hand[i]))) return showToast('Esa carta no se une a un personaje.');
    if (baseUid !== uid && picked.length >= MAX_UNION) return showToast(`Podés unir hasta ${MAX_UNION} cartas.`);
    if (unit.attacked) return showToast('Ya atacó: no puede unirse este turno.');
    baseUid = baseUid === uid ? null : uid;
    return render();
  }
  chosen = chosen === uid ? null : uid;
  aimed = null;
  render();
}

function handleHeroClick() {
  if (!myTurn()) return;
  if (unitsOf('ai').length) return showToast('Primero tenés que vencer a los personajes del rival.');
  const attacker = chosen && findUnit('player', chosen);
  if (!attacker) return showToast('Primero elegí a uno de tus personajes.');
  if (attack('player', chosen)) afterPlayerAction();
  else showToast('Ese personaje no puede atacar ahora.');
}

function cancelAction() {
  if (!state || busy) return;
  clearPick();
  render();
}

async function runAITurn() {
  const match = state;
  const gone = () => state !== match; // Quien juega salió de la partida mientras jugaba la IA.
  startTurn('ai');
  await playEvents();
  await sleep(450);
  for (let n = 0; n < 30 && !gone() && !match.gameOver; n++) {
    const action = match.tutorial ? lessonAction() : aiNextAction('ai', match.level);
    if (!action || !applyAction('ai', action)) break;
    await playEvents();
    await sleep(profile.speed === 'rapidas' ? 250 : 450);
  }
  if (gone()) return;
  if (!match.gameOver) {
    startTurn('player');
    await playEvents();
    if (gone()) return;
    busy = false;
    if (!match.gameOver) saveMatch();
    render();
    if (usingKeyboard && document.activeElement === document.body) document.querySelector('.hand-row .card')?.focus({ preventScroll:true });
  }
  if (match.gameOver) endMatch();
}

function endTurn() {
  if (!myTurn()) return;
  saveMatch(); // Si se cierra la página durante el turno de la IA, se retoma desde acá.
  playSound('turn');
  clearPick();
  if (state.duel) return passDuel();
  busy = true;
  runAITurn();
}

// ───────────── Dos jugadores ─────────────

const duelSetup = { first:null, second:null, saved:false };
/** Elige a los dos protagonistas y qué mazos usan. */
function showDuel() {
  duelSetup.first ||= profile.leader;
  if (!duelSetup.second || duelSetup.second === duelSetup.first) duelSetup.second = LEADER_IDS.find(id => id !== duelSetup.first);
  const seat = (key, label) => `<div class="seat"><span class="portrait">${artFor(duelSetup[key])}</span><label class="field-label" for="duel-${key}">${label}</label><select id="duel-${key}" data-duel="${key}">${LEADER_IDS.map(id => `<option value="${id}" ${id === duelSetup[key] ? 'selected' : ''}>${LEADERS[id].name}</option>`).join('')}</select><p><b>${LEADERS[duelSetup[key]].power.name}.</b> ${LEADERS[duelSetup[key]].power.text}</p></div>`;
  openModal(`<h2 class="modal-title" id="modal-title">Dos jugadores</h2><p>Se juega por turnos en este dispositivo. Entre un turno y otro la mesa se tapa, para que nadie vea la mano del otro.</p>
    <div class="seats">${seat('first', 'Empieza')}${seat('second', 'Sigue')}</div>
    <p class="field-label" id="duel-decks">Mazos</p><div class="tabs" role="group" aria-labelledby="duel-decks"><button data-action="duel-decks" data-id="0" aria-pressed="${!duelSetup.saved}">Iniciales, parejos</button><button data-action="duel-decks" data-id="1" aria-pressed="${duelSetup.saved}">Los que armaste</button></div>
    <div class="result-actions"><button class="main-button" data-action="duel-start">Empezar el duelo</button><button class="quiet-button" data-action="close-modal">Cancelar</button></div>`);
}

function startDuel(confirmed = false, score) {
  if (!confirmed && loadMatch()) return confirmModal('Tenés una partida en curso', warnReplace(), 'data-action="duel-yes"', 'Empezar el duelo');
  closeModal();
  const { first, second, saved } = duelSetup;
  createDuel(first, second, { decks: saved ? { [first]: profile.decks[first], [second]: profile.decks[second] } : {}, saved, score });
  enterMatch();
  saveMatch();
  handOver();
}

/** Tapa la mesa hasta que la otra persona tenga el dispositivo. */
function handOver() {
  busy = true;
  document.body.classList.add('covered');
  $('toast').classList.remove('show'); // Un aviso de quien jugó no tiene que verlo el otro.
  $('fx').replaceChildren();
  const { player, ai } = state;
  openModal(`<div class="result-panel"><div class="result-portrait">${artFor(player.portrait)}</div><h2 class="modal-title" id="modal-title">Turno de ${player.name}</h2>
    <p>${player.turnCount === 1 && player.opens ? `${ai.name}: no mires. En el primer turno, quien empieza no puede atacar.` : `Pasale el dispositivo a quien juega con ${player.name}.`}</p>
    <div class="result-actions"><button class="main-button big" data-action="duel-ready">Estoy listo</button></div></div>`, { closable:false });
}

/** Destapa la mesa y cuenta lo que hizo el rival mientras no se miraba. */
async function takeOver() {
  const match = state;
  const { recap } = match.duel;
  closeModal();
  render();
  document.body.classList.remove('covered');
  if (recap.length) {
    openModal(`<h2 class="modal-title" id="modal-title">Lo que hizo ${match.ai.name}</h2><ol class="recap">${recap.map(line => `<li>${line}</li>`).join('')}</ol><div class="result-actions"><button class="main-button" data-action="close-modal">Jugar mi turno</button></div>`);
    match.duel.recap = [];
  }
  await playEvents();
  if (state !== match) return;
  busy = false;
  if (match.gameOver) return endMatch();
  saveMatch();
  render();
}

function passDuel() {
  passDuelTurn();
  if (state.gameOver) { state.events = []; return endMatch(); } // El agotamiento terminó la partida.
  saveMatch();
  handOver();
}

async function endDuel(match, surrendered) {
  clearMatch();
  const winner = match[match.winner];
  const loser = match[otherSide(match.winner)];
  const { score, saved } = match.duel;
  score[winner.leader] += 1;
  render();
  if (!surrendered) await sleep(500);
  if (state !== match) return;
  playSound('win');
  // La revancha la empieza quien perdió.
  Object.assign(duelSetup, { first: loser.leader, second: winner.leader, saved, score });
  openModal(`<div class="result-panel"><div class="result-portrait">${artFor(winner.portrait)}</div><h2 class="modal-title" id="modal-title">¡Ganó ${winner.name}!</h2>
    <p>${surrendered ? `${loser.name} se rindió.` : `Fue en ${plural(winner.turnCount, 'turno', 'turnos')}, con ${winner.health} de resistencia.`}</p>
    <p class="prize">${winner.name} ${score[winner.leader]}, ${loser.name} ${score[loser.leader]}</p>
    <div class="result-actions"><button class="main-button" data-action="duel-rematch">Revancha</button><button class="quiet-button" data-action="duel">Cambiar personajes</button><button class="quiet-button" data-action="go" data-screen="home">Volver al inicio</button></div></div>`, { closable:false });
}

async function endTutorial(match, surrendered) {
  if (surrendered) return go('home');
  await sleep(500);
  if (state !== match) return;
  const won = match.winner === 'player';
  const last = match.lesson === LESSONS.length - 1;
  if (won && last) { profile.learned = true; saveProfile(); }
  playSound(won ? 'win' : 'lose');
  const button = (label, id) => `<button class="main-button" data-action="tutorial" data-id="${id}">${label}</button>`;
  openModal(`<div class="result-panel"><p class="lesson-steps" aria-label="Lección ${match.lesson + 1} de ${LESSONS.length}">${LESSONS.map((l, i) => `<span class="${i < match.lesson || won && i === match.lesson ? 'done' : ''}">${i + 1}. ${l.name}</span>`).join('')}</p>
    <h2 class="modal-title" id="modal-title">${!won ? 'Casi' : last ? 'Ya sabés jugar' : '¡Bien!'}</h2>
    <p>${won ? LESSONS[match.lesson].done : 'Te quedaste sin resistencia. Probá de nuevo siguiendo lo que se ilumina.'}</p>
    ${won && last ? '<p>Lo demás está en «Reglas», y la primera batalla de la campaña es fácil.</p>' : ''}
    <div class="result-actions">${!won ? button('Repetir la lección', match.lesson) : last ? '<button class="main-button" data-action="go" data-screen="campaign">Ir a la campaña</button>' : button(`Seguir: ${LESSONS[match.lesson + 1].name}`, match.lesson + 1)}<button class="quiet-button" data-action="go" data-screen="home">Volver al inicio</button></div></div>`, { closable:false });
}

async function endMatch(surrendered = false) {
  const match = state;
  busy = true;
  if (match.tutorial) return endTutorial(match, surrendered);
  if (match.duel) return endDuel(match, surrendered);
  clearMatch();
  const reward = recordResult(match, surrendered);
  $('nav-packs').textContent = packsAvailable() || '';
  render();
  if (!surrendered) await sleep(500);
  if (state !== match) return;
  const won = match.winner === 'player';
  const mission = findMission(match.missionId);
  playSound(won ? 'win' : 'lose');
  const other = match.other;
  const gold = reward.trial?.gold || reward.otherGold;
  const again = other && won && nextOther();
  const ahead = mission && won && !other ? missionsAfter(mission.id) : [];
  if (mission) otherView = !!other;
  const next = ahead.length === 1 && ahead[0];
  const left = CAMPAIGN.length - profile.done.length;
  const cup = match.cup && profile.cup;
  if (reward.cup) cupParty = true;
  const onward = match.march && won && nextMarch(match);
  const climb = won && !mission && !cup && !match.march && !match.daily && !match.weekly && nextLevel(match.level);
  const prize = collectionDone() ? '' : reward.packs ? `Ganaste ${plural(reward.packs, 'sobre', 'sobres')}.` : reward.half ? 'Con otra derrota recibís un sobre de consuelo.' : '';
  openModal(`<div class="result-panel"><div class="result-portrait ${won ? '' : 'lost'}">${artFor(match[match.winner].portrait)}${reward.rank ? `<b class="rank" title="Calificación">${reward.rank}</b>` : ''}</div><h2 class="modal-title" id="modal-title">${reward.cup ? '¡Ganaste el torneo!' : won ? '¡Victoria!' : 'Derrota'}</h2>
    <p>${surrendered ? 'Te rendiste.' : `${match[match.winner].name} ganó en ${plural(match.player.turnCount, 'turno', 'turnos')}${won ? `, con ${match.player.health} de resistencia. Calificación ${reward.rank}` : ''}.`}</p>
    ${cup ? `<p class="outcome"><b>Torneo:</b> ${reward.cup ? 'ganaste los tres duelos y te llevás la copa.' : won ? `pasás a la ${CUP_ROUNDS[cup.rounds.length].toLowerCase()}. Te toca ${LEADERS[cupRival(cup)].name}.` : `quedaste afuera. La copa fue para ${LEADERS[cupChampion(cup)].name}.`}</p>` : ''}
    ${match.march ? `<p class="outcome"><b>La marcha:</b> ${won ? `venciste a ${plural(match.march.step, 'rival', 'rivales')}. Descansás y seguís con ${onward.health} de resistencia, ahora o cuando quieras.` : `venciste a ${plural(match.march.step - 1, 'rival', 'rivales')}. Tu récord es ${profile.best}.`}</p>` : ''}
    ${mission && won ? `<p class="last-word">«${(other ? OTHER_DIALOGUES : DIALOGUES)[mission.id].last}»<small>Frase inventada para el juego</small></p>` : ''}
    ${mission && won ? `<p class="outcome"><b>Lo que pasó en ${mission.title}:</b> ${mission.outcome}${other ? ` <b>Qué fue de ${shortName(rivalName(mission))}:</b> ${OTHER_SIDE[mission.id].fate}` : ''}</p>` : ''}
    ${other && won && reward.firstTime && profile.other.length === CAMPAIGN.length ? '<p><b>Ganaste las quince batallas de los dos lados.</b></p>' : ''}
    ${!other && mission && won && profile.done.length === 1 && reward.firstTime ? '<p><b>Se abrió «Del otro lado»:</b> en la campaña, ahora podés jugar esta batalla con tu rival.</p>' : ''}
    ${other ? '' : mission && won && reward.firstTime && !left ? '<p><b>Completaste la campaña, con todos sus caminos.</b></p>' : mission && won && reward.firstTime && !ahead.length ? `<p><b>Llegaste al final de la campaña.</b> Te ${left === 1 ? 'queda una batalla' : `quedan ${left} batallas`} en los otros caminos.</p>` : ''}
    ${ahead.length > 1 ? '<p><b>El camino se bifurca:</b> elegí por dónde seguir.</p>' : ''}
    ${reward.daily ? '<p class="outcome"><b>Desafío del día ganado.</b> Mañana hay otro.</p>' : ''}
    ${reward.trial ? `<p class="outcome"><b>${reward.trial.all ? 'Ganaste las tres pruebas de la semana.' : `Prueba ganada: «${WEEKLY_RULES[match.weekly.rule].name}».`}</b> ${reward.trial.all ? 'El lunes hay otras.' : `Van ${weeklyWon(match.weekly.key).length} de 3.`}</p>` : ''}
    ${gold ? `<div class="gold-prize"><div class="${cardClass(gold)} gilded">${cardFace(gold)}</div><p>Tu premio: <b>${cardOf(gold).name}</b>, en versión dorada.</p></div>` : ''}
    ${reward.medals.length ? `<ul class="new-medals">${reward.medals.map(m => `<li>${medalFace(m)}<span><small>Nuevo logro</small><strong>${m.name}</strong></span></li>`).join('')}</ul>` : ''}
    ${climb ? `<p class="outcome"><b>${profile.streak.wins} victorias seguidas en ${AI_LEVELS[match.level]}.</b> ¿Probás en ${AI_LEVELS[climb]}? ${LEVEL_NOTES[climb]}</p>` : ''}
    ${prize ? `<p class="prize">${prize}</p>` : ''}
    <div class="result-actions">
      ${cup ? `<button class="main-button" data-action="go" data-screen="cup">${reward.cup ? 'Ver la copa' : 'Ver el cuadro'}</button>` : onward ? '<button class="main-button" data-action="march-next">Siguiente rival</button>' : match.march ? '<button class="main-button" data-action="march">Empezar otra marcha</button>' : ahead.length > 1 ? '<button class="main-button" data-action="go" data-screen="campaign">Elegir camino</button>' : again ? `<button class="main-button" data-action="mission" data-id="otro:${again.id}">Siguiente: ${again.title}</button>` : next ? `<button class="main-button" data-action="mission" data-id="${next.id}">Siguiente: ${next.title}</button>` : `<button class="main-button" ${mission ? `data-action="mission" data-id="${other ? 'otro:' : ''}${mission.id}"` : match.daily ? 'data-action="daily"' : match.weekly ? won ? 'data-action="go" data-screen="weekly"' : `data-action="mission" data-id="weekly:${match.weekly.n}"` : 'data-action="start"'}>${match.daily && won ? 'Ver el desafío' : match.weekly && won ? 'Ver las pruebas' : 'Jugar otra vez'}</button>`}
      ${climb ? `<button class="quiet-button suggest" data-action="climb" data-id="${climb}">Jugar en ${AI_LEVELS[climb]}</button>` : ''}
      ${mission && !won ? other ? otherHelpButton(mission) : helpButton(mission, 'quiet-button') : ''}
      ${packsAvailable() ? '<button class="quiet-button" data-action="go" data-screen="packs">Abrir sobres</button>' : ''}
      ${ahead.length > 1 ? '' : `<button class="quiet-button" data-action="go" data-screen="${mission ? 'campaign' : 'home'}">${mission ? 'Ver campaña' : 'Volver al inicio'}</button>`}
    </div></div>`, { closable:false });
}

// ───────────── Eventos ─────────────

const ACTIONS = {
  go: (d) => leaveDeck(() => go(d.screen)),
  tutorial: (d) => { closeModal(); startTutorial(Number(d.id) || 0); },
  progress: showProgress,
  daily: showDaily,
  'trivia-pick': (d) => pickTrivia(Number(d.id)),
  'trivia-next': nextTrivia,
  duel: showDuel,
  'duel-decks': (d) => { duelSetup.saved = d.id === '1'; showDuel(); },
  'duel-start': () => startDuel(),
  'duel-yes': () => startDuel(true),
  'duel-ready': takeOver,
  'duel-rematch': () => startDuel(true, duelSetup.score),
  'copy-progress': copyProgress,
  'send-progress': sendProgress,
  'pick-progress': () => $('import-file').click(),
  'import-progress': () => offerProgress($('import-code').value),
  'import-yes': () => { const saved = applyProgress(incoming); incoming = null; renderSoundButton(); syncMusic(); go('home'); showToast(saved ? 'Progreso recuperado.' : 'Progreso recuperado solo para esta sesión: el navegador no permite guardar.'); },
  install: installGame,
  'reset-progress': () => confirmModal('¿Borrar todo tu progreso?', 'Se pierden la colección, los mazos, la campaña, el torneo y la partida en curso. No se puede deshacer.', 'data-action="reset-yes"', 'Borrar todo'),
  'reset-yes': () => { profile = newProfile(); saveProfile(); clearMatch(); go('home'); showToast('Empezaste de cero.'); },
  'deck-discard': () => { draft = [...profile.decks[profile.leader]]; closeModal(); afterDiscard(); },
  'deck-save-leave': () => { profile.decks[profile.leader] = [...draft]; saveProfile(); closeModal(); afterDiscard(); },
  start: () => requestStart(null),
  side: (d) => { otherView = d.id === '1'; renderScreen(); scrollTo(0, 0); $('screen-campaign').querySelector('.side-tabs [aria-pressed=true]').focus({ preventScroll:true }); },
  mission: (d) => requestStart(d.id),
  choose: (d) => requestStart(d.id, true),
  'force-start': (d) => requestStart(d.id, true),
  leader: (d) => leaveDeck(() => {
    profile.leader = d.id;
    saveProfile();
    if (screen === 'collection') draft = [...profile.decks[d.id]];
    const top = scrollY;
    keepFocus(renderScreen);
    // En pantallas angostas la ficha queda arriba de la lista: se sube para verla.
    scrollTo({ top: screen === 'home' && $('screen-home').querySelector('.hero').getBoundingClientRect().bottom < 120 ? 0 : top });
  }),
  'filter-type': (d) => { filter.type = d.id; keepFocus(renderCollection); },
  'filter-trait': (d) => { filter.trait = filter.trait === d.id ? '' : d.id; keepFocus(renderCollection); },
  'filter-owned': () => { filter.owned = !filter.owned; keepFocus(renderCollection); },
  'show-leader': (d) => state && showLeader(d.side),
  power: () => state && playerUsePower(),
  resume: resumeMatch,
  rules: showRules,
  log: () => state?.tutorial ? !busy && startTutorial(state.lesson) : state && showLog(),
  detail: (d) => showDetail(d.card),
  'close-modal': closeModal,
  climb: (d) => { profile.level = d.id; saveProfile(); closeModal(); requestStart(); },
  level: (d) => { profile.level = d.id; saveProfile(); keepFocus(renderScreen); },
  sound: showSound,
  mute: () => { profile.sound = !profile.sound; saveProfile(); renderSoundButton(); syncMusic(); showSound(); playSound('buff'); },
  'cup-draw': () => { profile.cup = drawCup(profile.leader, profile.level); saveProfile(); renderScreen(); scrollTo(0, 0); $('screen-cup').querySelector('.main-button')?.focus({ preventScroll:true }); },
  'cup-new': () => { profile.cup = null; saveProfile(); renderScreen(); scrollTo(0, 0); },
  'cup-play': () => requestStart('cup'),
  'cup-deck': () => { profile.leader = profile.cup.leader; saveProfile(); go('collection'); },
  'cup-quit': () => confirmModal('¿Abandonar el torneo?', 'Se pierde el cuadro. Los sobres que ganaste son tuyos.', 'data-action="cup-quit-yes"', 'Abandonar'),
  'cup-quit-yes': () => { if (loadMatch()?.cup) clearMatch(); profile.cup = null; saveProfile(); go('cup'); },
  march: showMarch,
  'march-next': () => { const last = state; closeModal(); launchMarch(nextMarch(last)); },
  'march-new': () => { profile.march = null; saveProfile(); requestStart('march'); },
  'march-resume': () => requestStart('march'),
  'deck-add': (d) => editDeck(d.id, 1),
  'deck-remove': (d) => editDeck(d.id, -1),
  'deck-styles': showDeckStyles,
  'deck-style': (d) => { draft = suggestDeck(profile.leader, d.id, profile.owned).ids; closeModal(); renderCollection(); showToast(deckChanged() ? `Cargaste «${DECK_STYLES[d.id].name}». Guardalo para usarlo.` : 'Ya estás usando ese mazo.'); },
  'deck-reset': () => { draft = starterDeck(profile.leader); renderCollection(); showToast('Cargaste el mazo inicial. Guardalo para usarlo.'); },
  'deck-save': () => { profile.decks[profile.leader] = [...draft]; const ok = saveProfile(); renderCollection(); showToast(ok ? 'Mazo guardado.' : 'Mazo listo para esta sesión: el navegador no permite guardar.'); },
  'open-pack': tearPack,
  'flip-card': (d) => flipCard(Number(d.id)),
  'flip-all': flipAll,
  skip: skipScene,
  unions: () => myTurn() && showUnions(),
  'pick-union': (d) => { closeModal(); clearPick(); picked = d.set.split(',').map(Number); baseUid = d.base || null; render(); },
  'skip-talk': () => onTap?.(true),
  'replay-talk': () => { closeModal(); talkScene(findMission(state.missionId), state.other).then(showMatchIntro); },
  'preview-power': () => previewPower(profile.leader),
  speed: () => { profile.speed = profile.speed === 'completas' ? 'rapidas' : 'completas'; saveProfile(); renderSpeed(); showToast(`Escenas ${profile.speed === 'completas' ? 'completas' : 'rápidas'}.`); },
  begin: () => { closeModal(); render(); },
  'pick-card': (d) => state && pickCard(Number(d.index)),
  play: (d) => state && playPicked(d.position),
  move: () => state && playerMove(),
  unit: (d) => state && handleUnitClick(d.side, d.uid),
  'attack-hero': () => state && handleHeroClick(),
  cancel: cancelAction,
  strike,
  'end-turn': () => state && endTurn(),
  surrender: () => {
    if (!state || state.gameOver) return;
    if (!myTurn()) return showToast('Esperá a que termine el turno del rival.');
    if (state.tutorial) return go('home');
    confirmModal('¿Rendirte?', state.duel ? `Gana ${state.ai.name}. Si solo quieren dejarlo para después, vuelvan al inicio: queda guardada.` : 'La partida cuenta como derrota y no da recompensa. Si solo querés salir, volvé al inicio: queda guardada.', 'data-action="surrender-yes"', 'Rendirme');
  },
  'surrender-yes': () => { finishMatch('ai'); endMatch(true); },
};

let held = false; // Hubo una pulsación larga: el clic que llega al soltar no debe jugar la carta.
let holdTimer = null;
// Solo cuenta como «afuera» lo que está fuera del rectángulo de la ventana, no su borde interno.
let pressedBackdrop = false;
function onBackdrop(event) {
  if (event.target !== $('modal')) return false;
  const box = $('modal').getBoundingClientRect();
  return event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
}
// Los navegadores solo permiten sonido después de una interacción.
for (const type of ['pointerup', 'keydown']) document.addEventListener(type, () => { if (!music.allowed) { music.allowed = true; if (profile.sound) prepareSound(); syncMusic(); } });
document.addEventListener('visibilitychange', syncMusic);
document.addEventListener('input', (event) => {
  const key = event.target.dataset?.volume;
  if (!key) return;
  profile[key] = Number(event.target.value);
  event.target.nextElementSibling.textContent = profile[key];
  saveProfile();
  syncMusic();
});
document.addEventListener('change', (event) => { if (event.target.dataset?.volume === 'effects') playSound('buff'); });
document.addEventListener('click', (event) => {
  if (held) { held = false; return; }
  if (pressedBackdrop && onBackdrop(event)) return $('modal').dataset.closable === 'true' && closeModal();
  const el = event.target.closest('[data-action]');
  if (el && !el.disabled) ACTIONS[el.dataset.action]?.(el.dataset, el);
});

/** Ver una carta en grande: clic derecho, tecla I o pulsación larga. */
function inspect(target) {
  const el = target.closest?.('[data-card]');
  // No se abre sobre otra ventana, para no reemplazar la de mano inicial.
  if (!el || $('modal').open) return false;
  const unit = state && el.dataset.uid && findUnit(el.dataset.side, el.dataset.uid);
  showDetail(el.dataset.card, unit);
  return true;
}
/** Pasar por encima de un rival, o llegar con el teclado, muestra el cruce. */
const pointAt = (target) => {
  const el = target.closest?.('.unit.targetable[data-side=ai]');
  if (el && chosen && !aiming && myTurn()) aimAt(el.dataset.uid);
};
document.addEventListener('pointerover', (event) => { if (event.pointerType === 'mouse') pointAt(event.target); });
document.addEventListener('focusin', (event) => { if (usingKeyboard) pointAt(event.target); });
addEventListener('resize', () => { fitTable(true); if (aimed) drawAim(); });

// Con la letra del teléfono agrandada la mesa no entra: se compacta hasta que nada queda cortado.
// El paso alcanzado se mantiene durante la partida para que el tablero no cambie de tamaño entre turnos.
function fitTable(fresh) {
  const view = $('screen-game');
  if (fresh) delete view.dataset.fit;
  if (!view.offsetParent || (innerWidth > 680 && innerHeight > 520)) return;
  const table = $('table'), bottom = (e) => e.getBoundingClientRect().bottom;
  const cut = () => Math.max(...[...table.querySelectorAll('.side-status:last-child > *')].map(bottom)) > bottom(table) - table.clientTop + 2;
  const buttons = view.querySelector('.match-buttons'), hand = $('player-hand');
  const low = () => bottom(buttons) + scrollY > innerHeight + 1 || Math.max(...[...hand.children].map(bottom)) > buttons.getBoundingClientRect().top + 12;
  for (let step = +(view.dataset.fit || 0) + 1; step < 4 && (cut() || (step < 3 && low())); step++) view.dataset.fit = step;
  // El texto de la carta elegida, si no entra en su recuadro, va en letra más chica.
  const panel = $('panel'), words = panel.querySelector('.panel-text');
  panel.classList.remove('tight');
  if (!words?.offsetParent) return;
  const text = document.createRange();
  text.selectNodeContents(words);
  if (text.getBoundingClientRect().height > panel.clientHeight) panel.classList.add('tight');
}
document.addEventListener('contextmenu', (event) => {
  if (!event.target.closest?.('[data-card]')) return;
  event.preventDefault();
  if (!held) inspect(event.target);
});
document.addEventListener('pointerdown', (event) => {
  clearTimeout(holdTimer);
  held = false;
  usingKeyboard = false;
  pressedBackdrop = onBackdrop(event);
  if (event.pointerType !== 'mouse') holdTimer = setTimeout(() => { held = inspect(event.target); }, 450);
});
['pointerup', 'pointercancel'].forEach(type => document.addEventListener(type, () => clearTimeout(holdTimer)));

document.addEventListener('keydown', (event) => {
  usingKeyboard = true;
  if (!$('scene').matches('.hidden')) { event.preventDefault(); return event.key === 'Escape' && onTap ? onTap(true) : skipScene(); }
  if (event.ctrlKey || event.metaKey || event.altKey || event.target.matches('textarea, input, select')) return;
  if (event.key.toLowerCase() === 'i') inspect(event.target);
  if ($('modal').open) {
    if (event.key === 'Escape' && $('modal').dataset.closable !== 'true') event.preventDefault();
    return;
  }
  if (event.key === 'Escape') cancelAction();
  if (event.key.toLowerCase() === 'p' && screen === 'game') playerUsePower();
  if (event.key.toLowerCase() === 'e' && screen === 'game') endTurn();
});
$('modal').addEventListener('cancel', (event) => { if ($('modal').dataset.closable !== 'true') event.preventDefault(); });

document.addEventListener('change', (event) => {
  if (event.target.id === 'import-file' && event.target.files[0]) { event.target.files[0].text().then(offerProgress); event.target.value = ''; return; }
  const seat = event.target.dataset.duel;
  if (seat) {
    const other = seat === 'first' ? 'second' : 'first';
    if (duelSetup[other] === event.target.value) duelSetup[other] = duelSetup[seat];
    duelSetup[seat] = event.target.value;
    showDuel();
    return $(`duel-${seat}`).focus();
  }
  if (event.target.id === 'rival') { rivalChoice = event.target.value; $('rival-style').innerHTML = styleNote(rivalChoice); $('rival-style').hidden = !rivalChoice; }
});
document.addEventListener('input', (event) => {
  if (event.target.id !== 'search') return;
  filter.text = event.target.value;
  const at = event.target.selectionStart;
  renderCollection();
  $('search').focus({ preventScroll:true });
  $('search').setSelectionRange(at, at);
});

loadProfile();
announceMedals();
renderScreen();
