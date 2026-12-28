// Gravitas — twelve weeks. A first playable of the default screen: a place, a week, and a handful of days to spend.
// Every opportunity and threat has a place and a date, so the question each week is where to be, and when.
// Four ways things resolve: a plain choice, a check (odds shown first), a clock (filled over several days), and a fight (fight.js).
// Pure rules. The whole state is plain data and can be saved at any point.
(function (root) {
'use strict';
const Fight = typeof module !== 'undefined' && module.exports ? require('./fight.js') : root.Fight;
const { rand, pick, CARDS, FOES } = Fight;

const WEEKS = 12, DAYS = 6, NERVE_MAX = 4, UPKEEP = 3, PUSH = 2, START_DEBT = 30;
const ATTRS = { might: 'Might', finesse: 'Finesse', wits: 'Wits', will: 'Will', presence: 'Presence' };
const sg = n => (n > 0 ? '+' : '−') + Math.abs(n);
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

const HEROES = {
  sworn: { name: 'The Sworn', line: 'The oath outlived the lord.', way: 'Strong and stubborn. Slow with words, slower in another man’s purse.',
    trait: 'Oathbound: the garrison pays him more, and the castellan hears him sooner.', body: 26, nerve: 2, coin: 8, attr: { might: 3, finesse: 1, wits: 1, will: 3, presence: 2 },
    deck: ['strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'brace', 'riposte', 'hew', 'oath'] },
  sellsword: { name: 'The Sellsword', line: 'Loyal while the purse is heavy.', way: 'Quick hands, quick feet, and a fair head for a bargain.',
    trait: 'For hire: wagons pay him more, and the prize ring waives his stake.', body: 22, nerve: 3, coin: 14, attr: { might: 2, finesse: 3, wits: 2, will: 1, presence: 2 },
    deck: ['strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'feint', 'lunge', 'twin', 'grudge'] },
  crone: { name: 'The Crone', line: 'Knows what the midwife buried.', way: 'Frail and sharp. She should not fight, and sometimes will have to.',
    trait: 'The Sight: she starts with two rumors, and she knows a fever when she sees one.', body: 20, nerve: 2, coin: 6, attr: { might: 0, finesse: 1, wits: 4, will: 3, presence: 2 },
    deck: ['strike', 'strike', 'guard', 'guard', 'guard', 'hex', 'hex', 'eye', 'drain', 'bones'] },
};

const PLACES = {
  harrow:    { name: 'Harrow', kind: 'Hamlet', line: 'Forty souls, one well, no secrets.', x: 112, y: 322 },
  saltmere:  { name: 'Saltmere', kind: 'Market town', line: 'Salt, fish, and paper. The paper is the dangerous part.', x: 296, y: 246 },
  thornford: { name: 'Thornford', kind: 'Crossing', line: 'A ford, an inn, and a toll nobody remembers agreeing to.', x: 468, y: 330 },
  greywatch: { name: 'Greywatch', kind: 'Keep', line: 'Someone still pays the garrison.', x: 492, y: 116 },
  orran:     { name: 'St. Orran’s', kind: 'Abbey', line: 'The roof went first, then the faith.', x: 96, y: 124 },
  cairn:     { name: 'Cairn Hollow', kind: 'Barrow', line: 'Full, and taking more.', x: 292, y: 62 },
};
const ROADS = [['harrow', 'saltmere', 1], ['harrow', 'orran', 2], ['saltmere', 'thornford', 1], ['saltmere', 'greywatch', 2], ['thornford', 'greywatch', 2], ['orran', 'cairn', 1], ['cairn', 'greywatch', 2]];
const LINE = ['thornford', 'saltmere', 'harrow', 'orran', 'cairn'];   // the reavers sweep this line; the keep bars the rest
const COMPS = { hound: { name: 'The Hound', keep: 1 }, hired: { name: 'Hired Blade', keep: 2 }, foundling: { name: 'The Foundling', keep: 1 } };
const fair = S => S.week >= S.cal.fair[0] && S.week <= S.cal.fair[1];
const snow = S => S.week >= S.cal.snow;

// a clock is filled a step at a time, over days or weeks
const CLOCKS = {
  drill: { name: 'Lesson', of: 3, done: { cards: 'train', say: 'The lesson holds. He lets you choose what to keep.' } },
  read:  { name: 'Reading', of: 3, done: { attr: { wits: 1 }, rumor: 1, flag: { read: 1 }, say: 'You know more than you did.' } },
  salt:  { name: 'The load', of: 3, done: { coin: 18, say: 'The load is sold by morning.' } },
  susp:  { name: 'Suspicion', of: 2, done: { coin: -8, name: -1, wipe: 'salt', say: 'The toll-wardens want a word. It is an expensive word.' } },
};

// what a place always offers. cost and fx may depend on the state. check: odds are shown before you commit.
const ACTS = {
  harrow: [
    { id: 'harvest', name: 'Bring in the harvest', text: 'Until the barley is in.', days: 2, fx: { coin: 5 }, when: S => S.week <= 6, until: () => 6 },
    { id: 'wood', name: 'Cut wood for the winter', text: 'Everyone is buying. Nobody pays much.', days: 2, fx: { coin: 3 }, when: S => S.week > 6 },
    { id: 'bed', name: 'A bed at the reeve’s', text: 'Straw, a roof, and his opinions.', days: 1, cost: 1, fx: { body: 5 } },
  ],
  saltmere: [
    { id: 'pans', name: 'Haul at the salt pans', text: 'Good money. Bad for the back.', days: 2, fx: { coin: 7, body: -2 } },
    { id: 'pay', name: 'Pay the Creditor', text: 'In full. It counts the coins twice.', cost: S => S.debt.owed, when: S => !S.debt.paid, fx: { debt: 'pay', name: 2, deed: 'Paid the Creditor in full' } },
    { id: 'time', name: 'Ask the Creditor for time', text: 'It has all the time there is. It may lend you some.', days: 1, when: S => !S.debt.paid && !S.debt.asked,
      check: { attr: 'presence', target: 9, win: { debt: 'time', say: 'Three more weeks. It writes the new day down twice.' }, lose: { debt: 'more', say: 'It charges you for the conversation.' } } },
    { id: 'borrow', name: 'Borrow from the Creditor', text: 'It is always glad to help.', when: S => !S.debt.paid && !S.debt.lent, fx: { coin: 12, debt: 'borrow' } },
    { id: 'boots', name: 'Buy good boots', text: 'Every road is a day shorter, to a least of one.', cost: S => fair(S) ? 6 : 8, when: S => !S.me.boots, fx: { item: 'boots' } },
    { id: 'salve', name: 'Buy a pot of salve', text: 'Use it any time outside a fight.', cost: S => fair(S) ? 3 : 4, fx: { salve: 1 } },
    { id: 'gull', name: 'Listen in the Gull', text: 'A day of other people’s business.', days: 1, cost: 1, fx: { rumor: 1 } },
    { id: 'ring', name: 'Enter the prize ring', text: 'A stake of 5 against a purse of 16.', cost: S => S.me.id === 'sellsword' ? 0 : 5, when: S => fair(S) && !S.flags.ring, foe: { foe: 'champion', ctx: 'ring' }, fair: 1 },
    { id: 'booth', name: 'The fencing-master’s booth', text: 'He sells what he knows, one trick at a time.', days: 1, cost: 10, when: S => fair(S), fx: { cards: 'fair' }, fair: 1 },
    { id: 'axe', name: 'Stand champion for the condemned', text: 'The Headsman is in town. The condemned may name a champion. Nobody ever does.', when: S => S.week === S.cal.headsman && !S.flags.axe, foe: { foe: 'headsman', ctx: 'axe' } },
  ],
  greywatch: [
    { id: 'watch', name: 'Stand a watch on the wall', text: 'Cold, dull, and paid.', days: 3, fx: S => ({ coin: S.me.id === 'sworn' ? 9 : 7 }) },
    { id: 'drill', name: 'Drill under the master-at-arms', text: 'Three days make a lesson, and a lesson is a card of your choice.', days: 1, cost: 1, when: S => S.week <= S.cal.master, until: S => S.cal.master, shows: ['drill'], fx: { clock: { drill: 1 } } },
    { id: 'muster', name: 'Ride with the muster', text: 'The garrison rides on the reavers this week. Beside it, the band is weaker.', days: 3, when: S => S.week === S.cal.muster && S.reavers.alive, foe: S => ({ foe: 'reavers', lvl: S.reavers.lvl - 2, ctx: 'reavers' }), until: S => S.cal.muster },
    { id: 'bounty', name: 'Claim the bounty', text: 'The castellan pays for reavers by the band.', when: S => !S.reavers.alive && !S.flags.bounty, fx: { coin: 12, name: 2, flag: { bounty: 1 } } },
    { id: 'petition', name: 'Petition the castellan', text: 'He gives the Thornford tollhouse to whoever has made a name. He is tired of counting.', days: 1, when: S => !S.me.holding,
      off: S => S.me.name < (S.me.id === 'sworn' ? 3 : 4) ? `He does not know you. Name ${S.me.id === 'sworn' ? 3 : 4} or more.` : S.flags.petition === S.week ? 'He has heard you this week.' : null,
      check: S => ({ attr: 'presence', target: S.me.id === 'sworn' ? 8 : 9, win: { holding: 'toll', name: 1, deed: 'Holds the Thornford tollhouse' }, lose: { flag: { petition: S.week }, say: 'He has heard better.' } }) },
  ],
  orran: [
    { id: 'infirmary', name: 'The infirmary', text: 'Brother Leech asks no questions and washes his hands sometimes.', days: 2, cost: 2, fx: { body: 9, mend: 1 } },
    { id: 'confess', name: 'Confession', text: 'Lay one card down for good. They do not ask which.', days: 1, fx: { shed: 1 } },
    { id: 'read', name: 'Read in the scriptorium', text: 'Three days among the books that survived the roof.', days: 1, when: S => !S.flags.read, shows: ['read'], fx: { clock: { read: 1 } } },
    { id: 'vigil', name: 'Keep a vigil', text: 'A night on cold stone. It steadies the hands.', days: 1, fx: { nerve: 1 }, off: S => S.me.nerve >= NERVE_MAX ? 'Your Nerve is whole.' : null },
    { id: 'relic', name: 'Touch the relic', text: 'St. Orran’s finger, shown once a year. It has more joints than it should.', days: 1, when: S => S.week === S.cal.feast && !S.flags.relic, until: S => S.cal.feast,
      fx: { mend: 9, nerve: 2, name: 1, flag: { relic: 1 }, say: 'Something closes that was open.' } },
  ],
  cairn: [
    { id: 'dig', name: 'Dig among the stones', text: 'The dead were buried with what they owned.', days: 2,
      check: { attr: 'wits', target: 8, win: { find: 1 }, lose: { fight: { foe: 'wight', ctx: 'dig' }, say: 'You dig in the wrong place. Something digs back.' } } },
    { id: 'deep', name: 'The deep chamber', text: 'Open under the dark moon. The Pale Crown is down there, and so is its owner.', days: 1, when: S => S.heard.moon && S.cal.moon.includes(S.week) && !S.flags.crown, foe: { foe: 'wight', lvl: 1, ctx: 'deep' }, until: S => S.week },
  ],
  thornford: [
    { id: 'inn', name: 'Listen at the Ferryman’s Rest', text: 'Everything that crosses the river stops here to complain.', days: 1, cost: 1, fx: { rumor: 1 } },
    { id: 'dog', name: 'Buy the ferryman’s dog', text: 'The better half of the business. One more mouth each week.', cost: 8, when: S => !S.me.comps.includes('hound'), fx: { comp: 'hound' } },
    { id: 'salt', name: 'Run salt past the toll', text: 'Three quiet nights make a load worth 18. Two loud ones bring the wardens.', days: 1, shows: ['salt', 'susp'], off: S => S.me.holding ? 'You hold the tollhouse now. You would be robbing yourself.' : null,
      check: { attr: 'finesse', target: 8, win: { clock: { salt: 1 }, say: 'Over the river, and nobody the wiser.' }, lose: { clock: { susp: 1 }, say: 'A lantern swings your way.' } } },
  ],
};

// what turns up for a week or two. ways: more than one approach to the same thing. job: paid when you reach another place in time.
const OFFERS = {
  collect: { at: ['harrow', 'saltmere'], last: 2, name: 'The miller wants a debt collected', text: 'Six for you, if he gets his twenty.', days: 1, ways: [
    { label: 'Ask', attr: 'presence', target: 9, win: { coin: 6 }, lose: { say: 'The debtor laughs, and so does his wife.' } },
    { label: 'Lean on him', attr: 'might', target: 7, win: { coin: 6, name: -1, say: 'He pays. People notice how.' }, lose: { body: -3, say: 'He has sons.' } }] },
  thief: { at: ['saltmere'], last: 1, name: 'A cutpurse works the market', text: 'The stallholders will pay to see the back of him.', days: 1, ways: [
    { label: 'Watch the crowd', attr: 'wits', target: 8, win: { coin: 5, name: 1 }, lose: { coin: -2, say: 'He finds your purse first.' } },
    { label: 'Catch his hand', attr: 'finesse', target: 8, win: { coin: 5, name: 1 }, lose: { coin: -2, say: 'He finds your purse first.' } }] },
  fever: { at: ['harrow', 'thornford'], last: 2, name: 'A fever in the lower houses', text: 'Somebody has to carry water and close eyes.', days: 2, ways: [
    { label: 'Carry water', attr: 'will', target: 8, win: { name: 2, coin: 2 }, lose: { body: -4, name: 1, say: 'You catch it. They remember that you came.' } },
    { label: 'You know this fever', need: S => S.me.id === 'crone', fx: { name: 2, coin: 3, say: 'Willow bark, boiled water, and a hard word for the priest.' } }] },
  widow: { at: ['harrow'], last: 2, name: 'The widow’s field', text: 'Nobody else will cut it.', days: 2, fx: { name: 1, coin: 2 } },
  hire: { at: ['saltmere', 'thornford'], last: 2, name: 'A blade for hire', text: 'He fights beside you: a card in your deck. Six now, two more every week.', cost: 6, when: S => !S.me.comps.includes('hired'), fx: { comp: 'hired' } },
  wagon: { at: ['harrow', 'saltmere', 'greywatch', 'thornford'], last: 1, dest: 'near', name: (S, o) => `Guard a wagon to ${PLACES[o.to].name}`, text: 'Paid on arrival, this week or next.',
    job: (S, o) => ({ name: `The wagon to ${PLACES[o.to].name}`, to: o.to, by: S.week + 1, fx: { coin: S.me.id === 'sellsword' ? 7 : 5 }, lapse: { name: -1, say: 'The wagon left without you. The carter talks.' } }) },
  letter: { at: ['harrow', 'saltmere', 'greywatch', 'thornford', 'orran'], last: 2, dest: 'far', name: (S, o) => `Carry a letter to ${PLACES[o.to].name}`, text: 'Sealed. Paid at the other end, within three weeks.',
    job: (S, o) => ({ name: `A letter for ${PLACES[o.to].name}`, to: o.to, by: S.week + 2, fx: { coin: 4, name: 1 }, lapse: { say: 'The letter is stale. You burn it.' } }) },
  pilgrims: { at: ['orran'], last: 2, dest: 'harrow', name: () => 'Guide pilgrims down to Harrow', text: 'They pay little and pray for you a great deal.',
    job: S => ({ name: 'Pilgrims for Harrow', to: 'harrow', by: S.week + 1, fx: { coin: 4, nerve: 1 }, lapse: { say: 'The pilgrims went without you. They pray for you anyway.' } }) },
};

// things that happen to you: on the road, or as a week begins. What you carry can add an option.
const EVENTS = {
  footpad: { kind: 'road', title: 'A man steps out of the hedge', text: 'He has a knife and an apology.', art: 'road', foe: 'footpad', options: [
    { label: 'Fight him', fx: { fight: { foe: 'footpad', ctx: 'road' } } },
    { label: 'Pay him', need: S => S.me.coin >= 4, needText: '4 coin', fx: { coin: -4, say: 'He thanks you. He means it.' } },
    { label: 'Run', check: { attr: 'finesse', target: 8, win: { say: 'He is not paid to chase.' }, lose: { body: -2, fight: { foe: 'footpad', ctx: 'road' }, say: 'He is faster than he looks.' } } }] },
  poacher: { kind: 'road', title: 'An arrow in the tree beside your head', text: 'A warning. Probably.', art: 'thornford', foe: 'poacher', when: S => S.week >= 3, options: [
    { label: 'Fight him', fx: { fight: { foe: 'poacher', ctx: 'road' } } },
    { label: 'Leave your purse on the path', need: S => S.me.coin >= 6, needText: '6 coin', fx: { coin: -6 } },
    { label: 'Call out your name', need: S => S.me.name >= 4, needText: 'Name 4', fx: { say: 'A long quiet. Then nothing. He has heard of you.' } },
    { label: 'Run for the bend', check: { attr: 'finesse', target: 9, win: { say: 'Two more arrows, both wide.' }, lose: { body: -4, say: 'One of them is not wide.' } } }] },
  pedlar: { kind: 'road', title: 'A pedlar shares your fire', text: 'He talks all night and watches your pack.', art: 'road', who: 'pedlar', options: [
    { label: 'Buy his salve', need: S => S.me.coin >= 3, needText: '3 coin', fx: { coin: -3, salve: 1 } },
    { label: 'Let him talk', fx: { rumor: 1 } },
    { label: 'Rob him', check: { attr: 'might', target: 7, win: { coin: 7, name: -2, say: 'He does not fight. He looks at you, which is worse.' }, lose: { body: -3, name: -1, say: 'He has a cudgel under the blanket, and practice.' } } }] },
  hanged: { kind: 'road', title: 'A hanged man at the crossroads', text: 'Nobody has cut him down. Good boots.', art: 'gallows', options: [
    { label: 'Cut him down and bury him', need: S => S.days >= 1, needText: '1 day', fx: { days: -1, name: 1, say: 'Somebody was watching from the trees. Somebody always is.' } },
    { label: 'Take the boots', need: S => !S.me.boots, needText: 'no boots of your own', fx: { item: 'boots', name: -1, say: 'They fit. That is the worst part.' } },
    { label: 'Walk on', fx: {} }] },
  pilgrims: { kind: 'road', title: 'Pilgrims, singing badly', text: 'They walk to St. Orran’s for the finger.', art: 'harrow', who: 'pilgrim', options: [
    { label: 'Share their bread', fx: { body: 3 } },
    { label: 'Ask a blessing', need: S => S.me.coin >= 1, needText: '1 coin', fx: { coin: -1, nerve: 1 } },
    { label: 'Walk on', fx: {} }] },
  flood: { kind: 'road', title: 'The stream is over the road', text: 'Brown, fast, and carrying somebody’s fence.', art: 'saltmere', when: S => !snow(S), options: [
    { label: 'Wait it out', need: S => S.days >= 1, needText: '1 day', fx: { days: -1 } },
    { label: 'Wade', check: { attr: 'might', target: 8, win: { say: 'Cold to the chest, and across.' }, lose: { body: -4, say: 'The fence finds you.' } } }] },
  wolves: { kind: 'road', title: 'Wolves keep pace on the ridge', text: 'Five. They are in no hurry.', art: 'snow', when: snow, options: [
    { label: 'Stand and shout', check: { attr: 'will', target: 8, win: { say: 'They decide you are too much trouble.' }, lose: { body: -5, say: 'One of them tests it.' } } },
    { label: 'Throw them your bread', need: S => S.me.coin >= 3, needText: '3 coin', fx: { coin: -3 } },
    { label: 'Let the dog see them off', need: S => S.me.comps.includes('hound'), needText: 'the Hound', fx: { say: 'He comes back pleased with himself.' } }] },
  foundling: { kind: 'week', title: 'A child has followed you for two days', text: 'She has not asked for anything. That is how they ask.', art: 'harrow', who: 'foundling', once: 1, when: S => ['harrow', 'saltmere', 'thornford'].includes(S.at), options: [
    { label: 'Take her in', fx: { comp: 'foundling', say: 'One more mouth. She misses nothing.' } },
    { label: 'A coin and a direction', need: S => S.me.coin >= 1, needText: '1 coin', fx: { coin: -1, name: 1 } },
    { label: 'Send her off', fx: {} }] },
  clerk: { kind: 'week', title: 'The Creditor’s clerk finds you', text: 'Wherever you are, he was there first. He only wants to remind you.', art: 'saltmere', who: 'clerk', once: 1, when: S => !S.debt.paid && S.week >= 4 && S.week <= S.debt.due, options: [
    { label: 'Pay 5 toward it', need: S => S.me.coin >= 5, needText: '5 coin', fx: { coin: -5, debt: 'part' } },
    { label: 'Nod', fx: { say: 'He writes that down too.' } }] },
  fire: { kind: 'week', title: 'Fire in the night, two roofs over', text: 'Everyone is shouting. Nobody is in charge.', art: 'fire', when: S => ['harrow', 'saltmere', 'thornford'].includes(S.at), options: [
    { label: 'Carry water', check: { attr: 'might', target: 7, win: { name: 2, say: 'The second roof is saved. They know who by.' }, lose: { body: -3, name: 1, say: 'A beam comes down. They saw you try.' } } },
    { label: 'Carry out what is not yours', fx: { coin: 6, name: -2 } },
    { label: 'Sleep on', fx: {} }] },
  bread: { kind: 'week', title: 'Bad bread', text: 'The baker says it is the rye. It is the baker.', art: 'harrow', who: 'leech', options: [
    { label: 'Sweat it out', fx: { body: -3 } },
    { label: 'Pay the leech', need: S => S.me.coin >= 2, needText: '2 coin', fx: { coin: -2 } }] },
  stranger: { kind: 'week', title: 'A stranger knows your name', text: 'That is new.', art: 'road', who: 'pilgrim', once: 1, when: S => S.me.name >= 3, options: [
    { label: 'Hear him out', fx: { rumor: 2 } },
    { label: 'Buy him a drink', need: S => S.me.coin >= 1, needText: '1 coin', fx: { coin: -1, nerve: 1, say: 'He tells it well. You almost believe it was you.' } }] },
  dream: { kind: 'week', title: 'You dream of a door under a hill', text: 'It is open. The moon is not there.', art: 'cairn', once: 1, when: S => S.me.attr.wits >= 3 && !S.heard.moon, options: [
    { label: 'Remember it', fx: { hear: 'moon' } }] },
  // these two are not drawn at random: the world sends them
  reavers: { title: 'The reavers hold the street', text: 'Nothing is open. They have seen you.', art: 'fire', foe: 'reavers', options: [
    { label: 'Fight them', fx: S => ({ fight: { foe: 'reavers', lvl: S.reavers.lvl, ctx: 'reavers' } }) },
    { label: 'Buy your way out', need: S => S.me.coin >= 5, needText: '5 coin or more', fx: { half: 1, say: 'They take half of what you carry, and count it in front of you.' } },
    { label: 'Hide', check: S => ({ attr: 'finesse', target: 8, win: { say: 'A root cellar, and somebody else’s turnips.' }, lose: { body: -3, fight: { foe: 'reavers', lvl: S.reavers.lvl, ctx: 'reavers' }, say: 'They find the cellar.' } }) }] },
  overdue: { title: 'The day came and went', text: 'The Creditor did not forget. It is standing at the foot of your bed.', art: 'saltmere', foe: 'creditor', options: [
    { label: 'Pay, with interest', need: S => S.me.coin >= S.debt.owed + 5, needText: S => `${S.debt.owed + 5} coin`, fx: S => ({ coin: -(S.debt.owed + 5), debt: 'pay', say: 'It counts the coins twice and is gone.' }) },
    { label: 'Sign what it puts in front of you', fx: { debt: 'lien', say: 'Two Debts join your deck. It will be back in three weeks.' } },
    { label: 'Refuse', fx: { fight: { foe: 'creditor', ctx: 'creditor' } } }] },
};

// what the world knows and you may not. Hearing one puts it on your calendar.
const RUMORS = {
  muster: { place: 'greywatch', text: S => `The castellan at Greywatch musters against the reavers in week ${S.cal.muster}. Those who ride with him face a weaker band.` },
  master: { place: 'greywatch', text: S => `The master-at-arms at Greywatch teaches until week ${S.cal.master}, then rides out.` },
  feast: { place: 'orran', text: S => `St. Orran’s shows its relic in week ${S.cal.feast}. They say it closes every wound.` },
  gate: { place: 'orran', text: S => `The abbey shuts its gate in week ${S.cal.gate} and opens it for nobody.` },
  moon: { place: 'cairn', text: S => `Under the dark moon, weeks ${S.cal.moon.join(' and ')}, the deep chamber at Cairn Hollow stands open.` },
  headsman: { place: 'saltmere', text: S => `The Headsman comes to Saltmere in week ${S.cal.headsman}. The condemned may name a champion.` },
  dog: { place: 'thornford', text: () => 'The ferryman at Thornford is selling his dog. It fights better than he does.' },
  salt: { place: 'thornford', text: () => 'Salt goes past the Thornford toll at night, for those with quiet feet.' },
  toll: { place: 'greywatch', text: () => 'The castellan will give the Thornford tollhouse to anyone with a name. A holding pays every week.' },
};
const ON_SIGHT = { greywatch: ['muster', 'master', 'toll'], orran: ['feast', 'gate'], thornford: ['dog', 'salt'] };   // read off the gate when you arrive

// what a won or yielded fight brings, by the reason it was fought
const SPOILS = {
  road:     { win: { coin: 4, cards: 'spoils' }, yield: { half: 1 } },
  reavers:  { win: { coin: 10, name: 3, cards: 'train', reavers: 'dead', deed: 'Broke the reavers' } },
  dig:      { win: { coin: 6, cards: 'spoils' } },
  deep:     { win: { coin: 12, name: 4, cards: 'rare', flag: { crown: 1 }, deed: 'Took the Pale Crown from Cairn Hollow' } },
  ring:     { win: { coin: 16, name: 2, flag: { ring: 1 }, deed: 'Beat the Fair’s Champion' }, yield: { flag: { ring: 1 } } },
  creditor: { win: { debt: 'void', name: 4, cards: 'rare', deed: 'Fought the Creditor and kept breathing' } },
  axe:      { win: { name: 6, cards: 'rare', flag: { axe: 1 }, deed: 'Stood champion against the Headsman' } },
};
const POOLS = { spoils: [.6, .93], train: [0, .7], fair: [0, .5], rare: [0, 0] };   // chance of a Common, then of Common or Uncommon

// ---- helpers
const fn = (v, S, o) => typeof v === 'function' ? v(S, o) : v;
const road = (a, b) => { const r = ROADS.find(r => (r[0] === a && r[1] === b) || (r[0] === b && r[1] === a)); return r ? r[2] : null; };
const near = a => ROADS.filter(r => r[0] === a || r[1] === a).map(r => r[0] === a ? r[1] : r[0]);
function roadCost(S, a, b) { const d = road(a, b); return d == null ? null : Math.max(1, d + (snow(S) ? 1 : 0) - (S.me.boots ? 1 : 0)); }
const known = (S, p) => !!(S.seen[p] || S.told[p] || near(p).some(q => S.seen[q]));
const upkeep = S => UPKEEP + (snow(S) ? 1 : 0) + S.me.comps.reduce((n, c) => n + COMPS[c].keep, 0);
const raided = S => S.reavers.alive && S.reavers.at === S.at;
const shut = S => S.at === 'orran' && S.week >= S.cal.gate;
const busy = S => !!(S.modal || S.fight || S.over);
const chron = (S, t) => { S.log.push({ w: S.week, t }); if (S.log.length > 40) S.log.shift(); };
function odds(S, attr, target, push) { const need = target - S.me.attr[attr] - (push ? PUSH : 0); let n = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b >= need) n++; return Math.round(100 * n / 36); }

// a short reading of an effect, shown before you choose
function describe(S, fx) { fx = fn(fx, S) || {}; const t = [];
  if (fx.coin) t.push(`${sg(fx.coin)} coin`); if (fx.half) t.push('half your purse'); if (fx.body) t.push(`${sg(fx.body)} Body`); if (fx.nerve) t.push(`${sg(fx.nerve)} Nerve`); if (fx.name) t.push(`${sg(fx.name)} Name`);
  if (fx.days) t.push(`${sg(fx.days)} day`); if (fx.attr) for (const k in fx.attr) t.push(`${sg(fx.attr[k])} ${ATTRS[k]}`);
  if (fx.mend) t.push(fx.mend > 1 ? 'mends every Wound' : 'mends a Wound'); if (fx.item === 'boots') t.push('good boots'); if (fx.salve) t.push('a pot of salve'); if (fx.rumor) t.push(fx.rumor > 1 ? 'two rumors' : 'a rumor'); if (fx.hear) t.push('a rumor');
  if (fx.comp) t.push(`${COMPS[fx.comp].name} joins you`); if (fx.holding) t.push('a holding'); if (fx.cards) t.push('choose a card'); if (fx.shed) t.push('lay a card down'); if (fx.find) t.push('a find');
  if (fx.clock) for (const k in fx.clock) t.push(`${CLOCKS[k].name} +1`); if (fx.fight) t.push(`a fight: ${FOES[fx.fight.foe].name}`);
  if (fx.debt) t.push({ pay: 'the debt is cleared', time: 'three more weeks', more: '6 more owed', borrow: '16 more owed', part: '5 less owed', lien: 'two Debt cards', void: 'the debt is void' }[fx.debt]);
  return t.join(' · '); }

function die(S, why) { S.over = { result: 'dead', why, week: S.week }; S.modal = null; S.queue = []; S.fight = null; chron(S, why); return true; }
function hear(S, id, out) { if (S.heard[id]) return false; S.heard[id] = 1; S.told[RUMORS[id].place] = 1; const t = RUMORS[id].text(S); if (out) out.push(`“${t}”`); chron(S, `Heard: ${t}`); return true; }
function rumor(S, out) { const left = Object.keys(RUMORS).filter(id => !S.heard[id]); if (!left.length) { out.push('Nothing you have not heard already.'); return; } hear(S, pick(S, left), out); }
function offerCards(S, pool) { const [c, u] = POOLS[pool], ids = [];
  while (ids.length < 3) { const r = rand(S), t = r < c ? 0 : r < u ? 1 : 2, id = pick(S, Object.keys(CARDS).filter(k => CARDS[k].tier === t && CARDS[k].type !== 'companion' && k !== 'strike' && k !== 'guard')); if (!ids.includes(id)) ids.push(id); }
  return ids; }

// make an effect happen; returns the lines that tell what happened
function apply(S, fx, out) { const m = S.me; fx = fn(fx, S) || {}; out = out || [];
  if (fx.say) out.push(fx.say);
  if (fx.half) { const n = Math.max(Math.min(5, m.coin), Math.ceil(m.coin / 2)); m.coin -= n; out.push(`−${n} coin.`); }
  if (fx.coin) { const d = fx.coin < 0 ? -Math.min(m.coin, -fx.coin) : fx.coin; m.coin += d; if (d) out.push(`${sg(d)} coin.`); }
  if (fx.body) { const was = m.body; m.body = Math.min(m.max, m.body + fx.body); if (m.body !== was) out.push(`${sg(m.body - was)} Body.`); }
  if (fx.nerve) { const was = m.nerve; m.nerve = Math.max(0, Math.min(NERVE_MAX, m.nerve + fx.nerve)); if (m.nerve !== was) out.push(`${sg(m.nerve - was)} Nerve.`); }
  if (fx.name) { m.name += fx.name; out.push(`${sg(fx.name)} Name.`); }
  if (fx.days) { S.days = Math.max(0, S.days + fx.days); out.push(`${sg(fx.days)} day.`); }
  if (fx.attr) for (const k in fx.attr) { m.attr[k] += fx.attr[k]; out.push(`${sg(fx.attr[k])} ${ATTRS[k]}.`); }
  if (fx.mend) { let n = 0; for (let i = m.deck.length - 1; i >= 0 && n < fx.mend; i--) if (m.deck[i] === 'wound') { m.deck.splice(i, 1); n++; } if (n) out.push(`${plural(n, 'Wound')} mended.`); }
  if (fx.item === 'boots') { m.boots = 1; out.push('Good boots. Every road is a day shorter.'); }
  if (fx.salve) { m.salve += fx.salve; out.push('A pot of salve.'); }
  if (fx.rumor) for (let i = 0; i < fx.rumor; i++) rumor(S, out);
  if (fx.hear) hear(S, fx.hear, out);
  if (fx.comp && !m.comps.includes(fx.comp)) { m.comps.push(fx.comp); m.deck.push(fx.comp); out.push(`${COMPS[fx.comp].name} joins you: a card in your deck, and ${COMPS[fx.comp].keep} more coin each week.`); }
  if (fx.holding) { m.holding = fx.holding; out.push('The Thornford tollhouse is yours. It pays 3 coin every week.'); }
  if (fx.flag) Object.assign(S.flags, fx.flag);
  if (fx.deed) S.deeds.push(fx.deed);
  if (fx.reavers) { S.reavers.alive = false; out.push('The roads are open again. Greywatch pays a bounty.'); }
  if (fx.debt) { const d = S.debt;
    if (fx.debt === 'pay' || fx.debt === 'void') { d.paid = true; for (let i = m.deck.length - 1; i >= 0; i--) if (m.deck[i] === 'debt') m.deck.splice(i, 1); out.push(fx.debt === 'pay' ? 'The debt is paid.' : 'The debt is void.'); }
    if (fx.debt === 'time') { d.due += 3; d.asked = true; out.push(`Due in week ${d.due}.`); } if (fx.debt === 'more') { d.owed += 6; d.asked = true; out.push(`You owe ${d.owed}.`); }
    if (fx.debt === 'borrow') { d.owed += 16; d.lent = true; out.push(`You owe ${d.owed}.`); } if (fx.debt === 'part') { d.owed -= 5; out.push(`You owe ${d.owed}.`); }
    if (fx.debt === 'lien') { m.deck.push('debt', 'debt'); d.owed += 8; d.due = S.week + 2; out.push(`You owe ${d.owed}, due in week ${d.due}.`); } }
  if (fx.find) { const r = rand(S);
    if (r < .45) apply(S, { coin: 9, say: 'Grave silver, black with age.' }, out); else if (r < .75) apply(S, { cards: 'spoils', say: 'A blade, wrapped in what used to be a cloak.' }, out);
    else apply(S, S.heard.moon ? { coin: 6, say: 'A handful of rings.' } : { coin: 4, hear: 'moon', say: 'A few coins, and a carved stone you can read.' }, out); }
  if (fx.clock) for (const k in fx.clock) { const C = CLOCKS[k]; S.clocks[k] = (S.clocks[k] || 0) + fx.clock[k]; out.push(`${C.name}: ${Math.min(C.of, S.clocks[k])} of ${C.of}.`);
    if (S.clocks[k] >= C.of) { S.clocks[k] = 0; if (C.done.wipe) S.clocks[C.done.wipe] = 0; apply(S, C.done, out); } }
  if (fx.cards) S.queue.push({ kind: 'cards', ids: offerCards(S, fx.cards) });
  if (fx.shed) S.queue.push({ kind: 'shed' });
  if (fx.fight) S.queue.push({ kind: 'fight', foe: fx.fight.foe, lvl: fx.fight.lvl || 0, ctx: fx.fight.ctx });
  return out; }

// show the next thing that is waiting
function advance(S) { if (S.over) return; if (S.me.body <= 0) return die(S, `Died in week ${S.week}${S.cause ? ': ' + S.cause.toLowerCase() : ''}.`);
  while (!S.modal && !S.fight && S.queue.length) { const q = S.queue.shift();
    if (q.kind === 'fight') { Fight.begin(S, q.foe, q.lvl); S.ctx = q.ctx; chron(S, `A fight: ${FOES[q.foe].name}.`); }
    else if (q.kind === 'event') { if (q.id === 'reavers' && !raided(S)) continue; S.modal = q; }
    else S.modal = q; } }
function result(S, title, lines, extra) { S.modal = Object.assign({ kind: 'result', title, lines }, extra); }

// ---- starting
function start(hero, seed) { const H = HEROES[hero];
  const S = { v: 1, seed: seed | 0, week: 1, days: DAYS, at: 'harrow', over: null, modal: null, queue: [], fight: null, ctx: null, note: null,
    me: { id: hero, body: H.body, max: H.body, nerve: H.nerve, coin: H.coin, name: 0, attr: Object.assign({}, H.attr), deck: H.deck.slice(), comps: [], boots: 0, salve: 0, holding: null },
    seen: { harrow: 1 }, told: { saltmere: 1 }, heard: {}, cal: null, debt: { owed: START_DEBT, due: 8, paid: false, asked: false, lent: false, called: 0 },
    reavers: null, offers: {}, jobs: [], clocks: {}, flags: {}, deeds: [], log: [] };
  S.cal = { fair: [5, 6], snow: 10, muster: 3 + (rand(S) < .5 ? 0 : 1), master: 6, feast: 7, gate: 11, moon: [4, 9], headsman: 11 };
  const far = rand(S) < .5; S.reavers = { i: far ? 4 : 0, dir: far ? -1 : 1, at: LINE[far ? 4 : 0], next: LINE[far ? 3 : 1], lvl: 1, alive: true };
  if (hero === 'crone') { rumor(S, []); rumor(S, []); }
  for (const p in PLACES) S.offers[p] = []; stock(S); stock(S);
  chron(S, 'Autumn, at Harrow. Twelve weeks until the year turns.');
  result(S, 'Autumn, at Harrow', [`You owe the Creditor at Saltmere ${START_DEBT} coin, due in week ${S.debt.due}.`, 'There are reavers on the road, and the first snow comes in week 10.',
    'You have six days each week and cannot be everywhere. Stay alive until the year turns, and make your name weigh something.'], { art: 'harrow', go: 'Begin' });
  return S; }

// fresh offers for the places, and the stale ones cleared away
function stock(S) { for (const p in PLACES) { const list = S.offers[p] = S.offers[p].filter(o => o.until >= S.week); if (list.length >= 2 || rand(S) > .6) continue;
    const ids = Object.keys(OFFERS).filter(id => OFFERS[id].at.includes(p) && !list.some(o => o.id === id) && (!OFFERS[id].when || OFFERS[id].when(S))); if (!ids.length) continue;
    const id = pick(S, ids), O = OFFERS[id], o = { id, until: S.week + O.last - 1 };
    if (O.dest === 'near') o.to = pick(S, near(p)); else if (O.dest === 'far') { const far = Object.keys(PLACES).filter(q => q !== p && !near(p).includes(q) && q !== 'cairn'); o.to = pick(S, far); } else if (O.dest) o.to = O.dest;
    if (o.to && S.jobs.some(j => j.to === o.to && j.id === id)) continue; list.push(o); } }

// ---- what the page reads
function places(S) { const r = S.reavers; return Object.keys(PLACES).map(id => { const P = PLACES[id], k = known(S, id), cost = roadCost(S, S.at, id);
  return { id, x: P.x, y: P.y, name: k ? P.name : null, kind: k ? P.kind : null, here: id === S.at, seen: !!S.seen[id], known: k, shown: k || near(id).some(q => known(S, q)), cost, can: cost != null && cost <= S.days,
    reavers: r.alive && r.at === id, reaversNext: r.alive && r.next === id, mine: S.me.holding && id === 'thornford', marks: calendar(S).filter(c => c.place === id && c.to >= S.week).map(c => c.short + ' ' + (c.from === c.to ? c.from : c.from + '–' + c.to)) }; }); }
function roads(S) { return ROADS.map(([a, b, d]) => ({ a, b, days: Math.max(1, d + (snow(S) ? 1 : 0) - (S.me.boots ? 1 : 0)), shown: known(S, a) || known(S, b) })); }
function calendar(S) { const c = S.cal, h = S.heard, L = [];
  L.push({ id: 'fair', from: c.fair[0], to: c.fair[1], short: 'Fair', label: 'The Salt Fair', place: 'saltmere', text: 'Cheaper goods, a prize ring, and a fencing-master’s booth.' });
  if (!S.debt.paid) L.push({ id: 'debt', from: S.debt.due, to: S.debt.due, short: 'Debt', label: 'Debt day', place: 'saltmere', text: `${S.debt.owed} coin to the Creditor, by the end of the week.`, bad: 1 });
  L.push({ id: 'snow', from: c.snow, to: WEEKS, short: 'Snow', label: 'The snow', place: null, text: 'Every road costs a day more, and bread costs more.', bad: 1 });
  if (h.muster && S.reavers.alive) L.push({ id: 'muster', from: c.muster, to: c.muster, short: 'Muster', label: 'The muster', place: 'greywatch', text: 'Ride with the garrison against a weaker band.' });
  if (h.master) L.push({ id: 'master', from: c.master, to: c.master, short: 'Last drill', label: 'The master-at-arms rides out', place: 'greywatch', text: 'The last week to learn from him.' });
  if (h.feast) L.push({ id: 'feast', from: c.feast, to: c.feast, short: 'Feast', label: 'St. Orran’s feast', place: 'orran', text: 'The relic mends every Wound.' });
  if (h.gate) L.push({ id: 'gate', from: c.gate, to: WEEKS, short: 'Shut', label: 'The abbey shuts its gate', place: 'orran', text: 'Nothing to be had there until spring.', bad: 1 });
  if (h.moon) for (const w of c.moon) L.push({ id: 'moon' + w, from: w, to: w, short: 'Dark moon', label: 'The dark moon', place: 'cairn', text: 'The deep chamber at Cairn Hollow stands open.' });
  if (h.headsman) L.push({ id: 'axe', from: c.headsman, to: c.headsman, short: 'Headsman', label: 'The Headsman', place: 'saltmere', text: 'The condemned may name a champion.' });
  for (const j of S.jobs) L.push({ id: 'job' + j.name, from: j.by, to: j.by, short: 'Due', label: j.name, place: j.to, text: `Be there by the end of week ${j.by}: ${describe(S, j.fx)}.`, job: 1 });
  return L.sort((a, b) => a.from - b.from); }

// everything on offer where you stand
function actions(S) { if (raided(S) || shut(S)) return [];
  const view = (D, key, o) => { const days = D.days || 0, cost = fn(D.cost, S) || 0, check = fn(D.check, S), foe = fn(D.foe, S), fx = fn(D.fx, S);
    let off = D.off ? D.off(S) : null; if (!off && days > S.days) off = `Needs ${plural(days, 'day')}.`; if (!off && cost > S.me.coin) off = `Needs ${cost} coin.`;
    const ways = D.ways ? D.ways.filter(w => !w.need || w.need(S)).map((w, i) => ({ i: D.ways.indexOf(w), label: w.label, attr: w.attr, target: w.target, odds: w.attr ? odds(S, w.attr, w.target) : null, hint: w.attr ? describe(S, w.win) : describe(S, w.fx) })) : null;
    return { key, name: fn(D.name, S, o), text: fn(D.text, S, o), days, cost, off, ways, offer: !!o, fair: !!D.fair, until: o ? o.until : D.until ? D.until(S) : null,
      check: check ? { attr: check.attr, target: check.target, odds: odds(S, check.attr, check.target), win: describe(S, check.win), lose: describe(S, check.lose) } : null,
      foe: foe ? foe.foe : null, hint: D.job ? describe(S, D.job(S, o).fx) + ' on arrival' : foe ? `a fight: ${FOES[foe.foe].name}` : fx ? describe(S, fx) : '',
      clocks: (D.shows || []).map(k => ({ name: CLOCKS[k].name, n: S.clocks[k] || 0, of: CLOCKS[k].of, bad: k === 'susp' })) }; };
  return ACTS[S.at].filter(D => !D.when || D.when(S)).map(D => view(D, 'a:' + D.id)).concat(S.offers[S.at].map((o, i) => !OFFERS[o.id].when || OFFERS[o.id].when(S) ? view(OFFERS[o.id], 'o:' + i, o) : null).filter(Boolean)); }
const find = (S, key) => { const [k, id] = key.split(':'); if (k === 'a') { const D = ACTS[S.at].find(d => d.id === id); return D ? { D } : null; } const o = S.offers[S.at][+id]; return o ? { D: OFFERS[o.id], o, i: +id } : null; };

// ---- what you do
function spend(S, D, o) { S.days -= D.days || 0; S.me.coin -= fn(D.cost, S) || 0; if (o) S.offers[S.at].splice(S.offers[S.at].indexOf(o), 1); }
function act(S, key, way) { if (busy(S) || raided(S) || shut(S)) return false; const f = find(S, key); if (!f) return false; const { D, o } = f, v = actions(S).find(a => a.key === key); if (!v || v.off) return false;
  const name = fn(D.name, S, o), W = D.ways && way != null ? D.ways[way] : null; if (D.ways && (!W || (W.need && !W.need(S)))) return false;
  if (D.foe) { S.modal = { kind: 'dare', key }; return true; }                                  // you see the enemy before you commit
  if ((W && W.attr) || D.check) { S.modal = { kind: 'check', key, way: W ? way : null, push: false }; return true; }   // the odds come first
  spend(S, D, o); S.cause = name; let lines;
  if (D.job) { const j = D.job(S, o); j.id = o.id; S.jobs.push(j); lines = [`Be at ${PLACES[j.to].name} by the end of week ${j.by}.`]; } else lines = apply(S, W ? W.fx : D.fx);
  S.note = { title: name, lines }; chron(S, `${name}. ${lines.join(' ')}`); advance(S); return true; }

// the spec of the check on the table, wherever it came from
function checkSpec(S) { const m = S.modal; if (!m || m.kind !== 'check') return null;
  if (m.ev) { const E = EVENTS[m.ev], O = E.options[m.opt]; return Object.assign({ title: O.label, from: E.title }, fn(O.check, S)); }
  const f = find(S, m.key); if (!f) return null; const W = m.way != null ? f.D.ways[m.way] : null, c = W || fn(f.D.check, S);
  return { title: W ? W.label : fn(f.D.name, S, f.o), from: W ? fn(f.D.name, S, f.o) : null, attr: c.attr, target: c.target, win: c.win, lose: c.lose, D: f.D, o: f.o }; }
function push(S) { const m = S.modal; if (!m || m.kind !== 'check' || (!m.push && S.me.nerve < 1)) return false; m.push = !m.push; return true; }
function back(S) { const m = S.modal; if (!m) return false; if (m.kind === 'check') { S.modal = m.ev ? { kind: 'event', id: m.ev } : null; return true; } if (m.kind === 'dare') { S.modal = null; return true; } return false; }
function roll(S) { const m = S.modal, C = checkSpec(S); if (!C) return false; if (C.D) spend(S, C.D, C.o); if (m.push) S.me.nerve--; S.cause = C.from || C.title;
  const a = 1 + Math.floor(rand(S) * 6), b = 1 + Math.floor(rand(S) * 6), add = S.me.attr[C.attr] + (m.push ? PUSH : 0), ok = a + b + add >= C.target, lines = apply(S, ok ? C.win : C.lose);
  chron(S, `${C.from ? C.from + ': ' : ''}${C.title}. ${ok ? 'It works.' : 'It does not.'} ${lines.join(' ')}`);
  result(S, C.title, lines, { dice: [a, b], add, attr: C.attr, target: C.target, ok, pushed: m.push }); return true; }

// an answer to whatever is on the table
function choose(S, i) { const m = S.modal; if (!m) return false;
  if (m.kind === 'result') { S.modal = null; advance(S); return true; }
  if (m.kind === 'dare') { const f = find(S, m.key); if (!f || i !== 0) return back(S); const foe = fn(f.D.foe, S); spend(S, f.D, f.o); S.modal = null; S.queue.unshift({ kind: 'fight', foe: foe.foe, lvl: foe.lvl || 0, ctx: foe.ctx }); advance(S); return true; }
  if (m.kind === 'event') { const E = EVENTS[m.id], O = E.options[i]; if (!O || (O.need && !O.need(S))) return false;
    if (O.check) { S.modal = { kind: 'check', ev: m.id, opt: i, push: false }; return true; }
    S.cause = E.title; const lines = apply(S, O.fx); chron(S, `${E.title}: ${O.label.toLowerCase()}. ${lines.join(' ')}`); S.modal = null; if (lines.length) result(S, E.title, lines); else advance(S); return true; }
  if (m.kind === 'cards') { if (i >= 0 && m.ids[i]) { S.me.deck.push(m.ids[i]); chron(S, `${CARDS[m.ids[i]].name} joins your deck.`); } S.modal = null; advance(S); return true; }
  if (m.kind === 'shed') { if (i >= 0 && S.me.deck[i] != null && S.me.deck.length > 5) { const id = S.me.deck.splice(i, 1)[0]; if (COMPS[id]) S.me.comps.splice(S.me.comps.indexOf(id), 1); chron(S, `You lay ${CARDS[id].name} down.`); } S.modal = null; advance(S); return true; }
  return false; }

// whatever is on the table, made ready to show
function table(S) { const m = S.modal; if (!m) return null;
  if (m.kind === 'event') { const E = EVENTS[m.id]; return { kind: 'event', title: E.title, text: E.text, art: E.art, who: E.who, foe: E.foe, lvl: E.foe === 'reavers' ? S.reavers.lvl : 0,
    options: E.options.map(O => { const ok = !O.need || O.need(S), c = fn(O.check, S); return { label: O.label, off: ok ? null : `Needs ${fn(O.needText, S)}`, hint: c ? `fail: ${describe(S, c.lose) || 'nothing'}` : describe(S, O.fx), check: c ? { attr: c.attr, target: c.target, odds: odds(S, c.attr, c.target) } : null }; }) }; }
  if (m.kind === 'dare') { const f = find(S, m.key), foe = fn(f.D.foe, S); return { kind: 'dare', title: fn(f.D.name, S, f.o), text: fn(f.D.text, S, f.o), foe: foe.foe, lvl: foe.lvl || 0, days: f.D.days || 0, cost: fn(f.D.cost, S) || 0, win: describe(S, (SPOILS[foe.ctx] || {}).win) }; }
  if (m.kind === 'check') { const C = checkSpec(S); return { kind: 'check', title: C.title, from: C.from, attr: C.attr, target: C.target, have: S.me.attr[C.attr], push: m.push, canPush: m.push || S.me.nerve > 0, odds: odds(S, C.attr, C.target, m.push),
    win: describe(S, C.win) || 'nothing lost', lose: describe(S, C.lose) || 'nothing gained', days: C.D ? C.D.days || 0 : 0, cost: C.D ? fn(C.D.cost, S) || 0 : 0 }; }
  return m; }

function travel(S, to) { if (busy(S)) return false; const c = roadCost(S, S.at, to); if (c == null || c > S.days) return false;
  S.days -= c; S.at = to; S.seen[to] = 1; const lines = [`${plural(c, 'day')} on the road.`], news = (ON_SIGHT[to] || []).filter(id => hear(S, id)).length; if (news) lines.push(`There is news at the gate: ${news} more on your calendar.`);
  S.jobs = S.jobs.filter(j => { if (j.to !== to) return true; lines.push(`${j.name}: delivered.`); apply(S, j.fx, lines); return false; });
  S.note = { title: `You reach ${PLACES[to].name}`, lines }; chron(S, `To ${PLACES[to].name}. ${lines.join(' ')}`);
  if (rand(S) < .3 + (snow(S) ? .15 : 0) + (c >= 2 ? .1 : 0)) { const e = draw(S, 'road'); if (e) S.queue.push({ kind: 'event', id: e }); }
  if (raided(S)) S.queue.push({ kind: 'event', id: 'reavers' });
  advance(S); return true; }
function draw(S, kind) { const ids = Object.keys(EVENTS).filter(id => EVENTS[id].kind === kind && !(EVENTS[id].once && S.flags['ev_' + id]) && (!EVENTS[id].when || EVENTS[id].when(S)) && id !== S.flags.lastEv); if (!ids.length) return null;
  const id = pick(S, ids); S.flags['ev_' + id] = 1; S.flags.lastEv = id; return id; }
function salve(S) { if (busy(S) || !S.me.salve || S.me.body >= S.me.max) return false; S.me.salve--; const lines = apply(S, { body: 6 }); S.note = { title: 'A pot of salve', lines }; return true; }

// the week turns: rest, pay, and the world moves
function endWeek(S) { if (busy(S)) return false; const m = S.me, lines = [], r = S.reavers;
  if (S.days > 0) { if (S.at === 'cairn') lines.push('No roof at Cairn Hollow. The idle days do you no good.'); else { const was = m.body; m.body = Math.min(m.max, m.body + S.days); if (m.body > was) lines.push(`${plural(S.days, 'idle day')}: +${m.body - was} Body.`); } }
  if (m.holding) { m.coin += 3; lines.push('The tollhouse pays 3 coin.'); }
  const need = upkeep(S); if (m.coin >= need) { m.coin -= need; lines.push(`Bread and a roof: −${need} coin.`); } else { lines.push(`You cannot pay for bread${m.coin ? `: −${m.coin} coin, and` : ':'} −3 Body.`); m.coin = 0; m.body -= 3; }
  if (m.body <= 0) return die(S, `Starved in week ${S.week}.`);
  S.jobs = S.jobs.filter(j => { if (j.by > S.week) return true; apply(S, j.lapse, lines); return false; });
  S.week++; S.note = null;
  if (S.week > WEEKS) { S.over = { result: 'wintered', week: WEEKS }; if (!S.debt.paid) { m.name -= 3; S.deeds.push(`Still owes the Creditor ${S.debt.owed}`); } chron(S, 'The year turns.'); return true; }
  S.days = DAYS;
  if (S.week === S.cal.snow) lines.push('The first snow. Every road costs a day more, and so does bread.');
  if (r.alive) { if (S.week % 3 === 1) { r.lvl++; lines.push('The reavers have grown bolder.'); }
    r.i += r.dir; r.at = LINE[r.i]; if (r.i + r.dir < 0 || r.i + r.dir >= LINE.length) r.dir = -r.dir; r.next = LINE[r.i + r.dir];
    lines.push(known(S, r.at) ? `The reavers are at ${PLACES[r.at].name}.` : 'The reavers have moved on, somewhere out of your sight.'); }
  stock(S); chron(S, `Week ${S.week}. ${lines.join(' ')}`);
  if (!S.debt.paid && S.week > S.debt.due && S.debt.called !== S.debt.due) { S.debt.called = S.debt.due; S.queue.push({ kind: 'event', id: 'overdue' }); }
  if (raided(S)) S.queue.push({ kind: 'event', id: 'reavers' }); else if (rand(S) < .38) { const e = draw(S, 'week'); if (e) S.queue.push({ kind: 'event', id: e }); }
  result(S, `Week ${S.week}`, lines, { art: snow(S) ? 'snow' : null, turn: 1 }); return true; }

// ---- the fight, passed through, and what follows it
function settle(S) { const F = S.fight; if (!F || !F.done) return; const how = F.done, K = FOES[F.foe.id], sp = SPOILS[S.ctx] || {}, last = F.last.slice(-3); S.fight = null; S.ctx = null;
  if (how === 'dead') return die(S, `Killed by ${K.name} in week ${S.week}.`);
  const lines = how === 'yield' ? apply(S, sp.yield || {}) : apply(S, sp.win || {}); if (how === 'broke') apply(S, { nerve: 1, say: 'You let it end there.' }, lines);
  chron(S, `${K.end[how] || K.end.slain} ${lines.join(' ')}`); result(S, K.end[how] || K.end.slain, lines, { who: F.foe.id, last }); }
function card(S, uid) { const ok = Fight.play(S, uid); settle(S); return ok; }
function nerve(S) { return Fight.nerve(S); }
function endRound(S) { const ok = Fight.endRound(S); settle(S); return ok; }
function yieldFight(S) { const ok = Fight.yieldNow(S); settle(S); return ok; }

const title = n => n >= 16 ? 'The March will remember you' : n >= 11 ? 'Spoken of at Greywatch' : n >= 7 ? 'A name on the salt road' : n >= 3 ? 'Known in Harrow' : 'Nobody in particular';

const api = { WEEKS, DAYS, NERVE_MAX, PUSH, ATTRS, HEROES, PLACES, ROADS, ACTS, COMPS, CLOCKS, EVENTS, RUMORS, snow, fair, raided, shut, upkeep, odds, describe, roadCost, known, title,
  start, places, roads, calendar, actions, table, act, push, back, roll, choose, travel, salve, endWeek, card, nerve, endRound, yieldFight };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.World = api;
})(typeof self !== 'undefined' ? self : this);
