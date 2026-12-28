// Gravitas: what stands behind a door or a "?", and the terms that can lie on a fight. Data for run.js, in the language of WORLD.md.
// A door shows only `line` and `hint` until it is opened. `behind` is the plain truth, shown only where a law reveals doors.
// An unknown is met unseen, so its `text` opens with its `line`. An option's `hint` is its visible price.
// `from` is the entry of design/world/events.js a thing was made from, or null. Its name, line and tone are kept; its rule is rewritten into what the engine runs.
// `later` is the rest of the catalogue's rule, left out for now: the thing works without it.
// `wants` means the thing cannot be played yet: it names the rule the engine would need, and run.js keeps it out of every draw.
// Gates are set against the three who start: Might, Finesse and Will of 3 are good, and so are Wits and Presence of 2.
// A fight term must not set what the law of a place it fits sets on every fight (the garrison: maxPlays, roundGuard; the ice road: hand, keepHand).
// Check with: node play/game/data/check-events.js
(function (root) {
'use strict';

// =====================================================================================================================
// FIGHT TERMS. Each is built only from terms the fight engine has. `win` pays for the added danger.
// =====================================================================================================================
const TERMS = [
  { id: 'in-the-dark', name: 'In the Dark', fits: ['under', 'ruin', 'uncanny', 'wild'], line: 'You can hear it. That is not the same thing.',
    rule: 'The enemy’s moves are not shown.', terms: { hidden: true }, win: [['coin', 8]], from: 'in-the-dark' },
  { id: 'chained-together', name: 'Chained Together', fits: ['hold', 'town', 'under', 'outcast'], line: 'Three feet of chain, wrist to wrist. Somebody has bet on it.',
    rule: 'Neither side can yield or break. Its blows deal 1 more.', terms: { noYield: true, noBreak: true, extraHit: 1 }, win: [['coin', 12]], from: 'chained-together' },
  { id: 'the-breach', name: 'The Breach', fits: ['war', 'ruin'], line: 'A gap in the wall one man wide, and a queue.',
    rule: 'Rubble is cover: you begin every round with 3 Guard. Fresh men step up: while it is above half Body, the enemy heals 4 a round.', terms: { roundGuard: 3, foeHeal: 4 }, win: [['coin', 9]], from: 'the-breach' },
  { id: 'hold-the-line', name: 'Hold the Line', fits: ['war', 'hold', 'water', 'under'], line: 'You are not asked to win. You are asked to still be standing.',
    rule: 'After round 5 it withdraws, and nothing is paid. Until then its blows deal 2 more, and you cannot yield. Fell it or break it sooner for the spoils, and 14 coin more.', terms: { leaveAfter: 5, noYield: true, extraHit: 2 }, win: [['coin', 14]], from: 'hold-the-line',
    later: 'Standing at the end of round 5 is the win, and is paid as one.' },
  { id: 'beside-someone', name: 'Beside Someone', fits: ['any'], line: 'Somebody else’s quarrel, with your arm in it.',
    rule: 'An ally deals 5 to the enemy at the end of each round, while you are at half Body or more. The enemy brought friends as well: 18 more Body.', terms: { allyHits: 5, extraBody: 18 }, win: [['coin', 6]], from: 'beside-someone' },
  { id: 'quietly', name: 'Quietly', fits: ['town', 'holy', 'under'], line: 'Forty men are asleep on the other side of that door.',
    rule: 'You may play no more than 2 cards a round.', terms: { maxPlays: 2 }, win: [['coin', 6], ['gears', { n: 2, tier: [0, 1] }]], from: 'quietly' },
  { id: 'blood-price', name: 'Blood Price', fits: ['town', 'wild', 'hold', 'outcast'], line: 'Somebody has paid for this one dead, and he knows who.',
    rule: 'He will not break: nobody is taking him alive. 8 more Body.', terms: { noBreak: true, extraBody: 8 }, win: [['coin', 10]], from: 'blood-price' },
  { id: 'hallowed-ground', name: 'On Hallowed Ground', fits: ['holy'], line: 'Blood on these stones has to be answered for.',
    rule: 'Every curse card you play heals the enemy 4. An enemy here breaks with 4 more Body left than it would elsewhere.', terms: { curseHeals: 4, breakMore: 4 }, win: [['nerve', 1]], from: 'hallowed-ground' },
  { id: 'trial-by-combat', name: 'Trial by Combat', fits: ['hold', 'town', 'holy'], line: 'The court has heard both sides and would now like to see them.',
    rule: 'Their champion: 12 more Body, and blows that deal 2 more. You cannot yield. Win, and every Debt you carry is struck out.', terms: { noYield: true, extraBody: 12, extraHit: 2 }, win: [['mend', 'debt', 'all'], ['coin', 10]], from: 'trial-by-combat' },
  { id: 'the-chosen-ground', name: 'The Chosen Ground', fits: ['any'], line: 'Somebody was here first, and had the afternoon to think about it.',
    rule: 'The enemy begins with 10 Guard and has 8 more Body. You had the afternoon as well: its next 3 rounds are shown.', terms: { foeGuard: 10, extraBody: 8, foresee: 3 }, win: [['coin', 8]], from: 'the-chosen-ground' },
  { id: 'knee-deep', name: 'Knee-Deep', fits: ['wild', 'war', 'under'], line: 'Mud to the knee. Everything you know how to do begins with your feet.',
    rule: 'You draw 4 cards a round, not 5.', terms: { hand: 4 }, win: [['coin', 10]], from: null },
  { id: 'a-bad-night', name: 'After a Bad Night', fits: ['wild', 'water', 'uncanny', 'ruin', 'under'], line: 'You did not sleep. Everything you carry got up before you did.',
    rule: 'Your first hand opens with what you carry: up to 2 Wounds, a Dread, a Debt, and a Guilt. Its blows deal 1 more.', terms: { startHand: ['wound', 'wound', 'dread', 'debt', 'guilt'], extraHit: 1 }, win: [['coin', 8]], from: null },

  // The two below are kept out of the draw until the engine has their rule.
  { id: 'alive', name: 'Alive', fits: ['town', 'hold', 'holy', 'war', 'wild'], line: 'Somebody wants this one breathing, and is paying for the difference.',
    rule: 'The enemy is taken when its Body stands between 1 and 5 at the start of its turn. Take it to 0 and it is dead, and nothing more is paid.', terms: {}, win: [['coin', 10]], from: 'alive',
    wants: 'A term that ends the fight as won when the enemy’s Body stands in a window at the start of its turn, and pays `win` only then. Each Fear on the enemy widens the window by 2.' },
  { id: 'paid-to-lose', name: 'Paid to Lose', fits: ['town', 'outcast', 'war'], line: 'A man you have never seen says round four would suit him.',
    rule: 'Yield in round 4 or later, having dealt 10 past Guard and lost 8 Body, and the purse is yours: 18 coin, and no spoils. Win, and you are paid as usual.', terms: {}, win: [['coin', 18]], from: 'paid-to-lose',
    wants: 'A term that pays on a yield when its conditions are met (the round, damage dealt, Body lost), and a yield that costs no coin. It is foul: the Oathbound are not offered it.' },
];

// =====================================================================================================================
// DOORS that fit any place
// =====================================================================================================================
const DOORS_ANY = [
  { id: 'terms-from-the-one-who-ran', group: 'door', name: 'Terms From the One Who Ran', fits: ['any'], depth: 'any', tier: 1, who: 'deserter', art: null,
    line: 'He ran from the gate. Now a boy brings his offer.',
    hint: 'A beaten man’s coin, or his company, or the rest of him.',
    behind: 'A purse that is full two times in three. With Presence 2, a hired blade for 10 coin. Or a fight one level up for 12 coin and a card.',
    text: 'The boy holds the purse out at arm’s length and keeps his weight on his back foot.',
    options: [
      { label: 'Take the purse and let him be', hint: 'It may be light. The boy may not be alone', fx: [['chance', 0.65, [['coin', 14]], [['coin', 4], ['body', -3], ['say', 'Mostly washers. The boy had a knife, and a brother.']]]], text: 'You count it in the road.' },
      { label: 'Send the boy back with your answer', hint: 'Presence 2. 10 coin', need: { attr: ['presence', 2], coin: 10, room: true }, fx: [['coin', -10], ['follower', 'hired-blade']], text: 'He comes over by dusk, for a first wage and no questions.' },
      { label: 'Follow the boy', hint: 'A fight, one level up', fx: [['fight', 'local', { lvl: 1, win: [['coin', 12], ['cards', { n: 3, tier: [0, 2] }]] }]], text: 'He ran to somebody. You meet them both.' },
      { label: 'Send the boy home', fx: [], text: 'He runs the whole way.' },
    ], from: 'terms-from-the-one-who-ran' },

  { id: 'a-fire-left-burning', group: 'door', name: 'A Fire Left Burning', fits: ['any'], depth: 'any', tier: 0, who: null, art: 'torch',
    line: 'Somebody banked it with turf and went. They did not go far.',
    hint: 'Rest, or work by the light. Whoever lit it may come back.',
    behind: 'Heal 8 for 3 coin. Or one card upgraded at random for 1 Nerve. Or wait: a pedlar with cards, or the owner with a blade, at even odds.',
    text: 'A pot, a blanket, a whetstone left on a flat rock. Nobody.',
    options: [
      { label: 'Sleep by it, and leave something on the stone', hint: '3 coin', need: { coin: 3 }, fx: [['coin', -3], ['heal', 8]], text: 'Nobody wakes you. The coin is gone in the morning.' },
      { label: 'Sit up with the whetstone', hint: '1 Nerve', need: { nerve: 1 }, fx: [['nerve', -1], ['upgrade', { n: 1, random: true }]], text: 'By first light something you carry is better than it was. You are not.' },
      { label: 'Wait for whoever lit it', hint: 'A friend or a fight', fx: [['chance', 0.5, [['say', 'A pedlar, glad of company. He unrolls his pack.'], ['cards', { n: 3, tier: [0, 1] }]], [['say', 'He comes back with his hand on a hilt.'], ['fight', 'local', { lvl: 0, win: [['coin', 8]] }]]]], text: 'Footsteps, after dark, in no hurry.' },
      { label: 'Walk on', fx: [], text: 'You leave it as you found it.' },
    ], from: null },

  { id: 'the-bones', group: 'door', name: 'The Bones', fits: ['any'], depth: 'any', tier: 0, who: 'cutpurse', art: null,
    line: 'Three bones, a flat stone, and a man who has not lost today.',
    hint: 'Coin against coin. A sharp eye and quick fingers both move the odds.',
    behind: 'Stake 8 coin at even odds to take 18. Wits 2 wins three times in four. Finesse 3 can palm a bone: foul, and a fight if he sees it.',
    text: 'He shakes them in a horn cup and does not ask whether you are playing.',
    options: [
      { label: 'Throw against him', hint: '8 coin staked. Even odds', need: { coin: 8 }, fx: [['coin', -8], ['chance', 0.5, [['coin', 18]], [['say', 'His bones fall the way he tells them to.']]]], text: 'The bones go down on the stone.' },
      { label: 'Watch his hand first, then throw', hint: 'Wits 2. 8 coin staked', need: { attr: ['wits', 2], coin: 8 }, fx: [['coin', -8], ['chance', 0.75, [['coin', 18]], [['say', 'You saw how he does it. He does it anyway.']]]], text: 'He favours the left bone. You throw when it is out of the cup.' },
      { label: 'Palm one of his', hint: 'Finesse 3. 8 coin staked. Foul', need: { attr: ['finesse', 3], coin: 8 }, foul: true, fx: [['coin', -8], ['chance', 0.75, [['coin', 24]], [['say', 'He catches your wrist.'], ['fight', 'local', { lvl: 0 }]]]], text: 'Your thumb finds the weighted one.' },
      { label: 'Leave him to it', fx: [], text: 'He does not look up.' },
    ], from: null },

  { id: 'a-dead-mans-pack', group: 'door', name: 'A Dead Man’s Pack', fits: ['any'], depth: 'any', tier: 0, who: null, art: 'purse',
    line: 'He sat down against it to rest. That was some days ago.',
    hint: 'What a dead man carried. Burying him is work. Robbing him is quicker.',
    behind: 'Bury him for 3 Body: 1 Nerve, and a Guilt lifted. Or take the pack: 12 coin, a piece of gear, and a Guilt. Foul.',
    text: 'No wound on him that you can see. The straps are still over his shoulders.',
    options: [
      { label: 'Bury him', hint: '3 Body', fx: [['body', -3], ['nerve', 1], ['mend', 'guilt', 1]], text: 'A shallow grave and a short prayer. It is more than most get.' },
      { label: 'Bury him, and carry his name on', hint: 'Oathbound. 3 Body', need: { trait: 'oathbound' }, fx: [['body', -3], ['nerve', 1], ['carry', 'gateIdle', true]], text: 'The name is known at the next gate. They let you say it before anything else happens.' },
      { label: 'Go through the pack', hint: 'Foul', foul: true, fx: [['coin', 12], ['gears', { n: 2, tier: [0, 1] }], ['burden', 'guilt', 1]], text: 'His boots are better than yours. You look at them for a while.' },
      { label: 'Walk on', fx: [], text: 'The crows wait for you to pass.' },
    ], from: null },

  { id: 'a-quarrel-not-yours', group: 'door', name: 'A Quarrel Not Yours', fits: ['any'], depth: 'any', tier: 0, who: 'hired-blade', art: null,
    line: 'Two men, one debt, and one of them looking round for a second.',
    hint: 'A fight with somebody beside you, and a share of what it pays.',
    behind: 'A fight now with an ally who deals 5 a round, for 10 coin more. Presence 2 ends it without steel for 8 coin. Wits 2 picks the winner for 6.',
    text: 'The one who is losing the argument sees you first.',
    options: [
      { label: 'Stand with him', hint: 'A fight, with an ally', fx: [['fight', 'local', { lvl: 0, terms: { allyHits: 5 }, win: [['coin', 10]] }]], text: 'He is not good. He is one more blade, and it is pointed the right way.' },
      { label: 'Talk them both down', hint: 'Presence 2', need: { attr: ['presence', 2] }, fx: [['coin', 8]], text: 'Each pays you a little to be told he won.' },
      { label: 'Hold the coats and lay a bet', hint: 'Tests Wits 2', fx: [['test', 'wits', 2, [['coin', 6], ['say', 'You backed the right man.']], [['body', -3], ['say', 'It spreads. It always spreads.']]]], text: 'A carter takes your wager without being asked.' },
      { label: 'Leave them to it', fx: [], text: 'You hear how it ends from a hundred paces off.' },
    ], from: null },

  { id: 'buyer-of-bad-things', group: 'door', name: 'A Buyer of Bad Things', fits: ['any'], depth: 'mid', tier: 1, who: 'cult-acolyte', art: null,
    line: 'He pays for what others pay to be rid of.',
    hint: 'Coin for your burdens. He does not say what they are for.',
    behind: 'He takes one Dread, Guilt, or Debt and pays 3 coin for it. Each sale makes your greatest Body 2 less. He also buys years: 16 coin for 3.',
    text: 'A clean cloth laid out on the ground, and nothing on it yet.',
    options: [
      { label: 'Sell him a Dread', hint: 'Greatest Body 2 less', need: { burden: 'dread' }, fx: [['mend', 'dread', 1], ['coin', 3], ['max', -2]], text: 'He folds it into the cloth like something that might spoil.' },
      { label: 'Sell him a Guilt', hint: 'Greatest Body 2 less', need: { burden: 'guilt' }, fx: [['mend', 'guilt', 1], ['coin', 3], ['max', -2]], text: 'He asks whose it was. He writes the name down.' },
      { label: 'Sell him a Debt', hint: 'Greatest Body 2 less', need: { burden: 'debt' }, fx: [['mend', 'debt', 1], ['coin', 3], ['max', -2]], text: 'He buys the paper. Your creditor has a new debtor, and you do not ask who.' },
      { label: 'Sell him a year off the end', hint: 'Greatest Body 3 less', fx: [['coin', 16], ['max', -3]], text: 'He counts the coin out first. He says the year will not be missed.' },
      { label: 'Sell nothing', fx: [], text: 'He rolls up the cloth. He is in no hurry.' },
    ], from: 'buyer-of-bad-things' },

  { id: 'company-on-the-road', group: 'door', name: 'Company on the Road', fits: ['any'], depth: 'any', tier: 0, who: 'torchbearer', art: null,
    line: 'Three at a milestone, each with a reason not to walk alone.',
    hint: 'A follower, for a wage or a share of your bread. One only.',
    behind: 'A torchbearer for 5 coin, a pilgrim for 4 Body of shared bread, or a hired blade for 14 coin. Presence 2 has the blade for 10.',
    text: 'A boy with a torch, a pilgrim with one shoe, and a man who keeps his sword arm free.',
    options: [
      { label: 'The boy with the torch', hint: '5 coin', need: { coin: 5, room: true }, fx: [['coin', -5], ['follower', 'torchbearer']], text: 'He walks ahead and talks the whole way.' },
      { label: 'The pilgrim', hint: '4 Body of shared bread', need: { room: true }, fx: [['body', -4], ['follower', 'pilgrim']], text: 'He asks for nothing but half of what you eat.' },
      { label: 'The man with the sword', hint: '14 coin', need: { coin: 14, room: true }, fx: [['coin', -14], ['follower', 'hired-blade']], text: 'He bites the first coin and pockets the rest unbitten.' },
      { label: 'The man with the sword, at your price', hint: 'Presence 2. 10 coin', need: { attr: ['presence', 2], coin: 10, room: true }, fx: [['coin', -10], ['follower', 'hired-blade']], text: 'He takes less than he asked. He has decided you will be worth watching.' },
      { label: 'Walk on alone', fx: [], text: 'They watch you go, and wait for the next traveller.' },
    ], from: null },

  { id: 'a-bottle-going-round', group: 'door', name: 'A Bottle Going Round', fits: ['any'], depth: 'any', tier: 0, who: 'camp-follower', art: 'flask',
    line: 'Carters at a fire, and a jug that does not seem to empty.',
    hint: 'Courage out of a jug. The morning sends its own bill.',
    behind: '1 Nerve for 3 coin. Or drink deep, 2 Nerve for 4 coin: Will 3 also heals 4, less loses 5 Body. Will 3 can out-drink them for 7 coin and 1 Nerve.',
    text: 'They make room. The jug comes round before anybody has asked your name.',
    options: [
      { label: 'Take a pull and pay for it', hint: '3 coin', need: { coin: 3 }, fx: [['coin', -3], ['nerve', 1]], text: 'It tastes of turnips and burning. It works.' },
      { label: 'Drink until it is funny', hint: '4 coin. Tests Will 3', need: { coin: 4 }, fx: [['coin', -4], ['nerve', 2], ['test', 'will', 3, [['heal', 4], ['say', 'You sleep like the dead and wake better than they do.']], [['body', -5], ['say', 'You wake in the ditch. Somebody has been through your boots.']]]], text: 'It is funny for some time.' },
      { label: 'Drink them under the cart', hint: 'Will 3', need: { attr: ['will', 3] }, fx: [['coin', 7], ['nerve', 1]], text: 'The last carter pays his forfeit from the ground.' },
      { label: 'Keep walking', fx: [], text: 'Somebody calls a toast after you. It is not a kind one.' },
    ], from: null },
];

// =====================================================================================================================
// DOORS of towns and holds
// =====================================================================================================================
const DOORS_TOWN_HOLD = [
  { id: 'smith-who-is-owed', group: 'door', name: 'The Smith Who Is Owed', fits: ['town', 'hold'], depth: 'any', tier: 1, who: 'smith', art: null,
    line: 'He does not want your coin. He wants his apprentice back, breathing.',
    hint: 'Better steel, paid for with a harder kind of fight.',
    behind: 'A fight now against men whose blows deal 2 more. Win, and an attack card of your choice is upgraded. Or the same work for 14 coin.',
    text: 'The boy was taken for a debt that was not his. The men who took him are still in the yard.',
    options: [
      { label: 'Take the errand', hint: 'A fight. Their blows deal 2 more', fx: [['fight', 'local', { lvl: 0, terms: { extraHit: 2 }, win: [['upgrade', { n: 1, type: 'attack' }]] }]], text: 'He is banking the fire for when you come back.' },
      { label: 'Give your word the boy comes home', hint: 'Oathbound. The same fight', need: { trait: 'oathbound' }, fx: [['upgrade', { n: 1, type: 'attack' }], ['fight', 'local', { lvl: 0, terms: { extraHit: 2 }, win: [['coin', 6]] }]], text: 'He takes your word as payment and does the work first.' },
      { label: 'Pay him and skip the errand', hint: '14 coin', need: { coin: 14 }, fx: [['coin', -14], ['upgrade', { n: 1, type: 'attack' }]], text: 'He works. He does not look at you while he does it.' },
      { label: 'Leave him to his forge', fx: [], text: 'The hammer starts again before you reach the street.' },
    ], from: 'smith-who-is-owed' },

  { id: 'fencing-masters-fee', group: 'door', name: 'The Fencing-Master’s Fee', fits: ['town', 'hold'], depth: 'any', tier: 1, who: 'duelist', art: null,
    line: 'He will not build on bad habits. He removes them first.',
    hint: 'A fine card. He takes a habit of yours as part of the fee.',
    behind: '20 coin: remove one card, then take one of three uncommon or rare cards. Finesse 3 pays 14. Or one card removed for 4 Body, and no lesson.',
    text: 'He watches you cross the yard and has found three things wrong before you reach him.',
    options: [
      { label: 'Pay for the whole lesson', hint: '20 coin', need: { coin: 20 }, fx: [['coin', -20], ['remove', { n: 1, burden: false }], ['cards', { n: 3, tier: [1, 2] }]], text: 'He takes something out of your hand and puts something better in it.' },
      { label: 'Show him you are worth the trouble', hint: 'Finesse 3. 14 coin', need: { attr: ['finesse', 3], coin: 14 }, fx: [['coin', -14], ['remove', { n: 1, burden: false }], ['cards', { n: 3, tier: [1, 2] }]], text: 'He stops correcting you halfway through, which is his way of saying so.' },
      { label: 'Let him beat one habit out of you', hint: '4 Body', fx: [['body', -4], ['remove', { n: 1, burden: false }]], text: 'He uses a blunt sword. He does not use it gently.' },
      { label: 'Go on as you are', fx: [], text: 'He says most people do.' },
    ], from: 'fencing-masters-fee' },

  { id: 'grinders-wheel', group: 'door', name: 'The Grinder’s Wheel', fits: ['town', 'hold', 'war'], depth: 'any', tier: 0, who: 'smith', art: null,
    line: 'He looks at the edge and tells you how you fight. Usually rightly.',
    hint: 'A card bettered. Cheap if he chooses, dear if you do.',
    behind: '6 coin: an attack card upgraded at random. 13 coin: any card of your choice. Or tread the wheel all day for 1 Nerve: one card at random.',
    text: 'Sparks, a bucket, a queue of two. He holds your blade to the light and grunts.',
    options: [
      { label: 'Let him see to what is worn', hint: '6 coin', need: { coin: 6 }, fx: [['coin', -6], ['upgrade', { n: 1, random: true, type: 'attack' }]], text: 'He picks the one you lean on. He does not ask.' },
      { label: 'Tell him which', hint: '13 coin', need: { coin: 13 }, fx: [['coin', -13], ['upgrade', { n: 1 }]], text: 'He charges for being told his trade.' },
      { label: 'Work the treadle for him all day', hint: '1 Nerve', need: { nerve: 1 }, fx: [['nerve', -1], ['upgrade', { n: 1, random: true }]], text: 'By dusk your legs are gone and something of yours has an edge on it.' },
      { label: 'Keep your edge as it is', fx: [], text: 'He spits in the bucket and takes the next man.' },
    ], from: 'grinders-wheel' },

  { id: 'learn-by-losing', group: 'door', name: 'Learn by Losing', fits: ['town', 'outcast', 'hold'], depth: 'any', tier: 0, who: 'bruiser', art: null,
    line: 'The pit keeper lets you spar. Sparring is his word for it.',
    hint: 'Lessons paid in bruises. You choose how many.',
    behind: 'One round, 4 Body: a guard card upgraded at random. Three rounds, 9 Body: that, and 2 more greatest Body. Might 3 puts him down: 8 coin and 1 Nerve.',
    text: 'Sawdust, a rope ring, and a man with forearms like fence posts waiting in it.',
    options: [
      { label: 'Stand one round', hint: '4 Body', fx: [['body', -4], ['upgrade', { n: 1, random: true, type: 'guard' }]], text: 'He shows you the gap by going through it.' },
      { label: 'Stand three', hint: '9 Body', fx: [['body', -9], ['upgrade', { n: 1, random: true, type: 'guard' }], ['max', 2]], text: 'By the third you have stopped falling for it. You have not stopped falling.' },
      { label: 'Put him down in the second', hint: 'Might 3. 4 Body', need: { attr: ['might', 3] }, fx: [['body', -4], ['coin', 8], ['nerve', 1]], text: 'There is no third lesson. The pit pays you and remembers the face.' },
      { label: 'Watch from the rail', fx: [], text: 'You learn that he drops his left. So does everybody at the rail.' },
    ], from: 'learn-by-losing' },

  { id: 'bet-on-yourself', group: 'door', name: 'Bet on Yourself', fits: ['town', 'outcast', 'hold'], depth: 'any', tier: 0, who: null, art: 'purse',
    line: 'The odds-maker looks you over like a horse he does not rate.',
    hint: 'Coin on your own fight, fought now. A Wound lengthens the odds.',
    behind: 'Stake 10 coin and fight now: win and take 24. Carrying a Wound, 32. Or stake 15 on a fight one level up, for 42.',
    text: 'He has a slate, a boy to run the bets, and a man waiting in the ring already.',
    options: [
      { label: 'Back yourself', hint: '10 coin staked. A fight', need: { coin: 10 }, fx: [['coin', -10], ['fight', 'local', { lvl: 0, win: [['coin', 24]] }]], text: 'He chalks your odds where you can see them. They are not flattering.' },
      { label: 'Let him see the Wound first', hint: 'A Wound. 10 coin staked. A fight', need: { burden: 'wound', coin: 10 }, fx: [['coin', -10], ['fight', 'local', { lvl: 0, win: [['coin', 32]] }]], text: 'He sees you favour that side. So does the crowd. The odds lengthen.' },
      { label: 'Ask for his best man', hint: '15 coin staked. A fight, one level up', need: { coin: 15 }, fx: [['coin', -15], ['fight', 'local', { lvl: 1, win: [['coin', 42]] }]], text: 'The boy runs to fetch somebody. The crowd gets louder while he is gone.' },
      { label: 'Keep your coin', fx: [], text: 'He rubs your name off the slate with his thumb.' },
    ], from: 'bet-on-yourself' },

  { id: 'draw-from-the-armoury', group: 'door', name: 'Draw From the Armoury', fits: ['hold'], depth: 'any', tier: 0, who: 'castellan', art: 'mail-shirt',
    line: 'Signed for, in a book, by a man who can count.',
    hint: 'Good gear on a signature. The book is a patient creditor.',
    behind: 'One of three uncommon or rare pieces of gear, for a Debt. Or one of two plainer pieces for 4 Body of carrying. Oathbound: no Debt, and a fight for the keep.',
    text: 'Racks to the rafters, and a ledger chained to the desk as if it were the valuable thing.',
    options: [
      { label: 'Sign for it', hint: 'A Debt', fx: [['gears', { n: 3, tier: [1, 2] }], ['burden', 'debt', 1]], text: 'He blots the page and reads your mark back to you.' },
      { label: 'Take it on your oath', hint: 'Oathbound. A fight for the keep', need: { trait: 'oathbound' }, fx: [['gears', { n: 3, tier: [1, 2] }], ['fight', 'local', { lvl: 0 }]], text: 'He writes “sworn” where the price should go, and points at the wall you are to stand on.' },
      { label: 'Carry stores for the quartermaster', hint: '4 Body', fx: [['body', -4], ['gears', { n: 2, tier: [0, 1] }]], text: 'Forty sacks up a ladder. You pick from the pile nobody signs for.' },
      { label: 'Leave the book shut', fx: [], text: 'He looks relieved. It is one line fewer to chase.' },
    ], from: 'draw-from-the-armoury' },

  { id: 'debtors-stone', group: 'door', name: 'The Debtor’s Stone', fits: ['town'], depth: 'any', tier: 1, who: 'magistrate', art: null,
    line: 'Stand on it bareheaded, say you cannot pay, and it is somebody else’s.',
    hint: 'A Debt shed in public. The whole town watches you do it.',
    behind: 'Every Debt gone, for one Guilt. Or one Debt paid for 8 coin. Oathbound: one Debt forgiven for 4 coin and your word, and 1 Nerve.',
    text: 'A worn block in the market, a clerk with a list, and a crowd that came for this.',
    options: [
      { label: 'Stand on the stone', hint: 'A Debt. A Guilt takes its place', need: { burden: 'debt' }, fx: [['mend', 'debt', 'all'], ['burden', 'guilt', 1]], text: 'You say the words. Somebody laughs. The clerk strikes you from the list.' },
      { label: 'Pay one off like an honest fool', hint: 'A Debt. 8 coin', need: { burden: 'debt', coin: 8 }, fx: [['coin', -8], ['mend', 'debt', 1]], text: 'The clerk counts it twice. Nobody claps.' },
      { label: 'Give your word in place of the coin', hint: 'Oathbound. A Debt. 4 coin', need: { trait: 'oathbound', burden: 'debt', coin: 4 }, fx: [['coin', -4], ['mend', 'debt', 1], ['nerve', 1]], text: 'The magistrate takes it. He has seen your kind keep it.' },
      { label: 'Throw something at whoever is on it', hint: 'Foul', foul: true, fx: [['nerve', 1]], text: 'A turnip. It is how the thing is meant to work.' },
      { label: 'Walk past', fx: [], text: 'The man on the stone watches you go. He would change places.' },
    ], from: 'debtors-stone' },

  { id: 'cards-laid-out', group: 'door', name: 'Cards Laid Out', fits: ['uncanny', 'town', 'outcast'], depth: 'any', tier: 2, who: 'herbwife', art: null,
    line: 'She turns your own deck face up and tuts.',
    hint: 'One card that stays in your hand. She keeps something for herself.',
    behind: '8 coin: choose a card, and it is Held from now on. Or she takes one card out for good, for 4 coin and 1 Nerve. She pays 6 coin to anyone carrying a Dread.',
    text: 'A back room, a low table, a candle. She lays them out in an order you did not choose.',
    options: [
      { label: 'Have one fixed', hint: '8 coin', need: { coin: 8 }, fx: [['coin', -8], ['hold']], text: 'She ties a thread round it. From now on it waits in your hand until you play it.' },
      { label: 'Let her keep the one she tuts at', hint: '4 coin. 1 Nerve', need: { coin: 4, nerve: 1 }, fx: [['coin', -4], ['nerve', -1], ['remove', { n: 1, burden: false }]], text: 'You choose which. She makes it feel as if she did.' },
      { label: 'Ask about the black card', hint: 'A Dread', need: { burden: 'dread' }, fx: [['coin', 6]], text: 'She will not touch it. She pays you to take it out of her house.' },
      { label: 'Gather them up and go', fx: [], text: 'She says they were in a better order her way.' },
    ], from: 'cards-laid-out' },

  { id: 'drill-until-you-drop', group: 'door', name: 'Drill Until You Drop', fits: ['hold', 'war'], depth: 'any', tier: 0, who: 'sergeant', art: null,
    line: 'The sergeant has buried better men than you. He says so often.',
    hint: 'One kind of card made better. You will not be fresh afterwards.',
    behind: 'Upgrade an attack card or a guard card of your choice for 1 Nerve and 3 Body. Or 8 coin to have it called early: any card, and nothing lost.',
    text: 'A trampled field, a line of stakes, and a voice that carries to the next county.',
    options: [
      { label: 'The spear line', hint: '1 Nerve. 3 Body', need: { nerve: 1 }, fx: [['nerve', -1], ['body', -3], ['upgrade', { n: 1, type: 'attack' }]], text: 'Four hundred thrusts at a post. The post does not improve. You do.' },
      { label: 'The sword ring', hint: '1 Nerve. 3 Body', need: { nerve: 1 }, fx: [['nerve', -1], ['body', -3], ['upgrade', { n: 1, type: 'guard' }]], text: 'Everybody in the ring hits you once. Then nobody can.' },
      { label: 'Either, and pay him to call it early', hint: '8 coin', need: { coin: 8 }, fx: [['coin', -8], ['upgrade', { n: 1 }]], text: 'He pockets it and discovers you were the best of a bad lot.' },
      { label: 'Fall out', fx: [], text: 'He has a name for men who fall out. You are given it.' },
    ], from: 'drill-until-you-drop' },

  { id: 'quenching-trough', group: 'door', name: 'The Quenching Trough', fits: ['hold', 'war', 'under'], depth: 'any', tier: 0, who: 'smith', art: null,
    line: 'Old smiths say water will not do. They do not say it loudly.',
    hint: 'One card made better. The trough wants blood, and is not particular whose.',
    behind: 'Upgrade a card of your choice for 5 Body. Carrying a Wound: 6 Body, the card is upgraded, the Wound closes, and your greatest Body is 1 less.',
    text: 'A stone trough black at the rim. The smith holds out the knife handle first.',
    options: [
      { label: 'Quench it in your own', hint: '5 Body', fx: [['body', -5], ['upgrade', { n: 1 }]], text: 'It hisses. The smith nods as if water had never been an option.' },
      { label: 'Open the Wound over it', hint: 'A Wound. 6 Body. Greatest Body 1 less', need: { burden: 'wound' }, fx: [['body', -6], ['upgrade', { n: 1 }], ['mend', 'wound', 1], ['max', -1]], text: 'The steel takes it in. What is left on you is a scar, and scars hold.' },
      { label: 'Use water', fx: [], text: 'The smith watches. It is only water.' },
    ], from: 'quenching-trough' },
];

// =====================================================================================================================
// DOORS of holy ground and of war
// =====================================================================================================================
const DOORS_HOLY_WAR = [
  { id: 'sing-the-office', group: 'door', name: 'Keep the Hours', fits: ['holy'], depth: 'any', tier: 2, who: 'abbess', art: null,
    line: 'Seven offices a day, the first before light. They expect you at all.',
    hint: 'Cards bettered while you keep their hours. Short nights, clean hands.',
    behind: 'All seven: two cards upgraded at random, for 1 Nerve, and no healing until the next gate is passed. The Oathbound choose the two. Matins only: one at random, for 3 Body.',
    text: 'A bell, a cold choir, and a place in the stalls with nobody’s name on it.',
    options: [
      { label: 'Keep all seven', hint: '1 Nerve. No healing until the next gate is passed', need: { nerve: 1 }, fx: [['nerve', -1], ['upgrade', { n: 2, random: true }], ['carry', 'noHeal', true]], text: 'By compline you have stopped counting. Two things you carry are better for it.' },
      { label: 'Sing it as one sworn', hint: 'Oathbound. 1 Nerve. No healing until the next gate is passed', need: { trait: 'oathbound', nerve: 1 }, fx: [['nerve', -1], ['upgrade', { n: 2 }], ['carry', 'noHeal', true]], text: 'You know the responses. The abbess lets you choose what is laid on the altar.' },
      { label: 'Stay for matins', hint: '3 Body of cold stone', fx: [['body', -3], ['upgrade', { n: 1, random: true }]], text: 'One office, on your knees, in the dark. It is enough to begin with.' },
      { label: 'Sleep through the bell', fx: [], text: 'Nobody wakes you. Nobody speaks to you at breakfast either.' },
    ], from: 'sing-the-office', later: 'One card upgraded at random after every step until the way out, with foul options closed for that long.' },

  { id: 'wear-the-chain', group: 'door', name: 'Wear the Chain', fits: ['holy'], depth: 'any', tier: 2, who: 'abbess', art: null,
    line: 'Eleven links, a collar, and a lock the abbess keeps the key to.',
    hint: 'A weight taken up by choice. It lifts other weights.',
    behind: 'Every Dread and Guilt leaves your deck, and your greatest Body is 3 less. With Will 3, the heavier chain: 5 less, and your Nerve holds 1 more.',
    text: 'It hangs by the chapter-house door, worn bright on the inside of the collar.',
    options: [
      { label: 'Wear it', hint: 'A burden. Greatest Body 3 less', need: { burden: 'any' }, fx: [['mend', 'dread', 'all'], ['mend', 'guilt', 'all'], ['max', -3]], text: 'She locks it herself. You stop hearing the other things.' },
      { label: 'Ask for the heavier one', hint: 'Will 3. Greatest Body 5 less', need: { attr: ['will', 3] }, fx: [['mend', 'dread', 'all'], ['mend', 'guilt', 'all'], ['nerveMax', 1], ['nerve', 1], ['max', -5]], text: 'There is a heavier one. She did not expect to be asked for it.' },
      { label: 'Kiss a link and pay the box', hint: '2 coin', need: { coin: 2 }, fx: [['coin', -2], ['nerve', 1]], text: 'Cold iron, and the taste of other people’s penance.' },
      { label: 'Leave it on its hook', fx: [], text: 'It swings a little as you pass.' },
    ], from: 'wear-the-chain' },

  { id: 'confession', group: 'door', name: 'Confession', fits: ['holy'], depth: 'any', tier: 0, who: 'abbess', art: null,
    line: 'She has heard worse. She will not say from whom.',
    hint: 'What you did, said aloud. It lifts what coin and leeches cannot.',
    behind: 'Every Guilt leaves your deck for 1 Nerve of penance. Oathbound: a Dread goes as well, for 5 coin of alms. Or inform on somebody: 8 coin, a Guilt, foul.',
    text: 'A grille, a stool, and a silence that has been kept open for you.',
    options: [
      { label: 'Confess what weighs on you', hint: 'A Guilt. 1 Nerve of penance', need: { burden: 'guilt', nerve: 1 }, fx: [['nerve', -1], ['mend', 'guilt', 'all']], text: 'It takes less time to say than it took to carry.' },
      { label: 'Confess as one sworn', hint: 'Oathbound. 5 coin of alms', need: { trait: 'oathbound', burden: 'any', coin: 5 }, fx: [['coin', -5], ['mend', 'guilt', 'all'], ['mend', 'dread', 1]], text: 'She holds you to more, so she lifts more.' },
      { label: 'Confess somebody else', hint: 'Foul', foul: true, fx: [['coin', 8], ['burden', 'guilt', 1]], text: 'You tell her a thing you saw. She pays in her fashion, and you carry it out with you.' },
      { label: 'Say nothing', fx: [], text: 'She waits a little longer than is comfortable.' },
    ], from: 'confession' },

  { id: 'unlearning', group: 'door', name: 'Unlearning', fits: ['holy', 'wild'], depth: 'any', tier: 0, who: 'hedge-priest', art: null,
    line: 'He asks what you would rather not know how to do.',
    hint: 'Cards put down for good. He takes his fee in hunger.',
    behind: 'Remove one card for 3 Body of fasting, two for 6, or three for 10. A burden cannot be put down here.',
    text: 'A cell, a water jug, no bread. He fasts with you and looks better on it than you do.',
    options: [
      { label: 'Put down one', hint: '3 Body', fx: [['body', -3], ['remove', { n: 1, burden: false }]], text: 'One day without bread. You do not miss what you left.' },
      { label: 'Put down two', hint: '6 Body', fx: [['body', -6], ['remove', { n: 2, burden: false }]], text: 'Three days. Your hands have forgotten two things, and are steadier.' },
      { label: 'Put down three', hint: '10 Body', fx: [['body', -10], ['remove', { n: 3, burden: false }]], text: 'A week. He says you plainly mean it. He does not say it kindly.' },
      { label: 'Eat, and keep what you know', fx: [], text: 'He does not mind. He says the hill will still be here.' },
    ], from: 'unlearning' },

  { id: 'alms-box', group: 'door', name: 'The Alms Box', fits: ['holy'], depth: 'any', tier: 0, who: null, art: 'purse',
    line: 'Oak, iron-bound, and nobody about. The saint above it is looking elsewhere.',
    hint: 'Coin that is not yours. How much you take decides what follows you.',
    behind: 'Put in 5 coin: 1 Nerve, and a Guilt lifted. Take a beggar’s share: 4 coin, foul. Empty it: 15 coin, a Guilt, foul.',
    text: 'The lock is old. The hinge pins are older.',
    options: [
      { label: 'Put something in', hint: '5 coin', need: { coin: 5 }, fx: [['coin', -5], ['nerve', 1], ['mend', 'guilt', 1]], text: 'The coin falls a long way. The saint gives two for one to the penitent.' },
      { label: 'Take what a beggar would', hint: 'Foul', foul: true, fx: [['coin', 4]], text: 'Nobody counts so little.' },
      { label: 'Empty it', hint: 'Foul', foul: true, fx: [['coin', 15], ['burden', 'guilt', 1]], text: 'It is counted every evening by a brother who knows it to the farthing.' },
      { label: 'Leave it be', fx: [], text: 'The saint goes on looking elsewhere.' },
    ], from: 'alms-box' },

  { id: 'vigil-of-arms', group: 'door', name: 'The Vigil of Arms', fits: ['holy', 'hold'], depth: 'any', tier: 1, who: null, art: 'arming-sword',
    line: 'A night on your knees with the blade on the altar.',
    hint: 'A blessing on your steel. No sleep, and no healing.',
    behind: 'With a weapon in hand: an attack card of your choice is upgraded, and there is no healing until the next gate is passed. Oathbound gain 1 Nerve as well.',
    text: 'One candle. The sacristan shows you where to kneel and takes the cushion away.',
    options: [
      { label: 'Keep the vigil', hint: 'A weapon in hand. No healing until the next gate is passed', need: { gear: 'hand' }, fx: [['upgrade', { n: 1, type: 'attack' }], ['carry', 'noHeal', true]], text: 'At dawn the candle is still lit. So, more or less, are you.' },
      { label: 'Keep it as one sworn', hint: 'Oathbound. A weapon in hand. No healing until the next gate is passed', need: { trait: 'oathbound', gear: 'hand' }, fx: [['upgrade', { n: 1, type: 'attack' }], ['nerve', 1], ['carry', 'noHeal', true]], text: 'You have done this before. The night is shorter the second time.' },
      { label: 'Sleep in the porch', fx: [], text: 'The blade is the same blade in the morning.' },
    ], from: 'vigil-of-arms' },

  { id: 'relic-monger', group: 'door', name: 'The Relic-Monger', fits: ['holy', 'town'], depth: 'any', tier: 0, who: 'relic-thief', art: 'finger-bone',
    line: 'Three fingers of the same saint. He had large hands, it seems.',
    hint: 'One true relic among false ones. Coin at risk.',
    behind: '12 coin buys one of three wrapped relics. One in three is a true charm; the others are pig bone, worth 2. Wits 2 picks the true one.',
    text: 'Three parcels in waxed cloth, each with its own seal and its own story.',
    options: [
      { label: 'Buy one wrapped', hint: '12 coin. One in three is true', need: { coin: 12 }, fx: [['coin', -12], ['chance', 0.34, [['gears', { n: 1, tier: [1, 2], slot: 'charm' }]], [['coin', 2], ['say', 'Pig. A young one.']]]], text: 'You unwrap it out of his sight, which is how he prefers it.' },
      { label: 'Look at the joints first', hint: 'Wits 2. 12 coin', need: { attr: ['wits', 2], coin: 12 }, fx: [['coin', -12], ['gears', { n: 1, tier: [1, 2], slot: 'charm' }]], text: 'Two of them never held a pen. You buy the third.' },
      { label: 'Tell the queue what the other two are', hint: 'Presence 2', need: { attr: ['presence', 2] }, fx: [['coin', 6]], text: 'He pays you to say it more quietly.' },
      { label: 'Buy nothing', fx: [], text: 'He wishes you the saint’s blessing, at no charge.' },
    ], from: 'relic-monger' },

  { id: 'saints-loan', group: 'door', name: 'The Saint’s Loan', fits: ['holy', 'under'], depth: 'any', tier: 2, who: 'bone-saint', art: 'finger-bone',
    line: 'The bones are owed to the parish. The parish is twelve people now.',
    hint: 'A relic to touch, or to keep and answer for.',
    behind: 'Kiss it: 1 Nerve for 3 coin. Keep it, foul: your Nerve holds 1 more, and a Guilt. Oathbound may carry it on trust: the same, with a Debt in place of the Guilt.',
    text: 'A finger in a glass, on a shelf anyone could reach. Nobody has.',
    options: [
      { label: 'Kiss it and put it back', hint: '3 coin', need: { coin: 3 }, fx: [['coin', -3], ['nerve', 1]], text: 'The glass is cold. Something in you is not.' },
      { label: 'Swear to carry it to its parish', hint: 'Oathbound. A Debt of honour', need: { trait: 'oathbound' }, fx: [['nerveMax', 1], ['nerve', 1], ['burden', 'debt', 1]], text: 'The sexton hands it over. He has your word, and he has written it down.' },
      { label: 'Keep it', hint: 'Foul', foul: true, fx: [['nerveMax', 1], ['nerve', 1], ['burden', 'guilt', 1]], text: 'It weighs nothing. Twelve people will go without.' },
      { label: 'Leave the dead their finger', fx: [], text: 'It points the way out. It always has.' },
    ], from: 'saints-loan' },

  { id: 'old-wound-teaches', group: 'door', name: 'The Old Wound Teaches', fits: ['war', 'hold', 'outcast'], depth: 'any', tier: 1, who: 'deserter', art: null,
    line: 'He has carried his since the ford. He shows you how to stand.',
    hint: 'A Wound made into something useful. It never quite closes.',
    behind: 'One Wound leaves your deck, and your greatest Body is 1 less. For 5 coin of salve he also upgrades a guard card of your choice.',
    text: 'He sits with one leg out straight and watches how you set your weight down.',
    options: [
      { label: 'Learn to stand on it', hint: 'A Wound. Greatest Body 1 less', need: { burden: 'wound' }, fx: [['mend', 'wound', 1], ['max', -1]], text: 'It becomes a scar. He says a scar is a wound that has stopped arguing.' },
      { label: 'Bring him salve, and learn the rest', hint: 'A Wound. 5 coin. Greatest Body 1 less', need: { burden: 'wound', coin: 5 }, fx: [['coin', -5], ['mend', 'wound', 1], ['max', -1], ['upgrade', { n: 1, type: 'guard' }]], text: 'He uses the salve on himself and spends the afternoon on your guard.' },
      { label: 'Sit and listen', hint: '2 coin of drink', need: { coin: 2 }, fx: [['coin', -2], ['nerve', 1]], text: 'He tells you about the ford. It takes the whole jug.' },
      { label: 'Leave him his fire', fx: [], text: 'He nods. He has nothing to teach a whole man.' },
    ], from: 'old-wound-teaches' },

  { id: 'wind-the-great-sling', group: 'door', name: 'Wind the Great Sling', fits: ['war'], depth: 'any', tier: 0, who: null, art: null,
    line: 'Forty men on the ropes of a trebuchet, and a gap where one fell.',
    hint: 'Hard hauling for a share in the sack. A strong back gets noticed.',
    behind: '5 Body on the ropes for 8 coin; with Might 3 the master of engines also upgrades an attack card of your choice. Or buy a share for 8 coin: 20 at even odds.',
    text: 'The arm creaks back a hand’s width at a time. Somebody is calling the stroke.',
    options: [
      { label: 'Take the dead man’s place', hint: '5 Body. Tests Might 3', fx: [['body', -5], ['coin', 8], ['test', 'might', 3, [['say', 'The master of engines notices, and shows you how weight is thrown.'], ['upgrade', { n: 1, type: 'attack' }]], [['say', 'You are paid like the rest.']]]], text: 'The rope takes the skin off your hands by the third winding.' },
      { label: 'Buy a share in the sack', hint: '8 coin. Even odds the wall falls', need: { coin: 8 }, fx: [['coin', -8], ['chance', 0.5, [['coin', 20], ['say', 'The wall comes down by evening.']], [['say', 'The wall stands. The tally stick is firewood.']]]], text: 'A notched stick, your half of it.' },
      { label: 'Watch it throw', fx: [], text: 'The stone goes over the wall. Something on the far side stops shouting.' },
    ], from: 'wind-the-great-sling' },

  { id: 'the-unburied', group: 'door', name: 'The Unburied', fits: ['war', 'ruin'], depth: 'any', tier: 0, who: null, art: 'shovel',
    line: 'A season in the open. The crows have finished; the rest is yours.',
    hint: 'The dead want burying, and pay in their way. So does robbing them.',
    behind: 'Bury them for 4 Body: 1 Nerve, and one time in three a man still living, who follows you. Or strip them: 12 coin, plain gear, and a Dread. Foul.',
    text: 'Eleven, in a row, where a line stood and then did not.',
    options: [
      { label: 'Bury them', hint: '4 Body', fx: [['body', -4], ['nerve', 1], ['chance', 0.34, [['say', 'One of them is not dead.'], ['follower', 'hired-blade']], [['say', 'They are all as dead as they looked.']]]], text: 'Eleven pits, none of them deep.' },
      { label: 'Have the pilgrim say the words', hint: 'A pilgrim with you', need: { follower: 'pilgrim' }, fx: [['nerve', 1], ['mend', 'dread', 1]], text: 'He knows the long form. It takes until dark, and something lifts.' },
      { label: 'Go through what is left', hint: 'Foul', foul: true, fx: [['coin', 12], ['gears', { n: 1, tier: [0, 0] }], ['burden', 'dread', 1]], text: 'One of them had his eyes open. You remember which.' },
      { label: 'Pass by', fx: [], text: 'You are not the first to.' },
    ], from: 'the-unburied' },

  { id: 'sutlers-wagon', group: 'door', name: 'The Sutler’s Wagon', fits: ['war'], depth: 'any', tier: 0, who: 'camp-follower', art: null,
    line: 'Half now. The rest when somebody else has finished bleeding.',
    hint: 'Food and goods on credit. Your next luck is spoken for.',
    behind: 'Heal 9 for 6 coin. Or on the slate: heal 9 and one of three common or uncommon cards, for a Debt. Presence 2 has both for 8 coin and no Debt.',
    text: 'A tilt cart, a pot on the boil, and a woman who has out-lasted four armies.',
    options: [
      { label: 'Eat and be bound up, coin down', hint: '6 coin', need: { coin: 6 }, fx: [['coin', -6], ['heal', 9]], text: 'Broth, a clean rag, and no conversation.' },
      { label: 'Take it on the slate', hint: 'A Debt', fx: [['heal', 9], ['cards', { n: 3, tier: [0, 1] }], ['burden', 'debt', 1]], text: 'She chalks your mark beside a great many others, most of them crossed through.' },
      { label: 'Talk her price down', hint: 'Presence 2. 8 coin', need: { attr: ['presence', 2], coin: 8 }, fx: [['coin', -8], ['heal', 9], ['cards', { n: 3, tier: [0, 1] }]], text: 'She says you remind her of somebody. She does not say he lived.' },
      { label: 'Walk on hungry', fx: [], text: 'The smell follows you for a quarter mile.' },
    ], from: 'sutlers-wagon' },
];

// =====================================================================================================================
// DOORS of ruins and of places under the earth
// =====================================================================================================================
const DOORS_RUIN_UNDER = [
  { id: 'mosaic-floor', group: 'door', name: 'The Mosaic Floor', fits: ['ruin'], depth: 'any', tier: 0, who: null, art: 'crowbar',
    line: 'Gold tesserae, each the size of a tooth. Somebody has started already.',
    hint: 'Gold, piece by piece. The floor counts what you take.',
    behind: 'Three tiles: 12 coin for 5 Body, or for 2 Body with Finesse 3. The face as well: 26 coin for 8 Body and a Dread, since the picture minds.',
    text: 'A face a room wide, looking up. One eye is already gone.',
    options: [
      { label: 'Pry up three', hint: '5 Body in torn fingers', fx: [['body', -5], ['coin', 12]], text: 'They come up with the mortar, and some of you.' },
      { label: 'Lift three with careful hands', hint: 'Finesse 3. 2 Body', need: { attr: ['finesse', 3] }, fx: [['body', -2], ['coin', 12]], text: 'A knife point, a slow twist. The old masons set them to come out that way.' },
      { label: 'Take the rest of the face', hint: '8 Body. A Dread', fx: [['body', -8], ['coin', 26], ['burden', 'dread', 1]], text: 'The picture is past mending now. Whatever it was a picture of has noticed.' },
      { label: 'Leave the floor', fx: [], text: 'The one eye watches you to the door.' },
    ], from: 'mosaic-floor' },

  { id: 'king-under-the-hill-lends', group: 'door', name: 'The King Under the Hill Lends', fits: ['ruin', 'under'], depth: 'any', tier: 2, who: 'barrow-wight', art: 'hoard-jar',
    line: 'He has gold and no use for it. He has uses for you.',
    hint: 'Coin from the hoard. He lends at Dread.',
    behind: '14 coin for one Dread. 32 coin for two Dreads and a Debt. Will 4 has 20 coin for one Dread.',
    text: 'The gold is heaped where he can see it. He does not blink, having nothing to blink with.',
    options: [
      { label: 'Take a little', hint: 'A Dread', fx: [['coin', 14], ['burden', 'dread', 1]], text: 'It is colder than coin should be, and it stays cold.' },
      { label: 'Take a great deal', hint: 'Two Dreads and a Debt', fx: [['coin', 32], ['burden', 'dread', 2], ['burden', 'debt', 1]], text: 'He helps you carry it to the door. He is patient with debtors.' },
      { label: 'Name your own terms', hint: 'Will 4', need: { attr: ['will', 4] }, fx: [['coin', 20], ['burden', 'dread', 1]], text: 'He has not been haggled with in six hundred years. He seems to enjoy it.' },
      { label: 'Leave his gold where it lies', fx: [], text: 'He watches you go as a man watches weather.' },
    ], from: 'king-under-the-hill-lends' },

  { id: 'break-the-seal', group: 'door', name: 'A Door Sealed From This Side', fits: ['ruin', 'under'], depth: 'mid', tier: 2, who: null, art: 'barrow-door',
    line: 'Lead in the cracks, and a saint’s name scratched over and over.',
    hint: 'A fight nobody asked you to have. Somebody thought it worth sealing in.',
    behind: 'Break it: a fight one level up, for a rare card and uncommon or rare gear. Listen first for 1 Nerve and its next 3 rounds are shown. Will 3 seals it again: 1 Nerve, a Dread lifted.',
    text: 'The lead is newer than the door. The scratches are newer than the lead.',
    options: [
      { label: 'Break it', hint: 'A fight, one level up', fx: [['fight', 'local', { lvl: 1, win: [['cards', { n: 3, tier: [2, 2] }], ['gears', { n: 2, tier: [1, 2] }]] }]], text: 'The lead tears like cloth. What is inside has been standing ready for some time.' },
      { label: 'Listen at it first', hint: '1 Nerve', need: { nerve: 1 }, fx: [['nerve', -1], ['pick', [
        { label: 'Break it, knowing', hint: 'A fight, one level up. Its next 3 rounds are shown', fx: [['fight', 'local', { lvl: 1, terms: { foresee: 3 }, win: [['cards', { n: 3, tier: [2, 2] }], ['gears', { n: 2, tier: [1, 2] }]] }]], text: 'You know how it will begin. It does not know that you know.' },
        { label: 'Leave it sealed', fx: [], text: 'You take your ear from the door. It goes on counting.' }], { title: 'At the sealed door', text: 'It has not stopped counting.' }]], text: 'Something inside is counting, slowly, in a voice with no breath in it.' },
      { label: 'Add your own seal', hint: 'Will 3', need: { attr: ['will', 3] }, fx: [['nerve', 1], ['mend', 'dread', 1]], text: 'You scratch the name once more, under the others. It holds a little better.' },
      { label: 'Leave it', fx: [], text: 'Whoever sealed it had reasons, and may have been right.' },
    ], from: 'break-the-seal' },

  { id: 'hollow-kings-seat', group: 'door', name: 'The Hollow King’s Seat', fits: ['ruin', 'under'], depth: 'late', tier: 4, who: 'hollow-king', art: 'crown',
    line: 'Every barrow in the land faces this chair.',
    hint: 'A crown nobody living wants. The dead will know you. So will the living.',
    behind: 'Sit: 1 more Will, every Dread gone, 1 less Presence, greatest Body 4 less. Or give it your name: a fight two levels up, no yielding, for rare or better gear and cards.',
    text: 'Black stone, worn hollow where a back has rested. The crown lies on the seat like a thing left to keep a place.',
    options: [
      { label: 'Sit', hint: '1 less Presence. Greatest Body 4 less', fx: [['attr', 'will', 1], ['mend', 'dread', 'all'], ['attr', 'presence', -1], ['max', -4]], text: 'It is cold, and it fits. From now on the living see it on you.' },
      { label: 'Stand before it and give your name', hint: 'A fight, two levels up. No yielding', fx: [['fight', 'local', { lvl: 2, terms: { noYield: true }, win: [['cards', { n: 3, tier: [2, 3] }], ['gears', { n: 2, tier: [2, 3] }]] }]], text: 'The heir before you gets up to hear it.' },
      { label: 'Back out the way you came', fx: [], text: 'You do not turn your back on it until the stair.' },
    ], from: 'hollow-kings-seat', later: 'The trait Heir to Ash: the Dead do nothing in round 1 against you, every Dread becomes a card that gives Hex, and every price among the living is half as much again.' },

  { id: 'hire-a-light', group: 'door', name: 'Hire a Light', fits: ['under', 'ruin'], depth: 'any', tier: 0, who: 'torchbearer', art: 'torch',
    line: 'A boy with a torch and a price. The price changes at the bottom.',
    hint: 'Light, on wages. Wages are easier to agree above ground.',
    behind: 'The torchbearer follows you for 7 coin, or for 4 with Presence 2. Or buy what he carries for 5 coin: one of two plain pieces for the pack.',
    text: 'He names a figure and looks at the dark behind you while you think about it.',
    options: [
      { label: 'Pay what he asks', hint: '7 coin', need: { coin: 7, room: true }, fx: [['coin', -7], ['follower', 'torchbearer']], text: 'Halfway down he asks for double. You have already paid it.' },
      { label: 'Hold him to the first price', hint: 'Presence 2. 4 coin', need: { attr: ['presence', 2], coin: 4, room: true }, fx: [['coin', -4], ['follower', 'torchbearer']], text: 'Halfway down he asks for double. You look at him until he stops asking.' },
      { label: 'Buy the torches and not the boy', hint: '5 coin', need: { coin: 5 }, fx: [['coin', -5], ['gears', { n: 2, tier: [0, 0], slot: 'pack' }]], text: 'He sells you his stock and goes home to make more.' },
      { label: 'Go down dark', fx: [], text: 'He shrugs. He has been paid to fetch people out as well.' },
    ], from: 'hire-a-light' },

  { id: 'knockers-share', group: 'door', name: 'The Knockers’ Share', fits: ['under'], depth: 'any', tier: 0, who: null, art: 'lantern',
    line: 'The miners leave a crust at every gallery mouth. Ask them why.',
    hint: 'A small gift to something in the rock. It is kind to those it likes.',
    behind: 'Leave 3 coin of bread: 1 Nerve and heal 4. Wits 2 knocks back and is shown a seam: 14 coin for 3 Body. Leave nothing: 1 Nerve, and a fight now in the dark for 10 coin more.',
    text: 'A row of crusts on a ledge, none of them mouldy, none of them old.',
    options: [
      { label: 'Leave them something', hint: '3 coin of bread', need: { coin: 3 }, fx: [['coin', -3], ['nerve', 1], ['heal', 4]], text: 'In the morning the crust is gone and your boots have been set straight.' },
      { label: 'Knock back, in their count', hint: 'Wits 2. 3 Body of digging', need: { attr: ['wits', 2] }, fx: [['body', -3], ['coin', 14]], text: 'Three, then three. They answer from the left wall, and the left wall is silver.' },
      { label: 'Leave nothing, and say so', hint: 'They blow out your lamp. A fight in the dark', fx: [['nerve', 1], ['fight', 'local', { lvl: 0, terms: { hidden: true }, win: [['coin', 10]] }]], text: 'You say it aloud. The flame leans over and goes out.' },
      { label: 'Step over the crusts', fx: [], text: 'You touch nothing. Nothing touches you.' },
    ], from: 'knockers-share' },

  { id: 'work-the-seam', group: 'door', name: 'Work the Seam', fits: ['under'], depth: 'any', tier: 0, who: null, art: 'rockfall',
    line: 'Silver, they say. The props say otherwise.',
    hint: 'Ore by the basket. The roof is the hazard, and it can be bought off.',
    behind: 'One basket: 8 coin for 3 Body. A second under the bad roof: 14 coin two times in three, or 6 Body and a Wound. 4 coin of props makes both safe. Might 3 fills one for 14.',
    text: 'A face of grey rock with a bright thread in it, and a roof held up by habit.',
    options: [
      { label: 'Fill a basket', hint: '3 Body', fx: [['body', -3], ['coin', 8], ['pick', [
        { label: 'Go on under the bad roof', hint: 'More ore, or the roof', fx: [['chance', 0.66, [['coin', 14]], [['body', -6], ['burden', 'wound', 1], ['say', 'The roof comes down on your shoulder.']]]], text: 'The props creak. You keep cutting.' },
        { label: 'Carry it up', fx: [], text: 'The tally-man weighs it twice.' }], { title: 'The second basket', text: 'The bright thread runs on, under a roof that is mostly props.' }]], text: 'The first basket comes easily. The first always does.' },
      { label: 'Set props first, then dig it out', hint: '4 coin. 5 Body', need: { coin: 4 }, fx: [['coin', -4], ['body', -5], ['coin', 22]], text: 'Slow, dull, and nothing falls on you.' },
      { label: 'Swing the big pick', hint: 'Might 3. 3 Body', need: { attr: ['might', 3] }, fx: [['body', -3], ['coin', 14]], text: 'It takes two men to lift it. You are in a hurry.' },
      { label: 'Leave it to the miners', fx: [], text: 'They watch you go with something like respect.' },
    ], from: 'work-the-seam' },

  { id: 'drown-the-paper', group: 'door', name: 'Drown the Paper', fits: ['under', 'water'], depth: 'any', tier: 1, who: null, art: 'bad-water',
    line: 'Black water at the bottom of the workings. It has taken wills and bailiffs.',
    hint: 'Debt gone for nothing. Whoever held the paper will ask why.',
    behind: 'Every Debt leaves your deck. Even odds a collector is waiting: a fight one level up. Finesse 3 leaves no trail. 3 coin thrown in buys 1 Nerve.',
    text: 'No ripple, no far side. A stone dropped in makes no sound you can wait for.',
    options: [
      { label: 'Drown it', hint: 'A Debt. A collector may come', need: { burden: 'debt' }, fx: [['mend', 'debt', 'all'], ['chance', 0.5, [['say', 'Nobody saw. Paper does not float.']], [['say', 'A man with a tally stick is waiting at the top.'], ['fight', 'local', { lvl: 1 }]]]], text: 'It goes down white and is gone.' },
      { label: 'Drown it, and go out by the old adit', hint: 'A Debt. Finesse 3', need: { burden: 'debt', attr: ['finesse', 3] }, fx: [['mend', 'debt', 'all']], text: 'Nobody sees you go in. Nobody sees you come out.' },
      { label: 'Throw in a coin for whoever is down there', hint: '3 coin', need: { coin: 3 }, fx: [['coin', -3], ['nerve', 1]], text: 'You do not hear it land. You feel better anyway.' },
      { label: 'Step back from the edge', fx: [], text: 'The water does not mind either way.' },
    ], from: 'drown-the-paper' },
];

// =====================================================================================================================
// DOORS of the wild, of water, and of uncanny places
// =====================================================================================================================
const DOORS_WILD_WATER_UNCANNY = [
  { id: 'witch-bottle', group: 'door', name: 'The Witch-Bottle', fits: ['uncanny', 'wild'], depth: 'any', tier: 2, who: 'bog-witch', art: 'flask',
    line: 'Pins, hair, a little of your own water, and the right word.',
    hint: 'A curse spent whole on one enemy. The card does not come back.',
    behind: 'Give up a curse card for good and fight now, against an enemy that begins with 12 Hex, for 12 coin more. Or 8 coin for one curse card of three.',
    text: 'She has the bottle ready. She had it ready before you knocked.',
    options: [
      { label: 'Fill the bottle and call him out', hint: 'A curse card, for good. A fight', need: { card: { type: 'curse' } }, fx: [['remove', { n: 1, burden: false, type: 'curse' }], ['fight', 'local', { lvl: 0, terms: { hex: 12 }, win: [['coin', 12]] }]], text: 'She buries it under the threshold. What comes through the door is already sick.' },
      { label: 'Buy the word and not the bottle', hint: '8 coin', need: { coin: 8 }, fx: [['coin', -8], ['cards', { n: 3, tier: [0, 2], type: 'curse', school: 'any' }]], text: 'She teaches it the way you would teach a dog. It works.' },
      { label: 'Thank her and go', fx: [], text: 'She corks the bottle. It will keep.' },
    ], from: 'witch-bottle', later: 'The bottle laid on the fight at the way out, not on a fight now: that enemy begins with the card played on it three times.' },

  { id: 'drowning-stone', group: 'door', name: 'The Drowning Stone', fits: ['uncanny', 'water', 'wild'], depth: 'any', tier: 2, who: null, art: 'bad-water',
    line: 'A flat stone in black water. It takes weight, and gives some back.',
    hint: 'Leave something of worth. The dearer it is, the more is lifted.',
    behind: '6 coin: one burden leaves. 16 coin: every burden of one kind. A card and 5 Body of cold water: two burdens.',
    text: 'Whatever is set on it sinks, stone and all, and the stone comes back alone.',
    options: [
      { label: 'Leave a handful of coin', hint: 'A burden. 6 coin', need: { burden: 'any', coin: 6 }, fx: [['coin', -6], ['mend', 'any', 1]], text: 'It goes under. Something you carried goes with it.' },
      { label: 'Leave a full purse', hint: 'A burden. 16 coin', need: { burden: 'any', coin: 16 }, fx: [['coin', -16], ['pick', [
        { label: 'Let it take the Wounds', need: { burden: 'wound' }, fx: [['mend', 'wound', 'all']], text: 'The water is red for a moment, then black again.' },
        { label: 'Let it take the Dread', need: { burden: 'dread' }, fx: [['mend', 'dread', 'all']], text: 'The quiet afterwards is only quiet.' },
        { label: 'Let it take the Debts', need: { burden: 'debt' }, fx: [['mend', 'debt', 'all']], text: 'Paper does drown, here.' },
        { label: 'Let it take the Guilt', need: { burden: 'guilt' }, fx: [['mend', 'guilt', 'all']], text: 'You remember all of it. It no longer remembers you.' },
        { label: 'Take the purse back', fx: [['coin', 16]], text: 'The stone comes up with it, wet, and not a coin short.' }], { title: 'What the stone takes', text: 'It will take one kind of weight from you, and all of that kind.' }]], text: 'The stone goes down slowly under the weight, and waits.' },
      { label: 'Leave a card you value', hint: 'A burden. A card, for good. 5 Body of cold water', need: { burden: 'any' }, fx: [['body', -5], ['remove', { n: 1, burden: false }], ['mend', 'any', 2]], text: 'You wade out with it. You wade back lighter by more than one thing.' },
      { label: 'Leave nothing', fx: [], text: 'The stone lies flat and dry and patient.' },
    ], from: 'drowning-stone', later: 'An effect that takes a piece of gear of the player’s choice: common gear lifts one burden, uncommon every burden of one kind, rare every burden and 1 to an attribute.' },

  { id: 'the-bone-fire', group: 'door', name: 'The Bone-Fire', fits: ['wild', 'uncanny', 'outcast'], depth: 'any', tier: 0, who: null, art: null,
    line: 'They burn what the year has finished with. It is not all bones.',
    hint: 'One card burned to better another. You stand close to do it.',
    behind: 'Burn one card for 5 Body of heat: another card of your choice is upgraded. Two for 9. Or burn a burden for 4 Body: it is gone, and nothing is bettered.',
    text: 'A fire on a hill, taller than a man. People come up, throw something in, and go down without speaking.',
    options: [
      { label: 'Give it one card', hint: 'A card, for good. 5 Body', fx: [['body', -5], ['remove', { n: 1, burden: false }], ['upgrade', { n: 1 }]], text: 'It burns green. Something else you carry burns a little brighter.' },
      { label: 'Give it two', hint: 'Two cards, for good. 9 Body', fx: [['body', -9], ['remove', { n: 2, burden: false }], ['upgrade', { n: 2 }]], text: 'You go down the hill with less, and it is worth more.' },
      { label: 'Give it a burden', hint: 'A burden. 4 Body', need: { burden: 'any' }, fx: [['body', -4], ['remove', { n: 1, burden: 'only' }]], text: 'The fire spits. It does not like the taste, and takes it out on you.' },
      { label: 'Warm your hands', fx: [], text: 'Nobody minds. Nobody makes room either.' },
    ], from: 'the-bone-fire' },

  { id: 'hang-it-on-the-oak', group: 'door', name: 'Hang It on the Oak', fits: ['wild', 'uncanny'], depth: 'any', tier: 2, who: null, art: null,
    line: 'Rags, shoes, a rusted sword. Each a thing somebody could carry no further.',
    hint: 'Leave a card on the tree. Take one that somebody else left.',
    behind: 'For 1 Nerve, remove one card and take one of three, from any school. Or hang a burden there: it is gone, and your greatest Body is 2 less.',
    text: 'Three things hang low enough to reach. They turn, though there is no wind.',
    options: [
      { label: 'Hang one of yours, and take one down', hint: 'A card, for good. 1 Nerve', need: { nerve: 1 }, fx: [['nerve', -1], ['remove', { n: 1, burden: false }], ['cards', { n: 3, tier: [0, 2], school: 'any' }]], text: 'Yours hangs there turning. Somebody will take it down in their turn.' },
      { label: 'Hang a burden', hint: 'A burden. Greatest Body 2 less', need: { burden: 'any' }, fx: [['remove', { n: 1, burden: 'only' }], ['max', -2]], text: 'The bough dips under it. You straighten, not quite all the way.' },
      { label: 'Touch nothing', fx: [], text: 'The oak has all the time there is.' },
    ], from: 'hang-it-on-the-oak' },

  { id: 'sleep-inside-the-ring', group: 'door', name: 'Sleep Inside the Ring', fits: ['uncanny'], depth: 'any', tier: 2, who: null, art: null,
    line: 'Dry ground, no wind, and nobody local will go near it.',
    hint: 'Deep rest. A dream that takes one thing and leaves another.',
    behind: 'Heal 6, then one dream. Teeth: 1 more Might, 1 less Presence. Water: a card and a burden leave, greatest Body 2 less. Crown: open a school, and a Dread.',
    text: 'The grass inside is a different green. Your shadow gets there first.',
    options: [
      { label: 'Lie down inside', hint: 'A dream, named by one word. Each takes its price', fx: [['heal', 6], ['pick', [
        { label: 'Teeth', fx: [['attr', 'might', 1], ['attr', 'presence', -1]], text: 'You wake with an aching jaw and hands that close harder. People look at you a moment less.' },
        { label: 'Water', fx: [['remove', { n: 1, burden: false }], ['mend', 'any', 1], ['max', -2]], text: 'Two things you carried are gone, one you chose and one it chose. So is a little of you.' },
        { label: 'Crown', fx: [['school'], ['burden', 'dread', 1]], text: 'You wake knowing a thing nobody taught you. Something woke with you.' }], { title: 'The dream', text: 'Three things stand at the edge of sleep. You may go toward one.' }]], text: 'You sleep at once, and deeply, and not alone.' },
      { label: 'Sleep outside the stones', fx: [], text: 'The ground is wet and the wind finds you. Nothing dreams you.' },
    ], from: 'sleep-inside-the-ring' },

  { id: 'well-that-weighs', group: 'door', name: 'The Well That Weighs', fits: ['uncanny'], depth: 'any', tier: 2, who: null, art: null,
    line: 'Throw in what you can spare. It knows the difference.',
    hint: 'It gives back in kind, by weight. Nobody agrees on the weights.',
    behind: '6 coin: heal 9. 12 coin: one burden leaves, and heal 3. 20 coin: one of two charms, uncommon or rare, and 1 Nerve.',
    text: 'No rope, no bucket. A long way down, something is listening for the splash.',
    options: [
      { label: 'A handful', hint: '6 coin', need: { coin: 6 }, fx: [['coin', -6], ['heal', 9]], text: 'A bucket comes up full of clean water. You had not lowered one.' },
      { label: 'A fistful', hint: 'A burden. 12 coin', need: { burden: 'any', coin: 12 }, fx: [['coin', -12], ['mend', 'any', 1], ['heal', 3]], text: 'Something you carried is at the bottom now. You hear it land.' },
      { label: 'The purse', hint: '20 coin', need: { coin: 20 }, fx: [['coin', -20], ['gears', { n: 2, tier: [1, 2], slot: 'charm' }], ['nerve', 1]], text: 'The bucket comes up with something in it, wet and old and meant for you.' },
      { label: 'Keep your coin dry', fx: [], text: 'The listening goes on a while after you leave.' },
    ], from: 'well-that-weighs' },

  { id: 'follow-the-lantern', group: 'door', name: 'Follow the Lantern', fits: ['wild', 'uncanny', 'water'], depth: 'any', tier: 2, who: 'lantern-ghost', art: 'lantern',
    line: 'A light over the mere, patient as a hired guide.',
    hint: 'A hoard that is on no map. The way there is not free.',
    behind: '5 Body of cold, and a Dread unless your Will is 3. Then one of: 18 coin, a charm of two, or an uncommon or rare card of three.',
    text: 'It stops when you stop. It moves off when you take a step.',
    options: [
      { label: 'Follow it', hint: '5 Body of cold. Tests Will 3', fx: [['body', -5], ['test', 'will', 3, [['say', 'You do not look at what holds the light.']], [['burden', 'dread', 1], ['say', 'You look, once, at what holds the light.']]], ['pick', [
        { label: 'The silver', fx: [['coin', 18]], text: 'Black with age, and heavy, and real.' },
        { label: 'The thing on a chain', fx: [['gears', { n: 2, tier: [1, 2], slot: 'charm' }]], text: 'It was round somebody’s neck. It is not now.' },
        { label: 'The book in oilcloth', fx: [['cards', { n: 3, tier: [1, 2] }]], text: 'Dry, after all this time. Somebody wrapped it to be found.' }], { title: 'Where the light stops', text: 'Three things lie on the island. It lets you take one.' }]], text: 'Reeds, then water to the knee, then an island that is on no map.' },
      { label: 'Watch it from the bank', fx: [], text: 'It waits a while, then goes to find somebody else.' },
    ], from: 'follow-the-lantern' },

  { id: 'wildmans-barter', group: 'door', name: 'The Wildman’s Barter', fits: ['wild'], depth: 'early', tier: 0, who: 'wildman', art: null,
    line: 'He has no use for coin. He bit one once.',
    hint: 'Forest goods at forest prices. Coin weighs nothing here.',
    behind: 'Teach him a card: it is gone, and he feeds you, heal 5. Walk his traplines for 4 Body: one of two plain or uncommon pieces of gear. Might 3 wrestles for a coat at 2 Body. A hound at heel is fed: heal 6.',
    text: 'Hides on a line, meat on a spit, and a man who watches your hands and not your face.',
    options: [
      { label: 'Show him how a thing is done', hint: 'A card, for good', fx: [['remove', { n: 1, burden: false }], ['heal', 5]], text: 'He watches once and has it. You find you no longer do. He feeds you for the lesson.' },
      { label: 'Walk his traplines for him', hint: '4 Body', fx: [['body', -4], ['gears', { n: 2, tier: [0, 1] }]], text: 'A day in thorn and bog water. He pays in what he has made, and lets you choose.' },
      { label: 'Wrestle him for the hide coat', hint: 'Might 3. 2 Body', need: { attr: ['might', 3] }, fx: [['body', -2], ['gears', { n: 2, tier: [0, 1], slot: 'body' }]], text: 'He laughs the whole time. He laughs when he loses.' },
      { label: 'Let the hound make the introductions', hint: 'A hound with you', need: { follower: 'hound' }, fx: [['heal', 6]], text: 'He likes the dog. You are fed because you came with it.' },
      { label: 'Hold up empty hands and go', fx: [], text: 'He goes back to his spit.' },
    ], from: 'wildmans-barter' },

  { id: 'fishwifes-credit', group: 'door', name: 'The Fishwife’s Credit', fits: ['water'], depth: 'early', tier: 0, who: null, art: null,
    line: 'She gives credit to anyone. She has six sons.',
    hint: 'Food and gear without coin. A Debt that knows where you are.',
    behind: 'The basket on the slate: heal 8 and one of two plain pieces of gear, for a Debt. Or heal 8 for 5 coin. A Debt is settled here for 8 coin, with heal 4 thrown in.',
    text: 'Smoked eel on a string, a slate behind her, and a boy mending nets who is larger than you.',
    options: [
      { label: 'Take the basket on the slate', hint: 'A Debt', fx: [['heal', 8], ['gears', { n: 2, tier: [0, 1] }], ['burden', 'debt', 1]], text: 'She writes your mark. One of the sons looks up to learn your face.' },
      { label: 'Pay coin like a stranger', hint: '5 coin', need: { coin: 5 }, fx: [['coin', -5], ['heal', 8]], text: 'Eel, black bread, and no questions.' },
      { label: 'Settle the slate', hint: 'A Debt. 8 coin', need: { burden: 'debt', coin: 8 }, fx: [['coin', -8], ['mend', 'debt', 1], ['heal', 4]], text: 'She rubs out a mark and puts an eel in your hand for luck.' },
      { label: 'Buy nothing', fx: [], text: 'She says the offer keeps. So do the sons.' },
    ], from: 'fishwifes-credit' },

  { id: 'rake-the-pans', group: 'door', name: 'Rake the Pans', fits: ['water'], depth: 'early', tier: 0, who: null, art: null,
    line: 'Salt is worth more than the men who rake it.',
    hint: 'A day’s hard pay. Salt finds every cut you have.',
    behind: '3 Body for 9 coin, or 15 coin with Might 3. Carrying a Wound: 6 Body, 9 coin, and the Wound closes, since salt cleans what it finds.',
    text: 'Grey flats to the horizon, white squares on them, and bent backs in every square.',
    options: [
      { label: 'Rake a day', hint: '3 Body', fx: [['body', -3], ['coin', 9]], text: 'Your hands crack by noon. The pay is counted out in the dark.' },
      { label: 'Rake for two', hint: 'Might 3. 3 Body', need: { attr: ['might', 3] }, fx: [['body', -3], ['coin', 15]], text: 'The overseer gives you the long rake and the wage that goes with it.' },
      { label: 'Rake with the Wound open', hint: 'A Wound. 6 Body', need: { burden: 'wound' }, fx: [['body', -6], ['coin', 9], ['mend', 'wound', 1]], text: 'The salt finds it by noon. By dusk it is clean, and you have said everything you know.' },
      { label: 'Leave the pans', fx: [], text: 'There is always another back.' },
    ], from: 'rake-the-pans' },

  { id: 'false-beacon', group: 'door', name: 'The False Beacon', fits: ['water'], depth: 'any', tier: 1, who: 'reaver-chief', art: 'lantern',
    line: 'A lantern on a pole, swung where the harbour light should be.',
    hint: 'A wreck’s worth of salvage. The sea gives up its dead with it.',
    behind: 'Join the wreckers: 22 coin and a Guilt, and one time in three a Dread as well. Foul. Or put the light out: a fight now, for 12 coin and 1 Nerve.',
    text: 'Men on the shingle with hooks and sacks, looking out at a sail.',
    options: [
      { label: 'Take a turn at the pole', hint: 'Foul', foul: true, fx: [['coin', 22], ['burden', 'guilt', 1], ['chance', 0.34, [['burden', 'dread', 1], ['say', 'One of the drowned comes in with the casks, and looks at you.']], [['say', 'Casks, bolt cloth, a sea-chest. No faces.']]]], text: 'She strikes a little before midnight.' },
      { label: 'Put the light out', hint: 'A fight', fx: [['fight', 'local', { lvl: 0, win: [['coin', 12], ['nerve', 1]] }]], text: 'You kick the pole down. The men round it had been counting on that ship.' },
      { label: 'Walk the other way', fx: [], text: 'You hear it strike, later, from a long way inland.' },
    ], from: 'false-beacon' },
];

// =====================================================================================================================
// UNKNOWNS that fit any place
// =====================================================================================================================
const UNKNOWNS_ANY = [
  { id: 'riders-behind', group: 'unknown', name: 'Riders Behind', fits: ['any'], depth: 'any', tier: 0, who: null, art: null,
    line: 'Dust on the road behind, and it is keeping your pace.',
    hint: 'Somebody is after you. Hide, run, pay for a lie, or pick the ground.',
    behind: 'Lose them for 1 Nerve, 4 Body, or 5 coin. Or wait on ground you choose: a fight now in which you begin with 8 Guard, for 12 coin in horses.',
    text: 'Dust on the road behind, and it is keeping your pace. Three of them, riding easy. They have no need to hurry.',
    options: [
      { label: 'Lie in a ditch until they pass', hint: '1 Nerve', need: { nerve: 1 }, fx: [['nerve', -1]], text: 'Hooves, a pause, hooves again. You count to five hundred before you breathe.' },
      { label: 'Outrun them', hint: '4 Body', fx: [['body', -4]], text: 'You lose them by dark, and most of the skin off your heels.' },
      { label: 'Pay a shepherd to point the wrong way', hint: '5 coin', need: { coin: 5 }, fx: [['coin', -5]], text: 'He does. He would have done it for 2.' },
      { label: 'Choose your ground and wait', hint: 'A fight. You begin with 8 Guard', fx: [['fight', 'local', { lvl: 0, terms: { guard: 8 }, win: [['coin', 12]] }]], text: 'They come up the hill into the sun. Their horses sell well.' },
      { label: 'Walk on and let them come up', hint: 'A fight. They begin with 6 Guard', fx: [['fight', 'local', { lvl: 0, terms: { foeGuard: 6 } }]], text: 'They ride round you once before anybody speaks.' },
    ], from: 'riders-behind' },

  { id: 'they-have-heard-of-you', group: 'unknown', name: 'They Have Heard of You', fits: ['any'], depth: 'mid', tier: 1, who: 'duelist', art: null,
    line: 'A young man with a new sword has been waiting for your name.',
    hint: 'A name draws challengers. Sending one home takes more than a sword.',
    behind: 'Fight him now for 8 coin and 1 Nerve more. Presence 2 and 4 coin turn him into a squire. A Wound shown sends him home: 1 Nerve. Walk past and nothing happens.',
    text: 'A young man with a new sword has been waiting for your name. He has practised what he is going to say. He says it badly.',
    options: [
      { label: 'Give him his fight', hint: 'A fight', fx: [['fight', 'local', { lvl: 0, win: [['coin', 8], ['nerve', 1]] }]], text: 'He salutes. Somebody taught him that much.' },
      { label: 'Talk him out of it', hint: 'Presence 2. 4 coin for his keep', need: { attr: ['presence', 2], coin: 4, room: true }, fx: [['coin', -4], ['follower', 'squire']], text: 'He follows you instead. He carries your shield and counts your yields.' },
      { label: 'Show him the Wound, and what it cost', hint: 'A Wound', need: { burden: 'wound' }, fx: [['nerve', 1]], text: 'He looks at it for some time. He goes home alive.' },
      { label: 'Walk past him', fx: [], text: 'He tells it his way. In his telling you were taller, and afraid.' },
    ], from: 'they-have-heard-of-you' },

  { id: 'what-he-left', group: 'unknown', name: 'What He Left', fits: ['any'], depth: 'any', tier: 1, who: null, art: null,
    line: 'A woman is going through a dead man’s pockets at the gate.',
    hint: 'The one you killed had somebody. She is owed something, and you decide what.',
    behind: 'Give her 8 coin: 1 Nerve, and a Guilt lifted. Presence 2 tells her how he died, for 1 Nerve: one card of three. Walk past: one time in three, a Guilt.',
    text: 'A woman is going through a dead man’s pockets at the gate. She looks up, and does not ask whether it was you.',
    options: [
      { label: 'Give her what you took from him', hint: '8 coin', need: { coin: 8 }, fx: [['coin', -8], ['nerve', 1], ['mend', 'guilt', 1]], text: 'She counts it. It is the right amount, which tells her everything.' },
      { label: 'Tell her how he died', hint: 'Presence 2. 1 Nerve', need: { attr: ['presence', 2], nerve: 1 }, fx: [['nerve', -1], ['cards', { n: 3, tier: [0, 1] }]], text: 'She nods. She gives you what he would have used on you, had he been quicker.' },
      { label: 'Walk past', hint: 'It may follow you', fx: [['chance', 0.66, [['say', 'You do not look back. It is not hard.']], [['burden', 'guilt', 1], ['say', 'You look back once. That is enough.']]]], text: 'She goes on with the pockets.' },
    ], from: 'what-he-left' },

  { id: 'you-saw-it-done', group: 'unknown', name: 'You Saw It Done', fits: ['any'], depth: 'any', tier: 0, who: null, art: null,
    line: 'You watched a man do a thing he will hang for. He knows you watched.',
    hint: 'You hold something over a stranger. Silence, a price, or the reeve.',
    behind: 'Name a price: 12 coin and a Guilt, foul. Tell the reeve: 6 coin, and one time in three his friends find you for 4 Body. Say nothing, and let him see it, for 1 Nerve: he presses one card of two on you.',
    text: 'You watched a man do a thing he will hang for. He knows you watched. He is standing very still, the way a man does who is deciding something.',
    options: [
      { label: 'Name your price', hint: 'Foul', foul: true, fx: [['coin', 12], ['burden', 'guilt', 1]], text: 'He pays. He memorises your face while he counts.' },
      { label: 'Tell the reeve', hint: 'His friends may hear of it', fx: [['coin', 6], ['chance', 0.66, [['say', 'The reeve pays the informer’s rate and does not thank you.']], [['body', -4], ['say', 'His friends find you first, in a lane, and are brief.']]]], text: 'You say what you saw, and where, and who.' },
      { label: 'Hold his eye, and say nothing', hint: '1 Nerve', need: { nerve: 1 }, fx: [['nerve', -1], ['cards', { n: 2, tier: [0, 1] }]], text: 'He breathes out. He presses something into your hand, and is gone.' },
      { label: 'Look away', fx: [], text: 'You saw nothing. He will wonder about that for the rest of his life.' },
    ], from: 'you-saw-it-done' },

  { id: 'the-long-night', group: 'unknown', name: 'The Long Night', fits: ['any'], depth: 'late', tier: 3, who: null, art: 'dread-sign',
    line: 'The sun does not come up. Old people say it has happened before.',
    hint: 'A night with no end in sight. Walk in it, wait in it, or hold a fire.',
    behind: 'Walk on: a fight now in the dark, blows 1 harder, for a rare card of three. Wait: greatest Body 3 less. Presence 3 keeps a fire for 10 coin: 2 Nerve, and two followers.',
    text: 'The sun does not come up. Old people say it has happened before. Cocks crow at nothing. Somebody is ringing a church bell and has been for hours.',
    options: [
      { label: 'Walk on in it', hint: 'A fight in the dark. Its blows deal 1 more', fx: [['fight', 'local', { lvl: 0, terms: { hidden: true, extraHit: 1 }, win: [['cards', { n: 3, tier: [2, 3] }]] }]], text: 'Something else is walking in it. You meet in the middle of the road.' },
      { label: 'Wait for morning', hint: 'Greatest Body 3 less', fx: [['max', -3]], text: 'It comes, after what the priests later agree was nine days.' },
      { label: 'Keep a fire, and let people come to it', hint: 'Presence 3. 10 coin', need: { attr: ['presence', 3], coin: 10 }, fx: [['coin', -10], ['nerve', 2], ['follower', 'pilgrim'], ['follower', 'hired-blade']], text: 'They come. When the sun rises, two of them do not go home.' },
    ], from: 'the-long-night' },

  { id: 'a-hand-in-your-purse', group: 'unknown', name: 'A Hand in Your Purse', fits: ['any'], depth: 'any', tier: 0, who: 'cutpurse', art: 'purse',
    line: 'Somebody light is walking very close behind you.',
    hint: 'A thief at work on you. Sharp wits or quick hands turn it round.',
    behind: 'Wits 2 catches the wrist: 8 coin to let go, or one trick card of three. Finesse 3 lifts the thief’s own purse: 11 coin, foul. Or grab for 4 Body: 6 coin.',
    text: 'Somebody light is walking very close behind you. A touch at your belt, no heavier than a moth.',
    options: [
      { label: 'Catch the wrist', hint: 'Wits 2', need: { attr: ['wits', 2] }, fx: [['pick', [
        { label: 'Take coin to let go', fx: [['coin', 8]], text: 'It is paid at once, from three different pockets.' },
        { label: 'Make the thief show you how', fx: [['cards', { n: 3, tier: [0, 2], type: 'trick', school: 'any' }]], text: 'A lesson given at arm’s length, by somebody who would rather be elsewhere.' }], { title: 'A wrist in your hand', text: 'Thin, and trying very hard to be somewhere else.' }]], text: 'You had felt it coming for twenty paces.' },
      { label: 'Lift the thief’s own purse', hint: 'Finesse 3. Foul', need: { attr: ['finesse', 3] }, foul: true, fx: [['coin', 11]], text: 'You part as strangers, each a little pleased. One of you is wrong.' },
      { label: 'Turn and grab', hint: '4 Body in the scuffle', fx: [['body', -4], ['coin', 6]], text: 'You come away with a cut hand and a purse that is not yours.' },
      { label: 'Shout thief', fx: [], text: 'The street looks at you, then at nobody. The weight at your belt is the same.' },
    ], from: null },
];

// =====================================================================================================================
// UNKNOWNS of the wild and of water
// =====================================================================================================================
const UNKNOWNS_WILD_WATER = [
  { id: 'something-follows-the-blood', group: 'unknown', name: 'Something Follows the Blood', fits: ['wild'], depth: 'any', tier: 1, who: null, art: null,
    line: 'Wolves, keeping to the trees. They are following the blood, not you.',
    hint: 'Blood draws company. Each way of losing it costs something else.',
    behind: 'Keep a fire for 1 Nerve, or throw them 4 coin of meat. A hound sees them off: 1 Nerve gained. A Wound can be burned clean for 5 Body. Walk on: a fight, blows 1 harder, for 6 coin.',
    text: 'Wolves, keeping to the trees. They are following the blood, not you. They have been behind you since noon, and they are in no hurry.',
    options: [
      { label: 'Cut the Wound clean and burn the rags', hint: 'A Wound. 5 Body', need: { burden: 'wound' }, fx: [['body', -5], ['mend', 'wound', 1]], text: 'They lose the scent. You lose the Wound, and a strip of yourself with it.' },
      { label: 'Set the hound on them', hint: 'A hound with you', need: { follower: 'hound' }, fx: [['nerve', 1]], text: 'A short discussion in the trees. He comes back pleased with himself.' },
      { label: 'Keep a fire all night, and your back to it', hint: '1 Nerve', need: { nerve: 1 }, fx: [['nerve', -1]], text: 'Eyes, at the edge of the light, until it is grey enough to see they have gone.' },
      { label: 'Throw them your meat', hint: '4 coin of provisions', need: { coin: 4 }, fx: [['coin', -4]], text: 'They take it and consider the matter settled.' },
      { label: 'Walk on', hint: 'A fight. Their blows deal 1 more', fx: [['fight', 'local', { lvl: 0, terms: { extraHit: 1 }, win: [['coin', 6]] }]], text: 'They come in behind whatever else is waiting.' },
    ], from: 'something-follows-the-blood' },

  { id: 'shelter-already-taken', group: 'unknown', name: 'Shelter Already Taken', fits: ['wild', 'ruin'], depth: 'any', tier: 0, who: null, art: null,
    line: 'The only dry place for a mile has a fire in it already.',
    hint: 'Rest, if the men at the fire agree, or are made to.',
    behind: 'Heal 6 for 4 coin. Might 3 or Presence 3 takes the place: heal 8. Sleep in the rain: 4 Body, and 1 Nerve.',
    text: 'The only dry place for a mile has a fire in it already. Three men round it. None of them gets up.',
    options: [
      { label: 'Buy a place', hint: '4 coin', need: { coin: 4 }, fx: [['coin', -4], ['heal', 6]], text: 'They shift along. One of them talks all night.' },
      { label: 'Take it', hint: 'Might 3', need: { attr: ['might', 3] }, fx: [['heal', 8]], text: 'They go. One looks back, to remember you.' },
      { label: 'Ask as if it were yours to ask', hint: 'Presence 3', need: { attr: ['presence', 3] }, fx: [['heal', 8]], text: 'They make room without quite knowing why.' },
      { label: 'Sleep in the rain', hint: '4 Body', fx: [['body', -4], ['nerve', 1]], text: 'Wet through by midnight, past caring by dawn.' },
      { label: 'Walk on through the night', fx: [], text: 'The fire is a long time going out of sight behind you.' },
    ], from: 'shelter-already-taken' },

  { id: 'stranger-at-your-fire', group: 'unknown', name: 'A Stranger at Your Fire', fits: ['wild', 'uncanny'], depth: 'any', tier: 0, who: 'lantern-ghost', art: null,
    line: 'He asks to share your fire. The fire throws no shadow off him.',
    hint: 'A guest who is not what he seems. He keeps the old rules about guests.',
    behind: 'Feed him for 3 coin: the next gate enemy does nothing in round 1. Will 3 asks his name: a Dread, every Wound mended, 1 Nerve. Refuse him: no healing until the next gate is passed.',
    text: 'He asks to share your fire. The fire throws no shadow off him. He is courteous. He stands just outside the light until he is asked.',
    options: [
      { label: 'Share food', hint: '3 coin of provisions', need: { coin: 3 }, fx: [['coin', -3], ['carry', 'gateIdle', true]], text: 'He is gone by morning. He has walked your road ahead of you and had a word with somebody.' },
      { label: 'Ask him his name', hint: 'Will 3. A Dread', need: { attr: ['will', 3] }, fx: [['burden', 'dread', 1], ['mend', 'wound', 'all'], ['nerve', 1]], text: 'He tells you, and you wish he had not. He pays for the asking.' },
      { label: 'Refuse him', hint: 'No healing until the next gate is passed', fx: [['carry', 'noHeal', true]], text: 'He stands at the edge of the light all night. You do not sleep.' },
    ], from: 'stranger-at-your-fire' },

  { id: 'man-holding-his-belly', group: 'unknown', name: 'A Man Holding His Belly In', fits: ['war', 'wild'], depth: 'any', tier: 0, who: 'deserter', art: null,
    line: 'Sitting against a milestone, holding himself together with both hands.',
    hint: 'A dying man. He has one thing left to give, and you choose which.',
    behind: '5 coin of salve: he upgrades a guard card of your choice. 1 Nerve to end it: 9 coin. Sit with him for 3 Body of a cold night: 14 coin.',
    text: 'Sitting against a milestone, holding himself together with both hands. He asks if you have anything. He means anything at all.',
    options: [
      { label: 'Use your salve on him', hint: '5 coin', need: { coin: 5 }, fx: [['coin', -5], ['upgrade', { n: 1, type: 'guard' }]], text: 'It will not save him, and he knows it. He shows you what he did wrong.' },
      { label: 'End it quickly', hint: '1 Nerve', need: { nerve: 1 }, fx: [['nerve', -1], ['coin', 9]], text: 'His purse is yours by his own word.' },
      { label: 'Sit with him', hint: '3 Body of a cold night', fx: [['body', -3], ['coin', 14]], text: 'He tells you where he hid it before they caught him. He is gone by first light.' },
      { label: 'Walk on', fx: [], text: 'He does not call after you.' },
    ], from: 'man-holding-his-belly' },

  { id: 'chained-chest', group: 'unknown', name: 'A Chained Chest in the Ford', fits: ['water'], depth: 'any', tier: 0, who: null, art: 'lockpicks',
    line: 'Chained shut, and too heavy to have floated there.',
    hint: 'A chest. What you are decides how much of it you get.',
    behind: 'Finesse 3 picks it: 14 coin. Might 3 breaks it: 9 coin. Otherwise 4 Body to drag it out: 10 coin two times in three.',
    text: 'Chained shut, and too heavy to have floated there. Somebody meant to come back for it. The river has other plans by spring.',
    options: [
      { label: 'Pick the lock', hint: 'Finesse 3', need: { attr: ['finesse', 3] }, fx: [['coin', 14]], text: 'Rust, patience, a click. Everything inside is dry.' },
      { label: 'Break it open', hint: 'Might 3', need: { attr: ['might', 3] }, fx: [['coin', 9]], text: 'The coin survives. The rest is glass now.' },
      { label: 'Drag it to the bank and stamp on the hasp', hint: '4 Body', fx: [['body', -4], ['chance', 0.66, [['coin', 10]], [['say', 'Mud, and a drowned ledger.']]]], text: 'It comes out of the river an inch at a time.' },
      { label: 'Leave it for the river', fx: [], text: 'By spring it will be somebody else’s puzzle.' },
    ], from: 'chained-chest' },

  { id: 'body-in-the-weir', group: 'unknown', name: 'A Body in the Weir', fits: ['water'], depth: 'any', tier: 0, who: 'drowned-man', art: null,
    line: 'Caught on the miller’s sluice. The miller would like it not to be.',
    hint: 'A dead man on somebody’s land. Whoever finds him pays the fine.',
    behind: 'Pole it over for the miller: 8 coin, and a Dread unless your Will is 3. Rob it first: 9 coin and a Guilt, foul. Bury him for 3 Body: 1 Nerve, a Guilt lifted.',
    text: 'Caught on the miller’s sluice. The miller would like it not to be. By law the parish that finds a corpse answers for it. The miller explains this with his purse already out.',
    options: [
      { label: 'Pole it over the weir for him', hint: 'Tests Will 3', fx: [['coin', 8], ['test', 'will', 3, [['say', 'It is the next parish’s now.']], [['burden', 'dread', 1], ['say', 'It rolls as it goes, and looks at you.']]]], text: 'A long pole, a shove, the sound of the race.' },
      { label: 'Go through its coat first', hint: 'Foul', foul: true, fx: [['coin', 9], ['burden', 'guilt', 1]], text: 'A purse, and a letter the water has not quite finished with.' },
      { label: 'Bury him above the flood line', hint: '3 Body', fx: [['body', -3], ['nerve', 1], ['mend', 'guilt', 1]], text: 'The miller watches you dig and offers nothing. It is done by dusk.' },
      { label: 'Fetch the reeve', fx: [['coin', 3]], text: 'The reeve pays the finder’s penny. The miller will remember you.' },
    ], from: 'body-in-the-weir' },

  { id: 'something-heavy-in-the-net', group: 'unknown', name: 'Something Heavy in the Net', fits: ['water'], depth: 'any', tier: 0, who: 'ferryman', art: null,
    line: 'Six men on a rope, and whatever it is does not want to come.',
    hint: 'A catch nobody has seen yet. A hand on the rope, or a price paid blind.',
    behind: 'A share is 16 coin two times in three; otherwise it is one of the drowned, and a fight. Might 3 hauls for a share. 6 coin buys one unseen. Wits 2 reads the rope: 8 coin, certain.',
    text: 'Six men on a rope, and whatever it is does not want to come. They offer a share to anyone who will haul. One of them offers to sell his now, unseen, and laughs.',
    options: [
      { label: 'Haul', hint: 'Might 3', need: { attr: ['might', 3] }, fx: [['chance', 0.66, [['coin', 16], ['say', 'A chest off a wreck, green with weed.']], [['say', 'It has hands. It uses them on the net.'], ['fight', 'local', { lvl: 0, win: [['coin', 8]] }]]]], text: 'It comes up, a foot at a time.' },
      { label: 'Buy a share unseen', hint: '6 coin', need: { coin: 6 }, fx: [['coin', -6], ['chance', 0.66, [['coin', 16], ['say', 'A chest off a wreck, green with weed.']], [['say', 'It has hands. It uses them on the net.'], ['fight', 'local', { lvl: 0, win: [['coin', 8]] }]]]], text: 'A share is yours, whatever it is a share of.' },
      { label: 'Watch how the rope hangs, then buy', hint: 'Wits 2', need: { attr: ['wits', 2] }, fx: [['coin', 8]], text: 'It hangs like a chest and not like a body. You buy two shares cheap from men who cannot tell.' },
      { label: 'Walk on', fx: [], text: 'They get it up by evening. You hear about it, at length, at the next inn.' },
    ], from: 'something-heavy-in-the-net' },

  { id: 'ice-on-the-mere', group: 'unknown', name: 'Ice on the Mere', fits: ['water', 'wild'], depth: 'late', tier: 0, who: null, art: null,
    line: 'Grey ice, and a line of holes where the last man’s luck ran out.',
    hint: 'A frozen crossing. Weight is the danger. The shore is the long way.',
    behind: 'Cross: Finesse 3 finds 8 coin on a frozen pack; less goes through for 6 Body. 3 coin buys a guide. The shore costs 1 Nerve. Waiting: no healing until the next gate is passed.',
    text: 'Grey ice, and a line of holes where the last man’s luck ran out. It creaks when you put a foot on it, and goes on creaking after you take the foot off.',
    options: [
      { label: 'Cross', hint: 'Tests Finesse 3', fx: [['test', 'finesse', 3, [['coin', 8], ['say', 'Light feet. You pass a pack frozen to the ice, and its owner under it.']], [['body', -6], ['say', 'You go through to the waist and come out grey.']]]], text: 'You go out on it flat-footed, not breathing much.' },
      { label: 'Follow the eel-fisher', hint: '3 coin', need: { coin: 3 }, fx: [['coin', -3]], text: 'He knows where it is thick, and walks in front.' },
      { label: 'Go round by the shore', hint: '1 Nerve', need: { nerve: 1 }, fx: [['nerve', -1]], text: 'Reeds, and more reeds, and the dark coming on.' },
      { label: 'Wait for a harder frost', hint: 'No healing until the next gate is passed', fx: [['carry', 'noHeal', true]], text: 'Two nights on the bank with no fire that will stay lit.' },
    ], from: 'ice-on-the-mere' },

  { id: 'washed-out-ford', group: 'unknown', name: 'The Ford Is Out', fits: ['water', 'wild'], depth: 'early', tier: 0, who: null, art: 'bad-water',
    line: 'Brown water where the ford was, with a fence post going by in it.',
    hint: 'A river in spate. Strength, coin, or patience gets you over.',
    behind: 'Wade it: 5 Body, or 2 with Might 3. Might 3 can carry goods over as well: 2 Body, 6 coin. The ferry is 4 coin. Waiting: no healing until the next gate is passed.',
    text: 'Brown water where the ford was, with a fence post going by in it. A carter on the far bank shouts something. The river takes it.',
    options: [
      { label: 'Wade it', hint: 'Tests Might 3', fx: [['test', 'might', 3, [['body', -2]], [['body', -5]]]], text: 'You are across, and wet to the neck.' },
      { label: 'Carry a merchant’s bales over on your back', hint: 'Might 3. 2 Body', need: { attr: ['might', 3] }, fx: [['body', -2], ['coin', 6]], text: 'Three trips. He pays by the bale and watches every one.' },
      { label: 'Walk up to the ferry', hint: '4 coin', need: { coin: 4 }, fx: [['coin', -4]], text: 'Across dry.' },
      { label: 'Wait for it to drop', hint: 'No healing until the next gate is passed', fx: [['carry', 'noHeal', true]], text: 'It drops by morning. You spend the night watching it.' },
    ], from: 'washed-out-ford' },
];

// =====================================================================================================================
// UNKNOWNS of towns, holds, war, and holy ground
// =====================================================================================================================
const UNKNOWNS_TOWN_HOLD_WAR_HOLY = [
  { id: 'brothers-sword', group: 'unknown', name: 'That Is My Brother’s Sword', fits: ['hold', 'town', 'war'], depth: 'any', tier: 1, who: 'man-at-arms', art: 'arming-sword',
    line: 'A man-at-arms looks at your weapon the way a man looks at a face.',
    hint: 'Your weapon had another owner. His kin are here.',
    behind: 'Pay 10 coin of blood-price. Or settle it in a fight now, for 16 coin. Wits 2 lies well enough. Oathbound are believed: 1 Nerve. Deny it and walk: a fight one level up.',
    text: 'A man-at-arms looks at your weapon the way a man looks at a face. He asks where you got it. He already knows where his brother went.',
    options: [
      { label: 'Pay the blood-price', hint: '10 coin', need: { coin: 10 }, fx: [['coin', -10]], text: 'It is yours in law now, here and anywhere.' },
      { label: 'Offer to settle it', hint: 'A fight', fx: [['fight', 'local', { lvl: 0, win: [['coin', 16]] }]], text: 'A ring is cleared. He lays 16 coin on the ground against the blade.' },
      { label: 'Say you bought it fairly', hint: 'Wits 2', need: { attr: ['wits', 2] }, fx: [], text: 'He half believes it. Half is enough to get you to the door.' },
      { label: 'Swear that you came by it clean', hint: 'Oathbound', need: { trait: 'oathbound' }, fx: [['nerve', 1]], text: 'He takes an oath for what an oath is worth. From you, that is everything.' },
      { label: 'Deny it and walk on', hint: 'A fight, one level up', fx: [['fight', 'local', { lvl: 1 }]], text: 'He and two friends are waiting where the lane narrows.' },
    ], from: 'brothers-sword' },

  { id: 'nobody-in-particular', group: 'unknown', name: 'Nobody in Particular', fits: ['town', 'hold'], depth: 'early', tier: 1, who: null, art: null,
    line: 'The porter waves you in with the day-labourers. Nobody looks at your face.',
    hint: 'Being nobody opens the back of the house.',
    behind: 'The kitchens: heal 8, three times in four. Finesse 3 reaches the counting room: 12 coin, foul. Might 3 carries a chest upstairs for a pass: the next gate enemy does nothing in round 1.',
    text: 'The porter waves you in with the day-labourers. Nobody looks at your face. Somebody hands you a basket. Nobody asks whose man you are.',
    options: [
      { label: 'Go where the labourers go', hint: 'The cook may know every face', fx: [['chance', 0.75, [['heal', 8], ['say', 'The kitchens. Bread, dripping, and a bench by the fire.']], [['body', -3], ['say', 'The cook knows every labourer by name. You are shown the yard, hard.']]]], text: 'Down the back stair, with the basket.' },
      { label: 'Go where the labourers may not', hint: 'Finesse 3. Foul', need: { attr: ['finesse', 3] }, foul: true, fx: [['coin', 12]], text: 'The counting room, briefly.' },
      { label: 'Carry something heavy somewhere important', hint: 'Might 3', need: { attr: ['might', 3] }, fx: [['carry', 'gateIdle', true]], text: 'A steward who thinks he hired you writes you a pass.' },
      { label: 'Put the basket down and leave', fx: [], text: 'Nobody notices that either.' },
    ], from: 'nobody-in-particular' },

  { id: 'spilled-wine', group: 'unknown', name: 'Spilled Wine', fits: ['town', 'hold'], depth: 'any', tier: 0, who: 'duelist', art: null,
    line: 'Your elbow, his wine, his sleeve. He is already taking off a glove.',
    hint: 'An insult. It can be fought, paid, swallowed, or handed to somebody else.',
    behind: 'Meet him: a fight now, for 15 coin. Pay 6 coin for the sleeve. A follower can stand for you: 10 coin, three times in four. Or apologise.',
    text: 'Your elbow, his wine, his sleeve. He is already taking off a glove. The room has gone quiet in the way rooms do.',
    options: [
      { label: 'Meet him', hint: 'A fight', fx: [['fight', 'local', { lvl: 0, win: [['coin', 15]] }]], text: 'Outside, in the yard, with the whole room at the windows.' },
      { label: 'Pay for the wine and the sleeve', hint: '6 coin', need: { coin: 6 }, fx: [['coin', -6]], text: 'He is content. It was not his best sleeve.' },
      { label: 'Send your second', hint: 'A follower with you', need: { follower: true }, fx: [['chance', 0.75, [['coin', 10], ['say', 'Your second wins, and hands you the stake.']], [['say', 'Your second loses, politely, and limps for a week.']]]], text: 'They meet him for you.' },
      { label: 'Apologise', fx: [], text: 'The room breathes out. He lets you hear what he thinks of you, at length.' },
    ], from: 'spilled-wine' },

  { id: 'magistrate-needs-a-witness', group: 'unknown', name: 'The Magistrate Needs a Witness', fits: ['town', 'hold'], depth: 'any', tier: 0, who: 'magistrate', art: 'deed',
    line: 'He needs one more witness to something you did not see.',
    hint: 'A false oath pays. A true one has a different price.',
    behind: 'Swear to it: 14 coin and a Guilt, foul. Wits 2 reads the forged deposition: 10 coin to hand it back. Oathbound swear to what they saw, which was nothing: 6 coin and 1 Nerve.',
    text: 'He needs one more witness to something you did not see. The accused is in the dock already, and has the look of a man who knows the count.',
    options: [
      { label: 'Swear to it', hint: 'Foul', foul: true, fx: [['coin', 14], ['burden', 'guilt', 1]], text: 'You say the words. The accused does not look at you. That is worse.' },
      { label: 'Ask to read the deposition', hint: 'Wits 2', need: { attr: ['wits', 2] }, fx: [['coin', 10]], text: 'It is forged, and badly. He pays to have it back.' },
      { label: 'Swear to what you saw, which was nothing', hint: 'Oathbound', need: { trait: 'oathbound' }, fx: [['coin', 6], ['nerve', 1]], text: 'The court believes one of your kind. The man’s kin find you afterwards, with what they have.' },
      { label: 'Refuse, aloud', fx: [], text: 'The accused looks at you as a drowning man looks at a bridge.' },
    ], from: 'magistrate-needs-a-witness' },

  { id: 'press-gang', group: 'unknown', name: 'The Press', fits: ['war', 'hold', 'town'], depth: 'any', tier: 0, who: 'sergeant', art: null,
    line: 'A sergeant with a list, and a quota he has not met.',
    hint: 'They need bodies. A purse, a wound, a name, or somebody else gets you off the list.',
    behind: 'A Wound shown gets you waved on. 7 coin buys you off. Presence 2 names itself. A follower can go in your place: foul, 4 coin. Serve the day: 4 Body, 4 coin. Refuse: a fight, 8 more Body.',
    text: 'A sergeant with a list, and a quota he has not met. He looks at your shoulders, then at his list, and licks his pencil.',
    options: [
      { label: 'Show them the Wound', hint: 'A Wound', need: { burden: 'wound' }, fx: [], text: 'Unfit. He spits and waves you on.' },
      { label: 'Buy yourself off the list', hint: '7 coin', need: { coin: 7 }, fx: [['coin', -7]], text: 'Your name was never on it.' },
      { label: 'Tell him who you are', hint: 'Presence 2', need: { attr: ['presence', 2] }, fx: [], text: 'He salutes, and asks you to say nothing of it. You say nothing.' },
      { label: 'Give them one of yours', hint: 'A follower, for good. Foul', need: { follower: true }, foul: true, fx: [['dismiss'], ['coin', 4]], text: 'The quota is met. You are paid the bounty for a recruit.' },
      { label: 'Serve the day', hint: '4 Body', fx: [['body', -4], ['coin', 4]], text: 'A day’s digging and a day’s pay.' },
      { label: 'Refuse', hint: 'A fight. 8 more Body', fx: [['fight', 'local', { lvl: 0, terms: { extraBody: 8 } }]], text: 'He sighs, and whistles up the rest of the file.' },
    ], from: 'press-gang' },

  { id: 'an-army-passes', group: 'unknown', name: 'An Army Passes', fits: ['war', 'town'], depth: 'any', tier: 0, who: 'levy-spearman', art: null,
    line: 'A column four hours long. You stand in the ditch and watch it.',
    hint: 'An army on your road. It can be followed, counted, or gleaned.',
    behind: 'Fall in behind: the next gate enemy does nothing in round 1, and there is no healing until that gate is passed. Wits 2 counts it: 9 coin. Glean: plain gear, and one time in three a fight.',
    text: 'A column four hours long. You stand in the ditch and watch it. Foot, then wagons, then the engines in pieces, then the people who follow armies.',
    options: [
      { label: 'Fall in at the rear', hint: 'No healing until the next gate is passed', fx: [['carry', 'gateIdle', true], ['carry', 'noHeal', true]], text: 'They went through first. They took everything first, too.' },
      { label: 'Count it', hint: 'Wits 2', need: { attr: ['wits', 2] }, fx: [['coin', 9]], text: 'Somebody always pays to know.' },
      { label: 'Pick up what it drops', hint: 'A straggler may notice', fx: [['gears', { n: 2, tier: [0, 0] }], ['chance', 0.66, [['say', 'Nobody looks back.']], [['say', 'A straggler does look back.'], ['fight', 'local', { lvl: 0 }]]]], text: 'A strap, a helm with a dent, a boot with no fellow.' },
      { label: 'Stay in the ditch', fx: [], text: 'The dust takes an hour to settle.' },
    ], from: 'an-army-passes' },

  { id: 'deserters-court', group: 'unknown', name: 'The Deserters’ Court', fits: ['war', 'outcast'], depth: 'any', tier: 0, who: 'deserter', art: null,
    line: 'They are trying one of their own, and want a stranger to judge.',
    hint: 'A judgement to give among desperate men. All of them are armed.',
    behind: 'Guilty: 9 coin and a Dread. Presence 2 fines him: 6 coin and 1 Nerve. Wits 2 looks in the pot: 8 coin from a new captain. Not proven: nothing.',
    text: 'They are trying one of their own, and want a stranger to judge. He is charged with stealing from the common pot. He says the pot was light before he touched it.',
    options: [
      { label: 'Guilty', hint: 'They will hang him', fx: [['coin', 9], ['burden', 'dread', 1]], text: 'They hang him and split his share with you.' },
      { label: 'Fine him, and keep the fine as the court’s fee', hint: 'Presence 2', need: { attr: ['presence', 2] }, fx: [['coin', 6], ['nerve', 1]], text: 'Both sides call it fair, which is rarer than justice.' },
      { label: 'Look in the pot', hint: 'Wits 2', need: { attr: ['wits', 2] }, fx: [['coin', 8]], text: 'It was the captain. They have a new captain by morning, who pays his debts.' },
      { label: 'Not proven', fx: [], text: 'He lives. The others think you soft, and say so.' },
    ], from: 'deserters-court' },

  { id: 'dog-that-growls', group: 'unknown', name: 'The Dog That Growls', fits: ['holy', 'town'], depth: 'any', tier: 1, who: 'witchfinder', art: null,
    line: 'A witchfinder’s dog has stopped in the road and will not look away.',
    hint: 'What is in your deck can be smelled. The man on the leash is paid by the head.',
    behind: 'Bribe him for 12 coin. Presence 3 stares him down: 1 Nerve. The needle: 5 Body, and 10 coin for his error. A curse card can speak to the dog: 1 Nerve. Run: a fight one level up, for 10 coin.',
    text: 'A witchfinder’s dog has stopped in the road and will not look away. The witchfinder follows the dog’s eyes to you, and opens his book.',
    options: [
      { label: 'Bribe the man, not the dog', hint: '12 coin', need: { coin: 12 }, fx: [['coin', -12]], text: 'He was never here.' },
      { label: 'Stare him down', hint: 'Presence 3', need: { attr: ['presence', 3] }, fx: [['nerve', 1]], text: 'He calls the dog off, and remembers you.' },
      { label: 'Say a word to the dog', hint: 'A curse card in your deck', need: { card: { type: 'curse' } }, fx: [['nerve', 1]], text: 'The dog lies down. The man looks at the dog, then at you, and recalls an errand.' },
      { label: 'Submit to the needle', hint: '5 Body', fx: [['body', -5], ['coin', 10]], text: 'He finds nothing he can use, and pays for his error.' },
      { label: 'Run', hint: 'A fight, one level up', fx: [['fight', 'local', { lvl: 1, win: [['coin', 10]] }]], text: 'He is paid by the head. He comes after yours.' },
    ], from: 'dog-that-growls' },

  { id: 'weeping-statue', group: 'unknown', name: 'The Weeping Saint in the Niche', fits: ['holy', 'town'], depth: 'any', tier: 0, who: null, art: null,
    line: 'A saint in a niche, weeping. A queue. A friar with a bowl.',
    hint: 'A miracle, with a queue. Faith, a sharp eye, or the bowl.',
    behind: 'Queue and pay 3 coin: 1 Nerve, and a Dread lifted. Wits 2 finds the pipe: 1 Nerve for saying so, or 10 coin for silence, foul. Take the bowl: 13 coin and a Guilt, foul.',
    text: 'A saint in a niche, weeping. A queue. A friar with a bowl. The tears are real water. Where it comes from is the question nobody is asking.',
    options: [
      { label: 'Queue, and pay', hint: '3 coin', need: { coin: 3 }, fx: [['coin', -3], ['nerve', 1], ['mend', 'dread', 1]], text: 'You touch the wet stone. It helps. You decide not to wonder why.' },
      { label: 'Look behind the niche', hint: 'Wits 2', need: { attr: ['wits', 2] }, fx: [['pick', [
        { label: 'Say so', fx: [['nerve', 1]], text: 'The crowd is not grateful. The friar is ruined. You feel better than either.' },
        { label: 'Let him buy your silence', hint: 'Foul', foul: true, fx: [['coin', 10]], text: 'He pays from the bowl. The saint goes on weeping.' }], { title: 'Behind the niche', text: 'A pipe, a sponge, and a friar who has seen you see them.' }]], text: 'A pipe and a sponge.' },
      { label: 'Take the bowl', hint: 'Foul', foul: true, fx: [['coin', 13], ['burden', 'guilt', 1]], text: 'The queue watches you do it. Nobody moves. That stays with you.' },
      { label: 'Walk on', fx: [], text: 'The queue closes over the gap you left.' },
    ], from: 'weeping-statue' },

  { id: 'the-dead-road', group: 'unknown', name: 'The Corpse Road', fits: ['uncanny', 'ruin', 'holy'], depth: 'any', tier: 0, who: null, art: 'dread-sign',
    line: 'The straight way is the one the coffins take. Nobody walks it at night.',
    hint: 'A road the dead use. Those who already carry Dread are not noticed.',
    behind: 'Carrying a Dread: walk it free, and find 8 coin. Eyes down: 1 Nerve. Eyes up: a Dread, and one card of three, uncommon or rare. The lanes: 3 Body.',
    text: 'The straight way is the one the coffins take. Nobody walks it at night. It runs dead straight between the hedges, and the hedges lean away from it.',
    options: [
      { label: 'Walk it as one of their own', hint: 'A Dread', need: { burden: 'dread' }, fx: [['coin', 8]], text: 'They know their own. Nothing looks up. Somebody left silver on a stile for the bearers.' },
      { label: 'Walk it with your eyes down', hint: '1 Nerve', need: { nerve: 1 }, fx: [['nerve', -1]], text: 'Feet pass you, going the other way. You count them and do not look.' },
      { label: 'Walk it with your eyes up', hint: 'A Dread', fx: [['burden', 'dread', 1], ['cards', { n: 3, tier: [1, 2] }]], text: 'You see who is to be buried next, and how. It is worth knowing.' },
      { label: 'Go round by the lanes', hint: '3 Body', fx: [['body', -3]], text: 'Mud, brambles, and the long way, like everybody else.' },
    ], from: 'the-dead-road' },

  { id: 'grave-with-your-name', group: 'unknown', name: 'A Grave With Your Name on It', fits: ['ruin', 'holy', 'war'], depth: 'any', tier: 3, who: null, art: 'shovel',
    line: 'The stone is not old. The name on it is yours.',
    hint: 'A grave cut ahead of time. What lies in it, and what is waiting to fill it.',
    behind: 'Dig for 5 Body: one of two pieces of gear, uncommon or rare. Leave a card on it, burden or not: it is gone, and your greatest Body is 2 less. Wits 2 reads on: a fight one level up, for 20 coin and a card.',
    text: 'The stone is not old. The name on it is yours. Somebody cut it decently, and left the date blank.',
    options: [
      { label: 'Dig', hint: '5 Body', fx: [['body', -5], ['gears', { n: 2, tier: [1, 2] }]], text: 'Empty of you. Not empty.' },
      { label: 'Leave something on it', hint: 'A card, for good. Greatest Body 2 less', fx: [['remove', { n: 1, burden: true }], ['max', -2]], text: 'You set it on the stone. A little of you stays to keep it company.' },
      { label: 'Read the rest of the stone', hint: 'Wits 2. A fight, one level up', need: { attr: ['wits', 2] }, fx: [['fight', 'local', { lvl: 1, win: [['coin', 20], ['cards', { n: 3, tier: [1, 2] }]] }]], text: 'It says what kills you. It is standing behind the stone.' },
      { label: 'Walk on', fx: [], text: 'You do not look at the date. It is still blank when you do not look.' },
    ], from: 'grave-with-your-name' },
];

// =====================================================================================================================
// UNKNOWNS of ruins, of places under the ground, and of uncanny places
// =====================================================================================================================
const UNKNOWNS_RUIN_UNDER_UNCANNY = [
  { id: 'hollow-wall', group: 'unknown', name: 'The Hollow Wall', fits: ['ruin', 'under', 'hold'], depth: 'any', tier: 0, who: null, art: 'crowbar',
    line: 'A stretch of wall that rings hollow when your scabbard knocks it.',
    hint: 'Something walled up. It may not all be treasure.',
    behind: 'Might 3 breaks it: 12 coin, one of two uncommon pieces of gear, and a Dread. Wits 2 sees which side the body is on: 8 coin, no Dread. A torchbearer does the same, and finds plain gear.',
    text: 'A stretch of wall that rings hollow when your scabbard knocks it. New mortar over old stone, and the old stone is scratched from the inside.',
    options: [
      { label: 'Break it open', hint: 'Might 3. A Dread', need: { attr: ['might', 3] }, fx: [['coin', 12], ['gears', { n: 2, tier: [1, 1] }], ['burden', 'dread', 1]], text: 'A cache, and what was walled up with it. It had been trying to get out.' },
      { label: 'Look before you break', hint: 'Wits 2', need: { attr: ['wits', 2] }, fx: [['coin', 8]], text: 'You see which side the body is on, and take two stones out of the other.' },
      { label: 'Have a light held to the crack', hint: 'A torchbearer with you', need: { follower: 'torchbearer' }, fx: [['coin', 10], ['gears', { n: 2, tier: [0, 0] }]], text: 'The light shows a hand, and beside the hand a bag. You reach for the bag.' },
      { label: 'Leave it walled', fx: [], text: 'Whoever built that wall had a reason, and good mortar.' },
    ], from: 'hollow-wall' },

  { id: 'corner-of-your-eye', group: 'unknown', name: 'The Corner of Your Eye', fits: ['uncanny', 'ruin', 'under'], depth: 'any', tier: 1, who: 'lantern-ghost', art: null,
    line: 'Not there when you turn. Only you can see it.',
    hint: 'Dread takes a shape. It can be faced, followed, or prayed off.',
    behind: 'Carrying a Dread, turn and look: Will 3 and every Dread leaves, with 1 Nerve; less, and another joins it. Follow it: 15 coin in grave silver, and a Dread. A pilgrim prays one Dread off.',
    text: 'Not there when you turn. Only you can see it. It has been at the edge of sight since the gate, and it is nearer now.',
    options: [
      { label: 'Turn and look at it', hint: 'A Dread. Tests Will 3', need: { burden: 'dread' }, fx: [['test', 'will', 3, [['mend', 'dread', 'all'], ['nerve', 1], ['say', 'It is smaller than you thought, and it cannot bear to be looked at.']], [['burden', 'dread', 1], ['say', 'It looks back.']]]], text: 'You turn all the way round, slowly.' },
      { label: 'Follow where it goes', hint: 'A Dread', fx: [['coin', 15], ['burden', 'dread', 1]], text: 'It leads you to what it was guarding. Grave silver. It comes away with you.' },
      { label: 'Have the pilgrim pray it off', hint: 'A Dread. A pilgrim with you', need: { burden: 'dread', follower: 'pilgrim' }, fx: [['mend', 'dread', 1]], text: 'One Dread leaves. He is pale afterwards. He saw it too.' },
      { label: 'Do not turn', fx: [], text: 'It keeps your pace. It is in no hurry either.' },
    ], from: 'corner-of-your-eye' },

  { id: 'voice-from-the-shaft', group: 'unknown', name: 'A Voice From the Shaft', fits: ['under', 'wild', 'ruin'], depth: 'any', tier: 0, who: 'relic-thief', art: 'rope-and-irons',
    line: 'Somebody is calling from the bottom. He has been calling a while.',
    hint: 'A man in a hole, and his sack. Mercy and theft are both on offer.',
    behind: 'Haul him up: 5 Body, or 2 with Might 3, for 10 coin or one trick card of three. Haul the sack first: 20 coin and a Dread, foul. Lower 4 coin of salve: 1 Nerve.',
    text: 'Somebody is calling from the bottom. He has been calling a while. He says he has a sack down there, and then plainly wishes he had not said it.',
    options: [
      { label: 'Haul him up', hint: 'Tests Might 3', fx: [['test', 'might', 3, [['body', -2]], [['body', -5]]], ['pick', [
        { label: 'Take half the sack', fx: [['coin', 10]], text: 'He counts it out twice, to be sure it is half.' },
        { label: 'Have him show you how he got in', fx: [['cards', { n: 3, tier: [0, 2], type: 'trick', school: 'any' }]], text: 'He shows you. He leaves out the part about the shaft.' }], { title: 'What he owes you', text: 'He stands at the lip of the shaft with the sack between his feet.' }]], text: 'A relic-thief, grey with dust, and very glad of you.' },
      { label: 'Haul up the sack first', hint: 'Foul. A Dread', foul: true, fx: [['coin', 20], ['burden', 'dread', 1]], text: 'The sack comes up. After that there is nobody calling.' },
      { label: 'Lower him your salve and tell the next village', hint: '4 coin of salve', need: { coin: 4 }, fx: [['coin', -4], ['nerve', 1]], text: 'They come for him with a windlass. Somebody stands you a drink for it.' },
      { label: 'Walk on', fx: [], text: 'He goes on calling. It carries a long way.' },
    ], from: 'voice-from-the-shaft' },

  { id: 'tapping-from-the-other-side', group: 'unknown', name: 'Tapping From the Other Side', fits: ['under'], depth: 'any', tier: 0, who: null, art: 'rockfall',
    line: 'A fall of rock, and tapping from behind it. Three taps, then three.',
    hint: 'Men behind a rockfall. Digging costs. So does listening.',
    behind: 'Dig for 5 Body, or 2 with Wits 2: 9 coin and a piece for the pack. Listen to it stop: a Dread, and their tools for the pack.',
    text: 'A fall of rock, and tapping from behind it. Three taps, then three. It is slower than it was when you first heard it.',
    options: [
      { label: 'Dig', hint: '5 Body', fx: [['body', -5], ['coin', 9], ['gears', { n: 2, tier: [0, 1], slot: 'pack' }]], text: 'Three miners, alive. They share what they have, which is not much, gladly.' },
      { label: 'Shore it first, then dig', hint: 'Wits 2. 2 Body', need: { attr: ['wits', 2] }, fx: [['body', -2], ['coin', 9], ['gears', { n: 2, tier: [0, 1], slot: 'pack' }]], text: 'Two props and a wedge. The roof stays where it is while you work.' },
      { label: 'Listen to it stop', hint: 'A Dread', fx: [['burden', 'dread', 1], ['gears', { n: 2, tier: [0, 1], slot: 'pack' }]], text: 'It stops. Their tools are by the fall, where they dropped them to run.' },
      { label: 'Go back the way you came', fx: [], text: 'You do not hear it stop. You tell yourself that counts for something.' },
    ], from: 'tapping-from-the-other-side' },

  { id: 'the-lamp-goes-out', group: 'unknown', name: 'The Lamp Goes Out', fits: ['under'], depth: 'any', tier: 0, who: null, art: 'lantern',
    line: 'Not a draught. Something pinched the wick.',
    hint: 'Dark, and company in it. Light, nerve, or a careful foot.',
    behind: 'A torchbearer strikes a light: the next gate enemy does nothing in round 1. Stand still for 1 Nerve: 12 coin of ore. Go on by the wall: 3 Body unless your Finesse is 3. Waiting: no healing until the next gate.',
    text: 'Not a draught. Something pinched the wick. You can hear it breathing, or the mine breathing, which down here may be the same.',
    options: [
      { label: 'Have a light struck', hint: 'A torchbearer with you', need: { follower: 'torchbearer' }, fx: [['carry', 'gateIdle', true]], text: 'It is gone before the flame is steady. You saw enough to know where it stands.' },
      { label: 'Stand still until it has finished looking', hint: '1 Nerve', need: { nerve: 1 }, fx: [['nerve', -1], ['coin', 12]], text: 'It moves off, knocking as it goes. It is showing you where the seam runs.' },
      { label: 'Go on by the wall', hint: 'Tests Finesse 3', fx: [['test', 'finesse', 3, [['say', 'One hand on the rock, and every step tried before it is trusted.']], [['body', -3], ['say', 'You find the winze by stepping into it.']]]], text: 'Forward, in the black.' },
      { label: 'Sit down and wait to be let go', hint: 'No healing until the next gate is passed', fx: [['carry', 'noHeal', true]], text: 'In time the wick takes a spark again. You could not say how much time.' },
    ], from: 'the-lamp-goes-out' },

  { id: 'your-reflection-is-late', group: 'unknown', name: 'Your Reflection Is Late', fits: ['uncanny', 'water'], depth: 'late', tier: 3, who: null, art: null,
    line: 'In the pool, your reflection moves a moment after you do.',
    hint: 'Something that looks like you wants a trade. Or wants out.',
    behind: 'Reach in: give it 1 of an attribute, or 5 of your greatest Body, and take 1 of another attribute. Will 3 lets it out: a fight one level up, for two cards upgraded.',
    text: 'In the pool, your reflection moves a moment after you do. It puts its hand to the surface from underneath, and waits for yours.',
    options: [
      { label: 'Reach in', hint: 'It takes one thing and gives another', fx: [['pick', [
        { label: 'Give it your strength', hint: '1 Might', need: { attr: ['might', 1] }, fx: [['attr', 'might', -1]], text: 'Its grip is firmer than yours now.' },
        { label: 'Give it your quickness', hint: '1 Finesse', need: { attr: ['finesse', 1] }, fx: [['attr', 'finesse', -1]], text: 'It moves a moment sooner than it did.' },
        { label: 'Give it your cunning', hint: '1 Wits', need: { attr: ['wits', 1] }, fx: [['attr', 'wits', -1]], text: 'It smiles at something you no longer follow.' },
        { label: 'Give it your stubbornness', hint: '1 Will', need: { attr: ['will', 1] }, fx: [['attr', 'will', -1]], text: 'It holds your eye longer than you hold its.' },
        { label: 'Give it your bearing', hint: '1 Presence', need: { attr: ['presence', 1] }, fx: [['attr', 'presence', -1]], text: 'It stands straighter. You do not.' },
        { label: 'Give it some of your years', hint: 'Greatest Body 5 less', fx: [['max', -5]], text: 'It looks younger. Your knees say where that came from.' }], { title: 'What it takes', text: 'It will not let go until something has passed down your arm.' }],
        ['pick', [
          { label: 'Take its strength', fx: [['attr', 'might', 1]], text: 'Cold in the arm to the shoulder, then strength.' },
          { label: 'Take its quickness', fx: [['attr', 'finesse', 1]], text: 'Your hand is out of the water before you decided to move it.' },
          { label: 'Take its cunning', fx: [['attr', 'wits', 1]], text: 'You see how the trade was made. Too late to change it.' },
          { label: 'Take its stubbornness', fx: [['attr', 'will', 1]], text: 'Something in you sets, like a bone.' },
          { label: 'Take its bearing', fx: [['attr', 'presence', 1]], text: 'You rise from the pool the way it would have.' }], { title: 'What it gives', text: 'Something comes back up your arm in exchange.' }]], text: 'Its hand closes on yours. It is exactly as cold as the water.' },
      { label: 'Ask what it wants', hint: 'Will 3. A fight, one level up', need: { attr: ['will', 3] }, fx: [['fight', 'local', { lvl: 1, win: [['upgrade', { n: 2 }]] }]], text: 'Out. It comes up through the surface wearing your face, and something else comes with it.' },
      { label: 'Step back from the water', fx: [], text: 'It steps back a moment later. It looks disappointed.' },
    ], from: 'your-reflection-is-late' },

  { id: 'the-thirteenth-stone', group: 'unknown', name: 'The Thirteenth Stone', fits: ['uncanny'], depth: 'any', tier: 1, who: null, art: null,
    line: 'Twelve stones on every map. You have counted thirteen, twice.',
    hint: 'One stone too many. It was something else before it was a stone.',
    behind: 'Stand beside it until dawn: 5 Body, greatest Body 2 more, and a Dread unless your Will is 3. Wits 2 reads its face: a curse card of three, and a Dread. Leave a card at its foot for 1 Nerve: the card is gone.',
    text: 'Twelve stones on every map. You have counted thirteen, twice. It is a little shorter than the rest, and it stands the way a man stands who is waiting.',
    options: [
      { label: 'Stand in the gap beside it until dawn', hint: '5 Body of cold. Tests Will 3', fx: [['body', -5], ['max', 2], ['test', 'will', 3, [['say', 'At dawn you walk out of the ring. You were not sure you would be let.']], [['burden', 'dread', 1], ['say', 'At dawn you walk out of the ring. Something in you is still standing there.']]]], text: 'The cold comes up through your feet and stays. So does something harder.' },
      { label: 'Scrape the moss off its face', hint: 'Wits 2. A Dread', need: { attr: ['wits', 2] }, fx: [['burden', 'dread', 1], ['cards', { n: 3, tier: [0, 2], type: 'curse', school: 'any' }]], text: 'It has a face. The mouth is open. You make out what it was saying when it stopped.' },
      { label: 'Leave something at its foot', hint: '1 Nerve. A card, for good', need: { nerve: 1 }, fx: [['nerve', -1], ['remove', { n: 1, burden: false }]], text: 'You set it down and step back. When you look again there is only grass.' },
      { label: 'Count twelve, and walk on', fx: [], text: 'Twelve. You do not count again.' },
    ], from: null },

  { id: 'fog-on-the-moor', group: 'unknown', name: 'Fog on the Moor', fits: ['wild', 'uncanny', 'water'], depth: 'any', tier: 0, who: null, art: 'false-trail',
    line: 'You can see your hand. You are less sure about your feet.',
    hint: 'You may not arrive whole. Light, a nose, or nerve keeps the road.',
    behind: 'Walk on: two times in five, 4 Body in the bog. Follow the lights for 1 Nerve: 8 coin with Will 3, a Dread with less. A hound or a torchbearer keeps the road. Waiting: no healing until the next gate.',
    text: 'You can see your hand. You are less sure about your feet. The road was here a moment ago. There are lights, off to the left, where no house is.',
    options: [
      { label: 'Walk on', hint: 'The bog is somewhere near', fx: [['chance', 0.6, [['say', 'Your feet find the road again before you do.']], [['body', -4], ['say', 'You find the bog by going into it to the hip.']]]], text: 'One foot, then the other, each on trust.' },
      { label: 'Follow the lights', hint: '1 Nerve. Tests Will 3', need: { nerve: 1 }, fx: [['nerve', -1], ['test', 'will', 3, [['coin', 8], ['say', 'They lead you true, and past a drowned cart nobody had found.']], [['burden', 'dread', 1], ['say', 'They lead you true. You saw what carried them.']]]], text: 'They keep ahead of you, always the same distance.' },
      { label: 'Let the hound find the road', hint: 'A hound with you', need: { follower: 'hound' }, fx: [], text: 'Nose down, tail up. He never left it.' },
      { label: 'Send the torch ahead', hint: 'A torchbearer with you', need: { follower: 'torchbearer' }, fx: [], text: 'A yellow smear in the grey, and a voice calling the turns.' },
      { label: 'Sit down until it lifts', hint: 'No healing until the next gate is passed', fx: [['carry', 'noHeal', true]], text: 'It lifts. You are wet through and a day behind.' },
    ], from: 'fog-on-the-moor' },
];

// =====================================================================================================================
// WAITING: too good to lose, and not playable until the engine has the rule named in `wants`. Kept out of every draw.
// =====================================================================================================================
const WAITING = [
  { id: 'line-of-salt', group: 'unknown', name: 'A Line of Salt', fits: ['uncanny', 'holy', 'town'], depth: 'any', tier: 0, who: null, art: null,
    line: 'Salt across the road, and the whole village watching to see you cross.',
    hint: 'It burns what you carry in your deck. The clean cross free.',
    behind: 'Step over: 2 Body for every curse card in your deck, and with none it is only salt. 6 coin has them sweep a gap. Going round by the midden costs 1 Nerve.',
    text: 'Salt across the road, and the whole village watching to see you cross. Nobody speaks. A child is holding the bag it came out of.',
    options: [
      { label: 'Step over', hint: '2 Body for every curse card you carry', fx: [], text: 'You step over. The village watches your feet, and then your face.' },
      { label: 'Have them break it for you', hint: '6 coin', need: { coin: 6 }, fx: [['coin', -6]], text: 'They sweep a gap, and sweep it back behind you.' },
      { label: 'Go round by the midden', hint: '1 Nerve', need: { nerve: 1 }, fx: [['nerve', -1]], text: 'They watch you do that as well.' },
    ], from: 'line-of-salt', wants: 'A price counted from the deck: 2 Body for every curse card carried, and nothing with none. Stepping over is then the option that is always possible.' },
];

const DOORS = [].concat(DOORS_ANY, DOORS_TOWN_HOLD, DOORS_HOLY_WAR, DOORS_RUIN_UNDER, DOORS_WILD_WATER_UNCANNY);
const UNKNOWNS = [].concat(UNKNOWNS_ANY, UNKNOWNS_WILD_WATER, UNKNOWNS_TOWN_HOLD_WAR_HOLY, UNKNOWNS_RUIN_UNDER_UNCANNY);
const EVENTS = [].concat(DOORS, UNKNOWNS, WAITING);

const api = { EVENTS, TERMS };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GameEvents = api;
})(typeof self !== 'undefined' ? self : this);
