// Gravitas — the fourth expansion, part 4C: The Drowned Shore (design/EXPANSION-4.md). What it brings outside the cards and the enemies (those are in design/cards/expansion-4c.js):
// 10 pieces of gear, 3 followers with their cards, 10 events. Read by sheet.js, events.js and work.js (one marked line each). The rules are in fight.js and run.js under "EXPANSION 4c".
// Kit keys of its own (fight.js): flood and ebb (what your attacks deal more in even rounds, and in odd ones), dry (so much of your Guard stays when a round begins), tines (each hit of an attack with several hits),
//   trap (Guard in the next round for each card left in your hand), leak (Health lost for each card left in your hand; leakFrom: so many cards cost nothing), gate (every third round: so much more Effort, and as many cards).
// Followers: swims { ways, n, fx }: after so many ways over water he leaves, and fx is what he leaves you. lays { n, max }: after so many of the dead slain with her, her card is upgraded and your maximum Health rises.
// Events that come back to what you did:
//   ['w4did', key, event]   the run remembers `key` (S.past.w4). `event`, if there is one, is the next event of an unknown site that suits the land you are in
//   recalls: [{ how: 'w4', who: key, text, options }]   what the event is for a run that remembers `key`. A memory is used once by each event
//   ['w4law']               the other law of the land you are in holds from now on. need: { otherLaw: true }: only where the land has another
//   kinds: ['ferry']        an event for these kinds of land only, and only on the map
(function (root) { 'use strict';
const ONCE = '_Once in a fight, by its button:_ ', FREED = 12;
const CURSE = `**Cursed**: it cannot be taken off, and no other piece goes into its slot\n> A shrine frees you of it for [${FREED}] **coin**. The piece is then gone`;
const g = (id, name, slot, tier, price, line, text, o) => Object.assign({ id, name, slot, tier, price, art: null, from: null, line, text: o && o.cursed ? text + '\n' + CURSE : text }, o);
const both = { kit: { firstDraw: 2 } }, pair = name => `\n_**Pair** with ${name}:_ you draw [2] cards more in the first round of every fight`;
const GEAR = [
  // ---- a pair: what the pilot Arnvid had on him ----
  g('w4-arnvids-lead', 'Arnvid’s Lead', 'charm', 1, 24, 'He sounded every channel off Ormness with it.', 'You see the cards the enemy will play in rounds 1 and 2 of every fight' + pair('Arnvid’s Boots'), { terms: { foresee: 2 }, pair: 'w4-arnvids-boots', both }),
  g('w4-arnvids-boots', 'Arnvid’s Boots', 'feet', 1, 24, 'They stood on the sand at low water. He was not found.', '**Guard** at the start of every round [+2]\nA path, a ford or a pass of 2 days or more takes [1] day fewer' + pair('Arnvid’s Lead'), { kit: { ward: 2, rough: 1 }, pair: 'w4-arnvids-lead', both }),
  // ---- two with a button ----
  g('w4-bailing-scoop', 'Bailing Scoop', 'pack', 1, 22, 'Carved from one piece of alder.', ONCE + 'the cards in your hand go to your discard pile\n> You draw [4] cards', { use: { text: 'The cards in your hand go to your discard pile. Draw [4] cards.', fx: [['renew', 4]] } }),
  g('w4-long-line', 'The Long Line', 'off', 1, 24, 'Forty fathoms of tarred cord with a hook at the end.', ONCE + 'you choose a card in your draw pile\n> Next round it comes into your hand and costs [0] **Effort** in that round', { use: { text: 'Choose a card in your draw pile. Next round it comes into your hand and costs [0] Effort in that round.', fx: [['haul', 1]], needs: 'drawNotEmpty', needsText: 'Your draw pile is empty.' } }),
  // ---- four of the shore ----
  g('w4-half-tide-ring', 'The Half-Tide Ring', 'charm', 2, 46, 'It is wet for half the day.', '_In even rounds (2, 4, 6):_ damage of each of your **attacks** [+4]\n_In odd rounds:_ damage of each of your **attacks** [-1]', { kit: { flood: 4, ebb: -1 } }),
  g('w4-tarred-coat', 'Tarred Coat', 'body', 1, 24, 'It stands up by itself.', '_When a new round begins:_ up to [4] of your **Guard** stays', { kit: { dry: 4 } }),
  g('w4-eel-fork', 'Eel Fork', 'hand', 1, 24, 'Five flat tines. The eel is caught between them.', 'Damage of each hit of an **attack** that hits more than once [+2]', { kit: { tines: 2 } }),
  g('w4-eel-trap', 'Wicker Eel-Trap', 'pack', 1, 22, 'Easy to get into.', '_For each card left in your hand when a round ends:_ **Guard** at the start of the next round [+2]', { kit: { trap: 2 } }),
  // ---- one that cannot be taken off, and one with a proper name ----
  g('w4-grey-bridle', 'The Grey Horse’s Bridle', 'off', 2, 42, 'It is wet each time you pick it up.', 'You draw [2] cards more each round\n_When a round ends, for each card in your hand beyond the first [2]:_ **Health** [-1]', { cursed: true, kit: { draw: 2, leak: 1, leakFrom: 2 } }),
  g('w4-dahoune', 'Dahoune', 'charm', 4, null, 'The key of a sea-gate. There is no town behind the gate any more.', '_In every third round of a fight (3, 6, 9):_ **Effort** [+2]\n> You draw [2] cards more', { kit: { gate: 2 }, unique: true, of: 'w4_skorvald' }),
];

const bound = o => Object.assign({ school: 'bound', bound: true, type: 'companion', art: null }, o);
const FOLLOWERS = [
  { id: 'w4-man-from-the-nets', name: 'The Man From the Nets', tier: 2, who: null, from: null, card: 'f-w4-brings-it-up', line: 'Fishermen pulled him up. He has not said where he lives.', text: 'Adds **He Brings It Up** to your deck\n_The 3rd time you travel over a ford, a ferry or a bridge with him:_ he goes back into the water\n> You then take 1 of 3 pieces of gear, up to Rare', swims: { ways: ['ford', 'ferry', 'bridge'], n: 3, fx: [['gears', { n: 3, tier: [1, 2], title: 'What he brought up for you' }]] } },
  { id: 'w4-widow-of-ravensey', name: 'The Widow of Ravensey', tier: 1, who: null, from: null, card: 'f-w4-back-under', line: 'She was at the market when the sea came. Everybody else was at home.', text: 'Adds **Back Under** to your deck\n_After you have slain [3] of the dead with her:_ **Back Under** is upgraded\n> **Maximum Health** [+4]', lays: { n: 3, max: 4 } },
  { id: 'w4-cradle-cat', name: 'The Cat From the Cradle', tier: 1, who: null, from: null, card: 'f-w4-balance', line: 'A cradle came in on the flood. This cat was in it and kept it level.', text: 'Adds **It Keeps the Balance** to your deck\n**Camp** risk each night [-10!]%\n_Each night in camp:_ **Health** [-2]\n_If you **yield**:_ it leaves you', kit: { watch: 10, camp: -2 }, leaves: ['yield'] },
];
const CARDS = [
  bound({ id: 'f-w4-brings-it-up', name: 'He Brings It Up', cost: 1, tier: 2, flavour: 'He is gone for a long time. He does not breathe any faster afterwards.', text: 'Deal {c8}. Choose a card in your draw pile. Next round it comes into your hand and costs [0] Effort in that round.', fx: [['hit', 8], ['haul', 1]], up: { text: 'Deal {c12}. Choose a card in your draw pile. Next round it comes into your hand and costs [0] Effort in that round.', fx: [['hit', 12], ['haul', 1]] } }),
  bound({ id: 'f-w4-back-under', name: 'Back Under', cost: 1, tier: 1, conditional: true, flavour: 'She knows most of the drowned by name.', text: 'Deal {c7}. If the enemy has no Guard left after that, deal {c5} once more.', fx: [['hit', 7], ['if', 'foeNoGuard', [['hit', 5]]]], up: { text: 'Deal {c9}. If the enemy has no Guard left after that, deal {c8} once more.', fx: [['hit', 9], ['if', 'foeNoGuard', [['hit', 8]]]] } }),
  bound({ id: 'f-w4-balance', name: 'It Keeps the Balance', cost: 0, tier: 1, conditional: true, flavour: 'The cat leans to whichever side is higher.', text: 'If you have more Guard than the enemy, deal {c6}. If not, gain [6] Guard.', fx: [['if', 'guardAhead', [['hit', 6]], [['flatGuard', 6]]]], up: { text: 'If you have more Guard than the enemy, deal {c9}. If not, gain [9] Guard.', fx: [['if', 'guardAhead', [['hit', 9]], [['flatGuard', 9]]]] } }),
];
// what each of them can do when sent to work, or in camp (data/work.js, WHO)
const WORK = { 'w4-man-from-the-nets': { good: 'carry', can: ['ahead'], camp: ['forage+'], home: ['coin', 8] }, 'w4-widow-of-ravensey': { good: 'word', can: ['in', 'ahead'], camp: ['watch'], home: ['coin', 7] }, 'w4-cradle-cat': { good: 'scout', can: ['in'], camp: ['watch+'], home: ['body', 5] } };

const o = (label, hint, fx, text, more) => Object.assign({ label, hint, fx, text }, more), NONE = 'Nothing happens', LATER = '\n> This comes back later in the run';
const ev = (id, name, fits, depth, tier, line, more, hint, behind, options, extra) => Object.assign({ id, group: 'unknown', name, fits, depth, tier, who: null, art: null, line, hint, behind, text: more ? line + ' ' + more : line, options, from: null }, extra);
const did = (key, next) => next ? ['w4did', key, next] : ['w4did', key], fight = (foe, win, lvl) => ['fight', 'local', Object.assign({ of: [foe], win }, lvl ? { lvl } : null)];
const EVENTS = [
  ev('w4-man-in-the-net', 'The Man in the Net', ['water'], 'any', 0, 'Fishermen have pulled up a man in their net. He came from the bottom, and he breathes.', '“Tell us how long we shall live, or you will never see your home again,” they say. He does not answer.',
    'A man out of the sea. Buy him free, take him with you, or ask him.', 'Pay 8 coin: he goes free, and he remembers it. Or he joins you, and a Guilt with him. Or ask him about your own death: 2 Nerve and a Dread. Or go on.', [
      o('Buy him free', '**Coin** [-8]' + LATER, [['coin', -8], did('merman', 'w4-hand-under-the-boat')], 'He goes over the side without a word.', { need: { coin: 8 } }),
      o('Take him with you', 'Needs room for a follower\n**The Man From the Nets** joins you\n**Guilt** in your deck [+1!]', [['follower', 'w4-man-from-the-nets'], ['burden', 'guilt', 1]], 'He walks badly. He looks back at the water.', { need: { room: true } }),
      o('Ask him when you will die', '**Nerve** [+2]\n**Dread** in your deck [+1!]', [['nerve', 2], ['burden', 'dread', 1]], '“It is of little worth to you to know this,” he says. Then he tells you.'),
      o('Go on', NONE, [], 'They are still asking him when you leave.')]),
  ev('w4-hand-under-the-boat', 'Something Holds the Boat', ['water', 'wild'], 'any', 2, 'Halfway across the water, something takes hold of the boat from below.', '',
    'Something under the boat.', 'If you bought the man in the net free, it is he: gear, or rest and a quiet fight, or an upgrade. Otherwise: fight The Net off Thorness for gear, or pay 6 coin, or lose 5 Health.', [
      o('Cut the boat loose', 'A fight against The Net off Thorness\n> _If you win:_ you take 1 of 2 pieces of gear', [fight('w4_net', [['gears', { n: 2, tier: [0, 1] }]])], 'It is a net. It does not like to be cut.'),
      o('Throw coin over the side', '**Coin** [-6]\n**Nerve** [+1]', [['coin', -6], ['nerve', 1]], 'The boat comes free. The ferryman has seen this done before.', { need: { coin: 6 } }),
      o('Row as hard as you can', '**Health** [-5]', [['body', -5]], 'The boat comes free with half of its paint gone.')],
    { recalls: [{ how: 'w4', who: 'merman', text: 'Halfway across the water, a hand takes hold of the boat from below. It is the man you bought out of the net.', options: [
      o('Take what he has brought you', 'You take 1 of 3 pieces of gear, up to Rare', [['gears', { n: 3, tier: [1, 2] }]], 'He puts it into the boat and is gone.'),
      o('Let him pull you across', '**Health** [+10]\n_Your next fight:_ the enemy plays no card in round 1', [['heal', 10], ['carry', 'gateIdle', true]], 'You sleep, and wake on the other side.'),
      o('Ask him what he has seen', '**Nerve** [+1]\n**Upgrade** 1 card of your choice', [['nerve', 1], ['upgrade', { n: 1 }]], 'This time he answers.')] }] }),
  ev('w4-lamp-on-the-cliff', 'A Lamp on the Cliff', ['water', 'outcast'], 'any', 0, 'At night men hang a lamp on a cliff where there is no harbour. A ship is turning towards it.', '',
    'Men with a false light. Stop them, warn the ship, or take a share.', 'Fight The Lamps of Arness, or lose 6 Health to warn the ship: both save it, and it comes back. Or take 16 coin and a Guilt and say nothing: that comes back too.', [
      o('Put the lamp out', 'A fight against The Lamps of Arness\n> _If you win:_ **Nerve** [+1]' + LATER, [fight('w4_lamps', [['nerve', 1], did('lampout', 'w4-wreck-at-low-water')])], 'They put down the rope and pick up their hooks.'),
      o('Shout to the ship and run', '**Health** [-6]' + LATER, [['body', -6], did('lampout', 'w4-wreck-at-low-water')], 'The ship turns away. The men on the cliff have stones, and good arms.'),
      o('Take a share and say nothing', '**Coin** [+16]\n**Guilt** in your deck [+1!]' + LATER, [['coin', 16], ['burden', 'guilt', 1], did('lamplit', 'w4-wreck-at-low-water')], 'They pay you before the ship has struck.')]),
  ev('w4-wreck-at-low-water', 'The Wreck at Low Water', ['water', 'wild', 'war'], 'any', 1, 'A wreck lies on the sand at low water. The sea will be back over it by evening.', '',
    'A wreck. What it is to you depends on what you did.', 'If you let the false lamp burn, her drowned crew is still aboard. If you stopped it, the ship is whole and her crew pays you. Otherwise: search the hold, bury the crew, or go on.', [
      o('Search the hold', '**Health** [-4]\nYou take 1 of 2 pieces of gear', [['body', -4], ['gears', { n: 2, tier: [0, 2] }]], 'The water in the hold is up to your neck before you find anything.'),
      o('Bury the crew', '**Health** [-3]\n**Nerve** [+1]\nRemoves 1 **Burden** from your deck', [['body', -3], ['nerve', 1], ['mend', 'any', 1]], 'You dig until the water is at your feet.'),
      o('Go on', NONE, [], 'The sea comes back for the rest.')],
    { recalls: [
      { how: 'w4', who: 'lamplit', text: 'A wreck lies on the sand at low water. She steered for the lamp you said nothing about. Her crew is still aboard, and they stand up when they see you.', options: [
        o('Face them', 'A fight against The Crew of the Widow’s Dowry\n> _If you win:_ 1 of 3 pieces of gear, up to Rare, and 1 **Guilt** gone', [fight('w4_crew', [['gears', { n: 3, tier: [1, 2] }], ['mend', 'guilt', 1]])], 'They have hold of a rope. They throw you the other end.'),
        o('Throw them the coin you were paid', '**Coin** [-16]\n1 **Guilt** leaves your deck', [['coin', -16], ['mend', 'guilt', 1]], 'They count it and lie down again.', { need: { coin: 16 } }),
        o('Run', '**Guilt** in your deck [+1!]', [['burden', 'guilt', 1]], 'They do not follow you above the tide line.')] },
      { how: 'w4', who: 'lampout', text: 'A ship lies on the sand at low water, whole and dry. You kept her off the rocks, and her crew know your face.', options: [
        o('Eat with them', '**Health** [+14]\n**Nerve** [+1]', [['heal', 14], ['nerve', 1]], 'They have salt pork, and they have dry beds.'),
        o('Take a share of the cargo', '**Coin** [+18]', [['coin', 18]], 'The skipper counts it out twice, so that it is not too little.'),
        o('Have something from the hold', 'You take 1 of 3 pieces of gear', [['gears', { n: 3, tier: [0, 2] }]], 'They open three chests for you.')] }] }),
  ev('w4-the-sluice', 'The Sluice', ['water'], 'any', 0, 'A sluice stands between the river and the fields. Its keeper has gone, and he has left the handle in it.', '',
    'You can change which law holds in this land.', 'Open the sluice: lose 4 Health, and the other law of this land holds from now on. Or pay 6 coin and shut it for good: 1 Nerve. Both come back later. Or leave it as it is.', [
      o('Open the sluice', '**Health** [-4]\nThe other law of this land holds from now on' + LATER, [['body', -4], ['w4law'], did('sluiceopen', 'w4-people-on-the-roof')], 'The handle turns three times and comes off. By evening the fields are gone.', { need: { otherLaw: true } }),
      o('Shut it for good', '**Coin** [-6]\n**Nerve** [+1]' + LATER, [['coin', -6], ['nerve', 1], did('sluiceshut', 'w4-people-on-the-roof')], 'You pay for beams and nails and stay until the last one is in.', { need: { coin: 6 } }),
      o('Leave it as it is', NONE, [], 'You take the high path.')], { kinds: ['ferry'] }),
  ev('w4-people-on-the-roof', 'People on the Roof', ['water', 'town', 'wild'], 'any', 1, 'The river broke through its dyke in the night. The people of a village have climbed onto the tops of their houses.', '',
    'A village under water.', 'If you opened the sluice, this is your doing. If you shut it, the village is dry and thanks you. Otherwise: fetch the people for 6 Health and 10 coin, swim after a cat for 5 Health, rob the houses for 14 coin and a Guilt, or go on.', [
      o('Fetch them with a boat', '**Health** [-6]\n**Coin** [+10]' + LATER, [['body', -6], ['coin', 10], did('roof', 'w4-bell-under-water')], 'You row out nine times. On the last journey they pay you.'),
      o('Swim after the cradle', '**Health** [-5]\n**The Cat From the Cradle** joins you', [['body', -5], ['follower', 'w4-cradle-cat']], 'There is no child in it, only a cat, and it is dry.', { need: { room: true } }),
      o('Search the empty houses', '**Coin** [+14]\n**Guilt** in your deck [+1!]', [['coin', 14], ['burden', 'guilt', 1]], 'They can see you from the roofs.'),
      o('Go on', NONE, [], 'After two days the water goes back by itself.')],
    { recalls: [
      { how: 'w4', who: 'sluiceopen', text: 'The river came through the sluice you opened. The people of a village have climbed onto the tops of their houses.', options: [
        o('Fetch them with a boat', '**Health** [-7]\n**Nerve** [+1]' + LATER, [['body', -7], ['nerve', 1], did('roof', 'w4-bell-under-water')], 'Nobody asks who opened it.'),
        o('Tell them, and pay for it', '**Coin** [-14]\n**Maximum Health** [+4]', [['coin', -14], ['max', 4]], 'They take the coin. An old woman takes your hand.', { need: { coin: 14 } }),
        o('Swim after the cradle', '**Health** [-5]\n**The Cat From the Cradle** joins you', [['body', -5], ['follower', 'w4-cradle-cat']], 'There is no child in it, only a cat, and it is dry.', { need: { room: true } }),
        o('Go past in the dark', '**Guilt** in your deck [+2!]', [['burden', 'guilt', 2]], 'They have heard the oars. They call out until morning.')] },
      { how: 'w4', who: 'sluiceshut', text: 'The river came as high as the dyke and no higher. The sluice you shut has held, and the village has laid a table for you.', options: [
        o('Sit down with them', '**Health** [+12]\n**Nerve** [+1]', [['heal', 12], ['nerve', 1]], 'You sleep in the best bed they have.'),
        o('Take what they have collected', '**Coin** [+16]', [['coin', 16]], 'It is in a wooden bowl, and it is mostly small.'),
        o('Let the old dyke-man teach you', '**Upgrade** 1 guard card of your choice\n**Health** [+4]', [['upgrade', { n: 1, type: 'guard' }], ['heal', 4]], 'He shows you where a wall gives way first.')] }] }),
  ev('w4-forest-in-the-sea', 'The Forest in the Sea', ['water', 'uncanny'], 'any', 2, 'A storm has laid the sands bare. The trunks of trees stand in the sea itself.', 'They have been cut off, and the strokes of the axe look as if they were made yesterday.',
    'An old forest that the sea has given back for a day.', 'Walk out: tests Finesse 3 for a card, or lose 7 Health. Or dig under the roots: gear up to rare and a Dread. Or bury a card there for 3 Health. Or go back.', [
      o('Walk out between the trunks', 'Tests **Finesse** [3]\n> _Pass:_ you may add 1 of 3 cards, from Uncommon to Rare\n> _Fail:_ **Health** [-7]', [['test', 'finesse', 3, [['cards', { n: 3, tier: [1, 2] }], ['say', 'You are back on the shore before the water is.']], [['body', -7], ['say', 'The sand gives way, and the tide is quicker than you are.']]]], 'The last trunk is further out than it looks.'),
      o('Dig under the roots', 'You take 1 of 2 pieces of gear, up to Rare\n**Dread** in your deck [+1!]', [['gears', { n: 2, tier: [1, 2] }], ['burden', 'dread', 1]], 'Whoever cut the trees left his tools behind.'),
      o('Leave something at the roots', '**Health** [-3]\nYou remove 1 card of your choice', [['body', -3], ['remove', { n: 1, burden: true }]], 'By evening it lies under the sea.'),
      o('Go back before the tide', NONE, [], 'In the morning there is only sand.')]),
  ev('w4-bell-under-water', 'The Bell of Ravensey', ['water', 'holy', 'uncanny', 'wild'], 'mid', 2, 'A church bell rings under the water. The sea took Ravensey with everybody in it.', '',
    'A bell under the water.', 'If you took people off the roofs, they are here: prayers, a card, or a meal. Otherwise: ring back and fight The People of Ravensey for an upgrade, pray for 1 Nerve, or lose 3 Health. The widow joins you for 4 Health.', [
      o('Ring back', 'A fight against The People of Ravensey\n> _If you win:_ **upgrade** 1 card of your choice\n> **Maximum Health** [+2]', [fight('w4_village', [['upgrade', { n: 1 }], ['max', 2]])], 'The bell stops. Then they come up the beach, in their Sunday clothes.'),
      o('Say the prayers for them', '**Nerve** [-1]\nRemoves 1 **Burden** from your deck', [['nerve', -1], ['mend', 'any', 1]], 'There are more names than you thought.', { need: { nerve: 1 } }),
      o('Fetch the widow out of the water', '**Health** [-4]\n**The Widow of Ravensey** joins you', [['body', -4], ['follower', 'w4-widow-of-ravensey']], 'She has walked in up to her chest. “They are all down there but me,” she says.', { need: { room: true } }),
      o('Go inland for the night', '**Health** [-3]', [['body', -3]], 'You can still hear the bell from the hills.')],
    { recalls: [{ how: 'w4', who: 'roof', text: 'A church bell rings under the water. The people you took off the roofs stand on the shore and listen, and they make room for you.', options: [
      o('Pray with them', '**Nerve** [+2]\nRemoves 1 **Burden** from your deck', [['nerve', 2], ['mend', 'any', 1]], 'For a while the bell keeps time with you.'),
      o('Row out to the tower with them', '**Health** [-4]\nYou may add 1 of 3 cards, from Rare to Legendary', [['body', -4], ['cards', { n: 3, tier: [2, 3] }]], 'The top of the tower is just under the boat.'),
      o('Fetch the widow out of the water', '**Health** [-4]\n**The Widow of Ravensey** joins you', [['body', -4], ['follower', 'w4-widow-of-ravensey']], 'She has walked in up to her chest. “They are all down there but me,” she says.', { need: { room: true } }),
      o('Let them cook for you', '**Health** [+14]', [['heal', 14]], 'It is fish. It has been fish for a month.')] }] }),
  ev('w4-grey-horse-on-the-shore', 'The Grey Horse', ['water', 'wild'], 'any', 2, 'A fine grey horse stands on the shore with a bridle on. Its hooves point the wrong way.', '',
    'A horse that wants a rider.', 'Mount it: fight The Grey Horse of Thull Mere for 1 of 3 pieces of gear. Or take the bridle, which is cursed. Or go round it for 3 Health. If you have killed it already, its foal stands there.', [
      o('Get on its back', 'A fight against The Grey Horse of Thull Mere\n> _If you win:_ you take 1 of 3 pieces of gear, up to Rare', [fight('w4_horse', [['gears', { n: 3, tier: [1, 2] }]])], 'It gallops off, and it does not turn at the water.'),
      o('Take only the bridle', 'You get **The Grey Horse’s Bridle**\n> It is **Cursed**: it cannot be taken off', [['gear', 'w4-grey-bridle']], 'The horse lets you, and goes back into the lake without its bridle.'),
      o('Go round it by the dunes', '**Health** [-3]', [['body', -3]], 'It keeps level with you for a mile.')],
    { recalls: [{ how: 'slain', who: 'w4_horse', text: 'A grey foal stands on the shore and looks at the water. You killed {foe}, and nobody else is coming.', options: [
      o('Take it to a farm', '**Coin** [+16]', [['coin', 16]], 'The farmer does not ask about the hooves.'),
      o('Take it back to the lake', '**Health** [+8]\n1 **Guilt** leaves your deck', [['heal', 8], ['mend', 'guilt', 1]], 'It goes in up to its neck and looks round once.')] }] }),
  ev('w4-new-moon', 'The Old Moon in Her Arm', ['water', 'town'], 'mid', 1, 'A ship lies ready, and her skipper will not sail.', '“Late last night I saw the new moon with the old moon in her arm,” he says. “If we go to sea, I fear we will come to harm.”',
    'A skipper who has seen a bad sign.', 'If you saved a ship from the false lamp, he is her skipper and sails for you. Otherwise: pay 8 coin to sail on even odds, wait for 4 coin, or take the ship and meet The Crew of the Widow’s Dowry.', [
      o('Pay him to sail', '**Coin** [-8]\n_50 in 100:_ **Health** [+8], **Nerve** [+2]\n> _Otherwise:_ **Health** [-6]', [['coin', -8], ['chance', .5, [['heal', 8], ['nerve', 2], ['say', 'The sea is flat. He does not talk to you for the whole journey.']], [['body', -6], ['say', 'He was right. You are washed up a mile from where you started.']]]], 'He takes the coin and crosses himself.', { need: { coin: 8 } }),
      o('Wait until the moon has changed', '**Coin** [-4]\n**Health** [+10]', [['coin', -4], ['heal', 10]], 'The inn is dry. You hear the storm go by.', { need: { coin: 4 } }),
      o('Sail without him', 'A fight against The Crew of the Widow’s Dowry\n> _If you win:_ **Coin** [+18] more', [fight('w4_crew', [['coin', 18]])], 'Halfway out you are not alone on board.'),
      o('Go by land', '**Health** [-3]', [['body', -3]], 'It is two days round the bay.')],
    { recalls: [{ how: 'w4', who: 'lampout', text: 'A ship lies ready, and her skipper will not sail. He has seen the old moon in the new moon’s arm. Then he sees you. You kept him off the rocks, and for you he will sail.', options: [
      o('Sail with him', '**Health** [+10]\n**Nerve** [+1]', [['heal', 10], ['nerve', 1]], 'He holds the helm himself all night. Nothing happens.'),
      o('Tell him to wait, and wait with him', '**Upgrade** 1 card of your choice', [['upgrade', { n: 1 }]], 'He has nothing to do, and he knows a good deal.'),
      o('Ask for your fare back in coin', '**Coin** [+15]', [['coin', 15]], 'He laughs for the first time in days, and pays.')] }] }),
];

// Lines that follow real works: where they come from, and the words of the original (the enemies have theirs in design/cards/expansion-4c.js, QUOTES)
const QUOTES = {
  'w4-man-in-the-net': { original: 'Do thou tell us our life and how long we shall live, or else thou shalt never see thy home again.', source: 'The Book of the Settlements of Iceland, in Origines Islandicae, tr. G. Vigfusson and F. York Powell, 1905', answer: 'It is of little worth to you to know this' },
  'w4-people-on-the-roof': { original: 'the rest were with difficulty saved by climbing trees, or getting on the tops of houses', source: 'William of Newburgh, The History of English Affairs, year 1176, tr. J. Stevenson, 1856' },
  'w4-forest-in-the-sea': { original: 'discovered the trunks of trees cut off, standing in the very sea itself, the strokes of the hatchet appearing as if made only yesterday', source: 'Gerald of Wales, The Itinerary Through Wales, book I, chapter 13, tr. R. C. Hoare (Project Gutenberg 1148)' },
  'w4-new-moon': { original: 'I saw the new moon, late yestreen, Wi’ the auld moon in her arm; And if we gang to sea, master, I fear we’ll come to harm.', source: 'Sir Patrick Spens, in W. Scott, Minstrelsy of the Scottish Border, vol. I (Project Gutenberg 12742)' },
  'w4-grey-horse-on-the-shore': { original: 'If any one is so foolish as to mount him, he gallops off, and plunges into the sea with his burden.', source: 'T. Keightley, The Fairy Mythology (Project Gutenberg 41006)' },
};

const api = { GEAR, FOLLOWERS, CARDS, EVENTS, WORK, QUOTES };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.X4cData = api;
})(typeof self !== 'undefined' ? self : this);
