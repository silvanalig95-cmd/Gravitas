// Gravitas — the third expansion, part 1: The Long Winter. What it brings outside the cards and the enemies (those are in design/cards/expansion-3a.js):
// 13 pieces of gear, 3 followers with their cards, 10 events. Read by data/build.js and data/events.js (one marked line each); the rules are in run.js and fight.js under "EXPANSION 3A".
// Two new kinds of gear:
//   use    { text, fx, from, needs, needsText }   gear with a button: once in a fight, for no Effort, and it is no card. fx is the language of the cards (play/game/EFFECTS.md), text says what it does
//   gains  { on: 'lord' | 'strong' | 'won', kit, terms, most, what }   gear that grows: each time `on` happens while you carry it, kit and terms are added once more, up to `most` times.
//          lord: you slay the lord of a land; strong: you win against a stronger enemy or a lord; won: you win any fight. `what` says what one step gives
// Events that come back to something you did (`recalls`): [{ how, who, text, options }], the first that fits takes the place of the event's own text and options. how: 'spared' (you let it go), 'away' (it got away),
// 'slain'; who: 'living', 'beast', 'lord'. {foe} in the words is the name of that enemy. Without such a memory the event is what its own lines say, so it can always be met.
(function (root) { 'use strict';
const ONCE = '_Once in a fight, by its button:_ ';
const g = (id, name, slot, tier, price, line, text, o) => Object.assign({ id, name, slot, tier, price, art: null, from: null, line, text }, o);
const GEAR = [
  // ---- gear with a button ----
  g('tinder-box', 'Tinder Box', 'pack', 1, 24, 'An iron box with flint and dry moss.', ONCE + 'the cards in your hand cost [1] **Effort** less this round', { use: { text: 'The cards in your hand cost [1] Effort less this round.', fx: [['warmHand', 1]] } }),
  g('ice-axe', 'Ice Axe', 'hand', 1, 24, 'A short axe with a long spike.', ONCE + 'the enemy loses all its **Guard**\n> Your next attack this round deals [6] more damage', { use: { text: 'The enemy loses all its Guard. Your next attack this round deals [6] more damage.', fx: [['breakGuard'], ['once', 6]] } }),
  g('drovers-sheepskin', 'Drover’s Sheepskin', 'body', 0, 12, 'A thick fleece. When the wine froze in the jars, people understood why drovers wear them.', ONCE + 'you gain [10] **Guard**\n> Your **Guard** is not removed when the next round begins', { use: { text: 'You gain [10] Guard. Your Guard is not removed when the next round begins.', fx: [['flatGuard', 10], ['keep']] } }),
  g('bone-whistle', 'Bone Whistle', 'charm', 2, 46, 'A whistle cut from a swan’s wing.', ONCE + 'the last card the enemy shows is not played this round', { use: { text: 'The last card the enemy shows is not played this round.', fx: [['drop']] } }),
  g('birch-bark-flask', 'Birch-Bark Flask', 'pack', 0, 10, 'Strong drink in a bark flask.', ONCE + 'you draw [2] cards\n> Next round you have [1] less **Effort**', { use: { text: 'Draw [2] cards. Next round you have [1] less Effort.', fx: [['draw', 2], ['effortNext', -1]] } }),
  g('bone-runners', 'Bone Runners', 'feet', 2, 44, 'Skates cut from cattle bone.', ONCE + 'no single attack deals more than [4] damage this round, yours or the enemy’s', { use: { text: 'This round no single attack deals more than [4] damage, yours or the enemy’s.', fx: [['turn', 'capHit', 4]] } }),
  g('slit-visor', 'Slit Visor', 'charm', 1, 22, 'A strip of horn with two slits. In the snow it helps the eyes to have something black before them.', ONCE + 'you see the cards the enemy will play next round\n> The enemy’s hidden cards are shown\n> You draw [1] card', { use: { text: 'You see the cards the enemy will play next round. The enemy’s hidden cards are shown. Draw [1] card.', fx: [['unveilNow'], ['look', 1], ['draw', 1]] } }),
  g('sunstone-of-varenth', 'The Sunstone of Varenth', 'charm', 3, null, 'A clear stone that shows where the sun is behind cloud.', '_Once in a fight, from round [3] on, by its button:_ you have [2] more **Effort** this round\n> You draw [2] cards', { use: { from: 3, text: 'You have [2] more Effort this round. Draw [2] cards. It can only be used from round [3] on.', fx: [['effort', 2], ['draw', 2]] } }),
  // ---- gear that grows ----
  g('nicked-axe', 'The Nicked Axe', 'hand', 2, 48, 'Its edge has one deep notch for each lord it has killed.', 'Damage of each of your **attacks** [+1]\n_For each lord you slay while you carry it:_ [+1] more, up to [+5] in all', { kit: { atk: 1 }, gains: { on: 'lord', kit: { atk: 1 }, most: 4, what: 'Each of your attacks deals 1 more damage.' } }),
  g('patched-coat', 'The Patched Coat', 'body', 1, 24, 'Every hole in it has been sewn up.', '**Maximum Health** [+2]\n_For each fight you win while you wear it:_ [+1] more, up to [+10] in all', { kit: { max: 2 }, gains: { on: 'won', kit: { max: 1 }, most: 8, what: 'Your maximum Health is 1 higher.' } }),
  g('string-of-teeth', 'A String of Teeth', 'charm', 1, 26, 'Teeth of wolves and dogs on a cord.', 'The enemy starts every fight with [2] **Fear**\n_For each stronger enemy or lord you beat while you wear it:_ [1] more, up to [6] in all', { terms: { fear: 2 }, gains: { on: 'strong', terms: { fear: 1 }, most: 4, what: 'The enemy starts every fight with 1 more Fear.' } }),
  // ---- and two more ----
  g('fingerless-gloves', 'Fingerless Gloves', 'off', 1, 22, 'Knitted wool, cut off at the knuckles.', '**Guard** from each of your cards that gives Guard [+1]\nYour cards cannot become **Frozen**', { kit: { grd: 1, noFrost: 1 } }),
  g('lantern-of-the-ninth-night', 'The Lantern of the Ninth Night', 'off', 3, null, 'It burned through all nine nights without oil.', '_From round [4] of every fight on:_ **Effort** each round [+1]', { kit: { dawn: 1 }, unique: true, of: 'ninthnight' }),
];

const bound = o => Object.assign({ school: 'bound', bound: true }, o);
const FOLLOWERS = [
  { id: 'bear-leader', name: 'The Bear-Leader', tier: 1, who: null, from: null, card: 'f-the-pole', line: 'He led a dancing bear until the chain broke.', text: 'Adds **Pole and Chain** to your deck\n_If you have beaten The Bear That Slipped Its Chain in this run:_ the bear comes with him, and **Pole and Chain** becomes the Ally card **The Bear**', tames: { foe: 'chainbear', card: 'f-the-bear' } },
  { id: 'skinner', name: 'The Skinner', tier: 1, who: null, from: null, card: 'f-skinning-knife', line: 'She buys and sells hides.', text: 'Adds **The Skinning Knife** to your deck\n_For each beast you slay:_ **Coin** [+8]', hides: 8 },
  { id: 'sled-driver', name: 'The Sled Driver', tier: 1, who: null, from: null, card: 'f-the-team', line: 'She has a sled and six dogs.', text: 'Adds **The Team** to your deck\nA path, a ford or a pass of 2 days or more takes [1] day fewer', kit: { rough: 1 } },
];
const CARDS = [
  bound({ id: 'f-the-pole', name: 'Pole and Chain', type: 'companion', cost: 1, tier: 1, art: 'hired', text: 'Deal {c6}. The enemy deals [5] less damage this round.', fx: [['hit', 6], ['cut', 5]], up: { text: 'Deal {c8}. The enemy deals [7] less damage this round.', fx: [['hit', 8], ['cut', 7]] } }),
  bound({ id: 'f-the-bear', name: 'The Bear', type: 'ally', cost: 2, tier: 2, art: 'hound', text: '**Ally** with {c14} Health. Each round: deal [7] damage.', fx: [['ally', 14]], deed: [['fieldHit', 7]], says: { each: 'deal [7] damage' }, up: { text: '**Ally** with {c18} Health. Each round: deal [9] damage.', fx: [['ally', 18]], deed: [['fieldHit', 9]], says: { each: 'deal [9] damage' } } }),
  bound({ id: 'f-skinning-knife', name: 'The Skinning Knife', type: 'companion', cost: 1, tier: 1, art: 'hired', text: 'Deal {c7}. If the enemy has **Bleed**, deal {c7} once more.', fx: [['hit', 7], ['if', 'foeBleeding', [['hit', 7]]]], up: { text: 'Deal {c9}. If the enemy has **Bleed**, deal {c9} once more.', fx: [['hit', 9], ['if', 'foeBleeding', [['hit', 9]]]] } }),
  bound({ id: 'f-the-team', name: 'The Team', type: 'companion', cost: 1, tier: 1, art: 'hound', text: 'Deal {c3} [3] times.', fx: [['hit', 3, { times: 3 }]], up: { text: 'Deal {c4} [3] times.', fx: [['hit', 4, { times: 3 }]] } }),
];
// followers with work (data/work.js, WHO)
const WORK = { 'bear-leader': { good: 'word', can: ['delay', 'ahead'], camp: ['watch+', 'forage'], home: ['coin', 10] }, skinner: { good: 'scout', can: ['ahead', 'delay'], camp: ['forage+', 'watch'], home: ['coin', 10] }, 'sled-driver': { good: 'carry', can: ['ahead', 'word'], camp: ['forage', 'watch+'], home: ['coin', 9] } };

const o = (label, hint, fx, text, more) => Object.assign({ label, hint, fx, text }, more), NONE = 'Nothing happens';
const ev = (id, name, fits, depth, tier, line, hint, behind, options, more) => Object.assign({ id, group: 'unknown', name, fits, depth, tier, who: null, art: null, line, hint, behind, text: line, options, from: null }, more);
const EVENTS = [
  // ==== four that come back to what you did ====
  ev('somebody-at-the-fire', 'Somebody at the Fire', ['any'], 'any', 1, 'Three travellers sit at a fire. They let nobody near it who does not share what he has.', 'An enemy you let go, or strangers.', 'With an enemy you let go earlier: Health and Nerve for free, a harmless first round, or coin for a Guilt. With one that got away: coin or Nerve. Otherwise: pay 4 coin and heal 8 Health, or go on.', [
    o('Pay and sit down', '**Coin** [-4]\n**Health** [+8]', [['coin', -4], ['heal', 8]], 'You warm yourself until morning.', { need: { coin: 4 } }),
    o('Go on', NONE, [], 'You go on in the dark.')],
    { recalls: [
      { how: 'spared', who: 'living', text: 'You know this face. You let {foe} go, and now there is a place for you at the fire.', options: [
        o('Sit down and eat', '**Health** [+12]\n**Nerve** [+1]', [['heal', 12], ['nerve', 1]], 'You eat and sleep in safety.'),
        o('Ask for help on the road', '_Your next fight:_ the enemy plays no card in round 1', [['carry', 'gateIdle', true]], 'Somebody goes ahead of you.'),
        o('Take the purse', '**Coin** [+16]\n**Guilt** in your deck [+1!]', [['coin', 16], ['burden', 'guilt', 1]], 'Nobody stops you.')] },
      { how: 'away', who: 'living', text: 'You know this face. {Foe} got away from you, and now sits here unarmed.', options: [
        o('Demand coin', '**Coin** [+10]', [['coin', 10]], 'You are paid at once.'),
        o('Sit down and make peace', '**Health** [+8]\n**Nerve** [+1]', [['heal', 8], ['nerve', 1]], 'You share the food and part in peace.')] }] }),
  ev('a-new-grave', 'A New Grave', ['any'], 'any', 1, 'There is a new grave by the road. No name is on it.', 'A grave. Dig, pay, or go on.', 'If you have slain a person earlier, it is their grave: dig for gear and take a Guilt, or pay to lose a Guilt and regain Nerve, or remember the fight and upgrade an attack card. Otherwise: dig for 1 piece of gear and take a Dread, or go on.', [
    o('Dig', '1 piece of gear\n**Dread** in your deck [+1!]', [['gears', { n: 1, tier: [0, 1] }], ['burden', 'dread', 1]], 'The ground is hard. You find what you hoped for.'),
    o('Go on', NONE, [], 'You leave the grave alone.')],
    { recalls: [
      { how: 'slain', who: 'living', text: 'There is a new grave by the road. You killed the one who lies in it: {foe}.', options: [
        o('Dig it up', 'You take 1 of 2 pieces of gear, up to **rare**\n**Guilt** in your deck [+1!]', [['gears', { n: 2, tier: [1, 2] }], ['burden', 'guilt', 1]], 'The weapons were buried too.'),
        o('Leave coin on the grave', '**Coin** [-6]\n**Nerve** [+1]\n**Guilt** in your deck [-1!]', [['coin', -6], ['nerve', 1], ['mend', 'guilt', 1]], 'You leave the coin under a stone.', { need: { coin: 6 } }),
        o('Think the fight through again', '**Health** [-3]\n**Upgrade** 1 attack card of your choice', [['body', -3], ['upgrade', { n: 1, type: 'attack' }]], 'You stand in the cold and go through every blow.')] }] }),
  ev('the-furrier', 'The Furrier', ['any'], 'any', 1, 'A furrier has set up his table by the road. He sells winter clothes.', 'Winter clothes, or coin for a hide.', 'If you have slain a beast earlier, he buys the hide for 18 coin, or makes gear of it. Otherwise: pay 10 coin and take 1 of 2 pieces of gear for the body, or go on.', [
    o('Buy a coat', '**Coin** [-10]\nYou take 1 of 2 pieces of gear for the body', [['coin', -10], ['gears', { n: 2, slot: 'body', tier: [0, 1] }]], 'He lets you choose.', { need: { coin: 10 } }),
    o('Go on', NONE, [], 'He is already talking to the next traveller.')],
    { recalls: [
      { how: 'slain', who: 'beast', text: 'The furrier has heard that you killed {foe}. He wants the hide.', options: [
        o('Sell him the hide', '**Coin** [+18]', [['coin', 18]], 'He pays without bargaining.'),
        o('Have him make a coat of it', 'You take 1 of 2 pieces of gear for the body, up to **rare**', [['gears', { n: 2, slot: 'body', tier: [1, 2] }]], 'He works through the night.'),
        o('Have him teach you his cut', '**Upgrade** 1 card at random', [['upgrade', { n: 1, random: true }]], 'He shows you where to put the knife.')] }] }),
  ev('men-without-a-lord', 'Men Without a Lord', ['any'], 'mid', 1, 'Armed men stand on the road. They have not eaten for two days.', 'Armed men. Pay, share your food, or fight.', 'If you have slain a lord earlier, they are his men: fight them for a choice of gear, or pay 12 coin, or hire one of them. Otherwise: pay 5 coin, or give up your food and heal nothing until your next win, or fight.', [
    o('Give them coin', '**Coin** [-5]\nNo fight', [['coin', -5]], 'They let you pass.', { need: { coin: 5 } }),
    o('Give them your food', 'You cannot be healed until you have won your next fight', [['carry', 'noHeal', true]], 'They eat it standing.'),
    o('Fight them', 'A fight\n> _If you win:_ **Coin** [+10] more', [['fight', 'local', { of: ['levy', 'men-at-arms', 'crossbowmen'], win: [['coin', 10]] }]], 'They draw their weapons.')],
    { recalls: [
      { how: 'slain', who: 'lord', text: 'Armed men stand on the road. You killed their lord, {foe}, and they know it.', options: [
        o('Fight them', 'A fight\n> _If you win:_ you take 1 of 2 pieces of gear, up to **rare**', [['fight', 'local', { of: ['men-at-arms', 'crossbowmen', 'halberdiers'], win: [['gears', { n: 2, tier: [1, 2] }]] }]], 'They come at you together.'),
        o('Pay them what he owed them', '**Coin** [-12]\n**Nerve** [+1]', [['coin', -12], ['nerve', 1]], 'They count it and go home.', { need: { coin: 12 } }),
        o('Take one of them into your service', 'Needs **Presence** [2] and room for a follower\n**The Hired Blade** joins you', [['follower', 'hired-blade']], 'He was the best of them.', { need: { attr: ['presence', 2], room: true } }),
        o('Leave the road and walk through the snow', '**Health** [-5]\nNo fight', [['body', -5]], 'It takes you half a day.')] }] }),
  // ==== six of the winter ====
  ev('a-man-without-his-bear', 'A Man Without His Bear', ['any'], 'mid', 1, 'A man holds a pole and a broken chain. His dancing bear is loose in the wood.', 'A follower, with or without his bear.', 'Fight The Bear That Slipped Its Chain: if you win, The Bear-Leader joins you, and the bear comes with him. Or pay 8 coin and he joins you without the bear. Or go on.', [
    o('Go after the bear with him', 'A fight against The Bear That Slipped Its Chain\n> _If you win:_ **The Bear-Leader** joins you with the bear', [['fight', 'local', { of: ['chainbear'], win: [['follower', 'bear-leader']] }]], 'You follow the marks of the chain.'),
    o('Hire him', 'Needs room for a follower\n**Coin** [-8]\n**The Bear-Leader** joins you', [['coin', -8], ['follower', 'bear-leader']], 'He takes the pole with him.', { need: { coin: 8, room: true } }),
    o('Go on', NONE, [], 'He goes into the wood alone.')],
    { recalls: [
      { how: 'slain', who: 'chainbear', text: 'A man holds a pole and a broken chain. He is looking for the bear you have beaten.', options: [
        o('Hire him', 'Needs room for a follower\n**Coin** [-8]\n**The Bear-Leader** joins you with the bear', [['coin', -8], ['follower', 'bear-leader']], 'He whistles, and the bear comes out of the wood.', { need: { coin: 8, room: true } }),
        o('Tell him where the bear is', '**Coin** [+12]', [['coin', 12]], 'He pays you and runs.')] }] }),
  ev('the-last-log', 'The Last Log', ['any'], 'any', 0, 'You sleep in an empty hut. There is one log left for the fire.', 'One log. Heal, or stay awake in the cold and practise.', 'Burn the log: heal 8 Health. Sleep without a fire: lose 4 Health and upgrade 1 card of your choice. Or burn 1 card of your deck: it is removed, and you heal 4 Health.', [
    o('Burn the log', '**Health** [+8]', [['heal', 8]], 'It lasts until morning.'),
    o('Stay awake and practise', '**Health** [-4]\n**Upgrade** 1 card of your choice', [['body', -4], ['upgrade', { n: 1 }]], 'You keep moving all night.'),
    o('Burn something of your own', '**Health** [+4]\nYou remove 1 card of your choice', [['heal', 4], ['remove', { n: 1, burden: false }]], 'It burns well.')]),
  ev('dogs-round-a-barn', 'Dogs Round a Barn', ['wild', 'town', 'war', 'ruin'], 'mid', 1, 'Five starving dogs circle a barn. Somebody inside calls for help.', 'A fight, and somebody who may join you.', 'Fight The Masterless Dogs: if you win, The Skinner joins you, or gives you 14 coin. Or throw the dogs your food: no healing until your next win, and 8 coin. Or go on: 50 in 100 for a Guilt.', [
    o('Fight the dogs', 'A fight against The Masterless Dogs\n> _If you win:_ **The Skinner** joins you, or gives you [14] coin', [['fight', 'local', { of: ['mdogs'], win: [['pick', [o('Take her with you', 'Needs room for a follower\n**The Skinner** joins you', [['follower', 'skinner']], 'She has her knives with her.', { need: { room: true } }), o('Take the coin', '**Coin** [+14]', [['coin', 14]], 'She pays and goes home.')], { title: 'The Skinner', text: 'A woman climbs down from the hayloft. She buys and sells hides.' }]] }]], 'The dogs turn towards you.'),
    o('Throw the dogs your food', 'You cannot be healed until you have won your next fight\n**Coin** [+8]', [['carry', 'noHeal', true], ['coin', 8]], 'The dogs run after it. A woman comes out and pays you.'),
    o('Go on', '_50 in 100:_ **Guilt** in your deck [+1!]', [['chance', .5, [['say', 'A farmer comes with a spear and lets her out.']], [['burden', 'guilt', 1], ['say', 'You hear the calling for a long time.']]]], 'You keep to the road.')]),
  ev('food-for-the-beast', 'Food for the Beast', ['wild', 'town', 'holy', 'hold'], 'mid', 1, 'A village feeds a huge beast so that it stays away. Today nobody wants to carry the food out.', 'Carry the food for coin, or fight the beast for more.', 'Carry the food: tests Finesse 3. Pass for 12 coin, fail for 6 coin and lose 6 Health. Or fight The Tithe-Beast: if you win, 18 coin more and 1 Nerve. Or go round it: spend 1 Nerve, or lose 4 Health.', [
    o('Carry the food out', 'Tests **Finesse** [3]\n> _Pass:_ **Coin** [+12]\n> _Fail:_ **Coin** [+6], **Health** [-6]', [['test', 'finesse', 3, [['coin', 12], ['say', 'You put it down and walk away. The beast eats.']], [['coin', 6], ['body', -6], ['say', 'The beast comes before you have put it down.']]]], 'The beast is waiting in the field.'),
    o('Kill the beast', 'A fight against The Tithe-Beast\n> _If you win:_ **Coin** [+18] more, **Nerve** [+1]', [['fight', 'local', { of: ['tithebeast'], win: [['coin', 18], ['nerve', 1]] }]], 'The village watches from the church tower.'),
    o('Go round by the hill', '**Health** [-3]', [['body', -3]], 'The snow is deep there.')]),
  ev('a-sled-in-the-snow', 'A Sled in the Snow', ['wild', 'water', 'war', 'hold'], 'any', 0, 'A sled is stuck in a drift. Its driver is digging out her dogs.', 'Help, and a follower may join you.', 'Dig: lose 4 Health, and The Sled Driver joins you, or gives you 10 coin. Or pay 5 coin for a seat: heal 6 Health. Or go on.', [
    o('Dig with her', '**Health** [-4]\n**The Sled Driver** joins you, or gives you [10] coin', [['body', -4], ['pick', [o('Travel with her', 'Needs room for a follower\n**The Sled Driver** joins you', [['follower', 'sled-driver']], 'The dogs know you by now.', { need: { room: true } }), o('Take the coin', '**Coin** [+10]', [['coin', 10]], 'She drives on.')], { title: 'The Sled Driver', text: 'The sled is free. She offers you a place on it, or coin.' }]], 'It takes until noon.'),
    o('Wait, and pay for a seat', '**Coin** [-5]\n**Health** [+6]', [['coin', -5], ['heal', 6]], 'You sleep under the furs.', { need: { coin: 5 } }),
    o('Go on', NONE, [], 'She does not look up.')]),
  ev('no-morning-today', 'No Morning Today', ['any'], 'late', 1, 'It should be day, and it is dark. People have lit candles to eat by. Others stand in the road with lamps.', 'A day without light. Wait, or go on.', 'Buy a lamp for 6 coin: in your next fight the enemy plays no card in round 1. Or wait: heal 10 Health and add 1 Dread. Or go on in the dark: 50 in 100 for 2 Nerve, otherwise lose 6 Health.', [
    o('Buy a lamp and go on', '**Coin** [-6]\n_Your next fight:_ the enemy plays no card in round 1', [['coin', -6], ['carry', 'gateIdle', true]], 'You see what waits on the road before it sees you.', { need: { coin: 6 } }),
    o('Wait for the light', '**Health** [+10]\n**Dread** in your deck [+1!]', [['heal', 10], ['burden', 'dread', 1]], 'The light comes a day late.'),
    o('Go on in the dark', '_50 in 100:_ **Nerve** [+2]\n> _Otherwise:_ **Health** [-6]', [['chance', .5, [['nerve', 2], ['say', 'You find the way by the sound of the river.']], [['body', -6], ['say', 'You fall into a ditch and lie there for a while.']]]], 'You cannot see your own hands.')]),
];

// Lines that follow real works: where they come from, and the words of the original (the cards have theirs in design/cards/expansion-3a.js, QUOTES)
const QUOTES = {
  'slit-visor': { original: 'As to the eyes, it was some alleviation against the snow to march with something black before them', source: 'Xenophon, Anabasis, book IV, tr. H. G. Dakyns (Project Gutenberg 1170)' },
  'drovers-sheepskin': { original: 'cold so intense that the water brought in for dinner and the wine within the jars froze [...] Now they came to understand why the Thracians wear fox-skin caps on their heads', source: 'Xenophon, Anabasis, book VII, tr. H. G. Dakyns (Project Gutenberg 1170)' },
  'somebody-at-the-fire': { original: 'those who had arrived a good while and had kindled fires were not for allowing these late-comers near the fires, unless they would in return give a share of their corn', source: 'Xenophon, Anabasis, book IV, tr. H. G. Dakyns (Project Gutenberg 1170)' },
  'no-morning-today': { original: 'the sun and the day darkened about the noon-tide of the day, when men were eating; and they lighted candles to eat by', source: 'The Anglo-Saxon Chronicle, year 1140, tr. J. Ingram (Project Gutenberg 657)' },
};

const api = { GEAR, FOLLOWERS, CARDS, EVENTS, WORK, QUOTES };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.X3aData = api;
})(typeof self !== 'undefined' ? self : this);
