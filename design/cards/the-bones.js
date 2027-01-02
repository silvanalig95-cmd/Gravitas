// Gravitas — The Bones: a school of cards for which you throw first and decide then, and The Tallyman, who plays for his dead father's debt.
// Knucklebones were really thrown this way in Rome: a bone has four sides, worth 1, 3, 4, and 6, opposite sides add up to seven, four different sides were the best throw, Venus, and the ones were the dogs.
// It is one file so that it can be read whole. The catalogues take their part with one marked line each:
//   design/cards/cards.js            require('./the-bones.js').cards(...)      the cards of the school, those it shares with five others, the mythic, and The Tallyman
//   design/cards/voices.js           require('./the-bones-voices.js').FIVE      the plain lines of The Tallyman
//   design/cards/voices-heroes.js    require('./the-bones-voices.js').MORE      what else he says
// The rules are in play/game/fight.js under "EXPANSION 5c", the effects in play/game/EFFECTS.md under "The Bones".
//
// DECKS says for every card which of the four decks it is for:
//   high    High and spent   large numbers, and bones used up one by one
//   set     The set          two alike, three alike, Venus: turning, keeping, and throwing again until the picture is right
//   low     The low throw    ones and threes, Dogs, small bones that pay
//   stake   The stake        cards on which you can win or lose
// What the painting shows stands in art/studio/data/prompts/the-bones.json. `art` names a stand-in out of the pictures there are.
// WAITS holds the cards that need a rule which is not in the game yet: they are built and checked, and stand in no list (see One for the Pot at the end of cards()).
(function (root) { 'use strict';
const DECKS = {}, IDS = [], WAITS = {};
const FIELDS = ['schools', 'lasts', 'lights', 'stands', 'most', 'needs', 'needsText', 'bones', 'venus', 'released', 'ripe', 'ripeAt', 'says', 'throws', 'loads'];

// ---- lines ----
// Our own. 22 of the cards have a second line out of an old book, kept with its original and its source in design/writing/lines/the-bones.json: a run shows one of the two
const LINES = {
  kb_number: 'A five would do. There is no five on a bone.', kb_again: 'Pick them up. Look at nobody.', kb_small: 'A one buys a candle end.',
  kb_low: 'Low bones, laid close together, make a wall.', kb_rattle: 'Some men look at the cup. That is their mistake.', kb_notcount: 'The candle moved. Throw again.',
  kb_corners: 'One, three, four, six. He puts one at each corner.', kb_loser: 'He pays the same evening. So do you.', kb_sixes: 'Only the sixes. The rest stay where they fell.',
  kb_read: 'He looks at the bones, and then at the door.', kb_nothing: 'The table is empty. Only now do you look up.', kb_streak: 'Seven nights. He has the sums in a book.',
  kb_shirt: 'It was a good shirt.', kb_teeth: 'Two of them were sound.', kb_venus: 'Four bones, four faces. He lets go of the cup.',
  kb_table: 'What lay underneath lies on top.', kb_house: 'The rules hang by the door. Nobody reads them before he has lost.', kb_friend: 'He does not play. He only breathes more loudly at the right time.',
  kb_split: 'It broke along the old crack, and both halves lay face up.', kb_field: 'A wall, a well, and eleven acres, for one throw.', kb_loaded: 'It falls the way a cat falls.',
  kb_stone: 'He leaves them there overnight, in the open.',
  kb_behind: 'He has stood behind worse numbers.', kb_turn: 'The other side was there all the time.', kb_pair: 'Two alike. The man across the table stops talking.',
  kb_keep: 'One bone stays under his thumb. Everybody has seen it.', kb_dogluck: 'Two ones. He has lived on less.', kb_three: 'The same, and the same, and the same. Somebody asks to see the bones.',
  kb_fours: 'Four is a plain number, and it stands.', kb_threes: 'He takes threes and nothing else. Nobody has asked him why.', kb_cup: 'Nobody lifts it. Everybody looks at it.',
  kb_never: 'Who says it aloud has to keep it.', kb_knee: 'It was the table that moved.', kb_dogsout: 'A bad throw, for somebody.',
  kb_count: 'He counts them twice. It is not his money.', kb_fifth: 'Four came out of the bag. Five lie on the table.', kb_double: 'One bone, and everything he has on it.',
  kb_bag: 'A bone weighs next to nothing. He feels each one go.', kb_ninety: 'Ninety-eight is worth nothing.', kb_throwown: 'Two of them are from his own hand.',
  kb_seen: 'The same wrist, and the same side up.', kb_steady: 'He breathes out first. Then he lets go.', kb_thrand: 'The best throw there is, and then the worst.',
  kb_father: 'Brown with handling. On one of them the six is worn away.', kb_pot: 'He puts in what the bones tell him to.'
};
const lineOf = id => LINES[id] || null;

// ---- the words ----
const SPEND = '**Spend**', TURN = '**Turn**', VENUS = '**Venus**', DOGS = '**Dogs**', STAKE = '**Stake**', ONCE = 'Once in a fight. ', FIGHT = ONCE + 'For the rest of the fight, ';
const ONE = { needs: 'bone', needsText: 'You have no bone left this round.' }, SIDE = (q, n) => ({ needs: q, needsText: `None of your bones shows ${n}.` });

// ================================================================ the cards ================================================================
function cards(api) { const { c, school, KEYWORDS, ORIGINS, ENGINE } = api; for (const k of FIELDS) if (!ENGINE.includes(k)) ENGINE.push(k);
  Object.assign(KEYWORDS, {
    spendbone: { name: 'Spend', home: 'bones', re: '\\*\\*Spend\\*\\*|\\bSpends?\\b(?= (?:a|as many|every|all) )', rule: 'A bone you spend is used up. It does not lie before you any more this round, and it counts for nothing else. At the start of the next round you throw all of your bones again.' },
    turnbone:  { name: 'Turn', home: 'bones', re: '\\*\\*Turn\\*\\*', rule: 'You lay a bone on its other side: 1 becomes 6, 3 becomes 4, 4 becomes 3, and 6 becomes 1.' },
    venus:     { name: 'Venus', home: 'bones', re: '\\bVenus\\b', rule: 'You have a Venus while your bones show all four sides: 1, 3, 4, and 6. Bones you have spent do not count.' },
    dogs:      { name: 'Dogs', home: 'bones', re: '\\*\\*Dogs\\*\\*', rule: 'You have Dogs while 2 or more of your bones show 1. Bones you have spent do not count.' },
    stake:     { name: 'Stake', home: 'bones', re: '\\*\\*Stakes?\\*\\*', rule: 'A card on which you throw and can win or lose. Each side of a bone falls as often as any other.' },
  });
  school('bones', { name: 'The Bones', attr: 'finesse', keyword: 'spendbone', also: ['turnbone', 'venus', 'dogs', 'stake'], first: 'bones',
    line: 'Four knucklebones lie before you in every round. You throw first, and then decide.',
    plays: 'At the start of each round you throw 4 knucklebones. Each shows 1, 3, 4, or 6. Some cards Spend a bone and count its number. Others look at what lies there: 2 or 3 bones alike, all four sides, or several ones. Without a card you can, once a round, Turn 1 bone, or pay 1 Effort to Spend a bone and gain Guard equal to its number. Play the cards that look at the whole throw first, and Spend the bones after that.',
    beats: 'Weak against: enemies with Armour, because many cards of this school deal several small attacks. Rounds in which you draw cards for high numbers and throw low ones, when you hold no card that turns a bone. Long fights, because the school has little that grows.',
    with: [['nerve', 'Cards that wait in the hand for the right throw.'], ['tempo', 'Who knows the enemy’s next round knows whether to spend a bone or to keep it.']],
    against: ['counter', 'The Wall answers each small attack.'],
    change: 'New. The first school with chance in it that lies open before the round is played.' });

  // o.decks: see above. Everything else is a field of the card. The stand-in picture is o.art
  const n = (where, id, name, type, tier, cost, text, fx, up, o) => { o = Object.assign({}, o); IDS.push(id); DECKS[id] = o.decks; delete o.decks; if (o.needs != null && o.lights == null) o.lights = o.needs; if (!o.f) o.f = lineOf(id); c(where, id, name, type, tier, cost, text, fx, up, o); };
  const b = (id, ...x) => n('bones', id, ...x), pair = (s, id, name, type, tier, cost, text, fx, up, o) => n('bones', id, name, type, tier, cost, text, fx, up, Object.assign({ schools: ['bones', s] }, o));

  // ==== COMMON: 11 ====
  b('kb_number', 'By the Number', 'attack', 0, 1, `${SPEND} a bone. Deal {a5}, and its number more.`, [['kbSpend', null, [['hit', [5, 'bone', 1]]]]], [`${SPEND} a bone. Deal {a8}, and its number more.`, [['kbSpend', null, [['hit', [8, 'bone', 1]]]]]], { ...ONE, decks: 'high', art: 'strike' });
  b('kb_behind', 'Behind the Number', 'guard', 0, 1, `${SPEND} a bone. Gain {g5} Guard, and its number more.`, [['kbSpend', null, [['guard', [5, 'bone', 1]]]]], [`${SPEND} a bone. Gain {g8} Guard, and its number more.`, [['kbSpend', null, [['guard', [8, 'bone', 1]]]]]], { ...ONE, decks: 'high', art: 'guard' });
  b('kb_turn', 'Turn It Over', 'trick', 0, 0, `${TURN} a bone. Draw [1] card.`, [['kbTurn', 1, [['draw', 1]]]], [`${TURN} as many of your bones as you like. Draw [1] card.`, [['kbTurn', 'any', [['draw', 1]]]]], { decks: 'set low high', art: 'feint' });
  b('kb_again', 'Throw Again', 'trick', 0, 0, 'Throw as many of your bones again as you like.', [['kbAgain', 'any']], ['Throw as many of your bones again as you like. Draw [1] card.', [['kbAgain', 'any', [['draw', 1]]]]], { ...ONE, lights: 'never', decks: 'set', art: 'bones' });
  b('kb_pair', 'A Pair', 'attack', 0, 1, 'Deal {a6}. If [2] of your bones show the same, deal {a10} instead.', [['if', 'pair', [['hit', 10]], [['hit', 6]]]], ['Deal {a8}. If [2] of your bones show the same, deal {a12} instead, and draw [1] card.', [['if', 'pair', [['hit', 12], ['draw', 1]], [['hit', 8]]]]], { cond: true, decks: 'set', art: 'twin' });
  b('kb_keep', 'Keep One Back', 'guard', 0, 1, 'Gain {g7} Guard. Choose a bone. It is not thrown again next round.', [['guard', 7], ['kbKeep']], ['Gain {g10} Guard. Choose a bone. It is not thrown again next round.', [['guard', 10], ['kbKeep']]], { decks: 'set high', art: 'hold' });
  b('kb_small', 'Small Stakes', 'trick', 0, 0, `${SPEND} a bone that shows [1]. Gain [1] Effort.`, [['kbSpend', 1, [['effort', 1]]]], [`${SPEND} a bone that shows [1] or [3]. Gain [1] Effort.`, [['kbSpend', 'low', [['effort', 1]]]], { needs: 'lowBone', needsText: 'None of your bones shows 1 or 3.', lights: 'lowBone' }], { ...SIDE('hasOne', 1), decks: 'low high', art: 'quick' });
  b('kb_low', 'A Low Throw', 'guard', 0, 1, 'Gain [4] Guard for each of your bones that shows [1] or [3].', [['guard', [0, 'lows', 4]]], ['Gain [5] Guard for each of your bones that shows [1] or [3].', [['guard', [0, 'lows', 5]]]], { decks: 'low', art: 'brace' });
  b('kb_rattle', 'Rattle the Cup', 'attack', 0, 1, 'Deal {a7}. If one of your bones shows [6], draw [1] card.', [['hit', 7], ['if', 'hasSix', [['draw', 1]]]], ['Deal {a8}. Draw [1] card for each of your bones that shows [6].', [['hit', 8], ['draw', [0, 'sixes', 1]]]], { cond: true, decks: 'high', art: 'lunge' });
  b('kb_notcount', 'That Did Not Count', 'attack', 0, 1, `${STAKE}. Deal {a6}. Throw [1] of your bones again. If it shows more than before, deal {a7} more.`, [['hit', 6], ['kbStake', 'rose', [['hit', 7]], null]], [`${STAKE}. Deal {a8}. Throw [1] of your bones again. If it shows more than before, deal {a9} more.`, [['hit', 8], ['kbStake', 'rose', [['hit', 9]], null]]], { decks: 'stake set', art: 'lowblow' });
  b('kb_corners', 'All Four Corners', 'guard', 0, 1, 'Gain [3] Guard for each different side your bones show.', [['guard', [0, 'boneKinds', 3]]], [`${TURN} as many of your bones as you like. Then gain [3] Guard for each different side your bones show.`, [['kbTurn', 'any', [['guard', [0, 'boneKinds', 3]]]]]], { decks: 'set', art: 'bulwark' });

  // ==== UNCOMMON: 14 ====
  b('kb_dogluck', 'Luck of the Dogs', 'trick', 1, 0, `Draw [1] card for each of your bones that shows [1]. ${DOGS}: also gain {g6} Guard.`, [['if', 'dogs', [['guard', 6]]], ['draw', [0, 'ones', 1]]], [`${TURN} a bone. Then draw [1] card for each of your bones that shows [1]. ${DOGS}: also gain {g6} Guard.`, [['kbTurn', 1, [['if', 'dogs', [['guard', 6]]], ['draw', [0, 'ones', 1]]]]]], { cond: true, lights: 'hasOne', most: 2, decks: 'low', art: 'grudge' });
  b('kb_loser', 'The Loser Pays', 'attack', 1, 1, `${STAKE}. You and the enemy each throw a bone. If yours is not lower, deal {a23}. If it is lower, lose [2] Health.`, [['kbStake', 'both', [['hit', 23]], [['pay', 2]]]], [`${STAKE}. You and the enemy each throw a bone. If yours is not lower, deal {a29}. If it is lower, lose [2] Health.`, [['kbStake', 'both', [['hit', 29]], [['pay', 2]]]]], { decks: 'stake', art: 'bloodprice' });
  b('kb_three', 'Three Alike', 'attack', 1, 2, 'Deal {a15}. If [3] of your bones show the same, deal {a34} instead.', [['if', 'threeAlike', [['hit', 34]], [['hit', 15]]]], ['Deal {a19}. If [3] of your bones show the same, deal {a40} instead.', [['if', 'threeAlike', [['hit', 40]], [['hit', 19]]]]], { cond: true, decks: 'set', art: 'cleave' });
  b('kb_sixes', 'All on Six', 'attack', 1, 1, `${SPEND} every bone that shows [6]. Deal {a8} once for each.`, [['kbEvery', 6, [['hit', 8]]]], [`${SPEND} every bone that shows [6]. Deal {a10} once for each.`, [['kbEvery', 6, [['hit', 10]]]]], { ...SIDE('hasSix', 6), decks: 'high', art: 'volley' });
  b('kb_fours', 'Fours Hold', 'guard', 1, 1, `${SPEND} a bone that shows [4]. Gain {g12} Guard. Your Guard is not removed when the next round begins.`, [['kbSpend', 4, [['guard', 12], ['keep']]]], [`${SPEND} a bone that shows [3] or [4]. Gain {g13} Guard. Your Guard is not removed when the next round begins.`, [['kbSpend', 'middle', [['guard', 13], ['keep']]]], { needs: 'midBone', needsText: 'None of your bones shows 3 or 4.', lights: 'midBone' }], { ...SIDE('hasFour', 4), decks: 'high', art: 'shield-wall' });
  b('kb_threes', 'Threes for the Ferryman', 'curse', 1, 1, `${SPEND} every bone that shows [3]. The enemy gains [4] Hex for each.`, [['kbEvery', 3, [['hex', [0, 'threesNow', 4]]], null, true]], { cost: 0 }, { ...SIDE('hasThree', 3), decks: 'low', art: 'curse' });
  b('kb_cup', 'Under the Cup', 'trick', 1, 0, 'Held. Throw all of your bones again. Keep the old throw or the new one. Draw [1] card. Unplayed: your bones are not thrown again next round.', [['draw', 1], ['kbCup']], ['Held. Throw all of your bones again. Keep the old throw or the new one. Draw [1] card. Unplayed: your bones are not thrown again next round, and you begin it with {g5} Guard.', null, { unplayed: [['kbStill'], ['guardNext', 5]] }], { ...ONE, lights: 'never', unplayed: [['kbStill']], decks: 'set', art: 'held' });
  b('kb_read', 'Read the Fall', 'trick', 1, 1, 'If your bones add up to [14] or more, you see the cards the enemy will play next round, and draw [2] cards. If not, gain {g11} Guard.', [['if', { boneSum: 14 }, [['look', 1], ['draw', 2]], [['guard', 11]]]], ['If your bones add up to [14] or more, you see the cards the enemy will play next round, and draw [3] cards. If not, gain {g15} Guard.', [['if', { boneSum: 14 }, [['look', 1], ['draw', 3]], [['guard', 15]]]]], { cond: true, decks: 'high low', art: 'eye' });
  b('kb_never', 'Never Say the Number', 'curse', 1, 1, 'The enemy gains {h2} Hex, and as much more as your lowest bone shows.', [['hex', [2, 'boneLow', 1]]], ['The enemy gains {h4} Hex, and as much more as your lowest bone shows.', [['hex', [4, 'boneLow', 1]]]], { ...ONE, lights: 'never', decks: 'high low', art: 'hex' });
  b('kb_nothing', 'Nothing Left on the Table', 'attack', 1, 1, 'Deal {a9}. If you have spent all of your bones this round, deal {a20} instead.', [['if', 'bonesGone', [['hit', 20]], [['hit', 9]]]], ['Deal {a12}. If you have spent all of your bones this round, deal {a26} instead.', [['if', 'bonesGone', [['hit', 26]], [['hit', 12]]]]], { cond: true, decks: 'high', art: 'hew' });
  b('kb_knee', 'A Knee Against the Table', 'trick', 1, 0, `${TURN} every bone that shows [4] or [6]. Draw [1] card.`, [['kbTurn', 'low', [['draw', 1]]]], [`${TURN} every bone that shows [4] or [6]. Draw [1] card. Gain {g5} Guard.`, [['kbTurn', 'low', [['draw', 1]]], ['guard', 5]]], { decks: 'low', art: 'spoil' });
  b('kb_dogsout', 'The Dogs Are Out', 'attack', 1, 1, `Deal {a9}. ${DOGS}: deal it [2] times.`, [['if', 'dogs', [['hit', 9, { times: 2 }]], [['hit', 9]]]], [`Deal {a12}. ${DOGS}: deal it [2] times.`, [['if', 'dogs', [['hit', 12, { times: 2 }]], [['hit', 12]]]]], { cond: true, decks: 'low', art: 'maul' });
  b('kb_streak', 'A Losing Streak', 'attack', 1, 1, `Deal {a10}, and [4] more for each ${STAKE} you have lost in this fight (up to [16] more).`, [['hit', [10, 'stakesLost', 4, 16]]], [`Deal {a13}, and [5] more for each ${STAKE} you have lost in this fight (up to [20] more).`, [['hit', [13, 'stakesLost', 5, 20]]]], { cond: true, lights: 'stakeLost', decks: 'stake', art: 'reckoning' });
  b('kb_shirt', 'The Shirt on His Back', 'guard', 1, 1, `${STAKE}. Throw a bone. On [4] or [6], gain {g20} Guard. On [1] or [3], gain {g8} Guard and draw [1] card.`, [['kbStake', 'one', [['guard', 20]], [['guard', 8], ['draw', 1]]]], [`${STAKE}. Throw a bone. On [4] or [6], gain {g25} Guard. On [1] or [3], gain {g11} Guard and draw [1] card.`, [['kbStake', 'one', [['guard', 25]], [['guard', 11], ['draw', 1]]]]], { decks: 'stake', art: 'bide' });

  // ==== RARE: 9 ====
  b('kb_teeth', 'Paid in Teeth', 'attack', 2, 2, `${SPEND} up to [5] of your bones. Each of them deals {a2}, and its number more.`, [['kbAny', 5, [['hit', [2, 'bone', 1]]]]], [`${SPEND} up to [5] of your bones. Each of them deals {a3}, and its number more.`, [['kbAny', 5, [['hit', [3, 'bone', 1]]]]]], { ...ONE, decks: 'high', art: 'vein' });
  b('kb_count', 'Count Them Up', 'attack', 2, 2, `Deal {a6}, and as much more as your bones add up to (up to [16] more). ${VENUS}: deal it [2] times.`, [['if', 'venus', [['hit', [6, 'boneSum', 1, 16], { times: 2 }]], [['hit', [6, 'boneSum', 1, 16]]]]], [`${TURN} a bone. Then deal {a7}, and as much more as your bones add up to (up to [16] more). ${VENUS}: deal it [2] times.`, [['kbTurn', 1, [['if', 'venus', [['hit', [7, 'boneSum', 1, 16], { times: 2 }]], [['hit', [7, 'boneSum', 1, 16]]]]]]]], { cond: true, lights: 'venus', decks: 'high set', art: 'judgement' });
  b('kb_venus', 'Venus', 'attack', 2, 2, `Deal {a14}. ${VENUS}: deal {a40} instead.`, [['if', 'venus', [['hit', 40]], [['hit', 14]]]], [`Deal {a19}. ${VENUS}: deal {a42} instead.`, [['if', 'venus', [['hit', 42]], [['hit', 19]]]]], { cond: true, decks: 'set', art: 'drain' });
  b('kb_table', 'The Table Turns', 'trick', 2, 0, `${TURN} all of your bones. If you then have a ${VENUS}, gain [2] Effort.`, [['kbTurn', 'all', [['if', 'venus', [['effort', 2]]]]]], [`${TURN} as many of your bones as you like. If you then have a ${VENUS}, gain [2] Effort.`, [['kbTurn', 'any', [['if', 'venus', [['effort', 2]]]]]]], { ...ONE, lights: 'venus', cond: true, decks: 'set high', art: 'wind' });
  b('kb_house', 'House Rules', 'trick', 2, 1, `Lasting. At the start of a round you throw only the bones you have spent. The others stay as they are.`, [], { cost: 0 }, { lasts: { house: true }, most: 1, decks: 'set', art: 'pact' });
  b('kb_fifth', 'A Fifth Bone', 'trick', 2, 1, `${ONCE}Throw [1] bone more now, and in each round for the rest of the fight.`, [['kbMore', 1]], [`${ONCE}Begins every fight in your hand. Throw [1] bone more now, and in each round for the rest of the fight.`, null], { stands: 'fight', most: 1, needs: 'boneRoom', needsText: 'You have 8 bones already.', lights: 'never', decks: 'set high low', art: 'rally' });
  b('kb_double', 'Double or Nothing', 'attack', 2, 1, `${STAKE}. Throw a bone. On [4] or [6], deal {a30}. On [1] or [3], your attacks deal no damage for the rest of this round.`, [['kbStake', 'one', [['hit', 30]], [['kbMute']]]], [`${STAKE}. Throw a bone. On [4] or [6], deal {a37}. On [1] or [3], your attacks deal no damage for the rest of this round.`, [['kbStake', 'one', [['hit', 37]], [['kbMute']]]]], { decks: 'stake', art: 'sunder' });
  b('kb_friend', 'A Friend at the Table', 'trick', 2, 1, `${FIGHT}you throw [2] times for each ${STAKE}, and the better throw counts.`, [['power', 'kbFriend']], { cost: 0 }, { stands: 'fight', decks: 'stake', art: 'held' });
  b('kb_bag', 'The Bag Gets Lighter', 'trick', 2, 1, `Lasting. Each time you ${SPEND} a bone, gain [3] Guard.`, [], [`Lasting. Each time you ${SPEND} a bone, gain [5] Guard.`, null, { lasts: { spent: [['fieldGuard', 5]] } }], { lasts: { spent: [['fieldGuard', 3]] }, decks: 'high', art: 'caltrops' });

  // ==== LEGENDARY: 3 ====
  b('kb_split', 'The Bone That Split', 'trick', 3, 0, `${ONCE}Choose a bone. For the rest of the fight it shows both its sides at once, and counts as [7].`, [['kbSplit']], [`${ONCE}Begins every fight in your hand. Choose a bone. For the rest of the fight it shows both its sides at once, and counts as [7].`, null], { needs: 'kbWhole', needsText: 'You have no bone left that can split.', lights: 'never', stands: 'fight', decks: 'set high low', art: 'torch' });
  b('kb_field', 'Throw for the Field', 'trick', 3, 2, `${ONCE}${STAKE}. Can only be played if the enemy has half its Health or less. You and the enemy each throw [4] bones. If yours add up to more, you win the fight. If not, you lose half your Health.`, [['kbStake', 'field', [['kbWin']], [['kbHalf']]]], [`${ONCE}${STAKE}. Can only be played if the enemy has half its Health or less. You throw [5] bones, and the enemy throws [4]. If yours add up to more, you win the fight. If not, you lose half your Health.`, [['kbStake', 'field5', [['kbWin']], [['kbHalf']]]]], { needs: 'foeHalf', needsText: 'The enemy has more than half its Health.', cond: true, decks: 'stake', art: 'judgement' });
  b('kb_ninety', 'To Ninety-Nine', 'trick', 3, 1, `Lasting. The numbers of all bones you ${SPEND} are added up. At [99], you win the fight.`, [['kbCount', 0]], [`Lasting. The numbers of all bones you ${SPEND} are added up, and the count begins at [25]. At [99], you win the fight.`, [['kbCount', 25]]], { lasts: { ninety: true }, most: 1, decks: 'high', art: 'vow' });

  // ==== OF TWO SCHOOLS: 5, and One for the Pot, which waits ====
  pair('foul', 'kb_loaded', 'Loaded', 'trick', 1, 0, 'Foul. Lay [1] of your bones on the side you like. Open: lay all of them on the sides you like.', [['if', 'foeIdle', [['kbLay', 'all']], [['kbLay', 'one']]]], ['Foul. Lay [1] of your bones on the side you like. Open: lay all of them on the sides you like. Draw [1] card.', [['draw', 1], ['if', 'foeIdle', [['kbLay', 'all']], [['kbLay', 'one']]]]], { ...ONE, lights: 'foeIdle', cond: true, decks: 'set high low', art: 'snare' });
  pair('blood', 'kb_throwown', 'Throw Your Own', 'trick', 1, 0, 'Blood [2]. Throw [2] bones more this round.', [['pay', 2], ['kbMore', 2, true]], ['Blood [2]. Throw [3] bones more this round.', [['pay', 2], ['kbMore', 3, true]]], { needs: 'boneRoom', needsText: 'You have 8 bones already.', lights: 'never', decks: 'high set low', art: 'bleed' });
  pair('tempo', 'kb_seen', 'You Have Seen This Throw', 'guard', 1, 1, `Gain {g10} Guard. Read: ${TURN} as many of your bones as you like.`, [['guard', 10], ['if', 'read', [['kbTurn', 'any']]]], [`Gain {g14} Guard. Read: ${TURN} as many of your bones as you like.`, [['guard', 14], ['if', 'read', [['kbTurn', 'any']]]]], { cond: true, decks: 'set high low', art: 'parry' });
  pair('nerve', 'kb_steady', 'A Steady Hand', 'trick', 2, 1, `${FIGHT}you can spend [1] Nerve to lay a bone on the side you like, as often as you have Nerve.`, [['power', 'kbSteady']], { cost: 0 }, { stands: 'fight', decks: 'set high low', art: 'oath' });
  { const txt = (x, most) => `**Rite**. Each round in which you have a ${VENUS}: this **Rite** counts [2] rounds more. **Released**: deal [${x}] damage for each round it has stood (up to [${most}]). **Ripe** after [3] rounds.`, f = (x, most) => ({ released: [['fieldHit', [0, 'riteStood', x, most]]], ripe: [['fieldHit', [0, 'riteStood', x, most]]], says: { each: null, released: `deal [${x}] damage for each round it has stood (up to [${most}])`, ripe: `deal [${x}] damage for each round it has stood (up to [${most}])`, also: `A ${VENUS} makes it count [2] rounds more` } });
    pair('rite', 'kb_stone', 'Bones on the Stone', 'rite', 2, 1, txt(9, 45), [['rite']], [txt(12, 48), null, f(12, 48)], Object.assign({ needs: '!rite', needsText: 'A Rite of yours already stands.', ripeAt: 3, venus: 2, decks: 'set', art: 'curse' }, f(9, 45))); }

  // ==== MYTHIC ====
  n('mythic', 'kb_thrand', 'Thrand’s Last Throw', 'trick', 4, 0, `${ONCE}Choose what each of your bones shows. Next round, every bone you throw shows [1].`, [['kbOnes'], ['kbLay', 'all']], [`${ONCE}Held. Choose what each of your bones shows. Next round, every bone you throw shows [1].`, null], { ...ONE, lights: 'never', bones: true, from: 'An end to an Ordeal of The Tallyman, which is not written yet', stands: 'next', decks: 'set high', art: 'smoke' });

  // ==== the card that waits ==== One for the Pot needs a Kettle (The Alembic, school still) (effect 'brew', an ingredient's name). To switch it on: take the line out of WAITS, that is, call pair(...) with it as it stands, and give the school 'still' as its second
  WAITS.kb_pot = ['still', 'kb_pot', 'One for the Pot', 'trick', 1, 0, `${SPEND} a bone. Add an ingredient to the **Kettle**: **Herb** for [1] or [3], **Salt** for [4], **Ash** for [6].`, [['kbSpend', null, [['if', { bone: 6 }, [['brew', 'ash']], [['if', { bone: 4 }, [['brew', 'salt']], [['brew', 'herb']]]]]]]], [`${SPEND} a bone. Add an ingredient to the **Kettle**: **Herb** for [1] or [3], **Salt** for [4], **Ash** for [6]. Draw [1] card.`, [['kbSpend', null, [['if', { bone: 6 }, [['brew', 'ash']], [['if', { bone: 4 }, [['brew', 'salt']], [['brew', 'herb']]]]], ['draw', 1]]]]], { ...ONE, decks: 'high low', art: 'poison' }];
  if (api.KETTLE) { const [s, ...x] = WAITS.kb_pot; pair(s, ...x); delete WAITS.kb_pot; }

  // ================================================================ The Tallyman ================================================================
  n('bound', 'kb_father', 'Out of the Bag', 'guard', 0, 1, `Gain {g6} Guard. ${TURN} a bone.`, [['guard', 6], ['kbTurn', 1]], [`Gain {g9} Guard. ${TURN} a bone.`, [['guard', 9], ['kbTurn', 1]]], { bones: true, bound: { gear: 'The Old Man’s Bones' }, decks: 'set high low', art: 'oath' });
  ORIGINS.tallyman = { name: 'The Tallyman', fig: 'sexton', line: 'He has inherited a debt, and the bones that made it.', from: 'the closed gallery at Scarlode', body: 24, coin: 4,
    attr: { might: 2, finesse: 2, wits: 2, will: 3, presence: 1 }, schools: ['bones', 'nerve'], own: 'kb_father', gear: 'The Old Man’s Bones',
    deck: ['strike', 'strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'kb_number', 'waitopening', 'kb_father'],
    bad: 'Weak against: enemies with Armour, because this character deals many small attacks. Long fights, because nothing in this deck grows from round to round. A hand full of cards that want the same bone: each bone can be spent once in a round. With Presence 1, Companion cards and Fear cards get no bonus.' };
}

const api = { cards, DECKS, IDS, LINES, FIELDS, WAITS };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TheBones = api;
})(typeof self !== 'undefined' ? self : this);
