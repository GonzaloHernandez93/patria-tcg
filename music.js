'use strict';

// Música de fondo original, en ritmos criollos de 6/8. El juego la toca en el momento, nota por nota,
// con instrumentos grabados (samples-music.js): por eso cambia de tema y de voces sin cortes.
// Cada tema es una lista de compases [acorde, melodía]; la melodía va en corcheas ("E4:2" dura dos, "-:2" es silencio).
const CHORDS = {
  Am:['A2', 'E3', 'A3', 'C4', 'E4'], E7:['E2', 'E3', 'G#3', 'B3', 'D4'], A7:['A2', 'E3', 'G3', 'C#4', 'E4'], Dm:['D3', 'A3', 'D4', 'F4', 'A4'],
  G7:['G2', 'D3', 'G3', 'B3', 'F4'], C:['C3', 'E3', 'G3', 'C4', 'E4'], Em:['E2', 'E3', 'G3', 'B3', 'E4'], B7:['B2', 'D#3', 'A3', 'B3', 'F#4'],
  F:['F2', 'C3', 'A3', 'C4', 'F4'],
  D:['D3', 'A3', 'D4', 'F#4', 'A4'], G:['G2', 'D3', 'G3', 'B3', 'D4'], D7:['D3', 'A3', 'C4', 'F#4', 'A4'],
};
const parseTune = (text) => text.trim().split('\n').map(row => { const [chord, ...notes] = row.trim().split(' '); return [chord, notes.map(n => { const [note, len] = n.split(':'); return [note, Number(len)]; })]; });
// feel: cuánto se estira el final de la frase, cada cuántas corcheas cambia el arco y volumen del acompañamiento.
const TUNES = {
  // Zamba: menús.
  zamba: { eighth:.215, feel:{ sway:.03, slur:6, back:.82 }, leads:['quena', 'guitarra', 'violin'], drums:'zamba', strum:'zamba', bars:parseTune(`
    Am E4:2 A4:1 C5:2 B4:1
    Am A4:4 E4:2
    E7 E4:2 G#4:1 B4:2 A4:1
    E7 G#4:4 E4:2
    E7 E4:2 G#4:1 D5:2 C5:1
    E7 B4:4 G#4:2
    Am C5:2 B4:1 A4:2 G#4:1
    Am A4:6
    A7 E5:2 C#5:1 E5:2 G5:1
    Dm F5:4 D5:2
    G7 D5:2 B4:1 D5:2 F5:1
    C E5:4 C5:2
    Dm F5:2 E5:1 D5:2 A4:1
    Am C5:4 A4:2
    E7 B4:2 C5:1 B4:2 G#4:1
    Am A4:6`),
    second:parseTune(`
    C G5:2 E5:1 G5:2 E5:1
    C E5:4 C5:2
    G7 D5:2 F5:1 E5:2 D5:1
    G7 D5:4 B4:2
    G7 B4:2 D5:1 F5:2 D5:1
    G7 F5:4 D5:2
    C E5:2 D5:1 C5:2 G4:1
    C E5:6
    F F5:2 E5:1 F5:2 A5:1
    C G5:4 E5:2
    Dm F5:2 E5:1 D5:2 A4:1
    Am C5:4 E5:2
    Dm D5:2 E5:1 F5:2 D5:1
    Am E5:4 C5:2
    E7 D5:2 C5:1 B4:2 G#4:1
    Am A4:6`),
    intro:['Am', 'Dm', 'E7', 'Am'], scale:'A B C D E F G' },
  // Marcha: campaña.
  marcha: { eighth:.185, feel:{ sway:0, slur:3, back:.95 }, leads:['quena', 'trompeta', 'guitarra'], drums:'marcha', strum:'marcha', bars:parseTune(`
    G D4:2 G4:1 G4:2 B4:1
    G D5:4 B4:2
    D7 C5:2 A4:1 F#4:2 A4:1
    G G4:4 D4:2
    C E5:2 C5:1 E5:2 G5:1
    G D5:4 B4:2
    D7 C5:2 B4:1 A4:2 F#4:1
    G G4:6
    Em B4:2 E5:1 G5:2 E5:1
    B7 F#5:4 D#5:2
    C E5:2 D5:1 C5:2 E5:1
    G D5:4 B4:2
    C C5:2 E5:1 G5:2 E5:1
    G D5:2 B4:1 G4:3
    D7 A4:2 C5:1 B4:2 A4:1
    G G4:6`),
    second:parseTune(`
    C E5:2 G5:1 E5:2 C5:1
    G D5:4 B4:2
    D7 C5:2 D5:1 C5:2 A4:1
    G B4:4 G4:2
    C E5:2 G5:1 E5:2 C5:1
    G D5:4 G5:2
    D7 F#5:2 E5:1 D5:2 C5:1
    G B4:6
    Em G5:2 F#5:1 E5:2 B4:1
    B7 D#5:4 F#5:2
    Em E5:2 F#5:1 G5:2 E5:1
    D D5:4 A4:2
    C C5:2 D5:1 E5:2 C5:1
    G D5:2 B4:1 G4:2 B4:1
    D7 A4:2 B4:1 C5:2 F#4:1
    G G4:6`),
    intro:['G', 'C', 'D7', 'G'], scale:'G A B C D E F#' },
  // Chacarera: combate.
  chacarera: { eighth:.168, feel:{ sway:0, slur:3, back:.74 }, leads:['violin', 'guitarra', 'quena'], drums:'chacarera', strum:'chacarera', bars:parseTune(`
    Em B4:1 E5:1 G5:1 F#5:1 E5:1 D#5:1
    Em E5:2 B4:2 B4:2
    B7 A4:1 B4:1 D#5:1 F#5:1 E5:1 D#5:1
    B7 F#5:2 D#5:2 B4:2
    B7 B4:1 D#5:1 F#5:1 A5:1 G5:1 F#5:1
    B7 A5:2 F#5:2 D#5:2
    Em G5:1 F#5:1 E5:1 D#5:1 E5:1 F#5:1
    Em E5:4 -:2
    D F#5:2 A5:1 F#5:1 E5:1 D5:1
    G D5:2 B4:2 G4:2
    D A4:1 D5:1 F#5:1 A5:2 F#5:1
    G G5:4 D5:2
    B7 F#5:2 A5:1 G5:1 F#5:1 D#5:1
    Em E5:2 G5:2 B5:2
    B7 A5:1 G5:1 F#5:1 E5:1 D#5:1 F#5:1
    Em E5:4 -:2`),
    second:parseTune(`
    Em G5:2 E5:1 G5:1 F#5:1 E5:1
    Em B4:4 -:2
    D F#5:2 D5:1 F#5:1 E5:1 D5:1
    D A4:4 -:2
    C E5:2 G5:1 E5:1 D5:1 C5:1
    G D5:2 B4:2 G4:2
    B7 A4:1 B4:1 D#5:1 F#5:1 E5:1 D#5:1
    Em E5:4 -:2
    Em B5:2 G5:1 B5:1 A5:1 G5:1
    D A5:2 F#5:2 D5:2
    C G5:2 E5:1 G5:1 F#5:1 E5:1
    B7 F#5:4 D#5:2
    G G5:1 F#5:1 G5:1 D5:2 B4:1
    D F#5:1 E5:1 F#5:1 D5:2 A4:1
    B7 B4:1 D#5:1 F#5:1 A5:1 F#5:1 D#5:1
    Em E5:4 -:2`),
    intro:['Em', 'D', 'B7', 'Em'], scale:'E F# G A B C D', lift:{ quena:1.3 } },
  // Malambo: queda poca resistencia.
  malambo: { eighth:.142, feel:{ sway:0, slur:3, back:.85 }, leads:['guitarra', 'violin', 'guitarra'], drums:'malambo', strum:'chacarera', bars:parseTune(`
    Em E4:1 G4:1 B4:1 E5:1 B4:1 G4:1
    D D4:1 F#4:1 A4:1 D5:1 A4:1 F#4:1
    C C4:1 E4:1 G4:1 C5:1 G4:1 E4:1
    B7 B3:1 D#4:1 F#4:1 B4:1 A4:1 F#4:1
    Em E5:1 B4:1 G4:1 E5:1 G5:1 E5:1
    D D5:1 A4:1 F#4:1 D5:1 F#5:1 D5:1
    C C5:1 G4:1 E4:1 C5:1 E5:1 C5:1
    B7 B4:2 D#5:2 F#5:2`),
    second:parseTune(`
    Em E5:1 G5:1 E5:1 B4:1 E5:1 G5:1
    D F#5:1 D5:1 A4:1 D5:1 F#5:1 A5:1
    C G5:1 E5:1 C5:1 E5:1 G5:1 E5:1
    B7 F#5:2 D#5:2 B4:2
    Em B4:1 E5:1 B4:1 G5:1 F#5:1 E5:1
    D A4:1 D5:1 A4:1 F#5:1 E5:1 D5:1
    C G4:1 C5:1 G4:1 E5:1 D5:1 C5:1
    B7 B4:2 F#4:2 B4:2`),
    intro:['Em', 'B7'], scale:'E F# G A B C D', lift:{ violin:1.3 } },
};
// Golpes por compás, en corcheas: [instrumento, momento, volumen].
const DRUMS = {
  zamba: [['bombo', 0, .5], ['aro', 2, .22], ['bombo', 3, .75], ['bombo', 5, .5]],
  chacarera: [['aro', 0, .3], ['aro', 1, .2], ['bombo', 2, .9], ['aro', 3, .3], ['bombo', 4, .8], ['aro', 5, .2]],
  malambo: [['bombo', 0, .9], ['aro', 1, .3], ['bombo', 2, .6], ['bombo', 3, .9], ['aro', 4, .35], ['bombo', 5, .7]],
  marcha: [['bombo', 0, .8], ['caja', 2, .3], ['caja', 3, .55], ['caja', 4, .22], ['caja', 5, .35]],
};
// Repique que cierra algunas frases.
const FILLS = {
  zamba: [['aro', 4, .2], ['bombo', 4.5, .35]], chacarera: [['aro', 4.5, .22], ['bombo', 5, .55]],
  malambo: [['aro', 3.5, .3], ['bombo', 4.5, .5]], marcha: [['caja', 4.5, .22], ['caja', 5.5, .32]],
};
const STRUMS = {
  // La zamba alterna arpegio y rasguido suave.
  zamba: (hit, bar) => bar % 2
    ? (hit(0, 0, .6), hit(2, 1, .28), [2, 3, 4].forEach((s, i) => hit(s, 2 + i * .07, .3)), hit(1, 3, .5), [4, 3, 2].forEach((s, i) => hit(s, 4 + i * .07, .24)), [2, 3, 4].forEach((s, i) => hit(s, 5 + i * .07, .28)))
    : [0, 2, 3, 4, 3, 2].forEach((string, i) => hit(string, i, i ? [.3, .34, .42, .32, .26][i - 1] : .6)),
  marcha: (hit) => { hit(0, 0, .6); [2, 3, 4].forEach((s, i) => { hit(s, 2 + i * .05, .25); hit(s, 5 + i * .05, .25); }); hit(1, 3, .5); },
  chacarera: (hit) => { hit(0, 0, .7); [[1, .16], [2, .34], [4, .34], [5, .18]].forEach(([at, v]) => [1, 2, 3, 4].forEach((s, i) => hit(s, at + (at % 2 ? 4 - i : i) * .06, v))); },
};

