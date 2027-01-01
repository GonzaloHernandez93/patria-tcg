'use strict';

// Piezas de uniforme, peinados y fondos propios de los jefes que se enfrentan en la campaña. Se suman a las de art.js.

// Escarapela de cada bando: [afuera, medio, centro]. Sin aclarar, es la celeste y blanca.
const COCKADES = { roja:['#b3261e', '#d93a2b', '#b3261e'], brasil:[C.green, C.sun, C.green], francia:[C.red, C.white, C.navy] };
const badge = (o, x, y, r = 5) => {
  const c = COCKADES[o.cockade];
  return c ? dot(x, y, r, c[0]) + dot(x, y, r * .66, c[1], NOLINE) + dot(x, y, r * .32, c[2], NOLINE) : cockade(x, y, r);
};
// Cordón de metal: contorno oscuro y oro arriba.
const cord = (d, width = 2, color = C.gold) => line(d, INK, width + 1.7) + line(d, color, width);
const ring = (n, r, each) => Array.from({ length:n }, (_, i) => `<g transform="rotate(${i * 360 / n})">${each(r)}</g>`).join('');

Object.assign(HATS, {
  morrion: (o) => p('M39 30L42 5C52 1 68 1 78 5L81 30Z', C.black) + p('M36 31C48 25 72 25 84 31C74 35 46 35 36 31Z', C.black) + box(41, 20, 38, 5, o.trim) + p('M57 6C55 -2 65 -2 63 6Z', C.red) + badge(o, 60, 11),
  bicornio: (o) => p('M16 32C26 2 94 2 104 32C84 22 36 22 16 32Z', C.black) + line('M22 28C34 8 86 8 98 28', o.trim, 2.5) + line('M60 23L60 14', C.gold, 2.6) + badge(o, 60, 14),
  // De general: galón ancho y borde de plumas.
  plumado: (o) => [[24, 21, -52], [32, 14.500, -38], [42, 10, -22], [53, 7.600, -8], [67, 7.600, 8], [78, 10, 22], [88, 14.500, 38], [96, 21, 52]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})">${oval(0, 0, 7.200, 4.600, C.white, 'stroke-width="1.800"')}${fine('M-4 1C-2 -1 1 -1.500 4 -1', '#17202a50', 1)}</g>`).join('')
    + p('M14 33C26 7 94 7 106 33C84 23 36 23 14 33Z', C.black) + line('M20 29C34 13 86 13 100 29', C.gold, 3) + fine('M27 24.500L30 21.500M36 20L38.500 17M46 17L48 14.200M74 17L72 14.200M84 20L81.500 17M93 24.500L90 21.500', '#8a5a12', 1.2) + line('M60 24L60 16', C.gold, 2.800) + badge(o, 60, 16, 4.600),
  // Morrión de parada: chapa, cordones y penacho.
  chaco: (o) => p('M53 9C49 1 52 -6 60 -6C68 -6 71 1 67 9Z', o.plume || C.red) + fine('M57 6C55 1 57 -2 59 -4M63 6C65 1 63 -2 62 -4', '#ffffff66', 1.1) + p('M37 30L40 9C51 5 69 5 80 9L83 30Z', C.black) + line('M40.500 11C51 7.500 69 7.500 79.500 11', o.trim, 2.400) + cord('M40 13C47 25 73 25 80 13', 1.700, C.cream)
    + p('M60 15.500L65 18L64 25L60 28L56 25L55 18Z', C.gold, 'stroke-width="1.500"') + fine('M60 18.500L60 25M57.500 21.500L62.500 21.500', '#8a5a12', 1.100) + badge(o, 60, 10.500, 3.600) + p('M35 31C48 25 72 25 85 31C75 36 45 36 35 31Z', C.black) + mirror(line('M39 30C39 36 41 42 42 46', C.gold, 1.600)),
  // Gorra de marino, con galón y ancla.
  marino: (o) => p('M33 27C29 13 42 7 60 7C78 7 91 13 87 27Z', o.coat) + fine('M43 12C40 16 39 20 39 24M77 12C80 16 81 20 81 24', '#00000040') + box(35, 21, 50, 8.500, C.black) + line('M36 23L84 23M36 27.500L84 27.500', C.gold, 1.300) + p('M41 30C52 26 68 26 79 30C73 37 47 37 41 30Z', C.black)
    + dot(60, 20, 6.200, C.black, 'stroke-width="1.600"') + line('M60 16.500L60 23.500M57.700 18.300L62.300 18.300M56.500 21C57 23.600 63 23.600 63.500 21', C.gold, 1.400),
});
Object.assign(HAT_LIGHT, { plumado: light('M36 17.500C43 13.500 51 12 57 12', 1.400, '45'), chaco: light('M45 12L43 27', 2, '40'), marino: light('M41 15C46 11 53 10 59 10', 1.800, '55') + light('M48 31C55 29 65 29 72 31', 1.200, '50') });

