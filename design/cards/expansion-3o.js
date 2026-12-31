// Gravitas: the cards of the Ordeals (expansion 3, part o). An end of a story may change a character for good; where it does so with a card, the card stands here. The traits that bring them are
// in play/game/data/x3o.js. A flavour in quotation marks is a line of the work its story is after (`said`: the original, where it was modernised); build.js finds the work by the story. One marked line in play/game/data/build.js takes them over.
(function (root) { 'use strict';
const CARDS = {
  tr_owednothing: { id: 'tr_owednothing', name: 'Owed Nothing', type: 'attack', cost: 1, tier: 1, school: 'bound', pool: 'bound', bound: true, art: 'nick',
    text: 'Deal {a9}. If you have less than [10] coin, deal {a17} instead.', fx: [['if', 'poor', [['hit', 17]], [['hit', 9]]]],
    up: { text: 'Deal {a12}. If you have less than [10] coin, deal {a21} instead.', fx: [['if', 'poor', [['hit', 21]], [['hit', 12]]]] },
    flavour: 'Nobody paid for this one. That is how you can tell.', how: 'The end of an Ordeal.' },
  tr_countittwice: { id: 'tr_countittwice', name: 'Count It Twice', type: 'attack', cost: 1, tier: 1, school: 'bound', pool: 'bound', bound: true, art: 'volley',
    text: 'Deal {a9}, and [1] more for each 5 coin you have (up to [12] more).', fx: [['hit', [9, 'coin', 0.2, 12]]],
    up: { text: 'Deal {a9}, and [1] more for each 4 coin you have (up to [16] more).', fx: [['hit', [9, 'coin', 0.25, 16]]] },
    flavour: 'It was correct the first time as well.', how: 'The end of an Ordeal.' },
  // The outlaw
  tr_hotiron: { id: 'tr_hotiron', name: 'Hot Iron', type: 'guard', cost: 0, tier: 2, school: 'bound', pool: 'bound', bound: true, art: 'brace',
    text: 'You lose [2] Health. Gain {g12} Guard.', fx: [['lose', 2], ['guard', 12]], up: { text: 'You lose [2] Health. Gain {g16} Guard.', fx: [['lose', 2], ['guard', 16]] },
    flavour: 'Nine steps, and do not let go before the ninth.', how: 'The end of an Ordeal.' },
  tr_bareback: { id: 'tr_bareback', name: 'Bare Is Your Back', type: 'attack', cost: 1, tier: 2, school: 'bound', pool: 'bound', bound: true, art: 'cleave',
    text: 'Deal {a9}. If nobody follows you, deal {a17} instead.', fx: [['if', 'alone', [['hit', 17]], [['hit', 9]]]], up: { text: 'Deal {a12}. If nobody follows you, deal {a22} instead.', fx: [['if', 'alone', [['hit', 22]], [['hit', 12]]]] },
    flavour: '“Bare is his back who has no brother.”', how: 'The end of an Ordeal.' },
  // The cursed gold
  tr_openhand: { id: 'tr_openhand', name: 'Open Hand', type: 'guard', cost: 1, tier: 2, school: 'bound', pool: 'bound', bound: true, art: 'brace',
    text: 'Gain {g9} Guard. If you have less than [10] coin, gain {g16} instead.', fx: [['if', 'poor', [['guard', 16]], [['guard', 9]]]], up: { text: 'Gain {g12} Guard. If you have less than [10] coin, gain {g20} instead.', fx: [['if', 'poor', [['guard', 20]], [['guard', 12]]]] },
    flavour: 'There is nothing in it. Look.', how: 'The end of an Ordeal.' },
  tr_lastring: { id: 'tr_lastring', name: 'The Last Ring', type: 'attack', cost: 1, tier: 2, school: 'bound', pool: 'bound', bound: true, art: 'cleave',
    text: 'Pay [2] coin. Deal {a13}.', fx: [['payCoin', 2], ['hit', 13]], up: { text: 'Pay [2] coin. Deal {a18}.', fx: [['payCoin', 2], ['hit', 18]] },
    flavour: 'It shall be the death of everyone who owns it.', how: 'The end of an Ordeal.' },
  // The burning
  tr_fromtheroof: { id: 'tr_fromtheroof', name: 'From the Roof', type: 'attack', cost: 1, tier: 2, school: 'bound', pool: 'bound', bound: true, art: 'cleave',
    text: 'Deal {a11}. If you lost Health in the last round, deal {a19} instead.', fx: [['if', 'lostLast', [['hit', 19]], [['hit', 11]]]], up: { text: 'Deal {a14}. If you lost Health in the last round, deal {a24} instead.', fx: [['if', 'lostLast', [['hit', 24]], [['hit', 14]]]] },
    flavour: '“Was that a man who jumped from the roof?”', said: 'Was that a man that leapt out at the roof?', how: 'The end of an Ordeal.' },
  tr_smokeineyes: { id: 'tr_smokeineyes', name: 'Smoke in the Eyes', type: 'guard', cost: 1, tier: 2, school: 'bound', pool: 'bound', bound: true, art: 'brace',
    text: 'Gain {g8} Guard. The enemy deals [4] less damage this round.', fx: [['guard', 8], ['cut', 4]], up: { text: 'Gain {g11} Guard. The enemy deals [6] less damage this round.', fx: [['guard', 11], ['cut', 6]] },
    flavour: '“It is true that the smoke makes the eyes smart.”', said: 'true it is that the smoke makes one’s eyes smart', how: 'The end of an Ordeal.' },
  // The poisoned lord
  tr_smallsip: { id: 'tr_smallsip', name: 'A Small Sip', type: 'trick', cost: 0, tier: 2, school: 'bound', pool: 'bound', bound: true, art: 'nick',
    text: '**Once in a fight**. You lose [1] Health. Draw [2] cards.', kw: ['once'], fx: [['lose', 1], ['draw', 2]], up: { text: '**Once in a fight**. You lose [1] Health. Draw [3] cards.', fx: [['lose', 1], ['draw', 3]] },
    flavour: 'You taste it first. If you can still count to a hundred, your lord may eat.', how: 'The end of an Ordeal.' },
  tr_whatheleft: { id: 'tr_whatheleft', name: 'What He Left You', type: 'attack', cost: 1, tier: 2, school: 'bound', pool: 'bound', bound: true, art: 'cleave',
    text: 'Deal {a8}, and [1] more for each 2 Health you are missing (up to [12] more).', fx: [['hit', [8, 'missing', 0.5, 12]]], up: { text: 'Deal {a11}, and [1] more for each 2 Health you are missing (up to [16] more).', fx: [['hit', [11, 'missing', 0.5, 16]]] },
    flavour: 'To his brother the houses, to his sister the silver.', how: 'The end of an Ordeal.' },
  // He would not hang
  tr_likeastatue: { id: 'tr_likeastatue', name: 'Like a Statue', type: 'guard', cost: 1, tier: 2, school: 'bound', pool: 'bound', bound: true, art: 'brace',
    text: 'Gain {g9} Guard. If you have played no attack this round, gain {g16} instead.', fx: [['if', 'noAttack', [['guard', 16]], [['guard', 9]]]], up: { text: 'Gain {g12} Guard. If you have played no attack this round, gain {g20} instead.', fx: [['if', 'noAttack', [['guard', 20]], [['guard', 12]]]] },
    flavour: '“He stood like a statue upon the drop.”', said: 'Lee stood like a statue, making no sound or sign.', how: 'The end of an Ordeal.' },
  // The man in your house
  tr_yourownname: { id: 'tr_yourownname', name: 'Your Own Name', type: 'attack', cost: 1, tier: 2, school: 'bound', pool: 'bound', bound: true, art: 'cleave',
    text: 'Deal {a10}. In the first round of a fight, deal {a18} instead.', fx: [['if', 'firstRound', [['hit', 18]], [['hit', 10]]]], up: { text: 'Deal {a13}. In the first round of a fight, deal {a23} instead.', fx: [['if', 'firstRound', [['hit', 23]], [['hit', 13]]]] },
    flavour: 'Say it once, and say it first.', how: 'The end of an Ordeal.' },
  // Three nights
  tr_threechains: { id: 'tr_threechains', name: 'Three Chains', type: 'guard', cost: 1, tier: 2, school: 'bound', pool: 'bound', bound: true, art: 'brace',
    text: 'Gain {g7} Guard. You begin next round with {g7} Guard.', fx: [['guard', 7], ['guardNext', 7]], up: { text: 'Gain {g9} Guard. You begin next round with {g9} Guard.', fx: [['guard', 9], ['guardNext', 9]] },
    flavour: '“I cannot,” she said, “on account of the chains.”', how: 'The end of an Ordeal.' },
  // A stroke for a stroke
  tr_bendtheneck: { id: 'tr_bendtheneck', name: 'Bend the Neck', type: 'guard', cost: 1, tier: 2, school: 'bound', pool: 'bound', bound: true, art: 'brace',
    text: 'Gain {g4} Guard. Your first attack next round deals [12] more damage.', fx: [['guard', 4], ['onceNext', 12]], up: { text: 'Gain {g6} Guard. Your first attack next round deals [16] more damage.', fx: [['guard', 6], ['onceNext', 16]] },
    flavour: '“Deal me my destiny, and do it out of hand.”', how: 'The end of an Ordeal.' },
  // It travels with you
  tr_breatheonthem: { id: 'tr_breatheonthem', name: 'Breathe on Them', type: 'trick', cost: 1, tier: 2, school: 'bound', pool: 'bound', bound: true, art: 'nick',
    text: 'You lose [2] Health. The enemy gains {h7} **Hex**.', fx: [['lose', 2], ['hex', 7]], up: { text: 'You lose [2] Health. The enemy gains {h10} **Hex**.', fx: [['lose', 2], ['hex', 10]] },
    flavour: '“These breathed death in every place.”', how: 'The end of an Ordeal.' },
  // Forty in the snow
  tr_onyourfeet: { id: 'tr_onyourfeet', name: 'On Your Feet', type: 'guard', cost: 1, tier: 2, school: 'bound', pool: 'bound', bound: true, art: 'brace',
    text: 'Gain {g5} Guard, and [3] more for each card you have already played this round.', fx: [['guard', [5, 'played', 3]]], up: { text: 'Gain {g7} Guard, and [4] more for each card you have already played this round.', fx: [['guard', [7, 'played', 4]]] },
    flavour: '“Not one step farther would they stir.”', how: 'The end of an Ordeal.' },
  // Until the dog jumps down
  tr_littlehound: { id: 'tr_littlehound', name: 'The Little Hound', type: 'trick', cost: 0, tier: 2, school: 'bound', pool: 'bound', bound: true, art: 'nick',
    text: 'Draw [1] card. Gain {g4} Guard.', fx: [['draw', 1], ['guard', 4]], up: { text: 'Draw [1] card. Gain {g7} Guard.', fx: [['draw', 1], ['guard', 7]] },
    flavour: 'It has jumped down. Now it wants to be picked up again.', how: 'The end of an Ordeal.' },
  // Your clothes are gone
  tr_otherskin: { id: 'tr_otherskin', name: 'The Other Skin', type: 'guard', cost: 1, tier: 2, school: 'bound', pool: 'bound', bound: true, art: 'brace',
    text: 'Gain {g7} Guard. If you have played an attack this round, gain {g13} instead.', fx: [['if', 'attacked', [['guard', 13]], [['guard', 7]]]], up: { text: 'Gain {g9} Guard. If you have played an attack this round, gain {g17} instead.', fx: [['if', 'attacked', [['guard', 17]], [['guard', 9]]]] },
    flavour: '“There is the secret place where I hide my raiment, till I would return to my own home.”', how: 'The end of an Ordeal.' },
  tr_teeth: { id: 'tr_teeth', name: 'Teeth', type: 'attack', cost: 1, tier: 2, school: 'bound', pool: 'bound', bound: true, art: 'nick',
    text: 'Deal {a7}, and [1] more for each 2 Health you are missing (up to [14] more).', fx: [['hit', [7, 'missing', 0.5, 14]]], up: { text: 'Deal {a9}, and [1] more for each 2 Health you are missing (up to [18] more).', fx: [['hit', [9, 'missing', 0.5, 18]]] },
    flavour: '“Such beasts as he are known in every land.”', how: 'The end of an Ordeal.' },
  // He will not lie still
  tr_sohighawall: { id: 'tr_sohighawall', name: 'So High a Wall', type: 'guard', cost: 1, tier: 2, school: 'bound', pool: 'bound', bound: true, art: 'brace',
    text: 'Gain {g9} Guard. Your Guard is not removed when the next round begins.', fx: [['guard', 9], ['keep']], up: { text: 'Gain {g13} Guard. Your Guard is not removed when the next round begins.', fx: [['guard', 13], ['keep']] },
    flavour: '“None might come thereover but fowl flying.”', how: 'The end of an Ordeal.' },
  tr_whatheweighed: { id: 'tr_whatheweighed', name: 'What He Weighed', type: 'attack', cost: 2, tier: 2, school: 'bound', pool: 'bound', bound: true, art: 'volley',
    text: 'Deal {a17}. The enemy deals [4] less damage this round.', fx: [['hit', 17], ['cut', 4]], up: { text: 'Deal {a23}. The enemy deals [6] less damage this round.', fx: [['hit', 23], ['cut', 6]] },
    flavour: '“Thorolf was by then so heavy, that they could bring him no further.”', how: 'The end of an Ordeal.' },
  tr_glossy: { id: 'tr_glossy', name: 'Glossy', type: 'companion', cost: 1, tier: 2, school: 'bound', pool: 'bound', bound: true, art: 'hired',
    text: 'Deal {c15}. You lose [2] Health.', fx: [['hit', 15], ['lose', 2]], up: { text: 'Deal {c20}. You lose [2] Health.', fx: [['hit', 20], ['lose', 2]] },
    flavour: '“Glossy shall live on till autumn, and then be slaughtered.” “Over-late will it be then.”', how: 'The end of an Ordeal.' },
  // The white bird
  tr_oneofthree: { id: 'tr_oneofthree', name: 'One of Three', type: 'trick', cost: 1, tier: 2, school: 'bound', pool: 'bound', bound: true, art: 'nick',
    text: 'The enemy is **Weakened** this round. Draw [1] card.', fx: [['weak', 1], ['draw', 1]], up: { text: 'The enemy is **Weakened** this round. Draw [2] cards.', fx: [['weak', 1], ['draw', 2]] },
    flavour: '“He holds him with his glittering eye. The Wedding-Guest stood still.”', how: 'The end of an Ordeal.' },
  tr_albatross: { id: 'tr_albatross', name: 'The Albatross', type: 'curse', cost: null, tier: 2, school: 'bound', pool: 'bound', bound: true, art: 'blight', traits: ['held'],
    text: '**Held**. Cannot be played. **Unplayed**: the enemy gains {h2} **Hex** and {f2} **Fear**.', fx: [], unplayed: [['hex', 2], ['fear', 2]], up: { text: '**Held**. Cannot be played. **Unplayed**: the enemy gains {h3} **Hex** and {f3} **Fear**.', unplayed: [['hex', 3], ['fear', 3]] },
    flavour: '“Instead of the cross, the Albatross about my neck was hung.”', how: 'The end of an Ordeal.' },
};
// What a hired man plays in place of a card that Annik learned from you: a card of the enemies that does the same from the other side. Whatever is not named here he plays as ELSE
const AS_FOE = { lowblow: 'knee', knee: 'knee', elbowknee: 'knee', bootin: 'knee', bloodineyes: 'knee', sand: 'e_dirt', spiteye: 'e_dirt', talking: 'e_dirt', lookover: 'e_dirt', cutandgone: 'e_slip', nothisturn: 'e_dirt',
  somebodyelse: 'somebodyelse', takeshield: 'somebodyelse', coat: 'e_coated', slowpoison: 'e_slowpoison', caltrops: 'e_strew', kidney: 'e_shiv', shank: 'e_shiv', bootknife: 'e_shiv', gouge: 'e_shiv', cutthroat: 'e_cornered', hisback: 'e_shiv' };
const ELSE = 'e_shiv';

const api = { CARDS, AS_FOE, ELSE };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Expansion3o = api;
})(typeof self !== 'undefined' ? self : this);
