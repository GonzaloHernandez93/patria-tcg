'use strict';

// La forma de cada cabeza. Los rasgos se dibujan de frente y con medidas comunes; acá se deforma todo junto (cara, pelo, barba y sombrero)
// para que cada persona tenga su ancho, su largo, su mandíbula y su manera de ponerse frente al pintor.

// ancho · alto · mandíbula · frente · ojos · nariz (ancho) · nariz (largo) · boca, en porcentaje; giro (hacia dónde mira) · cabeceo · separación de los ojos · altura de las cejas.
// Los que tienen retrato de época siguen sus proporciones. Los demás las sacan de su nombre, siempre iguales.
const BUILDS = {
  loreto:'97 101 98 102 98 94 105 94 5 0 0 .4',
  delfina:'96 101 97 101 102 92 102 94 -5 0 0 .6',
  moro:'99 101 98 102 98 96 102 98 -4 0 0 0',
  chapanay:'101 99 101 98 98 102 100 96 -4 0 0 0',
  sanmartin:'103 99 106 100 104 110 112 98 7 0 0 0', belgrano:'98 101 98 102 106 96 108 98 6 0 0 .6', guemes:'95 105 98 96 96 100 108 100 4 0 -.5 -1', azurduy:'97 104 98 103 93 100 112 90 -7 0 0 0', brown:'111 97 114 107 90 106 100 88 3 0 1 0', artigas:'97 103 95 100 90 106 110 96 6 .5 0 -.6',
  lopez:'98 103 98 103 92 104 106 98 6 0 0 0', quiroga:'99 102 95 95 112 104 106 106 -4 2 0 -1.6', paz:'99 101 100 105 92 98 108 98 5 0 .5 .5', rosas:'103 99 104 101 96 96 99 90 -5 0 .5 0', sarmiento:'103 102 102 100 92 100 102 100 6 .5 0 0', urquiza:'101 102 103 102 92 104 108 100 3 0 .6 -.5',
  macacha:'100 99 100 99 104 94 97 98 -5 0 .5 .6', remedios:'105 98 102 105 104 114 92 112 4 0 1 0', mariquita:'94 102 87 100 108 87 100 92 -5 1 0 1.6', ares:'99 100 108 96 90 103 102 98 -3 0 0 -1', moreno:'97 101 98 102 102 98 104 98 6 0 0 0', saavedra:'94 106 91 109 86 104 117 88 1 0 0 0',
  mitre:'94 106 93 107 90 95 111 88 5 0 0 0', alberdi:'95 103 98 103 94 98 106 94 6 0 0 0', rivadavia:'104 99 104 102 102 98 102 92 4 0 0 1', lavalle:'100 101 97 104 102 91 104 92 -5 0 1 0', dorrego:'98 100 98 100 100 94 104 96 6 -1 0 .5', mansilla:'98 102 103 97 96 104 109 96 5 0 0 0',
  bustos:'103 100 104 99 94 106 107 102 4 0 0 -.5', cabral:'104 97 104 103 106 110 94 110 -5 -1 .5 1', falucho:'101 102 108 98 98 116 98 112 3 -1 1 0', penaloza:'101 100 102 100 94 104 102 98 -4 0 .5 0', chacha:'98 101 100 99 94 102 104 96 4 0 0 0', camila:'96 101 96 103 104 88 98 90 -5 0 0 .6',
  paula:'96 101 95 101 94 98 102 92 5 1 0 .6', calfucura:'102 101 102 98 88 104 110 102 -3 0 .5 -.5', esteban:'92 105 90 108 102 94 106 96 -6 1 0 0', monteagudo:'95 103 90 103 106 104 104 104 -6 -1 0 1', gorriti:'96 103 97 102 94 94 108 94 5 0 0 0', manso:'102 100 102 102 90 100 104 96 -4 0 .6 0',
};
/** Medidas propias de quien no tiene las suyas anotadas. */
function buildFrom(text) {
  let n = 11;
  for (const ch of text) n = (n * 31 + ch.charCodeAt(0)) >>> 0;
  const next = () => ((n = (n * 1103515245 + 12345) >>> 0) >>> 8) / 16777216;
  const near = (reach) => (next() + next() - 1) * reach;
  const wide = near(13), side = next() < .5 ? -1 : 1;
  return [100 + wide, 100 - wide * .35 + near(5), 100 + wide * .6 + near(16), 100 + near(9), 98 + near(16), 102 + near(18), 104 + near(14), 99 + near(18), side * (2.500 + next() * 4.500), near(1.800), near(1.500), near(1.800)];
}
function buildOf(o, chin) {
  const id = Object.keys(PEOPLE).find(x => PEOPLE[x] === o);
  const v = id && BUILDS[id] ? BUILDS[id].split(' ').map(Number) : buildFrom(id || JSON.stringify(o));
  const [wide, tall, jaw, brow, eyes, noseWide, noseLong, mouth] = v.slice(0, 8).map(x => x / 100), [turn, nod, gap, lift] = v.slice(8);
  return { wide, tall, jaw:chin === 'afilada' ? Math.max(.99, jaw) : jaw, brow, eyes, noseWide, noseLong, mouth, turn, nod, gap, lift };
}

const ease = (t) => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
/** Lleva un punto de la cabeza común a la cabeza de esta persona. Lo que está más cerca del espectador se corre más: así gira la cara. */
function headPoint(b, x, y) {
  let u = x - 60;
  const far = Math.abs(u), hold = 1 - .55 * ease((far - 23) / 14); // El pelo suelto y los sombreros anchos acompañan solo en parte.
  u *= 1 + ((y < 50 ? 1 + (b.brow - 1) * ease((50 - y) / 18) : 1 + (b.jaw - 1) * ease((y - 54) / 22)) - 1) * hold;
  u *= 1 + (b.wide - 1) * hold;
  const v = y < 84 ? 84 + (y - 84) * b.tall : y;
  const near = Math.abs(u) < 31 ? (1 - (u / 31) ** 2) ** 2 : 0;
  const level = (.3 + .7 * ease((y - 14) / 30)) * (1 - ease((y - 86) / 16));
  return [60 + u + b.turn * near * level, v + b.nod * near * level];
}

