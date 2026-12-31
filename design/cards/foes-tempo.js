// Gravitas — the small cards of the enemies that cost you a little of your next round, and the cards of the fourth expansion that enemies play.
// Dirt in Your Face stood with 62 of the 153 enemies. It belongs to brawlers, thieves and drunks, and they keep it. Everybody else has a card of its own kind here:
// each is as small as Dirt in Your Face, each takes something else from your next round, and none stands with more than 9 enemies.
//   Churned Ground         beasts                        your first attack is weaker
//   Low Sun                duellists and knights         one card of the enemy is hidden from you
//   Drive You Back         soldiers                      your first card costs more
//   Grave Air              the dead                      you are Weakened
//   Dust and Leaves        tree, straw and ash           one card in your hand is covered
//   Stand Where You Are    who commands or judges        your first attack also costs Nerve
//   Sick by Morning        the sick, and who made them so    you lose a little Health at its end
// The catalogues take their part of this file with one marked line each:
//   design/cards/foes.js          require('./foes-tempo.js').foes(...)      the seven cards
//   design/cards/foe-scripts.js   require('./foes-tempo.js').scripts(...)   what cards of your schools say when an enemy holds them
//   HOLDERS   whom each card is for, and why        PIC   for each card one line on what its picture shows
// The lines from old books are proven in design/writing/lines/foes-tempo.json, the prompts of the pictures stand in art/studio/data/prompts/foes-tempo.json. The test: play/game/foes-tempo.test.js
(function (root) { 'use strict';
const FOE = {}, HOLDERS = {}, PIC = {};
const y = (id, name, type, text, fx, o) => { FOE[id] = { id, name, type, kind: 'enemy', school: 'enemy', enemy: true, cost: null, tier: null, text, fx, up: null, flavour: o.f }; HOLDERS[id] = o.who; PIC[id] = o.pic; };

y('y_churned', 'Churned Ground', 'trick', 'The enemy gains {g5} Guard. Next round, your first attack deals [4] less damage.', [['guard', 5], ['onceNextMe', -4]],
  { f: 'With confusion and blood, treading and trampling.', who: 'Beasts with hooves and tusks. Play a small attack first next round, and the great one after it.', pic: 'A wet field ploughed up by hooves, a man slipping in it as he swings.' });
y('y_lowsun', 'Low Sun', 'trick', 'The enemy gains {g5} Guard. Next round, [1] more card of the enemy is hidden from you.', [['guard', 5], ['veilNext', 1]],
  { f: 'The low sun flamed blood-red.', who: 'Duellists and knights, who know where to stand. What they always play after it is written in their plan, and you learn it.', pic: 'A swordsman black against the evening sun, his arm and his blade not to be made out.' });
y('y_driveback', 'Drive You Back', 'attack', 'Deals {a4}. Next round, the first card you play costs [1] Effort more.', [['hit', 4], ['taxNext', 1]],
  { f: 'Twice or thrice they beat back their assailants.', who: 'Soldiers. A card that costs nothing pays for it with 1 Effort, and so does any other: it is the plain loss of 1 Effort, unless you play nothing.', pic: 'Two shield men walking forward, a man before them giving ground with his heels in the mud.' });
y('y_graveair', 'Grave Air', 'trick', 'The enemy gains {g4} Guard. You are **Weakened** next round.', [['guard', 4], ['weak', 2]],
  { f: 'A corpse shall not be buried before it is cold.', who: 'The dead. Many small attacks lose the most by it, one great one the least.', pic: 'Grey air rolling out of an open grave, a man with his sleeve before his mouth.' });
y('y_leaves', 'Dust and Leaves', 'trick', 'The enemy gains {g5} Guard. Next round, [1] card in your hand is covered until the round ends. You can play a covered card, but you see only what it costs.', [['guard', 5], ['shroud', 1]],
  { f: 'The wind raises the dust.', who: 'What is made of wood, straw and ash. Look at the other four cards: the fifth is what is missing.', pic: 'A gust throwing dead leaves and dust over a man who holds his arm before his eyes.' });
y('y_stand', 'Stand Where You Are', 'trick', 'The enemy gains {g5} Guard. Next round, the first attack card you play also costs [1] **Nerve**.', [['guard', 5], ['toll', 1]],
  { f: 'Hold. Stand where you are.', who: 'Those who command or judge. Attack this round, and block in the next.', pic: 'A man in a long dark robe with one hand raised flat, and an armed man before him who has stopped in his step.' });
y('y_sick', 'Sick by Morning', 'curse', 'The enemy gains {g4} Guard. At the end of next round, you lose [3] Health. Guard does not block this loss.', [['guard', 4], ['doom', 1, 3]],
  { f: 'He died this morning, having been but two days sick.', who: 'The sick, and those who make others sick.', pic: 'A man sitting on the edge of a straw bed at first light, a blanket round him, grey in the face.' });

// ------------------------------------------------------------------------------------------------------------------- cards of the fourth expansion that enemies play: what they say then
// Everything a card counts is counted on your side, whoever plays it: the attacks you have made this round, the Bleed and the Hex on you, the Health your own cards have cost you.
const VOICES = {
  j4_woundopen: 'Deals {a5}. You gain [3] **Bleed**. If the enemy is **Open** this round, you also lose [1] Health for each **Bleed** on you (up to [16]).',
  j4_again: 'Deals {a2}. You gain [1] **Bleed** for each attack you have made this round (up to [4]).',
  j4_step: 'Deals {a3} [2] times, and [1] more time for each [3] **Bleed** on you (up to [4] more times).',
  j4_names: 'The enemy loses [2] Health. You gain {h4} **Hex**, and [1] more for each [3] Health your own cards have cost you in this fight (up to [5] more).',
  j4_ends: 'The enemy loses [3] Health. You lose [1] Health for each **Hex** on you (up to [20]), and Guard does not block this loss. If you have no **Hex**, you gain {h4} **Hex** instead.',
  j4_litnames: 'You gain {h2} **Hex**, and [1] more for each [2] Litany cards you have played in this fight (up to [5] more).',
  j4_another: 'Deals {a4} [2] times, and [1] more time for each Companion card you have played this round (up to [3] more times).',
  j4_rested: 'Deals {a8}. If you played no attack card last round, the enemy deals {a14} instead.',
  j4_tire: 'The enemy gains {g9} Guard. If you lose no Health this round, the enemy is **Open** next round.',
  j4_shoulder: 'You lose up to [10] Guard. Then the enemy deals {a17}.',
  j4_never: 'Deals {a26}.',
  j4_wait: 'Deals {a30}.',
  j4_arrow: 'Deals {a9}. If your draw pile is empty, the enemy deals {a23} instead.',
  j4_answer: 'Deals {a5} once for each card the enemy shows this round (up to [4] times).',
  j4_doors: 'The enemy gains {g17} Guard.',
  j4_ownhands: 'Deals {a8}. If a **Rite** of yours stands, it is broken, and the enemy deals {a8} [2] more times.',
  j4_meal: 'You are **Crowded** (next round you draw [1] card fewer).',
};
// What is left out of the 60, and why. Most of them do something that only you can do: they make the enemy Open, draw or look for cards, feed a Rite, a Litany, a Pledge or a Lasting card, or ask you to choose.
//   Whatever a card does "next round" (later) happens on your side, whoever plays it: with Three Nights Behind the Wall an enemy would give you the Guard. Let Him Tire on It is the one card of this kind that is good that way round.
//   Guard inside a condition reaches an enemy only when the round is over (Back to the Boards), and Guard that counts your cards is laid down before you have played any, so Shut Every Door gives an enemy its 17 and no more.
//   The Knife at the Gate asks whether the enemy is Open before it knows whether the card is an attack, and the rules cannot ask that of an enemy's own card.
//   Pull the Roof Down and Skorvald Had Paid Already would kill in a single round.
function scripts(api) { Object.assign(api.cards, VOICES); }

const api = { foes: a => { for (const id in FOE) { if (a.cards[id]) throw new Error('card id used twice: ' + id); a.cards[id] = Object.assign({}, FOE[id]); } }, scripts, FOE, HOLDERS, PIC, VOICES };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.FoesTempo = api;
})(typeof self !== 'undefined' ? self : this);
