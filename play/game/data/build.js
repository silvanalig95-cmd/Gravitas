// Assembles the first build's data from the catalogues into one file the game loads: game.js.
// Run: node play/game/data/build.js   (prints what went in, what was left out and why; exits 1 if a reference is broken)
'use strict';
const fs = require('fs'), path = require('path');
const C = require('../../../design/cards/cards.js'), FO = require('../../../design/cards/foes.js'), SH = require('./sheet.js'), PL = require('./places.js').PLACES, EV = require('./events.js');
require('./x3b.js').add({ SH, EV });   // EXPANSION 3B (added line): the gear, followers and events of The Unburied

// ---- what the first build holds ----
// personal names a player may give a character (design/world/character-names.json); none if the file is missing
let GIVEN = {}; try { GIVEN = require('../../../design/world/character-names.json'); } catch (e) { GIVEN = {}; }
const HEROES = ['sworn', 'sellsword', 'penitent', 'huntsman', 'executioner', 'crone', 'sergeant', 'deserter'];
const OWN = { sworn: { trait: 'oathbound' }, sellsword: { trait: 'for-hire', make: { name: 'For Hire', kind: 'calling', line: 'Loyal while the purse is heavy.', text: 'Adds **Earn It** to your deck' } },
  penitent: { gear: 'penitents-scourge', make: { name: 'Penitent’s Scourge', slot: 'hand', tier: 1, price: 20, line: 'Knotted by its owner, for its owner.', text: 'Adds **The Scourge** to your deck' } },
  huntsman: { deck: d => d.filter((id, i) => i > 0).concat('f-hound') /* THE PAIRS: his hound is a card of the deck he begins with, in the place of one Strike, and no follower */ }, executioner: { trait: 'the-hood', make: { name: 'The Hood', kind: 'calling', line: 'Nobody has ever asked him to take it off.', text: 'Adds **The Hood** to your deck' } }, crone: { trait: 'the-sight', make: { name: 'The Sight', kind: 'calling', line: 'She has watched this before, from further off.', text: 'Adds **I Saw This** to your deck' } },
  sergeant: { trait: 'drilled', make: { name: 'Drilled', kind: 'calling', line: 'Twenty years of the same six orders.', text: 'Adds **The Front Rank** to your deck' } }, deserter: { trait: 'scarred', make: { name: 'Scarred', kind: 'calling', line: 'This? This is not the worst one.', text: 'Adds **Seen Worse** to your deck' } } };
// the ninth starting character: the Bounds-Walker, with the school of Stance (the first playtest of design/cards/next)
HEROES.push('boundswalker'); OWN.boundswalker = { gear: 'marking-staff', make: { name: 'Marking Staff', slot: 'hand', tier: 1, price: 20, line: 'A notch for every parish he has walked.', text: 'Adds **The Marking Staff** to your deck' } };
// the tenth: The Stone-Keeper, with The Stone Rite (design/cards/stone-rite.js)
HEROES.push('stonekeeper'); OWN.stonekeeper = { gear: 'flint-knife', make: { name: 'Flint Knife', slot: 'hand', tier: 1, price: 20, line: 'Knapped, not forged. It has been sharpened away to half its length.', text: 'Adds **The Flint Knife** to your deck' } };
// ==== EXPANSION 3C begin ====
HEROES.push('drover'); OWN.drover = { trait: 'the-same-road', make: { name: 'The Same Road', kind: 'calling', line: 'He has walked it for longer than he can explain.', text: 'Adds **The Same Herd** to your deck' } };   // The Drover, with The Stone Rite and The Company (design/cards/expansion-3c.js)
// ==== EXPANSION 3C end ====
// EXPANSION 3B: the eleventh, The Relic-Carver (design/cards/expansion-3b.js)
HEROES.push('reliccarver'); OWN.reliccarver = { gear: 'the-bone-box', make: { name: 'The Bone Box', slot: 'pack', tier: 1, price: 20, line: 'Knives, wax, and nine sheep bones.', text: 'Adds **One More Finger** to your deck' } };
// ==== EXPANSION 5c begin ====
HEROES.push('tallyman'); OWN.tallyman = { gear: 'kb-old-mans-bones', make: { name: 'The Old Man’s Bones', slot: 'pack', tier: 1, price: 20, line: 'Four knucklebones, brown with use.', text: 'Adds **Out of the Bag** to your deck' } };   // The Tallyman, with The Bones (design/cards/the-bones.js)
// ==== EXPANSION 5c end ====
// ==== WOLFSKIN begin ====
HEROES.push('wolfcoat'); OWN.wolfcoat = { gear: 'the-wolf-belt', make: { name: 'The Wolf Belt', slot: 'pack', tier: 1, price: 20, line: 'A hand’s breadth of grey hide. Its owner keeps it rolled up, with a stone on top.', text: 'Adds **The Belt, Done Up** to your deck' } };   // The Wolfcoat, with The Wolfskin (design/cards/wolfskin.js)
// ==== WOLFSKIN end ====
// ==== EXPANSION 5b begin ====
HEROES.push('stillmaid'); OWN.stillmaid = { gear: 'the-silver-spoon', make: { name: 'The Silver Spoon', slot: 'pack', tier: 1, price: 20, line: 'The only thing out of that house which did not melt.', text: 'Adds **The Silver Spoon** to your deck' } };   // The Alchemist, with The Alembic (design/cards/still-room.js)
// ==== EXPANSION 5b end ====
const SCHOOLS = [...new Set(HEROES.flatMap(h => C.ORIGINS[h].schools))];
const notes = [], broken = [];

// ---- the world's side first, so that every card it names can be brought in ----
const gear = JSON.parse(JSON.stringify(SH.GEAR)), followers = JSON.parse(JSON.stringify(SH.FOLLOWERS)), traits = JSON.parse(JSON.stringify(SH.TRAITS)), services = JSON.parse(JSON.stringify(SH.SERVICES));
const heroes = {};
for (const h of HEROES) { const o = C.ORIGINS[h], own = OWN[h]; const H = heroes[h] = { name: o.name, fig: o.fig, line: o.line, hard: o.bad, body: o.body, coin: o.coin, attr: o.attr, schools: o.schools, deck: o.deck.filter(id => id !== o.own), gear: [], traits: [], followers: [], names: (GIVEN[h] || []).slice() };
  if (own.trait) { traits[own.trait] = Object.assign({ id: own.trait }, own.make, traits[own.trait], { card: o.own }); H.traits.push(own.trait); }
  if (own.gear) { gear[own.gear] = Object.assign({ id: own.gear }, own.make, { card: o.own }); H.gear.push(own.gear); }
  if (own.follower) { if (!followers[own.follower]) broken.push(`${h}: no follower "${own.follower}".`); H.followers.push(own.follower); } if (own.deck) H.deck = own.deck(H.deck); }
// ==== THE PAIRS begin: a character for every other pair of schools, for the Gauntlet only (design/characters), and what every character may begin with: one thing of a list, drawn when the run begins ====
for (const h of HEROES) if (C.ORIGINS[h].stand) heroes[h].stand = C.ORIGINS[h].stand;   // EXPANSION 5b (added line): a painted stand-in, until the character's own picture is painted
const PC = require('../../../design/characters/characters.js'), pairs = PC.pairs(SCHOOLS); for (const h of HEROES) { heroes[h].items = (PC.ITEMS[h] || []).slice(); heroes[h].wolf = PC.WOLF_OF[h]; }
const MARKS = require('../../../design/characters/hallmarks.js');
for (const id in pairs) { const k = Object.keys(C.ORIGINS).find(h => heroes[h] && pairs[id].schools.some(s => heroes[h].schools.includes(s))); pairs[id].fig = k ? heroes[k].fig : 'warden'; }   // only where no painting can be loaded
// ==== THE PAIRS end ====
const places = {};
for (const [id, p] of Object.entries(PL)) { const sv = SH.PLACE_SERVICES[id] || {}; places[id] = Object.assign({}, p, { locations: p.locations.map(l => Object.assign({}, l, l.step === 'service' ? { service: sv[l.name] || null } : null)) });
  for (const l of places[id].locations) if (l.step === 'service' && !services[l.service]) notes.push(`${id}: "${l.name}" has no service yet; it opens as an unknown.`); }
const events = EV.EVENTS.filter(e => !e.wants), terms = (EV.TERMS || []).filter(t => !t.wants);
if (events.length < EV.EVENTS.length) notes.push(`${EV.EVENTS.length - events.length} events wait on rules and are left out.`);

