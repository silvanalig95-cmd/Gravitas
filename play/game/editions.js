// Gravitas — editions: a rare look of a card, as other card games print their golden and shiny cards. Pure rules, no page (the looks: ui/editions.js).
// An edition changes nothing about how a card plays. It is a mark on the one card you hold: { id, up, ed: 'gilded' }. It stays when the card is upgraded, and it is saved with it.
//
//   Editions.LIST               the editions: { id: { name, suits(K) } }. `suits`: the cards it fits
//   Editions.dress(S, cards)    the cards of an offer: now and then one of them gets an edition
//   Editions.foe(S, id, boss)   the edition an enemy's Signature card carries in this fight, or null. Its trophy keeps it (run.js)
//   Editions.blow(S, F, c)      after a won fight: your card that dealt the last blow, if it becomes a special edition now, or null. It is changed at once
//   Editions.own(S, card, i)    the edition the i-th card of your deck would get where one is given for a card of your choice
//   Editions.of(card, S, foe)   the edition a card is shown in, or null
//
// Most are earned (the designer, 30 December: now and then, "not that my hand is a rainbow", and "always the same steady chances"): the last fight of an Ordeal, a lord,
// a few choices of events, and the Limner in a town. By luck alone they are rare. No chance ever changes with what you own or how far you are.
//
// The dice are read from the run's own (S.seed) and never move them: the same run deals the same cards with or without this file.
(function (root) {
  'use strict';
  const RULES = { card: 1 / 55, foe: 1 / 16, boss: 1 / 5, last: 1, lord: 1 / 3, suit: .7 };   // how often: a card offered, an enemy, a lord; the card that ends the last fight of an Ordeal, the card that kills a lord; how often it is one that fits the card, where one fits
  const schools = K => K.schools || [K.school], of = (...l) => K => schools(K).some(s => l.includes(s)), says = r => K => r.test(`${K.name} ${K.text || ''}`), either = (...l) => K => l.some(f => f(K));
  const LIST = {
    gilded: { name: 'Gilded', suits: either(of('faith', 'company', 'oath'), says(/\b(gold|crown|king|lord|saint)/i), K => K.tier === 3) },
    moonlit: { name: 'Moonlit', suits: either(of('nerve', 'foul', 'quick'), says(/\b(moon|night|silver|sleep|cold|winter|ghost)/i)) },
    blood: { name: 'Blood print', suits: either(of('blood', 'bleed'), says(/\b(bleed|blood|flay|red)/i)) },
    woodcut: { name: 'Woodcut', suits: either(of('tempo', 'heavy'), says(/\b(book|page|letter|law|judge|gallows|hanged|saw|axe)\b/i)) },
    oil: { name: 'Oil sheen', suits: either(of('curse', 'loft'), says(/\b(oil|mirror|glass|eye|witch|dream)/i), K => K.tier === 4) },
    full: { name: 'Full painting', suits: () => true },
    beryl: { name: 'Beryl', suits: either(of('rite'), says(/\b(stone|gem|jewel|crystal|ring\b|crown|eye|sea\b|water|river|ice\b|frost)/i)) },
    negative: { name: 'Negative print', suits: either(of('fear', 'curse'), says(/\b(dread|dead|death|grave|bone|skull|shadow|dark)/i)) },
    dust: { name: 'Gold dust', suits: either(of('counter', 'loft', 'company'), says(/\b(dust|sand\b|stars?\b|treasure)/i), K => K.tier >= 2) },
    shattered: { name: 'Shattered', suits: either(of('heavy', 'nerve'), says(/\b(break|breaks|broken|shatter|crack|split|glass|smash|crush)/i)) } };
  const IDS = Object.keys(LIST), cards = () => (root.Fight || (typeof module !== 'undefined' && module.exports ? require('./fight.js') : {})).CARDS || {};
  // a number between 0 and 1 from words
  function dice(w) { let h = 0x811c9dc5; for (let i = 0; i < w.length; i++) h = Math.imul(h ^ w.charCodeAt(i), 0x01000193); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15; return (h >>> 0) / 4294967296; }
  const shows = K => !!K && K.type !== 'burden' && !K.token;   // a Burden has none
  function choose(K, w) { const fit = IDS.filter(e => e !== 'full' && LIST[e].suits(K)), l = fit.length && dice(w + '/suit') < RULES.suit ? fit : IDS; return l[Math.floor(dice(w + '/which') * l.length)]; }
  function dress(S, list) { if (!S || !Array.isArray(list)) return list; const C = cards();
    list.forEach((c, i) => { const K = c && C[c.id]; if (!shows(K) || c.ed) return; const w = `${S.seed}/${i}/${c.id}`; if (dice(w) < RULES.card) c.ed = choose(K, w); }); return list; }
  function foe(S, id, boss) { const F = (root.Fight || (typeof module !== 'undefined' && module.exports ? require('./fight.js') : {})).FOES || {}, D = F[id], K = D && cards()[D.trophy || D.signature]; if (!shows(K)) return null; const w = `${S.seed}/foe/${id}`; return dice(w) < (boss ? RULES.boss : RULES.foe) ? choose(K, w) : null; }
  const may = c => !!c && !c.ed && shows(cards()[c.id]), own = (S, c, i) => may(c) ? choose(cards()[c.id], `${S.seed}/own/${i}/${c.id}`) : null;
  // F.blow (fight.js): the card you played when the enemy died. Bleeding and the like at the end of a round, a tool, or a companion's card leave none.
  function blow(S, F, c) { const b = F && F.done === 'slain' && F.blow, w = `${S.seed}/blow/${F && F.foe && F.foe.id}/${S.stats && S.stats.fights}`, p = c && c.ordeal && c.ordeal.last ? RULES.last : c && c.kind === 'boss' ? RULES.lord : 0; if (!b || b.ed || !p || dice(w) >= p) return null;
    const k = S.me.deck.find(x => x.id === b.id && !!x.up === !!b.up && may(x)); if (!k) return null; k.ed = choose(cards()[k.id], w); return k; }
  const WAS = { drowned: 'beryl' };   // the name an edition had in older saves
  function of_(c, S, side) { if (!c) return null; if (c.ed) return LIST[c.ed] ? c.ed : WAS[c.ed] || null; const f = side === 'foe' && S && S.fight && S.fight.foe; if (!f || !f.ed || !LIST[f.ed]) return null;
    const D = ((root.Fight || {}).FOES || {})[f.id]; return D && D.signature === c.id ? f.ed : null; }
  root.Editions = { RULES, LIST, IDS, dress, foe, blow, own, may, of: of_, choose, dice };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.Editions;
})(typeof window !== 'undefined' ? window : globalThis);
