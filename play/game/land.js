// Gravitas — what a site holds. The map (world.js) says where a site is, of what kind, and in which land. This file says what is there:
// which enemy, which event, which services, what lies in a cache, what a crossing asks. Pure rules: no page, no run, nothing kept.
//
//   Land.deal(W, site, DATA)     what the site holds, as plain data that can be saved and shown
//   Land.law(W, site, DATA)      the law of the land the site lies in: { kind, name, text, short }
//   Land.summary(W, land, DATA)  what is typical of a land, in plain words for the map's panel
//   Land.people(W, realm, DATA)  the enemies who are the people of a realm
//   Land.raiders(W, site, DATA)  the ordinary enemies who may attack a camp at a site
//   Land.sorts                   which service is of which sort (healer, rest, smith, trader, trainer, shrine)
//
// A land is what a place used to be: it has one of the twelve kinds of DATA.places, and with the kind its law, its enemies, its lord, its
// events, and its services. Everything a site holds is drawn from the kind of its land and from what the map says of the site (sub, level,
// danger, prize, biome), by a draw seeded with site.seed alone. So the same site always holds the same thing, and the map can show a known
// site exactly as it will be when the player arrives. The realm adds one thing: about 1 ordinary or stronger fight in 3 is against its own people.
// Two things look past the site's own seed, to the other sites of its land:
//   an event  The sites of a land are dealt their events in the order of their ids, and an event already dealt in that land is left out
//             while others can still occur there, so that no event is met twice in one land.
//   a lord    A land has one lord. If the map gives a land more than one stronghold, each holds the lord of the first. Some lords have a seat of
//             their own on the map (W.lords, { [seat]: enemy }): such a lord holds that seat in every run and is dealt to no other. The other seats
//             are dealt from the lords of their kind of land.
//
// What the dealer decides and what it leaves to the run (run.js):
//   decided here   the enemy, its level before what the player has done is added (site.level, 1 more for an elite or a lord), a condition on the fight (DATA.terms),
//                  the event and, for a door, its one option, which enemy "one of this place" means in an event, every piece of gear by
//                  name, the services, the coin in a cache, the toll.
//   left to the run  which cards are offered (that depends on the schools the character has opened: the dealer gives the number and the
//                  rarities), the wares of a shop, a further choice inside a door, what a law changes, and what the player knows.
// Effects are written in the language of run.js (WORLD.md), so `fx` and `options` can be handed to it as they are.
(function (root) {
'use strict';

// ---- the tables: decisions written down ----

// The six sorts of service a site or a town can hold, and which of the game's services is of which sort. One sort each.
//   healer   heals Health or removes Wounds, and that is most of what it does
//   rest     a fire, a bed, a meal: heals Health and restores Nerve
//   smith    upgrades cards and sells arms
//   trader   sells gear or cards
//   trainer  teaches: cards to add, cards upgraded, an attribute raised
//   shrine   restores Nerve, lifts Burdens, removes a card, gives a blessing
const SORTS = ['healer', 'rest', 'smith', 'trader', 'trainer', 'shrine'];
const sorts = {
  healer: ['leech', 'hospice', 'dew-pond', 'prow-lantern', 'farrier', 'surgeons-wagon'],
  rest: ['rest', 'waystation', 'landing-stage', 'charcoal-sled'],
  smith: ['smith', 'armourer'],
  trader: ['stalls', 'tinker', 'sutler', 'ferrymans-chest', 'sledge-camp', 'tally-man', 'lamp-seller'],
  trainer: ['trainer', 'muster-field', 'keeper-of-the-ring'],
  shrine: ['shrine', 'station-of-the-stone', 'house-chapel', 'sighting-stone', 'martyrs-vault', 'bone-sorter'],
};
// The service of each sort that can stand anywhere. It is dealt where the kind of the land lists none of that sort, and now and then beside
// the land's own. On the road the common trader is the tinker, and the stalls are the trader of a town or a city.
const COMMON = { healer: 'leech', rest: 'rest', smith: 'smith', trader: 'stalls', trainer: 'trainer', shrine: 'shrine' };
const ROAD_TRADER = 'tinker';
// How often a site holds one of the land's own services of its sort (those the kind lists in its locations), where there is one.
const OWN = { site: .8, village: .6, town: .45, city: .3 };
// The land's own services that are houses, so that a town or a city may hold them. The others stand in the open (a dew pond, a landing stage,
// a wagon, a sled): they are found at a site of their own or in a village, and a town or a city has the common service instead.
const IN_TOWN = ['hospice', 'armourer', 'muster-field', 'farrier'];
// Services a kind of land holds besides those its locations list. The garrison lists no trader, and its Sutlers' Row is a door: the sutler trades there.
const ALSO_SERVICES = { garrison: ['sutler'] };
// The enemies a kind of land has besides those its place lists (its gate and its inside), so that a run through one land does not meet the same few again
// and again. They are ordinary enemies, stronger enemies (gatekeepers), and lords. A large land holds 10 to 17 fights and 2 or 3 stronger enemies.
const ALSO_FIGHTS = { 'market-town': ['footpad', 'preacher', 'relic-thief'], 'old-road': ['cutpurses', 'poacher', 'preacher', 'fletcher'], heath: ['champion', 'hedgewitch', 'wildman'], ferry: ['poacher', 'plaguecart', 'fenlights'],
  garrison: ['champion', 'poacher', 'cutpurses'], mine: ['levy', 'deserter', 'fenlights'], 'ice-road': ['deserter', 'poacher'], catacomb: ['cult-acolytes', 'madhermit', 'knifeman', 'plaguecart'] };
const ALSO_ELITES = { 'standing-stones': ['wight', 'hangedmen', 'grave-bride'], heath: ['hangedmen', 'wight'], ferry: ['reavers', 'bailiffs'], battlefield: ['sergeant', 'reavers'], 'pilgrim-road': ['tollmen'] };
// The lords who are bound to no seat and may hold one in more than one kind of land. Without them a kind whose own lords all have a seat of their own would have none left.
const ALSO_LORDS = { 'market-town': ['creditor', 'finder'], 'pilgrim-road': ['thieftaker', 'famine', 'fallen-paladin'], 'old-road': ['drunkknight', 'tourney', 'the-host', 'fallen-paladin'], heath: ['tourney'], 'standing-stones': ['famine', 'creditor', 'the-host', 'hollowking'],
  ferry: ['drunkknight', 'oathbreaker', 'creditor'], garrison: ['hedgeknight', 'drunkknight', 'thieftaker', 'headsman', 'tourney'], mine: ['oathbreaker', 'thieftaker', 'headsman'], catacomb: ['oathbreaker', 'famine', 'hollowking'], 'ice-road': ['hollowking', 'fallen-paladin'] };
// The third lot of enemies (design/cards/more-foes.md), added to the three lists above so that the thin pools are filled. Its five lords have seats of their own on the map (make-world.js) and are dealt to no other.
// They are listed here for the kind of land their seat lies in, so that a world without those seats can still deal them.
for (const [kind, ids] of Object.entries({ heath: ['boar', 'crows', 'kinsman'], 'old-road': ['boar', 'fevered', 'leper', 'kinsman', 'falsepilgrim'], 'standing-stones': ['boar', 'sineater', 'summoner'], battlefield: ['crows'], 'ice-road': ['icebound', 'crows'], ferry: ['fevered', 'leper', 'lampreys'],
  'market-town': ['fevered', 'ratking', 'falsepilgrim'], 'pilgrim-road': ['sineater', 'canonsman', 'summoner', 'leper', 'falsepilgrim'], catacomb: ['sineater', 'canonsman', 'ratking'], mine: ['ratking', 'lampreys'] })) ALSO_FIGHTS[kind] = (ALSO_FIGHTS[kind] || []).concat(ids);
for (const [kind, ids] of Object.entries({ 'standing-stones': ['hart'], heath: ['hart', 'ceolwulf'], 'ice-road': ['hart', 'icebell'], garrison: ['halberdiers'], battlefield: ['halberdiers'], 'old-road': ['halberdiers', 'ceolwulf'], 'pilgrim-road': ['confessor', 'fingerkeeper'],
  'market-town': ['confessor'], catacomb: ['confessor', 'icebell'], ferry: ['weirthing', 'icebell'], mine: ['weirthing'] })) ALSO_ELITES[kind] = (ALSO_ELITES[kind] || []).concat(ids);
for (const [kind, ids] of Object.entries({ battlefield: ['vigilbearer'], garrison: ['flintthree', 'wallcaptain'], 'pilgrim-road': ['ploughcaptain'], ferry: ['chaincaptain'] })) ALSO_LORDS[kind] = (ALSO_LORDS[kind] || []).concat(ids);
// EXPANSION 3A begin: where the enemies of The Long Winter are met (design/cards/expansion-3a.js)
{ const put = (A, o) => { for (const [kind, ids] of Object.entries(o)) A[kind] = (A[kind] || []).concat(ids); };
  put(ALSO_FIGHTS, { heath: ['mdogs', 'tithebeast'], 'old-road': ['mdogs', 'tithebeast'], battlefield: ['mdogs', 'thawed'], 'market-town': ['tithebeast'], ferry: ['arnfrost', 'thawed'], 'ice-road': ['arnfrost', 'thawed', 'sled'], 'standing-stones': ['arnfrost', 'sled'], 'pilgrim-road': ['sled'] });
  put(ALSO_ELITES, { heath: ['shewolf', 'chainbear'], 'old-road': ['chainbear'], 'market-town': ['chainbear'], 'ice-road': ['shewolf'], 'standing-stones': ['shewolf'] });
  put(ALSO_LORDS, { heath: ['ninthnight'], 'standing-stones': ['ninthnight'], ferry: ['ninthnight'], 'ice-road': ['ninthnight'], 'market-town': ['ninthnight'] }); }
// EXPANSION 3A end
// EXPANSION 3B begin: The Unburied (design/cards/expansion-3b.js). The Steward has a seat of his own on the map (make-world.js) and is listed for the kind of land it lies in
for (const [kind, ids] of Object.entries({ 'pilgrim-road': ['spademan', 'bier', 'unabsolved'], 'old-road': ['spademan', 'tenant', 'bier'], battlefield: ['spademan', 'bier', 'shroudweaver'], catacomb: ['spademan', 'unabsolved', 'shroudweaver'], 'standing-stones': ['tenant', 'unabsolved'], heath: ['tenant'], 'market-town': ['tenant', 'shroudweaver'],
  'fallen-hall': ['tenant', 'unabsolved', 'bier'], 'ice-road': ['unabsolved', 'bier'], garrison: ['shroudweaver'] })) ALSO_FIGHTS[kind] = (ALSO_FIGHTS[kind] || []).concat(ids);
for (const [kind, ids] of Object.entries({ 'pilgrim-road': ['emptychoir'], catacomb: ['emptychoir', 'twiceburied'], 'fallen-hall': ['emptychoir', 'twiceburied'], battlefield: ['twiceburied'], 'old-road': ['twiceburied'], 'ice-road': ['twiceburied'] })) ALSO_ELITES[kind] = (ALSO_ELITES[kind] || []).concat(ids);
for (const [kind, ids] of Object.entries({ 'ice-road': ['barrowsteward'] })) ALSO_LORDS[kind] = (ALSO_LORDS[kind] || []).concat(ids);
// EXPANSION 3B end
// ==== EXPANSION 4c begin ====
// The Drowned Shore (design/cards/expansion-4c.js). Lagvar has a seat of his own on the map (make-world.js) and is listed for the kind of land it lies in
for (const [kind, ids] of Object.entries({ ferry: ['w4_lamps', 'w4_net', 'w4_horse', 'w4_nix', 'w4_village', 'w4_crew'], heath: ['w4_horse', 'w4_nix'], 'old-road': ['w4_nix'], 'market-town': ['w4_nix'], 'ice-road': ['w4_crew', 'w4_net'], 'pilgrim-road': ['w4_lamps', 'w4_village'], mine: ['w4_nix'] })) ALSO_FIGHTS[kind] = (ALSO_FIGHTS[kind] || []).concat(ids);
for (const [kind, ids] of Object.entries({ ferry: ['w4_whale', 'w4_thold', 'w4_reeve'], heath: ['w4_thold'], 'standing-stones': ['w4_thold'], garrison: ['w4_reeve'], 'ice-road': ['w4_whale'] })) ALSO_ELITES[kind] = (ALSO_ELITES[kind] || []).concat(ids);
for (const [kind, ids] of Object.entries({ ferry: ['w4_skorvald'] })) ALSO_LORDS[kind] = (ALSO_LORDS[kind] || []).concat(ids);
// ==== EXPANSION 4c end ====
// ==== WOLFSKIN B begin: where the ten enemies of The Wolfskin are met (design/cards/wolfskin-foes.js) ====
{ const put = (A, o) => { for (const [kind, ids] of Object.entries(o)) A[kind] = (A[kind] || []).concat(ids); };
  put(ALSO_FIGHTS, { heath: ['wf-inside', 'wf-paw', 'wf-nine'], 'old-road': ['wf-inside', 'wf-paw', 'wf-soldier'], 'market-town': ['wf-inside', 'wf-nine'], 'pilgrim-road': ['wf-soldier', 'wf-inside'], battlefield: ['wf-raven', 'wf-soldier', 'wf-skin'], 'standing-stones': ['wf-raven', 'wf-snakes', 'wf-skin'], catacomb: ['wf-snakes', 'wf-soldier'],
    'fallen-hall': ['wf-snakes', 'wf-skin', 'wf-raven'], 'ice-road': ['wf-nine', 'wf-raven'], garrison: ['wf-paw'], mine: ['wf-snakes'], ferry: ['wf-paw'] });
  put(ALSO_ELITES, { heath: ['wf-evening', 'wf-bodvik'], 'old-road': ['wf-evening'], 'ice-road': ['wf-evening', 'wf-bodvik'], 'standing-stones': ['wf-bodvik'], 'fallen-hall': ['wf-evening', 'wf-bodvik'], garrison: ['wf-bodvik'] });
  put(ALSO_LORDS, { heath: ['wf-jarna'], 'old-road': ['wf-jarna'], 'fallen-hall': ['wf-jarna'], 'standing-stones': ['wf-jarna'], 'pilgrim-road': ['wf-jarna'] }); }
// ==== WOLFSKIN B end ====
// The names a service goes by in a town, and at a site of its own where the kind of the land has no name for it. Which one is drawn from the site's seed.
// No name stands in two rows, so that no two services of one town share one.
const NAMES = {
  rest: ['A Place to Rest', 'The Hayloft', 'The Tithe Barn', 'The Back Room', 'The Drovers’ Inn', 'The Malt House', 'The Old Granary', 'The Brewhouse', 'The Weavers’ Loft', 'The Alehouse', 'The Dry Cellar', 'The Carters’ Yard', 'The Guest Hall', 'The Lodging House', 'The Common Hearth'],
  waystation: ['The Waystation', 'The Post-House', 'The Old Toll-House'], 'landing-stage': ['The Landing Stage', 'The Boat Shed'],
  leech: ['The Leech', 'The Barber', 'The Bone-Setter', 'The Bloodletter', 'The Tooth-Drawer', 'The Apothecary', 'The Leech’s House', 'The Barber’s Chair'], hospice: ['The Hospice', 'The Almshouse', 'The Spital'], 'dew-pond': ['The Dew Pond', 'The Drovers’ Pond', 'The Top Pond'],
  farrier: ['The Farrier', 'The Shoeing Shed', 'The Horse-Smith'], 'surgeons-wagon': ['The Surgeon’s Wagon', 'The Field Surgeon'],
  smith: ['The Smith', 'The Forge', 'The Smithy', 'The Old Forge', 'The Low Forge', 'The Anvil'],
  stalls: ['The Stalls', 'The Market Cross', 'The Shambles', 'The Butter Cross', 'The Cloth Row', 'The Long Row'], tinker: ['The Tinker', 'The Pedlar', 'The Chapman', 'The Pot-Mender', 'The Hawker'], sutler: ['The Sutler', 'The Sutler’s Cart', 'The Camp Kitchen'],
  trainer: ['The Master’s Yard', 'The Practice Yard', 'The Sword Hall', 'The Old Soldier', 'The Fencing School'], shrine: ['The Shrine', 'The Old Chapel', 'The Chantry', 'The Parish Church', 'The Side Chapel', 'The Chapel of Ease'] };
const SORT_WORDS = { healer: ['a healer', 'healers'], rest: ['a place to rest', 'places to rest'], smith: ['a smith', 'smiths'], trader: ['a trader', 'traders'], trainer: ['a trainer', 'trainers'], shrine: ['a shrine', 'shrines'] };

// How hard a land is: its grade (land.grade, written on the continent), 1 Quiet, 2 Dangerous, 3 Deadly. What a land holds goes by it in three bands: which bosses and events
// may be met there, and how good the gear is. An enemy marked lateOnly or an event of the late band is met in Deadly lands alone, one marked notEarly in all but the Quiet ones.
const GRADES = ['', 'Quiet', 'Dangerous', 'Deadly'];
const BANDS = ['early', 'early', 'mid', 'late'];
// what the grade of a land means for the player, for the map's panel and the journal
const GRADE_TEXT = ['', 'Quiet land. Enemies here have no extra levels.', 'Dangerous land. Enemies here are 2 levels higher. A win pays more coin and offers better cards and gear.', 'Deadly land. Enemies here are 4 levels higher. A win pays the most coin and offers the best cards and gear.'];
const gradeOf = land => Math.max(1, Math.min(3, (land && land.grade) | 0));
const RARITY = ['Common', 'Uncommon', 'Rare', 'Legendary', 'Mythic'];
const ODDS = { early: [70, 26, 4, 0, 0], mid: [56, 32, 9, 3, 0], late: [46, 34, 13, 6, 1] };   // how likely each rarity is, by the band of the land
const TIER_W = [5, 3, 1.5, .7, .25];                                                        // how likely an event of each rarity is, as in run.js

// A site's prize (0..4): the rarities of the cards and gear it gives, and the coin of a cache before 3 more for each level.
const PRIZE = [{ tier: [0, 1], coin: 10 }, { tier: [0, 2], coin: 16 }, { tier: [1, 2], coin: 24 }, { tier: [1, 3], coin: 36 }, { tier: [2, 3], coin: 50 }];
// What a cache is, by its prize: coin, a piece of gear, or a choice of cards. The better the prize, the less often it is only coin.
const CACHE_ODDS = [{ coin: 6, gear: 1, card: 3 }, { coin: 4, gear: 3, card: 3 }, { coin: 3, gear: 4, card: 3 }, { coin: 2, gear: 4, card: 4 }, { coin: 1, gear: 5, card: 4 }];
// How often a fight inside a realm is against the realm's own people (W.realms[].people, written by hand in make-world.js), ordinary and stronger fights alike.
// Where the land's own enemies are already of them so often or oftener, nothing is changed. A lord, a crossing, and a land held by one enemy have no part in it.
const PEOPLE = 1 / 3;
// How often a condition (DATA.terms) lies on a fight, by the site's danger 1, 2, 3. A lord's fight carries none: the law of the land has its own for it.
const TERM_ODDS = { fight: [0, 0, .25, .6], elite: [0, 0, 0, .35] };
// A toll in coin: 6, 2 more for each level, 2 more for each point of danger.
const TOLL = { base: 6, level: 2, danger: 2 };
// Who guards a crossing. All of them are enemies of the ferry or the garrison. Nobody takes a toll at a ford.
const GUARDS = { bridge: ['tollmen', 'bailiffs'], ferry: ['tollmen', 'drowned'], ford: ['drowned', 'footpad', 'cutpurses'], pass: ['sergeant', 'levy', 'men-at-arms', 'crossbowmen'] };
const CROSSING_NAME = { bridge: 'A bridge', ford: 'A ford', ferry: 'A ferry', pass: 'A pass' };
// A town: how many services by size, and how often an event is met there as well.
const TOWN_NAME = { village: 'A village', town: 'A town', city: 'A city' };
const TOWN_EVENT = { village: .3, town: .45, city: .6 };
const TOWN_EXTRA = { healer: 3, trader: 3, smith: 2, shrine: 2, trainer: 1.5, rest: 2 };   // how likely each further sort is in a village or a town

// Where an event may occur. An event names the families of place it fits (DATA.events[].fits). A site in the open takes the events of its
// land's family and those that fit anywhere. On wild ground it also takes the events of wild country, whatever the land, and on wet ground
// those of the water. A town takes town events, the events of its land if that land is itself a settled place (a hold, a holy road), and
// those that fit anywhere except the ones that belong on the open road.
const GROUND = { forest: ['wild'], heath: ['wild'], hills: ['wild'], highland: ['wild'], waste: ['wild'], snow: ['wild'], peaks: ['wild'], marsh: ['wild', 'water'], ice: ['water'], sea: ['water'] };
const SETTLED = ['hold', 'holy'];
const OUTBACK = ['a-fire-left-burning', 'a-dead-mans-pack', 'company-on-the-road', 'riders-behind'];
// site.biome may be a name or an index into World.BIOMES. This is the order MAP.md lists them in; set Land.biomes = World.BIOMES if it differs.
const BIOMES = ['sea', 'ice', 'peaks', 'plain', 'farmland', 'forest', 'marsh', 'heath', 'hills', 'highland', 'waste', 'snow'];

// What a fight pays, by who is fought. Coin is [base, for each level of the enemy]. `ctx` is the kind of fight as run.js counts it.
// `trophy` is the chance that a slain enemy that showed its signature card leaves its trophy: certain for a lord, as it is today for the
// enemy at the way out, and certain for an elite, which is the better prize of an elite beside more coin and better cards.
// The harder the land, the more coin, and the better the cards and the gear: `prize` holds the grade of the land already, and a lord's own prize goes by the grade alone.
const LORD_PAYS = [null, { coin: [22, 4], cards: { n: 3, tier: [1, 3], lift: 1 }, gear: { n: 2, tier: [1, 2] } }, { coin: [28, 4], cards: { n: 3, tier: [2, 3], lift: 1 }, gear: { n: 2, tier: [1, 3] } }, { coin: [34, 4], cards: { n: 4, tier: [2, 3], lift: 1 }, gear: { n: 3, tier: [2, 3] } }];
function pays(role, prize, grade) { const g = Math.max(0, Math.min(4, prize | 0)), hard = Math.max(1, Math.min(3, grade | 0));
  if (role === 'lord') return Object.assign({ ctx: 'boss' }, JSON.parse(JSON.stringify(LORD_PAYS[hard])), { trophy: 1 });
  if (role === 'elite') return { ctx: 'fight', coin: [16 + 2 * Math.max(0, g - 2), 3], cards: { n: 3, tier: PRIZE[Math.min(3, g)].tier.slice(), lift: 1 }, gear: { n: 2, tier: [1, hard > 2 ? 3 : 2] }, trophy: 1 };
  if (role === 'guard') return { ctx: 'gate', coin: [8, 2], cards: { n: 3, tier: PRIZE[Math.min(2, g)].tier.slice() }, gear: null, trophy: .5 };
  if (role === 'camp') return { ctx: 'camp', coin: [4, 1], cards: null, gear: null, trophy: 0 };
  return { ctx: 'fight', coin: [11 + 2 * Math.max(0, g - 1), 2], cards: { n: 3, tier: PRIZE[Math.min(3, g)].tier.slice() }, gear: null, trophy: .5 }; }

// ---- the seeded draw ----
// A number from a seed and a word, and from that number a row of numbers between 0 and 1. Each question a site asks has its own word, so the
// answers do not lean on one another.
function hash(seed, word) { let h = (seed >>> 0) ^ 0x9e3779b9; for (let i = 0; i < word.length; i++) { h = Math.imul(h ^ word.charCodeAt(i), 0x01000193); h ^= h >>> 15; }
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); return (h ^ (h >>> 16)) >>> 0; }
function draw(seed, word) { let a = hash(seed, word); return function () { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const pick = (r, list) => list[Math.min(list.length - 1, Math.floor(r() * list.length))];
function weighted(r, list, w) { let t = 0; for (const x of list) t += w(x); let at = r() * t; for (const x of list) { at -= w(x); if (at < 0) return x; } return list[list.length - 1]; }
function drawN(r, list, n, w) { const out = [], left = list.slice(); while (out.length < n && left.length) { const x = weighted(r, left, w); out.push(x); left.splice(left.indexOf(x), 1); } return out; }
function seedOf(site) { const s = site.seed; if (typeof s === 'number' && isFinite(s)) return Number.isInteger(s) ? s >>> 0 : hash(Math.floor(s * 4294967296) >>> 0, 'part'); return hash(site.id | 0, String(s == null ? 'no seed' : s)); }

// ---- small words ----
const uniq = l => l.filter((x, i) => l.indexOf(x) === i);
const list = l => l.length < 2 ? l.join('') : l.length === 2 ? l[0] + ' and ' + l[1] : l.slice(0, -1).join(', ') + ', and ' + l[l.length - 1];
const plural = (n, one, many) => `${n} ${n === 1 ? one : many || one + 's'}`;
const span = t => t[0] === t[1] ? RARITY[t[0]] : `${RARITY[t[0]]} to ${RARITY[t[1]]}`;

// ---- what the data says about each kind of land, read once ----
// EXPANSION 3R (added lines): the hall that one enemy holds under its first law is held by many under its second (data/x3r.js, "Nobody stays down"). The knight is then the lord.
const SECOND = { 'fallen-hall-2': { fight: ['deserter', 'wychelm', 'sineater', 'canonsman', 'kinsman', 'madhermit', 'fenlights', 'cult-acolytes', 'summoner', 'plaguecart'], elite: ['wight', 'hangedmen', 'grave-bride', 'halberdiers', 'confessor'], lord: ['revenant-knight'] } };
const READ = new WeakMap();
// what a service offers, as words: heal, wound, burden, nerve, max, gear, card, upgrade, remove, follower, attr, hold
function offersOf(V) { const t = {}; const read = fx => { for (const e of fx || []) { const k = e[0], a = e[1], b = e[2];
      if ((k === 'heal' || k === 'body') && a > 0) t.heal = 1; else if (k === 'mend') t[a === 'wound' ? 'wound' : 'burden'] = 1; else if ((k === 'nerve' && a > 0) || k === 'nerveMax') t.nerve = 1; else if (k === 'max' && a > 0) t.max = 1;
      else if (k === 'upgrade') t.upgrade = 1; else if (k === 'remove') t[a && a.burden === 'only' ? 'burden' : 'remove'] = 1; else if (k === 'cards' || k === 'card') t.card = 1; else if (k === 'gear' || k === 'gears') t.gear = 1;
      else if (k === 'follower') t.follower = 1; else if (k === 'attr' && b > 0) t.attr = 1; else if (k === 'hold') t.hold = 1; else if (k === 'test') { read(e[3]); read(e[4]); } else if (k === 'chance') { read(e[2]); read(e[3]); } else if (k === 'pick') for (const o of a || []) read(o.fx); } };
  for (const o of (V && V.offers) || []) { if (o.ware === 'gear') t.gear = 1; else if (o.ware === 'card') t.card = 1; else read(o.fx); } return Object.keys(t); }
const WARE_WORDS = { heal: 'heal Health', wound: 'remove Wounds', burden: 'remove Burdens', nerve: 'regain Nerve', max: 'raise your maximum Health', gear: 'get gear', card: 'get cards', upgrade: 'upgrade cards', remove: 'remove cards from your deck', hold: 'make a card Held', attr: 'raise an attribute', follower: 'take on a follower' };
// a service the table above does not know (the data has grown): its sort is read from what it offers
function guess(V) { const t = offersOf(V), has = k => t.includes(k), wares = ((V && V.offers) || []).filter(o => o.ware).length;
  return wares >= 2 ? 'trader' : has('wound') && has('heal') ? 'healer' : has('upgrade') && has('gear') ? 'smith' : has('heal') ? 'rest' : has('upgrade') || has('card') || has('attr') ? 'trainer' : wares ? 'trader' : 'shrine'; }
function read(DATA) { let T = READ.get(DATA); if (T) return T; const F = DATA.foes || {}, V = DATA.services || {}, sortOf = {};
  for (const s of SORTS) for (const id of sorts[s]) sortOf[id] = s; for (const id of Object.keys(V)) if (!sortOf[id]) sortOf[id] = guess(V[id]);
  const kinds = {}, extra = kind => (ALSO_LORDS[kind] || []).filter(id => F[id]), role = id => (F[id] && F[id].role) || 'ordinary';
  for (const kind of Object.keys(DATA.places || {})) { const P = DATA.places[kind], near = uniq([].concat(P.gate || [], P.foes || [])).filter(id => F[id]), lords = uniq(P.wayout || []).filter(id => F[id]), all = uniq(near.concat(lords));
    // a land held by one enemy alone (the fallen hall): every fight there is against that enemy, whatever the site
    const one = all.length === 1 ? all[0] : null, bosses = lords.filter(id => role(id) === 'boss'), services = {}, at = {};
    for (const s of SORTS) services[s] = [];
    for (const l of P.locations || []) if (l.step === 'service' && V[l.service]) { const s = sortOf[l.service]; if (!services[s].includes(l.service)) services[s].push(l.service); if (!at[l.service]) at[l.service] = l; }
    for (const id of ALSO_SERVICES[kind] || []) if (V[id] && !services[sortOf[id]].includes(id)) services[sortOf[id]].push(id);
    kinds[kind] = { kind, name: P.name, family: P.family, one, fight: one ? [one] : uniq(near.filter(id => role(id) === 'ordinary').concat((ALSO_FIGHTS[kind] || []).filter(id => F[id]))),
      elite: one ? [one] : uniq(near.filter(id => role(id) === 'gatekeeper').concat((ALSO_ELITES[kind] || []).filter(id => F[id]))), lord: one ? [one] : bosses.length ? uniq(bosses.concat(extra(kind))) : lords.length ? lords : near, services, at }; }
  for (const [key, X] of Object.entries(SECOND)) { const K = kinds[key.slice(0, -2)], has = l => l.filter(id => F[id]); if (K && DATA.places[K.kind].second && has(X.fight).length) kinds[key] = Object.assign({}, K, { one: null, fight: has(X.fight), elite: has(X.elite), lord: has(X.lord) }); }   // EXPANSION 3R (added line)
  const terms = {}; for (const K of Object.values(kinds)) terms[K.family] = (DATA.terms || []).filter(t => !t.wants && (t.fits.includes('any') || t.fits.includes(K.family)));
  const guards = {}; for (const sub of Object.keys(GUARDS)) guards[sub] = GUARDS[sub].filter(id => F[id]);
  T = { kinds, sortOf, terms, guards, spare: kinds['old-road'] ? 'old-road' : Object.keys(kinds)[0] }; READ.set(DATA, T); return T; }

// ---- the world, read once: which sites lie in which land ----
const WORLDS = new WeakMap();
function world(W) { if (!W || typeof W !== 'object') return { lands: new Map(), dealt: new WeakMap() }; let X = WORLDS.get(W); if (X) return X; X = { lands: new Map(), dealt: new WeakMap() };
  for (const s of W.sites || []) { if (!s) continue; if (!X.lands.has(s.land)) X.lands.set(s.land, []); X.lands.get(s.land).push(s); }
  for (const l of X.lands.values()) l.sort((a, b) => a.id - b.id); WORLDS.set(W, X); return X; }
const own = c => { const s = (world(c.W).lands.get(c.site.land) || []).find(x => x.id === c.site.id); return s && sameSite(s, c.site) ? s : null; };   // the world's own site that this one is, or null for a copy or a site made by hand
const landOf = (W, site) => { const L = (W && W.lands) || []; return L[site.land] && (L[site.land].id == null || L[site.land].id === site.land) ? L[site.land] : L.find(l => l && l.id === site.land) || null; };
const lawOf = (DATA, kind, two) => { if (two && ((DATA.places || {})[kind] || {}).second) { const Q = DATA.places[kind].second; return { kind, name: Q.lawName, text: Q.law, short: Q.lawShort, second: true }; } const P = (DATA.places || {})[kind]; return P ? { kind, name: P.lawName || '', text: P.law || '', short: P.lawShort || P.law || '' } : null; };
// EXPANSION 3R (added lines): W.second holds the ids of the lands that are under their second law in this run (run.js, dealLaws). A kind of land whose enemies differ under it has a row of its own, <kind>-2 (SECOND)
const twoOf = (W, land) => !!(land && W && W.second && W.second.includes(land.id)), keyOf = (W, land, T) => !land || !T.kinds[land.kind] ? null : twoOf(W, land) && T.kinds[land.kind + '-2'] ? land.kind + '-2' : land.kind;
function groundOf(site) { const b = site.biome, name = typeof b === 'number' ? (api.biomes || BIOMES)[b] : b; return GROUND[name] || []; }
// everything about a site that a deal asks for
function context(W, site, DATA) { const T = read(DATA), land = landOf(W, site), kind = land && T.kinds[land.kind] ? land.kind : null, K = T.kinds[keyOf(W, land, T) || T.spare], level = Math.max(0, site.level | 0), grade = gradeOf(land);
  return { W, site, DATA, T, land, K, P: DATA.places[K.kind], seed: seedOf(site), level, grade, band: BANDS[grade], danger: Math.max(1, Math.min(3, site.danger == null ? 1 : site.danger | 0)), prize: Math.max(0, Math.min(4, site.prize | 0)), ground: groundOf(site), law: kind ? lawOf(DATA, kind, twoOf(W, land)) : null }; }
// the enemies of a list that may stand here: a late-only enemy stands only in a Deadly land, and one that is not early in none that is Quiet
const stands = (c, id) => { const E = c.DATA.foes[id]; return E.lateOnly ? c.band === 'late' : !E.notEarly || c.band !== 'early'; };
const here = (c, ids) => { const now = ids.filter(id => stands(c, id)); return now.length ? now : ids; };

// ---- settling: what chance would decide on arrival is decided now, so that it can be shown ----
// Gear is named, and "one of this place" becomes a named enemy. Cards are not named: which cards a character is offered depends on the schools
// the character has opened, so an offer of cards keeps its number and its rarities and run.js deals it. A further choice stays a choice.
function gearIds(c, o, r) { o = o || {}; const lo = o.tier ? o.tier[0] : 0, hi = o.tier ? o.tier[1] : 2, G = c.DATA.gear || {}, odds = ODDS[c.band];
  return drawN(r, Object.keys(G).filter(id => G[id].tier >= lo && G[id].tier <= hi && (!o.slot || G[id].slot === o.slot) && !G[id].wants && !G[id].unique), o.n || 2, id => Math.max(.5, odds[G[id].tier] || 0)); }
function settle(c, fx, r, foe) { const out = [];
  for (const e of fx || []) { const k = e[0], a = e[1], b = e[2];
    if (k === 'gears') out.push(a && a.ids ? e : ['gears', Object.assign({}, a, { ids: gearIds(c, a, r) })]);
    else if (k === 'fight') { const { of, ...o } = b || {}; out.push(['fight', a === 'local' ? comes(c, of, foe) : a].concat(b ? [b.win ? Object.assign(o, { win: settle(c, b.win, r, foe) }) : o] : [])); }
    else if (k === 'chance') out.push([k, a, settle(c, b, r, foe), settle(c, e[3], r, foe)]);
    else if (k === 'test') out.push([k, a, b, settle(c, e[3], r, foe), settle(c, e[4], r, foe)]);
    else if (k === 'pick') out.push([k, a.map(o => Object.assign({}, o, { fx: settle(c, o.fx, r, foe) }))].concat(b ? [b] : []));
    else out.push(e); }
  return out; }
// the first enemy that settled effects lead to, or null
const foeIn = fx => (fx || []).reduce((f, e) => f || (e[0] === 'fight' ? e[1] : e[0] === 'chance' ? foeIn(e[2]) || foeIn(e[3]) : e[0] === 'test' ? foeIn(e[3]) || foeIn(e[4]) : e[0] === 'pick' ? e[1].reduce((g, o) => g || foeIn(o.fx), null) : null), null);
// Who comes, where an event says who can (`of`: a press sergeant brings soldiers). One and the same for all options of the event that name the same, of those that stand in a land of this grade
const comes = (c, of, foe) => { const l = c.K.one ? [] : (of || []).filter(id => c.DATA.foes[id]); return l.length ? pick(draw(c.seed, 'of ' + l.join()), fresh(here(c, l), c.avoid)) : foe; };
const fights = fx => (fx || []).some(e => e[0] === 'fight' || (e[0] === 'chance' && (fights(e[2]) || fights(e[3]))) || (e[0] === 'test' && (fights(e[3]) || fights(e[4]))) || (e[0] === 'pick' && e[1].some(o => fights(o.fx))));

// ---- fights ----
// The people of a realm who are in the build, in the order they are written: the ordinary ones, the stronger ones ('elite'), or both. realm: its index in W.realms, or -1.
function people(W, realm, DATA, role) { const R = ((W || {}).realms || [])[realm], F = DATA.foes || {}, want = { fight: 'ordinary', elite: 'gatekeeper' };
  return ((R && R.people) || []).filter(id => F[id] && (role ? F[id].role === want[role] : F[id].role !== 'boss')); }
// The enemy of the realm who stands at this site in place of `foe`, the one its land dealt, or null. The draw is its own, so that the condition and the ground of the fight stay
// what they were. `pool` is what the land deals from: the draw makes up only what the land's own enemies lack of 1 in 3.
function peopleAt(c, role, pool) { const land = c.land, own = c.K.one || !land ? [] : people(c.W, c.site.realm == null ? land.realm : c.site.realm, c.DATA, role).filter(id => stands(c, id)); if (!own.length) return null;
  const has = pool.filter(id => own.includes(id)).length / (pool.length || 1), r = draw(c.seed, 'people'); return has < PEOPLE && r() < (PEOPLE - has) / (1 - has) ? pick(r, own) : null; }
// role: 'fight' an ordinary enemy of the land or of its realm, 'elite' one of its gatekeepers, 'lord' the land's lord. In a land held by one enemy all three are that enemy.
// the lord whose own seat a site is, or null: { [seat]: enemy } of the world, as far as the enemy is in the data
const seated = c => { const id = ((c.W || {}).lords || {})[c.site.id]; return id && c.DATA.foes[id] && own(c) ? id : null; };
const lordsGround = c => { const first = own(c) && world(c.W).lands.get(c.site.land).find(s => s.kind === 'lord'); return first && first.id !== c.site.id ? context(c.W, first, c.DATA) : c; };   // every stronghold of a land is its one lord's
// The proper name of the lord who holds this seat: a boss has one (`called`), or several where more than one man of the kind may be met in a run.
const calledOf = (c, E) => (E.called || []).length ? pick(draw(lordsGround(c).seed, 'called'), E.called) : null;
function lordOf(c) { const at = lordsGround(c);
  const his = seated(at); if (his) return his; const bound = Object.values((c.W || {}).lords || {}), free = at.K.lord.filter(id => !bound.includes(id));   // a lord with a seat of its own is dealt to no other
  return pick(draw(at.seed, 'lord'), here(at, free.length ? free : at.K.lord)); }
// ---- EXPANSION 3R begin: the enemies of stage 1 are met less and less the stronger enemies have grown ----
// `grown`, the last argument of deal() and raiders(), is how many levels all enemies had grown when the player learnt what the site holds (run.js, grownAt). Without it a site is dealt as the data alone says.
// From level FADE.from on, an ordinary or stronger enemy of stage 1 gives its place to one of stage 2 or 3, ever more often up to level FADE.full, where only 1 in 10 keeps it. The site draws one number for
// this, once, so its enemy changes at most once and always to the same. Who comes is an enemy of the land's own lists (ALSO_FIGHTS, ALSO_ELITES) or of its realm: an enemy written there with a stage of 2 or 3
// takes part of itself. Where a land has fewer than LATE.fill of them, LATE lends it others. From level LATE.gate on, a stronger enemy of stage 2 may also stand at an ordinary fight.
// LATE.guard: who holds a crossing then. LATE.folk: who joins the people of a trouble (troubles.js) once those of stage 1 are fewer.
const FADE = { from: 3, full: 9, most: .9 }, stageOf = (F, id) => [].concat((F[id] || {}).stage)[0] || 1;
const LATE = { fill: 7, gate: 9, share: .4, folk: { war: ['fletcher', 'siege-wright'], fever: ['sineater', 'ratking'], harvest: ['kinsman', 'taxfarmer', 'knifeman'], fair: ['pitfighter', 'duellist'] }, guard: { bridge: ['taxfarmer', 'halberdiers', 'sergeant', 'men-at-arms'], ferry: ['lampreys', 'reavers', 'knifeman', 'taxfarmer'], ford: ['fenlights', 'knifeman', 'lampreys', 'kinsman'], pass: ['sergeant', 'men-at-arms', 'crossbowmen', 'halberdiers'] },
  fight: { 'market-town': ['canonsman', 'plaguecart', 'sineater', 'kinsman', 'summoner', 'fletcher'], 'pilgrim-road': ['cult-acolytes', 'madhermit', 'plaguecart'], 'old-road': ['knifeman', 'changeling', 'crossbowmen'], 'standing-stones': ['wychelm', 'kinsman'], heath: ['changeling', 'fletcher', 'fenlights', 'summoner', 'crossbowmen'],
    ferry: ['knifeman', 'ratking', 'crossbowmen', 'changeling'], garrison: ['kinsman', 'knifeman', 'canonsman', 'plaguecart'], battlefield: ['kinsman', 'ratking', 'madhermit', 'knifeman'], mine: ['cult-acolytes'], 'ice-road': ['kinsman', 'fletcher', 'summoner', 'sineater'], catacomb: ['summoner'] } };
const fadeAt = lvl => FADE.most * Math.max(0, Math.min(1, (lvl - FADE.from) / (FADE.full - FADE.from)));
// the enemies of stage 2 and 3 who may take such a place, each once
function strongAt(c, role, lvl) { const F = c.DATA.foes, K = c.K, of = c.land ? people(c.W, c.site.realm == null ? c.land.realm : c.site.realm, c.DATA, role === 'guard' ? 'fight' : role) : [], fit = ids => uniq(ids).filter(id => F[id] && stageOf(F, id) > 1 && !F[id].lateOnly && (stands(c, id) || lvl >= 6));
  if (role === 'guard') return fit(LATE.guard[CROSSING_NAME[c.site.sub] ? c.site.sub : 'bridge']); if (role === 'elite') return fit(K.elite.concat(of)); const l = fit(K.fight.concat(of)); for (const id of fit(LATE.fight[K.kind] || [])) if (l.length < LATE.fill && !l.includes(id)) l.push(id); return l; }
function lateFoe(c, role, foe, lvl) { const F = c.DATA.foes; if (c.grown == null || c.K.one || !F[foe] || stageOf(F, foe) > 1 || F[foe].role === 'boss') return foe; if (hash(c.seed, 'late ' + role) / 4294967296 >= fadeAt(lvl)) return foe;
  // the land lays its enemies in a row of its own, and its sites go along that row one after the other, so that the same enemy does not stand at two of them while others have not been met
  const l = strongAt(c, role, lvl), g = role === 'fight' && lvl >= LATE.gate ? c.K.elite.filter(id => stageOf(F, id) === 2 && !l.includes(id)) : [], seat = c.site.land == null ? 0 : c.site.land, at = (id, w) => Math.pow((hash(seat * 7919 + ((c.W || {}).seed | 0), id) + 1) / 4294967297, 1 / w);
  const row = l.map(id => [at(id, c.K.fight.includes(id) || c.K.elite.includes(id) ? 1 : .6), id]).concat(g.map(id => [at(id, LATE.share), id])).sort((a, b) => b[0] - a[0]), mine = (world(c.W).lands.get(c.site.land) || []).filter(s => s.kind === c.site.kind), i = mine.findIndex(s => s.id === c.site.id); return row.length ? row[(i < 0 ? c.seed : i) % row.length][1] : foe; }
// a list of enemies one of whom is about to be drawn (who attacks a camp, whom an errand names, who takes an emptied site), as it is at a level: enemies of stage 1 leave it one after the other, and the land's stronger ones join.
// `only`: a list of those who join instead (or true: nobody does)
function thin(W, site, DATA, ids, grown, only) { if (grown == null) return ids; const c = context(W, site, DATA), F = DATA.foes, lvl = c.level + grown, f = fadeAt(lvl); if (!f || c.K.one) return ids; const left = ids.filter(id => stageOf(F, id) > 1 || hash(c.seed, 'thin ' + id) / 4294967296 >= f), l = only ? (left.length < ids.length && only.length ? uniq(left.concat(only.filter(id => F[id]))) : left) : uniq(left.concat(strongAt(c, 'fight', lvl))); return l.length ? l : ids; }
// ---- EXPANSION 3R end ----
// ==== EXPANSION 4R begin: new faces ====
// `avoid`, the last argument of deal(), is whom the player met or saw standing somewhere lately (run.js, facesAt). An enemy among them gives its place to another of the same land and of the same rank whom the
// player has not seen lately; where there is none, to one of those longest not seen. The condition, the ground, and the pay of the fight stay what they were. Without `avoid` a site is dealt as the data alone says.
const fresh = (ids, avoid) => { if (!avoid || !avoid.length || ids.length < 2) return ids; const q = ids.filter(id => !avoid.includes(id)); return q.length ? q : ids.slice().sort((a, b) => avoid.lastIndexOf(a) - avoid.lastIndexOf(b)).slice(0, Math.ceil(ids.length / 4)); };
function newFace(c, role, foe, lvl) { const F = c.DATA.foes, A = c.avoid; if (!A || !A.includes(foe) || c.K.one || !F[foe] || F[foe].role === 'boss') return foe; const K = c.K, late = lvl >= FADE.from, rank = F[foe].role || 'ordinary', only = stageOf(F, foe) > 1 && hash(c.seed, 'late ' + role) / 4294967296 < fadeAt(lvl);
  const own = c.land ? people(c.W, c.site.realm == null ? c.land.realm : c.site.realm, c.DATA, role).filter(id => stands(c, id)) : [], fit = ids => uniq(ids).filter(id => F[id] && (F[id].role || 'ordinary') === rank && !(only && stageOf(F, id) < 2));
  let l = fit(here(c, role === 'elite' ? K.elite : K.fight).concat(own, late ? strongAt(c, role, lvl) : [])); if (late && role === 'fight' && !l.some(id => !A.includes(id))) l = fit(l.concat((LATE.fight[K.kind] || []).filter(id => F[id] && !F[id].lateOnly))); return l.length ? pick(draw(c.seed, 'face'), fresh(l, A)) : foe; }
// ==== EXPANSION 4R end ====
function fight(c, role) { const K = c.K, F = c.DATA.foes, r = draw(c.seed, role), P = c.P; let pool = role === 'lord' ? K.lord : role === 'elite' ? K.elite : K.fight, up = role !== 'fight' && !K.one ? 1 : 0;
  if (!pool.length) { pool = role === 'elite' ? K.fight : K.elite.length ? K.elite : K.lord; if (role === 'elite') up = 2; }   // a kind with no enemy of the role: one of its others, and for an elite 2 levels stronger
  let foe = role === 'lord' ? lordOf(c) : pick(r, here(c, pool)); const his = role === 'lord' ? null : peopleAt(c, role, here(c, pool)); if (his) { foe = his; if (up) up = 1; }
  if (role !== 'lord') foe = lateFoe(c, role, foe, c.level + up + c.grown);   // EXPANSION 3R (added line)
  if (role !== 'lord') foe = newFace(c, role, foe, c.level + up + (c.grown || 0));   // EXPANSION 4R (added line)
  const E = F[foe], odds = (TERM_ODDS[role] || [])[c.danger] || 0, terms = K.one ? [] : c.T.terms[K.family] || [];
  const term = terms.length && r() < odds ? pick(r, terms) : null, grounds = role === 'lord' ? [P.wayoutAt] : role === 'elite' ? [P.gateAt] : (P.fightsAt || []).length ? P.fightsAt : [P.gateAt];
  const holds = role === 'lord' ? `A fight against ${E.name}, the lord of this land.${up ? ` The lord is ${plural(up, 'level')} above the others.` : ''}` : role === 'elite' && up ? `A fight against ${E.name}, a stronger enemy of this land. The enemy is ${plural(up, 'level')} above the others. A win pays more coin and offers better cards.` : `A fight against ${E.name}.`;
  const called = role === 'lord' ? calledOf(c, E) : null;
  return { title: called || E.name, called, holds: holds + (term ? ` A condition lies on this fight: ${term.name}.` : ''), where: pick(r, grounds.filter(Boolean)) || null, line: role === 'lord' ? E.line || null : null, who: E.fig || null,
    foe, level: c.level + up, up, role: role === 'lord' ? 'boss' : role, term: term ? term.id : null, pays: pays(role, c.prize, c.grade), trophy: E.trophy && (c.DATA.cards || {})[E.trophy] ? E.trophy : null }; }

// Who may attack a camp at this site: the ordinary enemies of the land and the realm's own people. In a land held by one enemy, that enemy.
function raiders(W, site, DATA, grown) { const l = campers(W, site, DATA); return grown == null ? l : thin(W, site, DATA, l, grown, true); }   // EXPANSION 3R (added line)
function campers(W, site, DATA) { const c = context(W, site, DATA), K = c.K; if (K.one) return [K.one]; const pool = here(c, K.fight.length ? K.fight : K.elite), own = c.land ? people(W, c.land.realm, DATA, 'fight').filter(id => stands(c, id)) : []; return uniq(pool.concat(own)); }

// ---- events ----
// the events that may occur at this site, each with how likely it is. group: 'door', 'unknown', or null for both
function eventPool(c, group, anywhere) { const town = c.site.kind === 'town', fam = c.K.family, out = [];
  for (const e of c.DATA.events || []) { if (e.wants || !e.options || !e.options.length || (group && e.group !== group)) continue; const fits = e.fits || ['any'], d = e.depth;
    if (anywhere < 1 && !(d === 'any' || !d || d === c.band || (c.band === 'late' && d === 'mid'))) continue;
    if (e.kinds && !e.kinds.includes(c.K.kind)) continue;   // EXPANSION 4c (added line): an event for some kinds of land only
    const w = anywhere > 1 ? 1 : town ? (fits.includes('town') || (SETTLED.includes(fam) && fits.includes(fam)) ? 2 : fits.includes('any') && !OUTBACK.includes(e.id) ? 1 : 0)
      : fits.includes(fam) ? 2 : fits.includes('any') || c.ground.some(f => fits.includes(f)) ? 1 : 0;
    if (w) out.push({ e, w: w * (TIER_W[e.tier || 0] || 1) }); }
  return out; }
// Which one option a door holds. An option that does nothing is never dealt. The dealer does not know the character, so an option anybody can
// take is likeliest, then one with a price, then one that asks for an attribute or a Burden. One that asks for a trait or a follower is rare.
// A door whose option the character cannot take yet stays where it is on the map, and can be come back to.
function optionOf(e, r) { const w = o => { if (!(o.fx || []).some(x => x[0] !== 'say')) return 0; const n = o.need || {};
    return (n.trait || n.notTrait || n.follower ? .3 : n.attr || n.burden || n.card || n.room || n.gear ? 1.5 : n.coin != null || n.body != null || n.nerve != null ? 2.5 : 3) * (o.foul ? .5 : 1); };
  const can = e.options.map((o, i) => i).filter(i => w(e.options[i]) > 0); return can.length ? weighted(r, can, i => w(e.options[i])) : 0; }
// the event of one site: { id, opt } or null. `used` holds the events already dealt in the land.
function eventAt(c, used) { const town = c.site.kind === 'town', r = draw(c.seed, 'event'), sub = town ? null : c.site.sub === 'door' || c.site.sub === 'choice' ? c.site.sub : r() < .5 ? 'door' : 'choice';
  if (town && r() >= (TOWN_EVENT[townSize(c)] || 0)) return null; const group = town ? null : sub === 'door' ? 'door' : 'unknown';
  let pool = eventPool(c, group, 0); if (!pool.length) pool = eventPool(c, group, 1); if (!pool.length) pool = eventPool(c, group, 2); if (!pool.length) return null;
  const fresh = pool.filter(x => !used.has(x.e.id)), e = weighted(r, fresh.length ? fresh : pool, x => x.w).e; used.add(e.id);
  return { id: e.id, opt: e.group === 'door' ? optionOf(e, draw(c.seed, 'door')) : null, sub: town ? null : sub }; }
// The events of a whole land, dealt in the order of the sites' ids. A site that is not in the world's own list (a copy, a site made by hand) is dealt alone.
const sameSite = (a, b) => a === b || (a.id === b.id && a.seed === b.seed && a.kind === b.kind && a.sub === b.sub && a.land === b.land && a.level === b.level && a.biome === b.biome);
function eventOf(c) { const X = world(c.W), mine = X.lands.get(c.site.land) || []; if (!own(c)) return eventAt(c, new Set());
  let byData = X.dealt.get(c.DATA); if (!byData) X.dealt.set(c.DATA, byData = new Map()); let dealt = byData.get(c.site.land);
  if (!dealt) { dealt = new Map(); const used = new Set(); for (const s of mine) if (s.kind === 'event' || s.kind === 'town') dealt.set(s.id, eventAt(context(c.W, s, c.DATA), used)); byData.set(c.site.land, dealt); }
  return dealt.get(c.site.id) || null; }
// what an event adds to a result: the event, the enemy its fights mean, and for a door its one option, settled
function eventParts(c, got) { const e = c.DATA.events.find(x => x.id === got.id), r = draw(c.seed, 'settle'), foe = newFace(c, 'fight', lateFoe(c, 'fight', pick(draw(c.seed, 'local'), here(c, c.K.fight.length ? c.K.fight : c.K.elite.length ? c.K.elite : c.K.lord)), c.level + c.grown), c.level + (c.grown || 0));
  const any = e.options.some(o => fights(o.fx)), base = { event: e.id, eventName: e.name, line: e.line || null, who: e.who || null, foe: any ? foe : null };
  if (got.opt == null) { const options = e.options.map(o => Object.assign({}, o, { fx: settle(c, o.fx, r, foe) })); return Object.assign(base, { foe: options.reduce((f, o) => f || foeIn(o.fx), null), option: null, options }); }
  const o = e.options[got.opt], fx = settle(c, o.fx, r, foe); return Object.assign(base, { foe: foeIn(fx), option: got.opt, label: o.label || null, hint: o.hint || null, need: o.need || null, door: Object.assign({ id: e.id, opt: got.opt, fx }, o.foul ? { foul: true } : null) }); }

// ---- services and towns ----
// one service of a sort for this land: one of the land's own, or the common one of the sort
function serviceOf(c, sort, where, r) { const open = where === 'site' || where === 'village', mine = (c.K.services[sort] || []).filter(id => open || IN_TOWN.includes(id) || id === COMMON[sort]), common = sort === 'trader' && open ? ROAD_TRADER : COMMON[sort], V = c.DATA.services;
  return mine.length && r() < OWN[where] ? pick(r, mine) : V[common] ? common : mine.length ? pick(r, mine) : V[COMMON[sort]] ? COMMON[sort] : Object.keys(V).find(x => c.T.sortOf[x] === sort) || null; }
// A service as it stands here. A site of its own takes the name the land's kind gives the service (The Shepherd’s Fold), where the kind lists
// it. Otherwise, and in every town, it goes by one of its NAMES (The Hayloft). `holds` says in one sentence what can be had there.
function shop(c, id, sort, town) { const V = c.DATA.services[id]; if (!V) return null; const l = c.K.at[id], t = offersOf(V), can = Object.keys(WARE_WORDS).filter(k => t.includes(k)).map(k => WARE_WORDS[k]);
  return { id, sort, name: (!town && l && l.name) || pick(draw(c.seed, 'name ' + id), NAMES[id] || [V.name]) || V.name, line: V.line || null, who: (l && l.who) || V.who || null, holds: can.length ? `Here you can ${list(can)}.` : '' }; }
const townSize = c => TOWN_NAME[c.site.sub] ? c.site.sub : 'village';
// A village holds 1 or 2 services, and the first is a place to rest or a healer. A town holds 2 or 3, a place to rest among them. A city holds 4:
// a place to rest, a healer, a trader, and a smith, a trainer, or a shrine. No town holds two services of one sort.
function townSorts(c, size, r) { const more = (from, n) => drawN(r, from, n, s => TOWN_EXTRA[s] * (c.K.services[s].length ? 1.5 : 1));
  if (size === 'city') return ['rest', 'healer', 'trader'].concat(more(['smith', 'trainer', 'shrine'], 1));
  if (size === 'town') return ['rest'].concat(more(['healer', 'trader', 'smith', 'shrine', 'trainer'], r() < .5 ? 1 : 2));
  const first = r() < .65 ? 'rest' : 'healer'; return [first].concat(r() < .5 ? more(SORTS.filter(s => s !== first), 1) : []); }

// ---- a cache, a crossing ----
function cache(c) { const r = draw(c.seed, 'cache'), G = PRIZE[c.prize], tier = G.tier.slice(), what = weighted(r, ['coin', 'gear', 'card'], k => CACHE_ODDS[c.prize][k]);
  if (what === 'gear') { const ids = gearIds(c, { n: 1, tier }, r), g = ids.length && c.DATA.gear[ids[0]];
    if (g) return { title: 'A cache of gear', holds: `A cache with 1 piece of gear: ${g.name} (${RARITY[g.tier]}).`, cache: { what, tier, ids, fx: [['gears', { n: 1, tier, ids, title: 'A cache of gear' }]] } }; }
  if (what === 'card') return { title: 'A cache of cards', holds: `A cache of cards. You are offered 3 cards (${span(tier)}) and may add 1 of them to your deck.`, cache: { what, tier, n: 3, fx: [['cards', { n: 3, tier, title: 'A cache of cards' }]] } };
  const coin = Math.round(.85 * (G.coin + 3 * c.level)) + Math.floor(r() * 5); return { title: 'A cache of coin', holds: `A cache of ${coin} coin.`, cache: { what: 'coin', coin, fx: [['coin', coin]] } }; }
// A bridge, a ferry, and a pass ask a toll, and whoever takes the toll can be fought. A ford has nobody to pay: what waits there is fought.
function crossing(c) { const sub = CROSSING_NAME[c.site.sub] ? c.site.sub : 'bridge', r = draw(c.seed, 'crossing'), K = c.K, pool = K.one ? [K.one] : c.T.guards[sub].length ? c.T.guards[sub] : K.elite.length ? K.elite : K.fight;
  const foe = lateFoe(c, 'guard', pick(r, here(c, pool)), c.level + c.grown), E = c.DATA.foes[foe], toll = K.one || sub === 'ford' ? null : { coin: TOLL.base + TOLL.level * c.level + TOLL.danger * c.danger };
  return { sub, title: c.site.name || CROSSING_NAME[sub], holds: toll ? `You pay a toll of ${toll.coin} coin to cross, or you fight ${E.name}.` : `Nobody takes a toll here. You fight ${E.name} to cross.`, who: E.fig || null,
    foe, level: c.level, up: 0, role: 'guard', term: null, pays: pays('guard', c.prize, c.grade), trophy: E.trophy && (c.DATA.cards || {})[E.trophy] ? E.trophy : null, toll }; }

// ---- the deal ----
// Every result: { site, kind, sub, title, holds, law, level } and what its kind adds.
//   fight, elite, lord  foe, level (the enemy's level before what the player has done is added), up (levels above site.level), role ('fight', 'elite', 'boss'),
//                       term (id in DATA.terms or null), pays { ctx, coin: [base, for each level], cards, gear, trophy }, trophy (card id), where, who
//   event               event (id), eventName, line, who, foe (who "one of this place" is, if the event can come to a fight), and
//                       sub 'choice': options (every option of the event, its effects settled)
//                       sub 'door':   option (its index), label, hint (what the option does, which is also `holds`), need (what it asks of
//                                     the character, or null), door { id, opt, fx, foul } as run.js keeps a door
//   service             services [id], sorts [sort], shops [{ id, sort, name, line, who, holds }]
//   town                services, sorts, shops as above, and an event's parts if one is met there (event is null if none)
//   cache               cache { what: 'coin' | 'gear' | 'card', fx, and coin, or tier and ids, or tier and n }
//   crossing            toll { coin } or null, foe, level, role 'guard', pays, trophy
function deal(W, site, DATA, grown, avoid) { const c = Object.assign(context(W, site, DATA), { grown, avoid }), out = { site: site.id == null ? null : site.id, kind: site.kind, sub: site.sub == null ? null : site.sub, title: site.name || null, holds: '', law: c.law, level: c.level }, k = site.kind;
  const add = o => { for (const x in o) if (x !== 'title' || !out.title) out[x] = o[x]; return out; };
  if (k === 'fight' || k === 'elite' || k === 'lord') return add(fight(c, k));
  if (k === 'event') { const got = eventOf(c); if (!got) return add({ title: 'Nobody is here', holds: 'Nobody is here, and nothing happens.', event: null, option: null, foe: null }); const p = eventParts(c, got), e = c.DATA.events.find(x => x.id === got.id);
    out.sub = got.sub; return add(Object.assign({ title: e.name, holds: p.hint || e.hint || '' }, p)); }
  if (k === 'service') { const r = draw(c.seed, 'service'), sort = SORTS.includes(site.sub) ? site.sub : weighted(r, SORTS, s => c.K.services[s].length ? 3 : 1), id = serviceOf(c, sort, 'site', r), s = shop(c, id, sort);
    out.sub = sort; if (!s) return add({ title: 'Nobody is here', holds: 'Nobody is here, and nothing happens.', services: [], sorts: [], shops: [] }); return add({ title: s.name, holds: s.holds, line: s.line, who: s.who, services: [id], sorts: [sort], shops: [s] }); }
  if (k === 'town') { const size = townSize(c), r = draw(c.seed, 'town'), shops = townSorts(c, size, r).map(s => shop(c, serviceOf(c, s, size, r), s, true)).filter(Boolean), got = eventOf(c);
    out.sub = size; add({ title: TOWN_NAME[size], holds: `${TOWN_NAME[size]} with ${plural(shops.length, 'service')}: ${list(shops.map(s => `${s.name} (${SORT_WORDS[s.sort][0]})`))}.`, services: shops.map(s => s.id), sorts: shops.map(s => s.sort), shops });
    return add(got ? eventParts(c, got) : { event: null, option: null, foe: null }); }
  if (k === 'cache') return add(cache(c));
  if (k === 'crossing') { const x = crossing(c); out.sub = x.sub; delete x.sub; return add(x); }
  if (k === 'start') return add({ title: 'Where you set out', holds: 'Your run begins here.' });
  return add({ title: 'A place on the map', holds: '' }); }

function law(W, site, DATA) { return context(W, site, DATA).law; }

// What is typical of a land, in plain words. `land` is a land of W.lands or its id. It returns
//   { land, name, kind, kindName, grade (1 to 3), gradeName, line, law, foes, elites, lord, services, towns, lines: [{ k, text }], text }
// foes, elites: the enemies of the kind. lord: the enemy at the land's stronghold, or null. services: how many sites of the land hold each
// sort. towns: how many towns of each size. `lines` are sentences for the panel, one thing each: kind, grade, law, foes, elites, people (of its realm), lord, services,
// missing, towns. What the land holds is counted from its sites as they are, so the run decides which lines the player is shown.
function summary(W, land, DATA) { const T = read(DATA); if (typeof land !== 'object' || !land) land = landOf(W, { land }) || { id: land, kind: null, name: null };
  const K = T.kinds[keyOf(W, land, T) || T.spare], P = DATA.places[K.kind], F = DATA.foes, L = lawOf(DATA, K.kind, twoOf(W, land)), mine = world(W).lands.get(land.id) || [], names = ids => ids.map(id => F[id].name);
  const services = {}, towns = { village: 0, town: 0, city: 0 }; let lord = null; for (const s of SORTS) services[s] = 0;
  for (const s of mine) { if (s.kind === 'service' || s.kind === 'town') { const d = deal(W, s, DATA); for (const x of d.sorts) services[x]++; if (s.kind === 'town') towns[d.sub]++; } else if (s.kind === 'lord' && !lord) lord = deal(W, s, DATA).foe; }
  const grade = gradeOf(land), lines = [], say = (k, text) => lines.push({ k, text }), found = SORTS.filter(s => services[s]), missing = ['healer', 'rest', 'trader'].filter(s => !services[s]), sized = ['city', 'town', 'village'].filter(z => towns[z]);
  say('kind', `${land.name || 'This'} is a land of the kind ${P.name}.`);
  say('grade', GRADE_TEXT[grade]);
  say('law', `The law of this land is ${L.name}.\n${L.short}`);   // the short form is written in lines (WORDING.md)
  if (K.one) say('foes', `Every fight in this land is against ${F[K.one].name}.`);
  else { if (K.fight.length) say('foes', `The enemies of this land are ${list(names(K.fight))}.`);
    if (K.elite.length) say('elites', `${K.elite.length === 1 ? 'The stronger enemy of this land is' : 'The stronger enemies of this land are'} ${list(names(K.elite))}. A stronger enemy is 1 level above the others. A win against a stronger enemy pays more coin and offers better cards.`); }
  const his = K.one ? [] : people(W, land.realm, DATA); if (his.length) say('people', `About 1 fight in 3 in this realm is against its own people: ${list(names(his))}.`);
  say('lord', lord ? `The lord of this land is ${F[lord].name}.` : 'This land has no lord.');
  if (found.length) say('services', `In this land you can find ${list(found.map(s => services[s] === 1 ? SORT_WORDS[s][0] : `${services[s]} ${SORT_WORDS[s][1]}`))}.`);
  if (missing.length) say('missing', `This land has ${list(missing.map(s => 'no ' + SORT_WORDS[s][0].replace(/^an? /, '')))}.`);
  if (sized.length) say('towns', `This land has ${list(sized.map(z => plural(towns[z], z === 'city' ? 'city' : z, z === 'city' ? 'cities' : z + 's')))}.`);
  return { land: land.id == null ? null : land.id, name: land.name || null, kind: K.kind, kindName: P.name, grade, gradeName: GRADES[grade], line: P.line || null, law: L, foes: K.fight.slice(), elites: K.one ? [] : K.elite.slice(), lord, services, towns, lines, text: lines.map(l => l.text).join(' ') }; }

// What the data gives one kind of land: { kind, name, family, one, fight, elite, lord, services: { sort: [ids] } }. For the generator, the checks, and the panel.
function kind(DATA, id) { const T0 = read(DATA), K = T0.kinds[id] || T0.kinds[String(id).replace(/-2$/, '')]; if (!K) return null; const services = {}; for (const s of SORTS) services[s] = K.services[s].slice();
  return { kind: K.kind, name: K.name, family: K.family, one: K.one, fight: K.fight.slice(), elite: K.elite.slice(), lord: K.lord.slice(), services }; }
// The events that may be dealt to a site, with how likely each is: [{ id, w }]. group: 'door', 'unknown', or nothing for both.
function events(W, site, DATA, group) { return eventPool(context(W, site, DATA), group || null, 0).map(x => ({ id: x.e.id, w: x.w })); }

const api = { deal, law, summary, raiders, thin, fresh, FADE, LATE, gradeOf, sorts, SORTS, COMMON, sortOf: (DATA, id) => read(DATA).sortOf[id] || null, offersOf, kind, people, events, pays, biomes: BIOMES, RARITY, GRADES, GRADE_TEXT, PRIZE, CACHE_ODDS, TERM_ODDS, PEOPLE, TOLL, GUARDS, OWN, IN_TOWN, TOWN_EVENT, GROUND, OUTBACK, NAMES, ALSO_SERVICES, ALSO_FIGHTS, ALSO_ELITES, ALSO_LORDS };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Land = api;
})(typeof self !== 'undefined' ? self : this);