// every id the world's effects name
const named = { card: new Set(), gear: new Set(), follower: new Set(), trait: new Set(), fight: new Set() };
(function walk(fx) { for (const e of fx || []) { if (!Array.isArray(e)) continue; const [k, a, b, c, d] = e;
    if (k === 'card' || k === 'burden') named.card.add(a); else if (k === 'mend' && a !== 'any') named.card.add(a); else if (k === 'gear') named.gear.add(a); else if (k === 'follower') named.follower.add(a); else if (k === 'trait' || k === 'untrait') named.trait.add(a);
    else if (k === 'fight') { if (a !== 'local') named.fight.add(a); for (const f of (b && b.of) || []) named.fight.add(f); if (b && b.win) walk(b.win); } else if (k === 'chance') { walk(b); walk(c); } else if (k === 'test') { walk(c); walk(d); } else if (k === 'pick') for (const o of a) walk(o.fx); } return walk; })([]);
const walk = fx => { for (const e of fx || []) { if (!Array.isArray(e)) continue; const [k, a, b, c, d] = e;
    if (k === 'card' || k === 'burden') named.card.add(a); else if (k === 'mend' && a !== 'any') named.card.add(a); else if (k === 'gear') named.gear.add(a); else if (k === 'follower') named.follower.add(a); else if (k === 'trait' || k === 'untrait') named.trait.add(a);
    else if (k === 'fight') { if (a !== 'local') named.fight.add(a); for (const f of (b && b.of) || []) named.fight.add(f); if (b && b.win) walk(b.win); } else if (k === 'chance') { walk(b); walk(c); } else if (k === 'test') { walk(c); walk(d); } else if (k === 'pick') for (const o of a) walk(o.fx); } };
for (const e of events) for (const o of e.options || []) walk(o.fx); for (const t of terms) walk(t.win); for (const s of Object.values(services)) for (const o of s.offers || []) walk(o.fx);
for (const id of ['wound', 'dread', 'debt', 'guilt', 'weariness', 'broken']) named.card.add(id);   // the ones the rules themselves hand out
// ---- KEEPERS (added block): the keepers, the days of a town and the strangers (data/keepers.js, data/days.js, data/strangers.js). What their offers name is brought in like the rest ----
const KEEP = { keepers: require('./keepers.js'), days: require('./days.js'), strangers: require('./strangers.js'), road: require('./road.js') };
{ const all = fx => { walk(fx); for (const e of fx || []) if (Array.isArray(e) && e[0] === 'law' && e[2] && e[2].fx) walk(e[2].fx); }, offer = o => { if (o && !o.ware) all(o.fx); if (o && o.risk) all(o.risk); };
  for (const t of Object.values(KEEP.keepers.TRADES)) Object.values(t.offers).forEach(offer); for (const k of KEEP.keepers.KEEPERS) (k.menu || []).concat([k.own]).forEach(offer);
  for (const d of KEEP.days.DAYS) offer(d.offer); for (const x of KEEP.strangers.STRANGERS) { offer(x.offer); (x.also || []).forEach(offer); /* also: EXPANSION 4D */ } for (const x of Object.values(KEEP.road.ROAD)) (x.menu || []).concat(x.add || [], x.own || []).forEach(offer); }
// ---- end of KEEPERS ----

// ---- THE HAND (added block): the deeds, the loads and the ties (data/deeds.js, design/cards/hand.js). Its cards are put in with the rest; what its rules name is checked here ----
const HAND = { deeds: require('./deeds.js') }, HC = require('../../../design/cards/hand.js');
// ---- end of THE HAND ----
// THE ROAD (added line): the people on the road and the rivals (data/wanderers.js); what they name is checked below
const ROAD = { wanderers: require('./wanderers.js') };
// THE REALMS (added line): a land at peace, the empty seat, and what realms do (data/realms.js). It names no card and no enemy: who stands at a post are the people of the realm
const CROWNS = { realms: require('./realms.js') };
// THE DEATHS (added line): rulers and lords who die without you, and who follows (data/deaths.js); the enemies it names are checked below
const GRAVES = { deaths: require('./deaths.js') };
// THE WORK (added line): followers with work, and work in camp (data/work.js); what they name is checked below
const HANDS = { work: require('./work.js') };
// THE WAYS (added block): how you travel, who is after you, and the leads (data/ways.js, data/leads.js). What the end of a lead gives is gear and traits like any other
const WAYS = { ways: require('./ways.js'), leads: require('./leads.js') };
for (const g of WAYS.leads.GEAR) gear[g.id] = g; for (const t of WAYS.leads.TRAITS) traits[t.id] = t;
for (const l of WAYS.leads.LEADS) for (const o of l.opts) walk(o.fx);
// ==== EXPANSION 3O begin: the Ordeals (data/stories/, one file for each story), and what their ends leave on a character (data/x3o.js, design/cards/expansion-3o.js) ====
const ORDEALS = { stories: Object.fromEntries(fs.readdirSync(path.join(__dirname, 'stories')).filter(f => f.endsWith('.js')).sort().map(f => { const X = require('./stories/' + f); if (X.id !== f.slice(0, -3)) broken.push(`data/stories/${f}: its id is "${X.id}".`); return [X.id, X]; })) };
const X3O = Object.assign({}, require('./x3o.js'), require('../../../design/cards/expansion-3o.js')); for (const t of X3O.TRAITS) traits[t.id] = t; for (const f of X3O.FOLLOWERS) followers[f.id] = f; Object.assign(HANDS.work.WHO, X3O.WORK);
ORDEALS.held = { as: X3O.AS_FOE, other: X3O.ELSE };
// ==== EXPANSION 3O end ====
// ==== EXPANSION 4D (added line): the 5 followers who want something (data/x4d.js; what they do in camp and away from you is taken in by data/work.js) ====
const X4D = require('./x4d.js'); for (const f of X4D.FOLLOWERS) { if (followers[f.id]) broken.push('Follower twice: ' + f.id); followers[f.id] = f; }
// ==== EXPANSION 4A begin: what the ends of the second eight Ordeals leave on a character (data/x4a.js, design/cards/expansion-4a.js) ====
const X4A = Object.assign({}, require('./x4a.js'), require('../../../design/cards/expansion-4a.js')); for (const t of X4A.TRAITS) traits[t.id] = t; for (const f of X4A.FOLLOWERS) followers[f.id] = f; Object.assign(HANDS.work.WHO, X4A.WORK);
// ==== EXPANSION 4A end ====

// ---- enemies ----
const wantFoes = new Set(['revenant-knight', 'ferryman']); for (const p of Object.values(places)) for (const f of p.gate.concat(p.foes, p.wayout)) wantFoes.add(f); for (const f of named.fight) wantFoes.add(f);
// the third lot of enemies (design/cards/more-foes.md): met through the pools of land.js and the seats of make-world.js, and named by no place
for (const f of ['boar', 'crows', 'icebound', 'fevered', 'sineater', 'kinsman', 'canonsman', 'summoner', 'leper', 'ratking', 'lampreys', 'falsepilgrim', 'hart', 'halberdiers', 'confessor', 'weirthing', 'icebell', 'vigilbearer', 'flintthree', 'wallcaptain', 'fingerkeeper', 'ploughcaptain', 'ceolwulf', 'chaincaptain']) wantFoes.add(f);
// THE ROAD (added line): the nine rivals (design/cards/rivals.js), met on the road and named by no place and no pool
for (const f of require('../../../design/cards/rivals.js').IDS) wantFoes.add(f);
// THE WAYS (added line): the nine pursuers (design/cards/hunters.js), who come only after a deed of yours
for (const f of require('../../../design/cards/hunters.js').IDS) wantFoes.add(f);
for (const f of require('../../../design/cards/expansion-3a.js').IDS) wantFoes.add(f);   // EXPANSION 3A: The Long Winter, met through the pools of land.js
// ==== EXPANSION 3C begin ====
for (const f of require('../../../design/cards/expansion-3c.js').IDS) wantFoes.add(f);   // The Old Things: also where no place names them
// ==== EXPANSION 3C end ====
// EXPANSION 3B (added line): the eight enemies of The Unburied, met through the pools of land.js and the seats of make-world.js
for (const f of require('../../../design/cards/expansion-3b.js').IDS) wantFoes.add(f);
// ==== EXPANSION 4c begin ====
for (const f of require('../../../design/cards/expansion-4c.js').IDS) wantFoes.add(f);   // The Drowned Shore: met through the pools of land.js and the seats of make-world.js
// ==== EXPANSION 4c end ====
// ==== WOLFSKIN B begin ====
for (const f of require('../../../design/cards/wolfskin-foes.js').IDS) wantFoes.add(f);   // the ten enemies of The Wolfskin, met through the pools of land.js
// ==== WOLFSKIN B end ====
const foes = {};
// placeholder pictures: enemies that are a crowd or a thing have no figure of their own yet, and most cards no picture
const STAND_IN = { beggars: 'camp-follower', resurrection: 'plague-doctor', weepingsaint: 'abbess', plaguecart: 'plague-doctor', ashenhost: 'fallen-paladin', mirror: 'lantern-ghost', choirbelow: 'cult-hierophant', 'the-pack': 'hound-keeper', palerider: 'hollow-king', famine: 'drowned-man', hangedmen: 'barrow-wight', 'the-host': 'castellan' };
const ART = { attack: ['strike', 'hew', 'lunge', 'twin', 'cleave', 'sunder', 'lowblow', 'vein', 'drain', 'reckoning', 'bloodprice', 'maul', 'volley', 'bleed', 'judgement'], guard: ['guard', 'brace', 'parry', 'riposte', 'hold', 'bide', 'oath', 'bulwark', 'shield-wall', 'last-stand'],
  trick: ['wind', 'feint', 'quick', 'grudge', 'bones', 'pact', 'rally', 'caltrops', 'smoke', 'snare', 'goad', 'torch', 'spoil', 'held', 'poison', 'prayer'], curse: ['hex', 'eye', 'blight', 'curse', 'fear'], companion: ['hound', 'hired', 'pilgrim', 'foundling'], burden: ['wound', 'debt', 'dread', 'weariness', 'brand', 'vow'] };
