// Gravitas: people who remember (expansion 4, part d). 12 tempers that change how you deal with a keeper, 8 things a keeper remembers of you, 10 keepers, 10 strangers (4 of them come
// again), 5 followers who want something, and 6 more days of a town. The rules are in play/game/keepers.js (EXPANSION 4D); the catalogue for readers is design/world/living/KEEPERS.md.
// data/keepers.js, data/strangers.js, data/days.js and data/road.js take these in at their end, and build.js takes in the followers, their cards and their work.
//
// TEMPERS   as in data/x3k.js. New in `needs`: goods (so many offers for coin that are no healing), work (something done to your cards). No temper and no memory ever keeps healing from you:
//           `hard` says that it keeps other things from you, or asks more than 20% more
// MOODS     the tempers of this list that suit a keeper who was there before, one to three. They stand beside `moods` of data/x3k.js in runs with S.map.folk of 4, and in the Gauntlet
// MEMORIES  what a keeper remembers: { name, text: the one line of rules, said: [what the keeper says, in place of the usual line] }. The first in the list that holds is the one shown
// STRANGERS as in data/strangers.js. `also`: more options beside `offer`; you choose one of them, and the others are closed. `back: { of, opt }`: the second meeting with somebody you have met
//           (opt: only if you chose that option then), some days later and in another town. `kin`: somebody else, with a name of their own
// DAYS      as in data/days.js. New: mood (every keeper has this temper today), pardon (nobody holds anything against you), most (so many purchases in the town today, healing not counted),
//           own (hundredths on what only this keeper sells), only the own ware of these trades: `ownOnly`
// FOLLOWERS as in data/sheet.js. `wish`: { short: the words on the plate, done, broke: what the plate says afterwards, and what the rules read }
// `since: 4`  came with this list: runs begun before it keep the people, the tempers and the days they had
// FROM      lines that people wrote: [the original, the work]. Where the line in the game says more than the original, the rest is ours
(function (root) { 'use strict';
const n = x => `[${x}]`, less = x => `${n(x)}% less`, more = x => `${n(x)}% more`;
const T = (name, o, text) => Object.assign({ name, pct: 0, since: 4 }, o, { text: text(o) });

// ---- the tempers ----
const TEMPERS = {
  'p4-patient': T('Patient', { more: 15, step: 15, most: 30, map: true, needs: { coin: 1 } }, o => `Asks ${more(o.more)}. Each visit without a purchase takes ${n(o.step)}% off, down to ${less(o.most)}.`),
  'p4-single': T('Single-Minded', { less: 50, tier: 1, hard: true, needs: { coin: 2, goods: 1 } }, () => 'Healing aside, sells only the dearest thing: for half the price, or for an Uncommon card.'),
  'p4-curious': T('Curious', { pays: 8, tier: 2, needs: { kinds: 2 } }, o => `Pays ${n(o.pays)} **coin** to keep ${n(1)} Rare card of yours until you win a fight.`),
  'p4-merciful': T('Merciful', { less: 30, hard: true, needs: { coin: 1, goods: 1 } }, o => `Sells only healing, until your **Health** is at half or less. Then everything costs ${less(o.less)}.`),
  'p4-ambitious': T('Ambitious', { less: 40, hard: true, needs: { coin: 3, goods: 2 } }, o => `Sells healing, and the dearest thing first. After that, the rest costs ${less(o.less)} today.`),
  'p4-obliging': T('Obliging', { less: 50, map: true, needs: { coin: 1 } }, () => 'You pay half now and half in the next town. If you cannot, you get a **Debt**.'),
  'p4-carefree': T('Carefree', { part: 50, needs: { coin: 1, goods: 1 } }, () => 'If your **coin** is short, all of it pays, as long as it covers half the price.'),
  'p4-vain': T('Vain', { upTo: 15, map: true, needs: { coin: 1 } }, o => `${n(1)} **Renown** of yours pays for up to ${n(o.upTo)} **coin** of a price.`),
  'p4-unhurried': T('Unhurried', { less: 50, days: 2, map: true, needs: { coin: 1, goods: 1 } }, o => `Half the price, if you wait ${n(o.days)} days for it.`),
  'p4-evenhanded': T('Even-Handed', { less: 50, needs: { ware: 2 } }, () => 'A card as rare pays half the price of a card, and gear half that of gear.'),
  'p4-thorough': T('Thorough', { more: 70, hard: true, needs: { coin: 2, work: 1 } }, o => `Asks ${more(o.more)} for work on your cards, and does it twice.`),
  'p4-sharp': T('Sharp-Tongued', { less: 35, nerve: 1, hard: true, needs: { coin: 2, goods: 1 } }, o => `Asks ${less(o.less)}. Each thing you buy costs ${n(o.nerve)} **Nerve** as well, except healing.`),
};
const MOODS = {
  leech: ['p4-unhurried', 'p4-obliging'], herbalist: ['p4-curious'], 'bone-setter': ['p4-obliging', 'p4-patient'], 'grey-sister': ['p4-obliging', 'p4-patient'], 'field-surgeon': ['p4-sharp', 'p4-obliging'], quack: ['p4-carefree', 'p4-patient'],
  'bath-keeper': ['p4-carefree', 'p4-obliging'], barber: ['p4-carefree', 'p4-sharp'], midwife: ['p4-sharp', 'p4-obliging'],
  'good-house': ['p4-vain', 'p4-obliging'], 'thieves-kitchen': ['p4-sharp', 'p4-carefree'], almoner: ['p4-merciful', 'p4-obliging'], widow: ['p4-patient', 'p4-obliging'], ostler: ['p4-carefree', 'p4-patient'], brewster: ['p4-obliging', 'p4-sharp'],
  'guest-master': ['p4-patient', 'p4-merciful'], 'mess-sergeant': ['p4-sharp', 'p4-obliging'],
  armourer: ['p4-ambitious', 'p4-thorough', 'p4-vain'], bladesmith: ['p4-single', 'p4-curious', 'p4-vain'], 'old-master': ['p4-thorough', 'p4-single', 'p4-unhurried'], 'deserters-forge': ['p4-carefree', 'p4-evenhanded'], 'hedge-smith': ['p4-unhurried', 'p4-obliging'],
  nailer: ['p4-sharp', 'p4-single'], 'smiths-widow': ['p4-thorough', 'p4-patient'],
  pawnbroker: ['p4-evenhanded', 'p4-patient', 'p4-obliging'], 'relic-monger': ['p4-ambitious', 'p4-carefree'], fence: ['p4-evenhanded', 'p4-carefree'], bookseller: ['p4-curious', 'p4-single', 'p4-evenhanded'], collector: ['p4-curious', 'p4-single'],
  chapman: ['p4-evenhanded', 'p4-patient', 'p4-ambitious'], factor: ['p4-ambitious', 'p4-obliging'], quartermaster: ['p4-merciful', 'p4-evenhanded'], 'barrow-digger': ['p4-unhurried', 'p4-evenhanded'], packwoman: ['p4-ambitious', 'p4-patient'],
  'fencing-master': ['p4-vain', 'p4-sharp', 'p4-single'], 'old-soldier': ['p4-merciful', 'p4-curious'], 'drill-sergeant': ['p4-sharp', 'p4-thorough'], 'hedge-knight': ['p4-vain', 'p4-carefree'], 'prize-fighter': ['p4-sharp', 'p4-single'],
  juggler: ['p4-curious', 'p4-carefree'], headsman: ['p4-single', 'p4-unhurried'],
  'parish-priest': ['p4-merciful', 'p4-thorough'], anchoress: ['p4-patient', 'p4-merciful'], sacristan: ['p4-curious', 'p4-vain'], 'penitent-brother': ['p4-merciful', 'p4-patient'], hermit: ['p4-patient', 'p4-curious'], 'well-keeper': ['p4-unhurried'],
  fossor: ['p4-thorough', 'p4-obliging'], 'stone-wife': ['p4-curious'],
  apothecary: ['p4-patient', 'p4-obliging'], infirmarer: ['p4-merciful', 'p4-obliging'], baker: ['p4-obliging', 'p4-carefree'], 'cockpit-keeper': ['p4-carefree', 'p4-sharp'], goldsmith: ['p4-single', 'p4-vain'], 'bell-founder': ['p4-ambitious', 'p4-thorough'],
  copyist: ['p4-curious', 'p4-unhurried', 'p4-evenhanded'], 'chart-maker': ['p4-ambitious', 'p4-patient'], auctioneer: ['p4-ambitious', 'p4-single'], 'dancing-master': ['p4-vain', 'p4-sharp'], 'chess-player': ['p4-curious', 'p4-unhurried'],
  'sin-eater': ['p4-merciful', 'p4-obliging'], 'sanctuary-keeper': ['p4-merciful', 'p4-vain'], 'letter-cutter': ['p4-vain', 'p4-unhurried'],
};

// ---- what a keeper remembers. The rules are in keepers.js; the numbers here are the numbers of the rule ----
const M = (name, o, text, said) => Object.assign({ name, said }, o, { text: text(o) });
const MEMORIES = {
  'p4-lost': M('Lost One of Theirs', { more: 25, town: true, bad: true, map: true }, o => `The first thing you buy in this town costs ${more(o.more)}. Then it is forgiven.`,
    ['You may seize goods for a debt, but not for unkindness.', 'You went out of here with one of ours. You have come back without.', 'The mother lives two doors down. Keep your voice low.']),
  'p4-helped': M('Helped Here', { upTo: 12, town: true, good: true, map: true }, o => `${n(1)} thing of up to ${n(o.upTo)} **coin** costs nothing, once in this town.`,
    ['Give and take makes good friends.', 'You did not have to do that. Take something.', 'They still talk about it at the well.']),
  'p4-lord': M('Killed the Lord', { sites: 2, within: 9, good: true, map: true }, o => `With the first thing you buy, ${n(o.sites)} unknown sites near you are shown.`,
    ['All the keys of the country do not hang at one belt.', 'Nobody has come for the rent since.', 'We took his arms down from the gate the same night.']),
  'p4-poor': M('Came Back Poor', { had: 40, now: 12, below: 15, less: 25, good: true }, o => `Everything costs ${less(o.less)} while you carry less than ${n(o.below)} **coin**.`,
    ['An empty purse makes a shy buyer.', 'You had a full purse the last time. It happens.', 'Sit down first. We will talk about the money after that.']),
  'p4-spoils': M('Sold Spoils', { upTo: 12, good: true }, o => `A **trophy** pays for up to ${n(o.upTo)} **coin** of a price.`,
    ['An ill-won penny brings down a pound.', 'I had no trouble selling the last one. Do you have another?', 'I did not ask then, and I am not asking now.']),
  'p4-bargain': M('Hard Bargain', { more: 15, by: 25, bad: true }, o => `The first thing you buy costs ${more(o.more)}.`,
    ['Honey is bought dear when you lick it off a thorn.', 'I have thought about our last price since.', 'You had the better of me once.']),
  'p4-paid': M('Paid Well', { less: 15, by: 15, from: 25, good: true }, o => `The first thing you buy costs ${less(o.less)}.`,
    ['Goodwill should be taken as part of the payment.', 'You did not argue the last time. I noticed.', 'I keep the good ones under the table, for people like you.']),
  'p4-nothing': M('Bought Nothing', { visits: 2, bad: true, map: true }, () => 'What only this keeper sells, you get after you have bought something else.',
    ['They buy cheap who bring nothing home.', 'You again. Looking costs nothing, as you know.', 'You had everything in your hands the last time, and put it all back.']),
};

// ---- the pieces an offer is written with (as in data/x3k.js) ----
const heal = (label, x, price, o) => Object.assign({ label, text: `**Health** [+${x}]`, price, fx: [['heal', x]] }, o);
const law = (id, a, text, extra) => ({ fx: [['law', id, a]], gives: [Object.assign({ k: 'law', id, text }, extra)] });
const both = (...parts) => ({ fx: parts.flatMap(p => p.fx || []), gives: parts.flatMap(p => p.gives || []) });
const fx = l => ({ fx: l });
const favour = x => law('kfavour', x, `Your favour with the realm you stand in ${x > 0 ? 'rises' : 'falls'} by ${Math.abs(x)}.`, Object.assign({ n: x }, x < 0 ? { bad: true } : null));
const renown = x => law('krenown', x, `Your **Renown** ${x > 0 ? 'rises' : 'falls'} by ${Math.abs(x)}.`, Object.assign({ n: x, sym: 'renown', tag: `Renown ${x > 0 ? '+' : ''}${x}` }, x < 0 ? { bad: true } : null));
const fights = x => x === 1 ? '_Your next fight:_' : `_Your next [${x}] fights:_`;
const ready = (x, terms, text, sym, tag, extra) => Object.assign({ text: `${fights(x)} ${text}` }, law('kprep', { n: x, terms }, `This holds for your next ${x === 1 ? 'fight' : x + ' fights'}.`, Object.assign({ n: x, sym, tag }, extra)));
const wait = x => law('p4wait', x, `${x} days pass.`, { sym: 'hourglass', tag: `${x} days`, bad: true });
const O = (label, text, price, extra) => Object.assign({ label, text, price }, extra);
const hire = (label, id, name, price, o) => Object.assign({ label, text: `${name} joins you as a **follower**`, price, need: { room: true }, fx: [['follower', id]], once: true }, o);

// ---- 10 keepers ----
const K = (id, sort, title, sex, line, o) => Object.assign({ id: 'p4-' + id, sort, title, sex, line, since: 4, pic: 'keeper-p4-' + id, want: 'coin', wants: 'Takes coin.', tempers: ['grasping', 'fair', 'open'], always: [], from: [], n: 0 }, o);
const KEEPERS = [
  K('scar-wife', 'healer', 'Scar-Wife', 'w', 'A bad wound may heal. A bad name will kill you.', { stand: 'herbwife', moods: ['warworn', 'p4-merciful', 'rough', 'p4-thorough'], more: ['battlefield', 'garrison', 'north', 'village'],
    twist: 'She does not take a Wound away. She makes something of it.', always: ['dress'], from: ['poultice', 'draught', 'iron'], n: 2,
    own: Object.assign({ label: 'It will hold now', text: '1 **Wound** in your deck becomes **Old Scar**', price: 16, need: { burden: 'wound' }, once: true }, law('p4turn', { from: 'wound', to: 'p4-old-scar' }, '1 Wound leaves your deck, and Old Scar takes its place. It draws a card, and gives Guard while you are at half Health or less.', { sym: 'wound', tag: 'Old Scar' })) }),
  K('horse-doctor', 'healer', 'Horse-Doctor', 'm', 'A short horse is soon rubbed down. He makes no other difference between patients.', { stand: 'executioner', moods: ['p4-sharp', 'hurried', 'haggler', 'p4-obliging'], more: ['hill', 'village', 'west', 'market-town', 'heath'],
    twist: 'He heals by the size of the hole. The worse you look, the more you get.', always: ['poultice', 'close'], from: ['sweat', 'iron', 'draught'], n: 1,
    own: Object.assign({ label: 'What he gives a horse', text: '**Health**: half of what you are missing', price: 11, once: true, heals: true }, law('p4half', true, 'You heal half of the Health you are missing.', { sym: 'body', tag: 'Health' })) }),
  K('cookshop-keeper', 'rest', 'Cookshop-Keeper', 'w', 'Hungry men think the cook lazy. She lets them think it.', { stand: 'camp-follower', moods: ['sociable', 'p4-obliging', 'neighbourly', 'p4-sharp'], more: ['town', 'city', 'market-town', 'garrison'],
    twist: 'She cooks by the pot. It pays to bring people.', always: ['meal', 'sit'], from: ['broth', 'mend'], n: 1, menu: [heal('The bench behind the stove', 11, 9, { once: true })],
    own: Object.assign({ label: 'A pot for the whole table', text: '**Health** [+4], and [+4] for each **follower** with you', price: 7, once: true, heals: true }, law('p4table', { base: 4, each: 4 }, 'You heal 4 Health, and 4 more for each follower with you.', { sym: 'body', tag: 'Health' })) }),
  K('gaolers-wife', 'rest', 'Gaoler’s Wife', 'w', 'Slow to bed, slow out of it. She lets the empty cells, and leaves the door open.', { stand: 'gaoler', moods: ['p4-patient', 'crooked', 'trusting', 'p4-unhurried'], more: ['garrison', 'city', 'town', 'fallen-hall'], never: ['village'],
    twist: 'Her cheapest bed is paid for in days.', always: ['sleep', 'broth'], from: ['sit', 'dice', 'mend'], n: 1,
    own: Object.assign({ label: 'Two nights in the end cell', text: 'Costs no **coin**\n[2] days pass\n**Health** [+12]', price: 0, once: true }, both(wait(2), fx([['heal', 12]]))) }),
  K('cutler', 'smith', 'Cutler', 'm', 'He asks what the blade is used for. Then he asks to keep it a while.', { stand: 'smith', moods: ['p4-unhurried', 'slow', 'p4-curious', 'proud'], more: ['town', 'city', 'west', 'market-town'],
    twist: 'Leave a card with him. It comes back better than it went.', always: ['temper'], from: ['hand', 'off', 'planish', 'iron'], n: 2,
    own: Object.assign({ label: 'Left on the wheel', text: '1 card of your choice leaves your deck until you have won [2] fights\n> It comes back upgraded', price: 9, once: true }, law('p4lend', { n: 2, up: true, title: 'Choose 1 card. It comes back upgraded after 2 won fights' }, 'Choose 1 card that can be upgraded. It leaves your deck, and comes back upgraded after you have won 2 fights.', { sym: 'upgrade', tag: 'After 2 fights' })) }),
  K('old-clothes-man', 'trader', 'Old-Clothes Man', 'm', 'A new pair of breeches shames an old coat. He buys the coat.', { stand: 'relic-thief', wants: 'Takes coin, and your old gear.', moods: ['p4-evenhanded', 'haggler', 'crooked', 'p4-patient'], more: ['market-town', 'city', 'town', 'east'],
    twist: 'Give him a piece, and take another for the same place on you.', always: ['gearLow', 'cardLow'], from: ['pack', 'charm', 'scrap', 'pie'], n: 1,
    own: Object.assign({ label: 'Yours for one of his', text: '1 piece of your gear is gone\nYou may take 1 of 3 pieces for the same slot, as rare or [1] rarity better', price: 10, once: true }, law('p4swap', true, 'Choose 1 piece of your gear. You lose it, and may take 1 of 3 others for the same slot.', { sym: 'hand', tag: 'Another piece' })) }),
  K('hiring-clerk', 'trader', 'Hiring Clerk', 'w', 'Everybody in the book can be had. She writes down who comes back.', { stand: 'magistrate', wants: 'Takes coin, and a **follower** in exchange.', moods: ['p4-ambitious', 'shrewd', 'sociable', 'p4-obliging'], more: ['city', 'town', 'market-town', 'west'], never: ['lone', 'village'],
    twist: 'One of yours stays, and one of hers goes with you.', always: ['pack', 'gearLow'], from: ['boy', 'pedlar', 'cardLow'], n: 1,
    own: Object.assign({ label: 'One out of the book', text: '1 **follower** of yours stays here\nYou may take on 1 of 3 others', price: 6, need: { follower: true }, once: true }, law('p4trade', { n: 3 }, 'Choose 1 follower. They stay here, and you may take on 1 of 3 others.', { sym: 'companion', tag: 'Another follower' })) }),
  K('one-legged-master', 'trainer', 'One-Legged Master', 'm', 'He lost the leg to a beginner. He teaches beginners.', { stand: 'duelist', moods: ['p4-single', 'p4-thorough', 'unimpressed', 'warworn'], more: ['garrison', 'north', 'fallen-hall', 'town'],
    twist: 'He takes a habit apart and gives you a better one back.', always: ['wait'], from: ['lesson', 'drill', 'ward', 'blade'], n: 2,
    own: Object.assign({ label: 'Learned again, properly', text: '1 card of your choice leaves your deck\nYou may add 1 of 3 cards of the same rarity and type, upgraded', price: 20, once: true }, law('p4again', { title: 'Choose 1 card to learn again' }, 'Choose 1 card. It leaves your deck, and you may add 1 of 3 upgraded cards of the same rarity and type.', { sym: 'card', tag: '1 of 3, upgraded' })) }),
  K('drummer', 'trainer', 'Drummer', 'w', 'She beat the retreat once. Nobody has asked her about it a second time.', { stand: 'sergeant', moods: ['p4-sharp', 'p4-carefree', 'drinker', 'jealous'], more: ['battlefield', 'garrison', 'east', 'north'],
    twist: 'She teaches you to begin the same way every time.', always: ['lesson'], from: ['drill', 'habit', 'wait', 'ward'], n: 2,
    own: Object.assign({ label: 'On the first beat', text: '1 card of your choice is in your hand at the start of every fight', price: 18, once: true }, law('p4first', { title: 'Choose 1 card. It is in your hand at the start of every fight' }, 'Choose 1 card in your deck. It is in your hand at the start of every fight for the rest of the run.', { sym: 'card', tag: 'In your first hand' })) }),
  K('bedesman', 'shrine', 'Bedesman', 'm', 'He is paid to pray for the dead. For lords he takes a longer candle.', { stand: 'hedge-priest', moods: ['devout', 'p4-vain', 'p4-patient', 'grieving'], more: ['church', 'pilgrim-road', 'city', 'fallen-hall'],
    twist: 'The more lords you have beaten, the more his prayers do for you.', always: ['lay', 'candle'], from: ['confess', 'vigil', 'blessing'], n: 1,
    own: Object.assign({ label: 'A candle for each lord', text: '**Maximum Health** [+1] for each lord you have beaten, [4] at most', price: 10, need: { lords: 1 }, once: true }, law('p4lords', { most: 4 }, 'Your maximum Health rises by 1 for each lord you have beaten, by 4 at most.', { sym: 'max', tag: 'For each lord' })) }),
];

// ---- the same people in the Gauntlet, where no days pass and there is no Renown (as in data/road.js) ----
const ROAD = {
  'p4-gaolers-wife': { own: { label: 'The end cell', text: 'Costs no **coin**\n**Nerve** [-1]\n**Health** [+12]', price: 0, once: true, need: { nerve: 1 }, fx: [['nerve', -1], ['heal', 12]] } },
};

// ---- 10 strangers, and 5 second meetings ----
const X = (id, title, sex, stand, line, options, extra) => Object.assign({ id: 'p4-' + id, title, sex, stand, line, since: 4, pic: 'stranger-p4-' + id, offer: options[0], also: options.slice(1) }, extra);
const again = (id, of, opt, title, sex, stand, line, options, extra) => X(id, title, sex, stand, line, options, Object.assign({ pic: 'stranger-p4-' + of, back: { of: 'p4-' + of, opt } }, extra));
const STRANGERS = [
  X('sealed-box', 'Man With a Box', 'm', 'relic-thief', 'He has been told not to open it, and not to put it down. His arms are tired.', [
    O('Keep it for him', '**Coin** [+5]\n**Nerve** [-1]\n> He may come back for it', 0, { need: { nerve: 1 }, fx: [['coin', 5], ['nerve', -1]] }),
    O('Break the seal', '_50 in 100:_ **Coin** [+16]\n_50 in 100:_ **Wound** in your deck [+1!]', 0, { foul: true, fx: [['chance', .5, [['coin', 16]], [['burden', 'wound', 1]]]] })]),
  X('door-carrier', 'Man With a Door', 'm', 'charcoal-burner', 'The house has burned down. He has the door on his back, and has not found a place for it.', [
    O('Money for a wall', 'Your **Favour** with this realm [+1]\n> He may remember it', 9, favour(1)),
    O('Carry it a mile for him', '**Health** [-5]\n**Nerve** [+1]\n> He may remember it', 0, { need: { body: 5 }, fx: [['body', -5], ['nerve', 1]] })]),
  X('star-reader', 'Star-Reader', 'w', 'bog-witch', 'We can cut a person’s coat, she says, but not their fate. She has taken bets on yours.', [
    O('Bet against her', '_If you meet her again:_ **Coin** [+26]', 12, law('p4bet', true, 'She pays you when you meet her again.', { sym: 'coin', tag: 'If you meet again' })),
    O('Ask what she sees', '', 8, ready(3, { foresee: 2 }, 'you see the enemy’s cards for the next [2] rounds', 'sight', 'Foresight'))]),
  X('hunted-man', 'Hunted Man', 'm', 'outlaw-chief', 'Hanging goes by luck, he says. He asks which of the gates is not watched.', [
    O('Show him the gate', 'Your **Favour** with this realm [-1]\n> He may remember it', 0, favour(-1)),
    O('Show him to the watch', '**Coin** [+12]\n**Guilt** in your deck [+1!]\n> He has a brother', 0, { foul: true, fx: [['coin', 12], ['burden', 'guilt', 1]] })]),
  X('substitute', 'Substitute', 'm', 'pilgrim', 'He serves other people’s sentences. He has been hanged for a grocer, though not completely.', [
    O('He carries it for you', '**Guilt** in your deck [-1!]', 9, { need: { burden: 'guilt' }, fx: [['mend', 'guilt', 1]] }),
    O('He carries everything', 'Removes every **Guilt** and every **Shame** from your deck\nYour **Renown** [-1]', 9, Object.assign({ need: { guilty: true } }, both(fx([['mend', 'guilt', 'all'], ['mend', 'shame', 'all']]), renown(-1))))]),
  X('needle-man', 'Needle-Man', 'm', 'bruiser', 'He draws under the skin, with soot and a bone needle. None of it comes off.', [
    O('A bear on the shoulder', '**Might** [+1]\n**Maximum Health** [-4]', 6, { fx: [['attr', 'might', 1], ['max', -4]] }),
    O('An eye in the palm', '**Wits** [+1]\n**Maximum Health** [-4]', 6, { fx: [['attr', 'wits', 1], ['max', -4]] }),
    O('A nail over the heart', '**Will** [+1]\n**Maximum Health** [-4]', 6, { fx: [['attr', 'will', 1], ['max', -4]] })]),
  X('buyer-of-years', 'Buyer of Years', 'w', 'grave-bride', 'She pays for years. She has been thirty for as long as the innkeeper can remember.', [
    O('Sell her some', '**Maximum Health** [-4]\n**Coin** [+18]', 0, { foul: true, fx: [['max', -4], ['coin', 18]] }),
    O('Buy some back', '**Maximum Health** [+4]\n**Health** [+4]', 28, { fx: [['max', 4]] })]),
  X('executor', 'Executor', 'm', 'magistrate', 'Death and marriage make settling day. He reads out the will of a man you killed, and you are in it.', [
    O('Take what he left you', 'You may take 1 of 2 Uncommon pieces of gear\n**Guilt** in your deck [+1!]', 0, { need: { slain: 1 }, fx: [['gears', { n: 2, tier: [1, 1], title: 'Left to you' }], ['burden', 'guilt', 1]] }),
    O('Pay for his stone', '**Renown** [+1]\n**Guilt** in your deck [-1!], if you have one', 14, Object.assign({ need: { slain: 1 } }, both(renown(1), law('p4mend', 'guilt', '1 Guilt leaves your deck, if you have one.', { sym: 'burden', tag: 'Guilt -1' }))))], { slain: 1 }),
  X('fight-book', 'Fight-Book Writer', 'w', 'duelist', 'She draws how people kill each other, with notes in the margin. She has room for one more page.', [
    O('Show her yours', '1 upgraded card of your choice loses its upgrade\n**Coin** [+14]', 0, law('p4page', { coin: 14, title: 'Choose 1 upgraded card. It loses its upgrade' }, 'Choose 1 upgraded card. It loses its upgrade, and she pays you 14 coin.', { sym: 'coin', tag: 'Coin 14' })),
    O('Buy a page of hers', 'You may add 1 of 3 Uncommon **attack** cards to your deck', 15, { fx: [['cards', { n: 3, tier: [1, 1], type: 'attack', title: 'One page of the book' }]] })]),
  X('lazar', 'Lazar', 'm', 'leper', 'He rings before he speaks. It is eleven years since anybody shook his hand.', [
    O('Shake his hand', '**Health** [-4]\n**Nerve** [+2]', 0, { need: { body: 4 }, fx: [['body', -4], ['nerve', 2]] }),
    O('Put coin in the bowl', '**Nerve** [+1]', 4, { fx: [['nerve', 1]] })]),
  // ---- the second meetings: under the same name, some days later, in another town
  again('sealed-box-2', 'sealed-box', 0, 'Man With a Box', 'm', 'relic-thief', 'He is glad to see you, and gladder to see the box. He looks at the seal first.', [
    O('Give it back', '**Coin** [+12]\n**Nerve** [+1]', 0, { fx: [['coin', 12], ['nerve', 1]] }),
    O('Say that it was stolen', 'You may take 1 of 2 Rare pieces of gear\n**Guilt** in your deck [+1!]', 0, { foul: true, fx: [['gears', { n: 2, tier: [2, 2], title: 'In the box' }], ['burden', 'guilt', 1]] })]),
  again('door-carrier-2', 'door-carrier', null, 'Man With a Door', 'm', 'charcoal-burner', 'There is a house round the door now. It has one room, and he offers it to you.', [
    O('Sleep there', '**Health** [+14]\n**Nerve** [+1]', 0, { fx: [['heal', 14], ['nerve', 1]] }),
    O('Drink to the house', 'Removes 1 **Burden** of your choice from your deck', 0, { need: { burden: 'any' }, fx: [['remove', { n: 1, burden: 'only' }]] })]),
  again('star-reader-2', 'star-reader', 0, 'Star-Reader', 'w', 'bog-witch', 'You are not dead. She counts out the lost bet without a word, and then asks you to sit.', [
    O('Take the money', '**Coin** [+26]', 0, { fx: [['coin', 26]] }),
    O('Take her word instead', '', 0, ready(4, { fear: 5 }, 'the enemy starts with [5] **Fear**', 'fear', 'Fear'))]),
  again('hunted-man-2', 'hunted-man', 0, 'Hunted Man', 'm', 'outlaw-chief', 'He has a clean shirt and a horse, and does not say where he got them.', [
    O('Take a share', 'You may take 1 of 3 Uncommon pieces of gear', 0, { fx: [['gears', { n: 3, tier: [1, 1], title: 'He says it was given to him' }]] }),
    O('Tell him to go home', '**Renown** [+1]', 0, renown(1))]),
  again('hunted-man-3', 'hunted-man', 1, 'Brother of the Hanged', 'm', 'bruiser', 'You showed his brother to the watch. He has walked a long way to look at you.', [
    O('Pay him what a brother costs', '**Guilt** in your deck [-1!], if you have one', 16, law('p4mend', 'guilt', '1 Guilt leaves your deck, if you have one.', { sym: 'burden', tag: 'Guilt -1' })),
    O('Let him hit you', '**Health** [-9]', 0, { need: { body: 9 }, fx: [['body', -9]] })], { pic: 'stranger-p4-hunted-man-3', kin: true }),
];

// ---- 6 days of a town. Each changes what can be done there, and not only what it costs ----
const ALL = ['healer', 'rest', 'smith', 'trader', 'trainer', 'shrine'];
const DAYS = [   // since: 4 is put on each of them below
  { id: 'p4-barter', name: 'Barter day', line: 'The mint has not paid the garrison, and nobody trusts a new penny.', mood: 'p4-evenhanded', does: 'Every keeper is Even-Handed today: a card as rare pays half the price of a card, and gear half that of gear.', only: ['town', 'city', 'village'] },
  { id: 'p4-dice-day', name: 'The day of the dice', line: 'Once a year the law on gaming is not read out. Everybody has noticed.', mood: 'gambler', does: 'Every keeper is a Gambler today: you may toss for a thing, and pay nothing or double.', only: ['town', 'city'], more: ['east', 'garrison'] },
  { id: 'p4-pardon-day', name: 'Pardon day', line: 'A fault once denied is committed twice. Today people prefer to say it aloud.', pardon: true, does: 'Nobody here holds anything against you today.', more: ['church', 'pilgrim-road'],
    offer: O('Say it aloud', 'Removes 1 **Guilt** or 1 **Shame** from your deck\nYour **Renown** [-1]', 0, Object.assign({ need: { burden: 'any' } }, both(law('p4mend', 'fault', '1 Guilt leaves your deck, or 1 Shame if you have no Guilt.', { sym: 'burden', tag: 'Guilt or Shame -1' }), renown(-1)))) },
  { id: 'p4-early-bell', name: 'The early bell', line: 'The gate closes at noon for a burial. People buy with one eye on the tower.', most: 2, prices: [{ sorts: ALL, pct: -15 }], does: 'Every service asks [15]% less today. You can buy [2] things in this town today, and healing is not counted.', only: ['town', 'city'] },
  { id: 'p4-masters-day', name: 'Masters’ day', line: 'Each trade puts its best piece in the window, and looks at the windows of the others.', own: -30, does: 'What only one keeper sells costs [30]% less today.', only: ['town', 'city'], more: ['west', 'market-town'] },
  { id: 'p4-shutters', name: 'The shutters are down', line: 'Somebody important is dying in the big house. The town is keeping quiet for him.', ownOnly: ['smith', 'trader'], prices: [{ sorts: ['healer', 'shrine', 'rest'], pct: -20 }], does: 'Healers, shrines and places to rest ask [20]% less today. Smiths and traders sell only what nobody else sells.', only: ['town', 'city'] },
];

for (const d of DAYS) d.since = 4;

// ---- 5 followers who want something. The rule of each wish stands in its text; what is still open stands under it (companyNote in run.js) ----
const FOLLOWERS = [
  { id: 'p4-goose-girl', name: 'The Goose-Girl', tier: 0, who: 'torchbearer', from: null, card: 'f-p4-every-goose', line: 'She has never seen a house with stairs.',
    wish: { short: 'Wants to see a city', done: 'She has seen the city.', city: true }, text: 'Adds **Every Goose at Once** to your deck\nWish: to see a city\n_You enter a city with her:_ her card is upgraded, and your maximum **Nerve** [+1]\n_You fight a lord before that:_ she goes home after the fight' },
  { id: 'p4-unpaid-crossbowman', name: 'The Unpaid Crossbowman', tier: 1, who: 'sergeant', from: null, card: 'f-p4-on-account', line: 'He that pays last never pays twice. He has heard that one.',
    wish: { short: 'Wants his pay: 24 coin', done: 'He has been paid.', pay: 24, rich: 60, kit: { atk: 1 } }, text: 'Adds **On Account** to your deck\nWish: the [24] **coin** he is owed. You can pay him wherever there is a place to rest\n_You pay him:_ his card is upgraded, and the damage of each of your **attacks** [+1]\n_You win a fight and carry [60] **coin** or more before that:_ he takes [24] **coin** and leaves you' },
  { id: 'p4-barefoot-friar', name: 'The Barefoot Friar', tier: 1, who: 'hedge-priest', from: null, card: 'f-p4-he-speaks-first', line: 'He preached to a wolf once. It heard him out.',
    wish: { short: 'Wants no beast slain', done: 'Two beasts live because of him.', beasts: 2 }, text: 'Adds **He Speaks to It First** to your deck\nWish: that you slay no beast\n_[2] beasts got away or were let go:_ his card is upgraded, and **Maximum Health** [+4]\n_You slay a beast before that:_ he leaves you, **Guilt** in your deck [+1!]' },
  { id: 'p4-younger-son', name: 'The Younger Son', tier: 2, who: 'squire', from: null, card: 'f-p4-his-fathers-sword', line: 'Many a dog will die before he inherits.',
    wish: { short: 'Wants Rare gear of yours', done: 'He wears what you gave him.', gear: 2, most: 3, kit: { ward: 3 } }, text: 'Adds **His Father’s Sword** to your deck\nWish: a Rare piece of your gear or better. You can give it to him at a smith’s or a trader’s\n_You give it to him:_ his card is upgraded, and **Guard** at the start of every round [+3]\n_You carry [3] such pieces after a won fight, and he has none:_ he leaves you with 1 of them' },
  { id: 'p4-yngva', name: 'Yngva', tier: 3, who: 'castellan', from: null, card: 'f-p4-yngvas-shield', line: 'She has outlived nine captains, two husbands, and every song about her.',
    wish: { short: 'Wants to die fighting a lord', done: '', stead: 15 }, text: 'Adds **Yngva’s Shield** to your deck\nWish: to die in a fight with a lord\n_Your **Health** would fall to 0 in such a fight:_ she dies in your place, and your **Health** is [15]\n_You yield in any fight:_ she leaves you, **Shame** in your deck [+1!]' },
];
const B = { school: 'bound', bound: true, art: null }, card = c => Object.assign({}, B, c);
const CARDS = [
  card({ id: 'p4-old-scar', bound: undefined, art: 'scarred', flavour: 'It aches before rain, and it has not been wrong yet.', name: 'Old Scar', type: 'trick', cost: 0, tier: 1, text: 'Draw [1] card. If you are at half Health or less, gain {g7} Guard.', fx: [['draw', 1], ['if', 'youHurt', [['guard', 7]]]],
    up: { text: 'Draw [1] card. If you are at half Health or less, gain {g12} Guard.', fx: [['draw', 1], ['if', 'youHurt', [['guard', 12]]]] } }),
  card({ id: 'f-p4-every-goose', flavour: 'They have never lost to anybody.', name: 'Every Goose at Once', type: 'companion', cost: 1, tier: 0, text: 'Deal {c2} [4] times.', fx: [['hit', 2, { times: 4 }]],
    up: { text: 'Deal {c2} [5] times. The enemy deals [2] less damage this round.', fx: [['hit', 2, { times: 5 }], ['cut', 2]] } }),
  card({ id: 'f-p4-on-account', flavour: 'He notches the stock for each bolt he is owed.', name: 'On Account', type: 'companion', cost: 1, tier: 1, text: 'Deal {c12}. This attack ignores **Armour**.', fx: [['hit', 12, { pierce: true }]],
    up: { text: 'Deal {c16}. This attack ignores **Armour**.', fx: [['hit', 16, { pierce: true }]] } }),
  card({ id: 'f-p4-he-speaks-first', flavour: 'His sermon is short, and it is about grass.', name: 'He Speaks to It First', type: 'companion', cost: 1, tier: 1, text: 'The enemy deals [5] less damage this round. Draw [1] card.', fx: [['cut', 5], ['draw', 1]],
    up: { text: 'The enemy deals [7] less damage this round. Draw [2] cards.', fx: [['cut', 7], ['draw', 2]] } }),
  card({ id: 'f-p4-his-fathers-sword', flavour: 'It was meant for the elder brother.', name: 'His Father’s Sword', type: 'companion', cost: 1, tier: 2, text: 'Deal {c8}. Gain {g5} Guard.', fx: [['hit', 8], ['guard', 5]],
    up: { text: 'Deal {c11}. Gain {g7} Guard.', fx: [['hit', 11], ['guard', 7]] } }),
  card({ id: 'f-p4-yngvas-shield', flavour: 'There is a dent in it for each captain she has outlived.', name: 'Yngva’s Shield', type: 'companion', cost: 1, tier: 3, traits: ['held'], text: '**Held**. Gain {g15} Guard. Your Guard is not removed when the next round begins.', fx: [['guard', 15], ['keep']],
    up: { text: '**Held**. Gain {g20} Guard. Your Guard is not removed when the next round begins.', fx: [['guard', 20], ['keep']] } }),
];
// what they do away from you and in camp (as WHO in data/work.js)
const WORK = {
  'p4-goose-girl': { good: 'word', can: ['ahead'], camp: ['forage+', 'watch'], home: ['coin', 6] }, 'p4-unpaid-crossbowman': { good: 'delay', can: ['scout', 'carry'], camp: ['watch+', 'forage'], home: ['coin', 8] },
  'p4-barefoot-friar': { good: 'word', can: ['ahead', 'scout'], camp: ['mend+', 'watch'], home: ['mend', 'guilt'] }, 'p4-younger-son': { good: 'ahead', can: ['word', 'delay'], camp: ['train+', 'watch'], home: ['coin', 12] },
  'p4-yngva': { good: 'delay', can: ['carry'], camp: ['train+', 'watch'], home: ['nerve', 1] },
};
// who can be met at which trade: [trade, the offer, in one of so many such places]. In runs on the map with S.map.folk of 4
const HIRES = [
  ['rest', hire('A girl with a stick and no geese', 'p4-goose-girl', 'The Goose-Girl', 8), 16], ['rest', hire('A man who has not been paid', 'p4-unpaid-crossbowman', 'The Unpaid Crossbowman', 0), 16],
  ['shrine', hire('A friar without shoes', 'p4-barefoot-friar', 'The Barefoot Friar', 14), 10], ['trainer', hire('A young man with his father’s sword', 'p4-younger-son', 'The Younger Son', 22), 12], ['smith', hire('A young man with his father’s sword', 'p4-younger-son', 'The Younger Son', 22), 20],
  ['trainer', hire('An old woman who watches the yard', 'p4-yngva', 'Yngva', 45), 26], ['healer', hire('An old woman who does not want healing', 'p4-yngva', 'Yngva', 45), 40],
];

const PROV = 'A Collection of Scotch Proverbs, 1663 (gutenberg.org/ebooks/7018)', HISLOP = 'Alexander Hislop, The Proverbs of Scotland (gutenberg.org/ebooks/26150)', PREST = 'Thomas Preston, A Dictionary of English Proverbs (gutenberg.org/ebooks/39281)';
const FROM = {
  'p4-lost': ['Ye may puind for debt, but not for unkindnesse.', PROV], 'p4-helped': ['Giff, gaff, makes good friends.', PROV], 'p4-lord': ['All the Keys of the Countrey hangs not at one Belt.', PROV], 'p4-poor': ['A teem purse makes a bleat merchant.', PROV],
  'p4-spoils': ['An ill win penny will cast down a pound.', PROV], 'p4-bargain': ['It is dear bought honey that is lickt off a thorn.', PROV], 'p4-paid': ['Good-will should be tane in part of payment.', PROV], 'p4-nothing': ['They buy good cheap that brings nothing hame.', PROV],
  'p4-scar-wife': ['A bad wound may heal, but a bad name will kill.', HISLOP], 'p4-horse-doctor': ['a short Horse is soon wispt.', PROV], 'p4-cookshop-keeper': ['Hungry men think the cook lazy.', PREST], 'p4-gaolers-wife': ['Laith to bed, laith out of it.', PROV],
  'p4-old-clothes-man': ['A new pair o’ breeks will cast down an auld coat.', HISLOP], 'p4-star-reader': ['We can shape their wylie-coat, but no their weird.', HISLOP], 'p4-hunted-man': ['Hanging gangs by hap.', PROV], 'p4-executor': ['Dead and marriage makes Term-day.', PROV],
  'p4-pardon-day': ['A fault once denied is twice committed.', PREST], 'p4-unpaid-crossbowman': ['He that pays last never pays twice.', PREST], 'p4-younger-son': ['Mony a dog will dee ere you fa’ heir.', HISLOP],
};

const api = { TEMPERS, MOODS, MEMORIES, KEEPERS, ROAD, STRANGERS, DAYS, FOLLOWERS, CARDS, WORK, HIRES, FROM };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.X4DData = api;
})(typeof self !== 'undefined' ? self : this);
