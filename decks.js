'use strict';

// Mazos sugeridos: arma 24 cartas con las que hay en la colección, según una manera de jugar. No guarda nada.
//   people y places: cuántos personajes y provincias lleva; el resto son eventos. atk y def: cuánto pesa cada valor.
//   pair: cuánto pesa cada unión histórica posible. trait: cuánto pesa compartir el rasgo principal. skill: cuánto pesa un efecto propio.
//   events: qué valor tiene cada clase de evento o emboscada; las que no figuran valen poco. shots es la emboscada de las azoteas.
const DECK_STYLES = {
  ataque: { name:'Al ataque', text:'Mucho ataque y eventos para golpear primero.', tip:'Presioná desde el segundo turno y dejá el campo rival vacío.', people:17, places:1,
    atk:1, def:.15, pair:.5, trait:120, skill:60, events:{ destroy:1100, equip:1000, surge:950, burn:850, weaken:800, boostAll:700, weakenAll:700, reflect:600, expose:300, shots:250, charge:800, burnEach:750, drain:700, steal:750, extra:700 } },
  defensa: { name:'Aguantar y responder', text:'Buena defensa, emboscadas y recuperación.', tip:'Poné a tus personajes en defensa y atacá cuando tengas ventaja clara.', people:16, places:1,
    atk:.6, def:.6, pair:.4, trait:120, skill:60, events:{ destroy:1100, weaken:1050, equip:950, block:850, reflect:800, weakenAll:750, boostAll:700, heal:550, burn:650, healEach:500, shots:400, steal:950, defend:700, oath:800, drain:750, extra:550 } },
  uniones: { name:'Grandes uniones', text:'Parejas históricas y un rasgo fuerte, para formar las mejores tropas.', tip:'Antes de jugar una carta sola, mirá «Ver uniones».', people:18, places:1,
    atk:.7, def:.2, pair:3, trait:260, skill:0, events:{ destroy:1100, equip:1000, weaken:950, boostAll:700, surge:600, burn:500, shots:250, extra:800, steal:850, drain:500, oath:400 } },
  efectos: { name:'Efectos propios', text:'Todos los efectos que tengas, con cartas que valen por sí solas.', tip:'Jugá solas las de «Al entrar» y guardá las demás para unir.', people:18, places:1,
    atk:.85, def:.25, pair:.4, trait:100, skill:450, events:{ destroy:1100, equip:1000, weaken:950, boostAll:750, weakenAll:700, burn:600, rescue:500, scout:300, shots:250, steal:850, extra:700, drain:700, burnEach:600, oath:500, strip:250 } },
};

// Con qué mazo juega cada estilo de rival en Leyenda.
const LEGEND_DECKS = { ataque:'ataque', defensa:'defensa', emboscada:'defensa', uniones:'uniones', desgaste:'efectos' };

/** Uniones históricas que se pueden formar con dos cartas de una lista. */
const pairsIn = (ids) => Object.keys(HISTORIC_UNIONS).filter(id => HISTORIC_UNIONS[id].some(([a, b]) => ids.includes(a) && ids.includes(b)));

/** Cuánto aporta sumar una copia de `id` a lo ya elegido. */
function deckValue(id, chosen, style, focus) {
  const c = cardOf(id);
  const repeat = chosen.includes(id) ? .93 : 1;
  if (c.type === 'provincia') return (c.trait === focus ? 600 : 0) * (repeat - .1 * chosen.filter(x => cardOf(x).type === 'provincia').length);
  if (c.type === 'evento') {
    const traps = chosen.filter(isTrap).length; // Solo se prepara una emboscada por vez.
    return ((style.events[c.trap === 'burn' ? 'shots' : c.trap || c.effect] || 150) + (c.amount || c.atk || 0) * .1) * repeat - (isTrap(id) ? traps * 130 : 0);
  }
  const partners = HISTORIC_BY_CARD[id]?.filter(p => chosen.includes(p.other)) || [];
  const gain = Math.min(700, partners.reduce((sum, p) => sum + (cardOf(p.result).attack - 1500) * .25, 0));
  return (c.attack * style.atk + c.defense * style.def + gain * style.pair + (c.trait === focus ? style.trait : 0) + (c.skill ? style.skill : 0)) * repeat;
}
const HISTORIC_BY_CARD = {};
for (const [result, pairs] of Object.entries(HISTORIC_UNIONS)) for (const [a, b] of pairs) {
  (HISTORIC_BY_CARD[a] ||= []).push({ result, other: b });
  (HISTORIC_BY_CARD[b] ||= []).push({ result, other: a });
}

/** Arma un mazo para un protagonista con las copias de `owned`. Devuelve { ids, focus, pairs, best }. */
function suggestDeck(leader, styleId, owned) {
  const style = DECK_STYLES[styleId];
  let best = null;
  for (const focus of Object.keys(TRAITS)) {
    const chosen = [];
    let score = cardOf(leader).trait === focus ? 600 : 0; // Entre dos parecidos, gana el rasgo del protagonista.
    const take = (count, fits) => {
      for (let i = 0; i < count; i++) {
        let top = null;
        for (const id of COLLECTIBLE) {
          if (!fits(cardOf(id)) || chosen.filter(x => x === id).length >= Math.min(MAX_COPIES, owned[id] || 0)) continue;
          const value = deckValue(id, chosen, style, focus);
          if (!top || value > top.value) top = { id, value };
        }
        if (!top) return;
        chosen.push(top.id);
        score += top.value;
      }
    };
    take(style.people, c => c.type === 'personaje');
    take(style.places, c => c.type === 'provincia' && c.trait === focus);
    take(DECK_SIZE - style.people - style.places, c => c.type === 'evento');
    take(DECK_SIZE - chosen.length, () => true); // Si faltan cartas de una clase, completa con lo que haya.
    if (!best || score > best.score) best = { ids: chosen, focus, score };
  }
  const { ids, focus } = best;
  const count = (id) => ids.filter(x => x === id).length;
  const stars = [...new Set(ids)].filter(isPerson).sort((a, b) => styleId === 'efectos' && !!cardOf(b).skill - !!cardOf(a).skill || deckValue(b, ids, style, focus) / count(b) - deckValue(a, ids, style, focus) / count(a));
  return { ids, focus, pairs: pairsIn(ids).sort((a, b) => cardOf(b).attack - cardOf(a).attack), stars: stars.slice(0, 4) };
}
