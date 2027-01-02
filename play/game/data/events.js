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
    rule: 'You do not see the enemy’s cards until they are played\n_If you win:_ **Coin** [+8] more', terms: { hidden: true }, win: [['coin', 8]], from: 'in-the-dark' },
  { id: 'chained-together', name: 'Chained Together', fits: ['hold', 'town', 'under', 'outcast'], line: 'Three feet of chain, wrist to wrist. Somebody has bet on it.',
    rule: 'You cannot **yield**, and the enemy does not **break**\nDamage of each of the enemy’s **attacks** [+1!]\n_If you win:_ **Coin** [+12] more', terms: { noYield: true, noBreak: true, extraHit: 1 }, win: [['coin', 12]], from: 'chained-together' },
  { id: 'the-breach', name: 'The Breach', fits: ['war', 'ruin'], line: 'A gap in the wall one man wide, and a queue.',
    rule: '**Guard** at the start of every round [+3]\n_At the end of each round, while the enemy has more than half Health:_ **Health** of the enemy [+4!]\n_If you win:_ **Coin** [+9] more', terms: { roundGuard: 3, foeHeal: 4 }, win: [['coin', 9]], from: 'the-breach' },
  { id: 'hold-the-line', name: 'Hold the Line', fits: ['war', 'hold', 'water', 'under'], line: 'You are not asked to win. You are asked to still be standing.',
    rule: 'The enemy withdraws after round [5], and the fight then pays nothing\n> _If you win before that:_ **Coin** [+14] more\nYou cannot **yield**\nDamage of each of the enemy’s **attacks** [+2!]', terms: { leaveAfter: 5, noYield: true, extraHit: 2 }, win: [['coin', 14]], from: 'hold-the-line',
    later: 'Standing at the end of round 5 is the win, and is paid as one.' },
  { id: 'beside-someone', name: 'Beside Someone', fits: ['any'], line: 'Somebody else’s quarrel, with your arm in it.',
    rule: '_At the end of each round, while you have half your Health or more:_ an ally deals [5] damage to the enemy\n**Health** of the enemy [+18!]\n_If you win:_ **Coin** [+6] more', terms: { allyHits: 5, extraBody: 18 }, win: [['coin', 6]], from: 'beside-someone' },
  { id: 'quietly', name: 'Quietly', fits: ['town', 'holy', 'under'], line: 'Forty men are asleep on the other side of that door.',
    rule: 'You may play no more than [2] cards a round\n_If you win:_ **Coin** [+6] more, and you may take 1 of 2 pieces of gear', terms: { maxPlays: 2 }, win: [['coin', 6], ['gears', { n: 2, tier: [0, 1] }]], from: 'quietly' },
  { id: 'blood-price', name: 'Blood Price', fits: ['town', 'wild', 'hold', 'outcast'], line: 'Somebody has paid for this one dead, and he knows who.',
    rule: 'The enemy does not **break**\n**Health** of the enemy [+8!]\n_If you win:_ **Coin** [+10] more', terms: { noBreak: true, extraBody: 8 }, win: [['coin', 10]], from: 'blood-price' },
  { id: 'hallowed-ground', name: 'On Hallowed Ground', fits: ['holy'], line: 'Blood on these stones has to be answered for.',
    rule: '_For each curse card you play:_ **Health** of the enemy [+4!]\nThe enemy’s **breaking point** is [4] **Health** higher, so the enemy breaks sooner\n_If you win:_ **Nerve** [+1]', terms: { curseHeals: 4, breakMore: 4 }, win: [['nerve', 1]], from: 'hallowed-ground' },
  { id: 'trial-by-combat', name: 'Trial by Combat', fits: ['hold', 'town', 'holy'], line: 'The court has heard both sides and would now like to see them.',
    rule: '**Health** of the enemy [+12!]\nDamage of each of the enemy’s **attacks** [+2!]\nYou cannot **yield**\n_If you win:_ **Coin** [+10] more, and every **Debt** is removed from your deck', terms: { noYield: true, extraBody: 12, extraHit: 2 }, win: [['mend', 'debt', 'all'], ['coin', 10]], from: 'trial-by-combat' },
  { id: 'the-chosen-ground', name: 'The Chosen Ground', fits: ['any'], line: 'Somebody was here first, and had the afternoon to think about it.',
    rule: 'The enemy starts the fight with [10] **Guard**\n**Health** of the enemy [+8!]\n_At the start of the fight:_ you see the cards the enemy will play in rounds 1 to 3\n_If you win:_ **Coin** [+8] more', terms: { foeGuard: 10, extraBody: 8, foresee: 3 }, win: [['coin', 8]], from: 'the-chosen-ground' },
  { id: 'knee-deep', name: 'Knee-Deep', fits: ['wild', 'war', 'under'], line: 'Mud to the knee. Everything you know how to do begins with your feet.',
    rule: 'You draw [4] cards a round instead of [5]\n_If you win:_ **Coin** [+10] more', terms: { hand: 4 }, win: [['coin', 10]], from: null },
  { id: 'a-bad-night', name: 'After a Bad Night', fits: ['wild', 'water', 'uncanny', 'ruin', 'under'], line: 'You did not sleep. Everything you carry got up before you did.',
    rule: 'Your first hand holds **Burdens** from your deck in place of cards you would draw\n> Up to [2] **Wounds**, [1] **Dread**, [1] **Debt**, and [1] **Guilt**\nDamage of each of the enemy’s **attacks** [+1!]\n_If you win:_ **Coin** [+8] more', terms: { startHand: ['wound', 'wound', 'dread', 'debt', 'guilt'], extraHit: 1 }, win: [['coin', 8]], from: null },

  // The two below are kept out of the draw until the engine has their rule.
  { id: 'alive', name: 'Alive', fits: ['town', 'hold', 'holy', 'war', 'wild'], line: 'Somebody wants this one breathing, and is paying for the difference.',
    rule: 'You win when the enemy has between 1 and 5 Health at the start of the enemy’s turn, and you then gain 10 coin more. If the enemy is slain, nothing more is paid.', terms: {}, win: [['coin', 10]], from: 'alive',
    wants: 'A term that ends the fight as won when the enemy’s Health stands in a window at the start of its turn, and pays `win` only then. Each Fear on the enemy widens the window by 2.' },
  { id: 'paid-to-lose', name: 'Paid to Lose', fits: ['town', 'outcast', 'war'], line: 'A man you have never seen says round four would suit him.',
    rule: 'If you yield in round 4 or later, after you have dealt 10 damage past Guard and lost 8 Health, you gain 18 coin and no other reward. If you win, you are paid as usual.', terms: {}, win: [['coin', 18]], from: 'paid-to-lose',
    wants: 'A term that pays on a yield when its conditions are met (the round, damage dealt, Health lost), and a yield that costs no coin. It is foul: the Oathbound are not offered it.' },
];

// =====================================================================================================================
// DOORS that fit any place
// =====================================================================================================================
const DOORS_ANY = [
  { id: 'terms-from-the-one-who-ran', group: 'door', name: 'Terms From the One Who Ran', fits: ['any'], depth: 'any', tier: 1, who: 'deserter', art: null,
    line: 'He ran from the gate. Now a boy brings his offer.',
    hint: 'Coin that may cost you Health, a follower for hire, or a harder fight for a reward.',
    behind: 'Take the purse: 65 in 100 for 14 coin, otherwise 4 coin and you lose 3 Health. With Presence 2, pay 10 coin and The Hired Blade joins you. Or fight an enemy 1 level stronger for 12 coin more and a choice of 3 cards.',
    text: 'The man who ran from you at the gate has sent a boy with a purse. The boy holds it out at arm’s length, ready to run.',
    options: [
      { label: 'Take the purse and let him be', hint: '_65 in 100:_ **Coin** [+14]\n_Otherwise:_ **Coin** [+4] and **Health** [-3]', fx: [['chance', 0.65, [['coin', 14]], [['coin', 4], ['body', -3], ['say', 'Mostly lead. The boy had a knife, and a brother.']]]], text: 'You count it in the road.' },
      { label: 'Send the boy back with your answer', hint: 'Needs **Presence** [2]\n**Coin** [-10]\nThe Hired Blade joins you', need: { attr: ['presence', 2], coin: 10, room: true }, fx: [['coin', -10], ['follower', 'hired-blade']], text: 'He comes over by dusk, for a first wage and no questions.' },
      { label: 'Follow the boy', hint: 'Fight an enemy [1] level stronger\n> _If you win:_ **Coin** [+12] more, and you choose 1 of 3 cards', fx: [['fight', 'local', { of: ['deserter', 'footpad', 'cutpurses', 'reavers', 'beggars'], lvl: 1, win: [['coin', 12], ['cards', { n: 3, tier: [0, 2] }]] }]], text: 'He ran to somebody. You meet them both.' },
      { label: 'Send the boy home', fx: [], text: 'He runs the whole way.' },
    ], from: 'terms-from-the-one-who-ran' },

  { id: 'a-fire-left-burning', group: 'door', name: 'A Fire Left Burning', fits: ['any'], depth: 'any', tier: 0, who: null, art: 'torch',
    line: 'Somebody banked it with turf and went. They did not go far.',
    hint: 'Healing for coin, a random card upgrade for Nerve, or a wait that brings cards or a fight.',
    behind: 'Pay 3 coin to heal 8 Health. Or spend 1 Nerve to upgrade 1 random card. Or wait: 50 in 100 for a choice of 3 cards, otherwise a fight that pays 8 coin more.',
    text: 'A pot, a blanket, a whetstone left on a flat rock. Nobody.',
    options: [
      { label: 'Sleep by it, and leave something on the stone', hint: '**Coin** [-3]\n**Health** [+8]', need: { coin: 3 }, fx: [['coin', -3], ['heal', 8]], text: 'Nobody wakes you. The coin is gone in the morning.' },
      { label: 'Sit up with the whetstone', hint: '**Nerve** [-1]\n**Upgrade** 1 random card', need: { nerve: 1 }, fx: [['nerve', -1], ['upgrade', { n: 1, random: true }]], text: 'By first light something you carry is better than it was. You are not.' },
      { label: 'Wait for whoever lit it', hint: '_50 in 100:_ choose 1 of 3 cards\n_Otherwise:_ a fight\n> _If you win:_ **Coin** [+8] more', fx: [['chance', 0.5, [['say', 'A pedlar, glad of company. He unrolls his pack.'], ['cards', { n: 3, tier: [0, 1] }]], [['say', 'He comes back with his hand on a hilt.'], ['fight', 'local', { of: ['poacher', 'footpad', 'deserter', 'charcoal-burner', 'lostsoldier', 'wildman', 'madhermit'], lvl: 0, win: [['coin', 8]] }]]]], text: 'Footsteps, after dark, in no hurry.' },
      { label: 'Walk on', fx: [], text: 'You leave it as you found it.' },
    ], from: null },

  { id: 'the-bones', group: 'door', name: 'The Bones', fits: ['any'], depth: 'any', tier: 0, who: 'cutpurse', art: null,
    line: 'Three bones, a flat stone, and a man who has not lost today.',
    hint: 'A bet for coin. Wits improves the odds. Finesse lets you cheat, which is Foul.',
    behind: 'Stake 8 coin: 50 in 100 to gain 18 coin. With Wits 2 the chance is 75 in 100. With Finesse 3 you can cheat (Foul): 75 in 100 to gain 24 coin, otherwise a fight.',
    text: 'He shakes them in a horn cup and does not ask whether you are playing.',
    options: [
      { label: 'Throw against him', hint: '**Coin** [-8]\n_50 in 100:_ **Coin** [+18]', need: { coin: 8 }, fx: [['coin', -8], ['chance', 0.5, [['coin', 18]], [['say', 'His bones fall the way he tells them to.']]]], text: 'The bones go down on the stone.' },
      { label: 'Watch his hand first, then throw', hint: 'Needs **Wits** [2]\n**Coin** [-8]\n_75 in 100:_ **Coin** [+18]', need: { attr: ['wits', 2], coin: 8 }, fx: [['coin', -8], ['chance', 0.75, [['coin', 18]], [['say', 'You saw how he does it. He does it anyway.']]]], text: 'He favours the left bone. You throw when it is out of the cup.' },
      { label: 'Palm one of his', hint: '**Foul**\nNeeds **Finesse** [3]\n**Coin** [-8]\n_75 in 100:_ **Coin** [+24]\n_Otherwise:_ a fight', need: { attr: ['finesse', 3], coin: 8 }, foul: true, fx: [['coin', -8], ['chance', 0.75, [['coin', 24]], [['say', 'He catches your wrist.'], ['fight', 'local', { of: ['cutpurses', 'knifeman', 'footpad', 'beggars'], lvl: 0 }]]]], text: 'Your thumb finds the weighted one.' },
      { label: 'Leave him to it', fx: [], text: 'He does not look up.' },
    ], from: null },

  { id: 'a-dead-mans-pack', group: 'door', name: 'A Dead Man’s Pack', fits: ['any'], depth: 'any', tier: 0, who: null, art: 'purse',
    line: 'He sat down against it to rest. That was some days ago.',
    hint: 'Bury a dead man to regain Nerve and remove a Guilt, or rob him for coin and gear, which is Foul.',
    behind: 'Bury him: lose 3 Health, regain 1 Nerve, remove 1 Guilt. Oathbound: lose 3 Health, regain 1 Nerve, and the enemy in your next fight plays no card in round 1. Rob him (Foul): 12 coin, 1 of 2 pieces of gear, and 1 Guilt.',
    text: 'No wound on him that you can see. The straps are still over his shoulders.',
    options: [
      { label: 'Bury him', hint: '**Health** [-3]\n**Nerve** [+1]\n**Guilt** in your deck [-1!]', fx: [['body', -3], ['nerve', 1], ['mend', 'guilt', 1]], text: 'A shallow grave and a short prayer. It is more than most get.' },
      { label: 'Bury him, and carry his name on', hint: '**Health** [-3]\n**Nerve** [+1]\n_Your next fight:_ the enemy plays no card in round 1', need: { trait: 'oathbound' }, fx: [['body', -3], ['nerve', 1], ['carry', 'gateIdle', true]], text: 'The name is known along this road. They let you say it before anything else happens.' },
      { label: 'Go through the pack', hint: '**Foul**\n**Coin** [+12]\nChoose 1 of 2 pieces of gear\n**Guilt** in your deck [+1!]', foul: true, fx: [['coin', 12], ['gears', { n: 2, tier: [0, 1] }], ['burden', 'guilt', 1]], text: 'His boots are better than yours. You look at them for a while.' },
      { label: 'Walk on', fx: [], text: 'The crows wait for you to pass.' },
    ], from: null },

  { id: 'a-quarrel-not-yours', group: 'door', name: 'A Quarrel Not Yours', fits: ['any'], depth: 'any', tier: 0, who: 'hired-blade', art: null,
    line: 'Two men, one debt, and one of them looking round for a second.',
    hint: 'A fight with an ally at your side for more coin. Presence or Wits earns coin without a fight.',
    behind: 'Fight now: while you have half your Health or more, an ally deals 5 damage to the enemy each round. Winning pays 10 coin more. With Presence 2: gain 8 coin. Or test Wits 2: pass to gain 6 coin, fail and lose 3 Health.',
    text: 'The one who is losing the argument sees you first.',
    options: [
      { label: 'Stand with him', hint: 'A fight with an ally who deals [5] damage a round\n> _If you win:_ **Coin** [+10] more', fx: [['fight', 'local', { of: ['footpad', 'knifeman', 'levy', 'kinsman', 'men-at-arms'], lvl: 0, terms: { allyHits: 5 }, win: [['coin', 10]] }]], text: 'He is not good. He is one more blade, and it is pointed the right way.' },
      { label: 'Talk them both down', hint: 'Needs **Presence** [2]\n**Coin** [+8]', need: { attr: ['presence', 2] }, fx: [['coin', 8]], text: 'Each pays you a little to be told he won.' },
      { label: 'Hold the coats and lay a bet', hint: 'Tests **Wits** [2]\n> _Pass:_ **Coin** [+6]\n> _Fail:_ **Health** [-3]', fx: [['test', 'wits', 2, [['coin', 6], ['say', 'You backed the right man.']], [['body', -3], ['say', 'It spreads. It always spreads.']]]], text: 'A carter takes your wager without being asked.' },
      { label: 'Leave them to it', fx: [], text: 'You hear how it ends from a hundred paces off.' },
    ], from: null },

  { id: 'buyer-of-bad-things', group: 'door', name: 'A Buyer of Bad Things', fits: ['any'], depth: 'mid', tier: 1, who: 'cult-acolyte', art: null,
    line: 'He pays for what others pay to be rid of.',
    hint: 'Sell a Burden, or some of your maximum Health, for coin.',
    behind: 'Sell 1 Dread, 1 Guilt, or 1 Debt: the card is removed, you gain 3 coin, and you lose 2 maximum Health. Or gain 16 coin and lose 3 maximum Health.',
    text: 'A clean cloth laid out on the ground, and nothing on it yet.',
    options: [
      { label: 'Sell him a Dread', hint: 'Needs a **Dread**\n**Dread** in your deck [-1!]\n**Coin** [+3]\n**Maximum Health** [-2]', need: { burden: 'dread' }, fx: [['mend', 'dread', 1], ['coin', 3], ['max', -2]], text: 'He folds it into the cloth like something that might spoil.' },
      { label: 'Sell him a Guilt', hint: 'Needs a **Guilt**\n**Guilt** in your deck [-1!]\n**Coin** [+3]\n**Maximum Health** [-2]', need: { burden: 'guilt' }, fx: [['mend', 'guilt', 1], ['coin', 3], ['max', -2]], text: 'He asks whose it was. He writes the name down.' },
      { label: 'Sell him a Debt', hint: 'Needs a **Debt**\n**Debt** in your deck [-1!]\n**Coin** [+3]\n**Maximum Health** [-2]', need: { burden: 'debt' }, fx: [['mend', 'debt', 1], ['coin', 3], ['max', -2]], text: 'He buys the paper. Your creditor has a new debtor, and you do not ask who.' },
      { label: 'Sell him a year off the end', hint: '**Coin** [+16]\n**Maximum Health** [-3]', fx: [['coin', 16], ['max', -3]], text: 'He counts the coin out first. He says the year will not be missed.' },
      { label: 'Sell nothing', fx: [], text: 'He rolls up the cloth. He is in no hurry.' },
    ], from: 'buyer-of-bad-things' },

  { id: 'company-on-the-road', group: 'door', name: 'Company on the Road', fits: ['any'], depth: 'any', tier: 0, who: 'torchbearer', art: null,
    line: 'Three at a milestone, each with a reason not to walk alone.',
    hint: 'A follower joins you, for coin or for Health. You can take only a single follower here.',
    behind: 'The Torchbearer joins you for 5 coin. The Pilgrim joins you if you lose 4 Health. The Hired Blade joins you for 14 coin, or for 10 coin with Presence 2. You need room for 1 more follower.',
    text: 'A boy with a torch, a pilgrim with one shoe, and a man who keeps his sword arm free.',
    options: [
      { label: 'The boy with the torch', hint: '**Coin** [-5]\nThe Torchbearer joins you', need: { coin: 5, room: true }, fx: [['coin', -5], ['follower', 'torchbearer']], text: 'He walks ahead and talks the whole way.' },
      { label: 'The pilgrim', hint: '**Health** [-4]\nThe Pilgrim joins you', need: { room: true }, fx: [['body', -4], ['follower', 'pilgrim']], text: 'He asks for nothing but half of what you eat.' },
      { label: 'The man with the sword', hint: '**Coin** [-14]\nThe Hired Blade joins you', need: { coin: 14, room: true }, fx: [['coin', -14], ['follower', 'hired-blade']], text: 'He bites the first coin and pockets the rest unbitten.' },
      { label: 'The man with the sword, at your price', hint: 'Needs **Presence** [2]\n**Coin** [-10]\nThe Hired Blade joins you', need: { attr: ['presence', 2], coin: 10, room: true }, fx: [['coin', -10], ['follower', 'hired-blade']], text: 'He takes less than he asked. He has decided you will be worth watching.' },
      { label: 'Walk on alone', fx: [], text: 'They watch you go, and wait for the next traveller.' },
    ], from: null },

  { id: 'a-bottle-going-round', group: 'door', name: 'A Bottle Going Round', fits: ['any'], depth: 'any', tier: 0, who: 'camp-follower', art: 'flask',
    line: 'Carters at a fire, and a jug that does not seem to empty.',
    hint: 'Nerve for coin. Drinking more gives more Nerve and tests your Will.',
    behind: 'Pay 3 coin to regain 1 Nerve. Or pay 4 coin to regain 2 Nerve and test Will 3: pass to heal 4 Health, fail and lose 5 Health. With Will 3: gain 7 coin and regain 1 Nerve.',
    text: 'They make room. The jug comes round before anybody has asked your name.',
    options: [
      { label: 'Take a pull and pay for it', hint: '**Coin** [-3]\n**Nerve** [+1]', need: { coin: 3 }, fx: [['coin', -3], ['nerve', 1]], text: 'It tastes of turnips and burning. It works.' },
      { label: 'Drink until it is funny', hint: '**Coin** [-4]\n**Nerve** [+2]\nTests **Will** [3]\n> _Pass:_ **Health** [+4]\n> _Fail:_ **Health** [-5]', need: { coin: 4 }, fx: [['coin', -4], ['nerve', 2], ['test', 'will', 3, [['heal', 4], ['say', 'You sleep like the dead and wake better than they do.']], [['body', -5], ['say', 'You wake in the ditch. Somebody has been through your boots.']]]], text: 'It is funny for some time.' },
      { label: 'Drink them under the cart', hint: 'Needs **Will** [3]\n**Coin** [+7]\n**Nerve** [+1]', need: { attr: ['will', 3] }, fx: [['coin', 7], ['nerve', 1]], text: 'The last carter pays his forfeit from the ground.' },
      { label: 'Keep walking', fx: [], text: 'Somebody calls a toast after you. It is not a kind one.' },
    ], from: null },
];

