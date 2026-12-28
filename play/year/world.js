// Gravitas — the week, second draft. The week is the turn: you plan a deed, do your small business at once, and end the week.
// Three kinds of action. A deed takes the week and is settled when the week ends. A commitment takes several weeks and pays at the end.
// A free act takes no time, is done at once, and is limited by its own nature (stock, once a week, once ever).
// Nothing ends the game but death: the year has 52 weeks and four seasons, its calendar comes round again, and each year is harder.
// Pure rules. The whole state is plain data and can be saved at any point.
(function (root) {
'use strict';
const Fight = typeof module !== 'undefined' && module.exports ? require('./fight.js') : root.Fight;
const { rand, pick, CARDS, FOES, half } = Fight;

const YEAR = 52, SEASON = 13, HORIZON = 13, IDLE = 5, STRAIN = 4, PUSH = 2, UPKEEP = 4, START_DEBT = 36, SALVE = 6;
const SEASONS = ['Autumn', 'Winter', 'Spring', 'Summer'];
const ATTRS = { might: 'Might', finesse: 'Finesse', wits: 'Wits', will: 'Will', presence: 'Presence' };
const SLOTS = { hand: 'Hand', body: 'Body', feet: 'Feet', charm: 'Charm' };
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const fn = (v, ...a) => typeof v === 'function' ? v(...a) : v;
const d6 = S => 1 + Math.floor(rand(S) * 6);

const HEROES = {
  sworn: { name: 'The Sworn', line: 'The oath outlived the lord.', way: 'Strong and stubborn. Slow with words, slower in another man’s purse.',
    trait: 'Oathbound: the garrison pays him more, and the castellan hears him sooner.', body: 26, coin: 10, attr: { might: 3, finesse: 1, wits: 1, will: 3, presence: 2 },
    deck: ['strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'brace', 'riposte', 'hew', 'oath'] },
  sellsword: { name: 'The Sellsword', line: 'Loyal while the purse is heavy.', way: 'Quick hands, quick feet, and a fair head for a bargain.',
    trait: 'For hire: wagons pay him more, and the prize ring waives his stake.', body: 22, coin: 16, attr: { might: 2, finesse: 3, wits: 2, will: 2, presence: 2 },
    deck: ['strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'feint', 'lunge', 'twin', 'grudge'] },
  crone: { name: 'The Crone', line: 'Knows what the midwife buried.', way: 'Frail and sharp. She should not fight, and sometimes will have to.',
    trait: 'The Sight: she starts with two rumors, and she knows a fever when she sees one.', body: 20, coin: 8, attr: { might: 0, finesse: 1, wits: 4, will: 3, presence: 2 },
    deck: ['strike', 'strike', 'guard', 'guard', 'guard', 'hex', 'hex', 'eye', 'drain', 'bones'] },
};

// gear: four slots for now, one item in each. kit is what the item adds; fight.js reads atk, grd, ward and first.
const ITEMS = {
  notched:  { name: 'Notched Sword', slot: 'hand', tier: 0, price: 10, kit: { atk: 1 }, text: 'Your attack cards deal 1 more.' },
  falchion: { name: 'Reaver’s Falchion', slot: 'hand', tier: 1, price: 22, kit: { atk: 2 }, text: 'Your attack cards deal 2 more.' },
  blade:    { name: 'The Castellan’s Blade', slot: 'hand', tier: 2, price: 40, kit: { atk: 3, grd: 1 }, text: 'Your attack cards deal 3 more, and your guard cards block 1 more.' },
  leather:  { name: 'Boiled Leather', slot: 'body', tier: 0, price: 10, kit: { ward: 2 }, text: 'You begin every round of a fight with 2 Guard.' },
  mail:     { name: 'Mail Shirt', slot: 'body', tier: 1, price: 24, kit: { ward: 4 }, text: 'You begin every round of a fight with 4 Guard.' },
  boots:    { name: 'Good Boots', slot: 'feet', tier: 0, price: 8, kit: { snow: 1 }, text: 'Snow on a long road costs you no Body.' },
  courier:  { name: 'Courier’s Boots', slot: 'feet', tier: 1, price: 20, kit: { snow: 1, swift: 1 }, text: 'A long road counts as a short one, except over the hill pass. Snow costs you no Body.' },
  hare:     { name: 'Hare’s Foot', slot: 'charm', tier: 0, price: 7, kit: { nerve: 1 }, text: 'Your Nerve holds 1 more.' },
  knuckle:  { name: 'Saint’s Knuckle', slot: 'charm', tier: 1, price: 16, kit: { luck: 1 }, text: '+1 to every check.' },
  crown:    { name: 'The Pale Crown', slot: 'charm', tier: 2, price: 50, kit: { first: 1, luck: 1 }, text: '1 more Effort in the first round of every fight, and +1 to every check.' },
};

const PLACES = {
  harrow:    { name: 'Harrow', kind: 'Hamlet', line: 'Forty souls, one well, no secrets.', x: 112, y: 322, roof: 1 },
  saltmere:  { name: 'Saltmere', kind: 'Market town', line: 'Salt, fish, and paper. The paper is the dangerous part.', x: 296, y: 246, roof: 1 },
  thornford: { name: 'Thornford', kind: 'Crossing', line: 'A ford, an inn, and a toll nobody remembers agreeing to.', x: 468, y: 330, roof: 1 },
  greywatch: { name: 'Greywatch', kind: 'Keep', line: 'Someone still pays the garrison.', x: 492, y: 116, roof: 1 },
  orran:     { name: 'St. Orran’s', kind: 'Abbey', line: 'The roof went first, then the faith.', x: 96, y: 124, roof: 1 },
  cairn:     { name: 'Cairn Hollow', kind: 'Barrow', line: 'Full, and taking more.', x: 292, y: 62, roof: 0 },
};
// a short road is done at once, one a week. a long road is the week's deed. the ford floods in the thaw, the pass shuts in winter.
const ROADS = [['harrow', 'saltmere', 'short'], ['harrow', 'orran', 'long'], ['saltmere', 'thornford', 'short', 'ford'], ['saltmere', 'greywatch', 'long'], ['thornford', 'greywatch', 'long', 'ford'], ['orran', 'cairn', 'short'], ['cairn', 'greywatch', 'long', 'pass']];
const LINE = ['thornford', 'saltmere', 'harrow', 'orran', 'cairn'];   // the reavers sweep this line; the keep bars the rest
const COMPS = { hound: { name: 'The Hound', keep: 1 }, hired: { name: 'Hired Blade', keep: 2 }, foundling: { name: 'The Foundling', keep: 1 } };

// ---- time
const woy = S => (S.week - 1) % YEAR + 1, year = S => Math.floor((S.week - 1) / YEAR) + 1, season = S => Math.floor((woy(S) - 1) / SEASON);
// the calendar of every year, by week of the year. open: everybody knows it. rumor: you must have heard of it first.
const DATES = [
  { id: 'harvest', from: 1, to: 7, place: 'harrow', short: 'Harvest', label: 'The harvest', text: 'Harrow hires every hand until the barley is in.', open: 1 },
  { id: 'muster', from: 5, to: 5, place: 'greywatch', short: 'Muster', label: 'The muster', text: 'Ride with the garrison against a weaker band.', rumor: 'muster' },
  { id: 'moon', from: 6, to: 6, place: 'cairn', short: 'Dark moon', label: 'The dark moon', text: 'The deep chamber at Cairn Hollow stands open.', rumor: 'moon' },
  { id: 'fair', from: 8, to: 9, place: 'saltmere', short: 'Fair', label: 'The Salt Fair', text: 'Better goods, cheaper goods, a prize ring, and a fencing-master.', open: 1 },
  { id: 'master', from: 10, to: 10, place: 'greywatch', short: 'Last drill', label: 'The master-at-arms rides out', text: 'The last week to begin training under him until spring.', rumor: 'master' },
  { id: 'feast', from: 12, to: 12, place: 'orran', short: 'Feast', label: 'St. Orran’s feast', text: 'The relic mends every Wound, and the pilgrims’ stalls are out.', rumor: 'feast' },
  { id: 'snow', from: 14, to: 24, place: null, short: 'Snow', label: 'The snow', text: 'A long road costs 2 Body, the hill pass is shut, and bread costs more.', open: 1, bad: 1, start: 'The first snow.' },
  { id: 'gate', from: 17, to: 23, place: 'orran', short: 'Gate shut', label: 'The abbey shuts its gate', text: 'Nothing to be had at St. Orran’s until it opens.', rumor: 'gate', bad: 1 },
  { id: 'moon', from: 19, to: 19, place: 'cairn', short: 'Dark moon', label: 'The dark moon', text: 'The deep chamber at Cairn Hollow stands open.', rumor: 'moon' },
  { id: 'thaw', from: 27, to: 28, place: 'thornford', short: 'Flood', label: 'The thaw', text: 'The ford at Thornford is under water. No road crosses it.', open: 1, bad: 1, start: 'The thaw. The river is over its banks.' },
  { id: 'sowing', from: 29, to: 34, place: 'harrow', short: 'Sowing', label: 'The sowing', text: 'Harrow hires hands again.', open: 1 },
  { id: 'muster', from: 31, to: 31, place: 'greywatch', short: 'Muster', label: 'The muster', text: 'Ride with the garrison against a weaker band.', rumor: 'muster' },
  { id: 'moon', from: 32, to: 32, place: 'cairn', short: 'Dark moon', label: 'The dark moon', text: 'The deep chamber at Cairn Hollow stands open.', rumor: 'moon' },
  { id: 'assize', from: 33, to: 33, place: 'saltmere', short: 'Assize', label: 'The assize', text: 'The Headsman is in town. The condemned may name a champion.', rumor: 'assize' },
  { id: 'fair', from: 44, to: 45, place: 'saltmere', short: 'Fair', label: 'The Midsummer Fair', text: 'Better goods, cheaper goods, a prize ring, and a fencing-master.', open: 1 },
  { id: 'moon', from: 45, to: 45, place: 'cairn', short: 'Dark moon', label: 'The dark moon', text: 'The deep chamber at Cairn Hollow stands open.', rumor: 'moon' },
];
const on = (S, id, w) => { w = w || woy(S); return DATES.some(d => d.id === id && w >= d.from && w <= d.to); };
const master = S => { const w = woy(S); return (w >= 1 && w <= 10) || (w >= 27 && w <= 36); };
const passShut = S => woy(S) >= 14 && woy(S) <= 26;
// the week, counted from the start of the life, when a date next begins (or is running now)
function next(S, id) { for (let w = S.week; w < S.week + 2 * YEAR; w++) if (on(S, id, (w - 1) % YEAR + 1)) return w; return null; }
// the last week of the window a date is in now
function endOf(S, id) { let w = S.week; while (on(S, id, w % YEAR + 1) && w < S.week + YEAR) w++; return w; }

// a clock is filled a step at a time
const CLOCKS = {
  salt: { name: 'The load', of: 3, done: { coin: 24, say: 'The load is sold by morning.' } },
  susp: { name: 'Suspicion', of: 2, bad: 1, done: { coin: -8, name: -1, wipe: 'salt', say: 'The toll-wardens want a word. It is an expensive word.' } },
};

// ---- what the places offer. kind: 'deed' (the week), 'bond' (a commitment of several weeks), 'free' (at once).
// limit: [per, n] — no more than n in each week, season, or year, or ever. rests: weeks before a commitment is offered again.
const shop = (item, o) => Object.assign({ id: 'buy-' + item, kind: 'free', item, name: `Buy: ${ITEMS[item].name}`, text: ITEMS[item].text, cost: S => ITEMS[item].price - (on(S, 'fair') ? 2 : 0), limit: ['year', 1], fx: { item },
  off: S => S.me.gear[ITEMS[item].slot] && ITEMS[S.me.gear[ITEMS[item].slot]].tier >= ITEMS[item].tier ? 'You carry as good or better.' : null }, o);
const lieUp = (name, text, coin, body) => ({ id: 'rest', kind: 'bond', name, text, weeks: 0, each: { coin: -coin, body }, till: S => S.me.body >= S.me.max, off: S => S.me.body >= S.me.max ? 'You are whole.' : null, doneText: 'You are whole again.' });
const ACTS = {
  harrow: [
    { id: 'harvest', kind: 'bond', name: 'Hire on for the harvest', text: 'Every hand is wanted until the barley is in. Paid when the last sheaf is stacked.', weeks: 3, board: 1, when: S => on(S, 'harvest'), date: 'harvest', limit: ['year', 1],
      done: { coin: 16 }, quit: n => ({ coin: 3 * n, say: 'The reeve pays you for the days and says nothing.' }),
      turns: [[.15, { coin: 3, say: 'A fat week. The reeve is generous, for him.' }], [.15, { body: -2, say: 'You put your back out stacking.' }]] },
    { id: 'sowing', kind: 'bond', name: 'Hire on for the sowing', text: 'Mud to the shin and seed to the horizon. Paid when the last furrow is closed.', weeks: 3, board: 1, when: S => on(S, 'sowing'), date: 'sowing', limit: ['year', 1],
      done: { coin: 14 }, quit: n => ({ coin: 3 * n, say: 'The reeve pays you for the days.' }), turns: [[.15, { body: -2, say: 'Rain all week.' }], [.12, { rumor: 1, say: 'The ploughman talks.' }]] },
    { id: 'wood', kind: 'bond', name: 'Cut wood for the winter', text: 'A fortnight with an axe. Poor pay, hard arms.', weeks: 2, board: 1, when: S => woy(S) >= 8 && woy(S) <= 26, limit: ['year', 1],
      done: { coin: 5, max: 1 }, quit: n => ({ coin: 2 * n }), turns: [[.15, { body: -2, say: 'The axe slips.' }]] },
    { id: 'reeve', kind: 'free', name: 'Ask the reeve for news', text: 'He hears everything and approves of none of it.', limit: ['season', 1], fx: { rumor: 1 } },
    lieUp('Lie up at the reeve’s', 'Straw, a roof, and his opinions, until you are whole.', 1, 7),
  ],
  saltmere: [
    { id: 'pans', kind: 'bond', name: 'A fortnight at the salt pans', text: 'Good money. Bad for the back.', weeks: 2, board: 1, rests: 4, done: { coin: 13, body: -3 }, quit: n => ({ coin: 4 * n }),
      turns: [[.15, { coin: 2, say: 'A dry week, and the pans fill fast.' }], [.12, { body: -2, say: 'Brine in a cut.' }]] },
    { id: 'ledgers', kind: 'bond', name: 'Keep the Creditor’s ledgers', text: 'It pays well for anyone who can add. You learn who owes what.', weeks: 3, board: 1, need: S => S.me.attr.wits >= 3, needText: 'Wits 3', rests: 8, restText: 'The ledgers are in order',
      done: { coin: 17, rumor: 1 }, quit: n => ({ coin: 3 * n }) },
    { id: 'ring', kind: 'deed', name: 'Enter the prize ring', text: 'A stake against a purse of 18. The champion is better every year.', cost: S => S.me.id === 'sellsword' ? 0 : 5, when: S => on(S, 'fair'), date: 'fair', limit: ['season', 1], foe: S => ({ foe: 'champion', lvl: year(S), ctx: 'ring' }), fair: 1 },
    { id: 'booth', kind: 'deed', name: 'A week with the fencing-master', text: 'He sells what he knows, one trick at a time.', cost: 10, when: S => on(S, 'fair'), date: 'fair', limit: ['season', 1], fx: { cards: 'fair' }, fair: 1 },
    { id: 'axe', kind: 'deed', name: 'Stand champion for the condemned', text: 'The Headsman is in town. The condemned may name a champion. Nobody ever does.', when: S => on(S, 'assize'), date: 'assize', limit: ['year', 1], foe: { foe: 'headsman', ctx: 'axe' } },
    { id: 'pay', kind: 'free', name: 'Pay the Creditor', text: 'In full. It counts the coins twice.', cost: S => S.debt.owed, when: S => !S.debt.paid, fx: { debt: 'pay', name: 2, deed: 'Paid the Creditor in full' } },
    { id: 'time', kind: 'free', name: 'Ask the Creditor for time', text: 'It has all the time there is. It may lend you some.', when: S => !S.debt.paid && !S.debt.asked,
      check: { attr: 'presence', target: 9, win: { debt: 'time', say: 'It writes the new day down twice.' }, half: { debt: 'timecost', say: 'It agrees, and charges for the favour.' }, lose: { debt: 'more', say: 'It charges you for the conversation.' } } },
    { id: 'borrow', kind: 'free', name: 'Borrow from the Creditor', text: 'It is always glad to help. 15 now, 20 on the ledger.', limit: ['year', 1], fx: { coin: 15, debt: 'borrow' } },
    { id: 'salve', kind: 'free', name: 'Buy a pot of salve', text: `Use it any time outside a fight to mend ${SALVE} Body.`, cost: S => on(S, 'fair') ? 3 : 4, limit: ['season', 2], fx: { salve: 1 } },
    shop('notched'), shop('leather'), shop('boots'), shop('hare'),
    shop('falchion', { when: S => on(S, 'fair'), fair: 1, date: 'fair' }), shop('courier', { when: S => on(S, 'fair'), fair: 1, date: 'fair' }),
    { id: 'gull', kind: 'free', name: 'Listen in the Gull', text: 'An evening of other people’s business.', cost: 1, limit: ['week', 1], fx: { rumor: 1 } },
    lieUp('Lie up in the Gull’s loft', 'A bed over the taproom, until you are whole.', 2, 8),
  ],
  greywatch: [
    { id: 'garrison', kind: 'bond', name: 'Take the garrison’s coin', text: 'Four weeks on the wall. Cold, dull, and paid. Leave early and you are a deserter.', weeks: 4, board: 1, done: S => ({ coin: S.me.id === 'sworn' ? 22 : 18, name: 1 }),
      quit: () => ({ name: -2, say: 'Deserters are not paid.' }), turns: [[.12, { body: -3, name: 1, say: 'A night raid on the gate. You hold your stretch of wall.' }], [.12, { coin: -2, say: 'Dice in the guardroom.' }], [.1, { rumor: 1, say: 'The sergeant talks.' }]] },
    { id: 'drill', kind: 'bond', name: 'Train under the master-at-arms', text: 'Three weeks of being hit by an old man. You come out with a new card and a better body.', weeks: 3, cost: 8, when: master, limit: ['season', 1],
      done: { cards: 'train', event: 'drilled', hint: 'choose +1 Might or +1 Finesse' }, quit: () => ({ say: 'He keeps the fee.' }) },
    { id: 'table', kind: 'bond', name: 'Serve at the castellan’s table', text: 'Three weeks of carrying, listening, and learning how the great lie.', weeks: 3, board: 1, need: S => S.me.name >= 3, needText: 'Name 3', limit: ['year', 1],
      done: { attr: { presence: 1 }, coin: 4, rumor: 1 }, quit: () => ({ name: -1, say: 'The steward remembers faces.' }) },
    { id: 'muster', kind: 'deed', name: 'Ride with the muster', text: 'The garrison rides on the reavers this week. Beside it, the band is weaker.', when: S => on(S, 'muster') && S.reavers.alive, date: 'muster', foe: S => ({ foe: 'reavers', lvl: S.reavers.lvl - 2, ctx: 'reavers' }) },
    { id: 'petition', kind: 'deed', name: 'Petition the castellan', text: 'He gives the Thornford tollhouse to whoever has made a name. He is tired of counting.', when: S => !S.me.holding, need: S => S.me.name >= (S.me.id === 'sworn' ? 3 : 4), needText: S => `Name ${S.me.id === 'sworn' ? 3 : 4}`, limit: ['season', 1],
      check: { attr: 'presence', target: 9, win: { holding: 'toll', name: 1, deed: 'Holds the Thornford tollhouse' }, half: { say: 'He will think on it. Come back with more of a name.' }, lose: { name: -1, say: 'He has heard better, and says so in front of the hall.' } } },
    { id: 'bounty', kind: 'free', name: 'Claim the bounty', text: 'The castellan pays for reavers by the band.', when: S => S.flags.bounty === 1, fx: { coin: 14, name: 2, flag: { bounty: 0 } } },
    shop('mail'), shop('blade', { need: S => S.me.name >= 6, needText: 'Name 6' }),
    lieUp('Lie up in the barracks', 'Straw among the off-watch, until you are whole.', 1, 6),
  ],
  orran: [
    { id: 'infirmary', kind: 'bond', name: 'The infirmary', text: 'Brother Leech asks no questions and washes his hands sometimes.', weeks: 2, board: 1, cost: 8, off: S => S.me.body >= S.me.max && !S.me.deck.includes('wound') ? 'You are whole.' : null, done: { heal: 1, mend: 9 }, quit: () => ({ say: 'He keeps the fee.' }) },
    { id: 'read', kind: 'bond', name: 'Read in the scriptorium', text: 'Three weeks among the books that survived the roof.', weeks: 3, board: 1, cost: 6, limit: ['year', 1], done: { attr: { wits: 1 }, rumor: 1 }, quit: () => ({ say: 'The abbey keeps your gift.' }) },
    { id: 'vigil', kind: 'bond', name: 'Keep the long vigil', text: 'Two weeks of cold stone and no talk.', weeks: 2, board: 1, limit: ['year', 1], done: { attr: { will: 1 }, nervefull: 1 }, quit: () => ({}), turns: [[.15, { body: -1, say: 'The cold gets into your chest.' }]] },
    { id: 'confess', kind: 'deed', name: 'Confession', text: 'Lay one card down for good. They do not ask which.', limit: ['season', 1], fx: { shed: 1 } },
    { id: 'relic', kind: 'deed', name: 'Touch the relic', text: 'St. Orran’s finger, shown once a year. It has more joints than it should.', when: S => on(S, 'feast'), date: 'feast', limit: ['year', 1], fx: { mend: 9, nervefull: 1, name: 1, say: 'Something closes that was open.' } },
    { id: 'night', kind: 'free', name: 'A night’s vigil', text: 'A night on cold stone. It steadies the hands.', limit: ['week', 1], fx: { nerve: 1 }, off: S => S.me.nerve >= nerveMax(S) ? 'Your Nerve is whole.' : null },
    shop('knuckle', { when: S => on(S, 'feast'), date: 'feast', name: 'Buy: Saint’s Knuckle, from a pilgrim’s stall' }),
  ],
  cairn: [
    { id: 'dig', kind: 'deed', name: 'Dig among the stones', text: 'The dead were buried with what they owned. There is only so much near the surface.', limit: ['year', 3],
      check: { attr: 'wits', target: 8, win: { find: 2 }, half: { find: 1, body: -2, say: 'Something, and a stone on your foot.' }, lose: S => ({ fight: { foe: 'wight', lvl: year(S), ctx: 'dig' }, say: 'You dig in the wrong place. Something digs back.' }) } },
    { id: 'deep', kind: 'deed', name: 'The deep chamber', text: 'Open under the dark moon. The Pale Crown is down there, and so is its owner.', when: S => S.heard.moon && on(S, 'moon') && !S.flags.crown, date: 'moon', foe: S => ({ foe: 'wight', lvl: year(S) + 1, ctx: 'deep' }) },
  ],
  thornford: [
    { id: 'ferry', kind: 'bond', name: 'Work the ferry', text: 'A fortnight on the rope. Everything that crosses complains to you.', weeks: 2, board: 1, rests: 4, restText: 'The ferryman has his nephew back', when: S => !on(S, 'thaw'), done: { coin: 8, rumor: 1 }, quit: n => ({ coin: 3 * n }) },
    { id: 'salt', kind: 'deed', name: 'Run salt past the toll', text: 'Three quiet runs make a load worth 24. Two loud ones bring the wardens.', shows: ['salt', 'susp'], off: S => S.me.holding ? 'You hold the tollhouse now. You would be robbing yourself.' : null,
      check: { attr: 'finesse', target: 8, win: { clock: { salt: 1 }, say: 'Over the river, and nobody the wiser.' }, half: { clock: { salt: 1, susp: 1 }, say: 'Over, but a lantern swung your way.' }, lose: { clock: { susp: 1 }, say: 'You drop the sacks and run.' } } },
    { id: 'inn', kind: 'free', name: 'Listen at the Ferryman’s Rest', text: 'Everything that crosses the river stops here to complain.', cost: 1, limit: ['week', 1], fx: { rumor: 1 } },
    { id: 'dog', kind: 'free', name: 'Buy the ferryman’s dog', text: 'The better half of the business. One more mouth each week.', cost: 8, when: S => !S.me.comps.includes('hound'), fx: { comp: 'hound' } },
    lieUp('Lie up at the Ferryman’s Rest', 'A bed by the chimney, until you are whole.', 2, 8),
  ],
};

// what turns up for a week or three. ways: more than one approach. job: paid when you reach another place in time.
const OFFERS = {
  collect: { at: ['harrow', 'saltmere'], last: 3, kind: 'deed', name: 'The miller wants a debt collected', text: 'Seven for you, if he gets his twenty.', ways: [
    { label: 'Ask', attr: 'presence', target: 9, win: { coin: 7 }, half: { coin: 3, say: 'Half now, he swears, and half at Michaelmas.' }, lose: { say: 'The debtor laughs, and so does his wife.' } },
    { label: 'Lean on him', attr: 'might', target: 7, win: { coin: 7, name: -1, say: 'He pays. People notice how.' }, half: { coin: 7, name: -1, body: -2, say: 'He pays, after his sons have had their say.' }, lose: { body: -3, say: 'He has sons.' } }] },
  thief: { at: ['saltmere'], last: 2, kind: 'deed', name: 'A cutpurse works the market', text: 'The stallholders will pay to see the back of him.', ways: [
    { label: 'Watch the crowd', attr: 'wits', target: 8, win: { coin: 6, name: 1 }, half: { name: 1, say: 'You spoil his week. Nobody pays for that.' }, lose: { coin: -2, say: 'He finds your purse first.' } },
    { label: 'Catch his hand', attr: 'finesse', target: 8, win: { coin: 6, name: 1 }, half: { name: 1, say: 'You get the purse back and lose the man.' }, lose: { coin: -2, say: 'He finds your purse first.' } }] },
  fever: { at: ['harrow', 'thornford'], last: 2, kind: 'deed', name: 'A fever in the lower houses', text: 'Somebody has to carry water and close eyes.', ways: [
    { label: 'Carry water', attr: 'will', target: 8, win: { name: 2, coin: 2 }, half: { name: 2, body: -3, say: 'You catch a touch of it.' }, lose: { body: -5, name: 1, say: 'You catch it. They remember that you came.' } },
    { label: 'You know this fever', need: S => S.me.id === 'crone', fx: { name: 2, coin: 3, say: 'Willow bark, boiled water, and a hard word for the priest.' } }] },
  widow: { at: ['harrow'], last: 2, kind: 'deed', name: 'The widow’s field', text: 'Nobody else will cut it.', fx: { name: 1, coin: 2 }, turns: [[.2, { coin: 2, say: 'She finds two more coins in the thatch.' }]] },
  hire: { at: ['saltmere', 'thornford'], last: 3, kind: 'free', name: 'A blade for hire', text: 'He fights beside you: a card in your deck. Six now, two more every week.', cost: 6, when: S => !S.me.comps.includes('hired'), fx: { comp: 'hired' } },
  wagon: { at: ['harrow', 'saltmere', 'greywatch', 'thornford'], last: 1, kind: 'free', dest: 'near', name: (S, o) => `Guard a wagon to ${PLACES[o.to].name}`, text: 'Paid on arrival, this week or next.',
    job: (S, o) => ({ name: `The wagon to ${PLACES[o.to].name}`, to: o.to, by: S.week + 1, fx: { coin: S.me.id === 'sellsword' ? 9 : 7 }, lapse: { name: -1, say: 'The wagon left without you. The carter talks.' } }) },
  letter: { at: ['harrow', 'saltmere', 'greywatch', 'thornford', 'orran'], last: 2, kind: 'free', dest: 'far', name: (S, o) => `Carry a letter to ${PLACES[o.to].name}`, text: 'Sealed. Paid at the other end, within four weeks.',
    job: (S, o) => ({ name: `A letter for ${PLACES[o.to].name}`, to: o.to, by: S.week + 4, fx: { coin: 6, name: 1 }, lapse: { say: 'The letter is stale. You burn it.' } }) },
  pilgrims: { at: ['orran'], last: 2, kind: 'free', dest: 'harrow', name: () => 'Guide pilgrims down to Harrow', text: 'They pay little and pray for you a great deal.',
    job: S => ({ name: 'Pilgrims for Harrow', to: 'harrow', by: S.week + 2, fx: { coin: 5, nerve: 1 }, lapse: { say: 'The pilgrims went without you. They pray for you anyway.' } }) },
};

// things that happen to you: on the road, or as a week begins. What you carry can add an option.
const fight = (foe, ctx) => S => ({ fight: { foe, lvl: year(S), ctx } });
const EVENTS = {
  footpad: { kind: 'road', title: 'A man steps out of the hedge', text: 'He has a knife and an apology.', art: 'road', foe: 'footpad', options: [
    { label: 'Fight him', fx: fight('footpad', 'road') },
    { label: 'Pay him', need: S => S.me.coin >= 4, needText: '4 coin', fx: { coin: -4, say: 'He thanks you. He means it.' } },
    { label: 'Run', check: { attr: 'finesse', target: 8, win: { say: 'He is not paid to chase.' }, half: { coin: -2, say: 'You leave him a coin or two in the mud.' }, lose: S => ({ body: -2, fight: { foe: 'footpad', lvl: year(S), ctx: 'road' }, say: 'He is faster than he looks.' }) } }] },
  poacher: { kind: 'road', title: 'An arrow in the tree beside your head', text: 'A warning. Probably.', art: 'thornford', foe: 'poacher', when: S => S.week >= 4, options: [
    { label: 'Fight him', fx: fight('poacher', 'road') },
    { label: 'Leave your purse on the path', need: S => S.me.coin >= 6, needText: '6 coin', fx: { coin: -6 } },
    { label: 'Call out your name', need: S => S.me.name >= 5, needText: 'Name 5', fx: { say: 'A long quiet. Then nothing. He has heard of you.' } },
    { label: 'Run for the bend', check: { attr: 'finesse', target: 9, win: { say: 'Two more arrows, both wide.' }, half: { body: -2, say: 'One of them takes a piece of your ear.' }, lose: { body: -5, say: 'One of them is not wide.' } } }] },
  pedlar: { kind: 'road', title: 'A pedlar shares your fire', text: 'He talks all night and watches your pack.', art: 'road', who: 'pedlar', options: [
    { label: 'Buy his salve', need: S => S.me.coin >= 3, needText: '3 coin', fx: { coin: -3, salve: 1 } },
    { label: 'Let him talk', fx: { rumor: 1 } },
    { label: 'Rob him', check: { attr: 'might', target: 7, win: { coin: 7, name: -2, say: 'He does not fight. He looks at you, which is worse.' }, lose: { body: -3, name: -1, say: 'He has a cudgel under the blanket, and practice.' } } }] },
  hanged: { kind: 'road', title: 'A hanged man at the crossroads', text: 'Nobody has cut him down. Good boots.', art: 'gallows', options: [
    { label: 'Cut him down and bury him', fx: { name: 1, body: -1, say: 'Somebody was watching from the trees. Somebody always is.' } },
    { label: 'Take the boots', need: S => !S.me.gear.feet, needText: 'bare feet', fx: { item: 'boots', name: -1, say: 'They fit. That is the worst part.' } },
    { label: 'Walk on', fx: {} }] },
  pilgrims: { kind: 'road', title: 'Pilgrims, singing badly', text: 'They walk to St. Orran’s for the finger.', art: 'harrow', who: 'pilgrim', options: [
    { label: 'Share their bread', fx: { body: 3 } },
    { label: 'Ask a blessing', need: S => S.me.coin >= 1, needText: '1 coin', fx: { coin: -1, nerve: 1 } },
    { label: 'Walk on', fx: {} }] },
  flood: { kind: 'road', title: 'The stream is over the road', text: 'Brown, fast, and carrying somebody’s fence.', art: 'saltmere', when: S => !on(S, 'snow'), options: [
    { label: 'Wade', check: { attr: 'might', target: 8, win: { say: 'Cold to the chest, and across.' }, half: { body: -2, say: 'Across, and a good deal of the stream with you.' }, lose: { body: -4, coin: -2, say: 'The fence finds you.' } } },
    { label: 'Go the long way round', fx: { body: -2, say: 'A day through bramble.' } }] },
  wolves: { kind: 'road', title: 'Wolves keep pace on the ridge', text: 'Five. They are in no hurry.', art: 'snow', when: S => on(S, 'snow'), options: [
    { label: 'Stand and shout', check: { attr: 'will', target: 8, win: { say: 'They decide you are too much trouble.' }, half: { body: -2, say: 'One of them tests it and thinks better.' }, lose: { body: -5, say: 'One of them tests it.' } } },
    { label: 'Throw them your bread', need: S => S.me.coin >= 3, needText: '3 coin', fx: { coin: -3 } },
    { label: 'Let the dog see them off', need: S => S.me.comps.includes('hound'), needText: 'the Hound', fx: { say: 'He comes back pleased with himself.' } }] },
  deserter: { kind: 'road', title: 'A deserter asks for your cloak', text: 'Greywatch colours under the mud. He has not eaten in days.', art: 'thornford', who: 'pilgrim', options: [
    { label: 'Feed him', need: S => S.me.coin >= 2, needText: '2 coin', fx: { coin: -2, rumor: 1, say: 'He tells you what the garrison will not.' } },
    { label: 'Take him back to the keep', check: { attr: 'might', target: 8, win: { coin: 6, name: 1, say: 'The sergeant pays the head-price and looks at you differently.' }, lose: { body: -3, say: 'Hungry men still bite.' } } },
    { label: 'Walk on', fx: {} }] },
  relics: { kind: 'road', title: 'A man with a tray of saints', text: 'Teeth, toes, and a splinter of every cross. He swears to each.', art: 'road', who: 'pedlar', options: [
    { label: 'Look them over', need: S => S.me.coin >= 5, needText: '5 coin', check: { attr: 'wits', target: 8, win: { coin: -5, item: 'hare', say: 'Among the pig bones, one thing that is what he says it is.' }, lose: { coin: -5, say: 'You buy a pig’s tooth. It does nothing, devoutly.' } } },
    { label: 'Walk on', fx: {} }] },
  foundling: { kind: 'week', title: 'A child has followed you for two days', text: 'She has not asked for anything. That is how they ask.', art: 'harrow', who: 'foundling', when: S => ['harrow', 'saltmere', 'thornford'].includes(S.at) && !S.me.comps.includes('foundling'), options: [
    { label: 'Take her in', fx: { comp: 'foundling', say: 'She misses nothing.' } },
    { label: 'A coin and a direction', need: S => S.me.coin >= 1, needText: '1 coin', fx: { coin: -1, name: 1 } },
    { label: 'Send her off', fx: {} }] },
  clerk: { kind: 'week', title: 'The Creditor’s clerk finds you', text: 'Wherever you are, he was there first. He only wants to remind you.', art: 'saltmere', who: 'clerk', when: S => !S.debt.paid && S.week >= 5 && S.week <= S.debt.due, options: [
    { label: 'Pay 6 toward it', need: S => S.me.coin >= 6, needText: '6 coin', fx: { coin: -6, debt: 'part' } },
    { label: 'Nod', fx: { say: 'He writes that down too.' } }] },
  fire: { kind: 'week', title: 'Fire in the night, two roofs over', text: 'Everyone is shouting. Nobody is in charge.', art: 'fire', when: S => ['harrow', 'saltmere', 'thornford'].includes(S.at), options: [
    { label: 'Carry water', check: { attr: 'might', target: 7, win: { name: 2, say: 'The second roof is saved. They know who by.' }, half: { name: 1, body: -2, say: 'A beam comes down. They saw you try.' }, lose: { body: -4, say: 'A beam comes down, and nobody saw you under it.' } } },
    { label: 'Carry out what is not yours', fx: { coin: 7, name: -2 } },
    { label: 'Sleep on', fx: {} }] },
  bread: { kind: 'week', title: 'Bad bread', text: 'The baker says it is the rye. It is the baker.', art: 'harrow', who: 'leech', when: S => S.at !== 'cairn', options: [
    { label: 'Sweat it out', fx: { body: -3 } },
    { label: 'Pay the leech', need: S => S.me.coin >= 2, needText: '2 coin', fx: { coin: -2 } }] },
  stranger: { kind: 'week', title: 'A stranger knows your name', text: 'That is new.', art: 'road', who: 'pilgrim', when: S => S.me.name >= 3, options: [
    { label: 'Hear him out', fx: { rumor: 2 } },
    { label: 'Buy him a drink', need: S => S.me.coin >= 1, needText: '1 coin', fx: { coin: -1, nerve: 1, say: 'He tells it well. You almost believe it was you.' } }] },
  dream: { kind: 'week', title: 'You dream of a door under a hill', text: 'It is open. The moon is not there.', art: 'cairn', when: S => S.me.attr.wits >= 3 && !S.heard.moon, options: [
    { label: 'Remember it', fx: { hear: 'moon' } }] },
  hearth: { kind: 'week', title: 'The castellan’s man is counting hearths', text: 'You are standing next to one.', art: 'greywatch', who: 'clerk', when: S => S.at !== 'cairn' && S.at !== 'orran', options: [
    { label: 'Pay the hearth-penny', need: S => S.me.coin >= 3, needText: '3 coin', fx: { coin: -3 } },
    { label: 'Explain that it is not your hearth', check: { attr: 'presence', target: 8, win: { say: 'He counts the next one instead.' }, half: { coin: -1, say: 'He settles for a third of it and a look.' }, lose: { coin: -4, name: -1, say: 'He adds a fine for the explaining.' } } },
    { label: 'Be elsewhere', check: { attr: 'finesse', target: 7, win: { say: 'Out by the back, over the midden.' }, lose: { coin: -4, say: 'He is waiting at the back. He has done this before.' } } }] },
  wedding: { kind: 'week', title: 'A wedding, and you are near enough to be asked', text: 'Ale, a fiddle, and somebody’s uncle.', art: 'harrow', when: S => ['harrow', 'saltmere'].includes(S.at) && !on(S, 'snow'), options: [
    { label: 'Dance', fx: { nerve: 1, say: 'Badly, and for a long time.' } },
    { label: 'Drink with the uncle', check: { attr: 'will', target: 7, win: { rumor: 1, nerve: 1, say: 'He knows everything about everyone, and by midnight so do you.' }, lose: { body: -2, say: 'You wake in the pig-yard.' } } },
    { label: 'Stay away', fx: {} }] },
  soldier: { kind: 'week', title: 'An old soldier wants a drink', text: 'He will show you a thing he learned at the wrong end of it.', art: 'greywatch', who: 'pilgrim', when: S => ['greywatch', 'thornford', 'saltmere'].includes(S.at), options: [
    { label: 'Buy him two', need: S => S.me.coin >= 2, needText: '2 coin', fx: { coin: -2, cards: 'spoils' } },
    { label: 'Not tonight', fx: {} }] },
  leak: { kind: 'week', title: 'The roof gives way in the night', text: 'Snow in the bed, and the landlord blames you.', art: 'snow', when: S => on(S, 'snow') && PLACES[S.at].roof, options: [
    { label: 'Pay for the thatch', need: S => S.me.coin >= 2, needText: '2 coin', fx: { coin: -2 } },
    { label: 'Sleep in the byre', fx: { body: -2 } }] },
  // these are not drawn at random: the world sends them
  reavers: { title: 'The reavers hold the street', text: 'Nothing is open. They have seen you.', art: 'fire', foe: 'reavers', options: [
    { label: 'Fight them', fx: S => ({ fight: { foe: 'reavers', lvl: S.reavers.lvl, ctx: 'reavers' } }) },
    { label: 'Buy your way out', need: S => S.me.coin >= 5, needText: '5 coin or more', fx: { half: 1, say: 'They take half of what you carry, and count it in front of you.' } },
    { label: 'Hide', check: { attr: 'finesse', target: 8, win: { say: 'A root cellar, and somebody else’s turnips.' }, half: { coin: -3, say: 'They find your pack, and not you.' }, lose: S => ({ body: -3, fight: { foe: 'reavers', lvl: S.reavers.lvl, ctx: 'reavers' }, say: 'They find the cellar.' }) } }] },
  overdue: { title: 'The day came and went', text: 'The Creditor did not forget. It is standing at the foot of your bed.', art: 'saltmere', foe: 'creditor', options: [
    { label: 'Pay, with interest', need: S => S.me.coin >= S.debt.owed + 5, needText: S => `${S.debt.owed + 5} coin`, fx: S => ({ coin: -(S.debt.owed + 5), debt: 'pay', say: 'It counts the coins twice and is gone.' }) },
    { label: 'Sign what it puts in front of you', fx: { debt: 'lien', say: 'Two Debts join your deck. It will be back.' } },
    { label: 'Refuse', fx: { fight: { foe: 'creditor', ctx: 'creditor' } } }] },
  drilled: { title: 'What the old man beat into you', text: 'Three weeks of bruises. Choose what you keep.', art: 'greywatch', options: [
    { label: 'The weight of the blow', fx: { attr: { might: 1 } } },
    { label: 'The feet', fx: { attr: { finesse: 1 } } }] },
};

// what the world knows and you may not. Hearing one puts its dates on your calendar.
const RUMORS = {
  muster: { place: 'greywatch', text: S => `The castellan at Greywatch musters against the reavers twice a year, next in week ${next(S, 'muster')}. Those who ride with him face a weaker band.` },
  master: { place: 'greywatch', text: S => 'The master-at-arms at Greywatch teaches in autumn and in spring. A winter or a summer he spends elsewhere.' },
  feast: { place: 'orran', text: S => `St. Orran’s shows its relic in week ${next(S, 'feast')}. They say it closes every wound.` },
  gate: { place: 'orran', text: S => `The abbey shuts its gate in the dead of winter, from week ${next(S, 'gate')}, and opens it for nobody.` },
  moon: { place: 'cairn', text: S => `Under the dark moon, next in week ${next(S, 'moon')}, the deep chamber at Cairn Hollow stands open. A king lies there with his crown on.` },
  assize: { place: 'saltmere', text: S => `The Headsman comes to Saltmere for the assize in week ${next(S, 'assize')}. The condemned may name a champion.` },
  dog: { place: 'thornford', text: () => 'The ferryman at Thornford is selling his dog. It fights better than he does.' },
  salt: { place: 'thornford', text: () => 'Salt goes past the Thornford toll at night, for those with quiet feet.' },
  toll: { place: 'greywatch', text: () => 'The castellan will give the Thornford tollhouse to anyone with a name. A holding pays every week.' },
  pass: { place: 'cairn', text: () => 'The hill pass between Cairn Hollow and Greywatch shuts with the first snow and opens with the thaw.' },
  armoury: { place: 'greywatch', text: () => 'The armoury at Greywatch sells mail to anyone, and the castellan’s own blade to someone it has heard of.' },
};
const ON_SIGHT = { greywatch: ['muster', 'master', 'toll', 'armoury'], orran: ['feast', 'gate'], thornford: ['dog', 'salt'], cairn: ['pass'] };   // read off the gate when you arrive

// what a won or yielded fight brings, by the reason it was fought
const SPOILS = {
  road:     { win: { coin: 4, cards: 'spoils' }, yield: { half: 1 } },
  reavers:  { win: S => ({ coin: 12, name: 3, cards: 'train', reavers: 'dead', item: !S.me.gear.hand || ITEMS[S.me.gear.hand].tier < 1 ? 'falchion' : null, deed: 'Broke a reaver band' }) },
  dig:      { win: { coin: 6, cards: 'spoils' } },
  deep:     { win: { coin: 14, name: 4, cards: 'rare', item: 'crown', flag: { crown: 1 }, deed: 'Took the Pale Crown from Cairn Hollow' } },
  ring:     { win: { coin: 18, name: 2, deed: 'Beat the Fair’s Champion' }, yield: {} },
  creditor: { win: { debt: 'void', name: 4, cards: 'rare', deed: 'Fought the Creditor and kept breathing' } },
  axe:      { win: { name: 6, cards: 'rare', deed: 'Stood champion against the Headsman' } },
};
const POOLS = { spoils: [.55, .92], train: [0, .65], fair: [0, .45], rare: [0, 0] };   // chance of a Common, then of Common or Uncommon

// ---- helpers
const way0 = (a, b) => ROADS.find(r => (r[0] === a && r[1] === b) || (r[0] === b && r[1] === a));
const near = a => ROADS.filter(r => r[0] === a || r[1] === a).map(r => r[0] === a ? r[1] : r[0]);
function way(S, a, b) { const r = way0(a, b); if (!r) return null; const k = S.me.kit, tag = r[3] || null; let kind = r[2]; if (kind === 'long' && k.swift && tag !== 'pass') kind = 'short';
  const closed = tag === 'pass' && passShut(S) ? 'The pass is shut until the thaw.' : tag === 'ford' && on(S, 'thaw') ? 'The ford is under water.' : null;
  return { kind, tag, closed, body: kind === 'long' && on(S, 'snow') && !k.snow ? 2 : 0 }; }
const known = (S, p) => !!(S.seen[p] || S.told[p] || near(p).some(q => S.seen[q]));
const nerveMax = S => 2 + half(S.me.attr.will) + (S.me.kit.nerve || 0);
const keepOf = S => S.me.comps.reduce((n, c) => n + COMPS[c].keep, 0), bread = S => UPKEEP + (on(S, 'snow') ? 1 : 0) + (year(S) - 1);
// what the week will cost you: bread and a roof, unless your work feeds you, and your companions either way
function boarded(S) { if (S.fed) return true; const p = S.plan && S.plan[0]; if (!p || raided(S)) return false; if (p.bond) return !!bondDef(S).board; if (p.key.startsWith('r:')) return false; const f = find(S, p.key); return !!(f && f.D.board); }
const upkeep = S => (boarded(S) ? 0 : bread(S)) + keepOf(S);
const raided = S => !!S.reavers && S.reavers.alive && LINE[S.reavers.cur.i] === S.at;
const shut = S => S.at === 'orran' && on(S, 'gate');
const busy = S => !!(S.modal || S.fight || S.over || S.queue.length);
const chron = (S, t) => { S.log.push({ w: S.week, t }); if (S.log.length > 60) S.log.shift(); };
function kit(S) { const k = {}; for (const s in S.me.gear) { const id = S.me.gear[s]; if (id) for (const key in ITEMS[id].kit) k[key] = (k[key] || 0) + ITEMS[id].kit[key]; } S.me.kit = k; if (S.me.nerve > nerveMax(S)) S.me.nerve = nerveMax(S); }
// the chances of a check, in percent
function odds(S, attr, target, push, hasHalf) { const add = S.me.attr[attr] + (S.me.kit.luck || 0) + (push ? PUSH : 0); let w = 0, h = 0;
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) { const t = a + b + add; if (t >= target) w++; else if (hasHalf && t >= target - 2) h++; }
  const win = Math.round(100 * w / 36), hf = Math.round(100 * h / 36); return { win, half: hf, lose: 100 - win - hf, add, luck: S.me.kit.luck || 0 }; }

// ---- effects. apply() makes one happen and returns what happened as items: { say } or { k, n, ... }. describe() foretells without doing.
function describe(S, fx) { fx = fn(fx, S) || {}; const t = [];
  if (fx.coin) t.push({ k: 'coin', n: fx.coin }); if (fx.half) t.push({ say: 'half your purse' }); if (fx.body) t.push({ k: 'body', n: fx.body }); if (fx.heal) t.push({ say: 'Body made whole' }); if (fx.max) t.push({ k: 'max', n: fx.max });
  if (fx.nerve) t.push({ k: 'nerve', n: fx.nerve }); if (fx.nervefull) t.push({ say: 'Nerve made whole' }); if (fx.name) t.push({ k: 'name', n: fx.name });
  if (fx.attr) for (const k in fx.attr) t.push({ k: 'attr', id: k, n: fx.attr[k] });
  if (fx.mend) t.push({ k: 'mend', n: fx.mend }); if (fx.item) t.push({ k: 'item', id: fx.item }); if (fx.salve) t.push({ k: 'salve', n: fx.salve }); if (fx.rumor) t.push({ k: 'rumor', n: fx.rumor }); if (fx.hear) t.push({ k: 'rumor', n: 1 });
  if (fx.comp) t.push({ k: 'comp', id: fx.comp }); if (fx.holding) t.push({ k: 'holding' }); if (fx.cards) t.push({ k: 'card' }); if (fx.shed) t.push({ k: 'shed' }); if (fx.find) t.push({ k: 'find', n: fx.find });
  if (fx.clock) for (const k in fx.clock) t.push({ k: 'clock', id: k, n: fx.clock[k] }); if (fx.fight) t.push({ k: 'fight', foe: fx.fight.foe });
  if (fx.debt) t.push({ say: { pay: 'the debt is cleared', time: 'four more weeks', timecost: 'four more weeks, 4 more owed', more: '6 more owed', borrow: '20 owed', part: '6 less owed', lien: 'two Debt cards, 8 more owed', void: 'the debt is void' }[fx.debt] });
  if (fx.hint) t.push({ say: fx.hint });
  return t; }
const sg = n => (n > 0 ? '+' : '−') + Math.abs(n);
// one item in plain words, for the chronicle
function word(it) { if (it.say) return it.say; const n = it.n;
  return { coin: () => `${sg(n)} coin`, body: () => `${sg(n)} Body`, max: () => `${sg(n)} to your greatest Body`, nerve: () => `${sg(n)} Nerve`, name: () => `${sg(n)} Name`, attr: () => `${sg(n)} ${ATTRS[it.id]}`,
    mend: () => n > 1 ? 'every Wound mended' : 'a Wound mended', item: () => ITEMS[it.id].name, salve: () => 'a pot of salve', rumor: () => it.text ? `“${it.text}”` : n > 1 ? 'two rumors' : 'a rumor', comp: () => `${COMPS[it.id].name} joins you`,
    holding: () => 'the Thornford tollhouse', card: () => 'a card to choose', shed: () => 'a card laid down', find: () => 'a find', clock: () => `${CLOCKS[it.id].name} ${it.of ? `${it.at} of ${it.of}` : '+1'}`, fight: () => `a fight: ${FOES[it.foe].name}`, deed: () => it.text }[it.k](); }
const plain = items => items.map(word).map(s => /[.!?”]$/.test(s) ? s : s + '.').join(' ');

function die(S, why) { S.over = { result: 'dead', why, week: S.week }; S.modal = null; S.queue = []; S.fight = null; S.auto = false; chron(S, why); return true; }
function hear(S, id, out) { if (S.heard[id]) return false; S.heard[id] = 1; S.told[RUMORS[id].place] = 1; const t = RUMORS[id].text(S); if (out) out.push({ k: 'rumor', text: t }); chron(S, `Heard: ${t}`); return true; }
function rumor(S, out) { const left = Object.keys(RUMORS).filter(id => !S.heard[id]); if (!left.length) { out.push({ say: 'Nothing you have not heard already.' }); return; } hear(S, pick(S, left), out); }
function offerCards(S, pool) { const [c, u] = POOLS[pool], ids = [];
  while (ids.length < 3) { const r = rand(S), t = r < c ? 0 : r < u ? 1 : 2, id = pick(S, Object.keys(CARDS).filter(k => CARDS[k].tier === t && CARDS[k].type !== 'companion' && k !== 'strike' && k !== 'guard')); if (!ids.includes(id)) ids.push(id); }
  return ids; }
function equip(S, id, out) { const I = ITEMS[id], m = S.me, old = m.gear[I.slot];
  if (old && ITEMS[old].tier > I.tier) { const n = Math.floor(I.price / 2); m.coin += n; out.push({ say: `${I.name}: you carry better, and sell it.` }, { k: 'coin', n }); return; }
  m.gear[I.slot] = id; out.push({ k: 'item', id }); if (old && old !== id) { const n = Math.floor(ITEMS[old].price / 3); m.coin += n; out.push({ say: `You sell the ${ITEMS[old].name}.` }, { k: 'coin', n }); } kit(S); }
function debtOp(S, op, out) { const d = S.debt, m = S.me;
  if (op === 'pay' || op === 'void') { d.paid = true; d.owed = 0; for (let i = m.deck.length - 1; i >= 0; i--) if (m.deck[i] === 'debt') m.deck.splice(i, 1); out.push({ say: op === 'pay' ? 'The debt is paid.' : 'The debt is void.' }); }
  if (op === 'time') { d.due += 4; d.asked = true; out.push({ say: `Due in week ${d.due}.` }); }
  if (op === 'timecost') { d.due += 4; d.owed += 4; d.asked = true; out.push({ say: `You owe ${d.owed}, due in week ${d.due}.` }); }
  if (op === 'more') { d.owed += 6; d.asked = true; out.push({ say: `You owe ${d.owed}.` }); }
  if (op === 'borrow') { if (d.paid) { d.paid = false; d.owed = 0; d.due = S.week + 12; d.asked = false; d.called = 0; } d.owed += 20; out.push({ say: `You owe ${d.owed}, due in week ${d.due}.` }); }
  if (op === 'part') { d.owed = Math.max(0, d.owed - 6); if (!d.owed) return debtOp(S, 'pay', out); out.push({ say: `You owe ${d.owed}.` }); }
  if (op === 'lien') { m.deck.push('debt', 'debt'); d.owed += 8; d.due = S.week + 6; out.push({ say: `You owe ${d.owed}, due in week ${d.due}.` }); } }
function loot(S, grade, out) { const r = rand(S);
  if (grade < 2) return apply(S, { coin: 5, say: 'A few coins, green with age.' }, out);
  if (r < .4) return apply(S, { coin: 11, say: 'Grave silver, black with age.' }, out);
  if (r < .65) return apply(S, { cards: 'spoils', say: 'A blade, wrapped in what used to be a cloak. It teaches you something.' }, out);
  if (r < .85) { const id = pick(S, ['notched', 'leather', 'hare', 'knuckle']); return apply(S, { item: id, say: 'Something the dead man had no more use for.' }, out); }
  return apply(S, S.heard.moon ? { coin: 8, say: 'A handful of rings.' } : { coin: 4, hear: 'moon', say: 'A few coins, and a carved stone you can read.' }, out); }

function apply(S, fx, out) { const m = S.me; fx = fn(fx, S) || {}; out = out || [];
  if (fx.say) out.push({ say: fx.say });
  if (fx.half) { const n = Math.max(Math.min(5, m.coin), Math.ceil(m.coin / 2)); m.coin -= n; out.push({ k: 'coin', n: -n }); }
  if (fx.coin) { const d = fx.coin < 0 ? -Math.min(m.coin, -fx.coin) : fx.coin; m.coin += d; if (d) out.push({ k: 'coin', n: d }); }
  if (fx.max) { m.max += fx.max; m.body = Math.min(m.max, m.body + Math.max(0, fx.max)); out.push({ k: 'max', n: fx.max }); }
  if (fx.heal) { const was = m.body; m.body = m.max; if (m.body > was) out.push({ k: 'body', n: m.body - was }); }
  if (fx.body) { const was = m.body; m.body = Math.min(m.max, m.body + fx.body); if (m.body !== was) out.push({ k: 'body', n: m.body - was }); }
  if (fx.attr) for (const k in fx.attr) { m.attr[k] += fx.attr[k]; out.push({ k: 'attr', id: k, n: fx.attr[k] }); }
  if (fx.nervefull && m.nerve < nerveMax(S)) { out.push({ k: 'nerve', n: nerveMax(S) - m.nerve }); m.nerve = nerveMax(S); }
  if (fx.nerve) { const was = m.nerve; m.nerve = Math.max(0, Math.min(nerveMax(S), m.nerve + fx.nerve)); if (m.nerve !== was) out.push({ k: 'nerve', n: m.nerve - was }); }
  if (fx.name) { m.name += fx.name; out.push({ k: 'name', n: fx.name }); }
  if (fx.mend) { let n = 0; for (let i = m.deck.length - 1; i >= 0 && n < fx.mend; i--) if (m.deck[i] === 'wound') { m.deck.splice(i, 1); n++; } if (n) out.push({ k: 'mend', n }); }
  if (fx.item) equip(S, fx.item, out);
  if (fx.salve) { m.salve += fx.salve; out.push({ k: 'salve', n: fx.salve }); }
  if (fx.rumor) for (let i = 0; i < fx.rumor; i++) rumor(S, out);
  if (fx.hear) hear(S, fx.hear, out);
  if (fx.comp && !m.comps.includes(fx.comp)) { m.comps.push(fx.comp); m.deck.push(fx.comp); out.push({ k: 'comp', id: fx.comp }); }
  if (fx.holding) { m.holding = fx.holding; out.push({ k: 'holding' }); }
  if (fx.flag) Object.assign(S.flags, fx.flag);
  if (fx.deed) { if (!S.deeds.includes(fx.deed)) S.deeds.push(fx.deed); out.push({ k: 'deed', text: fx.deed }); }
  if (fx.reavers) { const r = S.reavers; r.alive = false; r.broken++; r.back = S.week + 6 + Math.floor(rand(S) * 5); S.flags.bounty = 1; out.push({ say: 'The roads are open, for a while. Greywatch pays a bounty.' }); }
  if (fx.debt) debtOp(S, fx.debt, out);
  if (fx.find) loot(S, fx.find, out);
  if (fx.clock) for (const k in fx.clock) { const C = CLOCKS[k]; S.clocks[k] = (S.clocks[k] || 0) + fx.clock[k]; out.push({ k: 'clock', id: k, at: Math.min(C.of, S.clocks[k]), of: C.of });
    if (S.clocks[k] >= C.of) { S.clocks[k] = 0; if (C.done.wipe) S.clocks[C.done.wipe] = 0; apply(S, C.done, out); } }
  if (fx.cards) S.queue.push({ kind: 'cards', ids: offerCards(S, fx.cards) });
  if (fx.shed) S.queue.push({ kind: 'shed' });
  if (fx.fight) S.queue.push({ kind: 'fight', foe: fx.fight.foe, lvl: fx.fight.lvl || 0, ctx: fx.fight.ctx });
  if (fx.event) S.queue.push({ kind: 'event', id: fx.event });
  return out; }

// whatever a step sets in motion is shown before the steps still waiting
function sub(S, run) { const rest = S.queue; S.queue = []; const r = run(); S.queue = S.queue.concat(rest); return r; }
// show the next thing that is waiting
function advance(S) { if (S.over) return; let guard = 0;
  while (!S.over && !S.modal && !S.fight && guard++ < 400) { if (S.me.body <= 0) return die(S, `Died in week ${S.week}${S.cause ? ': ' + S.cause : ''}.`); if (!S.queue.length) return; const q = S.queue.shift();
    if (q.kind === 'step') sub(S, () => q.run === 'turn' ? turn(S) : resolve(S, q.slot));
    else if (q.kind === 'fight') { Fight.begin(S, q.foe, q.lvl); S.ctx = q.ctx; chron(S, `A fight: ${FOES[q.foe].name}.`); }
    else if (q.kind === 'event') { if (q.id === 'reavers' && !raided(S)) continue; S.modal = q; }
    else S.modal = q; } }
function result(S, title, lines, extra) { S.modal = Object.assign({ kind: 'result', title, lines }, extra); }

// ---- limits
const period = (S, per) => per === 'week' ? S.week : per === 'season' ? Math.floor((S.week - 1) / SEASON) : per === 'year' ? year(S) : 0;
const limKey = (S, D, o) => (o ? 'o' + o.uid : S.at) + ':' + D.id;
function usedUp(S, key, lim) { const u = S.used[key]; return lim && u && u.p === period(S, lim[0]) ? u.n : 0; }
function mark(S, key, lim) { if (!lim) return; const p = period(S, lim[0]), u = S.used[key]; S.used[key] = u && u.p === p ? { p, n: u.n + 1 } : { p, n: 1 }; }

// ---- starting
function start(hero, seed) { const H = HEROES[hero];
  const S = { v: 2, seed: seed | 0, week: 1, at: 'harrow', over: null, modal: null, queue: [], fight: null, ctx: null, note: null, cause: null, uid: 1,
    me: { id: hero, body: H.body, max: H.body, nerve: 0, coin: H.coin, name: 0, attr: Object.assign({}, H.attr), deck: H.deck.slice(), comps: [], gear: { hand: null, body: null, feet: null, charm: null }, kit: {}, salve: 0, holding: null },
    plan: [null, null], did: 0, moved: false, fed: false, bound: null, used: {}, rest: {}, auto: false, report: null,
    seen: { harrow: 1 }, told: { saltmere: 1 }, heard: {}, debt: { owed: START_DEBT, due: 12, paid: false, asked: false, called: 0 },
    reavers: null, offers: {}, jobs: [], clocks: {}, flags: {}, deeds: [], log: [] };
  S.me.nerve = nerveMax(S);
  const far = rand(S) < .5, cur = { i: far ? 4 : 0, dir: far ? -1 : 1 }; S.reavers = { cur, plan: [], lvl: 2, alive: true, broken: 0, back: 0 }; S.reavers.plan.push(stepR(S, cur)); S.reavers.plan.push(stepR(S, S.reavers.plan[0]));
  if (hero === 'crone') { rumor(S, []); rumor(S, []); }
  for (const p in PLACES) S.offers[p] = []; stock(S); stock(S);
  chron(S, 'Autumn, at Harrow.');
  result(S, 'Autumn, at Harrow', [{ say: `You owe the Creditor at Saltmere ${START_DEBT} coin, due in week ${S.debt.due}.` }, { say: 'There are reavers on the road, the barley is ready, and the snow comes in week 14.' },
    { say: 'Plan the week’s deed, do your small business, and end the week. Nothing ends this but you.' }], { art: 'harrow', go: 'Begin' });
  return S; }

// fresh offers for the places, and the stale ones cleared away
function stock(S) { for (const p in PLACES) { const list = S.offers[p] = S.offers[p].filter(o => o.until >= S.week); if (list.length >= 2 || rand(S) > .55) continue;
    const ids = Object.keys(OFFERS).filter(id => OFFERS[id].at.includes(p) && !list.some(o => o.id === id) && (!OFFERS[id].when || OFFERS[id].when(S))); if (!ids.length) continue;
    const id = pick(S, ids), O = OFFERS[id], o = { uid: S.uid++, id, until: S.week + O.last - 1 };
    if (O.dest === 'near') o.to = pick(S, near(p)); else if (O.dest === 'far') { const far = Object.keys(PLACES).filter(q => q !== p && !near(p).includes(q) && q !== 'cairn'); o.to = pick(S, far); } else if (O.dest) o.to = O.dest;
    if (o.to && S.jobs.some(j => j.to === o.to && j.id === id)) continue; list.push(o); } }
function stepR(S, st) { if (rand(S) < .22) return { i: st.i, dir: st.dir }; let dir = st.dir; if (st.i + dir < 0 || st.i + dir >= LINE.length) dir = -dir; return { i: st.i + dir, dir }; }

// ---- what the page reads
function places(S) { const r = S.reavers, cal = calendar(S); return Object.keys(PLACES).map(id => { const P = PLACES[id], k = known(S, id), w = id === S.at ? null : way(S, S.at, id);
  return { id, x: P.x, y: P.y, name: k ? P.name : null, kind: k ? P.kind : null, here: id === S.at, seen: !!S.seen[id], known: k, shown: k || near(id).some(q => known(S, q)), way: w,
    reavers: r.alive && LINE[r.cur.i] === id, reaversNext: r.alive && LINE[r.plan[0].i] === id, reaversAfter: r.alive && LINE[r.plan[1].i] === id, mine: !!S.me.holding && id === 'thornford',
    marks: cal.filter(c => c.place === id && !c.job).map(c => c.short + (c.from <= S.week && c.to >= S.week ? ' now' : ' wk ' + c.from)) }; }); }
function roads(S) { return ROADS.map(([a, b]) => { const w = way(S, a, b); return { a, b, kind: w.kind, closed: w.closed, tag: w.tag, shown: known(S, a) || known(S, b) }; }); }
// what the next thirteen weeks hold, as far as you know
function calendar(S) { const L = [], end = S.week + HORIZON - 1, y0 = year(S);
  for (const d of DATES) { if (!d.open && !S.heard[d.rumor]) continue; if (d.id === 'muster' && !S.reavers.alive) continue;
    for (const y of [y0, y0 + 1]) { const from = (y - 1) * YEAR + d.from, to = (y - 1) * YEAR + d.to; if (to >= S.week && from <= end) L.push({ id: d.id + from, date: d.id, from, to, short: d.short, label: d.label, place: d.place, text: d.text, bad: d.bad }); } }
  if (!S.debt.paid && S.debt.due >= S.week && S.debt.due <= end) L.push({ id: 'debt', from: S.debt.due, to: S.debt.due, short: 'Debt', label: 'Debt day', place: 'saltmere', text: `${S.debt.owed} coin to the Creditor, by the end of the week.`, bad: 1 });
  for (const j of S.jobs) L.push({ id: 'job' + j.name, from: j.by, to: j.by, short: 'Due', label: j.name, place: j.to, text: `Be at ${PLACES[j.to].name} by the end of week ${j.by}.`, job: 1, fx: describe(S, j.fx) });
  return L.sort((a, b) => a.from - b.from || a.to - b.to); }

const find = (S, key) => { const [k, id] = key.split(':'); if (k === 'r') return { D: roadDeed(S, id) }; if (k === 'a') { const D = ACTS[S.at].find(d => d.id === id); return D ? { D } : null; } const o = S.offers[S.at].find(o => o.uid === +id); return o ? { D: OFFERS[o.id], o } : null; };
const roadDeed = (S, to) => ({ id: 'road-' + to, kind: 'deed', road: to, name: `The long road to ${known(S, to) ? PLACES[to].name : 'somewhere new'}`, text: 'The journey is the week’s deed.' });
function freeSlot(S, kind) { if (!S.plan[0]) return 0; if (kind === 'bond' || S.plan[1] || S.me.body <= STRAIN) return -1; return 1; }

// one thing on offer, with everything the page needs to show and explain it
function view(S, D, key, o) { const m = S.me, lk = limKey(S, D, o), cost = fn(D.cost, S, o) || 0, slot = S.plan.findIndex(p => p && p.key === key), lim = D.limit, left = lim ? lim[1] - usedUp(S, lk, lim) : null, bond = D.kind === 'bond';
  const C = fn(D.check, S), foe = fn(D.foe, S); let off = null;
  if (slot < 0) {
    if (D.need && !D.need(S)) off = `Needs ${fn(D.needText, S)}.`;
    else if (D.off && D.off(S)) off = D.off(S);
    else if (lim && left <= 0) off = lim[0] === 'ever' ? 'Done.' : `Not again this ${lim[0]}.`;
    else if (S.rest[lk] > S.week) off = `${D.restText || 'They have hands enough'} until week ${S.rest[lk]}.`;
    else if (cost > m.coin) off = `Needs ${cost} coin.`;
    else if (D.kind !== 'free') { if (S.bound && bond) off = 'You are committed already.'; else if (S.plan[0] && bond) off = 'A commitment needs the week to itself.'; else if (S.plan[0] && S.plan[1]) off = 'Your week is full.'; else if (S.plan[0] && m.body <= STRAIN) off = 'You are too spent to push yourself.'; } }
  const chk = c => { const od = odds(S, c.attr, c.target, slot >= 0 && S.plan[slot].push, !!c.half); return { attr: c.attr, have: m.attr[c.attr], target: c.target, odds: od, win: describe(S, c.win), half: c.half ? describe(S, c.half) : null, lose: describe(S, c.lose) }; };
  const job = D.job ? D.job(S, o) : null;
  return { key, kind: D.kind, name: fn(D.name, S, o), text: fn(D.text, S, o), cost, off, planned: slot, under: !!(S.bound && S.bound.key === key && S.bound.at === S.at) ? S.bound.n : null, strain: slot < 0 && !!S.plan[0] && D.kind !== 'free', way: slot >= 0 ? S.plan[slot].way : null, push: slot >= 0 && S.plan[slot].push,
    offer: !!o, fair: !!D.fair, item: D.item || null, until: o ? o.until : D.date ? endOf(S, D.date) : null, limit: lim ? { per: lim[0], n: lim[1], left } : null, rests: D.rests || 0,
    weeks: bond ? D.weeks : null, board: !!D.board, each: D.each ? describe(S, D.each) : null, done: bond ? describe(S, D.done) : null, quit: bond && D.quit ? describe(S, D.quit(1)) : null, quitPer: bond && D.quit && D.quit(2).coin ? D.quit(1).coin : 0, turns: !!D.turns,
    check: C ? chk(C) : null, foe: foe ? { id: foe.foe, lvl: foe.lvl || 0, win: describe(S, fn((SPOILS[foe.ctx] || {}).win, S)) } : null, job: job ? { to: job.to, by: job.by, fx: describe(S, job.fx), lapse: describe(S, job.lapse) } : null,
    ways: D.ways ? D.ways.filter(w => !w.need || w.need(S)).map(w => Object.assign({ i: D.ways.indexOf(w), label: w.label }, w.attr ? chk(w) : { sure: describe(S, w.fx) })) : null,
    gains: D.fx ? describe(S, D.fx) : null, clocks: (D.shows || []).map(k => ({ id: k, name: CLOCKS[k].name, n: S.clocks[k] || 0, of: CLOCKS[k].of, bad: !!CLOCKS[k].bad })) }; }
// everything on offer where you stand
function actions(S) { if (raided(S) || shut(S)) return [];
  return ACTS[S.at].filter(D => !D.when || D.when(S)).map(D => view(S, D, 'a:' + D.id)).concat(S.offers[S.at].filter(o => !OFFERS[o.id].when || OFFERS[o.id].when(S)).map(o => view(S, OFFERS[o.id], 'o:' + o.uid, o))); }
// the roads from where you stand
function routes(S) { return near(S.at).map(to => { const w = way(S, S.at, to), key = 'r:' + to, slot = S.plan.findIndex(p => p && p.key === key); let off = w.closed;
    if (!off && S.bound) off = 'You are committed here.'; else if (!off && w.kind === 'short' && S.moved) off = 'One short road a week.';
    else if (!off && w.kind === 'long' && slot < 0) { if (S.plan.some(p => p && p.key.startsWith('r:'))) off = 'One road a week.'; else if (S.plan[0] && S.plan[1]) off = 'Your week is full.'; else if (S.plan[0] && S.me.body <= STRAIN) off = 'You are too spent to push yourself.'; else if (S.plan[0] && planKind(S, 0) === 'bond') off = 'You are about to commit here.'; }
    return { to, key, name: known(S, to) ? PLACES[to].name : null, kind: w.kind, tag: w.tag, off, body: w.body, planned: slot, strain: slot < 0 && !!S.plan[0] && w.kind === 'long',
      reavers: S.reavers.alive && LINE[S.reavers.cur.i] === to, reaversNext: S.reavers.alive && LINE[S.reavers.plan[0].i] === to }; }); }
const planKind = (S, i) => { const p = S.plan[i]; if (!p) return null; if (p.bond) return 'bond'; const f = find(S, p.key); return f ? f.D.kind : null; };
// the week as planned
function plans(S) { return S.plan.map((p, i) => { if (!p) return null; if (p.bond) { const b = S.bound, D = bondDef(S); return { slot: i, bond: true, name: b.name, n: b.n, of: D.weeks, board: !!D.board, done: describe(S, D.done), each: D.each ? describe(S, D.each) : null, quit: D.quit ? describe(S, D.quit(b.n)) : [] }; }
    const f = find(S, p.key); if (!f) return { slot: i, name: p.name, gone: true }; const v = p.key.startsWith('r:') ? null : view(S, f.D, p.key, f.o), c = v && (v.ways && p.way != null ? v.ways.find(w => w.i === p.way) : v.check);
    return { slot: i, key: p.key, name: p.name, road: f.D.road || null, kind: f.D.kind, weeks: f.D.weeks, cost: p.cost, push: p.push, canPush: !!(c && c.attr) && (p.push || S.me.nerve - S.plan.filter(q => q && q.push).length > 0), check: c && c.attr ? c : null, wayLabel: v && v.ways && c ? c.label : null }; }); }
const bondDef = S => S.bound ? ACTS[S.bound.at].find(d => d.id === S.bound.id) : null;

// ---- what you do
// plan a deed or a commitment for this week, or take it out of the plan again
function plan(S, key, wayI) { if (busy(S)) return false; const at = S.plan.findIndex(p => p && p.key === key);
  if (at >= 0) { const p = S.plan[at]; if (p.bond) return false; if (wayI != null && p.way !== wayI) { p.way = wayI; p.push = false; return true; } return unplan(S, at); }
  if (key.startsWith('r:')) { const r = routes(S).find(r => r.key === key); if (!r || r.off || r.kind !== 'long') return false; const slot = freeSlot(S, 'deed'); if (slot < 0) return false; S.plan[slot] = { key, way: null, push: false, cost: 0, name: roadDeed(S, r.to).name }; return true; }
  if (raided(S) || shut(S)) return false; const f = find(S, key); if (!f) return false; const v = view(S, f.D, key, f.o); if (v.off || v.kind === 'free') return false;
  if (v.ways && (wayI == null || !v.ways.some(w => w.i === wayI))) return false; const slot = freeSlot(S, v.kind); if (slot < 0) return false;
  S.me.coin -= v.cost; S.plan[slot] = { key, way: v.ways ? wayI : null, push: false, cost: v.cost, name: v.name }; return true; }
function unplan(S, slot) { if (busy(S)) return false; const p = S.plan[slot]; if (!p || p.bond) return false; S.me.coin += p.cost || 0; S.plan[slot] = null; if (slot === 0 && S.plan[1]) { S.plan[0] = S.plan[1]; S.plan[1] = null; } return true; }
function clearPlan(S) { for (const i of [1, 0]) if (S.plan[i] && !S.plan[i].bond) { S.me.coin += S.plan[i].cost || 0; S.plan[i] = null; } }
// steel yourself for a planned check: +2, and a Nerve when the week ends
function steel(S, slot) { if (busy(S)) return false; const p = plans(S)[slot]; if (!p || !p.canPush) return false; S.plan[slot].push = !S.plan[slot].push; return true; }

// a free act: done at once
function act(S, key) { if (busy(S) || raided(S) || shut(S)) return false; const f = find(S, key); if (!f || f.D.kind !== 'free') return false; const { D, o } = f, v = view(S, D, key, o); if (v.off) return false;
  if (D.check) { S.modal = { kind: 'check', key, push: false }; return true; }   // the odds come first
  spend(S, D, o); S.cause = v.name; let lines;
  if (D.job) { const j = D.job(S, o); j.id = o.id; S.jobs.push(j); lines = [{ say: `Be at ${PLACES[j.to].name} by the end of week ${j.by}.` }]; } else lines = sub(S, () => apply(S, D.fx));
  S.note = { title: v.name, lines }; chron(S, D.item ? `Bought: ${ITEMS[D.item].name}.` : `${v.name}. ${plain(lines)}`); advance(S); return true; }
function spend(S, D, o) { S.me.coin -= fn(D.cost, S, o) || 0; mark(S, limKey(S, D, o), D.limit); if (o) S.offers[S.at].splice(S.offers[S.at].indexOf(o), 1); }

// the check on the table, wherever it came from
function checkSpec(S) { const m = S.modal; if (!m || m.kind !== 'check') return null;
  if (m.ev) { const E = EVENTS[m.ev], O = E.options[m.opt]; return Object.assign({ title: O.label, from: E.title }, fn(O.check, S)); }
  const f = find(S, m.key); if (!f) return null; return Object.assign({ title: fn(f.D.name, S, f.o), from: null, D: f.D, o: f.o }, fn(f.D.check, S)); }
function push(S) { const m = S.modal; if (!m || m.kind !== 'check' || (!m.push && S.me.nerve < 1)) return false; m.push = !m.push; return true; }
function back(S) { const m = S.modal; if (!m || m.kind !== 'check') return false; S.modal = m.ev ? { kind: 'event', id: m.ev } : null; return true; }
function throwDice(S, C, pushed) { pushed = !!pushed && S.me.nerve > 0; if (pushed) S.me.nerve--; const a = d6(S), b = d6(S), add = S.me.attr[C.attr] + (S.me.kit.luck || 0) + (pushed ? PUSH : 0), total = a + b + add;
  const grade = total >= C.target ? 'win' : C.half && total >= C.target - 2 ? 'half' : 'lose'; return { dice: [a, b], add, attr: C.attr, target: C.target, grade, pushed: !!pushed }; }
function roll(S) { const m = S.modal, C = checkSpec(S); if (!C) return false; if (C.D) spend(S, C.D, C.o); S.cause = C.from || C.title; S.modal = null;
  const R = throwDice(S, C, m.push), lines = sub(S, () => apply(S, C[R.grade]));
  chron(S, `${C.from ? C.from + ': ' : ''}${C.title}. ${GRADE[R.grade]} ${plain(lines)}`); result(S, C.title, lines, R); return true; }
const GRADE = { win: 'It works.', half: 'Half of it works.', lose: 'It fails.' };

// an answer to whatever is on the table
function choose(S, i) { const m = S.modal; if (!m) return false;
  if (m.kind === 'result' || m.kind === 'report') { S.modal = null; advance(S); return true; }
  if (m.kind === 'event') { const E = EVENTS[m.id], O = E.options[i]; if (!O || (O.need && !O.need(S))) return false;
    if (O.check) { S.modal = { kind: 'check', ev: m.id, opt: i, push: false }; return true; }
    S.cause = E.title; S.modal = null; const lines = sub(S, () => apply(S, O.fx)); chron(S, `${E.title}: ${O.label.toLowerCase()}. ${plain(lines)}`); if (lines.length) result(S, E.title, lines); else advance(S); return true; }
  if (m.kind === 'cards') { if (i >= 0 && m.ids[i]) { S.me.deck.push(m.ids[i]); chron(S, `${CARDS[m.ids[i]].name} joins your deck.`); } S.modal = null; advance(S); return true; }
  if (m.kind === 'shed') { if (i >= 0 && S.me.deck[i] != null && S.me.deck.length > 5) { const id = S.me.deck.splice(i, 1)[0]; if (COMPS[id]) S.me.comps.splice(S.me.comps.indexOf(id), 1); chron(S, `You lay ${CARDS[id].name} down.`); } S.modal = null; advance(S); return true; }
  return false; }

function arrive(S, to, lines) { S.at = to; S.seen[to] = 1; const news = (ON_SIGHT[to] || []).filter(id => hear(S, id)).length; if (news) lines.push({ say: `There is news at the gate: ${news} more on your calendar.` });
  S.jobs = S.jobs.filter(j => { if (j.to !== to) return true; lines.push({ say: `${j.name}: delivered.` }); apply(S, j.fx, lines); return false; });
  if (raided(S)) S.queue.push({ kind: 'event', id: 'reavers' }); }
function draw(S, kind) { const y = year(S), ids = Object.keys(EVENTS).filter(id => EVENTS[id].kind === kind && S.flags['ev_' + id] !== y * 4 + season(S) && (!EVENTS[id].when || EVENTS[id].when(S)) && id !== S.flags.lastEv); if (!ids.length) return null;
  const id = pick(S, ids); S.flags['ev_' + id] = y * 4 + season(S); S.flags.lastEv = id; return id; }
// a short road: taken at once, one a week. What you had planned here is dropped.
function travel(S, to) { if (busy(S)) return false; const r = routes(S).find(r => r.to === to); if (!r || r.off || r.kind !== 'short') return false;
  clearPlan(S); S.moved = true; S.cause = 'on the road'; const lines = [{ say: 'A short road.' }];
  sub(S, () => { arrive(S, to, lines); if (rand(S) < .22) { const e = draw(S, 'road'); if (e) S.queue.unshift({ kind: 'event', id: e }); } });
  S.note = { title: `You reach ${PLACES[to].name}`, lines }; chron(S, `To ${PLACES[to].name}. ${plain(lines)}`); advance(S); return true; }
function salve(S) { if (busy(S) || !S.me.salve || S.me.body >= S.me.max) return false; S.me.salve--; const lines = apply(S, { body: SALVE }); S.note = { title: 'A pot of salve', lines }; return true; }
// walk away from a commitment: you get what its terms give for the weeks done
function walk(S) { if (busy(S) || !S.bound) return false; const b = S.bound, D = bondDef(S), lines = [{ say: `You walk away after ${plural(b.n, 'week')}.` }]; sub(S, () => apply(S, D.quit ? D.quit(b.n) : {}, lines));
  if (D.rests) S.rest[b.at + ':' + D.id] = S.week + D.rests; S.bound = null; S.plan[0] = S.plan[1]; S.plan[1] = null; S.note = { title: b.name, lines }; chron(S, `${b.name}: ${plain(lines)}`); advance(S); return true; }

// ---- the week ends: what was planned is settled in order, then the world moves
function endWeek(S, auto) { if (busy(S)) return false; S.auto = !!auto; S.report = { from: S.week, entries: [] }; S.note = null; enqueue(S); advance(S); return true; }
function enqueue(S) { const isRoad = i => S.plan[i].key.startsWith('r:') ? 1 : 0, order = [0, 1].filter(i => S.plan[i]).sort((a, b) => isRoad(a) - isRoad(b)); for (const i of order) S.queue.push({ kind: 'step', run: 'deed', slot: i }); S.queue.push({ kind: 'step', run: 'turn' }); }
const entry = (S, title, more) => { const E = Object.assign({ w: S.week, title, lines: [] }, more); S.report.entries.push(E); return E; };
function incident(S, D, E) { if (!D.turns) return; let r = rand(S); for (const [p, fx] of D.turns) { if (r < p) { apply(S, fx, E.lines); return; } r -= p; } }

function resolve(S, slot) { const p = S.plan[slot]; if (!p) return; const E = entry(S, p.name, { slot }); S.did++; S.cause = p.name.toLowerCase();
  if (slot === 1) { S.me.body -= STRAIN; E.lines.push({ say: 'You push yourself.' }, { k: 'body', n: -STRAIN }); if (S.me.body <= 0) return; }
  if (p.bond) return bondWeek(S, E);
  if (p.key.startsWith('r:')) return journey(S, p.key.slice(2), E);
  const f = find(S, p.key); if (!f || raided(S) || shut(S)) { E.grade = 'lose'; E.lines.push({ say: f ? 'Nothing is open.' : 'The chance is gone.' }); S.me.coin += p.cost || 0; return; }
  const { D, o } = f, W = D.ways && p.way != null ? D.ways[p.way] : null; mark(S, limKey(S, D, o), D.limit); if (o) S.offers[S.at].splice(S.offers[S.at].indexOf(o), 1);
  if (W) E.title = `${p.name}: ${W.label.toLowerCase()}`;
  if (D.kind === 'bond') { S.bound = { key: p.key, id: D.id, at: S.at, n: 0, name: p.name }; return bondWeek(S, E); }
  if (D.foe) { const foe = fn(D.foe, S); E.kind = 'fight'; E.lines.push({ say: `You face ${FOES[foe.foe].name}.` }); S.queue.push({ kind: 'fight', foe: foe.foe, lvl: foe.lvl || 0, ctx: foe.ctx }); return; }
  const C = W && W.attr ? W : fn(D.check, S);
  if (C) { Object.assign(E, throwDice(S, C, p.push)); apply(S, C[E.grade], E.lines); } else { apply(S, W ? W.fx : D.fx, E.lines); incident(S, D, E); }
  chron(S, `${E.title}. ${E.grade ? GRADE[E.grade] + ' ' : ''}${plain(E.lines)}`); }
function bondWeek(S, E) { const b = S.bound, D = bondDef(S); E.kind = 'bond';
  if (raided(S)) { E.title = b.name; E.lines.push({ say: 'The reavers hold the street. Nothing is done this week.' }); return; }
  b.n++; if (D.board) S.fed = true; E.title = D.weeks ? `${b.name} · week ${b.n} of ${D.weeks}` : `${b.name} · week ${b.n}`;
  if (D.each) apply(S, D.each, E.lines); incident(S, D, E);
  if (D.weeks ? b.n >= D.weeks : D.till(S) || b.n >= 10 || S.me.coin <= 0) { E.done = true; E.lines.push({ say: D.doneText || 'It is done.' }); apply(S, D.done, E.lines); if (D.rests) S.rest[b.at + ':' + D.id] = S.week + 1 + D.rests; S.bound = null; }
  chron(S, `${E.title}. ${plain(E.lines)}`); }
function journey(S, to, E) { const w = way(S, S.at, to); E.kind = 'road'; if (!w || w.closed) { E.grade = 'lose'; E.lines.push({ say: w ? w.closed : 'There is no road.' }); return; }
  if (w.body) apply(S, { body: -w.body, say: 'Snow to the knee.' }, E.lines);
  arrive(S, to, E.lines); E.title = `The long road to ${PLACES[to].name}`; if (rand(S) < .45) { const e = draw(S, 'road'); if (e) S.queue.unshift({ kind: 'event', id: e }); }
  chron(S, `To ${PLACES[to].name}. ${plain(E.lines)}`); }

function turn(S) { const m = S.me, r = S.reavers, E = entry(S, 'The week turns', { turn: true }), L = E.lines;
  if (!S.did) { if (PLACES[S.at].roof && !raided(S)) { const was = m.body; m.body = Math.min(m.max, m.body + IDLE); L.push({ say: 'An idle week.' }); if (m.body > was) L.push({ k: 'body', n: m.body - was }); } else L.push({ say: raided(S) ? 'A week in hiding does you no good.' : 'No roof at Cairn Hollow. The idle week does you no good.' }); }
  if (m.holding) { m.coin += 4; L.push({ say: 'The tollhouse pays.' }, { k: 'coin', n: 4 }); }
  const need = (S.fed ? 0 : bread(S)) + keepOf(S); if (S.fed) L.push({ say: 'Your work feeds you.' }); if (!need) {} else if (m.coin >= need) { m.coin -= need; L.push({ say: S.fed ? 'Your companions eat.' : 'Bread and a roof.' }, { k: 'coin', n: -need }); } else { L.push({ say: 'You cannot pay for bread.' }); if (m.coin) L.push({ k: 'coin', n: -m.coin }); m.coin = 0; m.body -= 3; L.push({ k: 'body', n: -3 }); S.cause = 'starved'; }
  if (m.body <= 0) { S.auto = false; S.queue.push({ kind: 'report' }); return; }
  S.jobs = S.jobs.filter(j => { if (j.by > S.week) return true; apply(S, j.lapse, L); return false; });
  S.week++; S.did = 0; S.moved = false; S.fed = false; S.plan = [S.bound ? { bond: true, key: S.bound.key, name: S.bound.name } : null, null]; E.next = S.week;
  if (woy(S) === 1) { E.year = year(S); L.push({ say: `Year ${year(S)} begins. Everything costs a little more.` }); }
  else if ((S.week - 1) % SEASON === 0) L.push({ say: `${SEASONS[season(S)]} begins.` });
  for (const d of DATES) if (d.start && d.from === woy(S)) L.push({ say: d.start });
  if (r.alive) { r.lvl = 2 + Math.floor((S.week - 1) / SEASON) + r.broken; r.cur = r.plan.shift(); r.plan.push(stepR(S, r.plan[0])); if ((S.week - 1) % SEASON === 0) L.push({ say: 'The reavers have grown bolder.' }); }
  else if (S.week >= r.back) { const far = rand(S) < .5; r.alive = true; r.cur = { i: far ? 4 : 0, dir: far ? -1 : 1 }; r.plan = [stepR(S, r.cur)]; r.plan.push(stepR(S, r.plan[0])); r.lvl = 2 + Math.floor((S.week - 1) / SEASON) + r.broken; L.push({ say: 'A new band has come up the river, and it is worse than the last.' }); }
  stock(S); chron(S, `Week ${S.week}. ${plain(L)}`);
  const stop = [];
  if (!S.debt.paid && S.week > S.debt.due && S.debt.called !== S.debt.due) { S.debt.called = S.debt.due; stop.push({ kind: 'event', id: 'overdue' }); }
  if (raided(S)) stop.push({ kind: 'event', id: 'reavers' }); else if (rand(S) < .3) { const e = draw(S, 'week'); if (e) stop.push({ kind: 'event', id: e }); }
  const warn = r.alive && LINE[r.plan[0].i] === S.at;
  if (S.auto && S.bound && !stop.length && !warn) { enqueue(S); return; }
  if (S.auto && S.bound && warn) L.push({ say: 'The reavers will be here next week.' });
  S.auto = false; S.queue.push({ kind: 'report' }, ...stop); }

// whatever is on the table, made ready to show
function table(S) { const m = S.modal; if (!m) return null;
  if (m.kind === 'event') { const E = EVENTS[m.id]; return { kind: 'event', title: E.title, text: E.text, art: E.art, who: E.who, foe: E.foe, lvl: E.foe === 'reavers' ? S.reavers.lvl : E.foe === 'creditor' || !E.foe ? 0 : year(S),
    options: E.options.map(O => { const ok = !O.need || O.need(S), c = fn(O.check, S); return { label: O.label, off: ok ? null : `Needs ${fn(O.needText, S)}`, gains: c ? null : describe(S, O.fx),
      check: c ? { attr: c.attr, have: S.me.attr[c.attr], target: c.target, odds: odds(S, c.attr, c.target, false, !!c.half), win: describe(S, c.win), half: c.half ? describe(S, c.half) : null, lose: describe(S, c.lose) } : null }; }) }; }
  if (m.kind === 'check') { const C = checkSpec(S); return { kind: 'check', title: C.title, from: C.from, attr: C.attr, target: C.target, have: S.me.attr[C.attr], push: m.push, canPush: m.push || S.me.nerve > 0, odds: odds(S, C.attr, C.target, m.push, !!C.half),
    win: describe(S, C.win), half: C.half ? describe(S, C.half) : null, lose: describe(S, C.lose), cost: C.D ? fn(C.D.cost, S) || 0 : 0 }; }
  if (m.kind === 'report') return { kind: 'report', from: S.report.from, entries: S.report.entries };
  return m; }

// ---- the fight, passed through, and what follows it
function settle(S) { const F = S.fight; if (!F || !F.done) return; const how = F.done, K = FOES[F.foe.id], sp = SPOILS[S.ctx] || {}, last = F.last.slice(-3); S.fight = null; S.ctx = null;
  if (how === 'dead') return die(S, `Killed by ${K.name} in week ${S.week}.`);
  const lines = sub(S, () => { const l = apply(S, how === 'yield' ? sp.yield || {} : sp.win || {}); if (how === 'broke') apply(S, { nerve: 1, say: 'You let it end there.' }, l); return l; });
  chron(S, `${K.end[how] || K.end.slain} ${plain(lines)}`); result(S, K.end[how] || K.end.slain, lines, { who: F.foe.id, last }); }
function card(S, uid) { const ok = Fight.play(S, uid); settle(S); return ok; }
function nerve(S) { return Fight.nerve(S); }
function endRound(S) { const ok = Fight.endRound(S); settle(S); return ok; }
function yieldFight(S) { const ok = Fight.yieldNow(S); settle(S); return ok; }

const title = n => n >= 40 ? 'The March will remember you' : n >= 25 ? 'Sung of, badly' : n >= 15 ? 'Spoken of at Greywatch' : n >= 8 ? 'A name on the salt road' : n >= 3 ? 'Known in Harrow' : 'Nobody in particular';

const api = { YEAR, SEASON, HORIZON, IDLE, STRAIN, PUSH, SALVE, SEASONS, ATTRS, SLOTS, HEROES, ITEMS, PLACES, ROADS, LINE, ACTS, COMPS, CLOCKS, EVENTS, RUMORS, DATES, GRADE,
  woy, year, season, on, next, master, passShut, raided, shut, upkeep, bread, boarded, nerveMax, odds, describe, word, plain, known, title, busy, way,
  start, places, roads, calendar, actions, routes, plans, table, plan, unplan, steel, act, push, back, roll, choose, travel, salve, walk, endWeek, card, nerve, endRound, yieldFight };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.World = api;
})(typeof self !== 'undefined' ? self : this);
