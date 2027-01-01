'use strict';

// Figuras de cuerpo entero para las escenas. La cabeza y los hombros salen del retrato (art.js);
// acá se agregan torso, brazos, piernas y arma. Los grupos .arm, .arm-back, .leg-a y .leg-b giran al animar.
// figureFor(id, arma, postura) devuelve un <svg class="figure"> de 160x230, con los pies en y=222.
const troop = (bg, coat, trim, more = {}) => ({ bg, coat, trim, ...more });
const TROOPS = {
  patricios: [troop(0, C.navy, C.red, { hat:'morrion', cut:'corto' }), troop(0, C.navy, C.red, { hat:'morrion', cut:'corto', skin:'b', face:['bigote'] })],
  granaderos: [troop(0, C.navy, C.red, { hat:'morrion', cut:'corto', skin:'d', extras:['charreteras'] }), troop(0, C.navy, C.red, { hat:'morrion', cut:'corto', face:['bigote', 'patillas'], extras:['charreteras'] })],
  montonera: [troop(0, C.wine, C.sand, { wear:'poncho', woman:1, skin:'b', cut:'trenzas', hat:'vincha' }), troop(0, C.red, C.cream, { wear:'poncho', skin:'c', cut:'corto', hat:'chambergo', face:['barba'] })],
  lanceros: [troop(0, C.cream, C.red, { wear:'poncho', skin:'c', cut:'largo', hat:'vincha' }), troop(0, C.red, C.black, { wear:'poncho', skin:'b', cut:'corto', hat:'chambergo', face:['bigote'] })],
  sociedad: [troop(0, C.wine, C.white, { wear:'civil', cut:'rizado' }), troop(0, C.teal, C.white, { wear:'vestido', cut:'ondas', hair:'c' })],
  provincias: [troop(0, C.green, C.white, { wear:'civil', hair:'g', cut:'entradas' }), troop(0, C.navy, C.white, { wear:'civil', cut:'volcado', face:['patillas'] })],
  blandengues: [troop(0, C.navy, C.red, { cut:'corto', hat:'chambergo', face:['barba'] }), troop(0, C.navy, C.red, { skin:'c', cut:'largo', hat:'vincha' })],
  dragones: [troop(0, C.green, C.red, { hat:'morrion', cut:'corto', face:['bigote'] }), troop(0, C.green, C.red, { hat:'morrion', cut:'corto', skin:'b', extras:['charreteras'] })],
  civicos: [troop(0, C.green, C.white, { hat:'gorra', cut:'corto', skin:'d' }), troop(0, C.brown, C.white, { wear:'civil', cut:'corto', face:['patillas'] })],
  pardos: [troop(0, C.red, C.navy, { hat:'morrion', cut:'corto', skin:'d', extras:['charreteras'] }), troop(0, C.red, C.navy, { hat:'morrion', cut:'corto', skin:'d', face:['bigote'] })],
  chasquis: [troop(0, C.sand, C.wine, { wear:'poncho', skin:'c', cut:'largo', hat:'vincha' }), troop(0, C.wine, C.sand, { wear:'poncho', cut:'corto', hat:'chambergo' })],
  cabildoabierto: [troop(0, C.navy, C.white, { wear:'civil', cut:'rizado', face:['patillas'] }), troop(0, C.brown, C.white, { wear:'civil', hair:'g', cut:'entradas' })],
  gauchosnorte: [troop(0, C.red, C.black, { wear:'poncho', skin:'c', cut:'corto', hat:'chambergo', face:['barba'] }), troop(0, C.red, C.black, { wear:'poncho', woman:1, skin:'b', cut:'trenzas', hat:'chambergo' })],
  cuyanos: [troop(0, C.brown, C.cream, { wear:'poncho', cut:'corto', hat:'chambergo', face:['bigote'] }), troop(0, C.navy, C.red, { hat:'morrion', cut:'corto', skin:'b' })],
  litoral: [troop(0, C.teal, C.cream, { wear:'poncho', skin:'c', cut:'largo', hat:'vincha' }), troop(0, C.wine, C.cream, { wear:'poncho', cut:'corto', hat:'chambergo', face:['bigote'] })],
  vecinos: [troop(0, C.wine, C.white, { wear:'mandil', woman:1, cut:'ondas' }), troop(0, C.navy, C.white, { wear:'civil', cut:'volcado' })],
  serranos: [troop(0, C.green, C.sand, { wear:'poncho', cut:'corto', hat:'chambergo', face:['barba'] }), troop(0, C.brown, C.sand, { wear:'poncho', skin:'c', cut:'corto', hat:'vincha' })],
  libertador: [troop(0, C.navy, C.red, { hat:'morrion', cut:'corto', skin:'b', extras:['charreteras'] }), PEOPLE.sanmartin],
  puebloenarmas: [troop(0, C.red, C.cream, { wear:'poncho', woman:1, skin:'c', cut:'trenzas', hat:'vincha' }), troop(0, C.sand, C.black, { wear:'poncho', skin:'d', cut:'corto', hat:'chambergo', face:['barba'] })],
  provinciasunidas: [troop(0, C.sky, C.white, { wear:'vestido', cut:'ondas' }), troop(0, C.navy, C.white, { wear:'civil', hair:'g', cut:'entradas', face:['patillas'] })],
  baterias: [troop(0, C.navy, C.red, { hat:'gorra', cut:'corto', face:['bigote'] }), PEOPLE.mansilla],
};