// =====================================================================================================================
// DOORS of towns and holds
// =====================================================================================================================
const DOORS_TOWN_HOLD = [
  { id: 'smith-who-is-owed', group: 'door', name: 'The Smith Who Is Owed', fits: ['town', 'hold'], depth: 'any', tier: 1, who: 'smith', art: null,
    line: 'He does not want your coin. He wants his apprentice back, breathing.',
    hint: 'An attack card upgrade, for winning a harder fight or for coin.',
    behind: 'Fight now against an enemy whose attacks deal 2 more damage. If you win, upgrade 1 attack card of your choice. Oathbound: the upgrade comes first, and winning pays 6 coin more. Or pay 14 coin for the upgrade without a fight.',
    text: 'The boy was taken for a debt that was not his. The men who took him are still in the yard.',
    options: [
      { label: 'Take the errand', hint: 'A fight\n> Damage of each of the enemy’s **attacks** [+2!]\n> _If you win:_ **upgrade** 1 card', fx: [['fight', 'local', { of: ['bailiffs', 'men-at-arms', 'levy'], lvl: 0, terms: { extraHit: 2 }, win: [['upgrade', { n: 1 }]] }]], text: 'He is banking the fire for when you come back.' },
      { label: 'Give your word the boy comes home', hint: '**Upgrade** 1 card first\nThen the same fight\n> _If you win:_ **Coin** [+6] more', need: { trait: 'oathbound' }, fx: [['upgrade', { n: 1 }], ['fight', 'local', { of: ['bailiffs', 'men-at-arms', 'levy'], lvl: 0, terms: { extraHit: 2 }, win: [['coin', 6]] }]], text: 'He takes your word as payment and does the work first.' },
      { label: 'Pay him and skip the errand', hint: '**Coin** [-14]\n**Upgrade** 1 card of your choice', need: { coin: 14 }, fx: [['coin', -14], ['upgrade', { n: 1 }]], text: 'He works. He does not look at you while he does it.' },
      { label: 'Leave him to his forge', fx: [], text: 'The hammer starts again before you reach the street.' },
    ], from: 'smith-who-is-owed' },

  { id: 'fencing-masters-fee', group: 'door', name: 'The Fencing-Master’s Fee', fits: ['town', 'hold'], depth: 'any', tier: 1, who: 'duelist', art: null,
    line: 'He will not build on bad habits. He removes them first.',
    hint: 'Remove a card from your deck and choose a better card, for coin. Or remove a card for Health.',
    behind: 'Pay 20 coin, or 14 coin with Finesse 3: remove 1 card of your choice, then choose 1 of 3 Uncommon or Rare cards. Or lose 4 Health to remove 1 card of your choice.',
    text: 'He watches you cross the yard and has found three things wrong before you reach him.',
    options: [
      { label: 'Pay for the whole lesson', hint: '**Coin** [-20]\nRemoves 1 card of your choice\nChoose 1 of 3 Uncommon or Rare cards', need: { coin: 20 }, fx: [['coin', -20], ['remove', { n: 1, burden: false }], ['cards', { n: 3, tier: [1, 2] }]], text: 'He takes something out of your hand and puts something better in it.' },
      { label: 'Show him you are worth the trouble', hint: 'Needs **Finesse** [3]\nThe whole lesson for [14] **coin**', need: { attr: ['finesse', 3], coin: 14 }, fx: [['coin', -14], ['remove', { n: 1, burden: false }], ['cards', { n: 3, tier: [1, 2] }]], text: 'He stops correcting you halfway through, which is his way of saying so.' },
      { label: 'Let him beat one habit out of you', hint: '**Health** [-4]\nRemoves 1 card of your choice', fx: [['body', -4], ['remove', { n: 1, burden: false }]], text: 'He uses a blunt sword. He does not use it gently.' },
      { label: 'Go on as you are', fx: [], text: 'He says most people do.' },
    ], from: 'fencing-masters-fee' },

  { id: 'grinders-wheel', group: 'door', name: 'The Grinder’s Wheel', fits: ['town', 'hold', 'war'], depth: 'any', tier: 0, who: 'smith', art: null,
    line: 'He looks at the edge and tells you how you fight. Usually rightly.',
    hint: 'A card upgrade. A random upgrade is cheap. An upgrade of your choice costs more.',
    behind: 'Pay 6 coin to upgrade 1 random attack card. Or pay 13 coin to upgrade 1 card of your choice. Or spend 1 Nerve to upgrade 1 random card.',
    text: 'Sparks, a bucket, a queue of two. He holds your blade to the light and grunts.',
    options: [
      { label: 'Let him see to what is worn', hint: '**Coin** [-6]\n**Upgrade** 1 random card', need: { coin: 6 }, fx: [['coin', -6], ['upgrade', { n: 1, random: true }]], text: 'He picks the one you lean on. He does not ask.' },
      { label: 'Tell him which', hint: '**Coin** [-13]\n**Upgrade** 1 card of your choice', need: { coin: 13 }, fx: [['coin', -13], ['upgrade', { n: 1 }]], text: 'He charges for being told his trade.' },
      { label: 'Work the treadle for him all day', hint: '**Nerve** [-1]\n**Upgrade** 1 random card', need: { nerve: 1 }, fx: [['nerve', -1], ['upgrade', { n: 1, random: true }]], text: 'By dusk your legs are gone and something of yours has an edge on it.' },
      { label: 'Keep your edge as it is', fx: [], text: 'He spits in the bucket and takes the next man.' },
    ], from: 'grinders-wheel' },

  { id: 'learn-by-losing', group: 'door', name: 'Learn by Losing', fits: ['town', 'outcast', 'hold'], depth: 'any', tier: 0, who: 'bruiser', art: null,
    line: 'The pit keeper lets you spar. Sparring is his word for it.',
    hint: 'Lose Health to upgrade a random Guard card. Losing more Health also raises your maximum Health.',
    behind: 'Lose 4 Health to upgrade 1 random Guard card. Or lose 9 Health for that and 2 more maximum Health. With Might 3: lose 4 Health, gain 8 coin, and regain 1 Nerve.',
    text: 'Sawdust, a rope ring, and a man with forearms like fence posts waiting in it.',
    options: [
      { label: 'Stand one round', hint: '**Health** [-4]\n**Upgrade** 1 random card', fx: [['body', -4], ['upgrade', { n: 1, random: true }]], text: 'He shows you the gap by going through it.' },
      { label: 'Stand three', hint: '**Health** [-9]\n**Upgrade** 1 random card\n**Maximum Health** [+2]', fx: [['body', -9], ['upgrade', { n: 1, random: true }], ['max', 2]], text: 'By the third you have stopped falling for it. You have not stopped falling.' },
      { label: 'Put him down in the second', hint: 'Needs **Might** [3]\n**Health** [-4]\n**Coin** [+8]\n**Nerve** [+1]', need: { attr: ['might', 3] }, fx: [['body', -4], ['coin', 8], ['nerve', 1]], text: 'There is no third lesson. The pit pays you and remembers the face.' },
      { label: 'Watch from the rail', fx: [], text: 'You learn that he drops his left. So does everybody at the rail.' },
    ], from: 'learn-by-losing' },

  { id: 'bet-on-yourself', group: 'door', name: 'Bet on Yourself', fits: ['town', 'outcast', 'hold'], depth: 'any', tier: 0, who: null, art: 'purse',
    line: 'The odds-maker looks you over like a horse he does not rate.',
    hint: 'Stake coin on a fight you have now. Winning pays more back. A Wound or a stronger enemy raises the payout.',
    behind: 'Stake 10 coin and fight now. If you win, gain 24 coin, or 32 coin if you have a Wound. Or stake 15 coin and fight an enemy 1 level stronger. If you win, gain 42 coin.',
    text: 'He has a slate, a boy to run the bets, and a man waiting in the ring already.',
    options: [
      { label: 'Back yourself', hint: '**Coin** [-10]\nA fight\n> _If you win:_ **Coin** [+24] more', need: { coin: 10 }, fx: [['coin', -10], ['fight', 'local', { of: ['champion', 'pitfighter', 'footpad'], lvl: 0, win: [['coin', 24]] }]], text: 'He chalks your odds where you can see them. They are not flattering.' },
      { label: 'Let him see the Wound first', hint: 'Needs a **Wound**\n**Coin** [-10]\nA fight\n> _If you win:_ **Coin** [+32] more', need: { burden: 'wound', coin: 10 }, fx: [['coin', -10], ['fight', 'local', { of: ['champion', 'pitfighter', 'footpad'], lvl: 0, win: [['coin', 32]] }]], text: 'He sees you favour that side. So does the crowd. The odds lengthen.' },
      { label: 'Ask for his best man', hint: '**Coin** [-15]\nFight an enemy [1] level stronger\n> _If you win:_ **Coin** [+42] more', need: { coin: 15 }, fx: [['coin', -15], ['fight', 'local', { of: ['pitfighter', 'duellist'], lvl: 1, win: [['coin', 42]] }]], text: 'The boy runs to fetch somebody. The crowd gets louder while he is gone.' },
      { label: 'Keep your coin', fx: [], text: 'He rubs your name off the slate with his thumb.' },
    ], from: 'bet-on-yourself' },

  { id: 'draw-from-the-armoury', group: 'door', name: 'Draw From the Armoury', fits: ['hold'], depth: 'any', tier: 0, who: 'castellan', art: 'mail-shirt',
    line: 'Signed for, in a book, by a man who can count.',
    hint: 'A choice of gear, paid for with a Debt, with a fight, or with Health.',
    behind: 'Choose 1 of 3 Uncommon or Rare pieces of gear and add 1 Debt to your deck. Oathbound: no Debt, but a fight follows. Or lose 4 Health and choose 1 of 2 Common or Uncommon pieces of gear.',
    text: 'Racks to the rafters, and a ledger chained to the desk as if it were the valuable thing.',
    options: [
      { label: 'Sign for it', hint: 'Choose 1 of 3 Uncommon or Rare pieces of gear\n**Debt** in your deck [+1!]', fx: [['gears', { n: 3, tier: [1, 2] }], ['burden', 'debt', 1]], text: 'He blots the page and reads your mark back to you.' },
      { label: 'Take it on your oath', hint: 'Oathbound only\nChoose 1 of 3 Uncommon or Rare pieces of gear\nThen a fight', need: { trait: 'oathbound' }, fx: [['gears', { n: 3, tier: [1, 2] }], ['fight', 'local', { of: ['levy', 'reavers', 'men-at-arms', 'crossbowmen', 'deserter'], lvl: 0 }]], text: 'He writes “sworn” where the price should go, and points at the wall you are to stand on.' },
      { label: 'Carry stores for the quartermaster', hint: '**Health** [-4]\nChoose 1 of 2 pieces of gear', fx: [['body', -4], ['gears', { n: 2, tier: [0, 1] }]], text: 'Forty sacks up a ladder. You pick from the pile nobody signs for.' },
      { label: 'Leave the book shut', fx: [], text: 'He looks relieved. It is one line fewer to chase.' },
    ], from: 'draw-from-the-armoury' },

  { id: 'debtors-stone', group: 'door', name: 'The Debtor’s Stone', fits: ['town'], depth: 'any', tier: 1, who: 'magistrate', art: null,
    line: 'Stand on it bareheaded, say you cannot pay, and it is somebody else’s.',
    hint: 'Ways to remove Debt from your deck: for a Guilt, for coin, or on your word as an Oathbound character.',
    behind: 'With a Debt: remove every Debt and add 1 Guilt. Or pay 8 coin to remove 1 Debt. Oathbound: pay 4 coin, remove 1 Debt, regain 1 Nerve. Or regain 1 Nerve by a Foul choice.',
    text: 'A worn block in the market, a clerk with a list, and a crowd that came for this.',
    options: [
      { label: 'Stand on the stone', hint: 'Needs a **Debt**\nRemoves every **Debt** from your deck\n**Guilt** in your deck [+1!]', need: { burden: 'debt' }, fx: [['mend', 'debt', 'all'], ['burden', 'guilt', 1]], text: 'You say the words. Somebody laughs. The clerk strikes you from the list.' },
      { label: 'Pay one off like an honest fool', hint: 'Needs a **Debt**\n**Coin** [-8]\n**Debt** in your deck [-1!]', need: { burden: 'debt', coin: 8 }, fx: [['coin', -8], ['mend', 'debt', 1]], text: 'The clerk counts it twice. Nobody claps.' },
      { label: 'Give your word in place of the coin', hint: 'Oathbound only\nNeeds a **Debt**\n**Coin** [-4]\n**Debt** in your deck [-1!]\n**Nerve** [+1]', need: { trait: 'oathbound', burden: 'debt', coin: 4 }, fx: [['coin', -4], ['mend', 'debt', 1], ['nerve', 1]], text: 'The magistrate takes it. He has seen your kind keep it.' },
      { label: 'Throw something at whoever is on it', hint: '**Foul**\n**Nerve** [+1]', foul: true, fx: [['nerve', 1]], text: 'A turnip. It is how the thing is meant to work.' },
      { label: 'Walk past', fx: [], text: 'The man on the stone watches you go. He would change places.' },
    ], from: 'debtors-stone' },

  { id: 'cards-laid-out', group: 'door', name: 'Cards Laid Out', fits: ['uncanny', 'town', 'outcast'], depth: 'any', tier: 2, who: 'herbwife', art: null,
    line: 'She turns your own deck face up and tuts.',
    hint: 'Make a card Held for coin, or have a card removed for coin and Nerve.',
    behind: 'Pay 8 coin: choose 1 card, and it is Held from now on. Or pay 4 coin and spend 1 Nerve to remove 1 card of your choice. With a Dread in your deck: gain 6 coin.',
    text: 'A back room, a low table, a candle. She lays them out in an order you did not choose.',
    options: [
      { label: 'Have one fixed', hint: '**Coin** [-8]\n1 card of your choice is **Held** from now on', need: { coin: 8 }, fx: [['coin', -8], ['hold']], text: 'She ties a thread round it. From now on it waits in your hand until you play it.' },
      { label: 'Let her keep the one she tuts at', hint: '**Coin** [-4]\n**Nerve** [-1]\nRemoves 1 card of your choice', need: { coin: 4, nerve: 1 }, fx: [['coin', -4], ['nerve', -1], ['remove', { n: 1, burden: false }]], text: 'You choose which. She makes it feel as if she did.' },
      { label: 'Ask about the black card', hint: 'Needs a **Dread**\n**Coin** [+6]', need: { burden: 'dread' }, fx: [['coin', 6]], text: 'She will not touch it. She pays you to take it out of her house.' },
      { label: 'Gather them up and go', fx: [], text: 'She says they were in a better order her way.' },
    ], from: 'cards-laid-out' },

  { id: 'drill-until-you-drop', group: 'door', name: 'Drill Until You Drop', fits: ['hold', 'war'], depth: 'any', tier: 0, who: 'sergeant', art: null,
    line: 'The sergeant has buried better men than you. He says so often.',
    hint: 'A card upgrade of your choice, paid for with Nerve, with Health, or with coin.',
    behind: 'Upgrade 1 card of your choice. It costs you 1 Nerve, 6 Health, or 8 coin: you choose which.',
    text: 'A trampled field, a line of stakes, and a voice that carries to the next county.',
    options: [
      { label: 'The spear line', hint: '**Nerve** [-1]\n**Upgrade** 1 card of your choice', need: { nerve: 1 }, fx: [['nerve', -1], ['upgrade', { n: 1 }]], text: 'Four hundred thrusts at a post. The post does not improve. You do.' },
      { label: 'The sword ring', hint: '**Health** [-6]\n**Upgrade** 1 card of your choice', fx: [['body', -6], ['upgrade', { n: 1 }]], text: 'Everybody in the ring hits you once. Then nobody can.' },
      { label: 'Pay him to call it early', hint: '**Coin** [-8]\n**Upgrade** 1 card of your choice', need: { coin: 8 }, fx: [['coin', -8], ['upgrade', { n: 1 }]], text: 'He pockets it and discovers you were the best of a bad lot.' },
      { label: 'Fall out', fx: [], text: 'He has a name for men who fall out. You are given it.' },
    ], from: 'drill-until-you-drop' },

  { id: 'quenching-trough', group: 'door', name: 'The Quenching Trough', fits: ['hold', 'war', 'under'], depth: 'any', tier: 0, who: 'smith', art: null,
    line: 'Old smiths say water will not do. They do not say it loudly.',
    hint: 'Lose Health to upgrade a card. With a Wound, the Wound is removed as well.',
    behind: 'Lose 5 Health to upgrade 1 card of your choice. With a Wound: lose 6 Health, upgrade 1 card of your choice, remove 1 Wound, and lose 1 maximum Health.',
    text: 'A stone trough black at the rim. The smith holds out the knife handle first.',
    options: [
      { label: 'Quench it in your own', hint: '**Health** [-5]\n**Upgrade** 1 card of your choice\n> It becomes a **special edition**: Blood print', fx: [['body', -5], ['upgrade', { n: 1, ed: 'blood' }]], text: 'It hisses. The smith nods as if water had never been an option.' },
      { label: 'Open the Wound over it', hint: '**Health** [-6]\n**Maximum Health** [-1]\n**Upgrade** 1 card you choose\n**Wound** in your deck [-1!]', need: { burden: 'wound' }, fx: [['body', -6], ['upgrade', { n: 1 }], ['mend', 'wound', 1], ['max', -1]], text: 'The steel takes it in. What is left on you is a scar, and scars hold.' },
      { label: 'Use water', fx: [], text: 'The smith watches. It is only water.' },
    ], from: 'quenching-trough' },
];

// =====================================================================================================================
// DOORS of holy ground and of war
// =====================================================================================================================
const DOORS_HOLY_WAR = [
  { id: 'sing-the-office', group: 'door', name: 'Keep the Hours', fits: ['holy'], depth: 'any', tier: 2, who: 'abbess', art: null,
    line: 'Seven offices a day, the first before light. They expect you at all.',
    hint: 'Card upgrades for Nerve or Health. With the larger offer you cannot be healed until you have won your next fight.',
    behind: 'Spend 1 Nerve: 2 random cards are upgraded, and you cannot be healed until you have won your next fight. Oathbound choose the 2 cards. Or lose 3 Health to upgrade 1 random card.',
    text: 'A bell, a cold choir, and a place in the stalls with nobody’s name on it.',
    options: [
      { label: 'Keep all seven', hint: '**Nerve** [-1]\n**Upgrade** 2 random cards\nNo healing until you win a fight', need: { nerve: 1 }, fx: [['nerve', -1], ['upgrade', { n: 2, random: true }], ['carry', 'noHeal', true]], text: 'By compline you have stopped counting. Two things you carry are better for it.' },
      { label: 'Sing it as one sworn', hint: 'Oathbound only\nAs “Keep all seven”, but you choose the 2 cards to **upgrade**', need: { trait: 'oathbound', nerve: 1 }, fx: [['nerve', -1], ['upgrade', { n: 2 }], ['carry', 'noHeal', true]], text: 'You know the responses. The abbess lets you choose what is laid on the altar.' },
      { label: 'Stay for matins', hint: '**Health** [-3]\n**Upgrade** 1 random card', fx: [['body', -3], ['upgrade', { n: 1, random: true }]], text: 'One office, on your knees, in the dark. It is enough to begin with.' },
      { label: 'Sleep through the bell', fx: [], text: 'Nobody wakes you. Nobody speaks to you at breakfast either.' },
    ], from: 'sing-the-office', later: 'One card upgraded at random after every step until the way out, with foul options closed for that long.' },

  { id: 'wear-the-chain', group: 'door', name: 'Wear the Chain', fits: ['holy'], depth: 'any', tier: 2, who: 'abbess', art: null,
    line: 'Eleven links, a collar, and a lock the abbess keeps the key to.',
    hint: 'Remove every Dread and every Guilt from your deck. It lowers your maximum Health.',
    behind: 'Remove every Dread and every Guilt, and lose 3 maximum Health. With Will 3: the same, but you lose 5 maximum Health, gain 1 maximum Nerve, and regain 1 Nerve. Or pay 2 coin to regain 1 Nerve.',
    text: 'It hangs by the chapter-house door, worn bright on the inside of the collar.',
    options: [
      { label: 'Wear it', hint: 'Needs a **Burden**\nRemoves every **Dread** and every **Guilt** from your deck\n**Maximum Health** [-3]', need: { burden: 'any' }, fx: [['mend', 'dread', 'all'], ['mend', 'guilt', 'all'], ['max', -3]], text: 'She locks it herself. You stop hearing the other things.' },
      { label: 'Ask for the heavier one', hint: 'Removes every **Dread** and every **Guilt** from your deck\n**Maximum Health** [-5]\nMaximum **Nerve** [+1]', need: { attr: ['will', 3] }, fx: [['mend', 'dread', 'all'], ['mend', 'guilt', 'all'], ['nerveMax', 1], ['nerve', 1], ['max', -5]], text: 'There is a heavier one. She did not expect to be asked for it.' },
      { label: 'Kiss a link and pay the box', hint: '**Coin** [-2]\n**Nerve** [+1]', need: { coin: 2 }, fx: [['coin', -2], ['nerve', 1]], text: 'Cold iron, and the taste of other people’s penance.' },
      { label: 'Leave it on its hook', fx: [], text: 'It swings a little as you pass.' },
    ], from: 'wear-the-chain' },

  { id: 'confession', group: 'door', name: 'Confession', fits: ['holy'], depth: 'any', tier: 0, who: 'abbess', art: null,
    line: 'She has heard worse. She will not say from whom.',
    hint: 'Remove every Guilt from your deck for Nerve or coin. Informing on someone pays coin and is Foul.',
    behind: 'With a Guilt: spend 1 Nerve to remove every Guilt. Oathbound with a Burden: pay 5 coin to remove every Guilt and 1 Dread. Or inform on someone (Foul): gain 8 coin and add 1 Guilt.',
    text: 'A grille, a stool, and a silence that has been kept open for you.',
    options: [
      { label: 'Confess what weighs on you', hint: 'Needs a **Guilt**\n**Nerve** [-1]\nRemoves every **Guilt** from your deck', need: { burden: 'guilt', nerve: 1 }, fx: [['nerve', -1], ['mend', 'guilt', 'all']], text: 'It takes less time to say than it took to carry.' },
      { label: 'Confess as one sworn', hint: 'Oathbound only\nNeeds a **Burden**\n**Coin** [-5]\nRemoves every **Guilt** and 1 **Dread** from your deck', need: { trait: 'oathbound', burden: 'any', coin: 5 }, fx: [['coin', -5], ['mend', 'guilt', 'all'], ['mend', 'dread', 1]], text: 'She holds you to more, so she lifts more.' },
      { label: 'Confess somebody else', hint: '**Foul**\n**Coin** [+8]\n**Guilt** in your deck [+1!]', foul: true, fx: [['coin', 8], ['burden', 'guilt', 1]], text: 'You tell her a thing you saw. She pays in her fashion, and you carry it out with you.' },
      { label: 'Say nothing', fx: [], text: 'She waits a little longer than is comfortable.' },
    ], from: 'confession' },

  { id: 'unlearning', group: 'door', name: 'Unlearning', fits: ['holy', 'wild'], depth: 'any', tier: 0, who: 'hedge-priest', art: null,
    line: 'He asks what you would rather not know how to do.',
    hint: 'Remove cards of your choice from your deck. Each card costs Health.',
    behind: 'Lose 3 Health to remove 1 card of your choice, 6 Health to remove 2 cards, or 10 Health to remove 3 cards. A Burden cannot be removed here.',
    text: 'A hermit’s cell, a water jug, no bread. He says that whoever fasts here can forget what he does not want to know.',
    options: [
      { label: 'Put down one', hint: '**Health** [-3]\nRemoves 1 card of your choice', fx: [['body', -3], ['remove', { n: 1, burden: false }]], text: 'One day without bread. You do not miss what you left.' },
      { label: 'Put down two', hint: '**Health** [-6]\nRemoves 2 cards of your choice', fx: [['body', -6], ['remove', { n: 2, burden: false }]], text: 'Three days. Your hands have forgotten two things, and are steadier.' },
      { label: 'Put down three', hint: '**Health** [-10]\nRemoves 3 cards of your choice', fx: [['body', -10], ['remove', { n: 3, burden: false }]], text: 'A week. He says you plainly mean it. He does not say it kindly.' },
      { label: 'Eat, and keep what you know', fx: [], text: 'He does not mind. He says the hill will still be here.' },
    ], from: 'unlearning' },

  { id: 'alms-box', group: 'door', name: 'The Alms Box', fits: ['holy'], depth: 'any', tier: 0, who: null, art: 'purse',
    line: 'Oak, iron-bound, and nobody about. The saint above it is looking elsewhere.',
    hint: 'Give coin to regain Nerve and remove a Guilt, or take coin from the box, which is Foul.',
    behind: 'Pay 5 coin to regain 1 Nerve and remove 1 Guilt. Or take 4 coin (Foul). Or take 15 coin and add 1 Guilt to your deck (Foul).',
    text: 'The lock is old. The hinge pins are older.',
    options: [
      { label: 'Put something in', hint: '**Coin** [-5]\n**Nerve** [+1]\n**Guilt** in your deck [-1!]', need: { coin: 5 }, fx: [['coin', -5], ['nerve', 1], ['mend', 'guilt', 1]], text: 'The coin falls a long way. The saint gives two for one to the penitent.' },
      { label: 'Take what a beggar would', hint: '**Foul**\n**Coin** [+4]', foul: true, fx: [['coin', 4]], text: 'Nobody counts so little.' },
      { label: 'Empty it', hint: '**Foul**\n**Coin** [+15]\n**Guilt** in your deck [+1!]', foul: true, fx: [['coin', 15], ['burden', 'guilt', 1]], text: 'It is counted every evening by a brother who knows it to the farthing.' },
      { label: 'Leave it be', fx: [], text: 'The saint goes on looking elsewhere.' },
    ], from: 'alms-box' },

  { id: 'vigil-of-arms', group: 'door', name: 'The Vigil of Arms', fits: ['holy', 'hold'], depth: 'any', tier: 1, who: null, art: 'arming-sword',
    line: 'A night on your knees with the blade on the altar.',
    hint: 'An attack card upgrade if you carry a weapon. You cannot be healed until you have won your next fight.',
    behind: 'Needs a piece of gear in your Hand slot. Upgrade 1 attack card of your choice. You cannot be healed until you have won your next fight. Oathbound also regain 1 Nerve.',
    text: 'One candle. The sacristan shows you where to kneel and takes the cushion away.',
    options: [
      { label: 'Keep the vigil', hint: '**Upgrade** 1 card of your choice\nNo healing until you win a fight', need: { gear: 'hand' }, fx: [['upgrade', { n: 1 }], ['carry', 'noHeal', true]], text: 'At dawn the candle is still lit. So, more or less, are you.' },
      { label: 'Keep it as one sworn', hint: 'Oathbound only\nAs “Keep the vigil”\n> **Nerve** [+1] as well\n> The card becomes a **special edition**: Moonlit', need: { trait: 'oathbound', gear: 'hand' }, fx: [['upgrade', { n: 1, ed: 'moonlit' }], ['nerve', 1], ['carry', 'noHeal', true]], text: 'You have done this before. The night is shorter the second time.' },
      { label: 'Sleep in the porch', fx: [], text: 'The blade is the same blade in the morning.' },
    ], from: 'vigil-of-arms' },

  { id: 'relic-monger', group: 'door', name: 'The Relic-Monger', fits: ['holy', 'town'], depth: 'any', tier: 0, who: 'relic-thief', art: 'finger-bone',
    line: 'Three fingers of the same saint. He had large hands, it seems.',
    hint: 'Coin staked on a charm that is probably false. Wits finds the real charm. Presence earns coin.',
    behind: 'Pay 12 coin: 34 in 100 for 1 Uncommon or Rare piece of gear for the Charm slot, otherwise you gain 2 coin. With Wits 2 you always get the gear. With Presence 2: gain 6 coin.',
    text: 'Three parcels in waxed cloth, each with its own seal and its own story.',
    options: [
      { label: 'Buy one wrapped', hint: '**Coin** [-12]\n_34 in 100:_ 1 piece of gear (Charm slot)\n_Otherwise:_ **Coin** [+2]', need: { coin: 12 }, fx: [['coin', -12], ['chance', 0.34, [['gears', { n: 1, tier: [1, 2], slot: 'charm' }]], [['coin', 2], ['say', 'Pig. A young one.']]]], text: 'You unwrap it out of his sight, which is how he prefers it.' },
      { label: 'Look at the joints first', hint: 'Needs **Wits** [2]\n**Coin** [-12]\nGet 1 Uncommon or Rare piece of gear (Charm slot)', need: { attr: ['wits', 2], coin: 12 }, fx: [['coin', -12], ['gears', { n: 1, tier: [1, 2], slot: 'charm' }]], text: 'Two of them never held a pen. You buy the third.' },
      { label: 'Tell the queue what the other two are', hint: 'Needs **Presence** [2]\n**Coin** [+6]', need: { attr: ['presence', 2] }, fx: [['coin', 6]], text: 'He pays you to say it more quietly.' },
      { label: 'Buy nothing', fx: [], text: 'He wishes you the saint’s blessing, at no charge.' },
    ], from: 'relic-monger' },

  { id: 'saints-loan', group: 'door', name: 'The Saint’s Loan', fits: ['holy', 'under'], depth: 'any', tier: 2, who: 'bone-saint', art: 'finger-bone',
    line: 'The bones are owed to the parish. The parish is twelve people now.',
    hint: 'Pay coin to regain Nerve, or keep the relic for more maximum Nerve and a Burden.',
    behind: 'Pay 3 coin to regain 1 Nerve. Or keep it (Foul): gain 1 maximum Nerve, regain 1 Nerve, add 1 Guilt. Oathbound: the same without a Foul choice, with 1 Debt in place of the Guilt.',
    text: 'A finger in a glass, on a shelf anyone could reach. Nobody has.',
    options: [
      { label: 'Kiss it and put it back', hint: '**Coin** [-3]\n**Nerve** [+1]', need: { coin: 3 }, fx: [['coin', -3], ['nerve', 1]], text: 'The glass is cold. Something in you is not.' },
      { label: 'Swear to carry it to its parish', hint: 'Oathbound only\nMaximum **Nerve** [+1]\n**Nerve** [+1]\n**Debt** in your deck [+1!]', need: { trait: 'oathbound' }, fx: [['nerveMax', 1], ['nerve', 1], ['burden', 'debt', 1]], text: 'The sexton hands it over. He has your word, and he has written it down.' },
      { label: 'Keep it', hint: '**Foul**\nMaximum **Nerve** [+1]\n**Nerve** [+1]\n**Guilt** in your deck [+1!]', foul: true, fx: [['nerveMax', 1], ['nerve', 1], ['burden', 'guilt', 1]], text: 'It weighs nothing. Twelve people will go without.' },
      { label: 'Leave the dead their finger', fx: [], text: 'It points the way out. It always has.' },
    ], from: 'saints-loan' },

  { id: 'old-wound-teaches', group: 'door', name: 'The Old Wound Teaches', fits: ['war', 'hold', 'outcast'], depth: 'any', tier: 1, who: 'deserter', art: null,
    line: 'He has carried his since the ford. He shows you how to stand.',
    hint: 'Remove a Wound from your deck. It lowers your maximum Health a little.',
    behind: 'With a Wound: remove 1 Wound and lose 1 maximum Health. If you also pay 5 coin, upgrade 1 Guard card of your choice. Or pay 2 coin to regain 1 Nerve.',
    text: 'He sits with one leg out straight and watches how you set your weight down.',
    options: [
      { label: 'Learn to stand on it', hint: 'Needs a **Wound**\n**Wound** in your deck [-1!]\n**Maximum Health** [-1]', need: { burden: 'wound' }, fx: [['mend', 'wound', 1], ['max', -1]], text: 'It becomes a scar. He says a scar is a wound that has stopped arguing.' },
      { label: 'Bring him salve, and learn the rest', hint: '**Coin** [-5]\n**Wound** in your deck [-1!]\n**Maximum Health** [-1]\n**Upgrade** 1 card', need: { burden: 'wound', coin: 5 }, fx: [['coin', -5], ['mend', 'wound', 1], ['max', -1], ['upgrade', { n: 1 }]], text: 'He uses the salve on himself and spends the afternoon on your guard.' },
      { label: 'Sit and listen', hint: '**Coin** [-2]\n**Nerve** [+1]', need: { coin: 2 }, fx: [['coin', -2], ['nerve', 1]], text: 'He tells you about the ford. It takes the whole jug.' },
      { label: 'Leave him his fire', fx: [], text: 'He nods. He has nothing to teach a whole man.' },
    ], from: 'old-wound-teaches' },

  { id: 'wind-the-great-sling', group: 'door', name: 'Wind the Great Sling', fits: ['war'], depth: 'any', tier: 0, who: null, art: null,
    line: 'Forty men on the ropes of a trebuchet, and a gap where one fell.',
    hint: 'Lose Health for coin, and for an attack card upgrade if your Might is high. Or stake coin at even odds.',
    behind: 'Lose 5 Health and gain 8 coin. With Might 3 you also upgrade 1 attack card of your choice. Or stake 8 coin: 50 in 100 to gain 20 coin.',
    text: 'The arm creaks back a hand’s width at a time. Somebody is calling the stroke.',
    options: [
      { label: 'Take the dead man’s place', hint: '**Health** [-5]\n**Coin** [+8]\nTests **Might** [3]\n> _Pass:_ **upgrade** 1 card', fx: [['body', -5], ['coin', 8], ['test', 'might', 3, [['say', 'The master of engines notices, and shows you how weight is thrown.'], ['upgrade', { n: 1 }]], [['say', 'You are paid like the rest.']]]], text: 'The rope takes the skin off your hands by the third winding.' },
      { label: 'Buy a share in the sack', hint: '**Coin** [-8]\n_50 in 100:_ **Coin** [+20]', need: { coin: 8 }, fx: [['coin', -8], ['chance', 0.5, [['coin', 20], ['say', 'The wall comes down by evening.']], [['say', 'The wall stands. The tally stick is firewood.']]]], text: 'A notched stick, your half of it.' },
      { label: 'Watch it throw', fx: [], text: 'The stone goes over the wall. Something on the far side stops shouting.' },
    ], from: 'wind-the-great-sling' },

  { id: 'the-unburied', group: 'door', name: 'The Unburied', fits: ['war', 'ruin'], depth: 'any', tier: 0, who: null, art: 'shovel',
    line: 'A season in the open. The crows have finished; the rest is yours.',
    hint: 'Bury the dead to regain Nerve, or rob them for coin, gear, and a Dread, which is Foul.',
    behind: 'Bury them: lose 4 Health, regain 1 Nerve, and 34 in 100 that The Hired Blade joins you. With The Pilgrim: regain 1 Nerve and remove 1 Dread. Rob them (Foul): 12 coin, 1 Common piece of gear, and 1 Dread.',
    text: 'Eleven, in a row, where a line stood and then did not.',
    options: [
      { label: 'Bury them', hint: '**Health** [-4]\n**Nerve** [+1]\n_34 in 100:_ The Hired Blade joins you', fx: [['body', -4], ['nerve', 1], ['chance', 0.34, [['say', 'One of them is not dead.'], ['follower', 'hired-blade']], [['say', 'They are all as dead as they looked.']]]], text: 'Eleven pits, none of them deep.' },
      { label: 'Have the pilgrim say the words', hint: 'Needs The Pilgrim as a **follower**\n**Nerve** [+1]\n**Dread** in your deck [-1!]', need: { follower: 'pilgrim' }, fx: [['nerve', 1], ['mend', 'dread', 1]], text: 'He knows the long form. It takes until dark, and something lifts.' },
      { label: 'Go through what is left', hint: '**Foul**\n**Coin** [+12]\nGet 1 piece of gear\n**Dread** in your deck [+1!]', foul: true, fx: [['coin', 12], ['gears', { n: 1, tier: [0, 0] }], ['burden', 'dread', 1]], text: 'One of them had his eyes open. You remember which.' },
      { label: 'Pass by', fx: [], text: 'You are not the first to.' },
    ], from: 'the-unburied' },

  { id: 'sutlers-wagon', group: 'door', name: 'The Sutler’s Wagon', fits: ['war'], depth: 'any', tier: 0, who: 'camp-follower', art: null,
    line: 'Half now. The rest when somebody else has finished bleeding.',
    hint: 'Healing for coin, or healing and a card on credit, which adds a Debt to your deck.',
    behind: 'Pay 6 coin to heal 9 Health. Or heal 9 Health, choose 1 of 3 cards, and add 1 Debt to your deck. With Presence 2: pay 8 coin for the healing and the card, without the Debt.',
    text: 'A tilt cart, a pot on the boil, and a woman who has out-lasted four armies.',
    options: [
      { label: 'Eat and be bound up, coin down', hint: '**Coin** [-6]\n**Health** [+9]', need: { coin: 6 }, fx: [['coin', -6], ['heal', 9]], text: 'Broth, a clean rag, and no conversation.' },
      { label: 'Take it on the slate', hint: '**Health** [+9]\nChoose 1 of 3 cards\n**Debt** in your deck [+1!]', fx: [['heal', 9], ['cards', { n: 3, tier: [0, 1] }], ['burden', 'debt', 1]], text: 'She chalks your mark beside a great many others, most of them crossed through.' },
      { label: 'Talk her price down', hint: 'Needs **Presence** [2]\n**Coin** [-8]\n**Health** [+9]\nChoose 1 of 3 cards', need: { attr: ['presence', 2], coin: 8 }, fx: [['coin', -8], ['heal', 9], ['cards', { n: 3, tier: [0, 1] }]], text: 'She says you remind her of somebody. She does not say he lived.' },
      { label: 'Walk on hungry', fx: [], text: 'The smell follows you for a quarter mile.' },
    ], from: 'sutlers-wagon' },
];

