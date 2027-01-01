'use strict';

// Ataques especiales: una escena propia para el poder de cada protagonista.
// Cada escena tiene art(s), que devuelve el dibujo, y play(s), que lo anima. El escenario mide 480x240 (x de -40 a 440);
// en pantallas verticales solo se ve el centro (x de 100 a 300), así que lo importante va ahí.
// s: { leader, portrait, name, side, cards } — cards son las cartas afectadas ({ cardId, shown }).
// La lanza se alza derecha: girarla con el brazo la cruzaría por delante de la cara.
const LIFT = [{ transform:'none' }, { transform:'translate(3px,-20px) rotate(9deg)' }, { transform:'translate(1px,-9px) rotate(5deg)' }];
const act = (selector, frames, ms, delay = 0, gap = 0, options = {}) => Promise.all([...$('scene').querySelectorAll(`.stage ${selector}`)].map((el, i) =>
  anim(el, el.matches('[data-weapon=lanza] .arm') ? LIFT : frames, ms, { ...options, delay: skipping || calm() ? 0 : (delay + i * gap) * PACE[profile.speed] })));
const sway = (selector, frames, ms) => loop($('scene').querySelectorAll(`.stage ${selector}`), frames, ms);
const cue = async (name, ms = 0) => { await pause(ms); if (!skipping) playSound(name); };
const moves = (...list) => list.map(transform => ({ transform }));
const APPEAR = [{ opacity:0 }, { opacity:1 }];
const POP = [{ opacity:0, transform:'scale(.2)' }, { opacity:1, transform:'scale(1.15)', offset:.7 }, { opacity:1, transform:'none' }];
const BLAST = [{ opacity:0, transform:'scale(.1)' }, { opacity:1, transform:'scale(1)', offset:.35 }, { opacity:0, transform:'scale(1.5)' }];
const SWING = moves('none', 'rotate(-62deg)', 'rotate(-34deg)');
const quake = (ms = 320, delay = 0) => act('.all', moves('none', 'translate(5px,-4px)', 'translate(-5px,3px)', 'translate(3px,2px)', 'none'), ms, delay);

// Piezas de dibujo
const times = (n, draw) => Array.from({ length:n }, (_, i) => draw(i)).join('');
const g = (cls, inner) => `<g class="fx ${cls}">${inner}</g>`;
const at = (x, y, inner, k = 1, flip = false) => `<g transform="translate(${x} ${y}) scale(${flip ? -k : k} ${k})">${inner}</g>`;
const sky = (c, dark = false) => box(-60, -20, 520, 290, c, NOLINE) + box(-60, -20, 520, 220, dark ? 'url(#g-foot)' : 'url(#g-sky)', NOLINE);
// Fondo grabado de landscapes.js: el sol queda detrás de la figura.
const view = (id) => { const [plate, mid, edge] = plateOf(id); return box(-60, -20, 520, 290, edge, NOLINE) + `<radialGradient id="glow-${id}"><stop offset=".55" stop-color="${mid}" stop-opacity=".9"/><stop offset="1" stop-color="${mid}" stop-opacity="0"/></radialGradient><circle cx="200" cy="110" r="330" fill="url(#glow-${id})" stroke="none"/><image href="assets/fondos/${plate}.webp" x="-60" y="-40" width="520" height="292.500" opacity=".62"/>`; };
// Piezas grabadas de assets/escenas (hechas con herramientas/grabado/escenas.py).
const plate = (name, x, y, w, h, more = '') => `<image href="assets/escenas/${name}.webp" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none" ${more}/>`;
let clips = 0;
/** Una forma de color con su grabado recortado encima. */
const etched = (d, c, image) => { const id = `etched-${++clips}`; return p(d, c, NOLINE) + `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${image}</g>`; };
const land = (y, c) => etched(`M-60 ${y}C60 ${y - 9} 130 ${y + 5} 210 ${y - 2}S350 ${y - 7} 460 ${y}L460 270L-60 270Z`, c, plate('suelo', -60, y - 10, 520, 110, 'opacity=".62"')) + fine(`M-60 ${y}C60 ${y - 9} 130 ${y + 5} 210 ${y - 2}S350 ${y - 7} 460 ${y}`, '#17202a99', 1.4);
const snow = (d, c, y) => etched(d, c, plate('nieve', -60, y, 520, 150, 'opacity=".75"')) + fine(d.split('L')[0], '#24426e99', 1.4);
const sea = (y, c, o = .8) => etched(`M-100 ${y}${times(16, () => 'q9 -5 18 0t18 0')}L480 290L-100 290Z`, c, plate('agua', -100, y - 6, 580, 110, `opacity="${o}"`));
const boards = (y, c, h = 120) => box(-60, y, 520, h, c, NOLINE) + plate('madera', -60, y, 520, h) + line(`M-60 ${y}L460 ${y}`, INK, 2);
const curtain = (d, c, x) => etched(d, c, plate('cortina', x, -20, 270, 285));
const hero = (id, x, y, h, flip = false, trait) => at(x, y, `<g data-weapon="${trait || cardOf(id)?.trait || 'sable'}">${at(-80, -222, figureFor(id, trait).replace(/^<svg[^>]*>|<\/svg>$/g, ''))}</g>`, h / 222, flip);
const shadow = (x, y, r) => oval(x, y, r, r * .16, '#17202a55', NOLINE);
const emblem = (r) => times(12, i => `<path d="M0 ${-r * 1.4}L0 ${-r * 2.1}" stroke="${C.gold}" stroke-width="2" transform="rotate(${i * 30})"/>`) + dot(0, 0, r, C.sun, 'stroke-width="1.400"');
const banner = (x, y, k, stripes) => at(x, y, line('M0 4L0 -92', C.brown, 3.500) + dot(0, -94, 3, C.gold) + g('cloth', stripes.map((c, i) => p(`M1 ${-88 + i * 14}C16 ${-94 + i * 14} 32 ${-80 + i * 14} 60 ${-88 + i * 14}L60 ${-74 + i * 14}C32 ${-66 + i * 14} 16 ${-80 + i * 14} 1 ${-74 + i * 14}Z`, c, 'stroke-width="1.200"')).join('')), k);
const tent = (x, y, k = 1, c = C.cream) => at(x, y, p('M-30 0L0 -38L30 0Z', c) + p('M0 -38L30 0L12 0Z', '#17202a33', NOLINE) + p('M-8 0L0 -20L8 0Z', C.black) + line('M0 -38L0 -48', INK, 2) + p('M0 -48L12 -44L0 -40Z', C.red, 'stroke-width="1.200"'), k);
const blast = (x, y, r, cls = 'boom') => at(x, y, g(cls, plate('destello', -r * 1.35, -r * 1.35, r * 2.7, r * 2.7)));
const puff = (x, y, r) => plate('humo', x - r * 2.1, y - r * 2.1, r * 4.2, r * 4.2);
const sunrays = (x, y, color = '#ffffff40') => at(x, y, g('rays', times(16, i => `<path d="M0 0L-16 -260L16 -260Z" fill="${color}" stroke="none" transform="rotate(${i * 22.5})"/>`)));
const book = (c) => p('M-13 -9L0 -5L13 -9L13 7L0 11L-13 7Z', c) + p('M-11 -10L0 -7L11 -10L11 4L0 8L-11 4Z', C.white, 'stroke-width="1.200"') + fine('M0 -7L0 8M-8 -5L-3 -3.500M-8 -1L-3 .5M3 -3.500L8 -5M3 .5L8 -1');

