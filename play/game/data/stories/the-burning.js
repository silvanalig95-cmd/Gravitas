// An Ordeal: "The burning", an opening. After the Story of Burnt Njal (translated by George Webbe Dasent, 1861, Project Gutenberg 597), chapters 128, 129, 154, and 158: the house is burned, one man gets out,
// hears the tale told at a feast, and at last walks unarmed into the house of the man who did it. The form is told in README.md beside this file.
const SAGA = 'The Story of Burnt Njal, translated by George Webbe Dasent, 1861, Project Gutenberg 597, ';
const onward = 'Then go to {hall}, {hall.days} away, where their leader lives';
module.exports = {
  id: 'the-burning', kind: 'opening', later: 'return', hero: ['sworn', 'sergeant', 'penitent', 'stillmaid' /* EXPANSION 5b */], title: 'The burning', asks: 'Find the men who burned your house with everyone in it.', art: 'ordeal-the-burning|the-bone-fire',
  cast: {
    court: { place: 'town', days: [5, 7] },
    hall: { place: 'town', days: [3, 5], from: 'court' },
  },
  truth: { ask: 'Who told them that you were all at home that night?', of: { servant: 'A servant told them, for money.', neighbour: 'A neighbour told them, because he was afraid.', brother: 'Your brother told them.' } },
  measure: { form: 'store', name: 'Burners still alive', unit: 'man', from: 6, zero: 'avenged' },
  facts: ['[{measure}] of the men who burned your house are alive.', 'If fewer than [3] are alive at the end, your house is avenged.'],
  rules: [
    { on: 'camp', fx: [['nerve', -1]], say: 'Each time you camp, you dream of the fire and lose [1] Nerve.' },
    { if: 'measure>=4', terms: { extraBody: 5 }, say: 'While [4] or more of them live, they pay others to kill you, and every enemy has [5] more Health.' },
    { g: { on: 'strong', if: 'measure>=1', fx: [['measure', -1, 'he rode with them that night']], say: 'Each stronger enemy you kill on the road was one of the burners. Lords do not count.' } },
    { say: 'If you learn who told them before you reach {court}, you draw [2] more cards at the start of the last fight.' },
  ],
  first: 'court',
  steps: {
    court: { goal: 'Go to the assembly in {court} and accuse the men who burned your house.', at: 'court', tells: true, next: { servant: 'servant', neighbour: 'neighbour', brother: 'brother' },
      passage: { text: 'Their leader said to the old woman: “Come out, for I will not burn you in the house.” “I was given to him young,” she said, “and I have promised him this, that we would both share the same fate.” Then she told the boy that she would have him taken out. “You promised me, grandmother,” said the boy, “that we should never part as long as I wished to be with you.”',
        original: 'Then Flosi said to Bergthora, "Come thou out, housewife, for I will for no sake burn thee indoors." "I was given away to Njal young," said Bergthora, "and I have promised him this, that we would both share the same fate." … Then she said to the boy Thord, Kari\'s son, "Thee will I take out, and thou shalt not burn in here." "Thou hast promised me this, grandmother," says the boy, "that we should never part so long as I wished to be with thee."', source: SAGA + 'chapter 128' } },
    servant: { goal: 'The servant who told them stands in the crowd at the assembly.', at: 'court', choices: [
      { say: 'Kill him', does: ['You gain [2] Nerve', '**Guilt** is added to your deck', onward], fx: [['nerve', 2], ['burden', 'guilt']], to: 'hall' },
      { say: 'Take the money he was given', does: ['You gain [20] coin', onward], fx: [['coin', 20]], to: 'hall' },
      { say: 'Have him lead you to one of them', does: ['You fight **The Knife-Man**', 'If you win, there is [1] man fewer', onward], fight: { foe: 'knifeman', win: [['measure', -1, 'the servant led you to him']] }, to: 'hall' },
    ] },
    neighbour: { goal: 'The neighbour who told them asks you to forgive him before the whole assembly.', at: 'court', choices: [
      { say: 'Forgive him', does: ['You heal [10] Health', onward], fx: [['heal', 10]], to: 'hall' },
      { say: 'Make him swear against them', does: ['There are [2] men fewer, because the court takes them', 'You pay [12] coin to the court', onward], fx: [['coin', -12], ['measure', -2, 'taken by the court']], to: 'hall' },
      { say: 'Kill him', does: ['You gain [3] Nerve', '**Guilt** is added to your deck', onward], fx: [['nerve', 3], ['burden', 'guilt']], to: 'hall' },
    ] },
    brother: { goal: 'Your brother told them. He says that they had promised to spare the children.', at: 'court', choices: [
      { say: 'Let him come with you', does: ['He kills [1] of them in the night', '**Doubt** is added to your deck', onward], fx: [['measure', -1, 'killed by your brother'], ['burden', 'doubt']], to: 'hall' },
      { say: 'Fight him', does: ['You fight **The Kinsman**', 'If you win, you gain [2] Nerve', onward], fight: { foe: 'kinsman', win: [['nerve', 2]] }, to: 'hall' },
      { say: 'Send him away', does: ['You lose [2] Nerve', onward], fx: [['nerve', -2]], to: 'hall' },
    ] },
    hall: { goal: 'Hallvard, who led the men that night, lives in {hall}.', at: 'hall', choices: [
      { say: 'Kill him in his house', does: ['You fight **Hallvard and His Men**', 'If you win, there are [2] men fewer'], fight: { foe: 'jarl', name: 'Hallvard and His Men', last: true, win: [['measure', -2, 'Hallvard and his son']] }, to: 'end' },
      { say: 'Go in unarmed, in the snow', does: ['You lose [8] Health', 'Your Ordeal ends: “Reconciled”'], fx: [['body', -8]], to: 'end:peace' },
    ] },
  },
  beats: [
    { id: 'hollow', when: 'night', always: true, goal: 'You lie awake and think of how you got out.',
      passage: { text: 'You ran up along the beam and threw yourself down from the roof. Your clothes and your hair were on fire, and you crept away with the smoke. One of them said: “Was that a man who jumped from the roof?” “Far from it,” said another, “somebody threw a firebrand at us.” You ran until you came to a stream, and threw yourself in.',
        original: 'Then Kari … runs up along the cross-beam … by that time all Kari\'s upper clothing and his hair were a-blaze, then he threw himself down from the roof, and so crept along with the smoke. Then one man said who was nearest, "Was that a man that leapt out at the roof?" "Far from it," says another; "more likely it was Skarphedinn who hurled a firebrand at us." … Kari ran till he came to a stream, and then he threw himself down into it.', source: SAGA + 'chapter 128' },
      choices: [
        { say: 'Remember their voices', does: ['You lose [2] Nerve', 'One wrong answer to who told them is ruled out'], fx: [['nerve', -2], ['clue']], out: { servant: 'brother', neighbour: 'servant', brother: 'neighbour' } },
        { say: 'Remember the ones inside', does: ['You lose [4] Health', 'You upgrade [1] card of your choice'], fx: [['body', -4], ['upgrade', { n: 1 }]] },
        { say: 'Try to sleep', does: ['You heal [4] Health'], fx: [['heal', 4]] },
      ] },
    { id: 'riders', when: 'half', always: true, must: true, goal: 'Two of the men who set the fire are riding toward you.', choices: [
      { say: 'Stand in the road', does: ['You fight **Two of the Burners**', 'If you win, there are [2] men fewer'], fight: { foe: 'cutpurses', name: 'Two of the Burners', lvl: 1, win: [['measure', -2, 'the two riders']] } },
      { say: 'Hide until they have passed', does: ['You lose [2] Nerve', 'They do not see you'], fx: [['nerve', -2]] },
      { say: 'Let them pass and follow one', does: ['You fight **The Footpad**', 'If you win, there is [1] man fewer'], fight: { foe: 'footpad', win: [['measure', -1, 'one of the two riders']] } },
    ] },
    { id: 'tale', when: 'town', any: true, goal: 'A man at the inn is telling how your house burned, and he laughs as he tells it.',
      passage: { text: 'Somebody asked him: “How did they bear the burning?” “Well at first, for a long time,” he said, “but the end of it was that they wept.” So he went on, and gave an unfair turn to the story, and every now and then he laughed out loud. You could not stand it.',
        original: 'Now King Sigtrygg asked, "How did Skarphedinn bear the burning?" "Well at first for a long time," said Gunnar, "but still the end of it was that he wept." And so he went on giving an unfair leaning in his story, but every now and then he laughed out loud. Kari could not stand this.', source: SAGA + 'chapter 154' },
      choices: [
        { say: 'Kill him where he sits', does: ['You fight **The Pit’s Favourite**', 'If you win, there is [1] man fewer'], fight: { foe: 'pitfighter', win: [['measure', -1, 'the man who laughed']] } },
        { say: 'Listen to the end', does: ['You lose [2] Nerve', 'You gain [12] coin for the names he lets slip'], fx: [['nerve', -2], ['coin', 12]] },
      ] },
    { id: 'lawyer', when: 'town', goal: 'A lawyer knows who sold land after the fire.', choices: [
      { say: 'Pay him', does: ['You pay [5] coin', 'One wrong answer to who told them is ruled out'], fx: [['coin', -5], ['clue']], out: { servant: 'neighbour', neighbour: 'brother', brother: 'servant' } },
      { say: 'Do not pay', does: ['Nothing changes'] },
    ] },
    { id: 'tooth', when: 'road', goal: 'You pass the hollow where you hid, and the house is still black.',
      passage: { text: 'One of them had climbed the wall and looked in at your brother. “Are you weeping now?” he asked. “Not so,” said your brother, “but it is true that the smoke makes the eyes smart. And is it as it seems to me, that you are laughing?”',
        original: 'Gunnar Lambi\'s son leapt up on the wall and sees Skarphedinn, he spoke thus, "Weepest thou now, Skarphedinn?" "Not so," says Skarphedinn; "but true it is that the smoke makes one\'s eyes smart, but is it as it seems to me, dost thou laugh?"', source: SAGA + 'chapter 129' },
      choices: [
        { say: 'Search the ashes', does: ['You lose [3] Health', 'One wrong answer to who told them is ruled out'], fx: [['body', -3], ['clue']], out: { servant: 'brother', neighbour: 'servant', brother: 'neighbour' } },
        { say: 'Bury what is left', does: ['You gain [2] Nerve'], fx: [['nerve', 2]] },
      ] },
    { id: 'silver', when: 'camp', any: true, if: 'measure>=2', goal: 'One of them comes to your camp alone and offers silver for his part in it.', choices: [
      { say: 'Take the silver', does: ['You gain [18] coin', 'There is [1] man fewer', '**Shame** is added to your deck'], fx: [['coin', 18], ['measure', -1, 'he paid you'], ['burden', 'shame']] },
      { say: 'Kill him', does: ['You fight **The Starved Deserter**', 'If you win, there is [1] man fewer'], fight: { foe: 'deserter', win: [['measure', -1, 'he came to your camp']] } },
      { say: 'Send him away', does: ['You gain [1] Nerve'], fx: [['nerve', 1]] },
    ] },
  ],
  ends: {
    avenged: { when: 'measure<3', title: 'Avenged', name: 'Last of the House', rule: '**From the Roof** deals more damage after a round in which you lost Health.', life: 'Avenged a burned house.',
      changes: ['You gain the trait **Last of the House** and its card **From the Roof**', '**From the Roof** deals [11] damage, or [19] if you lost Health in the last round'], fx: [['trait', 'last-of-the-house']] },
    unfinished: { when: 'measure>=3', title: 'Some of them are alive', name: 'Smouldering', rule: '**Smoke in the Eyes** weakens the enemy. The men who are left will come for you.', life: 'Went after the men who burned the house, and some of them lived.',
      changes: ['You gain the trait **Smouldering** and its card **Smoke in the Eyes**', '**Smoke in the Eyes**: gain [8] Guard, and the enemy deals [4] less damage this round', 'Later in this run, those who are left come for you'], fx: [['trait', 'smouldering'], ['later', 'the-rest', [6, 10]]] },
    peace: { when: 'named', title: 'Reconciled', name: 'The High Seat', rule: 'You can lead [1] more follower, and your maximum Health is [2] higher.', life: 'Made peace with the man who burned the house.',
      passage: { text: 'You went to his house in the storm to put his manhood to the proof. He was in the sitting-room. He knew you as soon as you came in, and sprang up to meet you, and kissed you, and set you down in the high seat by his side. He asked you to stay that winter, and you took his offer.',
        original: 'He said their best plan was to go to Swinefell and put Flosi\'s manhood to the proof. So they went right up to Swinefell in the storm. Flosi was in the sitting-room. He knew Kari as soon as ever he came into the room, and sprang up to meet him, and kissed him, and sate him down in the high seat by his side. Flosi asked Kari to be there that winter, and Kari took his offer.', source: SAGA + 'chapter 158' },
      changes: ['You gain the trait **The High Seat**: you can lead [1] more follower', 'Your maximum Health rises by [2]'], fx: [['trait', 'high-seat']] },
  },
  after: {
    'the-rest': { must: true, goal: 'The men who are left of those who burned your house have found you.', choices: [
      { say: 'Fight', does: ['You fight **The Last of the Burners**'], fight: { foe: 'reavers', name: 'The Last of the Burners' } },
      { say: 'Pay them to stay away', does: ['You pay [25] coin', '**Shame** is added to your deck'], fx: [['coin', -25], ['burden', 'shame']] },
    ] },
  },
};
