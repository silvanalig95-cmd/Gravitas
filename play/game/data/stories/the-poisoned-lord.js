// An Ordeal: "The poisoned lord", an opening. After the ballads "Lord Randal" (Child 12 A) and "Edward" (Child 13 B) in The English and Scottish Popular Ballads, volume 1, 1882, Project Gutenberg 44969.
// The form is told in README.md beside this file.
const CHILD = 'The English and Scottish Popular Ballads, edited by Francis James Child, 1882, Project Gutenberg 44969, ', RANDAL = CHILD + 'no. 12 A, “Lord Randal”', EDWARD = CHILD + 'no. 13 B, “Edward”';
const SILENT = { does: ['You gain [35] coin', '**Guilt** is added to your deck', 'Your Ordeal ends: “You said nothing”'], fx: [['coin', 35], ['burden', 'guilt']], to: 'end:silent' };
module.exports = {
  id: 'the-poisoned-lord', kind: 'opening', later: 'return', hero: ['executioner', 'crone', 'sworn', 'stillmaid' /* EXPANSION 5b */], title: 'The poisoned lord', asks: 'Bring a poisoned man home to his mother.', art: 'ordeal-the-poisoned-lord|man-holding-his-belly',
  cast: {
    home: { place: 'town', days: [5, 7] },
    bride: { place: 'town', days: [2, 4], from: 'home' },
  },
  truth: { ask: 'Who poisoned Randal?', of: { bride: 'The woman he was going to marry.', brother: 'His brother, for the houses and the lands.', mother: 'His mother.' } },
  measure: { form: 'person', name: 'Randal’s Health', unit: 'Health', from: 8, most: 12, zero: 'dead' },
  facts: ['Randal has [{measure}] Health. If it falls to [0], he dies on the road.', 'If he has [6] or more at the end, he lives.'],
  rules: [
    { on: 'win', if: 'measure>=1', fx: [['measure', -1, 'a fight on the road']], say: 'After each fight you win, Randal loses [1] Health.', g: { on: 'long', fx: [['measure', -2, 'a long fight']], say: 'A fight that lasts longer than [4] rounds costs Randal [2] Health.' } },
    { on: 'yield', if: 'measure>=1', fx: [['measure', -2, 'you yielded']], say: 'When you yield in a fight, Randal loses [2] Health.' },
    { on: 'camp', if: 'measure>=1', fx: [['measure', 1, 'he slept']], say: 'Each time you camp, Randal gains [1] Health.' },
    { say: 'If you learn who poisoned him before you reach {home}, you draw [2] more cards at the start of the last fight.' },
  ],
  first: 'home',
  steps: {
    home: { goal: 'Bring Randal home to his mother in {home}.', at: 'home', tells: true, next: { bride: 'gift', brother: 'brother', mother: 'mother' },
      passage: { text: 'You found Lord Randal by the road. “Where have you been, and whom did you meet there?” “I have been in the green wood, and I met my true love.” “And what did she give you?” “Eels, fried in a pan.” “And who got what you left?” “My hawks and my hounds.” “And what became of them?” “They stretched out their legs and died. I am sick at the heart, and I would gladly lie down.”',
        original: '\'O where ha you been, Lord Randal, my son?\' … \'I ha been at the greenwood\' … \'O I met wi my true-love\' … \'And what did she give you?\' \'Eels fried in a pan\' … \'And wha gat your leavins?\' \'My hawks and my hounds\' … \'And what becam of them?\' \'They stretched their legs out an died; mother, mak my bed soon, For I\'m sick at the heart, and I fain wad lie down.\'', source: RANDAL } },
    gift: { goal: 'The woman Randal was going to marry poisoned him. Find her in {bride}.', at: 'bride',
      passage: { text: '“What do you leave to your mother?” “Four and twenty milk cows.” “What do you leave to your sister?” “My gold and my silver.” “What do you leave to your brother?” “My houses and my lands.” “What do you leave to your true love?” “I leave her hell and fire.”',
        original: '\'What d\' ye leave to your mother, Lord Randal, my son?\' \'Four and twenty milk kye\' … \'What d\' ye leave to your sister?\' \'My gold and my silver\' … \'What d\' ye leave to your brother?\' \'My houses and my lands\' … \'What d\' ye leave to your true-love?\' \'I leave her hell and fire.\'', source: RANDAL },
      choices: [
        { say: 'Do as he asked', does: ['You fight **The Woman with the Eels**'], fight: { foe: 'hedgewitch', name: 'The Woman with the Eels', last: true, lvl: 1 }, to: 'end' },
        Object.assign({ say: 'Let her pay you' }, SILENT),
      ] },
    brother: { goal: 'Randal’s brother stands beside the bed. He poisoned him.', at: 'home', choices: [
      { say: 'Accuse him', does: ['You fight **Randal’s Brother**'], fight: { foe: 'duellist', name: 'Randal’s Brother', last: true, lvl: 1 }, to: 'end' },
      Object.assign({ say: 'Let him pay you' }, SILENT),
    ] },
    mother: { goal: 'Randal’s mother has made his bed. She is the one who poisoned him.', at: 'home',
      passage: { text: '“And what will you leave to your wife and your children, when you go over the sea?” “The world is wide. Let them beg through life, for I shall never see them again.” “And what will you leave to your own mother dear?” “The curse of hell you shall have from me, for such counsels you gave to me.”',
        original: '\'And what wul ye leive to your bairns and your wife, Whan ye gang ovir the sea O?\' \'The warldis room, late them beg thrae life … For thame nevir mair wul I see O.\' \'And what wul ye leive to your ain mither deir?\' … \'The curse of hell frae me sall ye beir, Sic counseils ye gave to me O.\'', source: EDWARD },
      choices: [
        { say: 'Carry him out of the house', does: ['You fight **The Dead Lord’s Household**'], fight: { foe: 'h-household', last: true, lvl: -1 }, to: 'end' },
        Object.assign({ say: 'Let her pay you' }, SILENT),
      ] },
  },
  beats: [
    { id: 'bed', when: 'night', always: true, goal: 'Randal asks you to make his bed.', choices: [
      { say: 'Make him drink salt water', does: ['Randal loses [2] Health', 'One wrong answer to who poisoned him is ruled out'], fx: [['measure', -2, 'salt water'], ['clue']], out: { bride: 'mother', brother: 'bride', mother: 'brother' } },
      { say: 'Watch over him', does: ['You lose [4] Health', 'Randal gains [2] Health'], fx: [['body', -4], ['measure', 2, 'you watched over him']] },
      { say: 'Make his bed and sleep', does: ['You heal [4] Health'], fx: [['heal', 4]] },
    ] },
    { id: 'riders', when: 'half', always: true, must: true, goal: 'Riders with his family’s badge ask you to hand Randal over to them.', choices: [
      { say: 'Refuse', does: ['You fight **The Men-at-Arms**', 'If you yield, Randal loses [2] Health'], fight: { foe: 'men-at-arms' } },
      { say: 'Give them his horse and his rings', does: ['You pay [12] coin', 'Randal loses [1] Health, because he has to walk'], fx: [['coin', -12], ['measure', -1, 'he had to walk']] },
      { say: 'Hide him in the ditch', does: ['Randal loses [3] Health'], fx: [['measure', -3, 'a night in the ditch']] },
    ] },
    { id: 'physician', when: 'town', any: true, if: 'measure>=1', goal: 'A physician looks at Randal’s tongue and names his price.', choices: [
      { say: 'Pay for a cure', does: ['You pay [10] coin', 'Randal gains [4] Health'], fx: [['coin', -10], ['measure', 4, 'a physician']] },
      { say: 'Treat him yourself', if: 'hero:crone', does: ['You lose [2] Nerve', 'Randal gains [4] Health'], fx: [['nerve', -2], ['measure', 4, 'you treated him']] },
      { say: 'Do not pay', does: ['Nothing changes'] },
    ] },
    { id: 'hounds', when: 'road', goal: 'Randal’s hounds lie dead by the road. They ate what he had left.', choices: [
      { say: 'Cut one of them open', does: ['You lose [1] Nerve', 'One wrong answer to who poisoned him is ruled out'], fx: [['nerve', -1], ['clue']], out: { bride: 'brother', brother: 'mother', mother: 'bride' } },
      { say: 'Bury them, as he asks', does: ['You lose [3] Health', 'Randal gains [2] Health'], fx: [['body', -3], ['measure', 2, 'you buried his hounds']] },
      { say: 'Go on', does: ['Nothing changes'] },
    ] },
    { id: 'cook', when: 'town', goal: 'A kitchen boy from his house has run away and hides in this town.', choices: [
      { say: 'Pay him to speak', does: ['You pay [5] coin', 'One wrong answer to who poisoned him is ruled out'], fx: [['coin', -5], ['clue']], out: { bride: 'mother', brother: 'bride', mother: 'brother' } },
      { say: 'Leave him alone', does: ['Nothing changes'] },
    ] },
    { id: 'will', when: 'camp', any: true, if: 'measure>=1', goal: 'Randal wants to make his will, and he cannot hold the pen.', choices: [
      { say: 'Write what he says', does: ['Randal gains [2] Health, because it is done'], fx: [['measure', 2, 'he made his will']] },
      { say: 'Write yourself into it', does: ['You gain [16] coin', '**Shame** is added to your deck'], fx: [['coin', 16], ['burden', 'shame']] },
    ] },
  ],
  ends: {
    lives: { when: 'measure>=6', title: 'Randal lives', name: 'Taster', rule: '**A Small Sip** costs you a little Health and draws [2] cards.', life: 'Brought a poisoned man home alive.',
      changes: ['You gain the trait **Taster** and its card **A Small Sip**', '**A Small Sip**: you lose [1] Health and draw [2] cards, for no Effort, once in a fight', 'Randal gives you [15] coin'], fx: [['trait', 'taster'], ['coin', 15]] },
    dead: { when: 'measure<6', title: 'Randal is dead', name: 'In His Will', rule: '**What He Left You** deals more damage the more Health you are missing.', life: 'Was with a poisoned man when he died.',
      changes: ['You gain the trait **In His Will** and its card **What He Left You**', '**What He Left You** deals [8] damage, and [1] more for each [2] Health you are missing'], fx: [['trait', 'in-his-will']] },
    silent: { when: 'named', title: 'You said nothing', name: 'Paid to Be Silent', rule: '**Guilt** stays in your deck. Randal’s sister is looking for you.', life: 'Knew who had poisoned a man, and took money to say nothing.',
      changes: ['Later in this run, Randal’s sister comes for you'], fx: [['later', 'sister', [6, 10]]] },
  },
  after: {
    sister: { must: true, goal: 'Randal’s sister knows that you were paid to say nothing about how he died.', choices: [
      { say: 'Fight', does: ['You fight **Randal’s Sister**'], fight: { foe: 'greysister', name: 'Randal’s Sister', lvl: 1 } },
      { say: 'Give her the money', does: ['You pay [35] coin'], fx: [['coin', -35]] },
    ] },
  },
};
