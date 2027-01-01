'use strict';

// Instalar el juego como aplicación y jugar sin conexión. Solo se activa en el paquete web (npm run web), que trae el manifiesto y sw.js:
// en el archivo suelto o dentro de otra página no hace nada.
const WEB_PACK = typeof document !== 'undefined' && !!document.querySelector('link[rel=manifest]') && /^https?:$/.test(location.protocol);
const inFrame = () => { try { return window.top !== window; } catch { return true; } };
const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const onApple = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let installPrompt = null, offlineReady = false, update = null;
const GAME_VERSION = '4.37.0';

/** Pasa a la versión nueva ya descargada. Solo desde el inicio, para no cortar una partida: si no, espera a que se vuelva ahí. */
function takeUpdate() {
  if (!update || screen !== 'home' || $('modal').open) return;
  navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once:true });
  update.postMessage('usar');
  update = null;
}

const installLink = () => !WEB_PACK || inFrame() || installed() || !(installPrompt || onApple()) ? ''
  : `<button class="shelf-link" data-action="install"><span class="mini">${artFor('yatasto')}</span><span><strong>Instalar el juego</strong><small>${offlineReady ? 'Con su ícono y sin conexión' : 'Queda con su ícono, como una aplicación'}</small></span></button>`;

async function installGame() {
  if (installPrompt) {
    const ask = installPrompt;
    installPrompt = null; // El navegador deja usarlo una sola vez.
    await ask.prompt();
    if (screen === 'home') renderHome();
    return;
  }
  openModal(`<h2 class="modal-title" id="modal-title">Instalar en tu iPhone o iPad</h2><ol class="install-steps"><li>Tocá el botón <b>Compartir</b> del navegador.</li><li>Elegí <b>Agregar a inicio</b>.</li><li>Confirmá con <b>Agregar</b>.</li></ol>
    <p>La aplicación guarda su propio progreso, aparte del navegador. Si ya jugaste acá, llevalo desde «Tu progreso».</p><div class="result-actions"><button class="main-button" data-action="progress">Ver mi progreso</button><button class="quiet-button" data-action="close-modal">Cerrar</button></div>`);
}

if (WEB_PACK) {
  const refresh = () => { if (screen === 'home') renderHome(); };
  addEventListener('beforeinstallprompt', (event) => { event.preventDefault(); installPrompt = event; refresh(); });
  addEventListener('appinstalled', () => { installPrompt = null; refresh(); showToast('Listo: ya tenés el juego instalado.'); });
  addEventListener('load', async () => {
    if (!('serviceWorker' in navigator)) return;
    try {
      const had = !!navigator.serviceWorker.controller;
      const registration = await navigator.serviceWorker.register('sw.js');
      const offer = (worker) => { if (had && worker) { update = worker; takeUpdate(); } };
      const follow = (worker) => worker?.addEventListener('statechange', () => worker.state === 'installed' && offer(worker));
      offer(registration.waiting);
      follow(registration.installing);
      registration.addEventListener('updatefound', () => follow(registration.installing));
      // Si el juego queda abierto de un día para el otro, al volver a mirarlo se fija si hay una versión nueva.
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') registration.update().catch(() => {}); });
      await navigator.serviceWorker.ready;
      offlineReady = true;
      refresh();
    } catch { /* Sin permiso para guardar archivos, el juego sigue funcionando con conexión. */ }
  });
}
