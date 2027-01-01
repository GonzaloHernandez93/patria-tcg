'use strict';

// Efectos de sonido armados con grabaciones reales (samples.js) y una sala corta alrededor.

/** Cada efecto: [volumen, ...capas]. Capa: [grabación, momento, volumen, velocidad, corte]. «a|b» elige una al azar; «arpa:392» toca esa nota. */
const KIT = {
  // Cartas
  pick: [0.63, ['slide1|slide2|slide3', 0, .7, 1.25]],
  draw: [0.49, ['slide1|slide3', 0, .8], ['slide2|slide4', .09, .7]],
  play: [0.6, ['slide4', 0, .4, 1.2], ['place1|place2|place3', .07, 1], ['thud2', .09, .35, .9]],
  set: [0.31, ['page1|page2', 0, .6, 1.1], ['place1|place3', .3, .9, .85], ['thud1', .31, .5, .75]],
  turn: [0.38, ['tap1', 0, .9], ['tap2', .11, .8], ['caja1', .22, .4], ['bombo2', .22, .35]],
  pack: [0.49, ['pack', 0, 1], ['slide4', .5, .6], ['slide1', .58, .5]],
  // Combate
  sable: [0.33, ['knife1|knife2', 0, 1, 1.05], ['anvil2', .1, .22, 1.3, .5], ['cloth2', 0, .3, 1.2]],
  lanza: [0.32, ['cloth1', 0, .7, 1.25], ['chop2', .12, .9, .85], ['punch1|punch2', .12, .8, .9]],
  pluma: [0.52, ['pencil', 0, .8, 1.5, .22], ['page1|page2', .13, .9, 1.5]],
  attack: [0.34, ['cloth2', 0, .9, 1.2], ['punch1|punch2', .1, .7], ['chop2', .1, .6]],
  block: [0.69, ['anvil1|anvil2', 0, .5, .9, .6], ['draw', .02, .45, 1.1], ['chop1', 0, .7]],
  hero: [0.56, ['punch1|punch2', 0, .9, .8], ['bombo1', 0, .9], ['chop2', 0, .8, .9], ['cloth1', .03, .5]],
  cannon: [1, ['gun', 0, 1, .55], ['bombo1', 0, 1, .7], ['thunder', .08, .5, .9]],
  gallop: [0.34, ...[0, .09, .2, .36, .45, .56].flatMap((t, i) => [['thud1|thud2', t, i % 3 === 2 ? .9 : .6, .72 + (i % 3) * .07], ['grass1|grass2', t, .5, .8]])],
  steps: [0.34, ...[0, .11, .22, .33].flatMap((t, i) => [['grass1|grass2', t, .7, .85], ['thud2', t, .3, .7 + (i % 2) * .08]])],
  wind: [0.14, ['cloth1', 0, .6, 1.1], ['wind', 0, .8, 1.5, .5]],
  death: [0.28, ['punch1', 0, .6, .75], ['cloth1', .05, .8, .8], ['thud1', .32, 1, .55], ['bombo2', .32, .5, .8]],
  stamp: [1, ['close', 0, 1, .8], ['chop2', 0, .9, .8]],
  trap: [0.43, ['redoble', 0, .55, 1.1, .36], ['caja2', .34, .6], ['bombo1', .34, .8], ['corno:220', .34, .5, 1, .6], ['corno:311', .34, .5, 1, .6]],
  drum: [0.73, ['bombo1', 0, 1], ['caja1', .17, .4], ['caja1', .25, .6]],
  roar: [0.28, ['roar', 0, 1, .95]],
  // Señales y poderes
  heal: [0.14, ['arpa:294', 0, .7], ['arpa:392', .09, .7], ['arpa:494', .18, .8], ['arpa:587', .27, .9]],
  buff: [0.13, ['tap1', 0, .3], ['arpa:392', 0, .8, 1, .5], ['arpa:587', .09, 1, 1, .8]],
  weaken: [0.15, ['arpa:311', 0, .8, 1, .5], ['arpa:233', .13, .9, 1, .9], ['timbal', .13, .5]],
  rise: [0.12, ['cloth1', 0, .5, .8], ...[196, 247, 294, 392].map((f, i) => [`arpa:${f}`, i * .07, .6, 1, .8])],
  power: [0.39, ['redoble', 0, .4, 1, .32], ['trompeta:294', 0, .4, 1, .2], ['trompeta:392', .16, .4, 1, .2], ['trompeta:587', .32, .5, 1, .6], ['timbal', .32, .9], ['caja2', .32, .5]],
  union: [0.39, ['arpa:262', 0, .6], ['arpa:392', .08, .6], ['arpa:523', .16, .7], ['corno:262', .24, .5, 1, .9], ['corno:330', .24, .4, 1, .9], ['corno:196', .24, .5, 1, .9], ['timbal', .24, .7], ['platillo', .24, .15]],
  horn: [0.3, ['trompeta:294', 0, .7, 1, .17], ['trompeta:392', .15, .7, 1, .17], ['trompeta:494', .3, .8, 1, .6]],
  chime: [0.29, ['glock:1175', 0, .6], ['glock:1480', .08, .6], ['glock:1760', .16, .7]],
  legend: [0.53, ['redoble', 0, .5, 1, .42], ['trompeta:392', 0, .5, 1, .17], ['trompeta:523', .2, .5, 1, .17], ['trompeta:659', .4, .5, 1, 1], ['trompeta:392', .4, .4, 1, 1], ['corno:262', .4, .5, 1, 1.1], ['bombo1', .4, .9], ['platillo', .4, .35], ['glock:1568', .55, .2], ['glock:2093', .68, .2]],
  bell: [0.33, ['bell', 0, 1], ['bell', .4, .9], ['bell', .8, .9]],
  chalk: [0.25, ['pencil', 0, 1, 1.15, .4]],
  piano: [0.19, ...[523, 659, 784, 659, 880, 784].map((f, i) => [`piano:${f}`, i * .11, .8, 1, i === 5 ? .9 : .4])],
  // Los diálogos suenan a pluma sobre papel: más aguda la del jugador, más grave la del rival.
  sayA: [0.21, ['pencil', 0, .9, 1.2, .34]],
  sayB: [0.17, ['pencil', 0, .9, .85, .38]],
  win: [0.47, ['trompeta:392', 0, .5, 1, .17], ['trompeta:392', .18, .4, 1, .1], ['trompeta:523', .32, .5, 1, .2], ['trompeta:659', .55, .6, 1, 1.1], ['trompeta:392', .55, .4, 1, 1.1], ['corno:262', .55, .5, 1, 1.3], ['caja1', 0, .4], ['caja1', .18, .3], ['caja1', .32, .4], ['redoble', .36, .4, 1, .2], ['bombo1', .55, 1], ['platillo', .55, .4]],
  lose: [0.24, ['corno:220', 0, .7, 1, .5], ['corno:208', .42, .7, 1, .5], ['corno:165', .84, .9, 1, 1.3], ['bombo2', 0, .5], ['bombo2', .84, .8]],
};