// =====================================================================================================================
// DOORS of ruins and of places under the earth
// =====================================================================================================================
const DOORS_RUIN_UNDER = [
  { id: 'mosaic-floor', group: 'door', name: 'The Mosaic Floor', fits: ['ruin'], depth: 'any', tier: 0, who: null, art: 'crowbar',
    line: 'Gold tesserae, each the size of a tooth. Somebody has started already.',
    hint: 'Coin for Health. Finesse lowers the loss. Taking the most coin adds a Dread to your deck.',
    behind: 'Lose 5 Health to gain 12 coin, or lose only 2 Health with Finesse 3. Or lose 8 Health to gain 26 coin and add 1 Dread to your deck.',
    text: 'A face a room wide, looking up. One eye is already gone.',
    options: [
      { label: 'Pry up three', hint: '**Health** [-5]\n**Coin** [+12]', fx: [['body', -5], ['coin', 12]], text: 'They come up with the mortar, and with some skin off your fingers.' },
      { label: 'Lift three with careful hands', hint: 'Needs **Finesse** [3]\n**Health** [-2]\n**Coin** [+12]', need: { attr: ['finesse', 3] }, fx: [['body', -2], ['coin', 12]], text: 'A knife point, a slow twist. The old masons set them to come out that way.' },
      { label: 'Take the rest of the face', hint: '**Health** [-8]\n**Coin** [+26]\n**Dread** in your deck [+1!]', fx: [['body', -8], ['coin', 26], ['burden', 'dread', 1]], text: 'The picture is past mending now. Whatever it was a picture of has noticed.' },
      { label: 'Leave the floor', fx: [], text: 'The one eye watches you to the door.' },
    ], from: 'mosaic-floor' },

  { id: 'king-under-the-hill-lends', group: 'door', name: 'The King Under the Hill Lends', fits: ['ruin', 'under'], depth: 'any', tier: 2, who: 'barrow-wight', art: 'hoard-jar',
    line: 'He has gold and no use for it. He has uses for you.',
    hint: 'Coin now, paid for with Dread and Debt cards added to your deck.',
    behind: 'Gain 14 coin and add 1 Dread. Or gain 32 coin and add 2 Dread cards and 1 Debt. With Will 4: gain 20 coin and add 1 Dread.',
    text: 'The gold is heaped where he can see it. He does not blink, having nothing to blink with.',
    options: [
      { label: 'Take a little', hint: '**Coin** [+14]\n**Dread** in your deck [+1!]', fx: [['coin', 14], ['burden', 'dread', 1]], text: 'It is colder than coin should be, and it stays cold.' },
      { label: 'Take a great deal', hint: '**Coin** [+32]\n**Dread** in your deck [+2!]\n**Debt** in your deck [+1!]', fx: [['coin', 32], ['burden', 'dread', 2], ['burden', 'debt', 1]], text: 'He helps you carry it to the door. He is patient with debtors.' },
      { label: 'Name your own terms', hint: 'Needs **Will** [4]\n**Coin** [+20]\n**Dread** in your deck [+1!]', need: { attr: ['will', 4] }, fx: [['coin', 20], ['burden', 'dread', 1]], text: 'He has not been haggled with in six hundred years. He seems to enjoy it.' },
      { label: 'Leave his gold where it lies', fx: [], text: 'He watches you go as a man watches weather.' },
    ], from: 'king-under-the-hill-lends' },

  { id: 'break-the-seal', group: 'door', name: 'A Door Sealed From This Side', fits: ['ruin', 'under'], depth: 'mid', tier: 2, who: null, art: 'barrow-door',
    line: 'Lead in the cracks, and a saint’s name scratched over and over.',
    hint: 'A harder fight for a Rare card and gear. Nerve shows you the enemy’s cards first. Will removes a Dread.',
    behind: 'Fight an enemy 1 level stronger for 1 of 3 Rare cards and 1 of 2 Uncommon or Rare pieces of gear. Spend 1 Nerve first to see the enemy’s cards for rounds 1 to 3. With Will 3: regain 1 Nerve and remove 1 Dread, no fight.',
    text: 'The lead is newer than the door. The scratches are newer than the lead.',
    options: [
      { label: 'Break it', hint: 'Fight an enemy [1] level stronger\n> _If you win:_ a Rare card and a piece of gear', fx: [['fight', 'local', { of: ['wight', 'hangedmen', 'grave-bride'], lvl: 1, win: [['cards', { n: 3, tier: [2, 2] }], ['gears', { n: 2, tier: [1, 2] }]] }]], text: 'The lead tears like cloth. What is inside has been standing ready for some time.' },
      { label: 'Listen at it first', hint: '**Nerve** [-1]\nThen choose to fight or to leave', need: { nerve: 1 }, fx: [['nerve', -1], ['pick', [
        { label: 'Break it, knowing', hint: 'The same fight. You see the cards the enemy will play in rounds 1 to 3.', fx: [['fight', 'local', { of: ['wight', 'hangedmen', 'grave-bride'], lvl: 1, terms: { foresee: 3 }, win: [['cards', { n: 3, tier: [2, 2] }], ['gears', { n: 2, tier: [1, 2] }]] }]], text: 'You know how it will begin. It does not know that you know.' },
        { label: 'Leave it sealed', fx: [], text: 'You take your ear from the door. It goes on counting.' }], { title: 'At the sealed door', text: 'It has not stopped counting.' }]], text: 'Something inside is counting, slowly, in a voice with no breath in it.' },
      { label: 'Add your own seal', hint: 'Needs **Will** [3]\n**Nerve** [+1]\n**Dread** in your deck [-1!]', need: { attr: ['will', 3] }, fx: [['nerve', 1], ['mend', 'dread', 1]], text: 'You scratch the name once more, under the others. It holds a little better.' },
      { label: 'Leave it', fx: [], text: 'Whoever sealed it had reasons, and may have been right.' },
    ], from: 'break-the-seal' },

  { id: 'hollow-kings-seat', group: 'door', name: 'The Hollow King’s Seat', fits: ['ruin', 'under'], depth: 'late', tier: 4, who: 'hollow-king', art: 'crown',
    line: 'Every barrow in the land faces this chair.',
    hint: 'A trade of attributes and maximum Health that removes every Dread, or a much harder fight for Rare rewards.',
    behind: 'Sit: gain 1 Will, remove every Dread, lose 1 Presence, lose 4 maximum Health. Or fight an enemy 2 levels stronger. You cannot yield. If you win: 1 of 3 Rare or Legendary cards and 1 of 2 Rare or Legendary pieces of gear.',
    text: 'Black stone, worn hollow where a back has rested. The crown lies on the seat like a thing left to keep a place.',
    options: [
      { label: 'Sit', hint: '**Will** [+1]\nRemoves every **Dread** from your deck\n**Presence** [-1]\n**Maximum Health** [-4]', fx: [['attr', 'will', 1], ['mend', 'dread', 'all'], ['attr', 'presence', -1], ['max', -4]], text: 'It is cold, and it fits. From now on the living see it on you.' },
      { label: 'Stand before it and give your name', hint: 'Fight an enemy [2] levels stronger\n> You cannot **yield**\n> _If you win:_ a Rare card and gear', fx: [['fight', 'local', { of: ['wight', 'grave-bride'], lvl: 2, terms: { noYield: true }, win: [['cards', { n: 3, tier: [2, 3] }], ['gears', { n: 2, tier: [2, 3] }]] }]], text: 'The heir before you gets up to hear it.' },
      { label: 'Back out the way you came', fx: [], text: 'You do not turn your back on it until the stair.' },
    ], from: 'hollow-kings-seat', later: 'The trait Heir to Ash: the Dead do nothing in round 1 against you, every Dread becomes a card that gives Hex, and every price among the living is half as much again.' },

  { id: 'hire-a-light', group: 'door', name: 'Hire a Light', fits: ['under', 'ruin'], depth: 'any', tier: 0, who: 'torchbearer', art: 'torch',
    line: 'A boy with a torch and a price. The price changes at the bottom.',
    hint: 'The Torchbearer as a follower for coin, cheaper with Presence. Or gear for the Pack slot.',
    behind: 'Pay 7 coin, or 4 coin with Presence 2, and The Torchbearer joins you. Or pay 5 coin and choose 1 of 2 Common pieces of gear for the Pack slot.',
    text: 'He names a figure and looks at the dark behind you while you think about it.',
    options: [
      { label: 'Pay what he asks', hint: '**Coin** [-7]\nThe Torchbearer joins you', need: { coin: 7, room: true }, fx: [['coin', -7], ['follower', 'torchbearer']], text: 'Halfway down he asks for double. You have already paid it.' },
      { label: 'Hold him to the first price', hint: 'Needs **Presence** [2]\n**Coin** [-4]\nThe Torchbearer joins you', need: { attr: ['presence', 2], coin: 4, room: true }, fx: [['coin', -4], ['follower', 'torchbearer']], text: 'Halfway down he asks for double. You look at him until he stops asking.' },
      { label: 'Buy the torches and not the boy', hint: '**Coin** [-5]\nChoose 1 of 2 pieces of gear (Pack slot)', need: { coin: 5 }, fx: [['coin', -5], ['gears', { n: 2, tier: [0, 0], slot: 'pack' }]], text: 'He sells you his stock and goes home to make more.' },
      { label: 'Go down dark', fx: [], text: 'He shrugs. He has been paid to fetch people out as well.' },
    ], from: 'hire-a-light' },

  { id: 'knockers-share', group: 'door', name: 'The Knockers’ Share', fits: ['under'], depth: 'any', tier: 0, who: null, art: 'lantern',
    line: 'The miners leave a crust at every gallery mouth. Ask them why.',
    hint: 'Coin for Nerve and healing, Health for coin with Wits, or Nerve and a fight with hidden enemy cards.',
    behind: 'Pay 3 coin to regain 1 Nerve and heal 4 Health. With Wits 2: lose 3 Health and gain 14 coin. Or regain 1 Nerve and fight now without seeing the enemy’s cards. Winning pays 10 coin more.',
    text: 'A row of crusts on a ledge, none of them mouldy, none of them old.',
    options: [
      { label: 'Leave them something', hint: '**Coin** [-3]\n**Nerve** [+1]\n**Health** [+4]', need: { coin: 3 }, fx: [['coin', -3], ['nerve', 1], ['heal', 4]], text: 'In the morning the crust is gone and your boots have been set straight.' },
      { label: 'Knock back, in their count', hint: 'Needs **Wits** [2]\n**Health** [-3]\n**Coin** [+14]', need: { attr: ['wits', 2] }, fx: [['body', -3], ['coin', 14]], text: 'Three, then three. They answer from the left wall, and the left wall is silver.' },
      { label: 'Leave nothing, and say so', hint: '**Nerve** [+1]\nA fight with hidden enemy cards\n> _If you win:_ **Coin** [+10] more', fx: [['nerve', 1], ['fight', 'local', { of: ['knocker'], lvl: 0, terms: { hidden: true }, win: [['coin', 10]] }]], text: 'You say it aloud. The flame leans over and goes out.' },
      { label: 'Step over the crusts', fx: [], text: 'You touch nothing. Nothing touches you.' },
    ], from: 'knockers-share' },

  { id: 'work-the-seam', group: 'door', name: 'Work the Seam', fits: ['under'], depth: 'any', tier: 0, who: null, art: 'rockfall',
    line: 'Silver, they say. The props say otherwise.',
    hint: 'Coin for Health. Digging further risks more Health and a Wound. Coin or Might makes it safe.',
    behind: 'Lose 3 Health for 8 coin. Then you may go on: 66 in 100 for 14 coin, otherwise lose 6 Health and add 1 Wound. Or pay 4 coin and lose 5 Health for 22 coin. With Might 3: lose 3 Health for 14 coin.',
    text: 'A face of grey rock with a bright thread in it, and a roof held up by habit.',
    options: [
      { label: 'Fill a basket', hint: '**Health** [-3]\n**Coin** [+8]\nThen you may risk a second basket', fx: [['body', -3], ['coin', 8], ['pick', [
        { label: 'Go on under the bad roof', hint: '66 in 100: gain 14 coin. Otherwise: lose 6 Health and add 1 Wound to your deck.', fx: [['chance', 0.66, [['coin', 14]], [['body', -6], ['burden', 'wound', 1], ['say', 'The roof comes down on your shoulder.']]]], text: 'The props creak. You keep cutting.' },
        { label: 'Carry it up', fx: [], text: 'The tally-man weighs it twice.' }], { title: 'The second basket', text: 'The bright thread runs on, under a roof that is mostly props.' }]], text: 'The first basket comes easily. The first always does.' },
      { label: 'Set props first, then dig it out', hint: '**Coin** [-4]\n**Health** [-5]\n**Coin** [+22]', need: { coin: 4 }, fx: [['coin', -4], ['body', -5], ['coin', 22]], text: 'Slow, dull, and nothing falls on you.' },
      { label: 'Swing the big pick', hint: 'Needs **Might** [3]\n**Health** [-3]\n**Coin** [+14]', need: { attr: ['might', 3] }, fx: [['body', -3], ['coin', 14]], text: 'It takes two men to lift it. You are in a hurry.' },
      { label: 'Leave it to the miners', fx: [], text: 'They watch you go with something like respect.' },
    ], from: 'work-the-seam' },

  { id: 'drown-the-paper', group: 'door', name: 'Drown the Paper', fits: ['under', 'water'], depth: 'any', tier: 1, who: null, art: 'bad-water',
    line: 'Black water at the bottom of the workings. It has taken wills and bailiffs.',
    hint: 'Remove every Debt from your deck. A harder fight may follow unless your Finesse is high.',
    behind: 'With a Debt: remove every Debt, then 50 in 100 for a fight against an enemy 1 level stronger. With Finesse 3 there is no fight. Or pay 3 coin to regain 1 Nerve.',
    text: 'No ripple, no far side. A stone dropped in makes no sound you can wait for.',
    options: [
      { label: 'Drown it', hint: 'Needs a **Debt**\nRemoves every **Debt** from your deck\n_50 in 100:_ fight an enemy [1] level stronger', need: { burden: 'debt' }, fx: [['mend', 'debt', 'all'], ['chance', 0.5, [['say', 'Nobody saw. Paper does not float.']], [['say', 'A man with a tally stick is waiting at the top.'], ['fight', 'local', { of: ['drowned', 'lampreys', 'weirthing'], lvl: 1 }]]]], text: 'It goes down white and is gone.' },
      { label: 'Drown it, and go out by the old side tunnel', hint: 'Needs **Finesse** [3]\nNeeds a **Debt**\nRemoves every **Debt** from your deck', need: { burden: 'debt', attr: ['finesse', 3] }, fx: [['mend', 'debt', 'all']], text: 'Nobody sees you go in. Nobody sees you come out.' },
      { label: 'Throw in a coin for whoever is down there', hint: '**Coin** [-3]\n**Nerve** [+1]', need: { coin: 3 }, fx: [['coin', -3], ['nerve', 1]], text: 'You do not hear it land. You feel better anyway.' },
      { label: 'Step back from the edge', fx: [], text: 'The water does not mind either way.' },
    ], from: 'drown-the-paper' },
];

