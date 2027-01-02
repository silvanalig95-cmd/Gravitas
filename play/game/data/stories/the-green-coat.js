// An Ordeal: "The green coat". An opening of the sergeant, the deserter, the executioner, the penitent, and the drover, and later for everybody.
// After Bearskin, in Grimms' Household Tales, translated by Margaret Hunt, 1884, number 101, Project Gutenberg 5314. The form is told in README.md beside this file.
const GRIMM = 'Bearskin, in Grimms’ Fairy Tales, translated by Margaret Hunt, 1884, number 101, Project Gutenberg 5314';
const WASH = { say: 'Tell him to wash you first', does: ['You fight **The Man in the Green Coat**', 'He has [5] less Health for each person who prays for you'], fight: { foe: 'creditor', name: 'The Man in the Green Coat', last: true, lvl: 0, each: { per: 'measure', term: 'extraBody', n: -5 } }, to: 'end' };
const KEEP = { say: 'Ask him if you can keep the coat', does: ['He is very pleased', 'Your Ordeal ends: “You still wear it”'], to: 'end:pocket' };
module.exports = {
  id: 'the-green-coat', kind: 'opening', hero: ['sergeant', 'deserter', 'executioner', 'penitent', 'drover', 'tallyman' /* EXPANSION 5c */, 'stillmaid' /* EXPANSION 5b */], later: 'run', title: 'The green coat', asks: 'A stranger’s coat has money in its pocket. Wear it to the end, and you are free.', art: 'ordeal-the-green-coat|gallows-hill',
  cast: {
    house: { place: 'town', days: [2, 5] },
    oak: { place: 'shrine', days: [4, 8] },
  },
  truth: { ask: 'Whose soul is he waiting for?', of: { yours: 'Yours. Whoever wears the coat long enough wants to keep it.', sisters: 'The two sisters of the woman who promised to wait for you.', debtor: 'The old man in {house} and his landlord. Both of them took money out of the coat.' } },
  measure: { form: 'store', name: 'People who pray for you', unit: 'person', units: 'people', from: 0, most: 8 },
  facts: [{ if: 'measure>0', say: 'People who pray that you live: [{measure}]. You gave them money.' }, { if: 'measure=0', say: 'Nobody prays for you yet. People do, if you give them money.' }],
  rules: [
    { on: 'town', if: 'coin<15', fx: [['coin', 14]], say: 'If you have less than [15] coin when you come to a town or village, you find [14] coin in the pocket.', g: { say: 'If you have less than [15] coin when you come to a market, a keeper, or a job, you find [14] coin in the pocket.' } },
    { on: 'camp', fx: [['body', -3]], say: 'You may not wash, and you may not sleep in a bed. Each night in camp costs you [3] Health.' },
    { terms: { fear: 5 }, say: 'Whoever sees you is afraid. In each fight before the last one, the enemy starts with [5] Fear.' },
    { say: 'If you learn whose soul he is waiting for before you reach {oak}, you draw [2] more cards at the start of the last fight.' },
  ],
  first: 'house',
  steps: {
    house: { goal: 'A stranger gave you his green coat. Wear it unwashed until you meet him in {oak}. First find a bed in {house}.', at: 'house',
      passage: { text: 'A strange man stood before him, who wore a green coat and looked right stately, but had a hideous cloven foot. “For the next seven years you shall neither wash yourself, nor comb your beard, nor your hair, nor cut your nails. I will give you a coat, which during this time you must wear. If you die, you are mine. If you remain alive, you are free, and rich to boot.”',
        original: 'a strange man stood before him, who wore a green coat and looked right stately, but had a hideous cloven foot. … “thou shalt for the next seven years neither wash thyself, nor comb thy beard, nor thy hair, nor cut thy nails, nor say one paternoster. I will give thee a coat and a cloak, which during this time thou must wear. If thou diest during these seven years, thou art mine; if thou remainest alive, thou art free, and rich to boot …”', source: GRIMM },
      next: 'bed' },
    bed: { goal: 'You sleep in the stable in {house}. An old man weeps next door. He has debts, and three daughters.', at: 'house',
      choices: [
        { say: 'Pay everything he owes', does: ['You pay [22] coin', '[3] people more pray for you, and his youngest daughter takes half of your ring', 'Go on to {oak}'], fx: [['coin', -22], ['measure', 3, 'an old man in {house} and his daughter'], ['flag', 'ring']], to: 'oak' },
        { say: 'Give him what he needs tonight', does: ['You pay [8] coin', '[1] person more prays for you', 'Go on to {oak}'], fx: [['coin', -8], ['measure', 1, 'an old man in {house}']], to: 'oak' },
        { say: 'Sleep in the straw', does: ['You heal [4] Health', 'Go on to {oak}'], fx: [['heal', 4]], to: 'oak' },
      ] },
    oak: { goal: 'Wear the coat until you reach the ring of oaks in {oak}, where he waits. Give his money away on the road.', at: 'oak', tells: true, next: { yours: 'yours', sisters: 'sisters', debtor: 'debtor' },
      passage: { text: 'Whosoever saw him, ran away, but as he everywhere gave the poor money to pray that he might not die during the seven years, and as he paid well for everything, he still always found shelter.',
        original: 'Whosoever saw him, ran away, but as he everywhere gave the poor money to pray that he might not die during the seven years, and as he paid well for everything he still always found shelter.', source: GRIMM } },
    yours: { goal: 'The man in green looks you over. He says that nobody has ever worn it so well, and that seven years are short.', at: 'oak',
      passage: { text: 'The wind whistled, and the Devil stood before him and looked angrily at him. Then he threw Bearskin his old coat, and asked for his own green one back. “We have not got so far as that yet,” answered Bearskin, “you must first make me clean.”',
        original: 'the wind whistled, and the Devil stood before him and looked angrily at him; then he threw Bearskin his old coat, and asked for his own green one back. “We have not got so far as that yet,” answered Bearskin, “thou must first make me clean.”', source: GRIMM },
      choices: [WASH, { say: 'Let him hear who prays for you', if: 'measure>=6', does: ['[6] people or more are too many for him. He fetches water and washes you himself'], to: 'end' }, KEEP] },
    sisters: { goal: 'The man in green does not look at you. Two women in red dresses come up the road, to see how you die.', at: 'oak', choices: [
      WASH, { say: 'Take off the coat, and step aside', does: ['He pays you [40] coin. He takes both of them', 'Your Ordeal ends: “He got two for one”'], fx: [['coin', 40]], to: 'end:two' }, KEEP] },
    debtor: { goal: 'The man in green holds up a paper with two names. Both men took your money, and neither read the paper.', at: 'oak', choices: [
      WASH, { say: 'Let him have the two', does: ['He pays you [40] coin', 'Your Ordeal ends: “He got two for one”'], fx: [['coin', 40]], to: 'end:two' }, KEEP] },
  },
  beats: [
    { id: 'beggars', when: 'town', always: true, any: true, goal: 'Beggars sit at the gate of {here}. They are the only ones who do not move away from you.', choices: [
      { say: 'Give to every one of them', does: ['You pay [14] coin', '[2] people more pray for you'], fx: [['coin', -14], ['measure', 2, 'beggars in {here}']] },
      { say: 'Give to the first one', does: ['You pay [6] coin', '[1] person more prays for you'], fx: [['coin', -6], ['measure', 1, 'a beggar in {here}']] },
      { say: 'Put your hand in the pocket', does: ['You gain [10] coin', 'You lose [1] Nerve. It was warm inside'], fx: [['coin', 10], ['nerve', -1]] },
    ] },
    { id: 'pool', when: 'camp', always: true, goal: 'You see your face in a pool. You do not know it, and there is clean water in front of you.',
      passage: { text: 'His hair covered nearly the whole of his face, his beard was like a piece of coarse felt, his fingers had claws, and his face was so covered with dirt that if cress had been sown on it, it would have come up.',
        original: 'His hair covered nearly the whole of his face, his beard was like a piece of coarse felt, his fingers had claws, and his face was so covered with dirt that if cress had been sown on it, it would have come up.', source: GRIMM },
      choices: [
        { say: 'Wash your hands, only once', does: ['You heal [6] Health', 'He sees it. The last enemy is [1] level higher'], fx: [['heal', 6], ['harder', 1]] },
        { say: 'Hang the coat up and watch it', does: ['It talks in its sleep. You lose [2] Nerve', 'One wrong answer to whose soul he is waiting for is ruled out'], fx: [['nerve', -2], ['clue']], out: { yours: 'debtor', sisters: 'yours', debtor: 'sisters' } },
        { say: 'Lie down on the other side', does: ['You lose [1] Nerve'], fx: [['nerve', -1]] },
      ] },
    { id: 'priest', when: 'road', goal: 'A priest crosses himself, and then he sees the coat. He has seen it before, on another man.', choices: [
      { say: 'Pay for a mass for that man', does: ['You pay [9] coin', 'One wrong answer to whose soul he is waiting for is ruled out'], fx: [['coin', -9], ['clue']], out: { yours: 'sisters', sisters: 'debtor', debtor: 'yours' } },
      { say: 'Ask him to pray for you', does: ['He is afraid to, but he does. You lose [1] Nerve', '[1] person more prays for you'], fx: [['nerve', -1], ['measure', 1, 'a priest on the road']] },
    ] },
    { id: 'soldier', when: 'road', any: true, goal: 'A discharged soldier lies under a tree. He has nothing but his boots, and he looks at your pocket.',
      passage: { text: '“I have no money,” thought he, “I have learnt no trade but that of fighting, and now that they have made peace they don’t want me any longer. So I see beforehand that I shall have to starve.”',
        original: '“I have no money,” thought he, “I have learnt no trade but that of fighting, and now that they have made peace they don’t want me any longer; so I see beforehand that I shall have to starve.”', source: GRIMM },
      choices: [
        { say: 'Fill his hat with coin', does: ['You pay [12] coin', '[1] person more prays for you', 'You gain [2] Nerve'], fx: [['coin', -12], ['measure', 1, 'a soldier without a war'], ['nerve', 2]] },
        { say: 'Take his boots', does: ['You heal [4] Health', '**Shame** is added to your deck'], fx: [['heal', 4], ['burden', 'shame']] },
        { say: 'Walk on', does: ['Nothing changes'] },
      ] },
    { id: 'cards', when: 'town', any: true, goal: 'Three men play cards in {here}. They ask you to sit down, because your money smells like any other money.', choices: [
      { say: 'Play until morning', does: ['You gain [20] coin', '[1] of the people who pray for you hears of it, and stops'], fx: [['coin', 20], ['measure', -1, 'heard that you play cards']] },
      { say: 'Watch how they hold the coins', does: ['You lose [1] Nerve', 'One wrong answer to whose soul he is waiting for is ruled out'], fx: [['nerve', -1], ['clue']], out: { yours: 'sisters', sisters: 'yours', debtor: 'yours' } },
      { say: 'Leave', does: ['Nothing changes'] },
    ] },
    { id: 'stones', when: 'near', any: true, goal: 'Children throw stones at you, and one of them cries because she thinks that you are the Devil.', choices: [
      { say: 'Sit down until they are tired', does: ['You lose [4] Health', '[1] person more prays for you'], fx: [['body', -4], ['measure', 1, 'a child who was sorry']] },
      { say: 'Growl at them', does: ['You gain [2] Nerve', 'Their fathers come. You lose [2] Health'], fx: [['nerve', 2], ['body', -2]] },
    ] },
  ],
  ends: {
    clean: { when: 'measure>=0', title: 'He had to wash you', name: 'Clean and Paid', rule: '**Half a Ring** gives you Guard, and keeps a card for the next round.', life: 'Wore a green coat to {oak}, and gave it back.',
      passage: { text: 'Whether the Devil liked it or not, he was forced to fetch water, and wash Bearskin, comb his hair, and cut his nails. After this, he looked like a brave soldier, and was much handsomer than he had ever been before.',
        original: 'Whether the Devil liked it or not, he was forced to fetch water, and wash Bearskin, comb his hair, and cut his nails. After this, he looked like a brave soldier, and was much handsomer than he had ever been before.', source: GRIMM },
      changes: ['You gain the trait **Clean and Paid** and its card **Half a Ring**', 'Each night in camp heals [1] more Health', 'You are rich to boot. You gain [30] coin'], fx: [['trait', 'q4-clean-and-paid'], ['coin', 30]] },
    two: { when: 'named', title: 'He got two for one', name: 'Two for One', rule: '**Two Souls for One** hits [2] times, and costs you [2] Health.', life: 'Wore a green coat to {oak}. Somebody else paid for it, twice.',
      changes: ['You gain the trait **Two for One** and its card **Two Souls for One**', '**Guilt** is added to your deck'], fx: [['trait', 'q4-two-for-one'], ['burden', 'guilt']] },
    pocket: { when: 'named', title: 'You still wear it', name: 'The Pocket', rule: 'Each fight you win gives [3] more coin. Enemies start with [3] Fear, and camp heals [2] less Health.', life: 'Wore a green coat to {oak}, and would not give it back.',
      changes: ['You gain the trait **The Pocket**: each fight you win gives [3] more coin', 'Each enemy starts a fight with [3] Fear', 'Each night in camp heals [2] less Health'], fx: [['trait', 'q4-the-pocket']] },
  },
};