Object.assign(HAIR_TOP, {
  // Flequillo peinado hacia adelante, a la romana.
  cesar: (h) => p('M37 52C31 28 45 14 61 14C79 14 89 29 83 52C83 46 81 41 79 37C76 41 72 36.500 68.500 40C65 36 61 40.500 57.500 37C54 41 50 36.500 46.500 39.500C44 37.500 42 39 41 41C39 44 38 48 37 52Z', h),
  // Bucles sobre las orejas y coleta con moño, a la moda vieja.
  coleta: (h) => HAIR_TOP.entradas(h) + mirror(oval(37, 53.500, 6.200, 4.200, h) + oval(37.500, 62, 5.600, 3.900, h) + fine('M33.500 53.500C36 51.500 39 52 40 54M34.500 62C36.500 60.400 39 60.800 40 62.500', '#17202a66', 1.100)),
});
HAIR_BACK.coleta = (h) => p('M70 66C80 70 82 82 79 92L72 90Z', h) + p('M72 80L88 74L87 88Z', C.black) + p('M72 80L64 74L66 88Z', C.black);
STRANDS.cesar = ['M45 29C48 21 56 17.500 66 18M43 35C43 29 46 25 50 23', 'M52 25C50 29 50 33 51 36M61 22L61 37M71 25C73 29 73 33 72 37M79 33C80 30 79 27 77 24'];
STRANDS.coleta = STRANDS.entradas;

Object.assign(FACE, {
  // Patilla angosta que se junta con el bigote.
  rusa: (h) => mirror(p('M37 47L38 66C41 73 49 74 54 69.500C57 67.500 59 66.500 60.500 66.500L60 62.500C55 62 50 64 47.500 66.500C45.500 64 44.500 58 44 51Z', h)) + fine('M42 55L43 67M78 55L77 67M50 67.500C53 65.500 56 64.500 59 64.500M70 67.500C67 65.500 64 64.500 61 64.500', '#ffffff38', 1),
  mosca: (h) => p('M57 74.500C59 73.500 61 73.500 63 74.500L61.500 80.500L58.500 80.500Z', h, 'stroke-width="1.500"'),
});

