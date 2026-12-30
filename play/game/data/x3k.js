// Gravitas: more people in the towns and on the road (expansion 3, part k). The tempers that change how you deal with a keeper, 14 more keepers, 12 more
// strangers, and 10 more happenings of a town's day. The rules are in play/game/x3k.js; the catalogue for readers is design/world/living/KEEPERS.md.
// data/keepers.js, data/strangers.js, data/days.js and data/road.js take these in at their end, so that build.js and everybody who reads them sees one list.
//
// TEMPERS   { name, text: the one line of rules (the numbers in it are the numbers of the rule: `text` is made from them), and the numbers }
//   hard    this temper can keep you from something, put it off, or ask more than 20% more: whoever is the only plain door to Health (or, in a town, to an upgrade or a removal) never has it
//   needs   what it takes to make sense: coin (offers priced in coin, so many), ware (cards or gear for sale), two (another keeper in the same town), realm (a realm to favour you), kinds (so many offers)
//   map     only where there is a map (no days, no realm, no Renown and nobody after you in the Gauntlet)      stall: in the Gauntlet only at a stall, where a person stands alone
//   road    { text }: another line of rules in the Gauntlet
// MOODS     the tempers of this list that suit a keeper, two to four of them. The three old ones (`tempers` in data/keepers.js) are dealt once in five times (OLD in ../x3k.js)
// `since: 3`  a keeper who came with this list: runs begun before it (S.map.folk below 3) keep the people and the tempers they had
// FROM      lines that people wrote: [the original, the work]. Where the line in the game says more than the original, the rest is ours
(function (root) { 'use strict';
const n = x => `[${x}]`, less = x => `${n(x)}% less`, more = x => `${n(x)}% more`;
const T = (name, o, text) => Object.assign({ name, pct: 0 }, o, { text: text(o) });

// ---- the tempers ----
const TEMPERS = {
  proud: T('Proud', { less: 10, step: 10, most: 20, map: true, needs: { coin: 1 } }, o => `Asks ${less(o.less)}. Each visit without a purchase adds ${n(o.step)}%, ${n(o.less + o.most)}% at most.`),
  haggler: T('Haggler', { first: 20, then: 20, needs: { coin: 2 } }, o => `The first thing today costs ${more(o.first)}, each further one ${less(o.then)}.`),
  hurried: T('In a hurry', { less: 50, hard: true, needs: { coin: 2 } }, o => `Sells you ${n(1)} thing a day, at half price.`),
  drinker: T('Drinker', { most: 40, hard: true, map: true, needs: { coin: 1 } }, o => `The price is different every day, up to ${n(o.most)}% less or more.`),
  gambler: T('Gambler', { needs: { coin: 1 } }, o => 'You may toss for a thing: nothing to pay, or double.'),
  trusting: T('Trusting', { upTo: 20, needs: { coin: 1 } }, o => `Once, a **Debt** pays for up to ${n(o.upTo)} **coin** of a price.`),
  warworn: T('War-Worn', { each: 10, most: 30, needs: { coin: 1 } }, o => `Asks ${less(o.each)} for each **Wound** in your deck, up to ${n(o.most)}%.`),
  devout: T('Devout', { by: 20, needs: { coin: 1 } }, o => `${less(o.by)} with a **Litany** card in your deck, ${more(o.by)} with a **Foul** one.`),
  jealous: T('Jealous', { by: 15, needs: { coin: 1, two: true } }, o => `${less(o.by)} if you buy here first today, ${more(o.by)} if not.`),
  loyal: T('Loyal', { each: 10, hard: true, map: true, needs: { coin: 1, realm: true } }, o => `${n(o.each)}% less or more for each point of your **Favour** here.`),
  unimpressed: T('Unimpressed', { shows: 2, at: 3, less: 20, hard: true, map: true, needs: { coin: 1, kinds: 3 } }, o => `Sells only ${n(o.shows)} things until your **Renown** is ${n(o.at)}, then everything ${less(o.less)}.`),
  covetous: T('Covetous', { upTo: 25, needs: { coin: 1 } }, o => `A **trophy** pays for up to ${n(o.upTo)} **coin** of a price.`),
  grieving: T('Grieving', { hard: true, map: true, needs: { kinds: 2 } }, o => `Gives you ${n(1)} thing for nothing. The next day somebody else works here.`),
  talkative: T('Talkative', { more: 15, within: 9, needs: { kinds: 2 }, road: { text: `Asks ${more(15)}. Buy something, and the hidden steps of this stretch are shown.` } }, o => `Asks ${more(o.more)}. With each thing you buy, ${n(1)} unknown site is shown.`),
  crooked: T('Crooked', { less: 25, wits: 3, stall: true, needs: { coin: 2, traps: 2 } }, o => `Asks ${less(o.less)}. ${n(1)} thing here brings a **Debt**. **Wits** ${n(o.wits)} shows which.`),
  smuggler: T('Smuggler', { lift: 1, map: true, needs: { ware: 1 } }, o => `Wares are ${n(1)} rarity better. Each brings whoever is after you ${n(1)} day closer.`),
  neighbourly: T('Neighbourly', { less: 15, needs: { kinds: 2, two: true } }, o => `Buy here, and the others in this town ask ${less(o.less)} today.`),
  forgetful: T('Forgetful', { less: 50, needs: { coin: 2 } }, o => 'You may take each thing twice. The second time costs half.'),
  slow: T('Slow', { less: 25, hard: true, needs: { coin: 2 } }, o => `Asks ${less(o.less)}. You get it after your next won fight.`),
  rough: T('Rough', { body: 6, upTo: 10, needs: { coin: 1, cold: 1 } }, o => `${n(o.body)} **Health** pays for up to ${n(o.upTo)} **coin** of a price.`),
  shrewd: T('Shrewd', { less: 20, more: 5, each: 20, hard: true, needs: { coin: 1 } }, o => `Asks ${less(o.less)}, and ${more(o.more)} for each ${n(o.each)} **coin** you carry.`),
  snobbish: T('Snobbish', { less: 15, more: 20, needs: { coin: 1 } }, o => `${less(o.less)} if you wear Rare gear or better, ${more(o.more)} if not.`),
  sociable: T('Sociable', { each: 10, alone: 15, needs: { coin: 1 } }, o => `${less(o.each)} for each **follower** with you, ${more(o.alone)} without one.`),
  superstitious: T('Superstitious', { by: 20, needs: { coin: 1 } }, o => `An even number of cards in your deck: ${less(o.by)}. An odd one: ${more(o.by)}.`),
};
const MOODS = {
  leech: ['shrewd', 'haggler', 'snobbish'], herbalist: ['neighbourly', 'grieving', 'talkative'], 'bone-setter': ['warworn', 'hurried', 'superstitious'], 'grey-sister': ['devout', 'neighbourly', 'trusting'],
  'field-surgeon': ['warworn', 'hurried', 'drinker'], quack: ['crooked', 'haggler', 'talkative', 'gambler'], 'bath-keeper': ['talkative', 'neighbourly', 'sociable'], barber: ['talkative', 'gambler', 'haggler'], midwife: ['superstitious', 'trusting', 'neighbourly', 'grieving'],
  'good-house': ['snobbish', 'talkative', 'jealous', 'sociable'], 'thieves-kitchen': ['gambler', 'crooked', 'unimpressed', 'sociable'], almoner: ['devout', 'trusting', 'forgetful'], widow: ['grieving', 'superstitious', 'proud', 'trusting'],
  ostler: ['sociable', 'haggler', 'gambler', 'loyal'], brewster: ['drinker', 'talkative', 'sociable', 'neighbourly'], 'guest-master': ['devout', 'proud', 'forgetful'], 'mess-sergeant': ['loyal', 'warworn', 'hurried', 'sociable'],
  armourer: ['snobbish', 'proud', 'slow', 'loyal'], bladesmith: ['covetous', 'proud', 'unimpressed', 'slow'], 'old-master': ['unimpressed', 'slow', 'forgetful', 'proud'], 'deserters-forge': ['smuggler', 'hurried', 'rough', 'gambler'],
  'hedge-smith': ['rough', 'trusting', 'slow', 'hurried'], nailer: ['haggler', 'hurried', 'jealous', 'rough'], 'smiths-widow': ['trusting', 'jealous', 'shrewd'],
  pawnbroker: ['shrewd', 'haggler', 'crooked', 'covetous'], 'relic-monger': ['neighbourly', 'grieving', 'talkative'], fence: ['smuggler', 'crooked', 'gambler', 'unimpressed'], bookseller: ['neighbourly', 'talkative', 'grieving'],
  collector: ['covetous', 'snobbish', 'jealous', 'drinker'], chapman: ['haggler', 'talkative', 'neighbourly', 'smuggler'], factor: ['shrewd', 'trusting', 'jealous', 'loyal'], quartermaster: ['loyal', 'warworn', 'crooked', 'forgetful'],
  'barrow-digger': ['gambler', 'superstitious', 'smuggler', 'drinker'], packwoman: ['haggler', 'smuggler', 'talkative', 'sociable'],
  'fencing-master': ['proud', 'unimpressed', 'snobbish', 'jealous'], 'old-soldier': ['warworn', 'drinker', 'sociable', 'trusting'], 'drill-sergeant': ['neighbourly', 'grieving', 'rough'], 'hedge-knight': ['covetous', 'proud', 'gambler', 'trusting'],
  'prize-fighter': ['rough', 'gambler', 'unimpressed', 'drinker'], juggler: ['gambler', 'crooked', 'talkative', 'haggler'], headsman: ['superstitious', 'devout', 'hurried', 'warworn'],
  'parish-priest': ['devout', 'neighbourly', 'loyal', 'trusting'], anchoress: ['devout', 'neighbourly', 'talkative'], sacristan: ['devout', 'crooked', 'shrewd', 'covetous'], 'penitent-brother': ['grieving', 'neighbourly', 'devout'],
  hermit: ['superstitious', 'grieving', 'talkative'], 'well-keeper': ['superstitious', 'trusting', 'gambler', 'neighbourly'], fossor: ['forgetful', 'haggler', 'superstitious', 'warworn'], 'stone-wife': ['superstitious', 'grieving', 'trusting'],
};

// ---- the pieces an offer is written with (as in data/keepers.js). sym, tag: the sign, and the word under it, of what the offer gives ----
const heal = (label, x, price, o) => Object.assign({ label, text: `**Health** [+${x}]`, price, fx: [['heal', x]] }, o);
const law = (id, a, text, more) => ({ fx: [['law', id, a]], gives: [Object.assign({ k: 'law', id, text }, more)] });
const both = (...parts) => ({ fx: parts.flatMap(p => p.fx || []), gives: parts.flatMap(p => p.gives || []) });
const fx = l => ({ fx: l });
const favour = x => law('kfavour', x, `Your favour with the realm you stand in ${x > 0 ? 'rises' : 'falls'} by ${Math.abs(x)}.`, Object.assign({ n: x }, x < 0 ? { bad: true } : null));
const renown = x => law('krenown', x, `Your **Renown** ${x > 0 ? 'rises' : 'falls'} by ${Math.abs(x)}.`, { n: x, sym: 'renown', tag: `Renown ${x > 0 ? '+' : ''}${x}` });
const fights = x => x === 1 ? '_Your next fight:_' : `_Your next [${x}] fights:_`;
// in your next n fights the terms of the fight are these (TERM_WORDS in run.js has the words)
const ready = (x, terms, text, sym, tag) => Object.assign({ text: `${fights(x)} ${text}` }, law('kprep', { n: x, terms }, `This holds for your next ${x === 1 ? 'fight' : x + ' fights'}.`, { n: x, sym, tag }));
const O = (label, text, price, more) => Object.assign({ label, text, price }, more);

// ---- 14 keepers ----
const K = (id, sort, title, sex, line, o) => Object.assign({ id, sort, title, sex, line, since: 3, pic: 'keeper-' + id, want: 'coin', wants: 'Takes coin.', tempers: ['grasping', 'fair', 'open'], always: [], from: [], n: 0 }, o);
const KEEPERS = [
  K('apothecary', 'healer', 'Apothecary', 'm', 'Eat and drink with measure, and defy the doctors. He sells to everybody else.', { stand: 'plague-doctor', moods: ['shrewd', 'jealous', 'forgetful', 'trusting'], more: ['city', 'town', 'west', 'market-town'], never: ['lone'],
    twist: 'What he sells you today works in the fights to come.', always: ['dress'], from: ['sweat', 'close', 'draught'], n: 2,
    own: Object.assign({ label: 'Three doses of poppy', price: 16, once: true }, ready(3, { guard: 10 }, 'you start with **Guard** [+10]', 'guard', 'Guard')) }),
  K('infirmarer', 'healer', 'Infirmarer', 'm', 'A man who studies revenge keeps his own wounds green.', { stand: 'hedge-priest', wants: 'Takes coin, or a **follower** who can work.', moods: ['devout', 'warworn', 'trusting', 'neighbourly'], more: ['church', 'pilgrim-road', 'village', 'hill'],
    twist: 'Leave him one of your people, and he gives you everything he has.', always: ['dress', 'close'], from: ['draught', 'sweat'], n: 1,
    own: { label: 'A pair of hands for the ward', text: '**Health** and **Nerve** up to your maximum\nRemoves every **Wound** from your deck', price: 0, pay: { k: 'follower' }, need: { follower: true }, fx: [['dismiss'], ['heal', 99], ['nerve', 9], ['mend', 'wound', 'all']], once: true } }),
  K('baker', 'rest', 'Baker', 'w', 'Many worry about flour who have bread enough. She lets you sleep by the oven.', { stand: 'camp-follower', moods: ['neighbourly', 'haggler', 'forgetful', 'sociable'], more: ['village', 'town', 'west', 'hill'],
    twist: 'Her bread goes with you, and mends a little after each fight.', always: ['meal'], from: ['sit', 'broth'], n: 1, menu: [heal('A bench by the oven', 10, 8, { once: true })],
    own: Object.assign({ label: 'Bread for the road', text: '_After each of your next [5] won fights:_ **Health** [+4]', price: 12, once: true }, law('kprep', { n: 5, heal: 4 }, 'You heal [4] Health after each of your next 5 won fights.', { n: 5, sym: 'body', tag: 'After fights' })) }),
  K('cockpit-keeper', 'rest', 'Cockpit-Keeper', 'm', 'A cock is brave on his own dunghill. He has room at the inn for people as well.', { stand: 'outlaw-chief', moods: ['gambler', 'drinker', 'unimpressed', 'crooked'], more: ['market-town', 'city', 'north', 'old-road'],
    twist: 'He bets on birds, and on you: win your next fight in good health, and he pays.', always: ['sleep', 'dice'], from: ['broth', 'sit', 'stray'], n: 1,
    own: Object.assign({ label: 'A bet on yourself', text: '_You win your next fight with half your **Health** or more:_ **Coin** [+30]\n_Else:_ nothing', price: 12, once: true }, law('kprep', { n: 1, bet: 30 }, 'You get [30] coin if you win your next fight and have half your Health or more after it.', { n: 1, sym: 'coin', tag: 'If you win' })) }),
  K('goldsmith', 'smith', 'Goldsmith', 'm', 'Men may buy gold too dear. He buys it back.', { stand: 'magistrate', wants: 'Takes coin. Buys **gear**.', moods: ['shrewd', 'snobbish', 'covetous', 'jealous'], more: ['city', 'west', 'town', 'east'], never: ['lone', 'village'],
    twist: 'The one place where your gear can be turned into coin.', always: ['temper'], from: ['scrap', 'planish'], n: 1, menu: [{ ware: 'gear', tier: [1, 2], slot: 'charm' }],
    own: Object.assign({ label: 'Melted down', text: '**Coin**: half the price of the piece', price: 0, pay: { k: 'gear' }, once: true }, law('kmelt', true, 'Choose 1 piece of your gear. You lose it, and get half its price in coin.', { sym: 'coin', tag: 'Half its price' })) }),
  K('bell-founder', 'smith', 'Bell-Founder', 'm', 'The bell always says what the fool is thinking.', { stand: 'smith', moods: ['slow', 'devout', 'proud', 'hurried'], more: ['church', 'town', 'high', 'pilgrim-road'],
    twist: 'He melts two cards of yours together, and casts a better one.', always: ['temper'], from: ['planish', 'iron', 'body'], n: 2,
    own: { label: 'Two into one', text: 'Removes 2 cards of your choice from your deck\nYou may add 1 of 3 Rare cards to your deck', price: 24, once: true, fx: [['remove', { n: 2, burden: false, then: [['cards', { n: 3, tier: [2, 2], title: 'Out of the mould' }]] }]], gives: [{ k: 'cards', n: 3, tier: [2, 2], type: null, text: 'Then you may add 1 of 3 Rare cards to your deck.' }] } }),
  K('copyist', 'trader', 'Copyist', 'w', 'Of making many books there is no end. She has stopped looking for it.', { stand: 'pilgrim', moods: ['forgetful', 'slow', 'trusting', 'devout'], more: ['church', 'city', 'west', 'town'], never: ['lone'],
    twist: 'She makes a second one of a card you already have.', always: ['cardLow', 'cardMid'], from: ['scrap', 'charm'], n: 1,
    own: Object.assign({ label: 'A fair copy', text: 'You get a second copy of 1 Common or Uncommon card in your deck', price: 26, once: true }, law('kcopy', { tier: 1 }, 'Choose 1 Common or Uncommon card in your deck. A second one like it joins your deck.', { sym: 'card', tag: 'A second one' })) }),
  K('chart-maker', 'trader', 'Chart-Maker', 'w', 'Half of it she has walked. She will not say which half.', { stand: 'relic-thief', moods: ['talkative', 'proud', 'gambler', 'jealous'], more: ['sea', 'ferry', 'city', 'town', 'west'],
    twist: 'She sells the whole neighbourhood at once.', always: ['pack', 'cardLow'], from: ['gearLow', 'mule'], n: 1,
    own: { label: 'The sheet for these parts', text: 'Every town and every service within [8] moves is shown on the map', price: 14, once: true, fx: [['reveal', { n: 99, within: 8, kind: 'town' }], ['reveal', { n: 99, within: 8, kind: 'service' }]] } }),
  K('auctioneer', 'trader', 'Auctioneer', 'm', 'If a man knew what would be dear, he would need to trade for only one year.', { stand: 'castellan', wants: 'Takes all your coin for the last lot.', moods: ['haggler', 'hurried', 'snobbish', 'crooked'], more: ['city', 'market-town', 'town', 'east'], never: ['lone', 'village'],
    twist: 'His last lot costs whatever you have left. Spend the rest first.', always: ['gearLow', 'gearMid'], from: ['cardLow', 'charm', 'pack'], n: 1,
    own: { label: 'The last lot', text: 'You may take 1 of 3 Rare pieces of gear', price: 0, pay: { k: 'purse', least: 40 }, fx: [['gears', { n: 3, tier: [2, 2], title: 'The last lot' }]], once: true } }),
  K('dancing-master', 'trainer', 'Dancing-Master', 'm', 'The next time you dance, watch whom you take by the hand.', { stand: 'duelist', moods: ['snobbish', 'talkative', 'proud', 'sociable'], more: ['west', 'city', 'town', 'fallen-hall'],
    twist: 'He puts your weight on the other foot: more Finesse, and less of something else.', always: ['lesson', 'ward'], from: ['habit', 'wait'], n: 1,
    own: Object.assign({ label: 'Weight on the other foot', text: '**Finesse** [+1]\n1 other attribute of your choice [-1]', price: 12, once: true }, law('kless', { up: 'finesse' }, 'Your Finesse rises by 1. 1 other attribute of your choice falls by 1.', { sym: 'finesse', tag: 'Finesse +1' })) }),
  K('chess-player', 'trainer', 'Chess-Player', 'w', 'She lost once. She will show you the position.', { stand: 'grave-bride', moods: ['unimpressed', 'superstitious', 'gambler', 'jealous'], more: ['high', 'city', 'garrison', 'east'],
    twist: 'She teaches you to see what comes, three rounds ahead.', always: ['wait', 'habit'], from: ['lesson', 'drill'], n: 1,
    own: Object.assign({ label: 'Mate in three', price: 14, once: true }, ready(3, { foresee: 3 }, 'you see the enemy’s cards for the next [3] rounds', 'sight', 'Foresight')) }),
  K('sin-eater', 'shrine', 'Sin-Eater', 'w', 'She eats it off your chest with bread and salt. She has put on weight.', { stand: 'bog-witch', moods: ['superstitious', 'hurried', 'rough', 'grieving'], more: ['hill', 'high', 'village', 'heath', 'lone'], never: ['city'],
    twist: 'The more Burdens you carry, the more good she does you.', always: ['confess', 'candle'], from: ['vigil', 'lay'], n: 1,
    own: Object.assign({ label: 'Bread and salt', text: '**Health** [+5] for each **Burden** in your deck\n> The **Burdens** stay', price: 6, need: { burden: 'any' }, once: true }, law('kper', { of: 'any', heal: 5 }, 'You heal [5] Health for each Burden in your deck.', { sym: 'body', tag: 'Health' })) }),
  K('sanctuary-keeper', 'shrine', 'Sanctuary-Keeper', 'm', 'Nearest to the church, farthest from God. He has the key.', { stand: 'gaoler', moods: ['devout', 'covetous', 'trusting', 'loyal'], more: ['church', 'city', 'town', 'pilgrim-road'],
    twist: 'Whoever hunts you is told a long story at his door.', always: ['lay', 'vigil'], from: ['candle', 'blessing', 'water'], n: 1,
    own: Object.assign({ label: 'He never saw you', text: 'Whoever is after you falls [3] days behind', price: 10, once: true }, law('kbehind', 3, 'Whoever is after you is [3] days farther behind.', { sym: 'hound', tag: '3 days' })) }),
  K('letter-cutter', 'shrine', 'Letter-Cutter', 'm', 'Gravestones tell the truth for about forty years. He charges by the letter.', { stand: 'charcoal-burner', moods: ['slow', 'grieving', 'sociable', 'haggler'], more: ['town', 'village', 'north', 'battlefield', 'catacomb'],
    twist: 'He cuts your name into a church wall, and people read it.', always: ['lay'], from: ['confess', 'vigil', 'candle'], n: 2,
    own: Object.assign({ label: 'Your name on the wall', text: '**Renown** [+1]', price: 24, once: true }, renown(1)) }),
];

// ---- the same people in the Gauntlet, where there is no map and no Renown (as in data/road.js) ----
const STEPS = 'What waits at the hidden steps of this stretch and of the next is shown';
const ROAD = {
  'chart-maker': { own: Object.assign({ label: 'The sheet for these parts', text: STEPS, price: 8, once: true }, law('kroad', { steps: 2 }, 'You see what waits at the hidden steps of this stretch and of the next.', { sym: 'road', tag: 'The road ahead' })) },
  'sanctuary-keeper': { line: 'Nearest to the church, farthest from God. He has the key, and no church.', own: { label: 'He never saw you', text: '_Your next fight:_ the enemy plays no card in round 1', price: 9, once: true, fx: [['carry', 'gateIdle', true]] } },
  'letter-cutter': { own: Object.assign({ label: 'Your name on the next stone', price: 14, once: true }, ready(2, { fear: 6 }, 'the enemy starts with [6] **Fear**', 'fear', 'Fear')) },
};

// ---- 12 strangers ----
const X = (id, title, sex, stand, line, offer, more) => Object.assign({ id, title, sex, stand, line, pic: 'stranger-' + id, offer }, more);
const STRANGERS = [
  X('oath-helper', 'Oath-Helper', 'm', 'bruiser', 'He will swear that you were never there. For more he brings eleven friends.',
    O('Eleven friends', 'Your **Favour** with this realm [+2]\n**Guilt** in your deck [+1!]', 14, Object.assign({ foul: true }, both(favour(2), fx([['burden', 'guilt', 1]]))))),
  X('surgeons-pupil', 'Surgeon’s Pupil', 'm', 'plague-doctor', 'He pays to look, and draws what he sees. His hands shake.',
    O('Let him look', '**Coin** [+6] for each **Wound** in your deck\n> The **Wounds** stay', 0, Object.assign({ need: { burden: 'wound' } }, law('kper', { of: 'wound', coin: 6 }, 'You get [6] coin for each Wound in your deck.', { sym: 'coin', tag: 'Coin' }))), { more: ['city', 'battlefield', 'west'] }),
  X('town-gossip', 'Town Gossip', 'w', 'camp-follower', 'She knows who waters the ale. They all know that she knows.',
    O('A word from her', 'Every keeper in this town asks [15]% less today', 6, law('kword', 15, 'Every keeper in this town asks 15% less today.', { sym: 'coin', tag: 'Lower prices' })), { w: 1.5 }),
  X('young-heir', 'Young Heir', 'm', 'squire', 'Death at one door, and the heir at the other. He came in with a bottle.',
    O('Toss him for it', '_50 in 100:_ your **coin** is doubled, by [40] at most\n_50 in 100:_ you lose as much', 0, Object.assign({ need: { coin: 10 } }, law('kstake', 40, 'You win or lose as much coin as you carry, 40 at most.', { sym: 'coin', tag: 'Double or lose' }))), { more: ['city', 'high', 'fallen-hall'] }),
  X('sword-swallower', 'Sword-Swallower', 'w', 'cutpurse', 'Nobody in the first row is eating.',
    O('Hold the hilt for her', '_With Will 3 or more:_ **Nerve** up to your maximum\n_With less:_ **Dread** in your deck [+1!]', 0, { fx: [['test', 'will', 3, [['nerve', 9]], [['burden', 'dread', 1]]]] }), { more: ['market-town', 'city'] }),
  X('wandering-scholar', 'Wandering Scholar', 'm', 'assassin', 'He wears yellow, knows the black art, and owes the inn for a week.',
    O('A bout behind the inn', '_With Finesse 3 or more:_ **Upgrade** 1 card of your choice\n_With less:_ **Health** [-6]', 0, { need: { body: 6 }, fx: [['test', 'finesse', 3, [['upgrade', { n: 1 }]], [['body', -6]]]] })),
  X('marriage-broker', 'Marriage-Broker', 'w', 'abbess', 'There are many fair words in the making of a marriage, and few when the dowry is paid.',
    O('Be her rich cousin for an hour', '_With Presence 3 or more:_ **Coin** [+16]\n_With less:_ **Nerve** [-1]', 0, { need: { nerve: 1 }, fx: [['test', 'presence', 3, [['coin', 16]], [['nerve', -1]]]] })),
  X('poppy-seller', 'Poppy-Seller', 'w', 'herbwife', 'Poppy eases pain and brings on sleep. It does not say when to stop.',
    O('A night without dreams', '**Health** [+20]\n_Your next fight:_ you draw only [4] cards a round', 5, both(fx([['heal', 20]]), law('kprep', { n: 1, terms: { hand: 4 } }, 'You draw only 4 cards a round in your next fight.', { n: 1, bad: true, sym: 'card', tag: '4 cards a round' })))),
  X('crimp', 'Crimp', 'm', 'toll-breaker', 'He asks which of your people can row.',
    O('Sell him one of yours', '1 **follower** of your choice leaves you\n**Coin** [+24]\n**Guilt** in your deck [+1!]', 0, { foul: true, need: { follower: true }, fx: [['dismiss'], ['coin', 24], ['burden', 'guilt', 1]] }), { more: ['sea', 'ferry', 'west'] }),
  X('twice-struck-man', 'Twice-Struck Man', 'm', 'wildman', 'Lightning has found him twice. People do not stand next to him.',
    O('Take his hand', '**Upgrade** 2 random cards\n1 random card is removed from your deck', 0, both(fx([['upgrade', { n: 2, random: true }]]), law('klose', 1, '1 card of yours, chosen at random, is removed from your deck. It is no Burden.', { bad: true, sym: 'remove', tag: '1 random card' })))),
  X('mask-maker', 'Mask-Maker', 'w', 'grave-bride', 'She makes them from memory.',
    O('A face for the road', '', 10, ready(2, { fear: 6 }, 'the enemy starts with [6] **Fear**', 'fear', 'Fear'))),
  X('exile', 'Exile', 'm', 'hedge-knight', 'Many aunts, many uncles, many kin, and few friends. He asks if you have been past his house.',
    O('Tell him how it is at home', 'You may take 1 of 2 pieces of gear for the Charm slot, Uncommon or Rare', 0, { pay: { k: 'news' }, fx: [['gears', { n: 2, tier: [1, 2], slot: 'charm', title: 'From his finger' }]] })),
];

// ---- 10 happenings of a town's day. flat: no keeper's temper counts today. first: what the first thing bought in the town today costs, in hundredths more or less ----
const DAYS = [
  { id: 'price-cry', name: 'The prices are cried', line: 'Counting often makes good friends. The crier reads every price aloud, and the shops hate him.', does: 'No keeper’s **temper** counts today. Everybody asks the usual price.', flat: true, only: ['town', 'city'] },
  { id: 'candle-sale', name: 'A sale by the candle', line: 'All the winning is in the first buying. They bid until the candle is out.', does: 'The first thing you buy from a keeper of this town today costs [30]% less.', first: -30, only: ['town', 'city', 'west'], w: 1.2 },
  { id: 'wolf-heads', name: 'Wolf heads are paid', line: 'When the cattle come down from the hills, the wolves come down too, to earn their living.', more: ['hill', 'north', 'high', 'village'],
    offer: O('Show what you have killed', '**Coin** [+30]', 0, { pay: { k: 'trophy' }, fx: [['coin', 30]] }) },
  { id: 'dole', name: 'Bread at the church door', line: 'Fools make feasts, and wise men eat them.',
    offer: O('Stand in the line', '**Health** [+10]\n_If you carry 25 coin or more:_ **Guilt** in your deck [+1!]', 0, both(fx([['heal', 10]]), law('kdole', 25, 'If you carry 25 coin or more, 1 Guilt is added to your deck.', { bad: true, sym: 'burden', tag: 'With 25 coin' }))) },
  { id: 'pig-trial', name: 'A pig is on trial', line: 'Show me the man, and I will show you the law. The pig has a lawyer.', only: ['village', 'town'],
    offer: O('Speak for the pig', '_With Presence 3 or more:_ your **Favour** with this realm [+1]\n_With less:_ **Nerve** [-1]', 0, { need: { nerve: 1 }, fx: [['test', 'presence', 3, [['law', 'kfavour', 1]], [['nerve', -1]]]] }) },
  { id: 'boy-bishop', name: 'The boy bishop', line: 'A boy of ten is bishop until sunset. He has forbidden lessons.', does: 'Shrines ask [50]% less today. Trainers ask [30]% more.', prices: [{ sorts: ['shrine'], pct: -50 }, { sorts: ['trainer'], pct: 30 }], more: ['church', 'city', 'town'] },
  { id: 'dark-noon', name: 'Dark at noon', line: 'It was dark at noon for as long as a psalm takes. The cocks crowed twice.', does: 'Shrines ask [40]% more today. Everybody else asks [15]% less.', prices: [{ sorts: ['shrine'], pct: 40 }, { sorts: ['healer', 'rest', 'smith', 'trader', 'trainer'], pct: -15 }], w: .7,
    offer: O('Ring the bell with them', 'Costs no **coin**\n**Health** [-3]\n**Dread** in your deck [-1!]', 0, { need: { burden: 'dread', body: 3 }, fx: [['body', -3], ['mend', 'dread', 1]] }) },
  { id: 'smiths-wager', name: 'The smiths strike for a wager', line: 'A good piece of steel is worth a penny. Today it is worth a crowd.', does: 'Smiths ask [25]% less today.', prices: [{ sorts: ['smith'], pct: -25 }], only: ['town', 'city', 'mine', 'hill'],
    offer: O('Take the third hammer', '_With Might 3 or more:_ **Upgrade** 1 random card\n_With less:_ **Health** [-5]', 0, { need: { body: 5 }, fx: [['test', 'might', 3, [['upgrade', { n: 1, random: true }]], [['body', -5]]]] }) },
  { id: 'old-company', name: 'The old company dines', line: 'Fourteen places are laid. Five of them are taken.', more: ['north', 'high', 'garrison', 'battlefield'],
    offer: O('Sit with them', '**Health** [+6] for each **Wound** in your deck\n> The **Wounds** stay', 0, Object.assign({ need: { burden: 'wound' } }, law('kper', { of: 'wound', heal: 6 }, 'You heal [6] Health for each Wound in your deck.', { sym: 'body', tag: 'Health' }))) },
  { id: 'feud', name: 'Two houses are out', line: 'They have fought over a ditch since their grandfathers. The ditch is dry.', does: 'Healers ask [25]% more today.', prices: [{ sorts: ['healer'], pct: 25 }],
    offer: O('Stand between them', 'Costs no **coin**\n**Health** [-8]\n**Renown** [+1]', 0, Object.assign({ need: { body: 8 } }, both(fx([['body', -8]]), renown(1)))) },
];

// ---- where the lines come from that people wrote ----
const PROV = 'A Collection of Scotch Proverbs, 1663 (gutenberg.org/ebooks/7018)';
const FROM = {
  apothecary: ['Eat and drink measurely, and defie the mediciners.', PROV], infirmarer: ['This is certain, that a man that studieth revenge, keeps his own wounds green, which otherwise would heal, and do well.', 'Francis Bacon, Essays: Of Revenge (gutenberg.org/ebooks/575)'],
  baker: ['Many cares for meal that has baken bread enough.', PROV], 'cockpit-keeper': ['A Cock is crouse upon his own midding.', PROV], goldsmith: ['Men may buy Gold over dear.', PROV], 'bell-founder': ['As the fool thinks ay the bell clinks.', PROV],
  copyist: ['of making many books there is no end;', 'King James Bible, Ecclesiastes 12:12 (gutenberg.org/ebooks/10)'], auctioneer: ['If a man knew what would be dear, he would be but Merchant for a year.', PROV], 'dancing-master': ['The next time ye dance, wit whom ye take by the hand.', PROV],
  'sanctuary-keeper': ['Neirest to the Kirk, farthest fra God.', PROV], 'letter-cutter': ['Gravestones tell truth scarce forty years.', 'Sir Thomas Browne, Hydriotaphia, 1658 (gutenberg.org/ebooks/586)'],
  'young-heir': ['Dead at the one door, and heirship at the other.', PROV], 'wandering-scholar': ['These are beggars or adventurers who wear yellow garments, come from Venusberg, know the black art, and are called rambling scholars.', 'The Book of Vagabonds and Beggars, translated by J. C. Hotten, 1860 (gutenberg.org/ebooks/46287)'],
  'marriage-broker': ['There are many fair words in the marriage making, but few in the tochergood paying.', PROV], 'poppy-seller': ['Poppy seeds, ease pain, provoke sleep.', 'Nicholas Culpeper, The Complete Herbal, 1653 (gutenberg.org/ebooks/49513)'], exile: ['Many Aunts, many Eames, many kin, and few friends.', PROV],
  'price-cry': ['Oft counting makes good friends.', PROV], 'candle-sale': ['All the winning is in the first buying.', PROV], 'wolf-heads': ['When the cattle come down from the hills the wolves come down also to get their livelihood.', 'The Master of Game, about 1410 (gutenberg.org/ebooks/43452)'],
  dole: ['Fools make feasts, and wise men eat them.', PROV], 'pig-trial': ['Shew me the man, and I will shew you the Law.', PROV], 'smiths-wager': ['A good piece steil is worth a penny.', PROV],
};

const api = { TEMPERS, MOODS, KEEPERS, ROAD, STRANGERS, DAYS, FROM };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.X3KData = api;
})(typeof self !== 'undefined' ? self : this);
