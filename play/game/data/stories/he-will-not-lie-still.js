// An Ordeal: "He will not lie still", an opening. After Thorolf Halt-Foot in The Saga of the Ere-Dwellers (Eyrbyggja), translated by William Morris and Eiríkr Magnússon, 1892, chapters 33, 34, and 63.
// The form is told in README.md beside this file.
const ERE = n => `The Saga of the Ere-Dwellers, translated by William Morris and Eiríkr Magnússon, 1892, chapter ${n}`;
const BURN = { say: 'Burn him', does: ['You lose [8] Health, because the fire will not take him', 'Your Ordeal ends: “You burned him”'], fx: [['body', -8]], to: 'end:burned' };
module.exports = {
  id: 'he-will-not-lie-still', kind: 'opening', later: 'return', hero: ['drover', 'stonekeeper', 'executioner', 'reliccarver', 'tallyman' /* EXPANSION 5c */], title: 'He will not lie still', asks: 'Your father is dead and walks at night. Bring him to a grave that holds him.', art: 'ordeal-he-will-not-lie-still|a-new-grave|the-churchyard',
  cast: {
    howe: { place: 'village', days: [1, 3] },
    head: { place: 'crossing', days: [3, 6], from: 'howe' },
  },
  truth: { ask: 'Why does your father walk?', of: { wood: 'He wants the wood back that he gave away when he was alive.', seat: 'He wants to sit in his high seat again.', company: 'He does not want to be dead alone.' } },
  measure: { form: 'store', name: 'Strength of the oxen', unit: 'strength', from: 7, most: 8, zero: 'fell' },
  facts: ['The oxen have [{measure}] strength. If it falls to [0], he is buried where they fall.', 'With [3] or more at the end, there is time to build a wall around him.'],
  rules: [
    { on: 'road', if: 'flag:loaded', fx: [['measure', -1, 'he got heavier']], say: 'He gets heavier. At each place that is no town, the oxen lose [1] strength, once he is on the sledge.', g: { on: ['road', 'town'], say: 'He gets heavier. At each step that is no fight and no camp, the oxen lose [1] strength, once he is on the sledge.' } },
    { on: 'camp', if: 'flag:loaded', fx: [['measure', 1, 'the oxen rested'], ['body', -3]], say: 'Each time you camp with him, the oxen gain [1] strength, and he walks: you lose [3] Health.' },
    { if: 'flag:loaded', terms: { fear: 3 }, say: 'Enemies see what lies on your sledge. They begin each fight with [3] **Fear**, except the last one.' },
    { say: 'If you learn why he walks before you reach {head}, you draw [2] more cards at the start of the last fight.' },
  ],
  first: 'howe',
  steps: {
    howe: { goal: 'Your father lies near {howe}, and nobody there goes out after sunset. Open his grave.', at: 'howe',
      passage: { text: 'After his death many people thought it worse to be out of doors as soon as the sun was low. As the summer wore on they saw that he did not lie quiet. The oxen that had drawn him were ridden by trolls. All the cattle that came near his grave went mad, and bellowed until they died. And if birds settled on it, they fell down dead.',
        original: 'After the death of Thorolf Halt-foot many folk deemed it worse to be abroad as soon as the sun was getting low. But as the summer wore, men were ware of this, that Thorolf lay not quiet … those oxen which had been yoked to Thorolf were troll-ridden, and all such cattle as came nigh to Thorolf’s howe went mad, and bellowed till they died. … and if fowls settled on Thorolf’s howe, they fell down dead.', source: ERE(34) },
      choices: [
        { say: 'Cover his face first', does: ['You lose [3] Health, because he is heavy', 'He lies on a sledge now, and two oxen pull him', 'Then go to {head}, where nobody passes'], fx: [['body', -3], ['flag', 'loaded', 1]], to: 'head' },
        { say: 'Look him in the face', does: ['You lose [3] Nerve, and one wrong answer to why he walks is ruled out', 'He lies on a sledge now, and two oxen pull him', 'Then go to {head}, where nobody passes'], fx: [['nerve', -3], ['clue'], ['flag', 'loaded', 1]], out: { wood: 'company', seat: 'wood', company: 'seat' }, to: 'head' },
      ] },
    head: { goal: 'Bring him to the headland near {head}, and bury him there.', at: 'head', tells: true, next: { wood: 'wood', seat: 'seat', company: 'company' },
      passage: { text: 'You broke the grave open and found him all undecayed, and most evil to look at. You laid him on a sledge and yoked two strong oxen to it, and they drew him up the hill. By then the oxen were worn out, and others were taken.',
        original: 'came into Thorswater-dale unto Thorolf’s howe, and broke it open, and found Thorolf all undecayed, and most evil to look on. They took him up from the grave, and laid him on a sledge, and yoked two strong oxen to it, and drew him up to Ulfar’s-fell-neck, and by then were the oxen foundered, and others were taken that drew him up on to the neck', source: ERE(34) } },
    wood: { goal: 'He wants his wood. The men who own it now have come to the headland near {head}.', at: 'head',
      passage: { text: '“It seems very ill to me that he should have my wood. He says that I gave it to him, and there he lies.” “You did not do that out of friendship for me, when you gave the wood away. And I will not please you now with a quarrel about it.” So father and child parted, and the father went home, and liked his lot very ill.',
        original: '“It seems to me very ill that he should rule our fortune, but now he will not give up to me my wood, and says I gave it him; and therein he lies,” says he. Arnkel answers: “Thou didst that for no friendship to me when thou gavest Snorri the wood … yet will I not that thou have so much for thy lust for evil as to gladden thee by strife twixt me and Snorri.” … Therewith father and son parted, and Thorolf fared home and liked his lot exceeding ill', source: ERE(33) },
      choices: [
        { say: 'Take the wood back', does: ['You fight **The Owners of the Wood**'], fight: { foe: 'men-at-arms', name: 'The Owners of the Wood', last: true, lvl: 2 }, to: 'end' },
        { say: 'Buy the wood', does: ['You pay [45] coin', 'He lies down by himself'], fx: [['coin', -45]], to: 'end' },
        BURN,
      ] },
    seat: { goal: 'At the headland near {head} he sits up on the sledge as if it were his high seat.', at: 'head',
      passage: { text: 'You went up behind the seat, at his back, and told everybody not to stand in front of him. Then you took him by the shoulders, and had to use all your strength before you brought him down. After that you wound a cloth around his head.',
        original: 'Now Arnkel went into the fire-hall, and so up along it behind the seat at Thorolf’s back, and bade all beware of facing him before lyke-help was given to him. Then Arnkel took Thorolf by the shoulders, and must needs put forth all his strength before he brought him under. After that he swept a cloth about Thorolf’s head', source: ERE(33) },
      choices: [
        { say: 'Take him by the shoulders', does: ['You fight **Your Father**'], fight: { foe: 'wight', name: 'Your Father', last: true, lvl: 3 }, to: 'end' },
        { say: 'Give him your seat at home', does: ['You lose [4] maximum Health', 'He lies down by himself'], fx: [['max', -4]], to: 'end' },
        BURN,
      ] },
    company: { goal: 'Everybody who died through him stands around the sledge near {head}. He wants one more.', at: 'head',
      passage: { text: 'After that people left their farms, and now he walked so far through the valley that he laid every house in it waste. Some people he killed, and some went away. And all who died were seen in his company.',
        original: 'Thereafter men fled away from the homestead, and now Thorolf took to walking so wide through the dale that he laid waste all steads therein, and so great was the trouble from his walking that he slew some men, and some fled away; but all those who died were seen in his company.', source: ERE(34) },
      choices: [
        { say: 'Send them back into the ground', does: ['You fight **Your Father’s Company**'], fight: { foe: 'h-household', name: 'Your Father’s Company', last: true, lvl: -1 }, to: 'end' },
        { say: 'Sit with him until morning', does: ['You lose [10] Health', '**Dread** is added to your deck', 'He lies down by himself'], fx: [['body', -10], ['burden', 'dread']], to: 'end' },
        BURN,
      ] },
  },
  beats: [
    { id: 'highseat', when: 'start', always: true, goal: 'You remember the morning you found your father dead, and how you got him out of the house.',
      passage: { text: 'He came home in the evening and spoke to nobody. He sat down in his high seat and would eat nothing, and he sat there after everybody had gone to bed. In the morning, when they got up, he still sat there, and was dead. They were all full of dread, because his face seemed loathsome. Then the wall was broken down behind him, and he was brought out through it.',
        original: 'Thorolf Halt-foot came home in the evening and spake to no man, but sat down in his high-seat and would eat no meat that night, and he sat there after men went to bed, and in the morning, when men arose, there he sat on still, and was dead. … But the folk were all full of dread, because to all folk his face seemed loathsome. … Then he let break down the wall behind him, and brought him out thereby', source: ERE(33) },
      choices: [
        { say: 'You broke down the wall for him', does: ['You lose [4] Health', 'The oxen gain [1] strength, because he does not know the way back'], fx: [['body', -4], ['measure', 1, 'he does not know the way back']] },
        { say: 'You used the door', does: ['You gain [2] Nerve, because people saw you do it', 'The oxen lose [1] strength, because he pulls towards home'], fx: [['nerve', 2], ['measure', -1, 'he pulls towards home']] },
      ] },
    { id: 'oxen', when: 'half', always: true, must: true, if: 'flag:loaded', goal: 'The oxen go mad on the brow of the hill, break loose, and run towards the water.',
      passage: { text: 'When you came to the brow of the hill the oxen went mad, and broke loose at once, and ran away along the hillside, and out to sea. By then he was so heavy that nobody could bring him any further.',
        original: 'But when they came to the hill’s brow the oxen went mad, and broke loose forthright, and ran thence away over the neck, and made out along the hillside above the garth of Ulfar’s-fell, and so out to sea, and by then were both bursten. But Thorolf was by then so heavy, that they could bring him no further', source: ERE(34) },
      choices: [
        { say: 'Run after them', does: ['You lose [6] Health'], fx: [['body', -6]] },
        { say: 'Take other oxen out of a field', does: ['You fight **The Farmers**', 'If you yield, the oxen you still have lose [2] strength'], fight: { foe: 'levy', name: 'The Farmers', yield: [['measure', -2, 'you got no other oxen']] } },
        { say: 'Go on with the one that stayed', does: ['The oxen lose [2] strength'], fx: [['measure', -2, 'one of them is gone']] },
      ] },
    { id: 'herdsman', when: 'camp', any: true, if: 'flag:loaded', goal: 'A herdsman lies dead beside the sledge in the morning.',
      passage: { text: 'One day neither the herdsman nor the cattle came home. In the morning people went to look for them, and found the herdsman dead, a little way from the grave. He was as blue as coal, and every bone in him was broken. He was buried beside your father.',
        original: 'one day neither herdsman nor beasts came home; and in the morning men went to seek them, and found the herdsman dead, a little way from Thorolf’s howe, and he was all coal-blue, and every bone in him was broken. He was buried beside Thorolf.', source: ERE(34) },
      choices: [
        { say: 'Watch where he goes at night', does: ['You lose [2] Nerve', 'One wrong answer to why he walks is ruled out'], fx: [['nerve', -2], ['clue']], out: { wood: 'seat', seat: 'company', company: 'wood' } },
        { say: 'Take his purse and his two oxen', does: ['You gain [9] coin, and the oxen gain [1] strength', '**Guilt** is added to your deck'], fx: [['coin', 9], ['measure', 1, 'a dead man’s oxen'], ['burden', 'guilt']] },
      ] },
    { id: 'stable', when: 'town', any: true, if: 'flag:loaded', goal: 'Nobody in this town opens a door after sunset, because of what lies on your sledge.', choices: [
      { say: 'Pay for hay and a stable', does: ['You pay [10] coin', 'The oxen gain [2] strength'], fx: [['coin', -10], ['measure', 2, 'hay and a stable']] },
      { say: 'Ask an old man who knew him', does: ['You pay [4] coin for his drink', 'One wrong answer to why he walks is ruled out'], fx: [['coin', -4], ['clue']], out: { wood: 'company', seat: 'wood', company: 'seat' } },
      { say: 'Go on', does: ['Nothing changes'] },
    ] },
    { id: 'birds', when: 'road', any: true, if: 'flag:loaded', goal: 'Birds settle on the sledge, and fall down dead.', choices: [
      { say: 'Lift the cloth', does: ['You lose [3] Health', 'One wrong answer to why he walks is ruled out'], fx: [['body', -3], ['clue']], out: { wood: 'company', seat: 'company', company: 'wood' } },
      { say: 'Pluck them and eat them', does: ['You heal [6] Health', 'You lose [1] Nerve'], fx: [['heal', 6], ['nerve', -1]] },
    ] },
  ],
  ends: {
    wall: { when: 'measure>=3', title: 'He lies behind a wall', name: 'Only Birds Come Over', rule: '**So High a Wall** is in your deck. Its Guard stays for the next round.', life: 'Buried a father twice, and built a wall around the second grave.',
      passage: { text: 'Then you had a wall raised across the headland, so high that nobody could come over it but birds in flight, and there are still signs of it. There he lay quiet, as long as you lived.',
        original: 'Then let Arnkel raise a wall across the headland landward of the howe, so high that none might come thereover but fowl flying, and there are yet signs thereof. There lay Thorolf quiet as long as Arnkel lived.', source: ERE(34) },
      changes: ['You gain the trait **Only Birds Come Over** and its card **So High a Wall**', '**So High a Wall**: gain [9] Guard, and your Guard is not removed when the next round begins'], fx: [['trait', 'only-birds']] },
    fell: { when: 'measure<3', title: 'He lies where they fell', name: 'Carried Him', rule: '**What He Weighed** is in your deck. It hits hard, and the enemy deals less damage.', life: 'Buried a father twice, the second time where the oxen fell down.',
      passage: { text: 'He was so heavy by then that nobody could bring him any further. So you carried him to a little headland that was close by, and laid him in the earth there, and it has been named after him ever since.',
        original: 'But Thorolf was by then so heavy, that they could bring him no further; so they bore him to a little headland that was there beside, and laid him in earth there, and that is called sithence Halt-foot’s Head.', source: ERE(34) },
      changes: ['There is no wall around him, and people take the long way round', 'You gain the trait **Carried Him** and its card **What He Weighed**', '**What He Weighed**: deal [17] damage, and the enemy deals [4] less damage this round, for [2] Effort'], fx: [['trait', 'carried-him']] },
    burned: { when: 'named', title: 'You burned him', name: 'Ashes on the Stones', rule: '**Glossy** is in your deck, a grey bull. He hits hard, and he hurts you too.', life: 'Burned a father, and raised a grey bull.',
      passage: { text: 'It was long before the fire would take him. A stiff wind scattered the ashes. A cow went down to the shore and licked the stones where they had blown, and in spring she bore a bull calf, dapple grey and very big. An old blind woman heard him cry. “That is the voice of a troll, and of nothing else alive. Kill him at once.”',
        original: 'yet long it was or ever the fire would take on him. There was a stiff breeze, which scattered the ashes wide about … Now the cow went often down to the strand … and licked the stones on which the ashes thereof had been driven … the cow bore a calf, a cow-calf, and then a little after another which was a bull … so big he was … dapple-grey of hue he was … “The voice of a troll,” quoth she, “and of nought else alive; do the best ye can and slay this boder of woe straightway.”', source: ERE(63) },
      changes: ['You did not kill the calf', 'You gain the trait **Ashes on the Stones** and its card **Glossy**', '**Glossy**: deal [15] damage, and lose [2] Health'], fx: [['trait', 'ashes-on-the-stones']] },
  },
};
