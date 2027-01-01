'use strict';

// Lo que distingue una cara de otra: ojos, cejas, nariz, boca, mandíbula, mirada e inclinación. Y el pulso de la mano que dibuja.
const EYES = { // [giro, ancho, alto, párpado]
  grandes:[0, 1.08, 1.18, 0], rasgados:[-8, 1.06, .84, 0], caidos:[9, 1, .96, 1], hundidos:[2, .94, .86, 1], redondos:[-2, .96, 1.22, 0], serenos:[0, 1.04, .9, 1], vivos:[-5, 1.04, 1.06, 0],
};
const BROWS = {
  tupidas:'M41.500 42.600C44 36 52 35.800 57.300 40.300L56.600 44C51 41.200 46.500 41 42.200 45Z', finas:'M43.500 41.300C47 37.800 52 37.700 56 40.400C52 39.400 47.500 39.400 43.500 41.300Z', arqueadas:'M42.500 42.500C45 35.500 52 34.800 56.500 40.500L55.800 42C51.500 37.800 46.500 38.300 42.800 43.600Z',
  rectas:'M42.300 40.300L56.800 40.800L56.500 43.600L42.500 42.900Z', fruncidas:'M42 39.300C46 36.800 53 39.500 57.800 44.300L56.500 46.400C51.500 42.400 47 41.300 42.300 41.900Z', pobladas:'M41.300 41.600C45.500 36.800 52 37.600 58 42.600L57.300 46.800C52 43.300 46.800 42.300 42 45.200Z', caidas:'M42 44.500C45 40.300 51 37.800 56.500 38.400L56.300 41C51 40.700 46.500 42.600 42.800 46Z',
};
// Cada nariz: contorno y sombra del costado.
const NOSES = {
  recta:['M59 50C58.500 54 55.800 57 56.500 59.300C57 60.800 59 60.800 60 61.300C61.500 61.500 63 61 63.800 59.800', 'M60.500 47C62.500 53 64.500 57 64 60C62.500 61.500 60.500 61.300 59.500 60.500C61 56 61 51 60.500 47Z'],
  aguilena:['M58.300 45.500C59 48 56.300 50.500 55.200 53.800C54.300 57 53.800 59.500 55.300 60.800C57 61.600 58.500 61.500 60 63.400C61.600 62.600 63.300 62.600 64.300 60.900', 'M60.500 45C63.500 51 66 57 64.800 61C63 62.700 61 62.800 60 62.800C61.300 57 61.300 51 60.500 45Z'],
  ancha:['M58.500 52C57.500 55 53.800 57 53.700 59.500C53.800 61.800 56.500 61.800 58 61.300C59.300 62.600 61.300 62.600 62.500 61.300C64.500 61.800 66.500 61.300 66.500 59.200C66.300 57.800 65.500 57 64.800 56.300', 'M61 49C63 54 66.500 56.500 66.300 60C64.500 61.800 61.500 62 60 61.800C61.500 57 61.500 53 61 49Z'],
  chica:['M58.800 54.500C58 56 56.800 57.200 57.200 58.600C57.800 59.800 59 59.600 60 60.100C61 60.100 62.300 59.700 62.800 58.600', 'M60.500 50C61.800 54 63.500 56.500 63 59C62 60 60.800 60 60 59.800C61 56 61 53 60.500 50Z'],
  respingada:['M58.500 48.500C59 52.500 57.300 55 56 57C55.300 58.500 56.300 59.800 57.800 59.500C59 60.800 61.300 60.800 62.300 59.500C63.800 59.700 64.500 58.500 63.900 57.400', 'M60.500 47C62 52 64.300 55 63.800 58.300C62.500 59.800 61 60 60 60C61.300 56 61 51 60.500 47Z'],
  gruesa:['M57.800 49C57.300 53 53.500 55 52.800 58.300C52.500 61.300 55.300 62.300 57.200 61.300C58.700 63.300 62 63.300 63.300 61.300C65.300 62.300 67.800 61 67.300 58.200C67 56.800 66 55.600 65.200 55', 'M61 47C63 52 67.500 55.500 67.200 59.500C65.500 62 62 63 60 62.600C61.800 57 62 52 61 47Z'],
  larga:['M58.800 47C58.500 53 56 58 55.700 61C56 63 58.300 62.800 60 64C61.800 63.500 63.500 63.200 64 61.300', 'M60.500 45C62 53 65 58.500 64.300 62C63 63.400 61 63.500 60 63.400C61.500 57 61.300 51 60.500 45Z'],
};
// Boca: [relleno de los labios, línea, sombra de abajo]. `mm` va en el hombre y `ww` en la mujer cuando cambian.
const MOUTHS = {
  fina:['M53 69.500C57 68.300 63 68.300 67 69.500C63 71.300 57 71.300 53 69.500Z', 'M52.500 69.500C57 70 63 70 67.500 69.300', 'M57 74C59 73.400 61 73.400 63 74'],
  llena:['M52.500 69.500C55.500 65.800 58.500 65.200 60 66.700C61.500 65.200 64.500 65.800 67.500 69.500C64 76 56 76 52.500 69.500Z', 'M53 69.400C57 70.800 63 70.800 67 69.400', 'M56.500 77.300C59 78 61 78 63.500 77.300'],
  ancha:['M50.500 69C55.500 67 58.500 67 60 67.800C61.500 67 64.500 67 69.500 69C65 73.800 55 73.800 50.500 69Z', 'M50 68.500C56 70.700 64 70.700 70 68.500', 'M56 76C59 75.300 61 75.300 64 76'],
  sonrisa:['M51.500 67.300C55 68 65 68 68.500 67.300C66 74.800 54 74.800 51.500 67.300Z', 'M50.500 66.300C52 67.500 52 67.600 51.500 67.600C56 68.600 64 68.600 68.500 67.600C68.200 67.300 68.500 67 69.500 66.300', 'M56.500 77C59 77.800 61 77.800 63.500 77', 1],
  media:['M53.500 70C57 68 59 67.900 60.500 68.300C62 67.500 65 66.800 67.500 67C64.500 72 57 73 53.500 70Z', 'M53 70.300C58 71 64 69.500 68.300 66.500', 'M57 75C59.500 74.600 61.500 74 63.500 73.400'],
  apretada:['M54 70C57 69 63 69 66 70C63 71.500 57 71.500 54 70Z', 'M52.500 71.500C55 69.300 65 69.300 67.500 71.500', 'M56 75.500C58.500 73.800 61.500 73.800 64 75.500'],
  dulce:['M53.500 69.300C57 68.300 63 68.300 66.500 69.300C64 73.800 56 73.800 53.500 69.300Z', 'M51.300 67.600C54.500 71 65.500 71 68.700 67.600', 'M56.500 76C59 76.700 61 76.700 63.500 76'],
  severa:['M53 70C57 69 63 69 67 70C65.500 75 54.500 75 53 70Z', 'M50.300 70.900C53.500 69.100 57 68.900 60 69.500C63 68.900 66.500 69.100 69.700 70.900', 'M55.500 77.300C58.500 76 61.500 76 64.500 77.300'],
  chica:['M55 69.300C57 66.700 59 66.300 60 67.200C61 66.300 63 66.700 65 69.300C62.500 73.500 57.500 73.500 55 69.300Z', 'M55.300 69.300C58 70 62 70 64.700 69.300', 'M57.500 76C59 76.500 61 76.500 62.500 76'],
};
// Del pómulo para abajo: la frente es común para que calcen el pelo y los sombreros.
const JAWS = {
  cuadrada:'L80.500 62C80 73 74 80 67 82.500C63 83.500 57 83.500 53 82.500C46 80 40 73 39.500 62Z', afilada:'L78.500 60C76 71 67 84.500 60 85C53 84.500 44 71 41.500 60Z', redonda:'L81.500 62C82 74 71 81.500 60 81.500C49 81.500 38 74 38.500 62Z',
  ovalada:'L80.200 60C79.500 72.500 71 84 60 84.500C49 84 40.500 72.500 39.800 60Z', pesada:'L81 61C82.800 71 78.500 80 70 84C64 86 56 86 50 84C41.500 80 37.200 71 39 61Z',
  larga:'L79.800 62C79 76 69.500 87 60 87C50.500 87 41 76 40.200 62Z', ancha:'L82 63C82.500 75 74 83 65 84.500C62 85 58 85 55 84.500C46 83 37.500 75 38 63Z', corta:'L79.500 58C78 69 69 78 60 78.500C51 78 42 69 40.500 58Z',
};
const BROWLINE = 'M39 46C39 28 48 21 60 21C72 21 81 28 81 46';
const BALD = 'M39 46C36.500 24 46 12.500 60 12.500C74 12.500 83.500 24 81 46'; // Calva: se ve el cráneo entero.

