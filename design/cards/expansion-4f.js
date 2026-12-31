// Gravitas — the fourth expansion, part 4F: the run of the Gauntlet. What belongs to the cards: what 30 cards of yours say when your rival holds them,
// the things you carry, and the cards that are not finished yet. The rules are in play/game/x4f.js, its lists in play/game/data/x4f.js.
//   design/cards/foe-scripts.js   require('./expansion-4f.js').scripts(...)     one marked line
//   play/game/data/build.js       puts CARDS in with the rest                    one marked line
(function (root) { 'use strict';

// ---- what a card of your schools says when the enemy holds it. The effect is the one of your card, so every word here is what the enemy's card does ----
const VOICES = {
  backswing: 'Deals {a16}.', thirdcut: 'Deals {a13}.', fairstroke: 'Deals {a11}.', vowshield: 'The enemy gains {g11} Guard.', elbowknee: 'Deals {a5} [2] times.', acrosstheice: 'Deals {a4} [4] times.',
  outlast: 'Deals {a6}, and [1] more for each round of this fight that has passed (up to [8] more).',
  slowbruise: 'Deals {a8}. At the end of next round, you lose [6] Health. Guard does not block this loss.',
  baggagetrain: 'Deals {a4}, and [1] more for each [2] cards in your deck (up to [14] more).',
  whirl: 'Deals {a3} once for each card you play this round.',
  secondpass: 'Deals {a6}, and [1] more for each card in your discard pile (up to [12] more).',
  twin: 'Deals {a6}. If you attack this round, the enemy deals {a6} again.',
  pommel: 'You lose up to [6] Guard. Then the enemy deals {a3}.',
  deepcut: 'Deals {a12}. You gain [6] **Bleed**.',
  hex: 'You gain {h4} **Hex**.',
  spite: 'You gain {h2} **Hex**, and [2] more for each Burden in your hand.',
  feed: 'The enemy heals [2] Health, and [1] more for each **Hex** on you (up to [6] more).',
  nameit: 'You lose [4] Health, and [1] more for each **Hex** on you (up to [20] more). Guard does not block this loss.',
  scab: 'Deals {a9}. If you have a Wound in your hand, the enemy deals {a17} instead and loses [2] Health.',
  clench: 'The enemy gains {g8} Guard. If you lost Health last round, the enemy gains {g12} instead.',
  martyr: 'The enemy gains {g7} Guard, and [3] more for each Wound in your deck (up to [12] more).',
  reckoning: 'Deals {a10}, and [6] more for each Wound in your deck (up to [30] more).',
  bareteeth: 'The enemy gains {g5} Guard, and [1] more for each 2 Health you are missing (up to [7] more).',
  lickwounds: 'The enemy heals [1] Health for each 2 Health you are missing (up to [8]).',
  vengeance: 'Deals {a9}. If you lost Health last round, the enemy deals {a17} instead.',
  firstblow: 'Deals {a10}. In the first round of the fight, the enemy deals {a16} instead.',
  dropshield: 'Deals {a4}, and [1] more for each 2 Guard the enemy has (up to [14] more).',
  rout: 'Deals {a6}, and [1] more for each 2 **Fear** on the enemy (up to [8] more).',
  shallowgrave: 'The enemy gains {g5} Guard, and [1] more for each 2 cards in your discard pile (up to [6] more).',
  psalm: 'The enemy gains {g6} Guard, and [2] more for each **Litany** card you have played in this fight.',
};
function scripts(api) { Object.assign(api.cards, VOICES); }

// ---- things to carry: somebody gives you one of them on the way, and it is worth something once you have brought it past a lord. All are bound cards: no shop, no win, and no draft ever offers them.
// Each says itself what it is worth and when. What it pays is done by x4f.js (LOADS in data/x4f.js), and the numbers of the two must agree: x4f.test.js compares them.
const CARDS = {}, B = { school: 'bound', bound: true }, add = c => { CARDS[c.id] = Object.assign({}, B, c); };
add({ id: 'r4_chest', name: 'The Bertrace Chest', type: 'trick', cost: 2, tier: 1, art: 'sunder', traits: ['used'], fx: [['coin', 10]],
  text: 'You break it open: gain [10] coin. **Used up**. If you still have it when you beat a lord, it leaves your deck and you get [34] coin.',
  up: { cost: 1, text: 'You break it open: gain [10] coin. **Used up**. If you still have it when you beat a lord, it leaves your deck and you get [34] coin.', fx: [['coin', 10]] }, flavour: 'It is heavier on one side. You were told not to ask.' });
add({ id: 'r4_jaw', name: 'The Jaw of Saint Lucilan', type: 'guard', cost: 1, tier: 1, art: 'bones', fx: [['guard', 4]],
  text: 'Gain {g4} Guard. If you still have it when you beat a lord, it leaves your deck, and your maximum Health and your Health rise by [3].',
  up: { text: 'Gain {g7} Guard. If you still have it when you beat a lord, it leaves your deck, and your maximum Health and your Health rise by [3].', fx: [['guard', 7]] }, flavour: 'Eleven teeth. The priory counted them before you left.' });
add({ id: 'r4_bell', name: 'The Bell of Escavent', type: 'trick', cost: null, tier: 1, art: 'held', fx: [], onDraw: [['foeGuard', 3]],
  text: 'Cannot be played. When you draw this card, the enemy gains [3] Guard. If you still have it when you beat a lord, it leaves your deck, and you remove up to [2] cards of your choice.',
  up: { text: 'Cannot be played. When you draw this card, the enemy gains [1] Guard. If you still have it when you beat a lord, it leaves your deck, and you remove up to [2] cards of your choice.', onDraw: [['foeGuard', 1]] }, flavour: 'Wrapped in two blankets, and it can still be heard.' });
add({ id: 'r4_letter', name: 'A Letter for Halmesse', type: 'trick', cost: 0, tier: 1, art: 'vow', traits: ['once'], fx: [['draw', 1]],
  text: '**Once in a fight**. Draw [1] card. Halmesse lies beyond the second lord from here. Once you have beaten that lord, it leaves your deck, and you choose 1 of [3] cards, Rare or better.',
  up: { text: '**Once in a fight**. Draw [2] cards. Halmesse lies beyond the second lord from here. Once you have beaten that lord, it leaves your deck, and you choose 1 of [3] cards, Rare or better.', fx: [['draw', 2]] }, flavour: 'Three seals. The third one is still soft.' });
add({ id: 'r4_lamp', name: 'The Lamp of Hierone', type: 'trick', cost: 1, tier: 1, art: 'torch', fx: [['effortNext', 1]], unplayed: [['pay', 1]],
  text: 'You feed the lamp: next round you have [1] more Effort. **Unplayed**: lose [1] Health. Hierone lies beyond the second lord from here. Once you have beaten that lord, it leaves your deck, and you upgrade up to [2] cards of your choice.',
  up: { cost: 0 }, flavour: 'It was lit in the year the tower fell. It has not been out since.' });
add({ id: 'r4_seed', name: 'Seed Corn', type: 'trick', cost: 1, tier: 1, art: 'foundling', traits: ['used'], fx: [['heal', 8]],
  text: 'You eat it: heal [8] Health. **Used up**. The dry farms lie beyond the second lord from here. If you still have it once you have beaten that lord, it leaves your deck, and you choose 1 of [2] pieces of gear, Rare or better.',
  up: { text: 'You eat it: heal [12] Health. **Used up**. The dry farms lie beyond the second lord from here. If you still have it once you have beaten that lord, it leaves your deck, and you choose 1 of [2] pieces of gear, Rare or better.', fx: [['heal', 12]] }, flavour: 'Enough for one field, or for one bad week.' });

// ---- the cards that are not finished yet: a weak card, and the strong one it becomes after it has been played so often (`turnsInto`: into what, after how many times). Counted by fight.js, turned by x4f.js.
// The pair shares a school. An upgraded card becomes the upgraded form of the other. They are bound: only the draft of the Gauntlet deals one now and then (x4f.js).
const ripe = (id, to, n, U, F) => { const say = t => `${t} After you have played it [${n}] times in this run, it becomes **${F.name}**.`; add(Object.assign({ id, tier: 1, most: 1, turnsInto: { to, n }, art: F.art }, U, { text: say(U.text), up: Object.assign({}, U.up, { text: say(U.up.text) }), bound: true })); add(Object.assign({ id: to, tier: 3, most: 1, turnedFrom: id }, F, { bound: true })); };
ripe('r4_halfshield', 'r4_marrend', 7,
  { name: 'Half a Shield', school: 'counter', type: 'guard', cost: 1, text: 'Gain {g4} Guard.', fx: [['guard', 4]], up: { text: 'Gain {g7} Guard.', fx: [['guard', 7]] }, flavour: 'The other half is in the wall at Marrend.' },
  { name: 'The Whole of Marrend', school: 'counter', type: 'guard', cost: 1, art: 'bulwark', text: 'Gain {g10} Guard. Your Guard is not removed when the next round begins.', fx: [['guard', 10], ['keep']], up: { text: 'Gain {g14} Guard. Your Guard is not removed when the next round begins.', fx: [['guard', 14], ['keep']] }, flavour: 'Both halves, one rim, and a town behind it.' });
ripe('r4_thread', 'r4_cord', 7,
  { name: 'The Loose Thread', school: 'curse', type: 'curse', cost: 1, text: 'The enemy gains {h1} **Hex**.', fx: [['hex', 1]], up: { text: 'The enemy gains {h2} **Hex**.', fx: [['hex', 2]] }, flavour: 'It does not matter where you begin to pull.' },
  { name: 'The Cord of Ysk', school: 'curse', type: 'curse', cost: 1, art: 'curse', text: 'The enemy gains {h4} **Hex**. Then the enemy loses [1] Health for each **Hex** on the enemy. The **Hex** stays.', fx: [['hex', 4], ['hexNow']], up: { text: 'The enemy gains {h6} **Hex**. Then the enemy loses [1] Health for each **Hex** on the enemy. The **Hex** stays.', fx: [['hex', 6], ['hexNow']] }, flavour: 'Ysk tied it for a brother. It was long enough for the whole family.' });
ripe('r4_verse', 'r4_office', 6,
  { name: 'The Verse You Half Remember', school: 'faith', traits: ['litany'], type: 'guard', cost: 1, text: 'Gain {g3} Guard. **Litany** [1].', fx: [['guard', [3, 'litany', 1]]], up: { text: 'Gain {g6} Guard. **Litany** [1].', fx: [['guard', [6, 'litany', 1]]] }, flavour: 'It begins with a river. After that you hum.' },
  { name: 'The Song of Hespere', school: 'faith', traits: ['litany'], type: 'guard', cost: 1, art: 'prayer', text: 'Gain {g7} Guard. Draw [1] card. **Litany** [3].', fx: [['guard', [7, 'litany', 3]], ['draw', 1]], up: { text: 'Gain {g11} Guard. Draw [1] card. **Litany** [3].', fx: [['guard', [11, 'litany', 3]], ['draw', 1]] }, flavour: 'All forty verses. The river comes back in the last one.' });
ripe('r4_boy', 'r4_corwen', 7,
  { name: 'The Stable Boy', school: 'company', type: 'companion', cost: 1, text: 'Deal {c5}.', fx: [['hit', 5]], up: { text: 'Deal {c8}.', fx: [['hit', 8]] }, flavour: 'He holds the fork the wrong way round. He holds it.' },
  { name: 'Corwen, Who Held the Fork', school: 'company', traits: ['held'], type: 'companion', cost: 1, art: 'hired', text: '**Held**. Deal {c9} and gain {c9} Guard.', fx: [['hit', 9], ['guard', 9]], up: { text: '**Held**. Deal {c12} and gain {c12} Guard.', fx: [['hit', 12], ['guard', 12]] }, flavour: 'He is taller than you now, and has not mentioned it.' });
ripe('r4_awl', 'r4_gorn', 8,
  { name: 'The Blunt Awl', school: 'quick', type: 'attack', cost: 0, text: 'Deal {a2}.', fx: [['hit', 2]], up: { text: 'Deal {a4}.', fx: [['hit', 4]] }, flavour: 'It goes in at the third try.' },
  { name: 'Gorn’s Awl', school: 'quick', type: 'attack', cost: 0, art: 'twin', text: 'Deal {a3} [2] times. Draw [1] card.', fx: [['hit', 3, { times: 2 }], ['draw', 1]], up: { text: 'Deal {a5} [2] times. Draw [1] card.', fx: [['hit', 5, { times: 2 }], ['draw', 1]] }, flavour: 'Gorn made shoes for forty years, and coffins for one.' });
ripe('r4_cut', 'r4_red', 6,
  { name: 'The Cut That Stays Open', school: 'blood', type: 'attack', cost: 1, text: '**Blood** [2]. Deal {a7}.', fx: [['pay', 2], ['hit', 7]], up: { text: '**Blood** [2]. Deal {a11}.', fx: [['pay', 2], ['hit', 11]] }, flavour: 'You keep picking at it. It never quite closes.' },
  { name: 'The Ivark Scar', school: 'blood', type: 'attack', cost: 1, art: 'drain', text: '**Blood** [2]. Deal {a12}. **Raw**: deal {a18} instead and heal [3] Health.', fx: [['pay', 2], ['if', 'lostLast', [['hit', 18], ['heal', 3]], [['hit', 12]]]], up: { text: '**Blood** [2]. Deal {a16}. **Raw**: deal {a23} instead and heal [3] Health.', fx: [['pay', 2], ['if', 'lostLast', [['hit', 23], ['heal', 3]], [['hit', 16]]]] }, flavour: 'It has closed. You can still tell the weather by it.' });
ripe('r4_blade', 'r4_ostrand', 8,
  { name: 'The Unground Blade', school: 'common', type: 'attack', cost: 1, text: 'Deal {a5}.', fx: [['hit', 5]], up: { text: 'Deal {a8}.', fx: [['hit', 8]] }, flavour: 'Good steel, somebody said, and sold it to you quickly.' },
  { name: 'Ostrand', school: 'common', type: 'attack', cost: 1, art: 'strike', text: 'Deal {a13}. If the enemy shows an attack this round, gain {g6} Guard.', fx: [['hit', 13], ['if', 'foeAttacks', [['guard', 6]], []]], up: { text: 'Deal {a17}. If the enemy shows an attack this round, gain {g8} Guard.', fx: [['hit', 17], ['if', 'foeAttacks', [['guard', 8]], []]] }, flavour: 'Eight blows to find the edge. It was there the whole time.' });

// ==== WOLFSKIN B begin: one that changes with the rounds, and goes on changing when it is finished ====
ripe('wf_halfadog', 'wf_rauka', 7,
  { name: 'A Dog, or Something Like One', school: 'common', type: 'companion', cost: 1, conditional: true, text: 'In rounds 1, 3, 5, and so on: deal {c6}. In the rounds between them: gain {c6} Guard.', fx: [['if', 'oddRound', [['hit', 6]], [['guard', 6]]]], up: { text: 'In rounds 1, 3, 5, and so on: deal {c9}. In the rounds between them: gain {c9} Guard.', fx: [['if', 'oddRound', [['hit', 9]], [['guard', 9]]]] }, flavour: 'It eats out of your hand, and looks at the hand.' },
  { name: 'Rauka', school: 'common', type: 'companion', cost: 1, art: 'wf_halfadog', conditional: true, text: 'Deal {c10}. In rounds 2, 4, 6, and so on, gain {c12} Guard as well.', fx: [['hit', 10], ['if', '!oddRound', [['guard', 12]]]], up: { text: 'Deal {c14}. In rounds 2, 4, 6, and so on, gain {c16} Guard as well.', fx: [['hit', 14], ['if', '!oddRound', [['guard', 16]]]] }, flavour: 'It is still not a dog. It has stopped pretending.' });
// ==== WOLFSKIN B end ====

const api = { scripts, VOICES, CARDS };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Expansion4f = api;
})(typeof self !== 'undefined' ? self : this);
