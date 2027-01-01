'use strict';

// Animaciones de los sobres: el sobre que se rasga y la carta dorada que se descubre. Un toque o una tecla las adelanta.
let veilRuns = [], hurried = false;

/** Tapa la pantalla mientras dura una animación. Devuelve el telón y cómo retirarlo. */
function raiseVeil(cls, html) {
  const el = document.createElement('div');
  el.className = `packfx ${cls}`;
  el.innerHTML = html;
  veilRuns = []; hurried = false;
  const hurry = (e) => { if (e.type === 'keydown' && e.key === 'Tab') return; e.preventDefault(); e.stopPropagation(); hurried = true; veilRuns.forEach(a => a.finish()); };
  el.addEventListener('pointerdown', hurry);
  addEventListener('keydown', hurry, true);
  $('fx').append(el);
  return { el, drop: () => { removeEventListener('keydown', hurry, true); el.remove(); } };
}
function glide(el, frames, ms, delay = 0, options = {}) {
  const k = hurried ? 0 : PACE[profile.speed];
  const a = el.animate(frames, { fill:'both', easing:'cubic-bezier(.3,.7,.3,1)', ...options, duration: Math.max(1, ms * k), delay: delay * k });
  veilRuns.push(a);
  return a.finished.catch(() => {});
}
const hold = (el, ms) => glide(el, [{ outlineColor:'transparent' }, { outlineColor:'transparent' }], ms);
const chime = (name) => { if (!hurried) playSound(name); };
const midOf = (r) => [r.left + r.width / 2, r.top + r.height / 2];
const pin = (el, r) => Object.assign(el.style, { left:`${r.left}px`, top:`${r.top}px`, width:`${r.width}px`, height:`${r.height}px` });
/** Papelitos que saltan desde un punto y caen. */
function scatter(el, [x, y], n, colors, reach) {
  for (let i = 0; i < n; i++) {
    const bit = document.createElement('i');
    bit.className = 'bit';
    const angle = i / n * Math.PI * 2 + Math.random() * .5, far = reach * (.45 + Math.random() * .55), dx = Math.cos(angle) * far, dy = Math.sin(angle) * far * .8 - reach * .25, size = 7 + Math.random() * 9;
    Object.assign(bit.style, { left:`${x}px`, top:`${y}px`, width:`${size}px`, height:`${size * (1 + Math.random() * .7)}px`, background: colors[i % colors.length] });
    el.append(bit);
    const spin = Math.random() * 900 - 450;
    glide(bit, [{ transform:'translate(-50%,-50%) scale(.3)', opacity:1 }, { transform:`translate(${dx}px,${dy}px) rotate(${spin / 2}deg) rotateX(${spin}deg)`, opacity:1, offset:.45, easing:'ease-in' }, { transform:`translate(${dx * 1.15}px,${dy + reach * 1.1}px) rotate(${spin}deg) rotateX(${spin * 2}deg)`, opacity:0 }], 1100 + Math.random() * 500);
  }
}

/** Rasga el sobre y reparte las cartas en su lugar. `deal` las dibuja debajo del telón. */
async function tearScene(pack, deal) {
  const from = pack.getBoundingClientRect(), [px, py] = midOf(from);
  const copy = (cls) => { const c = pack.cloneNode(true); c.className = `pack ${cls}`; c.removeAttribute('data-action'); c.tabIndex = -1; pin(c, from); return c; };
  const veil = raiseVeil('packfx-tear', '<img class="packfx-burst" src="assets/escenas/destello.webp" alt="">');
  const body = copy('torn-body'), strip = copy('torn-strip');
  veil.el.append(body, strip);
  const cards = deal();
  const table = document.querySelector('.pack-table');
  table.classList.add('opening');
  const backs = [...table.querySelectorAll('.reveal .slot')].map(slot => {
    const el = document.createElement('i'), r = (slot.querySelector('.card-back') || slot.firstElementChild).getBoundingClientRect();
    el.className = 'card-back';
    pin(el, r);
    veil.el.insertBefore(el, body);
    return { el, r };
  });
  const golden = cards.some(c => c.gold);
  const burst = veil.el.querySelector('.packfx-burst');
  const wide = from.width * 2.3;
  Object.assign(burst.style, { left:`${px - wide / 2}px`, top:`${from.top - wide / 2 + 20}px`, width:`${wide}px`, opacity:0 });
  // Asoma cada carta desde adentro del sobre: ahí arranca, quieta y tapada por él.
  const tuck = ({ r }) => { const [x, y] = midOf(r), s = from.width * .74 / r.width; return [px - x, py - y, s]; };
  backs.forEach(b => { const [dx, dy, s] = tuck(b); b.el.style.transform = `translate(${dx}px,${dy + 10}px) scale(${s})`; b.el.style.visibility = 'hidden'; });

  playSound('pack');
  const shake = [0, -3, 3, -4, 4, -5, 5, 0].map((r, i) => ({ transform:`translateY(${-i * 1.5}px) rotate(${r}deg) scale(${1 + i * .008})` }));
  await Promise.all([body, strip].map(el => glide(el, shake, golden ? 620 : 440)));
  // El borde se rasga de izquierda a derecha y salta.
  const lifted = shake.at(-1).transform;
  await glide(strip, [{ transform:lifted, transformOrigin:'100% 10%' }, { transform:`${lifted} rotate(13deg)`, transformOrigin:'100% 10%' }], 190, 0, { easing:'ease-in' });
  backs.forEach(b => { b.el.style.visibility = ''; });
  glide(strip, [{ transform:`${lifted} rotate(13deg)`, opacity:1 }, { transform:`translate(${from.width * .7}px,${-from.height * .5}px) rotate(150deg)`, opacity:1, offset:.6 }, { transform:`translate(${from.width}px,${from.height * .2}px) rotate(290deg)`, opacity:0 }], 800);
  glide(burst, [{ transform:'scale(.15)', opacity:0 }, { transform:'scale(.9) rotate(8deg)', opacity:1, offset:.3 }, { transform:`scale(${golden ? 1.35 : 1}) rotate(20deg)`, opacity:0 }], golden ? 1150 : 750);
  scatter(veil.el, [px, from.top + 24], golden ? 34 : 20, golden ? ['#ffc531', '#ffe48f', '#d99a16', '#fffaf0'] : ['#c92a1c', '#ffc531', '#8ccdf0', '#fffaf0'], from.width);
  const mid = (backs.length - 1) / 2;
  const fan = backs.map((b, i) => { const [dx, dy, s] = tuck(b); return `translate(${dx + (i - mid) * from.width * .3}px,${dy - from.height * .46 + Math.abs(i - mid) * 14}px) rotate(${(i - mid) * 13}deg) scale(${s})`; });
  await Promise.all(backs.map((b, i) => glide(b.el, [{ transform:b.el.style.transform }, { transform:fan[i] }], 460, i * 60)));
  glide(body, [{ transform:lifted, opacity:1 }, { transform:`translateY(${innerHeight - from.top}px) rotate(-9deg)`, opacity:1 }], 520, 0, { easing:'ease-in' });
  await Promise.all(backs.map(async (b, i) => { await glide(b.el, [{ transform:fan[i] }, { transform:'none' }], 480, 90 + i * 110); chime('play'); }));
  table.classList.remove('opening');
  veil.drop();
}

