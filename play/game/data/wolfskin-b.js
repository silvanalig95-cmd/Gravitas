// Gravitas: what stands around the school of The Wolfskin (expansion 5, part b). 9 pieces of gear, 3 followers, 6 traits, 8 events, 2 strangers, a keeper and a town's day.
// The school itself is design/cards/wolfskin.js, its enemies design/cards/wolfskin-foes.js. The terms of a fight named here (wfHide, wfCap, ...) are kept in fight.js, "WOLFSKIN B";
// what they do on the map is kept in run.js under the same name. data/sheet.js, events.js, strangers.js, keepers.js, days.js, road.js and work.js take these in at their end.
// Lines from real works stand in design/writing/lines/wolfskin-b.json, each with its original.
(function (root) { 'use strict';

// ---- 9 pieces of gear. Everyone can use each of them; two change how the skin works (the hide, the collar), and one puts it on you ----
const g = (id, name, slot, tier, price, art, line, text, o) => Object.assign({ id: 'wf-' + id, name, slot, tier, price, art, from: null, line, text, kit: {} }, o);
const GEAR = [
  g('pine-torch', 'Pine Torch', 'off', 0, 12, 'torch', 'A bear can be kept off with fire.', 'You carry a light\n_At the start of every fight against a beast:_ the enemy has [6] **Fear**', { kit: { light: 1 }, terms: { wfTorch: 6 } }),
  g('patched-hide', 'The Patched Hide', 'body', 1, 26, 'cloak', 'It has been bitten through and sewn up again. The stitches are the strongest part.', '**Guard** at the start of every round [+2]\n_The first time in a fight that your **Claim** would take Health:_ it takes none, and this piece gives no **Guard** until the fight ends', { kit: { ward: 2 }, terms: { wfHide: 2 } }),
  g('boar-spear', 'The Cross-Barred Spear', 'hand', 1, 26, 'spear', 'The bar stops what comes running up the shaft.', 'Damage of each of your **attacks** [+1]\n_Against a beast, or an enemy in its other form:_ [+2] more', { kit: { atk: 1 }, terms: { wfSpear: 2 } }),
  g('paw-shoes', 'Shoes With Paws on Them', 'feet', 1, 26, 'boots', 'Whoever follows the tracks finds paws, and thinks again.', '**Camp** risk each night [-10!]%\nA path, a ford or a pass of 2 days or more takes [1] day fewer', { kit: { watch: 10, rough: 1 } }),
  g('iron-jaw', 'The Iron Jaw', 'pack', 1, 22, 'snare', 'It takes two to open it.', 'Adds **It Holds, for Now** to your deck', { card: 'wf_ironjaw' }),
  g('evening-cup', 'The Evening Cup', 'charm', 1, 24, 'amulet', 'The man who owned it drank from it before supper. Nobody sat next to him afterwards.', '_Rounds 1 to 3:_ damage of each of your **attacks** [-1]\n_From round 4 on:_ damage of each of your **attacks** [+3]', { terms: { wfEvening: 3 } }),
  g('dogs-collar', 'The Dog’s Collar', 'charm', 2, 42, 'torc', 'Iron spikes outside, and the leather inside worn smooth.', '**Maximum Health** [+6]\nYour **Claim** never rises above [5]', { kit: { max: 6 }, terms: { wfCap: 5 } }),
  g('turncoat', 'The Turncoat', 'body', 2, 44, 'gambeson', 'Two captains paid the man who wore it, in the same winter. Neither saw the lining.', '_In odd rounds:_ damage of each of your **attacks** [+2]\n_In even rounds:_ **Guard** from each of your cards that gives Guard [+2]', { terms: { wfCoat: 2 } }),
  g('thurveks-girdle', 'Thurvek’s Girdle', 'pack', 3, 72, 'torc', 'It was cut off him after he was dead. It was the third time he had been dead.', '_Once in a fight, when your Health would fall to 0:_ your Health is [8] instead, you lose no more Health in this round, and you are a wolf until the fight ends\n_After such a fight:_ **Maximum Health** [-5]', { terms: { wfSave: 8 }, saves: { max: 5 } }),
];

// ---- 3 followers. The boy has a wish (as in data/x4d.js; `nights`: so many nights in camp with you, betrayed by a paid bed) ----
const FOLLOWERS = [
  { id: 'wf-den-boy', name: 'The Boy From the Den', tier: 1, who: null, from: null, card: 'wf_boybites', line: 'He was found among the cubs. He has been washed twice, and minded it both times.',
    wish: { short: 'Wants to sleep outside', done: 'He lies on his back now when he sleeps.', nights: 3, kit: { camp: 2, watch: 5 } }, text: 'Adds **He Bites** to your deck\nWish: [3] nights in camp with you\n_You have camped [3] nights:_ his card is upgraded, each night in camp heals [2] more Health, and the risk of an attack in camp is [-5!]% each night\n_You pay for **Health** at a place to rest before that:_ he leaves you in the night' },
  { id: 'wf-ulf', name: 'Ulf, Who Is Out at Night', tier: 2, who: null, from: null, card: 'wf_ulfcomes', line: 'He is the best of company until supper.', text: 'Adds **It Has Got Dark** to your deck\n**Camp** risk each night [-10!]%\n_At a place to rest:_ nothing is sold to you', kit: { watch: 10 }, refuses: ['rest'] },
  { id: 'wf-three-legs', name: 'The Grey She-Wolf', tier: 1, who: null, from: null, card: 'wf_liesacross', line: 'She has three legs, and is not slower for it. She does not look at people’s hands.', text: 'Adds **She Lies Across Your Feet** to your deck\n**Camp** risk each night [-5!]%', kit: { watch: 5 } },
];
const B = { school: 'bound', bound: true, art: null }, card = c => Object.assign({}, B, c);
const CARDS = [
  card({ id: 'wf_ironjaw', flavour: 'Nobody has ever thanked the man who let him out of a trap.', name: 'It Holds, for Now', type: 'trick', cost: 1, tier: 1, traits: ['once'], text: '**Once in a fight**. The last card the enemy shows is not played. In the next round, each of the enemy’s attacks deals [3] more.', fx: [['drop'], ['foeMoreNext', 3]],
    up: { text: '**Once in a fight**. The last card the enemy shows is not played. Draw [1] card. In the next round, each of the enemy’s attacks deals [3] more.', fx: [['drop'], ['draw', 1], ['foeMoreNext', 3]] } }),
  card({ id: 'wf_boybites', flavour: 'He was told to use the stick.', name: 'He Bites', type: 'companion', cost: 0, tier: 1, text: 'Deal {c3}. The enemy gains [2] **Bleed**.', fx: [['hit', 3], ['bleed', 2]], up: { text: 'Deal {c5}. The enemy gains [3] **Bleed**.', fx: [['hit', 5], ['bleed', 3]] } }),
  card({ id: 'wf_ulfcomes', flavour: 'He asked you not to wait up.', name: 'It Has Got Dark', type: 'companion', cost: 1, tier: 2, conditional: true, text: 'Gain {g6} Guard. From round [4] of the fight on, deal {c17} instead.', fx: [['if', { round: 4 }, [['hit', 17]], [['guard', 6]]]], up: { text: 'Gain {g9} Guard. From round [4] of the fight on, deal {c22} instead.', fx: [['if', { round: 4 }, [['hit', 22]], [['guard', 9]]]] } }),
  card({ id: 'wf_liesacross', flavour: 'It is hard to get up with her there, and harder to get past her.', name: 'She Lies Across Your Feet', type: 'companion', cost: 1, tier: 1, conditional: true, text: 'Gain {g8} Guard. If you are at half Health or less, gain {g14} Guard instead.', fx: [['if', 'youHurt', [['guard', 14]], [['guard', 8]]]], up: { text: 'Gain {g11} Guard. If you are at half Health or less, gain {g18} Guard instead.', fx: [['if', 'youHurt', [['guard', 18]], [['guard', 11]]]] } }),
];
// the cards of two ends of the Ordeal of The Wolfcoat
CARDS.push(
  card({ id: 'wf_stoneontop', flavour: 'It is an ordinary stone. He went a long way to find one that heavy.', name: 'The Stone on Top', type: 'guard', cost: 1, tier: 1, conditional: true, text: 'Gain {g8} Guard. If you have not changed your form this round, draw [1] card.', fx: [['guard', 8], ['if', '!changedNow', [['draw', 1]]]], up: { text: 'Gain {g11} Guard. If you have not changed your form this round, draw [1] card.', fx: [['guard', 11], ['if', '!changedNow', [['draw', 1]]]] } }),
  card({ id: 'wf_bydaybynight', flavour: 'The boots stand where he left them.', name: 'By Day and by Night', type: 'trick', cost: 0, tier: 1, traits: ['once'], text: '**Once in a fight**. You take your other form, and the **Claim** takes nothing and falls to 0. Draw [1] card.', fx: [['change', 'free'], ['draw', 1]], up: { text: '**Once in a fight**. You take your other form, and the **Claim** takes nothing and falls to 0. Draw [2] cards.', fx: [['change', 'free'], ['draw', 2]] } }));
// what each of them can do away from you and in camp (as WHO in data/work.js), and at which trade they can be met: [trade, the offer, in one of so many such places]
const WORK = {
  'wf-den-boy': { good: 'scout', can: ['ahead'], camp: ['forage+', 'watch'], home: ['body', 5] },
  'wf-ulf': { good: 'delay', can: ['scout', 'ahead'], camp: ['watch+', 'forage'], home: ['nerve', 1] },
  'wf-three-legs': { good: 'scout', can: ['delay'], camp: ['watch+'], home: ['body', 6] },
};
const hire = (label, id, name, price) => ({ label, text: `${name} joins you as a **follower**`, price, need: { room: true }, fx: [['follower', id]], once: true });
const HIRES = [
  ['healer', hire('A boy who will not wear shoes', 'wf-den-boy', 'The Boy From the Den', 12), 14], ['trainer', hire('A man who only trains before noon', 'wf-ulf', 'Ulf, Who Is Out at Night', 32), 14], ['trader', hire('A wolf on a chain, with a price on it', 'wf-three-legs', 'The Grey She-Wolf', 20), 16],
];

// ---- 6 traits. Nine Days In and Meat on the Step are given by events only. Bitten and Not Asked In cost you something every day ----
const TRAITS = [
  { id: 'wf-sees-in-the-dark', name: 'Sees in the Dark', kind: 'training', from: null, kit: { light: 1, watch: 5 }, line: 'It is a matter of not looking straight at things.', text: 'You carry a light\n**Camp** risk each night [-5!]%' },
  { id: 'wf-the-back-door', name: 'The Back Door Is Open', kind: 'reputation', from: null, townHeal: 6, line: 'Somebody has stopped locking it. Nobody has said for whom.', text: '_The first time you come into a town:_ **Health** [+6]' },
  { id: 'wf-meat-on-the-step', name: 'Meat on the Step', kind: 'reputation', from: null, lets: 6, line: 'You put some out as well now, wherever you sleep.', text: '_Each enemy that gets away from you, or that you let go:_ **Health** [+6]' },
  { id: 'wf-nine-days-in', name: 'Nine Days In', kind: 'scar', from: null, terms: { wfThird: 1 }, line: 'Putting on the skin was easy. Taking it off was another matter.', text: '_In every third round of every fight:_ you are a wolf, whether you want to be or not\n> Each of your attacks deals [3] more, and when you turn back your **Claim** takes Health' },
  { id: 'wf-bitten', name: 'Bitten', kind: 'scar', from: null, kit: { max: -5 }, terms: { wfRage: 3 }, line: 'The bite has healed. It is always a little warmer than the rest of you.', text: '**Maximum Health** [-5]\n_At half Health or less:_ damage of each of your **attacks** [+3]' },
  { id: 'wf-not-asked-in', name: 'Not Asked In', kind: 'reputation', from: null, kit: { camp: 3, watch: 10 }, shut: ['rest'], line: 'People are friendly, and they stand in the doorway while they are.', text: '_At a place to rest:_ nothing is sold to you\nEach night in camp heals [3] more Health\n**Camp** risk each night [-10!]%' },
];
// what the three ends of the Ordeal "It is easy to put on" leave on The Wolfcoat (data/stories/it-is-easy-to-put-on.js)
TRAITS.push(
  { id: 'wf-stone-on-top', name: 'The Stone on Top', kind: 'calling', from: null, ordeal: 'it-is-easy-to-put-on', card: 'wf_stoneontop', line: 'The skin is rolled up with the hair inside, and the stone has not moved. You check.', text: 'Adds **The Stone on Top** to your deck' },
  { id: 'wf-by-day-and-by-night', name: 'By Day and by Night', kind: 'scar', from: null, ordeal: 'it-is-easy-to-put-on', card: 'wf_bydaybynight', line: 'You keep two pairs of boots, and one of them is always somewhere in the wood.', text: 'Adds **By Day and by Night** to your deck' },
  { id: 'wf-stayed-outside', name: 'Stayed Outside', kind: 'calling', from: null, ordeal: 'it-is-easy-to-put-on', kit: { atk: 1, camp: 2 }, shut: ['rest'], line: 'You have slept in a bed once since. You lay awake.', text: 'Damage of each of your **attacks** [+1]\nEach night in camp heals [2] more Health\n_At a place to rest:_ nothing is sold to you' });

// ---- 8 events ----
const ev = (id, name, fits, depth, tier, line, more, hint, behind, options) => ({ id: 'wf-' + id, group: 'unknown', name, fits, depth, tier, who: null, art: null, line, hint, behind, text: more ? line + ' ' + more : line, options, from: null });
const WOLF = { card: { school: 'wolf' } }, NINE = 'wf-nine-days-in';
const EVENTS = [
  ev('the-last-house', 'The Last House', ['town', 'wild', 'outcast'], 'any', 1, 'The front of the last house is barred. The back door stands open, and there is a plate of meat on the step.', 'The lamp inside has just been put out.',
    'Health that costs a Guilt or Nerve, or a fight for a trait.', 'Eat the meat: 14 Health and a Guilt. With a Wolfskin card you can go in: 1 Nerve for 8 Health and an upgrade. Or wait for whoever it is for: you fight The Man With the Hair Inside, and a win gives you the trait Meat on the Step. Or go on.', [
      { label: 'Eat what is on the plate', hint: '**Health** [+14]\n**Guilt** in your deck [+1!]', fx: [['heal', 14], ['burden', 'guilt', 1]], text: 'It is good meat. Behind the shutter somebody counts, and then stops counting.' },
      { label: 'Go in by the back door', hint: '**Nerve** [-1]\n**Health** [+8]\nYou **upgrade** 1 card of your choice', need: Object.assign({ nerve: 1 }, WOLF), fx: [['nerve', -1], ['heal', 8], ['upgrade', { n: 1 }]], text: 'Nobody says a word to you, and nobody lights the lamp. Before it gets light you are gone.' },
      { label: 'Wait for whoever it is for', hint: 'You fight The Man With the Hair Inside\n_If you win:_ the trait **Meat on the Step**', need: { notTrait: 'wf-meat-on-the-step' }, fx: [['fight', 'local', { of: ['wf-inside'], win: [['trait', 'wf-meat-on-the-step']] }]], text: 'He comes over the wall, and he has come to eat.' },
      { label: 'Go on', fx: [], text: 'Behind you the door stays open.' }]),
  ev('two-asleep', 'Two Men Asleep', ['wild', 'ruin', 'uncanny'], 'mid', 2, 'Two men lie asleep in a hut in the forest, with great gold rings on them. Over them hang two wolf skins.', 'The fire has burnt low. They do not wake when you step over them.',
    'The skin for anybody who wants it, coin for a Guilt, or a card less.', 'Put on a skin: 1 of 3 Wolfskin cards, the trait Nine Days In, and 4 less maximum Health. Or take the rings: 22 coin and a Guilt. Or burn the skins: you lose 6 Health and remove 1 card. Or leave.', [
      { label: 'Take down a skin and put it on', hint: 'You may add 1 of [3] Wolfskin cards to your deck\nTrait: **Nine Days In**\n**Maximum Health** [-4]', need: { notTrait: NINE }, fx: [['max', -4], ['trait', NINE], ['cards', { n: 3, tier: [1, 3], school: 'wolf', title: 'What the skin brings' }]], text: 'It is easy to put on. You look for the seam, and there is none.' },
      { label: 'Take the rings', foul: true, hint: '**Foul**\n**Coin** [+22]\n**Guilt** in your deck [+1!]', fx: [['coin', 22], ['burden', 'guilt', 1]], text: 'One of them turns over. His hand looks for the ring and does not find it.' },
      { label: 'Put the skins in the fire', hint: '**Health** [-6]\nYou remove 1 card of your choice from your deck', need: { body: 6 }, fx: [['body', -6], ['remove', { n: 1, burden: false }]], text: 'It takes you until morning to burn the skins, and you burn your hands on them.' },
      { label: 'Leave them asleep', fx: [], text: 'You pull the door to.' }]),
  ev('stone-clothes', 'Clothes Beside the Road', ['town', 'holy', 'war', 'wild'], 'mid', 2, 'A man’s clothes lie among the graves beside the road. When you try to pick them up, they have turned to stone.', 'There are no tracks of shoes that lead away from them.',
    'A fight for gear, a test for coin, or a trait for coin.', 'Wait for him: you fight The Soldier of the Tomb Road and may take 1 of 2 pieces of gear. Or break the clothes up: Might 3 finds 20 coin, less costs 6 Health. Or leave a coat for him: 12 coin, and you get the trait Meat on the Step.', [
      { label: 'Wait until he wants them back', hint: 'You fight The Soldier of the Tomb Road\n_If you win:_ you choose 1 of [2] pieces of gear', fx: [['fight', 'local', { of: ['wf-soldier'], win: [['gears', { n: 2, tier: [1, 2], title: 'What he had with him' }]] }]], text: 'He comes back at first light, on four feet.' },
      { label: 'Break them up for the purse', foul: true, hint: '**Foul**\nTests **Might** [3]\n> _Pass:_ **Coin** [+20]\n> _Fail:_ **Health** [-6]', need: { body: 6 }, fx: [['test', 'might', 3, [['coin', 20], ['say', 'The purse is stone. The coin in it is not.']], [['body', -6], ['say', 'The stone flies into your face, and the purse stays shut.']]]], text: 'You fetch a harrow tooth from the field.' },
      { label: 'Buy a coat and lay it beside them', hint: '**Coin** [-12]\nTrait: **Meat on the Step**', need: { coin: 12, notTrait: 'wf-meat-on-the-step' }, fx: [['coin', -12], ['trait', 'wf-meat-on-the-step']], text: 'In the morning the coat is gone, and there is half a hare in its place.' },
      { label: 'Walk on', fx: [], text: 'You do not look round before the next milestone.' }]),
  ev('the-lake', 'The Far Side of the Lake', ['water', 'uncanny', 'wild'], 'mid', 3, 'He hung his clothes on a tree and went into the water, and he was changed into a wolf.', 'So they tell it here. The tree stands on the shore, and there are clothes on it. Some are nine years old.',
    'An attribute for a trait that changes you, or the way back out of it.', 'Swim across: 1 more Might and the trait Nine Days In, for 5 Health. With that trait, swim back: you lose it for 4 maximum Health. With a Wolfskin card, sink a skin: 6 maximum Health. Or go through the pockets: 14 coin and a Guilt.', [
      { label: 'Hang your clothes on the tree and swim', hint: '**Health** [-5]\n**Might** [+1]\nTrait: **Nine Days In**', need: { body: 5, notTrait: NINE }, fx: [['body', -5], ['attr', 'might', 1], ['trait', NINE]], text: 'On the far side you shake the water off, and it takes you a while to notice how.' },
      { label: 'Swim back to your clothes', hint: 'You lose the trait **Nine Days In**\n**Maximum Health** [+4]', need: { trait: NINE }, fx: [['untrait', NINE], ['max', 4]], text: 'The clothes still fit. You are older than they are.' },
      { label: 'Tie a stone to the skin and sink it', hint: 'You remove 1 Wolfskin card of your choice from your deck\n**Maximum Health** [+6]', need: WOLF, fx: [['max', 6], ['remove', { n: 1, burden: false, school: 'wolf' }]], text: 'The skin goes down slowly, with its legs spread.' },
      { label: 'Go through the pockets', foul: true, hint: '**Foul**\n**Coin** [+14]\n**Guilt** in your deck [+1!]', fx: [['coin', 14], ['burden', 'guilt', 1]], text: 'A knife, a key, a child’s shoe, and some coin.' },
      { label: 'Go round the lake', fx: [], text: 'It is a long way round.' }]),
  ev('the-hand', 'What Was in the Bag', ['town', 'hold', 'outcast'], 'any', 2, 'A hunter tells the whole inn how he cut the paw off a wolf this morning.', 'He opens his bag to show it, and it is a woman’s hand. It has a ring on it, and you have seen the ring before.',
    'A follower for Health, coin for a Guilt, or a cheap spear.', 'Get to her before he does: you lose 7 Health, and The Grey She-Wolf joins you. Or name her: 18 coin and a Guilt. Or buy his spear from him: The Cross-Barred Spear for 16 coin. Or say nothing.', [
      { label: 'Get to her house before he does', hint: '**Health** [-7]\nThe Grey She-Wolf joins you', need: { body: 7, room: true }, fx: [['body', -7], ['follower', 'wf-three-legs']], text: 'You run most of the way. There is nobody in the house, and something with three legs under the bed.' },
      { label: 'Tell him whose ring it is', foul: true, hint: '**Foul**\n**Coin** [+18]\n**Guilt** in your deck [+1!]', fx: [['coin', 18], ['burden', 'guilt', 1]], text: 'He buys you a drink as well. You leave it standing.' },
      { label: 'Buy his spear from him', hint: '**Coin** [-16]\nThe Cross-Barred Spear is yours', need: { coin: 16 }, fx: [['coin', -16], ['gear', 'wf-boar-spear']], text: 'He does not count the coin. He says that he will take up fishing.' },
      { label: 'Say nothing', fx: [], text: 'He ties up the bag again and asks for the bill.' }]),
  ev('the-castle-wall', 'The Wall They Jump', ['ruin', 'war', 'uncanny', 'outcast'], 'mid', 3, 'Thousands of wolves gather here at a fixed time and try how well they can jump. They were men this morning.', 'The wall belongs to a ruined castle, and it is as high as a rider. Whoever cannot get over it is beaten with whips by their captains.',
    'Upgrades for a Wolfskin holder who can jump, a follower for Health, or a fight for Rare cards.', 'With a Wolfskin card you can jump: Finesse 3 upgrades 2 cards, less costs 8 Health. Or pull the smallest out: 6 Health, and The Boy From the Den joins you. Or fight a captain, The Nine-Year Wolf, for 1 of 3 cards, Rare or better.', [
      { label: 'Jump with them', hint: 'Tests **Finesse** [3]\n> _Pass:_ you **upgrade** 2 cards of your choice\n> _Fail:_ **Health** [-8]', need: Object.assign({ body: 8 }, WOLF), fx: [['test', 'finesse', 3, [['upgrade', { n: 2 }], ['say', 'You are over before you have thought about it.']], [['body', -8], ['say', 'You hang on the wall by your hands. They were the wrong thing to have.']]]], text: 'They make room for you at the start.' },
      { label: 'Pull the smallest out from under the whips', hint: '**Health** [-6]\nThe Boy From the Den joins you', need: { body: 6, room: true }, fx: [['body', -6], ['follower', 'wf-den-boy']], text: 'He bites you, and then he holds on to you.' },
      { label: 'Go for one of the captains', hint: 'You fight The Nine-Year Wolf\n_If you win:_ you may add 1 of [3] cards to your deck, Rare or better', fx: [['fight', 'local', { of: ['wf-nine'], win: [['cards', { n: 3, tier: [2, 3], title: 'What the captain carried' }]] }]], text: 'He drops the whip. He does not need it.' },
      { label: 'Stay down until it is over', fx: [], text: 'At first light there are people here, looking for their shoes.' }]),
  ev('the-third-one', 'She Has Known Three', ['town', 'holy', 'wild'], 'any', 2, 'An old woman from Oldby has known three men who could turn into wolves. Two of them she buried, and one she did not.', 'She looks at you for a while. Then she asks whether you roll up the skin at night, and what you put on top.',
    'For a Wolfskin card: a trade, or a card you can keep in hand. For others: an attribute for a Dread.', 'With a Wolfskin card: give it to her for 4 maximum Health and 10 Health, or let her put a stone on it: 1 card becomes Held, for 3 maximum Health. For anybody: ask about the third: 1 more Wits and a Dread. Or drink: 6 Health.', [
      { label: 'Give the skin to her', hint: 'You remove 1 Wolfskin card of your choice from your deck\n**Maximum Health** [+4]\n**Health** [+10]', need: WOLF, fx: [['max', 4], ['heal', 10], ['remove', { n: 1, burden: false, school: 'wolf' }]], text: 'She rolls it up tight, and she is quicker at it than you.' },
      { label: 'Let her show you how to roll it up', hint: '1 card of your choice becomes **Held**\n**Maximum Health** [-3]', need: WOLF, fx: [['max', -3], ['hold']], text: 'With the hair inside, and a stone on top. She does not say what the stone is for.' },
      { label: 'Ask about the third', hint: '**Wits** [+1]\n**Dread** in your deck [+1!]', fx: [['attr', 'wits', 1], ['burden', 'dread', 1]], text: 'They called him to the wall, and he went in his coat. She has laid a place for him since.' },
      { label: 'Drink what she has poured', hint: '**Health** [+6]', fx: [['heal', 6]], text: 'You talk about the harvest.' }]),
  ev('lasse', 'A Bit of Meat', ['town', 'wild', 'holy'], 'any', 1, '“If I were sure that you were my own Lasse,” she says to the wolf, “I would give you a bit of meat.”', 'It stands with its front paws on the pantry steps. She has the meat in her hand, and she asks you what to do.',
    'A toss for Health and coin, a fight for maximum Health, or a trait for a Wolfskin holder.', 'Tell her to give it: 50 in 100 you gain 12 Health and 10 coin, or the trait Bitten. Or stand between them: a fight for 4 maximum Health. With a Wolfskin card, answer for it: 5 Health for the trait The Back Door Is Open. Or keep out of it.', [
      { label: 'Tell her to give it the meat', hint: '_50 in 100:_ **Health** [+12] and **Coin** [+10]\n_50 in 100:_ trait **Bitten**', need: { notTrait: 'wf-bitten' }, fx: [['chance', .5, [['heal', 12], ['coin', 10], ['say', 'The wolf skin falls off, and her husband stands before her in the clothes he wore when she last saw him. They lay a place for you.']], [['trait', 'wf-bitten'], ['say', 'It was not Lasse.']]]], text: 'She holds it out at the length of her arm.' },
      { label: 'Stand between them', hint: 'You fight The Man With the Hair Inside\n_If you win:_ **Maximum Health** [+4]', fx: [['fight', 'local', { of: ['wf-inside'], win: [['max', 4]] }]], text: 'It looks past you at the meat, and then at you.' },
      { label: 'Tell her what the wolf cannot', hint: '**Health** [-5]\nTrait: **The Back Door Is Open**', need: Object.assign({ body: 5, notTrait: 'wf-the-back-door' }, WOLF), fx: [['body', -5], ['trait', 'wf-the-back-door']], text: 'You change into a wolf before her eyes, and back again. She sits down. Then she tells the other houses.' },
      { label: 'Keep out of it', fx: [], text: 'Behind you a door is shut, and you cannot tell from which side.' }]),
];

// ---- 2 strangers, a keeper, and a day (as in data/x4d.js). `since: 5`: runs begun before these came never meet them ----
const O = (label, text, price, extra) => Object.assign({ label, text, price }, extra);
const prep = (n, terms, text, sym, tag) => ({ text: `_Your next [${n}] fights:_ ${text}`, fx: [['law', 'kprep', { n, terms }]], gives: [{ k: 'law', id: 'kprep', text: `This holds for your next ${n} fights.`, n, sym, tag }] });
const STRANGERS = [
  { id: 'wf-skin-buyer', title: 'Skin-Buyer', sex: 'm', stand: 'relic-thief', since: 5, pic: 'stranger-wf-skin-buyer', line: 'He strokes a skin once against the hair, and then he asks how long you have had it on.',
    offer: O('Let him choose one for you', 'You may add 1 of 3 Wolfskin cards to your deck\n**Health** [-4]', 12, { need: { body: 4 }, fx: [['body', -4], ['cards', { n: 3, tier: [0, 2], school: 'wolf', title: 'Off his cart' }]] }),
    also: [O('Let him cut one off you', '1 card of your choice leaves your deck\n**Health** [-4]\n**Coin** [+10]', 0, { need: { body: 4 }, fx: [['body', -4], ['coin', 10], ['remove', { n: 1, burden: false }]] })] },
  { id: 'wf-torn-apron', title: 'Woman With a Torn Apron', sex: 'w', stand: 'herbwife', since: 5, pic: 'stranger-wf-torn-apron', line: 'If anything came to her, he had said, she should only strike at it with her apron. He came home with the piece in his mouth.',
    offer: O('Buy a strip of the apron', '', 9, prep(3, { fear: 4 }, 'the enemy starts with [4] **Fear**', 'fear', 'Fear')),
    also: [O('Sit up with her until he is back', 'Trait: **Sees in the Dark**\n**Health** [-6]', 0, { need: { body: 6, notTrait: 'wf-sees-in-the-dark' }, fx: [['body', -6], ['trait', 'wf-sees-in-the-dark']] })] },
];
const KEEPERS = [
  { id: 'wf-fold-keeper', sort: 'rest', title: 'Fold-Keeper', sex: 'w', stand: 'herbwife', since: 5, pic: 'keeper-wf-fold-keeper', want: 'coin', wants: 'Takes coin.', tempers: ['grasping', 'fair', 'open'], moods: ['p4-patient', 'neighbourly', 'p4-obliging', 'trusting'], more: ['hill', 'village', 'north', 'heath', 'high'], never: ['city'], always: ['sleep', 'broth'], from: ['sit', 'mend', 'meal'], n: 1,
    line: 'She counts the sheep before you come in, and she counts them again before you go.', twist: 'She bolts the front at dusk. What is said about the back depends on you.',
    own: O('A word about the back door', 'Trait: **The Back Door Is Open**\n> _The first time you come into a town:_ **Health** [+6]', 16, { need: { notTrait: 'wf-the-back-door' }, fx: [['trait', 'wf-the-back-door']], once: true }) },
];
// the same woman in the Gauntlet, where there are no towns to come into (as in data/road.js)
const ROAD = { 'wf-fold-keeper': { own: O('The place by the back door', 'Costs no **coin**\n**Maximum Health** [-2]\n**Health** [+14]', 0, { once: true, fx: [['max', -2], ['heal', 14]] }) } };
const DAYS = [
  { id: 'wf-barred-doors', name: 'Barred doors', since: 5, line: 'A child has seen eyes behind the tithe barn. Since then nobody opens after the evening bell.', prices: [{ sorts: ['rest', 'healer'], pct: 20 }, { sorts: ['smith', 'trader'], pct: -20 }], does: 'Healers and places to rest ask [20]% more today. Smiths and traders want to get home, and ask [20]% less.', more: ['village', 'hill', 'north', 'heath'],
    offer: O('Stand watch behind the barn', '**Health** [-5]\nTrait: **Not Asked In**\n**Coin** [+24]\n> They saw how you looked back at it', 0, { need: { body: 5, notTrait: 'wf-not-asked-in' }, fx: [['body', -5], ['coin', 24], ['trait', 'wf-not-asked-in']] }) },
];

const api = { GEAR, FOLLOWERS, CARDS, WORK, HIRES, TRAITS, EVENTS, STRANGERS, KEEPERS, ROAD, DAYS };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.WolfskinB = api;
})(typeof self !== 'undefined' ? self : this);