// nariz · boca · ojos · cejas · mandíbula · inclinación · mirada
const LOOKS = {
  sanmartin:'aguilena fina grandes tupidas cuadrada 0 0', belgrano:'recta fina serenos arqueadas ovalada -2 1', guemes:'recta media vivos tupidas larga 3 -1', azurduy:'recta fina serenos rectas ovalada -3 1', brown:'recta fina hundidos rectas cuadrada 2 1', artigas:'aguilena apretada serenos tupidas ovalada 0 -1',
  lopez:'ancha media serenos rectas ovalada 2 1', quiroga:'ancha apretada grandes fruncidas ancha -2 0', paz:'larga fina caidos rectas ovalada 2 -1', rosas:'recta fina serenos rectas redonda 0 1', sarmiento:'gruesa severa hundidos pobladas pesada -1 1', urquiza:'recta severa serenos pobladas cuadrada 1 -1',
  lavalle:'chica media vivos finas afilada -4 1', rivadavia:'gruesa fina grandes arqueadas redonda 0 -1', varela:'larga fina serenos tupidas larga -2 1', rodriguez:'larga apretada caidos rectas larga -1 0', lamadrid:'recta media vivos tupidas ovalada 3 -1', delcarril:'larga fina serenos rectas ovalada 2 1',
  cruzvarela:'recta fina serenos rectas larga 2 0', penaloza:'ancha apretada serenos tupidas cuadrada -2 1', dorrego:'recta sonrisa vivos arqueadas ovalada 3 1', ibarra:'recta severa serenos rectas cuadrada 0 -1', acha:'recta media serenos tupidas larga -3 1', avellaneda:'chica chica redondos finas corta 2 1',
  mariquita:'larga dulce serenos arqueadas ovalada 3 1', ezcurra:'recta apretada serenos fruncidas cuadrada -2 -1', mansilla:'recta fina serenos rectas ovalada 2 1', bustos:'ancha apretada serenos tupidas cuadrada 2 1', heredia:'recta fina serenos finas ovalada -2 1', moreno:'recta media serenos tupidas ovalada 2 1',
  saavedra:'aguilena apretada caidos tupidas larga -1 -1', castelli:'larga fina serenos arqueadas ovalada 2 0', monteagudo:'recta llena rasgados arqueadas afilada -4 1', alberdi:'larga fina serenos rectas larga -2 1', mitre:'larga fina serenos rectas larga -2 1', pueyrredon:'recta media serenos finas redonda 2 -1', alvear:'recta fina serenos rectas cuadrada -2 -1',
  macacha:'recta dulce vivos arqueadas ovalada -4 1', remedios:'ancha llena grandes rectas redonda 2 0', cespedes:'aguilena severa serenos rectas ovalada -2 1', pedraza:'recta fina serenos rectas ovalada 3 -1', echevarria:'respingada dulce grandes finas ovalada -4 1', cuenca:'chica llena caidos arqueadas corta 4 -1',
  camila:'recta fina serenos finas ovalada -3 1', manuelita:'respingada sonrisa grandes arqueadas redonda 4 -1', manso:'ancha severa caidos rectas pesada -2 1', gorriti:'larga dulce serenos finas ovalada 2 -1', chacha:'recta fina serenos rectas ovalada 0 -1', escalada:'chica chica caidos finas afilada -4 -1',
  meneses:'respingada fina vivos rectas ovalada 2 1', delfina:'recta dulce vivos arqueadas ovalada -4 -1', rosende:'larga dulce redondos finas ovalada 3 1', moro:'recta llena serenos finas ovalada -3 -1', ares:'recta apretada vivos tupidas cuadrada 2 1', arenales:'aguilena apretada hundidos fruncidas cuadrada -2 1',
  warnes:'aguilena media serenos tupidas ovalada 3 -1', lasheras:'ancha apretada hundidos rectas cuadrada 0 1', necochea:'aguilena media vivos arqueadas afilada -3 -1', bouchard:'recta fina vivos tupidas cuadrada 2 1', falucho:'ancha llena grandes rectas cuadrada 0 1', cabral:'ancha sonrisa redondos arqueadas redonda -3 1',
  gaucho:'ancha media serenos tupidas cuadrada 3 1',
  tenorio:'ancha llena serenos rectas ovalada 3 -1', paso:'larga media caidos caidas ovalada -2 1', laprida:'recta fina serenos tupidas cuadrada 2 1', lopezyplanes:'respingada sonrisa vivos arqueadas redonda -4 1', esteban:'recta fina serenos rectas ovalada 3 -1', eduarda:'respingada sonrisa vivos finas corta -4 -1',
  posadas:'aguilena apretada caidos tupidas redonda -2 1', tristan:'recta media vivos rectas afilada 3 -1', zabala:'respingada fina redondos arqueadas larga -3 1', pezuela:'larga apretada hundidos fruncidas ancha 1 -1', lahera:'aguilena fina rasgados fruncidas afilada -4 1', maroto:'ancha apretada hundidos tupidas cuadrada 0 1',
  laserna:'aguilena fina serenos rectas larga 2 -1', osorio:'chica apretada vivos fruncidas redonda -3 1', rondeau:'larga media caidos caidas cuadrada 3 1', senapereira:'ancha llena serenos tupidas ancha -2 -1', echague:'recta fina serenos tupidas cuadrada 2 1', trehouart:'respingada fina vivos rectas larga -3 1', omill:'aguilena fina hundidos caidas afilada 2 -1',
  paula:'recta dulce serenos caidas ovalada 2 1', felipevarela:'aguilena apretada hundidos fruncidas larga -1 1', andresito:'ancha ancha rasgados rectas ancha 2 1', ramirez:'aguilena fina vivos tupidas ovalada -3 1', loreto:'larga dulce serenos arqueadas ovalada 3 1', calfucura:'aguilena apretada rasgados rectas cuadrada 0 -1', chapanay:'ancha fina serenos tupidas cuadrada -3 1',
};
const pick = (list, n) => list[n % list.length];
/** Rasgos de una cara: los suyos si tiene, o unos que salen siempre iguales de su propia descripción (tropas y rivales). */
function lookOf(o) {
  if (o.look) return o.look;
  const id = Object.keys(LOOKS).find(x => PEOPLE[x] === o);
  let list;
  if (id) list = LOOKS[id].split(' ');
  else {
    let n = 7;
    for (const ch of JSON.stringify(o)) n = (n * 31 + ch.charCodeAt(0)) >>> 0;
    const keys = (x) => Object.keys(x), next = () => (n = (n * 1103515245 + 12345) >>> 0) >>> 9;
    list = [pick(keys(NOSES), next()), o.smile ? 'sonrisa' : pick(o.stern ? ['apretada', 'fina', 'ancha'] : ['fina', 'llena', 'ancha', 'media', 'chica'], next()), pick(keys(EYES), next()), o.stern ? pick(['fruncidas', 'rectas', 'tupidas'], next()) : pick(['tupidas', 'finas', 'arqueadas', 'rectas', 'caidas'], next()), pick(o.woman ? ['afilada', 'redonda', 'corta', 'larga'] : keys(JAWS), next()), next() % 7 - 3, next() % 3 - 1];
  }
  const [nose, mouth, eyes, brows, jaw, tilt, gaze] = list;
  return { nose, mouth, eyes, brows, jaw, tilt:+tilt, gaze:+gaze, build:buildOf(o, jaw) };
}

