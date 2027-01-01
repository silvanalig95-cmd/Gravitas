// An Ordeal for everybody: "Hold him fast". After Tam Lin, in The English and Scottish Popular Ballads by Francis James Child, volume 1, number 39, Project Gutenberg 44969.
// The form is told in README.md beside this file.
const CHILD = 'Tam Lin, in The English and Scottish Popular Ballads by Francis James Child, volume 1, number 39, Project Gutenberg 44969';
// you do not win this fight, you last it: whoever you hold must still be alive when it is over
const HOLD = { say: 'Hold him fast', does: ['You fight **What You Hold** for [7] rounds, and [1] round fewer for each thing you brought', 'If you slay what you hold, Corrin is dead', 'If you hold on until the end, he is a man again'],
  fight: { foe: 'hart', name: 'What You Hold', last: true, lvl: -1, terms: { leaveAfter: 7, noBreak: 1, extraBody: 20, name: 'Hold him fast', rule: 'Hold him until round [{rounds}] is over. Every shape he takes is Corrin. If it has no Health left before that, he is dead.', what: 'rule of this fight' }, each: { per: 'measure', term: 'leaveAfter', n: -1 }, hold: { lost: 'end:dead', said: 'He is a man again, naked and cold, and he knows your name.', dead: 'What you hold becomes Corrin again. He is dead. The fight pays nothing.' } }, to: 'end' };
