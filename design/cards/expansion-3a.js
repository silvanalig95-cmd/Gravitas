// Gravitas — the third expansion, part 1: The Long Winter (design/EXPANSION-3.md). 35 cards of yours, 8 enemies with their cards, trophies, plans, tempers and voices, and one new word: Frozen.
// It is one file so that it can be read whole. The catalogues take their part of it with one marked line each:
//   design/cards/cards.js         require('./expansion-3a.js').cards(...)     the keyword and the cards
//   design/cards/foes.js          require('./expansion-3a.js').foes(...)      the enemies, their cards and their trophies
//   design/cards/foe-scripts.js   require('./expansion-3a.js').scripts(...)   their plans
//   design/cards/tempers.js       require('./expansion-3a.js').tempers(...)   what an enemy does once it is broken
//   design/cards/voices.js        require('./expansion-3a.js').voices(...)    what they say in a fight
// The gear, the followers and the events of this part are in play/game/data/x3a.js. The rules are in play/game/fight.js and play/game/run.js under "EXPANSION 3A", their words in play/game/EFFECTS.md.
//   PIC   for each card one line on what its picture shows
// Each enemy asks one question, and its rule (`law`: a name and its words, shown beside the enemy) is what asks it:
//   Masterless Dogs   block everything, or let them bite once?     Sled      what do you do with two quiet rounds?
//   Frost on the Arn  do you pay for the frozen card now?          Bear      do you have one big blow?
//   Thaw              break its Guard early, or wait it out?        She-Wolf  when do you let her eat?
//   Tithe-Beast       which card do you play last?                  Night     live to see the morning, or go for the prize?
// New fields: lessPer [counter, per] on a card of yours (it costs 1 Effort less for each `per` of the counter) · spoilBlow n on a Wind-up of an enemy (only one attack that takes n Health stops it) ·
// on an enemy: law, noBleed, starves, freezes, thaws, eats, farOff, hungers, sunrise, veils (what each does: EFFECTS.md, "Expansion 3, part 1").
(function (root) { 'use strict';
const FIELDS = ['lessPer', 'spoil', 'schools', 'lights', 'stands', 'token'], PIC = {}, IDS = ['mdogs', 'arnfrost', 'thawed', 'tithebeast', 'sled', 'chainbear', 'shewolf', 'ninthnight'], CARDS = [];
const WORDS = {
  frozen: { name: 'Frozen', home: 'all', re: '\\bFrozen\\b', rule: 'A Frozen card costs 1 Effort more until you play it. It stays Frozen in every pile until you play it or the fight ends. A card that is Frozen already does not become more expensive.' },
};

// Lines from real works, lightly modernised: { text as the game shows it, original, source }. They are the flavour of the cards with that id, the description of The She-Wolf, and a line of The Frost at Arn
const SRC = { X: 'Xenophon, Anabasis, book IV, tr. H. G. Dakyns (Project Gutenberg 1170)', C: 'The Anglo-Saxon Chronicle, year 1140, tr. J. Ingram (Project Gutenberg 657)', M: 'Edward of Norwich, The Master of Game (Project Gutenberg 43452)', S: 'Grimmelshausen, The Adventurous Simplicissimus, book I (Project Gutenberg 33858)', R: 'Frost, in W. R. S. Ralston, Russian Fairy Tales (Project Gutenberg 22373)' };
const QUOTES = {
  blowonfingers: { text: 'The only remedy was to keep moving, without stopping for an instant.', original: 'for the feet, the only remedy was to keep in motion without stopping for an instant', source: SRC.X },
  snowedin: { text: 'So gently fell the snow that it lay like a blanket.', original: 'so gently fell the snow as they lay there warm and comfortable, and formed a blanket', source: SRC.X },
  bankedfire: { text: 'Where the fire burned, the snow melted down to the bare earth.', original: 'Where the fire was kindled the snow melted, and great trenches formed themselves down to the bare earth', source: SRC.X },
  weightofsnow: { text: 'The snow covered the stacked arms, and the men lying beside them.', original: 'so thick a fall of snow that it completely covered up the stacks of arms and the men themselves lying down', source: SRC.X },
  winterquarters: { text: 'Only those who came late into camp had no wood.', original: 'only those who came late into camp had no wood', source: SRC.X },
  ninedaysrations: { text: 'If they got something to eat, they would get up again.', original: 'if they got something to eat, they would revive', source: SRC.X },
  shortestday: { text: 'At noon the day went dark. They lit candles to eat by.', original: 'the sun and the day darkened about the noon-tide of the day, when men were eating; and they lighted candles to eat by', source: SRC.C },
  hazelhound: { text: 'He would sooner die than anything be lost in his keeping.', original: 'he would sooner die than anything be lost in his keeping', source: SRC.M },
  howlsatthedoor: { text: 'Out there the wolves howl goodnight to each other.', original: 'where the wolves do howl goodnight to each other', source: SRC.S },
  shewolf: { text: 'Men have seen such wolves leave the sheep and eat the shepherd. This one is thin, and not afraid of people.', original: 'For many men have seen them leave the sheep they have taken and eat the shepherd.', source: SRC.M },
  arnfrost: { text: 'Are you warm?', original: 'Art thou warm, maiden?', source: SRC.R },
};
// lines of our own
const LINES = {
  fellit: 'He had been cutting at the same place for an hour.',
  acrosstheice: 'Slower would have been worse.',
  stillwarm: 'Take it now. It will not stay warm.',
  ninthcandle: 'Eight were for the prayer.',
  sititout: 'She has sat out worse.',
  theiceholds: 'The ice did not give, and neither did he.',
  standingatdawn: 'They came all night. In the morning he was still there.',
  smokehole: 'They had barred the door.',
  stepinthesnow: 'One footprint. There was no need for a second.',
  midwinterfire: 'Whole trunks. It has to last until morning.',
  tothebone: 'The edge only had to follow the weight.',
  beatersinthewood: 'Nothing gets back through the line.',
  bothsides: 'He could only turn to one of them.',
  fasterthanfear: 'You were as frightened as he was. You were quicker.',
  intothegap: 'It will close again. Swing.',
  handsbehind: 'He did not think he would need the sword yet.',
  finishearly: 'You had somewhere to be.',
  behindtheshield: 'Let him push. He is only tiring himself.',
  paidbackinfull: 'You kept count of every blow.',
  sametracks: 'The first man breaks the way. The second only walks.',
  thinice: 'It was a good stroke, and a bad place to stand.',
  coalinthehorn: 'Forty miles in a mitten, and still red.',
};

function cards(api) { const { c, KEYWORDS } = api; Object.assign(KEYWORDS, WORDS); for (const k of FIELDS) if (!api.ENGINE.includes(k)) api.ENGINE.push(k);
  const n = (where, id, name, type, tier, cost, text, fx, up, o) => { if (!o || !o.pic) throw new Error(id + ' has no picture'); if (o.needs != null && o.lights == null) o.lights = o.needs; if (!o.f && (QUOTES[id] || LINES[id])) o.f = QUOTES[id] ? QUOTES[id].text : LINES[id]; if (!o.stands && /\["power"/.test(JSON.stringify(fx))) o.stands = 'fight'; PIC[id] = o.pic; CARDS.push(id); c(where, id, name, type, tier, cost, text, fx, up, o); };
  const pair = (a, b) => (id, name, type, tier, cost, text, fx, up, o) => n(a, id, name, type, tier, cost, text, fx, up, Object.assign({ schools: [a, b] }, o));
  const ONCE = 'Once in a fight. ', FIGHT = ONCE + 'For the rest of the fight, ';

  // ==== THE EXPENSIVE CARDS: one for each school. A card for 3 Effort is your whole round, so it is worth one, and most of them get cheaper under a condition ====
  n('heavy', 'fellit', 'Fell It', 'attack', 1, 3, 'Deal {a32}. From round 2 on, this card costs [2] Effort if you played no attack card last round.', [['hit', 32]], ['Deal {a39}. From round 2 on, this card costs [2] Effort if you played no attack card last round.', [['hit', 39]]],
    { cheaper: ['noAttackLast', 2], cond: true, pic: 'A forester’s long axe at the bottom of its swing, buried to the eye in an armoured man’s side as if in a trunk, snow falling from the branches above.' });
  n('quick', 'acrosstheice', 'Out Across the Ice', 'attack', 2, 3, 'Deal {a4} [4] times. This card costs [1] Effort less for each other card you have played this round.', [['hit', 4, { times: 4 }]], ['Deal {a4} [5] times. This card costs [1] Effort less for each other card you have played this round.', [['hit', 4, { times: 5 }]]],
    { lessPer: ['played', 1], cond: true, pic: 'A swordsman running low over black ice towards an enemy, cracks spreading from each footprint behind him.' });
  n('curse', 'weightofsnow', 'The Weight of Snow', 'curse', 2, 3, 'The enemy gains {h8} Hex. Then the enemy deals [1] less damage this round for each Hex on the enemy (up to [16] less).', [['hex', 8], ['cut', [0, 'theirHex', 1, 16]]], ['The enemy gains {h10} Hex. Then the enemy deals [1] less damage this round for each Hex on the enemy (up to [20] less).', [['hex', 10], ['cut', [0, 'theirHex', 1, 20]]]],
    { best: true, pic: 'A mounted knight bowed under a heap of snow that lies on his shoulders and helm alone, the ground around him bare and brown.' });
  n('blood', 'stillwarm', 'While It Is Still Warm', 'attack', 2, 3, 'Deal {a26}. Heal the Health you have lost this round (up to [4]). This card costs [1] Effort less for each [3] Health you have lost this round.', [['hit', 26], ['heal', [0, 'lostNow', 1, 4]]], ['Deal {a32}. Heal the Health you have lost this round (up to [6]). This card costs [1] Effort less for each [3] Health you have lost this round.', [['hit', 32], ['heal', [0, 'lostNow', 1, 6]]]],
    { lessPer: ['lostNow', 3], cond: true, pic: 'Steam rising from two bare red hands held close over a dark wound in the snow light, a knife standing upright beside them.' });
  n('faith', 'ninthcandle', 'The Ninth Candle', 'attack', 2, 2, 'Litany. Deal {a14}. If you have played [8] Litany cards or more in this fight before this one, deal {a40} instead.', [['if', { litany: 8 }, [['hit', 40]], [['hit', 14]]]], ['Litany. Deal {a16}. If you have played [6] Litany cards or more in this fight before this one, deal {a40} instead.', [['if', { litany: 6 }, [['hit', 40]], [['hit', 16]]]]],
    { cond: true, pic: 'Nine candles in a row on a stone altar in a dark chapel, eight burned down to stubs and the ninth tall, its flame leaning towards us like a blade.' });
  n('nerve', 'sititout', 'Sit It Out', 'guard', 1, 3, 'Gain {g22} Guard. The cards in your hand stay in your hand when this round ends. Next round you have [1] more Effort.', [['guard', 22], ['keepHand'], ['effortNext', 1]], ['Gain {g26} Guard. The cards in your hand stay in your hand when this round ends. Next round you have [2] more Effort.', [['guard', 26], ['keepHand'], ['effortNext', 2]]],
    { pic: 'A grey-haired woman in furs sitting on a chest with her back to a door that bends inward under the wind, arms folded, eyes shut.' });
  n('counter', 'theiceholds', 'The Ice Holds', 'guard', 1, 3, 'Gain {g20} Guard. This round, each time your Guard blocks an attack completely, the enemy loses [10] Health.', [['guard', 20], ['turn', 'thorns', 10]], ['Gain {g24} Guard. This round, each time your Guard blocks an attack completely, the enemy loses [14] Health.', [['guard', 24], ['turn', 'thorns', 14]]],
    { pic: 'A war hammer rebounding from a shield rimed white with ice, the man behind it standing on a frozen river without a crack in it.' });
  n('bleed', 'hazelhound', 'The Hound of Hazel Chase', 'ally', 2, 1, 'Ally with {c8} Health. Each round: deal [3] damage. If the enemy has Bleed, deal [6] damage instead.', [['ally', 8]], ['Ally with {c10} Health. Each round: deal [3] damage. If the enemy has Bleed, deal [8] damage instead.', [['ally', 10]], { deed: [['if', 'foeBleeding', [['fieldHit', 8]], [['fieldHit', 3]]]], says: { each: 'deal [3] damage. If the enemy has **Bleed**, deal [8] damage instead' } }],
    { deed: [['if', 'foeBleeding', [['fieldHit', 6]], [['fieldHit', 3]]]], says: { each: 'deal [3] damage. If the enemy has **Bleed**, deal [6] damage instead' }, best: true, pic: 'A tall lean grey hound standing over a line of blood in fresh snow between hazel stems, head low, looking along it.' });
  n('fear', 'howlsatthedoor', 'What Howls at the Door', 'trick', 2, 3, 'The enemy gains {f10} Fear. If the enemy then has [12] Fear or more, the enemy is Stalled this round.', [['fear', 10], ['if', { theirFear: 12 }, [['stall']]]], ['The enemy gains {f13} Fear. If the enemy then has [12] Fear or more, the enemy is Stalled this round.', [['fear', 13], ['if', { theirFear: 12 }, [['stall']]]]],
    { cond: true, pic: 'The inside of a low barred door at night, snow driven through the gaps between the boards, and three people pressed against the far wall.' });
  n('company', 'winterquarters', 'Winter Quarters', 'trick', 2, 2, FIGHT + 'each Companion card you play also gives you {c4} Guard.', [['power', 'quarters', 4]], [null, null, { cost: 1 }],
    { pic: 'A dozen soldiers packed close in a turf hut around an iron stove, spears stacked by the door, snow up to the window.' });
  n('oath', 'standingatdawn', 'Still Standing at Dawn', 'attack', 1, 3, 'Oath. Deal {a25} and gain {g10} Guard. Unmarked: this card costs [2] Effort.', [['hit', 25], ['guard', 10]], ['Oath. Deal {a30} and gain {g13} Guard. Unmarked: this card costs [2] Effort.', [['hit', 30], ['guard', 13]]],
    { cheaper: ['tookNoneLast', 2], cond: true, pic: 'A lone knight upright in knee-deep snow before a gate, sword in both hands, bodies half snowed over in a ring around him, the first pale light behind.' });
  n('foul', 'smokehole', 'Down the Smoke-Hole', 'attack', 2, 3, 'Foul. Deal {a13} [2] times. These attacks ignore Guard. Open: this card costs [1] Effort.', [['hit', 13, { times: 2, through: true }]], ['Foul. Deal {a16} [2] times. These attacks ignore Guard. Open: this card costs [1] Effort.', [['hit', 16, { times: 2, through: true }]]],
    { cheaper: ['foeIdle', 1], cond: true, pic: 'A thin figure dropping feet first out of a smoke-hole in a turf roof with a knife in each hand, a sleeping man by the hearth below.' });
  n('tempo', 'shortestday', 'The Shortest Day', 'trick', 2, 3, 'This round, the enemy plays only the first card the enemy shows. Next round you have [2] more Effort.', [['onlyFirst', 1], ['effortNext', 2]], ['This round, the enemy plays only the first card the enemy shows. Next round you have [2] more Effort and draw [2] more cards.', [['onlyFirst', 1], ['effortNext', 2], ['drawNext', 2]]],
    { pic: 'A low red sun lying on the edge of a white plain, a man with a raised axe caught between two long shadows, dusk already behind him.' });
  n('loft', 'stepinthesnow', 'One Step in the Snow', 'attack', 1, 3, 'Deal {a26}. Stance: gain {g10} Guard. If this is the only card you have played this round, gain {g20} Guard instead.', [['hit', 26]], ['Deal {a31}. Stance: gain {g12} Guard. If this is the only card you have played this round, gain {g24} Guard instead.', [['hit', 31]], { stance: [['if', { played: 2 }, [['guard', 12]], [['guard', 24]]]] }],
    { stance: [['if', { played: 2 }, [['guard', 10]], [['guard', 20]]]], cond: true, pic: 'A fencer in a deep still guard on untouched snow, one single footprint behind him, his enemy folding over at the edge of the picture.' });
  n('rite', 'midwinterfire', 'The Midwinter Fire', 'rite', 2, 2, 'Each round: deal [2] damage, and [2] more for each round this Rite has stood (up to [8] more). Released: deal [10] damage. Ripe after [3] rounds: deal [10] damage instead, and [6] more for each round this Rite has stood (up to [30] more).', [['rite']],
    ['Each round: deal [3] damage, and [2] more for each round this Rite has stood (up to [8] more). Released: deal [14] damage. Ripe after [3] rounds: deal [14] damage instead, and [7] more for each round this Rite has stood (up to [35] more).', null, { each: [['fieldHit', [3, 'riteStood', 2, 8]]], released: [['fieldHit', 14]], ripe: [['fieldHit', [14, 'riteStood', 7, 35]]], says: { each: 'deal [3] damage, and [2] more for each round it has stood', released: 'deal [14] damage', ripe: 'deal [14] damage, and [7] more for each round it has stood' } }],
    { needs: '!rite', needsText: 'A Rite of yours already stands.', each: [['fieldHit', [2, 'riteStood', 2, 8]]], released: [['fieldHit', 10]], ripe: [['fieldHit', [10, 'riteStood', 6, 30]]], ripeAt: 3, says: { each: 'deal [2] damage, and [2] more for each round it has stood', released: 'deal [10] damage', ripe: 'deal [10] damage, and [6] more for each round it has stood' },
      best: true, pic: 'A great fire of whole logs on a bare snow hill between standing stones, sparks going straight up, small dark figures walking round it.' });

  // ==== TWO SCHOOLS: six pairs that had no card ====
  { const p = pair('heavy', 'bleed');
    p('tothebone', 'To the Bone', 'attack', 1, 2, 'Deal {a16}. The enemy gains [1] Bleed for each [3] Health the enemy lost to this attack.', [['hit', 16, { then: [['bleed', [0, 'lastBlow', 1 / 3]]] }]], ['Deal {a20}. The enemy gains [1] Bleed for each [3] Health the enemy lost to this attack.', [['hit', 20, { then: [['bleed', [0, 'lastBlow', 1 / 3]]] }]]],
      { cond: true, pic: 'A broad axe wrenched free of a thigh plate, the steel split open, red drops hanging in cold air.' });
    p('redsnow', 'Follow the Red Snow', 'attack', 2, 2, 'The enemy gains [5] Bleed. Wind-up: at the start of next round, deal {a16}, and [2] more for each Bleed on the enemy (up to [24] more). Spoil [10].', [['bleed', 5], ['windup', [['hit', [16, 'theirBleed', 2, 24]]]]], ['The enemy gains [7] Bleed. Wind-up: at the start of next round, deal {a18}, and [2] more for each Bleed on the enemy (up to [30] more). Spoil [10].', [['bleed', 7], ['windup', [['hit', [18, 'theirBleed', 2, 30]]]]]],
      { spoil: 10, best: true, f: 'It only goes one way.', pic: 'A big hunter with an axe on his shoulder walking along a trail of red drops over white ground towards a dark wood.' }); }
  { const p = pair('company', 'bleed');
    p('beatersinthewood', 'Beaters in the Wood', 'companion', 1, 1, 'Deal {c6}. The enemy gains [2] Bleed, and [2] more for each other Companion card you have played this round (up to [6] more).', [['hit', 6], ['bleed', [2, 'companionsNow', 2, 6]]], ['Deal {c8}. The enemy gains [3] Bleed, and [2] more for each other Companion card you have played this round (up to [6] more).', [['hit', 8], ['bleed', [3, 'companionsNow', 2, 6]]]],
      { cond: true, pic: 'A line of ragged men with pots and staves walking through a winter wood, a wounded boar breaking cover in front of them.' });
    p('bothsides', 'Set On From Both Sides', 'trick', 2, 1, 'The enemy gains [3] Bleed. Then the enemy loses as much Health as the enemy has Bleed, and once more for each Companion card you have played this round (up to [2] more times).', [['bleed', 3], ['bleedEach', 2]], ['The enemy gains [4] Bleed. Then the enemy loses as much Health as the enemy has Bleed, and once more for each Companion card you have played this round (up to [3] more times).', [['bleed', 4], ['bleedEach', 3]]],
      { lights: 'foeBleeding', cond: true, pic: 'Two spearmen closing from left and right on a bleeding swordsman in the snow who can only face one of them.' }); }
  { const p = pair('quick', 'nerve');
    p('blowonfingers', 'Blow on Your Fingers', 'trick', 1, 0, 'Draw [1] card for each [2] other cards you have played this round (up to [3] cards). Unplayed: next round you draw [1] more card.', [['draw', [0, 'played', 0.5, 3]]], ['Draw [1] card, and [1] more for each [2] other cards you have played this round (up to [3] more). Unplayed: next round you draw [1] more card.', [['draw', [1, 'played', 0.5, 3]]]],
      { unplayed: [['drawNext', 1]], most: 2, cond: true, pic: 'Two bare chapped hands cupped before a mouth, breath smoking through the fingers, a bowstring looped over one thumb.' });
    p('fasterthanfear', 'Faster Than the Fear', 'attack', 2, 1, 'Deal {a5} [2] times. If you have spent Nerve this round, deal {a5} [4] times instead.', [['if', 'nerveSpent', [['hit', 5, { times: 4 }]], [['hit', 5, { times: 2 }]]]], ['Deal {a6} [2] times. If you have spent Nerve this round, deal {a6} [4] times instead.', [['if', 'nerveSpent', [['hit', 6, { times: 4 }]], [['hit', 6, { times: 2 }]]]]],
      { cond: true, pic: 'A woman with a short sword already past her enemy’s guard, her own hood still hanging in the air where she stood.' }); }
  { const p = pair('tempo', 'heavy');
    p('timetheswing', 'Time the Swing', 'attack', 1, 2, 'Deal {a18}. Read: deal {a27} instead.', [['if', 'read', [['hit', 27]], [['hit', 18]]]], ['Deal {a22}. Read: deal {a33} instead.', [['if', 'read', [['hit', 33]], [['hit', 22]]]]],
      { cond: true, f: 'Not harder. Later.', pic: 'A great hammer coming down exactly between a parry and the next, the enemy’s shield just starting to move the wrong way.' });
    p('intothegap', 'Swing Into the Gap', 'attack', 2, 2, 'Wind-up: at the start of next round, deal {a25}, and the last card the enemy shows is not played that round. Spoil [10].', [['windup', [['hit', 25], ['drop']]]], ['Wind-up: at the start of next round, deal {a32}, and the last card the enemy shows is not played that round. Spoil [10].', [['windup', [['hit', 32], ['drop']]]]],
      { spoil: 10, pic: 'A two-handed axe sweeping through the space between two raised blades, both of their owners leaning the wrong way.' }); }
  { const p = pair('loft', 'nerve');
    p('handsbehind', 'Hands Behind the Back', 'guard', 1, 1, 'Gain {g8} Guard. Stance: the cards in your hand stay in your hand when this round ends.', [['guard', 8]], ['Gain {g11} Guard. Stance: the cards in your hand stay in your hand when this round ends.', [['guard', 11]]],
      { stance: [['keepHand']], pic: 'A swordsman standing at ease with one hand hidden behind his back, snow settling on his shoulders, his enemy hesitating.' });
    p('finishearly', 'Finish Early', 'attack', 2, 1, 'Deal {a10}. Stance: up to [2] Effort you have not used this round is kept for next round.', [['hit', 10]], ['Deal {a14}. Stance: up to [2] Effort you have not used this round is kept for next round.', [['hit', 14]]],
      { stance: [['bank', 2]], cond: true, pic: 'A fencer turning away and lowering her blade while her enemy is still falling, a half-burned candle on the table beside her.' }); }
  { const p = pair('counter', 'heavy');
    p('behindtheshield', 'The Weight Behind the Shield', 'guard', 1, 2, 'Gain {g12} Guard. Wind-up: at the start of next round, deal {a16}. Spoil [6].', [['guard', 12], ['windup', [['hit', 16]]]], ['Gain {g15} Guard. Wind-up: at the start of next round, deal {a20}. Spoil [6].', [['guard', 15], ['windup', [['hit', 20]]]]],
      { spoil: 6, pic: 'A broad man crouched behind a great shield under a blow, his other hand far back with a hammer, his whole weight about to come forward.' });
    p('paidbackinfull', 'Paid Back in Full', 'attack', 2, 2, 'Deal {a15}, and [1] more for each damage your Guard blocked last round (up to [20] more).', [['hit', [15, 'blockedLast', 1, 20]]], ['Deal {a19}, and [1] more for each damage your Guard blocked last round (up to [26] more).', [['hit', [19, 'blockedLast', 1, 26]]]],
      { cond: true, best: true, pic: 'A battered shield thrown aside, its face full of cuts, and behind it a heavy sword already swinging.' }); }

  // ==== NO SCHOOL: what an expensive card needs around it, and what a cold camp has ====
  n('common', 'bankedfire', 'Banked Fire', 'trick', 1, 0, 'Choose a card in your hand. It is set aside, and it comes back into your hand at the start of next round. In that round it costs [0] Effort.', [['bankFire']], ['Draw [1] card. Choose a card in your hand. It is set aside, and it comes back into your hand at the start of next round. In that round it costs [0] Effort.', [['draw', 1], ['bankFire']]],
    { most: 2, needs: 'otherCostly', needsText: 'There is no other card in your hand that costs Effort.', pic: 'A hand raking grey ash over glowing embers in a stone hearth, a pot and a folded blanket beside it.' });
  n('common', 'furandgrease', 'Fur and Grease', 'guard', 0, 1, 'Gain {g7} Guard. If there is a card in your hand that costs [2] Effort or more, gain {g11} Guard instead.', [['if', 'bigInHand', [['guard', 11]], [['guard', 7]]]], ['Gain {g9} Guard. If there is a card in your hand that costs [2] Effort or more, gain {g14} Guard instead.', [['if', 'bigInHand', [['guard', 14]], [['guard', 9]]]]],
    { cond: true, f: 'You smell like a dead bear. The bear was warm.', pic: 'A traveller wrapped in thick greased furs, only the eyes free, turning a shoulder into a snowstorm and a blade.' });
  n('common', 'lastofthewood', 'The Last of the Wood', 'trick', 0, 1, 'Next round you have [2] more Effort.', [['effortNext', 2]], ['Next round you have [2] more Effort and draw [1] more card.', [['effortNext', 2], ['drawNext', 1]]],
    { f: 'It was a good chair.', pic: 'A man breaking a carved chair over his knee before a small fire in a bare snow-lit room.' });
  n('common', 'sametracks', 'Into the Same Tracks', 'attack', 0, 1, 'Deal {a8}. If you have played a card this round that cost [2] Effort or more, this card costs [0] Effort.', [['hit', 8]], ['Deal {a11}. If you have played a card this round that cost [2] Effort or more, this card costs [0] Effort.', [['hit', 11]]],
    { cheaper: ['heavyPlayed', 0], cond: true, pic: 'A slight figure with a spear stepping quickly in the deep footprints of a much larger man who fights ahead of him.' });
  n('common', 'thinice', 'Thin Ice', 'attack', 1, 1, 'Deal {a15}. Each card you play after this one this round costs you [3] Health.', [['hit', 15], ['thin', 3]], ['Deal {a19}. Each card you play after this one this round costs you [3] Health.', [['hit', 19], ['thin', 3]]],
    { cond: true, pic: 'A fighter lunging on a frozen pond, his enemy struck, and black water welling up round his own front boot.' });
  n('common', 'snowedin', 'Snowed In', 'guard', 1, 3, 'Gain {g25} Guard. Your Guard is not removed when the next round begins.', [['guard', 25], ['keep']], ['Gain {g31} Guard. Your Guard is not removed when the next round begins.', [['guard', 31], ['keep']]],
    { pic: 'A stone hut buried to the eaves in snow with one lit window, a man with a sword standing helpless before the drift where the door was.' });
  n('common', 'ninedaysrations', 'Nine Days’ Rations', 'trick', 2, 1, ONCE + 'Draw [2] cards. For the rest of the fight, you have [1] more Effort each round and draw [1] card fewer each round.', [['draw', 2], ['power', 'rations', 1]], [null, null, { cost: 0 }],
    { best: true, pic: 'Nine small heaps of dried meat and hard bread laid out in a row on a plank, a knife and a watching eye behind them.' });
  n('common', 'coalinthehorn', 'A Coal in the Horn', 'trick', 2, 0, ONCE + 'Choose a card in your hand. It costs [1] Effort less until the fight ends.', [['coal', 1]], [ONCE + 'Choose a card in your hand. It costs [2] Effort less until the fight ends.', [['coal', 2]]],
    { needs: 'otherCostly', needsText: 'There is no other card in your hand that costs Effort.', pic: 'A cow’s horn stopped with moss in a mittened hand, a red glow and a thread of smoke at its rim, dark snowfields behind.' });
}

// ------------------------------------------------------------------------------------------------------------------- the enemies
function foes(api) { const { cards, foes } = api, KNOWN = 'The cards it has shown. After one fight, the whole deck.', RISK = 'None. It is the first card of the fight.';
  // a card of one of these enemies, and the signature card with its trophy (a trophy may have a name of its own)
  const e = (id, name, type, text, fx, o) => { if (cards[id]) throw new Error('card id used twice: ' + id); cards[id] = Object.assign({ id, name, type, kind: 'enemy', school: 'enemy', enemy: true, cost: null, tier: null, text, fx, up: null }, o.more); PIC[id] = o.pic; };
  const pair = (id, of, name, S, T, tname) => { cards['s_' + id] = Object.assign({ id: 's_' + id, name, kind: 'signature', school: 'enemy', enemy: true, of }, S); cards['t_' + id] = Object.assign({ id: 't_' + id, name: tname || name, kind: 'trophy', school: 'trophy', of, tier: 2 }, T); };
  const foe = (id, sig, o) => { foes[id] = Object.assign({ stage: 2, role: 'ordinary', breakAt: 0, natures: [], pace: 2, hand: ['s_' + sig, o.plain], mind: 'cycle', grow: 1, deck: [], adds: [], signature: 's_' + sig, trophy: 't_' + sig, signatures: [['s_' + sig, 't_' + sig]], from: 0,
    knownAfter: KNOWN, offer: { chance: .5, risk: RISK }, origin: 'the third expansion, part 1: The Long Winter', winter: true }, o); };

  // ==== 1. THE MASTERLESS DOGS ====
  pair('unfed', 'mdogs', 'Nobody Fed Them',
    { type: 'attack', text: 'Deals {a5}. If the enemy’s hunger has grown, the enemy deals {a5} [2] times instead.', fx: [['if', 'foeStarved', [['hit', 5, { times: 2 }]], [['hit', 5]]]] },
    { type: 'attack', cost: 1, text: 'Deal {a7}. If the enemy lost no Health last round, deal {a18} instead.', fx: [['if', 'foeWholeLast', [['hit', 18]], [['hit', 7]]]], up: { text: 'Deal {a9}. If the enemy lost no Health last round, deal {a23} instead.', fx: [['if', 'foeWholeLast', [['hit', 23]], [['hit', 9]]]] }, fits: 'A deck that spends one round behind Guard and the next one in front of it.' });
  e('w_ring', 'They Go Round You', 'guard', 'The enemy gains {g6} Guard. Next round you draw [1] card fewer.', [['guard', 6], ['drawNext', -1]], { pic: 'Five thin dogs trotting in a wide circle in the snow round a man who turns to keep them in sight.' });
  e('w_sleeve', 'It Has Your Sleeve', 'attack', 'Deals {a4}. If the enemy has taken no Health from you this round, the enemy deals {a4} once more.', [['hit', 4], ['if', 'foeTookNone', [['hit', 4]]]], { pic: 'A gaunt brindled dog hanging by its teeth from a man’s sleeve, pulling the shield arm down.' });
  e('w_lean', 'All Ribs', 'attack', 'Deals {a3} [2] times.', [['hit', 3, { times: 2 }]], { pic: 'Two starving hounds leaping together, ribs showing, snow flying from their feet.' });
  foe('mdogs', 'unfed', { name: 'The Masterless Dogs', plural: true, band: 5, fig: 'hound-keeper', plain: 'w_lean',
    line: 'Five starving dogs from empty farms. They hunt whoever uses the road.',
    law: { name: 'Starving', text: 'At the end of each round in which the enemies attacked and took less than {need} Health from you, their attacks deal {by} more damage (up to {most} more). When they take {need} Health or more in one round, this ends and begins again from nothing.' }, starves: { need: 4, by: 2, most: 6 },
    habit: 'Each round in which the enemies take less than 4 Health from you, their attacks grow by 2 damage. A round in which they take 4 or more sets this back to nothing.',
    twist: 'Perfect Guard makes them worse. Let them have a few Health in a round that suits you, best before Nobody Fed Them, and block all of it in the others.',
    body: [38, 6], breakAt: 10, yields: 'You throw down your pack and climb a tree. You lose half your coin. Coin the enemy took from you during the fight is not returned.', schools: { draws: ['bleed'], punishes: ['counter'] }, teaches: 'That blocking everything has a price.', scaling: 'Health 38, and 6 more a level. Every bite 1 stronger a level.', spoils: { slain: 'The bounty of five parishes.', broken: 'They run. You get part of the bounty.' },
    end: { slain: 'The dogs are dead.', broke: 'The dogs run off between the trees.' } });

  // ==== 2. THE FROST ON THE ARN ====
  pair('heavierbythehour', 'arnfrost', 'Heavier by the Hour',
    { type: 'attack', text: 'Deals {a6}, and [4] more for each **Frozen** card still in your hand when the round ends (up to [12] more).', fx: [['hit', [6, 'frozenHand', 4, 12]]] },
    { type: 'attack', cost: 1, text: 'Deal {a7}, and [5] more for each other card in your hand that costs [2] Effort or more (up to [15] more).', fx: [['hit', [7, 'bigHand', 5, 15]]], up: { text: 'Deal {a9}, and [6] more for each other card in your hand that costs [2] Effort or more (up to [18] more).', fx: [['hit', [9, 'bigHand', 6, 18]]] }, fits: 'A deck of expensive cards, on the round in which it can pay for none of them.' });
  e('w_rime', 'Rime on Everything', 'guard', 'The enemy gains {g6} Guard. Next round, the [2] leftmost cards in your hand become **Frozen**, and not only [1].', [['guard', 6], ['freezeNext', 1]], { pic: 'White needles of frost growing over a buckle, a strap and a sword hilt that lie on a stone.' });
  e('w_breath', 'Your Breath Falls Down', 'attack', 'Deals {a4} [2] times. If you have a **Frozen** card in your hand when the round ends, the enemy gains {g5} Guard.', [['hit', 4, { times: 2 }], ['if', { frozenHand: 1 }, [['foeGuard', 5]]]], { pic: 'A man’s breath hanging before his face as fine white ice that is already falling, his beard and lashes grey with it.' });
  e('w_whiteout', 'Nothing to See', 'attack', 'Deals {a5}. Next round you draw [1] card fewer.', [['hit', 5], ['drawNext', -1]], { pic: 'A man up to his thighs in blowing snow with one arm out, everything around him gone to white, a single dead reed in front of him.' });
  foe('arnfrost', 'heavierbythehour', { name: 'The Frost on the Arn', natures: ['mindless', 'fearless'], fig: 'lantern-ghost', plain: 'w_breath', stage: 2,
    line: 'The river has been frozen for two years. At night the ice moves, and people freeze where they stand.',
    law: { name: 'Frozen Hands', text: 'At the start of each round, the leftmost card in your hand becomes **Frozen**: it costs [1] Effort more until you play it. Burdens are passed over. This enemy cannot gain **Bleed**.' }, freezes: 1, noBleed: true,
    habit: 'At the start of each round, the leftmost card in your hand becomes Frozen. Heavier by the Hour deals 4 more damage for each Frozen card you have not played. The enemy cannot Bleed.',
    twist: 'Play the Frozen card in a round without Heavier by the Hour only if it is worth the Effort. Before that card, a hand without ice in it is worth more than one good attack.',
    body: [40, 6], schools: { draws: ['quick'], punishes: ['bleed'] }, teaches: 'To look at what lies leftmost in your hand.', scaling: 'Health 40, and 6 more a level. Every attack 1 stronger a level.', spoils: { slain: 'What was frozen into the ice.', broken: 'It does not break.' },
    end: { slain: 'The ice on the river breaks. Under it the water is moving again.' } });

  // ==== 3. WHAT THE THAW GAVE BACK ====
  pair('twoyearsunder', 'thawed', 'Two Years Under',
    { type: 'attack', text: 'Deals {a7}. If the enemy has [10] Guard or less, the enemy deals {a7} once more.', fx: [['hit', 7], ['if', '!foeWalled', [['hit', 7]]]] },
    { type: 'attack', cost: 1, text: 'The enemy loses up to [12] Guard. Then deal {a6}, and [1] more for each Guard the enemy lost to this card.', fx: [['breakGuard', 12], ['hit', [6, 'guardTaken', 1, 12]]], up: { text: 'The enemy loses up to [18] Guard. Then deal {a7}, and [1] more for each Guard the enemy lost to this card.', fx: [['breakGuard', 18], ['hit', [7, 'guardTaken', 1, 18]]] }, fits: 'Every deck without another answer to Guard, and best against those who trust in it.' });
  e('w_freezesover', 'Freezes Over Again', 'guard', 'The enemy gains {g9} Guard.', [['guard', 9]], { pic: 'A drowned soldier standing waist deep in a flood meadow by night, clear ice closing over his chest again.' });
  e('w_meltwater', 'Melt-Water', 'attack', 'Deals {a5}. Next round, the leftmost card in your hand becomes **Frozen**.', [['hit', 5], ['freezeNext', 1]], { pic: 'Grey water pouring from the sleeve of a dead man’s mail over the hands of the one who holds him off.' });
  e('w_holdson', 'It Holds On', 'attack', 'Deals {a5}. If you have no Guard when this card is played, you have [1] less Effort next round.', [['if', 'youNoGuard', [['hit', 5], ['effortNext', -1]], [['hit', 5]]]], { pic: 'A bloated grey hand closed round a living man’s wrist, ice on both sleeves.' });
  foe('thawed', 'twoyearsunder', { name: 'What the Thaw Gave Back', natures: ['dead'], fig: 'drowned-man', plain: 'w_holdson', stage: 2,
    line: 'A drowned soldier, two years under the ice. A warm afternoon has let him out.',
    law: { name: 'In the Ice', text: 'The enemy begins with {wall} Guard. Guard is not removed when a round begins: the enemy only loses {falls} of it. Each attack of the enemy deals [1] more damage for each {per} Guard that is missing from the {wall}.' }, thaws: { wall: [22, 1], falls: 5, per: 5 },
    habit: 'The enemy begins with much Guard and loses 5 of it each round. For each 5 Guard that is missing, each of its attacks deals 1 more damage.',
    twist: 'Both ways cost something. Break the Guard at once and it hits hard while you finish it, or let it melt and use the first rounds for what does not need to get through: Hex, Allies, Rites, and Guard.',
    body: [30, 5], schools: { draws: ['curse'], punishes: ['quick'] }, teaches: 'What Guard is worth to somebody else.', scaling: 'Health 30, and 5 more a level. 2 more Guard a level. Every attack 1 stronger a level.', spoils: { slain: 'The purse in his coat.', broken: 'It does not break.' },
    end: { slain: 'He lies down in the wet grass and does not get up again.' } });

  // ==== 4. THE TITHE-BEAST ====
  pair('thetithe', 'tithebeast', 'What It Is Owed',
    { type: 'attack', text: 'Deals {a7}, and [2] more for each card of yours the enemy has eaten (up to [6] more).', fx: [['hit', [7, 'eaten', 2, 6]]] },
    { type: 'attack', cost: 1, text: 'Choose another card in your hand. It is set aside until the fight ends. Deal {a6}, and [7] more for each Effort that card costs (up to [21] more).', fx: [['tithe', 6, 7, 21]], needs: 'otherAny', needsText: 'There is no other card in your hand.', up: { text: 'Choose another card in your hand. It is set aside until the fight ends. Deal {a9}, and [8] more for each Effort that card costs (up to [24] more).', fx: [['tithe', 9, 8, 24]] }, fits: 'A deck with an expensive card too many, which is most of them.' });
  e('w_trough', 'Nose in the Trough', 'guard', 'The enemy gains {g3} Guard. At the end of this round, the enemy eats the last [2] cards you played, and not only [1].', [['guard', 3], ['eatMore', 1]], { pic: 'A huge bristled shape with its whole head inside a stone trough, villagers’ baskets lying torn around it.' });
  e('w_turnsup', 'Turns Up the Ground', 'attack', 'Deals {a5} [2] times.', [['hit', 5, { times: 2 }]], { pic: 'A broad scarred snout tearing a furrow through frozen earth, clods and fence posts flying.' });
  e('w_fullbelly', 'Lies Down on the Road', 'guard', 'The enemy gains {g3} Guard, and [1] more for each card of yours the enemy has eaten (up to [3] more).', [['guard', [3, 'eaten', 1, 3]]], { pic: 'An enormous dark bristled beast asleep across a snowy road between two farm walls, a cart stopped before it.' });
  foe('tithebeast', 'thetithe', { name: 'The Tithe-Beast', natures: [], fig: 'hound-keeper', plain: 'w_turnsup', stage: 2,
    line: 'A huge beast that a village feeds so that it stays away from the houses. Today it is on the road.',
    law: { name: 'Eats the Last Card', text: 'At the end of each round, the enemy eats the last card you played this round, if that card lies in your discard pile. A card it has eaten is set aside until the fight ends. For each Effort of the cost printed on the card, each attack of the enemy deals [1] more damage for the rest of the fight (up to {most} more). Once it has eaten {cards} cards, it eats no more.' }, eats: { most: 8, cards: 3 },
    habit: 'At the end of each round the enemy eats the last card you played. The more Effort that card costs, the stronger the enemy grows. Free cards and Burdens give it nothing. After 3 cards it eats no more.',
    twist: 'Choose what you play last. A free card feeds it nothing, and a card that is set aside, or stays in play, cannot be eaten at all. Do not end a round with your best card.',
    body: [44, 7], schools: { draws: ['company'], punishes: ['heavy'] }, teaches: 'That the last card of a round is a choice.', scaling: 'Health 44, and 7 more a level. Every attack 1 stronger a level.', spoils: { slain: 'What the village pays you.', broken: 'It does not break.' },
    end: { slain: 'The Tithe-Beast is dead. The village comes out with knives and barrows.' } });

  // ==== 5. THE SLED WITHOUT HORSES ====
  pair('itpassesover', 'sled', 'It Goes Over You',
    { type: 'attack', text: 'Deals {a20}.', fx: [['hit', 20]] },
    { type: 'attack', cost: 2, text: 'Deal {a13}, and [8] more for each round in a row before this one in which you played no attack card (up to [24] more).', fx: [['hit', [13, 'quietRounds', 8, 24]]], up: { text: 'Deal {a17}, and [9] more for each round in a row before this one in which you played no attack card (up to [27] more).', fx: [['hit', [17, 'quietRounds', 9, 27]]] }, fits: 'Curses, Rites and Guard: a deck that waits anyway, and wants to have waited for something.' });
  e('w_farbells', 'Bells a Long Way Off', 'trick', 'A **Dread** is added to your discard pile for this fight. The enemy gains {g6} Guard.', [['guard', 6], ['burden', 'dread']], { pic: 'An empty white plain at dusk under a violet sky, a line of old runner tracks, and one tiny dark shape at the very edge.' });
  e('w_turnsround', 'It Turns Round', 'trick', '**Wind-up**: next round the enemy plays **It Goes Over You**.', [], { more: { wind: 's_itpassesover' }, pic: 'A tall black sled without horses standing still far out on a frozen lake, its shafts pointing straight at us.' });
  e('w_emptyseat', 'Nobody on the Seat', 'trick', 'The enemy gains {g7} Guard. Next round you draw [1] card fewer.', [['guard', 7], ['drawNext', -1]], { pic: 'The empty driver’s seat of a black sled, a folded fur on it, the reins stretched tight into the air.' });
  e('w_harness', 'Empty Harness', 'attack', 'Deals {a6}.', [['hit', 6]], { pic: 'Four leather horse collars galloping in a row at shoulder height with nothing inside them, snow bursting up beneath.' });
  foe('sled', 'itpassesover', { name: 'The Sled Without Horses', natures: ['fearless', 'mindless'], fig: 'lantern-ghost', plain: 'w_harness', stage: 3,
    line: 'A black sled on the ice road. Nothing pulls it, and it runs people down.',
    law: { name: 'Every Third Round', text: 'The enemy attacks only in rounds 3, 6, 9 and so on. In all other rounds it is far away, and your attack and Companion cards deal half damage to it, rounded down. **Hex**, **Bleed**, Rites and Allies are not halved.' }, farOff: 3,
    habit: 'Two quiet rounds, and then It Goes Over You. While the enemy is far off, your attacks deal half damage.',
    twist: 'Use the quiet rounds for what lasts: Hex, Bleed, Rites, Allies, Lasting cards, Effort for next round. Have Guard and your best attacks ready in every third round.',
    body: [42, 7], schools: { draws: ['rite'], punishes: ['quick'] }, teaches: 'What a quiet round is for.', scaling: 'Health 42, and 7 more a level. Every attack 1 stronger a level.', spoils: { slain: 'The box under the seat.', broken: 'It does not break.' },
    end: { slain: 'The sled lies on its side. It does not move any more.' } });

  // ==== 6. THE BEAR THAT SLIPPED ITS CHAIN ====
  pair('thewholebear', 'chainbear', 'The Whole Bear',
    { type: 'attack', text: 'Deals {a18}.', fx: [['hit', 18]] },
    { type: 'attack', cost: 2, text: 'Deal {a18}. If the enemy loses [14] Health or more to this attack, the enemy is **Stalled** this round.', fx: [['hit', 18, { min: 14, then: [['stall']] }]], up: { text: 'Deal {a23}. If the enemy loses [14] Health or more to this attack, the enemy is **Stalled** this round.', fx: [['hit', 23, { min: 14, then: [['stall']] }]] }, fits: 'One big blow in a deck of big blows. It wants Might, or a round of preparation.' });
  e('w_standsup', 'Stands Up', 'trick', '**Wind-up**: next round the enemy plays **The Whole Bear**. **Spoil**: one single hit that takes [10] Health or more.', [], { more: { wind: 's_thewholebear', spoilBlow: 10 }, pic: 'An enormous brown bear rearing to its full height in falling snow, a broken chain hanging from an iron collar, seen from below.' });
  e('w_chainswings', 'The Chain Comes Round', 'trick', '**Wind-up**: next round the enemy plays **Four Yards of Chain**. **Spoil**: one single hit that takes [10] Health or more.', [], { more: { wind: 'w_fouryards', spoilBlow: 10 }, pic: 'A brown bear throwing its head sideways, a long broken chain lifting off the snow in a wide loop behind it.' });
  e('w_fouryards', 'Four Yards of Chain', 'attack', 'Deals {a8} [2] times.', [['hit', 8, { times: 2 }]], { pic: 'A heavy iron chain whipping through the air at chest height, splinters flying from a fence post it has cut in two.' });
  e('w_pawsaside', 'Paws You Aside', 'attack', 'Deals {a6}. The enemy gains {g5} Guard.', [['guard', 5], ['hit', 6]], { pic: 'A great dark paw sweeping a man with a shield off his feet into a snowbank.' });
  e('w_rubsitsneck', 'Rubs Its Neck Raw', 'guard', 'The enemy heals [4] Health and gains {g6} Guard.', [['guard', 6], ['heal', 4]], { pic: 'A brown bear scraping an iron collar against the trunk of a birch, bark and tufts of fur in the snow.' });
  foe('chainbear', 'thewholebear', { name: 'The Bear That Slipped Its Chain', role: 'gatekeeper', fig: 'wildman', plain: 'w_pawsaside', stage: 2,
    line: 'A dancing bear that broke loose from a fair. It still drags four yards of chain.',
    law: { name: 'One Great Blow', text: 'In every round the enemy prepares a great blow for the next one. Many small attacks do not stop it. Only one single hit that takes enough Health does: the card says how much.' },
    habit: 'The enemy has a Wind-up in every round, and what it prepared the round before falls in the same round. Only a single hit that takes 10 Health or more stops a Wind-up.',
    twist: 'Save your largest attack for a round in which the enemy has little Guard, and you have a round without a great blow. If you have no large attack, keep Guard every round and win slowly.',
    body: [48, 8], schools: { draws: ['heavy'], punishes: ['quick'] }, teaches: 'What one large attack can do that five small ones cannot.', scaling: 'Health 48, and 8 more a level. Every attack 1 stronger a level.', spoils: { slain: 'What the fair pays for the collar.', broken: 'It does not break.' },
    end: { slain: 'The bear is dead. The collar is still round its neck.' } });

  // ==== 7. THE SHE-WOLF OF WHIN DOWN ====
  pair('whatsheisowed', 'shewolf', 'She Comes for Hers',
    { type: 'attack', text: 'Deals {a6}, and [3] more for each point of the enemy’s hunger (up to [15] more).', fx: [['hit', [6, 'rage', 3, 15]]] },
    { type: 'attack', cost: 1, text: 'Deal {a8}, and [1] more for each Health you lost last round (up to [12] more).', fx: [['hit', [8, 'wasLost', 1, 12]]], up: { text: 'Deal {a10}, and [1] more for each Health you lost last round (up to [16] more).', fx: [['hit', [10, 'wasLost', 1, 16]]] }, fits: 'Blood, and everyone else who was hit and is still there.' });
  e('w_throat', 'At the Throat', 'attack', 'Deals {a5}. If the enemy’s hunger is [4] or more, the enemy deals {a5} [2] times instead.', [['if', { rage: 4 }, [['hit', 5, { times: 2 }]], [['hit', 5]]]], { pic: 'A big pale grey wolf in mid-leap towards us, jaws open, snow streaming from her coat.' });
  e('w_stillthere', 'Still There', 'guard', 'The enemy gains {g7} Guard. Next round, your first attack deals [4] less damage.', [['guard', 7], ['onceNextMe', -4]], { pic: 'A pale grey wolf sitting upright among gorse in the snow at dusk, watching, breath smoking.' });
  e('w_liesdown', 'Lies Down to Eat', 'guard', 'The enemy gains {g3} Guard.', [['guard', 3]], { pic: 'A pale grey wolf lying in trampled snow with a torn sleeve between her paws, eyes half closed.' });
  foe('shewolf', 'whatsheisowed', { name: 'The She-Wolf of Whin Down', role: 'gatekeeper', fig: 'hound-keeper', plain: 'w_throat', stage: 3,
    line: QUOTES.shewolf.text,
    law: { name: 'Hunger', text: 'At the end of each round the enemy’s hunger grows by 1, and by 2 if you blocked all of its attacks. When it takes {need} Health or more from you in one round, its hunger is gone, and it does not attack next round.' }, hungers: { need: [4, .2] },
    habit: 'Hunger grows each round, and faster if you block everything. She Comes for Hers deals 3 more damage for each point of it. Once she has taken enough Health in a round, her hunger is gone and she does not attack in the next round.',
    twist: 'You decide when she eats. Leave out one Guard card while her attacks are still small, and use the round after it, in which she does not attack. If you can kill her quickly, do not feed her at all.',
    body: [50, 8], schools: { draws: ['blood'], punishes: ['counter'] }, teaches: 'That a meal in time is cheaper than one too late.', scaling: 'Health 50, and 8 more a level. Every attack 1 stronger a level.', spoils: { slain: 'The bounty of the shepherds.', broken: 'She does not break.' },
    end: { slain: 'The She-Wolf is dead. The flocks on the down are safe.' } });

  // ==== 8. THE NINTH NIGHT ====
  pair('nomorning', 'ninthnight', 'No Morning',
    { type: 'attack', text: 'Deals {a7}, and [1] more for each round gone by (up to [8] more).', fx: [['hit', [7, 'gone', 1, 8]]] },
    { type: 'trick', cost: 0, tier: 4, traits: ['held', 'once'], text: '**Held**. **Once in a fight**. Can only be played from round [5] on. The enemy plays no card this round, also if it is **Mindless**. The cards in your hand cost [0] Effort this round.', fx: [['onlyFirst', 0, true], ['warmHand', 9]], needs: { round: 5 }, needsText: 'It can only be played from round 5 on.', up: { text: '**Held**. **Once in a fight**. Can only be played from round [3] on. The enemy plays no card this round, also if it is **Mindless**. The cards in your hand cost [0] Effort this round.', needs: { round: 3 } }, fits: 'Every deck that can live until then. Put your largest cards beside it.' }, 'Sunrise at Varenth');
  e('w_lampsgoout', 'The Lamps Go Out', 'guard', 'The enemy gains {g8} Guard. Next round, [1] more card of the enemy is hidden from you.', [['guard', 8], ['veilNext', 1]], { pic: 'A long street of houses at night in deep snow, the lit windows going dark one after another towards us.' });
  e('w_coldesthour', 'The Coldest Hour', 'attack', 'Deals {a9}. Next round, the leftmost card in your hand becomes **Frozen**.', [['hit', 9], ['freezeNext', 1]], { pic: 'A frozen well with its rope standing straight up into the black air, a white fur of ice on every stone.' });
  e('w_somethingout', 'Something Is Out There', 'attack', 'Deals {a5} [2] times.', [['hit', 5, { times: 2 }]], { pic: 'Long pale fingers feeling along the outside of a frosted window pane from the dark, one small candle inside.' });
  e('w_nolighter', 'It Gets No Lighter', 'trick', 'The enemy gains {g6} Guard. For the rest of the fight, each attack of the enemy deals [1] more damage.', [['guard', 6], ['bonus', 1]], { pic: 'A stopped wall clock in a dark farmhouse, a family asleep in one bed beneath it under every coat they own.' });
  foe('ninthnight', 'nomorning', { name: 'The Ninth Night', role: 'boss', natures: ['fearless', 'mindless'], fig: 'lantern-ghost', plain: 'w_somethingout', stage: 4,
    line: 'The sun has not risen for eight days. Something in the dark goes from house to house.',
    law: { name: 'Sunrise', text: 'The sun rises after round {sunrise}. Then the fight is over and counts as won, for a smaller prize: half the coin, 1 piece of gear, and no trophy. From round 3 on the last card the enemy shows is hidden from you, and from round 6 on the last 2 cards are.' }, sunrise: 9, veils: [[3, 1], [6, 2]],
    habit: 'The fight ends after 9 rounds, and you have won if you are alive. From round 3 on the last card of the enemy is hidden, and from round 6 on the last 2. The card shown first is never hidden.',
    twist: 'Decide early. If you can deal its whole Health before the ninth round, do so, for only then does it leave its trophy. If not, build Guard, expect the worst from the hidden cards, and wait.',
    body: [70, 11], schools: { draws: ['counter'], punishes: ['fear'] }, teaches: 'That a fight can be won by being there at the end of it.', scaling: 'Health 70, and 11 more a level. Every attack 1 stronger a level.', spoils: { slain: 'What the dark had taken.', broken: 'Half of it, when the sun rises.' },
    end: { slain: 'The dark tears open, and it is day.', outlast: 'The sun comes up. You are still standing.' } });
}

// ------------------------------------------------------------------------------------------------------------------- their plans (how a plan is written: foe-scripts.js)
function scripts(api) { const { s } = api;
  s('mdogs', { turn: ['w_lean w_ring', 's_unfed w_sleeve', 'e_latch w_ring', 's_unfed w_lean +e_dirt'], hurt: ['s_unfed w_sleeve', 'w_lean w_ring', 's_unfed e_latch'], more: 'w_lean e_dirt' });                         // two rounds to starve them, and then the card that asks about it
  s('arnfrost', { turn: ['w_breath w_rime', 's_heavierbythehour e_wishill', 'w_whiteout w_rime', 's_heavierbythehour w_breath'], more: 'w_whiteout e_wishill' });                                                        // ices your hand, and then weighs it
  s('thawed', { turn: ['w_holdson e_gravedust', 's_twoyearsunder e_dirt', 'w_meltwater w_freezesover', 's_twoyearsunder w_holdson'], more: 'w_holdson e_dirt' });                                                                   // it closes over once in every circle: that is the round to break it
  s('tithebeast', { turn: ['w_turnsup e_hackles', 's_thetithe w_trough', 'e_tusk w_fullbelly', 's_thetithe e_hackles +e_dirt'], more: 'e_tusk e_dirt' });                                                                  // what you fed it, it hits you with
  s('sled', { turn: ['w_farbells w_emptyseat', 'w_turnsround e_wishill', 'w_harness w_harness'], more: 'w_emptyseat?far:w_harness e_wishill w_emptyseat' });                                                                                                    // two quiet rounds, and the third
  s('chainbear', { open: ['w_pawsaside w_standsup'], turn: ['w_pawsaside w_chainswings', 'w_pawsaside w_standsup', 'w_pawsaside w_chainswings w_rubsitsneck', 'w_pawsaside w_standsup'], rise: [7], more: 'e_hackles w_rubsitsneck' });          // each round one falls and the next one is lifted
  s('shewolf', { turn: ['w_liesdown?fed:w_throat w_stillthere', 'w_liesdown?fed:s_whatsheisowed wf_licksclean?fed:e_hackles', 'w_liesdown?fed:w_throat e_wishill', 'w_liesdown?fed:s_whatsheisowed wf_licksclean?fed:w_stillthere'], hurt: ['w_liesdown?fed:s_whatsheisowed w_stillthere', 'w_liesdown?fed:w_throat wf_licksclean?fed:e_hackles', 'w_liesdown?fed:s_whatsheisowed e_wishill'], rise: [8], more: 'wf_licksclean?fed:w_stillthere w_liesdown?fed:w_throat' }); /* WOLFSKIN B: wf_licksclean */   // she waits, and what she waits for grows
  s('ninthnight', { turn: ['w_somethingout w_lampsgoout e_wishill', 's_nomorning w_nolighter', 'w_coldesthour w_lampsgoout', 's_nomorning w_somethingout|e_wishill w_nolighter'], hurt: ['s_nomorning w_lampsgoout', 'w_somethingout w_coldesthour', 's_nomorning w_nolighter e_wishill'], late: { from: 7, rows: ['s_nomorning w_coldesthour w_lampsgoout', 'w_somethingout w_nolighter w_coldesthour', 's_nomorning w_somethingout w_lampsgoout'] }, more: 'w_somethingout e_wishill' });
}
function tempers(t) { t('mdogs', 'coward', 'rest', ['w_ring w_lean', 'w_lean e_dirt']); }   // dogs that have been hit know where they are not

// ------------------------------------------------------------------------------------------------------------------- what they say in a fight
function voices(api) { const { FOES } = api, L = (id, nature, o) => { FOES[id] = Object.assign({ nature }, o); };
  L('mdogs', 'beast', { start: ['*The dogs spread out around you.*', '*They growl.*'], hurt: ['*A dog yelps.*'], low: ['*They come closer.*'], breaks: ['*The dogs turn and run.*'], dies: ['*The last dog lies still.*'] });
  L('arnfrost', 'uncanny', { start: [QUOTES.arnfrost.text, '*The ice cracks under your feet.*'], hurt: ['*A crack runs across the ice.*'], blow: ['Are you still warm?'], low: ['Are you warm now?', '*You can hardly feel your hands.*'], dies: ['*The ice breaks up.*'] });
  L('thawed', 'dead', { start: ['*Water runs out of his mouth.*', 'Is it spring?'], hurt: ['*A piece of ice breaks off him.*'], blow: ['Hold my hand.'], low: ['Come down with me.'], dies: ['*He falls back into the water.*'], wins: ['*He drags you towards the water.*'] });
  L('tithebeast', 'beast', { start: ['*The beast comes up the road and sniffs.*', '*It grunts.*'], hurt: ['*It squeals and shakes itself.*'], low: ['*It sniffs at you.*'], dies: ['*It falls over on its side.*'] });
  L('sled', 'uncanny', { pool: false, start: ['*You hear bells.*', '*You hear runners on the ice.*'], hurt: ['*Wood cracks.*'], low: ['*The bells are close now.*'], dies: ['*The bells stop.*'] });
  L('chainbear', 'beast', { start: ['*The bear stands up.*', '*Its chain drags over the ground.*'], hurt: ['*The bear roars.*', '*It shakes its head, and the chain rattles.*'], blow: ['*The bear throws you to the ground.*', '*The chain hits you.*'], low: ['*The bear comes closer and sniffs.*'], dies: ['*The bear falls.*'], wins: ['*The bear stands over you.*'] });
  L('shewolf', 'beast', { start: ['*The wolf looks at you and does not move.*', '*The wolf gets up.*'], hurt: ['*The wolf jumps back.*', '*The wolf bares her teeth.*'], blow: ['*The wolf bites and lets go.*', '*Her teeth close on your arm.*'], low: ['*The wolf sits down and waits.*'], dies: ['*The wolf lies still.*'], wins: ['*The wolf begins to eat.*'] });
  L('ninthnight', 'uncanny', { start: ['*It should be morning. It is still dark.*', '*The last lamp in the street goes out.*'], hurt: ['*For a moment it is less dark.*', '*Something draws back from you.*'], blow: ['*Something hits you out of the dark.*', '*You do not see where it came from.*'], low: ['*You can hardly keep your eyes open.*', '*It is very cold.*'], dies: ['*The sky turns grey.*'], wins: ['*It stays dark.*'] });
}

const api = { cards, foes, scripts, tempers, voices, IDS, CARDS, PIC, WORDS, QUOTES };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Expansion3a = api;
})(typeof self !== 'undefined' ? self : this);
