// Gravitas — the rewards catalogue, as data. A design document, not rules: nothing here is wired into the game.
// Everything the character can gain that is not a card reward: gear for the slots, relics carried outside them,
// followers, lasting changes to the character (boons, scars, reputations, vows), and services bought at a step.
// REWARDS is the list. RULES is the glossary the entries lean on. PROCESS is how to make more: the power budget
// for each tier, the taxonomy of mechanisms, and effect ideas not yet used. rewards.md is written from this file
// by make-rewards.js: change the data, not the page.
// Numbers are set against play/road/world.js and play/road/fight.js: Health 24 to 40, 3 Effort and 5 cards a round,
// a Wound at 7 Health lost in a round, Strike 7 for 1 Effort, Hew 18 for 2, a fight worth 10 to 30 coin, a common
// item 7 to 9 coin, an uncommon 14 to 22, a rare 38 to 44, a card laid down 9, a Wound mended 6.
// Tiers: 0 common (grey), 1 uncommon (blue), 2 rare (gold), 3 legendary (ember), 4 mythic (black opal and royal purple).
// Cards are in the format of design/combat/catalogue.js, with one more field: `up`, the text of the upgraded card.
(function (root) {
'use strict';

// ---- the shared words
const FAMILIES = ['town', 'hold', 'holy', 'wild', 'ruin', 'war', 'under', 'water', 'uncanny', 'outcast'];
const DEPTHS = ['early', 'mid', 'late', 'any'];
const TIERS = [
  { id: 0, name: 'Common', colour: 'grey' },
  { id: 1, name: 'Uncommon', colour: 'blue' },
  { id: 2, name: 'Rare', colour: 'gold' },
  { id: 3, name: 'Legendary', colour: 'ember' },
  { id: 4, name: 'Mythic', colour: 'black opal and royal purple' },
];
const KINDS = {
  gear:     { title: 'Gear', intro: 'Worn or carried in a slot. One thing to a slot, so every piece is a choice against the piece it replaces.' },
  relic:    { title: 'Relics', intro: 'Carried outside the slots, and they change the whole run. Nothing here is free to carry: each is heavy, wanted, cursed, or owed.' },
  follower: { title: 'Followers', intro: 'People who travel with you. Each puts a card or two in the fight deck, does something outside fights, and has a price or a line they will not watch you cross.' },
  boon:     { title: 'Boons, scars and traits', intro: 'Lasting changes to the character that are not things: blessings, training, reputations, injuries that also give something, vows.' },
  service:  { title: 'Services', intro: 'What somebody at a step will do for you, at a price. This is where the fight deck is cut, changed and improved, and where burdens are shed.' },
};
// the slots of play/road/world.js. alt: a slot this piece would move to if head, hands and back are ever split off.
const SLOTS = { hand: 'Hand', off: 'Off hand', body: 'Health', feet: 'Feet', charm: 'Charm', pack: 'Pack' };
const ALT_SLOTS = { head: 'Head', hands: 'Hands', back: 'Back' };
// where a reward tends to come from
const SOURCES = {
  spoils:  'Spoils of an ordinary fight',
  boss:    'Taken from the boss of a place, at the way out',
  door:    'Behind one of three doors',
  shop:    'Bought at a stall, a smith, or a fence',
  service: 'Given or done at a single-service step',
  unknown: 'Found in an unknown step',
  venture: 'A find in a venture',
  quest:   'The reward of a quest',
  start:   'May be chosen at the start of a run',
};
// the four ways a relic is not free
const TWISTS = {
  heavy:  'Heavy. Counts against what you can carry (see RULES.heavy).',
  wanted: 'Wanted. Somebody is looking for it, and it is theirs by some reading of the law.',
  cursed: 'Cursed. It does what it says, and one more thing.',
  owed:   'Owed. It is not yours, or not yet, and the account is kept.',
};
const BOON_SUBS = { blessing: 'Blessings', training: 'Training', reputation: 'Reputations', scar: 'Scars', vow: 'Vows', pact: 'Pacts' };
const WHO = { smith: 'Smith', leech: 'Leech', shrine: 'Shrine', scribe: 'Scribe', lender: 'Moneylender', fence: 'Fence', witch: 'Hedge-witch', camp: 'Camp and road' };

// ---- the two tag sets the taxonomy is counted from
// reads: what the entry reacts to. An entry from uncommon up must read at least one thing.
const READS = {
  type:     'A card type (attack, guard, trick, curse, companion)',
  burden:   'Burdens in the deck or the hand (Wound, Debt, Dread and their kin)',
  keyword:  'A fight keyword (Spoil, Fear, Bleed, Held, Unplayed, Foul, Oath, Litany, Thrown, Counter, Armour, Stall, Foresight)',
  nerve:    'Nerve: having it, spending it, lacking it',
  follower: 'Followers: having them, their cards, their leaving',
  law:      'The law of the place',
  intent:   'What the enemy shows: its move this round, or the next',
  nature:   'What the enemy is (the Dead, Bodiless, Fearless, Mindless, Serves a lord, a band)',
  ending:   'How a fight ends: slain, broken, yielded, ransomed',
  attr:     'One of the five attributes',
  coin:     'The purse: its size, or spending from it',
  body:     'Health: how much is left, or the greatest',
  place:    'The family or the state of the place you are in',
  road:     'The three roads and what they show',
  deck:     'The shape of the fight deck: its size, costs, copies',
  gear:     'Other gear, or a set',
  quest:    'An ambition, an oath, a debt, a hunt',
  none:     'Nothing: a plain number',
};
// mech: what the entry does
const MECH = {
  number:   'A plain number: more damage, more Guard, more Health',
  card:     'Puts a card in the fight deck while carried',
  trigger:  'When X happens in a fight, Y follows',
  rule:     'Changes a rule of the fight (hand, Effort, what a card type may do)',
  ender:    'Changes how a fight ends or what its ending pays',
  convert:  'Turns one resource into another (Health, Nerve, coin, burdens, Guard)',
  ward:     'Stops one named harm',
  sight:    'Shows what was hidden (roads, moves, doors, odds)',
  door:     'Opens an option that was closed, or adds one',
  trade:    'Changes prices, wages, or what things sell for',
  burden:   'Adds, moves, feeds on, or lifts burdens',
  grow:     'Grows or decays over the run',
  charge:   'Has a number of uses and then is gone or must be mended',
  deckwork: 'Cuts, copies, changes, or improves cards in the fight deck',
  law:      'Bends, breaks, carries, or reads the law of the place',
  road:     'Changes the roads offered or the shape of a stay',
  cost:     'Carries a standing cost that cannot be bought off',
  hunted:   'Brings somebody after you',
};
// keys: plain words a door, an event or a law can ask for. An entry that carries a key opens whatever asks for it.
const KEYS = {
  light: 'A light that lasts', dig: 'Can dig', force: 'Can break a thing open', climb: 'Can climb or cross a gap', lock: 'Can open a lock',
  read: 'Can read and reckon', writ: 'Carries a writ, a seal, or a pardon', hidden: 'Hides what is carried', blade: 'A cutting edge to hand',
  pilgrim: 'Passes for a pilgrim', penitent: 'Passes for a penitent', leper: 'Passes for a leper', knight: 'Passes for a knight',
  lawman: 'Passes for an officer of somebody’s law', outlaw: 'Known to outlaws as one of theirs', dead: 'The Dead take you for their own',
  holy: 'Carries something a shrine wants', poison: 'Carries poison', healer: 'Can dress a wound', speaker: 'Somebody who can speak for you',
  bearer: 'Somebody who can carry', thief: 'Somebody who can steal', scout: 'Somebody who goes ahead', shot: 'Can strike at a distance',
  noise: 'Can be heard a mile off', fire: 'Can set a fire', witch: 'Knows the old trade', coinless: 'Carries no coin',
};

// ---- the glossary the entries lean on. Where a prototype has no rule yet, the assumption is written here once.
const RULES = {
  place:    'A place, or a stay: everything from the fight at the gate to the boss at the way out. “At each gate” means once per place, on arriving.',
  boss:     'The harder fight at the way out of a place. Every place ends with one.',
  danger:   'One danger, or one level, is one enemy level as fight.js counts it.',
  depth:    'Early is places 1 to 4 of a run, mid is 5 to 10, late is 11 and after. A reward’s depth is when it may first be offered.',
  heavy:    'You can carry one heavy thing, and one more for every 2 Might. A follower who carries takes one off your count. For each heavy thing over the count you draw 1 card fewer in the first round of every fight.',
  wages:    'Followers are paid at each gate. Unpaid, a follower’s cards cost 1 more Effort for that place; unpaid at two gates running, they leave.',
  limit:    'You may keep 1 follower, and 1 more for every 2 Presence (world.js).',
  absent:   'An absent follower waits outside: their cards are out of the deck and what they do outside fights is not done.',
  odds:     'A step of odds is 15 in the hundred, on any check.',
  upgrade:  'Every card has an upgraded form, given in `up`. A card can be upgraded once. Signature cards (from gear, followers and traits) can be upgraded like any other, and the upgrade stays with the thing or the person.',
  worth:    'No card here is too weak for a place in the deck. The going rate is about 4 for nothing, 7 for 1 Effort, 16 to 18 for 2. A card may be conditional; when its condition holds it clearly beats that rate.',
  goods:    'Goods are a stock in the pack: a number of uses, each a Used up card or a deed outside a fight. The pack slot holds one tool; goods ride with it.',
  twoHands: 'A two-handed weapon closes the off-hand slot while it is carried.',
  keys:     'A key is a plain word (light, dig, pilgrim, writ) that a door, an event, or a law may ask for. Carrying the thing opens what asks.',
  lawVerbs: 'For rewards, a law does one or more of four things: it forbids (a card type, a deed), it levies (coin, Health, a card, at the gate or the way out), it grants (a clause you may use once in the stay), or it bends fights (how they end, how long they last). A reward that speaks of the law names which of these it touches.',
  cardTier: 'The five tiers are for rewards. A card’s own tier is still the catalogue’s: 0 Common, 1 Uncommon, 2 Rare, 3 Burden; a legendary or mythic reward’s card is filed Rare until cards have higher tiers. Burden cards that a reward adds have an upgraded form too.',
  legendary: 'A legendary is named, and there is one copy in a run. It comes mainly from bosses, partings and quests. A long run should meet one or two. Its cost can be managed, never removed.',
  mythic:   'A mythic is one of a kind and changes how the rest of the run is played. About one entry in fifty. It is never sold, and its cost cannot be bought off.',
};

// ---- helpers. Data only: these build plain objects.
const list = s => (s ? s.split(' ') : []);
const REWARDS = [];
// a card in the catalogue’s format, plus `up`. o.s what the character adds, o.k keywords, o.g group, o.n a note.
function card(id, name, type, tier, cost, text, up, o) { o = o || {}; const k = list(o.k);
  return { id, name, type, tier, cost, group: o.g || 'gear', text, up: up || null, scales: o.s || null, keywords: k, spent: k.includes('spent'), chance: !!o.chance, held: k.includes('held'),
    foul: k.includes('foul'), oath: k.includes('oath'), litany: k.includes('litany'), usedUp: k.includes('usedup'), best: false, needs: null, flavour: null, note: o.n || null }; }
function base(kind, id, name, tier, line, text, hint, o) {
  const e = { id, kind, name, tier, line, text, hint, fits: list(o.f || 'any'), depth: o.d || 'any', source: list(o.s), from: o.from || null,
    reads: list(o.r || 'none'), mech: list(o.m), keys: list(o.k), cards: o.cards || [], best: !!o.best, quest: o.q || null, note: o.n || null };
  REWARDS.push(e); return e; }
function gear(id, name, slot, tier, price, art, line, text, hint, o) { o = o || {};
  const e = base('gear', id, name, tier, line, text, hint, o);
  e.slot = slot; e.price = price; e.art = art || null; e.twoHanded = !!o.two; e.altSlot = o.alt || null; e.goods = o.goods || null; e.heavy = !!o.heavy;
  e.cards.forEach(c => { c.keywords.unshift(o.goods ? 'usedup' : 'signature'); if (o.goods) c.usedUp = true; c.needs = { gear: name + ' (' + slot + ')' }; }); return e; }
function relic(id, name, tier, twist, art, line, text, cost, hint, o) { o = o || {};
  const e = base('relic', id, name, tier, line, text, hint, o);
  e.twist = twist; e.cost = cost; e.art = art || null; e.heavy = o.heavy !== undefined ? !!o.heavy : twist === 'heavy';
  e.cards.forEach(c => { c.keywords.unshift('signature'); c.needs = { relic: name }; }); return e; }
// outside: what they do between fights. demand: what they cost. breaks: when they leave, and how.
function follower(id, name, tier, art, line, cards, outside, demand, breaks, hint, o) { o = o || {}; o.cards = cards;
  const e = base('follower', id, name, tier, line, outside, hint, o);
  e.art = art || null; e.demand = demand; e.breaks = breaks;
  e.cards.forEach(c => { c.group = 'company'; if (!c.scales) c.scales = 'comp'; c.keywords.unshift('signature'); c.needs = { follower: name }; }); return e; }
function boon(id, name, tier, sub, line, text, hint, o) { o = o || {};
  const e = base('boon', id, name, tier, line, text, hint, o);
  e.sub = sub;
  e.cards.forEach(c => { c.group = c.type === 'burden' ? 'burden' : 'trait'; c.keywords.unshift('signature'); c.needs = { trait: name }; }); return e; }
// how: one of the resolution kinds (price, deal, wager, check, choice). price: the fixed part, in words with numbers.
function service(id, name, tier, who, how, price, line, text, snag, hint, o) { o = o || {};
  const e = base('service', id, name, tier, line, text, hint, o);
  e.who = who; e.how = how; e.price = price; e.snag = snag || null; return e; }

// ======================================================================================================================
// GEAR
// gear(id, name, slot, tier, price, art, line, text, hint, { f fits, d depth, s source, r reads, m mech, k keys, cards, two, alt, goods, heavy, best, from, q, n })
// ======================================================================================================================

// ---- hand
gear('arming-sword', 'Arming Sword', 'hand', 0, 8, 'arming-sword', 'Nobody ever wrote a song about one. Nobody needed to.',
  'Your attacks deal 1 more.', 'A plain blade: a little more from every blow.',
  { s: 'spoils shop start', m: 'number', k: 'blade' });
gear('woodsmans-axe', 'Woodsman’s Axe', 'hand', 0, 7, 'hand-axe', 'It has opened more doors than any key in the parish.',
  'The first attack you play in each fight deals 5 more. Breaks a door, a chest, or a palisade where one stands in the way.', 'One good opening blow, and a way through wood.',
  { f: 'wild town outcast', s: 'spoils shop', m: 'number door', k: 'force blade' });
gear('nailed-cudgel', 'Nailed Cudgel', 'hand', 0, 6, 'cudgel', 'Carpentry, of a kind.',
  'Your attacks that cost 0 deal 2 more.', 'Makes the cheap blows count.',
  { f: 'town outcast wild', d: 'early', s: 'spoils', r: 'deck', m: 'number' });
gear('ash-spear', 'Ash Spear', 'hand', 0, 8, 'spear', 'The first one to arrive is the only one that matters.',
  'In the first round of every fight your attacks deal 3 more.', 'Strong at the start of a fight, plain after.',
  { f: 'war hold wild', s: 'spoils shop', m: 'number', k: 'shot' });
gear('palmers-staff', 'Palmer’s Staff', 'hand', 0, 7, 'pilgrim-staff', 'It has walked farther than you have. It complains less.',
  'Your guard cards block 1 more. You pass for a pilgrim.', 'A little shelter, and a pilgrim’s welcome.',
  { f: 'holy wild', s: 'door shop start', m: 'number door', k: 'pilgrim' });
gear('threshers-flail', 'Thresher’s Flail', 'hand', 0, 8, 'flail', 'Made for wheat. Wheat does not duck.',
  'Your attacks that cost 2 or more deal 2 more.', 'Rewards the heavy blows.',
  { f: 'town war outcast', s: 'spoils', r: 'deck', m: 'number' });
gear('hunting-bow', 'Hunting Bow', 'hand', 0, 9, 'longbow', 'It was a deer’s problem before it was anybody else’s.',
  'Takes both hands. Adds Loose to your deck.', 'A shot before they close. Takes both hands.',
  { f: 'wild', s: 'spoils shop door', m: 'card', k: 'shot', two: true,
    cards: [card('g_loose', 'Loose', 'attack', 0, 1, 'Deal 7. In the first round of a fight, deal 11 instead.', 'Deal 7. In the first round of a fight, deal 11 instead and it costs 0.', { s: 'atk' })] });
gear('rust-mace', 'Rust Mace', 'hand', 0, 8, 'mace', 'The rust is somebody else’s.',
  'Your attacks ignore 2 Armour.', 'Good against anything that came dressed for it.',
  { f: 'war ruin hold', s: 'spoils venture', r: 'keyword', m: 'number' });

gear('butchers-falchion', 'Butcher’s Falchion', 'hand', 1, 18, 'falchion', 'A trade tool. The trade changed.',
  'Whenever the enemy loses Health to Bleed, you gain that much Guard.', 'Turns their bleeding into your shelter.',
  { f: 'town war outcast', s: 'spoils shop', r: 'keyword', m: 'trigger convert', k: 'blade' });
gear('great-sword-of-war', 'Great Sword of War', 'hand', 1, 20, 'greatsword', 'Too long for a doorway. Fight outside.',
  'Takes both hands. When the first card you play in a round is an attack that costs 2 or more, it deals 6 more.', 'Open the round with a heavy blow and it lands heavier. Takes both hands.',
  { f: 'war hold', d: 'mid', s: 'spoils boss shop', r: 'deck type', m: 'trigger', k: 'blade', two: true });
gear('morningstar', 'Morningstar', 'hand', 1, 18, 'morningstar', 'It does not need to hit twice. They watch it the second time.',
  'When a single attack of yours takes 10 or more from the enemy’s Health, the enemy gains 3 Fear.', 'One hard blow and they start counting the cost.',
  { f: 'war hold', s: 'spoils shop', r: 'keyword', m: 'trigger' });
gear('marchers-longbow', 'Marcher’s Longbow', 'hand', 1, 20, 'longbow', 'Drawn to the ear by someone who had been told who to expect.',
  'Takes both hands. Adds Marked Shot to your deck.', 'Pays you for choosing a road where the enemy was shown.',
  { f: 'wild war hold', s: 'spoils boss shop', r: 'road', m: 'card', k: 'shot', two: true,
    cards: [card('g_marked_shot', 'Marked Shot', 'attack', 1, 1, 'Deal 7. If the road showed you this enemy plainly, deal 12 instead.', 'Deal 8, or 13 if the road showed you this enemy plainly. Held.', { s: 'atk', k: 'held' })] });
gear('hag-fork', 'Hag-Fork', 'hand', 1, 18, 'hex-staff', 'Cut from a tree nobody would hang washing on.',
  'Your curse cards give 1 more Hex. While the enemy has 8 or more Hex, your guard cards block 3 more.', 'Curses bite deeper, and a well-cursed enemy is easier to hold off.',
  { f: 'uncanny wild outcast', s: 'spoils door', r: 'type', m: 'number trigger', k: 'witch' });
gear('bailiffs-tipstaff', 'Bailiff’s Tipstaff', 'hand', 1, 16, 'cudgel', 'The crown on the end is brass. It still counts.',
  'You cannot slay with it: an enemy that would die is left at 1 Health and breaks. A broken enemy pays 5 coin more. The Dead and the Fearless do not break, and your attacks deal 2 less to them.', 'Nobody dies, everybody pays. Useless against what cannot be frightened.',
  { f: 'town hold', s: 'spoils shop', from: 'The Bailiff’s Men', r: 'ending nature', m: 'ender trade', k: 'lawman' });
gear('misericord', 'Misericord', 'hand', 1, 16, 'stiletto', 'Mercy, in the old sense: quick.',
  'Adds Mercy Stroke to your deck.', 'A finishing stroke for an enemy already failing.',
  { s: 'spoils shop', r: 'body', m: 'card ender', k: 'blade',
    cards: [card('g_mercy', 'Mercy Stroke', 'attack', 1, 0, 'Deal 5. An enemy with no Guard and 12 Health or less is slain.', 'Deal 5. An enemy with no Guard and 16 Health or less is slain. Held.', { s: 'atk', k: 'held' })] });
gear('barrow-blade', 'Barrow Blade', 'hand', 1, 22, 'arming-sword', 'Out of a mound in the Cold Graves. Green with a rust that is not rust.',
  'Your attacks deal 2 more, and 4 more to the Dead. When you enter a holy place, lose 1 Nerve.', 'A grave-blade: the Dead feel it. So does consecrated ground.',
  { f: 'ruin under uncanny', s: 'venture boss', r: 'nature place', m: 'number cost', k: 'blade' });
gear('sergeants-halberd', 'Sergeant’s Halberd', 'hand', 1, 20, 'halberd', 'Three tools on one pole, and a use for each.',
  'Takes both hands. Adds Hook the Leg to your deck.', 'Makes a wind-up easier to spoil. Takes both hands.',
  { f: 'hold war', s: 'spoils shop', from: 'The Sergeant-at-Arms', r: 'keyword intent', m: 'card', two: true,
    cards: [card('g_hook', 'Hook the Leg', 'attack', 1, 1, 'Deal 6. If the enemy is winding up, the number to Spoil falls by 6.', 'Deal 6. If the enemy is winding up, the number to Spoil falls by 8 and you draw 1 card.', { s: 'atk', k: 'spoil' })] });
gear('hermits-staff', 'Hermit’s Staff', 'hand', 1, 16, 'pilgrim-staff', 'He hit nobody with it for thirty years. It was a near thing.',
  'In a round where you play no attack, your guard cards block 3 more and each Litany card grows by 1 more.', 'Rewards a round spent without striking.',
  { f: 'holy wild', s: 'door spoils', from: 'The Mad Hermit', r: 'type keyword', m: 'trigger', k: 'pilgrim' });
gear('long-spear', 'Long Spear', 'hand', 1, 18, 'spear', 'Twice the reach, half the argument.',
  'Counter on an enemy’s move costs you 2 less Health for each attack. In the first round the enemy’s attack loses 3.', 'Keeps a dangerous enemy at the far end.',
  { f: 'war hold wild', s: 'spoils shop', r: 'keyword intent', m: 'ward number' });

gear('headsmans-axe', 'The Headsman’s Axe', 'hand', 3, 80, 'great-axe', 'The Headsman of Stagbridge’s. It was never meant for anyone who could move.',
  'Takes both hands. Your attacks count double toward Spoil. When you spoil a move, you have 1 more Effort next round. Your guard cards block 2 less.', 'Built to stop a wind-up dead. Poor at anything else.',
  { f: 'town hold war', d: 'mid', s: 'boss', from: 'The Headsman', r: 'keyword intent', m: 'rule trigger cost', two: true });
gear('arbalest', 'Arbalest', 'hand', 2, 42, 'crossbow', 'A winch, a hook, and a long minute of your life.',
  'Takes both hands. Adds Quarrel to your deck.', 'A bolt that nothing stops, and a long wait for the next.',
  { f: 'hold war', d: 'mid', s: 'shop boss', r: 'keyword deck', m: 'card cost', k: 'shot', two: true,
    cards: [card('g_quarrel', 'Quarrel', 'attack', 2, 2, 'Deal 16, through Guard and Armour. Then it must be spanned: it goes to the bottom of your deck, not the discard.', 'Deal 16, through Guard and Armour. It goes to your discard like any other card.', { s: 'atk', k: 'armour' })] });
gear('hand-gonne', 'Hand Gonne', 'hand', 2, 44, null, 'An iron pot on a stick. The priest calls it the devil’s, from afar.',
  'Adds Give Fire to your deck. After a fight where it was fired, the next enemy in this place has heard it and starts with 6 Guard.', 'Thunder that frightens more than it kills, and tells the country you are here.',
  { f: 'war hold town', d: 'late', s: 'shop boss', r: 'keyword nature', m: 'card cost', k: 'shot noise fire',
    cards: [card('g_give_fire', 'Give Fire', 'attack', 2, 2, 'Once in a fight. Deal 14, through Guard and Armour, and the enemy gains 5 Fear. One time in four it only smokes: the Fear lands, the shot does not.', 'Once in a fight. Deal 14, through Guard and Armour, and the enemy gains 5 Fear. In the first round it never fails.', { s: 'atk', k: 'spent fear armour', chance: true })],
    n: 'The one powder weapon in the list. It is crude, unreliable, and loud, and should stay that way.' });
gear('sword-of-the-order', 'Sword of the Order', 'hand', 2, 40, 'arming-sword', 'The Vigil ended at Hoar Field. The sword has not been told.',
  'Your Oath cards deal 3 more and block 3 more. If you play a Foul card, the blade breaks and is gone.', 'Makes a sworn deck stronger, and will not survive one dishonest blow.',
  { f: 'holy hold ruin', d: 'mid', s: 'boss quest door', r: 'keyword', m: 'number cost', k: 'knight blade' });
gear('flagellants-flail', 'Flagellant’s Flail', 'hand', 2, 38, 'flail', 'It has only ever been used on one man at a time.',
  'Your attacks deal 4 more. At the end of each round, lose 2 Health for each attack card Unplayed in your hand.', 'A great deal more from every blow, and a price for every blow withheld.',
  { f: 'holy outcast', s: 'spoils door', r: 'keyword type', m: 'number cost', k: 'penitent' });
gear('night-mothers-distaff', 'The Night Mother’s Distaff', 'hand', 3, 80, 'hex-staff', 'She spins after dark. At Grimham nobody else does, and nobody asks what from.',
  'At the end of each round the enemy gains 2 Hex for each burden in your hand. Your attacks deal 2 less.', 'Your burdens become their curse. A poor thing to hit with.',
  { f: 'uncanny outcast', d: 'mid', s: 'boss', from: 'The Night Mother', r: 'burden', m: 'trigger burden cost', k: 'witch', best: true });
gear('sword-of-justice', 'Sword of Justice', 'hand', 3, 85, 'greatsword', 'Carried before the assize at Stagbridge, blunt at the tip. It was never made to thrust.',
  'Takes both hands. Any attack of yours that lands on an enemy at or below a third of its maximum Health slays it. Your attacks that cost 0 deal nothing. Nobody it slays pays a ransom.', 'Ends a failing enemy at a stroke. No use for quick work, and it takes no prisoners.',
  { f: 'town hold', d: 'late', s: 'boss', r: 'body ending deck', m: 'ender cost', k: 'lawman', two: true });
gear('even-hand', 'Even-Hand', 'hand', 4, null, 'arming-sword', 'Swithun the Justiciar’s sword. It has never struck first, and never failed to answer.',
  'Any attack card may be played as a guard for the same number, and any guard card as an attack. You cannot play a card as an attack in a round where the enemy shows no attack.', 'Every blow is a shield and every shield a blow. It only answers; it never begins.',
  { d: 'late', s: 'quest', r: 'type intent', m: 'rule cost', k: 'lawman blade', q: 'the-justiciars-circuit', best: true,
    n: 'Mythic. It doubles the worth of every attack and guard in the deck, and takes away every round the enemy spends winding up, cursing, or calling. Spoil builds cannot use it; counter-fighters become something else.' });

// ---- off hand
gear('round-shield', 'Round Shield', 'off', 0, 8, 'round-shield', 'Lime-wood and a boss. It asks only to be between you and it.',
  'Start every fight with 5 Guard.', 'Shelter for the first exchange.',
  { s: 'spoils shop start', m: 'number' });
gear('belt-dagger', 'Belt Dagger', 'off', 0, 6, 'dagger', 'Everybody has one. That is rather the point.',
  'In a round where you play both an attack and a guard, your attacks deal 2 more.', 'A little extra for fighting with both hands.',
  { s: 'spoils shop', r: 'type', m: 'number', k: 'blade' });
gear('mail-mitten', 'Mail Mitten', 'off', 0, 8, 'gauntlet', 'You can catch a blade in it. Once is usually enough.',
  'The first time in each fight that your Guard stops an attack entirely, the enemy’s next attack loses 4: you had hold of the blade.', 'A full block spoils the blow that follows it.',
  { f: 'war hold', s: 'spoils shop', r: 'intent', m: 'trigger', alt: 'hands' });
gear('firebrand', 'Firebrand', 'off', 0, 6, 'torch', 'Light, heat, and a short argument.',
  'A light that lasts. Adds Brand in the Face to your deck.', 'Light to see by, and something the Dead back away from.',
  { f: 'under ruin wild', s: 'shop door spoils', r: 'nature', m: 'card door', k: 'light fire',
    cards: [card('g_brand', 'Brand in the Face', 'trick', 0, 1, 'Gain 5 Guard. The enemy gains 1 Fear, or 4 if it is one of the Dead.', 'Gain 5 Guard. The enemy gains 1 Fear, or 4 if it is one of the Dead. Costs 0.', { s: 'fear', k: 'fear dead', n: 'The one way to put Fear on the Dead: they do not break, but an event or a card that counts Fear will count it.' })] });
gear('mantlet', 'Mantlet', 'off', 0, 9, 'pavise', 'A door with a handle. It has stopped better men than its owner.',
  'Adds Behind the Boards to your deck.', 'A wall you can keep ready in your hand.',
  { f: 'war hold', s: 'spoils shop', r: 'keyword', m: 'card',
    cards: [card('g_boards', 'Behind the Boards', 'guard', 0, 1, 'Gain 8 Guard. Held.', 'Gain 8 Guard. Held. Half of the Guard left when the round ends stays with you.', { s: 'grd', k: 'held' })] });

gear('blazoned-heater', 'Blazoned Heater', 'off', 1, 20, 'heater-shield', 'Somebody’s arms. People look twice before asking whose.',
  'Your guard cards block 2 more. Enemies who Serve a lord know the arms: they break 4 Health sooner. You pass for a knight until somebody asks you to prove it.', 'A good shield, and a borrowed name on the front of it.',
  { f: 'hold war town', s: 'spoils boss shop', from: 'The Hedge Knight', r: 'nature', m: 'number ender door', k: 'knight' });
gear('locking-gauntlet', 'Locking Gauntlet', 'off', 1, 20, 'gauntlet', 'It does not let go. You may, when it lets you.',
  'At the end of each round, one card of your choice stays in your hand as if it were Held (you draw one fewer next round).', 'Keep the card you need for the round you need it.',
  { f: 'hold war', s: 'shop boss spoils', r: 'keyword deck', m: 'rule', alt: 'hands', best: true });
gear('quiver-of-broadheads', 'Quiver of Broadheads', 'off', 1, 16, 'quiver', 'Barbed. Taking one out is the surgeon’s problem.',
  'The card of a bow or a crossbow in your hand slot gives 4 Bleed when it lands on Health. With no bow it is only arrows: worth 8 coin.', 'Makes a bow’s shot bleed. Nothing without the bow.',
  { f: 'wild war', s: 'spoils shop', r: 'gear keyword', m: 'trigger' });
gear('linden-shield', 'Linden Shield', 'off', 1, 14, 'round-shield', 'Made to be broken, like a promise at a siege.',
  'Once: when a round’s losses would Wound you, the shield takes all of that round’s harm and splits. A smith mends it for 6 coin.', 'Saves you once from the worst round of a fight, then needs a smith.',
  { s: 'shop spoils', r: 'burden', m: 'ward charge' });
gear('spiked-buckler', 'Spiked Buckler', 'off', 1, 18, 'buckler', 'A small shield with an opinion.',
  'When your Guard stops an enemy attack entirely, deal 4 to the enemy.', 'A full block hits back.',
  { f: 'town war outcast', s: 'spoils shop', from: 'The Duellist', r: 'intent', m: 'trigger' });
gear('siege-pavise', 'Siege Pavise', 'off', 1, 22, 'pavise', 'You do not carry it. You stand it up and live behind it.',
  'Heavy. Start every round with 4 Guard. Enemy moves that are shot or thrown deal half.', 'A wall to stand behind. It weighs what a wall weighs.',
  { f: 'war hold', s: 'shop spoils', r: 'intent', m: 'number ward cost', heavy: true });
gear('lepers-clapper', 'Leper’s Clapper', 'off', 1, 14, 'bell', 'Three boards on a cord. The road empties ahead of it.',
  'You pass for a leper. A levy at a gate is waived: nobody will search you or count your purse. Prices in town are a quarter more. Outcast places treat you as their own.', 'Nobody lays a hand on you, and nobody wants your custom either.',
  { f: 'outcast town', s: 'door spoils', r: 'law place', m: 'law trade door', k: 'leper noise' });
gear('brace-of-javelins', 'Brace of Javelins', 'off', 1, 16, 'spear', 'Three. You will want four.',
  'Adds Javelin to your deck.', 'A throw that also flies when you steel yourself.',
  { f: 'war wild water', s: 'spoils shop', r: 'nerve keyword', m: 'card', k: 'shot',
    cards: [card('g_javelin', 'Javelin', 'attack', 1, 1, 'Deal 7. Thrown: deal 7.', 'Deal 7. Thrown: deal 7, and it comes back to your new hand.', { s: 'atk', k: 'thrown' })] });
gear('hooded-lantern', 'Hooded Lantern', 'off', 1, 16, 'lantern', 'Shut, it shows nothing. That is what it is for.',
  'A light that lasts, and takes a hand. Where a column offers a choice of fights, you see the first move of each before you choose.', 'Light, and a look at each fight on offer before you pick one.',
  { f: 'under ruin town', s: 'shop door', r: 'intent', m: 'sight door', k: 'light' });

gear('regicides-dirk', 'Regicide’s Dirk', 'off', 2, 40, 'dagger', 'It has only ever been used once. Once was a great deal.',
  'Adds The Quiet Knife to your deck. Enemies who Serve a lord will not accept your yield.', 'A murderer’s stroke for an enemy looking elsewhere. Sworn men must not see you use it.',
  { f: 'town hold', d: 'mid', s: 'boss door', from: 'The Knife-Man', r: 'intent keyword nature', m: 'card cost', k: 'blade hidden',
    cards: [card('g_quiet_knife', 'The Quiet Knife', 'attack', 2, 0, 'Foul. Once in a fight. Deal 6. If the enemy shows no attack this round, deal 18 instead.', 'Foul. Once in a fight. Deal 6, or 18 if the enemy shows no attack this round. Held.', { s: 'atk', k: 'foul spent held' })] });
gear('the-castellans-shield', 'The Castellan’s Shield', 'off', 2, 42, 'heater-shield', 'The third piece. He was buried without it, which was the insult intended.',
  'Your guard cards block 2 more. Start every round with 3 Guard for each of the Castellan’s pieces you wear (blade, harness, shield). His men want it back: in hold places, enemies who Serve a lord are one level higher.', 'Part of a set that grows with each piece. Garrisons know it on sight.',
  { f: 'hold ruin', d: 'mid', s: 'boss venture', r: 'gear nature', m: 'number hunted', k: 'knight' });
gear('iron-hand', 'Iron Hand', 'off', 2, 38, 'gauntlet', 'The smith who made it asked what happened to the first one.',
  'When you spend Nerve, keep one card of your choice from the hand you throw away. Your Nerve holds 1 less.', 'Steel yourself without losing the one card that matters. Less Nerve to do it with.',
  { f: 'war hold town', s: 'shop boss', r: 'nerve', m: 'rule cost', alt: 'hands' });
gear('shield-of-the-hearth-men', 'Shield of the Hearth-Men', 'off', 2, 40, 'round-shield', 'Painted with a hall that burned. They stood in front of it.',
  'Each companion card you play gives you 4 Guard. When a follower leaves you or dies, add a Dread to your deck.', 'Your people shelter you when they act. Losing one of them stays with you.',
  { f: 'war wild water', d: 'mid', s: 'boss', from: 'The Jarl and His Hearth-Men', r: 'follower type', m: 'trigger burden' });
gear('wisp-jar', 'Wisp-Jar', 'off', 2, 38, 'lantern', 'The light in it was going somewhere when it was caught.',
  'A light that lasts. You have Foresight: you see the enemy’s next move as well as this one. A Dread joins your deck at the start of every fight and leaves when it ends. Ventures hold one more False Trail.', 'Shows you what the enemy will do next. The light itself is not on your side.',
  { f: 'uncanny water wild', d: 'mid', s: 'boss venture', from: 'The Fen Lights', r: 'intent keyword', m: 'sight burden cost', k: 'light' });
gear('the-standing-wall', 'The Standing Wall', 'off', 3, 90, 'pavise', 'The Free Company’s great pavise. Forty years in the line, never once carried backward.',
  'Your Guard is not lost when a round ends. You may play only one attack card a round. The Company wants it back: at every third gate, the Company’s men bar the road in place of whoever would have.', 'Shelter that stays, round after round. You strike once a round, and the Company is coming for it.',
  { d: 'late', s: 'boss', from: 'The Free Company’s Captain', r: 'type', m: 'rule cost hunted', heavy: true,
    n: 'Legendary. Kept Guard is the riskiest rule in the list: it makes long fights safe. The one-attack limit and Weariness from round 7 are what hold it. It is also heavy.' });

// ---- body
gear('gambeson', 'Gambeson', 'body', 0, 8, 'gambeson', 'Thirty layers of linen and other people’s sweat.',
  'Your maximum Health is 3 higher.', 'A little more of you to lose.',
  { s: 'spoils shop start', m: 'number' });
gear('kettle-helm', 'Kettle Helm', 'body', 0, 8, 'kettle-helm', 'It also boils water. Not at the same time.',
  'You are Wounded at 8 Health lost in a round, not 7.', 'Harder to Wound.',
  { f: 'war hold', s: 'spoils shop', r: 'burden', m: 'ward', alt: 'head' });
gear('travellers-cloak', 'Traveller’s Cloak', 'body', 0, 6, 'cloak', 'Wool, grease, and the smell of every inn since.',
  'Whenever you rest, heal 2 more. A False Trail in a venture costs you nothing the first time: you have slept in worse.', 'Better rest, and harder to lead astray.',
  { f: 'wild water town', s: 'shop spoils start', m: 'number ward', alt: 'back' });
gear('mail-coif', 'Mail Coif', 'body', 0, 9, 'mail-coif', 'Nobody looks clever in one. Everybody looks alive.',
  'The first enemy attack in each fight loses 4.', 'Blunts the opening blow.',
  { f: 'war hold', s: 'spoils shop', r: 'intent', m: 'ward', alt: 'head' });
gear('pilgrims-weeds', 'Pilgrim’s Weeds', 'body', 0, 6, null, 'Grey wool and a tin shell. Stops nothing but questions.',
  'You pass for a pilgrim. Holy places take no levy from you at the gate. It is no armour at all.', 'Opens holy doors. Turns no blades.',
  { f: 'holy', s: 'door shop', r: 'law place', m: 'door law', k: 'pilgrim' });

gear('brigandine', 'Brigandine', 'body', 1, 20, 'cuirass', 'Plates riveted inside velvet. The velvet was a mistake.',
  'Start every round with 2 Guard, or 5 if you played no attack last round.', 'Rewards a patient round with a safer one.',
  { f: 'war hold town', s: 'shop spoils', r: 'type', m: 'trigger' });
gear('arming-doublet', 'Arming Doublet', 'body', 1, 18, 'gambeson', 'Laced so tight you stand up straight whether you mean to or not.',
  'When a round ends, keep up to 4 of the Guard you have left.', 'A little of your shelter carries over.',
  { f: 'hold war town', s: 'shop spoils', r: 'type', m: 'rule' });
gear('smugglers-cloak', 'Smuggler’s Cloak', 'body', 1, 16, 'cloak', 'More pockets inside than a cloak has any honest need of.',
  'One thing you carry is hidden: a wanted relic of your choice is not looked for, and any levy counted on what you carry misses 10 coin.', 'Hides one thing from the law and from whoever wants it.',
  { f: 'town water outcast', s: 'shop door', r: 'law', m: 'law ward', k: 'hidden', alt: 'back' });
gear('great-helm', 'Great Helm', 'body', 1, 20, 'great-helm', 'A bucket with a slit. The world goes away, with most of the blows.',
  'You are Wounded at 10 Health lost in a round, not 7. In the first round of every fight you do not see the enemy’s move.', 'Very hard to Wound. You go into every fight half blind.',
  { f: 'war hold', s: 'spoils shop', r: 'intent burden', m: 'ward cost', alt: 'head' });
gear('faceless-barbute', 'Faceless Barbute', 'body', 1, 18, 'barbute', 'There is a man in there. He would rather you were not sure.',
  'Your cards that give Fear give 2 more. In a deal your Presence counts 1 lower: nobody bargains with a face they cannot see.', 'More frightening in a fight. Harder to trust across a table.',
  { f: 'war outcast', s: 'spoils shop', r: 'keyword attr', m: 'number cost', alt: 'head' });
gear('munition-plate', 'Munition Plate', 'body', 1, 22, 'cuirass', 'Made by the hundred for men of no particular shape.',
  'Every enemy attack of 6 or less loses 3. Anything heavier comes through whole.', 'Turns the small blows and none of the big ones.',
  { f: 'war hold', s: 'spoils shop', r: 'intent nature', m: 'ward' });
gear('sappers-helm', 'Sapper’s Helm', 'body', 1, 16, 'kettle-helm', 'Wide brim. Things fall on sappers.',
  'Rockfall in a venture does not hurt you. In under places you start every fight with 4 Guard. Enemy moves that are shot, thrown or dropped lose 4.', 'Made for the mine and the wall-foot.',
  { f: 'under war', s: 'spoils shop venture', r: 'place intent', m: 'ward number', alt: 'head' });
gear('hair-shirt', 'Hair Shirt', 'body', 1, 14, null, 'Goat hair, worn inward. The itching is the point.',
  'At the start of every fight lose 2 Health and gain 1 Nerve, even above what your Nerve holds. You pass for a penitent.', 'Pays for Nerve with skin, every fight.',
  { f: 'holy outcast', s: 'door service', r: 'nerve body', m: 'convert door', k: 'penitent' });
gear('lazars-robe', 'Lazar’s Robe', 'body', 1, 14, 'cloak', 'Nobody has ever checked what is under one.',
  'You pass for a leper. Enemy attacks lose 5 in the first round: nobody wants to close. No new follower will join you while you wear it, and town services with hands in them (leech, barber, bathhouse) are closed.', 'Keeps everyone at arm’s length. Everyone.',
  { f: 'outcast', s: 'door spoils', r: 'follower place intent', m: 'ward cost door', k: 'leper hidden' });

gear('plate-of-proof', 'Plate of Proof', 'body', 2, 44, 'cuirass', 'The dent is the armourer’s promise: he shot it himself.',
  'Every enemy attack loses 3. You draw 4 cards a round, not 5.', 'Turns a great deal. You fight slower inside it.',
  { f: 'hold war', d: 'mid', s: 'boss shop', from: 'The Lord’s Champion', r: 'deck intent', m: 'ward cost' });
gear('drowned-mans-mail', 'Drowned Man’s Mail', 'body', 2, 38, 'mail-shirt', 'It has never dried. It will not start now.',
  'Start every round with 4 Guard. Whenever you enter a water place, a Fen-Water joins your deck.', 'Strong mail that remembers where it was found.',
  { f: 'water ruin', s: 'boss venture', from: 'The Drowned Man', r: 'place', m: 'number burden' });
gear('heralds-tabard', 'Herald’s Tabard', 'body', 2, 40, null, 'A herald’s person is sacred. The tabard is all that says so.',
  'Once in each place you may put off the fight at the gate: you are let in under the herald’s peace, and that enemy stands beside the boss at the way out, one after the other with no rest between. If you ever play a Foul card, the tabard is void for good.', 'Walk through the gate unfought, and pay for it at the way out.',
  { f: 'hold war town', d: 'mid', s: 'boss door', r: 'law keyword', m: 'road law cost', k: 'writ', best: true,
    n: 'It moves a fight, it does not remove one. The place is entered at full strength and left against two enemies in a row.' });
gear('thorn-jack', 'Thorn Jack', 'body', 2, 38, 'gambeson', 'Quilted with blackthorn. It is not kind in either direction.',
  'Whenever an enemy attack takes Health from you, the enemy gains 3 Bleed. Whenever you rest or are mended you heal 2 less.', 'Whoever hurts you bleeds for it. It does not come off kindly.',
  { f: 'wild uncanny outcast', s: 'spoils door', r: 'keyword intent', m: 'trigger cost' });
gear('winding-sheet', 'Winding Sheet', 'body', 2, 40, 'cloak', 'It was cut for somebody. They may want it back.',
  'Dread cannot join your deck. The Dead take you for their own: they do nothing in the first round. No leech will treat you, and your Presence counts 1 lower for how many followers you may keep.', 'Nothing frightens you, and the Dead hesitate. The living keep their distance.',
  { f: 'ruin under uncanny', d: 'mid', s: 'venture boss', r: 'burden nature follower', m: 'ward cost', k: 'dead', alt: 'back' });
gear('the-hollow-mail', 'The Hollow Mail', 'body', 3, null, 'mail-shirt', 'King Ormund’s mail. When they opened it at High Hall to bury him, that was all there was.',
  'You cannot be Wounded. Each time you would be, your maximum Health falls by 1 instead, for good. It cannot be taken off.', 'No Wound will ever touch you again. Something else is taken each time, and it does not come off.',
  { d: 'late', s: 'boss', from: 'The Hollow King', r: 'burden body', m: 'rule convert cost', best: true,
    n: 'Legendary. The deck stays clean for the rest of the run and the body slot is closed for the rest of the run. About one point of maximum Health a hard fight: a slow death in place of a cluttered one.' });

// ---- feet
gear('riding-boots', 'Riding Boots', 'feet', 0, 8, 'boots', 'The horse is gone. The boots still expect one.',
  'When you yield, you lose a quarter of your purse, not half.', 'Cheaper to walk away.',
  { s: 'spoils shop start', r: 'ending', m: 'ender trade' });
gear('hobnailed-boots', 'Hobnailed Boots', 'feet', 0, 7, 'boots', 'You can hear them coming. So can the caltrops.',
  'A Snare in a venture costs you nothing the first time. Caltrops Underfoot cannot join your deck.', 'Sure footing where the ground has been prepared.',
  { f: 'war under wild', s: 'spoils shop', r: 'burden', m: 'ward' });
gear('fen-pattens', 'Fen Pattens', 'feet', 0, 6, null, 'Boards strapped under the foot. Graceless, and dry.',
  'Fen-Water cannot join your deck. In water places you may leave a venture after any card at no cost.', 'Dry feet and a safe way back, where there is water.',
  { f: 'water wild', s: 'shop door', r: 'burden place', m: 'ward' });

gear('outriders-boots', 'Outrider’s Boots', 'feet', 1, 20, 'boots', 'Worn by a man paid to know what was over the hill.',
  'At the roads you see the law of each place before you choose.', 'Know the law of a place before you walk into it.',
  { s: 'spoils shop boss', r: 'law road', m: 'sight law', k: 'scout', best: true });
gear('duellists-pumps', 'Duellist’s Pumps', 'feet', 1, 18, 'boots', 'Thin soles. You feel the ground, and everything on it.',
  'Each card you play in a round after the third gives you 3 Guard. You are Wounded at 6 Health lost in a round, not 7.', 'Shelter for a busy round. Nothing between you and a hard one.',
  { f: 'town hold', s: 'spoils shop', from: 'The Duellist', r: 'deck burden', m: 'trigger cost' });
gear('gilt-spurs', 'Gilt Spurs', 'feet', 1, 22, 'boots', 'Knighthood, by the pair, from a man who asked no questions.',
  'You pass for a knight. Knights and champions offer you Terms: to first blood, the fight ends when either side has lost half its Health, and the loser pays 15 coin. Prices in town are a quarter more: they think you can pay.', 'Men of rank treat you as one of them. So do the shopkeepers.',
  { f: 'hold war town', s: 'spoils shop', from: 'The Drunk Knight', r: 'nature keyword', m: 'ender door trade', k: 'knight' });
gear('vagabonds-boots', 'Vagabond’s Boots', 'feet', 1, 18, 'boots', 'Resoled so often that nothing of the first pair is left.',
  'If you took no Wound in a place, a fourth road is offered when you leave it.', 'Leave a place unhurt and the country opens a little wider.',
  { f: 'wild outcast town', s: 'spoils door', r: 'burden road', m: 'road' });
gear('miners-crampons', 'Miner’s Crampons', 'feet', 1, 16, 'boots', 'Iron teeth. The mountain has bigger ones.',
  'Once in each venture, turn a hazard you have just turned face down again and put it under the deck. You can climb what others cannot.', 'One step back from a bad find, and a way up sheer ground.',
  { f: 'under wild', s: 'shop venture', r: 'place', m: 'ward door charge', k: 'climb' });
gear('palmers-sandals', 'Palmer’s Sandals', 'feet', 1, 16, null, 'Seven shrines in them already. The straps are newer than the soles.',
  'The first time in a run you enter each family of place, gain 1 Nerve and heal 4.', 'Rewards new ground: every kind of place pays once.',
  { f: 'holy', s: 'door service quest', r: 'place road', m: 'trigger road', k: 'pilgrim' });

gear('deserters-boots', 'Deserter’s Boots', 'feet', 2, 38, 'boots', 'Very little wear on the toes. A great deal on the heels.',
  'You may yield to any enemy, even one that takes no yield, for half your purse. Each time you do, a Dread joins your deck.', 'There is always a way out. You will not think well of yourself.',
  { f: 'war wild', s: 'spoils boss', from: 'The Starved Deserter', r: 'ending coin', m: 'ender burden cost' });
gear('hare-skin-shoes', 'Hare-Skin Shoes', 'feet', 2, 40, null, 'A hare runs fastest the first hundred paces. Then it is a meal.',
  'You have 2 more Effort in the first round of every fight and 1 less in the second.', 'A furious first round and a winded second.',
  { f: 'wild uncanny', s: 'door venture', r: 'deck', m: 'rule cost' });
gear('the-restless-boots', 'The Restless Boots', 'feet', 3, null, 'boots', 'Cut from the last man of the Black Pilgrimage, on the Way of Ashes. He was still walking.',
  'Five roads are offered, not three: the two extra lie farther off and are one danger higher. Every place loses its last place to go before the way out. They cannot be taken off while you have Nerve left.', 'The whole country lies open to you, and you cannot stay anywhere long.',
  { d: 'late', s: 'boss', from: 'The Black Pilgrimage', r: 'road nerve', m: 'road cost',
    n: 'Legendary. More choice of place and less of each place: fewer doors and services per fight, so it starves a run that lives on shops and feeds one that lives on spoils and quests.' });

// ---- charm
gear('tooth-charm', 'Tooth Charm', 'charm', 0, 7, 'tooth-charm', 'A wolf’s, the seller said. It is a dog’s.',
  'Once in each fight, when a Dread is in your hand, throw it away and draw another card.', 'Something to hold when the fright comes up.',
  { s: 'spoils shop start', r: 'burden', m: 'ward' });
gear('prayer-beads', 'Prayer Beads', 'charm', 0, 7, 'prayer-beads', 'Worn smooth on one side by a thumb that was not yours.',
  'At a shrine, the first thing you ask costs 3 coin less. Once in each place, when you could rest you may pray instead: gain 1 Nerve.', 'Cheaper shrines, and Nerve in place of sleep.',
  { f: 'holy', s: 'shop door spoils', r: 'nerve place', m: 'trade convert' });
gear('grave-candle', 'Grave Candle', 'charm', 0, 6, 'candle', 'Tallow from a churchyard. Burns low and does not gutter.',
  'The Dead deal 2 less to you. It gives a light that lasts for one place, once, and is then a stub.', 'A small comfort against the Dead, and one place’s worth of light.',
  { f: 'ruin under holy', s: 'shop venture', r: 'nature', m: 'ward charge', k: 'light' });
gear('brass-signet', 'Brass Signet', 'charm', 0, 8, 'signet-ring', 'Some merchant’s. It still gets you served ahead of the queue.',
  'What you sell fetches half its price, not a third.', 'Better prices when you sell.',
  { f: 'town', s: 'spoils shop', r: 'coin', m: 'trade' });
gear('bent-penny', 'Bent Penny', 'charm', 0, 6, 'purse', 'Bent for luck by someone who then lost it.',
  'Once in each place, improve one check by a step of odds after you have seen the odds.', 'One nudge of luck in every place.',
  { s: 'spoils unknown start', m: 'ward charge' });
gear('copper-torc', 'Copper Torc', 'charm', 0, 8, 'torc', 'Green on the neck by evening. They follow you anyway.',
  'Each follower’s wages are 1 coin less at every gate.', 'Cheaper company.',
  { f: 'wild war water', s: 'spoils shop', r: 'follower', m: 'trade' });

gear('marked-ring', 'Marked Ring', 'charm', 1, 20, 'rune-ring', 'Three marks. Nobody living reads them the same way.',
  'If you play cards of three different types in a round, you have 1 more Effort next round.', 'Pays you for doing three different things in a round.',
  { f: 'uncanny ruin', s: 'venture shop boss', r: 'type deck', m: 'trigger rule', best: true });
gear('hag-stone', 'Hag-Stone', 'charm', 1, 16, 'amulet', 'A stone with a hole worn through. Look, and regret it.',
  'At the roads, choose one road whose enemy is only hinted: it is shown plainly.', 'See what waits at one gate before you choose.',
  { f: 'wild water uncanny', s: 'door venture', r: 'road', m: 'sight', k: 'witch' });
gear('saints-finger', 'Saint’s Finger', 'charm', 1, 18, 'finger-bone', 'There are eleven of Saint Wystan’s fingers in the See alone. All genuine.',
  'Your first Litany card in each fight counts one Litany as already said. Any shrine will take it for 15 coin or a blessing.', 'Starts your prayers one step along. A shrine will pay for it.',
  { f: 'holy', s: 'door venture spoils', r: 'keyword', m: 'number trade', k: 'holy' });
gear('plague-censer', 'Plague Censer', 'charm', 1, 18, 'censer', 'Rue, wormwood, and whatever else was in the pot.',
  'Adds Swing the Censer to your deck.', 'Smoke that shelters you and sickens them.',
  { f: 'holy outcast town', s: 'spoils shop', from: 'The Plague Cart', r: 'nature type', m: 'card',
    cards: [card('g_censer', 'Swing the Censer', 'trick', 1, 1, 'Gain 5 Guard. The enemy gains 2 Hex. A Bodiless enemy loses 6 Health as well.', 'Gain 5 Guard. The enemy gains 2 Hex. A Bodiless enemy loses 6 Health as well. Costs 0 if you have played a curse this round.', { s: 'hex', k: 'bodiless' })] });
gear('death-mask', 'Death Mask', 'charm', 1, 20, 'death-mask', 'Wax, taken from a better face than yours.',
  'Once in each place, take an option that a trait, a scar or a reputation of yours has closed.', 'For one moment in each place, you are somebody else.',
  { f: 'town ruin holy', s: 'shop venture', r: 'attr place', m: 'door charge', k: 'hidden' });
gear('knucklebone-charm', 'Knucklebone Charm', 'charm', 1, 16, 'finger-bone', 'A gambler’s. He is not using it.',
  'Whenever one of your cards turns on an even chance, try it twice and take the better. In a wager, once in each place, you may take your stake back after the first throw.', 'Luck leans your way, in the fight and at the table.',
  { f: 'outcast town', s: 'spoils door', r: 'deck', m: 'ward', n: 'Reads chance cards: The Foundling, The Fool, Give Fire.' });
gear('reavers-torc', 'Reaver’s Torc', 'charm', 1, 20, 'torc', 'Twisted silver. Every strand was somebody’s.',
  'When an enemy breaks, you gain 2 Nerve, not 1, and 4 more coin. Enemies who Serve a lord know the work and will not accept your yield.', 'Breaking an enemy pays twice. The law will not let you walk away.',
  { f: 'water war wild', s: 'spoils boss', from: 'The Reavers', r: 'ending nature nerve', m: 'ender cost' });
gear('moneylenders-ring', 'Moneylender’s Ring', 'charm', 1, 18, 'signet-ring', 'It opens purses. Not all of them willingly.',
  'When you draw a Debt, you may pay 4 coin: the Debt is out of this fight and you draw another card.', 'Coin makes your debts stay quiet for a fight.',
  { f: 'town', s: 'spoils shop', from: 'The Creditor', r: 'burden coin', m: 'convert burden' });
gear('shepherds-bell', 'Shepherd’s Bell', 'charm', 1, 16, 'bell', 'They come when it rings. They always have.',
  'At the start of every fight, one companion card of your choice is in your first hand.', 'Your follower is there when the fight opens.',
  { f: 'wild holy', s: 'door shop', r: 'follower type', m: 'rule' });
gear('rosary-of-knots', 'Rosary of Knots', 'charm', 1, 18, 'prayer-beads', 'One knot for each time you did not run.',
  'Each time you spend Nerve, tie a knot. At 5 knots, lift one burden of your choice from your deck and untie them all.', 'Every Nerve you spend works toward shedding a burden.',
  { f: 'holy outcast', s: 'door service', r: 'nerve burden', m: 'grow burden' });

gear('widows-ring', 'Widow’s Ring', 'charm', 2, 38, 'signet-ring', 'Too small for your finger. It goes on anyway.',
  'While 3 or more Wounds are in your deck you have 1 more Effort every round. It will not come off while you carry any Wound.', 'The more hurt you carry, the harder you fight. It likes you hurt.',
  { f: 'war outcast ruin', s: 'door boss', r: 'burden', m: 'rule cost' });
gear('hand-of-glory', 'Hand of Glory', 'charm', 2, 42, 'candle', 'A hanged man’s hand, pickled, with a candle of his own fat.',
  'Once in a fight, light it: the enemy is Stalled and does nothing this round. No use on the Dead, the Bodiless or the Mindless. Shrines are closed to you while you carry it.', 'Stops a living enemy for one round. No holy house will have you.',
  { f: 'outcast uncanny war', d: 'mid', s: 'door venture', r: 'keyword nature place', m: 'trigger cost', k: 'witch thief' });
gear('saints-reliquary', 'Saint’s Reliquary', 'charm', 2, 40, 'reliquary', 'Silver-gilt, with a window. Whatever is behind it has gone brown.',
  'After any fight you end without killing (the enemy broke or yielded), heal 5. Every holy place asks for it at the gate: refuse, and its services are closed to you for the stay.', 'Mercy heals you. Every shrine thinks it belongs on their altar.',
  { f: 'holy ruin', d: 'mid', s: 'venture boss quest', r: 'ending place', m: 'ender convert hunted', k: 'holy' });
gear('torc-of-the-ring-giver', 'Torc of the Ring-Giver', 'charm', 3, 80, 'torc', 'Jarl Beorn gave rings while he had them. This is what he kept for himself.',
  'You may keep 1 more follower. At each gate every follower expects a gift of 3 coin beyond wages; one who gets none plays their cards at 1 more Effort for the stay.', 'A larger company, and a company that expects to be kept.',
  { f: 'war water hold', d: 'mid', s: 'boss', from: 'The Jarl and His Hearth-Men', r: 'follower coin', m: 'rule trade cost' });
gear('night-mothers-tooth', 'The Night Mother’s Tooth', 'charm', 2, 38, 'tooth-charm', 'She has others.',
  'You may pay for any curse card with 3 Health in place of its Effort. Health paid this way counts toward a Wound like any other loss.', 'Curse as often as you can bleed for it, and mind the bleeding.',
  { f: 'uncanny outcast', d: 'mid', s: 'boss door', from: 'The Hedge-Witch', r: 'type body burden', m: 'convert rule cost', k: 'witch' });
gear('lodestone', 'Lodestone', 'charm', 2, 42, 'amulet', 'It points at what you want. It also points at what wants you.',
  'Name one card in your deck: it is in your first hand of every fight. The stone chooses too: if you carry any burden, one is in your first hand with it.', 'The card you choose opens every fight. So does one you would not have chosen.',
  { f: 'under uncanny water', s: 'venture door', r: 'deck burden', m: 'rule cost', best: true });
gear('straw-crown', 'Straw Crown', 'charm', 2, 38, 'crown', 'The harvest king wears it for a day. Then the harvest is brought in.',
  'Your Presence counts 2 higher. At the gates of town and hold places the enemy is one level higher: somebody always wants to be the one who knocked it off.', 'People follow a crown, even this one. People also aim at it.',
  { f: 'town outcast wild', s: 'door unknown', r: 'attr place', m: 'number hunted' });
gear('the-face-glass', 'The Face-Glass', 'charm', 4, null, null, 'It carried a glass out of the Sedge Levels, to practise. Thorness thought it vain.',
  'Every round, a copy of the move the enemy shows is a card in your hand: it costs 1 Effort and does to the enemy what the move would do to you. Your Presence counts as 0.', 'Whatever they mean to do to you, you may do to them first. Nobody is sure any longer who you are.',
  { d: 'late', s: 'boss', from: 'The One Who Wears Your Face', r: 'intent attr', m: 'rule card cost', best: true,
    n: 'Mythic. The stronger the enemy, the better the mirror, so it scales with depth by itself. Presence 0 means one follower at most, no Fear bonus, and weak companions: it is a solitary item.' });

// ---- pack. A tool takes the slot; goods are a stock that rides with it.
gear('sextons-shovel', 'Sexton’s Shovel', 'pack', 0, 7, 'shovel', 'It has put more men in the ground than any sword here.',
  'You can dig. Adds Flat of the Spade to your deck.', 'Digs where digging pays, and serves in a pinch.',
  { f: 'ruin holy under', s: 'shop spoils', from: 'The Resurrection Men', m: 'card door', k: 'dig',
    cards: [card('g_spade', 'Flat of the Spade', 'attack', 0, 1, 'Deal 5 and gain 3 Guard.', 'Deal 5 and gain 5 Guard. If the enemy is one of the Dead, it does not act on its Bleed or Guard this round: it is put back down.', { s: 'atk' })] });
gear('crowbar', 'Crowbar', 'pack', 0, 7, 'crowbar', 'The rich man’s lock and the poor man’s key.',
  'You can break a thing open. Adds Pry to your deck.', 'Opens what is shut, including a guard.',
  { f: 'town under ruin', s: 'shop spoils', m: 'card door', k: 'force',
    cards: [card('g_pry', 'Pry', 'trick', 0, 1, 'The enemy loses all its Guard. Deal 5.', 'The enemy loses all its Guard and 2 Armour for the fight. Deal 5.', { s: 'atk', k: 'armour' })] });
gear('decoy-purse', 'Decoy Purse', 'pack', 0, 8, 'purse', 'Eight coppers, a lead slug, and a prayer.',
  'Once: when you yield, or are robbed, or pay a levy to men who did not ask politely, they take the decoy and nothing more. Refill it at any shop for 8 coin.', 'The next man who takes your purse takes the wrong one.',
  { f: 'town outcast wild', s: 'shop', r: 'coin ending', m: 'ward charge' });
gear('bundle-of-torches', 'Bundle of Torches', 'pack', 0, 6, 'torch', 'Pitch and rag. The dark is patient; these are not.',
  'Goods, 3. Burn one on entering a place for a light that lasts the whole stay. In under and ruin places, a lit place hides nothing: every unknown step is shown as what it is.', 'Light for a place at a time. In the dark places it shows you what is waiting.',
  { f: 'under ruin', s: 'shop', r: 'place', m: 'sight charge door', k: 'light fire', goods: 3 });
gear('poppy-milk', 'Poppy Milk', 'pack', 0, 9, 'flask', 'It does not mend anything. You stop minding.',
  'Goods, 2. Each is a card in your deck.', 'Silences a hurt for one fight. Slow afterwards.',
  { f: 'town outcast holy', s: 'shop service', r: 'burden', m: 'card burden charge', goods: 2,
    cards: [card('g_poppy', 'Poppy Milk', 'trick', 0, 0, 'Used up. Every Wound and Dread in your hand is out of this fight. Draw 2 cards. Next round you draw 1 fewer.', 'Used up. Every Wound and Dread in your hand is out of this fight. Draw 2 cards.', {})] });
gear('travel-bread', 'Travel Bread', 'pack', 0, 6, null, 'Twice baked. You could shoe a horse with it.',
  'Goods, 4. Eat one between any two steps: heal 4. One loaf settles one follower’s wages at a gate.', 'Small healing on the move, or a meal in place of pay.',
  { s: 'shop start', r: 'follower', m: 'convert charge', goods: 4 });

gear('grapnel', 'Grapnel', 'pack', 1, 20, 'grapnel', 'Three hooks and forty feet of somebody’s bell-rope.',
  'You can climb. Once in each place, at three doors, spend 1 Nerve to take a second door before the others close.', 'Two doors where others get one, for a little Nerve.',
  { s: 'shop spoils venture', r: 'nerve', m: 'door convert', k: 'climb', best: true });
gear('gaolers-keys', 'Gaoler’s Keys', 'pack', 1, 18, 'key', 'Forty keys. Thirty-nine of them are to remind you which one matters.',
  'You can open a lock. Irons cannot hold you: discard an Irons card when you draw it and draw another. Where someone is held, you may let them out.', 'Opens locks, your own included.',
  { f: 'hold town under', s: 'spoils boss', from: 'The Thief-Taker', r: 'burden', m: 'ward door', k: 'lock' });
gear('hemlock-vial', 'Hemlock Vial', 'pack', 1, 16, 'poison', 'Looks like parsley. That is most of its history.',
  'Goods, 2. At any step where food or drink is served, spend one: the next enemy you fight in this place starts with 8 Hex. A Foul deed: every Oath in your deck is broken.', 'Wins a fight at the table before it starts. No sworn man does this.',
  { f: 'town hold outcast', s: 'shop door', r: 'keyword place', m: 'trigger charge cost', k: 'poison', goods: 2 });
gear('field-surgeons-roll', 'Field Surgeon’s Roll', 'pack', 1, 18, 'salve-jar', 'Saw, probe, needle, gag. In that order of use.',
  'When a fight has Wounded you, you may pay 4 Health after it: the Wound never joins your deck. You can dress a wound for others.', 'Trade Health now for a cleaner deck later.',
  { f: 'war town', s: 'shop spoils', r: 'burden body', m: 'convert burden', k: 'healer' });
gear('prisoners-chain', 'Prisoner’s Chain', 'pack', 1, 16, 'rope-and-irons', 'Ten feet of it. He walks at the far end, thinking of his family.',
  'When an enemy breaks, you may take him along: The Prisoner joins your deck. At the next town or hold he is ransomed for 12 coin and twice his level. If you lose a fight or yield while you hold him, he is gone.', 'A broken enemy is worth more alive, if you can get him to market.',
  { f: 'war hold wild', s: 'shop spoils', from: 'The Thief-Taker', r: 'ending place', m: 'ender burden road',
    cards: [card('g_prisoner', 'The Prisoner', 'burden', 3, 1, 'A dead card while it sits in your hand. Pay 1 Effort to push him in front of you: gain 6 Guard. A Foul deed.', 'A dead card while it sits in your hand. Push him in front of you for no Effort: gain 6 Guard. A Foul deed.', { k: 'foul', n: 'A burden with a use nobody should be proud of.' })] });
gear('blank-writs', 'Blank Writs', 'pack', 1, 20, 'deed', 'Sealed and signed. The middle is left to the bearer’s conscience.',
  'Goods, 2. Spend one at a gate: the law of the place does not bind you until you have taken your first step past the gate fight.', 'One step inside a place before its law notices you.',
  { f: 'town hold', s: 'shop door', r: 'law', m: 'law charge', k: 'writ', goods: 2 });
gear('tally-sticks', 'Tally Sticks', 'pack', 1, 14, null, 'A notch for what you owe. They keep the other half.',
  'Once in each place, take something priced at 15 coin or less without paying: a Debt joins your deck.', 'Buy now. The reckoning goes in your deck.',
  { f: 'town outcast', s: 'shop service', r: 'coin burden', m: 'convert burden trade', k: 'read' });
gear('pilgrims-scrip', 'Pilgrim’s Scrip', 'pack', 1, 16, 'purse', 'Custom says no robber may open an alms-bag. Custom is sometimes observed.',
  'Holds up to 20 coin apart from your purse. It is not counted by any levy and not lost when you yield. It can be spent only at holy places, and on wages.', 'A second purse nobody may touch, and you may barely touch either.',
  { f: 'holy', s: 'door shop', r: 'coin law place', m: 'ward law', k: 'pilgrim' });
gear('witch-bottle', 'Witch-Bottle', 'pack', 1, 18, 'potion', 'Pins, hair, and room for what you would rather not keep.',
  'The next 3 burdens that would join your deck go into the bottle instead. Full, it becomes The Stopped Bottle, a card in your deck, until it is thrown or a hedge-witch empties it for 10 coin.', 'Catches the next few burdens. Then it has to go somewhere.',
  { f: 'uncanny outcast wild', s: 'door service', r: 'burden', m: 'ward burden charge', k: 'witch',
    cards: [card('g_bottle', 'The Stopped Bottle', 'trick', 1, 1, 'Used up. The enemy gains 9 Hex. It is in your deck only once the bottle is full.', 'Used up. The enemy gains 9 Hex, and its next attack loses 6.', { s: 'hex', k: 'usedup' })] });
gear('pot-of-quicklime', 'Pot of Quicklime', 'pack', 1, 16, null, 'For mortar, for graves, and for one other thing.',
  'Goods, 2. Each is a card in your deck.', 'Blinds an enemy for a round or two. Nobody calls it fair.',
  { f: 'war town under', s: 'shop spoils', r: 'intent keyword', m: 'card charge', goods: 2,
    cards: [card('g_quicklime', 'Quicklime', 'trick', 1, 1, 'Foul. Used up. The enemy’s attacks lose 6 this round and next. The Dead and the Bodiless have no eyes to burn.', 'Foul. Used up. The enemy’s attacks lose 6 this round and next, and it cannot wind up next round.', { k: 'foul' })] });

gear('the-thirteenth-key', 'The Thirteenth Key', 'pack', 3, 85, 'key', 'Twelve aldermen hold twelve keys to the strong-room at Lychbridge. This is not one of them.',
  'Once in each place, at three doors, a fourth stands open: it is drawn from a later depth than this one and carries no hint. Take it, and the boss of this place is one level higher.', 'A door that should not be there, with no word of what is behind it.',
  { f: 'ruin under uncanny hold', d: 'mid', s: 'boss quest', r: 'place', m: 'door cost', k: 'lock', q: 'the-collector', best: true });
gear('war-horn', 'War Horn', 'pack', 2, 40, 'hunting-horn', 'It says one thing, and says it to everybody.',
  'Once in each place, sound it at the gate: the boss comes to the gate, and you fight both together as a band of two. Win, and there is no fight at the way out and both pay spoils.', 'Call the whole place out at once and have the rest of it in peace.',
  { f: 'war hold wild', d: 'mid', s: 'boss spoils', r: 'place', m: 'road cost', k: 'noise',
    n: 'Merges two fights into one hard one at full strength. The stay keeps its length; the worst of it moves to the front.' });
gear('relic-thiefs-sack', 'Relic-Thief’s Sack', 'pack', 2, 38, 'purse', 'Lined with lead, in case what is inside objects.',
  'Once in each place, at a shop or a service, take one thing without paying. A Foul deed: every Oath in your deck is broken, and the boss of this place is one level higher, for word travels.', 'Anything on the counter, for nothing. Word gets to the way out before you do.',
  { f: 'town holy ruin', d: 'mid', s: 'spoils door', r: 'keyword place', m: 'trade cost', k: 'thief hidden' });
gear('boundary-chain', 'Boundary Chain', 'pack', 3, 80, null, 'Forty links. Stone Abbey measured the Widow Glebe with it, and came out three farms ahead.',
  'At the roads, exchange the laws of two of the places on offer before you choose. Three uses, a link for each.', 'Move a law from one place to another before you walk in.',
  { f: 'town hold wild', d: 'mid', s: 'boss quest', r: 'law road', m: 'law charge', k: 'read', q: 'knows-the-law', best: true });

// ======================================================================================================================
// RELICS
// relic(id, name, tier, twist, art, line, text, cost, hint, o). `text` is what it gives; `cost` is why it is not free.
// ======================================================================================================================

// ---- heavy
relic('field-anvil', 'Field Anvil', 2, 'heavy', null, 'A hundredweight of iron, and the one honest thing you own.',
  'Once in each place, at any step where you could rest, work instead: upgrade one card in your deck.',
  'Heavy. The work takes the rest: you heal nothing at that step.', 'Better cards in place of sleep. It weighs what it weighs.',
  { f: 'war town hold', d: 'mid', s: 'boss shop', r: 'deck', m: 'deckwork convert cost', n: 'An upgrade a place is the strongest steady engine in the list. It is paid for in healing and in the carrying.' });
relic('strongbox', 'Strongbox', 0, 'heavy', 'purse', 'Iron bands, two locks, and nothing of yours has ever been safer.',
  'Coin in the box is not lost when you yield, and is not taken by robbery.',
  'Heavy. A levy still counts it: the law can read a strongbox as well as anyone.', 'Keeps your coin through a defeat.',
  { f: 'town hold', s: 'shop spoils', r: 'coin ending', m: 'ward cost' });
relic('abbey-cask', 'Abbey Cask', 0, 'heavy', 'flask', 'The brothers brewed it strong so that God might be nearer.',
  'Eight measures. Broach it at a gate: every follower’s wages are settled for that place. Or drink alone: gain 1 Nerve.',
  'Heavy until it is empty. Then it is a barrel.', 'Pays your people in ale, or steadies you.',
  { f: 'holy town', s: 'door shop', r: 'follower nerve', m: 'trade convert charge cost' });
relic('altar-stone', 'Altar Stone', 2, 'heavy', null, 'A slab the width of two hands, with five crosses cut in it.',
  'Set it down at any place to go, in place of what the step offered: that step is a shrine, with a shrine’s services at a shrine’s prices.',
  'Heavy. Holy places take 10 coin at the gate from anyone carrying an altar without a bishop’s leave.', 'A shrine wherever you need one. The church would like a word.',
  { f: 'holy ruin', d: 'mid', s: 'venture boss', r: 'place', m: 'door road cost', k: 'holy' });
relic('parish-bell', 'Parish Bell', 1, 'heavy', 'bell', 'Cast to be heard in four villages. Three of them are gone.',
  'Once in each place, ring it before a fight: one of the Dead or the Bodiless starts 10 Health down. The living are only warned: they start with 5 Guard.',
  'Heavy. Whatever you ring it for, everything in the place has heard.', 'Breaks the unquiet before the fight begins. Warns everyone else.',
  { f: 'holy ruin uncanny', s: 'venture door', r: 'nature', m: 'trigger cost', k: 'noise holy' });
relic('boundary-stone', 'Boundary Stone', 1, 'heavy', null, 'Where it stands, the old lord’s word still runs. So you keep moving it.',
  'When you leave a place you may carry its law one step on: the fight at the next gate is fought under the old law, not the new.',
  'Heavy. You must decide at the way out, before the next place’s law is fully known.', 'Take a law you liked one fight farther.',
  { f: 'wild hold town', s: 'door venture', r: 'law', m: 'law cost', best: true });
relic('fathers-coffin', 'Father’s Coffin', 2, 'heavy', null, 'Elm, tarred at the seams. He asked for one thing.',
  'He is watching: gain 1 Nerve at every gate, and Guilt cannot join your deck.',
  'Heavy, and no follower will carry it for you. The Resurrection Men know what a sealed coffin is worth: they bar a road at every fourth gate.', 'A weight that steadies you. Others have plans for it.',
  { f: 'town outcast war', s: 'start', r: 'nerve burden follower', m: 'convert ward hunted cost', q: 'bones-home' });
relic('painted-saint', 'Painted Saint', 1, 'heavy', null, 'Lime-wood, life-size, with a face somebody loved.',
  'The first Wound you would take in each place goes into her instead. Three Wounds and she splits: firewood.',
  'Heavy. A shrine will give a blessing for her whole, and nothing for her cracked.', 'She takes your first Wound in each place, three times.',
  { f: 'holy ruin', s: 'venture door', r: 'burden', m: 'ward charge cost', k: 'holy' });
relic('keg-of-lamp-oil', 'Keg of Lamp Oil', 1, 'heavy', 'flask', 'It wants to be a fire. Everything does, underneath.',
  'Three measures. At three doors, burn one door: it is gone for good and another is drawn in its place. Or pour one before a boss who stands on timber or thatch: it starts 10 Health down.',
  'Heavy. A door burned stays burned: if this kind of place is met again, that door is not in it.', 'Burn a choice you do not want and see what replaces it.',
  { f: 'town under hold', s: 'shop spoils', r: 'place', m: 'door charge cost', k: 'fire' });
relic('chest-of-books', 'Chest of Books', 1, 'heavy', 'chained-book', 'Chained shut. Somebody thought they were worth stealing.',
  'Each time you rest, read. After three rests you have learned something: take one of two training boons. Then the chest is empty of use, and a scribe gives 20 coin for it.',
  'Heavy for as long as it takes you to rest three times.', 'Carry it long enough and it teaches you something.',
  { f: 'holy town ruin', s: 'venture door', r: 'attr', m: 'grow cost', k: 'read' });
relic('dead-lords-banner', 'Dead Lord’s Banner', 3, 'heavy', null, 'Earl Leofric’s raven, lost at Sable Lea. His men will follow it. So will the men who killed him.',
  'Your companion cards deal 2 more and block 2 more, and you may keep 1 more follower.',
  'Heavy unless a follower bears it. Enemies who Serve a lord are one level higher everywhere: one side or the other, they all know whose it was.', 'A banner to gather people under, and a mark for every liveried man.',
  { f: 'war hold ruin', d: 'mid', s: 'boss', from: 'The Last Lord', r: 'follower nature', m: 'number rule hunted cost' });
relic('seed-corn', 'Seed-Corn', 1, 'heavy', null, 'Next year, in a sack. Everyone you pass does the same sum.',
  'Sell it in any town for 12 coin, and 4 more for every place you have carried it, up to 60. Or eat it: heal 10, and it is gone.',
  'Heavy. From mid depth on, starving men bar the gate wherever you carry it into outcast or war places.', 'Worth more the farther you carry it, to you and to everyone watching.',
  { f: 'town wild', d: 'early', s: 'door spoils', r: 'road place', m: 'grow trade cost' });
relic('handcart', 'Handcart', 0, 'heavy', null, 'One wheel squeals. You will know the note in your sleep.',
  'The cart carries two heavy things for you.',
  'It is not heavy itself, but it does not go everywhere: under places are closed to you while you push it, a crossing costs 5 coin more, and if you yield, the cart and all that is on it stays behind.', 'Lets you carry what you could not. Closes the narrow roads.',
  { f: 'town war', s: 'shop', r: 'road gear', m: 'rule road cost', k: 'bearer', heavy: false });
relic('rams-head', 'The Ram’s Head', 1, 'heavy', null, 'The iron end of a battering ram. The rest was somebody’s roof-tree.',
  'You can break anything open. At the gate of a hold or a ruin, the enemy starts with no Guard and cannot gain any in the first round.',
  'Heavy. It takes two to swing: without a follower it is only a key for doors.', 'Opens gates the hard way.',
  { f: 'war hold ruin', s: 'spoils door', r: 'place follower', m: 'trigger door cost', k: 'force noise' });

// ---- wanted
relic('saints-tongue', 'The Saint’s Tongue', 3, 'wanted', 'reliquary', 'Saint Orran’s, who brought the faith on foot. It has not corrupted, and now and then it speaks.',
  'In any deal your Presence counts 2 higher. Once in each place it will name what an unknown step truly is.',
  'Wanted by the cathedral. At every holy place the enemy at the gate is one level higher and has come for the tongue; lose to them and it is gone.', 'It speaks for you and tells you true. The church is hunting it.',
  { f: 'holy ruin', d: 'mid', s: 'venture boss', r: 'attr place', m: 'sight number hunted', k: 'holy speaker' });
relic('tax-roll', 'The Tax Roll', 1, 'wanted', 'chained-book', 'Every hearth in the Vale of Stagbridge, and what each can be made to bear.',
  'At the gate of any town you may collect: gain 12 coin, and prices in that town are a quarter more for you.',
  'Wanted by the Tax Farmer. After your third collection he comes for it himself, as the boss of the next town or hold.', 'Coin at every town gate, until the man it belongs to finds you.',
  { f: 'town hold', s: 'spoils boss', from: 'The Tax Farmer', r: 'place coin', m: 'trade hunted grow', k: 'read lawman' });
relic('thief-takers-book', 'Thief-Taker’s Book', 1, 'wanted', 'chained-book', 'Ulfric’s: names, marks, and what each of three courts will pay. Yours may be in it.',
  'Any footpad, cutpurse, poacher, deserter or outlaw you break and do not kill is worth 8 coin at the next town or hold.',
  'Wanted by everyone in it. In outcast places every enemy is one level higher while you carry it.', 'Pays you for bringing thieves in alive. Thieves take that personally.',
  { f: 'town hold', s: 'boss', from: 'The Thief-Taker', r: 'ending place nature', m: 'ender trade hunted', k: 'lawman read' });
relic('a-ladys-letters', 'A Lady’s Letters', 0, 'wanted', 'deed', 'Tied with a ribbon. Warm reading, for a cold house.',
  'One use. Sell them to her husband at a hold for 30 coin, give them back to her in a town for 15 coin and a favour, or burn them at a shrine and lift one Guilt or Shame.',
  'Wanted by both of them. At every hold gate you are searched and they are found, unless they are hidden.', 'Three people would pay for these, each for a different reason.',
  { f: 'town hold', s: 'spoils door unknown', r: 'place burden', m: 'trade burden charge', k: 'writ' });
relic('abbots-seal-matrix', 'The Abbot’s Seal Matrix', 2, 'wanted', 'forged-seal', 'Grim Priory’s seal, bronze, the size of a plum. It has forgiven more men than the Prior.',
  'At any step where you could rest, you may seal an indulgence in place of resting: sell it at the next town for 10 coin, or keep it and spend it to lift a Guilt or a Shame.',
  'Wanted by the abbey. If it is seen at a holy place, that place’s services are closed to you and its boss is one level higher.', 'Forgiveness by the sheet, for sale or for yourself. The abbey has noticed the trade.',
  { f: 'holy town', d: 'mid', s: 'boss door', from: 'The Flayed Prior', r: 'burden place', m: 'convert burden hunted', k: 'writ holy' });
relic('pretenders-head', 'The Pretender’s Head', 2, 'wanted', null, 'Somebody who claimed High Hall, in a sack, in salt. Two courts will pay to be sure.',
  'Carry it to a hold at late depth: 70 coin, and the reputation King’s Man.',
  'Wanted by the other half. Every band you fight has one more man, and a Dread joins your deck at every third gate.', 'A fortune at the far end of a long road, and company all the way.',
  { f: 'war hold', d: 'mid', s: 'boss unknown', r: 'road nature', m: 'road hunted burden', q: null });
relic('stolen-chalice', 'Stolen Chalice', 0, 'wanted', 'reliquary', 'Silver. It tastes of whatever you deserve.',
  'Whenever you rest, drink from it: heal 4 more. A fence gives 25 coin for it; a shrine gives a blessing for its return.',
  'Wanted by the parish it came from. Every third time you drink, a Guilt joins your deck.', 'Better rest, on stolen silver.',
  { f: 'holy town outcast', s: 'spoils door', from: 'The Resurrection Men', r: 'burden', m: 'number burden trade', k: 'holy' });
relic('witchfinders-list', 'The Witchfinder’s List', 1, 'wanted', 'deed', 'Oslac’s forty names for next year. Some of them have even done something.',
  'Any hedge-witch, herb-wife or cunning man will do one service for nothing to be struck off it. Or give a name to a lawman at a gate: the levy there is waived, and a Guilt joins your deck.',
  'Wanted by the Witchfinder. He bars the road at the first uncanny or outcast place after you strike a third name.', 'A list people will pay to be off, and one man will kill to get back.',
  { f: 'uncanny outcast town', s: 'spoils boss', from: 'The Witchfinder', r: 'law burden place', m: 'trade law hunted', k: 'read lawman' });
relic('companys-pay-chest', 'The Company’s Pay Chest', 2, 'wanted', 'purse', 'Three months’ pay for the Free Company at Ironwall. They are counting the days too.',
  'It holds 80 coin. Take what you like, when you like.',
  'Wanted by the Free Company, and heavy. For every 20 coin taken, the next band you meet in a war or hold place has one more man. Carry what is left to the Captain and he calls it square.', 'A great deal of money that two hundred armed men consider theirs.',
  { f: 'war hold', d: 'mid', s: 'venture unknown', r: 'coin nature place', m: 'trade hunted grow', heavy: true });
relic('map-of-the-old-road', 'Map of the Old Road', 1, 'wanted', 'deed', 'Drawn when the milestones still had numbers on them.',
  'At the roads, a fourth road is always offered, and it is always a ruin.',
  'Wanted by the Resurrection Men, who follow you in: every venture in a ruin holds one more Watch.', 'Always a way to the ruins. You will not be the only one digging.',
  { f: 'ruin under', s: 'venture door', r: 'road place', m: 'road hunted', k: 'read' });
relic('bishops-crozier', 'The Bishop’s Crozier', 2, 'wanted', 'pilgrim-staff', 'A shepherd’s crook, in ivory and gilt. The sheep can tell the difference.',
  'In holy places you are obeyed: services cost half and the law’s levy is waived.',
  'Wanted by the Bishop. Outside holy ground it is a stolen stick: in towns, enemies who Serve a lord are one level higher.', 'Holy ground is yours to command. Everywhere else it is evidence.',
  { f: 'holy', d: 'mid', s: 'boss', from: 'The Deacon and His Choir', r: 'place law nature', m: 'trade law hunted', k: 'holy' });
relic('unsigned-pardon', 'Unsigned Pardon', 1, 'wanted', 'deed', 'King Oswin’s mercy, sold blank at Stagbridge, with a gap where the sinner goes.',
  'One use. Write your own name: lose one reputation or brand of your choice. Write a follower’s: the thing they would leave you over no longer applies. Or sell it to any outlaw for 30 coin.',
  'Wanted by anyone who knows you have it. Until it is used, lose a fight or yield and it is taken first.', 'One clean slate, for you or somebody else.',
  { f: 'town hold outcast', s: 'boss door quest', r: 'follower attr', m: 'door trade charge', k: 'writ' });
relic('counting-house-ledger', 'Counting-House Ledger', 1, 'wanted', 'chained-book', 'Who owes whom. It is the most dangerous book in the town.',
  'At each town gate, call in a stranger’s debt: gain 8 coin. Once in every three places, strike out a line of your own: remove one Debt from your deck.',
  'Wanted by the Creditor. Each line struck brings his men one place nearer; at three they bar a gate.', 'Other men’s debts pay you. Your own can be made to vanish, for a while.',
  { f: 'town', s: 'boss spoils', from: 'The Creditor', r: 'burden coin place', m: 'trade burden hunted', k: 'read' });
relic('bundle-of-indulgences', 'Bundle of Indulgences', 0, 'wanted', 'deed', 'Forty days off Purgatory, each. Buy five and loiter.',
  'Six slips. Spend one to lift a Guilt or a Shame, or to settle a follower who has just watched you do the thing they will not watch. Pilgrims give 4 coin a slip.',
  'Wanted by the Road Preacher, who calls it theft from God: while you hold any, he is the enemy at the gate of every pilgrim road.', 'Small forgiveness, by the sheet.',
  { f: 'holy town', s: 'spoils shop door', r: 'burden follower', m: 'burden charge hunted', k: 'writ' });
relic('the-regents-signet', 'The Regent’s Signet', 3, 'wanted', 'signet-ring', 'Whoever wears it signs for the boy king. Wynflaed is asking where it went.',
  'In town and hold places nothing has a price: every shop and service is yours for the showing of the ring.',
  'Each thing taken adds 1 to the Reckoning, which you can see. At 4, and at every 3 after, the Thief-Taker bars your next gate, a level higher each time. He cannot be bought, and he does not stop.', 'Everything in the realm, free, on the Regent’s account. The account is being kept.',
  { f: 'town hold', d: 'late', s: 'boss', from: 'The Lord’s Champion', r: 'coin place', m: 'trade hunted grow cost', k: 'writ lawman', best: true,
    n: 'Legendary. Coin stops mattering in two families of place, so the run is steered toward them, and every free thing is a visible step toward a fight that keeps getting worse.' });

// ---- cursed
relic('poppet', 'Poppet', 1, 'cursed', null, 'Rag, wax, and a lock of hair you do not remember losing.',
  'The next 3 Wounds you would take go into the doll.',
  'Cursed. When it holds 3, the next Wound opens it: all 4 join your deck at once. A hedge-witch will unpick it, empty, for 12 coin.', 'Takes your Wounds for you. Keeps count.',
  { f: 'uncanny outcast', s: 'door service', r: 'burden', m: 'ward burden charge', k: 'witch' });
relic('weeping-icon', 'Weeping Icon', 1, 'cursed', null, 'She weeps for what is coming. She is never wrong and never specific.',
  'At the roads, the icon weeps toward the place whose boss is the strongest of those offered.',
  'Cursed. Walk into the place she wept for and a Dread joins your deck at its gate: you were told.', 'Warns you which road ends worst. Punishes you for not listening.',
  { f: 'holy ruin', s: 'venture door', r: 'road burden', m: 'sight burden', k: 'holy' });
relic('drowned-bell', 'The Drowned Bell', 2, 'cursed', 'bell', 'It rang for forty years under the water, for nobody.',
  'Once in a fight, ring it: all Guard is lost, yours and the enemy’s, and neither of you can gain Guard for the rest of the round.',
  'Cursed. In water places the drowned hear it: the next enemy there is one level higher.', 'Strips every shelter from both sides for a round.',
  { f: 'water ruin', d: 'mid', s: 'venture boss', from: 'The Drowned Man', r: 'type place', m: 'rule hunted', k: 'noise' });
relic('thirteenth-coin', 'The Thirteenth Coin', 0, 'cursed', 'purse', 'Twelve were paid over. This one came back.',
  'Spend it on any price of 13 coin or less. It is in your purse again at the next gate.',
  'Cursed. Each time it comes back, an Evil Luck joins your deck. It cannot be given, lost, or left behind.', 'A coin you can spend again and again. It minds being spent.',
  { s: 'unknown door spoils', r: 'coin burden', m: 'trade burden cost' });
relic('empty-collar', 'Empty Collar', 0, 'cursed', null, 'Good leather, a brass tag, no dog. Something keeps to heel all the same.',
  'While you have no follower, you start every fight with 4 Guard.',
  'Cursed. It does not care for company: while you carry it, every companion card costs 1 more in the first round.', 'Something guards you when you walk alone.',
  { f: 'wild ruin uncanny', s: 'unknown venture', r: 'follower', m: 'number cost' });
relic('laughing-skull', 'Laughing Skull', 1, 'cursed', null, 'It knows. It thinks it is funny that you do not.',
  'Once in each place, ask it about one door: the hint is replaced by exactly what is behind it.',
  'Cursed. It laughs at the answer: a Doubt joins your deck for the next fight.', 'The truth about one door. It enjoys telling you.',
  { f: 'ruin under uncanny', s: 'venture door', r: 'place', m: 'sight burden' });
relic('bloodstone', 'Bloodstone', 2, 'cursed', 'amulet', 'Dark, with red in it. More red than last week.',
  'It takes a mark for each enemy you kill. Your attacks deal 1 more for every 3 marks, up to 5 more.',
  'Cursed. Leave a place having killed nobody and it drinks from you: lose 1 Health for every 2 marks. Ransoms and mercies starve it.', 'Grows with every kill. Goes hungry when you are kind.',
  { f: 'war uncanny ruin', s: 'boss venture', r: 'ending', m: 'grow number cost' });
relic('unlucky-horseshoe', 'Unlucky Horseshoe', 0, 'cursed', null, 'Hung points down. The luck ran out, and it had to go somewhere.',
  'When an enemy shows a two-faced move, you choose which face it makes. Its even chances fall your way.',
  'Cursed. The luck is theirs you are spending, and yours pays for it: every check you make is a step of odds worse.', 'The enemy’s luck becomes yours. Your own goes elsewhere.',
  { f: 'wild town', s: 'unknown spoils', r: 'intent keyword', m: 'rule cost' });
relic('sin-eaters-bowl', 'Sin-Eater’s Bowl', 1, 'cursed', null, 'Bread and salt off a dead man’s chest. Somebody has to.',
  'Your Guilt and Shame cards may be played for 1 Effort: the enemy gains 5 Hex. At any town or outcast gate you may eat a stranger’s sins: gain 8 coin and a Guilt.',
  'Cursed. What you eat stays eaten: no shrine will lift a Guilt from you while you carry the bowl.', 'Other people’s sins, for pay, and a use for them in a fight.',
  { f: 'outcast town holy', s: 'door service', r: 'burden', m: 'convert burden trade', k: 'penitent', best: true });
relic('stopped-hourglass', 'Stopped Hourglass', 2, 'cursed', null, 'The sand hangs in the neck. Turn it and it runs upward.',
  'Once in each place, undo what you have just done at a door, a check, or a wager, and do it again from the start.',
  'Cursed. Each turning takes 1 from your maximum Health. The hour comes from somewhere.', 'One thing in each place can be done over. It costs you time you were going to need.',
  { f: 'uncanny ruin', d: 'mid', s: 'venture unknown', r: 'body place', m: 'door convert cost' });
relic('black-candle', 'Black Candle', 1, 'cursed', 'candle', 'It burns downward. The shadows lean in to look.',
  'Five burnings. Light it at the roads: all the roads are taken away and drawn again.',
  'Cursed. Whatever it shows you is one danger higher than it would have been.', 'Do not like the roads? Ask again. The answer is always a little worse.',
  { f: 'uncanny outcast', s: 'door shop', r: 'road', m: 'road charge cost', k: 'witch' });
relic('gallows-mandrake', 'Gallows-Mandrake', 1, 'cursed', null, 'It grows where a hanged man dripped. It has his voice.',
  'Once in each place, in a fight, wring it: the enemy gains 8 Fear.',
  'Cursed. You hear it too: a Dread joins your deck each time. A hedge-witch gives 20 coin for it, and asks no questions she wants answered.', 'A scream that breaks an enemy’s nerve, and some of yours.',
  { f: 'war uncanny outcast', s: 'venture door', r: 'keyword', m: 'trigger burden', k: 'witch' });
relic('liars-tongue', 'Liar’s Tongue', 2, 'cursed', null, 'Dried, on a cord. Its owner talked his way out of everything but that.',
  'In a deal, one promise you make weighs double on the scale, and you need not keep it: no Promise and no Broken Oath comes of it.',
  'Cursed. Your people hear you too. Each time you use it, every follower’s wages rise by 1 coin for the rest of the run.', 'A promise that costs nothing, except with those who know you.',
  { f: 'town outcast', s: 'door spoils', r: 'follower coin', m: 'trade cost grow', k: 'speaker' });
relic('fen-kings-ring', 'The Fen-King’s Ring', 3, 'cursed', 'rune-ring', 'Bog-gold, off one of the eleven kings Aldric beat. The finger it came from was still pointing.',
  'The first Hex you put on each enemy counts twice.',
  'Cursed. A Fen-Water joins your deck at every third gate, and no service will lift Fen-Water from you while you wear it.', 'Your curses land twice as hard at first. The fen comes with you.',
  { f: 'water wild uncanny', d: 'mid', s: 'boss', from: 'The Thing in the Fen', r: 'type burden', m: 'number burden cost', k: 'witch' });
relic('soldiers-die', 'Soldier’s Die', 0, 'cursed', null, 'Bone, with the six worn nearly smooth. He threw it before every fight.',
  'A die is thrown for every fight. On 5 or 6 you have 1 more Effort in the first round. Where a column offers a choice of fights, you see each throw before you choose.',
  'Cursed. On 1 or 2 the enemy starts with 4 Guard. You cannot refuse the throw.', 'Luck before every fight, good or bad, and sometimes a look at it first.',
  { f: 'war outcast', s: 'spoils unknown', r: 'intent', m: 'trigger sight cost' });
relic('the-midwifes-knife', 'The Midwife’s Knife', 4, 'cursed', 'dagger', 'It cut the cord for half of Grimham. The Night Mother wants the other half.',
  'Whenever you are offered a card as a reward, you may cut one card from your deck instead, for good.',
  'Cursed. Every card cut goes to the Night Mother, and you can see her count. At 7 she comes as the boss of your next place, and plays every one of them against you.', 'Cut away anything you do not want to be. Somebody is collecting the pieces.',
  { d: 'mid', s: 'boss', from: 'The Night Mother', r: 'deck', m: 'deckwork hunted grow cost', k: 'blade witch', best: true,
    n: 'Mythic. Free removal at every card reward, and a boss built out of your own discards. What you choose to cut decides how bad the reckoning is: seven burdens make her nearly harmless, seven good cards do not.' });

// ---- owed
relic('ferrymans-coin', 'The Ferryman’s Coin', 3, 'owed', 'purse', 'Given for the crossing of Yew Sound, by a ferryman who takes no coin. You have not crossed.',
  'When you would die, you do not: you stand at 5 Health and the fight goes on. The coin is gone.',
  'Owed. From that moment the Ferryman is short one passenger, and comes for the fare.', 'One death refused. The one who was to carry you notices.',
  { f: 'water ruin uncanny', d: 'mid', s: 'boss unknown', from: 'The Drowned Man', r: 'body', m: 'ward hunted charge', q: 'the-ferrymans-fare', best: true });
relic('widows-purse', 'Widow’s Purse', 0, 'owed', 'purse', 'She said: take it to my sister. She did not say: count it.',
  'It holds 30 coin, and you may spend it.',
  'Owed. Hand 30 coin to her sister at a town or a holy place within 6 places and you are blessed. Fail, and two Guilts join your deck.', 'Thirty coin now, and a promise with a date on it.',
  { f: 'town outcast', d: 'early', s: 'unknown door', r: 'coin burden road', m: 'trade burden road' });
relic('companys-colours', 'The Company’s Colours', 1, 'owed', null, 'A strip of their red on your arm. A contract, not a favour.',
  'In war places the Company’s men stand with you: you start every fight there with 6 Guard, and a Levy Spearman will join you for no wages.',
  'Owed. You have taken their side: in every war place one more fight stands in your stay, against whoever they are fighting.', 'Friends on every battlefield, and a share of their work.',
  { f: 'war hold', s: 'door service', r: 'place follower', m: 'number road cost' });
relic('letter-of-credit', 'Letter of Credit', 1, 'owed', 'deed', 'On the Council of Lychbridge. Good wherever the Council is still believed.',
  'Good for 50 coin at shops and services in any town.',
  'Owed. Every time you draw on it, for any sum, a Debt joins your deck. From late depth the house has failed and it is paper.', 'Money you do not have, wherever there is a town. Each use is a debt.',
  { f: 'town', s: 'door service', r: 'coin burden place', m: 'trade burden charge', k: 'writ read' });
relic('grave-scot', 'Grave-Scot', 0, 'owed', 'purse', 'Two pennies for a dead man’s eyes. He is waiting on them.',
  'While you carry the pennies, the Dead do nothing in the first round of a fight. Lay them on his grave at a ruin or a holy place: lift every Dread from your deck.',
  'Owed to the dead. Spend them (they are 10 coin) and he gets up to ask why.', 'The Dead give you a moment’s grace while you carry a dead man’s due.',
  { f: 'ruin holy', s: 'unknown door', r: 'nature burden place', m: 'ward burden hunted', q: 'what-came-out-of-the-barrow' });
relic('indenture', 'Indenture', 1, 'owed', 'deed', 'Seven years of a man, on one sheet, cut along a wavy line.',
  'Name one follower: they take no wages and cannot leave you, whatever they see.',
  'Owed to them. After 7 places the term is served and they walk away, with their cards. Tear it up before then and they stay of their own will: their cards are upgraded and they still take no wages.', 'A follower who must stay, until you choose what kind of master you are.',
  { f: 'town hold', s: 'shop door', r: 'follower', m: 'trade deckwork charge', k: 'writ' });
relic('beggar-kings-mark', 'The Beggar King’s Mark', 1, 'owed', null, 'Siward’s chalk on your coat. Every beggar from Widowborough to the coast can read it.',
  'No footpad, cutpurse or beggar will bar your way in a town: the fight at a town gate is always against a lawman. The Gutter Boy joins for no wages.',
  'Owed. His boys take a tenth of your purse at every town gate, and count it in front of you.', 'The streets leave you alone, for a cut.',
  { f: 'town outcast', s: 'door boss', from: 'The Beggar King’s Boys', r: 'nature coin place', m: 'rule trade cost', k: 'outlaw' });
relic('pilgrim-badges', 'Pilgrim Badges', 0, 'owed', null, 'Lead, a penny each: Orran, Wystan twice, Edmund, Cuthred. Proof you went.',
  'Every holy place adds a badge. At each town gate, people give 1 coin in alms for each badge you wear.',
  'Owed to the road. Pass over a holy road when one is offered and two badges fall off in the night.', 'Alms that grow with every shrine, so long as you never pass one by.',
  { f: 'holy', s: 'door service start', r: 'road place', m: 'grow trade road', k: 'pilgrim' });
relic('dead-mans-last-letter', 'Dead Man’s Last Letter', 0, 'owed', 'deed', 'He pressed it into your hand. Then his hand was no use to him.',
  'Carry it to a town at least 3 places on: 20 coin from whoever it was for.',
  'Owed. You may open it instead: the next three sets of roads show their gate enemies plainly, and a Guilt joins your deck.', 'A letter worth money delivered, and worth something else read.',
  { f: 'war wild', d: 'early', s: 'spoils unknown', r: 'road burden', m: 'trade sight burden', k: 'writ' });
relic('guild-papers', 'Guild Papers', 1, 'owed', 'deed', 'Journeyman, in good standing, dues paid to Michaelmas.',
  'Smiths charge you half, and a smith will do two things for you at one visit.',
  'Owed dues: 5 coin at every town gate. Miss two and the papers are void and a Shame joins your deck.', 'The smiths treat you as one of their own, while you keep up the dues.',
  { f: 'town', s: 'service door', r: 'coin place deck', m: 'trade deckwork cost', k: 'writ' });
relic('share-in-a-ship', 'Share in a Ship', 2, 'owed', 'deed', 'A twelfth of the Good Hope, out of Brackmouth. She is said sound.',
  'At every water place, collect your share: 5 coin, and 3 more for every place since you last collected.',
  'Owed to the other eleven. Go 8 places without touching water and you are struck from the book.', 'Money waiting at every coast and crossing, if you keep coming back.',
  { f: 'water town', d: 'mid', s: 'door quest', r: 'road place coin', m: 'grow trade road' });
relic('deed-to-somewhere', 'Deed to Somewhere', 1, 'owed', 'deed', 'A tollhouse, three fields, and a mill, in the Fallow Furlongs. You have never been there.',
  'Hold places take no levy from you, and your tenants send 6 coin to every hold you pass through.',
  'Owed, by somebody else’s reading. At every third hold, a claimant bars the gate with a better lawyer and a worse temper.', 'A landholder’s welcome, and a landholder’s lawsuit.',
  { f: 'hold town', s: 'door quest', r: 'law place', m: 'trade law hunted', k: 'writ' });
relic('night-mothers-thimble', 'The Night Mother’s Thimble', 2, 'owed', null, 'She mends. She is very good. She keeps a tally in knots.',
  'At every gate, one Wound is lifted from your deck.',
  'Owed. Each mending is a stitch. At 5 stitches she calls the debt in.', 'Your Wounds close at every gate. Somebody is keeping count of the thread.',
  { f: 'uncanny outcast', d: 'mid', s: 'door service', from: 'The Night Mother', r: 'burden', m: 'burden grow hunted', q: 'the-night-mothers-favour' });
relic('kings-shilling', 'The King’s Shilling', 0, 'owed', 'purse', 'Oswin’s head on one side. You took it, and that is all the law needs to know.',
  'Gain 10 coin now. Fights in war places pay you 6 coin more.',
  'Owed service. Pass over a war road when one is offered and you are a deserter: a Dread joins your deck, and the Sergeant-at-Arms is the enemy at your next hold or war gate.', 'Soldier’s pay, and a soldier’s obligations.',
  { f: 'war hold town', d: 'early', s: 'door service start', r: 'road place', m: 'trade road hunted' });
relic('the-black-charter', 'The Black Charter', 4, 'owed', 'chained-book', 'Aldric’s eight wardens put their names to it at High Hall. Every law since is a gloss.',
  'You carry a law. When you leave a place you may write its law into the Charter, over the last. In any place, at the gate, you may invoke the Charter: its law holds for your stay in place of the local one.',
  'Owed to the realm. Every invocation adds a Debt to your deck that no moneylender will touch: only the Last Assize can clear them.', 'Carry one law with you and lay it down wherever you choose. The realm bills you each time.',
  { d: 'late', s: 'quest', r: 'law burden', m: 'law burden cost', k: 'writ read lawman', q: 'the-last-assize', best: true,
    n: 'Mythic. The law of the place is the game’s best idea; this is the one reward that lets the player own it. A deck built around one law can have that law everywhere, and pays in dead cards.' });

// ======================================================================================================================
// FOLLOWERS
// follower(id, name, tier, art, line, cards, outside, demand, breaks, hint, o)
// A card marked `existing` is already in design/combat/catalogue.js or play/road/fight.js under that id: the text is
// the same, and only the upgrade is new.
// ======================================================================================================================
const ex = (c, id) => { c.existing = id; c.id = id; return c; };

follower('torchbearer', 'The Torchbearer', 0, 'torchbearer', 'He holds the light and looks at the floor. Wise, on both counts.',
  [card('f_hold_light', 'Hold the Light', 'companion', 0, 0, 'Gain 3 Guard. You have Foresight this round.', 'Gain 3 Guard. You have Foresight this round and next.', { k: 'foresight' })],
  'A light that lasts, with no hand of yours spent on it. In a venture you may look at one more card.',
  '2 coin at each gate.', 'He will not go into an uncanny place: he waits outside, and is absent for the stay.',
  'Light, and a glimpse of what the enemy does next.',
  { f: 'under ruin town', s: 'service door', r: 'intent place', m: 'card sight door', k: 'light' });
follower('camp-follower', 'The Camp Follower', 0, 'camp-follower', 'She has buried two armies and sold the boots of both.',
  [card('f_bind', 'Bind It Up', 'companion', 0, 1, 'Heal 4 and gain 3 Guard.', 'Heal 4 and gain 3 Guard. Costs 0 if you lost Health last round.', {})],
  'Whenever you rest, heal 3 more. She strips the field: every fight pays 2 coin more.',
  '2 coin at each gate.', 'She is not a charity: arrive at a gate with an empty purse and she leaves, with whatever she was carrying for you.',
  'Mending, and a little more out of every fight.',
  { f: 'war outcast', s: 'door service', r: 'body coin', m: 'card trade convert', k: 'healer' });
follower('levy-spearman', 'The Levy Spearman', 0, 'levy-spearman', 'Forty days’ service owed. This is day two hundred.',
  [card('f_set_spears', 'Set Spears', 'companion', 0, 1, 'Gain 6 Guard. If the enemy attacks this round, deal 4.', 'Gain 6 Guard. If the enemy attacks this round, deal 4. Held.', { k: 'held' })],
  'He stands watch: you rest in full even where the law or the state of a place would spoil it.',
  '2 coin at each gate. At every town he asks to go home; refuse, and his card costs 1 more until the next town.',
  'He runs if you lose more than half your Health in one fight, and does not come back.',
  'A spear set against a charge, and a safe night’s sleep.',
  { f: 'war hold town', s: 'door spoils', r: 'intent law', m: 'card law ward' });
follower('stray-hound', 'The Stray Hound', 0, null, 'Nobody’s dog. He has decided the matter is closed.',
  [ex(card('hound', 'The Hound', 'companion', 1, 1, 'Deal 5 and gain 5 Guard.', 'Deal 5 and gain 5 Guard. Costs 0 while a Wound is in your hand.', {}), 'hound')],
  'He smells what is waiting: an unknown step that hides a fight is shown as a fight. In wild places he hunts: heal 2 at every step.',
  'No wages. He eats what you eat.', 'Once, when you would take a Wound, he takes it for you and is gone. You choose when. You will remember choosing.',
  'A dog at your side who knows an ambush, and would die for you if asked.',
  { f: 'wild outcast war', s: 'unknown door', r: 'burden place', m: 'card sight ward', k: 'scout', best: true });
follower('gutter-boy', 'The Gutter Boy', 0, 'cutpurse', 'Nine years old, or fourteen. He has never been asked.',
  [card('f_underfoot', 'Underfoot', 'companion', 0, 0, 'The enemy’s attack loses 3 this round. If it shows no attack, gain 3 coin instead.', 'The enemy’s attack loses 3 this round, and you draw 1 card. If it shows no attack, gain 3 coin instead.', {})],
  'In a town he reads the beggars’ signs: one unknown step is shown for what it is. At every town gate he comes back with 3 coin and no explanation.',
  '1 coin at each gate, and food.', 'He will not be left outside. Make him wait at any gate and he is gone, with 5 coin of yours.',
  'Small, quick, and at home in any town.',
  { f: 'town outcast', s: 'door unknown', r: 'intent place', m: 'card sight trade', k: 'thief' });
follower('sexton', 'The Sexton', 0, null, 'He knows where everyone is. It is a small parish, underneath.',
  [card('f_lay_to_rest', 'Lay to Rest', 'companion', 0, 1, 'Deal 6. One of the Dead takes 10 instead, and loses its Guard.', 'Deal 6. One of the Dead takes 10 instead, loses its Guard, and this costs 0.', { k: 'dead' })],
  'He can dig. At every ruin and every holy place he says the words over somebody: lift one Dread from your deck.',
  '2 coin at each gate.', 'He will not watch a grave robbed. Open a barrow or a crypt for what is in it and he leaves you there.',
  'Good against the Dead, and good for your sleep. He has rules about graves.',
  { f: 'holy ruin town', s: 'door service', r: 'nature burden place', m: 'card burden door', k: 'dig' });
follower('alewife', 'The Alewife', 0, null, 'She has thrown out bigger men than you, and she watered their beer first.',
  [card('f_stiff_measure', 'A Stiff Measure', 'companion', 0, 0, 'Once in a fight. Gain 4 Guard and 1 Nerve. Next round you draw 1 fewer.', 'Once in a fight. Gain 4 Guard and 1 Nerve.', { k: 'spent' })],
  'Every other follower’s wages are 1 coin less. In any town she hears the talk: the law of one place on the next roads is shown.',
  'No wages. She takes 2 coin from the spoils of every fight.', 'If your other followers go unpaid, she goes with them.',
  'Courage by the cup, cheaper company, and the gossip of every town.',
  { f: 'town outcast', s: 'service door', r: 'nerve follower law', m: 'card trade sight', k: 'speaker' });
follower('runaway-novice', 'The Runaway Novice', 0, 'pilgrim', 'She left the abbey over the wall. She kept the psalter.',
  [card('f_half_psalm', 'Half a Psalm', 'companion', 0, 1, 'Gain 5 Guard and heal 2. Litany 2.', 'Gain 5 Guard and heal 2. Litany 2. Costs 0 if it is the first card you play this round.', { k: 'litany' })],
  'She can read, and reads to you: a scribe’s reading of any writ or letter costs nothing. Holy doors open to her habit.',
  'No wages.', 'The abbey wants her back. At every holy gate, give her up for 10 coin and a blessing, or keep her and find the services there closed. Play a second Foul card in front of her and she walks back by herself.',
  'A prayer that builds, and somebody who can read. The abbey is looking for her.',
  { f: 'holy town', s: 'unknown door', r: 'keyword place', m: 'card door hunted', k: 'read pilgrim' });
follower('pensioner', 'The Pensioner', 0, 'man-at-arms', 'Thirty years in the line. He has opinions about your footwork.',
  [card('f_old_drill', 'Old Drill', 'companion', 0, 1, 'Gain 7 Guard. Your next attack this round deals 3 more.', 'Gain 7 Guard. Every attack you play this round deals 3 more.', {})],
  'He teaches as he walks. After 6 places he has taught you what he knows and stops at the next town: take one of two training boons.',
  '1 coin at each gate. Leave a place without having rested and his card costs 1 more in the next.', 'He leaves when the six places are done, and not before. Nothing you do shocks him.',
  'An old soldier’s guard, and a lesson at the end of the road.',
  { f: 'war hold town', s: 'door service', r: 'type', m: 'card grow', n: 'A follower with an end: the deck loses his card and the character keeps a boon.' });
follower('the-ox', 'The Ox', 0, 'bruiser', 'He was told once to hold a door. They found him there in spring.',
  [ex(card('ox', 'The Ox', 'companion', 1, 2, 'Deal 13 and gain 5 Guard.', 'Deal 13 and gain 8 Guard. Held.', { k: 'held' }), 'ox')],
  'He carries two heavy things for you, and breaks open whatever needs it.',
  '3 coin at each gate. He eats for two: travel bread will not settle him.', 'Unpaid once, he goes: he does not understand twice. He will not cross open water on anything smaller than a bridge.',
  'Carries what you cannot and hits what you point at.',
  { f: 'town war outcast', s: 'service door', r: 'gear', m: 'card rule door', k: 'bearer force' });

follower('squire', 'The Squire', 1, 'squire', 'Fifteen, and certain you are a better man than you are.',
  [ex(card('squire', 'The Squire', 'companion', 1, 1, 'Gain 6 Guard. The next attack you play this round costs 1 less.', 'Gain 6 Guard. The next attack you play this round costs 1 less and deals 3 more.', {}), 'squire')],
  'He carries one spare piece of gear, and you may change it for what you wear between any two steps.',
  'No wages. He wants knighthood: win 5 boss fights without a Foul card and he is dubbed by somebody, and goes, leaving you his shield.',
  'He leaves at once if you play a Foul card, or yield to a man of no rank.', 'Arms you, shields you, believes in you. Do not disappoint him.',
  { f: 'hold war', s: 'door quest', r: 'keyword gear type', m: 'card rule grow', k: 'bearer' });
follower('free-lance', 'The Free Lance', 1, 'hired-blade', 'His sword is for hire. So, he points out, is yours.',
  [ex(card('hired', 'Hired Blade', 'companion', 1, 1, 'Deal 9. Paid by the week.', 'Deal 9. If you have 30 coin or more, deal 13: he fights better for a rich master.', {}), 'hired')],
  'He speaks soldier: in a deal with armed men, his word is one weight on your side of the scale.',
  '4 coin at each gate, in advance.', 'Against a boss who can pay (a tax farmer, a creditor, a lord’s man), pay him 8 coin more before the fight or he sits it out.',
  'A good blade, honestly for sale.',
  { f: 'war hold town', s: 'service door', r: 'coin nature', m: 'card trade', k: 'speaker' });
follower('palmer', 'The Palmer', 1, 'pilgrim', 'He has walked the Way of Saint Orran twice. Nothing has happened yet.',
  [ex(card('pilgrim', 'The Pilgrim', 'companion', 1, 1, 'Heal 3 and gain 3 Guard.', 'Heal 3 and gain 3 Guard. Litany 2.', { k: 'litany' }), 'pilgrim')],
  'You pass for a pilgrim in his company. At the roads, a holy place shows its law and all its hints.',
  'No wages. He must reach holy ground: go 4 places without a holy one and he walks on alone.', 'He leaves if you rob a shrine, deal with a witch, or carry a hanged man’s hand.',
  'A healer of small hurts who knows every shrine on the road.',
  { f: 'holy wild', s: 'door unknown', r: 'road place', m: 'card sight road', k: 'pilgrim' });
follower('hedge-priest', 'The Hedge-Priest', 1, 'hedge-priest', 'He buries people in Brockmere, where no ordained man may. He is never short of work.',
  [card('f_shrive', 'Shrive', 'companion', 1, 1, 'Gain 6 Guard. Every Guilt, Shame and Dread in your hand is out of this fight.', 'Gain 6 Guard. Every Guilt, Shame and Dread in your hand is out of this fight, and you draw a card for each.', {})],
  'At any step where you rest he will hear you: lift one Guilt for 5 coin. He buries whoever you kill, which some places count in your favour.',
  '3 coin at each gate, for the poor. He does give it to the poor.', 'He leaves if you make a pact, or kill an enemy who had yielded.',
  'Clears your conscience in a fight and after one.',
  { f: 'holy outcast wild', s: 'door service', r: 'burden', m: 'card burden', k: 'holy speaker' });
follower('hound-keeper', 'The Hound-Keeper', 1, 'hound-keeper', 'He talks to the dogs. The dogs are the better conversation.',
  [card('f_loose_dogs', 'Loose the Dogs', 'companion', 1, 1, 'Deal 4 twice. If the enemy has Bleed, deal 4 a third time.', 'Deal 4 three times. If the enemy has Bleed, it cannot gain Guard this round.', { k: 'bleed' })],
  'His dogs find a trail: on a hunt, the place your quarry is in is marked at the roads. In wild places every unknown step is shown.',
  '3 coin at each gate, and meat for three.', 'Go 5 places without a wild one and he takes the dogs home. If the Stray Hound dies for you in his sight, he goes that night.',
  'Dogs in the fight and on the trail.',
  { f: 'wild hold', s: 'service door', r: 'keyword quest place', m: 'card sight road', k: 'scout' });
follower('fool', 'The Fool', 1, null, 'Licensed to say anything. The licence was issued by a lord now dead.',
  [ex(card('fool', 'The Fool', 'companion', 1, 0, 'The enemy’s attack loses 4 this round. An even chance: it loses 8 instead.', 'The enemy’s attack loses 4 this round, an even chance of 8, and you draw 1 card.', { chance: true }), 'fool')],
  'In a hold he may say what nobody else may: in a deal with men of rank, one insult costs you nothing and one truth weighs double.',
  '2 coin at each gate.', 'He cannot be quiet. Where the law forbids speech or noise he must wait outside. He will not stay with anyone who cannot laugh: at 3 Dread in your deck, he goes.',
  'Spoils a blow by luck, and says the unsayable at a high table.',
  { f: 'hold town', s: 'door unknown', r: 'intent law burden', m: 'card trade', k: 'speaker noise' });
follower('poachers-daughter', 'The Poacher’s Daughter', 1, null, 'She can put an arrow through a wedding ring. She was asked not to.',
  [ex(card('bowgirl', 'The Poacher’s Daughter', 'companion', 1, 1, 'Deal 6. If the enemy is winding up, deal 12 instead.', 'Deal 6, or 12 if the enemy is winding up. Costs 0 in the first round.', { k: 'spoil' }), 'bowgirl')],
  'In wild places she hunts: heal 4 whenever you rest there, and a wild road shows its gate enemy plainly.',
  '2 coin at each gate.', 'Her father hanged at a castle gate: she will not pass one, and waits outside every hold. Hand any poacher to the law and she is gone in the night, with your bow.',
  'A shot for a wind-up, meat in the wild, and a grudge against castles.',
  { f: 'wild', s: 'door spoils', from: 'The Poacher', r: 'intent keyword place', m: 'card sight convert', k: 'shot scout' });
follower('light-fingers', 'Light-Fingers', 1, 'cutpurse', 'She will give your purse back at the end. Most of it.',
  [ex(card('lightfingers', 'Light-Fingers', 'companion', 1, 0, 'Draw 1 card. If this fight is won, gain 3 coin.', 'Draw 2 cards. If this fight is won, gain 3 coin.', {}), 'lightfingers')],
  'Once in each place she will lift one thing from a stall, common or uncommon: a check, odds shown. She can open a lock.',
  'No wages. A fifth of the coin from every fight is hers.', 'If the lift fails she is taken: pay 15 coin or lose her. She will not steal on holy ground, and thinks less of you for asking.',
  'Quick hands in a fight, quicker in a market.',
  { f: 'town outcast', s: 'door spoils', from: 'The Cutpurse and Her Brother', r: 'deck coin', m: 'card trade door', k: 'thief lock' });
follower('herb-wife', 'The Herb-Wife', 1, 'herbwife', 'She knows what cures. It is the same list as what kills, differently measured.',
  [ex(card('herbwife', 'The Herb-Wife', 'companion', 1, 1, 'The enemy gains 3 Hex. She takes her due: lose 1 Health.', 'The enemy gains 5 Hex. She takes nothing.', { s: 'hex' }), 'herbwife'),
   card('f_poultice', 'Poultice', 'companion', 0, 0, 'Once in a fight. Heal 3, or 6 if a Wound is in your hand.', 'Once in a fight. Heal 3, or 6 if a Wound is in your hand, and that Wound is out of this fight.', { k: 'spent' })],
  'She can dress a wound. In every wild place she fills a pot of salve. Hedge-witches charge you 3 coin less: professional courtesy.',
  '2 coin at each gate.', 'Give a name to a witchfinder, or carry his list with no name struck from it, and she is gone before he can read hers.',
  'A curse, a cure, and a friend in the old trade.',
  { f: 'wild outcast uncanny', s: 'door service', r: 'burden type place', m: 'card convert trade', k: 'healer witch' });
follower('deserter', 'The Deserter', 1, 'deserter', 'He ran once. He has been explaining it ever since, mostly to himself.',
  [card('f_knows_drill', 'He Knows the Drill', 'companion', 1, 1, 'Deal 7. Against a soldier or anyone who Serves a lord, deal 10 and ignore Armour.', 'Deal 7, or 10 and ignore Armour against a soldier or anyone who Serves a lord. Costs 0 in the first round.', { k: 'armour serves' })],
  'He knows where armies are: at the roads, a war place shows its law and its boss.',
  '2 coin at each gate.', 'In a fight where you fall below a third of your Health, his card is out for the rest of it. Holds hang deserters: he waits outside them unless you can hide him.',
  'Knows soldiers, inside and out. Knows the way to the rear as well.',
  { f: 'war wild', s: 'spoils door', from: 'The Starved Deserter', r: 'nature road body', m: 'card sight', k: 'scout' });
follower('charcoal-burner', 'The Charcoal-Burner', 1, 'charcoal-burner', 'He has not spoken since Lammas. Nothing has needed saying.',
  [card('f_bank_fire', 'Bank the Fire', 'companion', 1, 1, 'Gain 5 Guard now and 5 Guard at the start of next round.', 'Gain 6 Guard now and 6 at the start of next round. Held.', { k: 'held' })],
  'He can make a camp anywhere: in wild places, once in the stay, use any three-door step as a rest instead. He can set a fire.',
  '1 coin at each gate.', 'He does not go inside walls. He waits outside every town and hold, and if you spend three places running within walls he is not there when you come out.',
  'Slow, sure shelter, and a fire wherever you need one.',
  { f: 'wild', s: 'door unknown', r: 'place', m: 'card door road', k: 'fire' });
follower('flagellant', 'The Flagellant', 1, 'flagellant', 'He is sorry for everything. He would like you to be.',
  [card('f_mortify', 'Mortify', 'companion', 1, 0, 'Lose 2 Health. Gain 1 Effort, and the enemy gains 2 Fear.', 'Lose 2 Health. Gain 1 Effort, draw 1 card, and the enemy gains 2 Fear.', { s: 'fear', k: 'fear' })],
  'You pass for a penitent beside him. At any rest he will scourge a sin out of you: a Guilt becomes a Wound, which a leech can mend.',
  'No wages.', 'He will not watch you buy comfort. Rest twice in one place, or pay for a bed, and he walks on.',
  'Effort for blood, and a way to turn guilt into something a leech understands.',
  { f: 'holy outcast', s: 'door spoils', r: 'body burden', m: 'card convert burden', k: 'penitent' });
follower('heretic-preacher', 'The Heretic Preacher', 1, 'heretic-preacher', 'He has read the book himself. That was the first offence.',
  [card('f_word_against', 'The Word Against', 'companion', 1, 1, 'The enemy gains 4 Hex. One who Serves a lord or the church gains 4 Fear as well.', 'The enemy gains 4 Hex, and 4 Fear if it Serves a lord or the church. Costs 0 if you have played a curse or a Litany this round.', { s: 'hex', k: 'fear serves' })],
  'He draws a crowd. In town and outcast places a three-door step shows four doors.',
  'No wages.', 'He leaves if you take a blessing or pay a shrine for anything. While he walks with you, the enemy at every holy gate is one level higher.',
  'A tongue that curses the mighty and opens doors among the poor.',
  { f: 'outcast town', s: 'door spoils', from: 'The Road Preacher', r: 'nature place type', m: 'card door hunted', k: 'speaker' });
follower('plague-doctor', 'The Plague Doctor', 1, 'plague-doctor', 'The beak is stuffed with herbs. So, he believes, is the problem.',
  [card('f_fumigate', 'Fumigate', 'companion', 1, 1, 'Heal 4. A Pox, a Grave-Rot or a Bleeding in your hand is out of this fight.', 'Heal 4. A Pox, a Grave-Rot or a Bleeding in your hand is out of this fight, and you draw 1 card.', {})],
  'He can dress a wound. At any rest he cures The Pox or Grave-Rot for 6 coin.',
  '3 coin at each gate.', 'He follows the sickness. When a plague road or a leper road is among those offered, take it or pay him 8 coin to pass it by. Refuse both and he goes there without you.',
  'Physic for the sicknesses nobody else will touch. He chooses some of your roads.',
  { f: 'outcast town', s: 'door service', from: 'The Plague Cart', r: 'burden road', m: 'card burden road', k: 'healer' });
follower('journeyman-smith', 'The Journeyman Smith', 1, 'smith', 'Three years on the road before the guild calls him master. This is three.',
  [card('f_hammer_hand', 'Hammer Hand', 'companion', 1, 1, 'Deal 7. The enemy loses 2 Armour for the rest of the fight.', 'Deal 7. The enemy loses 3 Armour for the rest of the fight, and its Guard this round.', { k: 'armour' })],
  'He mends gear for nothing. At every second place, when you rest, he upgrades one card in your deck.',
  '4 coin at each gate.', 'After 5 upgrades his masterpiece is done: he leaves at the next town a master, and gives you one uncommon weapon of three.',
  'A smith on the road with you: better cards, mended gear, and a parting gift.',
  { f: 'town hold war', s: 'service door', r: 'deck keyword', m: 'card deckwork grow', best: true });
follower('relic-thief', 'The Relic-Thief', 1, 'relic-thief', 'He can tell a saint’s bone from a pig’s. He sells both as saint.',
  [card('f_from_altar', 'From the Altar', 'companion', 1, 1, 'Deal 6. Against the Dead, the Bodiless and the Fearless, gain 6 Guard as well.', 'Deal 6 and gain 6 Guard. Against the Dead, the Bodiless and the Fearless, it costs 0.', { k: 'dead bodiless fearless' })],
  'He knows what a thing is: you are told a relic’s cost before you take it. Ventures in holy places and ruins hold one more find.',
  'No wages. Half of whatever any relic sells for.', 'Go 4 places without a ruin or a holy place and he leaves at night, with the holiest thing you own.',
  'An eye for relics and a hand for taking them.',
  { f: 'holy ruin', s: 'door spoils', r: 'nature place', m: 'card sight road', k: 'thief holy' });
follower('candle-bearer', 'The Candle-Bearer', 1, 'cult-acolyte', 'She carries a light for something. She has never said for what.',
  [card('f_other_words', 'Say the Other Words', 'companion', 1, 1, 'The enemy gains 6 Hex. A Dread joins your discard for this fight.', 'The enemy gains 6 Hex.', { s: 'hex' })],
  'In uncanny places a three-door step shows four doors, and she knows the old trade.',
  'No wages. In every uncanny place she names one door, and you take it.', 'She waits outside holy ground, and leaves if you accept a blessing.',
  'A strong curse with a chill in it, and more doors where the world is thin.',
  { f: 'uncanny ruin', s: 'door unknown', r: 'place type', m: 'card door cost', k: 'witch light' });
follower('moneylenders-bruiser', 'The Moneylender’s Bruiser', 1, 'bruiser', 'He is here to see that nothing happens to you. Until it is paid.',
  [card('f_collect', 'Collect', 'companion', 1, 1, 'Deal 8. If the enemy breaks this round, gain 5 coin.', 'Deal 8. If the enemy breaks at any time after this is played, gain 5 coin.', {})],
  'In a deal, a threat with him behind it weighs double.',
  'No wages while a Debt is in your deck: the lender pays him.', 'He leaves the day your last Debt is cleared. At 4 Debts he stops protecting the investment: his card is out of your deck, and he is in the fight when the Creditor comes.',
  'Muscle on loan, for as long as you owe.',
  { f: 'town', s: 'service', from: 'The Creditor', r: 'burden ending', m: 'card trade cost' });
follower('duellists-second', 'The Duellist’s Second', 1, 'duelist', 'He holds the coats, counts the paces, and writes to the widow.',
  [card('f_call_terms', 'Call the Terms', 'companion', 1, 0, 'Once in a fight. Gain 4 Guard. Against one living enemy who is not a boss, name Terms: to first blood, the fight ends when either side has lost half its maximum Health.', 'Once in a fight. Gain 8 Guard. Against one living enemy who is not a boss, name Terms: to first blood.', { k: 'spent terms' })],
  'He arranges things. In town and hold places, one fight in the stay may be made a formal meeting: the enemy and its first two moves are shown before you choose it.',
  '3 coin at each gate.', 'Play a Foul card under Terms he has called and he leaves the field, and the fight goes on to the death.',
  'Makes a fight shorter and more polite, and tells you who you are meeting.',
  { f: 'town hold', s: 'door spoils', from: 'The Duellist', r: 'keyword nature', m: 'card ender sight', k: 'speaker' });
follower('gleeman', 'The Gleeman', 1, null, 'He is making a song about you. You were not consulted on the tune.',
  [card('f_ballad', 'The Ballad of You', 'companion', 1, 1, 'Gain 5 Guard. The enemy gains 1 Fear for each boss you have beaten this run, up to 6.', 'Gain 5 Guard. The enemy gains 1 Fear for each boss you have beaten this run, up to 6. Costs 0.', { s: 'fear', k: 'fear' })],
  'He sings for supper: 3 coin at every town gate. Your reputations travel ahead of you: each one counts double, for good and ill.',
  '2 coin at each gate.', 'He sings what happened. Yield, and a Shame joins your deck. Yield twice and he finds a better subject.',
  'A song that grows with your name, and carries it.',
  { f: 'town hold', s: 'service door', r: 'ending attr', m: 'card grow trade' });
follower('pedlar', 'The Pedlar', 1, null, 'Ribbons, needles, and a saint’s tooth, if you are the sort who asks.',
  [card('f_in_the_pack', 'Something in the Pack', 'companion', 1, 0, 'Draw 1 card. If it is a burden, discard it and draw another.', 'Draw 2 cards. Discard any burdens drawn and draw again for each.', {})],
  'A stall that walks with you: at any rest you may buy from two common goods. What you sell fetches half its price. Your goods hold 2 more of each.',
  'No wages. He trades on his own account.', 'He will not go to a war place or under the ground: he waits outside. Yield while he stands by you and he counts himself robbed, and goes.',
  'A shop on legs, and a hand that finds the right thing.',
  { f: 'town wild', s: 'door service', r: 'burden deck coin', m: 'card trade', k: 'bearer' });
follower('foundling', 'The Foundling', 1, null, 'She does not say where she came from. She counts the exits.',
  [ex(card('foundling', 'The Foundling', 'companion', 1, 0, 'Draw 1 card and gain 2 Guard. She watches your back.', 'Draw 1 card and gain 2 Guard, or 6 Guard if a Wound is in your deck.', { chance: true }), 'foundling')],
  'She goes where you cannot: once in each place she opens a door that is barred from the other side. People soften: in a deal with common folk, she is one weight on your side.',
  '1 coin at each gate, and food.', 'Every war place and every place under the ground that she sees puts a Dread in your deck: her nights, not yours. Leave her somewhere safe and she stays there.',
  'Small enough to get through, and a reason for strangers to be kind.',
  { f: 'town outcast war', s: 'unknown door', r: 'place burden', m: 'card door burden', q: 'the-foundlings-promise' });

follower('banner-bearer', 'The Banner-Bearer', 2, 'sergeant', 'He has carried it through four defeats. He does not count those.',
  [ex(card('bannerman', 'The Banner-Bearer', 'companion', 2, 1, 'The enemy gains 5 Fear. Your other companions’ cards cost 1 less this round.', 'The enemy gains 5 Fear. Your other companions’ cards cost 1 less this round. Held.', { s: 'fear', k: 'fear held' }), 'bannerman')],
  'You may keep 1 more follower. A follower who would leave over wages stays one more place. He bears a banner for you: it is not heavy while he lives.',
  '6 coin at each gate.', 'He leaves if you yield. He has stood under worse.',
  'A standard to rally to: more company, and cheaper to command.',
  { f: 'war hold', d: 'mid', s: 'door boss', r: 'follower keyword ending', m: 'card rule', k: 'bearer' });
follower('hedge-knight', 'The Hedge Knight', 2, 'hedge-knight', 'No land, one horse, and a name he insists on in full.',
  [card('f_lance', 'Lance Couched', 'companion', 2, 2, 'Deal 16. In the first round, deal 22.', 'Deal 16. In the first round, deal 22 and it costs 1.', {}),
   card('f_shield_before', 'His Shield Before You', 'companion', 1, 1, 'Oath. Gain 9 Guard.', 'Oath. Gain 9 Guard. Held.', { k: 'oath held' })],
  'You are in a knight’s company: men of rank will speak with you, and knights offer Terms before they fight you.',
  'A third of the coin from every boss.', 'Play a Foul card and he rides off. His shield stays in your deck as a Broken Oath.',
  'A charge to open a fight and a sworn shield, for a man who keeps to the rules.',
  { f: 'hold war', d: 'mid', s: 'spoils door', from: 'The Hedge Knight', r: 'keyword nature', m: 'card ender cost', k: 'knight speaker' });
follower('fallen-paladin', 'The Fallen Paladin', 3, 'fallen-paladin', 'The last of the Vigil. He still says the office every dawn, to nobody, and he knows it.',
  [card('f_whats_left', 'What Is Left of the Vow', 'companion', 2, 1, 'Deal 6 and gain 6 Guard. If a Guilt, a Shame or a Broken Oath is in your hand, deal 10 and gain 10.', 'Deal 6 and gain 6 Guard, or 10 and 10 with a Guilt, a Shame or a Broken Oath in your hand. Then it costs 0.', {})],
  'Holy things still know him: he may carry an altar or a relic past any gate with no levy, and he names the nature of any enemy among the Dead before you meet it.',
  '5 coin at each gate. It goes on drink.', 'Keep an oath to its end with him beside you and he is restored: his card is upgraded and he takes no more pay. Break one and he is gone, and a Doubt stays.',
  'Fights best beside someone as stained as he is. He can be mended, or finished.',
  { f: 'holy ruin war', d: 'mid', s: 'unknown door', r: 'burden quest nature', m: 'card grow sight', k: 'holy bearer', best: true });
follower('headsman', 'The Headsman', 2, 'executioner', 'He takes the hood off to eat. People prefer it on.',
  [card('f_the_block', 'The Block', 'companion', 2, 2, 'Deal 12. An enemy at half its Health or less takes 20 instead.', 'Deal 12, or 20 to an enemy at half its Health or less. Then it costs 1.', {})],
  'After the first enemy you kill in a place, he hangs it at the gate: every other living enemy there breaks 4 Health sooner.',
  '8 coin at each gate, and 2 coin a head.', 'He is paid by the piece. Let three enemies running live (broken, yielded, ransomed) and he looks for a master with more work.',
  'A finishing stroke, and an example made for the rest of the place.',
  { f: 'town hold war', d: 'mid', s: 'service door', from: 'The Headsman', r: 'body ending', m: 'card ender cost' });
follower('assassin', 'The Quiet Woman', 2, 'assassin', 'You hired her in a crowd and could not afterwards describe her.',
  [card('f_not_there', 'Not There', 'companion', 2, 0, 'Foul. Once in a fight. Deal 10. If nothing has yet struck the enemy this fight, deal 20.', 'Foul. Once in a fight. Deal 10, or 20 if nothing has yet struck the enemy this fight. Held.', { k: 'foul spent held' })],
  'Before the boss of a place, pay her 15 coin: he starts the fight at three quarters of his Health. Something in his supper.',
  '10 coin at each gate.', 'Unpaid once, she leaves. The next gate is barred by the Knife-Man, who has been told you are behind with a bill.',
  'The first blow of a fight, before it is one. Expensive, and not forgiving of arrears.',
  { f: 'town hold outcast', d: 'mid', s: 'service door', r: 'keyword coin', m: 'card ender hunted', k: 'poison hidden' });
follower('bog-witch', 'The Bog Witch', 2, 'bog-witch', 'She came out of the fen for you. She has not said why.',
  [card('f_ill_wish', 'Ill-Wish', 'companion', 2, 1, 'The enemy gains 6 Hex.', 'The enemy gains 6 Hex and loses its Guard.', { s: 'hex' }),
   card('f_take_this', 'Take This Instead', 'companion', 2, 0, 'Once in a fight. Put a burden from your hand on the enemy: it loses 6 Health, and the burden is out of this fight. With no burden in hand: deal 4.', 'Put a burden from your hand on the enemy: it loses 6 Health, and the burden is out of this fight. With no burden in hand: deal 4.', { k: 'spent' })],
  'She does a hedge-witch’s work at any rest, at half the price. An uncanny place shows its law at the roads.',
  'No coin. In every place she takes the first card you are offered as a reward: you get nothing from that fight.', 'She waits outside holy ground. Yield to a witchfinder, or lose to one, and she burns.',
  'Curses, and a way to hand your burdens to somebody else. She is paid in what you might have learned.',
  { f: 'uncanny water wild', d: 'mid', s: 'door quest', r: 'burden type place', m: 'card burden trade cost', k: 'witch healer' });
follower('abbess-in-exile', 'The Abbess in Exile', 2, 'abbess', 'Her house was Saint Hild’s, which went down a mine. She was away that morning.',
  [card('f_rule', 'Rule of the House', 'companion', 2, 1, 'Gain 7 Guard. Litany 3.', 'Gain 7 Guard. Litany 3. Held.', { k: 'litany held' })],
  'She keeps a household: every follower’s wages are halved, and nobody leaves over pay. She speaks for you in holy places and in holds, and can read.',
  'No wages. She sets a rule: no Foul card may be added to your deck, and you rest at every holy place you enter.', 'Break the rule and she leaves, and takes with her any follower who came from holy ground.',
  'Order: cheaper, steadier company, under a rule you must keep too.',
  { f: 'holy hold', d: 'mid', s: 'door quest', r: 'follower keyword place', m: 'card trade cost', k: 'speaker read holy' });
follower('outlaw-chief', 'The Outlaw Chief', 2, 'outlaw-chief', 'Forty men would die for him. He has checked.',
  [card('f_my_lads', 'My Lads', 'companion', 2, 2, 'Deal 5 three times.', 'Deal 5 three times. Costs 1 against an enemy who stands alone.', { k: 'band' }),
   card('f_out_of_trees', 'Out of the Trees', 'companion', 2, 0, 'Once in a fight, in the first round only. Deal 8, and the enemy loses its Guard.', 'Once in a fight. Deal 8, and the enemy loses its Guard.', { k: 'spent' })],
  'In wild and outcast places you pay no levy, and a three-door step shows four doors. Outlaws know you for one of theirs.',
  'A third of the coin from every fight.', 'He waits outside towns and holds, and while he rides with you the law looks harder. Carry 100 coin or more and one morning he has taken half and gone.',
  'A band at your back in the greenwood. Do not get rich in front of him.',
  { f: 'wild outcast', d: 'mid', s: 'boss door', r: 'place nature coin', m: 'card door law cost', k: 'outlaw scout' });
follower('a-lords-hostage', 'A Lord’s Hostage', 2, null, 'Twelve years old, well fed, and worth more than everything you own.',
  [card('f_not_before', 'Not Before the Boy', 'companion', 2, 0, 'Once in a fight. An enemy who Serves a lord is Stalled this round. Against anyone else: gain 4 Guard.', 'Once in a fight. An enemy who Serves a lord is Stalled this round. Against anyone else: gain 8 Guard.', { k: 'spent stall serves' })],
  'Holds receive you as a guest: no levy, and one service there costs nothing. Deliver him to a hold at least 5 places on: 60 coin.',
  '5 coin at each gate: he is kept as befits him.', 'Leave him outside any gate and he is gone by morning. Lose a fight with him beside you and his father’s men come for you.',
  'A shield no liveried man will strike, and a ransom at the end of the road.',
  { f: 'hold war', d: 'mid', s: 'boss unknown', r: 'nature place road', m: 'card law trade road', k: 'speaker knight' });
follower('revenant-knight', 'The Revenant Knight', 3, 'revenant-knight', 'He stood two hundred years at a door of King Ormund’s. You told him he could go.',
  [card('f_does_not_tire', 'He Does Not Tire', 'companion', 2, 1, 'Deal 8 and gain 4 Guard. From round 5 on it costs 0.', 'Deal 8 and gain 4 Guard. From round 3 on it costs 0.', {})],
  'The Dead take you for his squire: Dead enemies do nothing in the first round. He needs no pay, no food, and no sleep.',
  'He hunts the one who killed him, a boss he names when he joins. At every set of roads he points; go another way and a Dread joins your deck.', 'When his killer is dead he lies down where he stands, and leaves you his sword. He waits outside holy ground.',
  'A dead man who fights longer than the living, on his way to one particular fight.',
  { f: 'ruin war uncanny', d: 'mid', s: 'venture unknown', r: 'nature road quest', m: 'card road grow', k: 'dead knight' });
follower('hungry-clerk', 'The Hungry Clerk', 2, 'magistrate', 'He knows the law of all eight realms, and has eaten well under none.',
  [card('f_point_of_law', 'Point of Law', 'companion', 2, 1, 'The enemy’s attack loses 5 this round. A lawman or anyone who Serves a lord is Stalled instead.', 'The enemy’s attack loses 5 this round, and you draw 1 card. A lawman or anyone who Serves a lord is Stalled instead.', { k: 'stall serves' })],
  'He reads the law of every place at the gate and finds the gap in it: once in each stay, one clause of the law does not bind you.',
  '5 coin at each gate, and he eats like two men.', 'He will take any paying post. At a town with a scribe, give him 10 coin to stay or watch him go.',
  'Somebody who has read the small print of every place you walk into.',
  { f: 'town hold holy', d: 'mid', s: 'service door', r: 'law nature intent', m: 'card law', k: 'read writ speaker', best: true });

follower('the-grave-bride', 'The Grave-Bride', 4, 'grave-bride', 'Eadgyth was promised to an earl’s son and walled in wearing the dress. A promise is a promise.',
  [card('f_her_hand', 'Her Hand in Yours', 'companion', 2, 0, 'Lose 3 Health. The enemy loses 9 Health, and no Guard stops it.', 'Lose 2 Health. The enemy loses 9 Health, and no Guard stops it.', {}),
   card('f_till_death', 'Till Death', 'companion', 2, 2, 'Once in a fight. Gain 10 Guard. If you would die this round, you stand at 1 Health instead.', 'Once in a fight. Gain 10 Guard. If you would die this round, you stand at 1 Health instead. Held.', { k: 'spent held' })],
  'The Dead know whose you are: Dead enemies do nothing for the first two rounds, and every living enemy starts with 4 Fear. She needs nothing.',
  'You are hers. No living follower will join you or stay. At every gate she takes 1 from your maximum Health: it is cold where she is.', 'She does not leave. On holy ground she waits at the gate, and you go in without her cards and with a Dread for the stay.',
  'A wife among the dead: they will not touch you, and the living will not come near. She is cold to hold.',
  { d: 'mid', s: 'quest', r: 'nature body follower', m: 'card rule cost', k: 'dead', q: 'the-wedding-road', best: true,
    n: 'Mythic. A clock on the run (maximum Health falls every place) in exchange for the strongest pair of companion cards in the list and near-immunity to one family of enemy.' });
follower('the-hungry-child', 'The Hungry Child', 3, null, 'It was sitting at the gate of Saint Cyneburh’s. It has not grown since, or stopped eating.',
  [card('f_it_looks', 'It Looks at Them', 'companion', 2, 1, 'Gain 5 Guard. The enemy gains 1 Fear for each card the Child has eaten, up to 10.', 'Gain 5 Guard. The enemy gains 1 Fear for each card the Child has eaten, up to 10. Even the Fearless take half.', { s: 'fear', k: 'fear fearless' })],
  'At every gate it eats one card from your deck, for good. You choose which, burdens included. If you will not choose, it does.',
  'It is always hungry. Once your deck holds 10 cards or fewer, it starts on you: 1 from your maximum Health at every gate.', 'It does not leave, and nothing you do troubles it. Town and holy doors close when they see it: three-door steps there show two doors. No other follower will walk beside it.',
  'It eats what you do not want to carry. One day there will be nothing left that you do not want.',
  { d: 'mid', s: 'unknown', f: 'uncanny wild outcast', r: 'deck body place follower', m: 'card deckwork grow cost', best: true,
    n: 'Legendary. Removal at every gate, burdens included, is the cleanest deck the game allows. It is paid for in doors, in company, and at the end in Health.' });

// ======================================================================================================================
// BOONS, SCARS AND TRAITS
// boon(id, name, tier, sub, line, text, hint, o). sub: blessing, training, reputation, scar, vow, pact.
// ======================================================================================================================

// ---- blessings
boon('shriven', 'Shriven', 0, 'blessing', 'Clean, for now. It is the “for now” that costs.',
  'Lift every Guilt and Shame from your deck. The next 2 that would join it do not.', 'A clean conscience, and a little room to dirty it.',
  { f: 'holy', s: 'service door', r: 'burden', m: 'burden ward charge' });
boon('blessed-of-the-road', 'Blessed of the Road', 0, 'blessing', 'Saint Wend, in a niche at the landing, with no nose. He has seen everybody off.',
  'Whenever the place you enter is of a different family from the last, gain 1 Nerve at the gate.', 'Nerve for a traveller who keeps changing ground.',
  { f: 'holy wild', s: 'door service', r: 'road place nerve', m: 'trigger road' });
boon('grace-at-table', 'Grace at Table', 0, 'blessing', 'Bread broken with somebody goes farther.',
  'Whenever you rest, heal 2 more for each follower with you, up to 6.', 'Rest is better in company.',
  { f: 'holy town', s: 'service door', r: 'follower', m: 'number' });
boon('anointed', 'Anointed', 1, 'blessing', 'Oil on the forehead. It does not wash off. Other things do.',
  'Every Oath card in your deck counts as upgraded. Play a Foul card and the blessing is gone for good.', 'Your sworn cards are better than they were, while you stay clean.',
  { f: 'holy hold', s: 'service quest', r: 'keyword', m: 'deckwork cost', n: 'An upgrade that is conditional and can be lost: one of the ways to upgrade that is not a purchase.' });
boon('bell-blessed', 'Bell-Blessed', 1, 'blessing', 'Baptised under the great bell. It still hums in your teeth.',
  'Your attacks are not halved against the Bodiless. Take any service from a witch and the blessing leaves you.', 'Your steel bites what has no body. The old trade is closed to you.',
  { f: 'holy', s: 'service door', r: 'nature', m: 'rule cost' });
boon('born-in-a-caul', 'Born in a Caul', 1, 'blessing', 'Your mother kept it in a jar. Sailors offered her silver.',
  'The first hazard you turn in any venture does nothing. Fen-Water cannot join your deck. A hedge-witch gives 30 coin for the caul, and the blessing goes with it.', 'Luck against the first mischance, and proof against drowning. Worth money to the wrong people.',
  { f: 'water uncanny', s: 'start unknown', r: 'burden', m: 'ward trade' });
boon('saints-day-child', 'Saint’s-Day Child', 1, 'blessing', 'Born on the feast. The saint has taken a mild interest ever since.',
  'Your guard cards count as Litany cards when later Litany cards are reckoned.', 'Every guard you play is a line of the prayer.',
  { f: 'holy', s: 'start service', r: 'keyword type', m: 'rule' });
boon('unction', 'Unction', 2, 'blessing', 'The last rites, taken early. The priest said it could do no harm.',
  'The first time in each place that you fall below a quarter of your Health, heal 8. Your maximum Health can never rise again.', 'Something catches you once in every place. You have been signed off as finished.',
  { f: 'holy outcast', d: 'mid', s: 'service', r: 'body', m: 'ward cost' });
boon('the-kings-touch', 'The King’s Touch', 2, 'blessing', 'A king laid hands on you for the evil. One of you was cured.',
  'The Pox and Grave-Rot cannot join your deck. In outcast places the sick come to be touched: gain 6 coin in alms at the gate. Kill anyone who Serves a lord and it is gone.', 'Proof against sickness, and the sick will pay to stand near you. It is the king’s, and can be withdrawn.',
  { f: 'outcast hold', d: 'mid', s: 'quest service', r: 'burden place ending', m: 'ward trade cost' });

// ---- training
boon('shield-trained', 'Shield-Trained', 0, 'training', 'Six weeks of a sergeant hitting your shield until you stopped flinching.',
  'Your guard cards block 1 more, or 2 more while you carry a shield in the off hand.', 'Better guards, best behind a shield.',
  { f: 'war hold', s: 'service door', r: 'gear type', m: 'number' });
boon('long-point', 'Long Point', 0, 'training', 'The first lesson: be where his sword is not, and yours is.',
  'In a round where the enemy shows an attack, your first attack deals 3 more.', 'Strike harder into an attack.',
  { f: 'town hold war', s: 'service door', r: 'intent', m: 'number' });
boon('lettered', 'Lettered', 0, 'training', 'You can read. It has made you no happier.',
  'You can read and reckon. Scribes charge you 5 coin less, and you know what a sealed letter says before you carry it.', 'Reading opens doors, and letters.',
  { f: 'holy town', s: 'service start', r: 'coin', m: 'door trade sight', k: 'read' });
boon('leechcraft', 'Leechcraft', 1, 'training', 'A season with the barber. You know now what is inside people.',
  'You can dress a wound. Once in each place, at a rest, lift one Wound that you took in this place.', 'Mend your own fresh Wounds, once a place.',
  { f: 'town war outcast', s: 'service', r: 'burden', m: 'burden', k: 'healer' });
boon('reckoner', 'Reckoner', 1, 'training', 'You know what a thing is worth, which is seldom what is asked.',
  'In a deal you see what each thing weighs on the scale before you load it. A lender’s terms are shown in full before you sign.', 'See the true weights in any bargain.',
  { f: 'town', s: 'service door', r: 'coin', m: 'sight trade', k: 'read' });
boon('small-words', 'Small Words', 1, 'training', 'The old woman taught you to say it under your breath, and wait.',
  'Your curse cards are Held.', 'Keep a curse in hand until the moment for it.',
  { f: 'uncanny outcast', s: 'service door', r: 'type keyword', m: 'rule', k: 'witch' });
boon('read-the-stance', 'Read the Stance', 1, 'training', 'The shoulder goes first. It always does.',
  'You have Foresight in the first round of every fight, and you always know which face of a two-faced move is coming.', 'Know the enemy’s second move before your first.',
  { f: 'town hold war', s: 'service spoils', from: 'The Duellist', r: 'intent keyword', m: 'sight' });
boon('practised-hand', 'Practised Hand', 1, 'training', 'Do a thing six times and the seventh does itself.',
  'A tally is kept of the cards you play in each place. Leave by the way out having played one card 6 times or more, and that card is upgraded.', 'The card you lean on hardest in a place comes out of it better.',
  { s: 'service door quest', r: 'deck', m: 'deckwork grow', best: true, n: 'Upgrade by use. A thin deck earns it every place; a fat one must choose what to practise.' });
boon('siege-craft', 'Siege-Craft', 1, 'training', 'You have served a trebuchet. You know what a wall is afraid of.',
  'You can break a thing open. Before the boss of a war or hold place you may hire the engines: pay 10 coin and he starts 10 Health down. Rockfall in a venture costs you nothing.', 'The engineer’s eye: walls, gates and the men behind them.',
  { f: 'war hold', s: 'service spoils', r: 'place coin', m: 'trigger ward door', k: 'force' });
boon('second-wind', 'Second Wind', 2, 'training', 'There is always a little more. Finding it costs.',
  'The first time in each fight that you spend Nerve, gain 1 Effort. Your Nerve holds 1 less.', 'Steeling yourself buys Effort, once a fight. Less Nerve to spend.',
  { f: 'war wild', d: 'mid', s: 'service boss', r: 'nerve', m: 'convert cost' });
boon('master-stroke', 'Master-Stroke', 3, 'training', 'Ordgar of Ormbrook’s third pass, practised until it is the only thing you are sure of.',
  'Name one upgraded attack in your deck: it is upgraded again, and costs 1 less. It is the only card you may ever upgrade twice. If it leaves your deck, the training goes with it.', 'One card, taken further than any card should go.',
  { f: 'hold town war', d: 'mid', s: 'quest boss', from: 'The Champion of the Lists', r: 'deck type', m: 'deckwork cost', n: 'Legendary. A second upgrade, once a run, on one card. A 2-cost attack becomes a 1-cost attack, a 1-cost a free one.' });
boon('captains-voice', 'Captain’s Voice', 2, 'training', 'They do not obey the words. They obey the certainty.',
  'Once in each round, if you have played no attack, your first companion card costs 0. If you have no follower, lose 1 Nerve at every gate: there is nobody to be certain at.', 'Lead, and your people act for nothing. It needs somebody to lead.',
  { f: 'war hold', d: 'mid', s: 'service boss', r: 'follower type nerve', m: 'rule cost' });

// ---- reputations
boon('known-oathkeeper', 'Known Oathkeeper', 1, 'reputation', 'Your word is good. People keep testing whether it still is.',
  'In a deal, your promise weighs double. A Promise in your hand may be discarded for nothing when drawn. Break any oath and this becomes Forsworn.', 'Your promises are worth something, and weigh less on you.',
  { s: 'quest', r: 'burden quest', m: 'trade burden cost', k: 'speaker' });
boon('forsworn', 'Forsworn', 0, 'reputation', 'You swore, and then you did the other thing.',
  'Nobody takes your promise in a deal, and no Oath card can join your deck. Your Foul cards deal 2 more: there is nothing left to be careful of. Outlaws know you for one of theirs.', 'No word to give, and nothing to hold you back.',
  { s: 'quest unknown', r: 'keyword', m: 'number door cost', k: 'outlaw' });
boon('giant-killer', 'Giant-Killer', 1, 'reputation', 'It was bigger than you. They tell it bigger still.',
  'Any enemy whose maximum Health is more than twice yours starts the fight with 5 Fear.', 'The big ones have heard of you.',
  { d: 'mid', s: 'boss quest', r: 'body keyword', m: 'trigger' });
boon('friend-of-the-commons', 'Friend of the Commons', 1, 'reputation', 'They will hide you in the hayloft. They will not fight for you.',
  'Prices in town and outcast places are a quarter less. Common folk under arms (levies, deserters, starving men) break 4 Health sooner. Every hold takes 5 coin more from you at the gate.', 'The poor are on your side. The castles have noticed.',
  { f: 'town outcast', s: 'quest door', r: 'place nature coin', m: 'trade ender cost' });
boon('kings-man', 'King’s Man', 1, 'reputation', 'You did the crown a service. The crown remembers, in its way.',
  'Hold places take no levy from you. Anyone who Serves a lord takes your yield for a quarter of your purse. In outcast places every enemy is one level higher.', 'The law is gentle with you. The lawless are not.',
  { f: 'hold town', s: 'quest boss', r: 'nature place ending law', m: 'law ender hunted', k: 'lawman' });
boon('wolfs-head', 'Wolf’s-Head', 3, 'reputation', 'Cried at the market cross in Stagbridge: anyone may kill you now, as they might a wolf.',
  'The law of the place neither binds you nor protects you: nothing it forbids is forbidden to you, nothing it levies is taken, and nothing it grants is yours. The enemy at every town and hold gate is a lawman, one level higher.', 'No law holds you anywhere. No law shelters you either, and every officer has your description.',
  { d: 'mid', s: 'quest boss', from: 'The Thief-Taker', r: 'law place nature', m: 'law hunted cost', k: 'outlaw', q: 'the-wolfs-head', best: true,
    n: 'Legendary. Turns off the game’s best mechanic for one character, in both directions. Half the laws help; an outlaw loses those too.' });
boon('grave-robber', 'Grave-Robber', 0, 'reputation', 'The dead have no use for it. This is your whole theology.',
  'Ventures in ruins and under the ground hold one more find. Shrines charge you 5 coin more. The Dead are one level higher: they have been told.', 'More from the graves, less from the church, and the Dead know your face.',
  { f: 'ruin under', s: 'venture quest', r: 'place nature', m: 'trade hunted' });
boon('the-butcher', 'The Butcher', 1, 'reputation', 'They yielded. You went on.',
  'Living enemies break 5 Health sooner: they have heard what you do. No enemy will ever accept your yield, and no follower from holy ground will join you.', 'Men break sooner in front of you. Nobody will show you the mercy you did not.',
  { f: 'war', s: 'quest spoils', r: 'ending', m: 'ender cost' });
boon('merciful', 'Merciful', 1, 'reputation', 'Word gets round that you can be surrendered to.',
  'A broken enemy pays 5 coin more. When you break an enemy without killing it, the next living enemy in the same place breaks 3 Health sooner. Kill an enemy who had broken, and it is gone.', 'Sparing one makes the next quicker to give in.',
  { s: 'quest spoils', r: 'ending', m: 'ender trade cost' });
boon('witch-named', 'Witch-Named', 1, 'reputation', 'Somebody said it in the market. That is all it takes.',
  'Your curse cards give 1 more Hex, and hedge-witches charge you half. Shrines are closed to you until you pay 10 coin in penance at each. The Witchfinder’s trail starts a step nearer.', 'The old trade welcomes you. The church has opened a file.',
  { f: 'uncanny outcast town', s: 'unknown quest', r: 'type place', m: 'number trade hunted', k: 'witch' });
boon('twice-bought', 'Twice-Bought', 1, 'reputation', 'Everybody knows your price. Some of them are the enemy.',
  'A hired enemy (a sellsword, a toll-man, a bruiser, the Free Company) may be bought off in the middle of a fight: pay 1 coin for every 2 Health it has left, and it walks. It counts as broken and leaves no spoils. Your own followers’ wages are 1 coin more.', 'Hired men can be outbid in the middle of the work. So, they assume, can you.',
  { f: 'war town', s: 'quest spoils', r: 'coin nature ending', m: 'ender trade cost' });

// ---- scars
boon('one-eye', 'One Eye', 1, 'scar', 'You see half of everything. The half coming at you.',
  'You see what kind of move the enemy shows, but not its number. Your attacks deal 2 more, and your cards that give Fear give 2 more.', 'You hit harder and frighten more, and never quite know how hard they will hit back.',
  { f: 'war', s: 'spoils unknown', r: 'intent keyword', m: 'number cost' });
boon('lame-leg', 'Lame Leg', 0, 'scar', 'It tells you when rain is coming. It tells you a great deal.',
  'You cannot yield: there is no running on it. You are Wounded at 9 Health lost in a round, not 7.', 'Harder to Wound. No way out of a fight but through.',
  { f: 'war wild', s: 'spoils unknown', r: 'ending burden', m: 'ward cost' });
boon('burned-hand', 'Burned Hand', 1, 'scar', 'It will not close properly. It opens well enough.',
  'No card is ever Held for you. Thrown effects happen twice.', 'You cannot keep a card back. What you throw away, you throw hard.',
  { f: 'war town', s: 'spoils unknown', r: 'keyword nerve', m: 'rule cost' });
boon('rope-scarred', 'Rope-Scarred', 1, 'scar', 'They cut you down too soon. Or not soon enough.',
  'While you are at 8 Health or less you have 1 more Effort. Lawmen know the mark: prices in town are a quarter more.', 'Dangerous when nearly dead. Marked for anyone who looks at your neck.',
  { f: 'town hold', s: 'unknown quest', r: 'body', m: 'rule trade cost' });
boon('plague-marked', 'Plague-Marked', 1, 'scar', 'It took the rest of the house. It looked at you and moved on.',
  'The Pox cannot join your deck, and sickness in a place does nothing to you. You pass for a leper whether you wish to or not: every follower’s wages are 1 coin more.', 'The sickness has had its try. People keep their distance all the same.',
  { f: 'outcast town', s: 'unknown door', r: 'burden follower place', m: 'ward trade cost', k: 'leper' });
boon('flayed-back', 'Flayed Back', 0, 'scar', 'Forty less one. You counted. There was nothing else to do.',
  'Your maximum Health is 2 lower. The first Dread that would join your deck in each place does not. You pass for a penitent.', 'A little less of you, and a little less left to fear.',
  { f: 'hold holy town', s: 'unknown spoils', r: 'burden body', m: 'ward cost', k: 'penitent' });
boon('old-arrow', 'Old Arrow', 2, 'scar', 'The head is still in there. The leech said leave it. Mostly right.',
  'Old Arrow is in your deck for good: nothing lifts it.', 'A wound that never leaves, and reminds you how to hit.',
  { f: 'war wild', s: 'spoils unknown', r: 'burden type', m: 'card burden cost', best: true,
    cards: [card('b_old_arrow', 'Old Arrow', 'burden', 3, null, 'Cannot be played. While it is in your hand, your first attack this round deals 6 more. Unplayed: lose 1 Health.', 'Cannot be played. While it is in your hand, every attack this round deals 4 more. Unplayed: lose 1 Health.', { k: 'unplayed', n: 'A burden worth drawing. It can be upgraded, like a card, by anyone who upgrades cards.' })] });
boon('grey-overnight', 'Grey Overnight', 1, 'scar', 'You saw it. Your hair knew before you did.',
  'Your Nerve holds 1 more. You cannot rest in ruins or in uncanny places: you do not sleep there.', 'More Nerve. No sleep where the world is thin.',
  { f: 'uncanny ruin under', s: 'venture unknown', r: 'nerve place', m: 'number cost' });
boon('skull-cracked', 'Skull-Cracked', 2, 'scar', 'There is a soft place now. Sometimes the light comes in through it.',
  'At the start of every round, one card in your hand, chosen by chance, costs 0. You forget faces: an enemy shown plainly at the roads is only hinted to you.', 'Each round something comes free. You no longer recognise who is waiting.',
  { f: 'war', d: 'mid', s: 'spoils unknown', r: 'deck road', m: 'rule cost' });
boon('lost-fingers', 'Lost Fingers', 2, 'scar', 'Three, from the sword hand. You learned to do everything the other way.',
  'Your hand slot takes off-hand gear only: you may carry two off-hand pieces. No weapon’s card may join your deck from the hand slot.', 'Two shields, or a shield and a lantern, or two knives. Never a sword again.',
  { f: 'war town', d: 'mid', s: 'spoils unknown', r: 'gear', m: 'rule cost' });

// ---- vows
boon('vow-of-poverty', 'Vow of Poverty', 1, 'vow', 'Give it away. It was only ever lent.',
  'At every gate, give away all but 15 coin. Each time you give 10 or more, your maximum Health rises by 1. Shrine services cost you nothing.', 'A light purse, free shrines, and a body that hardens with every gift.',
  { f: 'holy', s: 'service', r: 'coin place', m: 'convert trade cost', k: 'coinless penitent' });
boon('vow-of-silence', 'Vow of Silence', 1, 'vow', 'You have not said a word since. It has not been missed.',
  'You take no part in a deal, and your companion cards cost 1 more: nobody can be told anything. Each Litany card grows by 1 more, and your Nerve holds 1 more.', 'Stronger prayer and steadier nerve. You cannot bargain or command.',
  { f: 'holy', s: 'service', r: 'keyword follower nerve', m: 'number cost' });
boon('vow-of-the-open-hand', 'Vow of the Open Hand', 2, 'vow', 'No iron. The founder managed. The founder was, admittedly, martyred.',
  'Your hand slot stays empty. Your attacks that cost 0 deal 4 more and your guard cards block 2 more. Adds Open Hand to your deck.', 'Fight with nothing in your hand, and be better at it than they expect.',
  { f: 'holy', d: 'mid', s: 'service quest', r: 'gear deck', m: 'card number cost',
    cards: [card('b_open_hand', 'Open Hand', 'attack', 2, 0, 'Oath. Deal 7.', 'Oath. Deal 7. Held.', { s: 'atk', k: 'oath held' })] });
boon('vow-of-vengeance', 'Vow of Vengeance', 1, 'vow', 'You said the name aloud. Now it is a debt.',
  'Sworn against the last enemy who Wounded you. Against that enemy and its kind you have 1 more Effort in the first round. Until it is dead, every rest heals 3 less. When it dies: your maximum Health rises by 2 and your Nerve holds 1 more.', 'An edge against one enemy, poor sleep until it is dead, and a reward when it is.',
  { s: 'service unknown', r: 'quest nature', m: 'rule grow cost' });
boon('barefoot-vow', 'Barefoot Vow', 1, 'vow', 'You will feel every mile. That is what the miles are for.',
  'Your feet slot stays empty. At every holy place take one of two blessings for nothing. The first time you enter each family of place, your maximum Health rises by 1.', 'No boots, a blessing at every shrine, and strength from every new kind of ground.',
  { f: 'holy', s: 'service', r: 'gear place road', m: 'grow road cost', k: 'pilgrim penitent' });
boon('vow-to-bury-the-dead', 'Vow to Bury the Dead', 1, 'vow', 'Everybody you kill, you owe a hole.',
  'After any fight in which you killed, bury them: pay 2 coin or lose 2 Health. Guilt cannot join your deck for a killing. The Dead rest easier near you: they start every fight 5 Health down.', 'A small price on every kill, a clear conscience, and quieter graves.',
  { f: 'holy ruin war', s: 'service', r: 'ending burden nature', m: 'ward trigger cost', k: 'dig' });
boon('fasting-vow', 'Fasting Vow', 0, 'vow', 'Hunger sharpens. Ask anything with ribs.',
  'Food heals you nothing: no bread, no board, no feast. Gain 1 Nerve at every gate.', 'Nerve at every gate, and nothing from any table.',
  { f: 'holy outcast', s: 'service', r: 'nerve', m: 'convert cost', k: 'penitent' });
boon('pilgrims-vow', 'Pilgrim’s Vow', 1, 'vow', 'You said you would go. Out loud, in front of a priest.',
  'When a holy road is offered you must take it. At every holy place you reach, your maximum Health rises by 2 and one burden is lifted. Pass a holy road by and the vow is a Broken Oath in your deck.', 'Holy ground makes you whole, and you may never walk past it.',
  { f: 'holy', s: 'service', r: 'road place burden', m: 'road grow burden cost', k: 'pilgrim' });
boon('blood-brother', 'Blood-Brother', 2, 'vow', 'Two cut palms. It heals to a white line, on both of you.',
  'Sworn to one follower: they take no wages and never leave, and their cards are upgraded. If they die or are lost, two Guilts join your deck and you take the Vow of Vengeance against whoever did it.', 'One follower becomes kin. Losing them will cost what losing kin costs.',
  { d: 'mid', s: 'service unknown', r: 'follower', m: 'deckwork trade burden cost' });
boon('vow-of-the-narrow-road', 'Vow of the Narrow Road', 2, 'vow', 'Fewer things, done better. The order had eleven members at its height.',
  'Whenever you are offered a card as a reward and take none, upgrade one card in your deck. You may buy no card, from anyone, for the rest of the run.', 'Every card refused makes one you have better.',
  { f: 'holy hold', s: 'service quest', r: 'deck', m: 'deckwork cost', best: true, n: 'Upgrade by refusal. The deck stops growing and starts sharpening.' });

// ---- the legendary pact and the mythic blessing
boon('the-tallymans-mark', 'The Tallyman’s Mark', 3, 'pact', 'The Council of Lychbridge has cut you a stick. It hangs between two kings’.',
  'Whenever you draw a Debt, gain 1 Effort. A Debt joins your deck at every gate, and nothing lifts a Debt from you any more.', 'Your debts work for you. There is another one at every gate, and none of them can ever be paid.',
  { d: 'mid', s: 'service unknown', f: 'town outcast uncanny', r: 'burden', m: 'convert burden grow cost', q: 'the-creditors-loan', best: true,
    n: 'Legendary. Debt becomes fuel: each one is a dead card that pays an Effort. The deck fattens by a card a place for the rest of the run, and at 7 Debts the Creditor comes.' });
boon('the-patience-of-stones', 'The Patience of Stones', 4, 'blessing', 'The Bleak Sisters were women once, they say at Ravenden, who learned to wait.',
  'When a round ends you keep every card in your hand, and draw only up to five. Burdens are kept too: a burden in your hand stays there until the fight is over.', 'Nothing in your hand is ever lost. Nothing in your hand ever leaves, either.',
  { d: 'late', s: 'quest', r: 'deck burden keyword', m: 'rule cost', q: 'the-patience-of-stones', best: true,
    n: 'Mythic. Every card is Held, with no draw penalty. The cost is that every burden drawn shrinks the hand for the rest of the fight, so a clean deck is everything and Nerve becomes the only way to clear a clogged hand.' });

// ======================================================================================================================
// SERVICES
// service(id, name, tier, who, how, price, line, text, snag, hint, o). `snag` is the catch, where there is one.
// Seven of these upgrade cards, each by a different road: coin (temper), ink (illuminate), a night without sleep
// (vigil), Health (the master's bout), a soured card (steep), a piece of gear (melt down), wages (school a follower).
// ======================================================================================================================

// ---- smith
service('temper', 'Temper', 0, 'smith', 'price', '12 coin, and 4 more for each card he has tempered for you this run.', 'Heat, hammer, water. He will not be hurried, and charges as if he were.',
  'Upgrade one attack or guard card in your deck.', null, 'A better blow or a better guard, for coin.',
  { f: 'town hold war', s: 'service', r: 'deck type coin', m: 'deckwork trade' });
service('reforge', 'Reforge', 1, 'smith', 'choice', '10 coin.', 'He looks at it a long while. “I can make something of this.”',
  'Name one attack or guard card. He shows three others of the same type and tier: take one in its place. An upgraded card stays upgraded.', 'The card you named is gone whether or not you like the three.', 'Trade a card you are tired of for one of three like it.',
  { f: 'town hold', s: 'service', r: 'deck type', m: 'deckwork' });
service('lighten', 'Lighten', 1, 'smith', 'price', '15 coin.', 'Fuller the blade, thin the rim. Less of it, so more of you.',
  'One card that costs 2 Effort costs 1 from now on. Its numbers fall by a third, rounded down.', 'It is a different card afterwards, and cannot be made heavy again.', 'A heavy card made quick, and weaker for it.',
  { f: 'town hold war', s: 'service', r: 'deck', m: 'deckwork cost', n: 'Hew at 18 for 2 becomes 12 for 1: above the plain rate, and it changes what a round can hold.' });
service('melt-down', 'Melt Down', 1, 'smith', 'price', 'One piece of your gear, of uncommon tier or better. No coin.', 'Everything is iron in the end. He tells you so while he works.',
  'He melts the piece and works the metal into your kit: upgrade two cards. A weapon upgrades attacks, armour or a shield upgrades guards, a charm or a tool upgrades tricks or curses.', 'The gear is gone, with its card if it had one.', 'Turn a piece of gear you have outgrown into two better cards.',
  { f: 'town war', s: 'service', r: 'gear deck', m: 'deckwork convert' });
service('the-wound-smith', 'The Smith Under the Hill', 3, 'smith', 'deal', 'Every Wound in your deck, and one card of his choosing.', 'The smith under Chalk Barrow does not work iron. Iron, he says, has not suffered enough.',
  'He draws every Wound out of your deck and forges them into Scar-Iron, a hand weapon: your attacks deal 1 more for each Wound that went into it. He keeps one card from your deck as his fee; in the deal you may load the scale to steer which.', 'He takes the fee first. Scar-Iron cannot be sold, mended, or melted down, and takes the hand slot until you die.', 'Every Wound you carry, hammered into a blade. He chooses his own payment.',
  { f: 'under uncanny ruin', d: 'mid', s: 'service', r: 'burden deck', m: 'burden convert deckwork cost', best: true,
    n: 'Legendary. He stands once in a run. A character carrying six Wounds walks out with a clean deck and a weapon better than any on a stall; a careful character has nothing to sell him.' });

// ---- leech
service('bleed-and-bind', 'Bleed and Bind', 0, 'leech', 'price', '6 coin a Wound. 5 coin to be dressed.', 'He washes his hands afterwards. It is a start.',
  'Lift one Wound from your deck for 6 coin. Or be dressed for 5 coin: heal 12.', null, 'Wounds closed and Health mended, at the usual rates.',
  { f: 'town war outcast holy', s: 'service', r: 'burden body coin', m: 'burden trade' });
service('the-saw', 'The Saw', 1, 'leech', 'price', '10 coin, and what he takes off.', 'He gives you a strap to bite. He has a drawer full of straps.',
  'Lift every Wound, Deep Wound, Bleeding and Grave-Rot from your deck at one sitting.', 'Your maximum Health falls by 4, and you leave with a scar: Lame Leg or Lost Fingers, his choice.', 'Everything that is wrong with you, gone at once. He keeps a part.',
  { f: 'war town outcast', s: 'service', r: 'burden body', m: 'burden cost' });
service('poppy-and-rest', 'Poppy and Rest', 1, 'leech', 'price', '8 coin, and a day.', 'You will sleep. Things will happen. You will not be at them.',
  'Heal to your maximum Health and gain 1 Nerve.', 'You sleep through the next place to go in this stay: that step is lost, whatever it held.', 'Whole again, and a step of the place gone while you slept.',
  { f: 'town outcast holy', s: 'service', r: 'body place', m: 'convert road cost' });
service('sell-blood', 'Sell Blood', 0, 'leech', 'price', '5 Health a cupping, twice at most.', 'He says it is for a countess. It is always for a countess.',
  'Gain 10 coin for each cupping.', 'Health lost this way cannot be healed until you leave the place.', 'Coin for blood, at a fair rate if you can spare it.',
  { f: 'town outcast', s: 'service', r: 'body coin', m: 'convert' });

// ---- shrine
service('lay-it-down', 'Lay It Down', 0, 'shrine', 'price', '9 coin, and 4 more for each card you have laid down this run.', 'There is a box by the altar. Nobody asks what goes into it.',
  'Remove one card from your deck for good. Not a burden: the shrine has other rites for those.', null, 'Leave a card behind you, for a rising price.',
  { f: 'holy', s: 'service', r: 'deck coin', m: 'deckwork trade' });
service('keep-vigil', 'Keep Vigil', 1, 'shrine', 'choice', 'A night on your knees: no coin.', 'Stone floor, one candle, and your own company until dawn.',
  'Upgrade one Oath, Litany or companion card. Or lift one Dread.', 'You do not rest: you heal nothing here, and start the next fight with 1 Nerve less.', 'A night of prayer for a better card or a quieter mind. You will be tired.',
  { f: 'holy', s: 'service', r: 'keyword nerve burden', m: 'deckwork burden cost' });
service('consecrate', 'Consecrate', 1, 'shrine', 'price', '15 coin.', 'Oil, a word, and a cross scratched where it will not show.',
  'One card in your deck gains Litany 2. Not a Foul card.', 'A consecrated card that is played in the same round as a Foul card is a dead card for the rest of that fight.', 'Make one of your cards part of the prayer.',
  { f: 'holy', s: 'service', r: 'keyword deck', m: 'deckwork cost' });
service('renounce', 'Renounce', 2, 'shrine', 'price', '20 coin, and you say it in front of everybody.', 'They make you name each thing. It takes longer than you would like.',
  'Every Foul card leaves your deck. Take one Oath card of two for each, up to 3. If you are Forsworn, you are no longer.', 'A Shame joins your deck. Add a Foul card again in this run and every Oath in your deck breaks on the spot.', 'Give up the dirty work and be sworn in its place.',
  { f: 'holy', d: 'mid', s: 'service', r: 'keyword', m: 'deckwork burden cost' });
service('sanctuary', 'Sanctuary', 1, 'shrine', 'price', '15 coin to the house, and your weapon left at the door for the stay.', 'Forty days, by Saint Wend’s law. Nobody has ever been let stay forty.',
  'Whoever hunts you loses the trail: a vendetta’s clock is set back to its start, and no hunter bars a gate in this place.', 'Your hand-slot weapon and its card are out of your deck until the way out.', 'Shake a pursuer, for a while, by going unarmed.',
  { f: 'holy', s: 'service', r: 'quest gear', m: 'ward law cost' });

// ---- scribe
service('copy-fair', 'Copy Fair', 2, 'scribe', 'price', '30 coin; 45 for a rare card.', 'His hand is better than the original’s. He will say so.',
  'Add a copy of one card in your deck to your deck. Not a signature card, and not a card you already hold two of.', null, 'A second copy of a card you rely on.',
  { f: 'town holy', s: 'service', r: 'deck coin', m: 'deckwork trade' });
service('illuminate', 'Illuminate', 0, 'scribe', 'price', '12 coin, or nothing if you can read and do the dull part yourself.', 'Gold leaf on the capital. Nothing added to the meaning, everything to the effect.',
  'Upgrade one trick or curse card.', 'Doing it yourself takes the step: if you had a choice of services here, you take no other.', 'A better trick or a sharper curse, for coin or for patience.',
  { f: 'town holy', s: 'service', r: 'type deck', m: 'deckwork trade', k: 'read' });
service('palimpsest', 'Palimpsest', 2, 'scribe', 'price', '8 coin.', 'Scrape it, pumice it, write again. The old words show if you tilt it.',
  'Move an upgrade from one card in your deck to another of the same type.', 'The card it came from is scraped thin: it cannot be upgraded again.', 'Take the improvement off one card and put it on a better one.',
  { f: 'holy town', d: 'mid', s: 'service', r: 'deck type', m: 'deckwork cost' });
service('forge-a-writ', 'Forge a Writ', 1, 'scribe', 'check', '15 coin, and how good it is depends on him.', 'He practises the signature on a scrap first. Then he eats the scrap.',
  'For the next 3 places you carry a writ: any levy the law of a place takes at the gate is waived. The odds that it passes are shown; Wits and a real seal to copy each improve them a step.', 'Where it fails, the enemy at that gate is a lawman, one level higher, and the writ is gone.', 'Paper that gets you past the gate-tax, if it is good enough.',
  { f: 'town', s: 'service', r: 'law attr', m: 'law charge', k: 'writ' });

// ---- moneylender
service('a-loan', 'A Loan', 0, 'lender', 'price', 'A Debt in your deck for each loan.', 'He is delighted to help. It is the delight that should worry you.',
  'Gain 25 coin and a Debt. A second loan at the same table: 20 coin more, and a second Debt.', 'At 4 Debts in your deck his men come looking.', 'Coin now, a dead card until it is paid.',
  { f: 'town', s: 'service', r: 'coin burden', m: 'convert burden hunted' });
service('settle-up', 'Settle Up', 0, 'lender', 'price', '12 coin a Debt.', 'He counts it twice, and is sorry to see you go.',
  'Remove one Debt from your deck for each 12 coin paid. Clearing the last one sets back the Creditor’s trail to its start.', null, 'Pay off what is in your deck, a Debt at a time.',
  { f: 'town', s: 'service', r: 'burden coin', m: 'burden trade' });
service('pawn', 'Pawn', 0, 'lender', 'price', 'One piece of gear or one relic, left with him.', 'A ticket, a shelf, and a date written very small.',
  'He gives you three fifths of its price in coin. Any moneylender in any town will give it back for four fifths, within 5 places.', 'After 5 places it is sold. A wanted relic he will not touch.', 'Coin today for something you can buy back, if you are quick.',
  { f: 'town', s: 'service', r: 'gear coin road', m: 'trade road' });
service('consolidate', 'Consolidate', 1, 'lender', 'deal', 'A fee of 5 coin, and what the scale decides.', 'Many small debts are a worry. One large one is a relationship.',
  'Every Debt in your deck is folded into one card, The Great Debt. In the deal, what you load (coin, a pledge of gear, a promise) lowers what it takes each time it is drawn.', 'The Great Debt can be cleared only all at once: 10 coin for each Debt that went into it.', 'Many dead cards become one. It is a heavier one.',
  { f: 'town', s: 'service', r: 'burden coin', m: 'burden deckwork',
    cards: [card('s_great_debt', 'The Great Debt', 'burden', 3, null, 'Cannot be played. When drawn, pay 1 coin for each Debt folded into it, or lose 1 Effort this round.', 'Cannot be played. When drawn, pay 1 coin for every 2 Debts folded into it, or lose 1 Effort this round.', { g: 'burden' })] });
service('stand-surety', 'Stand Surety', 1, 'lender', 'price', 'He pays you 15 coin.', 'Somebody else’s debt, your name under it. What could that cost?',
  'Carry a stranger’s Debt in your deck for 5 places. If they pay, as most do, it leaves your deck and you keep the fee.', 'One time in four they run. The Debt is yours then, and so are the men who were looking for them.', 'Paid to carry another man’s debt. He will probably honour it.',
  { f: 'town outcast', s: 'service', r: 'burden coin', m: 'burden trade hunted' });

// ---- fence
service('no-questions', 'No Questions', 0, 'fence', 'price', 'He buys at half price, and pays full price for anything wanted.', 'He does not ask where it came from. He already knows.',
  'Sell gear and relics at half their price, not a third. A wanted relic sold here stops being your problem. He has one piece for sale unseen, uncommon or rare, at 20 coin: you learn what it is when you have paid.', 'What you sell here cannot be bought back anywhere.', 'A better price for anything, and the only buyer for what is being looked for.',
  { f: 'town outcast', s: 'service', r: 'coin gear', m: 'trade ward' });
service('buy-a-name', 'Buy a Name', 1, 'fence', 'price', '25 coin.', 'A dead man’s papers, out of Kettlehaven. He died of something that is not catching.',
  'Lose one reputation or brand of your choice. Or, for the next 3 places, pass for a knight, a pilgrim, or an officer of the law.', 'The gleeman, if you keep one, will not sing the new name. A hunter already on your trail is not fooled.', 'Be somebody else, on paper, for long enough.',
  { f: 'town outcast', s: 'service', r: 'attr', m: 'door charge' });

// ---- hedge-witch
service('take-it-off-you', 'Take It Off You', 0, 'witch', 'choice', 'No coin. 3 Health, or a card.', 'She holds out a hand. “Give it here. Somebody has it coming.”',
  'Lift one burden of any kind from your deck. Pay with 3 Health, or offer her two cards from your deck: she keeps one.', 'She uses what she takes. The next enemy you meet in an uncanny place starts with that burden’s worth of Guard: 6.', 'Any burden, gone. She wants paying in something other than money.',
  { f: 'uncanny outcast wild', s: 'service', r: 'burden body deck', m: 'burden convert', k: 'witch' });
service('pass-it-on', 'Pass It On', 2, 'witch', 'choice', '8 coin, and somebody to give it to.', 'A burden cannot be destroyed. It can be handed over. Decide who you dislike.',
  'Move one burden out of your deck. Onto a follower: their card costs 1 more from now on. Onto the next enemy you fight: it starts with 6 Hex, and a Guilt joins your deck.', 'A follower who is given a second burden leaves, and takes neither back.', 'Your burden becomes somebody else’s. You choose whose.',
  { f: 'uncanny outcast', d: 'mid', s: 'service', r: 'burden follower', m: 'burden cost' });
service('steep', 'Steep', 1, 'witch', 'price', 'No coin.', 'Into the pot with it. Something comes out stronger. Something always pays.',
  'Upgrade any one card in your deck. Another card, chosen by chance from the same type, is soured: it costs 1 more Effort for the rest of the run.', 'With only one card of that type in your deck, there is nothing to sour, and she takes 6 Health.', 'A free upgrade, paid for by a card you did not choose.',
  { f: 'uncanny wild', s: 'service', r: 'deck type', m: 'deckwork cost' });
service('a-charm-against', 'A Charm Against', 0, 'witch', 'price', '8 coin.', 'She asks what is in there. You had better know.',
  'Name a nature: the Dead, the Bodiless, the Fearless, or those who Serve a lord. For the rest of this place, every enemy of that nature starts with 6 Hex.', 'Name wrong and the 8 coin bought a bag of feathers.', 'Protection against one kind of enemy, if you know what kind is coming.',
  { f: 'uncanny wild outcast', s: 'service', r: 'nature road', m: 'trigger sight' });
service('unknot', 'Unknot', 2, 'witch', 'price', '12 coin.', 'Every curse is a knot in something. She has small strong fingers.',
  'One cursed relic you carry loses its cost for the next 3 places, and keeps what it gives.', 'When the three places are done the curse comes back with what it missed: its cost is taken twice at the next gate.', 'A cursed thing made quiet, for a while.',
  { f: 'uncanny outcast', d: 'mid', s: 'service', r: 'gear', m: 'ward cost charge' });

// ---- camp and road
service('the-masters-bout', 'The Master’s Bout', 1, 'camp', 'wager', '6 Health a bout: he does not pull his blows.', 'He teaches the way he was taught. He points to the scar.',
  'Stake 6 Health and name a card you played in your last fight: it is upgraded. Stake 12 and name two.', 'Health lost here can Wound you like any other: 12 at once does.', 'Learn a card better, at the cost of a beating.',
  { f: 'war hold town', s: 'service', r: 'body deck', m: 'deckwork convert' });
service('the-siege-master', 'The Siege-Master', 1, 'camp', 'price', '30 coin for the stone, 12 for the fire-pots.', 'He pats the trebuchet the way another man pats a horse.',
  'Before the boss of this place: for 30 coin a stone goes over the wall first, and he starts at three quarters of his Health with no Guard in the first round. For 12 coin, fire-pots: he starts with 6 Fear.', 'Only where a boss stands behind a wall or a line: hold and war places.', 'Soften the last fight of a place before you walk into it.',
  { f: 'war hold', s: 'service', r: 'place coin', m: 'trigger trade' });
service('the-drill-yard', 'The Drill Yard', 2, 'camp', 'wager', 'No coin. You stake the fight.', 'Fight without it. If you do not miss it, you never needed it.',
  'Name one card: it is sealed out of your deck for the rest of this place. Beat the boss without taking a Wound and it is gone for good.', 'Take a Wound from the boss and the card comes back, and stays: it can never be removed.', 'Cut a card for nothing, by proving you can win without it.',
  { f: 'war hold', d: 'mid', s: 'service', r: 'deck burden', m: 'deckwork cost', best: true });
service('school-a-follower', 'School a Follower', 1, 'camp', 'price', 'Three times that follower’s wages. 8 coin for one who takes none.', 'A week with a sergeant, a priest, or a thief, as the case requires.',
  'Upgrade one follower’s card.', 'A follower who has been schooled knows their worth: their wages rise by 1 coin.', 'A better companion, who knows it.',
  { f: 'war town hold holy', s: 'service', r: 'follower coin', m: 'deckwork trade' });

// ======================================================================================================================
// THE PROCESS: how to make more
// ======================================================================================================================
const PROCESS = {
  // what the prototypes pay for a point, so that a new entry can be priced
  rates: [
    '1 Effort buys about 7: Strike deals 7, Guard blocks 7. 0 Effort buys about 4 (Brace). 2 Effort buys about 18 (Hew). A round is 3 Effort, so about 21 points; a fight is about five rounds, so about 100.',
    '1 Nerve is a whole new hand: worth about 1 Effort when the hand was bad, nothing when it was good.',
    'A Wound is a dead draw: about a fifth of a round each time it comes up, and 6 coin to mend. A burden that cannot be mended is worth about 12 coin of harm.',
    'Coin: a fight pays 10 to 30. Healing is 12 Health for 5 coin. A card laid down is 9 coin, a card upgraded 12, a card copied 30.',
    'One level of enemy is about 5 to 9 more Health on it and 1 to 2 more on every blow: worth about 8 Health to you over a fight.',
    'A follower’s wages over a ten-place run are 20 to 40 coin: a companion card may sit a point or two above the plain rate because it is being paid for twice.',
  ],
  budget: [
    { tier: 0, name: 'Common', price: '6 to 9 coin', wages: '0 to 3 coin a place',
      worth: 'About 2 points a round (10 a fight), or one ward against one named harm, or one key.',
      rule: 'May be a plain number. No drawback. Should still say something about who carries it: a key, a family of place, a slot it competes for.',
      example: 'Arming Sword: attacks deal 1 more. Kettle Helm: Wounded at 8, not 7.' },
    { tier: 1, name: 'Uncommon', price: '14 to 22 coin', wages: '1 to 4 coin a place, or a fifth of spoils',
      worth: 'About 4 points a round while its condition holds (20 a fight), with the condition true about half the time; or one use in each place of something that changes a choice.',
      rule: 'Must read something (a card type, a burden, a keyword, Nerve, a follower, the law, the enemy’s move). A small drawback is allowed and not required.',
      example: 'Marked Ring: three types in a round, 1 more Effort next round. Outrider’s Boots: see each law at the roads.' },
    { tier: 2, name: 'Rare', price: '38 to 44 coin', wages: '5 to 10 coin a place, or a third of spoils',
      worth: 'About 1 Effort a round when it is on (35 a fight).',
      rule: 'Must be off about a third of the time, or carry a standing cost worth about half of what it gives. A player should sometimes leave it on the stall.',
      example: 'Plate of Proof: every attack loses 3, and you draw 4. Lodestone: your card opens every fight, and so does a burden.' },
    { tier: 3, name: 'Legendary', price: 'Not on an ordinary stall. A fence asks 80 to 90 and gives 40.', wages: 'No coin: a demand that steers the roads',
      worth: 'About 2 Effort a round, or one rule of the fight or of the road bent for the rest of the run.',
      rule: 'Named, and one copy in a run. Comes from a boss, a parting, or a quest. Its cost can be managed and never removed: a hunter, a clock you can see, a slot that will not open again. A long run should meet one or two.',
      example: 'The Hollow Mail: no Wound ever again, and 1 maximum Health gone each time. Wolf’s-Head: no law binds or shelters you.' },
    { tier: 4, name: 'Mythic', price: 'Never priced', wages: 'No coin: a clock on the run itself',
      worth: 'Not counted in points. It replaces a rule, and the rest of the run is built round it.',
      rule: 'One of a kind, about one entry in fifty. A name people in the world would know. Its cost cannot be bought off or outrun. Never a bigger number on a common effect: if it can be described as “like X but more”, it is a legendary.',
      example: 'Even-Hand: every attack is a guard and every guard an attack, and it never strikes first. The Black Charter: carry a law with you.' },
  ],
  // the costs that have been used to pay for rare and better, so a new one can be chosen and not repeated
  costs: [
    'Closes a slot, or makes a piece impossible to take off', 'Counts an attribute lower, or as 0', 'A named hunter who rises a level each time', 'A burden at every gate, or every third',
    'A visible count that ends in a fight', 'A smaller hand, or one card fewer in the first round', 'Void for good on a Foul card', 'A family of place closed, or made worse',
    'Followers leave, cost more, or will not join', 'Maximum Health, a point at a time', 'Less Nerve to hold', 'Heavy: it eats the carrying count',
    'It helps the enemy too (both sides lose Guard, both are warned)', 'It only works in answer (never in a round where the enemy does not attack)', 'A place loses a step, or gains a fight', 'The law stops sheltering you',
  ],
  recipe: [
    'Start from a decision, not a noun. Write the sentence “with this, the player will now want to…” and finish it. If the end of the sentence is “hit harder”, it is a common or it is nothing.',
    'Choose what it reads. Open the taxonomy table and take a row with a low count: the rarest readings (the law, the roads, how a fight ends, another piece of gear) make the entries people remember.',
    'Choose what it does. Avoid the commonest pairings in the table (a keyword read into a number; a place read into a ward).',
    'Set the tier from the budget. Over budget: add one cost from the list of costs, or move it up a tier. Under budget: give it a key, or let it read a second thing.',
    'Give it somebody. Who made it, who wants it back, who would be ashamed to be seen with it: that sets fits, source, and from, and for a relic it chooses the twist.',
    'Write the hint first: kinds of gain and risk, no numbers. If the hint is dull, the entry is dull. Then the rules text with real numbers, then one line of flavour, fourteen words at most.',
    'If it adds a card: the card must be worth a place in the deck. A conditional card is fine; when its condition holds it should clearly beat the plain rate. Write its upgraded form at once, and make the upgrade a change in how it plays (a cost, a keyword, a drawback removed) before it is a bigger number.',
    'Name two other entries, in any catalogue, that it gets better or worse beside. If there are none, it is an island: rewrite it.',
    'Run the tests below. Then put it down for a day and cut it if you cannot remember what it did.',
  ],
  tests: [
    'The number test: describe it aloud without using a number. If nothing is left, it is “+N to something”, and twenty of those count as one entry.',
    'The road test: does carrying it make any of three roads more or less attractive? The best entries do.',
    'The refusal test (rare and up): can you describe a character who should leave it lying? If not, add a cost.',
    'The key test: is there a plain word in it (light, dig, pilgrim, writ) that a door or a law could ask for?',
    'The second-copy test: would two of them be twice as good? Then it is a number. Would two be pointless, or dangerous? Then it is a rule, and probably better.',
    'The table test: can the hint be said across a table in one breath?',
    'The grief test (followers): is there a moment when the player would be sorry to lose them, and a thing the player might do anyway?',
  ],
  byKind: {
    gear: ['Pick the slot by what it must compete with, not by what the thing is: a lantern in the off hand costs a shield.', 'A two-handed weapon closes the off hand; that is a cost, so it may sit a little over budget.', 'Goods are a count and a deed: say how many, and what one use does.', 'Sets are three pieces at most, and each piece must be worth wearing alone.'],
    relic: ['Write what it gives. Then choose the twist and write the cost as a separate sentence: heavy (the carrying count), wanted (who, and what they do at which gate), cursed (the one more thing it does), owed (to whom, and when the account falls due).', 'A wanted relic names a hunter from the opponents list and a family of place where the hunter is strong.', 'A heavy relic should be worth a follower who carries, or the handcart.', 'An owed relic should have a way to settle the account that is itself a small quest.'],
    follower: ['Four parts, always: a card (or two for rare and up), a deed outside fights, a demand, a breaking point.', 'The deed outside fights should be a key or a sight: something a door, a law, or the roads can use.', 'The demand is seldom only coin. Coin and a place they will not go; no coin and a share; no coin and a rule.', 'The breaking point is a thing the player might really want to do. “Leaves if you die” is not a breaking point.', 'Give one in five an ending that is not a quarrel: they graduate, go home, lie down, are delivered. A parting is a good source for a legendary.'],
    boon: ['A blessing can be lost by a named deed. A training cannot be lost. A reputation cuts two ways and is read by places. A scar takes something and gives something of a different kind. A vow closes an option the player would otherwise use and pays at a steady rate.', 'Reputations should name the family of place that loves them and the one that hates them.', 'A scar is best when what it takes changes what the player sees (the number on a move, a face at the roads) and not only a number on the sheet.'],
    service: ['State the price exactly. A free service always has a snag worth about what the coin would have been.', 'Every service is one of the resolution kinds: a price, a deal, a wager, a check, a choice. Most are a price; the memorable ones are not.', 'For deck work, say which cards it can touch (a type, a keyword, a cost) so that no one service does everything.', 'For burdens, prefer moving and changing to deleting: somebody else should end up holding it.'],
  },
  upgrades: {
    rule: 'Every card has one upgraded form, and a card is upgraded once (Master-Stroke is the single exception in the list).',
    writing: ['First choice: change the cost (2 to 1, 1 to 0, or free under a condition).', 'Second: add a keyword that changes when it is played (Held, Litany, Thrown).', 'Third: remove the drawback or widen the condition.', 'Last: a bigger number, and then by about a third, not by one.', 'Never let the upgrade remove the decision the card asked for.'],
    roads: [
      ['temper', 'Coin, at a smith: attacks and guards'], ['illuminate', 'Coin or patience, at a scribe: tricks and curses'], ['keep-vigil', 'A night without rest, at a shrine: Oaths, Litanies, companions'],
      ['the-masters-bout', 'Health, in a yard: a card you played in your last fight'], ['steep', 'Free, at a witch: and another card is soured'], ['melt-down', 'A piece of gear, at a smith: two cards'],
      ['school-a-follower', 'Wages, anywhere with a teacher: a follower’s card'], ['palimpsest', 'Moves an upgrade from one card to another'], ['field-anvil', 'A relic: one upgrade a place, in place of resting'],
      ['journeyman-smith', 'A follower: one upgrade every second place, five in all'], ['practised-hand', 'A training: the card you played six times in a place'], ['vow-of-the-narrow-road', 'A vow: one upgrade for every card reward refused'],
      ['anointed', 'A blessing: every Oath counts as upgraded, until a Foul card'], ['master-stroke', 'A legendary training: one card upgraded twice'], ['indenture', 'A relic: free the bound follower and their cards are upgraded'], ['blood-brother', 'A vow: the sworn follower’s cards are upgraded'],
    ],
  },
  // effect ideas not used by any entry above. kind is where it would most naturally live.
  unused: [
    ['gear', 'A cloak under which the first card you play in a fight counts as every type at once.'],
    ['gear', 'A closed helm that hides your state: enemies whose moves read your Wounds, your Health or your purse cannot read them.'],
    ['gear', 'A weapon that takes a notch for each different nature it has killed, and deals 1 more for each notch.'],
    ['gear', 'A shield that sends shot back: a shot or thrown move it stops entirely is dealt to the enemy.'],
    ['gear', 'Boots that walk a place backwards: the boss stands at the gate at the gate’s level, and the gate enemy at the way out at the boss’s.'],
    ['gear', 'A charm that feeds on broken enemies: when one breaks, gain Guard equal to the Fear that was on it, kept into the next fight.'],
    ['gear', 'A weapon whose card is a different card in every family of place.'],
    ['gear', 'A ring that makes every Unplayed effect happen twice.'],
    ['gear', 'A scaling ladder in the pack: in a hold you come in at the second step, and the gate enemy is met later from behind, with no Guard.'],
    ['gear', 'A sand-glass charm: Weariness comes at round 5 for both sides, and for the enemy it is a lost move.'],
    ['gear', 'A staff-sling that reads Nerve: every Nerve you spend also deals 5.'],
    ['gear', 'A livery coat: you count as one of the band you are fighting until you first strike, and it loses its first round.'],
    ['gear', 'A scold’s bridle: put on a broken enemy, he cannot give warning, and the next fight in the place starts with the enemy unready.'],
    ['relic', 'A caged finch: under the ground every unknown step is shown, until the air kills it and a Dread joins your deck.'],
    ['relic', 'A millstone: twice heavy, and worth 90 coin to the first town at late depth that has lost its mill.'],
    ['relic', 'A chess set: before each boss, a game played as a wager shows two of his moves, or loses you a piece of gear.'],
    ['relic', 'A saint’s foot that chooses your road for you, and heals you at every gate you did not choose.'],
    ['relic', 'A sealed letter you are paid, at the tenth gate, for never having opened; every gate before it offers a reason to.'],
    ['relic', 'The hangman’s ledger: the crown pays 2 coin for every enemy killed and nothing for any spared.'],
    ['relic', 'A jar of leeches: Bleed put on you by an enemy heals you at the end of the fight in place of harming you during it.'],
    ['relic', 'A map with a hole burned in it: one family of place is never offered again, and another is offered twice as often.'],
    ['relic', 'Half a tally stick: somebody in the realm owes you. Find the other half at a stall and collect.'],
    ['relic', 'A skep of bees on your back: heavy, honey at every rest, and any enemy that closes with you takes 2.'],
    ['relic', 'A mangonel’s throwing arm: heavy, worth 40 coin in any siege camp, and one stone’s worth of ruin to a hold’s boss if you carry it to his wall.'],
    ['follower', 'The twin of an enemy you killed, who does not know it was you. Their card grows every place. So does what they have worked out.'],
    ['follower', 'A hangman’s widow who knows every knot: Irons never hold, and she leaves if you hand anybody to the law.'],
    ['follower', 'One who speaks with the Dead: against a Dead enemy the first round may be a deal in place of a round of fighting.'],
    ['follower', 'A wet-nurse with somebody’s heir: every hold reacts to the child, one way or the other, and you do not know which until the gate.'],
    ['follower', 'A mute bell-ringer whose card can be played only in a round where it is the single card you play, and is worth three.'],
    ['follower', 'A debtor working off what he owes you: free, weak, better every place, and gone when the sum is worked off unless you forgive it first.'],
    ['follower', 'A rival who travels with you and takes the door you did not. At some gate, one of you bars the other’s road.'],
    ['follower', 'Two men and a small mangonel: a companion card that winds up as an enemy does, and lands next round for a great deal.'],
    ['boon', 'A reputation that holds only in the family of place where it was earned, and counts double there.'],
    ['boon', 'A second ambition, carried beside the first: finish one and the other becomes a Broken Oath.'],
    ['boon', 'Moon-eyed: under the ground you see the enemy’s next two moves; in daylight, none in the first round.'],
    ['boon', 'A vow never to strike first: 5 Guard at the start of every round until the enemy has attacked, and no attack card before then.'],
    ['boon', 'Either-handed: the first card of a round costs 1 less if its type differs from the first card of the round before.'],
    ['boon', 'Excommunicate: holy places are closed to you, and no law of an uncanny place binds you.'],
    ['boon', 'A scar placed by the blow that made it: one attribute counts 2 higher and another 1 lower, decided by what the enemy was doing.'],
    ['boon', 'A blessing that passes to whoever kills you: something for the next run to hunt.'],
    ['boon', 'A favour owed by a boss you spared: once, in a later boss fight, his own card is in your hand.'],
    ['service', 'A ransom-broker: sell a prisoner now for less, or buy back a follower who was taken.'],
    ['service', 'A map-maker: pay to see the roads after next, two choices ahead.'],
    ['service', 'A condemned man who, for 10 coin to his widow, takes one of your burdens to the gallows with him.'],
    ['service', 'A confessor who never lifts a burden and always changes it: Guilt for Dread, Dread for Debt, Debt for a Promise.'],
    ['service', 'A brander: burn a reputation in as a scar. It can never be lost, and counts double.'],
    ['service', 'A broker who buys an upgrade back off a card for half its price.'],
    ['service', 'An armourer’s fitting: move one piece of gear to a different slot, at a cost to what it does.'],
    ['service', 'A bone-setter who breaks a scar back into a Wound, which a leech can then mend.'],
    ['gear', 'A boss’s own card as spoils: in place of his gear, take the move he beat you with into your deck, with an upgraded form of its own.'],
  ],
  // what is assumed and what is not settled
  open: [
    'The law of the place is read through four verbs (forbids, levies, grants, bends fights). The place catalogue’s laws are richer than that; each reward that names the law should be checked against the laws as written.',
    'Helms, gauntlets and cloaks are filed under body and off hand, with altSlot naming the slot they would move to if head, hands and back are split off.',
    'Depth bands and “one danger” are defined in RULES because no prototype defines them yet.',
    'Renown (the Name stat of the last playable) is not used here: reputations do its work.',
    'Kept Guard (The Standing Wall, Arming Doublet) and steady upgrade engines (Field Anvil, the Journeyman Smith, Practised Hand) are the likeliest things to break the numbers.',
    'A few entries move a fight without removing one (Herald’s Tabard, War Horn). They were written to respect the rule that combat is not optional; they should be the first tested against it.',
    'Legendary and mythic pieces have no rank picture: the art manifest stops at rare.',
  ],
};

const api = { FAMILIES, DEPTHS, TIERS, KINDS, SLOTS, ALT_SLOTS, SOURCES, TWISTS, BOON_SUBS, WHO, READS, MECH, KEYS, RULES, REWARDS, PROCESS };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Rewards = api;
})(typeof self !== 'undefined' ? self : this);
