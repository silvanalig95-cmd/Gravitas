// Gravitas — the fourth expansion, part 4B (design/EXPANSION-4.md): 36 cards of two schools, two for each of eighteen pairs that had none, 24 cards without a school, and the
// repair of fourteen older cards.
//   design/cards/cards.js   require('./expansion-4b.js').cards(...)   the cards, and after them .repairs(...)
// The rules of the six new effects are in play/game/fight.js under "EXPANSION 4B", their words in play/game/EFFECTS.md ("Expansion 4, part B"). The tests: play/game/x4b.test.js.
//   PIC   for each card one line on what its picture shows (the whole prompts: art/studio/data/prompts/x4b.json)
// Which pairs, and why these: every character owns two schools, and those pairs had their cards already. What was missing is always "one of mine and a third one": the school a campaign
// opens to you, or the one your draft in the Gauntlet grows into. The eighteen are the pairs that the most characters can reach, and among them those whose rules have something to say
// to each other. Oath and Foul are left out for good (a Foul card breaks your Oaths).
// New fields: pays (an Ally: it loses the Health your own cards cost you) · lasts.gone (what a card in play does each time a card of yours is set aside).
(function (root) { 'use strict';
const FIELDS = ['pays'], PIC = {}, CARDS = [];

// Lines from real works, lightly modernised: { text as the game shows it, original, source }. They are the flavour of the cards with that id
const SRC = { N: 'The Story of Burnt Njal, tr. George Webbe Dasent (Project Gutenberg 597)', G: 'Tales from the Gesta Romanorum, tr. Charles Swan (Project Gutenberg 58655)', I: 'Jón Árnason, Icelandic Legends, tr. G. E. J. Powell and Eiríkur Magnússon', D: 'Robert Chambers, Domestic Annals of Scotland, vol. 2 (Project Gutenberg 73695)',
  M: 'French Mediaeval Romances from the Lays of Marie de France, tr. Eugene Mason (Project Gutenberg 11417)', C: 'The Chronicles of Crime, or The New Newgate Calendar, vol. 1 (Project Gutenberg 46585)', E: 'The Poetic Edda, tr. Henry Adams Bellows (Project Gutenberg 73533)', B: 'Grimms’ Fairy Tales, tr. Edgar Taylor and Marian Edwardes (Project Gutenberg 2591)',
  V: 'Corpus Poeticum Boreale, vol. I, tr. Gudbrand Vigfusson and F. York Powell', Y: 'The Saga of the Ere-Dwellers, tr. William Morris and Eiríkr Magnússon', F: 'The Tale of Thrond of Gate, tr. F. York Powell', P: 'Howard Pyle, The Merry Adventures of Robin Hood (Project Gutenberg 964)', W: 'The Mabinogion, tr. Lady Charlotte Guest (Project Gutenberg 5160)' };
const QUOTES = {
  j4_roof: { text: 'Before he was aware of it, they had pulled the whole roof off the hall.', original: 'before Gunnar was aware of it, they had pulled the whole roof off the hall', source: SRC.N },
  j4_pullout: { text: 'He pulled the spear out of the wound and said: “Now wait there, if you are no coward.”', original: 'Then Ingialld plucked the spear out of the wound, and said to Flosi, "Now bide thou, if thou art not a milksop."', source: SRC.N },
  j4_loom: { text: 'Men’s heads were the weights, a sword was the shuttle, and the reels were arrows.', original: "Men's heads were the weights, but men's entrails were the warp and weft, a sword was the shuttle, and the reels were arrows.", source: SRC.N },
  j4_names: { text: 'He has made a figure of me in wax, and written my name under it.', original: 'He kneads wax and other ingredients; he hath made a figure of me, and written under it my name', source: SRC.G },
  j4_backwards: { text: 'He rolled the rod back and forth over the grave and kept saying the prayer backwards.', original: 'he rolls the rod backwards and forwards over it, repeating perpetually the reversed Paternoster', source: SRC.I },
  j4_threshold: { text: 'There was something under the threshold. She stepped over it and died at once.', original: 'Nisbet also had put some enchanted water under a threshold, for the injury of a servant-girl against whom she had a spite, and who passing over it was bewitched, and died instantly.', source: SRC.D },
  j4_mail: { text: 'He tore the hem from his shirt and bound it tight about the wound.', original: 'Gugemar tore the hem from his shirt, and bound it straitly about his wound.', source: SRC.M },
  j4_orders: { text: 'They were persuaded to lie down and sleep. The letter they carried was taken, read, and destroyed.', original: 'They were then persuaded to lie down and sleep, and a letter to Major Battine, of which they were the bearers, was taken from them, read, and destroyed.', source: SRC.C },
  j4_moot: { text: 'May every oath you swore bite you, by the bright water and the ice-cold stone.', original: 'Now may every | oath thee bite That with Helgi | sworn thou hast, By the water | bright of Leipt, And the ice-cold | stone of Uth.', source: SRC.E },
  j4_grind: { text: '“You only want a grindstone. The rest will come of itself.”', original: 'you only want a grindstone; the rest will come of itself.', source: SRC.B },
  j4_halvel: { text: 'Here shall lie, while the age lives, this strong-built bridge.', original: 'Here shall lie while the age lives this strong-built bridge in time to come.', source: SRC.V },
  j4_winter: { text: 'The winter was hard, and all the firths were under ice.', original: 'The winter was hard, and all the firths were under ice.', source: SRC.Y },
  j4_answer: { text: 'They were eleven in all. Thirty men had come against them. They defended themselves well.', original: 'They defended themselves well; they were eleven in all, but there were thirty men come against them.', source: SRC.F },
  j4_newman: { text: 'No one spoke for a while. Each man looked into his neighbour’s face.', original: "No one spoke a word for a while and no one shouted, but each man looked into his neighbor's face amazedly.", source: SRC.P },
  j4_yard: { text: 'So they retreated across the river, and broke down the bridge.', original: 'So they retreated across the river, and broke down the bridge.', source: SRC.W },
};
// lines of our own
const LINES = {
  j4_hold: 'One for each arm. You need only walk up to him.',
  j4_tire: 'His arm is strong, and it is getting slower.',
  j4_slip: 'Your shield hangs low. He sees the gap, and that is what the gap is for.',
  j4_ownhands: 'The stone stood for as long as you needed it.',
  j4_cameback: 'You had told them to run.',
  j4_whip: 'They still call him the boy. He is past fifty, and he is paid by the stroke.',
  j4_letthru: 'Next time he will find the place covered.',
  j4_ends: 'The candle gives more light this way, for half as long.',
  j4_another: 'The door is narrow. Your people wait their turn.',
  j4_pace: 'Nobody gave the order to run.',
  j4_kneel: 'The shield is as tall as you are, once you kneel.',
  j4_altarsafe: 'The people in the church sang until it was light. The door held.',
  j4_backs: 'Nobody has come from behind here for a thousand years.',
  j4_leans: 'It leans a little further every year. Nobody builds on that side.',
  j4_litnames: 'She reads them slowly. Yours is on the next page.',
  j4_bead: 'One bead, one word, one cut.',
  j4_intime: 'Strike on the last word of the line.',
  j4_altar: 'They built the church around it. It was easier than moving it.',
  j4_philene: 'She walked in alone to break the stones. In the morning she still sang, and they stood.',
  j4_woundopen: 'It was closing. You put your thumb in it.',
  j4_lightheaded: 'He sees two of you, and he is looking at the wrong one.',
  j4_again: 'The bleeding had nearly stopped.',
  j4_step: 'He backs away. Every step opens the cuts wider.',
  j4_arm: 'You take the cut to finish the swing.',
  j4_skorvald: 'Everything he owed was on his own skin.',
  j4_door: 'He has looked at the door three times now.',
  j4_gate: 'He watched the axe. The knife came from the side.',
  j4_dropsleft: 'Twice is habit. Now you know.',
  j4_hand: 'The stone is warm where the others laid their hands.',
  j4_rested: 'You sat out one round. He noticed too late.',
  j4_table: 'Supper is on the floor. You are behind the table.',
  j4_meal: 'There will be bread tomorrow, or no need of it.',
  j4_shoulder: 'The door was oak. So was his shield.',
  j4_never: 'There is one moment. It will not wait for you.',
  j4_doors: 'Three bolts, one bar, and a chest against it.',
  j4_boards: 'Nobody can get behind you now. You cannot get out either.',
  j4_arrow: 'You have been saving it since noon.',
  j4_cartwood: 'You will have to walk home. First you have to live.',
  j4_round: 'You know this road by now.',
  j4_hands: 'The left hand has its own work.',
  j4_wait: 'The rope is good. The riders are still a long way off.',
  j4_nights: 'On the third night the men outside stopped shouting.',
  j4_twothings: 'You have two hands and no time.',
  j4_store: 'Take it all. We are not wintering here.',
  j4_leftover: 'Nails, a hinge, half a rope. Keep them.',
};

function cards(api) { const { c } = api; for (const k of FIELDS) if (!api.ENGINE.includes(k)) api.ENGINE.push(k);
  const mark = t => t && t.replace(/(^| )Released:/, '$1**Released**:').replace(/ Ripe after/, ' **Ripe** after');   // the two words of a Rite, as the other Rites write them
  const n = (where, id, name, type, tier, cost, text, fx, up, o) => { if (type === 'rite') { text = mark(text); if (up) up = [mark(up[0])].concat(up.slice(1)); } if (!o || !o.pic) throw new Error(id + ' has no picture'); if (o.needs != null && o.lights == null) o.lights = o.needs; if (!o.f) o.f = QUOTES[id] ? QUOTES[id].text : LINES[id]; if (!o.f) throw new Error(id + ' has no flavour');
    if (!o.stands && /\["power"/.test(JSON.stringify(fx))) o.stands = 'fight'; PIC[id] = o.pic; CARDS.push(id); c(where, id, name, type, tier, cost, text, fx, up, o); };
  const pair = (a, b) => (id, name, type, tier, cost, text, fx, up, o) => n(a, id, name, type, tier, cost, text, fx, up, Object.assign({ schools: [a, b] }, o));
  const ONCE = 'Once in a fight. ', FIGHT = ONCE + 'For the rest of the fight, ', RITE = { needs: '!rite', needsText: 'A Rite of yours already stands.' };

  // ==== TWO SCHOOLS ====
  { const p = pair('company', 'foul');   // your people hold him, you do the rest; and one of them pays for it
    p('j4_hold', 'Two to Hold Him', 'companion', 1, 1, 'Foul. Deal {c6}. The enemy is Open this round. Order: the enemy also deals [4] less damage this round.', [['hit', 6], ['turn', 'open'], ['if', 'companionPlayed', [['cut', 4]]]],
      ['Foul. Deal {c8}. The enemy is Open this round. Order: the enemy also deals [7] less damage this round.', [['hit', 8], ['turn', 'open'], ['if', 'companionPlayed', [['cut', 7]]]]],
      { cond: true, stands: 'round', pic: 'Two men in brown hold a big man by his arms from left and right in an alley, a third walks up to him with a club.' });
    p('j4_newman', 'Send the New Man', 'trick', 2, 0, 'Foul. If you have a Companion card in your hand, set one aside until the fight ends. The enemy’s attack with the highest damage is then not played this round, and the enemy is Open this round. If you have none, draw [1] card.',
      [['if', 'companionHand', [['spend', 'companion', [['delay', true], ['turn', 'open']]]], [['draw', 1]]]],
      ['Foul. If you have a Companion card in your hand, discard one. The enemy’s attack with the highest damage is then not played this round, and the enemy is Open this round. If you have none, draw [1] card.', [['if', 'companionHand', [['spend', 'companion', [['delay', true], ['turn', 'open']], 'discard']], [['draw', 1]]]]],
      { cond: true, stands: 'round', lights: 'companionHand', most: 2, pic: 'A very young man in a coat too large for him walks alone towards a gate, five older men behind him look at the ground.' }); }
  { const p = pair('counter', 'foul');   // a shield that holds makes him careless; a shield that seems to slip makes him greedy
    p('j4_tire', 'Let Him Tire on It', 'guard', 1, 1, 'Foul. Gain {g9} Guard. If you lose no Health this round, the enemy is Open next round.', [['guard', 9], ['later', 1, [['if', '!lostLast', [['turn', 'open']]]]]],
      ['Foul. Gain {g11} Guard. If you lose no Health this round, the enemy is Open next round and you draw [1] more card.', [['guard', 11], ['later', 1, [['if', '!lostLast', [['turn', 'open'], ['draw', 1]]]]]]],
      { cond: true, pic: 'A man with a sword stands bent over with his hands on his knees before a shield full of cuts, a small knife waits behind its rim.' });
    p('j4_slip', 'A Little Too Low', 'trick', 2, 0, 'Foul. Lose [6] Guard. The enemy is Open this round. Your next attack this round deals [6] more damage. Draw [1] card.', [['dropGuard', 6], ['turn', 'open'], ['once', 6], ['draw', 1]],
      ['Foul. Lose [6] Guard. The enemy is Open this round. Your next attack this round deals [10] more damage. Draw [1] card.', [['dropGuard', 6], ['turn', 'open'], ['once', 10], ['draw', 1]]],
      { needs: { guard: 6 }, needsText: 'You need 6 Guard.', stands: 'round', most: 2, pic: 'A woman holds her round shield a hand too low, her enemy already lunges at the gap, her other hand is behind her back.' }); }
  { const p = pair('rite', 'foul');   // what is buried where he has to step; and a stone that falls on purpose
    p('j4_threshold', 'Something Under the Threshold', 'rite', 2, 1, 'Foul. Each round: the enemy loses [2] Health and is Open next round. Released: the enemy is Weakened this round. Ripe after [3] rounds: the enemy loses [10] Health and is Stalled this round instead.', [['rite']],
      ['Foul. Each round: the enemy loses [4] Health and is Open next round. Released: the enemy is Weakened this round. Ripe after [2] rounds: the enemy loses [10] Health and is Stalled this round instead.', null, { each: [['lose', 4], ['later', 1, [['turn', 'open']]]], released: [['weak', 1]], ripe: [['lose', 10], ['stall']], ripeAt: 2, says: { each: 'the enemy loses [4] Health and is Open next round', released: 'the enemy is Weakened this round', ripe: 'the enemy loses [10] Health and is Stalled this round' } }],
      Object.assign({ each: [['lose', 2], ['later', 1, [['turn', 'open']]]], released: [['weak', 1]], ripe: [['lose', 10], ['stall']], ripeAt: 3, says: { each: 'the enemy loses [2] Health and is Open next round', released: 'the enemy is Weakened this round', ripe: 'the enemy loses [10] Health and is Stalled this round' }, pic: 'A raised doorstone, and in the earth beneath it a small bundle of hair, nails, and red thread.' }, RITE));
    p('j4_ownhands', 'Throw It Down Yourself', 'attack', 1, 1, 'Foul. Deal {a8}. If a Rite of yours stands, it is broken, and you deal {a8} [2] more times.', [['hit', 8], ['if', 'rite', [['riteBreaks'], ['hit', 8, { times: 2 }]]]],
      ['Foul. Deal {a10}. If a Rite of yours stands, it is broken, and you deal {a10} [2] more times.', [['hit', 10], ['if', 'rite', [['riteBreaks'], ['hit', 10, { times: 2 }]]]]],
      { cond: true, lights: 'rite', pic: 'A man sets his back against a standing stone and pushes it over with his legs, two men on the other side look up.' }); }
  { const p = pair('blood', 'company');
    p('j4_cameback', 'They Came Back for You', 'companion', 1, 1, 'Gain {c6} Guard. A Recruit is added to your hand. Raw: [3] Recruits are added to your hand instead.', [['guard', 6], ['if', 'lostLast', [['muster', 3]], [['muster', 1]]]],
      ['Gain {c9} Guard. A Recruit is added to your hand. Raw: [3] Recruits are added to your hand instead.', [['guard', 9], ['if', 'lostLast', [['muster', 3]], [['muster', 1]]]]],
      { cond: true, lights: 'lostLast', pic: 'Three people in patched coats run back down a muddy slope towards a man sitting with a red bandage on his thigh.' });
    p('j4_whip', 'The Whipping Boy', 'ally', 2, 1, 'Ally with {c9} Health. Each round: gain [2] Guard. While this Ally stands, the Health your own cards cost you is lost by this Ally instead.', [['ally', 9]],
      ['Ally with {c13} Health. Each round: gain [2] Guard. While this Ally stands, the Health your own cards cost you is lost by this Ally instead.', [['ally', 13]]],
      { deed: [['fieldGuard', 2]], pays: true, says: { each: 'gain [2] Guard', also: 'The Health your own cards cost you is lost by this Ally instead' }, pic: 'A grey-haired man in a coarse shirt stands with his hands on a whipping post, a well-dressed young man beside him looks the other way.' }); }
  { const p = pair('blood', 'counter');   // the blow that came through is what teaches the shield
    p('j4_letthru', 'What the Shield Let Through', 'guard', 1, 1, 'Gain {g7} Guard. You begin next round with [2] Guard for each Health you lose this round (up to [14]).', [['guard', 7], ['later', 1, [['guardFlat', [0, 'wasLost', 2, 14]]]]],
      ['Gain {g9} Guard. You begin next round with [2] Guard for each Health you lose this round (up to [20]).', [['guard', 9], ['later', 1, [['guardFlat', [0, 'wasLost', 2, 20]]]]]],
      { cond: true, pic: 'A split shield on a table, daylight falls through the crack onto a cut forearm that is just being washed.' });
    p('j4_mail', 'Bind It Under the Mail', 'guard', 1, 1, 'Gain {g10} Guard. If you have [12] Guard or more when you end this round, win back up to [6] Health you lost this round or last round.', [['guard', 10], ['lastly', { guard: 12 }, [['winBack', 6]]]],
      ['Gain {g13} Guard. If you have [12] Guard or more when you end this round, win back up to [9] Health you lost this round or last round.', [['guard', 13], ['lastly', { guard: 12 }, [['winBack', 9]]]]],
      { cond: true, pic: 'Two hands push a strip of torn linen under the edge of a mail shirt, a shield leans against the knee.' }); }
  { const p = pair('curse', 'blood');
    p('j4_names', 'Both Names in the Wax', 'curse', 1, 1, 'Blood [2]. The enemy gains {h4} Hex, and [1] more for each [3] Health your own cards have cost you in this fight (up to [5] more).', [['pay', 2], ['hex', [4, 'ownBlood', 1 / 3, 5]]],
      ['Blood [2]. The enemy gains {h5} Hex, and [1] more for each [2] Health your own cards have cost you in this fight (up to [6] more).', [['pay', 2], ['hex', [5, 'ownBlood', 1 / 2, 6]]]],
      { cond: true, pic: 'Two small wax figures bound together with one red thread on a window sill, a pricked thumb above them.' });
    p('j4_ends', 'At Both Ends', 'curse', 2, 0, 'Blood [3]. The enemy loses [1] Health for each Hex on the enemy (up to [20]). If the enemy has no Hex, the enemy gains {h4} Hex instead.', [['pay', 3], ['if', { theirHex: 1 }, [['lose', [0, 'theirHex', 1, 20]]], [['hex', 4]]]],
      ['Blood [2]. The enemy loses [1] Health for each Hex on the enemy (up to [28]). If the enemy has no Hex, the enemy gains {h5} Hex instead.', [['pay', 2], ['if', { theirHex: 1 }, [['lose', [0, 'theirHex', 1, 28]]], [['hex', 5]]]]],
      { cond: true, lights: { theirHex: 6 }, most: 2, pic: 'A woman holds a tallow candle level between two fingers, it burns at both ends and the wax runs over her hand.' }); }
  { const p = pair('quick', 'company');
    p('j4_another', 'One After Another', 'attack', 1, 1, 'Deal {a4} [2] times, and [1] more time for each Companion card you have played this round (up to [3] more times).', [['hit', 4, { times: [2, 'companionsNow', 1, 3] }]],
      ['Deal {a5} [2] times, and [1] more time for each Companion card you have played this round (up to [4] more times).', [['hit', 5, { times: [2, 'companionsNow', 1, 4] }]]],
      { cond: true, lights: 'companionPlayed', pic: 'Five people with short swords wait in a row along a passage wall, the first already strikes through the open door.' });
    p('j4_pace', 'They Set the Pace', 'trick', 2, 1, 'Lasting. When you play a Companion card, your attacks and the attacks of your Companion cards deal [2] more damage this round. Leaves play at the end of a round in which you played no Companion card.', [], [null, null, { cost: 0 }],
      { lasts: { played: ['companion', [['edge', 2]]], until: '!companionPlayed' }, pic: 'A band of people run in step along a causeway at first light, seen from the side, weapons low, the fastest already out of view.' }); }
  { const p = pair('counter', 'faith');
    p('j4_kneel', 'Kneel Behind It', 'guard', 1, 1, 'Litany. Gain {g8} Guard. Unmarked: this card counts as [3] Litany cards played.', [['guard', 8], ['if', 'tookNoneLast', [['litany', 2]]]],
      ['Litany. Gain {g11} Guard. Unmarked: this card counts as [3] Litany cards played.', [['guard', 11], ['if', 'tookNoneLast', [['litany', 2]]]]],
      { traits: ['litany'], cond: true, lights: 'tookNoneLast', pic: 'A woman in a blue cloak kneels behind a tall shield stuck with arrows, her lips move, her forehead rests on the wood.' });
    p('j4_altarsafe', 'Nobody Reached the Altar', 'trick', 2, 1, 'Lasting. Litany. Gain {g5} Guard. At the start of each round, if you are Unmarked, gain [4] Guard, heal [1] Health, and this card counts as [2] Litany cards played. Leaves play at the end of a round in which you lost [8] Health or more.', [['guard', 5]],
      ['Lasting. Litany. Gain {g8} Guard. At the start of each round, if you are Unmarked, gain [6] Guard, heal [2] Health, and this card counts as [3] Litany cards played. Leaves play at the end of a round in which you lost [8] Health or more.', [['guard', 8]], { lasts: { each: [['if', 'tookNoneLast', [['guardFlat', 6], ['heal', 2], ['litany', 3]]]], until: { lostNow: 8 } } }],
      { traits: ['litany'], cond: true, lasts: { each: [['if', 'tookNoneLast', [['guardFlat', 4], ['heal', 1], ['litany', 2]]]], until: { lostNow: 8 } }, pic: 'A small church at first light, benches piled against its door from inside, candles still burning on the altar, three people asleep on the steps.' }); }
  { const p = pair('rite', 'counter');
    p('j4_backs', 'Stones at Your Back', 'guard', 1, 1, 'Gain {g9} Guard. If you lose no Health this round, your Rite counts [2] more rounds when next round begins.', [['guard', 9], ['later', 1, [['if', '!lostLast', [['ripen', 2]]]]]],
      ['Gain {g12} Guard. If you lose no Health this round, your Rite counts [2] more rounds when next round begins.', [['guard', 12], ['later', 1, [['if', '!lostLast', [['ripen', 2]]]]]]],
      { cond: true, pic: 'A man with a long shield stands in the gap between two standing stones, his back against the taller one, three men in front of him do not come closer.' });
    p('j4_leans', 'The Stone That Leans', 'rite', 2, 1, 'Each round: gain [4] Guard. Released: deal [1] damage for each Guard you have (up to [12]). Ripe after [2] rounds: deal [8] damage instead, and [1] more for each Guard you have (up to [24] more).', [['rite']],
      ['Each round: gain [5] Guard. Released: deal [1] damage for each Guard you have (up to [16]). Ripe after [2] rounds: deal [10] damage instead, and [1] more for each Guard you have (up to [32] more).', null, { each: [['fieldGuard', 5]], released: [['fieldHit', [0, 'guard', 1, 16]]], ripe: [['fieldHit', [10, 'guard', 1, 32]]], ripeAt: 2, says: { each: 'gain [5] Guard', released: 'deal [1] damage for each Guard you have (up to [16])', ripe: 'deal [10] damage, and [1] more for each Guard you have (up to [32] more)' } }],
      Object.assign({ each: [['fieldGuard', 4]], released: [['fieldHit', [0, 'guard', 1, 12]]], ripe: [['fieldHit', [8, 'guard', 1, 24]]], ripeAt: 2, says: { each: 'gain [4] Guard', released: 'deal [1] damage for each Guard you have (up to [12])', ripe: 'deal [8] damage, and [1] more for each Guard you have (up to [24] more)' }, pic: 'A tall stone that leans far over a sheep path, a single prop of oak under it, the grass beneath it long and uncut.' }, RITE)); }
  { const p = pair('curse', 'faith');
    p('j4_litnames', 'Litany of the Names', 'curse', 1, 1, 'Litany. The enemy gains {h2} Hex, and [1] more for each [2] Litany cards you have played in this fight (up to [5] more).', [['hex', [2, 'litany', 0.5, 5]]],
      ['Litany. The enemy gains {h3} Hex, and [1] more for each [2] Litany cards you have played in this fight (up to [7] more).', [['hex', [3, 'litany', 0.5, 7]]]],
      { traits: ['litany'], cond: true, pic: 'An old woman reads aloud from a long strip of parchment that runs over her knees and down the chapel steps.' });
    p('j4_backwards', 'The Psalm Said Backwards', 'trick', 1, 0, 'Litany. Draw [1] card. If the enemy has [5] Hex or more, this card counts as [3] Litany cards played.', [['draw', 1], ['if', { theirHex: 5 }, [['litany', 2]]]],
      ['Litany. Draw [1] card. If the enemy has [3] Hex or more, this card counts as [4] Litany cards played.', [['draw', 1], ['if', { theirHex: 3 }, [['litany', 3]]]]],
      { traits: ['litany'], cond: true, lights: { theirHex: 5 }, most: 2, pic: 'A man in a torn habit walks backwards around an open grave with a hazel rod in his hand, his mouth open.' }); }
  { const p = pair('faith', 'quick');
    p('j4_bead', 'Bead by Bead', 'attack', 0, 0, 'Litany. Deal {a3}. Follow-up: this card counts as [2] Litany cards played.', [['if', 'attacked', [['litany', 1]]], ['hit', 3]], ['Litany. Deal {a4}. Follow-up: this card counts as [3] Litany cards played.', [['if', 'attacked', [['litany', 2]]], ['hit', 4]]],
      { traits: ['litany'], cond: true, lights: 'attacked', pic: 'A hand with a string of bone beads wound around the fingers and a small curved knife between them.' });
    p('j4_intime', 'In Time With the Psalm', 'trick', 2, 1, 'Litany. Draw [1] card. Your attacks deal [2] more damage this round, and [1] more for each [3] Litany cards you have played in this fight (up to [4] more).', [['edge', [2, 'litany', 1 / 3, 4]], ['draw', 1]],
      ['Litany. Draw [2] cards. Your attacks deal [2] more damage this round, and [1] more for each [2] Litany cards you have played in this fight (up to [5] more).', [['edge', [2, 'litany', 1 / 2, 5]], ['draw', 2]]],
      { traits: ['litany'], cond: true, stands: 'round', pic: 'Two women with short swords fight in a cloister, their feet and blades in the same step, a choir stands in the arches behind them.' }); }
  { const p = pair('rite', 'faith');
    p('j4_altar', 'The Old Altar', 'rite', 1, 1, 'Each round: gain [2] Guard, and this Rite counts as [1] Litany card played. Released: draw [2] cards. Ripe after [2] rounds: deal [8] damage instead, and [2] more for each Litany card you have played in this fight (up to [16] more).', [['rite']],
      ['Each round: gain [3] Guard, and this Rite counts as [1] Litany card played. Released: draw [2] cards. Ripe after [2] rounds: deal [10] damage instead, and [2] more for each Litany card you have played in this fight (up to [24] more).', null, { each: [['fieldGuard', 3], ['litany', 1]], released: [['draw', 2]], ripe: [['fieldHit', [10, 'litany', 2, 24]]], ripeAt: 2, says: { each: 'gain [3] Guard, and it counts as [1] Litany card played', released: 'draw [2] cards', ripe: 'deal [10] damage, and [2] more for each Litany card you have played in this fight (up to [24] more)' } }],
      Object.assign({ each: [['fieldGuard', 2], ['litany', 1]], released: [['draw', 2]], ripe: [['fieldHit', [8, 'litany', 2, 16]]], ripeAt: 2, says: { each: 'gain [2] Guard, and it counts as [1] Litany card played', released: 'draw [2] cards', ripe: 'deal [8] damage, and [2] more for each Litany card you have played in this fight (up to [16] more)' }, pic: 'A flat dark stone with a hollow in it stands in the middle of a whitewashed church, the floor laid around it.' }, RITE));
    p('j4_philene', 'Saint Philene Among the Stones', 'trick', 3, 1, FIGHT + 'the first Litany card you play each round makes your Rite do at once what it does each round. Draw [1] card.', [['power', 'philene', 1], ['draw', 1]],
      [ONCE + 'Take a Rite card from your draw pile into your hand. For the rest of the fight, the first Litany card you play each round makes your Rite do at once what it does each round. Draw [1] card.', [['fetch', 'rite', 1], ['power', 'philene', 1], ['draw', 1]]],
      { traits: ['once'], pic: 'A barefoot woman in a white shift stands singing inside a ring of dark stones, each stone has a small flame on its top.' }); }
  { const p = pair('bleed', 'foul');
    p('j4_woundopen', 'Hold the Wound Open', 'attack', 1, 1, 'Foul. Deal {a5}. The enemy gains [3] Bleed. Open: the enemy also loses [1] Health for each Bleed on the enemy (up to [16]).', [['hit', 5], ['bleed', 3], ['if', 'foeIdle', [['lose', [0, 'theirBleed', 1, 16]]]]],
      ['Foul. Deal {a6}. The enemy gains [5] Bleed. Open: the enemy also loses [1] Health for each Bleed on the enemy (up to [22]).', [['hit', 6], ['bleed', 5], ['if', 'foeIdle', [['lose', [0, 'theirBleed', 1, 22]]]]]],
      { cond: true, lights: 'foeIdle', pic: 'A gloved thumb pressed into a cut on a bare shoulder, red runs down the arm to the elbow.' });
    p('j4_lightheaded', 'Light in the Head', 'trick', 2, 0, 'Foul. If the enemy has [6] Bleed or more, the enemy is Open this round and you draw [2] cards. If not, the enemy gains [4] Bleed.', [['if', { theirBleed: 6 }, [['turn', 'open'], ['draw', 2]], [['bleed', 4]]]],
      ['Foul. If the enemy has [4] Bleed or more, the enemy is Open this round and you draw [2] cards. If not, the enemy gains [5] Bleed.', [['if', { theirBleed: 4 }, [['turn', 'open'], ['draw', 2]], [['bleed', 5]]]]],
      { cond: true, lights: { theirBleed: 6 }, most: 2, pic: 'A big man sways with one hand on a fence, his face white, his sword arm hanging, two blurred lanterns behind him.' }); }
  { const p = pair('bleed', 'quick');
    p('j4_again', 'Open It Again', 'attack', 0, 0, 'Deal {a2}. The enemy gains [1] Bleed for each attack you have made this round, this one included (up to [4]).', [['hit', 2], ['bleed', [0, 'attacks', 1, 4]]], ['Deal {a3}. The enemy gains [1] Bleed for each attack you have made this round, this one included (up to [6]).', [['hit', 3], ['bleed', [0, 'attacks', 1, 6]]]],
      { cond: true, lights: 'attacked', pic: 'A short blade draws a line across an old bandage, the linen parts and turns red.' });
    p('j4_step', 'A Cut for Every Step', 'attack', 2, 1, 'Deal {a3} [2] times, and [1] more time for each [3] Bleed on the enemy (up to [4] more times).', [['hit', 3, { times: [2, 'theirBleed', 1 / 3, 4] }]],
      ['Deal {a3} [3] times, and [1] more time for each [2] Bleed on the enemy (up to [5] more times).', [['hit', 3, { times: [3, 'theirBleed', 1 / 2, 5] }]]],
      { cond: true, lights: { theirBleed: 3 }, pic: 'A man retreats backwards over snow, a red mark at every footprint, a woman with two short knives follows at the same step.' }); }
  { const p = pair('heavy', 'blood');
    p('j4_arm', 'Everything Still in the Arm', 'attack', 1, 1, 'Blood [3]. Wind-up: at the start of next round, deal {a24}. Spoil [12]. This card counts as a Heavy card.', [['pay', 3], ['windup', [['hit', 24]]], ['turn', 'heavy', 1]],
      ['Blood [3]. Wind-up: at the start of next round, deal {a31}. Spoil [12]. This card counts as a Heavy card.', [['pay', 3], ['windup', [['hit', 31]]], ['turn', 'heavy', 1]]],
      { spoil: 12, pic: 'A broad man with a cut across his ribs holds a long hammer far back over his shoulder, teeth set, waiting.' });
    p('j4_skorvald', 'Skorvald Had Paid Already', 'attack', 3, 2, 'Deal {a20}, and [2] more for each Health your own cards have cost you in this fight (up to [40] more).', [['hit', [20, 'ownBlood', 2, 40]]],
      ['Deal {a26}, and [2] more for each Health your own cards have cost you in this fight (up to [50] more).', [['hit', [26, 'ownBlood', 2, 50]]]],
      { cond: true, best: true, pic: 'A giant grey-haired man covered in old and new cuts lifts a great axe in a ring of torches, those around him step back.' }); }
  { const p = pair('fear', 'foul');
    p('j4_door', 'Eyes on the Door', 'trick', 1, 0, 'Foul. The enemy gains {f3} Fear. If the enemy then has [8] Fear or more, the enemy is Open this round.', [['fear', 3], ['if', { theirFear: 8 }, [['turn', 'open']]]],
      ['Foul. The enemy gains {f5} Fear. If the enemy then has [8] Fear or more, the enemy is Open this round.', [['fear', 5], ['if', { theirFear: 8 }, [['turn', 'open']]]]],
      { cond: true, lights: { theirFear: 5 }, pic: 'A sweating man at a table turns his head to a door that stands ajar, the woman across from him moves her hand under the board.' });
    p('j4_gate', 'The Knife at the Gate', 'attack', 2, 1, 'Foul. Deal {a10}. Open: deal [1] more for each Fear on the enemy (up to [18] more).', [['if', 'foeIdle', [['hit', [10, 'theirFear', 1, 18]]], [['hit', 10]]]],
      ['Foul. Deal {a13}. Open: deal [1] more for each Fear on the enemy (up to [24] more).', [['if', 'foeIdle', [['hit', [13, 'theirFear', 1, 24]]], [['hit', 13]]]]],
      { cond: true, lights: ['foeIdle', { theirFear: 1 }], pic: 'A man runs out through a town gate and looks back over his shoulder, a hand with a knife waits behind the gatepost.' }); }
  { const p = pair('tempo', 'foul');
    p('j4_dropsleft', 'He Always Drops His Left', 'attack', 0, 1, 'Foul. Deal {a7}. Read: the enemy is Open this round.', [['hit', 7], ['if', 'read', [['turn', 'open']]]], ['Foul. Deal {a9}. Read: the enemy is Open this round, and you draw [1] card.', [['hit', 9], ['if', 'read', [['turn', 'open'], ['draw', 1]]]]],
      { cond: true, lights: 'read', stands: 'round', pic: 'A lean man with a short knife strikes past a lowered left arm, a small crowd in a yard watches.' });
    p('j4_orders', 'The Stolen Orders', 'trick', 2, 1, 'Foul. You see the cards the enemy will play next round. Those cards are Known. The last card the enemy shows next round is not played. Read: draw [2] cards.', [['look', 1], ['later', 1, [['drop']]], ['if', 'read', [['draw', 2]]]],
      ['Foul. You see the cards the enemy will play next round. Those cards are Known. The last card the enemy shows next round is not played. Draw [1] card. Read: draw [3] cards instead.', [['look', 1], ['later', 1, [['drop']]], ['if', 'read', [['draw', 3]], [['draw', 1]]]]],
      { cond: true, lights: 'read', pic: 'Two messengers asleep beside a dying fire, a small woman kneels over their open bag with a folded letter in his hand.' }); }
  { const p = pair('rite', 'oath');
    p('j4_hand', 'Hand on the Stone', 'guard', 1, 1, 'Oath. Gain {g10} Guard. Pledge: play no attack card next round. Kept: your Rite counts [2] more rounds, and you draw [2] more cards the round after.', [['guard', 10], ['pledge', 'noAttack', 0, [['ripen', 2], ['drawNext', 2]]]],
      ['Oath. Gain {g13} Guard. Pledge: play no attack card next round. Kept: your Rite counts [3] more rounds, and you draw [2] more cards the round after.', [['guard', 13], ['pledge', 'noAttack', 0, [['ripen', 3], ['drawNext', 2]]]]],
      { traits: ['oath'], pic: 'A young man’s bare hand laid flat on a mossy stone, a ring of older hands around it.' });
    p('j4_moot', 'The Moot Stone at Eskar', 'rite', 3, 2, 'Oath. Each round: gain [1] Guard for each Oath in your deck (up to [9]). Released: the enemy loses [1] Health for each Oath in your deck (up to [9]). Ripe after [2] rounds: the enemy loses [5] Health for each Oath in your deck instead (up to [45]).', [['rite']],
      ['Oath. Each round: gain [1] Guard for each Oath in your deck (up to [12]). Released: the enemy loses [2] Health for each Oath in your deck (up to [18]). Ripe after [2] rounds: the enemy loses [6] Health for each Oath in your deck instead (up to [60]).', null, { each: [['fieldGuard', [0, 'oaths', 1, 12]]], released: [['lose', [0, 'oaths', 2, 18]]], ripe: [['lose', [0, 'oaths', 6, 60]]], ripeAt: 2, says: { each: 'gain [1] Guard for each Oath in your deck (up to [12])', released: 'the enemy loses [2] Health for each Oath in your deck (up to [18])', ripe: 'the enemy loses [6] Health for each Oath in your deck (up to [60])' } }],
      Object.assign({ traits: ['oath'], best: true, each: [['fieldGuard', [0, 'oaths', 1, 9]]], released: [['lose', [0, 'oaths', 1, 9]]], ripe: [['lose', [0, 'oaths', 5, 45]]], ripeAt: 2, says: { each: 'gain [1] Guard for each Oath in your deck (up to [9])', released: 'the enemy loses [1] Health for each Oath in your deck (up to [9])', ripe: 'the enemy loses [5] Health for each Oath in your deck (up to [45])' }, pic: 'A broad table-high stone on a bare hill above a frozen river, people in heavy cloaks stand around it with one hand raised.' }, RITE)); }

  // ==== NO SCHOOL ====
  // common
  n('common', 'j4_rested', 'A Rested Arm', 'attack', 0, 1, 'Deal {a8}. If you played no attack card last round, deal {a14} instead.', [['if', 'noAttackLast', [['hit', 14]], [['hit', 8]]]], ['Deal {a10}. If you played no attack card last round, deal {a19} instead.', [['if', 'noAttackLast', [['hit', 19]], [['hit', 10]]]]],
    { cond: true, pic: 'A woman gets up from a stone bench, rolls one bare shoulder, and lifts a felling axe with the other hand.' });
  n('common', 'j4_table', 'Kick the Table Over', 'guard', 0, 1, 'Gain {g12} Guard. Then discard [1] card.', [['guard', 12], ['discard', 1]], ['Gain {g14} Guard. Draw [1] card. Then discard [1] card.', [['guard', 14], ['draw', 1], ['discard', 1]]],
    { pic: 'A heavy oak table on its edge, bowls and bread in the air above it, a crouching man behind it, two arrows already in the wood.' });
  n('common', 'j4_meal', 'Skip the Meal', 'trick', 0, 0, 'Gain [1] Effort. Next round you draw [1] card fewer.', [['effort', 1], ['drawNext', -1]], ['Gain [2] Effort. Next round you draw [2] cards fewer.', [['effort', 2], ['drawNext', -2]]],
    { most: 2, pic: 'A full bowl of soup left steaming on a bench, a hand already pulls a pack away from beside it, others eat behind.' });
  n('common', 'j4_shoulder', 'Through the Door and All', 'attack', 0, 2, 'The enemy loses up to [10] Guard. Then deal {a17}.', [['breakGuard', 10], ['hit', 17]], ['The enemy loses up to [14] Guard. Then deal {a21}.', [['breakGuard', 14], ['hit', 21]]],
    { pic: 'A big man comes shoulder first through a splintering door, boards and dust in the air, the man behind the door is thrown back.' });
  // uncommon
  n('common', 'j4_never', 'Now or Not at All', 'attack', 1, 2, 'Deal {a26}. Unplayed: this card is set aside until the fight ends.', [['hit', 26]], ['Deal {a34}. Unplayed: this card is set aside until the fight ends.', [['hit', 34]]],
    { unplayed: [['toss', 'j4_never']], best: true, pic: 'A rider leans far out of the saddle with an axe as he passes under a wall, the one man on it just turning his head.' });
  n('common', 'j4_doors', 'Shut Every Door', 'guard', 1, 2, 'Gain {g17} Guard, and [6] more for each other Guard card you have played this round (up to [18] more).', [['guard', [17, 'guardCards', 6, 18]]], ['Gain {g21} Guard, and [8] more for each other Guard card you have played this round (up to [24] more).', [['guard', [21, 'guardCards', 8, 24]]]],
    { cond: true, lights: 'guardCard', pic: 'A long hall seen from one end, doors on both sides, people push each of them shut at the same moment, snow blows through the last.' });
  n('common', 'j4_boards', 'Back to the Boards', 'guard', 1, 2, 'Gain {g22} Guard. If you are at half Health or less, gain {g34} Guard instead.', [['if', 'youHurt', [['guard', 34]], [['guard', 22]]]], ['Gain {g27} Guard. If you are at half Health or less, gain {g42} Guard instead.', [['if', 'youHurt', [['guard', 42]], [['guard', 27]]]]],
    { cond: true, lights: 'youHurt', pic: 'A wounded woman stands with her back pressed to a plank wall, a shield held close in both hands, three shadows on the boards beside her.' });
  n('common', 'j4_arrow', 'The Last Arrow', 'attack', 1, 1, 'Deal {a9}. If your draw pile is empty, deal {a23} instead.', [['if', 'drawEmpty', [['hit', 23]], [['hit', 9]]]], ['Deal {a11}. If your draw pile is empty, deal {a30} instead.', [['if', 'drawEmpty', [['hit', 30]], [['hit', 11]]]]],
    { cond: true, pic: 'An archer on a tower at dusk with one arrow on the string and an empty quiver at her feet, ladders below.' });
  n('common', 'j4_cartwood', 'Break Up the Cart', 'guard', 1, 1, 'Choose a card in your hand. It is set aside until the fight ends. Gain {g17} Guard.', [['setAside', [['guard', 17]]]], ['Choose a card in your hand. It is set aside until the fight ends. Gain {g17} Guard and draw [1] card.', [['setAside', [['guard', 17], ['draw', 1]]]]],
    { needs: 'otherCard', needsText: 'There is no other card in your hand.', pic: 'Three people tear the boards from a farm cart in a narrow lane and set them upright, the horse is led away.' });
  n('common', 'j4_round', 'Round Again', 'trick', 1, 1, 'Lasting. Each time your discard pile is shuffled into your draw pile, deal [8] damage and gain [8] Guard. Leaves play when the fight ends.', [], ['Lasting. Each time your discard pile is shuffled into your draw pile, deal [11] damage and gain [11] Guard. Leaves play when the fight ends.', null, { lasts: { shuffled: [['fieldHit', 11], ['guardFlat', 11]] } }],
    { lasts: { shuffled: [['fieldHit', 8], ['guardFlat', 8]] }, pic: 'A path that runs in a circle around a hill, worn deep into the turf, a small figure with a pack begins it again in the rain.' });
  n('common', 'j4_answer', 'An Answer for Everything', 'attack', 1, 1, 'Deal {a5} once for each card the enemy shows this round (up to [4] times).', [['hit', 5, { times: [0, 'theirCards', 1, 4] }]], ['Deal {a5} once for each card the enemy shows this round, and once more (up to [5] times).', [['hit', 5, { times: [1, 'theirCards', 1, 4] }]]],
    { cond: true, pic: 'A woman with a long staff in the middle of four attackers on a threshing floor, the staff meets two of them at once.' });
  n('common', 'j4_hands', 'Both Hands Full', 'trick', 1, 1, 'Lasting. When you play an attack card, gain [4] Guard. Leaves play at the end of a round in which you lost [8] Health or more.', [], ['Lasting. When you play an attack card, gain [5] Guard. Leaves play at the end of a round in which you lost [10] Health or more.', null, { lasts: { played: ['attack', [['guardFlat', 5]]], until: { lostNow: 10 } } }],
    { lasts: { played: ['attack', [['guardFlat', 4]]], until: { lostNow: 8 } }, pic: 'A man seen from above in a crowded yard, a sword in his right hand strikes, a rolled cloak on his left arm catches a cudgel.' });
  n('common', 'j4_roof', 'Pull the Roof Down', 'attack', 1, 3, 'You and the enemy lose all Guard, and neither side can gain Guard this round. Then deal {a34}.', [['bareAll'], ['hit', 34]], ['You and the enemy lose all Guard, and neither side can gain Guard this round. Then deal {a43}.', [['bareAll'], ['hit', 43]]],
    { pic: 'Men on ropes outside a turf hall haul its whole roof away, the beams tilt, one man inside stands suddenly under the open sky.' });
  // rare
  n('common', 'j4_wait', 'It Can Wait', 'attack', 2, 3, 'Held. Deal {a30}. This card costs [1] Effort less for each round it has been held.', [['hit', 30]], ['Held. Deal {a38}. This card costs [1] Effort less for each round it has been held.', [['hit', 38]]],
    { traits: ['held'], lessPer: ['held', 1], cond: true, best: true, pic: 'A great log hangs on two ropes over a gateway, a man sits beside it on the wall and eats an apple, riders come up the road below.' });
  n('common', 'j4_nights', 'Three Nights Behind the Wall', 'guard', 2, 3, 'Gain {g14} Guard, now and at the start of each of the next [2] rounds.', [['guard', 14], ['later', 1, [['guard', 14]]], ['later', 2, [['guard', 14]]]], ['Gain {g17} Guard, now and at the start of each of the next [2] rounds.', [['guard', 17], ['later', 1, [['guard', 17]]], ['later', 2, [['guard', 17]]]]],
    { pic: 'Tired people sleep sitting along the inside of a high stone wall, one stands guard on the steps, campfires glow beyond the wall.' });
  n('common', 'j4_twothings', 'Two Things at Once', 'trick', 2, 3, 'Choose two: deal {a21}, gain {g21} Guard, or draw [4] cards.', [['either', [['Attack and Guard', [['hit', 21], ['guard', 21]]], ['Attack and draw', [['hit', 21], ['draw', 4]]], ['Guard and draw', [['guard', 21], ['draw', 4]]]]]],
    ['Choose two: deal {a26}, gain {g26} Guard, or draw [5] cards.', [['either', [['Attack and Guard', [['hit', 26], ['guard', 26]]], ['Attack and draw', [['hit', 26], ['draw', 5]]], ['Guard and draw', [['guard', 26], ['draw', 5]]]]]]],
    { pic: 'A woman kicks a ladder from a wall while she throws a rope to a man behind her, smoke over the roofs.' });
  n('common', 'j4_store', 'Turn Out the Storehouse', 'trick', 2, 3, ONCE + 'Draw [4] cards. The cards in your hand cost [1] Effort less this round.', [['draw', 4], ['warmHand', 1]], [null, null, { cost: 2 }],
    { traits: ['once'], pic: 'The doors of a storehouse stand wide open, sacks, barrels, spears, and hams are handed out along a line of people into the snow.' });
  n('common', 'j4_leftover', 'What Is Left Over', 'trick', 2, 1, 'Lasting. Each time a card of yours is set aside, gain [3] Guard and draw [1] card (up to [2] times a round). Leaves play when the fight ends.', [], ['Lasting. Each time a card of yours is set aside, gain [4] Guard and draw [1] card (up to [3] times a round). Leaves play when the fight ends.', null, { lasts: { gone: [['guardFlat', 4], ['draw', 1]], goneMost: 3 } }],
    { lasts: { gone: [['guardFlat', 3], ['draw', 1]], goneMost: 2 }, pic: 'A box of small iron things on a bench: nails, a hinge, a buckle, half a chain, an old hand sorts them.' });
  n('common', 'j4_grind', 'The Grindstone Turns', 'trick', 2, 2, ONCE + 'Draw [2] cards. Then every card in your hand is upgraded until the fight ends.', [['draw', 2], ['hone', true]], [ONCE + 'Draw [4] cards. Then every card in your hand is upgraded until the fight ends.', [['draw', 4], ['hone', true]]],
    { traits: ['once'], pic: 'A big wet grindstone turned by a stout woman, a line of people with axes and swords waits before it, sparks fall into a trough.' });
  n('common', 'j4_yard', 'Give Up the Yard', 'guard', 2, 1, 'This card costs all the Effort you have, and at least [1]. Gain {g4} Guard, and [10] more for each Effort this card costs. Your Guard is not removed when the next round begins.', [['guard', [4, 'paid', 10]], ['keep']],
    ['This card costs all the Effort you have, and at least [1]. Gain {g6} Guard, and [12] more for each Effort this card costs. Your Guard is not removed when the next round begins.', [['guard', [6, 'paid', 12]], ['keep']]],
    { costAll: true, pic: 'Seen from above: people run from a burning farmyard into a stone tower house, the last pulls the ladder up after her.' });
  n('common', 'j4_pullout', 'Pull It Out Again', 'attack', 2, 2, 'Deal {a16}. Then take an attack card of your choice from your discard pile into your hand. It costs [1] Effort less this round. It cannot be another Pull It Out Again.', [['hit', 16], ['exhume', 1, 1, 'attack']], ['Deal {a20}. Then take an attack card of your choice from your discard pile into your hand. It costs [2] Effort less this round. It cannot be another Pull It Out Again.', [['hit', 20], ['exhume', 1, 2, 'attack']]],
    { cond: true, pic: 'A man braces one foot against a wooden post and draws a spear out of it with both hands, his eyes on somebody else.' });
  // legendary and mythic
  n('common', 'j4_winter', 'The Last Winter at Skeld Frith', 'trick', 3, 1, ONCE + 'Draw [2] cards. Your cards cost [1] Effort less from now on, and each card you play is set aside. When a round begins with fewer than [5] cards in your draw pile and discard pile together, these cards return to your discard pile, and this effect ends.', [['draw', 2], ['power', 'lastWinter', 1]], [null, null, { cost: 0 }],
    { traits: ['once'], best: true, pic: 'Inside a longhouse with ice on the walls, people feed a bench, a loom, and a carved door post into one fire.' });
  n('common', 'j4_halvel', 'The Twice-Built Bridge of Halvel', 'trick', 3, 1, ONCE + 'Draw [1] card. For the rest of the fight, the first card you play each round that costs [2] Effort or more takes effect [2] times.', [['draw', 1], ['power', 'halvel', 1]], [null, null, { cost: 0 }],
    { traits: ['once'], best: true, pic: 'A stone bridge over a gorge, and directly above it a second, newer one, a loaded wagon on each.' });
  n('mythic', 'j4_loom', 'The Loom at Polrethan', 'trick', 4, 0, 'Lasting. This card begins every fight in play. The [3]rd card you play each round takes effect [2] times. At the end of each round in which you played fewer than [3] cards, you lose [3] Health.', [],
    ['Lasting. This card begins every fight in play. The [3]rd card you play each round takes effect [2] times. At the end of each round in which you played fewer than [3] cards, you lose [1] Health.', null, { lasts: { each: [['twiceIn', 2]], after: [['if', { played: 3 }, [], [['pay', 1]]]], opens: true } }],
    { lasts: { each: [['twiceIn', 2]], after: [['if', { played: 3 }, [], [['pay', 3]]]], opens: true }, from: 'A deed: sit a night at the loom in a hut above Polrethan, and finish the piece of cloth that is on it.', pic: 'A tall upright loom in a dark hut, its weights are small skulls of stone, three red threads run through grey cloth, a sword lies where the shuttle should be.' });
}
// ---- the repairs ----
// Old cards that expansion 3 left too strong, too weak, or lying unused. Each is written anew under its old name; a card that is painted keeps its deed. WHY says what was wrong and what the new card asks of you.
const WHY = {};
function repairs(api) { const { c, CARDS, ORDER } = api;
  const r = (id, cost, text, fx, up, o) => { const was = CARDS[id]; if (!was) throw new Error('expansion-4b: no card ' + id); o = Object.assign({ f: was.flavour, best: was.best, note: was.note, art: was.art }, o); if (!o.why) throw new Error(id + ': no reason given'); WHY[id] = o.why; delete o.why;
    if (!o.stands && /\["power"/.test(JSON.stringify(fx)) && !o.lasts) o.stands = 'fight'; if (o.needs != null && o.lights == null) o.lights = o.needs; if (!o.lights) delete o.lights; CARDS[id] = undefined; c(was.school, id, was.name, was.type, was.tier, cost, text, fx, up, o); ORDER.pop(); };
  // too strong
  r('shortestday', 3, 'This round, the enemy plays only the first card the enemy shows. Next round you have [1] more Effort. Read: [3] more instead.', [['onlyFirst', 1], ['if', 'read', [['effortNext', 3]], [['effortNext', 1]]]],
    ['This round, the enemy plays only the first card the enemy shows. Next round you draw [2] more cards and have [1] more Effort. Read: [3] more Effort instead.', [['onlyFirst', 1], ['drawNext', 2], ['if', 'read', [['effortNext', 3]], [['effortNext', 1]]]]], { cond: true, lights: 'read',
    why: 'It paid for itself: a whole round of the enemy gone, and 2 of its 3 Effort back. Now 1 of them is certain, and the others have to be earned by knowing the round beforehand, which is what The Reader does.' });
  r('acrosstheice', 3, 'Deal {a4} [4] times. This card costs [1] Effort less for each attack card you have played this round.', [['hit', 4, { times: 4 }]], ['Deal {a4} [5] times. This card costs [1] Effort less for each attack card you have played this round.', [['hit', 4, { times: 5 }]]], { lessPer: ['attackCards', 1],
    why: 'Every card made it cheaper, so it was free in any deck with a few cards for 0 Effort. Now only attack cards do: it is the last cut of a chain, and a deck has to be built for the chain.' });
  // hardly ever played, or weak
  { const words = (a, b, d) => `Choose a card in your hand. It is set aside until the fight ends. Each round: deal [${a}] damage, and [2] more for each round this Rite has stood (up to [8] more). **Released**: deal [${b}] damage. **Ripe** after [2] rounds: deal [${d}] damage instead.`;
    const fields = (a, b, d) => ({ each: [['fieldHit', [a, 'riteStood', 2, 8]]], released: [['fieldHit', b]], ripe: [['fieldHit', d]], ripeAt: 2, says: { each: `deal [${a}] damage, and [2] more for each round this Rite has stood (up to [8] more)`, released: `deal [${b}] damage`, ripe: `deal [${d}] damage` } });
    r('midwinterfire', 1, words(4, 9, 28), [['rite'], ['setAside', []]], [words(6, 12, 36), null, fields(6, 12, 36)], Object.assign({ needs: '!rite', needsText: 'A Rite of yours already stands.', lights: false, why: 'Three rounds of waiting for 2 Effort: nobody laid it. Now you feed it. A card from your hand goes into the fire, and for that it costs 1 Effort less and burns high a round sooner.' }, fields(4, 9, 28))); }
  r('ninedaysrations', 1, 'Lasting. Draw [1] card. At the start of each round, you have [1] more Effort. Leaves play after [3] rounds.', [['draw', 1]], ['Lasting. Draw [2] cards. At the start of each round, you have [1] more Effort. Leaves play after [4] rounds.', [['draw', 2]], { lasts: { each: [['effort', 1]], rounds: 4 } }], { lasts: { each: [['effort', 1]], rounds: 3 },
    why: 'A card fewer in every round to the end of the fight cost more than the Effort was worth. Now it is what its name says: food for a while, and then it is gone.' });
  r('nowheretorun', 1, 'Lasting. The enemy gains {f5} Fear. At the start of each round, the enemy loses [1] Health for each [3] Fear on the enemy (up to [6]). Leaves play at the end of a round in which you lost [8] Health or more.', [['fear', 5]],
    ['Lasting. The enemy gains {f7} Fear. At the start of each round, the enemy loses [1] Health for each [3] Fear on the enemy (up to [8]). Leaves play at the end of a round in which you lost [8] Health or more.', [['fear', 7]], { lasts: { each: [['lose', [0, 'theirFear', 1 / 3, 8]]], until: { lostNow: 8 } } }], { cond: true, lasts: { each: [['lose', [0, 'theirFear', 1 / 3, 6]]], until: { lostNow: 8 } },
    why: 'Its best part waited for the enemy to break, which most fights never see. You stand in the gate, and what is penned in wears itself out. It lasts as long as you hold the gate.' });
  r('rollwith', 1, 'Gain {g7} Guard. This round you cannot lose more than [6] Health. Your first attack next round deals [4] more damage for each Health you lose this round (up to [24] more).', [['guard', 7], ['turn', 'cap', 6], ['later', 1, [['once', [0, 'wasLost', 4, 24]]]]],
    ['Held. Gain {g9} Guard. This round you cannot lose more than [6] Health. Your first attack next round deals [4] more damage for each Health you lose this round (up to [24] more).', [['guard', 9], ['turn', 'cap', 6], ['later', 1, [['once', [0, 'wasLost', 4, 24]]]]], { traits: ['held'] }], { stands: 'round',
    why: 'You lost 6 Health for an Effort and two cards. Now the swing that hits you turns you round: each Health you let through comes back fourfold with the next attack.' });
  r('unbroken', 2, 'Lasting. Oath. Gain {g12} Guard. At the start of each round, gain [2] Guard for each Oath in your deck (up to [12]). Leaves play at the end of a round in which you lost Health.', [['guard', 12]],
    ['Lasting. Oath. Gain {g16} Guard. At the start of each round, gain [2] Guard for each Oath in your deck (up to [16]). Leaves play at the end of a round in which you lost Health.', [['guard', 16]], { lasts: { each: [['guardFlat', [0, 'oaths', 2, 16]]], until: 'someLost' } }], { traits: ['oath'], lasts: { each: [['guardFlat', [0, 'oaths', 2, 12]]], until: 'someLost' },
    why: 'More Guard than a round asks for is lost when the round ends. Now each word kept holds up the next: it gives Guard round after round, for as long as nothing comes through.' });
  r('showofforce', 1, 'The enemy gains {f6} Fear. If you have played a Companion card or a Heavy card this round, the enemy’s attack with the highest damage is not played this round.', [['fear', 6], ['if', { force: 1 }, [['delay', true]]]], ['The enemy gains {f9} Fear. If you have played a Companion card or a Heavy card this round, the enemy’s attack with the highest damage is not played this round.', [['fear', 9], ['if', { force: 1 }, [['delay', true]]]]], { cond: true, lights: { force: 1 },
    why: 'A little more Fear for each card was not worth the order of play it asked for. Now the show does something at once: the enemy thinks better of its best attack.' });
  r('holdline', 2, 'Gain {g15} Guard. Take a Companion card from your draw pile into your hand. If there is none, a Recruit is added to your hand.', [['guard', 15], ['standTo']], ['Gain {g18} Guard. [2] times: take a Companion card from your draw pile into your hand, or if there is none, a Recruit is added to your hand.', [['guard', 18], ['standTo'], ['standTo']]], {
    why: 'In a deck with two or three Companion cards it was often 18 Guard and nothing more. Now somebody always comes to the line.' });
  r('unhurried', 1, 'Lasting. At the start of each round, the enemy gains {f4} Fear and deals [4] less damage this round. Leaves play at the end of a round in which you played [4] or more cards.', [], [null, null, { cost: 0 }], { lasts: { each: [['fear', 4], ['cut', 4]], until: { played: 4 } },
    why: 'It asked for slow rounds and gave nothing that helps in a slow round. Now the calm itself holds the enemy back.' });
  r('nr_break', 1, 'Held. Deal {a9}. If you have released a Rite this round, deal {a9} again.', [['if', 'released', [['hit', 9, { times: 2 }]], [['hit', 9]]]], ['Held. Deal {a9}. If you have released a Rite this round, deal {a9} again. If that Rite was Ripe, deal {a9} a third time.', [['if', 'releasedRipe', [['hit', 9, { times: 3 }]], [['if', 'released', [['hit', 9, { times: 2 }]], [['hit', 9]]]]]]], { traits: ['held'], cond: true, lights: 'released',
    why: 'It wanted to be in your hand in the one round in which a Rite is let go. Held, it can wait for that round, as the water behind the dam did.' });
  r('unstained', 1, 'Oath. Deal {a8}. If you have lost no Health in this fight, draw [1] card.', [['hit', 8], ['if', 'unhurt', [['draw', 1]]]], ['Oath. Deal {a11}. If you have lost no Health in this fight, draw [1] card.', [['hit', 11], ['if', 'unhurt', [['draw', 1]]]]], { traits: ['oath'], cond: true, lights: 'unhurt',
    why: 'A common card that hit as hard as a rare one for as long as you were whole, which is most of a fight. Now the white surcoat keeps you moving: it is worth its Effort always, and a card more while it is clean.' });
}

const api = { cards, repairs, CARDS, PIC, QUOTES, WHY };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Expansion4b = api;
})(typeof self !== 'undefined' ? self : this);
