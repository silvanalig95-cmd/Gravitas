// Writes places.js: the twelve kinds of land, taken from the catalogue in design/world/places.js,
// with the law and the twist of the lord's fight restated plainly and exactly as run.js plays them. Run: node play/game/data/make-places.js
'use strict';
const fs = require('fs'), path = require('path'), K = require('../../../design/world/places.js').KINDS;
// What the map and the fight screen show of a land, as plain rules (play/game/WORDING.md). Each text says what run.js does, no more.
// lawShort: the law in one sentence of at most 90 characters, for a label on the map. law: the law in full. twist: what the law changes in the fight against the lord of the land. hint: what the land holds.
const SAY = {
  'market-town': {
    lawShort: 'You can pay **coin** to skip a fight in this land\n> The price rises each time you pay',
    law: '_When you arrive at a fight in this land:_ you can pay **coin**, and the enemy lets you pass\n> The price is [20] **coin**, and it rises by [10] **coin** each time you pay it in this land\n> The price does not fall when you leave this land and come back\n> A stronger enemy and the lord of this land cannot be paid\n> A fight you skip pays no **coin** and no cards',
    twist: '_If you paid to skip any fight in this land:_ the lord of this land starts the fight with [14] **Guard**\n_If you paid for none:_ the **breaking point** of the lord is [7] **Health** higher, so the lord breaks sooner',
    hint: 'Shops, a trainer, and a place to rest. In this land you can pay coin to skip a fight.' },
  'pilgrim-road': {
    lawShort: 'Your attacks deal [+3] damage\nEach attack card you play costs you [1] **Health**',
    law: '_In every fight in this land:_ damage of each of your **attacks** [+3]\n_Each time you play an attack card in this land:_ you lose [1] **Health**\n> This never takes your last **Health**',
    twist: '_In the fight against the lord of this land:_ damage of each of the enemy’s **attacks** [+3!]\n_Each time the lord plays an attack card:_ **Health** of the enemy [-3!]',
    hint: 'A road of penitents. In fights in this land your attacks hit harder, and each attack card you play costs you Health.' },
  'old-road': {
    lawShort: 'Your **draw pile**, **discard pile**, and **Guard** (up to [15]) carry over from fight to fight',
    law: 'Your deck is not reshuffled between fights in this land\n> Your **draw pile** and your **discard pile** stay as they were when the last fight ended\n> A card that was **set aside** in a fight stays set aside in the next fights in this land, and so does each **Once in a fight** card you played\nThe **Guard** you have when a fight ends carries over to the next fight (up to [15])\n_When you leave this land:_ every card is back in your deck, and the **Guard** is lost',
    twist: '_Before the fight against the lord of this land, if any of your cards are **set aside**:_ you may lose [10] **Health** to reshuffle your deck with every card back in it',
    hint: 'A long road with few places to rest. Your deck and your Guard carry over from one fight to the next.' },
  'standing-stones': {
    lawShort: 'Each round 1 card in your hand costs [1] **Effort** less\n1 other card costs [1] **Effort** more',
    law: '_At the start of every round of a fight in this land:_ 1 card in your hand costs [1] **Effort** less this round\n> 1 other card in your hand costs [1] **Effort** more this round\n> The cards are chosen at random, and a card that costs nothing is not made cheaper',
    twist: '_In the fight against the lord of this land:_ 2 cards in your hand cost [1] **Effort** more each round, not 1',
    hint: 'A ring of stones. In fights in this land the costs of the cards in your hand shift every round.' },
  heath: {
    lawShort: 'You know the kind of each site here within 2 moves\nEvery enemy starts with [6] **Guard**',
    law: 'You know the kind of every site of this land that lies within 2 moves of you\nEvery enemy in this land starts each fight with [6] **Guard**',
    twist: '_At the start of the fight against the lord of this land:_ you see the cards the enemy will play in rounds 1 to 3',
    hint: 'Open ground. You see what kind of site lies ahead, and every enemy starts each fight with Guard.' },
  ferry: {
    lawShort: 'Services in this land cost 1 card from your deck each, not **coin**',
    law: '_At the services of this land:_ you pay with cards, not with **coin**\n> Each thing you take costs 1 card from your deck, removed for the rest of the run\n> _A price up to 12 coin:_ any card\n> _A price up to 25 coin:_ an Uncommon card or better\n> _A higher price:_ a Rare card or better\n> You cannot pay with a **Burden** or with a **Bound** card',
    twist: '_If you paid any card in this land:_ the lord of this land also plays the cards you paid',
    hint: 'A river crossing. The services in this land are paid with cards from your deck, not with coin.' },
  garrison: {
    lawShort: 'You may play only [3] cards a round\n**Guard** at the start of every round [+5]',
    law: '_In every fight in this land:_ you may play no more than [3] cards a round\n_In every fight in this land:_ **Guard** at the start of every round [+5]',
    twist: '_In the fight against the lord of this land, at the end of every round in which you have half your maximum Health or more:_ **Health** of the enemy [-4!]',
    hint: 'Armourers, drill, and soldiers. In fights in this land you play at most 3 cards a round and begin each round with Guard.' },
  'fallen-hall': {
    lawShort: 'Every fight is the same Revenant Knight, whose **Health**, **Hex**, and **Fear** carry over',
    law: 'Every fight in this land is against the same enemy, the Revenant Knight\n> The **Health**, **Hex**, and **Fear** of the Revenant Knight carry over from fight to fight\n> The Revenant Knight does not **break**, and you cannot **yield**\n> Each fight away from the seat of the lord ends after round [3] and pays nothing\n_When you slay the Revenant Knight:_ you are paid for every fight against this enemy at once\n> The lord of this land is then beaten, and no further fight happens in this land',
    twist: 'The fight at the seat of the lord does not end after round [3]\n> The Revenant Knight starts it with the **Health**, **Hex**, and **Fear** left from the earlier fights',
    hint: 'A ruined hall held by 1 enemy, the Revenant Knight. You fight the same enemy several times, 3 rounds at a time.' },
  battlefield: {
    lawShort: 'No enemy **breaks** and you cannot **yield**\nEach enemy slain gives a choice of gear',
    law: 'No enemy in this land **breaks**, and you cannot **yield**\n_Each time you slay an enemy other than the lord of this land:_ you are offered 2 pieces of gear and may take 1 of them',
    twist: '_In the fight against the lord of this land, at the end of every round while the enemy has more than half Health:_ **Health** of the enemy [+5!]',
    hint: 'Gear taken from the fallen. No enemy in this land breaks, and you cannot yield.' },
  mine: {
    lawShort: '_After a won fight:_ you may go down a level\n> A harder fight at once, for more **coin**',
    law: '_After each fight you win at a site of this land:_ you may go down 1 level (up to [3] levels at each site)\n> Not after the fight against the lord of this land\n_Going down:_ 1 more fight at once, against an enemy that is [1] level stronger for each level you are down\n_Winning on a level:_ **Coin** [+8] on level 1, [+16] on level 2, [+32] on level 3, paid at once\n_If you yield a fight on a level:_ that level pays nothing, and you stay at the site',
    twist: 'The lord of this land is [1] level stronger for each level down to the deepest level you have won on\n_Unless you carry a light:_ you do not see the cards of that enemy until they are played',
    hint: 'Silver, paid by depth. After a fight you may go down a level for a harder fight and more coin.' },
  'ice-road': {
    lawShort: 'You draw [3] cards a round\nUnplayed cards stay in your hand (up to [8] cards)',
    law: '_In fights in this land:_ you draw [3] cards a round instead of [5]\n> Cards you do not play are not discarded when the round ends\n> They stay in your hand, and your hand can hold up to [8] cards',
    twist: '_In the fight against the lord of this land:_ you draw [2] cards a round\n> You start with the cards that were in your hand when your last fight in this land ended',
    hint: 'A frozen lake. In fights in this land you draw fewer cards, but the cards you do not play stay in your hand.' },
  catacomb: {
    lawShort: '_For each attack card costing 2 or more:_ **Wake** [+1!]\n_For every 3 Wake:_ enemies are stronger',
    law: '_For each attack card with a cost of 2 or more Effort that you play in this land:_ **Wake** [+1!]\n> **Wake** is counted at the end of each fight, and it is kept for the whole run\n_For every 3 Wake, every enemy you meet in this land afterwards:_ **Health** of the enemy [+12!]\n> Damage of each of the enemy’s **attacks** [+2!]',
    twist: '_In the fight against the lord of this land, each time you play a curse card:_ **Health** of the enemy [+4!]\n> The **Health** and damage from **Wake** apply in this fight too',
    hint: 'Relics and grave goods among the dead. Playing expensive attack cards in this land makes the later enemies stronger.' } };