// =====================================================================================================================
// DOORS of the wild, of water, and of uncanny places
// =====================================================================================================================
const DOORS_WILD_WATER_UNCANNY = [
  { id: 'witch-bottle', group: 'door', name: 'The Witch-Bottle', fits: ['uncanny', 'wild'], depth: 'any', tier: 2, who: 'bog-witch', art: 'flask',
    line: 'Pins, hair, a little of your own water, and the right word.',
    hint: 'Give up a curse card for a fight against an enemy that starts with Hex. Or buy a curse card.',
    behind: 'Remove 1 curse card of your choice from your deck and fight now. The enemy starts the fight with 12 Hex, and winning pays 12 coin more. Or pay 8 coin and choose 1 of 3 curse cards.',
    text: 'She has the bottle ready. She had it ready before you knocked.',
    options: [
      { label: 'Fill the bottle and call him out', hint: 'Removes 1 **curse** card\nFight an enemy with [12] **Hex**\n> _If you win:_ **Coin** [+12] more', need: { card: { type: 'curse' } }, fx: [['remove', { n: 1, burden: false, type: 'curse' }], ['fight', 'local', { of: ['hedgewitch', 'fevered', 'cult-acolytes', 'summoner'], lvl: 0, terms: { hex: 12 }, win: [['coin', 12]] }]], text: 'She buries it under the threshold. What comes through the door is already sick.' },
      { label: 'Buy the word and not the bottle', hint: '**Coin** [-8]\nChoose 1 of 3 **curse** cards', need: { coin: 8 }, fx: [['coin', -8], ['cards', { n: 3, tier: [0, 2], type: 'curse', school: 'any' }]], text: 'She teaches it the way you would teach a dog. It works.' },
      { label: 'Thank her and go', fx: [], text: 'She corks the bottle. It will keep.' },
    ], from: 'witch-bottle', later: 'The bottle laid on the fight at the way out, not on a fight now: that enemy begins with the card played on it three times.' },

  { id: 'drowning-stone', group: 'door', name: 'The Drowning Stone', fits: ['uncanny', 'water', 'wild'], depth: 'any', tier: 2, who: null, art: 'bad-water',
    line: 'A flat stone in black water. It takes weight, and gives some back.',
    hint: 'Remove Burdens from your deck for coin, or for a card and Health.',
    behind: 'With a Burden: pay 6 coin to remove your newest Burden. Or pay 16 coin to remove every Burden of 1 kind you choose. Or lose 5 Health and remove 1 card of your choice to remove your 2 newest Burdens.',
    text: 'Whatever is set on it sinks, stone and all, and the stone comes back alone.',
    options: [
      { label: 'Leave a handful of coin', hint: 'Needs a **Burden**\n**Coin** [-6]\nYour newest **Burden** is removed', need: { burden: 'any', coin: 6 }, fx: [['coin', -6], ['mend', 'any', 1]], text: 'It goes under. Something you carried goes with it.' },
      { label: 'Leave a full purse', hint: 'Needs a **Burden**\n**Coin** [-16]\nRemoves every **Burden** of 1 kind you choose', need: { burden: 'any', coin: 16 }, fx: [['coin', -16], ['pick', [
        { label: 'Let it take the Wounds', hint: 'Needs a Wound. Remove every Wound.', need: { burden: 'wound' }, fx: [['mend', 'wound', 'all']], text: 'The water is red for a moment, then black again.' },
        { label: 'Let it take the Dread', hint: 'Needs a Dread. Remove every Dread.', need: { burden: 'dread' }, fx: [['mend', 'dread', 'all']], text: 'The quiet afterwards is only quiet.' },
        { label: 'Let it take the Debts', hint: 'Needs a Debt. Remove every Debt.', need: { burden: 'debt' }, fx: [['mend', 'debt', 'all']], text: 'Paper does drown, here.' },
        { label: 'Let it take the Guilt', hint: 'Needs a Guilt. Remove every Guilt.', need: { burden: 'guilt' }, fx: [['mend', 'guilt', 'all']], text: 'You remember all of it. It no longer remembers you.' },
        { label: 'Take the purse back', hint: 'You get your 16 coin back. Nothing is removed.', fx: [['coin', 16]], text: 'The stone comes up with it, wet, and not a coin short.' }], { title: 'What the stone takes', text: 'It will take one kind of weight from you, and all of that kind.' }]], text: 'The stone goes down slowly under the weight, and waits.' },
      { label: 'Leave a card you value', hint: '**Health** [-5]\nRemoves 1 card of your choice\nYour [2] newest **Burdens** are removed', need: { burden: 'any' }, fx: [['body', -5], ['remove', { n: 1, burden: false }], ['mend', 'any', 2]], text: 'You wade out with it. You wade back lighter by more than one thing.' },
      { label: 'Leave nothing', fx: [], text: 'The stone lies flat and dry and patient.' },
    ], from: 'drowning-stone', later: 'An effect that takes a piece of gear of the player’s choice: common gear lifts one burden, uncommon every burden of one kind, rare every burden and 1 to an attribute.' },

  { id: 'the-bone-fire', group: 'door', name: 'The Bone-Fire', fits: ['wild', 'uncanny', 'outcast'], depth: 'any', tier: 0, who: null, art: null,
    line: 'They burn what the year has finished with. It is not all bones.',
    hint: 'Remove a card and lose Health to upgrade another card. Or lose Health to remove a Burden.',
    behind: 'Lose 5 Health: remove 1 card of your choice and upgrade 1 card of your choice. Or lose 9 Health: remove 2 cards and upgrade 2 cards. With a Burden: lose 4 Health to remove 1 Burden of your choice.',
    text: 'A fire on a hill, taller than a man. People come up, throw something in, and go down without speaking.',
    options: [
      { label: 'Give it one card', hint: '**Health** [-5]\nRemoves 1 card of your choice\n**Upgrade** 1 card of your choice\n> It becomes a **special edition**: Gold dust', fx: [['body', -5], ['remove', { n: 1, burden: false }], ['upgrade', { n: 1, ed: 'dust' }]], text: 'It burns green. Something else you carry burns a little brighter.' },
      { label: 'Give it two', hint: '**Health** [-9]\nRemoves 2 cards of your choice\n**Upgrade** 2 cards of your choice', fx: [['body', -9], ['remove', { n: 2, burden: false }], ['upgrade', { n: 2 }]], text: 'You go down the hill with less, and it is worth more.' },
      { label: 'Give it a burden', hint: 'Needs a **Burden**\n**Health** [-4]\nRemoves 1 **Burden** of your choice from your deck', need: { burden: 'any' }, fx: [['body', -4], ['remove', { n: 1, burden: 'only' }]], text: 'The fire spits. It does not like the taste, and takes it out on you.' },
      { label: 'Warm your hands', fx: [], text: 'Nobody minds. Nobody makes room either.' },
    ], from: 'the-bone-fire' },

  { id: 'hang-it-on-the-oak', group: 'door', name: 'Hang It on the Oak', fits: ['wild', 'uncanny'], depth: 'any', tier: 2, who: null, art: null,
    line: 'Rags, shoes, a rusted sword. Each a thing somebody could carry no further.',
    hint: 'Swap a card of yours for a new card, for Nerve. Or remove a Burden and lose maximum Health.',
    behind: 'Spend 1 Nerve: remove 1 card of your choice, then choose 1 of 3 cards from any school. With a Burden: remove 1 Burden of your choice and lose 2 maximum Health.',
    text: 'Three things hang low enough to reach. They turn, though there is no wind.',
    options: [
      { label: 'Hang one of yours, and take one down', hint: '**Nerve** [-1]\nRemoves 1 card of your choice\nChoose 1 of 3 cards', need: { nerve: 1 }, fx: [['nerve', -1], ['remove', { n: 1, burden: false }], ['cards', { n: 3, tier: [0, 2], school: 'any' }]], text: 'Yours hangs there turning. Somebody will take it down in their turn.' },
      { label: 'Hang a burden', hint: 'Needs a **Burden**\nRemoves 1 **Burden** of your choice from your deck\n**Maximum Health** [-2]', need: { burden: 'any' }, fx: [['remove', { n: 1, burden: 'only' }], ['max', -2]], text: 'The bough dips under it. You straighten, not quite all the way.' },
      { label: 'Touch nothing', fx: [], text: 'The oak has all the time there is.' },
    ], from: 'hang-it-on-the-oak' },

  { id: 'sleep-inside-the-ring', group: 'door', name: 'Sleep Inside the Ring', fits: ['uncanny'], depth: 'any', tier: 2, who: null, art: null,
    line: 'Dry ground, no wind, and nobody local will go near it.',
    hint: 'Healing, then a choice between dreams. Each dream gives something and takes something.',
    behind: 'Heal 6 Health, then choose 1. Teeth: gain 1 Might, lose 1 Presence. Water: remove 1 card of your choice and your newest Burden, lose 2 maximum Health. Crown: open 1 of 3 schools, add 1 Dread.',
    text: 'The grass inside is a different green. Your shadow gets there first.',
    options: [
      { label: 'Lie down inside', hint: '**Health** [+6]\nThen choose 1 of 3 dreams\n> Each gives and takes something', fx: [['heal', 6], ['pick', [
        { label: 'Teeth', hint: 'Gain 1 Might. Lose 1 Presence.', fx: [['attr', 'might', 1], ['attr', 'presence', -1]], text: 'You wake with an aching jaw and hands that close harder. People look at you a moment less.' },
        { label: 'Water', hint: 'Remove 1 card of your choice and your newest Burden. Lose 2 maximum Health.', fx: [['remove', { n: 1, burden: false }], ['mend', 'any', 1], ['max', -2]], text: 'Two things you carried are gone, one you chose and one it chose. So is a little of you.' },
        { label: 'Crown', hint: 'Open 1 of 3 schools: its cards can be offered to you. Add 1 Dread to your deck.', fx: [['school'], ['burden', 'dread', 1]], text: 'You wake knowing a thing nobody taught you. Something woke with you.' }], { title: 'The dream', text: 'Three things stand at the edge of sleep. You may go toward one.' }]], text: 'You sleep at once, and deeply, and not alone.' },
      { label: 'Sleep outside the stones', fx: [], text: 'The ground is wet and the wind finds you. Nothing dreams you.' },
    ], from: 'sleep-inside-the-ring' },

  { id: 'well-that-weighs', group: 'door', name: 'The Well That Weighs', fits: ['uncanny'], depth: 'any', tier: 2, who: null, art: null,
    line: 'Throw in what you can spare. It knows the difference.',
    hint: 'Pay coin for healing, for a Burden removed, or for a charm. More coin buys more.',
    behind: 'Pay 6 coin to heal 9 Health. With a Burden, pay 12 coin: your newest Burden is removed and you heal 3 Health. Or pay 20 coin: choose 1 of 2 Uncommon or Rare pieces of gear for the Charm slot and regain 1 Nerve.',
    text: 'No rope, no bucket. A long way down, something is listening for the splash.',
    options: [
      { label: 'A handful', hint: '**Coin** [-6]\n**Health** [+9]', need: { coin: 6 }, fx: [['coin', -6], ['heal', 9]], text: 'A bucket comes up full of clean water. You had not lowered one.' },
      { label: 'A fistful', hint: 'Needs a **Burden**\n**Coin** [-12]\nYour newest **Burden** is removed\n**Health** [+3]', need: { burden: 'any', coin: 12 }, fx: [['coin', -12], ['mend', 'any', 1], ['heal', 3]], text: 'Something you carried is at the bottom now. You hear it land.' },
      { label: 'The purse', hint: '**Coin** [-20]\nChoose 1 of 2 pieces of gear (Charm slot)\n**Nerve** [+1]', need: { coin: 20 }, fx: [['coin', -20], ['gears', { n: 2, tier: [1, 2], slot: 'charm' }], ['nerve', 1]], text: 'The bucket comes up with something in it, wet and old and meant for you.' },
      { label: 'Keep your coin dry', fx: [], text: 'The listening goes on a while after you leave.' },
    ], from: 'well-that-weighs' },

  { id: 'follow-the-lantern', group: 'door', name: 'Follow the Lantern', fits: ['wild', 'uncanny', 'water'], depth: 'any', tier: 2, who: 'lantern-ghost', art: 'lantern',
    line: 'A light over the mere, patient as a hired guide.',
    hint: 'Lose Health to reach a choice of coin, a charm, or a card. Low Will adds a Dread to your deck.',
    behind: 'Lose 5 Health. Tests Will 3: if you fail, add 1 Dread to your deck. Then choose 1: 18 coin, 1 of 2 Uncommon or Rare pieces of gear for the Charm slot, or 1 of 3 Uncommon or Rare cards.',
    text: 'It stops when you stop. It moves off when you take a step.',
    options: [
      { label: 'Follow it', hint: '**Health** [-5]\nTests **Will** [3]\n> _Fail:_ **Dread** in your deck [+1!]\nThen choose 1 of 3 rewards', fx: [['body', -5], ['test', 'will', 3, [['say', 'You do not look at what holds the light.']], [['burden', 'dread', 1], ['say', 'You look, once, at what holds the light.']]], ['pick', [
        { label: 'The silver', hint: 'Gain 18 coin.', fx: [['coin', 18]], text: 'Black with age, and heavy, and real.' },
        { label: 'The thing on a chain', hint: 'Choose 1 of 2 Uncommon or Rare pieces of gear (Charm slot).', fx: [['gears', { n: 2, tier: [1, 2], slot: 'charm' }]], text: 'It was round somebody’s neck. It is not now.' },
        { label: 'The book in oilcloth', hint: 'Choose 1 of 3 Uncommon or Rare cards.', fx: [['cards', { n: 3, tier: [1, 2] }]], text: 'Dry, after all this time. Somebody wrapped it to be found.' }], { title: 'Where the light stops', text: 'Three things lie on the island. It lets you take one.' }]], text: 'Reeds, then water to the knee, then an island that is on no map.' },
      { label: 'Watch it from the bank', fx: [], text: 'It waits a while, then goes to find somebody else.' },
    ], from: 'follow-the-lantern' },

  { id: 'wildmans-barter', group: 'door', name: 'The Wildman’s Barter', fits: ['wild'], depth: 'early', tier: 0, who: 'wildman', art: null,
    line: 'He has no use for coin. He bit one once.',
    hint: 'Trade without coin: a card for healing, or Health for gear. The Stray Hound earns you healing.',
    behind: 'Remove 1 card of your choice to heal 5 Health. Or lose 4 Health and choose 1 of 2 pieces of gear. With Might 3: lose 2 Health and choose 1 of 2 pieces of gear for the Worn slot. With The Stray Hound: heal 6 Health.',
    text: 'Hides on a line, meat on a spit, and a man who watches your hands and not your face.',
    options: [
      { label: 'Show him how a thing is done', hint: 'Removes 1 card of your choice\n**Health** [+5]', fx: [['remove', { n: 1, burden: false }], ['heal', 5]], text: 'He watches once and has it. You find you no longer do. He feeds you for the lesson.' },
      { label: 'Walk his traplines for him', hint: '**Health** [-4]\nChoose 1 of 2 pieces of gear', fx: [['body', -4], ['gears', { n: 2, tier: [0, 1] }]], text: 'A day in thorn and bog water. He pays in what he has made, and lets you choose.' },
      { label: 'Wrestle him for the hide coat', hint: 'Needs **Might** [3]\n**Health** [-2]\nChoose 1 of 2 pieces of gear (Worn slot)', need: { attr: ['might', 3] }, fx: [['body', -2], ['gears', { n: 2, tier: [0, 1], slot: 'body' }]], text: 'He laughs the whole time. He laughs when he loses.' },
      { label: 'Let the hound make the introductions', hint: 'Needs The Stray Hound as a **follower**, or The Hound in your deck\n**Health** [+6]', need: { follower: 'hound' }, fx: [['heal', 6]], text: 'He likes the dog. You are fed because you came with it.' },
      { label: 'Hold up empty hands and go', fx: [], text: 'He goes back to his spit.' },
    ], from: 'wildmans-barter' },

  { id: 'fishwifes-credit', group: 'door', name: 'The Fishwife’s Credit', fits: ['water'], depth: 'early', tier: 0, who: null, art: null,
    line: 'She gives credit to anyone. She has six sons.',
    hint: 'Healing and gear on credit, which adds a Debt to your deck. Or healing for coin. A Debt can be paid off here.',
    behind: 'Heal 8 Health, choose 1 of 2 pieces of gear, and add 1 Debt to your deck. Or pay 5 coin to heal 8 Health. With a Debt: pay 8 coin to remove 1 Debt and heal 4 Health.',
    text: 'Smoked eel on a string, a slate behind her, and a boy mending nets who is larger than you.',
    options: [
      { label: 'Take the basket on the slate', hint: '**Health** [+8]\nChoose 1 of 2 pieces of gear\n**Debt** in your deck [+1!]', fx: [['heal', 8], ['gears', { n: 2, tier: [0, 1] }], ['burden', 'debt', 1]], text: 'She writes your mark. One of the sons looks up to learn your face.' },
      { label: 'Pay coin like a stranger', hint: '**Coin** [-5]\n**Health** [+8]', need: { coin: 5 }, fx: [['coin', -5], ['heal', 8]], text: 'Eel, black bread, and no questions.' },
      { label: 'Settle the slate', hint: 'Needs a **Debt**\n**Coin** [-8]\n**Debt** in your deck [-1!]\n**Health** [+4]', need: { burden: 'debt', coin: 8 }, fx: [['coin', -8], ['mend', 'debt', 1], ['heal', 4]], text: 'She rubs out a mark and puts an eel in your hand for luck.' },
      { label: 'Buy nothing', fx: [], text: 'She says the offer keeps. So do the sons.' },
    ], from: 'fishwifes-credit' },

  { id: 'rake-the-pans', group: 'door', name: 'Rake the Pans', fits: ['water'], depth: 'early', tier: 0, who: null, art: null,
    line: 'Salt is worth more than the men who rake it.',
    hint: 'Lose Health for coin. Might earns more coin. With a Wound you lose more Health and the Wound is removed.',
    behind: 'Lose 3 Health to gain 9 coin, or 15 coin with Might 3. With a Wound: lose 6 Health, gain 9 coin, and remove 1 Wound.',
    text: 'Grey flats to the horizon, white squares on them, and bent backs in every square.',
    options: [
      { label: 'Rake a day', hint: '**Health** [-3]\n**Coin** [+9]', fx: [['body', -3], ['coin', 9]], text: 'Your hands crack by noon. The pay is counted out in the dark.' },
      { label: 'Rake for two', hint: 'Needs **Might** [3]\n**Health** [-3]\n**Coin** [+15]', need: { attr: ['might', 3] }, fx: [['body', -3], ['coin', 15]], text: 'The overseer gives you the long rake and the wage that goes with it.' },
      { label: 'Rake with the Wound open', hint: 'Needs a **Wound**\n**Health** [-6]\n**Coin** [+9]\n**Wound** in your deck [-1!]', need: { burden: 'wound' }, fx: [['body', -6], ['coin', 9], ['mend', 'wound', 1]], text: 'The salt finds it by noon. By dusk it is clean, and you have said everything you know.' },
      { label: 'Leave the pans', fx: [], text: 'There is always another back.' },
    ], from: 'rake-the-pans' },

  { id: 'false-beacon', group: 'door', name: 'The False Beacon', fits: ['water'], depth: 'any', tier: 1, who: 'reaver-chief', art: 'lantern',
    line: 'A lantern on a pole, swung where the harbour light should be.',
    hint: 'Much coin and a Guilt by a Foul choice, or a fight for coin and Nerve.',
    behind: 'Join the wreckers (Foul): gain 22 coin and add 1 Guilt, and 34 in 100 that 1 Dread is added as well. Or fight now. If you win, gain 12 coin more and regain 1 Nerve.',
    text: 'Men stand on the shingle with hooks and sacks, and swing a lantern on a pole. They are looking out at a sail.',
    options: [
      { label: 'Take a turn at the pole', hint: '**Foul**\n**Coin** [+22]\n**Guilt** in your deck [+1!]\n_34 in 100:_ **Dread** in your deck [+1!] as well', foul: true, fx: [['coin', 22], ['burden', 'guilt', 1], ['chance', 0.34, [['burden', 'dread', 1], ['say', 'One of the drowned comes in with the casks, and looks at you.']], [['say', 'Casks, bolt cloth, a sea-chest. No faces.']]]], text: 'She strikes a little before midnight.' },
      { label: 'Put the light out', hint: 'A fight\n> _If you win:_ **Coin** [+12] more and **Nerve** [+1]', fx: [['fight', 'local', { of: ['reavers', 'footpad', 'cutpurses'], lvl: 0, win: [['coin', 12], ['nerve', 1]] }]], text: 'You kick the pole down. The men round it had been counting on that ship.' },
      { label: 'Walk the other way', fx: [], text: 'You hear it strike, later, from a long way inland.' },
    ], from: 'false-beacon' },
];

// =====================================================================================================================
// UNKNOWNS that fit any place
// =====================================================================================================================
const UNKNOWNS_ANY = [
  { id: 'riders-behind', group: 'unknown', name: 'Riders Behind', fits: ['any'], depth: 'any', tier: 0, who: null, art: null,
    line: 'Dust on the road behind, and it is keeping your pace.',
    hint: 'You are followed. Pay Nerve, Health, or coin to avoid a fight, or choose how the fight begins.',
    behind: 'Avoid the fight for 1 Nerve, 4 Health, or 5 coin. Or fight now and start with 8 Guard. Winning pays 12 coin more. Or fight now against an enemy that starts with 6 Guard.',
    text: 'Dust on the road behind, and it is keeping your pace. Three of them, riding easy. They have no need to hurry.',
    options: [
      { label: 'Lie in a ditch until they pass', hint: '**Nerve** [-1]\nNo fight', need: { nerve: 1 }, fx: [['nerve', -1]], text: 'Hooves, a pause, hooves again. You count to five hundred before you breathe.' },
      { label: 'Outrun them', hint: '**Health** [-4]\nNo fight', fx: [['body', -4]], text: 'You lose them by dark, and most of the skin off your heels.' },
      { label: 'Pay a shepherd to point the wrong way', hint: '**Coin** [-5]\nNo fight', need: { coin: 5 }, fx: [['coin', -5]], text: 'He does. He would have done it for 2.' },
      { label: 'Choose your ground and wait', hint: 'A fight\n> You start with [8] **Guard**\n> _If you win:_ **Coin** [+12] more', fx: [['fight', 'local', { of: ['reavers', 'men-at-arms', 'crossbowmen', 'levy'], lvl: 0, terms: { guard: 8 }, win: [['coin', 12]] }]], text: 'They come up the hill into the sun. Their horses sell well.' },
      { label: 'Walk on and let them come up', hint: 'A fight\n> The enemy starts with [6] **Guard**', fx: [['fight', 'local', { of: ['reavers', 'men-at-arms', 'crossbowmen', 'levy'], lvl: 0, terms: { foeGuard: 6 } }]], text: 'They ride round you once before anybody speaks.' },
    ], from: 'riders-behind' },

  { id: 'they-have-heard-of-you', group: 'unknown', name: 'They Have Heard of You', fits: ['any'], depth: 'mid', tier: 1, who: 'duelist', art: null,
    line: 'A young man with a new sword has been waiting for your name.',
    hint: 'A challenger. A fight for coin and Nerve, or a new follower if your Presence is high enough.',
    behind: 'Fight now. If you win, gain 8 coin more and regain 1 Nerve. With Presence 2: pay 4 coin and The Squire joins you. With a Wound: regain 1 Nerve, no fight. Or walk past: nothing happens.',
    text: 'A young man with a new sword has been waiting for your name. He has practised what he is going to say. He says it badly.',
    options: [
      { label: 'Give him his fight', hint: 'A fight\n> _If you win:_ **Coin** [+8] more and **Nerve** [+1]', fx: [['fight', 'local', { of: ['duellist', 'champion', 'kinsman'], lvl: 0, win: [['coin', 8], ['nerve', 1]] }]], text: 'He salutes. Somebody taught him that much.' },
      { label: 'Talk him out of it', hint: 'Needs **Presence** [2]\n**Coin** [-4]\nThe Squire joins you', need: { attr: ['presence', 2], coin: 4, room: true }, fx: [['coin', -4], ['follower', 'squire']], text: 'He follows you instead. He carries your shield and counts your yields.' },
      { label: 'Show him the Wound, and what it cost', hint: 'Needs a **Wound**\n**Nerve** [+1]\nNo fight', need: { burden: 'wound' }, fx: [['nerve', 1]], text: 'He looks at it for some time. He goes home alive.' },
      { label: 'Walk past him', fx: [], text: 'He tells it his way. In his telling you were taller, and afraid.' },
    ], from: 'they-have-heard-of-you' },

  { id: 'what-he-left', group: 'unknown', name: 'What He Left', fits: ['any'], depth: 'any', tier: 1, who: null, art: null,
    line: 'A woman is going through a dead man’s pockets at the gate.',
    hint: 'Give coin to regain Nerve and remove a Guilt, trade Nerve for a card, or walk past and risk a Guilt.',
    behind: 'Pay 8 coin to regain 1 Nerve and remove 1 Guilt. With Presence 2: spend 1 Nerve and choose 1 of 3 cards. Or walk past: 34 in 100 that 1 Guilt is added to your deck.',
    text: 'A woman is going through a dead man’s pockets at the gate. She looks up, and does not ask whether it was you.',
    options: [
      { label: 'Give her what you took from him', hint: '**Coin** [-8]\n**Nerve** [+1]\n**Guilt** in your deck [-1!]', need: { coin: 8 }, fx: [['coin', -8], ['nerve', 1], ['mend', 'guilt', 1]], text: 'She counts it. It is the right amount, which tells her everything.' },
      { label: 'Tell her how he died', hint: 'Needs **Presence** [2]\n**Nerve** [-1]\nChoose 1 of 3 cards', need: { attr: ['presence', 2], nerve: 1 }, fx: [['nerve', -1], ['cards', { n: 3, tier: [0, 1] }]], text: 'She nods. She gives you what he would have used on you, had he been quicker.' },
      { label: 'Walk past', hint: '_34 in 100:_ **Guilt** in your deck [+1!]', fx: [['chance', 0.66, [['say', 'You do not look back. It is not hard.']], [['burden', 'guilt', 1], ['say', 'You look back once. That is enough.']]]], text: 'She goes on with the pockets.' },
    ], from: 'what-he-left' },

  { id: 'you-saw-it-done', group: 'unknown', name: 'You Saw It Done', fits: ['any'], depth: 'any', tier: 0, who: null, art: null,
    line: 'You watched a man do a thing he will hang for. He knows you watched.',
    hint: 'Coin and a Guilt by a Foul choice, coin with a risk to your Health, or Nerve for a card.',
    behind: 'Name a price (Foul): gain 12 coin and add 1 Guilt. Tell the reeve: gain 6 coin, and 34 in 100 that you lose 4 Health. Or spend 1 Nerve and choose 1 of 2 cards.',
    text: 'You watched a man do a thing he will hang for. He knows you watched. He is standing very still, the way a man does who is deciding something.',
    options: [
      { label: 'Name your price', hint: '**Foul**\n**Coin** [+12]\n**Guilt** in your deck [+1!]', foul: true, fx: [['coin', 12], ['burden', 'guilt', 1]], text: 'He pays. He memorises your face while he counts.' },
      { label: 'Tell the reeve', hint: '**Coin** [+6]\n_34 in 100:_ **Health** [-4]', fx: [['coin', 6], ['chance', 0.66, [['say', 'The reeve pays the informer’s rate and does not thank you.']], [['body', -4], ['say', 'His friends find you first, in a lane, and are brief.']]]], text: 'You say what you saw, and where, and who.' },
      { label: 'Hold his eye, and say nothing', hint: '**Nerve** [-1]\nChoose 1 of 2 cards', need: { nerve: 1 }, fx: [['nerve', -1], ['cards', { n: 2, tier: [0, 1] }]], text: 'He breathes out. He presses something into your hand, and is gone.' },
      { label: 'Look away', fx: [], text: 'You saw nothing. He will wonder about that for the rest of his life.' },
    ], from: 'you-saw-it-done' },

  { id: 'the-long-night', group: 'unknown', name: 'The Long Night', fits: ['any'], depth: 'late', tier: 3, who: null, art: 'dread-sign',
    line: 'The sun does not come up. Old people say it has happened before.',
    hint: 'A fight with hidden enemy cards for a Rare card, a loss of maximum Health, or followers for coin.',
    behind: 'Fight now: you do not see the enemy’s cards, and enemy attacks deal 1 more damage. If you win, choose 1 of 3 Rare or Legendary cards. Or lose 3 maximum Health. With Presence 3: pay 10 coin, regain 2 Nerve, and 2 followers join you.',
    text: 'The sun does not come up. Old people say it has happened before. Cocks crow at nothing. Somebody is ringing a church bell and has been for hours.',
    options: [
      { label: 'Walk on in it', hint: 'A fight with hidden enemy cards and stronger **attacks**\n> _If you win:_ a Rare card', fx: [['fight', 'local', { of: ['wight', 'hangedmen', 'fenlights', 'changeling', 'grave-bride', 'hart'], lvl: 0, terms: { hidden: true, extraHit: 1 }, win: [['cards', { n: 3, tier: [2, 3] }]] }]], text: 'Something else is walking in it. You meet in the middle of the road.' },
      { label: 'Wait for morning', hint: '**Maximum Health** [-3]', fx: [['max', -3]], text: 'It comes, after what the priests later agree was nine days.' },
      { label: 'Keep a fire, and let people come to it', hint: '**Coin** [-10]\n**Nerve** [+2]\nThe Pilgrim and The Hired Blade join you', need: { attr: ['presence', 3], coin: 10 }, fx: [['coin', -10], ['nerve', 2], ['follower', 'pilgrim'], ['follower', 'hired-blade']], text: 'They come. When the sun rises, two of them do not go home.' },
    ], from: 'the-long-night' },

  { id: 'a-hand-in-your-purse', group: 'unknown', name: 'A Hand in Your Purse', fits: ['any'], depth: 'any', tier: 0, who: 'cutpurse', art: 'purse',
    line: 'Somebody light is walking very close behind you.',
    hint: 'A thief. Wits earns coin or a trick card. Finesse earns coin by a Foul choice. Or lose Health for coin.',
    behind: 'With Wits 2: gain 8 coin, or choose 1 of 3 trick cards. With Finesse 3 (Foul): gain 11 coin. Or lose 4 Health and gain 6 coin. Or shout: nothing happens.',
    text: 'Somebody light is walking very close behind you. A touch at your belt, no heavier than a moth.',
    options: [
      { label: 'Catch the wrist', hint: 'Needs **Wits** [2]\n_Then choose:_ **Coin** [+8], or 1 of 3 **trick** cards', need: { attr: ['wits', 2] }, fx: [['pick', [
        { label: 'Take coin to let go', hint: 'Gain 8 coin.', fx: [['coin', 8]], text: 'It is paid at once, from three different pockets.' },
        { label: 'Make the thief show you how', hint: 'Choose 1 of 3 trick cards.', fx: [['cards', { n: 3, tier: [0, 2], type: 'trick', school: 'any' }]], text: 'A lesson given at arm’s length, by somebody who would rather be elsewhere.' }], { title: 'A wrist in your hand', text: 'Thin, and trying very hard to be somewhere else.' }]], text: 'You had felt it coming for twenty paces.' },
      { label: 'Lift the thief’s own purse', hint: '**Foul**\nNeeds **Finesse** [3]\n**Coin** [+11]', need: { attr: ['finesse', 3] }, foul: true, fx: [['coin', 11]], text: 'You part as strangers, each a little pleased. One of you is wrong.' },
      { label: 'Turn and grab', hint: '**Health** [-4]\n**Coin** [+6]', fx: [['body', -4], ['coin', 6]], text: 'You come away with a cut hand and a purse that is not yours.' },
      { label: 'Shout thief', fx: [], text: 'The street looks at you, then at nobody. The weight at your belt is the same.' },
    ], from: null },
];

