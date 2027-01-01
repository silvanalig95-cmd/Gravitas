// Gravitas, EXPANSION 6b: the words and numbers of x6b.js (the Ordeals) and x6b-land.js (leads, the states of a land, work). The stories themselves stand in data/stories/, the states of a land in data/troubles.js, the leads in data/leads.js, the work in data/work.js.
(function (root) { 'use strict';
const X = {
  TUNE: {
    first: .5,          // how often the first Ordeal comes in the first stretch of a run. Else it comes in the second
    opening: .8,        // how often that one is a story of this character, where there is one. Else it is one that can come to anybody
    again: [2, 2],      // after the end of one, the next begins two stretches later (from, to)
    far: .7,            // a place that lies ten days away on the map is met so many tenths of ten steps later
    near: 2,            // so many steps lie at least between you and the next place of a story
    beats: 2,           // at most so many things happen on the road in one stretch, in the place of an event, a door, a job, or a keeper
    always: 1, may: .9, // how often that is so, for what always belongs to a story, and for the rest
    long: 4,            // a fight that lasts longer than this many rounds is a long one
    laterTwo: .35,      // how often somebody from an ended story comes not in the next stretch, but in the one after it
  },
  // ======== WHAT AN EFFECT OF THE MAP IS HERE: the one table, for leads, for what can be done in a land with a trouble, and for the work of followers alike. ========
  HERE: {
    day: g => 2 + 2 * g,                       // a day spent somewhere: the lord of this stretch starts the last fight with so much more Guard (g: the grade of the stretch)
    favour: { pct: 30, most: 50 },             // (the same numbers as in x6a.js: RULES) a point of Favour: at the next market or keeper everything costs so much less, or more
    name: { fights: 2, fear: 4, guard: 6 },    // (as in x6a.js) a point of Renown: in so many of your next fights the enemy starts with so much Fear. A point lost: with so much Guard. Two points last twice as long
    boon: 4,                                   // what lasts for some fights lasts for so many here at most
    coin: .5, max: .5, heal: .5,               // coin and maximum Health are worth twice as much as on the map, and "all your Health" is this part of it
    fewer: 1,                                  // of several cards to upgrade or to remove, so many fewer
    first: 1,                                  // what lies off the road costs a day to get there
  },
  // What a trait does here whose words speak of the map. `text`: in place of its own. kit: what the rules of ../x6b-land.js read
  TRAITS: {
    'old-paths': { text: 'You see the hidden steps of each stretch', sees: true },
    'grey-mare': { text: 'In the first fight of each stretch the enemy plays no card in round 1', first: { idle: 1 } },
    rearguard: { text: 'You can lead [1] more follower' },
    'never-got-down': { text: 'Your maximum Nerve is [1] higher\nEach night in camp heals [2] less Health' },
    'ran-wild': { text: 'Each night in camp heals [3] more Health\nEvery price at a service [+15!]%' },
  },

  // ======== THE LEADS (data/leads.js) ========
  LEADS: { first: 1, hear: .25, dying: .2, apart: 2, near: 2 },   // from which stretch on; how often somebody tells you, and a dying enemy; stretches between the end of one and the next; steps to its next part

  // ======== THE STATES OF A LAND (data/troubles.js, data/deeds.js) ========
  // trouble: the kind there. rule: one line each, g is the grade. Its people take the place of up to `people` ordinary fights, and of the stronger enemy. Prices are those of the map (TUNE.dear).
  STATES: {
    'o6-war': { trouble: 'war', w: 1.2, from: 2, people: 2, arms: 2, host: g => 3 + 2 * g, rule: g => `Each enemy you slay before the lord leaves you arms: in this stretch each of your attacks deals **1** more damage (up to **2**).\nEach enemy you let go runs back to the host: the lord starts with **${3 + 2 * g}** more Guard.\nEverything that is sold costs **15%** more.` },
    'o6-fever': { trouble: 'fever', w: 1.2, from: 2, people: 2, part: .2, round: 4, each: 2, most: 12, rule: () => `Everybody here is sick. Each enemy starts with **20%** less Health.\nAfter a fight you lose **2** Health for each round it lasted beyond the **4**th (up to **12**).\nEverything that is sold costs **25%** more.` },
    'o6-hunger': { trouble: 'harvest', name: 'Hunger', w: 1.2, from: 2, people: 2, breaks: .35, rest: .5, rule: () => `Nobody here has strength left. Before the lord, an enemy who can break does so at **35%** Health or earlier.\nAn enemy that breaks pays no coin.\nA rest in camp heals half as much. Everything that is sold costs **20%** more.` },
    'o6-fair': { trouble: 'fair', name: 'The Fair', w: 1.2, from: 2, people: 1, purse: .5, rule: () => `Each fight before the lord can be raised.\nThe market of the fair stands on your way, and everything there costs **20%** less.\nWhen you camp, cutpurses take half of your coin.` },
  },
  // A lord who is dead (data/deaths.js: on the map somebody lesser holds the seat then). up: how many levels the one who takes it gains. It is a state too, and has no deeds of its own
  SEAT: { id: 'o6-seat', name: 'The Empty Seat', sign: 'd-crown', w: .8, from: 2, up: 2, rule: g => 'The lord here is dead. An heir waits at the end.\nIf a man or a woman breaks before the camp, the last of them is the lord instead: **2** levels higher, and never breaks again.' },
  // what stands over the two deeds
  SAYS: { 'o6-war': 'Two hosts have marched through here, and each of them asks whose man you are.', 'o6-fever': 'The carts go out at night. By day nobody opens a door.', 'o6-hunger': 'The barns are locked, and everybody knows who has the key.', 'o6-fair': 'A rope, a drum, and half the country standing around it.', siege: 'They have counted the days by the bread. There is not much left to count.' },
  // What can be done there (data/deeds.js). Names, lines, enemies, prices, and what has to be known or able stand there, and what Favour, Renown, and a foul deed are here stands in HERE. Two of them are offered at one step of the stretch, in the place of an event.
  //   in: the state. ends: the trouble leaves the land, and its rules end with it. gain: what it gives beside what deeds.js says (on the map the same stands in ../deeds.js). pay: coin for a win, or for the deed.
  //   load: a load of the map, which is paid for in coin; with: the follower who knows how to do without. soft: what the gate is for, where it does not shut the deed: 'price' (no cost), 'foe' (no fight, and a day is lost), 'idle' (the enemy plays no card in round 1).
  //   hold: win, or stand so many rounds. banner: for the rest of the stretch each win pays so much more, and no enemy breaks. terms: of its fight. renown: in place of its own
  DEEDS: {
    coin: { in: 'o6-war', banner: 6 }, council: { in: 'o6-war', ends: true },
    word: { in: 'siege', soft: 'foe', gain: [['cards', { n: 3, title: 'What they gave you for it' }]] }, hold: { in: 'siege', soft: 'idle', hold: 6, terms: { roundGuard: 3 }, gain: [['gears', { n: 3, tier: [1, 3], title: 'What was left at the gate' }]] },
    open: { in: 'siege', soft: 'price', pay: 50, gain: [['gears', { n: 3, tier: [1, 3], title: 'Out of the sack of the town' }], ['burden', 'guilt', 1]] }, host: { in: 'siege', gain: [['gears', { n: 3, tier: [1, 3], title: 'In the largest tent' }]] },
    physic: { in: 'o6-fever', load: 'physic', with: 'herb-wife', ends: true, gain: [['cards', { n: 3, title: 'What they gave you for it' }]] }, cart: { in: 'o6-fever', gain: [['cards', { n: 3, title: 'On the cart' }]] }, pale: { in: 'o6-fever', ends: true, gain: [['gears', { n: 3, tier: [1, 3], title: 'In his saddlebags' }]] },
    share: { in: 'o6-hunger', load: 'grain', ends: true }, barn: { in: 'o6-hunger', ends: true, gain: [['follower', 'hungry-child']] }, guard: { in: 'o6-hunger', pay: 25 }, famine: { in: 'o6-hunger', ends: true, gain: [['gears', { n: 3, tier: [1, 3], title: 'Under its stool' }]] },
    lists: { in: 'o6-fair', pay: 15, gain: [['gears', { n: 3, tier: [1, 3], title: 'What was wagered' }]] }, purse: { in: 'o6-fair', ends: true, pay: 28 }, criers: { in: 'o6-fair', renown: 2 },
  },
  // how often deeds stand on the road of a siege; what a load costs, in parts of its price on the map; what part of its coin a deed pays (both grow with the run, as all prices do)
  DEED: { siege: .7, load: 1.2, pay: .8 },
  // how each state ends
  OVER: { 'o6-war': 'The war moves on', 'o6-fever': 'The fever leaves this land', 'o6-hunger': 'The hunger is over', 'o6-fair': 'The fair is over' },

  // ======== WORK (data/work.js) ========
  // The camp offers Rest and two other things. If you have followers, one of them does one of the two (`two`: how often both). You rest for half then.
  // camp: what a night of it gives, by CAMP. poor and good: how well. away: what a follower does who leaves you for the fight with the lord and is back after it, by KINDS
  WORK: { two: .35, half: .5,
    camp: { forage: { n: [3, 5], fights: 3 }, whet: { n: [1, 2] }, strap: { n: [8, 12] }, brew: { n: [5, 8] }, stalk: { n: [5, 8] }, snare: { n: [2, 3] }, train: { n: [2, 3] }, song: {}, look: {}, mend: { n: [1, 2] }, pray: { n: [1, 2] } },
    away: { scout: { n: [1, 2] }, ahead: { pct: [20, 35], heal: [15, 25] }, in: { hex: [0, 6] }, carry: { coin: g => 8 + 6 * g, n: [1, 1.5] }, delay: {}, word: {} } },

  // ======== WHAT STAYS ON THE MAP, and why. play/game/full-set-6b.js reads this list: whatever is neither here nor can come up is found there ========
  OUT: {
    troubles: {},
    deeds: { turn: 'It changes sides in a war of two realms, and there are no realms here.', back: 'It gives back the Banner of a realm; here the Banner ends with the stretch.', pass: 'It opens the shut gate of a town, and there are no towns to go into.', writ: 'Two wins for a realm by a certain day are what a job is here.', joins: 'It asks how well known you are in a land. Followers join at events here.', challenge: 'The rival of the run is the one who comes to find out whether it is true.', shun: 'It asks how ill known you are in a land.' },
    camp: { watch: 'Nobody attacks a camp here. It is offered as long as an Ordeal asks for a watch.' },
    kinds: { keep: 'No rule of the map offers it yet either.' },
    gear: {}, traits: {},
  },

  // the names of the places of a story
  NAMES: {
    town: ['Alderbury', 'Brockham', 'Carrowgate', 'Dunwick', 'Elderstow', 'Galemarket', 'Harrowton', 'Hildworth', 'Kettlewick', 'Larkstead', 'Orranbury', 'Ravenstow', 'Stagcross', 'Tallowham', 'Thornbury', 'Weirmarket', 'Wendgate', 'Witherham', 'Yarrowstow', 'Gallowcross'],
    village: ['Ashthorpe', 'Bramcote', 'Crowcombe', 'Dunby', 'Fernden', 'Foxcote', 'Hazelby', 'Lychden', 'Mournby', 'Nethercote', 'Otterthorpe', 'Reedham', 'Rookcroft', 'Sallowby', 'Thistlecote', 'Widowsden'],
    shrine: ['Ashlaw', 'Barrow Holt', 'Candlemere', 'Cold Ings', 'Gallholt', 'Hollow Down', 'Lychfield', 'Marrow Fell', 'Mosswater', 'Saintsholm', 'Sorrowmoor', 'Stillwood', 'Thorn Hey', 'Yewdale'],
    crossing: ['Blackwade', 'Brack Ferry', 'Eelbridge', 'Greywater Ford', 'Hartbridge', 'Longstaithe', 'Marrow Crossing', 'Rustwade', 'Stag Ford', 'Widow’s Ferry'],
  },
};
X.NAMES.city = X.NAMES.town; X.NAMES.smith = X.NAMES.healer = X.NAMES.village;

// A story as the Gauntlet tells it: anything that has `g` is taken with what stands in `g` laid over it, and `g: false` leaves it out (data/stories/README.md, "The Gauntlet")
function formOf(x) { if (typeof x === 'string') return x.replace(/\{(\w+)\.days\} away/g, '{$1.days}'); if (Array.isArray(x)) return x.map(formOf).filter(v => v !== undefined); if (!x || typeof x !== 'object') return x; if (x.g === false) return undefined;
  const o = {}; for (const k in x) if (k !== 'g') { const v = formOf(x[k]); if (v !== undefined) o[k] = v; } if (x.g) Object.assign(o, formOf(x.g)); return o; }
X.form = formOf;
if (typeof module !== 'undefined' && module.exports) module.exports = X; else root.X6B = X;
})(typeof self !== 'undefined' ? self : this);
