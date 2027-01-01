// An Ordeal: "Forty in the snow", an opening. After the Anabasis of Xenophon, translated by H. G. Dakyns, 1890, Project Gutenberg 1170 (the march through the mountains).
// The form is told in README.md beside this file.
const MARCH = 'Anabasis by Xenophon, translated by H. G. Dakyns, 1890, Project Gutenberg 1170, book IV';
const PAID = { does: ['You gain [40] coin', '**Shame** is added to your deck', 'Your Ordeal ends: “You came home without them”'], fx: [['coin', 40], ['burden', 'shame']], to: 'end:ahead' };
module.exports = {
  id: 'forty-in-the-snow', kind: 'opening', later: 'decline', hero: ['sergeant', 'sellsword'], title: 'Forty in the snow', asks: 'The war is lost. Bring forty men home through the winter.', art: 'ordeal-forty-in-the-snow|an-army-passes',
  cast: {
    village: { place: 'village', days: [2, 4] },
    home: { place: 'town', days: [4, 7], from: 'village' },
  },
  truth: { ask: 'Who led you into the snow?', of: { guide: 'The guide. The enemy had paid him.', captain: 'Your captain, who rode on alone.', nobody: 'Nobody. The road was simply gone.' } },
  measure: { form: 'store', name: 'Men who can still walk', unit: 'man', from: 40, most: 40, zero: 'ahead' },
  facts: ['[{measure}] men are left.', 'If [20] or more come home, they will remember you for it.'],
  rules: [
    { terms: { edge: 1, extraBody: -6 }, say: 'Your men fight beside you. Your attacks deal [1] more damage, and enemies start with [6] less Health.' },
    { on: 'camp', if: '!watch', fx: [['measure', -3, 'they did not wake up']], say: 'Each time you camp, [3] men freeze, unless a follower keeps watch and wakes them.', g: { say: 'When you camp, [3] men freeze, unless somebody keeps watch and wakes them.' } },
    { on: 'win', fx: [['measure', -2, 'a fight in {here}']], say: 'Each fight you win costs you [2] men, and each time you yield costs you [6].', g: { on: 'long', fx: [['measure', -4, 'a long fight']], say: 'A fight that lasts longer than [4] rounds costs you [4] men. Each time you yield costs you [6].' } },
    { on: 'yield', fx: [['measure', -6, 'you yielded in {here}']], say: 'If you learn who led you here before {village}, you draw [2] more cards at the start of the last fight.' },
  ],
  first: 'village',
  steps: {
    village: { goal: 'Bring your men to {village}, where there are houses.', at: 'village', tells: true, next: { guide: 'food', captain: 'food', nobody: 'food' },
      passage: { text: 'Behind you hung bands of the enemy, snatching away the lame animals and fighting each other over the carcases. In your track men were left to their fate, struck down with snow-blindness, or with toes mortified by frost. For the eyes it helped to march with something black before them. For the feet the only remedy was to keep in motion, and to loose the sandal at night. If they slept with the sandals on, they were frozen fast to them.',
        original: 'On the heels of the army hung perpetually bands of the enemy, snatching away disabled baggage animals and fighting with each other over the carcases. And in its track not seldom were left to their fate disabled soldiers, struck down with snow-blindness or with toes mortified by frostbite. As to the eyes, it was some alleviation against the snow to march with something black before them; for the feet, the only remedy was to keep in motion without stopping for an instant, and to loose the sandal at night. If they went to sleep with the sandals on, the thong worked into the feet, and the sandals were frozen fast to them.', source: MARCH } },
    food: { goal: 'There is bread in {village}, and it belongs to the people of {village}.', at: 'village', choices: [
      { say: 'Buy it', does: ['You pay [18] coin', 'You heal [10] Health', 'Then go home to {home}, {home.days} away'], fx: [['coin', -18], ['heal', 10]], to: 'home' },
      { say: 'Take it', does: ['You heal [10] Health', '**Guilt** is added to your deck', 'Then go home to {home}, {home.days} away'], fx: [['heal', 10], ['burden', 'guilt']], to: 'home' },
      { say: 'March on without it', does: ['You lose [6] men', 'Then go home to {home}, {home.days} away'], fx: [['measure', -6, 'no bread in {village}']], to: 'home' },
    ] },
    home: { goal: 'Bring your men home to {home}.', at: 'home', next: { guide: 'guide', captain: 'captain', nobody: 'nobody' },
      passage: { text: 'The shout became louder and nearer. Those who came up began racing toward the shouters, and you thought that something extraordinary must have happened, so you hurried to the rescue. Then you could hear them passing on the joyful word: “The towers! The towers!” They all began running. When they had reached the summit they fell to embracing one another, and the tears trickled down their cheeks.',
        original: 'But as the shout became louder and nearer, and those who from time to time came up, began racing at the top of their speed towards the shouters … Xenophon settled in his mind that something extraordinary must have happened, so he mounted his horse … Presently they could hear the soldiers shouting and passing on the joyful word, "The sea! the sea!" Thereupon they began running, rearguard and all … But when they had reached the summit, then indeed they fell to embracing one another--generals and officers and all--and the tears trickled down their cheeks.', source: MARCH } },
    guide: { goal: 'The guide sold you, and the ones who bought you are waiting below the walls of {home}.', at: 'home', choices: [
      { say: 'Go through them', does: ['You fight **The Reavers**', 'They have [1] less Health for each man you have left'], fight: { foe: 'reavers', last: true, lvl: 4, each: { per: 'measure', term: 'extraBody', n: -1 } }, to: 'end' },
      Object.assign({ say: 'Buy your own way in' }, { does: ['You pay [20] coin', '**Shame** is added to your deck', 'Your Ordeal ends: “You came home without them”'], fx: [['coin', -20], ['burden', 'shame']], to: 'end:ahead' }),
    ] },
    captain: { goal: 'Your captain sits in {home}, warm and shaved. He has told everybody that you are all dead.', at: 'home', choices: [
      { say: 'Bring the men in to see him', does: ['You fight **Your Captain**', 'He has [1] less Health for each man you have left'], fight: { foe: 'captain', name: 'Your Captain', last: true, lvl: 4, each: { per: 'measure', term: 'extraBody', n: -1 } }, to: 'end' },
      Object.assign({ say: 'Let him pay you to stay dead' }, PAID),
    ] },
    nobody: { goal: 'Nobody led you wrong. The winter came down behind you, and it stands before the gate as well.', at: 'home', choices: [
      { say: 'Walk through it', does: ['You fight **The Ice-Bound**', 'They have [1] less Health for each man you have left'], fight: { foe: 'icebound', last: true, lvl: 5, each: { per: 'measure', term: 'extraBody', n: -1 } }, to: 'end' },
      { say: 'Go in alone, for help', does: ['You lose [8] Health', 'Nobody comes out again', 'Your Ordeal ends: “You came home without them”'], fx: [['body', -8]], to: 'end:ahead' },
    ] },
  },
  beats: [
    { id: 'hunger', when: 'night', always: true, goal: 'Some of the men have dropped down in the snow, and nobody knows what ails them.',
      passage: { text: 'You came upon some men who had dropped down, and you did not know what ailed them. But someone who was experienced in such matters said that if they got something to eat, they would revive. So you went round the baggage, and gave out whatever you could see with your own hands. As soon as they had taken a mouthful they got on their legs again and marched on.',
        original: 'Xenophon, who was guarding the rear, came upon some men who had dropt down, and he did not know what ailed them; but some one who was experienced in such matters suggested to him that they had evidently got boulimia; and if they got something to eat, they would revive. Then he went the round of the baggage train, and laying an embargo on any eatables he could see, doled out with his own hands … who as soon as they had taken a mouthful got on their legs again and continued the march.', source: MARCH },
      choices: [
        { say: 'Give them your own food', does: ['You lose [6] Health', 'No man is lost'], fx: [['body', -6]] },
        { say: 'Take food from the officers', does: ['You lose [2] Nerve', 'No man is lost'], fx: [['nerve', -2]] },
        { say: 'Leave them', does: ['You lose [4] men', 'One wrong answer to who led you here is ruled out, because they talk'], fx: [['measure', -4, 'you left them in the snow'], ['clue']], out: { guide: 'captain', captain: 'nobody', nobody: 'guide' } },
      ] },
    { id: 'spring', when: 'half', always: true, must: true, goal: 'Eight men sit around a warm spring, and refuse to get up again.',
      passage: { text: 'You begged and implored them not to be left behind, telling them that the enemy were after them in large packs. You ended by growing angry. They merely bade you put a knife to their throats. Not one step farther would they stir.',
        original: 'But Xenophon, with his rearguard, perceived them, and begged and implored them by all manner of means not to be left behind, telling them that the enemy were after them in large packs pursuing; and he ended by growing angry. They merely bade him put a knife to their throats; not one step farther would they stir.', source: MARCH },
      choices: [
        { say: 'Turn around and face the enemy', does: ['You fight **Those Who Followed You**', 'If you win, the eight get up again'], fight: { foe: 'the-pack', name: 'Those Who Followed You', lvl: -2, terms: { extraBody: -30 }, yield: [['measure', -8, 'they stayed at the spring']] } },
        { say: 'Leave them there', does: ['You lose [8] men'], fx: [['measure', -8, 'they stayed at the spring']] },
        { say: 'Pay them to walk', does: ['You pay [12] coin', 'You lose [1] man, who takes the coin and stays'], fx: [['coin', -12], ['measure', -1, 'he stayed at the spring']] },
      ] },
    { id: 'honey', when: 'road', any: true, goal: 'The men have found beehives.',
      passage: { text: 'A small dose produced a condition not unlike violent drunkenness, a large one an attack very like a fit of madness, and some dropped down, apparently at death’s door. So they lay, hundreds of them, as if there had been a great defeat. But the next day none had died, and on the third or fourth day they got on their legs again.',
        original: 'A small dose produced a condition not unlike violent drunkenness, a large one an attack very like a fit of madness, and some dropped down, apparently at death\'s door. So they lay, hundreds of them, as if there had been a great defeat, a prey to the cruellest despondency. But the next day, none had died … and on the third or fourth day got on their legs again', source: MARCH },
      choices: [
        { say: 'Let them eat', does: ['You heal [8] Health', 'You lose [2] Nerve', 'You lose [1] man'], fx: [['heal', 8], ['nerve', -2], ['measure', -1, 'the honey']] },
        { say: 'Beat them away from it', does: ['You lose [3] Health', 'You gain [2] Nerve'], fx: [['body', -3], ['nerve', 2]] },
      ] },
    { id: 'fires', when: 'camp', any: true, goal: 'Those who came first have fires. Those who came late are asked to pay to sit there.',
      passage: { text: 'Those who had arrived a good while and had kindled fires were not for allowing the late-comers near them, unless they would in return give a share of their corn, or of any other food they might have.',
        original: 'Accordingly those who had arrived a good while and had kindled fires were not for allowing these late-comers near the fires, unless they would in return give a share of their corn or of any other victuals they might have.', source: MARCH },
      choices: [
        { say: 'Order them to move over', does: ['You lose [2] Nerve', '[2] men come back who had been lost'], fx: [['nerve', -2], ['measure', 2, 'they saw the fires']] },
        { say: 'Take your share of the corn', does: ['You heal [5] Health', 'You lose [2] men'], fx: [['heal', 5], ['measure', -2, 'they sat too far from the fire']] },
      ] },
    { id: 'tracks', when: 'road', goal: 'You find the track of one horse in the snow. Somebody rode here two days ago, and did not stop.', choices: [
      { say: 'Follow it for an hour', does: ['You lose [2] men', 'One wrong answer to who led you here is ruled out'], fx: [['measure', -2, 'an hour in the wrong direction'], ['clue']], out: { guide: 'nobody', captain: 'guide', nobody: 'captain' } },
      { say: 'Keep to the road', does: ['Nothing changes'] },
    ] },
  ],
  ends: {
    home: { when: 'measure>=20', title: 'You brought them home', name: 'Rearguard', rule: 'You can lead [1] more follower, and you are attacked less often in camp.', life: 'Brought forty men through the winter, and most of them lived.',
      changes: ['You gain the trait **Rearguard**: you can lead [1] more follower', 'Their families give you [15] coin'], fx: [['trait', 'rearguard'], ['coin', 15]] },
    few: { when: 'measure<20', title: 'A few came home', name: 'Kept in Motion', rule: '**On Your Feet** gives more Guard for each card you have played this round.', life: 'Brought forty men through the winter, and most of them are still there.',
      changes: ['You gain the trait **Kept in Motion** and its card **On Your Feet**', '**On Your Feet**: gain [5] Guard, and [3] more for each card you have already played'], fx: [['trait', 'kept-in-motion']] },
    ahead: { when: 'named', title: 'You came home without them', name: 'Came Home First', rule: 'One of the men will find you.', life: 'Came home from the war before the others.',
      changes: ['Later in this run, one of the men finds you'], fx: [['later', 'one-of-them', [6, 10]]] },
  },
  after: {
    'one-of-them': { must: true, goal: 'One of the forty has found you. He has no toes left, and he walked all the way.', choices: [
      { say: 'Fight', does: ['You fight **The One Who Walked**'], fight: { foe: 'lostsoldier', name: 'The One Who Walked', lvl: 1 } },
      { say: 'Give him your purse', does: ['You pay [30] coin', 'He counts it, and sits down'], fx: [['coin', -30]] },
    ] },
  },
};
