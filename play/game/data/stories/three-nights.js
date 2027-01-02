// An Ordeal: "Three nights", an opening. After the witch of Berkeley in William of Malmesbury's Chronicle of the Kings of England, translated by John Sharpe and J. A. Giles, 1847, Project Gutenberg 50778.
// The form is told in README.md beside this file.
const WILLIAM = 'William of Malmesbury’s Chronicle of the Kings of England, translated by J. Sharpe and J. A. Giles, 1847, Project Gutenberg 50778, book II, chapter 13';
const TAKEN = { does: ['It thanks you, and your maximum Health rises by [2]', 'Your Ordeal ends: “It took her”'], fx: [['max', 2]], to: 'end:taken' };
const DOOR = { text: 'On the third night, about cock-crow, the whole church seemed to be overthrown from its foundation by the clamour. One of them, more terrible in appearance than the rest, and of loftier stature, broke the gates to shivers. The priests grew motionless with fear, their hair stood on end, and they became speechless. It went with haughty step toward the coffin, called on the woman by name, and commanded her to rise. “I cannot,” she replied, “on account of the chains.”',
  original: 'On the third night, about cock-crow, the whole monastery seemed to be overthrown from its very foundation, by the clamour of the approaching enemy. One devil, more terrible in appearance than the rest, and of loftier stature, broke the gates to shivers by the violence of his attack. The priests grew motionless with fear, their hair stood on end, and they became speechless. He proceeded, as it appeared, with haughty step towards the coffin, and calling on the woman by name, commanded her to rise. She replying that she could not on account of the chains', source: WILLIAM };