/** Carta chica del escenario. Si no se puede mostrar, va boca abajo. */
const CARD_BACK = '<image href="assets/fondos/dorso.webp" x="-20" y="-26" width="40" height="52"/>' + box(-20, -26, 40, 52, 'none', 'rx="1.500"');
const cardFront = (id) => box(-20, -26, 40, 52, C.white, 'rx="4"') + `<svg x="-17" y="-23" width="34" height="34" viewBox="0 0 120 120">${artFor(id).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>` + box(-17, -23, 34, 34, 'none', 'stroke-width="1.200"')
  + `<text x="0" y="21" text-anchor="middle" stroke="none" fill="${INK}" font-weight="800" font-size="${Math.min(7.5, 62 / shortName(cardOf(id).name).length)}" font-family="Archivo, sans-serif">${shortName(cardOf(id).name)}</text>`;
const token = (card, x, y, k = 1, cls = 'target') => at(x, y, g(cls, card?.shown ? cardFront(card.cardId) : CARD_BACK), k);

const POWER_SCENES = {
  // Cruzar los Andes: la columna sube por la cordillera al amanecer.
  sanmartin: {
    art: (s) => view('mendoza')
      + snow('M-60 196C60 190 110 172 170 166S330 150 460 128L460 270L-60 270Z', '#dfeaf2', 126) + times(6, i => at(410 - i * 48, 140 + i * 8.500, g('rider', T.jinete(0, 0, .62, C.navy, i % 2 ? C.white : C.brown)))) + snow('M-60 218C80 204 200 222 460 208L460 270L-60 270Z', '#f6fafc', 190)
      + shadow(160, 216, 30) + g('hero', hero(s.portrait, 160, 217, 138)) + token(s.cards[0], 252, 172, 1.25) + times(40, i => dot(i * 53 % 430, i * 37 % 200, 1.2 + i % 3 * .6, C.white, `${NOLINE} class="fx snow"`)),
    play: async () => {
      act('.far', moves('translateY(60px)', 'none'), 900); act('.near', moves('translateY(90px)', 'none'), 800); act('.sun', moves('translateY(90px)', 'none'), 1300);
      act('.snow', moves('translate(70px,-60px)', 'translate(-90px,120px)'), 2300); act('.rider', [{ transform:'translate(-330px,58px)' }, { transform:'none' }], 1300, 0, 70, { easing:'linear' });
      cue('gallop', 250); cue('gallop', 750); act('.target', [{ opacity:0 }, { opacity:0 }], 10);
      await act('.hero', [{ opacity:0, transform:'translateY(60px)' }, { opacity:1, transform:'none' }], 500, 300);
      playSound('rise'); await act('.arm', SWING, 420); await act('.target', POP, 420); cue('buff');
      await act('.target', moves('none', 'translate(12px,-10px) rotate(9deg)', 'none'), 420);
    },
  },
  // Enarbolar la bandera: la bandera sube junto al río y la tropa la recibe.
  belgrano: {
    art: (s) => view('santafe') + land(172, '#5f6a2c')
      + g('troop-a', at(-10, 172, T.tropa(20, 5, C.navy), .95) + at(-110, 172, T.tropa(20, 5, C.navy), .95)) + g('troop-b', at(292, 172, T.tropa(20, 5, C.navy), .95) + at(392, 172, T.tropa(20, 5, C.navy), .95))
      + line('M200 208L200 24', C.brown, 4.500) + dot(200, 22, 5, C.gold) + g('flag', `<g class="fx cloth">${(s.portrait === 'belgrano' ? [C.sky, C.white, C.sky] : [C.red, C.cream, C.red]).map((c, i) => p(`M202 ${30 + i * 19}C224 ${22 + i * 19} 250 ${42 + i * 19} 288 ${30 + i * 19}L288 ${49 + i * 19}C250 ${61 + i * 19} 224 ${41 + i * 19} 202 ${49 + i * 19}Z`, c)).join('')}</g>`)
      + shadow(150, 214, 30) + g('hero', hero(s.portrait, 150, 215, 138)) + token(s.cards[0], 254, 178, 1.2),
    play: async () => {
      act('.rays', [{ opacity:0, transform:'none' }, { opacity:1, transform:'rotate(40deg)' }], 2200); act('.target', [{ opacity:0 }, { opacity:0 }], 10);
      act('.troop-a', moves('translateX(-120px)', 'none'), 600); act('.troop-b', moves('translateX(120px)', 'none'), 600); cue('drum', 100); cue('drum', 500);
      sway('.cloth', moves('skewY(-4deg)', 'skewY(5deg)'), 420);
      act('.hero', [{ opacity:0, transform:'translateX(-60px)' }, { opacity:1, transform:'none' }], 420); act('.arm', moves('none', 'rotate(-70deg)'), 800, 400);
      await act('.flag', moves('translateY(115px)', 'none'), 1150, 250, 0, { easing:'cubic-bezier(.3,.7,.3,1)' });
      playSound('union'); await act('.target', POP, 420); await act('.target', moves('none', 'scale(1.22)', 'scale(1.1)'), 360);
    },
  },
  // Guerra de guerrillas: de noche, salen del monte y caen sobre el campamento.
  azurduy: {
    art: (s) => view('noche') + land(166, '#2b3350')
      + g('camp', tent(248, 172, 1.1) + tent(296, 178, 1.25) + tent(346, 172, 1.1)) + blast(255, 155, 36) + blast(300, 150, 48) + blast(345, 158, 34)
      + times(5, i => at(212 - i * 34, 186 + i % 2 * 14, g('raider', T.jinete(0, 0, .85, [C.red, C.wine, C.cream][i % 3], [C.brown, C.black][i % 2])))) + g('bush', times(7, i => plate('monte', i * 27 - 50, 184 - i % 2 * 9, 62, 62))) + shadow(142, 226, 30) + g('hero', hero(s.portrait, 142, 228, 136)),
    play: async () => {
      act('.boom', [{ opacity:0 }, { opacity:0 }], 10); act('.hero', [{ opacity:0, transform:'translateY(90px)' }, { opacity:1, transform:'none' }], 380, 200); act('.bush', moves('none', 'rotate(2deg)', 'rotate(-2deg)', 'none'), 400);
      cue('gallop', 200); act('.arm', SWING, 380, 500);
      await act('.raider', [{ opacity:0, transform:'translate(-190px,24px)' }, { opacity:1, transform:'translate(-90px,-8px)', offset:.5 }, { opacity:1, transform:'none' }], 850, 200, 70, { easing:'ease-in' });
      cue('cannon'); cue('cannon', 220); quake(500); act('.camp', [{ transform:'none', opacity:1 }, { transform:'translateY(16px) scale(1.05,.3)', opacity:.7 }], 500, 120);
      act('.raider', moves('none', 'translate(130px,-6px)'), 700, 0, 40); await act('.boom', BLAST, 620, 0, 170);
    },
  },
  // Guerra gaucha: boleadoras que atrapan al rival.
  guemes: {
    art: (s) => view('jujuy')
      + times(4, i => at(60 + i * 95, 160 + i % 2 * 4, g('gaucho-a', T.jinete(0, 0, .6, C.red, C.black)))) + times(8, i => at(i * 55, 176, g('cloud', puff(0, 0, 12)))) + token(s.cards[0], 252, 160, 1.6)
      + at(252, 160, g('rope', times(3, i => `<path class="coil" pathLength="1" d="M-38 ${-20 + i * 18}C-14 ${-10 + i * 18} 14 ${-10 + i * 18} 38 ${-20 + i * 18}" fill="none" stroke="${INK}" stroke-width="6"/><path class="coil" pathLength="1" d="M-38 ${-20 + i * 18}C-14 ${-10 + i * 18} 14 ${-10 + i * 18} 38 ${-20 + i * 18}" fill="none" stroke="#c98a4b" stroke-width="3"/>`) + dot(-39, 20, 7, C.grey) + dot(39, 18, 7, C.grey) + dot(36, -22, 7, C.grey)))
      + shadow(148, 220, 32) + g('hero', hero(s.portrait, 148, 222, 140)) + at(176, 80, g('bola', g('spin', line('M0 0L0 -24M0 0L21 12M0 0L-21 12', C.brown, 2.5) + dot(0, -26, 6, C.grey) + dot(23, 13, 6, C.grey) + dot(-23, 13, 6, C.grey)))),
    play: async () => {
      act('.rope', [{ opacity:0 }, { opacity:0 }], 10); act('.gaucho-a', moves('translateX(-260px)', 'translateX(120px)'), 2300, 0, 0, { easing:'linear' }); act('.cloud', [{ opacity:0, transform:'scale(.4)' }, { opacity:.8, transform:'translate(-20px,-6px) scale(1)' }, { opacity:0, transform:'translate(-50px,-20px) scale(1.8)' }], 1000, 0, 110);
      cue('gallop', 100); cue('gallop', 650); act('.target', POP, 360, 150); act('.hero', [{ opacity:0, transform:'translateX(-90px)' }, { opacity:1, transform:'none' }], 380);
      act('.arm', moves('none', 'rotate(-55deg)'), 300, 250); const stop = sway('.spin', moves('none', 'rotate(720deg)'), 700);
      await act('.bola', moves('scale(.6)', 'scale(1.2)'), 800); playSound('attack'); act('.arm', moves('rotate(-55deg)', 'rotate(24deg)'), 160);
      await act('.bola', [{ transform:'scale(1.2)', opacity:1 }, { transform:'translate(76px,80px) scale(1)', opacity:1, offset:.95 }, { transform:'translate(76px,80px)', opacity:0 }], 300, 0, 0, { easing:'linear' }); stop();
      playSound('block'); quake(300); act('.rope', APPEAR, 60); act('.coil', [{ strokeDasharray:'1 1', strokeDashoffset:1 }, { strokeDasharray:'1 1', strokeDashoffset:0 }], 260, 0, 40);
      await act('.target', [{ transform:'none', filter:'none' }, { transform:'rotate(-8deg) scale(.96)' }, { transform:'rotate(7deg) scale(.92)' }, { transform:'rotate(-4deg) scale(.88)', filter:'saturate(.35) brightness(.8)' }], 620);
    },
  },
  // Defender el puerto: la fragata entra y tira de costado.
  brown: {
    art: (s) => view('mar') + g('wave w-a', sea(152, '#2f74a3', .7))
      + g('ship', T.barco(205, 180, 1.75, s.portrait === 'brown' ? C.sky : C.red) + times(3, i => at(176 + i * 28, 176, g('muzzle', blast(0, 10, 15, 'flash') + puff(0, 20, 9))))) + g('wave w-b', sea(190, '#235f8b')) + g('halo-ring', dot(200, 150, 80, 'none', 'stroke="#fff6b8" stroke-width="7"'))
      + g('wave w-c', sea(214, '#184868')) + times(5, i => at(130 + i * 38, 130 - i % 2 * 22, g('plus', p('M-4 -12L4 -12L4 -4L12 -4L12 4L4 4L4 12L-4 12L-4 4L-12 4L-12 -4L-4 -4Z', '#8ee07a')))) + g('hero', p('M100 214L172 214L168 250L104 250Z', C.brown) + line('M100 214L172 214', C.sun, 4) + hero(s.portrait, 136, 216, 128)),
    play: async () => {
      act('.halo-ring,.plus,.flash', [{ opacity:0 }, { opacity:0 }], 10); act('.muzzle', [{ opacity:0 }, { opacity:0 }], 10); sway('.w-a', moves('translateX(-12px)', 'translateX(12px)'), 900); sway('.w-b', moves('translate(-16px,3px)', 'translate(16px,-3px)'), 1100); sway('.w-c', moves('translate(16px,-2px)', 'translate(-16px,3px)'), 1000);
      act('.hero', [{ opacity:0, transform:'translateY(80px)' }, { opacity:1, transform:'none' }], 450, 250); cue('wind');
      await act('.ship', moves('translateX(-330px) rotate(-3deg)', 'translateX(-90px) rotate(3deg)', 'none'), 1050); act('.arm', SWING, 300);
      for (const wait of [0, 170, 340]) cue('cannon', wait); quake(600); act('.flash', BLAST, 420, 0, 170); await act('.muzzle', [{ opacity:1, transform:'scale(.4)' }, { opacity:.9, transform:'translateY(6px) scale(1.4)' }, { opacity:0, transform:'translateY(-14px) scale(2.2)' }], 700, 0, 170);
      playSound('heal'); act('.halo-ring', [{ opacity:0, transform:'scale(.2)' }, { opacity:1, transform:'scale(1)', offset:.6 }, { opacity:0, transform:'scale(1.7)' }], 800); await act('.plus', [{ opacity:0, transform:'translateY(40px) scale(.4)' }, { opacity:1, transform:'none', offset:.6 }, { opacity:1, transform:'translateY(-12px)' }], 640, 0, 60);
    },
  },
  // Pueblos libres: dos paisanos llegan al fogón.
  artigas: {
    art: (s) => view('santafe') + land(146, '#7d7436') + g('crowd', times(21, i => at(i * 26 - 60, 168 - i % 3 * 5, p('M-11 22C-11 2 11 2 11 22Z', ['#7b4a2d', '#5b6a3a', '#8a2740'][i % 3]) + dot(0, -3, 6, SKIN['bcd'[i % 3]]) + p('M-11 -5L11 -5L5 -12L-5 -12Z', C.black) + line('M13 24L13 -30', C.brown, 2) + p('M13 -40L16 -30L10 -30Z', '#dfe6ec', 'stroke-width="1.200"')))) + land(186, '#55662d')
      + banner(232, 186, 1.15, s.portrait === 'artigas' ? [C.navy, C.white, C.navy] : [C.red, C.cream, C.red]) + (s.portrait === 'artigas' ? at(232, 186, g('cloth', p('M2 -88L12 -90L60 -54L60 -46L48 -46L2 -80Z', C.red, 'stroke-width="1.200"')), 1.15) : '')
      + shadow(200, 218, 32) + g('hero', hero(s.portrait, 200, 220, 140)) + g('from-a', shadow(128, 224, 24) + hero('gaucho', 128, 226, 116)) + g('from-b', shadow(272, 224, 24) + hero('gaucho', 272, 226, 116, true)),
    play: async () => {
      act('.rays', [{ transform:'none' }, { transform:'rotate(30deg)' }], 2400); sway('.cloth', moves('skewY(-4deg)', 'skewY(4deg)'), 430); act('.hero', [{ opacity:0, transform:'translateY(70px)' }, { opacity:1, transform:'none' }], 420); act('.crowd', moves('translateY(60px)', 'none'), 700, 200); cue('drum', 250); cue('drum', 650);
      act('.hero .arm', SWING, 420, 500); const walk = [sway('.from-a .leg-a,.from-b .leg-b', moves('rotate(6deg)', 'rotate(-40deg)'), 190), sway('.from-a .leg-b,.from-b .leg-a', moves('rotate(-10deg)', 'rotate(34deg)'), 190)];
      cue('steps', 300); act('.from-a', moves('translateX(-210px)', 'none'), 1050, 250, 0, { easing:'linear' }); await act('.from-b', moves('translateX(210px)', 'none'), 1050, 250, 0, { easing:'linear' }); walk.forEach(stop => stop());
      playSound('union'); await act('.from-a .arm,.from-b .arm', SWING, 380); await act('.hero', moves('none', 'translateY(-7px)', 'none'), 300);
    },
  },
  // Pacto del Litoral: se firma, se sella y las provincias cierran filas.
  lopez: {
    art: (s) => view('entrerios') + etched('M-60 132C90 124 150 150 230 138S360 130 460 140L460 190L-60 190Z', '#3a7ea6', plate('agua', -100, 126, 580, 84, 'opacity=".8"')) + at(300, 122, T.palma(0, 0), .8) + land(182, '#3f6a34')
      + g('paper', at(170, 44, T.papel(C.white, 1), 1.12)) + `<path class="fx sign" pathLength="1" d="M206 138C214 122 218 126 214 140C222 126 228 128 226 140C234 130 238 132 238 140C246 134 254 134 262 138" fill="none" stroke="${C.navy}" stroke-width="3"/>` + at(262, 140, g('quill', p('M0 0C2 -30 16 -48 40 -56C40 -30 26 -8 4 -2Z', C.white) + line('M0 0C10 -20 20 -36 36 -52', INK, 1.6)))
      + at(252, 158, g('seal', times(9, i => dot(Math.cos(i * .7) * 11, Math.sin(i * .7) * 11, 5, C.red, NOLINE)) + dot(0, 0, 11, C.red) + emblem(3.5))) + shadow(144, 212, 30) + g('hero', hero(s.portrait, 144, 214, 138))
      + times(7, i => at(20 + i * 60, 214, g('shield', p('M-26 -26L26 -26L26 2C26 20 10 30 0 36C-10 30 -26 20 -26 2Z', [C.sky, C.red, C.leaf, C.navy][i % 4]) + p('M0 -26L26 -26L26 2C26 20 10 30 0 36Z', '#17202a22', NOLINE) + p('M-20 -20L20 -20L20 2C20 16 8 24 0 28C-8 24 -20 16 -20 2Z', 'none', `stroke="${C.gold}" stroke-width="2"`) + emblem(6)))),
    play: async () => {
      act('.shield', [{ opacity:0 }, { opacity:0 }], 10); act('.seal', [{ opacity:0 }, { opacity:0 }], 10); act('.hero', [{ opacity:0, transform:'translateX(-60px)' }, { opacity:1, transform:'none' }], 380);
      await act('.paper', [{ opacity:0, transform:'translateY(-80px) scaleY(.1)' }, { opacity:1, transform:'none' }], 460); playSound('chalk'); act('.arm', moves('none', 'rotate(-20deg)', 'rotate(-6deg)', 'rotate(-16deg)'), 640);
      act('.quill', moves('translate(-54px,0)', 'translate(-42px,-8px)', 'translate(-26px,0)', 'translate(-14px,-6px)', 'none'), 640); await act('.sign', [{ strokeDasharray:'1 1', strokeDashoffset:1 }, { strokeDasharray:'1 1', strokeDashoffset:0 }], 640);
      act('.quill', [{ opacity:1 }, { opacity:0, transform:'translate(40px,-40px)' }], 240); cue('stamp', 170); await act('.seal', [{ opacity:0, transform:'scale(4)' }, { opacity:1, transform:'none' }], 240, 0, 0, { easing:'ease-in' }); quake(220);
      for (const wait of [80, 260, 440]) cue('block', wait); await act('.shield', [{ opacity:1, transform:'translateY(90px)' }, { opacity:1, transform:'translateY(-10px)', offset:.7 }, { opacity:1, transform:'none' }], 380, 0, 70);
    },
  },
  // Carga del Tigre: aparece el yaguareté y su zarpazo cruza la pantalla.
  quiroga: {
    art: (s) => view('larioja') + g('tiger', plate('tigre', 116, -4, 192, 192))
      + land(180, '#6b3a20') + times(7, i => at(i * 62, 190, g('cloud', puff(0, 0, 13)))) + token(s.cards[0], 256, 186, 1.3) + shadow(128, 220, 30) + g('hero', hero(s.portrait, 128, 222, 136))
      + times(4, i => at(150 + i * 34, 118, g('claw', p('M34 -130C24 -50 2 40 -46 124C-8 50 12 -40 22 -130Z', C.white, 'stroke="#ffc531" stroke-width="3"')))),
    play: async () => {
      act('.claw,.target', [{ opacity:0 }, { opacity:0 }], 10); act('.tiger', [{ opacity:0, transform:'scale(.6)' }, { opacity:1, transform:'scale(1.06)', offset:.6 }, { opacity:1, transform:'scale(1.13)', offset:.8 }, { opacity:1, transform:'scale(1.06)' }], 1100, 150); cue('roar', 700);
      act('.hero', [{ opacity:0, transform:'translateX(-110px)' }, { opacity:1, transform:'none' }], 420, 200); act('.cloud', [{ opacity:0, transform:'scale(.4)' }, { opacity:.8, transform:'none' }, { opacity:0, transform:'translate(-40px,-24px) scale(2)' }], 1000, 300, 90);
      await act('.arm', moves('none', 'rotate(-70deg)'), 420, 900); playSound('attack'); act('.arm', moves('rotate(-70deg)', 'rotate(30deg)', 'rotate(-30deg)'), 420); quake(420);
      await act('.claw', [{ opacity:0, clipPath:'inset(0 0 100% 0)' }, { opacity:1, clipPath:'inset(0 0 0 0)', offset:.45 }, { opacity:0, clipPath:'inset(0 0 0 0)' }], 560, 0, 60);
      playSound('buff'); await act('.target', POP, 380); await act('.target', moves('none', 'translateX(16px) scale(1.15)', 'scale(1.08)'), 280);
    },
  },
  // Plan de batalla: el mapa, las flechas y la carta rival que queda al descubierto.
  paz: {
    art: (s) => boards(-20, '#6b4426', 145) + boards(125, '#6b4426', 145) + g('map', box(54, 20, 300, 204, '#17202a59', NOLINE) + plate('mapa', 47, 12, 306, 208))
      + times(3, i => at(196 + i * 6, 60 + i * 44, g('unit-a', box(-13, -8, 26, 16, C.navy) + line('M-13 -8L13 8M13 -8L-13 8', C.white, 1.6)))) + ['M214 60C246 44 262 62 262 82', 'M218 104L238 108', 'M224 148C250 172 266 150 264 136'].map((d, i) => `<path class="fx route" pathLength="1" d="${d}" fill="none" stroke="${C.red}" stroke-width="5"/>`).join('') + [[262, 88, 90], [244, 109, 8], [263, 130, -90]].map(([x, y, r]) => at(x, y, `<g transform="rotate(${r})">${g('tip', p('M-6 -8L9 0L-6 8Z', C.red))}</g>`)).join('')
      + at(272, 110, g('swing', g('back', CARD_BACK) + g('front', s.cards[0] ? cardFront(s.cards[0].cardId) : CARD_BACK)), 1.3) + g('hero', hero(s.portrait, 142, 232, 168)),
    play: async () => {
      act('.front,.tip', [{ opacity:0 }, { opacity:0 }], 10); act('.route', [{ strokeDasharray:'1 1', strokeDashoffset:1 }, { strokeDasharray:'1 1', strokeDashoffset:1 }], 10); act('.hero', [{ opacity:0, transform:'translateX(-80px)' }, { opacity:1, transform:'none' }], 400); playSound('draw');
      await act('.map', [{ opacity:0, transform:'scaleX(.05)' }, { opacity:1, transform:'none' }], 460); await act('.unit-a', POP, 260, 0, 80); playSound('chalk'); act('.arm', moves('none', 'rotate(-40deg)', 'rotate(-10deg)', 'rotate(-26deg)'), 700);
      await act('.route', [{ strokeDasharray:'1 1', strokeDashoffset:1 }, { strokeDasharray:'1 1', strokeDashoffset:0 }], 420, 0, 130); await act('.tip', POP, 200); playSound('play');
      await act('.swing', moves('none', 'scaleX(.02)'), 170, 0, 0, { easing:'ease-in' }); act('.back', [{ opacity:0 }, { opacity:0 }], 10); act('.front', [{ opacity:1 }, { opacity:1 }], 10); await act('.swing', moves('scaleX(.02)', 'none'), 190); await act('.swing', moves('none', 'rotate(98deg)', 'rotate(90deg)'), 380);
    },
  },
  // Suma del poder: caen los cortinados, vuela la mano y se sella el decreto.
  rosas: {
    art: (s) => view('salon') + boards(184, '#5a2420', 90) + sunrays(200, 110, '#ff6a4a1c')
      + g('drape-a', curtain('M-60 -20L110 -20C104 60 70 120 74 214L-60 214Z', '#b82c22', -110) + line('M108 -10C102 64 68 122 72 212', C.gold, 4)) + g('drape-b', at(400, 0, curtain('M-60 -20L110 -20C104 60 70 120 74 214L-60 214Z', '#b82c22', -110) + line('M108 -10C102 64 68 122 72 212', C.gold, 4), 1, true))
      + times(5, i => at(200, 96, g('sheet', CARD_BACK), .85)) + shadow(150, 222, 36) + g('hero', hero(s.portrait, 150, 224, 160)) + g('decree', at(182, 84, T.papel(C.white), 1.05)) + at(264, 168, g('seal', dot(0, 0, 20, C.red) + dot(0, 0, 14, 'none', `stroke="${C.gold}" stroke-width="2"`) + emblem(5))) + blast(264, 168, 46),
    play: async () => {
      act('.decree,.seal,.boom,.sheet', [{ opacity:0 }, { opacity:0 }], 10); act('.drape-a', moves('translateX(-130px)', 'none'), 560); act('.drape-b', moves('translateX(130px)', 'none'), 560); act('.rays', moves('none', 'rotate(50deg)'), 2600); act('.hero', [{ opacity:0, transform:'scale(.7)' }, { opacity:1, transform:'none' }], 460, 150); cue('drum', 100);
      await act('.arm', SWING, 380, 350); playSound('draw'); const cards = [...$('scene').querySelectorAll('.stage .sheet')];
      await Promise.all(cards.map((el, i) => anim(el, [{ opacity:0, transform:'scale(.3)' }, { opacity:1, transform:`rotate(${i * 72}deg) translateY(-84px) rotate(${i * 30}deg)`, offset:.5 }, { opacity:0, transform:`rotate(${i * 72 + 200}deg) translateY(-230px) rotate(400deg)` }], 900, { easing:'ease-in-out' })));
      await act('.decree', [{ opacity:0, transform:'translateY(-60px)' }, { opacity:1, transform:'none' }], 260); await act('.seal', [{ opacity:0, transform:'scale(4.5)' }, { opacity:1, transform:'none' }], 220, 0, 0, { easing:'ease-in' }); playSound('stamp'); quake(420); await act('.boom', BLAST, 480);
    },
  },
  // Educar al soberano: la clase escribe en el pizarrón y suma una jugada.
  sarmiento: {
    art: (s) => view('sanjuan') + boards(186, '#8a5732', 90) + box(98, 24, 204, 116, '#7a4a28', 'rx="2"') + etched('M98 24L302 24L302 140L98 140Z', '#7a4a28', plate('madera', 98, 24, 204, 116)) + box(105, 31, 190, 102, '#23493d') + plate('suelo', 105, 31, 190, 102, 'opacity=".10"')
      + ['M116 74L126 42L136 74M120 63L132 63', 'M148 42L148 74M148 42C166 42 166 57 148 57C169 57 169 74 148 74', 'M200 48C186 34 176 48 176 58S186 82 200 68', 'M126 92C140 84 146 96 126 116L144 116', 'M166 94L166 112M157 103L175 103', 'M186 96L193 90L193 116', 'M206 99L222 99M206 107L222 107', 'M234 92C250 84 252 100 240 102C254 102 252 120 234 114'].map(d => `<path class="fx chalk" pathLength="1" d="${d}" fill="none" stroke="#fff" stroke-width="4"/>`).join('')
      + at(68, 34, line('M-14 -8L14 -8M0 -8L0 0', C.brown, 4) + g('bell', p('M-12 20C-8 14 -10 0 0 0C10 0 8 14 12 20Z', C.gold) + dot(0, 23, 4, C.gold))) + times(5, i => at([128, 270, 236, 112, 292][i], [160, 152, 176, 190, 192][i], g('book', book([C.red, C.sky, C.leaf, C.wine, C.navy][i])), 1.1)) + shadow(196, 226, 34) + g('hero', hero(s.portrait, 196, 228, 138, false, 'pluma'))
      + at(272, 74, g('extra', dot(0, 0, 25, C.sun) + `<text text-anchor="middle" y="11" font-size="31" stroke="${INK}" stroke-width="5" paint-order="stroke" fill="#fff" font-family="Alfa Slab One, serif">+1</text>`)),
    play: async () => {
      act('.extra', [{ opacity:0 }, { opacity:0 }], 10); act('.chalk', [{ strokeDasharray:'1 1', strokeDashoffset:1, opacity:0 }, { strokeDasharray:'1 1', strokeDashoffset:1, opacity:0 }], 10); act('.hero', [{ opacity:0, transform:'translateY(70px)' }, { opacity:1, transform:'none' }], 400); sway('.bell', moves('rotate(-18deg)', 'rotate(18deg)'), 240); cue('bell', 60);
      act('.book', [{ opacity:0, transform:'translate(-190px,-130px) rotate(-200deg)' }, { opacity:1, transform:'translate(10px,-16px) rotate(16deg)', offset:.75 }, { opacity:1, transform:'none' }], 800, 200, 110); act('.arm', moves('none', 'rotate(-46deg)', 'rotate(-26deg)', 'rotate(-50deg)', 'rotate(-30deg)'), 1200, 300); cue('chalk', 380); cue('chalk', 850);
      await act('.chalk', [{ strokeDasharray:'1 1', strokeDashoffset:1, opacity:1 }, { strokeDasharray:'1 1', strokeDashoffset:0, opacity:1 }], 240, 350, 130); playSound('pack'); await act('.extra', POP, 420); await act('.extra', moves('none', 'scale(1.25)', 'none'), 320);
    },
  },
  // Ejército Grande: fila tras fila, avanza toda la tropa.
  urquiza: {
    art: (s) => view('campo')
      + [[134, .55, C.red, 9], [158, .75, C.wine, 7], [190, 1, C.red, 6]].map(([y, k, c, n], i) => g(`rank r-${i}`, times(n + 1, j => at(j * 100 * k - 30 * k - 40, y, T.tropa(20, 5, c, C.red), k)))).join('') + times(4, i => at([112, 176, 246, 306][i], 168, g('flags', banner(0, 0, .85, i % 2 ? [C.sky, C.white, C.sky] : [C.red, C.cream, C.red])))) + times(9, i => at(i * 50, 210, g('cloud', puff(0, 0, 14)))) + shadow(200, 226, 36) + g('hero', hero(s.portrait, 200, 228, 146)),
    play: async () => {
      sway('.cloth', moves('skewY(-5deg)', 'skewY(5deg)'), 400); act('.r-0', [{ opacity:0, transform:'translate(-200px,16px)' }, { opacity:1, transform:'none' }], 700); act('.r-1', [{ opacity:0, transform:'translate(200px,20px)' }, { opacity:1, transform:'none' }], 700, 220); act('.r-2', [{ opacity:0, transform:'translate(-200px,30px)' }, { opacity:1, transform:'none' }], 700, 440);
      for (const wait of [80, 320, 560, 800]) cue('drum', wait); act('.flags', moves('translateY(110px)', 'none'), 480, 640, 80); await act('.hero', [{ opacity:0, transform:'translateY(90px)' }, { opacity:1, transform:'none' }], 460, 700); playSound('horn'); act('.arm', SWING, 420);
      act('.cloud', [{ opacity:0, transform:'scale(.4)' }, { opacity:.8, transform:'none' }, { opacity:0, transform:'translateY(-30px) scale(2)' }], 900, 0, 50); quake(700, 120); await act('.rank', moves('none', 'translateY(-7px) scale(1.02)', 'none', 'translateY(-7px) scale(1.02)', 'scale(1.04)'), 900, 0, 60);
    },
  },
  // Red de espías: las cartas pasan de ventana en ventana hasta que nada queda oculto.
  macacha: {
    art: (s) => view('noche') + [[-10, 80, 70], [76, 60, 86], [244, 66, 82], [330, 84, 80]].map(([x, y, w], i) => box(x, y, w, 120, ['#6a5f8e', '#7a6c98'][i % 2]) + etched(`M${x} ${y}h${w}v120h${-w}Z`, 'none', plate('muro', x - i * 40, y - i * 12, 380, 140)) + etched(`M${x - 5} ${y}L${x + w / 2} ${y - 18}L${x + w + 5} ${y}Z`, '#7a2f45', plate('madera', x - 5, y - 20, w + 10, 22)) + line(`M${x - 5} ${y}L${x + w / 2} ${y - 18}L${x + w + 5} ${y}Z`, INK, 2) + times(4, j => box(x + 11 + j % 2 * (w / 2 - 2), y + 16 + Math.floor(j / 2) * 38, w / 4, 22, (i + j) % 3 ? '#ffd76a' : '#2b2650', 'class="fx lamp"'))).join('')
      + land(178, '#2c2c52') + g('beam', p('M200 52L84 222L316 222Z', '#fff6b8', `${NOLINE} fill-opacity=".34"`)) + at(200, 50, g('eye', p('M-46 0C-24 -32 24 -32 46 0C24 32 -24 32 -46 0Z', C.white) + g('iris', dot(0, 0, 17, C.teal) + dot(0, 0, 8, INK) + dot(-5, -6, 3.5, C.white, NOLINE)) + line('M-46 0C-24 -32 24 -32 46 0', INK, 5)))
      + ['M0 0', 'M0 0', 'M0 0'].map((_, i) => at([112, 176, 250][i], [120, 96, 122][i], g('letter', box(-12, -8, 24, 16, C.white) + line('M-12 -8L0 2L12 -8', INK, 1.4) + dot(0, 3, 3, C.red, 'stroke-width="1"')))).join('')
      + g('hero', hero(s.portrait, 140, 212, 128)) + s.cards.map((card, i) => at(200 + (i - (s.cards.length - 1) / 2) * 38 + (s.cards.length < 4 ? 36 : 0), 196, g('spin', g('back', CARD_BACK) + g('front', cardFront(card.cardId))), .86)).join(''),
    play: async () => {
      act('.front,.beam', [{ opacity:0 }, { opacity:0 }], 10); act('.eye', [{ opacity:0 }, { opacity:0 }], 10); act('.hero', [{ opacity:0, transform:'translateX(-60px)' }, { opacity:1, transform:'none' }], 420); act('.lamp', [{ opacity:.2 }, { opacity:1 }], 200, 0, 60); cue('draw', 250); cue('draw', 600);
      act('.arm', SWING, 380, 200); await act('.letter', [{ opacity:0, transform:'translate(-60px,50px) rotate(-60deg) scale(.4)' }, { opacity:1, transform:'translate(-10px,-26px) rotate(10deg)', offset:.5 }, { opacity:1, transform:'none', offset:.8 }, { opacity:0, transform:'translate(30px,-10px) scale(.5)' }], 900, 150, 180);
      playSound('chime'); await act('.eye', [{ opacity:1, transform:'scaleY(.03)' }, { opacity:1, transform:'scaleY(1.12)' }, { opacity:1, transform:'none' }], 340); act('.iris', moves('translateX(-14px)', 'translateX(14px)', 'none'), 700); act('.beam', [{ opacity:0, transform:'scaleX(.1)' }, { opacity:1, transform:'none' }], 400);
      await act('.spin', moves('none', 'scaleX(.02)'), 170, 0, 50); act('.back', [{ opacity:0 }, { opacity:0 }], 10); act('.front', [{ opacity:1 }, { opacity:1 }], 10); cue('play'); await act('.spin', moves('scaleX(.02)', 'none'), 200, 0, 50); cue('weaken'); await act('.spin', [{ transform:'none', filter:'none' }, { transform:'translateY(5px) scale(.94)', filter:'saturate(.5) brightness(.85)' }], 340);
    },
  },
  // Socorrer a los heridos: entre el humo, levanta a quien había caído.
  remedios: {
    art: (s) => view('cordoba') + box(-60, -20, 520, 290, '#7a3a1c', `${NOLINE} fill-opacity=".22"`) + at(300, 160, T.canon(0, 0), .9) + times(3, i => line(`M${70 + i * 9} 170L${54 + i * 26} 142`, C.brown, 3)) + g('glow', p('M200 -20L300 -20L330 226L150 226Z', '#fff3b8', `${NOLINE} fill-opacity=".5"`))
      + shadow(246, 220, 36) + g('risen', hero(s.cards[0]?.cardId || 'gaucho', 246, 222, 128, true)) + shadow(158, 222, 30) + g('hero', hero(s.portrait, 158, 224, 136)) + times(8, i => at(i * 58, 206 - i % 3 * 22, g('smoke', puff(0, 0, 17)))) + times(9, i => at(204 + i * 11, 190 - i * 29 % 70, g('spark', p('M0 -7L2 -2L7 0L2 2L0 7L-2 2L-7 0L-2 -2Z', '#fff3b8', 'stroke-width="1"')))),
    play: async () => {
      act('.glow,.spark', [{ opacity:0 }, { opacity:0 }], 10); act('.risen', [{ transform:'translate(20px,46px) rotate(84deg)' }, { transform:'translate(20px,46px) rotate(84deg)' }], 10); act('.smoke', [{ opacity:.95, transform:'none' }, { opacity:.15, transform:'translate(50px,-22px) scale(1.7)' }], 2200); cue('wind');
      const walk = [sway('.hero .leg-a', moves('rotate(4deg)', 'rotate(-40deg)'), 200), sway('.hero .leg-b', moves('rotate(-10deg)', 'rotate(32deg)'), 200)]; await act('.hero', [{ opacity:0, transform:'translateX(-120px)' }, { opacity:1, transform:'none' }], 750, 0, 0, { easing:'linear' }); walk.forEach(stop => stop());
      await act('.hero', moves('none', 'translate(10px,6px) rotate(9deg)'), 320); playSound('heal'); act('.glow', APPEAR, 600); act('.spark', [{ opacity:0, transform:'translateY(30px) scale(.3)' }, { opacity:1, transform:'none', offset:.5 }, { opacity:0, transform:'translateY(-50px)' }], 900, 100, 60);
      act('.hero', moves('translate(10px,6px) rotate(9deg)', 'none'), 700, 100); await act('.risen', moves('translate(20px,46px) rotate(84deg)', 'translate(8px,14px) rotate(24deg)', 'rotate(-4deg)', 'none'), 850); cue('union'); await act('.risen .arm', SWING, 360);
    },
  },
  // Tertulia patriota: se corre el telón, se encienden las velas y suena el piano.
  mariquita: {
    art: (s) => view('salon') + [120, 280].map(x => box(x - 22, 52, 44, 96, '#2b2f5c', 'rx="20"') + line(`M${x} 52L${x} 148M${x - 22} 98L${x + 22} 98`, C.cream, 2.4)).join('') + boards(172, '#96602f', 100) + dot(200, 60, 120, 'url(#g-halo)', `${NOLINE} class="fx shine"`)
      + line('M200 -10L200 26', C.gold, 3) + line('M152 50C160 34 240 34 248 50M200 26L200 48', C.gold, 4) + [152, 176, 200, 224, 248].map(x => box(x - 3, 38, 6, 13, C.cream, 'stroke-width="1.400"') + at(x, 34, g('flame', p('M0 4C-6 -2 -2 -8 0 -14C2 -8 6 -2 0 4Z', C.sun, 'stroke-width="1.400"')))).join('')
      + at(238, 218, p('M0 0L0 -44L62 -44C74 -44 74 -30 62 -28L62 0Z', C.brown) + box(-10, -28, 14, 7, C.white) + p('M8 -44L18 -84C44 -92 66 -72 66 -44Z', '#5b3620') + light('M8 -40L58 -40', 2, '50')) + g('guest-a', hero('rosende', 112, 214, 108)) + g('guest-b', hero('moreno', 292, 214, 112, true)) + shadow(200, 224, 32) + g('hero', hero(s.portrait, 200, 226, 142))
      + times(9, i => at(256 - i * 17, 118 - i % 3 * 18, g('note', oval(0, 0, 6, 4.5, i % 2 ? C.sun : C.white) + line('M5 -1L5 -20L12 -15', i % 2 ? C.sun : C.white, 2.6))))
      + g('drape-a', curtain('M-60 -20L205 -20L205 260L-60 260Z', '#8f2440', -62) + line('M203 -20L203 260', C.gold, 4)) + g('drape-b', curtain('M195 -20L460 -20L460 260L195 260Z', '#8f2440', 192) + line('M197 -20L197 260', C.gold, 4)),
    play: async () => {
      act('.flame,.note,.shine', [{ opacity:0 }, { opacity:0 }], 10); act('.drape-a', moves('none', 'translateX(-225px)'), 700, 120, 0, { easing:'ease-in-out' }); await act('.drape-b', moves('none', 'translateX(225px)'), 700, 120, 0, { easing:'ease-in-out' });
      cue('piano', 60); cue('piano', 760); act('.shine', APPEAR, 600); await act('.flame', POP, 240, 0, 80); act('.note', [{ opacity:0, transform:'translate(20px,60px) scale(.4)' }, { opacity:1, transform:'none', offset:.4 }, { opacity:0, transform:'translate(-24px,-70px) rotate(-20deg)' }], 1100, 0, 90);
      act('.arm', SWING, 500); act('.guest-a', moves('none', 'translateY(-6px) rotate(-3deg)', 'none', 'translateY(-6px) rotate(3deg)', 'none'), 1100); act('.guest-b', moves('none', 'translateY(-6px) rotate(3deg)', 'none', 'translateY(-6px) rotate(-3deg)', 'none'), 1100); await act('.hero', moves('none', 'rotate(-3deg)', 'rotate(3deg)', 'none'), 1200);
    },
  },
  // Tomar el cuartel: revientan el portón y alguien cambia de bando.
  ares: {
    art: (s) => view('noche') + box(20, 66, 360, 124, '#d9c49a') + times(9, i => box(20 + i * 42, 54, 24, 14, '#d9c49a')) + plate('muro', 20, 54, 360, 136, 'clip-path="inset(8.800% 0 0 0)"') + [60, 110, 314, 354].map(x => box(x - 9, 96, 18, 28, '#2a2f36') + line(`M${x - 3} 96L${x - 3} 124M${x + 3} 96L${x + 3} 124`, C.grey, 1.6)).join('')
      + p('M176 190L176 118C176 84 272 84 272 118L272 190Z', '#1c1a22') + g('inside', p('M180 190L180 118C180 90 268 90 268 118L268 190Z', '#ffc531', `${NOLINE} fill-opacity=".85"`)) + `<g class="fx door-a">${etched('M176 190L176 118C176 96 200 92 224 92L224 190Z', '#8a5530', plate('madera', 176, 90, 260, 100)) + line('M176 190L176 118C176 96 200 92 224 92L224 190Z', INK, 2) + line('M176 126L224 126M176 162L224 162', C.grey, 4) + dot(217, 146, 3.5, C.gold)}</g><g class="fx door-b">${etched('M272 190L272 118C272 96 248 92 224 92L224 190Z', '#8a5530', plate('madera', 224, 90, 260, 100)) + line('M272 190L272 118C272 96 248 92 224 92L224 190Z', INK, 2) + line('M224 126L272 126M224 162L272 162', C.grey, 4) + dot(231, 146, 3.5, C.gold)}</g>` + land(188, '#57432f') + blast(224, 146, 52)
      + g('ally ally-a', hero('chacha', 108, 220, 112)) + g('ally ally-b', hero('pedraza', 292, 222, 112, true)) + shadow(158, 226, 32) + g('hero', hero(s.portrait, 158, 228, 138)) + token(s.cards[0], 228, 178, 1.5),
    play: async () => {
      act('.boom,.inside,.target', [{ opacity:0 }, { opacity:0 }], 10); cue('steps', 100); act('.ally-a', moves('translateX(-150px)', 'none'), 700, 100); act('.ally-b', moves('translateX(150px)', 'none'), 700, 100); await act('.hero', [{ opacity:0, transform:'translate(-90px,20px)' }, { opacity:1, transform:'none' }], 700);
      await act('.arm', moves('none', 'rotate(-60deg)'), 300); act('.arm', moves('rotate(-60deg)', 'rotate(20deg)', 'rotate(-34deg)'), 420); playSound('cannon'); quake(420); act('.boom', BLAST, 520); act('.inside', APPEAR, 300);
      act('.door-a', [{ transform:'none' }, { transform:'scaleX(.18)' }], 340); await act('.door-b', [{ transform:'none' }, { transform:'scaleX(.18)' }], 340); playSound('union');
      await act('.target', [{ opacity:0, transform:'translateY(-22px) scale(.4)' }, { opacity:1, transform:'translateY(-34px) scale(.9) rotate(-10deg)', offset:.5 }, { opacity:1, transform:'none' }], 640);
    },
  },
};
function mirrorX(inner) { return `${inner}<g transform="scale(-1 1)">${inner}</g>`; }