/** Decodifica las grabaciones. Devuelve { nombre: { sound, from }, instrumento: [[frecuencia, { sound, from }]] }. */
async function loadSamples(ctx, single, notes) {
  const open = async (text) => {
    const sound = await ctx.decodeAudioData(Uint8Array.from(atob(text), c => c.charCodeAt(0)).buffer);
    // El MP3 agrega un silencio al principio: se saltea para que el golpe caiga junto con la animación.
    const data = sound.getChannelData(0), from = Math.max(0, data.findIndex(x => Math.abs(x) > .02) - 40);
    return { sound, from: from / sound.sampleRate };
  };
  const bank = {};
  await Promise.all([
    ...Object.entries(single).map(async ([name, text]) => { bank[name] = await open(text); }),
    ...Object.entries(notes).map(async ([name, list]) => { bank[name] = await Promise.all(list.map(async ([f, text]) => [f, await open(text)])); }),
  ]);
  return bank;
}

/** La grabación más cercana a una nota: [frecuencia grabada, toma]. */
const nearest = (list, note) => list.reduce((a, b) => Math.abs(Math.log(b[0] / note)) < Math.abs(Math.log(a[0] / note)) ? b : a);

/** Prepara los efectos para un contexto de audio. Devuelve (nombre, momento) => … */
function createEffects(ctx, output, bank) {
  // Sala: una cola breve, para que todo suene en el mismo lugar.
  const room = ctx.createConvolver(), wet = ctx.createGain(), send = ctx.createGain();
  const tail = ctx.createBuffer(2, Math.ceil(ctx.sampleRate * .9), ctx.sampleRate);
  for (const channel of [0, 1]) { const d = tail.getChannelData(channel); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3.5; }
  room.buffer = tail;
  wet.gain.value = .1;
  send.connect(room).connect(wet).connect(output);
  return (name, at) => {
    const [level, ...layers] = KIT[name];
    for (const [source, delay, volume, speed = 1, cut] of layers) {
      const options = source.split('|');
      const [id, note] = options[Math.floor(Math.random() * options.length)].split(':');
      const [base, take] = note ? nearest(bank[id], note) : [1, bank[id]];
      const s = ctx.createBufferSource(), g = ctx.createGain(), start = at + delay;
      s.buffer = take.sound;
      // Cada golpe suena apenas distinto; las notas no, para no desafinar.
      s.playbackRate.value = note ? note / base : speed * (.96 + Math.random() * .08);
      g.gain.setValueAtTime(level * volume, start);
      s.connect(g).connect(output);
      g.connect(send);
      s.start(start, take.from);
      if (cut) { g.gain.setValueAtTime(level * volume, start + cut * .7); g.gain.linearRampToValueAtTime(0, start + cut); s.stop(start + cut); }
    }
  };
}

let audio = null;
const effects = { play:null, bank:null, bus:null, loading:null, last:{} };
// La música baja un momento para dejar lugar a estos.
const LOUD = { cannon:.9, legend:1.4, win:1.8, lose:1.9, power:.8, union:.8, bell:1 };

/** Deja listas las grabaciones. Se llama con la primera interacción. */
function prepareSound() {
  return effects.loading ||= (async () => {
    audio = audio || new AudioContext();
    effects.bus = audio.createGain();
    effects.bus.connect(audio.createDynamicsCompressor()).connect(audio.destination);
    effects.bank = await loadSamples(audio, SAMPLES, NOTES);
    effects.play = createEffects(audio, effects.bus, effects.bank);
  })().catch(() => {}); // Sin audio disponible: el juego sigue en silencio.
}

async function playSound(name) {
  if (!profile.sound || !profile.effects) return;
  const asked = performance.now();
  await prepareSound();
  if (!effects.play || performance.now() - asked > 400) return; // Un efecto que llega tarde confunde más que el silencio.
  try {
    if (audio.state === 'suspended') audio.resume().catch(() => {});
    const now = audio.currentTime;
    if (now - (effects.last[name] ?? -1) < .03) return; // Dos iguales a la vez solo suman volumen.
    effects.last[name] = now;
    effects.bus.gain.value = profile.effects / 100;
    effects.play(name, now + .005);
    if (LOUD[name]) duckMusic(LOUD[name]);
  } catch { /* Sin audio disponible. */ }
}
