// Writes places.js: the twelve places of the first build, taken from the catalogue in design/world/places.js,
// with the law and the last fight's twist restated plainly and exactly as run.js plays them. Run: node play/game/data/make-places.js
'use strict';
const fs = require('fs'), path = require('path'), K = require('../../../design/world/places.js').KINDS;
// What the place screen shows, as plain rules (play/game/WORDING.md). Each text says what run.js does, no more.
// lawShort: the law in one sentence of at most 90 characters, for a label on the map. law: the law in full. twist: what the law changes in the fight at the way out. hint: what the place holds, for the choice of roads.
// A place is becoming a land on the roamed map (play/game/MAP.md), so the texts say “this land”. Where a rule still hangs on the old walk (the gate, the way out), it is worded as run.js has it.
const SAY = {
  'market-town': {
    lawShort: 'You can pay coin to skip a fight in this land. The price rises each time you pay.',
    law: 'When you arrive at a fight in this land, you can pay coin, and the enemy lets you pass. The price is 20 coin, and it rises by 10 coin each time you pay it in this land. The price does not fall when you leave this land and come back. A stronger enemy and the lord of this land cannot be paid. A fight you skip pays no coin and no cards.',
    twist: 'If you paid to skip any fight in this land, the lord of this land starts the fight with 14 Guard. If you paid for none, the breaking point of the lord is 7 Health higher, so the lord breaks sooner.',
    hint: 'Shops, a trainer, and a place to rest. In this land you can pay coin to skip a fight.' },
  'pilgrim-road': {
    lawShort: 'Leave coin, Health, or a card at stations. Beating the lord of this land repays you.',
    law: 'After every site in this land that is not a fight, you pass a station, until the lord of this land is beaten. At each station you may leave 8 coin, 4 Health, or 1 card from your deck, or nothing. When you win the fight against the lord of this land, you are repaid. Every 8 coin you left removes 1 Wound from your deck. Every 4 Health you left raises your maximum Health by 1. For every card you left, you are offered 3 better cards and may add 1 of them to your deck.',
    twist: 'The lord of this land has 6 more Health for each station where you left nothing (up to 36 more). If you left something at every station, the lord plays no card in round 1.',
    hint: 'Stations where you can leave coin, Health, or a card. The lord of this land repays what you left.' },
  'old-road': {
    lawShort: 'Your draw pile, discard pile, and Guard (up to 15) carry over from fight to fight.',
    law: 'Your deck is not reshuffled between fights in this land. Your draw pile and your discard pile stay as they were when the last fight ended. A card that was set aside in a fight stays set aside in the next fights in this land, and so does each Once in a fight card you played. The Guard you have when a fight ends carries over to the next fight (up to 15). When you leave this land, every card is back in your deck, and the Guard is lost.',
    twist: 'Before the fight against the lord of this land, if any of your cards are set aside, you may lose 10 Health to reshuffle your deck with every card back in it.',
    hint: 'A long road with few places to rest. Your deck and your Guard carry over from one fight to the next.' },
  'standing-stones': {
    lawShort: 'When you enter this land, you may swap 2 of your attributes while you are in it.',
    law: 'Each time you enter this land, you may choose 2 of your attributes. Their values change places for as long as you are in this land. When you leave this land, they change back. When the lord of this land is beaten, you may keep them exchanged for the rest of the run.',
    twist: 'In the fight against the lord of this land, from round 2 on, the values of your attributes move 1 place at the start of every round: Might to Finesse, Finesse to Wits, Wits to Will, Will to Presence, and Presence to Might. They are back to normal when the fight ends.',
    hint: 'A ring of stones. While you are in this land, 2 of your attributes can change places.' },
  heath: {
    lawShort: 'You know the kind of each site here within 2 moves. Every enemy starts with 6 Guard.',
    law: 'You know the kind of every site of this land that lies within 2 moves of you. Every enemy in this land starts each fight with 6 Guard.',
    twist: 'At the start of the fight against the lord of this land, you see the cards the enemy will play in rounds 1 to 3.',
    hint: 'Open ground. You see what kind of site lies ahead, and every enemy starts each fight with Guard.' },
  ferry: {
    lawShort: 'Services in this land cost 1 card from your deck each, not coin.',
    law: 'At the services of this land you pay with cards, not with coin. Each thing you take costs 1 card from your deck, removed for the rest of the run. A price up to 12 coin costs any card. A price up to 25 coin costs an Uncommon card or better. A higher price costs a Rare card or better. You cannot pay with a Burden or with a Bound card.',
    twist: 'If you paid any card in this land, the lord of this land also plays the cards you paid.',
    hint: 'A river crossing. The services in this land are paid with cards from your deck, not with coin.' },
  garrison: {
    lawShort: 'You may play only 3 cards a round. You begin every round with 5 Guard.',
    law: 'In every fight in this land, you may play no more than 3 cards a round, and you begin every round with 5 Guard.',
    twist: 'In the fight against the lord of this land, the enemy loses 4 Health at the end of every round in which you have half your maximum Health or more.',
    hint: 'Armourers, drill, and soldiers. In fights in this land you play at most 3 cards a round and begin each round with Guard.' },
  'fallen-hall': {
    lawShort: 'Every fight is the same Revenant Knight, whose Health, Hex, and Fear carry over.',
    law: 'Every fight in this land is against the same enemy, the Revenant Knight. The Health, Hex, and Fear of the Revenant Knight carry over from fight to fight. The Revenant Knight does not break, and you cannot yield. Each fight away from the seat of the lord ends after round 3 and pays nothing. When you slay the Revenant Knight, you are paid for every fight against this enemy at once. The lord of this land is then beaten, and no further fight happens in this land.',
    twist: 'The fight at the seat of the lord does not end after round 3. The Revenant Knight starts it with the Health, Hex, and Fear left from the earlier fights.',
    hint: 'A ruined hall held by 1 enemy, the Revenant Knight. You fight the same enemy several times, 3 rounds at a time.' },
  battlefield: {
    lawShort: 'No enemy breaks and you cannot yield. Each enemy slain gives a choice of gear.',
    law: 'No enemy in this land breaks, and you cannot yield. Each time you slay an enemy other than the lord of this land, you are offered 2 pieces of gear and may take 1 of them.',
    twist: 'In the fight against the lord of this land, the enemy heals 5 Health at the end of every round while the enemy has more than half Health.',
    hint: 'Gear taken from the fallen. No enemy in this land breaks, and you cannot yield.' },
  mine: {
    lawShort: 'After a won fight you may go down a level: a harder fight at once, for more coin.',
    law: 'After each fight you win at a site of this land, you may go down 1 level (up to 3 levels at each site). The fight against the lord of this land is the exception. Going down means 1 more fight at once, against an enemy that is 1 level stronger for each level you are down. Winning on level 1 pays 8 coin, on level 2 pays 16 coin, and on level 3 pays 32 coin. You are paid at once. If you yield a fight on a level, that level pays nothing, and you stay at the site.',
    twist: 'The lord of this land is 1 level stronger for each level down to the deepest level you have won on. Unless you carry a light, you do not see the cards of that enemy until they are played.',
    hint: 'Silver, paid by depth. After a fight you may go down a level for a harder fight and more coin.' },
  'ice-road': {
    lawShort: 'You draw 3 cards a round. Unplayed cards stay in your hand (up to 8 cards).',
    law: 'In fights in this land you draw 3 cards a round instead of 5. Cards you do not play are not discarded when the round ends. They stay in your hand, and your hand can hold up to 8 cards.',
    twist: 'In the fight against the lord of this land you draw 2 cards a round, and you start with the cards that were in your hand when your last fight in this land ended.',
    hint: 'A frozen lake. In fights in this land you draw fewer cards, but the cards you do not play stay in your hand.' },
  catacomb: {
    lawShort: 'Each attack card costing 2 or more adds 1 Wake. Every 3 Wake makes enemies stronger.',
    law: 'Each attack card with a cost of 2 or more Effort that you play in this land adds 1 Wake. Wake is counted at the end of each fight, and it is kept for the whole run. For every 3 Wake, every enemy you meet in this land afterwards has 12 more Health and deals 2 more damage with each attack.',
    twist: 'In the fight against the lord of this land, the enemy heals 4 Health each time you play a curse card. The Health and damage from Wake apply in this fight too.',
    hint: 'Relics and grave goods among the dead. Playing expensive attack cards in this land makes the later enemies stronger.' } };
