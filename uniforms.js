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
// Dónde se retrata a cada uno: un lugar que tuvo que ver con su vida. Quien no figura queda en el campo.
const PERSON_LANDS = {
  mendoza:'sanmartin escalada lasheras maroto', santafe:'belgrano lopez mansilla cabral echevarria zabala', salta:'guemes macacha gorriti moro loreto arenales', jujuy:'azurduy castelli necochea laserna lahera pezuela',
  mar:'brown alvear bouchard falucho posadas senapereira trehouart', larioja:'quiroga penaloza chacha felipevarela ares omill', cordoba:'paz bustos', sanjuan:'sarmiento delcarril acha paula chapanay',
  entrerios:'artigas urquiza delfina ramirez echague', tucuman:'lamadrid avellaneda heredia monteagudo remedios paso laprida tristan', buenosaires:'rivadavia rodriguez dorrego ezcurra saavedra mitre pueyrredon cespedes pedraza',
  salon:'varela cruzvarela mariquita moreno alberdi cuenca manso lopezyplanes eduarda rosende manuelita', santiago:'ibarra', corrientes:'camila andresito', noche:'meneses', sanluis:'calfucura warnes osorio',
};
const LAND_OF_PERSON = Object.fromEntries(Object.entries(PERSON_LANDS).flatMap(([land, ids]) => ids.split(' ').map(id => [id, land])));
/** Bandera blanca con el aspa roja de Borgoña, la de los ejércitos del rey. */
const kingsFlag = (x, y, k) => O.bandera(x, y, k, { c1:'#f4ecd8', c2:'#f4ecd8' }) + `<g transform="translate(${x} ${y}) scale(${k})">${line('M8 -84C26 -74 46 -58 64 -46M64 -80C46 -70 26 -60 8 -48', '#b3261e', 5)}${fine('M16 -84L13 -76M30 -74L26 -66M46 -64L41 -56M56 -80L60 -72M42 -73L47 -65M26 -64L31 -56', '#b3261e', 3)}</g>`;
// Lo que acompaña a cada uno en su fondo.
const PERSON_PROPS = {
  belgrano: () => O.bandera(92, 92, .92), brown: () => piece('barco', 14, 66, .42), bouchard: () => piece('barco', 106, 66, .42), posadas: () => piece('barco', 12, 66, .4), trehouart: () => piece('barco', 108, 64, .46), senapereira: () => piece('barco', 12, 64, .44),
  lopez: () => O.lanzas([[14, 96, -5], [106, 96, 5]]), quiroga: () => O.lanzas([[10, 96, -6], [24, 92, -2], [104, 96, 6]]), penaloza: () => O.lanzas([[104, 94, 4]]), chacha: () => O.lanzas([[12, 94, -4]]), artigas: () => O.lanzas([[102, 96, 5]]),
  paz: () => O.canon(106, 92, .5, true), zabala: () => piece('iglesia', 98, 74, .4), cabral: () => piece('iglesia', 16, 74, .4), rosas: () => piece('rancho', 102, 78, .42), gaucho: () => piece('rancho', 100, 78, .44), lavalle: () => O.lanzas([[12, 96, -4], [106, 96, 4]], C.sky), necochea: () => O.lanzas([[106, 96, 5]], C.sky),
  tristan: () => kingsFlag(84, 84, .7), pezuela: () => kingsFlag(84, 84, .7), osorio: () => kingsFlag(84, 84, .7), calfucura: () => O.lanzas([[14, 96, -5]], C.cream), tenorio: () => O.fusiles([[14, 96, -5], [106, 96, 5]]), meneses: () => O.fusiles([[104, 96, 4]]), pedraza: () => O.fusiles([[14, 96, -4]]),
};
const seedOf = (id) => [...id].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) >>> 0, 7);
/** Fondo de un retrato: el paisaje grabado, teñido con el color de esa persona. */
function backdrop(id, person) {
  const land = LAND_OF_PERSON[id] || 'campo', n = seedOf(id);
  const shift = land === 'salon' ? 480 : 420 + n % 5 * 30;
  return landIn(land, 72 + n % 4 * 3, .4375, shift) + wash(person.bg, .3) + (PERSON_PROPS[id]?.() || '');
}
/** Nadie posa igual: cada busto queda un poco más cerca, más lejos o hacia un costado. */
function posed(id, art) {
  const n = seedOf(id), k = [.9, .94, .97][n % 3], x = [-4, -1.500, 1.500, 4][(n >>> 4) % 4];
  return `<g transform="translate(${(60 * (1 - k) + x).toFixed(1)} ${(124 * (1 - k)).toFixed(1)}) scale(${k})">${art}</g>`;
}
