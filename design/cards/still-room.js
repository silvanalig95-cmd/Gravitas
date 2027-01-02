// Gravitas — The Alembic (expansion 5b): a school of one pot. What you put into the Kettle waits there, steeps, and takes effect when you pour it.
// Read by design/cards/cards.js, which hands its own c() and school() to cards(). The rule itself is in play/game/fight.js, the block "EXPANSION 5b"; the effects are listed in play/game/EFFECTS.md, "The Alembic".
// DECKS says for every card which of the four decks it is for:
//   long   put in early, protected, poured once or twice in a fight        quick  small brews round after round, and cards that pour and keep something
//   one    everything of one kind, and the cards that pay for it           three  a mixed brew, and what it gives
// What the painting of each card shows stands in art/studio/data/prompts/still-room.json.
(function (root) { 'use strict';
const DECKS = {}, IDS = [];
const FIELDS = ['schools', 'lasts', 'lights', 'stands', 'most', 'needs', 'needsText', 'unplayed', 'stNever'];

// ---- lines ----
// Lines out of old works by people, lightly modernised: { text, original, source }. The key is the id of the card.
const SRC = { L: 'Leechdoms, Wortcunning and Starcraft of Early England, edited and translated by Oswald Cockayne, volume 2', R: 'Curiosities in Proverbs, collected by Dwight Edwards Marvin (Project Gutenberg 39281)', S: 'A Collection of Scotch Proverbs, Pappity Stampoy, 1663 (Project Gutenberg 7018)', H: 'The Proverbs of Scotland, collected by Alexander Hislop (Project Gutenberg 26150)', D: 'The Closet of Sir Kenelm Digby Opened, 1669 (Project Gutenberg 16441)', W: 'Hannah Woolley, The Queen-like Closet, 1670 (Project Gutenberg 14377)', C: 'Chaucer, The Canterbury Tales, The Canon’s Yeoman’s Tale, in the spelling of D. Laing Purves (Project Gutenberg 2383)', K: 'The King James Bible (Project Gutenberg 10), 2 Kings 4:2', K2: 'The King James Bible (Project Gutenberg 10), 2 Kings 4:41' };
const QUOTES = {
  st_yarrow: { text: 'Take yarrow, and chew it much.', original: 'take yarrow, chew it much.', source: SRC.L },
  st_salt: { text: 'Give neither advice nor salt until you are asked for it.', original: 'Give neither advice nor salt until you are asked for it.', source: SRC.R },
  st_grey: { text: 'Burn it to ashes, mix the ashes with water, and hold the water long in the mouth.', original: 'burn to ashes, mingle the ashes with water and strain, hold the water long in the mouth.', source: SRC.L },
  st_scald: { text: 'Do not scald your lips in another man’s pottage.', original: 'Scald not your lips in another man\'s pottage.', source: SRC.R },
  st_lid: { text: 'Let it stand three days, very close covered.', original: 'So let it stand three days very close covered.', source: SRC.D },
  st_cup: { text: 'A full cup is ill to carry.', original: 'A fu\' cup is ill to carry.', source: SRC.H },
  st_stir: { text: 'Much of the perfection is in stirring it long, with bare arms.', original: 'Much of the perfection consisteth in stirring it long with stripped arms', source: SRC.D },
  st_ladle: { text: 'The ladle cools the pot.', original: 'The ladle cools the pot.', source: SRC.R },
  st_more: { text: 'He who has most peas may put most in the pot.', original: 'He who hath most peas may put most in the pot.', source: SRC.R },
  st_hot: { text: 'Put hot stones, well heated, in a trough.', original: 'put hot stones well heated in a trough', source: SRC.L },
  st_skim: { text: 'Then boil it again, and skim it clean.', original: 'Then boil it again, and scum it clean', source: SRC.D },
  st_poppy: { text: 'A cordial to cause sleep. Two spoonfuls of poppy water.', original: 'A Cordial to cause sleep. Two spoonfuls of Poppy water', source: SRC.W },
  st_larger: { text: 'Do not fill the still too full.', original: 'do not fill the Still too full.', source: SRC.W },
  st_fresh: { text: 'A little pot is soon hot.', original: 'A little pot is soon hot.', source: SRC.R },
  st_bank: { text: 'Better a little fire that warms than a big one that burns.', original: 'Better a little fire that warms, nor a meikle that burns.', source: SRC.S },
  st_slow: { text: 'Soft fire makes sweet malt.', original: 'Soft fire makes sweet malt.', source: SRC.S },
  st_fever: { text: 'For a fever: let him drink much betony, and eat three bits of it.', original: 'For fever again; let him drink betony much, and eat three bits of it.', source: SRC.L },
  st_simmer: { text: 'And let it stand a month, or six weeks.', original: 'And let it stand a Month or six Weeks.', source: SRC.D },
  st_runs: { text: 'To throw oil on the fire is not the way to quench it.', original: 'To cast oil in the fire is not the way to quench it.', source: SRC.R },
  st_nostone: { text: '“Take the stone that men call Titanos.” “Which is that?” he said.', original: '“Take the stone that Titanos men name.” “Which is that?” quoth he.', source: SRC.C },
  st_oil: { text: 'I have nothing in the house but a pot of oil.', original: 'Thine handmaid hath not any thing in the house, save a pot of oil.', source: SRC.K },
  st_blood: { text: 'Take the blood that runs out, dry it on a hot stone, and rub it to dust.', original: 'take that same blood which runneth out, dry it on a hot stone and rub it to dust', source: SRC.L },
  st_soup: { text: 'Pour out for the people, that they may eat.', original: 'Pour out for the people, that they may eat.', source: SRC.K2 },
  st_washed: { text: 'Cold cabbage heated again always tastes of the pot.', original: 'Cauld kail het again is aye pat tasted.', source: SRC.H },
};
// our own
const LINES = {
  st_water: 'Whatever it is that ails them, it begins with water.',
  st_stone: 'Wrap it in a cloth. Hold it where it hurts.',
  st_kick: 'Three days’ work. It took one boot.',
  st_eyes: 'He was watching my hands. He should have watched the cup.',
  st_threshold: 'A line of ash at the door. In the morning you can see who came.',
  st_taste: 'Somebody has to be the first to drink it.',
  st_simple: 'One herb, and nothing else. Then you know what helped.',
  st_vinegar: 'They robbed the plague houses for a year, and not one of them coughed.',
  st_bottle: 'It is still warm. That is why I carry it there.',
  st_bad: 'It smelled wrong at noon. By evening nobody could stay in the room.',
  st_pinch: 'One for the wound, one for the fever, one for whoever did it.',
  st_widow: 'She left no money and no children. She left this, on half a leaf.',
  st_never: 'My grandmother lit this fire. I have only kept it.',
  st_strong: 'It ate the spoon. Then it ate the table.',
  st_keeps: 'Salt keeps meat from one winter to the next. It has kept other things longer.',
  st_ulverra: 'It hung over no fire. It was hot when they found it.',
  st_quint: 'What is left when everything else has gone up the chimney.',
  st_wound: 'It keeps the wound clean. He did not thank me.',
  st_poison: 'He had it tasted first. I had thought of that.',
  st_wolfsbane: 'Sheep leave it standing. So do wolves.',
  sm_spoon: 'There is a mark on the back. The family it belonged to is gone.',
};
const lineOf = id => (QUOTES[id] || {}).text || LINES[id] || null;

// ---- the words ----
const POUR = '**Pour**', HERB = '**Herb**', SALT = '**Salt**', ASH = '**Ash**', POT = '**Kettle**', ONCE = 'Once in a fight. ', LAST = 'Lasting. ';
const MORE = (n, a) => `counts for [${n}] more (each ${ASH} for [${a}] more)`;
const SOME = { needs: { stIn: 1 }, needsText: 'The Kettle is empty.' };   // for cards that only do something to a brew

// ================================================================ the cards ================================================================
function cards(api) { const { c, school, KEYWORDS, CARDS, ORIGINS, ENGINE } = api; for (const k of FIELDS) if (!ENGINE.includes(k)) ENGINE.push(k);
  Object.assign(KEYWORDS, {
    pour: { name: 'Pour', home: 'still', re: '\\*\\*Pour\\*\\*|\\bpour', rule: 'Everything in the Kettle takes effect at once, and the Kettle is empty. First its Guard, then its Hex, then its damage, which is one single hit.' },
    kettle: { name: 'Kettle', home: 'still', re: '\\bKettle\\b|\\bbrew\\b', rule: 'It stands beside you and holds 4 ingredients. Once a round you can pour it for 1 Effort. For each round the brew has stood, each Herb and each Salt counts for 1 more, and each Ash for 1 more for every 2 rounds, for 4 rounds at most.' },
    herb: { name: 'Herb', home: 'still', re: '\\*\\*Herb\\*\\*', rule: 'An ingredient. When you pour, it gives 6 Guard.' },
    salt: { name: 'Salt', home: 'still', re: '\\*\\*Salt\\*\\*', rule: 'An ingredient. When you pour, it deals 6 damage.' },
    ash: { name: 'Ash', home: 'still', re: '\\*\\*Ash\\*\\*', rule: 'An ingredient. When you pour, the enemy gains 2 Hex.' },
  });
  school('still', { name: 'The Alembic', attr: 'will', keyword: 'pour', also: ['kettle', 'herb', 'salt', 'ash'], first: 'still',
    line: 'Cards that fill a Kettle with Herb, Salt, and Ash, and cards that pour it.',
    plays: 'A Kettle stands beside you and holds 4 ingredients. A Herb is 6 Guard, a Salt 6 damage, an Ash 2 Hex. Pour, and everything in it takes effect at once. You can pour once a round for 1 Effort with the Kettle itself, and cards with the word Pour do more. Each round the brew stands, it gets stronger, up to 4 rounds. If you lose 8 Health or more in one round, the ingredient you added last spills. What is left in the Kettle after a won fight is in it when the next fight begins.',
    beats: 'Weak against: enemies that take 8 Health or more from you in one round, because then the brew spills. Enemies with much Guard, which stops the Salt once and whole. Short fights, in which nothing has time to steep.',
    with: [['nerve', 'It also waits for the right round, and Nerve finds the card that pours.'], ['curse', 'Hex and Ash do the same work, and both want time.']],
    against: ['heavy', 'The Headsman’s Trade wants all its Effort for one blow, and nothing is left for the pot.'],
    change: 'New. The first school that keeps something on the table from round to round and decides itself when it takes effect. It is also the first that carries something out of one fight into the next.' });

  const lay = (where, id, name, type, tier, decks, cost, text, fx, up, o) => { const f = Object.assign({}, o); IDS.push(id); DECKS[id] = decks; if (f.needs != null && f.lights == null) f.lights = f.needs; if (!f.stands && /\["power"/.test(JSON.stringify(fx))) f.stands = 'fight'; if (!f.f) f.f = lineOf(id); c(where, id, name, type, tier, cost, text, fx, up, f);
    const card = CARDS[id]; if (/\bLasting\./.test(text) && !card.keywords.includes('lasting')) card.keywords.push('lasting'); };
  const s = (...a) => lay('still', ...a), pair = b => (id, name, type, tier, decks, cost, text, fx, up, o) => lay('still', id, name, type, tier, decks, cost, text, fx, up, Object.assign({ schools: ['still', b] }, o));

  // ==== COMMON: 12 ====
  s('st_yarrow', 'A Handful of Yarrow', 'guard', 0, 'long quick one', 1, `Gain {g6} Guard. Add a ${HERB} to the ${POT}.`, [['guard', 6], ['stAdd', 'herb', 1]], [`Gain {g6} Guard. Add [2] ${HERB} to the ${POT}.`, [['guard', 6], ['stAdd', 'herb', 2]]]);
  s('st_salt', 'Throw in the Salt', 'attack', 0, 'long quick one', 1, `Deal {a5}. Add a ${SALT} to the ${POT}.`, [['hit', 5], ['stAdd', 'salt', 1]], [`Deal {a5}. Add [2] ${SALT} to the ${POT}.`, [['hit', 5], ['stAdd', 'salt', 2]]]);
  s('st_grey', 'A Pinch of Grey', 'curse', 0, 'long one three', 1, `The enemy gains {h2} Hex. Add an ${ASH} to the ${POT}.`, [['hex', 2], ['stAdd', 'ash', 1]], [`The enemy gains {h2} Hex. Add [2] ${ASH} to the ${POT}.`, [['hex', 2], ['stAdd', 'ash', 2]]]);
  s('st_water', 'Put the Water On', 'trick', 0, 'long quick one three', 0, `Add an ingredient of your choice to the ${POT}. Draw [1] card.`, [['stChoose', 1], ['draw', 1]], [`Add [2] ingredients of your choice to the ${POT}. Draw [1] card.`, [['stChoose', 2], ['draw', 1]]]);
  s('st_scald', 'Scald', 'attack', 0, 'long one three', 1, `Deal {a7}. If the ${POT} is full, deal {a13} instead.`, [['if', 'stFull', [['hit', 13]], [['hit', 7]]]], [`Deal {a9}. If the ${POT} is full, deal {a17} instead.`, [['if', 'stFull', [['hit', 17]], [['hit', 9]]]]], { cond: true });
  s('st_lid', 'Lid Down', 'guard', 0, 'long one', 1, `Gain {g8} Guard. Nothing spills out of the ${POT} this round.`, [['guard', 8], ['stLid']], [`Gain {g12} Guard. Nothing spills out of the ${POT} this round.`, [['guard', 12], ['stLid']]]);
  s('st_cup', 'One Cupful', 'trick', 0, 'quick three', 0, `${POUR} only [1] ingredient of your choice. The rest stays in the ${POT}.`, [['stPour', { only: 'choose' }]], [`${POUR} only [1] ingredient of your choice. The rest stays in the ${POT}. Draw [1] card.`, [['stPour', { only: 'choose' }], ['draw', 1]]], SOME);
  s('st_stir', 'Stir', 'trick', 0, 'long three', 1, `Add [2] different ingredients of your choice to the ${POT}.`, [['stChoose', 2, { apart: true }]], { cost: 0 });
  s('st_stone', 'A Warm Stone', 'guard', 0, 'long one', 1, `Gain {g5} Guard, and [3] more for each ${HERB} in the ${POT}.`, [['guard', [5, 'stHerbs', 3]]], [`Gain {g6} Guard, and [4] more for each ${HERB} in the ${POT}.`, [['guard', [6, 'stHerbs', 4]]]], { cond: true, lights: { stHerbs: 1 } });
  s('st_ladle', 'The Long Ladle', 'attack', 0, 'quick', 1, `Deal {a7}. If you have poured this round, deal {a12} instead.`, [['if', { stPoured: 1 }, [['hit', 12]], [['hit', 7]]]], [`Deal {a9}. If you have poured this round, deal {a16} instead.`, [['if', { stPoured: 1 }, [['hit', 16]], [['hit', 9]]]]], { cond: true });
  s('st_kick', 'Kick It Over', 'attack', 0, 'quick long', 0, `[1] ingredient spills out of the ${POT}. Deal {a9}.`, [['stSpill', 1], ['hit', 9]], [`[1] ingredient spills out of the ${POT}. Deal {a13}.`, [['stSpill', 1], ['hit', 13]]], SOME);
  s('st_more', 'More of the Same', 'trick', 0, 'one', 1, `Choose an ingredient that is in the ${POT}. Add [2] more of it.`, [['stChoose', 1, { inside: true, each: 2 }]], { cost: 0 }, SOME);

  // ==== UNCOMMON: 14 ====
  s('st_eyes', 'Pour It in His Eyes', 'attack', 1, 'one long quick', 1, `${POUR}. Each ${SALT} deals [3] more damage.`, [['stPour', { salt: 3 }]], [`${POUR}. Each ${SALT} deals [5] more damage.`, [['stPour', { salt: 5 }]]], SOME);
  s('st_threshold', 'Ash on the Threshold', 'curse', 1, 'one three long', 1, `Add [2] ${ASH} to the ${POT}. Gain {g4} Guard.`, [['stAdd', 'ash', 2], ['guard', 4]], [`Add [2] ${ASH} to the ${POT}. Gain {g8} Guard.`, [['stAdd', 'ash', 2], ['guard', 8]]]);
  s('st_taste', 'Taste It First', 'trick', 1, 'long one', 0, `Lose [3] Health. The brew counts as if it had stood [2] rounds more.`, [['pay', 3], ['stSteep', 2]], [`Lose [2] Health. The brew counts as if it had stood [3] rounds more.`, [['pay', 2], ['stSteep', 3]]], SOME);
  s('st_simple', 'A Simple', 'trick', 1, 'one', 1, `${POUR}. If everything in the ${POT} is of one kind, each ingredient ${MORE(3, 1)}.`, [['stPour', { more: [3, 1], if: 'one' }]], [`${POUR}. If everything in the ${POT} is of one kind, each ingredient ${MORE(5, 2)}.`, [['stPour', { more: [5, 2], if: 'one' }]]], Object.assign({ cond: true }, SOME, { lights: 'stOne' }));
  s('st_vinegar', 'Vinegar of the Four Thieves', 'trick', 1, 'three quick', 1, `${POUR}. If all three kinds were in the ${POT}, draw [2] cards and gain [1] Effort.`, [['stPour', { then: [['if', 'pouredThree', [['draw', 2], ['effort', 1]]]] }]], [`${POUR}. If all three kinds were in the ${POT}, draw [3] cards and gain [1] Effort.`, [['stPour', { then: [['if', 'pouredThree', [['draw', 3], ['effort', 1]]]] }]]], Object.assign({ cond: true }, SOME, { lights: 'stThree' }));
  s('st_hot', 'Hot Stones', 'attack', 1, 'long one three', 1, `Deal {a4}, and [3] more for each ingredient in the ${POT}. Nothing is used up.`, [['hit', [4, 'stIn', 3]]], [`Deal {a6}, and [4] more for each ingredient in the ${POT}. Nothing is used up.`, [['hit', [6, 'stIn', 4]]]], { cond: true, lights: { stIn: 1 } });
  s('st_skim', 'Skim the Top', 'trick', 1, 'long quick', 0, `Take [1] ingredient of your choice out of the ${POT}. Draw [1] card for each round the brew has stood (up to [3]).`, [['draw', [0, 'stStood', 1, 3]], ['stTake']], [`Take [1] ingredient of your choice out of the ${POT}. Draw [1] card, and [1] more for each round the brew has stood (up to [3] more).`, [['draw', [1, 'stStood', 1, 3]], ['stTake']]], Object.assign({ cond: true, most: 2 }, SOME));
  s('st_poppy', 'Poppy Heads', 'curse', 1, 'one quick', 1, `${POUR}. For each ${HERB} you poured, each of the enemy’s attacks deals [2] less damage this round.`, [['stPour', { then: [['stEase', [0, 'pouredHerbs', 2]]] }]], [`${POUR}. For each ${HERB} you poured, each of the enemy’s attacks deals [3] less damage this round.`, [['stPour', { then: [['stEase', [0, 'pouredHerbs', 3]]] }]]], SOME);
  s('st_bottle', 'The Bottle Under Your Coat', 'trick', 1, 'long one three', 0, `${ONCE}Everything in the ${POT} goes into your Flask, whatever becomes of this fight. Gain {g6} Guard.`, [['stBottle'], ['guard', 6]], [`${ONCE}Everything in the ${POT} goes into your Flask, whatever becomes of this fight. Gain {g12} Guard.`, [['stBottle'], ['guard', 12]]], SOME);
  s('st_larger', 'A Larger Pot', 'trick', 1, 'long one', 1, `${LAST}The ${POT} holds [2] more ingredients (up to [6]).`, [], [`${LAST}The ${POT} holds [2] more ingredients (up to [6]). When you play this card, add [2] ingredients of your choice.`, [['stChoose', 2]]], { lasts: { stHolds: 2 } });
  s('st_bad', 'A Bad Batch', 'curse', 1, 'one', 1, `${POUR}. Each ${ASH} gives [2] more Hex. A Wound is added to your discard pile for this fight.`, [['stPour', { ash: 2 }], ['burden', 'wound']], [`${POUR}. Each ${ASH} gives [3] more Hex. A Wound is added to your discard pile for this fight.`, [['stPour', { ash: 3 }], ['burden', 'wound']]], SOME);
  s('st_fresh', 'Drink It Hot', 'trick', 1, 'quick', 1, `${POUR}. If the brew has not stood a round yet, each ingredient ${MORE(3, 1)}.`, [['stPour', { more: [3, 1], if: 'fresh' }]], [`${POUR}. If the brew has not stood a round yet, each ingredient ${MORE(5, 2)}.`, [['stPour', { more: [5, 2], if: 'fresh' }]]], Object.assign({ cond: true }, SOME, { lights: 'stFresh' }));
  s('st_bank', 'Bank the Fire', 'guard', 1, 'long one', 1, `Gain {g8} Guard. If you do not pour this round, the brew steeps once more when the round ends.`, [['guard', 8], ['stBank', 1]], [`Gain {g12} Guard. If you do not pour this round, the brew steeps once more when the round ends.`, [['guard', 12], ['stBank', 1]]]);
  s('st_pinch', 'One Pinch of Each', 'trick', 1, 'three', 1, `Add a ${HERB}, a ${SALT}, and an ${ASH} to the ${POT}, but only those that are not in it yet.`, [['stMissing']], { cost: 0 });

  // ==== RARE: 8 ====
  s('st_slow', 'Slow Fire', 'trick', 2, 'long one', 1, `${LAST}The brew steeps twice at the end of each round.`, [], { cost: 0 }, { lasts: { stSlow: 1 } });
  s('st_widow', 'The Widow’s Receipt', 'trick', 2, 'long one', 2, `${ONCE}${POUR}. At the start of next round, the same brew takes effect once more.`, [['stPour', { again: true }]], { cost: 1 }, SOME);
  s('st_never', 'Never Let It Go Out', 'trick', 2, 'quick three', 1, `${LAST}Each time you pour, [1] ingredient of your choice is not used up and stays in the ${POT}.`, [], { cost: 0 }, { lasts: { stStay: 1 } });
  s('st_strong', 'Strong Water', 'attack', 2, 'one long', 1, `${POUR}. This ignores Guard. For each ${SALT} you poured, the enemy loses [1] Armour for the rest of the fight.`, [['stPour', { through: true, then: [['stRend', [0, 'pouredSalts', 1]]] }]], [`${POUR}. This ignores Guard, and each ${SALT} deals [3] more damage. For each ${SALT} you poured, the enemy loses [1] Armour for the rest of the fight.`, [['stPour', { through: true, salt: 3, then: [['stRend', [0, 'pouredSalts', 1]]] }]]], SOME);
  s('st_fever', 'Break the Fever', 'guard', 2, 'one long', 1, `${POUR}. Each ${HERB} gives [3] more Guard. For each ${HERB} you poured, [1] Wound or Dread in your hand or your discard pile is set aside until the fight ends.`, [['stPour', { herb: 3, then: [['stMend', [0, 'pouredHerbs', 1]]] }]], [`${POUR}. Each ${HERB} gives [5] more Guard. For each ${HERB} you poured, [1] Wound or Dread in your hand or your discard pile is set aside until the fight ends.`, [['stPour', { herb: 5, then: [['stMend', [0, 'pouredHerbs', 1]]] }]]], SOME);
  s('st_simmer', 'The Long Simmer', 'trick', 2, 'long one three', 1, `Held. ${POUR}. Unplayed: the brew steeps once more.`, [['stPour']], { cost: 0 }, Object.assign({ unplayed: [['stSteep', 1]] }, SOME));
  s('st_keeps', 'What the Salt Keeps', 'guard', 2, 'long one three', 2, `Gain {g16} Guard. If a ${SALT} is in the ${POT}, your Guard is not removed when the next round begins.`, [['guard', 16], ['if', { stSalts: 1 }, [['keep']]]], [`Gain {g21} Guard. If a ${SALT} is in the ${POT}, your Guard is not removed when the next round begins.`, [['guard', 21], ['if', { stSalts: 1 }, [['keep']]]]], { cond: true });
  s('st_runs', 'It Runs into the Fire', 'trick', 2, 'quick one', 1, `${LAST}Each ingredient that spills, or that is added when the ${POT} is full, takes effect at once and ${MORE(3, 1)}.`, [], { cost: 0 }, { lasts: { stRuns: 3 } });

  // ==== LEGENDARY: 3 ====
  s('st_ulverra', 'The Black Pot of Ulverra', 'trick', 3, 'three long', 2, `${LAST}At the start of each round, add a random ingredient to the ${POT}. If the ${POT} is full when the round ends, it pours by itself, and each ingredient ${MORE(3, 1)}.`, [], { cost: 1 }, { lasts: { each: [['stAdd', 'random', 1]], stFull: [3, 1] } });
  s('st_quint', 'Quintessence', 'curse', 3, 'long', 1, `${ONCE}Empty the ${POT}. The enemy loses [7] Health for each round the brew has stood (up to [49]).`, [['lose', [0, 'stStood', 7, 49]], ['stEmpty']], [`${ONCE}Empty the ${POT}. The enemy loses [9] Health for each round the brew has stood (up to [63]).`, [['lose', [0, 'stStood', 9, 63]], ['stEmpty']]], Object.assign({ cond: true, best: true }, SOME, { lights: { stStood: 3 } }));
  s('st_nostone', 'The Stone That Is No Stone', 'trick', 3, 'three one quick', 2, `${ONCE}For the rest of the fight, each ingredient counts as all three kinds.`, [['power', 'stStone']], { cost: 1 }, { best: true });

  // ==== TWO SCHOOLS: 6 ====
  pair('faith')('st_oil', 'Holy Oil', 'guard', 1, 'one quick', 1, `Litany. ${POUR}. Each ${HERB} you poured also counts as a Litany card.`, [['stPour', { then: [['stLitany', [0, 'pouredHerbs', 1]]] }]], [`Litany. ${POUR}. Each ${HERB} gives [3] more Guard. Each ${HERB} you poured also counts as a Litany card.`, [['stPour', { herb: 3, then: [['stLitany', [0, 'pouredHerbs', 1]]] }]]], SOME);
  pair('blood')('st_blood', 'Blood in the Pot', 'trick', 1, 'quick one', 0, `Blood [4]. Add [4] ingredients of your choice to the ${POT}.`, [['pay', 4], ['stFill', 4]], [`Blood [2]. Add [4] ingredients of your choice to the ${POT}.`, [['pay', 2], ['stFill', 4]]], { needs: { stRoom: 1 }, needsText: 'The Kettle is full.' });
  pair('bleed')('st_wound', 'Salt in the Wound', 'attack', 1, 'one long', 1, `Deal {a6}. The enemy gains [2] Bleed for each ${SALT} in the ${POT}.`, [['hit', 6], ['bleed', [0, 'stSalts', 2]]], [`Deal {a8}. The enemy gains [3] Bleed for each ${SALT} in the ${POT}.`, [['hit', 8], ['bleed', [0, 'stSalts', 3]]]], { cond: true, lights: { stSalts: 1 } });
  pair('foul')('st_poison', 'Something in His Cup', 'trick', 2, 'one long', 1, `Foul. ${POUR}. Open: at the start of next round, the same brew takes effect once more.`, [['stPour', { again: 'foeIdle' }]], { cost: 0 }, Object.assign({ cond: true }, SOME));
  pair('company')('st_soup', 'Soup for the Company', 'companion', 1, 'quick three', 1, `Add an ingredient of your choice to the ${POT}. Each Companion card you play later this round adds another. Heal [1] Health for each follower with you.`, [['stChoose', 1], ['stSoup'], ['stFeed', 1]], { cost: 0 });
  pair('wolf')('st_wolfsbane', 'Wolfsbane', 'curse', 2, 'one three', 1, `Add [2] ${ASH} to the ${POT}. If you are a wolf, ${POUR} instead and **Change**, and the **Claim** takes nothing from you.`, [['if', 'wolf', [['stPour'], ['change', 'free']], [['stAdd', 'ash', 2]]]], [`Add [3] ${ASH} to the ${POT}. If you are a wolf, ${POUR} instead and **Change**, and the **Claim** takes nothing from you.`, [['if', 'wolf', [['stPour'], ['change', 'free']], [['stAdd', 'ash', 3]]]]], { lights: 'wolf' });

  // ==== MYTHIC: 1 ====
  lay('mythic', 'st_washed', 'The Kettle That Was Never Washed', 'trick', 4, 'long', 0, `${LAST}This card begins every fight in play. What is in the ${POT} stays there from fight to fight and never spills, and the ${POT} holds [6]. You can ${POUR} only [2] times in a fight.`, [], [`${LAST}This card begins every fight in play. What is in the ${POT} stays there from fight to fight and never spills, and the ${POT} holds [6]. You can ${POUR} only [3] times in a fight.`, null, { stNever: 3 }], { lasts: { opens: true, stHolds: 2 }, stNever: 2 });   // stNever: how often you can pour in a fight

  // ==== The Alchemist, and the card of her own ====
  lay('bound', 'sm_spoon', 'The Silver Spoon', 'trick', 0, 'long quick one three', 1, `Add an ingredient of your choice to the ${POT}. The brew steeps once more. Draw [1] card.`, [['stChoose', 1], ['stSteep', 1], ['draw', 1]], { cost: 0 }, { bound: { gear: 'The Silver Spoon' } });
  ORIGINS.stillmaid = { name: 'The Alchemist', fig: 'witch', stand: 'figure/keeper-apothecary', line: 'She brews for others what does not help her.', from: 'Ashstow, in the burnt middle of Aldricmark', body: 22, coin: 7,
    attr: { might: 1, finesse: 2, wits: 3, will: 3, presence: 1 }, schools: ['still', 'nerve'], own: 'sm_spoon', gear: 'The Silver Spoon',
    deck: ['strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'st_yarrow', 'st_salt', 'st_cup', 'sm_spoon'],
    bad: 'Weak against: enemies that take 8 Health or more from you in a round, because then the brew spills. Enemies with much Guard. Fights that are over before anything has steeped.' };
}

const api = { cards, DECKS, IDS, LINES, QUOTES, FIELDS };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.StillRoom = api;
})(typeof self !== 'undefined' ? self : this);
