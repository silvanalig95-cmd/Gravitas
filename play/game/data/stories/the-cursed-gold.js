// An Ordeal: "The cursed gold", an opening. After the Story of the Volsungs (translated by William Morris and Eiríkr Magnússon, 1870, Project Gutenberg 1152), chapters 14, 18, and 19: the gold of Andvari, the
// otter's skin, Fafnir, and Regin. The form is told in README.md beside this file.
const SAGA = 'The Story of the Volsungs, translated by William Morris and Eiríkr Magnússon, 1870, Project Gutenberg 1152, ';
module.exports = {
  id: 'the-cursed-gold', kind: 'opening', later: 'run', hero: ['sellsword', 'stonekeeper', 'crone', 'reliccarver', 'tallyman' /* EXPANSION 5c */], title: 'The cursed gold', asks: 'Get rid of a hoard that kills everyone who owns it.', art: 'ordeal-the-cursed-gold|the-bones',
  cast: {
    seer: { place: 'shrine', days: [4, 7] },
    water: { place: 'crossing', days: [2, 5], from: 'seer' },
    kin: { place: 'town', days: [2, 4], from: 'seer' },
    forge: { place: 'smith', days: [2, 5], from: 'seer' },
  },
  truth: { ask: 'What ends the curse?', of: { water: 'The gold goes back into the water it came from.', kin: 'The gold goes to the family of the man who was killed for it.', forge: 'The gold is melted down.' } },
  measure: { form: 'store', name: 'Pieces of cursed gold', unit: 'piece', from: 5, most: 14, zero: 'kept' },
  facts: ['You carry [{measure}] pieces of cursed gold.', { say: 'With [10] pieces or more at the end, the curse leaves a mark on you.' }],
  rules: [
    { on: 'win', if: 'measure>=1', fx: [['measure', 1, 'the gold has grown']], say: 'After each fight you win, you carry [1] piece more.', g: { on: 'slain', say: 'For each enemy you kill, you carry [1] piece more. For one you let go, you do not.' } },
    { if: 'measure>=8', terms: { extraHit: 1 }, say: 'With [8] pieces or more, each attack of the enemy deals [1] more damage.' },
    { say: 'If you learn what ends the curse before you reach {seer}, you draw [2] more cards at the start of the last fight.' },
  ],
  first: 'seer',
  steps: {
    seer: { goal: 'Go to the shrine in {seer} and ask what ends the curse.', at: 'seer', tells: true, next: { water: 'water', kin: 'kin', forge: 'forge' },
      passage: { text: 'You took a dwarf’s gold from him. When he had given all of it up, he had one ring left, and you took that from him as well. Then the dwarf went into a hollow of the rocks and cried out that the ring, and all the gold with it, should be the death of everyone who owned it from then on.',
        original: 'So Loki beheld the gold of Andvari, and when he had given up the gold, he had but one ring left, and that also Loki took from him; then the dwarf went into a hollow of the rocks, and cried out, that that gold-ring, yea and all the gold withal, should be the bane of every man who should own it thereafter.', source: SAGA + 'chapter 14' } },
    water: { goal: 'The gold came out of the river at {water}. Throw it back there.', at: 'water', choices: [
      { say: 'Throw it in', does: ['You fight **The Thing in the Weir**', 'You lose all the gold'], fight: { foe: 'weirthing', last: true }, to: 'end' },
      { say: 'Keep it', does: ['You gain [40] coin', 'Your Ordeal ends: “Kept”'], fx: [['coin', 40]], to: 'end:kept' },
    ] },
    kin: { goal: 'The gold was paid for a man who was killed. Bring it to his brother in {kin}.', at: 'kin',
      passage: { text: 'He had the likeness of an otter by day, and lived in the river. They killed him with a stone, and skinned him. His father laid hands on them, and doomed them to this ransom: they should fill the skin with gold, and cover it with gold on the outside. When it was done, the father saw one hair of the muzzle, and told them to cover that as well.',
        original: 'He had the likeness of an otter by day, and dwelt ever in the river … then Loki took a stone and cast it at Otter, so that he gat his death thereby; the gods … fell to flaying off the otter\'s skin; and in the evening they came to Hreidmar\'s house, and showed him what they had taken: thereon he laid hands on them, and doomed them to such ransom, as that they should fill the otter skin with gold, and cover it over without with red gold … but when this was done then Hreidmar came forth, and beheld yet one of the muzzle hairs, and bade them cover that withal.', source: SAGA + 'chapter 14' },
      choices: [
        { say: 'Give it to him', does: ['You fight **The Kinsman**, who wants your life as well as the gold', 'You lose all the gold'], fight: { foe: 'kinsman', last: true, lvl: 1 }, to: 'end' },
        { say: 'Keep it', does: ['You gain [40] coin', 'Your Ordeal ends: “Kept”'], fx: [['coin', 40]], to: 'end:kept' },
      ] },
    forge: { goal: 'A smith in {forge} can melt the gold down. Bring it to him.', at: 'forge',
      passage: { text: 'The birds were chattering in the thicket beside you. One said: “There you sit and roast the heart for another, when you should eat it yourself.” Another said: “There lies the smith, and means to deceive the man who trusts him.” And a third said: “Strike off his head. Then you will be the only lord of all that gold.”',
        original: 'He … heard withal how the wood-peckers chattered in the brake beside him— "There sittest thou, Sigurd, roasting Fafnir\'s heart for another, that thou shouldest eat thine ownself …" And another spake: "There lies Regin, minded to beguile the man who trusts in him." But yet again said the third, "Let him smite the head from off him then, and be only lord of all that gold."', source: SAGA + 'chapter 19' },
      choices: [
        { say: 'Have it melted', does: ['The smith wants it for himself', 'You fight **The Smith and His Men**', 'You lose all the gold'], fight: { foe: 'siege-wright', name: 'The Smith and His Men', last: true }, to: 'end' },
        { say: 'Keep it', does: ['You gain [40] coin', 'Your Ordeal ends: “Kept”'], fx: [['coin', 40]], to: 'end:kept' },
      ] },
  },
  beats: [
    { id: 'weight', when: 'night', always: true, goal: 'You count the gold in the night, and there is more of it than in the evening.',
      passage: { text: 'The man who owned it before you killed his father for it, and gave his brother nothing of the treasure. He grew so evil that he took to lying out in the open, and he grudged everyone else a share in the wealth. And so he lay there and brooded over it.',
        original: '"Fafnir slew his father and murdered him, nor got I aught of the treasure, and so evil he grew, that he fell to lying abroad, and begrudged any share in the wealth to any man, and so became the worst of all worms, and ever now lies brooding upon that treasure."', source: SAGA + 'chapter 14' },
      choices: [
        { say: 'Bury some of it', does: ['You lose [2] Nerve', 'You lose [3] pieces of gold'], fx: [['nerve', -2], ['measure', -3, 'you buried some of it']] },
        { say: 'Look at the marks on it', does: ['You carry [1] piece more', 'One wrong answer about the curse is ruled out'], fx: [['measure', 1, 'you looked at it all night'], ['clue']], out: { water: 'kin', kin: 'forge', forge: 'water' } },
        { say: 'Sleep on it', does: ['You heal [5] Health', 'You carry [2] pieces more'], fx: [['heal', 5], ['measure', 2, 'you slept on it']] },
      ] },
    { id: 'brother', when: 'half', always: true, must: true, goal: 'A man says that he was promised half of the gold.', choices: [
      { say: 'Refuse', does: ['You fight **The Cutpurse and Her Brother**', 'If you yield, you lose [3] pieces of gold'], fight: { foe: 'cutpurses', yield: [['measure', -3, 'taken from you']] } },
      { say: 'Give him 3 pieces', does: ['You lose [3] pieces of gold', '**Guilt** is added to your deck'], fx: [['measure', -3, 'given to a man on the road'], ['burden', 'guilt']] },
    ] },
    { id: 'buyer', when: 'town', any: true, if: 'measure>=3', goal: 'A money-lender offers you coin for some of the gold.', choices: [
      { say: 'Sell him 3 pieces', does: ['You lose [3] pieces of gold', 'You gain [18] coin', '**Debt** is added to your deck'], fx: [['sell', 3, 6, 'sold to a money-lender'], ['burden', 'debt']] },
      { say: 'Refuse', does: ['Nothing changes'] },
    ] },
    { id: 'priest', when: 'town', goal: 'A priest has read of gold like this.', choices: [
      { say: 'Give him 1 piece to read on', does: ['You lose [1] piece of gold', 'You lose [3] Health', 'One wrong answer about the curse is ruled out'], fx: [['measure', -1, 'given to a priest'], ['body', -3], ['clue']], out: { water: 'forge', kin: 'water', forge: 'kin' } },
      { say: 'Say nothing of it', does: ['Nothing changes'] },
    ] },
    { id: 'widow', when: 'road', goal: 'A woman by the road knows the ring. Her husband owned it before you.', choices: [
      { say: 'Ask her how he died', does: ['You lose [1] Nerve', 'One wrong answer about the curse is ruled out'], fx: [['nerve', -1], ['clue']], out: { water: 'kin', kin: 'forge', forge: 'water' } },
      { say: 'Offer her 2 pieces', does: ['You lose [2] pieces of gold', 'You gain [2] Nerve', '**Guilt** is added to your deck'], fx: [['measure', -2, 'given to a widow'], ['nerve', 2], ['burden', 'guilt']] },
      { say: 'Go on', does: ['Nothing changes'] },
    ] },
    { id: 'thieves', when: 'camp', any: true, goal: 'Somebody has followed the gold to your camp.', choices: [
      { say: 'Wait for them in the dark', does: ['You fight **The Footpad**'], fight: { foe: 'footpad', lvl: 1 } },
      { say: 'Leave them 2 pieces', does: ['You lose [2] pieces of gold', 'You lose [1] Nerve'], fx: [['measure', -2, 'left for thieves'], ['nerve', -1]] },
    ] },
  ],
  ends: {
    rid: { when: 'measure<10', title: 'The gold is gone', name: 'Empty Hands', rule: '**Open Hand** gives Guard, and more of it the less coin you have.', life: 'Owned a cursed hoard and gave it up.',
      changes: ['You gain the trait **Empty Hands** and its card **Open Hand**', '**Open Hand**: gain [9] Guard, or [16] if you have less than [10] coin'], fx: [['measure', 'all', 'given up'], ['trait', 'empty-hands']] },
    marked: { when: 'measure>=10', title: 'The gold is gone too late', name: 'Marked by Gold', rule: 'Maximum Health [-4]. **The Last Ring** deals much damage for little.', life: 'Gave up a cursed hoard, but too late.',
      changes: ['You gain the trait **Marked by Gold**: maximum Health [-4]', 'Its card **The Last Ring** deals [13] damage, and you lose [2] coin'], fx: [['measure', 'all', 'given up'], ['trait', 'marked-by-gold']] },
    kept: { when: 'named', title: 'Kept', name: 'The Curse', rule: 'Somebody will come for the gold. **The Last Ring** deals much damage for little.', life: 'Kept a cursed hoard.',
      changes: ['You gain the trait **Marked by Gold**: maximum Health [-4]', 'Its card **The Last Ring** deals [13] damage, and you lose [2] coin', 'Later in this run, somebody comes for the gold'], fx: [['trait', 'marked-by-gold'], ['later', 'comes-for-it', [8, 12]]] },
  },
  after: {
    'comes-for-it': { must: true, goal: 'A man with the same ring on his hand has come for the gold that you kept.', choices: [
      { say: 'Fight', does: ['You fight **The One Who Wears Your Face**'], fight: { foe: 'mirror', lvl: 1 } },
      { say: 'Pay him what it was worth', does: ['You pay [40] coin'], fx: [['coin', -40]] },
    ] },
  },
};
