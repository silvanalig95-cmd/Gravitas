// Gravitas: the cards of the second eight Ordeals (expansion 4, part A). As in expansion-3o.js: what an end of a story leaves on a character, where it does so with a card. The traits and followers that
// bring them are in play/game/data/x4a.js. A flavour in quotation marks is a line of the work its story is after (`said`: the original, where it was modernised). play/game/data/build.js takes them over in its block EXPANSION 4A.
//   GRACE   the cards of Good-Deeds, who walks with you in “Death has sent for you”. A choice of the story teaches her one. None of them is ever in a deck
(function (root) { 'use strict';
const HOW = 'The end of an Ordeal.', card = k => Object.assign({ tier: 2, school: 'bound', pool: 'bound', bound: true, how: HOW }, k);
const LIST = [
  // The lot has fallen on you
  card({ id: 'q4-to-the-ground', name: 'Thrown to the Ground', type: 'attack', cost: 2, art: 'cleave',
    text: 'Deal {a17}. If the enemy is at half its Health or less, the last card the enemy shows is not played.', fx: [['hit', 17], ['if', 'foeHalf', [['drop']]]],
    up: { text: 'Deal {a23}. If the enemy is at half its Health or less, the last card the enemy shows is not played.', fx: [['hit', 23], ['if', 'foeHalf', [['drop']]]] },
    flavour: '“He smote him with his spear and hurt him sore and threw him to the ground.”', said: 'smote him with his spear and hurt him sore and threw him to the ground' }),
  card({ id: 'q4-on-the-girdle', name: 'On the Girdle', type: 'companion', cost: 2, art: 'hired',
    text: 'Choose another card in your hand. It is set aside until the fight ends. Deal {c26}. If this is the last card in your hand, you lose [6] Health instead of the other card.', fx: [['if', 'lastCard', [['hit', 26], ['pay', 6]], [['tithe', 26, 0, 0]]]],
    up: { text: 'Choose another card in your hand. It is set aside until the fight ends. Deal {c35}. If this is the last card in your hand, you lose [6] Health instead of the other card.', fx: [['if', 'lastCard', [['hit', 35], ['pay', 6]], [['tithe', 35, 0, 0]]]] },
    flavour: '“The dragon followed her as it had been a meek beast.”', said: 'the dragon followed her as it had been a meek beast and debonair' }),
  card({ id: 'q4-somebody-elses-lot', name: 'Somebody Else’s Lot', type: 'trick', cost: 0, art: 'nick', traits: ['held', 'once'],
    text: '**Held**. **Once in a fight**. The enemy’s first attack this round deals no damage to you. A **Guilt** is added to your discard pile for this fight.', fx: [['turn', 'firstOff'], ['burden', 'guilt']],
    up: { text: '**Held**. **Once in a fight**. The enemy’s first attack this round deals no damage to you. Draw [2] cards. A **Guilt** is added to your discard pile for this fight.', fx: [['turn', 'firstOff'], ['draw', 2], ['burden', 'guilt']] },
    flavour: '“Were he gentle or poor, he should be delivered when the lot fell on him.”', said: 'were he gentle or poor, should be delivered when the lot fell on him or her' }),
  // They cannot stop dancing
  card({ id: 'q4-hand-in-hand', name: 'Hand in Hand', type: 'attack', cost: 0, art: 'nick', returns: 2,
    text: 'Deal {a4}. **Return** [2].', fx: [['hit', 4]], up: { text: 'Deal {a6}. **Return** [2].', fx: [['hit', 6]] },
    flavour: '“They formed circles hand in hand, and continued dancing.”', said: 'They formed circles hand in hand, and appearing to have lost all control over their senses, continued dancing' }),
  card({ id: 'q4-the-musicians', name: 'The Musicians Are Paid', type: 'trick', cost: 0, art: 'nick', traits: ['once'],
    text: '**Once in a fight**. Pay [3] coin. Gain [2] Effort and draw [2] cards. When you end this round, you lose [1] Health for each card you have played this round (up to [6]).', fx: [['payCoin', 3], ['effort', 2], ['draw', 2], ['lastly', [], [['pay', [0, 'played', 1, 6]]]]],
    up: { text: '**Once in a fight**. Pay [3] coin. Gain [3] Effort and draw [2] cards. When you end this round, you lose [1] Health for each card you have played this round (up to [6]).', fx: [['payCoin', 3], ['effort', 3], ['draw', 2], ['lastly', [], [['pay', [0, 'played', 1, 6]]]]] },
    flavour: '“The magistrates hired musicians, to carry the dancers so much the quicker through the attacks.”', said: 'the magistrates hired musicians for the purpose of carrying the St. Vitus’s dancers so much the quicker through the attacks' }),
  // The piper was not paid
  card({ id: 'q4-his-pipe', name: 'His Pipe', type: 'trick', cost: 1, art: 'nick',
    text: 'Draw [1] card for each card the enemy shows (up to [4]). The enemy gains {f3} **Fear**.', fx: [['draw', [0, 'theirCards', 1, 4]], ['fear', 3]], up: { text: 'Draw [1] card for each card the enemy shows (up to [4]). The enemy gains {f6} **Fear**.', fx: [['draw', [0, 'theirCards', 1, 4]], ['fear', 6]] },
    flavour: '“Whereupon he betakes him again to his pipe, and going through the streets as before, was followed of a number of boys.”', said: 'whereupon he betakes him again to his pipe, and going through the streets as before, was followed of a number of boys' }),
  card({ id: 'q4-the-towns-purse', name: 'The Town’s Purse', type: 'attack', cost: 1, art: 'volley',
    text: 'Pay up to [10] coin. Deal {a8}, and [1] more for each coin you paid. If you slay the enemy this round, you get the coin back.', fx: [['purse', 10, true], ['hit', [8, 'paidCoin', 1]]],
    up: { text: 'Pay up to [14] coin. Deal {a10}, and [1] more for each coin you paid. If you slay the enemy this round, you get the coin back.', fx: [['purse', 14, true], ['hit', [10, 'paidCoin', 1]]] },
    flavour: '“He was told that the bargain was not made with him in good earnest.”', said: 'being told that the bargain was not made with him in good earnest' }),
  // The wall falls every night
  card({ id: 'q4-a-little-window', name: 'A Little Window', type: 'guard', cost: 1, art: 'brace',
    text: 'Gain {g8} Guard. You see the cards the enemy will play next round. Those cards are **Known**.', fx: [['guard', 8], ['look', 1]], up: { text: 'Gain {g12} Guard. You see the cards the enemy will play next round. Those cards are **Known**.', fx: [['guard', 12], ['look', 1]] },
    flavour: '“Leave for these mine eyes a little window.”' }),
  card({ id: 'q4-what-the-wall-holds', name: 'What the Wall Holds', type: 'trick', cost: 1, art: 'nick',
    text: '**Lasting**. Gain {g6} Guard. At the start of each round, gain {g6} Guard. Leaves play at the end of a round in which you played an attack card.', fx: [['guard', 6]], lasts: { each: [['guard', 6]], until: 'attackCard' },
    up: { text: '**Lasting**. Gain {g9} Guard. At the start of each round, gain {g9} Guard. Leaves play at the end of a round in which you played an attack card.', fx: [['guard', 9]], lasts: { each: [['guard', 9]], until: 'attackCard' } },
    flavour: '“Her immure within the wall’s foundations.”' }),
  card({ id: 'q4-bread-in-the-basket', name: 'Bread in the Basket', type: 'companion', cost: 0, art: 'hired', traits: ['once'],
    text: '**Once in a fight**. Heal [3] Health. Draw [1] card.', fx: [['heal', 3], ['draw', 1]], up: { text: '**Once in a fight**. Heal [4] Health. Draw [2] cards.', fx: [['heal', 4], ['draw', 2]] },
    flavour: 'She cuts it against her chest, and the largest piece is never hers.' }),
  // Hold him fast
  card({ id: 'q4-another-shape', name: 'Another Shape', type: 'companion', cost: 1, art: 'hired',
    text: 'Choose one: deal {c14}, or gain {c14} Guard.', fx: [['either', [['Attack', [['hit', 14]]], ['Guard', [['guard', 14]]]]]], up: { text: 'Choose one: deal {c19}, or gain {c19} Guard.', fx: [['either', [['Attack', [['hit', 19]]], ['Guard', [['guard', 19]]]]]] },
    flavour: '“They’ll turn me to a bear so grim, and then a lion bold.”', said: 'They’ll turn me to a bear sae grim, And then a lion bold' }),
  card({ id: 'q4-fear-me-not', name: 'Hold Me Fast', type: 'guard', cost: 1, art: 'brace', traits: ['held'],
    text: '**Held**. Gain {g8} Guard, and [4] more for each round this card has been held (up to [16] more).', fx: [['guard', [8, 'held', 4, 16]]], up: { text: '**Held**. Gain {g10} Guard, and [5] more for each round this card has been held (up to [20] more).', fx: [['guard', [10, 'held', 5, 20]]] },
    flavour: '“But hold me fast, and fear me not.”' }),
  card({ id: 'q4-every-seven-years', name: 'Every Seven Years', type: 'curse', cost: 0, art: 'blight', traits: ['once'],
    text: '**Once in a fight**. You lose [4] Health. At the end of the round [2] rounds after this one, the enemy loses [22] Health. Guard and **Armour** do not reduce this loss.', fx: [['pay', 4], ['doom', 2, 22]],
    up: { text: '**Once in a fight**. You lose [4] Health. At the end of the round [2] rounds after this one, the enemy loses [30] Health. Guard and **Armour** do not reduce this loss.', fx: [['pay', 4], ['doom', 2, 30]] },
    flavour: '“At the end of seven years we pay a tithe to hell.”', said: 'Ay at the end of seven years We pay a tiend to hell' }),
  // Death has sent for you
  card({ id: 'q4-till-another-day', name: 'Till Another Day', type: 'trick', cost: 0, art: 'nick', traits: ['held', 'once'],
    text: '**Held**. **Once in a fight**. The enemy’s attack with the highest damage is put off to next round, where it takes the place of another card. If the enemy shows no attack, draw [2] cards.', fx: [['if', 'foeAttacks', [['delay']], [['draw', 2]]]],
    up: { text: '**Held**. **Once in a fight**. Draw [1] card. The enemy’s attack with the highest damage is put off to next round, where it takes the place of another card. If the enemy shows no attack, draw [2] cards.', fx: [['draw', 1], ['if', 'foeAttacks', [['delay']], [['draw', 2]]]] },
    flavour: '“And defer this matter till another day.”' }),
  // Give me the sword
  card({ id: 'q4-tyrfing', name: 'Tyrfing', type: 'attack', cost: 1, tier: 3, art: 'cleave',
    text: 'Deal {a21}. When you end this round, you lose [4] Health.', fx: [['hit', 21], ['lastly', [], [['pay', 4]]]], up: { text: 'Deal {a27}. When you end this round, you lose [4] Health.', fx: [['hit', 27], ['lastly', [], [['pay', 4]]]] },
    flavour: '“This Doomer of men is worse than a plague.”', said: 'this Doomer of men is worse than a plague' }),
  card({ id: 'q4-between-life-and-death', name: 'Between Life and Death', type: 'trick', cost: 1, art: 'nick', traits: ['once'],
    text: '**Once in a fight**. This round you cannot lose more than [5] Health. Your first attack next round deals [2] more damage for each Health you lost this round (up to [10] more).', fx: [['turn', 'cap', 5], ['later', 1, [['once', [0, 'wasLost', 2, 10]]]]],
    up: { text: '**Once in a fight**. Draw [1] card. This round you cannot lose more than [5] Health. Your first attack next round deals [3] more damage for each Health you lost this round (up to [15] more).', fx: [['draw', 1], ['turn', 'cap', 5], ['later', 1, [['once', [0, 'wasLost', 3, 15]]]]] },
    flavour: '“Surely I felt between Life and Death when the fires were burning all about me.”', said: 'Surely I felt between Life and Death when the fires were burning all about me!' }),
  card({ id: 'q4-both-edges', name: 'Poison on Both Edges', type: 'curse', cost: 1, art: 'blight',
    text: 'The enemy gains {h4} **Hex** and [5] **Bleed**. You lose [2] Health.', fx: [['hex', 4], ['bleed', 5], ['pay', 2]], up: { text: 'The enemy gains {h6} **Hex** and [7] **Bleed**. You lose [2] Health.', fx: [['hex', 6], ['bleed', 7], ['pay', 2]] },
    flavour: '“Touch not the edges, there is poison on both of them.”', said: 'touch not the edges, there is poison on both of them' }),
  // The green coat
  card({ id: 'q4-half-a-ring', name: 'Half a Ring', type: 'guard', cost: 1, art: 'brace',
    text: 'Gain {g8} Guard. Choose a card in your hand. If you do not play it this round, it stays in your hand. The next time you play it, it costs [1] Effort less.', fx: [['guard', 8], ['putBy']],
    up: { text: 'Gain {g12} Guard. Choose a card in your hand. If you do not play it this round, it stays in your hand. The next time you play it, it costs [1] Effort less.', fx: [['guard', 12], ['putBy']] },
    flavour: '“He took a ring from his finger, broke it in two, and gave her one half, the other he kept for himself.”' }),
  card({ id: 'q4-two-souls', name: 'Two Souls for One', type: 'attack', cost: 1, art: 'cleave',
    text: 'Deal {a8} [2] times. You lose [2] Health.', fx: [['hit', 8, { times: 2 }], ['pay', 2]], up: { text: 'Deal {a11} [2] times. You lose [2] Health.', fx: [['hit', 11, { times: 2 }], ['pay', 2]] },
    flavour: '“I have now got two souls in the place of thy one.”', said: 'I have now got two souls in the place of thy one!' }),
];
// What Good-Deeds can do, one card for each good thing you did. They cost no Effort when she plays them
const GRACE = [
  { id: 'q4-fear-not', name: 'Fear Not', text: 'Gain {c13} Guard.', fx: [['guard', 13]], up: { text: 'Gain {c18} Guard.', fx: [['guard', 18]] }, flavour: '“Fear not, I will speak for thee.”' },
  { id: 'q4-friend-at-need', name: 'A Good Friend at Need', text: 'Deal {c15}.', fx: [['hit', 15]], up: { text: 'Deal {c20}.', fx: [['hit', 20]] }, flavour: '“Thou shalt find me a good friend at need.”' },
  { id: 'q4-now-i-can-walk', name: 'Now I Can Walk', text: 'Gain [1] Effort. Draw [2] cards.', fx: [['effort', 1], ['draw', 2]], up: { text: 'Gain [2] Effort. Draw [2] cards.', fx: [['effort', 2], ['draw', 2]] }, flavour: '“I thank God, now I can walk and go.”' },
  { id: 'q4-whole-and-sound', name: 'Whole and Sound', text: 'Heal [6] Health.', fx: [['heal', 6]], up: { text: 'Heal [9] Health.', fx: [['heal', 9]] }, flavour: '“Ye have me made whole and sound, therefore I will bide by thee.”', said: 'Ye have me made whole and sound, Therefore I will bide by thee in every stound.' },
  { id: 'q4-reckoning-clear', name: 'Our Reckoning Is Clear', text: 'The last card the enemy shows is not played. Draw [1] card.', fx: [['drop'], ['draw', 1]], up: { text: 'The last card the enemy shows is not played. Draw [2] cards.', fx: [['drop'], ['draw', 2]] }, flavour: '“Good-Deeds, have we clear our reckoning?”' },
  { id: 'q4-bide-with-thee', name: 'I Will Bide with Thee', text: 'This round, if you would die, you stay at [1] Health instead. Gain {c6} Guard.', fx: [['turn', 'spared'], ['guard', 6]], up: { text: 'This round, if you would die, you stay at [1] Health instead. Gain {c10} Guard.', fx: [['turn', 'spared'], ['guard', 10]] }, flavour: '“I will bide with thee, I will not forsake thee indeed.”' },
].map(k => card(Object.assign({ type: 'companion', cost: 1, art: 'hired', taught: 'death-has-sent-for-you' }, k)));

const api = { CARDS: Object.fromEntries(LIST.concat(GRACE).map(k => [k.id, k])) };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Expansion4a = api;
})(typeof self !== 'undefined' ? self : this);
