// An Ordeal for everybody: "They cannot stop dancing". After The Dancing Mania by J. F. C. Hecker, translated by B. G. Babington, 1835, Project Gutenberg 1739.
// The form is told in README.md beside this file.
const HECKER = 'The Dancing Mania by J. F. C. Hecker, translated by B. G. Babington, Project Gutenberg 1739';
const DANCE = { answer: 2, name: 'The dance', rule: 'In every second round, the first attack card of each side happens [2] times.', what: 'rule of this fight' };
module.exports = {
  id: 'they-cannot-stop-dancing', kind: 'decline', title: 'They cannot stop dancing', asks: 'People dance in the street until they fall down dead. Lead them to a saint.', art: 'ordeal-they-cannot-stop-dancing|fever-in-the-street',
  cast: {
    bridge: { place: 'town', days: [2, 5] },
    chapel: { place: 'shrine', days: [3, 6], from: 'bridge' },
  },
  truth: { ask: 'What makes them dance?', of: { curse: 'A priest cursed them, because they danced in his churchyard.', feigned: 'Some of them only pretend, and rob the others when they fall.', sorrow: 'They have lost everything, and their bodies have gone on without them.' } },
  measure: { form: 'store', name: 'Dancers', unit: 'dancer', from: 4, most: 12 },
  facts: ['[{measure}] people dance behind you. If [6] or more reach the end, people will remember who led them.', { if: '!flag:over', say: 'The bridge at {bridge} is old. It carries no more than [7] of them.' }],
  rules: [
    { on: 'town', fx: [['measure', 2, 'joined you in {here}']], say: 'In each town or village, [2] more people begin to dance.', g: { say: 'At each market, keeper, and job, [2] more people begin to dance.' } },
    { on: 'camp', fx: [['measure', -1, 'danced until morning and died']], say: 'After each camp, [1] of the dancers is dead.' },
    { on: 'yield', fx: [['measure', -2, 'ran into the spears']], say: 'If you yield, [2] of them are killed.' },
    { terms: DANCE, say: 'In every second round of your fights, the first attack card of each side happens [2] times.' },
    { say: 'If you learn what makes them dance before you reach {chapel}, you draw [2] more cards at the start of the last fight.' },
  ],
  first: 'bridge',
  steps: {
    bridge: { goal: 'People dance behind you and cannot stop. A saint in {chapel} may heal them. First cross the river at {bridge}.', at: 'bridge',
      passage: { text: 'They formed circles hand in hand, and appearing to have lost all control over their senses, continued dancing, regardless of the bystanders, for hours together, until at length they fell to the ground in a state of exhaustion. While dancing they neither saw nor heard.',
        original: 'They formed circles hand in hand, and appearing to have lost all control over their senses, continued dancing, regardless of the bystanders, for hours together, in wild delirium, until at length they fell to the ground in a state of exhaustion … While dancing they neither saw nor heard', source: HECKER },
      choices: [
        { say: 'Let them dance across', if: 'measure<=7', does: ['The boards bend, and they hold. Go on to the chapel in {chapel}'], fx: [['flag', 'over']], to: 'chapel' },
        { say: 'Let them dance across', if: 'measure>7', does: ['More than [7] are too many. The boards break, and [5] of them drown', 'You go in after them. You lose [6] Health', 'Go on to the chapel in {chapel}'], fx: [['measure', -5, 'drowned at {bridge}'], ['body', -6], ['flag', 'over']], to: 'chapel' },
        { say: 'Carry them over in threes', does: ['You lose [5] Health', 'You lose [1] Nerve', 'Go on to the chapel in {chapel}'], fx: [['body', -5], ['nerve', -1], ['flag', 'over']], to: 'chapel' },
      ] },
    chapel: { goal: 'Lead the dancers to the chapel in {chapel}. Every town on the way gives you more of them.', g: { goal: 'Lead the dancers to the chapel in {chapel}. Wherever there are people on the way, more of them begin.' }, at: 'chapel', tells: true, next: { curse: 'curse', feigned: 'feigned', sorrow: 'sorrow' },
      passage: { text: 'Upon a bridge two hundred fanatics began to dance, and would not desist until a priest passed, who was carrying the Host to a person that was sick. Upon which, as if in punishment of their crime, the bridge gave way, and they were all drowned.',
        original: 'two hundred fanatics began to dance, and would not desist until a priest passed, who was carrying the Host to a person that was sick, upon which, as if in punishment of their crime, the bridge gave way, and they were all drowned.', source: HECKER } },
    curse: { goal: 'The priest who cursed them serves in this chapel. He says that a year is a year.', at: 'chapel',
      choices: [
        { say: 'Make him take it back', does: ['You fight **The Priest Who Cursed Them**', 'He has [3] less Health for each dancer who is with you'], fight: { foe: 'deacon', name: 'The Priest Who Cursed Them', last: true, lvl: 0, terms: DANCE, each: { per: 'measure', term: 'extraBody', n: -3 } }, to: 'end' },
        { say: 'Take the curse on yourself', does: ['They stop, and you begin', 'Your Ordeal ends: “You dance with them”'], to: 'end:danced' },
      ] },
    feigned: { goal: 'Four of the dancers are neither thin nor tired. They have a sack with the rings of the others in it.', at: 'chapel',
      passage: { text: 'Gangs of idle vagabonds, who understood how to imitate to the life the gestures and convulsions of those really affected, roved from place to place seeking maintenance and adventures.',
        original: 'Gangs of idle vagabonds, who understood how to imitate to the life the gestures and convulsions of those really affected, roved from place to place seeking maintenance and adventures', source: HECKER },
      choices: [
        { say: 'Take the sack from them', does: ['You fight **The Ones Who Pretend**', 'If you win, you gain [24] coin'], fight: { foe: 'beggars', name: 'The Ones Who Pretend', last: true, lvl: 2, terms: DANCE, win: [['coin', 24]] }, to: 'end' },
        { say: 'Drive all of them away', does: ['The others go with them', 'You lose all your dancers but [2]'], fx: [['measure', 'all', 'driven away'], ['measure', 2, 'stayed with you']], to: 'end' },
        { say: 'Dance, and watch their hands', does: ['You get the rings back at dawn, and [24] coin with them', 'You cannot stop', 'Your Ordeal ends: “You dance with them”'], fx: [['coin', 24]], to: 'end:danced' },
      ] },
    sorrow: { goal: 'No saint put this on them. It ends when they have no strength left, and most of them die before that.', at: 'chapel',
      passage: { text: 'The magistrates hired musicians for the purpose of carrying the dancers so much the quicker through the attacks, and directed that athletic men should be sent among them in order to complete the exhaustion.',
        original: 'the magistrates hired musicians for the purpose of carrying the St. Vitus’s dancers so much the quicker through the attacks, and directed that athletic men should be sent among them in order to complete the exhaustion', source: HECKER },
      choices: [
        { say: 'Hold them until they fall', does: ['You fight **The Dance**', 'It has [3] less Health for each dancer who holds the others with you'], fight: { foe: 'flagellants', name: 'The Dance', last: true, lvl: 0, terms: DANCE, each: { per: 'measure', term: 'extraBody', n: -3 } }, to: 'end' },
        { say: 'Hire musicians to play faster', does: ['You pay [22] coin', '[3] of them dance themselves to death. The others sleep'], fx: [['coin', -22], ['measure', -3, 'died at the chapel']], to: 'end' },
        { say: 'Take their hands', does: ['Your Ordeal ends: “You dance with them”'], to: 'end:danced' },
      ] },
  },
  beats: [
    { id: 'shoes', when: 'camp', always: true, goal: 'One of them has danced through her shoes and through the skin. She says that she is not tired.', choices: [
      { say: 'Bind her feet, and ask her', does: ['You lose [3] Health', 'One wrong answer to what makes them dance is ruled out'], fx: [['body', -3], ['clue']], out: { curse: 'feigned', feigned: 'sorrow', sorrow: 'curse' } },
      { say: 'Tie her to a tree for the night', does: ['You lose [1] Nerve', 'She lives. You have [1] dancer more'], fx: [['nerve', -1], ['measure', 1, 'tied to a tree, and alive']] },
      { say: 'Lie down and sleep', does: ['You heal [3] Health'], fx: [['heal', 3]] },
    ] },
    { id: 'ploughs', when: 'town', always: true, goal: 'In {here} a smith puts down his hammer, and a woman puts down her child. They look at the dancers and begin.',
      passage: { text: 'Peasants left their ploughs, mechanics their workshops, housewives their domestic duties, to join the wild revels, and this rich commercial city became the scene of the most ruinous disorder.',
        original: 'Peasants left their ploughs, mechanics their workshops, housewives their domestic duties, to join the wild revels, and this rich commercial city became the scene of the most ruinous disorder.', source: HECKER },
      choices: [
        { say: 'Take them with you', does: ['You gain [2] dancers', 'Their families ask you to buy bread. You pay [6] coin'], fx: [['measure', 2, 'left their work in {here}'], ['coin', -6]] },
        { say: 'Hold them down until it is over', does: ['You lose [4] Health', 'You gain [2] Nerve'], fx: [['body', -4], ['nerve', 2]] },
        { say: 'Ask who began it', does: ['You lose [1] Nerve', 'One wrong answer to what makes them dance is ruled out'], fx: [['nerve', -1], ['clue']], out: { curse: 'sorrow', feigned: 'curse', sorrow: 'feigned' } },
      ] },
    { id: 'red', when: 'road', any: true, goal: 'A rider in a red coat comes towards you. The dancers have seen the red, and they scream.',
      passage: { text: 'At the sight of this colour, those affected became so furious that they flew at the persons who wore it, and were so bent upon doing them an injury that they could with difficulty be restrained.',
        original: 'at the sight of this colour, those affected became so furious that they flew at the persons who wore it, and were so bent upon doing them an injury that they could with difficulty be restrained', source: HECKER },
      choices: [
        { say: 'Throw your coat over him', does: ['They scratch you instead. You lose [4] Health', 'He pays you [16] coin'], fx: [['body', -4], ['coin', 16]] },
        { say: 'Let them have him', does: ['His men kill [2] of them', 'You gain [20] coin from his saddle'], fx: [['measure', -2, 'killed by the men of a rider in red'], ['coin', 20]] },
      ] },
    { id: 'sacks', when: 'night', goal: 'Things are missing in the morning. The dancer at the end of the line has new boots.', choices: [
      { say: 'Look into his bag', does: ['He bites you. You lose [2] Health', 'One wrong answer to what makes them dance is ruled out'], fx: [['body', -2], ['clue']], out: { curse: 'feigned', feigned: 'curse', sorrow: 'feigned' } },
      { say: 'Send him away', does: ['You lose [1] dancer', 'You gain [8] coin that he drops'], fx: [['measure', -1, 'sent away'], ['coin', 8]] },
    ] },
    { id: 'square', when: 'near', any: true, goal: 'People stand in the road with sticks. They have heard of the dancers, and nobody may come near the church.', choices: [
      { say: 'Fight your way through', does: ['You fight **The Levy**'], fight: { foe: 'levy' } },
      { say: 'Go around by the river', does: ['Two of them fall in. You lose [2] dancers'], fx: [['measure', -2, 'drowned on the way around']] },
      { say: 'Swear that they are pilgrims', does: ['You lose [2] Nerve'], fx: [['nerve', -2]] },
    ] },
    { id: 'father', when: 'road', any: true, goal: 'A man wants his daughter back. He has a rope with him, and a cart.', choices: [
      { say: 'Help him tie her', does: ['You lose [1] dancer', 'You gain [12] coin'], fx: [['measure', -1, 'taken home on a cart'], ['coin', 12]] },
      { say: 'Let him walk beside her', does: ['He begins on the third day. You gain [1] dancer'], g: { does: ['He begins to dance himself. You gain [1] dancer'] }, fx: [['measure', 1, 'a father who wanted his daughter back']] },
      { say: 'Tell him that she will die', does: ['You lose [1] Nerve', 'You heal [4] Health. He cooks for you'], fx: [['nerve', -1], ['heal', 4]] },
    ] },
  ],
  ends: {
    healed: { when: 'measure>=6', title: 'They lie down and sleep', name: 'Nobody Let Go', rule: '**Hand in Hand** costs nothing, and comes back to your hand again and again.', life: 'Led the dancers to {chapel}, and most of them lived.',
      changes: ['You gain the trait **Nobody Let Go** and its card **Hand in Hand**', 'Their families give you [20] coin'], fx: [['trait', 'q4-nobody-let-go'], ['coin', 20]] },
    few: { when: 'measure<6', title: 'Few of them woke up', name: 'You Paid the Musicians', rule: '**The Musicians Are Paid** makes a round very fast, and you pay for it in Health.', life: 'Led the dancers to {chapel}, and buried most of them.',
      changes: ['You gain the trait **You Paid the Musicians** and its card **The Musicians Are Paid**'], fx: [['trait', 'q4-paid-the-musicians']] },
    danced: { when: 'named', title: 'You dance with them', name: 'You Hear It Too', rule: 'In every third round of each fight, the first attack card of each side happens [2] times.', life: 'Took the hands of the dancers in {chapel}, and has not stood quite still since.',
      passage: { text: 'The priest inflicted a curse upon them, that they should dance and scream for a whole year without ceasing. This curse is stated to have been completely fulfilled, so that the unfortunate sufferers at length sank knee-deep into the earth, and remained the whole time without nourishment.',
        original: 'inflicted a curse upon them, that they should dance and scream for a whole year without ceasing. This curse is stated to have been completely fulfilled, so that the unfortunate sufferers at length sank knee-deep into the earth, and remained the whole time without nourishment', source: HECKER },
      changes: ['You gain the trait **You Hear It Too**', 'In every third round of each fight, your first attack card happens [2] times, and so does the first one of the enemy'], fx: [['trait', 'q4-you-hear-it-too']] },
  },
};