// The way out of a place is held by a boss, and a boss should be an event. The catalogue also names lesser enemies for the way out, ones met on any road:
// those stay at the gate and inside, and are left out of the way out here. (The ferry keeps the Drowned Man: he is who waits when the Ferryman was paid.)
const NOT_THE_WAY_OUT = { 'market-town': ['pitfighter'], 'old-road': ['reavers'], 'standing-stones': ['changeling'], heath: ['reavers', 'champion'], ferry: ['poacher'], garrison: ['reavers'], battlefield: ['sergeant'], mine: ['knocker', 'wight'], 'ice-road': ['the-pack'] };
const out = {};
for (const id of Object.keys(SAY)) { const k = K[id], say = SAY[id]; if (!k) throw new Error('Not in the catalogue: ' + id);
  if (say.lawShort.length > 90) throw new Error('lawShort is longer than 90 characters: ' + id);
  out[id] = { name: k.name, family: k.family, depth: k.depth, tier: k.tier, danger: k.danger, line: k.line, hint: say.hint, lawName: k.lawName, law: say.law, lawShort: say.lawShort, twist: say.twist, columns: k.steps.columns, names: k.names,
    locations: k.locations.map(l => ({ name: l.name, step: l.step, holds: l.holds, who: l.who || null })), fightsAt: k.fightsAt || [], gate: k.gate.foes, gateAt: k.gate.at, gateLine: k.gate.line, foes: k.foes, wayout: k.wayout.foes.filter(f => !(NOT_THE_WAY_OUT[id] || []).includes(f)), wayoutAt: k.wayout.at, wayoutLine: k.wayout.line,
    parting: { name: k.parting.name, hint: k.parting.hint } }; }
const js = `// Generated by make-places.js from design/world/places.js. Change that script, not this file.\n(function (root) { 'use strict';\nconst PLACES = ${JSON.stringify(out, null, 1)};\nif (typeof module !== 'undefined' && module.exports) module.exports = { PLACES }; else root.GamePlaces = { PLACES };\n})(typeof self !== 'undefined' ? self : this);\n`;
fs.writeFileSync(path.join(__dirname, 'places.js'), js);
const foes = new Set(); for (const p of Object.values(out)) for (const f of p.gate.concat(p.foes, p.wayout)) foes.add(f);
console.log(`places.js: ${Object.keys(out).length} places, ${Object.values(out).reduce((n, p) => n + p.locations.length, 0)} locations, ${foes.size} enemies named: ${[...foes].sort().join(' ')}`);