Object.assign(EXTRAS, {
  correaje: () => mirror(p('M32 95.500L40 92.600L81 124L70 124Z', C.cream, 'stroke-width="2"') + fine('M37.500 95.500L75 124', '#17202a33', 1)) + p('M54 107.500L66 107.500L66 116.500L54 116.500Z', C.gold, 'stroke-width="1.600"') + fine('M57 112L63 112M60 109.500L60 114.500', '#8a5a12', 1.200),
  bandolera: (o) => p('M78 91L87 94L54 124L42 124Z', o.strap || C.brown, 'stroke-width="2"') + fine('M80.500 94.500L48 124M84 95L52 124', '#ffffff50', 1) + p('M65 101L73 107L68 112.500L60 106.500Z', C.gold, 'stroke-width="1.500"') + p('M66.500 104L70 106.700L67.600 109.300L64 106.600Z', o.strap || C.brown, 'stroke-width="1"'),
  // Palmas bordadas a los lados de la pechera.
  palmas: () => mirror(line('M39.500 99C40 108 41.500 116 43.500 124', C.gold, 1.700) + [104, 110, 116, 122].map((y, i) => `<g transform="translate(${40.200 + i * .9} ${y})" stroke="none">${p('M0 0C-5 0 -7 -3 -7 -6.500C-3 -6 0 -4 0 0Z', C.gold)}${p('M0 0C2.500 -1 3.400 -3.500 2.600 -6C.5 -4.500 -.4 -2 0 0Z', '#ffe08a')}</g>`).join('')),
  // Cruz al cuello.
  cruz: (o) => line('M50 92.500L60 101L70 92.500', INK, 4.600) + line('M50 92.500L60 101L70 92.500', o.ribbon || C.red, 2.800) + `<g transform="translate(60 107.500)">${ring(4, 0, () => p('M-1 -1L-3.400 -7L3.400 -7L1 -1Z', C.white, 'stroke-width="1.300"'))}${dot(0, 0, 2.300, o.ribbon || C.red, 'stroke-width="1.100"')}</g>`,
  // Placa de una orden, sobre el pecho.
  placa: (o) => `<g transform="translate(83 117.500)">${ring(8, 0, () => p('M-2 -2L0 -8L2 -2Z', '#dfe6ea', 'stroke-width="1"'))}${dot(0, 0, 3.400, C.gold, 'stroke-width="1.100"')}${dot(0, 0, 1.600, o.ribbon || C.red, NOLINE)}</g>`,
  cordones: () => cord('M31 101C31 118 43 123 51 107', 1.700) + cord('M34 99C36 111 44 114 50 104', 1.700) + p('M49 103L53 104L51.500 113L48 112Z', C.gold, 'stroke-width="1.200"'),
  // Trencillas que cruzan la pechera.
  alamares: () => mirror([99, 106.500, 114, 121.500].map(y => cord(`M60 ${y}L48.500 ${y - .8}`, 1.500, C.cream) + dot(46.800, y - 1, 1.900, C.cream, 'stroke-width="1.100"')).join('')) + [99, 106.500, 114, 121.500].map(y => dot(60, y, 1.900, C.gold, 'stroke-width="1"')).join(''),
  capa: (o) => p('M1 124C2 102 20 90 43 87L50 95C38 101 34 112 36 124Z', o.cape || C.wine) + p('M70 94L77 87C98 90 117 102 119 124L97 124C97 110 88 99 70 94Z', o.cape || C.wine) + fine('M12 124C13 112 19 103 28 98M24 124C25 114 29 106 36 100M108 124C107 112 101 103 93 98', '#17202a66') + light('M9 112C13 102 22 95 33 92', 1.500, '55') + cord('M47 93.500C54 99 66 99 73 93.500', 1.700) + mirror(dot(46, 92.500, 3, C.gold, 'stroke-width="1.300"')),
  reloj: () => cord('M59 117C53 124 46 122 43 115', 1.200) + dot(59, 117, 1.400, C.gold, 'stroke-width=".9"'),
  galon: () => mirror(line('M42.500 95L47.500 124', INK, 4) + line('M42.500 95L47.500 124', C.gold, 2.400) + fine('M43 98L44.500 97.500M44 104L45.500 103.500M45 110L46.500 109.500M46 116L47.500 115.500', '#8a5a12', 1)),
  sienes: () => mirror(p('M38 43C37.500 48 37.600 52 38 55C40.500 55 42 51 42.300 45.500Z', HAIR.g, NOLINE)),
});
const WORN = ['charreteras', 'galon', 'palmas', 'alamares', 'correaje', 'bandolera', 'banda', 'cordones', 'capa', 'cruz', 'medalla', 'placa', 'reloj'];

