// Gravitas — what makes one stretch of the Gauntlet unlike the next: the words and the numbers. The rules that use them are in ../x4e.js, told in design/gauntlet/GAUNTLET.md, WHAT IS NEW IN A STRETCH.
//   RULES     a rule that lies on one stretch: for better and worse at once, and in one line
//   SHAPES    orders of steps beside those of gauntlet.js. Letters more: M a market you see from the start, G one of three enemies at a gate, N a short rest
//   TURNS     the decisions that take the place of something in a stretch, each with its weight, the first stretch it may stand in, and what it takes the place of
//   GROUNDS   where you may stand in a fight. Each holds for both sides
//   READY     what a lord makes ready while you are on the road
//   NAMES     what they call you after some lords: a small rule for the rest of the run
//   HAPS      small things that happen between two steps
//   GIFTS     what a fight can pay beside cards, coin, gear, a lesson and a salve. taught: an upgrade comes with it, so it takes the place of a lesson where there is one
// g: the grade of the stretch, from 1 to 3. n: the number of the stretch.
(function (root) {
'use strict';
const X4E = {
  // How often what comes, against each other. none: a stretch with nothing new (in the first stretch, and later). again: what you have met in this run comes that much more seldom.
  ODDS: { first: 3, none: 3.6, again: 1.6, gift: .4, hap: .55 },
  // two more ways in which a fight that pays cards lays them out (beside three: 5, sets: 2.4, piles: 1.6 of gauntlet.js)
  WAYS: { dear: .9, table: .9 },

  RULES: {
    'g4-blood': { w: .65, name: 'The First to Bleed', sign: 'fight', rule: 'The first side to take Health with an attack deals **2** more with each attack for the rest of the fight.', terms: { blood: 2 } },
    'g4-ashes': { w: .65, name: 'Ashes', sign: 'spent', rule: 'The first card you play each round is set aside until the fight ends. You draw **1** more card each round.', terms: { ashes: true, drawMore: 1 } },
    'g4-wake': { w: .65, name: 'Slow to Wake', sign: 'eye', rule: 'In rounds 1 and 2 of a fight the enemy plays **1** card less. From round 5 on the enemy plays **1** card more.', terms: { lessAt: [[1, 2, 1], [5, 99, -1]] } },
    'g4-tide': { w: .65, name: 'Ebb and Flood', sign: 'effort', rule: 'In rounds 1, 3, 5, and so on you have **1** Effort more. In the rounds between them you have **1** less.', terms: { tide: 1 } },
    'g4-price': { w: .65, name: 'One Price for All', sign: 'effort', rule: 'No card of yours costs less than **1** Effort, and none costs more than **2**.', terms: { level: [1, 2] } },
    'g4-walls': { w: .65, name: 'Nothing Falls at Once', sign: 'guard', rule: 'When a round ends, each side keeps half of the Guard it has left.', terms: { stands: true } },
    'g4-breath': { w: .65, name: 'Held Breath', sign: 'hourglass', rule: 'A side that makes no attack in a round deals **3** more with each attack in the next round.', terms: { breath: 3 } },
    'g4-strangers': { w: .65, name: 'Nobody You Know', sign: 'card', rule: 'Every card you are offered comes from a school that is not yours. Rare cards come more often.', offer: 'strange' },
    'g4-few': { w: .25, name: 'Few and Finished', sign: 'upgrade', rule: 'After a win you are offered **1** card fewer. Every card you are offered then is upgraded.', offer: 'few' },
    // ==== WOLFSKIN B begin: two more, their terms in fight.js (wfTides, wfLate) ====
    'wf-turns': { w: .5, name: 'Turn and Turn About', sign: 'change', rule: 'In rounds 1, 3, 5, and so on, every attack of either side deals **2** more. In the rounds between them, every card that gives Guard gives **2** more, on both sides.', terms: { wfTides: 2 } },
    'wf-late': { w: .5, name: 'You Feel It Tomorrow', sign: 'hourglass', rule: 'What an attack would take from your Health or from the enemy’s is taken one round later, at the end of the round.', terms: { wfLate: 1 } },
    // ==== WOLFSKIN B end ====
    'g4-price-blood': { w: .65, name: 'Paid in Scars', sign: 'coin', rule: g => `Before the lord, a fight pays no coin of its own. Each win pays **1** coin for each Health the fight cost you (up to **${14 + 6 * g}**).`, pays: 'scars', most: g => 14 + 6 * g } },

  SHAPES: {
    'g4-wounded': { w: 1, from: 2, name: 'The Wounded Lord', part: .4, back: .13, rests: true, rule: 'The lord of this land is wounded, and starts the last fight with **40%** less Health. There is no camp. You may rest twice on the way. Each time you do, the lord gets back **13%**.', orders: ['FRFNERFNL', 'FRNFREFNL', 'RFFNRENFL', 'FRNERFNFL'] },
    'g4-markets': { w: .9 /* WOLFSKIN B: was .7, two more rules stand beside it */, from: 2, name: 'Two Markets', rule: 'There is no camp in this stretch. You come to **2** markets, and at the second somebody sells Health.', orders: ['FMFEFRML', 'FMFRFEML', 'FFMERFML', 'FMEFRFML'] },
    'g4-worst': { w: 1, from: 2, name: 'The Worst First', rule: 'The stronger enemy of this stretch stands at its beginning. The ordinary ones behind it have lost heart, and are **1** level lower.', down: 1, orders: ['EFRFRFCL', 'ERFFRFCL', 'EFRFFRCL', 'ERFRFFCL'] },
    'g4-gate': { w: 1, from: 2, name: 'Three at the Gate', rule: 'Three enemies hold one gate, each with **45%** less Health. You fight them one after the other. Only the last one pays, and it pays for all **3**.', part: .45, orders: ['FRGGGRECL', 'RFGGGRECL', 'FRGGGERCL', 'RGGGRFECL'] },
    'g4-fog': { w: 1, from: 2, name: 'The Fog', rule: 'You see neither the steps of this stretch nor its lord. In round 1 of every fight you draw **1** more card.', terms: { openDraw: 1 }, fog: true, orders: null },
    'g4-comes': { w: 1, from: 2, name: 'The Common Road', hidden: true, part: .2, orders: null } },   // nobody tells you: on the way the lord of the land stands there (TURNS, comes)

  TURNS: {
    'g4-dead': { w: 1.2, from: 1, purse: g => 12 + 8 * g, takes: 'elite', pay: 'If you slay the enemy, there is time to take **1** thing: its trophy, its gear, or its purse.', short: '1 of 3 things from the dead', title: 'What you take from the dead', text: 'Somebody is coming up the road. There is time for one thing.' },
    'g4-open': { w: 1.1, from: 1, takes: 'fight' },
    'g4-ground': { w: 1.1, from: 2, takes: 'fight' },
    'g4-first': { w: 0.9, from: 2, order: 'FF', title: 'Two of them', text: 'Both stand in your way, and you fight both of them, one after the other. The second one watches the first fight, and starts with **{n}** Guard.' },
    'g4-rain': { w: 1.3, from: 1, takes: 'market', line: 'It is about to rain, and prices are low. Once you buy from one of them, the others pack up and leave.' },
    'g4-guide': { w: 2.4, from: 1, takes: 'job', title: 'The guide', art: 'a-boy-on-the-well', text: '“I know this road,” says the boy on the well. “I know two of them.”' },
    'g4-divide': { w: 0.9, from: 1, takes: 'doors', art: 'g4-divide' },
    'g4-wounded-man': { w: 0.9, from: 1, takes: 'event', title: 'The wounded man', art: 'man-holding-his-belly', text: 'He sits against a milestone with his hand pressed to his side. He looks at your bag before he looks at you.' },
    'g4-land': { w: 0.6, from: 2, title: 'Two roads', text: 'The road forks at a stone with two names on it. You see one of these lands, and never the other.' },
    'g4-name': { w: 1.5, from: 2, takes: 'lord', title: 'What they call you', text: 'The people of this land have two names for you, and will use the one you answer to.', pay: 'After this lord you get a name: a small rule for the rest of the run. It takes the place of the gear.' },
    'g4-toll': { w: 0.9, from: 3, title: 'What you leave behind', text: 'A chain hangs across the road, and a man with a ledger sits beside it. “Everybody leaves something.”' },
    'g4-ready': { w: 1.2, from: 2, part: .15, name: 'The lord makes ready' } },

  OPENINGS: [
    { id: 'call', label: 'Call the enemy out', verb: 'Call out', lines: g => [`**${5 + 3 * g}** more coin`, `The enemy starts with **${4 + 3 * g}** Guard`], more: g => 5 + 3 * g, terms: g => ({ foeGuard: 4 + 3 * g }), good: [0], bad: [1] },
    { id: 'behind', label: 'Come from behind', verb: 'Creep up', lines: () => ['The enemy plays **1** card less in rounds 1 and 2', 'No coin, no trophy, and **1** card less to choose from'], coin: 0, trophy: 0, cards: -1, terms: () => ({ lessAt: [[1, 2, 1]] }), good: [0], bad: [1] },
    { id: 'walk', label: 'Walk up', verb: 'Walk up', lines: () => ['The fight is as it is'], good: [], bad: [] }],

  GROUNDS: {
    bridge: { name: 'The Bridge', sign: 'bridge', rule: 'Neither side plays more than **3** cards in a round.', terms: { maxPlays: 3, foeMax: 3 } },
    slope: { name: 'The Slope', sign: 'pass', rule: 'The first attack of each side in a round deals **4** more.', terms: { firstHit: 4 } },
    reeds: { name: 'The Reeds', sign: 'ford', rule: 'In round 1 no attack of either side deals damage.', terms: { still: 1 } },
    doorway: { name: 'The Doorway', sign: 'door', rule: 'Every attack of a side after its first in a round deals **2** less.', terms: { later: 2 } },
    stair: { name: 'The Stair', sign: 'start', rule: 'The enemy plays **1** card less each round. You draw **1** card less each round.', terms: { pace: -1, drawMore: -1 } },
    wall: { name: 'The Low Wall', sign: 'smith', rule: 'Every card that gives Guard gives **3** more, on both sides.', terms: { guardMore: 3 } } },

  READY: {
    guard: { w: 1.2, make: (g, n) => ({ terms: { foeGuard: 5 + 3 * g }, text: `The lord starts with **${5 + 3 * g}** Guard.` }) },
    body: { w: 1, make: (g, n, body) => ({ terms: { extraBody: Math.max(4, Math.round(body * .12)) }, text: `The lord has **${Math.max(4, Math.round(body * .12))}** more Health.` }) },
    men: { w: 1, make: () => ({ terms: { lessAt: [[1, 1, -1]] }, text: 'The lord plays **1** more card in round 1.' }) },
    edge: { w: 1, make: g => ({ terms: { foeFirst: 1 + g }, text: `The lord’s first attack each round deals **${1 + g}** more.` }) },
    dark: { w: .8, make: () => ({ terms: { opens: [-1, 0] }, text: 'You draw **1** card less in round 1.' }) } },

  NAMES: {
    'g4-patient': { name: 'The Patient', sign: 'held', rule: 'When you end a round, the first card left in your hand stays there. It costs **1** Effort less in the next round.', terms: { patient: true } },
    'g4-butcher': { name: 'The Butcher', sign: 'skull', heal: 4, rule: 'An enemy you slay heals you by **4** Health. An enemy that gets away pays no coin.' },
    'g4-openhand': { name: 'The Open Hand', sign: 'favour', heal: 8, less: 2, rule: 'An enemy you let go heals you by **8** Health. Every other win pays **2** coin less.' },
    'g4-early': { name: 'The Early', sign: 'card', rule: 'You draw **2** more cards in round 1, and **1** card less in round 2.', terms: { opens: [2, 1] } },
    'g4-dreaded': { name: 'The Dreaded', sign: 'fear', rule: 'Every enemy starts the fight with **3** Fear and **4** Guard.', terms: { fear: 3, foeGuard: 4 } },
    'g4-closefist': { name: 'The Close Fist', sign: 'coin', rule: 'Prices are a quarter lower for you. A win pays **1** coin less.', price: .75, less: 1 },
    'g4-unburied': { name: 'Twice Buried', sign: 'body', max: -4, rule: 'Once in each stretch, what would kill you in a fight leaves you with **1** Health. Your maximum Health falls by **4**, once.' } },

  GIFTS: {
    'g4-fuse': { w: 1, from: 1, sign: 'return', short: 'Two of your cards become one', tip: 'If you win, you may choose 2 cards of yours, Common or Uncommon. They become 1 card that does what both of them do, and costs what the dearer one costs.' },
    'g4-turn': { w: .8, from: 1, taught: true, sign: 'return', short: 'A card becomes another', tip: 'If you win, you may choose 1 card of yours. It becomes another card of the same rarity, chosen by chance, and is upgraded.' },
    'g4-mark': { w: 1, from: 1, sign: 'held', short: 'A mark on a card', tip: 'If you win, you may choose 1 card of yours. It carries a mark for the rest of the run.' },
    'g4-lent': { w: 1, from: 1, sign: 'hourglass', short: 'A card lent to you', tip: 'If you win, you may choose 1 of 3 cards, Rare or better and upgraded. It goes back when the lord of this stretch is beaten.' },
    'g4-own': { w: 1, from: 1, sign: 'find', short: 'A card of the lord’s own', tip: 'If you win, you may take the trophy of the lord of this stretch now. The lord then leaves none.' },
    'g4-twin': { w: 1, from: 1, sign: 'card', short: 'A card a second time', tip: 'If you win, you may choose 1 card of yours, Rare at most. You get a second one like it.' },
    'g4-later': { w: 1, from: 1, taught: true, sign: 'hourglass', short: 'A card, but later', tip: 'If you win, you choose 1 of 3 cards. It comes to you upgraded, after you have won 2 more fights.' } },
  MARKS: {
    first: { name: 'First', rule: 'It is in your hand at the start of every fight.', say: 'From now on it is in your hand at the start of every fight.' },
    light: { name: 'Light', rule: 'It costs 1 Effort less the first time you play it in a fight.', say: 'From now on it costs 1 Effort less the first time you play it in a fight.' },
    held: { name: 'Held', rule: 'It stays in your hand until you play it.', say: 'From now on it stays in your hand until you play it.' } } };

// ---- small things that happen between two steps ----
// fits: whether it can happen now. M: what the run remembers (thrown: a card you removed, unpaid: a keeper who sold you nothing, lord: the last lord you slew, kept and lost: who gave you a job and how it went).
// art: the painting of an event of the map that fits; without it, one of its own by its id (art/final/event).
// make: { title, text, who, options: [{ label, fx, hint, text, need }] }. fx is that of run.js, and beside it ['g4next', { terms, up, note }]: something about your next fight.
const next = (terms, note, up) => ['g4next', Object.assign({ terms, note }, up ? { up } : null)];
X4E.HAPS = {
  'g4-thrown': { w: 1.1, art: 'the-child-at-the-gate', fits: (S, M) => !!M.thrown, make: (S, M, g, name) => ({ title: 'Something of yours', text: `A child holds out a bundle. “You dropped this,” she says. It is ${name(M.thrown.id)}. You did not drop it.`, options: [
    { label: 'Take it back', fx: [['card', M.thrown.id, { up: true }]], text: 'It has been cleaned.' }, { label: 'Pay her for the walk', fx: [['coin', -(3 + 2 * g)]], need: { coin: 3 + 2 * g }, hint: 'She keeps the bundle' }, { label: 'Say it is not yours', fx: [['nerve', -1]], need: { nerve: 1 }, hint: 'She looks at you for a long time' }] }) },
  'g4-unpaid': { w: 2.5, art: 'they-have-heard-of-you', fits: (S, M) => !!M.unpaid, make: (S, M, g) => ({ title: 'Word has gone ahead', text: `${M.unpaid} sold you nothing, and has a brother at the ford. The brother has heard of you.`, options: [
    { label: 'Pay the brother', fx: [['coin', -(5 + 3 * g)]], need: { coin: 5 + 3 * g } }, { label: 'Push past him', fx: [['body', -(3 + 2 * g)]] }] }) },
  'g4-kin': { w: 2.5, art: 'riders-behind', fits: (S, M) => !!M.lord, make: (S, M, g) => ({ title: 'The heir', text: `Three riders have followed you since noon. The youngest asks whether you are the one who killed ${M.lord}. He has your answer before you give it.`, options: [
    { label: 'Pay the blood money', fx: [['coin', -(6 + 4 * g)]], need: { coin: 6 + 4 * g }, text: 'He counts it twice, and rides home.' }, { label: 'Let him ride on', fx: [next({}, 'The heir has warned this enemy. It is 1 level higher.', 1)], hint: 'Your next enemy is 1 level higher' }] }) },
  'g4-kept': { w: 2.5, art: 'company-on-the-road', fits: (S, M) => !!M.kept, make: (S, M, g) => ({ title: 'A debt remembered', text: `${M.kept} did not forget what you did. Somebody waits for you at the crossing with a basket.`, options: [
    { label: 'Eat', fx: [['heal', Math.ceil(S.me.max * .16)]] }, { label: 'Take the money instead', fx: [['coin', 6 + 3 * g]] }] }) },
  'g4-lost': { w: 2.5, art: 'the-catchpole', fits: (S, M) => !!M.lost, make: (S, M, g) => ({ title: 'A debt remembered', text: `${M.lost} has not forgotten the job you lost. A man with a stick has been told what you look like.`, options: [
    { label: 'Take the beating', fx: [['body', -(4 + 2 * g)]] }, { label: 'Buy him a drink', fx: [['coin', -(5 + 3 * g)]], need: { coin: 5 + 3 * g } }] }) },
  'g4-bridge': { w: 1, art: 'washed-out-ford', make: (S, M, g) => ({ title: 'The bridge is down', text: 'The water is brown and fast, and takes the last plank while you look at it.', options: [
    { label: 'Wade', fx: [['body', -(3 + 2 * g)]] }, { label: 'Go round by the hill', fx: [next({ foeGuard: 4 + 3 * g }, `The enemy saw you on the hill, and starts with **${4 + 3 * g}** Guard.`)], hint: `Your next enemy sees you coming, and starts with **${4 + 3 * g}** Guard` }] }) },
  'g4-grave': { w: 1, art: 'grave-with-your-name', make: (S, M, g) => ({ title: 'An open grave', text: 'The spade is still in the earth. Whoever dug here left in a hurry, and left the ring on the finger.', options: [
    { label: 'Take the ring', fx: [['coin', 9 + 4 * g], ['burden', 'guilt', 1]] }, { label: 'Fill the grave', fx: [['nerve', 1]] }] }) },
  'g4-cart': { w: 1, make: (S, M, g) => ({ title: 'A cart without a driver', text: 'The horse has walked home many times, and will do it again as soon as you stand aside.', options: [
    { label: 'Eat what is in the basket', fx: [['heal', Math.ceil(S.me.max * .14)]] }, { label: 'Take the strongbox', fx: [['coin', 6 + 3 * g]] }] }) },
  'g4-fever': { w: 1, make: (S, M, g) => ({ title: 'Fever', text: 'It came with the rain. By noon the road has two edges, and you walk on both of them.', options: [
    { label: 'Sweat it out', fx: [['body', -(3 + 2 * g)]] }, { label: 'Walk on with it', fx: [next({ drawMore: -1 }, 'You have a fever, and draw **1** card less each round.')], hint: 'In your next fight you draw **1** card less each round' }] }) },
  'g4-wet': { w: 1, two: c => !c.bound && !c.errand && !c.lent, make: (S, M, g, name, two) => two.length < 2 ? null : ({ title: 'The pack is wet', text: 'Two things lie at the bottom of it, in a hand’s breadth of water. You can dry one.', options: two.map((c, i) => ({ label: `Save ${name(two[1 - i].id)}`, fx: [['g4lose', c.id, !!c.up]] })).concat({ label: 'Dry both under your shirt', fx: [['body', -(4 + 2 * g)]] }) }) },
  'g4-soldier': { w: .8, two: c => !c.up && !!c.can, make: (S, M, g, name, two) => two.length < 2 ? null : ({ title: 'An old soldier', text: 'He watches you practise, and shakes his head. “Again,” he says, and picks up a stick.', options: two.map(c => ({ label: `Practise ${name(c.id)}`, fx: [['body', -(4 + 2 * g)], ['g4better', c.id]] })).concat({ label: 'Thank him, and go', fx: [] }) }) },
  'g4-barn': { w: 1, fits: (S, M, G) => G.steps.some((s, i) => i > G.at && s.k === 'camp'), make: (S, M, g) => ({ title: 'A dry barn', text: 'There is hay, and nobody to ask. If you sleep now, you will not sleep again before the lord.', options: [
    { label: 'Sleep here', fx: [['heal', Math.ceil(S.me.max * .3)], ['g4awake']], hint: 'You cannot rest at the next camp' }, { label: 'Go on', fx: [] }] }) },
  // ==== WOLFSKIN B begin: one coat, and what each side of it does to both of you ====
  'wf-lining': { w: 1, make: (S, M, g) => ({ title: 'A coat with two sides', text: 'It hangs on a thorn beside the road, wet and heavy. One side is leather and the other is grey hair, and both sides have been worn.', options: [
    { label: 'Wear the hair outside', fx: [next({ firstHit: 4 }, 'You wear the hair outside. The first attack of each side in a round deals **4** more.')], hint: 'In your next fight the first attack of each side in a round deals **4** more' }, { label: 'Wear the leather outside', fx: [next({ guardMore: 3 }, 'You wear the leather outside. Every card that gives Guard gives **3** more, on both sides.')], hint: 'In your next fight every card that gives Guard gives **3** more, on both sides' }, { label: 'Sell it', fx: [['coin', 3 + 2 * g]] }] }) },
  // ==== WOLFSKIN B end ====
  'g4-deserters': { w: 1, make: (S, M, g) => ({ title: 'Two of theirs', text: 'Two men stand up out of the ditch with their hands open. They are done with it, they say, if somebody pays for the way home.', options: [
    { label: 'Pay for the way home', fx: [['coin', -(5 + 3 * g)], next({ woundPart: .2 }, 'Two of them went home. The enemy starts with **20%** less Health.')], need: { coin: 5 + 3 * g }, hint: 'Your next enemy starts with **20%** less Health' }, { label: 'Take their purse', fx: [['coin', 4 + 2 * g], next({ foeGuard: 3 + 3 * g }, `They went back and told it. The enemy starts with **${3 + 3 * g}** Guard.`)], hint: `They run back, and your next enemy starts with **${3 + 3 * g}** Guard` }, { label: 'Let them pass', fx: [] }] }) } };

// the paintings of our own among them, for the Studio (art/studio/data/make-assets.js): [id, what the sheet is called, what stands on it, what you can choose]
X4E.PICTURES = [
  ['g4-cart', 'A cart without a driver', 'The horse has walked home many times, and will do it again as soon as you stand aside.', ['Eat what is in the basket', 'Take the strongbox']],
  ['g4-fever', 'Fever', 'It came with the rain. By noon the road has two edges, and you walk on both of them.', ['Sweat it out', 'Walk on with it']],
  ['g4-wet', 'The pack is wet', 'Two things lie at the bottom of it, in a hand’s breadth of water. You can dry one.', ['Save one of two cards', 'Dry both under your shirt']],
  ['g4-soldier', 'An old soldier', 'He watches you practise, and shakes his head. “Again,” he says, and picks up a stick.', ['Practise one of two cards', 'Thank him, and go']],
  ['g4-barn', 'A dry barn', 'There is hay, and nobody to ask. If you sleep now, you will not sleep again before the lord.', ['Sleep here', 'Go on']],
  ['g4-deserters', 'Two of theirs', 'Two men stand up out of the ditch with their hands open. They are done with it, they say, if somebody pays for the way home.', ['Pay for the way home', 'Take their purse', 'Let them pass']],
  ['wf-lining', 'A coat with two sides', 'It hangs on a thorn beside the road, wet and heavy. One side is leather and the other is grey hair, and both sides have been worn.', ['Wear the hair outside', 'Wear the leather outside', 'Sell it']],   // WOLFSKIN B
  ['g4-divide', 'Two heaps', 'A stranger held the rope when you crossed, lays everything out in two heaps on a stone, and lets you choose first.', ['Take the left heap', 'Take the right heap']],
];

if (typeof module !== 'undefined' && module.exports) module.exports = X4E; else root.X4E = X4E;
})(typeof self !== 'undefined' ? self : this);
