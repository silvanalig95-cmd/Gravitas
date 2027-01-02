// An Ordeal: "He would not hang", an opening. After James Berry, My Experiences as an Executioner, 1892, Project Gutenberg 46579 (the hanging that failed three times).
// The form is told in README.md beside this file.
const BERRY = 'My Experiences as an Executioner by James Berry, 1892, Project Gutenberg 46579, chapter VII, “Two Terrible Experiences”', FIRST = 'My Experiences as an Executioner by James Berry, 1892, Project Gutenberg 46579, chapter III, “My First Execution”';
const HANGED = { does: ['You gain [30] coin', '**Guilt** is added to your deck', 'Your Ordeal ends: “It held this time”'], fx: [['coin', 30], ['burden', 'guilt']], to: 'end:hanged' };
module.exports = {
  id: 'he-would-not-hang', kind: 'opening', later: 'return', hero: ['executioner', 'sergeant', 'tallyman' /* EXPANSION 5c */], title: 'He would not hang', asks: 'Take a man who could not be hanged to be judged again.', art: 'ordeal-he-would-not-hang|you-saw-it-done',
  cast: {
    court: { place: 'town', days: [4, 6] },
    hill: { place: 'town', days: [2, 4], from: 'court' },
  },
  truth: { ask: 'Why did the boards not fall?', of: { rain: 'The rain had swollen the wood.', wedge: 'Somebody had wedged the boards.', innocent: 'Nobody knows. But he did not kill anybody.' } },
  measure: { form: 'person', name: 'The prisoner’s Health', unit: 'Health', from: 10, most: 14, zero: 'dead' },
  facts: ['The prisoner has [{measure}] Health. He walks in front of you, in irons.'],
  rules: [
    { terms: { extraBody: -8 }, if: 'measure>=1', say: 'The prisoner is struck at first. In each fight before the last one, the enemy starts with [8] less Health.' },
    { on: 'win', if: 'measure>=1', fx: [['measure', -2, 'he was struck in a fight']], say: 'After each fight you win, the prisoner loses [2] Health.', g: { on: 'long', fx: [['measure', -3, 'a long fight']], say: 'A fight that lasts longer than [4] rounds costs the prisoner [3] Health.' } },
    { on: 'yield', if: 'measure>=1', fx: [['measure', -4, 'you yielded']], say: 'When you yield in a fight, the prisoner loses [4] Health.' },
    { say: 'If you learn why the boards did not fall before you reach {court}, you draw [2] more cards at the start of the last fight.' },
  ],
  first: 'court',
  steps: {
    court: { goal: 'Take the prisoner to the judge in {court}.', at: 'court', tells: true, next: { rain: 'again', wedge: 'wedged', innocent: 'other' },
      passage: { text: 'He was perfectly calm, almost indifferent. You stood back and drew the bolt. You could hear it slide, but the boards did not fall. You stamped on them to shake them loose, and so did some of the warders. He stood like a statue and made no sound. You led him away and tried the boards, and they fell easily. Then he was placed in position again, and again the boards refused to fall.',
        original: 'He was perfectly calm, almost indifferent. When the noose was adjusted I stood back and pulled over the lever. The noise of the bolts sliding could be plainly heard, but the doors did not fall. I stamped on the drop, to shake it loose, and so did some of the warders, but none of our efforts could stir it. Lee stood like a statue, making no sound or sign. As soon as we found our efforts useless we led the condemned man away. We tried the doors, which fell easily; then Lee was placed in position again, and again the doors refused to fall.', source: BERRY } },
    again: { goal: 'It was only the rain. The judge tells you to hang him again, here and today.', at: 'court',
      passage: { text: 'It was generally believed that the boards were swollen with the rain which fell on Sunday night. But they fell all right when the weight of the prisoner was not on them. And they would not fall with the prisoner on them, even when you had chopped and planed down the sides where they were supposed to stick.',
        original: 'it was most generally believed that it was caused by the doors being swollen with the rain which fell on the Sunday night. That this was not the cause is proved, firstly, by the fact that the doors fell all right when the weight of the prisoner was not on them, and secondly, by the fact that they would not fall with the prisoner on them, even when we had chopped and planed down the sides where it was supposed that they stuck.', source: BERRY },
      choices: [
        { say: 'Refuse', does: ['The judge calls another executioner', 'You fight **The Headsman**'], fight: { foe: 'headsman', last: true }, to: 'end' },
        Object.assign({ say: 'Hang him' }, HANGED),
      ] },
    wedged: { goal: 'Somebody wedged the boards to save him. The judge wants the name, and has sent for the iron.', at: 'court', choices: [
      { say: 'Take him out of the cell', does: ['You fight **The Confessor**'], fight: { foe: 'confessor', last: true, lvl: 1 }, to: 'end' },
      { say: 'Say that you did it', does: ['You lose [5] maximum Health', 'The judge believes you, and lets him go'], fx: [['max', -5]], to: 'end' },
      Object.assign({ say: 'Hang him' }, HANGED),
    ] },
    other: { goal: 'He killed nobody. The one who did lives in {hill}, and somebody has to bring him in.', at: 'hill', choices: [
      { say: 'Bring him in', does: ['You fight **The One Who Did It**'], fight: { foe: 'knifeman', name: 'The One Who Did It', last: true, lvl: 2 }, to: 'end' },
      Object.assign({ say: 'Say nothing, and hang the prisoner' }, HANGED),
    ] },
  },
  beats: [
    { id: 'asks', when: 'night', always: true, goal: 'The prisoner asks you whether you think that he did it.', choices: [
      { say: 'Ask him where he was that night', does: ['You lose [2] Nerve', 'One wrong answer to why the boards did not fall is ruled out'], fx: [['nerve', -2], ['clue']], out: { rain: 'innocent', wedge: 'rain', innocent: 'wedge' } },
      { say: 'Tell him that you never ask', does: ['You gain [2] Nerve'], fx: [['nerve', 2]] },
      { say: 'Take off his irons for the night', does: ['The prisoner gains [3] Health', 'You lose [3] Health, because you stay awake'], fx: [['measure', 3, 'a night without irons'], ['body', -3]] },
    ] },
    { id: 'family', when: 'half', always: true, must: true, goal: 'The dead woman’s family stands in the road, and they have brought their own rope.', choices: [
      { say: 'Stand in front of him', does: ['You fight **The Dead Woman’s Family**', 'If you yield, the prisoner loses [4] Health'], fight: { foe: 'beggars', name: 'The Dead Woman’s Family', lvl: 1 } },
      { say: 'Let them try', does: ['They hang him from an oak, and the branch breaks', 'The prisoner loses [5] Health'], fx: [['measure', -5, 'they hanged him from an oak']] },
      { say: 'Pay for her grave', does: ['You pay [14] coin', 'They let you pass'], fx: [['coin', -14]] },
    ] },
    { id: 'show', when: 'town', any: true, if: 'measure>=1', goal: 'People have heard of him. They would pay to see the man who could not be hanged.', choices: [
      { say: 'Let them look', does: ['You gain [16] coin', 'Somebody throws a stone, and the prisoner loses [2] Health'], fx: [['coin', 16], ['measure', -2, 'a stone out of the crowd']] },
      { say: 'Sell a piece of the rope', does: ['You gain [9] coin', 'You lose [1] Nerve'], fx: [['coin', 9], ['nerve', -1]] },
      { say: 'Cover his face and go on', does: ['Nothing changes'] },
    ] },
    { id: 'carpenter', when: 'road', goal: 'The carpenter who built the scaffold is mending a gate by the road.', choices: [
      { say: 'Ask him about the boards', does: ['You pay [4] coin', 'One wrong answer to why the boards did not fall is ruled out'], fx: [['coin', -4], ['clue']], out: { rain: 'wedge', wedge: 'innocent', innocent: 'rain' } },
      { say: 'Say nothing to him', does: ['Nothing changes'] },
    ] },
    { id: 'sleep', when: 'camp', any: true, if: 'measure>=1', goal: 'You lie awake. Toward morning the prisoner walks in his sleep, in his irons, toward the river.',
      passage: { text: 'You only had cat naps all night, one eye shut and the other open, thinking and fancying things that never will be. You fancied the ropes breaking. You fancied you were trembling, and could not do it. You fancied you fell sick just at the last push. You were nearly frantic in your mind, but you never let them know.',
        original: 'on Sunday, but only had cat naps all night, one eye shut and the other open, thinking and fancying things that never will be, and which is impossible. … I fancied the ropes breaking; I fancied I was trembling, and could not do it; I fancied I fell sick just at the last push. I was nearly frantic in my mind, but I never let them know.', source: FIRST },
      choices: [
        { say: 'Hold him until he wakes', does: ['You lose [4] Health', 'The prisoner gains [2] Health'], fx: [['body', -4], ['measure', 2, 'you held him back']] },
        { say: 'Call his name', does: ['The prisoner loses [2] Health', 'He tells you what he dreamed, and you gain [2] Nerve'], fx: [['measure', -2, 'he fell into the river'], ['nerve', 2]] },
      ] },
  ],
  ends: {
    free: { when: 'measure>=1', title: 'Nobody could hang him', name: 'Stood Like a Statue', rule: '**Like a Statue** gives you more Guard while you play no attack.', life: 'Took a man who could not be hanged to be judged, and brought him out alive.',
      changes: ['You gain the trait **Like a Statue** and its card **Like a Statue**', '**Like a Statue** gives you [9] Guard, or [16] if you have played no attack this round'], fx: [['trait', 'like-a-statue']] },
    dead: { when: 'measure<1', title: 'He died on the road', name: 'The Fourth Time', rule: 'You have [1] more Guard at the start of each round. Your maximum Health is [3] lower.', life: 'Let the road kill a man whom the rope had not.',
      changes: ['You gain the trait **The Fourth Time**', 'You have [1] more Guard at the start of each round', 'Your maximum Health falls by [3]'], fx: [['trait', 'fourth-time']] },
    hanged: { when: 'named', title: 'It held this time', name: 'Steady Hand', rule: '**Guilt** stays in your deck. You were paid what was agreed.', life: 'Hanged the same man a fourth time, and it held.',
      changes: ['The boards fall at the first pull', 'You sleep badly. Later in this run, somebody comes to ask about him'], fx: [['later', 'asks', [6, 10]]] },
  },
  after: {
    asks: { must: true, goal: 'A woman asks if you are the one who hanged her brother. She says that he was home that night, and that she told everybody.', choices: [
      { say: 'Tell her the truth', does: ['You fight **His Sister**'], fight: { foe: 'greysister', name: 'His Sister', lvl: 1 } },
      { say: 'Give her what you were paid', does: ['You pay [30] coin', '**Guilt** is removed from your deck'], fx: [['coin', -30], ['mend', 'guilt', 1]] },
    ] },
  },
};