// =====================================================================================================================
// UNKNOWNS of the wild and of water
// =====================================================================================================================
const UNKNOWNS_WILD_WATER = [
  { id: 'something-follows-the-blood', group: 'unknown', name: 'Something Follows the Blood', fits: ['wild'], depth: 'any', tier: 1, who: null, art: null,
    line: 'Wolves, keeping to the trees. They are following the blood, not you.',
    hint: 'Wolves follow you. Pay Nerve or coin to avoid a fight, or fight an enemy whose attacks deal more damage.',
    behind: 'With a Wound: lose 5 Health and remove 1 Wound. With The Stray Hound: regain 1 Nerve. Or spend 1 Nerve, or pay 4 coin: no fight. Or fight now: enemy attacks deal 1 more damage, and winning pays 6 coin more.',
    text: 'Wolves, keeping to the trees. They are following the blood, not you. They have been behind you since noon, and they are in no hurry.',
    options: [
      { label: 'Cut the Wound clean and burn the rags', hint: 'Needs a **Wound**\n**Health** [-5]\n**Wound** in your deck [-1!]\nNo fight', need: { burden: 'wound' }, fx: [['body', -5], ['mend', 'wound', 1]], text: 'They lose the scent. You lose the Wound, and a strip of yourself with it.' },
      { label: 'Set the hound on them', hint: 'Needs The Stray Hound as a **follower**, or The Hound in your deck\n**Nerve** [+1]\nNo fight', need: { follower: 'hound' }, fx: [['nerve', 1]], text: 'A short discussion in the trees. He comes back pleased with himself.' },
      { label: 'Keep a fire all night, and your back to it', hint: '**Nerve** [-1]\nNo fight', need: { nerve: 1 }, fx: [['nerve', -1]], text: 'Eyes, at the edge of the light, until it is grey enough to see they have gone.' },
      { label: 'Throw them your meat', hint: '**Coin** [-4]\nNo fight', need: { coin: 4 }, fx: [['coin', -4]], text: 'They take it and consider the matter settled.' },
      { label: 'Walk on', hint: 'A fight\n> Damage of each of the enemy’s **attacks** [+1!]\n> _If you win:_ **Coin** [+6] more', fx: [['fight', 'local', { lvl: 0, terms: { extraHit: 1 }, win: [['coin', 6]] }]], text: 'They come in behind whatever else is waiting.' },
    ], from: 'something-follows-the-blood' },

  { id: 'shelter-already-taken', group: 'unknown', name: 'Shelter Already Taken', fits: ['wild', 'ruin'], depth: 'any', tier: 0, who: null, art: null,
    line: 'The only dry place for a mile has a fire in it already.',
    hint: 'Healing for coin, or for nothing if your Might or Presence is high. Or lose Health to regain Nerve.',
    behind: 'Pay 4 coin to heal 6 Health. With Might 3 or Presence 3: heal 8 Health for nothing. Or lose 4 Health and regain 1 Nerve. Or walk on: nothing happens.',
    text: 'The only dry place for a mile has a fire in it already. Three men round it. None of them gets up.',
    options: [
      { label: 'Buy a place', hint: '**Coin** [-4]\n**Health** [+6]', need: { coin: 4 }, fx: [['coin', -4], ['heal', 6]], text: 'They shift along. One of them talks all night.' },
      { label: 'Take it', hint: 'Needs **Might** [3]\n**Health** [+8]', need: { attr: ['might', 3] }, fx: [['heal', 8]], text: 'They go. One looks back, to remember you.' },
      { label: 'Ask as if it were yours to ask', hint: 'Needs **Presence** [3]\n**Health** [+8]', need: { attr: ['presence', 3] }, fx: [['heal', 8]], text: 'They make room without quite knowing why.' },
      { label: 'Sleep in the rain', hint: '**Health** [-4]\n**Nerve** [+1]', fx: [['body', -4], ['nerve', 1]], text: 'Wet through by midnight, past caring by dawn.' },
      { label: 'Walk on through the night', fx: [], text: 'The fire is a long time going out of sight behind you.' },
    ], from: 'shelter-already-taken' },

  { id: 'stranger-at-your-fire', group: 'unknown', name: 'A Stranger at Your Fire', fits: ['wild', 'uncanny'], depth: 'any', tier: 0, who: 'lantern-ghost', art: null,
    line: 'He asks to share your fire. The fire throws no shadow off him.',
    hint: 'Coin eases your next fight. Will removes Wounds for a Dread. If you refuse, no healing until you win a fight.',
    behind: 'Pay 3 coin: the enemy in your next fight plays no card in round 1. With Will 3: add 1 Dread, remove every Wound, regain 1 Nerve. Or refuse: you cannot be healed until you have won your next fight.',
    text: 'He asks to share your fire. The fire throws no shadow off him. He is courteous. He stands just outside the light until he is asked.',
    options: [
      { label: 'Share food', hint: '**Coin** [-3]\n_Your next fight:_ the enemy plays no card in round 1', need: { coin: 3 }, fx: [['coin', -3], ['carry', 'gateIdle', true]], text: 'He is gone by morning. He has walked your road ahead of you and had a word with somebody.' },
      { label: 'Ask him his name', hint: 'Needs **Will** [3]\n**Dread** in your deck [+1!]\nRemoves every **Wound** from your deck\n**Nerve** [+1]', need: { attr: ['will', 3] }, fx: [['burden', 'dread', 1], ['mend', 'wound', 'all'], ['nerve', 1]], text: 'He tells you, and you wish he had not. He pays for the asking.' },
      { label: 'Refuse him', hint: 'You cannot be healed until you have won your next fight', fx: [['carry', 'noHeal', true]], text: 'He stands at the edge of the light all night. You do not sleep.' },
    ], from: 'stranger-at-your-fire' },

  { id: 'man-holding-his-belly', group: 'unknown', name: 'A Man Holding His Belly In', fits: ['war', 'wild'], depth: 'any', tier: 0, who: 'deserter', art: null,
    line: 'Sitting against a milestone, holding himself together with both hands.',
    hint: 'A Guard card upgrade for coin, coin for Nerve, or more coin for Health.',
    behind: 'Pay 5 coin to upgrade 1 Guard card of your choice. Or spend 1 Nerve to gain 9 coin. Or lose 3 Health to gain 14 coin. Or walk on: nothing happens.',
    text: 'Sitting against a milestone, holding himself together with both hands. He asks if you have anything. He means anything at all.',
    options: [
      { label: 'Use your salve on him', hint: '**Coin** [-5]\n**Upgrade** 1 card of your choice', need: { coin: 5 }, fx: [['coin', -5], ['upgrade', { n: 1 }]], text: 'It will not save him, and he knows it. He shows you what he did wrong.' },
      { label: 'End it quickly', hint: '**Nerve** [-1]\n**Coin** [+9]', need: { nerve: 1 }, fx: [['nerve', -1], ['coin', 9]], text: 'His purse is yours by his own word.' },
      { label: 'Sit with him', hint: '**Health** [-3]\n**Coin** [+14]', fx: [['body', -3], ['coin', 14]], text: 'He tells you where he hid it before they caught him. He is gone by first light.' },
      { label: 'Walk on', fx: [], text: 'He does not call after you.' },
    ], from: 'man-holding-his-belly' },

  { id: 'chained-chest', group: 'unknown', name: 'A Chained Chest in the Ford', fits: ['water'], depth: 'any', tier: 0, who: null, art: 'lockpicks',
    line: 'Chained shut, and too heavy to have floated there.',
    hint: 'Coin. Finesse gets the most and Might gets less. Without either, you lose Health for a chance of coin.',
    behind: 'With Finesse 3: gain 14 coin. With Might 3: gain 9 coin. Or lose 4 Health: 66 in 100 to gain 10 coin.',
    text: 'Chained shut, and too heavy to have floated there. Somebody meant to come back for it. The river has other plans by spring.',
    options: [
      { label: 'Pick the lock', hint: 'Needs **Finesse** [3]\n**Coin** [+14]', need: { attr: ['finesse', 3] }, fx: [['coin', 14]], text: 'Rust, patience, a click. Everything inside is dry.' },
      { label: 'Break it open', hint: 'Needs **Might** [3]\n**Coin** [+9]', need: { attr: ['might', 3] }, fx: [['coin', 9]], text: 'The coin survives. The rest is glass now.' },
      { label: 'Drag it to the bank and stamp on the hasp', hint: '**Health** [-4]\n_66 in 100:_ **Coin** [+10]', fx: [['body', -4], ['chance', 0.66, [['coin', 10]], [['say', 'Mud, and a drowned ledger.']]]], text: 'It comes out of the river an inch at a time.' },
      { label: 'Leave it for the river', fx: [], text: 'By spring it will be somebody else’s puzzle.' },
    ], from: 'chained-chest' },

  { id: 'body-in-the-weir', group: 'unknown', name: 'A Body in the Weir', fits: ['water'], depth: 'any', tier: 0, who: 'drowned-man', art: null,
    line: 'Caught on the miller’s sluice. The miller would like it not to be.',
    hint: 'Coin with a test of Will, coin and a Guilt by a Foul choice, or a burial that removes a Guilt.',
    behind: 'Gain 8 coin and test Will 3: if you fail, add 1 Dread. Rob the body (Foul): gain 9 coin and add 1 Guilt. Bury him: lose 3 Health, regain 1 Nerve, remove 1 Guilt. Or fetch the reeve: gain 3 coin.',
    text: 'Caught on the miller’s sluice. The miller would like it not to be. By law the parish that finds a corpse answers for it. The miller explains this with his purse already out.',
    options: [
      { label: 'Pole it over the weir for him', hint: '**Coin** [+8]\nTests **Will** [3]\n> _Fail:_ **Dread** in your deck [+1!]', fx: [['coin', 8], ['test', 'will', 3, [['say', 'It is the next parish’s now.']], [['burden', 'dread', 1], ['say', 'It rolls as it goes, and looks at you.']]]], text: 'A long pole, a shove, the sound of the race.' },
      { label: 'Go through its coat first', hint: '**Foul**\n**Coin** [+9]\n**Guilt** in your deck [+1!]', foul: true, fx: [['coin', 9], ['burden', 'guilt', 1]], text: 'A purse, and a letter the water has not quite finished with.' },
      { label: 'Bury him above the flood line', hint: '**Health** [-3]\n**Nerve** [+1]\n**Guilt** in your deck [-1!]', fx: [['body', -3], ['nerve', 1], ['mend', 'guilt', 1]], text: 'The miller watches you dig and offers nothing. It is done by dusk.' },
      { label: 'Fetch the reeve', hint: '**Coin** [+3]', fx: [['coin', 3]], text: 'The reeve pays the finder’s penny. The miller will remember you.' },
    ], from: 'body-in-the-weir' },

  { id: 'something-heavy-in-the-net', group: 'unknown', name: 'Something Heavy in the Net', fits: ['water'], depth: 'any', tier: 0, who: 'ferryman', art: null,
    line: 'Six men on a rope, and whatever it is does not want to come.',
    hint: 'A share of a catch: probably coin, possibly a fight. Wits makes the coin certain.',
    behind: 'With Might 3, or for 6 coin: 66 in 100 to gain 16 coin, otherwise a fight that pays 8 coin more. With Wits 2: gain 8 coin with no risk.',
    text: 'Six men on a rope, and whatever it is does not want to come. They offer a share to anyone who will haul. One of them offers to sell his now, unseen, and laughs.',
    options: [
      { label: 'Haul', hint: 'Needs **Might** [3]\n_66 in 100:_ **Coin** [+16]\n_Otherwise:_ a fight\n> _If you win:_ **Coin** [+8] more', need: { attr: ['might', 3] }, fx: [['chance', 0.66, [['coin', 16], ['say', 'A chest off a wreck, green with weed.']], [['say', 'It has hands. It uses them on the net.'], ['fight', 'local', { of: ['drowned', 'lampreys', 'weirthing'], lvl: 0, win: [['coin', 8]] }]]]], text: 'It comes up, a foot at a time.' },
      { label: 'Buy a share unseen', hint: '**Coin** [-6]\n_66 in 100:_ **Coin** [+16]\n_Otherwise:_ a fight\n> _If you win:_ **Coin** [+8] more', need: { coin: 6 }, fx: [['coin', -6], ['chance', 0.66, [['coin', 16], ['say', 'A chest off a wreck, green with weed.']], [['say', 'It has hands. It uses them on the net.'], ['fight', 'local', { of: ['drowned', 'lampreys', 'weirthing'], lvl: 0, win: [['coin', 8]] }]]]], text: 'A share is yours, whatever it is a share of.' },
      { label: 'Watch how the rope hangs, then buy', hint: 'Needs **Wits** [2]\n**Coin** [+8]', need: { attr: ['wits', 2] }, fx: [['coin', 8]], text: 'It hangs like a chest and not like a body. You buy two shares cheap from men who cannot tell.' },
      { label: 'Walk on', fx: [], text: 'They get it up by evening. You hear about it, at length, at the next inn.' },
    ], from: 'something-heavy-in-the-net' },

  { id: 'ice-on-the-mere', group: 'unknown', name: 'Ice on the Mere', fits: ['water', 'wild'], depth: 'late', tier: 0, who: null, art: null,
    line: 'Grey ice, and a line of holes where the last man’s luck ran out.',
    hint: 'A crossing. Finesse finds coin, and without it you lose Health. Coin or Nerve gets you across safely.',
    behind: 'Cross: tests Finesse 3. Pass to gain 8 coin, fail and lose 6 Health. Or pay 3 coin, or spend 1 Nerve: nothing else happens. Or wait: you cannot be healed until you have won your next fight.',
    text: 'Grey ice, and a line of holes where the last man’s luck ran out. It creaks when you put a foot on it, and goes on creaking after you take the foot off.',
    options: [
      { label: 'Cross', hint: 'Tests **Finesse** [3]\n> _Pass:_ **Coin** [+8]\n> _Fail:_ **Health** [-6]', fx: [['test', 'finesse', 3, [['coin', 8], ['say', 'Light feet. You pass a pack frozen to the ice, and its owner under it.']], [['body', -6], ['say', 'You go through to the waist and come out grey.']]]], text: 'You go out on it flat-footed, not breathing much.' },
      { label: 'Follow the eel-fisher', hint: '**Coin** [-3]\nNothing else happens', need: { coin: 3 }, fx: [['coin', -3]], text: 'He knows where it is thick, and walks in front.' },
      { label: 'Go round by the shore', hint: '**Nerve** [-1]\nNothing else happens', need: { nerve: 1 }, fx: [['nerve', -1]], text: 'Reeds, and more reeds, and the dark coming on.' },
      { label: 'Wait for a harder frost', hint: 'You cannot be healed until you have won your next fight', fx: [['carry', 'noHeal', true]], text: 'Two nights on the bank with no fire that will stay lit.' },
    ], from: 'ice-on-the-mere' },

  { id: 'washed-out-ford', group: 'unknown', name: 'The Ford Is Out', fits: ['water', 'wild'], depth: 'early', tier: 0, who: null, art: 'bad-water',
    line: 'Brown water where the ford was, with a fence post going by in it.',
    hint: 'A river to cross. You lose Health, less with Might. Coin gets you across safely. Waiting stops your healing.',
    behind: 'Wade: lose 5 Health, or 2 Health with Might 3. With Might 3 you can instead lose 2 Health and gain 6 coin. Or pay 4 coin: nothing else happens. Or wait: you cannot be healed until you have won your next fight.',
    text: 'Brown water where the ford was, with a fence post going by in it. A carter on the far bank shouts something. The river takes it.',
    options: [
      { label: 'Wade it', hint: 'Tests **Might** [3]\n> _Pass:_ **Health** [-2]\n> _Fail:_ **Health** [-5]', fx: [['test', 'might', 3, [['body', -2]], [['body', -5]]]], text: 'You are across, and wet to the neck.' },
      { label: 'Carry a merchant’s bales over on your back', hint: 'Needs **Might** [3]\n**Health** [-2]\n**Coin** [+6]', need: { attr: ['might', 3] }, fx: [['body', -2], ['coin', 6]], text: 'Three trips. He pays by the bale and watches every one.' },
      { label: 'Walk up to the ferry', hint: '**Coin** [-4]\nNothing else happens', need: { coin: 4 }, fx: [['coin', -4]], text: 'Across dry.' },
      { label: 'Wait for it to drop', hint: 'You cannot be healed until you have won your next fight', fx: [['carry', 'noHeal', true]], text: 'It drops by morning. You spend the night watching it.' },
    ], from: 'washed-out-ford' },
];

