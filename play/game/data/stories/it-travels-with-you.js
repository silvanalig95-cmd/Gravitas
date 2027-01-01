// An Ordeal for everybody: "It travels with you". After A Journal of the Plague Year by Daniel Defoe, 1722, Project Gutenberg 376.
// The form is told in README.md beside this file.
const DEFOE = 'A Journal of the Plague Year by Daniel Defoe, 1722, Project Gutenberg 376';
module.exports = {
  id: 'it-travels-with-you', kind: 'decline', again: true, title: 'It travels with you', asks: 'Wherever you go, people fall ill. Find out what carries the sickness.', art: 'ordeal-it-travels-with-you|fever-in-the-street',
  cast: {
    healer: { place: 'healer', days: [5, 8] },
  },
  truth: { ask: 'What carries the sickness?', of: { you: 'You carry it. You are not ill yourself.', coat: 'The coat that you bought from a dead man.', boy: 'The boy who has walked behind you for a week.' } },
  measure: { form: 'store', name: 'Places that fell ill', unit: 'place', from: 0 },
  facts: ['[{measure}] places have fallen ill since you were there.', 'If [3] or more are ill at the end, people will remember who brought it.'],
  rules: [
    { on: 'town', if: '!flag:clean', fx: [['measure', 1, 'you came to {here}']], say: 'Each town and village you enter falls ill.', g: { on: 'trade', fx: [['measure', 1, 'you bought something']], say: 'Each time you buy something at a market or from a keeper, [1] more place falls ill.' } },
    { terms: { extraBody: -8 }, say: 'It takes your enemies as well. In each fight before the last one, the enemy starts with [8] less Health.' },
    { say: 'If you learn what carries it before you reach {healer}, you draw [2] more cards at the start of the last fight.' },
  ],
  first: 'healer',
  steps: {
    healer: { goal: 'Go to the healer in {healer}. Enter as few towns and villages as you can on the way.', g: { goal: 'Go to the healer in {healer}. Wherever you buy something on the way, people fall ill.' }, at: 'healer', tells: true, next: { you: 'you', coat: 'coat', boy: 'boy' },
      passage: { text: 'These breathed death in every place, and upon everybody who came near them. Their very clothes kept the infection, and their hands would infect the things they touched. It was impossible to know these people, nor did they themselves know that they were infected. They would go about the streets to the last, till on a sudden they would sweat, grow faint, sit down at a door, and die.',
        original: 'These breathed death in every place, and upon everybody who came near them; nay, their very clothes retained the infection, their hands would infect the things they touched … Now it was impossible to know these people, nor did they sometimes, as I have said, know themselves to be infected. … for oftentimes they would go about the streets to the last, till on a sudden they would sweat, grow faint, sit down at a door and die.', source: DEFOE } },
    you: { goal: 'You carry it yourself. The healer can shut you in with it until one of you is dead.', at: 'healer',
      passage: { text: 'These were the dangerous people. These were the people of whom the well people ought to have been afraid. But then, on the other side, it was impossible to know them.',
        original: 'These were the dangerous people; these were the people of whom the well people ought to have been afraid; but then, on the other side, it was impossible to know them.', source: DEFOE },
      choices: [
        { say: 'Be shut in', does: ['You fight **The Fever**', 'It has [4] more Health for each place that fell ill'], fight: { foe: 'fevered', name: 'The Fever', last: true, lvl: 2, each: { per: 'measure', term: 'extraBody', n: 4 } }, to: 'end' },
        { say: 'Walk out of the back door', does: ['**The Pox** is added to your deck', 'Your Ordeal ends: “You went on”'], fx: [['burden', 'pox']], to: 'end:walked' },
      ] },
    coat: { goal: 'It is in the coat. The one who sold it to you has a cart full of them.', at: 'healer', choices: [
      { say: 'Burn the coat, and the cart', does: ['You fight **The Plague Cart**', 'It has [4] more Health for each place that fell ill'], fight: { foe: 'plaguecart', last: true, lvl: 1, each: { per: 'measure', term: 'extraBody', n: 4 } }, to: 'end' },
      { say: 'Sell the coat to somebody else', does: ['You gain [22] coin', '**Guilt** is added to your deck', 'Your Ordeal ends: “You went on”'], fx: [['coin', 22], ['burden', 'guilt']], to: 'end:walked' },
    ] },
    boy: { goal: 'It is the boy. He is healthy, and everybody who feeds him dies. A crowd has come for him.', at: 'healer', choices: [
      { say: 'Stand in front of him', does: ['You fight **The Crowd**', 'It has [4] more Health for each place that fell ill'], fight: { foe: 'beggars', name: 'The Crowd', last: true, lvl: 2, each: { per: 'measure', term: 'extraBody', n: 4 } }, to: 'end' },
      { say: 'Let them have him', does: ['You gain [2] maximum Health', '**Guilt** is added to your deck', 'Your Ordeal ends: “You went on”'], fx: [['max', 2], ['burden', 'guilt']], to: 'end:walked' },
    ] },
  },
  beats: [
    { id: 'barrier', when: 'half', always: true, must: true, goal: 'People have put a gate across the road, and they do not let you pass.',
      passage: { text: '“Why don’t you be gone? What do you stay there for?” “Why do you stop us on the king’s highway?” “We are not bound to tell you our reason, though we did let you know it was because of the plague.” “We told you we were all sound.” “You may go back from whence you came. We do not hinder you from that.” “It is a stronger enemy than you that keeps us from doing that.”',
        original: 'Constable. Why don’t you be gone? What do you stay there for? John. Why do you stop us on the king’s highway, and pretend to refuse us leave to go on our way? Constable. We are not bound to tell you our reason, though we did let you know it was because of the plague. John. We told you we were all sound and free from the plague … Constable. You may go back from whence you came; we do not hinder you from that. John. No; it is a stronger enemy than you that keeps us from doing that', source: DEFOE },
      choices: [
        { say: 'Break the gate', does: ['You fight **The People at the Gate**', 'If you win, [1] more place falls ill'], fight: { foe: 'levy', name: 'The People at the Gate', win: [['measure', 1, 'you broke the gate']] } },
        { say: 'Sleep in the ditch and go around', does: ['You lose [5] Health'], fx: [['body', -5]] },
        { say: 'Show a certificate of health', does: ['You pay [12] coin for it', '[1] more place falls ill'], fx: [['coin', -12], ['measure', 1, 'you had a certificate']] },
      ] },
    { id: 'inn', when: 'town', always: true, goal: 'The girl who brought your soup this morning is dead at noon.', choices: [
      { say: 'Look at her', does: ['You lose [2] Health', 'One wrong answer to what carries it is ruled out'], fx: [['body', -2], ['clue']], out: { you: 'boy', coat: 'you', boy: 'coat' } },
      { say: 'Tell them to shut the house', does: ['You lose [2] Nerve', '[1] place fewer falls ill'], fx: [['nerve', -2], ['measure', -1, 'they shut the house in time']] },
      { say: 'Pay for the soup and leave', does: ['You pay [2] coin'], fx: [['coin', -2]] },
    ] },
    { id: 'crow', when: 'night', goal: 'It is a warm coat. You hang it on a branch, and in the morning a dead crow lies under it.', choices: [
      { say: 'Sleep without it for a night', does: ['You lose [4] Health', 'One wrong answer to what carries it is ruled out'], fx: [['body', -4], ['clue']], out: { you: 'coat', coat: 'boy', boy: 'you' } },
      { say: 'Put it on, it is cold', does: ['You heal [4] Health'], fx: [['heal', 4]] },
    ] },
    { id: 'fire', when: 'camp', any: true, goal: 'The boy asks if he may sit at your fire. He has not been ill in his life.', choices: [
      { say: 'Let him sit down', does: ['You gain [2] Nerve', 'You lose [2] Health'], fx: [['nerve', 2], ['body', -2]] },
      { say: 'Throw him bread from far away', does: ['You pay [2] coin'], fx: [['coin', -2]] },
      { say: 'Send him away', does: ['You lose [1] Nerve'], fx: [['nerve', -1]] },
    ] },
    { id: 'quack', when: 'road', any: true, goal: 'A doctor sells you a drink against it. He drops down while he counts your money.',
      passage: { text: 'The very physicians were seized with it, with their preservatives in their mouths. Men went about prescribing to others and telling them what to do, till the tokens were upon them, and they dropped down dead, destroyed by that very enemy they directed others to oppose.',
        original: 'the very physicians were seized with it, with their preservatives in their mouths; and men went about prescribing to others and telling them what to do till the tokens were upon them, and they dropped down dead, destroyed by that very enemy they directed others to oppose.', source: DEFOE },
      choices: [
        { say: 'Take your money back, and his', does: ['You gain [12] coin', 'You lose [3] Health'], fx: [['coin', 12], ['body', -3]] },
        { say: 'Drink what he sold you', does: ['You heal [6] Health', 'You lose [1] Nerve'], fx: [['heal', 6], ['nerve', -1]] },
        { say: 'Bury him', does: ['You gain [2] Nerve'], fx: [['nerve', 2]] },
      ] },
    { id: 'wash', when: 'road', any: true, if: '!flag:clean', goal: 'There is a cold river, and nobody is near.', choices: [
      { say: 'Wash everything you own', does: ['You lose [6] Health', 'The places you enter from now on do not fall ill'], fx: [['body', -6], ['flag', 'clean']] },
      { say: 'Drink, and go on', does: ['You heal [2] Health'], fx: [['heal', 2]] },
    ] },
  ],
  ends: {
    few: { when: 'measure<3', title: 'It ends with you', name: 'Kept Outside', rule: 'Your maximum Health is [2] higher. Each night in camp heals [1] more Health.', life: 'Carried a sickness through the land, and found out in time.',
      changes: ['You gain the trait **Kept Outside**: your maximum Health rises by [2]', 'Each night in camp heals [1] more Health', 'The healer gives you [15] coin'], fx: [['trait', 'kept-outside'], ['coin', 15]] },
    many: { when: 'measure>=3', title: 'They remember who brought it', name: 'The Tokens', rule: '**Breathe on Them** costs you Health, and gives the enemy Hex.', life: 'Carried a sickness through the land, and found out too late.',
      changes: ['You gain the trait **The Tokens** and its card **Breathe on Them**', '**Breathe on Them**: you lose [2] Health and give [7] Hex'], fx: [['trait', 'the-tokens']] },
    walked: { when: 'named', title: 'You went on', name: 'Gone by Morning', rule: 'Someone will want to know who came through first.', life: 'Knew what carried the sickness, and went on.',
      changes: ['Later in this run, somebody asks you where you have been'], fx: [['later', 'asked', [6, 10]]] },
  },
  after: {
    asked: { must: true, goal: 'A man has drawn a line on a map from grave to grave. The line ends where you stand.', choices: [
      { say: 'Fight', does: ['You fight **The Man with the Map**'], fight: { foe: 'thieftaker', name: 'The Man with the Map' } },
      { say: 'Pay for the graves', does: ['You pay [24] coin', '**Guilt** is removed from your deck'], fx: [['coin', -24], ['mend', 'guilt', 1]] },
    ] },
  },
};
