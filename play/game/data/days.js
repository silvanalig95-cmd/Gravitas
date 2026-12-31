// Gravitas: the week, and the day of a town. On arrival at most one happening holds in a town: one line on the town's sheet, which changes what
// the town asks that day or adds one choice (play/game/keepers.js). The catalogue for readers is design/world/living/KEEPERS.md.
//
// The week has seven days. Every town holds its market on one day of the week, and one day is holy everywhere: these two are known ahead,
// because they are the week. Every other happening is met by luck (LUCK: how often, on a day that is neither).
//   id, name, line     what it is called, and one line of flavour
//   does               what it changes, as rules text (shown under the line). None where it only adds a choice
//   prices             [{ sorts: [the trades it holds for], pct }]: what those ask today, in hundredths more or less. `hire: true`: only for taking on a follower
//   offer              the one choice it adds, written as an offer of data/sheet.js (label, text, price, need, fx, foul), with the additions of data/keepers.js
//   only               where it can happen at all: a sound of a realm (east, west, north, high, hill, church, sea), a kind of land, or village, town, city
//   more               where it is 3 times as likely
//   flat, first        no keeper’s temper counts that day; what the first thing bought in the town that day costs, in hundredths more or less (EXPANSION 3K: play/game/x3k.js)
//   w                  how likely it is beside the others (1 if not given)
(function (root) { 'use strict';
const later = (n, fx) => ({ fx: [['law', 'klater', { n, fx }]], gives: [{ k: 'law', id: 'klater', n, fx, text: `This comes after you have won ${n} more ${n === 1 ? 'fight' : 'fights'}.` }] });
const favour = n => ({ fx: [['law', 'kfavour', n]], gives: [Object.assign({ k: 'law', id: 'kfavour', n, text: `Your favour with the realm you stand in ${n > 0 ? 'rises' : 'falls'} by ${Math.abs(n)}.` }, n < 0 ? { bad: true } : null)] });
const both = (...parts) => ({ fx: parts.flatMap(p => p.fx || []), gives: parts.flatMap(p => p.gives || []) });
const fx = l => ({ fx: l });
const O = (label, text, price, more) => Object.assign({ label, text, price }, more);

const WEEK = { days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], holy: 0,
  text: 'The week has 7 days. Sunday is the holy day everywhere. Every town holds its market on one other day of the week, always the same one.' };
const LUCK = .34;

const DAYS = [
  // ---- known ahead: they are the week ----
  { id: 'market', name: 'Market day', line: 'The square is full by first light, and loud by second.', does: 'Traders ask [20]% less today. Places to rest ask [20]% more.', prices: [{ sorts: ['trader'], pct: -20 }, { sorts: ['rest'], pct: 20 }], known: true },
  { id: 'holy', name: 'The holy day', line: 'The bells go at dawn. Nobody is selling anything, officially.', does: 'Shrines ask [50]% less today. Smiths and traders ask [25]% more.', prices: [{ sorts: ['shrine'], pct: -50 }, { sorts: ['smith', 'trader'], pct: 25 }], known: true },
  // ---- met by luck: anywhere ----
  { id: 'hanging', name: 'A hanging', line: 'They hang a man at noon. The pie-seller has come early.', only: ['town', 'city'],
    offer: O('Buy a length of the rope', '**Dread** in your deck [-1!]\n**Nerve** [+1]', 6, { fx: [['mend', 'dread', 1], ['nerve', 1]] }) },
  { id: 'wedding', name: 'A wedding', line: 'Somebody’s daughter, somebody’s field. There is drink for anyone standing near.', w: 1.5,
    offer: O('Drink to them', 'Costs no **coin**\n**Health** [+6]', 0, { fx: [['heal', 6]] }) },
  { id: 'press-gang', name: 'The press-gang', line: 'A sergeant and six men are counting heads at the gate.', more: ['north', 'east', 'garrison', 'battlefield'],
    offer: O('Take their coin, and slip away after', '**Coin** [+14]\n**Dread** in your deck [+1!]\nYour **Favour** with this realm [-1]', 0, both(fx([['coin', 14], ['burden', 'dread', 1]]), favour(-1))) },
  { id: 'tax', name: 'The tax is gathered', line: 'The tallyman has a table in the square, and two men behind it.', does: 'Every service asks [15]% more today.', prices: [{ sorts: ['healer', 'rest', 'smith', 'trader', 'trainer', 'shrine'], pct: 15 }],
    offer: O('Pay what is asked of strangers', 'Your **Favour** with this realm [+1]', 12, favour(1)) },
  { id: 'preacher', name: 'A preacher', line: 'A barefoot man is shouting at the church door. The priest has shut it.',
    offer: O('Listen to the end', 'Costs no **coin**\nRemoves every **Guilt** from your deck\n**Dread** in your deck [+1!]', 0, { need: { burden: 'guilt' }, fx: [['mend', 'guilt', 'all'], ['burden', 'dread', 1]] }) },
  { id: 'trial', name: 'A trial', line: 'The reeve sits under the oak. The accused has been told how it ends.',
    offer: O('Swear to what you did not see', '**Coin** [+12]\n**Guilt** in your deck [+1!]', 0, { foul: true, fx: [['coin', 12], ['burden', 'guilt', 1]] }) },
  { id: 'fire', name: 'The morning after a fire', line: 'Half a street is ash. They are still pulling at it with hooks.', does: 'Places to rest ask [40]% more today.', prices: [{ sorts: ['rest'], pct: 40 }], only: ['town', 'city', 'village'],
    offer: O('Pull at the ash with them', 'Costs no **coin**\n**Health** [-5]\nYour **Favour** with this realm [+1]', 0, Object.assign({ need: { body: 5 } }, both(fx([['body', -5]]), favour(1)))) },
  { id: 'hiring', name: 'Hiring day', line: 'Men stand in a row with a straw in their hats.', does: 'Taking on a follower costs [30]% less today.', prices: [{ sorts: ['healer', 'rest', 'smith', 'trader', 'trainer', 'shrine'], pct: -30, hire: true }] },
  { id: 'muster', name: 'A muster', line: 'Every man with a spear is in the field behind the church, being counted badly.', does: 'Trainers ask [25]% less today. Smiths ask [25]% more.', prices: [{ sorts: ['trainer'], pct: -25 }, { sorts: ['smith'], pct: 25 }], more: ['north', 'high', 'garrison'] },
  { id: 'burying', name: 'A burying', line: 'They carry one of their own to the yard. The shops shut until it is done. It is done.',
    offer: O('Walk behind the bier', 'Costs no **coin**\n**Dread** in your deck [-1!]', 0, { need: { burden: 'dread' }, fx: [['mend', 'dread', 1]] }) },
  { id: 'marked-door', name: 'A marked door', line: 'One door in the street has a cross on it. Everyone walks on the other side.', does: 'Healers ask [30]% more today.', prices: [{ sorts: ['healer'], pct: 30 }],
    offer: O('Carry water to the marked house', 'Costs no **coin**\nYour **Favour** with this realm [+1]\n_25 in 100:_ **Wound** in your deck [+1!]', 0, both(favour(1), fx([['chance', .25, [['burden', 'wound', 1]], []]]))) },
  { id: 'new-ale', name: 'New ale', line: 'The alewives have hung out the bush. Tomorrow nobody will work.', does: 'Places to rest ask [20]% less today.', prices: [{ sorts: ['rest'], pct: -20 }],
    offer: O('Drink with them', '**Health** [+4]\n**Nerve** [+1]', 3, { fx: [['heal', 4], ['nerve', 1]] }) },
  { id: 'drove', name: 'The drove is in', line: 'Four hundred head of cattle are in the street, and their drovers are in the inn.', does: 'Places to rest ask [30]% more today. Traders ask [10]% less.', prices: [{ sorts: ['rest'], pct: 30 }, { sorts: ['trader'], pct: -10 }], more: ['old-road', 'market-town', 'heath'] },
  { id: 'players', name: 'Players in the yard', line: 'A cart in the inn yard is a stage tonight. The Devil is a tall man in a sack.', only: ['town', 'city'],
    offer: O('Stay for the play', '**Nerve** [+1]', 3, { fx: [['nerve', 1]] }) },
  { id: 'wrestling', name: 'The wrestling', line: 'Two parishes settle it once a year, by throwing each other in the mud.', only: ['village', 'town'],
    offer: O('Stand in the ring', '_With Might 3 or more:_ **Coin** [+12]\n_With less:_ **Health** [-6]', 0, { need: { body: 6 }, fx: [['test', 'might', 3, [['coin', 12]], [['body', -6]]]] }) },
  { id: 'guild-feast', name: 'The guild dines', line: 'The masters eat behind shut doors. The journeymen mind the shops, and know it.', does: 'Smiths ask [20]% less today.', prices: [{ sorts: ['smith'], pct: -20 }], only: ['city', 'town'] },
  { id: 'watch-doubled', name: 'The watch is doubled', line: 'Something was seen on the road. There are spears at the gate, and nobody will say what.',
    offer: O('Ask the captain what was seen', '[3] sites held by enemies within 6 moves are shown on the map', 4, { fx: [['reveal', { n: 3, within: 6, kind: 'fights' }]] }) },
  { id: 'quarter-day', name: 'Quarter day', line: 'Rents fall due. Half the town is in the alehouse, explaining.', only: ['town', 'city'],
    offer: Object.assign(O('Lend at the alehouse door', '**Coin** [-10]\n_After you win 2 more fights:_ **Coin** [+17]', 0, { need: { coin: 10 } }), both(fx([['coin', -10]]), later(2, [['coin', 17]]))) },
  { id: 'well', name: 'The well is fouled', line: 'A dog was found in the well. Until it is cleaned they drink ale, and call it a hardship.', only: ['village', 'town'],
    offer: O('Go down the rope and clear it', 'Costs no **coin**\n**Health** [-6]\n**Coin** [+12]', 0, { need: { body: 6 }, fx: [['body', -6], ['coin', 12]] }) },
  { id: 'stocks', name: 'A man in the stocks', line: 'A baker, for short weight. There is a basket of what the town thinks of him.',
    offer: O('Buy his bread, since nobody will', '**Health** [+8]', 2, { fx: [['heal', 8]] }) },
  { id: 'cockfight', name: 'A cockfight', line: 'Behind the tannery. The reeve’s bird is the red one, and it is doing well.',
    offer: O('Put coin on the other bird', '_40 in 100:_ **Coin** [+18]\n_60 in 100:_ nothing', 6, { fx: [['chance', .4, [['coin', 18]], [['say', 'The red bird wins again.']]]] }) },
  { id: 'dead-guest', name: 'A stranger died at the inn', line: 'He came in last night, paid for two, and did not get up. His pack is still upstairs.',
    offer: O('Buy his pack unopened', 'You may take 1 of 2 pieces of gear', 12, { fx: [['gears', { n: 2, tier: [0, 2] }]] }) },
  { id: 'relic-shown', name: 'A relic is shown', line: 'They have the saint’s finger out on a cloth. It is the fourth finger this year.', more: ['church', 'pilgrim-road'], only: ['church', 'pilgrim-road', 'catacomb', 'east', 'hill', 'town', 'city'],
    offer: O('Kiss the glass', '**Nerve** [+1]\n**Dread** in your deck [-1!]', 5, { fx: [['nerve', 1], ['mend', 'dread', 1]] }) },
  // ---- THE HAND (added block): days that follow a trouble. 't-war', 't-fever', 't-hunger', 't-fair': the state of the land (play/game/deeds.js, landState). Their weight is high: a town in trouble has days of its own trouble more often than any other ----
  { id: 'wounded', name: 'The carts come back', line: 'Eleven carts of wounded, and straw for six. The smith is sharpening something for the surgeon.', does: 'Healers ask [30]% more today.', prices: [{ sorts: ['healer'], pct: 30 }], only: ['t-war'], w: 16,
    offer: O('Hold them down for him', 'Costs no **coin**\n**Nerve** [-1]\nYour **Favour** with this realm [+1]', 0, Object.assign({ need: { nerve: 1 } }, both(fx([['nerve', -1]]), favour(1)))) },
  { id: 'dead-mens-kit', name: 'Dead men’s kit', line: 'It is laid out on the green in rows, by size. Some of it has been washed.', does: 'Smiths and traders ask [30]% less today.', prices: [{ sorts: ['smith', 'trader'], pct: -30 }], only: ['t-war'], w: 16 },
  { id: 'sacks-in', name: 'They bring everything in', line: 'Carts, pigs, bedding, a stove. The gate has not been wide enough since dawn.', does: 'Places to rest ask [40]% more today.', prices: [{ sorts: ['rest'], pct: 40 }], only: ['t-war'], w: 10,
    offer: O('Put your shoulder to the carts', 'Costs no **coin**\n**Health** [-4]\n**Coin** [+10]', 0, { need: { body: 4 }, fx: [['body', -4], ['coin', 10]] }) },
  { id: 'fever-bell', name: 'The bell does not stop', line: 'It rang nine times before noon. They have asked the sexton to leave off, and he says he only does what he is told.', does: 'Healers ask [25]% more today. Shrines ask [30]% less.', prices: [{ sorts: ['healer'], pct: 25 }, { sorts: ['shrine'], pct: -30 }], only: ['t-fever'], w: 16,
    offer: O('Dig with the sexton', '**Coin** [+14]\n_25 in 100:_ **The Pox** in your deck [+1!]', 0, { fx: [['coin', 14], ['chance', .25, [['burden', 'pox', 1]], []]] }) },
  { id: 'bedding-burns', name: 'They burn the bedding', line: 'A fire in every yard. The smoke is thick, and it is meant to be.', does: 'Places to rest ask [50]% less today.', prices: [{ sorts: ['rest'], pct: -50 }], only: ['t-fever'], w: 16,
    offer: O('Sleep in a bed nobody asked about', '**Health** [+14]\n_33 in 100:_ **The Pox** in your deck [+1!]', 0, { fx: [['heal', 14], ['chance', .33, [['burden', 'pox', 1]], []]] }) },
  { id: 'cart-stopped', name: 'A grain cart was stopped', line: 'The wheel is off, the driver is up a tree, and forty people are being very quiet.', only: ['t-hunger'], w: 16,
    offer: O('Take a sack while they fight over it', 'A load of **Grain**\n**Guilt** in your deck [+1!]', 0, { foul: true, fx: [['law', 'hload', 'grain'], ['burden', 'guilt', 1]], gives: [{ k: 'card', id: 'load_grain', up: false, text: 'You get a load of grain. If you can carry no more, it is sold on the spot.' }, { k: 'burden', id: 'guilt', n: 1, bad: true, text: '1 Guilt card is added to your deck.' }] }) },
  { id: 'bark-bread', name: 'Bark in the bread', line: 'The baker says it is rye. The baker is thinner than he was.', does: 'Places to rest ask [40]% more today.', prices: [{ sorts: ['rest'], pct: 40 }], only: ['t-hunger'], w: 16,
    offer: O('Eat it with them', 'Costs no **coin**\n**Health** [-3]\n**Dread** in your deck [-1!]', 0, { need: { burden: 'dread', body: 3 }, fx: [['body', -3], ['mend', 'dread', 1]] }) },
  { id: 'bear-loose', name: 'The bear is loose', line: 'It is in the cloth hall. The cloth merchants are on the roof of it.', does: 'Traders ask [25]% less today.', prices: [{ sorts: ['trader'], pct: -25 }], only: ['t-fair'], w: 16,
    offer: O('Take the end of the chain', '_With Might 3 or more:_ **Coin** [+14]\n_With less:_ **Health** [-7]', 0, { need: { body: 7 }, fx: [['test', 'might', 3, [['coin', 14]], [['body', -7]]]] }) },
  { id: 'hiring-row', name: 'The hiring row', line: 'Men stand along the ropes with their trade pinned to their hats. One hat says only: Yes.', does: 'Taking on a follower costs [40]% less today.', prices: [{ sorts: ['healer', 'rest', 'smith', 'trader', 'trainer', 'shrine'], pct: -40, hire: true }], only: ['t-fair'], w: 16 },
  // ---- end of THE HAND ----
  // ---- met by luck: by realm ----
  { id: 'witchfinder', name: 'The witchfinder is in town', line: 'Oslac’s man has a room at the inn, and a list.', does: 'Healers ask [30]% more today.', prices: [{ sorts: ['healer'], pct: 30 }], only: ['church'], w: 2,
    offer: O('Give him a name', '**Coin** [+15]\n**Guilt** in your deck [+1!]', 0, { foul: true, fx: [['coin', 15], ['burden', 'guilt', 1]] }) },
  { id: 'singing', name: 'They are singing it', line: 'The heresy is sung in the square to an old tune, and the watch is humming.', only: ['church'], w: 2,
    offer: Object.assign(O('Sing with them', 'Costs no **coin**\nRemoves every **Dread** from your deck\n**Nerve** [+1]\nYour **Favour** with this realm [-1]', 0), both(fx([['mend', 'dread', 'all'], ['nerve', 1]]), favour(-1))) },
  { id: 'no-bell', name: 'No bell', line: 'The church is nailed shut by the Bishop’s order. They bury their own, at night.', does: 'Shrines ask [50]% more today.', prices: [{ sorts: ['shrine'], pct: 50 }], only: ['hill'], w: 2,
    offer: Object.assign(O('Dig with them after dark', 'Costs no **coin**\n**Dread** in your deck [+1!]\nYour **Favour** with this realm [+1]', 0), both(fx([['burden', 'dread', 1]]), favour(1))) },
  { id: 'pay-day', name: 'Pay day at the mine', line: 'The shift came up with silver in its pockets, and nowhere far to carry it.', does: 'Traders and places to rest ask [20]% more today.', prices: [{ sorts: ['trader', 'rest'], pct: 20 }], only: ['hill', 'mine'], w: 2,
    offer: O('Dice with the shift', '_50 in 100:_ **Coin** [+10]\n_50 in 100:_ **Coin** [-8]', 0, { need: { coin: 8 }, fx: [['chance', .5, [['coin', 10]], [['coin', -8]]]] }) },
  { id: 'levy', name: 'The levy is called', line: 'One man from every hearth, for the wall. The lot is drawn at noon.', only: ['north'], w: 2,
    offer: O('Draw the lot for a widow’s son', '_50 in 100:_ **Coin** [+20]\n_50 in 100:_ **Dread** in your deck [+1!], and **Health** [-6]', 0, { need: { body: 6 }, fx: [['chance', .5, [['coin', 20]], [['burden', 'dread', 1], ['body', -6]]]] }) },
  { id: 'unpaid', name: 'The garrison is not paid', line: 'The third month without pay. The men are selling what the king gave them.', does: 'Smiths and traders ask [25]% less today.', prices: [{ sorts: ['smith', 'trader'], pct: -25 }], only: ['north', 'high', 'garrison', 'battlefield'], w: 2 },
  { id: 'sails', name: 'Sails off the bar', line: 'Three sails stood off the bar at dawn. The carts are already loaded.', does: 'Traders ask [30]% less today. Places to rest ask [20]% less.', prices: [{ sorts: ['trader'], pct: -30 }, { sorts: ['rest'], pct: -20 }], only: ['sea', 'ferry'], w: 2 },
  { id: 'ransom-day', name: 'A ransom day', line: 'Ketil’s men have brought six back in a boat. Five families have the silver.', only: ['sea'], w: 2,
    offer: Object.assign(O('Pay for the sixth', '**Guilt** in your deck [-1!]\nYour **Favour** with this realm [+1]', 15), both(fx([['mend', 'guilt', 1]]), favour(1))) },
  { id: 'debts-called', name: 'Debts are called', line: 'The League’s clerks have a table at the gate, and a ledger with room in it.', only: ['west'], w: 2,
    offer: O('Settle one at the table', '**Debt** in your deck [-1!]', 5, { need: { burden: 'debt' }, fx: [['mend', 'debt', 1]] }) },
  { id: 'kings-men', name: 'The king’s men ride through', line: 'Forty horse, and a clerk who writes down who cheered.', only: ['east'], w: 2,
    offer: Object.assign(O('Cheer where the clerk can see', 'Costs no **coin**\n**Nerve** [-1]\nYour **Favour** with this realm [+1]', 0, { need: { nerve: 1 } }), both(fx([['nerve', -1]]), favour(1))) },
  { id: 'salt', name: 'Salt on every step', line: 'Something came down the street last night and tried the latches.', does: 'Places to rest ask [30]% more today.', prices: [{ sorts: ['rest'], pct: 30 }], only: ['high', 'catacomb', 'fallen-hall'], w: 1.5,
    offer: O('Buy salt for your own step', '**Dread** is not added to your deck until you have left the next land you enter', 4, { fx: [['carry', 'noDread', true]] }) },
  { id: 'pilgrims', name: 'The pilgrims are in', line: 'Two hundred came in off the road at dusk. Every bed is let twice.', does: 'Places to rest ask [40]% more today. Shrines ask [25]% more.', prices: [{ sorts: ['rest'], pct: 40 }, { sorts: ['shrine'], pct: 25 }], only: ['pilgrim-road', 'church', 'catacomb'], w: 2,
    offer: O('Sell your place in a bed', 'Costs no **coin**\n**Health** [-4]\n**Coin** [+9]', 0, { need: { body: 4 }, fx: [['body', -4], ['coin', 9]] }) },
  { id: 'ice-fair', name: 'The ice holds', line: 'They have set stalls out on the river. Somebody goes through it every year.', does: 'Traders ask [15]% less today.', prices: [{ sorts: ['trader'], pct: -15 }], only: ['ice-road', 'north'], w: 2,
    offer: O('Walk out to the far stalls', '_75 in 100:_ you may take 1 of 2 pieces of gear\n_25 in 100:_ **Health** [-8]', 8, { need: { body: 8 }, fx: [['chance', .75, [['gears', { n: 2, tier: [1, 2] }]], [['body', -8]]]] }) },
  { id: 'boat-over', name: 'The boat is over', line: 'The ferry came in full. For one day everything here has a price in two coinages.', does: 'Traders ask [15]% less today.', prices: [{ sorts: ['trader'], pct: -15 }], only: ['ferry'], w: 2 },
  { id: 'rent-riot', name: 'The tax farmer’s house burns', line: 'Flaven’s man left by the back wall. The front of his house is in the street.', only: ['east', 'market-town'], w: 1.5,
    offer: Object.assign(O('Take what lies in the street', '**Coin** [+16]\nYour **Favour** with this realm [-1]', 0), both(fx([['coin', 16]]), favour(-1))) },
  { id: 'beating-bounds', name: 'Beating the bounds', line: 'The parish walks its edge and beats a boy at every stone, so that he remembers.', only: ['village'],
    offer: O('Walk the bounds with them', '[3] unknown sites within 4 moves are shown on the map', 2, { fx: [['reveal', { n: 3, within: 4 }]] }) },
  { id: 'horse-fair', name: 'A horse fair', line: 'Every beast is sound in wind and limb. The sellers say so with one hand on a limb.', only: ['town', 'city', 'old-road', 'heath'], more: ['old-road', 'heath'],
    offer: O('Buy the bay with the kind eye', '_70 in 100:_ The Destrier joins you as a **follower**\n_30 in 100:_ The Pack Mule joins you as a **follower**', 20, { need: { room: true }, fx: [['chance', .7, [['follower', 'destrier']], [['follower', 'pack-mule']]]] }) },
];

// ---- EXPANSION 3K (added line): 10 more, from data/x3k.js ----
{ const X3 = typeof module !== 'undefined' && module.exports ? require('./x3k.js') : root.X3KData; if (X3) DAYS.push(...X3.DAYS); }
// ==== EXPANSION 4D (added line): more, from data/x4d.js. Runs begun before them never meet them (`since`) ====
{ const X4 = typeof module !== 'undefined' && module.exports ? require('./x4d.js') : root.X4DData; if (X4) DAYS.push(...X4.DAYS); }
// ==== WOLFSKIN B (added line): more, from data/wolfskin-b.js. Runs begun before them never meet them (`since`) ====
{ const W = typeof module !== 'undefined' && module.exports ? require('./wolfskin-b.js') : root.WolfskinB; if (W) DAYS.push(...W.DAYS); }
const api = { WEEK, LUCK, DAYS };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DayData = api;
})(typeof self !== 'undefined' ? self : this);