// =====================================================================================================================
// UNKNOWNS of towns, holds, war, and holy ground
// =====================================================================================================================
const UNKNOWNS_TOWN_HOLD_WAR_HOLY = [
  { id: 'brothers-sword', group: 'unknown', name: 'That Is My Brother’s Sword', fits: ['hold', 'town', 'war'], depth: 'any', tier: 1, who: 'man-at-arms', art: 'arming-sword',
    line: 'A man-at-arms looks at your weapon the way a man looks at a face.',
    hint: 'An accusation. Pay coin, fight for coin, or talk your way out with Wits or as an Oathbound character.',
    behind: 'Pay 10 coin: no fight. Or fight now. Winning pays 16 coin more. With Wits 2: nothing happens. Oathbound: regain 1 Nerve. Or deny it: a fight against an enemy 1 level stronger.',
    text: 'A man-at-arms looks at your weapon the way a man looks at a face. He asks where you got it. He already knows where his brother went.',
    options: [
      { label: 'Pay the blood-price', hint: '**Coin** [-10]\nNo fight', need: { coin: 10 }, fx: [['coin', -10]], text: 'It is yours in law now, here and anywhere.' },
      { label: 'Offer to settle it', hint: 'A fight\n> _If you win:_ **Coin** [+16] more', fx: [['fight', 'local', { of: ['kinsman', 'men-at-arms', 'levy'], lvl: 0, win: [['coin', 16]] }]], text: 'A ring is cleared. He lays 16 coin on the ground against the blade.' },
      { label: 'Say you bought it fairly', hint: 'Needs **Wits** [2]\nNo fight, and nothing else happens', need: { attr: ['wits', 2] }, fx: [], text: 'He half believes it. Half is enough to get you to the door.' },
      { label: 'Swear that you came by it clean', hint: 'Oathbound only\n**Nerve** [+1]\nNo fight', need: { trait: 'oathbound' }, fx: [['nerve', 1]], text: 'He takes an oath for what an oath is worth. From you, that is everything.' },
      { label: 'Deny it and walk on', hint: 'Fight an enemy [1] level stronger', fx: [['fight', 'local', { of: ['kinsman', 'men-at-arms', 'levy'], lvl: 1 }]], text: 'He and two friends are waiting where the lane narrows.' },
    ], from: 'brothers-sword' },

  { id: 'nobody-in-particular', group: 'unknown', name: 'Nobody in Particular', fits: ['town', 'hold'], depth: 'early', tier: 1, who: null, art: null,
    line: 'The porter waves you in with the day-labourers. Nobody looks at your face.',
    hint: 'Likely healing with a small risk, coin by a Foul choice with Finesse, or an easier next fight with Might.',
    behind: 'The kitchens: 75 in 100 to heal 8 Health, otherwise lose 3 Health. With Finesse 3 (Foul): gain 12 coin. With Might 3: the enemy in your next fight plays no card in round 1.',
    text: 'The porter waves you in with the day-labourers. Nobody looks at your face. Somebody hands you a basket. Nobody asks whose man you are.',
    options: [
      { label: 'Go where the labourers go', hint: '_75 in 100:_ **Health** [+8]\n_Otherwise:_ **Health** [-3]', fx: [['chance', 0.75, [['heal', 8], ['say', 'The kitchens. Bread, dripping, and a bench by the fire.']], [['body', -3], ['say', 'The cook knows every labourer by name. You are shown the yard, hard.']]]], text: 'Down the back stair, with the basket.' },
      { label: 'Go where the labourers may not', hint: '**Foul**\nNeeds **Finesse** [3]\n**Coin** [+12]', need: { attr: ['finesse', 3] }, foul: true, fx: [['coin', 12]], text: 'The counting room, briefly.' },
      { label: 'Carry something heavy somewhere important', hint: 'Needs **Might** [3]\n_Your next fight:_ the enemy plays no card in round 1', need: { attr: ['might', 3] }, fx: [['carry', 'gateIdle', true]], text: 'A steward who thinks he hired you writes you a pass.' },
      { label: 'Put the basket down and leave', fx: [], text: 'Nobody notices that either.' },
    ], from: 'nobody-in-particular' },

  { id: 'spilled-wine', group: 'unknown', name: 'Spilled Wine', fits: ['town', 'hold'], depth: 'any', tier: 0, who: 'duelist', art: null,
    line: 'Your elbow, his wine, his sleeve. He is already taking off a glove.',
    hint: 'An insult. Fight for coin, pay coin to end it, or send a follower for a chance of coin.',
    behind: 'Fight now. Winning pays 15 coin more. Or pay 6 coin: no fight. With a follower: 75 in 100 to gain 10 coin, no fight. Or apologise: nothing happens.',
    text: 'Your elbow, his wine, his sleeve. He is already taking off a glove. The room has gone quiet in the way rooms do.',
    options: [
      { label: 'Meet him', hint: 'A fight\n> _If you win:_ **Coin** [+15] more', fx: [['fight', 'local', { of: ['duellist', 'champion', 'kinsman'], lvl: 0, win: [['coin', 15]] }]], text: 'Outside, in the yard, with the whole room at the windows.' },
      { label: 'Pay for the wine and the sleeve', hint: '**Coin** [-6]\nNo fight', need: { coin: 6 }, fx: [['coin', -6]], text: 'He is content. It was not his best sleeve.' },
      { label: 'Send your second', hint: 'Needs a **follower**\n_75 in 100:_ **Coin** [+10]\nNo fight either way', need: { follower: true }, fx: [['chance', 0.75, [['coin', 10], ['say', 'Your second wins, and hands you the stake.']], [['say', 'Your second loses, politely, and limps for a week.']]]], text: 'They meet him for you.' },
      { label: 'Apologise', fx: [], text: 'The room breathes out. He lets you hear what he thinks of you, at length.' },
    ], from: 'spilled-wine' },

  { id: 'magistrate-needs-a-witness', group: 'unknown', name: 'The Magistrate Needs a Witness', fits: ['town', 'hold'], depth: 'any', tier: 0, who: 'magistrate', art: 'deed',
    line: 'He needs one more witness to something you did not see.',
    hint: 'Coin for a false oath, which is Foul and adds a Guilt. Wits or the trait Oathbound earns coin honestly.',
    behind: 'Swear falsely (Foul): gain 14 coin and add 1 Guilt. With Wits 2: gain 10 coin. Oathbound: gain 6 coin and regain 1 Nerve. Or refuse: nothing happens.',
    text: 'He needs one more witness to something you did not see. The accused is in the dock already, and has the look of a man who knows the count.',
    options: [
      { label: 'Swear to it', hint: '**Foul**\n**Coin** [+14]\n**Guilt** in your deck [+1!]', foul: true, fx: [['coin', 14], ['burden', 'guilt', 1]], text: 'You say the words. The accused does not look at you. That is worse.' },
      { label: 'Ask to read the deposition', hint: 'Needs **Wits** [2]\n**Coin** [+10]', need: { attr: ['wits', 2] }, fx: [['coin', 10]], text: 'It is forged, and badly. He pays to have it back.' },
      { label: 'Swear to what you saw, which was nothing', hint: 'Oathbound only\n**Coin** [+6]\n**Nerve** [+1]', need: { trait: 'oathbound' }, fx: [['coin', 6], ['nerve', 1]], text: 'The court believes one of your kind. The man’s kin find you afterwards, with what they have.' },
      { label: 'Refuse, aloud', fx: [], text: 'The accused looks at you as a drowning man looks at a bridge.' },
    ], from: 'magistrate-needs-a-witness' },

  { id: 'press-gang', group: 'unknown', name: 'The Press', fits: ['war', 'hold', 'town'], depth: 'any', tier: 0, who: 'sergeant', art: null,
    line: 'A sergeant with a list, and a quota he has not met.',
    hint: 'Soldiers want you. A Wound, coin, Presence, or a follower gets you out. Or lose Health for coin, or fight.',
    behind: 'With a Wound, or with Presence 2: nothing happens. Or pay 7 coin. Or give up a follower of your choice for 4 coin (Foul). Or lose 4 Health and gain 4 coin. Or refuse: a fight against an enemy with 8 more Health.',
    text: 'A sergeant with a list, and a quota he has not met. He looks at your shoulders, then at his list, and dips his pen.',
    options: [
      { label: 'Show them the Wound', hint: 'Needs a **Wound**\nNo fight, and nothing else happens', need: { burden: 'wound' }, fx: [], text: 'Unfit. He spits and waves you on.' },
      { label: 'Buy yourself off the list', hint: '**Coin** [-7]\nNo fight', need: { coin: 7 }, fx: [['coin', -7]], text: 'Your name was never on it.' },
      { label: 'Tell him who you are', hint: 'Needs **Presence** [2]\nNo fight, and nothing else happens', need: { attr: ['presence', 2] }, fx: [], text: 'He salutes, and asks you to say nothing of it. You say nothing.' },
      { label: 'Give them one of yours', hint: '**Foul**\nNeeds a **follower**\n1 **follower** of your choice leaves for good\n**Coin** [+4]', need: { follower: true }, foul: true, fx: [['dismiss'], ['coin', 4]], text: 'The quota is met. You are paid the bounty for a recruit.' },
      { label: 'Serve the day', hint: '**Health** [-4]\n**Coin** [+4]\nNo fight', fx: [['body', -4], ['coin', 4]], text: 'A day’s digging and a day’s pay.' },
      { label: 'Refuse', hint: 'A fight\n> **Health** of the enemy [+8!]', fx: [['fight', 'local', { of: ['levy', 'men-at-arms', 'sergeant', 'halberdiers'], lvl: 0, terms: { extraBody: 8 } }]], text: 'He sighs, and whistles up the rest of the file.' },
    ], from: 'press-gang' },

  { id: 'an-army-passes', group: 'unknown', name: 'An Army Passes', fits: ['war', 'town'], depth: 'any', tier: 0, who: 'levy-spearman', art: null,
    line: 'A column four hours long. You stand in the ditch and watch it.',
    hint: 'An easier next fight with no healing until you have won it, coin for Wits, or gear with a risk of a fight.',
    behind: 'Fall in: the enemy in your next fight plays no card in round 1, and you cannot be healed until you have won that fight. With Wits 2: gain 9 coin. Or choose 1 of 2 Common pieces of gear, with 34 in 100 for a fight.',
    text: 'A column four hours long. You stand in the ditch and watch it. Foot, then wagons, then the engines in pieces, then the people who follow armies.',
    options: [
      { label: 'Fall in at the rear', hint: '_Your next fight:_ the enemy plays no card in round 1\nNo healing until you win a fight', fx: [['carry', 'gateIdle', true], ['carry', 'noHeal', true]], text: 'They went through first. They took everything first, too.' },
      { label: 'Count it', hint: 'Needs **Wits** [2]\n**Coin** [+9]', need: { attr: ['wits', 2] }, fx: [['coin', 9]], text: 'Somebody always pays to know.' },
      { label: 'Pick up what it drops', hint: 'Choose 1 of 2 pieces of gear\n_34 in 100:_ a fight', fx: [['gears', { n: 2, tier: [0, 0] }], ['chance', 0.66, [['say', 'Nobody looks back.']], [['say', 'A straggler does look back.'], ['fight', 'local', { of: ['deserter', 'lostsoldier', 'levy'], lvl: 0 }]]]], text: 'A strap, a helm with a dent, a boot with no fellow.' },
      { label: 'Stay in the ditch', fx: [], text: 'The dust takes an hour to settle.' },
    ], from: 'an-army-passes' },

  { id: 'deserters-court', group: 'unknown', name: 'The Deserters’ Court', fits: ['war', 'outcast'], depth: 'any', tier: 0, who: 'deserter', art: null,
    line: 'They are trying one of their own, and want a stranger to judge.',
    hint: 'A judgement to give. Coin with a Dread, or coin without a Dread if your Presence or Wits is high enough.',
    behind: 'Guilty: gain 9 coin and add 1 Dread. With Presence 2: gain 6 coin and regain 1 Nerve. With Wits 2: gain 8 coin. Not proven: nothing happens.',
    text: 'They are trying one of their own, and want a stranger to judge. He is charged with stealing from the common pot. He says the pot was light before he touched it.',
    options: [
      { label: 'Guilty', hint: '**Coin** [+9]\n**Dread** in your deck [+1!]', fx: [['coin', 9], ['burden', 'dread', 1]], text: 'They hang him and split his share with you.' },
      { label: 'Fine him, and keep the fine as the court’s fee', hint: 'Needs **Presence** [2]\n**Coin** [+6]\n**Nerve** [+1]', need: { attr: ['presence', 2] }, fx: [['coin', 6], ['nerve', 1]], text: 'Both sides call it fair, which is rarer than justice.' },
      { label: 'Look in the pot', hint: 'Needs **Wits** [2]\n**Coin** [+8]', need: { attr: ['wits', 2] }, fx: [['coin', 8]], text: 'It was the captain. They have a new captain by morning, who pays his debts.' },
      { label: 'Not proven', fx: [], text: 'He lives. The others think you soft, and say so.' },
    ], from: 'deserters-court' },

  { id: 'dog-that-growls', group: 'unknown', name: 'The Dog That Growls', fits: ['holy', 'town'], depth: 'any', tier: 1, who: 'witchfinder', art: null,
    line: 'A witchfinder’s dog has stopped in the road and will not look away.',
    hint: 'A witchfinder stops you. Coin, Presence, a curse card, or lost Health gets you past. Or run into a harder fight.',
    behind: 'Pay 12 coin: nothing else happens. With Presence 3, or with a curse card in your deck: regain 1 Nerve. Or lose 5 Health and gain 10 coin. Or run: a fight against an enemy 1 level stronger. Winning pays 10 coin more.',
    text: 'A witchfinder’s dog has stopped in the road and will not look away. The witchfinder follows the dog’s eyes to you, and opens his book.',
    options: [
      { label: 'Bribe the man, not the dog', hint: '**Coin** [-12]\nNothing else happens', need: { coin: 12 }, fx: [['coin', -12]], text: 'He was never here.' },
      { label: 'Stare him down', hint: 'Needs **Presence** [3]\n**Nerve** [+1]', need: { attr: ['presence', 3] }, fx: [['nerve', 1]], text: 'He calls the dog off, and remembers you.' },
      { label: 'Say a word to the dog', hint: 'Needs a **curse** card in your deck\n**Nerve** [+1]', need: { card: { type: 'curse' } }, fx: [['nerve', 1]], text: 'The dog lies down. The man looks at the dog, then at you, and recalls an errand.' },
      { label: 'Submit to the needle', hint: '**Health** [-5]\n**Coin** [+10]', fx: [['body', -5], ['coin', 10]], text: 'He finds nothing he can use, and pays for his error.' },
      { label: 'Run', hint: 'Fight an enemy [1] level stronger\n> _If you win:_ **Coin** [+10] more', fx: [['fight', 'local', { of: ['bailiffs', 'men-at-arms', 'confessor'], lvl: 1, win: [['coin', 10]] }]], text: 'He is paid by the head. He sends his men after yours.' },
    ], from: 'dog-that-growls' },

  { id: 'weeping-statue', group: 'unknown', name: 'The Weeping Saint in the Niche', fits: ['holy', 'town'], depth: 'any', tier: 0, who: null, art: null,
    line: 'A saint in a niche, weeping. A queue. A friar with a bowl.',
    hint: 'Coin to regain Nerve and remove a Dread. Wits finds the trick behind it. Taking the bowl is Foul.',
    behind: 'Pay 3 coin to regain 1 Nerve and remove 1 Dread. With Wits 2: regain 1 Nerve, or gain 10 coin (Foul). Or take the bowl (Foul): gain 13 coin and add 1 Guilt.',
    text: 'A saint in a niche, weeping. A queue. A friar with a bowl. The tears are real water. Where it comes from is the question nobody is asking.',
    options: [
      { label: 'Queue, and pay', hint: '**Coin** [-3]\n**Nerve** [+1]\n**Dread** in your deck [-1!]', need: { coin: 3 }, fx: [['coin', -3], ['nerve', 1], ['mend', 'dread', 1]], text: 'You touch the wet stone. It helps. You decide not to wonder why.' },
      { label: 'Look behind the niche', hint: 'Needs **Wits** [2]\n_Then choose:_ **Nerve** [+1], or **Coin** [+10] (**Foul**)', need: { attr: ['wits', 2] }, fx: [['pick', [
        { label: 'Say so', hint: 'Regain 1 Nerve.', fx: [['nerve', 1]], text: 'The crowd is not grateful. The friar is ruined. You feel better than either.' },
        { label: 'Let him buy your silence', hint: 'Foul. Gain 10 coin.', foul: true, fx: [['coin', 10]], text: 'He pays from the bowl. The saint goes on weeping.' }], { title: 'Behind the niche', text: 'A pipe, a sponge, and a friar who has seen you see them.' }]], text: 'A pipe and a sponge.' },
      { label: 'Take the bowl', hint: '**Foul**\n**Coin** [+13]\n**Guilt** in your deck [+1!]', foul: true, fx: [['coin', 13], ['burden', 'guilt', 1]], text: 'The queue watches you do it. Nobody moves. That stays with you.' },
      { label: 'Walk on', fx: [], text: 'The queue closes over the gap you left.' },
    ], from: 'weeping-statue' },

  { id: 'the-dead-road', group: 'unknown', name: 'The Corpse Road', fits: ['uncanny', 'ruin', 'holy'], depth: 'any', tier: 0, who: null, art: 'dread-sign',
    line: 'The straight way is the one the coffins take. Nobody walks it at night.',
    hint: 'A road that costs Nerve or Health. With a Dread you find coin on it. Taking a Dread earns a card.',
    behind: 'With a Dread: gain 8 coin. Or spend 1 Nerve: nothing else happens. Or add 1 Dread to your deck and choose 1 of 3 Uncommon or Rare cards. Or lose 3 Health: nothing else happens.',
    text: 'The straight way is the one the coffins take. Nobody walks it at night. It runs dead straight between the hedges, and the hedges lean away from it.',
    options: [
      { label: 'Walk it as one of their own', hint: 'Needs a **Dread**\n**Coin** [+8]', need: { burden: 'dread' }, fx: [['coin', 8]], text: 'They know their own. Nothing looks up. Somebody left silver on a stile for the bearers.' },
      { label: 'Walk it with your eyes down', hint: '**Nerve** [-1]\nNothing else happens', need: { nerve: 1 }, fx: [['nerve', -1]], text: 'Feet pass you, going the other way. You count them and do not look.' },
      { label: 'Walk it with your eyes up', hint: '**Dread** in your deck [+1!]\nChoose 1 of 3 Uncommon or Rare cards', fx: [['burden', 'dread', 1], ['cards', { n: 3, tier: [1, 2] }]], text: 'You see who is to be buried next, and how. It is worth knowing.' },
      { label: 'Go round by the lanes', hint: '**Health** [-3]\nNothing else happens', fx: [['body', -3]], text: 'Mud, brambles, and the long way, like everybody else.' },
    ], from: 'the-dead-road' },

  { id: 'grave-with-your-name', group: 'unknown', name: 'A Grave With Your Name on It', fits: ['ruin', 'holy', 'war'], depth: 'any', tier: 3, who: null, art: 'shovel',
    line: 'The stone is not old. The name on it is yours.',
    hint: 'Gear for Health, a card or Burden removed for maximum Health, or a harder fight for coin and a card.',
    behind: 'Lose 5 Health and choose 1 of 2 Uncommon or Rare pieces of gear. Or remove 1 card or Burden of your choice and lose 2 maximum Health. With Wits 2: fight an enemy 1 level stronger for 20 coin more and 1 of 3 Uncommon or Rare cards.',
    text: 'The stone is not old. The name on it is yours. Somebody cut it decently, and left the date blank.',
    options: [
      { label: 'Dig', hint: '**Health** [-5]\nChoose 1 of 2 Uncommon or Rare pieces of gear', fx: [['body', -5], ['gears', { n: 2, tier: [1, 2] }]], text: 'Empty of you. Not empty.' },
      { label: 'Leave something on it', hint: 'Removes 1 card or **Burden** of your choice\n**Maximum Health** [-2]', fx: [['remove', { n: 1, burden: true }], ['max', -2]], text: 'You set it on the stone. A little of you stays to keep it company.' },
      { label: 'Read the rest of the stone', hint: 'Fight an enemy [1] level stronger\n> _If you win:_ **Coin** [+20] more, and a card', need: { attr: ['wits', 2] }, fx: [['fight', 'local', { of: ['resurrection', 'wight', 'hangedmen', 'grave-bride'], lvl: 1, win: [['coin', 20], ['cards', { n: 3, tier: [1, 2] }]] }]], text: 'It says what kills you. It is standing behind the stone.' },
      { label: 'Walk on', fx: [], text: 'You do not look at the date. It is still blank when you do not look.' },
    ], from: 'grave-with-your-name' },
];

// =====================================================================================================================
// UNKNOWNS of ruins, of places under the ground, and of uncanny places
// =====================================================================================================================
const UNKNOWNS_RUIN_UNDER_UNCANNY = [
  { id: 'hollow-wall', group: 'unknown', name: 'The Hollow Wall', fits: ['ruin', 'under', 'hold'], depth: 'any', tier: 0, who: null, art: 'crowbar',
    line: 'A stretch of wall that rings hollow when your scabbard knocks it.',
    hint: 'Coin and gear behind a wall. Breaking it with Might adds a Dread. Wits or The Torchbearer avoids the Dread.',
    behind: 'With Might 3: gain 12 coin, choose 1 of 2 Uncommon pieces of gear, add 1 Dread. With Wits 2: gain 8 coin. With The Torchbearer: gain 10 coin and choose 1 of 2 Common pieces of gear.',
    text: 'A stretch of wall that rings hollow when your scabbard knocks it. New mortar over old stone, and the old stone is scratched from the inside.',
    options: [
      { label: 'Break it open', hint: 'Needs **Might** [3]\n**Coin** [+12]\nChoose 1 of 2 pieces of gear\n**Dread** in your deck [+1!]', need: { attr: ['might', 3] }, fx: [['coin', 12], ['gears', { n: 2, tier: [1, 1] }], ['burden', 'dread', 1]], text: 'A cache, and what was walled up with it. It had been trying to get out.' },
      { label: 'Look before you break', hint: 'Needs **Wits** [2]\n**Coin** [+8]', need: { attr: ['wits', 2] }, fx: [['coin', 8]], text: 'You see which side the body is on, and take two stones out of the other.' },
      { label: 'Have a light held to the crack', hint: 'Needs The Torchbearer as a **follower**\n**Coin** [+10]\nChoose 1 of 2 pieces of gear', need: { follower: 'torchbearer' }, fx: [['coin', 10], ['gears', { n: 2, tier: [0, 0] }]], text: 'The light shows a hand, and beside the hand a bag. You reach for the bag.' },
      { label: 'Leave it walled', fx: [], text: 'Whoever built that wall had a reason, and good mortar.' },
    ], from: 'hollow-wall' },

  { id: 'corner-of-your-eye', group: 'unknown', name: 'The Corner of Your Eye', fits: ['uncanny', 'ruin', 'under'], depth: 'any', tier: 1, who: 'lantern-ghost', art: null,
    line: 'Not there when you turn. Only you can see it.',
    hint: 'With a Dread in your deck: a test of Will that removes every Dread or adds another. Or coin for a Dread.',
    behind: 'With a Dread: test Will 3. Pass to remove every Dread and regain 1 Nerve, fail and add 1 Dread. Or gain 15 coin and add 1 Dread. With a Dread and The Pilgrim: remove 1 Dread.',
    text: 'Not there when you turn. Only you can see it. It has been at the edge of sight since the gate, and it is nearer now.',
    options: [
      { label: 'Turn and look at it', hint: 'Tests **Will** [3]\n> _Pass:_ removes every **Dread** from your deck, **Nerve** [+1]\n> _Fail:_ **Dread** in your deck [+1!]', need: { burden: 'dread' }, fx: [['test', 'will', 3, [['mend', 'dread', 'all'], ['nerve', 1], ['say', 'It is smaller than you thought, and it cannot bear to be looked at.']], [['burden', 'dread', 1], ['say', 'It looks back.']]]], text: 'You turn all the way round, slowly.' },
      { label: 'Follow where it goes', hint: '**Coin** [+15]\n**Dread** in your deck [+1!]', fx: [['coin', 15], ['burden', 'dread', 1]], text: 'It leads you to what it was guarding. Grave silver. It comes away with you.' },
      { label: 'Have the pilgrim pray it off', hint: 'Needs a **Dread**\nNeeds The Pilgrim as a **follower**\n**Dread** in your deck [-1!]', need: { burden: 'dread', follower: 'pilgrim' }, fx: [['mend', 'dread', 1]], text: 'One Dread leaves. He is pale afterwards. He saw it too.' },
      { label: 'Do not turn', fx: [], text: 'It keeps your pace. It is in no hurry either.' },
    ], from: 'corner-of-your-eye' },

  { id: 'voice-from-the-shaft', group: 'unknown', name: 'A Voice From the Shaft', fits: ['under', 'wild', 'ruin'], depth: 'any', tier: 0, who: 'relic-thief', art: 'rope-and-irons',
    line: 'Somebody is calling from the bottom. He has been calling a while.',
    hint: 'Lose Health to save a man for coin or a trick card. Or take his coin and a Dread, which is Foul.',
    behind: 'Haul him up: lose 5 Health, or 2 Health with Might 3, then choose 10 coin or 1 of 3 trick cards. Or take the sack (Foul): gain 20 coin and add 1 Dread. Or pay 4 coin to regain 1 Nerve.',
    text: 'Somebody is calling from the bottom. He has been calling a while. He says he has a sack down there, and then plainly wishes he had not said it.',
    options: [
      { label: 'Haul him up', hint: 'Tests **Might** [3]\n> _Pass:_ **Health** [-2]\n> _Fail:_ **Health** [-5]\nThen choose a reward', fx: [['test', 'might', 3, [['body', -2]], [['body', -5]]], ['pick', [
        { label: 'Take half the sack', hint: 'Gain 10 coin.', fx: [['coin', 10]], text: 'He counts it out twice, to be sure it is half.' },
        { label: 'Have him show you how he got in', hint: 'Choose 1 of 3 trick cards.', fx: [['cards', { n: 3, tier: [0, 2], type: 'trick', school: 'any' }]], text: 'He shows you. He leaves out the part about the shaft.' }], { title: 'What he owes you', text: 'He stands at the lip of the shaft with the sack between his feet.' }]], text: 'A relic-thief, grey with dust, and very glad of you.' },
      { label: 'Haul up the sack first', hint: '**Foul**\n**Coin** [+20]\n**Dread** in your deck [+1!]', foul: true, fx: [['coin', 20], ['burden', 'dread', 1]], text: 'The sack comes up. After that there is nobody calling.' },
      { label: 'Lower him your salve and tell the next village', hint: '**Coin** [-4]\n**Nerve** [+1]', need: { coin: 4 }, fx: [['coin', -4], ['nerve', 1]], text: 'They come for him with a windlass. Somebody stands you a drink for it.' },
      { label: 'Walk on', fx: [], text: 'He goes on calling. It carries a long way.' },
    ], from: 'voice-from-the-shaft' },

  { id: 'tapping-from-the-other-side', group: 'unknown', name: 'Tapping From the Other Side', fits: ['under'], depth: 'any', tier: 0, who: null, art: 'rockfall',
    line: 'A fall of rock, and tapping from behind it. Three taps, then three.',
    hint: 'Lose Health to dig for coin and gear. Wits lowers the loss. Or take a Dread for gear alone.',
    behind: 'Lose 5 Health, or 2 Health with Wits 2: gain 9 coin and choose 1 of 2 pieces of gear for the Pack slot. Or add 1 Dread to your deck and choose 1 of 2 pieces of gear for the Pack slot.',
    text: 'A fall of rock, and tapping from behind it. Three taps, then three. It is slower than it was when you first heard it.',
    options: [
      { label: 'Dig', hint: '**Health** [-5]\n**Coin** [+9]\nChoose 1 of 2 pieces of gear (Pack slot)', fx: [['body', -5], ['coin', 9], ['gears', { n: 2, tier: [0, 1], slot: 'pack' }]], text: 'Three miners, alive. They share what they have, which is not much, gladly.' },
      { label: 'Shore it first, then dig', hint: 'Needs **Wits** [2]\nAs “Dig”, but you lose only [2] **Health**', need: { attr: ['wits', 2] }, fx: [['body', -2], ['coin', 9], ['gears', { n: 2, tier: [0, 1], slot: 'pack' }]], text: 'Two props and a wedge. The roof stays where it is while you work.' },
      { label: 'Listen to it stop', hint: '**Dread** in your deck [+1!]\nChoose 1 of 2 pieces of gear (Pack slot)', fx: [['burden', 'dread', 1], ['gears', { n: 2, tier: [0, 1], slot: 'pack' }]], text: 'It stops. Their tools are by the fall, where they dropped them to run.' },
      { label: 'Go back the way you came', fx: [], text: 'You do not hear it stop. You tell yourself that counts for something.' },
    ], from: 'tapping-from-the-other-side' },

  { id: 'the-lamp-goes-out', group: 'unknown', name: 'The Lamp Goes Out', fits: ['under'], depth: 'any', tier: 0, who: null, art: 'lantern',
    line: 'Not a draught. Something pinched the wick.',
    hint: 'Darkness. The Torchbearer makes your next fight easier, Nerve earns coin, and low Finesse costs Health.',
    behind: 'With The Torchbearer: the enemy in your next fight plays no card in round 1. Or spend 1 Nerve to gain 12 coin. Or test Finesse 3: if you fail, lose 3 Health. Or wait: you cannot be healed until you have won your next fight.',
    text: 'Not a draught. Something pinched the wick. You can hear it breathing, or the mine breathing, which down here may be the same.',
    options: [
      { label: 'Have a light struck', hint: 'Needs The Torchbearer\n_Your next fight:_ the enemy plays no card in round 1', need: { follower: 'torchbearer' }, fx: [['carry', 'gateIdle', true]], text: 'It is gone before the flame is steady. You saw enough to know where it stands.' },
      { label: 'Stand still until it has finished looking', hint: '**Nerve** [-1]\n**Coin** [+12]', need: { nerve: 1 }, fx: [['nerve', -1], ['coin', 12]], text: 'It moves off, knocking as it goes. It is showing you where the seam runs.' },
      { label: 'Go on by the wall', hint: 'Tests **Finesse** [3]\n> _Fail:_ **Health** [-3]', fx: [['test', 'finesse', 3, [['say', 'One hand on the rock, and every step tried before it is trusted.']], [['body', -3], ['say', 'You find the next shaft by stepping into it.']]]], text: 'Forward, in the black.' },
      { label: 'Sit down and wait to be let go', hint: 'You cannot be healed until you have won your next fight', fx: [['carry', 'noHeal', true]], text: 'In time the wick takes a spark again. You could not say how much time.' },
    ], from: 'the-lamp-goes-out' },

  { id: 'your-reflection-is-late', group: 'unknown', name: 'Your Reflection Is Late', fits: ['uncanny', 'water'], depth: 'late', tier: 3, who: null, art: null,
    line: 'In the pool, your reflection moves a moment after you do.',
    hint: 'Trade a point of an attribute, or maximum Health, for a point of another attribute. Or a harder fight for upgrades.',
    behind: 'Reach in: lose 1 point of an attribute of your choice, or 5 maximum Health. Then gain 1 point of an attribute of your choice. With Will 3: fight an enemy 1 level stronger. If you win, upgrade 2 cards of your choice.',
    text: 'In the pool, your reflection moves a moment after you do. It puts its hand to the surface from underneath, and waits for yours.',
    options: [
      { label: 'Reach in', hint: 'Lose 1 attribute point or [5] **maximum Health**\nThen gain 1 attribute point', fx: [['pick', [
        { label: 'Give it your strength', hint: 'Needs Might 1. Lose 1 Might.', need: { attr: ['might', 1] }, fx: [['attr', 'might', -1]], text: 'Its grip is firmer than yours now.' },
        { label: 'Give it your quickness', hint: 'Needs Finesse 1. Lose 1 Finesse.', need: { attr: ['finesse', 1] }, fx: [['attr', 'finesse', -1]], text: 'It moves a moment sooner than it did.' },
        { label: 'Give it your cunning', hint: 'Needs Wits 1. Lose 1 Wits.', need: { attr: ['wits', 1] }, fx: [['attr', 'wits', -1]], text: 'It smiles at something you no longer follow.' },
        { label: 'Give it your stubbornness', hint: 'Needs Will 1. Lose 1 Will.', need: { attr: ['will', 1] }, fx: [['attr', 'will', -1]], text: 'It holds your eye longer than you hold its.' },
        { label: 'Give it your bearing', hint: 'Needs Presence 1. Lose 1 Presence.', need: { attr: ['presence', 1] }, fx: [['attr', 'presence', -1]], text: 'It stands straighter. You do not.' },
        { label: 'Give it some of your years', hint: 'Lose 5 maximum Health.', fx: [['max', -5]], text: 'It looks younger. Your knees say where that came from.' }], { title: 'What it takes', text: 'It will not let go until something has passed down your arm.' }],
        ['pick', [
          { label: 'Take its strength', hint: 'Gain 1 Might.', fx: [['attr', 'might', 1]], text: 'Cold in the arm to the shoulder, then strength.' },
          { label: 'Take its quickness', hint: 'Gain 1 Finesse.', fx: [['attr', 'finesse', 1]], text: 'Your hand is out of the water before you decided to move it.' },
          { label: 'Take its cunning', hint: 'Gain 1 Wits.', fx: [['attr', 'wits', 1]], text: 'You see how the trade was made. Too late to change it.' },
          { label: 'Take its stubbornness', hint: 'Gain 1 Will.', fx: [['attr', 'will', 1]], text: 'Something in you sets, like a bone.' },
          { label: 'Take its bearing', hint: 'Gain 1 Presence.', fx: [['attr', 'presence', 1]], text: 'You rise from the pool the way it would have.' }], { title: 'What it gives', text: 'Something comes back up your arm in exchange.' }]], text: 'Its hand closes on yours. It is exactly as cold as the water.' },
      { label: 'Ask what it wants', hint: 'Needs **Will** [3]\nFight an enemy [1] level stronger\n> _If you win:_ **upgrade** 2 cards', need: { attr: ['will', 3] }, fx: [['fight', 'local', { of: ['drowned', 'fenlights', 'changeling', 'weirthing'], lvl: 1, win: [['upgrade', { n: 2 }]] }]], text: 'Out. It comes up through the surface wearing your face, and something else comes with it.' },
      { label: 'Step back from the water', fx: [], text: 'It steps back a moment later. It looks disappointed.' },
    ], from: 'your-reflection-is-late' },

  { id: 'the-thirteenth-stone', group: 'unknown', name: 'The Thirteenth Stone', fits: ['uncanny'], depth: 'any', tier: 1, who: null, art: null,
    line: 'Twelve stones on every map. You have counted thirteen, twice.',
    hint: 'Lose Health for more maximum Health, with a test of Will. Wits earns a curse card and a Dread. Nerve removes a card.',
    behind: 'Lose 5 Health and gain 2 maximum Health. Tests Will 3: if you fail, add 1 Dread. With Wits 2: add 1 Dread and choose 1 of 3 curse cards. Or spend 1 Nerve to remove 1 card of your choice.',
    text: 'Twelve stones on every map. You have counted thirteen, twice. It is a little shorter than the rest, and it stands the way a man stands who is waiting.',
    options: [
      { label: 'Stand in the gap beside it until dawn', hint: '**Health** [-5]\n**Maximum Health** [+2]\nTests **Will** [3]\n> _Fail:_ **Dread** in your deck [+1!]', fx: [['body', -5], ['max', 2], ['test', 'will', 3, [['say', 'At dawn you walk out of the ring. You were not sure you would be let.']], [['burden', 'dread', 1], ['say', 'At dawn you walk out of the ring. Something in you is still standing there.']]]], text: 'The cold comes up through your feet and stays. So does something harder.' },
      { label: 'Scrape the moss off its face', hint: 'Needs **Wits** [2]\n**Dread** in your deck [+1!]\nChoose 1 of 3 **curse** cards', need: { attr: ['wits', 2] }, fx: [['burden', 'dread', 1], ['cards', { n: 3, tier: [0, 2], type: 'curse', school: 'any' }]], text: 'It has a face. The mouth is open. You make out what it was saying when it stopped.' },
      { label: 'Leave something at its foot', hint: '**Nerve** [-1]\nRemoves 1 card of your choice', need: { nerve: 1 }, fx: [['nerve', -1], ['remove', { n: 1, burden: false }]], text: 'You set it down and step back. When you look again there is only grass.' },
      { label: 'Count twelve, and walk on', fx: [], text: 'Twelve. You do not count again.' },
    ], from: null },

  { id: 'fog-on-the-moor', group: 'unknown', name: 'Fog on the Moor', fits: ['wild', 'uncanny', 'water'], depth: 'any', tier: 0, who: null, art: 'false-trail',
    line: 'You can see your hand. You are less sure about your feet.',
    hint: 'Fog. Walking on risks Health. Nerve and Will find coin. The Stray Hound or The Torchbearer leads you through.',
    behind: 'Walk on: 40 in 100 that you lose 4 Health. Or spend 1 Nerve and test Will 3: pass to gain 8 coin, fail and add 1 Dread. With The Stray Hound or The Torchbearer: nothing happens. Or wait: no healing until you win a fight.',
    text: 'You can see your hand. You are less sure about your feet. The road was here a moment ago. There are lights, off to the left, where no house is.',
    options: [
      { label: 'Walk on', hint: '_40 in 100:_ **Health** [-4]', fx: [['chance', 0.6, [['say', 'Your feet find the road again before you do.']], [['body', -4], ['say', 'You find the bog by going into it to the hip.']]]], text: 'One foot, then the other, each on trust.' },
      { label: 'Follow the lights', hint: '**Nerve** [-1]\nTests **Will** [3]\n> _Pass:_ **Coin** [+8]\n> _Fail:_ **Dread** in your deck [+1!]', need: { nerve: 1 }, fx: [['nerve', -1], ['test', 'will', 3, [['coin', 8], ['say', 'They lead you true, and past a drowned cart nobody had found.']], [['burden', 'dread', 1], ['say', 'They lead you true. You saw what carried them.']]]], text: 'They keep ahead of you, always the same distance.' },
      { label: 'Let the hound find the road', hint: 'Needs The Stray Hound as a **follower**, or The Hound in your deck\nNothing happens', need: { follower: 'hound' }, fx: [], text: 'Nose down, tail up. He never left it.' },
      { label: 'Send the torch ahead', hint: 'Needs The Torchbearer as a **follower**\nNothing happens', need: { follower: 'torchbearer' }, fx: [], text: 'A yellow smear in the grey, and a voice calling the turns.' },
      { label: 'Sit down until it lifts', hint: 'You cannot be healed until you have won your next fight', fx: [['carry', 'noHeal', true]], text: 'It lifts. You are wet through and a day behind.' },
    ], from: 'fog-on-the-moor' },
];

