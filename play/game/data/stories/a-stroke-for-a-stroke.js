// An Ordeal: "A stroke for a stroke", an opening. After Sir Gawain and the Green Knight, retold by Jessie L. Weston, 1898, Project Gutenberg 66084.
// The form is told in README.md beside this file.
const WESTON = 'Sir Gawain and the Green Knight, retold by Jessie L. Weston, 1898, Project Gutenberg 66084, ';
const DRAW = name => ({ say: 'Draw your sword', does: [`You fight **${name}**`, 'Your Ordeal ends: “You drew your sword”'], fight: { foe: 'hedgeknight', name, last: true, lvl: 1 }, to: 'end:drew' });
const BEND = { say: 'Bend your neck', does: ['You lose [8] Health', 'You also lose [2] maximum Health if you kept something back'], fx: [['body', -8]], to: 'end' };
const AXE = { text: '“You are not the one who is held so valiant,” he said, “for you shrink before you feel the hurt. My head fell to my feet, and yet I did not run. Must I not be deemed the braver?” “I shrank once,” you said, “but I will do so no more, though if my head falls on the stones I cannot replace it. Deal me my destiny, and do it out of hand.”',
  original: '“Thou art not Gawain,” he said, “who is held so valiant, that never feared he man by hill or vale, but thou shrinkest for fear ere thou feelest hurt. … My head fell to my feet, and yet I fled not, but thou didst wax faint of heart ere any harm befell. Wherefore must I be deemed the braver knight.” Quoth Gawain, “I shrank once, but so will I no more, though an my head fall on the stones I cannot replace it. But haste, Sir Knight, by thy faith, and bring me to the point, deal me my destiny, and do it out of hand”', source: WESTON + 'part IV' };