// What each law does inside a fight, in one line for the top of the fight screen (null: nothing), and the same for the clause of the lord of the land.
// twistFightElse: the lord's clause where the first does not hold (the market town: you paid for no fight).
const FIGHT = {
  'market-town': { lawFight: null, twistFight: 'You paid to skip a fight in this land. The lord starts with [14] **Guard**.', twistFightElse: 'You paid to skip no fight in this land. The lord **breaks** sooner.' },
  'pilgrim-road': { lawFight: 'Your attacks deal [+3] damage. Each attack card you play costs you [1] **Health**.', twistFight: 'The lord’s attacks deal [+3!] damage. Each attack card the lord plays costs the lord [3] **Health**.' },
  'old-road': { lawFight: 'Your **draw pile**, your **discard pile**, and up to [15] **Guard** carry over from fight to fight.', twistFight: null },
  'standing-stones': { lawFight: 'Each round, 1 card in your hand costs [1] **Effort** less and 1 costs [1] more.', twistFight: 'Each round, 1 card in your hand costs [1] **Effort** less and 2 cost [1] more.' },
  heath: { lawFight: 'The enemy starts with [6] **Guard**.', twistFight: 'You see the cards the lord will play in rounds 1 to 3.' },
  ferry: { lawFight: null, twistFight: 'The lord also plays the cards you paid as fares.' },
  garrison: { lawFight: 'You play at most [3] cards a round. You gain [5] **Guard** at the start of each round.', twistFight: 'At the end of each round in which you have half your Health or more, the lord loses [4] **Health**.' },
  'fallen-hall': { lawFight: 'The same knight in every fight. The wounds you deal stay. This fight ends after round [3].', twistFight: 'This fight does not end after round 3. The knight has the **Health** your earlier fights left.' },
  battlefield: { lawFight: 'The enemy does not **break**. You cannot **yield**.', twistFight: 'At the end of each round, while the lord has more than half Health, the lord heals [5] **Health**.' },
  mine: { lawFight: null, twistFight: 'Without a light, you do not see the lord’s cards until they are played.' },
  'ice-road': { lawFight: 'You draw [3] cards a round. Unplayed cards stay in your hand (up to [8]).', twistFight: 'You draw [2] cards a round. You start with the hand your last fight here left.' },
  catacomb: { lawFight: 'Each attack card costing [2] **Effort** or more that you play adds [1] **Wake**.', twistFight: 'Each curse card you play heals the lord [4] **Health**.' } };