// =====================================================================================================================
// WAITING: too good to lose, and not playable until the engine has the rule named in `wants`. Kept out of every draw.
// =====================================================================================================================
const WAITING = [
  { id: 'line-of-salt', group: 'unknown', name: 'A Line of Salt', fits: ['uncanny', 'holy', 'town'], depth: 'any', tier: 0, who: null, art: null,
    line: 'Salt across the road, and the whole village watching to see you cross.',
    hint: 'Crossing costs Health for each curse card in your deck. Coin or Nerve avoids it.',
    behind: 'Step over: lose 2 Health for every curse card in your deck. Or pay 6 coin, or spend 1 Nerve: nothing else happens.',
    text: 'Salt across the road, and the whole village watching to see you cross. Nobody speaks. A child is holding the bag it came out of.',
    options: [
      { label: 'Step over', hint: 'Lose 2 Health for every curse card in your deck.', fx: [], text: 'You step over. The village watches your feet, and then your face.' },
      { label: 'Have them break it for you', hint: 'Pay 6 coin. Nothing else happens.', need: { coin: 6 }, fx: [['coin', -6]], text: 'They sweep a gap, and sweep it back behind you.' },
      { label: 'Go round by the midden', hint: '**Nerve** [-1]\nNothing else happens', need: { nerve: 1 }, fx: [['nerve', -1]], text: 'They watch you do that as well.' },
    ], from: 'line-of-salt', wants: 'A price counted from the deck: 2 Health for every curse card carried, and nothing with none. Stepping over is then the option that is always possible.' },
];

const DOORS = [].concat(DOORS_ANY, DOORS_TOWN_HOLD, DOORS_HOLY_WAR, DOORS_RUIN_UNDER, DOORS_WILD_WATER_UNCANNY);
const UNKNOWNS = [].concat(UNKNOWNS_ANY, UNKNOWNS_WILD_WATER, UNKNOWNS_TOWN_HOLD_WAR_HOLY, UNKNOWNS_RUIN_UNDER_UNCANNY);
const EVENTS = [].concat(DOORS, UNKNOWNS, WAITING);