// Las armas se dibujan paradas, con la mano en (0,0); cada postura dice cuánto se inclinan.
const WEAPONS = {
  sable: () => p('M-4 -8C2 -36 0 -66 -15 -94C9 -72 17 -36 6 -6Z', '#dfe6ec') + line('M1 -14C5 -42 2 -64 -6 -79', '#ffffff', 2) + times2(6, i => `M${7 - i * .9} ${-16 - i * 10}L${1.5 - i * .9} ${-19 - i * 10}`, '#17202a66', 1) + line('M0 -4L-1 12', C.brown, 6) + `<path d="M-8 -7L11 -4C15 3 12 11 2 14" fill="none" stroke="${INK}" stroke-width="6"/><path d="M-8 -7L11 -4C15 3 12 11 2 14" fill="none" stroke="${C.gold}" stroke-width="3"/>`,
  lanza: () => `<path d="M0 74L0 -112" fill="none" stroke="${INK}" stroke-width="8"/><path d="M0 74L0 -112" fill="none" stroke="${C.brown}" stroke-width="4.500"/>` + line('M-1 66L-1 -104', '#ffffff40', 1.2) + p('M1 -100C14 -105 20 -92 34 -98L31 -78C19 -74 13 -86 1 -80Z', C.red) + fine('M4 -94C14 -97 20 -87 31 -91M4 -88C13 -90 19 -81 30 -84', '#17202a59') + p('M0 -142L8 -114L0 -107L-8 -114Z', '#dfe6ec') + line('M0 -136L0 -112', '#17202a80', 1.2),
  pluma: () => p('M-3 6C-10 -26 2 -58 27 -76C34 -48 23 -18 1 4Z', C.white) + line('M-4 15C0 -16 10 -40 24 -64', INK, 2) + times2(6, i => `M${1 + i * 3.4} ${-8 - i * 9}L${13 + i * 2.2} ${-17 - i * 8}`, '#17202a59', 1.1),
};
const times2 = (n, d, color, width) => line(Array.from({ length:n }, (_, i) => d(i)).join(''), color, width);