const compose = ([a, b, c, d, e, f], [g, h, i, j, k, l]) => [a * g + c * h, b * g + d * h, a * i + c * j, b * i + d * j, a * k + c * l + e, b * k + d * l + f];
function matrixOf(text) {
  let m = [1, 0, 0, 1, 0, 0];
  for (const [, name, args] of text.matchAll(/(\w+)\(([^)]*)\)/g)) {
    const v = args.trim().split(/[\s,]+/).map(Number);
    if (name === 'matrix') m = compose(m, v);
    if (name === 'translate') m = compose(m, [1, 0, 0, 1, v[0], v[1] || 0]);
    if (name === 'scale') m = compose(m, [v[0], 0, 0, v[1] ?? v[0], 0, 0]);
    if (name === 'rotate') { const a = v[0] * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), [x, y] = [v[1] || 0, v[2] || 0]; m = compose(m, [c, s, -s, c, x - c * x + s * y, y - s * x - c * y]); }
  }
  return m;
}
const ROUND = .5523;
/** Deforma un dibujo entero: resuelve las transformaciones de los grupos y pasa cada punto por `bend`. */
function bendDrawing(svg, bend) {
  const stack = [[1, 0, 0, 1, 0, 0]];
  const at = (x, y) => { const [a, b, c, d, e, f] = stack.at(-1); return bend(a * x + c * y + e, b * x + d * y + f); };
  const say = (x, y) => at(x, y).map(v => +v.toFixed(2)).join(' ');
  const path = (d) => {
    let out = '', x = 0, y = 0, x0 = 0, y0 = 0;
    const straight = (a, b) => { // Las rectas largas se parten, para que se curven con la cabeza.
      const parts = Math.max(1, Math.ceil(Math.hypot(a - x, b - y) / 12));
      for (let i = 1; i <= parts; i++) out += `L${say(x + (a - x) * i / parts, y + (b - y) * i / parts)}`;
      x = a; y = b;
    };
    for (const [, cmd, args] of d.matchAll(/([A-Za-z])([^A-Za-z]*)/g)) {
      const v = (args.match(/-?(?:\d+\.?\d*|\.\d+)/g) || []).map(Number);
      if (cmd === 'Z' || cmd === 'z') { out += 'Z'; x = x0; y = y0; }
      else if (cmd === 'H') v.forEach(a => straight(a, y));
      else if (cmd === 'V') v.forEach(b => straight(x, b));
      else if (cmd === 'L') for (let i = 0; i < v.length; i += 2) straight(v[i], v[i + 1]);
      else if (cmd === 'M') { [x, y] = v; x0 = x; y0 = y; out += `M${say(x, y)}`; for (let i = 2; i < v.length; i += 2) straight(v[i], v[i + 1]); }
      else { const pairs = []; for (let i = 0; i < v.length; i += 2) pairs.push(say(v[i], v[i + 1])); out += cmd + pairs.join(' '); [x, y] = v.slice(-2); }
    }
    return out;
  };
  return svg.replace(/<(\/?)(\w+)([^>]*?)(\/?)>/g, (all, close, tag, attrs, self) => {
    const num = (name) => Number(attrs.match(new RegExp(`\\s${name}="([^"]+)"`))?.[1] || 0);
    const own = attrs.match(/\stransform="([^"]+)"/)?.[1];
    if (tag === 'g') {
      if (close) { stack.pop(); return all; }
      stack.push(own ? compose(stack.at(-1), matrixOf(own)) : stack.at(-1));
      return `<g${attrs.replace(/\stransform="[^"]+"/, '')}>`;
    }
    if (close) return all;
    if (tag === 'path') return `<path${attrs.replace(/\sd="([^"]+)"/, (_, d) => ` d="${path(d)}"`)}${self}>`;
    if (tag === 'circle' || tag === 'ellipse') {
      const x = num('cx'), y = num('cy'), rx = num('r') || num('rx'), ry = num('r') || num('ry');
      if (tag === 'circle' && rx < 4) { const [a, b] = at(x, y); return `<circle${attrs.replace(/\scx="[^"]+"/, ` cx="${a.toFixed(2)}"`).replace(/\scy="[^"]+"/, ` cy="${b.toFixed(2)}"`)}${self}>`; }
      const kx = rx * ROUND, ky = ry * ROUND;
      return `<path d="M${say(x + rx, y)}C${say(x + rx, y + ky)} ${say(x + kx, y + ry)} ${say(x, y + ry)}C${say(x - kx, y + ry)} ${say(x - rx, y + ky)} ${say(x - rx, y)}C${say(x - rx, y - ky)} ${say(x - kx, y - ry)} ${say(x, y - ry)}C${say(x + kx, y - ry)} ${say(x + rx, y - ky)} ${say(x + rx, y)}Z"${attrs.replace(/\s(cx|cy|r|rx|ry)="[^"]+"/g, '')}${self}>`;
    }
    if (tag === 'rect') { const x = num('x'), y = num('y'), w = num('width'), h = num('height'); return `<path d="${path(`M${x} ${y}L${x + w} ${y}L${x + w} ${y + h}L${x} ${y + h}Z`)}"${attrs.replace(/\s(x|y|width|height|rx|ry)="[^"]+"/g, '')}${self}>`; }
    return all;
  });
}