const night = (goal, name, foe, lvl, nerve, body, to) => ({ goal, at: 'church', choices: [
  { say: 'Hold the door', does: [`You fight **${name}**`, 'If you yield, [1] chain breaks'], fight: { foe, name, lvl, yield: [['measure', -1, 'you could not hold the door']] }, to },
  { say: 'Sing until morning', does: [`You lose [${nerve}] Nerve`, `You lose [${body}] Health`, 'The door holds'], fx: [['nerve', -nerve], ['body', -body]], to },
  { say: 'Trust the chains and sleep', does: ['[1] chain breaks', 'You heal [8] Health'], fx: [['measure', -1, 'you slept'], ['heal', 8]], to },
] });
const last = (goal, foe, name, per) => ({ goal, at: 'church', passage: DOOR, choices: [
  { say: 'Stand in front of the coffin', does: [`You fight **${name}**`, `It has [${per}] less Health for each chain that holds`], fight: { foe, name, last: true, lvl: 1, each: { per: 'measure', term: 'extraBody', n: -per } }, to: 'end' },
  Object.assign({ say: 'Step aside' }, TAKEN),
] });
module.exports = {
  id: 'three-nights', kind: 'opening', later: 'return', hero: ['crone', 'penitent', 'stonekeeper', 'reliccarver', 'stillmaid' /* EXPANSION 5b */], title: 'Three nights', asks: 'Guard a dead woman’s coffin in a church for three nights.', art: 'ordeal-three-nights|the-long-night',
  cast: {
    church: { place: 'shrine', days: [4, 6] },
  },
  truth: { ask: 'What did the dead woman do?', of: { herself: 'She sold herself, long ago, and enjoyed it.', child: 'She sold her daughter, who does not know it.', nothing: 'Nothing. She was a midwife, and people talked.' } },
  measure: { form: 'store', name: 'Chains on the coffin', unit: 'chain', from: 3, most: 5 },
  facts: ['[{measure}] chains hold the coffin shut.', 'In {church} you stay for three nights, and something comes on each of them.'],
  rules: [
    { days: 1, say: 'The coffin is of stone. Each road takes [1] day more.', g: { terms: { firstDraw: -1 }, say: 'The coffin is of stone, and you carry it. Except in the last fight, you draw [1] card fewer in round [1].' } },
    { on: 'yield', if: 'measure>=1', fx: [['measure', -1, 'you yielded']], say: 'Each time you yield in a fight, [1] chain breaks.' },
    { say: 'If you learn what she did before the third night, you draw [2] more cards at the start of the last fight.' },
  ],
  first: 'church',
  steps: {
    church: { goal: 'Bring the coffin to the church in {church}.', at: 'church', next: 'one',
      passage: { text: '“Sew up my body in the skin of a stag. Lay it on its back in a stone coffin, and fasten down the lid with lead and iron. On this lay a stone, bound round with three iron chains of enormous weight. If I lie thus secure for three nights, on the fourth day bury me in the ground. Although I fear that the earth, which has been so often burdened with my crimes, will refuse to receive me.”',
        original: '“sew up my corpse in the skin of a stag; lay it on its back in a stone coffin; fasten down the lid with lead and iron; on this lay a stone, bound round with three iron chains of enormous weight; … If I lie thus secure for three nights, on the fourth day bury your mother in the ground; although I fear, lest the earth, which has been so often burdened with my crimes, should refuse to receive and cherish me in her bosom.”', source: WILLIAM } },
    one: night('The first night. Something knocks at the church door, low down.', 'The First Who Came', 'knocker', 0, 2, 4, 'two'),
    two: night('The second night. The door is open, and the bolt lies on the floor in two pieces.', 'The Second Who Came', 'wight', 1, 3, 5, 'third'),
    third: { goal: 'The third night.', at: 'church', tells: true, next: { herself: 'herself', child: 'child', nothing: 'nothing' } },
    herself: last('She sold herself, and it has come for what it bought.', 'creditor', 'The One Who Bought Her', 6),
    child: { goal: 'She sold her daughter, who sits beside the coffin and sings. It has come for both.', at: 'church', passage: DOOR, choices: [
      { say: 'Stand in front of both', does: ['You fight **The One Who Bought Her**', 'It has [6] less Health for each chain that holds'], fight: { foe: 'creditor', name: 'The One Who Bought Her', last: true, lvl: 1, each: { per: 'measure', term: 'extraBody', n: -6 } }, to: 'end' },
      { say: 'Let it have the mother', does: ['**Doubt** is added to your deck', 'The daughter lives', 'Your Ordeal ends: “It took her”'], fx: [['burden', 'doubt']], to: 'end:taken' },
    ] },
    nothing: { goal: 'She did nothing. It is men who stand at the door, with torches, and they want to burn her.', at: 'church', choices: [
      { say: 'Stand in front of the coffin', does: ['You fight **The Witchfinder**', 'He has [6] less Health for each chain that holds'], fight: { foe: 'finder', last: true, each: { per: 'measure', term: 'extraBody', n: -6 } }, to: 'end' },
      { say: 'Let them have the coffin', does: ['They pay you [24] coin', '**Shame** is added to your deck', 'Your Ordeal ends: “It took her”'], fx: [['coin', 24], ['burden', 'shame']], to: 'end:taken' },
    ] },
  },
  beats: [
    { id: 'jackdaw', when: 'night', always: true, goal: 'The dead woman’s jackdaw has followed the coffin, and it talks.',
      passage: { text: 'On a certain day, as she was eating, a jackdaw, which was a very great favourite, chattered a little more loudly than usual. On hearing it the knife fell from her hand, and her countenance grew pale. “This day,” she said, “my plough has completed its last furrow. Today I shall hear of some dreadful calamity.”',
        original: 'On a certain day, as she was regaling, a jack-daw, which was a very great favourite, chattered a little more loudly than usual. On hearing which the woman’s knife fell from her hand, her countenance grew pale, and deeply groaning, “This day,” said she, “my plough has completed its last furrow; to-day I shall hear of, and suffer, some dreadful calamity.”', source: WILLIAM },
      choices: [
        { say: 'Listen to it', does: ['You lose [2] Nerve', 'One wrong answer to what she did is ruled out'], fx: [['nerve', -2], ['clue']], out: { herself: 'nothing', child: 'herself', nothing: 'child' } },
        { say: 'Wring its neck', does: ['You heal [4] Health, because you can sleep', '**Evil Luck** is added to your deck'], fx: [['heal', 4], ['burden', 'evilluck']] },
        { say: 'Give it something shiny', does: ['You pay [3] coin', 'You gain [2] Nerve'], fx: [['coin', -3], ['nerve', 2]] },
      ] },
    { id: 'neighbours', when: 'half', always: true, must: true, goal: 'Her neighbours stand across the road. They have hammers with them.', choices: [
      { say: 'Drive them off', does: ['You fight **Her Neighbours**', 'If you yield, [1] chain breaks'], fight: { foe: 'levy', name: 'Her Neighbours' } },
      { say: 'Let them hammer on the lid', does: ['[1] chain breaks'], fx: [['measure', -1, 'the neighbours had hammers']] },
      { say: 'Give back what she took from them', does: ['You pay [15] coin'], fx: [['coin', -15]] },
    ] },
    { id: 'smith', when: 'town', any: true, goal: 'A smith looks at the chains and says that he can make a better one.', choices: [
      { say: 'Buy it', does: ['You pay [14] coin', '[1] more chain holds the coffin'], fx: [['coin', -14], ['measure', 1, 'a better chain']] },
      { say: 'Work the bellows for it', does: ['You lose [6] Health', '[1] more chain holds the coffin'], fx: [['body', -6], ['measure', 1, 'you worked for a chain']] },
      { say: 'Go on', does: ['Nothing changes'] },
    ] },
    { id: 'stag', when: 'road', goal: 'She asked for the skin of a stag, and nobody has sewn her into one.', choices: [
      { say: 'Hunt a stag', does: ['You fight **The Hart**', 'If you win, she is sewn into its skin, which counts as [1] chain'], fight: { foe: 'hart', win: [['measure', 1, 'sewn into the skin of a stag']] } },
      { say: 'Leave her in her shroud', does: ['Nothing changes'] },
    ] },
    { id: 'daughter', when: 'town', goal: 'Her daughter is a nun. She walks beside the cart, and she has not said a word.', choices: [
      { say: 'Ask her about her mother', does: ['You lose [1] Nerve', 'One wrong answer to what she did is ruled out'], fx: [['nerve', -1], ['clue']], out: { herself: 'child', child: 'nothing', nothing: 'herself' } },
      { say: 'Walk beside her', does: ['You gain [1] Nerve'], fx: [['nerve', 1]] },
    ] },
    { id: 'lid', when: 'camp', any: true, goal: 'You have made your bed beside the coffin, and somebody inside it turns over.', choices: [
      { say: 'Knock, and ask what she wants', does: ['“Is it the third night?”', 'You lose [2] Nerve', 'You upgrade [1] card of your choice'], fx: [['nerve', -2], ['upgrade', { n: 1 }]] },
      { say: 'Sit on the lid until morning', does: ['You lose [4] Health', 'You gain [1] Nerve'], fx: [['body', -4], ['nerve', 1]] },
      { say: 'Move your bed', does: ['Nothing changes'] },
    ] },
  ],
  ends: {
    buried: { when: 'measure>=1', title: 'Buried on the fourth day', name: 'Three Chains', rule: '**Three Chains** gives you Guard that stays for the next round.', life: 'Guarded a coffin for three nights, and buried it on the fourth day.',
      changes: ['The earth takes her without any trouble', 'You gain the trait **Three Chains** and its card **Three Chains**', '**Three Chains** gives you [7] Guard now and [7] Guard next round'], fx: [['trait', 'three-chains']] },
    open: { when: 'measure<1', title: 'The coffin stood open', name: 'It Knows Your Name', rule: 'You have [1] more Effort in the first round of a fight. Your maximum Health is [3] lower.', life: 'Fought in a church for a coffin that stood open.',
      changes: ['You won, but it called you by your name', 'You gain the trait **It Knows Your Name**: in the first round of a fight you have [1] more Effort', 'Your maximum Health falls by [3]'], fx: [['trait', 'knows-your-name']] },
    taken: { when: 'named', title: 'It took her', name: 'Four Miles', rule: 'You know what a cry sounds like from four miles away.', life: 'Stepped aside in a church, and heard somebody carried off.',
      passage: { text: 'It broke the chain with as little exertion as though it had been made of flax. It beat down the cover of the coffin with its foot, took her by the hand, and before them all it dragged her out of the church. At the doors appeared a black horse, proudly neighing, with iron hooks projecting over its whole back. She was placed on it. Her cries were heard for nearly the space of four miles.',
        original: 'directly he broke the chain, which had mocked the ferocity of the others, with as little exertion as though it had been made of flax. He also beat down the cover of the coffin with his foot, and taking her by the hand, before them all, he dragged her out of the church. At the doors appeared a black horse, proudly neighing, with iron hooks projecting over his whole back; on which the wretched creature was placed, and, immediately, with the whole party, vanished from the eyes of the beholders; her pitiable cries, however, for assistance, were heard for nearly the space of four miles.', source: WILLIAM },
      changes: ['Later in this run, the jackdaw finds you'], fx: [['later', 'daw', [6, 10]]] },
  },
  after: {
    daw: { goal: 'The jackdaw sits on your pack in the morning. It says your name, and then the word for a price.', choices: [
      { say: 'Ask what it wants', does: ['You lose [4] Health', 'You upgrade [1] card of your choice'], fx: [['body', -4], ['upgrade', { n: 1 }]] },
      { say: 'Throw a stone at it', does: ['**Evil Luck** is added to your deck', 'You gain [2] Nerve'], fx: [['burden', 'evilluck'], ['nerve', 2]] },
    ] },
  },
};
