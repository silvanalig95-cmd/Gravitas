// Gravitas — the quests catalogue, as data. A design document, not rules: nothing here is wired into the game.
// A quest is a long goal that spans several places and changes which roads the player wants. Seven kinds:
// ambitions (chosen at the start, with a visible measure), oaths (sworn to somebody), debts (what is owed, either
// way), hunts (for a named enemy), pilgrimages and errands (which need certain kinds of place), vendettas (which
// hunt the player), and mythic quests (each the only way to one mythic reward).
// QUESTS is the list. CONDITIONS is every kind of step condition used, so the game needs to know only those.
// PROCESS is how to make more. quests.md is written from this file by make-rewards.js: change the data, not the page.
// Reward ids are those of rewards.js. Enemy names are those of design/combat/catalogue.js and play/road/fight.js.
// Numbers are set against the prototypes: a fight pays 10 to 30 coin, Health is 24 to 40, a place is 3 to 7 steps.
// Tiers: 0 common, 1 uncommon, 2 rare, 3 legendary, 4 mythic. A quest’s tier is how seldom it is offered.
(function (root) {
'use strict';

const FAMILIES = ['town', 'hold', 'holy', 'wild', 'ruin', 'war', 'under', 'water', 'uncanny', 'outcast'];
const KINDS = {
  ambition:   { title: 'Ambitions', intro: 'Chosen at the start, one to a run. A run-long aim with a measure the player can always see, and marks along the way that pay before the end does.' },
  oath:       { title: 'Oaths', intro: 'Sworn to somebody, at a door or an unknown step. An oath is a rule you carry: it closes something you would otherwise do, and breaking it is always possible and never free.' },
  debt:       { title: 'Debts', intro: 'What is owed, to you or by you. A debt has a sum, a date, and somebody who comes when the date passes.' },
  hunt:       { title: 'Hunts', intro: 'For a named enemy. Each hunt finds its quarry a different way: sightings, questions, bait, depth, a weakness to be learned, a race.' },
  pilgrimage: { title: 'Pilgrimages and errands', intro: 'Something carried, or somewhere reached, that needs certain kinds of place in a certain order.' },
  vendetta:   { title: 'Vendettas', intro: 'Quests that hunt the player. Each has a trigger, a trail that shortens, a thing that happens when it runs out, and ways to end it.' },
  mythic:     { title: 'Mythic quests', intro: 'Four. Each is the only way to one mythic reward, and each asks for a way of playing before it gives the thing that rewards it.' },
};
// every kind of step condition. A step is done when its condition is met; the fields are what the game must track.
const CONDITIONS = {
  reach:   { name: 'Reach', says: 'Enter a place of a family, a number of times, or that many different families.', fields: 'family, n, distinct, late (depth it must be at), on (places from where it was given)' },
  leave:   { name: 'Leave by the way out', says: 'Finish a place of a family, having beaten its boss, perhaps under a condition.', fields: 'family, n, with (a condition that must hold for the whole stay)' },
  win:     { name: 'Win a fight', says: 'Beat a kind of enemy, in a way.', fields: 'what (a foe, a nature, boss, gate, band), n, how (slay, break, any), with (a rule kept during the fight)' },
  carry:   { name: 'Carry', says: 'Have a thing with you for a number of places, or until it is delivered.', fields: 'thing, places, slot (the slot or count it uses)' },
  deliver: { name: 'Deliver', says: 'Bring a thing or a person to a family of place.', fields: 'thing, to, late, on' },
  hold:    { name: 'Hold a burden', says: 'Keep a burden in the deck, or keep a number of them.', fields: 'burden, n, places' },
  refuse:  { name: 'Refuse', says: 'Turn down a thing the game offers: a door, a card, a service, a yield, a follower.', fields: 'what, n' },
  pay:     { name: 'Pay', says: 'Hand over coin, Health, a card, or a thing.', fields: 'what, n, to' },
  have:    { name: 'Have', says: 'Own a number of something at one moment.', fields: 'what (coin, followers, relics, cards, Wounds, Debts), n, at (the moment it is counted)' },
  use:     { name: 'Use', says: 'Take a kind of step or use a key.', fields: 'what (a service, a door kind, a key), n, at' },
  never:   { name: 'Never', says: 'A deed that must not be done while the quest runs.', fields: 'what, places' },
  keep:    { name: 'Keep', says: 'Keep a follower, a rule, or a piece of gear for a number of places.', fields: 'what, places' },
  deck:    { name: 'Deck', says: 'The fight deck is in a shape.', fields: 'max, min, none (a kind of card it must not hold), places' },
  count:   { name: 'Count', says: 'A running total reaches a number. Used by ambitions.', fields: 'of, n' },
  law:     { name: 'Law', says: 'Live under laws: a number of different ones, or one kept or broken.', fields: 'n, distinct, kept, broken, used (its grant)' },
  find:    { name: 'Find', says: 'Take a clue where it is offered: a door, a deal, a venture’s find.', fields: 'clue, at, n' },
  arrive:  { name: 'Arrive in a state', says: 'Come to a place with a condition already true.', fields: 'family, with' },
  survive: { name: 'Survive', says: 'Last a number of rounds, or a fight, under a rule.', fields: 'rounds, with' },
  choose:  { name: 'Choose', says: 'A fork in the quest. Each branch names its own end.', fields: 'between' },
  clock:   { name: 'Clock', says: 'A count that runs against the player. Used by vendettas and by errands with a date.', fields: 'start, falls (what shortens it), stalls (what stops it), at0 (what happens)' },
};

const list = s => (s ? s.split(' ') : []);
const QUESTS = [];
const s = (text, type, o) => ({ text, cond: Object.assign({ type }, o || {}) });
const ref = id => ({ ref: id });
const coin = n => ({ coin: n });
const txt = t => ({ text: t });
// quest(kind, id, name, tier, o): o.line flavour, o.hint, o.who and o.at and o.step (the giver), o.needs (families the steps want),
// o.d depth, o.steps, o.carry { text, burden, slot, thing, rule }, o.fail, o.abandon, o.reward, o.roads, o.measure, o.trail, o.best, o.n
function quest(kind, id, name, tier, o) {
  QUESTS.push({ id, kind, name, tier, line: o.line, hint: o.hint, giver: { who: o.who, at: list(o.at || 'any'), step: o.step || 'door' }, fits: list(o.at || 'any'), needs: list(o.needs),
    depth: o.d || 'any', steps: o.steps, carry: o.carry, fail: o.fail || null, abandon: o.abandon || null, reward: o.reward || [], roads: o.roads,
    measure: o.measure || null, trail: o.trail || null, best: !!o.best, note: o.n || null }); }
const mark = (at, r, text) => ({ at, ref: r || null, text: text || null });

// ======================================================================================================================
// AMBITIONS (15). Chosen at the start. measure: what is counted, the target, and the marks that pay on the way.
// ======================================================================================================================
quest('ambition', 'every-kind-of-ground', 'Every Kind of Ground', 0, { line: 'See all of it before it goes. It is going.',
  hint: 'A wanderer’s aim. Pays for new ground and never for staying.', who: 'Yourself', step: 'start',
  steps: [s('Set foot in all ten families of place.', 'reach', { family: 'any', n: 10, distinct: true })],
  measure: { of: 'Families of place entered', target: 10, marks: [mark(4, 'blessed-of-the-road'), mark(7, 'palmers-sandals'), mark(10, 'vagabonds-boots', 'And your maximum Health rises by 4.')] },
  carry: { text: 'No burden. From the fourth mark on, entering a family you have already seen twice running costs 1 Nerve at the gate: you are restless.', rule: 'Lose 1 Nerve at the gate of a family entered twice running.' },
  fail: 'Cannot be failed. It can be outlived: the uncanny and the places under the ground are seldom offered early.', abandon: 'Ambitions are not abandoned.',
  reward: [ref('vagabonds-boots'), txt('Maximum Health rises by 4.')], roads: 'Always the family not yet seen, whatever bars the road to it.' });
quest('ambition', 'die-owing-nothing', 'Die Owing Nothing', 1, { line: 'Borrow like a lord. Pay like a peasant: in full.',
  hint: 'Take on debt and clear it, again and again. Pays in credit.', who: 'Yourself', step: 'start', needs: 'town',
  steps: [s('Clear 6 Debts by paying them. A Debt lifted by any other means does not count.', 'count', { of: 'Debts paid in coin', n: 6 })],
  measure: { of: 'Debts paid', target: 6, marks: [mark(2, 'reckoner'), mark(4, 'moneylenders-ring'), mark(6, null, 'You are known to pay: a loan puts no Debt in your deck, and falls due in coin after 4 places.')] },
  carry: { text: 'Debts, by design: you must hold them to clear them.', burden: 'Debt' },
  fail: 'If the Creditor’s men ever take gear from you in payment, the count returns to nothing.', abandon: 'Ambitions are not abandoned.',
  reward: [txt('Loans put no Debt in your deck for the rest of the run.')], roads: 'Towns twice over: once to borrow and once to settle. A road with no town on it for three places is a road for the Creditor.' });
quest('ambition', 'clean-hands', 'Clean Hands', 1, { line: 'Nobody dies. It is harder than it sounds, and it sounds hard.',
  hint: 'Win by breaking, never by killing, and never foully. Pays in mercy.', who: 'Yourself', step: 'start',
  steps: [s('End 12 fights with the enemy broken or yielded, and alive.', 'win', { what: 'any', n: 12, how: 'break' }), s('Never play a Foul card.', 'never', { what: 'A Foul card' })],
  measure: { of: 'Enemies broken and let live', target: 12, marks: [mark(4, 'merciful'), mark(8, 'saints-reliquary'), mark(12, 'anointed', 'And every living enemy breaks 4 Health sooner.')] },
  carry: { text: 'A rule: kill an enemy who had broken, or play a Foul card, and the ambition is lost.', rule: 'No Foul card. No killing of the broken.' },
  fail: 'On the first Foul card or the first broken man killed, the ambition is gone and a Shame joins your deck.', abandon: 'Ambitions are not abandoned.',
  reward: [ref('anointed'), txt('Every living enemy breaks 4 Health sooner.')], roads: 'Away from ruins, barrows and the uncanny: the Dead and the Fearless do not break, and a fight there adds nothing to the count.' });
quest('ambition', 'a-company-of-my-own', 'A Company of My Own', 1, { line: 'One sword is a beggar. Five is a lordship.',
  hint: 'Gather followers and keep them through the worst. Pays in command.', who: 'Yourself', step: 'start', needs: 'town war outcast',
  steps: [s('Beat a boss with 4 followers beside you.', 'have', { what: 'followers', n: 4, at: 'a boss fight won' })],
  measure: { of: 'Most followers beside you at a boss beaten', target: 4, marks: [mark(2, 'copper-torc'), mark(3, 'shepherds-bell'), mark(4, 'captains-voice', 'And the Banner-Bearer offers to join.')] },
  carry: { text: 'Wages, and Presence: you may keep 1 follower and 1 more for every 2 Presence, so the attribute must be bought.', rule: 'The follower limit.' },
  fail: 'Cannot be failed. Every follower who leaves over pay takes a mark’s worth of patience with them.', abandon: 'Ambitions are not abandoned.',
  reward: [ref('captains-voice'), ref('banner-bearer')], roads: 'Toward towns, camps and outcast places where people can be hired, and away from the places followers refuse: the uncanny, the holy, the walls.' });
quest('ambition', 'lay-them-down', 'Lay Them Down', 1, { line: 'What you do not carry cannot be taken.',
  hint: 'A small deck, kept small. Pays in precision.', who: 'Yourself', step: 'start', needs: 'holy war',
  steps: [s('From the tenth place on, leave 3 places running with 8 cards or fewer in your deck.', 'deck', { max: 8, places: 3 })],
  measure: { of: 'Cards in the fight deck (fewer is better)', target: 8, marks: [mark(12, 'practised-hand', 'At 12 cards or fewer.'), mark(10, 'lodestone', 'At 10 or fewer.'), mark(8, 'vow-of-the-narrow-road', 'At 8 or fewer, held for three places: the vow, without its ban on buying.')] },
  carry: { text: 'Burdens count as cards. Every Wound is a step backwards.', rule: 'Burdens are counted.' },
  fail: 'Cannot be failed.', abandon: 'Ambitions are not abandoned.',
  reward: [ref('vow-of-the-narrow-road')], roads: 'Shrines for laying cards down, drill yards for cutting them, and leeches before anything else. Toll bridges that count the deck become cheap.' });
quest('ambition', 'the-collector', 'The Collector', 2, { line: 'Old things, holy things, things with a history. Preferably somebody else’s.',
  hint: 'Carry many relics at once. Pays in rarer finds.', who: 'Yourself', step: 'start', needs: 'ruin holy under',
  steps: [s('Carry 5 relics at one time.', 'have', { what: 'relics', n: 5, at: 'any gate' })],
  measure: { of: 'Relics carried at once', target: 5, marks: [mark(2, 'handcart'), mark(3, 'smugglers-cloak'), mark(5, 'the-thirteenth-key')] },
  carry: { text: 'Every relic’s own cost, all at once: the heavy ones against your carrying count, the wanted ones each with a hunter.', rule: 'Relic costs stack.' },
  fail: 'Cannot be failed. Selling a relic lowers the count.', abandon: 'Ambitions are not abandoned.',
  reward: [ref('the-thirteenth-key')], roads: 'Ruins, crypts and shrines for the finds; away from holds and cathedral closes, where the wanted things are looked for.' });
quest('ambition', 'a-name-in-stone', 'A Name in Stone', 1, { line: 'A chantry, and a priest paid to say your name until Judgement.',
  hint: 'Give a fortune to holy places. Pays after you would have liked.', who: 'Yourself', step: 'start', needs: 'holy',
  steps: [s('Give 150 coin, in all, at holy places.', 'pay', { what: 'coin', n: 150, to: 'holy places' })],
  measure: { of: 'Coin given at holy places', target: 150, marks: [mark(50, 'shriven'), mark(100, 'saints-finger'), mark(150, 'unction', 'Without its cost: your maximum Health may still rise.')] },
  carry: { text: 'Coin given is coin not spent on gear, wages or mending.', rule: 'Gifts only count at holy places.' },
  fail: 'Cannot be failed.', abandon: 'Ambitions are not abandoned.',
  reward: [ref('unction')], roads: 'A holy road whenever the purse is full, before a market can get at it.' });
quest('ambition', 'scarred-and-standing', 'Scarred and Standing', 2, { line: 'Let them count the holes. Then let them count who is still upright.',
  hint: 'Win while badly hurt. Pays those who do not mend.', who: 'Yourself', step: 'start', needs: 'war',
  steps: [s('Beat a boss with 5 Wounds in your deck.', 'have', { what: 'Wounds', n: 5, at: 'a boss fight won' })],
  measure: { of: 'Most Wounds in your deck at a boss beaten', target: 5, marks: [mark(2, 'field-surgeons-roll'), mark(3, 'widows-ring'), mark(5, 'the-wound-smith', 'The Smith Under the Hill stands at your next place under the ground or uncanny.')] },
  carry: { text: 'Wounds, by design. Five dead cards in a deck of fifteen.', burden: 'Wound' },
  fail: 'Cannot be failed. It can kill you.', abandon: 'Ambitions are not abandoned.',
  reward: [ref('the-wound-smith')], roads: 'Past every leech. Toward battlefields, where Wounds are cheap, and then toward a boss you can beat with a third of your hand dead.' });
quest('ambition', 'knows-the-law', 'Knows the Law', 1, { line: 'Every place has a rule. Every rule has a use.',
  hint: 'Use the law of many places to your own profit. Pays in mastery of it.', who: 'Yourself', step: 'start',
  steps: [s('In 8 places with different laws, use what the law grants, or win a fight its terms had bent.', 'law', { n: 8, distinct: true, used: true })],
  measure: { of: 'Different laws turned to your use', target: 8, marks: [mark(3, 'outriders-boots'), mark(5, 'hungry-clerk'), mark(8, 'boundary-chain')] },
  carry: { text: 'A rule: a law you break does not count, and takes one from the tally.', rule: 'Breaking a law costs 1 from the count.' },
  fail: 'Cannot be failed.', abandon: 'Ambitions are not abandoned.',
  reward: [ref('boundary-chain')], roads: 'The place whose law is new to you, and whose law you can see a use for. A law seen at the roads is worth more than a known enemy.' });
quest('ambition', 'the-wolfs-head', 'The Wolf’s Head', 2, { line: 'If they are going to hang you anyway.',
  hint: 'Break the law of place after place and walk out. Ends outside every law there is.', who: 'Yourself', step: 'start', needs: 'town hold holy',
  steps: [s('In 5 places, break the law (do what it forbids, or leave its levy unpaid) and still leave by the way out.', 'law', { n: 5, broken: true })],
  measure: { of: 'Laws broken and walked away from', target: 5, marks: [mark(2, 'blank-writs'), mark(3, 'unsigned-pardon', 'A way back, offered once. Use it and the ambition is over.'), mark(5, 'wolfs-head')] },
  carry: { text: 'Each law broken brings the Thief-Taker’s trail a step nearer.', rule: 'Feeds the vendetta of the Thief-Taker.' },
  fail: 'Sign the pardon in your own name and the ambition ends, with nothing more to pay.', abandon: 'Ambitions are not abandoned; this one can be pardoned.',
  reward: [ref('wolfs-head')], roads: 'Places with laws that forbid and levy: towns, holds, cathedral closes. A wild place with a law that only helps is a wasted stay.' });
quest('ambition', 'thirteen-curses', 'Thirteen Curses', 1, { line: 'Never lift a hand. Let them come apart by themselves.',
  hint: 'Fell enemies by curse alone. Pays in the old trade.', who: 'Yourself', step: 'start', needs: 'uncanny outcast',
  steps: [s('Fell 13 enemies whose last loss of Health was to Hex.', 'win', { what: 'any', n: 13, with: 'The felling loss is Hex' })],
  measure: { of: 'Enemies felled by Hex', target: 13, marks: [mark(4, 'hag-fork'), mark(8, 'small-words'), mark(13, 'night-mothers-tooth')] },
  carry: { text: 'From the first mark you are Witch-Named, with all that brings.', rule: 'Witch-Named from mark one.' },
  fail: 'Cannot be failed.', abandon: 'Ambitions are not abandoned.',
  reward: [ref('night-mothers-tooth')], roads: 'Toward hedge-witches and the thin places; away from cathedral closes, and from anything the Witchfinder might be boss of.' });
quest('ambition', 'the-six-natures', 'The Six Natures', 2, { line: 'One of everything that can stand at a way out.',
  hint: 'Beat a boss of every nature. Pays in a blow nobody else has.', who: 'Yourself', step: 'start',
  steps: [s('Beat as bosses: one of the Dead, one Bodiless, one Fearless, one Mindless, a band, and one who Serves a lord.', 'win', { what: 'boss', n: 6, with: 'Six different natures' })],
  measure: { of: 'Natures beaten at a way out', target: 6, marks: [mark(2, 'grave-candle'), mark(4, 'giant-killer'), mark(6, 'master-stroke')] },
  carry: { text: 'No burden. The deck has to answer six different questions.', rule: null },
  fail: 'Cannot be failed.', abandon: 'Ambitions are not abandoned.',
  reward: [ref('master-stroke')], roads: 'By the boss, not the place: a road that shows its way-out enemy plainly is worth a danger more than one that hides it.' });
quest('ambition', 'butchers-bill', 'The Butcher’s Bill', 1, { line: 'Somebody will count them at the end. Give him something to do.',
  hint: 'Kill, and keep killing. Pays in fear, and costs what fear costs.', who: 'Yourself', step: 'start', needs: 'war',
  steps: [s('Kill 30 enemies. A man of a band counts as one. The broken and the ransomed count for nothing.', 'win', { what: 'any', n: 30, how: 'slay' })],
  measure: { of: 'Enemies killed', target: 30, marks: [mark(10, 'bloodstone', 'And you are The Butcher, whether you like the name or not.'), mark(20, 'headsman'), mark(30, 'headsmans-axe')] },
  carry: { text: 'At the first mark the reputation The Butcher is yours for good: nobody accepts your yield again.', rule: 'The Butcher, from 10 kills.' },
  fail: 'Cannot be failed.', abandon: 'Ambitions are not abandoned.',
  reward: [ref('headsmans-axe')], roads: 'Toward bands, where one fight is five kills, and battlefields. Away from towns under a peace, where nobody may die.' });
quest('ambition', 'seven-shrines', 'Seven Shrines', 0, { line: 'Seven, on foot. The eighth is said to be Heaven. Nobody has written back.',
  hint: 'A pilgrim’s aim: holy ground, seven times. Pays in blessing.', who: 'Yourself', step: 'start', needs: 'holy',
  steps: [s('Leave 7 holy places by the way out.', 'leave', { family: 'holy', n: 7 })],
  measure: { of: 'Holy places left by the way out', target: 7, marks: [mark(2, 'prayer-beads'), mark(4, 'pilgrim-badges'), mark(7, 'the-kings-touch')] },
  carry: { text: 'No burden. Holy places are poor in coin and gear, and seven of them is a long thin road.', rule: null },
  fail: 'Cannot be failed.', abandon: 'Ambitions are not abandoned.',
  reward: [ref('the-kings-touch')], roads: 'A holy road whenever one is offered, whatever bars it. Pairs with the Pilgrim’s Vow, which makes the choice for you and pays you for it.' });
quest('ambition', 'the-narrow-way', 'The Narrow Way', 1, { line: 'Own nothing. Then try to take it from me.',
  hint: 'Stay poor, on purpose, for a long road. Pays in what cannot be taxed.', who: 'Yourself', step: 'start',
  steps: [s('Pass 12 gates with 15 coin or less in your purse.', 'count', { of: 'Gates passed with 15 coin or less', n: 12 })],
  measure: { of: 'Gates passed poor', target: 12, marks: [mark(4, 'pilgrims-scrip'), mark(8, 'vow-of-poverty', 'Offered free; taking it is your choice.'), mark(12, null, 'Your maximum Health rises by 6, and no law ever levies you again.')] },
  carry: { text: 'A rule: coin must be spent or given before the gate. Wages, mending and upgrades all have to be bought at once, never saved for.', rule: 'Arrive at gates with 15 coin or less.' },
  fail: 'A gate passed rich does not undo the count. It only does not add to it.', abandon: 'Ambitions are not abandoned.',
  reward: [txt('Maximum Health rises by 6. No levy is ever taken from you again.')], roads: 'Places with something to spend on just before the gate, and laws that count the purse, which now find nothing in it.' });

// ======================================================================================================================
// OATHS (10)
// ======================================================================================================================
quest('oath', 'the-dying-knights-sword', 'The Dying Knight’s Sword', 2, { line: '“Take it to my lord. Do not let it be picked up by those.”',
  hint: 'A good sword lent, a long road, and a choice at the end of it.', who: 'A knight dying on a field', at: 'war ruin', step: 'unknown', needs: 'hold', d: 'mid',
  steps: [s('Carry the Sword of the Order, in your hand slot, for at least 4 places.', 'carry', { thing: 'sword-of-the-order', places: 4, slot: 'hand' }),
    s('Play no Foul card while you bear it.', 'never', { what: 'A Foul card' }),
    s('Lay it before his lord at a hold. Or do not.', 'choose', { between: ['Give it up', 'Keep it'] })],
  carry: { text: 'The sword takes your hand slot: it is a better blade than most, and it is not yours. A Promise is in your deck until it is done.', burden: 'A Promise', slot: 'hand', thing: 'sword-of-the-order' },
  fail: 'Play a Foul card and the blade breaks: the oath is a Broken Oath in your deck.', abandon: 'Keep the sword at the end: it is yours, and you are Forsworn.',
  reward: [ref('known-oathkeeper'), coin(30), ref('squire')], roads: 'Toward a hold four places on, by a road with no need of dirty work on it.' });
quest('oath', 'oath-of-the-bridge', 'The Oath of the Bridge', 1, { line: '“Let no armed company cross. That is all. That is everything.”',
  hint: 'Swear to stand against bands wherever you meet them. Pays in land.', who: 'A bridge-reeve with nobody left to ask', at: 'hold water', step: 'door',
  steps: [s('For 5 places, wherever a column offers a choice of fights and one of them is a band, take the band.', 'keep', { what: 'Take the band when a band is offered', places: 5 }),
    s('Beat 3 bands in that time.', 'win', { what: 'band', n: 3 })],
  carry: { text: 'A rule that chooses your fights for you. A Promise in your deck.', burden: 'A Promise', rule: 'Must fight the band when one is offered.' },
  fail: 'Pass a band by and the oath is broken: a Broken Oath joins your deck.', abandon: 'The same as failing.',
  reward: [ref('deed-to-somewhere'), ref('blazoned-heater')], roads: 'Toward war and hold places if your deck eats bands; the oath is a poor one for a deck of single heavy blows.' });
quest('oath', 'silence-to-the-abbess', 'Silence, to the Abbess', 1, { line: '“You saw nothing in the infirmary. Say so by saying nothing.”',
  hint: 'Hold your tongue through several places. A holy house will remember it.', who: 'An abbess with something to hide', at: 'holy', step: 'door',
  steps: [s('For 6 places take part in no deal, and let no follower speak for you.', 'never', { what: 'A deal, or a speaker used', places: 6 })],
  carry: { text: 'A rule: every deal is closed to you, which closes the best prices and most hirings.', rule: 'No deals for 6 places.' },
  fail: 'Speak, and the house hears of it: a Shame joins your deck, and holy services are closed to you for 3 places.', abandon: 'The same as failing.',
  reward: [ref('abbess-in-exile'), ref('saints-day-child')], roads: 'Away from markets and moneylenders, where everything is a deal; toward wild and ruined places, where nobody asks.' });
quest('oath', 'the-widows-oath', 'The Widow’s Oath', 1, { line: '“Not his money. Not his apology. His hands.”',
  hint: 'Swear to kill a named kind of man, and bring proof. She pays in the one thing she has left.', who: 'A widow', at: 'town outcast', step: 'door',
  steps: [s('Find the Reavers, or the Toll-Men, whichever she names, and kill them. Broken is not enough.', 'win', { what: 'A named band', n: 1, how: 'slay' }),
    s('Bring proof back to any town.', 'deliver', { thing: 'Proof of the killing', to: 'town' })],
  carry: { text: 'A Promise in your deck. The proof, once you have it, draws flies: followers’ wages are 1 coin more while you carry it.', burden: 'A Promise', thing: 'Proof of the killing' },
  fail: 'Take their ransom, or let them yield, and she knows: an Ill-Wished joins your deck.', abandon: 'A Broken Oath.',
  reward: [ref('widows-ring')], roads: 'Toward coasts for the Reavers or bridges for the Toll-Men, and then back to a town. The ring she gives is a strange thing to want.' });
quest('oath', 'the-blood-oath', 'The Blood-Oath', 2, { line: '“Never give a man to the law. Any man. For any reason.”',
  hint: 'Swear the outlaws’ oath. A band at your back, and a door closed for good.', who: 'An outlaw chief you have beaten and let live', at: 'outcast wild', step: 'boss',
  steps: [s('For 8 places: hand nobody to the law, take no bounty, ransom no prisoner to a hold, give no name.', 'never', { what: 'Giving anyone to the law', places: 8 })],
  carry: { text: 'A rule that closes the Thief-Taker’s Book, the Prisoner’s Chain, and every levy waived by naming somebody.', rule: 'Nobody is given to the law.' },
  fail: 'Break it and the Brothers are told: their vendetta begins with its trail already half run.', abandon: 'The same as failing.',
  reward: [ref('outlaw-chief'), ref('beggar-kings-mark')], roads: 'Away from holds and their bounties. The oath is cheap for a character who was never going to be the law’s friend.' });
quest('oath', 'the-oath-to-the-witch', 'The Oath to the Witch', 2, { line: '“Three things. I will know if you cheat. I always know.”',
  hint: 'Fetch three things from three kinds of place. She pays in her own company, or a tooth.', who: 'A hedge-witch', at: 'uncanny wild', step: 'service', needs: 'war water holy',
  steps: [s('A length of rope that has hanged a man: from a war place, or a gallows.', 'find', { clue: 'Hanged man’s rope', at: 'war' }),
    s('Water from a drowned village: from a water place or a ruin.', 'find', { clue: 'Drowned water', at: 'water ruin' }),
    s('A lie told to a priest and believed: at a holy place, in a deal or a confession.', 'use', { what: 'A deceit at a shrine', at: 'holy' }),
    s('Bring all three to any hedge-witch.', 'deliver', { thing: 'The three things', to: 'uncanny wild outcast' })],
  carry: { text: 'Each thing found is a Dread in your deck until it is handed over.', burden: 'Dread' },
  fail: 'No date. But she asks at every uncanny place, and each time you come empty-handed the price rises: one more Dread.', abandon: 'Two Ill-Wished join your deck.',
  reward: [ref('bog-witch'), ref('night-mothers-tooth')], roads: 'A battlefield, a coast, a shrine, in any order, and then back to the thin places. Three families you might not otherwise have chosen.', best: true });
quest('oath', 'forty-days-service', 'Forty Days’ Service', 0, { line: 'Forty days, by the old custom. The custom did not say which forty.',
  hint: 'Take a lord’s pay and go where his wars are. Honest money, and no choice of road.', who: 'A castellan short of men', at: 'hold', step: 'service', needs: 'hold war',
  steps: [s('For 4 places, whenever a hold or a war road is offered, take it.', 'keep', { what: 'Take the hold or war road when offered', places: 4 }),
    s('Win every boss fight in that time without yielding.', 'never', { what: 'Yielding', places: 4 })],
  carry: { text: 'A rule that picks your roads. He pays 8 coin at every gate while you serve.', rule: 'Must take hold and war roads.' },
  fail: 'Pass one by and you are a deserter: a Dread, and the Sergeant-at-Arms at your next hold or war gate.', abandon: 'The same as failing.',
  reward: [ref('kings-man'), ref('blazoned-heater')], roads: 'His roads, for four places. Worth swearing only when the roads already point that way.' });
quest('oath', 'the-penitents-oath', 'The Penitent’s Oath', 1, { line: '“Three shrines, in the shirt, no physician. God will see to the rest.”',
  hint: 'A hard walk in a hair shirt, to be rid of what you did.', who: 'A confessor', at: 'holy', step: 'service', needs: 'holy',
  steps: [s('Reach 3 holy places wearing the Hair Shirt.', 'reach', { family: 'holy', n: 3 }),
    s('Use no leech and no salve on the way.', 'never', { what: 'A leech’s service, or salve' })],
  carry: { text: 'The Hair Shirt takes your body slot until it is done: your armour goes in the pack or stays behind.', slot: 'body', thing: 'hair-shirt' },
  fail: 'Take it off and a Shame joins your deck.', abandon: 'The same as failing.',
  reward: [ref('shriven'), txt('Maximum Health rises by 3, and the Hair Shirt is yours to keep or burn.')], roads: 'Three holy roads, unarmoured and unmended. The oath is offered only to those with a Guilt to lose.' });
quest('oath', 'the-foundlings-promise', 'The Foundling’s Promise', 1, { line: '“Somewhere with a door that shuts. That is all she asked.”',
  hint: 'Take a child somewhere safe. She will change what you are allowed to walk into.', who: 'A dying woman, or the child herself', at: 'outcast war town', step: 'unknown', needs: 'holy town',
  steps: [s('Keep the Foundling with you, alive, for 5 places.', 'keep', { what: 'foundling', places: 5 }),
    s('Leave her at a holy place or a town that is not under plague, siege, or a curse.', 'deliver', { thing: 'foundling', to: 'holy town' })],
  carry: { text: 'She takes a follower’s place. Every war place and every place under the ground she sees puts a Dread in your deck. A Promise sits there too.', burden: 'A Promise', thing: 'foundling' },
  fail: 'Lose her and two Guilts join your deck.', abandon: 'Leave her anywhere else: a Broken Oath, and the place remembers.',
  reward: [ref('known-oathkeeper'), txt('She stays. Her card stays in your deck, upgraded, with no follower’s place used: she taught you to watch your back.')], roads: 'Away from battlefields and mines for five places, and toward a quiet town or an abbey at the end.' });
quest('oath', 'the-truce-oath', 'The Truce-Oath', 2, { line: 'Two houses, forty years, and nobody left who remembers the pig.',
  hint: 'Carry terms between two houses and kill nobody’s man on the way.', who: 'Two heralds, each sure you are the other’s', at: 'wild war hold', step: 'unknown', needs: 'hold',
  steps: [s('For 5 places, kill nobody who Serves a lord: break them or yield.', 'never', { what: 'Killing one who Serves a lord', places: 5 }),
    s('Bring the terms to a hold.', 'deliver', { thing: 'The terms of truce', to: 'hold' })],
  carry: { text: 'A rule that makes every liveried enemy a fight to be won by breaking. A Promise in your deck.', burden: 'A Promise', rule: 'Liveried men may only be broken.' },
  fail: 'Kill one and both houses blame you: for the rest of the run, everyone who Serves a lord is one level higher.', abandon: 'A Broken Oath, and the houses go on as before.',
  reward: [coin(40), ref('heralds-tabard')], roads: 'Holds and war camps are full of liveried men: the road there is harder under the oath, and it is where the oath must end.' });

// ======================================================================================================================
// DEBTS (8)
// ======================================================================================================================
quest('debt', 'the-creditors-loan', 'The Creditor’s Loan', 0, { line: 'The first payment is easy. That is how you know it is a trap.',
  hint: 'Coin now. It grows while you are looking elsewhere.', who: 'A moneylender', at: 'town', step: 'service', needs: 'town',
  steps: [s('Hold the Debt. Every 3 places it is unpaid, another Debt joins it.', 'hold', { burden: 'Debt', n: 1, places: 3 }),
    s('Pay 12 coin a Debt, at any moneylender.', 'pay', { what: 'coin', n: 12, to: 'A moneylender in a town' })],
  carry: { text: 'A Debt in your deck, and another every third place.', burden: 'Debt' },
  fail: 'At 4 Debts the Creditor’s Men take up your trail. At 3, a man with a notched stick may offer another arrangement.', abandon: 'A debt is not abandoned. It is only left to grow.',
  reward: [coin(25), txt('Cleared in full within 6 places: the same house lends you 40 next time, for one Debt.')], roads: 'A town within three places, and another within six. The loan is cheapest for a character already heading back to walls.' });
quest('debt', 'the-wergild', 'The Wergild', 1, { line: 'He had a mother. They all do. This one can count.',
  hint: 'You killed somebody’s son. There is a price, and people to collect it.', who: 'The kin of a man you killed', at: 'town outcast wild', step: 'gate', needs: 'town outcast',
  steps: [s('Pay 40 coin at a town or an outcast place within 6 places. Or work it off.', 'choose', { between: ['Pay 40 coin', 'Serve the kin for one place: they choose your next road', 'Refuse'] })],
  carry: { text: 'A Guilt joins your deck at every second gate until it is settled.', burden: 'Guilt' },
  fail: 'After 6 places, or on refusing, the Brothers take up your trail.', abandon: 'The same as failing.',
  reward: [txt('The Guilts it gave are lifted, and you are Merciful if you paid in coin.'), ref('merciful')], roads: 'Back toward people, with 40 coin you would rather have spent. It falls on killers, and not on those who break their enemies.' });
quest('debt', 'a-life-owed', 'A Life Owed', 2, { line: '“I will ask one thing. Not today.”',
  hint: 'Somebody saved you. Some day he names what for.', who: 'Whoever pulled you out', at: 'any', step: 'unknown',
  steps: [s('Carry A Promise until he comes for it: at a gate, 3 to 6 places on.', 'hold', { burden: 'A Promise', n: 1 }),
    s('He names three things. Give one.', 'choose', { between: ['Your costliest piece of gear', 'Fight the boss of this place in his stead, one level higher', 'Take his burden: a Deep Wound, for good'] })],
  carry: { text: 'A Promise in your deck, and not knowing which gate.', burden: 'A Promise' },
  fail: 'Refuse all three: a Broken Oath, and you are Forsworn.', abandon: 'The same as failing.',
  reward: [txt('You are alive: he saved you at 0 Health, once, before any of this.'), ref('known-oathkeeper')], roads: 'It does not steer you. It makes you keep one good thing in reserve, and wonder at every gate.' });
quest('debt', 'the-tithe-in-arrears', 'The Tithe in Arrears', 0, { line: 'A tenth, to God. He has sent a man with a ledger.',
  hint: 'The church’s tenth of everything you earn, and what happens when it mounts.', who: 'A deacon at a holy gate', at: 'holy', step: 'gate', needs: 'holy',
  steps: [s('A tenth of all coin you gain is owed, and the sum is shown. Pay it down at any holy place.', 'pay', { what: 'coin', n: 'a tenth of gains', to: 'holy' }),
    s('Clear it at 3 holy places running.', 'leave', { family: 'holy', n: 3, with: 'Nothing owed, three places running' })],
  carry: { text: 'The tally. Every holy road passed over adds 5 coin to it.', rule: 'A tenth of gains is owed.' },
  fail: 'At 40 coin owed, the Deacon and His Choir bar your next holy or town gate, and holy services are closed until it is paid.', abandon: 'You may simply never go near a church again. The tally keeps rising.',
  reward: [ref('shriven'), ref('pilgrim-badges')], roads: 'Holy roads at a steady beat, paid small and often; or none at all, ever, and a deck that can beat a choir.' });
quest('debt', 'the-ferrymans-fare', 'The Ferryman’s Fare', 3, { line: 'One passenger short. He has counted the boat twice.',
  hint: 'You were meant to cross and did not. He waits at every water.', who: 'The Ferryman', at: 'water', step: 'gate', needs: 'water',
  steps: [s('He is the enemy at the gate of every water place. He can be broken and never killed.', 'reach', { family: 'water', n: 1 }),
    s('Pay the fare.', 'choose', { between: ['A follower, left with him', '5 from your maximum Health', 'Another in your place: kill the boss of a water place within 4 places'] })],
  carry: { text: 'Every water road now has the same thing barring it, a level higher each time.', rule: 'The Ferryman bars every water gate.' },
  fail: 'There is no date. Avoid water for the rest of your life if you can.', abandon: 'Not possible.',
  reward: [txt('He nods. The Dead do nothing in the first round against you, for the rest of the run: you have paid your way among them.')], roads: 'Away from every coast, crossing and marsh, until you are ready to pay. Begun by the Ferryman’s Coin, when it is used.', best: true });
quest('debt', 'the-castellans-bounty', 'The Castellan’s Bounty', 1, { line: 'He promised fifty. He was very warm about it, at the time.',
  hint: 'A debt owed to you, for once. Collecting it is its own work.', who: 'A castellan, for an outlaw you brought down', at: 'hold', step: 'service', needs: 'hold',
  steps: [s('Return to any hold within 6 places.', 'reach', { family: 'hold', n: 1, on: 6 }),
    s('Collect. He will try to pay less.', 'choose', { between: ['Take 25 coin and his thanks', 'Take a post: King’s Man, and no coin', 'Press the claim: fight his Champion before the court for all 50 and a piece from his armoury'] })],
  carry: { text: 'Nothing to carry. A debt owed to you weighs nothing, which is why they are so seldom paid.', rule: null },
  fail: 'After 6 places he is dead or replaced, and the new man has never heard of you.', abandon: 'It lapses.',
  reward: [coin(50), ref('kings-man'), ref('plate-of-proof')], roads: 'A hold within six places. Given only to those who beat an outlaw boss while a hold’s bounty stood on him.' });
quest('debt', 'the-companys-advance', 'The Company’s Advance', 1, { line: 'Thirty now, thirty when it is done. The second thirty is theoretical.',
  hint: 'Mercenary pay in advance, and the fighting that goes with it.', who: 'A Free Company’s recruiter', at: 'war', step: 'service', needs: 'war hold',
  steps: [s('Wear the Company’s Colours.', 'carry', { thing: 'companys-colours', places: 8 }),
    s('Win 3 of the Company’s fights, in war places, within 8 places.', 'win', { what: 'The extra fight the Colours add in a war place', n: 3 })],
  carry: { text: 'The Colours, and one more fight in every war place you enter.', thing: 'companys-colours', rule: 'An extra fight in war places.' },
  fail: 'After 8 places short of three, you have taken pay and run: the Company’s men bar your next two gates.', abandon: 'The same as failing. Returning the 30 coin to any war camp buys you out clean.',
  reward: [coin(30), ref('free-lance')], roads: 'War, three times in eight places. Good pay for a deck that likes a long stay, and ruinous for one that is already hurt.' });
quest('debt', 'the-night-mothers-favour', 'The Night Mother’s Favour', 3, { line: 'She mended you. She did say there would be something.',
  hint: 'She has been keeping count of the thread. Now she names the price.', who: 'The Night Mother', at: 'uncanny outcast', step: 'unknown', d: 'mid',
  steps: [s('Within 3 places of her calling, give her one of three things.', 'choose', { between: ['A follower: she takes them, and they do not look back', 'The card you have played most this run', 'Seven nights: 7 Dread, joining your deck one a gate'] })],
  carry: { text: 'Until you choose, a Dread at every gate that is not counted toward the seven.', burden: 'Dread' },
  fail: 'Three places with no answer and she comes herself: the Night Mother is the boss of your next place, one level higher, and the Thimble is gone.', abandon: 'The same as failing.',
  reward: [txt('The Thimble goes on mending, and the count starts again from nothing.'), ref('night-mothers-thimble')], roads: 'It does not steer the road. It makes you look at your followers and your best card and decide what you can do without. Begun by her Thimble at five stitches.' });

// ======================================================================================================================
// HUNTS (8). Each finds its quarry a different way; `trail` names the way.
// ======================================================================================================================
quest('hunt', 'hunt-the-black-fletcher', 'The Black Fletcher', 1, { line: 'You never see him. You find where he stood, and one more arrow.',
  hint: 'A killer in the woods, found by sightings. Pays in his bow.', who: 'Foresters who have stopped going out', at: 'wild town', step: 'door', needs: 'wild',
  trail: { way: 'sightings', text: 'Every wild place you leave by the way out gives one sighting. At three he is the boss of your next wild place.' },
  steps: [s('Leave 3 wild places by the way out.', 'leave', { family: 'wild', n: 3 }),
    s('Beat the Black Fletcher at the way out of the next.', 'win', { what: 'The Black Fletcher', n: 1 })],
  carry: { text: 'He is hunting you too. In every wild place before the last, the enemy at the gate starts with a shot already loosed: you begin 4 Health down.', rule: 'Start wild gate fights 4 Health down.' },
  fail: 'No date. Lose to him and the sightings begin again from nothing.', abandon: 'Leave the woods alone for 5 places and the trail is cold.',
  reward: [ref('marchers-longbow'), ref('quiver-of-broadheads'), coin(25)], roads: 'Wild, four times. A shield or a pavise turns the hunt from a slow bleed into a walk.' });
quest('hunt', 'hunt-the-oath-breaker', 'The Oath-Breaker', 2, { line: 'He has served four lords. Each of them is certain he was the last.',
  hint: 'A turncoat who must be asked after at every castle. What you do when you find him is the question.', who: 'A dead lord’s squire', at: 'hold war', step: 'door', needs: 'hold', d: 'mid',
  trail: { way: 'questions', text: 'He is asked after in holds: a deal with the garrison at each. Two holds’ worth of answers and he stands at the gate of the third.' },
  steps: [s('Ask after him at 2 holds.', 'find', { clue: 'Where he serves now', at: 'hold', n: 2 }),
    s('Meet him at the gate of the next hold.', 'win', { what: 'The Oath-Breaker', n: 1 }),
    s('He yields at once and offers 30 coin. Decide.', 'choose', { between: ['Take the ransom: the hunt has failed', 'Kill him', 'Take him alive, on a chain, to the squire’s hold'] })],
  carry: { text: 'Each asking costs a favour or 6 coin in the deal, and tells the garrison who is asking.', rule: 'A deal at each hold.' },
  fail: 'Take the ransom and the squire hears: a Shame, and no hold on this side of the country hires you.', abandon: 'Nothing but the squire’s opinion.',
  reward: [ref('sword-of-the-order'), ref('known-oathkeeper')], roads: 'Three holds. Taking him alive needs a Prisoner’s Chain and two more places of keeping him, and pays both rewards; killing him pays the first only.' });
quest('hunt', 'hunt-the-tax-farmer', 'The Tax Farmer', 1, { line: 'He bought the right to collect. He means to see a return.',
  hint: 'He comes to money. Carry enough of it through the right gates.', who: 'A village that has been collected from twice', at: 'town outcast', step: 'door', needs: 'town',
  trail: { way: 'bait', text: 'He cannot be found; he finds wealth. Pass 2 town gates with 60 coin or more, or with his Tax Roll, and he is the boss of the second town.' },
  steps: [s('Arrive at 2 town gates carrying 60 coin or more.', 'arrive', { family: 'town', with: '60 coin or more, or the Tax Roll', n: 2 }),
    s('Beat the Tax Farmer.', 'win', { what: 'The Tax Farmer', n: 1 })],
  carry: { text: 'Sixty coin you may not spend, through two towns full of things to spend it on, and whatever the law of each town levies on a full purse.', rule: 'Hold 60 coin through two town gates.' },
  fail: 'Drop below 60 and he loses interest: begin again.', abandon: 'Spend the money.',
  reward: [ref('tax-roll'), coin(40), ref('friend-of-the-commons')], roads: 'Two towns, rich, and past every stall in them. Take the Roll and keep the coin, or give the coin back to the village and be their friend: not both.' });
quest('hunt', 'hunt-the-jarl', 'The Jarl and His Hearth-Men', 3, { line: 'He comes with the tide and leaves with the church plate.',
  hint: 'A sea-king, met only on the coast and only late. Every raider you beat first is one fewer beside him.', who: 'What is left of a burned village', at: 'water town', step: 'door', needs: 'water', d: 'mid',
  trail: { way: 'depth and attrition', text: 'He is the boss of any water place at late depth. Before that, each reaver boss you beat in a water place takes one hearth-man from his band, up to 3.' },
  steps: [s('Beat reaver bosses in water places: each one thins his band.', 'win', { what: 'A reaver boss in a water place', n: 3 }),
    s('Reach a water place at late depth and beat the Jarl.', 'win', { what: 'The Jarl and His Hearth-Men', n: 1 })],
  carry: { text: 'Nothing in the deck. The cost is the coast: three or four water places, with what water places do to mail and to lungs.', rule: null },
  fail: 'Lose to him and he takes a follower for the oar-bench.', abandon: 'Stay inland.',
  reward: [ref('torc-of-the-ring-giver'), ref('shield-of-the-hearth-men')], roads: 'The coast, early and often, so that the last fight is against a smaller band. You may also go late and unprepared, and meet all of them.' });
quest('hunt', 'hunt-the-flayed-prior', 'The Flayed Prior', 3, { line: 'They took his skin and he kept walking. He has been collecting ever since.',
  hint: 'He cannot be beaten as he is. Two things must be found first, in two kinds of place.', who: 'A novice who got out', at: 'holy town', step: 'unknown', needs: 'town under holy ruin', d: 'mid',
  trail: { way: 'a weakness to be learned', text: 'He is Fearless and does not break. With his true name (a scribe, in a town) he can be broken. With his skin (a find in a venture under the ground) he starts at half his Health.' },
  steps: [s('Learn his name from a scribe.', 'find', { clue: 'The Prior’s name in religion', at: 'town' }),
    s('Find his skin in a crypt or a catacomb.', 'find', { clue: 'The Prior’s skin', at: 'under ruin' }),
    s('Meet him as boss of a holy place or a ruin.', 'win', { what: 'The Flayed Prior', n: 1 })],
  carry: { text: 'The skin is a Dread in your deck while you carry it, and no follower from holy ground will walk beside it.', burden: 'Dread', thing: 'The Prior’s skin' },
  fail: 'Meet him with neither and he is what he is: Fearless, whole, and one level higher for your presumption.', abandon: 'Burn the skin at a shrine: the Dread is lifted and he is nobody’s problem but the next traveller’s.',
  reward: [ref('abbots-seal-matrix'), ref('bishops-crozier')], roads: 'A town for the name, a place under the ground for the skin, then holy ground or a ruin to find him. You may go with one of the two and take the harder fight.' });
quest('hunt', 'hunt-the-knife-man', 'The Knife-Man', 2, { line: 'You are looking for him. He has known for a week.',
  hint: 'A race: he is hunting you while you hunt him. Whoever finds the other first chooses the ground.', who: 'A merchant he missed', at: 'town', step: 'door', needs: 'town outcast',
  trail: { way: 'a race', text: 'Two counts to three. Yours rises in a town or an outcast place when you pay an informer 6 coin or keep a thief. His rises at every other gate.' },
  steps: [s('Gain 3 steps on him before he gains 3 on you.', 'clock', { start: 0, rises: 'An informer paid in a town or outcast place, or a thief among your followers', against: 'Every gate where yours did not rise', at0: 'Whoever reaches 3 chooses the ground' }),
    s('Beat the Knife-Man.', 'win', { what: 'The Knife-Man', n: 1 })],
  carry: { text: 'Six coin a place, and your road bent toward people. If he wins the race he is the enemy at your gate, and you begin that fight 8 Health down with a Bleeding in your deck.', rule: 'A race clock, three against three.' },
  fail: 'Lose to him and he takes his fee from your purse: half.', abandon: 'He does not abandon it. Once begun, it ends in a fight.',
  reward: [ref('regicides-dirk'), coin(30)], roads: 'Towns and thieves’ fairs, three times, quickly. Two places in the wild and he is ahead of you.' });
quest('hunt', 'hunt-the-thing-in-the-fen', 'The Thing in the Fen', 3, { line: 'The fen-folk leave it a goat at midsummer. They have run out of goats.',
  hint: 'It will not come to the edge. Go all the way in, more than once.', who: 'Fen-folk', at: 'water wild', step: 'door', needs: 'water wild', d: 'mid',
  trail: { way: 'going deeper', text: 'It comes only to those who stay. In two water or marsh places, take a venture to its last card. In the third such place it is the boss.' },
  steps: [s('Twice, in a water or wild place, turn a venture’s last card.', 'use', { what: 'A venture taken to its end', n: 2, at: 'water wild' }),
    s('Beat the Thing in the Fen at the next.', 'win', { what: 'The Thing in the Fen', n: 1 })],
  carry: { text: 'A venture’s deck taken to the bottom means every hazard in it. A Fen-Water joins your deck each time.', burden: 'Fen-Water' },
  fail: 'Lose to it and you are let go, on its terms: 2 Fen-Water, for good.', abandon: 'Keep to dry ground for 4 places.',
  reward: [ref('fen-kings-ring'), ref('wisp-jar')], roads: 'Water and marsh, three times, and deep each time. Fire is its weakness: a Firebrand or a Keg of Lamp Oil is worth carrying in for it.' });
quest('hunt', 'hunt-the-grey-sister', 'The Grey Sister', 2, { line: 'She goes where the dying are. To find her, be one of them.',
  hint: 'She is always on the road you did not take. She comes only to the hurt.', who: 'A plague village', at: 'outcast', step: 'door', needs: 'outcast holy',
  trail: { way: 'she comes to you', text: 'At every set of roads one is marked with her sign. Arrive there whole and she has moved on. Arrive with 2 or more Wounds in your deck and she is the boss.' },
  steps: [s('Come to a marked place with 2 or more Wounds in your deck.', 'arrive', { family: 'any', with: '2 or more Wounds in the deck, at a place under her sign' }),
    s('Beat the Grey Sister, and choose.', 'choose', { between: ['Kill her: the village’s price', 'Break her and let her work: every Wound in your deck is lifted, and the village curses you'] })],
  carry: { text: 'Two Wounds kept on purpose, past every leech, into a boss fight.', burden: 'Wound' },
  fail: 'Lose to her and she tends you: you wake at the next gate with a Pox.', abandon: 'Get mended. She will not come to the well.',
  reward: [ref('plague-censer'), ref('unction'), coin(20)], roads: 'Her sign, hurt. A road toward a leech is a road away from her.' });

// ======================================================================================================================
// PILGRIMAGES AND ERRANDS (10)
// ======================================================================================================================
quest('pilgrimage', 'three-waters', 'Three Waters', 0, { line: 'River, sea, and marsh, in one flask. The saint was particular.',
  hint: 'Fetch water from three kinds of shore and pour it out on holy ground.', who: 'A shrine-keeper', at: 'holy', step: 'service', needs: 'water holy',
  steps: [s('Fill the flask at 3 water places.', 'reach', { family: 'water', n: 3 }),
    s('Pour it at a holy place.', 'deliver', { thing: 'The flask of three waters', to: 'holy' })],
  carry: { text: 'The flask rides with your goods and may not be drunk. Lose a fight and it is spilled: begin again.', thing: 'The flask of three waters' },
  fail: 'Spilled on any defeat or yield.', abandon: 'Drink it: heal 6. That is all it was to you.',
  reward: [ref('born-in-a-caul'), txt('One burden of your choice is lifted.')], roads: 'Water, three times, then holy ground. Every yield you might have taken on the way becomes expensive.' });
quest('pilgrimage', 'carry-the-light', 'Carry the Light', 1, { line: 'Lit at the mother house a hundred years ago. Do not be the one.',
  hint: 'A flame, carried in your off hand, across four places.', who: 'A sacristan', at: 'holy', step: 'door', needs: 'holy',
  steps: [s('Carry the lamp in your off hand for 4 places.', 'carry', { thing: 'The lamp', places: 4, slot: 'off' }),
    s('It gutters whenever a round costs you 7 Health or more. Three gutters and it is out.', 'never', { what: 'Three rounds of 7 or more Health lost' }),
    s('Set it on the altar of a holy place at least 4 places on.', 'deliver', { thing: 'The lamp', to: 'holy', on: 4 })],
  carry: { text: 'Your off-hand slot is the lamp: no shield, for four places, on an errand that punishes being hit. It is a light that lasts.', slot: 'off', thing: 'The lamp' },
  fail: 'It goes out: a Guilt, and the mother house is told.', abandon: 'Put it down: the same as letting it go out.',
  reward: [ref('bell-blessed'), ref('saints-day-child')], roads: 'Four gentle places and a shrine at the end: away from war and from anything that hits in big single blows.' });
quest('pilgrimage', 'the-salt-run', 'The Salt Run', 0, { line: 'Worth nothing on the beach. Worth a pig, forty miles inland.',
  hint: 'Buy cheap on the coast and sell dear inland. The longer the carry, the better the price.', who: 'A salt-boiler', at: 'water', step: 'service', needs: 'water wild under outcast',
  steps: [s('Buy a sack of salt at a water place for 10 coin.', 'pay', { what: 'coin', n: 10, to: 'A salt-boiler' }),
    s('Sell it in a wild, outcast or under place: 25 coin, and 5 more for each place carried, up to 45.', 'deliver', { thing: 'A sack of salt', to: 'wild outcast under' }),
    s('Make three runs.', 'count', { of: 'Salt runs completed', n: 3 })],
  carry: { text: 'The sack is heavy. While you carry it, the enemy at every gate has heard there is salt on the road: one level higher.', thing: 'A sack of salt', rule: 'Heavy, and gate enemies are a level higher.' },
  fail: 'Yield with it and it is gone.', abandon: 'Eat a great deal of salt.',
  reward: [coin(35), ref('share-in-a-ship')], roads: 'Coast, inland, coast, inland: a loop where most roads are a line. Sell at the first chance for little, or hold on for the full price.' });
quest('pilgrimage', 'stations-of-the-hanged', 'The Stations of the Hanged', 2, { line: 'Three trees. Cut them down and put them under. Nobody else is going to.',
  hint: 'Three gallows in three kinds of place, and three faces you will not forget.', who: 'A hedge-priest', at: 'holy outcast war', step: 'door', needs: 'war town hold',
  steps: [s('Cut down a hanged man at a war place, a town, and a hold.', 'use', { what: 'The gallows, where a place has one', n: 3, at: 'war town hold' }),
    s('Bury all three at a holy place or a ruin.', 'deliver', { thing: 'Three hanged men', to: 'holy ruin' })],
  carry: { text: 'Each face is a Dread in your deck until they are buried. In a hold, cutting a man down is against somebody’s law.', burden: 'Dread' },
  fail: 'No date. Three Dread until it is done.', abandon: 'Leave them at the roadside: the Dread stays, for good.',
  reward: [txt('Every Dread is lifted, and the Hanged Men never bar your way again.'), ref('grave-scot'), ref('vow-to-bury-the-dead')], roads: 'A battlefield, a town and a castle, each with its gallows, then a churchyard. A Sexton halves the work.' });
quest('pilgrimage', 'the-lepers-letter', 'The Leper’s Letter', 1, { line: 'From the lazar house, to my lord his brother. Handled, please note, with tongs.',
  hint: 'A letter nobody wants to touch, for a lord who may not want it read.', who: 'A leper who was somebody', at: 'outcast', step: 'door', needs: 'hold',
  steps: [s('Carry the letter to a hold.', 'deliver', { thing: 'The leper’s letter', to: 'hold' }),
    s('Hand it over sealed. Or, if you can read, do not.', 'choose', { between: ['Deliver it sealed', 'Read it first, and name your price'] })],
  carry: { text: 'While you carry it, you pass for a leper: nobody searches you, and nobody in a town will sell to you at the ordinary price.', thing: 'The leper’s letter', rule: 'Passes for a leper.' },
  fail: 'Lose it and the leper never knows. You do.', abandon: 'A Guilt.',
  reward: [coin(30), ref('kings-man')], roads: 'A hold, by any road. Read it and the price is 50 coin, no reputation, and that lord’s men a level higher for the rest of the run.' });
quest('pilgrimage', 'beat-the-bounds', 'Beat the Bounds', 1, { line: 'Walk the parish edge with the stone, so the parish knows where it stops.',
  hint: 'Carry a village’s boundary stone round three kinds of country and bring it home.', who: 'A reeve', at: 'town', step: 'door', needs: 'wild water ruin town',
  steps: [s('Carry the Boundary Stone through a wild place, a water place, and a ruin, in any order.', 'reach', { family: 'wild water ruin', n: 3, distinct: true }),
    s('Bring it back to a town.', 'deliver', { thing: 'boundary-stone', to: 'town' })],
  carry: { text: 'The Boundary Stone is heavy. It also does what it does: the old law walks one fight into each new place.', thing: 'boundary-stone', rule: 'Heavy.' },
  fail: 'Lose the stone and the village loses a field to its neighbour.', abandon: 'Keep the stone: it is a good relic, and you are no longer welcome there.',
  reward: [coin(20), ref('friend-of-the-commons'), txt('Or keep the Boundary Stone, with their blessing, and take no coin.')], roads: 'Three named families and home again: four places chosen for you, with a law in your pack that you may come to like.' });
quest('pilgrimage', 'a-bell-for-the-saint', 'A Bell for the Saint', 1, { line: 'The tower fell. The bell did not break. Somebody thinks that means something.',
  hint: 'Haul a bell to a shrine that has none. It is useful on the way, and loud.', who: 'The last three parishioners', at: 'ruin town', step: 'door', needs: 'holy',
  steps: [s('Carry the Parish Bell at least 3 places.', 'carry', { thing: 'parish-bell', places: 3 }),
    s('Hang it at a holy place.', 'deliver', { thing: 'parish-bell', to: 'holy', on: 3 })],
  carry: { text: 'The Parish Bell is heavy, and you may ring it as its owner would.', thing: 'parish-bell', rule: 'Heavy.' },
  fail: 'Lose it on a yield.', abandon: 'Keep it: a Guilt, and a useful bell.',
  reward: [ref('shriven'), coin(25), ref('grace-at-table')], roads: 'Three places with a hundredweight of bronze, then holy ground. Ruins and the uncanny on the way are where the bell earns its keep.' });
quest('pilgrimage', 'physic-for-the-plague-village', 'Physic for the Plague Village', 1, { line: 'They do not ask for a cure. They ask for it to hurt less.',
  hint: 'Medicine, a village, and a count of the living that falls every place you take.', who: 'A boy sent out through the cordon', at: 'outcast town wild', step: 'unknown', needs: 'town outcast',
  steps: [s('Get physic: 15 coin from a leech in a town, or for nothing from a Herb-Wife who walks with you.', 'pay', { what: 'coin', n: 15, to: 'A leech' }),
    s('Bring it to an outcast place before the count runs out.', 'clock', { start: 9, falls: '2 for every gate you pass', stalls: 'Nothing', at0: 'There is nobody left to give it to' }),
    s('Hand it over.', 'deliver', { thing: 'Physic', to: 'outcast' })],
  carry: { text: 'The count, where you can see it: nine living, two fewer at each gate.', thing: 'Physic', rule: 'A falling count.' },
  fail: 'At nothing, a Guilt, and the physic is yours.', abandon: 'A rich house in any town gives 40 coin for it. Two Guilts.',
  reward: [txt('3 coin for each of the living, and for 5 or more: the Plague Doctor joins you.'), ref('plague-doctor'), ref('friend-of-the-commons')], roads: 'A town and then an outcast place, in four gates at most. Every other road is somebody’s grandmother.', best: true });
quest('pilgrimage', 'bones-home', 'Bones Home', 2, { line: 'He wanted to lie with his people. His people are a long way off.',
  hint: 'A coffin, a long road, and men who dig things up for a living.', who: 'Your father, some time ago', at: 'town outcast war', step: 'start', needs: 'ruin holy', d: 'early',
  steps: [s('Carry Father’s Coffin at least 5 places.', 'carry', { thing: 'fathers-coffin', places: 5 }),
    s('Reach a ruin or a holy place at mid depth or later.', 'reach', { family: 'ruin holy', n: 1, late: 'mid' }),
    s('Bury him: dig it yourself, or pay a sexton 6 coin.', 'use', { what: 'The key “dig”, or 6 coin', at: 'ruin holy' })],
  carry: { text: 'Father’s Coffin is heavy, and no follower will carry it. The Resurrection Men bar a road at every fourth gate.', thing: 'fathers-coffin', rule: 'Heavy. Hunted by the Resurrection Men.' },
  fail: 'Lose a fight to the Resurrection Men and he is gone: two Guilts, for good.', abandon: 'Bury him anywhere: one Guilt, and he does not rest.',
  reward: [txt('Your Nerve holds 1 more for the rest of the run, and every Guilt is lifted.'), ref('grace-at-table')], roads: 'Slow and heavy toward the far ruins. It can be taken at the start in place of nothing: a quest to carry beside an ambition.' });
quest('pilgrimage', 'a-stone-for-every-cairn', 'A Stone for Every Cairn', 1, { line: 'Add one and walk on. That is the whole of the rite.',
  hint: 'Five cairns, five stones. Each one costs you something you could have had.', who: 'Nobody. The first cairn', at: 'wild ruin', step: 'unknown', needs: 'wild ruin',
  steps: [s('In 5 wild places or ruins, give up one place to go: lay a stone and take nothing.', 'refuse', { what: 'A whole place-to-go step, in a wild place or a ruin', n: 5 })],
  carry: { text: 'Nothing is carried. The cost is five steps with nothing taken from them.', rule: 'A step given up in each of five places.' },
  fail: 'Cannot be failed.', abandon: 'Stop adding stones.',
  reward: [ref('vagabonds-boots'), ref('blessed-of-the-road')], roads: 'Wild places and ruins, five of them, each one a door poorer. A first taste of what the stones on the heath will ask for.' });

// ======================================================================================================================
// VENDETTAS (5). These hunt the player. trail: what starts it, how it shortens, what happens at nothing, what ends it.
// ======================================================================================================================
quest('vendetta', 'the-thief-taker', 'The Thief-Taker', 1, { line: 'He is paid by the head. He has priced yours.',
  hint: 'The law’s own hunter. Quick in towns, lost in the woods.', who: 'The law, once you have given it cause', at: 'town hold', step: 'gate',
  trail: { way: 'a trail', start: 4, begins: 'A brand, a theft from a stall, a broken law of a town or a hold, the Relic-Thief’s Sack, the Regent’s Signet.',
    falls: '1 at every gate; 2 at the gate of a town or a hold.', stalls: 'Wild, outcast and under places: the trail does not shorten there.',
    at0: 'He bars your next gate in place of whoever would have, one level above the place. Then the trail starts again at 3.',
    ends: 'Beat him twice. Or sign an Unsigned Pardon. Sanctuary sets the trail back to its start; a bought name sets it back by 2.' },
  steps: [s('The trail runs out.', 'clock', { start: 4, falls: 'Gates; twice as fast in towns and holds', stalls: 'Wild, outcast, under', at0: 'He bars the gate' }),
    s('Beat him twice to end it.', 'win', { what: 'The Thief-Taker', n: 2 })],
  carry: { text: 'The count, shown beside the roads. Lose to him and you wake in Irons at a hold, with half your purse gone.', burden: 'Irons', rule: 'A trail of 4.' },
  fail: 'There is no failing. There is being caught.', abandon: 'He does not abandon it.',
  reward: [ref('thief-takers-book'), ref('gaolers-keys')], roads: 'Away from walls. A hunted character lives in the woods and the thieves’ fairs, and comes to town only when the count is long.' });
quest('vendetta', 'the-brothers', 'The Brothers', 1, { line: 'Three of them. The eldest does the talking. There is not much talking.',
  hint: 'Kin of somebody you killed. They come one at a time, and each is worse.', who: 'The kin of the dead', at: 'town outcast wild', step: 'gate',
  trail: { way: 'a trail', start: 3, begins: 'A wergild left unpaid, a blood-oath broken, a yielded man killed in front of his own.',
    falls: '1 at every gate.', stalls: 'They will not follow into holds or holy places.',
    at0: 'One brother stands as one more fight in your next town, outcast or wild place. Then the trail starts again at 3, and the next brother is a level higher.',
    ends: 'Kill all three. Or pay the wergild, which rises by half for each brother dead. Or let a speaker make the peace: a deal, with your Guilt on their side of the scale.' },
  steps: [s('The trail runs out, three times.', 'clock', { start: 3, falls: 'Gates', stalls: 'Hold, holy', at0: 'A brother, as an added fight' }),
    s('Kill three brothers, or settle.', 'choose', { between: ['Kill all three', 'Pay the wergild', 'Make peace in a deal'] })],
  carry: { text: 'An added fight every few places. Each brother you kill puts a Guilt in your deck: he had cause.', burden: 'Guilt', rule: 'A trail of 3.' },
  fail: 'Lose to one and he takes a hand’s worth: the scar Lost Fingers.', abandon: 'They do not abandon it.',
  reward: [txt('Peace. If you paid or made peace: the Guilts are lifted.'), ref('merciful')], roads: 'Into castles and churches to rest, and out of them only with a plan. Paying early is cheap; pride is 20 coin a brother.' });
quest('vendetta', 'the-witchfinder', 'The Witchfinder', 2, { line: 'He has never yet failed to find one. He takes that as proof.',
  hint: 'He follows the old trade. He would rather have a name than a fight.', who: 'The church, once you are spoken of', at: 'uncanny outcast holy', step: 'gate',
  trail: { way: 'a trail', start: 5, begins: 'Being Witch-Named, keeping a witch among your followers, or a third service bought from a hedge-witch.',
    falls: '1 at every gate; 2 more whenever you use a witch’s service.', stalls: 'Nothing stalls him. A Bishop’s Crozier turns him away for good.',
    at0: 'He is the boss of your next town or holy place, and before the fight he puts the Question.',
    ends: 'Beat him. Or give him a name: a Herb-Wife, a Bog Witch or a Candle-Bearer who walks with you is handed over, and he goes.' },
  steps: [s('The trail runs out.', 'clock', { start: 5, falls: 'Gates; faster with every witch’s service', stalls: 'Nothing', at0: 'He is the boss, and puts the Question' }),
    s('Answer the Question.', 'choose', { between: ['Give him a follower who knows the old trade', 'Fight'] })],
  carry: { text: 'The count. Every hedge-witch’s service now has a second price.', rule: 'A trail of 5.' },
  fail: 'Lose to him: you are Branded, and take the scar Burned Hand.', abandon: 'He does not abandon it.',
  reward: [ref('witchfinders-list'), txt('If you gave a name: two Guilts, and the trail never starts again.')], roads: 'Away from towns and cathedral closes when the count is short. The witches you need are the reason he is coming.' });
quest('vendetta', 'what-came-out-of-the-barrow', 'What Came Out of the Barrow', 2, { line: 'You took something. It has got up to ask for it.',
  hint: 'It follows by night. Every time you sleep, it is nearer.', who: 'Whoever was under the mound', at: 'ruin under', step: 'unknown',
  trail: { way: 'a trail that counts rests', start: 3, begins: 'Grave goods taken from a barrow, a crown dug up, the Grave-Scot spent.',
    falls: '1 every time you rest. Gates do not matter to it.', stalls: 'Not resting.',
    at0: 'At your next rest it is there in place of the rest: a Barrow-Wight, or the Barrow-King for a crown. Killed, it lies still for 4 rests and rises a level higher.',
    ends: 'Give back what you took, at any ruin. Or have it buried properly: a sexton, the Grave-Scot, and a vigil at a shrine.' },
  steps: [s('The trail runs out: it counts your rests.', 'clock', { start: 3, falls: 'Each rest', stalls: 'Not resting', at0: 'It comes in place of the rest' }),
    s('End it.', 'choose', { between: ['Give back what you took', 'Bury it properly', 'Kill it every time it rises'] })],
  carry: { text: 'Every rest is a step toward a fight with something that does not break, at the moment you most wanted to sleep.', rule: 'A trail of 3 rests.' },
  fail: 'Lose to it and it takes back what was taken, and a Grave-Rot is left in your deck.', abandon: 'It does not abandon it.',
  reward: [txt('Sleep. And if it was buried properly: every Dread is lifted.')], roads: 'It does not care where you go. It changes how often you rest, which changes everything else: a character who cannot sleep needs leeches and salve, and coin for both.', best: true });
quest('vendetta', 'the-creditors-men', 'The Creditor’s Men', 0, { line: 'They are very polite. They have brought a cart.',
  hint: 'What comes when the debts are let stand. They take goods, not blood.', who: 'The Creditor', at: 'town', step: 'gate',
  trail: { way: 'a trail', start: 3, begins: 'Four Debts in your deck, or a loan left unpaid for 9 places.',
    falls: '1 at every gate; 2 at a town gate.', stalls: 'Paying any Debt stalls it for one place.',
    at0: 'The Bailiff’s Men bar your next gate. Lose, and they take your costliest gear, a piece for each Debt, and those Debts are cleared. Win, and the costs are added: one more Debt, and next time the Creditor comes himself, as a boss.',
    ends: 'Settle every Debt. Or beat the Creditor and take his ledger. Or take the Tallyman’s Mark, when it is offered, and never be free of debt again.' },
  steps: [s('The trail runs out.', 'clock', { start: 3, falls: 'Gates; faster in towns', stalls: 'A Debt paid', at0: 'The Bailiff’s Men bar the gate' }),
    s('End it.', 'choose', { between: ['Settle every Debt', 'Beat the Creditor', 'Take the Tallyman’s Mark'] })],
  carry: { text: 'The count, and the Debts that began it.', burden: 'Debt', rule: 'A trail of 3.' },
  fail: 'Losing is one of the ways it ends: lighter of gear, and clear.', abandon: 'It ends when the books balance.',
  reward: [ref('counting-house-ledger'), ref('the-tallymans-mark')], roads: 'Toward a town with coin to settle, or away from towns until you have it. Losing on purpose, in your worst gear, is a plan.' });

// ======================================================================================================================
// MYTHIC QUESTS (4). Each is the only road to one mythic reward.
// ======================================================================================================================
quest('mythic', 'the-wedding-road', 'The Wedding Road', 4, { line: 'A ring on a finger-bone. You put it on to see if it fitted.',
  hint: 'A dead woman’s betrothal, and three gifts she is owed. She does not share.', who: 'A ring in a barrow', at: 'ruin uncanny under', step: 'unknown', needs: 'town holy hold ruin', d: 'mid',
  steps: [s('Wear the Bride’s Ring: it takes your charm slot and will not come off.', 'carry', { thing: 'The Bride’s Ring', slot: 'charm' }),
    s('Bring three gifts from the living: one bought in a town for 20 coin or more, one blessed at a holy place, one taken from the boss of a hold.', 'find', { clue: 'A wedding gift', at: 'town holy hold', n: 3 }),
    s('Refuse every follower who offers, and part with those you have before the third gift.', 'refuse', { what: 'Any follower', n: 'all' }),
    s('Come to a ruin at late depth. The guests are the Ashen Host: stand 6 rounds among them without striking one.', 'survive', { rounds: 6, with: 'No attack card played' })],
  carry: { text: 'Your charm slot is the ring. She walks behind you: a Dread joins your deck at every gate. Each gift is heavy with what it means: one of your carrying count each.', burden: 'Dread', slot: 'charm', rule: 'No followers.' },
  fail: 'Strike a guest and the wedding is a fight: the Ashen Host, whole, and the ring burns off. She is gone.', abandon: 'A hedge-witch cuts the ring off for 20 coin. The Jilted is the boss of your next ruin or place under the ground, and she plays the Grave-Bride’s own cards.',
  reward: [ref('the-grave-bride')], roads: 'A town, a shrine and a castle, alone, with a Dread at each gate; then the far ruins. Everything that needs a follower is closed for the length of it.', best: true,
  n: 'The quest teaches the reward: by the end the character already walks alone with a deck full of Dread, which is what the Grave-Bride asks for good.' });
quest('mythic', 'the-justiciars-circuit', 'The Justiciar’s Circuit', 4, { line: 'He rode the circuit forty years and never struck first. Somebody must finish it.',
  hint: 'Ride a dead judge’s round: three places, taken exactly as their law lays down, and never the first blow.', who: 'A justiciar’s clerk, with the commission and no judge', at: 'town hold', step: 'door', needs: 'town hold outcast', d: 'mid',
  steps: [s('Leave a town, a hold and an outcast place by the way out, having neither broken their law nor used what it grants.', 'law', { n: 3, kept: true, used: false, families: 'town hold outcast' }),
    s('In each, hear the case: one of the three doors is the case, and you must take it.', 'use', { what: 'The case, in place of a free choice of door', n: 3 }),
    s('On the circuit, play no attack in any fight until the enemy has attacked.', 'never', { what: 'The first blow' }),
    s('At a hold at late depth, stand before the court against the Lord’s Champion, and play no Foul card.', 'win', { what: 'The Lord’s Champion', n: 1, with: 'Before the court: no Foul card' })],
  carry: { text: 'The Commission is a card in your deck: a dead card, and while it is in your hand you can play no Foul card at all. Three places where the law’s grant is refused and one door in each is chosen for you.', burden: 'The Commission', rule: 'Never strike first. No Foul card.' },
  fail: 'Break a law, use its favour, or strike first: the circuit is void. The Commission becomes a Broken Oath.', abandon: 'The same as failing. The clerk finds somebody else, eventually.',
  reward: [ref('even-hand')], roads: 'Three named families and then a late hold, each entered knowing you will take the law exactly as written. A law seen at the roads matters more than the enemy.',
  n: 'Never striking first is how Even-Hand plays. The quest is a trial of the sword before the sword is given.' });
quest('mythic', 'the-patience-of-stones', 'The Patience of Stones', 4, { line: 'Nothing happens. That is the offer.',
  hint: 'Stand among the stones and learn to wait. Everything it asks for is something left undone.', who: 'The stones on the heath', at: 'uncanny', step: 'unknown', needs: 'uncanny',
  steps: [s('At three-door steps in 3 different places, take no door.', 'refuse', { what: 'All three doors', n: 3 }),
    s('In 3 fights, let a whole round pass having played no card.', 'refuse', { what: 'A round of a fight: play nothing', n: 3 }),
    s('Three times, pass by a service that would lift a burden you carry.', 'refuse', { what: 'A burden lifted', n: 3 }),
    s('Return to an uncanny place. Against its boss, play no attack for the first 5 rounds.', 'survive', { rounds: 5, with: 'No attack card played' })],
  carry: { text: 'Nothing is added to your deck. The price is paid as you go: three doors, three rounds, three mendings, and five rounds of a boss fight.', rule: 'Nine refusals.' },
  fail: 'Cannot be failed. A step undone is only not yet done.', abandon: 'Walk away. The stones do not mind. That is rather the point of them.',
  reward: [ref('the-patience-of-stones')], roads: 'No family is asked for but the uncanny, twice. It bends every choice a little: which door to give up, which fight can spare a round, which burden to keep.', best: true,
  n: 'A quest made only of refusals: the opposite of every other quest in the list, and the cheapest to begin.' });
quest('mythic', 'the-last-assize', 'The Last Assize', 4, { line: 'The court has not sat in a hundred years. The bench is still warm.',
  hint: 'Gather the law of the realm, piece by piece, and bring it before a court that no longer exists.', who: 'An empty court in a dead city', at: 'ruin town', step: 'unknown', needs: 'ruin hold outcast under', d: 'late',
  steps: [s('Leave 7 places by the way out, each under a different law.', 'law', { n: 7, distinct: true }),
    s('Bring three witnesses: a lawman broken and let live, an outlaw boss spared, and one of the Dead laid to rest.', 'win', { what: 'One who Serves a lord (break), an outcast boss (break), one of the Dead (slay)', n: 3 }),
    s('Carry the unsealed Charter for 3 places.', 'carry', { thing: 'The unsealed Charter', places: 3 }),
    s('At a ruin at late depth the court sits. Fight the Last Lord under any one law you have lived under: you choose which.', 'win', { what: 'The Last Lord', n: 1, with: 'A law of your choosing' })],
  carry: { text: 'It needs somebody who can read. The unsealed Charter is heavy, and wanted: while you carry it the Thief-Taker’s trail shortens twice as fast.', thing: 'The unsealed Charter', rule: 'Heavy. Wanted by the Regent.' },
  fail: 'Lose before the court: the Charter burns, and you are Wolf’s-Head.', abandon: 'A fence gives 40 coin for it blank. You are Forsworn.',
  reward: [ref('the-black-charter')], roads: 'Seven different laws means seven different kinds of place: never the same law twice. Then three places hunted, and the far ruins.',
  n: 'The last fight is fought under a law the player picks, which is the Black Charter’s whole power, used once before it is owned.' });

// ======================================================================================================================
// THE PROCESS: how to make more
// ======================================================================================================================
const PROCESS = {
  recipe: [
    'Start from the roads. Finish the sentence “while this is running, the player will choose a road they would not otherwise have chosen because…”. If it cannot be finished, it is an event and belongs in a door.',
    'Choose the kind by who holds the initiative. The player chose it at the start: ambition. The player swore it to somebody: oath. A sum and a date: debt. A named enemy to be found: hunt. A thing or a place: pilgrimage or errand. Somebody else chose it: vendetta.',
    'Name the giver and where they stand: a family of place and a kind of step. A giver the player can meet again (a kind of person, not one person) lets the quest be handed in anywhere of that family.',
    'Write two to four steps, each with one condition from the list of conditions, as data. Use at least two different kinds of condition. One step should name a family of place; one should not.',
    'Decide what it costs to carry, and make it one of four things: a burden card in the deck, a slot or a carrying count taken, a rule that closes something, a demand at each gate. A quest that costs nothing to carry is a reward with a delay.',
    'Write the failure and the abandonment separately. Failing is what happens to you; abandoning is what you choose. The abandonment should tempt: keep the sword, sell the physic, read the letter.',
    'Give the reward by id. Prefer a reward that the quest has already taught the player to use: the hunt for a bowman pays a bow; the quest of refusals pays the blessing of keeping.',
    'For a hunt, choose a way of finding that no other hunt uses. For a vendetta, write all five parts of the trail: what begins it, what shortens it, what stalls it, what happens at nothing, what ends it.',
    'Check it against two ambitions: does it help one and hinder another? A quest that suits every character suits none.',
    'Say the hint aloud. It should tell the player what kind of trouble this is without telling them the sum.',
  ],
  tests: [
    'The road test: over its length, does it make at least two road choices different from what they would have been?',
    'The carrying test: is the player reminded of it between steps, by a card drawn, a slot missed, a count on the screen?',
    'The temptation test: is there a moment where giving it up is the clever thing to do?',
    'The teaching test (mythic): does doing the quest feel like owning the reward?',
    'The length test: three to eight places. Longer, and it is an ambition; shorter, and it is a door.',
    'The stacking test: can it be carried beside an ambition and one other quest without the three wanting the same road, or none?',
  ],
  // ways a hunt can find its quarry, used and unused
  trails: [
    ['sightings', 'Used: the Black Fletcher. Leave places of one family; each gives a sighting.'],
    ['questions', 'Used: the Oath-Breaker. Ask at a kind of service; answers add up.'],
    ['bait', 'Used: the Tax Farmer. Carry what the quarry wants through the right gates.'],
    ['depth and attrition', 'Used: the Jarl. The quarry waits at a depth; earlier fights weaken it.'],
    ['a weakness to be learned', 'Used: the Flayed Prior. Two finds in two families make the fight possible.'],
    ['a race', 'Used: the Knife-Man. Two counts, yours and his; the winner chooses the ground.'],
    ['going deeper', 'Used: the Thing in the Fen. It comes only to those who take a venture to its end.'],
    ['it comes to you', 'Used: the Grey Sister. Be in the state the quarry seeks.'],
    ['a rival hunter', 'Unused. Somebody else is after the same quarry; whoever is slower finds a corpse and no reward.'],
    ['a false trail', 'Unused. Three leads, one true; each costs a place to follow, and a reckoner or a hound tells which.'],
    ['the quarry’s kin', 'Unused. Beat or spare three of his people; what you did to them decides how he meets you.'],
    ['a season', 'Unused. He is in one family of place for four gates, then another; learn the round and be ahead of it.'],
    ['an invitation', 'Unused. He will meet anyone with a reputation of the right kind; earn the reputation.'],
    ['a price on your own head', 'Unused. Be hunted by the Thief-Taker until the quarry, a bounty-man, comes to collect.'],
  ],
  // costs of carrying, so that a new quest picks one not yet overused
  carrying: [
    'A burden card in the deck (A Promise, Dread, Debt, Guilt, a named card such as The Commission)', 'A gear slot taken by a quest thing (the sword, the lamp, the hair shirt, the ring)',
    'The carrying count (a heavy thing)', 'A rule that picks your fights or your roads', 'A rule that closes a kind of step (no deals, no leech, no followers)',
    'A demand at each gate (coin, a Guilt, a Dread)', 'A count on the screen that falls', 'A hunter added to the road', 'Something not spent: coin held, Wounds kept, doors left',
  ],
  unused: [
    'An oath sworn to an enemy you broke: he lets you live, and you owe him one fight at his side.',
    'A debt of salt: a village fed you; bring them a follower who can heal within 6 places.',
    'An errand with two masters: the same parcel is wanted in a hold and at a shrine, and each has been promised it.',
    'A pilgrimage walked backwards: holy place first, then the sin it was for.',
    'A hunt in which the quarry is a follower who left you with something of yours.',
    'A vendetta you can inherit: kill a man who was being hunted and his hunter takes you for him.',
    'An ambition measured in refusals of gear: finish with an empty slot for every tier you turned down.',
    'An oath to a place: come back to the same kind of place every fifth gate, or its law follows you as a curse.',
    'A debt owed to your own follower: back wages, with interest in what they will no longer do.',
    'A wager as a quest: stake a piece of gear with a stranger that you will beat a named boss within 5 places.',
    'A message that changes as it is carried: every place it passes through, somebody adds a line, and the reward depends on who.',
    'A quest given by a law: this place’s law is a task, and leaving with it undone is the breaking of it.',
    'A hunt for a thing, not a person: a bell, stolen, that rings in whichever place the thieves are.',
    'A penance set by a boss you could not beat: do this, and he will stand aside next time.',
    'A vendetta of the Dead that counts kills, not gates: every enemy you slay brings it one nearer.',
    'An ambition for two runs: what this character leaves undone, the next finds half finished.',
  ],
  open: [
    'Conditions on the law (kept, broken, used) need each law in the place catalogue to say what counts as breaking it and what its grant is.',
    'Vendettas replace the enemy at a gate. If gate enemies are fixed by the place, a vendetta should be an added fight in the stay.',
    'How many quests may be carried at once is not settled. The costs here assume an ambition and two others.',
    'Mythic quests are offered at an unknown step. How often is a tuning question: about one run in ten should see one offered.',
    'Several quests begin from a reward (the Ferryman’s Coin, the Thimble, the Grave-Scot, Father’s Coffin). The links are by id in both files.',
  ],
};

const api = { FAMILIES, KINDS, CONDITIONS, QUESTS, PROCESS };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Quests = api;
})(typeof self !== 'undefined' ? self : this);
