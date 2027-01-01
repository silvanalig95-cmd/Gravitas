// An Ordeal for everybody: "The lot has fallen on you". After the life of Saint George in The Golden Legend, in English by William Caxton, 1483.
// The form is told in README.md beside this file.
const CAXTON = 'The Golden Legend, in English by William Caxton, 1483, The Life of Saint George';
const BREATH = { bare: 3, name: 'Its breath', rule: 'An attack that Guard stops completely still takes [3] Health. This holds for both sides.', what: 'rule of this fight' };
const dragon = more => Object.assign({ foe: 'weirthing', name: 'The Dragon of {lake}', last: true, lvl: 0, terms: BREATH, each: [{ per: 'measure', term: 'extraBody', n: -6 }, { per: 'flag', of: 'wolfsbane', term: 'extraBody', n: -12 }] }, more);
module.exports = {
  id: 'the-lot-has-fallen', kind: 'decline', title: 'The lot has fallen on you', asks: 'A town feeds its people to a dragon, by lot. This time the lot is yours.', art: 'ordeal-the-lot-has-fallen|thing-in-the-water',
  cast: {
    lake: { place: 'village', days: [2, 6] },
    town: { place: 'town', days: [2, 5], from: 'lake' },
  },
  truth: { ask: 'Why has the lot fallen on you?', of: { fair: 'The lot was honest. It could have been anybody.', daughter: 'It fell on the lord’s daughter, and he had it drawn again.', strangers: 'Only the names of strangers are in the bowl.' } },
  measure: { form: 'store', name: 'Sheep', unit: 'sheep', units: 'sheep', from: 3, most: 8 },
  facts: [{ if: 'measure>0', say: 'You drive [{measure}] sheep. The dragon eats sheep first, and people after them.' }, { if: 'measure=0', say: 'You have no sheep left. The dragon eats people when there are no sheep.' }],
  rules: [
    { on: ['road', 'town'], if: 'flag:led,measure=0', fx: [['body', -5]], say: 'The dragon is hungry and you have no sheep. At each place you come to, it takes [5] of your Health.', g: { say: 'The dragon is hungry and you have no sheep. At each step that is no fight and no camp, it takes [5] of your Health.' } },
    { on: ['road', 'town'], if: 'flag:led,measure>0', fx: [['measure', -1, 'eaten near {here}']], say: 'The dragon walks behind you on the girdle. At each place you come to, it eats [1] sheep.', g: { say: 'The dragon walks behind you on the girdle. At each step that is no fight and no camp, it eats [1] sheep.' } },
    { if: 'flag:led', terms: { fear: 6 }, say: 'Your enemies see what walks behind you. In each fight before the last one, the enemy starts with [6] Fear.' },
    { if: '!flag:led', say: 'If you learn why the lot fell on you before you reach {lake}, you draw [2] more cards at the start of the last fight.' },
  ],
  first: 'lake',
  steps: {
    lake: { goal: 'In {town} they draw lots for the dragon, and the lot has fallen on you. Go to the lake at {lake}.', at: 'lake', tells: true, next: { fair: 'fair', daughter: 'daughter', strangers: 'strangers' },
      passage: { text: 'By this city was a pond like a sea, wherein was a dragon which envenomed all the country. The people of the city gave to him every day two sheep to feed him, and when the sheep failed there was taken a man and a sheep. Then was an ordinance made in the town that there should be taken the children and young people by lot, and every one, were he gentle or poor, should be delivered when the lot fell on him.',
        original: 'by this city was a stagne or a pond like a sea, wherein was a dragon which envenomed all the country … therefore the people of the city gave to him every day two sheep for to feed him, because he should do no harm to the people, and when the sheep failed there was taken a man and a sheep. Then was an ordinance made in the town that there should be taken the children and young people of them of the town by lot, and every each one as it fell, were he gentle or poor, should be delivered when the lot fell on him or her.', source: CAXTON } },
    fair: { goal: 'The dragon comes out of the water. Three people from {town} have followed you, and they have spears.', at: 'lake', choices: [
      { say: 'Fight it with them', does: ['You fight **The Dragon of {lake}**', 'It has [12] less Health because of their spears', 'It has [6] less Health for each sheep you drive to it'], fight: dragon({ terms: Object.assign({ extraBody: -12 }, BREATH) }), to: 'end' },
      { say: 'Put a girdle on its neck', does: ['It eats [2] sheep while you do it', 'You lose [2] Nerve', 'It follows you. Lead it to {town}'], fx: [['measure', -2, 'eaten at the lake'], ['nerve', -2], ['flag', 'led']], to: 'town' },
      { say: 'Leave them standing there', does: ['**Guilt** is added to your deck', 'Your Ordeal ends: “In your place”'], fx: [['burden', 'guilt']], to: 'end:other' },
    ] },
    daughter: { goal: 'A girl in a wedding dress stands at the water. The first lot was hers, and she has come here by herself.', at: 'lake',
      passage: { text: '“Go your way, fair young man, that you perish not also.” “Tell to me what you have, and why you weep.” When she saw that he would know, she said to him how she was delivered to the dragon. “For God’s sake, good knight, go your way, and abide not with me, for you may not deliver me.” Thus as they spoke together the dragon appeared and came running to them.',
        original: 'she said: Go ye your way fair young man, that ye perish not also. Then said he: Tell to me what have ye and why weep ye, and doubt ye of nothing. When she saw that he would know, she said to him how she was delivered to the dragon. … She said: For God’s sake, good knight, go your way, and abide not with me, for ye may not deliver me. Thus as they spake together the dragon appeared and came running to them', source: CAXTON },
      choices: [
        { say: 'Fight it', does: ['You fight **The Dragon of {lake}**', 'It has [6] less Health for each sheep you drive to it'], fight: dragon(), to: 'end' },
        { say: 'Ask her for her girdle', does: ['It eats [1] sheep while she binds it', 'It follows you. Lead it to {town}'], fx: [['measure', -1, 'eaten at the lake'], ['flag', 'led']], to: 'town' },
        { say: 'Let her go in', does: ['Her father pays you [25] coin to keep silent', '**Guilt** is added to your deck', 'Your Ordeal ends: “In your place”'], fx: [['coin', 25], ['burden', 'guilt']], to: 'end:other' },
      ] },
    strangers: { goal: 'The bones on the shore wear boots from six countries. No one from {town} has ever stood here.', at: 'lake', choices: [
      { say: 'Fight it', does: ['You fight **The Dragon of {lake}**', 'It has [6] less Health for each sheep you drive to it', 'If you win, you gain the [28] coin the dead carried'], fight: dragon({ win: [['coin', 28]] }), to: 'end' },
      { say: 'Put a girdle on its neck', does: ['It eats [2] sheep while you do it', 'You lose [2] Nerve', 'It follows you. Lead it to {town}'], fx: [['measure', -2, 'eaten at the lake'], ['nerve', -2], ['flag', 'led']], to: 'town' },
      { say: 'Wait for the next stranger', does: ['You lose [3] Nerve', 'Your Ordeal ends: “In your place”'], fx: [['nerve', -3]], to: 'end:other' },
    ] },
    town: { goal: 'Lead the dragon to {town}, where the lots are drawn.', at: 'town', next: 'market' },
    market: { goal: 'The dragon lies down in the market place of {town}. The people have run to the hills.', at: 'town',
      passage: { text: 'Then she led him into the city, and the people fled by mountains and valleys, and said: “Alas! alas! we shall be all dead.”', original: 'Then she led him into the city, and the people fled by mountains and valleys, and said: Alas! alas! we shall be all dead.', source: CAXTON },
      choices: [
        { say: 'Kill it in front of them', does: ['You fight **The Dragon of {lake}**', 'It is tame, and has [30] less Health'], fight: { foe: 'weirthing', name: 'The Dragon of {lake}', last: true, lvl: 0, terms: Object.assign({ extraBody: -30 }, BREATH) }, to: 'end' },
        { say: 'Take the girdle off', does: ['It eats whoever comes home. {town} is abandoned', 'You take [35] coin from the houses', 'Your Ordeal ends: “It was hungry”'], fx: [['empty', 'town'], ['coin', 35]], to: 'end:loosed' },
      ] },
  },
  beats: [
    { id: 'bowl', when: 'town', always: true, goal: 'The woman who drew the lots sits in the tavern of {here}, and she does not look at you.',
      choices: [
        { say: 'Buy her wine until she talks', does: ['You pay [7] coin', 'One wrong answer to why the lot fell on you is ruled out'], fx: [['coin', -7], ['clue']], out: { fair: 'daughter', daughter: 'strangers', strangers: 'fair' } },
        { say: 'Ask her for a sheep', does: ['You lose [1] Nerve', 'She buys you [1] sheep, and leaves'], fx: [['nerve', -1], ['measure', 1, 'from the woman with the bowl']] },
      ] },
    { id: 'mother', when: 'half', always: true, goal: 'A woman holds out her youngest boy. She has five others and no bread, and he can go in your place.', choices: [
      { say: 'Give them a sheep', does: ['You lose [1] sheep', 'You gain [2] Nerve'], fx: [['measure', -1, 'given to a woman with six children'], ['nerve', 2]] },
      { say: 'Send them home', does: ['You lose [1] Nerve'], fx: [['nerve', -1]] },
      { say: 'Take the boy with you', does: ['**Guilt** is added to your deck', 'Your Ordeal ends: “In your place”'], fx: [['burden', 'guilt']], to: 'end:other' },
    ] },
    { id: 'guards', when: 'night', goal: 'Two men walk behind you, to see that you arrive. Tonight they are both asleep.', choices: [
      { say: 'Read the list in their bag', does: ['One wakes up. You lose [4] Health', 'One wrong answer to why the lot fell on you is ruled out'], fx: [['body', -4], ['clue']], out: { fair: 'strangers', daughter: 'fair', strangers: 'daughter' } },
      { say: 'Take their purses', does: ['You gain [14] coin', 'They warn {town}. The last enemy is [1] level higher'], fx: [['coin', 14], ['harder', 1]] },
    ] },
    { id: 'flock', when: 'road', any: true, goal: 'Sheep stand around a dead shepherd, and the dogs have begun with him.', choices: [
      { say: 'Drive the dogs away', does: ['You fight **The Masterless Dogs**', 'If you win, you gain [3] sheep'], fight: { foe: 'mdogs', win: [['measure', 3, 'from the dead shepherd']] } },
      { say: 'Take the nearest sheep', does: ['A dog bites you. You lose [4] Health', 'You gain [1] sheep'], fx: [['body', -4], ['measure', 1, 'from the dead shepherd']] },
      { say: 'Go around them', does: ['You lose [1] Nerve'], fx: [['nerve', -1]] },
    ] },
    { id: 'farmer', when: 'town', any: true, goal: 'A farmer in {here} looks at your sheep, and then at the road you came on.', choices: [
      { say: 'Buy 2 sheep from him', does: ['You pay [13] coin', 'You gain [2] sheep'], fx: [['coin', -13], ['measure', 2, 'bought in {here}']] },
      { say: 'Sell him 2 sheep', does: ['You lose [2] sheep', 'You gain [16] coin'], fx: [['sell', 2, 8, 'sold in {here}']] },
      { say: 'Keep walking', does: ['Nothing changes'] },
    ] },
    { id: 'post', when: 'near', goal: 'The road to the lake ends at a post with an iron ring, and small shoes lie around it.', choices: [
      { say: 'Look at the names in the shoes', does: ['You lose [2] Nerve', 'One wrong answer to why the lot fell on you is ruled out'], fx: [['nerve', -2], ['clue']], out: { fair: 'daughter', daughter: 'fair', strangers: 'fair' } },
      { say: 'Rub a sheep with wolfsbane', if: 'measure>0', does: ['It burns your hands. You lose [3] Health', 'If you fight the dragon here, it has [12] less Health'], fx: [['body', -3], ['flag', 'wolfsbane']] },
    ] },
  ],
  ends: {
    slain: { when: 'measure>=0', title: 'The dragon is dead', name: 'The Lots Are Burned', rule: '**Thrown to the Ground** hits hard, and stops the last card of an enemy that is half dead.', life: 'Was given to the dragon of {lake}, and came back.',
      passage: { text: 'He slew the dragon and smote off his head, and commanded that he should be thrown in the fields, and they took four carts with oxen that drew him out of the city.', original: 'S. George slew the dragon and smote off his head, and commanded that he should be thrown in the fields, and they took four carts with oxen that drew him out of the city.', source: CAXTON },
      changes: ['You gain the trait **The Lots Are Burned** and its card **Thrown to the Ground**', '{town} pays you [30] coin'], fx: [['trait', 'q4-lots-are-burned'], ['coin', 30]] },
    loosed: { when: 'named', title: 'It was hungry', name: 'By the Girdle', rule: '**On the Girdle** deals great damage, and eats a card of your hand.', life: 'Led the dragon of {lake} into {town}, and let it go there.',
      changes: ['You gain the trait **By the Girdle** and its card **On the Girdle**', 'It eats another card of your hand each time you play it'], fx: [['trait', 'q4-by-the-girdle']] },
    other: { when: 'named', title: 'In your place', name: 'In Your Place', rule: '**Somebody Else’s Lot** stops the first attack of a round, and costs you Guilt.', life: 'Was given to the dragon of {lake}, and somebody else went.',
      changes: ['You gain the trait **In Your Place** and its card **Somebody Else’s Lot**', 'Your maximum Health rises by [2]'], fx: [['trait', 'q4-in-your-place']] },
  },
};