/** La carta dorada va al centro, tiembla, se da vuelta delante del sol y vuelve a su lugar. */
async function goldScene(slot, face, name) {
  slot.style.visibility = 'hidden';
  const card = slot.querySelector('.card'), r = card.getBoundingClientRect(), [x, y] = midOf(r);
  const veil = raiseVeil('packfx-gold', `<div class="packfx-dark"></div><img class="packfx-sun" src="assets/fondos/sol.webp" alt=""><img class="packfx-burst" src="assets/escenas/destello.webp" alt="">
    <div class="turner slot"><div class="turner-in"><i class="card-back"></i><div class="turner-face">${face}<b class="sheen"></b></div></div></div><p class="packfx-title"><strong>¡Dorada!</strong><span>${name}</span></p>`);
  const $$ = (s) => veil.el.querySelector(s);
  const turner = $$('.turner'), inner = $$('.turner-in'), sunny = $$('.packfx-sun'), burst = $$('.packfx-burst'), title = $$('.packfx-title');
  pin(turner, r);
  const cx = innerWidth / 2, cy = innerHeight * .44, k = Math.min(1.5, innerHeight * .56 / r.height, innerWidth * .66 / r.width), size = r.height * k * 2;
  for (const el of [sunny, burst]) Object.assign(el.style, { left:`${cx - size / 2}px`, top:`${cy - size / 2}px`, width:`${size}px`, height:`${size}px`, opacity:0 });
  title.style.top = `${cy + r.height * k / 2 + 14}px`;
  title.style.opacity = 0;
  const center = `translate(${cx - x}px,${cy - y}px) scale(${k})`;
  glide($$('.packfx-dark'), [{ opacity:0 }, { opacity:1 }], 300);
  chime('draw');
  await glide(turner, [{ transform:'none' }, { transform:center }], 460);
  chime('legend');
  glide(sunny, [{ opacity:0, transform:'scale(.3) rotate(-30deg)' }, { opacity:1, transform:'scale(.86) rotate(0deg)' }], 620);
  await glide(inner, [0, -1, 1.5, -2, 2.5, -3, 3.5, -4, 4, 0].map((d, i) => ({ transform:`rotate(${d}deg) scale(${1 + i * .008})` })), 620, 0, { easing:'linear' });
  glide(sunny, [{ opacity:1, transform:'scale(.86) rotate(0deg)' }, { opacity:1, transform:'scale(1.12) rotate(24deg)' }], 2300);
  glide(burst, [{ opacity:0, transform:'scale(.3)' }, { opacity:1, transform:'scale(1.1)', offset:.35 }, { opacity:0, transform:'scale(1.7)' }], 720, 130);
  await glide(inner, [{ transform:'rotateY(0deg) scale(1.07)' }, { transform:'rotateY(90deg) scale(1.16)', offset:.45 }, { transform:'rotateY(180deg) scale(1)' }], 480);
  scatter(veil.el, [cx, cy], 46, ['#ffc531', '#ffe48f', '#d99a16', '#fff6d8'], Math.min(innerWidth * .55, 430));
  glide(title, [{ opacity:0, transform:'translateX(-50%) scale(.4)' }, { opacity:1, transform:'translateX(-50%) scale(1.12)', offset:.7 }, { opacity:1, transform:'translateX(-50%)' }], 380);
  await glide($$('.sheen'), [{ transform:'translateX(-130%) skewX(-18deg)' }, { transform:'translateX(330%) skewX(-18deg)' }], 850, 160, { easing:'ease-in-out' });
  await hold(title, 750);
  for (const el of [sunny, title, $$('.packfx-dark')]) glide(el, [{ opacity:1 }, { opacity:0 }], 300);
  await glide(turner, [{ transform:center }, { transform:'none' }], 380);
  slot.style.visibility = '';
  veil.drop();
}
