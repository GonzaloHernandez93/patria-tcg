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

// La segunda vuelta: acá 'h' es quien antes era el rival.
const OTHER_DIALOGUES = {
  laspiedras: { talk:[['r', "La loma está rodeada, Posadas. No hace falta que muera más gente."], ['h', "Tengo cañones, altura y soldados de línea. Ustedes tienen cuchillos atados a una caña."], ['r', "Y a todo un pueblo detrás."]],
    last:"Cierren las puertas de Montevideo. Esto recién empieza." },
  tucuman1812: { talk:[['h', "Estudiamos juntos en España, Manuel. Sabés que los números no mienten."], ['r', "Sé contar. Por eso no cuento solo a los soldados."], ['h', "Entonces nos vemos en la ciudad."]],
    last:"Denles agua a los prisioneros. Fuimos compañeros antes que enemigos." },
  sanlorenzo1813: { talk:[['h', "Dos columnas, tambor y bandera. Subimos, cargamos víveres y volvemos."], ['r', "¡Granaderos, ahora!"], ['h', "¡Formen cuadro! ¡Nadie corre hacia el río!"]],
    last:"Carguen los víveres. Y a esos jinetes, no los subestimen nunca más." },
  ayohuma: { talk:[['h', "Los cañones primero. Después, la infantería por el costado."], ['r', "Tiren lo que quieran. El agua va a llegar igual."], ['h', "Que nadie apunte a las mujeres. Esto lo resuelve la artillería."]],
    last:"Ganamos el día. Con esa gente, no sé si alcanza." },
  villar: { talk:[['h', "Una hacienda y treinta fusiles. Antes del mediodía terminamos."], ['r', "Antes del mediodía su bandera va a ser mía."], ['h', "Cuiden al abanderado. Creo que habla en serio."]],
    last:"La bandera vuelve con nosotros. Hoy, al menos." },
  chacabuco: { talk:[['h', "Me faltan batallones. Los míos todavía vienen desde el sur."], ['r', "Por eso no vamos a esperar a que lleguen."], ['h', "Aguanten en el cerro. Cada hora vale un regimiento."]],
    last:"Manden aviso a Santiago: la cuesta es nuestra." },
  salta1817: { talk:[['h', "Gané batallas contra Napoleón. Acá no encuentro ni a quién enfrentar."], ['r', "Nos encuentra todas las noches, general."], ['h', "Hoy salgo yo a buscarlos."]],
    last:"Denle de comer a la caballada. Mañana se adelanta." },
  maipu: { talk:[['h', "Hace dos semanas corrían. ¿De dónde sacó este ejército?"], ['r', "Es el mismo, Osorio. Solo que ahora es de día."], ['h', "A la loma. Que vengan ellos a subirla."]],
    last:"Ahora sí: a Santiago, antes de que vuelvan a juntarse." },
  cepeda1820: { talk:[['h', "Carretas adelante, cañones atrás. Por ahí no pasa nadie."], ['r', "¿Y quién le dijo que íbamos a entrar por adelante?"], ['h', "Den vuelta esos cañones. ¡Rápido!"]],
    last:"El gobierno sigue en pie. Ahora hay que lograr que lo quieran." },
  juncal: { talk:[['h', "Si llega la otra división, lo tenemos entre dos fuegos."], ['r', "Si llega. El viento opina distinto."], ['h', "Entonces peleamos con lo que hay. ¡Anclas arriba!"]],
    last:"Recojan a los náufragos, de los dos lados." },
  latablada1829: { talk:[['h', "Los Llanos enteros a caballo, Paz. A ver qué dice su plano."], ['r', "Dice que va a cargar por la derecha. Y después otra vez por la derecha."], ['h', "¡Lanzas, entonces! Que corrija el plano."]],
    last:"Díganle al manco que los Llanos también saben de geometría." },
  caaguazu: { talk:[['h', "La caballería de ellos huye. ¡Síganla!"], ['r', "Sí. Sígala, general."], ['h', "Alto. Con Paz, nada es lo que parece."]],
    last:"No los seguimos. Por eso ganamos." },
  obligado1845: { talk:[['h', "Corten las cadenas bajo el fuego si hace falta. Hay que pasar."], ['r', "Pasen. Y miren bien esa barranca: el río es largo."], ['h', "Todos los cañones a estribor."]],
    last:"Pasamos. Cuenten los heridos antes de festejar." },
  caseros: { talk:[['h', "Le enseñé a mandar, Urquiza. Veo que aprendió."], ['r', "También aprendí cuándo hay que irse, don Juan Manuel."], ['h', "Eso todavía no me toca a mí decidirlo. Ni a usted."]],
    last:"Que vuelva a Entre Ríos. Y que nadie lo moleste en el camino." },
  catamarca1862: { talk:[['h', "Doblen la guardia. Algo pasa en la calle."], ['r', "Pasa que se terminó, Omill."], ['h', "Las voces no son de soldados. ¿Quiénes son?"]],
    last:"Trancá esa puerta. Y mañana, quizás, haya que escuchar." },
};

let onTap = null; // Mientras hay un diálogo, un toque o una tecla lo hace avanzar en lugar de saltear la escena.

/** Conversación antes de una batalla. Termina al leer la última línea o al saltearla. */
async function talkScene(mission, other = false) {
  const { talk } = (other ? OTHER_DIALOGUES : DIALOGUES)[mission.id];
  const [mine, foe] = other ? [mission.rival, mission.hero] : [mission.hero, mission.rival];
  const names = { h: fighterName(mine), r: fighterName(foe) };
  let skipped = false;
  onTap = (skip) => { skipped ||= skip === true; }; // Mientras la escena aparece ya se puede saltar.
  await openScene(`<div class="backdrop">${groundFor(mission.terrain)}</div><p class="talk-title">${mission.title}<small>Diálogo inventado para el juego</small></p>
    <div class="talker h">${figureFor(mine, undefined, 'calm')}</div><div class="talker r"><div class="mirror">${figureFor(foe, undefined, 'calm')}</div></div>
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
