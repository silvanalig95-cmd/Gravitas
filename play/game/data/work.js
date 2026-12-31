// Gravitas: the numbers and the words of followers with work, and of work in camp (step 7 of the living map). The rules are in ../work.js, the design with the reasons in
// design/world/living/WORK.md. Written by hand; build.js puts it into game.js. In the words, [ ] marks a number, ** ** a term of the game, and { } is filled in by the rules.
(function (root) { 'use strict';

// ======================================================================================================== the numbers
const TUNE = {
  reach: 9,                                             // the longest way out, in days
  own: 5,                                               // away so many days or more, a follower brings something of their own
  grow: 2,                                              // after so many works done, the card of the follower is upgraded (WHO may say another number)
  held: { days: 10, pay: [12, 18, 26, 36, 36] },        // taken: so many days until they are lost, and what buys them back, by their rarity
  // the two chances, in hundredths: to be taken, and to come late. `suited`: hundredths of the first that are left for whoever is good at it
  risk: { suited: 50, least: 2, most: 60, deadly: 9, dangerous: 3, trouble: 6, held: 2, heldMost: 8, late: { road: 10, rough: 4, trouble: 8, most: 45, days: [1, 3] } },
  wait: 6,                                              // days a follower waits at a place for you
  scout: { stay: 5, good: 3, know: 2, best: 3, fights: 2, more: 3, rounds: 3 },   // days in the land; how well you know its sites then (2 their kind, 3 what waits there); in how many fights there you see so many rounds ahead
  carry: { part: 50, good: 100, loads: 1, most: 9 },                   // hundredths of the coin of a promise; how many loads of one good
  word: { part: 50, good: 100 },
  delay: { days: 4, good: 7, stay: 1 },
  ahead: { heal: 33, good: 50, nerve: 1, price: -15, best: -30 },      // heal: hundredths of your maximum Health
  in: { hex: 6 },
  camp: { forage: { n: 2, good: 4, poor: 1 }, watch: { n: 5, good: 9 }, train: { n: 1, good: 2 }, own: { edge: 1, guard: 6, nerve: 1, hex: 4, fear: 4, idle: 1 } },
};

// ======================================================================================================== the six kinds of work away from you, each with its one symbol
// risk: hundredths to be taken, before the way is counted. there: it waits at the place until you come. site: what must be chosen on the map
const KINDS = {
  scout: { name: 'Scout a land', short: 'Scouts', icon: 'k-scout', hue: 'good', risk: 6, line: 'Goes in quietly, looks at everything, and is asked nothing.', did: 'has seen {land}', out: 'scouts {land}' },
  carry: { name: 'Carry goods', short: 'Carries goods', icon: 'k-carry', hue: 'gold', risk: 7, line: 'It is heavy, it is not theirs, and everybody on the road can see it.', did: 'has been to {place}', out: 'carries goods to {place}' },
  word: { name: 'Carry word', short: 'Carries word', icon: 'k-word', hue: 'lead', risk: 4, line: 'Knocks, says it once, and does not sit down.', did: 'has been to {place}', out: 'carries word to {place}' },
  delay: { name: 'Hold them up', short: 'Holds up whoever follows you', icon: 'k-delay', hue: 'hunter', risk: 16, line: 'A tree across the road, a wrong name, a lame horse.', did: 'has held up {by}', out: 'holds up {by}' },
  ahead: { name: 'Go ahead', short: 'Goes ahead to a town', icon: 'k-ahead', hue: 'calm', risk: 4, there: true, line: 'Finds the one bed without anybody in it, and sits on it.', did: 'waited for you in {place}', out: 'goes ahead to {place}' },
  in: { name: 'Get in first', short: 'Gets in before you fight', icon: 'k-in', hue: 'war', risk: 20, there: true, line: 'In with the wood, or the washing, and then behind a door.', did: 'let you in {at}', out: 'gets in {at}' },
  keep: { name: 'Keep a holding', short: 'Keeps a holding', icon: 'k-keep', hue: 'gold', risk: 0, line: '', did: '', out: '', later: true },   // the prepared place for holdings: no rule offers it yet, and nothing shows it
};
const ORDER = ['scout', 'carry', 'word', 'delay', 'ahead', 'in'];

// ======================================================================================================== work in camp, each with its one symbol
const CAMP = {
  forage: { name: 'Forage', icon: 'c-forage', hue: 'good', line: 'Snares, roots, and one egg nobody can explain.' },
  watch: { name: 'Keep watch', icon: 'c-watch', hue: 'gold', line: 'Sits with the back to the fire.' },
  mend: { name: 'Mend', icon: 'c-mend', hue: 'calm', line: 'Boots first, then you.' },
  train: { name: 'Train you', icon: 'c-train', hue: 'war', line: 'Again. No, from the beginning.' },
  whet: { name: 'Whet your blades', icon: 'c-whet', hue: 'war', line: 'The sound keeps everybody awake.' },
  strap: { name: 'See to your harness', icon: 'c-strap', hue: 'calm', line: 'Every strap, twice.' },
  song: { name: 'Sing', icon: 'c-song', hue: 'lead', line: 'It is about you. Most of it did not happen.' },
  snare: { name: 'Set snares', icon: 'c-snare', hue: 'dearth', line: 'Rope at the height of a shin.' },
  look: { name: 'Look around', icon: 'k-scout', hue: 'good', line: 'Gone at dusk, back before the porridge.' },
  pray: { name: 'Pray with you', icon: 'c-pray', hue: 'lead', line: 'Kneeling, on stones, for some time.' },
  brew: { name: 'Brew', icon: 'c-brew', hue: 'hunter', line: 'Nobody asks what is in it.' },
  stalk: { name: 'Go out alone', icon: 'c-stalk', hue: 'war', line: 'Comes back with dry shoes, and says nothing.' },
};
// what a night of mending takes out of your deck: by anybody, and by whoever is good at it
const MENDS = { can: ['footsore', 'dread', 'fenwater'], good: ['wound', 'footsore', 'dread', 'fenwater', 'pox'], pray: ['guilt', 'doubt', 'dread'] };

// ======================================================================================================== the followers
// good: the work each is good at (the risk is half, and the work is done better). can: what else they do. camp: what they do in camp, the first is what they do until you say otherwise; + good at it
// home: what they bring of their own after some days away. grow: works until their card is upgraded, where that is not TUNE.grow. child: not sent into a Deadly land. no: why they are not sent at all
const WHO = {
  'hired-blade': { good: 'delay', can: ['in', 'carry'], camp: ['train+', 'watch'], home: ['coin', 9] },
  hound: { good: 'scout', can: ['delay'], camp: ['watch+', 'forage+'], home: ['body', 8] },
  pilgrim: { good: 'word', can: ['ahead', 'carry'], camp: ['pray', 'forage', 'mend'], home: ['nerve', 1] },
  squire: { good: 'ahead', can: ['word', 'carry', 'in'], camp: ['strap', 'watch', 'train'], home: ['coin', 5], grow: 1 },
  torchbearer: { good: 'scout', can: ['ahead', 'in'], camp: ['watch+', 'forage'], home: ['sites', 2] },
  'camp-follower': { good: 'ahead', can: ['word', 'carry'], camp: ['mend+', 'forage'], home: ['body', 8] },
  'levy-spearman': { good: 'delay', can: ['carry', 'ahead'], camp: ['train+', 'watch'], home: ['coin', 6] },
  'herb-wife': { good: 'word', can: ['ahead'], camp: ['mend+', 'forage+'], home: ['mend', 'wound'] },
  'hedge-priest': { good: 'word', can: ['ahead', 'delay'], camp: ['pray', 'watch'], home: ['mend', 'guilt'] },
  'hound-keeper': { good: 'scout', can: ['delay', 'ahead'], camp: ['watch+', 'forage+'], home: ['body', 8] },
  'pack-mule': { good: 'carry', can: [], camp: [], home: ['load', 'grain'] },
  'gutter-boy': { good: 'in', can: ['scout', 'word', 'ahead'], camp: ['forage+', 'watch'], home: ['coin', 10], child: true },
  sexton: { good: 'in', can: ['word', 'ahead'], camp: ['watch+'], home: ['mend', 'dread'] },
  alewife: { good: 'ahead', can: ['word', 'carry'], camp: ['forage+', 'watch'], home: ['nerve', 1] },
  'runaway-novice': { good: 'in', can: ['word', 'ahead'], camp: ['pray', 'mend', 'watch'], home: ['nerve', 1], grow: 1 },
  raven: { good: 'scout', can: ['word'], camp: ['look', 'watch'], home: ['coin', 5] },
  'poachers-daughter': { good: 'scout', can: ['delay', 'in'], camp: ['forage+', 'watch'], home: ['body', 8] },
  pedlar: { good: 'carry', can: ['word', 'ahead'], camp: ['mend', 'forage'], home: ['coin', 12] },
  'journeyman-smith': { good: 'carry', can: ['ahead'], camp: ['whet', 'watch'], home: ['coin', 8] },
  straggler: { good: null, can: ['carry', 'delay', 'scout'], camp: ['watch', 'forage', 'train'], home: ['coin', 8] },
  'plague-doctor': { good: 'ahead', can: ['word', 'scout'], camp: ['mend+'], home: ['load', 'physic'] },
  gleeman: { good: 'word', can: ['ahead', 'scout'], camp: ['song', 'watch'], home: ['renown', 1] },
  'moneylenders-bruiser': { good: 'delay', can: ['carry', 'ahead'], camp: ['watch+', 'train'], home: ['coin', 10] },
  'poor-knight': { good: 'delay', can: ['ahead', 'word'], camp: ['train+', 'watch'], home: ['renown', 1] },
  destrier: { good: 'carry', can: [], camp: [], home: null },
  'cunning-woman': { good: 'scout', can: ['delay', 'in'], camp: ['brew', 'forage'], home: ['next', 'hex'] },
  catchpole: { good: 'delay', can: ['word', 'in'], camp: ['snare', 'watch+'], home: ['coin', 12] },
  'quiet-woman': { good: 'in', can: ['delay', 'scout'], camp: ['stalk', 'watch+'], home: ['next', 'fear'] },
  hostage: { good: null, can: [], camp: [], home: null, no: 'Would not come back.' },
  'abbess-of-saint-hilds': { good: 'word', can: ['ahead'], camp: ['pray+', 'mend'], home: ['favour', 1] },
  'hungry-child': { good: null, can: [], camp: ['watch'], home: null, child: true, no: 'Does not leave you.' },
  'pale-horse': { good: 'scout', can: ['carry'], camp: ['watch+'], home: null },
};

// ======================================================================================================== what is said, on a sheet that is open anyway, in the strip, or in the ledger. {n} the follower, {d} a day
const SAID = {
  sent: '{n} {out}.', home: '{n} is back, and {did}.', late: '{n} is not back yet. It will be day {d}.', lateThere: '{n} is late, and is there on day {d}.', ready: '{n} is there, and waits for you until day {u}.', back: '{n} is back. You did not come.', soon: '{n} is back. You were there first.',
  held: '{n} was taken, and is held {at}. You have until day {u}.', gone: '{n} was not heard of again.', paid: '{n} is back. You paid {c} coin.', freed: '{n} is free, and walks out with you.', out: '{n} is back. Whoever held that place is gone.', left: 'You wait for {n} no longer.',
  promise: 'The promise {n} carried is yours again.', theirs: '{n} brings something along.', grown: '{n} has learned on the road.', kept: 'It is done as you said.',
};
const ASK = { title: 'Send a follower', line: 'While away, a follower does not fight for you, and their gifts do not count.', none: 'Nobody here can be sent.' };
const CALL = { title: '{n} is held', line: ['There is a boy at the fire with a message. He has been told not to eat with you.', 'They send back the hat, and a number.', 'Somebody has drawn a face on a board, and a purse under it.'],
  pay: { icon: 'coin', hue: 'gold', name: 'Pay', verb: 'Pay', line: 'The boy counts it, and bites the last one.' }, free: { icon: 'fight', hue: 'war', name: 'Go there and fight', line: 'They will be waiting. So will your follower.' }, leave: { icon: 'left', hue: 'dearth', name: 'Leave them', verb: 'Leave', line: 'You tell the boy that he may eat after all.' } };
Object.assign(WHO, (typeof require === 'function' ? require('./x3a.js') : root.X3aData).WORK);   // EXPANSION 3A: The Long Winter

// ==== EXPANSION 3C begin ====
{ const X3 = typeof require === 'function' ? require('./x3c.js') : root.X3c; if (X3) Object.assign(WHO, X3.WORK); }   // The Old Things: three followers
// ==== EXPANSION 3C end ====
// ==== EXPANSION 4D begin ====
{ const X4 = typeof require === 'function' ? require('./x4d.js') : root.X4DData; if (X4) Object.assign(WHO, X4.WORK); }   // People who remember: five followers with a wish
// ==== EXPANSION 4D end ====
// ==== EXPANSION 4c begin ====
{ const X4 = typeof require === 'function' ? require('./x4c.js') : root.X4cData; if (X4) Object.assign(WHO, X4.WORK); }   // The Drowned Shore: three followers
// ==== EXPANSION 4c end ====
// ==== WOLFSKIN B begin ====
{ const W = typeof require === 'function' ? require('./wolfskin-b.js') : root.WolfskinB; if (W) Object.assign(WHO, W.WORK); }   // The Wolfskin: three followers
// ==== WOLFSKIN B end ====
// EXPANSION 3B begin: the followers of The Unburied (x3b.js)
Object.assign(WHO, {
  'courteous-dead': { good: 'word', can: ['delay', 'ahead'], camp: ['watch+'], home: ['coin', 8] }, 'washer-of-the-dead': { good: 'ahead', can: ['word'], camp: ['mend+', 'forage'], home: ['mend', 'wound'] },
  'bone-cart-boy': { good: 'carry', can: ['in', 'word'], camp: ['forage+', 'watch'], home: ['coin', 8], child: true }, 'widow-of-fallow-furlongs': { good: 'scout', can: ['word', 'ahead'], camp: ['watch', 'brew'], home: ['next', 'fear'] },
});
// EXPANSION 3B end

const api = { TUNE, KINDS, ORDER, CAMP, MENDS, WHO, SAID, ASK, CALL };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.WorkData = api;
})(typeof self !== 'undefined' ? self : this);
