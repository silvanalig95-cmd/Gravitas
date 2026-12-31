// Gravitas — expansion 4, part B: the one event of its cards. The cards: design/cards/expansion-4b.js. A mythic card is found in one place only, and this is the place of The Loom at Polrethan.
(function (root) { 'use strict';
const EVENTS = [
  { id: 'j4-the-loom', group: 'unknown', name: 'The Loom in the Hut', fits: ['wild', 'uncanny', 'ruin'], depth: 'late', tier: 4, who: null, art: null, line: 'A loom stands in an empty hut above Polrethan, with a piece of cloth on it.',
    hint: 'A mythic card for Health, or coin with a Dread.', behind: 'Finish the piece: lose 8 Health, and The Loom at Polrethan joins your deck. Or cut the cloth down and sell it: 18 coin and a Dread. Or leave.',
    text: 'A loom stands in an empty hut above Polrethan, with a piece of cloth on it. Small stone skulls hold the threads straight. Somebody has woven on it tonight.',
    options: [
      { label: 'Sit down and finish the piece', hint: '**Health** [-8]\n**The Loom at Polrethan** in your deck [+1!]', fx: [['body', -8], ['card', 'j4_loom']], text: 'By morning your fingers bleed, and the cloth is done. The next piece is already on the loom.' },
      { label: 'Cut the cloth down', hint: '**Coin** [+18]\n**Dread** in your deck [+1!]', fx: [['coin', 18], ['burden', 'dread', 1]], text: 'A draper pays well for it. He asks you whose hair the red thread is.' },
      { label: 'Leave', fx: [], text: 'Behind you the shuttle starts to move again.' }], from: null }];
const api = { EVENTS };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.X4b = api;
})(typeof self !== 'undefined' ? self : this);
