// An Ordeal for everybody: "The piper was not paid". After A Restitution of Decayed Intelligence by Richard Verstegan, 1605, in the print of 1628.
// The form is told in README.md beside this file.
const VERSTEGAN = 'A Restitution of Decayed Intelligence, by Richard Verstegan, 1605, chapter 3, in the print of 1628';
const PIPE = { hand: 7, maxPlays: 3, name: 'His pipe', rule: 'You draw up to [7] cards each round, and you can play no more than [3] of them.', what: 'rule of this fight' };
const FAR = { hand: 6, maxPlays: 4, name: 'A pipe, far away', rule: 'You draw up to [6] cards each round, and you can play no more than [4] of them.', what: 'rule of this fight' };
const OURS = { hand: 7, name: 'He plays for you', rule: 'You draw up to [7] cards each round.', what: 'rule of this fight' };
const FOUND = { hill: 'inhill', ford: 'inford', far: 'infar', any: 'nothill' };
// three doors, each looked behind at a price; whoever learned the answer on the way pays nothing at the right one
const AT = { hill: 'at=hill', ford: 'at=ford', far: 'at=far' }, MISS = { hill: { hill: 0, ford: 'hill', far: 'hill' }, ford: { hill: 'ford', ford: 0, far: 'ford' }, far: { hill: 'far', ford: 'far', far: 0 } };
const FIND = 'You find them, or one wrong answer is ruled out';
const look = (part, on, no) => {
  const door = (at, say, does, fx, more) => ({ say, if: AT[at] + ',!known' + (more ? ',' + more : ''), does: [does, FIND], fx: [fx, ['clue']], out: Object.assign({}, MISS[at], { [at]: part[at] }), to: on(at), at });
  return [
    ...['hill', 'ford', 'far'].map(at => ({ say: 'Go straight to them', if: `${AT[at]},known,truth=${at}`, does: ['You know where they are, and you pay nothing to find them'], to: 'in' + at, at })),
    door('hill', 'Break the hill open', 'You lose [4] Health', ['body', -4]),
    door('ford', 'Wade in and feel for them', '**Fen-Water** is added to your deck', ['burden', 'fenwater']),
    door('far', 'Buy drinks out of the purse', 'The purse has [10] coin less', ['measure', -10, 'drunk at the inn of {far}'], 'measure>=10'),
    door('far', 'Beg from door to door', '**Shame** is added to your deck', ['burden', 'shame'], 'measure<10'),   // there is always one price that you can pay, also with an empty hand
    door('far', 'Knock at every door', 'You pay [6] coin', ['coin', -6]),
  ].filter(c => c.at !== no).map(({ at, ...c }) => c);
};
const DONE = { hill: 'known,!truth=hill', ford: 'known,!truth=ford', far: 'known,!truth=far' };
const scene = (at, truth) => [
  { say: 'Pay him what was agreed', if: 'measure>=30', does: ['You give him the sealed purse', 'He leads the children home with you. Go to {home}'], fx: [['measure', 'all', 'paid to the piper'], ['flag', 'paid']], to: 'home' },
  { say: 'Pay him what was agreed', if: 'measure<30,measure>=15', does: ['The purse is not full. You give it to him, and pay [15] coin of your own', 'He leads the children home with you. Go to {home}'], fx: [['measure', 'all', 'paid to the piper'], ['coin', -15], ['flag', 'paid']], to: 'home' },
  { say: 'Pay him what was agreed', if: 'measure<15', does: ['The purse is almost empty. You pay [30] coin of your own', 'He leads the children home with you. Go to {home}'], fx: [['measure', 'all', 'paid to the piper'], ['coin', -30], ['flag', 'paid']], to: 'home' },
  Object.assign({ say: 'Take his pipe away', to: 'alone' }, truth),
  { say: 'Leave them, and keep the purse', does: ['You keep each coin that is still in the purse', 'Your Ordeal ends: “You kept the purse”'], fx: [['sell', 'all', 1, 'kept']], to: 'end:kept' },
];
module.exports = {
  id: 'the-piper-was-not-paid', kind: 'decline', title: 'The piper was not paid', asks: 'A town did not pay its piper, and its children followed him. Find them.', art: 'ordeal-the-piper-was-not-paid|crossroads-shrine',
  cast: {
    home: { place: 'town', days: [2, 5] },
    hill: { place: 'shrine', days: [2, 5] },
    ford: { place: 'village', days: [2, 5] },
    far: { place: 'town', days: [2, 6] },
  },
  truth: { ask: 'Where are the children of {home}?', of: { hill: 'They are inside the hill in {hill}. It opened for them and closed again.', ford: 'They stand in the water at {ford}, where he drowned the rats.', far: 'They are in {far}, in strange houses, under new names.' } },
  measure: { form: 'store', name: 'The piper’s wage', unit: 'coin', units: 'coin', from: 30, most: 30 },
  facts: [{ if: 'measure>0', say: 'The town gave you the wage they owe him: [{measure}] coin in a sealed purse. It is not your coin.' }],
  rules: [
    { on: 'yield', if: 'measure>0', fx: [['measure', -10, 'taken from you in a fight']], say: 'If you yield, the enemy takes [10] coin out of the purse.' },
    { if: '!flag:paid,!flag:found', terms: FAR, on: 'camp', fx: [['nerve', -1]], say: 'You hear the pipe. After each camp you lose [1] Nerve. In fights you draw up to [6] cards each round, and can play [4].' },
    { if: 'flag:paid', on: 'camp', fx: [['nerve', 2]], say: 'The children sing at the fire. After each camp you gain [2] Nerve.' },
    { say: 'If you learn where the children are before you find them, you draw [2] more cards at the start of the last fight.' },
  ],
  first: 'search',
  steps: {
    search: { goal: 'The children of {home} followed a piper out of the gate. Look for them in {hill}, at {ford}, or in {far}.', at: ['hill', 'ford', 'far'],
      passage: { text: 'The pied piper with a shrill pipe went piping through the streets, and at once the rats came all running out of the houses after him, all which he led into the river and there drowned them. Afterward he came to demand his reward, but was told that the bargain was not made with him in good earnest.',
        original: 'the pide Piper with a shrill pipe went piping through the streets , and forthwith the rats came all running out of the houses in great numbers after him; all which hee led into the riuer of Weaser and therein drowned them. … he afterward came to demand his reward … but being told that the bargain was not made with him in good earnest', source: VERSTEGAN },
      done: DONE, choices: look({ hill: 'ford', ford: 'far', far: 'hill' }, p => ({ [p]: 'in' + p, any: 'not' + p })) },
    nothill: { goal: 'The hill in {hill} is only a hill. Look for the children at {ford} or in {far}.', at: ['ford', 'far'], done: DONE, choices: look({ hill: 'ford', ford: 'far', far: 'ford' }, p => ({ hill: 'inhill', ford: p === 'ford' ? 'inford' : 'lastford', far: p === 'far' ? 'infar' : 'lastfar' }), 'hill') },
    notford: { goal: 'There are only rats in the water at {ford}. Look for the children in {hill} or in {far}.', at: ['hill', 'far'], done: DONE, choices: look({ hill: 'far', ford: 'far', far: 'hill' }, p => ({ hill: p === 'hill' ? 'inhill' : 'lasthill', ford: 'inford', far: p === 'far' ? 'infar' : 'lastfar' }), 'ford') },
    notfar: { goal: 'Nobody in {far} has seen a strange child. Look for the children in {hill} or at {ford}.', at: ['hill', 'ford'], done: DONE, choices: look({ hill: 'ford', ford: 'hill', far: 'hill' }, p => ({ hill: p === 'hill' ? 'inhill' : 'lasthill', ford: p === 'ford' ? 'inford' : 'lastford', far: 'infar' }), 'far') },
    lasthill: { goal: 'The children can only be inside the hill in {hill}. Go there.', at: 'hill', next: 'inhill' },
    lastford: { goal: 'The children can only be in the water at {ford}. Go there.', at: 'ford', next: 'inford' },
    lastfar: { goal: 'The children can only be in {far}. Go there.', at: 'far', next: 'infar' },
    inhill: { goal: 'The hill is open. A hundred and thirty children sit inside in rows, and the piper sits at the door.', at: 'hill', tells: true,
      passage: { text: 'Coming to a little hill, there opened in the side of it a wide hole, into which himself and all the children, being in number one hundred and thirty, did enter. And being entered, the hill closed up again, and became as before.',
        original: 'comming to a little hill, there opened in the side thereof a wid hole into the which himselfe & all the children being in number one hundreth and thirtie, did enter; and being entred, the hill closed vp againe, and became as before', source: VERSTEGAN },
      choices: scene('hill', { does: ['You fight **The Pied Piper**', 'If you win, lead the children home to {home} without him'], fight: { win: [['flag', 'found']], foe: 'falsepilgrim', name: 'The Pied Piper', last: true, lvl: 2, terms: PIPE } }) },
    inford: { goal: 'A hundred and thirty children stand in the river up to their knees. The piper sits on the bank.', at: 'ford', tells: true,
      choices: scene('ford', { does: ['You fight **The Pied Piper**. The cold water costs you [3] Health', 'If you win, lead the children home to {home} without him'], fx: [['body', -3]], fight: { win: [['flag', 'found']], foe: 'falsepilgrim', name: 'The Pied Piper', last: true, lvl: 1, terms: PIPE } }) },
    infar: { goal: 'In {far} there is a new child at every table, and nobody asks about it. The piper lives at the inn.', at: 'far', tells: true,
      passage: { text: 'Some do report that there are several found among the Saxons in Transylvania that have like surnames as several of the burghers of Hamelin, and will by that seem to infer that this juggler, or pied piper, might have transported them there.',
        original: 'some do report that there are diuers found among the Saxons in Transiluania that haue like surnames vnto diuers of the Burgers of Hamel, and will therby seeme to inferre, that this Iugler or pide Piper, might by negromancy haue transported them thither', source: VERSTEGAN },
      choices: scene('far', { does: ['You fight **The Pied Piper**. The people of {far} help him, and he has [8] more Health', 'If you win, lead the children home to {home} without him'], fight: { win: [['flag', 'found']], foe: 'falsepilgrim', name: 'The Pied Piper', last: true, lvl: 1, terms: Object.assign({ extraBody: 8 }, PIPE) } }) },
    alone: { goal: 'Lead the children home to {home}. They walk where you walk, and none of them has said a word.', at: 'home', next: 'end' },
    home: { goal: 'Lead the children home to {home}. The piper walks in front.', at: 'home', next: 'gate' },
    gate: { goal: 'The children run in at the gate of {home}. The council sends men to hang the piper and fetch the purse.', at: 'home', choices: [
      { say: 'Stand in front of him', does: ['You fight **The Council’s Men**. The piper plays for you'], fight: { foe: 'men-at-arms', name: 'The Council’s Men', last: true, lvl: 1, terms: OURS }, to: 'end' },
      { say: 'Let them have him', does: ['The council pays you [20] coin', 'You find his pipe in the mud'], fx: [['coin', 20], ['flag', 'paid', 0]], to: 'end' },
    ] },
  },
  beats: [
    { id: 'lame', when: 'start', always: true, goal: 'The children of {home} followed a piper and are gone. One boy is lame, fell behind, and came back.',
      passage: { text: 'A boy that, being lame, came somewhat lagging behind the rest, seeing this that happened, returned presently back and told what he had seen. At once began great lamentation among the parents for their children, and men were sent out with all diligence, both by land and by water, to inquire if aught could be heard of them.',
        original: 'A boy that being lame and came somewhat lagging behind the rest, seeing this that hapned, returned presently backe and told what he had seene ,foorthwith began great lamentation among the Parents for their children, and men were sent out with all diligence, both by land and by water to inquire if ought could be heard of them', source: VERSTEGAN },
      choices: [
        { say: 'Carry him, and let him point', does: ['You lose [4] Health', 'One wrong answer to where the children are is ruled out'], fx: [['body', -4], ['clue']], out: { hill: 'ford', ford: 'far', far: 'hill' } },
        { say: 'Take him to his mother', does: ['You gain [2] Nerve', 'She cooks for you. You heal [3] Health'], fx: [['nerve', 2], ['heal', 3]] },
      ] },
    { id: 'miller', when: 'town', always: true, if: '!known', goal: 'A miller in {here} saw a man in a coat of many colours go by. He looks at the purse while he says it.', choices: [
      { say: 'Pay him out of the purse', does: ['The purse has [10] coin less', 'One wrong answer to where the children are is ruled out'], fx: [['measure', -10, 'given to a miller in {here}'], ['clue']], out: { hill: 'far', ford: 'hill', far: 'ford' } },
      { say: 'Pay him with your own coin', does: ['You pay [10] coin', 'One wrong answer to where the children are is ruled out'], fx: [['coin', -10], ['clue']], out: { hill: 'far', ford: 'hill', far: 'ford' } },
      { say: 'Tell him what the purse is for', does: ['He says nothing more', 'You lose [1] Nerve'], fx: [['nerve', -1]] },
    ] },
    { id: 'fathers', when: 'road', any: true, if: 'measure>0,!flag:paid', goal: 'Three fathers from {home} stand in the road with clubs. They say that nobody pays a man who steals children.', choices: [
      { say: 'Keep the purse closed', does: ['You fight **The Levy**'], fight: { foe: 'levy' } },
      { say: 'Let them take a handful', does: ['The purse has [10] coin less', 'They go home'], fx: [['measure', -10, 'taken by three fathers']] },
      { say: 'Ask them what they had agreed', does: ['They cannot look at you. You lose [2] Nerve'], fx: [['nerve', -2]] },
    ] },
    { id: 'seal', when: 'camp', any: true, if: 'measure>0', goal: 'The seal on the purse has broken in the rain. Nobody but you knows how much is in it.', choices: [
      { say: 'Take 15 coin for yourself', does: ['The purse has [15] coin less', 'You gain [15] coin'], fx: [['measure', -15, 'taken by you'], ['coin', 15]] },
      { say: 'Close it again', does: ['You gain [1] Nerve'], fx: [['nerve', 1]] },
    ] },
    { id: 'rats', when: 'night', goal: 'Rats sit around your fire and look at you. They have followed somebody before.', choices: [
      { say: 'Follow them down to the water', does: ['They bite. You lose [3] Health', 'One wrong answer to where the children are is ruled out'], fx: [['body', -3], ['clue']], out: { hill: 'ford', ford: 'far', far: 'ford' } },
      { say: 'Give them your bread', does: ['You lose [2] Health', 'You gain [2] Nerve. They leave'], fx: [['body', -2], ['nerve', 2]] },
    ] },
    { id: 'drum', when: 'road', any: true, goal: 'A drummer plays for coins at the road, and he plays well. Your feet have already begun.', choices: [
      { say: 'Break his drum', does: ['You pay him [5] coin for it', 'You gain [2] Nerve'], fx: [['coin', -5], ['nerve', 2]] },
      { say: 'Walk in time with it', does: ['You heal [5] Health', 'You lose [2] Nerve'], fx: [['heal', 5], ['nerve', -2]] },
    ] },
  ],
  ends: {
    home: { when: 'flag:paid', title: 'You paid in good earnest', name: 'In Good Earnest', rule: 'Every price at a service is [15]% lower for you.', life: 'Paid the piper what {home} owed him, and brought its children back.',
      changes: ['You gain the trait **In Good Earnest**: every price at a service is [15]% lower', 'The mothers of {home} give you [25] coin'], fx: [['trait', 'q4-in-good-earnest'], ['coin', 25]] },
    force: { when: '!flag:paid', title: 'He will not play again', name: 'Took His Pipe', rule: '**His Pipe** draws a card for each card the enemy shows.', life: 'Brought the children of {home} back, and has the piper’s pipe.',
      passage: { text: 'In memory of this it was then ordained, that from thenceforth no drum, pipe, or other instrument should be sounded in the street leading to the gate through which they passed.',
        original: 'In memorie whereof it was then ordained, that from thence-foorth no Drumme, Pipe or other instrument, should be sounded in the street leading to the gate through which they passed', source: VERSTEGAN },
      changes: ['You gain the trait **Took His Pipe** and its card **His Pipe**', 'The children of {home} do not sing any more'], fx: [['trait', 'q4-took-his-pipe']] },
    kept: { when: 'named', title: 'You kept the purse', name: 'Kept the Purse', rule: '**The Town’s Purse** turns your coin into damage, and gives it back if the enemy dies.', life: 'Was sent to pay a piper, and kept the purse. {home} has no children.',
      changes: ['You gain the trait **Kept the Purse** and its card **The Town’s Purse**', '**Guilt** is added to your deck'], fx: [['trait', 'q4-kept-the-purse'], ['burden', 'guilt']] },
  },
};