const LET_GO = { say: 'Let them ride on', does: ['They pay you well for it. You gain [30] coin', 'Your Ordeal ends: “You let him ride”'], fx: [['coin', 30]], to: 'end:ride' };
const pull = horse => ({ say: `Pull down the ${horse} rider`, if: 'at=cross', does: ['If it is Corrin, you have to hold him', 'If it is not, they know that you are here'], fx: [['flag', 'pulled']], to: { [horse]: 'hold', any: 'stranger' } });
module.exports = {
  id: 'hold-him-fast', kind: 'return', title: 'Hold him fast', asks: 'The riders under the hill took your friend. Pull him off his horse.', art: 'ordeal-hold-him-fast|palerider',
  cast: {
    smith: { place: 'smith', days: [1, 4] },
    well: { place: 'shrine', days: [1, 4] },
    house: { place: 'town', days: [1, 3] },
    cross: { place: 'town', days: [4, 7] },
    second: { place: 'town', days: [1, 4], from: 'cross' },
  },
  truth: { ask: 'Which horse does Corrin ride?', of: { black: 'The black one. Whoever came last rides first.', brown: 'The brown one. He rides in the middle, where nobody looks.', white: 'The white one. They give the best horse to the one they will pay with.' } },
  measure: { form: 'store', name: 'What you bring to hold him', unit: 'thing', from: 0, most: 5 },
  facts: [{ if: '!flag:pulled', say: 'Iron is in {smith}, deep water in {well}, his old coat in {house}. Each thing helps you to hold him.' }, { if: 'measure>0', say: 'You have [{measure}] of the things that hold him: iron, water, his coat, a rose, a green cloak.' }],
  rules: [
    { if: 'flag:iron', terms: { guard: 6 }, say: 'You wear the iron on your chest. You begin each fight before the last one with [6] Guard.' },
    { if: 'flag:water', on: 'camp', fx: [['nerve', 1]], say: 'The water from the well keeps them away at night. After each camp you gain [1] Nerve.' },
    { if: 'flag:coat', on: 'camp', fx: [['heal', 3]], say: 'His coat is warm. After each camp you heal [3] more Health.' },
    { say: 'If you learn which horse he rides before you pull somebody down, you draw [2] more cards at the start of the last fight.' },
  ],
  first: 'gather',
  steps: {
    gather: { goal: 'The riders under the hill have your friend Corrin. Gather what can hold him, then wait outside {cross}.', at: ['smith', 'well', 'house', 'cross'], done: { smith: 'flag:iron', well: 'flag:water', house: 'flag:coat' }, later: 'at=cross,measure<3', next: 'gather', g: { most: 3 },
      passage: { text: '“And once it fell upon a day, a cold day and a keen, when we were from the hunting come, that from my horse I fell. The Queen of Fairies caught me, in yon green hill to dwell. At the end of seven years we pay a tithe to hell. I am so fair and full of flesh, I fear it will be myself.”',
        original: 'And ance it fell upon a day, A cauld day and a snell, When we were frae the hunting come, That frae my horse I fell; The Queen o Fairies she caught me, In yon green hill to dwell. … Ay at the end of seven years We pay a tiend to hell; I am sae fair and fu o flesh, I’m feard it be mysel.', source: CHILD },
      choices: [
        { say: 'Buy a bar of iron', if: 'at=smith,!flag:iron', does: ['You pay [11] coin', 'You bring [1] thing more'], fx: [['coin', -11], ['measure', 1, 'iron from {smith}'], ['flag', 'iron']] },
        { say: 'Draw water after midnight', if: 'at=well,!flag:water', does: ['You lose [2] Nerve', 'You bring [1] thing more'], fx: [['nerve', -2], ['measure', 1, 'water from {well}'], ['flag', 'water']] },
        { say: 'Ask his mother for his coat', if: 'at=house,!flag:coat', does: ['You mend her roof. You lose [5] Health', 'You bring [1] thing more'], fx: [['body', -5], ['measure', 1, 'his coat'], ['flag', 'coat']] },
        pull('black'), pull('brown'), pull('white'),
      ] },
    stranger: { goal: 'The rider you pulled down is a stranger, and he weighs nothing. The others ride on to {second}, without hurry.', at: 'cross', choices: [
      { say: 'Fight your way out', does: ['You fight **The Rider You Pulled Down**', 'Go to {second}, and wait for them there'], fight: { foe: 'hedgeknight', name: 'The Rider You Pulled Down' }, to: 'again' },
      { say: 'Throw them something', if: 'measure>0', does: ['You lose [1] of the things you brought', 'Go to {second}, and wait for them there'], fx: [['measure', -1, 'thrown to the riders']], to: 'again' },
      LET_GO,
    ] },
    again: { goal: 'The riders come by once more, outside {second}. Wait for them there.', at: 'second', tells: true, next: 'hold2' },
    hold2: { goal: 'You pull Corrin off his horse. He looks at you once, and then he begins to change.', at: 'second', choices: [HOLD, LET_GO],
      passage: { text: '“They’ll turn me in your arms, lady, into a lizard and an adder. But hold me fast, and fear me not. They’ll turn me to a bear so grim, and then a lion bold. But hold me fast, and fear me not. Again they’ll turn me in your arms to a red hot bar of iron. But hold me fast, and fear me not. I’ll do to you no harm.”',
        original: 'They’ll turn me in your arms, lady, Into an esk and adder; But hold me fast, and fear me not … They’ll turn me to a bear sae grim, And then a lion bold; But hold me fast, and fear me not … Again they’ll turn me in your arms To a red het gaud of airn; But hold me fast, and fear me not, I’ll do to you nae harm.', source: CHILD } },
    hold: { goal: 'You pull Corrin off his horse. He looks at you once, and then he begins to change.', at: 'cross', tells: true, choices: [HOLD, LET_GO],
      passage: { text: '“They’ll turn me in your arms, lady, into a lizard and an adder. But hold me fast, and fear me not. They’ll turn me to a bear so grim, and then a lion bold. But hold me fast, and fear me not. Again they’ll turn me in your arms to a red hot bar of iron. But hold me fast, and fear me not. I’ll do to you no harm.”',
        original: 'They’ll turn me in your arms, lady, Into an esk and adder; But hold me fast, and fear me not … They’ll turn me to a bear sae grim, And then a lion bold; But hold me fast, and fear me not … Again they’ll turn me in your arms To a red het gaud of airn; But hold me fast, and fear me not, I’ll do to you nae harm.', source: CHILD } },
  },
  beats: [
    { id: 'bridles', when: 'camp', always: true, goal: 'You hear bridles in the night. Riders go by, very slowly, and the grass does not bend under them.',
      passage: { text: '“O first let pass the black, lady, and then let pass the brown, but quickly run to the milk-white steed, and pull his rider down.” Gloomy was the night, and eerie was the way. About the middle of the night she heard the bridles ring. This lady was as glad at that as any earthly thing.',
        original: 'O first let pass the black, lady, And syne let pass the brown, But quickly run to the milk-white steed, Pu ye his rider down. … Gloomy, gloomy was the night, And eerie was the way … About the middle o the night She heard the bridles ring; This lady was as glad at that As any earthly thing.', source: CHILD },
      choices: [
        { say: 'Go close enough to see them', does: ['You lose [2] Nerve', 'One wrong answer to which horse he rides is ruled out'], fx: [['nerve', -2], ['clue']], out: { black: 'white', brown: 'black', white: 'brown' } },
        { say: 'Put out the fire', does: ['You lose [3] Health'], fx: [['body', -3]] },
        { say: 'Call his name', does: ['They hear you. The last enemy is [1] level higher', 'You gain [3] Nerve'], fx: [['harder', 1], ['nerve', 3]] },
      ] },
    { id: 'singer', when: 'town', any: true, always: true, goal: 'A woman in {here} sings of a lady who held her man through every shape. She wears an old green cloak.', choices: [
      { say: 'Buy the cloak from her', does: ['You pay [12] coin', 'You bring [1] thing more'], fx: [['coin', -12], ['measure', 1, 'a green cloak from {here}']] },
      { say: 'Ask how the lady knew him', does: ['You pay [6] coin', 'One wrong answer to which horse he rides is ruled out'], fx: [['coin', -6], ['clue']], out: { black: 'brown', brown: 'white', white: 'black' } },
      { say: 'Listen to the end', does: ['You heal [2] Health', 'You gain [1] Nerve'], fx: [['heal', 2], ['nerve', 1]] },
    ] },
    { id: 'rose', when: 'road', any: true, goal: 'A rose stands at the road, and it is the wrong time of the year for roses.', choices: [
      { say: 'Pull it', does: ['The thorns go deep. You lose [5] Health', 'You bring [1] thing more'], fx: [['body', -5], ['measure', 1, 'a rose']] },
      { say: 'Leave it alone', does: ['You gain [1] Nerve'], fx: [['nerve', 1]] },
    ] },
    { id: 'likeness', when: 'night', any: true, goal: 'Corrin sits at your fire. He has not grown older. He asks you to leave him where he is.', choices: [
      { say: 'Take his hand', does: ['It is as cold as iron. You lose [4] Health', 'One wrong answer to which horse he rides is ruled out'], fx: [['body', -4], ['clue']], out: { black: 'white', brown: 'white', white: 'brown' } },
      { say: 'Tell him that you are coming', does: ['He is gone. You lose [1] Nerve'], fx: [['nerve', -1]] },
    ] },
    { id: 'lady', when: 'near', any: true, goal: 'A lady on a grey horse waits at the road. She would like to buy what you carry.',
      passage: { text: '“But had I known, Tam Lin,” she says, “what now this night I see, I would have taken out thy two grey eyes, and put in two eyes of tree.”', original: '‘But had I kend, Tam Lin,’ she says, ‘What now this night I see, I wad hae taen out thy twa grey een, And put in twa een o tree.’', source: CHILD },
      choices: [
        { say: 'Sell her one thing', does: ['You lose [1] of the things you brought', 'You gain [20] coin'], fx: [['sell', 1, 20, 'sold to a lady on a grey horse']] },
        { say: 'Refuse', does: ['You lose [2] Nerve'], fx: [['nerve', -2]] },
      ] },
    { id: 'horse', when: 'road', any: true, goal: 'An old horse follows you. It is Corrin’s horse, and it has gone back and forth on this road for seven years.', choices: [
      { say: 'Ride it for a day', does: ['You heal [4] Health', 'You gain [1] Nerve'], fx: [['heal', 4], ['nerve', 1]] },
      { say: 'Sell it', does: ['You gain [18] coin', 'You lose [2] Nerve'], fx: [['coin', 18], ['nerve', -2]] },
    ] },
  ],
  ends: {
    back: { when: 'measure>=0', title: 'He is back', name: 'Corrin Is Back', rule: 'Corrin rides with you. **Another Shape** deals damage or gives Guard, as you choose.', life: 'Pulled Corrin off his horse at {cross}, and held him.',
      passage: { text: 'So well she minded what he did say, and young Tam Lin did win. Then covered him with her green mantle, as blithe as a bird in spring. Out then spoke the Queen of Fairies, out of a bush of broom: “Them that has gotten young Tam Lin has gotten a stately groom.”',
        original: 'Sae weel she minded whae he did say, And young Tam Lin did win; Syne coverd him wi her green mantle, As blythe’s a bird in spring. … Out then spak the Queen o Fairies, Out of a bush o broom: ‘Them that has gotten young Tam Lin Has gotten a stately groom.’', source: CHILD },
      changes: ['Corrin follows you, if you have room for him, with his card **Another Shape**', 'You gain [2] Nerve'], fx: [['follower', 'q4-corrin'], ['nerve', 2]] },
    dead: { when: 'named', title: 'You held him too hard', name: 'Did Not Let Go', rule: '**Hold Me Fast** gives more Guard for each round you keep it in your hand.', life: 'Pulled Corrin off his horse at {cross}, and killed him.',
      changes: ['You gain the trait **Did Not Let Go** and its card **Hold Me Fast**', '**Guilt** is added to your deck'], fx: [['trait', 'q4-did-not-let-go'], ['burden', 'guilt']] },
    ride: { when: 'named', title: 'You let him ride', name: 'Let Him Ride', rule: '**Every Seven Years** costs you Health, and takes far more from the enemy a little later.', life: 'Saw Corrin ride past at {cross}, and let him ride.',
      changes: ['You gain the trait **Let Him Ride** and its card **Every Seven Years**'], fx: [['trait', 'q4-let-him-ride']] },
  },
};
