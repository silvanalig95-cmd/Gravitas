// Gravitas — the places catalogue, as data. A design document, not rules: nothing here is wired into the game.
// A place is where a road leads: it decides which enemies, events, wares and rewards can appear, and it has one law
// that holds for the whole stay. A stay is three to seven steps: the fight at the gate, then columns that alternate
// between places to go and fights, then a harder fight at the way out.
// KINDS are the kinds of place. STATES are conditions that can lie over a place and change it. MECHANISMS is every
// law mechanism used or proposed, so a new law can be checked against the old ones. RECIPE, CHECKLIST and DEPTH are
// the process for making more. places.md is written from this file by make-places.js: change the data, not the page.
// Numbers are set against play/road/world.js and play/road/fight.js: Health 20 to 40, 3 Effort and 5 cards a round,
// a Wound at 7 Health lost in a round, a fight worth 10 to 30 coin, a bed 3, a mending 6, a card laid down 9.
// Enemy ids are those of design/combat/catalogue.js (FOES) and play/road/fight.js (FOES); new ones are in NEW_FOES.
(function (root) {
'use strict';

// ---- the shared words
const FAMILIES = {
  town:    { name: 'Town',    line: 'Where people still live together, and what that costs.' },
  hold:    { name: 'Hold',    line: 'Walls, and the men paid to stand on them.' },
  holy:    { name: 'Holy',    line: 'Ground somebody swore was different.' },
  wild:    { name: 'Wild',    line: 'Nobody’s land, which means anybody’s.' },
  ruin:    { name: 'Ruin',    line: 'What was built to last, lasting.' },
  war:     { name: 'War',     line: 'Where the armies are, or were this morning.' },
  under:   { name: 'Under',   line: 'Below the ground, where the light is yours to bring.' },
  water:   { name: 'Water',   line: 'Crossings, coasts, and what the water keeps.' },
  uncanny: { name: 'Uncanny', line: 'A place that should not be there, and is.' },
  outcast: { name: 'Outcast', line: 'Where the people go whom the other places will not have.' },
};
const DEPTHS = { early: 'Early', mid: 'Mid', late: 'Late', any: 'Any depth' };
// how often a kind of place lies on the roads. A legendary place is a rare, named kind that a long run will usually
// meet once. A mythic place is one of a kind: a single named location, with a condition on finding it.
const TIERS = ['Common', 'Uncommon', 'Rare', 'Legendary', 'Mythic'];
const TIER_COLOURS = ['grey', 'blue', 'gold', 'ember', 'black opal and royal purple'];
// what a column of the stay is. A 'go' column holds places to go: its nodes are doors, services and unknowns.
const COLUMNS = { gate: 'The fight at the gate', go: 'Places to go', fight: 'A fight, chosen from those shown', wayout: 'The harder fight at the way out' };
const STEP_KINDS = { door: 'Three doors: take one, the others close', service: 'A single service', unknown: 'Unknown: a “?” that hides an event' };
const HOW = { choice: 'Choice', check: 'Check', clock: 'Clock', deal: 'Deal', venture: 'Venture', wager: 'Wager', price: 'Price' };
// what a road card may say a place holds. Kinds of gain, never numbers.
const HOLDS = {
  gear: 'Gear', card: 'A card', coin: 'Coin', mending: 'Mending', rest: 'Rest', follower: 'A follower', rumours: 'Rumours', relic: 'A relic',
  trade: 'Trade', lesson: 'A lesson', blessing: 'A blessing', laid: 'Something laid down', curse: 'A curse', food: 'Food', wager: 'A wager',
  title: 'A title', passage: 'Passage', errand: 'An errand', change: 'A change in you', asked: 'What you ask for', worse: 'Something worse',
};
// where a law holds. all: every step, the gate fight and the way out included. out: everything after the gate fight,
// the way out included. inside: between the gate fight and the way out, and in neither.
const LAW_HOLDS = { all: 'From the gate fight to the way out', out: 'After the gate fight, the way out included', inside: 'Between the gate and the way out' };
const TILT = { helps: 'Helps', hurts: 'Hurts', both: 'Cuts both ways' };

// ---- opponents the places need that the combat catalogue does not have. One line on how each fights.
// art: the placeholder picture in art/manifest.json that would stand for it, or null.
const NEW_FOES = {};
function foe(id, name, stage, art, line, fights) { NEW_FOES[id] = { id, name, stage, art, line, fights }; }
foe('reeves-champion', 'The Reeve’s Champion', 2, 'bruiser', 'Trial by combat is still law in all eight realms, and every town keeps a man for it.',
  'Armour 2. He keeps the town’s peace: if you bought off a fight inside, he opens with 14 Guard and a sneer. If you bought none, he salutes, and breaks at 15 Health, not 8.');
foe('slavers', 'The Slaver and His Crew', 3, 'slaver', 'Ketil buys the prisoners nobody will ransom, and pays for them on the quay at Ormness.',
  'Band of 4, 13 Health each. His Net takes a companion’s card out of your deck for this fight, and the next Net takes another. Yield, and he keeps one follower. Slain, the hold opens: a follower freed.');
foe('toll-breaker', 'The Toll-Breaker', 2, 'toll-breaker', 'Penda has the far end of Coldwater Bridge, where there is no toll, and collects it.',
  'One maul. Guard above 10 is wasted on it: the blow goes through whatever is left. If the bridge-reeve was paid in full he has no quarrel worth dying for, and breaks at half Health.');
foe('crossbowmen', 'The Crossbowmen', 2, 'crossbowman', 'Two of them, spanning in turn. One is always loaded.',
  'A bolt every round (9), with no wind-up to spoil. They need room: after any round in which you deal 12 or more, they miss a round finding it.');
foe('men-at-arms', 'The Men-at-Arms', 2, 'man-at-arms', 'Paid, fed, armoured, and bored: there are not many left of whom all four are true.',
  'Band of 3 with Armour 2, 16 Health each. The hurt man steps back: they cannot lose more than one man’s worth of Health in a round.');
foe('levy', 'The Levy', 1, 'levy-spearman', 'Called up for forty days, some time last year.',
  'Band of 6, 7 Health each. They break when two are down, unless a sergeant is in the same place: then they do not break at all, and he is the one you should have hit.');
foe('gaoler', 'The Gaoler', 3, 'gaoler', 'He keeps the cells under Bascor, and every key on his ring fits something better left shut.',
  'Each round he turns a key: one card in your hand, your choice, is locked away until the fight ends. He has 5 keys. He hits hardest when your hand is smallest: 4 more for each card locked.');
foe('relic-thief', 'The Relic-Thief', 1, 'relic-thief', 'He believes in Saint Velian, and more in what Hazel Priory will pay for a finger of him.',
  'He runs. Each round he does not lose 8 Health he is a step further off; at three steps he is gone, with the spoils. Break him and the relic is yours, to keep or to carry back.');
foe('wildman', 'The Wildman', 1, 'wildman', 'Somebody’s son once. The wood has him now.',
  'Health 30. He learns as an animal learns: any move that reached your Health he makes again next round; any that did not, he never makes twice.');
foe('flagellants', 'The Flagellants', 2, 'flagellant', 'Somebody’s sins spoiled the harvest. They have begun with their own and want company.',
  'Band of 4, 12 Health each. Each round every man standing loses 2 Health and their blows grow by 2. They never break. Left alone behind Guard for five rounds, they fall down by themselves.');
foe('inquisitor', 'The Inquisitor', 3, 'inquisitor', 'Canon Ulvan of Thessane only asks questions, and asks each of them twice.',
  'Each round he names a kind of card. Play one of that kind and his Brand that round deals 6 more. Three rounds running without the named kind, and he must release you: the fight ends, neither won nor lost.');
foe('fallen-paladin', 'The Fallen Paladin', 3, 'fallen-paladin', 'Six hundred of the Vigil went to Hoar Field. He walked home, and the light came with him.',
  'Armour 4. Each round he heals as much as you guarded. Take the blow, and he bleeds like anyone.');
foe('verderer', 'The Verderer', 2, 'hound-keeper', 'Edmer knows every deer in Hazel Chase by sight, and now he knows you.',
  'Health 34, and 8 more for each Trespass. He opens with one aimed shot (18) for each Trespass, round after round, none of them to be spoiled, before he draws his knife (9).');
foe('bog-witch', 'The Bog-Witch', 3, 'bog-witch', 'Tola of Heronhithe does not curse. She puts things where they sink, for one family or another.',
  'Health 52. Each round, the first card you play goes into the bog until the fight ends. Play your worst card first, every round, and she takes nothing you will miss.');
foe('the-pack', 'The Winter Pack', 3, null, 'They came south through Snow Gap the winter the fires at Redward went out, and are in no hurry.',
  'Band of 5, 9 Health each. A worry (4 a wolf) while you hold Guard; a rush (7 a wolf) on any round after one you ended with none. The bite is 2 heavier for each Wound in your deck. They break when two are left, and come back.');
foe('revenant-knight', 'The Revenant Knight', 3, 'revenant-knight', 'King Ormund set a knight at each of his three doors, and died without relieving them.',
  'The Dead, Armour 3. Three moves in an order that never changes: Salute (10 Guard, no attack), Cut (14), Overhand (a wind-up, Spoil 10, then 24). Learn it in the first fight and it is true in the last.');
foe('grave-bride', 'The Grave-Bride', 3, 'grave-bride', 'Eadgyth came to the Winter Minster to marry the earl’s son, and was walled in wearing the dress.',
  'The Dead, Health 60. Each round she takes 1 card from your hand and holds it; they come back when she falls. Let her take a companion’s card and she takes nothing else for two rounds.');
foe('knocker', 'The Knocker', 2, 'lantern-ghost', 'At Stormsump and at Scarlode it taps before a fall, once for every man who will be under it.',
  'Bodiless. One knock: a light blow next round (8). Three knocks: the roof (a wind-up, Spoil 12, then 22). Without light you cannot count the knocks: in the dark its moves are hidden.');
foe('beggar-king', 'The Beggar King', 3, null, 'Othen the Lame takes a tenth of every bowl in Morvar and has never held one.',
  'He does not fight; his court does. Band of 7, 6 Health each, and while one of them stands he takes no harm. At any time you may pay 3 coin, and one of them sits down.');
foe('bone-saint', 'The Bone-Saint', 4, 'bone-saint', 'Hollowness prayed to her for thirty years to make the earl lie down, and she has got up herself.',
  'The Dead. It answers prayer: each curse or Litany card you play heals it 4. Plain steel it must meet with Guard like anything else. It is beaten by ordinary means and by nothing else.');
foe('ferryman', 'The Ferryman', 2, 'ferryman', 'He has rowed Yew Sound since before there was a bishop, and he remembers every fare.',
  'Health 44. He fights only with what you paid him: the cards you gave up on the boat, played back at you in the order you paid them, 2 a round. Paid nothing, he does not bar the way out, and whoever waited on the far bank does.');
foe('wreck-crew', 'The Wrecked Crew', 2, null, 'The crew of the Good Hope, aground off Arness by a false light, and looking at your lamp.',
  'Band of 6, 8 Health each. They start with three men down, and one finds his feet each round. Finish it before they are all standing.');
foe('cult-acolytes', 'The Acolytes', 2, 'cult-acolyte', 'Five hoods, five candles. One of them is somebody’s daughter.',
  'Band of 5, 7 Health each, a candle to each. While three or more candles burn, your curses do nothing to them. Put two out and they are frightened children.');
foe('cult-hierophant', 'The Hierophant', 3, 'cult-hierophant', 'He was a canon at Thessane, and had the key to the wrong cupboard.',
  'Health 58. Each round he turns you 1 place round the ring: Might to Finesse, Finesse to Wits, Wits to Will, Will to Presence, Presence to Might. Every round the same deck is paid by a different number.');
foe('the-host', 'The Host', 3, null, 'Every window of his house on Fallow Moor is lit, and nobody local has been in it twice.',
  'Health 70. He never strikes first. At each round’s end he returns, in one blow, exactly the Health your attacks took from him that round. Hex does not offend him.');
foe('outlaw-chief', 'The Outlaw Chief', 2, 'outlaw-chief', 'Varnek was a captain at Stoneward until he walked out with the gate money and sixty men.',
  'He fights in front of his men, and they count: for each man you spared in the camp his Rally (heal 8) fails once; for each you killed there his blows deal 2 more. He cannot be offered your hand.');
foe('plague-doctor', 'The Plague Doctor', 3, 'plague-doctor', 'The Council pays Master Aubent by the day to say there is no plague in Marvane.',
  'Health 62. The rod: you may not play an attack card in a round until you have played a guard card. Each of his blows that reaches your Health adds a black card to the village’s deck.');
foe('townsmen', 'The Townsmen', 2, 'torchbearer', 'Decent people, with torches, in a year when every town has somebody to blame.',
  'Band of 8, 5 Health each. Brave together: while 5 or more stand, their blows deal 2 more. Put 3 down in one round and the rest remember their suppers.');
foe('assassin', 'The Assassin', 3, 'assassin', 'Melisent of Corsane is paid in advance, by aldermen, and has never had a complaint.',
  'One blow (30), on a round she chose before the fight began: the second to the fifth, hidden. Each round you end holding 10 Guard or more, you learn one round it is not.');

// ---- the kinds of place
const P3 = ['gate', 'go', 'wayout'], P4 = ['gate', 'go', 'go', 'wayout'], P5 = ['gate', 'go', 'fight', 'go', 'wayout'],
  P6 = ['gate', 'go', 'fight', 'go', 'go', 'wayout'], P7 = ['gate', 'go', 'fight', 'go', 'fight', 'go', 'wayout'];
const steps = (columns, note) => ({ n: columns.length, columns: columns.slice(), note: note || null });
// a place inside a place: its name, its step kind, what it tends to hold, how it is usually settled, and who stands there (a picture)
const L = (name, step, holds, how, who) => ({ name, step, holds, how: how || null, who: who || null });
// what bars the road in, or the way out: where on the map, which enemies, and the line the road card shows.
// The gate lists its enemies easiest first. The way out lists the guardian first, then those who stand in for it at
// other depths: the bossTwist is written for the guardian, and the part of it that reads the law holds for the others.
const bar = (at, foes, line) => ({ at, foes, line });
const KINDS = {};
function k(id, name, family, depth, tier, line, d) {
  KINDS[id] = Object.assign({ id, name, family, depth, tier, line, best: false, danger: 2, hint: '', lawName: '', lawKind: '', lawHolds: 'all', lawTilt: 'both', law: '', lawNote: null,
    deepens: null, condition: null, after: null, steps: null, locations: [], fightsAt: [], gate: null, gateHidden: false, wayout: null, bossTwist: '', parting: null, foes: [], newFoes: [], holds: [], names: [], alsoCalled: null, leadsTo: [], doubt: null }, d);
}

// ---------------------------------------------------------------- town
k('hamlet', 'Hamlet', 'town', 'early', 0, 'Forty souls, one well, and no change for silver.', {
  danger: 1, hint: 'Rest, mending, small troubles. Coin is little use here; a strong back is.',
  lawName: 'A day’s work', lawKind: 'price-in-body', lawHolds: 'inside', lawTilt: 'both',
  law: 'Nobody here has change for silver. Every price in the hamlet is paid in labour: 1 Health for each 3 coin asked, rounded up. Coin buys nothing.',
  lawNote: 'Health is the purse, so a high maximum Health is wealth and a hurt character is poor. Labour cannot take you below 1 Health. Once in the stay a follower may work in your place: the price is paid, and their card is out of your next fight.',
  steps: steps(P4),
  locations: [
    L('The Well-Head', 'unknown', 'Gossip, a child nobody claims, now and then worse', 'choice'),
    L('The Reeve’s Barn', 'service', 'A bed in the straw, and a Wound seen to', 'price'),
    L('The Forge', 'service', 'A plain blade, a mended strap, an old soldier’s one lesson', 'price', 'smith'),
    L('The Boundary Stone', 'door', 'A quarrel to judge: a favour, or a grudge', 'choice'),
    L('The Threshing Floor', 'door', 'A wrestling match for a name, a meal for the loser', 'wager'),
    L('The Midwife’s House', 'service', 'Salve, and what she knows about everyone', 'price', 'herbwife'),
    L('The Common', 'unknown', 'A stray dog, a stranger, a strip nobody will plough', 'choice'),
  ],
  gate: bar('The Lane In', ['deserter', 'beggars', 'footpad'], 'A man in the hedge who has not eaten since the war.'),
  wayout: bar('The Far Field', ['poacher', 'drunkknight', 'bailiffs'], 'Whoever the hamlet is more afraid of than you.'),
  foes: ['deserter', 'beggars', 'footpad', 'cutpurses', 'hedgewitch'],
  holds: ['rest', 'mending', 'follower', 'rumours'],
  names: ['Harrow', 'Netherby', 'Dunthorpe', 'Crowstead', 'Ashwick', 'Withern', 'Mireham', 'Oldstead', 'Rookby', 'Sallowden'],
  leadsTo: ['village', 'market-town', 'kings-forest', 'heath', 'ford', 'wayside-shrine', 'gallows-hill', 'barrow-field'],
});
k('village', 'Village', 'town', 'early', 0, 'A church, a mill, a reeve, and a long memory for strangers.', {
  danger: 1, hint: 'A mill, a reeve’s court, a brawl for a purse. Nobody dies inside the bounds.',
  lawName: 'The reeve’s peace', lawKind: 'first-blood', lawHolds: 'inside', lawTilt: 'both',
  law: 'No killing inside the bounds. Every fight between the gate and the way out is to first blood: whoever loses 10 or more Health in one round has lost. Nobody dies, and the loser pays the winner 8 coin.',
  lawNote: 'One clean exchange decides it. A heavy blow or a stack of Hex wins outright, and a slow deck must guard every round until it can strike. An enemy beaten this way is broken, not slain: Ransom pays, Guilt does not come. Your own Wound line still stands at 7.',
  steps: steps(['gate', 'go', 'fight', 'go', 'fight', 'wayout'], 'Two fights under the peace. The second runs straight on to the bridge, where the peace stops.'),
  locations: [
    L('The Mill', 'service', 'Flour, a bed in the loft, the miller’s thumb on the scale', 'price'),
    L('The Reeve’s Court', 'door', 'A fine to pay, a case to plead, a writ to carry', 'deal', 'magistrate'),
    L('The Alehouse', 'door', 'A wager, a rumour, a hand for hire', 'wager'),
    L('The Churchyard', 'unknown', 'A burial, a confession, something dug up', 'choice', 'hedge-priest'),
    L('The Smithy', 'service', 'Gear bought or mended', 'price', 'smith'),
    L('The Pound', 'unknown', 'A stray: a dog, a horse, a child', 'choice'),
    L('The Tithe Barn', 'door', 'Grain to guard, or to lift', 'check'),
  ],
  fightsAt: ['The Green', 'The Alehouse Yard'],
  gate: bar('The Bounds', ['bailiffs', 'tollmen', 'cutpurses'], 'The reeve’s men want to know your business. All of it.'),
  wayout: bar('The Mill Bridge', ['drunkknight', 'poacher', 'hedgeknight'], 'Outside the bounds, the peace is nobody’s concern.'),
  foes: ['beggars', 'drunkknight', 'cutpurses', 'preacher', 'footpad', 'champion'],
  holds: ['rest', 'trade', 'coin', 'rumours'],
  names: ['Bennoch', 'Kettlewick', 'Aldersham', 'Yarrowden', 'Longstead', 'Stonethorpe', 'Elderwick', 'Coldham', 'Marrowby', 'Quillham'],
  leadsTo: ['hamlet', 'market-town', 'abbey', 'keep', 'kings-forest', 'ford', 'old-road', 'battlefield'],
});
k('market-town', 'Market town', 'town', 'any', 0, 'Everything is for sale, and some of it is real.', {
  hint: 'Trade, a lesson, a bed. Trouble here can be paid to go away.',
  lawName: 'The peace of the market', lawKind: 'buy-off', lawHolds: 'out', lawTilt: 'helps',
  law: 'Steel stays sheathed inside the walls. Once during your stay, a fight can be bought off for 40 coin.',
  lawNote: 'A fight bought off pays no spoils and teaches nothing, and the way out can be bought like any other. The Branded pay a quarter more, as for everything. For Hire loses its 4 coin with the fight.',
  deepens: 'Mid: 40 coin. Early: 30. Late: 60, and the Reeve’s Champion remembers it.',
  steps: steps(P5, 'Seven steps in late depth: a second fight and a third column of places.'),
  locations: [
    L('The Stalls', 'service', 'Wares, gear, a card', 'price', 'smith'),
    L('The Well', 'unknown', 'Whoever is waiting there for someone like you', 'choice'),
    L('The Leech’s Door', 'service', 'A Wound mended, at a price', 'price'),
    L('The Shrine', 'unknown', 'A saint, a beggar, a hand in your purse', 'choice'),
    L('The Guildhall Vault', 'door', 'What the guilds lock up, and who watches it', 'venture'),
    L('The Fencing-Master’s Yard', 'service', 'A lesson that hurts', 'price', 'duelist'),
    L('The Counting-House', 'door', 'A loan, a debt bought, a ledger altered', 'deal'),
    L('The Knucklebone Tables', 'door', 'The house always wins. You are not playing the house', 'wager'),
  ],
  fightsAt: ['The Back Lanes', 'The Fighting Pit'],
  gate: bar('The Gate', ['tollmen', 'cutpurses', 'bailiffs', 'taxfarmer'], 'They take what the gate is worth to you.'),
  wayout: bar('The Way Out', ['reeves-champion', 'pitfighter', 'thieftaker', 'headsman', 'tourney', 'trialchampion'], 'The town’s man, paid to see strangers off.'),
  foes: ['cutpurses', 'beggars', 'knifeman', 'pitfighter', 'duellist', 'champion', 'bailiffs'],
  holds: ['trade', 'gear', 'card', 'rest', 'mending'],
  names: ['Coldbury', 'Ravorn', 'Wolfmarket', 'Dunbury', 'Greygate', 'Ashbury', 'Kettlemere', 'Stonemarket', 'Corsane', 'Elderbury'],
  leadsTo: ['village', 'walled-city', 'port', 'keep', 'toll-bridge', 'abbey', 'fair-of-thieves', 'old-road', 'pilgrim-road'],
});
k('walled-city', 'Walled city', 'town', 'mid', 1, 'Ten thousand people, and one gate that still closes.', {
  hint: 'The best gear and the best leeches. Your steel is sealed at the gate.',
  lawName: 'Peace-bonded', lawKind: 'cards-sealed', lawHolds: 'inside', lawTilt: 'both',
  law: 'At the gate the watch seals your steel. Your 3 strongest attack cards (highest tier, then highest cost) are out of your deck for every fight inside the walls, and come back for the way out. Nobody inside may draw freely either: enemies within the walls deal 3 less with every attack.',
  lawNote: 'Curses, tricks, guards and companions are not steel, so a Crone walks in whole and a Sworn walks in half-armed. A Forged Seal or Presence 4 keeps one of the three unsealed. A weapon’s signature card is sealed first.',
  steps: steps(P7),
  locations: [
    L('The Cloth Hall', 'service', 'Gear of a better kind, at a city price', 'price'),
    L('The Guild of Leeches', 'service', 'Wounds, the Pox, and what it costs', 'price', 'plague-doctor'),
    L('The Moneylenders’ Row', 'door', 'Coin now, a Debt later', 'deal'),
    L('The Watch-House', 'door', 'A bounty to take, a fine to pay, a man to bail', 'choice', 'gaoler'),
    L('The Fencing School', 'service', 'A card taught, a bad habit unlearned', 'price', 'duelist'),
    L('The Minster Steps', 'unknown', 'Beggars, preachers, and whoever works the crowd', 'choice', 'heretic-preacher'),
    L('The Sinks', 'unknown', 'What the city keeps below its streets', 'venture'),
    L('The Scriveners’ Lane', 'door', 'A forged seal, a letter to carry, a name looked up', 'deal'),
  ],
  fightsAt: ['The Shambles', 'The Wall Walk'],
  gate: bar('The Barbican', ['bailiffs', 'sergeant', 'taxfarmer'], 'A sergeant, a brazier, and a pot of sealing wax.'),
  wayout: bar('The Postern', ['thieftaker', 'captain', 'assassin'], 'Your steel is handed back. You will want it.'),
  foes: ['knifeman', 'cutpurses', 'duellist', 'greysister', 'beggars', 'sergeant', 'pitfighter'],
  holds: ['gear', 'card', 'mending', 'trade', 'worse'],
  names: ['Carrowgate', 'Greyminster', 'Kingsgarth', 'Blackminster', 'Ravenmoot', 'Marrowgate', 'Elderholm', 'Wenlow', 'Highgarth'],
  leadsTo: ['market-town', 'port', 'cathedral-close', 'castle', 'cistern', 'old-road', 'the-liberty', 'old-capital', 'siege-camp'],
});
k('port', 'Port', 'town', 'mid', 1, 'Salt, tar, and a customs man with clean hands.', {
  hint: 'Goods from everywhere, hands for hire, passage by sea. The customs man counts your purse.',
  lawName: 'Customs', lawKind: 'declare-purse', lawHolds: 'inside', lawTilt: 'both',
  law: 'Declare your purse at the gate and pay 1 coin in every 10 you declare. Inside the port you can spend only what you declared. Coin you earn inside is yours to spend freely, and pays no duty.',
  lawNote: 'A wager on your own appetite: declare low and the best thing on the quay may be out of reach. Undeclared coin is sealed until the way out. With Finesse 4, a Forged Seal, or a thief among your followers, 15 coin goes past the customs man unseen. The Branded are searched: they declare everything.',
  steps: steps(P5),
  locations: [
    L('The Customs House', 'door', 'A seized cargo for sale, a duty to dodge, a writ', 'deal', 'magistrate'),
    L('The Chandlers’ Quay', 'service', 'Rope, lantern, salve, goods for the pack', 'price'),
    L('The Crane Wharf', 'door', 'A load on the treadwheel crane: work, cargo, or something dropped', 'check'),
    L('The Sailors’ Rest', 'door', 'Hands for hire, a wager, news of far roads', 'wager', 'hired-blade'),
    L('The Factor’s Office', 'service', 'Passage by sea: the next roads drawn from any coast', 'price'),
    L('The Fish Stairs', 'unknown', 'What the tide and the press-gang leave', 'choice'),
    L('The Shipwrights’ Yard', 'service', 'A shield, a hull’s worth of nails, gear mended', 'price', 'smith'),
    L('The Hulks', 'unknown', 'Men kept below decks, and the reason', 'choice', 'slaver'),
  ],
  fightsAt: ['The Rope-Walk', 'The Low Quay'],
  gate: bar('The Customs Gate', ['tollmen', 'taxfarmer', 'sergeant'], 'He will count it twice. He is paid by the count.'),
  wayout: bar('The Harbour Mouth', ['jarl', 'slavers', 'captain', 'creditor'], 'Whoever came in on the tide looking for cargo.'),
  foes: ['cutpurses', 'knifeman', 'drowned', 'reavers', 'pitfighter', 'slavers'],
  holds: ['trade', 'gear', 'follower', 'rumours', 'passage'],
  names: ['Saltmere', 'Sallowhaven', 'Corbiestaithe', 'Wrackmouth', 'Durnask', 'Gullhaven', 'Tarhaven', 'Sorrowmouth', 'Eelhithe', 'Marrowhithe'],
  leadsTo: ['wreckers-coast', 'salt-marsh', 'ferry', 'market-town', 'walled-city', 'wreck', 'fair-of-thieves', 'toll-bridge'],
});
k('old-capital', 'Old capital', 'town', 'late', 3, 'Tavian’s banner and Sigeric’s on one wall, and the crown under neither.', {
  danger: 3, hint: 'Rare arms, office, the tombs of kings. Two masters: you wear one badge or pay for none.',
  lawName: 'Two badges', lawKind: 'choose-a-law', lawHolds: 'inside', lawTilt: 'both',
  law: 'At the gate, pin on 1 badge of 2, or none; it cannot be changed. The Regent’s: every price is halved, and you fight only the Bishop’s people. The Bishop’s: mending and the lifting of burdens are free, and you fight only the Regent’s men. Bare: every price is doubled, both sides are in the pool, and each side pays you 8 coin for a fight won against the other.',
  condition: 'There is one old capital. It is met once in a run at the most.',
  lawNote: 'The Regent’s men serve a lord and wear Armour; the Bishop’s people are Fearless and sing. Choose by your deck as much as by your purse: Fear and a Forged Seal work on one side only, heavy blows and Hex on the other. The Oathbound wears the badge of whoever holds the oath, or none.',
  steps: steps(P7),
  locations: [
    L('The Empty Throne', 'unknown', 'A crown’s leavings, a claim, something sitting where no one should', 'choice'),
    L('The Mint', 'door', 'Coin, clipped or true, and the dies that strike it', 'venture'),
    L('The Regent’s Table', 'door', 'Office, a writ, a bounty, a place at court', 'deal', 'castellan'),
    L('The Bishop’s Almonry', 'service', 'Mending, and burdens lifted', 'price', 'abbess'),
    L('The Armourers’ Street', 'service', 'Rare harness and blades', 'price', 'smith'),
    L('The College of Heralds', 'service', 'A name recorded, a lesson, a lineage bought', 'price'),
    L('The Royal Tombs', 'unknown', 'Kings buried with more than they needed', 'venture'),
    L('The Lists', 'door', 'A stake against a champion', 'wager'),
  ],
  fightsAt: ['The Processional Way', 'The Bridge of Heads', 'The Old Exchequer'],
  gate: bar('The King’s Gate', ['sergeant', 'deacon', 'thieftaker'], 'Two sets of guards, watching each other more than you.'),
  wayout: bar('The Traitors’ Gate', ['trialchampion', 'flayedprior', 'mute', 'lastlord'], 'Whichever side you did not choose has had time to hear of it.'),
  foes: ['sergeant', 'men-at-arms', 'thieftaker', 'captain', 'taxfarmer', 'deacon', 'greysister', 'flagellants', 'palesaint', 'assassin'],
  holds: ['gear', 'relic', 'card', 'mending', 'title', 'worse'],
  names: ['Kingsrest', 'Aldcrown', 'Thronemoot', 'Old Wend', 'Highmoot', 'Crownhithe', 'Dunmoot', 'Sorrowgate'],
  leadsTo: ['castle', 'cathedral-close', 'the-liberty', 'catacomb', 'dead-city', 'sacked-town', 'old-road', 'walled-city'],
});

// ---------------------------------------------------------------- hold
k('toll-bridge', 'Toll bridge', 'hold', 'early', 0, 'One way across, and a man who bought the right to count what crosses.', {
  danger: 1, hint: 'A crossing and little else. The toll is reckoned on what you carry.',
  lawName: 'By the head and by the load', lawKind: 'tax-on-deck', lawHolds: 'out', lawTilt: 'hurts',
  law: 'The toll is counted on what you carry. Before the way out, pay 1 coin for every card in your fight deck and 3 for every follower. For each 5 coin you are short, the bridge-reeve keeps a card: the newest in your deck first.',
  lawNote: 'A lean deck crosses cheap, and every card taken on the bridge raises the bill. Burdens are counted as cards and he will not take one in payment. A card laid down here saves a coin on top of what it does for the deck.',
  steps: steps(P3),
  locations: [
    L('The Toll-House', 'service', 'A card laid down for a fee, and a stamped pass', 'price'),
    L('The Bridge Chapel', 'service', 'A blessing for the crossing, a burden heard', 'price', 'hedge-priest'),
    L('The Carters’ Inn', 'door', 'A bed, a wager, news of both banks', 'choice'),
    L('Under the Arches', 'unknown', 'Those who cross without paying', 'choice'),
    L('The Pedlar’s Pitch', 'door', 'A tray of small things, and one wrapped thing', 'price'),
    L('The Weigh-Beam', 'door', 'Goods to carry over for somebody, for a share', 'deal'),
  ],
  gate: bar('The Chain', ['tollmen', 'footpad'], 'A chain, three staves, and a toll that went up this morning.'),
  wayout: bar('The Far Bank', ['toll-breaker', 'drunkknight', 'sergeant'], 'A second collector, with no office and a maul.'),
  foes: ['tollmen', 'cutpurses', 'footpad', 'deserter'],
  holds: ['rumours', 'rest', 'laid', 'trade'],
  names: ['Gallowbridge', 'Longspan', 'Chainbridge', 'Grey Toll', 'Mirebridge', 'Stonearch', 'Wolfbridge', 'Kettle Toll', 'Sorrow Bridge', 'Widow’s Span'],
  leadsTo: ['market-town', 'village', 'keep', 'ford', 'kings-forest', 'old-road', 'hamlet', 'ferry'],
});
k('watchtower', 'Watchtower', 'hold', 'early', 1, 'Built to watch a border that has since moved.', {
  hint: 'A climb, a fight on every stair, and a long view of the roads beyond.',
  lawName: 'From the top', lawKind: 'next-roads', lawHolds: 'all', lawTilt: 'helps',
  law: 'There is one stair: fights, with a single room between, and no way out but the top. Win the top and you see the land: the next roads are 4, not 3, each with its gate enemy, its law and its state shown, and you may have 1 of the 4 drawn again.',
  lawNote: 'The stay pays in knowledge, not goods: it is worth most to a character with a plan and an ambition to route for. The Sight already sees two roads on; with it, two of the four may be drawn again.',
  steps: steps(['gate', 'go', 'fight', 'wayout'], 'One room, then two fights back to back: the tower gives no second rest.'),
  locations: [
    L('The Guardroom', 'service', 'A cot, a brazier, a Wound bound', 'price'),
    L('The Arms Chest', 'door', 'A crossbow nobody claimed, a shield, bolts', 'check'),
    L('The Signal Fire', 'door', 'Light it, and something answers', 'choice', 'torchbearer'),
    L('The Captain’s Roll', 'unknown', 'Who came this way, and who did not come back', 'choice'),
    L('The Store Cellar', 'unknown', 'Stores, a prisoner, something left to starve', 'choice'),
    L('The Pigeon Loft', 'service', 'A message sent ahead: a favour waiting at the next hold or town', 'price'),
  ],
  fightsAt: ['The Second Stair'],
  gate: bar('The Door at the Foot', ['lostsoldier', 'deserter', 'levy'], 'Nobody told him the border had moved.'),
  wayout: bar('The Top', ['fletcher', 'crossbowmen', 'hedgeknight'], 'He can see you coming for the whole of the stair.'),
  foes: ['lostsoldier', 'deserter', 'fletcher', 'crossbowmen', 'levy'],
  holds: ['rumours', 'gear', 'rest'],
  names: ['Greywatch', 'Crowsperch', 'The Lone Finger', 'Coldbeacon', 'Wolfwatch', 'Farsight', 'Ravenperch', 'The Marchstone', 'Bleak Tor', 'Widow’s Watch'],
  leadsTo: ['keep', 'garrison', 'heath', 'moor', 'mountain-pass', 'battlefield', 'old-road', 'barrow-field'],
});
k('keep', 'Keep', 'hold', 'mid', 0, 'Forty men, one well, and pay three months behind.', {
  hint: 'Drill, an armoury, work for a fighter. The castellan lends a card to those who will use it.',
  lawName: 'Lent arms', lawKind: 'lent-card', lawHolds: 'out', lawTilt: 'helps',
  law: 'At the gate the castellan lends you one card of three from his armoury. It is in your deck while you are here. Play it at least once in every fight inside his walls, the way out included, and it is yours. Miss one fight and it goes back on the rack, with 5 coin for the wear.',
  lawNote: 'A thin deck sees the card in every fight; a fat one must dig for it, and Nerve is the shovel. A quick kill is no kindness: finish an enemy before the card comes up and it is lost. The three offered lean to guard cards and Oaths.',
  steps: steps(P5),
  locations: [
    L('The Drill Yard', 'service', 'Might or Finesse, taught the hard way', 'price', 'sergeant'),
    L('The Armoury', 'service', 'What the dead no longer need', 'price', 'smith'),
    L('The Castellan’s Table', 'door', 'A bounty, a writ, a hearing', 'deal', 'castellan'),
    L('The Stocks', 'unknown', 'A deserter with a story, a man worth buying out', 'choice'),
    L('The Barracks', 'service', 'A cot, and a blade for hire', 'price', 'hired-blade'),
    L('The Chapel of Arms', 'door', 'An oath to swear, or to witness', 'choice', 'hedge-priest'),
    L('The Undercroft', 'unknown', 'Stores, prisoners, a sealed door', 'venture', 'gaoler'),
  ],
  fightsAt: ['The Outer Ward', 'The Postern'],
  gate: bar('The Gatehouse', ['bailiffs', 'sergeant', 'hedgeknight'], 'A sergeant with a low opinion of travellers.'),
  wayout: bar('The Sally Port', ['reavers', 'oathbreaker', 'jarl', 'captain'], 'He sends you out against what the keep is afraid of.'),
  foes: ['sergeant', 'hedgeknight', 'duellist', 'drunkknight', 'men-at-arms', 'reavers'],
  holds: ['lesson', 'gear', 'card', 'follower', 'coin'],
  names: ['Greyhold', 'Ironguard', 'Harrow Keep', 'Stonehold', 'Wolfguard', 'Coldkeep', 'Blackhold', 'Ravenkeep', 'Dun Tower', 'Witherhold'],
  leadsTo: ['village', 'market-town', 'garrison', 'castle', 'tourney-field', 'battlefield', 'kings-forest', 'moor', 'toll-bridge', 'mine'],
});
k('garrison', 'Garrison', 'hold', 'mid', 0, 'Some king built the wall, and no king has paid for it in three years.', {
  hint: 'Arms sold by weight, drill, a captain’s pay. Inside, you fight in the line.',
  lawName: 'In the line', lawKind: 'cards-per-round', lawHolds: 'out', lawTilt: 'both',
  law: 'Here you fight in rank. In every fight you may play no more than 3 cards a round, and you begin every round with 5 Guard from the men either side of you.',
  lawNote: 'Three cards a round makes a card that costs nothing worth less and a card that costs 2 worth more: quick hands starve, heavy blows eat. Companions’ cards count toward the three. With Presence 4 you are given the centre of the line: 7 Guard, not 5.',
  steps: steps(P5),
  locations: [
    L('The Quartermaster', 'service', 'Shields, spears, mail, sold by weight', 'price', 'smith'),
    L('The Muster Field', 'service', 'Drill: a guard card, or Might', 'price', 'sergeant'),
    L('The Sutlers’ Row', 'door', 'Drink, dice, salve, a camp-follower’s news', 'wager', 'camp-follower'),
    L('The Punishment Post', 'unknown', 'A flogging to stop, to watch, or to take', 'choice'),
    L('The Captain’s Tent', 'door', 'Pay for a fight nobody else wants', 'deal'),
    L('The Farrier', 'service', 'Boots, straps, a Wound closed with hot iron', 'price'),
    L('The Engine Park', 'door', 'A catapult to crew: a stone thrown at whatever bars the way out', 'check'),
  ],
  fightsAt: ['The Palisade', 'The Ditch'],
  gate: bar('The Picket', ['levy', 'bailiffs', 'sergeant'], 'Six frightened men with spears, and one who is not frightened.'),
  wayout: bar('The Breach in the Wall', ['reavers', 'captain', 'jarl', 'wulfrun'], 'What the wall was built against, coming through it.'),
  foes: ['levy', 'sergeant', 'men-at-arms', 'crossbowmen', 'deserter', 'lostsoldier', 'fletcher', 'siege-wright'],
  holds: ['gear', 'lesson', 'follower', 'coin'],
  names: ['Marchgarth', 'Coldmuster', 'Ironpale', 'The Long Pale', 'Spearhold', 'Wardstone', 'Mustergate', 'Harrowmarch', 'Greymuster', 'Stakewall'],
  leadsTo: ['keep', 'battlefield', 'siege-camp', 'mountain-pass', 'moor', 'old-road', 'burnt-land', 'castle', 'mine'],
});
k('tourney-field', 'Tourney field', 'hold', 'mid', 2, 'Forty tents, one field, and every man’s harness on the table.', {
  hint: 'Harness to win or to lose in the lists. Nobody dies here.',
  lawName: 'Three passes', lawKind: 'fixed-length-fights', lawHolds: 'all', lawTilt: 'both',
  law: 'Every fight on the field lasts 3 rounds, with the enemy’s 3 moves shown from the start. Whoever has lost less Health wins; nobody dies. Before each fight you and your opponent each stake 1 piece of gear, slot for slot: the winner takes both.',
  lawNote: 'Nine Effort, fifteen cards, three known blows. Hex, Litany and Held cards have no time; every point of Guard is a point of the score. You choose which piece you stake, and the slot decides what you can win. With no gear to stake, the stake is 15 coin. A blow that would kill leaves you at 1 Health, beaten.',
  steps: steps(P5),
  locations: [
    L('The Armourers’ Tents', 'service', 'Harness fitted, a lost piece bought back', 'price', 'smith'),
    L('The Heralds’ Table', 'door', 'Enter under your own name, a false one, or somebody’s colours', 'deal'),
    L('The Betting Rail', 'door', 'Coin on yourself, or against', 'wager'),
    L('The Surgeons’ Pavilion', 'service', 'Wounds dressed between passes', 'price'),
    L('The Ladies’ Gallery', 'unknown', 'A favour to wear, and the errand that comes with it', 'choice'),
    L('The Losers’ Row', 'door', 'Forfeit gear going cheap, a squire without a knight', 'price', 'squire'),
    L('The Common Ground', 'unknown', 'A brawl of the unhorsed for whatever is on the grass', 'venture'),
  ],
  fightsAt: ['The Tilt', 'The Barriers'],
  gate: bar('The Challenge Shield', ['drunkknight', 'hedgeknight', 'duellist'], 'Strike the shield and somebody must answer.'),
  wayout: bar('The Last Pass', ['tourney', 'trialchampion'], 'Forty tourneys. One loss, which he will explain.'),
  foes: ['hedgeknight', 'duellist', 'drunkknight', 'pitfighter', 'oathbreaker'],
  holds: ['gear', 'follower', 'coin', 'wager'],
  names: ['The Harrow Lists', 'Kingsmead', 'The Red Meadow', 'Lancefield', 'The Field of Broken Lances', 'Gauntlet Green', 'Saint Aldric’s Meadow', 'Splintermead', 'Heraldsfield'],
  leadsTo: ['castle', 'keep', 'market-town', 'walled-city', 'village', 'old-road', 'fair-of-thieves'],
});
k('castle', 'Castle', 'hold', 'late', 1, 'The lord is just. Ask anyone who is still here.', {
  danger: 3, hint: 'A lord’s favour, rare arms, an oath. Nothing foul passes in his sight.',
  lawName: 'Before the court', lawKind: 'foul-forfeits', lawHolds: 'out', lawTilt: 'both',
  law: 'Everything inside the castle is done in the lord’s sight. Play a Foul card and that fight is forfeit: it ends at once, with no spoils, and you are Branded. Oath cards deal 3 more and block 3 more here.',
  lawNote: 'A dirty deck has dead cards in the castle; an honest one is paid for it, for once. A foul choice at a door counts as a Foul card. Poison in the pack is found at the gate and held until you leave.',
  steps: steps(P6),
  locations: [
    L('The Great Hall', 'door', 'A hearing, a seat, a quarrel between better men', 'deal', 'castellan'),
    L('The Lord’s Armoury', 'service', 'Rare arms, for those the steward likes', 'price', 'smith'),
    L('The Chapel', 'service', 'An oath sworn, a burden heard and lifted', 'price', 'hedge-priest'),
    L('The Solar', 'unknown', 'What the lord’s family wants done quietly', 'choice'),
    L('The Oubliette', 'unknown', 'Someone forgotten on purpose', 'choice', 'gaoler'),
    L('The Mews and Kennels', 'service', 'A hound, and a keeper’s lesson', 'price', 'hound-keeper'),
    L('The Steward’s Counting-Room', 'door', 'An office to buy, a debt to settle', 'deal'),
    L('The Wall', 'door', 'Stand a watch for pay', 'check'),
  ],
  fightsAt: ['The Bailey', 'The Trial Ground'],
  gate: bar('The Drawbridge', ['sergeant', 'hedgeknight', 'thieftaker'], 'Your name, your business, and your knife, in that order.'),
  wayout: bar('The Judgement', ['trialchampion', 'oathbreaker', 'gaoler', 'lastlord'], 'God defends the right. The lord has made sure of God’s champion.'),
  foes: ['sergeant', 'men-at-arms', 'duellist', 'hedgeknight', 'trialchampion', 'gaoler'],
  holds: ['gear', 'follower', 'title', 'laid', 'card'],
  names: ['Castle Wend', 'Dun Carrow', 'Harrowgard', 'Blackmantle', 'Greymantle', 'Castle Aldric', 'Thornkeep', 'Castle Dolour', 'Ironmantle'],
  leadsTo: ['old-capital', 'tourney-field', 'walled-city', 'keep', 'kings-forest', 'gallows-hill', 'siege-camp', 'cathedral-close'],
});

// ---------------------------------------------------------------- holy
k('wayside-shrine', 'Wayside shrine', 'holy', 'early', 0, 'Saint Wend in a niche, a candle stub, and somebody’s unanswered prayer.', {
  danger: 1, hint: 'A prayer, a spring, a short stay. Those who kneel first fight better after.',
  lawName: 'Kneel first', lawKind: 'kneel', lawHolds: 'all', lawTilt: 'helps',
  law: 'In any fight at the shrine you may spend the first round on your knees: play no cards that round, and have 4 Effort in every round after it.',
  lawNote: 'The enemy’s first move is shown before you decide. Kneel through a wind-up or a feint and it is free; kneel through a lance and it is a Wound. Guard from armour still counts while you kneel. The Oathbound kneels for 5 Guard besides.',
  steps: steps(P3),
  locations: [
    L('The Niche', 'service', 'A prayer: Nerve restored, a Dread lifted', 'price'),
    L('The Offering Box', 'door', 'Give, or take', 'choice'),
    L('The Pilgrim’s Bench', 'unknown', 'Whoever is resting there', 'choice', 'pilgrim'),
    L('The Spring', 'service', 'Water that mends, they say', 'check'),
    L('The Votive Tree', 'door', 'Rags, crutches, a blade left in thanks', 'choice'),
    L('The Lean-To', 'unknown', 'A man who gave up everything and has opinions about it', 'choice', 'hedge-priest'),
  ],
  gate: bar('The Stile', ['preacher', 'resurrection', 'footpad'], 'The end is coming. He would like it noted that he said so first.'),
  wayout: bar('The Road Beyond', ['relic-thief', 'madhermit', 'deacon'], 'Somebody leaving faster than a pilgrim should.'),
  foes: ['preacher', 'footpad', 'resurrection', 'relic-thief'],
  holds: ['blessing', 'mending', 'rumours', 'relic'],
  names: ['Saint Hild’s Niche', 'The Weeping Stone', 'Our Lady of the Ditch', 'Saint Neot’s Spring', 'The Crutch Tree', 'Saint Ivo at the Stile', 'The Roadside Martyr', 'Saint Osyth’s Candle', 'The Blind Saint', 'Maren’s Rest'],
  leadsTo: ['pilgrim-road', 'hermitage', 'abbey', 'hamlet', 'village', 'heath', 'barrow-field', 'old-road'],
});
k('hermitage', 'Hermitage', 'holy', 'early', 1, 'One cell, one man, and thirty years of saying nothing.', {
  danger: 1, hint: 'Mending and quiet, and a card laid down. You go in alone.',
  lawName: 'Nothing follows you in', lawKind: 'left-at-the-gate', lawHolds: 'inside', lawTilt: 'both',
  law: 'Nothing follows you into the hermitage. Your followers wait at the gate, and so do your Dread, Guilt and Shame: none of those cards is in your deck while you are here. In the quiet your Nerve holds 1 more, and is full at the start of every step.',
  lawNote: 'One fight on the hill is fought alone and with a clean deck: a haunted character is whole for it, and a well-attended one is not. Wounds and Debts are of the body and the purse and come in with you. What waits at the gate is waiting at the way out.',
  steps: steps(P5),
  fightsAt: ['The Scree'],
  locations: [
    L('The Cell', 'service', 'A card laid down, a lesson in keeping still', 'price', 'hedge-priest'),
    L('The Herb Plot', 'service', 'A Wound mended, salve', 'price'),
    L('The Cold Spring', 'service', 'A burden of the mind washed off for good', 'price'),
    L('The Cave Behind', 'unknown', 'What he came out here to get away from', 'choice'),
    L('The Visitor’s Stone', 'door', 'One question answered: the road ahead, or yourself', 'choice'),
    L('The Bone Shelf', 'unknown', 'The hermits before him, and what they kept', 'venture'),
  ],
  gate: bar('The Goat Track', ['hedgewitch', 'preacher', 'wildman'], 'Something that lives between him and the village.'),
  wayout: bar('The Descent', ['madhermit', 'changeling', 'fenlights'], 'What he keeps out is waiting for whoever leaves.'),
  foes: ['hedgewitch', 'preacher', 'wildman', 'madhermit'],
  holds: ['laid', 'mending', 'blessing', 'lesson'],
  names: ['Brannoc’s Cell', 'The Stylite’s Rock', 'Saint Cuth’s Cave', 'The Silent Croft', 'Anchor Hole', 'Rook Scar Cell', 'Sidwell’s Hollow', 'The Bare Cell', 'Neot’s Ledge', 'Withern Head'],
  leadsTo: ['wayside-shrine', 'pilgrim-road', 'moor', 'mountain-pass', 'heath', 'cave', 'standing-stones', 'hamlet'],
});
k('pilgrim-road', 'Pilgrim road', 'holy', 'any', 0, 'Everyone on it will be forgiven. Most are robbed first.', {
  hint: 'Penitents, relic-sellers, and a shrine at the end. Every blow struck on this road is paid for by the one who strikes it.',
  lawName: 'Answered in kind', lawKind: 'blows-paid-in-blood', lawHolds: 'all', lawTilt: 'both',
  law: 'Each of your attacks deals 3 more damage. Each attack card you play costs you 1 Health.',
  lawNote: 'The cost is for the card, not for each blow of it, and it never takes your last Health. It replaces the stations of the earlier law (coin, blood or a card left along the way, answered at the shrine), which had too many parts and paid too late. Measured in play/game/sim.js: fights on this road are a round shorter and cost more Health each.',
  deepens: 'The numbers hold at every depth: the Health an enemy takes from you grows, and the price of a blow does not.',
  steps: steps(P7, 'Five steps in early depth, with two stations.'),
  locations: [
    L('The First Cross', 'service', 'An offering box and a monk with a tally', 'price'),
    L('The Hospice', 'service', 'A bed, bread, feet washed', 'price', 'abbess'),
    L('The Relic-Sellers’ Booths', 'door', 'A saint’s finger, probably', 'deal', 'relic-thief'),
    L('The Penitents’ Camp', 'unknown', 'Flagellants, a preacher, somebody who wants company', 'choice', 'flagellant'),
    L('The Station of the Stone', 'service', 'Carry the stone to the next station: it costs Health and raises your maximum Health', 'check'),
    L('The Pilgrims’ Ford', 'unknown', 'Someone who cannot cross alone', 'choice', 'pilgrim'),
    L('The Badge-Maker', 'door', 'A pilgrim’s badge: the doors it opens, the eyes it draws', 'price'),
    L('The Last Mile', 'door', 'On your knees, or on your feet', 'choice'),
  ],
  fightsAt: ['The Robbers’ Dip', 'The Narrow Way'],
  gate: bar('The First Milestone', ['footpad', 'preacher', 'resurrection', 'flagellants'], 'The road is holy. The men beside it are not.'),
  wayout: bar('The Shrine Steps', ['deacon', 'flayedprior', 'palesaint', 'weepingsaint', 'finder'], 'Whatever stands between the faithful and the bones.'),
  foes: ['footpad', 'cutpurses', 'preacher', 'flagellants', 'relic-thief', 'greysister', 'knifeman'],
  holds: ['mending', 'blessing', 'card', 'relic', 'follower'],
  names: ['The Way of Saint Orran', 'The Barefoot Road', 'Hild’s Mile', 'The Long Penance', 'The Road of Crutches', 'Saint Wend’s Way', 'The Shriving Road', 'The Candle Road', 'The Way of Ashes', 'Martyrs’ Walk'],
  leadsTo: ['abbey', 'cathedral-close', 'penitents-stair', 'wayside-shrine', 'market-town', 'leper-house', 'hamlet', 'toll-bridge'],
});
k('abbey', 'Abbey', 'holy', 'mid', 0, 'Bread, bells, and a crypt they would rather you left alone.', {
  hint: 'Healing, learning, a sealed crypt. No one may be killed on its ground.',
  lawName: 'Sanctuary', lawKind: 'no-slaying', lawHolds: 'out', lawTilt: 'both',
  law: 'No blood may be spilled to the death on abbey ground. Every enemy here breaks at 10 more Health. Slay one anyway and the brothers shut their doors: every service is closed to you for the rest of the stay, and a Guilt joins your deck.',
  lawNote: 'The last blow needs measuring. Hex ticks at the round’s end and does not stop for mercy, so a curse deck must count. The Dead and the Fearless do not break and may be destroyed freely: the rule protects the living. Fear raises the break point further, as it always does.',
  steps: steps(P5),
  locations: [
    L('The Infirmary', 'service', 'Wounds, the Pox, Grave-Rot; donations are noticed', 'price', 'abbess'),
    L('The Scriptorium', 'service', 'Wits, or a bad habit unlearned', 'price'),
    L('The Chained Shelf', 'door', 'A curse, for those who can read it', 'check'),
    L('The Sealed Crypt', 'unknown', 'Plate, relics, and what was sealed in with them', 'venture'),
    L('The Abbot’s Parlour', 'door', 'A blessing, a confession, a bargain', 'deal'),
    L('The Almonry Gate', 'door', 'The poor, and what they will do for bread', 'choice'),
    L('The Brewhouse', 'service', 'A night’s rest, soundly', 'price'),
    L('The Bell Tower', 'unknown', 'Why it rings when nobody pulls', 'choice'),
  ],
  fightsAt: ['The Cloister Garth', 'The Lay Brothers’ Yard'],
  gate: bar('The Gatehouse Arch', ['resurrection', 'relic-thief', 'bailiffs', 'preacher'], 'Men with a cart, come for what the brothers buried.'),
  wayout: bar('The Lych Gate', ['deacon', 'greysister', 'flayedprior', 'palesaint'], 'One of their own, gone further than the rule allows.'),
  foes: ['relic-thief', 'greysister', 'deacon', 'resurrection', 'beggars', 'knifeman'],
  holds: ['mending', 'lesson', 'relic', 'blessing', 'laid'],
  names: ['St. Orran’s', 'Wend Abbey', 'St. Hild’s', 'Cuthmere Priory', 'St. Aldric’s', 'Maren Abbey', 'St. Osyth’s', 'Ivo’s Minster', 'Brannoc Priory', 'St. Sidwell’s'],
  leadsTo: ['pilgrim-road', 'village', 'market-town', 'cathedral-close', 'catacomb', 'leper-house', 'kings-forest', 'fallen-hall', 'sunk-abbey'],
});
k('cathedral-close', 'Cathedral close', 'holy', 'late', 1, 'Forgiveness has a price list, and it is nailed to the door.', {
  danger: 3, hint: 'Burdens bought off at a listed price. Relics. Blood spilled here raises every price.',
  lawName: 'Indulgences', lawKind: 'burdens-for-coin', lawHolds: 'out', lawTilt: 'both',
  law: 'Any burden may be bought out of your deck at any step in the close: a Wound for 12 coin; a Dread, Guilt or Shame for 8; a Debt for 4. Sin is priced too: each enemy you slay inside the close adds 4 coin to every price for the rest of your stay.',
  lawNote: 'Coin is absolution, so a rich character can fight carelessly here and a poor one cannot. Break enemies and the prices hold. Blood Price and Reckoning read differently when a Wound is 12 coin.',
  steps: steps(P7),
  locations: [
    L('The Pardoner’s Table', 'service', 'Burdens bought off at the listed price', 'price'),
    L('The Treasury', 'door', 'A relic shown, lent, or lifted', 'check', 'relic-thief'),
    L('The Chapter House', 'door', 'A judgement sought, an office in the church', 'deal', 'magistrate'),
    L('The Choir School', 'unknown', 'Voices. One of them is wrong', 'choice'),
    L('The Masons’ Lodge', 'service', 'Work on the spire: Might, and a long way down', 'check'),
    L('The Bishop’s Prison', 'unknown', 'Heretics, and what they know', 'choice', 'heretic-preacher'),
    L('The Shrine of the Founder', 'service', 'A Litany taught, Nerve restored', 'price'),
    L('The Charnel House', 'unknown', 'Bones sorted by size', 'venture'),
  ],
  fightsAt: ['The West Front', 'The Cloister of the Dead'],
  gate: bar('The Close Gate', ['deacon', 'sergeant', 'finder'], 'The old hymns, with new words.'),
  wayout: bar('The Bishop’s Door', ['inquisitor', 'palesaint', 'mute', 'weepingsaint'], 'He does not ask the questions. He is what happens after them.'),
  foes: ['deacon', 'greysister', 'flayedprior', 'finder', 'relic-thief', 'flagellants', 'fallen-paladin'],
  holds: ['laid', 'relic', 'blessing', 'card', 'worse'],
  names: ['Wendminster Close', 'The Close at Carrow', 'Saint Aldric’s Close', 'Highminster', 'The Bishop’s Ward', 'Hildminster', 'The Close of the Holy Thorn', 'Orranminster', 'The Canons’ Ward'],
  leadsTo: ['walled-city', 'old-capital', 'pilgrim-road', 'penitents-stair', 'catacomb', 'the-liberty', 'abbey', 'castle'],
});
k('penitents-stair', 'Penitents’ stair', 'holy', 'late', 3, 'A thousand steps up to Saint Orran’s cell, cut by people who took pain for a currency.', {
  danger: 3, hint: 'No rest and no way back. What the climb costs you is paid back at the top.',
  lawName: 'Suffering counted', lawKind: 'pain-counted', lawHolds: 'all', lawTilt: 'both',
  law: 'There is no way off the stair but the top, and no healing on it by any means. Every point of Health an enemy takes from you on the stair is counted. At the top, for every 10 counted you choose one: maximum Health 2 more, a burden lifted, or Nerve that holds 1 more.',
  condition: 'Met once in a run at the most.',
  lawNote: 'Guard is a choice here, not a reflex: each blow let through is paid toward the top, and nothing closes it until you get there. Health you pay to your own cards (Pact, Blood Price) is not counted. A Wound taken on the stair counts 5 more.',
  steps: steps(P7),
  locations: [
    L('The First Landing', 'door', 'Leave something heavy for the brothers: gear, or coin', 'choice'),
    L('The Cell of the Counter', 'service', 'Your tally read out, and a wager on the rest of the climb', 'wager'),
    L('The Fallen Pilgrim', 'unknown', 'Someone who stopped halfway', 'choice', 'pilgrim'),
    L('The Scourging Post', 'door', 'Add to the count by your own hand: 1 counted for each 2 Health', 'price', 'flagellant'),
    L('The Wind Chapel', 'service', 'Nerve restored, a Litany learned', 'price'),
    L('The Ossuary Niche', 'unknown', 'Those who did not reach the top', 'venture'),
    L('The Bell at the Turn', 'door', 'Ring it, and something comes down to meet you', 'choice'),
  ],
  fightsAt: ['The Narrow Flight', 'The Broken Flight'],
  gate: bar('The Foot of the Stair', ['flagellants', 'deacon', 'flayedprior'], 'They went up once. They did not like what they were given.'),
  wayout: bar('The Last Step', ['fallen-paladin', 'palesaint', 'weepingsaint'], 'It has not moved from the niche in two hundred years. It has moved now.'),
  foes: ['flagellants', 'flayedprior', 'greysister', 'fallen-paladin', 'madhermit'],
  holds: ['blessing', 'laid', 'relic', 'worse'],
  names: ['Saint Orran’s Stair', 'The Thousand Steps', 'The Stair of Knees', 'Hild’s Ladder', 'The Red Stair', 'Martyr’s Climb', 'The Barefoot Stair', 'Aldric’s Thousand'],
  leadsTo: ['hermitage', 'mountain-pass', 'cathedral-close', 'pilgrim-road', 'standing-stones', 'abbey'],
});

// ---------------------------------------------------------------- wild
k('kings-forest', 'King’s forest', 'wild', 'early', 0, 'Every deer in it belongs to a man who has never seen one.', {
  danger: 1, hint: 'Game, timber, a keeper’s lodge. Everything you take is counted against you.',
  lawName: 'Forest law', lawKind: 'trespass-tally', lawHolds: 'all', lawTilt: 'both',
  law: 'Everything in the forest is the king’s. Each thing you take here (game, a find, a door’s gain) is 1 Trespass. The Verderer bars the way out with 34 Health, and for each Trespass he has 8 more and one aimed shot (18) before he closes. With no Trespass he stands aside: no fight, and no spoils.',
  lawNote: 'Services you pay for are not Trespass; what is found, hunted or lifted is. The Landed have rights of chase: their first Trespass is not counted. A Forged Seal passes for a warrant: 2 struck off. The Hound finds more game, which is more to take.',
  steps: steps(P5),
  locations: [
    L('The Charcoal Pits', 'service', 'A fire, a bed of bracken, news of who is in the wood', 'price', 'charcoal-burner'),
    L('The Deer Lawn', 'door', 'Venison on the hoof: food, or coin at the next town', 'check'),
    L('The Keeper’s Lodge', 'service', 'A licence bought: one Trespass struck off for 6 coin. A hound', 'price', 'hound-keeper'),
    L('The King’s Oak', 'unknown', 'Whoever is hiding in it, or hanging from it', 'choice'),
    L('The Warren', 'door', 'Snares already set, by somebody', 'venture'),
    L('The Fallen Lodge', 'door', 'A hunting lodge with the roof in, and a chest under the roof', 'check'),
    L('The Hollow Way', 'unknown', 'A lost child, an outlaw, a man gone wild', 'choice', 'wildman'),
  ],
  fightsAt: ['The Deep Ride', 'The Holloway'],
  gate: bar('The Forest Pale', ['poacher', 'footpad', 'wildman'], 'A man with a bow and a sack, who thought he was alone.'),
  wayout: bar('The Verderer’s Gate', ['verderer'], 'He has counted the deer. He will count them again as you leave.'),
  foes: ['poacher', 'footpad', 'wildman', 'deserter', 'hedgewitch'],
  holds: ['food', 'coin', 'gear', 'follower'],
  names: ['The King’s Chase', 'Harrow Forest', 'The Royal Hay', 'Elderwood', 'The Verderer’s Wood', 'Greyshaw', 'Thornwood', 'Ravenshaw', 'The Forbidden Chase', 'Kingsholt'],
  leadsTo: ['hamlet', 'village', 'keep', 'outlaw-camp', 'heath', 'witch-wood', 'castle', 'wolf-wood', 'cave'],
});
k('heath', 'Heath', 'wild', 'early', 0, 'Nothing taller than a sheep for a day’s walk in any direction.', {
  danger: 1, hint: 'Open ground. You see everything that is here, and everything here sees you.',
  lawName: 'Open ground', lawKind: 'all-shown', lawHolds: 'all', lawTilt: 'both',
  law: 'Nothing hides on the heath. Every “?” is shown for what it is, and every door shows what is behind it before you choose. You are seen as well: each fight column holds one fight, not a choice of them, and that enemy has had time to make ready: it starts with 6 Guard.',
  lawNote: 'The whole stay can be planned from the gate, which pays a character who knows what they lack. The Sight has nothing left to show here; with it, the way-out enemy’s first three moves are shown instead.',
  steps: steps(P5),
  locations: [
    L('The Shepherd’s Fold', 'service', 'A fire of gorse roots, mutton, a night out of the wind', 'price'),
    L('The Lone Thorn', 'door', 'Rags tied on it, and under it whatever was left with the rags', 'choice'),
    L('The Tinkers’ Fire', 'service', 'Gear mended, small wares, a rumour for a drink', 'price'),
    L('The Dew Pond', 'service', 'A Wound washed and bound', 'price'),
    L('The Beacon Mound', 'door', 'Light it, and see who comes', 'choice', 'torchbearer'),
    L('The Turf-Cutters’ Huts', 'unknown', 'A family, a fugitive, a body under the turf stack', 'choice'),
    L('The Gibbet Post', 'unknown', 'What hangs there, and what it still has on it', 'choice'),
  ],
  fightsAt: ['The Sheep Track'],
  gate: bar('The Heath Road', ['footpad', 'deserter', 'poacher'], 'You saw him a mile off. He saw you first.'),
  wayout: bar('The Far Stone', ['hedgeknight', 'champion', 'drunkknight', 'reavers', 'the-host'], 'A horseman, standing where the road must pass, since morning.'),
  foes: ['footpad', 'deserter', 'poacher', 'beggars', 'lostsoldier', 'thresher', 'charcoal-burner'],
  holds: ['rest', 'rumours', 'trade', 'mending'],
  names: ['Harrow Heath', 'Crowdown', 'The Long Common', 'Witherdown', 'Furzeholm', 'Dun Heath', 'Gorse Common', 'Yarrow Down', 'Rookdown', 'Bitter Heath'],
  leadsTo: ['hamlet', 'moor', 'barrow-field', 'standing-stones', 'gallows-hill', 'watchtower', 'old-road', 'crossroads', 'kings-forest'],
});
k('moor', 'Moor', 'wild', 'mid', 0, 'The mist comes down at noon and stays till somebody is missing.', {
  gateHidden: true, hint: 'Peat, mist, a drover’s cache. You cannot see what is coming, and it cannot see you.',
  lawName: 'Blind in the mist', lawKind: 'hidden-moves', lawHolds: 'all', lawTilt: 'both',
  law: 'In the first two rounds of every fight on the moor the enemy’s move is hidden, and blind blows fall short: every attack in those rounds, yours and theirs, deals 4 less. With a Horn Lantern, the Hound or the Sight you are not blind: you see the move, and your own blows land in full.',
  lawNote: 'Two rounds of guessing, softened on both sides. Guard played blind is often wasted; a wind-up you could not see lands in round three. A torchbearer among your followers counts as a lantern.',
  steps: steps(P5),
  locations: [
    L('The Peat Cuttings', 'door', 'Bog oak, a cutter’s spade, a body the peat has kept', 'venture'),
    L('The Shieling', 'service', 'A roof, a peat fire, sour milk', 'price'),
    L('The Drovers’ Cairn', 'door', 'A cache under the stones: coin, or a message', 'check'),
    L('The Mist Stone', 'unknown', 'Somebody calling from the wrong direction', 'choice'),
    L('The Sinking Track', 'unknown', 'A traveller to the waist in the mire', 'choice'),
    L('The Hound-Keeper’s Bothy', 'service', 'A hound for sale, and how to follow one', 'price', 'hound-keeper'),
    L('The Old Gibbet', 'unknown', 'Empty irons, swinging, with no wind', 'choice'),
  ],
  fightsAt: ['The Sheep-Walk', 'The Black Tarn'],
  gate: bar('The Moor Gate', ['poacher', 'lostsoldier', 'deserter'], 'A shape in the mist that has not decided what it is.'),
  wayout: bar('The Far Edge', ['fenlights', 'hangedmen', 'wight', 'changeling'], 'A light, moving as a lantern moves when someone carries it.'),
  foes: ['poacher', 'lostsoldier', 'fenlights', 'wildman', 'changeling', 'hangedmen'],
  holds: ['coin', 'follower', 'rest', 'worse'],
  names: ['Witherfell', 'Sorrow Moor', 'The Blind Moor', 'Rookfell', 'Greyfell', 'Crow Moss', 'Bitter Moor', 'Houndsfell', 'Dusk Moor', 'Hag Moor'],
  leadsTo: ['heath', 'fen', 'mountain-pass', 'standing-stones', 'barrow-field', 'watchtower', 'hermitage', 'wolf-wood', 'keep', 'mine'],
});
k('fen', 'Fen', 'wild', 'mid', 0, 'Half water, half ground, and no telling which half you are standing on.', {
  hint: 'Eels, reeds, things given to the water. Whatever is heavy sinks.',
  lawName: 'Weight sinks', lawKind: 'weight-sinks', lawHolds: 'inside', lawTilt: 'hurts',
  law: 'Each fight inside the fen starts with 1 Fen-Water in your deck for each of these you bring: body armour of Uncommon make or better, a shield, and each follower but the Hound. After the gate fight you may leave any of them with the eel-men, to be had back before the way out for 2 coin each.',
  lawNote: 'Fen-Water, when drawn, makes your guard cards block 2 less that round. So the heaviest character chooses between armour that works badly and no armour at all. What is left with the eel-men is out of your deck and off your sheet until it is handed back.',
  steps: steps(P7),
  locations: [
    L('The Eel-Men’s Stilts', 'service', 'Smoked eel, a dry floor, a punt', 'price'),
    L('The Reed-Cutters’ Island', 'door', 'Work, a guide, a quarrel over a boundary nobody can see', 'choice'),
    L('The Bog Oak', 'door', 'Things given to the water, a long time ago', 'venture'),
    L('The Herbwife’s Punt', 'service', 'Salve, a Wound mended, something for the ague', 'price', 'herbwife'),
    L('The Sunken Causeway', 'unknown', 'A way across, and what uses it', 'choice'),
    L('The Corpse Road', 'unknown', 'A bier, four bearers, and nobody leading', 'choice'),
    L('The Decoy Pond', 'door', 'A trap for wildfowl, or for men', 'check'),
  ],
  fightsAt: ['The Black Water', 'The Reed Maze'],
  gate: bar('The Causeway End', ['drowned', 'poacher', 'fenlights'], 'Something standing in the water, waiting for the water to settle.'),
  wayout: bar('The Last Dry Ground', ['bog-witch', 'fenlights', 'fenthing'], 'She has the keeping of whatever the fen takes.'),
  foes: ['drowned', 'fenlights', 'hedgewitch', 'poacher', 'changeling'],
  holds: ['food', 'mending', 'relic', 'worse'],
  names: ['Mirefen', 'The Sallow Fen', 'Eelmere', 'Black Carr', 'Sorrow Fen', 'Widow’s Carr', 'The Drowned Hundred', 'Marrow Fen', 'Reedholm', 'Hagmere'],
  leadsTo: ['moor', 'salt-marsh', 'ferry', 'drowned-village', 'hamlet', 'witch-wood', 'ford', 'abbey', 'sunk-abbey'],
});
k('wolf-wood', 'Wolf-wood', 'wild', 'late', 0, 'They have followed you since the tree line. They can count.', {
  danger: 3, hint: 'A trapper’s line, a barred cot, a fire. Every stop lets what follows you come closer.',
  lawName: 'Hunted', lawKind: 'hunted', lawHolds: 'all', lawTilt: 'hurts',
  law: 'The Winter Pack is 3 steps behind you at the gate, or 2 if you carry a Wound. Each place to go you stop at brings it 1 step closer, and so does each fight that runs past round 4. You may walk past any place. If it reaches you, you fight it there and then.',
  lawNote: 'The map shows the tracks, so the distance is always known. With three places on the way, you may stop at two if your fights are quick, and at none if they are not. Fire holds it off: a torch or a torchbearer buys 1 step, once. The Hound knows before the map does: with it you see which fight will run long.',
  steps: steps(P7),
  locations: [
    L('The Woodcutter’s Cot', 'service', 'A barred door and a night’s sleep', 'price'),
    L('The Charcoal Stack', 'service', 'Fire to carry: a torch, and a warm hour', 'price', 'charcoal-burner'),
    L('The Trapper’s Line', 'door', 'Pelts, snares, a winter cloak', 'check'),
    L('The Kill', 'unknown', 'What the pack left, and what it left it for', 'choice'),
    L('The Hollow Oak', 'unknown', 'Somebody who has been in there two days', 'choice'),
    L('The Frozen Shrine', 'service', 'A blessing, said quickly', 'price'),
    L('The Wolf-Pit', 'door', 'Something in the pit. It is not a wolf', 'choice'),
  ],
  fightsAt: ['The Deadfall', 'The White Ride'],
  gate: bar('The Tree Line', ['wildman', 'madhermit', 'changeling', 'oathbreaker'], 'The last man out of the wood. He did not all come out.'),
  wayout: bar('The Last Trees', ['nightmother', 'palerider', 'famine'], 'What the wolves themselves keep clear of.'),
  foes: ['wildman', 'madhermit', 'changeling', 'hangedmen', 'oathbreaker', 'the-pack'],
  holds: ['gear', 'rest', 'follower', 'worse'],
  names: ['The Wolfwood', 'Greyfang Wood', 'Howling Shaw', 'The Winter Wood', 'Hunger Wood', 'The White Shaw', 'Carrion Wood', 'Dimshaw', 'The Lean Wood', 'Marrowshaw'],
  leadsTo: ['mountain-pass', 'moor', 'kings-forest', 'witch-wood', 'ice-road', 'hermitage', 'fallen-hall', 'outlaw-camp'],
});
k('mountain-pass', 'Mountain pass', 'wild', 'late', 0, 'The only road over, and it knows it.', {
  danger: 3, hint: 'A refuge hut, a guide, a train lost under snow. Every fight starts out of breath.',
  lawName: 'Thin air', lawKind: 'effort-ramp', lawHolds: 'all', lawTilt: 'both',
  law: 'You fight uphill and out of breath. In every fight here you have 2 Effort in the first round, 3 in the second, and 4 in every round from the third.',
  lawNote: 'A deck that wins in two rounds loses its two rounds; a deck that sets up, holds cards, or swears before it strikes gains a third of its strength from round three. Nerve spent on a fresh hand in round one buys cards you cannot yet afford.',
  steps: steps(P6),
  locations: [
    L('The Refuge Hut', 'service', 'Four walls, a stove, somebody’s last firewood', 'price'),
    L('The Guide’s Fire', 'service', 'A guide for hire: the next roads shown more plainly', 'price', 'hired-blade'),
    L('The Cairn of Names', 'unknown', 'A stone added for each who did not come down', 'choice'),
    L('The Rope Bridge', 'door', 'The short way, over the long drop', 'check'),
    L('The Frozen Train', 'unknown', 'Mules, packs and drovers, under the snow since autumn', 'venture'),
    L('The Customs Post', 'door', 'Abandoned in a hurry: papers, a chest, a seal', 'check'),
    L('The Hermit’s Ledge', 'service', 'A lesson in Will, taught by saying nothing', 'price', 'hedge-priest'),
  ],
  fightsAt: ['The Switchbacks', 'The Saddle'],
  gate: bar('The Foot of the Pass', ['reavers', 'oathbreaker', 'hedgeknight'], 'They hold the bottom. They say they hold the top as well.'),
  wayout: bar('The High Gate', ['jarl', 'captain', 'palerider', 'famine'], 'Somebody fresh, on the higher ground, who did not have to climb.'),
  foes: ['reavers', 'lostsoldier', 'madhermit', 'oathbreaker', 'crossbowmen', 'wildman'],
  holds: ['rest', 'lesson', 'gear', 'coin', 'rumours'],
  names: ['Crow Pass', 'The Cold Gate', 'Harrow Saddle', 'The Throat', 'Ravenscar Pass', 'Stonegap', 'The Lean Pass', 'Wolf Gap', 'The Grey Saddle', 'Bitter Gap'],
  leadsTo: ['watchtower', 'garrison', 'hermitage', 'mine', 'ice-road', 'wolf-wood', 'penitents-stair', 'cave', 'moor'],
});

// ---------------------------------------------------------------- ruin
k('barrow-field', 'Barrow field', 'ruin', 'early', 0, 'Eleven kings lost to Aldric, and lie under grass with everything but company.', {
  hint: 'Grave goods, old gold, a hedge-priest who will not stay the night. Fear does not leave here.',
  lawName: 'The dead do not let go', lawKind: 'dread-stays', lawHolds: 'all', lawTilt: 'hurts',
  law: 'Dread that joins your deck in the barrow field stays in it from fight to fight, and leaves only when you have passed the way out. At any step you may spend 1 Nerve to cast out 2.',
  lawNote: 'Elsewhere a fright is over when the fight is. Here it piles up, and the mound’s owner feeds on it at the end. Nerve is the only broom: a character with Will carries the stay, and one without buys the hedge-priest’s time.',
  steps: steps(P5),
  locations: [
    L('The Open Mound', 'door', 'Grave goods, and the reason the last digger stopped', 'venture'),
    L('The Robbers’ Trench', 'door', 'Somebody else’s digging: tools, a lantern, a body', 'choice'),
    L('The Long Barrow', 'door', 'A sealed door stone that wants a bar and a back', 'check'),
    L('The Shepherd’s Hurdle', 'service', 'A fire, a fleece, a man who will not sleep here himself', 'price'),
    L('The Standing Post', 'service', 'A hedge-priest who lays the dead: Dread lifted, for a fee', 'price', 'hedge-priest'),
    L('The King’s Barrow', 'unknown', 'The biggest mound, and the only one nobody has touched', 'choice'),
    L('The Ring Ditch', 'unknown', 'Lights, low down, at dusk', 'choice'),
  ],
  fightsAt: ['The Hollow between the Mounds'],
  gate: bar('The Field Edge', ['resurrection', 'footpad', 'hedgewitch'], 'Men with shovels who do not want a witness.'),
  wayout: bar('The Great Mound', ['wight', 'hangedmen', 'barrowking'], 'He was buried with his sword for a reason.'),
  foes: ['resurrection', 'wight', 'hangedmen', 'hedgewitch', 'relic-thief'],
  holds: ['relic', 'gear', 'coin', 'worse'],
  names: ['The Kings’ Sleep', 'Harrow Howes', 'The Nine Mounds', 'Wightlow', 'Elderlow', 'The Green Graves', 'Crowlow', 'Marrow Howes', 'Dunlow', 'The Hollow Hills'],
  leadsTo: ['heath', 'moor', 'standing-stones', 'hamlet', 'old-road', 'fallen-hall', 'gallows-hill', 'wayside-shrine'],
});
k('old-road', 'Old road', 'ruin', 'any', 0, 'Built by an empire nobody remembers, and still the straightest thing for miles.', {
  best: true, hint: 'A long march between other places. No camp: one fight runs into the next.',
  lawName: 'The long march', lawKind: 'deck-carries', lawHolds: 'all', lawTilt: 'both',
  law: 'There is no camp on the old road. Your deck is not gathered up between fights: the draw pile, the discards and every card used up stay as they lay, from the gate fight to the way out. So does your Guard: what you hold when one fight ends, to 15 at most, you hold when the next begins.',
  lawNote: 'The fights of the road are one fight with pauses. Your best card played at the gate may not come round again before the way out; a wall of Guard built against a weak enemy walks with you into a strong one. When the draw pile runs out it is shuffled as in any fight: the road only refuses to do it early. Count the pile before you choose which fight to take.',
  deepens: 'Early: 5 steps. Late: 7 steps, and Hex laid on you carries from fight to fight as well.',
  steps: steps(P7, 'Five steps in early depth.'),
  locations: [
    L('The Waystation', 'service', 'A roofless inn: a rest, and for 4 coin your deck gathered and shuffled', 'price'),
    L('The Broken Cart', 'door', 'A load nobody came back for', 'venture'),
    L('The Tinker', 'service', 'Gear mended, small wares, a blade ground', 'price'),
    L('The Culvert', 'door', 'Something stashed under the road, or someone', 'check'),
    L('The Milestone', 'unknown', 'A name scratched over a name scratched over a name', 'choice'),
    L('The Roadside Graves', 'unknown', 'A burial party, short of a bearer', 'choice'),
    L('The Stone Bridge', 'door', 'Still standing. Somebody takes credit for that', 'deal'),
    L('The Signal Post', 'unknown', 'A fire laid ready, and nobody to light it', 'choice'),
  ],
  fightsAt: ['The Cutting', 'The Causeway'],
  gate: bar('The Paved Mile', ['lostsoldier', 'deserter', 'footpad', 'tollmen'], 'A soldier, still holding a road for a war that ended.'),
  wayout: bar('The Last Milestone', ['hedgeknight', 'reavers', 'oathbreaker', 'ashenhost', 'creditor'], 'Others use the road. They are faster than you.'),
  foes: ['lostsoldier', 'deserter', 'footpad', 'plaguecart', 'reavers', 'levy', 'thresher'],
  holds: ['coin', 'gear', 'rumours', 'rest'],
  names: ['The Legion Road', 'The King’s Old Road', 'The Paved Way', 'Dead Men’s Mile', 'The Stone Street', 'The Long Straight', 'The Elder Way', 'The Salt Road', 'Carters’ Bane', 'The Grey Street'],
  leadsTo: ['town', 'hold', 'war', 'ruin', 'wild', 'crossroads'],
});
k('fallen-hall', 'Fallen hall', 'ruin', 'mid', 1, 'The roof fell in. The watch was never stood down.', {
  best: true, danger: 3, hint: 'A lord’s hall, plate still on the table. One guardian, met again and again.',
  lawName: 'The one who is left', lawKind: 'one-enemy', lawHolds: 'all', lawTilt: 'both',
  law: 'One enemy holds the hall: the Revenant Knight, in every fight of the stay. He has 90 Health for the whole of it and none comes back; Hex and Fear stay on him too. He leaves each meeting but the last after 3 rounds, and pays nothing until he falls: then he pays for every meeting at once.',
  lawNote: 'His three moves never change order (Salute, Cut, Overhand), so what you learn at the gate is true at the way out. Each early meeting is a choice between hurting him for later and sparing yourself now. Bring him down before the last meeting and the columns left are empty: the hall is yours.',
  steps: steps(P6, 'Three meetings: the gate, one fight column, the way out.'),
  locations: [
    L('The High Table', 'door', 'Plate, or a seat at it', 'choice'),
    L('The Armoury Stair', 'door', 'A rusted rack, and one piece the rust did not want', 'check'),
    L('The Chapel of the House', 'service', 'His lord’s tomb. A prayer said here: he omits the Salute at the next meeting', 'price'),
    L('The Buttery', 'service', 'A cellar that still holds: a rest behind a door that bars', 'price'),
    L('The Muniment Room', 'unknown', 'Deeds: who owns this, and who says so', 'choice'),
    L('The Minstrels’ Gallery', 'unknown', 'A tune, from nobody', 'choice'),
    L('The Kennels', 'unknown', 'Bones, chains, and one chain that is taut', 'choice'),
  ],
  fightsAt: ['The Screens Passage'],
  gate: bar('The Porch', ['revenant-knight'], 'He asks your name and your lord’s. Neither answer relieves him.'),
  wayout: bar('The Dais', ['revenant-knight'], 'The last place he was told to hold.'),
  foes: ['revenant-knight'],
  holds: ['gear', 'relic', 'title', 'coin'],
  names: ['Harrowhall', 'The Hall at Dun Wend', 'Roofless Carrow', 'Greymantle Hall', 'The Hall of the Last Watch', 'Thornhall', 'Aldric’s Seat', 'Witherhall', 'The Empty Dais'],
  leadsTo: ['barrow-field', 'castle', 'keep', 'kings-forest', 'old-road', 'moor', 'abbey', 'dead-city'],
});
k('drowned-village', 'Drowned village', 'ruin', 'mid', 1, 'The river took it in a night. At low water the bell still rings.', {
  hint: 'A whole village under water, untouched. You can have as much of it as you have breath for.',
  lawName: 'Held breath', lawKind: 'doors-for-nerve', lawHolds: 'inside', lawTilt: 'both',
  law: 'Every place to go here is under water, and your breath is your Nerve. At each you may take more than one of its three doors: the first as usual, and each one after for 1 Nerve. Nerve spent as breath does not come back until you have left the village.',
  lawNote: 'A character with Will can strip the place: all nine doors, for six Nerve. Every door taken that way is a fresh hand not drawn in the fights still to come, and the fight in the nave is where you will want one.',
  steps: steps(P6),
  locations: [
    L('The Mill under Water', 'door', 'The miller’s strongbox, and the wheel still turning', 'check'),
    L('The Drowned Inn', 'door', 'Bottles, a till, the guests still at table', 'venture'),
    L('The Drowned Forge', 'door', 'Tools and blades the water has not had long enough to ruin', 'check'),
    L('The Reeve’s House', 'unknown', 'Rolls, seals, and whoever stayed to save them', 'choice'),
    L('The Sunk Churchyard', 'unknown', 'Graves the water has opened', 'choice'),
    L('The Belfry', 'service', 'The one dry room: a fire, and the woman who lives in it', 'price'),
    L('The Fish Weir', 'service', 'Food, and a fisherman who knows which doors are worth the breath', 'price'),
  ],
  fightsAt: ['The Village Street'],
  gate: bar('The Water’s Edge', ['drowned', 'poacher', 'cutpurses'], 'Others have come for what the village left.'),
  wayout: bar('The Nave', ['grave-bride', 'drowned', 'fenlights'], 'She was to be married here the morning after.'),
  foes: ['drowned', 'fenlights', 'changeling', 'hangedmen'],
  holds: ['gear', 'coin', 'relic', 'follower', 'worse'],
  names: ['Sunk Netherby', 'Drowned Bennoch', 'The Village in the Mere', 'Low Withern', 'Marrowmere', 'Bellwater', 'Under-Ashwick', 'Lostwick Water', 'The Nine Roofs'],
  leadsTo: ['fen', 'ferry', 'ford', 'sunk-abbey', 'salt-marsh', 'hamlet', 'old-road', 'moor'],
});
k('dead-city', 'Dead city', 'ruin', 'late', 2, 'Nobody sacked it. They locked their doors, and then there was nobody.', {
  danger: 3, hint: 'Everything still behind its lock, untouched. Each lock asks something different of you.',
  lawName: 'Shut doors', lawKind: 'locks', lawHolds: 'inside', lawTilt: 'both',
  law: 'Every place to go in the city is locked, and the map shows what each lock asks: one attribute at 4 or more, or the tool that answers it, or 8 Health to force it. Nothing here has been touched: whatever is behind a lock is one tier better than it would be elsewhere.',
  lawNote: 'The tools: a crowbar for Might, picks for Finesse, a key or a cipher for Wits, a light for Will, a seal for Presence. A follower may answer one lock in the stay with their own skill. A character strong in one thing sees a third of the city; a rounded one, or a well-packed one, sees it all.',
  steps: steps(P7),
  locations: [
    L('The Mint Stair', 'door', 'Blanks, dies, and coin never issued', 'venture'),
    L('The Sealed Granary', 'door', 'Grain gone to dust, and what was hidden under it', 'check'),
    L('The Bath-House', 'service', 'The spring still runs hot: a Wound mended, a long rest', 'price'),
    L('The Locksmiths’ Hall', 'service', 'Every tool the city’s locks ask for, on the wall', 'price'),
    L('The Library of Ashes', 'unknown', 'One shelf did not burn', 'choice'),
    L('The Governor’s House', 'door', 'Office, plate, a letter never sent', 'venture'),
    L('The Temple Treasury', 'door', 'Relics behind three doors', 'check'),
    L('The Plague Wall', 'unknown', 'Bricked up from the outside. Something inside is patient', 'choice'),
  ],
  fightsAt: ['The Street of Shut Doors', 'The Forum'],
  gate: bar('The Fallen Gate', ['hangedmen', 'oathbreaker', 'mute'], 'It fell outward. Nobody was trying to get in.'),
  wayout: bar('The Citadel Steps', ['barrowking', 'ashenhost', 'famine'], 'The garrison did not leave either.'),
  foes: ['hangedmen', 'wight', 'resurrection', 'mute', 'grave-bride', 'palesaint'],
  holds: ['gear', 'relic', 'coin', 'card', 'worse'],
  names: ['Old Carrow', 'The Silent City', 'Wendfall', 'Aldmere the Empty', 'The City of Shut Doors', 'Dun Sorrow', 'Kingsfall', 'Lystrene'],
  leadsTo: ['old-capital', 'catacomb', 'cistern', 'old-road', 'battlefield', 'hollow-court', 'sacked-town', 'barrow-field'],
});
k('hollow-court', 'The Hollow Court', 'ruin', 'late', 4, 'King Ormund is two hundred years dead. Court is still held, and attendance is not optional.', {
  best: true, danger: 3, hint: 'The court of a dead king. Here, and only here, what weighs on you fights for you.',
  lawName: 'A retinue of burdens', lawKind: 'burdens-playable', lawHolds: 'all', lawTilt: 'both',
  law: 'At the Hollow Court your burdens are your retinue, and they may be played, each for no Effort. A Wound: deal 8. A Dread: gain 8 Guard. A Debt: gain 1 Effort. Any other burden: draw a card. A burden played is not gone: it goes to the discards as any card does.',
  lawNote: 'The one place on the road where a ruined character is the strong one. Every burden lifted before you came is a courtier dismissed. The King holds the same court: at the way out he counts them too.',
  condition: 'One of a kind. It is on no road until late depth, and then only before a character who carries 4 burdens or more. Once entered, it is not seen again in that run.',
  after: 'Beat the King and the Hollow Crown is on the floor. Whoever lifts it takes the law with them.',
  steps: steps(P6),
  locations: [
    L('The Petitioners’ Hall', 'door', 'Courtiers who will take a burden off you, for another', 'deal'),
    L('The Banquet', 'unknown', 'Forty covers laid, and something on the plates', 'venture'),
    L('The Chamberlain', 'service', 'One burden given a place at court: it is played for 2 more, here', 'price'),
    L('The Royal Chapel', 'service', 'A burden laid down for good. The price is not coin', 'price'),
    L('The Crown Vault', 'door', 'Regalia, guarded by the men buried with it', 'venture'),
    L('The Gallery of Kings', 'unknown', 'Every king but one has a face', 'choice'),
    L('The Fool’s Stool', 'unknown', 'The only living man at court, and he will not say how long', 'choice'),
  ],
  fightsAt: ['The Presence Chamber'],
  gate: bar('The Hollow Gate', ['ashenhost', 'barrowking'], 'A herald with no face asks who you bring with you.'),
  wayout: bar('The Throne', ['hollowking'], 'The crown is still on. There is nothing under it.'),
  foes: ['barrowking', 'ashenhost', 'hangedmen', 'grave-bride', 'mute'],
  holds: ['relic', 'title', 'laid', 'change', 'worse'],
  names: ['The Hollow Court'], alsoCalled: ['The Court of the Last King', 'The Sitting That Did Not Rise', 'Crownfall'],
  leadsTo: ['dead-city', 'old-capital', 'catacomb', 'barrow-field', 'old-road'],
});

// ---------------------------------------------------------------- war
k('gallows-hill', 'Gallows hill', 'war', 'early', 0, 'The crows are fat here, and the hangman is behind with his work.', {
  hint: 'The condemned, their goods, a hangman’s trade. Every fight opens with a last request.',
  lawName: 'A last request', lawKind: 'last-request', lawHolds: 'all', lawTilt: 'both',
  law: 'Every fight on the hill opens with a last request: before your first hand is drawn, take any 1 card from your deck into it. The hill is as fair to the other side: the enemy opens with its heaviest move.',
  lawNote: 'Your best card in round one, every fight, against their worst. A deck with one good card is, for once, reliable. If the enemy’s heaviest move is a wind-up it has only started early: spoil it.',
  steps: steps(P5),
  locations: [
    L('The Hangman’s Hut', 'service', 'Rope, irons, and a salve he will not name the fat in', 'price', 'executioner'),
    L('The Condemned Cart', 'door', 'A prisoner to hear, to rob, or to cut loose', 'choice'),
    L('The Chaplain’s Stool', 'service', 'Confession: a Guilt lifted', 'price', 'hedge-priest'),
    L('The Pit', 'door', 'What the hanged had in their pockets', 'venture'),
    L('The Mandrake Patch', 'door', 'It grows under gallows. It screams, they say', 'check'),
    L('The Gibbet', 'unknown', 'One of them is not dead yet', 'choice'),
    L('The Crows’ Tree', 'unknown', 'A woman collecting something from the branches', 'choice', 'herbwife'),
  ],
  fightsAt: ['The Hill Road'],
  gate: bar('The Foot of the Hill', ['resurrection', 'beggars', 'bailiffs'], 'Men who came for a body, and are not particular whose.'),
  wayout: bar('The Scaffold', ['hangedmen', 'headsman'], 'Three ropes, creaking, though there is no wind.'),
  foes: ['resurrection', 'beggars', 'hedgewitch', 'bailiffs', 'cutpurses', 'hangedmen'],
  holds: ['gear', 'curse', 'laid', 'follower', 'worse'],
  names: ['Gallows Hill', 'The Three Trees', 'Hangman’s Rise', 'Crow Gibbet', 'Widowmaker Hill', 'The Long Drop', 'Dule Hill', 'The Justice Tree', 'Gibbet Knoll', 'Sorrow Tree'],
  leadsTo: ['village', 'market-town', 'castle', 'heath', 'barrow-field', 'battlefield', 'crossroads', 'burnt-land'],
});
k('burnt-land', 'Burnt land', 'war', 'early', 0, 'Four armies went through in the war. It does not much matter which was last.', {
  hint: 'Ash, cellars, what the soldiers missed. One long search, and you can count what is left in it.',
  lawName: 'Under the ash', lawKind: 'one-venture-deck', lawHolds: 'inside', lawTilt: 'both',
  law: 'The whole stay is one search. At the gate a deck of 12 is counted out face down: 7 finds, 5 hazards. At each place to go you may turn as many as you dare, besides what the place itself holds. Finds are yours. The second hazard you turn at any one place lands, and ends your search there. Cards turned stay turned.',
  lawNote: 'What is left in the deck is always known, so the odds are yours to count from the first card to the last. One hazard at a place is a warning and costs nothing. With Wits 4 or the Sight, once at each place you may look at the next card before you turn it.',
  steps: steps(P6),
  locations: [
    L('The Standing Chimney', 'door', 'A hearthstone with something under it', 'check'),
    L('The Granary Pit', 'door', 'Grain the fire did not reach, and who is guarding it', 'choice'),
    L('The Lord’s Cellar', 'door', 'A vault under a house that is not there', 'check'),
    L('The Refugees’ Fire', 'service', 'A place by the fire, and somebody who would rather follow you than stay', 'price', 'camp-follower'),
    L('The Church Shell', 'service', 'A priest burying a parish: a burden heard', 'price', 'hedge-priest'),
    L('The Burnt Mill', 'unknown', 'The miller, or what is left of his opinion of soldiers', 'choice'),
    L('The Well with the Rope Cut', 'unknown', 'Somebody is down it', 'choice'),
  ],
  fightsAt: ['The Black Furrows'],
  gate: bar('The Ash Line', ['deserter', 'beggars', 'footpad', 'levy'], 'Stragglers, looting what their own side burned.'),
  wayout: bar('The Last Farm', ['sergeant', 'reavers', 'plaguecart', 'hedgeknight'], 'The rearguard, with orders to leave nothing.'),
  foes: ['deserter', 'beggars', 'levy', 'lostsoldier', 'resurrection', 'cutpurses'],
  holds: ['coin', 'gear', 'food', 'follower', 'worse'],
  names: ['The Burnt Hundred', 'Ashfields', 'The Black Furlongs', 'Cinder Reach', 'The Harrowed Land', 'Emberlow', 'The Scorch', 'Smokefallow', 'The Reaved Acres', 'Charstead'],
  leadsTo: ['battlefield', 'sacked-town', 'siege-camp', 'hamlet', 'garrison', 'plague-village', 'old-road', 'gallows-hill'],
});
k('battlefield', 'Battlefield', 'war', 'mid', 0, 'It was a barley field before the war. The barley lost as well.', {
  danger: 3, hint: 'Arms and harness for the taking. Nobody on this ground yields, and nobody is spared.',
  lawName: 'No quarter', lawKind: 'no-quarter', lawHolds: 'all', lawTilt: 'both',
  law: 'No quarter is asked or given on this field. No enemy here breaks or yields, and neither can you: every fight is to the end. The dead are generous: each fight you win gives you the pick of 2 pieces of gear from the fallen, besides its spoils.',
  lawNote: 'Fear does nothing here and no Ransom can be had, so a deck that wins by breaking men must kill them the long way. The best-armed stay of the middle road, for a character who comes in whole.',
  steps: steps(P5),
  locations: [
    L('The Surgeon’s Wagon', 'service', 'Wounds closed fast and badly, for coin in advance', 'price', 'plague-doctor'),
    L('The Stripped Line', 'door', 'Where the front rank fell: harness, and those still stripping it', 'venture'),
    L('The Prisoners’ Pen', 'door', 'Men worth a ransom, and one worth more loose', 'deal'),
    L('The Camp-Followers’ Fire', 'service', 'Broth, salve, and all of yesterday’s news', 'price', 'camp-follower'),
    L('The Standard', 'unknown', 'Still upright, in a dead man’s hands', 'choice'),
    L('The Burial Party', 'unknown', 'Priests with shovels, short of hands', 'choice'),
    L('The Dead Knight’s Horse', 'unknown', 'Standing over him. It will not be led', 'choice'),
  ],
  fightsAt: ['The Ditch of Spears', 'The Baggage Train'],
  gate: bar('The Field’s Edge', ['resurrection', 'levy', 'lostsoldier', 'deserter'], 'The first of the crows have two legs.'),
  wayout: bar('The Hill of the Standard', ['sergeant', 'hedgeknight', 'oathbreaker', 'captain', 'ashenhost', 'fallen-paladin', 'hollowking'], 'Somebody is still holding the hill. Nobody told him it is over.'),
  foes: ['levy', 'lostsoldier', 'resurrection', 'deserter', 'crossbowmen', 'men-at-arms', 'plaguecart', 'fletcher', 'thresher', 'siege-wright'],
  holds: ['gear', 'coin', 'follower', 'worse'],
  names: ['Harrowfield', 'The Red Furlong', 'Crow’s Table', 'Sorrowfield', 'The Field of Rooks', 'Wend Bridge Field', 'Ravenmead', 'The Lost Morning', 'Bitterfield', 'Carrion Lea'],
  leadsTo: ['burnt-land', 'siege-camp', 'garrison', 'sacked-town', 'barrow-field', 'village', 'old-road', 'gallows-hill', 'plague-village'],
});
k('siege-camp', 'Siege camp', 'war', 'mid', 1, 'Three thousand men waiting for a wall to get tired.', {
  hint: 'Hands for hire by the dozen, siege engines, a paymaster’s chest. You may lead more than you could hold.',
  lawName: 'Hands for hire', lawKind: 'extra-followers', lawHolds: 'out', lawTilt: 'helps',
  law: 'An army has more men than work. While you are in the camp you may lead 2 followers beyond what your Presence allows, hired at the lines for 4 coin a step each. At the way out they go back to their captains, unless there is room for them at your side.',
  lawNote: 'A character of no Presence leads three for once, and pays for every step they stand about. Each hired hand is a companion card in your deck, with no other upkeep while the step fee is paid. Stop paying and he leaves at that step.',
  steps: steps(P6),
  locations: [
    L('The Hiring Line', 'service', 'A blade, a crossbow, a torch: by the step', 'price', 'hired-blade'),
    L('The Engineers’ Park', 'door', 'A trebuchet short of a crew: a stone thrown at whatever bars the way out', 'check'),
    L('The Sutlers’ Street', 'service', 'Salve, drink, gear at a siege price', 'price', 'camp-follower'),
    L('The Paymaster’s Chest', 'door', 'Guard it, or do not', 'venture'),
    L('The Field Chapel', 'service', 'A Wound mended, a burden heard', 'price', 'hedge-priest'),
    L('The Captain-General’s Pavilion', 'door', 'A commission, with the pay named and the danger not', 'deal'),
    L('The Sappers’ Mine', 'unknown', 'A gallery under the wall, and the sound of digging from the other side', 'venture'),
    L('The Bombard', 'unknown', 'An iron gun, hooped like a barrel, as dangerous to stand behind as before', 'choice'),
  ],
  fightsAt: ['The Trenches', 'The Mantlets'],
  gate: bar('The Outer Pickets', ['levy', 'sergeant', 'crossbowmen'], 'The password changed at noon. Nobody told you the old one either.'),
  wayout: bar('The Breach', ['captain', 'men-at-arms', 'oathbreaker', 'jarl'], 'Somebody must go through first. You are not on the roll, which decides it.'),
  foes: ['levy', 'crossbowmen', 'men-at-arms', 'sergeant', 'deserter', 'pitfighter', 'fletcher'],
  holds: ['follower', 'gear', 'coin', 'mending'],
  names: ['The Leaguer at Wend', 'The Camp before Carrow', 'The King’s Lines', 'The Long Leaguer', 'Mudtown', 'The Third Winter Camp', 'The Lines at Harrow', 'Hungerfield Camp', 'The Regent’s Leaguer', 'The Camp under the Wall'],
  leadsTo: ['sacked-town', 'battlefield', 'garrison', 'walled-city', 'castle', 'burnt-land', 'plague-village', 'old-road'],
});
k('sacked-town', 'Sacked town', 'war', 'late', 1, 'Day three of the sack. The officers have stopped pretending.', {
  danger: 3, hint: 'A rich town, open and burning. The fire takes a place for every step you take.',
  lawName: 'Still burning', lawKind: 'map-burns', lawHolds: 'inside', lawTilt: 'hurts',
  law: 'After every step you take, the fire takes one place to go that you have not reached, and whatever it held. The map marks which goes next. You may still enter a marked place before it goes, through the fire, for 5 Health.',
  lawNote: 'By the last column there may be one door left of three, and the map tells you which from the start: the stay is a choice of what to let burn. A cloak soaked at any water passes through fire once for nothing. The Scarred does not flinch: fire costs them 3.',
  steps: steps(P7),
  locations: [
    L('The Goldsmiths’ Row', 'door', 'Strongrooms the soldiers have not yet opened', 'venture'),
    L('The Burning Guildhall', 'door', 'The town’s chest and charters, and the roof coming down', 'check'),
    L('The Lord’s House', 'door', 'Arms on the wall, a family in the cellar', 'choice'),
    L('The Hospital', 'service', 'The sisters are still working. Mending, while it stands', 'price', 'abbess'),
    L('The Conduit', 'service', 'Water, a soaked cloak, a moment out of the smoke', 'price'),
    L('The Looters’ Heap', 'service', 'Soldiers selling what they cannot carry', 'price'),
    L('The Church with Barred Doors', 'unknown', 'People inside, and soldiers piling straw outside', 'choice'),
    L('The Cellar of Hidden Folk', 'unknown', 'Twelve people and one candle', 'choice'),
  ],
  fightsAt: ['The Market Square', 'Broken Gate Street'],
  gate: bar('The Broken Wall', ['men-at-arms', 'reavers', 'sergeant'], 'Soldiers three days into a sack, and not yet tired of it.'),
  wayout: bar('The River Gate', ['captain', 'jarl', 'oathbreaker', 'palerider'], 'The man who gave the order, counting what is carried out.'),
  foes: ['reavers', 'men-at-arms', 'levy', 'slavers', 'knifeman', 'resurrection', 'plaguecart'],
  holds: ['coin', 'gear', 'relic', 'follower', 'worse'],
  names: ['Carrowfall', 'Burnt Wendbury', 'Ashgate Sacked', 'Redminster', 'Emberbury', 'Smoking Dunmoot', 'Cinderhithe', 'Ravenfall'],
  leadsTo: ['burnt-land', 'battlefield', 'siege-camp', 'plague-village', 'old-capital', 'cistern', 'old-road', 'dead-city'],
});

// ---------------------------------------------------------------- under
k('cave', 'Cave', 'under', 'early', 0, 'A hole in the hill, with somebody’s fire still warm in it.', {
  gateHidden: true, hint: 'A smugglers’ cache, old paintings, something’s bed. Your light will not last the whole way.',
  lawName: 'Your own light', lawKind: 'light', lawHolds: 'all', lawTilt: 'hurts',
  law: 'You bring your own light, and it lasts 3 steps from the gate. After that every fight begins with a Dread in your first hand, and doors show nothing of what is behind them. A Horn Lantern or a torchbearer lasts the whole way. A torch bought inside lasts 2 steps more.',
  lawNote: 'In a stay of five the last door and the way out are in the dark unless you plan for them. The Sight does not need the light to read doors, only to fight.',
  steps: steps(P5),
  locations: [
    L('The Mouth', 'service', 'A camp by the entrance: a fire, a rest, a torch for 3 coin', 'price'),
    L('The Smugglers’ Cache', 'door', 'Casks and bales, and a tally of who is owed', 'venture'),
    L('The Painted Wall', 'door', 'Hands and beasts in red ochre, older than the saints', 'choice'),
    L('The Squeeze', 'door', 'A gap that takes a body but not a breastplate', 'check'),
    L('The Pool', 'service', 'Cold, still water: a Wound washed', 'price'),
    L('The Bone Ledge', 'unknown', 'Arranged, not fallen', 'choice'),
    L('The Hermit’s Leavings', 'unknown', 'A bowl, a book, and a bed slept in last night', 'choice'),
  ],
  fightsAt: ['The Low Passage'],
  gate: bar('The Cave Mouth', ['wildman', 'footpad', 'hedgewitch', 'poacher'], 'The fire is somebody’s. They have stepped back from it.'),
  wayout: bar('The Back of the Cave', ['madhermit', 'wight', 'changeling', 'knocker'], 'Whatever the smugglers stopped coming here because of.'),
  foes: ['wildman', 'hedgewitch', 'footpad', 'madhermit', 'knocker'],
  holds: ['coin', 'gear', 'rest', 'worse'],
  names: ['Hag’s Hole', 'The Cold Mouth', 'Crow Hole', 'The Weeping Cave', 'Wolf Den Scar', 'Harrow Hole', 'The Long Hole', 'Mother’s Cave', 'Elder Hole', 'The Dripping Cellar'],
  leadsTo: ['mine', 'mountain-pass', 'hermitage', 'moor', 'kings-forest', 'cistern', 'wreckers-coast', 'barrow-field'],
});
k('mine', 'Mine', 'under', 'mid', 0, 'The silver ran out. The digging did not.', {
  hint: 'Silver, the deeper the better. You decide how deep, one level at a time.',
  lawName: 'Deeper', lawKind: 'go-deeper', lawHolds: 'all', lawTilt: 'both',
  law: 'The mine is as deep as you make it. After each fight below, turn back or go down a level: one more fight, with no rest before it, against an enemy 1 level stronger. The seam pays for each level reached: 8 coin, then 16, then 32, weighed out when you come up. There are 3 levels down.',
  lawNote: 'A stay of four steps or of seven, and you choose which with your Health in front of you. Yield below and you come up with nothing from the seam. What bars the way up is as strong as the deepest level you reached.',
  steps: steps(['gate', 'go', 'fight', 'wayout'], 'Four steps at the least. Each level deeper adds one fight: seven at the most.'),
  locations: [
    L('The Tally-Man’s Hut', 'service', 'Lamp oil, rope, a pick. He buys ore and asks nothing', 'price'),
    L('The Adit Shrine', 'service', 'The miners’ saint: a blessing before the dark', 'price'),
    L('The Smelting Hearth', 'service', 'Gear mended, an edge put back', 'price', 'smith'),
    L('The Treadwheel', 'door', 'A day on the wheel drains a level: one fight below is against something half-drowned', 'check'),
    L('The Timber Stack', 'door', 'Props to set: 6 Guard at the start of every fight below', 'check'),
    L('The Old Workings', 'unknown', 'A gallery older than the mine', 'choice'),
    L('The Sump', 'unknown', 'Black water, and something that taps back', 'choice'),
  ],
  fightsAt: ['The First Level', 'The Second Level', 'The Third Level', 'The Deep Level'],
  gate: bar('The Adit', ['bailiffs', 'sergeant', 'pitfighter'], 'The owner’s overseer, and the men he keeps for arguments.'),
  wayout: bar('The Way Up', ['knocker', 'wight', 'mute', 'choirbelow'], 'A light where no miner is, and a tapping that counts.'),
  foes: ['pitfighter', 'knifeman', 'knocker', 'wight', 'changeling', 'madhermit', 'charcoal-burner', 'siege-wright'],
  holds: ['coin', 'gear', 'blessing', 'worse'],
  names: ['Greyseam', 'The Widow Lode', 'Ironsump', 'Harrow Delf', 'The King’s Silver', 'Deep Kettle', 'Coldlode', 'The Black Adit', 'Marrow Delf', 'Rustgrove'],
  leadsTo: ['mountain-pass', 'cave', 'garrison', 'market-town', 'cistern', 'catacomb', 'moor', 'keep'],
});
k('cistern', 'Cistern', 'under', 'mid', 1, 'The city drinks from it and prefers not to think about it.', {
  hint: 'Water under everything, and stairs up into three different places. You choose where you surface.',
  lawName: 'Three ways up', lawKind: 'choose-exit', lawHolds: 'all', lawTilt: 'helps',
  law: 'The cistern runs under everything. There is no single way out: the last column holds 3, each a fight shown from the start, each under a different place. Win one and you come up inside that place, past its gate: you see no roads, and fight no gate fight there.',
  lawNote: 'The one stay where the next place is chosen by a fight and not by a road card. You see the kind of place above each stair and its law, not its state. The Sight shows the state as well.',
  steps: steps(P5, 'The way-out column holds three fights, not one.'),
  locations: [
    L('The Water-Sellers’ Landing', 'service', 'A dry ledge, a fire, a boat for hire', 'price'),
    L('The Ratcatcher’s Nook', 'service', 'Traps, poison, a terrier, and what he has seen down here', 'price'),
    L('The Drowned Arch', 'door', 'A swim under the vault to a chamber nobody has robbed', 'check'),
    L('The Offering Grate', 'door', 'A century of coins dropped through from the church above', 'venture'),
    L('The Smugglers’ Stair', 'door', 'A fourth way up, for a consideration', 'deal'),
    L('The Settling Tank', 'unknown', 'Something large, moving the wrong way', 'choice'),
    L('The Cold Chapel', 'unknown', 'Candles, hoods, and a congregation that stops singing', 'choice', 'cult-acolyte'),
  ],
  fightsAt: ['The Long Vault'],
  gate: bar('The Grating', ['cutpurses', 'knifeman', 'beggars'], 'The people who live where the city’s water does.'),
  wayout: bar('The Three Stairs', ['knifeman', 'greysister', 'cult-acolytes', 'thieftaker', 'beggar-king'], 'Three stairs, a door at the top of each, and somebody on every one.'),
  foes: ['knifeman', 'cutpurses', 'drowned', 'beggars', 'cult-acolytes', 'changeling'],
  holds: ['coin', 'passage', 'trade', 'rumours', 'worse'],
  names: ['The Kings’ Cistern', 'The Under-Water', 'The Hundred Pillars', 'Coldvault', 'The Drowned Cellars', 'The Deep Conduit', 'Saint Maren’s Well-House', 'The Black Tank', 'The Low Sluice', 'Greyvault'],
  leadsTo: ['walled-city', 'old-capital', 'catacomb', 'the-liberty', 'cathedral-close', 'port', 'sacked-town', 'dead-city', 'fair-of-thieves'],
});
k('catacomb', 'Catacomb', 'under', 'late', 1, 'Six hundred years of the faithful, shelved, and not all of them resting.', {
  danger: 3, hint: 'Relics and grave goods among the quiet dead. They stay quiet if you do.',
  lawName: 'Tread softly', lawKind: 'noise', lawHolds: 'all', lawTilt: 'both',
  law: 'Every attack card costing 2 or more that you play down here adds 1 Wake, and Wake does not fade. For every 3 Wake, another of the dead gets up: the next enemy you meet has 12 more Health and deals 2 more with every blow.',
  lawNote: 'Light blows and curses are quiet; a greatsword is not. A Sworn reaches the last chamber with a crowd behind the saint, and a Crone on tiptoe meets it alone. The count is shown on the map. Walking past a place to go lets 1 Wake settle.',
  steps: steps(P7),
  locations: [
    L('The Lamp-Seller', 'service', 'Light, and felt to wrap your boots in', 'price'),
    L('The Martyrs’ Vault', 'service', 'A relic touched: a Litany learned, Nerve restored', 'price'),
    L('The Bone-Sorter', 'service', 'An old lay brother who will shelve a card for you, for good', 'price'),
    L('The Ossuary Wall', 'door', 'Rings still on the fingers', 'venture'),
    L('The Collapsed Gallery', 'door', 'A noble’s tomb behind the fall. Shifting it is not quiet', 'check'),
    L('The Thieves’ Rope', 'door', 'A rope down from the city, and the people who use it', 'deal', 'relic-thief'),
    L('The Sealed Niche', 'unknown', 'Mortared shut from this side', 'choice'),
    L('The Painted Crypt', 'unknown', 'A family, painted at dinner, watching the door', 'choice'),
  ],
  fightsAt: ['The Narrow Gallery', 'The Crossing of Four Ways'],
  gate: bar('The Charnel Door', ['hangedmen', 'greysister', 'relic-thief'], 'Somebody is already down here, working by a shuttered lamp.'),
  wayout: bar('The Saint’s Chamber', ['bone-saint', 'barrowking', 'choirbelow', 'weepingsaint'], 'Hands still joined. Whatever it prays to has begun to answer.'),
  foes: ['hangedmen', 'wight', 'relic-thief', 'greysister', 'mute', 'grave-bride', 'resurrection'],
  holds: ['relic', 'laid', 'blessing', 'coin', 'worse'],
  names: ['The Long Sleep', 'Saint Orran’s Undercroft', 'The Bone Streets', 'The Low Minster', 'The Hundred Thousand', 'Marrowgate Vaults', 'The Quiet Parish', 'The Under-Close', 'Hild’s Galleries'],
  leadsTo: ['cathedral-close', 'old-capital', 'walled-city', 'cistern', 'sunk-abbey', 'dead-city', 'abbey', 'the-liberty'],
});
k('sunk-abbey', 'Sunk abbey', 'under', 'late', 2, 'The lake rose. The brothers went on singing.', {
  danger: 3, hint: 'A drowned house of God, its books and plate untouched. Everything here is said twice.',
  lawName: 'The echo', lawKind: 'echo', lawHolds: 'all', lawTilt: 'both',
  law: 'Everything here is said twice. The first card you play each round happens twice. In rounds 3, 6 and 9, so does the enemy’s move.',
  lawNote: 'The order you play in becomes the whole question: lead with the card worth doubling, and count the rounds. An Oath sworn first is sworn twice. A card that is Used up is used up once and happens twice. A burden cannot be played, so it cannot echo.',
  steps: steps(P6),
  locations: [
    L('The Flooded Nave', 'door', 'Plate on the altar, under a fathom of clear water', 'check'),
    L('The Abbot’s Tomb', 'door', 'He was buried with the house’s seal and its debts', 'venture'),
    L('The Reliquary Stair', 'door', 'Down again, to what they valued most', 'check'),
    L('The Scriptorium Shelf', 'service', 'A curse or a Litany, for those who can read it wet', 'price'),
    L('The Last Brother', 'service', 'One monk still keeps the hours: a Wound mended, a burden heard', 'price', 'hedge-priest'),
    L('The Choir Stalls', 'unknown', 'Forty seats, and the singing comes from under them', 'choice'),
    L('The Bell under the Water', 'unknown', 'It can still be rung. Nobody has', 'choice'),
  ],
  fightsAt: ['The Cloister under Water', 'The Night Stair'],
  gate: bar('The Sunken Porch', ['drowned', 'greysister', 'deacon'], 'A lay brother, still keeping the door, still asking your business.'),
  wayout: bar('The Chapter House Below', ['choirbelow', 'flayedprior', 'weepingsaint'], 'The whole chapter, in their stalls, on the last verse.'),
  foes: ['drowned', 'greysister', 'deacon', 'flayedprior', 'mute', 'fenlights'],
  holds: ['relic', 'curse', 'card', 'mending', 'worse'],
  names: ['Saint Cuth’s under the Lake', 'The Drowned Minster', 'Sunk Wend', 'The Abbey in the Mere', 'Brannoc’s Deep', 'The Low Choir', 'Saint Eadgyth’s Below', 'The Bell Mere'],
  leadsTo: ['fen', 'drowned-village', 'catacomb', 'abbey', 'salt-marsh', 'cathedral-close', 'standing-stones', 'ferry'],
});

// ---------------------------------------------------------------- water
k('ford', 'Ford', 'water', 'early', 0, 'Knee-deep in summer, and the only crossing for ten miles.', {
  danger: 1, hint: 'A crossing, held against you. Stay on your feet in the water long enough and it is yours.',
  lawName: 'Hold the ford', lawKind: 'hold-to-win', lawHolds: 'all', lawTilt: 'helps',
  law: 'What is fought for here is the crossing, not the man. Any fight at the ford is yours if you are still standing in the water at the end of round 5: the enemy gives it up, and you take half its spoils. Beat it sooner and you take them all.',
  lawNote: 'Guard alone can win here: a character with armour and no blade may cross. An enemy that gives up the crossing is neither slain nor broken: no Ransom, and nothing on your conscience.',
  steps: steps(P4),
  locations: [
    L('The Washing Stones', 'service', 'A Wound washed, and everything the washerwomen know', 'price'),
    L('The Drovers’ Halt', 'service', 'A fire, a pot, a place among the cattle', 'price'),
    L('The Shallows', 'door', 'What others dropped, crossing in a hurry', 'venture'),
    L('The Stepping Stones', 'door', 'The dry way, to the island and what is cached on it', 'check'),
    L('The Fish Trap', 'door', 'Full. It is somebody’s', 'choice'),
    L('The Eyot', 'unknown', 'Somebody camped midstream, who cannot go to either bank', 'choice'),
    L('The Hanging Willow', 'unknown', 'A boat tied under it, and nobody in the boat', 'choice'),
  ],
  gate: bar('The Near Bank', ['tollmen', 'footpad', 'deserter', 'poacher'], 'Three men who have decided the river is theirs.'),
  wayout: bar('The Far Shallows', ['drunkknight', 'hedgeknight', 'champion'], 'A knight sworn to hold the ford against all comers. He is bored.'),
  foes: ['tollmen', 'footpad', 'deserter', 'poacher', 'drowned', 'cutpurses'],
  holds: ['rest', 'food', 'rumours', 'coin'],
  names: ['Harrowford', 'The Grey Wade', 'Stoneford', 'Widow’s Wade', 'Crowford', 'The Long Shallows', 'Dunford', 'Eldersford', 'Mireford', 'Saint Ivo’s Wade'],
  leadsTo: ['village', 'hamlet', 'toll-bridge', 'ferry', 'fen', 'kings-forest', 'old-road', 'heath', 'drowned-village'],
});
k('ferry', 'Ferry', 'water', 'early', 1, 'A rope, a flat boat, and a man who does not take coin.', {
  best: true, hint: 'A slow crossing with a strange boatman. He is paid in what you fight with.',
  lawName: 'The fare', lawKind: 'cards-as-coin', lawHolds: 'inside', lawTilt: 'both',
  law: 'The ferryman takes no coin. Everything on the crossing is paid for with cards from your deck: 1 Common card for a small thing, 1 Uncommon for a mending or a card from his chest, 1 Rare for the best he has. He does not take burdens. At the way out he plays what you paid him.',
  lawNote: 'Laying cards down for nothing, and shopping with them, and then facing them. A Strike paid is a Strike coming back. Pay him in guard cards and he only guards. Signature cards from gear and followers cannot be paid.',
  steps: steps(P4),
  locations: [
    L('The Landing Stage', 'service', 'Bread, a blanket, a seat out of the wind: a Common each', 'price', 'ferryman'),
    L('The Ferryman’s Chest', 'service', 'What other passengers paid: cards, for cards', 'price'),
    L('The Lantern at the Prow', 'service', 'He knows both banks: a mending, or the roads ahead told plainly', 'price'),
    L('The Rope', 'door', 'Haul with him, and he owes you something', 'check'),
    L('The Other Passengers', 'unknown', 'Whoever else is crossing, and why they keep their hood up', 'choice', 'pilgrim'),
    L('The Midstream Shoal', 'unknown', 'The boat stops. He says it always stops here', 'choice'),
    L('The Drowned Fare', 'unknown', 'A hand on the gunwale, from the wrong side', 'choice'),
  ],
  gate: bar('The Near Landing', ['cutpurses', 'tollmen', 'footpad', 'drowned'], 'People who meant to cross and could not pay his kind of fare.'),
  wayout: bar('The Far Landing', ['ferryman', 'drowned', 'poacher'], 'He remembers every fare. He has had the time.'),
  foes: ['drowned', 'cutpurses', 'footpad', 'tollmen'],
  holds: ['laid', 'card', 'mending', 'rumours'],
  names: ['The Grey Ferry', 'Widow’s Crossing', 'The Chain Ferry at Dun', 'Sorrow Water Ferry', 'The Last Penny', 'Eelpool Ferry', 'The Slow Boat', 'Black Water Crossing', 'The Rope Ferry', 'Mirewater Ferry'],
  leadsTo: ['port', 'fen', 'salt-marsh', 'drowned-village', 'village', 'market-town', 'pilgrim-road', 'toll-bridge', 'ford'],
});
k('wreckers-coast', 'Wreckers’ coast', 'water', 'mid', 0, 'A poor village with a very good lamp.', {
  hint: 'Cargo, cheap and wet. There would be more of it if somebody lit the lamp.',
  lawName: 'False lights', lawKind: 'make-a-fight', lawHolds: 'inside', lawTilt: 'both',
  law: 'The village lives by its lamp. At any place to go you may light it, in place of what the place holds: a ship comes in, and you fight its crew at once. Win, and you take cargo a tier above what the place would have given, and a Guilt. Each ship after the first comes with a crew 1 level stronger.',
  lawNote: 'A fight made on purpose, for better goods and a worse conscience. The Oathbound will not light it. Cargo is gear, goods and coin, never a lesson or a mending. The Wrecked Crew start half-drowned: three men down, one more on his feet each round.',
  steps: steps(P5),
  locations: [
    L('The Salvage Sheds', 'service', 'Last month’s cargo, cheap, with the marks filed off', 'price'),
    L('The Widow’s Kitchen', 'service', 'Fish stew and a bed that was somebody’s', 'price'),
    L('The Chapel of the Drowned', 'service', 'A Guilt heard. The priest has heard this one before', 'price', 'hedge-priest'),
    L('The Net Lofts', 'door', 'Hands for a night’s work, and dice while they wait', 'wager'),
    L('The Lamp Rock', 'door', 'The lamp itself, and who keeps the oil', 'choice'),
    L('The Cove', 'unknown', 'Something came in on the tide without being asked', 'choice'),
    L('The Exciseman’s Grave', 'unknown', 'Fresh flowers. Nobody here liked him', 'choice'),
  ],
  fightsAt: ['The Shingle', 'The Cliff Path'],
  gate: bar('The Cliff Road', ['knifeman', 'poacher', 'cutpurses', 'bailiffs'], 'The village watches strangers the way it watches weather.'),
  wayout: bar('The Headland', ['reavers', 'taxfarmer', 'thieftaker', 'jarl'], 'The excise, or the people the excise is afraid of.'),
  foes: ['knifeman', 'drowned', 'wreck-crew', 'reavers', 'poacher'],
  holds: ['gear', 'trade', 'coin', 'rest', 'worse'],
  names: ['Lantern Cove', 'Wrack Head', 'The Widow Rocks', 'Falselight', 'Corpse Sound', 'Gull Scar', 'The Teeth', 'Sorrow Cove', 'Marrow Head', 'Dusk Haven'],
  leadsTo: ['port', 'wreck', 'salt-marsh', 'cave', 'fair-of-thieves', 'hamlet', 'ferry', 'ice-road'],
});
k('salt-marsh', 'Salt marsh', 'water', 'mid', 1, 'Twice a day the sea takes it back and counts what is on it.', {
  hint: 'Salt pans, cockle beds, a wreck out on the flats. Rich while the tide is out. Then the tide comes in.',
  lawName: 'The tide', lawKind: 'two-phase', lawHolds: 'all', lawTilt: 'both',
  law: 'The tide is out when you arrive and turns after your fourth step. While it is out, every set of doors has a fourth, out on the flats. Once it is in, every fight is fought in rising water: from round 4, each side loses 4 Health at the end of every round.',
  lawNote: 'Two laws in one stay, and the map shows where the turn falls. Take from the flats early; after the turn, win fast or lose alongside your enemy. The rising water counts toward the Wound line like any other loss.',
  steps: steps(P7, 'The tide turns after the fourth step: two visits to the flats, then two fights in the water.'),
  locations: [
    L('The Salt Pans', 'door', 'White gold, bagged and waiting for a cart', 'choice'),
    L('The Cockle Beds', 'door', 'Out on the flats: food, and now and then a pearl', 'venture'),
    L('The Seal Bank', 'door', 'Out on the flats: something the seals are keeping off', 'venture'),
    L('The Samphire Women', 'service', 'Salve, a Wound mended, the hour of the turn told exactly', 'price', 'herbwife'),
    L('The Wildfowler’s Hide', 'service', 'A crossbow and bolts, sold by a man who dislikes company', 'price', 'crossbowman'),
    L('The Salt-Boilers’ Sheds', 'service', 'A fire that never goes out, and a floor to sleep on', 'price'),
    L('The Wreck on the Flats', 'unknown', 'Ribs in the mud, and footprints going out but not back', 'choice'),
    L('The Causeway Cross', 'unknown', 'Somebody tied to it, for the tide', 'choice'),
  ],
  fightsAt: ['The Creek', 'The Sea Wall'],
  gate: bar('The Sea Wall Gate', ['poacher', 'cutpurses', 'knifeman', 'drowned'], 'Men who know the hour of the tide and will not tell it.'),
  wayout: bar('The Last Causeway', ['reavers', 'fenlights', 'jarl'], 'A boat, drawn up where no boat should be at this tide.'),
  foes: ['drowned', 'poacher', 'fenlights', 'knifeman', 'reavers', 'wreck-crew'],
  holds: ['food', 'coin', 'gear', 'mending', 'worse'],
  names: ['The Saltings', 'Greyflats', 'Widow’s Wash', 'Eel Saltings', 'Sorrow Flats', 'The Sinking Hundred', 'Gullmarsh', 'Brackwater', 'The Dun Wash', 'Cocklestrand'],
  leadsTo: ['port', 'fen', 'wreckers-coast', 'wreck', 'ferry', 'drowned-village', 'leper-house', 'hamlet'],
});
k('wreck', 'Wreck', 'water', 'mid', 1, 'She broke her back on the bar, with her hold still full.', {
  best: true, hint: 'A full hold, and nobody’s. Whatever you take, you carry in your arms.',
  lawName: 'Arms full', lawKind: 'loot-in-deck', lawHolds: 'all', lawTilt: 'both',
  law: 'What you take from the wreck you carry in your arms: every find is a Salvage card in your fight deck until you have passed the way out. It does nothing in your hand. You may drop it for 1 Effort to gain 8 Guard, and then it is lost. What you still carry when you leave is yours.',
  lawNote: 'Every find makes the next fight worse and can save your life in it, once, at the price of itself. A follower carries one piece for you: it stays out of your deck. With Might 4, so do you.',
  steps: steps(P5),
  locations: [
    L('The Hold', 'door', 'Bales, casks and crates, some of them dry', 'venture'),
    L('The Captain’s Cabin', 'door', 'Charts, a sea chest, a good coat', 'check'),
    L('The Purser’s Chest', 'door', 'The ship’s coin, and the ship’s debts', 'check'),
    L('The Beach Camp', 'service', 'Survivors round a fire of ship’s timber: a rest, a share of biscuit', 'price'),
    L('The Carpenter’s Locker', 'service', 'Tools, nails, pitch: gear mended, by you, for a salvaged piece', 'price'),
    L('The Forecastle', 'unknown', 'Somebody is still aboard', 'choice'),
    L('The Chain Locker', 'unknown', 'Whatever she was carrying in irons', 'choice', 'slaver'),
  ],
  fightsAt: ['The Tilted Deck'],
  gate: bar('The Strand', ['knifeman', 'cutpurses', 'wreck-crew'], 'Others got here first and do not mean to share.'),
  wayout: bar('The Tide Line', ['reavers', 'slavers', 'jarl'], 'The owners, or people prepared to say so.'),
  foes: ['knifeman', 'drowned', 'wreck-crew', 'cutpurses', 'reavers'],
  holds: ['gear', 'coin', 'trade', 'follower', 'worse'],
  names: ['The Saint Maren', 'The Good Hope of Wend', 'The Widow’s Dowry', 'The Grey Gull', 'The King’s Ransom', 'The Patient', 'The Brannoc', 'The Three Sisters', 'The Osyth of Carrow', 'The Long Voyage'],
  leadsTo: ['wreckers-coast', 'port', 'salt-marsh', 'cave', 'ice-road', 'ferry', 'hamlet'],
});
k('ice-road', 'Ice road', 'water', 'late', 1, 'The water is the road until the thaw, and the thaw is later every year.', {
  danger: 3, hint: 'A frozen crossing: a sledge camp, a ship held in the ice. Cold hands are slow, and keep what they hold.',
  lawName: 'Cold hands', lawKind: 'cold-hands', lawHolds: 'all', lawTilt: 'both',
  law: 'Your hands are slow in the cold. You draw 3 cards a round here, not 5. But nothing is thrown down: cards you do not play stay in your hand, which holds up to 8.',
  lawNote: 'Every card is Held on the ice. A hand can be built over three rounds and spent in one; a burden drawn stays until the fight ends. Nerve spent on a fresh hand throws down everything you were keeping.',
  steps: steps(P6),
  locations: [
    L('The Fishing Holes', 'service', 'A windbreak, a fire on a sledge, fish', 'price'),
    L('The Sledge Camp', 'service', 'Furs, a winter cloak, gear from across the water', 'price'),
    L('The Charcoal Sled', 'service', 'A warm hour: in your next fight you draw 5, as anywhere', 'price', 'charcoal-burner'),
    L('The Ice-Bound Ship', 'door', 'Frozen in since the first frost, with her crew’s winter stores', 'venture'),
    L('The Thin Place', 'door', 'The short way. Walk past the next fight, or go through: 8 Health and a Fen-Water', 'check'),
    L('The Beacon Poles', 'unknown', 'The marked road. Somebody has moved the poles', 'choice'),
    L('The Frozen Traveller', 'unknown', 'Sitting up, pack still on, a letter in his hand', 'choice'),
  ],
  fightsAt: ['The Open Ice', 'The Pressure Ridge'],
  gate: bar('The Shore Ice', ['reavers', 'lostsoldier', 'madhermit', 'wildman'], 'Raiders use the ice as you do, and for the same reason.'),
  wayout: bar('The Far Shore', ['jarl', 'the-pack', 'palerider', 'famine'], 'It has walked across behind you, and it is not out of breath.'),
  foes: ['reavers', 'wildman', 'madhermit', 'drowned', 'changeling', 'the-pack'],
  holds: ['gear', 'rest', 'food', 'coin', 'worse'],
  names: ['The Winter Road', 'The White Crossing', 'Hild’s Ice', 'The Frozen Sound', 'The Long White', 'Coldwater Road', 'The Glass Mile', 'The Grey Ice', 'Marrowfrost Road', 'The Silent Crossing'],
  leadsTo: ['mountain-pass', 'wolf-wood', 'port', 'wreck', 'hermitage', 'watchtower', 'dead-city', 'wreckers-coast'],
});

// ---------------------------------------------------------------- uncanny
k('standing-stones', 'Standing stones', 'uncanny', 'any', 1, 'Nobody knows who raised them. Everybody knows not to count them.', {
  best: true, hint: 'A ring of stones and the people who meet in it. Inside, what a thing costs is not where it was.',
  lawName: 'Nothing where it was', lawKind: 'costs-move', lawHolds: 'all', lawTilt: 'both',
  law: 'At the start of every round, 1 card in your hand costs 1 Effort less and 1 other card costs 1 Effort more, for that round.',
  lawNote: 'The cards are chosen at random among those that have a cost. A card that costs nothing is not made cheaper, and a Burden is left alone. It replaces the exchange of 2 attributes of the earlier law, which could not be felt in a fight.',
  deepens: 'Against the lord of the ring 2 cards cost more.',
  steps: steps(P5),
  locations: [
    L('The Altar Stone', 'door', 'Something left on it, and something expected in return', 'choice'),
    L('The Bone Pit', 'door', 'Offerings, a long way down', 'venture'),
    L('The Fallen Stone', 'door', 'It could be raised again, by a strong back or a clever one', 'check'),
    L('The Sighting Stone', 'service', 'Look through the hole: the roads ahead, and what lies over them', 'price'),
    L('The Keeper of the Ring', 'service', 'A lesson that raises whichever attribute stands in the place of the one taught', 'price', 'bog-witch'),
    L('The Thirteenth Stone', 'unknown', 'There were twelve when you came in', 'choice'),
    L('The Cult’s Fire', 'unknown', 'Hoods, candles, and a place left open in the circle', 'choice', 'cult-acolyte'),
  ],
  fightsAt: ['The Avenue'],
  gate: bar('The Outer Ditch', ['hedgewitch', 'cult-acolytes', 'madhermit', 'preacher'], 'Five hoods, five candles. One of them is somebody’s daughter.'),
  wayout: bar('The Centre', ['cult-hierophant', 'changeling', 'mirror', 'nightmother', 'lastlord'], 'A bone mask, and behind it someone who read the wrong book properly.'),
  foes: ['cult-acolytes', 'hedgewitch', 'madhermit', 'changeling', 'fenlights'],
  holds: ['change', 'lesson', 'curse', 'rumours', 'worse'],
  names: ['The Nine Sisters', 'The Crone’s Teeth', 'The Dancers', 'Harrow Ring', 'The Thirteen', 'The Wedding Party', 'Rookstones', 'The Hag’s Table', 'The Counting Stones', 'The Silent Men'],
  leadsTo: ['heath', 'moor', 'barrow-field', 'witch-wood', 'crossroads', 'hermitage', 'house-not-there', 'wild'],
});
k('crossroads', 'Crossroads', 'uncanny', 'any', 1, 'Four roads, a gibbet, and somebody who has been expecting you.', {
  hint: 'You may ask for anything here. You will be told what it costs, and it is never coin.',
  lawName: 'Ask and be answered', lawKind: 'ask-and-pay', lawHolds: 'inside', lawTilt: 'both',
  law: 'Once at each place to go you may name what you want, in place of what it holds: gear, a card, coin, a mending, a follower, a burden gone. It is offered at once, at a price that is never coin: 6 Health, 2 of your maximum Health, a burden, a card, a follower, or 1 Nerve that you hold. Refuse the first price and you must pay the second.',
  lawNote: 'The price is drawn from what you have, so a character with nothing to lose is asked for Health. A card taken in payment is of the crossroads’ choosing, not yours. The Pact-bound have dealt here before and hears both prices at once.',
  deepens: 'Late: what is offered is a tier better, and so is what is asked: an attribute point and a trait are added to the prices.',
  steps: steps(P4),
  locations: [
    L('The Stranger’s Fire', 'service', 'The one who asks what you want', 'price'),
    L('The Buried Thing', 'door', 'Dug in where four roads meet, so it cannot find its way home', 'venture'),
    L('The Milk Stone', 'door', 'Offerings left for somebody. Take, or add', 'choice'),
    L('The Fiddler', 'door', 'He will play you for it', 'wager'),
    L('The Signpost', 'unknown', 'Four arms, and none of them names where you came from', 'choice'),
    L('The Gibbet Cage', 'unknown', 'Its tenant would like a word', 'choice'),
    L('The Suicide’s Grave', 'unknown', 'Unmarked, and tended', 'choice'),
  ],
  gate: bar('The Fourth Road', ['footpad', 'hedgewitch', 'hangedmen', 'changeling'], 'Somebody waiting, who says they were told to.'),
  wayout: bar('The Road You Did Not Come By', ['changeling', 'hangedmen', 'mirror', 'nightmother', 'palerider'], 'It arrives when you are ready to leave. It has your walk.'),
  foes: ['hedgewitch', 'hangedmen', 'changeling', 'footpad', 'fenlights'],
  holds: ['asked', 'change', 'worse'],
  names: ['The Hanging Cross', 'Sorrow’s Cross', 'Hag Cross', 'The Wrong Turning', 'Gallow Cross', 'Dusk Cross', 'The Fiddler’s Cross', 'Nine Ways', 'The Buried Cross', 'Widow’s Cross'],
  leadsTo: ['town', 'wild', 'ruin', 'holy', 'uncanny', 'outcast', 'war'],
});
k('witch-wood', 'Witch-wood', 'uncanny', 'mid', 1, 'The trees are hung with things people wanted to forget.', {
  hint: 'Charms, curses, a wise-woman’s cot. The wood keeps a little of you at every step.',
  lawName: 'Hung on the trees', lawKind: 'cards-hung', lawHolds: 'inside', lawTilt: 'both',
  law: 'At each step inside the wood, 1 card of your choice is hung on the trees and is out of your deck. Burdens will not hang. At the way out, after the fight, take them all back, or leave any you like for good: for each one left, a curse card of the wood’s choosing joins your deck.',
  lawNote: 'Four steps inside, four cards hung: the deck you bring to the oldest tree is your best cards and all your burdens. Leaving cards is laying them down for nothing, paid for in curses that a character without Wits can hardly use.',
  steps: steps(P6),
  locations: [
    L('The Witch’s Cot', 'service', 'Salve, a curse lifted, a curse taught', 'price', 'herbwife'),
    L('The Charm-Seller’s Stump', 'service', 'Small relics, on trust that they work', 'price'),
    L('The Hanged Dolls', 'door', 'One for everybody in the nearest village. One is new', 'choice'),
    L('The Black Pool', 'door', 'Look in: the roads ahead, or something looking back', 'check'),
    L('The Rag Tree', 'unknown', 'Other people’s cards, hung and never fetched', 'venture'),
    L('The Ring of Toadstools', 'unknown', 'Somebody asleep inside it, for a long time', 'choice'),
    L('The Lost Child', 'unknown', 'Crying, a little way off the path, exactly as a child cries', 'choice'),
  ],
  fightsAt: ['The Thorn Path', 'The Clearing'],
  gate: bar('The Thorn Hedge', ['hedgewitch', 'wildman', 'changeling'], 'She would rather not hurt you. She would rather you turned round.'),
  wayout: bar('The Oldest Tree', ['nightmother', 'bog-witch', 'greysister'], 'Everything hung in the wood hangs, in the end, from her.'),
  foes: ['hedgewitch', 'changeling', 'fenlights', 'wildman', 'madhermit', 'cult-acolytes'],
  holds: ['curse', 'laid', 'relic', 'mending', 'worse'],
  names: ['Hagshaw', 'The Witchwood', 'Crone’s Holt', 'Thornmother Wood', 'The Whispering Shaw', 'Nightshade Holt', 'The Wood of Rags', 'Elder Mother’s Wood', 'Yarrow Holt', 'The Black Holt'],
  leadsTo: ['kings-forest', 'fen', 'standing-stones', 'crossroads', 'wolf-wood', 'hermitage', 'house-not-there', 'hamlet', 'moor'],
});
k('house-not-there', 'The house that was not there', 'uncanny', 'mid', 3, 'It was not on Fallow Moor yesterday. Every window is lit, and dinner is laid for you.', {
  best: true, gateHidden: true, danger: 3, hint: 'A lit house, a generous host, anything you could want. You cannot die here. That is counted.',
  lawName: 'The Host keeps count', lawKind: 'cannot-die', lawHolds: 'all', lawTilt: 'both',
  law: 'You cannot die in this house. Your Health cannot fall below 1 here, whatever is done to you. The Host keeps count: for each blow that would have killed you, a Deep Wound joins your deck at the door as you leave.',
  lawNote: 'Fight as recklessly as you like, and count. A Deep Wound cannot be played and costs 1 Health each time it is drawn; a leech can make it a Wound. At 1 Health you fight on: the fights here end when the enemy is down or when you yield.',
  condition: 'Met once in a run at the most. It is never on the same road twice.',
  steps: steps(P6),
  locations: [
    L('The Dining Hall', 'service', 'A feast: Health full, and you will be asked back', 'price'),
    L('The Library', 'service', 'Any one card you can name, taught in an evening', 'price'),
    L('The Guest Room', 'service', 'The best sleep of your life, and a dream that stays', 'price'),
    L('The Cellar', 'door', 'A hundred years of wine, and the door to the lower cellar', 'venture'),
    L('The Mirror Room', 'door', 'One of them shows you as you could be', 'choice'),
    L('The Portrait Gallery', 'unknown', 'The last frame holds a face you shave', 'choice'),
    L('The Locked Nursery', 'unknown', 'Somebody inside is counting, quietly', 'choice'),
    L('The Kitchen', 'unknown', 'Nobody cooks. Dinner is always ready', 'choice'),
  ],
  fightsAt: ['The Long Corridor', 'The Stair That Goes Up Twice'],
  gate: bar('The Front Door', ['changeling', 'fenlights', 'greysister'], 'A servant who is certain you are expected.'),
  wayout: bar('The Door You Came In By', ['the-host', 'mirror'], 'He is delighted you could come. He would be so sorry to see you go.'),
  foes: ['changeling', 'fenlights', 'greysister', 'duellist', 'knifeman', 'hangedmen'],
  holds: ['card', 'rest', 'gear', 'change', 'worse'],
  names: ['The House at the Turn of the Road', 'The Lit House', 'Nobody’s Hall', 'The House with One Lamp', 'The Kind House', 'Welcome Hall', 'The House in the Hollow', 'Latecomers’ Hall', 'The Guest House'],
  leadsTo: ['wild', 'ruin', 'uncanny', 'crossroads', 'witch-wood', 'old-road'],
});
k('dead-mens-fair', 'The Dead Men’s Fair', 'uncanny', 'late', 4, 'One night a year, on the ice below the Winter Minster, the dead sell what they died with.', {
  danger: 3, hint: 'A fair held by the dead. On one table lies everything you carried in your last life. Coin is not taken.',
  lawName: 'Priced in what you are', lawKind: 'pay-in-self', lawHolds: 'inside', lawTilt: 'both',
  law: 'Coin does not pass at the Dead Men’s Fair. Everything is priced in what you are. A Common thing costs 2 of your maximum Health. An Uncommon thing costs 4, or 1 Nerve that you hold. A Rare thing costs 1 point of an attribute. The dead buy as well as sell: for each burden you sell them, your maximum Health rises by 2.',
  lawNote: 'On the first table lie the deck and the gear your last character died with, piece by piece, at these prices. If nobody of yours has died on the road, the table holds a stranger’s. What is paid here does not come back by any means.',
  condition: 'One of a kind. It is on no road until late depth, and it is offered once: turn away and it is not seen again in that run.',
  after: 'Whoever buys three things or more is known to the dead from then on: no enemy that is of the Dead will be the first to strike. In every later fight with one, it does nothing in round 1.',
  steps: steps(P6),
  locations: [
    L('The Table of Your Own', 'service', 'Everything your last life ended with, laid out and labelled', 'price'),
    L('The Weigher', 'service', 'He tells you what you are worth, and changes one kind for another', 'price'),
    L('The Stall of Last Words', 'service', 'What the dead know of the roads ahead: the whole of the next place, shown', 'price'),
    L('The Stall of Names', 'door', 'A trait to sell, and somebody else’s to buy', 'deal'),
    L('The Ring of the Dead', 'door', 'They will fight you for a stake of Health. They are not tired', 'wager'),
    L('The Players', 'unknown', 'A play about somebody’s death. The lead is familiar', 'choice'),
    L('The Pie-Woman', 'unknown', 'Hot, and she will not say of what. Do not eat', 'choice'),
    L('The Gate-Penny Man', 'unknown', 'He kept what you paid to come in', 'choice'),
  ],
  fightsAt: ['The Dark between the Stalls'],
  gate: bar('The Fair Field Gate', ['hangedmen', 'barrowking', 'grave-bride'], 'A dead man asks for the gate-penny. He does not mean coin.'),
  wayout: bar('The Last Stall', ['yourdead'], 'The one who walked this road before you, and would like it back.'),
  foes: ['hangedmen', 'wight', 'grave-bride', 'barrowking', 'ashenhost'],
  holds: ['gear', 'card', 'relic', 'change', 'worse'],
  names: ['The Dead Men’s Fair'], alsoCalled: ['The Midnight Market', 'Saint Nobody’s Fair', 'The Fair on the Wrong Day'],
  leadsTo: ['crossroads', 'barrow-field', 'old-road', 'catacomb', 'heath'],
  doubt: 'Leans on the game remembering the last character who died. The combat catalogue’s Your Own Dead already assumes it.',
});

// ---------------------------------------------------------------- outcast
k('outlaw-camp', 'Outlaw camp', 'outcast', 'early', 0, 'Forty men who could not go home, and one who will not.', {
  hint: 'Stolen goods, a fence, hard men round a fire. A man beaten here can be spared, and remembers it.',
  lawName: 'An open hand', lawKind: 'spared-men-join', lawHolds: 'all', lawTilt: 'both',
  law: 'When an enemy in the camp is at half Health or less, you may offer your hand in place of a blow: the fight ends, you take no spoils, and he stands with you at the way out: his card (deal 6, or gain 6 Guard) is in your deck for that fight. The Chief cannot be offered your hand.',
  lawNote: 'Spoils now, or a man later. You choose which the card does each time it is played. After the way out one of them may follow you, if your Presence has room.',
  steps: steps(['gate', 'go', 'fight', 'go', 'fight', 'wayout'], 'Three men may be spared before the Chief: the sentry at the gate and one at each fight. The second fight runs straight on to him.'),
  locations: [
    L('The Cooking Fire', 'service', 'Venison that is the king’s, and a place to sleep near it', 'price'),
    L('The Fence', 'service', 'Good gear, cheap, with a history', 'price'),
    L('The Archery Butts', 'service', 'Finesse, taught by men who eat by it', 'price'),
    L('The Loot Pit', 'door', 'The band’s common stock, under a hurdle and a guard', 'venture'),
    L('The Chief’s Table', 'door', 'Work, for somebody he can afford to lose', 'deal', 'outlaw-chief'),
    L('The Lookout Oak', 'door', 'Climb it: every road for a day’s walk', 'check'),
    L('The Prisoner’s Tree', 'unknown', 'A merchant’s son, tied, and priced', 'choice'),
  ],
  fightsAt: ['The Ring by the Fire', 'The Snare Line'],
  gate: bar('The Sentry’s Whistle', ['poacher', 'footpad', 'deserter'], 'You heard the whistle. He meant you to.'),
  wayout: bar('The Chief’s Ground', ['outlaw-chief'], 'He leads because nobody has yet beaten him before the others.'),
  foes: ['poacher', 'footpad', 'deserter', 'cutpurses', 'drunkknight', 'fletcher'],
  holds: ['gear', 'follower', 'lesson', 'coin'],
  names: ['Wolfshead Hollow', 'The Hidden Dene', 'Outlaws’ Oak', 'The Free Company’s Rest', 'The Camp at Crow Scar', 'Broken Men’s Dell', 'The Lost Hundred', 'Ragged Holt', 'Masterless Dene', 'The Green Camp'],
  leadsTo: ['kings-forest', 'heath', 'hamlet', 'village', 'toll-bridge', 'fair-of-thieves', 'old-road', 'cave', 'gallows-hill'],
});
k('leper-house', 'Leper house', 'outcast', 'mid', 1, 'Outside the walls by law, and kinder than anything inside them.', {
  danger: 1, hint: 'The sick, and those who nurse them. They take from you what nobody else will, and ask a promise for it.',
  lawName: 'A burden for a promise', lawKind: 'burden-for-promise', lawHolds: 'inside', lawTilt: 'both',
  law: 'At each place to go inside, the house lifts one burden from your deck and asks no coin. For each, A Promise joins your deck: alms of 8 coin, to be laid at the next holy place you enter. Lay them there and the Promise is kept. Pass a holy place by, or fail to pay, and each becomes Shame.',
  lawNote: 'A Promise cannot be played, and a kept one becomes a Rare card of your choosing. So the house trades a burden for a dead card, a debt of 8 coin and your choice of road: the next holy place is where you are going. A holy place is passed by when a road to one is offered and you take another.',
  steps: steps(P5),
  locations: [
    L('The Infirmary of the Clean', 'service', 'Wounds dressed by people with a great deal of practice', 'price'),
    L('The Saint’s Bath', 'service', 'The Pox and Grave-Rot washed, slowly', 'price', 'abbess'),
    L('The Garden of Simples', 'service', 'Salve, and what to do with it', 'price', 'herbwife'),
    L('The Alms Box', 'door', 'Give, or take. Nobody is watching it', 'choice'),
    L('The Master’s Cell', 'door', 'A letter to carry to somebody who will not want it', 'deal'),
    L('The Chapel Squint', 'unknown', 'A slit in the wall, for hearing mass from outside', 'choice'),
    L('The Clapper Gate', 'unknown', 'Somebody healthy, begging to be let in', 'choice'),
  ],
  fightsAt: ['The Outer Yard'],
  gate: bar('The Road Outside', ['townsmen', 'beggars', 'bailiffs', 'preacher'], 'Townsmen with torches, come to move the house further off.'),
  wayout: bar('The Boundary Cross', ['townsmen', 'flagellants', 'greysister', 'taxfarmer'], 'The torches again. There are more of them now.'),
  foes: ['townsmen', 'beggars', 'plaguecart', 'greysister', 'flagellants', 'preacher'],
  holds: ['laid', 'mending', 'errand', 'blessing'],
  names: ['Saint Maren’s Lazar House', 'The Spital at Dun', 'Clapper End', 'Saint Neot’s Without', 'The Clean Brothers', 'Lazar Cot', 'The House of the Bell', 'Saint Sidwell’s Spital', 'The Outer Hospital', 'Mercy Without the Walls'],
  leadsTo: ['pilgrim-road', 'abbey', 'wayside-shrine', 'market-town', 'plague-village', 'salt-marsh', 'hermitage', 'cathedral-close'],
});
k('plague-village', 'Plague village', 'outcast', 'mid', 0, 'The doors are marked, the well is sweet, and nobody is selling.', {
  danger: 3, hint: 'A whole village, open and unattended. Everything is free. Everything has been breathed on.',
  lawName: 'Free, and unclean', lawKind: 'free-with-reckoning', lawHolds: 'inside', lawTilt: 'both',
  law: 'Nothing in the village has a price, because nobody is left to ask one: every service, door and ware is free. Each thing you take or use adds a red cross to a deck of 10 blanks. After the way out, turn 3 cards: each red cross turned is the Pox in your deck.',
  lawNote: 'The count is shown, so the odds are yours to read: three things taken is about two chances in three of one Pox. A leech’s mask takes 2 red crosses out before the turn. The Pox makes the first card you play in a round cost 1 more when it is drawn; an infirmary cures it.',
  steps: steps(P5),
  locations: [
    L('The Shut Inn', 'service', 'A bed, a full larder, nobody at the bar', 'price'),
    L('The Smithy Left Open', 'service', 'Finished work on the bench: gear, for the taking', 'price'),
    L('The Apothecary’s Shelves', 'service', 'Salve and physic. He trusted them too', 'price'),
    L('The Priest’s House', 'service', 'He is dying, and has time for one more confession', 'price', 'hedge-priest'),
    L('The Red-Cross Doors', 'door', 'Three houses, each as its people left it', 'venture'),
    L('The Granary', 'door', 'Enough for a winter, and the rats are dead too', 'choice'),
    L('The Child at the Window', 'unknown', 'Alive, and alone, and not coughing', 'choice'),
    L('The Open Grave', 'unknown', 'Not yet filled in. Something in it moved', 'choice'),
  ],
  fightsAt: ['The Street of Crosses'],
  gate: bar('The Warning Post', ['bailiffs', 'sergeant', 'beggars', 'plaguecart'], 'A cordon, paid to keep the sickness in. You are going the wrong way.'),
  wayout: bar('The Lime Pit', ['plague-doctor', 'plaguecart', 'famine'], 'A beak full of herbs, and a rod to keep you at its length.'),
  foes: ['plaguecart', 'beggars', 'resurrection', 'greysister', 'flagellants', 'cutpurses'],
  holds: ['gear', 'rest', 'mending', 'food', 'follower', 'worse'],
  names: ['Withern-under-Cross', 'The Shut Village', 'Redcross Thorpe', 'Limepit', 'Sorrowstead', 'Crossdoor', 'The Silent Thorpe', 'Nether Quiet', 'Lostwick', 'Coldhearth'],
  leadsTo: ['leper-house', 'burnt-land', 'hamlet', 'abbey', 'battlefield', 'fen', 'old-road', 'sacked-town'],
});
k('fair-of-thieves', 'Fair of thieves', 'outcast', 'mid', 1, 'Everything here was somebody else’s last week.', {
  hint: 'Stolen goods, a fighting ring, a book open on every bout. You can put coin on yourself.',
  lawName: 'The book is open', lawKind: 'bet-on-yourself', lawHolds: 'all', lawTilt: 'both',
  law: 'Before any fight at the fair you may stake up to 30 coin on yourself with the book. Win within 4 rounds and the stake is doubled. Win slower and you get it back. Lose or yield, and it is gone.',
  lawNote: 'A quick deck doubles its purse three times in a stay; a slow one can only break even, and is tempted to hurry. The Branded are known faces and get shorter odds: half as much again, not double. For Hire is paid its 4 coin on top.',
  steps: steps(P5),
  locations: [
    L('The Fence’s Wagon', 'service', 'Gear and relics at half price, with their owners still looking', 'price'),
    L('The School', 'service', 'Finesse, a Foul card, and how not to be seen learning either', 'price'),
    L('The Poison-Seller', 'service', 'Small bottles, plainly labelled, which is the frightening part', 'price'),
    L('The Dice Cloth', 'door', 'Straight dice, crooked dice, and a man who can tell', 'wager'),
    L('The Block', 'door', 'People for sale. One of them knows your name', 'choice', 'slaver'),
    L('The Informer', 'door', 'He sells what he knows. He would buy what you know', 'deal'),
    L('The Stolen Relic', 'unknown', 'A saint’s arm in a sack, and three parties who want it', 'choice', 'relic-thief'),
  ],
  fightsAt: ['The Ring', 'The Wagon Lines'],
  gate: bar('The Password', ['cutpurses', 'knifeman', 'footpad'], 'You do not know it. They will take the other kind of fee.'),
  wayout: bar('The Last Bout', ['pitfighter', 'slavers', 'thieftaker', 'assassin'], 'The fair’s own man, and the whole fair’s money on him.'),
  foes: ['cutpurses', 'knifeman', 'pitfighter', 'duellist', 'slavers', 'beggars'],
  holds: ['wager', 'gear', 'coin', 'lesson', 'follower'],
  names: ['Rogues’ Fair', 'The Fair at No Man’s Field', 'Cutpurse Green', 'The Black Horse Fair', 'Knaves’ Acre', 'The Fair without a Charter', 'Light-Finger Mead', 'The Wagon Fair', 'Gallows-Bait Fair', 'The Fair by Night'],
  leadsTo: ['market-town', 'port', 'outlaw-camp', 'the-liberty', 'wreckers-coast', 'old-road', 'toll-bridge', 'tourney-field'],
});
k('the-liberty', 'Liberty', 'outcast', 'late', 1, 'Forty acres where the king’s writ stops and the knife’s begins.', {
  danger: 3, hint: 'Forgers, receivers, an unlicensed leech. Nobody here pays today. Everybody pays at the bar.',
  lawName: 'On the slate', lawKind: 'on-the-slate', lawHolds: 'inside', lawTilt: 'both',
  law: 'No writ runs in the Liberty and nobody pays today. Any price here may be chalked on the slate in place of coin, up to 60 coin in all. The slate is read at the bar, after the way out: pay the sum and a quarter more, or carry it out as Debts, one for each 10 coin owing.',
  lawNote: 'You shop with coin you have not yet won: the fights inside and the way out are what pay the slate. A Debt costs 1 Effort when drawn and 6 coin to be rid of, so carrying it is cheaper in coin and dearer in fights. The Landed have credit to 100; the Branded, to 30.',
  steps: steps(P7),
  locations: [
    L('The Receiver’s Loft', 'service', 'Rare gear, stolen to order', 'price'),
    L('The Forger’s Garret', 'service', 'A seal, a pass, a pardon that will bear one look', 'price'),
    L('The Unlicensed Leech', 'service', 'Mending at half price, by a man struck off for cause', 'price', 'plague-doctor'),
    L('The Stews', 'service', 'A long rest, hot water, and no questions', 'price'),
    L('The Coiners’ Cellar', 'door', 'Bad coin for good, at three to one', 'deal'),
    L('The Debtors’ Tavern', 'door', 'Hands for hire who cannot leave the Liberty, and one who would', 'wager'),
    L('The Beggar King’s Court', 'door', 'He hears petitions. He has a slate too', 'deal'),
    L('The Sanctuary Stone', 'unknown', 'A man with one hand on it and a crowd waiting for him to let go', 'choice'),
  ],
  fightsAt: ['The Alley of Knives', 'The Roofs'],
  gate: bar('The Liberty Bar', ['knifeman', 'beggars', 'thieftaker'], 'A chain across the street, and no law on the far side of it.'),
  wayout: bar('The Bar Again', ['creditor', 'thieftaker', 'beggar-king', 'assassin'], 'Everyone you owe is waiting where the law begins again.'),
  foes: ['knifeman', 'cutpurses', 'beggars', 'pitfighter', 'duellist', 'assassin'],
  holds: ['gear', 'mending', 'trade', 'follower', 'worse'],
  names: ['The Liberty of Saint Wend', 'The Sanctuary at Carrowgate', 'No Man’s Ward', 'The Mint Liberty', 'The Liberty of the Broken Cross', 'Debtors’ Ward', 'The Bishop’s Blind Eye', 'The Rookery at Greygate', 'The Liberty of Saint Ivo'],
  leadsTo: ['walled-city', 'old-capital', 'cistern', 'cathedral-close', 'port', 'fair-of-thieves', 'catacomb'],
});

// ---- how each stay closes: the guardian at the way out, and the parting after it.
// The way-out guardian is the place’s own trial: bossTwist says what makes that fight belong to this place and no other.
// The parting is the event that closes the stay once the guardian is beaten: a reward, a rite, a judgement, a debt called in.
// No two partings work the same way: partingKind names the mechanism, as lawKind does for the law.
function close(id, bossTwist, name, kind, hint, rule) {
  if (!KINDS[id]) throw new Error('close: no such kind ' + id);
  KINDS[id].bossTwist = bossTwist;
  KINDS[id].parting = { name, kind, hint, rule };
}
// town
close('hamlet', 'The hamlet watches from the hedge. For each price you paid here in labour, one of them comes out to stand behind you: 2 Guard at the start of every round, each.',
  'What there is', 'labour-repaid', 'The hamlet’s thanks, in the only coin it has.',
  'They have nothing, and give it. Your maximum Health rises by 1 for each price you paid here in labour, to 3 at most. If you paid none, the reeve nods, and that is all.');
close('village', 'The peace ends at the bridge. This is the one fight of the stay that is to the end, and he carries every fine the village took today: 8 coin more in his purse for each fight fought inside.',
  'The reeve’s reckoning', 'judgement', 'The reeve says, before everyone, what kind of stranger you were.',
  'The reeve counts your stay aloud: a mark for you for each fight inside won at first blood without a Foul card, a mark against for each foul choice or broken bargain. More for than against: you are named a friend of the village, and a bed and a mending are free in every hamlet and village for the rest of the road. More against: a fine of 10 coin. Even: he wishes you a short road.');
close('market-town', 'The town’s own man. He fights you as the town found you: if you bought off a fight inside, he opens with 14 Guard; if you bought none, he breaks at 15 Health, not 8.',
  'The closing bell', 'unsold-at-half', 'The stalls you walked past make their last offers.',
  'The market is closing. Every service you did not use during the stay offers you one thing now, at half its price. Buy any, all, or none.');
close('walled-city', 'Your steel is handed back at the postern, and you have missed it: the three sealed cards are in your first hand. Word of what they are has gone ahead of you: he opens with 10 Guard.',
  'The freedom of the city', 'guild-mark', 'A guild will sell you its mark, and what the mark is worth.',
  'For 20 coin, take the mark of one guild, for the rest of the road. Armourers: gear costs a fifth less everywhere. Leeches: every mending costs 2 less. Scriveners: once in each place, one check on Wits or Presence is passed without asking.');
close('port', 'Word goes from the customs house to the harbour mouth. For each 20 coin you declared at the gate, whoever waits there has 5 more Health, and 5 more coin on him when he falls.',
  'A share in a voyage', 'invest-for-later', 'A factor will take your coin to sea, and bring back more, if you are there to meet it.',
  'Before you leave you may buy a share in a voyage: any sum up to 30 coin. At the third place from here, if you reach it, a factor’s man finds you and pays it back doubled.');
close('old-capital', 'The side you did not choose sends its best. The side you chose sends one man to stand with you: a companion card for this fight, which deals 6 or gives 6 Guard. Bare of a badge, nobody sends anyone.',
  'An audience', 'audience', 'Whoever you served receives you. One grants standing, the other forgiveness.',
  'The Regent’s badge earns a title: you leave Landed. The Bishop’s token earns absolution: every Guilt and Shame leaves your deck. Bare, neither will see you, and you have learned to keep your own counsel: your Nerve holds 1 more.');
// hold
close('toll-bridge', 'Guard above 10 is wasted on his maul. If you paid the toll in full he has no quarrel worth dying for, and breaks at half Health. If the reeve kept cards of yours, they are in the Toll-Breaker’s belt: beat him and they come back.',
  'A stamped pass', 'gate-pass', 'Paid in full, the reeve’s stamp is good at one more gate.',
  'If you paid the whole toll in coin, your pass is stamped. Show it at the gate of the next town or hold: there is no gate fight, and no spoils from one. If the reeve kept a card, there is no stamp.');
close('watchtower', 'He shoots down the stair. In round 1 his bolt lands before you play a card; from round 2 he is a man with a knife on a narrow roof.',
  'The captain’s strongbox', 'one-of-three-kinds', 'The tower’s chest, with room in your pack for one thing out of it.',
  'Besides the view, the top holds the tower’s strongbox. Take one: the crossbow nobody claimed (gear), the pay chest (25 coin), or the captain’s roll (the state of every place on the next roads, and of the roads after those).');
close('keep', 'You go out by the sally port with the castellan’s men on the wall above. If the lent card is in your hand, it costs nothing to play in this fight.',
  'Paid off', 'coin-or-man', 'The castellan settles: in silver, or in a man he can spare.',
  'The castellan pays what the keep owes you. Take 20 coin, or one of his men: a Hired Blade who follows you and asks no pay until you have passed the next way out.');
close('garrison', 'The whole line fights it with you. You are still held to 3 cards and still begin each round with 5 Guard, and the men either side deal 4 to the enemy every round. Fall below half Health and the line gives: they stop.',
  'Sharing by lot', 'lots-drawn', 'The spoil of the breach is shared by lot. Soldiers’ luck.',
  'Six lots go into a helmet, and you are shown them: 2 of gear, 2 of 10 coin, 2 blank. Draw 3. With Presence 4, draw 4.');
close('tourney-field', 'The champion stakes the prize harness itself, a Rare piece. You stake everything you won on the field today. Three passes, his moves shown, and a level score goes to him.',
  'Ransoms', 'ransom-the-winnings', 'Every man you beat wants his harness back, and will pay.',
  'Each piece of gear you won on the field may be ransomed back to the man who lost it for 12 coin (20 for a Rare piece), or kept. Decide piece by piece. What you lost may be bought back at the same price.');
close('castle', 'Trial by combat, before the lord. If no Foul card of yours was seen in the whole stay, God is held to favour you: the champion breaks at 12 more Health. If one was, it is remembered: he has 12 more.',
  'The lord’s boon', 'boon-with-oath', 'Kneel and ask. He grants it, and takes your oath for it.',
  'Ask one boon: a pardon (the Brand lifted, or one Debt struck out), arms (a Rare piece from his armoury), or a man (a Squire to follow you). Whichever you take, you swear for it: Sworn Man joins your deck and cannot be laid down. It is an Oath card: 1 Effort, gain 8 Guard. While it is in your deck, every Foul card costs you 1 more, anywhere.');
// holy
close('wayside-shrine', 'He is leaving with the saint’s finger. Each round he does not lose 8 Health he is a step further off, and at three steps he is gone with it. A round on your knees is a round he runs.',
  'The saint’s finger', 'give-back-or-keep', 'Something of the saint’s is in your hand. It could go back in the niche.',
  'If you broke the thief, you hold the relic. Put it back: your Nerve is full, and holds 1 more until you have passed three more ways out. Or keep it: a relic for the charm slot (once a fight, kneel for a round as the law of the shrine allows, wherever you are), and a Guilt.');
close('hermitage', 'What you left at the gate is waiting there, with what the hermit keeps out. For this fight your followers are back beside you, and your Dread, Guilt and Shame are back in your deck.',
  'What did not wait', 'one-burden-stays', 'Not everything you left at the gate is still there.',
  'When you collect what you left, one of the burdens has gone: choose one Dread, Guilt or Shame, and it is out of your deck for good. If you left none there, the hermit breaks thirty years of silence for one sentence: you are shown everything the next place holds.');
close('pilgrim-road', 'What bars the shrine is under the same law, and pays more for it: each of its attacks deals 3 more damage, and each attack card it plays costs it 3 Health.',
  'The vigil', 'vigil-upgrade', 'A night awake before the bones. No rest in it, and something sharpened by it.',
  'When what bars the shrine is beaten, you may keep the vigil: no healing of any kind reaches you until you have won your next fight, and one card of your choice is made better (its upgraded form), for good.');
close('abbey', 'One of their own, gone further than the rule allows. The brothers watch and will not help. Break him and they take him back. Slay him, even now, and no abbey opens its infirmary to you again on this road.',
  'Guest-house and tithe', 'rest-then-tithe', 'A night in the guest-house, and in the morning the abbot’s tenth.',
  'You sleep in the guest-house: Health full, and one Wound mended. In the morning the abbot asks his tithe: one thing you gained inside these walls (a card, a piece of gear, a relic), your choice which, or 12 coin in its place.');
close('cathedral-close', 'He has read the pardoner’s ledger. For each burden you bought off in the close, he needs one round fewer of silence before he must release you: three, less one for each, and never fewer than one.',
  'The plenary', 'all-burdens-for-purse', 'Everything forgiven at once. The price is everything you have.',
  'The Bishop offers the plenary indulgence: every burden in your deck is lifted together. It costs your whole purse, and the purse must hold at least 30 coin.');
close('penitents-stair', 'The count is still open on the last step, and here it is doubled: every point of Health he takes from you counts as 2. He heals as much as you guard. Guarding is how you lose.',
  'A name in the wall', 'threshold-honour', 'Those who suffered enough on the way up are remembered at the top.',
  'After the count is paid: if it reached 40, the brothers cut your name in the wall, and for the rest of the road every holy place mends you for nothing. Under 40, they give you water.');
// wild
close('kings-forest', 'He is as strong as you were greedy: 8 Health and one aimed shot more for each Trespass. With none he stands aside, and there is no fight at all.',
  'The swainmote', 'fine-or-debt', 'The forest court sits on what you carry out. Clean hands are paid.',
  'The forest court sits at the gate, whether or not its officer is on his feet. For each Trespass, pay 5 coin, or carry the charge out: one Debt for every 2 Trespass, rounded up. If you carried none, the court pays you an informer’s fee: 10 coin.');
close('heath', 'You have watched each other since the gate. His first three moves are shown before you play a card, and he starts with 6 Guard, like everything else here.',
  'A night in the open', 'rest-or-march', 'Sleep under the sky, or use the dark to arrive before you are expected.',
  'Sleep on the heath: heal 8 and wake with your Nerve full. Or walk through the night: you reach the next place before dawn, and its gate enemy is not ready: it does nothing in round 1.');
close('moor', 'At the far edge the mist is thickest: its move is hidden in every round, not two, and blind blows fall short for the whole fight. Light, the Hound and the Sight still see through.',
  'The mist lifts', 'go-back-for-one', 'The mist lifts behind you and shows what you walked past.',
  'As you come off the moor it clears, and every door and “?” you did not take is shown for what it was. You may go back for one of them. The way out must then be passed again: the same enemy, at half its Health, with no spoils.');
close('fen', 'Your gear is handed back on the last dry ground, and she has had the keeping of it: one piece you left, the dearest, is hers until she falls. Each round the first card you play goes into the bog.',
  'The eel-men’s offer', 'sell-stowed-at-full', 'The eel-men liked the look of what you left with them.',
  'Any gear you left with the eel-men, they will buy: the full price it would cost new, in coin, piece by piece. If you left nothing, they sell you smoked eel for 3 coin: heal 10, when you choose.');
close('wolf-wood', 'If the Pack has not caught you, it catches you here: it joins the way-out fight at the start of round 4, unless the fight is over. If you have already beaten it, what is left of it keeps off.',
  'Bounty', 'bounty-by-count', 'At the tree line, people who pay for wolves by the head.',
  'The wood-wards pay 4 coin for each wolf you killed in the wood, and 30 for the whole Pack. If you bring no heads, they sell you a winter cloak at what it cost them: 8 coin.');
close('mountain-pass', 'On the higher ground, in the thinnest air. The climb is slower here: 2 Effort in rounds 1 and 2, 3 in round 3, 4 from round 4. His blows deal 3 more until you have taken 15 Health from him, and the ground with it.',
  'Two ways down', 'descent-choice', 'A long safe road down, or a goat track to somewhere deeper.',
  'Choose your descent. The mule road: heal 6, and the next roads are drawn as usual. The goat track: Finesse 3 or lose 6 Health, and one of the next roads leads a depth band further on than it should, with everything it holds a tier better.');
// ruin
close('barrow-field', 'The mound’s owner feeds on what the field has put in you. Each time you draw a Dread in this fight, he heals 4. Cast them out before you go in.',
  'Grave goods', 'take-more-for-dread', 'The mound is open. You may take as much as you can bear to carry.',
  'Take one, two or three pieces of what he was buried with. The first is Common, the second Uncommon, the third Rare. Each piece carries a Dread of its own that stays in your deck, past the way out, until a holy place lifts it.');
close('old-road', 'The last fight of the march, with whatever the road has left of your deck. If your draw pile is empty when it begins you may stop to gather the deck, once, and the enemy takes a free blow at you (10) while you do.',
  'Under the milestone', 'swap-a-card', 'Travellers leave under the last stone what they are tired of carrying.',
  'Three cards lie under the last milestone, left by others, and you see them: one Common, one Uncommon, one of either. Leave one card of your own in their place and take one. Burdens cannot be left.');
close('fallen-hall', 'The last meeting is to the end, and he does not withdraw. He has whatever Health you left him, and every Hex and Fear you put on him at the earlier meetings.',
  'The watch relieved', 'lay-or-strip', 'He is down. He could be given rest, or relieved of his harness.',
  'Say the words that relieve a sentry (Will 3, or a priest among your followers): every Dread leaves your deck, and none can join it until you have passed the next way out. Or strip him: his harness is a Rare piece of armour, and it comes with a Guilt.');
close('drowned-village', 'The nave is flooded to the chest. Each round you may spend 1 Nerve to go under: her move that round does not touch you. The Nerve you spent on doors is Nerve you do not have for this.',
  'The woman in the belfry', 'guide-joins', 'Somebody has lived above the water since the night it came.',
  'The woman from the belfry asks to leave with you. She is a follower, and counts against Presence. While she is with you every “?” in any place by water is shown for what it is, and her card, once a fight, returns a card from your discards to your hand.');
close('dead-city', 'The citadel is the last lock, and it asks the attribute you used least at the city’s doors. Meet it at 4 and the garrison wakes slowly: it does nothing in round 1. Fail, and it is awake and waiting: it opens with its heaviest move.',
  'The inner treasury', 'vaults-by-attribute', 'Three vaults under the citadel, three locks, and no tools accepted.',
  'The guardian’s key opens the stair, not the vaults. There are three, each asking a different attribute at 5, and you are shown which. Tools do not answer these and they cannot be forced. Behind each one you can open is a Rare thing: take them all.');
close('hollow-court', 'He holds the same court you do. Crownfall already counts your Dread and your Wounds; here every burden in your deck adds 2 to each of his blows. The retinue that carried you to the throne is what he strikes you with.',
  'The Hollow Crown', 'crown-or-release', 'The crown is on the floor. It can be lifted, or it can be broken.',
  'Lift the crown: it takes the charm slot and cannot be put down, and the law of the Court goes with you. Your burdens may be played in every fight from now on, and no burden can be lifted from your deck again by any means. Or break it: every burden in your deck is lifted at once, and the Court is gone.');
// war
close('gallows-hill', 'On the scaffold the request is granted twice: take 2 cards of your choice into your first hand. The hill is as fair as ever: its opening blow cannot be brought below 10 by Guard.',
  'A length of the rope', 'one-use-charm', 'A hanged man’s rope is luck. Everybody knows that.',
  'Cut a length of the rope. It rides in your pack and is used up when used: once, turn a failed check into a pass, or let one hazard turned in a venture count as not turned.');
close('burnt-land', 'The hazards you left face down are still out there. From round 2, one goes off each round until they are spent, on whoever holds less Guard at that moment: 6 Health.',
  'What is left', 'turn-the-rest', 'The rest of the search, all at once, or not at all.',
  'Whatever is still face down may be turned over together: every find is yours and every hazard lands. Or leave it all in the ash. You know exactly what is there.');
close('battlefield', 'He fights under the standard. While it stands he heals 5 at the end of each round. It has 15 Health of its own and may be struck in place of him.',
  'The victor’s harness', 're-arm', 'A captain’s whole harness, and time to change into it.',
  'Arm yourself from the man who held the hill: for each gear slot, you may exchange what you wear for what he wore, piece for piece. His pieces are Uncommon, and one of them, which you are shown, is Rare. What you take off stays on the field.');
close('siege-camp', 'Your hired men go through the breach beside you: each plays his card every round without being drawn. Each time a blow gets past your Guard, one of them is dead.',
  'Pay day', 'pay-per-survivor', 'The army pays for the breach, by the head, for heads still on.',
  'The paymaster counts the men who came through the breach with you: 10 coin for each hired hand still alive, paid to you as their captain. Then each of them asks his due: 4 coin, or he will not follow you out even if there is room.');
close('sacked-town', 'The fire reaches the gate as you do. The fight lasts 6 rounds; if he is still standing then, the gate falls between you, and you leave through the fire for 10 Health, without his spoils.',
  'The people on the road', 'escort-refugees', 'Those who got out ask for a sword to walk beside them.',
  'Survivors beg an escort to the next place. Take them: its gate fight is 1 level harder, because you cannot move fast, and at its first service they pay you with what they saved: a Rare thing. Refuse, and nothing changes but their faces.');
// under
close('cave', 'If your light is out, the fight is in the dark: its moves are hidden, and a Dread is in every hand you draw. With light, it is only a thing in a hole, and it flinches: it does nothing in round 1.',
  'What it slept on', 'hoard-by-light', 'Whatever lived here kept things. How much you find depends on what you can see.',
  'Behind where it slept is what it kept: three things. With light, you see them and take two. In the dark, take one, by feel, without knowing which.');
close('mine', 'It is one level stronger for each level you went down. Without a lamp you cannot count its knocks: its moves are hidden.',
  'The assay', 'gear-reforged', 'The seam’s silver could be coin, or it could be an edge.',
  'The tally-man weighs out your ore as coin, as the seam promised. Or the smith will work it: give up the pay of your deepest level, and one piece of your gear is made a tier better.');
close('cistern', 'Each stair has its keeper, and each fights for the place above it: under a hold it wears Armour 2, under holy ground it is Fearless, under a town it starts with 8 Guard, and under the outcast it fights Foul.',
  'Up through the floor', 'first-step-free', 'You come up inside the next place, before anyone knows you are there.',
  'You come up inside the walls, unlooked for. The first place to go you enter in the new place is yours before anyone is ready: a service there is free, or a set of doors lets you take two.');
close('catacomb', 'It answers prayer: each curse or Litany you play heals it 4. And the dead you woke stand beside it: for every 3 Wake you carry in, 12 more Health and 2 more to each of its blows.',
  'Three buyers', 'three-buyers', 'A saint’s bone, and three people at the charnel door who want it.',
  'You come up holding a bone of the saint, and three buyers are waiting. The Bishop’s man gives a pardon: the Brand lifted, or two burdens. The relic-thief gives 40 coin. The hooded one gives a Rare curse. Or keep it: a relic for the charm slot, and all three will remember.');
close('sunk-abbey', 'The choir sings in canon. In this fight the echo comes to them every second round, not every third.',
  'The last office', 'copy-a-card', 'The last brother sings the office for you, and the echo answers.',
  'Choose one card in your deck that is not a burden. You leave with a second copy of it.');
// water
close('ford', 'He has sworn to hold the ford against all comers, and means it: this fight must be held for 7 rounds, not 5, and he gives up nothing by halves. Hold, and you take all his spoils.',
  'Cold water', 'wound-to-scar', 'Running water on the far bank, for whatever you are still bleeding from.',
  'Wash on the far bank. One Wound in your deck becomes a Scar: it still cannot be played, but in a round when it is in your hand you cannot take a Wound.');
close('ferry', 'He fights with what you paid him: the cards you gave up on the boat, played back at you in the order you paid them. Paid in guard cards, he only guards. Paid nothing, he does not bar the way, and whoever was waiting on the far bank does.',
  'The ferryman’s chest', 'fare-back', 'His chest holds every fare he ever took. Yours are on top.',
  'Take one card out of the chest: one of your own fares back, or one a stranger paid. Three of those are shown, and one of them is Rare. If you paid him nothing the whole crossing, the chest stays shut.');
close('wreckers-coast', 'For each ship you brought in, whoever holds the headland has 8 more Health, and the village will not be seen with you. If you never lit the lamp, the village wants you gone as well: stones from the cliff, 3 Health a round.',
  'The stranger’s share', 'village-share', 'Wrecked cargo is shared by custom. A stranger’s share is small.',
  'The village shares out what came ashore. Of the cargo you landed, half stays here, rounded up, and you choose which half. Presence 4, or 10 coin to the widows, makes it a third. If you landed nothing, a widow feeds you: heal 6.');
close('salt-marsh', 'The tide is full. From round 4 each side loses 4 Health at the round’s end, as the law has it; from round 7, 8. The enemy knows the marsh and you do not: it is spared the first loss.',
  'Ebb or flood', 'wait-or-go', 'Wait for the ebb and the flats open again. Go now and you arrive early.',
  'Wait for low water: take one door out on the flats that you passed by. Or go with the tide and reach the next place before its trouble does: if it lies under a state, the state has not yet come, and the place is plain.');
close('wreck', 'Fought on the tide line with your arms full. Every Salvage card you still carry is in your deck: drop it for 8 Guard and lose it, or carry it through the fight.',
  'The strongbox', 'locked-box', 'The ship’s strongbox: locked, and heavier than it should be.',
  'The last thing off the wreck is its strongbox. Open it here (Finesse 4, or picks; or a crowbar, and half of what is inside is broken), or carry it: it takes a place in your pack, and any smith opens it for 5 coin. Inside: 40 coin and a Rare thing.');
close('ice-road', 'Your hands are at their worst on the far shore: you draw 2 a round. But the hand you held when the last fight ended comes into this one with you.',
  'A fire on the shore', 'card-gains-held', 'By the fire, you find you have learned how to keep hold of something.',
  'Thaw by the fire: heal 6. Then choose one card in your deck: from now on it is Held. Left in your hand at a round’s end it stays there, on any road.');
// uncanny
close('standing-stones', 'He turns the ring against you. Each round 1 card in your hand still costs 1 Effort less, and 2 cost 1 more.',
  'Stepping out', 'one-point-moves', 'The ring would move one thing more in you. You need not let it.',
  'As you step out of the ring it would move one thing more: 1 point from the attribute where you have least to the one where you have most, for good. Or you step out as you came.');
close('crossroads', 'It came by the road you did not take, and it knows what you asked for. For each thing you asked for and were given, it has 6 more Health. Ask for nothing and it is a tired traveller, 1 level lower.',
  'The fourth road', 'fourth-road', 'Three roads lead on. A fourth can be named, at a price.',
  'Name a family of place. A fourth road is added to the next three, leading to a place of that family. The crossroads keeps your shadow for it: one Dread joins your deck, and it cannot be cast out until that place is behind you.');
close('witch-wood', 'She holds a thread to every card hanging on the trees: for each one, she starts every round with 3 Guard. Hang little and she is an old woman. Hang much and she is the wood.',
  'Her mark', 'witch-mark', 'She offers her mark. It is a gift, and it shows.',
  'Take the mark: for the rest of the road the first curse card you play in each fight costs nothing, and every holy place charges you double. Refuse, and she laughs, and you settle with the trees as the law allows.');
close('house-not-there', 'He cannot kill you and does not try. At each round’s end he returns, in one blow, exactly the Health your attacks took from him that round. The fight ends when he is down, or when you walk out: then every death he counted is owed twice.',
  'Staying to dinner', 'guest-for-the-count', 'The Host will forgive the whole count, if somebody stays.',
  'At the door the count is paid: a Deep Wound for each death. Or the Host forgives all of it, if one of your followers stays to dinner. They do not leave the house. With no follower to offer, he will take 3 of your maximum Health for each Deep Wound in its place, should you prefer.');
close('dead-mens-fair', 'It carries the deck your last character died with, and plays two of its cards at you each round. Whatever you bought from its table tonight is missing from that deck.',
  'Unfinished business', 'inherit-ambition', 'Your dead has one thing left that it would not sell.',
  'Beaten, it holds out the thing it died wanting. Take it: its ambition becomes a second ambition of yours, counted from where it stood, and what it pays when met is yours. Refuse, and at cock-crow the field is empty.');
// outcast
close('outlaw-camp', 'He fights in front of his men, and they are counted. For each man you spared in the camp, his Rally (heal 8) fails once, and that man’s card is in your deck. For each you killed there, his blows deal 2 more.',
  'The chief’s horn', 'summon-once', 'The band will come once, for whoever holds the horn.',
  'Take the horn from his belt. Once on this road, at the start of any fight, sound it: every man you spared in the camp fights that fight at your side, his card in your first hand. Then they have paid, and the horn is a horn.');
close('leper-house', 'Townsmen with torches, and afraid of what you have touched. For each burden the house lifted from you, they hang back a round: they shout, and do not strike.',
  'Alms in hand', 'promise-paid-now', 'The house asks nothing. You may give anyway, and be quit of a promise.',
  'Leave something with the house: 12 coin, a piece of gear, or a card laid down. For each thing left, one Promise you carry is kept here and now, and becomes what a kept promise becomes.');
close('plague-village', 'The rod keeps you at its length: you may play no attack card in a round until you have played a guard card. Each blow of his that reaches your Health adds a red cross to the village’s deck.',
  'Burn what you took', 'give-all-back', 'After the reckoning, there is still one way to be clean.',
  'After the three cards are turned, you may burn everything you took from the village, down to the bread. What cannot be burned, a mending or a night’s rest, is paid for with 5 Health each. Do it, and the red crosses you turned are struck out: no Pox joins your deck.');
close('fair-of-thieves', 'The whole fair has coin on it. The book takes up to 60 on this fight and pays triple for a win inside 4 rounds. Somebody has paid the other man to make it last: for the first two rounds he does nothing but guard (12).',
  'A job', 'the-job', 'A crew is short of a hand for work in the next town.',
  'Take the job, and at the next town or hold you enter, one more place to go is open to you: the Job, a venture of 8 (5 finds, 3 alarms) for Rare goods. The second alarm puts the Thief-Taker at that place’s way out.');
close('the-liberty', 'Everyone you owe is waiting where the law begins again. For each 20 coin on your slate he has 6 more Health and a clerk beside him. Pay any part of the slate during the fight, as a play that costs nothing, and that much of him sits down.',
  'A favour owed', 'debts-for-a-favour', 'The Beggar King buys debts. He is paid back in other ways.',
  'Any Debts you would carry out, the Beggar King will take in their place, all of them. You owe him one favour, and he chooses when: at some later way out on this road, the enemy there begins with 15 more Health. Until it is called in, beggars everywhere know you and do not ask.');

// every kind lists the new opponents it uses, worked out from its gate, its way out and its pool
Object.values(KINDS).forEach(p => {
  const seen = new Set([].concat(p.gate.foes, p.wayout.foes, p.foes).filter(id => NEW_FOES[id]));
  p.newFoes = Array.from(seen);
});

// ---- states: conditions that can lie over a place and change it. One state at a time, except in late depth.
// rule: what changes, in rules terms. shows: the mark on the road card. hint: the words on the road card (no numbers).
// families: where it can occur. notIn: kinds it must not lie over.
const ALL_FAMILIES = Object.keys(FAMILIES);
const STATES = {};
function st(id, name, tier, line, d) {
  STATES[id] = Object.assign({ id, name, tier, line, best: false, hint: '', shows: '', rule: '', note: null, families: ALL_FAMILIES.slice(), notIn: [], condition: null }, d);
}
st('plague', 'The plague is here', 1, 'Red crosses on the doors, and a cart that calls each morning.', {
  hint: 'Half the doors are shut. Long fights leave a mark that does not wash off.',
  shows: 'A red cross in the corner of the road card; half its “may hold” chips struck through.',
  rule: 'Half the services are shut, and the map shows which. In any fight here, from round 5 on, every blow that reaches your Health puts the Pox in your deck. A plague doctor has set up in one of the shut doors: for 10 coin, a mask, and no Pox while you are in this place.',
  families: ['town', 'hold', 'holy', 'war', 'water', 'outcast'], notIn: ['plague-village', 'leper-house'],
});
st('siege', 'Under siege', 1, 'Ladders against the wall, and rats at a price inside it.', {
  hint: 'Coin buys nothing inside. Food buys anything. The besiegers hold the road in.',
  shows: 'Tents drawn round the place’s picture; a loaf where the coin chip would be; the gate enemy is a soldier.',
  rule: 'Coin buys nothing inside. Prices are paid in provisions: each ration, salve or flask you carry counts as 10 coin, and nothing here sells them. The gate fight is against the besiegers (the Levy, the Crossbowmen, the Men-at-Arms or the Sergeant), whoever the place would have sent.',
  note: 'A character who has hoarded salve is rich for one stay. It should be seen coming: the road card shows the tents.',
  families: ['town', 'hold', 'holy'], notIn: ['hamlet', 'wayside-shrine', 'hermitage', 'pilgrim-road', 'toll-bridge', 'watchtower'],
});
st('feast-day', 'A feast day', 0, 'Bells since dawn, and the watch drunk by noon.', {
  hint: 'More doors open than usual, a free bed, an easy gate. Nobody is teaching today.',
  shows: 'Garlands over the card’s name; one more chip than the place should have.',
  rule: 'Every set of doors has one more than it should. Your first rest here costs nothing. The gate enemy is 1 level lower. No lesson can be had today: nothing that teaches a card or an attribute is open.',
  families: ['town', 'hold', 'holy', 'outcast'],
});
st('hard-winter', 'A hard winter', 0, 'The wells are iron. The crows have stopped bothering to fly.', {
  hint: 'Cold that opens wounds. Beds are dear, and fire is worth carrying.',
  shows: 'Snow on the card’s picture; a breath-cloud beside the danger marks.',
  rule: 'The Wound line here is 5, not 7: you take a Wound whenever you lose 5 or more Health in one round. Every rest costs double. Fire puts the line back to 7 for your next fight: a torch, a torchbearer, or 2 coin of charcoal at any service.',
  families: ['town', 'hold', 'holy', 'wild', 'ruin', 'war', 'water', 'outcast'], notIn: ['ice-road'],
});
st('interdict', 'Under interdict', 1, 'The church doors are nailed shut, by order of the church.', {
  hint: 'Nothing can be forgiven here. Church goods are going cheap.',
  shows: 'A black bar across the card’s name; the mending and blessing chips struck through.',
  rule: 'No burden can be lifted here by any means, and no Litany card may be played in any fight. The clergy must still eat: relics, church plate and anything a holy service sells as goods are half price.',
  families: ['town', 'hold', 'holy'], notIn: ['cathedral-close', 'leper-house'],
});
st('hanging-day', 'A hanging day', 1, 'A good crowd. They have brought the children.', {
  hint: 'A scaffold, a crowd at every fight, and the headsman on the road out.',
  shows: 'A gibbet drawn over the card’s corner; the way-out enemy is shown, and it is the Headsman.',
  rule: 'A scaffold stands in the place: one more place to go, where the condemned may be bought, freed or robbed. Every fight inside is fought before the crowd: deal 12 or more in a round and you have 1 more Effort in the next; gain more Guard than you deal in a round and the enemy’s attacks deal 3 more for the rest of the fight. The Headsman takes the way out.',
  families: ['town', 'hold', 'war', 'outcast'], notIn: ['gallows-hill'],
});
st('lord-is-dead', 'The lord is dead', 2, 'Three days dead, and the heirs have not finished counting.', {
  best: true,
  hint: 'The law of the place does not hold. Nothing else does either.',
  shows: 'The law box on the road card is struck through; a black banner hangs over the name.',
  rule: 'The law of the place is suspended: read the card as if it had none. Nobody keeps order in its stead: every fight inside pays double coin, and no fight here can be bought off, pleaded or yielded.',
  note: 'One state that doubles the catalogue: every kind it can lie over plays as a second, lawless place. A law that hurt is a holiday; a law that helped is missed. It must not lie over a kind whose law is its map.',
  families: ['town', 'hold', 'holy', 'outcast'], notIn: ['plague-village', 'watchtower', 'pilgrim-road', 'penitents-stair', 'old-capital'],
});
st('tax-day', 'The tax is due', 0, 'The collector is in town, and has brought his own scales.', {
  hint: 'Pay at the gate, or meet the man who collects. Those who pay are treated well.',
  shows: 'A tally stick across the coin chip; the gate enemy is shown as the Tax Farmer.',
  rule: 'At the gate, pay a fifth of your coin, or fight the Tax Farmer there in place of whoever would have barred it. If you paid, you are a ratepayer: the first service you use inside is free.',
  families: ['town', 'hold', 'water'], notIn: ['ford', 'ferry', 'wreck', 'ice-road'],
});
st('famine', 'Famine', 1, 'The dogs went first. Nobody asks about the cats.', {
  hint: 'Followers must be fed or left hungry. Healing is dear. Food sells for silver.',
  shows: 'An empty bowl in place of the rest chip; the follower chip struck through.',
  rule: 'At the gate, feed your followers or go without them: 3 coin each, or that follower’s card is out of your deck while you are here. Every healing price is doubled. Anything edible you carry sells here for 10 coin.',
  families: ['town', 'hold', 'holy', 'wild', 'war', 'outcast'],
});
st('flood', 'In flood', 0, 'The river has come up to see how everyone is getting on.', {
  hint: 'Part of the place is under water. What the water brought in is there for the wading.',
  shows: 'Water drawn across the lower third of the card; one column of the map shown blue.',
  rule: 'One column of places to go is under water, and the map shows which. It can be reached only by wading: 6 Health, or Might 3, or a rope. The flood has carried things in: whatever a flooded place holds, it holds twice.',
  families: ['town', 'holy', 'wild', 'ruin', 'water', 'under'], notIn: ['drowned-village', 'sunk-abbey', 'ice-road', 'mountain-pass'],
});
st('occupied', 'Occupied', 1, 'Foreign banners, and a curfew nobody will explain.', {
  hint: 'Patrols at every turn: papers, a glib tongue, or a short fight. Soldiers sell cheap.',
  shows: 'A foreign banner over the card’s name; a helmet beside each chip.',
  rule: 'A patrol stops you at each place to go. Show papers (a Forged Seal, or a pass bought at the gate for 5 coin), talk past it (Presence 3), or fight it: the Levy, with no spoils. The soldiers sell what they took: gear costs a third less.',
  families: ['town', 'hold', 'holy', 'water'], notIn: ['ford', 'ferry', 'wreck', 'ice-road', 'hermitage'],
});
st('saints-day', 'A saint’s day', 1, 'The bones are out of the crypt and walking the bounds.', {
  hint: 'A day of grace: fear finds no hold, and something is forgiven. The crowds bring thieves.',
  shows: 'A halo behind the card’s name; a blessing chip added.',
  rule: 'No Dread, Guilt or Shame can join your deck here. At the first service you use, one burden of your choice is lifted, free. The crowds are thick: the gate fight is against the Cutpurses, whoever the place would have sent.',
  families: ['town', 'holy'], notIn: ['hermitage'],
});
st('witch-hunt', 'A witch-hunt', 1, 'Somebody’s cow died. Now everybody is looking at everybody.', {
  hint: 'Every curse is written down. Too many, and the Witchfinder is waiting.',
  shows: 'An open book in the card’s corner; the wise-woman’s chips struck through.',
  rule: 'Every curse card you play here is written in the book. At 3 entries you are accused: every service closes to you, and the Witchfinder takes the way out. Wise-women, herbwives and charm-sellers are shut for the whole stay.',
  families: ['town', 'holy', 'wild', 'outcast', 'uncanny'], notIn: ['dead-mens-fair', 'house-not-there'],
});
st('storm', 'A storm', 0, 'The sky came down to the hedge-tops and stayed.', {
  hint: 'Nobody fights for long in this. The roads beyond cannot be read.',
  shows: 'Rain drawn slantwise across the card; the road marks below it are blank.',
  rule: 'Any fight here not won by the end of round 6 ends there: both sides go to ground, and there are no spoils. The roads out cannot be read: the next road cards show a kind and a name, and nothing else.',
  families: ['wild', 'water', 'war', 'ruin', 'hold'], notIn: ['ford', 'watchtower'],
});
st('moonless-night', 'A moonless night', 0, 'Dark enough that the dead mistake it for theirs.', {
  hint: 'One door lit, the rest shut. Among the fights, something dead, and richer for it.',
  shows: 'The card’s picture darkened; one chip lit, the others dim.',
  rule: 'All services but one are shut, and the map shows which is lit. Every fight column offers one fight more than usual: something of the Dead, whose spoils are a tier better than the living give.',
  families: ['town', 'hold', 'holy', 'wild', 'ruin', 'war', 'water', 'uncanny', 'outcast'], notIn: ['heath', 'fallen-hall'],
});
st('truce', 'A truce', 1, 'Both sides have agreed to stop until the ground dries.', {
  hint: 'No fight at the gate, only a price. Whoever would have fought is waiting further on.',
  shows: 'A white rag tied to the gate enemy’s picture; the danger marks one higher.',
  rule: 'There is no gate fight: the gate is a price, 12 coin. Whoever would have fought you there waits at the way out beside the one already there: you fight them one after the other, with no rest between, and take both spoils.',
  families: ['war', 'hold', 'town'], notIn: ['fallen-hall', 'kings-forest'],
});
st('curfew', 'Curfew', 0, 'The bell rings at dusk. After it, the streets belong to the watch.', {
  hint: 'Do your business early. After the bell, everything is shut and the watch is out.',
  shows: 'A bell over the card’s name; the later chips greyed.',
  rule: 'The bell rings after your third step. From then on every service is shut, though doors still open, and every fight column holds one fight only: the watch (the Bailiffs; the Sergeant in late depth).',
  families: ['town', 'hold', 'holy'], notIn: ['hamlet', 'wayside-shrine', 'hermitage', 'toll-bridge', 'watchtower'],
});
st('roads-cut', 'The roads are cut', 1, 'The bridge is down, the pass is shut, and the ferryman has gone home.', {
  hint: 'Fewer ways on from here. What is left can be seen plainly.',
  shows: 'One of the three road marks below the card is broken.',
  rule: 'Two roads lead on from here, not three. Both are shown in full: gate enemy, law and state.',
  families: ['wild', 'water', 'hold', 'war', 'ruin'], notIn: ['watchtower', 'cistern'],
});
st('ill-omen', 'An ill omen', 1, 'A star with a tail, and a calf born with two heads.', {
  hint: 'Nobody wants to fight under it. An enemy can be stared down, by those with the nerve.',
  shows: 'A tailed star above the card’s picture.',
  rule: 'Nobody wants to fight under it. At the start of any fight here you may spend 2 Nerve to stare the enemy down: it breaks at once, for half its spoils. The Fearless and the Dead have not looked up. Your own Nerve holds 1 less while you are here.',
});
st('clipped-coin', 'Clipped coin', 0, 'Every penny has been shaved, and every merchant has scales.', {
  hint: 'Money is bad here: it takes twice as much to buy, and fights pay twice as much.',
  shows: 'The coin chip shown with a bite out of it.',
  rule: 'Every price in the place is doubled, and so is every coin reward. Coin carried out spends at its true worth elsewhere.',
  note: 'Fight here and shop elsewhere. A buy-off, a toll or a slate is doubled with the rest.',
  families: ['town', 'hold', 'water', 'outcast'], notIn: ['hamlet', 'ferry', 'plague-village', 'dead-mens-fair'],
});
st('funeral', 'A burial', 0, 'Somebody who mattered. The whole place is pretending to be sorry.', {
  hint: 'The stalls are shut. Something of yours can go into the grave. The body wants watching.',
  shows: 'A black cloth over the card’s name; the trade chip struck through.',
  rule: 'Nothing that sells wares or gear is open. One card of yours may go into the grave, free: laid down for good. One more “?” is on the map: the watch by the body, which holds a legacy, or whatever comes for it.',
  families: ['town', 'hold', 'holy', 'outcast'],
});
st('reavers-hold-it', 'Reavers hold it', 1, 'The longships are drawn up on the green.', {
  hint: 'Raiders in every fight, plunder sold at the gate, and thanks if you clear them out.',
  shows: 'A raider’s shield hung on the card; every enemy shown is a reaver.',
  rule: 'The place’s enemies are replaced: the Reavers in every fight, the Jarl at the way out. Plunder is sold at the gate at half price. Beat the Jarl and the place is freed: one service of your choice is free before you go, and one of the freed will follow you.',
  families: ['town', 'hold', 'holy', 'water'], notIn: ['ferry', 'ice-road', 'wreck', 'fallen-hall', 'hermitage', 'wayside-shrine'],
});
st('assize', 'The assize is sitting', 1, 'The judge rides in with a clerk, a chaplain, and a hangman.', {
  hint: 'A judge to plead before. More of the law’s men about, and irons for those who lose.',
  shows: 'Scales in the card’s corner; a new chip: A hearing.',
  rule: 'One more service is on the map: the Bench. Bring one case: a Debt struck out, the Brand lifted, or an enemy on this road named an outlaw (it is 1 level lower when you meet it). It is a deal on Presence or Wits, with coin to tip it. Yield in any fight here and you leave in Irons. Every fight column includes the Bailiffs or the Thief-Taker.',
  families: ['town', 'hold'], notIn: ['hamlet', 'toll-bridge', 'watchtower', 'tourney-field'],
});
st('eerie-calm', 'Too quiet', 1, 'No birds, no dogs, no smoke. The doors are open.', {
  hint: 'An easy stay, by the look of it. Whatever emptied the place is still in it.',
  shows: 'The danger marks one lower than they should be; the way-out enemy hidden.',
  rule: 'Every fight before the way out is 1 level lower than the road’s depth. Whatever emptied the place bars the way out: an enemy one stage higher than the place should have, not shown on the road card or on the map.',
  families: ['town', 'wild', 'ruin', 'war', 'under', 'water', 'uncanny'], notIn: ['fallen-hall', 'kings-forest', 'outlaw-camp', 'heath'],
});
st('harvest', 'Harvest home', 0, 'The one week of the year when there is enough.', {
  hint: 'Plenty: full bellies, followers fed, and paid work for anyone with a back.',
  shows: 'A sheaf beside the card’s name; the rest chip doubled.',
  rule: 'Every rest here heals you to full. Followers cost nothing to keep while you are here, and food is half price. Once in the stay you may give a step to the harvest: walk past a place to go, and take 12 coin and 8 Health for the work.',
  families: ['town', 'hold', 'holy'], notIn: ['walled-city', 'port', 'old-capital', 'cathedral-close', 'penitents-stair', 'garrison'],
});
st('black-pilgrimage', 'The Black Pilgrimage', 4, 'Ten thousand penitents bound for the Way of Ashes, and the place is in their way.', {
  hint: 'Everyone has fled and left everything. The pilgrimage comes through on your way out.',
  shows: 'The whole card edged in black; every chip lit; the way-out enemy is a crowd with no end.',
  rule: 'The place is abandoned: every service and door is free for the taking. The only enemies inside are those who walked ahead: the Flagellants, in every fight column. The Black Pilgrimage itself passes at the way out, and it cannot be killed: hold for 7 rounds, or put 40 Fear on it, and it turns aside. Each thing you took from the empty place is one more round to hold, to 10 at most.',
  note: 'A whole place free, priced in rounds against the one enemy that cannot be beaten. The law of the place still holds.',
  condition: 'One of a kind. Late depth only, once in a run, and never over a legendary or a mythic place.',
  families: ['town', 'hold', 'holy', 'war', 'outcast'], notIn: ['old-capital', 'penitents-stair', 'plague-village', 'fallen-hall'],
});

// ---- the process ----------------------------------------------------------------------------------------------
// every law mechanism, used or proposed, sorted by what it touches. A new law must not repeat one that is used.
const LAW_GROUPS = {
  end: 'How a fight ends', tempo: 'Effort, rounds and the order of play', sight: 'What is seen and what is hidden', deck: 'The deck',
  map: 'The steps and the map', coin: 'Prices, and what counts as money', burden: 'Burdens', nerve: 'Nerve', followers: 'Followers and gear',
  body: 'Health and mending', sheet: 'The character sheet', tally: 'A count that comes due', next: 'The road after',
};
const MECHANISMS = [];
const usedBy = {};
Object.values(KINDS).forEach(p => { (usedBy[p.lawKind] = usedBy[p.lawKind] || []).push(p.id); });
// a mechanism in use: its group and the idea in one line. Which kind uses it is read from the kinds themselves.
function used(id, group, idea) { MECHANISMS.push({ id, group, idea, usedBy: (usedBy[id] || [])[0] || null, fits: null }); }
// a mechanism nobody has used yet: the rule as it might be written, and where it might fit
function idea(id, group, text, fits) { MECHANISMS.push({ id, group, idea: text, usedBy: null, fits: fits || null }); }

used('first-blood', 'end', 'Fights end when one side loses a set amount of Health in one round. Nobody dies.');
used('no-slaying', 'end', 'Enemies break sooner, and slaying one closes the place to you.');
used('no-quarter', 'end', 'Nobody breaks or yields, on either side. Each win pays in gear.');
used('fixed-length-fights', 'end', 'Every fight lasts a set number of rounds with all moves shown; least Health lost wins; a stake of gear on each.');
used('foul-forfeits', 'end', 'One kind of card forfeits the fight; another kind is stronger.');
used('cannot-die', 'end', 'Health cannot fall below 1; each death avoided is paid for at the door.');
used('hold-to-win', 'end', 'A fight is won by standing to the end of a set round; sooner pays more.');
used('buy-off', 'end', 'Once in the stay a fight can be bought off for coin.');
used('one-enemy', 'end', 'One enemy for the whole stay, with one Health that does not come back, met several times.');
idea('ransom-ground', 'end', 'Broken enemies pay double Ransom; slain ones pay nothing at all.', 'A border march where prisoners are the trade.');
idea('early-yield', 'end', 'Every enemy offers to yield at half Health for half its spoils. Refuse, and it fights on with 4 more to every blow.', 'A mercenaries’ muster.');
idea('by-champion', 'end', 'Any fight may be fought by a follower in your place: their card is played every round and nothing else is. Lose, and they are gone.', 'A lawcourt, a duelling ground.');
used('kneel', 'tempo', 'Give up the first round for more Effort in every later one.');
used('effort-ramp', 'tempo', 'Effort starts low and climbs: 2, then 3, then 4.');
used('cards-per-round', 'tempo', 'A cap on cards played each round, and Guard given at the start of each.');
used('echo', 'tempo', 'The first card you play each round happens twice; now and then, so does the enemy’s move.');
used('last-request', 'tempo', 'You choose one card of your first hand; the enemy opens with its heaviest move.');
used('cold-hands', 'tempo', 'Fewer cards drawn, and none thrown down: the hand builds.');
idea('card-type-tax', 'tempo', 'On this ground curses cost 1 more Effort and Litany cards cost 1 less.', 'A minster, a saint’s tomb. Mirrored, a heathen grove.');
idea('one-type-a-round', 'tempo', 'The first card you play in a round sets its type: every card after it that round must match, and deals or blocks 2 more.', 'A drill ground, a fencing school.');
idea('borrowed-effort', 'tempo', 'You may take up to 2 Effort from the next round. A round begun with none ends with a Weariness in your deck.', 'A forced march, a rowing bench.');
idea('initiative-bid', 'tempo', 'Before each fight, bid Nerve. Bid as much as the enemy’s stage and your first round is played before it moves at all.', 'An ambush country: ravines, hedged lanes.');
idea('enemy-echo', 'tempo', 'Each enemy opens with the last move made by the enemy before it.', 'A haunted tiltyard, a hall of mirrors.');
used('hidden-moves', 'sight', 'Enemy moves are hidden for the first rounds, and blind blows are weaker both ways.');
used('all-shown', 'sight', 'Every unknown and every door is shown; in return, no choice of fights, and enemies start ready.');
used('light', 'sight', 'A light that lasts a set number of steps; past it, Dread and blind doors.');
idea('hidden-map', 'sight', 'The length of the stay is not shown (3 to 7 steps): each step shows only the next, and the way out comes when it comes.', 'A labyrinth, a fog-bound island.');
idea('open-hands', 'sight', 'Both hands are open: you see the enemy’s next three moves, and it sees your hand: its move is chosen after you draw.', 'A chess-master’s hall, a seer’s house.');
used('cards-sealed', 'deck', 'Your strongest attack cards are sealed away inside; enemies inside are weaker too.');
used('lent-card', 'deck', 'A card lent at the gate becomes yours if you play it in every fight.');
used('deck-carries', 'deck', 'The deck is not reshuffled between fights, and Guard carries over.');
used('cards-hung', 'deck', 'A card leaves your deck at each step; at the end take them back, or leave them for curses.');
used('loot-in-deck', 'deck', 'Finds sit in your deck as dead cards that can be thrown away for Guard.');
used('burdens-playable', 'deck', 'Burden cards can be played, each kind for its own effect.');
used('cards-as-coin', 'deck', 'Everything is paid for in cards from your deck, and the guardian plays what you paid.');
used('tax-on-deck', 'deck', 'A toll counted on the size of your deck and your following; short payment costs cards.');
idea('deck-cap', 'deck', 'At the gate, choose 10 cards: for the stay, only those are your deck.', 'A narrow place: a mountain ledge, a ship’s hold.');
idea('recover-removed', 'deck', 'Any card you have laid down on this road can be bought back here for 9 coin.', 'A pawnbroker’s town, a lost-property of the dead.');
idea('mirror-gains', 'deck', 'Every gain comes with its shadow: a card with a Doubt, coin with a Debt, a mending with a Scar.', 'A usurer’s town; a fairy market.');
idea('common-ground', 'deck', 'Rare cards cost 1 more Effort here; Common cards deal or block 2 more.', 'A peasants’ rising, a levellers’ camp.');
used('hunted', 'map', 'Something follows a set number of steps behind; stopping and slow fights let it gain.');
used('map-burns', 'map', 'After each step one place you have not reached is lost, and the map says which is next.');
used('go-deeper', 'map', 'The length of the stay is yours: each further level is a harder fight for a doubling reward.');
used('two-phase', 'map', 'Two laws in one stay, with the turn marked on the map.');
used('one-venture-deck', 'map', 'One counted search deck for the whole stay, turned a little at each place.');
used('locks', 'map', 'Every place to go asks an attribute, a tool or Health to open, and pays a tier better.');
used('make-a-fight', 'map', 'Any place to go can be turned into a fight for richer goods and a Guilt.');
used('doors-for-nerve', 'map', 'More than one door may be taken at each choice, paid in Nerve that does not return.');
idea('backtrack-once', 'map', 'Once in the stay you may go back one column and take a second place there. The fight between must be fought again, 1 level harder.', 'A walled garden, a cloister.');
idea('free-order', 'map', 'The columns between the gate and the way out may be taken in any order.', 'A fairground, an open market field.');
idea('greed-lengthens', 'map', 'At each choice of doors you may take a second: each second door adds a fight column to the stay, to 7 steps at most.', 'A treasure house, a dragon-less hoard.');
idea('day-and-night', 'map', 'Steps alternate day and night, and you choose which comes first: services open only by day, the Dead walk only by night.', 'A town with a bad churchyard.');
idea('hue-and-cry', 'map', 'Any foul choice raises the hue: every later fight column gains the watch, which must be fought first.', 'A cathedral city, a royal borough.');
idea('weight-limit', 'map', 'You may carry out only 3 of the things you gained here, chosen at the way out.', 'A cliff path, a rope descent, a smugglers’ tunnel.');
used('price-in-body', 'coin', 'No coin: prices are paid in Health, as labour.');
used('declare-purse', 'coin', 'Declare coin at the gate, pay a share, and spend only what you declared.');
used('burdens-for-coin', 'coin', 'Any burden can be bought out at a listed price; each enemy slain raises every price.');
used('on-the-slate', 'coin', 'Buy now on a slate that is read at the way out; unpaid, it becomes Debts.');
used('pay-in-self', 'coin', 'Prices are paid in maximum Health, Nerve and attribute points; burdens can be sold.');
used('free-with-reckoning', 'coin', 'Everything is free; each thing taken adds a card to a counted deck that is turned at the end.');
used('ask-and-pay', 'coin', 'Name what you want; a price that is never coin is named; one refusal allowed.');
used('bet-on-yourself', 'coin', 'Stake coin on each fight: quick wins double it.');
idea('first-act-standing', 'coin', 'Your first act inside sets your standing. Buy first and you are a customer: prices a fifth lower, no favours. Give or help first and you are a guest: one service free, and nothing sold to you.', 'A proud village, a clan hall.');
idea('barter-only', 'coin', 'No coin passes: gear for gear of the same tier, a card for a card, a follower for a follower.', 'A herders’ meet, an island.');
idea('sell-at-full', 'coin', 'Anything sells here for what it would cost to buy.', 'A boom town, a mint.');
idea('rising-price', 'coin', 'Each thing you buy raises every later price here by 2 coin; each fight you win lowers them all by 2.', 'A town under a short harvest.');
idea('fairy-gold', 'coin', 'Coin won here is doubled, and a third of your whole purse is taken at the way out.', 'A fairy hill, a gamblers’ ship.');
idea('take-by-force', 'coin', 'Any service may be taken by force: fight its keeper and pay nothing. For each keeper beaten, one other door is barred to you.', 'A town with no lord and no watch.');
idea('rented-gear', 'coin', 'Any gear may be borrowed for the stay at a quarter of its price, and is forfeit if you yield.', 'An armourers’ street, a tourney camp.');
idea('bank', 'coin', 'Leave coin with the house: it is paid back with a quarter more at the next place of the same family.', 'A banking house, a military order’s preceptory.');
used('dread-stays', 'burden', 'Dread does not leave between fights; Nerve can cast it out.');
used('burden-for-promise', 'burden', 'Burdens are lifted free, each for a promise that sends you to a holy place.');
used('left-at-the-gate', 'burden', 'Followers and burdens of the mind wait outside; Nerve is full at every step.');
idea('licence', 'burden', 'Nothing done here follows you out: no Guilt, Brand, Shame or Debt can be given to you inside.', 'A carnival, a city in the week before a siege.');
idea('oath-of-entry', 'burden', 'Swear one of three vows at the gate (no Foul card, no rest, no coin spent). Keep it to the way out for a Rare card; break it for a Broken Oath.', 'A military order’s house, a hermit’s island.');
idea('shared-burden', 'burden', 'A follower may carry one of your burdens while you are here: it is out of your deck, and their card costs 1 more.', 'A hospice, a brotherhood’s lodge.');
idea('price-in-nerve', 'nerve', 'Everything here is paid in Nerve: 1 for each 8 coin asked. Nerve returns 1 at each step.', 'A haunted inn, a house of grief.');
idea('nerve-is-guard', 'nerve', 'Nerve you have not spent is courage others can see: 3 Guard at the start of each round for each Nerve left.', 'A shield-wall town, a place of trial by ordeal.');
used('extra-followers', 'followers', 'More followers than Presence allows, hired by the step, who leave at the end.');
used('spared-men-join', 'followers', 'Enemies spared at half Health fight beside you at the way out.');
used('weight-sinks', 'followers', 'Heavy gear and followers put a burden in the deck each fight, unless left at the gate.');
idea('precedence', 'followers', 'At each choice you are shown as many doors as your Presence, from 1 to 5.', 'A court, a guild feast.');
idea('followers-earn', 'followers', 'A follower left at work earns 4 coin a step, and their card is out of your deck.', 'A harvest country, a building site at a cathedral.');
idea('hostage', 'followers', 'Leave a follower as surety and every price is waived. Lose or yield at the way out, and they stay.', 'A border hold, a pirate port.');
idea('relic-wakes', 'followers', 'What sits in your charm slot happens twice here.', 'A place of pilgrimage, a field of standing crosses.');
used('pain-counted', 'body', 'No healing; Health lost to enemies is counted and paid back in lasting gains at the end.');
used('blows-paid-in-blood', 'body', 'Your attacks deal more, and each attack card you play costs you Health. The lord pays the same price, and more.');
idea('body-toll', 'body', 'Each step costs 2 Health to the cold, unless you carry fire or a cloak. Every rest heals double.', 'A high moor in winter, a salt desert of the far coast.');
idea('time-skip', 'body', 'You leave healed to full, with every burden a season older: a Wound is a Scar. Every place after it is 1 level harder.', 'A hill you sleep under; a long sickness in a hospice.');
used('costs-move', 'tempo', 'Each round 1 card in hand costs 1 Effort less and 1 other costs 1 more.');
used('choose-a-law', 'sheet', 'Choose at the gate which of two laws binds you, or neither at a price.');
idea('one-attribute', 'sheet', 'Only the attribute named over the gate counts here: every check and every card reads it in place of its own.', 'A scholars’ town (Wits), a wrestling fair (Might).');
idea('scales-with-rares', 'sheet', 'Every enemy here is 1 level higher for each Rare card in your deck, and pays 5 coin more for each.', 'A place that hates the great: a commune, a rebel shire.');
idea('law-by-lot', 'sheet', 'Three laws are shown at the gate, and a fresh one of the three is drawn at each step.', 'A place with three masters, or none: a disputed border.');
used('trespass-tally', 'tally', 'Each thing taken is counted, and the guardian is as strong as the count; with none he stands aside.');
used('noise', 'tally', 'Heavy attack cards add to a count; every third point strengthens the next enemy.');
idea('gate-remembers', 'tally', 'You leave by the gate you came in by. The way-out fight is the gate enemy again, starting with Guard equal to the heaviest blow you dealt it the first time.', 'A box valley, a dead-end harbour.');
idea('witnesses', 'tally', 'Each fight you win inside is seen by 1 witness. At the way out pay 5 coin a witness, or the next town knows you: prices a fifth higher there.', 'A small town where everybody is somebody’s cousin.');
used('next-roads', 'next', 'The stay pays in knowledge: more roads, shown in full, and one drawn again.');
used('choose-exit', 'next', 'Three ways out, each a fight, each leading into a different place past its gate.');
idea('carry-the-law', 'next', 'The law of this place goes with you through the next one as well, beside its own.', 'A plague, a crusade, a marching army: anything that travels.');

// ways a stay could close that no kind uses yet
const PARTING_IDEAS = [
  { id: 'double-or-nothing', idea: 'Fight the guardian again at once, 1 level harder, for double its spoils; lose, and you keep none.' },
  { id: 'spare-the-guardian', idea: 'Spare the guardian at the last blow: no spoils, and it follows you for one place.' },
  { id: 'take-its-card', idea: 'Take one of the guardian’s own moves into your deck as a card, in place of its spoils.' },
  { id: 'trade-a-trait', idea: 'Leave one trait here and take one of two offered.' },
  { id: 'name-the-next-state', idea: 'Choose which of two states lies over the next place.' },
  { id: 'leave-a-cache', idea: 'Bury one piece of gear or up to 20 coin here, for whoever walks this road after you.' },
  { id: 'auction', idea: 'Three rewards are cried: bid coin for one. Somebody bids against you, to a limit you are not told.' },
  { id: 'scar-for-skill', idea: 'A point of an attribute, paid for with a Scar that cannot be laid down.' },
  { id: 'followers-share', idea: 'Each follower asks a share of the stay’s coin, a fifth each. Those paid play a better card; those refused may leave.' },
  { id: 'heal-or-harden', idea: 'Rest (heal 12) or drill (one card made better). Not both.' },
  { id: 'the-place-changes', idea: 'By what you did, you leave the place under a state: the next traveller, or your next character, finds it so.' },
  { id: 'a-grave', idea: 'Bury the guardian (a Guilt lifted) or rob it (20 coin, and a Dread).' },
];

// the recipe: questions to answer in order when making a new place
const RECIPE = [
  { q: 'What is it, and who is still there?', why: 'One sentence. If you cannot say who is left in the place and what they want from a stranger, it is a backdrop, not a place.' },
  { q: 'Which family is it, and what lies next to it?', why: 'Fill in `leadsTo` both ways: which places offer this one, and which this one offers. A port is not followed by a mountain mine without a road between.' },
  { q: 'What does the player come here to get?', why: 'Three to five kinds of gain for the road card (`holds`), and one of them something the last three places did not give.' },
  { q: 'What is the one thing that is different here?', why: 'The law. Choose the group in the taxonomy first (fights, deck, map, money, burdens, Nerve, followers, Health, the sheet), then read the ticked list in that group and stay off it.' },
  { q: 'Who wants to come here, and who dreads it?', why: 'Name one kind of character the law favours and one it punishes. If you cannot, the law is a number, not a rule.' },
  { q: 'Which decision does the law change, and at which step?', why: 'If it only touches fights, add a location that bites on it. If it only touches the map, give it an echo in the last fight.' },
  { q: 'How long is the stay, and in what pattern?', why: 'Five to seven steps as a rule; three or four only where the place is a single act (a shrine, a bridge). Columns alternate places and fights; the gate first, the way out last.' },
  { q: 'What are the five to eight locations?', why: 'About a third each of doors, services and unknowns. One must play into the law, one against it (the paid reshuffle on the old road), and one could exist nowhere else.' },
  { q: 'Who bars the road in?', why: 'One to four enemies of the right stage, easiest first, and one line for the road card. Decide whether the road card shows them.' },
  { q: 'Who is the guardian at the way out, and how does the law change that fight?', why: 'The `bossTwist`. The best guardians read the count the law kept: what you took, paid, spared, woke or left behind.' },
  { q: 'What closes the stay?', why: 'The `parting`: a reward, a rite, a judgement or a debt called in. Its mechanism must not be on the list of partings already used.' },
  { q: 'Who else fights here?', why: 'Four to seven enemies for the fight columns, mostly from the catalogue. Name a new one only if the place cannot be told without it, and say in one line how it fights.' },
  { q: 'How deep, how rare?', why: 'A depth band and a tier. If the kind can appear at any depth, write the `deepens` line. A legendary kind is met once in a long run; a mythic is one named place with a condition.' },
  { q: 'What is it called?', why: 'Eight or more plain, grim, English-sounding names. One name, and what people call it, for a mythic.' },
  { q: 'What does the road card say?', why: 'The `hint`: kinds of gain and risk, no numbers. A player should be able to guess the law’s direction from it.' },
  { q: 'Which states can lie over it, and which would break it?', why: 'Add the kind to a state’s `notIn` where the state would cancel the law’s point or repeat it.' },
  { q: 'Does it fill a gap?', why: 'Find the kind’s cell in the table of families and depths. A third kind in a full cell needs a better reason than a first kind in an empty one.' },
  { q: 'Can you say the law aloud in one breath?', why: 'If it takes two, cut a clause. Then check it against the list for a good law.' },
];

// what a good law does
const CHECKLIST = [
  { rule: 'It is one rule.', test: 'It fits the law box on a road card: two to four sentences. A second clause is allowed only if it is the other edge of the same rule.' },
  { rule: 'It has numbers, in the game’s scale.', test: 'Health 20 to 40, 3 Effort and 5 cards a round, a Wound at 7, a fight worth 10 to 30 coin, a bed 3, a mending 6.' },
  { rule: 'It changes a decision, not a total.', test: 'Name the choice the player makes differently because of it. “Enemies have 5 more Health” changes nothing they do.' },
  { rule: 'It reads differently for different characters.', test: 'At least one attribute, trait, piece of gear, follower or kind of deck is better off, and one worse off. Put the sentence in `lawNote`.' },
  { rule: 'It can be seen coming.', test: 'The road card’s hint tells its direction without numbers, so that taking the road is a choice.' },
  { rule: 'It is not already in use.', test: 'Not on the ticked list, and not a ticked mechanism with different numbers.' },
  { rule: 'It says where it holds.', test: 'The whole stay, or everything after the gate, or between the gate and the way out. Never “sometimes”.' },
  { rule: 'Any count it keeps, the map can show.', test: 'Trespass, Wake, the slate, the tracks behind you. If the player must remember it, it is too much.' },
  { rule: 'It cuts both ways, or says plainly that it does not.', test: 'No more than a third of the kinds may have a law that only helps or only hurts.' },
  { rule: 'The guardian and the parting answer it.', test: 'The last fight and the closing event should be different because of what the law made the player do.' },
  { rule: 'It never takes the game away.', test: 'Play it in your head with each starting deck. No deck may be left with nothing to do.' },
  { rule: 'Any chance in it is counted.', test: 'A draw is from a deck the player has seen. No hidden roll.' },
  { rule: 'It survives a state.', test: 'Read it under a plague, a siege and a dead lord. If one of them breaks it, add the kind to that state’s `notIn`.' },
  { rule: 'It belongs to the place.', test: 'Given the law alone, a player could guess the kind of place.' },
];

// how depth changes a place
const DEPTH = {
  bands: {
    early: 'The first third of a run: the first two or three places.',
    mid: 'The middle of a run.',
    late: 'The last third, and anything after the first great enemy has fallen.',
    any: 'A kind that can lie on any road. It is built at the depth of the road, by the rows below and by its own `deepens` line.',
  },
  scales: [
    { what: 'Enemies in the fight columns', early: 'Stage 1', mid: 'Stage 2', late: 'Stage 3' },
    { what: 'The gate', early: 'Stage 1', mid: 'Stage 1 or 2', late: 'Stage 2 or 3' },
    { what: 'The guardian at the way out', early: 'Stage 1 or 2', mid: 'Stage 2 or 3', late: 'Stage 3 or 4' },
    { what: 'Length of the stay', early: '3 to 5 steps', mid: '5 or 6', late: '6 or 7' },
    { what: 'Danger marks on the road card', early: '1 or 2', mid: '2', late: '2 or 3' },
    { what: 'What it holds', early: 'Common; Uncommon at the parting', mid: 'Uncommon; Rare at the parting', late: 'Rare within reach; relics' },
    { what: 'Coin for a fight', early: '10 to 15', mid: '15 to 22', late: '22 to 30' },
    { what: 'Unknowns among the places to go', early: 'One in four', mid: 'One in three', late: 'Up to half' },
    { what: 'A state lies over it', early: 'One place in six', mid: 'One in four', late: 'One in three, and two may lie together' },
    { what: 'The gate enemy is shown on the road card', early: 'Always', mid: 'Usually', late: 'Half the time' },
    { what: 'A price written into the law', early: 'Three quarters', mid: 'As written', late: 'Half as much again' },
  ],
  added: {
    mid: ['A location that plays against the law.', 'A guardian that reads the count the law kept.', 'States of the uncommon tier.'],
    late: ['A second edge to the law: the `deepens` line.', 'Enemies of stage 4, and only as guardians.', 'Legendary and mythic places.', 'Partings that last for the rest of the road.', 'Two states at once.'],
  },
  never: ['The mechanism of the law. Depth changes its numbers, never what it is.', 'The family, and what the place leads to.', 'The hint: it stays free of numbers at every depth.'],
};

// how often each tier lies on the roads, out of 100 road cards. A mythic is never dealt by chance alone: it has a condition.
const ROAD_ODDS = { early: [70, 26, 4, 0, 0], mid: [56, 32, 9, 3, 0], late: [46, 34, 13, 6, 1] };

// ---- The Stone Rite (design/cards/stone-rite.js): where its four enemies stand. Added here, not in the lists above, so that the school can be read in one place ----
// The Bull is tied at the stones and wanders the heath. The Wych Elm stands on a road and on open ground (not in the fallen hall: the game gives that land to one enemy alone).
// Hildeth keeps the outer ditch of a ring. The Year King holds the centre of a ring or the far stone of a heath: his own seat is Pendrock Tower in the Wych Hursts (play/game/make-world.js).
KINDS['standing-stones'].foes.push('stonebull'); KINDS['standing-stones'].gate.foes.push('hildeth'); KINDS['standing-stones'].wayout.foes.push('yearking');
KINDS.heath.foes.push('stonebull', 'wychelm', 'hildeth'); KINDS.heath.wayout.foes.push('yearking');
KINDS['old-road'].foes.push('wychelm');

// ==== EXPANSION 3C begin ====
// ---- The Old Things (design/cards/expansion-3c.js): where its eight enemies stand. The Name-Lender’s own seat is Carvosse Castle in the League of Valosse (play/game/make-world.js) ----
for (const [kind, foes, gate, lord] of [['market-town', ['welldrinker', 'tallowmaker'], ['nightmill'], ['namelender']], ['old-road', ['welldrinker', 'crossbride', 'secondshadow'], [], []], ['heath', ['countedstone', 'welldrinker'], ['fielddoor'], []],
  ['standing-stones', ['countedstone', 'secondshadow'], ['fielddoor'], []], ['ferry', ['welldrinker'], ['nightmill'], []], ['battlefield', ['tallowmaker', 'crossbride'], ['fielddoor'], []], ['pilgrim-road', ['crossbride', 'tallowmaker'], [], []], ['mine', ['secondshadow'], [], []], ['catacomb', ['secondshadow'], [], []]]) {
  const K = KINDS[kind]; if (foes.length) K.foes.push(...foes); if (gate.length) K.gate.foes.push(...gate); if (lord.length) K.wayout.foes.push(...lord); }
// ==== EXPANSION 3C end ====
// ==== EXPANSION 4c begin ====
// ---- The Drowned Shore (design/cards/expansion-4c.js): where its ten enemies stand. The seat of Lagvar Half-Tide is Eel Landing in the Ash Reaches (play/game/make-world.js) ----
for (const [kind, foes, gate, lord] of [['ferry', ['w4_lamps', 'w4_net', 'w4_horse', 'w4_nix', 'w4_village', 'w4_crew'], ['w4_whale', 'w4_thold', 'w4_reeve'], ['w4_skorvald']], ['ice-road', ['w4_net', 'w4_crew'], ['w4_whale'], []], ['heath', ['w4_horse', 'w4_nix'], ['w4_thold'], []],
  ['old-road', ['w4_nix'], [], []], ['market-town', ['w4_nix'], [], []], ['pilgrim-road', ['w4_lamps', 'w4_village'], [], []], ['mine', ['w4_nix'], [], []], ['standing-stones', [], ['w4_thold'], []], ['garrison', [], ['w4_reeve'], []]]) {
  const K = KINDS[kind]; if (foes.length) K.foes.push(...foes); if (gate.length) K.gate.foes.push(...gate); if (lord.length) K.wayout.foes.push(...lord); }
// ==== EXPANSION 4c end ====
const api = { FAMILIES, DEPTHS, TIERS, TIER_COLOURS, COLUMNS, STEP_KINDS, HOW, HOLDS, LAW_HOLDS, TILT, KINDS, NEW_FOES, STATES,
  LAW_GROUPS, MECHANISMS, PARTING_IDEAS, RECIPE, CHECKLIST, DEPTH, ROAD_ODDS };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Places = api;
})(typeof self !== 'undefined' ? self : this);