// ───────────── El pulso ─────────────
/** Redibuja los trazos como a mano: corre apenas cada punto y curva un poco las rectas. Siempre da lo mismo para la misma semilla. */
function handDrawn(svg, amount, seed = 11) {
  let n = seed;
  const shake = (k = amount) => ((n = (n * 16807) % 2147483647) / 2147483647 - .5) * 2 * k;
  return svg.replace(/ d="([^"]+)"/g, (all, d) => {
    if (/[a-yA]/.test(d.replace(/[zZ]/g, ''))) return all; // Comandos relativos y arcos: quedan como están.
    let out = '', x = 0, y = 0, x0 = 0, y0 = 0;
    for (const [, cmd, args] of d.matchAll(/([MLHVCQSTZz])([^MLHVCQSTZz]*)/g)) {
      const v = (args.match(/-?(?:\d+\.?\d*|\.\d+)/g) || []).map(Number);
      const to = (a, b) => {
        const long = Math.hypot(a - x, b - y);
        const bend = long > 7 ? shake(Math.min(long * .016, amount * 2.4)) : 0;
        const nx = a + shake(), ny = b + shake();
        out += bend ? `Q${((x + a) / 2 - (b - y) / long * bend * 2).toFixed(2)} ${((y + b) / 2 + (a - x) / long * bend * 2).toFixed(2)} ${nx.toFixed(2)} ${ny.toFixed(2)}` : `L${nx.toFixed(2)} ${ny.toFixed(2)}`;
        x = a; y = b;
      };
      if (cmd === 'Z' || cmd === 'z') { if (Math.hypot(x0 - x, y0 - y) > 7) to(x0, y0); out += 'Z'; x = x0; y = y0; }
      else if (cmd === 'M') { [x, y] = v; x0 = x; y0 = y; out += `M${(x + shake()).toFixed(2)} ${(y + shake()).toFixed(2)}`; for (let i = 2; i < v.length; i += 2) to(v[i], v[i + 1]); }
      else if (cmd === 'L') for (let i = 0; i < v.length; i += 2) to(v[i], v[i + 1]);
      else if (cmd === 'H') v.forEach(a => to(a, y));
      else if (cmd === 'V') v.forEach(b => to(x, b));
      else { out += cmd + v.map(a => (a + shake()).toFixed(2)).join(' '); [x, y] = v.slice(-2); }
    }
    return ` d="${out}"`;
  });
}
