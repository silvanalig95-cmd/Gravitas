// Gravitas — everything that can happen at a step that is not a plain fight, as data.
// Doors, events behind a "?", obstacles, challenges, fight terms, partings, and chains. A design document: nothing here is wired into the game.
// Numbers are set against play/road/world.js and play/road/fight.js: Health 20 to 40, Nerve 2 to 5, a fight pays 10 to 30 coin,
// gear costs 7 to 44, a hand of 5, 3 Effort a round. Words such as Foul, Oath, Fear, Hex, Scar and A Promise are the combat catalogue's.
// events.md is written from this file by make-events.js, so the two never disagree. Change the data, not the markdown.
(function (root) {
'use strict';

// ---- the shared vocabulary
const FAMILIES = { town: 'Town', hold: 'Hold', holy: 'Holy ground', wild: 'Wild', ruin: 'Ruin', war: 'War', under: 'Under the earth', water: 'Water', uncanny: 'Uncanny', outcast: 'Outcast' };
const STEPS = { gate: 'The fight at the gate', door: 'Three doors', service: 'A single service', unknown: 'Behind a “?”', fight: 'A fight step', wayout: 'The fight at the way out', road: 'On the road between places' };
const DEPTHS = ['early', 'mid', 'late', 'any'];
const TIERS = ['Common', 'Uncommon', 'Rare', 'Legendary', 'Mythic'];
// what each tier is for, its colour, and how often an entry of it should be met
const TIER_NOTES = [
  { tier: 0, name: 'Common', colour: 'grey', share: 'most entries', text: 'The ordinary business of a place. Seen in every life, and good enough to be glad of.' },
  { tier: 1, name: 'Uncommon', colour: 'blue', share: 'about one in four', text: 'A sharper bargain, or one that asks for something on the sheet.' },
  { tier: 2, name: 'Rare', colour: 'gold', share: 'about one in ten', text: 'One mechanism nothing else has. A life meets a few.' },
  { tier: 3, name: 'Legendary', colour: 'ember', share: 'about one in fifteen', text: 'One of a kind, and the thing remembered about a stay. Rare, but a long life will usually meet one.' },
  { tier: 4, name: 'Mythic', colour: 'black opal and royal purple', share: 'about one in fifty', text: 'Once in many lives. It has a name people in the world would know, it changes how the rest of the life is played, and its price never stops being paid.' },
];
const GROUPS = { door: 'Doors', unknown: 'Behind the “?”', obstacle: 'Obstacles and hazards', challenge: 'Challenges', term: 'Fight terms', parting: 'Partings', chain: 'Chains' };

// ---- how a thing that is not a fight is settled. The first seven are the shared kinds; the last two are proposed here.
const HOW = {
  choice:  { name: 'Choice', rule: 'Pick one option. Prices are shown in full. Gains and risks are shown as kinds, not numbers.' },
  price:   { name: 'Price', rule: 'A fixed trade with no chance in it. What you give and what you get are both stated; the catch, if there is one, is hinted.' },
  check:   { name: 'Check', rule: 'One risky act, or a short run of them. The odds are shown before you commit: 25% and 15% more for each point of the named attribute, never under 5% or over 95%. Before the roll you may pay to move them: 1 Nerve adds 20%, a fitting tool adds 15%, a follower’s help adds 15% (and costs 1 Patience if it fails), and coin where the entry says. You may always walk away before a roll.' },
  clock:   { name: 'Clock', rule: 'Two tracks. Yours fills by what you do; theirs fills by itself, and what it will add next is shown before you act, as an enemy’s move is. Each turn you pick one action of two to four; each shows what it adds and what it costs. Whichever track fills first decides it.' },
  deal:    { name: 'Deal', rule: 'The other side has an asking weight, shown as a range. Everything you can put on the scale shows its weight to them: coin (1 for every 3 coin unless the entry says otherwise), goods, a service, your Name, a promise. What they like weighs double; what they scorn weighs nothing; one like is shown and the rest are found by offering. You have three offers. A refused offer raises the low end of the range to what you offered. Anything over the asking is lost.' },
  venture: { name: 'Venture', rule: 'A known deck of finds and hazards, turned one card at a time; leave when you like and keep what you turned. The first hazard of a kind only warns. The second of that kind ends it: you lose what you gathered and the hazard bites. An attribute at 3 shrugs off one hazard of its kind and at 5 two; gear and followers shrug off what they say. You may look at the next card once for every 2 Wits. Once in a venture, 1 Nerve lets an ending pass.' },
  wager:   { name: 'Wager', rule: 'You stake something you carry: coin, Health, a card, gear, a follower’s service. The game and its odds are shown first. Unless the entry sets its own game, it is the bones: each throw is won on the shown odds; after a win you take the pot or let it ride, and the pot doubles; one lost throw loses stake and pot. Three throws at most.' },
  posts:   { name: 'Posts', isNew: true, rule: 'You have hands: yourself, each follower, and sometimes coin as a hired hand. There are more posts than hands. Every post shows what happens if it is manned and what if it stands empty, and each hand is better at some posts than others. You place every hand once; then everything happens at once, with no roll. One post in each such challenge is not what it shows, and Wits, The Sight, or the right follower uncovers it before you place.',
    why: 'Followers and Presence need a job outside the fight that is not a bonus to a roll. Placing is pure planning: the whole problem is on the table, and a larger company is a different problem, not an easier one.' },
  inquiry: { name: 'Inquiry', isNew: true, rule: 'Several things lie face down: cups, graves, suspects, ledger lines. One or more is what you want. You have a small stock of looks: 1, and 1 more for every 2 Wits; The Sight, a Horn Lantern, or a fitting follower gives 1 more each. A look turns one thing up, or answers one question truly. Further looks cost what the entry says. Then you commit: choose, accuse, open, drink.',
    why: 'Wits has no work outside a fight except to move odds. An inquiry makes knowledge a thing you buy and spend, and it lets a challenge end on a decision made with part of the truth, which a roll never does.' },
  fight:   { name: 'Fight', rule: 'A fight under a Term: one line that changes how this one fight begins, ends, or pays.' },
};

// ---- words the rules text leans on. Each is an assumption this catalogue makes; where it is not in the game yet, it says so.
const WORDS = {
  delay:    { name: 'Delay', rule: 'Delay 1: you are late, and the next fight you come to is one level harder. In the last playable a level is 5 to 13 Health and 1 to 3 on every attack. Time is never counted any other way.', status: 'new' },
  patience: { name: 'Patience', rule: 'Every follower has 3. Some options cost 1. At 0 the follower leaves, and their card with them. A rest step, or a fight won in which their card was played, gives 1 back.', status: 'new' },
  tire:     { name: 'Tire a card', rule: 'The card sits out your next fight, then returns.', status: 'new' },
  mark:     { name: 'Mark', rule: 'A line on the sheet under the traits: something you did that somebody noted. Not a card and not a trait. A mark does nothing until a later entry reads it. No more than four at once: a fifth pushes out the oldest, which then comes due at the next place.', status: 'new' },
  upgrade:  { name: 'Upgrade', rule: 'Every card has a better version of itself. To upgrade a card is to change it for that version, for good. An entry says how the card is picked: by you, at random, among cards of one type, or by how you have been playing. A card can be upgraded once, unless an entry says twice.', status: 'planned' },
  parting:  { name: 'Parting', rule: 'The event that closes a stay, after the fight at the way out and before the three roads. It comes only if that fight was won, by killing or by breaking; yield it or buy it off and you leave with nothing more, unless the entry says otherwise. A parting may read the whole stay: what was kept, broken, bought, borrowed, and left.', status: 'new' },
  promise:  { name: 'A Promise', rule: 'A dead card in your deck that becomes a Rare card of your choosing when the thing promised is done. From the combat catalogue.', status: 'catalogue' },
  shown:    { name: 'Shown', rule: 'An enemy that is shown has its picture, its Health, and its moves on the map before you commit to the step.', status: 'new' },
  level:    { name: 'Level', rule: 'How hard an enemy is. “One level up” is one more than the place would give.', status: 'game' },
  name:     { name: 'Name', rule: 'Renown, as in the last playable (0 nobody, 9 a name on the road, 24 a name that travels ahead of you). It is not in the shared list of resources, so every use of it here could be struck or swapped.', status: 'game' },
  salve:    { name: 'Salve', rule: 'A pot heals 6 Health between fights. Carried in numbers, as in the last playable.', status: 'game' },
  good:     { name: 'Pack good', rule: 'A thing carried in numbers that is a card in your deck and is Used up when played. From the combat catalogue.', status: 'catalogue' },
  pool:     { name: 'Card pools', rule: 'As in the last playable. Spoils: mostly Common. Train: mostly Uncommon. Fine: Uncommon or Rare. Rare: Rare only. Curses: curse cards.', status: 'game' },
  law:      { name: 'The law of the place', rule: 'Owned by the catalogue of places. Entries here refer to a law by a tag, not by its text: peace (steel stays sheathed), sanctuary, curfew, quarantine, fast or famine, siege, darkness, silence, toll, lawless.', status: 'other' },
  burdens:  { name: 'Burdens', rule: 'Wound: mended by a leech or infirmary, about 6 coin. Debt: paid off for 8 coin wherever coin is counted, unless the entry names the creditor and the price. Dread: a lasting Dread stays until an entry lifts it. Other burdens named here (Scar, Irons, The Pox, Grave-Rot, Ill-Wished, Guilt, Shame, Weariness, Deep Wound) are the combat catalogue’s.', status: 'catalogue' },
};

// ---- the kinds of cost a way past an obstacle can carry. Every way past one obstacle must carry a different kind.
const COSTS = {
  body: 'Health', coin: 'Coin', nerve: 'Nerve', card: 'A card, tired or lost', patience: 'A follower’s patience', time: 'Time: a harder next fight',
  gear: 'Gear or goods', salve: 'Salve', name: 'Name', burden: 'A burden taken', mark: 'A mark or a brand', fight: 'A fight', luck: 'A risk at shown odds', sheet: 'Nothing, because of what you carry',
};

// ---- what an option may need. Every requirement in the catalogue is written in these keys, so a page can show why an option is closed.
const NEEDS = {
  attr:      'An attribute at this level or more: [id, n].',
  attrMax:   'An attribute at this level or less: [id, n].',
  slot:      'A gear slot that is filled: hand, off, body, feet, charm, pack.',
  slotEmpty: 'A gear slot that is empty.',
  item:      'A named thing carried: an id from THINGS.',
  itemTier:  'Any gear of this rarity or better.',
  follower:  'A follower: an id from FOLLOWERS, or any.',
  followers: 'At least this many followers.',
  alone:     'No follower at all.',
  room:      'Room for one more follower.',
  trait:     'A trait: an id from play/road/world.js, or one named in TRAITS here.',
  foul:      'A foul act: closed to the Oathbound, and it breaks Oaths.',
  hero:      'Who you began as.',
  burden:    'At least one burden of this kind: wound, debt, dread, or any.',
  burdens:   'At least n burdens of a kind: [id, n].',
  clean:     'No burden in the deck.',
  coin:      'At least this much coin.',
  coinMax:   'At most this much coin.',
  nerve:     'At least this much Nerve in hand.',
  hurt:      'Health at half or less.',
  whole:     'Health full.',
  salve:     'At least this many pots of salve.',
  name:      'Name at this level or more.',
  nameMax:   'Name at this level or less.',
  card:      'A named card in the deck.',
  cardType:  'At least n cards of a type in the deck: [type, n].',
  deckMin:   'A deck of at least this many cards.',
  deckMax:   'A deck of at most this many cards.',
  ambition:  'An ambition held: an id, or any.',
  law:       'The law of the place carries this tag.',
  did:       'What you did earlier in this place: broke, slew, yielded, wounded (took a Wound), bought (bought a fight off).',
  mark:      'A mark carried: an id from MARKS.',
  any:       'Any one of the listed requirements.',
};

// ---- things, followers, traits and marks the entries name
const THINGS = {
  rope: 'Rope and Irons (pack, in the game)', picks: 'Thief’s Picks (pack, in the game)', lantern: 'Horn Lantern (pack, in the game)', seal: 'Forged Seal (pack, in the game)',
  knuckle: 'Saint’s Knuckle (charm, in the game)', boots: 'Good Boots (feet, in the game)',
  shovel: 'Shovel (pack; picture exists)', key: 'Iron Key (pack; picture exists)', torch: 'Torch (pack; picture exists)', horn: 'Hunting Horn (pack; picture exists)', crowbar: 'Crowbar (pack; picture exists)', grapnel: 'Grapnel (pack; picture exists)',
  bell: 'Hand Bell (pack or charm; picture exists)', candle: 'Grave Candle (carried in numbers; picture exists)', cloak: 'Traveller’s Cloak (body, over armour; picture exists)', crossbow: 'Crossbow (off hand; picture exists)', bow: 'Longbow (hand; picture exists)',
  signet: 'Signet Ring (charm; picture exists)', deed: 'Deed (carried loose; picture exists)', poison: 'Poison (pack good; picture exists)', flask: 'Round Flask (pack good; picture exists)', censer: 'Censer (charm; picture exists)', beads: 'Prayer Beads (charm; picture exists)',
  salt: 'Salt (pack good, new)', baton: 'Herald’s Baton (pack, new)', letter: 'Letter of Passage (carried loose, new)',
};
const FOLLOWERS = {
  hound: 'The Hound (in the game; picture: hound-keeper)', foundling: 'The Foundling (in the game)', hired: 'Hired Blade (in the game; picture: hired-blade)', pilgrim: 'The Pilgrim (in the game; picture: pilgrim)',
  squire: 'The Squire (combat catalogue; picture: squire)', surgeon: 'The Barber-Surgeon (combat catalogue)', ox: 'The Ox (combat catalogue)', lightfingers: 'Light-Fingers (combat catalogue; picture: cutpurse)', herbwife: 'The Herb-Wife (combat catalogue; picture: herbwife)', bowgirl: 'The Poacher’s Daughter (combat catalogue)',
  torchbearer: 'The Torchbearer (new here; picture: torchbearer)', campfollower: 'The Camp Follower (new here; picture: camp-follower)', hedgepriest: 'The Hedge-Priest (new here; picture: hedge-priest)', knight: 'The Hedge Knight (new here, for three fights; picture: hedge-knight)', bride: 'The Grave-Bride (new here; picture: grave-bride)',
};
// the ways a card comes to be upgraded. `up` on an entry is one of these.
const UPGRADES = {
  chosen:   'You pick the card.',
  type:     'You pick, among cards of one type.',
  random:   'The game picks, sometimes within a type.',
  played:   'The card you have played most, in this fight, this stay, or this life.',
  earned:   'Set by how you fight the next fight.',
  slow:     'One card at a time over the rest of a stay.',
  fed:      'One card is destroyed to better another.',
  follower: 'A follower’s card.',
  left:     'A card left behind and collected later.',
  twice:    'A card bettered a second time.',
};
const TRAITS = {
  sineater:  { name: 'Sin-Eater', text: 'At any wake, burial, or deathbed you may take a lasting Dread for 9 coin. When you draw a Dread, draw another card.' },
  heirtoash: { name: 'Heir to Ash', text: 'The Dead do not act in the first round against you. Every price among the living is half as much again, and no follower has more than 2 Patience.' },
  bespoke:   { name: 'Bespoke', text: 'One attribute stands at 6. You hold no ambition. He collects at every fifth way out.' },
  campmark:  { name: 'Marked of the Camp', text: 'Branded by choice. Outcast places are a quarter cheaper, give one free door a stay, and never ambush you.' },
  unshriven: { name: 'Unshriven', text: 'No Dread can join your deck. No holy door opens to you.' },
  borrowed:  { name: 'On Borrowed Time', text: 'The first time in each place that you would die, you stand at 1 Health. Each time, your maximum Health is 2 less.' },
  hartslayer:{ name: 'Hart-Slayer', text: 'The gate fight of every wild place is two levels up. Every keep knows your name.' },
  lordsman:  { name: 'The Last Lord’s Man', text: 'Every hold gives you a free service and the loan of its armoury. A third of all coin you win is his.' },
  trucebreaker: { name: 'Truce-Breaker', text: 'No holy place opens a door to you. No enemy takes your yield.' },
};
const MARKS = {
  'alms-thief':     'Alms-Thief: holy doors cost 6 coin each and shrines will not serve you, until 28 coin is put in a box.',
  'hollow-hand':    'Known to the Hollow Hand: read by the chain The Token.',
  'dead-mans-steel':'Wearing a Dead Man’s Steel: read by the unknown That Is My Brother’s Sword, which comes for certain at your next hold or war place.',
  'bell-thief':     'Bell-Thief: read by the chain The Passing Bell.',
  'name-to-carry':  'A Name to Carry: read by the chain The Widow’s News.',
  'saw-too-much':   'Saw Too Much: the next Ambush you meet is the Assassin, one level up. Lifted by 15 coin paid to the right man at any town.',
  'on-her-list':    'On Her List: read by the chain The Poisoner’s List.',
  'wrecker':        'Wrecker: no ferryman, harbour reeve, or chandler serves you, and the Drowned are one level up.',
  'slavers-grudge': 'Slaver’s Grudge: the gate fight at your next outcast or water place is his guards.',
  'oath-robber':    'Oath-Robber: no Oath card is ever offered to you.',
  'sold':           'Sold: read by the chain The Sold Corpse.',
  'informer':       'Informer: at outcast places every price is half as much again, one door of three is shut, and no fight there can be bought off.',
  'turncoat':       'Turncoat: the gate fight at every war place is one level up, and no captain hires you or is hired by you.',
  'owed-a-turn':    'Owed a Turn: spend it at any fight step, before the fight: that fight takes the Term Beside Someone (12 Health, dealing 5). One use for each time the mark was earned.',
  'ill-gift':       'The Loaf: read by the chain The Curse Carried.',
  'buried-it':      'Buried at the Crossroads: read by the chain What You Buried at the Crossroads.',
  'carries-the-book': 'Carries the Book: read by the chain The Heretic and the Inquisitor. Any search finds it.',
  'the-glove':      'The Glove: read by the chain The Knight’s Unfinished Quarrel.',
  'heard-it-told':  'Heard It Told: read by the chain The Rumour.',
  'foretold':       'Foretold: read by the chain Three Things Foretold.',
  'ferrymans-coin': 'The Ferryman’s Coin: read by the chain of that name.',
  'helped-him':     'Helped Him: read by the chain The Sleeper Under the Hedge.',
  'robbed-him':     'Robbed Him: read by the chain The Sleeper Under the Hedge.',
};

// =====================================================================================================================
// THE PROCESS: how to write an entry that fits. Kept as data so the readable file can count what the catalogue uses.
// =====================================================================================================================

// what an entry is for. An entry that does none of these is cut.
const JOBS = [
  'Make the next fight different: heal or hurt, change the deck, put a Term on it, show it, move it.',
  'Make the character different: a trait, a follower, a card gone or gained, a slot filled or emptied, so that the life has a shape.',
  'Leave something hanging: a mark, a promise, a debt, a thing carried for somebody, so that a later place matters before you reach it.',
];

// the recipe, in the order to write in
const RECIPE = [
  ['Start from a want or a fear, not a noun.', 'Pick one thing on the sheet a player is short of or proud of: a Wound, a heavy purse, an empty off hand, a follower with one Patience left, a deck of nine. “A mill” is a noun. “The player is hungry and strong” is a start.'],
  ['Decide who is on the other side and what they want.', 'Nobody in this world wants to give the player a reward. The smith is owed, the widow wants a lie, the dead want passage, the garrison wants a body on the wall. Their want is the event; the reward is what they can spare.'],
  ['Pick a skeleton.', 'Use the list below. If the pool for this family already holds two entries on that skeleton, pick another: variety is counted in skeletons, never in nouns.'],
  ['Set the price in a currency the player would rather keep.', 'And never in the currency of the reward: coin for coin is a shop. Use the price list. The best prices are things that are not numbers: a slot, a follower’s Patience, a card, a later fight, a door that shuts.'],
  ['Add the line that reads the sheet.', 'One option that only opens, closes, or changes because of what the character carries. Use the hook list. An option open to everybody and an option closed to somebody, in the same entry, is the aim. A closed option is shown with its reason: the player should learn what the sheet could have done.'],
  ['Decide what is hidden.', 'Prices are shown in full. Gains and risks are shown as kinds. One fact stays behind the door, and the hint must point at its kind (“holy ground remembers”). A hidden cost with no hint is a trick played on the player, not a mystery.'],
  ['Say what it does to the next fight or the next place.', 'If the answer is nothing, give it a mark that a later entry reads, or cut it.'],
  ['Write the name, then the line, then the rules.', 'The name is what a carter would call it. The line is 14 words at most and does not explain. The rules use the game’s own sentences: “Lose 4 Health.” “A Wound joins your deck.” “Once in a fight.”'],
  ['Price it, then spoil the best option a little.', 'Put every option through the price list. If one option is better for every character, raise its price or give it a string. If one is worse for every character, cut it or make it the only one open to somebody.'],
  ['Tag it honestly.', 'Families, steps, depth, rarity. If it fits “any”, ask whether that is because it is about the sheet (good) or about nothing (rewrite). A Legendary is one of a kind and makes a stay memorable: a long life should meet one. A Mythic changes how the rest of the life is played, has a name people in the world would know, and carries a price that never stops being paid.'],
];

// the tests an entry has to pass before it goes in a pool
const TESTS = [
  'Would two different characters choose differently here? Name the two.',
  'Is there an option I would take rich and another I would take desperate?',
  'Does at least one option cost something that is not coin and not Health?',
  'Can the hint be understood with no number in it, and does it still tell me what kind of thing I am risking?',
  'If it is a challenge: what do I do on the second turn that depends on what happened on the first?',
  'If there is a roll: is it shown first, can I pay to move it, and can I walk away?',
  'Does anything here read the sheet in a way that is not “attribute 3 or more”?',
  'After it is over, is the next fight, the next place, or the character different? Which?',
  'Could the same rules text be pasted under a different name with nobody noticing? Then it is the same entry.',
  'Would the name and the line survive being read aloud with a straight face?',
];

// ---- skeletons: the mechanisms an entry can be built on. `sk` on every entry is one of these ids.
const SKELETONS = {
  'trade-catch':  ['A trade with a rider', 'You get what you paid for, and one more thing you did not ask for.'],
  'pawn':         ['A pledge', 'Give up the use of a thing for coin, passage, or trust. It can be had back, for a while, at a price.'],
  'loan':         ['Take now, owe later', 'The debt is a card, a mark, or a man who comes to the gate.'],
  'invest':       ['Pay now, gain later', 'If you live to collect, and if a condition holds. Vows and errands belong here.'],
  'convert':      ['One part of the sheet into another', 'A Wound into a Scar, a card into one great effect, Name into coin, teeth into silver.'],
  'sacrifice':    ['Gone for good, gained for good', 'A slot, a trait, a rarity of gear, a point of something.'],
  'lay-down':     ['A place to put a burden down', 'It always says where the burden goes: onto a follower, into a later fight, into the ground to be dug up.'],
  'pick-up':      ['A burden taken up by choice', 'For pay, or for a benefit that lasts as long as you carry it.'],
  'train-cost':   ['Learning paid in what you carry', 'Cards for a card, a slot for a skill, your voice for your wits.'],
  'deck-edit':    ['A card removed, copied, fixed in place, or changed', 'With a say for the other side in which card.'],
  'theft':        ['Take what is not yours', 'The price comes later, or comes as the kind of person you now are.'],
  'rite':         ['Do it properly and a rule changes', 'For one fight, for the stay, or for good.'],
  'dead-bargain': ['The dead want what only the living can do', 'They pay in what the living cannot get.'],
  'work':         ['Labour paid in kind', 'Food, a tool, knowledge of the road, standing, a changed next fight. Never plain coin.'],
  'ladder':       ['The same act at three depths', 'Each rung costs more and gives more, and you choose the rung before you start.'],
  'push':         ['Take one more', 'Each further thing raises a stated, growing price. No deck, no roll: only your own stopping point.'],
  'oracle':       ['Pay to know', 'The way out, the next roads, an enemy’s moves, what is behind a “?”, what is coming for you.'],
  'map-edit':     ['Change the map', 'Add a step, strike one out, turn a “?” face up, deal more roads.'],
  'next-fight':   ['Change a coming fight', 'Put a Term on it, weaken it, strengthen it for pay, bet on it, bring somebody to it.'],
  'law-bend':     ['Break, bend, buy off, or lean on the law of the place', 'The law is the one rule the player has been playing round all stay.'],
  'judge':        ['Decide between others', 'Both remember.'],
  'stranger':     ['Somebody in need or in the way', 'What you do is noted, and it returns.'],
  'recognised':   ['Something you carry is known here', 'A blade, a brand, a card, a face, a name, a follower.'],
  'follower':     ['A follower’s moment', 'They want something, are wanted by somebody, or can do what you cannot.'],
  'toll':         ['Something bars the way and takes one of several currencies', 'The standard obstacle.'],
  'scarcity':     ['Everybody pays; you choose in what', 'Weather, hunger, thirst, dark.'],
  'pursuit':      ['Something is behind you', 'Outrun it, hide, pay, or turn and face it on ground you chose.'],
  'impersonate':  ['Pass as what you are not', 'Because of what you wear or carry. The disguise has its own enemies.'],
  'temptation':   ['A great gain with a string that never slackens', 'Most Legendary and Mythic entries.'],
  'witness':      ['You saw it', 'Speaking, selling, and silence each have a price.'],
  'swap':         ['An exchange made half blind', 'A thing for a thing, a card for a card.'],
  'test':         ['A staged trial of one quality', 'A run of checks with a small stock of help to spend across them.'],
  'race':         ['Two tracks', 'A clock, with one action that builds for later and one that pays now.'],
  'haggle':       ['A scale to load', 'A deal, with likes and scorns and something on the scale that is not coin.'],
  'dig':          ['A known deck turned card by card', 'A venture, with one rule of its own.'],
  'stake':        ['Something you carry put at hazard', 'A wager where the stake is the interesting part.'],
  'placing':      ['Hands to posts', 'No roll at all.'],
  'finding-out':  ['Looks bought, then a commitment', 'An inquiry.'],
  'term':         ['A condition on a fight', 'How it begins, how it ends, what is forbidden, who else is there.'],
  'return':       ['A mark comes due', 'The second and later links of a chain.'],
  'reckoning':    ['The stay is counted', 'What you kept, broke, borrowed, and left in this place decides what is offered as you leave it. Partings.'],
  'spoils':       ['Choose among what the fallen leaves', 'One of several things, each with a string. Partings.'],
  'only-now':     ['A door that opens only now', 'Something the fight at the way out was standing on, or in front of. Partings.'],
  'gate-key':     ['Only what you carry opens it', 'The same find is worth more, or less, by the tool, the slot, or the trait you bring to it.'],
};

// ---- the ways the character sheet can open, close, or change an option. key: the NEEDS key that expresses it; reads: a tag on the entry.
const HOOKS = [
  { id: 'attr',       part: 'Attributes', key: 'attr',      how: 'An attribute at a level opens an option nobody else sees as open.', eg: 'Might 4 lifts the milestone.' },
  { id: 'attrLow',    part: 'Attributes', key: 'attrMax',   how: 'An attribute at or under a level opens one: the weak, the unnoticed, the unlettered.', eg: 'Might 1: the press finds you unfit, and the men at the fire make room.' },
  { id: 'odds',       part: 'Attributes', reads: 'odds',    how: 'An attribute moves odds that are shown before the roll.', eg: 'Every check and most wagers.' },
  { id: 'waive',      part: 'Attributes', reads: 'waive',   how: 'An attribute waives a price that everybody else pays.', eg: 'Will 3: you carry the litter and do not catch it.' },
  { id: 'slot',       part: 'Gear',       key: 'slot',      how: 'A filled slot: the thing in it is wanted, pledged, blessed, or surrendered.', eg: 'The shrine wants your charm back.' },
  { id: 'slotEmpty',  part: 'Gear',       key: 'slotEmpty', how: 'An empty slot: room to carry, nothing to hold you down, something offered to the unarmed.', eg: 'An empty pack can carry the chest.' },
  { id: 'item',       part: 'Gear',       key: 'item',      how: 'A named tool does what no attribute can.', eg: 'A Shovel makes the grave free. Picks open the fourth choice.' },
  { id: 'itemTier',   part: 'Gear',       key: 'itemTier',  how: 'The quality of what you wear is seen.', eg: 'A harness worth looking at brings the drawbridge down.' },
  { id: 'weight',     part: 'Gear',       reads: 'weight',  how: 'What you wear weighs: on a climb, in water, on ice.', eg: 'Each rarity of body armour takes 15% off the ice.' },
  { id: 'gearCount',  part: 'Gear',       reads: 'gearCount', how: 'A price counted in pieces of gear.', eg: 'The beggars’ toll is 1 coin for each thing you wear.' },
  { id: 'gearState',  part: 'Gear',       reads: 'gearState', how: 'Gear with a history: Hot, Blessed, stolen, taken from the dead.', eg: 'The drowning stone weighs stolen gear one rarity lower.' },
  { id: 'follower',   part: 'Followers',  key: 'follower',  how: 'A follower can act or speak where you cannot.', eg: 'The Hound keeps the wolves off. The lightest of yours goes up the rotten stair.' },
  { id: 'followers',  part: 'Followers',  key: 'followers', how: 'Two or more followers make a different problem.', eg: 'Two of yours at each other’s throats.' },
  { id: 'alone',      part: 'Followers',  key: 'alone',     how: 'Some doors open only to one person.', eg: 'The anchoress speaks to nobody who brings company.' },
  { id: 'room',       part: 'Followers',  key: 'room',      how: 'Room for one more is a thing you either have or do not.', eg: 'Every offer to join.' },
  { id: 'patience',   part: 'Followers',  reads: 'patience', how: 'A follower’s Patience is a price.', eg: 'Make them break trail through the snow.' },
  { id: 'heads',      part: 'Followers',  reads: 'heads',   how: 'A price or a gain counted per head.', eg: 'Water at a dry well: 2 coin for you and for each of yours.' },
  { id: 'trait',      part: 'Traits',     key: 'trait',     how: 'A trait opens an option.', eg: 'The Sight reads the far side of the milestone.' },
  { id: 'foul',       part: 'Traits',     key: 'foul',      how: 'The Oathbound will not; and for anybody with Oath cards, doing it breaks them.', eg: 'Every theft.' },
  { id: 'traitPrice', part: 'Traits',     reads: 'traitPrice', how: 'A trait changes a price or an outcome that others get plain.', eg: 'Branded: the parish chooses you for the scapegoat.' },
  { id: 'hero',       part: 'Traits',     key: 'hero',      how: 'Who you began as.', eg: 'They want a midwife, and the Crone is one.' },
  { id: 'burden',     part: 'Burdens',    key: 'burden',    how: 'A burden carried opens an option, or brings the event on.', eg: 'The corpse sits up for those who carry Dread. Wolves follow a Wound.' },
  { id: 'burdens',    part: 'Burdens',    key: 'burdens',   how: 'Enough of one burden changes what is offered.', eg: 'Two Wounds: the leech who was pricing you reaches for the saw.' },
  { id: 'clean',      part: 'Burdens',    key: 'clean',     how: 'A deck with no burden in it is rare, and some things want exactly that.', eg: 'The still pool copies two cards for the clean.' },
  { id: 'burdenRisk', part: 'Burdens',    reads: 'burdenRisk', how: 'A burden makes a common option worse.', eg: 'A Wound will not pass the line of stakes.' },
  { id: 'coin',       part: 'Resources',  key: 'coin',      how: 'A full purse is seen, and is a way in.', eg: 'Beggars hear a full purse, and a full purse can buy what they see.' },
  { id: 'coinMax',    part: 'Resources',  key: 'coinMax',   how: 'An empty purse opens what money shuts.', eg: 'With 3 coin or less the beggars share with you.' },
  { id: 'purse',      part: 'Resources',  reads: 'purse',   how: 'A price that is a share of what you carry.', eg: 'A tenth of your coin at the chain.' },
  { id: 'nerve',      part: 'Resources',  key: 'nerve',     how: 'Nerve in hand, to be spent here and missed in the fight.', eg: 'Steel yourself past the dead on the road.' },
  { id: 'hurt',       part: 'Resources',  key: 'hurt',      how: 'Health at half or less: pity, contempt, and the leech’s interest.', eg: 'The leech offers a price for you in advance.' },
  { id: 'whole',      part: 'Resources',  key: 'whole',     how: 'Health full: you have blood to spare.', eg: 'Only the whole may give at the altar.' },
  { id: 'salve',      part: 'Resources',  key: 'salve',     how: 'Goods in the pack, spent on somebody else.', eg: 'A pot of salve buys what coin cannot.' },
  { id: 'name',       part: 'Resources',  key: 'name',      how: 'A name that has travelled ahead of you.', eg: 'The drawbridge comes down for Name 5.' },
  { id: 'nameMax',    part: 'Resources',  key: 'nameMax',   how: 'Being nobody in particular.', eg: 'You go in with the labourers.' },
  { id: 'card',       part: 'The deck',   key: 'card',      how: 'A named card is known for what it is.', eg: 'Gamblers know a set of Knucklebones.' },
  { id: 'cardType',   part: 'The deck',   key: 'cardType',  how: 'What the deck is made of is what you are.', eg: 'Three curses and the witchfinder’s dog growls.' },
  { id: 'deckSize',   part: 'The deck',   key: ['deckMin', 'deckMax'], how: 'A thin deck or a thick one.', eg: 'The hermit will take three cards off a deck of sixteen.' },
  { id: 'oaths',      part: 'The deck',   reads: 'oaths',   how: 'Oath cards are at stake whenever an option is foul.', eg: 'Hire the poisoner, and every Oath breaks.' },
  { id: 'deckPay',    part: 'The deck',   reads: 'deckPay', how: 'A card is the price: tired, lost, hung on a tree, bottled.', eg: 'The fencing-master’s fee is two of your three.' },
  { id: 'ambition',   part: 'The life',   key: 'ambition',  how: 'What you have set your heart on is known, wanted, or for sale.', eg: 'A clerk sells a lead; the Gentleman takes the whole of it.' },
  { id: 'law',        part: 'The life',   reads: 'law',     how: 'The law of the place changes what an entry does.', eg: 'Under a peace the fight is fists: Steel Stays Sheathed.' },
  { id: 'did',        part: 'The life',   key: 'did',       how: 'What you did at the last fight here: broke, slew, yielded, took a Wound.', eg: 'The one who ran sends a boy with terms.' },
  { id: 'mark',       part: 'The life',   key: 'mark',      how: 'A mark from an earlier place.', eg: 'Every chain.' },
  { id: 'lastLife',   part: 'The life',   reads: 'lastLife', how: 'What the life before this one left behind.', eg: 'The cards on the oak are the ones you once removed.' },
];

// ---- ways to bend a mechanic that the player has seen before
const TWISTS = [
  ['The price is paid later', 'The sutler takes your next spoils. The alms come due at the next shrine.'],
  ['The price is paid by somebody else', 'A follower stands surety. The lower houses drown when you open the sluice.'],
  ['The other side chooses part of it', 'You lay three cards down; he takes two. The pool copies a burden of its own choosing.'],
  ['The option is better the worse off you are', 'The dead-cart stops for whoever looks near enough dead. The press waves a wounded man on.'],
  ['The reward is a rule, not a number', 'No fight here can be an Ambush. This card is always in your opening hand.'],
  ['The same thing is worth more somewhere else', 'Salt, bread, and a tally stick are coin under a siege and nothing elsewhere.'],
  ['The scale is hidden but never changes', 'The well gives by weight, the same in every life, so it can be learned.'],
  ['It reaches across lives', 'A will. A debt to the dead. The oak that holds what you threw away.'],
  ['The safe option always works and binds you', 'Promise the crowd anything: it holds, and you carry A Promise.'],
  ['You are on the other side of the table', 'You sell the relic and two abbeys bid. You are the hostage’s price.'],
  ['The thing you are stealing slows you down', 'Three sacks in the pile and the Watch needs no warning.'],
  ['It turns a door into a fight’s Term', 'The smith’s errand, the tax cart, the bet on your own round.'],
  ['It costs a step', 'The anchoress’s errand is done in place of a door somewhere else.'],
  ['What you know can be sold, and selling it ends the story badly', 'The whisper-broker pays 9 coin a mark.'],
  ['A disguise has its own enemies', 'The dead man’s colours pass one army and enrage the other.'],
  ['The burden is the benefit', 'Irons worn by choice. The leper’s bearer nobody will stand near.'],
];

// ---- currencies: what an option can cost and what it can give, with a working rate against coin. Guesses, for comparing options only.
const PRICES = [
  ['1 Health, away from a bed', '1 coin', 'An inn sells 13 Health for 3 coin, so Health is cheap in town and dear on the road. Price road Health at 1.'],
  ['1 point of maximum Health', '5 coin', 'For good. The usual price of anything quick and thorough.'],
  ['1 Nerve in hand', '4 coin', 'The pool is 2 to 5 and it is also a redraw in a fight.'],
  ['1 more Nerve held', '10 coin', 'The abbot sells it for that in the last playable.'],
  ['1 point of an attribute', '14 coin', 'The last playable sells it for 7 or for 3 Health. That is too cheap once attributes open doors, so it is priced double here.'],
  ['1 Name', '3 coin', 'Until something reads Name, it is worth nothing; price it by what it opens.'],
  ['A Wound', '8 coin', '6 to mend, and the fights it sits dead in your hand.'],
  ['A Debt', '9 coin', '8 to pay, and it draws a collector.'],
  ['A lasting Dread', '8 coin', 'No standard cure, so a little dearer than it looks.'],
  ['A Common card', '4 coin', ''], ['An Uncommon card', '9 coin', ''], ['A Rare card', '20 coin', ''],
  ['A card removed', '9 coin', 'The leech’s price. Worth more in a thin deck.'],
  ['A card upgraded', '7 coin', 'A guess until upgrades exist. Your choice of card is worth 7; a random card 4; the card you play most, 8.'],
  ['Common gear', '8 coin', ''], ['Uncommon gear', '18 coin', ''], ['Rare gear', '40 coin', ''],
  ['A pot of salve', '3 coin', '6 Health, when you choose.'],
  ['Delay 1', '7 coin', 'One level on the next enemy: about 8 Health more to cut through and 2 more on each blow.'],
  ['1 Patience', '4 coin', 'A third of a follower.'],
  ['A card tired for one fight', '2 coin', 'More if the deck is thin or the card is the plan.'],
  ['A slot emptied', 'the gear, and 5 coin', 'The fights fought without it.'],
  ['An enemy shown', '3 coin', 'Knowing is worth little alone and a great deal with a door that prepares for it.'],
  ['A mark, ill', '6 to 15 coin', 'By what comes due.'],
  ['A door shut for good', '10 coin and up', 'Sanctuary, shrines, smiths, ferrymen. The dearest currency, to be used seldom.'],
];
const GAINS = [
  'Health now; Health after every fight here; maximum Health', 'Nerve now; Nerve held', 'An attribute', 'Name', 'A card of a pool; a card of your choosing; a card copied; a card fixed in the opening hand',
  'A card upgraded: chosen, random, of a type, or the one you play most; a follower’s card upgraded', 'A card removed; a burden lifted; a burden changed into a better one', 'Gear; gear improved for good; gear blessed for a place; a pack good', 'A follower; a follower improved; a follower for one place who needs no room',
  'A trait', 'An enemy shown; a “?” turned up; the roads shown; a mark named', 'A step added; a step struck out; more roads dealt', 'A Term on a coming fight that helps; a Term taken off',
  'A rule for the stay (no Ambush, free doors, prices down)', 'A mark that is a favour', 'Time: something following you put off', 'Something for the next life',
];

// ---- seeds by family: who is on the other side, what they are short of, what they pay in. For starting an entry at step 2 of the recipe.
const SEEDS = {
  town:    { who: 'Factors, clerks, guildsmen, the Watch, the moneylender and his bruiser, cutpurses, a magistrate', short: 'Trust, witnesses, somebody from outside who can be blamed', pays: 'Paper: letters, deeds, pardons, debts. Introductions. Bread.', turns: 'Everything is recorded, so everything can be forged, bought, or held against you.' },
  hold:    { who: 'A castellan, a sergeant, bored men-at-arms, a gaoler, a quartermaster, hostages', short: 'Bodies for the wall, news of the road, somebody to send where they will not go', pays: 'Loans of steel, drill, safe conduct, a look from the wall.', turns: 'Everything is counted in and counted out. Rank opens doors and service closes them.' },
  holy:    { who: 'An abbess, a sexton, an anchoress, relic-mongers, the scourged, pilgrims who have stopped', short: 'Faith, labour, relics, somebody clean enough to carry a thing', pays: 'Burdens lifted, cards laid down, blessings that last one place, sanctuary.', turns: 'It remembers. What is done on holy ground is paid for at the next holy ground.' },
  wild:    { who: 'Charcoal-burners, a herb-wife, a wildman, outlaws, a hermit, hunters, things that are not people', short: 'Iron, salt, news, another pair of hands for three nights', pays: 'Food, hides, herbs, a trail walked out, the knowledge of a path.', turns: 'Coin is worth little. Weather and hunger are parties to every bargain.' },
  ruin:    { who: 'Squatters, grave-robbers, the dead who stayed, an antiquary with a spade', short: 'The living, to do what the dead cannot: carry, bury, finish', pays: 'Old gold, old cards, old oaths, and Dread.', turns: 'Everything here was somebody’s. Taking is easy and is noticed by what is under it.' },
  war:     { who: 'Sutlers, surgeons, deserters, heralds, provosts, men on ransom, the unburied', short: 'Hands, linen, shot for the engines, anybody who will go first', pays: 'Shares in a sack, dead men’s gear, a place in the line.', turns: 'Two sides, and each event should ask which. Loot is plentiful and heavy.' },
  under:   { who: 'Miners, a torch-boy, an ossuary clerk, things that knock', short: 'Light, timber, air, a body small enough for the gap', pays: 'Ore, lamps, the way through, warnings.', turns: 'Dark and weight. What you carry is what you can lose; what you wear is what holds you back.' },
  water:   { who: 'A ferryman, salt-rakers, a fishwife with sons, wreckers, the drowned', short: 'Strong backs, cargo, a coin for the crossing', pays: 'Passage, salt, salvage, credit.', turns: 'The crossing is the point. Somebody always controls it, and the tide is a clock.' },
  uncanny: { who: 'A witch, a pool, a ring of stones, a gentleman with clean boots, a light on the mere', short: 'Names, years, shadows, a thing carried over a threshold', pays: 'Exactly what was asked for.', turns: 'It keeps its word to the letter. Prices are parts of the sheet no shop would take.' },
  outcast: { who: 'Lepers, a beggar king, a fence, a slaver, a sin-eater, a plague-doctor, outlaws at home', short: 'Anybody who will touch them, stand near them, or carry for them', pays: 'A welcome, stolen goods cheap, burdens bought and sold.', turns: 'The rules of every other place run backwards here: a Brand is a welcome, a Wound is trade.' },
};

// ---- mistakes
const MISTAKES = [
  ['The fight in other words', 'Two tracks that are Health, options that are attacks and blocks. If the best play is “do the most each turn”, it is a fight. A challenge needs an action that builds, an action that pays, and a reason to switch.'],
  ['One click, one roll', 'A check with nothing to decide but whether to try. Give it stages, a stock of help to spend across them, and a prize at each stage that tempts the player to stop.'],
  ['The free lunch and the dominated option', 'An option that every character takes, or one that none does. Both are text nobody reads twice.'],
  ['The gotcha', 'A hidden cost that the hint did not point at. Hide a fact; never hide a kind.'],
  ['The noun swap', 'The same +3 under a new name. Twenty of those are one entry.'],
  ['Coin for coin', 'Pay coin, win coin. Unless the stake is the story, it is a shop with a delay.'],
  ['The dead key', 'A requirement nobody will have, or everybody will. Attribute gates sit at 3 (a third of characters) and 4 (the specialist), never at 2 or 6.'],
  ['The event that is nothing without its key', 'An entry whose only good option is closed to most. Either it appears only for those who hold the key, or it is still an event without it.'],
  ['The step that only takes', 'A “?” where every option is a loss is an obstacle. Put it on the road and say so, or give it one option worth wanting.'],
  ['The skipped fight', 'Fights are the game. An entry may move one, change it, show it, or price it. It may remove one only at Uncommon or above, and only for something the player will miss in the next fight.'],
  ['The flood of burdens', 'One burden to an entry unless the burdens are the subject. A hand of dead cards is no hand.'],
  ['The mark that never returns', 'A promise the game does not keep. Every mark names what reads it, and the reader must exist.'],
  ['The paragraph', 'If the situation needs more than two short sentences, the mechanism is doing no work. Cut the prose until the rule shows.'],
  ['The joke', 'Dry is welcome; a wink is not. Nothing modern, nothing that knows it is in a game.'],
  ['The even chance nobody was told about', 'Chance appears as shown odds or as a known deck. “Sometimes” is not a rule.'],
  ['The number that is the reward', 'Coin and Health again. Ask what rule, slot, card, follower, or door could be the reward instead.'],
  ['The closed option that is not shown', 'An option the character cannot take should be seen, greyed, with its reason. That is how a player learns what Presence is for.'],
  ['The place-shaped hole', 'An entry tagged “any” that mentions a mill. If it names a thing, it belongs to the families that have that thing.'],
];

// ---- one entry written from nothing, step by step
const EXAMPLE = {
  title: 'A worked example: Have It Set',
  steps: [
    'Want or fear: the player has two Wounds and 9 coin, and is two steps from the way out. A leech would take 12.',
    'The other side: a herb-wife who sets bones for cottars and cattle. She is not short of patients; she is short of time. She wants to be done with you.',
    'Skeleton: convert (one part of the sheet into another), since a leech step is already a plain price.',
    'Price: not coin, or not only. Fast work sets crooked: maximum Health, for good. Coin buys care.',
    'The sheet: the price is per Wound, so the entry is a different offer at one Wound and at three. A Deep Wound she will not touch.',
    'Hidden: what she says when she refuses a Deep Wound, which is where to go. The hint says “crooked, unless you pay for straight”.',
    'Next fight: every Wound out of the deck now. That is the whole point, and it is why the player takes it two steps from the way out.',
    'Name, line, rules: “Have It Set”. “She sets bones for cottars and cattle. The method is the same.” Rules: every Wound leaves; each one, 6 coin or 1 maximum Health.',
    'Price check: a Wound is 8 coin; 1 maximum Health is 5. So crooked is the bargain for the poor and straight is the bargain for anybody planning a long life. Neither dominates.',
    'Tags: wild, hamlet, war; a door; any depth; Common.',
  ],
};

// ---- how a place should draw from this file
const PLACING = [
  'A place’s pool is every entry whose `fits` holds its family or “any”, whose `step` holds the step being filled, and whose `depth` allows it. Entry-level `needs` then remove what this character cannot meet.',
  'Three doors should never be three of one skeleton. Deal one that trades, one that risks, and one that reads the sheet; when the pool allows, one of the three should speak to the law of the place.',
  'Weight by rarity, when a place draws: about 58 Common, 27 Uncommon, 10 Rare, 4 Legendary, and 1 Mythic in a hundred. No more than one Legendary in a stay. A Mythic comes at most once in a life, and one that has been met does not come again for five lives.',
  'An entry seen in this life does not return in it, except those that are places to come back to (pledge-houses, barrow stones, the foundling wheel).',
  'A “?” draws from the unknown pool, from challenges, and from the due links of chains. A due link takes the first “?” or road it fits.',
  'A fight step draws a Term about one time in three, the way out one time in two, the gate one time in four. The Term is shown on the map with the enemy.',
  'Every place ends with a parting, after the fight at the way out. It is drawn from the partings that fit the family, and its kind is hinted on the way-out step from the start, so that the stay has something to be played towards.',
  'Obstacles belong to the road. One road in three has one, shown on the road card as a kind (“water”, “a toll”, “weather”) so the choice of road is a choice of price.',
];

// =====================================================================================================================
// THE ENTRIES
// Every entry: id, group, name, line (14 words at most), hint (kinds of gain and risk, no numbers), how (see HOW), sk (see SKELETONS),
// tier (0 Common, 1 Uncommon, 2 Rare, 3 Mythic), fits (families, or any), step, depth. who / art: a picture in art/manifest.json.
// needs on an entry: it appears only for a character who meets it. needs on an option: the option is shown closed, with the reason.
// reads: hooks on the sheet that the text uses without their being requirements (see HOOKS). best: one of the tenth to build first.
// Prices are shown to the player in full. Gains, risks and everything under `hidden` are shown as kinds until the thing is done.
// =====================================================================================================================
const ENTRIES = [];
const make = (group, base) => e => { const x = Object.assign({ group, tier: 0, depth: 'any' }, base, e); ENTRIES.push(x); return x; };
const door = make('door', { step: ['door'], how: 'choice' });
const unknown = make('unknown', { step: ['unknown'], how: 'choice' });
const obstacle = make('obstacle', { step: ['road'], how: 'choice', sk: 'toll' });
const challenge = make('challenge', { step: ['door', 'unknown'] });
const term = make('term', { step: ['fight'], how: 'fight', sk: 'term' });
// an option: its label, what it costs up front, what comes of it, and what it needs
const o = (label, pay, out, needs) => { const x = { label, out }; if (pay) x.pay = pay; if (needs) x.needs = needs; return x; };
// a way past an obstacle: cost names the kind of thing it costs (body, coin, nerve, card, patience, time, gear, name, burden, goods, mark, none)
// a way past an obstacle: label, the kind of cost (an id from COSTS), the price in full, what follows, what it needs
const w = (label, cost, pay, out, needs) => { const x = { label, cost, out }; if (pay) x.pay = pay; if (needs) x.needs = needs; return x; };
const parting = make('parting', { step: ['wayout'], how: 'choice', sk: 'spoils' });

// ---------------------------------------------------------------------------------------------------------------------
// DOORS. One of three at a place to go; taking one closes the other two.
// ask: what is asked before anything is given. out, or options: the full rules. hidden: what is not shown until you are inside.
// ---------------------------------------------------------------------------------------------------------------------

// ---- trades with a catch
door({ id: 'pledge-house', name: 'The Pledge-House', tier: 1, fits: ['town', 'outcast'], sk: 'pawn', how: 'price', who: 'bruiser', needs: { any: [{ slot: 'hand' }, { slot: 'off' }, { slot: 'body' }, { slot: 'charm' }] },
  line: 'He lends on anything. He has a shelf of wedding rings.',
  hint: 'Coin now. Something of yours stays on his shelf.',
  ask: 'Leave one piece of gear with him.',
  out: 'He pays two thirds of its price at once, and the slot stands empty. At any pledge-house in a later town you may buy it back for its full price. After three places he sells it.',
  hidden: 'He holds one unredeemed pledge already: a piece of Uncommon gear, yours for half its price, shown only once you have pledged something yourself.' });

door({ id: 'relic-monger', name: 'The Relic-Monger', fits: ['holy', 'town'], sk: 'finding-out', how: 'inquiry', who: 'relic-thief', art: 'finger-bone', reads: ['gearState'],
  line: 'Three fingers of the same saint. He had large hands, it seems.',
  hint: 'One true relic among false ones. Coin at risk.',
  ask: '12 coin buys one of three wrapped relics.',
  out: 'One is true: an Uncommon charm. Two are pig bone, worth 2 coin each. You have the looks of an inquiry; a look unwraps one. A further look costs 3 coin.',
  hidden: 'If your charm slot already holds a relic he will not sell to you at all. He offers 20 coin for yours, and it is on his tray at the next holy place, as one of three.' });

door({ id: 'smith-who-is-owed', name: 'The Smith Who Is Owed', fits: ['town', 'hold'], sk: 'next-fight', tier: 1, who: 'smith', best: true,
  line: 'He does not want your coin. He wants his apprentice back, breathing.',
  hint: 'Better steel, paid for with a harder kind of fight.',
  options: [
    o('Take the errand', null, 'The next fight in this place takes the Term Alive: the enemy must break, not die. Keep it, and he reworks the weapon in your hand slot: its attack number is 1 more, for good. Kill the boy and no smith serves you in this place or the next.'),
    o('Pay him and skip the errand', '14 coin', 'The same work, and no Term.', { slot: 'hand' }),
  ],
  hidden: 'With an empty hand slot he gives you a Notched Sword at once and calls it a loan against the errand. Nobody has ever brought one back.' });

door({ id: 'three-phials', name: 'Three Phials', fits: ['town', 'outcast', 'war'], sk: 'finding-out', how: 'inquiry', who: 'plague-doctor', art: 'potion',
  line: 'One mends, one kills, one is strong drink. He has lost the labels.',
  hint: 'A draught for the pack. You may not know which.',
  ask: '6 coin a phial. Three on the table.',
  out: 'Each is a pack good, Used up when played. The cordial: heal 10. The bane: your next attack this fight also gives 6 Hex. The spirits: gain 1 Nerve, and discard a card from your hand at random. You have the looks of an inquiry; a herb-wife in your company names all three. Tasting one costs 2 Health and names it.',
  hidden: 'He buys back any phial you can name, for 4 coin. He would like to know as well.' });

door({ id: 'what-you-can-spare', name: 'What You Can Spare', fits: ['town', 'outcast', 'war'], sk: 'convert', how: 'price',
  line: 'Teeth for the rich, hair for the wigmaker, blood for the leech.',
  hint: 'Coin for parts of you. They do not grow back.',
  options: [
    o('Teeth', null, '+8 coin. Your maximum Health is 1 less.'),
    o('A pint of blood', null, '+5 coin. Lose 4 Health.', { whole: true }),
    o('Your hair, and what went with it', null, '+10 coin. 1 less Presence until the way out of the next place.', { attr: ['presence', 3] }),
  ],
  hidden: 'Sell teeth a second time in one life and it shows when you speak: 1 less Presence, for good.' });

door({ id: 'fishwifes-credit', name: 'The Fishwife’s Credit', fits: ['water'], sk: 'loan', how: 'price',
  line: 'She gives credit to anyone. She has six sons.',
  hint: 'Food and gear without coin. A Debt that knows where you are.',
  out: 'Take up to three: smoked eel (heal 7, eaten between fights), a pot of salve, Rope and Irons, a Horn Lantern. Each one is a Debt in your deck. A Debt to her is paid at any water place for 6 coin.',
  hidden: 'Leave a second water place with her Debt unpaid and the sons are the fight at its gate, one level up.' });

door({ id: 'buyer-of-bad-things', name: 'A Buyer of Bad Things', fits: ['outcast', 'uncanny'], sk: 'lay-down', how: 'price', tier: 1, who: 'cult-acolyte', depth: 'mid',
  line: 'He pays for what others pay to be rid of.',
  hint: 'Coin for your burdens. He does not say what they are for.',
  out: 'He buys a lasting Dread for 6 coin, a curse card for 10 coin, and 2 Name for 12 coin. Each leaves you for good.',
  hidden: 'Sell him three things in one life, in any places, and you carry the mark Known to the Hollow Hand. It opens one door later and shuts another.' });

door({ id: 'sutlers-wagon', name: 'The Sutler’s Wagon', fits: ['war'], sk: 'loan', how: 'price', who: 'camp-follower', reads: ['patience'],
  line: 'Half now. The rest when somebody else has finished bleeding.',
  hint: 'Goods at half price. Your next spoils are spoken for.',
  out: 'Any one piece of Common or Uncommon gear, or three pots of salve, at half price. The coin from your next fight is hers, all of it. Cards and gear from that fight are still yours.',
  hidden: 'If your next fight pays no coin (you yield, or buy it off) she takes the goods back, and each follower loses 1 Patience: they had been promised a share.' });

door({ id: 'night-counter', name: 'The Night Counter', fits: ['outcast', 'town'], sk: 'trade-catch', how: 'price', tier: 1, depth: 'mid', reads: ['gearState'],
  line: 'Everything here belonged to somebody. That is what makes it cheap.',
  hint: 'Fine gear at a low price. It is known in the keeps.',
  out: 'One piece of Rare gear and two of Uncommon, at half price. Each is Hot: at the gate of the next hold or walled town, the fight takes the Term Seized (yield or break, and the Hot thing is forfeit).',
  hidden: 'A Forged Seal in your pack writes it a history for 4 coin, and it is Hot no longer.' });

door({ id: 'slavers-line', name: 'The Slaver’s Line', fits: ['outcast', 'water', 'war'], sk: 'follower', tier: 1, who: 'slaver', reads: ['patience', 'oaths'],
  line: 'Nine men on one chain. He will discuss any of them.',
  hint: 'Somebody to follow you, or coin for somebody who does.',
  options: [
    o('Buy the big one free', '16 coin', 'The Ox follows you and takes no wage. He will not go near a slaver again: at outcast places his card sits out.', { room: true }),
    o('Sell him one of yours', null, '+18 coin. That follower is gone. Every other follower loses 1 Patience, and every Oath in your deck breaks.', { follower: 'any', foul: true }),
    o('Ask the price of the whole chain', null, 'The next fight in this place is his guards, one level up, with the Term Beside Someone: the nine fight with you. Win, and one stays as a follower if you have room, and you gain 2 Name.', { attr: ['presence', 4] }),
  ],
  hidden: 'The key is on his belt. Thief’s Picks open a fourth choice: free them by night, for nothing and with no fight. You carry the mark Slaver’s Grudge.' });

// ---- training that costs something you carry
door({ id: 'fencing-masters-fee', name: 'The Fencing-Master’s Fee', fits: ['town', 'hold'], sk: 'train-cost', how: 'price', tier: 1, who: 'duelist', reads: ['deckPay'],
  line: 'He will not build on bad habits. He removes them first.',
  hint: 'A fine card. His fee is two of yours, and he chooses.',
  ask: 'Lay three cards from your deck before him. He takes the two of highest rarity, and they are gone for good.',
  out: 'Choose one of three cards from the fine pool (Uncommon or Rare).',
  hidden: 'Lay down three cards of one rarity and he respects the gesture: you choose which two go, and he upgrades the third before he hands it back.', up: 'chosen' });

door({ id: 'drill-until-you-drop', name: 'Drill Until You Drop', fits: ['hold', 'war'], sk: 'train-cost', who: 'sergeant', reads: ['burdenRisk'],
  line: 'The sergeant has buried better men than you. He says so often.',
  hint: 'One kind of card made better. You will not be fresh for the next fight.', up: 'type',
  options: [
    o('The spear line', null, 'Upgrade one attack card of your choice. A Weariness is in your deck for the next fight, and you have 1 less Effort in its first round.'),
    o('The sword ring', null, 'Upgrade one guard card of your choice. The same Weariness, the same short round.'),
    o('Either, and pay him to call it early', '8 coin', 'Upgrade one attack or one guard card. No Weariness; the first round is whole.'),
  ],
  hidden: 'With a Wound in your deck the drill opens it: lose 3 Health as well, whichever you chose.' });

door({ id: 'old-wound-teaches', name: 'The Old Wound Teaches', fits: ['war', 'hold', 'outcast'], sk: 'convert', tier: 1, who: 'deserter', needs: { burden: 'wound' }, best: true,
  line: 'He has carried his since the ford. He shows you how to stand.',
  hint: 'A Wound made into something useful. It never quite closes.',
  ask: 'One Wound in your deck.',
  out: 'It becomes a Scar: still a dead card, but in a round when it is in your hand you cannot take a Wound. Your maximum Health is 1 less.',
  hidden: 'He asks nothing. If you have salve he asks for a pot, and tells you which way the men who gave him his are marching: the enemy at the way out is shown, moves and all.' });

door({ id: 'scriptorium-silence', name: 'The Rule of Silence', fits: ['holy'], sk: 'train-cost', who: 'abbess', where: 'An abbey with a scriptorium.',
  line: 'You may read. You may not speak until you are past the gate.',
  hint: 'Learning. Your tongue is the fee.',
  out: 'Gain 1 Wits. Until the way out of this place you are under silence: no option that needs Presence or Name is open to you, no deal can be struck, and every follower’s card costs 1 more, since you cannot call to them.',
  hidden: 'Break the silence whenever you like and keep the Wits. The next two holy places shut every door to you.' });

door({ id: 'lesson-for-an-errand', name: 'A Lesson for an Errand', fits: ['wild', 'uncanny'], sk: 'invest', tier: 1, who: 'bog-witch', where: 'A marsh, a witch-wood, the last house of a hamlet.',
  line: 'She will teach you the word, if you carry it to somebody.',
  hint: 'A curse to learn. An errand comes with it.',
  out: 'Take one of three cards from the curses pool. A Promise joins your deck with it: end three fights with 8 or more Hex on the enemy. Kept, the Promise becomes a Rare card of your choosing. Still unkept when you have left three places, it becomes Ill-Wished, for good.',
  hidden: 'With The Sight she looks at you twice and asks no errand. The card is free; she wants to know what you see when you look at her, and telling her costs 1 Nerve.' });

door({ id: 'hound-keepers-yard', name: 'The Hound-Keeper’s Yard', fits: ['hold', 'town'], sk: 'follower', who: 'hound-keeper', reads: ['patience'],
  line: 'He likes dogs. He has no settled view on you.',
  hint: 'A better hound, or a first one.',
  options: [
    o('Leave the Hound with him a day', '5 coin', 'The Hound’s card is upgraded. He sits out your next fight.', { follower: 'hound' }),
    o('Buy a whelp', '12 coin', 'The Hound follows you.', { room: true }),
    o('Sell him the Hound', null, '+14 coin. No keeper will sell you another, here or anywhere: keepers talk.', { follower: 'hound' }),
  ],
  hidden: 'If the Hound’s Patience stands at 1, the keeper sees how he has been kept and takes him from you, for nothing.', up: 'follower' });

door({ id: 'learn-by-losing', name: 'Learn by Losing', fits: ['town', 'outcast', 'hold'], sk: 'ladder', who: 'bruiser',
  line: 'The pit keeper lets you spar. Sparring is his word for it.',
  hint: 'Lessons paid in bruises. You choose how many.',
  out: 'Stand one, two, or three rounds, chosen before you start; each costs 4 Health. One: the enemy at the way out is shown, moves and all. Two: also one guard card in your deck, picked at random, is upgraded: the one he hit you through. Three: also your maximum Health is 1 more.', up: 'random',
  hidden: 'Might 4 or more and you put him down in the second round. There is no third lesson, but the pit pays you 8 coin and remembers the name: 1 Name.' });

door({ id: 'widows-boy', name: 'The Widow’s Boy', fits: ['hold', 'town'], sk: 'invest', tier: 1, who: 'squire', needs: { room: true }, where: 'Also a hamlet under a keep.',
  line: 'Fourteen, fed on stories, and nobody left to stop him.',
  hint: 'A follower worth little now. Perhaps worth more.',
  out: 'The Squire follows you (1 Effort: gain 6 Guard, and your next attack this round costs 1 less). His mother gives 6 coin for his keep. This is the first link of the chain The Squire Grows.',
  hidden: 'He counts yields. Yield a fight while he follows you and he is gone in the night, with whatever is in your off hand.' });

door({ id: 'the-butts', name: 'The Butts', fits: ['hold', 'town'], sk: 'train-cost', tier: 1, who: 'crossbowman', art: 'crossbow',
  line: 'Any fool can span one. That is the whole point of it.',
  hint: 'A weapon that needs no skill. It needs a hand free.',
  ask: '10 coin, and your off-hand slot: whatever is in it is sold at a third of its price.',
  out: 'A Crossbow goes in the off hand. While you carry it, Loaded Bolt is in your deck: 1 Effort, deal 14, and Guard does not stop it. Might adds nothing. Once in a fight.',
  hidden: 'Finesse 3 or more and the serjeant shows you how to span it under cover: Loaded Bolt returns to your hand once, in the round after one in which you played no attack.' });

door({ id: 'unlearning', name: 'Unlearning', fits: ['holy', 'wild'], sk: 'deck-edit', who: 'hedge-priest', where: 'A hermitage.', reads: ['deckPay'],
  line: 'He asks what you would rather not know how to do.',
  hint: 'Cards put down for good. He takes his fee in hunger.',
  out: 'Remove one, two, or three cards from your deck. You fast with him: lose 3 Health for the first, 4 more for the second, 5 more for the third. A burden cannot be put down here.',
  hidden: 'Put down three attack cards at one sitting and he gives you his Prayer Beads (charm: your Nerve holds 1 more), since you plainly mean it.' });

door({ id: 'book-in-chains', name: 'The Book in Chains', fits: ['holy', 'ruin', 'under'], sk: 'dig', how: 'venture', tier: 2, art: 'chained-book', depth: 'mid',
  line: 'Chained to the desk. The desk is bolted to the floor.',
  hint: 'Forbidden learning, a leaf at a time. The book reads back.',
  out: 'A venture of 8 leaves. Two are curses (each: one of three cards from the curses pool), one is a gloss in the margin (upgrade one curse or trick card of your choice), one is 1 Wits, one is a true name (the enemy at the way out begins with 6 Hex), and three are Dread. The first Dread warns. The second ends the reading: you keep nothing, and a lasting Dread joins your deck. Will 3 shrugs off one Dread; a Saint’s Knuckle another.',
  hidden: 'There is a ninth leaf under the eighth, and it is blank. Turn all eight and you may write on it: one card in your deck is copied.', up: 'type' });

// ---- things to steal
door({ id: 'alms-box', name: 'The Alms Box', fits: ['holy'], sk: 'theft', reads: ['purse'],
  line: 'Oak, iron-bound, and nobody about. The saint above it is looking elsewhere.',
  hint: 'Coin that is not yours. How much you take decides who notices.',
  options: [
    o('Take what a beggar would', null, '+4 coin. Nobody counts so little.', { nameMax: 5, foul: true }),
    o('Empty it', null, '+14 coin. You carry the mark Alms-Thief: at every holy place each door costs you 6 coin to open and the shrine will not serve you, until you put 28 coin in a box.', { foul: true }),
    o('Put something in', '5 coin', 'The next holy door you open costs nothing. If you carry the mark Alms-Thief, 10 of its 28 is paid: the saint gives two for one to the penitent.'),
  ],
  hidden: 'The box is counted every evening by a brother who knows it to the farthing. Take the beggar’s share twice in one life and the second time he is waiting: the mark Alms-Thief, for 4 coin.' });

door({ id: 'tithe-barn', name: 'The Tithe Barn by Night', fits: ['town', 'hold'], sk: 'dig', how: 'venture', needs: { foul: true }, art: 'the-watch', reads: ['law'], where: 'Also a hamlet with a lord.',
  line: 'The lord’s tenth, stacked to the rafters. The lord is elsewhere.',
  hint: 'Coin by the sack. The Watch, and the weight of what you carry.',
  out: 'A venture of 10: sacks worth 5, 6, 7, and 9 coin, a side of bacon (heal 8), the tithe roll (12 coin at any hold; or burn it, for 2 Name in this place), The Watch three times, a Snare once. The second Watch ends it: lose what you gathered and 8 coin, and where the law is a peace you are Branded.',
  hidden: 'Sacks are heavy. With three or more in your pile, the first Watch does not warn.' });

door({ id: 'gaolers-ring', name: 'The Gaoler’s Ring', fits: ['hold', 'town'], sk: 'theft', how: 'check', tier: 1, who: 'gaoler', art: 'key',
  line: 'Nine keys on a ring, on a belt, on a man who drinks.',
  hint: 'A key that opens much. Three ways to it, and each costs in a different coin.',
  options: [
    o('Lift it', null, 'A Finesse check, odds shown. Thief’s Picks add 15%, and 1 Nerve adds 20%. Pass: the Iron Key is yours for this place and the next. Fail: a night in the cells: Delay 1, and an 8 coin fine.', { foul: true }),
    o('Drink him under his own table', '4 coin of strong ale', 'Certain. The key is yours for this place only, and a Weariness sits in your deck for the next fight.'),
    o('Ask for the loan of it', '6 coin', 'He lends it for this place, and counts it back in. Asked by a name he has heard, it costs nothing.', { any: [{ name: 6 }, { item: 'letter' }, { item: 'signet' }] }),
  ],
  hidden: 'The Iron Key needs no slot. It opens every Locked Gate and every option marked locked. One of the nine opens a cell with a man in it who is on no list. With the key lifted, not lent, you may let him out: the mark Owed a Turn.' });

door({ id: 'three-fresh-graves', name: 'Three Fresh Graves', fits: ['war', 'holy', 'outcast'], sk: 'theft', needs: { foul: true }, art: 'shovel', reads: ['traitPrice'],
  line: 'A soldier, a merchant, a child. The headboards are still wet.',
  hint: 'Grave goods. Each of the dead keeps something back for you.',
  ask: 'Dig one. A Shovel makes it free; without one, lose 4 Health.',
  out: 'The soldier: an Uncommon hand weapon, and the mark Wearing a Dead Man’s Steel. The merchant: 16 coin and a Debt, since his creditors bought his book. The child: a Tooth Charm (charm: your Nerve holds 1 more) and two lasting Dread.',
  hidden: 'The Barrow-touched are told by the ground which grave is shallow. They may dig two.' });

door({ id: 'mosaic-floor', name: 'The Mosaic Floor', fits: ['ruin'], sk: 'push', art: 'crowbar', where: 'A fallen hall, a dead city, a bath-house.',
  line: 'Gold tesserae, each the size of a tooth. Somebody has started already.',
  hint: 'Gold, piece by piece. The floor counts what you take.',
  out: 'Each tile is 4 coin. The first costs 1 Health in torn fingers, the next 2, then 3, and so on. Take as many as you like, one at a time. A Crowbar halves the Health lost, rounding up.',
  hidden: 'With the fifth tile the picture is past mending, and whatever it was a picture of minds: you are Barrow-touched.' });

door({ id: 'passing-bell', name: 'The Passing Bell', fits: ['holy'], sk: 'theft', tier: 2, art: 'bell', needs: { foul: true }, where: 'A parish church, a hamlet chapel.',
  line: 'Rung for the dying, so the dead know to come. Small enough to pocket.',
  hint: 'A thing the dead obey. A parish that will want it back.',
  out: 'The Hand Bell goes in your pack or charm slot. While you carry it, Passing Bell is in your deck: 0 Effort, the Dead do not act this round. Once in a fight. Rung at the living it does nothing.',
  hidden: 'Nobody in that parish can be rung for now. You carry the mark Bell-Thief: this is the first link of the chain The Passing Bell.' });

// ---- rites
door({ id: 'vigil-of-arms', name: 'The Vigil of Arms', tier: 1, fits: ['holy', 'hold'], sk: 'rite', needs: { slot: 'hand' }, reads: ['gearState'],
  line: 'A night on your knees with the blade on the altar.',
  hint: 'A blessing on your steel. No sleep, and no healing.',
  out: 'No healing is open to you until your next fight is done. Your hand weapon is Blessed until the way out of the next place: its attack number is 2 more against the Dead and the Bodiless, and attacks made with it cannot be Countered.',
  hidden: 'If a Foul card has been played with that blade since it was last blessed, the candle goes out: no blessing, and a lasting Dread.' });

door({ id: 'river-rite', name: 'The River Rite', fits: ['water', 'holy'], sk: 'lay-down', tier: 3, who: 'hedge-priest', depth: 'mid', reads: ['patience'],
  line: 'Under you go. Whoever comes up is somebody else’s problem.',
  hint: 'A new name. The old one drowns, with all that was owed to it.',
  out: 'Your Name becomes 0. Every mark on you is struck off, good and ill: grudges, favours, the Brand itself. Gain 1 Will. You come up with 1 Nerve and no more.',
  hidden: 'A Debt is not a mark: paper does not drown. And a follower whose Patience is 1 does not know the stranger who comes up, and leaves.' });

door({ id: 'handfast', name: 'Handfast', fits: ['holy', 'uncanny'], sk: 'rite', tier: 2, needs: { follower: 'any' }, reads: ['oaths'],
  line: 'Hands bound over the stone. Meant for marriages. It holds for less.',
  hint: 'A follower bound for good. Bound both ways.',
  out: 'Choose a follower. They take no wage, their Patience cannot fall, and their card is upgraded. If you ever sell them, leave them, or lose them, every Oath in your deck breaks and two lasting Dread join it.',
  hidden: 'The Hired Blade will not do it for less than 12 coin. The Foundling is too young: the priest refuses, and thinks less of you (holy doors here cost 2 coin more).', up: 'follower' });

door({ id: 'the-ashing', name: 'The Ashing', fits: ['holy'], sk: 'rite',
  line: 'A thumb of ash on the brow. It marks you as owning nothing.',
  hint: 'Healing, and a burden lifted. Coin will not stick to you here.',
  out: 'Heal 8, and one Dread leaves your deck. Until the way out of this place you can gain no coin: whatever you would be paid becomes Name, 1 for every 6 coin, rounding down.',
  hidden: 'The ash shows, and nobody robs a penitent. The next fight in this place is one level easier, and nothing here will take your purse for a yield.' });

door({ id: 'drowning-stone', name: 'The Drowning Stone', fits: ['uncanny', 'water', 'wild'], sk: 'sacrifice', tier: 2, needs: { any: [{ slot: 'hand' }, { slot: 'off' }, { slot: 'body' }, { slot: 'feet' }, { slot: 'charm' }, { slot: 'pack' }] }, best: true, reads: ['gearState'],
  line: 'A flat stone in black water. It takes weight, and gives some back.',
  hint: 'Leave something of worth. The dearer it is, the more is lifted.',
  ask: 'Leave one piece of gear on the stone. It sinks.',
  out: 'Common gear: one burden leaves your deck. Uncommon: every burden of one kind leaves. Rare: every burden leaves, and you gain 1 in an attribute of your choice.',
  hidden: 'It weighs what the thing cost you, not what it is worth. Gear you stole or took from the dead counts one rarity lower.' });

door({ id: 'swear-on-the-stones', name: 'Swear on the Stones', fits: ['uncanny', 'holy', 'hold'], sk: 'invest', tier: 2,
  line: 'Oaths made here are heard. By what, opinions differ.',
  hint: 'A vow to keep. A fine thing if kept, a foul one if not.',
  out: 'Choose one vow; A Promise joins your deck. Mercy: the next three enemies that would break, you let break. Poverty: take no coin from your next three fights. First Blood: play no guard card in the first round of your next three fights. Kept, the Promise becomes a Rare card of your choosing. Broken, it becomes Ill-Wished (when drawn, lose 2 Health), for good.',
  hidden: 'The Oathbound may swear two at once.' });

door({ id: 'scapegoat', name: 'The Scapegoat', fits: ['town', 'outcast'], sk: 'pick-up', tier: 1, reads: ['patience', 'traitPrice'], where: 'A parish in a bad year. Also a hamlet.',
  line: 'The parish needs its sins carried out past the boundary stone.',
  hint: 'Coin and care, for carrying a town’s guilt. Or cast a stone.',
  options: [
    o('Carry it yourself', null, '+18 coin, and heal to full. Two lasting Dread join your deck.'),
    o('Offer a follower', null, '+12 coin. The follower is driven out and gone. Lose 2 Name. Every other follower loses 1 Patience.', { follower: 'any', foul: true }),
    o('Throw the first stone at whoever they choose', null, 'Gain 1 Nerve, and nothing else. That is how it is meant to work.'),
  ],
  hidden: 'The Branded are chosen whether they offer or not. The coin is the same; the other two options are not there.' });

door({ id: 'sit-the-wake', name: 'Sit the Wake', fits: ['town', 'holy'], sk: 'rite', where: 'Also any hamlet.',
  line: 'Bread, ale, and a body on the table. Somebody must stay till dawn.',
  hint: 'Food and rest among mourners. The dead may have a word.',
  options: [
    o('Eat and drink with them', null, 'Heal 7.'),
    o('Keep the watch alone', null, 'Will 3 or more: gain 1 Nerve and 1 Name. Less: a Dread joins your deck for the next fight, and 1 Name all the same.'),
    o('Stay when the others sleep', null, 'The corpse sits up for those who carry Dread. It answers one question: the whole map of this place is shown, with what lies behind every “?”.', { burden: 'dread' }),
  ],
  hidden: 'The third choice is seen only by those who carry Dread. The others see two.' });

door({ id: 'confession', name: 'Confession', fits: ['holy'], sk: 'lay-down', who: 'abbess', reads: ['traitPrice', 'oaths', 'law'],
  line: 'She has heard worse. She will not say from whom.',
  hint: 'What you did, said aloud. It lifts what coin and leeches cannot.',
  options: [
    o('Confess what weighs on you', null, 'Every Guilt and Shame leaves your deck, and one Broken Oath is an Oath again. Penance: you have 1 less Effort in the first round of your next fight, and may play no Foul card in it.'),
    o('Confess what is known of you', null, 'One mark of your choice is struck out. Penance: A Promise joins your deck: reach the next holy place having taken no foul option on the way.', { mark: 'any' }),
    o('Confess somebody else', null, 'You tell her a thing you saw. She pays for it in her fashion: one door at this place is free. The mark Informer.', { foul: true }),
  ],
  hidden: 'She hears the Pact-bound through and then sends for somebody: the fight at this place’s way out is the Witchfinder, whatever it would have been. And she distrusts a clean conscience: with no burden and no mark, the law of the place is pressed on you first.' });

door({ id: 'sin-eater', name: 'The Sin-Eater', fits: ['outcast'], sk: 'pick-up', tier: 3, who: 'hedge-priest', best: true, where: 'Also the edge of any hamlet.',
  line: 'Bread and salt off a dead man’s chest. He eats, and it is his.',
  hint: 'A burden bought off cheap. Or a dead man’s burden, taken for pay.',
  options: [
    o('Have him eat yours', '4 coin', 'One Dread, Shame, or Guilt leaves your deck.', { burden: 'any' }),
    o('Eat for the dead man yourself', null, '+9 coin for each lasting Dread you take, up to three.'),
    o('Ask to be taught the trade', null, 'You are a Sin-Eater: a trait. At any wake, burial, or deathbed you may take a lasting Dread for 9 coin. When you draw a Dread, draw another card.', { attr: ['will', 4] }),
  ],
  hidden: 'He is dying of it. Learn the trade and you learn that as well: your maximum Health is 2 less.' });

// ---- bargains with the dead
door({ id: 'king-under-the-hill-lends', name: 'The King Under the Hill Lends', fits: ['ruin', 'under'], sk: 'loan', how: 'price', tier: 3, who: 'barrow-wight', reads: ['lastLife'],
  line: 'He has gold and no use for it. He has uses for you.',
  hint: 'Coin from the hoard. He lends at Dread.',
  out: 'Take 10, 20, or 30 coin. For each 10, a lasting Dread joins your deck. A Dread of his leaves only when 12 coin is laid on a barrow stone, at any ruin.',
  hidden: 'Die owing, and he collects: your next life begins with one lasting Dread for each unpaid. He is patient across lifetimes.' });

door({ id: 'ask-the-hanged', name: 'Ask the Hanged Man', fits: ['war', 'town', 'uncanny'], sk: 'oracle', how: 'price', tier: 1, who: 'lantern-ghost', where: 'Gallows hill, a crossroads gibbet.',
  line: 'Three days up. Still a great deal to say.',
  hint: 'True answers. Paid for at the foot of the tree, in blood.',
  out: 'Ask up to three questions: the first costs 3 Health, the second 5, the third 8. What waits at the way out: the enemy, its moves, and its Term are shown. Where it is buried: a cache is added to the next three doors of this place (14 coin and a card from the spoils pool). What follows me: every mark on you is named, with the place where it comes due.',
  hidden: 'Ask all three and he asks one back: will you cut me down? With a blade in your hand slot, do it and gain 1 Name. Leave him, and a Dread comes with you into the next fight.' });

door({ id: 'bride-who-waits', name: 'The Bride Who Waits', fits: ['ruin', 'holy', 'uncanny'], sk: 'dead-bargain', tier: 3, who: 'grave-bride', depth: 'mid', needs: { room: true }, reads: ['patience'],
  line: 'Dressed for a wedding sixty years gone. She asks if you brought it.',
  hint: 'A follower no living thing wants to face. She must be given a ring.',
  ask: 'A ring: whatever is in your charm slot, or a Signet Ring.',
  out: 'The Grave-Bride follows you. Her card: 1 Effort, the enemy gains 8 Fear; the Dead, who do not fear, lose 8 Health instead. While she follows you no living follower will join, and each one you have loses 1 Patience at every place.',
  hidden: 'She is waiting for one man. If the Revenant Knight is ever the enemy at a gate, she goes to him, and he does not fight.' });

door({ id: 'saints-loan', name: 'The Saint’s Loan', fits: ['holy', 'under'], sk: 'pawn', tier: 2, who: 'bone-saint', art: 'finger-bone',
  line: 'The bones are owed to the parish. The parish is twelve people now.',
  hint: 'A relic to carry for this place only. Or to keep, and answer for.',
  out: 'Carry the Saint’s Finger until the way out: your Nerve holds 2 more, and it needs no slot. Give it back there: 1 Name. Keep it: your Nerve holds 2 more for good, and Ill-Wished joins your deck (when drawn, lose 2 Health), which nothing removes while you hold the Finger.',
  hidden: 'Return it with an Oath in your deck and the sexton lets you kiss it first: gain 1 Nerve now, and at every holy gate after.' });

door({ id: 'follow-the-lantern', name: 'Follow the Lantern', fits: ['wild', 'uncanny', 'water'], sk: 'map-edit', tier: 2, who: 'lantern-ghost', where: 'Marsh, mere, salt flats at dusk.', reads: ['waive'],
  line: 'A light over the mere, patient as a hired guide.',
  hint: 'A place not on the map. The way there is not free.',
  out: 'A hidden step is added before the way out: the Drowned Hoard. Take one of 20 coin, an Uncommon charm, or a Rare card of three. The way there costs 3 Health of cold and a lasting Dread. Will 4: no Dread.',
  hidden: 'It leads the next traveller the same way, to you. If you carry the mark of any theft, the hoard is empty and the light is the Lantern Ghost: a fight, one level up.' });

door({ id: 'the-unburied', name: 'The Unburied', fits: ['war', 'ruin'], sk: 'dead-bargain', art: 'shovel',
  line: 'A season in the open. The crows have finished; the rest is yours.',
  hint: 'The dead want burying, and pay in their way. So does robbing them.',
  options: [
    o('Bury them', 'Delay 1; nothing with a Shovel', 'The next Wound you would take, you do not. 1 Name.'),
    o('Go through what is left', null, '+12 coin and a piece of Common gear. A lasting Dread.', { foul: true }),
    o('Take one name home', null, 'You carry the mark A Name to Carry: the first link of the chain The Widow’s News.'),
  ],
  hidden: 'One of them is not dead. Bury them and you find him: a Levy Spearman follows you for this place only, needing no room (1 Effort: deal 6 and gain 4 Guard).' });

door({ id: 'hollow-kings-seat', name: 'The Hollow King’s Seat', fits: ['ruin', 'under'], sk: 'temptation', tier: 4, who: 'hollow-king', depth: 'late', best: true, where: 'The innermost chamber of a great barrow, or a fallen hall with its throne standing.',
  line: 'Every barrow in the land faces this chair.',
  hint: 'A crown nobody living wants. The dead will know you. So will the living.',
  out: 'Sit, and you are Heir to Ash, for good. The Dead do not act in the first round of any fight with you, and no Dead card wakes in your ventures. Every Dread in your deck, and every one that joins it, becomes Tribute: 0 Effort, the enemy gains 4 Hex. The living see it on you: every price is half as much again, no shrine or leech will serve you, and no follower has more than 2 Patience.',
  hidden: 'He was the heir before you. He is the fight at the way out of the third place from here, whatever road you take, and he wants it back. Beat him and the chair is truly yours: the prices stay, and from then the Dead yield to you at half Health.' });

// ---- work that pays in something other than coin
door({ id: 'dig-for-the-parish', name: 'Dig for the Parish', fits: ['holy', 'outcast', 'war'], sk: 'work', art: 'shovel', reads: ['burdenRisk'],
  line: 'The sexton is dead too. The pits will not dig themselves.',
  hint: 'Hard work among the dead. It pays in tools, and in getting used to them.',
  options: [
    o('Dig one pit', '3 Health', 'You keep the Shovel (pack). One Dread leaves your deck: you have seen where it all ends, and it is only a hole.'),
    o('Dig all week', '6 Health, and Delay 1', 'The Shovel, a dead man’s Riding Boots (feet, Common), and every Dread leaves your deck. Any Dread you would take in this place afterwards, you do not: you are used to it now.'),
    o('Dig, and keep what turns up', '3 Health', 'The Shovel, and 9 coin in rings and buckles. No Dread leaves, and a lasting one joins it.', { foul: true }),
  ],
  hidden: 'With a Wound in your deck the pit gives you Grave-Rot, unless you bind it first with a pot of salve.' });

door({ id: 'carry-the-litter', name: 'Carry the Litter', fits: ['outcast'], sk: 'pick-up', tier: 1, who: 'plague-doctor', reads: ['waive'], where: 'A leper house, a plague village.',
  line: 'Nobody touches a leper’s bearer. That is the fee, and the wage.',
  hint: 'A sickness risked. For a while, nobody will stand near you.',
  out: 'The Pox joins your deck (when drawn, your first card that round costs 1 more) unless your Will is 3 or more. Until the way out of this place every living enemy begins with 6 Fear, and no fight here can be an Ambush: they see you coming and make room.',
  hidden: 'The leper dies on the road. What he leaves is yours by custom: his Hand Bell and clapper. Ring it at any gate, once, and the enemy there begins with 4 Fear.' });

door({ id: 'copy-letters', name: 'Copy Letters', tier: 1, fits: ['town', 'holy'], sk: 'work', needs: { attr: ['wits', 2] }, art: 'forged-seal',
  line: 'A clerk with a cut hand and a pile of other people’s business.',
  hint: 'Paid in paper that opens roads. And in what the letters say.',
  options: [
    o('A Letter of Passage', null, 'The next toll, checkpoint, or picket costs you nothing.'),
    o('The seal he will not miss', null, 'A Forged Seal, into the pack.', { slotEmpty: 'pack' }),
    o('Read as you copy', null, 'The three roads out of this place are shown now, with every hint uncovered.'),
  ],
  hidden: 'Wits 4: one of the letters concerns you. You learn where your nearest ill mark comes due, and for 5 coin you may write it a different ending, which strikes it off.' });

door({ id: 'wind-the-great-sling', name: 'Wind the Great Sling', fits: ['war'], sk: 'invest', where: 'A siege camp.',
  line: 'Forty men on the ropes of a trebuchet, and a gap where one fell.',
  hint: 'A share in the sack, if the wall comes down and you are there.',
  out: 'Lose 5 Health. You hold a Share in the Sack: win the fight at this place’s way out and take 15 coin more. Might 4: the master of engines notices, and shows you how weight is thrown: one attack card of your choice is upgraded.', up: 'type',
  hidden: 'The share is a tally stick, and before the wall falls it can be sold or staked as 8 coin. After, it is worth 15 or nothing.' });

door({ id: 'hangmans-assistant', name: 'The Hangman’s Assistant', fits: ['town', 'war', 'hold'], sk: 'witness', tier: 1, who: 'executioner',
  line: 'Somebody has to pull on the legs. It is a kindness, of a sort.',
  hint: 'Coin, and a dead man’s keepsake. You will see his face.',
  out: '+10 coin, and a Hanged Man’s Hand (pack: you shrug off one Watch in any venture, and locks open to it as to Thief’s Picks). A lasting Dread, unless your Will is 4 or more.',
  hidden: 'Wits 3: you see he is the wrong man, and a second choice appears: say so. The hanging stops, you gain 3 Name here, no coin, and the right man knows your face (the mark Saw Too Much).' });

door({ id: 'ride-with-the-tax-cart', name: 'Ride With the Tax Cart', fits: ['town', 'hold'], sk: 'next-fight', who: 'man-at-arms',
  line: 'A strongbox, two mules, and a clerk who jumps at crows.',
  hint: 'Good pay if the box arrives. The next fight has something to guard.',
  out: 'The next fight in this place takes the Term The Ward (the cart, 14 Health). Win with the cart standing: 16 coin above the spoils. Lose the cart: nothing above, and 2 Name gone.',
  hidden: 'Let the cart fall on purpose and the box is yours in the confusion: 30 coin, you are Branded, and the lord’s men are the gate fight at your next hold.' });

// ---- places to leave a burden, or pick one up
door({ id: 'debtors-stone', name: 'The Debtor’s Stone', fits: ['town'], sk: 'lay-down', tier: 1, needs: { burden: 'debt' }, who: 'magistrate',
  line: 'Stand on it bareheaded, say you cannot pay, and it is somebody else’s.',
  hint: 'A Debt shed. Somebody has to stand surety.',
  options: [
    o('Name a follower as surety', null, 'One Debt leaves your deck and is theirs. Their card is a dead draw until it is paid (8 coin). Three places unpaid, and they are taken for it.', { follower: 'any' }),
    o('Stand on the stone', null, 'Every Debt leaves your deck. You are Branded, and lose 3 Name.'),
    o('Give your word instead', null, 'One Debt becomes A Promise: pay 12 coin at any town within three places and it becomes a Rare card. Fail, and it is two Debts.', { name: 6 }),
  ],
  hidden: 'The stone holds only for debts owed to the living.' });

door({ id: 'wear-the-chain', name: 'Wear the Chain', fits: ['holy'], sk: 'pick-up', tier: 2, who: 'abbess', best: true,
  line: 'Eleven links, a collar, and a lock the abbess keeps the key to.',
  hint: 'A weight taken up by choice. Holy ground is kind to those who wear it.',
  out: 'Irons join your deck (while in your hand, your attacks deal 3 less; play it for 2 Effort and it is out of that fight). While you carry them: every door at a holy place is free of coin, each place you leave gives 1 Name, and no Dread can join your deck. Any abbess unlocks them.',
  hidden: 'Wear them through five places and she will not unlock them: she gives you the key. Irons becomes the Penitent’s Chain: 1 Effort, gain 10 Guard and the enemy gains 4 Fear.' });

door({ id: 'leave-your-purse', name: 'Leave Your Purse at the Gate', fits: ['holy', 'wild'], sk: 'rite', tier: 1, where: 'A hermitage.', reads: ['purse', 'patience'],
  line: 'The hermit takes no fee. You go in with nothing; that is the fee.',
  hint: 'Great healing. Your coin waits outside, on its own.',
  out: 'Leave all your coin at the gate. Inside: heal to full, every Wound is mended, and you gain 1 Will if yours is 2 or less. Coming out, the purse is there if a follower sat on it, or if it held 12 coin or less. Otherwise a third of it has walked.',
  hidden: 'The follower who guards it is not healed, and loses 1 Patience. The Hired Blade guards it well and reports it 4 coin lighter either way.' });

door({ id: 'foundling-wheel', name: 'The Foundling Wheel', fits: ['holy', 'town'], sk: 'follower',
  line: 'A turning hatch in the abbey wall. No questions on either side of it.',
  hint: 'A child left safe, or a child taken on.',
  options: [
    o('Put the Foundling through', null, 'She is safe and fed, and her card leaves your deck. 2 Name; and 1 Nerve now and at every holy gate after: you did one thing right.', { follower: 'foundling' }),
    o('Ask if they have one to spare', null, 'The Foundling follows you. The sisters give 4 coin for her keep and expect to see her again.', { room: true }),
    o('Leave coin on the hatch', '5 coin', '1 Name. One Dread or Guilt leaves your deck.'),
  ],
  hidden: 'Take a child from the wheel and later sell her, lose her, or offer her as a scapegoat, and no holy place opens a door to you again.' });

door({ id: 'drown-the-paper', name: 'Drown the Paper', tier: 1, fits: ['under', 'water'], sk: 'lay-down', needs: { burden: 'debt' }, where: 'A sump, a cistern, a mill-race.',
  line: 'Black water at the bottom of the workings. It has taken wills and bailiffs.',
  hint: 'Debt gone for nothing. Whoever held the paper will ask why.',
  out: 'Every Debt leaves your deck. For each one a collector sets out: the Moneylender’s Bruiser is the gate fight at one of your next three places, one level higher for each Debt drowned.',
  hidden: 'A Debt owed to the King Under the Hill floats.' });

// ---- doors that change the deck, the map, or the next fight
door({ id: 'cards-laid-out', name: 'Cards Laid Out', fits: ['uncanny', 'town', 'outcast'], sk: 'deck-edit', tier: 2, who: 'herbwife', where: 'A fair, a back room, a caravan.', reads: ['deckPay'],
  line: 'She turns your own deck face up and tuts.',
  hint: 'One card that always comes first. She keeps one for herself.',
  ask: '8 coin.',
  out: 'Choose a card in your deck: from now on it is in your opening hand in every fight. Then lay three other cards before her, face down; she takes one as her keepsake, and it is gone.',
  hidden: 'Ask her to fix a burden as your opening card and she will, and pays you 10 coin for the sight of it. She says she has never seen anyone do that and live long.' });

door({ id: 'the-milestone', name: 'The Milestone', fits: ['ruin', 'wild'], sk: 'map-edit', where: 'An old road.',
  line: 'The old kings measured everything. It has not helped them.',
  hint: 'A shorter way, or a truer picture of the road.',
  options: [
    o('Take the old cut', null, 'The next place you enter has one step fewer: its first place to go is struck from the map. One less fight’s distance to the way out; one less thing to gain.'),
    o('Read the far side', null, 'The three roads from this place’s way out are shown now, with every hint uncovered, and you may strike one and have another dealt.', { any: [{ attr: ['wits', 3] }, { trait: 'sight' }] }),
    o('Pry it up', null, 'A coin hoard under it: 9 coin. The cut is lost to everybody.', { any: [{ attr: ['might', 4] }, { item: 'crowbar' }] }),
  ],
  hidden: 'Pried up, it was also a boundary. The gate fight of the next place is one level harder: somebody’s line has moved.' });

door({ id: 'claim-sanctuary', name: 'Claim Sanctuary', fits: ['holy'], sk: 'law-bend', tier: 1, reads: ['law'],
  line: 'Forty days at the altar rail, by old law. You have not got forty.',
  hint: 'A fight put off, not forgiven. Two will be waiting at the door.',
  out: 'Heal 6: sanctuary comes with bread. The next fight step in this place is not fought now. That enemy waits at the church door: it stands with the one at the way out, under the Term No Breath Between, and pays its spoils there. Your hand weapon lies on the altar until then, and is handed back for an offering of 4 coin.',
  hidden: 'If the law of the place is itself sanctuary, the sacristan keeps nothing and asks nothing. If the enemy put off is one of the Dead, it does not wait at the door. It comes in.' });

door({ id: 'bet-on-yourself', name: 'Bet on Yourself', fits: ['town', 'outcast', 'hold'], sk: 'next-fight', how: 'wager', reads: ['burdenRisk'],
  line: 'The odds-maker looks you over like a horse he does not rate.',
  hint: 'Coin on your own next fight. You name the round.',
  out: 'Stake up to 15 coin on your next fight here. Win by the end of round 4: three for one. By the end of round 6: two for one. Win later: the stake back. Lose, yield, or buy it off: the stake is gone.',
  hidden: 'Name 6 or more shortens the odds, since he has heard of you: two for one, and three for two. A Wound in your deck lengthens them: four for one by round 4. He can see you favour that side.' });

door({ id: 'the-poisoner', name: 'The Poisoner', fits: ['town', 'outcast'], sk: 'next-fight', how: 'price', tier: 1, who: 'assassin', art: 'poison', needs: { foul: true }, reads: ['oaths'],
  line: 'She asks only who, and whether it should look like the fever.',
  hint: 'The enemy at the way out, weakened before you meet. A foul act.',
  ask: '14 coin.',
  out: 'The enemy at the way out of this place begins with 10 Hex; one of the Dead begins with 10 less Health instead. It is Foul: every Oath in your deck breaks.',
  hidden: 'She keeps a list of customers. You carry the mark On Her List: one day somebody pays her 14 coin with your name.' });

door({ id: 'whisper-broker', name: 'The Whisper-Broker', fits: ['town', 'outcast', 'hold'], sk: 'convert', how: 'price', tier: 1, depth: 'mid', needs: { mark: 'any' },
  line: 'He buys what you know, and sells it to whoever it is about.',
  hint: 'Coin for your secrets. Each one sold is a door shut later.',
  out: 'He pays 9 coin for each mark you carry, good or ill. A mark sold is struck from you, and its story ends the worst way: a favour is never returned, a grudge finds you at the next gate.',
  hidden: 'He sells as well. For 9 coin, the mark Owed a Turn: somebody you never met will stand beside you once.' });

door({ id: 'sleep-inside-the-ring', name: 'Sleep Inside the Ring', fits: ['uncanny'], sk: 'swap', tier: 2, where: 'Standing stones.',
  line: 'Dry ground, no wind, and nobody local will go near it.',
  hint: 'Deep rest. A dream that takes one thing and leaves another.',
  out: 'Heal 10. Then choose one of three dreams, each named by one word. Teeth: 1 more Might, 1 less Presence. Water: your newest card and your oldest burden both leave your deck. Crown: 3 Name, and something sets out after you, three places behind.',
  hidden: 'The dreams are fixed for a life. Sleep in a ring again and the dream you chose is gone, and a fourth is in its place. Door: one step of the next place is struck out, and its reward is yours unseen.' });

door({ id: 'have-it-set', name: 'Have It Set', tier: 1, fits: ['wild', 'war'], sk: 'convert', how: 'price', who: 'herbwife', needs: { burden: 'wound' }, where: 'Also a hamlet.',
  line: 'She sets bones for cottars and cattle. The method is the same.',
  hint: 'Wounds mended at once. Crooked, unless you pay for straight.',
  out: 'Every Wound leaves your deck. For each one, pay 6 coin, or it sets crooked and your maximum Health is 1 less.',
  hidden: 'A Deep Wound she will not touch. She says who can: an infirmary is added to the hints of one of your next three roads.' });

door({ id: 'witch-bottle', name: 'The Witch-Bottle', fits: ['uncanny', 'wild'], sk: 'convert', tier: 2, needs: { cardType: ['curse', 1] }, best: true, reads: ['deckPay'], where: 'Also a hamlet with a cunning-woman.',
  line: 'Pins, hair, a little of your own water, and the right word.',
  hint: 'A curse spent whole on one enemy. The card does not come back.',
  ask: 'One curse card from your deck. It is gone for good.',
  out: 'The bottle is buried under the threshold of the way out. The enemy there begins the fight with that card played on it three times over.',
  hidden: 'If that enemy is one of the Dead a bottle does nothing, and nobody here will tell you so. The Sight tells you.' });

door({ id: 'still-pool', name: 'The Still Pool', fits: ['uncanny', 'wild'], sk: 'deck-edit', tier: 3, depth: 'mid',
  line: 'You, and behind you, everything you are carrying.',
  hint: 'One card doubled. The pool does not copy only what you like.',
  out: 'Choose a card in your deck: a copy joins it. If you carry any burden, one burden of the pool’s choosing is copied as well.',
  hidden: 'A deck with no burden in it is shown something else behind it: choose two cards to copy.' });

door({ id: 'night-with-the-outlaws', name: 'A Night With the Outlaws', fits: ['outcast', 'wild'], sk: 'next-fight', who: 'outlaw-chief',
  line: 'They share the fire, the pot, and tomorrow’s risk. In that order.',
  hint: 'Help in the next fight. The spoils are counted out many ways.',
  out: 'Heal 6. The next fight in this place takes the Term Beside Someone (four outlaws: 12 Health, dealing 5 a round). You keep half the coin from it; cards and gear are yours whole.',
  hidden: 'Name 8 or more and the chief asks whether you want the band. Light-Fingers follows you, if you have room, and the split is two thirds to you.' });

door({ id: 'take-the-mark', name: 'Take the Mark', fits: ['outcast'], sk: 'sacrifice', tier: 2, reads: ['traitPrice'],
  line: 'A hot iron and a steady hand. Then you are family.',
  hint: 'A welcome among outcasts for good. And only among them.',
  out: 'You are Branded by choice (everything bought in a town or hold costs a quarter more), and Marked of the Camp. At every outcast place prices are a quarter less, one door each stay is free, and no fight there is an Ambush.',
  hidden: 'Branded already: the iron changes nothing but the welcome. They want to hear how you got the first one, and pay 5 coin for the story.' });

door({ id: 'draw-from-the-armoury', name: 'Draw From the Armoury', fits: ['hold'], sk: 'pawn', how: 'price', who: 'castellan',
  line: 'Signed for, in a book, by a man who can count.',
  hint: 'Good gear for the length of your stay. It is counted back in.',
  out: 'Take any one piece of Uncommon gear for the hand, off hand, or body. Your own is held meanwhile. Hand it back at the way out, or keep it: then you are Branded, and the Sergeant-at-Arms is the gate fight at your next hold.',
  hidden: 'Return it after two fights won with it and the quartermaster notes that: 1 Name, and at the next hold the loan may be Rare.' });

door({ id: 'terms-from-the-one-who-ran', name: 'Terms From the One Who Ran', tier: 1, fits: ['any'], sk: 'next-fight', needs: { did: 'broke' }, who: 'deserter',
  line: 'He ran from the gate. Now a boy brings his offer.',
  hint: 'A beaten man’s coin, or his company, or the rest of him.',
  options: [
    o('Take his coin and let him be', null, '+10 coin.'),
    o('Send the boy back with your answer', null, 'He comes over. For this place a Deserter fights beside you, needing no room (1 Effort: deal 7). He leaves at the way out with whatever is nearest: 4 coin.', { attr: ['presence', 3] }),
    o('Follow the boy', null, 'The next fight in this place is him again, at half Health, with whoever he ran to: one level up, and the spoils of two fights.'),
  ],
  hidden: 'Open this door and take nothing (it is allowed) and he takes it as contempt, and warns the way out: that enemy begins with 6 Guard.' });

door({ id: 'well-that-weighs', name: 'The Well That Weighs', fits: ['uncanny'], sk: 'push', tier: 2, reads: ['purse'], where: 'Also an old well in a hamlet nobody drinks from.',
  line: 'Throw in what you can spare. It knows the difference.',
  hint: 'It gives back in kind, by weight. Nobody agrees on the weights.',
  out: 'Throw in any number of coin, once. 1 to 4: nothing. 5 to 9: heal 8. 10 to 14: one burden leaves your deck. 15 to 19: an Uncommon charm comes up in the bucket. 20 or more: 1 in an attribute of your choice, once in a life.',
  hidden: 'The whole scale is hidden; the player is told only that it likes weight. It is the same in every life, so it can be learned. And it counts what is left in the purse: throw in your last coin, whatever the number, and you are given the next rung up.' });

door({ id: 'buy-passage', name: 'Buy Passage', fits: ['water'], sk: 'map-edit', how: 'price', where: 'A port, a river quay.', reads: ['heads'],
  line: 'A cog bound downriver, with room for one more and their trouble.',
  hint: 'A wider choice of roads. Anything following you loses the scent.',
  ask: '12 coin, and 3 coin for each follower, or they wave from the quay.',
  out: 'At the way out of this place five roads are dealt, not three. Anything coming for a mark of yours is put off by two places.',
  hidden: 'The master sells his passengers’ names at the far end. One ill mark, if you have one, comes due a place sooner than it was put off to.' });

// ---- under the earth, on the water, in the wild, in war
door({ id: 'knockers-share', name: 'The Knockers’ Share', fits: ['under'], sk: 'rite', where: 'A mine.', art: 'lantern',
  line: 'The miners leave a crust at every gallery mouth. Ask them why.',
  hint: 'A small gift to something in the rock. It warns those it likes.',
  options: [
    o('Leave them something', 'A pot of salve, a smoked eel, or 3 coin of bread', 'Until the way out, the first hazard of each kind in any venture here does not count, and no fight here is In the Dark.'),
    o('Leave nothing, and say so', null, 'Gain 1 Nerve. Your lamp is blown out: the next fight here is In the Dark.'),
  ],
  hidden: 'They knock three times for a death. If the enemy at the way out is two levels or more above the place, you hear it: the fight is shown, and you may leave by the gate you came in by (three new roads, no spoils of the way out).' });

door({ id: 'work-the-seam', name: 'Work the Seam', fits: ['under'], sk: 'dig', how: 'venture', where: 'A mine.', art: 'rockfall',
  line: 'Silver, they say. The props say otherwise.',
  hint: 'Ore by the basket. The roof is the hazard, and it can be bought off.',
  out: 'A venture of 11: ore worth 5, 6, 8, and 10 coin, a silver nugget (14 coin), a saint in the rock (2 Name), a dead man’s lamp (a Horn Lantern), Rockfall three times, Bad Air once. Before you start, each 3 coin of pit props takes one Rockfall out of the deck.',
  hidden: 'The dead man’s lamp is still lit. Turn it before any Rockfall and you see the next two cards for the rest of the dig.' });

door({ id: 'hire-a-light', name: 'Hire a Light', fits: ['under', 'ruin'], sk: 'follower', who: 'torchbearer', reads: ['patience'],
  line: 'A boy with a torch and a price. The price changes at the bottom.',
  hint: 'Light, on wages. Wages are easier to agree above ground.',
  options: [
    o('Pay him by the place', '3 coin at every way out', 'The Torchbearer follows you. His card: 0 Effort, you see the enemy’s next move as well as this one. While he follows you no fight is In the Dark, and you look at one more card in every venture.', { room: true }),
    o('Pay him by the fight', '1 coin after each fight won', 'The same. But he counts: after the fourth fight he asks for a share, and takes a tenth of all coin you win from then on.', { room: true }),
    o('Buy the torches, and not the boy', '5 coin', 'Three Torches. Each is good for one fight In the Dark, or one Bad Air.'),
  ],
  hidden: 'Halfway down he asks for double. Pay it; or refuse with Presence 3, and he keeps to the bargain; or refuse without, and he leaves you where you stand: the next fight is In the Dark.' });

door({ id: 'break-the-seal', name: 'A Door Sealed From This Side', fits: ['ruin', 'under'], sk: 'map-edit', tier: 2, art: 'barrow-door', depth: 'mid',
  line: 'Lead in the cracks, and a saint’s name scratched over and over.',
  hint: 'A fight nobody asked you to have. Somebody thought it worth sealing in.',
  options: [
    o('Break it', null, 'A fight step is added before the way out: one of the Dead, one level up, and shown. Its spoils are a Rare card of three and a piece of Rare gear.'),
    o('Add your own seal', null, '2 Name. If the enemy at the way out is one of the Dead, it is one level easier: whatever is in there was feeding it.', { any: [{ item: 'seal' }, { attr: ['will', 3] }] }),
    o('Listen at it', null, 'What is inside is shown, moves and all. Then choose again, or leave it. Listening costs 1 Nerve.', { nerve: 1 }),
  ],
  hidden: 'It was sealed by the last traveller to open it. If you break it and yield the fight inside, it follows you out: it is the gate fight of your next place.' });

door({ id: 'wildmans-barter', name: 'The Wildman’s Barter', fits: ['wild'], sk: 'haggle', how: 'deal', who: 'wildman', reads: ['patience'],
  line: 'He has no use for coin. He bit one once.',
  hint: 'Forest goods at forest prices. Coin weighs nothing here.',
  out: 'A deal in which coin weighs nothing. He asks between 4 and 7. Salve weighs 2 a pot, any blade 3, a tool 2, a follower’s day of work 2 (and 1 Patience), a song 1 (Presence 3). He likes iron, which weighs double, and scorns anything holy. Struck: choose two of a hide coat (body: begin every round with 3 Guard), three pots of salve, a Hare’s Foot, a night’s meat (heal 9).',
  hidden: 'Overpay and he is uneasy at owing. He follows at a distance for one place, and the first obstacle on your next road is dealt with before you reach it.' });

door({ id: 'false-beacon', name: 'The False Beacon', fits: ['water'], sk: 'dig', how: 'venture', tier: 1, who: 'reaver-chief', needs: { foul: true }, where: 'A coast with rocks.',
  line: 'A lantern on a pole, swung where the harbour light should be.',
  hint: 'A wreck’s worth of salvage. The sea gives up its dead with it.',
  out: 'Join the wreckers for a night. A venture of 9 at the tideline: casks (7 coin), bolt cloth (9), a sea-chest (16), ship’s stores (heal 8 and 2 pots of salve), the master’s Signet Ring, The Drowned three times, A Rival once. The second Drowned ends it with a lasting Dread.',
  hidden: 'It is a hanging matter. You carry the mark Wrecker: at every later water place no ferryman, harbour reeve, or chandler will serve you.' });

door({ id: 'rake-the-pans', name: 'Rake the Pans', fits: ['water'], sk: 'work', where: 'A salt marsh.', reads: ['burdenRisk', 'law'],
  line: 'Salt is worth more than the men who rake it.',
  hint: 'Paid in salt, which keeps meat, and keeps things out.',
  out: 'Lose 2 Health; with a Wound in your deck, 4, since salt finds it. Take three measures of Salt. A measure is a pack good, Used up: 0 Effort, the Dead and the uncanny deal 6 less this round. Or pour one across a threshold between fights: the next fight cannot be an Ambush.',
  hidden: 'Where the law is a fast, a famine, or a siege, salt is coin: 6 a measure. Anywhere else nobody will give you a farthing for it.' });

door({ id: 'heralds-baton', name: 'The Herald’s Baton', fits: ['war', 'hold'], sk: 'pick-up', tier: 2, needs: { slotEmpty: 'pack' },
  line: 'White wood, a ribbon, and the notion that nobody strikes the bearer.',
  hint: 'Safe conduct among soldiers. No looting while you carry it.',
  out: 'The Baton takes your pack slot. While you carry it, any fight at a war or hold place against men who serve a lord may be bought off for 15 coin, and pickets and checkpoints cost nothing. No foul option is open to you, and you take no gear from the fallen.',
  hidden: 'Play an attack card in the first round of any fight while you carry it and it is broken: you are Branded in every hold.' });

door({ id: 'dead-mans-colours', name: 'A Dead Man’s Colours', fits: ['war'], sk: 'impersonate', art: 'gambeson',
  line: 'A surcoat with one hole in it, front and back.',
  hint: 'Passage through one army. The other army will see it too.',
  out: 'Wear it for this place and the next. Men who serve that lord do not want your blood: every fight against them takes the Term To First Blood, and they take your yield without thinking less of you. Men who serve any other lord fight one level harder and take no yield.',
  hidden: 'Which lord’s men they are is shown at each fight, not before. A Forged Seal lets you carry both colours, and choose at each.' });

// ---- holy, uncanny, outcast: errands, forgiveness, and things that should not be there
door({ id: 'window-in-the-wall', name: 'The Window in the Wall', fits: ['holy'], sk: 'invest', tier: 2, needs: { alone: true },
  line: 'Walled in at nineteen. She asks what the weather is like.',
  hint: 'Counsel through a slit in the stone. She wants one thing from outside.',
  out: 'She tells you what to put down: remove one card from your deck. A Promise joins it: bring her a flower from a wild place, water from a crossing, or earth from a battlefield. Each is taken at a door step of such a place, in place of a door, and handed in at any holy place.',
  hidden: 'Kept, the Promise becomes a Rare card, and she tells you your death: the next enemy that will stand two levels above its place is named, with where.' });

door({ id: 'buy-an-indulgence', name: 'Buy an Indulgence', fits: ['holy', 'town'], sk: 'invest', how: 'price', art: 'deed', reads: ['oaths'],
  line: 'Sin now, pay before. The Church has always understood credit.',
  hint: 'A paper that forgives one foul act before you do it.',
  ask: '12 coin.',
  out: 'The next Foul card you play, or foul option you take, breaks no Oath and leaves no mark. The Oathbound may buy one, and may then take one foul option, once.',
  hidden: 'One in three is a forgery, and does nothing. Wits 3, or a Forged Seal to hold beside it, tells you which before you pay.' });

door({ id: 'inn-that-was-not-here', name: 'An Inn That Was Not Here Yesterday', fits: ['uncanny', 'wild'], sk: 'temptation', tier: 3, step: ['door', 'road'], reads: ['patience'],
  line: 'Warm, full, and nobody inside has heard of the war.',
  hint: 'Perfect rest. In the morning something will be missing.',
  out: 'Heal to full, and your Nerve is full. Every Wound, Deep Wound, and Pox leaves your deck. In the morning the inn is gone, and so is some time: your maximum Health is 2 less.',
  hidden: 'Followers love it. Each must be told to leave: Presence 4, or 1 Patience each. One whose Patience is already 1 stays for good, and is happy there, which is the worst of it.' });

door({ id: 'beggar-kings-court', name: 'The Beggar King’s Court', fits: ['outcast', 'town'], sk: 'law-bend', tier: 1, who: 'outlaw-chief',
  line: 'A cellar, a throne of crutches, and the best-informed man in the city.',
  hint: 'Tribute for his protection. Or his boys, for a while.',
  options: [
    o('Pay the tribute', '6 coin', 'Until the way out of the next town, no cutpurse, sharper, or thief touches you, and one “?” in each place is turned face up.'),
    o('Borrow two of his boys', '10 coin', 'For this place, two cards join your deck. Beggar Boy: 0 Effort, the enemy’s attack loses 3 this round. They go home at the way out.'),
    o('Show him the Brand', null, 'Both, for nothing. Once in a life.', { trait: 'marked' }),
  ],
  hidden: 'Open this door, give him nothing, and leave: the next fight in this place is an Ambush.' });

door({ id: 'hang-it-on-the-oak', name: 'Hang It on the Oak', fits: ['wild', 'uncanny'], sk: 'swap', tier: 2, reads: ['deckPay', 'lastLife'],
  line: 'Rags, shoes, a rusted sword. Each a thing somebody could carry no further.',
  hint: 'Leave a card on the tree. Take one that somebody else left.',
  out: 'Hang one card from your deck on the oak: it is gone. Take one of three that hang there, each seen only by its rarity and kind (an Uncommon attack, a Rare curse, a Common trick). A burden may be hung, and then nothing may be taken.',
  hidden: 'The three on the oak are cards your last three lives removed from their decks, where there were such lives.' });

door({ id: 'black-glass', name: 'A Vein of Black Glass', fits: ['under', 'uncanny'], sk: 'trade-catch', tier: 2, needs: { slot: 'hand' },
  line: 'It cuts the light. It cuts everything else as well.',
  hint: 'An edge that curses what it cuts. It is not particular about whom.',
  out: 'Chip a shard and bind it to your blade: every attack card you play also gives 1 Hex. The Black Edge joins your deck: a burden; when drawn, lose 1 Health.',
  hidden: 'A second shard from another seam: 2 Hex an attack, and the burden bites for 2. There is no third. The blade breaks, and the slot is empty.' });

door({ id: 'hostage-for-good-conduct', name: 'A Hostage for Your Good Conduct', tier: 1, fits: ['hold', 'town'], sk: 'pawn', who: 'castellan', needs: { follower: 'any' }, reads: ['patience', 'law'],
  line: 'The castellan trusts nobody he cannot lock up.',
  hint: 'The run of the keep, for a follower left in his hall.',
  out: 'Leave one follower in the hall until the way out: their card sits out every fight here. In return every service in this place is free of coin, and at the next three doors you may take two.',
  hidden: 'They lose 1 Patience the moment you leave them. Break the law of the place while they are held and you do not get them back.' });

door({ id: 'make-a-will', name: 'Make a Will', fits: ['town', 'holy'], sk: 'invest', how: 'price', tier: 2, who: 'magistrate', art: 'deed', reads: ['lastLife'],
  line: 'He has the form ready. Everybody dies; few are organised about it.',
  hint: 'Something set aside for whoever comes after you.',
  ask: '8 coin.',
  out: 'Name one piece of gear or one card. If you die holding it, your next life may claim it at the first town or abbey it reaches, for 8 coin.',
  hidden: 'Notaries read wills. If the thing named is Rare, your next life claims it with the mark On Her List already on it: somebody else thinks they inherited.' });

// ---- two that come once in many lives
door({ id: 'fair-of-lost-things', name: 'The Fair of Lost Things', fits: ['outcast', 'uncanny', 'town'], sk: 'temptation', tier: 3, depth: 'late', best: true, reads: ['deckPay', 'lastLife'],
  line: 'It sets up once a generation. Every stall sells something of yours.',
  hint: 'Everything this life has cost you, for sale. Not for coin.',
  out: 'Every card you have removed, every follower who left, every piece of gear you sold or lost, and every point of maximum Health you have spent in this life is on a stall. Buy back as many as you can pay for. A card costs a card. A follower costs a follower, or 1 Presence. Gear costs gear of the same slot. A point of Health costs 3 Name.',
  hidden: 'One stall sells what you have not lost yet, and its goods are covered. The covered thing costs one point of any attribute. The next time you would die, you do not: you leave that fight at 1 Health, and the stall has something new on it.' });

door({ id: 'gentleman-at-the-crossroads', name: 'The Gentleman at the Crossroads', fits: ['uncanny'], sk: 'temptation', tier: 4, step: ['door', 'road'], depth: 'mid', needs: { ambition: 'any' },
  line: 'Good boots, clean hands, and no dust on him at all.',
  hint: 'Whatever you are not, made good at once. He names the price after.',
  out: 'Name one attribute: it becomes 6. He takes your ambition: it is struck from the sheet with every step you had made, and you may hold no other. You are Bespoke: a trait.',
  hidden: 'He collects in person. At the way out of every fifth place he is the fight, two levels up from the last time, and he cannot be broken, bought, or yielded to. Beat him three times and he tips his hat: you may hold an ambition again, and its reward is doubled.' });

// ---- doors that better a card, each by a different road
door({ id: 'under-his-eye', name: 'Fight Under His Eye', fits: ['town', 'hold'], sk: 'next-fight', who: 'duelist', up: 'earned',
  line: 'He watches one fight, then tells you what you do without thinking.',
  hint: 'The card you lean on, made better. Which card is decided in the fight.',
  ask: '6 coin.',
  out: 'In your next fight in this place, the card you play most often is upgraded when the fight is won. On a tie, you choose among the tied.',
  hidden: 'Yield that fight or buy it off and he keeps the fee and says only that he has seen enough. Play a Foul card in it and he walks away mid-fight: no upgrade.' });

door({ id: 'quenching-trough', name: 'The Quenching Trough', fits: ['hold', 'war', 'under'], sk: 'convert', who: 'smith', up: 'chosen', reads: ['did'],
  line: 'Old smiths say water will not do. They do not say it loudly.',
  hint: 'One card made better. The trough wants blood, and is not particular whose.',
  out: 'Upgrade one card of your choice. The quench is blood: lose 5 Health. If the last fight you won in this place ended in a kill, there is blood to hand, and it costs you nothing.',
  hidden: 'Quench with your own blood while carrying a Wound and the card takes it in: it is upgraded, and a Scar joins your deck in place of that Wound.' });

door({ id: 'sing-the-office', name: 'Keep the Hours', tier: 2, fits: ['holy'], sk: 'rite', who: 'abbess', up: 'slow', best: true,
  line: 'Seven offices a day, the first before light. They expect you at all.',
  hint: 'Cards bettered one by one for as long as you stay. Short nights, clean hands.',
  out: 'From now until the way out, one card in your deck, picked at random, is upgraded after every step you take in this place. In every fight here you have 1 less Effort in the first round, and no foul option is open to you.',
  hidden: 'Take a foul option anywhere, or play a Foul card, and the hours stop. The upgrades you had stay. The abbess does not speak to you at the way out.' });

door({ id: 'the-bone-fire', name: 'The Bone-Fire', fits: ['wild', 'uncanny', 'outcast'], sk: 'convert', up: 'fed', reads: ['deckPay'], where: 'A midsummer fire on a hill. Also a fair of thieves, on the last night.',
  line: 'They burn what the year has finished with. It is not all bones.',
  hint: 'One card burned to better another of its kind.',
  out: 'Give one card to the fire: it is gone. One other card of the same type is upgraded, your choice. Do it up to three times.',
  hidden: 'Burn a burden and nothing is upgraded, but it is gone, and the fire spits: lose 3 Health. Burn a Rare card and two cards of its type are upgraded.' });

door({ id: 'grinders-wheel', name: 'The Grinder’s Wheel', fits: ['town', 'hold', 'war'], sk: 'deck-edit', how: 'price', who: 'smith', up: 'played',
  line: 'He looks at the edge and tells you how you fight. Usually rightly.',
  hint: 'A card bettered, cheaply if he chooses and dearly if you do.',
  options: [
    o('Let him see to what is worn', '4 coin', 'The attack or guard card you have played most in this life is upgraded.'),
    o('Tell him which', '11 coin', 'Upgrade one attack or guard card of your choice.'),
    o('Work the treadle for him all day', null, 'One attack or guard card, picked at random, is upgraded. One card of your choice sits out your next fight.'),
  ],
  hidden: 'With a Rare weapon in your hand slot he will not take coin: he wants to have worked on it. The first option is free.' });

// ---------------------------------------------------------------------------------------------------------------------
// BEHIND THE “?”. A situation in a sentence or two, then two to four options.
// text: what you find. options: label, price (shown in full), outcome (shown as kinds until taken), needs.
// An entry with needs appears only for a character who meets them: the event came because of what you carry.
// ---------------------------------------------------------------------------------------------------------------------

// ---- brought on by a burden
unknown({ id: 'something-follows-the-blood', name: 'Something Follows the Blood', tier: 1, fits: ['wild'], sk: 'pursuit', needs: { burden: 'wound' }, step: ['unknown', 'road'], best: true,
  line: 'Wolves, keeping to the trees. They are following the Wound, not you.',
  hint: 'A Wound draws company. Each way of losing it costs something else.',
  text: 'They have been behind you since noon, and they are in no hurry.',
  options: [
    o('Bind it tight and bury the rags', '1 pot of salve', 'They lose the scent.', { salve: 1 }),
    o('Set the Hound on them', null, 'He sees them off, and his card sits out your next fight.', { follower: 'hound' }),
    o('Keep a fire all night, and your back to it', '1 Nerve', 'They do not come in. The next healing you take gives 3 less: you did not sleep.', { nerve: 1 }),
    o('Walk on', null, 'The next fight in this place is an Ambush: they come in behind whatever you are fighting.'),
  ] });

unknown({ id: 'the-creditors-man', name: 'The Creditor’s Man', tier: 1, fits: ['town', 'hold'], sk: 'recognised', needs: { burden: 'debt' }, who: 'bruiser',
  line: 'A man with a tally stick has been walking beside you for some time.',
  hint: 'A Debt has found you. Coin, gear, time, or his teeth.',
  text: 'He is polite. He has done this before, and it has always ended one of four ways.',
  options: [
    o('Pay him', '8 coin a Debt', 'Each Debt paid leaves your deck.'),
    o('Give him a pledge', null, 'He takes the dearest piece of gear you carry. Every Debt leaves your deck.', { any: [{ slot: 'hand' }, { slot: 'off' }, { slot: 'body' }, { slot: 'charm' }] }),
    o('Ask for time', null, 'He agrees. One more Debt joins your deck: that is what time costs.', { attr: ['presence', 3] }),
    o('Break the stick over his head', null, 'A fight at once: the Moneylender’s Bruiser, To First Blood. Win, and one Debt leaves; the others are sold on to somebody worse, and cost 12 coin each to pay from now.'),
  ] });

unknown({ id: 'corner-of-your-eye', name: 'The Corner of Your Eye', tier: 1, fits: ['uncanny', 'ruin', 'under'], sk: 'dead-bargain', needs: { burden: 'dread' }, who: 'lantern-ghost', reads: ['waive', 'patience'],
  line: 'Not there when you turn. Only you can see it.',
  hint: 'Dread has taken a shape. It can be faced, followed, or fed.',
  text: 'It has been at the edge of sight since the gate, and it is nearer now.',
  options: [
    o('Turn and look at it', null, 'Will 3 or more: every Dread leaves your deck and you gain 1 Nerve. Less: another lasting Dread joins it.'),
    o('Follow where it goes', null, 'It leads to what it was guarding: 15 coin in grave silver. A lasting Dread.'),
    o('Have the Pilgrim pray it off', null, 'One Dread leaves. He loses 1 Patience: he saw it too.', { any: [{ follower: 'pilgrim' }, { follower: 'hedgepriest' }] }),
    o('Feed it', '4 Health', 'It is quiet until the way out: every Dread you draw in this place is discarded and replaced.'),
  ] });

unknown({ id: 'clean-hands', name: 'A Thing That Wants Clean Hands', fits: ['holy'], sk: 'invest', who: 'hedge-priest', step: ['unknown', 'road'],
  line: 'A hedge-priest looks at you a long time, then at what he carries.',
  hint: 'Something holy needs carrying. He is choosy about by whom.',
  text: 'He has a pyx under his cloak and a cough that will not see him to the next abbey.',
  options: [
    o('Carry it for him', null, 'A Promise joins your deck: reach a holy place with no burden in your deck. Kept, it becomes a Rare card, and you gain 3 Name. Any burden taken on the way must be lifted first.', { clean: true }),
    o('Kneel for what he can give', '3 coin', 'Gain 1 Nerve.'),
    o('Confess on the road', null, 'One burden leaves your deck. Penance: your next rest heals nothing.', { burden: 'any' }),
  ] });

unknown({ id: 'price-on-what-is-left', name: 'A Price on What Is Left', tier: 1, fits: ['town', 'outcast', 'war'], sk: 'loan', needs: { hurt: true }, who: 'plague-doctor', reads: ['patience'],
  line: 'A leech looks you over, does a sum, and makes an offer.',
  hint: 'Coin now, against what you will be worth later.',
  text: 'He is buying in advance. He says it is nothing personal and that the price is good.',
  options: [
    o('Sell', null, '+12 coin now. You carry the mark Sold: the first link of the chain The Sold Corpse.'),
    o('Sell him somebody else', null, '+8 coin. That follower hears of it within a place, and leaves with 8 coin of yours.', { follower: 'any', foul: true }),
    o('Let him practise', null, 'He has a saw and a theory. Every Wound leaves your deck. Your maximum Health is 2 less, and a Scar joins it.', { burdens: ['wound', 2] }),
    o('Show him the Wound for nothing', null, 'He is interested. One Wound mended, free. He keeps a drawing.', { burden: 'wound' }),
  ] });

// ---- brought on by what you did here
unknown({ id: 'what-he-left', name: 'What He Left', tier: 1, fits: ['any'], sk: 'witness', needs: { did: 'slew' },
  line: 'A woman is going through the dead man’s pockets at the gate.',
  hint: 'The one you killed had somebody. She knows things he knew.',
  text: 'She looks up, and does not ask whether it was you.',
  options: [
    o('Give her what you took from him', 'the coin from that fight', '2 Name. She tells you who sent him: the enemy at the way out is shown.'),
    o('Give her something', '5 coin', '1 Name.'),
    o('Tell her how he died', null, 'She nods. The mark Owed a Turn.', { attr: ['presence', 3] }),
    o('Walk past', null, 'A Dread joins your deck for the next fight.'),
  ] });

// ---- gear and goods
unknown({ id: 'brothers-sword', name: 'That Is My Brother’s Sword', tier: 1, fits: ['hold', 'town', 'war'], sk: 'recognised', needs: { slot: 'hand' }, who: 'man-at-arms', best: true, reads: ['gearState'],
  line: 'A man-at-arms looks at your weapon the way a man looks at a face.',
  hint: 'Your weapon had another owner. His kin are here.',
  text: 'He asks where you got it. He already knows where his brother went.',
  options: [
    o('Give it back', null, 'The slot is empty. He gives what he has: 8 coin, and the mark Owed a Turn.'),
    o('Pay the blood-price', '10 coin', 'It is yours in law, here and anywhere.'),
    o('Offer to settle it', null, 'The next fight in this place is him, Before Witnesses and For a Stake: the weapon against 20 coin.'),
    o('Say you bought it fairly', null, 'He half believes it. Nothing happens here. If you carry the mark Wearing a Dead Man’s Steel, it stays.', { attr: ['wits', 3] }),
  ] });

unknown({ id: 'shrine-wants-it-back', name: 'The Shrine Wants It Back', tier: 1, fits: ['holy'], sk: 'recognised', needs: { slot: 'charm' }, who: 'abbess',
  line: 'The abbess has seen what hangs at your neck.',
  hint: 'Your charm came off an altar. This one, or one like it.',
  text: 'She knows which altar it came from, and roughly when.',
  options: [
    o('Give it', null, 'The slot is empty. Every Dread leaves your deck, and your maximum Health is 2 more.'),
    o('Sell it to her', null, 'She pays its price and half again.'),
    o('Keep it', null, 'No holy place gives you any service while you wear it.'),
    o('Offer to carry it home', null, 'A Promise joins your deck: wear it to the next holy place but one. Kept, it becomes a Rare card, and the charm is given back to you freely.', { any: [{ trait: 'oathbound' }, { clean: true }] }),
  ] });

unknown({ id: 'chained-chest', name: 'A Chained Chest in the Ford', fits: ['water'], sk: 'gate-key', step: ['unknown', 'road'], art: 'lockpicks',
  line: 'Chained shut, and too heavy to have floated there.',
  hint: 'A chest. What you carry decides how much of it you get.',
  text: 'Somebody meant to come back for it. The river has other plans by spring.',
  options: [
    o('Pick the lock', null, '16 coin, and a piece of Uncommon gear for the pack.', { item: 'picks' }),
    o('Break it open', null, '9 coin. The rest is glass now, and the noise carries: Delay 1.', { attr: ['might', 3] }),
    o('Carry it out whole', null, 'The chest takes your pack slot. Any smith opens it for 3 coin: 16 coin and the gear.', { slotEmpty: 'pack' }),
    o('Drag it to the bank and mark the place', null, 'At the next town somebody pays 6 coin to be told where.'),
  ] });

unknown({ id: 'the-clerk-is-dead', name: 'The Clerk Is Dead at His Desk', fits: ['hold', 'town'], sk: 'witness', art: 'forged-seal',
  line: 'Pen in hand, a writ half written. Nobody has found him yet.',
  hint: 'Paper with nobody watching it. Honest and dishonest uses.',
  text: 'The ink is still wet on the last word, which is “whereas”.',
  options: [
    o('Finish it in your own favour', null, 'Choose: a Letter of Passage; or a Deed to a toll you have never seen (3 coin at every way out, for three places).', { any: [{ item: 'seal' }, { attr: ['wits', 4] }], foul: true }),
    o('Take his purse and his rings', null, '+11 coin, and a Signet Ring.', { foul: true }),
    o('Raise the alarm', null, '1 Name, and the castellan’s thanks: one service in this place is free.'),
    o('Read what he was writing', null, 'It concerns this place: the whole map is shown.', { attr: ['wits', 3] }),
  ] });

unknown({ id: 'hollow-wall', name: 'The Hollow Wall', fits: ['ruin', 'under', 'hold'], sk: 'gate-key', art: 'crowbar',
  line: 'A stretch of wall that rings hollow when your scabbard knocks it.',
  hint: 'Something walled up. It may not all be treasure.',
  text: 'New mortar over old stone, and the old stone is scratched from the inside.',
  options: [
    o('Break it open', null, 'A cache: 12 coin and a piece of Uncommon gear. And what was walled up with it: a lasting Dread.', { any: [{ attr: ['might', 4] }, { item: 'crowbar' }] }),
    o('Look before you break', null, 'You see which side the body is on. Take the cache; no Dread.', { any: [{ trait: 'sight' }, { item: 'lantern' }] }),
    o('Mark it and sell the knowing', null, 'At the next town or hold, 7 coin from somebody with a crowbar.'),
  ] });

unknown({ id: 'man-holding-his-belly', name: 'A Man Holding His Belly In', fits: ['war', 'wild'], sk: 'stranger', who: 'deserter', step: ['unknown', 'road'], up: 'type',
  line: 'Sitting against a milestone, holding himself together with both hands.',
  hint: 'A dying man. He has one thing left to give, and you choose which.',
  text: 'He asks if you have anything. He means anything at all.',
  options: [
    o('Use your salve on him', '1 pot of salve', 'It will not save him, and he knows it. He shows you what he did wrong: one guard card of your choice is upgraded.', { salve: 1 }),
    o('End it quickly', '1 Nerve', 'His purse is yours by his own word: 7 coin.', { nerve: 1 }),
    o('Sit with him', 'Delay 1', 'He tells you where he hid it before they caught him: a cache is added to the next three doors of this place (18 coin).'),
  ] });

unknown({ id: 'voice-from-the-shaft', name: 'A Voice From the Shaft', fits: ['under', 'wild', 'ruin'], sk: 'stranger', who: 'relic-thief', art: 'rope-and-irons',
  line: 'Somebody is calling from the bottom. He has been calling a while.',
  hint: 'A man in a hole, and his sack. Mercy and theft are both on offer.',
  text: 'He says he has a sack down there, and then plainly wishes he had not said it.',
  options: [
    o('Haul him up', '4 Health; nothing with Rope and Irons', 'A relic-thief and his sack. He offers half of it (10 coin), or himself: Light-Fingers follows you, if you have room.'),
    o('Haul up the sack first', null, '+20 coin. Then there is nobody calling. A lasting Dread.', { foul: true }),
    o('Lower him your salve and tell the next village', '1 pot of salve', '1 Name.', { salve: 1 }),
  ] });

// ---- followers
unknown({ id: 'two-of-yours', name: 'Two of Yours', tier: 1, fits: ['any'], sk: 'follower', needs: { followers: 2 }, reads: ['patience'], step: ['unknown', 'road'],
  line: 'They have stopped speaking to each other, and started speaking about each other.',
  hint: 'A quarrel in your company. Somebody will be the worse for it.',
  text: 'It is about a share of something, or about nothing, which is harder to settle.',
  options: [
    o('Side with one', null, 'Choose. They gain 1 Patience; the other loses 1.'),
    o('Let them settle it', null, 'Both cards deal, block, or heal 2 less in your next fight. Both gain 1 Patience after it.'),
    o('Dock them both', null, 'You pay no wages at this place’s way out. Neither loses Patience: they are of one mind again, about you.', { attr: ['presence', 3] }),
    o('Send one away', null, 'That follower goes, with 6 coin of yours as severance. The other’s Patience is full.'),
  ] });

unknown({ id: 'pilgrim-has-arrived', name: 'The Pilgrim Has Arrived', tier: 1, fits: ['holy'], sk: 'follower', needs: { follower: 'pilgrim' }, who: 'pilgrim', up: 'follower',
  line: 'He stops at the shrine gate. This is the one he set out for.',
  hint: 'A follower’s road has ended. Yours has not.',
  text: 'He looks at the gate, and then at you, and waits to be told it is all right.',
  options: [
    o('Let him stay', null, 'His card leaves your deck. His blessing stays: your Nerve holds 1 more, for good.'),
    o('Ask him to walk one more road', null, 'He comes. His Patience is 1 and cannot rise.', { attr: ['presence', 4] }),
    o('Give to his shrine in his name', '8 coin', 'He walks on with you gladly, and his card is upgraded.'),
  ] });

unknown({ id: 'the-hound-digs', name: 'The Hound Digs', tier: 1, fits: ['wild', 'ruin', 'war'], sk: 'follower', needs: { follower: 'hound' }, who: 'hound-keeper', reads: ['patience'],
  line: 'He will not come away. There is a hand in the hole.',
  hint: 'The Hound has found somebody. He expects you to do something about it.',
  text: 'The hand wears a ring. The rest of him is further down.',
  options: [
    o('Take the ring off it', null, 'A Marked Ring (charm, Uncommon: your curses add 1 more). A lasting Dread.'),
    o('Dig the rest of him out', 'Delay 1; nothing with a Shovel', 'He was buried with his wages: 14 coin and a Common weapon. Bury him again properly: 1 Name.'),
    o('Drag the Hound off', null, 'The Hound loses 1 Patience. He knew what he had found.'),
  ] });

unknown({ id: 'your-hired-man-is-wanted', name: 'Your Hired Man Is Wanted', tier: 1, fits: ['town', 'hold'], sk: 'follower', needs: { follower: 'hired' }, who: 'hired-blade', reads: ['patience', 'traitPrice'],
  line: 'The Watch want a word with him. He would rather they did not.',
  hint: 'Your hired blade has a past. It is standing in the road.',
  text: 'They have his description, near enough, and one of them has his name.',
  options: [
    o('Hand him over', null, '+10 coin bounty. He is gone. Every other follower loses 1 Patience.'),
    o('Pay his fine', '8 coin', 'He is yours: he takes no wage from now on.'),
    o('Say he has been with you all month', null, 'They go away. If you are Branded they take you both: lose 6 Health, and he is gone anyway.', { attr: ['presence', 3] }),
    o('Let him settle it his way', null, 'The next fight in this place is the Watch, with the Term Beside Someone: him.'),
  ] });

unknown({ id: 'woman-claims-the-child', name: 'A Woman Claims the Child', tier: 1, fits: ['town'], sk: 'judge', needs: { follower: 'foundling' }, reads: ['patience'], where: 'Also a hamlet.', up: 'follower',
  line: 'She says the Foundling is hers. The child says nothing at all.',
  hint: 'Somebody wants your foundling. The child has a say, if you ask.',
  text: 'She has the right hair and a name for the child. The child does not answer to it.',
  options: [
    o('Give her up', null, 'Her card leaves your deck. 2 Name, and the woman presses a Tooth Charm on you.'),
    o('Ask the child', null, 'If her Patience is 2 or more she takes your hand, and it is full from now. If it is 1, she goes with the woman.'),
    o('Look at the woman’s hands', null, 'No mother: a procuress. She leaves quickly. The Foundling’s card is upgraded: she has decided whose she is.', { attr: ['wits', 3] }),
    o('Refuse', null, 'She curses you before the whole street: Ill-Wished joins your deck until the way out of the next place.'),
  ] });

// ---- traits, cards, and the name you carry
unknown({ id: 'old-comrade', name: 'An Old Comrade', fits: ['hold', 'war'], sk: 'recognised', who: 'sergeant', reads: ['law'],
  line: 'The sergeant of the gate stares, then says a name you stopped using.',
  hint: 'Somebody here knew you, or thinks so.',
  text: 'He is sure of it. He has the day and the field.',
  options: [
    o('Answer to it', null, 'He vouches for you. Services in this place cost nothing, and the law of the place is not pressed on you once.', { any: [{ card: 'oath' }, { trait: 'oathbound' }, { hero: 'sworn' }] }),
    o('Buy him a drink and listen', '3 coin', 'The enemy at the way out is shown, and so is the next fight step.'),
    o('Be that man', null, 'You draw his back pay: 12 coin. And his enemies: the mark Turncoat.', { attr: ['presence', 3], foul: true }),
  ] });

unknown({ id: 'dog-that-growls', name: 'The Dog That Growls', tier: 1, fits: ['holy', 'town'], sk: 'recognised', needs: { any: [{ trait: 'pactbound' }, { cardType: ['curse', 3] }] }, who: 'witchfinder', best: true, reads: ['traitPrice'],
  line: 'A witchfinder’s dog has stopped in the road and will not look away.',
  hint: 'What is in your deck can be smelled. The man on the leash is paid by the head.',
  text: 'The witchfinder follows the dog’s eyes to you, and opens his book.',
  options: [
    o('Bribe the man, not the dog', '12 coin', 'He was never here.'),
    o('Stare him down', null, 'He calls the dog off, and remembers. 1 Name.', { attr: ['presence', 4] }),
    o('Submit to the needle', '6 Health', 'He finds nothing he can use and pays for his error: 10 coin and a Letter of Passage. If you are Pact-bound he finds it: you are Branded, and he is the next fight.'),
    o('Run', null, 'He is the fight at this place’s way out, one level up.'),
  ] });

unknown({ id: 'do-you-know-the-words', name: 'Do You Know the Words', tier: 1, fits: ['town', 'wild'], sk: 'next-fight', needs: { any: [{ cardType: ['curse', 1] }, { attr: ['wits', 4] }] }, reads: ['deckPay'], where: 'Also a hamlet.',
  line: 'A woman asks, low, whether you know the words.',
  hint: 'A curse is wanted. It can be lent, taught, or replaced with steel.',
  text: 'Her husband’s killer is still walking about, three streets from here.',
  options: [
    o('Say them for her', null, 'One curse card of your choice sits out your next two fights. She pays 12 coin. The man she means is in this place: the enemy at the next fight begins with 6 Hex.', { cardType: ['curse', 1] }),
    o('Teach her the words', null, 'The card leaves your deck for good. She gives the only thing she has, her husband’s Signet Ring, and you gain 2 Name.', { cardType: ['curse', 1] }),
    o('Tell her words will not do it', null, 'She pays 8 coin for the other thing. The next fight in this place takes the Term Blood Price.', { slot: 'hand' }),
  ] });

unknown({ id: 'the-oath-called-in', name: 'The Oath Called In', tier: 1, fits: ['hold', 'holy', 'war'], sk: 'next-fight', needs: { card: 'oath' }, reads: ['oaths'], up: 'earned',
  line: 'A woman holds out a ring and says the house is calling its oaths.',
  hint: 'An Oath in your deck was sworn to somebody. They are asking.',
  text: 'It is the right ring. You had hoped the house was dead.',
  options: [
    o('Go', null, 'The next fight in this place is hers to name: one level up, and shown. Win it, and your Oath card is upgraded.'),
    o('Send coin in your place', '12 coin', 'Scutage. It is accepted, this once.'),
    o('Say the lord is dead and the oath with him', null, 'Your Oath card becomes a Broken Oath.'),
  ] });

unknown({ id: 'the-bones-are-known', name: 'The Bones Are Known', tier: 1, fits: ['town', 'outcast', 'war'], sk: 'recognised', needs: { any: [{ card: 'bones' }, { card: 'pact' }] }, who: 'cutpurse',
  line: 'A gambler sees the set in your pouch and asks where you got it.',
  hint: 'A card of yours is known to somebody who can improve it, or wants it.',
  text: 'He asks politely, the way people ask about a scar.',
  options: [
    o('Have him weight them', '6 coin', 'Knucklebones falls your way two times in three from now on. In any wager your odds are 10% worse: people who know dice know these.'),
    o('Play him for his own set', '8 coin staked', 'An even chance, shown. Win: a second Knucklebones joins your deck, and your stake back. Lose: the stake.'),
    o('Sell him yours', null, '+18 coin. The card leaves your deck.'),
  ] });

unknown({ id: 'they-have-heard-of-you', name: 'They Have Heard of You', tier: 1, fits: ['any'], sk: 'recognised', needs: { name: 8 }, who: 'duelist', depth: 'mid',
  line: 'A young man with a new sword has been waiting for your name.',
  hint: 'A name draws challengers. Refusing has a price in the same coin.',
  text: 'He has practised what he is going to say. He says it badly.',
  options: [
    o('Give him his fight', null, 'A fight step is added next: the Duellist, at the place’s level, Before Witnesses. Win: 3 Name. Lose or yield: 5 Name gone.'),
    o('Talk him out of it', null, 'He follows you instead: the Squire, if you have room. If not, he goes home alive, and you gain 1 Nerve.', { attr: ['presence', 3] }),
    o('Walk past him', null, 'He tells it his way. Lose 2 Name.'),
  ] });

unknown({ id: 'nobody-in-particular', name: 'Nobody in Particular', tier: 1, fits: ['town', 'hold'], sk: 'impersonate', needs: { nameMax: 2 }, depth: 'early', best: true,
  line: 'The porter waves you in with the day-labourers. Nobody looks at your face.',
  hint: 'Being nobody opens the back of the house.',
  text: 'Somebody hands you a basket. Nobody asks whose man you are.',
  options: [
    o('Go where the labourers go', null, 'The kitchens. Heal 8, and bread for the road: one pot of salve’s worth.'),
    o('Go where the labourers may not', null, 'The counting room, briefly: 12 coin.', { attr: ['finesse', 3], foul: true }),
    o('Listen', null, 'What servants know: the whole map of this place is shown, with the enemy at the way out.'),
    o('Carry something heavy somewhere important', null, 'A Letter of Passage, from a steward who thinks he hired you.', { attr: ['might', 2] }),
  ] });

unknown({ id: 'kin-of-the-brand', name: 'Kin of the Brand', tier: 1, fits: ['outcast', 'town'], sk: 'recognised', needs: { trait: 'marked' }, who: 'cutpurse',
  line: 'A man shows you his palm. It has the same letter burned in.',
  hint: 'The Brand is a welcome, to some.',
  text: 'He asks which assize, and laughs at the answer.',
  options: [
    o('Share his fire', null, 'Heal 6, and 10 coin from the cache he shows you.'),
    o('Take the job he offers', null, 'A fourth door stands among the next three here: The Tithe Barn by Night, with one Watch fewer.'),
    o('Ask how he hides it', '8 coin', 'A glove and a manner. In towns and holds your Brand costs you nothing until your next yield or your next foul act.'),
  ] });

unknown({ id: 'the-stones-hum', name: 'The Stones Hum', tier: 1, fits: ['ruin'], sk: 'recognised', needs: { trait: 'touched' },
  line: 'A hum at a pitch only you seem to hear, from under one stone.',
  hint: 'What came out of the barrow with you has kin here.',
  text: 'It is not unfriendly. It is not anything you have a word for.',
  options: [
    o('Dig where it hums', '3 Health; nothing with a Shovel', 'A hoard jar: 16 coin. No Dread: it wanted to be found by you.'),
    o('Put your ear to it and wait', '1 Nerve', 'It tells you what walks here: every fight step in this place is shown.', { nerve: 1 }),
    o('Walk away from it', null, 'It lets go. You are Barrow-touched no longer: your maximum Health is 2 more, and the dark is only dark again.', { attr: ['will', 3] }),
  ] });

unknown({ id: 'a-better-offer', name: 'A Better Offer', tier: 1, fits: ['war', 'hold'], sk: 'judge', needs: { trait: 'forhire' },
  line: 'A man from the other side sits down, uninvited, and sets down a purse.',
  hint: 'You are for hire, and somebody has noticed.',
  text: 'He names a figure, and it is more than the one you agreed to.',
  options: [
    o('Take it, and change sides', null, '+14 coin. The enemy at the next fight here is swapped for one who serves the lord you just left. The mark Turncoat.'),
    o('Stay bought', null, '1 Name, and your own side hears of it: 6 coin.'),
    o('Take both purses', null, '+22 coin. The mark Turncoat, and the next fight here is one level harder: both sides came.', { foul: true }),
  ] });

unknown({ id: 'somebody-knows-what-you-want', name: 'Somebody Knows What You Want', tier: 1, fits: ['town', 'hold', 'holy'], sk: 'oracle', needs: { ambition: 'any' },
  line: 'A clerk says the name of the thing you are after, and waits.',
  hint: 'Your ambition has a market. You can buy into it, or sell out.',
  text: 'He says it quietly, as a man does who has said it to others.',
  options: [
    o('Buy what he knows', '10 coin', 'The next step of your ambition may be done at the next three doors of this place, whatever kind of place it asks for.'),
    o('Sell him what you know', null, '+15 coin. Your ambition is struck out, and you choose a new one of three.'),
    o('Ask who else is asking', null, 'A rival is after the same thing, and is shown: the gate fight of the place where your next step lies. Forewarned, you have 1 more Effort in that fight’s first round.', { attr: ['wits', 3] }),
  ] });

unknown({ id: 'you-carry-too-much', name: 'You Carry Too Much', tier: 1, fits: ['holy', 'wild'], sk: 'deck-edit', needs: { deckMin: 16 }, who: 'hedge-priest', reads: ['deckPay'],
  line: 'A hermit watches you climb the hill and says so.',
  hint: 'A thick deck can be thinned. He has views on where to start.',
  text: 'He has been counting your pack, your followers, and something else you cannot see.',
  options: [
    o('Let him take what he likes', null, 'He removes three cards from your deck: the three you have played least in this life. They are shown before you agree.'),
    o('Choose one to put down', '3 Health', 'Remove one card of your choice.'),
    o('Tell him to carry it, then', null, 'He laughs, and does: one burden leaves your deck and is his.', { attr: ['presence', 3], burden: 'any' }),
  ] });

// ---- open to anybody; what you carry opens more
unknown({ id: 'hue-and-cry', name: 'Hue and Cry', fits: ['town', 'hold'], sk: 'stranger', who: 'cutpurse', reads: ['traitPrice'],
  line: 'A girl runs past with the Watch thirty yards behind.',
  hint: 'A thief and her hunters. Whichever you help will remember.',
  text: 'She looks at you once as she passes, and that is the whole of her plea.',
  options: [
    o('Trip her', null, '+8 coin from the Watch. She knew your face: the mark Informer.', { attr: ['finesse', 2] }),
    o('Point the wrong way', null, 'She leaves a purse where you will find it: 11 coin. If you are Branded the Watch does not believe you: lose 4 Health, and there is no purse.'),
    o('Step into a doorway with her', null, 'She is hidden. Light-Fingers follows you, if you have room; if not, the mark Owed a Turn.', { any: [{ attr: ['presence', 3] }, { item: 'cloak' }] }),
  ] });

unknown({ id: 'beggars-at-the-gate', name: 'Beggars at the Gate', fits: ['town'], sk: 'recognised', reads: ['purse'],
  line: 'Forty beggars, and every one can hear a purse from across the street.',
  hint: 'A full purse is heard. An empty one is welcome.',
  text: 'They close in without seeming to move.',
  options: [
    o('Give', '10 coin', '2 Name. They tell you what is seen from the gutter: every “?” in this place is turned face up.', { coin: 10 }),
    o('Shoulder through', null, 'Might 3 or more: nothing. Less: a hand finds your purse, and a fifth of your coin is gone.'),
    o('Sit down with them', null, 'They share. Heal 5, and the mark Owed a Turn: beggars are everywhere.', { coinMax: 3 }),
    o('Throw one coin a long way', '1 coin', 'They go after it.', { attr: ['wits', 3] }),
  ] });

unknown({ id: 'horn-in-the-trees', name: 'A Horn in the Trees', fits: ['wild'], sk: 'impersonate', art: 'hunting-horn',
  line: 'A hunting horn, close, then answered from the other side of you.',
  hint: 'A lord’s hunt. You can be a beater, a guest, or elsewhere.',
  text: 'Hounds, somewhere to the left. Whatever they are after is coming this way first.',
  options: [
    o('Stand in the open and be seen', null, 'They take you for a beater: 4 coin, and a place at the fire (heal 6). Name 6 or more: a place at the table instead (heal 10, and 1 Name).'),
    o('Answer it', null, 'They take you for one of theirs. You are in at the kill: a haunch (heal 10), and the enemy at the next gate is shown.', { item: 'horn' }),
    o('Get off the path', null, 'It passes. You find what they were hunting, dead of its wounds in a thicket: a hide worth 9 coin.', { attr: ['finesse', 3] }),
  ] });

unknown({ id: 'a-quiet-offer', name: 'A Quiet Offer', fits: ['town', 'hold', 'holy', 'outcast'], sk: 'law-bend', reads: ['law'],
  line: 'A man in a doorway says the law here is a fine thing.',
  hint: 'The law of the place has an edge. Somebody sells the map of it.',
  text: 'And that he happens to know where it stops.',
  options: [
    o('Pay him', '10 coin', 'For one step of your choosing in this place, the law of the place does not hold for you.'),
    o('Ask how he knows', '4 coin', 'He is the reeve’s cousin. He tells you what the law is really for: every “?” here that touches the law is turned face up.', { attr: ['wits', 3] }),
    o('Report him', null, '+6 coin from the reeve. The mark Informer.'),
  ] });

unknown({ id: 'you-saw-it-done', name: 'You Saw It Done', fits: ['any'], sk: 'witness', reads: ['law'],
  line: 'You watched somebody break the law of the place. He knows you watched.',
  hint: 'You hold something over a stranger. Silence, a price, or the reeve.',
  text: 'He is standing very still, the way a man does who is deciding something.',
  options: [
    o('Say nothing', null, 'He stands beside you at this place’s way out: Beside Someone (10 Health, dealing 4 a round).'),
    o('Name your price', null, '+12 coin. He pays, and tells his friends your face: the next fight here is one level harder.', { foul: true }),
    o('Tell the reeve', null, '+8 coin, and the law of the place is not pressed on you once. The mark Informer.'),
  ] });

unknown({ id: 'funeral-with-no-bearers', name: 'A Funeral With No Bearers', fits: ['outcast', 'town'], sk: 'work', reads: ['waive'], where: 'A plague year.',
  line: 'A coffin on trestles in the road, a priest, and nobody willing to lift.',
  hint: 'A corpse needs carrying. Why nobody will is a question.',
  text: 'The priest has stopped asking. He is only waiting now.',
  options: [
    o('Lift', null, '2 Name. Unless your Will is 3 or more, a Dread joins your deck for the next fight.', { attr: ['might', 2] }),
    o('Pay boys to lift', '4 coin', '1 Name.'),
    o('Ask what he died of', null, 'Not the plague: a knife. The family pays 10 coin for you to stop asking. Or keep asking: 3 Name, and the mark Saw Too Much.', { attr: ['wits', 3] }),
  ] });

unknown({ id: 'weeping-statue', name: 'The Weeping Saint in the Niche', fits: ['holy', 'town'], sk: 'witness',
  line: 'A saint in a niche, weeping. A queue. A friar with a bowl.',
  hint: 'A miracle, with a queue. Faith, a sharp eye, or the bowl.',
  text: 'The tears are real water. Where it comes from is the question nobody is asking.',
  options: [
    o('Queue, and pay', '3 coin', 'Gain 1 Nerve. If you carry Dread, one leaves.'),
    o('Look behind the niche', null, 'A pipe and a sponge. Say so: the crowd is not grateful (lose 2 Name here) and the friar is ruined. Or let him buy your silence: 10 coin.', { attr: ['wits', 3] }),
    o('Take the bowl', null, '+13 coin. The mark Alms-Thief.', { foul: true }),
  ] });

unknown({ id: 'sack-that-moves', name: 'A Sack That Moves', fits: ['wild', 'war'], sk: 'stranger', step: ['unknown', 'road'],
  line: 'A sack by the road, tied at the neck. It moves when you stop.',
  hint: 'Somebody’s prisoner, left a moment. Rescue, ransom, or patience.',
  text: 'Whoever left it has not gone far. There is a fire still warm.',
  options: [
    o('Cut it open', null, 'A boy of twelve, well dressed, gagged. A Promise joins your deck: bring him to a hold within two places. Kept: it becomes a Rare card, with 25 coin and 3 Name.'),
    o('Wait and see who comes back for it', '1 Nerve', 'Two men. They pay 8 coin for you to have seen nothing. Or fight them at once (Footpads, one level up) for the boy and the Promise.', { nerve: 1 }),
    o('Walk on', null, 'A Dread joins your deck for the next fight.'),
  ] });

unknown({ id: 'shelter-already-taken', name: 'Shelter Already Taken', fits: ['wild', 'ruin'], sk: 'stranger', step: ['unknown', 'road'],
  line: 'The only dry place for a mile has a fire in it already.',
  hint: 'Rest, if the men at the fire agree, or are made to.',
  text: 'Three men round it. None of them gets up.',
  options: [
    o('Buy a place', '4 coin or a pot of salve', 'Heal 6. One of them talks: the obstacle on your next road is named.'),
    o('Take it', null, 'They go. Heal 8. One of them will remember this at a worse time: the next fight in this place is an Ambush.', { any: [{ attr: ['presence', 4] }, { attr: ['might', 4] }] }),
    o('Sleep in the rain', '4 Health', 'Gain 1 Nerve.'),
    o('Look as harmless as you are', null, 'They make room without being asked, and one of them gives you his second blanket. Heal 6.', { attrMax: ['might', 1] }),
  ] });

unknown({ id: 'the-cart-stops-for-you', name: 'The Cart Stops for You', fits: ['outcast', 'town'], sk: 'impersonate', tier: 2, needs: { hurt: true }, who: 'plague-doctor',
  line: 'The dead-cart stops beside you. The driver has made an honest mistake.',
  hint: 'You look near enough dead to ride with them.',
  text: 'He has the hook out before he sees your eyes move.',
  options: [
    o('Climb on and lie still', '1 Nerve', 'Through the line and every gate. The next fight step in this place is not fought now: its enemy is at the way out as well, under the Term No Breath Between. A Dread sits in your deck until then.', { nerve: 1 }),
    o('Correct him', null, 'He is embarrassed, and generous: a pot of salve and a ride (heal 4).', { attr: ['presence', 3] }),
    o('Tell him about a house you passed', null, '+5 coin.'),
  ] });

unknown({ id: 'stranger-at-your-fire', name: 'A Stranger at Your Fire', fits: ['wild', 'uncanny'], sk: 'stranger', who: 'lantern-ghost', step: ['unknown', 'road'],
  line: 'He asks to share your fire. The fire throws no shadow off him.',
  hint: 'A guest who is not what he seems. He keeps the old rules about guests.',
  text: 'He is courteous. He stands just outside the light until he is asked.',
  options: [
    o('Share food', 'a pot of salve, or 4 Health of your own rations', 'He is gone by morning. So is the first obstacle on your next road: he walked it for you.'),
    o('Ask him his name', null, 'He tells you, and you wish he had not: a lasting Dread. But he owes you for the asking: one burden of another kind leaves your deck.', { attr: ['will', 3] }),
    o('Refuse him', null, 'He stands at the edge of the light all night. Your next rest heals nothing.'),
  ] });

unknown({ id: 'ox-in-the-mire', name: 'An Ox in the Mire', fits: ['water', 'wild'], sk: 'work', step: ['unknown', 'road'],
  line: 'Belly-deep in the marsh, and a carter who has run out of words.',
  hint: 'A man’s living is sinking. Strength, a rope, or a hard bargain.',
  text: 'The cart is sound and the load is dry. The ox has given up.',
  options: [
    o('Haul', null, 'It comes out. He carries you: the first obstacle on your next road costs nothing. And cheese: heal 5.', { any: [{ attr: ['might', 3] }, { item: 'rope' }, { follower: 'ox' }] }),
    o('Butcher it where it stands and split the meat', null, 'Heal 10. He is ruined, and says so. Lose 1 Name.'),
    o('Buy the load off him, since he cannot move it', '6 coin', 'It is salt: three measures, each a pack good.'),
  ] });

unknown({ id: 'apology-with-a-knife', name: 'An Apology With a Knife', fits: ['town', 'outcast'], sk: 'stranger', tier: 2, who: 'assassin', depth: 'mid',
  line: 'A knife at your ribs, and a name. Not yours. He apologises.',
  hint: 'A professional owes you for a fright. He pays in his own trade.',
  text: 'He puts the knife away and says these things happen in the dark.',
  options: [
    o('Accept the apology', null, '+10 coin, for the fright.'),
    o('Ask him for a name off your own list', null, 'One ill mark of your choice is struck from you. He does it for nothing, to square it.', { mark: 'any' }),
    o('Ask how it is done', '8 coin', 'Choose a Rare Foul card of three.', { foul: true }),
  ] });

unknown({ id: 'spilled-wine', name: 'Spilled Wine', fits: ['town', 'hold'], sk: 'next-fight', who: 'duelist', reads: ['patience'],
  line: 'Your elbow, his wine, his sleeve. He is already taking off a glove.',
  hint: 'An insult. It can be fought, paid, swallowed, or handed to somebody else.',
  text: 'The room has gone quiet in the way rooms do.',
  options: [
    o('Meet him', null, 'A fight step is added next: the Duellist, To First Blood, For a Stake of 15 coin a side.'),
    o('Pay for the wine and the sleeve', '6 coin', 'He is content.'),
    o('Apologise', null, 'Lose 2 Name.'),
    o('Send your second', null, 'They meet him for you, and win: 15 coin. Their card sits out the rest of this place, and they lose 1 Patience for being lent.', { any: [{ follower: 'hired' }, { follower: 'squire' }, { follower: 'knight' }] }),
  ] });

unknown({ id: 'magistrate-needs-a-witness', name: 'The Magistrate Needs a Witness', fits: ['town', 'hold'], sk: 'witness', who: 'magistrate', reads: ['oaths', 'law'],
  line: 'He needs one more witness to something you did not see.',
  hint: 'A false oath pays. A true one has a different price.',
  text: 'The accused is in the dock already, and has the look of a man who knows the count.',
  options: [
    o('Swear to it', null, '+14 coin. Every Oath in your deck breaks.', { foul: true }),
    o('Refuse, aloud', null, '2 Name. The accused’s kin find you later: the mark Owed a Turn.'),
    o('Ask to read the deposition', null, 'It is forged, and badly. He pays 20 coin to have it back. Or keep it: the law of this place is not pressed on you at all.', { attr: ['wits', 3] }),
  ] });

unknown({ id: 'deserters-court', name: 'The Deserters’ Court', fits: ['war', 'outcast'], sk: 'judge', who: 'deserter',
  line: 'They are trying one of their own, and want a stranger to judge.',
  hint: 'A judgement to give among desperate men. All of them are armed.',
  text: 'He is charged with stealing from the common pot. He says the pot was light before he touched it.',
  options: [
    o('Guilty', null, 'They hang him and split his share with you: 9 coin. A Dread joins your deck for the next fight.'),
    o('Not proven', null, 'He lives. The mark Owed a Turn. The others think you soft: the next fight here is an Ambush.'),
    o('Fine him, and keep the fine as the court’s fee', null, '+6 coin, and both sides call it fair: 1 Name.', { attr: ['presence', 3] }),
    o('Look in the pot', null, 'It was the captain. Say so, and they have a new captain by morning, who pays his debts: 8 coin, and a Deserter beside you in the next fight here.', { attr: ['wits', 3] }),
  ] });

unknown({ id: 'toll-you-could-collect', name: 'A Toll You Could Collect', fits: ['water', 'hold'], sk: 'impersonate', step: ['unknown', 'road'], where: 'A crossing, a bridge, a gatehouse.',
  line: 'The toll-house is empty, the chain is up, and a merchant’s train is coming.',
  hint: 'Nobody is at the chain. Somebody could be.',
  text: 'Six wagons. The factor already has his purse out, from habit.',
  options: [
    o('Stand at the chain and hold out your hand', null, '+15 coin. The real keepers hear of it: the Toll-Men are the gate fight at your next crossing.', { foul: true }),
    o('Lower the chain for them', null, 'The factor is pleased: 4 coin, and a seat on a wagon. No obstacle on your next road.'),
    o('Ask where the keeper is', null, 'In the ditch, with his throat cut: whoever did it is waiting up the road for the train. The factor hires you on the spot: the next fight is Beside Someone (his guards: 14 Health, dealing 5), and pays 10 coin more.', { attr: ['wits', 3] }),
  ] });

unknown({ id: 'somebody-who-knows-births', name: 'Somebody Who Knows About Births', fits: ['town', 'outcast'], sk: 'work', where: 'Also any hamlet.',
  line: 'A man runs out of a house and asks if anybody knows about births.',
  hint: 'A hard labour. Skill is wanted, and will be remembered.',
  text: 'Nobody in the street answers. Some of them look at you because you stopped.',
  options: [
    o('Go in', null, 'It goes well. They name the child for you: 3 Name, heal 6, and the mark Owed a Turn. The Crone knows what to charge as well: 8 coin.', { any: [{ hero: 'crone' }, { follower: 'herbwife' }, { follower: 'surgeon' }, { attr: ['wits', 4] }] }),
    o('Fetch somebody who does', 'Delay 1', '1 Name.'),
    o('Keep the husband out of the room', null, 'He thanks you for it afterwards: 4 coin.', { attr: ['might', 2] }),
  ] });

unknown({ id: 'man-in-the-cage', name: 'The Man in the Cage', fits: ['hold', 'war', 'town'], sk: 'stranger', who: 'gaoler', step: ['unknown', 'road'], reads: ['law'],
  line: 'A gibbet cage by the road. The man in it is still alive.',
  hint: 'A condemned man, not yet dead. Water, a lock, or a stone.',
  text: 'There is a placard. There is a small heap of stones, for the convenience of travellers.',
  options: [
    o('Give him water', 'a pot of salve, or 2 Health of your own ration', 'He tells you where it is: a cache is added to the next three doors of this place (14 coin).'),
    o('Break the lock', null, 'He follows you: Light-Fingers, if you have room; if not, a Deserter beside you for this place. Where the law is a peace, or at any hold, you are Branded for it.', { any: [{ item: 'picks' }, { item: 'crowbar' }, { attr: ['might', 4] }] }),
    o('Throw a stone, like everybody else', null, 'Gain 1 Nerve. That is the arrangement.'),
  ] });

unknown({ id: 'an-army-passes', name: 'An Army Passes', fits: ['war', 'town'], sk: 'scarcity', step: ['unknown', 'road'],
  line: 'A column four hours long. You stand in the ditch and watch it.',
  hint: 'An army on your road. It can be sold to, followed, counted, or gleaned.',
  text: 'Foot, then wagons, then the engines in pieces, then the people who follow armies.',
  options: [
    o('Sell to it', null, 'Sutlers pay double: 6 coin a pot of salve, up to three.', { salve: 1 }),
    o('Fall in at the rear', null, 'No obstacle on your next road, and the gate fight there is one level easier: they went through first. They took everything first, too: the first doors there are two, not three.'),
    o('Count it', null, 'Somebody will pay to know: 14 coin at the next hold.', { attr: ['wits', 3] }),
    o('Pick up what it drops', null, 'A piece of Common gear. A straggler notices: the next fight here is an Ambush.'),
  ] });

unknown({ id: 'plough-turns-up-a-hoard', name: 'The Plough Turns Up a Hoard', fits: ['wild', 'ruin'], sk: 'judge', where: 'Farmed land over something older. Also any hamlet.', art: 'hoard-jar',
  line: 'A pot of old silver, and a ploughman who has told nobody yet.',
  hint: 'Somebody else’s luck, not yet decided. You could decide it.',
  text: 'He has his foot on it. He would like you to walk on.',
  options: [
    o('Help him decide', null, 'Halves: 14 coin.', { attr: ['presence', 3] }),
    o('Take it', null, '+28 coin. He goes to the reeve: you are Branded.', { foul: true }),
    o('Tell him the law: it is the lord’s', null, 'He curses you and takes it to the keep. The castellan’s finder’s fee is 8 coin, and one free service at the next hold.'),
    o('Tell him what it is', null, 'Grave silver. He drops it. Take it yourself, with a lasting Dread; or bury it again: 2 Name.', { any: [{ trait: 'touched' }, { trait: 'sight' }] }),
  ] });

unknown({ id: 'your-reflection-is-late', name: 'Your Reflection Is Late', fits: ['uncanny', 'water'], sk: 'swap', tier: 3, depth: 'mid',
  line: 'In the pool, your reflection moves a moment after you do.',
  hint: 'Something that looks like you wants a trade. Or wants out.',
  text: 'It puts its hand to the surface from underneath, and waits for yours.',
  options: [
    o('Reach in', null, 'Your highest attribute is 1 less and your lowest is 1 more.'),
    o('Ask what it wants', null, 'Out. Let it: The One Who Wears Your Face is the gate fight of the next place but one, and is shown. Its spoils are a copy of any card in your deck, upgraded.', { attr: ['will', 3] }),
    o('Throw a stone', null, 'It flinches late. Lose 1 Nerve; a Dread joins your deck for the next fight.'),
  ], up: 'chosen' });

unknown({ id: 'tapping-from-the-other-side', name: 'Tapping From the Other Side', fits: ['under'], sk: 'work', art: 'rockfall',
  line: 'A fall of rock, and tapping from behind it. Three taps, then three.',
  hint: 'Men behind a rockfall. Digging costs; so does listening.',
  text: 'It is slower than it was when you first heard it.',
  options: [
    o('Dig', '5 Health; 2 with a Shovel', 'Three miners. They share what they have: 9 coin, a Horn Lantern, and the way: the next step in this place is shown, and may be swapped with the one after.'),
    o('Shore it first, then dig', 'Delay 1', 'The same, and no Health lost.', { any: [{ attr: ['wits', 3] }, { item: 'rope' }] }),
    o('Listen to it stop', null, 'A lasting Dread. Their tools are by the fall: a Shovel or a Crowbar, for the pack.'),
  ] });

unknown({ id: 'two-headed-calf', name: 'A Calf With Two Heads', fits: ['town', 'wild'], sk: 'next-fight', where: 'Any hamlet.',
  line: 'Born at dawn. The village wants a stranger to say what it means.',
  hint: 'An omen to read aloud. You will be held to the reading.',
  text: 'They have all had a look. Now they are looking at you.',
  options: [
    o('A good omen', null, 'They feast you: heal 8, and 1 Name. You have staked it on your next fight here: yield that, and you are Branded as a false prophet.', { attr: ['presence', 3] }),
    o('A bad omen', null, 'They pay you to take it away: 6 coin. It is yours: Ill-Wished joins your deck until this place’s way out.'),
    o('It is a calf', null, 'The priest is annoyed and the farmer relieved: 4 coin, and veal (heal 6).', { attr: ['wits', 3] }),
  ] });

unknown({ id: 'smugglers-lantern', name: 'Three Flashes From the Water', fits: ['water'], sk: 'witness', where: 'A coast, an estuary.', art: 'lantern',
  line: 'A shuttered lantern out on the water. Somebody ashore is meant to answer.',
  hint: 'A landing, waiting for a signal. Yours would do.',
  text: 'Three flashes, then dark, then three again. Nobody on the beach but you.',
  options: [
    o('Answer it', null, 'They land their cargo on you. Carry it to the cave: 12 coin, and one card of your choice sits out your next fight. Or keep a cask and run: 2 Nerve, and they are the next fight.', { any: [{ item: 'lantern' }, { item: 'torch' }] }),
    o('Watch where they land it', null, 'A cache is added to the next three doors of this place: 15 coin, and foul.', { attr: ['finesse', 3] }),
    o('Tell the harbour reeve', null, '+8 coin. The mark Informer.'),
  ] });

// ---- a card made better
unknown({ id: 'master-fallen-low', name: 'A Master Fallen Low', fits: ['town', 'outcast', 'war'], sk: 'deck-edit', who: 'duelist', up: 'random',
  line: 'A drunk in the gutter corrects your grip as you step over him.',
  hint: 'A ruined teacher. A card bettered, clearly or otherwise.',
  text: 'He is right about the grip. He was somebody, and it shows through.',
  options: [
    o('Stand him a drink', '2 coin', 'One card in your deck, picked at random, is upgraded. He cannot recall which he was talking about, and you find out when you draw it.'),
    o('Sober him up first', '8 coin', 'Upgrade one card of your choice.'),
    o('Give him a place by your fire', null, 'The Old Master follows you (0 Effort: the next card you play this round is played as if upgraded). He drinks 2 coin at every way out.', { room: true }),
  ] });

unknown({ id: 'book-left-open', name: 'A Book Left Open', fits: ['holy', 'ruin'], sk: 'deck-edit', art: 'chained-book', up: 'type',
  line: 'Open on the lectern. Whoever was reading left in a hurry.',
  hint: 'A page of somebody’s learning. More, for those who can follow it.',
  text: 'The candle beside it has burned down an inch since they left.',
  options: [
    o('Read the page it is open at', null, 'One trick card in your deck, picked at random, is upgraded.'),
    o('Read on', null, 'Upgrade one trick or curse card of your choice.', { attr: ['wits', 3] }),
    o('Find out why the reader left', '1 Nerve', 'The next “?” in this place is turned face up, and it is what the reader ran from: you may pass it by.', { nerve: 1 }),
  ] });

// ---- once in many lives
unknown({ id: 'the-white-hart', name: 'The White Hart', fits: ['wild'], sk: 'temptation', tier: 4,
  line: 'It stands in the ride and looks at you as if by appointment.',
  hint: 'A thing out of the old stories. It can be followed, killed, or knelt to.',
  text: 'Forty paces off. It is in no hurry, and nothing else in the wood is making a sound.',
  options: [
    o('Follow it', null, 'You leave this place at once, by no gate: no fight at the way out, no spoils. One of your next three roads is the Hart’s Lawn: a place with no fights and three doors, each of them Rare.'),
    o('Loose at it', null, 'It dies like a deer. The hide is 40 coin and 5 Name, and you are the Hart-Slayer: the gate fight of every wild place is two levels up, for good.', { any: [{ item: 'bow' }, { item: 'crossbow' }] }),
    o('Kneel', null, 'Heal to full, and every Wound is mended. It does not come again in this life.'),
    o('Send the Hound', null, 'The Hound does not come back. In his place in your deck: The White Hound, 0 Effort, deal 10 and gain 10 Guard.', { follower: 'hound' }),
  ] });

unknown({ id: 'black-pilgrimage-passes', name: 'The Black Pilgrimage Passes', fits: ['holy', 'uncanny', 'war'], sk: 'temptation', tier: 4, step: ['unknown', 'road'], depth: 'late',
  line: 'A column of walkers, grey to the knees. None of them is breathing.',
  hint: 'The dead on their own road. They carry things. They can carry yours.',
  text: 'They are going the other way, at the pace of people with a long way still to go.',
  options: [
    o('Lay your burdens on the cart', null, 'Every burden leaves your deck. One card of your highest rarity goes with them: the cart does not take only what you choose.'),
    o('Walk a mile with them', 'all your Nerve', 'You are shown every fight between here and the way out of the next place. One walker falls in beside you and stays: a lasting Dread, and while it is in your hand the Dead deal 4 less.'),
    o('Take a thing off the cart', null, 'A Rare card, a piece of Rare gear, or 30 coin: somebody’s. Its owner is among them, and turns round: the Black Pilgrimage is the fight at this place’s way out.', { foul: true }),
    o('Stand aside with your eyes down', null, 'They pass. Gain 1 Nerve, for having seen it and still being here.'),
  ] });

unknown({ id: 'grave-with-your-name', name: 'A Grave With Your Name on It', fits: ['ruin', 'holy', 'war'], sk: 'temptation', tier: 3, reads: ['lastLife'], art: 'shovel', best: true,
  line: 'The stone is not old. The name is the one you had last time.',
  hint: 'Your last life, under a stone. What it carried, and what killed it.',
  text: 'Somebody buried you decently. You find you would like to know who.',
  options: [
    o('Dig', '4 Health; nothing with a Shovel', 'What your last life died holding: take one piece of its gear, or one card from its deck.'),
    o('Leave something on it', 'one card from your deck', 'Your next life begins with that card.'),
    o('Read the rest of the stone', null, 'It says what killed you. That enemy is the fight at this place’s way out, at the level it had then, and shown. Beating it pays double.', { attr: ['wits', 2] }),
  ] });

unknown({ id: 'last-lords-muster', name: 'The Last Lord’s Muster', fits: ['hold', 'war'], sk: 'temptation', tier: 3, who: 'fallen-paladin', depth: 'late',
  line: 'A banner nobody has carried in thirty years is up over the gate.',
  hint: 'The last of the old lords is calling men. Service, a day’s hire, or a challenge.',
  text: 'Men are kneeling to it who do not kneel to anything.',
  options: [
    o('Kneel', null, 'You are the Last Lord’s Man. Every hold gives you one free service and the loan of its armoury. A third of all coin you win is his. At the gate of every fourth place his horn sounds: the fight there is his fight, one level up, Beside Someone.'),
    o('Offer your sword for this fight only', null, 'The fight at the way out is Beside Someone (his household: 20 Health, dealing 8). The spoils are his, and you are paid 20 coin.'),
    o('Ask who he is, to ask it', null, 'He likes that. A duel at once, Before Witnesses, To First Blood, against the Last Lord two levels down. Win: his sword (a Rare hand weapon) and 8 Name. Lose: 6 Name gone, and a Wound.', { name: 12 }),
  ] });

// ---- under the earth, on the water, among ruins, and where things are not right
unknown({ id: 'the-lamp-goes-out', name: 'The Lamp Goes Out', fits: ['under'], sk: 'witness', art: 'lantern',
  line: 'Not a draught. Something pinched the wick.',
  hint: 'Dark, and company in it. Light, nerve, or a civil word.',
  text: 'You can hear it breathing, or the mine breathing, which down here may be the same.',
  options: [
    o('Strike a light', null, 'It is gone before the flame is steady. You saw enough: the enemy at the next fight step is shown.', { any: [{ item: 'torch' }, { item: 'lantern' }, { item: 'candle' }, { follower: 'torchbearer' }] }),
    o('Stand still until it has finished looking', '1 Nerve', 'It moves off, knocking as it goes: it is showing you where the seam runs. A cache is added to the next door of this place (10 coin).', { nerve: 1 }),
    o('Go on by the wall', null, 'Finesse 3 or more: nothing. Less: 3 Health, on something you did not see.'),
    o('Speak to it', null, 'It answers, after a fashion. It does not like what is at the way out either: that enemy is shown, and is one level easier.', { any: [{ trait: 'touched' }, { trait: 'sight' }] }),
  ] });

unknown({ id: 'pay-day-at-the-pit', name: 'Pay Day at the Pit Head', fits: ['under', 'town'], sk: 'witness', where: 'A mine with a company store.',
  line: 'Forty miners, one tally-man, and a slate that does not add up.',
  hint: 'Men being cheated in plain sight. Arithmetic, a cut of it, or their scrip.',
  text: 'They cannot read the slate. He knows they cannot. He sees you reading it.',
  options: [
    o('Add it up aloud', null, 'He is short a fifth. The miners take it from there. One of them walks ahead of you underground: in any venture in this place, the first hazard of each kind does not count.', { attr: ['wits', 3] }),
    o('Take what he offers you to stop reading', null, '+9 coin.', { foul: true }),
    o('Buy their scrip at half', '6 coin', 'It spends as 12 coin at any door or service in this place, and nowhere else.'),
  ] });

unknown({ id: 'body-in-the-weir', name: 'A Body in the Weir', fits: ['water'], sk: 'witness', who: 'drowned-man', step: ['unknown', 'road'],
  line: 'Caught on the miller’s sluice. The miller would like it not to be.',
  hint: 'A dead man on somebody’s land. Whoever finds him pays the fine.',
  text: 'By law the parish that finds a corpse answers for it. The miller explains this to you with his purse already out.',
  options: [
    o('Pole it over the weir for him', null, '+8 coin. It is the next parish’s now. Unless your Will is 3 or more, a Dread joins your deck for the next fight.', { any: [{ attr: ['might', 3] }, { item: 'rope' }] }),
    o('Go through its coat first', null, '+9 coin, and a letter that somebody will pay to have back: the mark Saw Too Much.', { foul: true }),
    o('Fetch the reeve', null, '1 Name, and 4 coin from the reeve. No mill grinds for you in this lord’s lands: every rest at a town here heals 3 less.'),
    o('Bury him yourself, above the flood line', 'Delay 1; nothing with a Shovel', '2 Name. The next Wound you would take, you do not.'),
  ] });

unknown({ id: 'something-heavy-in-the-net', name: 'Something Heavy in the Net', fits: ['water'], sk: 'gate-key', who: 'ferryman',
  line: 'Six men on a rope, and whatever it is does not want to come.',
  hint: 'A catch nobody has seen yet. A hand on the rope, or a price paid blind.',
  text: 'They offer a share to anyone who will haul. One of them offers to sell his share now, unseen, and laughs.',
  options: [
    o('Haul', null, 'It comes up. A seventh share is yours.', { any: [{ attr: ['might', 3] }, { follower: 'ox' }] }),
    o('Buy a share unseen', '6 coin', 'A share is yours, whatever it is a share of.'),
    o('Watch how the rope hangs, then decide', null, 'You are told what is in the net before you choose to haul, to buy, or to walk on.', { attr: ['wits', 3] }),
    o('Walk on', null, 'They get it up by evening. You hear about it, at length, at the next inn.'),
  ] });

unknown({ id: 'a-door-in-the-hillside', name: 'A Door in the Hillside', fits: ['uncanny', 'wild'], sk: 'temptation', tier: 2, up: 'follower',
  line: 'A green door in a green hill, ajar. Somebody inside is playing a fiddle.',
  hint: 'A night that is longer than a night. Rest beyond price, and the price.',
  text: 'It was not here on the way up. Your followers, if you have any, have stopped well short of it.',
  options: [
    o('Go in for one dance', 'Delay 2', 'You come out healed to full, with every Wound and Weariness gone. It is later in the year. Each follower loses 1 Patience for the waiting.'),
    o('Send one of yours in', null, 'They come out at dawn, quieter. Their card is upgraded, and their Patience can never again rise above 2.', { follower: 'any' }),
    o('Lay iron on the sill', 'one weapon or tool from your gear', 'The door shuts, hard, and the fiddle stops. 2 Name in the valley below, and the mark Owed a Turn: something inside did not want to be there either.', { any: [{ slot: 'hand' }, { item: 'crowbar' }, { item: 'key' }, { item: 'shovel' }] }),
    o('Listen from here', null, 'Gain 1 Nerve. You are humming it for a week.', { attr: ['will', 3] }),
  ] });

unknown({ id: 'not-her-child', name: 'Not Her Child', fits: ['uncanny', 'town', 'wild'], sk: 'judge', where: 'Any hamlet.', tier: 1,
  line: 'A mother says the thing in the cradle is not what she bore.',
  hint: 'A child, or something left in its place. They want a stranger to say which.',
  text: 'It looks like a sick child. The whole village has an opinion, and a remedy, and the remedy is the hill.',
  options: [
    o('Say it is her child, and sick', null, 'She takes it up again. 1 Name. You are probably right.', { attr: ['presence', 3] }),
    o('Look at it properly', null, 'A fever, and bad milk. A pot of salve mends it: 3 Name, and the family’s Tooth Charm. If you have no salve to give, you can at least say so.', { any: [{ trait: 'sight' }, { hero: 'crone' }, { follower: 'herbwife' }] }),
    o('Agree to the hill', null, 'They leave it out overnight, as the old way asks. In the morning the family is sure it worked, and pays you 6 coin for your counsel. A lasting Guilt.', { foul: true }),
    o('Say nothing and go', null, 'A Dread joins your deck for the next fight.'),
  ] });

unknown({ id: 'somebody-still-lives-here', name: 'Somebody Still Lives Here', fits: ['ruin'], sk: 'stranger', who: 'charcoal-burner',
  line: 'Washing on a line between two fallen pillars. A pot, still warm.',
  hint: 'People hiding in a ruin. They know the place. They would rather not be known.',
  text: 'A man, a woman, three children, and a goat, in what was a chapter house. They owe rent somewhere, or worse.',
  options: [
    o('Share their pot, and add to it', '3 coin, or a pot of salve', 'Heal 6. They show you where not to step: in any venture in this place, the first hazard of each kind does not count.'),
    o('Ask what walks here at night', null, 'They know to the hour. Every fight step in this place is shown.', { attr: ['presence', 2] }),
    o('Tell the next hold where they are', null, '+6 coin at your next hold.', { foul: true }),
    o('Ask for the rent', null, 'It is your land they are hiding from, as it turns out. They pay what they have, 4 coin, and you may forgive the rest: 2 Name.', { trait: 'landed' }),
  ] });

unknown({ id: 'names-in-the-plaster', name: 'Names Cut in the Plaster', fits: ['ruin', 'under', 'hold'], sk: 'recognised', reads: ['lastLife'],
  line: 'Every traveller who slept here cut a name. One hand you know.',
  hint: 'A wall of names. One of them was yours, once.',
  text: 'Two hundred years of knives. Near the bottom, in a hand like your own, a name you had in another life, and an arrow scratched under it.',
  options: [
    o('Follow the arrow', '2 Health, lifting the stone', 'What that life hid here: 10 coin, or one Common card from its deck. If there was no such life, the name is a stranger’s, and the cache is 5 coin.'),
    o('Cut your name under it', null, 'Gain 1 Nerve. Your next life, reading it, begins with 2 Name.'),
    o('Read every one', null, 'One of them is the name your ambition turns on, with a date. The next step of your ambition may be done at the next door of this place.', { attr: ['wits', 3], ambition: 'any' }),
  ] });

// ---------------------------------------------------------------------------------------------------------------------
// OBSTACLES AND HAZARDS. Something in the way, on the road between places or inside one.
// ways: label, kind of cost, the price in full, what follows, what the way needs. No two ways past one obstacle cost the same kind of thing.
// An obstacle never asks “pay or do not”: one way is always open to an empty purse, and one always to a hurt body.
// ---------------------------------------------------------------------------------------------------------------------

obstacle({ id: 'washed-out-ford', name: 'The Ford Is Out', fits: ['water', 'wild'], art: 'bad-water', reads: ['weight', 'patience'],
  line: 'Brown water where the ford was, with a fence post going by in it.',
  hint: 'A river in spate. Strength, coin, patience, a rope, or somebody’s broad back.',
  ways: [
    w('Wade it', 'body', '5 Health; 2 with Might 4; 2 more in body armour above Common', 'You are across, and wet to the neck.'),
    w('Walk up to the ferry', 'coin', '4 coin', 'Across dry.'),
    w('Wait for it to drop', 'time', 'Delay 1', 'It drops by morning.'),
    w('Rig a line and go over on it', 'sheet', null, 'Across, and the line stays for the next traveller: 1 Name.', { item: 'rope' }),
    w('Cross on the Ox', 'patience', '1 Patience', 'He goes through it like a barge. He would like it noted.', { follower: 'ox' }),
  ] });

obstacle({ id: 'toll-chain', name: 'The Chain Across the Road', fits: ['hold', 'water', 'town'], who: 'toll-breaker', reads: ['purse'],
  line: 'A chain, a hut, and a man who counts your purse by its swing.',
  hint: 'A toll taken as a share. Paper, a tongue, or a strong arm go free.',
  ways: [
    w('Pay', 'coin', 'a tenth of your coin, and never less than 3', 'The chain drops.'),
    w('Show paper', 'sheet', null, 'He cannot read, but he knows a seal.', { any: [{ item: 'seal' }, { item: 'letter' }, { item: 'signet' }] }),
    w('Pay in news', 'name', null, 'You tell him what is coming up the road behind you. It is free, and he tells the next man you told him: 1 Name gone if it is not true, and you do not know that it is.', { attr: ['presence', 3] }),
    w('Break the chain after dark', 'fight', null, 'Through, tonight. The Toll-Men are the gate fight at your next hold or crossing.', { attr: ['might', 4], foul: true }),
  ] });

obstacle({ id: 'quarantine-line', name: 'The Line of Stakes', fits: ['town', 'outcast'], who: 'plague-doctor', reads: ['burdenRisk', 'law'],
  line: 'Stakes with rags on them, and sentries who keep a spear’s length off.',
  hint: 'Nobody in or out without being looked at. The sick need another way.',
  ways: [
    w('Be looked at', 'time', 'Delay 1', 'They pass you. With a Wound or The Pox in your deck they do not, and this way is shut.'),
    w('Pay a sentry to look elsewhere', 'coin', '8 coin', 'Through.'),
    w('Cross the pest-field at night', 'burden', '1 Nerve', 'Through. Unless your Will is 3 or more, The Pox joins your deck until a leech sees to it.', { nerve: 1 }),
    w('Carry for the dead-cart', 'card', null, 'Through, behind the cart. A Dread joins your deck for the next fight.'),
  ] });

obstacle({ id: 'locked-gate', name: 'The Gate Is Shut for the Night', fits: ['hold', 'town', 'ruin'], art: 'locked-gate', reads: ['law'],
  line: 'Barred at dusk. The porter has heard every story there is.',
  hint: 'A shut gate. Tools, a known name, a climb, or a cold night.',
  ways: [
    w('Open it yourself', 'sheet', null, 'Quietly.', { any: [{ item: 'picks' }, { item: 'key' }, { item: 'grapnel' }] }),
    w('Give your name', 'name', null, 'He has heard it, and the gate opens. He also tells the steward who came in after dark: the law of the place is pressed on you first.', { name: 6 }),
    w('Climb', 'body', '4 Health; nothing with Finesse 4', 'Over.'),
    w('Sleep against the wall', 'time', 'Delay 1', 'It opens at dawn, as it always did.'),
    w('Tip the porter', 'coin', '5 coin', 'He finds the wicket was never barred.'),
  ] });

obstacle({ id: 'snow-in-the-pass', name: 'Snow in the Pass', fits: ['wild'], reads: ['patience', 'gearState'],
  line: 'Waist deep and still coming down. The cairns are gone.',
  hint: 'Cold, and a long push. Warm gear helps; so do other backs.',
  ways: [
    w('Push through', 'body', '6 Health; 3 with a Traveller’s Cloak or Good Boots', 'Over the top by dark.'),
    w('Have the company break trail in turns', 'patience', '1 Patience from each follower', 'Nobody is hurt and nobody is pleased.', { follower: 'any' }),
    w('Burn something and sit it out', 'gear', 'one thing from your pack', 'It burns, whatever it was. Clear by morning.', { slot: 'pack' }),
    w('Go back down and round', 'time', 'Delay 1', 'The low road is longer.'),
  ] });

obstacle({ id: 'three-days-without-bread', name: 'Three Days Without Bread', fits: ['wild', 'war', 'ruin', 'outcast'], reads: ['patience', 'law'],
  line: 'The last village had none to sell, and the one before it lied.',
  hint: 'Hunger. Eat what you carry, pay famine prices, or go without.',
  ways: [
    w('Eat what is in the jars', 'salve', '2 pots of salve', 'It is mostly lard. It will do.', { salve: 2 }),
    w('Buy at famine prices', 'coin', '9 coin', 'A loaf, some of it flour.'),
    w('Go hungry', 'body', null, 'Your maximum Health is 3 less until you next rest at an inn, a table, or a fire.'),
    w('Stop and hunt', 'time', 'Delay 1', 'Enough for you and yours. Free of Delay with a Longbow or the Poacher’s Daughter.', { any: [{ attr: ['finesse', 3] }, { item: 'bow' }, { follower: 'bowgirl' }] }),
    w('Eat the followers’ share', 'patience', '1 Patience from each follower', 'You are fed.', { follower: 'any' }),
  ] });

obstacle({ id: 'riders-behind', name: 'Riders Behind', fits: ['any'], sk: 'pursuit',
  line: 'Dust on the road behind, and it is keeping your pace.',
  hint: 'Somebody is after you. Hide, run, pay for a lie, or pick the ground.',
  ways: [
    w('Lie in a ditch until they pass', 'nerve', '1 Nerve', 'They pass. They will be ahead of you now: the gate fight at the next place is shown, and is them.', { nerve: 1 }),
    w('Outrun them', 'body', '4 Health; nothing with Good Boots', 'You lose them by dark.'),
    w('Pay a shepherd to point the wrong way', 'coin', '5 coin', 'He does. He would have done it for 2.'),
    w('Choose your ground and wait', 'fight', null, 'A fight now, at the level of the last place, with the Term The Chosen Ground. Its spoils are theirs: horses, which sell for 12 coin.'),
    w('Leave what they came for in the road', 'gear', 'your dearest piece of gear, or all goods marked Hot', 'They stop for it.'),
  ] });

obstacle({ id: 'fog-on-the-moor', name: 'Fog on the Moor', fits: ['wild', 'uncanny', 'water'], art: 'false-trail',
  line: 'You can see your hand. You are less sure about your feet.',
  hint: 'You may not arrive where you meant to. Light, a nose, or nerve keeps the road.',
  ways: [
    w('Walk on', 'luck', null, 'You arrive at one of the three roads, and not the one you chose: the game picks between the other two.'),
    w('Sit down until it lifts', 'time', 'Delay 1', 'It lifts.'),
    w('Follow the lights', 'nerve', '1 Nerve', 'Will 3 or more: they lead you true, and past something worth 8 coin. Less: you arrive, with a Dread for the next fight.', { nerve: 1 }),
    w('Be led', 'sheet', null, 'A lantern or a nose keeps the road.', { any: [{ item: 'lantern' }, { follower: 'hound' }, { follower: 'torchbearer' }] }),
  ] });

obstacle({ id: 'bridge-down', name: 'The Bridge Is Down', fits: ['water', 'wild', 'war'], reads: ['gearState'],
  line: 'Two piers and a gap. Somebody did it on purpose, and lately.',
  hint: 'A broken span. A light traveller jumps; a laden one decides what to leave.',
  ways: [
    w('Jump the gap', 'luck', null, 'A Finesse check, shown, and 15% worse for body armour above Common. Fail: 6 Health, and you are across anyway.'),
    w('Leave the weight behind', 'gear', 'what is in your body slot', 'Without it the jump is certain.', { slot: 'body' }),
    w('Help the village mend it', 'time', 'Delay 1', 'They pay 4 coin for the day, and you gain 1 Name.'),
    w('Ford below the weir', 'body', '4 Health', 'Across.'),
  ] });

obstacle({ id: 'burning-heath', name: 'The Heath Is Burning', fits: ['wild', 'war'],
  line: 'A line of fire a mile wide, walking toward you at a man’s pace.',
  hint: 'Fire across the road. Run it, round it, or burn it back.',
  ways: [
    w('Run through where it is thin', 'body', '6 Health', 'Through, with less hair.'),
    w('Beat it out beside the village', 'time', 'Delay 1', 'They needed every hand. 4 coin, 1 Name, and a meal afterwards: heal 4.'),
    w('Light a fire of your own and stand in the black', 'sheet', null, 'It burns out to meet the other. You walk through on ash.', { attr: ['wits', 3] }),
    w('Soak a cloak and go under it', 'gear', 'a Traveller’s Cloak, or a Round Flask', 'It is ruined. You are not.', { any: [{ item: 'cloak' }, { item: 'flask' }] }),
  ] });

obstacle({ id: 'press-gang', name: 'The Press', fits: ['war', 'hold', 'town'], who: 'sergeant', reads: ['burdenRisk', 'patience'], best: true,
  line: 'A sergeant with a list, and a quota he has not met.',
  hint: 'They need bodies. A purse, a hired man, a name, a wound, or a weak arm gets you off the list.',
  ways: [
    w('Show them the Wound, or the arms on you', 'sheet', null, 'Unfit. He spits and waves you on.', { any: [{ burden: 'wound' }, { attrMax: ['might', 1] }] }),
    w('Buy yourself off the list', 'coin', '7 coin', 'Your name was never on it.'),
    w('Serve the day', 'time', 'Delay 1', 'A day’s digging and a day’s pay: 4 coin.'),
    w('Give them your hired man', 'patience', 'the Hired Blade, or 1 Patience from another follower who talks them round', 'The quota is met.', { follower: 'any' }),
    w('Tell him who you are', 'name', null, 'He salutes, and asks you to say nothing of it. You say nothing.', { name: 9 }),
  ] });

obstacle({ id: 'road-full-of-pilgrims', name: 'A Road Full of Pilgrims', fits: ['holy', 'town'], who: 'pilgrim',
  line: 'Four hundred people on their knees for every third step.',
  hint: 'A slow column. Join it, shove through it, or pay for the verge.',
  ways: [
    w('Walk at their pace', 'time', 'Delay 1', 'Gain 1 Nerve. It is restful, after the first mile.'),
    w('Shove through', 'name', '1 Name', 'They forgive you, aloud.', { attr: ['might', 3] }),
    w('Pay the marshal for the verge', 'coin', '3 coin', 'He holds the line back with a staff.'),
    w('Have your own pilgrim speak to theirs', 'sheet', null, 'They open like a gate.', { any: [{ follower: 'pilgrim' }, { follower: 'hedgepriest' }, { item: 'beads' }] }),
  ] });

obstacle({ id: 'line-of-salt', name: 'A Line of Salt', fits: ['uncanny', 'holy', 'town'], reads: ['deckPay', 'traitPrice'], where: 'Any hamlet that has had trouble.', best: true,
  line: 'Salt across the road, and the whole village watching to see you cross.',
  hint: 'It burns what you carry in your deck. The clean cross free.',
  ways: [
    w('Step over', 'body', '2 Health for every curse card in your deck', 'With none, it is only salt. If you are Pact-bound you cannot step over at all.'),
    w('Leave the words on this side', 'card', 'every curse card sits out your next fight', 'You cross clean.', { cardType: ['curse', 1] }),
    w('Have them break it for you', 'coin', '6 coin', 'They sweep a gap, and sweep it back.'),
    w('Go round by the midden', 'name', '1 Name', 'They watch you do that as well.'),
  ] });

obstacle({ id: 'rotten-stair', name: 'The Rotten Stair', fits: ['ruin', 'under', 'hold'], art: 'crypt-stair', step: ['road', 'unknown'], reads: ['patience'],
  line: 'Forty treads. About thirty of them are still there.',
  hint: 'A bad stair. Care takes time; haste takes skin; a light body goes first.',
  ways: [
    w('Test every tread', 'time', 'Delay 1', 'Up, slowly.'),
    w('Go fast and light', 'luck', null, 'A Finesse check, shown. Fail: 6 Health, and a Wound.'),
    w('Send the lightest one up with a line', 'patience', '1 Patience', 'She goes up like a cat and ties it off.', { any: [{ follower: 'foundling' }, { follower: 'lightfingers' }, { follower: 'bowgirl' }] }),
    w('Throw a grapnel', 'sheet', null, 'It bites stone on the second throw.', { any: [{ item: 'grapnel' }, { item: 'rope' }] }),
  ] });

obstacle({ id: 'bad-air', name: 'Bad Air', fits: ['under'], step: ['road', 'unknown'],
  line: 'The flame goes blue, then small. Then you notice your own breathing.',
  hint: 'A gallery you cannot breathe in. Speed, patience, or a flame to read.',
  ways: [
    w('Hold your breath and run', 'body', '4 Health', 'Through, seeing spots.'),
    w('Go back and wait for it to move', 'time', 'Delay 1', 'It moves.'),
    w('Read the flame and keep low', 'sheet', null, 'It lies along the roof. You go under it on your belly.', { any: [{ item: 'lantern' }, { item: 'candle' }, { item: 'torch' }] }),
    w('Pay a knocker to show you the adit', 'coin', '4 coin', 'There is always another way, to those who dug the first.'),
  ] });

obstacle({ id: 'the-squeeze', name: 'The Squeeze', fits: ['under', 'ruin'], step: ['road', 'unknown'], reads: ['gearState', 'weight'],
  line: 'A crack a child could walk through. You are not a child.',
  hint: 'A narrow way. Armour is the trouble, and so is company.',
  ways: [
    w('Strip, and push it ahead of you', 'time', 'Delay 1', 'Through, an inch at a time.'),
    w('Leave the armour', 'gear', 'what is in your body slot', 'Through at once.', { slot: 'body' }),
    w('Force it', 'body', '5 Health', 'Through, missing some skin.'),
    w('Walk through', 'sheet', null, 'With nothing on your back but a shirt it is only a tight door.', { slotEmpty: 'body' }),
  ] });

obstacle({ id: 'tree-across-the-road', name: 'A Tree Across the Road', fits: ['wild'], who: 'outlaw-chief',
  line: 'Fresh cut, across both ruts. The axe marks are still white.',
  hint: 'A felled tree, and whoever felled it. Force, a loud voice, or the long way.',
  ways: [
    w('Call that you can see them', 'coin', '5 coin', 'They come out, a little put out, and it becomes a toll.', { any: [{ attr: ['presence', 3] }, { name: 5 }] }),
    w('Drag it clear', 'fight', null, 'Halfway through they come. The next fight is an Ambush, now, at the level of the last place.'),
    w('Go round through the wood', 'time', 'Delay 1', 'They watch you do it and wait for somebody richer.'),
    w('Walk up with your hands open', 'sheet', null, 'They know the Brand, or the trade. You share their fire: heal 4.', { any: [{ trait: 'marked' }, { trait: 'campmark' }, { follower: 'lightfingers' }] }),
  ] });

obstacle({ id: 'checkpoint', name: 'Papers', fits: ['hold', 'town', 'war'], who: 'the-watch', art: 'the-watch', reads: ['traitPrice', 'gearState'],
  line: 'A table in the road, and a clerk who reads slowly on purpose.',
  hint: 'A search and a question. Paper passes; hot goods and a brand do not.',
  ways: [
    w('Show a Letter of Passage', 'sheet', null, 'He reads all of it.', { item: 'letter' }),
    w('Write your own', 'mark', null, 'It passes. It is on file now, with your face: the mark Saw Too Much, turned round.', { item: 'seal', foul: true }),
    w('Pay the clerk', 'coin', '6 coin', 'He finds he has read enough.'),
    w('Be searched', 'gear', 'every good marked Hot', 'Honest goods are left alone. If you are Branded you are held as well: 4 Health, and Delay 1.'),
    w('Go over the wall at night', 'nerve', '1 Nerve', 'Over.', { attr: ['finesse', 3], nerve: 1 }),
  ] });

obstacle({ id: 'ferry-on-the-far-bank', name: 'The Ferry Is on the Far Bank', fits: ['water'], who: 'ferryman',
  line: 'The boat is over there. So is the ferryman, asleep or pretending.',
  hint: 'A boat on the wrong side. Noise, coin, a cold swim, or a different boatman.',
  ways: [
    w('Shout until he wakes', 'time', 'Delay 1', 'He wakes at his own speed.'),
    w('Ring the bell twice: double fare', 'coin', '6 coin', 'He is awake.'),
    w('Swim', 'body', '5 Health; 3 with Might 3', 'Across. Body armour above Common must be carried over on your head: 2 Health more.'),
    w('Sound a horn', 'sheet', null, 'He takes you for a lord’s man and comes at once, with his cap off.', { item: 'horn' }),
    w('Take the other boat', 'burden', null, 'There is another, upstream, and a boatman who does not ask a fare. Across. A lasting Dread, and the first link of the chain The Ferryman’s Coin.'),
  ] });

obstacle({ id: 'marsh-fever', name: 'Marsh Fever', fits: ['water', 'wild'], who: 'herbwife',
  line: 'You wake soaked and cold, and it has not rained.',
  hint: 'A fever. Sweat it out, buy bark, or walk on with it in you.',
  ways: [
    w('Sweat it out', 'time', 'Delay 1', 'It breaks on the second night.'),
    w('Buy willow bark', 'coin', '5 coin', 'Bitter, and it works. Free if the Herb-Wife walks with you.'),
    w('Walk on with it', 'burden', null, 'Fen-Water joins your deck until you next rest.'),
    w('Use the jars', 'salve', '2 pots of salve', 'It does little for a fever, but two do enough.', { salve: 2 }),
  ] });

obstacle({ id: 'the-dead-road', name: 'The Corpse Road', fits: ['uncanny', 'ruin', 'holy'], art: 'dread-sign', reads: ['burdenRisk'],
  line: 'The straight way is the one the coffins take. Nobody walks it at night.',
  hint: 'A road the dead use. It is shorter. Those who already carry Dread are not noticed.',
  ways: [
    w('Walk it', 'sheet', null, 'They know their own. Nothing looks up.', { any: [{ burden: 'dread' }, { trait: 'touched' }, { trait: 'sineater' }] }),
    w('Walk it with your eyes down', 'nerve', '1 Nerve', 'Through.', { nerve: 1 }),
    w('Walk it with your eyes up', 'burden', null, 'Through. A lasting Dread. And you saw who is to be buried next: the enemy at the next fight step is shown.'),
    w('Carry a light for them', 'gear', '1 Grave Candle', 'They take the light and leave you the road.', { item: 'candle' }),
    w('Go round by the lanes', 'time', 'Delay 1', 'Like everybody else.'),
  ] });

obstacle({ id: 'drawbridge-up', name: 'The Bridge Is Up', fits: ['hold'], who: 'castellan',
  line: 'The bridge is up, and a voice asks your business from a slit.',
  hint: 'A keep that is not expecting you. A name, a tip, a moat, or a cart to walk behind.',
  ways: [
    w('Give your name and your business, or let them look at your harness', 'sheet', null, 'It comes down with some ceremony, and the castellan wants to see you: one door here is free.', { any: [{ name: 5 }, { itemTier: 2 }] }),
    w('Send something up in the basket', 'coin', '5 coin', 'It comes down without ceremony.'),
    w('Swim the moat to the water-gate', 'body', '4 Health', 'In. It was not only water.', { attr: ['finesse', 3] }),
    w('Wait for the supply cart and walk in behind it', 'time', 'Delay 1', 'Nobody counts who comes in with the flour.'),
  ] });

obstacle({ id: 'feud-in-the-lane', name: 'A Feud in the Lane', fits: ['town', 'wild'], where: 'Also any hamlet with two families in it.',
  line: 'Two households, one lane, and a line of chalk nobody steps over.',
  hint: 'Passing means taking a side, paying both, or finding the roofs.',
  ways: [
    w('Take bread from one house', 'mark', null, 'You pass as their guest. The other house knows your face: the next fight in this place is one level harder.'),
    w('Pay both', 'coin', '3 coin to each', 'Nobody is insulted.'),
    w('Go by the roofs', 'sheet', null, 'Neither house looks up.', { attr: ['finesse', 3] }),
    w('Make them sit down together', 'time', 'Delay 1', 'It holds until you are out of sight, which is long enough: 2 Name.', { attr: ['presence', 4] }),
  ] });

obstacle({ id: 'toll-of-the-dead', name: 'The Stone at the Barrow Mouth', fits: ['ruin', 'uncanny', 'under'], art: 'barrow-door', reads: ['waive'],
  line: 'A flat stone, a hollow worn in it, and old silver gone black.',
  hint: 'Something is owed at the door. Silver, blood, or kinship.',
  ways: [
    w('Leave silver', 'coin', '3 coin', 'You pass.'),
    w('Leave blood', 'body', '3 Health', 'You pass.'),
    w('Walk in as one who has been before', 'sheet', null, 'Nothing is asked of you.', { trait: 'touched' }),
    w('Leave nothing', 'burden', null, 'You pass. A lasting Dread goes in with you.'),
    w('Take the silver that is there', 'mark', null, '+7 coin. Every one of the Dead in this place is one level up.', { foul: true }),
  ] });

obstacle({ id: 'curfew-patrol', name: 'After the Bell', fits: ['town', 'hold'], art: 'the-watch', reads: ['law'], step: ['road', 'unknown'],
  line: 'The curfew bell went a while ago. Lanterns are coming up the street.',
  hint: 'Caught out after curfew. Hide, pay, name a host, or take the bed they offer.',
  ways: [
    w('Stand in a doorway and do not breathe', 'nerve', '1 Nerve; nothing with Finesse 3', 'They pass.'),
    w('Pay the fine on the spot', 'coin', '5 coin', 'It does not go in the book.'),
    w('Say whose guest you are', 'sheet', null, 'They walk you to the door, to be sure.', { any: [{ name: 4 }, { item: 'letter' }, { item: 'signet' }] }),
    w('Go with them', 'time', 'Delay 1', 'A night in the lock-up. It is dry and there is bread: heal 4.'),
  ] });

obstacle({ id: 'dry-wells', name: 'Dry Wells', fits: ['wild', 'war', 'ruin'], reads: ['heads', 'patience'],
  line: 'The well has a bucket, a rope, and a dead crow at the bottom.',
  hint: 'Thirst, and it is counted per head. A larger company pays more.',
  ways: [
    w('Buy from the water-seller', 'coin', '2 coin a head: you and each follower', 'He is the only one for a day each way, and prices to match.'),
    w('Go dry', 'body', '3 Health, and 1 Patience from each follower', 'You get there.'),
    w('Dig in the river bed', 'time', 'Delay 1; nothing with a Shovel', 'Water at an arm’s depth.'),
    w('Follow the cattle', 'sheet', null, 'There is a seep under the alders. There always is.', { attr: ['wits', 3] }),
  ] });

obstacle({ id: 'forest-law', name: 'The Verderer’s Line', fits: ['wild', 'hold'], who: 'hound-keeper', reads: ['law', 'gearState'],
  line: 'A post with a hand nailed to it. Beyond is the lord’s forest.',
  hint: 'No strung bow and no loose dog past this post. The forest is the short road.',
  ways: [
    w('Bind your weapons with peace-knots', 'card', 'one attack card of your choice sits out your next fight', 'The verderer ties them himself.'),
    w('Pay the fine before the offence', 'coin', '5 coin', 'A licence to pass, armed.'),
    w('Go armed and unseen', 'luck', null, 'A Finesse check, shown, 15% worse with any follower. Fail: you are Branded.'),
    w('Take the road round the pale', 'time', 'Delay 1', 'Nobody loses a hand.'),
    w('Go by the poacher’s paths', 'sheet', null, 'She knows which keeper drinks.', { any: [{ follower: 'bowgirl' }, { follower: 'lightfingers' }] }),
  ] });

obstacle({ id: 'thorn-hedge', name: 'The Hedge', fits: ['uncanny', 'wild'], who: 'bog-witch', where: 'Round a witch-wood, or anything that wants to be let alone.',
  line: 'Blackthorn, twice your height, and no gap. It was not here yesterday.',
  hint: 'A hedge that was grown to keep people out. It can be cut, asked, or paid.',
  ways: [
    w('Cut through', 'body', '3 Health, and Delay 1 unless you carry an axe or a falchion', 'It closes behind you.'),
    w('Ask leave', 'nerve', '1 Nerve', 'A gap, where there was none. Whoever grew it knows you are polite.', { nerve: 1 }),
    w('Hang something on it', 'card', 'one curse card, for good', 'A gate, with a latch. The card hangs there turning.', { cardType: ['curse', 1] }),
    w('See the way', 'sheet', null, 'It was always there, a little to the left of where you looked.', { trait: 'sight' }),
  ] });

obstacle({ id: 'ice-on-the-mere', name: 'Ice on the Mere', fits: ['water', 'wild'], reads: ['gearState'],
  line: 'Grey ice, and a line of holes where the last man’s luck ran out.',
  hint: 'A frozen crossing. Weight is the danger. The shore is the long way.',
  ways: [
    w('Cross', 'luck', null, 'A Finesse check, shown, and 15% worse for each rarity of your body armour above none. Fail: 6 Health, and Fen-Water joins your deck until you rest.'),
    w('Lay a rope and crawl', 'sheet', null, 'Flat on your belly, it holds.', { item: 'rope' }),
    w('Follow the eel-fisher', 'coin', '3 coin', 'He knows where it is thick, and walks in front.'),
    w('Go round by the shore', 'time', 'Delay 1', 'Reeds, and more reeds.'),
  ] });

obstacle({ id: 'picket-line', name: 'The Pickets', fits: ['war'], who: 'levy-spearman', reads: ['traitPrice'],
  line: 'A fire, three spears, and a word you do not have.',
  hint: 'An army’s outer line. A password, a purse, a crawl, or a trade they recognise.',
  ways: [
    w('Give the word', 'sheet', null, 'You heard it shouted an hour ago, by a man who thought nobody was listening.', { attr: ['wits', 3] }),
    w('Pay the picket', 'coin', '6 coin', 'They were going to desert next week regardless.'),
    w('Crawl the ditch', 'nerve', '1 Nerve', 'Through.', { nerve: 1 }),
    w('Walk in as a man looking for hire', 'time', 'Delay 1', 'They march you to a captain who signs you on and loses track of you: 3 coin in hand.', { any: [{ trait: 'forhire' }, { hero: 'sellsword' }, { slot: 'hand' }] }),
  ] });

obstacle({ id: 'beggars-toll', name: 'The Beggars’ Toll', fits: ['outcast', 'town'], reads: ['purse', 'gearCount'], who: 'bruiser',
  line: 'They price you by what you wear. They are seldom far out.',
  hint: 'A toll counted by your gear. The poor and the branded walk through.',
  ways: [
    w('Pay', 'coin', '1 coin for each piece of gear you wear', 'A boy walks ahead of you calling that you paid.'),
    w('Walk through', 'sheet', null, 'One of theirs, near enough.', { any: [{ coinMax: 3 }, { trait: 'marked' }, { trait: 'campmark' }] }),
    w('Refuse', 'name', '1 Name', 'They do not touch you. They follow you, calling out what you are worth. Every price in this place is 2 coin more.'),
    w('Give them something they can use', 'salve', '1 pot of salve', 'It is worth more to them than the coin was.', { salve: 1 }),
  ] });

obstacle({ id: 'someone-cannot-walk', name: 'One of Yours Cannot Walk', tier: 1, fits: ['any'], needs: { follower: 'any' }, reads: ['patience'],
  line: 'They say it is nothing. The boot is full of blood.',
  hint: 'A follower is hurt. Carry, pay, tend, or slow to their pace.',
  ways: [
    w('Carry them', 'body', '4 Health; 2 with Might 3', 'They gain 1 Patience.'),
    w('Leave them at a farm, with coin for their keep', 'coin', '6 coin', 'Their card sits out the next place. They meet you at the one after.'),
    w('Use the jar', 'salve', '1 pot of salve', 'They can walk.', { salve: 1 }),
    w('Go at their pace', 'time', 'Delay 1', 'You get there.'),
    w('Tell them to keep up', 'patience', '2 Patience', 'They keep up.'),
  ] });

obstacle({ id: 'dogs-in-the-yard', name: 'Dogs Loose in the Yard', fits: ['hold', 'town', 'outcast'], who: 'hound-keeper', step: ['road', 'unknown'],
  line: 'Four mastiffs, no keeper, and the door on the far side of them.',
  hint: 'Dogs between you and the door. Feed them, face them, or find the keeper.',
  ways: [
    w('Feed them', 'salve', '1 pot of salve', 'It is mostly lard. They are grateful.', { salve: 1 }),
    w('Let your own speak to them', 'sheet', null, 'There is a short discussion.', { follower: 'hound' }),
    w('Run for the door', 'body', '4 Health', 'You reach it. Most of you.'),
    w('Wait for the keeper and tip him', 'coin', '2 coin', 'He whistles once.'),
    w('Walk through as if you fed them every day', 'nerve', '1 Nerve', 'They believe it.', { nerve: 1 }),
  ] });

obstacle({ id: 'distraint', name: 'Distraint', tier: 1, fits: ['town', 'hold'], needs: { burden: 'debt' }, who: 'magistrate', reads: ['burdenRisk'],
  line: 'A bailiff at the gate with a paper that has your Debt on it.',
  hint: 'A Debt has been registered here. You do not leave until it is answered.',
  ways: [
    w('Pay', 'coin', '8 coin a Debt', 'Each Debt paid leaves your deck.'),
    w('Sign over your next wages', 'card', null, 'The coin from your next fight goes to him. No Debt leaves: that was the interest.'),
    w('Go out by the midden gate', 'mark', null, 'Out. You are Branded for a runaway debtor the next time this lord’s men see you.', { attr: ['finesse', 3] }),
    w('Let him take a pledge', 'gear', 'one piece of gear of his choosing: the dearest', 'One Debt leaves your deck.', { any: [{ slot: 'hand' }, { slot: 'off' }, { slot: 'body' }, { slot: 'charm' }, { slot: 'pack' }] }),
  ] });

obstacle({ id: 'refugees', name: 'The Road Is Full of People', fits: ['war'], who: 'camp-follower',
  line: 'Carts, children, a bed on a barrow. They are going the other way.',
  hint: 'A flight of people. They can slow you, shame you, or tell you what they ran from.',
  ways: [
    w('Give what you can spare', 'salve', '1 pot of salve, or 4 coin', '1 Name, and they tell you what is behind them: the gate fight at the next place is shown.'),
    w('Walk against them', 'time', 'Delay 1', 'It is like wading.'),
    w('Shove', 'name', '1 Name', 'Through.', { attr: ['might', 3] }),
    w('Take the bed off the barrow', 'mark', null, 'Under it, what they were hiding: 12 coin. A Dread joins your deck for the next fight.', { foul: true }),
  ] });

obstacle({ id: 'the-long-night', name: 'The Long Night', fits: ['any'], tier: 3, depth: 'late', sk: 'scarcity',
  line: 'The sun does not come up. Old people say it has happened before.',
  hint: 'A night with no end in sight. Walk in it, wait in it, hold a fire, or go looking.',
  ways: [
    w('Walk on in it', 'fight', null, 'The next place lies under the Long Night as well as its own law: every fight there is In the Dark and every one of the Dead is one level up. Every door there is drawn one rarity higher. The sun rises as you leave.'),
    w('Wait for morning', 'body', 'your maximum Health is 4 less, for good', 'It comes, after what the priests later agree was nine days.'),
    w('Keep a fire, and let people come to it', 'gear', 'all your salve and 10 coin', 'They come. When the sun rises you have 5 Name, and two followers offer themselves at no wage, with their Patience full.', { attr: ['presence', 4] }),
    w('Go and find where it went', 'sheet', null, 'A fourth road stands with your next three: Where the Sun Went. One fight, shown, three levels up. Its spoils are A Coal of the Sun (charm, Mythic: no fight of yours is ever In the Dark, and the Dead lose 2 Health at the start of each round).', { any: [{ trait: 'sight' }, { trait: 'touched' }, { trait: 'pactbound' }] }),
  ] });

// ---------------------------------------------------------------------------------------------------------------------
// CHALLENGES. Tests that are not fights and are not one roll. Each uses a resolution kind from HOW and bends it once.
// setup: what is on the table, with numbers. turns: the decision, turn by turn. twist: the one thing this challenge does that the kind does not.
// win and lose: what comes of it. sheet: how what you carry changes it.
// ---------------------------------------------------------------------------------------------------------------------

// ---- checks: a short run of risky acts, odds shown, with something to manage between the rolls
challenge({ id: 'three-locks', name: 'The Strongroom Has Three Locks', fits: ['town', 'hold'], how: 'check', sk: 'theft', art: 'lockpicks', needs: { foul: true },
  line: 'Three locks by three smiths, none of whom trusted the other two.',
  hint: 'Coin, then better than coin. Noise is counted. Leaving early is allowed.',
  setup: 'Three locks in a row, each a Finesse check, each 15% worse than the last. Behind the first: 10 coin. Behind the second: 14 coin and a piece of Uncommon gear. Behind the third: one Rare thing, shown as a kind. A failed roll does not stop you; it makes Noise. At 3 Noise the Watch is in the room.',
  turns: 'Before each lock you see your odds and decide whether to pay to move them, to try it bare, or to leave with what you hold. After each failure you decide again, with one more Noise on the count. Nothing is yours until you walk out with it.',
  twist: 'Failure is a counter, not an ending, so the question is never “will this roll pass” but “how many failures can I still afford for what is behind the next door”. Coin already taken can be left on the floor to buy silence: 6 coin removes 1 Noise.',
  win: 'What you carried out, all of it marked Hot until you leave this place.',
  lose: 'At 3 Noise: everything taken is lost, you lose 5 Health, and you are Branded. The next fight in this place is the Watch, with the Term Seized.',
  sheet: ['Thief’s Picks: 15% better, and the first failure makes no Noise.', 'Light-Fingers: her help is 15%, and a failure she helped with costs her Patience and no Noise.', 'An Iron Key opens the first lock with no roll.'] });

challenge({ id: 'scale-the-wall', name: 'Over the Wall', fits: ['hold', 'ruin', 'war'], how: 'check', sk: 'ladder', art: 'grapnel',
  line: 'Sixty feet of somebody’s grandfather’s masonry, and a lit window at the top.',
  hint: 'A way in above the gate. What you wear is weighed against you.',
  setup: 'Three pitches. Each is climbed by strength (a Might check; costs 2 Health, pass or fail) or by care (a Finesse check; costs nothing). Every piece of gear above Common in your hand, off hand, and body slots makes every roll 10% worse. A fall costs 3 Health for each pitch already climbed, and you start again from the foot.',
  turns: 'At the foot you decide what to leave behind: anything left waits there and is collected only if you come back out by the gate. At each pitch you pick strength or care, and what to pay to better the odds. After a fall you choose whether the wall is still worth it.',
  twist: 'The load is the puzzle. The gear that wins your fights is what pulls you off the wall, and whatever you leave at the foot is not in your next fight.',
  win: 'You are inside, above them. The armoury window yields one piece of Uncommon gear, and in the next fight here you have 2 more Effort in the first round.',
  lose: 'Nothing but the Health the falls cost. Three falls and the garrison has heard: the next fight here is one level harder.',
  sheet: ['A Grapnel passes the first pitch with no roll.', 'Rope and Irons: a fall costs 3 Health flat, and you keep your height.', 'An empty body slot is worth more here than mail.'] });

challenge({ id: 'ordeal-of-iron', name: 'The Ordeal of Iron', tier: 1, fits: ['holy', 'hold', 'town'], how: 'check', sk: 'test', who: 'inquisitor', reads: ['traitPrice'],
  line: 'Nine paces with the iron in your hand. God will see to the rest.',
  hint: 'A judgement by burning. You may stand for yourself, or for a stranger.',
  setup: 'Nine paces, taken three at a time: three Will checks. Each costs 2 Health whether it passes or not. Drop the iron at any time and you are judged guilty. You stand for a stranger accused (she is shown), or, if you are Branded, for yourself.',
  turns: 'Before each three paces you choose your grip. Bare: the odds as shown. Wrapped in a lie, a cloth soaked in vinegar and alum under the bandage: 30% better, and Foul. After each three you may drop it and take the lesser shame.',
  twist: 'The cheat is safe unless you fail while cheating: then the priest unwraps the hand before everybody. So the lie is best used on the pace you were surest of, which is the pace you needed it least.',
  win: 'Standing for her: 15 coin from her accuser, 3 Name, and the mark Owed a Turn. Standing for yourself: you are Branded no longer, in this lord’s lands or any other.',
  lose: 'Dropped: 1 Name gone, and she hangs, or your Brand stays. Failed bare: the same, and a Wound. Failed wrapped: Branded, a Wound, and 4 Name gone.',
  sheet: ['Will carries it. 1 Nerve is worth 20% on one set of paces.', 'A Saint’s Knuckle in the charm slot: 15% better on every set.', 'Oathbound cannot wrap the hand.'] });

challenge({ id: 'talk-down-a-mob', name: 'Forty People at One Door', fits: ['town', 'outcast', 'war'], how: 'check', sk: 'test', who: 'heretic-preacher',
  line: 'They have a rope, a reason, and a door that will not last.',
  hint: 'A crowd to turn. Shame, a name, or a promise you will have to keep.',
  setup: 'The crowd has Heat 3. At Heat 0 it goes home; at Heat 5 the door comes in. Each round you say one thing. Shame them: a Presence check, and Heat falls by 1. Name the man who started it: a Wits check; right, Heat falls by 2; wrong, it rises by 1. A failed check also raises Heat by 1, and a stone finds you: 2 Health. Four rounds at most.',
  turns: 'Each round you see the Heat and your odds, and pick which thing to say. Twice in the whole exchange you may make a promise instead, with no roll.',
  twist: 'A promise always works: Heat falls by 1, every time. It also puts A Promise in your deck that must be kept in this place (bread worth 8 coin handed out, or the accused brought before a court) or it turns to a Broken Oath as you leave. Certainty is for sale, and the price comes due after the crowd has gone.',
  win: 'Whoever was behind the door is yours to thank: a leech (heal to full, and a pot of salve), a moneylender (a Debt struck out, or 15 coin), or a stranger (a follower, if you have room). Which is shown as a kind before you begin.',
  lose: 'At Heat 5 you choose: stand in the doorway (a fight at once, with the Term The Crowd) or stand aside (a Dread for the next two fights, and 2 Name gone).',
  sheet: ['Name 9 or more: the crowd starts at Heat 2.', 'Branded: it starts at Heat 4.', 'A Hedge-Priest or Banner-Bearer at your side shames them for you once, with no roll.'] });

challenge({ id: 'castellans-hand', name: 'The Castellan’s Hand', tier: 1, fits: ['hold', 'town'], how: 'check', sk: 'impersonate', art: 'forged-seal', needs: { foul: true },
  line: 'His hand slopes left and he is mean with ink. The seal is harder.',
  hint: 'A forged paper. The more it asks for, the better it must be. You will not know until you use it.',
  setup: 'A forgery has three parts: the hand (Wits), the seal (Finesse), and the carrying of it (Presence). You choose what the paper says, and that sets how many parts must hold. A pass through any one gate, or one law of a place set aside: one part. A draft on the treasury for 20 coin: two. A pardon that strikes out the Brand, or a Deed: all three.',
  turns: 'You choose what to write. Then for each part you see your odds and decide what to spend on it: Nerve, the tool, a follower, or a second attempt (3 coin of vellum, and the better of the two rolls stands). Then you choose when to use it, which may be several steps later.',
  twist: 'The rolls are made and hidden. You are shown only the odds you bought. The paper is tested when you hand it over, so you carry a risk of known size and unknown result, and may lose your nerve and burn it.',
  win: 'What the paper says.',
  lose: 'It fails at the table where you present it. You are Branded, and the next fight in this place is the Watch with the Term Seized.',
  sheet: ['A Forged Seal makes the seal certain.', 'A Signet Ring makes it certain and makes the paper genuine in that house’s name: the carrying is 20% better.', 'Name works against you: at Name 9 or more the carrying is 15% worse, because they know whose man you are not.'] });

// ---- clocks: two tracks, theirs shown before you act
challenge({ id: 'the-river-is-coming-over', name: 'The River Is Coming Over', fits: ['water', 'town', 'wild'], how: 'clock', sk: 'race', reads: ['patience'],
  line: 'The bank is weeping at the foot. That is how they start.',
  hint: 'A flood to hold. Backs, voices, and one hard choice about a field.',
  setup: 'Your track is the Wall: fill 8. Theirs is the Water, which fills 8 as well, by an amount shown before each turn (1, 2, 1, 3, 2, and so on). Carry sacks: Wall 1, or 2 with Might 3; costs 1 Health. Drive the village: Wall 2, with Presence 3; every second use, they flag and it gives 1. Each follower adds 1 to the Wall every turn without being asked.',
  turns: 'Each turn you see what the Water will add, then choose to carry, to drive, or to open the sluice. Followers work every turn; you decide only whether to keep them at it once the Water is past 6.',
  twist: 'The sluice. Once, you may open it into the lower field: the Water falls by 3 at a stroke. The field is somebody’s, and is shown: the reeve’s barley (the reward is halved), the widow’s (2 Name gone), or the churchyard (a lasting Dread). And followers left on the bank when the Water passes 6 each lose 1 Patience.',
  win: '12 coin from the reeve, 2 Name, and a dry bed: heal 6.',
  lose: 'The town is under. You lose one thing from your pack to the water, and every service in this place is shut.',
  sheet: ['A large company holds a flood almost alone, and pays for it in Patience.', 'The Ox counts as two followers on the bank.', 'A Shovel: carrying costs no Health.'] });

challenge({ id: 'over-the-roofs', name: 'Over the Roofs', fits: ['town'], how: 'clock', sk: 'race', who: 'cutpurse',
  line: 'He has your purse and a better knowledge of the tiles.',
  hint: 'A chase. What you carry slows you, and can be thrown, dropped, or left.',
  setup: 'He took something: a third of your coin, or one thing from your pack. The Gap is 3; close it to 0 and you have him. His track is the town wall: he reaches it in 5 turns. Run: Gap 1 less, or 2 with Finesse 3. Jump the alley: Gap 2 less; costs 2 Health, or 4 in body armour above Common. Shout for the Watch: Gap 2 less, once.',
  turns: 'Each turn you see how far he is from the wall and choose to run, jump, throw, drop weight, or shout. The turn after a jump you may only run.',
  twist: 'Your load is a resource. Drop a thing from your pack and every later action closes 1 more; throw a pot of salve or a Thrown card’s worth of iron and he drops part of what he took. Dropped things lie where they fell and are yours again only if you catch him; lose him and the street has them. And the Watch, if you shouted, keeps half of what is recovered.',
  win: 'Your own back, and his sack: 12 coin. Then he is yours to dispose of: the Watch (2 Name), the gutter (the mark Owed a Turn), or your company (Light-Fingers, if you have room).',
  lose: 'He is over the wall with what he took and whatever you dropped.',
  sheet: ['Good Boots: running closes 1 more on the first turn.', 'The Hound closes 1 every turn by himself.', 'An empty pack has nothing to drop, and nothing to lose.'] });

challenge({ id: 'mine-and-countermine', name: 'Mine and Countermine', tier: 1, fits: ['war', 'under', 'hold'], how: 'clock', sk: 'finding-out', depth: 'mid',
  line: 'A bowl of water on the cellar floor, shivering. They are digging.',
  hint: 'A siege underground. Listening costs time; digging blind costs more.',
  setup: 'Their mine reaches the wall in 6 turns. It runs on one of three lines: left, centre, right. You must have a gallery 3 deep on the true line, then fire the props. Listen: one wrong line is struck out. Dig: 1 deeper on a line of your choosing. Fire: if you are 3 deep on the true line, their mine falls in.',
  turns: 'Each turn is one of three: listen, dig, or fire. Listening twice tells you the line and leaves four turns to dig three. Digging on a guess from the first turn leaves time to be wrong once.',
  twist: 'They are listening too. Every turn you dig on the true line they hear you, and their mine advances 1 extra: the right answer is punished for being right. So a short gallery fired early on the true line caves only part of it (they lose 2 turns), and it may be worth doing twice.',
  win: 'The wall stands. 18 coin from the garrison, the loan of its armoury, and their sappers’ tools: a Shovel or a Crowbar.',
  lose: 'The wall comes down. The fight at the way out is one level up and takes the Term The Breach.',
  sheet: ['Wits 4 or The Sight: your first listening strikes out both wrong lines.', 'A Shovel: one dig in the whole challenge goes 2 deep.', 'A follower can dig a second line while you dig the first, at 1 Patience a turn.'] });

challenge({ id: 'break-the-fever', name: 'Break the Fever', tier: 1, fits: ['town', 'holy', 'outcast'], how: 'clock', sk: 'race', who: 'plague-doctor', best: true,
  line: 'A hot child, a cold room, and a family watching your hands.',
  hint: 'A sickbed. The strongest cure costs the patient. Who they are is not told first.',
  setup: 'The Fever stands at 4; bring it to 0. The patient’s Strength stands at 5, and each turn the Fever takes from it an amount shown beforehand. Bleed: Fever 2 less, Strength 1 less. Cold cloths: Fever 1 less. Broth: Strength 1 more; costs a pot of salve. Sit and hold them through it: 1 Nerve, and the Fever takes nothing this turn.',
  turns: 'Each turn you see what the Fever will take, and choose one of the four. The arithmetic is plain, and it is close: bleeding wins fastest and spends the thing you are trying to save.',
  twist: 'Their track is one you spend. The patient’s Strength is the clock and also a price you may pay on purpose. And the reward is drawn only after: you nursed a lord’s bastard, a beggar’s child, or a plague-carrier, and you did not know which.',
  win: 'A lord’s child: 20 coin and a Letter of Passage. A beggar’s: 2 Name and the mark Owed a Turn. A carrier: 6 coin, and The Pox joins your deck until a leech sees to it.',
  lose: 'A Dread joins your deck for the next fight. If you bled them, 1 Name gone as well: somebody always says it was the bleeding.',
  sheet: ['Wits 3: you see the Fever’s next two turns.', 'The Herb-Wife or Barber-Surgeon gives one dose of bark: Fever 2 less, at no cost.', 'The Crone begins with the Fever at 3.'] });

challenge({ id: 'the-long-table', name: 'The Long Table', fits: ['hold', 'war', 'outcast', 'water'], how: 'clock', sk: 'ladder', who: 'reaver-chief', up: 'type',
  line: 'He drinks like a man filling a ditch. He talks when it is full.',
  hint: 'Drink a captain into talking. What you drink comes with you to the next fight.',
  setup: 'His Tongue fills to 5. Your Head fills to 6, and at 6 you are under the table. Cup for cup: Tongue 1, Head 1. A toast: Tongue 2, Head 1; needs Presence 3. Spill it in the rushes: a Finesse check; pass, Tongue 1 and no Head; fail, he sees, and his Tongue falls by 1. Eat: Head 1 less, and his Tongue falls by 1 as well.',
  turns: 'Each round you choose how to drink. After any round you may stand up and take what his Tongue has reached. There are six rounds before he falls asleep.',
  twist: 'You stop when you like, and you carry your Head out with you: for every 2 Head, a Weariness sits in your deck for the next fight. The prizes are a ladder. Tongue 3: he tells you the map of this place. Tongue 4: he lends a man for the way out (Beside Someone: 12 Health, dealing 5). Tongue 5: he shows you the cut he is proud of, and one attack card of your choice is upgraded.',
  win: 'One prize, the highest his Tongue reached.',
  lose: 'Head 6: you wake in the yard with a third of your coin gone and two Weariness for the next fight.',
  sheet: ['Might 4: your Head fills to 8.', 'A Fool or Camp Follower at the table spills for you once, with no roll.', 'The Sworn do not spill: it is Foul.'] });

challenge({ id: 'the-library-is-burning', name: 'The Library Is Burning', tier: 2, fits: ['holy', 'town', 'hold'], how: 'clock', sk: 'race', art: 'chained-book', up: 'type', best: true,
  line: 'The roof has caught. The brothers are saving the wine.',
  hint: 'Five rooms, and not time for five. What you carry out, and for whom, is asked afterwards.',
  setup: 'Five rooms: the scriptorium (books), the treasury (plate: 16 coin), the reliquary (a Rare charm), the infirmary (four old men), and the cellar (unknown). The fire takes one room each turn, and the next two it will take are shown. Each turn you go into one standing room and bring out one armful; Might 3 carries two. From the third turn, every turn costs 2 Health in smoke.',
  turns: 'Each turn you see which two rooms go next and choose one room to enter. You will reach three rooms, perhaps four, never five; the order is the whole decision.',
  twist: 'Afterwards the abbess asks what you carried out. Give it back and you are thanked in kind: for the books, one trick or curse card of your choice is upgraded; for the plate, a blessing (your Nerve holds 1 more); for the relic, it is lent to you for two places; for the old men, 3 Name and nothing else. Keep anything and it is yours, Foul, with the mark Alms-Thief. The cellar holds whatever the abbey was hiding: a chained heretic, a hoard, or a second fire-setter.',
  win: 'Whatever you carried, settled as above.',
  lose: 'There is no losing, only less. Stay a turn after the last room is shown burning and the roof comes in: 8 Health and a Wound.',
  sheet: ['Each follower carries one armful from a room you have already entered, at 1 Patience.', 'A Traveller’s Cloak, wetted: smoke costs nothing.', 'The Sight shows what is in the cellar before you choose.'] });

challenge({ id: 'the-question', name: 'The Question', tier: 1, fits: ['hold', 'holy', 'town'], how: 'clock', sk: 'test', who: 'inquisitor', reads: ['oaths'],
  line: 'He is courteous, he has all day, and the door is behind him.',
  hint: 'An interrogation. Truth ends it and costs somebody. Lies must be remembered.',
  setup: 'He wants a name: a stranger you met, a follower, or your own business here. His Patience is 5; at 0 he lets you go. Your story may take 2 Holes; the third breaks it. Each round he asks a thing, shown. A half-truth: a Wits check; pass, his Patience 1 less; fail, a Hole. Silence: his Patience 1 less, and he has ways: 1 Nerve or 3 Health. A prepared lie: a Presence check; pass, his Patience 2 less; fail, 2 Holes.',
  turns: 'Each round you see the question and your odds for each kind of answer, and choose one. At any time you may tell the truth, which ends it.',
  twist: 'He repeats himself. Every half-truth and lie you have told is still in play, and each one makes every later check 10% worse: a story gets harder to hold the longer it is. Silence adds nothing to remember, and is paid for in the body.',
  win: 'You walk out. 2 Name, and whoever you did not name learns of it: the mark Owed a Turn.',
  lose: 'Three Holes: you are Branded, and Irons join your deck for the next fight. The truth, told: you walk out untouched; the one you named does not. 2 Name gone; if it was a follower, they are gone too.',
  sheet: ['Will 4: silence costs 1 Health.', 'An Oath in your deck: you cannot lie, only half-tell or be silent.', 'A Letter of Passage: his Patience begins at 4.'] });

challenge({ id: 'the-bell-under-the-water', name: 'The Bell Under the Water', fits: ['water'], how: 'clock', sk: 'dig', art: 'bell', who: 'drowned-man', tier: 2, reads: ['gearState'],
  line: 'On a still day you can see the weathercock, six feet down.',
  hint: 'A drowned church. Breath is everything, and the way up is paid for too.',
  setup: 'You have Breath: 3, and 1 more for every 2 Might, and 1 more with nothing in your body slot. Going down a level costs 1 Breath, and so does coming up one. Searching where you are costs 1 and turns up that level’s find: the nave (9 coin in the alms chest), the chancel (a chalice worth 15 coin, or a Censer), the tower (the bell: two searches, and it is a Rare charm). Surfacing refills your Breath; every surfacing after the first costs 2 Health in cold.',
  turns: 'Each dive you plan a budget: how deep, how many searches, and enough left to come up. On each action you may turn back. The tower needs four Breath to reach and return before a single search.',
  twist: 'At the bottom the sexton is still at his rope. He will lend you Breath: 3, at once, for a lasting Dread; and a second 3 for a card of your choosing, which he keeps. With his breath in you the bell is one dive, not three.',
  win: 'What you brought up. The Drowned Bell (charm, Rare): at the start of each fight, the enemy has 1 Fear; the Drowned are one level up against you.',
  lose: 'Run out of Breath below: 4 Health for each level you still had to climb, and whatever you were carrying goes back down.',
  sheet: ['Mail or a harness must come off before you dive, and stays off for your next fight unless you spend a turn here.', 'Rope and Irons: coming up costs no Breath.', 'Barrow-touched: the sexton lends the first 3 for nothing.'] });

// ---- deals: a scale, a range, three offers
challenge({ id: 'buy-a-man-back', name: 'Buy a Man Back', fits: ['war', 'wild', 'water'], how: 'deal', sk: 'haggle', who: 'reaver-chief',
  line: 'His family gave you everything they had. The reavers know roughly what that is.',
  hint: 'A ransom with somebody else’s coin. What you do not spend, you could keep.',
  setup: 'The family gave you 24 coin to buy their man. The reavers ask a weight between 5 and 9. Coin weighs 1 for every 3. They like salve and steel: a pot of salve weighs 2, a weapon 4. They scorn promises. You have three offers, and a refused offer raises the low end.',
  turns: 'Each offer you decide how much of the family’s coin to put down, and whether to sweeten it with your own goods to save their coin. After a refusal you know more about the price and have fewer tries left.',
  twist: 'The coin is not yours, and the difference could be. Whatever you hold back you may return to the family (1 Name for every 4 coin returned) or keep (Foul). And the man himself is listening: open under a weight of 4 and he hears what you thought he was worth, which matters later.',
  win: 'He is free. The family’s thanks: 2 Name, and the mark Owed a Turn. If you opened low, no mark: he remembers the figure.',
  lose: 'Three refusals: they keep him, and sell him on. You still hold the coin. Give it back (nothing), or keep it (Foul, and a lasting Guilt).',
  sheet: ['Name 9 or more weighs 2 by itself: they would like you to speak well of them.', 'A Hired Blade at your shoulder narrows their asking to between 5 and 7.', 'The Sellsword knows the going rate: the range is shown exactly.'] });

challenge({ id: 'stand-for-the-groom', name: 'Stand for the Groom', tier: 1, fits: ['town', 'wild', 'hold'], how: 'deal', sk: 'haggle', where: 'Also any hamlet.',
  line: 'The father wants land. The bride has not been asked, as is usual.',
  hint: 'A match to broker. Two people must be satisfied, and they do not want the same things.',
  setup: 'The groom’s people give you a purse of 15 coin and a list of what they will concede: a strip of meadow (weighs 4), a cow (3), the groom’s oath before a priest (2), and room for her mother (2). The father’s asking is 6 to 9, and he likes land. The bride has her own asking, 3 to 5, and one like, which you must find.',
  turns: 'Each of three offers is one bundle, put before both of them at once. You choose what goes in it. After each refusal you learn which of them refused, and each low end rises.',
  twist: 'Two scales, one offer. Coin weighs nothing to her and the oath weighs nothing to him; the cow pleases both a little and neither much. Anything over either asking is lost, and the groom’s people will count what you gave away.',
  win: 'Both satisfied: your fee is 12 coin less 1 for every weight you overpaid, a place at the wedding (heal to full), and 2 Name. Father only: the fee, and a Dread for the next fight: you watched her face.',
  lose: 'No match. The groom’s people want their purse back, and it is 3 coin lighter for your trouble.',
  sheet: ['Wits 3 shows her like before the first offer.', 'Presence 4: you may put your own word on the scale, once; it weighs 2 to both, and it is A Promise.', 'A Herb-Wife or Camp Follower in your company will simply ask her.'] });

challenge({ id: 'buy-the-company', name: 'Buy the Company', fits: ['war'], how: 'deal', sk: 'haggle', who: 'hired-blade', depth: 'mid',
  line: 'Forty men between contracts, sharpening things and watching the road.',
  hint: 'Hire a free company for one fight. Somebody else is bidding.',
  setup: 'They will stand with you at the way out (Beside Someone: 20 Health, dealing 6). Their asking is 8 to 13. Coin weighs 1 for every 3. They like a share: a half share of the spoils of that fight weighs 5, and you get half. Name weighs 1 for every 4 you have. They scorn promises and salve.',
  turns: 'Each of three offers you choose the mix of coin in hand, share to come, and reputation. After each refusal their captain tells you, as a courtesy, what the other side has offered so far.',
  twist: 'A failed deal is not a null result. If your third offer is refused they take the other contract, and the fight at the way out has them in it: one level up. Walking away after the second refusal leaves them neutral. The last offer is a bet on having read the range.',
  win: 'The company at your side for the way out.',
  lose: 'The company on the other side of it.',
  sheet: ['For Hire: your asking begins a weight lower; they know you.', 'A Banner-Bearer in your company weighs 2.', 'The mark Turncoat: they will not deal at all.'] });

challenge({ id: 'two-abbots-one-finger', name: 'Two Abbots and One Finger', tier: 1, fits: ['holy'], how: 'deal', sk: 'haggle', art: 'finger-bone', who: 'abbess', needs: { any: [{ item: 'knuckle' }, { slot: 'charm' }] },
  line: 'Both houses claim the saint. You are carrying the only part not in dispute.',
  hint: 'You are the seller, for once. Two buyers, each with a limit they will not say.',
  setup: 'Each abbot will pay up to a hidden limit between 18 and 36 coin. You name a price to one or the other, three asks in all. An ask at or under his limit is taken at once. An ask over it is refused, and his limit falls by 4: he has a chapter to answer to.',
  turns: 'Each ask you choose which abbot and what price. A refusal tells you the limit was lower than that, and lowers it further. You may use a refusal from one to judge the other, but they are not the same man.',
  twist: 'The scale runs the wrong way: you are fishing for a ceiling, and every miss lowers it. And either abbot will pay in something other than coin if asked: the abbess offers absolution (every burden leaves your deck) at any ask of 20 or under, with no haggling.',
  win: 'The price, or the absolution. The slot is empty.',
  lose: 'Three refusals: neither will see you again. You keep the relic, and both houses say it is false.',
  sheet: ['Wits 4: you are told which of the two has the deeper purse.', 'A second relic in your pack lets you sell to both, Foul: the second sale is at half.', 'The mark Alms-Thief: both limits begin 6 lower.'] });

challenge({ id: 'the-witchs-scales', name: 'The Witch’s Scales', fits: ['uncanny', 'wild'], how: 'deal', sk: 'convert', who: 'bog-witch', tier: 3, up: 'twice', best: true,
  line: 'She has no use for coin. She says so while looking at your shadow.',
  hint: 'Great things, paid for in parts of yourself. She gives no change, and likes it exact.',
  setup: 'She offers three works, each with its weight shown exactly. Unbinding: every burden leaves your deck (9). The Whetting: two cards of your choice are upgraded, and one of them a second time (12). The Road: your ambition’s next two steps are done (15). Coin weighs nothing. A year: your maximum Health is 2 less (4). Your shadow: your Nerve holds 1 less (5). A memory: a card of yours is hers; Common 2, Uncommon 3, Rare 5. Your name: all your Name; weighs 1 for every 3. A season of service: a follower goes to her for two places (4). A tooth: 2 Health (1).',
  turns: 'There is no range to find: the price is known. Each of three offers is a pile of things from your sheet, and you are building a sum. She refuses anything under the weight, and takes anything over.',
  twist: 'No change is given, and exactness is rewarded. Pay the weight to the ounce and she is pleased: she adds a small work of her own, one more card upgraded. So the decision is which parts of yourself add up to exactly 9, 12, or 15, and whether a tooth is worth pulling to round it.',
  win: 'The work, and if you paid exactly, her gift.',
  lose: 'Three offers refused and she shuts the door. Nothing is taken that was not accepted.',
  sheet: ['Everything here reads the sheet: a thick deck has memories to spare, a famous name is worth a work by itself.', 'The Crone may offer a secret in place of a tooth, once: weight 3.', 'Pact-bound: she will not deal. Somebody else has first claim.'] });

challenge({ id: 'the-share-out', name: 'The Share-Out', tier: 1, fits: ['outcast', 'wild'], how: 'deal', sk: 'haggle', who: 'outlaw-chief',
  line: 'Five round a blanket, and four knives nobody has put away.',
  hint: 'A division of spoils by vote. Whoever is left out will remember.',
  setup: 'On the blanket: 40 coin, a Rare weapon, and a relic. Five claimants: you, the chief, the old man, the boy, and the widow. A division stands if three of the five accept it, and you count as one. Each of the four has an asking weight of 2 to 4 and one like. One like is shown: the chief wants the weapon. Coin weighs 1 for every 5.',
  turns: 'You propose a division up to three times: who gets what, including you. After each failed proposal you see who voted against and one more like is shown. You need only two of them.',
  twist: 'A majority, not a counterpart. You are choosing whom to buy and whom to leave with nothing, and the cheapest two are not the safest two to disappoint. Anyone left with nothing takes it up later: the chief by an Ambush in this place, the widow by a curse (Ill-Wished for the next place), the boy by informing, the old man not at all.',
  win: 'Your share, as you wrote it.',
  lose: 'Three failures: the chief divides it, and your share is 5 coin and a look.',
  sheet: ['Presence 4: your own vote counts twice, once.', 'A follower at the blanket is a sixth claimant who votes with you and must be given something.', 'Branded: the asking of every one of them is 1 lower; you are among friends.'] });

// ---- ventures: a known deck, turned one at a time
challenge({ id: 'the-wreck-at-low-tide', name: 'The Wreck at Low Tide', fits: ['water'], how: 'venture', sk: 'dig', who: 'drowned-man',
  line: 'She comes out of the sand twice a month, and never for long.',
  hint: 'A wreck to pick over. The sea takes the deck from the bottom while you work the top.',
  setup: 'Twelve cards. Finds: cargo worth 6, 8, and 10 coin; the captain’s chest (14 coin; needs Thief’s Picks, a Crowbar, or Might 3 to open); two Round Flasks; the ship’s bell (sells for 12, or hangs as a charm). Hazards: Rotten Deck twice (the second: 5 Health and you drop one find), the Drowned once (a Dread for the next fight; it does not end the venture), and the Tide three times.',
  turns: 'Each turn you turn a card, spend a look, or leave. You know what is in the deck and, as it thins, how much of the good is still down there.',
  twist: 'The Tide is not a hazard that ends things. Each Tide card takes the bottom two cards of the deck away unseen. The third Tide floats you off: you leave at once with what you hold, less the heaviest find. The deck is shrinking from both ends, and what the sea takes may be the chest or may be the other Rotten Deck.',
  win: 'What you carried up the beach.',
  lose: 'The second Rotten Deck: you go through into the hold. 5 Health, and one find stays there.',
  sheet: ['Rope and Irons: Rotten Deck never bites.', 'A follower carries the heaviest find, so the third Tide costs nothing.', 'The mark Wrecker: the Drowned turn up three times, not once.'] });

challenge({ id: 'strip-the-field', name: 'Strip the Field Before the Crows', tier: 1, fits: ['war'], how: 'venture', sk: 'dig', who: 'camp-follower',
  line: 'Yesterday there was a battle here. Now there is a market.',
  hint: 'The dead have purses. Some of the dead are not dead yet.',
  setup: 'Fourteen cards. Finds: purses of 5, 5, and 7 coin; a mail shirt; a good sword (Uncommon); a banner. Hazards: Other Strippers twice (the second: they want half of what you hold, or a fight at once) and the Provost twice (the second: you are taken for a looter and Branded, unless you carry the Herald’s Baton or wear a lord’s colours). And the Dying, three times.',
  turns: 'Each turn you turn a card, look, or leave. Each of the Dying stops the turning until you have dealt with him.',
  twist: 'The Dying are not finds and not hazards: each is a choice in the middle of the deck. Give him water (a pot of salve): 1 Name, and he tells you where his captain fell, so you see the next two cards. End it (1 Nerve): his purse, 4 coin. Step over him: a Dread joins your deck for the next fight. The banner is a second choice: its lord pays 15 for it and its enemy pays 20, and each will know who you sold it to.',
  win: 'What you carried off.',
  lose: 'As the hazards say. The crows get the rest.',
  sheet: ['Will 3 shrugs off the first Dread from stepping over.', 'A Camp Follower knows the Strippers: they do not count against you.', 'The Sworn may not strip the dead of their own side, and are told which cards those are.'] });

challenge({ id: 'the-shut-house', name: 'The Shut House', fits: ['town', 'outcast'], how: 'venture', sk: 'dig', who: 'plague-doctor', needs: { foul: true },
  line: 'Boards on the door, a red cross, and a full strongbox by all accounts.',
  hint: 'A plague house, room by room. Nothing in it ends the search; it adds up.',
  setup: 'Eleven cards. Finds: the strongbox (12 coin), physic (3 pots of salve), plate (9 coin), a deed, the dead owner’s ring (a Signet Ring), and a living child in the attic. Hazards: Miasma, five times.',
  turns: 'Each turn you turn a card, look, or leave by the window you came in at. You count the Miasma you have turned and the Miasma still in the deck.',
  twist: 'No hazard ends it and none can be shrugged off. Each Miasma is a token you carry out. One token: nothing. Two: The Pox joins your deck until a leech sees to it. Three: The Pox stays for good, and 4 Health. Four: you do not walk out; you are found at 1 Health with nothing. The child, if you bring her down, costs a token herself: 3 Name, and the Foundling, if you have room.',
  win: 'What you carried out, and what you carried out in you.',
  lose: 'Four tokens.',
  sheet: ['Two pots of salve, rubbed in at the door, scrub one token.', 'A Censer in the charm slot ignores the first Miasma.', 'The Pox already in your deck: tokens two and three do nothing more to you.'] });

challenge({ id: 'paths-in-the-witch-wood', name: 'The Paths in the Witch-Wood', tier: 1, fits: ['uncanny', 'wild'], how: 'venture', sk: 'dig', who: 'bog-witch', up: 'type',
  line: 'Nine paths in. Some of them go the same way twice.',
  hint: 'A wood that dislikes being watched. Looking ahead has a price here.',
  setup: 'Ten cards. Finds: herbs (2 pots of salve), a spring (heal 6), a ring on a branch (a charm, Uncommon), the Standing Stone (one curse card of your choice is upgraded), the Hut (the door The Witch’s Scales opens here). Hazards: Turned Around three times (the second: you come out where you went in, with Delay 1) and Watched twice (the second: Ill-Wished joins your deck for the next place).',
  turns: 'Each turn you turn a card, look, or leave. Looks are where the decision lies.',
  twist: 'The wood moves when it is watched. A card you look at must be turned at once or put to the bottom; and every card put to the bottom adds one more Watched to the deck. Foresight is real and it thickens the wood against you.',
  win: 'What the paths gave.',
  lose: 'As the hazards say.',
  sheet: ['The Sight: your looks add nothing to the deck.', 'Barrow-touched: Watched never bites; you are used to it.', 'A Hound will not go in, and waits: he is not with you for a fight fought inside.'] });

challenge({ id: 'the-old-workings', name: 'The Old Workings', fits: ['under'], how: 'venture', sk: 'dig', art: 'pit', depth: 'mid',
  line: 'Three levels. The good ore was always one below where they stopped.',
  hint: 'A mine in three levels. Going deeper is easy. Coming back is counted.',
  setup: 'Three levels, each its own deck of five. The first: 4 and 6 coin, a Shovel, Bad Air, Rockfall. The second: 9 and 12 coin, a Horn Lantern, Bad Air, Rockfall. The third: 16 coin, a vein worth 22, a Rare thing, Rockfall, the Knockers. Hazards count across all three levels: the second Bad Air costs 6 Health and your finds from that level; the second Rockfall ends it with a Wound.',
  turns: 'On each level you turn cards or stop. When you stop you choose: go down, or start back. You carry two props, and one more for a Shovel or Rope and Irons; each level you go down uses one.',
  twist: 'The way out is played. Walking back up, you turn one more card from every level above you, and a hazard turned on the way out counts like any other. Depth is not only richer and worse; it buys you more unknown cards between you and the daylight. Out of props, you cannot go down at all.',
  win: 'What you carried to the adit.',
  lose: 'As the hazards say. The Knockers, met once, take the best find you hold and call it rent.',
  sheet: ['Might 3 shrugs off one Rockfall; a Horn Lantern or Grave Candle shrugs off one Bad Air.', 'A Torchbearer lets you see the top card of the level below before you go down.', 'The door The Knockers’ Share, taken earlier in this place, makes the Knockers a find: they show you the vein.'] });

// ---- wagers: something you carry, staked
challenge({ id: 'bones-with-the-drowned', name: 'Knucklebones With the Drowned', fits: ['water', 'uncanny'], how: 'wager', sk: 'stake', who: 'drowned-man', tier: 3, up: 'chosen',
  line: 'Three of them round a hatch-cover, playing for things they no longer need.',
  hint: 'They do not take coin. They play fair. What they pay in is not coin either.',
  setup: 'The stake is Health: 3 for each throw, paid when you throw. The odds are even, and shown. You win marks, not coin. One mark buys a drowned man’s purse: 12 coin. Two buy a lesson (one card of your choice is upgraded; they have had time to think). Three buy a Breath: once in this life, when you would die, you stand at 1 Health.',
  turns: 'Before each throw you decide whether to pay 3 Health and throw. After each win you decide whether to cash your marks or let them ride towards the dearer prize. Three throws at most.',
  twist: 'The pot does not double; it climbs a ladder of different things, and the top rung cannot be bought anywhere else. A lost throw wipes your marks and not your chance: you may start again from nothing if you have throws and Health left.',
  win: 'What your marks bought.',
  lose: 'The Health you staked. They thank you for the game, which is worse.',
  sheet: ['Knucklebones in your deck: you may use your own, and the odds are 60%.', 'Barrow-touched or carrying a lasting Dread: they deal you in for 2 Health a throw.', 'A weighted set is noticed. They do not mind; they play you for the bones.'] });

challenge({ id: 'the-captains-table', name: 'The Captain’s Table', tier: 2, fits: ['war', 'hold', 'water'], how: 'wager', sk: 'stake', who: 'hedge-knight', reads: ['deckPay'], best: true,
  line: 'He plays for what a man knows. He says coin is for sutlers.',
  hint: 'Card for card. Your own deck is the dice, so a bad deck is bad luck.',
  setup: 'He lays three of his cards face up: two Uncommon, one Rare. You stake a card of your own of the same rarity or better against the one you want. Then each of you turns the top three cards of your own shuffled fight deck. Attacks and guards count their number; a trick or a curse counts 5; a companion 4; a burden nothing. The higher sum wins both cards.',
  turns: 'You choose which of his cards to play for and which of yours to risk; the odds are worked from your real deck and shown. Then you choose whether to pay for an edge before the turn. Up to three games.',
  twist: 'There are no dice: the odds are your deck. A thin deck of strong cards wins; a deck full of Debt and Dread loses to a camp cook. For 1 Nerve you may set one card of your choice among your three, which is how a Hew comes to be on top.',
  win: 'His card, and your own back.',
  lose: 'Your card is his. He will play it against you if you ever meet him across a field.',
  sheet: ['Every burden in your deck is a blank in your three.', 'A deck of 12 or fewer shows better than even against him.', 'The Sworn’s Oath counts 10 here: he respects it.'] });

challenge({ id: 'the-silver-arrow', name: 'Shoot for the Silver Arrow', fits: ['town', 'hold', 'wild'], how: 'wager', sk: 'stake', art: 'longbow', reads: ['patience'],
  line: 'Sixty archers, one prize, and a forester nobody has beaten in nine years.',
  hint: 'A shooting match. Three ends, a leader to catch, and a choice of marks.',
  setup: 'Entry is 4 coin. Three ends. Each end you choose your mark. The clout: 1 point, your Finesse odds and 20% better. The wand: 2 points, at your odds. The popinjay: 4 points, 20% worse. The forester’s score is shown as it grows: 2, then 2, then 3. You need more than his 7 to win, and 5 for second.',
  turns: 'Before each end you see his total and your own and choose a mark. Safe points will not catch him; the popinjay will, twice, or once with a wand.',
  twist: 'You are racing a known score, so you always know exactly how much risk you need, and no more. After the second end you may ask him to shoot at the same mark as you for the third: he agrees, being proud, and then his 3 is no longer certain.',
  win: 'The Silver Arrow: worth 25 coin, or carried (pack: once in each fight, one attack of yours cannot be blocked). Second: a purse of 8.',
  lose: 'Your entry.',
  sheet: ['A Longbow in hand: 15% better. A Crossbow: 10%, and the crowd does not like it.', 'The Poacher’s Daughter may shoot in your place at 70% flat. The arrow is then hers: her card is upgraded and her Patience full.', 'Name 6 or more: the forester offers the same-mark wager himself, from the first end.'] });

challenge({ id: 'the-pale-riders-game', name: 'The Pale Rider’s Game', fits: ['uncanny', 'war', 'ruin'], how: 'wager', sk: 'stake', tier: 4, art: 'death-mask', depth: 'late', step: ['unknown', 'road'], best: true,
  line: 'He has a board set up on a dead horse, and time.',
  hint: 'A wager with the one who collects. The stake is years. It is not settled here.',
  setup: 'He turns your next three fights face up, as a courtesy: enemy, level, and Term. On each you may lay one wager, or none. Untouched: you will lose no more than 5 Health in it. Clean: you will play no Foul card and take no burden. Quick: it will end in four rounds. Each wager kept wins a year. Each one lost costs one: your maximum Health is 3 less, for good.',
  turns: 'At his board you choose, fight by fight, which wager to lay, knowing the enemy. Then you go and fight them, and the wager is settled by how you play, not by any throw.',
  twist: 'The game is not played at the table. The bets are on your own conduct in real fights, so they change how the next three fights must be played: a Quick wager turns a careful fight into a race. He takes no stake up front and forgets nothing.',
  win: 'Two years won: you are On Borrowed Time. The first time in each place that you would die, you stand at 1 Health; each time, your maximum Health is 2 less. Three: the same, and he gives back one thing he took from you in an earlier life.',
  lose: 'The years you lost. He tips his hat. You will see him once more, and that time there is no board.',
  sheet: ['A lasting Dread in your deck: he greets you by name and offers a fourth fight.', 'Refuse to play at all and he rides on: 1 Nerve, for the look he gave you.', 'He does not come to anyone twice in one life.'] });

// ---- posts: more places than hands, and no roll
challenge({ id: 'hold-the-farm', name: 'Hold the Farm Till Dawn', tier: 1, fits: ['wild', 'war'], how: 'posts', sk: 'placing', who: 'reaver-chief', reads: ['patience', 'heads'], best: true,
  line: 'A farmer, his wife, eleven cattle, and smoke on the next hill.',
  hint: 'Reavers by nightfall. More to guard than people to guard it. The fight still comes.',
  setup: 'Five posts. The gate: manned, the fight is at the place’s level; empty, one level up. The byre: manned, the cattle are kept (10 coin from the farmer); empty, lost. The well: manned, nothing; empty, shown as “they will foul it”. The loft: manned, the children are safe (2 Name); empty, they are taken. The road: a hand sent for help brings six men for the third round of the fight (12 damage to the enemy). Your hands: you, each follower, the farmer, and his wife. You must stand at the gate or the byre.',
  turns: 'You place every hand once, seeing each post’s two outcomes. Then night falls, every post resolves, and the fight at the gate is fought on the terms your placing made.',
  twist: 'The posts do not replace the fight; they write its terms and its spoils. And the well is not what it shows: they do not mean to foul it. One of them is down it already, and comes up behind whoever holds the byre (that post is lost unless two hands hold it). Wits 3, the Sight, or a Hound finds him before you place.',
  win: 'Each post held pays as shown, and the fight’s own spoils.',
  lose: 'Posts lost are lost whether or not you win the fight. Lose the loft and win the fight: a lasting Guilt.',
  sheet: ['Alone, you hold one post of five; with three followers, the farm is nearly safe and the fight is at level.', 'The farmer is worth nothing at the gate and everything in the byre.', 'A Hired Blade at the gate lowers the fight a level; a Foundling can only go to the loft.'] });

challenge({ id: 'order-of-march', name: 'Order of March', fits: ['war', 'wild', 'under'], how: 'posts', sk: 'placing', step: ['unknown', 'road'], reads: ['heads'],
  line: 'A merchant, a mule, a chest, and nine miles of country nobody likes.',
  hint: 'Escort work. Where everybody walks decides what kind of fight finds you.',
  setup: 'Five places in the line. Point: empty, the next fight is an Ambush. Rear: empty, a thing is cut from your pack on the way. The tree side: empty, the mule is shot and the chest must be carried (one card of your choice sits out the next fight). Beside the merchant: empty, he talks to whoever walks up. The mule’s head: empty, it bolts at the first noise, and the pay is halved. Your hands: you, each follower, and the merchant’s boy. The pay is 14 coin.',
  turns: 'You place each hand once and see what each empty place will cost. Then you walk it, the costs fall due, and the next fight begins in whatever state the line left you.',
  twist: 'The place beside the merchant is the false one. Nobody walks up to him: he is the one who sent word ahead about his own chest, for the insurance. Leave him alone and the next fight takes the Term The Chosen Ground against you; put a hand on him and nothing comes at all, and he pays 6 coin more to have it forgotten.',
  win: 'The pay, less what the empty places cost.',
  lose: 'There is no failing it; there is only arriving in worse order.',
  sheet: ['With no followers, you fill one place of five: take Point and pay the rest.', 'A Hound at Point also fills the tree side.', 'Wits 3 or Presence 4 reads the merchant before you set out.'] });

challenge({ id: 'get-the-barley-in', name: 'Get the Barley In', fits: ['wild', 'town', 'holy'], how: 'posts', sk: 'work', where: 'Any hamlet in August. Also abbey land.', reads: ['patience', 'heads'], up: 'follower',
  line: 'A black sky to the west, and half the field still standing.',
  hint: 'Harvest against the weather. They pay in bread, beds, and goodwill, not coin.',
  setup: 'Five posts. Reaping: best with Might. Binding: best with Finesse. Carting: best with the Ox, or Might. The tithe-count: best with Wits; empty, the proctor takes a fifth and calls it a tenth. The alehouse door: best with Presence; empty, the hired reapers are drunk by three. Your hands: you, each follower, and up to two hired reapers at 3 coin each. A post held by a hand that is good at it counts double.',
  turns: 'You place each hand once, and decide whether to spend coin on hired hands. Then the day happens at once. Count the posts held, doubles counting twice.',
  twist: 'The storm is the false post: the sky shows dusk, and it breaks at four. Carting counts for nothing unless it is held double, because sheaves left in the field are lost. Wits 3, a Herb-Wife, or a Pilgrim reads the sky right before you place.',
  win: 'Three counted: bread and a bed (heal 8). Five: that, and a share (3 pots of salve). Seven or more: harvest home. Heal to full, 2 Name, every follower’s Patience is full, and one follower’s card is upgraded: the one who worked the post they were best at.',
  lose: 'Fewer than three: a wet night in a barn, and one card of your choice sits out the next fight.',
  sheet: ['Followers are the whole of it: this is the challenge a large company was hired for.', 'A lone traveller with 6 coin holds three posts and eats.', 'The Sworn at the tithe-count will not let the proctor cheat even in your favour.'] });

challenge({ id: 'a-man-out-of-the-cells', name: 'A Man Out of the Cells', tier: 1, fits: ['hold', 'town'], how: 'posts', sk: 'theft', who: 'gaoler', art: 'key', needs: { foul: true },
  line: 'One gaoler, two dogs, a wall, and a man due to hang on Friday.',
  hint: 'A gaol-break, planned on a table. Every gap in the plan makes noise later.',
  setup: 'Six posts. The gaoler: kept drinking (Presence, or 6 coin). The key: lifted off his belt (Finesse, Light-Fingers). The dogs: quieted (the Hound, or a pot of salve). The wall: a line over it (Rope and Irons, a Grapnel, or Might 4). The horses: held outside (any hand). The cell: opened (the key post held, or Thief’s Picks). Each post left empty adds 1 to the Alarm.',
  turns: 'You place yourself, each follower, and such coin and gear as will stand in for a hand. A thing spent to hold a post is used up. Then it happens, at once.',
  twist: 'The prisoner is the false post. You were told who he is; he is somebody else: a lord’s spy, a different thief of the same name, or the hangman’s own brother. Wits 3 or a word with the gaoler beforehand (4 coin) tells you which, and you may still go through with it.',
  win: 'Alarm 0: clean. He is yours: Light-Fingers or a Hired Blade at no wage, or 25 coin from whoever wanted him. Alarm 1: the same, and the next fight in this place takes the Term Seized.',
  lose: 'Alarm 2 or more: it fails in the yard. You are Branded, Irons join your deck for the next fight, and you are 6 Health the worse.',
  sheet: ['Thief’s Picks fill the cell without the key.', 'Each follower is a post held; alone, you need coin, rope, picks, and salve, and you need all of them.', 'A Signet Ring or Forged Seal fills the gaoler’s post: you bring an order.'] });

// ---- inquiries: looks are few; then you commit
challenge({ id: 'a-cup-at-the-high-table', name: 'A Cup at the High Table', fits: ['hold'], how: 'inquiry', sk: 'finding-out', who: 'castellan', art: 'poison', tier: 2,
  line: 'Four cups are poured. The cupbearer’s hand shakes on one of them.',
  hint: 'One cup is poisoned. You may find out whose. You may also decide whose.',
  setup: 'Four cups: the lord’s, his brother’s, the chaplain’s, and yours. One is poisoned, and you do not know whom it was meant for. A look does one thing: tells you whether one cup is the poisoned one; or tells you whether one person at the table already knows. Further looks cost 5 coin each, slipped to the cupbearer.',
  turns: 'You spend your looks one at a time, each on a cup or a face. Then you commit, once: swap any two cups, denounce one person, or do nothing and drink.',
  twist: 'Finding the poison is half of it. The swap means you choose where it goes, and nobody will know you chose. Save the lord and he rewards you openly. Send it to the brother and the lord rewards you privately, and better. Send it to whoever poured it and nobody rewards you at all.',
  win: 'The lord saved by a word: 3 Name, and the loan of his armoury. The brother dead: 25 coin, a Deed, and a lasting Guilt. The poisoner dead by their own cup: gain 1 Nerve, and the house is a quieter place.',
  lose: 'Drink the wrong cup: 10 Health, and The Pox’s cousin: you have 1 less Effort in the first round of your next two fights. Denounce wrongly: 3 Name gone, and you are shown the gate.',
  sheet: ['Wits gives looks: at Wits 4 you can clear three cups and know the fourth.', 'The Crone may smell all four cups for one look.', 'Poison in your own pack: you may add a second cup, and then there is no innocent choice.'] });

challenge({ id: 'who-fouled-the-well', name: 'Who Fouled the Well', fits: ['town', 'wild'], how: 'inquiry', sk: 'judge', where: 'Any hamlet.', who: 'herbwife',
  line: 'They want a name by sundown, and have one ready if you do not.',
  hint: 'Five people, one guilty. They will act on whatever name you give.',
  setup: 'Five face down: the miller, the midwife, the reeve’s son, the priest’s housekeeper, and a stranger who came last week. A look does one thing: tells you truly whether one of them was at the well that night; or, at the well itself, tells you what was used (which rules out two of the five). Further looks cost 4 coin or 1 Nerve each: somebody leaned on.',
  turns: 'You spend looks, one at a time, on a person or on the well. Two of the five were at the well that night, and only one did it. Then you give a name, or decline to.',
  twist: 'They do not check. Whoever you name is driven out or hanged, and you are paid at once; the truth comes out only as you leave this place. Decline to name anyone and they take the stranger. You may also name whoever you were paid to name: the miller offers 10 coin for the midwife, before you begin.',
  win: 'The right name: 12 coin now, and 3 Name as you leave.',
  lose: 'A wrong name: 12 coin now, and as you leave, a lasting Guilt and 3 Name gone. No name: nothing now, and a Dread for the next fight when you hear what was done to the stranger.',
  sheet: ['Wits 4 names the right one for certain, with a look to spare.', 'A Herb-Wife knows what was used without a look.', 'The Sworn cannot take the miller’s coin.'] });

challenge({ id: 'the-saint-among-the-bones', name: 'The Saint Among the Bones', tier: 3, fits: ['holy', 'ruin', 'under'], how: 'inquiry', sk: 'finding-out', who: 'bone-saint', art: 'reliquary',
  line: 'Six skulls on a shelf. One of them worked miracles. The labels have rotted.',
  hint: 'Find a saint by what is known of him. The abbey cannot tell the difference. Something else can.',
  setup: 'Six skulls in two rows of three. The chronicle says three things of the saint: he was old, he was lame, and he died by the blade. Each skull has those three properties, yes or no, face down. A look does one thing: shows one property of one skull; or counts one property across a row (“two in this row died by the blade”). Only one skull has all three.',
  turns: 'You spend looks one at a time, choosing between a certain fact about one skull and a count across three. Then you lift one skull off the shelf.',
  twist: 'Every look past your stock costs a Dread for the next fight: they do not like being handled. And the abbey pays 20 coin for whichever skull you bring, right or wrong, and will never know. The saint knows. Bring the wrong one and the Bone-Saint is the gate fight of your next holy place. Bring the right one and he comes with you a while.',
  win: 'The right skull: 20 coin, and a True Relic (charm, Rare: the first burden you would take in each place is refused).',
  lose: 'The wrong skull: 20 coin all the same. And what follows.',
  sheet: ['Counting looks are worth more than they seem: Wits 2 with two counts can clear a row.', 'The Sight sees which row he is in before the first look.', 'A Grave Candle, lit, lets one extra look pass without a Dread.'] });

challenge({ id: 'one-of-the-party', name: 'One of the Party', tier: 1, fits: ['wild', 'war', 'hold'], how: 'inquiry', sk: 'finding-out', step: ['unknown', 'road'], who: 'assassin', reads: ['patience'],
  line: 'Five travellers at one fire. One of them opens the gate tonight.',
  hint: 'A traitor in the camp. Find him before dark, or fight on his terms.',
  setup: 'A note taken off a dead courier says who: “the one with a soldier’s hands who does not know the prayers”. Five travellers; each has two of four tells, face down: soldier’s hands, a heavy purse, hard-ridden boots, no prayers. A look watches one traveller through the meal and shows one of their tells, your choice of which kind to watch for. Further looks cost a night awake: a Weariness for the next fight.',
  turns: 'Each look you pick a traveller and what to watch for: hands, purse, boots, or prayers. A “no” is as useful as a “yes”. Before dark you bind one of them, or nobody.',
  twist: 'Each of your followers watches too, and gives a look of their own. But a follower with 1 Patience left has stopped paying attention, and their look is shown to you with no warning that it may be wrong. The largest company has the most eyes and the least reliable ones.',
  win: 'The right one bound: the next fight takes the Term The Chosen Ground in your favour, and the party pays 10 coin.',
  lose: 'The wrong one, or nobody: the next fight is an Ambush. A wrong one bound also costs 2 Name, and an apology nobody accepts.',
  sheet: ['Wits gives looks; four looks settle it for certain.', 'A Hound gives a look that is never wrong.', 'Alone, with Wits 1, you have one look and five faces.'] });

// ---------------------------------------------------------------------------------------------------------------------
// FIGHT TERMS. One line laid over a fight step that changes how that one fight begins, ends, or pays.
// A Term is not an enemy: any enemy that fits can carry it. rule: the change, with numbers. shows: what the map shows before you commit.
// pays: what it does to the spoils. sheet: what you carry that bends or voids it.
// ---------------------------------------------------------------------------------------------------------------------

term({ id: 'ambush', name: 'Ambush', fits: ['wild', 'war', 'outcast', 'ruin', 'under'], step: ['fight', 'gate'],
  line: 'You find out about it from the first one who hits you.',
  hint: 'A fight that begins before you are ready.',
  rule: 'In the first round you draw 3 cards, not 5, and have 2 Effort, not 3. The enemy’s first move is not shown.',
  shows: 'The step shows a fight with its enemy card face down. An Ambush earned by an earlier choice is shown as an Ambush; one drawn by the place is not.',
  pays: 'Spoils are 5 coin more: they were carrying what they took from the last traveller.',
  sheet: ['A Hound, Wits 4, or The Sight: you were not surprised. The Term does nothing.', 'Marked of the Camp: never, at outcast places.'] });

term({ id: 'before-witnesses', name: 'Before Witnesses', fits: ['town', 'hold', 'war', 'outcast'], step: ['fight', 'wayout'],
  line: 'Two hundred people who will each tell it differently, and all tell it.',
  hint: 'A fight that is watched. Name is staked on how it is won, and on whether.',
  rule: 'Companion cards cannot be played: it is between the two of you. Every Foul card you play costs 1 Name. Winning pays Name twice over. Yielding costs 3 Name.',
  shows: 'A ring of heads round the enemy’s picture, and the Name at stake as a kind.',
  pays: 'Coin as usual. Name doubled.',
  sheet: ['Name 9 or more: the enemy begins with 1 Fear; they have heard.', 'A Banner-Bearer or Fool may still be played: they work the crowd, not the enemy.'] });

term({ id: 'a-price-to-walk-away', name: 'A Price to Walk Away', fits: ['any'], reads: ['purse'],
  line: 'He names a figure before anyone has drawn. He expects to be argued down.',
  hint: 'A fight you may buy off, at any point. The price moves with the fight.',
  rule: 'On your turn, at any time, you may pay and end it. The price opens at 20 coin and falls by 4 for every 10 Health the enemy has lost. It rises by 4 for every Wound you have taken in this fight: he can see how it is going.',
  shows: 'A purse on the step, with the opening price.',
  pays: 'Bought off: no spoils, and the step counts as passed. Fought to the end: spoils as usual.',
  sheet: ['Presence 4: the price opens at 14.', 'For Hire: he offers you half of it back to change sides at the next fight, which takes the Term Beside Someone with him.', 'An empty purse cannot use this Term at all.'] });

term({ id: 'for-a-stake', name: 'For a Stake', fits: ['town', 'hold', 'war', 'outcast', 'water'], reads: ['gearState'],
  line: 'Both of you put something on the ground first.',
  hint: 'A fight for what each side lays down. Yours is your choice, within reason.',
  rule: 'The enemy’s stake is shown. You match it from your own gear, cards, or coin, to the same worth or more. The winner takes both. Yield, and your stake is lost with nothing more; break them, and theirs is yours.',
  shows: 'The enemy’s stake, by name, under their picture.',
  pays: 'The stake, in place of the usual coin. Cards are offered as usual.',
  sheet: ['A staked piece of gear is not worn for the fight. A staked card is not in your deck for it.', 'Name 12 or more may be staked whole in place of goods: lose, and it is 0.'] });

term({ id: 'beside-someone', name: 'Beside Someone', fits: ['any'],
  line: 'Somebody else’s quarrel, or yours, with somebody else’s arm in it.',
  hint: 'An ally in the fight who is not a card. They can die in it.',
  rule: 'An ally stands with you: Health and damage as the entry says (most often 12 Health, dealing 5). At the end of each of your turns the ally deals their damage. The enemy’s first attack each round falls on the ally if you have no Guard, and on you if you have. Your Guard cards may be played on the ally.',
  shows: 'A second, smaller picture beside the enemy’s, with the ally’s Health and damage.',
  pays: 'If the ally lives, the coin is split as the entry says. If the ally dies, the coin is yours, and so is the telling of it: 1 Name gone, or a Dread for the next fight, by who they were.',
  sheet: ['Presence 3 or more: the ally deals 1 more for each point over 2.', 'Companion cards that give Guard to “you” may be given to the ally.'] });

term({ id: 'alive', name: 'Alive', tier: 1, fits: ['town', 'hold', 'holy', 'war', 'wild'], best: true,
  line: 'Somebody wants this one breathing, and is paying for the difference.',
  hint: 'An enemy you must not kill. Harder than killing.',
  rule: 'The enemy is taken when their Health stands between 1 and 5 at the start of their turn: they go down and stay down. Take them to 0 and they are dead, and the Term is failed. Each Fear on them widens the window by 2. Poison, Bleed, and anything that deals damage outside your turn still counts.',
  shows: 'A rope on the step, and who wants them.',
  pays: 'Taken alive: the usual coin and half again, and what the entry promised. Killed: the usual coin, and what the entry threatened.',
  sheet: ['Rope and Irons: the window is 1 to 10.', 'A Hound holds what he catches: the window is 3 wider.', 'Cards that deal exactly what they say are worth more here than cards that deal a great deal.'] });

term({ id: 'to-first-blood', name: 'To First Blood', fits: ['town', 'hold', 'holy', 'outcast'],
  line: 'Honour is satisfied by a remarkably small amount of it.',
  hint: 'A short fight that nobody dies in, unless somebody refuses to stop.',
  rule: 'The fight ends when either side has lost 8 Health in all, past Guard. That side has lost. Nobody takes a Wound, and Health cannot fall below 1. When blood is called, the winner may refuse to stop: the Term is gone, the fight goes on as an ordinary one with full spoils, and it costs 2 Name. An enemy three levels or more above you refuses for certain if you bleed first.',
  shows: 'A single drop on the step.',
  pays: 'Stopped at first blood: half the usual coin, no gear, cards as usual. Fought on: everything.',
  sheet: ['A deck built to block and wait loses these: the enemy needs only 8.', 'Foul cards played here cost 1 Name each, as before witnesses.', 'Oathbound cannot refuse to stop.'] });

term({ id: 'hold-the-line', name: 'Hold the Line', fits: ['war', 'hold', 'water', 'under'], step: ['fight', 'wayout'],
  line: 'They come one at a time, the place being narrow. That is the luck.',
  hint: 'You are not asked to win. You are asked to still be standing.',
  rule: 'Five rounds. The enemy’s Health does not matter: each round a fresh one steps up, and its move is shown. You hold if you are standing, and have not yielded, at the end of the fifth. Every enemy you do drop (10 damage in one round, past Guard) is worth 4 coin.',
  shows: 'A bridge, a gate, or a stair on the step, with the number 5.',
  pays: 'Held: what was behind you is safe, and pays as the entry says; most often 14 coin and 2 Name. Not held: nothing, and what was behind you is lost.',
  sheet: ['A deck of guards holds it. A deck of attacks is paid for it.', 'A follower with full Patience may stand one round for you: you take no damage that round, and they lose 1 Patience.'] });

term({ id: 'in-the-dark', name: 'In the Dark', fits: ['under', 'ruin', 'uncanny', 'wild'],
  line: 'You can hear it. That is not the same thing.',
  hint: 'A fight without light. You act before you know what is coming.',
  rule: 'Each round, the enemy’s move is shown only after you have played your first card. The Dead and the Bodiless are not troubled by the dark; living enemies deal 2 less.',
  shows: 'The step is drawn black, with the enemy’s outline only.',
  pays: 'As usual.',
  sheet: ['A Horn Lantern, a Torch, a Torchbearer, or a Grave Candle (used up) voids the Term.', 'The Sight: you see the move as usual, and the enemy does not see yours: they deal 2 less whatever they are.', 'Barrow-touched: the dark is home. You have 1 more Effort in the first round.'] });

term({ id: 'hallowed-ground', name: 'On Hallowed Ground', fits: ['holy'], step: ['fight', 'wayout', 'gate'],
  line: 'Blood on these stones has to be answered for, by whoever spilled it.',
  hint: 'A fight where killing is a sin and curses do not come easily.',
  rule: 'Whoever kills here takes a lasting Guilt; breaking the enemy, or taking a yield, does not. Curse cards cost 1 more Effort. The Dead take 3 more from every attack.',
  shows: 'A cross over the step.',
  pays: 'As usual. A kill avoided is noted: the parting at this place counts it for you.',
  sheet: ['Oathbound: your Oath gives 3 more Guard here.', 'Unshriven, or Pact-bound: curses cost what they always cost, and holy enemies are one level up.'] });

term({ id: 'trial-by-combat', name: 'Trial by Combat', fits: ['hold', 'town', 'holy'], step: ['fight', 'wayout'], tier: 2,
  line: 'The court has heard both sides and would now like to see them.',
  hint: 'You fight for a verdict. Whose case it is decides what winning is worth.',
  rule: 'You fight the other side’s champion, one level up. No yield is taken from either side; breaking counts as losing. No companion may be played. The case is shown: your own (a Brand, a Debt, a charge), or somebody’s who has hired you.',
  shows: 'Scales on the step, and the case in a line.',
  pays: 'Your own case: the Brand is struck out, or every Debt, or the charge. Somebody else’s: 20 coin and 3 Name. Lose and live: the verdict goes against you, with its fine or its mark.',
  sheet: ['An Oath in your deck costs nothing to play here.', 'Name works both ways: at 9 or more the champion is two levels up, because they sent for a better one.'] });

term({ id: 'chained-together', name: 'Chained Together', fits: ['outcast', 'hold', 'war'], tier: 1,
  line: 'Three feet of chain, wrist to wrist. Somebody has bet on it.',
  hint: 'No distance, no yielding, no running. It ends one way.',
  rule: 'Neither side can yield or break. Every Guard card gives 2 less, for both. Every attack deals 2 more, for both. Moves and cards that step back, wait, or stall do nothing.',
  shows: 'A chain across the step.',
  pays: 'The usual coin and half again: a share of the book.',
  sheet: ['Might 4: you may spend 2 Effort to drag them off their feet: they lose their move this round. Once.', 'Thief’s Picks: at the start of any round, 1 Effort to be free of it; the Term ends, and the crowd wants its money back (no extra coin).'] });

term({ id: 'the-crowd', name: 'The Crowd', tier: 1, fits: ['town', 'outcast', 'war'],
  line: 'They paid to see something. They will decide what they saw.',
  hint: 'A crowd with a mood. It pays those who please it and pelts those who do not.',
  rule: 'The crowd has a Mood from 3 against you to 3 for you, starting at 0. Any single attack of yours that lands 8 or more past Guard: 1 for you. Any round in which you play no attack: 1 against. A Foul card they can see: 2 against. At 3 for you, coin is thrown (8 coin at the end) and the enemy has 1 Fear each round. At 3 against, things are thrown: 2 Health a round.',
  shows: 'A row of heads along the top of the step.',
  pays: 'As usual, and what was thrown.',
  sheet: ['Presence 3: the Mood starts at 1 for you. Branded: at 1 against.', 'A Fool or Banner-Bearer played is worth 1 Mood, once.'] });

term({ id: 'steel-stays-sheathed', name: 'Steel Stays Sheathed', fits: ['town', 'holy', 'hold'], reads: ['law', 'gearState'],
  line: 'The peace is on. Fists are not steel, the reeve has ruled.',
  hint: 'A fight under the peace. Weapons do nothing; nobody dies.',
  rule: 'Gear in the hand and off-hand slots gives nothing. Every attack deals half, rounded up. Nobody takes a Wound, and nobody dies: at 0 Health a side is down, and the other goes through their pockets.',
  shows: 'A peace-knot on the step. It appears only where the law of the place is a peace.',
  pays: 'A third of the loser’s coin, whoever the loser is. No gear, no cards.',
  sheet: ['Might is the whole of it; Finesse adds to guards as ever.', 'Draw steel anyway (any card marked Steel): it deals its full number, and you are Branded as the fight ends.'] });

term({ id: 'the-chosen-ground', name: 'The Chosen Ground', fits: ['any'],
  line: 'Somebody was here first, and had the afternoon to think about it.',
  hint: 'One side picked the place. The map says which.',
  rule: 'The side that chose the ground has 1 more Effort in rounds one and two (for an enemy: 4 more Guard each of those rounds). The other side draws 4 cards in round one, not 5 (for an enemy: its first move is its weakest).',
  shows: 'A flag on the step: yours or theirs.',
  pays: 'As usual.',
  sheet: ['Earned by waiting for a pursuer, unmasking a traitor, or coming over a wall.', 'Wits 4, facing theirs: you see the ground for what it is, and draw 5.'] });

term({ id: 'the-hostage', name: 'The Hostage', fits: ['war', 'outcast', 'wild', 'hold'], tier: 2,
  line: 'He has somebody by the hair, and a short knife, and a plan.',
  hint: 'Somebody is held between you. Heavy blows land on the wrong person.',
  rule: 'The hostage has 9 Health. Every single attack of yours that lands 10 or more past Guard also deals 3 to the hostage. At 3 Fear the enemy lets go, and the Term ends. If the enemy’s Health falls below a third, they cut: the hostage takes 5 at the start of each round.',
  shows: 'A second, bound figure in the enemy’s picture, and who it is.',
  pays: 'Hostage alive: the usual coin, and the hostage’s thanks as the entry says (most often 3 Name, or a follower). Hostage dead: the usual coin, and a lasting Guilt.',
  sheet: ['Fear is the clean way through; so are many small attacks.', 'A Poacher’s Daughter or a Crossbow: one attack each fight ignores the Term.'] });

term({ id: 'the-ward', name: 'The Ward', fits: ['any'],
  line: 'A cart, a child, or a chest. It cannot fight and must arrive.',
  hint: 'Something of yours to keep alive. The enemy chooses each round whom to hit.',
  rule: 'The ward has 14 Health. Each round the enemy’s move shows whether it is aimed at you or at the ward. Your Guard cards may be played on either. If the ward falls the fight goes on, and what the ward was worth is lost.',
  shows: 'A small cart or figure behind your side of the step.',
  pays: 'Ward standing: as the entry says. Ward lost: the usual coin, less the pay.',
  sheet: ['A follower may stand with the ward: once in the fight, an attack on it is taken by them for 1 Patience.', 'A shield in the off hand gives its Guard to both of you at once, the first time each round.'] });

term({ id: 'no-breath-between', name: 'No Breath Between', tier: 1, fits: ['war', 'ruin', 'under', 'outcast'], step: ['fight', 'wayout'], depth: 'mid',
  line: 'The second one was waiting for the first to finish with you.',
  hint: 'Two enemies, one after the other, on one deck.',
  rule: 'When the first enemy falls the second steps in at once, and is shown from the start. Your hand, your Guard, and your discard pile carry over; your deck is not reshuffled until it runs out. Cards that are Used up stay used.',
  shows: 'Two pictures on one step, one behind the other.',
  pays: 'Both spoils, and 5 coin more.',
  sheet: ['A thin deck comes round again sooner, and is glad of it.', 'You may yield to the second having beaten the first: you keep the first one’s spoils.'] });

term({ id: 'paid-to-lose', name: 'Paid to Lose', fits: ['town', 'outcast', 'war'], tier: 2, best: true,
  line: 'A man you have never seen says round four would suit him.',
  hint: 'A purse for going down. It has to look right. Winning has a price too.',
  rule: 'Yield in round four or later, having dealt at least 10 past Guard and lost at least 8 Health, and the purse is yours: 18 coin. Yield too early or too clean and nobody is fooled: no purse, and 2 Name gone. Win and the man who paid has lost a great deal of money.',
  shows: 'A purse with a line through it. It appears only on fights that are watched.',
  pays: 'Lose well: 18 coin and no spoils. Win: spoils as usual, and he sends the Bruiser to your next fight step as an Ambush.',
  sheet: ['The Sworn cannot take the purse; it is Foul.', 'Presence 3: you may sell the same fall twice, to two men: 30 coin, and both learn of it by the next town.'] });

term({ id: 'blood-price', name: 'Blood Price', fits: ['town', 'wild', 'hold', 'outcast'],
  line: 'Somebody has paid for this one dead, and he knows who.',
  hint: 'A killing paid for in advance. He will try to outbid them.',
  rule: 'You were paid, or will be, for this enemy’s death: 8 coin more if he dies. At half Health he offers for his life: 15 coin, on your turn, once. Take it and the fight ends; it is Foul, your word to the one who paid being what it was.',
  shows: 'A coin with a skull side on the step.',
  pays: 'Dead: the usual coin and 8 more. Spared for 15: no spoils, and whoever paid hears of it at the next place.',
  sheet: ['Oathbound: you cannot take the 15, and the kill breaks nothing.', 'A Wits of 3 hears what he is really offering: with the 15 comes the name of who paid, which he will buy from you again.'] });

term({ id: 'quietly', name: 'Quietly', tier: 1, fits: ['hold', 'town', 'holy', 'under'], best: true,
  line: 'Forty men are asleep on the other side of that door.',
  hint: 'A fight that must not be heard. Big cards are loud.',
  rule: 'The Alarm starts at 0 and goes up by 1 at the end of each round. Every card you play that costs 2 Effort or more is loud: 1 more Alarm. At 5 the house is awake: the enemy heals 8 and deals 3 more from then on, and again every second round after.',
  shows: 'A sleeping head on the step.',
  pays: 'Done before the Alarm reaches 5: the usual coin, and whatever they were guarding, undisturbed (an extra find, shown as a kind).',
  sheet: ['Finesse 4: your first loud card each fight is not loud.', 'A Hound barks: the Alarm starts at 1. A Torchbearer’s light is seen: at 1.', 'Curses are silent, whatever they cost.'] });

term({ id: 'the-hall-is-burning', name: 'The Hall Is Burning', fits: ['hold', 'town', 'holy', 'war'], step: ['fight', 'wayout'],
  line: 'Neither of you lit it. Neither of you is leaving first.',
  hint: 'A fight inside a fire. It hurts both sides more each round, and something in it is worth saving.',
  rule: 'At the end of round one both sides lose 1 Health; round two, 2; and so on, past any Guard. Somewhere in the hall is a thing worth having, shown as a kind: on any turn, 2 Effort drags it clear. Either side may walk out through the fire at any time: for you it is a yield with no shame and no pursuit, and 4 Health.',
  shows: 'Flame along the top of the step, and a chest, a child, or a book under it.',
  pays: 'As usual, less what burned: gear from this fight is drawn one rarity lower. The thing dragged clear is yours, or somebody’s who will thank you.',
  sheet: ['A Traveller’s Cloak, wetted, takes the first three rounds of it.', 'The Dead do not burn until round four, and then burn double.', 'A follower can drag the thing clear for you, for 1 Patience and no Effort.'] });

term({ id: 'seized', name: 'Seized', fits: ['town', 'hold', 'holy'], reads: ['gearState'],
  line: 'They are not here to kill you. They want what is in the sack.',
  hint: 'The Watch, and a charge. Lose, and what you took here is forfeit.',
  rule: 'Yield, break, or fall, and every good marked Hot and all coin won in this place is taken, and you are Branded. From round four a second file arrives: the enemy deals 2 more.',
  shows: 'A hand on a shoulder on the step.',
  pays: 'Win: nothing but your own goods kept, and the Hot mark comes off them. The Watch carries no purse.',
  sheet: ['Throw down the sack on any turn (everything Hot): the fight ends, and there is no Brand.', 'A Letter of Passage: the second file does not come.'] });

term({ id: 'the-breach', name: 'The Breach', fits: ['war', 'hold', 'ruin'], step: ['fight', 'wayout'], depth: 'mid',
  line: 'A gap in the wall one man wide, and a queue.',
  hint: 'A narrow place. They cannot all come at once. They can keep coming.',
  rule: 'Only one can reach you: enemy moves that strike more than once strike once. Rubble is cover: every Guard card, yours and theirs, gives 3 more. At the start of every third round a fresh man steps up: the enemy regains 8 Health.',
  shows: 'A broken wall across the step.',
  pays: 'As usual, and 4 coin for every fresh man you outlasted.',
  sheet: ['Kill quickly or not at all: the third round is the clock.', 'A shield wall of two (a Squire, a Hired Blade): the fresh man comes every fourth round.'] });

term({ id: 'the-thing-between-you', name: 'The Thing Between You', fits: ['ruin', 'holy', 'war', 'water'], tier: 2,
  line: 'A coffin, a banner, a relic. Each of you has a hand on it.',
  hint: 'A fight over a thing, won by holding it and not by killing.',
  rule: 'At the end of each round, whoever dealt more past Guard holds the thing. Hold it at the end of three rounds running and it is yours: the fight ends. A side that is killed or breaks has lost it as well.',
  shows: 'The thing itself, drawn between the two sides, and what it is.',
  pays: 'The thing, as the entry says. No coin unless the enemy also fell.',
  sheet: ['Steady damage every round beats one great blow.', 'Might 4: holding it, you may strike with it once: 6 damage, and it is worth a third less.'] });

term({ id: 'covered', name: 'Covered', fits: ['hold', 'war', 'town', 'wild'],
  line: 'A crossbowman on the wall, paid by neither of you, bored.',
  hint: 'Somebody is shooting into the fight. He is not particular.',
  rule: 'At the end of every second round a bolt comes down: 6 damage to whichever side has less Guard standing at that moment. On a tie, you.',
  shows: 'A small figure above the step, with a bow.',
  pays: 'As usual.',
  sheet: ['Guard kept past the end of the round is the whole game: play your guards last.', 'A Crossbow or Longbow of your own: 1 Effort, once, and he stops.', 'Name 9 or more: he is shooting for you. Ties go to the enemy.'] });

term({ id: 'truce-of-saint-orran', name: 'The Truce of Saint Orran', fits: ['any'], tier: 4, step: ['fight', 'gate', 'wayout'],
  line: 'One day in the year when no blood may be shed. It is today.',
  hint: 'The enemy lays down arms and waits to see what you are.',
  rule: 'The enemy will not strike first. Keep the truce and there is no fight: you sit at one fire, and may buy from them one card that is theirs alone, their signature move as a card, for 15 coin; the step is passed with no other spoils. Break it and they do nothing for two rounds, and their spoils are doubled. And you are the Truce-Breaker, for good: no holy place opens a door to you, and no enemy ever takes your yield.',
  shows: 'A white rod laid across the step. Everybody in the world knows what it means.',
  pays: 'Kept: the card, if you buy it. Broken: double spoils, once.',
  sheet: ['Oathbound cannot break it.', 'The Dead and the Bodiless do not keep it: against them the Term is void, and you are told so.', 'It comes once in a life, and not to a Truce-Breaker.'] });

// ---------------------------------------------------------------------------------------------------------------------
// PARTINGS. What closes a stay: after the fight at the way out is won, before the three roads.
// A parting is the place’s last word. It may count the stay (what you kept, broke, borrowed, bought, and left), offer the spoils of the
// one who held the way out, call in what was lent, or open a door the enemy was standing in front of.
// counts: what of the stay it reads. Its kind is hinted on the way-out step from the start, so a stay can be played towards it.
// ---------------------------------------------------------------------------------------------------------------------

// ---- any place
parting({ id: 'what-the-stay-taught', name: 'What the Stay Taught', fits: ['any'], sk: 'reckoning', up: 'played',
  line: 'A fire, a whetstone, and time to think about what your hands did.',
  hint: 'The stay is counted by what you played. One card is the better for it.',
  counts: 'Every card you played in this place’s fights, and how often.',
  text: 'The count is shown: your three most played cards here, and your three least.',
  options: [
    o('Keep what worked', null, 'The card you played most in this place is upgraded. On a tie, you choose among the tied.'),
    o('Drop what did not', null, 'Of the cards you never played here, remove one.'),
    o('Think harder about it', null, 'Choose either of your two most played cards to upgrade.', { attr: ['wits', 3] }),
  ] });

parting({ id: 'arms-purse-or-word', name: 'Arms, Purse, or Word', fits: ['any'], sk: 'spoils', up: 'type',
  line: 'Whoever held the way out is at your feet, with everything he had.',
  hint: 'Three things to take from the fallen. Each has somebody attached to it.',
  counts: 'Whether the one at the way out was killed or broken.',
  text: 'There is time to take one thing properly before somebody comes.',
  options: [
    o('His arms', null, 'One piece of Rare gear, his own. You carry the mark Wearing a Dead Man’s Steel: somebody will know it.'),
    o('His purse', null, '+26 coin. It was not all his: a Debt comes with it, owed to whoever staked him.'),
    o('His word', null, 'He owes you his life and knows it. The mark Owed a Turn, and he teaches you the thing he nearly beat you with: his signature card joins your deck, or one attack or guard card of your choice is upgraded.', { did: 'broke' }),
    o('His place', null, 'His men look at you. One of them follows you at no wage: a Hired Blade, with 2 Patience.', { attr: ['presence', 4], room: true }),
  ] });

parting({ id: 'bury-what-you-killed', name: 'Bury What You Killed', tier: 1, fits: ['any'], sk: 'reckoning', needs: { did: 'slew' }, art: 'shovel', up: 'earned', best: true,
  line: 'He lies where he fell. The ground is soft enough.',
  hint: 'A grave, or the pockets, or the crows. The card that ended it is remembered.',
  counts: 'The card that struck the last blow at the way out.',
  text: 'Nobody else is going to do it.',
  options: [
    o('Dig', 'Delay 1; nothing with a Shovel', 'The card that struck the last blow is upgraded. Any Dread you took in this place leaves your deck.'),
    o('Go through him first, then dig', 'Delay 1', '+8 coin. The Dread stays; the card is not upgraded. You did bury him: 1 Name.', { foul: true }),
    o('Leave him for the crows', null, 'Nothing. If he was one of the Dead already, he is the gate fight of your next ruin, and is shown.'),
  ] });

parting({ id: 'the-bill', name: 'The Bill', fits: ['town', 'hold', 'holy'], sk: 'reckoning', who: 'magistrate',
  line: 'A clerk has been keeping a list since the gate. It is neat.',
  hint: 'Everything you were given free here is written down. It is now presented.',
  counts: 'Every free service, loan, bed, and waived law you had in this place.',
  text: 'Each line is 4 coin. With nothing on the list he bows, and there is no bill.',
  options: [
    o('Pay it', '4 coin a line', 'Quit of the place. A Letter of Passage, for being a man who pays.'),
    o('Dispute it', null, 'He strikes half the lines, rounded in your favour, and you pay the rest.', { attr: ['wits', 3] }),
    o('Sign for it', null, 'A Debt joins your deck for every three lines or part of three.'),
    o('Walk out', null, 'You are Branded in this lord’s lands.', { foul: true }),
  ] });

// ---- town
parting({ id: 'the-reeves-reckoning', name: 'The Reeve’s Reckoning', fits: ['town'], sk: 'reckoning', who: 'magistrate', reads: ['law'],
  line: 'The town has been watching. Towns do.',
  hint: 'The town settles with you by how you kept its law.',
  counts: 'Foul acts done here, and whether the law of the place was ever pressed on you.',
  text: 'The reeve reads it out at the gate, in front of whoever is passing.',
  options: [
    o('Take the freedom of the town', null, 'Offered after a stay with no foul act and no burden carried out. Choose one: a Letter of Passage; a night at the reeve’s own table (heal to full); or his word sent ahead (one free door at your next town).', { clean: true }),
    o('Take what is due you', null, 'Offered when you kept the law but carry burdens: 8 coin, and no more said.'),
    o('Pay the fines', '5 coin for each foul act here', 'Quit. Nothing is written down.'),
    o('Be written down', null, 'Offered in place of paying: you are Branded.'),
  ] });

parting({ id: 'three-masters', name: 'Three Masters', fits: ['town'], sk: 'spoils', who: 'smith', up: 'type',
  line: 'The guilds were under that man’s thumb. Three of them send word.',
  hint: 'Three craftsmen, each offering to better one kind of card. Each wants paying differently.',
  counts: 'Nothing. It is thanks.',
  text: 'You have time to visit one before the gate shuts, or two if you do not mind what the second costs.',
  options: [
    o('The cutler', 'the gear from the way-out fight', 'One attack card of your choice is upgraded.'),
    o('The armourer', '6 coin', 'One guard card of your choice is upgraded.'),
    o('The apothecary', 'a pot of salve, and your word', 'One trick or curse card of your choice is upgraded. A Promise joins your deck: bring her something from a wild place.'),
    o('Two of them', 'both prices, and Delay 1', 'Both upgrades.'),
  ] });

// ---- hold
parting({ id: 'a-boon-of-the-lord', name: 'A Boon of the Lord', fits: ['hold'], sk: 'spoils', who: 'castellan',
  line: 'He says to name it. He has plainly decided already what he will refuse.',
  hint: 'One thing asked of a lord. Each gift comes with a hook in it.',
  counts: 'Your Name, and whether you served him or merely happened to.',
  text: 'With Name 9 or more you may ask twice.',
  options: [
    o('Land', null, 'A Deed: 4 coin at every way out, for good. And A Promise in your deck: come back to a hold within three places and do homage, or the Deed is void and you are Branded.'),
    o('Arms', null, 'One piece of Rare gear from his own wall. He keeps what you were wearing in that slot.'),
    o('A man', null, 'A Squire follows you, upgraded. He writes to the lord. The law of every hold is pressed on you first.', { room: true }),
    o('Pardon', null, 'The Brand is struck out, and every Debt owed in his lands.', { any: [{ trait: 'marked' }, { burden: 'debt' }] }),
  ] });

parting({ id: 'the-door-behind-the-dais', name: 'The Door Behind the Dais', fits: ['hold', 'ruin'], sk: 'only-now', art: 'key',
  line: 'On his belt, three keys. You have time for one lock.',
  hint: 'Three shut doors and one choice. Each is hinted, none is shown.',
  counts: 'Nothing. The keys were on whoever held the way out.',
  text: 'A strongroom, an armoury, and a door with a grille at the bottom for passing food through.',
  options: [
    o('The strongroom', null, '+25 coin, Hot until you have left the next place: it is somebody’s rent.'),
    o('The armoury', null, 'One piece of Rare gear, or two Uncommon.'),
    o('The grille', null, 'Somebody has been kept here a long time. A Rare follower, if you have room; if not, he tells you one thing worth knowing: your ambition’s next step is done.'),
    o('All three, quickly', null, 'A Finesse check, shown, for each door past the first. The first failure brings the household: you keep what you have, and the gate fight at your next hold is the Sergeant-at-Arms.', { item: 'picks' }),
  ] });

// ---- holy ground
parting({ id: 'the-chapter-sits', name: 'The Chapter Sits', fits: ['holy'], sk: 'reckoning', who: 'abbess', up: 'random',
  line: 'Thirty old men in a cold room, deciding what you are.',
  hint: 'The house judges your stay. A clean one is blessed; the other kind is offered penance.',
  counts: 'Foul acts and kills in this place, and every step taken without either.',
  text: 'They have a remarkably full account of it.',
  options: [
    o('Be blessed', null, 'Offered after a stay with no foul act. Choose one: every burden of one kind leaves your deck; or your Nerve holds 1 more; or one card, picked at random, is upgraded for every step you took here, three at most.'),
    o('Do penance', '6 Health', 'Then be blessed, as above.'),
    o('Pay for a mass', '10 coin', 'One burden leaves your deck.'),
    o('Walk out unshriven', null, 'A lasting Dread. If you killed On Hallowed Ground here, also the mark Alms-Thief.'),
  ] });

parting({ id: 'the-saint-is-carried-out', name: 'The Saint Is Carried Out', fits: ['holy'], sk: 'only-now', art: 'reliquary', up: 'chosen',
  line: 'The way is clear. They bring the saint out, the first time in years.',
  hint: 'A relic in the open, once. It can be walked under, touched, borrowed, or lifted.',
  counts: 'Whether you carry a burden.',
  text: 'The crowd is on its knees, and the canopy passes within arm’s reach.',
  options: [
    o('Walk under it', null, 'Heal to full. Every Wound is mended.'),
    o('Touch a card to it', null, 'One card of your choice is upgraded. A Foul card touched to it burns away instead: it is removed, and you gain 1 Nerve.'),
    o('Ask for the keeping of it', null, 'A Rare charm, lent. A Promise joins your deck: hand it in at a holy place within three places.', { any: [{ clean: true }, { attr: ['presence', 4] }] }),
    o('Lift it in the press', null, 'A Rare charm, yours. The mark Alms-Thief, and the Bone-Saint is the gate fight at your next holy place.', { attr: ['finesse', 3], foul: true }),
  ] });

// ---- wild
parting({ id: 'what-the-wood-gives-back', name: 'What the Wood Gives Back', fits: ['wild'], sk: 'reckoning', who: 'outlaw-chief',
  line: 'Behind where they camped: a cache, a cage, and a path.',
  hint: 'Three things the wood was keeping. How fast you came through decides how many you carry.',
  counts: 'Every Delay you took in this place.',
  text: 'Smoke is rising somewhere behind you. One thing, then, and quickly; or two, if you came through fast enough to have the time.',
  options: [
    o('The cache', null, '+22 coin, Hot at your next town or hold: it has a merchant’s mark on every bag.'),
    o('The cage', null, 'Somebody they were keeping for ransom. A follower, if you have room: a Poacher’s Daughter. Or take them home: A Promise, and 20 coin when it is kept.'),
    o('The path', null, 'No obstacle on your next road, and a fourth road stands with your next three: a place one rarity above the others, shown with its law.'),
    o('Two of the three', null, 'Offered if you took no Delay in this place.'),
  ] });

parting({ id: 'the-long-fire', name: 'The Long Fire', tier: 1, fits: ['wild', 'war', 'outcast'], sk: 'reckoning', needs: { follower: 'any' }, reads: ['patience'], up: 'follower',
  line: 'Everybody who is still with you, round one fire, saying what they think.',
  hint: 'Your company settles with you. The one who did most is the better for it.',
  counts: 'Which follower’s card you played most here, and each one’s Patience.',
  text: 'Nobody has said anything yet. They are waiting to see if you will.',
  options: [
    o('Thank the one who earned it', null, 'The follower whose card you played most in this place has that card upgraded.'),
    o('Share out the spoils again, evenly', 'half the coin from the way-out fight', 'Every follower’s Patience is full.'),
    o('Tell them what comes next', null, 'Every follower gains 1 Patience, and one of them says what they have been keeping back: the gate fight of the next place is shown.', { attr: ['presence', 3] }),
  ] });

// ---- ruin and under the earth
parting({ id: 'what-it-was-guarding', name: 'What It Was Guarding', fits: ['ruin', 'under', 'uncanny'], sk: 'spoils', art: 'hoard-jar',
  line: 'Three things on a stone shelf. None of them has any dust on it.',
  hint: 'A hoard. The first thing is free. The dead count the rest.',
  counts: 'How many things you take.',
  text: 'Grave silver, a weapon nobody has made in six hundred years, and a small sealed jar.',
  options: [
    o('Take one', null, 'Your choice: 20 coin; a Rare weapon; or the jar (a Rare curse card).'),
    o('Take two', null, 'Both, and a lasting Dread.'),
    o('Take all three', null, 'All, a lasting Dread, and you are Barrow-touched. The Dead in your next two places are one level up.'),
    o('Take nothing, and say so aloud', null, 'Gain 1 Nerve, and your Nerve holds 1 more. Something heard.', { attr: ['will', 3] }),
  ] });

parting({ id: 'close-it-behind-you', name: 'Close It Behind You', fits: ['ruin', 'under', 'uncanny'], sk: 'only-now', art: 'barrow-door',
  line: 'The stone can be rolled back. Somebody rolled it once, and meant it.',
  hint: 'A door that should be shut. Shutting it costs; leaving it open costs later.',
  counts: 'Whether anything in this place was left alive, or left awake.',
  text: 'There is silver set into the door-stone, as a payment to whoever shuts it. It comes out easily.',
  options: [
    o('Shut it properly', 'Delay 1; nothing with Might 4', 'Nothing follows you. Every Dread you took in this place leaves your deck, and the village below gives 2 Name.'),
    o('Shut it and seal it', 'a Grave Candle, or a measure of Salt', 'The same, and no Delay.', { any: [{ item: 'candle' }, { item: 'salt' }] }),
    o('Take the silver and leave it open', null, '+10 coin. The gate fight of your next ruin or uncanny place is one level up, and is something from here.', { foul: true }),
  ] });

parting({ id: 'the-lode-behind-it', name: 'The Lode Behind It', fits: ['under'], sk: 'only-now', art: 'rockfall', reads: ['gearState'],
  line: 'It was sitting on the vein. Of course it was.',
  hint: 'Wealth in the rock. What you can carry depends on what you are already carrying.',
  counts: 'Your empty gear slots.',
  text: 'Native silver, in a seam as thick as your wrist, and nobody else alive who knows.',
  options: [
    o('Carry out what you can', null, '8 coin for every empty gear slot you have. You may empty slots now, and leave what was in them.'),
    o('Register the claim', null, 'A Deed: 4 coin at every way out, for four places. Then somebody richer disputes it.', { any: [{ attr: ['wits', 3] }, { item: 'seal' }] }),
    o('Tell the knockers it is theirs', null, 'In every place under the earth, the first hazard of each kind does not count for you, for good.'),
  ] });

// ---- war
parting({ id: 'the-captain-at-your-feet', name: 'The Captain at Your Feet', tier: 1, fits: ['war'], sk: 'spoils', needs: { did: 'broke' }, who: 'hedge-knight',
  line: 'He holds out his sword hilt first and names his own ransom.',
  hint: 'A beaten captain, alive. Ransom, rope, parole, or service.',
  counts: 'That you broke him and did not kill him.',
  text: 'His men are watching from the far side of the ditch to see what kind of victor you are.',
  options: [
    o('Ransom', null, 'He walks with you as a dead card in your deck (0 Effort: nothing) until you reach a hold, where he is worth 30 coin.'),
    o('The rope', null, '3 Name among your own side. His side takes no yield from you again.'),
    o('Parole', null, 'He swears not to bear arms for a year and goes home. The mark Owed a Turn, and 2 Name on both sides.'),
    o('Service', null, 'He follows you: a Hedge Knight, for three fights, needing no room.', { attr: ['presence', 4] }),
  ] });

// ---- water
parting({ id: 'the-fare', name: 'The Fare', fits: ['water'], sk: 'reckoning', who: 'ferryman', up: 'left', best: true,
  line: 'He rows you out, ships his oars in the middle, and waits.',
  hint: 'The fare is something you gained here. Those who gained nothing cross free.',
  counts: 'Everything you gained in this place: coin, cards, gear, followers.',
  text: 'He will take one thing that you did not have when you came. He is not particular which, so long as it is one.',
  options: [
    o('Pay in coin', 'half the coin you gained here', 'Across.'),
    o('Pay in a card', 'one card gained here', 'Across.'),
    o('Pay in gear', 'one piece of gear gained here', 'Across.'),
    o('Show him empty hands', null, 'Offered if you gained nothing here. He rows you across free, and leaves something in the boat that the last passenger paid with: a card of three, already upgraded.'),
  ] });

parting({ id: 'what-the-tide-brings', name: 'What the Tide Brings In', fits: ['water'], sk: 'spoils', art: 'bad-water', best: true,
  line: 'Three waves, three things. The sea does not wait while you choose.',
  hint: 'Three gifts, shown one at a time. Refuse one and it is gone.',
  counts: 'Nothing.',
  text: 'Each thing lies on the sand for the length of one wave.',
  options: [
    o('Take the first', null, 'It is shown: you take it, and never see the other two.'),
    o('Let it go and see the second', null, 'The first is gone. Take the second, or let it go as well.'),
    o('Wait for the third', null, 'You have what the third wave brings, whatever it is. One of the three was Rare, one Uncommon, one Common, in an order you were not told.'),
    o('Read the water', null, 'You are told which wave carries the Rare thing, and not what it is.', { any: [{ attr: ['wits', 4] }, { trait: 'sight' }] }),
  ] });

// ---- uncanny
parting({ id: 'it-offers', name: 'It Offers', fits: ['uncanny'], sk: 'spoils', tier: 3, up: 'twice',
  line: 'It is not dead. It would like to discuss that.',
  hint: 'A beaten thing bargains for its life. Its gifts are real. So is it.',
  counts: 'Whether you already carry something of its kind.',
  text: 'It offers three things, and says truthfully what each one is.',
  options: [
    o('A truth', null, 'The maps of your next two places are shown whole, with every “?” face up. It goes free.'),
    o('A turn', null, 'One card of your choice is upgraded twice. A lasting Dread, with its face on it. It goes free.'),
    o('A trade', null, 'Your highest attribute and any other change places. It goes free.'),
    o('Finish it', null, '3 Name, and nothing follows you out.'),
  ] });

parting({ id: 'count-your-shadows', name: 'Count Your Shadows', fits: ['uncanny', 'ruin'], sk: 'only-now', tier: 2, who: 'lantern-ghost',
  line: 'On the road out, in low sun: one shadow more than you number.',
  hint: 'Something is leaving with you. It can be kept, sent back, or asked its name.',
  counts: 'You and your followers, against the shadows on the road.',
  text: 'It keeps pace. It has not done anything else.',
  options: [
    o('Let it walk', null, 'The Other Shadow follows you, needing no room (0 Effort: play again the last card you played this round). At the end of each fight in which it is played, a Dread for the next.'),
    o('Send it back', 'one card from your deck, left on the road', 'It stops where the card lies.'),
    o('Ask whose it is', null, 'It belongs to somebody you buried, robbed, or left in this life. It gives back one thing: a mark of your choice is struck out. Then it goes.', { any: [{ trait: 'sight' }, { trait: 'touched' }, { attr: ['will', 4] }] }),
  ] });

// ---- outcast
parting({ id: 'the-camp-decides', name: 'The Camp Decides', fits: ['outcast'], sk: 'reckoning', who: 'bruiser', reads: ['purse'],
  line: 'They vote on you with pebbles in a hat. It takes some time.',
  hint: 'They count what you spent among them against what you took.',
  counts: 'Coin spent in this place, and foul acts done to its people.',
  text: 'The hat goes round. White for a friend, black for a mark.',
  options: [
    o('White', null, 'Offered if you spent 15 coin or more here and did them no wrong. A guide: no obstacle on your next road, the next place’s map shown, and one of them asks to come (a Camp Follower or Light-Fingers, if you have room).'),
    o('Grey', null, 'Offered otherwise, with no wrong done. They see you to the fence. Nothing.'),
    o('Black', null, 'Offered if you wronged them. They take one thing from your pack as you go, or you may keep it and carry the mark Informer among all their kind.'),
    o('Buy the hat', '8 coin', 'White.', { foul: true }),
  ] });

parting({ id: 'burn-it-or-leave-it', name: 'Burn It or Leave It', fits: ['outcast', 'war'], sk: 'only-now', who: 'plague-doctor', where: 'A plague camp, a lazar house, a camp of the starving.',
  line: 'The reeve’s man is waiting at the fence with a torch and a purse.',
  hint: 'A judgement on a whole place, put in your hand because nobody else will hold it.',
  counts: 'Nothing. He wants a stranger to have done it.',
  text: 'He says it is a kindness. He will not go in to do it himself.',
  options: [
    o('Burn it', null, '+18 coin. A lasting Guilt.', { foul: true }),
    o('Leave it, and him', null, 'Nothing. He finds somebody else by the week’s end.'),
    o('Give them what you carry', 'all your salve, 3 pots at least', '3 Name. One of them who can still walk follows you: a Herb-Wife, if you have room.', { salve: 3 }),
    o('Burn the fence', null, 'They scatter into the country. 2 Name here; the next town you reach is under quarantine.', { attr: ['might', 3] }),
  ] });

// ---- a long life meets it once
parting({ id: 'the-empty-chair', name: 'The Empty Chair', fits: ['hold', 'town', 'holy', 'outcast'], sk: 'only-now', tier: 3, depth: 'late', needs: { name: 12 },
  line: 'The place has no master now. Everybody in it is looking at you.',
  hint: 'They offer you the place itself. It would be a home. A home is a thing that can be lost.',
  counts: 'Your Name, and that you won the way out without a foul act in this place.',
  text: 'It is a hall, or a stall in the choir, or the big tent. It is the chair that matters. Somebody has already dusted it.',
  options: [
    o('Sit', null, 'This place is your Seat. Your ambition is struck out; in its place, Keep the Seat. From now on a fourth road, Home, stands with every three: there you heal to full, leave or take up to three cards and any gear, and draw 10 coin. But each time you come home a petition waits: a fight, a judgement, or a debt, one level above the last. Stay away five places and the Seat is somebody else’s.'),
    o('Name somebody else to it', null, '5 Name, and the mark Owed a Turn from whoever now sits there. At your next three places of this family, one door is free.'),
    o('Walk on', null, 'Gain 2 Nerve. They do not understand it, and tell the story for years.'),
  ] });

// ---------------------------------------------------------------------------------------------------------------------
// CHAINS. Something that leaves a mark and comes back in a later place.
// A chain is two to four links. The first link is usually an ordinary entry above (see: its id) that sets a mark.
// Each later link says when it comes (the trigger), where (step kinds and families), and what it offers. A link that ends the chain says so.
// A chain never forces a road: a link waits until a place that fits is entered, however long that takes. A life can die with links unmet.
// ---------------------------------------------------------------------------------------------------------------------
const CHAINS = [];
const chain = c => { CHAINS.push(Object.assign({ tier: 0, depth: 'any' }, c)); return c; };
// a link: id, name, the step kinds it can take, the trigger, the situation, the options, and anything else (see, sets, fits, ends, up)
const link = (id, name, step, when, text, options, more) => Object.assign({ id, name, step, when, text, options: options || [] }, more || {});

chain({ id: 'chain-the-squire-grows', name: 'The Squire Grows', fits: ['hold', 'town', 'war'], tier: 1, who: 'squire', up: 'follower',
  line: 'He is fourteen. He will not be fourteen for long, the way you live.',
  hint: 'A boy taken on becomes something. What, depends on what he sees you do.',
  links: [
    link('squire-grows-1', 'The Widow’s Boy', ['door'], 'Taken at the door The Widow’s Boy.', 'The Squire follows you.', null, { see: 'widows-boy' }),
    link('squire-grows-2', 'His First', ['unknown', 'road'], 'After the third fight won with the Squire’s card played in it.', 'He killed a man today, or thinks he did. He has not eaten since, and keeps looking at his hands.', [
      o('Tell him it was well done', null, 'His card is upgraded. His Patience can never again rise above 2: he has learned what you are.'),
      o('Sit with him', '1 Nerve', 'His Patience is full, and stays at 3 whatever happens until the next link.'),
      o('Send him home', null, 'He goes, with 6 coin of yours. His mother’s blessing: gain 2 Name. The chain ends.'),
    ]),
    link('squire-grows-3', 'A Place Is Offered', ['door', 'wayout'], 'At a hold, two places or more after His First, if he is still with you.', 'A knight of the house has watched him in the yard and wants him. The boy wants it more than he has wanted anything.', [
      o('Give him up, with your blessing', null, 'His card leaves your deck. From now on, at one fight in each place, your choice, he rides in: Beside Someone (14 Health, dealing 6).'),
      o('Keep him', null, 'He stays, and his card is upgraded a second time. He does not forget that you kept him: he will not stand a yield, and leaves at the first one.'),
      o('Ask the knight what he will pay', null, '+20 coin. The boy hears the figure. His card leaves your deck, and nobody rides in.', { foul: true }),
    ], { fits: ['hold'], ends: true }),
  ] });

chain({ id: 'chain-the-passing-bell', name: 'The Passing Bell', fits: ['holy', 'ruin', 'uncanny'], tier: 2, art: 'bell',
  line: 'A parish with no bell buries its dead unsummoned. They do not stay buried.',
  hint: 'A stolen bell is useful. The parish it came from is filling up with the unquiet.',
  links: [
    link('passing-bell-1', 'The Bell Is Taken', ['door'], 'Taken at the door The Passing Bell.', 'You carry the Hand Bell and the mark Bell-Thief.', null, { see: 'passing-bell', sets: 'bell-thief' }),
    link('passing-bell-2', 'They Walk in That Parish', ['unknown', 'road'], 'At the second place after the theft, of any family.', 'A carter tells it at a well: a village where the dead get up. He names the village. It is the one with no bell.', [
      o('Ring it for them, from here', null, 'It does nothing at this distance. A lasting Dread. The chain goes on.'),
      o('Send it back with the carter', '6 coin', 'The bell and its card leave you. The mark is struck out, and the chain ends.'),
      o('Keep walking', null, 'The chain goes on.'),
    ]),
    link('passing-bell-3', 'The Sexton', ['gate', 'fight'], 'At the next holy or ruin place, if you still carry the bell.', 'The sexton of that parish has walked a long way to find you. He was buried last month.', [
      o('Fight him', null, 'A Revenant, one level up, and the Passing Bell does nothing to him: it was his. Win, and the bell is yours for good, with no mark.'),
      o('Give him the bell', null, 'He takes it and turns for home. One burden of your choice leaves your deck: he carries it back with him.'),
      o('Ring him to his rest, properly, with a priest', '8 coin, at this place’s first door', 'He lies down. The bell stays with you, blessed: its card may be played twice in a fight.', { any: [{ follower: 'hedgepriest' }, { follower: 'pilgrim' }, { coin: 8 }] }),
    ], { fits: ['holy', 'ruin'], ends: true }),
  ] });

chain({ id: 'chain-the-widows-news', name: 'The Widow’s News', fits: ['war', 'town', 'wild'], who: 'camp-follower',
  line: 'A name off a dead man’s collar, and a village it belongs in.',
  hint: 'News to carry to somebody who is still waiting. How it is told is yours to choose.',
  links: [
    link('widows-news-1', 'One Name', ['door'], 'Taken at the door The Unburied, by its third option.', 'You carry the mark A Name to Carry.', null, { see: 'the-unburied', sets: 'name-to-carry' }),
    link('widows-news-2', 'The House', ['door', 'unknown'], 'At the next town or wild place with a hamlet in it: a fourth door stands among the three.', 'She knows before you speak. She asks one thing: whether it was quick.', [
      o('Tell her the truth', null, 'It was not. She thanks you for not lying. 2 Name, and his other coat, which is better than yours (a piece of Uncommon body gear).'),
      o('Tell her it was quick', null, 'She believes you, or decides to. Gain 1 Nerve. A Guilt joins your deck until you next confess anything to anybody.', { attr: ['presence', 3] }),
      o('Tell her he sent this', '8 coin of your own', 'He sent nothing. 3 Name, and the mark Owed a Turn.'),
      o('Tell her creditors first', null, '+9 coin from the man who holds his note. She is put out by the week’s end.', { foul: true }),
    ], { fits: ['town', 'wild'] }),
    link('widows-news-3', 'The Son', ['unknown', 'fight'], 'Three places later, anywhere, unless you told the creditors.', 'A boy of sixteen with his father’s jaw has followed you from that village to ask where the grave is.', [
      o('Take him to it', 'your next road is chosen for you: back to a war place', 'He buries his father. He follows you, if you have room: a Squire, with full Patience.'),
      o('Tell him where, and how to get there alive', null, '1 Name.'),
      o('Told the creditors: he has not come to ask', null, 'A fight, at once: To First Blood, and he is not good. Win it or lose it, a lasting Guilt.'),
    ], { ends: true }),
  ] });

chain({ id: 'chain-the-token', name: 'The Token', fits: ['outcast', 'uncanny', 'ruin', 'holy'], tier: 2, who: 'cult-hierophant', depth: 'mid',
  line: 'Sell a man enough of yourself and he comes to think you stock.',
  hint: 'The buyer of bad things had masters. They have taken an interest.',
  links: [
    link('token-1', 'Three Sales', ['door'], 'On the third thing sold at the door A Buyer of Bad Things, in one life.', 'You carry the mark Known to the Hollow Hand.', null, { see: 'buyer-of-bad-things', sets: 'hollow-hand' }),
    link('token-2', 'An Errand', ['unknown'], 'At the next uncanny, ruin, or outcast place.', 'An acolyte puts a sealed box in your hands and names a place two roads on. He does not say what happens if you refuse, and so you wonder.', [
      o('Carry it', 'your pack slot, until it is delivered', 'The chain goes on. While you carry it, the Dead do not act in the first round against you.'),
      o('Open it', null, 'Your own Dread is in it, the one you sold, and it is hungry: two lasting Dreads. The chain ends, and the Hollow Hand are the gate fight of your next uncanny place.', { attr: ['wits', 3] }),
      o('Carry it to a witchfinder instead', 'your pack slot, until the next town or holy place', 'The chain goes on by its other road: 15 coin when it is handed over, and the mark Informer.'),
    ], { fits: ['uncanny', 'ruin', 'outcast'] }),
    link('token-3', 'The Hierophant', ['door', 'wayout'], 'At the place named, or wherever the witchfinder’s men catch up with them.', 'He is old, courteous, and has kept everything you ever sold. He lays it all out on a cloth.', [
      o('Buy it all back', '10 coin for each thing sold', 'It is yours again, and you are quit of them.'),
      o('Be received', null, 'You are Pact-bound. Choose a Rare curse card. Every lasting Dread in your deck becomes a card that does something: 1 Effort, the enemy takes 1 Fear.'),
      o('Stand aside for the witchfinder', null, 'If you informed: the fight at the way out is the Hierophant, with the Witchfinder Beside you (16 Health, dealing 6). His book has your name in it as a friend: no witchfinder troubles you again in this life.'),
    ], { ends: true }),
  ] });

chain({ id: 'chain-the-debt-sold-on', name: 'The Debt Sold On', fits: ['town', 'hold', 'outcast'], who: 'bruiser',
  line: 'A debt is a thing that can be owned. Yours has a new owner.',
  hint: 'An unpaid Debt does not sit still. Each man who buys it is worse than the last.',
  links: [
    link('debt-sold-1', 'Left Unpaid', ['wayout'], 'You leave a second place with the same Debt still in your deck.', 'Nobody tells you. The paper changes hands in a back room for a third of its face.', [
      o('Nothing to choose', null, 'Every Debt in your deck now costs 12 coin to clear, not 8. The chain goes on.'),
    ]),
    link('debt-sold-2', 'The Creditor’s Man', ['unknown'], 'At the next town or hold.', 'The unknown The Creditor’s Man: a tally stick, a polite voice, four ways for it to end.', null, { see: 'the-creditors-man', fits: ['town', 'hold'] }),
    link('debt-sold-3', 'The Creditor', ['gate', 'fight'], 'Two places after his man, if any Debt is left.', 'He has come himself, which he resents. He has two men and a writ, and he would still rather be paid.', [
      o('Pay him what he asks', '15 coin a Debt', 'Every Debt leaves your deck. He is almost disappointed.'),
      o('Work it off', null, 'He has other debtors. The next fight in this place takes the Term Alive, against one of them; bring the man in and every Debt leaves your deck. It is Foul.', { foul: true }),
      o('Fight him', null, 'The Creditor, one level up, with the Term Seized. Win, and the paper burns: every Debt leaves your deck, and no moneylender deals with you again in this life.'),
    ], { ends: true }),
  ] });

chain({ id: 'chain-the-curse-carried', name: 'The Curse Carried', fits: ['town', 'wild', 'uncanny', 'outcast'], who: 'bog-witch', best: true,
  line: 'It lifts, they say, when somebody takes a gift from your hand.',
  hint: 'A curse that can be passed on. That is how it reached you.',
  links: [
    link('curse-carried-1', 'A Kindness From a Stranger', ['unknown', 'road'], 'It begins by itself: at any road or “?”, once in a life.', 'A man on the road presses a loaf on you, will take nothing for it, and walks off very fast, laughing or crying.', [
      o('Eat it', null, 'Heal 6. Ill-Wished joins your deck, and it is lasting. The chain goes on.'),
      o('Break it open first', null, 'There is a knotted hair baked into it. Throw it away: nothing happens, and the chain ends.', { any: [{ attr: ['wits', 3] }, { trait: 'sight' }] }),
      o('Refuse it', null, 'He weeps. The chain ends.'),
    ], { sets: 'ill-gift' }),
    link('curse-carried-2', 'Somebody Asks You for Bread', ['unknown', 'road'], 'At the second place after the loaf, while Ill-Wished is in your deck.', 'A girl, hungry, with her hand out. You understand all at once what the man on the road was doing.', [
      o('Give her bread', null, 'Ill-Wished leaves your deck. It is hers. A lasting Guilt joins it in your own.', { foul: true }),
      o('Give her coin, in a cloth, not from your hand', '4 coin', 'She eats. You keep the curse. 1 Name.'),
      o('Walk past', null, 'You keep the curse.'),
    ]),
    link('curse-carried-3', 'The One Who Made It', ['door'], 'At the next uncanny or wild place, while Ill-Wished or that Guilt is in your deck: a fourth door.', 'A woman in a hut made of doors. She made the curse for a faithless husband forty years ago and has been waiting to see how far it would walk.', [
      o('Ask her to take it back', '6 Health', 'She unpicks it. Ill-Wished leaves your deck; if you gave it to the girl, it leaves hers, and the Guilt goes with it.'),
      o('Ask her to teach it', '12 coin', 'Ill-Wished becomes a curse card of your own, Rare: 1 Effort, the enemy’s next move deals 4 less and gives 4 less Guard.', { attr: ['wits', 3] }),
      o('Kill her', null, 'A fight: the Bog-Witch, one level up. Win, and every curse of hers ends at once, wherever it has walked.'),
    ], { fits: ['uncanny', 'wild'], ends: true }),
  ] });

chain({ id: 'chain-the-foundlings-blood', name: 'The Foundling’s Blood', fits: ['town', 'hold', 'wild'], tier: 3, depth: 'mid', needs: { follower: 'foundling' }, up: 'twice',
  line: 'She has a mark behind her ear. Somebody has been looking for that mark.',
  hint: 'The child you picked up belongs to somebody. Several somebodies want her.',
  links: [
    link('foundling-1', 'The Mark', ['unknown'], 'At any town or hold, once the Foundling has followed you through three places.', 'An old nurse sees the child’s ear, goes white, and asks you where you found her. Then she asks who else knows.', [
      o('Tell her', null, 'She tells you whose the child is, and who would pay to have her vanish. The chain goes on, and you know what is coming: the next link is shown on the map.'),
      o('Say she is yours', null, 'The nurse does not believe it and says nothing. The chain goes on, unseen.'),
    ], { fits: ['town', 'hold'] }),
    link('foundling-2', 'Riders Asking', ['road', 'gate'], 'On the road to the next place.', 'Four men in good boots, asking after a child of her age with a mark behind the ear. They have a purse, and other things.', [
      o('Sell her', null, '+30 coin. Her card leaves your deck. A lasting Guilt. The chain ends.', { foul: true }),
      o('Hide her and lie', null, 'A Presence check, shown. Pass: they ride on. Fail: the fight below, as an Ambush.'),
      o('Fight for her', null, 'A fight at once, with the Term The Ward: she is the ward, with 8 Health. Win, and her card is upgraded.'),
    ]),
    link('foundling-3', 'Her Own Gate', ['door', 'wayout'], 'At the next hold, if she is still with you.', 'The hold is her mother’s family’s. They have a room that has been kept for eleven years.', [
      o('Give her back', null, 'Her card leaves your deck. A Deed (5 coin at every way out, for good), 4 Name, and you are Landed.'),
      o('Ask her', null, 'With her Patience at 2 or more she will not stay: she goes on with you, her card upgraded a second time, and the family is your enemy at every hold.'),
      o('Stay as her guardian', null, 'This life ends here, at a table, of old age. Your next life begins with one Rare card of your choice from this deck.'),
    ], { fits: ['hold'], ends: true }),
  ] });

chain({ id: 'chain-what-you-buried', name: 'What You Buried at the Crossroads', fits: ['wild', 'uncanny', 'town'], art: 'shovel',
  line: 'Crossroads are for burying what should not find its way home.',
  hint: 'A burden can be put in the ground. The ground is not a strongbox.',
  links: [
    link('buried-1', 'A Hole at the Crossroads', ['road', 'unknown'], 'It begins by itself: on any road, if you carry a lasting burden.', 'Four ways, a gallows post with nothing on it, and soft ground. People have been digging here for a long time.', [
      o('Bury a burden', 'Delay 1; nothing with a Shovel', 'One lasting burden of your choice leaves your deck. You carry the mark Buried at the Crossroads. The chain goes on.'),
      o('Dig up somebody else’s', '3 Health', 'A pot with 9 coin in it, and whatever they were burying with it: a lasting Dread.'),
      o('Walk on', null, 'The chain ends.'),
    ], { sets: 'buried-it' }),
    link('buried-2', 'Somebody Dug', ['unknown', 'road'], 'Three places later, anywhere.', 'A man is waiting for you who has your Debt, your Dread, or your Wound; he dug where the ground was soft. He would like you to have it back.', [
      o('Take it back', null, 'It rejoins your deck. He is so relieved that he gives you everything he has: 7 coin.'),
      o('Pay him to keep it', '10 coin', 'He keeps it. He will be back when the coin is gone: this link comes once more, at 15.'),
      o('Tell him where the crossroads is', null, 'He goes to bury it again. It works for him no better than for you. The mark is struck out, and 1 Name is gone when he tells it.', { attr: ['presence', 3] }),
    ], { ends: true }),
  ] });

chain({ id: 'chain-the-heretic', name: 'The Heretic and the Inquisitor', fits: ['holy', 'town', 'wild'], tier: 2, who: 'heretic-preacher', art: 'chained-book',
  line: 'He says God needs no priests. The priests have noticed.',
  hint: 'A hunted preacher, a book, and the men hunting him. You will be asked about each by the other.',
  links: [
    link('heretic-1', 'A Man in the Barn', ['unknown', 'road'], 'It begins by itself: at a wild place or on a road, once in a life.', 'A preacher with burned hands, hiding in straw. He holds out a small thick book and asks you to carry it to the next town, where somebody is waiting.', [
      o('Take the book', 'your pack slot, until the next town', 'The mark Carries the Book. The chain goes on.'),
      o('Take him with you', null, 'The Heretic follows you (1 Effort: the enemy loses 2 Guard for each Oath or Litany it has played; holy enemies take 6). He cannot enter holy ground.', { room: true }),
      o('Tell the next priest where he is', null, '+10 coin. The mark Informer. The chain goes on by its other road.'),
    ], { sets: 'carries-the-book' }),
    link('heretic-2', 'The Question', ['door', 'unknown'], 'At the next town or holy place.', 'The inquisitor is already there. This is the challenge The Question, and the name he wants is the preacher’s.', null, { see: 'the-question', fits: ['town', 'holy'] }),
    link('heretic-3', 'The Burning', ['wayout', 'unknown'], 'Two places later, at any town, unless you walked out of The Question without naming him and he was never taken.', 'A stake in the market. He sees you in the crowd and does not call out.', [
      o('Speak for him', null, 'The challenge The Ordeal of Iron, standing for him. Carry it, and he is freed: he follows you, his card upgraded, and you are Unshriven.'),
      o('Cut him down', null, 'A fight at once, Before Witnesses, against the Inquisitor’s men, one level up. Win, and he is freed as above; and you are Branded.'),
      o('Watch', null, 'A lasting Dread. He looks at you until he cannot.'),
      o('Read the book aloud while it happens', null, 'The crowd turns. No fight. He burns regardless. 4 Name, and the law of every holy place is pressed on you first, for good.', { any: [{ mark: 'carries-the-book' }, { attr: ['presence', 4] }] }),
    ], { fits: ['town'], ends: true, up: 'follower' }),
  ] });

chain({ id: 'chain-the-knights-quarrel', name: 'The Knight’s Unfinished Quarrel', fits: ['war', 'ruin', 'hold'], tier: 3, who: 'revenant-knight', up: 'twice',
  line: 'A dead man in a ditch, holding a glove he meant to throw.',
  hint: 'Somebody died on the way to a challenge. The challenge is still owed.',
  links: [
    link('quarrel-1', 'The Glove', ['unknown', 'road'], 'It begins by itself: at a war or ruin place, once in a life.', 'A knight, three weeks dead, in a ditch. In one hand a glove; in the other a letter naming a man at a hold and what that man did.', [
      o('Take the glove', null, 'The mark The Glove. The chain goes on.'),
      o('Take his spurs', null, '+10 coin. The chain goes on regardless: he noticed.', { foul: true }),
      o('Bury him with it', 'Delay 1', '1 Name. The chain ends, quietly.'),
    ], { sets: 'the-glove' }),
    link('quarrel-2', 'The Man Named', ['door', 'unknown'], 'At the next hold.', 'He sits at the high table. He is older than the letter makes him, and has a daughter on each side.', [
      o('Throw it down for the dead man', null, 'The fight at this place’s way out is him, with the Term Trial by Combat. The case is a dead man’s.', { mark: 'the-glove' }),
      o('Sell him the glove and the letter', null, '+25 coin. He burns both at the table.', { mark: 'the-glove', foul: true }),
      o('Ask him whether it is true', null, 'He tells you his side. It is not the letter’s. You may still do either of the others, or leave it lie: the chain goes on.', { attr: ['presence', 3] }),
    ], { fits: ['hold'] }),
    link('quarrel-3', 'He Comes to Settle', ['gate', 'unknown'], 'The night after the next way out.', 'Hooves, with no horse. The dead knight stands at the edge of your fire with his visor down.', [
      o('You fought for him', null, 'He salutes. He shows you, once, slowly, the stroke that would have won it: one attack card of your choice is upgraded twice.'),
      o('You sold it, or robbed him', null, 'The Revenant Knight is the gate fight of your next place, two levels up, and takes no yield.'),
      o('You left it lie', null, 'He stands there till dawn. A lasting Dread. He will ask again at the next hold: the second link comes once more.'),
    ], { ends: true }),
  ] });

chain({ id: 'chain-the-sold-corpse', name: 'The Sold Corpse', fits: ['town', 'outcast', 'holy'], tier: 1, who: 'plague-doctor', reads: ['lastLife'],
  line: 'You sold it while still using it. They are patient, up to a point.',
  hint: 'A body sold in advance. The buyers like to look in on their property.',
  links: [
    link('sold-corpse-1', 'The Sale', ['unknown'], 'Taken at the unknown A Price on What Is Left, by its first option.', 'You carry the mark Sold.', null, { see: 'price-on-what-is-left', sets: 'sold' }),
    link('sold-corpse-2', 'You Are Looking Well', ['unknown', 'road'], 'Two places later, whenever your Health is at half or less.', 'Two men with a handcart and a shovel fall in beside you. They say you are looking well, and seem sorry about it.', [
      o('Buy the paper back', '20 coin', 'The mark is struck out. The chain ends.'),
      o('Ask for an advance on the rest', null, '+8 coin. They will be at every fight you look like losing from now on: whenever you fall below a quarter Health in a fight, the enemy deals 1 more. They are betting.'),
      o('Break the cart', null, 'A fight at once: the Resurrection Men. Win, and the paper is on one of them: the mark is struck out.'),
    ]),
    link('sold-corpse-3', 'Delivery', ['wayout'], 'When this life ends, with the mark still carried.', 'They are there within the hour.', [
      o('Nothing to choose', null, 'There is no grave. In your next life, A Grave With Your Name on It cannot be found, and the leech who bought you is one level richer: a plague doctor somewhere sells one of your old cards, at a price.'),
    ], { ends: true }),
  ] });

chain({ id: 'chain-the-rumour', name: 'The Rumour', fits: ['town', 'hold', 'war', 'water'], who: 'pilgrim',
  line: 'Everybody has heard it. Nobody has acted on it. That is the opening.',
  hint: 'A rumour you can act on before it is true. Somebody is making it true.',
  links: [
    link('rumour-1', 'What the Carters Say', ['unknown', 'service'], 'It begins by itself: at any town or hold, once in a life.', 'They say the next town down the road will be shut for plague, or besieged, or burned, before the month is out. One of the three, named. The man telling it buys his own round.', [
      o('Act on it', '9 coin', 'Buy what that town will want: three measures of Salt, or three pots of salve, or a Letter of Passage. The mark Heard It Told.'),
      o('Ask who told him', null, 'He had it from a man who had it from a man. The third man is in this place: the next link comes one place sooner.', { attr: ['wits', 3] }),
      o('Laugh at it', null, 'The mark Heard It Told all the same. You heard.'),
    ], { fits: ['town', 'hold'], sets: 'heard-it-told' }),
    link('rumour-2', 'It Is True', ['gate'], 'At the next town or hold but one, of your choosing or not.', 'The stakes are up, or the gates are shut, or the smoke is rising. The law of this place is changed to match: quarantine, siege, or famine.', [
      o('Sell what you brought', null, 'Each thing bought on the rumour sells here for three times its price.'),
      o('Give it away', null, '3 Name, and every service in this place is free to you.'),
      o('Came with nothing', null, 'You are in it with everybody else.'),
    ], { fits: ['town', 'hold'] }),
    link('rumour-3', 'The Man Who Told It', ['unknown', 'wayout'], 'At that place’s way out.', 'The man who bought his own round is here too, selling. He had his goods in place a week before the first carter spoke. He recognises you, and offers a share to keep it so.', [
      o('Take the share', null, '+15 coin. The mark Owed a Turn, of a sort you would rather not collect.', { foul: true }),
      o('Tell the town', null, 'They hang him from his own wagon. 3 Name. His partners, in two other towns, hear who told: the mark Informer.'),
      o('Ask where the next one will be', '10 coin', 'He names a town and a month. The first link comes again, and this time you know it is true.'),
    ], { ends: true }),
  ] });

chain({ id: 'chain-three-things-foretold', name: 'Three Things Foretold', fits: ['any'], tier: 3, who: 'bog-witch', best: true,
  line: 'She says three things will happen. She does not say you cannot choose how.',
  hint: 'A prophecy in three parts. Each can be met on your own terms, cheaply, or left to come true by itself.',
  links: [
    link('foretold-1', 'The Telling', ['unknown', 'road'], 'It begins by itself: on any road, once in several lives.', 'A blind woman at a ford takes your hand, though you did not offer it. You will bleed on a bridge. You will be offered a crown. You will bury a friend.', [
      o('Hear all three', '3 coin', 'The mark Foretold. Each of the three now waits for its place.'),
      o('Pull your hand away', null, 'She has said it already. The mark Foretold; but you do not know the three, and the links come unannounced.'),
    ], { sets: 'foretold' }),
    link('foretold-2', 'A Bridge', ['road', 'fight', 'gate'], 'At the next water place, or any road with a crossing on it.', 'A bridge. An ordinary one.', [
      o('Cut your palm on the rail and walk over', '1 Health', 'It has come true. Gain 1 Nerve, and your Nerve holds 1 more.'),
      o('Go round by the ford', 'Delay 1', 'It will be another bridge, then. This link waits.'),
      o('Walk over and see', null, 'The next fight is on it, and in it you take a Wound in the first round, whatever your Guard.'),
    ], { fits: ['water', 'wild', 'war'] }),
    link('foretold-3', 'A Crown', ['door', 'unknown'], 'At the next town, hold, or ruin.', 'Mummers in a market, crowning a fool with a paper crown; or a barrow, and a real one; or a child with a daisy chain. One of them holds it out to you.', [
      o('Take it and put it on', null, 'It has come true. 3 Name, and the crown, such as it is (a charm: Presence 1 more while you wear it, and nothing else).'),
      o('Refuse it', null, 'It has come true: she said offered. Gain 1 Nerve. You are starting to see how this works.'),
    ], { fits: ['town', 'hold', 'ruin'] }),
    link('foretold-4', 'A Friend', ['unknown', 'wayout'], 'Two places after the crown.', 'Nobody is dying. That is what worries you.', [
      o('Bury a card', 'one card from your deck that you have played more than any other', 'You dig a hole and put it in. It has come true. Every other card of its type in your deck is upgraded.'),
      o('Bury a follower’s name', null, 'Send your longest-serving follower home for good. It has come true. Each follower who stays has full Patience, for good.', { follower: 'any' }),
      o('Wait and see', null, 'In your next fight, the first time a follower’s card is played, that follower dies. With no follower: you are 1 Health from it, and somebody you helped in this life is not.'),
    ], { ends: true, up: 'type' }),
  ] });

chain({ id: 'chain-the-ferrymans-coin', name: 'The Ferryman’s Coin', fits: ['water', 'uncanny'], tier: 3, who: 'drowned-man', reads: ['lastLife'],
  line: 'He took no fare. He gave you one.',
  hint: 'A coin from the wrong ferryman. It will buy one thing. It was meant for one purpose.',
  links: [
    link('ferrymans-coin-1', 'The Other Boat', ['road'], 'Taken at the obstacle The Ferry Is on the Far Bank, by its last way.', 'On the far bank you find a coin in your mouth. You carry it, and the mark The Ferryman’s Coin.', null, { see: 'ferry-on-the-far-bank', sets: 'ferrymans-coin' }),
    link('ferrymans-coin-2', 'It Is Always Cold', ['service', 'door', 'unknown'], 'At any place where coin is counted.', 'It is in your purse among the others, a little apart. Every merchant’s hand goes to it first.', [
      o('Spend it', null, 'It pays any one price in full, whatever the price. Whoever took it is dead within the week, and you will hear of it: a lasting Guilt.'),
      o('Keep it', null, 'The chain goes on.'),
      o('Throw it in the river', null, 'It is in your purse again by evening. Lose 1 Nerve.'),
    ]),
    link('ferrymans-coin-3', 'The Fare', ['wayout'], 'When you would die, with the coin still carried.', 'The boat is there. He holds out his hand, and you find you have the fare.', [
      o('Pay him', null, 'He rows you back. You stand at 1 Health, the fight goes on, and the coin is gone. The mark is struck out.'),
      o('Keep it and go with him', null, 'This life ends. Your next begins with the coin, and with the Drowned one level down against you for good.'),
    ], { ends: true }),
  ] });

chain({ id: 'chain-the-stranger', name: 'The Sleeper Under the Hedge', fits: ['wild', 'town', 'hold'], who: 'magistrate',
  line: 'A man asleep under a hedge with a good pack. Nobody for a mile.',
  hint: 'A stranger helped or robbed. He will be somebody, later.',
  links: [
    link('sleeper-1', 'Asleep', ['road', 'unknown'], 'It begins by itself: on any road, early in a life.', 'He is feverish, not drunk. The pack is under his head. It is starting to rain.', [
      o('Put your cloak over him', 'a Traveller’s Cloak, or a pot of salve', 'The mark Helped Him.', { any: [{ item: 'cloak' }, { salve: 1 }] }),
      o('Take the pack', null, '+12 coin and a Signet Ring. The mark Robbed Him.', { foul: true }),
      o('Walk on', null, 'The chain ends.'),
    ], { sets: ['helped-him', 'robbed-him'] }),
    link('sleeper-2', 'The New Justice', ['gate', 'unknown'], 'Three places later, at the next town or hold.', 'The new justice of the place is at the gate, being shown his town. He looks at you twice.', [
      o('You helped him', null, 'He knows the cloak, or the jar. The law of this place is not pressed on you at all, one service here is free, and he gives you a Letter of Passage.', { mark: 'helped-him' }),
      o('You robbed him', null, 'He knows the ring, if you wear it, and your face if you do not. The fight at this place’s way out takes the Term Trial by Combat, and the case is yours.', { mark: 'robbed-him' }),
      o('You robbed him: give it back now, before he speaks', 'the ring and 12 coin', 'He takes them, and says nothing, and you owe him: the next link is his to call.', { mark: 'robbed-him' }),
    ], { fits: ['town', 'hold'] }),
    link('sleeper-3', 'He Asks a Thing', ['door', 'unknown'], 'Two places later, at any town or hold.', 'A letter, under his seal. There is a man he cannot touch by law. He does not ask you to do anything. He tells you where the man will be.', [
      o('Do it', null, 'The next fight in this place takes the Term Blood Price. Afterwards: 20 coin, and he does not know you.', { foul: true }),
      o('Bring the man to him alive', null, 'The next fight takes the Term Alive. Afterwards: 3 Name, a Deed, and he is your friend in earnest.'),
      o('Burn the letter', null, 'If you helped him: nothing; he is ashamed. If you robbed him: he remembers the hedge after all, and you are Branded.'),
    ], { fits: ['town', 'hold'], ends: true }),
  ] });

chain({ id: 'chain-the-poisoners-list', name: 'The Poisoner’s List', fits: ['town', 'outcast', 'hold'], tier: 1, who: 'assassin', art: 'poison',
  line: 'She keeps a list of customers, so as to know whom to sell next.',
  hint: 'You bought a death once. Somebody has now bought yours, from the same shop.',
  links: [
    link('poisoners-list-1', 'A Customer', ['door'], 'Taken at the door The Poisoner.', 'You carry the mark On Her List.', null, { see: 'the-poisoner', sets: 'on-her-list' }),
    link('poisoners-list-2', 'The Cup Tastes Wrong', ['service', 'unknown'], 'Three places later, at any inn, table, or camp where you eat.', 'Something under the wine. You have a mouthful of it already.', [
      o('Spit', null, 'You are quick: 2 Health, and nothing more.', { any: [{ attr: ['wits', 3] }, { hero: 'crone' }] }),
      o('Swallow, and reach for the salve', '2 pots of salve', '4 Health.', { salve: 2 }),
      o('Swallow', null, '8 Health, and you have 1 less Effort in the first round of your next two fights.'),
    ]),
    link('poisoners-list-3', 'The Shop Again', ['door'], 'At the next town or outcast place: a fourth door.', 'She is not embarrassed. She says it was only business and that she gave you the mild one, as a regular.', [
      o('Buy the name of who paid', '10 coin', 'It is somebody you wronged in this life, and is shown. They are the gate fight of your next place, one level down: they are a poor hand at it, which is why they hired.'),
      o('Pay to be struck off', '12 coin', 'The mark is struck out. She keeps a second list, of people who paid to be off the first, and will not say what it is for.'),
      o('Pay her to send it back', '14 coin', 'Whoever paid drinks it. It is Foul. The mark stays: you are a better customer than ever.', { foul: true }),
    ], { fits: ['town', 'outcast'], ends: true }),
  ] });

// ---------------------------------------------------------------------------------------------------------------------
// NOTES: what the second pass did, and what is still in doubt.
// ---------------------------------------------------------------------------------------------------------------------
const NOTES = {
  secondPass: [
    'The first draft held 321 entries and chains. The second pass cut 27 and rewrote 31: 58 in all, a little under a fifth. What follows says which and why.',
    'Cut, doors (13): Stand a Watch, Sing for Supper, Turn the Mill, Wash the Dead, The Surgeon’s Tent, Drink From the Cistern, Take the Lord’s Coin, The Black Cup, Cut a Purse, Tend the Kiln, Hang Up Your Steel, The Ransom Tent, Walk With the Scourged. Each was a plain trade with no catch, a single roll, or the fourth door doing the work of three others (there were five ways to be rid of Dread on holy ground).',
    'Cut, behind the “?” (5): A Better Place, Clipped Coin, The Fouled Well, Three Cups and a Pea, A Letter With Your Name on It. Two repeated a challenge or a chain link in a smaller form; three had no option that a different character would take differently.',
    'Cut, elsewhere (9): the obstacles Stones in the Road and The Causeway (a second staged roadblock, a fifth water crossing); the challenges The Steward’s Books and A Man in the Pit (the weakest inquiry and the weakest wager); the Terms Bad Footing, Three Passes, and Alone (each only made a fight slower or thinner); the partings The Fourth Road and The Paymaster’s Chest.',
    'Rewritten to pay in an upgraded card where they had paid in an attribute point or a plain card (12): Drill Until You Drop, Learn by Losing, The Fencing-Master’s Fee, The Book in Chains, The Hound-Keeper’s Yard, Handfast, Wind the Great Sling, A Man Holding His Belly In, The Pilgrim Has Arrived, A Woman Claims the Child, The Oath Called In, Your Reflection Is Late.',
    'Rewritten because they let a fight be skipped outright (3): Claim Sanctuary, The Cart Stops for You, A Dead Man’s Colours. Each now puts the fight off, or changes its Term, and the enemy is still met.',
    'Rewritten because they were one option or one roll (9): The Alms Box, The Gaoler’s Ring, Dig for the Parish, Hire a Light, Confession, Shelter Already Taken, A Price on What Is Left, To First Blood, The Hall Is Burning. Each gained a second real option or a decision inside it.',
    'Rewritten to read more of the sheet (7): The Press and The Bridge Is Up (a weak arm, a fine harness), The Beggars’ Toll, The Heath Is Burning, The Ford Is Out, Do You Know the Words, What the Wood Gives Back.',
    'Added after the cuts (8): events behind the “?” for the families the draft served worst: under the earth, water, ruins, and the uncanny.',
    'Rarity was set again on five tiers after the draft: 6 Mythic and 20 Legendary among 302. Entries that only appear because of something on the sheet were raised to Uncommon as a rule, since they are met less often by construction.',
    'The first draft marked 86 entries as best. That was not a judgement, so it was done again from nothing: 30 are marked, about a tenth, chosen for the decision they make and not for their reward.',
  ],
  doubts: [
    'Nothing here has been played. Every number is set by comparison with the last playable (Health 20 to 40, a fight pays 10 to 30 coin, gear 7 to 44), not by test. The price list in the process section is the reasoning; it will be wrong in places.',
    'This catalogue leans on words the game does not have yet: Delay (time as a harder next fight), Patience (3 for each follower), Marks (four at most), a tired card, and tags for the law of a place. Each is defined once at the top and marked as new. If another document defines any of them differently, the entries follow that document, and about a third of them need their costs read again.',
    'Name is used throughout as a resource and as a requirement. It is in the last playable but not in the shared list of resources. If Name goes, well over a hundred lines need another currency.',
    'An upgraded card is assumed, not defined: “upgraded” here means whatever the cards document says it means, and “upgraded twice” assumes a card can be bettered a second time, which it may not.',
    'Two resolution kinds are new: posts and inquiry. Posts is thin for a character with no followers (one hand, five posts); that is deliberate, and it may simply feel bad. Inquiry depends on Wits giving looks, which makes Wits 1 characters nearly blind in it.',
    'Combat is meant to be hard to avoid. A few entries still shorten, defer, or buy off a fight: the Terms A Price to Walk Away and The Truce of Saint Orran, the door Claim Sanctuary, the Herald’s Baton, and The White Hart, whose first option leaves a place with its way-out fight unfought. The Hart should probably stay as the one true exception; the rest could be struck without loss.',
    'Six entries need something kept between lives: A Grave With Your Name on It, Make a Will, Hang It on the Oak, The Ferryman’s Coin, The Sold Corpse, and The Pale Rider’s last line. If the game keeps nothing between lives, they do not work as written.',
    'The spread across families is uneven. Towns and holds are well served; water, under the earth, ruins, and the uncanny have about a third as many entries each, and a life spent mostly underground will see repeats soon.',
    'The line between Legendary and Mythic was drawn by one rule: a Mythic changes the rest of the life, a Legendary changes a stay. The Long Night and The Empty Chair sit on that line and could go either way.',
    'A parting comes only after a way-out fight is won. What a player gets after yielding at the way out is ruled here as “nothing more”; that is a ruling made in this file and nowhere else.',
    'Every door has a hidden clause. They are meant to be hinted, never to be traps, but a hint that reads fairly on the page may not read at all on a card at speed. This wants watching in the first playtest more than anything else here.',
    'Things, followers, and traits were invented where an entry needed one (the Torchbearer, the Hedge-Priest, the Grave-Bride, the Old Master, the Heretic, a Letter of Passage, Salt, the Herald’s Baton, and nine traits). They are listed at the top. They may collide with what the other catalogues name.',
    'The law of the place is referred to by tag only, since the list of places is another document. The 17 entries that read a law have not been checked against the real list of laws.',
    'The Oathbound lose every option marked foul, which is about one option in fifteen and a handful of whole entries. They are given a handful of openings of their own (an old comrade, an Oath worth 10 at the captain’s table). That may not be enough to feel like a different game rather than a smaller one.',
    'Some entries are grim on purpose: a foundling sold, a plague camp burned for a purse, a follower offered as a scapegoat. Each is an option and never the only one, and each costs. They are flagged here so that they are kept or cut by choice.',
    'Seven chains begin by themselves. Left alone, a long life would start all seven; a rule for how many chains may be open at once (two, perhaps) belongs in the place-drawing rules and is not written.',
    'Pictures: entries name only placeholder pictures that exist. About four in ten name none. No entry depends on a beast, since the placeholder beasts are the weakest pictures.',
  ],
};

const api = { FAMILIES, STEPS, DEPTHS, TIERS, TIER_NOTES, GROUPS, HOW, WORDS, COSTS, NEEDS, THINGS, FOLLOWERS, UPGRADES, TRAITS, MARKS,
  JOBS, RECIPE, TESTS, SKELETONS, HOOKS, TWISTS, PRICES, GAINS, SEEDS, MISTAKES, EXAMPLE, PLACING, ENTRIES, CHAINS, NOTES };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Events = api;
})(typeof self !== 'undefined' ? self : this);
