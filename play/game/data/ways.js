// Gravitas: the numbers and the words of how you travel, of the leads, and of who is after you (step 5 of the living map). The rules are in ../ways.js, the pursuers as enemies in
// design/cards/hunters.js, the leads themselves in leads.js, and the design with the reasons in design/world/living/WAYS.md. Written by hand; build.js puts it into game.js.
(function (root) { 'use strict';

// ======================================================================================================== the numbers
const TUNE = {
  sore: { card: 'footsore', most: 3 },                  // a forced march: this Burden, and nobody marches with more of them than so many
  night: { nerve: 1, seen: 20, strong: 40, wits: 4, least: 5 },   // by night: the Nerve it costs; how often you are noticed at a held place, and at a strong hold, in hundredths; each point of Wits takes this off, down to the least
  cart: { coin: 4, more: 1, hits: 4, by: ['great', 'road', 'bridge'], from: ['town', 'city'] },   // a caravan: coin for each day, so many days more, what the guards do in a fight, on which ways, and from where one leaves
  off: { wits: 3, more: 1, cells: 15 },                 // off the road: the Wits it takes, so many days more than by the road, and how far it reaches as the crow flies
  chase: { start: [6, 8], word: 4, lost: 11, rest: 10, off: 2, caught: { foeGuard: 8 }, dearer: 1.5, band: 100,   // who is after you: so many days behind at the start; at which distance you hear of it wherever you are; at which they have lost you;
    hide: { more: 1, coin: 3 }, watch: .5 },                       // so many quiet days after one is over; days you gain off the road; what it is worth to them to catch you on the way; what being caught adds to the price; a hiding place in a town: days more than they are behind, and coin a day; and how much of a night in camp a night of waiting for them heals
  leads: { first: 2, apart: 5, open: 2, most: [2, 4], chance: .5, dying: .3, reach: [2, 5], wild: [2, 6], rival: .6, race: 1.5, late: 3 },   // the first may be told from this move on; so many moves between two; open at once; in a run; the chance at a place that could tell one, and of a dying man; days of road to the next step and to the end;
};                                                      // how often a rival is after the same place (only where there is something to carry off), and how much time you have: so many times the way, and so many days more

// ======================================================================================================== the manners of travel
// id, name, icon, line (one line of flavour, on the pointer)
const MANNERS = [
  { id: 'march', name: 'At a march', icon: 'm-march', line: 'As everybody goes. You get there when you get there.' },
  { id: 'forced', name: 'Forced march', icon: 'm-forced', line: 'You eat walking. Somebody behind you may have the same idea.' },
  { id: 'night', name: 'By night', icon: 'm-night', line: 'No light, no talk, and nothing on you that rattles.' },
  { id: 'cart', name: 'With a caravan', icon: 'm-cart', line: 'Wool, salt, and a guard who has seen worse. You ride on the wool.' },
  { id: 'off', name: 'Off the road', icon: 'm-off', line: 'There is no way there. That is what is good about it.' },
];

// ======================================================================================================== the ground you choose
// What the place where you wait does for you in the fight. The first that fits is taken. terms: rules of the fight (run.js, TERM_WORDS). less: the enemy starts with so many hundredths less Health
const GROUNDS = [
  { id: 'narrow', name: 'A narrow place', icon: 'g-narrow', of: ['crossing'], terms: { idle: 1 }, line: 'They have to come one after the other, and slowly.' },
  { id: 'holy', name: 'Holy ground', icon: 'g-holy', of: ['shrine'], terms: { fear: 5 }, line: 'Nobody likes to draw steel here. You have had time to get used to it.' },
  { id: 'hold', name: 'An empty hold', icon: 'g-hold', of: ['fight', 'elite', 'lord'], terms: { roundGuard: 4 }, line: 'Whoever sat here before you built the wall. You only have to stand behind it.' },
  { id: 'cover', name: 'Cover', icon: 'g-cover', land: ['forest', 'marsh'], less: 15, line: 'They look for you on the road. You are not on the road.' },
  { id: 'height', name: 'High ground', icon: 'g-height', land: ['hills', 'highland', 'peaks', 'snow'], terms: { foresee: 3 }, line: 'You see them an hour before they see you.' },
  { id: 'open', name: 'Open ground', icon: 'g-open', line: 'It favours nobody.' },
];

// ======================================================================================================== the pursuers
// id (the enemy), name, by (how a sentence names them), sex ('m' | 'f' | 'n' for several), what, icon, for: the deeds they come for, facts: what you are told of them, one thing a line.
// How they follow, in ../ways.js:
//   gain: a day nearer for every so many days you travel        road, wild: days nearer on roads, days further on any other way        water: days further at each ford, ferry and bridge
//   path: days further on each path      camp: days nearer for each night you stay, beside the night itself      night: days further when you go by night      steady: nothing puts a day between you but the way itself
//   inn: days nearer at each town and inn you enter        quiet: gone after so many days without one        border: turns back at the border of the realm        paid: goes home after so many days
//   tires: hundredths of Health less for each day on your trail, up to `most`       never: never loses your trail
//   hide: why hiding does not help (without it, it does)      city: in a city it does all the same        shut: enters no town and no shrine       pay: { coin, more: for each day on your trail, level: for each level of theirs }, or why coin does not help (`payNo`)       kneel, rest: another way to be rid of them
//   ground: { [ground]: 2 }: it counts so many times against them
const HUNTERS = [
  { id: 'h-harka', name: 'Harka Dry-Eye', by: 'Harka', sex: 'f', what: 'sister of somebody you killed', icon: 'hunter', stand: 'wildman', look: 'enemy/kinsman', for: ['kin', 'rival'], gain: 3, never: true, tires: 2, most: 30,
    facts: [['m-night', 'Walks at night as well: [1] day nearer for every [3] days that pass'], ['hunter', 'Never loses your trail'], ['body', 'Has [2]% less Health for each day on your trail, up to [30]%']],
    hide: 'She would sit down before the door, and wait.', payNo: 'She does not want coin.', word: 'A woman asks after you. She does not sit down while she asks.' },
  { id: 'h-madoss', name: 'Madoss and His Hounds', by: 'Madoss', sex: 'm', what: 'a man with three dogs, hired for you', icon: 'hunter', stand: 'hired-blade', for: ['kin', 'foul', 'hoard', 'sold'], gain: 4, water: 2, scent: true,
    facts: [['road', '[1] day nearer for every [4] days you travel'], ['hunter', 'The dogs find you at night and off the road as well'], ['h-water', 'Each ford, ferry, or bridge you cross puts [2] days more between you']],
    hide: 'The dogs would find the house. In a city they would not.', city: true, pay: { coin: 38, level: 3 }, word: 'Somebody has heard dogs, three evenings running, and always from where you came.' },
  { id: 'h-bastane', name: 'Bastane the Reasonable', by: 'Bastane', sex: 'm', what: 'a taker of bounties', icon: 'hunter', stand: 'duelist', for: ['kin', 'foul', 'rival', 'hoard', 'sold'], gain: 4, night: 1,
    facts: [['road', '[1] day nearer for every [4] days you travel'], ['m-night', 'A way you take by night puts [1] day more between you'], ['coin', 'Is in it for the coin, and says so']],
    pay: { coin: 14, level: 2 }, word: 'There is a price on you, not a large one. The man who has taken it up is said to be reasonable.' },
  { id: 'h-raedwulf', name: 'Marshal Raedwulf', by: 'Raedwulf', sex: 'm', what: 'marshal to a lord you killed', icon: 'hunter', stand: 'castellan', for: ['lord'], road: 2, wild: 1, border: true,
    facts: [['road', 'Rides: on roads he comes [1] day nearer for every [2] days'], ['m-off', 'On any other way he falls [1] day behind'], ['h-border', 'Turns back at the border of {realm}{border}']],
    hide: 'In this realm he may search every house.', payNo: 'He does not take coin for it.', word: 'A rider has asked at the gate for somebody of your height. He had a dead lord’s colours on.' },
  { id: 'h-tervesse', name: 'Tervesse of the Questions', by: 'Tervesse', sex: 'f', what: 'a finder of people', icon: 'hunter', stand: 'assassin', for: ['foul', 'rival', 'hoard', 'turn'], inn: 1, quiet: 8, night: 1,
    facts: [['h-ask', 'Asks at every town and inn: [1] day nearer each time you enter one'], ['find', 'Loses your trail when you have entered none for [8] days'], ['m-night', 'A way you take by night puts [1] day more between you']],
    hide: 'She would ask at that door first.', pay: { coin: 34, level: 3 }, word: 'A woman has stood everybody a drink, and asked about nobody but you.' },
  { id: 'h-household', name: 'The Dead Lord’s Household', by: 'The household', sex: 'n', what: 'five who ate at a table you broke', icon: 'hunter', stand: 'man-at-arms', for: ['lord'], path: 1, paid: 26, ground: { narrow: 2 },
    facts: [['road', 'Come no nearer while you travel. Each path you take puts [1] day more between you'], ['hourglass', 'Have bread until day [{until}], and then go home'], ['g-narrow', 'A narrow place holds them up twice as long']],
    payNo: 'They do not want coin.', word: 'Five people are on the road behind you, with one cart and one pot. The cook carries the axe.' },
  { id: 'h-ulden', name: 'Ulden the Exact', by: 'Ulden', sex: 'm', what: 'notary, for a promise you broke', icon: 'hunter', stand: 'magistrate', for: ['promise'], gain: 5,
    facts: [['road', '[1] day nearer for every [5] days you travel'], ['coin', 'Wants what your word was worth, and [1] coin more each day'], ['promise', 'Goes home as soon as he is paid']],
    hide: 'He has a letter for the reeve of every town.', pay: { coin: 10, more: 1, level: 1 }, word: 'A notary has left a sheet of paper for you. It is a bill. It has a date on it.' },
  { id: 'h-uthe', name: 'Uthe Cold-Hand', by: 'Uthe', sex: 'm', what: 'whose grave you opened', icon: 'hunter', stand: 'barrow-wight', for: ['grave'], camp: 1, night: 2, ground: { holy: 2 }, shut: true,
    facts: [['rest', 'Walks only in the dark: each night you camp brings him [2] days nearer'], ['m-night', 'A way you take by night puts [2] days between you'], ['g-holy', 'Enters no town and no shrine']],
    hide: 'He has time. He would still be there when you came out.', payNo: 'He has two coins already. They were on his eyes.', rest: { coin: 12, max: -2 }, word: 'The dogs here will not go out after dark. There is earth on the road, in the shape of feet.' },
  { id: 'h-cynewulf', name: 'Cynewulf the Barefoot', by: 'Cynewulf', sex: 'm', what: 'whom the church has sent', icon: 'hunter', stand: 'hedge-priest', for: ['church'], gain: 5, steady: true, never: true,
    facts: [['road', '[1] day nearer for every [5] days you travel'], ['hunter', 'No forced march, no night, and no open country puts a day between you'], ['g-holy', 'Goes home when you have knelt']],
    hide: 'He would knock. He would go on knocking.', payNo: 'He gave up coin with the shoes.', kneel: { body: -14, guilt: 1 }, word: 'A barefoot man has walked through the village with your name in his prayers. He did not sound angry.' },
];

// ======================================================================================================== the deeds somebody comes for
// p: how often somebody does. text: what you are told when the word first comes. {foe}, {at} (at Averan, in the Barrens), {land}, {did}, {day}
const CAUSES = {
  kin: { p: .22, icon: 'fight', text: 'You killed {foe} {at}, on day {day}.' },
  lord: { p: 1, icon: 'fight', text: 'You killed {foe}, who held {land}, on day {day}.' },
  rival: { p: 1, icon: 'fight', text: 'You killed {foe} {at}, on day {day}.' },
  foul: { p: .5, icon: 's-foul', text: 'You {did} {at}, on day {day}.' },
  choice: { p: .3, as: 'foul', icon: 's-foul', text: 'You were seen {at}, on day {day}: “{did}”.' },
  church: { p: 1, icon: 'g-holy', text: 'You {did} {at}, on day {day}.' },
  cloth: { p: .2, as: 'church', icon: 'fight', text: 'You killed {foe} {at}, on day {day}.' },
  turn: { p: .7, icon: 's-foul', text: 'You were seen {at}, on day {day}: “{did}”.' },
  promise: { p: .6, icon: 'promise', text: 'You gave your word, and on day {day} you broke it: {did}.' },
  hoard: { p: 1, icon: 'coin', text: 'You took {did}, on day {day}.' },
  sold: { p: 1, icon: 's-foul', text: 'You sold {did}, on day {day}.' },
  grave: { p: 1, icon: 'burden', text: 'You opened {did}, on day {day}.' },
  price: { p: 1, as: 'foul', icon: 'r-price', text: 'There is a price on you in {realm}, and somebody took it up on day {day}. On the paper stands {did}.' },   // THE REALMS (added line): your Favour with a realm is −2 or less (realms.js)
  post: { p: .5, as: 'foul', icon: 'r-post', text: 'You {did} {at}, on day {day}.' },   // THE REALMS (added line)
};
// enemies nobody comes for: beasts, the dead, and what never was a person
const UNMOURNED = ['the-pack', 'hart', 'weirthing', 'icebell', 'knocker', 'stonebull', 'boar', 'crows', 'lampreys', 'ratking', 'wychelm', 'fenlights', 'famine', 'palerider', 'mirror', 'weepingsaint', 'mute', 'choirbelow', 'yearking'];

// ==== EXPANSION 3C begin ====
UNMOURNED.push('welldrinker', 'secondshadow', 'countedstone', 'crossbride', 'fielddoor', 'nightmill');   // The Old Things
// ==== EXPANSION 3C end ====
// ==== EXPANSION 4c begin ====
UNMOURNED.push('w4_net', 'w4_horse', 'w4_nix', 'w4_village', 'w4_crew', 'w4_whale', 'w4_thold', 'w4_skorvald');   // The Drowned Shore
// ==== EXPANSION 4c end ====
// enemies the church does not forget
const CLOTH = ['flagellants', 'confessor', 'falsepilgrim'];

const api = { TUNE, MANNERS, GROUNDS, HUNTERS, CAUSES, UNMOURNED, CLOTH };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.WaysData = api;
})(typeof self !== 'undefined' ? self : this);
