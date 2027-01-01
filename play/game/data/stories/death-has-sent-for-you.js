// An Ordeal for everybody: "Death has sent for you". After Everyman, an English play of about 1500, in Everyman, with Other Interludes, Project Gutenberg 19481.
// The form is told in README.md beside this file.
const PLAY = 'Everyman, in Everyman, with Other Interludes, Project Gutenberg 19481';
const DEATH = { say: 'Go in to him', does: ['You fight **Death**', 'He has [5] less Health for each card that Good-Deeds can play'], fight: { foe: 'palerider', name: 'Death', last: true, lvl: 0, each: { per: 'measure', term: 'extraBody', n: -5 } }, to: 'end' };
const teach = (id, how) => ['teach', id, how];
module.exports = {
  id: 'death-has-sent-for-you', kind: 'inner', title: 'Death has sent for you', asks: 'Death wants to see the book of your life. Put something good into it.', art: 'ordeal-death-has-sent-for-you|palerider',
  cast: {
    book: { place: 'town', days: [2, 5] },
    owed: { place: 'town', days: [2, 5], from: 'book' },
    grave: { place: 'shrine', days: [2, 6], from: 'owed' },
  },
  truth: { ask: 'What is the worst thing in your book?', of: { blood: 'You killed a man in {owed}, and he was not armed.', coin: 'You took the winter money of a house in {owed}.', word: 'You swore to somebody in {owed} that you would come back.' } },
  companion: { id: 'q4-good-deeds', name: 'Good-Deeds', of: 'grace', plays: 1, more: 4, fixed: true },
  measure: { form: 'collection', name: 'What Good-Deeds can do', unit: 'card' },
  facts: ['Good-Deeds walks with you. She is all the good you have done, and she can hardly stand.', 'Each good thing you do teaches her a card. In each fight she plays [1] of them for you.'],
  rules: [
    { if: 'measure<3', terms: { hand: 4, name: 'Your strength leaves you', rule: 'You draw up to [4] cards each round.', what: 'rule of this fight' }, say: 'Your strength leaves you. Until Good-Deeds has [3] cards, you draw up to [4] cards each round in every fight before the last.' },
    { on: 'win', if: 'flag:proud', fx: [['nerve', -1]], say: 'You asked Death for more time, and he looks on. Each fight you win costs you [1] Nerve.' },
    { say: 'If you learn what the worst thing is before you read the book in {book}, you draw [2] more cards at the start of the last fight.' },
  ],
  first: 'book',
  steps: {
    book: { goal: 'Death has sent for you, and he wants to see the book of your life. It is kept in {book}. Go and read it.', at: 'book', tells: true, next: { blood: 'blood', coin: 'coin', word: 'word' },
      passage: { text: '“A long journey you must take upon you. Therefore bring your book of count with you, for turn again you can by no way.” “I know you not. What messenger are you?” “I am Death, that fears no man. Every man I arrest, and I spare no man.” “O Death, you come when I had you least in mind.”',
        original: 'On thee thou must take a long journey: Therefore thy book of count with thee thou bring; For turn again thou can not by no way … I know thee not: what messenger art thou? _Death._ I am _Death_, that no man dreadeth. For every man I rest and no man spareth … _Everyman._ O _Death_, thou comest when I had thee least in mind', source: PLAY } },
    blood: { goal: 'You killed a man in {owed}, and he was not armed. His widow lives there. Go to {owed}.', at: 'owed', next: 'grave', choices: [
      { say: 'Stand in her yard until she comes', does: ['She has a stick. You lose [10] Health', 'Good-Deeds learns **Our Reckoning Is Clear** and **I Will Bide with Thee**', 'Then go to your grave in {grave}'], fx: [['body', -10], teach('q4-reckoning-clear', 'in {owed}'), teach('q4-bide-with-thee', 'in {owed}')], to: 'grave' },
      { say: 'Pay for his children', does: ['You pay [18] coin', 'Good-Deeds learns **Our Reckoning Is Clear**', 'Then go to your grave in {grave}'], fx: [['coin', -18], teach('q4-reckoning-clear', 'in {owed}')], to: 'grave' },
      { say: 'Pray at his grave, unseen', does: ['You lose [1] Nerve', 'Then go to your grave in {grave}'], fx: [['nerve', -1]], to: 'grave' },
    ] },
    coin: { goal: 'You took the winter money of a house in {owed}. Two of them did not live until spring. Go to {owed}.', at: 'owed', next: 'grave', choices: [
      { say: 'Give it back twice over', does: ['You pay [30] coin', 'Good-Deeds learns **Our Reckoning Is Clear** and **I Will Bide with Thee**', 'Then go to your grave in {grave}'], fx: [['coin', -30], teach('q4-reckoning-clear', 'in {owed}'), teach('q4-bide-with-thee', 'in {owed}')], to: 'grave' },
      { say: 'Cut their wood for the winter', does: ['You lose [7] Health', 'Good-Deeds learns **I Will Bide with Thee**', 'Then go to your grave in {grave}'], fx: [['body', -7], teach('q4-bide-with-thee', 'in {owed}')], to: 'grave' },
      { say: 'Leave a purse at the door', does: ['You pay [5] coin. It changes nothing for them', 'Then go to your grave in {grave}'], fx: [['coin', -5]], to: 'grave' },
    ] },
    word: { goal: 'You swore to somebody in {owed} that you would come back. They still lay a place for you. Go to {owed}.', at: 'owed', next: 'grave', choices: [
      { say: 'Sit down, and tell them why', does: ['You lose [3] Nerve and [3] Health', 'Good-Deeds learns **Our Reckoning Is Clear** and **I Will Bide with Thee**', 'Then go to your grave in {grave}'], fx: [['nerve', -3], ['body', -3], teach('q4-reckoning-clear', 'in {owed}'), teach('q4-bide-with-thee', 'in {owed}')], to: 'grave' },
      { say: 'Mend what fell down since', does: ['You lose [6] Health', 'Good-Deeds learns **I Will Bide with Thee**', 'Then go to your grave in {grave}'], fx: [['body', -6], teach('q4-bide-with-thee', 'in {owed}')], to: 'grave' },
      { say: 'Look in at the window', does: ['You lose [1] Nerve', 'Then go to your grave in {grave}'], fx: [['nerve', -1]], to: 'grave' },
    ] },
    grave: { goal: 'Go to your grave in {grave}. It is dug already, and Death waits beside it.', at: 'grave', next: 'end',
      passage: { text: '“Yea, a thousand pounds shall you have, and defer this matter till another day.” “Everyman, it may not be, by no way. I set not by gold, silver, nor riches, nor by pope, emperor, king, duke, nor princes. For if I would receive great gifts, all the world I might get.”',
        original: 'Yea, a thousand pound shalt thou have, And defer this matter till another day. _Death._ _Everyman_, it may not be by no way; I set not by gold, silver, nor riches, Ne by pope, emperor, king, duke, ne princes. For and I would receive gifts great, All the world I might get', source: PLAY },
      choices: [DEATH, { say: 'Let the sick man at the gate go in', does: ['He has your coat on, and Death is not careful', 'Your Ordeal ends: “Somebody else went in”'], to: 'end:other' }] },
  },
  beats: [
    { id: 'cold', when: 'camp', always: true, goal: 'Good-Deeds lies on the cold ground beside your fire. She cannot stand up by herself.',
      passage: { text: '“Here I lie cold in the ground. Your sins have me sore bound, that I cannot stir.” “I pray you, that you will go with me.” “I would full gladly, but I cannot stand, verily.” “Why, is there anything on you fallen?” “Yes, sir, I may thank you of all.”',
        original: 'Here I lie cold in the ground; Thy sins hath me sore bound, That I cannot stir. … I pray you, that ye will go with me. _Good-Deeds._ I would full fain, but I cannot stand verily. _Everyman._ Why, is there anything on you fall? _Good-Deeds._ Yea, sir, I may thank you of all', source: PLAY },
      choices: [
        { say: 'Give her your blanket', does: ['You lose [4] Health', 'Good-Deeds learns **Fear Not**'], fx: [['body', -4], teach('q4-fear-not', 'on a cold night')] },
        { say: 'Ask her what she remembers', does: ['You lose [2] Nerve', 'One wrong answer to what the worst thing is is ruled out'], fx: [['nerve', -2], ['clue']], out: { blood: 'coin', coin: 'word', word: 'blood' } },
        { say: 'Turn to the other side', does: ['You heal [2] Health'], fx: [['heal', 2]] },
      ] },
    { id: 'barefoot', when: 'town', any: true, always: true, goal: 'A child in {here} walks through the frost without shoes, and carries a smaller one.', choices: [
      { say: 'Buy them shoes', does: ['You pay [9] coin', 'Good-Deeds learns **Now I Can Walk**'], fx: [['coin', -9], teach('q4-now-i-can-walk', 'in {here}')] },
      { say: 'Carry them both home', does: ['You lose [5] Health', 'Good-Deeds learns **Now I Can Walk**'], fx: [['body', -5], teach('q4-now-i-can-walk', 'in {here}')] },
      { say: 'Look at the road', does: ['Nothing changes'] },
    ] },
    { id: 'fellow', when: 'road', any: true, goal: 'An old friend walks beside you. He says that he would go with you to the end of the world.',
      passage: { text: '“Whether you have loved me or no, by Saint John, I will not with you go.” “Yet I pray you, take the labour, and do so much for me, to bring me forward, and comfort me till I come without the town.” “Nay, if you would give me a new gown, I will not a foot with you go.”',
        original: 'Whether ye have loved me or no, By Saint John, I will not with thee go. _Everyman._ Yet I pray thee, take the labour, and do so much for me To bring me forward, for saint charity, And comfort me till I come without the town. _Fellowship._ Nay, and thou would give me a new gown, I will not a foot with thee go', source: PLAY },
      choices: [
        { say: 'Tell him where you are going', does: ['He remembers something else. You lose [1] Nerve', 'One wrong answer to what the worst thing is is ruled out'], fx: [['nerve', -1], ['clue']], out: { blood: 'word', coin: 'blood', word: 'coin' } },
        { say: 'Drink with him, and say nothing', does: ['You pay [4] coin', 'You heal [6] Health'], fx: [['coin', -4], ['heal', 6]] },
      ] },
    { id: 'wounded', when: 'road', any: true, goal: 'A man lies in the ditch with an open leg. You know him. He tried to kill you once.', choices: [
      { say: 'Bind his leg', does: ['It takes the whole day. You lose [5] Health', 'Good-Deeds learns **A Good Friend at Need**'], g: { does: ['It takes long. You lose [5] Health', 'Good-Deeds learns **A Good Friend at Need**'] }, fx: [['body', -5], teach('q4-friend-at-need', 'in a ditch')] },
      { say: 'Take his purse', does: ['You gain [16] coin', '**Shame** is added to your deck'], fx: [['coin', 16], ['burden', 'shame']] },
      { say: 'Walk past him', does: ['You lose [1] Nerve'], fx: [['nerve', -1]] },
    ] },
    { id: 'fever', when: 'town', any: true, goal: 'A house in {here} has a cross on its door, and somebody inside asks for water.', choices: [
      { say: 'Go in with a bucket', does: ['You lose [6] Health', 'Good-Deeds learns **Whole and Sound**'], fx: [['body', -6], teach('q4-whole-and-sound', 'in {here}')] },
      { say: 'Pay a nurse to go in', does: ['You pay [14] coin', 'Good-Deeds learns **Whole and Sound**'], fx: [['coin', -14], teach('q4-whole-and-sound', 'in {here}')] },
      { say: 'Cross the street', does: ['Nothing changes'] },
    ] },
    { id: 'respite', when: 'near', any: true, goal: 'Death stands at the last milestone and holds his horse. He is a little early.', choices: [
      { say: 'Ask him for one more day', does: ['You heal [9] Health', 'Until the end of this Ordeal, each fight you win costs you [1] Nerve', 'The last enemy is [1] level higher'], fx: [['heal', 9], ['flag', 'proud'], ['harder', 1]] },
      { say: 'Greet him, and go on', does: ['You gain [2] Nerve'], fx: [['nerve', 2]] },
    ] },
  ],
  ends: {
    clear: { when: 'measure>=3', title: 'Your reckoning is clear', name: 'Good-Deeds Walks', rule: 'Good-Deeds goes on with you. In each fight you may let her play [1] of her cards.', life: 'Was sent for by Death, went to him in {grave}, and was sent back.',
      passage: { text: '“I thank God, now I can walk and go, and am delivered of my sickness and woe.” Now is your Good-Deeds whole and sound, going upright upon the ground. “You have made me whole and sound, therefore I will bide by you in every hour.”',
        original: 'I thank God, now I can walk and go; And am delivered of my sickness and woe. … Now is your _Good-Deeds_ whole and sound, Going upright upon the ground. … Ye have me made whole and sound, Therefore I will bide by thee in every stound.', source: PLAY },
      changes: ['**Good-Deeds** follows you. If you have no room, somebody else leaves', 'In each fight she plays [1] of the cards she has learned', 'Every Burden that can be removed leaves your deck'], fx: [['joins', 'q4-good-deeds', 1], ['mend', 'any', 'all']] },
    blotted: { when: 'measure<3', title: 'He will come again', name: 'A Blotted Book', rule: '**Till Another Day** saves your life once in a fight.', life: 'Beat Death in {grave}. There was very little in the book.',
      changes: ['You gain the trait **A Blotted Book** and its card **Till Another Day**'], fx: [['trait', 'q4-a-blotted-book']] },
    other: { when: 'named', title: 'Somebody else went in', name: 'Another Man’s Years', rule: 'Your maximum Health is [7] higher. The years belonged to somebody else.', life: 'Sent a sick man in to Death, in {grave}.',
      changes: ['You gain the trait **Another Man’s Years**: your maximum Health rises by [7]', '**Guilt** is added to your deck, and nothing removes it'], fx: [['trait', 'q4-another-mans-years']] },
  },
};