const HAVE = new Set(Object.values(ART).flat()), hash = s => { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
const standInArt = k => { if (k.art && HAVE.has(k.art)) return k.art; if (HAVE.has(k.id) && ART[k.type] && ART[k.type].includes(k.id)) return k.id; const pool = ART[k.type] || ART.trick; return pool[hash(k.id) % pool.length]; };
for (const id of wantFoes) { const f = FO.foes[id]; if (!f) { broken.push(`No enemy "${id}".`); continue; } foes[id] = f.fig ? f : Object.assign({}, f, { fig: STAND_IN[id] || null }); if (f.wants) notes.push(`Enemy ${id} fights without part of its rule: ${String(f.wants).slice(0, 110)}`); }

// One enemy or several: a band is several by its rule, and these are several by their name. The screens word them as "they".
const SEVERAL = ['cutpurses', 'resurrection', 'deacon', 'fenlights'];
// In which lands an enemy may be met (play/game/land.js, `stands`). Late only, in Deadly lands alone: the Pale Rider's Appointed Hour takes 30 Health that nothing stops, a whole character at the start,
// and the Hollow King and the Fallen Paladin are measured against a grown one. Not early, in every land but the Quiet ones: bosses whose fight needs a deck with a few answers in it.
const LATE_ONLY = ['palerider', 'hollowking', 'fallen-paladin'], NOT_EARLY = ['tourney', 'creditor', 'finder', 'the-host'];
SEVERAL.push('crows', 'lampreys'); NOT_EARLY.push('ratking', 'hart', 'weirthing', 'icebell');   // of the third lot: birds and eels are several, and four things that should not be are kept out of the Quiet lands
// A boss is an enemy that holds some place's way out. One the catalogue calls a boss that holds none here is a gatekeeper.
const holdsWayOut = new Set(Object.values(places).flatMap(p => p.wayout));
for (const f of ['vigilbearer', 'flintthree', 'wallcaptain', 'ploughcaptain', 'chaincaptain']) holdsWayOut.add(f);   // of the third lot: lords with a seat of their own on the map (make-world.js, HAND.lords), who hold that land's way out
holdsWayOut.add('ninthnight'); NOT_EARLY.push(...require('../../../design/cards/expansion-3a.js').IDS);   // EXPANSION 3A: none of the eight stands in a Quiet land
// ==== EXPANSION 3C begin ====
holdsWayOut.add('namelender'); NOT_EARLY.push('nightmill', 'namelender');   // The Old Things: a lord with a seat of his own (make-world.js), and two that are kept out of the Quiet lands
// ==== EXPANSION 3C end ====
holdsWayOut.add('barrowsteward');   // EXPANSION 3B (added line): a lord with a seat of its own
NOT_EARLY.push('unabsolved', 'shroudweaver', 'twiceburied', 'emptychoir');   // EXPANSION 3B (added line): kept out of the Quiet lands
// ==== EXPANSION 4c begin ====
holdsWayOut.add('w4_skorvald'); NOT_EARLY.push('w4_village', 'w4_crew', 'w4_whale', 'w4_thold', 'w4_reeve', 'w4_skorvald');   // The Drowned Shore: a lord with a seat of his own (make-world.js), and six that are kept out of the Quiet lands
// ==== EXPANSION 4c end ====
// ==== WOLFSKIN B begin ====
holdsWayOut.add('wf-jarna'); NOT_EARLY.push(...require('../../../design/cards/wolfskin-foes.js').IDS.filter(id => id !== 'wf-inside'));   // a lord without a seat of her own; and only the first of the ten stands in a Quiet land
// ==== WOLFSKIN B end ====
for (const [id, f] of Object.entries(foes)) { const more = {}; if (f.band || SEVERAL.includes(id)) more.plural = true; if (LATE_ONLY.includes(id)) more.lateOnly = true; if (NOT_EARLY.includes(id)) more.notEarly = true; if (f.role === 'boss' && !holdsWayOut.has(id)) more.role = 'gatekeeper'; if (Object.keys(more).length) foes[id] = Object.assign({}, f, more); }
// the plan of every enemy, written by hand (design/cards/foe-scripts.js), and what its attacks deal more or less, set by design/cards/tune-foes.js
const SC = require('../../../design/cards/foe-scripts.js'), HITS = require('../../../design/cards/foe-hits.json');
// what a long fight brings, added to what you know of an enemy once you have met it (`habit`)
const longFight = o => [(o.rise || []).length ? `From round ${o.rise[0]} of the fight on${o.rise[1] ? `, and again from round ${o.rise[1]} on` : ''}, the enemy plays 1 more card each round.` : null, o.late ? `From round ${o.late.from} of the fight on, the enemy plays other cards than before.` : null].filter(Boolean);
for (const id of Object.keys(foes)) { const p = SC.scripts[id]; if (!p) { broken.push(`foe-scripts.js: no plan for the enemy “${id}”.`); continue; } const o = SC.read(p); if (HITS[id] == null) notes.push(`foe-hits.json: no number for the enemy “${id}” (run design/cards/tune-foes.js).`); else Object.assign(o, HITS[id]); foes[id] = Object.assign({}, foes[id], { script: o }, foes[id].habit ? { habit: [foes[id].habit].concat(longFight(o)).join(' ') } : {}); delete foes[id].plays; }   // `plays` tells of the order it had before it had a plan
// what each does once it is broken, and what it gives for being let go (design/cards/tempers.js): every enemy that can break has an entry, and the rows hold cards of its own plan
const TE = require('../../../design/cards/tempers.js');
for (const [id, x] of Object.entries(TE.tempers)) { const f = foes[id]; if (!f) { broken.push(`tempers.js: no enemy “${id}”.`); continue; } if (!(f.breakAt > 0)) broken.push(`tempers.js: “${id}” never breaks.`); if (!TE.TEMPERS.includes(x.temper) || !TE.SPARES.includes(x.spare)) broken.push(`tempers.js, ${id}: “${x.temper}”, “${x.spare}”.`);
  const own = new Set(JSON.stringify(f.script).match(/[\w-]+/g)), rows = x.rows.map(SC.row), kOf = c => (FO.cards || {})[c] || C.CARDS[c] || {}, gives = c => (kOf(c).fx || []).some(e => e[0] === 'guard' || e[0] === 'foeGuard');
  for (const c of rows.flat()) { if (typeof c !== 'string' || !own.has(c)) broken.push(`tempers.js, ${id}: “${c}” is no card of its plan.`); if (kOf(c).wind) broken.push(`tempers.js, ${id}: “${c}” is a Wind-up.`); if (['bolts', 'stand'].includes(x.temper) && gives(c)) broken.push(`tempers.js, ${id}: “${c}” gives Guard, and this temper has none.`); }
  foes[id] = Object.assign({}, f, { breakAt: x.temper === 'stand' ? f.breakAt : Math.round(f.breakAt * TE.BREAKS), broken: { temper: x.temper, spare: x.spare, rows } }); }
for (const [id, f] of Object.entries(foes)) if (f.breakAt > 0 && !TE.tempers[id]) broken.push(`tempers.js: no temper for “${id}”, who can break.`);
notes.push(`${Object.values(foes).filter(f => f.role === 'boss').length} bosses hold a way out; ${Object.values(foes).filter(f => f.plural).length} enemies are several.`);

// ---- cards ----
const cards = {};
const put = (k, why) => { if (!k || cards[k.id]) return; const x = Object.assign({}, k); for (const drop of ['note', 'best', 'conditional', 'how', 'origin', 'later', 'taught' /* EXPANSION 4A */]) delete x[drop]; if (x.up && x.up.wants) delete x.up; if (x.type === 'burden') { x.tier = 0; x.up = null; } x.art = standInArt(x); cards[x.id] = x; };
const alias = Object.assign({}, C.ALIASES), all = id => C.CARDS[alias[id] || id] || SH.CARDS[id] || (FO.cards || {})[id] || (FO.STANDINS || {})[id];
let waiting = 0;
for (const k of Object.values(C.CARDS)) { const mine = k.school === 'common' || SCHOOLS.includes(k.school) || k.type === 'burden' || k.school === 'mythic'; if (!mine) continue; if (k.wants) { waiting++; continue; } put(k); }
if (waiting) notes.push(`${waiting} cards of these schools wait on rules and are left out.`);
for (const k of Object.values(HC.CARDS)) put(k);                                             // THE HAND (added line): loads, ties, and the Burden of a broken tie
for (const k of Object.values(require('../../../design/cards/expansion-4f.js').CARDS)) put(k);   // EXPANSION 4F (added line): what is carried in the Gauntlet, and the cards that are not finished yet
for (const k of Object.values(require('../../../design/cards/hunters.js').CARDS)) put(k);      // THE WAYS (added line): the Burden of a forced march
for (const k of X4D.CARDS) put(k);   // EXPANSION 4D (added line): the cards of those five, and the one the Scar-Wife makes of a Wound
for (const k of Object.values(X3O.CARDS)) put(k);   // EXPANSION 3O (added line): the cards that an end of a story gives
for (const k of Object.values(X4A.CARDS)) put(k);   // EXPANSION 4A (added line): the same, and what Good-Deeds learns
for (const k of require('../../../design/cards/wolfskin-foes.js').TOKENS) put(k);   // WOLFSKIN B (added line): what those fights put into your hand, and their Burden
for (const k of Object.values(require('../../../design/cards/expansion-3b.js').CARDS)) put(k);  // EXPANSION 3B (added line): the Burden and the gift that only a fight hands out
for (const k of Object.values(SH.CARDS)) put(k);                                             // what gear, followers and traits bring
for (const [h, H] of Object.entries(pairs)) for (const id of H.deck) { const d = all(id); if (!d) broken.push(`${h}: no card "${id}".`); else put(d); }   // THE PAIRS (added line)
for (const h of HEROES) { if (OWN[h].deck) { for (const id of heroes[h].deck) { const d = all(id) || SH.CARDS[id]; if (!d) broken.push(`${h}: no card "${id}".`); else put(d); } continue; } const k = OWN[h].follower ? SH.CARDS[followers[OWN[h].follower].card] : C.CARDS[C.ORIGINS[h].own]; if (!k || k.wants) broken.push(`${h}: own card ${C.ORIGINS[h].own} does not run.`); else put(Object.assign({}, k, { school: 'bound', bound: true })); for (const id of heroes[h].deck) { const d = all(id); if (!d) broken.push(`${h}: no card "${id}".`); else put(d); } }
for (const h of HEROES) { const k = C.CARDS[(C.CARDS[C.ORIGINS[h].own] || {}).other]; if (k) put(Object.assign({}, k, { school: 'bound', bound: true })); }   // WOLFSKIN (added line): the other side of a character's own card
for (const k of Object.values(FO.cards || {})) if (!k.wants) put(k);                           // enemy cards, signatures and trophies
const planCardsOf = P => { const out = [], see = x => { if (!x) return; if (typeof x === 'string') out.push(x); else if (Array.isArray(x)) x.forEach(see); else if (x.grow) x.grow.forEach(see); else { see(x.then); see(x.else); } }; see([P.open || [], P.turn, P.hurt || [], P.late ? P.late.rows : [], P.more]); return out; };   // every card a plan can lay down
const needCards = new Set(named.card); for (const f of Object.values(foes)) { for (const [id] of f.deck.concat(f.adds ? f.adds.map(a => [a[1]]) : [], f.laterDeck || [])) needCards.add(id); for (const x of [f.plain, f.opens, f.signature, f.trophy]) if (x) needCards.add(x); if (f.script) for (const x of planCardsOf(f.script)) needCards.add(x); for (const [s, t] of f.signatures || []) { needCards.add(s); if (t) needCards.add(t); } }
for (const g of Object.values(gear)) for (const id of [].concat(g.card || [], g.cards || [])) needCards.add(id); for (const g of Object.values(followers)) for (const id of [].concat(g.card || [], g.cards || [])) needCards.add(id); for (const g of Object.values(traits)) for (const id of [].concat(g.card || [], g.cards || [])) needCards.add(id);
for (const id of needCards) { if (cards[id]) continue; const k = all(id); if (!k) { broken.push(`No card "${id}" (named by an enemy, an event or a piece of gear).`); continue; } if (k.wants) { notes.push(`Card ${id} is named but waits on a rule: ${String(k.wants).slice(0, 90)}`); continue; } put(alias[id] ? Object.assign({}, k, { id }) : k); }
for (const [id, t] of Object.entries(SC.cards)) if (!cards[id]) broken.push(`foe-scripts.js: no card “${id}” to lend.`); else if (!cards[id].foeText) cards[id] = Object.assign({}, cards[id], { foeText: t });   // cards of your schools that enemies play: what they say in the enemy’s hand
// a card that hands out another card must find it
for (const k of Object.values(cards)) (function see(fx) { for (const e of fx || []) { if (!Array.isArray(e)) continue; if ((e[0] === 'burden' || e[0] === 'addCard') && typeof e[1] === 'string' && !cards[e[1]]) { const d = all(e[1]); if (d && !d.wants) put(alias[e[1]] ? Object.assign({}, d, { id: e[1] }) : d); else broken.push(`Card ${k.id} names "${e[1]}", which is not there.`); } for (const x of e) if (Array.isArray(x)) see(Array.isArray(x[0]) ? x : [x]); } })([].concat(k.fx || [], k.unplayed || [], k.thrown || [], k.onDraw || [], (k.up && k.up.fx) || []));

for (const id of named.gear) if (!gear[id]) broken.push(`No gear "${id}".`); for (const id of named.follower) if (!followers[id]) broken.push(`No follower "${id}".`); for (const id of named.trait) if (!traits[id]) broken.push(`No trait "${id}".`);
const schools = {}; for (const id of SCHOOLS) { const s = C.SCHOOLS[id]; schools[id] = { name: s.name, line: s.line, plays: s.plays, beats: s.beats, attr: s.attr, keyword: s.keyword }; }
const keywords = C.KEYWORDS || {};
// the glossary: every rule word explained once. Its numbers restate the fight rules, so they are checked against them.
const glossary = require('./glossary.js').GLOSSARY, RULES = require('../fight.js').RULES;
for (const [word, n] of [['effort', RULES.effort], ['weakened', RULES.weak], ['wound', RULES.woundAt], ['weariness', RULES.wearyAt]]) if (!new RegExp('\\b' + n + '\\b').test(glossary[word].text)) broken.push(`The glossary's "${word}" no longer states the rule's ${n}.`);

// ---- one picture for one name: a card that stands in an enemy's deck and in yours under the same name (a signature and its trophy) has one picture. `pic` names the card whose picture it is ----
{ const first = {}, rank = k => !k.kind ? 0 : k.kind === 'trophy' ? 2 : 1; for (const k of Object.values(cards).sort((a, b) => rank(a) - rank(b))) { const n = k.name.toLowerCase(); if (!first[n]) first[n] = k.id; else if (k.kind) k.pic = first[n]; }
  // A trophy shows the picture of the very card the enemy played to earn it (`signatures`: the enemy's card, the trophy), whatever the trophy is called.
  // ownPic: a trophy with a painting of its own, which the game no longer shows; the Studio goes on listing it.
  for (const f of Object.values(foes)) for (const [s, t] of (f.signatures || []).concat(f.signature && f.trophy ? [[f.signature, f.trophy]] : [])) { const a = cards[s], b = cards[t]; if (!a || !b || b.kind !== 'trophy') continue; if (!b.pic) b.ownPic = true; b.pic = a.pic || a.id; }
  // where in its landscape painting a card's subject stands, in hundredths of what is cut off at the sides (card-focus.json; a square painting needs none)
  const at = JSON.parse(fs.readFileSync(path.join(__dirname, 'card-focus.json'), 'utf8')); for (const k of Object.values(cards)) { const n = at[k.pic || k.id]; if (n != null && n !== 50) k.at = n; } }

// ---- voice lines: what is said in a fight (design/cards/voices.js). Every enemy carries its own; the pools by nature and the characters' lines go beside them ----
// Checked here: every enemy and every character has an entry, a boss and a gatekeeper have a line for every occasion they can meet, a line is short and states no number.
const VO = require('../../../design/cards/voices.js');
{ const NUMBER = /\d|\b(?:two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|thirty|forty|fifty|hundred|thousand)\b/i, seen = new Set();
  const line = (who, occ, t) => { const at = `voices.js, ${who}, ${occ}: “${t}”`; if (typeof t !== 'string' || !t.trim()) return broken.push(`${at} is not a line.`); const n = t.replace(/[*.,!?…:]/g, ' ').trim().split(/\s+/).length;
    if (n > 14) broken.push(`${at} has ${n} words (12 or so at most).`); if (NUMBER.test(t)) broken.push(`${at} states a number.`); if (t.includes('*') && !/^\*[^*]+\*$/.test(t)) broken.push(`${at}: a described sound is the whole line between two stars.`);
    if (/['"]/.test(t)) broken.push(`${at} has a straight quote mark.`); if (seen.has(t)) notes.push(`${at} stands twice in voices.js.`); seen.add(t); };
  const set = (who, v, occs) => { for (const k of Object.keys(v)) { if (['nature', 'silent', 'pool'].includes(k)) continue; if (!occs.includes(k)) { broken.push(`voices.js, ${who}: “${k}” is no occasion.`); continue; } if (!Array.isArray(v[k])) { broken.push(`voices.js, ${who}, ${k}: a list of lines is expected.`); continue; } for (const t of v[k]) line(who, k, t); } };
  for (const [nature, P] of Object.entries(VO.POOLS)) set('the pool “' + nature + '”', P, VO.OCCASIONS);
  for (const id of Object.keys(foes)) { const v = VO.FOES[id], f = foes[id]; if (!v) { broken.push(`voices.js: no entry for the enemy “${id}”.`); continue; } if (!VO.POOLS[v.nature]) broken.push(`voices.js, ${id}: no pool of the nature “${v.nature}”.`); set(id, v, VO.OCCASIONS); f.voice = v;
    if (!v.silent && (f.role === 'boss' || f.role === 'gatekeeper')) for (const k of VO.OCCASIONS) if (!(v[k] || []).length && (k !== 'breaks' || f.breakAt)) broken.push(`voices.js, ${id}: a ${f.role} needs a line of its own for “${k}”.`);
    if (!v.silent && !(v.start || []).length) broken.push(`voices.js, ${id}: no line for the start of the fight.`); }
  for (const id of Object.keys(VO.FOES)) if (!foes[id]) notes.push(`voices.js: “${id}” is no enemy of this build.`);
  for (const h of HEROES) { const v = VO.HEROES[h]; if (!v) { broken.push(`voices.js: no lines for the character “${h}”.`); continue; } set(h, v, VO.HERO_OCCASIONS); for (const k of VO.HERO_OCCASIONS) if (!(v[k] || []).length) broken.push(`voices.js, ${h}: no line for “${k}”.`); } }

// ---- THE LIVING LAND, step 1 (data/troubles.js, written by hand and loaded as it is): its enemies and its lines are checked against this build ----
// Checked here: the people of a trouble are enemies of the role their site asks for; an enemy with a line of its own for meeting again can break and run; such a line keeps the rules of every voice line.
{ const TD = require('./troubles.js'), NUMBER = /\d|\b(?:two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|thirty|forty|fifty|hundred|thousand)\b/i, ROLE = { fight: 'ordinary', elite: 'gatekeeper' };
  for (const [k, K] of Object.entries(TD.KINDS)) for (const [role, l] of Object.entries(K.people)) for (const id of l) { if (!foes[id]) broken.push(`data/troubles.js, ${k}: “${id}” is no enemy of this build.`); else if (foes[id].role !== ROLE[role]) broken.push(`data/troubles.js, ${k}: “${id}” is ${foes[id].role}, and stands among the enemies of a ${role} site.`); }
  const line = (who, t) => { const at = `data/troubles.js, met again, ${who}: “${t}”`; if (typeof t !== 'string' || !t.trim()) return broken.push(`${at} is not a line.`); const n = t.replace(/[*.,!?…:]/g, ' ').trim().split(/\s+/).length;
    if (n > 14) broken.push(`${at} has ${n} words (12 or so at most).`); if (NUMBER.test(t)) broken.push(`${at} states a number.`); if (t.includes('*') && !/^\*[^*]+\*$/.test(t)) broken.push(`${at}: a described sound is the whole line between two stars.`); if (/['"]/.test(t)) broken.push(`${at} has a straight quote mark.`); };
  for (const t of TD.AGAIN.pool) line('any enemy', t); for (const t of TD.AGAIN.beast) line('a beast', t);
  for (const [id, l] of Object.entries(TD.AGAIN.own)) { if (!foes[id]) broken.push(`data/troubles.js, met again: “${id}” is no enemy of this build.`); else if (!foes[id].breakAt) notes.push(`data/troubles.js, met again: “${id}” never breaks, so its line is never said.`); for (const t of l) line(id, t); }
  for (const sub of TD.SLOTS.folk) if (!(require('../land.js').sorts || {})[sub]) broken.push(`data/troubles.js: peaceful folk open “${sub}”, which is no sort of service (land.js).`); }

// ---- KEEPERS: what the people of the Gauntlet name is there (data/road.js) ----
{ const R = KEEP.road, ids = KEEP.keepers.KEEPERS.map(k => k.id), at = Object.keys(places); for (const [id, w] of Object.entries(R.ROAD)) { const k = KEEP.keepers.KEEPERS.find(k => k.id === id); if (!k) { broken.push(`data/road.js: “${id}” is no keeper.`); continue; } for (const o of w.menu || []) if (!(k.menu || []).some(x => x.label === o.label)) broken.push(`data/road.js, ${id}: there is no offer “${o.label}” to take the place of.`); }
  for (const a of R.ASKERS) { if (ids.includes(a.id)) broken.push(`data/road.js: “${a.id}” is a keeper as well.`); for (const p of a.more) if (!at.includes(p)) broken.push(`data/road.js, ${a.id}: “${p}” is no kind of place.`); } }
// ---- THE HAND (added block): what the deeds name is there ----
{ const H = HAND.deeds; for (const l of Object.values(H.LOADS)) if (!cards[l.card]) broken.push(`data/deeds.js: no card “${l.card}”.`); for (const t of Object.values(H.TIES)) for (const id of [t.card, t.broken]) if (id && !cards[id]) broken.push(`data/deeds.js: no card “${id}”.`);
  for (const [attr, l] of Object.entries(H.LENDERS)) for (const id of l) if (!followers[id] && !gear[id]) broken.push(`data/deeds.js, who lends ${attr}: “${id}” is no follower and no gear.`);
  for (const d of H.DEEDS) for (const id of [].concat(d.foe || [])) if (!foes[id]) broken.push(`data/deeds.js, ${d.id}: “${id}” is no enemy of this build.`);
  for (const id of H.JOIN) if (!followers[id]) broken.push(`data/deeds.js, who asks to join: “${id}” is no follower.`); }
// ---- end of THE HAND ----
// ---- THE ROAD (added block): what the people on the road and the rivals name is there ----
{ const R = ROAD.wanderers; for (const p of R.PEOPLE) for (const [k, a] of Object.entries(p.asks)) { for (const id of [].concat(a.foe || [])) if (!foes[id]) broken.push(`data/wanderers.js, ${p.id}.${k}: “${id}” is no enemy of this build.`); if (a.follower && !followers[a.follower]) broken.push(`data/wanderers.js, ${p.id}.${k}: “${a.follower}” is no follower.`); }
  for (const r of R.RIVALS) { if (!foes[r.foe]) broken.push(`data/wanderers.js, ${r.id}: “${r.foe}” is no enemy of this build.`); if (!schools[r.school]) broken.push(`data/wanderers.js, ${r.id}: “${r.school}” is no school.`); } }
// ---- end of THE ROAD ----
// ---- THE WAYS (added block): what the leads and the pursuers name is there ----
{ const W = WAYS.ways, L = WAYS.leads; for (const h of W.HUNTERS) { if (!foes[h.id]) broken.push(`data/ways.js: “${h.id}” is no enemy of this build.`); for (const k of h.for) if (!W.CAUSES[k] && !Object.values(W.CAUSES).some(c => c.as === k)) broken.push(`data/ways.js, ${h.id}: no deed “${k}”.`); }
  for (const [k, c] of Object.entries(W.CAUSES)) if (!W.HUNTERS.some(h => h.for.includes(c.as || k))) broken.push(`data/ways.js: nobody comes for the deed “${k}”.`); for (const id of W.UNMOURNED) if (!foes[id]) broken.push(`data/ways.js, not mourned: “${id}” is no enemy of this build.`);
  if (!cards[W.TUNE.sore.card]) broken.push(`data/ways.js: no card “${W.TUNE.sore.card}”.`); for (const l of L.LEADS) for (const o of l.opts) { if (o.foe && !foes[o.foe]) broken.push(`data/leads.js, ${l.id}.${o.id}: “${o.foe}” is no enemy of this build.`); if (o.hunter && !W.CAUSES[o.hunter.c]) broken.push(`data/leads.js, ${l.id}.${o.id}: no deed “${o.hunter.c}”.`); for (const [e, x] of o.fx || []) if (e === 'mend' && !cards[x]) broken.push(`data/leads.js, ${l.id}.${o.id}: no card “${x}”.`); } }
// ---- end of THE WAYS ----

// ---- THE DEATHS (added block): who may sit in the seat of a dead lord is there ----
for (const id of GRAVES.deaths.SPARE.concat(GRAVES.deaths.NOSEAT)) if (!foes[id]) broken.push(`data/deaths.js: “${id}” is no enemy of this build.`);
// ---- end of THE DEATHS ----
// ---- write ----
// what each of them always has (H.always), and of its list what the player may choose beside it: no second thing for the same place on the body, and no second follower where there is room for one
for (const [h, H] of Object.entries(heroes).concat(Object.entries(pairs))) { const a = H.always = MARKS.FIXED[h], T = MARKS.TRAITS[a], own = 'own-' + h; if (T) traits[a] = T; if (MARKS.TRAITS[own]) traits[own] = MARKS.TRAITS[own]; if (!a || !(gear[a] || traits[a] || followers[a])) { broken.push(`${h} has nothing that is always its own (design/characters/hallmarks.js): ${a}`); continue; }
  const room = 1 + Math.floor((H.attr.presence || 0) / 2) + ((T && T.kit && T.kit.room) || 0); H.items = H.items.filter(i => i !== a && !(gear[a] && gear[i] && gear[i].slot === gear[a].slot) && !(followers[a] && followers[i] && room < 2)); if (H.items.length < 3) broken.push(`${h} can choose among ${H.items.length} things only.`); }
for (const [h, H] of Object.entries(heroes).concat(Object.entries(pairs))) for (const it of H.items) if (!gear[it] && !traits[it] && !followers[it]) broken.push(`${h} may begin with "${it}", and there is no such thing.`);   // THE PAIRS (added line)
const data = { made: null, heroes, pairs, schools, cards, foes, places, events, terms, gear, followers, traits, services, prices: SH.PRICES, keywords, glossary };
data.voices = { pools: VO.POOLS, heroes: Object.fromEntries(HEROES.map(h => [h, VO.HEROES[h] || {}])) };   // given to the fight rules by install()
// ==== EXPANSION 3V begin: more lines (design/cards/voices-heroes.js: our own; voices-books.js: out of old books), sorted into the enemies, the pools, and the characters. Checked: the form of a line, that one out of a book shares most of its words with its original, and that whoever is named is there ====
{ const H3 = require('../../../design/cards/voices-heroes.js'), { words, shared } = require('../../../design/cards/voices-sources.js'), ids = f => Object.keys(foes).filter(f), nat = id => (VO.FOES[id] || {}).nature, strong = id => foes[id].role === 'boss' || foes[id].role === 'gatekeeper';
  const T = VO.more({ lords: ids(id => foes[id].role === 'boss' && nat(id) === 'living'), gates: ids(id => foes[id].role === 'gatekeeper' && nat(id) === 'living' && !/^[rh]-/.test(id)), grave: ids(id => strong(id) && nat(id) === 'dead'), known: ids(id => /^[rh]-/.test(id) && nat(id) === 'living') }, HEROES);
  for (const b of T.bad) broken.push('voices-books.js, ' + b); const old = new Set();
  const form = (at, t, road, most) => { const bare = t.replace(/^\{[\w-]+\} /, ''), mark = (t.match(/^\{([\w-]+)\} /) || [])[1]; if (words(t) > most) broken.push(`${at} has ${words(t)} words (${most} at most).`); if (road && bare.length > 66) broken.push(`${at} has ${bare.length} letters, and is said outside of a fight (66 at most).`); if (/['"\d]/.test(t)) broken.push(`${at} has a straight quote mark or a figure.`);
    if (t.includes('*') && !/^\*[^*]+\*$/.test(t)) broken.push(`${at}: a described sound is the whole line between two stars.`); if (/\{(?!name\}|[\w-]+\} )/.test(t)) broken.push(`${at} has a mark that means nothing.`); if (mark && mark !== 'he' && !(data.followers || {})[mark]) broken.push(`${at} asks for a follower who does not exist.`); };
  for (const L of H3.LINES) { const at = `voices-books.js, “${L.text}”`; if (old.has(L.text)) broken.push(`${at} stands twice.`); old.add(L.text); form(at, L.text, /road\.|\+/.test(L.use), 12); if (shared(L.text, L.original) < .55) broken.push(`${at} is too far from its original: ${L.original}`); if (L.source === 'bible' && !L.at) broken.push(`${at}: no verse is given.`); }
  for (const [h, o] of Object.entries(H3.OWN)) { if (!HEROES.includes(h)) notes.push(`voices-heroes.js: “${h}” is no character of this build.`); const walk = (o, known, road) => { for (const [k, l] of Object.entries(o)) { if (k === 'lands') { walk(l, Object.keys(data.places), true); continue; } if (!known.includes(k)) broken.push(`voices-heroes.js, ${h}: “${k}” is no occasion.`); for (const t of l) form(`voices-heroes.js, ${h}, ${k}, “${t}”`, t, road, 16); } };
    walk(o.fight, H3.FIGHT); walk(o.to, Object.keys(foes)); walk(o.road, H3.ROAD, true); }
  for (const id of Object.keys(T.followers)) if (!(data.followers || {})[id]) broken.push(`voices-books.js: “${id}” is no follower.`); for (const h of Object.values(T.heroes)) for (const k of Object.keys(h.road.lands)) if (!data.places[k]) broken.push(`voices-books.js: “${k}” is no kind of land.`);
  const add = (a, b) => { const o = Object.assign({}, a); for (const k in b || {}) o[k] = [...new Set((o[k] || []).concat(b[k]))]; return o; }, hash = t => { let h = 7; for (let i = 0; i < t.length; i++) h = (Math.imul(h, 31) + t.charCodeAt(i)) >>> 0; return h; };   // hash: voiceKey of fight.js
  for (const [id, own] of Object.entries(T.foes)) if (Object.values(VO.FOES[id] || {}).filter(Array.isArray).flat().every(t => t[0] === '*')) for (const t of Object.values(own).flat()) if (t[0] !== '*') broken.push(`voices-books.js, “${t}”: ${id} makes only sounds, and speaks no words.`);
  for (const id of Object.keys(foes)) { const v = VO.FOES[id], own = T.foes[id]; if (v && own) foes[id].voice = Object.assign({}, v, add(Object.fromEntries(Object.entries(v).filter(([, l]) => Array.isArray(l))), own)); }
  data.voices.pools = Object.fromEntries(Object.entries(VO.POOLS).map(([n, P]) => [n, add(P, T.natures[n])])); data.voices.more = { heroes: T.heroes, followers: T.followers, names: T.names, notHe: T.notHe, alive: T.alive, books: [...old].map(hash) }; data.voices.credits = T.credits; data.voices.talks = PC.talks(Object.keys(heroes).concat(Object.keys(pairs))); data.voices.pairs = PC.voices(pairs, data.voices, t => hash(t), old); }   // THE PAIRS (last words)
// ==== EXPANSION 3V end ====
Object.assign(data, GRAVES);   // THE DEATHS (added line): handed to the run by the lines added after game.js is written
Object.assign(data, CROWNS);   // THE REALMS (added line): handed to the run by the lines added after game.js is written
Object.assign(data, HANDS);   // THE WORK (added line): handed to the run by the lines added after game.js is written
{ const W = HANDS.work, C = Object.assign({}, ...Object.values(W.MENDS).map(l => Object.fromEntries(l.map(k => [k, 1])))); for (const k in C) if (!cards[k]) throw new Error(`work.js mends '${k}', and there is no such card`); for (const id in W.WHO) if (!data.followers[id]) throw new Error(`work.js knows '${id}', and there is no such follower`); for (const id in data.followers) if (!W.WHO[id]) throw new Error(`work.js has no work for the follower '${id}'`); }   // THE WORK (added line)
Object.assign(data, WAYS);   // THE WAYS (added line): handed to the run by the lines added after game.js is written
Object.assign(data, ROAD);   // THE ROAD (added line): handed to the run by the lines added after game.js is written
Object.assign(data, HAND);   // THE HAND (added line): handed to the run by the lines added after game.js is written
Object.assign(data, ORDEALS);   // EXPANSION 3O (added line): handed to the run by the line added after game.js is written
data.years = require('./x4f.js').YEARS;   // EXPANSION 4F (added line): the Years of the Gauntlet, so that the lines under them are named with their work
Object.assign(data, KEEP);   // KEEPERS (added line): handed to the run by the lines added after game.js is written
// THE LINES (added block): further lines for one and the same thing, from works that people wrote (design/writing/lines/*.json; play/game/lines.js deals them by run)
{ const dir = path.join(__dirname, '../../../design/writing/lines'), find = require('../lines.js').find, top = Object.assign({}, data), lines = {}, from = new Set(), borrowed = []; let n = 0, inst = 0;   // borrowed: [the words as they are shown, the id or the title of the work, the original]
  for (const f of fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort() : []) for (const x of JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))) {
    if (!x.at || !x.text || !x.original || !x.source) { broken.push(`${f}: “${x.at || x.text}” lacks its place, its text, its original, or its source.`); continue; } if (!find(top, x.at)) { broken.push(`${f}: there is no text at “${x.at}”.`); continue; }
    from.add(String(x.source)); borrowed.push([x.text, String(x.source), x.original]); if (/\*\*|\[[+\-−]?\d|\{/.test(x.text)) { broken.push(`${f}: “${x.at}” looks like a rule, and a line never is one.`); continue; } if (x.instead) { const [o, key] = find(top, x.at); o[key] = x.text; inst++; continue; }   /* a longer text of ours gives way to one from a real work */ (lines[x.at] = lines[x.at] || []).push(x.text); n++; }
  // the works these words are from, for the sheet that names them (the menu, “Whose words these are”)
  const lib = path.join(dir, '../library/sources.json'), works = fs.existsSync(lib) ? JSON.parse(fs.readFileSync(lib, 'utf8')) : []; for (const s of from) if (!works.some(w => w.id === String(s))) broken.push(`The work “${s}” is not in the library's list (design/writing/library/sources.json).`);
  { const walk = o => { if (o && typeof o === 'object') { if (o.text && o.original && typeof o.source === 'string') { const id = (o.source.match(/Project Gutenberg (\d+)/) || [])[1], w = works.find(w => id ? w.id === id : w.short && o.source.startsWith(w.short + ',')); if (w) from.add(w.id); else broken.push(`A passage of an Ordeal names a work that is not in the library's list: ${o.source}`); } Object.values(o).forEach(walk); } }; walk(ORDEALS.stories);   // the passages of the Ordeals
    // the line under a card that an Ordeal leaves is a line of the same work, where it stands in quotation marks
    const theirs = require('../../../design/cards/expansion-3o.js').CARDS, workOf = X => { let id = null; JSON.stringify(X, (k, v) => { if (k === 'source' && typeof v === 'string' && !id) { const n = (v.match(/Project Gutenberg (\d+)/) || [])[1], w = works.find(w => n ? w.id === n : w.short && v.startsWith(w.short + ',')); id = w ? w.id : null; } return v; }); return id; };
    for (const c of Object.values(theirs)) if (/^“/.test(c.flavour || '')) { const t = require('./x3o.js').TRAITS.find(t => [].concat(t.card || [], t.cards || []).includes(c.id)), id = t && workOf([].concat(...Object.values(ORDEALS.stories)).find(X => X.id === t.ordeal)); if (id) borrowed.push([c.flavour, id, c.said || c.flavour]); else broken.push(`The card ${c.id} quotes a work, and its story names none.`); }
    // EXPANSION 4A (added line): the same for its cards; one may also come with a follower, or be taught by the story itself (`taught`)
    for (const c of Object.values(X4A.CARDS)) if (/^“/.test(c.flavour || '')) { const t = X4A.TRAITS.concat(X4A.FOLLOWERS).find(t => [].concat(t.card || [], t.cards || []).includes(c.id)), id = (t || c.taught) && workOf(ORDEALS.stories[t ? t.ordeal : c.taught] || {}); if (id) borrowed.push([c.flavour, id, c.said || c.flavour]); else broken.push(`The card ${c.id} quotes a work, and its story names none.`); } }
    // ==== EXPANSION 4B begin: the lines under its cards that are from a real work carry their mark, like every borrowed line ====
    for (const q of Object.values(require('../../../design/cards/expansion-4b.js').QUOTES)) { const n = (q.source.match(/Project Gutenberg (\d+)/) || [])[1], w = works.filter(w => n ? w.id === n : w.short && q.source.includes(w.short)).sort((a, b) => b.short.length - a.short.length)[0]; if (w) { from.add(w.id); borrowed.push([q.text, w.id, q.original]); } else broken.push(`A line of expansion 4B names a work that is not in the library's list: ${q.source}`); }
    // ==== EXPANSION 4B end ====
    // ==== EXPANSION 5F begin: the same for its cards ====
    for (const q of Object.values(require('../../../design/cards/expansion-5f.js').QUOTES)) { const n = (q.source.match(/Project Gutenberg (\d+)/) || [])[1], w = works.filter(w => n ? w.id === n : w.short && q.source.includes(w.short.replace(/^The Story of /, ''))).sort((a, b) => b.short.length - a.short.length)[0]; if (w) { from.add(w.id); borrowed.push([q.text, w.id, q.original]); } else broken.push(`A line of expansion 5F names a work that is not in the library's list: ${q.source}`); }
    // ==== EXPANSION 5F end ====
    // ==== EXPANSION 5b begin: the same for the lines under the cards of The Alembic (design/cards/still-room.js) ====
    for (const q of Object.values(require('../../../design/cards/still-room.js').QUOTES)) { const n = (q.source.match(/Project Gutenberg (\d+)/) || [])[1], w = works.find(w => n ? w.id === n : q.source.startsWith(w.title.split(',')[0])); if (w) { from.add(w.id); borrowed.push([q.text, w.id, q.original]); } else broken.push(`A line of The Alembic names a work that is not in the library's list: ${q.source}`); }
    // ==== EXPANSION 5b end ====
    // ==== EXPANSION 5G begin: the same for the lines under its cards ====
    for (const q of Object.values(require('../../../design/cards/expansion-5g.js').QUOTES)) { const n = (q.source.match(/Project Gutenberg (\d+)/) || [])[1], w = works.filter(w => n ? w.id === n : w.short && q.source.includes(w.short)).sort((a, b) => b.short.length - a.short.length)[0];
      if (!w) broken.push(`The work “${q.source}” is not in the library's list (design/writing/library/sources.json), so the game cannot name it.`); else { from.add(w.id); borrowed.push([q.text, w.id, q.original]); } }
    // ==== EXPANSION 5G end ====
  const said = []; for (const c of (data.voices && data.voices.credits) || []) { const w = works.find(w => w.url === c.link); if (w) from.add(w.id); else said.push({ title: c.work, by: c.by, link: c.link }); }   // the voice lines have a list of works of their own (design/cards/voices-sources.js)
  const person = t => { let role = (t.match(/\[([^\]]*)\]/) || [])[1] || ''; t = t.replace(/\[[^\]]*\]/g, '').replace(/\(([^)]*)\)/g, '').trim(); const q = t.split(/,\s*/).filter(x => x && !/^\??-?\d|^-\d|^active|\d{3,4}\??-/.test(x)); if (q.length > 1) t = [q[2], q[1], q[0]].filter(Boolean).join(' '); else t = q[0] || ''; return { t: t.replace(/\s+/g, ' ').trim(), role: /ranslat/.test(role) ? 'translated by' : /ditor/.test(role) ? 'edited by' : role ? '' : 'by' }; };
  const by = w => { if (!w.by || !/\d{3,4}|\[/.test(w.by) || !/^[^,;]+, [^;]*(;|\[|\d|$)/.test(w.by) || /translated by|edited by|ed\. /.test(w.by)) return w.by || ''; const P = w.by.split(/;\s*/).map(person).filter(x => x.t && x.role), of = r => P.filter(x => x.role === r).map(x => x.t); return [of('by').join(' and '), ...['translated by', 'edited by'].map(r => of(r).length ? `${r} ${of(r).join(' and ')}` : '')].filter(Boolean).join(', '); };
  const credits = fs.existsSync(path.join(dir, '../library/credits.json')) ? JSON.parse(fs.readFileSync(path.join(dir, '../library/credits.json'), 'utf8')) : {};   // plainer titles and names for some of them; two volumes of one work stand once
  const seen = new Set(), order = t => t.replace(/^(The|A|An) /, ''); const titleOf = w => (credits[w.id] || [])[0] || w.title.replace(/^"(.*?),?"/, '$1'); data.works = works.filter(w => from.has(w.id)).map(w => { const c = credits[w.id] || []; return Object.assign({ title: titleOf(w), by: c[1] || by(w), link: w.url }, /^Open Government/.test(w.rights || '') ? { note: 'Contains public sector information licensed under the Open Government Licence v3.0.' } : {}); }).concat(said).filter(w => !seen.has(w.title) && seen.add(w.title)).sort((a, b) => order(a.title).localeCompare(order(b.title)));
  // which words on the screen are borrowed, and from where (ui/sources.js shows it): the words → [number of the work in data.works, the original where it differs]
  { const books = require('../../../design/cards/voices-heroes.js').LINES, src = require('../../../design/cards/voices-sources.js').SOURCES, flat = t => t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ''), at = t => data.works.findIndex(w => w.title === t); data.from = {};
    for (const L of books) { const w = works.find(w => w.url === src[L.source].link); borrowed.push([L.text.replace(/^\{[\w-]+\} /, ''), w ? w.id : src[L.source].work, L.original, L.at]); }
    for (const [t, id, original, verse] of borrowed) { const w = works.find(w => w.id === id), i = at(w ? titleOf(w) : id); if (i < 0) { broken.push(`“${t}”: its work (${id}) is not among those that are named in the game.`); continue; } const e = data.from[t.replace(/^\*|\*$/g, '')] = [i]; if (flat(t) !== flat(original)) e[1] = original; if (verse) { e[1] = e[1] || 0; e[2] = verse; } } }
  data.lines = lines; if (n + inst) notes.push(`${n} lines from works of others stand beside our own, for ${Object.keys(lines).length} things; ${inst} longer texts of ours have given way to theirs.`); }
const js = `// Generated by build.js from the catalogues. Do not edit: change the catalogue or build.js and run it again.\n(function (root) { 'use strict';\nconst DATA = ${JSON.stringify(data)};\nfunction install(Fight, Run) { Fight.use({ cards: DATA.cards, foes: DATA.foes, voices: DATA.voices, marks: DATA.traits }); Run.use({ heroes: DATA.heroes, pairs: DATA.pairs, schools: DATA.schools, places: DATA.places, events: DATA.events, terms: DATA.terms, gear: DATA.gear, followers: DATA.followers, traits: DATA.traits, services: DATA.services, prices: DATA.prices }); return DATA; }\nconst api = { DATA, install };\nif (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GameData = api;\n})(typeof self !== 'undefined' ? self : this);\n`;
fs.writeFileSync(path.join(__dirname, 'game.js'), js);
// ---- KEEPERS (added block): the data of the keepers is installed after the rest, so that the line above stays as it is ----
fs.appendFileSync(path.join(__dirname, 'game.js'), `// The keepers, the days of a town and the strangers (build.js, the block KEEPERS): installed after the rest.\n(function (root) { const G = typeof module !== 'undefined' && module.exports ? module.exports : root.GameData, install = G.install;\n  G.install = function (Fight, Run) { const DATA = install(Fight, Run); Run.use({ keepers: DATA.keepers, days: DATA.days, road: DATA.road, strangers: DATA.strangers }); return DATA; };\n})(typeof self !== 'undefined' ? self : this);\n`);
// ---- end of KEEPERS ----
fs.appendFileSync(path.join(__dirname, 'game.js'), `// The deeds, the loads and the ties (build.js, the block THE HAND): installed after the rest.\n(function (root) { const G = typeof module !== 'undefined' && module.exports ? module.exports : root.GameData, install = G.install;\n  G.install = function (Fight, Run) { const DATA = install(Fight, Run); Run.use({ deeds: DATA.deeds }); return DATA; }; })(typeof self !== 'undefined' ? self : this);\n`);   // THE HAND (added line)
fs.appendFileSync(path.join(__dirname, 'game.js'), `// The people on the road and the rivals (build.js, the block THE ROAD): installed after the rest.\n(function (root) { const G = typeof module !== 'undefined' && module.exports ? module.exports : root.GameData, install = G.install;\n  G.install = function (Fight, Run) { const DATA = install(Fight, Run); Run.use({ wanderers: DATA.wanderers }); return DATA; }; })(typeof self !== 'undefined' ? self : this);\n`);   // THE ROAD (added line)
fs.appendFileSync(path.join(__dirname, 'game.js'), `// How you travel, who is after you, and the leads (build.js, the block THE WAYS): installed after the rest.\n(function (root) { const G = typeof module !== 'undefined' && module.exports ? module.exports : root.GameData, install = G.install;\n  G.install = function (Fight, Run) { const DATA = install(Fight, Run); Run.use({ ways: DATA.ways, leads: DATA.leads }); return DATA; }; })(typeof self !== 'undefined' ? self : this);\n`);   // THE ROAD (added line)
fs.appendFileSync(path.join(__dirname, 'game.js'), `// A land at peace, the empty seat, and what realms do (build.js, the block THE REALMS): installed after the rest.\n(function (root) { const G = typeof module !== 'undefined' && module.exports ? module.exports : root.GameData, install = G.install;\n  G.install = function (Fight, Run) { const DATA = install(Fight, Run); Run.use({ realms: DATA.realms }); return DATA; }; })(typeof self !== 'undefined' ? self : this);\n`);   // THE REALMS (added line)
fs.appendFileSync(path.join(__dirname, 'game.js'), `// Rulers and lords who die without you (build.js, the block THE DEATHS): installed after the rest.\n(function (root) { const G = typeof module !== 'undefined' && module.exports ? module.exports : root.GameData, install = G.install;\n  G.install = function (Fight, Run) { const DATA = install(Fight, Run); Run.use({ deaths: DATA.deaths }); return DATA; }; })(typeof self !== 'undefined' ? self : this);\n`);   // THE DEATHS (added line)
fs.appendFileSync(path.join(__dirname, 'game.js'), `// Followers with work, and work in camp (build.js, the block THE WORK): installed after the rest.\n(function (root) { const G = typeof module !== 'undefined' && module.exports ? module.exports : root.GameData, install = G.install;\n  G.install = function (Fight, Run) { const DATA = install(Fight, Run); Run.use({ work: DATA.work }); return DATA; }; })(typeof self !== 'undefined' ? self : this);\n`);   // THE WORK (added line)
fs.appendFileSync(path.join(__dirname, 'game.js'), `// The Ordeals (build.js, the block EXPANSION 3O): installed after the rest.\n(function (root) { const G = typeof module !== 'undefined' && module.exports ? module.exports : root.GameData, install = G.install;\n  G.install = function (Fight, Run) { const DATA = install(Fight, Run); Run.use({ stories: DATA.stories, held: DATA.held }); return DATA; }; })(typeof self !== 'undefined' ? self : this);\n`);   // EXPANSION 3O (added line)
fs.writeFileSync(path.join(__dirname, 'index.js'), `// The game's data, installed into the rules. For node: the checks and the simulator.\n'use strict';\nconst data = require('./game.js').install(require('../fight.js'), require('../run.js'));\nmodule.exports = { data, heroes: Object.keys(data.heroes) };\n`);
// ---- SPOKEN LINES (added block): the list the Art Studio makes the recordings from (design/voices/lines.js writes design/voices/lines.json), so that it follows every changed line ----
{ const M = require('../../../design/voices/lines.js').write(data), bare = M.gaps.filter(g => g.includes('has no voice')).length, rest = M.gaps.length - bare; for (const b of M.broken) broken.push('design/voices: ' + b);
  if (bare) notes.push(`design/voices/cast: ${bare} of ${M.list.length} speakers have no voice yet.`); if (rest) notes.push(`design/voices/cast: ${rest} directions are missing or fit no line (node design/voices/lines.js --gaps).`); }
const count = (f) => Object.values(cards).filter(f).length;
console.log(`game.js (${Math.round(js.length / 1024)} KB): ${HEROES.length} starting characters, ${SCHOOLS.length} schools (${SCHOOLS.join(', ')})`);
console.log(`  cards ${Object.keys(cards).length}: for the player ${count(k => !k.enemy && !k.bound && k.type !== 'burden' && k.school !== 'trophy')} (common ${count(k => k.school === 'common')}, ${SCHOOLS.map(s => s + ' ' + count(k => k.school === s)).join(', ')}), bound ${count(k => k.bound)}, mythic ${count(k => k.school === 'mythic')}, burdens ${count(k => k.type === 'burden')}, trophies ${count(k => k.school === 'trophy' || k.kind === 'trophy')}, enemy ${count(k => k.enemy)}`);
console.log(`  enemies ${Object.keys(foes).length}, places ${Object.keys(places).length}, events ${events.length} (doors ${events.filter(e => e.group === 'door').length}, unknown ${events.filter(e => e.group === 'unknown').length}), fight terms ${terms.length}, gear ${Object.keys(gear).length}, followers ${Object.keys(followers).length}, traits ${Object.keys(traits).length}, services ${Object.keys(services).length}`);
if (notes.length) console.log('\nLeft out or incomplete:\n  - ' + notes.join('\n  - ')); if (broken.length) { console.log('\nBROKEN:\n  - ' + broken.join('\n  - ')); process.exit(1); }