/** Presenta el poder: primero la cara y el nombre, después su escena. */
async function powerScene(s) {
  const scene = POWER_SCENES[s.leader];
  const { power } = LEADERS[s.leader];
  const from = s.side === 'player' ? -1 : 1;
  await openScene(`<div class="stage"><svg viewBox="-40 0 480 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true" stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><g class="fx all">${scene.art(s)}</g><rect x="-60" y="-60" width="520" height="360" fill="url(#g-paint)" fill-opacity=".7" stroke="none"/></svg></div>
    <div class="cutin ${from < 0 ? '' : 'foe'}"><span class="cut-face">${artFor(s.portrait)}</span></div><p class="scene-title" role="status">${power.name}<small>${s.name}: ${power.text}</small></p>`, 'power-scene');
  const band = $('scene').querySelector('.cutin'), stage = $('scene').querySelector('.stage'), title = $('scene').querySelector('.scene-title');
  playSound('power');
  anim(title, [{ opacity:0, transform:`translateX(${from * -50}%)` }, { opacity:1, transform:'none' }], 320);
  anim(stage, [{ opacity:.01 }, { opacity:.01 }], 10); // Casi invisible, pero ya dibujado: así no se traba al aparecer.
  await anim(band, [{ transform:`translateX(${from * 110}%) skewY(-5deg)` }, { transform:'skewY(-5deg)' }], 260);
  await anim(band.firstElementChild, moves(`translateX(${from * 5}%)`, `translateX(${from * -4}%)`), 620, { easing:'linear' });
  anim(stage, APPEAR, 160);
  anim(band, [{ transform:'skewY(-5deg)', opacity:1 }, { transform:`translateX(${from * -110}%) skewY(-5deg)`, opacity:1 }], 240, { easing:'ease-in' });
  await scene.play(s);
  await pause(750);
  await closeScene();
}

/** Muestra el ataque especial desde el inicio, sin partida. */
const previewPower = (leader) => powerScene({ leader, portrait: leader, name: LEADERS[leader].name, side:'player', cards: LEADERS[leader].deck.filter(id => cardOf(id).type === 'personaje').slice(0, LEADERS[leader].power.target || leader === 'remedios' ? 1 : 4).map(cardId => ({ cardId, shown:true })) });
