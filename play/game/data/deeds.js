// Gravitas: the numbers and the words of the hand in a trouble: deeds, loads, ties, and Renown. The rules are in ../deeds.js, the cards in design/cards/hand.js,
// and the design with the reasons in design/world/living/DEEDS.md. This file is written by hand; build.js puts it into game.js.
(function (root) { 'use strict';

// ======================================================================================================== loads
const LOADS = {
  // price: what one load costs in a land where nothing is wrong. cheap, dear: the kinds of land where it costs `land` per cent less or more
  grain: { card: 'load_grain', name: 'Grain', icon: 'ld-grain', price: 11, cheap: ['market-town', 'ferry', 'heath'], dear: ['mine', 'garrison', 'ice-road', 'catacomb'], fight: 'Spent in a fight, it heals you.' },
  physic: { card: 'load_physic', name: 'Physic', icon: 'ld-physic', price: 15, cheap: ['pilgrim-road', 'standing-stones', 'heath'], dear: ['battlefield', 'mine', 'garrison'], fight: 'Spent in a fight, it removes a Wound, Bleed, Hex, and Weakened.' },
  arms: { card: 'load_arms', name: 'Arms', icon: 'ld-arms', price: 18, cheap: ['garrison', 'mine', 'old-road'], dear: ['battlefield', 'fallen-hall', 'pilgrim-road'], fight: 'Spent in a fight, your attacks deal more damage for a round.' },
};
const MARKET = {
  land: 40,           // per cent more or less by the kind of land
  least: -50,         // nothing is ever cheaper than this
  noise: 10,          // per cent more or less by the town and the week
  sell: 80,           // a town pays this share of its own price, in hundredths
  fair: -25,          // a fair: every load costs this much less to buy
  glut: 20, glutDays: 10,   // each load sold in a town takes this much off what it pays for that good, for so many days
  stock: { village: 1, town: 2, city: 3 },   // how many of the three goods a place has for sale
  // what a trouble does to the price of a good, in per cent
  dearth: 90, hunger: 200, flight: 200,      // a failed harvest: grain
  fever: 80, cordon: 160,                    // a fever: physic, in the town that has it
  war: 40, front: 90,                        // a war: arms, in the towns of both realms, and in the lands where it stands
};
// how many loads one can carry
const CARRY = { base: 1, pack: 1, might: 3, strong: 1, beasts: ['pack-mule'], beast: 1 };

// ======================================================================================================== ties
const TIES = {
  banner: { card: 'tie_banner', broken: 'turncoat', name: 'The Banner', pay: 8, holds: 'In the lands of its war: you are paid [{pay}] coin for each fight you win, and no enemy breaks. It leaves your deck when the war ends.' },
  writ: { card: 'tie_writ', name: 'The Writ', wins: 2, days: 20, coin: 24, favour: 1, holds: 'Win {wins} in the lands of {realm} by day {until}. Then you are paid [{coin}] coin, and your Favour there rises by 1. After that day it is worth nothing.' },
  colours: { card: 'tie_colours', broken: 'shame', name: 'The Colours', coin: 12, holds: 'For each gatekeeper or boss you beat, you are sent [{coin}] coin. If you yield a fight, The Colours become a Shame.' },
};

// ======================================================================================================== who lends to a gate: 1 point, and one lender at most
const LENDERS = {
  might: ['poor-knight', 'levy-spearman', 'hired-blade', 'moneylenders-bruiser', 'crowbar'],
  finesse: ['quiet-woman', 'gutter-boy', 'poachers-daughter', 'grapnel'],
  wits: ['cunning-woman', 'pedlar', 'alewife', 'road-book'],
  will: ['abbess-of-saint-hilds', 'plague-doctor', 'hedge-priest', 'sexton'],
  presence: ['poor-knight', 'abbess-of-saint-hilds', 'gleeman', 'squire', 'heralds-tabard'],
};

// ======================================================================================================== deeds
// id, kind (of the trouble), label (the kind of deed, above the name), name, line (one line of flavour). The rules of each are in ../deeds.js, under the same id.
// The numbers: price (coin), days, coin (what you get), favour, renown, fall (what it does to the chance that the town falls, in hundredths), cut (days taken off a stage),
// share: the part of the towns at war where it is offered; which ones is fixed for each war (Take their coin),
// gate: { attribute: how much } (one of them is enough), foe (who is fought), up (levels above the enemies of this land)
// the sign of a kind: the sign its trouble has everywhere else (ui/living-view.js), the seal of a realm, and the sign of Renown
const SIGNS = { war: ['t-war', 'war'], fever: ['t-fever', 'fever'], harvest: ['t-harvest', 'dearth'], fair: ['t-fair', 'good'], realm: ['tie', 'acc'], renown: ['renown', 'renown'] };
const DEEDS = [
  // ---- war ----
  { id: 'coin', kind: 'war', label: 'War', name: 'Take their coin', verb: 'Sign on', line: 'A sergeant writes your name down. He spells it his own way.', favour: 1, fall: 10, cut: 2, share: .5 },
  { id: 'turn', kind: 'war', label: 'War', name: 'Change sides', verb: 'Change sides', line: 'They ask what the others paid. They pay more. They do not smile.', coin: 30, renown: -2, fall: 20, cut: 3, foul: true },
  { id: 'back', kind: 'war', label: 'War', name: 'Give the Banner back', verb: 'Give it back', line: 'The sergeant strikes your name out. He presses hard.', favour: -1 },
  { id: 'council', kind: 'war', label: 'War', name: 'Speak at the council', verb: 'Speak', line: 'Nine men at a table, and eight of them want to go home.', price: 20, days: 3, gate: { presence: 4, wits: 4 }, heard: 3, favour: 1, renown: 2 },
  { id: 'word', kind: 'war', label: 'The siege', name: 'Carry word through the lines', verb: 'Go', line: 'A letter sewn into a coat, and a coat that fits you badly.', gate: { finesse: 3 }, foe: ['levy', 'crossbowmen'], fall: -25, cut: 3, favour: 1, renown: 1 },
  { id: 'hold', kind: 'war', label: 'The siege', name: 'Hold the gate', verb: 'Hold it', line: 'They let you in by a rope. Nobody asks how you mean to leave.', gate: { might: 3 }, heal: 2, foe: ['siege-wright'], rounds: 6, favour: 2, renown: 3 },
  { id: 'open', kind: 'war', label: 'The siege', name: 'Open the gate', verb: 'Open it', line: 'One bar, one bolt, and a boy asleep beside them.', price: 30, gate: { finesse: 4 }, coin: 50, favour: -2, renown: -3, foul: true },
  { id: 'host', kind: 'war', label: 'The siege', name: 'Bring down the captain', verb: 'Fight him', line: 'The largest tent is his. He is paid by the month, and in no hurry.', foe: ['captain'], renown: 4 },
  // ---- fever ----
  { id: 'pass', kind: 'fever', label: 'The cordon', name: 'Pass the cordon', verb: 'Go in', line: 'The guard looks at your hands, then at his own. Then he looks away.', price: 15, gate: { will: 3 } },
  { id: 'physic', kind: 'fever', label: 'Fever', name: 'Bring physic', verb: 'Give it', line: 'They take it with a cloth over their hands, and count the jars twice.', cut: 4, favour: 1, renown: 1 },
  { id: 'cart', kind: 'fever', label: 'Fever', name: 'Stop the cart', verb: 'Fight it', line: 'It leaves each night, fuller than it came. The driver does not stop to be asked.', foe: ['plaguecart'], up: 1, renown: 2 },
  { id: 'pale', kind: 'fever', label: 'The cordon', name: 'Ride against the Pale Rider', verb: 'Fight him', line: 'He sits his horse outside the wall, and waits for the bell.', foe: ['palerider'], renown: 4 },
  // ---- failed harvest ----
  { id: 'share', kind: 'harvest', label: 'Hunger', name: 'Share out your grain', verb: 'Share it', line: 'You open one sack. By then there is a line, and it goes round the church.', coin: 8, cut: 3, favour: 1, renown: 1 },
  { id: 'barn', kind: 'harvest', label: 'Hunger', name: 'Open the tithe barn', verb: 'Open it', line: 'The key is with the steward. The steward is at dinner.', gate: { presence: 4 }, favour: -1, renown: 2 },
  { id: 'guard', kind: 'harvest', label: 'Hunger', name: 'Stand before the barn', verb: 'Stand there', line: 'They have hoes, and children with them. The steward counts out your coin twice.', foe: ['beggars', 'thresher'], coin: 25, favour: 1, renown: -1, leaves: 33, foul: true },
  { id: 'famine', kind: 'harvest', label: 'Hunger', name: 'Drive out the Famine', verb: 'Fight it', line: 'It has a stool in every kitchen now. It gets up when you come in.', foe: ['famine'], renown: 4 },
  // ---- fair ----
  { id: 'lists', kind: 'fair', label: 'The fair', name: 'Enter the lists', verb: 'Enter', line: 'A rope, some sand, and a man who has not been down all week.', price: 10, gate: { might: 3, finesse: 3 }, foe: ['champion', 'pitfighter', 'duellist'], renown: 2, patron: 15 },
  { id: 'purse', kind: 'fair', label: 'The fair', name: 'Work the crowd', verb: 'Do it', line: 'Everyone is looking at the bear.', gate: { finesse: 3 }, coin: 28, cut: 3, renown: -1, foul: true },
  { id: 'criers', kind: 'fair', label: 'The fair', name: 'Pay the criers', verb: 'Pay them', line: 'They will say it in every square by spring. They will say it better than it was.', price: 10 },
  // ---- a realm in trouble ----
  { id: 'writ', kind: 'realm', label: 'A commission', name: 'Take the Writ', verb: 'Take it', line: 'The clerk melts the wax himself. He does not trust the boy with it.', favourAt: 2, heard: 3 },
  // ---- what is told of you ----
  { id: 'joins', kind: 'renown', label: 'Your name', name: 'Asks to join you', verb: 'Agree', line: 'Has heard it told, and wants to be there for the next one.', at: [3, 6] },
  { id: 'challenge', kind: 'renown', label: 'Your name', name: 'A challenger', verb: 'Fight', line: 'Has ridden a week to find out whether it is true.', foe: ['duellist', 'champion', 'sergeant'], up: 2, heard: 5, every: 8, renown: 1, refuse: -1 },
  { id: 'shun', kind: 'renown', label: 'Your name', name: 'They pay you to go', verb: 'Take it and go', line: 'The reeve holds the purse out at the end of his arm.', heard: -3, coin: 12 },
];
// how many rectangles of deeds a town's sheet shows at most: of its troubles, and of the rest
const MOST = { trouble: 3, rest: 1 };

// ======================================================================================================== tidings bought and sold
const TIDINGS = { price: 5, free: 'raven', far: 40, most: 3, sell: 8, fresh: 5, warned: -15 };

// ======================================================================================================== Renown
const RENOWN = { min: -5, max: 10,
  lord: 2,                                    // a lord beaten
  promise: 1,                                 // an errand kept
  hire: { at: 2, pct: -25 }, ill: { at: -2, pct: 25 },   // what a town that has heard asks for a follower
  breaks: { per: 3, most: 3 },                // each so many points: the breaking point of enemies in a land that has heard is 1 Health higher
  stand: -2,                                  // at this or less, enemies in a land that has heard do not break
};
// who asks to join: followers of the road, dealt by the run
const JOIN = ['squire', 'gleeman', 'poachers-daughter', 'straggler', 'hedge-priest', 'levy-spearman', 'pilgrim', 'hired-blade'];

const api = { LOADS, MARKET, CARRY, TIES, LENDERS, SIGNS, DEEDS, MOST, TIDINGS, RENOWN, JOIN };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DeedData = api;
})(typeof self !== 'undefined' ? self : this);
