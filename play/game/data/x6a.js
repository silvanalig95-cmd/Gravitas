// Gravitas: the people and things of the Journey in the Gauntlet (expansion 6, part A), as lists and words. The rules are in play/game/x6a.js, the chapter for readers is in design/gauntlet/GAUNTLET.md.
// Nothing of the Journey is copied here. Strangers, days, people of the road, pursuers, followers, gear, and keepers are read from their own lists (D.strangers.STRANGERS, D.days.DAYS …), so that whoever is new there is met here too.
// What this file holds is only what has to be said or done another way where there is no map:
//   TURNS    THE ONE TABLE OF TRANSLATIONS: an effect that needs the map, and what it does here. It is used for strangers, days, people, keepers, services, events, and doors alike
//   KIT      the same for what gear, followers, and traits do all the time: the line on the piece, and what it says here
//   TEMPERS, MEMORIES   the tempers and memories of the keepers that were only for the map
//   DAYS     words of a town's day that speak of more than one market
//   ASKS     what the people of the road ask, where their list (data/wanderers.js) leaves it to the code
//   HUNT     the pursuers: how the cause is told, and how somebody who takes no coin can be talked to
//   OUT      what stays out of the Gauntlet, with the reason. full-set.test.js reads it: whatever is neither met nor named here fails
(function (root) { 'use strict';
const s1 = n => n > 0 ? '+' + n : '' + n;

const RULES = {
  favour: [0, 30, 50],                         // what 1 and 2 points of a realm's favour take off every price of one market or keeper, in hundredths. A point lost makes them as much dearer
  fame: { n: 2, fear: 4, guard: 6 },           // 1 point of Renown: in so many of your next fights the enemy starts with this much Fear. A point lost: with this much Guard
  day: n => 4 + 2 * n,                         // a day that passes: the Guard the lord of this stretch gains
  flood: .12,                                  // the part of a lord's Health that the water, or a company you paid, takes before the fight
  kit: { rough: 3, clear: 3, watch: 2.5 },     // a sure foot: Guard at the start of a fight. Nobody stops you: Fear of the first enemy of a stretch. A watch: so many points of camp risk are 1 Health at a rest
  swims: 2,                                    // for each crossing so many steps of the road without a fight
  // ---- how often ----
  day1: .54,                                    // how often a market has a day of its own
  beside: .9, place: { event: .4, doors: .3, stall: .5, job: .34 },   // how often somebody stands beside a market without an offer of the day, and takes the place of another step of the road
  who: { stranger: 6, person: 3.4, join: .8, post: .7, seat: 1.5, parting: 1.5, name: .6 },   // who it is. The seat of a lord, and what stands where you left the land, only in the stretch after the one you beat them in, a name only once you have one
  again: .75, wait: 1,                         // how often somebody who remembers you comes first, and how many stretches lie between at least
  sizes: [['village', 4], ['town', 4], ['city', 2]], state: .18,   // what kind of place a market stands in, and how often a state of the land (war, fever, hunger, a fair) can be seen in its day
  hire: 2.6, load: .3, pardon: 26,                         // how much oftener than on the map somebody is for hire at a keeper's, how often a trader has a load to sell, and what a pardon costs at a shrine while somebody is after you
  ride: { guard: n => 4 + 2 * n, hits: 3, coin: n => 4 + n, heal: 4, nerve: 3 },   // going a way together with somebody: the Guard of whoever saw you coming, what your company deals each round, and what you get for it
  back: { more: 1.5, least: 10 },              // what you took from somebody has to be paid back so much dearer
  join: [8, 16, 30, 46], ask: 4,               // what somebody asks who wants to come along, by rarity. And for what he has seen
  hunt: { p: { lord: .04, kin: .035, rival: .3, foul: .07, church: .2, promise: .2, grave: .25 }, after: [1, 2], apart: 2, trophy: 1 },   // how often a deed sends somebody after you, in how many stretches they come, and how many stretches lie between two of them
};
const PRICE = (pct, here) => `_At ${here ? 'this market' : 'your next market or keeper'}:_ every price [${s1(pct)}!]%`;
const FAME = n => n > 0 ? `_Your next [${RULES.fame.n * n}] fights:_ the enemy starts with [${RULES.fame.fear}] **Fear**` : `_Your next [${-RULES.fame.n * n}] fights:_ the enemy starts with [${RULES.fame.guard}] **Guard**`;
const SEE = a => a.lord ? 'You are told how the lord of this stretch fights' : a.steps > 1 ? 'You see what waits at the hidden steps of this stretch and of the next' : 'You see what waits at the hidden steps of this stretch';
const law = (e, id) => e[0] === 'law' && e[1] === id, pct = n => (n > 0 ? -1 : 1) * RULES.favour[Math.min(2, Math.abs(n))];
const LOADS = { grain: 'Grain', physic: 'Physic', arms: 'Arms' };
const sight = a => ['lord', 'fights', 'fight'].includes((a || {}).kind) ? { lord: true } : { steps: ((a || {}).n || 1) > 2 ? 2 : 1 };

// ==== THE TABLE OF TRANSLATIONS ====
// is(e): the effect this row is about · to(e, c): the effects in its place (c.here: you stand at a market) · line: the words of it in a text · say(e, c): the words here · was, now: both in a sentence, for the readers of EFFECTS.md and for the check
const TURNS = [
  { id: 'sites', was: 'Sites of the map are shown', now: 'The hidden steps of this stretch are shown, and those of the next from 3 sites on. Seats of lords, and sites held by enemies: you are told how the lord of this stretch fights', is: e => e[0] === 'reveal',
    to: e => [['g6see', sight(e[1])]], line: /^[^\n]*(?:sites?|crossings?|seats of lords)[^\n]* shown on the map$(?:\nYou are told what they hold)?/m, say: e => SEE(sight(e[1])) },
  { id: 'news', was: 'You carry fresh news', now: 'The hidden steps of this stretch are shown', is: e => law(e, 'knews'), to: () => [['g6see', { steps: 1 }]], line: /^You carry fresh \*\*News\*\*$/m, say: () => SEE({ steps: 1 }) },
  { id: 'favour', was: 'The favour of a realm rises or falls', now: 'Every price at one market or keeper is 30% lower for 1 point, and 50% lower for 2. At a market it is this one, else the next. For a point lost every price at the next one is 30% higher', is: e => law(e, 'kfavour'),
    to: (e, c) => [['g6price', { pct: pct(e[2]), here: !!c.here && e[2] > 0 }]], line: /^(> )?(?:Your |your )?\*\*Favour\*\* with this realm (?:\[[+-]\d\]|(?:falls|rises) by 1)$/m, say: (e, c) => PRICE(pct(e[2]), c.here && e[2] > 0), inner: /your \*\*Favour\*\* with this realm \[[+-]\d\]/ },
  { id: 'word', was: 'Every keeper of this town asks less today', now: 'Every price at this market is lower, or at the next one', is: e => law(e, 'kword'), to: (e, c) => [['g6price', { pct: -e[2], here: !!c.here }]], line: /^Every keeper in this town asks \[\d+\]% less today$/m, say: (e, c) => PRICE(-e[2], c.here) },
  { id: 'renown', was: 'Your Renown rises or falls', now: 'In your next 2 fights for each point, the enemy starts with 4 Fear. For a point lost, the enemy starts with 6 Guard', is: e => law(e, 'krenown'), to: e => [['g6name', e[2]]], line: /^(?:Your )?\*\*Renown\*\* \[[+-]\d\]$/m, say: e => FAME(e[2]) },
  { id: 'load', was: 'A load of goods to carry', now: 'The same load: a card in your deck. It can be used up in a fight, sold to a trader, or brought to a keeper who asks for it', is: e => law(e, 'hload'), to: e => [['card', 'load_' + e[2]]], line: /^A load of \*\*\w+\*\*$/m, say: e => `**A Load of ${LOADS[e[2]]}** in your deck` },
  { id: 'salt', was: 'No Dread is added to your deck until you have left the next land', now: 'No Dread is added to your deck until you have beaten a lord', is: e => e[0] === 'carry' && e[1] === 'noDread', to: () => [['g6salt']], line: /^\*\*Dread\*\* is not added to your deck until you have left the next land you enter$/m, say: () => 'No **Dread** is added to your deck until you have beaten the next lord' },
  { id: 'gate', was: 'The next enemy that bars your way lets you pass', now: 'The enemy in your next fight plays no card in round 1', is: e => e[0] === 'carry' && e[1] === 'noGate', to: () => [['carry', 'gateIdle', true]], line: /^The guard of the next crossing lets you pass without a fight$/m, say: () => '_Your next fight:_ the enemy plays no card in round 1' },
  { id: 'days', was: 'Days pass', now: 'The lord of this stretch gains Guard for the last fight: 4, and 2 more for each stretch', is: e => law(e, 'p4wait'), to: () => [['g6day', 1]], line: /^You stay (?:for )?\[\d+\] days?$/m, say: (e, c) => `The lord of this stretch starts the fight with [${RULES.day(c.n || 1)}] **Guard** more` },
  { id: 'behind', was: 'Whoever is after you falls days behind', now: 'Whoever is after you goes home', is: e => law(e, 'kbehind'), to: () => [['g6home']], line: /^Whoever is after you falls \[\d+\] days? behind$/m, say: () => 'Whoever is after you goes home' },
  { id: 'anotherlaw', was: 'The other law of the land holds', now: 'The lord of this stretch starts the fight with less Health', is: e => e[0] === 'w4law', to: () => [['g6lord', { part: RULES.flood, why: 'The water was here first' }]], line: /^The other law of this land holds from now on$/m, say: () => 'The lord of this stretch starts the last fight with [12]% less **Health**' },
  // three of the partings of the lands (run.js, LAND: parting), whose effects ask for the land they belong to
  { id: 'closing', was: 'A shop opens with 3 things at half price', now: 'Every price at the next market or keeper is 50% lower', is: e => law(e, 'closing'), to: () => [['g6price', { pct: -RULES.favour[2], here: false }]], line: /^A shop opens with 3 things at half price\.$/, say: () => PRICE(-RULES.favour[2]) },
  { id: 'milestone', was: 'You leave a card under the stone and take one of those there', now: 'The same', is: e => law(e, 'swap') && Array.isArray(e[2]), to: e => [['g6pay', { then: [['cards', { ids: e[2].map(c => c.id), n: e[2].length, title: 'Under the milestone' }]], title: 'Leave one under the stone' }]], line: /^A Burden cannot be left here\.$/, say: () => 'A **Burden** cannot be left here', own: true },   // own: its tiles say all of it, and those the offer brought are left out
  { id: 'lots', was: 'The lots of a garrison are drawn', now: 'The same', is: e => law(e, 'lots'), to: e => [['g6left', e[1], e[2]]], line: /^$/, say: () => '', own: true },
  { id: 'harness', was: 'You may take all 3 pieces of a harness', now: 'You may take 1 of the 3', is: e => law(e, 'harness'), to: e => [['gears', { n: (e[2] || []).length, ids: e[2], title: 'The victor’s harness' }]], line: /^$/, say: () => '', own: true },
];
// What is paid, and what opens an offer. These stand in keepers.js (toRoad), which did them before this table: they are named here so that the whole of it can be read in one place
const PAYS = [
  { id: 'news', was: 'Paid with fresh news', now: 'Costs 1 Nerve: you tell what you have seen' }, { id: 'errand', was: 'Paid with a promise: an errand of the town', now: 'A promise about your next fight. Broken, it adds 1 Guilt to your deck' },
  { id: 'load', was: 'Paid with a load of goods', now: 'The same. The offer is there when you carry such a load' }, { id: 'free', was: 'Costs nothing while the realm favours you', now: 'Costs nothing while you carry a job' } ];

// ---- what gear, followers, and traits do all the time ----
// kit: the key the rule goes by · of: the words, as a pattern · say: what stands there here (null: the line is left out)
const heals = n => Math.max(1, Math.round(n / RULES.kit.watch)), SURE = `_At the start of every fight:_ **Guard** [+${RULES.kit.rough}]`;
const KIT = [
  { id: 'watch', was: 'The risk of an attack in camp is lower or higher', now: 'A rest in camp heals more Health, or less', of: /^(?:\*\*Camp\*\* risk each night|Risk of an attack each night in camp) \[([+-]\d+)!\]%$/gm, say: (_, n) => `_When you rest in camp:_ **Health** [${n < 0 ? '+' + heals(-n) : '-' + heals(+n)}]` },
  { id: 'watch', was: 'The same, in the wish of a follower', now: 'The same', of: /each night in camp heals \[(\d+)\] more Health, and the risk of an attack in camp is \[-(\d+)!\]% each night/g, say: (_, a, b) => `a rest in camp heals [${+a + heals(+b)}] more Health` },
  { id: 'rough', was: 'Paths, fords, and passes take a day fewer', now: 'You start every fight with 3 Guard', of: /^A path, a ford or a pass of 2 days or more takes \[1\] day fewer$/gm, say: () => SURE },
  { id: 'days', was: 'Ways over land take a day fewer', now: 'You draw 1 card more in round 1 of the fight with a lord', of: /^Every way over land of 2 days or more takes \[1\] day fewer$/gm, say: () => '_First round of a fight against the lord of a land:_ you draw [1] card more' },
  { id: 'swift', was: 'Every way takes 1 day', now: 'You draw 1 card more in round 1 of every fight', of: /^Every way takes \[1\] day$/gm, say: () => '_First round of every fight:_ you draw [1] card more' },
  { id: 'noToll', was: 'No toll at a crossing', now: 'The first enemy of each stretch starts with 3 Fear', of: /^You pay no toll at a crossing$/gm, say: () => `_In the first fight of each stretch:_ the enemy starts with [${RULES.kit.clear}] **Fear**` },
  { id: 'named', was: 'Coin when the favour of a realm rises', now: 'Coin when you keep a job or a promise', of: /^_When your \*\*Favour\*\* with a realm rises:_/gm, say: () => '_When you have kept a job or a promise:_' },
  { id: 'light', was: 'You carry a light', now: 'You see what waits at the next hidden step of the road', of: /^You (?:carry|have) a light(, and it uses no gear slot)?$/gm, say: () => 'You see what waits at the next hidden step of the road' },
  { id: 'light', was: 'The law of a mine', now: 'Left out: that law does not hold here', of: /^_In a mine:_ the cards of the lord of the land are not hidden from you$/gm, say: () => null },
  { id: 'guide', was: 'You can go off the road', now: 'You see what waits at the next hidden step of the road', of: /^You can go \*\*off the road\*\* without Wits\nOff the road takes no day more than the road$/gm, say: () => 'You see what waits at the next hidden step of the road' },
  { id: 'knows', was: 'You know the kind of every site near you', now: 'You see what waits at every hidden step of the road', of: /^You know the kind of every site within \[?\d\]? moves of you$/gm, say: () => 'You see what waits at every hidden step of the road' },
  { id: 'town', was: 'Something for you when you first enter a town', now: 'The same when you come to a market', of: /^_The first time you (?:enter a village, a town or a city|come into a town):_/gm, say: () => '_Each time you come to a market:_' },
  { id: 'town', was: 'You are told of sites there', now: 'The hidden steps of this stretch are shown', of: /^> You are told the kind of \[2\] more unknown sites$/gm, say: () => '> You see what waits at the hidden steps of this stretch' },
  { id: 'town', was: 'He grows with the towns you enter', now: 'He grows with the markets you come to', of: /^_After the 4th such place you enter with him:_/gm, say: () => '_After the 4th market you come to with him:_' },
  { id: 'wet', was: 'Fen-Water for every ford, ferry, and bridge', now: 'Fen-Water at the start of each stretch', of: /^_Each time you travel over a ford, a ferry or a bridge:_/gm, say: () => '_At the start of each stretch:_' },
  { id: 'swims', was: 'After 3 crossings he brings something up', now: 'After 6 steps of the road without a fight', of: /^_The (\d)rd time you travel over a ford, a ferry or a bridge with him:_/gm, say: (_, n) => `_After [${n * RULES.swims}] steps of the road without a fight with him:_` },
  { id: 'noCamp', was: 'You cannot make camp', now: 'You cannot rest in camp. The other things can be done there', of: /^You cannot make camp$/gm, say: () => 'You cannot rest in camp' },
  { id: 'hostage', was: 'The favour of the realm falls when he joins you', now: 'Every price at the next market or keeper is 30% higher', of: /^_When he joins you:_ your \*\*Favour\*\* with the realm you stand in falls by 1$/gm, say: () => `_When he joins you:_ every price at your next market or keeper is [+${RULES.favour[1]}!]%` },
  { id: 'city', was: 'She goes home after the first lord you fight', now: 'After the third', of: /^_You fight a lord before that:_ she goes home after the fight$/gm, say: () => '_You fight [3] lords before that:_ she goes home after the fight' },
  { id: 'city', was: 'A city you enter with her', now: 'A market of a city', of: /^_You enter a city with her:_/gm, say: () => '_You come to the market of a city with her:_' },
];

// ---- the tempers that were only for the map ----
const TEMPERS = {
  proud: { text: 'Asks [10]% less. Each visit without a purchase adds [10]%, [30]% at most.' },
  drinker: { text: 'The price is different every time, up to [40]% less or more.' },
  loyal: { most: 3, text: '[10]% less for each job or promise you have kept, and [10]% more for each you have lost, [30]% at most.' },
  unimpressed: { text: 'Sells only [2] things until you have beaten [3] lords, then everything [20]% less.' },
  grieving: { text: 'Gives you [1] thing for nothing, and sells nothing else.' },
  smuggler: { text: 'Wares are [1] rarity better. Each makes whoever comes after you [1] level stronger.' },
  'p4-patient': { text: 'Asks [15]% more. Each visit without a purchase takes [15]% off, down to [30]% less.' },
  'p4-obliging': { text: 'You pay half now and half at the next market or keeper. If you cannot, you get a **Debt**.' },
  'p4-vain': { each: 10, most: 40, text: '[10]% less for each lord you have beaten, [40]% at most.' },
  'p4-unhurried': { wins: 2, text: 'Half the price, if it comes to you after [2] more won fights.' },
};
// what a keeper remembers of you, where it asked for a town. lost: whoever you hired there is no longer with you · helped: a promise to this keeper that you kept · lord: a lord you have beaten since · nothing: as on the map
const MEMORIES = {
  'p4-lost': { text: 'The first thing you buy here costs [25]% more. Then it is forgiven.' },
  'p4-helped': { text: '[1] thing of up to [12] **coin** costs nothing, once.' },
  'p4-lord': { text: 'With the first thing you buy, the hidden steps of this stretch are shown.' },
  'p4-nothing': { text: 'What only this keeper sells, you get after you have bought something else.' },
};
// ---- days whose rule speaks of a town with more than one door ----
const DAYS = {
  'candle-sale': { does: 'The first thing you buy at this market costs [30]% less.' },
  'p4-early-bell': { does: 'Everything here costs [15]% less today. You can buy [2] things, and healing is not counted.' },
};

// ---- the people of the road: what data/wanderers.js leaves to the code of the map (wanderers.js, MAKE and done). Everything else is read from the ask itself: its price, what it gives, whether it is Foul, whom it leads you to fight ----
// Each: (c) => what is added to the offer, in the words of the Journey: they go through the table above like everything else. c: { S, n, grade, r (dice), price(n), pays }
const gives = (id, text, sym, tag, more) => [Object.assign({ k: 'law', id, text, sym, tag }, more)];
const ASKS = {
  'toll.pay': c => ({ price: Math.min(14, Math.max(6, Math.round(c.S.me.coin * .1))), flat: true }),
  'toll.rob': c => ({ win: [['coin', 20 + 8 * c.grade]] }),
  'relic.kneel': () => ({ need: { burden: 'any' }, fx: [['remove', { n: 1, burden: 'only' }]] }),
  'company.hire': () => ({ fx: [['law', 'kprep', { n: 4, terms: { allyHits: 4 } }]], gives: gives('kprep', 'In each of your next 4 fights an ally deals 4 damage to the enemy at the end of each round, while you have half your Health or more.', 'companion', 'An ally, 4 fights') }),
  'company.buy': () => ({ fx: [['g6lord', { part: RULES.flood, why: 'The company was here before you' }]], plain: true }),
  'company.drill': () => ({ fx: [['upgrade', { n: 1, type: 'attack' }]] }),
  'physic.treat': c => c.S.me.deck.some(x => x.id === 'wound') ? { fx: [['mend', 'wound', 1]] } : {},
  'judge.charge': () => ({ fx: [['law', 'kprep', { n: 1, terms: { wounds: 16 } }]], gives: gives('kprep', 'The enemy in your next fight starts with 16 less Health.', 'w-judge', 'Next enemy: Health\u00a0−16') }),
  'judge.clear': c => c.hunted ? { fx: [['g6home']] } : {},
  'judge.warrant': () => ({ job: 1.6 }), 'rider.letter': () => ({ job: 1.7 }),
  'hangman.rope': () => ({ fx: [['law', 'kprep', { n: 3, terms: { fear: 5 } }]], gives: gives('kprep', 'In each of your next 3 fights the enemy starts with 5 Fear.', 'fear', 'Next 3 enemies: Fear\u00a05') }),
  'hangman.cut': c => c.join ? { need: { room: true }, fx: [['follower', c.join]] } : null,
  'pedlar.ware': c => c.gear ? { price: Math.round(c.cost(c.gear) * .85), fx: [['gear', c.gear]] } : null,
  'pedlar.hold': null,
  'pedlar.card': () => ({ fx: [['cards', { n: 3, tier: [1, 2], title: 'Off the pack' }]] }),
  'pedlar.leave': () => ({ fx: [['remove', { n: 1 }]] }),
  'players.play': () => ({}),
  'players.story': c => ({ off: c.won < 3 ? 'Nobody knows you yet. Win 3 fights first.' : null }),
  'widow.ask': () => ({ need: { body: 5 }, fx: [['body', -5]], note: 'You look for his belt among the dead. If you meet her again, she pays you for what you found' }),
  'widow.truth': c => c.asked ? {} : null,
  'widow.lie': () => ({}),
  'rider.news': () => ({ fx: [['g6see', { steps: 2 }], ['g6see', { lord: true }]] }),
  'rider.bag': () => ({}),
  'drover.ox': () => ({}), 'drover.mule': () => ({}),
  'crow.pile': c => ({ fx: [['gears', { n: 3, tier: [1, c.grade > 2 ? 3 : 2], title: 'What the dead left' }]] }),
  'crow.seen': () => ({ fx: [['reveal', { n: 3, kind: 'fight' }]] }),
  'crow.drive': () => ({ fx: [['gears', { n: 2, tier: [0, 2], title: 'What was in the sack' }]] }),
  'crown.lend': c => ({ fx: [['law', 'klater', { n: 6, fx: [['chance', .6, [['coin', c.pays]], [['say', 'The crown was pawned, and so was your coin.']]]] }]], gives: gives('klater', `After you have won 6 more fights, he is king in 60 of 100 cases and pays you ${c.pays} coin. Else the coin is lost.`, 'coin', `60%: ${c.pays} coin`) }),
  'harper.song': () => ({ fx: [['g6see', { lord: true }], ['g6lord', { foresee: 2, why: 'The song of this lord' }]] }),
  'harper.verse': c => c.verses.length ? { fx: [['cards', { ids: c.verses, n: c.verses.length, title: 'The low verse' }]] } : null,
  'harper.fire': () => ({ day: true }),
  'fled.child': () => ({ need: { room: true } }), 'hunt.hound': () => ({ need: { room: true } }),
  'hunt.hunt': c => ({ terms: { allyHits: 4 }, win: [['coin', 8 + 4 * c.grade]] }),
  'hunt.track': () => ({ day: true, fx: [['reveal', { n: 6 }]] }),
  'clerk.name': () => ({ foul: true, fx: [['burden', 'guilt', 1]] }),
  'clerk.answer': () => ({ plain: true, fx: [['test', 'will', 4, [['law', 'kfavour', 1]], [['nerve', -2], ['law', 'kfavour', 1]]]], need: { nerve: 2 } }),
  'clerk.burn': () => ({}),
  'bridge.stone': () => ({ fx: [['carry', 'noGate', true]] }),
  'bridge.way': () => ({ fx: [['reveal', { n: 5 }]] }),
};
// the second meeting: how somebody greets you whom you helped or wronged. {past} is what you did, in the words of the list ("You paid Pertel your share.")
const AGAIN = {
  good: { from: 'Somebody you know', text: 'You {past}. It has not been forgotten.', note: 'One thing costs you nothing today' },
  bad: { from: 'Somebody you have wronged', text: 'You {past}. {By} has not come alone this time.' },
  pay: { name: 'Pay it back, and more', did: 'It is counted in front of everybody.' }, bear: { name: 'Say that you did it', did: 'Nobody hits you. They look at you until you go.' }, fight: { name: 'Fight' },
};
const JOIN = { from: 'Somebody who wants to come along', take: 'Take {name} along', ask: 'Ask what is ahead' };
// four things of the map's places that stand on the road here: the words that the lists of the Journey (data/realms.js, data/deeds.js, the partings of run.js) do not have. as: the parting of a ferry and of a mine counts what the law of the land took from you. That law does not hold here, so it is the one of their second law
const PLACES = { post: { from: 'You cannot walk around them', sign: ['Wardens on the road', 'A rope across the road. You cannot walk around it.'] }, seat: { sign: ['The seat is empty', 'You choose who gets the land whose lord you have beaten.'], names: { crown: 'To the crown', rival: 'To the crown’s rival' } }, parting: { sign: ['The land you left', 'One last choice in the land whose lord you have beaten.'], from: 'When you left {at}', as: { ferry: 'ferry-2', mine: 'mine-2' }, texts: { 'market-town': 'The lord of the market is beaten, and the market is closing. What was not sold today is sold cheap further on.' } /* where its own words tell of something that is different here */, of: { 'fallen-hall': 'revenant-knight' } /* its words name the lord: with another lord there is no last choice */ }, name: { sign: ['They have heard of you', 'Somebody has been told what you did.'], refuse: 'Refuse', refused: 'It will be told, and not in your favour.', went: 'You are seen off as far as the last house.' } };
const TWO = { title: 'Two on the road', text: 'You have time for one of them.' };   // two strangers who each have one thing to offer

// ---- the pursuers ----
// how the cause is told here: no day is counted, and the land is a stretch. {foe}, {at}, {did} are filled in
const HUNT = {
  causes: { kin: 'You killed {foe} at {at}.', lord: 'You killed {foe}, who held {at}.', rival: 'You killed {foe} at {at}.', foul: 'You were seen at {at}: “{did}”.', church: 'You have sinned against the church at {at}: “{did}”.', cloth: 'You killed {foe} at {at}.', promise: 'You gave your word at {at}, and broke it: {did}.', debt: 'You did not pay {did} at {at}.', grave: 'You disturbed the dead at {at}: “{did}”.' },
  as: { cloth: 'church', debt: 'promise', choice: 'foul' },   // a cause that counts as another (ways.js: CAUSES, as)
  told: '{cause} {word}', rule: '{By} comes for you, in the next stretch or the one after it.',
  grave: /\bgraves?\b|coffin|tomb\b|barrow|stone.clothes/i,      // an option that lays hands on the dead
  church: /relic|saint|altar|church|chapel|shrine|priest|preach|pilgrim/i,
  paid: { said: '{By} counts it, and counts it again, and goes home.' }, knelt: { name: 'Kneel, and be beaten', said: '{By} helps you up at the end, and goes home.' }, rest: { name: 'Put him to rest again', said: 'It takes until morning. Then the earth lies still.' }, pay: 'Pay {him}',
  lost: '{By} has what {he} came for, and goes home.', slain: 'Nobody is after you any more.',
  // those who take no coin. attr: what it takes to talk to them · body, nerve: what it costs in any case
  talk: { 'h-harka': { name: 'Tell her how he died', attr: ['will', 4], nerve: -1, said: 'She hears all of it, and asks for one thing again. Then she goes home.', fail: 'She has heard it told better.' },
    'h-raedwulf': { name: 'Ask him who pays him now', attr: ['presence', 4], nerve: -1, said: 'He thinks about it for a long time. Then he turns his horse.', fail: 'He says that it was never about the pay.' },
    'h-household': { name: 'Give them what you have to eat', body: -10, said: 'They eat standing. The cook puts the axe on the cart, and they go home.' } },
};

// ==== WHAT STAYS OUT, AND WHY ====
const ORDEAL = 'Comes with an Ordeal', WANTS = 'Not finished in the Journey either: no run can draw it (its `wants`)';
const OUT = {
  followers: { annik: ORDEAL, 'q4-jelva': ORDEAL, 'q4-corrin': ORDEAL, 'q4-good-deeds': ORDEAL },
  gear: { 'outriders-boots': WANTS },
  gearWants: WANTS,
  foes: {},
  asks: { 'pedlar.hold': 'He keeps a thing for you for 15 days. There are no days here, and he is not met twice with the same ware' },
  offers: {},
  // what can be done about the state of a town (data/deeds.js, by kind). Those of your name come up here
  deeds: { war: 'Needs a war that holds a land: with the states of a land, part 6b', fever: 'Needs a fever that holds a land: with the states of a land, part 6b', harvest: 'Needs a hunger that holds a land: with the states of a land, part 6b', fair: 'Needs a fair: with the states of a land, part 6b', realm: 'A commission: fights in one realm by a day. Here it is a job that somebody has for you' },
  // the kinds of places and choices of the map, each with why it is not laid out here as it is there. Whatever has a version here says which
  families: {
    crossings: 'A toll, a guard, or a ford at the border of two lands. Here the next step is given. In their place stand the man with the ledger (g4-toll, data/x4e.js) and the rope of the wardens',
    caches: 'A place of the map that is found and dug up. Gear and coin without a price: here somebody guards them',
    board: 'The errands of a town lead to another place. Here somebody on the road has a job for you',
    market: 'Goods are bought in one land and sold in another. Here a trader now and then has a load, and another one buys it',
    rivals: 'The 9 travellers of the map, who race you to a place. Here one rival holds cards against you for the whole run (x4f.js)',
    acts: 'A bounty, a raid, a border given up, and a price on your head hold at a place of the map until a day. Here a job pays for a fight, and somebody may come after you',
    writ: 'A commission: fights in one realm by a day. Here it is a job', lenders: 'Whoever opens a gate for you at a deed of a land: with the states of a land, part 6b',
    camp: 'Camping where you like, and the risk of it. Here the camp is a step of the stretch', work: 'The work of followers: part 6b', troubles: 'War, fever, hunger, and a fair, and what can be done about them: part 6b',
  },
};

const api = { RULES, TURNS, PAYS, KIT, TEMPERS, MEMORIES, DAYS, ASKS, AGAIN, JOIN, TWO, PLACES, HUNT, OUT, LOADS, PRICE, FAME, SEE };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.X6AData = api;
})(typeof self !== 'undefined' ? self : this);
