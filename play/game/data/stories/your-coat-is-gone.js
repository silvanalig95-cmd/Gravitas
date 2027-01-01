// An Ordeal: "Your clothes are gone", an opening. After "The Lay of the Were-Wolf" (Bisclavaret) in French Mediaeval Romances from the Lays of Marie de France, translated by Eugene Mason, 1911, Project Gutenberg 11417.
// The form is told in README.md beside this file.
const LAY = 'French Mediaeval Romances from the Lays of Marie de France, translated by Eugene Mason, 1911, Project Gutenberg 11417, “The Lay of the Were-Wolf”';
const WOLF = { does: ['Your Ordeal ends: “You stayed a wolf”'], to: 'end:wolf' };
module.exports = {
  id: 'your-coat-is-gone', kind: 'opening', later: 'inner', hero: ['huntsman', 'boundswalker', 'wolfcoat' /* WOLFSKIN B */], title: 'Your clothes are gone', asks: 'You turn into a wolf. Without your clothes you can never turn back. Find them.', art: 'ordeal-your-coat-is-gone|something-follows-the-blood',
  cast: {
    chapel: { place: 'shrine', days: [2, 4] },
    court: { place: 'city', days: [3, 6], from: 'chapel' },
  },
  truth: { ask: 'Who took your clothes?', of: { spouse: 'The one you married. Nobody else knew the place.', knight: 'The knight who wanted to marry into your house.', king: 'The king. He wanted to keep his wolf.' } },
  measure: { form: 'store', name: 'Words you still know', unit: 'word', from: 8, most: 9, zero: 'wolf' },
  facts: ['You know [{measure}] words. As long as you know any, you can hide under a hood and speak.', 'If you know [4] words or more when you find your clothes, they still fit you.'],
  rules: [
    { on: 'win', fx: [['measure', -1, 'you won a fight with your teeth']], say: 'After each fight you win, you forget [1] word.', g: { on: 'slain', fx: [['measure', -1, 'you killed somebody with your teeth']], say: 'For each enemy you kill, you forget [1] word. For one you let go, you do not.' } },
    { on: 'town', fx: [['measure', 1, 'people talked near you']], say: 'Each time you come to a town, you remember [1] word.', g: { say: 'At each market, keeper, and job you remember [1] word.' } },
    { terms: { edge: 2 }, say: 'You fight with your teeth. Your attacks deal [2] more damage, except in the last fight.' },
    { say: 'If you learn who took your clothes before you reach {court}, you draw [2] more cards at the start of the last fight.' },
  ],
  first: 'chapel',
  steps: {
    chapel: { goal: 'You hid your clothes under a hollow stone near {chapel}. Go there and look.', at: 'chapel',
      passage: { text: '“If I should lose my clothes, or even be seen as I leave them, then I must go as a wolf for all my life, until the hour my clothes were given back to me.” “Tell me what is good to be known.” “A little off the path there is a hidden way, and at the end of it an old chapel. Near by is a great hollow stone, covered by a bush. There I hide them, until I want to come home.”',
        original: '“If I should lose my raiment, or even be marked as I quit my vesture, then a Were-Wolf I must go for all the days of my life. Never again should I become man, save in that hour my clothing were given back to me.” … “Open now your heart, and tell what is good to be known.” … “within this wood, a little from the path, there is a hidden way, and at the end thereof an ancient chapel … Near by is a great hollow stone, concealed by a bush, and there is the secret place where I hide my raiment, till I would return to my own home.”', source: LAY },
      choices: [
        { say: 'Smell the empty stone', does: ['You lose [2] Nerve', 'One wrong answer to who took your clothes is ruled out', 'Then go to {court}, where the king has called his barons together'], fx: [['nerve', -2], ['clue']], out: { spouse: 'king', knight: 'king', king: 'knight' }, to: 'court' },
        { say: 'Howl until it is dark', does: ['You gain [3] Nerve', 'You forget [1] word', 'Then go to {court}, where the king has called his barons together'], fx: [['nerve', 3], ['measure', -1, 'you howled until it was dark']], to: 'court' },
      ] },
    court: { goal: 'The king has called his barons to {court}. Whoever has your clothes will be there.', at: 'court', tells: true, next: { spouse: 'spouse', knight: 'knight', king: 'king' },
      passage: { text: 'All day you played with the lords, and at night you lay in the chamber of the king. Nobody had reason to do you wrong, for you were always beside your master, and did evil to none. Everybody saw that the king loved you as his friend.',
        original: 'So all the day the Wolf sported with the lords, and at night he lay within the chamber of the King. … None had reason to do him wrong, for ever was he about his master, and for his part did evil to none. Every day were these two companions together, and all perceived that the King loved him as his friend.', source: LAY } },
    knight: { goal: 'The knight who lives in your house now comes into the hall in {court}. He has your clothes.', at: 'court',
      passage: { text: 'He came richly dressed and with much company, and did not know whom he would find so near. You knew him the moment he stood in the hall. Everybody wondered at your hatred, for until that hour you had harmed nobody. They all agreed that it was not done without reason, and that the wolf had suffered some bitter wrong at the knight’s hand.',
        original: 'He came to the castle, richly gowned, with a fair company, but little he deemed whom he would find so near. Bisclavaret marked his foe the moment he stood within the hall. … All men marvelled at his malice, for sweet and serviceable was the beast, and to that hour had shown hatred of none. With one consent the household deemed that this deed was done with full reason, and that the Wolf had suffered at the knight’s hand some bitter wrong.', source: LAY },
      choices: [
        { say: 'Go for his throat', does: ['You fight **The Knight in Your House**'], fight: { foe: 'hedgeknight', name: 'The Knight in Your House', last: true, lvl: -1 }, to: 'end' },
        { say: 'Wait until somebody asks him', does: ['You forget [4] words while the king asks him about it', 'Then he gives your clothes back'], fx: [['measure', -4, 'you waited, and did not speak']], to: 'end' },
        Object.assign({ say: 'Go back into the wood' }, WOLF),
      ] },
    spouse: { goal: 'The one you married comes to the king in {court} with a rich present, and with a new husband.', at: 'court',
      passage: { text: 'Neither man nor leash could hold you. They would have cut you to pieces with their swords. But a wise counsellor said to the king: “This beast is always with you, and there is not one of us who has not known him for long. He has never done wrong to anybody, except to these two. Put them in a safe place and question them, and they may tell you why this beast hates them so.”',
        original: 'neither man nor leash might restrain the fury of the Wolf. … They beat off the wolf from his prey, and for a little would have cut him in pieces with their swords. But a certain wise counsellor said to the King, “Sire, hearken now to me. This beast is always with you, and there is not one of us all who has not known him for long. … nor has molested any man, neither done wrong or felony to any, save only to this dame … Now, therefore, put the dame in a sure place, and question her straitly, so that she may tell … for what reason this Beast holds her in such mortal hate.”', source: LAY },
      choices: [
        { say: 'Break the leash', does: ['You fight **The New Husband**, who stands in your way'], fight: { foe: 'hedgeknight', name: 'The New Husband', last: true, lvl: -1 }, to: 'end' },
        { say: 'Let the counsellor speak', does: ['You forget [4] words while they are asked about it', 'Then they send for your clothes'], fx: [['measure', -4, 'you waited, and did not speak']], to: 'end' },
        Object.assign({ say: 'Go back into the wood' }, WOLF),
      ] },
    king: { goal: 'The king in {court} has had your clothes all along. He is fond of his wolf.', at: 'court',
      passage: { text: 'The king was very glad, for you were fair and strong, and nobody had ever seen a mightier beast. He held you so dear that he told everybody who wished for his love to cross you in nothing. Nobody was to strike you with a rod. You were to be richly fed and kept warm.',
        original: 'he rejoiced greatly, for the beast was fair and strong, no mightier had any man seen. Much pride had the King in his marvellous beast. He held him so dear, that he bade all those who wished for his love, to cross the Wolf in naught, neither to strike him with a rod, but ever to see that he was richly fed and kennelled warm.', source: LAY },
      choices: [
        { say: 'Take them from his chamber', does: ['You fight **The King’s Guard**'], fight: { foe: 'men-at-arms', name: 'The King’s Guard', last: true, lvl: 2 }, to: 'end' },
        { say: 'Lie at his feet until he gives in', does: ['You lose [5] Nerve', 'You forget [3] words', 'Then he gives your clothes back'], fx: [['nerve', -5], ['measure', -3, 'you lay at his feet']], to: 'end' },
        Object.assign({ say: 'Stay with him' }, WOLF),
      ] },
  },
  beats: [
    { id: 'secret', when: 'start', always: true, goal: 'Three days of every week you are a wolf, and nobody at home knew it. One evening you told.',
      passage: { text: '“Tell me where you go, and on what business. How may the knowledge of one who loves you so closely bring you to harm?” “Nothing but evil can come if I tell you this secret. If you knew, you would take your love from me, and I should be lost indeed.” When you came home from the wood the next time, you did not come home at all.',
        original: '“Tell me now, where you go, and on what business! How may the knowledge of one who loves so closely, bring you to harm?” “Wife,” made answer the lord, “nothing but evil can come if I tell you this secret. … If you but knew, you would withdraw yourself from my love, and I should be lost indeed.” … Often enough had he ravished his prey in desolate places, but from this journey he never returned.', source: LAY },
      choices: [
        { say: 'Say your own name aloud', does: ['You remember [1] word'], fx: [['measure', 1, 'your own name']] },
        { say: 'Remember who else was in the house', does: ['You lose [2] Nerve', 'One wrong answer to who took your clothes is ruled out'], fx: [['nerve', -2], ['clue']], out: { spouse: 'knight', knight: 'king', king: 'spouse' } },
      ] },
    { id: 'hounds', when: 'half', always: true, must: true, goal: 'The king’s hounds have your scent, and have been behind you since morning.',
      passage: { text: 'They followed you from morning to evening, until you were torn and bleeding. When you saw the king you ran to him for pity, took the stirrup between your paws, and laid your head on his foot. “Lords, see this marvellous thing. Here is a beast who has the sense of a man. Beat off the hounds, and let nobody do him harm.”',
        original: 'They followed him from morn to eve, till he was torn and bleeding, and was all adread lest they should pull him down. … when Bisclavaret looked upon his master, he ran to him for pity and for grace. He took the stirrup within his paws, and fawned upon the prince’s foot. … “Lords,” cried he, “hasten hither, and see this marvellous thing. Here is a beast who has the sense of man. … Beat off the hounds, and let no man do him harm.”', source: LAY },
      choices: [
        { say: 'Turn round and bite', does: ['You fight **The King’s Hounds**'], fight: { foe: 'mdogs', name: 'The King’s Hounds' } },
        { say: 'Take the king’s stirrup', does: ['You lose [4] Nerve', 'The king calls off his hounds'], fx: [['nerve', -4]] },
        { say: 'Run until evening', does: ['You lose [7] Health'], fx: [['body', -7]] },
      ] },
    { id: 'blood', when: 'camp', any: true, goal: 'You wake up far from where you lay down, and there is blood on your teeth.', choices: [
      { say: 'Follow your own tracks back', does: ['You find a purse with [14] coin, and nobody who asks for it', 'You forget [1] word'], fx: [['coin', 14], ['measure', -1, 'you saw what you did at night']] },
      { say: 'Wash it off in the stream', does: ['You lose [1] Nerve', 'You heal [3] Health'], fx: [['nerve', -1], ['heal', 3]] },
    ] },
    { id: 'pedlar', when: 'road', goal: 'A pedlar sells old clothes from a cart. One of the coats smells of your house.', choices: [
      { say: 'Buy it and smell it properly', does: ['You pay [9] coin', 'One wrong answer to who took your clothes is ruled out'], fx: [['coin', -9], ['clue']], out: { spouse: 'king', knight: 'spouse', king: 'knight' } },
      { say: 'Show him your teeth', does: ['You gain [2] Nerve', 'You forget [1] word'], fx: [['nerve', 2], ['measure', -1, 'you growled at a pedlar']] },
      { say: 'Let him drive on', does: ['Nothing changes'] },
    ] },
    { id: 'child', when: 'town', any: true, goal: 'A child in the street is not afraid of you. It wants you to say what everything is called.', choices: [
      { say: 'Say it, one thing after another', does: ['You remember [2] words', 'You lose [2] Health, because the dogs find you'], fx: [['measure', 2, 'a child asked you what things are called'], ['body', -2]] },
      { say: 'Ask who came through here', does: ['You pay [3] coin for a honey cake', 'One wrong answer to who took your clothes is ruled out'], fx: [['coin', -3], ['clue']], out: { spouse: 'knight', knight: 'spouse', king: 'spouse' } },
      { say: 'Pull the hood down and go on', does: ['Nothing changes'] },
    ] },
  ],
  ends: {
    dressed: { when: 'measure>=4', title: 'Your clothes still fit', name: 'Two Skins', rule: '**The Other Skin** is in your deck. It protects better in a round in which you attack.', life: 'Was a wolf for more than a year, and came back.',
      passage: { text: '“In shame must he lay aside the beast. Carry the clothes into your chamber, close the door upon him, and leave him alone for a while.” The king waited a little, and came back into the room with two lords. They went in softly together, and found you asleep in the king’s bed, like a little child.',
        original: '“In shame and much tribulation must he lay aside the beast, and again become man. Carry your wolf within your most secret chamber, and put his vestment therein. Then close the door upon him, and leave him alone for a space.” … He delayed for a brief while, and taking two lords of his fellowship with him, came again to the room. Entering therein, all three, softly together, they found the knight sleeping in the King’s bed, like a little child.', source: LAY },
      changes: ['You gain the trait **Two Skins** and its card **The Other Skin**', '**The Other Skin**: gain [7] Guard, or [13] if you have played an attack this round'], fx: [['trait', 'two-skins']] },
    tight: { when: 'measure<4', title: 'Your clothes do not fit', name: 'It Pulls at the Shoulders', rule: '**Teeth** is in your deck. It deals more damage the more Health you are missing.', life: 'Was a wolf for more than a year, and did not come back entirely.',
      changes: ['You are human again, except for the teeth', 'You gain the trait **It Pulls at the Shoulders** and its card **Teeth**', '**Teeth**: deal [7] damage, and [1] more for each 2 Health you are missing, up to [14] more'], fx: [['trait', 'pulls-at-the-shoulders']] },
    wolf: { when: 'named', title: 'You stayed a wolf', name: 'Ran Wild in the Wood', rule: 'You heal [3] more Health each night in camp. Every price at a service is [15]% higher.', life: 'Went into the wood, and is still seen there.',
      passage: { text: 'Your kin and your friends came together to ask for news of you, when it was known that you were gone. Many people searched the wood on many a day, but nobody could find you, nor learn where you had gone.',
        original: 'His kinsfolk and acquaintance came together to ask of his tidings, when this absence was noised abroad. Many a man, on many a day, searched the woodland, but none might find him, nor learn where Bisclavaret was gone.', source: LAY },
      changes: ['You gain the trait **Ran Wild in the Wood**: each night in camp heals [3] more Health', 'You pay no toll at a crossing, because nobody stops you', 'Every price at a service is [15]% higher, because of your teeth'], fx: [['trait', 'ran-wild']], g: { changes: ['You gain the trait **Ran Wild in the Wood**: each night in camp heals [3] more Health', 'Every price at a service is [15]% higher, because of your teeth'] } },
  },
};
