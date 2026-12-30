// Gravitas: the numbers and the words of a land at peace and of realms that act (step 6 of the living map). The rules are in ../realms.js, the design with the reasons in
// design/world/living/REALMS.md. Written by hand; build.js puts it into game.js. In the words, [ ] marks a number, ** ** a term of the game, and { } is filled in by the rules.
(function (root) { 'use strict';

// ======================================================================================================== the numbers
const TUNE = {
  // a land comes to peace at `need`: its lord beaten counts `lord`, and each camp or hold you emptied, and nobody holds again as far as you know, counts 1, up to `need` less `lord`. So it takes both
  peace: { need: 5, lord: 2, cut: 2, price: -20, folk: [2, 4], settles: 65, favour: 1, renown: 1 },   // cut: levels; price: hundredths; folk: days until an emptied site is settled, and how often, in hundredths, it is
  strength: { base: [[10, 5], [6, 4], [0, 3]], least: 1, most: 6, weak: 2, strong: 5, capital: 2 },              // by how many lands a realm has at the start; then 1 for each land and each trouble; capital: what the loss of the land with its capital takes
  seat: {
    crown: { favour: 2, price: 20, camp: 50 },                                                          // camp: hundredths of the risk of a night that are left
    rival: { coin: [50, 70, 90], half: .5, favour: 1, owner: -2, price: -20 },                          // half: for a land that was nobody's
    folk: { renown: 2, favour: -1, heal: 10, night: 3, days: 20 },                                          // heal: in a town, once a day; night: for each night in camp
    none: { coin: [20, 30, 40], gear: { n: 3, tier: [1, 2], title: 'What the lord hoarded' }, lord: [15, 25], up: 2 },
  },
  wild: { pays: 50, camp: 15, back: [3, 6] },                                                             // a land nobody holds: coin of its fights, risk of a night, days until an emptied site is held again
  acts: { every: 16, lasts: 13, odds: { weak: { bounty: 55, post: 0 }, steady: { bounty: 35, post: 35 }, strong: { bounty: 15, post: 60 } } },   // what a realm does in one of its lands in so many days, in hundredths; the rest: nothing
  bounty: { coin: [12, 16, 20], favour: 1, hear: 6, reach: [1, 6] },
  raid: { coin: [14, 18, 22], favour: 1, hear: 8 },
  post: { toll: [6, 9, 12], bad: 2, town: 4, known: { favour: 1, renown: 3, heal: 8, nerve: 1 }, ride: { hits: 4, coin: [10, 14, 18], favour: 1, reach: 3 }, fight: { favour: -1 } },
  leave: { every: 24, warn: [10, 14], odds: { 1: 70, 2: 50, 3: 12 }, hear: 8, taker: 4 },                        // a weak realm gives up a border land: how often it is looked at, days of warning, odds by strength; how strong a rival must be to take it
  price: { fine: 30, favour: 1 },
};

// ======================================================================================================== what holds in a land: the sign, the name, and its rules, one a line
// what is said of a site you emptied, where a rule holds: {b0} and {b1} are days
const QUIET = { stays: 'It stays empty.', folk: 'Peaceful folk may settle here.', wild: 'Somebody holds it again after {b0} to {b1} days.' };
const RULES = {
  peace: { name: 'At peace', icon: 'r-peace', hue: 'good', short: 'at peace',
    lines: ['Enemies are [{cut}] levels weaker', 'Nobody attacks your camp', 'Services in its towns cost [{less}]% less', 'Nobody asks a toll', 'Peaceful folk settle at the sites you empty'] },
  crown: { name: 'Held by {realm}', icon: 'r-crown', hue: 'gold', short: 'you gave it to {realm}',
    lines: ['Wardens keep its roads: half the risk of a night in camp', 'The sites you empty stay empty', 'Services in its towns cost [{more}]% more', 'Its wardens ask no toll of you'],
    brief: ['Nights in camp: half the risk', 'Sites you empty stay empty', 'Services cost [{more}]% more'] },
  rival: { name: 'Held by {realm}', icon: 'r-rival', hue: 'war', short: 'you sold it to {realm}',
    lines: ['Its soldiers stay: the sites you empty stay empty', 'Services in its towns cost [{less}]% less', 'Its soldiers ask no toll of you', 'Its people are among your enemies here'],
    brief: ['Sites you empty stay empty', 'Services cost [{less}]% less'] },
  folk: { name: 'Held by its own folk', icon: 'r-folk', hue: 'good', short: 'its own folk hold it',
    lines: ['When you come to a town or a village here: **Health** [+{heal}], once a day', 'Each night in camp heals [{night}] more **Health**', 'Peaceful folk settle at the sites you empty', 'Nobody asks a toll'],
    brief: ['In its towns: **Health** [+{heal}]', 'Each night in camp: **Health** [+{night}]', 'Folk settle at sites you empty'] },
  wild: { name: 'Nobody holds it', icon: 'r-wild', hue: 'dearth', short: 'nobody holds it',
    lines: ['Its fights pay [{pays}]% more **coin**', 'The risk of a night in camp is [{camp}]% higher', 'An emptied site is held again after [{b0}] to [{b1}] days', 'It cannot come to peace'],
    brief: ['Fights pay [{pays}]% more **coin**', 'Nights in camp: [{camp}]% more risk', 'It cannot come to peace'] },
};

// ======================================================================================================== the empty seat
const SEAT = {
  title: 'The seat is empty', line: 'The benches are still warm. By tomorrow somebody will sit on them.', ask: 'Whom do you leave {land} to?',
  crown: { icon: 'r-crown', hue: 'gold', name: 'To {realm}', verb: 'Send word', line: ['A clerk will come, and then the tax.', 'They will want it in writing.', 'It was theirs before. It will be theirs on paper as well.'] },
  rival: { icon: 'r-rival', hue: 'war', name: 'To {realm}', verb: 'Sell it', line: ['They pay at once, and do not ask why.', 'Their man was here before your boots were clean.', 'It is only a border. People have died of less.'] },
  folk: { icon: 'r-folk', hue: 'good', name: 'To its own folk', verb: 'Leave it to them', line: ['Six farmers and a widow. They have already started to argue.', 'Nobody has asked them before. They do not know where to look.', 'They have a bell, a barn door, and each other.'] },
  none: { icon: 'r-wild', hue: 'dearth', name: 'To nobody', verb: 'Walk away', line: ['You take what is not nailed down, and leave the gate open.', 'It is not your roof. Let it fall in.', 'Somebody always wants a chair.'] },
  // what lies ahead of each answer, in one line. {n} a day, {c} camps, {up} levels
  then: { crown: '{R} grows: more wardens, fewer bounties', rival: 'A price on you in the lands of {O}', near: 'At Favour −2 {O} puts a price on you', took: 'The border moves', folk: '{O} takes it back on day [{n}], unless it is at peace: [{c}] more to empty', free: 'Peace is [{c}] camps away', stays: 'At peace, it stays theirs', none: 'Another lord by day [{n}], [{up}] levels stronger. Beat that one, and you are asked again' },
  // what the sheet after the answer says
  said: { crown: 'A rider goes, and comes back with four wardens and a seal.', rival: 'You count the coin twice. Outside they are already changing the flags.', folk: 'They ring the bell, too long, and somebody has to tell them to stop.', none: 'You leave the gate open behind you. The wind does the rest.' },
};

// ======================================================================================================== what realms do, and how it is told. {R} the realm, {Q} its rival, {p} the place, {l} the land, {c} coin, {n} a day
const ACTS = {
  bounty: { name: 'A bounty', icon: 'r-bounty', hue: 'gold', lead: '{R} pays {c} coin for the enemy {p}.', next: 'Paid to whoever empties it before day {n}. Your Favour with {R} rises by 1.',
    rule: 'A realm that cannot send wardens pays for swords. The weaker it is, the more often it does so.\nWhoever empties the site before the day is paid where they stand.', done: 'The bounty of {R} is paid: two witnesses, one purse.' },
  post: { name: 'Wardens on the road', icon: 'r-post', hue: 'war', lead: 'Wardens of {R} stand {p}, and ask a toll.', next: 'They stay until day {n}.',
    rule: 'A strong realm sends wardens. They hold a site on a road for some days, and whoever comes there answers to them.\nYou may pay, be known to them, ride with them, or fight them. You may also go round.' },
  raid: { name: 'Coin for a post', icon: 'r-raid', hue: 'war', lead: '{R} pays {c} coin for the wardens of {Q} {p}.', next: 'Paid to whoever breaks their post before day {n}. Your Favour with {R} rises by 1.',
    rule: 'Two rivals who are not at war still pay for each other’s dead.\nWhoever breaks the post before the day is paid where they stand.', done: 'The purse of {R} was waiting for this. Nobody asks who carried it here.' },
  leave: { name: 'A border given up', icon: 'r-leave', hue: 'dearth', lead: '{R} is weak, and gives up {l} on day {n}.', next: { rival: '{Q} waits at the border, and takes it then. If the land comes to peace before that, {R} keeps it.', wild: 'Then nobody holds it. If the land comes to peace before that, {R} keeps it.' },
    rule: 'A weak realm gives up a land on its border. A rival that is strong enough takes it. If there is none, nobody holds it from then on.\nA land that has come to peace is never given up.' },
  gone: { name: 'A border given up', icon: 'r-leave', hue: 'dearth', lead: { rival: '{R} gave up {l} on day {n}. {Q} holds it now.', wild: '{R} gave up {l} on day {n}. Nobody holds it now.' }, next: '' },
  price: { name: 'A price on you', icon: 'r-price', hue: 'war', lead: '{R} pays for your head: {did}.', next: 'While your Favour with {R} is −2 or less, somebody comes for it, one after the other, in its own lands.',
    rule: 'At Favour −2 with a realm there is a price on you in its lands. The deed that brought you there is on the paper.\nNobody else is after you at the same time.' },
};
// who stands at the rope, by the grade of the land: soldiers, and nobody else
const WARDENS = [['levy', 'tollmen', 'men-at-arms'], ['men-at-arms', 'crossbowmen', 'sergeant'], ['halberdiers', 'men-at-arms', 'crossbowmen']];
// their pictures, by the number of the realm. Until one is painted, the sheet shows the soldier who stands in front
const WARDEN_PICS = ['wardens-sevar', 'wardens-valosse', 'wardens-varsk', 'wardens-aldricmark', 'wardens-hendreth', 'wardens-thessane', 'wardens-barrow', 'wardens-reaver'];
// what the chronicle of the ledger says of it afterwards. {R} the realm, {Q} the other, {l} the land, {p} where, {c} coin
const SAID = {
  peace: '{l} came to peace.', back: '{l} did not come to peace in time. {R} took it back.', heir: 'Another lord took the seat of {l}.',
  gone: { rival: '{R} gave up {l}. {Q} holds it now.', wild: '{R} gave up {l}. Nobody holds it now.' },
  seat: { crown: 'You left {l} to {R}.', rival: 'You sold {l} to {R}.', folk: 'You left {l} to its own folk.', none: 'You left {l} to nobody.' },
  post: { pay: 'You paid the toll of {R}, {p}.', known: 'The wardens of {R} knew your name, {p}.', ride: 'You rode with the wardens of {R}, {p}.', won: 'You broke the post of {R}, {p}.' },
  paid: { bounty: '{R} paid you {c} coin for the enemy {p}.', raid: '{R} paid you {c} coin for the post of {Q}, {p}.' },
  price: '{R} put a price on you: {did}.', free: '{R} took down the paper with your name.',
  next: { leave: '{R} gives up {l}.', folk: '{R} takes back {l}, if it is not at peace.', none: 'Another lord takes the seat of {l}.' },
};
// the wardens on the road: what the sheet says, and the four answers
const POST = {
  title: 'Wardens on the road', line: ['A rope across the road, a table, and a man who writes slowly.', 'They have a fire, a dog, and a list.', 'Four of them, and a goose that was somebody’s.', 'The rope is new. The table is somebody’s door.'],
  free: 'They have driven off whoever held this place. While they are here, nobody fights for it.',
  pay: { icon: 'coin', hue: 'gold', name: 'Pay the toll', verb: 'Pay', line: 'He writes it down. He writes everything down.' },
  known: { icon: 'renown', hue: 'good', name: 'Say your name', verb: 'Say it', line: 'Somebody stands up, and somebody puts the pot back on.' },
  ride: { icon: 'r-post', hue: 'calm', name: 'Ride with them', verb: 'Ride', line: 'They have been told to clear a nest near here. They were hoping for a fifth.' },
  fight: { icon: 'fight', hue: 'war', name: 'Cut the rope', verb: 'Fight', line: 'He puts the pen away first. That takes him a moment.' },
  said: { pay: 'The rope comes down. It goes up again behind you.', known: 'You are given the warm end of the bench, and asked how it really was.', won: 'The rope lies in the road. The list burns well.' },
};
// what is said where a realm’s strength is named
const STRENGTH = { words: ['', 'Broken', 'Weak', 'Shaken', 'Steady', 'Strong', 'Overbearing'],
  does: { weak: 'It pays bounties, sends no wardens, and may give up a land on its border.', steady: 'It pays some bounties and sends some wardens.', strong: 'It sends wardens, asks tolls, and pays few bounties. It takes the border lands of a weak rival.' } };

const api = { TUNE, RULES, QUIET, SEAT, ACTS, POST, WARDENS, WARDEN_PICS, SAID, STRENGTH };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RealmsData = api;
})(typeof self !== 'undefined' ? self : this);
