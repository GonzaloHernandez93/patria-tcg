'use strict';

// Fondos del juego: las planchas grabadas de la mesa y de las escenas, y los paisajes de las cartas.
const some = (n, draw) => Array.from({ length:n }, (_, i) => draw(i)).join('');
/** Números que parecen al azar, siempre iguales para la misma semilla. */
const dice = (seed) => () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; };
const place = (x, y, k, inner, flip = false) => `<g transform="translate(${x} ${y}) scale(${flip ? -k : k} ${k})">${inner}</g>`;
const SHADE = '#17202a';
const flat = (d, fill, alpha = 1) => `<path d="${d}" fill="${fill}" stroke="none"${alpha < 1 ? ` fill-opacity="${alpha}"` : ''}/>`;

const L = {
  /** El sol de Mayo: rayos rectos y flamígeros alternados. */
  sol: (x, y, r, rays = true) => some(9, i => dot(x, y, r * (1.6 + i * .24), '#fff3c0', `${NOLINE} fill-opacity=".07"`))
    + (rays ? some(16, i => `<path transform="translate(${x} ${y}) rotate(${i * 22.5}) scale(${r / 20})" d="${i % 2 ? 'M-3.500 -22C-6 -30 3 -34 0 -46C7 -36 0 -30 4 -22Z' : 'M-3.500 -22L0 -46L3.500 -22Z'}" fill="${C.gold}" stroke-width="1.300"/>`) : '') + dot(x, y, r, C.sun, 'stroke-width="2"'),
};

// Fondos abstractos grabados (assets/fondos, hechos con herramientas/grabado): relieve de la cordillera, corriente del río, estratos de la quebrada y viento de la pampa.
// Cada lugar tiene su plancha y sus dos tintas: la del centro y la de los bordes.
const PLATES = {
  campo:['pampa', '#3f6f9c', '#142a46'], buenosaires:['pampa', '#6d7896', '#262c44'], cordoba:['cordillera', '#7b838c', '#2b323c'], sanjuan:['cordillera', '#b9793f', '#54291a'], tucuman:['quebrada', '#b08a3a', '#47321a'],
  mendoza:['cordillera', '#5578a3', '#1a2c4c'], corrientes:['rio', '#2f7f95', '#0f3648'], sanluis:['pampa', '#a58a62', '#42331f'], larioja:['quebrada', '#b9573a', '#521d1a'], salta:['quebrada', '#a9504a', '#481b28'],
  entrerios:['rio', '#b5525c', '#4a1a29'], santafe:['rio', '#8b7448', '#3b2d1e'], jujuy:['quebrada', '#96588a', '#3a2042'], santiago:['pampa', '#a8663a', '#452418'], mar:['rio', '#3a76a6', '#11304f'], noche:['cordillera', '#3d4f86', '#141b3b'], salon:['pampa', '#933f4b', '#3f1524'],
};
const plateOf = (id) => PLATES[id] || PLATES.campo;
/** Fondo grabado a pantalla completa para la mesa y las escenas. */
const groundFor = (id) => {
  const [plate, mid, edge] = plateOf(id);
  return `<div class="ground" style="--mid:${mid};--edge:${edge}"><img src="assets/fondos/${plate}.webp" alt=""></div>`;
};
// Paisajes grabados de las cartas (assets/paisajes): láminas de 720x420 recortadas de un paisaje de 960x540, desde el punto (120, 40).
const LANDS = ['campo', 'buenosaires', 'cordoba', 'sanjuan', 'tucuman', 'mendoza', 'corrientes', 'sanluis', 'larioja', 'salta', 'entrerios', 'santafe', 'jujuy', 'santiago', 'mar', 'noche', 'salon'];
const print = (name, x, y, w, h) => `<image href="assets/paisajes/${name}.webp" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`;
/** El paisaje como fondo de una carta (120x120), con el horizonte a la altura pedida. Mientras carga se ve la tinta del lugar. */
const landIn = (id, horizon = 74, k = .4375, x = 480) => `<rect x="-150" y="-30" width="420" height="180" fill="${plateOf(id)[1]}" stroke="none"/><g transform="translate(${60 - x * k} ${horizon - 334 * k}) scale(${k})">${print(LANDS.includes(id) ? id : 'campo', 120, 40, 720, 420)}</g>`;
/** Construcciones sueltas, con los pies en (x, y). */
const PIECES = { iglesia:[-90.2, -161.5, 192.3, 171.8], barco:[-99.3, -125.5, 188.1, 152.9], rancho:[-74.2, -85.6, 156.1, 95.6] };
const piece = (name, x, y, k) => place(x, y, k, print(name, ...PIECES[name]));
// Con la página ya cargada, trae y prepara las imágenes para que ninguna escena espere. Se guardan para que no haya que volver a prepararlas.
const ready = [];
if (typeof document !== 'undefined') addEventListener('load', () => setTimeout(() => ['fondos/pampa', 'fondos/rio', 'fondos/quebrada', 'fondos/cordillera', 'fondos/dorso', 'fondos/sol', 'fondos/oro', 'escenas/suelo', 'escenas/agua', 'escenas/humo', 'escenas/destello', 'escenas/madera', 'escenas/cortina', 'escenas/muro', 'escenas/nieve', 'escenas/monte', 'escenas/mapa', 'escenas/tigre'].forEach(x => { const image = new Image(); image.src = `assets/${x}.webp`; image.decode().catch(() => {}); ready.push(image); }), 1200));
// Los paisajes solo se descargan: se usan de a pocos, y tenerlos todos preparados ocuparía memoria de más.
if (typeof document !== 'undefined') addEventListener('load', () => setTimeout(() => [...LANDS, ...Object.keys(PIECES)].forEach(x => { const image = new Image(); image.src = `assets/paisajes/${x}.webp`; ready.push(image); }), 2500));
