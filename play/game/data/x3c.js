// Gravitas — the third expansion, part 3: The Old Things. Its gear, its followers and its events. The cards and the enemies: design/cards/expansion-3c.js. The rules: play/game/MAP.md, "Pairs", and run.js, "EXPANSION 3C".
//
// PAIRS. Two pieces of gear that belonged to the same dead person. Each is good alone and fills a slot of its own. While you wear both, a third effect joins them.
//   pair: the id of the other piece      both: { kit, terms, card } what the two do together, written on both pieces and counted once
//   While you wear one piece, the other is 3 times as likely where gear is offered (run.js, drawGear).
// Every text here is short on purpose: a line says what is there, and an option says what you do.
(function (root) { 'use strict';

const GEAR = [];
// two pieces, and what they do together: the words, and the same in data
function pair(a, b, words, both) { for (const [x, y] of [[a, b], [b, a]]) GEAR.push(Object.assign({ art: null, from: null }, x, { text: `${x.text}\n_**Pair** with ${y.name}:_ ${words}`, pair: y.id, both })); }

pair({ id: 'hargunds-axe', name: 'Hargund’s Axe', slot: 'hand', tier: 2, price: 46, art: 'great-axe', line: 'Earl Hargund carried it at Sable Lea.', text: 'Damage of each of your **attacks** [+2]', kit: { atk: 2 } },
  { id: 'hargunds-shield', name: 'Hargund’s Shield', slot: 'off', tier: 2, price: 44, art: 'round-shield', line: 'Earl Hargund carried it at Sable Lea.', text: '**Guard** at the start of every round [+2]\nNumbers on your **Companion** cards [+1]', kit: { ward: 2, comp: 1 } },
  '**Effort** in the first round of every fight [+1]', { kit: { first: 1 } });
pair({ id: 'saint-hilds-lamp', name: 'Saint Hild’s Lamp', slot: 'off', tier: 1, price: 24, art: 'lantern', line: 'She gave it to the miners of Cragseam.', text: 'You carry a light\n**Guard** at the start of every round [+2]', kit: { light: 1, ward: 2 } },
  { id: 'saint-hilds-shoes', name: 'Saint Hild’s Shoes', slot: 'feet', tier: 1, price: 24, art: 'boots', line: 'She walked to every mine in Hendreth in them.', text: '**Guard** from each of your cards that gives Guard [+1]\n_Each night in camp:_ **Health** [+2] more', kit: { grd: 1, camp: 2 } },
  '**Maximum Health** [+8]', { kit: { max: 8 } });
pair({ id: 'herewards-cloak', name: 'Hereward’s Cloak', slot: 'body', tier: 1, price: 26, art: 'cloak', line: 'Hereward wore it when he still lived.', text: '**Guard** at the start of every round [+2]\n**Maximum Health** [+3]', kit: { ward: 2, max: 3 } },
  { id: 'herewards-horn', name: 'Hereward’s Horn', slot: 'charm', tier: 1, price: 24, art: 'hunting-horn', line: 'He blew it at High Hall, and nobody came.', text: '_At the start of every fight:_ the enemy has [4] **Fear**', kit: {}, terms: { fear: 4 } },
  'you see the cards the enemy will play in rounds 1 to 3 of every fight', { terms: { foresee: 3 } });
pair({ id: 'sigerics-sword', name: 'Sigeric’s Sword', slot: 'hand', tier: 2, price: 46, art: 'arming-sword', line: 'Sigeric the Elder dropped it in the ford.', text: 'Damage of each of your **attacks** [+1]\n**Guard** from each of your cards that gives Guard [+1]', kit: { atk: 1, grd: 1 } },
  { id: 'sigerics-spurs', name: 'Sigeric’s Spurs', slot: 'feet', tier: 1, price: 24, art: 'boots', line: 'He did not wait for his horse.', text: '_First round of every fight:_ **Effort** [+1]\nThe chance of a broken enemy to **get away** [-10]%', kit: { first: 1, hold: 10 } },
  'damage of each of your **attacks** [+2] more', { kit: { atk: 2 } });
pair({ id: 'eadgyths-veil', name: 'Eadgyth’s Veil', slot: 'body', tier: 2, price: 44, art: 'cloak', line: 'She was walled in with it on.', text: '**Hex** your cards apply [+1]\n**Guard** at the start of every round [+2]', kit: { hex: 1, ward: 2 } },
  { id: 'eadgyths-ring', name: 'Eadgyth’s Ring', slot: 'charm', tier: 1, price: 24, art: 'signet-ring', line: 'She came to Boarwatch to be married.', text: 'Maximum **Nerve** [+1]', kit: { nerve: 1 } },
  'the enemy begins every fight with [4] **Hex**', { terms: { hex: 4 } });
pair({ id: 'saint-edrans-staff', name: 'Saint Edran’s Staff', slot: 'hand', tier: 1, price: 24, art: 'pilgrim-staff', line: 'He walked with it to Ostrel.', text: '**Guard** from each of your cards that gives Guard [+1]\nA path, a ford or a pass of 2 days or more takes [1] day fewer', kit: { grd: 1, rough: 1 } },
  { id: 'saint-edrans-scrip', name: 'Saint Edran’s Scrip', slot: 'pack', tier: 1, price: 24, art: 'purse', line: 'He carried bread in it for other people.', text: '**Maximum Health** [+4]\n_Each night in camp:_ **Health** [+1] more', kit: { max: 4, camp: 1 } },
  'adds **Under the Tree at Ostrel** to your deck', { card: 'g-tree-at-ostrel' });
pair({ id: 'brihtnoths-helm', name: 'Brihtnoth’s Helm', slot: 'body', tier: 2, price: 46, art: 'great-helm', line: 'He guards the door of Slatehall without it.', text: '**Guard** at the start of every round [+3]\n**Maximum Health** [+4]', kit: { ward: 3, max: 4 } },
  { id: 'brihtnoths-gauntlet', name: 'Brihtnoth’s Gauntlet', slot: 'off', tier: 1, price: 24, art: 'gauntlet', line: 'The other one is still on his hand.', text: 'Damage of each of your **attacks** [+1]', kit: { atk: 1 } },
  'maximum **Nerve** [+1]\n> **Guard** at the start of every round [+2] more', { kit: { nerve: 1, ward: 2 } });

// the cards that come with a piece or a follower
// lines from real works, lightly modernised: { text, original, source }
const QUOTES = {
  'f-one-two-three': { text: 'I will hand them over to you, duly numbered.', original: 'And I will deliver them over unto you duly numbered', source: 'The Book of Enoch, chapter 89, tr. R. H. Charles (Project Gutenberg 77935)' },
  'f-nobody-saw-him': { text: 'He was a silent man, and no name stuck fast to him.', original: 'he was a silent man, and no name stuck fast to him', source: 'The Poetic Edda, tr. Henry Adams Bellows (Project Gutenberg 73533)' },
  'the-old-well': { text: 'I have drunk of it three or four times, and I think I fare the better.', original: 'I have drunken thereof three or four sithes, and yet, methinketh, I fare the better.', source: 'The Travels of Sir John Mandeville (Project Gutenberg 782)' },
  'f-bring-them-in': { text: 'Never had he lost even a lamb.', original: 'Never had he lost even a lamb from his flock, much less a large sheep.', source: 'The Mabinogion, Kilhwch and Olwen, tr. Lady Charlotte Guest (Project Gutenberg 5160)' },
};
const CARDS = [
  { id: 'g-tree-at-ostrel', flavour: 'Put it down. Nobody will take it.', name: 'Under the Tree at Ostrel', type: 'guard', cost: 1, tier: 1, art: null, text: 'Gain {g8} Guard. [1] **Burden** in your hand is set aside until the fight ends. Draw [1] card.', fx: [['guard', 8], ['shed1'], ['draw', 1]], up: { text: 'Gain {g11} Guard. [1] **Burden** in your hand is set aside until the fight ends. Draw [1] card.', fx: [['guard', 11], ['shed1'], ['draw', 1]] } },
  { id: 'f-one-two-three', flavour: QUOTES['f-one-two-three'].text, name: 'One, Two, Three', type: 'companion', cost: 1, tier: 1, art: null, conditional: true, text: 'Deal {c7}. If this is the third card you play this round, deal {c15} instead.', fx: [['if', 'thirdPlay', [['hit', 15]], [['hit', 7]]]], up: { text: 'Deal {c9}. If this is the third card you play this round, deal {c19} instead.', fx: [['if', 'thirdPlay', [['hit', 19]], [['hit', 9]]]] } },
  { id: 'f-nobody-saw-him', flavour: QUOTES['f-nobody-saw-him'].text, name: 'Nobody Saw Him', type: 'companion', cost: 1, tier: 2, art: null, traits: ['once'], text: '**Once in a fight**. The last card the enemy shows is not played. Deal {c8}. This attack ignores Guard.', fx: [['drop'], ['hit', 8, { through: true }]], up: { text: '**Once in a fight**. The last card the enemy shows is not played. Deal {c13}. This attack ignores Guard.', fx: [['drop'], ['hit', 13, { through: true }]] } },
  { id: 'f-bring-them-in', flavour: QUOTES['f-bring-them-in'].text, name: 'Bring Them In', type: 'companion', cost: 0, tier: 1, art: null, text: 'Deal {c2}. Take a Companion card from your draw pile into your hand.', fx: [['hit', 2], ['fetch', 'companion', 1]], up: { text: 'Deal {c5}. Take a Companion card from your draw pile into your hand.', fx: [['hit', 5], ['fetch', 'companion', 1]] } },
];
const FOLLOWERS = [
  { id: 'stone-counter', name: 'The Stone-Counter', tier: 1, who: null, from: null, card: 'f-one-two-three', line: 'She counts everything three times.', text: 'Adds **One, Two, Three** to your deck' },
  { id: 'man-without-a-name', name: 'The Man Who Sold His Name', tier: 2, who: null, from: null, card: 'f-nobody-saw-him', line: 'He cannot say who he was. People forget him at once.', text: 'Adds **Nobody Saw Him** to your deck\n**Camp** risk each night [-5!]%', kit: { watch: 5 } },
  { id: 'cattle-dog', name: 'The Cattle Dog', tier: 1, who: null, from: null, card: 'f-bring-them-in', line: 'It brings back whatever has wandered off.', text: 'Adds **Bring Them In** to your deck\n**Camp** risk each night [-5!]%', kit: { watch: 5 } },
];
// what each of them can do when sent to work, or in camp (data/work.js reads the same form)
const WORK = {
  'stone-counter': { good: 'ahead', can: ['word', 'in'], camp: ['watch'], home: ['coin', 5] },
  'man-without-a-name': { good: 'word', can: ['in', 'ahead'], camp: ['watch'], home: ['coin', 9] },
  'cattle-dog': { good: 'scout', can: ['ahead'], camp: ['watch+', 'forage'], home: ['body', 6] },
};

const ev = (id, name, fits, depth, tier, line, more, hint, behind, options) => ({ id, group: 'unknown', name, fits, depth, tier, who: null, art: null, line, hint, behind, text: more ? line + ' ' + more : line, options, from: null });
const EVENTS = [
  ev('the-coffin-maker', 'The Coffin-Maker', ['town', 'wild', 'ruin'], 'late', 4, 'A coffin-maker from Kerrock has one elm board left.', 'He wants to be rid of it.',
    'A mythic card with a Dread, or a rest.', 'Take the board: The Last Board of Kerrock and a Dread join your deck. Or pay 6 coin to sleep in the workshop: 12 Health. Or leave.', [
      { label: 'Take the board', hint: '**The Last Board of Kerrock** in your deck [+1!]\n**Dread** in your deck [+1!]', fx: [['card', 'elmboard'], ['burden', 'dread', 1]], text: 'You carry the board out on your shoulder.' },
      { label: 'Pay for a night in the workshop', hint: '**Coin** [-6]\n**Health** [+12]', need: { coin: 6 }, fx: [['coin', -6], ['heal', 12]], text: 'You sleep well between the coffins.' },
      { label: 'Leave', fx: [], text: 'He goes back to work.' }]),
  ev('the-old-dam', 'The Old Dam', ['wild', 'water', 'ruin'], 'late', 4, 'An old dam holds back a lake above Wendness.', 'The village below is empty.',
    'A mythic card that costs Health, or coin that costs Guilt.', 'Open the dam: lose 6 Health, and The Dam at Wendness joins your deck. Or search the houses: 14 coin and a Guilt. Or leave.', [
      { label: 'Open the dam', hint: '**Health** [-6]\n**The Dam at Wendness** in your deck [+1!]', fx: [['body', -6], ['card', 'wendnessdam']], text: 'The gate breaks, and the water throws you against the bank.' },
      { label: 'Search the empty houses', hint: '**Coin** [+14]\n**Guilt** in your deck [+1!]', fx: [['coin', 14], ['burden', 'guilt', 1]], text: 'You find coin under a floor. Somebody meant to come back for it.' },
      { label: 'Leave', fx: [], text: 'You take the high path.' }]),
  ev('chests-under-the-ice', 'Chests Under the Ice', ['water', 'ruin', 'war'], 'late', 4, 'You can see chests of coin under the river ice.', 'Jarl Thrand sank them there to free his ships.',
    'A mythic card for coin, or coin for Health.', 'Throw in 20 coin: What Thrand Paid the Ice joins your deck. Or break the ice for a chest: 22 coin, and you lose 7 Health. Or leave.', [
      { label: 'Throw in coin of your own', hint: '**Coin** [-20]\n**What Thrand Paid the Ice** in your deck [+1!]', need: { coin: 20 }, fx: [['coin', -20], ['card', 'thrandpurse']], text: 'The ice closes over it at once.' },
      { label: 'Dive for a chest', hint: '**Health** [-7]\n**Coin** [+22]', fx: [['body', -7], ['coin', 22]], text: 'You get one chest out. You cannot feel your hands.' },
      { label: 'Leave', fx: [], text: 'You cross further up, where there is a bridge.' }]),
  ev('the-saints-tree', 'The Saint’s Tree', ['holy', 'wild', 'uncanny'], 'mid', 4, 'Pilgrims lay down their loads under a bare tree.', 'Saint Edran died here.',
    'A Burden lifted, or a mythic card with a Guilt.', 'Lay down a Burden: 1 Burden is removed from your deck. Or take what the saint left: The Load Saint Edran Set Down and a Guilt join your deck. Or rest: 8 Health.', [
      { label: 'Lay down a Burden', hint: '**Burdens** in your deck [-1!]', need: { burden: 'any' }, fx: [['mend', 'any', 1]], text: 'You leave it with the others.' },
      { label: 'Take the saint’s own load', hint: '**The Load Saint Edran Set Down** in your deck [+1!]\n**Guilt** in your deck [+1!]', fx: [['card', 'edranload'], ['burden', 'guilt', 1]], text: 'It is heavier than it looks. The pilgrims watch you go.' },
      { label: 'Rest in the shade', hint: '**Health** [+8]', fx: [['heal', 8]], text: 'You sleep for an hour.' }]),
  ev('the-old-well', 'The Old Well', ['town', 'wild', 'ruin', 'under'], 'any', 1, 'Nobody uses this well any more.', 'The rope is wet, and something moves at the bottom.',
    'Health with a Dread, or a fight for coin.', 'Drink: 14 Health and a Dread. Or climb down: you fight What Drinks at the Well for 14 coin more. Or leave.', [
      { label: 'Drink from the bucket', hint: '**Health** [+14]\n**Dread** in your deck [+1!]', fx: [['heal', 14], ['burden', 'dread', 1]], text: `Something looks up at you while you drink. Scratched into the rim: “${QUOTES['the-old-well'].text}”` },
      { label: 'Climb down', hint: 'You fight What Drinks at the Well\n_If you win:_ **Coin** [+14] more', fx: [['fight', 'local', { of: ['welldrinker'], win: [['coin', 14]] }]], text: 'It comes up to meet you.' },
      { label: 'Leave', fx: [], text: 'You find a stream further on.' }]),
  ev('two-open-graves', 'Two Open Graves', ['ruin', 'war', 'holy', 'under'], 'mid', 2, 'Two graves have been dug open beside the road.', 'The robbers took the coin and left the rest.',
    'A piece of a pair with a Guilt, or a Guilt lifted.', 'Search the graves: you choose 1 of 3 pieces of gear that belong to a Pair, and a Guilt joins your deck. Or fill them in: 1 Nerve, and 1 Guilt is removed from your deck if there is one.', [
      { label: 'Search the graves', hint: 'You choose 1 of [3] pieces of gear, each half of a **Pair**\n**Guilt** in your deck [+1!]', fx: [['gears', { n: 3, tier: [1, 2], pair: true, title: 'What the robbers left' }], ['burden', 'guilt', 1]], text: 'You wipe the earth off and go.' },
      { label: 'Fill the graves in', hint: '**Nerve** [+1]\n**Guilt** in your deck [-1!], if there is one', fx: [['nerve', 1], ['mend', 'guilt', 1]], text: 'It takes you until evening.' }]),
  ev('the-stray-herd', 'The Stray Herd', ['wild', 'town', 'water'], 'any', 1, 'Forty red cattle block the road.', 'There is a dog with them, but no drover.',
    'Coin that costs Health, or a dog that follows you.', 'Drive them to market: 16 coin, and you lose 4 Health. Or take the dog: The Cattle Dog joins you. Or wait until they are gone.', [
      { label: 'Drive them to market', hint: '**Health** [-4]\n**Coin** [+16]', fx: [['body', -4], ['coin', 16]], text: 'You are kicked twice, and paid once.' },
      { label: 'Call the dog', hint: 'The Cattle Dog joins you', need: { room: true }, fx: [['follower', 'cattle-dog']], text: 'The dog looks at the herd, and then it comes with you.' },
      { label: 'Wait until they are gone', fx: [], text: 'It takes an hour.' }]),
  ev('a-buyer-of-names', 'A Buyer of Names', ['town', 'hold', 'uncanny', 'holy'], 'mid', 3, 'A well-dressed man buys strength and names, and pays in coin.', 'You do not get them back.',
    'Coin for a point of an attribute, or a follower for coin.', 'Sell 1 Might or 1 Presence for 34 coin. Or pay 24 coin to buy a man free: The Man Who Sold His Name joins you. Or leave.', [
      { label: 'Sell him 1 Might', hint: 'Might [-1]\n**Coin** [+34]', need: { attr: ['might', 2] }, fx: [['attr', 'might', -1], ['coin', 34]], text: 'Your arms feel thin. The coin is good.' },
      { label: 'Sell him 1 Presence', hint: 'Presence [-1]\n**Coin** [+34]', need: { attr: ['presence', 2] }, fx: [['attr', 'presence', -1], ['coin', 34]], text: 'He has your voice now, and says thank you with it.' },
      { label: 'Buy his servant free', hint: '**Coin** [-24]\nThe Man Who Sold His Name joins you', need: { coin: 24, room: true }, fx: [['coin', -24], ['follower', 'man-without-a-name']], text: 'He does not know where he used to live, so he comes with you.' },
      { label: 'Leave', fx: [], text: 'He writes something down as you go.' }]),
  ev('the-candle-cart', 'The Candle Cart', ['town', 'wild', 'war', 'outcast'], 'any', 2, 'A man sells candles from a cart, and he buys what people cannot stand to keep.', 'A tall woman counts them for him.',
    'A Burden taken for Health, a card sold, or a follower.', 'Give him a Burden: 1 Burden is removed from your deck, and you lose 5 Health. Or sell him a card: 1 card is removed and you gain 8 coin. Or pay 12 coin: The Stone-Counter joins you.', [
      { label: 'Give him a Burden', hint: '**Health** [-5]\n**Burdens** in your deck [-1!]', need: { burden: 'any' }, fx: [['body', -5], ['mend', 'any', 1]], text: 'He cuts it out of you with a spoon. It hurts, and then it is gone.' },
      { label: 'Sell him a card', hint: 'You remove 1 card of your choice from your deck\n**Coin** [+8]', fx: [['remove', { n: 1, burden: false }], ['coin', 8]], text: 'It goes into the vat with the rest.' },
      { label: 'Hire the woman who counts', hint: '**Coin** [-12]\nThe Stone-Counter joins you', need: { coin: 12, room: true }, fx: [['coin', -12], ['follower', 'stone-counter']], text: 'She counts your coin three times and comes along.' },
      { label: 'Leave', fx: [], text: 'The cart smells for a mile.' }]),
  ev('the-dead-bride', 'The Dead Bride', ['wild', 'uncanny', 'ruin', 'holy'], 'late', 3, 'A dead bride stands where four roads meet.', 'She holds out a ring and a cup, and you may take one.',
    'A rare card, Health, or a fight.', 'Take the ring: the card The Ring and a Dread join your deck. Or drink from the cup: 5 more maximum Health and a Guilt. Or refuse both: you fight The Bride at the Crossroads and may take 1 of 2 pieces of gear.', [
      { label: 'Take the ring', hint: '**The Ring** in your deck [+1!]\n**Dread** in your deck [+1!]', fx: [['card', 'to_ring'], ['burden', 'dread', 1]], text: 'She nods and steps off the road.' },
      { label: 'Drink from the cup', hint: '**Maximum Health** [+5]\n**Guilt** in your deck [+1!]', fx: [['max', 5], ['burden', 'guilt', 1]], text: 'It tastes of earth. She drinks after you.' },
      { label: 'Refuse both', hint: 'You fight The Bride at the Crossroads\n_If you win:_ you choose 1 of [2] pieces of gear', fx: [['fight', 'local', { of: ['crossbride'], win: [['gears', { n: 2, tier: [1, 2], title: 'What she wore' }]] }]], text: 'She lifts her veil.' }]),
];

const api = { GEAR, CARDS, FOLLOWERS, WORK, EVENTS };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.X3c = api;
})(typeof self !== 'undefined' ? self : this);
