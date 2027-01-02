// Gravitas — the third expansion, part 3: The Old Things. 35 cards of yours, 8 enemies with their cards, and The Drover, who has been driving the same herd for longer than he can explain.
// What it is for: design/EXPANSION-3.md, "Part 3: The Old Things". The rules are in play/game/fight.js under "EXPANSION 3C", the effects in play/game/EFFECTS.md, "Expansion 3, The Old Things".
// The gear, the followers, the events and the pairs stand in play/game/data/x3c.js.
// It is one file so that it can be read whole. The catalogues take their part with one line each:
//   design/cards/cards.js        require('./expansion-3c.js').cards(...)     the cards and The Drover
//   design/cards/foes.js         require('./expansion-3c.js').foes(...)      the enemies' cards, the trophies, the enemies
//   design/cards/foe-scripts.js  require('./expansion-3c.js').scripts(...)   what each enemy plays, round by round
//   design/cards/tempers.js      require('./expansion-3c.js').tempers(...)   what the two that can break do then
//   design/cards/voices.js       require('./expansion-3c.js').voices(...)    what the enemies and The Drover say
//   PIC                          for each card one line on what its picture shows
//
// The eight enemies are things without a master, and each has a rule of its own that you can read on the screen before you play a card. In the data of the enemy:
//   odd: 'well'     What You Leave heals the enemy for each Effort you have not spent
//   odd: 'fat'      Renders It Down asks for a Burden out of your hand
//   odd: 'shadow'   What You Did repeats the last card you played this round
//   odd: 'counted'  only every third card you play can hurt the enemy; the count goes on from round to round
//   odd: 'bride'    offers: pairs of cards. Each round you choose which of the two is played; the other is played next round in its upgraded form
//   odd: 'door'     the door stands one step further open each round, and you can go through it: the fight ends and you stand somewhere else
//   odd: 'mill'     wheel: four cards in a circle. One of them is played each round, and every card you play turns the wheel one step on
//   odd: 'names'    Names a Price buys 2 points of one of your attributes for the length of the fight
(function (root) { 'use strict';

const PIC = {}, IDS = ['welldrinker', 'tallowmaker', 'secondshadow', 'countedstone', 'crossbride', 'fielddoor', 'nightmill', 'namelender'];
// shown beside your character while it holds: the powers of a whole fight by themselves, and these for this round
const STANDS = {}; for (const id of 'nohalfmeasures shieldsdown thirdtime keepitwarm firstblood cutshield handtomouth makeitquick dryround notricks onethatcounts'.split(' ')) STANDS[id] = 'round';

// Lines from real works, lightly modernised: { text as the game shows it, original, source }. They are the flavour of the cards with that id. LINES are our own.
const SRC = { G: 'Sir Gawain and the Green Knight, tr. Jessie L. Weston (Project Gutenberg 66084)', E: 'The Poetic Edda, tr. Henry Adams Bellows (Project Gutenberg 73533)', T: 'Thucydides, The History of the Peloponnesian War, book VI, tr. Richard Crawley (Project Gutenberg 7142)' };
const QUOTES = {
  letthemcome: { text: 'I will abide the first blow, unarmed as I sit.', original: 'and I will abide the first blow, unarmed as I sit', source: SRC.G },
  thirdtime: { text: 'Tomorrow shall be the third time, and the best.', original: 'the morrow shall be the third time and the best', source: SRC.G },
  changeplaces: { text: 'One stroke for another.', original: 'as dare strike me one stroke for another', source: SRC.G },
  firstblood: { text: 'Men often strike the first blow to prevent the attack being made.', original: 'Men do not rest content with parrying the attacks of a superior, but often strike the first blow to prevent the attack being made.', source: SRC.T },
  swornpsalter: { text: 'I take an oath on the book, a lawful oath.', original: 'I take witness to this, that I take an oath on the book, a lawful oath, and I say it before God', source: 'The Story of Burnt Njal, tr. G. W. Dasent (Project Gutenberg 597)' },
  shieldsdown: { text: 'And when he heard her say so, he threw away his shield and his sword.', original: 'And when he heard her say so he threw away his shield and his sword', source: 'Sir Thomas Malory, Le Morte d’Arthur, book VII (Project Gutenberg 1251)' },
  handtomouth: { text: 'They lived from hand to mouth, and it was hard work even then.', original: 'How they lived I can’t tell, but I’m sure it was from hand to mouth, and hard work even then', source: 'Popular Tales from the Norse, tr. G. W. Dasent (Project Gutenberg 8933)' },
  orrantruce: { text: 'Truce if we stop. If we move forwards or backwards, war.', original: 'Truce if we stop, but if we move forwards or backwards war.', source: 'Xenophon, Anabasis, book II, tr. H. G. Dakyns (Project Gutenberg 1170)' },
  stonescry: { text: 'Loud roar the dwarfs by the doors of stone.', original: 'Loud roar the dwarfs by the doors of stone', source: SRC.E },
  to_draught: { text: 'Before a man goes in at the gate, let him look about him long.', original: 'Within the gates ere a man shall go, full warily let him watch, full long let him look about him', source: SRC.E },
  nightmill: { text: 'On one side it grinds flour, on another salt.', original: 'On one side the flour is grinding, on another salt is making, on a third is money forging', source: 'The Kalevala, rune X, tr. John Martin Crawford (Project Gutenberg 5186)' },   // a line of its voice
  drover: { text: 'May it be no less fair to you than to me.', original: '“How dost thou fare, O herdsman?” “No less fair be it to you than to me.”', source: 'The Mabinogion, Kilhwch and Olwen, tr. Lady Charlotte Guest (Project Gutenberg 5160)' },   // a line of his voice
  to_runner: { text: 'The millstones break. The boards are shattered.', original: 'The millstones break, the boards are shattered.', source: SRC.E },
  to_did: { text: 'Are you talking with your shadow?', original: 'Dost dialogue with thy shadow?', source: 'William Shakespeare, Timon of Athens, act II (Project Gutenberg 1536)' },
  to_leave: { text: 'At every hour of the day the well changes its smell and its taste.', original: 'at every hour of the day he changeth his odour and his savour diversely', source: 'The Travels of Sir John Mandeville (Project Gutenberg 782)' },
};
const LINES = { droversalt: 'They come for the salt. The stone does not mind.', roundfire: 'There is always room for one more.', nobodycrosses: 'It is only chalk.', samebook: 'They had the same teacher.', halfabeat: 'He was there a moment ago.', vowatrail: 'Only the priest heard it.',
  letthemlook: 'She did not move. He did.', pinsinhem: 'He wore that coat all winter.', ateverycut: 'She never raises her voice.', skalmmidwife: 'She brought most of them into the world.', briarlesson: 'He still corrects your feet.', ormbrookfair: 'The pies were sold out by noon.',
  elmboard: 'He had measured everybody in Kerrock, and this one was left over.', edranload: 'He never picked it up again.', nohalfmeasures: 'Both hands, please.', keepitwarm: 'What you have just done, you will want to do again.', waitbell: 'He slept until it rang.', makeitquick: 'He was about to say more. Everybody knew what.',
  dryround: 'Nobody had the strength to win.', notricks: 'Empty your sleeves.', to_render: 'It burns longer than most.', to_ring: 'It fits everybody.', to_price: 'He always pays at once.' };
const said = id => (QUOTES[id] || {}).text || LINES[id] || null;

// ------------------------------------------------------------------------------------------------------------------- the cards
const ONE_RITE = { needs: '!rite', needsText: 'A Rite of yours already stands.' };
// the face of a Rite card is made from its parts, as in stone-rite.js
const riteText = P => [P.first && P.first[0] + '.', P.each && `Each round: ${P.each[0]}.`, `**Released**: ${P.released[0]}.`, `**Ripe** after [${P.at}] round${P.at === 1 ? '' : 's'}: ${P.ripe[0]}${P.released[1].length ? ' instead' : ''}${P.ripe[2] || ''}.`, P.broken && `If this **Rite** is broken: ${P.broken[0]}.`].filter(Boolean).join(' ').replace(/\*\*Fear\*\*/g, 'Fear');   // the catalogue sets the keywords in bold by itself
const riteFields = P => Object.assign({ each: P.each ? P.each[1] : [], released: P.released[1], ripe: P.ripe[1], ripeAt: P.at, says: { each: P.each ? P.each[0] : null, released: P.released[0], ripe: P.ripe[0] + (P.ripe[2] || '') } }, P.broken ? { broken: P.broken[1] } : null);
const riteFx = P => [['rite']].concat(P.first ? P.first[1] : []);

function cards(api) { const { c, ORIGINS, ENGINE } = api; for (const k of ['thrice', 'thriceLess', 'schools', 'stands', 'lights', 'returns', 'spoil', 'lasts']) if (!ENGINE.includes(k)) ENGINE.push(k);
  const n = (where, id, name, type, tier, cost, text, fx, up, o) => { if (!o || !o.pic) throw new Error(id + ' has no picture'); if (o.needs != null && o.lights == null) o.lights = o.needs; if (!o.f && said(id)) o.f = said(id); if (!o.stands && (STANDS[id] || /\["power"/.test(JSON.stringify(fx)))) o.stands = STANDS[id] || 'fight'; PIC[id] = o.pic; c(where, id, name, type, tier, cost, text, fx, up, o); };
  const pair = (a, b) => (id, name, type, tier, cost, text, fx, up, o) => n(a, id, name, type, tier, cost, text, fx, up, Object.assign({ schools: [a, b] }, o));
  const rite = (add, id, name, tier, cost, P, U, o) => add(id, name, 'rite', tier, cost, riteText(P), riteFx(P), [riteText(U), null, riteFields(U)], Object.assign({}, o, ONE_RITE, riteFields(P)));
  const ONCE = 'Once in a fight. ', FIGHT = ONCE + 'For the rest of the fight, ';

  // ==== TWO SCHOOLS: six pairs that had no card of their own ====
  { const p = pair('rite', 'company');
    p('droversalt', 'Salt on the Stone', 'companion', 1, 1, 'Deal {c7}. Your **Rite** counts [1] more round.', [['hit', 7], ['ripen', 1]], ['Deal {c7}. Your **Rite** counts [1] more round. Draw [1] card.', [['hit', 7], ['ripen', 1], ['draw', 1]]],
      { pic: 'Red cattle crowding round a standing stone at dawn, licking it, a drover with a sack of salt at the edge of them.' });
    const P = { first: ['Take a Companion card from your draw pile into your hand', [['fetch', 'companion', 1]]], each: ['gain [4] Guard, and [3] more for each Companion card you have played this round (up to [9] more)', [['fieldGuard', [4, 'companionsNow', 3, 9]]]], released: ['draw [1] card', [['draw', 1]]], ripe: ['draw [2] cards and gain [1] Effort', [['draw', 2], ['effort', 1]]], at: 2 };
    rite(p, 'roundfire', 'Everyone Round the Fire', 2, 1, P, Object.assign({}, P, { each: ['gain [6] Guard, and [3] more for each Companion card you have played this round (up to [9] more)', [['fieldGuard', [6, 'companionsNow', 3, 9]]]] }),
      { pic: 'A ring of people of every sort sitting shoulder to shoulder round a fire inside a circle of low stones, one gap in the ring.' }); }
  { const p = pair('rite', 'fear');
    const P = { each: ['the enemy gains [2] **Fear**', [['fearFlat', 2]]], released: ['the enemy gains [4] **Fear**', [['fearFlat', 4]]], ripe: ['deal [10] damage, and [1] more for each **Fear** on the enemy (up to [16] more)', [['fieldHit', [10, 'theirFear', 1, 16]]]], at: 2 };
    rite(p, 'stonescry', 'The Stones Cry Out', 1, 1, P, Object.assign({}, P, { each: ['the enemy gains [3] **Fear**', [['fearFlat', 3]]], ripe: ['deal [14] damage, and [1] more for each **Fear** on the enemy (up to [16] more)', [['fieldHit', [14, 'theirFear', 1, 16]]]] }),
      { pic: 'Tall stones on a moor at night, each with a dark open crack like a mouth, horses bolting away from them.' });
    p('nobodycrosses', 'Nobody Crosses the Line', 'guard', 1, 1, 'Gain {g8} Guard. If a **Rite** of yours stands, the enemy also gains {f3} Fear and deals [3] less damage this round.', [['guard', 8], ['if', 'rite', [['fear', 3], ['cut', 3]]]],
      ['Gain {g10} Guard. If a **Rite** of yours stands, the enemy also gains {f4} Fear and deals [3] less damage this round.', [['guard', 10], ['if', 'rite', [['fear', 4], ['cut', 3]]]]],
      { cond: true, pic: 'A chalk line across a road between two stones, armed men halted on the far side of it with their toes just short.' }); }
  { const p = pair('loft', 'tempo');
    p('samebook', 'He Has Read the Same Book', 'attack', 1, 1, 'Deal {a7}. Read: deal {a11} instead. Stance: you see the cards the enemy will play next round. Those cards are Known.', [['if', 'read', [['hit', 11]], [['hit', 7]]]],
      ['Deal {a8}. Read: deal {a14} instead. Stance: you see the cards the enemy will play next round. Those cards are Known.', [['if', 'read', [['hit', 14]], [['hit', 8]]]]],
      { cond: true, stance: [['look', 1]], pic: 'Two swordsmen in the same drawn guard facing one another like a mirror, a fencing book open on the ground between them.' });
    p('halfabeat', 'Half a Beat Behind', 'guard', 2, 1, 'Gain {g7} Guard. Stance: if you have Read this round, the enemy’s attack with the highest damage is put off to next round, where it takes the place of another card.', [['guard', 7]],
      ['Gain {g10} Guard. Stance: if you have Read this round, the enemy’s attack with the highest damage is put off to next round, where it takes the place of another card.', [['guard', 10]]],
      { lights: 'read', stance: [['if', 'read', [['delay']]]], pic: 'A fencer with one foot still in the air, an opponent’s blade already past the place where he should be standing.' }); }
  { const p = pair('oath', 'faith');
    p('vowatrail', 'A Vow at the Rail', 'guard', 1, 1, 'Oath. Gain {g8} Guard. Pledge: play no more than [3] cards next round. Kept: heal [3] Health, and this counts as [2] Litany cards played.', [['guard', 8], ['pledge', 'maxCards', 3, [['heal', 3], ['litany', 2]]]],
      ['Oath. Gain {g10} Guard. Pledge: play no more than [3] cards next round. Kept: heal [4] Health, and this counts as [3] Litany cards played.', [['guard', 10], ['pledge', 'maxCards', 3, [['heal', 4], ['litany', 3]]]]],
      { pic: 'A mailed man kneeling at an altar rail, his sword laid along it, the priest’s hand held out for something.' });
    p('swornpsalter', 'Sworn on the Psalter', 'attack', 2, 1, 'Oath. Litany. Deal {a7}, and [1] more for each Oath card in your deck and each Litany card you have played in this fight (up to [16] more).', [['hit', [7, 'sworn', 1, 16]]],
      ['Oath. Litany. Deal {a10}, and [1] more for each Oath card in your deck and each Litany card you have played in this fight (up to [16] more).', [['hit', [10, 'sworn', 1, 16]]]],
      { pic: 'A hand pressed on an open psalter whose page has a hole the size of a palm worn into it, a sword in the other hand.' }); }
  { const p = pair('nerve', 'counter');
    p('letthemlook', 'Let Them Look', 'guard', 1, 1, 'Gain {g7} Guard. Steel: this round, each attack of the enemy that your Guard blocks completely makes the enemy lose [4] Health.', [['guard', 7], ['steel', 1, [['turn', 'thorns', 4]], []]],
      ['Gain {g9} Guard. Steel: this round, each attack of the enemy that your Guard blocks completely makes the enemy lose [6] Health.', [['guard', 9], ['steel', 1, [['turn', 'thorns', 6]], []]]],
      { pic: 'A woman standing quite still behind a low shield, looking over its edge, a man before her with a jarred wrist.' });
    p('swungfirst', 'He Swung First', 'attack', 2, 1, 'Held. Deal {a9}. Unmarked: deal {a16} instead, and gain [1] Nerve.', [['if', 'tookNoneLast', [['hit', 16], ['nerve', 1]], [['hit', 9]]]],
      ['Held. Deal {a11}. Unmarked: deal {a20} instead, and gain [1] Nerve.', [['if', 'tookNoneLast', [['hit', 20], ['nerve', 1]], [['hit', 11]]]]],
      { cond: true, f: 'Three people in the yard will say so.', pic: 'A blade buried in a door post beside a calm man’s head, his own point already at the other’s throat, witnesses in a doorway.' }); }
  { const p = pair('quick', 'curse');
    p('pinsinhem', 'Pins in the Hem', 'curse', 1, 0, 'The enemy gains [2] Hex. Return [3].', [['hexFlat', 2]], ['The enemy gains [2] Hex. Return [2].', null, { returns: 2 }],
      { returns: 3, pic: 'A row of black pins being pushed into the hem of a fine coat by quick fingers, the man still wearing it.' });
    p('ateverycut', 'Said at Every Cut', 'curse', 2, 1, 'The enemy gains [1] Hex, and [1] more for each card you have played before it this round (up to [6] more).', [['hexFlat', [1, 'played', 1, 6]]], { cost: 0 },
      { cond: true, pic: 'A knife-fighter’s lips moving as she cuts, small black marks standing in the air beside each wound.' }); }

  // ==== LEGENDARY: names of the world ====
  n('company', 'hendrethdogs', 'Every Dog in Hendreth', 'trick', 3, 2, 'The last [3] Companion cards in your discard pile take effect again. If there are fewer, deal {c7} for each one that is missing.', [['dogs', 3, 7]], ['The last [4] Companion cards in your discard pile take effect again. If there are fewer, deal {c7} for each one that is missing.', [['dogs', 4, 7]]],
    { cond: true, lights: { companionsDiscard: 1 }, f: 'One barks, and then you may as well get up.', pic: 'A steep village street at night with dogs of every size pouring out of all the doors at once.' });
  n('curse', 'skalmmidwife', 'The Midwife of Skalm', 'curse', 3, 1, ONCE + 'The enemy gains {h3} Hex. For the rest of the fight, each of your attacks deals [1] more damage for each [2] Hex on the enemy (up to [8] more).', [['hex', 3], ['power', 'midwife', 1]], [null, null, { cost: 0 }],
    { pic: 'An old woman with rolled sleeves washing her arms in a basin, a line of armed men waiting outside her door, not looking in.' });
  n('loft', 'briarlesson', 'The Lesson at Briar Hall', 'trick', 3, 1, FIGHT + 'if the last card you play in a round is of another type than the last card you played in the round before, you have [1] more Effort and draw [1] more card next round.', [['power', 'lesson', 1]], [null, null, { cost: 0 }],
    { pic: 'A dead knight in a roofless hall showing a guard position to a rank of empty places.' });
  n('blood', 'ormbrookfair', 'The Red Fair at Ormbrook', 'trick', 3, 1, FIGHT + 'the first attack you make each round deals [3] more damage, and as much more as you lost Health in the round before (up to [12] more).', [['power', 'fair', 12]], [null, null, { cost: 0 }],
    { pic: 'A trampled tourney field with striped tents, knights fighting on foot in red mud, a pie-seller walking through.' });

  // ==== MYTHIC ====
  n('mythic', 'elmboard', 'The Last Board of Kerrock', 'trick', 4, null, 'Cannot be played. The first card you play in each fight takes effect [2] more times. You draw [2] cards fewer in the first round of each fight.', [], ['Cannot be played. The first card you play in each fight takes effect [2] more times. You draw [1] card fewer in the first round of each fight.', null, { thriceLess: 1 }],
    { thrice: 2, thriceLess: 2, from: 'the wych elm on the road to Kerrock', pic: 'A single pale elm board leaning in a workshop full of finished coffins, the outline of a person in its grain.' });
  n('mythic', 'wendnessdam', 'The Dam at Wendness', 'trick', 4, 1, ONCE + 'This round and next round, your attacks deal no damage. At the start of the round after that, the enemy loses as much Health as they would have dealt, and half as much again (up to [60]).', [['dam', 2, .5, 60]],
    [ONCE + 'This round and next round, your attacks deal no damage. At the start of the round after that, the enemy loses as much Health as they would have dealt, and half as much again (up to [80]).', [['dam', 2, .5, 80]]],
    { from: 'the broken dam above Wendness', f: 'It held for forty years.', pic: 'A timber dam high in a valley bowing outward with water behind it, lit windows in the village underneath.' });
  n('mythic', 'thrandpurse', 'What Thrand Paid the Ice', 'trick', 4, 0, 'Pay up to [16] coin. Gain [1] Effort for each [4] coin you paid, and draw [1] card for each [8] coin you paid.', [['purse', 16], ['effort', [0, 'paidCoin', .25, 4]], ['draw', [0, 'paidCoin', .125, 2]]],
    ['Pay up to [12] coin. Gain [1] Effort for each [3] coin you paid, and draw [1] card for each [6] coin you paid.', [['purse', 12], ['effort', [0, 'paidThird', 1, 4]], ['draw', [0, 'paidThird', .5, 2]]]],
    { needs: { coin: 4 }, needsText: 'You need 4 coin.', from: 'the frozen mouth of the Arn', f: 'It kept the coin, and it kept the ships.', pic: 'Sea-raiders tipping a chest of coin through a hole cut in river ice, eleven ships frozen in behind them.' });
  n('mythic', 'edranload', 'The Load Saint Edran Set Down', 'attack', 4, 2, ONCE + 'Every Burden in your hand, your draw pile, and your discard pile is set aside until the fight ends. Deal {a14}, and [6] more for each Burden set aside this way (up to [48] more).', [['allDown'], ['hit', [14, 'laidDown', 6, 48]]],
    [null, null, { cost: 1 }],
    { from: 'the tree at Ostrel', pic: 'A tired man in a rough habit letting a great bundle slide from his shoulders beneath a bare tree, raiders stopping short.' });

  // ==== WITHOUT A SCHOOL: cards that change the rules of a round ====
  n('common', 'nohalfmeasures', 'No Half Measures', 'trick', 1, 0, 'This round, each attack of either side deals at least [8] damage, before Guard and Armour.', [['turn', 'floorHit', 8]], ['This round, each attack of either side deals at least [10] damage, before Guard and Armour.', [['turn', 'floorHit', 10]]],
    { pic: 'Two fighters dropping their bucklers to take their swords in both hands, seconds stepping back in alarm.' });
  n('common', 'shieldsdown', 'Shields Down', 'trick', 1, 0, 'You and the enemy lose all Guard, and neither side can gain Guard this round.', [['bareAll']], ['You and the enemy lose all Guard, and neither side can gain Guard this round. Draw [1] card.', [['bareAll'], ['draw', 1]]],
    { pic: 'Two shields lying face up in the grass between two armed people, neither of them looking at the shields.' });
  n('common', 'letthemcome', 'Let Them Come First', 'trick', 1, 0, 'The cards the enemy shows take effect now. Then gain [1] Effort and draw [1] card.', [['foeNow'], ['effort', 1], ['draw', 1]], ['The cards the enemy shows take effect now. Then gain [1] Effort and draw [2] cards.', [['foeNow'], ['effort', 1], ['draw', 2]]],
    { pic: 'A line of men on a wall behind raised shields, arrows already standing in the wood, one man looking along the line for the word.' });
  n('common', 'onethatcounts', 'The One That Counts', 'trick', 2, 1, 'The next card you play this round takes effect [2] times. It is the last card you can play this round.', [['twiceIn', 1], ['shut', 1]], { cost: 0 },
    { f: 'He threw the other arrows away.', pic: 'An archer with one arrow on the string and the rest thrown behind him, wind bending the grass.' });
  n('common', 'keepitwarm', 'Keep It Warm', 'trick', 1, 0, 'When this round ends, the cards you have played after this one go on top of your draw pile. You draw them next round.', [['warm']], ['Draw [1] card. When this round ends, the cards you have played after this one go on top of your draw pile. You draw them next round.', [['draw', 1], ['warm']]],
    { pic: 'A smith’s tools laid by the fire in the order he used them, his hand going back to the first.' });
  n('common', 'firstblood', 'First Blood', 'trick', 0, 0, 'The next of you and the enemy to lose Health this round, for any reason, loses [5] more.', [['turn', 'firstBlood', 5]], ['The next of you and the enemy to lose Health this round, for any reason, loses [8] more.', [['turn', 'firstBlood', 8]]],
    { pic: 'Two duellists with crossed blades at dawn, one drop of blood falling, both looking to see whose it is.' });
  n('common', 'waitbell', 'Wait for the Bell', 'guard', 0, 1, 'Gain {g10} Guard. If this is the only card you play this round, you have [2] more Effort and draw [2] more cards next round.', [['guard', 10], ['lastly', 'onlyCard', [['effortNext', 2], ['drawNext', 2]]]],
    ['Gain {g14} Guard. If this is the only card you play this round, you have [2] more Effort and draw [2] more cards next round.', [['guard', 14], ['lastly', 'onlyCard', [['effortNext', 2], ['drawNext', 2]]]]],
    { cond: true, lights: 'firstPlay', pic: 'A soldier sitting on his shield under a bell tower, sword across his knees, looking up at the bell.' });
  n('common', 'thirdtime', 'Third Time Pays', 'trick', 1, 0, 'The third card you play after this one this round takes effect [2] times.', [['twiceIn', 3]], ['The second card you play after this one this round takes effect [2] times.', [['twiceIn', 2]]],
    { pic: 'Three axe marks in a gate, one above the other, the third gone right through.' });
  n('common', 'changeplaces', 'Change Places', 'trick', 2, 0, 'You and the enemy exchange your Guard (up to [20] from each side).', [['swapGuard', 20]], ['You and the enemy exchange your Guard (up to [20] from each side). Draw [1] card.', [['swapGuard', 20], ['draw', 1]]],
    { lights: { theirGuard: 5 }, pic: 'Two fighters turning round one another at a narrow door, each ending where the other stood.' });
  n('common', 'cutshield', 'Cut with the Shield', 'trick', 1, 0, 'This round, each attack card you play after this one also gives you [3] Guard, and each Guard card you play after this one also deals [3] damage.', [['turn', 'crossed', 3]], ['This round, each attack card you play after this one also gives you [4] Guard, and each Guard card you play after this one also deals [4] damage.', [['turn', 'crossed', 4]]],
    { f: 'It has an edge too.', pic: 'The iron rim of a round shield swung sideways into a man’s jaw, a sword held flat as a guard in the other hand.' });
  n('common', 'handtomouth', 'Hand to Mouth', 'trick', 2, 1, 'Discard your hand and draw [2] cards. Each time you play a card for the rest of this round, draw [1] card (up to [4] times).', [['throwAll'], ['draw', 2], ['mouth', 4]], ['Discard your hand and draw [3] cards. Each time you play a card for the rest of this round, draw [1] card (up to [4] times).', [['throwAll'], ['draw', 3], ['mouth', 4]]],
    { pic: 'A ragged man walking along a hedge, picking and eating as he goes, his pack open and empty.' });
  n('common', 'makeitquick', 'Make It Quick', 'trick', 2, 0, 'Can only be played as the first card of a round. The last card the enemy shows is not played. You can play only [2] more cards this round.', [['drop'], ['shut', 2]], ['Can only be played as the first card of a round. The last card the enemy shows is not played. You can play only [3] more cards this round.', [['drop'], ['shut', 3]]],
    { needs: 'firstPlay', needsText: 'You have already played a card this round.', pic: 'A hand closing a herald’s scroll while he is still reading from it, soldiers behind already turning to go.' });
  n('common', 'dryround', 'A Dry Round', 'guard', 1, 1, 'This round, neither you nor the enemy can lose more than [8] Health.', [['turn', 'cap', 8], ['turn', 'foeCap', 8]], ['This round, neither you nor the enemy can lose more than [8] Health. Draw [1] card.', [['turn', 'cap', 8], ['turn', 'foeCap', 8], ['draw', 1]]],
    { pic: 'Two exhausted fighters leaning on one another’s shoulders, blades hanging, neither able to lift an arm.' });
  n('common', 'orrantruce', 'The Truce of Saint Orran', 'trick', 3, 1, ONCE + 'This round and next round, no attack of yours and no attack of the enemy deals damage.', [['peace', 2]], [null, null, { cost: 0 }],
    { pic: 'Two armies sitting down in the same field on a feast day, weapons in heaps, men from both sides sharing bread and not talking.' });
  n('common', 'notricks', 'No Tricks', 'trick', 1, 0, 'For the rest of this round, you can play only attack cards and Guard cards, and the enemy’s cards that are neither are not played.', [['plainRound']], ['Draw [1] card. For the rest of this round, you can play only attack cards and Guard cards, and the enemy’s cards that are neither are not played.', [['draw', 1], ['plainRound']]],
    { lights: { theirOdd: 1 }, pic: 'A heap of small vials, cards, charms, and wires on a tavern table, two people with plain swords standing over it.' });

  // ==== THE DROVER ====
  { const P = { each: ['deal [2] damage, and [1] more for each Companion card you have played in this fight (up to [5] more)', [['fieldHit', [2, 'companionsAll', 1, 5]]]], released: ['gain [6] Guard', [['fieldGuard', 6]]], ripe: ['deal [12] damage', [['fieldHit', 12], ['backNext']], ', and this card comes back into your hand at the start of next round'], at: 2 },
      U = Object.assign({}, P, { each: ['deal [3] damage, and [1] more for each Companion card you have played in this fight (up to [6] more)', [['fieldHit', [3, 'companionsAll', 1, 6]]]], ripe: ['deal [16] damage', [['fieldHit', 16], ['backNext']], P.ripe[2]] });
    c('bound', 'tr_herd', 'The Same Herd', 'rite', 1, 1, riteText(P), riteFx(P), [riteText(U), null, riteFields(U)], Object.assign({ bound: { trait: 'The Same Road' }, f: 'Forty-one cattle. He sells every one of them in every town, and walks on with forty-one.', art: 'hound' }, ONE_RITE, riteFields(P)));
    PIC.tr_herd = 'Forty red cattle standing in a circle in the mist, all facing outward, the drover in the middle counting on his fingers.'; }
  ORIGINS.drover = { name: 'The Drover', fig: 'charcoal-burner', line: 'He has driven the same herd down the same road for longer than he can explain.', from: 'the drove road above Kelvern', body: 24, coin: 8,
    attr: { might: 2, finesse: 2, wits: 1, will: 1, presence: 4 }, schools: ['rite', 'company'], own: 'tr_herd', trait: 'The Same Road',
    deck: ['strike', 'strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'hiredspear', 'nr_brock', 'tr_herd'],
    bad: 'Weak against: the first two rounds of a fight, because Order effects need a Companion card first, and a Rite has to stand for some rounds before it is Ripe. Enemies that attack with 2 cards in a round, because any Health an attack takes from you breaks your Rite. This character has Will 1, so there is little Nerve to redraw a bad hand.' };
}

// ------------------------------------------------------------------------------------------------------------------- the enemies
function foes(api) { const { cards, foes } = api, put = (id, K) => { if (cards[id]) throw new Error('card id used twice: ' + id); PIC[id] = K.pic; delete K.pic; cards[id] = K; };
  const E = (id, name, type, of, text, fx, more) => put(id, Object.assign({ id, name, type, kind: /^so_/.test(id) ? 'signature' : 'own', school: 'enemy', enemy: true, of, text, fx }, more));
  const T = (id, name, type, cost, tier, of, text, fx, up, more) => put(id, Object.assign({ id, name, type, cost, tier, kind: 'trophy', school: 'trophy', of, text, fx, up }, said(id) ? { flavour: said(id) } : null, more));
  const wind = (name, n) => `**Wind-up**: next round the enemy plays **${name}**. **Spoil** [${n}].`;

  // ---- What Drinks at the Well: whatever Effort you leave, it drinks ----
  E('so_leave', 'What You Leave', 'trick', 'welldrinker', 'The enemy heals [4] Health for each Effort you have not spent when the round ends. You have that much more Effort next round (up to [3] more).', [['heal', [0, 'unspent', 4]], ['saved', 3]], { pic: 'A well rim at night with a wet grey hand on it, a half-full bucket standing by, its water going down.' });
  E('o_brim', 'Filled to the Brim', 'guard', 'welldrinker', 'The enemy gains [7] Guard. Next round you have [1] more Effort.', [['guard', 7], ['effortNext', 1]], { pic: 'Black water standing a finger above the stone rim of a well without running over.' });
  E('o_swallow', 'The Long Swallow', 'attack', 'welldrinker', 'Deals {a5}, and [4] more for each Effort you have not spent (up to [12] more).', [['hit', [5, 'unspent', 4, 12]]], { pic: 'A throat as wide as a well shaft, seen from above, water spiralling down into it.' });
  E('o_silt', 'Silt', 'attack', 'welldrinker', 'Deals {a3}, and [3] more for each card you have played this round (up to [12] more).', [['hit', [3, 'played', 3, 12]]], { pic: 'Grey mud pouring over the edge of a well and round a man’s boots.' });
  E('o_rises', 'It Comes Up', 'guard', 'welldrinker', wind('Over the Lip', 9) + ' The enemy gains [5] Guard.', [['guard', 5]], { wind: 'o_lip', spoil: 9, pic: 'Something pale climbing a well shaft toward the light, its arms braced on both sides.' });
  E('o_lip', 'Over the Lip', 'attack', 'welldrinker', 'Deals {a14}.', [['hit', 14]], { pic: 'Long wet arms coming over the rim of a well and down on the one who stood there.' });
  T('to_leave', 'What You Leave', 'guard', 1, 1, 'welldrinker', 'Gain {g8} Guard. When this round ends, heal [2] Health for each Effort you have not spent (up to [4]).', [['guard', 8], ['lastly', { unspent: 1 }, [['heal', [0, 'unspent', 2, 4]]]]],
    { text: 'Gain {g10} Guard. When this round ends, heal [3] Health for each Effort you have not spent (up to [6]).', fx: [['guard', 10], ['lastly', { unspent: 1 }, [['heal', [0, 'unspent', 3, 6]]]]] },
    { fits: 'Decks with a small hand or cheap cards, which have Effort left when the round ends.', pic: 'A plain wooden bucket on a dark floor, brim-full, with nobody near it.' });

  // ---- The Tallow-Maker: he wants what you carry ----
  E('so_render', 'Renders It Down', 'attack', 'tallowmaker', 'You may give the enemy [1] Burden from your hand. It leaves your deck for the rest of the run, and each of the enemy’s attacks deals [2] more damage for the rest of the fight. If you give none, the enemy deals {a8}.', [['if', 'renders', [['render'], ['bonus', 2]], [['hit', 8]]]], { pic: 'A broad man in a greasy apron holding out both hands across a vat, wanting to be given something.' });
  E('o_scald', 'Scalding Fat', 'attack', 'tallowmaker', 'Deals {a7}. If you have no Guard left after this attack, a **Dread** is added to your discard pile for this fight.', [['hit', 7], ['if', 'youNoGuard', [['burden', 'dread']]]], { pic: 'A sheet of boiling fat thrown from a pan, catching the light.' });
  E('o_ladle', 'The Ladle', 'attack', 'tallowmaker', 'Deals {a5}. Then the enemy deals {a5} again.', [['hit', 5], ['hit', 5]], { pic: 'A long iron ladle swung like a mace, drops flying from it.' });
  E('o_lid', 'Lid On', 'guard', 'tallowmaker', 'The enemy gains [8] Guard.', [['guard', 8]], { pic: 'The iron lid of a vat held up as a shield, dented, steaming.' });
  E('o_boil', 'Brings It to the Boil', 'guard', 'tallowmaker', wind('Tips the Kettle', 9) + ' The enemy gains [4] Guard.', [['guard', 4]], { wind: 'o_tips', spoil: 9, pic: 'A great vat over a roaring fire, a shape turning over in the fat.' });
  E('o_tips', 'Tips the Kettle', 'attack', 'tallowmaker', 'Deals {a13}, and [3] more for each Burden you have given the enemy in this fight (up to [9] more).', [['hit', [13, 'rendered', 3, 9]]], { pic: 'A vat going over on its hook, a wave of fat running across a yard toward you.' });
  T('to_render', 'Renders It Down', 'trick', 1, 2, 'tallowmaker', '**Once in a fight**. Set aside a **Burden** from your hand until the fight ends. For the rest of the fight, each of your attacks deals [2] more damage.', [['spend', 'burden', [['power', 'edge', 2]]]],
    { text: '**Once in a fight**. Set aside a **Burden** from your hand until the fight ends. For the rest of the fight, each of your attacks deals [3] more damage.', fx: [['spend', 'burden', [['power', 'edge', 3]]]] },
    { traits: ['once'], needs: { burdensHand: 1 }, needsText: 'There is no Burden in your hand.', fits: 'Any deck that carries Burdens, and the ones that put Dread into it themselves.', pic: 'A single thick yellow candle on a dish, the shape of a face just showing in the wax.' });

  // ---- The Second Shadow: it does what you did ----
  E('so_did', 'What You Did', 'attack', 'secondshadow', 'Deals {a3}, and as much more as your last card this round dealt (up to [10] more). If that card gave Guard, the enemy gains as much next round (up to [10]). If it did neither, you gain [2] **Hex**.', [['hit', [3, 'mirror', 1, 10]], ['mirrorGuard', 10], ['if', 'mirrorNone', [['hex', 2]]]], { pic: 'A fighter’s shadow on a wall in the middle of the same stroke, but the shadow is facing the fighter.' });
  E('o_heel', 'At Your Heel', 'attack', 'secondshadow', 'Deals {a5}. You gain [1] **Hex**.', [['hit', 5], ['hex', 1]], { pic: 'A second shadow joined to a walking man’s heel, bent the wrong way against the light.' });
  E('o_thin', 'Thin at Noon', 'guard', 'secondshadow', 'The enemy gains [6] Guard. You are **Crowded** (next round you draw [1] card fewer).', [['guard', 6], ['drawNext', -1]], { pic: 'A shadow drawn down to a dark line under a man’s feet at midday, his sword going into bare ground.' });
  E('o_length', 'It Lengthens', 'guard', 'secondshadow', wind('Twice as Long', 10) + ' The enemy gains [5] Guard.', [['guard', 5]], { wind: 'o_twice', spoil: 10, pic: 'Evening light and one shadow stretching over a whole field, longer than the others.' });
  E('o_twice', 'Twice as Long', 'attack', 'secondshadow', 'Deals {a6}, and [2] times as much more as the last card you played this round dealt (up to [16] more).', [['hit', [6, 'mirror', 2, 16]]], { pic: 'A huge shadow standing up off the ground with a sword twice the length of a man.' });
  T('to_did', 'What You Did', 'attack', 1, 2, 'secondshadow', 'Deal {a6}, and as much more as the last card you played this round dealt (up to [10] more).', [['hit', [6, 'mirror', 1, 10]]],
    { text: 'Deal {a6}, and as much more as the last card you played this round dealt (up to [16] more).', fx: [['hit', [6, 'mirror', 1, 16]]] },
    { fits: 'The Headsman’s Trade and any deck with one large attack: play the large one first.', pic: 'One sword stroke and behind it the same stroke again in black.' });

  // ---- The Stone That Is Counted: every third card ----
  E('so_lean', 'It Leans', 'attack', 'countedstone', 'Deals {a7}. If the count stands at [2] when the round ends, the enemy deals {a13} instead.', [['if', { tally: 2 }, [['hit', 13]], [['hit', 7]]]], { pic: 'A tall standing stone tilting over a small armed figure, the turf tearing at its foot.' });
  E('o_drops', 'Chips Fly', 'attack', 'countedstone', 'Deals {a4}. Then the enemy deals {a4} again.', [['hit', 4], ['hit', 4]], { pic: 'Sharp flakes bursting from a stone where a blade has struck it.' });
  E('o_recount', 'Counted Again', 'guard', 'countedstone', 'The enemy gains [7] Guard. When the round ends, the count goes back to [0].', [['guard', 7], ['recount']], { pic: 'A finger tracing rows of tally marks on a stone and going back to the first.' });
  E('o_moss', 'Moss on Both Sides', 'guard', 'countedstone', 'The enemy gains [6] Guard. The enemy heals [3] Health.', [['guard', 6], ['heal', 3]], { pic: 'Moss closing over fresh cuts in a stone.' });
  E('o_rocks', 'Rocks in Its Bed', 'guard', 'countedstone', wind('Comes Down', 7) + ' The enemy gains [4] Guard.', [['guard', 4]], { wind: 'o_topple', spoil: 7, pic: 'A standing stone rocking in its socket, daylight showing under one edge.' });
  E('o_topple', 'Comes Down', 'attack', 'countedstone', 'Deals {a15}.', [['hit', 15]], { pic: 'A standing stone falling flat, dust jumping from the ground all round it.' });
  T('to_lean', 'It Leans', 'attack', 1, 1, 'countedstone', 'Deal {a7}. If this is the third card you play this round, deal {a18} instead.', [['if', 'thirdPlay', [['hit', 18]], [['hit', 7]]]],
    { text: 'Deal {a9}. If this is the third card you play this round, deal {a23} instead.', fx: [['if', 'thirdPlay', [['hit', 23]], [['hit', 9]]]] },
    { conditional: true, fits: 'Any deck that plays 3 cards in most rounds.', pic: 'Three small stones in a row on a wall, the third a little larger than the others.' });

  // ---- The Bride at the Crossroads: one of two, and the other comes back ----
  E('so_ring', 'The Ring', 'curse', 'crossbride', 'You gain [3] **Hex**.', [['hex', 3]], { up: { text: 'You gain [4] **Hex**.', fx: [['hex', 4]] }, pic: 'A thin gold ring held out on a grey palm at a crossroads at night.' });
  E('o_wreath', 'The Wreath', 'attack', 'crossbride', 'Deals {a9}.', [['hit', 9]], { up: { text: 'Deals {a13}.', fx: [['hit', 13]] }, pic: 'A wreath of dead flowers swung like a hook, thorns outward.' });
  E('o_cup', 'The Loving Cup', 'attack', 'crossbride', 'Deals {a4}. The enemy heals [7] Health.', [['hit', 4], ['heal', 7]], { up: { text: 'Deals {a7}. The enemy heals [12] Health.', fx: [['hit', 7], ['heal', 12]] }, pic: 'A two-handled cup held to a veil, something dark running down the outside.' });
  E('o_dance', 'One Dance', 'attack', 'crossbride', 'Deals {a4}. Then the enemy deals {a4} again.', [['hit', 4], ['hit', 4]], { up: { text: 'Deals {a4}. Then the enemy deals {a4} [2] times more.', fx: [['hit', 4], ['hit', 4], ['hit', 4]] }, pic: 'A bride turning a frightened man round and round in the mud where four roads meet.' });
  E('o_dowry', 'The Dowry', 'curse', 'crossbride', 'You are **Crowded** (next round you draw [1] card fewer). A **Dread** is added to your discard pile for this fight.', [['drawNext', -1], ['burden', 'dread']], { up: { text: 'Next round you draw [2] cards fewer. A **Dread** is added to your discard pile for this fight.', fx: [['drawNext', -2], ['burden', 'dread']] }, pic: 'A small open chest on a milestone with nothing in it but folded linen and soil.' });
  E('o_veil', 'Behind the Veil', 'guard', 'crossbride', 'The enemy gains [8] Guard.', [['guard', 8]], { pic: 'A long grey veil blowing across a crossroads, nobody clearly behind it.' });
  E('o_train', 'The Train in the Mud', 'attack', 'crossbride', 'The enemy gains [4] Guard. Deals {a6}.', [['guard', 4], ['hit', 6]], { pic: 'The heavy muddy train of a wedding dress sweeping a man off his feet.' });
  T('to_ring', 'The Ring', 'curse', 1, 2, 'crossbride', 'The enemy gains {h3} **Hex**. The enemy gains [3] more **Hex** at the start of next round if you do not attack this round.', [['hex', 3], ['lastly', 'noAttack', [['later', 1, [['hexFlat', 3]]]]]],
    { text: 'The enemy gains {h4} **Hex**. The enemy gains [4] more **Hex** at the start of next round if you do not attack this round.', fx: [['hex', 4], ['lastly', 'noAttack', [['later', 1, [['hexFlat', 4]]]]]] },
    { fits: 'The Hexen School, The Wall, and any deck that has rounds without an attack.', pic: 'A thin gold ring lying in an open purse among copper coins.' });

  // ---- The Door in the Field: the longer you stand there, the further it opens ----
  E('so_draught', 'The Draught', 'attack', 'fielddoor', 'Deals {a5}, and [2] more for each step the door stands open (up to [14] more).', [['hit', [5, 'ajar', 2, 14]]], { pic: 'A plain door standing alone in a stubble field, a hand’s breadth open, straw blowing out of the gap.' });
  E('o_edge', 'A Hand Round the Edge', 'attack', 'fielddoor', '**Reads you**. Deals {a6}. The leftmost card still in your hand when the round ends is set aside until the fight ends.', [['hit', 6], ['grab']], { pic: 'Long fingers curling round the edge of a door from the dark side.' });
  E('o_knock', 'Knocks from Inside', 'curse', 'fielddoor', 'You gain [2] **Hex**. The door opens [1] step further.', [['hex', 2], ['ajar', 1]], { pic: 'A wooden door in a field shaking on its hinges, dust jumping from the panels.' });
  E('o_hinge', 'The Hinges Hold', 'guard', 'fielddoor', 'The enemy gains [10] Guard.', [['guard', 10]], { pic: 'Heavy iron hinges fixed to nothing, hung in the air.' });
  E('o_behind', 'Something Behind It', 'guard', 'fielddoor', wind('It Comes Through', 11) + ' The enemy gains [6] Guard.', [['guard', 6]], { wind: 'o_comes', spoil: 11, pic: 'The gap of a door seen close, and in the dark behind it a much darker shape.' });
  E('o_comes', 'It Comes Through', 'attack', 'fielddoor', 'Deals {a16}. You gain [1] **Hex**.', [['hit', 16], ['hex', 1]], { pic: 'A field door thrown wide and a black mass bursting out of it over the furrows.' });
  T('to_draught', 'The Draught', 'attack', 1, 2, 'fielddoor', 'Deal {a5}, and [2] more for each round of this fight, this one included (up to [14] more).', [['hit', [5, 'round', 2, 14]]],
    { text: 'Deal {a5}, and [3] more for each round of this fight, this one included (up to [21] more).', fx: [['hit', [5, 'round', 3, 21]]] },
    { fits: 'The Wall and The Stone Rite: decks whose fights last 5 rounds or longer.', pic: 'An iron door handle lying in a furrow, frost round it in high summer.' });

  // ---- The Mill That Grinds at Night: four cards in a circle, and you turn it ----
  E('so_runner', 'The Runner Stone', 'attack', 'nightmill', 'Deals {a10}, and [2] more for each time the wheel has gone all the way round (up to [6] more).', [['hit', [10, 'wheeled', 2, 6]]], { pic: 'A huge millstone turning by itself in the dark, sparks at its edge.' });
  E('o_sacks', 'Fills the Sacks', 'trick', 'nightmill', 'The enemy heals [9] Health.', [['heal', 9]], { pic: 'Sacks standing in a row under a chute, filling with no miller near.' });
  E('o_flour', 'Black Flour', 'curse', 'nightmill', 'You gain [3] **Hex**. You are **Crowded** (next round you draw [1] card fewer).', [['hex', 3], ['drawNext', -1]], { pic: 'Black dust pouring from a mill chute and hanging in the air of the room.' });
  E('o_still', 'The Wheel Stands', 'trick', 'nightmill', 'Next round you draw [1] more card.', [['drawNext', 1]], { pic: 'A mill wheel standing still in moving water, everything quiet.' });
  E('o_grind', 'What Was Under It', 'attack', 'nightmill', 'Deals {a6}.', [['hit', 6]], { pic: 'Splinters and small bones thrown out between two turning millstones.' });
  E('o_race', 'The Mill-Race', 'guard', 'nightmill', 'The enemy gains [9] Guard. The wheel has turned [1] step further this round.', [['guard', 9]], { turns: 1, pic: 'Black water rushing down a wooden channel onto a wheel at night.' });
  E('o_hopper', 'The Hopper', 'attack', 'nightmill', 'Deals {a3}. Then the enemy deals {a3} again.', [['hit', 3], ['hit', 3]], { pic: 'A hopper shaking stones instead of grain down on the one below.' });
  E('o_axle', 'The Axle Groans', 'guard', 'nightmill', wind('The Beam Comes Round', 12) + ' The enemy gains [6] Guard.', [['guard', 6]], { wind: 'o_beam', spoil: 12, pic: 'An oak axle as thick as a man bending under a load, dust falling from its bearings.' });
  E('o_beam', 'The Beam Comes Round', 'attack', 'nightmill', 'Deals {a17}.', [['hit', 17]], { pic: 'A great wooden beam sweeping round a mill floor at the height of a man’s chest.' });
  T('to_runner', 'The Runner Stone', 'attack', 2, 2, 'nightmill', 'Deal {a14}, and [1] more for each card you have played in this fight (up to [16] more).', [['hit', [14, 'tallyAll', 1, 16]]],
    { text: 'Deal {a18}, and [1] more for each card you have played in this fight (up to [20] more).', fx: [['hit', [18, 'tallyAll', 1, 20]]] },
    { fits: 'A Thousand Cuts, and any deck that plays 4 cards or more in a round.', pic: 'A millstone rolling downhill at speed, a road and small figures below.' });

  // ---- The One Who Lends Names: he buys what you are ----
  E('so_price', 'Names a Price', 'trick', 'namelender', 'You may sell [2] points of one of your attributes to the enemy for coin. You get the points back when the fight ends. For each sale, each of the enemy’s attacks deals [1] more damage for the rest of the fight.', [['buyName']], { pic: 'A well-dressed man of no particular age counting coin across a table, a blank paper before him.' });
  E('so_signs', 'Signs for You', 'attack', 'namelender', 'Deals {a10}, and [4] more for each sale you have made in this fight (up to [12] more).', [['hit', [10, 'sold', 4, 12]]], { pic: 'A pen writing a name by itself on a long paper, the ink going through into the table like a cut.' });
  E('o_another', 'In Another’s Name', 'guard', 'namelender', 'The enemy gains [8] Guard, and [3] more for each sale you have made in this fight (up to [9] more).', [['guard', [8, 'sold', 3, 9]]], { pic: 'A man lifting a borrowed face like a shield, his own turned away.' });
  E('o_nobody', 'Nobody by That Name', 'attack', 'namelender', '**Reads you**. Deals {a7}. The leftmost card still in your hand when the round ends is set aside until the fight ends.', [['hit', 7], ['grab']], { pic: 'A door being shut on somebody by a servant who shakes his head.' });
  E('o_pen', 'Wets the Pen', 'guard', 'namelender', wind('Reads the Deed Aloud', 12) + ' The enemy gains [7] Guard.', [['guard', 7]], { wind: 'o_deed', spoil: 12, pic: 'A long tongue touching the nib of a pen, small eyes watching over it.' });
  E('o_deed', 'Reads the Deed Aloud', 'attack', 'namelender', 'Deals {a16}. You gain [1] **Hex** for each sale you have made in this fight.', [['hit', 16], ['if', { sold: 1 }, [['hex', [0, 'sold', 1]]]]], { pic: 'A paper unrolled across a hall while the one named in it falls to his knees.' });
  E('o_term', 'The Term Is Up', 'curse', 'namelender', 'You lose [2] Health, and [2] more for each sale you have made in this fight. Guard does not block this loss.', [['lose', [2, 'sold', 2]]], { pic: 'A small bell being rung over a page of names, half of them going pale.' });
  T('to_price', 'Names a Price', 'trick', 1, 3, 'namelender', '**Once in a fight**. For the rest of the fight, you draw [1] card fewer each round, your attacks deal [3] more damage, and your Guard cards give [3] more Guard.', [['power', 'handMore', -1], ['power', 'edge', 3], ['power', 'guardMore', 3]],
    { text: '**Once in a fight**. For the rest of the fight, you draw [1] card fewer each round, your attacks deal [4] more damage, and your Guard cards give [4] more Guard.', fx: [['power', 'handMore', -1], ['power', 'edge', 4], ['power', 'guardMore', 4]] },
    { traits: ['once'], stands: 'fight', fits: 'Decks of few, strong cards: The Headsman’s Trade, The Wall, The Oathbound Hand.', pic: 'A single sheet of paper with one name at the top and a blank below, held down by three coins.' });
  T('to_signs', 'Signs for You', 'attack', 2, 3, 'namelender', 'Deal {a13}, and [3] more for each point of your highest attribute (up to [21] more).', [['hit', [13, 'bestAttr', 3, 21]]],
    { text: 'Deal {a16}, and [3] more for each point of your highest attribute (up to [27] more).', fx: [['hit', [16, 'bestAttr', 3, 27]]] },
    { fits: 'Characters with one high attribute, whichever it is.', pic: 'A hand in a black glove signing with a sword point on a door.' });

  const KNOWN = 'The cards it has shown. After one fight, every card and the order of its rounds.', base = { pace: 1, hand: [], mind: 'cycle', grow: 1, deck: [], adds: [], from: 0, knownAfter: KNOWN, origin: 'design/EXPANSION-3.md' };
  const F = (id, o) => { foes[id] = Object.assign({}, base, o); };
  F('welldrinker', { name: 'What Drinks at the Well', stage: 1, role: 'ordinary', fig: 'drowned-man', odd: 'well', line: 'The village has stopped using this well. Something in it is still thirsty.',
    habit: 'What You Leave is played in most rounds: the enemy heals 4 Health for each Effort you have not spent, and you have that much more Effort next round. Silt grows with each card you have played in the round.',
    twist: 'An enemy at full Health cannot heal, so what you save in the first round costs nothing. Save in a round with Silt, which grows with your cards, and spend it all in a round with The Long Swallow, which grows with the Effort you leave.',
    plays: 'The enemy plays 2 or 3 cards each round. In three rounds out of four, What You Leave is one of them. The enemy does not break.',
    body: [38, 7], breakAt: 0, natures: [], plain: 'o_silt', signature: 'so_leave', trophy: 'to_leave', signatures: [['so_leave', 'to_leave']], schools: { draws: ['quick', 'heavy', 'company'], punishes: ['nerve', 'tempo'] },
    teaches: 'What an Effort is worth, now or a round later.', scaling: 'Health 38, and 7 more a level. Every attack 1 heavier a level. What it heals for each Effort does not grow.',
    spoils: { slain: 'Coin from the bottom of the well.', broken: 'It does not break.' }, end: { slain: 'It sinks back into the well and does not come up again.' }, offer: { chance: 1, risk: 'None. It is on the table every round.' }, });
  F('tallowmaker', { name: 'The Tallow-Maker', stage: 2, role: 'ordinary', fig: 'bruiser', odd: 'fat', line: 'He boils down whatever people give him, and he wants something from you.',
    habit: 'Renders It Down asks for a Burden from your hand. The Burden leaves your deck for good, and each of his attacks deals 2 more damage for the rest of the fight. If you give none, he deals 8 damage. Scalding Fat adds a Dread if you have no Guard left after it.',
    twist: 'You can get rid of a Burden here, for the price of a harder fight. The price is small when he is nearly beaten.',
    plays: 'The enemy plays 2 cards each round, and 3 later on. He asks for a Burden in 2 of 4 rounds.',
    body: [42, 7], breakAt: 12, natures: [], plain: 'o_ladle', signature: 'so_render', trophy: 'to_render', signatures: [['so_render', 'to_render']], schools: { draws: ['fear', 'bleed'], punishes: ['quick', 'oath'] },
    teaches: 'To choose the round in which you get rid of a Burden.', scaling: 'Health 42, and 7 more a level. Every attack 1 heavier a level. He breaks at 12 Health, and at more with each level.',
    spoils: { slain: 'Coin from his box.', broken: 'He leaves the box behind.' }, end: { slain: 'The Tallow-Maker is dead. The fire under the vat goes out.', broke: 'The Tallow-Maker runs and leaves the vat.' }, offer: { chance: .5, risk: 'A Burden must be in your hand.' }, });
  F('secondshadow', { name: 'The Second Shadow', stage: 3, role: 'ordinary', fig: 'lantern-ghost', odd: 'shadow', line: 'You have two shadows today. The second one draws a sword.',
    habit: 'What You Did repeats the last card you played this round: it deals as much damage as that card dealt, or gives the enemy as much Guard next round, or gives you 2 Hex if that card did neither. Twice as Long deals 2 times as much.',
    twist: 'Play your strongest attack first and end the round with a weak card. The screen shows what the enemy will repeat.',
    plays: 'The enemy plays 2 cards each round, and 3 later on. What You Did is among them in most rounds. The enemy does not break.',
    body: [36, 6], breakAt: 0, natures: ['bodiless'], plain: 'o_heel', signature: 'so_did', trophy: 'to_did', signatures: [['so_did', 'to_did']], schools: { draws: ['loft', 'counter'], punishes: ['heavy', 'curse'] },
    teaches: 'To choose the last card of a round.', scaling: 'Health 36, and 6 more a level. Every attack 1 heavier a level.',
    spoils: { slain: 'An Uncommon card.', broken: 'It does not break.' }, end: { slain: 'The second shadow lies flat again and fades.' }, offer: { chance: 1, risk: 'It repeats your own card.' }, });
  F('countedstone', { name: 'The Stone That Is Counted', stage: 1, role: 'ordinary', fig: null, odd: 'counted', line: 'There is one stone too many in this ring. It moves when you come close.',
    habit: 'Only every third card you play can make the enemy lose Health or Guard. The count goes on from round to round. It Leans deals more damage if the count stands at 2 when the round ends. Counted Again puts the count back to 0.',
    twist: 'Play two small cards and then the large one. Hex, a Rite, and an Ally work when the round ends and are not cards you play, so the count does not stop them.',
    plays: 'The enemy plays 2 cards each round, in a fixed order of 4 rounds. The enemy does not break. Cards that Stall or weaken do nothing to it.',
    body: [24, 5], breakAt: 0, natures: ['dead', 'mindless'], plain: 'so_lean', signature: 'so_lean', trophy: 'to_lean', signatures: [['so_lean', 'to_lean']], schools: { draws: ['quick', 'rite', 'curse'], punishes: ['heavy', 'bleed'] },
    teaches: 'The order of your cards, and their number.', scaling: 'Health 24, and 5 more a level. Every attack 1 heavier a level.',
    spoils: { slain: 'Coin that was left at its foot.', broken: 'It does not break.' }, end: { slain: 'The stone falls over and stays down.' }, offer: { chance: 1, risk: 'None. End the round with the count below 2.' }, });
  F('crossbride', { name: 'The Bride at the Crossroads', stage: 3, role: 'ordinary', fig: 'grave-bride', odd: 'bride', line: 'She waits at the crossroads in a wedding dress. She has been dead for a long time.',
    habit: 'Each round two cards lie before you, and you choose which of them she plays. She plays the other one next round in its upgraded form, and you cannot refuse it then.',
    twist: 'You take a small harm now or a larger one next round. If you refuse an attack, keep Guard for the next round.',
    plays: 'Besides the card you choose and the card you refused the round before, the enemy plays 1 card of her own, and 2 later on. The pairs come in a fixed order. The enemy does not break.',
    offers: [['o_wreath', 'so_ring'], ['o_cup', 'o_dance'], ['o_dowry', 'o_wreath'], ['o_dance', 'so_ring'], ['o_cup', 'o_dowry']],
    body: [32, 6], breakAt: 0, natures: ['fearless'], plain: 'o_train', signature: 'so_ring', trophy: 'to_ring', signatures: [['so_ring', 'to_ring']], schools: { draws: ['tempo', 'counter'], punishes: ['nerve', 'blood'] },
    teaches: 'To choose between a small harm now and a larger one later.', scaling: 'Health 32, and 6 more a level. Every attack 1 heavier a level.',
    spoils: { slain: 'An Uncommon card.', broken: 'She does not break.' }, end: { slain: 'The dress falls empty on the road.' }, offer: { chance: .5, risk: 'The Ring must have been played.' }, });
  F('fielddoor', { name: 'The Door in the Field', stage: 2, role: 'gatekeeper', fig: null, odd: 'door', line: 'A door stands in the open field without a house. It is opening.',
    habit: 'The door opens one step further each round, and one step more when Knocks from Inside is played. The Draught deals 2 more damage for each step. You can go through the door at any time in your turn: the fight ends without pay, and you stand somewhere else.',
    twist: 'The screen says where the door leads now. The further it stands open, the further away that is. Every round makes the enemy stronger.',
    plays: 'The enemy plays 2 cards each round, and 3 later on. The enemy does not break. Cards that Stall or weaken do nothing to it.',
    body: [44, 8], breakAt: 0, natures: ['dead', 'mindless'], plain: 'o_edge', signature: 'so_draught', trophy: 'to_draught', signatures: [['so_draught', 'to_draught']], schools: { draws: ['heavy', 'quick'], punishes: ['counter', 'rite'] },
    teaches: 'That a fight can also be a way to another place.', scaling: 'Health 44, and 8 more a level. Every attack 1 heavier a level.',
    spoils: { slain: 'Coin and an Uncommon card.', broken: 'It does not break.' }, end: { slain: 'The door falls shut, and then it falls over. There is only field behind it.' }, offer: { chance: 1, risk: 'None. It plays The Draught in the first round.' }, });
  F('nightmill', { name: 'The Mill That Grinds at Night', stage: 3, role: 'gatekeeper', fig: null, odd: 'mill', line: 'The miller is dead and the stream is dry. The mill still runs every night.',
    habit: 'Four cards lie on the wheel, always in the same circle: The Runner Stone, Fills the Sacks, Black Flour, The Wheel Stands. One of them is played each round. At the start of a round the wheel turns one step, and every card you play turns it one step further.',
    twist: 'Count your cards, and stop where the wheel does the least harm. The Mill-Race turns the wheel one step further, so the number changes from round to round.',
    plays: 'The enemy plays 1 or 2 cards of its own each round, and the card at which the wheel stops. The enemy does not break. Cards that Stall or weaken do nothing to it.',
    wheel: ['so_runner', 'o_sacks', 'o_flour', 'o_still'],
    body: [48, 9], breakAt: 0, natures: ['dead', 'mindless'], plain: 'o_grind', signature: 'so_runner', trophy: 'to_runner', signatures: [['so_runner', 'to_runner']], schools: { draws: ['nerve', 'heavy'], punishes: ['quick'] },
    teaches: 'That the number of your cards is a choice.', scaling: 'Health 48, and 9 more a level. Every attack 1 heavier a level.',
    spoils: { slain: 'Coin and a Rare card.', broken: 'It does not break.' }, end: { slain: 'The wheel stops. The mill is quiet.' }, offer: { chance: .5, risk: 'The Runner Stone must be the card at which the wheel stops.' }, });
  F('namelender', { name: 'The One Who Lends Names', stage: 3, role: 'boss', fig: 'magistrate', odd: 'names', line: 'He buys a part of you for the length of a fight, and he pays well.',
    habit: 'In every third round Names a Price is played: you may sell 2 points of one of your attributes for coin. You get the points back after the fight. For each sale his attacks deal 1 more damage, and Signs for You, In Another’s Name, and The Term Is Up grow.',
    twist: 'You keep the coin whether you win or let him go. One sale is a good trade for a strong deck. Three sales make the last rounds very hard.',
    plays: 'The enemy plays 2 cards each round, and 3 in some. At half Health or less the enemy goes over to a harder order and each of his attacks deals 2 more damage.',
    body: [58, 10], breakAt: 12, natures: [], plain: 'o_nobody', signature: 'so_signs', trophy: 'to_signs', signatures: [['so_signs', 'to_signs'], ['so_price', 'to_price']], turnAt: .5, turnLine: 'He turns the paper over. There is a second page.', turnFx: [['bonus', 2]], schools: { draws: ['fear', 'curse', 'heavy'], punishes: ['blood', 'foul'] },
    teaches: 'To weigh coin against the strength of your cards.', scaling: 'Health 58, and 10 more a level. Every attack 1 heavier a level. He pays more with each level.',
    spoils: { slain: 'Coin and a Rare card.', broken: 'He pays you to let him go.' }, end: { slain: 'He is dead. Nobody knows his own name.', broke: 'He bows and leaves.' }, offer: { chance: 1, risk: 'None. He names a price in the first round.' }, });
}

// ------------------------------------------------------------------------------------------------------------------- what they play
function scripts({ s }) {
  s('welldrinker', { turn: ['so_leave o_silt', 'so_leave o_swallow', 'so_leave o_silt o_brim', 'o_swallow o_rises'], more: 'o_silt brace o_brim' });   /* DECKS */ // WHATEVER YOU LEAVE. What you save, it drinks as well
  s('countedstone', { turn: ['so_lean o_moss', 'o_drops o_recount', 'so_lean o_rocks', 'o_drops o_moss'], more: 'o_drops o_moss e_wishill' });   // ONE, TWO, THREE. A deck of small cards has the count in its hand; one great blow must wait its turn
  s('tallowmaker', { turn: ['so_render brace', 'o_scald o_lid', 'o_boil so_render', 'o_ladle o_lid +o_scald'], more: 'o_scald brace o_lid' });   /* DECKS */ // WHAT YOU CARRY. He asks every second round, and what you gave him comes back out of the kettle
  s('secondshadow', { turn: ['so_did o_heel', 'so_did o_thin', 'o_heel o_length', 'so_did o_thin +o_heel'], late: { from: 8, rows: ['so_did o_heel o_thin', 'so_did o_length o_heel', 'so_did o_heel e_wishill'] }, more: 'o_heel o_thin e_wishill' });   // THE LAST CARD. The great blow first, and something small after it
  s('crossbride', { turn: ['o_veil', 'brace', 'o_veil +o_train'], more: 'brace o_train' });   // THIS OR THAT. The two cards of the round lie beside this row (fight.js, EXPANSION 3C)
  s('fielddoor', { turn: ['so_draught o_hinge', 'o_edge o_knock', 'so_draught o_behind', 'o_edge o_knock +o_hinge'], late: { from: 8, rows: ['so_draught o_edge o_hinge', 'so_draught o_knock o_behind', 'so_draught o_edge o_knock'] }, more: 'o_edge o_hinge e_chill' });   /* DECKS */ // ONE STEP FURTHER. It is weak while it is nearly shut
  s('nightmill', { turn: ['o_grind', 'o_hopper o_race', 'o_axle o_grind', 'o_hopper o_race'], late: { from: 8, rows: ['o_axle o_hopper', 'o_grind o_race', 'o_hopper brace'] }, more: 'brace o_still o_grind' });   // HOW MANY CARDS. The card of the wheel lies beside this row
  s('namelender', { turn: ['so_price o_another o_nobody', 'so_signs brace', 'o_pen o_nobody', 'so_price so_signs o_another', 'o_nobody o_term j4_names', 'o_pen strike'], hurt: ['so_price so_signs o_another', 'so_signs j4_names', 'o_pen o_nobody o_term', 'so_signs o_another brace'], late: { from: 9, rows: ['so_price so_signs o_term', 'o_pen o_nobody o_another', 'so_signs strike o_term'] }, more: 'brace o_another o_nobody' });   /* DECKS */ // A FAIR PRICE. Each sale is a good trade until the bill comes. Both names stand in the wax, and whoever has paid in blood is written down deeper
}
function tempers({ t }) {
  t('tallowmaker', 'bargains', 'gear', ['o_ladle brace', 'so_render o_lid']);
  t('namelender', 'bargains', 'favour', ['o_nobody o_another', 'so_signs brace', 'o_nobody o_term']);   // he knows somebody in every court
}

// ------------------------------------------------------------------------------------------------------------------- what they say
function voices(api) { const { FOES, HEROES } = api;
  Object.assign(FOES, {
    welldrinker: { nature: 'uncanny', pool: false,
      start: ['*A wet hand comes over the rim of the well.*', '*Something drinks at the bottom of the well.*'], hurt: ['*It sinks a little, and comes up again.*'], blow: ['*It swallows.*'],
      low: ['*It leans over you.*'], dies: ['*It lets go of the rim and falls.*'], wins: ['*It goes back down the well.*'] },
    tallowmaker: { nature: 'living',
      start: ['What have you got for the vat?', 'Give me something you do not need.'], hurt: ['Careful with the vat!', 'That will cost you.'],
      blow: ['Hot, is it?', 'Stand still.'], low: ['You will go in as well.', 'Nearly done with you.'],
      breaks: ['Take the box! Leave me the vat.', 'All right, all right. I am going.'], dies: ['Mind the fire.', 'My vat...'], wins: ['Into the vat with you.', 'That was easy.'] },
    secondshadow: { nature: 'uncanny', pool: false,
      start: ['*Your second shadow stands up.*', '*It draws the same weapon as you.*'], hurt: ['*It holds its side, as you would.*'], blow: ['*It copies your stance.*'],
      low: ['*It stands over you.*'], dies: ['*It falls flat on the ground and fades.*'], wins: ['*It walks away in your boots.*'] },
    countedstone: { nature: 'uncanny', pool: false,
      start: ['*The stone turns toward you.*', '*The stone is closer than it was.*'], hurt: ['*A crack runs up the stone.*'], blow: ['*It rocks back into its place.*'],
      low: ['*It leans further.*'], dies: ['*It falls apart.*'], wins: ['*The stone stands still again.*'] },
    crossbride: { nature: 'uncanny',
      start: ['Is it you? You are late.', 'Choose one. You have to choose.'], hurt: ['My dress!', 'You will pay for that.'],
      blow: ['You chose that.', 'I waited long enough.'], low: ['Stay. It is nearly over.', 'Lie down here with me.'],
      dies: ['Tell him I was here.', 'He never came.'], wins: ['It was not you either.', 'I will wait for the next one.'] },
    fielddoor: { nature: 'uncanny',
      start: ['*The door opens a hand’s breadth.*', '*Something behind the door has heard you.*'], hurt: ['*The wood splits.*', '*The door slams shut and opens again.*'],
      blow: ['*The door swings back.*', '*Something laughs behind the door.*'], low: ['*The door stands wide open.*'],
      dies: ['*The door falls over.*'], wins: ['*The door closes behind you.*'] },
    nightmill: { nature: 'uncanny',
      start: ['*The wheel turns, and there is no water.*', '*A light comes on in the mill. Nobody is inside.*', '*On one side it grinds flour, on another salt.*'], hurt: ['*A tooth breaks off the gear.*', '*The stones shriek and grind on.*'],
      blow: ['*Dust falls from the beams.*', '*The wheel does not slow down.*'], low: ['*The hopper opens above you.*'],
      dies: ['*The wheel stops.*'], wins: ['*The mill grinds on.*'] },
    namelender: { nature: 'uncanny',
      start: ['I am buying. What will you sell?', 'I pay in coin, and I pay at once.'], hurt: ['Careful. That one was borrowed.', 'You are bad for business.'],
      blow: ['I bought that from you.', 'You sold it. Do not complain.'], low: ['You have little left to sell.', 'I can wait.'],
      breaks: ['Enough. I will pay you to stop.', 'Let us end this here.'], dies: ['Which name will you put on the stone?', 'I had a name once.'], wins: ['Your name is mine now.', 'I will take the rest as well.'] },
  });
  HEROES.drover = {
    start: ['Mind the herd.', 'We are only passing through.', 'May it be no less fair to you than to me.', 'Stand aside. They do not stop once they are walking.', 'I have met you before. Or your grandfather.'],
    hurt: ['I have been kicked harder.', 'That one hurt.', 'Now you have upset the cattle.', 'It does not matter. I always get up again.'],
    blow: ['Move along!', 'Good beasts.', 'Off the road!', 'I use the same stick on the bull.'],
    wins: ['Count them. All there.', 'On we go.', 'None missing. There never is.', 'I have buried people here before.'],
    dies: ['Somebody look after the herd.', 'I only wanted to get there.', 'They will walk on without me.', 'At last. I will sit down for a moment.'] };
}

const api = { cards, foes, scripts, tempers, voices, PIC, IDS, QUOTES };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Expansion3c = api;
})(typeof self !== 'undefined' ? self : this);
