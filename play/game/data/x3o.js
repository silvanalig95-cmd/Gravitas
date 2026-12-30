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
  { id: 'like-a-statue', name: 'Like a Statue', kind: 'calling', from: null, ordeal: 'he-would-not-hang', card: 'tr_likeastatue', line: 'You saw how he stood there, three times.', text: 'Adds **Like a Statue** to your deck' },
  { id: 'fourth-time', name: 'The Fourth Time', kind: 'calling', from: null, ordeal: 'he-would-not-hang', kit: { ward: 1, max: -3 }, line: 'You hear the lever when a door falls shut.', text: '**Guard** at the start of every round [+1]\n**Maximum Health** [-3]' },
  { id: 'twelve-holes', name: 'Twelve Holes', kind: 'calling', from: null, ordeal: 'the-man-in-your-house', card: 'tr_yourownname', line: 'The shoemaker counted them, and everybody watched.', text: 'Adds **Your Own Name** to your deck' },
  { id: 'nobodys-name', name: 'Nobody’s Name', kind: 'reputation', from: null, ordeal: 'the-man-in-your-house', kit: { spoils: 2 }, line: 'Nobody writes to you, and nobody asks for a share.', text: '_Every fight you win:_ **Coin** [+2]' },
  { id: 'three-chains', name: 'Three Chains', kind: 'calling', from: null, ordeal: 'three-nights', card: 'tr_threechains', line: 'The smith wanted them back. You kept them.', text: 'Adds **Three Chains** to your deck' },
  { id: 'knows-your-name', name: 'It Knows Your Name', kind: 'scar', from: null, ordeal: 'three-nights', kit: { first: 1, max: -3 }, line: 'It said your name at the door, and it said it correctly.', text: '_First round of every fight:_ **Effort** [+1]\n**Maximum Health** [-3]' },
  { id: 'still-as-a-stone', name: 'Still as a Stone', kind: 'calling', from: null, ordeal: 'a-stroke-for-a-stroke', card: 'tr_bendtheneck', line: 'You felt the wind of it on your neck.', text: 'Adds **Bend the Neck** to your deck' },
  { id: 'green-lace', name: 'The Green Lace', kind: 'scar', from: null, ordeal: 'a-stroke-for-a-stroke', kit: { camp: 3, max: -2 }, line: 'You wear it where everybody can see it.', text: 'Each night in camp heals [3] more Health\n**Maximum Health** [-2]' },
  { id: 'kept-outside', name: 'Kept Outside', kind: 'calling', from: null, ordeal: 'it-travels-with-you', kit: { camp: 1, max: 2 }, line: 'You got used to eating at the gate.', text: '**Maximum Health** [+2]\nEach night in camp heals [1] more Health' },
  { id: 'the-tokens', name: 'The Tokens', kind: 'scar', from: null, ordeal: 'it-travels-with-you', card: 'tr_breatheonthem', line: 'They are on your arms, and they do not go away.', text: 'Adds **Breathe on Them** to your deck' },
  { id: 'rearguard', name: 'Rearguard', kind: 'reputation', from: null, ordeal: 'forty-in-the-snow', kit: { room: 1, watch: 5 }, line: 'You still count heads before you lie down.', text: 'You can lead [1] more follower\n**Camp** risk each night [-5!]%' },
  { id: 'kept-in-motion', name: 'Kept in Motion', kind: 'calling', from: null, ordeal: 'forty-in-the-snow', card: 'tr_onyourfeet', line: 'Whoever sat down stayed there.', text: 'Adds **On Your Feet** to your deck' },
  { id: 'two-hundred-years', name: 'Two Hundred Years', kind: 'calling', from: null, ordeal: 'until-the-dog-jumps-down', card: 'tr_littlehound', line: 'Everybody you knew is a name in a song.', text: 'Adds **The Little Hound** to your deck' },
  { id: 'dust-on-your-boots', name: 'Dust on Your Boots', kind: 'calling', from: null, ordeal: 'until-the-dog-jumps-down', kit: { nerve: 2, room: -1 }, line: 'You know the names of all seven.', text: 'Maximum **Nerve** [+2]\nYou can lead [1] follower fewer' },
  { id: 'never-got-down', name: 'Never Got Down', kind: 'calling', from: null, ordeal: 'until-the-dog-jumps-down', kit: { noToll: 1, rough: 1, camp: -2 }, line: 'The dog is asleep, and you do not want to wake it.', text: 'You pay no toll at a crossing\nA path, a ford or a pass of 2 days or more takes [1] day fewer\nEach night in camp heals [2] less Health' },
];
const FOLLOWERS = [
  { id: 'annik', name: 'Annik', tier: 2, who: 'squire', from: null, ordeal: 'who-paid', line: 'She has her coat on and a packed bag at her feet.', text: 'In each fight you may let her play [2] of the cards she has learned. They cost no Effort\nIn each fight she learns the first **Foul** card you play that she does not know yet' },
];
const WORK = { annik: { good: 'in', can: ['scout', 'word', 'ahead'], camp: ['watch', 'forage'], home: ['coin', 8], child: true } };
module.exports = { TRAITS, FOLLOWERS, WORK };