// ───────────── Fondos de lugar ─────────────
const far = (inner, alpha = .8) => `<g opacity="${alpha}">${inner}</g>`;
const ridge = (y, color) => p(`M-150 ${y + 12}L-118 ${y - 12}L-96 ${y + 4}L-62 ${y - 24}L-34 ${y}L-12 ${y - 16}L14 ${y - 38}L34 ${y - 14}L60 ${y - 30}L88 ${y - 12}L108 ${y - 40}L132 ${y - 10}L160 ${y - 26}L192 ${y}L224 ${y - 20}L270 ${y + 8}L270 126L-150 126Z`, color, 'stroke-width="2"');
const peaks = (y) => [[14, 38], [108, 40], [-62, 24], [160, 26]].map(([x, h]) => p(`M${x} ${y - h}L${x - 9} ${y - h + 11}L${x - 3} ${y - h + 8.500}L${x + 1} ${y - h + 13}L${x + 5} ${y - h + 8}L${x + 10} ${y - h + 10}Z`, C.white, 'stroke-width="1.400"')).join('');
const water = (y, color) => box(-150, y, 420, 126 - y, color, 'stroke-width="2"') + [5, 13, 22].map((d, i) => light(`M${-150 + i * 9} ${y + d}${'q7 -4 14 0t14 0'.repeat(15)}`, 1.500, '80')).join('');
const MOTIFS = {
  // Aspa de Borgoña: la bandera de los ejércitos del rey.
  aspa: () => far(`<g transform="translate(60 50)">${[45, -45].map(r => `<g transform="rotate(${r})">${p('M-120 -5L-96 -5L-93 -11L-88 -5L-70 -5L-67 -11L-62 -5L-44 -5L-41 -11L-36 -5L36 -5L41 -11L44 -5L62 -5L67 -11L70 -5L88 -5L93 -11L96 -5L120 -5L120 5L98 5L95 11L90 5L72 5L69 11L64 5L46 5L43 11L38 5L-38 5L-43 11L-46 5L-64 5L-69 11L-72 5L-90 5L-95 11L-98 5L-120 5Z', '#b3261e', NOLINE)}</g>`).join('')}</g>`, .72),
  mar: (o) => far(water(72, '#4f96ac') + T.barco(16, 68, .62, o.flag || C.red) + T.barco(108, 70, .5, o.flag || C.red), .9),
  andes: () => far(ridge(74, '#8fa3ad') + peaks(74) + p('M-150 84C-80 72 -10 88 60 80S200 74 270 84V126H-150Z', '#6f8791', 'stroke-width="2"'), .9),
  cerros: () => far(ridge(70, '#b9745a') + p('M-150 84C-80 72 -10 88 60 80S200 74 270 84V126H-150Z', '#8d5a3c', 'stroke-width="2"') + T.cardon(15, 88) + T.cardon(98, 84), .9),
  rio: () => far(p('M-150 70C-90 62 -30 74 30 66S180 64 270 72V126H-150Z', '#5c9a55', 'stroke-width="2"') + water(80, '#6fb0cf') + T.palma(14, 80) + T.palma(106, 78), .9),
  convento: () => far(T.suelo(76, '#7fae55') + T.iglesia(-6, 78) + T.palma(108, 78), .9),
  murallas: () => far(p('M-150 84L-150 60L-136 60L-136 54L-122 54L-122 60L-108 60L-108 54L-94 54L-94 60L-80 60L-80 54L-66 54L-66 60L-52 60L-52 54L-38 54L-38 60L-24 60L-24 54L-10 54L-10 60L4 60L4 54L18 54L18 60L32 60L32 54L88 54L88 60L102 60L102 54L116 54L116 60L130 60L130 54L144 54L144 60L158 60L158 54L172 54L172 60L186 60L186 54L200 54L200 60L214 60L214 54L228 54L228 60L270 60L270 126L-150 126Z', '#c9b28a', 'stroke-width="2"') + fine('M-150 68L270 68M-150 77L270 77M-20 60L-20 68M8 60L8 68M26 60L26 68M96 60L96 68M112 60L112 68M0 68L0 77M18 68L18 77M90 68L90 77M106 68L106 77M8 77L8 88M28 77L28 88M98 77L98 88M114 77L114 88', '#17202a50', 1.200), .9),
};
