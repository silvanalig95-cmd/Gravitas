// An Ordeal: "The man in your house", an opening. After "Martin Guerre" in Celebrated Crimes by Alexandre Dumas, Project Gutenberg 2760 (a soldier comes home after eight years and finds another man living there under his name).
// The form is told in README.md beside this file.
const DUMAS = 'Celebrated Crimes by Alexandre Dumas, Project Gutenberg 2760, “Martin Guerre”';
const LEAVE = { does: ['He pays you [28] coin', '**Shame** is added to your deck', 'Your Ordeal ends: “You left him your name”'], fx: [['coin', 28], ['burden', 'shame']], to: 'end:left' };
const FACE = (goal, name) => ({ goal, at: 'home', choices: [
  { say: 'Stand beside him and be judged', does: [`You fight **${name}**`, 'Each witness for you takes [4] Health from him, and each for him gives him [4]'], fight: { foe: 'mirror', name, last: true, lvl: 1, each: { per: 'measure', term: 'extraBody', n: -4 } }, to: 'end' },
  Object.assign({ say: 'Leave him the house' }, LEAVE),
] });
module.exports = {
  id: 'the-man-in-your-house', kind: 'opening', later: 'return', hero: ['deserter', 'sellsword', 'wolfcoat' /* WOLFSKIN B */], title: 'The man in your house', asks: 'Somebody lives at home under your name. Take your name back.', art: 'ordeal-the-man-in-your-house|your-reflection-is-late',
  cast: {
    home: { place: 'town', days: [5, 7] },
    uncle: { place: 'town', days: [2, 4], from: 'home' },
  },
  truth: { ask: 'Who is the man in your house?', of: { soldier: 'A soldier who lay beside you when you were wounded.', brother: 'Your brother, who was said to be dead.', hired: 'A man your uncle paid.' } },
  measure: { form: 'scales', name: 'Witnesses', sides: ['For you', 'For him'] },
  facts: ['You were away at war for eight years. He has lived in your house for three of them.', 'If there are more witnesses for you than for him at the end, you get your name back.'],
  rules: [
    { on: 'renown', fx: [['weigh', 'a', 'people know your name']], say: 'Each time you gain Renown, [1] witness speaks for you.', g: { say: 'Each stronger enemy and each lord you beat makes your name known: [1] witness speaks for you.' } },
    { on: 'yield', fx: [['weigh', 'b', 'you yielded in {here}']], say: 'Each time you yield in a fight, [1] witness speaks for him.' },
    { say: 'If you learn who he is before you reach {home}, you draw [2] more cards at the start of the last fight.' },
  ],
  first: 'home',
  steps: {
    home: { goal: 'Go home to {home}.', at: 'home', tells: true, next: { soldier: 'soldier', brother: 'brother', hired: 'hired' },
      passage: { text: 'A surgeon found you on the battlefield. A man stood beside you who had your face. “You rightly suppose him to be my brother,” he told the surgeon. “I recognised him just as he fell. I dragged him out of a heap of dead, and brought him here.” When you woke he was gone. Now you hear that you came home three years ago, and that everybody recognised you.',
        original: '"This man, whom you rightly suppose to be my brother, was born in Biscay … I recognised him on the battle-field just as he fell; I dragged him out of a heap of dead, and brought him here." … Everybody recognised him, beginning with the old servant Margherite, who had been with the young couple ever since their wedding-day.', source: DUMAS } },
    soldier: Object.assign(FACE('He is a soldier. He lay beside you, and you told him everything about your home.', 'The Man with Your Name'), {
      passage: { text: 'They looked in this direction, and saw you standing at the threshold. Your clothes were torn, and your countenance was stern. He stood petrified. The neighbours, attracted by the noise, invaded the house, and stopped. The two of you had the same features, the same height, the same bearing. All crossed themselves, expecting every moment to see fire from heaven strike one of you, or the earth engulf one of you. Nothing happened.',
        original: 'They looked in this direction, and saw a man standing at the threshold … He was tall, dark; his clothes were torn; he had a wooden leg; his countenance was stern. … Arnauld du Thill stood petrified. … the neighbours, attracted by the noise, invaded the house, and stopped, gazing with stupefaction at this astonishing resemblance. The two men had the same features, the same height, the same bearing … All crossed themselves, expecting every moment to see fire from heaven strike one or other of the two men, or that the earth would engulf one of them. Nothing happened', source: DUMAS } }),
    brother: { goal: 'He is your brother. He came home from the same war, and they called him by your name.', at: 'home', choices: [
      { say: 'Stand beside him and be judged', does: ['You fight **Your Brother**', 'Each witness for you takes [4] Health from him, and each for him gives him [4]'], fight: { foe: 'mirror', name: 'Your Brother', last: true, each: { per: 'measure', term: 'extraBody', n: -4 } }, to: 'end' },
      { say: 'Tell them that you are the brother', does: ['You lose [2] Nerve', 'You stay for the winter, and heal [20] Health', 'Your Ordeal ends: “You left him your name”'], fx: [['nerve', -2], ['heal', 20]], to: 'end:left' },
    ] },
    hired: { goal: 'Your uncle paid him to be you, so that the land stays in his hands. Find your uncle in {uncle}.', at: 'uncle', choices: [
      { say: 'Ask him for eight years of rent', does: ['You fight **Your Uncle’s Men**', 'Each witness for you takes [4] Health from them, and each for him gives them [4]'], fight: { foe: 'men-at-arms', name: 'Your Uncle’s Men', last: true, lvl: 2, each: { per: 'measure', term: 'extraBody', n: -4 } }, to: 'end' },
      Object.assign({ say: 'Let him pay you as well' }, LEAVE),
    ] },
  },
  beats: [
    { id: 'hospital', when: 'night', always: true, goal: 'You try to remember the weeks when you lay wounded.', choices: [
      { say: 'Remember who asked so much', does: ['You lose [2] Nerve', 'One wrong answer to who he is is ruled out'], fx: [['nerve', -2], ['clue']], out: { soldier: 'brother', brother: 'hired', hired: 'soldier' } },
      { say: 'Say the names of your family', does: ['You lose [3] Health, because you do not sleep', '[1] witness speaks for you, because you know them all'], fx: [['body', -3], ['weigh', 'a', 'you know all the names']] },
      { say: 'Sleep', does: ['You heal [5] Health'], fx: [['heal', 5]] },
    ] },
    { id: 'debts', when: 'half', always: true, must: true, goal: 'Two men greet you by your name. He owes them money, and they think that you are him.', choices: [
      { say: 'Pay what he owes', does: ['You pay [14] coin', '[1] witness speaks for you'], fx: [['coin', -14], ['weigh', 'a', 'you paid the debts']] },
      { say: 'Say that it was another man', does: ['You fight **Two Men Who Want Their Money**', 'If you win, [1] witness speaks for you'], fight: { foe: 'cutpurses', name: 'Two Men Who Want Their Money', lvl: 1, win: [['weigh', 'a', 'they know there are two of you']] } },
      { say: 'Say that you will pay tomorrow', does: ['[1] witness speaks for him'], fx: [['weigh', 'b', 'you spoke like him']] },
    ] },
    { id: 'shoemaker', when: 'town', any: true, goal: 'A shoemaker who once made your boots has moved to this town. He is asked to measure your foot.',
      passage: { text: 'A shoemaker was interrogated, and his evidence was not the least damning. You required twelve holes to lace your boots, he declared, and his surprise had been great when he found that the other man had only nine.',
        original: 'Finally, a shoemaker was interrogated, and his evidence was not the least damning. Martin Guerre, he declared, required twelve holes to lace his boots, and his surprise had been great when he found those of the prisoner had only nine.', source: DUMAS },
      choices: [
        { say: 'Pay for his journey to {home}', does: ['You pay [8] coin', '[1] witness speaks for you'], fx: [['coin', -8], ['weigh', 'a', 'the shoemaker measured your foot']] },
        { say: 'Buy new boots and say nothing', does: ['You pay [4] coin', 'You heal [6] Health'], fx: [['coin', -4], ['heal', 6]] },
        { say: 'Go on', does: ['Nothing changes'] },
      ] },
    { id: 'fence', when: 'road', goal: 'People at a crossroads say that you were once a great fighter, and that you have forgotten all of it.',
      passage: { text: 'You were a good wrestler and skilled in the art of fence, whereas the other, having wished to try what he could do, showed no skill whatever.',
        original: 'another witness who deposed that the original Martin Guerre was a good wrestler and skilled in the art of fence, whereas the prisoner, having wished to try what he could do, showed no skill whatever.', source: DUMAS },
      choices: [
        { say: 'Show them', does: ['You fight **The Pit’s Favourite**', 'If you win, [2] witnesses speak for you'], fight: { foe: 'pitfighter', win: [['weigh', 'a', 'they saw you fight'], ['weigh', 'a', 'they tell others']] } },
        { say: 'Ask who told them', does: ['You pay [4] coin', 'One wrong answer to who he is is ruled out'], fx: [['coin', -4], ['clue']], out: { soldier: 'hired', brother: 'soldier', hired: 'brother' } },
        { say: 'Let them talk', does: ['[1] witness speaks for him'], fx: [['weigh', 'b', 'they saw no fighter']] },
      ] },
    { id: 'innkeeper', when: 'town', goal: 'An innkeeper has seen him before, under another name.', choices: [
      { say: 'Buy a round for the house', does: ['You pay [6] coin', 'One wrong answer to who he is is ruled out'], fx: [['coin', -6], ['clue']], out: { soldier: 'brother', brother: 'hired', hired: 'soldier' } },
      { say: 'Ask her to swear to it', does: ['You lose [1] Nerve', '[1] witness speaks for you'], fx: [['nerve', -1], ['weigh', 'a', 'the innkeeper swore']] },
      { say: 'Leave', does: ['Nothing changes'] },
    ] },
    { id: 'child', when: 'camp', any: true, goal: 'You count the years. The child who was in the cradle when you left must be eight now, and calls him father.', choices: [
      { say: 'Carve a horse for the child', does: ['You lose [3] Health, because the night is cold', 'You gain [2] Nerve'], fx: [['body', -3], ['nerve', 2]] },
      { say: 'Do not think about it', does: ['You lose [1] Nerve', 'You heal [4] Health'], fx: [['nerve', -1], ['heal', 4]] },
    ] },
  ],
  ends: {
    home: { when: 'measure>=1', title: 'Your own name', name: 'Twelve Holes', rule: '**Your Own Name** deals more damage in the first round of a fight.', life: 'Came home after eight years, and took a name back.',
      changes: ['You gain the trait **Twelve Holes** and its card **Your Own Name**', '**Your Own Name** deals [10] damage, or [18] in the first round'], fx: [['trait', 'twelve-holes']] },
    stranger: { when: 'measure<1', title: 'They kept him', name: 'Nobody’s Name', rule: 'Each fight you win gives you [2] more coin. You no longer have anybody to send it to.', life: 'Beat the man who had taken a name, and was sent away by those who had given it.',
      changes: ['You won, and they still believe him', 'You gain the trait **Nobody’s Name**: each fight you win gives you [2] more coin', 'You lose [1] maximum Health'], fx: [['trait', 'nobodys-name'], ['max', -1]] },
    left: { when: 'named', title: 'You left him your name', name: 'The Other One', rule: 'He lives under your name, and whatever he does is said of you.', life: 'Found another man at home under the same name, and left it to him.',
      changes: ['Later in this run, somebody comes to you because of what he did'], fx: [['later', 'arrested', [6, 10]]] },
  },
  after: {
    arrested: { must: true, goal: 'The bailiffs want you for something that the man with your name has done.', choices: [
      { say: 'Fight', does: ['You fight **The Bailiff’s Men**'], fight: { foe: 'bailiffs' } },
      { say: 'Pay the fine', does: ['You pay [26] coin'], fx: [['coin', -26]] },
    ] },
  },
};
