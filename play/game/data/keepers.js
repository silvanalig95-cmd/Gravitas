// Gravitas: the keepers. A service at a place is kept by a person, dealt for the run from the pool of that trade (play/game/keepers.js).
// The catalogue for readers is design/world/living/KEEPERS.md. The direction is design/world/living/LIVING.md, section 12.
//
// A trade (TRADES) has a larger list of offers, each under a short id. A keeper (KEEPERS) takes some of them and adds one that nobody else has:
//   id, sort          which trade: healer, rest, smith, trader, trainer, shrine (the six sorts of play/game/land.js)
//   title             what the person is called after the given name: "Morweth the Herb-Wife". The given name is dealt in the sound of the realm
//   sex               'm' or 'w': which list of given names
//   line              one line of flavour
//   pic, stand        the picture of their own (art/studio: figure/<pic>), and the figure whose placeholder stands in until it is painted
//   want              what they take in payment, in a word (it picks the symbol): coin, trophy, card, health, nerve, debt, promise, news, favour, free
//   wants             the same as a short sentence, for the keeper's sheet and the town's. Its keyword stands in **bold**
//   twist             what is different about this one, in a sentence (for the catalogue, and for whoever balances)
//   tempers           the tempers this person can have (TEMPERS). One is dealt for the place
//   always, from, n   the offers of the trade this keeper always has, and those of which n are drawn for the place
//   menu              offers of the trade as this keeper makes them: at another price, for another payment
//   own               the one offer nobody else has
//   second            true: this person never sells the plain thing of the trade for coin, and so is never the only door. Where a site would be left
//                     without a plain way to buy Health (or, in a town, without a plain upgrade or removal), another keeper is dealt in their place
//   since             2: came into the game later. Runs begun before that (no S.map.folk) keep the people they had. 3: later still (data/x3k.js); runs with S.map.folk below 3 keep theirs
//   moods             the tempers of data/x3k.js that suit this person, two to four. `tempers` holds the three old ones, dealt once in five times
//   more, never       where this person is met 3 times as often, and where never: a sound of a realm (east, west, north, high, hill, church, sea),
//                     a kind of land (garrison, mine, …), or a place (lone, village, town, city)
// An offer is written as in data/sheet.js (label, text, price, need, fx, once, some, ware), with these additions, which keepers.js reads:
//   pay    { k: 'trophy' | 'card' | 'news' | 'errand' | 'debt', tier, type, same }   paid with a trophy, with a card out of your deck (of a rarity or better, of a type,
//          or `same`: of the rarity of the ware or better), with fresh news, with a promise, or with a Debt taken into your deck. No coin
//   free   'favour' | 'guiltless'      costs nothing for those the realm favours (Favour +2 or more), or for a deck with no Guilt
//   scale  { by: 'wound', per, min }   the price changes by `per` coin for each Wound in your deck, and never falls below `min`
//   cut    50                          a ware at this share of its usual price, in hundredths
//   risk   fx                          what else happens when a ware is bought
//   wears  6                           an upgrade that holds for this many fights
//   gives  [...]                       what the offer does through a rule of keepers.js (['law', 'klater' | 'kfavour' | 'knews' | 'kwear']), for the sheet:
//                                      { k: 'law', id: the rule, n, text }
(function (root) { 'use strict';

// ---- the pieces offers are written with ----
const heal = (label, n, price, o) => Object.assign({ label, text: `**Health** [+${n}]`, price, fx: [['heal', n]] }, o);
const nerve = (label, price, o) => Object.assign({ label, text: '**Nerve** [+1]', price, fx: [['nerve', 1]], once: true }, o);
const wound = (label, price, o) => Object.assign({ label, text: '**Wound** in your deck [-1!]', price, need: { burden: 'wound' }, fx: [['mend', 'wound', 1]] }, o);
const lift = (label, id, name, price, o) => Object.assign({ label, text: `**${name}** in your deck [-1!]`, price, need: { burden: id }, fx: [['mend', id, 1]] }, o);
const upgrade = (label, price, type, o) => Object.assign({ label, text: `**Upgrade** 1 ${type ? (type === 'guard' ? '**Guard card**' : `**${type}** card`) : 'card'} of your choice`, price, fx: [['upgrade', type ? { n: 1, type } : { n: 1 }]], once: true }, o);
const remove = (label, price, o) => Object.assign({ label, text: 'Removes 1 card of your choice from your deck for the rest of the run\n> Not a **Burden**', price, fx: [['remove', { n: 1, burden: false }]], once: true }, o);
const hire = (label, id, name, price, o) => Object.assign({ label, text: `${name} joins you as a **follower**`, price, need: { room: true }, fx: [['follower', id]], once: true }, o);
const gear = (tier, slot, o) => Object.assign({ ware: 'gear', tier }, slot ? { slot } : null, o);
const card = (tier, o) => Object.assign({ ware: 'card', tier }, o);
// what happens after you have won n more fights (a rule of keepers.js: later)
const later = (n, fx) => ({ fx: [['law', 'klater', { n, fx }]], gives: [{ k: 'law', id: 'klater', n, fx, text: `This comes after you have won ${n} more ${n === 1 ? 'fight' : 'fights'}.` }] });
// your favour with the realm you stand in rises or falls
const favour = n => ({ fx: [['law', 'kfavour', n]], gives: [Object.assign({ k: 'law', id: 'kfavour', n, text: `Your favour with the realm you stand in ${n > 0 ? 'rises' : 'falls'} by ${Math.abs(n)}.` }, n < 0 ? { bad: true } : null)] });
// you carry fresh news from here
const news = () => ({ fx: [['law', 'knews']], gives: [{ k: 'law', id: 'knews', text: 'You carry fresh news. It is fresh for 7 days.' }] });
const both = (...parts) => ({ fx: parts.flatMap(p => p.fx || []), gives: parts.flatMap(p => p.gives || []) });
const fx = l => ({ fx: l });

// ---- the tempers: one word on the sheet, and the price in coin follows it ----
const TEMPERS = {
  grasping: { name: 'Grasping', pct: 20, text: 'Asks [20]% more **coin** than others of the trade.' },
  fair: { name: 'Fair', pct: 0, text: 'Asks the usual price.' },
  open: { name: 'Open-handed', pct: -15, text: 'Asks [15]% less **coin** than others of the trade.' } };
// A keeper you have paid before knows you: from then on that keeper asks this much less coin, in hundredths. A grasping keeper does not.
const KNOWN = 10;

// ---- the trades: the larger list each keeper draws from ----
const TRADES = {
  healer: { name: 'A healer', offers: {
    dress: heal('Wounds dressed', 10, 10),
    poultice: heal('A poultice', 6, 5),
    close: wound('A Wound closed', 14),
    draught: nerve('A draught for the nerves', 6),
    sweat: lift('Sweated out', 'dread', 'Dread', 8),
    blood: { label: 'Sell blood', text: '**Health** [-6]\n**Coin** [+8]', price: 0, fx: [['body', -6], ['coin', 8]], once: true },
    iron: { label: 'The iron, since it is hot', text: '**Health** [-3]\n**Wound** in your deck [-1!]', price: 6, need: { burden: 'wound' }, fx: [['body', -3], ['mend', 'wound', 1]] },
    ward: { label: 'Three days abed', text: '**Health** up to your maximum', price: 24, fx: [['heal', 99]], once: true },
    novice: hire('A novice who wants the road', 'runaway-novice', 'The Runaway Novice', 10, { some: 3 }),
    herbwife: hire('A woman who knows the hedges', 'herb-wife', 'The Herb-Wife', 18, { some: 3 }) } },
  rest: { name: 'A place to rest', offers: {
    sleep: heal('A night’s sleep', 12, 10, { once: true }),
    meal: heal('A meal', 5, 5),
    sit: nerve('Sit a while', 6),
    mend: wound('A Wound rested', 14, { once: true }),
    stray: hire('A stray at the fire', 'hound', 'The Stray Hound', 12, { some: 2 }),
    alewife: hire('She will keep your pot', 'alewife', 'The Alewife', 12, { some: 3 }),
    gleeman: hire('A singer for the road', 'gleeman', 'The Gleeman', 18, { some: 3 }),
    pilgrim: hire('A pilgrim falls in with you', 'pilgrim', 'The Pilgrim', 16, { some: 3 }),
    broth: heal('Broth', 8, 8),
    dice: { label: 'Dice by the hearth', text: '_50 in 100:_ **Coin** [+8]\n_50 in 100:_ **Coin** [-6]', price: 0, need: { coin: 6 }, fx: [['chance', .5, [['coin', 8]], [['coin', -6]]]], once: true } } },
  smith: { name: 'A smith', offers: {
    temper: upgrade('Temper', 20, null),
    planish: { label: 'Whatever is on top', text: '**Upgrade** 1 random card', price: 12, fx: [['upgrade', { n: 1, random: true }]], once: true },
    hand: gear([0, 2], 'hand'),
    off: gear([0, 2], 'off'),
    body: gear([0, 2], 'body'),
    iron: { label: 'The iron, since it is hot', text: '**Health** [-3]\n**Wound** in your deck [-1!]', price: 8, need: { burden: 'wound' }, fx: [['body', -3], ['mend', 'wound', 1]] },
    scrap: remove('Scrap taken', 15),
    journeyman: hire('The journeyman', 'journeyman-smith', 'The Journeyman Smith', 22, { some: 3 }),
    squire: hire('A squire without a knight', 'squire', 'The Squire', 20, { some: 3 }) } },
  trader: { name: 'A trader', offers: {
    gearLow: gear([0, 1]),
    gearMid: gear([1, 2]),
    pack: gear([0, 1], 'pack'),
    charm: gear([0, 2], 'charm'),
    cardLow: card([0, 1]),
    cardMid: card([1, 2]),
    pie: heal('Pie and small beer', 6, 6),
    boy: hire('A boy who knows the town', 'gutter-boy', 'The Gutter Boy', 8, { some: 2 }),
    pedlar: hire('He walks your way', 'pedlar', 'The Pedlar', 20, { some: 3 }),
    mule: hire('A mule, sound enough', 'pack-mule', 'The Pack Mule', 14, { some: 3 }),
    edge: upgrade('An hour at the grindstone', 20, null),
    scrap: remove('Scrap taken', 15) } },
  trainer: { name: 'A trainer', offers: {
    lesson: upgrade('A lesson', 20, null),
    bout: { label: 'A bout with the master', text: 'Costs no **coin**\n**Health** [-6]\n**Upgrade** 1 card of your choice', price: 0, fx: [['body', -6], ['upgrade', { n: 1 }]], once: true },
    habit: remove('A habit beaten out of you', 15),
    drill: { label: 'Drill', text: 'You may add 1 of 3 **attack** cards to your deck', price: 14, fx: [['cards', { n: 3, tier: [0, 1], type: 'attack', school: 'any' }]] },
    ward: { label: 'Ward', text: 'You may add 1 of 3 **Guard cards** to your deck', price: 14, fx: [['cards', { n: 3, tier: [0, 1], type: 'guard', school: 'any' }]] },
    blade: hire('A man who needs the work', 'hired-blade', 'The Hired Blade', 20, { some: 2 }),
    wait: { label: 'Learn to wait', text: '1 card of your choice is **Held** from now on', price: 18, fx: [['hold']], once: true } } },
  shrine: { name: 'A shrine', offers: {
    lay: remove('Lay it down', 15),
    confess: lift('Confess', 'guilt', 'Guilt', 8),
    candle: lift('A candle against the dark', 'dread', 'Dread', 8),
    vigil: nerve('Keep a short vigil', 5),
    blessing: { label: 'A blessing', text: '**Maximum Health** [+2]\n**Health** [+2]', price: 16, fx: [['max', 2]], once: true },
    sexton: hire('A sexton with no parish left', 'sexton', 'The Sexton', 12, { some: 3 }),
    water: heal('Water from the font', 6, 5) } } };

// ---- the keepers ----
const K = (id, sort, title, sex, line, o) => Object.assign({ id, sort, title, sex, line, pic: 'keeper-' + id, want: 'coin', wants: 'Takes coin.', tempers: ['grasping', 'fair', 'fair', 'open'], always: [], from: [], n: 0 }, o);
const KEEPERS = [
  // ---------------------------------------------------------------- healers
  K('leech', 'healer', 'Leech', 'm', 'Paid first. He has buried the ones who meant to pay after.', { stand: 'plague-doctor', tempers: ['grasping', 'grasping', 'fair'],
    twist: 'Good work for coin, and he buys what he sells: your blood, once, at a better price than anyone.', always: ['dress', 'close'], from: ['draught', 'poultice', 'ward'], n: 1,
    own: { label: 'Bled into his jars', text: '**Health** [-5]\n**Coin** [+9]', price: 0, fx: [['body', -5], ['coin', 9]], once: true } }),
  K('herbalist', 'healer', 'Herbalist', 'w', 'She takes no coin. Coin does not grow back.', { second: true, w: 3, stand: 'herbwife', want: 'trophy', wants: 'Takes **trophies**, never coin.', tempers: ['fair'], more: ['heath', 'standing-stones', 'hill', 'village'],
    twist: 'Never coin. Her strong work costs a trophy out of your deck. Her small work costs a promise.', always: [], from: [], n: 0,
    menu: [{ label: 'A strong poultice', text: '**Health** [+20]', price: 0, pay: { k: 'trophy' }, fx: [['heal', 20]], once: true },
      { label: 'A Wound drawn', text: 'Removes every **Wound** from your deck', price: 0, pay: { k: 'trophy' }, need: { burden: 'wound' }, fx: [['mend', 'wound', 'all']], once: true },
      { label: 'Gather for her, later', text: '**A Promise** in your deck [+1!]\n**Health** [+10]', price: 0, pay: { k: 'errand' }, fx: [['heal', 10]], once: true }],
    own: { label: 'What the heath gives', text: 'Removes 1 **Burden** of your choice from your deck', price: 0, pay: { k: 'trophy' }, need: { burden: 'any' }, fx: [['remove', { n: 1, burden: 'only' }]], once: true } }),
  K('bone-setter', 'healer', 'Bone-Setter', 'm', 'He does one thing. You will hear it done.', { second: true, w: 2, stand: 'executioner', tempers: ['fair', 'open'],
    twist: 'Only Wounds, at less than half the price, and each one costs Health now. He sells no Health.', always: [], from: ['draught'], n: 1,
    menu: [{ label: 'Set and bound', text: '**Health** [-4]\n**Wound** in your deck [-1!]', price: 6, need: { burden: 'wound' }, fx: [['body', -4], ['mend', 'wound', 1]] },
      { label: 'All of it at once', text: '**Health** [-9]\nRemoves every **Wound** from your deck', price: 12, need: { burden: 'wound' }, fx: [['body', -9], ['mend', 'wound', 'all']], once: true }],
    own: { label: 'An old break, broken again', text: '**Health** [-10]\n**Maximum Health** [+4]\n**Health** [+4]', price: 10, need: { body: 10 }, fx: [['body', -10], ['max', 4]], once: true } }),
  K('grey-sister', 'healer', 'Grey Sister', 'w', 'She washes your feet first. Then she looks at you.', { stand: 'abbess', want: 'free', wants: 'Free to a deck with no **Guilt**.', tempers: ['open'], more: ['church', 'pilgrim-road', 'catacomb'],
    twist: 'Her bed and her infirmary cost nothing while there is no Guilt in your deck. Her best work costs a promise.', always: [], from: ['novice', 'draught'], n: 1,
    menu: [heal('Bread and a bed', 12, 10, { once: true, free: 'guiltless' }), wound('The infirmary', 14, { free: 'guiltless' })],
    own: { label: 'She asks one thing of you', text: '**A Promise** in your deck [+1!]\n**Health** up to your maximum\n**Nerve** up to your maximum', price: 0, pay: { k: 'errand' }, fx: [['heal', 99], ['nerve', 9]], once: true } }),
  K('field-surgeon', 'healer', 'Field Surgeon', 'm', 'He has done this four hundred times, mostly in the dark.', { stand: 'sergeant', more: ['battlefield', 'garrison', 'north', 'fallen-hall'],
    twist: 'The more Wounds you carry, the less he asks for each thing. And he has the saw.', always: [], from: ['iron', 'poultice'], n: 1,
    menu: [heal('Stitched in a row', 10, 12, { scale: { by: 'wound', per: -2, min: 4 } }), wound('A Wound closed', 14, { scale: { by: 'wound', per: -2, min: 6 } })],
    own: { label: 'The saw', text: 'Removes every **Wound** from your deck\n**Maximum Health** [-2]', price: 22, need: { burden: 'wound' }, fx: [['mend', 'wound', 'all'], ['max', -2]], once: true, scale: { by: 'wound', per: -2, min: 10 } } }),
  K('quack', 'healer', 'Quack', 'm', 'Half the price of a leech. He would like you to dwell on that.', { stand: 'relic-thief', tempers: ['fair', 'open', 'open'], more: ['market-town', 'town', 'city'],
    twist: 'Half price. His Health comes after you have won 2 more fights, his pills work half the time, and his tonic is paid for later.', always: [], from: ['poultice'], n: 1,
    menu: [Object.assign({ label: 'The blue bottle', text: '_After you win 2 more fights:_ **Health** [+18]', price: 7, once: true }, later(2, [['heal', 18]])),
      { label: 'Pills for a Wound', text: '_50 in 100:_ **Wound** in your deck [-1!]\n_50 in 100:_ nothing', price: 6, need: { burden: 'wound' }, fx: [['chance', .5, [['mend', 'wound', 1]], [['say', 'The pills do nothing. He says they need time.']]]], once: true }],
    own: Object.assign({ label: 'The tonic', text: '**Health** [+14]\n_After you win 2 more fights:_ **Wound** in your deck [+1!]', price: 5, once: true }, both(fx([['heal', 14]]), later(2, [['burden', 'wound', 1]]))) }),
  K('bath-keeper', 'healer', 'Bath-Keeper', 'w', 'Hot water, a hard brush, and everything the town said this week.', { stand: 'camp-follower', more: ['town', 'city', 'west'], never: ['lone'],
    twist: 'Little Health, but Nerve, and Dread washed off. What the bath-house says costs nothing: fresh news to pay another keeper with, and sites on the map.', always: ['sweat'], from: ['poultice', 'draught'], n: 1,
    menu: [{ label: 'The hot tub', text: '**Health** [+6]\n**Nerve** [+1]', price: 8, fx: [['heal', 6], ['nerve', 1]], once: true }],
    own: Object.assign({ label: 'What the bath-house says', text: 'Costs no **coin**\nYou carry fresh **News**\n[3] unknown sites within 6 moves are shown on the map', price: 0, once: true }, both(news(), fx([['reveal', { n: 3, within: 6 }]]))) }),
  K('barber', 'healer', 'Barber', 'm', 'He bleeds, shaves, and draws teeth, with the one hand.', { stand: 'cutpurse', more: ['town', 'village'],
    twist: 'Cheap and rough. He bleeds the Dread out of you for nothing, and a pulled tooth leaves you stronger.', always: [], from: ['close', 'draught'], n: 1,
    menu: [heal('Wounds dressed', 8, 8), { label: 'Bled, as is proper', text: 'Costs no **coin**\n**Health** [-4]\n**Dread** in your deck [-1!]', price: 0, need: { burden: 'dread' }, fx: [['body', -4], ['mend', 'dread', 1]] }],
    own: { label: 'A rotten tooth drawn', text: '**Health** [-5]\n**Maximum Health** [+3]\n**Health** [+3]', price: 6, need: { body: 5 }, fx: [['body', -5], ['max', 3]], once: true } }),
  K('midwife', 'healer', 'Midwife', 'w', 'She has seen worse come out of people.', { stand: 'bog-witch', want: 'news', wants: 'Takes fresh **News** for her best work.', tempers: ['fair', 'open'], more: ['village', 'hill', 'east'],
    twist: 'She takes coin for small things. Her best work is paid with fresh news from another town.', always: ['poultice'], from: ['close', 'herbwife'], n: 1,
    menu: [{ label: 'Bound and fed', text: '**Health** [+14]', price: 0, pay: { k: 'news' }, fx: [['heal', 14]], once: true }],
    own: { label: 'She sits up with you', text: '**Guilt** in your deck [-1!]\n**Nerve** [+1]', price: 0, pay: { k: 'news' }, need: { burden: 'guilt' }, fx: [['mend', 'guilt', 1], ['nerve', 1]], once: true } }),

  // ---------------------------------------------------------------- places to rest
  K('good-house', 'rest', 'Innkeeper', 'm', 'Clean straw, a lock on the door, and a price that says so.', { stand: 'magistrate', tempers: ['grasping', 'fair'], more: ['city', 'town', 'west'], never: ['lone'],
    twist: 'Dear, and worth it: more Health than any other bed. The rider at the next table knows the road ahead.', always: ['meal'], from: ['sit', 'gleeman'], n: 1,
    menu: [heal('The best bed in the house', 20, 17, { once: true })],
    own: { label: 'The rider at the next table', text: '[4] unknown sites within 8 moves are shown on the map\nYou are told what 2 of them hold', price: 6, fx: [['reveal', { n: 2, within: 8, level: 3 }], ['reveal', { n: 2, within: 8 }]], once: true } }),
  K('thieves-kitchen', 'rest', 'Kitchen-Keeper', 'w', 'Nobody here will rob you while you are awake.', { stand: 'cutpurse', tempers: ['fair'], more: ['city', 'town', 'market-town', 'ferry'], never: ['village'],
    twist: 'The cheapest bed there is. You wake 5 coin lighter, and you know what every thief in three lands knows.', always: ['dice'], from: ['broth', 'stray'], n: 1,
    menu: [heal('A bowl, no questions', 6, 3)],
    own: { label: 'Sleep among them', text: '**Health** [+14]\n**Coin** [-5], taken while you sleep\n[5] unknown sites within 9 moves are shown on the map', price: 2, fx: [['heal', 14], ['coin', -5], ['reveal', { n: 5, within: 9 }]], once: true } }),
  K('almoner', 'rest', 'Almoner', 'm', 'A pallet, a blanket, and a look at your hands.', { stand: 'pilgrim', want: 'free', wants: 'Free to a deck with no **Guilt**.', tempers: ['open'], more: ['church', 'pilgrim-road', 'village'],
    twist: 'A night costs nothing while there is no Guilt in your deck. With no coin at all, you can work for your keep and pay in Nerve.', always: ['meal'], from: ['pilgrim', 'mend'], n: 1,
    menu: [heal('A pallet in the long room', 12, 10, { once: true, free: 'guiltless' })],
    own: { label: 'Split wood for your keep', text: 'Costs no **coin**\n**Nerve** [-1]\n**Health** [+10]', price: 0, need: { nerve: 1 }, fx: [['nerve', -1], ['heal', 10]], once: true } }),
  K('widow', 'rest', 'Widow', 'w', 'She lets the room her husband died in. She says so at the door.', { stand: 'grave-bride', want: 'news', wants: 'Takes fresh **News** for the good room.', tempers: ['fair', 'open'], more: ['village', 'high', 'north'],
    twist: 'Fresh news buys the good room. The other room is free, and you do not sleep in it alone.', always: ['meal'], from: ['sit', 'mend'], n: 1,
    menu: [{ label: 'The good room', text: '**Health** [+14]', price: 0, pay: { k: 'news' }, fx: [['heal', 14]], once: true }, heal('A bed by the hearth', 10, 9, { once: true })],
    own: { label: 'The room he died in', text: 'Costs no **coin**\n**Health** [+16]\n**Dread** in your deck [+1!]', price: 0, fx: [['heal', 16], ['burden', 'dread', 1]], once: true } }),
  K('ostler', 'rest', 'Ostler', 'm', 'He likes the horses better. He has met the riders.', { stand: 'hound-keeper', more: ['old-road', 'market-town', 'east', 'lone'],
    twist: 'A cheap bed over the stable, and he sells what the stable holds: a mule, and a dog that needs a master.', always: ['meal'], from: ['sit', 'stray'], n: 1,
    menu: [heal('The loft over the stable', 10, 6, { once: true })],
    own: hire('A mule nobody came back for', 'pack-mule', 'The Pack Mule', 9) }),
  K('brewster', 'rest', 'Brewster', 'w', 'Her ale is thin and her tally is exact.', { stand: 'camp-follower', want: 'debt', wants: 'Sells on the slate, for a **Debt**.', tempers: ['grasping', 'fair'], more: ['village', 'town', 'hill'],
    twist: 'She sells on the slate. A bed and a full cup for no coin, and a Debt in your deck.', always: ['sleep', 'meal'], from: ['sit', 'alewife'], n: 1,
    own: { label: 'On the slate', text: 'Costs no **coin**\n**Health** [+14]\n**Nerve** [+1]\n**Debt** in your deck [+1!]', price: 0, fx: [['heal', 14], ['nerve', 1], ['burden', 'debt', 1]], once: true } }),
  K('guest-master', 'rest', 'Guest-Master', 'm', 'The rule says every guest is received as a saint. He has read the rule.', { stand: 'inquisitor', want: 'card', wants: 'Takes a **card** of yours for a cell.', tempers: ['fair'], more: ['church', 'pilgrim-road', 'catacomb'],
    twist: 'No coin for a cell: you leave an attack card at the gate, and it stays there.', always: ['meal'], from: ['sit', 'pilgrim'], n: 1,
    menu: [{ label: 'A cell for the night', text: '**Health** [+14]', price: 0, pay: { k: 'card', type: 'attack' }, fx: [['heal', 14]], once: true }, heal('The guest hall floor', 9, 8, { once: true })],
    own: { label: 'Sit the night office', text: 'Costs no **coin**\n**Health** [-3]\n**Guilt** in your deck [-1!]\n**Dread** in your deck [-1!]', price: 0, need: { burden: 'any' }, fx: [['body', -3], ['mend', 'guilt', 1], ['mend', 'dread', 1]], once: true } }),
  K('mess-sergeant', 'rest', 'Mess Sergeant', 'm', 'He feeds whoever the roll says. He will look for you on the roll.', { stand: 'man-at-arms', want: 'favour', wants: 'Free with **Favour** +2 in this realm.', tempers: ['grasping', 'fair'], more: ['garrison', 'battlefield', 'north', 'high'],
    twist: 'A ration and a bunk cost nothing with Favour +2 or more in this realm. Yesterday’s orders show where the enemy stands.', always: ['broth'], from: ['sit', 'mend'], n: 1,
    menu: [heal('A ration and a bunk', 12, 10, { once: true, free: 'favour' })],
    own: { label: 'Yesterday’s orders', text: '[3] sites held by enemies within 6 moves are shown on the map', price: 5, fx: [['reveal', { n: 3, within: 6, kind: 'fights' }]], once: true } }),

  // ---------------------------------------------------------------- smiths
  K('armourer', 'smith', 'Armourer', 'm', 'He raps your chest with a knuckle, listens, and names a price.', { stand: 'smith', tempers: ['grasping', 'fair'], more: ['garrison', 'city', 'high'],
    twist: 'Guard cards and armour only. His best work upgrades a Guard card and raises your maximum Health.', always: ['body'], from: ['off', 'squire'], n: 1,
    menu: [upgrade('Planish', 16, 'guard')],
    own: { label: 'Fitted to you', text: '**Upgrade** 1 **Guard card** of your choice\n**Maximum Health** [+2]\n**Health** [+2]', price: 30, fx: [['upgrade', { n: 1, type: 'guard' }], ['max', 2]], once: true } }),
  K('bladesmith', 'smith', 'Bladesmith', 'm', 'He has made one good sword. He is still looking at it.', { stand: 'duelist', want: 'trophy', wants: 'Takes a **trophy** for his best work.', tempers: ['fair', 'grasping'], more: ['east', 'city', 'town'],
    twist: 'Attack cards and blades for coin. For a trophy he forges it into a weapon: 1 of 2 Rare pieces for the hand.', always: ['hand'], from: ['iron', 'journeyman'], n: 1,
    menu: [upgrade('Temper', 16, 'attack')],
    own: { label: 'Reforged', text: 'You may take 1 of 2 Rare or Legendary pieces of gear for the Hand slot', price: 0, pay: { k: 'trophy' }, fx: [['gears', { n: 2, tier: [2, 3], slot: 'hand' }]], once: true } }),
  K('old-master', 'smith', 'Old Master', 'm', 'His hands shake until he picks up the hammer.', { stand: 'hedge-knight', want: 'trophy', wants: 'Takes **trophies** for his own work.', tempers: ['fair'], more: ['hill', 'high', 'village', 'lone'],
    twist: 'His journeyman works for coin, dear. The master works on any card, 2 at once, and only for a trophy.', always: [], from: ['hand', 'off'], n: 1,
    menu: [upgrade('The journeyman’s heat', 24, null), { label: 'He keeps the good of it', text: '**Upgrade** 1 card of your choice\n**Coin** [+20]', price: 0, pay: { k: 'trophy' }, fx: [['coin', 20], ['upgrade', { n: 1 }]], once: true }],
    own: { label: 'Two heats, one day', text: '**Upgrade** 2 cards of your choice', price: 0, pay: { k: 'trophy' }, fx: [['upgrade', { n: 2 }]], once: true } }),
  K('deserters-forge', 'smith', 'Army Smith', 'm', 'The king’s stamp is filed off everything, including him.', { stand: 'deserter', want: 'favour', wants: 'Cheap. His stores cost you **Favour**.', tempers: ['fair', 'open'], more: ['garrison', 'battlefield', 'north', 'lone'], never: ['city'],
    twist: 'Army work at half price. The stores he ran with are nearly free, and cost you Favour with this realm.', always: [], from: ['iron', 'off'], n: 1,
    menu: [upgrade('An edge, no questions', 12, null), { label: 'Dents beaten out', text: '**Upgrade** 1 random card', price: 7, fx: [['upgrade', { n: 1, random: true }]], once: true }],
    own: Object.assign({ label: 'Stores with the stamp filed off', text: 'You may take 1 of 3 pieces of gear\nYour **Favour** with this realm [-1]', price: 6, once: true }, both(fx([['gears', { n: 3, tier: [1, 2] }]]), favour(-1))) }),
  K('hedge-smith', 'smith', 'Hedge-Smith', 'm', 'No guild would have him. His prices say so.', { stand: 'toll-breaker', tempers: ['fair', 'open'], more: ['lone', 'village', 'old-road', 'heath'], never: ['city'],
    twist: 'Cheap, and it shows. His edge is an upgrade that holds for 6 fights and then is gone.', always: ['scrap'], from: ['hand', 'iron'], n: 1,
    menu: [upgrade('Riveted true', 22, null)],
    own: { label: 'A quick edge', text: '**Upgrade** 1 card of your choice\n> The upgrade holds for [6] fights', price: 7, fx: [['law', 'kwear', { n: 1, wears: 6 }]], gives: [{ k: 'law', id: 'kwear', n: 6, text: 'The upgrade holds for 6 fights. Then the card is as it was.' }], once: true } }),
  K('nailer', 'smith', 'Nailer', 'w', 'She buys iron by weight and does not ask what it was.', { stand: 'bruiser', tempers: ['grasping', 'fair'], more: ['mine', 'hill', 'town'],
    twist: 'She buys 1 attack card out of your deck for 5 coin.', always: ['temper', 'planish'], from: ['hand', 'iron'], n: 1,
    own: { label: 'Sold for nails', text: 'Removes 1 **attack** card of your choice from your deck for the rest of the run\n**Coin** [+5]', price: 0, fx: [['remove', { n: 1, burden: false, type: 'attack' }], ['coin', 5]], once: true } }),
  K('smiths-widow', 'smith', 'Smith’s Widow', 'w', 'She kept the forge. The guild has not yet said whether she may.', { stand: 'wildman', want: 'promise', wants: 'Takes a **promise** for a night’s work.', tempers: ['fair', 'open'], more: ['town', 'west', 'east'], never: ['lone'],
    twist: 'Fair prices. For a promise she works through the night: 2 upgrades for no coin.', always: ['temper', 'planish'], from: ['hand', 'off'], n: 1,
    own: { label: 'She works through the night', text: '**A Promise** in your deck [+1!]\n**Upgrade** 2 cards of your choice', price: 0, pay: { k: 'errand' }, fx: [['upgrade', { n: 2 }]], once: true } }),

  // ---------------------------------------------------------------- traders
  K('pawnbroker', 'trader', 'Pawnbroker', 'm', 'Three balls over the door, and a weight for every kind of grief.', { stand: 'magistrate', want: 'debt', wants: 'Buys cards. Lends against a **Debt**.', tempers: ['grasping'], more: ['city', 'town', 'west'], never: ['lone'],
    twist: 'He buys 1 card out of your deck for 6 coin, and lends 25 coin against a Debt.', always: ['gearLow', 'cardLow'], from: ['gearMid', 'charm'], n: 1,
    menu: [{ label: 'He buys what you carry', text: 'Removes 1 card of your choice from your deck for the rest of the run\n> Not a **Burden**\n**Coin** [+6]', price: 0, fx: [['remove', { n: 1, burden: false }], ['coin', 6]], once: true }],
    own: { label: 'A loan', text: '**Coin** [+25]\n**Debt** in your deck [+1!]', price: 0, fx: [['coin', 25], ['burden', 'debt', 1]], once: true } }),
  K('relic-monger', 'trader', 'Relic-Monger', 'm', 'Everything on the cloth belonged to a saint. Some saints were very large.', { second: true, stand: 'heretic-preacher', want: 'trophy', wants: 'Takes **trophies**, never coin.', tempers: ['fair'], more: ['pilgrim-road', 'church', 'catacomb'],
    twist: 'Rare wares, and never for coin: every one costs a trophy out of your deck.', always: [], from: [], n: 0,
    menu: [gear([2, 3], null, { pay: { k: 'trophy' } }), gear([2, 3], 'charm', { pay: { k: 'trophy' } }), card([2, 3], { pay: { k: 'trophy' } })],
    own: { label: 'Bone of a saint, he says', text: 'Maximum **Nerve** [+1]\n**Nerve** [+1]', price: 0, pay: { k: 'trophy' }, fx: [['nerveMax', 1]], once: true } }),
  K('fence', 'trader', 'Fence', 'w', 'Half price. She does not say half of what.', { stand: 'assassin', tempers: ['fair'], more: ['city', 'market-town', 'ferry', 'sea'], never: ['village'],
    twist: 'Every ware at half price. 1 in 3 belongs to somebody who will know it: Guilt in your deck. She pays well for a trophy.', always: [], from: [], n: 0,
    menu: [gear([0, 2], null, { cut: 50, risk: [['chance', 1 / 3, [['burden', 'guilt', 1, 'What you bought at half the price had been stolen, and you had not asked.']], []]] }), gear([1, 2], null, { cut: 50, risk: [['chance', 1 / 3, [['burden', 'guilt', 1, 'What you bought at half the price had been stolen, and you had not asked.']], []]] }), card([1, 2], { cut: 50, risk: [['chance', 1 / 3, [['burden', 'guilt', 1, 'What you bought at half the price had been stolen, and you had not asked.']], []]] })],
    own: { label: 'No questions either way', text: '**Coin** [+28]', price: 0, pay: { k: 'trophy' }, fx: [['coin', 28]] } }),
  K('bookseller', 'trader', 'Bookseller', 'm', 'He will not sell a book. He will part with one, if another comes in.', { second: true, stand: 'hedge-priest', want: 'card', wants: 'Takes a **card** for a card.', tempers: ['fair'], more: ['church', 'city', 'west'], never: ['lone', 'village'],
    twist: 'No coin. A card of his for a card out of your deck of the same rarity or better.', always: [], from: [], n: 0,
    menu: [card([0, 1], { pay: { k: 'card', same: true } }), card([1, 2], { pay: { k: 'card', same: true } }), card([1, 2], { pay: { k: 'card', same: true } })],
    own: { label: 'The book he keeps under the table', text: 'You may add 1 of 3 Rare cards to your deck', price: 0, pay: { k: 'card', tier: 2 }, fx: [['cards', { n: 3, tier: [2, 2], school: 'any' }]], once: true } }),
  K('collector', 'trader', 'Collector', 'm', 'A cabinet with forty drawers. He will show you thirty-nine.', { stand: 'castellan', want: 'trophy', wants: 'Buys **trophies**, and pays well.', tempers: ['fair', 'open'], more: ['city', 'high', 'west'], never: ['lone', 'village'],
    twist: 'He buys trophies: 22 coin for any, 48 for a Rare one or better. His curios are for coin.', always: ['charm'], from: ['gearMid', 'cardMid'], n: 1,
    menu: [{ label: 'For the cabinet', text: '**Coin** [+22]', price: 0, pay: { k: 'trophy' }, fx: [['coin', 22]] }],
    own: { label: 'For the fortieth drawer', text: '**Coin** [+48]', price: 0, pay: { k: 'trophy', tier: 2 }, fx: [['coin', 48]] } }),
  K('chapman', 'trader', 'Chapman', 'm', 'A pack, a staff, and the news of nine parishes, some of it true.', { stand: 'pilgrim', want: 'news', wants: 'Pays coin for fresh **News**.', tempers: ['fair', 'open'], more: ['lone', 'village', 'old-road', 'heath'],
    twist: 'Cheap wares, and he buys fresh news from another town: 10 coin, and he shows you the road in return.', always: ['pack', 'cardLow'], from: ['gearLow', 'pedlar', 'boy'], n: 1,
    own: { label: 'He pays for the road’s talk', text: '**Coin** [+10]\n[2] unknown sites within 6 moves are shown on the map', price: 0, pay: { k: 'news' }, fx: [['coin', 10], ['reveal', { n: 2, within: 6 }]], once: true } }),
  K('factor', 'trader', 'Factor', 'w', 'She sells for a house in Valosse and writes down everything, including you.', { stand: 'witchfinder', want: 'debt', wants: 'Sells for coin, or for a **Debt**.', tempers: ['grasping', 'fair'], more: ['west', 'city', 'market-town', 'ferry'], never: ['lone'],
    twist: 'Good wares for coin. On the book they cost no coin: a Debt in your deck for each.', always: ['gearMid', 'cardMid'], from: ['gearLow', 'mule'], n: 1,
    menu: [gear([1, 2], null, { pay: { k: 'debt' } })],
    own: { label: 'A letter of credit', text: '**Coin** [+40]\n**Debt** in your deck [+2!]', price: 0, fx: [['coin', 40], ['burden', 'debt', 2]], once: true } }),
  K('quartermaster', 'trader', 'Storekeeper', 'm', 'Everything is counted. Some of it is counted twice and sold once.', { stand: 'sergeant', want: 'favour', wants: 'Issues free with **Favour** +2.', tempers: ['grasping', 'fair'], more: ['garrison', 'battlefield', 'north', 'high'], never: ['village'],
    twist: 'Army stores for coin. With Favour +2 or more in this realm, 1 piece is issued to you for nothing.', always: [], from: ['pie', 'mule'], n: 1,
    menu: [gear([0, 2], 'body'), gear([0, 2], 'off')],
    own: { label: 'Issued, not sold', text: 'You may take 1 of 2 pieces of gear', price: 30, free: 'favour', fx: [['gears', { n: 2, tier: [1, 2] }]], once: true } }),
  K('barrow-digger', 'trader', 'Barrow-Digger', 'm', 'He is always the first to a field, once it is quiet.', { since: 2, stand: 'relic-thief', tempers: ['fair', 'open'], more: ['lone', 'battlefield', 'catacomb', 'heath', 'fallen-hall', 'village'], never: ['city'],
    twist: 'Cheap, and tied shut: his bundles hold gear of any rarity up to Rare, and now and then what clings to it. He takes a Dread off you for coin, since he sleeps well.', always: ['gearLow'], from: ['pack', 'charm'], n: 1,
    menu: [{ label: 'A bundle, tied shut', text: '_70 in 100:_ you may take 1 piece of gear, Uncommon or Rare\n_30 in 100:_ **Dread** in your deck [+1!]', price: 13, fx: [['chance', .7, [['gears', { n: 1, tier: [1, 2] }]], [['burden', 'dread', 1]]]], once: true },
      lift('He sleeps well, and says how', 'dread', 'Dread', 7)],
    own: { label: 'Dig with him, one night', text: '**Dread** in your deck [+1!]\nYou may take 1 of 3 Rare pieces of gear', price: 12, fx: [['burden', 'dread', 1], ['gears', { n: 3, tier: [2, 2] }]], once: true } }),
  K('packwoman', 'trader', 'Packwoman', 'w', 'She has nothing with her worth having. She can get it.', { since: 2, stand: 'camp-follower', tempers: ['fair', 'grasping'], more: ['lone', 'village', 'old-road', 'ferry', 'north', 'sea'],
    twist: 'You pay now, and it finds you later: better wares than the place could have, 2 or 3 won fights from now.', always: ['cardLow'], from: ['pack', 'gearLow'], n: 1,
    menu: [Object.assign({ label: 'Ordered from the next town', text: '_After you win 2 more fights:_ you may add 1 of 3 cards to your deck, Uncommon or Rare', price: 15, once: true }, later(2, [['cards', { n: 3, tier: [1, 2] }]]))],
    own: Object.assign({ label: 'Ordered from the coast', text: '_After you win 3 more fights:_ you may take 1 of 3 Rare pieces of gear', price: 30, once: true }, later(3, [['gears', { n: 3, tier: [2, 2] }]])) }),

  // ---------------------------------------------------------------- trainers
  K('fencing-master', 'trainer', 'Fencing Master', 'm', 'He corrects your feet before he asks your name.', { stand: 'duelist', tempers: ['grasping', 'fair'], more: ['city', 'west', 'east'],
    twist: 'Dear and exact. Only he sells a Rare attack card of your choice.', always: ['lesson', 'bout'], from: ['habit', 'wait'], n: 1,
    own: { label: 'The master’s own cut', text: 'You may add 1 of 3 Rare **attack** cards to your deck', price: 30, fx: [['cards', { n: 3, tier: [2, 2], type: 'attack', school: 'any' }]], once: true } }),
  K('old-soldier', 'trainer', 'Old Soldier', 'm', 'He teaches for his supper, and for somebody to tell it to.', { stand: 'levy-spearman', want: 'news', wants: 'Takes fresh **News** for a lesson.', tempers: ['fair', 'open'], more: ['village', 'lone', 'north', 'high'],
    twist: 'Fresh news from another town buys a lesson. For coin he teaches one thing nobody else does: how to stand.', always: ['drill', 'ward'], from: ['habit', 'blade'], n: 1,
    menu: [{ label: 'A lesson, for the news', text: '**Upgrade** 1 card of your choice', price: 0, pay: { k: 'news' }, fx: [['upgrade', { n: 1 }]], once: true }],
    own: { label: 'How to stand', text: '**Finesse** [+1]', price: 30, fx: [['attr', 'finesse', 1]], once: true } }),
  K('drill-sergeant', 'trainer', 'Drill Sergeant', 'm', 'He has never been paid to be liked.', { second: true, stand: 'sergeant', want: 'health', wants: 'Takes no coin. It costs you **Health**.', tempers: ['fair'], more: ['garrison', 'battlefield', 'north'],
    twist: 'No coin for anything. Every lesson is paid in Health.', always: [], from: ['blade'], n: 1,
    menu: [{ label: 'Beaten into you', text: 'Costs no **coin**\n**Health** [-9]\n**Upgrade** 2 cards of your choice', price: 0, need: { body: 9 }, fx: [['body', -9], ['upgrade', { n: 2 }]], once: true },
      { label: 'A habit beaten out of you', text: 'Costs no **coin**\n**Health** [-5]\nRemoves 1 card of your choice from your deck for the rest of the run\n> Not a **Burden**', price: 0, need: { body: 5 }, fx: [['body', -5], ['remove', { n: 1, burden: false }]], once: true }],
    own: { label: 'Until you drop', text: 'Costs no **coin**\n**Health** [-12]\n**Might** [+1]', price: 0, need: { body: 12 }, fx: [['body', -12], ['attr', 'might', 1]], once: true } }),
  K('hedge-knight', 'trainer', 'Poor Knight', 'm', 'A good horse once, a good name once. He still has the seat.', { stand: 'hedge-knight', want: 'trophy', wants: 'Takes a **trophy** for a knight’s teaching.', tempers: ['fair'], more: ['high', 'east', 'old-road', 'lone'],
    twist: 'He drills you for coin. What a knight knows he teaches only to somebody who has taken a trophy.', always: ['ward', 'drill'], from: ['lesson', 'blade'], n: 1,
    menu: [{ label: 'A knight’s lesson', text: '**Upgrade** 2 cards of your choice', price: 0, pay: { k: 'trophy' }, fx: [['upgrade', { n: 2 }]], once: true }],
    own: { label: 'How to be looked at', text: '**Presence** [+1]', price: 0, pay: { k: 'trophy' }, fx: [['attr', 'presence', 1]], once: true } }),
  K('prize-fighter', 'trainer', 'Prize-Fighter', 'w', 'She has stood against every man in four parishes. Two of them got up.', { stand: 'bruiser', tempers: ['fair', 'open'], more: ['market-town', 'town', 'village', 'sea'],
    twist: 'She teaches for coin. Or stand a round with her: a test of Might, with coin and a lesson if you pass and Health if you fail.', always: ['lesson'], from: ['habit', 'drill', 'ward'], n: 2,
    own: { label: 'A round in the ring', text: '_With Might 3 or more:_ **Coin** [+10], and **Upgrade** 1 card of your choice\n_With less:_ **Health** [-7]', price: 4, need: { body: 7 }, fx: [['test', 'might', 3, [['coin', 10], ['upgrade', { n: 1 }]], [['body', -7]]]], once: true } }),
  K('juggler', 'trainer', 'Juggler', 'w', 'She has your purse in her hand while she explains how it is done.', { since: 2, stand: 'relic-thief', want: 'card', wants: 'Takes a **card** for a trick.', tempers: ['fair', 'open'], more: ['market-town', 'village', 'town', 'west', 'sea', 'ferry'],
    twist: 'She deals in tricks: a trick card of hers for any card of yours. For coin she teaches you to watch the other hand.', always: ['lesson'], from: ['wait', 'habit'], n: 1,
    menu: [{ label: 'A trick for a card', text: 'You may add 1 of 3 **trick** cards to your deck', price: 0, pay: { k: 'card' }, fx: [['cards', { n: 3, tier: [0, 1], type: 'trick' }]] }],
    own: { label: 'Watch the other hand', text: '**Wits** [+1]', price: 30, fx: [['attr', 'wits', 1]], once: true } }),
  K('headsman', 'trainer', 'Old Headsman', 'm', 'Thirty years, and never a second stroke. He would rather have been a cooper.', { since: 2, stand: 'bruiser', want: 'nerve', wants: 'He teaches for **Nerve**, not for coin.', tempers: ['fair'], more: ['garrison', 'town', 'city', 'church', 'east', 'lone'],
    twist: 'He teaches the one stroke. Attack cards are upgraded for Nerve or for a Dread in your deck. A cooper’s work he does for coin.', always: ['habit'], from: ['lesson'], n: 1,
    menu: [{ label: 'How to stand to it', text: 'Costs no **coin**\n**Nerve** [-1]\n**Upgrade** 1 **attack** card of your choice', price: 0, need: { nerve: 1 }, fx: [['nerve', -1], ['upgrade', { n: 1, type: 'attack' }]], once: true }],
    own: { label: 'What he sees at night', text: '**Dread** in your deck [+1!]\n**Upgrade** 2 **attack** cards of your choice', price: 0, fx: [['burden', 'dread', 1], ['upgrade', { n: 2, type: 'attack' }]], once: true } }),

  // ---------------------------------------------------------------- shrines
  K('parish-priest', 'shrine', 'Parish Priest', 'm', 'He knows what everyone here has done. He marries them anyway.', { stand: 'hedge-priest', tempers: ['fair', 'open', 'grasping'], more: ['village', 'town', 'lone'],
    twist: 'The plain work of a church, for coin. Named at his altar, your Nerve is whole again.', always: ['lay', 'confess'], from: ['candle', 'blessing', 'sexton'], n: 1,
    own: { label: 'Named at the altar', text: '**Nerve** up to your maximum', price: 9, fx: [['nerve', 9]], once: true } }),
  K('anchoress', 'shrine', 'Anchoress', 'w', 'Walled in forty years. She hears it all through a hole the size of a hand.', { stand: 'abbess', want: 'news', wants: 'Takes fresh **News**, never coin.', tempers: ['fair'], more: ['church', 'pilgrim-road', 'city'], never: ['lone'],
    twist: 'No coin passes the hole in her wall. She prays a Burden off you for fresh news, and tells you what she has heard for nothing.', always: ['vigil'], from: [], n: 0,
    menu: [{ label: 'She prays it off you', text: 'Removes 1 **Burden** of your choice from your deck', price: 0, pay: { k: 'news' }, need: { burden: 'any' }, fx: [['remove', { n: 1, burden: 'only' }]], once: true },
      remove('Pass it through the wall', 15)],
    own: { label: 'What she has heard', text: 'Costs no **coin**\n[4] unknown sites within 10 moves are shown on the map', price: 0, fx: [['reveal', { n: 4, within: 10 }]], once: true } }),
  K('sacristan', 'shrine', 'Sacristan', 'm', 'He has the keys to everything, and a brother-in-law who buys candlesticks.', { stand: 'relic-thief', tempers: ['fair'], more: ['town', 'city', 'west'], never: ['lone'],
    twist: 'Everything cheap, and it weighs on you. He looks away while you leave a card for 5 coin, or while you open the poor box.', always: ['candle'], from: ['vigil', 'water'], n: 1,
    menu: [{ label: 'He looks away', text: 'Removes 1 card of your choice from your deck for the rest of the run\n> Not a **Burden**\n**Guilt** in your deck [+1!]', price: 5, fx: [['remove', { n: 1, burden: false }], ['burden', 'guilt', 1]], once: true }, remove('Lay it down', 15)],
    own: { label: 'The poor box, unlocked', text: '**Coin** [+18]\n**Guilt** in your deck [+1!]', price: 0, fx: [['coin', 18], ['burden', 'guilt', 1]], once: true, foul: true } }),
  K('penitent-brother', 'shrine', 'Penitent Brother', 'm', 'He will show you his back if you ask. Do not ask.', { second: true, stand: 'flagellant', want: 'health', wants: 'Takes no coin. It costs you **Health**.', tempers: ['fair'], more: ['church', 'hill', 'pilgrim-road'],
    twist: 'No coin. Guilt and Dread are scourged off for Health. Take another’s penance on yourself, and the realm thinks better of you.', always: [], from: ['vigil'], n: 1,
    menu: [{ label: 'Scourged clean', text: 'Costs no **coin**\n**Health** [-5]\nRemoves every **Guilt** and every **Dread** from your deck', price: 0, need: { burden: 'any', body: 5 }, fx: [['body', -5], ['mend', 'guilt', 'all'], ['mend', 'dread', 'all']], once: true },
      { label: 'Leave it on the stones', text: 'Costs no **coin**\n**Health** [-4]\nRemoves 1 card of your choice from your deck for the rest of the run\n> Not a **Burden**', price: 0, need: { body: 4 }, fx: [['body', -4], ['remove', { n: 1, burden: false }]], once: true }],
    own: Object.assign({ label: 'Take another’s penance', text: 'Costs no **coin**\n**Guilt** in your deck [+1!]\nYour **Favour** with this realm [+1]', price: 0, once: true }, both(fx([['burden', 'guilt', 1]]), favour(1))) }),
  K('hermit', 'shrine', 'Hermit', 'm', 'Coin is no use to him. He would like the company to end.', { second: true, stand: 'wildman', want: 'nerve', wants: 'Takes no coin. His talk costs **Nerve**.', tempers: ['fair'], more: ['heath', 'standing-stones', 'ice-road'], never: ['city', 'town'],
    twist: 'No coin. He takes a card off you, or shows you how to hold one, and each costs a point of Nerve to sit through.', always: [], from: ['water', 'vigil'], n: 1,
    menu: [{ label: 'Leave it with him', text: 'Costs no **coin**\n**Nerve** [-1]\nRemoves 1 card of your choice from your deck for the rest of the run\n> Not a **Burden**', price: 0, need: { nerve: 1 }, fx: [['nerve', -1], ['remove', { n: 1, burden: false }]], once: true },
      { label: 'How he bears it', text: 'Costs no **coin**\n**Nerve** [-1]\n1 card of your choice is **Held** from now on', price: 0, need: { nerve: 1 }, fx: [['nerve', -1], ['hold']], once: true }],
    own: { label: 'A winter with nobody', text: 'Costs no **coin**\n**Health** [-8]\nMaximum **Nerve** [+1]\n**Nerve** [+1]', price: 0, need: { body: 8 }, fx: [['body', -8], ['nerveMax', 1]], once: true } }),
  K('well-keeper', 'shrine', 'Well-Keeper', 'w', 'Throw it in. The water has never minded, and it has never promised.', { since: 2, stand: 'herbwife', tempers: ['fair', 'open'], more: ['lone', 'village', 'heath', 'pilgrim-road', 'hill', 'east'], never: ['city'],
    twist: 'Everything for a third of the price, and it works half of the time. You get 1 try at each.', always: [], from: ['vigil', 'water'], n: 1,
    menu: [{ label: 'A coin for a card', text: '_50 in 100:_ removes 1 card of your choice from your deck for the rest of the run\n_50 in 100:_ nothing', price: 6, fx: [['chance', .5, [['remove', { n: 1, burden: false }]], [['say', 'The water closes over the coin, and that is all it does.']]]], once: true },
      { label: 'A coin for what you carry', text: '_50 in 100:_ removes 1 **Burden** of your choice from your deck\n_50 in 100:_ nothing', price: 4, need: { burden: 'any' }, fx: [['chance', .5, [['remove', { n: 1, burden: 'only' }]], [['say', 'The water closes over the coin, and that is all it does.']]]], once: true },
      remove('She sinks it for you', 18)],
    own: { label: 'The deep end', text: '_1 in 3:_ your maximum **Nerve** [+1], and **Nerve** [+1]\n_2 in 3:_ nothing', price: 9, fx: [['chance', 1 / 3, [['nerveMax', 1]], [['say', 'You listen for it to reach the bottom. It does not.']]]], once: true } }),
  K('fossor', 'shrine', 'Fossor', 'm', 'He digs them ahead of time now. It saves waiting.', { since: 2, stand: 'charcoal-burner', tempers: ['fair', 'grasping'], more: ['lone', 'village', 'catacomb', 'battlefield', 'church', 'north'],
    twist: 'What he buries stays down: 2 cards at once for less than two graves. Or he digs yours ahead, and you live a little differently afterwards.', always: ['confess'], from: ['candle', 'sexton'], n: 1,
    menu: [remove('A shallow one', 14), { label: 'Two in one hole', text: 'Removes 2 cards of your choice from your deck for the rest of the run\n> Not a **Burden**', price: 25, fx: [['remove', { n: 2, burden: false }]], once: true }],
    own: { label: 'Yours, dug ahead', text: 'Maximum **Health** [+4]\n**Health** [+4]\n**Dread** in your deck [+1!]', price: 10, fx: [['max', 4], ['burden', 'dread', 1]], once: true } }),
  K('stone-wife', 'shrine', 'Stone-Wife', 'w', 'She feeds the stone. She does not say what it eats when nobody comes.', { since: 2, second: true, stand: 'bog-witch', want: 'card', wants: 'The stone takes a **card**, never coin.', tempers: ['fair'], more: ['standing-stones', 'heath', 'hill', 'north', 'lone', 'ice-road'], never: ['city', 'town'],
    twist: 'No coin. A card goes into the ground and an older one comes out: cards of the Stone Rite, better the more you give.', always: [], from: ['vigil'], n: 1,
    menu: [{ label: 'Whatever you can spare', text: '**Nerve** [+1]\n**Health** [+4]', price: 0, pay: { k: 'card' }, fx: [['nerve', 1], ['heal', 4]], once: true },
      { label: 'Something you would miss', text: 'You may add 1 of 3 Stone Rite cards to your deck, Uncommon or Rare', price: 0, pay: { k: 'card', tier: 1 }, fx: [['cards', { n: 3, tier: [1, 2], school: 'rite' }]], once: true }],
    own: { label: 'Something you will not get back', text: 'You may add 1 of 3 Stone Rite cards to your deck, Rare or better', price: 0, pay: { k: 'card', tier: 2 }, fx: [['cards', { n: 3, tier: [2, 3], school: 'rite', lift: 1 }]], once: true } }),
];

// Which of the game's services are kept by a person, and of which trade. A service written for one location (a dew pond, a landing stage) stays as it is.
// ---- THE HAND (added block): a load as payment (play/game/deeds.js). `pay: { k: 'load', type: 'grain' | 'physic' | 'arms' }`: the load is handed over, and no coin ----
{ const add = (id, type, o) => { const k = KEEPERS.find(k => k.id === id); k.menu = (k.menu || []).concat([Object.assign({ price: 0, pay: { k: 'load', type }, once: true }, o)]); };
  add('grey-sister', 'physic', { label: 'For the infirmary shelf', text: '**Health** [+18]', fx: [['heal', 18]] });
  add('mess-sergeant', 'grain', { label: 'A sack for the mess', text: '**Health** [+14]\n**Nerve** [+1]', fx: [['heal', 14], ['nerve', 1]] });
  add('almoner', 'grain', Object.assign({ label: 'A sack for the long room', text: '**Health** [+10]\nYour **Favour** with this realm [+1]' }, both(fx([['heal', 10]]), favour(1))));
  add('old-master', 'arms', { label: 'Good iron, badly used', text: '**Upgrade** 1 card of your choice\n**Coin** [+6]', fx: [['coin', 6], ['upgrade', { n: 1 }]] });
  add('drill-sergeant', 'arms', { label: 'Arms for the yard', text: 'You may add 1 of 3 **attack** cards to your deck', fx: [['cards', { n: 3, tier: [1, 2], type: 'attack', school: 'any' }]] });
  add('parish-priest', 'grain', Object.assign({ label: 'Bread for the alms door', text: 'Removes every **Guilt** from your deck\nYour **Favour** with this realm [+1]' }, both(fx([['mend', 'guilt', 'all']]), favour(1)))); }
// ---- end of THE HAND ----
const KEPT = { leech: 'healer', hospice: 'healer', rest: 'rest', smith: 'smith', armourer: 'smith', stalls: 'trader', tinker: 'trader', sutler: 'trader', trainer: 'trainer', shrine: 'shrine' };

// ---- EXPANSION 3K begin ---- the tempers that do more than move a price, whom they suit, and 14 more keepers (data/x3k.js)
{ const X3 = typeof module !== 'undefined' && module.exports ? require('./x3k.js') : root.X3KData; if (X3) { for (const id in X3.TEMPERS) TEMPERS[id] = X3.TEMPERS[id]; for (const k of KEEPERS) if (X3.MOODS[k.id]) k.moods = X3.MOODS[k.id]; KEEPERS.push(...X3.KEEPERS); } }
// ---- EXPANSION 3K end ----
// ==== EXPANSION 4D begin ==== 12 tempers more, whom they suit (moods4: only in runs that know them), what keepers remember, and 10 keepers (data/x4d.js)
const X4 = typeof module !== 'undefined' && module.exports ? require('./x4d.js') : root.X4DData, MEMORIES = X4 ? X4.MEMORIES : {}, HIRES4 = X4 ? X4.HIRES : [];
if (X4) { Object.assign(TEMPERS, X4.TEMPERS); for (const k of KEEPERS) if (X4.MOODS[k.id]) k.moods4 = X4.MOODS[k.id]; KEEPERS.push(...X4.KEEPERS); }
// ==== EXPANSION 4D end ====
// ==== WOLFSKIN B (added line): more, from data/wolfskin-b.js. Runs begun before them never meet them (`since`) ====
{ const W = typeof module !== 'undefined' && module.exports ? require('./wolfskin-b.js') : root.WolfskinB; if (W) { KEEPERS.push(...W.KEEPERS); HIRES4.push(...W.HIRES); }; }
const api = { TEMPERS, KNOWN, TRADES, KEEPERS, KEPT, MEMORIES, HIRES4 };   // the last two: EXPANSION 4D
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KeeperData = api;
})(typeof self !== 'undefined' ? self : this);
