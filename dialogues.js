'use strict';

// Diálogos de la campaña. Son inventados para el juego: no son citas, y la pantalla lo aclara.
// talk: lo que se dicen antes del combate, en orden ('h' es quien se juega, 'r' el rival). last: la frase al ganar.
const DIALOGUES = {
  laspiedras: { talk:[['r', "Son paisanos con chuzas, Artigas. Vuelvan a sus casas y nadie saldrá lastimado."], ['h', "Esta es nuestra casa, Posadas. Los que están de paso son ustedes."], ['r', "Montevideo tiene murallas y cañones."], ['h', "Entonces nos vemos en la muralla."]],
    last:"Que nadie toque a los rendidos. Mañana, a Montevideo." },
  tucuman1812: { talk:[['r', "Me dijeron que tenías orden de retroceder, Belgrano."], ['h', "La tengo. Pero este pueblo me pidió que me quedara, y me quedo."], ['r', "Los superamos en número."], ['h', "Entonces van a tener que contarnos dos veces."]],
    last:"Se desobedece una orden, no a un pueblo entero." },
  sanlorenzo1813: { talk:[['r', "El convento parece vacío. ¡Desembarquen y traigan víveres!"], ['h', "Sable en mano, granaderos. Ni un ruido hasta el clarín."], ['r', "¿Qué es esa polvareda detrás de las celdas?"], ['h', "¡Ahora! Uno por cada costado."]],
    last:"Fue corto. Lo que viene va a ser largo." },
  ayohuma: { talk:[['r', "Mis cañones no descansan. ¿Quién es esa mujer que cruza la línea de fuego?"], ['h', "Una que trae agua para los heridos. Y que también sabe tirar."], ['r', "Retírese, señora. Esto ya está decidido."], ['h', "Mientras quede uno en pie, no hay nada decidido."]],
    last:"Vamos, m'hijo, arriba. Todavía hay camino." },
  villar: { talk:[['r', "Padilla está lejos. En la hacienda no queda nadie que mande."], ['h', "Quedo yo. ¿Le parece poco?"], ['r', "Treinta fusiles contra una columna entera..."], ['h', "Treinta que conocen cada piedra de este cerro."]],
    last:"Esa bandera se viene conmigo." },
  chacabuco: { talk:[['r', "Nadie cruza esa cordillera con un ejército. Es imposible."], ['h', "Eso mismo dijeron en Mendoza. Y acá estamos."], ['r', "Vendrán agotados. Los espero en la cuesta."], ['h', "Bajaremos por dos caminos. Elija cuál mirar, Maroto."]],
    last:"Santiago está a dos días. Que descansen los caballos." },
  salta1817: { talk:[['r', "Traigo veteranos de las guerras de Europa. ¿Dónde está su ejército, Güemes?"], ['h', "Atrás de ese monte. Y de aquel. Y del que ya pasaron."], ['r', "¡Salgan a pelear de frente!"], ['h', "¿Para qué? Ustedes se quedan sin comida antes que nosotros sin monte."]],
    last:"Que se vuelvan por donde vinieron. Nosotros los acompañamos." },
  maipu: { talk:[['r', "En Cancha Rayada los vi correr en la noche."], ['h', "Diecisiete días alcanzan para juntarse, contarse y volver."], ['r', "¿Va a jugarse todo en una tarde, San Martín?"], ['h', "Vine a eso. El sol está de nuestro lado."]],
    last:"Avisen a Santiago: Chile no vuelve atrás." },
  cepeda1820: { talk:[['r', "El Directorio es el gobierno de todos, López. Deponga las armas."], ['h', "¿De todos? A Santa Fe nunca nos preguntaron."], ['r', "Sin un gobierno central, esto se deshace."], ['h', "O se hace de nuevo, y esta vez entre iguales."]],
    last:"Ahora sí: sentémonos a hablar entre provincias." },
  juncal: { talk:[['r', "Tengo más barcos y más cañones, almirante. El río es nuestro."], ['h', "El río cambia de viento, comandante. Hay que saber esperarlo."], ['r', "¿Va a atacar con esas goletas?"], ['h', "Con estas goletas y con estos muchachos. ¡Todos a sus puestos!"]],
    last:"Traten bien al comandante. Peleó como un marino." },
  latablada1829: { talk:[['r', "Mucho plano, mucho cálculo, Paz. Yo traigo a los Llanos enteros a caballo."], ['h', "Por eso hice el plano, Quiroga: para saber por dónde iba a venir."], ['r', "¡Una carga no se calcula, se aguanta!"], ['h', "Vamos a aguantarla, entonces. Infantería, a sus lugares."]],
    last:"Nadie los hizo retroceder: se quedaron sin lugar donde cargar." },
  caaguazu: { talk:[['r', "Hace unos meses esos correntinos no sabían ni formar."], ['h', "Aprenden rápido. Yo solo les expliqué el terreno."], ['r', "Crucé el río para terminar con esto, general."], ['h', "Lo sé, Echagüe. Contaba con que lo cruzara."]],
    last:"El mérito es de ellos. Yo apenas dibujé una línea en un papel." },
  obligado1845: { talk:[['r', "Los ríos deben abrirse al comercio. Retiren esas cadenas."], ['h', "Es un río de esta tierra. Se entra pidiendo permiso."], ['r', "Tenemos vapores y cañones modernos. Vamos a pasar."], ['h', "Puede ser. Pero les va a costar, y van a acordarse."]],
    last:"Que cuenten allá cuánto vale un río." },
  caseros: { talk:[['r', "Usted fue mi mejor general, Urquiza. Y ahora me trae un ejército a la puerta."], ['h', "Le traigo a las provincias, que esperan una Constitución hace demasiados años."], ['r', "Sin una mano firme, esto se desarma."], ['h', "Con una ley para todos, no hace falta una sola mano."]],
    last:"Ahora viene lo difícil: ponernos de acuerdo." },
  catamarca1862: { talk:[['r', "El cuartel está cerrado y el gobierno es mío. ¿Quién golpea a esta hora?"], ['h', "Las que nos cansamos de esperar, Omill. Abra."], ['r', "¿Un grupo de mujeres va a sacarme a mí?"], ['h', "Contamos los guardias, contamos las puertas. Usted no nos contó a nosotras."]],
    last:"Devolvemos el gobierno a quien corresponde. Y nosotras, a casa con la frente alta." },
};