/** Trazos de buril: empiezan gruesos en el borde en sombra y se afinan hacia la luz. Cada uno es [x, y, hacia x, hacia y]. */
const burin = (strokes, w = 1.5) => p(strokes.map(([x, y, a, b]) => { const d = Math.hypot(a - x, b - y) || 1, nx = -(b - y) / d * w / 2, ny = (a - x) / d * w / 2, mx = (x + a) / 2 + nx * 3, my = (y + b) / 2 + ny * 3; const f = (v) => v.toFixed(1); return `M${f(x - nx)} ${f(y - ny)}C${f(mx - nx)} ${f(my - ny)} ${f(mx)} ${f(my)} ${f(a)} ${f(b)}C${f(mx + nx)} ${f(my + ny)} ${f(mx + nx)} ${f(my + ny)} ${f(x + nx)} ${f(y + ny)}Z`; }).join(''), '#17202a', `${NOLINE} fill-opacity=".62"`);
/** Brazo o pierna de dos tramos, con la articulación redondeada y la sombra del lado de atrás. Cada punto es [x, y, radio]. */
function limb(points, color, side = 1) {
  const piece = ([x, y, r], [a, b, q]) => { const d = Math.hypot(a - x, b - y), nx = -(b - y) / d, ny = (a - x) / d; return `M${(x + nx * r).toFixed(1)} ${(y + ny * r).toFixed(1)}L${(a + nx * q).toFixed(1)} ${(b + ny * q).toFixed(1)}L${(a - nx * q).toFixed(1)} ${(b - ny * q).toFixed(1)}L${(x - nx * r).toFixed(1)} ${(y - ny * r).toFixed(1)}Z`; };
  const segments = points.slice(1).map((to, i) => [points[i], to]);
  const shapes = (more, grow) => segments.map(s => `<path d="${piece(...s)}" fill="${color}" ${more}/>`).join('') + points.slice(0, -1).map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + grow}" fill="${color}" ${more}/>`).join('');
  const strokes = segments.flatMap(([[x, y, r], [a, b, q]]) => { const d = Math.hypot(a - x, b - y), nx = -(b - y) / d * side, ny = (a - x) / d * side, n = Math.round(d / 4); return Array.from({ length:n }, (_, i) => { const k = (i + .5) / n, w = r + (q - r) * k, cx = x + (a - x) * k, cy = y + (b - y) * k, reach = .15 + (i * 7 % 5) * .09; return [cx + nx * w * .95, cy + ny * w * .95, cx + nx * w * reach + (a - x) / d * 2.5, cy + ny * w * reach + (b - y) / d * 2.5]; }); });
  return shapes('stroke-width="5"', 0) + shapes(NOLINE, 0) + burin(strokes, 1.4);
}

// Posturas. Brazos: codo y mano. Piernas: rodilla y tobillo. `tilt` es la inclinación del arma y `lean`, la del cuerpo; +x es hacia el rival.
const STANCES = {
  sable: {
    ready: { lean:4, arm:[136, 116, 148, 94], tilt:30, back:[[20, 92, 10, 62], [20, 110, 42, 134], [24, 116, 30, 142]], legs:[[52, 176, 36, 211], [110, 171, 111, 211]] },
    guard: { lean:-5, arm:[136, 106, 146, 124], tilt:-9, back:[[20, 92, 10, 62], [22, 114, 26, 140]], legs:[[48, 172, 40, 211], [106, 176, 120, 211]] },
    calm: { lean:0, arm:[130, 113, 127, 138], tilt:148, back:[[20, 110, 42, 134], [26, 114, 34, 138]], legs:[[65, 177, 62, 211], [97, 176, 102, 211]] },
  },
  lanza: {
    ready: { lean:6, arm:[130, 116, 146, 112], tilt:24, back:[[20, 112, 40, 132], [20, 104, 24, 76], [22, 116, 32, 140]], legs:[[48, 173, 28, 211], [113, 170, 116, 211]] },
    guard: { lean:-4, arm:[130, 118, 143, 130], tilt:70, back:[[22, 114, 26, 140], [20, 110, 42, 134]], legs:[[48, 172, 40, 211], [106, 176, 118, 211]] },
    calm: { lean:0, arm:[130, 114, 136, 122], tilt:3, back:[[26, 114, 34, 138], [20, 110, 42, 134]], legs:[[65, 177, 62, 211], [97, 176, 102, 211]] },
  },
  pluma: {
    ready: { lean:3, arm:[138, 104, 148, 76], tilt:12, back:[[28, 112, 38, 134]], legs:[[63, 177, 55, 211], [103, 174, 109, 211]] },
    guard: { lean:-5, arm:[134, 110, 140, 130], tilt:36, back:[[24, 108, 40, 120]], legs:[[54, 174, 46, 211], [102, 177, 112, 211]] },
    calm: { lean:0, arm:[132, 114, 138, 132], tilt:22, back:[[28, 112, 38, 136]], legs:[[66, 177, 64, 211], [96, 177, 100, 211]] },
  },
};