module.exports = {
  id: 'a-stroke-for-a-stroke', kind: 'opening', later: 'run', hero: ['sworn', 'huntsman'], title: 'A stroke for a stroke', asks: 'You struck off a man’s head. Now go and let him strike at yours.', art: 'ordeal-a-stroke-for-a-stroke|the-journeymans-fire',
  cast: {
    castle: { place: 'town', days: [4, 6] },
    chapel: { place: 'shrine', days: [1, 4], from: 'castle' },
  },
  truth: { ask: 'Who is the man in green?', of: { host: 'The lord of {castle}, under whose roof you slept.', dead: 'A dead man. Your stroke was good.', sent: 'A man in a mask, sent to shame your lord.' } },
  measure: { form: 'store', name: 'Things you kept back', unit: 'thing', from: 0 },
  facts: ['In {castle} you promised to give the lord whatever you are given on the way.', 'You have kept back [{measure}] things.'],
  rules: [
    { on: 'win', if: 'flag:lace', fx: [['heal', 3]], say: 'While you wear the green lace, each fight you win heals [3] Health.' },
    { say: 'Whatever you keep back, he will know of it when he lifts the axe.' },
    { say: 'If you learn who he is before you reach {chapel}, you draw [2] more cards at the start of the last fight.' },
  ],
  first: 'castle',
  steps: {
    castle: { goal: 'Go to {castle}, and sleep there before the last day.', at: 'castle',
      passage: { text: 'The knight neither faltered nor fell. He started forward with outstretched hand, caught the head, and lifted it up. Then he turned to his horse and mounted, as if nothing ailed him. The head lifted up its eyelids, looked upon you, and spoke. “Look that you are ready to go as you have promised, and seek till you find me. Such a stroke as you have dealt, you have deserved.”',
        original: 'the knight neither faltered nor fell; he started forward with out-stretched hand, and caught the head, and lifted it up; then he turned to his steed, and took hold of the bridle, set his foot in the stirrup, and mounted. … Then he seated himself in his saddle as if naught ailed him, and he were not headless. … it lifted up the eye-lids and looked upon them, and spake … “Look, Gawain, that thou art ready to go as thou hast promised, and seek leally till thou find me … such a stroke as thou hast dealt thou hast deserved”', source: WESTON + 'part I' },
      choices: [
        { say: 'Give the lord everything', if: 'measure>=1', does: ['You give back all that you kept, the green lace as well', 'You heal [12] Health', 'Then go to {chapel}, {chapel.days} away'], fx: [['measure', 'all', 'given to the lord of {castle}'], ['flag', 'lace', 0], ['heal', 12]], to: 'chapel' },
        { say: 'Sleep, and say nothing more', does: ['You heal [12] Health', 'Then go to {chapel}, {chapel.days} away'], fx: [['heal', 12]], to: 'chapel' },
        { say: 'Take silver from his table', does: ['You gain [20] coin', 'You keep back [1] thing', 'Then go to {chapel}, {chapel.days} away'], fx: [['coin', 20], ['measure', 1, 'silver from {castle}']], to: 'chapel' },
      ] },
    chapel: { goal: 'Go to the green chapel near {chapel}, and let him strike.', at: 'chapel', tells: true, next: { host: 'host', dead: 'dead', sent: 'sent' },
      passage: { text: '“Can this be the chapel? Here the devil might say his prayers at midnight. It is an ugly place, all overgrown with grass. This is a chapel of mischance, the cursedest church that ever I came in.” Then you heard over the high hill beyond the brook a wondrous fierce noise. It was as if one ground a scythe on a grindstone.',
        original: '“Ah,” quoth Gawain, “can this be the Green Chapel? Here might the devil say his mattins at midnight! Now I wis there is wizardry here. ’Tis an ugly oratory, all overgrown with grass … This is a chapel of mischance: ill-luck betide it, ’tis the cursedest kirk that ever I came in!” … he heard over the high hill beyond the brook, as it were in a bank, a wondrous fierce noise … ’Twas as if one ground a scythe on a grindstone', source: WESTON + 'part IV' } },
    host: { goal: 'He takes off his helmet. He is the lord of {castle}, and he lifts the axe.', at: 'chapel', passage: AXE, choices: [BEND, DRAW('The Green Knight')] },
    dead: { goal: 'There is a grave, and he sits on it with the axe across his knees. He has waited a long time.', at: 'chapel', passage: AXE, choices: [BEND, DRAW('The Green Knight')] },
    sent: { goal: 'The mask is wood and the green is paint, but the axe is an axe.', at: 'chapel', choices: [
      { say: 'Bend your neck all the same', does: ['You lose [8] Health', 'He did not expect that, and gives you [20] coin'], fx: [['body', -8], ['coin', 20]], to: 'end' },
      { say: 'Take off his mask', does: ['You fight **The Man in the Green Mask**'], fight: { foe: 'duellist', name: 'The Man in the Green Mask', last: true, lvl: 2 }, to: 'end' },
    ] },
  },
  beats: [
    { id: 'winter', when: 'night', always: true, goal: 'You sleep in your mail on the bare rocks.',
      passage: { text: 'You did not care so much for the strife. What you deemed worse was when the cold clear water was shed from the clouds, and froze before it fell on the ground. More nights than enough you slept in your harness on the bare rocks, near slain with the sleet, while the stream leapt from the crest of the hills and hung in hard icicles over your head.',
        original: 'Yet he cared not so much for the strife, what he deemed worse was when the cold clear water was shed from the clouds, and froze ere it fell on the fallow ground. More nights than enough he slept in his harness on the bare rocks, near slain with the sleet, while the stream leapt bubbling from the crest of the hills, and hung in hard icicles over his head.', source: WESTON + 'part II' },
      choices: [
        { say: 'Think of how he picked it up', does: ['You lose [2] Nerve', 'One wrong answer to who he is is ruled out'], fx: [['nerve', -2], ['clue']], out: { host: 'dead', dead: 'sent', sent: 'host' } },
        { say: 'Sharpen your sword', does: ['You lose [3] Health', 'You upgrade [1] card of your choice'], fx: [['body', -3], ['upgrade', { n: 1 }]] },
        { say: 'Burn your last dry wood', does: ['You heal [5] Health'], fx: [['heal', 5]] },
      ] },
    { id: 'guide', when: 'near', always: true, must: true, goal: 'Your guide stops, and will not go one step further.',
      passage: { text: '“He who lives in that waste is the worst on earth. There may no man pass by that place, however proud his arms, but he does him to death. Be he churl or chaplain, monk or priest, he thinks it as pleasant to slay them as to pass alive himself. Let the man be, and go some other road. And I will go home again, and I promise that I will never tell.”',
        original: '“he who liveth in that waste is the worst on earth … there may no man pass by that place, however proud his arms, but he does him to death by force of his hand … Be he churl or chaplain who rides by that chapel, monk or mass-priest, or any man else, he thinks it as pleasant to slay them as to pass alive himself. … Therefore, good Sir Gawain, let the man be, and get ye away some other road … And I will hie me home again”', source: WESTON + 'part IV' },
      choices: [
        { say: 'Go on alone', does: ['You gain [2] Nerve'], fx: [['nerve', 2]] },
        { say: 'Pay him to say who lives there', does: ['You pay [6] coin', 'One wrong answer to who he is is ruled out'], fx: [['coin', -6], ['clue']], out: { host: 'sent', dead: 'host', sent: 'dead' } },
        { say: 'Take the coin he offers you', does: ['You gain [14] coin', 'You keep back [1] thing'], fx: [['coin', 14], ['measure', 1, 'what the guide gave you']] },
      ] },
    { id: 'lace', when: 'town', any: true, goal: 'A lady asks you to take her green lace, and never to speak of it.',
      passage: { text: '“It is small to look upon, and less in cost. But whoever knew the virtue that is knit in it would value it more highly. For whatever knight is girded with this green lace, while he bears it knotted about him there is no man under heaven who can overcome him. He may not be slain by any magic on earth.”',
        original: '“lo, it is small to look upon and less in cost, but whoso knew the virtue that is knit therein he would, peradventure, value it more highly. For whatever knight is girded with this green lace, while he bears it knotted about him there is no man under heaven can overcome him, for he may not be slain for any magic on earth.”', source: WESTON + 'part III' },
      choices: [
        { say: 'Take it', does: ['You keep back [1] thing', 'While you wear it, each fight you win heals [3] Health'], fx: [['measure', 1, 'a green lace'], ['flag', 'lace']] },
        { say: 'Refuse it', does: ['You gain [2] Nerve'], fx: [['nerve', 2]] },
      ] },
    { id: 'people', when: 'road', goal: 'You ask people on the road whether they have seen a man who is green.', choices: [
      { say: 'Ask everybody', does: ['You lose [2] Health', 'One wrong answer to who he is is ruled out'], fx: [['body', -2], ['clue']], out: { host: 'dead', dead: 'sent', sent: 'host' } },
      { say: 'Stop asking', does: ['Nothing changes'] },
    ] },
    { id: 'boar', when: 'fight', any: true, goal: 'A hunting party finds you after the fight. They offer you half of their boar.', choices: [
      { say: 'Eat, and send the lord his half', does: ['You heal [4] Health', 'You gain [1] Nerve'], fx: [['heal', 4], ['nerve', 1]] },
      { say: 'Eat all of it', does: ['You heal [10] Health', 'You keep back [1] thing'], fx: [['heal', 10], ['measure', 1, 'half of a boar']] },
    ] },
    { id: 'confess', when: 'town', any: true, if: 'measure>=1', goal: 'A priest asks whether you have kept anything back.', choices: [
      { say: 'Give it to him', does: ['You have kept back [1] thing less', 'You gain [1] Nerve'], fx: [['measure', -1, 'given to a priest'], ['nerve', 1]] },
      { say: 'Say no', does: ['Nothing changes'] },
    ] },
  ],
  ends: {
    whole: { when: 'measure<1', title: 'Well paid', name: 'Still as a Stone', rule: '**Bend the Neck** makes the enemy pay for your next round.', life: 'Bent the neck to an axe, and was given nothing but the wind of it.',
      changes: ['He lets the axe fall beside you', 'You gain the trait **Still as a Stone** and its card **Bend the Neck**', '**Bend the Neck**: gain [4] Guard. Your first attack next round deals [12] more damage'], fx: [['trait', 'still-as-a-stone']] },
    nicked: { when: 'measure>=1', title: 'A cut on the neck', name: 'The Green Lace', rule: 'Your maximum Health is [2] lower. Each night in camp heals [3] more Health.', life: 'Bent the neck to an axe, and had kept something back.',
      passage: { text: '“This is the bond of the blame that I bear in my neck. This is the harm and the loss I have suffered.” You showed them the wound, and the blood came to your face for shame as you told the tale.',
        original: '“Lo, lady,” he quoth, and handled the lace, “this is the bond of the blame that I bear in my neck, this is the harm and the loss I have suffered” … He showed them the wound in the neck which he won for his disloyalty at the hand of the knight, the blood flew to his face for shame as he told the tale.', source: WESTON + 'part IV' },
      changes: ['He gives you a cut, and the lace', 'You gain the trait **The Green Lace**: each night in camp heals [3] more Health', 'Your maximum Health falls by [2]'], fx: [['trait', 'green-lace']] },
    drew: { when: 'named', title: 'You drew your sword', name: 'Would Not Stand', rule: '**Shame** is added to your deck. People have heard of it.', life: 'Owed a man one stroke, and drew a sword on him instead.',
      changes: ['You are alive, and he is not', '**Shame** is added to your deck', 'You sell the axe, and gain [25] coin'], fx: [['burden', 'shame'], ['coin', 25]] },
  },
};
