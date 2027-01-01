// An Ordeal for everybody: "The wall falls every night". After The Building of Skadra, a Serbian song, in Servian Popular Poetry by John Bowring, 1827, Project Gutenberg 39028.
// The form is told in README.md beside this file.
const BOWRING = 'The Building of Skadra, in Servian Popular Poetry by John Bowring, 1827, Project Gutenberg 39028';
const LATE = { to: 'end:inside', said: 'The wall is closed. You were too late, and the fight pays nothing.' };
// the builders eat first, and then they build: she is inside after so many rounds
const race = (foe, name, more) => Object.assign({ foe, name, last: true, terms: { leaveAfter: 4, name: 'The wall rises', rule: 'The builders wall her in while you fight. If the enemy still stands after round [{rounds}], she is inside.', what: 'rule of this fight' }, each: { per: 'measure', term: 'leaveAfter', n: 1 }, late: LATE, win: [['flag', 'stands']] }, more);
const TIME = 'You have [4] rounds, and [1] more for each loaf in the basket', SLOW = 'If that is not enough, they wall her in';
const EMPTY = { say: 'Turn the basket over', if: 'measure=0', does: ['It is empty. Nobody has brought them bread, so nobody is walled in'], fx: [['flag', 'empty']], to: 'end' };
const SILENT = { say: 'Say nothing', does: ['The builders pay you [32] coin', 'Your Ordeal ends: “She is in the wall”'], fx: [['coin', 32]], to: 'end:inside' };
module.exports = {
  id: 'the-wall-that-falls', kind: 'decline', title: 'The wall falls every night', asks: 'A wall falls every night, until somebody is built into it. She walks beside you.', art: 'ordeal-the-wall-that-falls|gate-in-the-rain',
  cast: {
    wall: { place: 'town', days: [6, 10] },
  },
  truth: { ask: 'Why does the wall fall?', of: { vila: 'A Vila, a spirit of the hill, tears it down before dawn.', grave: 'It stands on a grave, and the dead man turns over.', brother: 'The eldest of the three builders has it pulled down, for the wages.' } },
  measure: { form: 'store', name: 'Loaves in her basket', unit: 'loaf', units: 'loaves', from: 7, most: 10 },
  facts: ['The builders have sworn to wall in whoever brings them bread. Jelva does not believe you.', { if: 'measure>0', say: 'There are [{measure}] loaves in her basket.' }, { if: 'measure=0', say: 'Her basket is empty. She has no bread to bring.' }],
  rules: [
    { on: 'camp', if: 'measure>0', fx: [['measure', -1, 'eaten at the fire'], ['heal', 2]], say: 'After each camp you both eat [1] of her loaves, and you heal [2] more Health.' },
    { on: 'town', if: 'measure>0', fx: [['measure', -1, 'given away in {here}']], say: 'In each town or village she gives [1] loaf away.', g: { say: 'At each market, keeper, and job she gives [1] loaf away.' } },
    { say: 'If you learn why the wall falls before you reach {wall}, you draw [2] more cards at the start of the last fight.' },
  ],
  first: 'wall',
  steps: {
    wall: { goal: 'Walk to {wall} with Jelva. She brings bread to her husband, who builds a wall there.', at: 'wall', tells: true, next: { vila: 'vila', grave: 'grave', brother: 'brother' },
      passage: { text: 'Whatever the workmen had raised at evening, the Vila tore down before dawn of morning. “Vainly do you seek to fix the wall’s foundations. You are three brothers, and each has a faithful wife at home. Her who comes tomorrow, her who brings the food to the workmen, wall her in. So shall the foundations stand firmly.”',
        original: 'Whatsoe’er at eve had raised the workmen Did the Vila raze ere dawn of morning. … Vainly seek’st to fix the wall’s foundations … Ye are three brothers: Each a faithful wife at home possesses:— Her who comes to-morrow to Bojana, Her who brings the rations to the workmen— Her immure within the wall’s foundations:— So shall the foundations fix them firmly', source: BOWRING } },
    vila: { goal: 'A Vila stands on the wall and waits for whoever brings the bread. The builders have the stones ready.', at: 'wall',
      passage: { text: 'But the young wife smiles, and thinks it all a laughing jest. No fear overcame her. Gathering round her, the three hundred workmen pile the stones and pile the beams about her. They have now walled her in to the girdle. Higher rose the walls and beams, and higher. Then she first saw the fate prepared for her.',
        original: 'But the young-espoused one smiles, and deems it All a laughing jest,—no fear o’ercame her. Gathering round her, the three hundred workmen Pile the stones and pile the beams about her. They have now immured her to the girdle. Higher rose the walls and beams, and higher; Then the wretch first saw the fate prepared her', source: BOWRING },
      choices: [{ say: 'Climb up to the Vila', does: ['You fight **The Vila on the Wall**', TIME, SLOW], fight: race('hildeth', 'The Vila on the Wall', { lvl: 1 }), to: 'end' }, EMPTY, SILENT] },
    grave: { goal: 'Under the lowest stone lies a hand with rings on it. The builders see it, and still take hold of Jelva.', at: 'wall',
      choices: [{ say: 'Go down to the dead man', does: ['You fight **The Dead Man Under the Wall**', TIME, SLOW], fight: race('wight', 'The Dead Man Under the Wall', { lvl: 1 }), to: 'end' }, EMPTY, SILENT] },
    brother: { goal: 'The eldest builder is paid by the day. His own wife stayed at home today, because he warned her.', at: 'wall',
      passage: { text: 'First he trampled on his oath, whispering to his wife the awful secret: “Shelter yourself, my faithful wife! Go not tomorrow! Bring not to the workmen food tomorrow! Else, my fair, it will cost you your early life, and beneath the walls they will wall you in.”',
        original: 'First, Vukashin on his oath he trampled, Whisp’ring to his wife the awful secret: “Shelter thee! my faithful wife! be shelter’d! Go not thou to-morrow to Bojana! Bring not to the workmen food to-morrow! Else, my fair! thy early life ’twill cost thee: And beneath the walls they will immure thee!”', source: BOWRING },
      choices: [{ say: 'Say it in front of the others', does: ['You fight **The Eldest Builder**', TIME, SLOW], fight: race('captain', 'The Eldest Builder', { lvl: 0 }), to: 'end' }, EMPTY, SILENT] },
  },
  beats: [
    { id: 'laughs', when: 'camp', always: true, goal: 'Jelva breaks the bread and asks why you look at her like that.', choices: [
      { say: 'Tell her what they have sworn', does: ['She laughs, and then she thinks about it. You lose [2] Nerve', 'One wrong answer to why the wall falls is ruled out'], fx: [['nerve', -2], ['clue']], out: { vila: 'brother', grave: 'vila', brother: 'grave' } },
      { say: 'Eat as much as you can', does: ['You lose [2] loaves', 'You heal [4] Health'], fx: [['measure', -2, 'eaten in one night'], ['heal', 4]] },
      { say: 'Say that you are tired', does: ['You heal [2] Health'], fx: [['heal', 2]] },
    ] },
    { id: 'children', when: 'town', always: true, goal: 'Children in {here} stand around the basket, and none of them says anything.', choices: [
      { say: 'Let her give them bread', does: ['You lose [2] loaves', 'You gain [2] Nerve'], fx: [['measure', -2, 'given to children in {here}'], ['nerve', 2]] },
      { say: 'Fill her basket at the baker’s', does: ['You pay [8] coin', 'You gain [3] loaves'], fx: [['coin', -8], ['measure', 3, 'bought in {here}']] },
      { say: 'Take her by the arm', does: ['You lose [1] Nerve'], fx: [['nerve', -1]] },
    ] },
    { id: 'sisters', when: 'road', goal: 'The wives of the other two builders wash linen in a stream. They stop when they see who carries the bread.',
      passage: { text: 'One is bringing her snow-bleached linen, yet once more in summer sun to bleach it. She comes on to the meadows. There she stops, and comes not one step farther. The second, with a red clay pitcher, fills it at the stream. There she talks with other women, and lingers, and comes not one step farther.',
        original: 'One is bringing up her snow-bleach’d linen, Yet once more in summer sun to bleach it. See! she comes on to the bleaching meadows; There she stops—she comes not one step farther. Lo! the second, with a red-clay pitcher; Lo! she comes—she fills it at the streamlet; There she talks with other women—lingers— Yes! she lingers—comes not one step farther.', source: BOWRING },
      choices: [
        { say: 'Throw her linen into the mud', does: ['You lose [1] Nerve', 'One wrong answer to why the wall falls is ruled out'], fx: [['nerve', -1], ['clue']], out: { vila: 'grave', grave: 'brother', brother: 'vila' } },
        { say: 'Sell them the bread', does: ['You lose [2] loaves', 'They pay [12] coin to be rid of you'], fx: [['sell', 2, 6, 'sold to the other wives']] },
      ] },
    { id: 'digger', when: 'night', goal: 'An old man at your fire dug the first trench for the wall. He smells the bread.', choices: [
      { say: 'Give him a loaf', does: ['You lose [1] loaf', 'One wrong answer to why the wall falls is ruled out'], fx: [['measure', -1, 'given to a digger'], ['clue']], out: { vila: 'grave', grave: 'brother', brother: 'grave' } },
      { say: 'Let him have the fire', does: ['You lose [3] Health', 'You gain [1] Nerve'], fx: [['body', -3], ['nerve', 1]] },
      { say: 'Send him on', does: ['Nothing changes'] },
    ] },
    { id: 'stream', when: 'road', any: true, goal: 'Jelva slips on wet stones. The basket goes down the stream, and she goes after it.', choices: [
      { say: 'Hold her, not the basket', does: ['You lose [3] loaves'], fx: [['measure', -3, 'gone down a stream']] },
      { say: 'Get both of them out', does: ['You lose [5] Health'], fx: [['body', -5]] },
    ] },
    { id: 'cradle', when: 'camp', any: true, goal: 'She has a child of three weeks at home. She has begun to count the days until she is back with him.', choices: [
      { say: 'Walk through the night', does: ['You lose [5] Health', 'You gain [3] Nerve'], fx: [['body', -5], ['nerve', 3]] },
      { say: 'Buy goat’s milk from a herd', does: ['You pay [4] coin', 'You heal [6] Health'], fx: [['coin', -4], ['heal', 6]] },
      { say: 'Say nothing', does: ['You lose [1] Nerve'], fx: [['nerve', -1]] },
    ] },
  ],
  ends: {
    stands: { when: 'flag:stands', title: 'It stands without her', name: 'The Wall Stands', rule: '**A Little Window** gives you Guard, and shows you what the enemy will do next.', life: 'Found out why the wall of {wall} fell every night. It has stood since.',
      changes: ['You gain the trait **The Wall Stands** and its card **A Little Window**', '{wall} pays you [28] coin'], fx: [['trait', 'q4-the-wall-stands'], ['coin', 28]] },
    falls: { when: '!flag:stands', title: 'It falls again tonight', name: 'The Empty Basket', rule: 'Jelva walks with you. Each night in camp heals [1] more Health.', life: 'Brought Jelva to {wall} with an empty basket, and home again alive.',
      changes: ['Jelva follows you, if you have room for her, with her card **Bread in the Basket**', 'You gain the trait **The Empty Basket**: each night in camp heals [1] more Health', 'The wall of {wall} still falls every night'], fx: [['follower', 'q4-jelva'], ['trait', 'q4-empty-basket']] },
    inside: { when: 'named', title: 'She is in the wall', name: 'She Laughed at First', rule: '**What the Wall Holds** gives you Guard in every round, until you attack.', life: 'Knew what the builders of {wall} had sworn, and walked there with Jelva.',
      passage: { text: '“Leave for these mine eyes a little window, that these eyes may see our own white dwelling.” So they built the heavy wall about her. Then her voice grew feeble, then was silent.', original: '“Neimar Rado! in God’s name, my brother! Leave for these mine eyes a little window, That these eyes may see our own white dwelling … So they built the heavy wall about her … Then her voice grew feeble—then was silent', source: BOWRING },
      changes: ['You gain the trait **She Laughed at First** and its card **What the Wall Holds**', '**Guilt** is added to your deck, and nothing removes it'], fx: [['trait', 'q4-she-laughed-first']] },
  },
};
