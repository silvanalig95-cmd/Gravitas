// Gravitas: the people of the Gauntlet. The keepers of data/keepers.js stand there too, and those who hand out jobs have a character of their own.
// The rules are in play/game/keepers.js (the block "ON THE ROAD") and play/game/gauntlet.js. The catalogue for readers is design/gauntlet/GAUNTLET.md.
//
// ROAD: what is different about a keeper where there is no map, no town, and no realm. Everything that is not named here is as in data/keepers.js.
//   Done for every keeper, without a word here:
//     a promise      is a job without pay (gauntlet.js, `word`): your next fight is to go the way the keeper asks, and if it does not, Guilt is added to your deck
//     fresh news     is what you have seen: it costs 1 Nerve to tell it
//     a load         is a card in your deck: the offer is on the menu when you carry one (EXPANSION 6a: before that it was left out)
//     free 'favour'  is free 'job': it costs nothing while you carry a job
//   Named here, under the keeper's id:
//     want, wants    what they take, where the words of data/keepers.js speak of the map
//     line           another line of flavour, where the usual one speaks of a place
//     add            offers they have besides
//     own, menu      other offers in the place of `own`, or in the place of the offers of `menu` with the same label
//   kroad: a rule of keepers.js. { steps: n } shows what waits at the hidden steps of this stretch and of the n - 1 after it, { lord: true } tells how the lord of this stretch fights
//
// ASKERS: who hands out a job by the road (gauntlet.js, jobSheet). Each asks for a few kinds of job only, and pays in a way of their own.
//   id, title, sex, line, pic, stand   as with a keeper
//   asks    the kinds of job this one has (JOBS in gauntlet.js)
//   pays    what is paid for it, one of them for each job (PAYS in gauntlet.js): coin, card, gear, upgrade, remove, heal, max
//   more    the kinds of place where this one is met 3 times as often
// Whoever you kept a job for knows you, and pays more coin the next time. Whoever you failed does not ask you again.
(function (root) { 'use strict';

const seen = (steps, lord) => ({ fx: [['law', 'kroad', Object.assign({}, steps ? { steps } : null, lord ? { lord: true } : null)]], gives: [{ k: 'law', id: 'kroad', lord: !!lord && !steps, text: [steps ? `You see what waits at the hidden steps of this stretch${steps > 1 ? ' and of the next' : ''}.` : '', lord ? 'You are told how the lord of this stretch fights.' : ''].filter(Boolean).join(' ') }] });
const STEPS = 'What waits at the hidden steps of this stretch and of the next is shown', LORD = 'You are told how the lord of this stretch fights';
const and = (a, fx) => ({ fx: fx.concat(a.fx), gives: a.gives });

const ROAD = {
  // ---- healers ----
  herbalist: { wants: 'Takes a **trophy** or a promise, never coin.' },
  'grey-sister': { line: 'She has set her bed up under a cart. She washes your feet first.' },
  'bath-keeper': { line: 'A tub, a fire, and everything the road said this week.', own: Object.assign({ label: 'What the bath-house says', text: 'Costs no **coin**\n' + STEPS, price: 0, once: true }, seen(2)) },
  midwife: { want: 'nerve', wants: 'Her best work costs **Nerve**: she wants to hear what you have seen.',
    own: { label: 'She sits up with you', text: '**Nerve** [-1]\n**Guilt** in your deck [-1!]', price: 0, need: { burden: 'guilt', nerve: 1 }, fx: [['nerve', -1], ['mend', 'guilt', 1]], once: true } },
  // ---- places to rest ----
  'good-house': { own: Object.assign({ label: 'The rider at the next table', text: STEPS + '\n' + LORD, price: 6, once: true }, seen(2, true)) },
  'thieves-kitchen': { own: Object.assign({ label: 'Sleep among them', text: '**Health** [+14]\n**Coin** [-5], taken while you sleep\n' + STEPS, price: 2, once: true }, and(seen(2), [['heal', 14], ['coin', -5]])) },
  widow: { want: 'nerve', wants: 'The good room costs **Nerve**: she wants to hear what you have seen.' },
  'mess-sergeant': { want: 'job', wants: 'Free while you carry a **job**.', own: Object.assign({ label: 'Yesterday’s orders', text: LORD, price: 5, once: true }, seen(0, true)) },
  // ---- smiths ----
  'deserters-forge': { want: 'debt', wants: 'Cheap. His stores cost you **Guilt**.',
    own: { label: 'Stores with the stamp filed off', text: 'You may take 1 of 3 pieces of gear\n**Guilt** in your deck [+1!]', price: 6, fx: [['burden', 'guilt', 1], ['gears', { n: 3, tier: [1, 2] }]], once: true } },
  // ---- traders ----
  'relic-monger': { wants: 'Takes a **trophy** for anything good. The rest is for coin.', add: [{ ware: 'gear', tier: [0, 1], slot: 'charm' }] },
  chapman: { want: 'nerve', wants: 'Pays coin for what you have seen. It costs you **Nerve**.',
    own: Object.assign({ label: 'He pays for the road’s talk', text: '**Nerve** [-1]\n**Coin** [+12]\n' + STEPS, price: 0, need: { nerve: 1 }, once: true }, and(seen(2), [['nerve', -1], ['coin', 12]])) },
  quartermaster: { want: 'job', wants: 'Issues free while you carry a **job**.' },
  // ---- trainers ----
  'old-soldier': { want: 'nerve', wants: 'A lesson costs **Nerve**: he wants to hear what you have seen.',
    menu: [{ label: 'A lesson, for the news', as: 'A lesson, for the telling', text: '**Nerve** [-2]\n**Upgrade** 1 card of your choice', price: 0, need: { nerve: 2 }, fx: [['nerve', -2], ['upgrade', { n: 1 }]], once: true }] },
  // ---- shrines ----
  anchoress: { want: 'nerve', wants: 'Takes no coin. What you tell her costs **Nerve**.', line: 'She was walled in once. The wall is gone, and she sits where it stood.',
    own: Object.assign({ label: 'What she has heard', text: 'Costs no **coin**\n' + STEPS, price: 0, once: true }, seen(2)) },
  'penitent-brother': { own: { label: 'Take another’s penance', text: '**Guilt** in your deck [+1!]\n**Coin** [+22]', price: 0, fx: [['burden', 'guilt', 1], ['coin', 22]], once: true } },
};

// ---- those who hand out jobs ----
const A = (id, title, sex, stand, asks, pays, line, more) => ({ id, title, sex, pic: 'asker-' + id, stand, asks, pays, line, more: more || [] });
const ASKERS = [
  A('carter', 'Carter', 'm', 'levy-spearman', ['slay', 'lord', 'harder'], ['coin', 'gear'], 'He had a brother until Tuesday. He is not asking for money back.', ['old-road', 'heath']),
  A('steward', 'Steward', 'm', 'castellan', ['quick', 'lord', 'hold'], ['coin', 'card'], 'He writes down what you promise, and the hour you promised it.', ['fallen-hall', 'garrison']),
  A('dicer', 'Dicer', 'w', 'cutpurse', ['stake', 'bound', 'quick'], ['coin'], 'A purse in each hand. She asks which of them you are.', ['market-town', 'ferry']),
  A('lender', 'Lender', 'm', 'magistrate', ['loan', 'stake', 'box'], ['coin'], 'He is not worried about the money. He knows where you are going.', ['market-town']),
  A('carrier', 'Carrier', 'm', 'ferryman', ['box', 'quick', 'loan'], ['coin', 'gear'], 'The lid is nailed down. He would rather you did not put your ear to it.', ['ferry', 'ice-road']),
  A('goatherd', 'Goatherd', 'w', 'bog-witch', ['spare', 'hold', 'penance'], ['heal', 'remove'], 'Her son took the lord’s coat in the spring. She wants the boy. They can keep the coat.', ['heath', 'standing-stones']),
  A('friar', 'Friar', 'm', 'hedge-priest', ['penance', 'spare', 'box'], ['remove', 'max'], 'He does not ask what you have done. He asks how much of it you can carry.', ['pilgrim-road', 'catacomb']),
  A('captain', 'Captain', 'm', 'sergeant', ['harder', 'crowd', 'quick'], ['gear', 'coin'], 'He needs the road open by morning, and has eleven men left to open it with.', ['battlefield', 'garrison']),
  A('fencer', 'Fencing-Mistress', 'w', 'duelist', ['bound', 'whole', 'quick'], ['upgrade', 'card'], 'She watches your feet the whole time you talk.', ['garrison', 'fallen-hall']),
  A('anatomist', 'Anatomist', 'm', 'plague-doctor', ['slay', 'whole', 'hold'], ['max', 'heal'], 'He pays for them whole. He is particular about the hands.', ['battlefield', 'catacomb']),
  A('singer', 'Singer', 'w', 'camp-follower', ['lord', 'crowd', 'bound'], ['card', 'coin'], 'She needs an ending, and she has seen how the others went.', ['market-town', 'old-road']),
  A('envoy', 'Envoy', 'm', 'relic-thief', ['lord', 'spare', 'whole'], ['gear', 'coin'], 'A seal, a clean collar, and nobody with him who can fight.', ['ferry', 'fallen-hall']),
  A('snarer', 'Snarer', 'w', 'herbwife', ['hold', 'bound', 'slay'], ['card', 'heal'], 'She can show you where to stand. What you do there is your own affair.', ['heath', 'ice-road']),
  A('bannerman', 'Bannerman', 'm', 'man-at-arms', ['crowd', 'harder', 'lord'], ['upgrade', 'gear'], 'He has carried one flag for thirty years, and can no longer make it out.', ['battlefield', 'fallen-hall']),
  A('hangman', 'Hangman', 'm', 'bruiser', ['slay', 'lord', 'penance'], ['remove', 'coin'], 'He is paid by the head as well. He would rather you did this one.', ['garrison', 'old-road']),
  A('bell-ringer', 'Bell-Ringer', 'w', 'abbess', ['hold', 'whole', 'crowd'], ['heal', 'remove'], 'When she rings, they come. She means to ring once more and go home.', ['pilgrim-road', 'mine']),
];

// ---- EXPANSION 3K (added line): what is different on the road about the people of data/x3k.js ----
{ const X3 = typeof module !== 'undefined' && module.exports ? require('./x3k.js') : root.X3KData; if (X3) Object.assign(ROAD, X3.ROAD); }
// ==== EXPANSION 4D (added line): the same for the people of data/x4d.js ====
{ const X4 = typeof module !== 'undefined' && module.exports ? require('./x4d.js') : root.X4DData; if (X4) Object.assign(ROAD, X4.ROAD); }
// ==== WOLFSKIN B (added line): more, from data/wolfskin-b.js. Runs begun before them never meet them (`since`) ====
{ const W = typeof module !== 'undefined' && module.exports ? require('./wolfskin-b.js') : root.WolfskinB; if (W) Object.assign(ROAD, W.ROAD); }
const api = { ROAD, ASKERS };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RoadData = api;
})(typeof self !== 'undefined' ? self : this);
