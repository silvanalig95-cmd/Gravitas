// Gravitas: the cards of the Ordeals (expansion 3, part o). An end of a story may change a character for good; where it does so with a card, the card stands here. The traits that bring them are
// in play/game/data/x3o.js. One marked line in play/game/data/build.js takes them over.
(function (root) { 'use strict';
const CARDS = {
  tr_owednothing: { id: 'tr_owednothing', name: 'Owed Nothing', type: 'attack', cost: 1, tier: 1, school: 'bound', pool: 'bound', bound: true, art: 'nick',
    text: 'Deal {a9}. If you have less than 10 coin, deal {a17} instead.', fx: [['if', 'poor', [['hit', 17]], [['hit', 9]]]],
    up: { text: 'Deal {a12}. If you have less than 10 coin, deal {a21} instead.', fx: [['if', 'poor', [['hit', 21]], [['hit', 12]]]] },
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
    flavour: '“Was that a man who jumped from the roof?”', how: 'The end of an Ordeal.' },
  tr_smokeineyes: { id: 'tr_smokeineyes', name: 'Smoke in the Eyes', type: 'guard', cost: 1, tier: 2, school: 'bound', pool: 'bound', bound: true, art: 'brace',
    text: 'Gain {g8} Guard. The enemy deals [4] less damage this round.', fx: [['guard', 8], ['cut', 4]], up: { text: 'Gain {g11} Guard. The enemy deals [6] less damage this round.', fx: [['guard', 11], ['cut', 6]] },
    flavour: '“It is true that the smoke makes the eyes smart.”', how: 'The end of an Ordeal.' },
  // The poisoned lord
  tr_smallsip: { id: 'tr_smallsip', name: 'A Small Sip', type: 'trick', cost: 0, tier: 2, school: 'bound', pool: 'bound', bound: true, art: 'nick',
    text: '**Once in a fight**. You lose [1] Health. Draw [2] cards.', kw: ['once'], fx: [['lose', 1], ['draw', 2]], up: { text: '**Once in a fight**. You lose [1] Health. Draw [3] cards.', fx: [['lose', 1], ['draw', 3]] },
    flavour: 'If you can still count to a hundred, he may eat.', how: 'The end of an Ordeal.' },
  tr_whatheleft: { id: 'tr_whatheleft', name: 'What He Left You', type: 'attack', cost: 1, tier: 2, school: 'bound', pool: 'bound', bound: true, art: 'cleave',
    text: 'Deal {a8}, and [1] more for each 2 Health you are missing (up to [12] more).', fx: [['hit', [8, 'missing', 0.5, 12]]], up: { text: 'Deal {a11}, and [1] more for each 2 Health you are missing (up to [16] more).', fx: [['hit', [11, 'missing', 0.5, 16]]] },
    flavour: 'To his brother the houses, to his sister the silver.', how: 'The end of an Ordeal.' },
};
// What a hired man plays in place of a card that Annik learned from you: a card of the enemies that does the same from the other side. Whatever is not named here he plays as ELSE
const AS_FOE = { lowblow: 'knee', knee: 'knee', elbowknee: 'knee', bootin: 'knee', bloodineyes: 'knee', sand: 'e_dirt', spiteye: 'e_dirt', talking: 'e_dirt', lookover: 'e_dirt', cutandgone: 'e_slip', nothisturn: 'e_dirt',
  somebodyelse: 'somebodyelse', takeshield: 'somebodyelse', coat: 'e_coated', slowpoison: 'e_slowpoison', caltrops: 'e_strew', kidney: 'e_shiv', shank: 'e_shiv', bootknife: 'e_shiv', gouge: 'e_shiv', cutthroat: 'e_cornered', hisback: 'e_shiv' };
const ELSE = 'e_shiv';

const api = { CARDS, AS_FOE, ELSE };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Expansion3o = api;
})(typeof self !== 'undefined' ? self : this);
