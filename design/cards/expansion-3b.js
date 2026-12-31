// Gravitas — the third expansion, part 2: The Unburied (design/EXPANSION-3.md). The dead, the Church, and what is owed to both.
// 35 cards of yours, the character The Relic-Carver with the card of his own, and eight enemies with their cards, trophies, plans, temper and lines.
// It is one file so that it can be read whole. The catalogues take their part with one marked line each:
//   design/cards/cards.js         require('./expansion-3b.js').cards(...)      the cards and the character
//   design/cards/foes.js          require('./expansion-3b.js').foes(...)       the enemies, their cards and trophies
//   design/cards/foe-scripts.js   require('./expansion-3b.js').scripts(...)    their plans
//   design/cards/tempers.js       require('./expansion-3b.js').tempers(...)    what the one who can break does then
//   design/cards/voices.js        require('./expansion-3b.js').voices(...)     what they say, and the lines of The Relic-Carver
// CARDS holds two cards that only a fight hands out: the Burden of The Unabsolved, and the gift of The Steward (play/game/data/build.js takes them).
// The rules are in play/game/fight.js under "EXPANSION 3B", the effects in play/game/EFFECTS.md under "Expansion 3, The Unburied".
// What each enemy asks, and nobody else asks it:
//   The Man With the Spade      have you kept a large blow for the end?          The Shroud-Weaver            do you play a card you cannot see?
//   The Tenant in Arrears       which card do you play last?                     The Twice-Buried Knight      what have you taught him?
//   The Bier                    how far do you get in four rounds?               The Canons of the Empty Choir  which voice do you want to hear alone?
//   The Unabsolved              do you pay for a Burden or keep it?              The Steward of the Barrow-King  what is a gift worth to you?
(function (root) { 'use strict';
const FIELDS = ['struck', 'lies', 'saves', 'fleeting', 'deed', 'falls', 'says', 'schools', 'lasts', 'lights', 'stands', 'token', 'art'];
const IDS = ['spademan', 'tenant', 'bier', 'unabsolved', 'shroudweaver', 'twiceburied', 'emptychoir', 'barrowsteward'];

// ---- lines ----
// Short lines of our own, and beside them lines out of old works by people, lightly modernised: { text, original, source }. The key says where the line stands.
const LINES = {
  fifer: 'He only knows the one tune.',
  singingboy: 'He knows all the words and none of the meaning.',
  laysister: 'She has seen worse this week.',
  tetheredgoat: 'Somebody left it there for something.',
  strawchild: 'It was made to be hurt in place of another.',
  onyourfeet: 'She will not say it twice.',
  burnwithrest: 'Nobody asked what was in it.',
  sameplace: 'She remembers where the first one went in.',
  walksbehind: 'It stops when you stop.',
  officedead: 'He reads it over them whether they lie still or not.',
  earthonlid: 'The first shovelful is the loud one.',
  withinreach: 'He always knows where he put it down.',
  everyblade: 'He has not cut himself yet.',
  untilhedrops: 'One of them is running. The other does not need to.',
};
const WORKS = {
  'card/sworetogether': { text: 'Each becomes the other’s brother, and we will slay this traitor Death.',
    original: 'Let each of us hold up his hand to other, And each of us become the other’s brother, And we will slay this false traitor Death', source: 'Chaucer, The Canterbury Tales, The Pardoner’s Tale (Gutenberg 2383)' },
  'card/burialparty': { text: 'I’ll dig a grave as best I can, and bury her myself.',
    original: 'I’ll go to the graveyard, dig a grave as I best can, and bury the old woman myself.', source: 'Russian Fairy Tales, translated by W. R. S. Ralston (Gutenberg 22373), The Treasure' },
  'card/carryhome': { text: 'He that has his friend’s ashes has an everlasting treasure.',
    original: 'He that hath the ashes of his friend, hath an everlasting treasure', source: 'Sir Thomas Browne, Hydriotaphia, or Urn Burial (Gutenberg 586)' },
  'card/osmer': { text: 'I do not want to die. I do not mind being dead.',
    original: 'I would not die, but care not to be dead.', source: 'Sir Thomas Browne, Religio Medici (Gutenberg 586)' },
  'card/knowsyourhouse': { text: 'It tapped at the window and said, “Give me my shroud!”',
    original: 'all of a sudden the corpse tapped at the window and said: “Give me my shroud! Give me my shroud!”', source: 'Russian Fairy Tales, translated by W. R. S. Ralston (Gutenberg 22373), The Shroud' },
  'card/ninenights': { text: 'Midnight came. The wind blew, the coffin rocked, the lid flew off.',
    original: 'Midnight came, the wind blew, the coffin began to rock, the cover flew afar off.', source: 'Russian Fairy Tales, translated by W. R. S. Ralston (Gutenberg 22373), The Soldier’s Midnight Watch' },
  'card/nothingstays': { text: 'Who knows how often he is to be buried?',
    original: 'But who knows the fate of his bones, or how often he is to be buried?', source: 'Sir Thomas Browne, Hydriotaphia, or Urn Burial (Gutenberg 586)' },
  'card/newgravedirt': { text: 'The bones, nails, and teeth of the dead were old sorcerers’ treasures.',
    original: 'bones, hairs, nails, and teeth of the dead, were the treasures of old sorcerers', source: 'Sir Thomas Browne, Hydriotaphia, or Urn Burial (Gutenberg 586)' },
  'card/barrownight': { text: 'The number of the dead long exceeds all that shall live.',
    original: 'The number of the dead long exceedeth all that shall live.', source: 'Sir Thomas Browne, Hydriotaphia, or Urn Burial (Gutenberg 586)' },
  'card/gravegoods': { text: 'It is no injustice to take what none complains to lose.',
    original: 'it is not injustice to take that which none complains to lose, and no man is wronged where no man is possessor', source: 'Sir Thomas Browne, Hydriotaphia, or Urn Burial (Gutenberg 586)' },
  'card/x3_sin': { text: 'Father, hear the sins of a miserable penitent.',
    original: 'Father, good father, hear the sins of a miserable penitent.', source: 'Tales from the Gesta Romanorum (Gutenberg 58655), the tale of Jovinian' },
  'foe/barrowsteward/line': { text: 'He runs the house of the Barrow-King. Every day he looks into the account book as if it showed him his own honest face.',
    original: 'this same book he almost daily perused, as if in the same he were beholding the face of his honesty in a glass', source: 'The Chronicle of Jocelin of Brakelond (Gutenberg 37780)' },
  'foe/spademan/start': { text: 'I am come to make your tomb.',
    original: 'I am come to make thy tomb.', source: 'John Webster, The Duchess of Malfi (Gutenberg 2232), act 4, scene 2' },
  'foe/tenant/start': { text: 'My heart will never rest until I know the extent of my debts.',
    original: 'My heart will never rest until I know the extent of my debts.', source: 'The Chronicle of Jocelin of Brakelond (Gutenberg 37780)' },
  'foe/tenant/wins': { text: 'Much you had of land and rent. Your length in clay is enough now.',
    original: 'Much you had of land and rent; Your length in clay’s now competent', source: 'John Webster, The Duchess of Malfi (Gutenberg 2232), act 4, scene 2' },
  'foe/unabsolved/hurt': { text: 'The weight of my sin is grievous to me.',
    original: 'the weight of my sin is grievous unto me', source: 'Tales from the Gesta Romanorum (Gutenberg 58655), the tale of Jovinian' },
  'foe/shroudweaver/start': { text: 'Is there a fashion in the grave?',
    original: 'Do we affect fashion in the grave?', source: 'John Webster, The Duchess of Malfi (Gutenberg 2232), act 4, scene 2' },
  'foe/twiceburied/hurt': { text: 'I will not let go what my hands have taken.',
    original: 'hence I go not, unless I am dead or dragged away; nor will I let go that which my hands have taken', source: 'The Saga of Grettir the Strong (Gutenberg 347)' },
  'foe/emptychoir/start': { text: 'Hark, now everything is still.',
    original: 'Hark, now everything is still, The screech-owl and the whistler shrill Call upon our dame aloud, And bid her quickly don her shroud!', source: 'John Webster, The Duchess of Malfi (Gutenberg 2232), act 4, scene 2' },
  'foe/emptychoir/blow': { text: 'Bid her quickly don her shroud.',
    original: 'Hark, now everything is still, The screech-owl and the whistler shrill Call upon our dame aloud, And bid her quickly don her shroud!', source: 'John Webster, The Duchess of Malfi (Gutenberg 2232), act 4, scene 2' },
  'foe/barrowsteward/blow': { text: 'Look you be sure of your reckoning.',
    original: 'And look thou be sure of thy reckoning', source: 'Everyman (Gutenberg 19481)' },
  'foe/barrowsteward/wins': { text: 'Your reckoning is crystal-clear.',
    original: 'Thy reckoning is crystal-clear.', source: 'Everyman (Gutenberg 19481)' },
  'hero/reliccarver/start': { text: 'I have relics in my bag, as fair as any man’s.',
    original: 'I have relics and pardon in my mail, As fair as any man in Engleland', source: 'Chaucer, The Canterbury Tales, the Pardoner’s Prologue and Tale (Gutenberg 2383)' },
};
for (const k in WORKS) if (k.startsWith('card/')) LINES[k.slice(5)] = WORKS[k].text;
const from = k => WORKS[k].text;

// ---- two cards that only a fight hands out ----
const CARDS = {
  x3_sin: { id: 'x3_sin', name: 'Sin of the Dead', type: 'burden', cost: 1, tier: 0, school: 'burden', art: 'vow', up: null, traits: ['once'], keywords: [],
    text: 'You can play this card for [1] Effort. Then it is set aside until the fight ends. It is not in your deck after the fight.', fx: [], flavour: LINES.x3_sin },
  x3_gift: { id: 'x3_gift', name: 'A Gift of the House', type: 'trick', cost: 0, tier: 0, school: 'common', token: true, fleeting: true, art: 'spoil', up: null, traits: ['once'], keywords: [],
    text: 'Choose one: gain [1] Effort, draw [2] cards, or heal [4] Health. For the rest of the fight, each of the enemy’s attacks deals [2] more damage (up to [12] more). This card is gone when the round ends.',
    fx: [['gift'], ['either', [['Gain 1 Effort', [['effort', 1]]], ['Draw 2 cards', [['draw', 2]]], ['Heal 4 Health', [['heal', 4]]]]]], flavour: 'He writes it down.' },
};

// ================================================================ your cards ================================================================
function cards(api) { const { c, ORIGINS, ENGINE } = api; for (const k of FIELDS) if (!ENGINE.includes(k)) ENGINE.push(k);
  const n = (where, id, name, type, tier, cost, text, fx, up, o) => { if (!o.f) o.f = LINES[id]; if (o.needs != null && o.lights == null) o.lights = o.needs; if (!o.stands && /\["power"/.test(JSON.stringify(fx))) o.stands = 'fight'; c(where, id, name, type, tier, cost, text, fx, up, o); };
  const pair = (a, b) => (id, name, type, tier, cost, text, fx, up, o) => n(a, id, name, type, tier, cost, text, fx, up, Object.assign({ schools: [a, b] }, o));
  // An Ally: H its Health, D what it does each round [words, effects], o.falls and o.struck the same, o.also a line more
  const face = A => ['**Ally** with {c' + A.H + '} Health.', A.each && 'Each round: ' + A.each[0] + '.', A.struck && 'When an attack takes Health from this **Ally**: ' + A.struck[0] + '.', A.falls && 'When this **Ally** falls: ' + A.falls[0] + '.', A.also && A.also + '.'].filter(Boolean).join(' ').replace(/\*\*([^*]+)\*\*/g, (m, w) => w === 'Ally' ? m : w);   // c() of cards.js sets the other words of the rules in bold itself
  const parts = A => { const more = [A.struck && 'When an attack takes Health from it: ' + A.struck[0], A.falls && 'When it falls: ' + A.falls[0], A.also].filter(Boolean).join('. '); return Object.assign({ deed: A.each ? A.each[1] : [], says: Object.assign({ each: A.each ? A.each[0] : null }, more ? { also: more } : null) }, A.falls && { falls: A.falls[1] }, A.struck && { struck: A.struck[1] }); };
  const ally = (where, id, name, tier, cost, A, U, o) => { const pre = o.once ? 'Once in a fight. ' : '', up = U.cost != null ? { cost: U.cost } : [pre + face(Object.assign({}, A, U)), U.H ? [['ally', U.H]] : null, parts(Object.assign({}, A, U))]; n(where, id, name, 'ally', tier, cost, pre + face(A), [['ally', A.H]], up, Object.assign(parts(A), o)); };
  const ONCE = 'Once in a fight. ', FIGHT = ONCE + 'For the rest of the fight, ';

  // ==== ALLIES outside The Stone Rite: ten that stand beside you, and three cards that use them ====
  ally('company', 'pavisebearer', 'The Pavise-Bearer', 0, 1, { H: 7, each: ['gain [2] Guard. **Order**: gain [4] Guard instead', [['if', 'companionPlayed', [['fieldGuard', 4]], [['fieldGuard', 2]]]]] },
    { each: ['gain [2] Guard. **Order**: gain [4] Guard instead, and this **Ally** heals [3] Health', [['if', 'companionPlayed', [['fieldGuard', 4], ['allyHeal', 3]], [['fieldGuard', 2]]]]] },
    { cond: true, art: 'shield-wall', f: 'The shield was a door once.' });
  ally('company', 'fifer', 'The Fifer', 1, 1, { H: 4, each: ['you draw [1] more card next round', [['drawNext', 1]]] }, { cost: 0 }, { art: 'rally' });
  ally('company', 'oldsoldiers', 'Three Old Soldiers', 2, 2, { H: 12, each: ['deal [1] damage for each 2 Health this **Ally** has (up to [9])', [['fieldHit', [0, 'allyHalf', 1, 9]]]] },
    { each: ['deal [1] damage for each 2 Health this **Ally** has (up to [9]). Guard does not block this', [['fieldHit', [0, 'allyHalf', 1, 9], { through: true }]]] }, { art: 'hired', best: true, f: 'They have two good eyes between them.' });
  ally('faith', 'singingboy', 'The Singing Boy', 0, 1, { H: 4, each: ['gain [2] Guard, and this **Ally** counts as [1] **Litany** card played', [['fieldGuard', 2], ['litany', 1]]] },
    { each: ['gain [2] Guard, and this **Ally** counts as [2] **Litany** cards played', [['fieldGuard', 2], ['litany', 2]]] }, { art: 'prayer' });
  ally('faith', 'laysister', 'The Lay Sister', 1, 1, { H: 5, each: ['[1] Burden in your hand is set aside until the fight ends. If you have none in your hand, heal [1] Health', [['if', { burdensHand: 1 }, [['shed1']], [['heal', 1]]]]] },
    { falls: ['heal [5] Health', [['heal', 5]]] }, { cond: true, art: 'pilgrim' });
  ally('faith', 'osmer', 'Osmer of the Open Grave', 3, 2, { H: 8, each: ['gain [4] Guard', [['fieldGuard', 4]]], also: 'If you would die in a round in which this **Ally** stood beside you, you keep [1] Health, the enemy’s attacks deal no more damage to you this round, and this **Ally** is set aside until the fight ends' }, { cost: 1 },
    { once: true, saves: true, best: true, art: 'last-stand' });
  ally('curse', 'tetheredgoat', 'The Goat on the Rope', 0, 1, { H: 6, struck: ['the enemy gains [2] **Hex**', [['hexFlat', 2]]] },
    { struck: ['the enemy gains [2] **Hex** and deals [3] less damage for the rest of this round', [['hexFlat', 2], ['cut', 3]]] }, { art: 'blight' });
  ally('curse', 'strawchild', 'The Straw Child', 1, 1, { H: 4, each: ['the enemy gains [1] **Hex**', [['hexFlat', 1]]], falls: ['the enemy gains [3] **Hex**', [['hexFlat', 3]]] },
    { falls: ['the enemy gains [6] **Hex**', [['hexFlat', 6]]] }, { art: 'curse' });
  ally('fear', 'stillstanding', 'One of the Unburied', 0, 1, { H: 5, each: ['the enemy gains [2] **Fear**', [['fearFlat', 2]]] },
    { falls: ['the enemy gains [6] **Fear**', [['fearFlat', 6]]] }, { art: 'fear', f: 'He does nothing. He stands there.' });
  ally('fear', 'headlessdrummer', 'The Headless Drummer', 2, 1, { H: 5, each: ['deal [1] damage for each 2 **Fear** on the enemy (up to [10])', [['fieldHit', [0, 'theirFear', .5, 10]]]] },
    { each: ['the enemy gains [2] **Fear**. Then deal [1] damage for each 2 **Fear** on the enemy (up to [10])', [['fearFlat', 2], ['fieldHit', [0, 'theirFear', .5, 10]]]] }, { cond: true, art: 'dread', f: 'He keeps good time.' });

  n('company', 'onyourfeet', 'Up With You', 'trick', 0, 0, 'Draw [1] card. Your **Ally** heals [6] Health. If no **Ally** of yours stands, gain {g3} Guard instead.', [['draw', 1], ['if', 'ally', [['allyHeal', 6]], [['guard', 3]]]],
    ['Draw [1] card. Your **Ally** heals [6] Health, and does at once what it does each round. If no **Ally** of yours stands, gain {g3} Guard instead.', [['draw', 1], ['if', 'ally', [['allyHeal', 6], ['deedNow']], [['guard', 3]]]]],
    { cond: true, art: 'wind' });
  n('curse', 'burnwithrest', 'Burn It With the Rest', 'curse', 1, 0, 'Can only be played if an **Ally** of yours stands. The enemy gains {h3} Hex, and [1] more for each 2 Health your **Ally** has left (up to [5] more). Then your **Ally** falls.', [['hex', [3, 'allyHalf', 1, 5]], ['allyFalls']],
    ['Can only be played if an **Ally** of yours stands. The enemy gains {h3} Hex, and [1] more for each 2 Health your **Ally** has left (up to [5] more). Then your **Ally** falls. Gain [1] Effort.', [['hex', [3, 'allyHalf', 1, 5]], ['allyFalls'], ['effort', 1]]],
    { needs: 'ally', needsText: 'No Ally of yours stands.', cond: true, art: 'torch' });
  n('company', 'workoftwo', 'The Work of Two', 'trick', 2, 1, 'Lasting. When you end a round, your **Ally** does [2] times what it does each round. Leaves play at the end of a round in which no **Ally** of yours stands.', [], { cost: 0 },
    { lasts: { unless: 'ally', twoDeeds: true }, lights: 'ally', cond: true, best: true, art: 'grudge', f: 'He draws both rations.' });

  // ==== THE GRAVE: ten cards that use the discard pile ====
  n('common', 'shallowgrave', 'A Shallow Grave', 'guard', 0, 1, 'Gain {g5} Guard, and [1] more for each 2 cards in your discard pile (up to [6] more).', [['guard', [5, 'discardPile', .5, 6]]],
    ['Gain {g5} Guard, and [1] more for each card in your discard pile (up to [9] more).', [['guard', [5, 'discardPile', 1, 9]]]], { art: 'hold', f: 'Deep enough.' });
  n('common', 'gravegoods', 'Grave Goods', 'trick', 1, 0, 'Choose a card in your discard pile. It is set aside until the fight ends. Gain [1] Effort.', [['inter', [['effort', 1]]]],
    ['Choose a card in your discard pile. It is set aside until the fight ends. Gain [1] Effort and draw [1] card.', [['inter', [['effort', 1], ['draw', 1]]]]], { needs: { discardPile: 1 }, needsText: 'Your discard pile is empty.', cond: true, most: 2, art: 'spoil' });
  n('common', 'barrownight', 'The Night the Barrows Opened', 'trick', 3, 1, ONCE + 'Take [3] cards of your choice from your discard pile into your hand. They cost [1] Effort less this round. They cannot be Burdens.', [['exhume', 3, 1]], { cost: 0 },
    { needs: { discardPile: 1 }, needsText: 'Your discard pile is empty.', cond: true, best: true, art: 'smoke' });
  n('bleed', 'sameplace', 'The Same Place Twice', 'attack', 0, 1, 'Deal {a6}. The enemy gains [2] Bleed. If another The Same Place Twice is in your discard pile, the enemy gains [6] Bleed instead.', [['hit', 6], ['if', 'twinDown', [['bleed', 6]], [['bleed', 2]]]],
    ['Deal {a8}. The enemy gains [3] Bleed. If another The Same Place Twice is in your discard pile, the enemy gains [7] Bleed instead.', [['hit', 8], ['if', 'twinDown', [['bleed', 7]], [['bleed', 3]]]]], { cond: true, art: 'bleed' });
  n('curse', 'nothingstays', 'Nothing Stays Down', 'curse', 2, 1, 'Lasting. The enemy gains {h1} Hex. Each time your discard pile is shuffled into your draw pile, the enemy gains [4] Hex.', [['hex', 1]], { cost: 0 },
    { lasts: { shuffled: [['hexFlat', 4]] }, art: 'curse' });
  n('fear', 'walksbehind', 'What Walks Behind', 'trick', 1, 1, 'The enemy gains {f4} Fear. While this card is in your discard pile, the enemy gains [2] Fear at the start of each round.', [['fear', 4]],
    ['The enemy gains {f4} Fear. While this card is in your discard pile, the enemy gains [3] Fear at the start of each round.', [['fear', 4]], { lies: [['fearFlat', 3]] }], { lies: [['fearFlat', 2]], art: 'eye' });
  n('faith', 'officedead', 'The Office for the Dead', 'attack', 1, 1, 'Litany. Deal {a6}, and [2] more for each Litany card in your discard pile (up to [10] more).', [['hit', [6, 'litanyDiscard', 2, 10]]],
    ['Litany. Deal {a6}, and [2] more for each Litany card in your discard pile (up to [10] more). This attack ignores Guard.', [['hit', [6, 'litanyDiscard', 2, 10], { through: true }]]], { art: 'judgement' });
  n('blood', 'digwithhands', 'Dig With Your Hands', 'trick', 2, 0, 'Blood [2]. Take a card of your choice from your discard pile into your hand. It costs [1] Effort less this round. It cannot be a Burden or another Dig With Your Hands.', [['pay', 2], ['exhume', 1, 1]],
    ['Blood [1]. Take a card of your choice from your discard pile into your hand. It costs [1] Effort less this round. It cannot be a Burden or another Dig With Your Hands.', [['pay', 1], ['exhume', 1, 1]]], { cond: true, art: 'bloodprice', f: 'There was no spade.' });
  n('heavy', 'earthonlid', 'Earth on the Lid', 'attack', 1, 2, 'Deal {a15}, and [2] more for each attack card in your discard pile (up to [14] more).', [['hit', [15, 'attacksDiscard', 2, 14]]],
    ['Held. Deal {a15}, and [2] more for each attack card in your discard pile (up to [14] more).', null], { art: 'maul' });
  n('nerve', 'withinreach', 'Left Within Reach', 'guard', 0, 1, 'Gain {g7} Guard. Put a card of your choice from your discard pile on top of your draw pile. It cannot be a Burden.', [['guard', 7], ['ontop']],
    ['Held. Gain {g7} Guard. Put a card of your choice from your discard pile on top of your draw pile. It cannot be a Burden.', null], { art: 'held' });

  // ==== TWO SCHOOLS: twelve cards for six pairs ====
  { const p = pair('faith', 'foul');
    p('swornonbone', 'Sworn on the Bone', 'attack', 1, 1, 'Foul. Deal {a7}. Litany [2]. A copy of this card is added to your discard pile for this fight, if there are fewer than [4] of it in the fight.', [['hit', [7, 'litany', 2]], ['copyDown', 4]],
      ['Foul. Deal {a9}. Litany [2]. A copy of this card is added to your discard pile for this fight, if there are fewer than [4] of it in the fight.', [['hit', [9, 'litany', 2]], ['copyDown', 4]]], { best: true, art: 'judgement', f: 'The bone is a sheep’s.' });
    p('goodasfirst', 'As Good as the First', 'trick', 2, 1, 'Foul. ' + ONCE + 'Choose a Litany card in your hand. [2] copies of it are added to your hand for this fight. They cost [1] Effort less this round.', [['copyLitany', 2]],
      ['Foul. ' + ONCE + 'Choose a Litany card in your hand. [3] copies of it are added to your hand for this fight. They cost [1] Effort less this round.', [['copyLitany', 3]]], { needs: 'litanyOther', needsText: 'No other Litany card in your hand.', cond: true, art: 'quick', f: 'Two abbeys have paid for it.' }); }
  { const p = pair('curse', 'fear');
    p('knowsyourhouse', 'It Knows Your House', 'curse', 1, 1, 'The enemy gains {h2} Hex. Then the enemy gains [1] Fear for each Hex on the enemy (up to [10]).', [['hex', 2], ['fearFlat', [0, 'theirHex', 1, 10]]],
      ['The enemy gains {h2} Hex. Then the enemy gains [1] Fear for each Hex on the enemy (up to [10]). Draw [1] card.', [['hex', 2], ['fearFlat', [0, 'theirHex', 1, 10]], ['draw', 1]]], { art: 'eye' });
    p('ninenights', 'The Nine Nights at Fallow Furlongs', 'curse', 3, 1, FIGHT + 'at the end of each round, the enemy gains [1] Hex for each 4 Fear on the enemy (up to [5]).', [['power', 'nineNights', 5]], { cost: 0 },
      { best: true, art: 'dread' }); }
  { const p = pair('company', 'oath');
    p('carryhome', 'Carry Him Home', 'guard', 1, 1, 'Oath. Gain {g8} Guard. Take a Companion card of your choice from your discard pile into your hand.', [['guard', 8], ['exhume', 1, 0, 'companion']],
      ['Oath. Gain {g8} Guard. Take a Companion card of your choice from your discard pile into your hand. It costs [1] Effort less this round.', [['guard', 8], ['exhume', 1, 1, 'companion']]], { cond: true, art: 'bulwark' });
    p('sworetogether', 'They Swore It Together', 'trick', 2, 1, 'Oath. Lasting. When you play a Companion card, gain [1] Guard for each Oath in your deck (up to [7]).', [], { cost: 0 },
      { lasts: { played: ['companion', [['fieldGuard', [0, 'oaths', 1, 7]]]] }, art: 'oath' }); }
  { const p = pair('company', 'faith');
    p('burialparty', 'The Burial Party', 'companion', 1, 1, 'Gain {c7} Guard. Litany [1]. [1] Burden in your hand is set aside until the fight ends. If you have none in your hand, draw [1] card.', [['guard', [7, 'litany', 1]], ['if', { burdensHand: 1 }, [['shed1']], [['draw', 1]]]],
      ['Gain {c8} Guard. Litany [2]. [1] Burden in your hand is set aside until the fight ends. If you have none in your hand, draw [1] card.', [['guard', [8, 'litany', 2]], ['if', { burdensHand: 1 }, [['shed1']], [['draw', 1]]]]], { cond: true, art: 'pilgrim' });
    p('fourtocarry', 'Four to Carry, One to Sing', 'trick', 2, 0, 'Litany. Can only be played if you have played a Companion card this round. Draw [1] card for each Companion card you have played this round (up to [3]).', [['draw', [0, 'companionsNow', 1, 3]]],
      ['Litany. Can only be played if you have played a Companion card this round. Draw [1] card for each Companion card you have played this round (up to [3]). Gain [1] Effort.', [['draw', [0, 'companionsNow', 1, 3]], ['effort', 1]]], { needs: 'companionPlayed', needsText: 'Play a Companion card first.', cond: true, art: 'prayer', f: 'The singer is paid the same.' }); }
  { const p = pair('curse', 'foul');
    p('newgravedirt', 'Dirt From a New Grave', 'curse', 1, 0, 'Foul. The enemy gains {h3} Hex. A Grave-Rot is added to your discard pile for this fight.', [['hex', 3], ['burden', 'rot']],
      ['Foul. The enemy gains {h3} Hex. A Grave-Rot is added to your discard pile for this fight. Draw [1] card.', [['hex', 3], ['burden', 'rot'], ['draw', 1]]], { art: 'poison' });
    p('everyblade', 'Something on Every Blade', 'curse', 2, 1, FIGHT + 'each time you play a Foul card, the enemy gains [2] Hex.', [['power', 'foulHex', 2]], { cost: 0 }, { art: 'hex' }); }
  { const p = pair('bleed', 'fear');
    p('lookdown', 'Look Down', 'trick', 1, 1, 'The enemy gains [4] Bleed. Then the enemy gains [1] Fear for each Bleed on the enemy (up to [10]).', [['bleed', 4], ['fearFlat', [0, 'theirBleed', 1, 10]]],
      ['The enemy gains [4] Bleed. Then the enemy gains [1] Fear for each Bleed on the enemy (up to [10]) and deals [4] less damage this round.', [['bleed', 4], ['fearFlat', [0, 'theirBleed', 1, 10]], ['cut', 4]]], { art: 'vein', f: 'He thought it was rain in his boot.' });
    p('untilhedrops', 'Run Him Until He Drops', 'attack', 2, 2, 'Deal {a16}. If the enemy has Bleed, the enemy gains {f6} Fear. If the enemy has Fear, the enemy gains [6] Bleed.', [['hit', 16], ['if', 'foeBleeding', [['fear', 6]], []], ['if', { theirFear: 1 }, [['bleed', 6]], []]],
      ['Deal {a16}. The enemy gains {f6} Fear. The enemy gains [6] Bleed.', [['hit', 16], ['fear', 6], ['bleed', 6]]], { cond: true, art: 'reckoning' }); }

  // ==== the card The Relic-Carver brings, and the character ====
  n('bound', 'rc_finger', 'One More Finger', 'trick', 1, 0, 'Litany. Gain {g3} Guard. A copy of this card is added to your discard pile for this fight, if there are fewer than [11] of it in the fight.', [['guard', 3], ['copyDown', 11]],
    ['Litany. Gain {g5} Guard. A copy of this card is added to your discard pile for this fight, if there are fewer than [11] of it in the fight.', [['guard', 5], ['copyDown', 11]]],
    { bound: { gear: 'The Bone Box' }, art: 'bones', f: 'Saint Velian had ten fingers. The abbeys have eleven.' });
  ORIGINS.reliccarver = { name: 'The Relic-Carver', fig: 'relic-thief', line: 'The See holds eleven fingers of Saint Velian. He carved all of them.', from: 'Kiteminster, in the See of Thessane', body: 24, coin: 12,
    attr: { might: 1, finesse: 2, wits: 3, will: 3, presence: 1 }, schools: ['faith', 'foul'], own: 'rc_finger', gear: 'The Bone Box',
    deck: ['strike', 'strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'rebuke', 'lowblow', 'rc_finger'],
    bad: 'Weak against: the first 3 rounds of every fight, because the Litany count starts at 0 in each fight. Guilt, a Burden, stops this character playing Litany cards while it is in the hand. In a long fight the copies of One More Finger fill the draw pile, and attacks come more seldom. This character plays Foul cards, so Oath cards are of no use in this deck.' };
}

// ================================================================ the enemies ================================================================
const KNOWN = 'The cards it has shown. After one fight, the whole deck.';
function foes(api) { const { cards, foes } = api, put = k => { if (cards[k.id]) throw new Error('card id used twice: ' + k.id); cards[k.id] = k; };
  const E = (id, name, type, of, text, fx, more) => put(Object.assign({ id, name, type, kind: 'own', school: 'enemy', enemy: true, of, text, fx }, more));
  // a signature card and its trophy bear one name
  const pair = (id, of, name, S, T) => { put(Object.assign({ id: 's_' + id, name, kind: 'signature', school: 'enemy', enemy: true, of }, S)); put(Object.assign({ id: 't_' + id, name, kind: 'trophy', school: 'trophy', of, tier: 2 }, T)); };
  const foe = (id, sig, o) => { foes[id] = Object.assign({ name: '', stage: 2, role: 'ordinary', breakAt: 0, natures: ['dead'], pace: 2, hand: ['s_' + sig, o.plain], mind: 'cycle', grow: 1, deck: [], adds: [], signature: 's_' + sig, trophy: 't_' + sig, signatures: [['s_' + sig, 't_' + sig]], from: 0,
    knownAfter: KNOWN, offer: { chance: .5, risk: 'None. It is one of the first cards of the fight.' }, origin: 'design/EXPANSION-3.md, part 2' }, o); };

  // ---- The Man With the Spade: he gets up once, unless the blow that fells him is a large one ----
  pair('digyourplace', 'spademan', 'Dig Your Place',
    { type: 'attack', text: 'Deals {a4}, and [2] more for each time the enemy has already played Dig Your Place in this fight (up to [8] more).', fx: [['hit', [4, 'foeTimes', 2, 8]]], art: 'maul' },
    { type: 'attack', cost: 1, tier: 1, text: 'Deal {a7}, and [3] more for each time you have already played this card in this fight (up to [12] more).', fx: [['hit', [7, 'times', 3, 12]]], art: 'maul', up: { text: 'Deal {a9}, and [4] more for each time you have already played this card in this fight (up to [16] more).', fx: [['hit', [9, 'times', 4, 16]]] }, fits: 'A small deck that draws the same card again and again.' });
  E('o_clay', 'Clay in the Eyes', 'attack', 'spademan', 'Deals {a5}. Your first attack next round deals [4] less damage.', [['hit', 5], ['onceNext', -4]], { art: 'smoke' });
  E('o_tampdown', 'Tamp It Down', 'guard', 'spademan', 'The enemy gains [6] Guard. If the enemy has already got up again in this fight, the enemy also deals {a6}.', [['guard', 6], ['if', 'upAgain', [['hit', 6]], []]], { art: 'hold' });
  foe('spademan', 'digyourplace', { name: 'The Man With the Spade', stage: 1, fig: 'charcoal-burner', plain: 'e_cudgel', getsUp: { body: 10, unless: 10 },
    line: 'A dead gravedigger, still at work.',
    habit: 'The first time the enemy falls, the enemy gets up again with 10 Health. The enemy stays down if the blow that fells it deals 10 or more damage past its Guard. Dig Your Place deals 2 more damage each time the enemy plays it.',
    twist: 'Keep a large attack for the end. Hex and other small losses of Health do not keep the enemy down, unless they take 10 Health at once.',
    plays: 'The enemy plays 2 cards each round, and 3 in some. The rounds come in a fixed order. The enemy does not break.',
    body: [34, 6], schools: { draws: ['heavy', 'rite'], punishes: ['quick', 'curse'] }, teaches: 'That the last blow is a choice.',
    scaling: 'Health 34, and 6 more a level. Every blow 1 heavier a level. The 10 Health with which the enemy gets up do not grow.', spoils: { slain: 'A few coins.', broken: 'It does not break.' },
    end: { slain: 'The Man With the Spade is dead.' } });

  // ---- The Tenant in Arrears: the last card you play is the rent ----
  pair('takenforrent', 'tenant', 'Taken for the Rent',
    { type: 'curse', text: 'The enemy takes the top card of your discard pile: the last card you played. All cards the enemy holds go back to your discard pile when the enemy loses a third of its maximum Health in one round, and when the fight ends.', fx: [['rent']], art: 'debt' },
    { type: 'attack', cost: 1, tier: 2, text: 'Deal {a7}. Then the top card of your discard pile goes into your hand, if it is not a Burden.', fx: [['hit', 7], ['takeTop']], art: 'spoil', up: { text: 'Deal {a10}. Then the top card of your discard pile goes into your hand, if it is not a Burden.', fx: [['hit', 10], ['takeTop']] }, fits: 'Every deck with one card worth playing twice in a round.' });
  E('o_outstanding', 'What Is Outstanding', 'attack', 'tenant', 'Deals {a5}, and [2] more for each card of yours the enemy holds (up to [8] more).', [['hit', [5, 'rented', 2, 8]]], { art: 'reckoning' });
  E('o_yearsbehind', 'Thirty Years Behind', 'guard', 'tenant', 'The enemy gains [5] Guard, and [2] more for each card of yours the enemy holds (up to [6] more).', [['guard', [5, 'rented', 2, 6]]], { art: 'hold' });
  foe('tenant', 'takenforrent', { name: 'The Tenant in Arrears', fig: 'camp-follower', plain: 'e_cudgel', rentBack: 1 / 3,
    line: 'A dead farmer who still owes rent.',
    habit: 'At the end of each round the enemy takes the top card of your discard pile, which is the last card you played. All cards the enemy holds go back to your discard pile when the enemy loses a third of its maximum Health in one round, and when the fight ends. Two of the enemy’s cards grow with the cards the enemy holds.',
    twist: 'Play a card you can spare as the last card of each round. Or save up for one round in which you take a third of the enemy’s Health.',
    plays: 'The enemy plays 2 cards each round, and 3 in some. Taken for the Rent is one of them in every round. The enemy does not break.',
    body: [40, 6], schools: { draws: ['heavy', 'loft'], punishes: ['quick', 'tempo'] }, teaches: 'That the last card of a round is a card like any other, and lies on top.',
    scaling: 'Health 40, and 6 more a level. Every blow 1 heavier a level. The Health that brings your cards back is always a third of its maximum.', spoils: { slain: 'His rent money.', broken: 'It does not break.' },
    end: { slain: 'The Tenant in Arrears is dead.' } });

  // ---- The Bier: four rounds, and then the fifth man ----
  pair('fifthman', 'bier', 'The Fifth Man Gets Up',
    { type: 'attack', text: 'For the rest of the fight, each of the enemy’s attacks deals [3] more damage. Then the enemy deals {a7}.', fx: [['bonus', 3], ['hit', 7]], art: 'fear' },
    { type: 'attack', cost: 2, tier: 2, text: 'Deal {a14}. From round [5] of the fight on, deal {a28} instead.', fx: [['if', { round: 5 }, [['hit', 28]], [['hit', 14]]]], art: 'last-stand', up: { text: 'Deal {a14}. From round [4] of the fight on, deal {a28} instead.', fx: [['if', { round: 4 }, [['hit', 28]], [['hit', 14]]]] }, fits: 'The Wall, The Stone Rite, and every deck that means to be there in round 5.' });
  E('o_bearers', 'Four to a Corner', 'guard', 'bier', 'The enemy gains [5] Guard.', [['guard', 5]], { art: 'hold' });
  E('o_shiftweight', 'They Shift the Weight', 'guard', 'bier', 'The enemy gains [7] Guard.', [['guard', 7]], { art: 'shield-wall' });
  E('o_coldwelcome', 'His Hands Are Cold', 'attack', 'bier', 'Deals {a8}. You are **Crowded** (next round you draw [1] card fewer).', [['hit', 8], ['drawNext', -1]], { art: 'drain' });
  foe('bier', 'fifthman', { name: 'The Bier', fig: 'pilgrim', plain: 'o_coldwelcome', band: 5,
    line: 'Four dead men carrying a fifth.',
    habit: 'A band of 5 with a shared Health bar. In rounds 1 to 4 the enemies do not attack. They gain Guard and get in your way. In round 5 they put the bier down and play The Fifth Man Gets Up. From then on they attack every round, and each of their attacks deals 3 more damage.',
    twist: 'You need no Guard for 4 rounds. Try to win before round 5, or use the time for a Lasting card, Hex, or a Rite. If the fight goes on, have Guard ready in round 5.',
    plays: 'The enemies play 2 cards each round, and 3 in some. The rounds come in a fixed order. From round 5 on they play other rounds than before. The enemies do not break.',
    body: [54, 10], schools: { draws: ['curse', 'rite', 'heavy'], punishes: ['counter', 'loft'] }, teaches: 'That a quiet round is not a free one.',
    scaling: 'Health 54, and 10 more a level. Every blow 1 heavier a level. The round in which the bier is put down stays round 5.', spoils: { slain: 'A few coins.', broken: 'They do not break.' },
    end: { slain: 'All five of them lie still.' } });

  // ---- The Unabsolved: Burdens heal it while you hold them, and hurt it when you are rid of them ----
  pair('hearitout', 'unabsolved', 'Hear It Out',
    { type: 'curse', text: 'Deals {a3}. A **Sin of the Dead** is put on top of your draw pile for this fight.', fx: [['hit', 3], ['sin', 1]], art: 'dread' },
    { type: 'trick', cost: 0, tier: 2, text: 'Choose a Burden in your hand. It is set aside until the fight ends, and the enemy loses [8] Health. If you have no Burden in your hand, draw [1] card.', fx: [['if', { burdensHand: 1 }, [['spend', 'burden', [['lose', 8]]]], [['draw', 1]]]], art: 'prayer', up: { text: 'Choose a Burden in your hand. It is set aside until the fight ends, the enemy loses [8] Health, and you draw [1] card. If you have no Burden in your hand, draw [1] card.', fx: [['if', { burdensHand: 1 }, [['spend', 'burden', [['lose', 8], ['draw', 1]]]], [['draw', 1]]]] }, fits: 'Whoever carries Wounds and Dread and is tired of drawing them.' });
  E('o_everyoneofthem', 'Every One of Them', 'attack', 'unabsolved', 'Deals {a5}, and [3] more for each Burden in your hand (up to [9] more).', [['hit', [5, 'burdensHand', 3, 9]]], { art: 'reckoning' });
  E('o_nopriest', 'No Priest Would', 'curse', 'unabsolved', 'The enemy gains [6] Guard. A Burden from your discard pile is put on top of your draw pile.', [['guard', 6], ['again', 'burden']], { art: 'prayer' });
  foe('unabsolved', 'hearitout', { name: 'The Unabsolved', stage: 3, fig: 'barrow-wight', plain: 'e_cudgel', burdenHeal: 3, burdenToll: 6,
    line: 'It died without confession and wants to be heard.',
    habit: 'At the end of each round, the enemy heals 3 Health for each Burden in your hand. Each time you play a Burden or a Burden of yours is set aside, the enemy loses 6 Health. The enemy puts a Sin of the Dead on top of your draw pile, a Burden you can play for 1 Effort.',
    twist: 'Every Sin of the Dead is 6 damage for 1 Effort, or 3 Health for the enemy. A card that sets Burdens aside is an attack here.',
    plays: 'The enemy plays 2 cards each round, and 3 in some. The rounds come in a fixed order. The enemy does not break.',
    body: [44, 7], schools: { draws: ['faith', 'curse'], punishes: ['quick', 'heavy'] }, teaches: 'That a Burden can be spent.',
    scaling: 'Health 44, and 7 more a level. Every blow 1 heavier a level. What a Burden gives and takes does not grow.', spoils: { slain: 'A ring.', broken: 'It does not break.' },
    end: { slain: 'The Unabsolved is quiet.' } });

  // ---- The Shroud-Weaver: a card in your hand that you cannot read ----
  pair('shroud', 'shroudweaver', 'A Shroud for It',
    { type: 'curse', text: 'Next round, [2] cards in your hand are covered until the round ends. You can play a covered card, but you see only what it costs.', fx: [['shroud', 2]], art: 'smoke' },
    { type: 'trick', cost: 1, tier: 2, text: 'If the enemy shows [2] or more cards, the last card the enemy shows is not played this round. Gain {g4} Guard.', fx: [['drop'], ['guard', 4]], art: 'smoke', up: { text: 'If the enemy shows [2] or more cards, the last card the enemy shows is not played this round. Gain {g4} Guard and draw [1] card.', fx: [['drop'], ['guard', 4], ['draw', 1]] }, fits: 'Any deck, against enemies that play 3 cards a round.' });
  E('o_needle', 'Needle and Thread', 'attack', 'shroudweaver', 'Deals {a4}. Then the enemy deals {a4} again.', [['hit', 4], ['hit', 4]], { art: 'lunge' });
  E('o_sewnshut', 'Sewn Shut', 'attack', 'shroudweaver', '**Reads you**. Deals {a6}. If a covered card is still in your hand when the round ends, the enemy deals {a6} again.', [['hit', 6], ['if', 'shroudHand', [['hit', 6]]]], { art: 'vein' });
  E('o_measureyou', 'She Takes Your Length', 'guard', 'shroudweaver', 'The enemy gains [7] Guard. For the rest of the fight, each of the enemy’s attacks deals [1] more damage.', [['guard', 7], ['bonus', 1]], { art: 'held' });
  foe('shroudweaver', 'shroud', { name: 'The Shroud-Weaver', stage: 3, fig: 'herbwife', plain: 'o_needle', natures: [], breakAt: 18,
    line: 'An old woman who weaves shrouds nobody may use.',
    habit: 'Each round the enemy covers 2 cards in your hand for the next round. You can play a covered card, but you see only what it costs. Sewn Shut deals twice the damage if a covered card is still in your hand when the round ends.',
    twist: 'Look at what is in your draw pile: it tells you what the covered cards can be. Play them while you still have Effort left for what comes of them. In a round with Sewn Shut, play both or have Guard ready.',
    plays: 'The enemy plays 2 cards each round, and 3 in some. A Shroud for It is one of them in every round. The rounds come in a fixed order. The enemy breaks at 18 Health or less.',
    body: [42, 7], yields: 'You lose half your coin, rounded up. Coin the enemy took from you during the fight is not returned.', schools: { draws: ['tempo', 'faith'], punishes: ['nerve', 'loft'] }, teaches: 'To know what is left in your own draw pile.',
    scaling: 'Health 42, and 7 more a level. Every blow 1 heavier a level.', spoils: { slain: 'Good linen.', broken: 'She gives you a piece of gear.' },
    end: { slain: 'The Shroud-Weaver is dead.', broke: 'The Shroud-Weaver gives up and goes.' } });

  // ---- The Twice-Buried Knight: the second half is fought with your own cards ----
  pair('byyourownhand', 'twiceburied', 'By Your Own Hand',
    { type: 'attack', text: 'Deals {a6}, and [2] more for each time you have played your most played attack or Guard card in this fight (up to [10] more).', fx: [['hit', [6, 'mostPlayed', 2, 10]]], art: 'reckoning' },
    { type: 'attack', cost: 1, tier: 2, text: 'Deal {a6}, and [3] more for each time you have played your most played attack or Guard card in this fight (up to [12] more).', fx: [['hit', [6, 'mostPlayed', 3, 12]]], art: 'reckoning', up: { text: 'Deal {a8}, and [3] more for each time you have played your most played attack or Guard card in this fight (up to [15] more).', fx: [['hit', [8, 'mostPlayed', 3, 15]]] }, fits: 'A deck with many copies of one card, or a card that comes back into the hand.' });
  E('o_learnt', 'Learnt From You', 'attack', 'twiceburied', 'The enemy plays one of the [3] cards you had played most often when the enemy lost half its Health. A single attack of it deals at most {a12}.', [['hit', 12]], { art: 'riposte', learnt: true });
  E('o_undercrossroads', 'Once Under the Crossroads', 'attack', 'twiceburied', 'Deals {a9}.', [['hit', 9]], { art: 'cleave' });
  E('o_gravestiff', 'Two Graves Old', 'guard', 'twiceburied', 'The enemy gains [9] Guard. **Counter** [2].', [['guard', 9]], { counter: 2, art: 'bulwark' });
  foe('twiceburied', 'byyourownhand', { name: 'The Twice-Buried Knight', stage: 3, role: 'gatekeeper', fig: 'revenant-knight', plain: 'o_undercrossroads', learns: 3, turnAt: .5, turnLine: 'He now fights the way you do.', turnFx: [['learnt']],
    line: 'He has been buried twice and got up twice.',
    habit: 'The enemy counts how often you play each attack card and each Guard card. When the enemy has lost half its Health, it keeps the 3 cards you have played most often, and plays them against you for the rest of the fight. The 3 cards are shown beside the enemy.',
    twist: 'In the first half, win with cards you would not mind meeting. A large attack played once teaches the enemy less than a small one played four times.',
    plays: 'The enemy plays 2 cards each round, and 3 in some. The rounds come in a fixed order. At half Health or less the enemy plays Learnt From You in every round. The enemy does not break.',
    body: [50, 8], schools: { draws: ['curse', 'rite', 'tempo'], punishes: ['quick', 'heavy'] }, teaches: 'To look at your own deck from the other side.',
    scaling: 'Health 50, and 8 more a level. Every blow 1 heavier a level, also with your cards.', spoils: { slain: 'A Rare card.', broken: 'He does not break.' },
    end: { slain: 'The Twice-Buried Knight is down.' } });

  // ---- The Canons of the Empty Choir: three voices, and you choose which falls silent ----
  pair('lowvoice', 'emptychoir', 'The Low Voice',
    { type: 'attack', voice: 'low', text: 'Deals {a9}.', fx: [['hit', 9]], art: 'judgement' },
    { type: 'attack', cost: 1, tier: 2, text: 'Deal {a8}. Litany [2]. If you have played no Guard card this round, this card counts as [2] **Litany** cards played.', fx: [['hit', [8, 'litany', 2]], ['if', { guardCards: 1 }, [], [['litany', 1]]]], traits: ['litany'], art: 'judgement', up: { text: 'Deal {a10}. Litany [2]. If you have played no Guard card this round, this card counts as [3] **Litany** cards played.', fx: [['hit', [10, 'litany', 2]], ['if', { guardCards: 1 }, [], [['litany', 2]]]] }, fits: 'The Rosary, which counts every verse.' });
  E('v_mid', 'The Middle Voice', 'guard', 'emptychoir', 'The enemy gains [8] Guard. The enemy heals [3] Health.', [['guard', 8], ['heal', 3]], { voice: 'mid', art: 'hold' });
  E('v_high', 'The High Voice', 'curse', 'emptychoir', 'You gain [2] **Hex**. A Dread is added to your discard pile for this fight.', [['hexFlat', 2], ['burden', 'dread']], { voice: 'high', art: 'curse' });
  E('v_low2', 'The Low Voice, Alone', 'attack', 'emptychoir', 'Deals {a8}. Then the enemy deals {a8} again.', [['hit', 8], ['hit', 8]], { voice: 'low', art: 'judgement' });
  E('v_mid2', 'The Middle Voice, Alone', 'guard', 'emptychoir', 'Deals {a7}. The enemy gains [12] Guard. The enemy heals [6] Health.', [['hit', 7], ['guard', 12], ['heal', 6]], { voice: 'mid', art: 'bulwark' });
  E('v_high2', 'The High Voice, Alone', 'curse', 'emptychoir', 'You gain [3] **Hex**. Deals {a4}, and [1] more for each Hex on you (up to [10] more).', [['hexFlat', 3], ['hit', [4, 'theirHex', 1, 10]]], { voice: 'high', art: 'curse' });
  foe('emptychoir', 'lowvoice', { name: 'The Canons of the Empty Choir', stage: 3, role: 'gatekeeper', fig: 'cult-hierophant', plain: 's_lowvoice', band: 3, hand: ['s_lowvoice', 'v_mid'], voicesOf: { low: 's_lowvoice', mid: 'v_mid', high: 'v_high' }, soloOf: { low: 'v_low2', mid: 'v_mid2', high: 'v_high2' },
    line: 'Three dead priests who still sing the office.',
    habit: 'The enemies have 3 voices. The Low Voice attacks, The Middle Voice gives Guard and heals, and The High Voice gives you Hex and Dread. When a third of their Health is gone, you choose a voice, and it is silent for the rest of the fight. When two thirds are gone, you choose again. The last voice then sings alone, and its card is stronger.',
    twist: 'Do not choose the voice that hurts you most now. Choose which one you want to hear alone at the end.',
    plays: 'The enemies play 2 or 3 cards each round, one for each voice in it. A silent voice plays nothing. The last voice plays its card for a single voice in every round. The enemies do not break.',
    body: [52, 9], schools: { draws: ['faith', 'counter'], punishes: ['nerve', 'quick'] }, teaches: 'To think about the end of a fight in the middle of it.',
    scaling: 'Health 52, and 9 more a level. Every blow 1 heavier a level.', spoils: { slain: 'A Rare card.', broken: 'They do not break.' },
    end: { slain: 'The singing has stopped.' } });

  // ---- The Steward of the Barrow-King: a gift each round, and an account at the end ----
  pair('account', 'barrowsteward', 'The Account',
    { type: 'trick', text: '**Wind-up**: next round the enemy plays **The Account Is Read Out**. **Spoil** [14]. The enemy gains [8] Guard.', fx: [['guard', 8]], wind: 'o_accountread', spoil: 14, art: 'debt' },
    { type: 'attack', cost: 2, tier: 3, text: 'Deal {a10}, and [2] more for each card you have played this round and last round (up to [18] more).', fx: [['hit', [10, 'playedTwo', 2, 18]]], art: 'reckoning', up: { text: 'Deal {a14}, and [2] more for each card you have played this round and last round (up to [22] more).', fx: [['hit', [14, 'playedTwo', 2, 22]]] }, fits: 'A Thousand Cuts, Loaded Dice, and every deck that plays many small cards.' });
  E('o_accountread', 'The Account Is Read Out', 'attack', 'barrowsteward', 'Deals {a12}, and [2] more for each Gift of the House you have used in this fight (up to [12] more).', [['hit', [12, 'gifts', 2, 12]]], { kind: 'landing', art: 'judgement' });
  pair('seatkept', 'barrowsteward', 'A Seat Is Kept for You',
    { type: 'trick', text: 'The enemy gains [6] Guard. Next round, [1] more copy of **A Gift of the House** is added to your hand.', fx: [['guard', 6], ['giftMore', 1]], art: 'bones' },
    { type: 'trick', cost: 0, tier: 3, text: '**Once in a fight**. Choose one: gain [2] Effort, draw [3] cards, or heal [6] Health.', fx: [['either', [['Gain 2 Effort', [['effort', 2]]], ['Draw 3 cards', [['draw', 3]]], ['Heal 6 Health', [['heal', 6]]]]]], traits: ['once'], art: 'bones', up: { text: '**Once in a fight**. Choose one: gain [3] Effort, draw [4] cards, or heal [9] Health.', fx: [['either', [['Gain 3 Effort', [['effort', 3]]], ['Draw 4 cards', [['draw', 4]]], ['Heal 9 Health', [['heal', 9]]]]]] }, fits: 'Any deck. It is whatever that round is short of.' });
  E('o_keysatbelt', 'The Keys at His Belt', 'attack', 'barrowsteward', 'Deals {a10}.', [['hit', 10]], { art: 'maul' });
  E('o_householdrises', 'The Household Rises', 'attack', 'barrowsteward', 'Deals {a5}. The enemy gains [7] Guard, and [1] more for each Gift of the House you have used in this fight (up to [6] more).', [['hit', 5], ['guard', [7, 'gifts', 1, 6]]], { art: 'shield-wall' });
  foe('barrowsteward', 'account', { name: 'The Steward of the Barrow-King', stage: 3, role: 'boss', fig: 'magistrate', plain: 'o_keysatbelt', gifts: true, signatures: [['s_account', 't_account'], ['s_seatkept', 't_seatkept']],
    line: from('foe/barrowsteward/line'),
    habit: 'At the start of each round, a Gift of the House is added to your hand. It costs nothing: you gain 1 Effort, draw 2 cards, or heal 4 Health. For each Gift you use, each of the enemy’s attacks deals 2 more damage for the rest of the fight, up to 12 more. The Account Is Read Out deals another 2 more for each. A Gift you do not use is gone when the round ends.',
    twist: 'A Gift costs most in the first rounds and little near the end. Leave them until you can win in 2 or 3 rounds, or use one early to survive a round. If the enemy loses 14 Health in the round of The Account, it is not read out.',
    plays: 'The enemy plays 2 cards each round, and 3 in some. The rounds come in a fixed order. At half Health or less the enemy goes over to a harder order. The enemy does not break.',
    body: [58, 9], schools: { draws: ['quick', 'company', 'curse'], punishes: ['blood', 'bleed'] }, teaches: 'That help has a price, and that you can do the sum beforehand.',
    scaling: 'Health 58, and 9 more a level. Every blow 1 heavier a level. What a Gift gives, and what it adds, does not grow.', spoils: { slain: 'Coin and a Rare card.', broken: 'He does not break.' },
    offer: { chance: 1, risk: 'None. The Gifts begin in round 1.' }, end: { slain: 'The Steward of the Barrow-King is dead.' } });
}

// ================================================================ their plans ================================================================
function scripts(api) { const { s } = api;
  s('spademan', { turn: ['s_digyourplace e_jostle', 'o_clay o_tampdown', 's_digyourplace brace', 'o_clay o_tampdown'], more: 'e_cudgel brace' });
  s('tenant', { turn: ['s_takenforrent o_outstanding', 's_takenforrent e_cudgel o_yearsbehind', 's_takenforrent o_outstanding y_graveair', 's_takenforrent o_yearsbehind o_outstanding'], more: 'e_cudgel brace' });   /* DECKS */
  s('bier', { turn: ['o_bearers e_jostle', 'o_shiftweight e_wishill', 'o_bearers y_graveair', 'o_shiftweight e_jostle'], late: { from: 5, rows: ['s_fifthman o_shiftweight', 'o_coldwelcome e_cudgel', 'e_through o_coldwelcome', 'o_coldwelcome o_shiftweight'] }, more: 'e_wishill brace' });   /* DECKS */
  s('unabsolved', { turn: ['s_hearitout e_cudgel', 'o_everyoneofthem o_nopriest', 's_hearitout o_everyoneofthem', 'o_nopriest e_chill +s_hearitout'], more: 's_hearitout brace' });
  s('shroudweaver', { turn: ['s_shroud o_needle', 's_shroud o_sewnshut', 's_shroud o_measureyou o_needle', 's_shroud o_sewnshut +brace'], more: 'e_coated brace' });
  s('twiceburied', { turn: ['s_byyourownhand brace', 'o_undercrossroads o_gravestiff', 's_byyourownhand y_graveair', 'o_undercrossroads o_gravestiff'], hurt: ['o_learnt o_gravestiff', 'o_learnt e_cudgel', 'o_learnt s_byyourownhand brace', 'o_learnt o_gravestiff'], rise: 8, more: 'e_cudgel brace' });   /* DECKS */
  s('emptychoir', { turn: ['s_lowvoice v_mid', 'v_high s_lowvoice', 'v_mid v_high s_lowvoice'], rise: 8, more: 'e_chant e_chill' });
  s('barrowsteward', { turn: ['o_keysatbelt e_wishill', 'o_householdrises s_account', 'o_keysatbelt e_chill', 's_seatkept o_keysatbelt'], hurt: ['o_householdrises s_account', 'o_keysatbelt e_court', 'e_through s_seatkept', 'o_keysatbelt s_account'], rise: 9, more: 'e_chill e_court e_wishill' });
}
function tempers(api) { api.t('shroudweaver', 'bargains', 'gear', ['brace o_needle', 'o_measureyou o_needle', 'brace o_needle']); }   // she would rather have your measure than your life

// ================================================================ what they say ================================================================
function voices(api) { const { FOES, HEROES } = api;
  Object.assign(FOES, {
    spademan: { nature: 'dead', pool: false, start: ['Stand still. I have a grave to dig.', 'You will fit.', from('foe/spademan/start')], hurt: ['I am not finished.'], blow: ['In you go.'], low: ['Nearly done.'], dies: ['Fill it in for me.'], wins: ['That is one more.'] },
    tenant: { nature: 'dead', pool: false, start: ['The rent is due. Give me something.', from('foe/tenant/start')], hurt: ['That was for the rent.'], blow: ['Hand it over.'], low: ['Not all of it.'], dies: ['Tell him I paid.'], wins: ['That will cover it.', from('foe/tenant/wins')] },
    bier: { nature: 'dead', pool: false, start: ['*They carry a dead man past you on a bier.*'], hurt: ['*One of them stumbles.*'], blow: ['*They push you out of the way.*'], low: ['*They can hardly hold it up.*'], dies: ['*They put the bier down.*'], wins: ['*They lift you onto the bier.*'] },
    unabsolved: { nature: 'dead', pool: false, start: ['Listen to me. It will not take long.'], hurt: ['I have more to tell.', from('foe/unabsolved/hurt')], blow: ['I did that as well.'], low: ['That is nearly all of it.'], dies: ['That was all. Thank you.'], wins: ['Now it is yours.'] },
    shroudweaver: { nature: 'living', start: ['Hold still. I need your size.', from('foe/shroudweaver/start')], hurt: ['Mind the cloth.'], blow: ['One more stitch.'], low: ['I cannot see the thread.'], breaks: ['Enough. Take it.'], dies: ['I made one for myself.'], wins: ['It fits.'] },
    twiceburied: { nature: 'dead', start: ['They buried me twice. I got up twice.', 'Show me how you fight.'], hurt: ['Good. Do that again.', from('foe/twiceburied/hurt')], blow: ['Like this?'], low: ['I know how this goes.'], dies: ['Dig it deeper this time.'], wins: ['You taught me that.'] },
    emptychoir: { nature: 'dead', start: ['*Somebody starts to sing.*', from('foe/emptychoir/start')], hurt: ['*They lose the tune and start again.*'], blow: ['*They sing louder.*', from('foe/emptychoir/blow')], low: ['*They are out of breath.*'], dies: ['*The singing stops.*'], wins: ['*They go on without you.*'] },
    barrowsteward: { nature: 'dead', start: ['You are expected. Sit down.', 'Take what you like. I keep the account.'], hurt: ['I will write that down.'], blow: ['That is for the food.', from('foe/barrowsteward/blow')], low: ['Let us settle up.'], dies: ['Somebody else must keep the book.'], wins: ['Your account is closed.', from('foe/barrowsteward/wins')] },
  });
  HEROES.reliccarver = { start: ['Would you like to buy a saint’s finger?', 'I would rather have sold you something.', from('hero/reliccarver/start')], hurt: ['Not the hands.', 'I work with those.'], blow: ['Saint Velian sends that one.', 'I carve for a living.'], wins: ['I can use those fingers.', 'Another miracle.'], dies: ['Burn the workshop.', 'They were all fakes.'] };
}

const api = { FIELDS, IDS, WORKS, LINES, CARDS, cards, foes, scripts, tempers, voices };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Expansion3b = api;
})(typeof self !== 'undefined' ? self : this);
