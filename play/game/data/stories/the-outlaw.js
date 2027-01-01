// An Ordeal: "The outlaw", an opening. After the Saga of Grettir the Strong (translated by G. A. Hight, 1914, Project Gutenberg 347), chapters 35 to 47 and 82: Grettir swims for fire, the house burns, and
// the ordeal that would have cleared him fails because he strikes a boy in the church. The form is told in README.md beside this file.
const SAGA = 'The Saga of Grettir the Strong, translated by G. A. Hight, 1914, Project Gutenberg 347, ';
module.exports = {
  id: 'the-outlaw', kind: 'opening', later: 'run', hero: ['deserter', 'huntsman', 'boundswalker', 'drover', 'wolfcoat' /* WOLFSKIN B */], title: 'The outlaw', asks: 'Clear your name: a house burned in the night, and everyone in it died.', art: 'ordeal-the-outlaw|a-fire-left-burning',
  cast: {
    court: { place: 'town', days: [5, 7] },
    ground: { place: 'crossing', days: [2, 4], from: 'court' },
    hiding: { place: 'town', days: [2, 4], from: 'court' },
  },
  truth: { ask: 'How did the house catch fire?', of: { brands: 'The men in the house struck at you with burning wood.', straw: 'Sparks from the fire you carried fell into the straw.', arson: 'Somebody set it on fire after you had left.' } },
  measure: { form: 'scales', name: 'What is said of you', sides: ['For you', 'Against you'] },
  facts: ['Your name is cleared if “For you” is higher than “Against you” at the end.'],
  rules: [
    { on: 'renown', fx: [['weigh', 'a', 'you gained Renown']], say: 'When you gain Renown, “For you” rises by [1].', g: { on: 'let', once: true, fx: [['weigh', 'a', 'you let somebody live']], say: 'The first enemy you let go in each stretch speaks for you: “For you” rises by [1].' } },
    { on: 'yield', fx: [['weigh', 'b', 'you yielded in a fight']], say: 'When you yield in a fight, “Against you” rises by [1].' },
    { say: 'If you learn how the fire began before you reach {court}, you draw [2] more cards at the start of the last fight.' },
  ],
  first: 'court',
  steps: {
    court: { goal: 'Go to the court in {court} and answer for the fire.', at: 'court', tells: true, next: { brands: 'iron', straw: 'price', arson: 'arson' },
      passage: { text: 'Snow and frost had worn your company out, and nobody had fire. You swam across the channel to a house where a light burned, and you came back with fire. Your company was loud in praise of you. In the morning all of you went over to the house. You found no house there, nothing but a heap of ashes and a good many bones of men.',
        original: 'They were so exhausted with the snow and frost … Then he jumped overboard, swam across the channel and reached the land on the other side. There he saw a house standing … He got away with his fire and returned to his companions, who were loud in praise of his skill and daring … They found no house there, nothing but a heap of ashes and a good many bones of men amongst them.', source: SAGA + 'chapter 38' } },
    // the men in the house were the cause: the court believes you, and wants to see it proven
    iron: { goal: 'The court will believe you if you carry hot iron through the church.', at: 'court',
      passage: { text: 'The king said: “You are worthy enough, but I do not know what luck you will have in defending yourself. It is quite possible that you did not mean to burn the men in the house. I decree that you shall bear iron.” As you went up the church, a boy started up, pointed at you with his finger, and cried: “Here is one who has burned innocent men in their house!”',
        original: 'The king said: "You are worthy enough; but I know not what fortune you will have in defending yourself. It is quite possible that you did not intend to burn the men in the house." … King Olaf said: "I decree that you shall bear iron, if your fate so wills it." … As he passed down the aisle there started up a very ill-favoured, overgrown boy and cried to him … "Here is now a malefactor convicted of guilt, one who has burnt innocent men in their houses …" Then he went at Grettir, pointing at him with his finger.', source: SAGA + 'chapter 39' },
      choices: [
        { say: 'Carry the iron', does: ['You lose [9] Health', '“For you” rises by [1]', 'Then go to {ground}, where the father of the dead waits to fight you'], fx: [['body', -9], ['weigh', 'a', 'you carried the iron']], to: 'father' },
        { say: 'Strike the boy', does: ['You gain [3] Nerve', 'Your Ordeal ends: “Outlawed”'], fx: [['nerve', 3], ['weigh', 'b', 'you struck a boy in the church']], to: 'end:outlawed' },
        { say: 'Pay for the dead', does: ['You pay [35] coin', 'Your Ordeal ends: “Paid for”'], fx: [['coin', -35]], to: 'end:paid' },
      ] },
    // it was your own fault: the court names a price
    price: { goal: 'The court knows that your sparks burned the house, and names a price for the dead.', at: 'court', choices: [
      { say: 'Pay it', does: ['You pay [35] coin', 'Your Ordeal ends: “Paid for”'], fx: [['coin', -35]], to: 'end:paid' },
      { say: 'Ask for trial by combat', does: ['You fight **The Lord’s Champion**'], fight: { foe: 'trialchampion', last: true, win: [['weigh', 'a', 'you won the trial by combat']] }, to: 'end' },
      { say: 'Refuse', does: ['You fight **The Bailiff’s Men**', 'Your Ordeal ends: “Outlawed”'], fight: { foe: 'bailiffs', last: true }, to: 'end:outlawed' },
    ] },
    // somebody else did it
    arson: { goal: 'A man called Skarf set the house on fire after you had left. Find him in {hiding}.', at: 'hiding', choices: [
      { say: 'Fight him', does: ['You fight **Skarf Ash-Hand**', 'If you win, “For you” rises by [2]'], fight: { foe: 'charcoal-burner', name: 'Skarf Ash-Hand', lvl: 1, last: true, win: [['weigh', 'a', 'Skarf was found'], ['weigh', 'a', 'Skarf confessed']] }, to: 'end' },
      { say: 'Take his money and say nothing', does: ['You gain [30] coin', 'Your Ordeal ends: “Outlawed”'], fx: [['coin', 30], ['weigh', 'b', 'you let Skarf go']], to: 'end:outlawed' },
    ] },
    father: { goal: 'Go to {ground} and win the fight against Hreidar, whose sons died in the fire.', at: 'ground', choices: [
      { say: 'Fight', does: ['You fight **Hreidar and His Men**'], fight: { foe: 'jarl', name: 'Hreidar and His Men', last: true, win: [['weigh', 'a', 'you won against Hreidar']] }, to: 'end' },
    ] },
  },
  beats: [
    { id: 'company', when: 'night', always: true, goal: 'The company you brought the fire to now calls you a murderer.',
      passage: { text: 'What you had expected came to pass, and you were ill rewarded for fetching the fire. It was thankless work to help such miserable people. Wherever your company went, they told everyone that you had burned the men in the house.',
        original: 'Grettir said that what he expected had come to pass, and that he was ill rewarded for getting the fire for them. He said it was thankless work to help such miserable beings as they were. He suffered much annoyance in consequence, for wherever the traders went they told that Grettir had burned the men in the house.', source: SAGA + 'chapter 38' },
      choices: [
        { say: 'Let them talk', does: ['You gain [2] Nerve', '“Against you” rises by [1]'], fx: [['nerve', 2], ['weigh', 'b', 'your company calls you a murderer']] },
        { say: 'Pay them to be quiet', does: ['You pay [8] coin'], fx: [['coin', -8]] },
        { say: 'Ask what they found there', does: ['You lose [2] Nerve', 'One wrong answer about the fire is ruled out'], fx: [['nerve', -2], ['clue']], out: { brands: 'straw', straw: 'arson', arson: 'brands' } },
      ] },
    { id: 'avengers', when: 'half', always: true, must: true, goal: 'Hreidar, whose sons died in the fire, has sent men to kill you.', choices: [
      { say: 'Fight them', does: ['You fight **The Men-at-Arms**', 'If you yield, “Against you” rises by [1]'], fight: { foe: 'men-at-arms' } },
      { say: 'Pay for the burial', does: ['You pay [14] coin', '“For you” rises by [1]'], fx: [['coin', -14], ['weigh', 'a', 'you paid for the burial']] },
      { say: 'Say that you were not there', does: ['“Against you” rises by [1]'], fx: [['weigh', 'b', 'you lied to Hreidar’s men']] },
    ] },
    { id: 'bones', when: 'road', goal: 'An old man is still digging bones out of the ashes of the house.', choices: [
      { say: 'Help him bury them', does: ['You lose [4] Health', 'One wrong answer about the fire is ruled out'], fx: [['body', -4], ['clue']], out: { brands: 'arson', straw: 'brands', arson: 'straw' } },
      { say: 'Go on', does: ['Nothing changes'] },
    ] },
    { id: 'ferryman', when: 'town', goal: 'A ferryman saw the shore on the night of the fire.', choices: [
      { say: 'Pay him to tell you', does: ['You pay [4] coin', 'One wrong answer about the fire is ruled out'], fx: [['coin', -4], ['clue']], out: { brands: 'straw', straw: 'arson', arson: 'brands' } },
      { say: 'Pay him to tell the court', does: ['You pay [10] coin', '“For you” rises by [1]'], fx: [['coin', -10], ['weigh', 'a', 'a ferryman speaks for you']] },
      { say: 'Leave him alone', does: ['Nothing changes'] },
    ] },
    { id: 'eyes', when: 'camp', any: true, art: 'something-follows-the-blood', goal: 'Since that night you cannot bear to be alone in the dark.',
      passage: { text: 'One of the dead spoke to you before he lay still. “So far your deeds have brought you fame. From now on exile and battle shall fall to you. You will be outlawed, and your lot will be to live alone. And this I lay upon you: that these eyes of mine shall always be before your eyes. You will find it hard to be alone, and that will be your death.”',
        original: '"Hitherto you have earned fame through your deeds, but henceforward there shall fall upon you exile and battle … You will be outlawed and your lot shall be to dwell ever alone. And this I lay upon you, that these eyes of mine shall be ever before your vision. You will find it hard to live alone, and at last it shall drag you to death."', source: SAGA + 'chapter 35' },
      choices: [
        { say: 'Keep a great fire burning', does: ['You heal [6] Health', '“Against you” rises by [1], because people see the fire'], fx: [['heal', 6], ['weigh', 'b', 'another great fire was seen']] },
        { say: 'Sit in the dark until morning', does: ['You lose [2] Nerve', 'You upgrade [1] card of your choice'], fx: [['nerve', -2], ['upgrade', { n: 1 }]] },
      ] },
    { id: 'name', when: 'town', any: true, goal: 'An innkeeper offers you a bed and asks for your name.', choices: [
      { say: 'Give your own name', does: ['You sleep outside and lose [3] Health', '“For you” rises by [1]'], fx: [['body', -3], ['weigh', 'a', 'you did not hide your name']] },
      { say: 'Give another name', does: ['You heal [8] Health', '“Against you” rises by [1]'], fx: [['heal', 8], ['weigh', 'b', 'you gave a false name']] },
    ] },
  ],
  ends: {
    cleared: { when: 'measure>=1', title: 'Your name is cleared', name: 'Carried the Iron', rule: '**Hot Iron** costs you Health and gives you much Guard.', life: 'Was accused of burning a house, and was cleared.',
      changes: ['You gain the trait **Carried the Iron** and its card **Hot Iron**', '**Hot Iron**: you lose [2] Health and gain [12] Guard, for no Effort'], fx: [['trait', 'carried-the-iron']] },
    outlawed: { when: 'measure<1', title: 'Outlawed', name: 'Outlaw', rule: '**Bare Is Your Back** deals more damage while nobody follows you. Each night in camp heals [1] more Health.', life: 'Was outlawed for burning a house with everyone in it.',
      passage: { text: 'All the news came upon you at once: first that your father was dead, then that your brother was slain, and third that you were declared an outlaw throughout the land. It is told that you changed your manner not at all, and were just as merry as before.',
        original: 'All the news came at once upon Grettir, first that his father was dead, then that his brother was slain, and third that he was declared outlaw throughout the land … It is told that Grettir changed his manner no whit for these tidings, but was just as merry as before.', source: SAGA + 'chapter 47' },
      changes: ['You gain the trait **Outlaw**: each night in camp heals [1] more Health', 'Its card **Bare Is Your Back** deals [9] damage, or [17] while nobody follows you', 'Somebody is after you for the fire'], fx: [['trait', 'outlaw'], ['hunted', 'foul', { did: 'burned a house with everyone in it' }]] },
    paid: { when: 'named', title: 'Paid for', name: 'Paid for the Dead', rule: 'Maximum Health [+4].', life: 'Paid for the men who died in the fire.',
      changes: ['Your maximum Health rises by [4]', 'Hreidar takes the coin and does not speak to you'], fx: [['max', 4]] },
  },
};
