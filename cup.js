'use strict';

// Torneo de ocho: eliminación directa. Vive en profile.cup:
// { leader, level, seats: 8 ids, rounds: [[{ id, health }…], …], live }
// Cada elemento de `rounds` guarda a quienes ganaron esa ronda y con cuánta resistencia terminaron.
// `live`: el duelo de la ronda ya empezó; si se empieza otra partida en su lugar, se pierde.
const CUP_ROUNDS = ['Cuartos de final', 'Semifinal', 'Final'];
const CUP_PACKS = 3; // Sobres de más por ganar el torneo.
const CUP_LEVELS = { facil:['facil', 'facil', 'normal'], normal:['facil', 'normal', 'normal'], dificil:['normal', 'normal', 'dificil'], leyenda:['dificil', 'dificil', 'leyenda'] };

/** Sortea un cuadro nuevo con el protagonista y siete rivales. */
function drawCup(leader, level) {
  const rivals = shuffle(LEADER_IDS.filter(id => id !== leader)).slice(0, 7);
  return { leader, level, seats: shuffle([leader, ...rivals]), rounds: [], live: false };
}
const cupEntrants = (cup, round = cup.rounds.length) => round ? cup.rounds[round - 1].map(w => w.id) : cup.seats;
const cupChampion = (cup) => cup.rounds[2]?.[0].id || null;
const cupLevel = (cup) => CUP_LEVELS[cup.level][cup.rounds.length];
/** Próximo rival, o null si ya no queda ninguno. */
function cupRival(cup) {
  if (cupChampion(cup)) return null;
  const list = cupEntrants(cup);
  const at = list.indexOf(cup.leader);
  return at < 0 ? null : list[at % 2 ? at - 1 : at + 1];
}

/** Los demás duelos también se juegan: la IA maneja a los dos lados, sin mostrarlo. */
function playBout(a, b, level) {
  const [first, second] = Math.random() < .5 ? [a, b] : [b, a];
  const kept = state;
  try {
    createMatch(first, { deck: aiDeckFor(first, level, level !== 'facil' && STYLE_OF[first]), rival: second, level });
    for (let turn = 0, side = 'player'; !state.gameOver && turn < 80; turn++) {
      for (let n = 0, action; n < 40 && !state.gameOver && (action = aiNextAction(side, level)); n++) if (!applyAction(side, action)) break;
      if (state.gameOver) break;
      side = otherSide(side);
      startTurn(side);
    }
    const side = state.winner || (state.player.health >= state.ai.health ? 'player' : 'ai');
    return { id: getSide(side).leader, health: Math.max(1, getSide(side).health) };
  } finally { state = kept; }
}

/** Cierra la ronda: anota el duelo propio y juega los otros. Si quedaste afuera, se juega hasta la final. */
function advanceCup(cup, won, health) {
  const rival = cupRival(cup);
  const mine = { id: won ? cup.leader : rival, health };
  cup.live = false;
  do {
    const list = cupEntrants(cup);
    const level = cupLevel(cup);
    cup.rounds.push(Array.from({ length: list.length / 2 }, (_, i) => {
      const [a, b] = list.slice(i * 2, i * 2 + 2);
      return a === cup.leader || b === cup.leader ? mine : playBout(a, b, level);
    }));
  } while (!won && !cupChampion(cup));
}

/** Otra partida ocupó el lugar del duelo del torneo: cuenta como derrota. */
function forfeitCup() {
  if (!profile.cup?.live) return;
  advanceCup(profile.cup, false, MAX_HEALTH);
  saveProfile();
}

/** Revisa un torneo guardado; si algo no cierra, se descarta entero. */
function sanitizeCup(cup) {
  const leaders = (list, size) => Array.isArray(list) && list.length === size && list.every(id => Object.hasOwn(LEADERS, id));
  if (!cup || !leaders(cup.seats, 8) || new Set(cup.seats).size !== 8 || !cup.seats.includes(cup.leader)) return null;
  if (!Object.hasOwn(CUP_LEVELS, cup.level) || !Array.isArray(cup.rounds) || cup.rounds.length > 3) return null;
  const clean = { leader: cup.leader, level: cup.level, seats: [...cup.seats], rounds: [], live: cup.live === true };
  for (const round of cup.rounds) {
    const list = cupEntrants(clean);
    if (!Array.isArray(round) || !leaders(round.map(w => w?.id), list.length / 2)) return null;
    if (!round.every((w, i) => list.slice(i * 2, i * 2 + 2).includes(w.id) && Number.isInteger(w.health) && w.health > 0 && w.health <= MAX_HEALTH)) return null;
    clean.rounds.push(round.map(({ id, health }) => ({ id, health })));
  }
  // Un cuadro a medias solo tiene sentido si todavía se sigue en carrera.
  if (!cupChampion(clean) && !cupEntrants(clean).includes(clean.leader)) return null;
  if (cupChampion(clean)) clean.live = false;
  return clean;
}