const frequencyOf = (note) => {
  const [, name, octave] = note.match(/^([A-G]#?)(\d)$/);
  return 440 * 2 ** (['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'].indexOf(name) / 12 + Number(octave) - 4 - 9 / 12);
};

const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
/** La nota siguiente de la escala, hacia arriba: para los adornos. */
function noteAbove(name, scale) {
  const at = NAMES.indexOf(name.slice(0, -1)) + Number(name.at(-1)) * 12, steps = scale.split(' ');
  for (const up of [1, 2, 3]) if (steps.includes(NAMES[(at + up) % 12])) return NAMES[(at + up) % 12] + Math.floor((at + up) / 12);
}

/** Dónde está el compás `index`: introducción, primera parte o segunda, y qué instrumento canta. */
function placeOf(tune, index) {
  if (index < tune.intro.length) return { intro:true, spot:index, bars:tune.intro.map(chord => [chord, [['-', 6]]]), voice:tune.leads[0] };
  let spot = index - tune.intro.length, turn = 0;
  for (;; turn++) {
    const bars = turn % 2 ? tune.second : tune.bars;
    if (spot < bars.length) return { spot, bars, voice:tune.leads[turn % tune.leads.length], turn };
    spot -= bars.length;
  }
}

/** Banda: toca un compás en el momento indicado, con las grabaciones de `bank`. */
function createBand(ctx, output, destination, bank) {
  const room = ctx.createConvolver(), wet = ctx.createGain();
  const tail = ctx.createBuffer(2, Math.ceil(ctx.sampleRate * 1.4), ctx.sampleRate);
  for (const channel of [0, 1]) { const d = tail.getChannelData(channel); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 4 * .5; }
  room.buffer = tail;
  wet.gain.value = .3;
  output.connect(room).connect(wet).connect(destination);

  /** Cada instrumento en su lugar: guitarra a la izquierda, voz a la derecha, percusión al medio. */
  const seats = new Map();
  function seat(bus, side) {
    if (!seats.has(bus)) { seats.clear(); seats.set(bus, {}); }
    return seats.get(bus)[side] ||= (() => { const p = ctx.createStereoPanner(); p.pan.value = side; p.connect(bus); return p; })();
  }
  /** Toca una toma. Con `until`, la apaga desde ese momento en `fade` segundos. */
  function sound(take, at, volume, out, speed = 1, until, fade = .08) {
    const s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = take.sound;
    s.playbackRate.value = speed;
    g.gain.setValueAtTime(volume, at);
    s.connect(g).connect(out);
    s.start(at, take.from);
    if (until) { g.gain.setValueAtTime(volume, until); g.gain.linearRampToValueAtTime(0, until + fade); s.stop(until + fade); }
  }
  // Nadie toca dos veces igual: un poco de aire en el tiempo y en la fuerza.
  const late = (most = .006) => Math.random() * most, force = () => .92 + Math.random() * .16;
  function pluck(name, at, volume, out, until, fade) {
    const frequency = frequencyOf(name), [base, take] = nearest(bank.guitarra, frequency);
    sound(take, at, volume, out, frequency / base, until, fade);
  }
  const any = (...names) => bank[names[Math.floor(Math.random() * names.length)]];
  const drum = {
    bombo: (at, v, out) => { sound(bank.leguero, at, v * .55, out); sound(bank.parche, at, v * .25, out, .8); },
    aro: (at, v, out) => sound(any('aro1', 'aro2'), at, v * .6, out, .95 + Math.random() * .1),
    caja: (at, v, out) => sound(any('tambor1', 'tambor2'), at, v * .5, out),
  };

  /** Nota de viento o de arco. Ligada, entra por encima de la anterior y sin ataque propio; las largas crecen y se apagan. */
  const WIND = { quena: .62, violin: .76, trompeta: .33 };
  function sing(voice, name, at, length, v, out, slurred, last) {
    const frequency = frequencyOf(name), [base, take] = nearest(bank[voice], frequency), speed = frequency / base;
    const s = ctx.createBufferSource(), g = ctx.createGain(), peak = v * WIND[voice], end = at + length;
    const join = Math.min(.05, length * .35); // Cuánto se pisan dos notas ligadas.
    const skip = slurred ? .18 : voice === 'violin' ? .03 : 0;
    s.buffer = take.sound;
    s.playbackRate.value = speed;
    if (slurred) { g.gain.setValueAtTime(0, at - join); g.gain.linearRampToValueAtTime(peak * .92, at + join * .2); }
    else { g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(peak * .95, at + .02); }
    if (length > .3) { g.gain.linearRampToValueAtTime(peak * 1.1, at + length * .45); g.gain.linearRampToValueAtTime(peak * (last ? .7 : .92), end - join * .2); }
    else g.gain.linearRampToValueAtTime(peak * .92, end - join * .2);
    const gone = last ? end + .12 : end + join;
    g.gain.linearRampToValueAtTime(0, gone);
    s.connect(g).connect(out);
    s.start(slurred ? at - join : at, take.from + skip);
    s.stop(gone);
  }
  /** Segunda voz de la guitarra: la nota del acorde que queda una tercera, cuarta o sexta por debajo. */
  const second = (name, chord) => {
    const top = frequencyOf(name);
    for (const gap of [3, 4, 5, 8, 9]) {
      const note = CHORDS[chord].find(n => { const d = 12 * Math.log2(top / frequencyOf(n)) - gap; return Math.abs(d - 12 * Math.round(d / 12)) < .1; });
      if (note) return top / 2 ** (gap / 12);
    }
    return 0;
  };

  return function playBar(tune, index, at, bus) {
    const { feel } = tune, { intro, spot, bars, voice, turn } = placeOf(tune, index);
    const [chord, melody] = bars[spot];
    const middle = seat(bus, 0), left = seat(bus, -.3), right = seat(bus, .18);
    // Frases de cuatro compases: crecen hasta el tercero y descansan en el cuarto, que en la zamba se estira apenas.
    const phrase = spot % 4, swell = [.9, 1, 1.1, .94][phrase];
    const eighth = tune.eighth * (phrase === 3 ? 1 + feel.sway : 1);
    const end = at + 6 * eighth;
    // En la introducción la guitarra arranca sola. Después, los golpes suaves van y vienen y algunas frases cierran con un repique.
    const beats = intro && spot < tune.intro.length / 2 ? [] : DRUMS[tune.drums].filter(([, , v]) => v >= .3 || Math.random() > .2);
    const fill = phrase === 3 && (intro || spot % 8 === 7 || Math.random() < .3) ? FILLS[tune.drums] : [];
    [...beats, ...fill].forEach(([name, when, v]) => drum[name](at + when * eighth + late(), v * feel.back * swell * force(), middle));
    // La guitarra apaga las cuerdas al cambiar de acorde.
    STRUMS[tune.strum]((string, when, v) => pluck(CHORDS[chord][string], at + when * eighth + late(), v * .42 * feel.back * swell * force(), left, end, .12), spot);

    // Quien canta no va clavado al tiempo: se adelanta o se demora un poco en cada nota, y vuelve al empezar el compás.
    const drift = melody.map((_, i) => i && (Math.random() * .9 - .25) * eighth * .09);
    drift.push(0);
    let when = 0, previous = spot ? bars[spot - 1][1].at(-1) : ['-'];
    melody.forEach(([name, length], i) => {
      const start = at + when * eighth + drift[i], last = i === melody.length - 1;
      if (name !== '-') {
        const accent = when === 0 ? 1.06 : when === 3 ? 1.02 : .95, v = swell * accent * (tune.lift?.[voice] || 1);
        const span = length * eighth + drift[i + 1] - drift[i];
        // Apoyatura: un roce con la nota de arriba en algunas notas largas. En la primera vuelta la melodía va limpia.
        const grace = length >= 3 && turn > 1 && Math.random() < .4 && noteAbove(name, tune.scale);
        if (voice === 'guitarra') {
          const long = span;
          if (grace) pluck(grace, start - .07, .38 * v, right, start + .01, .04);
          pluck(name, start + late(), .68 * v * force(), right, start + long + .1, .25);
          const under = length > 1 && second(name, chord);
          if (under) { const [base, take] = nearest(bank.guitarra, under); sound(take, start + .012 + late(), .34 * v, right, under / base, start + long + .1, .25); }
        } else {
          // Respira al empezar cada frase, después de un silencio y al repetir la nota; lo demás va ligado.
          const breath = (phrase === 0 && when === 0 && spot % 8 === 0) || previous[0] === '-' || previous[0] === name || (previous[1] >= 4 && when === 0);
          const stroke = voice === 'violin' && feel.slur === 3 && when % 3 === 0 && length < 3; // Cambio de arco.
          const next = last ? bars[(spot + 1) % bars.length][1][0][0] : melody[i + 1][0];
          const rest = next === '-' || next === name || (last && length >= 4) || (last && (spot + 1) % 8 === 0);
          if (grace) { sing(voice, grace, start, .075, v * .85, right, !breath, false); sing(voice, name, start + .075, span * (rest ? .94 : 1) - .075, v, right, true, rest); }
          else sing(voice, name, start, span * (rest ? .94 : 1), v, right, !breath && !stroke, rest);
          if (stroke && !breath) { const f = frequencyOf(name), [base, take] = nearest(bank.arco, f); sound(take, start, .16 * v, right, f / base, start + .1, .08); }
        }
      }
      when += length;
      previous = [name, length];
    });
    return 6 * eighth;
  };
}

const music = { band:null, loading:null, master:null, name:'', bus:null, bar:0, next:0, timer:null, allowed:false };

/** Elige el tema según la pantalla y la partida. */
function musicTheme() {
  if (screen === 'campaign') return 'marcha';
  if (screen !== 'game' || !state) return 'zamba';
  return !state.gameOver && Math.min(state.player.health, state.ai.health) <= 2500 ? 'malambo' : 'chacarera';
}

async function loadBand() {
  await prepareSound();
  return { ...await loadSamples(audio, BAND_SAMPLES, BAND_NOTES), trompeta: effects.bank.trompeta };
}

/** Ajusta la música a lo que está pasando. Solo suena después de la primera interacción, como piden los navegadores. */
function syncMusic() {
  if (!music.allowed) return;
  try {
    const on = profile.sound && profile.music > 0 && !document.hidden;
    if (!on) return stopMusic();
    // La primera vez hay que decodificar los instrumentos; cuando están, se vuelve a llamar.
    if (!music.bank) {
      music.loading ||= loadBand().then(bank => { music.bank = bank; syncMusic(); }, () => {});
      return;
    }
    if (audio.state === 'suspended') audio.resume().catch(() => {});
    if (!music.master) {
      music.master = audio.createGain();
      const limiter = audio.createDynamicsCompressor();
      music.mix = audio.createGain();
      music.mix.connect(music.master);
      music.band = createBand(audio, music.mix, music.master, music.bank);
      music.master.connect(limiter).connect(audio.destination);
    }
    music.master.gain.setTargetAtTime(profile.music / 100 * .8, audio.currentTime, .1);
    const theme = musicTheme();
    if (theme !== music.name) {
      fadeBus();
      music.name = theme;
      music.bar = 0;
      music.next = audio.currentTime + (music.bus ? .5 : .1);
      music.bus = audio.createGain();
      music.bus.connect(music.mix);
    }
    if (!music.timer) music.timer = setInterval(tickMusic, 120);
    tickMusic();
  } catch { /* Sin audio disponible. */ }
}
function fadeBus() {
  const old = music.bus;
  if (!old) return;
  old.gain.setTargetAtTime(0, audio.currentTime, .15);
  setTimeout(() => old.disconnect(), 1200);
}
/** Baja la música un momento, para que se oiga un efecto importante. */
function duckMusic(seconds) {
  if (!music.mix) return;
  const { gain } = music.mix, now = audio.currentTime;
  gain.cancelScheduledValues(now);
  gain.setTargetAtTime(.45, now, .04);
  gain.setTargetAtTime(1, now + seconds, .35);
}
function stopMusic() {
  clearInterval(music.timer);
  fadeBus();
  Object.assign(music, { timer:null, bus:null, name:'' });
}
function tickMusic() {
  if (!music.bus) return;
  if (music.next < audio.currentTime) music.next = audio.currentTime + .05; // La pestaña estuvo frenada.
  while (music.next < audio.currentTime + .6) music.next += music.band(TUNES[music.name], music.bar++, music.next, music.bus);
}
