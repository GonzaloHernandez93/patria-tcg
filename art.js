'use strict';

// Ilustraciones vectoriales del juego, dibujadas por código: retratos (PEOPLE). Uniones, eventos y provincias están en illustrations.js.
// El fondo sigue más allá del cuadro (overflow visible) para llenar marcos apaisados.
// No hay archivos de imagen. artFor(id) devuelve un <svg> de 120x120.
const INK = '#17202a';
const C = { sky:'#74bce6', sun:'#ffc531', red:'#d93a2b', green:'#3f8f5b', navy:'#27406b', brown:'#7b4a2d', cream:'#f6e6c2', white:'#ffffff', black:'#2a2f36', wine:'#8a2740', grey:'#8b949c', leaf:'#8dbb52', sand:'#e2b76f', teal:'#2f7f86', gold:'#f2b632' };
const SKIN = { a:'#f3c6a0', b:'#e0a578', c:'#bf7f55', d:'#7d4a30' };
const HAIR = { n:'#1f1b1a', c:'#5a3620', r:'#8b4a25', g:'#a9a8a3', w:'#e6e3da', b:'#c08a3e', j:'#c0642c' };

const p = (d, fill = 'none', more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
const line = (d, color = INK, width = 2.5) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}"/>`;
const dot = (x, y, r, fill, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
const oval = (x, y, rx, ry, fill, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${more}/>`;
const box = (x, y, w, h, fill, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${more}/>`;
const NOLINE = 'stroke="none"';
// Degradados compartidos por todas las ilustraciones: luz, sombra y halo.
if (typeof document !== 'undefined') document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <radialGradient id="g-halo"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  <linearGradient id="g-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${INK}" stop-opacity=".07"/><stop offset=".65" stop-color="#fff" stop-opacity=".42"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <linearGradient id="g-foot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${INK}" stop-opacity="0"/><stop offset="1" stop-color="${INK}" stop-opacity=".34"/></linearGradient>
  <radialGradient id="g-vig" gradientUnits="userSpaceOnUse" cx="60" cy="50" r="105"><stop offset=".55" stop-color="${INK}" stop-opacity="0"/><stop offset="1" stop-color="${INK}" stop-opacity=".42"/></radialGradient>
  <linearGradient id="g-shine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="${INK}" stop-opacity=".22"/></linearGradient>
  <pattern id="g-buril" width="40" height="2.300" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)"><path d="M0 1.100Q10 .5 20 1.100T40 1.100" fill="none" stroke="${INK}" stroke-width=".62" stroke-opacity=".62"/></pattern>
  <pattern id="g-buril2" width="40" height="2.700" patternUnits="userSpaceOnUse" patternTransform="rotate(34)"><path d="M0 1.300Q10 1.900 20 1.300T40 1.300" fill="none" stroke="${INK}" stroke-width=".5" stroke-opacity=".5"/></pattern>
</defs></svg>`);
// Línea fina para los detalles de adentro: el contorno grueso queda para la silueta.
const fine = (d, color = '#17202a8c', width = 1.2) => line(d, color, width);
const light = (d, width = 1.4, alpha = '66') => line(d, `#ffffff${alpha}`, width);
const mirror = (s) => s + `<g transform="matrix(-1 0 0 1 120 0)">${s}</g>`;
const rays = (x, y, color, n = 16) => Array.from({ length:n }, (_, i) => {
  const a = i / n * Math.PI * 2, b = a + Math.PI / n;
  const at = (t) => `${(x + 300 * Math.cos(t)).toFixed(1)} ${(y + 300 * Math.sin(t)).toFixed(1)}`;
  return p(`M${x} ${y}L${at(a)}L${at(b)}Z`, color, NOLINE);
}).join('');
const cockade = (x, y, r = 5) => dot(x, y, r, C.sky) + dot(x, y, r * .55, C.white, NOLINE);

// ───────────── Retratos ─────────────

const HAIR_BACK = {
  largo: (h) => p('M35 44C28 10 92 10 85 44L90 82C80 88 74 84 72 78L48 78C46 84 40 88 30 82Z', h),
  rodete: (h) => dot(60, 13, 10, h),
  rulos: (h) => dot(60, 13, 9, h) + mirror(dot(37, 58, 6, h) + dot(36, 69, 5.5, h)),
  trenzas: (h) => mirror(p('M38 52C28 66 30 84 34 98C40 98 44 94 42 84C44 74 42 62 44 56Z', h) + line('M33 72L42 68M32 84L42 80', INK, 1.8)),
};
Object.assign(HAIR_BACK, {
  suelto: (h) => p('M34 46C26 8 94 8 86 46C92 66 92 82 98 98C84 104 76 98 74 86L46 86C44 98 36 104 22 98C28 82 28 66 34 46Z', h),
  trenza: (h) => p('M78 46C94 58 96 78 90 104C82 104 80 96 82 86C84 74 80 64 72 58Z', h) + line('M84 66L93 64M84 78L94 78M83 90L92 92', INK, 1.8),
});
const HAIR_TOP = {
  corto: (h) => p('M37 50C32 26 46 14 62 15C79 15 88 28 83 50C81 42 79 36 75 32C66 35 52 34 45 31C41 36 40 43 37 50Z', h),
  volcado: (h) => p('M37 52C29 28 42 10 66 11C85 11 90 32 83 52C82 42 79 35 72 29C62 34 50 31 47 24C42 32 41 42 37 52Z', h),
  rizado: (h) => p('M37 50C34 30 44 20 60 20C76 20 86 30 83 50C80 38 74 32 60 31C46 32 40 38 37 50Z', h) + [[38, 36], [41, 26], [49, 19], [60, 16], [71, 19], [79, 26], [82, 36]].map(([x, y]) => dot(x, y, 6.6, h)).join('') + p('M41 38C46 27 74 27 79 38C74 31 46 31 41 38Z', h, NOLINE),
  entradas: (h) => p('M37 52C33 34 40 22 50 18C62 13 76 17 81 28C84 35 84 44 83 52C80 44 79 38 77 34C73 25 68 26 62 30C56 25 48 26 44 34C41 39 40 45 37 52Z', h),
  calvo: (h) => mirror(p('M37 54C33 42 35 32 41 27C41 36 42 44 40 54Z', h)),
  ondas: (h) => p('M36 62C27 40 36 14 60 14C84 14 93 40 84 62C86 48 80 34 60 25C40 34 34 48 36 62Z', h) + line('M60 14L60 25M45 22C39 30 38 40 37 48M75 22C81 30 82 40 83 48', '#ffffff40', 1.8),
  flequillo: (h) => p('M37 58C30 26 46 14 60 14C74 14 90 26 83 58C82 48 80 42 77 38C70 41 50 41 43 38C40 42 38 48 37 58Z', h),
  raya: (h) => p('M37 58C31 28 46 15 60 16C74 15 89 28 83 58C82 42 74 31 60 24C46 31 38 42 37 58Z', h) + line('M60 16L60 24', INK, 1.5),
};
HAIR_TOP.largo = HAIR_TOP.entradas;
HAIR_TOP.suelto = HAIR_TOP.ondas;
HAIR_TOP.trenza = HAIR_TOP.flequillo;
HAIR_TOP.rodete = HAIR_TOP.rulos = HAIR_TOP.trenzas = HAIR_TOP.raya;

// Mechones: siguen la caída de cada peinado.
const STRANDS = {
  corto: ['M46 27C50 20 60 17 70 19M44 31C47 25 52 22 57 21', 'M78 33C77 27 73 22 68 20M41 42C40 34 42 28 46 24M82 40C82 34 80 28 77 25'],
  volcado: ['M49 23C54 16 64 14 74 18M45 29C46 23 49 19 53 17', 'M50 24C58 29 68 27 74 22M55 22C62 25 70 23 75 19M39 42C37 32 40 24 45 19M84 40C85 32 83 26 79 21'],
  rizado: ['M36 33C36 30 39 29 41 31M46 18C48 15 52 16 52 19M57 15C59 12 63 13 63 16M69 18C71 15 75 17 74 20M78 25C80 23 84 25 82 28', 'M40 38C43 40 45 38 44 35M50 22C52 25 55 24 55 21M62 20C64 23 67 22 67 19M72 24C74 27 78 26 77 23M80 38C82 40 85 38 84 35'],
  entradas: ['M46 24C52 18 62 17 70 21M42 32C43 27 46 23 50 21', 'M62 28C67 23 74 25 78 31M38 45C37 37 39 30 43 26M82 44C83 37 82 31 79 28'],
  ondas: ['M50 20C44 26 40 34 39 44M56 17C50 21 46 26 44 32', 'M70 20C76 26 80 34 81 44M64 17C70 21 74 26 76 32M60 15L60 24'],
  flequillo: ['M46 22C52 17 62 16 72 19M43 30C45 26 47 23 50 21', 'M52 20L49 38M60 18L60 39M68 20L71 38M40 46C39 38 40 32 43 28M80 46C81 38 80 32 77 28'],
  raya: ['M54 19C46 23 41 31 39 42M57 21C50 25 45 31 42 38', 'M66 19C74 23 79 31 81 42M63 21C70 25 75 31 78 38'],
};
STRANDS.largo = STRANDS.entradas;
STRANDS.suelto = STRANDS.ondas;
STRANDS.trenza = STRANDS.flequillo;
STRANDS.rodete = STRANDS.rulos = STRANDS.trenzas = STRANDS.raya;
const strands = (cut) => STRANDS[cut] ? light(STRANDS[cut][0], 1.6, '4d') + fine(STRANDS[cut][1], '#0000004d', 1.3) : '';

const FACE = {
  patillas: (h) => mirror(p('M37 40C36.300 52 37 60.500 39.300 65.500C41.500 70 47 70.500 49.300 67.300C45.500 64 42.300 58 40.600 40Z', h, 'stroke-width="2"') + fine('M39.300 52C39.600 58 40.800 63 43 66.500M41.300 56C42.300 60.500 43.800 63.700 46 66', '#ffffff30', 1.1)),
  chuletas: (h) => mirror(p('M37 46L38 66C42 77 51 77 54 71C50 69 47 64 44 52Z', h) + fine('M41 53L43 68M44 62L49 72', '#ffffff30', 1.1)),
  bigote: (h) => p('M47 67C51 61 57 61 60 64C63 61 69 61 73 67C68 69 63 68 60 67C57 68 52 69 47 67Z', h) + fine('M50 66C53 64.500 56 64.500 58 65.500M62 65.500C64 64.500 67 64.500 70 66', '#ffffff40', 1),
  barba: (h) => p('M37 48C37 76 48 91 60 91C72 91 83 76 83 48C80 60 75 63 68 62C64 60 56 60 52 62C45 63 40 60 37 48Z', h) + fine('M42 60C43 70 47 78 53 84M46 67C48 75 52 81 57 86M60 78L60 88M74 67C72 75 68 81 63 86M78 60C77 70 73 78 67 84', '#ffffff2b', 1.2) + line('M54 69Q60 72 66 69', '#d98873', 3) + fine('M54 68.500Q60 70 66 68.500', '#5b2a20', 1.2),
  collar: (h) => p('M37 48C37 74 48 89 60 89C72 89 83 74 83 48C80 64 74 77 60 77C46 77 40 64 37 48Z', h) + fine('M41 60C43 71 49 80 56 84M79 60C77 71 71 80 64 84M60 80L60 86', '#ffffff2b', 1.2),
  perilla: (h) => p('M54 74C58 72 62 72 66 74L63 86L57 86Z', h),
  anteojos: () => mirror(dot(50, 49, 7.5, '#ffffff55', 'stroke-width="2"')) + line('M57.500 48L62.500 48', INK, 2),
};

const HATS = {
  gorra: (o) => p('M34 28C32 12 44 7 60 7C76 7 88 12 86 28Z', o.coat) + box(35, 22, 50, 7, o.trim) + p('M42 30C52 26 68 26 78 30C72 36 48 36 42 30Z', C.black),
  galera: () => p('M42 26L40 -4L80 -4L78 26Z', C.black) + oval(60, 26, 31, 5.5, C.black) + p('M41.500 17L78.500 17L78 24L42 24Z', C.grey),
  chambergo: (o) => p('M42 25C42 8 50 5 60 8C70 5 78 8 78 25Z', o.hatColor || C.brown) + oval(60, 26, 38, 7, o.hatColor || C.brown) + p('M42 18C52 22 68 22 78 18L78 24C68 27 52 27 42 24Z', C.red),
  vincha: () => p('M37 42C44 31 76 31 83 42L83 48C76 37 44 37 37 48Z', C.red),
  peineton: () => p('M26 24C28 -14 92 -14 94 24C80 12 40 12 26 24Z', C.brown) + line('M60 -3L60 12M46 -1L49 13M74 -1L71 13M34 7L39 16M86 7L81 16', C.sun, 2),
  lazo: () => p('M60 14C50 -2 32 0 34 12C34 22 48 24 60 14C72 24 86 22 86 12C88 0 70 -2 60 14Z', C.navy) + dot(60, 14, 5, C.navy) + line('M42 8L52 13M78 8L68 13', '#ffffff60', 2),
  flor: () => [0, 72, 144, 216, 288].map(r => `<g transform="translate(82 30) rotate(${r})">${oval(0, -5, 3.6, 5, C.red, 'stroke-width="1.600"')}</g>`).join('') + dot(82, 30, 3, C.sun, 'stroke-width="1.400"'),
  cofia: () => p('M34 44C28 16 44 6 60 6C76 6 92 16 86 44C80 30 40 30 34 44Z', C.white) + line('M35 40C42 28 78 28 85 40', C.sky, 2.5),
  rebozo: (o) => p('M60 6C32 6 30 36 27 62C24 84 30 98 40 104L48 92C38 80 36 56 41 42C48 26 72 26 79 42C84 56 82 80 72 92L80 104C90 98 96 84 93 62C90 36 88 6 60 6Z', o.hatColor || C.brown) + line('M33 60C31 78 34 88 40 96M87 60C89 78 86 88 80 96', '#ffffff55', 2),
  mantilla: () => p('M60 4C28 4 26 40 22 92L38 96C38 70 36 50 40 38C46 26 74 26 80 38C84 50 82 70 82 96L98 92C94 40 92 4 60 4Z', C.black) + line('M27 88L38 91M93 88L82 91', C.grey, 1.5),
  panuelo: (o) => p('M35 46C32 20 46 10 60 10C74 10 88 20 85 46C76 32 44 32 35 46Z', o.hatColor || C.red) + p('M83 38L98 48L92 56L82 48Z', o.hatColor || C.red),
};

const WEAR = {
  uniforme: (o) => p('M6 124C8 100 28 91 46 88L74 88C92 91 112 100 114 124Z', o.coat) + fine('M24 124C25 114 28 107 33 103M96 124C95 114 92 107 87 103') + light('M36 95C40 93 43 92 46 91.500', 1.6)
    + p('M42 93L78 93L73 124L47 124Z', o.trim) + line('M45.500 95L50 124M74.500 95L70 124', C.gold, 1.3) + fine('M60 98L60 124')
    + mirror([98, 107, 116].map((y, i) => dot(52.500 + i * .6, y, 2.2, C.gold, 'stroke-width="1"') + dot(51.800 + i * .6, y - .7, .7, '#fff6d0', NOLINE)).join(''))
    + p('M45 74L75 74L79 91C68 97 52 97 41 91Z', o.trim) + p('M62 76L75 74L79 91C73 94.500 67 96 62 95.500Z', '#17202a26', NOLINE) + line('M44 88C54 93 66 93 76 88', C.gold, 2.2)
    + mirror(line('M46.500 85C48 80 50 78 53 77.500M49.500 86C51 83 52 81.500 55 81', C.gold, 1.4)) + line('M60 78L60 88', C.gold, 1.2),
  civil: (o) => p('M8 124C10 101 30 93 47 88L73 88C90 93 110 101 112 124Z', o.coat) + fine('M22 124C23 113 27 106 32 102M98 124C97 113 93 106 88 102') + p('M48 84L72 84L64 124L56 124Z', C.white) + fine('M60 104L60 124', '#17202a55') + [109, 117].map(y => dot(60, y, 1.3, C.gold, 'stroke-width=".8"')).join('')
    + p('M46 76L74 76L76 88C68 96 52 96 44 88Z', o.trim) + fine('M47 82C54 87 66 87 73 82M46 86C54 91 66 91 74 86', '#17202a40') + p('M52 91L68 91L60 102Z', o.trim) + fine('M56 92L59 98M64 92L61 98', '#17202a55')
    + mirror(p('M46 84L34 95L42 104L38 108L56 124Z', o.coat) + light('M44 88L36.500 95.500L44 104', 1.1, '55') + fine('M44 107L53 118', '#ffffff30')),
  poncho: (o) => p('M4 124C8 98 34 88 46 86L74 86C86 88 112 98 116 124Z', o.coat) + mirror(line('M20 104L14 124M30 98L27 124', o.trim, 3.6) + line('M25 101L20.500 124', '#17202a40', 1.4) + [106, 114, 121].map((y, i) => p(`M${29 - i} ${y - 2.6}L${30.600 - i} ${y}L${29 - i} ${y + 2.6}L${27.400 - i} ${y}Z`, o.coat, NOLINE)).join('') + fine('M40 101L38 124'))
    + p('M44 80L76 80L78 90L60 108L42 90Z', C.white) + p('M44 78C54 84 66 84 76 78L78 88C66 96 54 96 42 88Z', o.trim) + fine('M45 84C54 90 66 90 75 84') + mirror(dot(50, 88, 1, C.white, NOLINE)) + p('M56 91L64 91L69 104L60 99L51 104Z', o.trim) + fine('M58 93L55 101M62 93L65 101'),
  vestido: (o) => p('M10 124C12 104 26 96 40 93L80 93C94 96 108 104 110 124Z', o.coat) + mirror(fine('M22 124C24 114 28 107 34 102M34 124C35 117 38 112 42 109')) + fine('M52 113L50 124M60 114L60 124M68 113L70 124')
    + p('M36 95C44 88 50 84 51 76L69 76C70 84 76 88 84 95C78 111 42 111 36 95Z', o.skin) + mirror(fine('M42 98C47 97 52 98.500 56 101', '#17202a45', 1.3))
    + line('M35 96C44 112 76 112 85 96', o.trim, 4.5) + [[37.500, 99], [42, 104], [48, 107], [54, 108.600], [60, 109], [66, 108.600], [72, 107], [78, 104], [82.500, 99]].map(([x, y]) => dot(x, y, 1.9, o.trim, 'stroke-width=".9"')).join('')
    + [[50, 87.500], [53.300, 90], [57.500, 91.300], [62.500, 91.300], [66.700, 90], [70, 87.500]].map(([x, y]) => dot(x, y, 1.5, C.sun, 'stroke-width=".9"')).join('') + dot(60, 95, 2.3, o.trim === C.white ? C.sky : o.trim, 'stroke-width="1"'),
  mandil: (o) => p('M8 124C12 102 30 94 46 90L74 90C90 94 108 102 112 124Z', o.coat) + mirror(fine('M20 124C22 114 26 107 31 103')) + p('M50 80L70 80L74 92L60 102L46 92Z', o.skin) + fine('M52 95L60 100L68 95', '#17202a55') + mirror(p('M46 90L34 96L44 124L56 124Z', o.trim) + fine('M41 97L49 122', '#17202a40')),
};

const EXTRAS = {
  charreteras: () => mirror([10.500, 14, 17.500, 21, 24.500].map((x, i) => line(`M${x} 104L${x - .8} ${111.500 + (i % 2)}`, INK, 3.6) + line(`M${x} 104L${x - .8} ${111 + (i % 2)}`, C.gold, 2.1)).join('') + p('M7 104C9 95 24 90.500 34 94.500C36 100 32 105 27 105.500Z', C.gold) + line('M12 101.500C16 97.500 24 95.500 31 97.500', '#fff3c0', 1.5) + dot(29, 98.500, 1.2, C.white, 'stroke-width=".8"')),
  banda: (o) => p('M28 96L40 92L90 124L68 124Z', o.sash || C.sky) + p('M32 94.600L36 93.400L82 124L75 124Z', o.sash ? '#ffffff33' : C.white, NOLINE) + fine('M40 100L52 109M58 108L72 118', '#17202a45'),
  medalla: () => p('M83 98L89 98L88.500 106L83.500 106Z', C.red, 'stroke-width="1.300"') + [0, 45, 90, 135].map(r => `<rect x="-5" y="-1.300" width="10" height="2.600" fill="${C.gold}" stroke-width=".9" transform="translate(86 111) rotate(${r})"/>`).join('') + dot(86, 111, 2.8, C.gold, 'stroke-width="1"') + dot(85.300, 110.300, .8, '#fff6d0', NOLINE),
  aros: () => mirror(dot(37, 61, 2.6, C.sun, 'stroke-width="1.500"')),
  lanza: () => line('M104 124L104 16', C.brown, 4) + p('M104 2L109 18L99 18Z', C.grey) + p('M102 20L84 25L102 33Z', C.red),
  cicatriz: () => line('M69 30L73 46M71 57L74 64', '#b0452f', 2.4) + line('M68 36L73 34M70 42L75 40', '#b0452f', 1.6),
  arrugas: () => mirror(line('M44 57L48 59M49 64L47 69', '#17202a88', 1.6)) + line('M52 36L68 36', '#17202a66', 1.6),
};

const IRIS = { n:'#5a3a22', c:'#6b4a2a', r:'#4f7a5a', g:'#5b7488', w:'#5b7488', b:'#4a7fa5', j:'#4a86a8' };

/** Trama de buril sobre una sombra. */
const etch = (d, tool = 'g-buril') => p(d, `url(#${tool})`, NOLINE);

/** Retrato a partir de rasgos. Las proporciones son comunes para que el conjunto se lea como un mismo mazo. */
function drawPerson(o) {
  const h = HAIR[o.hair || 'n'];
  const look = { coat:C.navy, trim:C.red, ...o, skin: SKIN[o.skin || 'a'] };
  const woman = o.wear === 'vestido' || o.woman;
  const has = (x) => o.extras?.includes(x);
  const covered = o.hat && !['peineton', 'flor', 'lazo'].includes(o.hat);
  const brow = o.brow || (o.hair === 'w' ? HAIR.g : h);
  const lip = o.skin === 'd' ? '#9c4436' : woman ? '#c8463c' : '#c07a62';
  const traits = lookOf(o);
  const back = o.hat === 'peineton' ? HATS.peineton(look) : '';
  const [turn, wide, tall, lid] = EYES[traits.eyes];
  const [nose, noseShade] = NOSES[traits.nose], [lips, smileLine, under, teeth] = MOUTHS[traits.mouth];
  const g = traits.gaze * 1.1;
  const shaped = (inner) => `<g transform="translate(50.400 49) rotate(${turn}) scale(${wide} ${tall}) translate(-50.400 -49)">${inner}</g>`;
  const iris = (x) => dot(x + g, 48.900, 2.6, o.iris || IRIS[o.hair || 'n'], NOLINE) + dot(x + g, 48.900, 1.35, INK, NOLINE) + dot(x + g + 1, 47.900, .8, C.white, NOLINE);
  const white = p('M44.800 49.300C46.500 45.600 53 45.200 55.400 49.600C52.500 52.300 47.500 52.300 44.800 49.300Z', '#fffaf2', 'stroke-width="1"');
  const lids = (lid ? p('M44 48.800C46.500 44.600 53.300 44.300 56 49C52.500 47 47.500 46.800 44 48.800Z', look.skin, 'stroke-width="1"') : '') + line(lid ? 'M44 49C47 46.700 53 46.700 56 49.300' : 'M44 49.200C46.300 45 53.300 44.600 56 49.400', INK, woman ? 2.3 : 1.9)
    + (woman ? line('M44.300 48.600L41.800 46.900M45.400 47.200L43.500 45', INK, 1.3) : '') + fine('M45.500 45C48 42.900 52.500 42.900 55 45.200', '#17202a70', 1) + fine('M46.500 53.500C49 54.700 52 54.600 54 53.500', '#17202a45', 1);
  const browShape = BROWS[woman && traits.brows === 'tupidas' ? 'arqueadas' : traits.brows];
  const bald = o.cut === 'canas';
  const jaw = (bald ? BALD : BROWLINE) + JAWS[traits.jaw];
  // La cabeza se inclina sobre el cuello; los hombros quedan quietos.
  const build = traits.build;
  const head = (inner) => `<g transform="rotate(${traits.tilt} 60 84)">${bendDrawing(inner, (x, y) => headPoint(build, x, y))}</g>`;
  // Cada rasgo, con su tamaño. En una cabeza girada la nariz sobresale y la oreja del lado que no se ve desaparece.
  const sized = (inner, x, y, kx, ky = kx, dx = 0, dy = 0) => `<g transform="translate(${(x + dx).toFixed(2)} ${(y + dy).toFixed(2)}) scale(${kx} ${ky}) translate(${-x} ${-y})">${inner}</g>`;
  const ear = oval(37.500, 52, 4, 6, look.skin) + fine('M36 49C38.500 49.500 38.500 54 36.500 55', '#17202a80', 1.1);
  const flipped = (inner) => `<g transform="matrix(-1 0 0 1 120 0)">${inner}</g>`;
  const ears = (build.turn > -4 ? ear : '') + (build.turn < 4 ? flipped(ear) : '');
  return head(back + (HAIR_BACK[o.cut]?.(h) || ''))
    + (has('lanza') ? EXTRAS.lanza() : '')
    + p('M50 64L70 64L73 92L47 92Z', look.skin) + p('M49.500 73C55 83 66 83 71 73L72 88C65 93 55 93 48.500 88Z', '#17202a38', NOLINE) + etch('M49.500 73C55 83 66 83 71 73L72 88C65 93 55 93 48.500 88Z', 'g-buril2') + (woman ? mirror(fine('M53 84C54 88 56 91 58 93', '#17202a40')) : '')
    + WEAR[o.wear || 'uniforme'](look)
    + WORN.filter(has).map(x => EXTRAS[x](look)).join('')
    + p('M77 90C95 94 111 102 114 124L80 124C86 112 84 100 77 90Z', '#17202a2b', NOLINE) + etch('M77 90C95 94 111 102 114 124L80 124C86 112 84 100 77 90Z')
    + head(ears
    + p(jaw, look.skin)
    // Volumen en dos pasadas de pincel: sombra lateral, sombra del pelo, pómulo y mentón.
    + p('M66 23C74 24 79.500 31 79.700 46L78.300 60C76 71 69 79 61.500 80.500C69 72 72 60 75 53C74 40 71 29 66 23Z', '#17202a22', NOLINE) + etch('M66 23C74 24 79.500 31 79.700 46L78.300 60C76 71 69 79 61.500 80.500C69 72 72 60 75 53C74 40 71 29 66 23Z')
    + p('M74 54C72 60 70 64 71 70C75 66 78 60 79 52Z', '#17202a1c', NOLINE)
    + (bald ? '' : p('M41 42C44 32 52 29 60 29C68 29 76 32 79 42C74 36 67 34.500 60 34.500C53 34.500 46 36 41 42Z', '#17202a26', NOLINE))
    + p('M42 58C44 66 48 72 53 76C49 69 47 64 42 58Z', '#17202a1c', NOLINE) + etch('M42 58C44 66 48 72 53 76C49 69 47 64 42 58Z', 'g-buril2') + oval(52, 36.500, 6, 2.6, '#ffffff38', NOLINE) + oval(59, 78, 4, 1.6, '#ffffff2e', NOLINE)
    + mirror(oval(46.500, 60.500, 5, 3.2, woman ? '#e0604f4d' : '#d9644a30', NOLINE) + fine('M43.500 60.500L47 58.700M45 62.500L49.500 60.200', woman ? '#c8463c40' : '#b0503a30', 1))
    + '<g class="eyes">' + mirror(sized(shaped(white), 50.4, 49, build.eyes, build.eyes, -build.gap)) + iris(50.5 - build.gap) + iris(69.5 + build.gap) + mirror(sized(shaped(lids), 50.4, 49, build.eyes, build.eyes, -build.gap) + sized(p(browShape, brow, `stroke="${brow}" stroke-width=".8"`), 50, 42, 1, 1, -build.gap, -build.lift)) + '</g>'
    + sized(p(noseShade, '#17202a24', NOLINE) + line(nose, INK, 1.6) + light('M60.300 50L60.600 56', 1.3, '60'), 60, 50, build.noseWide, build.noseLong, build.turn * .32)
    + sized(p(lips, teeth ? '#7a2a22' : lip, woman || teeth ? 'stroke-width="1"' : NOLINE) + (teeth ? p('M52.800 68C56 68.800 64 68.800 67.200 68C66.500 70.700 53.500 70.700 52.800 68Z', '#fffaf2', NOLINE) + mirror(fine('M47.500 62.500C47 66 48 69 49.500 71', '#17202a55', 1.1)) : '')
    + line(smileLine, '#5b2420', woman ? 1.4 : 1.7) + fine(under, '#17202a50', 1.1) + (woman && !teeth ? light('M57.500 71.500L61 71.500', 1, '70') : ''), 60, 69, build.mouth, 1, build.turn * .1, (build.noseLong - 1) * 9)
    + (has('surcos') ? EXTRAS.surcos() : '') + (has('arrugas') ? EXTRAS.arrugas() : '') + (has('cicatriz') ? EXTRAS.cicatriz() : '')
    + HAIR_TOP[o.cut || 'corto'](h) + strands(o.cut || 'corto') + (has('sienes') ? EXTRAS.sienes() : '')
    + (o.face || []).map(f => FACE[f](o.beard ? HAIR[o.beard] : h)).join('')
    + (has('aros') ? EXTRAS.aros() : '')
    + (has('flor') ? HATS.flor() : '')
    + (o.hat && o.hat !== 'peineton' ? HATS[o.hat](look) + (covered ? HAT_LIGHT[o.hat] || '' : '') : ''));
}
// Brillo y sombra de cada sombrero.
const HAT_LIGHT = {
  bicornio: light('M34 13C42 7 52 5 60 5', 1.8, '50'), morrion: light('M46 8L44.500 28', 2.2, '40') + light('M66 8L78 9', 1.2, '40'), gorra: light('M41 15C46 11 53 10 59 10', 1.8, '60') + light('M48 30C55 28 65 28 72 30', 1.3, '50'),
  chambergo: light('M46 12C49 9.500 53 9.500 56 10.500', 1.8, '55') + light('M27 25C36 21.500 46 20.500 52 20.500', 1.3, '45') + fine('M60 9C58 12 58 15 60 17'), vincha: light('M44 40C50 36.500 58 35.500 65 36', 1.2, '66') + fine('M39 45C46 37.500 74 37.500 81 45', '#17202a50', 1),
  cofia: fine('M46 14C42 20 41 26 41 32M60 10L60 26M74 14C78 20 79 26 79 32', '#17202a45'), panuelo: light('M42 22C46 16 53 13.500 60 13.500', 1.8, '60') + fine('M52 14C46 22 42 30 40 38M66 13C74 20 79 28 81 38M86 44L93 49', '#17202a55'),
  rebozo: fine('M44 14C36 24 33 40 31 60M76 14C84 24 87 40 89 60', '#17202a55') + light('M50 10C44 13 40 18 38 24', 1.6, '40'), mantilla: light('M46 12C38 20 34 34 31 54', 1.2, '40') + light('M74 12C82 20 86 34 89 54', 1.2, '26'),
};

const PEOPLE = {
  sanmartin: { bg:C.sun, coat:C.navy, trim:C.red, face:['patillas'], cut:'revuelto', extras:['charreteras', 'medalla'], stern:1 },
  belgrano: { bg:C.sky, coat:C.navy, trim:C.white, hair:'c', cut:'bucles', extras:['charreteras', 'banda'] },
  guemes: { bg:C.red, coat:C.cream, trim:C.gold, face:['barba'], cut:'revuelto', extras:['charreteras', 'lanza'] },
  azurduy: { bg:C.leaf, coat:C.red, trim:C.white, skin:'b', cut:'raya', woman:1, extras:['charreteras', 'medalla'], stern:1 },
  brown: { bg:C.teal, coat:C.navy, trim:C.gold, hair:'j', cut:'receso', face:['patillas'], extras:['charreteras'] },
  artigas: { bg:C.sand, coat:C.navy, trim:C.red, hair:'c', cut:'entradas', stern:1, extras:['surcos'] },
  lopez: { bg:C.leaf, coat:C.red, trim:C.white, wear:'poncho', hair:'c', cut:'receso', face:['patillas'] },
  quiroga: { bg:C.sun, coat:C.green, trim:C.gold, cut:'bucles', face:['collar'], stern:1, extras:['charreteras'] },
  paz: { bg:C.sky, coat:C.navy, trim:C.navy, hair:'c', cut:'ondeado', },
  rosas: { bg:C.red, coat:C.navy, trim:C.gold, hair:'c', cut:'revuelto', face:['patillas'], extras:['charreteras', 'banda'], sash:C.red, stern:1 },
  sarmiento: { bg:C.cream, coat:C.black, trim:C.white, wear:'civil', hair:'g', cut:'canas', brow:'#6d6964', iris:'#4a3a2e', stern:1, extras:['surcos', 'lazo'] },
  urquiza: { bg:C.sand, coat:C.navy, trim:C.gold, cut:'ondeado', extras:['charreteras', 'banda'] },
  lavalle: { bg:C.sky, coat:C.sky, trim:C.white, hair:'b', cut:'corto', face:['barba'], extras:['charreteras'] },
  rivadavia: { bg:C.sand, coat:C.wine, trim:C.white, wear:'civil', cut:'receso', skin:'b', face:['patillas'] },
  varela: { bg:C.leaf, coat:C.black, trim:C.white, wear:'civil', cut:'ondeado', face:['patillas'] },
  rodriguez: { bg:C.sand, coat:C.black, trim:C.gold, hair:'g', cut:'receso', extras:['charreteras', 'surcos'], face:['patillas'] },
  lamadrid: { bg:C.sun, coat:C.black, trim:C.gold, hair:'j', cut:'volcado', face:['rusa', 'bigote'], extras:['charreteras'] },
  delcarril: { bg:C.sky, coat:C.black, trim:C.white, wear:'civil', hair:'w', cut:'ondeado', extras:['surcos'], face:['collar'] },
  cruzvarela: { bg:C.red, coat:C.navy, trim:C.white, wear:'civil', hair:'n', cut:'receso', face:['patillas'] },
  penaloza: { bg:C.sun, coat:C.cream, trim:C.red, wear:'poncho', cut:'bucles', skin:'b', face:['bigote', 'mosca'], hat:'vincha' },
  dorrego: { bg:C.leaf, coat:C.navy, trim:C.red, cut:'entradas', face:['patillas'], extras:['charreteras'], smile:1 },
  ibarra: { bg:C.sand, coat:C.navy, trim:C.red, skin:'b', cut:'corto', extras:['charreteras', 'banda'], sash:C.red, stern:1, face:['patillas'] },
  acha: { bg:C.sky, coat:C.sand, trim:C.white, face:['barba'], hat:'gorra', cut:'corto' },
  avellaneda: { bg:C.red, coat:C.navy, trim:C.white, wear:'civil', hair:'n', cut:'bucles', face:['patillas'] },
  mariquita: { bg:C.sky, coat:C.wine, trim:C.white, wear:'vestido', hair:'c', cut:'rizos', hat:'lazo', extras:['aros'], smile:1 },
  ezcurra: { bg:C.sand, coat:C.red, trim:C.white, wear:'vestido', cut:'rodete', hat:'peineton', extras:['aros', 'flor'] },
  mansilla: { bg:C.teal, coat:C.black, trim:C.gold, cut:'ondeado', face:['patillas'], extras:['charreteras', 'medalla'] },
  bustos: { bg:C.leaf, coat:C.navy, trim:C.gold, hair:'n', cut:'bucles', face:['chuletas', 'bigote'], extras:['charreteras'], skin:'b' },
  heredia: { bg:C.sky, coat:C.wine, trim:C.gold, hair:'c', cut:'revuelto', face:['patillas'], extras:['charreteras', 'banda'] },
  moreno: { bg:C.sun, coat:C.black, trim:C.white, wear:'civil', cut:'bucles', skin:'b', face:['patillas'] },
  saavedra: { bg:C.red, coat:C.navy, trim:C.gold, hair:'g', cut:'ondeado', face:['patillas'], extras:['charreteras', 'surcos'] },
  castelli: { bg:C.sky, coat:C.brown, trim:C.white, wear:'civil', hair:'c', cut:'bucles', face:['patillas'] },
  monteagudo: { bg:C.leaf, coat:C.navy, trim:C.white, wear:'civil', skin:'c', cut:'receso' },
  alberdi: { bg:C.cream, coat:C.black, trim:C.white, wear:'civil', hair:'c', cut:'ondeado', face:['collar'] },
  mitre: { bg:C.sand, coat:C.black, trim:C.gold, hair:'c', cut:'ondeado', face:['barba'], extras:['banda'] },
  pueyrredon: { bg:C.sky, coat:C.navy, trim:C.gold, hair:'c', cut:'bucles', face:['patillas'], extras:['charreteras', 'banda'] },
  alvear: { bg:C.sun, coat:C.navy, trim:C.red, hair:'c', cut:'revuelto', face:['patillas'], extras:['charreteras', 'banda'] },
  macacha: { bg:C.red, coat:C.teal, trim:C.white, wear:'vestido', cut:'rulos', extras:['aros'], skin:'b' },
  remedios: { bg:C.sun, coat:C.navy, trim:C.white, wear:'mandil', woman:1, skin:'d', cut:'rodete', hat:'panuelo', extras:['aros'] },
  cespedes: { bg:C.sand, coat:C.brown, trim:C.white, wear:'mandil', woman:1, hair:'g', cut:'raya', hat:'cofia', extras:['surcos'], stern:1 },
  pedraza: { bg:C.leaf, coat:C.navy, trim:C.red, woman:1, skin:'b', cut:'trenzas', hat:'morrion', extras:['charreteras'] },
  echevarria: { bg:C.sun, coat:C.sky, trim:C.white, wear:'vestido', hair:'c', cut:'rizos', extras:['aros'], smile:1 },
  cuenca: { bg:C.wine, coat:C.white, trim:C.gold, wear:'vestido', cut:'rizos', hat:'flor', extras:['aros'] },
  camila: { bg:C.cream, coat:C.white, trim:C.grey, wear:'vestido', cut:'raya', extras:['aros'] },
  manuelita: { bg:C.leaf, coat:C.red, trim:C.gold, wear:'vestido', cut:'rodete', hat:'flor', extras:['aros'], smile:1 },
  manso: { iris:'#4a3324', brow:'#77736d', bg:C.sun, coat:C.wine, trim:C.white, wear:'civil', woman:1, hair:'g', cut:'ondeado', extras:['surcos'], stern:1 },
  gorriti: { bg:C.teal, coat:C.black, trim:C.grey, wear:'vestido', hair:'w', cut:'rodete', extras:['aros', 'surcos'] },
  chacha: { bg:C.red, coat:C.brown, trim:C.sun, wear:'poncho', woman:1, skin:'b', cut:'trenzas', hat:'vincha', extras:['cicatriz'], stern:1 },
  escalada: { bg:C.cream, coat:C.sky, trim:C.white, wear:'vestido', hair:'c', cut:'rizos', extras:['aros'] },
  meneses: { bg:C.leaf, coat:C.navy, trim:C.red, woman:1, skin:'b', hair:'c', cut:'trenza', hat:'gorra' },
  delfina: { bg:C.sand, coat:C.red, trim:C.gold, woman:1, hair:'r', cut:'suelto', hat:'chambergo', extras:['charreteras'] },
  rosende: { bg:C.sky, coat:C.green, trim:C.white, wear:'vestido', hair:'c', cut:'ondas', face:['anteojos'] },
  moro: { bg:C.leaf, coat:C.wine, trim:C.sand, wear:'vestido', skin:'b', cut:'raya', hat:'rebozo' },
  ares: { bg:C.red, coat:C.green, trim:C.sun, wear:'poncho', woman:1, skin:'b', hair:'c', cut:'trenza', hat:'chambergo', stern:1 },
  // Sumados en la 4.7.0
  arenales: { bg:C.teal, coat:C.navy, trim:C.red, hair:'n', cut:'revuelto', face:['patillas'], extras:['charreteras', 'banda', 'cicatriz'], sash:C.red, stern:1 },
  warnes: { bg:C.leaf, coat:C.navy, trim:C.gold, hair:'c', cut:'entradas', face:['barba'], extras:['charreteras', 'banda'] },
  lasheras: { bg:C.sky, coat:C.navy, trim:C.red, cut:'corto', face:['chuletas', 'bigote'], hat:'bicornio', extras:['charreteras', 'medalla'], stern:1 },
  necochea: { bg:C.red, coat:C.navy, trim:C.white, hair:'c', cut:'bucles', face:['bigote', 'patillas'], extras:['charreteras', 'cicatriz'] },
  bouchard: { bg:C.teal, coat:C.black, trim:C.sun, hair:'n', cut:'bucles', face:['patillas'], extras:['charreteras'], stern:1 },
  falucho: { bg:C.sun, coat:C.navy, trim:C.red, skin:'d', cut:'corto', hat:'morrion', extras:['medalla'], stern:1 },
  cabral: { bg:C.sand, coat:C.navy, trim:C.red, skin:'c', cut:'corto', hat:'morrion', smile:1 },
  tenorio: { bg:C.leaf, coat:C.navy, trim:C.white, woman:1, skin:'d', cut:'raya', hat:'gorra', stern:1 },
  paso: { bg:C.cream, coat:C.brown, trim:C.white, wear:'civil', hair:'g', cut:'receso', face:['patillas'], extras:['surcos'] },
  laprida: { bg:C.sky, coat:C.wine, trim:C.white, wear:'civil', hair:'n', cut:'ondeado', face:['patillas', 'bigote'] },
  lopezyplanes: { bg:C.sun, coat:C.green, trim:C.white, wear:'civil', hair:'n', cut:'bucles', face:['patillas'], smile:1 },
  esteban: { bg:C.wine, coat:C.black, trim:C.white, wear:'civil', hair:'n', cut:'ondeado', face:['collar'] },
  eduarda: { bg:C.sand, coat:C.navy, trim:C.white, wear:'vestido', hair:'n', cut:'rizos', hat:'flor', extras:['aros'], smile:1 },
  paula: { bg:C.cream, coat:C.brown, trim:C.cream, wear:'vestido', hair:'g', cut:'rodete', brow:'#85817a', iris:'#5a3a22', hatColor:C.wine, extras:['surcos', 'manton'] },
  felipevarela: { bg:C.sun, coat:C.wine, trim:C.cream, wear:'poncho', hair:'c', cut:'corto', face:['bigote', 'patillas'], hat:'chambergo', hatColor:C.cream, stern:1 },
  andresito: { bg:C.leaf, coat:C.red, trim:C.sky, skin:'c', cut:'largo', hat:'vincha', extras:['charreteras', 'lanza'] },
  ramirez: { bg:C.sand, coat:C.red, trim:C.gold, hair:'n', cut:'volcado', face:['patillas'], extras:['charreteras', 'lanza'], stern:1 },
  loreto: { bg:C.teal, coat:C.green, trim:C.cream, wear:'vestido', cut:'rulos', hat:'mantilla', extras:['aros'] },
  calfucura: { iris:'#4a3324', brow:'#77736d', bg:C.sand, coat:C.brown, trim:C.white, wear:'poncho', skin:'c', hair:'g', cut:'largo', hat:'vincha', extras:['surcos', 'lanza'], stern:1 },
  chapanay: { bg:C.sky, coat:C.sand, trim:C.wine, wear:'poncho', woman:1, skin:'c', cut:'trenza', hat:'chambergo', stern:1 },
  // Rivales de campaña que no son cartas
  pezuela: { bg:C.sun, coat:C.navy, trim:C.red, hair:'w', cut:'receso', face:['patillas'], extras:['palmas', 'charreteras', 'cruz', 'placa', 'surcos'], ribbon:C.wine, stern:1 },
  lahera: { bg:C.teal, coat:C.white, trim:C.red, hair:'c', cut:'corto', face:['bigote', 'mosca'], hat:'bicornio', cockade:'roja', extras:['capa'], cape:C.navy, stern:1 },
  omill: { bg:C.sand, coat:C.black, trim:C.wine, wear:'civil', cut:'entradas', face:['bigote', 'perilla'], extras:['sienes', 'reloj', 'surcos'], stern:1 },
  posadas: { bg:C.cream, coat:C.navy, trim:C.red, hair:'w', cut:'coleta', hat:'bicornio', cockade:'roja', extras:['galon', 'charreteras', 'surcos'], stern:1 },
  tristan: { bg:C.navy, coat:C.white, trim:C.navy, skin:'b', cut:'revuelto', face:['patillas'], extras:['palmas', 'charreteras', 'cruz'], ribbon:C.sky, stern:1 },
  zabala: { bg:C.sky, coat:C.white, trim:C.green, hair:'r', cut:'corto', hat:'morrion', cockade:'roja', face:['bigote'], extras:['correaje', 'charreteras'] },
  maroto: { bg:C.sand, coat:C.white, trim:C.red, cut:'corto', face:['rusa'], hat:'chaco', cockade:'roja', extras:['correaje', 'charreteras'], stern:1 },
  osorio: { bg:C.green, coat:C.navy, trim:C.red, hair:'c', cut:'ondeado', face:['patillas'], extras:['charreteras', 'cordones', 'medalla'], stern:1 },
  laserna: { bg:C.cream, coat:C.navy, trim:C.red, hair:'g', cut:'corto', face:['patillas'], extras:['galon', 'charreteras', 'banda', 'placa', 'surcos'], sash:C.red, hat:'plumado', cockade:'roja', stern:1 },
  rondeau: { bg:C.leaf, coat:C.navy, trim:C.white, hair:'c', cut:'receso', face:['patillas'], extras:['palmas', 'charreteras', 'banda', 'sienes'] },
  senapereira: { bg:C.sun, coat:C.navy, trim:C.green, skin:'b', cut:'rizado', face:['collar'], hat:'marino', extras:['galon', 'charreteras', 'medalla'] },
  echague: { bg:C.sand, coat:C.wine, trim:C.navy, hair:'c', cut:'revuelto', face:['patillas'], extras:['alamares', 'charreteras'] },
  trehouart: { bg:C.cream, coat:C.navy, trim:C.navy, hair:'r', cut:'entradas', face:['collar'], hat:'plumado', cockade:'francia', extras:['galon', 'charreteras', 'cruz'], ribbon:C.red },
  gaucho: { bg:C.leaf, coat:C.cream, trim:C.red, wear:'poncho', skin:'c', cut:'corto', face:['barba'], hat:'chambergo' },
};


// ───────────── Piezas chicas, para los ataques especiales ─────────────

const mirrorDots = (x, y) => dot(x - 3, y, .9, INK, NOLINE) + dot(x + 3, y, .9, INK, NOLINE);
const T = {
  sol: (x, y, r = 11) => rays(x, y, '#ffffff33', 12) + Array.from({ length:12 }, (_, i) => `<path d="M0 ${-r - 3}L0 ${-r - 8}" stroke="${INK}" stroke-width="2.500" transform="translate(${x} ${y}) rotate(${i * 30})"/>`).join('') + dot(x, y, r, C.sun),
  nube: (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})" stroke="none"><path d="M-20 6C-26 6 -26 -2 -19 -2C-19 -9 -8 -11 -5 -6C-1 -13 12 -11 12 -3C20 -4 22 6 15 6Z" fill="#fff" fill-opacity=".85"/><path d="M-20 6C-24 6 -25 2 -22 0C-12 4 4 4 18 0C20 3 18 6 15 6Z" fill="${INK}" fill-opacity=".12"/></g>`,
  suelo: (y, c) => p(`M-150 ${y}L-2 ${y}C30 ${y - 7} 80 ${y + 6} 122 ${y - 2}L270 ${y - 2}L270 126L-150 126Z`, c) + light(`M-150 ${y + 3}L-2 ${y + 3}C30 ${y - 4} 80 ${y + 9} 122 ${y + 1}L270 ${y + 1}`, 1.6, '4d')
    + Array.from({ length:26 }, (_, i) => { const x = -120 + i * 13.700, b = y + 9 + (i * 37 % 23); return b < 122 ? fine(`M${x} ${b}l1.500 -4M${x + 3} ${b}l0 -5M${x + 6} ${b}l-1.500 -4`, '#17202a4d', 1.1) : ''; }).join(''),
  montes: (y, c, snow) => p(`M-4 ${y}L24 ${y - 46}L44 ${y - 20}L70 ${y - 62}L96 ${y - 24}L108 ${y - 38}L126 ${y}Z`, c) + p(`M24 ${y - 46}L44 ${y - 20}L52 ${y}L30 ${y}L33 ${y - 18}ZM70 ${y - 62}L96 ${y - 24}L88 ${y}L74 ${y}L80 ${y - 24}ZM108 ${y - 38}L126 ${y}L112 ${y}Z`, '#17202a33', NOLINE) + fine(`M20 ${y - 34}L12 ${y - 14}M62 ${y - 44}L54 ${y - 18}M58 ${y - 30}L50 ${y - 8}M102 ${y - 26}L97 ${y - 8}`, '#ffffff59', 1.4) + (snow ? p(`M70 ${y - 62}L59 ${y - 44}L66 ${y - 47}L71 ${y - 41}L76 ${y - 48}L82 ${y - 44}Z`, C.white) + p(`M24 ${y - 46}L16 ${y - 32}L24 ${y - 36}L33 ${y - 33}Z`, C.white) : ''),
  rio: (y) => box(-150, y, 420, 126 - y, C.sky) + box(-150, y, 420, 126 - y, 'url(#g-shine)', NOLINE) + [0, 1, 2].map(i => line(`M${8 + i * 14} ${y + 12 + i * 11}q8 -5 16 0t16 0t16 0`, C.white, 2.5)).join(''),
  barco: (x, y, k = 1, flag = C.sky) => `<g transform="translate(${x} ${y}) scale(${k})">${line('M0 0L0 -44M-20 0L-20 -34M20 0L20 -34', C.brown, 3)}${p('M-28 -30C-22 -26 -22 -14 -28 -8L-12 -8C-8 -14 -8 -26 -12 -30Z', C.white)}${p('M-10 -40C-3 -34 -3 -16 -10 -8L10 -8C15 -16 15 -34 10 -40Z', C.white)}${p('M12 -30C18 -26 18 -14 12 -8L28 -8C32 -14 32 -26 28 -30Z', C.white)}${fine('M-24 -24C-20 -23 -16 -23 -13 -24M-24 -15C-20 -14 -16 -14 -13 -15M-5 -30C1 -28 7 -28 12 -30M-5 -18C1 -16 7 -16 12 -18M16 -24C20 -23 24 -23 28 -24M16 -15C20 -14 24 -14 28 -15', '#17202a50')}${p('M4 -40L10 -40C15 -34 15 -16 10 -8L5 -8C10 -16 10 -32 4 -40Z', '#17202a22', NOLINE)}${p('M0 -44L14 -48L0 -52Z', flag)}${p('M-36 -4L36 -4L28 12L-28 12Z', C.brown)}${line('M-28 3L29 3', C.sun, 2.2)}${[-18, -8, 2, 12, 22].map(x => dot(x, 7.500, 1.2, INK, NOLINE)).join('')}${light('M-34 -1.500L34 -1.500', 1.2, '50')}</g>`,
  casa: (x, y, w = 34, c = C.white, roof = C.red) => box(x, y - 22, w, 22, c) + p(`M${x - 4} ${y - 22}L${x + w / 2} ${y - 36}L${x + w + 4} ${y - 22}Z`, roof) + box(x + w / 2 - 4, y - 13, 8, 13, C.brown),
  cabildo: (y) => box(14, y - 30, 92, 30, C.white) + box(48, y - 58, 24, 28, C.white) + p(`M62 ${y - 58}L72 ${y - 58}L72 ${y - 30}L62 ${y - 30}ZM92 ${y - 30}L106 ${y - 30}L106 ${y}L92 ${y}Z`, '#17202a1f', NOLINE) + line(`M12 ${y - 30}L108 ${y - 30}`, INK, 3.4) + line(`M14 ${y - 30}L106 ${y - 30}`, C.cream, 1.4) + p(`M45 ${y - 58}L60 ${y - 74}L75 ${y - 58}Z`, C.red) + fine(`M52 ${y - 62}L68 ${y - 62}M56 ${y - 67}L64 ${y - 67}`, '#17202a66') + dot(60, y - 46, 6, C.cream) + line(`M60 ${y - 46}L60 ${y - 50}M60 ${y - 46}L62.500 ${y - 45}`, INK, 1.2) + line(`M60 ${y - 74}L60 ${y - 81}`, INK, 1.6) + [20, 35, 50, 65, 80, 93].map(x => p(`M${x} ${y}L${x} ${y - 14}C${x} ${y - 22} ${x + 9} ${y - 22} ${x + 9} ${y - 14}L${x + 9} ${y}Z`, C.navy)).join(''),
  iglesia: (x, y) => box(x, y - 34, 40, 34, C.cream) + p(`M${x - 3} ${y - 34}L${x + 20} ${y - 50}L${x + 43} ${y - 34}Z`, C.red) + fine(`M${x + 7} ${y - 40}L${x + 33} ${y - 40}M${x + 14} ${y - 45}L${x + 26} ${y - 45}`, '#17202a66') + box(x + 34, y - 58, 16, 58, C.cream) + p(`M${x + 43} ${y - 58}L${x + 50} ${y - 58}L${x + 50} ${y}L${x + 43} ${y}Z`, '#17202a26', NOLINE) + p(`M${x + 39} ${y - 42}L${x + 39} ${y - 48}C${x + 39} ${y - 53} ${x + 45} ${y - 53} ${x + 45} ${y - 48}L${x + 45} ${y - 42}Z`, C.brown, 'stroke-width="1.500"') + p(`M${x + 31} ${y - 58}L${x + 42} ${y - 72}L${x + 53} ${y - 58}Z`, C.red) + line(`M${x + 42} ${y - 82}L${x + 42} ${y - 71}M${x + 38} ${y - 78}L${x + 46} ${y - 78}`) + p(`M${x + 13} ${y}L${x + 13} ${y - 12}C${x + 13} ${y - 22} ${x + 27} ${y - 22} ${x + 27} ${y - 12}L${x + 27} ${y}Z`, C.brown),
  palma: (x, y) => line(`M${x} ${y}C${x + 3} ${y - 20} ${x - 3} ${y - 30} ${x} ${y - 46}`, C.brown, 5) + [-80, -45, 0, 45, 80].map(a => `<path d="M0 0C-7 -10 -5 -20 0 -27C5 -20 7 -10 0 0Z" fill="${C.green}" transform="translate(${x} ${y - 45}) rotate(${a})"/>`).join(''),
  cardon: (x, y) => p(`M${x - 5} ${y}L${x - 5} ${y - 48}C${x - 5} ${y - 55} ${x + 5} ${y - 55} ${x + 5} ${y - 48}L${x + 5} ${y}Z`, C.green) + p(`M${x + 5} ${y - 20}L${x + 14} ${y - 20}L${x + 14} ${y - 36}C${x + 14} ${y - 42} ${x + 22} ${y - 42} ${x + 22} ${y - 36}L${x + 22} ${y - 12}L${x + 5} ${y - 12}Z`, C.green),
  cana: (x, y) => line(`M${x} ${y}L${x} ${y - 52}`, C.leaf, 6) + line(`M${x - 3} ${y - 16}L${x + 3} ${y - 16}M${x - 3} ${y - 32}L${x + 3} ${y - 32}`, INK, 2) + p(`M${x} ${y - 50}C${x - 14} ${y - 60} ${x - 18} ${y - 48} ${x - 20} ${y - 38}C${x - 10} ${y - 48} ${x - 6} ${y - 44} ${x} ${y - 44}C${x + 6} ${y - 48} ${x + 12} ${y - 50} ${x + 19} ${y - 40}C${x + 17} ${y - 58} ${x + 8} ${y - 60} ${x} ${y - 50}Z`, C.green),
  uvas: (x, y) => line(`M${x} ${y - 20}L${x + 4} ${y - 32}`, C.brown, 4) + p(`M${x} ${y - 20}C${x - 24} ${y - 40} ${x - 34} ${y - 16} ${x - 18} ${y - 10}Z`, C.leaf) + [[-14, -10], [0, -12], [14, -10], [-8, 2], [7, 2], [0, 14]].map(([a, b]) => dot(x + a, y + b, 8, C.wine)).join(''),
  papel: (seal, title = 1) => p('M28 14L86 14C94 14 96 22 90 26L90 104C90 112 82 114 78 110L30 110C22 110 20 102 26 98L26 24C20 22 20 14 28 14Z', C.white) + (title ? line('M40 30L76 30', INK, 5) : '') + [42, 52, 62, 72, 82].map((y, i) => line(`M38 ${y}L${i % 2 ? 70 : 78} ${y}`, C.grey, 3)).join('') + dot(73, 96, 10, seal) + line('M69 96L77 96M73 92L73 100', C.sun, 2.5),
  pluma: () => p('M62 98C74 64 88 40 112 24C112 50 96 76 68 98Z', C.sky) + line('M58 108C70 80 86 54 106 32', INK, 2),
  canon: (x, y) => p(`M${x} ${y - 6}L${x + 46} ${y - 20}L${x + 50} ${y - 7}L${x + 4} ${y + 8}Z`, C.gold) + light(`M${x + 6} ${y - 5}L${x + 44} ${y - 17}`, 1.8, '80') + line(`M${x + 36} ${y - 17}L${x + 39} ${y - 4}`, INK, 1.6) + dot(x + 14, y + 8, 13, C.brown) + dot(x + 14, y + 8, 4, C.sun) + line(`M${x + 14} ${y - 5}L${x + 14} ${y + 21}M${x + 1} ${y + 8}L${x + 27} ${y + 8}`, INK, 2),
  humo: (x, y) => [[0, 0, 11], [13, -7, 12], [26, 1, 10], [13, 7, 10]].map(([a, b, r]) => dot(x + a, y + b, r, C.white)).join(''),
  bandera: (x, y, k = 1, c1 = C.sky, c2 = C.white) => `<g transform="translate(${x} ${y}) scale(${k})">${line('M0 0L0 -74', C.brown, 4)}${p('M2 -74C16 -80 28 -68 46 -74L46 -38C28 -32 16 -44 2 -38Z', c1)}${p('M2 -62C16 -68 28 -56 46 -62L46 -50C28 -44 16 -56 2 -50Z', c2, NOLINE)}${fine('M16 -76C14 -64 15 -52 16 -41M30 -71C28 -60 29 -48 31 -37', '#17202a45')}${dot(0, -76, 2.6, C.gold, 'stroke-width="1.200"')}</g>`,
  jinete: (x, y, k = 1, coat = C.navy, horse = C.brown) => `<g transform="translate(${x} ${y}) scale(${k})">${p('M-30 -8C-34 -24 -20 -32 -4 -30L12 -31L24 -48L30 -52L31 -45L40 -36L36 -30L28 -33L22 -16C28 -10 36 -12 40 -4L34 0L18 -6L-14 -8L-22 2L-34 8L-32 0L-26 -10Z', horse)}${p('M-32 -22C-44 -20 -44 -6 -40 2C-36 -8 -32 -12 -28 -14Z', INK)}${p('M-6 -30L-4 -52C-2 -58 8 -58 10 -52L10 -30L4 -14L-3 -16Z', coat)}${light('M-18 -27C-10 -28 0 -28 10 -28M-24 -20C-20 -14 -12 -12 -4 -12', 1.6, '40')}${line('M12 -31C15 -40 20 -46 25 -49', INK, 3.4)}${line('M10 -40C18 -36 26 -36 33 -37', C.gold, 1.2)}${line('M-3 -36L10 -36', C.white, 1.6)}${line('M-3 -50L9 -38', C.white, 1.4)}${dot(29, -43, 1, INK, NOLINE)}${dot(3, -63, 7, SKIN.b)}${line('M6 -63L6.500 -62', INK, 1.6)}${p('M-8 -66C-2 -78 10 -78 14 -66Z', C.black)}${line('M9 -48L24 -57', INK, 5.5)}${line('M9 -48L24 -57', coat, 3)}${line('M24 -57L46 -80', INK, 3.6)}${line('M24 -57L45.500 -79.500', '#e6ecf0', 1.8)}${dot(24, -57, 2.4, C.gold, 'stroke-width="1"')}</g>`,
  tropa: (y, n, coat, hat = C.black) => Array.from({ length:n }, (_, i) => { const x = 14 + i * (92 / (n - 1)), b = y - (i % 2) * 5; return line(`M${x + 8} ${b + 20}L${x + 8} ${b - 34}`, C.brown, 3) + p(`M${x + 8} ${b - 46}L${x + 11} ${b - 32}L${x + 5} ${b - 32}Z`, C.grey) + p(`M${x - 11} 124L${x - 10} ${b}C${x - 8} ${b - 9} ${x + 8} ${b - 9} ${x + 10} ${b}L${x + 11} 124Z`, coat) + line(`M${x - 7} ${b - 2}L${x + 7} ${b + 14}M${x + 7} ${b - 2}L${x - 7} ${b + 14}`, C.white, 1.8) + dot(x, b + 6, 1.6, C.gold, 'stroke-width=".9"') + dot(x, b - 13, 8, i % 3 ? SKIN.b : SKIN.c) + p(`M${x - 10} ${b - 16}C${x - 9} ${b - 30} ${x + 9} ${b - 30} ${x + 10} ${b - 16}Z`, hat) + light(`M${x - 6} ${b - 20}C${x - 5} ${b - 24} ${x - 2} ${b - 25} ${x + 1} ${b - 25}`, 1.3, '59') + mirrorDots(x, b - 12); }).join(''),
};