let onTap = null; // Mientras hay un diálogo, un toque o una tecla lo hace avanzar en lugar de saltear la escena.

/** Conversación antes de una batalla. Termina al leer la última línea o al saltearla. */
async function talkScene(mission) {
  const { talk } = DIALOGUES[mission.id];
  const names = { h: LEADERS[mission.hero].name, r: rivalName(mission) };
  let skipped = false;
  onTap = (skip) => { skipped ||= skip === true; }; // Mientras la escena aparece ya se puede saltar.
  await openScene(`<div class="backdrop">${groundFor(mission.terrain)}</div><p class="talk-title">${mission.title}<small>Diálogo inventado para el juego</small></p>
    <div class="talker h">${figureFor(mission.hero, undefined, 'calm')}</div><div class="talker r"><div class="mirror">${figureFor(mission.rival, undefined, 'calm')}</div></div>
    <div class="bubble"><div role="status"><strong></strong><p></p></div><div class="bubble-foot"><button class="quiet-button" data-action="skip-talk">Saltar diálogo</button><span>Tocá para seguir</span></div></div>`, 'talk');
  const scene = $('scene');
  const run = sceneRun;
  const bubble = scene.querySelector('.bubble');
  for (const side of ['h', 'r']) anim(scene.querySelector(`.talker.${side}`), [{ opacity:0, transform:`translateX(${side === 'h' ? -60 : 60}%)` }, { opacity:1, transform:'none' }], 380);
  for (const [i, [who, text]] of talk.entries()) {
    if (skipped) break;
    scene.dataset.speaker = who;
    bubble.querySelector('strong').textContent = names[who];
    bubble.querySelector('p').innerHTML = text.split(' ').map((word, n) => `<span style="animation-delay:${n * 55}ms">${word}</span>`).join(' ');
    bubble.classList.remove('full');
    playSound(who === 'h' ? 'sayA' : 'sayB');
    const go = await new Promise(done => {
      const born = performance.now();
      const reading = text.split(' ').length * 55 + 200;
      onTap = (skip) => {
        // El primer toque completa la frase; el siguiente pasa a la próxima.
        if (!skip && !bubble.classList.contains('full') && performance.now() - born < reading) return bubble.classList.add('full');
        onTap = null;
        done(!skip);
      };
    });
    if (run !== sceneRun) return new Promise(() => {});
    if (!go) break;
    if (i === talk.length - 2) scene.querySelector('.bubble-foot span').textContent = 'Tocá para empezar';
  }
  onTap = null;
  await closeScene();
  delete scene.dataset.speaker;
}