function drawFigure(o, trait, stance, seed) {
  const skin = SKIN[o.skin || 'a'];
  const pose = STANCES[trait][stance];
  const nudge = (k) => ((seed * 31 + k * 17) % 11 / 10 - .5) * 2; // −1..1: que dos personajes con la misma arma no queden calcados.
  const dress = ['vestido', 'mandil'].includes(o.wear) || (o.woman && o.wear === 'civil');
  const poncho = o.wear === 'poncho';
  const pants = poncho ? C.cream : o.wear === 'civil' ? C.grey : o.coat === C.white ? C.navy : C.white;
  const leg = (cls, hip, [kx, ky, ax, ay], toe) => {
    const mx = kx + (ax - kx) * .28, my = ky + (ay - ky) * .28;
    return `<g class="${cls}">${limb([[hip, 143, 12], [kx, ky, 10], [mx, my, 9]], pants, toe)}${limb([[mx, my, 10], [ax, ay, 8]], C.black, toe)}${p(`M${ax - toe * 9} ${ay - 3}L${ax + toe * 7} ${ay - 4}C${ax + toe * 11} ${ay + 1} ${ax + toe * 22} ${ay + 2} ${ax + toe * 22} 222L${ax - toe * 9} 222Z`, C.black)}${line(`M${mx - 9} ${my}L${mx + 9} ${my}`, C.brown, 3)}${light(`M${mx - toe * 4} ${my + 7}L${ax - toe * 3} ${ay - 2}`, 2, '4d')}${line(`M${ax - toe * 9} 221L${ax + toe * 22} 221`, INK, 3)}</g>`;
  };
  const sleeve = poncho ? C.white : o.coat;
  const cuff = poncho || o.wear === 'civil' ? C.white : o.trim;
  const wide = poncho ? 'M44 88C34 112 28 146 26 162L80 178L134 162C132 146 126 112 116 88Z' : 'M44 88C44 116 52 126 53 144L107 144C108 126 116 116 116 88Z';
  // Sombra del torso: trazos desde el costado de atrás, más largos hacia la cintura, y algunos del otro lado.
  const edge = poncho ? (y) => 42 - (y - 92) * .22 : (y) => 46 + Math.max(0, y - 104) * .17;
  const shade = burin([...Array.from({ length:poncho ? 15 : 11 }, (_, i) => { const y = 94 + i * 4.6, x = edge(y); return [x + 1, y, x + 13 + (i * 5 % 7) + i * .5, y + 3]; }), ...Array.from({ length:poncho ? 13 : 9 }, (_, i) => { const y = 100 + i * 4.6, x = 160 - edge(y); return [x - 1, y, x - 7 - (i * 3 % 5), y + 2]; })], 1.7);
  const [legA, legB] = pose.legs;
  const body = (dress
    ? `<g class="skirt">${p(`M54 132C42 160 ${stance === 'calm' ? 32 : 24} 196 ${stance === 'calm' ? 28 : 18} 216C52 226 108 226 ${stance === 'calm' ? 132 : 138} 216C${stance === 'calm' ? 128 : 132} 196 118 160 106 132Z`, o.coat)}${line(stance === 'calm' ? 'M32 204C56 214 104 214 128 204' : 'M23 204C54 214 106 214 134 204', o.trim, 4)}${burin([...Array.from({ length:15 }, (_, i) => { const y = 142 + i * 4.8, x = 50 - i * (stance === 'calm' ? 1.3 : 1.9); return [x + 1, y, x + 12 + i % 4 * 4, y + 4]; }), ...Array.from({ length:12 }, (_, i) => [66 + i % 2 * 26 - i * .8 * (i % 2 ? -1 : 1), 148 + i * 4.6, 74 + i % 2 * 26 - i * .8 * (i % 2 ? -1 : 1), 152 + i * 4.6])], 1.8)}${o.wear === 'mandil' ? p('M64 138L96 138L104 198C92 203 68 203 56 198Z', o.trim) : ''}</g>${p('M44 217L58 220L56 225L42 223ZM102 220L116 217L118 223L104 225Z', C.black)}`
    : leg('leg-a', 67, legA, stance === 'calm' ? -1 : 1) + leg('leg-b', 92, legB, 1))
    + `<g transform="rotate(${pose.lean} 80 142)">` + (!dress && !poncho && o.wear !== 'civil' ? p('M53 138L107 138L112 166L92 158L80 146L68 158L48 166Z', o.coat) + burin([0, 1, 2, 3].map(i => [51 - i * .6, 144 + i * 5, 62 + i, 146 + i * 5])) : '')
    + (o.wear === 'civil' && !dress ? p('M52 138L108 138L118 184L92 176L80 148L68 176L42 184Z', o.coat) + burin(Array.from({ length:8 }, (_, i) => [51 - i * 1.1, 144 + i * 4.6, 62 + i * .6, 146 + i * 4.6])) : '')
    + p(wide, o.coat) + shade
    + (poncho ? line('M38 104L33 160M122 104L127 160M56 100L54 168M104 100L106 168', o.trim, 4) : dress ? p('M52 132L108 132L107 142L53 142Z', o.trim) : (o.wear === 'civil' ? p('M72 86L88 86L84 140L76 140Z', C.white) : p('M66 86L94 86L91 140L69 140Z', o.trim) + [106, 118, 130].map(y => dot(73, y, 1.8, C.gold, 'stroke-width="1"') + dot(87, y, 1.8, C.gold, 'stroke-width="1"')).join('')) + box(53, 136, 54, 8, C.white) + box(75, 134, 10, 12, C.gold));
  const along = ([x, y], [a, b], k) => [x + (a - x) * k, y + (b - y) * k];
  const arm = (shoulder, elbow, hand, side, knuckle) => { const wrist = along(elbow, hand, .74), before = along(elbow, hand, .46); return limb([[...shoulder, 10], [...elbow, 8.5], [...wrist, 7]], sleeve, side) + limb([[...before, 8.6], [...wrist, 9]], cuff, side) + dot(...hand, knuckle, skin) + line(`M${hand[0] - 4} ${hand[1] - 1.5}L${hand[0] + 4} ${hand[1] - 2.5}M${hand[0] - 4} ${hand[1] + 2.5}L${hand[0] + 4} ${hand[1] + 1.5}`, INK, 1.2); };
  const [ex, ey, hx, hy] = pose.back[seed % pose.back.length], [fx, fy, gx, gy] = pose.arm;
  const swing = nudge(1) * 3, lift = nudge(2) * 4;
  const paper = trait === 'pluma' ? `<g transform="translate(${hx} ${hy}) rotate(-8)">${p('M-16 -14L15 -14L15 20L-16 20Z', C.white)}${line('M-10 -6L9 -6M-10 1L9 1M-10 8L5 8', C.grey, 2)}</g>` : '';
  const back = `<g class="arm-back">${paper}${arm([47, 92], [ex, ey + lift * .5], [hx, hy + lift * .5], 1, 6.5)}</g>`;
  const front = `<g class="arm"><g transform="translate(${gx + swing * .5} ${gy + lift}) rotate(${pose.tilt + swing * 1.5})">${WEAPONS[trait]()}</g>${arm([113, 91], [fx, fy + lift * .5], [gx + swing * .5, gy + lift], 1, 7.5)}</g>`;
  // El retrato trae su propia lanza (extras): en la figura la reemplaza el arma. La capa es solo del retrato.
  const bust = drawPerson({ ...o, look:lookOf(o), extras: (o.extras || []).filter(x => x !== 'lanza').map(x => x === 'capa' ? 'charreteras' : x) });
  const upright = (inner) => `<g transform="rotate(${pose.lean} 80 142)">${inner}</g>`;
  return `${upright(back)}<g class="torso">${body}<g transform="translate(38 10) scale(.7) rotate(${-pose.lean * .6} 60 100)"><g clip-path="url(#clip-bust)">${bust}</g></g></g></g>${upright(front)}`;
}
document.body.insertAdjacentHTML('afterbegin', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><clipPath id="clip-bust"><path d="M-40 -60H160V121H-40Z"/></clipPath></defs></svg>');

const figureCache = {};
/** `stance`: 'ready' ataca, 'guard' se cubre y 'calm' conversa. */
function figureFor(id, trait = cardOf(id)?.trait || 'sable', stance = 'ready') {
  const key = `${id}/${trait}/${stance}`;
  if (!figureCache[key]) {
    const pair = TROOPS[id] || (DUOS[id] ? DUOS[id].slice(0, 2).map(x => PEOPLE[x]) : null);
    const seed = [...id].reduce((n, c) => (n * 33 + c.charCodeAt(0)) % 9973, 7);
    const inner = pair
      ? `<g transform="translate(-26 14) scale(.86)">${drawFigure(pair[0], trait, stance, seed)}</g><g transform="translate(40 32) scale(.86)">${drawFigure(pair[1], trait, stance, seed + 1)}</g>`
      : drawFigure(PEOPLE[id], trait, stance, seed);
    figureCache[key] = `<svg class="figure" viewBox="0 0 160 230" aria-hidden="true" stroke="${INK}" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round">${handDrawn(inner, .4, id.length * 977)}</svg>`;
  }
  return figureCache[key];
}
