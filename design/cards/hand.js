// Gravitas: the cards of the hand in a trouble (design/world/living/DEEDS.md): three loads, three ties, and the Burden of a tie that was broken.
// They need the map: a load is bought in a town, a tie is taken on by a deed. So they are bound cards (school 'bound'), which no shop, no spoils and no
// draft ever offers, in The Gauntlet as little as on the map. play/game/data/build.js takes them all.
//   load    'grain' | 'physic' | 'arms': what the card is on a market (play/game/deeds.js). Spent in a fight it is Used up: gone, and not for sale any more
//   tie     'banner' | 'writ' | 'colours': which tie the card is. What it holds you to stands in play/game/data/deeds.js
// What the fight rules read for them stands in play/game/fight.js, in the block THE HAND: the questions warLand, writLand and greatFoe, and the effects physic and foeGuard.
(function (root) { 'use strict';
const B = { school: 'bound', bound: true }, card = c => Object.assign({}, B, c);
// a load that stays in your hand is worth a little too: it is never a dead card. Said the same way on all three
const SACK = 'Unplayed: gain [2] Guard.', sack = [['fieldGuard', 2]];

const CARDS = {}, add = c => { CARDS[c.id] = c; };
// ---- the loads ----
add(card({ id: 'load_grain', name: 'A Load of Grain', type: 'trick', cost: 1, tier: 0, load: 'grain', art: 'foundling', traits: ['used'], unplayed: sack,
  text: `**Used up**. Heal [9] Health. ${SACK.replace('Unplayed', '**Unplayed**')}`, fx: [['heal', 9]],
  up: { text: `**Used up**. Heal [13] Health. ${SACK.replace('Unplayed', '**Unplayed**')}`, fx: [['heal', 13]] }, flavour: 'Two sacks, one of them mostly sound.' }));
add(card({ id: 'load_physic', name: 'A Load of Physic', type: 'trick', cost: 0, tier: 0, load: 'physic', art: 'smoke', traits: ['used'], unplayed: sack,
  text: `**Used up**. Heal [3] Health. Your **Bleed**, **Hex**, and **Weakened** are removed. [1] **Wound** is removed from your deck for the rest of the run. ${SACK.replace('Unplayed', '**Unplayed**')}`, fx: [['heal', 3], ['physic', 1]],
  up: { text: `**Used up**. Heal [6] Health. Your **Bleed**, **Hex**, and **Weakened** are removed. [2] **Wounds** are removed from your deck for the rest of the run. ${SACK.replace('Unplayed', '**Unplayed**')}`, fx: [['heal', 6], ['physic', 2]] }, flavour: 'Willow, vinegar, and a jar nobody will name.' }));
add(card({ id: 'load_arms', name: 'A Load of Arms', type: 'trick', cost: 0, tier: 0, load: 'arms', art: 'volley', traits: ['used'], unplayed: sack,
  text: `**Used up**. Your attacks deal [5] more damage this round. ${SACK.replace('Unplayed', '**Unplayed**')}`, fx: [['edge', 5]],
  up: { text: `**Used up**. Your attacks deal [7] more damage this round. ${SACK.replace('Unplayed', '**Unplayed**')}`, fx: [['edge', 7]] }, flavour: 'Axe heads in straw. The hafts are your concern.' }));
// ---- the ties ----
add(card({ id: 'tie_banner', name: 'The Banner', type: 'guard', cost: 1, tier: 1, tie: 'banner', art: 'rally',
  text: 'Gain {g8} Guard. In the lands of its war: your attacks deal [2] more damage this round.', fx: [['guard', 8], ['if', 'warLand', [['edge', 2]], []]],
  up: { text: 'Gain {g11} Guard. In the lands of its war: your attacks deal [3] more damage this round.', fx: [['guard', 11], ['if', 'warLand', [['edge', 3]], []]] }, flavour: 'It has been mended by four hands. Two of them are dead.' }));
add(card({ id: 'tie_writ', name: 'The Writ', type: 'trick', cost: 1, tier: 1, tie: 'writ', art: 'vow', traits: ['once'],
  text: '**Once in a fight**. Gain {g5} Guard. The enemy gains {f3} **Fear**. In the lands of the realm that sealed it: {f9} **Fear** instead.', fx: [['guard', 5], ['if', 'writLand', [['fear', 9]], [['fear', 3]]]],
  up: { text: '**Once in a fight**. Gain {g7} Guard. The enemy gains {f5} **Fear**. In the lands of the realm that sealed it: {f13} **Fear** instead.', fx: [['guard', 7], ['if', 'writLand', [['fear', 13]], [['fear', 5]]]] }, flavour: 'A seal, a ribbon, and a threat in good handwriting.' }));
add(card({ id: 'tie_colours', name: 'The Colours', type: 'trick', cost: 0, tier: 1, tie: 'colours', art: 'riposte',
  text: 'Your next attack this round deals [4] more damage. Against a gatekeeper or a boss: [9] more instead.', fx: [['if', 'greatFoe', [['once', 9]], [['once', 4]]]],
  up: { text: 'Your next attack this round deals [6] more damage. Against a gatekeeper or a boss: [12] more instead.', fx: [['if', 'greatFoe', [['once', 12]], [['once', 6]]]] }, flavour: 'A strip of silk on the arm. Whoever gave it is watching.' }));
// ---- the tie that was broken: a Burden has no upgraded form ----
add({ id: 'turncoat', name: 'Turncoat', type: 'burden', cost: null, tier: 0, school: 'burden', art: 'feint', up: null,
  text: 'Cannot be played. When you draw this card, the enemy loses all **Fear** and gains [4] Guard.', fx: [], onDraw: [['calm'], ['foeGuard', 4]], flavour: 'Both sides know your face now.' });

const api = { CARDS };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.HandCards = api;
})(typeof self !== 'undefined' ? self : this);
