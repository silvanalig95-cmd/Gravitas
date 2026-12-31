// Gravitas — the fourth expansion, part 4C: The Drowned Shore (design/EXPANSION-4.md). 10 enemies with their cards, trophies, plans, tempers and voices.
// It is one file so that it can be read whole. The catalogues take their part of it with one marked line each:
//   design/cards/foes.js          require('./expansion-4c.js').foes(...)      the enemies, their cards and their trophies
//   design/cards/foe-scripts.js   require('./expansion-4c.js').scripts(...)   their plans
//   design/cards/tempers.js       require('./expansion-4c.js').tempers(...)   what an enemy does once it is broken
//   design/cards/voices.js        require('./expansion-4c.js').voices(...)    what they say in a fight
// The gear, the followers and the events of this part are in play/game/data/x4c.js. The rules are in play/game/fight.js and play/game/run.js under "EXPANSION 4c", their words in play/game/EFFECTS.md.
//   PIC   for each card one line on what its picture shows
// Each enemy asks one question, and its rule (`law`: a name and its words, shown beside the enemy) is what asks it:
//   Lamps of Arness    strike first and learn which attack is false, or block both?      Crew      how much Guard can you leave standing?
//   Net off Thorness   which card do you leave in your hand?                              Whale     do you hit it hard in a round in which it hits back?
//   Grey Horse         do you attack at all this round?                                   Thold     when do you pull out the next stake?
//   People of Ravensey many small hits, or a few large ones?                              Dyke-Reeve  when does the wall break, and who has Guard then?
//   Long Woman         how many cards can you afford to play?                             Lagvar  what do you keep for the flood?
// New fields on an enemy: lure, nets, deep, folk, rope, breath, rolls, stakes, wall, tide (what each does: EFFECTS.md, "Expansion 4, The Drowned Shore").
(function (root) { 'use strict';
const PIC = {}, IDS = ['w4_lamps', 'w4_net', 'w4_horse', 'w4_nix', 'w4_village', 'w4_crew', 'w4_whale', 'w4_thold', 'w4_reeve', 'w4_skorvald'];

// Lines from real works, lightly modernised: { text as the game shows it, original, source }
const SRC = { P: 'The Old English Physiologus, tr. A. S. Cook and J. H. Pitman, the prose of Cook (Project Gutenberg 14529)', K: 'T. Keightley, The Fairy Mythology (Project Gutenberg 41006)', T: 'Tacitus, Germany, tr. T. Gordon (Project Gutenberg 2995)', C: 'The Anglo-Saxon Chronicle, tr. J. Ingram (Project Gutenberg 657)', S: 'Sir Patrick Spens, in W. Scott, Minstrelsy of the Scottish Border, vol. I (Project Gutenberg 12742)', E: 'Egil’s Saga, tr. W. C. Green, 1893: Sonatorrek' };
const QUOTES = {
  w4_whale: { text: 'Sailors think it is an island. They tie their ships to it and light a fire.', original: 'seamen imagine they are gazing upon an island, and moor their high-prowed ships with cables to that false land', source: SRC.P },
  w4_horse: { text: 'A fine apple-grey horse stands on the shore. Whoever mounts it is carried into the water.', original: 'If any one is so foolish as to mount him, he gallops off, and plunges into the sea with his burden.', source: SRC.K },
  w4_thold: { text: 'They smothered cowards in mud and bogs, under a heap of hurdles. Thold was no coward, and he has not stayed down.', original: 'they smother in mud and bogs under an heap of hurdles', source: SRC.T },
  w4_village: { text: 'The sea ran further up the land than it ever did before. Ravensey is under it, and so are its people.', original: 'ran so far up as it never did before, overwhelming many towns, and an innumerable multitude of people', source: SRC.C + ', year 1014' },
  crewIn: { text: 'And still the sea came in.', original: 'But still the sea came in.', source: SRC.S },
  crewOut: { text: 'Let not the sea come in.', original: 'And let na the sea come in.', source: SRC.S },
  skorvaldKin: { text: 'The wave has cut the cord of my kin.', original: 'Cut hath the billow', source: SRC.E },
  skorvaldBreach: { text: 'The breach was woeful, where the wave broke in.', original: 'Most woful the breach,', source: SRC.E },
};

// ------------------------------------------------------------------------------------------------------------------- the enemies, their cards and their trophies
function foes(api) { const { cards, foes } = api, KNOWN = 'The cards it has shown. After one fight, the whole deck.', RISK = 'None. It is the first card of the fight.', YIELD = 'You lose half your coin, rounded up. Coin the enemy took from you during the fight is not returned.';
  const e = (id, name, type, text, fx, o) => { if (cards[id]) throw new Error('card id used twice: ' + id); cards[id] = Object.assign({ id, name, type, kind: 'enemy', school: 'enemy', enemy: true, cost: null, tier: null, text, fx, up: null }, o.more); PIC[id] = o.pic; };
  const pair = (id, of, name, S, T, tname) => { cards['s_' + id] = Object.assign({ id: 's_' + id, name, kind: 'signature', school: 'enemy', enemy: true, of }, S); cards['t_' + id] = Object.assign({ id: 't_' + id, name: tname || name, kind: 'trophy', school: 'trophy', of, tier: 2 }, T); };
  const foe = (id, sig, o) => { foes[id] = Object.assign({ stage: 2, role: 'ordinary', breakAt: 0, natures: [], pace: 2, hand: ['s_' + sig, o.plain], mind: 'cycle', grow: 1, deck: [], adds: [], signature: 's_' + sig, trophy: 't_' + sig, signatures: [['s_' + sig, 't_' + sig]], from: 0,
    knownAfter: KNOWN, offer: { chance: .5, risk: RISK }, origin: 'the fourth expansion, part 4C: The Drowned Shore', shore: true }, o); };

  // ==== 1. THE LAMPS OF ARNESS ==== one of their attacks is false. Strike first, and you learn which
  pair('w4lamp', 'w4_lamps', 'Steer for the Light',
    { type: 'attack', text: 'Deals {a7}. You lose [3] coin.', fx: [['hit', 7], ['coin', -3]] },
    { type: 'trick', cost: 1, traits: ['once'], text: '**Once in a fight**. One of the attacks the enemy shows, chosen by chance, is not played this round.', fx: [['falseOne']], up: { text: '**Once in a fight**. One of the attacks the enemy shows, chosen by chance, is not played this round. Draw [2] cards.', fx: [['falseOne'], ['draw', 2]] }, fits: 'Every deck, in the round in which one attack is too many. Against a single attack it never fails.' }, 'A Light Where There Is None');
  e('w4_lampup', 'The Lamp Goes Up', 'guard', 'The enemy gains {g5} Guard. Next round, the enemy must lose [4] more Health before you see which attack is false.', [['guard', 5], ['lureMore', 4]], { pic: 'Two men on a cliff at night hoisting a lantern on a pole, black surf and a small ship far below.' });
  e('w4_salvage', 'Salvage', 'guard', 'The enemy gains {g3} Guard, and [1] more for each coin the enemy has taken from you in this fight (up to [6] more).', [['guard', [3, 'tookCoin', 1, 6]]], { pic: 'A beach at first light, men and women dragging chests and barrels out of the surf past a body lying face down.' });
  foe('w4_lamps', 'w4lamp', { name: 'The Lamps of Arness', plural: true, fig: 'cutpurse', plain: 'e_cudgel', stage: 1,
    line: 'They hang a lamp where there is no harbour. In the morning they go down and collect what has come ashore.',
    law: { name: 'False Light', text: 'When the enemies show [2] attacks or more, one of them is false: it is not played. You do not know which one. Once the enemies have lost {find} Health in this round, you see it.' }, lure: { find: [6, .5] },
    habit: 'The enemies show 2 attacks in each round, and one of them is false. You see which one once they have lost enough Health in that round.',
    twist: 'Attack before you block. If you know the false attack, you need Guard for the other one only. Steer for the Light is the one that costs you coin.',
    body: [32, 5], breakAt: 9, yields: YIELD, schools: { draws: ['quick'], punishes: ['counter'] }, teaches: 'That it matters what you play first.', scaling: 'Health 32, and 5 more a level. Every attack 1 stronger a level.', spoils: { slain: 'What the last ship carried.', broken: 'They leave the lamp and run.' },
    end: { slain: 'The lamp is out. It is dark on the cliff now, as it should be.', broke: 'They run inland. The lamp still burns, and you put it out.' } });

  // ==== 2. THE NET OFF THORNESS ==== what you leave in your hand is caught, and you get it back for nothing
  pair('w4haul', 'w4_net', 'Hauled In',
    { type: 'attack', text: 'Deals {a6}, and [3] more for each card of yours in the net (up to [9] more).', fx: [['hit', [6, 'netted', 3, 9]]] },
    { type: 'trick', cost: 0, traits: ['once'], text: '**Once in a fight**. Choose a card in your draw pile. It comes into your hand [2] rounds from now, and costs [0] Effort in that round.', fx: [['haul', 2]], needs: 'drawNotEmpty', needsText: 'Your draw pile is empty.', up: { text: '**Once in a fight**. Choose a card in your draw pile. It comes into your hand next round, and costs [0] Effort in that round.', fx: [['haul', 1]] }, fits: 'A deck with one very expensive card that decides the fight.' });
  e('w4_meshes', 'Fine Mesh', 'guard', 'The enemy gains {g6} Guard. At the end of this round, the net catches [1] card more.', [['guard', 6], ['netMore', 1]], { pic: 'Tarred net stretched close to the eye, a gauntlet, a comb and a child’s shoe hanging in the meshes under green water.' });
  e('w4_leadline', 'The Lead Line', 'attack', 'Deals {a4} [2] times.', [['hit', 4, { times: 2 }]], { pic: 'A rope hung with lead weights whipping up out of the shallows round a man’s knees.' });
  foe('w4_net', 'w4haul', { name: 'The Net off Thorness', natures: ['mindless', 'fearless'], fig: 'drowned-man', plain: 'w4_leadline', stage: 2,
    line: 'Forty yards of net that nobody has hauled in for years. It still catches.',
    law: { name: 'In the Net', text: 'At the end of each round, the card in your hand that costs the most Effort goes into the net. Burdens are passed over. After [2] rounds in the net it comes back into your hand, and costs [0] Effort in that round. Each attack of the enemy deals {each} more damage for each card in the net.' }, nets: { stay: 3, each: [2, .1], most: 3 },
    habit: 'The most expensive card you have left at the end of a round is caught. It comes back later and costs nothing then. For each card in the net, the enemy’s attacks deal more damage.',
    twist: 'You choose what is caught. An expensive card you cannot pay for now comes back free, if you can bear the stronger attacks until then. With an empty hand the net stays empty.',
    body: [38, 6], schools: { draws: ['heavy'], punishes: ['nerve'] }, teaches: 'What the card you did not play is worth.', scaling: 'Health 38, and 6 more a level. Every attack 1 stronger a level.', spoils: { slain: 'What else hung in the meshes.', broken: 'It does not break.' },
    end: { slain: 'The net lies on the shingle in pieces. Nothing in it moves.' } });

  // ==== 3. THE GREY HORSE OF THULL MERE ==== all or nothing: the first attack card takes you into the water
  pair('w4under', 'w4_horse', 'Under With You',
    { type: 'attack', text: 'Deals {a7}. If you have played an attack card this round, you are **Winded** (next round you have [1] less Effort).', fx: [['hit', 7], ['if', 'inWater', [['effortNext', -1]]]] },
    { type: 'attack', cost: 1, text: 'Deal {a7}. Until this round ends, each of your attacks and each of the enemy’s attacks deals [4] more damage.', fx: [['hit', 7], ['bothEdge', 4]], up: { text: 'Deal {a8}. Until this round ends, each of your attacks and each of the enemy’s attacks deals [6] more damage.', fx: [['hit', 8], ['bothEdge', 6]] }, fits: 'Many small attacks in one round, best in one in which the enemy shows no attack.' }, 'Into the Water');
  e('w4_touchit', 'It Lets You Touch It', 'guard', 'The enemy gains {g6} Guard. Next round, your first attack deals [5] more damage.', [['guard', 6], ['onceNextMe', 5]], { pic: 'A hand laid on the wet neck of a pale grey horse at the edge of a black lake, water running from its mane.' });
  e('w4_hooves', 'Hooves the Wrong Way Round', 'attack', 'Deals {a4} [2] times.', [['hit', 4, { times: 2 }]], { pic: 'A grey horse rearing in the shallows, its hooves set backwards on the legs, spray flying.' });
  foe('w4_horse', 'w4under', { name: 'The Grey Horse of Thull Mere', natures: ['fearless'], fig: 'hound-keeper', plain: 'w4_hooves', stage: 2,
    line: QUOTES.w4_horse.text,
    law: { name: 'Into the Water', text: 'In a round in which you play an attack card, you are in the water: each attack of the enemy deals {into} more damage. In a round in which you play none, each deals {out} less. Only attack cards count, and one is enough.' }, deep: { into: [3, .34], out: 3 },
    habit: 'If you play an attack card in a round, all attacks of the enemy deal more damage in that round. If you play none, they deal less. It Lets You Touch It makes your first attack next round stronger, and Under With You often comes in that same round.',
    twist: 'One attack costs you as much as four. Attack with everything in a round, or not at all. The best round for it is the one in which the enemy attacks least.',
    body: [38, 6], schools: { draws: ['tempo'], punishes: ['quick'] }, teaches: 'That a half round of attacks is the worst of both.', scaling: 'Health 38, and 6 more a level. Every attack 1 stronger a level.', spoils: { slain: 'What the riders before you had on them.', broken: 'It does not break.' },
    end: { slain: 'The horse goes down in the shallows. What lies there afterwards is weed and foam.' } });

  // ==== 4. THE LONG WOMAN OF THE OURN ==== every card you play uses breath
  pair('w4stay', 'w4_nix', 'Stay a While',
    { type: 'attack', text: 'Deals {a5}, and [2] more for each breath you have used up (up to [12] more).', fx: [['hit', [5, 'breathGone', 2, 12]]] },
    { type: 'attack', cost: 1, text: 'Deal {a10}. You can play no more cards this round. Next round you have [1] more Effort for each Effort you have left (up to [2]).', fx: [['hit', 10], ['saved', 2], ['shut', 0]], up: { text: 'Deal {a13}. You can play no more cards this round. Next round you have [1] more Effort for each Effort you have left (up to [3]).', fx: [['hit', 13], ['saved', 3], ['shut', 0]] }, fits: 'A deck of expensive cards that wants one great round after a short one.' });
  e('w4_handonhead', 'A Hand on Your Head', 'guard', 'The enemy gains {g5} Guard. At the end of this round you lose [1] breath.', [['guard', 5], ['breathTake', 1]], { pic: 'A very long white hand resting flat on the crown of a man’s head at the waterline, pressing down without haste.' });
  e('w4_weedhair', 'Hair Like Weed', 'attack', 'Deals {a5}. If you have no breath left, the enemy deals {a5} once more.', [['hit', 5], ['if', 'noBreath', [['hit', 5]]]], { pic: 'Long green-black hair drifting out over a river from under a stone bridge and winding round a swimmer’s arm.' });
  foe('w4_nix', 'w4stay', { name: 'The Long Woman of the Ourn', fig: 'bog-witch', plain: 'w4_weedhair', natures: ['fearless'], stage: 2,
    line: 'She sits under the bridge with the water up to her mouth. She has been alone there for a long time.',
    law: { name: 'Held Under', text: 'You have {full} breath. Each card you play uses [1]. At the start of each round you get {back} back, but never more than {full} in all. While you have none left, each card you play costs you {hurt} Health.' }, breath: { full: 6, back: 2, hurt: [2, .34] },
    habit: 'Each card you play uses 1 breath, whatever it costs, and only 2 come back each round. Without breath, each card costs you Health. Stay a While deals 2 more damage for each breath you have used up.',
    twist: 'Play few cards, and strong ones. A round with 1 card gives you breath for a long one. Free cards are not free here.',
    body: [38, 6], schools: { draws: ['heavy'], punishes: ['quick'] }, teaches: 'That each card has to be worth playing.', scaling: 'Health 38, and 6 more a level. Every attack 1 stronger a level.', spoils: { slain: 'Rings, buckles, and a purse, from the river bed.', broken: 'It does not break.' },
    end: { slain: 'She lets go. The river takes her away under the bridge.' } });

  // ==== 5. THE PEOPLE OF RAVENSEY ==== more come up each round, and each hit sends one back
  pair('w4parish', 'w4_village', 'The Whole Parish',
    { type: 'attack', text: 'Deals {a4}, and [1] more for each villager who is there (up to [6] more).', fx: [['hit', [4, 'folk', 1, 6]]] },
    { type: 'attack', cost: 2, text: 'Deal {a4}, once for each round of this fight so far (up to [4] times).', fx: [['hit', 4, { times: [1, 'gone', 1, 3] }]], up: { text: 'Deal {a5}, once for each round of this fight so far (up to [5] times).', fx: [['hit', 5, { times: [1, 'gone', 1, 4] }]] }, fits: 'Slow decks, and all that makes each attack stronger.' });
  e('w4_doors', 'Door by Door', 'guard', 'The enemy gains {g6} Guard. Next round, [2] villagers more come up.', [['guard', 6], ['folkMore', 2]], { pic: 'A drowned village street under grey-green water, a figure stepping out of each open door, all turned the same way.' });
  e('w4_wethands', 'Wet Hands', 'attack', 'Deals {a2} [2] times.', [['hit', 2, { times: 2 }]], { pic: 'Many pale wrinkled hands reaching from the dark water for the hem of a coat.' });
  e('w4_knowyou', 'They Think They Know You', 'trick', 'The enemy gains {g5} Guard. A **Dread** is added to your discard pile for this fight.', [['guard', 5], ['burden', 'dread']], { pic: 'A drowned old woman holding out both arms and smiling, weed in her cap, a crowd behind her in the mist.' });
  foe('w4_village', 'w4parish', { name: 'The People of Ravensey', plural: true, natures: ['dead'], fig: 'drowned-man', plain: 'w4_wethands', stage: 3,
    line: QUOTES.w4_village.text,
    law: { name: 'They Come Up the Street', text: 'The fight begins with {start} villagers. At the start of each later round, {come} more come up out of the water, but there are never more than {most}. Each attack of the enemies deals [1] more damage for each villager who is there. Each hit of yours that takes Health sends [1] villager back.' }, folk: { start: 2, come: 2, most: 6 },
    habit: 'Two more villagers come each round, and each of them makes every attack 1 stronger. Each hit of yours that takes Health sends one back, however small it is.',
    twist: 'Count hits, not damage. Two small attacks each round hold their number where it is. A deck of single great blows has to be quick.',
    body: [44, 7], schools: { draws: ['quick'], punishes: ['heavy'] }, teaches: 'What a small hit is worth.', scaling: 'Health 44, and 7 more a level. Every attack 1 stronger a level.', spoils: { slain: 'The parish chest, with the lock rusted through.', broken: 'They do not break.' },
    end: { slain: 'They go back down the street, one after the other, and the doors close.' } });

  // ==== 6. THE CREW OF THE WIDOW’S DOWRY ==== what counts is the Guard that is left
  pair('w4rope', 'w4_crew', 'Haul Away',
    { type: 'attack', text: 'Deals {a6}. If the rope has been pulled to the enemies’ side, the enemy deals {a11} instead.', fx: [['if', 'ropeTheirs', [['hit', 11]], [['hit', 6]]]] },
    { type: 'attack', cost: 1, text: 'Deal {a6}, and [1] more for each Guard you have more than the enemy (up to [12] more).', fx: [['hit', [6, 'guardOver', 1, 12]]], up: { text: 'Deal {a8}, and [1] more for each Guard you have more than the enemy (up to [16] more).', fx: [['hit', [8, 'guardOver', 1, 16]]] }, fits: 'A deck of Guard cards that also wants to win.' });
  e('w4_belay', 'Belay', 'guard', 'The enemy gains {g10} Guard.', [['guard', 10]], { pic: 'Six drowned sailors braced in a line on a wreck’s tilted deck, a thick wet rope tight over their shoulders.' });
  e('w4_oar', 'With the Oar', 'attack', 'Deals {a4} [2] times.', [['hit', 4, { times: 2 }]], { pic: 'A broken oar swung two-handed by a drowned man with crabs in his beard, water arcing off the blade.' });
  foe('w4_crew', 'w4rope', { name: 'The Crew of the Widow’s Dowry', plural: true, natures: ['dead'], fig: 'reaver-chief', plain: 'w4_oar', stage: 3,
    line: 'Twelve oarsmen, and a rope. The other end of it is round your waist.',
    law: { name: 'The Rope', text: 'When a round ends, the side with more Guard left pulls the rope [1] step its way. After {need} steps to their side you go under: you lose {bite} Health and draw [1] card fewer next round. After {need} steps to your side they are pulled ashore: they lose {bite} Health and play only their first card next round. Then the rope is in the middle again.' }, rope: { need: 2, bite: [9, .7] },
    habit: 'Their attacks eat your Guard, and Belay gives them Guard of their own. Whoever has more Guard left when the round ends pulls the rope one step.',
    twist: 'Enough Guard is not enough here: have more left than they have. Attacks that only take their Guard away help you pull as well.',
    body: [44, 7], schools: { draws: ['counter'], punishes: ['blood'] }, teaches: 'What Guard is worth that nobody has hit.', scaling: 'Health 44, and 7 more a level. Every attack 1 stronger a level.', spoils: { slain: 'The widow’s dowry. It is a small chest.', broken: 'They do not break.' },
    end: { slain: 'The rope goes slack. You pull in the end of it, and there is nobody there.' } });

  // ==== 7. THE WHALE AT BRACKMOUTH ==== the more it loses this round, the harder it hits this round
  pair('w4roll', 'w4_whale', 'It Rolls Over',
    { type: 'attack', text: 'Deals {a7}. The enemy gains {g5} Guard.', fx: [['guard', 5], ['hit', 7]] },
    { type: 'guard', cost: 1, text: 'Gain {g5} Guard, and [1] more for each [2] Health the enemy has lost this round (up to [10] more).', fx: [['guard', [5, 'lostThisRound', .5, 10]]], up: { text: 'Gain {g7} Guard, and [1] more for each [2] Health the enemy has lost this round (up to [14] more).', fx: [['guard', [7, 'lostThisRound', .5, 14]]] }, fits: 'Decks that attack first and block with what is left.' });
  e('w4_tail', 'The Tail Comes Down', 'attack', 'Deals {a13}.', [['hit', 13]], { pic: 'The black flukes of a whale falling out of the sky onto a small boat, men leaping from both sides.' });
  e('w4_tailup', 'The Tail Goes Up', 'trick', '**Wind-up**: next round the enemy plays **The Tail Comes Down**. **Spoil** [14].', [], { more: { wind: 'w4_tail', spoil: 14 }, pic: 'A whale’s huge tail standing upright out of a grey sea against the light, water streaming off it.' });
  e('w4_liesstill', 'It Lies Still', 'guard', 'The enemy gains {g6} Guard.', [['guard', 6]], { pic: 'A long grey back like an island in calm shallows, grass-green weed on it and gulls standing in a row.' });
  e('w4_blows', 'It Blows', 'trick', 'The enemy heals [4] Health. Next round you draw [1] card fewer.', [['heal', 4], ['drawNext', -1]], { pic: 'A foul grey spout bursting from a whale’s blowhole over men in a skiff who cover their faces.' });
  foe('w4_whale', 'w4roll', { name: 'The Whale at Brackmouth', role: 'gatekeeper', fig: 'wildman', plain: 's_w4roll', stage: 3,
    line: QUOTES.w4_whale.text,
    law: { name: 'What It Feels', text: 'For each {per} Health the enemy has lost in a round, each of its attacks deals [1] more damage in that round (up to {most} more).' }, rolls: { per: 3, most: 12 },
    habit: 'The more Health the enemy loses in a round, the harder its attacks hit in the same round. In the rounds of It Lies Still it does not attack.',
    twist: 'Hit it hard in the rounds in which it does not attack, and little or not at all in the others. If you must hit it before The Tail Comes Down, have the Guard for it.',
    body: [60, 9], schools: { draws: ['bleed'], punishes: ['heavy'] }, teaches: 'That there is a round for a great attack.', scaling: 'Health 60, and 9 more a level. Every attack 1 stronger a level.', spoils: { slain: 'A share of the oil. Brackmouth will burn it all winter.', broken: 'It does not break.' },
    end: { slain: 'The whale lies still, and this time it is dead. People come running with buckets.' } });

  // ==== 8. THOLD UNDER THE HURDLE ==== you say how fast this goes
  pair('w4peat', 'w4_thold', 'The Weight of the Peat',
    { type: 'attack', text: 'Deals {a7}. If [2] stakes or more are out, you are also **Crowded** (next round you draw [1] card fewer).', fx: [['hit', 7], ['if', 'loose', [['drawNext', -1]]]] },
    { type: 'trick', cost: 0, traits: ['once'], text: '**Once in a fight**. For the rest of the fight you have [1] more Effort each round, this round too, and each attack of the enemy deals [2] more damage.', fx: [['effort', 1], ['power', 'stake', 1], ['foeStronger', 2]], up: { text: '**Once in a fight**. For the rest of the fight you have [1] more Effort each round, this round too, and each attack of the enemy deals [1] more damage.', fx: [['effort', 1], ['power', 'stake', 1], ['foeStronger', 1]] }, fits: 'Decks that can use the Effort at once. In a long fight it kills you.' }, 'Pull Out the Stake');
  e('w4_onehand', 'One Hand Out', 'guard', 'The enemy gains {g7} Guard. The enemy heals [2] Health.', [['guard', 7], ['heal', 2]], { pic: 'A leather-brown hand with perfect fingernails pushed up between the woven sticks of a hurdle, black water round it.' });
  e('w4_withy', 'The Rope Round His Neck', 'attack', 'Deals {a5}. Next round, your first attack deals [4] less damage.', [['hit', 5], ['onceNextMe', -4]], { pic: 'A brown bog-tanned man rising from peat with a plaited cord tight round his neck, its free end lashing out.' });
  foe('w4_thold', 'w4peat', { name: 'Thold Under the Hurdle', role: 'gatekeeper', natures: ['dead'], fig: 'barrow-wight', plain: 'w4_withy', stage: 2, odd: 'stakes',
    line: QUOTES.w4_thold.text,
    law: { name: 'Three Stakes', text: 'Three stakes hold the hurdle down. While 3 are in, the enemy can lose at most {c3} Health in a round. With 2 it is {c2}, with 1 it is {c1}, and with none there is no limit. For each stake that is out, each attack of the enemy deals {each} more damage. Once in a round you may pull out a stake. From round {from} on, one comes out by itself every {every} rounds.' }, stakes: { c3: [10, 1], c2: [16, 1.5], c1: [24, 2], each: 2, from: 5, every: 3 },
    habit: 'While the stakes are in, the enemy can lose only so much Health in a round, and it is weak. Each stake that comes out lifts that limit and makes its attacks stronger.',
    twist: 'Pull out a stake when you hold more attacks than the limit lets through, or when you have the Guard for what comes. If you wait, they come out by themselves, and not when it suits you.',
    body: [50, 8], schools: { draws: ['tempo'], punishes: ['blood'] }, teaches: 'To choose the speed of a fight.', scaling: 'Health 50, and 8 more a level. Every attack 1 stronger a level.', spoils: { slain: 'A gold ring that was put into the bog with him.', broken: 'It does not break.' },
    end: { slain: 'He sinks. You lay the hurdle over him again, and more stones than before.' } });

  // ==== 9. THE DYKE-REEVE OF WENDNESS ==== all that Guard stops goes into the wall
  pair('w4breach', 'w4_reeve', 'Into the Breach With You',
    { type: 'attack', text: 'Deals {a8}. If the wall has [8] strength or less, the enemy deals {a12} instead.', fx: [['if', 'wallLow', [['hit', 12]], [['hit', 8]]]] },
    { type: 'attack', cost: 1, text: 'You and the enemy lose all Guard. Then deal {a6}, and [1] more for each [2] Guard that was lost (up to [12] more).', fx: [['breach'], ['hit', [6, 'breached', .5, 12]]], up: { text: 'You and the enemy lose all Guard. Then deal {a8}, and [1] more for each [2] Guard that was lost (up to [16] more).', fx: [['breach'], ['hit', [8, 'breached', .5, 16]]] }, fits: 'A deck with much Guard, in a round in which it needs none.' }, 'The Wall Breaks');
  e('w4_mend', 'Mend the Wall', 'guard', 'The enemy gains {g7} Guard. At the end of this round, the wall gets [5] strength back.', [['guard', 7], ['mendWall', 5]], { pic: 'Men with sods and wet straw kneeling in a gap of a sea dyke at night, the water a hand’s breadth from the top.' });
  e('w4_spades', 'Twenty Spades', 'attack', 'Deals {a3} [3] times.', [['hit', 3, { times: 3 }]], { pic: 'A row of long narrow dyke spades swung down together by men up to their knees in mud.' });
  foe('w4_reeve', 'w4breach', { name: 'The Dyke-Reeve of Elderhithe', role: 'gatekeeper', plural: false, fig: 'magistrate', plain: 'strike', stage: 3,
    line: 'His law is old and short: whoever will not mend the dyke is built into it.',
    law: { name: 'The Sea-Wall', text: 'You fight on the dyke. All damage that Guard blocks, yours or the enemy’s, comes off the strength of the wall. It has {wall}. If it has none left when a round ends, it breaks: you and the enemy lose {water} Health each, and Guard you have left blocks it. Then it is built up again.' }, wall: { wall: [20, 2], water: [8, .6] },
    habit: 'Damage that is blocked, on either side, wears the wall down. When it breaks, the water takes the same Health from both sides, less what Guard is left.',
    twist: 'You decide when the wall breaks. Let it be a round in which you have Guard left and the enemy has none. In any other round, block less or attack around its Guard.',
    body: [50, 8], breakAt: 12, yields: YIELD, schools: { draws: ['counter'], punishes: ['nerve'] }, teaches: 'That what you stop has to go somewhere.', scaling: 'Health 50, and 8 more a level. Every attack 1 stronger a level.', spoils: { slain: 'The dyke money of three parishes.', broken: 'He gives you the dyke money, and his spade.' },
    end: { slain: 'The Dyke-Reeve is dead. His men pick up their spades and go back to work.', broke: 'He walks away along the dyke and looks at the water, not at you.' } });

  // ==== 10. SKORVALD HALF-TIDE ==== the lord: ebb and flood, for both sides
  pair('w4ninth', 'w4_skorvald', 'The Ninth Wave',
    { type: 'attack', text: 'Deals {a13}.', fx: [['hit', 13]] },
    { type: 'trick', cost: 2, tier: 4, traits: ['once'], text: '**Once in a fight**. For the rest of the fight: in rounds with an even number, each of your attacks deals [4] more damage. In rounds with an odd number, each of your Guard cards gives [4] more Guard.', fx: [['power', 'ebbflood', 4]], up: { cost: 1 }, fits: 'Decks that attack in one round and block in the next.' }, 'The Turn of the Tide');
  e('w4_goesout', 'The Sea Goes Out', 'trick', '**Wind-up**: next round the enemy plays **The Ninth Wave**. **Spoil** [11].', [], { more: { wind: 's_w4ninth', spoil: 11 }, pic: 'A harbour bay suddenly dry to the horizon, boats lying on their sides, a far white line of water beginning to rise.' });
  e('w4_crews', 'Eleven Drowned Crews', 'attack', 'Deals {a4} [2] times.', [['hit', 4, { times: 2 }]], { pic: 'Ranks of drowned reavers wading ashore through surf at dusk, shields hung with mussels, their dead king in front.' });
  e('w4_mussels', 'Mussels on the Shield', 'guard', 'The enemy gains {g9} Guard.', [['guard', 9]], { pic: 'A round shield so thick with mussels and barnacles that its painted device can hardly be seen, a grey arm behind it.' });
  e('w4_silt', 'Grey Silt', 'trick', 'The enemy gains {g5} Guard. Next round you draw [1] card fewer.', [['guard', 5], ['drawNext', -1]], { pic: 'A pair of legs sunk to the shin in shining grey mud, ripples closing in from the sea.' });
  e('w4_spring', 'Spring Tide', 'trick', 'The enemy gains {g5} Guard. For the rest of the fight, ebb and flood change each attack by [1] more.', [['guard', 5], ['tideMore', 1]], { pic: 'A full moon low over a flooded land, only church towers and tree tops above the water.' });
  foe('w4_skorvald', 'w4ninth', { name: 'Lagvar Half-Tide', role: 'boss', natures: ['dead'], fig: 'reaver-chief', plain: 'w4_crews', stage: 4,
    line: 'A sea-king who drowned off Arness with eleven ships. He says that all land the sea covers is his, and he is bringing the sea.',
    law: { name: 'The Tide', text: 'In rounds with an odd number the tide is out: each attack, yours or the enemy’s, deals {by} less damage. In rounds with an even number it is in: each attack deals {by} more. From round {from} on, both numbers are {more} higher.' }, tide: { by: [3, .25], from: 7, more: 2 },
    habit: 'Odd rounds weaken every attack, and even rounds strengthen every attack, on both sides. The Sea Goes Out always comes at low water, and The Ninth Wave falls at high water.',
    twist: 'At low water, stop The Sea Goes Out and prepare: Hex, Guard that stays, Effort, cards for next round. At high water, many small attacks gain the most, and so do his.',
    body: [72, 11], schools: { draws: ['quick'], punishes: ['heavy'] }, teaches: 'That a round can be kept for the next one.', scaling: 'Health 72, and 11 more a level. Every attack 1 stronger a level.', spoils: { slain: 'What eleven ships had taken along this coast.', broken: 'He does not break.' },
    end: { slain: 'Lagvar goes under with the tide. In the morning there are fields again where the sea was.' } });
}

// ------------------------------------------------------------------------------------------------------------------- their plans (how a plan is written: foe-scripts.js)
function scripts(api) { const { s } = api;
  s('w4_lamps', { turn: ['s_w4lamp e_cudgel w4_lampup', 'e_hook e_cudgel e_dirt', 's_w4lamp e_hook w4_salvage', 'e_cudgel e_hook w4_lampup'], more: 'e_cudgel e_dirt e_jostle' });                                                   // always two attacks, and one of them is not there
  s('w4_net', { turn: ['w4_leadline w4_meshes', 's_w4haul e_dirt', 'e_dragdown w4_meshes', 's_w4haul e_wishill +e_dirt'], more: 'e_wishill e_dragdown' });                                                                        // it fills, and then it is hauled
  s('w4_horse', { turn: ['w4_hooves w4_touchit', 's_w4under e_latch', 'w4_touchit e_wishill', 's_w4under w4_touchit +e_hackles'], more: 'e_hackles x_mirefoot' });                                                                  // the third round is the one to ride in
  s('w4_nix', { turn: ['w4_weedhair w4_handonhead', 's_w4stay x_mirefoot', 'e_dragdown w4_handonhead', 's_w4stay w4_weedhair +e_wishill'], more: 'e_dragdown x_mirefoot' });                                                       // she takes breath, and then counts it
  s('w4_village', { turn: ['w4_wethands w4_doors', 's_w4parish w4_knowyou', 'w4_wethands w4_knowyou', 's_w4parish e_gravedust +w4_doors'], more: 'e_gravedust w4_knowyou' });                                                    // the street fills
  s('w4_crew', { turn: ['w4_oar w4_belay', 's_w4rope e_chill', 'w4_oar e_jostle', 's_w4rope w4_belay +e_wishill'], more: 'e_chill e_wishill' });                                                                                    // two rounds in which they hold, two in which they strike
  s('w4_whale', { turn: ['s_w4roll w4_blows', 'w4_liesstill w4_tailup', 's_w4roll e_thrash', 'w4_liesstill w4_blows', 's_w4roll w4_tailup', 's_w4roll e_jostle'], hurt: ['s_w4roll w4_tailup', 's_w4roll e_jostle', 'e_thrash w4_blows', 'w4_liesstill w4_tailup', 's_w4roll e_thrash'], rise: [8], more: 'e_stiffen w4_blows' });   // an island, and then a tail
  s('w4_thold', { turn: ['w4_withy w4_onehand', 's_w4peat e_dirge?loose:e_wishill', 'e_gravedust w4_onehand', 's_w4peat w4_withy?loose:x_mirefoot'], hurt: ['s_w4peat w4_onehand', 'w4_withy e_gravedust e_wishill', 's_w4peat x_mirefoot'], rise: [8], more: 'e_gravedust x_mirefoot w4_onehand' });     // with two stakes out he uses both hands
  s('w4_reeve', { turn: ['w4_spades w4_mend', 's_w4breach e_order', 'strike e_jostle', 's_w4breach w4_mend', 'w4_spades e_dirt'], hurt: ['s_w4breach e_order', 'w4_spades w4_mend', 's_w4breach e_jostle'], late: { from: 7, rows: ['s_w4breach e_order w4_mend', 'w4_spades e_dirt w4_mend', 's_w4breach e_jostle w4_mend'] }, more: 'strike e_jostle w4_mend' });   // he mends, and you wear it down
  s('w4_skorvald', { turn: ['w4_silt w4_goesout', 'e_dragdown w4_mussels', 'w4_crews e_order', 'w4_crews w4_silt', 'w4_mussels w4_goesout o_riverrises', 'e_dragdown e_court', 'w4_crews w4_silt w4_spring', 'w4_crews w4_mussels o_riverrises'],
    hurt: ['w4_crews?even:w4_goesout w4_mussels o_riverrises', 'e_dragdown?even:w4_goesout w4_silt e_order', 'w4_crews w4_mussels w4_spring'], rise: [8, 11], more: 'w4_silt e_court w4_mussels' });                                                       // odd rounds prepare, even rounds fall on you
}
// ------------------------------------------------------------------------------------------------------------------- once they are broken
function tempers(t) {
  t('w4_lamps', 'coward', 'lead', ['w4_lampup e_cudgel', 'e_dirt e_hook', 'w4_salvage e_cudgel']);   // “Leave it! There will be another ship.”
  t('w4_reeve', 'order', 'gear', ['w4_mend strike', 'w4_mend w4_spades', 'e_jostle strike']);       // the wall first, also now
}

// ------------------------------------------------------------------------------------------------------------------- what they say in a fight
function voices(api) { const { FOES } = api, L = (id, nature, o) => { FOES[id] = Object.assign({ nature }, o); };
  L('w4_lamps', 'living', { start: ['You came to the light. They all do.', '*Somebody covers a lamp with his hat.*'], hurt: ['Hold the lamp up!', 'That was not the plan.'], blow: ['There are rocks here. Did nobody tell you?', 'Look at your feet, not at the light.'], low: ['Wait. The tide will do the rest.'], breaks: ['Leave the lamp! Run!'], dies: ['Put it out. Put the light out.'], wins: ['See what is in the pockets.'] });
  L('w4_net', 'uncanny', { pool: false, start: ['*A line of corks comes towards you against the current.*', '*Something is alive in the meshes, and something is not.*'], hurt: ['*Knots tear, one after the other.*'], blow: ['*The lead line hits your shins.*'], low: ['*The net closes round your legs.*'], dies: ['*The net sinks to the bottom and does not move.*'], wins: ['*The corks go under, and you with them.*'] });
  L('w4_horse', 'beast', { start: ['*The horse lowers its neck for you.*', '*Water runs out of its mane and does not stop.*'], hurt: ['*It screams. It is not the scream of a horse.*'], blow: ['*It drags you deeper.*'], low: ['*It walks backwards into the mere and waits for you.*'], dies: ['*It falls, and the wave runs up to your knees.*'], wins: ['*It gallops into the water with you.*'] });
  L('w4_nix', 'uncanny', { start: ['Sit with me.', 'You are warm. I can feel it from here.'], hurt: ['That was not kind.', '*The water goes dark round her.*'], blow: ['Do not hold your breath. It only takes longer.', 'Deeper. It is quiet there.'], low: ['Nearly.', 'Let the air out now.'], dies: ['Then go. They all go.'], wins: ['Stay. There is room.'] });
  L('w4_village', 'dead', { start: ['*A bell rings under the water.*', 'Is the tide out? Is it morning?'], hurt: ['*One of them turns round and goes home.*'], blow: ['Help us up. Hold on.', 'You have a dry coat. Give it here.'], low: ['There is a house for you. It is only a little wet.'], dies: ['*The bell stops.*', 'Tell them that we were here.'], wins: ['*They make room for you in the street.*'] });
  L('w4_crew', 'dead', { start: ['*The rope goes tight.*', 'Take hold, and pull.'], hurt: [QUOTES.crewIn.text, '*A man lets go of the rope. Another takes his place.*'], blow: ['Pull together, now.', QUOTES.crewOut.text], low: ['You are nearly aboard.'], dies: ['*The rope goes slack.*', 'Cast off.'], wins: ['There is an oar for you.'] });
  L('w4_whale', 'beast', { start: ['*The island breathes out.*', '*Under your feet something turns over in its sleep.*'], hurt: ['*A shudder goes through the whole beach.*', '*The water turns red as far as the boats.*'], blow: ['*The tail falls, and the sea goes with it.*', '*You are thrown up the shingle like driftwood.*'], low: ['*A small black eye finds you.*', '*It rolls towards you, slowly.*'], dies: ['*A long breath, and the gulls come down.*'], wins: ['*It slides back into deep water. You are under it.*'] });
  L('w4_thold', 'dead', { start: ['Who has moved the stones?', '*The hurdle lifts, and settles again.*'], hurt: ['They used a cord. It took longer.', '*Black water runs out of him.*'], blow: ['So heavy was it. Every night.', '*A brown hand pushes you down into the peat.*'], low: ['Lie down. The moss is soft.', 'I will lay the wood on you myself.'], dies: ['Put it back. Put it all back.', '*He goes down, and the bog closes.*'], wins: ['Now you hold it.'] });
  L('w4_reeve', 'living', { start: ['Do you hear that? That is the sea, and you are in my way.', 'Everybody on this dyke carries sods. Or lies in it.'], hurt: ['The wall! Look to the wall, not to me!', 'I have been wet and bleeding before.'], blow: ['There is a hole here just your size.', 'Spades! All together!'], low: ['We need something to fill the gap. You will do.', 'You will hold back more water dead than you did alive.'], breaks: ['Enough. It is coming over the top. Enough!', 'You can have the dyke. God help you with it.'], dies: ['Mend it. Somebody has to mend it.'], wins: ['Put the straw on top, and then the clay.', 'The parish thanks you.'] });
  L('w4_skorvald', 'dead', { start: ['Stand where you like. By evening it is my land.', '*Far out, the sea draws back to take a run.*'], hurt: [QUOTES.skorvaldKin.text, 'The sea has cut me deeper.', 'You bail, stranger. That is all you do.'], blow: ['That was a small one. The great one is behind it.', QUOTES.skorvaldBreach.text], low: ['The water is at your belt. Look down.', 'You will row for me. There is a place on the bench.'], dies: ['It goes out. All of it. How far it goes out.', '*The water runs off him, and nothing is left under it.*'], wins: ['High water.', 'Take the oar. We go inland.'] });
}

const api = { foes, scripts, tempers, voices, IDS, PIC, QUOTES };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Expansion4c = api;
})(typeof self !== 'undefined' ? self : this);
