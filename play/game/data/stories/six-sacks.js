// An Ordeal for everybody: "Six sacks" (design/world/living/DRIVES.md, section 6.2). The form is told in README.md beside this file.
// The passages are after the Chronicle of Novgorod (translated by Robert Michell and Nevill Forbes, 1914), the famines of the years 1128 and 1230.
const SOLD = { does: ['You gain [8] coin for each sack', 'Your Ordeal ends: “Sold”'], fx: [['sell', 'all', 8, 'sold to Bastane']], to: 'end:sold' };
const store = (win, less, does) => ({ goal: 'Go to {store} and win the fight at Bastane’s store.', at: 'store', choices: [
  { say: 'Fight', does: ['You fight **Bastane the Reasonable**'].concat(does), fight: { foe: 'h-bastane', win: [['measure', win, 'taken in {store}']], yield: less ? [['measure', less, 'taken in {store}']] : null }, to: 'round' },
  { say: 'Go on without it', does: ['You get no grain here'], to: 'round' }] });
module.exports = {
  id: 'six-sacks', kind: 'decline', again: true, title: 'Six sacks', asks: 'Bring grain to three villages where the harvest failed.', art: 'ordeal-six-sacks|the-mule-at-the-mill', needs: { trouble: ['harvest'] },
  cast: {
    a: { place: 'village', days: [2, 4] },
    b: { place: 'village', days: [2, 6], apart: 2 },
    c: { place: 'village', days: [3, 7], apart: 2 },
    d: { place: 'village', days: [2, 6], from: 'a', apart: 1 },
    store: { place: 'town', days: [2, 5], from: 'a' },
  },
  truth: { ask: 'What is wrong with the grain?', of: { nothing: 'Nothing. There is only too little of it.', blighted: 'It is blighted.', stolen: 'It was stolen from {d}.' } },
  measure: { form: 'store', name: 'Sacks of grain', unit: 'sack', from: 6, most: 9 },
  facts: ['You have [{measure}] sacks of grain.', 'A village needs [3] sacks. A village that gets fewer is abandoned.'],
  rules: [
    { days: 1, say: 'Each road takes [1] day more.', g: { terms: { foeGuard: 3 }, say: 'The cart is slow, and everybody hears it. Except in the last fight, each enemy starts with [3] Guard.' } },
    { on: 'camp', if: '!watch', fx: [['measure', -1, 'stolen in {here}']], say: 'When you camp, [1] sack is stolen, unless a follower keeps watch.', g: { say: 'When you camp, [1] sack is stolen, unless somebody keeps watch.' } },
    { on: 'yield', fx: [['measure', -2, 'lost when you yielded']], say: 'When you yield in a fight, you lose [2] sacks.' },
    { say: 'If you learn what is wrong before you reach the first village, you draw [2] more cards at the start of the last fight.' },
  ],
  round: { at: ['a', 'b', 'c'], more: ['d'], need: 3 },
  first: 'cart',
  steps: {
    cart: { goal: 'Bring the grain to {a}, {b}, or {c}.', at: ['a', 'b', 'c'], tells: true, next: { nothing: 'short', blighted: 'burn', stolen: 'claimed' },
      passage: { text: 'This year was cruel. The people ate the leaves of the lime tree, birch bark, and pounded wood mixed with husks and straw. Some ate buttercups, moss, and horse flesh. Many dropped down from hunger, and their corpses lay in the streets, in the market place, and on the roads.',
        original: 'This year it was cruel; one osminka of rye cost a grivna; the people ate lime tree leaves, birch bark, pounded wood pulp mixed with husks and straw; some ate buttercups, moss, horse flesh; and thus many dropping down from hunger, their corpses were in the streets, in the market place, and on the roads, and everywhere.', source: 'The Chronicle of Novgorod, translated by Robert Michell and Nevill Forbes, 1914, the year 1128' } },
    short: { goal: 'Nothing is wrong with the grain, but it is enough for only two of the three villages.', at: ['a', 'b', 'c'], choices: [
      { say: 'Leave 2 sacks here', does: ['{here} accepts [2] sacks instead of [3]', 'Then bring grain to the other villages'], fx: [['give', 2, 2]], to: 'round' },
      { say: 'Get more grain', does: ['Go to {store}, {store.days} away, and win a fight there', 'Then you gain [3] sacks'], to: 'store3' },
      Object.assign({ say: 'Sell it to Bastane' }, SOLD),
    ] },
    burn: { goal: 'The grain is blighted. Whoever eats it falls ill.', at: ['a', 'b', 'c'], choices: [
      { say: 'Burn it and take clean grain', does: ['You lose all your sacks', 'Go to {store}, {store.days} away, and win a fight there', 'Then you gain [6] sacks, or [3] if you yield'], fx: [['measure', 'all', 'burned in {here}']], to: 'store6' },
      { say: 'Burn it and buy clean grain', does: ['You lose all your sacks', 'You pay [48] coin', 'You gain [6] sacks'], fx: [['measure', 'all', 'burned in {here}'], ['coin', -48], ['measure', 6, 'bought from Bastane']], to: 'round' },
      Object.assign({ say: 'Sell it to Bastane' }, SOLD),
    ] },
    claimed: { goal: 'The grain was stolen from {d}, and its people want it back.', at: ['a', 'b', 'c'], choices: [
      { say: 'Give them 3 sacks', does: ['You lose [3] sacks', '{d} has enough', 'Then bring the rest to the other villages'], fx: [['flag', 'more'], ['give', 3, null, 'd']], to: 'round' },
      { say: 'Get more grain for all', does: ['{d} is a fourth village on your list', 'Go to {store}, {store.days} away, and win a fight there', 'Then you gain [3] sacks'], fx: [['flag', 'more']], to: 'store3' },
      { say: 'Give them nothing', does: ['**Guilt** is added to your deck', '{d} is abandoned', 'Then bring the grain to the other villages'], fx: [['burden', 'guilt'], ['flag', 'more'], ['give', 0, null, 'd']], to: 'round' },
    ] },
    store3: store(3, 0, ['If you win, you gain [3] sacks']),
    store6: store(6, 3, ['If you win, you gain [6] sacks', 'If you yield, you gain [3] sacks']),
    round: { goal: 'Bring [3] sacks of grain to each village.', each: true, next: 'least', choices: [
      { say: 'Give 3 sacks', does: ['{here} has enough'], fx: [['give', 3]] },
      { say: 'Give 2 sacks and 10 coin', if: 'at=a', does: ['You pay [10] coin', '{here} has enough'], fx: [['give', 2, 2], ['coin', -10]] },
      { say: 'Give 2 sacks and your own food', if: 'at=b', does: ['You lose [6] Health', '{here} has enough'], fx: [['give', 2, 2], ['body', -6]] },
      { say: 'Give 2 sacks and work for a night', if: 'at=c', does: ['You lose [2] Nerve', '{here} has enough'], fx: [['give', 2, 2], ['nerve', -2]] },
      { say: 'Give 2 sacks and 8 coin', if: 'at=d', does: ['You pay [8] coin', '{here} has enough'], fx: [['give', 2, 2], ['coin', -8]] },
      { say: 'Give nothing', does: ['{here} is abandoned'], fx: [['give', 0]] },
    ] },
    least: { goal: 'Go to {least} and win the fight against the Famine.', at: 'least',
      passage: { text: 'Brother had no sympathy with brother, nor father with son, nor mother with daughter, and no neighbour would break bread with a neighbour. In the streets people were unkind to one another. At home there was anguish, to see children crying for bread and others dying. Fathers and mothers gave away their children to merchants for bread.',
        original: 'Brother had no sympathy with brother, nor father with son, nor mother with daughter, nor would neighbour break bread with neighbour. There was no kindness among us, but misery and unhappiness; in the streets unkindness one to another, at home anguish, seeing children crying for bread and others dying … Fathers and mothers gave away their children into servitude to merchants for bread.', source: 'The Chronicle of Novgorod, translated by Robert Michell and Nevill Forbes, 1914, the year 1230' },
      choices: [
      { say: 'Fight', does: ['You fight **The Famine**', 'It has [8] more Health for each village that got too little'], fight: { foe: 'famine', last: true, lvl: -3, terms: { extraBody: -12 }, each: { per: 'lost', term: 'extraBody', n: 8 } }, to: 'end' },
    ] },
  },
  beats: [
    { id: 'horse', when: 'night', always: true, goal: 'You can test the grain on the horse.', choices: [
      { say: 'Give the horse a handful', does: ['You lose [3] Health', 'One wrong answer about the grain is ruled out'], fx: [['body', -3], ['clue']], out: { nothing: 'blighted', blighted: 'nothing', stolen: 'blighted' } },
      { say: 'Let it graze', does: ['You heal [3] Health'], fx: [['heal', 3]] },
      { say: 'Look at the knots', if: 'hero:executioner', does: ['One wrong answer about the grain is ruled out'], fx: [['clue']], out: { nothing: 'stolen', blighted: 'nothing', stolen: 'nothing' } },
      { say: 'Set a watch', if: 'hero:sergeant', does: ['Nothing is stolen from your camp while this Ordeal lasts'], fx: [['flag', 'watch']] },
    ] },
    { id: 'bastane', when: 'half', always: true, if: 'measure>=1', goal: 'Bastane the Reasonable buys grain for the garrison.', choices: [
      { say: 'Sell him 1 sack', if: '!hero:sellsword', does: ['You lose [1] sack', 'You gain [8] coin'], fx: [['sell', 1, 8, 'sold to Bastane']] },
      { say: 'Sell him 1 sack at a better price', if: 'hero:sellsword', does: ['You lose [1] sack', 'You gain [14] coin'], fx: [['sell', 1, 14, 'sold to Bastane']] },
      Object.assign({ say: 'Sell him all of it' }, SOLD),
      { say: 'Refuse', does: ['Nothing changes'] },
    ] },
    { id: 'mark', when: 'road', goal: 'A pedlar knows the mark on the sacks.', choices: [
      { say: 'Ask him about it', does: ['You pay [3] coin', 'One wrong answer about the grain is ruled out'], fx: [['coin', -3], ['clue']], out: { nothing: 'stolen', blighted: 'stolen', stolen: 'nothing' } },
      { say: 'Do not ask', does: ['Nothing changes'] },
      { say: 'Remember where you saw it', if: 'hero:boundswalker', does: ['One wrong answer about the grain is ruled out'], fx: [['clue']], out: { nothing: 'stolen', blighted: 'stolen', stolen: 'nothing' } },
    ] },
    { id: 'miller', when: 'town', goal: 'A miller offers to test the grain.', choices: [
      { say: 'Pay him', does: ['You pay [3] coin', 'One wrong answer about the grain is ruled out'], fx: [['coin', -3], ['clue']], out: { nothing: 'stolen', blighted: 'stolen', stolen: 'nothing' } },
      { say: 'Refuse', does: ['Nothing changes'] },
    ] },
    { id: 'watcher', when: 'camp', any: true, if: '!watch', goal: 'An old woman offers to guard your camp.', choices: [
      { say: 'Pay her', does: ['You pay [6] coin', 'Nothing more is stolen from your camp while this Ordeal lasts'], fx: [['coin', -6], ['flag', 'watch']] },
      { say: 'Refuse', does: ['Nothing changes'] },
    ] },
  ],
  ends: {
    fed: { when: 'lost=0', title: 'All of them have enough', name: 'Ate Last', rule: 'Maximum Health [-3]. You can lead [1] more follower.', life: 'Brought grain to every village on the list.',
      changes: ['In each village you gave enough, you eat and rest for nothing', 'You gain the trait **Ate Last**: maximum Health [-3], and you can lead [1] more follower'], fx: [['trait', 'ate-last']], g: { changes: ['For each village that got enough, one of your next camps heals all your Health', 'You gain the trait **Ate Last**: maximum Health [-3], and you can lead [1] more follower'] } },
    some: { when: 'lost>=1', title: 'Not enough for all', name: 'Short Rations', rule: 'Each night in camp heals [2] more Health.', life: 'Brought grain to the villages, and it was not enough for all.',
      changes: ['In each village you gave enough, you eat and rest for nothing', 'Each village that got too little is abandoned. Its people may attack you there', 'You gain the trait **Short Rations**: each night in camp heals [2] more Health'], fx: [['trait', 'short-rations']], g: { changes: ['For each village that got enough, one of your next camps heals all your Health', 'People from a village that got too little come for you in the next stretch', 'You gain the trait **Short Rations**: each night in camp heals [2] more Health'] } },
    sold: { when: 'named', none: true, title: 'Sold', name: 'Sold', rule: 'The villages of {a.land} are shut to you.', life: 'Sold the grain that three villages needed.',
      changes: ['The villages on your list are abandoned', 'The villages of {a.land} are shut to you for the rest of the run'], fx: [['shut', 'a']], g: { rule: 'At the next market, only one of them trades with you.', changes: ['The villages on your list are abandoned', 'At the next market, only one of them trades with you'] } },
  },
  after: {
    gone: { must: true, goal: 'The people of {here} blame you for the grain that did not come.', choices: [
      { say: 'Fight', does: ['You fight **The People of {here}**'], fight: { foe: 'levy', name: 'The People of {here}' } },
      { say: 'Pay them', does: ['You pay [12] coin'], fx: [['coin', -12]] },
    ] },
  },
};
