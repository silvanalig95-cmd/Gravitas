// Gravitas — the repairs of the third expansion: cards that nobody wanted, each with a use of its own, and three that carried The Stone-Keeper alone and come down a little.
// Every card keeps its id, its name, its picture, its line of flavour, its kind and its rarity. Only what it costs and what it does is new, in both forms.
// Which cards and why: design/cards/next/EXPANSION-2.md, "What nobody wants". WHY says for each card what it is for now.
// The catalogue takes them with one line: design/cards/cards.js, require('./expansion-3r.js').cards(...), after every other card is there.
// The few rules they need are in play/game/fight.js under "EXPANSION 3R"; the effects are listed in play/game/EFFECTS.md, "Expansion 3: the repairs".
(function (root) { 'use strict';
const WHY = {}, ONCE = 'Once in a fight. ', FIGHT = ONCE + 'For the rest of the fight, ';
// The face of a Rite card from its parts, as in stone-rite.js: { each, released, ripe: [words, effects], at, broken }
const riteText = P => [P.each && `Each round: ${P.each[0]}.`, `**Released**: ${P.released[0]}.`, `**Ripe** after [${P.at}] rounds: ${P.ripe[0]} instead${P.ripe[2] || ''}.`, P.broken && `If this **Rite** is broken: ${P.broken[0]}.`].filter(Boolean).join(' ');
const riteFields = P => Object.assign({ each: P.each ? P.each[1] : [], released: P.released[1], ripe: P.ripe[1], ripeAt: P.at, says: { each: P.each ? P.each[0] : null, released: P.released[0], ripe: P.ripe[0] + (P.ripe[2] || '') } }, P.broken ? { broken: P.broken[1] } : null);

function cards(api) { const { c, CARDS, ORDER } = api;
  // r(): a card written anew in its old place. The order of the catalogue stays, so nothing that deals cards by their order deals others.
  const r = (id, cost, text, fx, up, o) => { const was = CARDS[id]; if (!was) throw new Error('no such card to repair: ' + id); o = Object.assign({ f: was.flavour, best: was.best, note: was.note, art: was.art }, o); if (!o.why) throw new Error(id + ' has no reason'); WHY[id] = o.why; delete o.why;
    if (!o.stands && /\["power"/.test(JSON.stringify(fx)) && !o.lasts) o.stands = 'fight'; if (o.needs != null && o.lights == null) o.lights = o.needs; if (!o.lights) delete o.lights;
    CARDS[id] = undefined; c(was.school, id, was.name, was.type, was.tier, cost, text, fx, up, o); ORDER.pop(); };
  const rite = (id, cost, P, U, why) => r(id, cost, riteText(P), [['rite']], [riteText(U), null, riteFields(U)], Object.assign({ needs: '!rite', needsText: 'A Rite of yours already stands.', lights: false, why }, riteFields(P)));

  // ==== HEAVY ====
  r('savestrength', 0, 'When you end this round, gain [4] Guard for each Effort you have left (up to [3] Effort). Next round you have that much more Effort.', [['bank', 3], ['lastly', [], [['guardFlat', [0, 'effortLeft', 4, 12]]]]],
    ['Held. When you end this round, gain [5] Guard for each Effort you have left (up to [3] Effort). Next round you have that much more Effort.', [['bank', 3], ['lastly', [], [['guardFlat', [0, 'effortLeft', 5, 15]]]]]],
    { stands: 'round', why: 'The round you sit out: Guard now, and twice the Effort for the round of the great blow.' });
  r('spitblood', 0, 'Blood [2]. Your next attack this round deals [6] more damage. If you play a Heavy card this round, you have [1] more Effort next round.', [['pay', 2], ['once', 6], ['lastly', 'heavyPlayed', [['effortNext', 1]]]],
    ['Blood [1]. Your next attack this round deals [6] more damage. If you play a Heavy card this round, you have [1] more Effort next round.', [['pay', 1], ['once', 6], ['lastly', 'heavyPlayed', [['effortNext', 1]]]]],
    { cond: true, stands: 'round', why: 'It pays in the round you play it, and again after a Heavy card: two great blows, one round after the other.' });
  r('putback', 1, 'Blood [1]. Deal {a15}. This card counts as a Heavy card.', [['pay', 1], ['hit', 15], ['turn', 'heavy', 1]],
    ['Blood [1]. Deal {a20}. This card counts as a Heavy card.', [['pay', 1], ['hit', 20], ['turn', 'heavy', 1]]], { why: 'The only Heavy card for 1 Effort: it leaves 2 Effort for what asks for a Heavy card.' });
  r('windup', 1, 'Gain {g5} Guard. Next round, your first attack deals [10] more damage.', [['guard', 5], ['onceNext', 10]],
    ['Gain {g5} Guard. Next round, your first attack deals [10] more damage, and you draw [1] more card.', [['guard', 5], ['onceNext', 10], ['drawNext', 1]]], { why: 'You prepare behind Guard, so the round it is played in is no longer lost.' });

  // ==== QUICK ====
  r('momentum', 1, 'Lasting. Each round, your attacks deal [2] more damage. At the end of each round in which you made [3] or more attacks, this rises by [1] (up to [6]).', [['edge', 2]],
    { cost: 0 }, { lasts: { each: [['edge', [2, 'gathered', 1, 4]]], after: [['if', { attacks: 3 }, [['gather', 1]]]] }, why: 'It works at once, never leaves, and every round of three attacks makes it better.' });
  r('norest', 1, 'Lasting. Each round, after your [3]rd attack, gain [1] Effort and draw [1] card.', [],
    ['Lasting. Each round, after your [3]rd attack, gain [1] Effort and draw [2] cards.', null, { lasts: { attack: [3, [['effort', 1], ['draw', 2]]] } }], { lasts: { attack: [3, [['effort', 1], ['draw', 1]]] }, why: 'It pays in the same round, so the third attack buys the fourth and the fifth.' });
  r('additup', 1, 'Deal {a7}, and [4] more for each card you have played this round that cost [0] Effort (up to [12] more).', [['hit', [7, 'free', 4, 12]]],
    ['Deal {a9}, and [4] more for each card you have played this round that cost [0] Effort (up to [16] more).', [['hit', [9, 'free', 4, 16]]]], { why: 'Free cards and cards that return first, this one last: one or two are enough now.' });
  r('rhythm', 1, FIGHT + 'the first attack card you play each round costs [1] Effort less, and your first attack each round deals [4] more damage.', [['power', 'firstAttack', 1], ['power', 'firstEdge', 4], ['once', 4]], { cost: 0 }, { why: 'Effort and damage from the round it is played in. The first attack card of a round becomes a choice.' });
  r('insidereach', 1, 'This round, your attacks deal [3] more damage and ignore Armour, and Counter does nothing to you.', [['edge', 3], ['turn', 'pierce'], ['turn', 'noCounter']], { cost: 0 }, { why: 'An answer to Armour and Counter that is a good card against everybody else.' });

  // ==== CURSE ====
  r('layiton', 2, 'The enemy gains {h5} Hex. Then gain [1] Guard for each Hex on the enemy (up to [12]).', [['hex', 5], ['guardFlat', [0, 'theirHex', 1, 12]]],
    ['The enemy gains {h6} Hex. Then gain [1] Guard for each Hex on the enemy (up to [18]).', [['hex', 6], ['guardFlat', [0, 'theirHex', 1, 18]]]], { foeText: 'You gain {h5} Hex. The enemy begins the next round with [1] Guard for each Hex on you (up to [12]).', why: 'Hex is slow and this one buys the time for it: the more Hex lies on the enemy, the better it guards.' });
  r('hangingcurse', 1, 'Lasting. The enemy gains {h2} Hex. At the start of each round, the enemy gains [2] Hex. Leaves play at the end of a round in which you played an attack card.', [['hex', 2]],
    ['Lasting. The enemy gains {h2} Hex. At the start of each round, the enemy gains [2] Hex. Leaves play at the end of a round in which you played [2] or more attack cards.', null, { lasts: { each: [['hexFlat', 2]], until: { attackCards: 2 } } }], { lasts: { each: [['hexFlat', 2]], until: 'attackCard' }, why: 'The best Hex of its rarity for whoever keeps every attack card in the hand.' });
  r('doom', 1, 'In [2] rounds, at the end of the round, the enemy loses [16] Health. Each Curse card you play before then adds [5] Health to that (up to [20] more). Guard does not block this.', [['doomGrows', 2, 16, 5, 20]],
    ['In [2] rounds, at the end of the round, the enemy loses [20] Health. Each Curse card you play before then adds [7] Health to that (up to [28] more). Guard does not block this.', [['doomGrows', 2, 20, 7, 28]]], { stands: 'fight', why: 'Cheap enough to begin a fight with. What it does is decided by the Curse cards that follow.' });

  // ==== BLOOD ====
  r('secondeffort', 0, 'Blood [2]. Take an attack card of your choice from your discard pile into your hand. The next time you play it, it costs [1] Effort less.', [['pay', 2], ['recallLess', 'attack', 1]],
    ['Blood [1]. Take an attack card of your choice from your discard pile into your hand. The next time you play it, it costs [1] Effort less.', [['pay', 1], ['recallLess', 'attack', 1]]], { why: 'The same blow again, in the same round. No Heavy card is needed.' });
  r('redmist', 1, 'This round and next round, your attacks deal [7] more damage and your cards give you no Guard.', [['mist', 7, 2]],
    ['This round and next round, your attacks deal [10] more damage and your cards give you no Guard.', [['mist', 10, 2]]], { stands: 'next', why: 'The dare has an end now: two rounds without Guard, and you choose which two.' });

  // ==== FAITH ====
  r('castout', 1, 'The enemy gains {h4} Hex, and [2] more for each Burden in your hand. Each of those Burdens is set aside until the fight ends.', [['hex', [4, 'burdensHand', 2]], ['shedBurdens']],
    ['The enemy gains {h5} Hex, and [3] more for each Burden in your hand. Each of those Burdens is set aside until the fight ends.', [['hex', [5, 'burdensHand', 3]], ['shedBurdens']]], { cond: true, lights: { burdensHand: 1 }, why: 'Every Burden counts and not only Dread. A hand of Wounds becomes the enemy’s trouble.' });
  r('penance', 0, 'Litany. Lose [2] Health. This card counts as [3] Litany cards played. Draw [1] card.', [['pay', 2], ['litany', 2], ['draw', 1]],
    ['Litany. Lose [1] Health. This card counts as [3] Litany cards played. Draw [1] card.', [['pay', 1], ['litany', 2], ['draw', 1]]], { why: 'Three verses for Health alone: it no longer costs you a card as well.' });

  // ==== NERVE ====
  r('lookdeath', 0, ONCE + 'Draw [1] card. This round, if you would die, you stay at [1] Health instead. Next round, your first attack deals [1] more damage for each Health you lost this round (up to [20] more).', [['draw', 1], ['turn', 'spared'], ['later', 1, [['once', [0, 'wasLost', 1, 20]]]]],
    [ONCE + 'Draw [1] card. This round, if you would die, you stay at [1] Health instead. Next round, your first attack deals [2] more damage for each Health you lost this round (up to [30] more).', [['draw', 1], ['turn', 'spared'], ['later', 1, [['once', [0, 'wasLost', 2, 30]]]]]], { stands: 'round', why: 'Take the great blow on purpose and give it back. It needs no Nerve.' });
  r('stillwater', 1, FIGHT + 'your Unplayed effects happen [2] times, and your cards with an Unplayed effect are Held. Draw [1] card.', [['power', 'still', 1], ['stillHeld'], ['draw', 1]], { cost: 0 }, { why: 'The cards you leave alone stay with you and work every round.' });
  r('bones', 0, 'Choose: gain {g4} Guard, or throw. If you throw, there is an even chance that you gain [2] Effort and draw [1] card. If not, lose [2] Health.', [['either', [['Gain [4] Guard', [['guard', 4]]], ['Throw', [['chance', .5, [['effort', 2], ['draw', 1]], [['pay', 2]]]]]]]],
    ['Choose: gain {g6} Guard, or throw. If you throw, there is an even chance that you gain [2] Effort and draw [1] card. If not, draw [1] card.', [['either', [['Gain [6] Guard', [['guard', 6]]], ['Throw', [['chance', .5, [['effort', 2], ['draw', 1]], [['draw', 1]]]]]]]]], { why: 'You decide whether this is a round to gamble in.' });

  // ==== COUNTER ====
  r('rollwith', 1, 'Gain {g5} Guard. This round you cannot lose more than [6] Health. If you lose Health this round, you have [1] more Effort next round and draw [2] more cards.', [['guard', 5], ['turn', 'cap', 6], ['later', 1, [['if', { wasLost: 1 }, [['effort', 1], ['draw', 2]]]]]],
    ['Held. Gain {g5} Guard. This round you cannot lose more than [6] Health. If you lose Health this round, you have [1] more Effort next round and draw [2] more cards.', null], { cond: true, stands: 'round', why: 'Against the great blow, and the one card of the school that wants to be hit.' });
  r('shieldwall', 1, 'Lasting. Gain {g4} Guard. At the start of each round, gain {g4} Guard. Leaves play at the end of a round in which you lost [6] Health or more.', [['guard', 4]],
    ['Lasting. Gain {g5} Guard. At the start of each round, gain {g5} Guard. Leaves play at the end of a round in which you lost [9] Health or more.', [['guard', 5]], { lasts: { each: [['guard', 5]], until: { wasLost: 9 } } }], { lasts: { each: [['guard', 4]], until: { wasLost: 6 } }, why: 'A scratch no longer breaks it. Only a heavy round does.' });

  // ==== BLEED ====
  r('walkitdown', 1, 'Lasting. The enemy gains [5] Bleed. At the start of each round, the enemy gains [2] Bleed. At the end of each round in which the enemy showed no attack card, the enemy loses [1] Health for each Bleed on the enemy.', [['bleed', 5]],
    { cost: 0 }, { lasts: { each: [['bleed', 2]], after: [['if', 'foeQuiet', [['lose', [0, 'theirBleed', 1]]]]] }, why: 'It feeds itself. The enemy bleeds if it attacks, and bleeds if it does not.' });
  r('butcher', 1, FIGHT + 'each of your attacks that takes [7] Health or more from the enemy gives the enemy [5] Bleed.', [['power', 'butcher', 5]], { cost: 0 }, { why: 'For the deep cut and not for many small ones, which is what the other Bleed cards want.' });
  r('runitdown', 1, ONCE + 'The enemy gains [9] Bleed. For the rest of the fight, the enemy cannot get away while the enemy has Bleed.', [['bleed', 9], ['power', 'trail', 1]],
    [ONCE + 'The enemy gains [12] Bleed. For the rest of the fight, the enemy cannot get away while the enemy has Bleed.', [['bleed', 12], ['power', 'trail', 1]]], { why: 'Good Bleed by itself, and certainty about the end of the fight.' });
  r('openhim', 1, 'The enemy gains [6] Bleed. If the enemy already had Bleed, draw [1] card.', [['if', 'foeBleeding', [['bleed', 6], ['draw', 1]], [['bleed', 6]]]],
    ['The enemy gains [8] Bleed. If the enemy already had Bleed, draw [1] card.', [['if', 'foeBleeding', [['bleed', 8], ['draw', 1]], [['bleed', 8]]]]], { cond: true, why: 'The second cut of a round. The first Bleed card may be any other.' });

  // ==== FEAR ====
  r('headsenthome', 1, 'Lasting. The enemy gains {f7} Fear. At the start of each round, if the enemy has [7] Fear or more and shows [2] or more cards, the last card the enemy shows is not played this round.', [['fear', 7]],
    ['Lasting. The enemy gains {f7} Fear. At the start of each round, if the enemy has [4] Fear or more and shows [2] or more cards, the last card the enemy shows is not played this round.', null, { lasts: { each: [['if', [{ theirFear: 4 }, { theirCards: 2 }], [['drop']]]] } }], { lasts: { each: [['if', [{ theirFear: 7 }, { theirCards: 2 }], [['drop']]]] }, why: 'It brings the Fear it asks for. From the next round on the enemy is a card short.' });
  r('nowayout', 1, 'Lasting. The enemy cannot break in this fight. Each round, your attacks deal [1] more damage for each Fear on the enemy (up to [7] more).', [['stand'], ['edge', [0, 'theirFear', 1, 7]]],
    { cost: 0 }, { lasts: { each: [['edge', [0, 'theirFear', 1, 7]]] }, why: 'It counts from the round it is played in. For the deck that has frightened the enemy and wants it dead.' });
  r('showofforce', 1, 'The enemy gains {f8} Fear, and [3] more for each Companion card and each Heavy card you have played this round (up to [9] more).', [['fear', [8, 'force', 3, 9]]],
    ['The enemy gains {f9} Fear, and [4] more for each Companion card and each Heavy card you have played this round (up to [12] more).', [['fear', [9, 'force', 4, 12]]]], { cond: true, lights: { force: 1 }, why: 'The Executioner has no company. A great blow frightens as well as a line of men.' });
  r('unhurried', 1, 'Lasting. The enemy gains {f4} Fear. At the start of each round, the enemy gains {f4} Fear. Leaves play at the end of a round in which you played [4] or more cards.', [['fear', 4]],
    { cost: 0 }, { lasts: { each: [['fear', 4]], until: { played: 4 } }, why: 'For slow decks of dear cards. What ends it is your own haste, and no longer the enemy.' });
  r('nowheretorun', 1, 'The enemy gains {f9} Fear. Draw [1] card. The first time the enemy breaks in this fight, the enemy loses [16] Health.', [['fear', 9], ['draw', 1], ['power', 'onBreak', 16]],
    ['The enemy gains {f11} Fear. Draw [1] card. The first time the enemy breaks in this fight, the enemy loses [24] Health.', [['fear', 11], ['draw', 1], ['power', 'onBreak', 24]]], { stands: 'fight', why: 'Fear that ends in a corpse: play it if you want nobody to run and nobody to ask for quarter.' });

  // ==== COMPANY ====
  r('standsto', 1, 'Lasting. Now, and at the start of each round, take a Companion card from your draw pile into your hand. If there is none, a Recruit is added to your hand instead.', [['standTo']], { cost: 0 }, { lasts: { each: [['standTo']] }, why: 'Somebody comes at once and in every round, also when the draw pile is empty of them.' });
  r('holdline', 2, 'Gain {g18} Guard. Take up to [2] Companion cards from your draw pile into your hand. The next time you play each of them, it costs [1] Effort less.', [['guard', 18], ['fetchLess', 'companion', 2]],
    ['Gain {g25} Guard. Take up to [2] Companion cards from your draw pile into your hand. The next time you play each of them, it costs [1] Effort less.', [['guard', 25], ['fetchLess', 'companion', 2]]], { why: 'After it you have 1 Effort left, and now that is enough for the men it calls.' });

  // ==== OATH ====
  r('keptatlast', 1, ONCE + '[1] Broken Oath in your deck becomes the Oath card it was, for the rest of the run. Then the enemy loses [2] Health for each Oath in your deck (up to [16]).', [['mendOath', 1], ['lose', [0, 'oaths', 2, 16]]],
    [ONCE + 'Every Broken Oath in your deck becomes the Oath card it was, for the rest of the run. Then the enemy loses [3] Health for each Oath in your deck (up to [24]).', [['mendOath', 'all'], ['lose', [0, 'oaths', 3, 24]]]], { why: 'All the oaths you have kept, counted out at once. It no longer needs a Broken Oath.' });
  r('nostepback', 1, 'Oath. Gain {g12} Guard. You cannot yield in this fight. If you lose no Health this round, your first attack next round deals [6] more damage.', [['guard', 12], ['power', 'noYield', 1], ['later', 1, [['if', '!lostLast', [['once', 6]]]]]],
    ['Oath. Gain {g14} Guard. You cannot yield in this fight. If you lose no Health this round, your first attack next round deals [10] more damage.', [['guard', 14], ['power', 'noYield', 1], ['later', 1, [['if', '!lostLast', [['once', 10]]]]]]], { cond: true, why: 'Guard that is worth finishing: block the whole round and the next blow is yours.' });
  r('unbroken', 2, 'Oath. Gain {g16} Guard, and [3] more for each Oath in your deck (up to [18] more). If you lose no Health this round, you have [1] more Effort next round.', [['guard', [16, 'oaths', 3, 18]], ['later', 1, [['if', '!lostLast', [['effort', 1]]]]]],
    ['Oath. Gain {g20} Guard, and [3] more for each Oath in your deck (up to [24] more). If you lose no Health this round, you have [1] more Effort next round.', [['guard', [20, 'oaths', 3, 24]], ['later', 1, [['if', '!lostLast', [['effort', 1]]]]]]], { cond: true, why: 'The largest Guard of the school gives half of its price back if it holds.' });

  // ==== FOUL ====
  r('hisback', 0, 'Foul. Deal {a5}. If the enemy is Open or Weakened, deal {a12} instead.', [['if', 'backTurned', [['hit', 12]], [['hit', 5]]]],
    ['Foul. Held. Deal {a5}. If the enemy is Open or Weakened, deal {a14} instead.', [['if', 'backTurned', [['hit', 14]], [['hit', 5]]]]], { cond: true, lights: 'backTurned', why: 'The school weakens the enemy in many ways and opens it in few. Both are enough now, and without either it is still a small free attack.' });
  r('coat', 1, 'Foul. Your next [3] attacks that make the enemy lose Health each give the enemy [3] Hex, in this round or a later one.', [['coat', 3, 3]], { cost: 0 }, { why: 'What is on the blade stays there until it is used. Nothing is lost if two attacks are blocked.' });

  // ==== TEMPO ====
  r('leaddance', 1, 'Lasting. At the start of each round, if the enemy shows an attack, the enemy deals [6] less damage this round. If not, you have [1] more Effort this round.', [], { cost: 0 }, { lasts: { each: [['if', 'foeQuiet', [['effort', 1]], [['cut', 6]]]] }, why: 'Whatever the enemy does, you are the one who gains by it. It no longer calls attacks down on you.' });
  r('badtiming', 1, 'The enemy gains {h2} Hex, and [1] more for each card the enemy shows (up to [4] more).', [['hex', [2, 'theirCards', 1, 4]]],
    ['The enemy gains {h3} Hex, and [1] more for each card the enemy shows (up to [5] more).', [['hex', [3, 'theirCards', 1, 5]]]], { why: 'The more the enemy means to do this round, the worse for the enemy. It grows with the rounds of the later lands.' });
  r('crowd', 1, 'Deal {a9}. If the enemy shows [2] or more cards, the enemy deals [4] less damage this round.', [['hit', 9], ['if', { theirCards: 2 }, [['cut', 4]]]],
    ['Deal {a11}. If the enemy shows [2] or more cards, the enemy deals [6] less damage this round.', [['hit', 11], ['if', { theirCards: 2 }, [['cut', 6]]]]], { cond: true, lights: { theirCards: 2 }, why: 'An attack that is best against a full round, where the others of the school wait for an empty one.' });

  // ==== LOFT ====
  r('lo_two', 0, FIGHT + 'the Stance effects of the last [2] cards you play each round happen. Draw [1] card.', [['power', 'stance2', 2], ['draw', 1]],
    [ONCE + 'Begins every fight in your hand. For the rest of the fight, the Stance effects of the last [2] cards you play each round happen. Draw [1] card.', null], { why: 'It costs neither Effort nor a card, so it is never wrong to play it first.' });
  r('lo_high', 1, 'Gain {g7} Guard. Stance: gain {g3} more Guard, and your first attack next round deals [5] more damage.', [['guard', 7]],
    ['Gain {g9} Guard. Stance: gain {g4} more Guard, and your first attack next round deals [7] more damage.', [['guard', 9]], { stance: [['guard', 4], ['onceNext', 7]] }], { stance: [['guard', 3], ['onceNext', 5]], why: 'The guard from which the next cut falls. It links one round with the next.' });
  r('lo_nothing', 1, 'Gain {g8} Guard. Stance: the enemy’s first attack this round deals no damage.', [['guard', 8]],
    ['Held. Gain {g10} Guard. Stance: the enemy’s first attack this round deals no damage.', [['guard', 10]]], { stance: [['turn', 'firstOff']], why: 'It waits for the great blow. Until now it was worth its Effort against nothing else.' });

  // ==== THE STONE RITE ====
  r('nr_wasted', 1, ONCE + 'Take a Rite card from your draw pile into your hand. That card costs [1] Effort less. For the rest of the fight, each time you **release** a Rite, draw [1] card and gain [5] Guard, and a Rite of yours that is broken does what its card says after Released.', [['fetchLess', 'rite', 1], ['power', 'releaseDraw', 1], ['power', 'releaseGuard', 5], ['power', 'brokenGives', 1]], { cost: 0 }, { why: 'It brings the Rite it talks about, and that Rite pays the Effort back.' });
  rite('nr_root', 1, { each: ['gain [5] Guard', [['fieldGuard', 5]]], released: ['gain [8] Guard', [['fieldGuard', 8]]], ripe: ['gain [12] Guard', [['fieldGuard', 12], ['stall']], ', and the enemy is Stalled this round'], at: 3 },
    { each: ['gain [5] Guard', [['fieldGuard', 5]]], released: ['gain [8] Guard', [['fieldGuard', 8]]], ripe: ['gain [12] Guard', [['fieldGuard', 12], ['stall']], ', and the enemy is Stalled this round'], at: 2 }, 'A rare Rite that gave less Guard than the common Blackthorn Ring. Now it is the wall of the school, and Ripe it also stops the enemy.');
  rite('nr_beck', 1, { each: ['the enemy deals [2] less damage this round', [['cut', 2]]], released: ['deal [6] damage, and [6] more for each round this Rite has stood', [['fieldHit', [6, 'stood', 6, 60]]]], ripe: ['deal [36] damage', [['fieldHit', 36]]], at: 3 },
    { each: ['the enemy deals [3] less damage this round', [['cut', 3]]], released: ['deal [6] damage, and [6] more for each round this Rite has stood', [['fieldHit', [6, 'stood', 6, 60]]]], ripe: ['deal [36] damage', [['fieldHit', 36]]], at: 2 }, 'The slowest Rite and the largest. The water holds the enemy off while it rises, and it is worth something in every round.');
  rite('nr_whin', 1, { each: ['the enemy loses [4] Health, and [2] more for each round this Rite has stood (up to [8] more)', [['lose', [4, 'stood', 2, 8]]]], released: ['the enemy loses [6] Health', [['lose', 6]]], ripe: ['the enemy loses [12] Health', [['lose', 12]]], at: 2 },
    { each: ['the enemy loses [4] Health, and [3] more for each round this Rite has stood (up to [12] more)', [['lose', [4, 'stood', 3, 12]]]], released: ['the enemy loses [8] Health', [['lose', 8]]], ripe: ['the enemy loses [16] Health', [['lose', 16]]], at: 2, broken: ['the enemy loses [8] Health', [['lose', 8]]] }, 'The one Rite you do not want to release: a fire that grows for as long as you guard it.');
  rite('nr_sky', 1, { each: ['deal [4] damage', [['fieldHit', 4]]], released: ['deal [6] damage', [['fieldHit', 6]]], ripe: ['deal [18] damage', [['fieldHit', 18]]], at: 2 },
    { each: ['deal [5] damage', [['fieldHit', 5]]], released: ['deal [8] damage', [['fieldHit', 8]]], ripe: ['deal [24] damage', [['fieldHit', 24]]], at: 2 }, 'The plain Rite, and the one The Stone-Keeper begins with. It must hold its own against a Strike.');

  // ==== down a little: the three that carried The Stone-Keeper alone ====
  r('eye', 1, 'The enemy is Weakened this round. Next round, the enemy deals [5] less damage.', [['weak', 1], ['cutNext', 5]],
    ['The enemy is Weakened this round and next round.', [['weak', 2]]], { why: 'Still the best answer of its school to many small attacks. One round of it instead of two.' });
  r('nr_hide', 1, 'Gain {g6} Guard. If a Rite of yours stands, gain {g9} Guard instead.', [['if', 'rite', [['guard', 9]], [['guard', 6]]]],
    ['Gain {g6} Guard. If a Rite of yours stands, gain {g9} Guard instead, and your Rite counts [1] more round.', [['if', 'rite', [['guard', 9], ['ripen', 1]], [['guard', 6]]]]], { cond: true, why: 'One Guard less.' });
  r('hollow', 1, 'If the enemy attacks this round, the enemy is Weakened this round. If the enemy does not attack, the enemy gains {h4} Hex.', [['if', 'foeAttacks', [['weak', 1]], [['hex', 4]]]],
    ['Held. If the enemy attacks this round, the enemy is Weakened this round. If the enemy does not attack, the enemy gains {h4} Hex.', null], { cond: true, why: 'One Hex less. It is never dead, so it should not also be the best.' });
}
const api = { cards, WHY };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Expansion3R = api;
})(typeof self !== 'undefined' ? self : this);