// The catalogue's way out of a place is the seat of the lord of a land here, and a lord should be an event. The catalogue also names lesser enemies for it, ones met on any road:
// those stay among the other enemies of the land, and are left out of `wayout` here. (The ferry keeps the Drowned Man: he is who waits when the Ferryman was paid.)
const NOT_THE_WAY_OUT = { 'market-town': ['pitfighter'], 'old-road': ['reavers'], 'standing-stones': ['changeling'], heath: ['reavers', 'champion'], ferry: ['poacher'], garrison: ['reavers'], battlefield: ['sergeant'], mine: ['knocker', 'wight'], 'ice-road': ['the-pack'] };
const out = {};
for (const id of Object.keys(SAY)) { const k = K[id], say = SAY[id]; if (!k) throw new Error('Not in the catalogue: ' + id);
  if (say.lawShort.replace(/\*\*|[[\]_>]/g, '').length > 90) throw new Error('lawShort is longer than 90 characters: ' + id);
  out[id] = { name: k.name, family: k.family, depth: k.depth, tier: k.tier, danger: k.danger, line: k.line, hint: say.hint, lawName: k.lawName, law: say.law, lawShort: say.lawShort, twist: say.twist, ...FIGHT[id], names: k.names,
    locations: k.locations.map(l => ({ name: l.name, step: l.step, holds: l.holds, who: l.who || null })), fightsAt: k.fightsAt || [], gate: k.gate.foes, gateAt: k.gate.at, foes: k.foes, wayout: k.wayout.foes.filter(f => !(NOT_THE_WAY_OUT[id] || []).includes(f)), wayoutAt: k.wayout.at,
    parting: { name: k.parting.name, hint: k.parting.hint } }; }
for (const [id, L] of Object.entries(require('./x3r.js').LAWS2)) { if (!out[id] || L.lawShort.replace(/\*\*|[[\]_>]/g, '').length > 90) throw new Error('second law: ' + id); out[id].second = L; }   // EXPANSION 3R (added line): the second law of each kind of land
const js = `// Generated by make-places.js from design/world/places.js. Change that script, not this file.\n(function (root) { 'use strict';\nconst PLACES = ${JSON.stringify(out, null, 1)};\nif (typeof module !== 'undefined' && module.exports) module.exports = { PLACES }; else root.GamePlaces = { PLACES };\n})(typeof self !== 'undefined' ? self : this);\n`;
fs.writeFileSync(path.join(__dirname, 'places.js'), js);
const foes = new Set(); for (const p of Object.values(out)) for (const f of p.gate.concat(p.foes, p.wayout)) foes.add(f);
console.log(`places.js: ${Object.keys(out).length} places, ${Object.values(out).reduce((n, p) => n + p.locations.length, 0)} locations, ${foes.size} enemies named: ${[...foes].sort().join(' ')}`);
