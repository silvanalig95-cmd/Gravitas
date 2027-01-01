// An Ordeal: "Until the dog jumps down", an opening. After King Herla in De Nugis Curialium by Walter Map, translated by M. R. James, 1923 (Cymmrodorion Record Series IX).
// The form is told in README.md beside this file.
const MAP = 'De Nugis Curialium, Courtiers’ Trifles by Walter Map, translated by M. R. James, 1923, distinction I, chapter 11, “Of King Herla”';
module.exports = {
  id: 'until-the-dog-jumps-down', kind: 'opening', later: 'inner', hero: ['boundswalker', 'crone', 'drover'], title: 'Until the dog jumps down', asks: 'You may not get off your horse before the dog in your arms jumps down.', art: 'ordeal-until-the-dog-jumps-down|a-horse-nobody-rides',
  cast: {
    town: { place: 'town', days: [4, 6] },
    cliff: { place: 'crossing', days: [2, 4], from: 'town' },
  },
  truth: { ask: 'What is the dog waiting for?', of: { feast: 'For you to pay for the feast.', name: 'For somebody who remembers your name.', nothing: 'For nothing. It is a dog, and it is comfortable.' } },
  measure: { form: 'store', name: 'Riders with you', unit: 'rider', from: 7, most: 7, zero: 'alone' },
  facts: ['[{measure}] riders are left. Whoever touches the ground falls into dust.', 'You were at the feast for three days. Here, two hundred years have passed.'],
  rules: [
    { on: 'camp', fx: [['measure', -1, 'he got down to sleep']], say: 'Each time you camp, [1] rider gets down, and falls into dust.' },
    { on: 'yield', fx: [['measure', -1, 'thrown from the saddle']], say: 'Each time you yield in a fight, [1] rider is thrown, and falls into dust.' },
    { g: { on: 'long', fx: [['measure', -1, 'he got down to breathe']], say: 'In each fight that lasts longer than [4] rounds, [1] rider gets down, and falls into dust.' } },
    { terms: { edge: 1, extraBody: -6 }, say: 'Your riders fight beside you. Your attacks deal [1] more damage, and enemies start with [6] less Health.' },
    { say: 'If you learn what the dog waits for before you reach {town}, you draw [2] more cards at the start of the last fight.' },
  ],
  first: 'town',
  steps: {
    town: { goal: 'Ride to {town}, where you once lived, and ask who remembers you.', at: 'town', tells: true, next: { feast: 'feast', name: 'name', nothing: 'nothing' },
      passage: { text: 'He gave you a small bloodhound to carry. On no account must any of you dismount until that dog leapt from your arms. Then you came once more to the light of the sun, and asked an old shepherd for news of your house. He gazed at you with astonishment. “I can hardly understand your speech. That name I have never heard, save that they say that long ago there was one who disappeared at this very cliff, and was never seen on earth again.”',
        original: 'presented the king with a small blood-hound to carry, strictly enjoining him that on no account must any of his train dismount until that dog leapt from the arms of his bearer … Within a short space Herla arrived once more at the light of the sun and at his kingdom, where he accosted an old shepherd and asked for news of his Queen, naming her. The shepherd gazed at him with astonishment and said: “Sir, I can hardly understand your speech … but the name of that Queen I have never heard, save that they say that long ago there was a Queen of that name … who was the wife of King Herla; and he, the old story says, disappeared in company with a pigmy at this very cliff, and was never seen on earth again”', source: MAP } },
    feast: { goal: 'You ate for three days and paid nothing. The little king waits at the cliff near {cliff}.', at: 'cliff',
      passage: { text: '“If there be anything more than you see here that you can ask of me, I will gladly supply it to the last point. If there be nothing, see that you do not put off the repayment of the honour when I shall require it.” And so, without awaiting a reply, he went to his tent, and about cock-crow departed with his people.',
        original: '“Yet if there be anything more than you see here that you can prescribe to me, I will gladly supply it to the last point; if there be nothing, see that you do not put off the repayment of the honour conferred on you when I shall require it.” And so, without awaiting a reply, he swiftly betook himself to his pavilion, and about cock-crow departed with his people.', source: MAP },
      choices: [
        { say: 'Refuse to pay', does: ['You fight **The Little King**', 'He has [4] less Health for each rider you have left'], fight: { foe: 'yearking', name: 'The Little King', last: true, lvl: -1, each: { per: 'measure', term: 'extraBody', n: -4 } }, to: 'end' },
        { say: 'Pay with what you have', does: ['You pay [45] coin', 'The dog jumps down'], fx: [['coin', -45]], to: 'end' },
        { say: 'Ride on', does: ['Your Ordeal ends: “You are still riding”'], to: 'end:riding' },
      ] },
    name: { goal: 'There is one who knows your name. It is written on a grave in {town}, and the grave has been opened.', at: 'town', choices: [
      { say: 'Look who lies in it', does: ['You fight **The One in Your Grave**', 'It has [4] less Health for each rider you have left'], fight: { foe: 'wight', name: 'The One in Your Grave', last: true, lvl: 3, each: { per: 'measure', term: 'extraBody', n: -4 } }, to: 'end' },
      { say: 'Ride on', does: ['Your Ordeal ends: “You are still riding”'], to: 'end:riding' },
    ] },
    nothing: { goal: 'It is only a dog. You could have got down at any time.', at: 'town', choices: [
      { say: 'Put the dog on the ground', does: ['You lose [8] Health, because two hundred years are heavy', 'The dog looks for something to eat'], fx: [['body', -8]], to: 'end' },
      { say: 'Ride on, to be safe', does: ['Your Ordeal ends: “You are still riding”'], to: 'end:riding' },
    ] },
  },
  beats: [
    { id: 'first', when: 'start', always: true, goal: 'Your youngest rider is glad to be home, and jumps off his horse.',
      passage: { text: 'Some of the company, forgetting the orders, dismounted before the dog had alighted, and in a moment fell into dust. Whereupon you understood the reason, and warned the rest not to touch the earth.',
        original: 'Some of his company, forgetting the pigmy’s orders, dismounted before the dog had alighted, and in a moment fell into dust. Whereupon the King, comprehending the reason of their dissolution, warned the rest under pain of a like death not to touch the earth before the alighting of the dog.', source: MAP },
      choices: [
        { say: 'Warn the others', does: ['You lose [1] rider'], fx: [['measure', -1, 'the youngest was glad to be home']] },
        { say: 'Catch him by the collar', does: ['You lose [4] Health', 'He is still in the saddle, and very quiet'], fx: [['body', -4]] },
      ] },
    { id: 'sleep', when: 'half', always: true, must: true, goal: 'People come out with bread and ladders, and want to help you down.', choices: [
      { say: 'Drive them back', does: ['You fight **The Helpful People**', 'If you yield, you lose [2] riders'], fight: { foe: 'levy', name: 'The Helpful People', yield: [['measure', -2, 'they were helped down']] } },
      { say: 'Let them help one of you', does: ['You lose [1] rider', 'The people do not come closer after that'], fx: [['measure', -1, 'he was helped down']] },
      { say: 'Buy the bread from the saddle', does: ['You pay [10] coin', 'You heal [6] Health'], fx: [['coin', -10], ['heal', 6]] },
    ] },
    { id: 'song', when: 'town', any: true, goal: 'A child sings a song about a king who rode into a hill. It has eleven verses, and the king is you.', choices: [
      { say: 'Listen to all of them', does: ['You lose [2] Nerve', 'One wrong answer to what the dog waits for is ruled out'], fx: [['nerve', -2], ['clue']], out: { feast: 'name', name: 'nothing', nothing: 'feast' } },
      { say: 'Correct the ninth verse', does: ['You gain [2] Nerve', 'You lose [1] maximum Health'], fx: [['nerve', 2], ['max', -1]] },
      { say: 'Ride on', does: ['Nothing changes'] },
    ] },
    { id: 'growl', when: 'road', goal: 'The dog growls at an old milestone, and wags its tail at the next one.', choices: [
      { say: 'Hold it out over the milestone', does: ['It bites you, and you lose [3] Health', 'One wrong answer to what the dog waits for is ruled out'], fx: [['body', -3], ['clue']], out: { feast: 'nothing', name: 'feast', nothing: 'name' } },
      { say: 'Give it meat', does: ['You pay [2] coin', 'You gain [1] Nerve'], fx: [['coin', -2], ['nerve', 1]] },
    ] },
    { id: 'gift', when: 'camp', any: true, goal: 'You sleep in the saddle, and one of the horses you were given at the feast is still warm and does not breathe.', choices: [
      { say: 'Trust it', does: ['You heal [6] Health'], fx: [['heal', 6]] },
      { say: 'Sell it to a man in a hurry', does: ['You gain [20] coin', 'You lose [1] rider'], fx: [['coin', 20], ['measure', -1, 'you sold a horse']] },
    ] },
  ],
  ends: {
    down: { when: 'measure>=1', title: 'The dog jumped down', name: 'Two Hundred Years', rule: '**The Little Hound** draws cards and costs nothing.', life: 'Rode for two hundred years, and got down.',
      changes: ['The dog stays with you', 'You gain the trait **Two Hundred Years** and its card **The Little Hound**', '**The Little Hound**: draw [1] card and gain [4] Guard, for no Effort'], fx: [['trait', 'two-hundred-years']] },
    alone: { when: 'measure<1', title: 'You got down alone', name: 'Dust on Your Boots', rule: 'You can lead [1] follower fewer. Your maximum Nerve is [2] higher.', life: 'Rode for two hundred years, and was the only one who got down.',
      changes: ['You gain the trait **Dust on Your Boots**', 'Your maximum Nerve rises by [2]', 'You can lead [1] follower fewer'], fx: [['trait', 'dust-on-your-boots']] },
    riding: { when: 'named', title: 'You are still riding', name: 'Never Got Down', rule: 'You pay no tolls. Each night in camp heals [2] less Health.', life: 'Is said to ride still, with a dog.',
      passage: { text: 'The dog has not yet alighted. And the story says that this king still holds on his course with his band in eternal wanderings, without stop or stay. Many assert that they have often seen the band.',
        original: 'The dog has not yet alighted. And the story says that this King Herla stills holds on his mad course with his band in eternal wanderings, without stop or stay. Many assert that they have often seen the band', source: MAP },
      changes: ['You gain the trait **Never Got Down**: you pay no toll at a crossing', 'Paths, fords, and passes of 2 days or more take [1] day fewer', 'Each night in camp heals [2] less Health'], fx: [['trait', 'never-got-down']], g: { rule: 'Your maximum Nerve is [1] higher. Each night in camp heals [2] less Health.', changes: ['You gain the trait **Never Got Down**', 'Your maximum Nerve rises by [1]', 'Each night in camp heals [2] less Health'], fx: [['trait', 'never-got-down'], ['nerveMax', 1]] } },
  },
};