// Uniones históricas: las dos figuras juntas.
const DUOS = {
  yatasto: ['belgrano', 'sanmartin', C.sky], andes: ['pueyrredon', 'sanmartin', C.teal], infernales: ['macacha', 'guemes', C.red], guerrilla: ['guemes', 'azurduy', C.leaf],
  ejercitonorte: ['remedios', 'belgrano', C.sun], primerajunta: ['castelli', 'moreno', C.sky], restauradores: ['ezcurra', 'rosas', C.red], pueblos: ['lopez', 'artigas', C.sun],
  llanos: ['penaloza', 'quiroga', C.sand], confederacion: ['alberdi', 'urquiza', C.leaf], generacion37: ['avellaneda', 'alberdi', C.wine], hermanosvarela: ['cruzvarela', 'varela', C.teal],
  primerabandera: ['echevarria', 'belgrano', C.sky], cartas: ['moreno', 'cuenca', C.wine], espias: ['moro', 'macacha', C.leaf], defensoras: ['cespedes', 'pedraza', C.sun],
  escuelas: ['sarmiento', 'manso', C.sky], losllanos: ['penaloza', 'chacha', C.sun], soldadas: ['meneses', 'pedraza', C.red], damas: ['mariquita', 'escalada', C.leaf],
  palermo: ['rosas', 'manuelita', C.sand], prensa: ['rosende', 'gorriti', C.teal], banderaandes: ['escalada', 'sanmartin', C.leaf],
  montevideo: ['alvear', 'brown', C.sky], oncativo: ['lamadrid', 'paz', C.sand], universidad: ['rodriguez', 'rivadavia', C.leaf],
  ituzaingo: ['paz', 'alvear', C.leaf], logia: ['alvear', 'sanmartin', C.navy], angaco: ['lamadrid', 'acha', C.sand], coalicion: ['avellaneda', 'lamadrid', C.teal], ejercitogrande: ['mitre', 'urquiza', C.red],
  clemencia: ['manuelita', 'camila', C.sky], beneficencia: ['rivadavia', 'mariquita', C.sun], reconquista: ['pueyrredon', 'pedraza', C.sky], arequito: ['heredia', 'bustos', C.leaf], victoriasalta: ['dorrego', 'belgrano', C.sun],
  vencedorescepeda: ['ramirez', 'lopez', C.sun],
  supremo: ['ramirez', 'delfina', C.red],
  misiones: ['andresito', 'artigas', C.leaf],
  uspallata: ['sanmartin', 'lasheras', C.teal],
  rescate: ['cabral', 'sanmartin', C.sand],
  laflorida: ['arenales', 'warnes', C.leaf],
  corsarios: ['brown', 'bouchard', C.sky],
  sierra: ['arenales', 'lavalle', C.sand],
  oficialesgranaderos: ['necochea', 'lavalle', C.red],
  jura: ['laprida', 'paso', C.sky],
  himnoencasa: ['lopezyplanes', 'mariquita', C.sun],
  telar: ['paula', 'sarmiento', C.leaf],
  losmansilla: ['mansilla', 'eduarda', C.wine],
  ultimasmontoneras: ['penaloza', 'felipevarela', C.sand],
  porlalibertad: ['tenorio', 'falucho', C.teal],
  presidencias: ['mitre', 'sarmiento', C.teal], altoperu: ['monteagudo', 'castelli', C.sand],
};
// Las lanzas del retrato no entran en un cuadro de a dos.
const unarmed = (o) => ({ ...o, look:lookOf(o), extras: (o.extras || []).filter(x => x !== 'lanza') });
const drawDuo = ([back, front]) => `<g transform="translate(-14 10) scale(.86)">${drawPerson(unarmed(PEOPLE[back]))}</g><g transform="translate(29 20) scale(.86)">${drawPerson(unarmed(PEOPLE[front]))}</g>`;

const VIG = '<rect class="vig" x="-150" y="-30" width="420" height="180" fill="url(#g-vig)" stroke="none"/>';
const artCache = {};
function artFor(id) {
  if (!artCache[id]) {
    const person = PEOPLE[id];
    const inner = person
      ? backdrop(id, person) + VIG + `<g data-person>${posed(id, drawPerson(person))}</g>` + `<rect x="-150" y="86" width="420" height="34" fill="url(#g-foot)" stroke="none"/>`
      : illustrate(id) + VIG + '<rect x="-150" y="84" width="420" height="68" fill="url(#g-foot)" stroke="none"/>';
    artCache[id] = `<svg class="art" viewBox="0 0 120 120" aria-hidden="true" stroke="${INK}" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round">${handDrawn(inner, .34, id.length * 977 + id.charCodeAt(0))}<rect x="-150" y="-30" width="420" height="180" fill="url(#g-paint)" stroke="none"/></svg>`;
  }
  return artCache[id];
}
