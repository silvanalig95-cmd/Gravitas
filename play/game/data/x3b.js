// Gravitas — the third expansion, part 2: The Unburied (design/EXPANSION-3.md). Its gear, followers and events, and the cards they bring.
// Data only, in the languages of sheet.js and events.js. build.js takes it in with one line: require('./x3b.js').add({ SH, EV }).
//   GEAR       13 pieces. `cursed: true`: it cannot be taken off, and no other piece goes into its slot, until a shrine frees you of it (run.js, EXPANSION 3B)
//   FOLLOWERS  4            CARDS   the cards these bring            HIRES   where a follower is hired: [service, offer]            EVENTS   10
// Kit keys of its own, read by fight.js (EXPANSION 3B): eff (Effort more each round), draw (cards more each round), firstDraw (cards more in round 1), drain (Health lost at the end of each round),
//   thirst (Health lost at the end of a round in which you played no attack card), noHeal (you do not heal in a fight), ownHex (Hex on you as a fight begins),
//   shuffleGuard (Guard each time the discard pile becomes the draw pile), burdenGuard (Guard each time you draw a Burden), litany (Litany cards counted as a fight begins), allyBody (Health more for each Ally you play).
// Kit keys read by run.js: unbind (a cursed piece is taken off at a shrine for no coin).
(function (root) { 'use strict';
// Lines out of old works by people, lightly modernised: { text, original, source }. The key says where the line stands.
const WORKS = {
  'card/g-place-at-the-table': { text: '“Drink another cup, dear friend!” said the dead man.',
    original: '“Quaff another cup, dear friend!” said the dead man.', source: 'Russian Fairy Tales, translated by W. R. S. Ralston (Gutenberg 22373), The Two Friends' },
  'card/f-after-you': { text: '“Good health to you!” said the dead man.',
    original: '“Good health to you!” said the dead man.', source: 'Russian Fairy Tales, translated by W. R. S. Ralston (Gutenberg 22373), The Ride on the Gravestone' },
  'gear/pennies-for-the-eyes': { text: 'To bury money with the dead, to pay the ferryman, was a practice full of folly.',
    original: 'That they buried a piece of money with them as a fee of the Elysian ferryman, was a practice full of folly.', source: 'Sir Thomas Browne, Hydriotaphia, or Urn Burial (Gutenberg 586)' },
  'gear/gravediggers-spade': { text: 'All treasure that is hidden in the earth or buried in a barrow is in the wrong place.',
    original: 'I know that all treasure which is hidden in the earth or buried in a howe is in a wrong place', source: 'The Saga of Grettir the Strong (Gutenberg 347)' },
  'event/the-bier-at-the-gate': { text: 'A family has brought a dead man to the gate. “If you have no money, do not dare to come here,” the priest says.',
    original: '“If you haven’t any money, don’t you dare to come here,” says he.', source: 'Russian Fairy Tales, translated by W. R. S. Ralston (Gutenberg 22373), The Treasure' },
  'event/a-stall-of-saints': { text: 'A man sells the finger bones of Saint Velian. He has an angel’s feather as well, in a box, so that it may not be marred.',
    original: 'Now I carry the Angel Gabriel’s feather, so it may not be marred, in one casket', source: 'Boccaccio, The Decameron (Gutenberg 23700), sixth day, tenth story, Friar Cipolla' },
};
const from = k => WORKS[k].text;
const FREED = 12;   // what a shrine asks to free you of a cursed piece
const CURSE = `**Cursed**: it cannot be taken off, and no other piece goes into its slot\n> A shrine frees you of it for [${FREED}] **coin**. The piece is then gone`;
const g = (id, name, slot, tier, price, art, text, more) => Object.assign({ id, name, slot, tier, price, art, from: null, line: '', text: more && more.cursed ? text + '\n' + CURSE : text }, more);
const GEAR = [
  // ---- six that cannot be taken off
  g('drowned-kings-ring', 'The Drowned King’s Ring', 'charm', 3, null, 'rune-ring', '**Effort** each round [+1]\n_At the end of each round:_ **Health** [-1]', { cursed: true, kit: { eff: 1, drain: 1 }, line: 'It was cut off his hand. It grew back tighter.' }),
  g('third-grave-sword', 'The Sword From the Third Grave', 'hand', 2, 40, 'arming-sword', 'Damage of each of your **attacks** [+3]\n_At the end of a round in which you played no attack card:_ **Health** [-3]', { cursed: true, kit: { atk: 3, thirst: 3 }, line: 'The first two graves were empty.' }),
  g('unquenched-lantern', 'The Lantern That Stays Lit', 'off', 2, 40, 'lantern', 'You draw [1] card more each round\nYou carry a light\nDamage of each of the enemy’s **attacks** [+1!]', { cursed: true, kit: { draw: 1, light: 1 }, terms: { extraHit: 1 }, line: 'You sleep badly next to it.' }),
  g('burial-mail', 'Burial Mail', 'body', 2, 42, 'mail-shirt', '**Guard** at the start of every round [+6]\nYou cannot heal in a fight', { cursed: true, kit: { ward: 6, noHeal: 1 }, line: 'It was not made to come off.' }),
  g('coffin-nail', 'Coffin Nail', 'charm', 1, 22, 'tooth-charm', '_At the start of every fight:_ the enemy starts with [3] **Hex**\n_At the start of every fight:_ you start with [3] **Hex**', { cursed: true, kit: { ownHex: 3 }, terms: { hex: 3 }, line: 'It has gone in a little further.' }),
  g('shield-with-a-face', 'Shield With a Face', 'off', 1, 22, 'round-shield', '**Guard** from each of your cards that gives Guard [+2]\n_First round of every fight:_ you draw [2] cards fewer', { cursed: true, kit: { grd: 2, firstDraw: -2 }, line: 'It looks like nobody you know.' }),
  // ---- seven that can
  g('gravediggers-spade', 'Gravedigger’s Spade', 'hand', 1, 24, 'shovel', 'Adds **Six Foot Down** to your deck', { card: 'g-six-foot-down', line: from('gear/gravediggers-spade') }),
  g('bier-pole', 'Bier-Pole', 'hand', 1, 24, 'pilgrim-staff', '**Health** of each **Ally** you play [+4]', { kit: { allyBody: 4 }, line: 'It takes four to carry one.' }),
  g('bearers-strap', 'Bearer’s Strap', 'pack', 1, 24, 'rope-and-irons', '_Each time your discard pile is shuffled into your draw pile:_ **Guard** [+6]', { kit: { shuffleGuard: 6 }, line: 'It has carried half the parish.' }),
  g('pennies-for-the-eyes', 'Pennies for the Eyes', 'charm', 1, 22, 'purse', '_Each time you draw a **Burden** in a fight:_ **Guard** [+4]', { kit: { burdenGuard: 4 }, line: from('gear/pennies-for-the-eyes') }),
  g('the-short-office', 'The Short Office', 'off', 2, 42, 'chained-book', '_At the start of every fight:_ [3] **Litany** cards count as played', { kit: { litany: 3 }, line: 'For priests in a hurry.' }),
  g('lych-gate-key', 'Lych-Gate Key', 'pack', 1, 20, 'key', '_At a shrine:_ every price [-50!]%\n> A **Cursed** piece is taken off there for no **coin**', { kit: { unbind: 1 }, sorts: { shrine: -50 }, line: 'The gate is always open. The key is for the priest.' }),
  g('the-nineteen-keys', 'The Steward’s Nineteen Keys', 'charm', 4, null, 'key', 'Adds **A Place at the Table** to your deck\n**Guard** at the start of every round [+3]', { unique: true, of: 'barrowsteward', kit: { ward: 3 }, card: 'g-place-at-the-table', line: 'Eighteen of them open something.' }),
];
const B = { school: 'bound', bound: true }, card = c => Object.assign({}, B, c);
const CARDS = [
  card({ id: 'g-six-foot-down', flavour: 'It was made for digging. It does this as well.', name: 'Six Foot Down', type: 'attack', cost: 1, tier: 1, art: 'maul', text: 'Deal {a9}. Choose a card in your discard pile. It is set aside until the fight ends.', fx: [['hit', 9], ['inter', []]],
    up: { text: 'Deal {a11}. Choose a card in your discard pile. It is set aside until the fight ends. Draw [1] card.', fx: [['hit', 11], ['inter', [['draw', 1]]]] } }),
  card({ id: 'g-place-at-the-table', flavour: from('card/g-place-at-the-table'), name: 'A Place at the Table', type: 'trick', cost: 0, tier: 4, art: 'spoil', traits: ['held', 'once'], text: '**Held**. **Once in a fight**. Choose one: gain [2] Effort, draw [3] cards, or heal [6] Health.',
    fx: [['either', [['Gain 2 Effort', [['effort', 2]]], ['Draw 3 cards', [['draw', 3]]], ['Heal 6 Health', [['heal', 6]]]]]],
    up: { text: '**Held**. **Once in a fight**. Choose one: gain [3] Effort, draw [4] cards, or heal [9] Health.', fx: [['either', [['Gain 3 Effort', [['effort', 3]]], ['Draw 4 cards', [['draw', 4]]], ['Heal 9 Health', [['heal', 9]]]]]] } }),
  card({ id: 'f-after-you', flavour: from('card/f-after-you'), name: 'Please, After You', type: 'companion', cost: 0, tier: 1, art: null, traits: ['held', 'once'], text: '**Held**. **Once in a fight**. This round, the first attack card of the enemy deals no damage to you.', fx: [['afterYou']],
    up: { text: '**Held**. **Once in a fight**. This round, the first attack card of the enemy deals no damage to you. Draw [1] card.', fx: [['afterYou'], ['draw', 1]] } }),
  card({ id: 'f-wash-and-wind', flavour: 'She does it the same for everybody.', name: 'Wash and Wind', type: 'companion', cost: 1, tier: 1, art: null, text: 'Gain {c7} Guard. [1] Burden in your hand is set aside until the fight ends. If you have none in your hand, heal [2] Health.', fx: [['guard', 7], ['if', { burdensHand: 1 }, [['shed1']], [['heal', 2]]]],
    up: { text: 'Gain {c9} Guard. [1] Burden in your hand is set aside until the fight ends. If you have none in your hand, heal [4] Health.', fx: [['guard', 9], ['if', { burdensHand: 1 }, [['shed1']], [['heal', 4]]]] } }),
  card({ id: 'f-off-the-cart', flavour: 'He always finds something.', name: 'Off the Cart', type: 'companion', cost: 0, tier: 0, art: null, traits: ['once'], text: '**Once in a fight**. Take a card of your choice from your discard pile into your hand. It cannot be a Burden.', fx: [['exhume', 1, 0]],
    up: { text: '**Once in a fight**. Take a card of your choice from your discard pile into your hand. It costs [1] Effort less this round. It cannot be a Burden.', fx: [['exhume', 1, 1]] } }),
  card({ id: 'f-she-says-his-name', flavour: 'Some nights he comes.', name: 'She Says His Name', type: 'companion', cost: 1, tier: 2, art: null, text: 'The enemy gains {f5} **Fear** and {h1} **Hex**. If the enemy has [10] **Fear** or more, the enemy gains {h3} **Hex** instead.', fx: [['fear', 5], ['if', { theirFear: 10 }, [['hex', 3]], [['hex', 1]]]],
    up: { text: 'The enemy gains {f7} **Fear** and {h2} **Hex**. If the enemy has [10] **Fear** or more, the enemy gains {h4} **Hex** instead.', fx: [['fear', 7], ['if', { theirFear: 10 }, [['hex', 4]], [['hex', 2]]]] } }),
];
const FOLLOWERS = [
  { id: 'courteous-dead', name: 'The Courteous Dead Man', tier: 1, who: 'revenant-knight', from: null, card: 'f-after-you', line: 'He holds every door for you.', text: 'Adds **Please, After You** to your deck\n**Camp** risk each night [-5!]%\n_At a place of rest:_ nothing is sold to you', kit: { watch: 5 }, refuses: ['rest'] },
  { id: 'washer-of-the-dead', name: 'The Washer of the Dead', tier: 1, who: 'camp-follower', from: null, card: 'f-wash-and-wind', line: 'She does the living as well.', text: 'Adds **Wash and Wind** to your deck' },
  { id: 'bone-cart-boy', name: 'The Bone-Cart Boy', tier: 0, who: 'torchbearer', from: null, card: 'f-off-the-cart', line: 'He knows where everything is.', text: 'Adds **Off the Cart** to your deck' },
  { id: 'widow-of-fallow-furlongs', name: 'The Widow of Fallow Furlongs', tier: 2, who: 'herbwife', from: null, card: 'f-she-says-his-name', line: 'She is looking for her husband. He is dead.', text: 'Adds **She Says His Name** to your deck\n_At the start of every fight:_ the enemy has [3] **Fear**', terms: { fear: 3 } },
];
const hire = (label, id, name, price, some) => Object.assign({ label, text: `${name} joins you`, price, need: { room: true }, fx: [['follower', id]], once: true }, some ? { some } : null);
const HIRES = [
  ['hospice', hire('A woman who washes the dead', 'washer-of-the-dead', 'The Washer of the Dead', 18, 2)], ['martyrs-vault', hire('A woman who washes the dead', 'washer-of-the-dead', 'The Washer of the Dead', 18)],
  ['bone-sorter', hire('The boy with the cart', 'bone-cart-boy', 'The Bone-Cart Boy', 10)], ['shrine', hire('A boy with a bone cart', 'bone-cart-boy', 'The Bone-Cart Boy', 10, 4)],
  ['house-chapel', hire('A dead man, very polite', 'courteous-dead', 'The Courteous Dead Man', 16)], ['keeper-of-the-ring', hire('A widow who has walked a long way', 'widow-of-fallow-furlongs', 'The Widow of Fallow Furlongs', 30, 2)],
];

// ---- ten events. The scene is two sentences at most: what is there, and what is asked ----
const EVENTS = [
  { id: 'the-bier-at-the-gate', group: 'unknown', name: 'The Bier at the Gate', fits: ['town', 'holy', 'hold'], depth: 'any', tier: 1, who: 'castellan', art: null,
    line: from('event/the-bier-at-the-gate'), hint: 'A family cannot pay for a burial.',
    behind: 'Pay the priest 8 coin: every Guilt leaves your deck and Maximum Health rises by 1. Or dig the grave yourself: lose 5 Health, and The Burial Party joins your deck. Or go on.',
    text: from('event/the-bier-at-the-gate'),
    options: [
      { label: 'Pay the priest', hint: '**Coin** [-8]\nEvery **Guilt** leaves your deck\n**Maximum Health** [+1]', need: { coin: 8 }, fx: [['coin', -8], ['mend', 'guilt', 'all'], ['max', 1]], text: 'He takes it at once, and buries the man in proper style.' },
      { label: 'Dig the grave yourself', hint: '**Health** [-5]\n**The Burial Party** in your deck [+1!]', fx: [['body', -5], ['card', 'burialparty']], text: 'It takes until dark. The family helps.' },
      { label: 'Go on', fx: [], text: 'They are still at the gate when you look back.' }], from: null },

  { id: 'the-dead-man-at-the-milestone', group: 'unknown', name: 'The Dead Man at the Milestone', fits: ['wild', 'ruin', 'war', 'uncanny'], depth: 'any', tier: 2, who: 'barrow-wight', art: null,
    line: 'A dead man sits on a milestone. He stands up, greets you, and asks if he may walk with you.', hint: 'A dead man offers his company.',
    behind: 'Let him come: The Courteous Dead Man joins you. Or ask him for news: 6 coin and 1 Nerve. Or go on alone.',
    text: 'A dead man sits on a milestone. He stands up, greets you, and asks if he may walk with you.',
    options: [
      { label: 'Let him come with you', hint: '**The Courteous Dead Man** joins you', need: { room: true }, fx: [['follower', 'courteous-dead']], text: 'He thanks you and walks on your left.' },
      { label: 'Share the road as far as the ford', hint: '**Nerve** [+1]\n**Coin** [+6]', fx: [['nerve', 1], ['coin', 6]], text: 'At the ford he pays you for your time.' },
      { label: 'Send him away', fx: [], text: 'He says he quite understands.' }], from: null },

  { id: 'a-stall-of-saints', group: 'unknown', name: 'A Stall of Saints', fits: ['town', 'holy'], depth: 'any', tier: 1, who: 'relic-thief', art: null,
    line: from('event/a-stall-of-saints'), hint: 'A man sells relics that are not real.',
    behind: 'Buy one for 12 coin: you may add 1 of 3 Faith cards to your deck. Or make him pay you to keep quiet: 14 coin and a Guilt. Or go on.',
    text: from('event/a-stall-of-saints'),
    options: [
      { label: 'Buy one', hint: '**Coin** [-12]\nYou may add 1 of 3 Faith cards to your deck', need: { coin: 12 }, fx: [['coin', -12], ['cards', { n: 3, tier: [0, 2], school: 'faith' }]], text: 'It is a sheep’s. The prayer that comes with it is real.' },
      { label: 'Make him pay for your silence', hint: '**Coin** [+14]\n**Guilt** in your deck [+1!]', fx: [['coin', 14], ['burden', 'guilt', 1]], text: 'He pays at once. He has done this before.' },
      { label: 'Go on', fx: [], text: 'He is already talking to somebody else.' }], from: null },

  { id: 'a-hand-in-the-reeds', group: 'unknown', name: 'A Hand in the Reeds', fits: ['water', 'wild', 'uncanny'], depth: 'late', tier: 3, who: 'drowned-man', art: null,
    line: 'A dead man’s hand stands out of the water, and there is a gold ring on it.', hint: 'A drowned hand wears a gold ring.',
    behind: 'Take the ring: The Drowned King’s Ring, a cursed piece you cannot take off. Or cut the gold band from the wrist: 16 coin and a Dread. Or leave it.',
    text: 'A dead man’s hand stands out of the water, and there is a gold ring on it.',
    options: [
      { label: 'Put the ring on', hint: 'You get **The Drowned King’s Ring**\n> It is **Cursed**: it cannot be taken off', fx: [['gear', 'drowned-kings-ring']], text: 'It fits. It does not come off again.' },
      { label: 'Take the gold band from the wrist', hint: '**Coin** [+16]\n**Dread** in your deck [+1!]', fx: [['coin', 16], ['burden', 'dread', 1]], text: 'The hand closes as you let go of it.' },
      { label: 'Leave it', fx: [], text: 'The hand sinks when you step back.' }], from: null },

  { id: 'the-woman-who-takes-rings', group: 'unknown', name: 'The Woman Who Takes Rings', fits: ['any'], depth: 'mid', tier: 2, who: 'bog-witch', art: null,
    line: 'A woman at the roadside buys cursed things and sells them again.', hint: 'A woman trades in cursed gear.',
    behind: 'She takes 1 cursed piece off you and pays 15 coin. Or she sells you 1 of 2 cursed pieces for 10 coin. Or go on.',
    text: 'A woman at the roadside buys cursed things and sells them again.',
    options: [
      { label: 'Let her take a cursed piece off you', hint: '1 **Cursed** piece of gear is taken off and gone\n**Coin** [+15]', need: { cursed: true }, fx: [['uncurse'], ['coin', 15]], text: 'It comes off in her hand at once.' },
      { label: 'Buy a cursed piece', hint: '**Coin** [-10]\nYou may take 1 of 2 **Cursed** pieces of gear\n> They cannot be taken off', need: { coin: 10 }, fx: [['coin', -10], ['gears', { n: 2, tier: [1, 2], cursed: true, title: 'Cursed gear' }]], text: 'She tells you what each one does.' },
      { label: 'Go on', fx: [], text: 'She does not call after you.' }], from: null },

  { id: 'quarter-day-for-the-dead', group: 'unknown', name: 'Quarter Day for the Dead', fits: ['ruin', 'uncanny', 'under'], depth: 'mid', tier: 3, who: 'magistrate', art: null,
    line: 'The dead stand in a line and pay their rent into a stone chest.', hint: 'The dead pay their rent, and the chest is full.',
    behind: 'Pay 10 coin for the last man in the line: every Debt leaves your deck and Maximum Health rises by 2. Or rob the chest: fight The Tenant in Arrears, and win 24 coin more. Or wait until they have gone.',
    text: 'The dead stand in a line and pay their rent into a stone chest.',
    options: [
      { label: 'Pay for the last man in the line', hint: '**Coin** [-10]\nEvery **Debt** leaves your deck\n**Maximum Health** [+2]', need: { coin: 10 }, fx: [['coin', -10], ['mend', 'debt', 'all'], ['max', 2]], text: 'He nods to you and lies down.' },
      { label: 'Take the chest', hint: 'Fight **The Tenant in Arrears**\n> _If you win:_ **Coin** [+24] more', fx: [['fight', 'local', { of: ['tenant'], lvl: 1, win: [['coin', 24]] }]], text: 'One of them turns round.' },
      { label: 'Wait until they have gone', fx: [], text: 'It takes most of the night.' }], from: null },

  { id: 'a-grave-with-your-name', group: 'unknown', name: 'A Grave With Your Name', fits: ['holy', 'ruin', 'under', 'war'], depth: 'any', tier: 2, who: null, art: null,
    line: 'There is an open grave here, and your name is on the stone.', hint: 'A grave has been dug for you.',
    behind: 'Lie down in it for a night: heal 12 Health, and a Dread joins your deck. Or fill it in: lose 5 Health and remove 1 card from your deck. Or take the spade: Gravedigger’s Spade.',
    text: 'There is an open grave here, and your name is on the stone.',
    options: [
      { label: 'Sleep in it', hint: '**Health** [+12]\n**Dread** in your deck [+1!]', fx: [['heal', 12], ['burden', 'dread', 1]], text: 'It is dry and out of the wind.' },
      { label: 'Fill it in', hint: '**Health** [-5]\nRemoves 1 card of your choice from your deck', fx: [['body', -5], ['remove', { n: 1, burden: true }]], text: 'You put something in first.' },
      { label: 'Take the spade', hint: 'You get **Gravedigger’s Spade**', fx: [['gear', 'gravediggers-spade']], text: 'Whoever dug this will need another one.' }], from: null },

  { id: 'the-unfinished-office', group: 'door', name: 'The Unfinished Office', fits: ['holy', 'ruin'], depth: 'any', tier: 2, who: 'hedge-priest', art: null,
    line: 'Two dead priests sing in an empty church. A third voice is missing.', hint: 'A Faith card for those with the Will to sing, or a book for those without.',
    behind: 'With Will 3, sing the third part: you may add 1 of 3 Faith cards, and gain 1 Nerve. Or take their book: The Short Office and a Guilt. Or listen: 1 Dread leaves your deck.',
    text: 'They stop and look at you.',
    options: [
      { label: 'Sing the third part', hint: 'Needs **Will** [3]\n**Nerve** [+1]\nYou may add 1 of 3 Faith cards to your deck', need: { attr: ['will', 3] }, fx: [['nerve', 1], ['cards', { n: 3, tier: [1, 2], school: 'faith' }]], text: 'You know enough of it.' },
      { label: 'Take their book', hint: 'You get **The Short Office**\n**Guilt** in your deck [+1!]', fx: [['gear', 'the-short-office'], ['burden', 'guilt', 1]], text: 'They go on from memory.' },
      { label: 'Stay and listen', hint: '**Dread** in your deck [-1!]', need: { burden: 'dread' }, fx: [['mend', 'dread', 1]], text: 'It is a good piece of music.' },
      { label: 'Leave', fx: [], text: 'They start again from the beginning.' }], from: null },

  { id: 'one-body-too-many', group: 'door', name: 'One Body Too Many', fits: ['town', 'war', 'hold'], depth: 'any', tier: 1, who: 'camp-follower', art: null,
    line: 'Women are washing the dead. They have counted one more than they were given.', hint: 'Help for a Wound, a follower, or a fight.',
    behind: 'Help them wash: pay 3 coin, and 1 Wound leaves your deck. Or pay 14 coin: The Washer of the Dead joins you. Or pull the sheet off the last one: fight an enemy for 10 coin more.',
    text: 'Women are washing the dead. They have counted one more than they were given, and ask you to look at the last one.',
    options: [
      { label: 'Help them wash the others', hint: '**Wound** in your deck [-1!]\n**Coin** [-3]', need: { burden: 'wound', coin: 3 }, fx: [['coin', -3], ['mend', 'wound', 1]], text: 'One of them sees to your arm as well.' },
      { label: 'Ask one of them to come with you', hint: '**Coin** [-14]\n**The Washer of the Dead** joins you', need: { coin: 14, room: true }, fx: [['coin', -14], ['follower', 'washer-of-the-dead']], text: 'She brings her own bucket.' },
      { label: 'Pull the sheet off the last one', hint: 'Fight an enemy of the dead\n> _If you win:_ **Coin** [+10] more', fx: [['fight', 'local', { of: ['spademan', 'unabsolved'], win: [['coin', 10]] }]], text: 'It was not dead enough.' },
      { label: 'Leave them to it', fx: [], text: 'They put a stone on the sheet.' }], from: null },

  { id: 'a-room-at-fallow-furlongs', group: 'unknown', name: 'A Room at Fallow Furlongs', fits: ['wild', 'town', 'uncanny'], depth: 'mid', tier: 2, who: 'herbwife', art: null,
    line: 'A widow lets you have a room for nothing. She says her dead husband comes to the door at night.', hint: 'A free room, and a dead man at the door.',
    behind: 'Sleep there: heal 10 Health, and a Dread joins your deck. Or wait for him at the door: fight an enemy 1 level stronger, and the widow joins you if you win. Or go on.',
    text: 'A widow lets you have a room for nothing. She says her dead husband comes to the door at night.',
    options: [
      { label: 'Sleep in the room', hint: '**Health** [+10]\n**Dread** in your deck [+1!]', fx: [['heal', 10], ['burden', 'dread', 1]], text: 'Somebody knocks until morning.' },
      { label: 'Wait for him at the door', hint: 'Fight an enemy [1] level stronger\n> _If you win:_ **The Widow of Fallow Furlongs** joins you', need: { room: true }, fx: [['fight', 'local', { of: ['unabsolved', 'wight', 'spademan'], lvl: 1, win: [['follower', 'widow-of-fallow-furlongs']] }]], text: 'He comes at midnight.' },
      { label: 'Go on tonight', fx: [], text: 'She bars the door behind you.' }], from: null },
];

function add({ SH, EV }) { const put = (list, l, what) => { for (const x of l) { if (list[x.id]) throw new Error(what + ' twice: ' + x.id); list[x.id] = x; } };
  put(SH.CARDS, CARDS, 'Card'); put(SH.GEAR, GEAR, 'Gear'); put(SH.FOLLOWERS, FOLLOWERS, 'Follower'); for (const [id, o] of HIRES) { if (!SH.SERVICES[id]) throw new Error('No service ' + id); SH.SERVICES[id].offers.push(o); } EV.EVENTS.push(...EVENTS); }
const api = { WORKS, GEAR, FOLLOWERS, CARDS, HIRES, EVENTS, FREED, add };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GameX3b = api;
})(typeof self !== 'undefined' ? self : this);
