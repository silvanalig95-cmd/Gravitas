// Gravitas: what the ends of the Ordeals leave on a character, and who goes on with you (expansion 3, part o). Written by hand; build.js puts it into game.js in its block EXPANSION 3O.
//   TRAITS     as in sheet.js. `ordeal` names the story it comes from: no event, no market and no lead gives it
//   FOLLOWERS  as in sheet.js. A follower with `ordeal` has no card in your deck: the cards of a companion stand in the run (S.map.ordeal.friend), because they differ from run to run
//   WORK       what such a follower does in camp and away from you, as in work.js (WHO)
'use strict';
const TRAITS = [
  { id: 'owed-nothing', name: 'Owed Nothing', kind: 'calling', from: null, ordeal: 'who-paid', card: 'tr_owednothing', line: 'You stopped asking what it pays.', text: 'Adds **Owed Nothing** to your deck' },
  { id: 'paid-in-full', name: 'Paid in Full', kind: 'calling', from: null, ordeal: 'who-paid', cards: ['tr_countittwice', 'guilt'], line: 'The money was correct.', text: 'Adds **Count It Twice** to your deck\nAdds **Guilt** to your deck\n> Nothing removes this card' },
  { id: 'ate-last', name: 'Ate Last', kind: 'calling', from: null, ordeal: 'six-sacks', kit: { max: -3, room: 1 }, line: 'People stay with somebody who eats last.', text: '**Maximum Health** [-3]\nYou can lead [1] more follower' },
  { id: 'short-rations', name: 'Short Rations', kind: 'calling', from: null, ordeal: 'six-sacks', kit: { camp: 2 }, line: 'You know now what a person can do without.', text: 'Each night in camp heals [2] more Health' },
  { id: 'carried-the-iron', name: 'Carried the Iron', kind: 'scar', from: null, ordeal: 'the-outlaw', card: 'tr_hotiron', line: 'The hand healed crooked, and nobody has asked since.', text: 'Adds **Hot Iron** to your deck' },
  { id: 'outlaw', name: 'Outlaw', kind: 'reputation', from: null, ordeal: 'the-outlaw', card: 'tr_bareback', kit: { camp: 1 }, line: 'Anybody may kill you, and it costs them nothing.', text: 'Adds **Bare Is Your Back** to your deck\nEach night in camp heals [1] more Health' },
  { id: 'empty-hands', name: 'Empty Hands', kind: 'calling', from: null, ordeal: 'the-cursed-gold', card: 'tr_openhand', line: 'You had it all, and you gave it back.', text: 'Adds **Open Hand** to your deck' },
  { id: 'marked-by-gold', name: 'Marked by Gold', kind: 'scar', from: null, ordeal: 'the-cursed-gold', card: 'tr_lastring', kit: { max: -4 }, line: 'The finger where the ring was has turned black.', text: 'Adds **The Last Ring** to your deck\n**Maximum Health** [-4]' },
  { id: 'last-of-the-house', name: 'Last of the House', kind: 'calling', from: null, ordeal: 'the-burning', card: 'tr_fromtheroof', line: 'The name ends with you, but it did not end that night.', text: 'Adds **From the Roof** to your deck' },
  { id: 'smouldering', name: 'Smouldering', kind: 'calling', from: null, ordeal: 'the-burning', card: 'tr_smokeineyes', line: 'You wake up and smell it.', text: 'Adds **Smoke in the Eyes** to your deck' },
  { id: 'high-seat', name: 'The High Seat', kind: 'reputation', from: null, ordeal: 'the-burning', kit: { room: 1, max: 2 }, line: 'He moved over, and you sat down.', text: 'You can lead [1] more follower\n**Maximum Health** [+2]' },
  { id: 'taster', name: 'Taster', kind: 'training', from: null, ordeal: 'the-poisoned-lord', card: 'tr_smallsip', line: 'You always try it first now.', text: 'Adds **A Small Sip** to your deck' },
  { id: 'in-his-will', name: 'In His Will', kind: 'calling', from: null, ordeal: 'the-poisoned-lord', card: 'tr_whatheleft', line: 'He left you more than you wanted.', text: 'Adds **What He Left You** to your deck' },
];
const FOLLOWERS = [
  { id: 'annik', name: 'Annik', tier: 2, who: 'squire', from: null, ordeal: 'who-paid', line: 'She has her coat on and a packed bag at her feet.', text: 'In each fight you may let her play [2] of the cards she has learned. They cost no Effort\nIn each fight she learns the first **Foul** card you play that she does not know yet' },
];
const WORK = { annik: { good: 'in', can: ['scout', 'word', 'ahead'], camp: ['watch', 'forage'], home: ['coin', 8], child: true } };
module.exports = { TRAITS, FOLLOWERS, WORK };
