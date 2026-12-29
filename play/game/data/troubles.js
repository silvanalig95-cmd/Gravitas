// Gravitas — the living land, step 1: the numbers and the words of troubles, of emptied sites, and of enemies that ran.
// The rules are in ../troubles.js; the design is design/world/living/LIVING.md (section 0 holds the owner's rulings).
// This file is written by hand. It is loaded as it is by the page and by node; nothing builds it.
(function (root) { 'use strict';

// ---- the numbers. A span [a, b] is a length in days, rolled for each trouble from the run's seed and the trouble's number. ----
const TUNE = {
  // when troubles begin. They begin anywhere on the continent, by their own causes: where the traveller stands is never asked.
  opening: 10,        // one trouble is already this many days old when a run begins
  first: 4,           // the day the next one begins
  gap: 2,             // days between one beginning and the next
  least: 2,           // never fewer days than this between two
  shrink: 1,          // the gap is multiplied by this after each trouble
  bag: ['fever', 'harvest', 'war', 'war', 'fair', 'fair', 'fair'],   // the kinds, dealt like cards: all of them come before the bag is filled again
  again: 40,          // a town, a land or two realms are left alone for this many days after their trouble ends
  wars: 3,            // at most this many wars on the continent at one time
  // war: a front between two rival realms
  muster: [6, 10], march: [4, 8], siege: [11, 18],
  falls: [.5, .35],   // the chance that the first besieged town falls, and the second
  sacked: .5,         // a town that falls is sacked (in ruins for the rest of the run); else its land passes to the realm that took it
  after: 14,          // the lands of a war stay marked this many days after its end
  frontReach: 8,      // a host goes for towns within this many days of road of the border it crosses
  // fever: it goes from town to town along the roads
  fever: [6, 10], cordon: [8, 12], spread: [5, 9], second: 12, reach: 6, most: 6,
  empties: .35,       // the chance that a village the fever has passed through is left empty
  // failed harvest: neighbouring lands of one realm
  dearth: [11, 17], hunger: [14, 22], flight: [8, 12], lands: 3,
  leaves: 1 / 3,      // the chance that a village is left empty when the hungry take to the roads
  // fair
  ahead: 16, lasts: [16, 24],
  // what a trouble does
  people: 1 / 3,      // the share of fights in a marked land that are against the trouble's people
  up: 1,              // grades a land is harder at the worst stage of a trouble (a Deadly land stays Deadly)
  dear: { war: 15, fever: 25, harvest: 20, fair: -20 },   // per cent on the price of a service in a town
  // news
  pace: 3,            // news travels this many days of road in a day (a rider goes three times as fast as someone on foot)
  stale: 40,          // news older than this is no longer told
  hear: { village: [10, 20], town: [18, 36], city: [28, 56], inn: [10, 20] },   // days of road: [a report from within, a rumour from within]
  lines: 4            // a sheet shows at most this many tidings; the Journal holds them all
};

// A run keeps the troubles it began with. They are worked out anew from its seed each time, so a run begun before the numbers changed (no S.map.tune) goes on by the old ones.
// Whoever changes a number that says when or how long a trouble is: raise `now`, and put the old numbers here.
const BEGUN = { now: 2, 1: { gap: 3, bag: ['fever', 'harvest', 'war', 'fair'], wars: 2, siege: [9, 15], lasts: [8, 12] } };

// ---- an emptied site (a slot), and an enemy that broke and ran ----
const SLOTS = {
  wait: [8, 14],      // days until the land may fill an emptied site
  slower: 2,          // more days for every other emptied site of the same land
  odds: { foe: 45, folk: 20 },   // in 100: another enemy of the land takes it; peaceful folk settle; else nobody comes
  calmer: 8,          // for every other emptied site of the land: this much less for an enemy, and half of it more for folk
  trouble: 80,        // in 100, while a trouble stands in the land: its people take the site
  folk: ['rest', 'healer', 'trader', 'shrine'],   // the small services peaceful folk open
  news: 8,            // days of road within which a town, a village or an inn tells who has taken a site
  ran: { wait: [3, 7], up: 1, times: 2 }   // an enemy that ran: days until it is at another site, levels stronger than that site gives, how often it comes back in a run
};

// ---- the four kinds. people: enemies of the game that stand for the trouble, by the role of the site (fight: an ordinary enemy, elite: a stronger one). ----
const KINDS = {
  war: { name: 'War', a: 'a war', icon: 't-war', hue: 'war', worst: 'siege',
    people: { fight: ['levy', 'men-at-arms', 'crossbowmen', 'deserter'], elite: ['siege-wright', 'sergeant', 'halberdiers'] }, folk: 'the host',
    rule: 'A war begins on a border between two rival realms. The hosts muster, one marches, and it lays siege to a town.\n> While the war lasts, services in the towns of both realms cost **15% more**.\n> In the lands of the march, **1 fight in 3** is against the host.\n> A besieged town is shut, and its land is **one grade harder**.\n> A town that falls is sacked, or its land passes to the other realm. Both last for the rest of the run. A city never falls.' },
  fever: { name: 'Fever', a: 'a fever', icon: 't-fever', hue: 'fever', worst: null,
    people: { fight: ['plaguecart', 'fevered', 'leper'], elite: ['greysister', 'flagellants'] }, folk: 'the fever’s people',
    rule: 'A fever begins in a town and goes along the roads to the nearest towns.\n> While the fever runs in a town, its services cost **25% more**.\n> Then the town shuts its gate.\n> In its land, **1 fight in 3** is against the fever’s people.\n> A village may be left empty for the rest of the run.' },
  harvest: { name: 'Failed harvest', a: 'a failed harvest', icon: 't-harvest', hue: 'dearth', worst: 'flight',
    people: { fight: ['thresher', 'deserter', 'poacher', 'beggars'], elite: ['bailiffs', 'taxfarmer'] }, folk: 'the hungry',
    rule: 'A harvest fails in neighbouring lands of one realm.\n> At first bread is dear: services in their towns and villages cost **20% more**.\n> Then comes hunger: the villages shut their doors, and **1 fight in 3** there is against the hungry.\n> Last the hungry take to the roads: those lands are **one grade harder**.\n> A village may be left empty for the rest of the run.' },
  fair: { name: 'Fair', a: 'a fair', icon: 't-fair', hue: 'good', worst: null,
    people: { fight: ['champion', 'cutpurses', 'knifeman'], elite: ['pitfighter', 'duellist'] }, folk: 'the people of the fair',
    rule: 'A fair is cried in a town, and opens some days later.\n> While it is open, services in that town cost **20% less**.\n> In its land, **1 fight in 3** is against the people of the fair.' }
};

// ---- what is told of each stage. {a} the realm that attacks, {b} the realm attacked, {p} the place, {l} the lands, {n} a day ----
const STAGES = {
  war: {
    muster: { name: 'Muster', line: '{a} and {b} muster for war.' },
    march: { name: 'On the march', line: 'The host of {a} marches on {p}.' },
    siege: { name: 'Under siege', line: '{p} is under siege by {a}.' },
    sack: { name: 'Sacked', line: '{p} fell to {a} and was sacked. It lies in ruins.', over: true },
    taken: { name: 'Taken', line: '{p} fell to {a}. {l} is held by {a} now.', over: true },
    relief: { name: 'Relieved', line: 'The siege of {p} is broken. {p} stands.', over: true },
    truce: { name: 'Truce', line: '{a} and {b} have made a truce.', over: true } },
  fever: {
    fever: { name: 'Sickness', line: 'Fever in {p}.' },
    cordon: { name: 'Gate shut', line: '{p} has shut its gate against the fever.' },
    passed: { name: 'Passed', line: 'The fever has passed from {p}. Its gate is open.', over: true },
    empty: { name: 'Empty', line: 'The fever has passed from {p}. Nobody is left there.', over: true } },
  harvest: {
    failed: { name: 'Bread is dear', line: 'The harvest has failed in {l}. Bread is dear.' },
    hunger: { name: 'Hunger', line: 'Hunger in {l}. The villages have shut their doors.' },
    flight: { name: 'Flight', line: 'The hungry of {l} have taken to the roads.' },
    over: { name: 'Over', line: 'The hunger in {l} is over.', over: true } },
  fair: {
    cried: { name: 'Cried', line: 'A fair is cried at {p}. It opens on day {n}.' },
    opens: { name: 'Open', line: 'The fair of {p} is open.' },
    closes: { name: 'Over', line: 'The fair of {p} is over.', over: true } }
};
const RUMOUR = { war: 'War', fever: 'Fever', harvest: 'Hunger', fair: 'A fair' };

// ---- an enemy that broke and ran, met again: what it says as the fight begins. `own`: by enemy, for those whose own voice is cheap to keep. ----
// A line stands beside the enemy's picture, as every voice line does. Rough, dry, serious.
const AGAIN = {
  name: '{name}, who ran from you',
  pool: ['You. Again.', 'I know your face. I have carried it since.', 'I ran once. I have had time to regret it.', 'So the road was not long enough after all.', 'Last time I counted the cost. This time I pay it.',
    'I have slept badly since you. That ends here.', 'You should have finished it.', 'I thought you would be dead by now. I hoped it.'],
  beast: ['*It knows your smell, and does not back away this time.*', '*It has followed you since. It is thinner now, and surer.*'],
  own: {
    footpad: ['Same road, same purse. I have learned where you keep it.'],
    deserter: ['I ran from an army. Then from you. I am done running.'],
    poacher: ['I marked your trail when I left. I have been ahead of you since.'],
    levy: ['We were sent home in shame. We were sent back.'],
    'men-at-arms': ['The captain docked our pay for you. We have come to collect.'],
    crossbowmen: ['We have had time to wind them this time.'],
    knifeman: ['I owe you one. I keep it sharp.'],
    cutpurses: ['She said you would come this way. She is never wrong about a purse.'],
    sergeant: ['I do not forget a face that saw my back.'],
    tollmen: ['The toll has gone up. You know why.'],
    reavers: ['The sea gave us back. It does that with what it cannot keep down.'],
    pitfighter: ['Nobody paid to see me run. They will pay for this.'],
    thresher: ['The field is still not cut. Neither are you.'],
    champion: ['The crowd saw me leave. I have not eaten well since.'],
    fletcher: ['I kept one shaft back for you. I have been fletching it since.'],
    plaguecart: ['The cart is fuller now. There is still room.'],
    greysister: ['I prayed for you after. It did not take.'],
    halberdiers: ['Ranks. This one we know.'],
    bailiffs: ['The writ still stands. So do we.'],
    'the-pack': ['*They have followed you for days. Fewer than before, and hungrier.*'] }
};

const api = { TUNE, BEGUN, SLOTS, KINDS, STAGES, RUMOUR, AGAIN };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TroublesData = api;
})(typeof self !== 'undefined' ? self : this);