// =====================================================================================================================
// THE SECOND COMPANY. Where the followers of design/world/more-company.md are met on the road: each in the kind of place
// they belong to (`fits`). A block of its own, added to the list above. The others are hired at services (data/sheet.js).
// =====================================================================================================================
const COMPANY_2 = [
  { id: 'the-mule-at-the-mill', group: 'unknown', name: 'The Mule at the Mill', fits: ['town', 'hold'], depth: 'any', tier: 0, who: null, art: null,
    line: 'The miller is dead. His mule stands in the yard, still in harness, and nobody has fed it.',
    hint: 'A pack mule: for coin, or led off, which is Foul.',
    behind: 'The Pack Mule joins you for 10 coin. Or lead it off: it joins you, and 1 Guilt is added to your deck. That is Foul. You need room for 1 more follower. Or carry sacks: lose 2 Health, gain 8 coin.',
    text: 'The miller is dead. His mule stands in the yard, still in harness, and nobody has fed it. The widow and the miller’s brother are arguing over the stones.',
    options: [
      { label: 'Buy it from the widow', hint: '**Coin** [-10]\nThe Pack Mule joins you', need: { coin: 10, room: true }, fx: [['coin', -10], ['follower', 'pack-mule']], text: 'She counts it twice, and tells the mule to behave. It does not look round.' },
      { label: 'Lead it off while they argue', hint: '**Foul**\nThe Pack Mule joins you\n**Guilt** in your deck [+1!]', need: { room: true }, foul: true, fx: [['follower', 'pack-mule'], ['burden', 'guilt', 1]], text: 'It comes at once. It has been led off before.' },
      { label: 'Shift the sacks for the widow', hint: '**Health** [-2]\n**Coin** [+8]', fx: [['body', -2], ['coin', 8]], text: 'Forty sacks, and she pays by the sack. The brother watches you carry his inheritance out of the door.' },
      { label: 'Fill its trough and go', fx: [], text: 'It drinks. Nobody in the yard has noticed you at all.' },
    ], from: null },

  { id: 'a-boy-on-the-well', group: 'unknown', name: 'A Boy on the Well', fits: ['town'], depth: 'any', tier: 0, who: null, art: null,
    line: 'A boy sits on the lip of the town well. He tells you what everything in the market costs before you have asked.',
    hint: 'A boy who knows the town. A follower, or what he has under his shirt, for coin.',
    behind: 'The Gutter Boy joins you. You need room for 1 more follower. Or pay 5 coin: choose 1 of 2 Common pieces of gear.',
    text: 'A boy sits on the lip of the town well. He tells you what everything in the market costs before you have asked. He also tells you what it costs him.',
    options: [
      { label: 'Let him show you the town', hint: 'The Gutter Boy joins you', need: { room: true }, fx: [['follower', 'gutter-boy']], text: 'He falls in a step behind you, on the side your purse is on.' },
      { label: 'Buy what he has under his shirt', hint: '**Coin** [-5]\nChoose 1 of 2 Common pieces of gear', need: { coin: 5 }, fx: [['coin', -5], ['gears', { n: 2, tier: [0, 0] }]], text: 'None of it was his this morning. He does not pretend that it was.' },
      { label: 'Draw your water and go', fx: [], text: 'He tells you what the water costs, too. It is free. He was only checking.' },
    ], from: null },

  { id: 'a-bird-on-the-gibbet', group: 'unknown', name: 'A Bird on the Gibbet', fits: ['war', 'ruin'], depth: 'any', tier: 0, who: null, art: null,
    line: 'A raven sits on the gibbet arm and watches you come. It says one word. The word is bread.',
    hint: 'A raven that would follow you for a share of your food.',
    behind: 'Share your food: lose 2 Health, and The Raven joins you. You need room for 1 more follower. Or search under the gibbet: gain 6 coin, and 1 Dread is added to your deck.',
    text: 'A raven sits on the gibbet arm and watches you come. It says one word. The word is bread. What hangs below it has been there since the autumn.',
    options: [
      { label: 'Share your bread with it', hint: '**Health** [-2]\nThe Raven joins you', need: { room: true }, fx: [['body', -2], ['follower', 'raven']], text: 'It eats from your hand, and rides your shoulder as far as the next rise. Then it goes ahead.' },
      { label: 'Search under the gibbet', hint: '**Coin** [+6]\n**Dread** in your deck [+1!]', fx: [['coin', 6], ['burden', 'dread', 1]], text: 'Coins fall out of a hanged man in time. The bird watches you gather them.' },
      { label: 'Walk on', fx: [], text: 'It says the word again, to your back.' },
    ], from: null },

  { id: 'a-man-with-no-company', group: 'unknown', name: 'A Man with No Company', fits: ['hold', 'war'], depth: 'any', tier: 0, who: null, art: null,
    line: 'A man in half a livery sits by the road with his boots off. He says his company went on ahead.',
    hint: 'A soldier who has left his company. A follower for coin, or coin for giving him up, which is Foul.',
    behind: 'The Straggler joins you for 6 coin. You need room for 1 more follower. Or tell the garrison: gain 8 coin, and 1 Guilt is added to your deck. That is Foul. Or share your water: regain 1 Nerve.',
    text: 'A man in half a livery sits by the road with his boots off. He says his company went on ahead. The border is a mile behind him, and he keeps not looking at it.',
    options: [
      { label: 'Take him on', hint: '**Coin** [-6]\nThe Straggler joins you', need: { coin: 6, room: true }, fx: [['coin', -6], ['follower', 'straggler']], text: 'He puts his boots on quickly. He has been ready to leave for some time.' },
      { label: 'Tell the garrison where he sits', hint: '**Foul**\n**Coin** [+8]\n**Guilt** in your deck [+1!]', foul: true, fx: [['coin', 8], ['burden', 'guilt', 1]], text: 'The serjeant pays you from a bag kept for it. They are back with him before dark.' },
      { label: 'Share your water and go on', hint: '**Nerve** [+1]', fx: [['nerve', 1]], text: 'He tells you which fords are watched. It is the truest thing anybody has said to you this week.' },
    ], from: null },

  { id: 'the-lenders-table', group: 'unknown', name: 'The Lender’s Table', fits: ['town', 'under'], depth: 'any', tier: 1, who: null, art: null,
    line: 'A table in the street, a ledger, a scale. The man behind it lends. The man behind him collects.',
    hint: 'A loan that comes with a man to mind it. Or a Debt paid off.',
    behind: 'Borrow with his man: The Moneylender’s Bruiser joins you, 30 coin, 2 Debt. You need room for 1 more follower. Or borrow without: 20 coin, 1 Debt. Or pay 5 coin: 1 Debt is removed from your deck.',
    text: 'A table in the street, a ledger, a scale. The man behind it lends. The man behind him collects. Both of them have already looked at your boots.',
    options: [
      { label: 'Borrow, and take his man along', hint: 'The Moneylender’s Bruiser joins you\n> **Coin** [+30]\n> **Debt** in your deck [+2!]', need: { room: true }, fx: [['follower', 'moneylenders-bruiser']], text: 'You make your mark. The big man picks up your pack as if it were already theirs.' },
      { label: 'Pay off what you owe', hint: 'Needs a **Debt**\n**Coin** [-5]\n**Debt** in your deck [-1!]', need: { burden: 'debt', coin: 5 }, fx: [['coin', -5], ['mend', 'debt', 1]], text: 'He strikes a line through your name, slowly, so that you can watch it done.' },
      { label: 'Borrow without the man', hint: '**Coin** [+20]\n**Debt** in your deck [+1!]', fx: [['coin', 20], ['burden', 'debt', 1]], text: 'He lends less to a debtor nobody is minding. He writes the smaller sum in the same careful hand.' },
      { label: 'Walk past the table', fx: [], text: 'The lender does not look up. The other one does.' },
    ], from: null },

  { id: 'the-catchpole', group: 'unknown', name: 'The Catchpole', fits: ['town', 'hold'], depth: 'any', tier: 1, who: null, art: null,
    line: 'A man with a pole and a loop of rope is reading the notices. He reads you as well, and nods.',
    hint: 'A taker of wanted men, for hire. Or coin for a name, which is Foul.',
    behind: 'The Catchpole joins you for 22 coin. You need room for 1 more follower. Or sell him a name: gain 8 coin, and 1 Guilt is added to your deck. That is Foul. Or pay 6 coin: choose 1 of 2 Guard cards.',
    text: 'A man with a pole and a loop of rope is reading the notices. He reads you as well, and nods. You are not on the board. He has checked.',
    options: [
      { label: 'Hire him', hint: '**Coin** [-22]\nThe Catchpole joins you', need: { coin: 22, room: true }, fx: [['coin', -22], ['follower', 'catchpole']], text: 'He coils the rope. He asks what you pay, and nothing else.' },
      { label: 'Sell him a name', hint: '**Foul**\n**Coin** [+8]\n**Guilt** in your deck [+1!]', foul: true, fx: [['coin', 8], ['burden', 'guilt', 1]], text: 'You give him somebody you met on the road. He writes it down without asking what they did.' },
      { label: 'Pay him to show you a hold', hint: '**Coin** [-6]\nChoose 1 of 2 Guard cards', need: { coin: 6 }, fx: [['coin', -6], ['cards', { n: 2, type: 'guard', tier: [0, 1], title: 'What he shows you' }]], text: 'He shows it on you, which is how he shows anything. Your arm remembers it for a week.' },
      { label: 'Keep walking', fx: [], text: 'He goes back to the notices. There are a great many of them.' },
    ], from: null },

  { id: 'a-woman-at-the-next-table', group: 'unknown', name: 'A Woman at the Next Table', fits: ['town', 'hold', 'outcast'], depth: 'any', tier: 2, who: 'assassin', art: null,
    line: 'A woman at the next table has not touched her cup. When you look again she is at yours.',
    hint: 'A quiet killer, for hire. Or a lesson for the price of a cup.',
    behind: 'The Quiet Woman joins you for 32 coin. You need room for 1 more follower. Or pay 4 coin: choose 1 of 2 Trick cards.',
    text: 'A woman at the next table has not touched her cup. When you look again she is at yours. She names a price before you have asked her anything.',
    options: [
      { label: 'Pay what she asks', hint: '**Coin** [-32]\nThe Quiet Woman joins you', need: { coin: 32, room: true }, fx: [['coin', -32], ['follower', 'quiet-woman']], text: 'She is gone from the table. On the road next morning she is simply there.' },
      { label: 'Buy her a cup and listen', hint: '**Coin** [-4]\nChoose 1 of 2 Trick cards', need: { coin: 4 }, fx: [['coin', -4], ['cards', { n: 2, type: 'trick', tier: [0, 1], title: 'What she tells you' }]], text: 'She talks for as long as the cup lasts, about doors and about sleeves.' },
      { label: 'Finish your own cup', fx: [], text: 'When you look up, the table is empty and her cup is still full.' },
    ], from: null },

  { id: 'the-nuns-in-the-barn', group: 'unknown', name: 'The Nuns in the Barn', fits: ['holy', 'ruin', 'wild'], depth: 'any', tier: 3, who: null, art: null,
    line: 'Six women in grey are singing matins in a barn. The seventh stops, and looks at you until you take your hat off.',
    hint: 'An abbess without a house. She follows only one who can ask her properly.',
    behind: 'With Presence 2, The Abbess of Saint Hild’s joins you. You need room for 1 more follower. Or give 8 coin: regain 2 Nerve, and 1 Guilt is removed from your deck. Or stay for the office: regain 1 Nerve.',
    text: 'Six women in grey are singing matins in a barn. The seventh stops, and looks at you until you take your hat off. Their house went down a mine, with the choir in it.',
    options: [
      { label: 'Offer her your road', hint: 'Needs **Presence** [2]\nThe Abbess of Saint Hild’s joins you', need: { attr: ['presence', 2], room: true }, fx: [['follower', 'abbess-of-saint-hilds']], text: 'She gives the keys to the eldest, and walks out past you. You are expected to follow.' },
      { label: 'Give for the house they lost', hint: '**Coin** [-8]\n**Nerve** [+2]\n**Guilt** in your deck [-1!]', need: { coin: 8 }, fx: [['coin', -8], ['nerve', 2], ['mend', 'guilt', 1]], text: 'She does not count it. She asks your name, and tells you it will be said.' },
      { label: 'Stand at the back until it is over', hint: '**Nerve** [+1]', fx: [['nerve', 1]], text: 'Nobody turns round. When it is over you find that you know the response.' },
    ], from: null },

  { id: 'the-child-at-the-gate', group: 'unknown', name: 'The Child at the Gate', fits: ['holy', 'ruin', 'uncanny'], depth: 'any', tier: 3, who: null, art: null,
    line: 'A child sits at the abbey gate with a bowl. The bowl is clean. So is the ground around it, for a yard on every side.',
    hint: 'A child that eats. It would follow you, and would not stop.',
    behind: 'The Hungry Child joins you, and does not leave you. You need room for 1 more follower. Or pay 4 coin to fill the bowl: regain 1 Nerve.',
    text: 'A child sits at the abbey gate with a bowl. The bowl is clean. So is the ground around it, for a yard on every side. The sisters feed it through the grille and do not come out.',
    options: [
      { label: 'Take it with you', hint: 'The Hungry Child joins you\n> It does not leave you', need: { room: true }, fx: [['follower', 'hungry-child']], text: 'It gets up and takes your hand. Behind you somebody shoots the bolt of the gate.' },
      { label: 'Fill the bowl', hint: '**Coin** [-4]\n**Nerve** [+1]', need: { coin: 4 }, fx: [['coin', -4], ['nerve', 1]], text: 'It eats what you bought, and then looks at the bowl, and then at you.' },
      { label: 'Do not stop', fx: [], text: 'You feel it watch you as far as the bend of the road.' },
    ], from: null },

  { id: 'the-woman-from-the-fen', group: 'unknown', name: 'The Woman from the Fen', fits: ['water', 'wild', 'uncanny'], depth: 'any', tier: 2, who: null, art: null,
    line: 'A woman stands in the reeds to her knees, quite dry. She says she has been waiting, and names the day you were born.',
    hint: 'A cunning woman who would walk with you. Or a curse, for coin.',
    behind: 'The Cunning Woman joins you, and 1 Dread is added to your deck. You need room for 1 more follower. Or pay 5 coin: choose 1 of 2 Curse cards.',
    text: 'A woman stands in the reeds to her knees, quite dry. She says she has been waiting, and names the day you were born. She has it right. You had it wrong.',
    options: [
      { label: 'Let her walk with you', hint: 'The Cunning Woman joins you\n**Dread** in your deck [+1!]', need: { room: true }, fx: [['follower', 'cunning-woman'], ['burden', 'dread', 1]], text: 'She comes out of the water without a ripple, and does not say what she was waiting for.' },
      { label: 'Ask her what is coming', hint: '**Coin** [-5]\nChoose 1 of 2 Curse cards', need: { coin: 5 }, fx: [['coin', -5], ['cards', { n: 2, type: 'curse', tier: [0, 2], title: 'What she tells you' }]], text: 'She tells you. You wish she had been less exact.' },
      { label: 'Go round by the road', fx: [], text: 'It is a mile longer. She is still standing there when you look back.' },
    ], from: null },

  { id: 'fever-in-the-street', group: 'unknown', name: 'Fever in the Street', fits: ['town', 'war'], depth: 'any', tier: 1, who: null, art: null,
    line: 'Chalk crosses on nine doors. A man in a beaked mask is working down the street with a cart and a bell.',
    hint: 'A plague doctor, for hire. Or his cart to help with, for coin and at a cost in Health.',
    behind: 'The Plague Doctor joins you for 18 coin. You need room for 1 more follower. Or help with the cart: lose 4 Health and gain 10 coin.',
    text: 'Chalk crosses on nine doors. A man in a beaked mask is working down the street with a cart and a bell. He stops the bell when he sees you are on your feet.',
    options: [
      { label: 'Hire him away from it', hint: '**Coin** [-18]\nThe Plague Doctor joins you', need: { coin: 18, room: true }, fx: [['coin', -18], ['follower', 'plague-doctor']], text: 'He leaves the cart where it stands. He says the street will manage, and it does not sound like a hope.' },
      { label: 'Help him with the cart', hint: '**Health** [-4]\n**Coin** [+10]', fx: [['body', -4], ['coin', 10]], text: 'The parish pays by the load. You do not ask what the cough is that you take away with you.' },
      { label: 'Hold your breath and pass', fx: [], text: 'You breathe again at the end of the street. He rings you through.' },
    ], from: null },

  { id: 'the-tiltyard', group: 'unknown', name: 'The Tiltyard', fits: ['hold', 'town'], depth: 'any', tier: 2, who: null, art: null,
    line: 'One knight in the tiltyard, riding at a post. His surcoat has been turned twice. He will not look at your purse.',
    hint: 'A knight without a lord. He follows a leader, or one who pays what he owes.',
    behind: 'With Presence 2, The Poor Knight joins you. Or pay 20 coin: he joins you. You need room for 1 more follower. Or ride at the post: with Might 2, 1 random attack card is upgraded. Without it: lose 3 Health.',
    text: 'One knight in the tiltyard, riding at a post. His surcoat has been turned twice. He will not look at your purse. The innkeeper is looking at it for him.',
    options: [
      { label: 'Ask him to ride with you', hint: 'Needs **Presence** [2]\nThe Poor Knight joins you', need: { attr: ['presence', 2], room: true }, fx: [['follower', 'poor-knight']], text: 'He gives you his name, all of it. It takes a while, and you do not smile.' },
      { label: 'Pay what he owes at the inn', hint: '**Coin** [-20]\nThe Poor Knight joins you', need: { coin: 20, room: true }, fx: [['coin', -20], ['follower', 'poor-knight']], text: 'He says it is a loan between gentlemen. Neither of you will speak of it again.' },
      { label: 'Take a pass at the post yourself', hint: '_With **Might** [2]:_ **Upgrade** 1 random card\n_Otherwise:_ **Health** [-3]', fx: [['test', 'might', 2, [['upgrade', { n: 1, random: true }]], [['body', -3]]]], text: 'He lends you the lance without a word, and watches your seat, and says one thing afterwards.' },
      { label: 'Watch him ride', fx: [], text: 'He hits the post every time. Nobody else is watching.' },
    ], from: null },

  { id: 'a-singer-at-the-fire', group: 'door', name: 'A Singer at the Fire', fits: ['any'], depth: 'any', tier: 1, who: null, art: null,
    line: 'Somebody is singing behind this door, and getting the names wrong.',
    hint: 'A singer who would follow you for coin, or a song for less.',
    behind: 'The Gleeman joins you for 12 coin. You need room for 1 more follower. Or pay 4 coin for a song: regain 2 Nerve. Or listen at the door: regain 1 Nerve.',
    text: 'A man with a small harp, a fire that is not his, and a song about a battle you were at. He has given your side the hill.',
    options: [
      { label: 'Take him on the road', hint: '**Coin** [-12]\nThe Gleeman joins you', need: { coin: 12, room: true }, fx: [['coin', -12], ['follower', 'gleeman']], text: 'He asks your name, and how you would like it to scan.' },
      { label: 'Pay for the song', hint: '**Coin** [-4]\n**Nerve** [+2]', need: { coin: 4 }, fx: [['coin', -4], ['nerve', 2]], text: 'He sings it through again with the hill on the right side.' },
      { label: 'Listen from the door', hint: '**Nerve** [+1]', fx: [['nerve', 1]], text: 'It is a good tune. Most of it is not true.' },
    ], from: null },

  { id: 'the-pedlars-cart', group: 'door', name: 'The Pedlar’s Cart', fits: ['any'], depth: 'any', tier: 1, who: null, art: null,
    line: 'A cart with a broken wheel, and a man sitting on the shaft as if he had chosen the spot.',
    hint: 'A pedlar: a follower for coin, his wares for coin, or coin for a hand with the wheel.',
    behind: 'The Pedlar joins you for 14 coin. You need room for 1 more follower. Or pay 10 coin: choose 1 of 2 pieces of gear. Or lift the cart: lose 2 Health and gain 6 coin.',
    text: 'Ribbons, needles, three saints’ teeth, and a cart that will go nowhere today. He says that selling is walking, and he can walk.',
    options: [
      { label: 'Tell him to bring the pack', hint: '**Coin** [-14]\nThe Pedlar joins you', need: { coin: 14, room: true }, fx: [['coin', -14], ['follower', 'pedlar']], text: 'He leaves the cart without a look. Everything worth having was in the pack.' },
      { label: 'Look through the cart', hint: '**Coin** [-10]\nChoose 1 of 2 pieces of gear', need: { coin: 10 }, fx: [['coin', -10], ['gears', { n: 2, tier: [0, 1] }]], text: 'He lays things out on the shaft, one at a time, and names a price for each as if it hurt.' },
      { label: 'Put your back under the axle', hint: '**Health** [-2]\n**Coin** [+6]', fx: [['body', -2], ['coin', 6]], text: 'It goes back on. He pays you, and is surprised at himself.' },
      { label: 'Wish him luck', fx: [], text: 'He says luck is the one thing he does not stock.' },
    ], from: null },

  { id: 'a-girl-in-the-wood', group: 'unknown', name: 'A Girl in the Wood', fits: ['wild'], depth: 'any', tier: 1, who: null, art: null,
    line: 'An arrow stands in the path a yard ahead of you. A girl comes down out of an oak to fetch it, and does not apologise.',
    hint: 'A poacher’s daughter who knows the paths. A guide for coin, or meat for less.',
    behind: 'The Poacher’s Daughter joins you for 12 coin. You need room for 1 more follower. Or pay 3 coin for the hare: heal 6 Health.',
    text: 'An arrow stands in the path a yard ahead of you. A girl comes down out of an oak to fetch it, and does not apologise. She says the path you are on goes nowhere you would like.',
    options: [
      { label: 'Ask her to guide you', hint: '**Coin** [-12]\nThe Poacher’s Daughter joins you', need: { coin: 12, room: true }, fx: [['coin', -12], ['follower', 'poachers-daughter']], text: 'She leaves the path at once. After a while you see that there was another one all along.' },
      { label: 'Buy the hare at her belt', hint: '**Coin** [-3]\n**Health** [+6]', need: { coin: 3 }, fx: [['coin', -3], ['heal', 6]], text: 'She skins it while you make the fire, and is gone before it is cooked.' },
      { label: 'Give her the arrow back', fx: [], text: 'She takes it, looks down the shaft, and goes back up the oak.' },
    ], from: null },

  { id: 'the-abbey-wall', group: 'unknown', name: 'The Abbey Wall', fits: ['holy'], depth: 'any', tier: 0, who: null, art: null,
    line: 'A girl in a novice’s habit drops off the top of the abbey wall, lands badly, and asks which way the road goes.',
    hint: 'A novice who is leaving. Take her along, or take her back for coin.',
    behind: 'The Runaway Novice joins you. You need room for 1 more follower. Or take her back to the gate: gain 6 coin.',
    text: 'A girl in a novice’s habit drops off the top of the abbey wall, lands badly, and asks which way the road goes. She has a book under her arm that is not hers to take.',
    options: [
      { label: 'Take her along', hint: 'The Runaway Novice joins you', need: { room: true }, fx: [['follower', 'runaway-novice']], text: 'She limps for a mile and will not be helped. She reads as she walks.' },
      { label: 'Take her back to the gate', hint: '**Coin** [+6]', fx: [['coin', 6]], text: 'The porteress pays you and does not thank you. The girl looks at the wall again as she goes in.' },
      { label: 'Point down the road', fx: [], text: 'She goes the other way, to be safe.' },
    ], from: null },

  { id: 'the-churchyard', group: 'door', name: 'The Churchyard', fits: ['holy', 'ruin', 'town'], depth: 'any', tier: 0, who: null, art: null,
    line: 'A spade is going behind this wall, slowly, worked by somebody in no hurry.',
    hint: 'A gravedigger who would follow you for coin. Or a grave to help dig.',
    behind: 'The Sexton joins you for 8 coin. You need room for 1 more follower. Or dig with him: lose 2 Health, and 1 Dread is removed from your deck. Or sit a while: regain 1 Nerve.',
    text: 'An old man to his waist in a grave, and four more marked out with string. He says the parish has gone, and the work has not.',
    options: [
      { label: 'Offer him the road', hint: '**Coin** [-8]\nThe Sexton joins you', need: { coin: 8, room: true }, fx: [['coin', -8], ['follower', 'sexton']], text: 'He finishes the grave first. Then he cleans the spade, and brings it.' },
      { label: 'Take the other spade', hint: 'Needs a **Dread**\n**Health** [-2]\n**Dread** in your deck [-1!]', need: { burden: 'dread' }, fx: [['body', -2], ['mend', 'dread', 1]], text: 'It is plain work. By the bottom of it you have stopped listening for anything.' },
      { label: 'Sit on the wall a while', hint: '**Nerve** [+1]', fx: [['nerve', 1]], text: 'He tells you who lies where, and what each of them was like. None of it frightens him.' },
    ], from: null },

  { id: 'the-last-barrel', group: 'unknown', name: 'The Last Barrel', fits: ['town', 'hold', 'war'], depth: 'any', tier: 0, who: null, art: null,
    line: 'The alehouse is shut for good. The brewer’s widow is nailing the door, and the last barrel stands in the road.',
    hint: 'An alewife with nowhere to pour. A follower for coin, or a drink for less.',
    behind: 'The Alewife joins you for 8 coin. You need room for 1 more follower. Or pay 3 coin for what is left: heal 5 Health and regain 1 Nerve.',
    text: 'The alehouse is shut for good. The brewer’s widow is nailing the door, and the last barrel stands in the road. She drives the nails as if each one had a name.',
    options: [
      { label: 'She can come, with the barrel', hint: '**Coin** [-8]\nThe Alewife joins you', need: { coin: 8, room: true }, fx: [['coin', -8], ['follower', 'alewife']], text: 'She takes the coin as an advance, and tells you what the rest will be.' },
      { label: 'Buy what is left in it', hint: '**Coin** [-3]\n**Health** [+5]\n**Nerve** [+1]', need: { coin: 3 }, fx: [['coin', -3], ['heal', 5], ['nerve', 1]], text: 'It is good ale. She watches you drink it as if you were taking a child away.' },
      { label: 'Leave her to her door', fx: [], text: 'The hammer goes on behind you, as far as the end of the street.' },
    ], from: null },

  { id: 'a-boy-in-good-boots', group: 'unknown', name: 'A Boy in Good Boots', fits: ['hold', 'ruin', 'war'], depth: 'any', tier: 2, who: null, art: null,
    line: 'Four men are arguing over a boy in good boots, who is tied to a cart. The boy is the calmest of the five.',
    hint: 'A hostage whose house would pay for him. Bought, or taken by a fight.',
    behind: 'The Hostage joins you for 12 coin, or after a fight you win. Your favour with the realm you stand in falls by 1. You need room for 1 more follower. Or take a share: 10 coin and 1 Guilt. That is Foul.',
    text: 'Four men are arguing over a boy in good boots, who is tied to a cart. The boy is the calmest of the five. He tells you whose son he is before anybody can stop him.',
    options: [
      { label: 'Buy him from them', hint: '**Coin** [-12]\nThe Hostage joins you\n> **Favour** with this realm falls by 1', need: { coin: 12, room: true }, fx: [['coin', -12], ['follower', 'hostage']], text: 'They take the coin and the cart, and are glad to be rid of the arguing.' },
      { label: 'Take him from them', hint: 'A fight\n> _If you win:_ The Hostage joins you', need: { room: true }, fx: [['fight', 'local', { of: ['footpad', 'deserter', 'reavers', 'men-at-arms'], lvl: 0, win: [['follower', 'hostage']] }]], text: 'The boy sits down on the cart to watch.' },
      { label: 'Take a share for seeing nothing', hint: '**Foul**\n**Coin** [+10]\n**Guilt** in your deck [+1!]', foul: true, fx: [['coin', 10], ['burden', 'guilt', 1]], text: 'They pay you out of what his boots will fetch. He watches the coin change hands, and learns your face.' },
      { label: 'It is not your quarrel', fx: [], text: 'The boy watches you go, and does not seem to hold it against you.' },
    ], from: null },

  { id: 'a-horse-nobody-rides', group: 'unknown', name: 'A Horse Nobody Rides', fits: ['war', 'hold', 'wild'], depth: 'any', tier: 2, who: null, art: null,
    line: 'A war horse stands in the trampled corn, saddled, with one rein cut. Three men have tried to catch it.',
    hint: 'A destrier without a rider. It comes to one it respects, or is bought from men who do not own it.',
    behind: 'With Presence 2, The Destrier joins you. Without it: lose 5 Health. Or pay 20 coin: it joins you. You need room for 1 more follower. Or the saddlebags: with Finesse 2 a piece of gear, without it lose 4 Health.',
    text: 'A war horse stands in the trampled corn, saddled, with one rein cut. Three men have tried to catch it. One of them is still lying where it left him.',
    options: [
      { label: 'Walk up to it slowly', hint: '_With **Presence** [2]:_ The Destrier joins you\n_Otherwise:_ **Health** [-5]', need: { room: true }, fx: [['test', 'presence', 2, [['follower', 'destrier']], [['body', -5]]]], text: 'It watches you come the whole way.' },
      { label: 'Pay the men to hold it', hint: '**Coin** [-20]\nThe Destrier joins you', need: { coin: 20, room: true }, fx: [['coin', -20], ['follower', 'destrier']], text: 'It takes all three of them and a sack over its head. They earn the coin.' },
      { label: 'Cut the saddlebags loose', hint: '_With **Finesse** [2]:_ choose 1 of 2 pieces of gear\n_Otherwise:_ **Health** [-4]', fx: [['test', 'finesse', 2, [['gears', { n: 2, tier: [0, 1] }]], [['body', -4]]]], text: 'You come at it from the side the rein hangs on. It lets you get as far as the buckle.' },
      { label: 'Leave it to the corn', fx: [], text: 'It goes back to grazing. The saddle will rot off it in a year.' },
    ], from: null },

  { id: 'the-journeymans-fire', group: 'door', name: 'The Journeyman’s Fire', fits: ['any'], depth: 'any', tier: 1, who: null, art: null,
    line: 'Hammering behind this door, in a rhythm that stops whenever a footstep does.',
    hint: 'A smith on his travelling years: a follower for coin, or a card upgraded for coin.',
    behind: 'The Journeyman Smith joins you for 16 coin. You need room for 1 more follower. Or pay 8 coin: upgrade 1 card of your choice. Or watch him work: regain 1 Nerve.',
    text: 'A young smith with a borrowed anvil and three years of road behind him. He shows you his hands before you have asked what he can do.',
    options: [
      { label: 'Offer him the rest of his road', hint: '**Coin** [-16]\nThe Journeyman Smith joins you', need: { coin: 16, room: true }, fx: [['coin', -16], ['follower', 'journeyman-smith']], text: 'He packs the hammers by size. The anvil goes back to whoever he had it from.' },
      { label: 'Have him put an edge on it', hint: '**Coin** [-8]\n**Upgrade** 1 card of your choice', need: { coin: 8 }, fx: [['coin', -8], ['upgrade', { n: 1 }]], text: 'He works with his tongue between his teeth, and will not be spoken to.' },
      { label: 'Watch him work', hint: '**Nerve** [+1]', fx: [['nerve', 1]], text: 'There is a quiet in watching something made properly.' },
    ], from: null },
];
EVENTS.push(...COMPANY_2);

// =====================================================================================================================
// EXPANSION 1 (design/cards/expansion-1.md). Events that hand out cards of the expansion by name: the three mythics, which nothing
// else offers, and two legendary cards that belong to no school. Added lines only: the lists above are as they were.
// =====================================================================================================================
const EXP1_EVENTS = [
  { id: 'the-sleeper-in-the-chalk', group: 'unknown', name: 'The Sleeper in the Chalk', fits: ['ruin', 'under', 'uncanny'], depth: 'late', tier: 4, who: null, art: null,
    line: 'A barrow door stands open, and a lamp burns inside that nobody trimmed.',
    hint: 'The King Under the Hill lends gold. Something else lies there that he does not lend.',
    behind: 'Take the gold: 25 coin and a Debt. Or take the crown: The Crown Under the Hill joins your deck, and a Dread with it. Or leave.',
    text: 'A barrow door stands open, and a lamp burns inside that nobody trimmed. A table is laid, with a purse on it. The sleeper at its head wears a crown, and has not moved since the chalk was cut.',
    options: [
      { label: 'Take the gold he lends', hint: '**Coin** [+25]\n**Debt** in your deck [+1!]', fx: [['coin', 25], ['burden', 'debt', 1]], text: 'The purse is heavy and the coin is old. Somewhere a tally is cut.' },
      { label: 'Take the crown from his head', hint: '**The Crown Under the Hill** in your deck [+1!]\n> It is a **special edition**: Gilded\n**Dread** in your deck [+1!]', fx: [['card', 'crownunderhill', { ed: 'gilded' }], ['burden', 'dread', 1]], text: 'He does not wake. All the way out you walk as somebody walks who has been seen.' },
      { label: 'Leave the lamp burning', fx: [], text: 'You pull the door to. It was not shut when you came, and it is not shut now.' },
    ], from: null },

  { id: 'a-stone-for-the-wall', group: 'unknown', name: 'A Stone for the Wall', fits: ['hold', 'war'], depth: 'mid', tier: 4, who: null, art: null,
    line: 'Masons on the wall walk, cutting stones for men who are not dead yet.',
    hint: 'An unpaid garrison counts its dead in stones. One stone is spare.',
    behind: 'Carry a stone up: lose 3 Health, and The Marrowall Stone joins your deck. Or pay 6 coin for a name to be cut: 1 Guilt is removed. Or walk on.',
    text: 'Masons on the wall walk, cutting stones for men who are not dead yet. The pay stopped at Marrowall and the wall did not. The foreman looks at you, then at the stone he has just finished.',
    options: [
      { label: 'Carry a stone up for him', hint: '**Health** [-3]\n**The Marrowall Stone** in your deck [+1!]', fx: [['body', -3], ['card', 'marrowstone']], text: 'You set it in the course. He hands you back a smaller one, cut early, and does not say whose.' },
      { label: 'Pay for a name to be cut', hint: '**Coin** [-6]\n**Guilt** in your deck [-1!]', need: { coin: 6, burden: 'guilt' }, fx: [['coin', -6], ['mend', 'guilt', 1]], text: 'He cuts it small and deep. It is a name you had been carrying.' },
      { label: 'Walk on under the wall', fx: [], text: 'The chisels keep time behind you for a long way.' },
    ], from: null },

  { id: 'the-keepers-seal', group: 'unknown', name: 'The Keeper’s Seal', fits: ['town', 'water'], depth: 'mid', tier: 4, who: null, art: null,
    line: 'A toll house with the bar down, and nobody at it but the keeper.',
    hint: 'A toll keeper would give a great deal to be let go. What he has to give is the seal.',
    behind: 'Let him go and take the seal: The Tax Farmer’s Seal joins your deck. Or take his strongbox: 14 coin and a Guilt. Or pay the toll of 3 coin.',
    text: 'A toll house with the bar down, and nobody at it but the keeper. His men went for their pay and did not come back. He puts the seal on the table between you. Flaven farms this road, and the seal is all of Flaven that is here.',
    options: [
      { label: 'Take the seal and let him go', hint: '**The Tax Farmer’s Seal** in your deck [+1!]', fx: [['card', 'taxseal']], text: 'He is out of the back door before you have picked it up. The road is yours to tax, and everybody on it knows.' },
      { label: 'Take the strongbox', hint: '**Coin** [+14]\n**Guilt** in your deck [+1!]', fx: [['coin', 14], ['burden', 'guilt', 1]], text: 'It is mostly clipped pennies. He watches you count them.' },
      { label: 'Pay the toll and pass', hint: '**Coin** [-3]', need: { coin: 3 }, fx: [['coin', -3]], text: 'He writes it down. He is the last on this road who does.' },
    ], from: null },

  { id: 'the-ice-standard', group: 'unknown', name: 'The Ice Standard', fits: ['war', 'ruin'], depth: 'mid', tier: 3, who: null, art: null,
    line: 'A banner stands upright in a field of old dead, stiff with frost.',
    hint: 'The Vigil’s standard still stands on Hoar Field. A night beside it teaches something, and costs Health.',
    behind: 'Stand the watch: lose 5 Health, and The Standard Still Stands joins your deck. Or search the dead: 12 coin and a Guilt. Or pass by.',
    text: 'A banner stands upright in a field of old dead, stiff with frost. Six hundred lie round it where they stood. Nobody has taken it down in nineteen years, and nobody has been asked to.',
    options: [
      { label: 'Stand a night’s watch beside it', hint: '**Health** [-5]\n**The Standard Still Stands** in your deck [+1!]\n> It is a **special edition**: Moonlit', fx: [['body', -5], ['card', 'standardstands', { ed: 'moonlit' }]], text: 'Nothing comes. Towards dawn you understand why they did not move.' },
      { label: 'Search the dead around it', hint: '**Coin** [+12]\n**Guilt** in your deck [+1!]', fx: [['coin', 12], ['burden', 'guilt', 1]], text: 'Rings, a buckle, a purse frozen shut. The banner does not turn to watch you.' },
      { label: 'Pass by at a distance', fx: [], text: 'You give it the width of the field. So does everybody.' },
    ], from: null },

  { id: 'the-thief-takers-rope', group: 'unknown', name: 'The Thief-Taker’s Rope', fits: ['town', 'wild'], depth: 'mid', tier: 3, who: null, art: null,
    line: 'A rider comes on at a walk, and a man on a rope walks ahead of the horse.',
    hint: 'A thief-taker with a prisoner to deliver. He sells his knot, and the prisoner would pay for a cut rope.',
    behind: 'Pay 10 coin: The Thief-Taker’s Knot joins your deck. Or cut the rope: 8 coin from the prisoner, and a fight against an enemy 1 level stronger. Or stand aside.',
    text: 'A rider comes on at a walk, and a man on a rope walks ahead of the horse. Mardrek works for whichever court pays on delivery, and this one pays well. The prisoner looks at you as a drowning man looks at a plank.',
    options: [
      { label: 'Pay him to show you the knot', hint: '**Coin** [-10]\n**The Thief-Taker’s Knot** in your deck [+1!]\n> It is a **special edition**: Woodcut', need: { coin: 10 }, fx: [['coin', -10], ['card', 'thieftakersknot', { ed: 'woodcut' }]], text: 'Twice slowly, once fast. He does not show it a fourth time.' },
      { label: 'Cut the rope', hint: '**Coin** [+8]\nFight an enemy [1] level stronger', fx: [['coin', 8], ['fight', 'local', { of: ['bailiffs', 'men-at-arms', 'crossbowmen'], lvl: 1 }]], text: 'The prisoner pays you as he runs. Mardrek stays on the horse. His men do not.' },
      { label: 'Stand aside for the horse', fx: [], text: 'The rope goes by at the height of your knee. Neither of them looks back.' },
    ], from: null },
];
EVENTS.push(...EXP1_EVENTS);
EVENTS.push(...(typeof require === 'function' ? require('./x3a.js') : root.X3aData).EVENTS);   // EXPANSION 3A: The Long Winter

// ==== EXPANSION 3C begin ====
{ const X3 = typeof require === 'function' ? require('./x3c.js') : root.X3c; if (X3) EVENTS.push(...X3.EVENTS); }   // The Old Things: ten events
// ==== EXPANSION 3C end ====
// ==== EXPANSION 4B begin ====
{ const X4 = typeof require === 'function' ? require('./x4b.js') : root.X4b; if (X4) EVENTS.push(...X4.EVENTS); }   // the one place where The Loom at Polrethan is found
// ==== EXPANSION 4B end ====
// ==== EXPANSION 4c begin ====
{ const X4 = typeof require === 'function' ? require('./x4c.js') : root.X4cData; if (X4) EVENTS.push(...X4.EVENTS); }   // The Drowned Shore: ten events
// ==== EXPANSION 4c end ====
// ==== WOLFSKIN B begin ====
{ const W = typeof require === 'function' ? require('./wolfskin-b.js') : root.WolfskinB; if (W) EVENTS.push(...W.EVENTS); }   // The Wolfskin: 8 events
// ==== WOLFSKIN B end ====
const api = { EVENTS, TERMS };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GameEvents = api;
})(typeof self !== 'undefined' ? self : this);
