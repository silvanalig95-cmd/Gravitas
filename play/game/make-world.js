// Gravitas — bakes the map. The game does not make its continent when a run starts: it loads the one this script wrote.
//
//   node play/game/make-world.js <seed>     makes the continent of that seed and writes it to play/game/data/world-map.js
//   node play/game/make-world.js            makes the continent of the seed the file already holds (after a change to the generator or to HAND)
//
// The file is a node module and, in a browser, the global GravitasMap. World.load(GravitasMap) gives the geography G, and
// World.deal(G, runSeed) the world of a run. MAP.md is the contract.
const fs = require('fs'), path = require('path'), World = require('./world.js'), Roads = require('./roads.js');
const out = path.join(__dirname, 'data', 'world-map.js');

// ---- what is written by hand on a continent, by its seed ----
// The generator gives the ground, the ways, and the first names. What the world draft decides on top of that stands here, so that a new bake of the
// same seed gives the same map. Nothing here moves a site, a way, or a border: names, who holds which seat, who the people and the rivals of a realm are, how hard each land is, and where a run may begin.
// Everything is written by name, never by number, so that it still fits when sites are placed or numbered anew. A name that is not on the map is reported.
//   names   { sites, lands, realms, rulers, rivers, lakes }, each a list of [the name the generator gave, the name on the map]. All that follows uses the names on the map.
//           A river is drawn in several pieces that share its name: all of them take the new one. Which names stand here, and why, is design/world/renames.json:
//           design/world/apply-renames.js writes them, and NAMES.md, section 0, says how a name is made.
//   lords   the lords with a seat of their own (design/world/NAMES.md, section 2): [enemy, [seat]]. The lord holds that seat in every run and is met
//           nowhere else. With two seats, each run deals which one it is. An enemy that is not in the build yet may stand here: until it is, the
//           seat is dealt like any other.
//   people  { realm: [enemies] }, the enemies who are the people of a realm (LORE.md, section 3), ordinary and stronger ones. land.js deals about 1 fight
//           in 3 of the realm from them. An enemy that is not in the build is left out. A realm needs one of each role at least.
//   rivals  [realm, realm], the pairs that pull against each other (LORE.md, appendix B1). run.js: favour with one costs favour with the other.
//   grades  { quiet, dangerous, deadly }, the lands of each grade: how hard a land is, in every run, after LORE.md, sections 3 and 4. Every land stands in one list. The grades
//           are a patchwork: each part of the map has all three, each Quiet land borders a harder one, and the north has more Deadly lands than any other part.
//   roads   [town, town, ..., name], the names of the great roads: every stretch of great road or road on the quickest made road from each town to the next takes the name, unless it has
//           one already (so the first of two names keeps what they share). The generator names no road.
//   starts  [land, town], where a run may begin, in place of the sites the generator found: startBy below finds the site in that land, beside that town. The land is Quiet.
const HAND = { 14: {
  names: {
    realms: [['the Free Towns of Marrowric', 'the League of Valosse'],
      ['the Kingdom of Sorrowric', 'the Kingdom of Sevar'], ['the Yarrowmark March', 'the Varsk March'], ['the Kingdom of Brockmere', 'the Kingdom of Hendreth'], ['the See of Greymouth', 'the See of Thessane']],
    rulers: [['the Pale King', 'the Barrow King'],
      ['King Oswin II', 'King Tavian II'], ['the Council of Lychbridge', 'the Council of Valosse'], ['Countess Aethelflaed', 'Countess Kelda'], ['King Thurstan the Silent', 'King Carveth the Silent'], ['Prince-Bishop Wulfhere', 'Prince-Bishop Domran'], ['Sea-king Osric', 'Sea-king Tavrel']],
    lands: [['the Lych Glebe', 'the Way of Saint Orran'], ['Stagcross Way', 'the Way of Ashes'], ['the Cold Ice', 'Hild’s Ice'], ['the Snow Whites', 'the Glass Mile'],
      ['the Winter Snows', 'the Winter Road'], ['the Pale Marches', 'the Redward March'], ['White Frost', 'the Stonebourne Ice'], ['the Snow Ice', 'the Arn Ice'],
      ['the Yarrow Delfs', 'the Varsk Delfs'], ['the Vale of Stagbridge', 'the Vale of Dorvel'], ['Widowborough Hundred', 'Morvar Hundred'], ['the Hollowbridge Liberty', 'the Vesmar Liberty'], ['Greymouth Fields', 'Thessane Fields'], ['Kettlehaven Hundred', 'Marvane Hundred'],
      ['the Lychbridge Shire', 'the Valosse Shire'], ['the Ravengate Liberty', 'the Ravorn Liberty'], ['Grey Heath', 'Yarth Heath'], ['Lychbury Hundred', 'Kelvern Hundred'], ['the Wych Straight', 'the Nonar Straight'], ['Saint Edmund’s Way', 'Saint Edran’s Way'],
      ['Elm Frith', 'Skeld Frith'], ['Saint Wystan’s Way', 'Saint Velian’s Way'], ['the Briar Straight', 'the Tertane Straight'], ['Gorsecross Way', 'Calsen Way'], ['Saint Wystan’s Mile', 'Saint Velian’s Mile'], ['the Birch Street', 'the Septar Street'],
      ['Yarrowstow Fields', 'Isarne Fields']],
    sites: [['Palewatch', 'Boarwatch'], ['the Hall at High', 'the Briar Hall'], ['Sorrow Gate', 'Lych Gate'], ['Sorrowden', 'Eelden'], ['Sorrowcombe', 'Gorsecombe'],
      ['the Wych Boat', 'the Carrow Boat'], ['Longhithe', 'Askorn'], ['Sorrowstow', 'Meldar'], ['Slatehold', 'Ysgar'], ['Crosscroft', 'Uldar'], ['Lychness', 'Ormel'],
      ['Withy Crossing', 'Bram Crossing'], ['Mire Ferry', 'Yeld Ferry'], ['Ravengate', 'Ravorn'], ['Alderby', 'Kestrek'], ['Bitterby', 'Sirmel'], ['Hollowgate', 'Lystrene'],
      ['Withercombe', 'Rosvent'], ['Redwick', 'Nemar'], ['Longwell', 'Lucrane'], ['Netherport', 'Smyrane'], ['Tarn Keep', 'Tirel Keep'], ['Yarrowstead', 'Tessel'],
      ['Blackstaithe', 'Durnask'], ['Widowborough', 'Morvar'], ['Mourness', 'Lumar'], ['Wolfwick', 'Ombrine'], ['Nethercross', 'Dunmar'], ['Thistlehithe', 'Cambrosse'],
      ['Eaglewatch', 'Pelvent'], ['Tallowstow', 'Kedrene'], ['Ravenhaven', 'Ephane'], ['Blackthorpe', 'Fendrek'], ['Hartbrook', 'Torrek'], ['Sorrow Ferry', 'Sevar Ferry'],
      ['Grimham', 'Skalm'], ['Weircroft', 'Zenore'], ['Brockstead', 'Skerr'], ['Lychstead', 'Ardel'], ['Grimby', 'Laodis'], ['Sablewick', 'Murel'],
      ['Greymouth', 'Thessane'], ['Stone Abbey', 'Clemere Abbey'], ['Greyham', 'Nordask'], ['Brockby', 'Urgar'], ['Ashcroft', 'Dravar'], ['Saint Cyneburh’s', 'Saint Ysmere’s'],
      ['Brackwell', 'Lucor'], ['Thistlewick', 'Vauclent'], ['Eaglegarth', 'Patmene'], ['Kettle Bridge', 'Ourn Bridge'], ['Fallowby', 'Cyprene'], ['Harrowcroft', 'Brisane'],
      ['Weirstead', 'Tolmar'], ['Stormfield', 'Mauresse'], ['Thistleham', 'Aurelis'], ['Brockwick', 'Eskar'], ['Candlewell', 'Loresse'], ['Stagham', 'Averan'],
      ['Stagbridge', 'Dorvel'], ['Oakgarth', 'Bascor'], ['Cragcote', 'Rustel'], ['Greycombe', 'Pontane'], ['Storm Keep', 'Belesse Keep'], ['Greyhithe', 'Tibar'],
      ['Netherstow', 'Galatene'], ['Lychbridge', 'Valosse'], ['Ashstead', 'Tesent'], ['Saint Sigeric’s', 'Saint Sidran’s'], ['Scar Lodge', 'Pandrel Lodge'], ['Ironden', 'Gildesse'],
      ['Tallowton', 'Ludock'], ['Eaglefell', 'Menock'], ['Harton', 'Lannoss'], ['Fern Tower', 'Stavane Tower'], ['Crowton', 'Fontesse'], ['Blackcross', 'Narvent'],
      ['Crossham', 'Quillane'], ['Tarndown', 'Lostreth'], ['Aldercombe', 'Dolreth'], ['Grimcombe', 'Ruthern'], ['Stagmead', 'Porthoss'], ['Longhold', 'Meldreck'],
      ['Flintcombe', 'Melloss'], ['Elm Castle', 'Juvane Castle'], ['Mournstead', 'Venard'], ['Mournwade', 'Limane'], ['Tarnwatch', 'Ulvoss'], ['Raventhorpe', 'Embresse'],
      ['Yarrowstow', 'Isarne'], ['Witherstaithe', 'Rosmeth'], ['Brockton', 'Bosvern'], ['Ravenden', 'Keth'], ['Bracken Castle', 'Carvosse Castle'], ['Crosscombe', 'Cudreth'],
      ['Withywatch', 'Kervoss'], ['Kettlepool', 'Vindar'], ['Netherwick', 'Monosse'], ['Kettlehaven', 'Marvane'], ['Thornby', 'Bennoch'], ['Fallowick', 'Rinnock'],
      ['Bitterton', 'Malvor'], ['Widowgate', 'Ostrel'], ['Elm Tower', 'Pendrock Tower'], ['Crowham', 'Tegreth'], ['Yarrowthorpe', 'Nanreth'], ['Grimworth', 'Tolgoss'],
      ['Gallowthorpe', 'Esclane'], ['Brackstead', 'Kerrock'], ['Lychbury', 'Kelvern'], ['Hollowbridge', 'Vesmar'], ['High Keep', 'Halreck Keep'], ['Gorse Castle', 'Hunfrith Castle'],
      ['Oldwick', 'Garvik'], ['Rookmarket', 'Corsane'], ['Fern Lodge', 'Brodd Lodge'], ['Rookbury', 'Varenth'], ['Witherstead', 'Skarde'], ['Harrowden', 'Kolgrim'],
      ['Birch Tower', 'Eadwulf Tower'], ['Hollowcote', 'Ganth'], ['Oak Crossing', 'Marrow Crossing'], ['Larkstead', 'Naur'],
      ['White Toll', 'Volsk Toll'], ['Boar Staithe', 'Emene Staithe'], ['Stone Camp', 'Stenorn Camp'], ['Reedgarth', 'Brevor'], ['Red Lodge', 'Hostar Lodge'], ['Broom Steading', 'Orask Steading'],
      ['Storm Steading', 'Narbor Steading'], ['Kite Toll', 'Ulmor Toll'], ['Hawk Toll', 'Durosse Toll']],
    rivers: [
      ['the Sorrow', 'the Sevar'], ['Murkwater', 'the Kuld'], ['the Hazelbourne', 'the Nesk'], ['the Kettle', 'the Ourn'], ['the Yarrow', 'the Varsk'], ['Stillwater', 'the Gralm'],
      ['the Crowbourne', 'the Yeld'], ['the Lark', 'the Thorm'], ['the Ashbourne', 'the Yorm'], ['the Alderbourne', 'the Orm'], ['the Flintbourne', 'the Dolm'], ['the Heronbourne', 'the Stenn'],
      ['the Elderbourne', 'the Sorth']],
    lakes: [
      ['Thorn Mere', 'Thull Mere']] },
  lords: [
    ['ferryman', ['Emene Staithe']], ['deacon', ['Kiteminster']], ['flayedprior', ['Grim Priory']],
    ['palesaint', ['Hazel Priory', 'Saint Sidran’s']],   // two houses say they have the body, and each run deals which is right
    ['weepingsaint', ['Saint Ysmere’s']], ['ashenhost', ['Stenorn Camp']], ['cult-hierophant', ['the Scar Stones']], ['nightmother', ['the Slate Circle']],
    ['captain', ['Ironwall']], ['jarl', ['the Frost Hearth']], ['mute', ['the Iron Adit']], ['choirbelow', ['Cragseam']], ['bone-saint', ['Stag Undercroft']],
    ['barrowking', ['the Winter Minster']], ['trialchampion', ['Bascor']], ['lastlord', ['Iron Ring']],
    // in the catalogue and not in the build yet. (The Hollow King of High Hall is not here: the Revenant Knight holds that seat)
    ['pilgrimage', ['Eagle Priory']], ['bog-witch', ['Heronhithe']] ],
  people: {
    'the Kingdom of Sevar': ['tollmen', 'bailiffs', 'taxfarmer', 'men-at-arms', 'crossbowmen', 'deserter'],   // a toll on each road, the men who bought it, the soldiers it pays, and those it has not paid
    'the League of Valosse': ['tollmen', 'bailiffs', 'knifeman', 'cutpurses', 'fletcher'],   // a chain across each road, debts collected, what a rich town draws, and the shot it hires
    'the Varsk March': ['sergeant', 'levy', 'deserter', 'crossbowmen'],   // three garrisons, and a levy that was called for forty days
    'the Realm of Aldricmark': ['lostsoldier', 'pitfighter', 'men-at-arms', 'poacher', 'footpad'],   // the old king’s posted men, farmland, and garrisons that live by robbing
    'the Kingdom of Hendreth': ['flagellants', 'hangedmen', 'resurrection', 'madhermit', 'deserter'],   // a realm put out of the Church, where nobody may be buried
    'the See of Thessane': ['flagellants', 'greysister', 'preacher', 'relic-thief', 'men-at-arms'], // the See: penitents, sisters, relic-sellers, and the bishop’s own army
    'the Barrow Realm': ['wight', 'hangedmen', 'grave-bride', 'drowned', 'fenlights'],   // the dead
    'the Reaver Coast': ['reavers', 'tollmen', 'deserter', 'knifeman'] },   // Tavrel’s crews, his toll at Fen Crossing, and captains who take land without him
  rivals: [['the Kingdom of Sevar', 'the Varsk March'],
    ['the Kingdom of Sevar', 'the Realm of Aldricmark'],
    ['the Kingdom of Sevar', 'the Reaver Coast'],
    ['the Kingdom of Hendreth', 'the See of Thessane'],
    ['the See of Thessane', 'the League of Valosse'],
    ['the See of Thessane', 'the Barrow Realm']],
  grades: {
    quiet: [
      'the Boar Street',   // north-west: its living tenants pay the Barrow King and are left alone
      'North Wardlands', 'the Ravorn Liberty',   // north
      'Ormbrook Fields', 'Yarth Heath', 'the Vale of Dorvel', 'Red Abbeylands', 'Saint Velian’s Way',   // east
      'the Way of Saint Orran', 'Whin Down', 'the Widow Glebe',   // middle
      'Saint Velian’s Mile', 'Thessane Fields', 'the Valosse Shire',   // west
      'Isarne Fields', 'the Tertane Straight', 'Hale Causeway', 'the Wych Hursts', 'Hawk Forest',   // south-west
      'the Orrangate Shire', 'the Lych Mile', 'Hazel Chase', 'the Vale of Brackmouth',   // south
      'Saint Edran’s Way', 'Skeld Frith', 'Saint Cuthred’s Mile',   // south-east
    ],
    dangerous: [
      'Hoar Field', 'the Winter Road', 'Yew Sound',   // north-west
      'the Septar Street', 'Sable Lea', 'the North Sisters',   // north
      'the Marrowall March', 'the Nonar Straight', 'the Varsk Delfs', 'Morvar Hundred', 'Calsen Way', 'the Dry Stones', 'the Rust Street', 'Fallow Moor', 'Cross Fell',   // east
      'the Hawk Mile', 'the Stoneward Pale', 'the Hild Seams', 'the Field of Weir',   // middle
      'the Old Oak Road', 'Sable Mead', 'Cross Mead', 'the Flintpale Watch',   // west
      'the Old Fern Road', 'the Fern Mile',   // south-west
      'Kelvern Hundred', 'the Cragpale Watch', 'the Cross Marches', 'the Way of Ashes', 'the Old Boar Road', 'the Ash Reaches',   // south
      'the Vesmar Liberty', 'the Bleak Sisters', 'the Briar Shore',   // south-east
    ],
    deadly: [
      'Frost Hollows', 'Hild’s Ice', 'the Bracken Lows',   // north-west: the court of the Barrow King
      'the Stonebourne Ice', 'the Cold Graves', 'the Glass Mile', 'the Arn Ice', 'the Redward March', 'the Hoar Floes',   // north: the ice inside the garrisons, the graves of those who farmed there, and a wall its soldiers walk away from
      'the Sedge Levels', 'Dry Common', 'Thorn Edge',   // east
      'the Grim Wolds', 'Cinder Causeway',   // middle: four armies burned what they passed
      'the Briar Weald', 'the Fallow Hills',   // west: a hall with one guard, and a mine that is the Inquisition’s prison
      'Marvane Hundred', 'the Fallow Furlongs',   // south-west: plague in the one, and in the other the dead walk
      'the Widow Teeth', 'the Ironwall March', 'Cinder Barrows',   // south: a Company nobody paid, and burnt hills
      'Salt Causeway',   // south-east: the burnt waste
    ] },
  starts: [
    ['the Lych Mile', 'Bosvern'], ['Saint Edran’s Way', 'Orranden'], ['Hazel Chase', 'Sableby'], ['Saint Velian’s Way', 'Larkwell'], ['Saint Cuthred’s Mile', 'Widowick'],   // the five the generator found
    ['the Ravorn Liberty', 'Uldar'],      // Varsk, the north
    ['the Boar Street', 'Hollowness'],            // the Barrow Realm, the north-west
    ['the Valosse Shire', 'Pontane'],        // the League, the west
    ['Thessane Fields', 'Thessane'],            // the See, west of the middle
    ['Ormbrook Fields', 'Dunmar'] ],         // Sevar, the north-east
  roads: [
    ['Ormbrook', 'Dorvel', 'the King’s Road'], ['Dunmar', 'Candlestow', 'Arnbridge', 'Murel', 'Morvar', 'the Herepath'], ['Ravorn', 'Morvar', 'the March Road'], ['Ravorn', 'Thessane', 'the Bishop’s Road'],
    ['Thessane', 'Marvane', 'the Saltway'], ['Galatene', 'Orrangate', 'the Harrow Way'], ['Valosse', 'Marvane', 'the Portway'], ['Morvar', 'Hartden', 'Dorvel', 'the Ox Road'],
    ['Dorvel', 'Vesmar', 'the Long Causey'], ['Vesmar', 'Brackmouth', 'the Mark Road'], ['Orrangate', 'Brackmouth', 'the Drove'],                        // the great roads, city to city
    ['Kelvern', 'Wendbury', 'the Corpse Road'], ['Loresse', 'Valosse', 'the Tallow Road'], ['Ostrel', 'Ormness', 'the Sedge Road'], ['Dorvel', 'Tibar', 'the Hithe Road'],
    ['Corsane', 'Aldricwell', 'the Thieves’ Road'] ] } };                                                                                                       // and five roads of the towns
// The third lot of enemies (design/cards/more-foes.md): five lords with a seat of their own, and more people for the realms. Added lines, so that the lists above stay as they were.
HAND[14].lords.push(['vigilbearer', ['the Ice Standard']], ['flintthree', ['Flintpale']], ['wallcaptain', ['Marrowall']], ['ploughcaptain', ['Sableminster']], ['chaincaptain', ['the Wych Chain']]);
for (const [realm, ids] of Object.entries({ 'the Kingdom of Sevar': ['halberdiers'], 'the League of Valosse': ['fevered'], 'the Varsk March': ['halberdiers'], 'the Kingdom of Hendreth': ['sineater'], 'the See of Thessane': ['canonsman', 'confessor'],
  'the Barrow Realm': ['icebound', 'crows'], 'the Reaver Coast': ['kinsman'] })) HAND[14].people[realm].push(...ids);   // a realm has 7 people at most (world.test.js)
// The Stone Rite (design/cards/stone-rite.js): the Year King holds the seat of the Wych Hursts, where the Church has shut its doors and the older crowning is back.
HAND[14].lords.push(['yearking', ['Pendrock Tower']]);
// ==== EXPANSION 3C begin ====
HAND[14].lords.push(['namelender', ['Carvosse Castle']]);   // The Old Things (design/cards/expansion-3c.js): in the league that buys and sells everything
// ==== EXPANSION 3C end ====
// EXPANSION 3B: The Unburied. The Steward of the Barrow-King holds a seat in the Barrow Realm, and The Bier is met in Hendreth, where nobody may be buried.
HAND[14].lords.push(['barrowsteward', ['Hoar Holdfast']]); HAND[14].people['the Kingdom of Hendreth'].push('bier');
// ==== EXPANSION 4c begin ====
HAND[14].lords.push(['w4_skorvald', ['Eel Landing']]);   // The Drowned Shore (design/cards/expansion-4c.js): a landing at the mouth of a river, and now his
// ==== EXPANSION 4c end ====
// HAND written onto a continent the generator made
const START = { ways: [3, 5], lord: 4, kinds: 3, within: 8 };   // what a start needs: so many ways out, so many moves to the nearest seat of a lord, and so many kinds of land within so many moves
// The site where a run begins, by its land and the town near it: of the sites that meet START, the one with the shortest way from the town. Of several, the one with nearest to 4 ways out,
// then the one farther from a lord. Null where there is none.
function startBy(G, land, town) { const days = World.days(G, town), seats = G.sites.filter(p => p.kind === 'lord').map(p => p.id);
  const fit = land.sites.map(id => { const p = G.sites[id], n = p.edges.length; if (p.kind || n < START.ways[0] || n > START.ways[1]) return null; const hop = World.moves(G, id), lord = Math.min(...seats.map(v => hop[v])), kinds = new Set(G.lands.filter(L => L.sites.some(v => hop[v] <= START.within)).map(L => L.kind)).size;
    return lord < START.lord || kinds < START.kinds ? null : { id, days: days[id], ways: Math.abs(n - 4), lord }; }).filter(Boolean);
  fit.sort((a, b) => a.days - b.days || a.ways - b.ways || b.lord - a.lord || a.id - b.id); return fit.length ? fit[0].id : null; }
// The ways of a made road (a great road or a road, with its bridges and ferries) from one site to another, the shortest in days; null where none runs
function highway(G, a, b) { const d = G.sites.map(() => 1e9), via = G.sites.map(() => null), open = [a]; d[a] = 0;
  while (open.length) { open.sort((p, q) => d[q] - d[p]); const v = open.pop(); if (v === b) break; for (const k of G.sites[v].edges) { const e = G.edges[k]; if (e.cls > 1) continue; const u = e.a === v ? e.b : e.a; if (d[v] + e.days < d[u]) { d[u] = d[v] + e.days; via[u] = e; if (!open.includes(u)) open.push(u); } } }
  if (d[b] >= 1e9) return null; const way = []; for (let v = b; v !== a;) { const e = via[v]; way.push(e); v = e.a === v ? e.b : e.a; } return way.reverse(); }
function byHand(G) { const H = HAND[G.seed]; if (!H) return G; const wrong = [], find = (list, name, what) => { const o = list.find(x => x.name === name); if (!o) wrong.push(`no ${what} is called ${name}`); return o; };
  const put = (list, what, names) => { const now = (names || []).map(([was, name]) => { const o = list.find(x => x[what] === was); if (!o) wrong.push(`nothing is called ${was}, to be called ${name}`); return [o, name]; }); for (const [o, name] of now) if (o) o[what] = name; };
  put(G.sites, 'name', H.names.sites); put(G.lands, 'name', H.names.lands); put(G.realms, 'name', H.names.realms); put(G.realms, 'ruler', H.names.rulers);
  const putAll = (list, names) => { const now = (names || []).map(([was, name]) => { const own = list.filter(x => x.name === was); if (!own.length) wrong.push(`no water is called ${was}, to be called ${name}`); return [own, name]; }); for (const [own, name] of now) for (const o of own) o.name = name; };
  putAll(G.rivers, H.names.rivers); putAll(G.lakes, H.names.lakes);
  G.lords = H.lords.map(([foe, seats]) => ({ foe, seats: seats.map(name => { const p = find(G.sites, name, 'seat'); if (p && p.kind !== 'lord') wrong.push(`${name} is not a seat, and ${foe} should hold it`); return p ? p.id : -1; }) }));
  for (const name in H.people || {}) { const R = find(G.realms, name, 'realm'); if (R) R.people = H.people[name].slice(); }
  for (const [a, b] of H.rivals || []) { const A = find(G.realms, a, 'realm'), B = find(G.realms, b, 'realm'); if (A && B) { A.rivals.push(B.id); B.rivals.push(A.id); } } for (const r of G.realms) r.rivals.sort((a, b) => a - b);
  if (H.grades) { const got = new Set(); ['quiet', 'dangerous', 'deadly'].forEach((k, i) => { for (const name of H.grades[k]) { const L = find(G.lands, name, 'land'); if (!L) continue; if (got.has(L)) wrong.push(`${name} has two grades`); got.add(L); L.grade = i + 1; } }); for (const L of G.lands) if (!got.has(L)) wrong.push(`${L.name} has no grade`); }
  for (const list of H.roads || []) { const name = list[list.length - 1], towns = list.slice(0, -1).map(t => find(G.sites, t, 'town')); let got = 0; if (towns.some(t => !t)) continue;
    for (let k = 0; k + 1 < towns.length; k++) { const way = highway(G, towns[k].id, towns[k + 1].id); if (!way) { wrong.push(`no great road or road runs from ${towns[k].name} to ${towns[k + 1].name}, to be called ${name}`); continue; } for (const e of way) for (const s of e.segs) { const R = G.roads[Math.abs(s) - 1]; if (R.cls <= 1 && !R.name) { R.name = name; got++; } } }
    if (!got) wrong.push(`${name} names no stretch of road: all of its way has a name already`); }
  if (H.starts) G.starts = H.starts.map(([land, town]) => { const L = find(G.lands, land, 'land'), T = find(G.sites, town, 'town'); if (!L || !T) return -1; const id = startBy(G, L, T.id); if (id == null) wrong.push(`no site of ${land} is fit for a start`); else if (L.grade !== 1) wrong.push(`${land} is not Quiet, and a run begins there`); return id; });
  if (wrong.length) throw new Error('HAND does not fit the continent of seed ' + G.seed + ': ' + wrong.join('; ')); return G; }
// the continent of a seed as it is baked
// The places where HAND lets a run begin, for the roads: by the numbers of the geography as the generator gave it, before any name was changed
function wanted(G, H) { const was = (pairs, name) => { const p = (pairs || []).find(x => x[1] === name); return p ? p[0] : name; }, out = [];
  for (const [land, town] of (H && H.starts) || []) { const L = G.lands.find(x => x.name === was(H.names.lands, land)), T = G.sites.find(x => x.name === was(H.names.sites, town)); if (L && T) out.push({ land: L.id, town: T.id }); } return out; }
// the continent with its roads laid, before anything is written on it by hand; and the continent of a seed as it is baked
const laid = (seed, o) => { const G = World.make(seed, o); return Roads.lay(G, { starts: wanted(G, HAND[seed]) }); }, continent = (seed, o) => byHand(laid(seed, o));
module.exports = { HAND, START, byHand, laid, continent };

if (require.main === module) {
  let seed = Number(process.argv[2]);
  if (!Number.isInteger(seed) || seed <= 0) { try { seed = require(out).seed; } catch (e) { seed = 0; } }
  if (!Number.isInteger(seed) || seed <= 0) { console.error('usage: node play/game/make-world.js <seed>   (a whole number above 0)'); process.exit(1); }

  const t0 = Date.now(); let said = '';
  const G = continent(seed, { onProgress: (share, what) => { if (what !== said) { said = what; console.log(String(Math.round(share * 100)).padStart(3) + '%  ' + what); } } });
  const baked = World.bake(G), keys = Object.keys(baked);
  const text = '// Gravitas — the map, baked by play/game/make-world.js from seed ' + seed + '. Not written by hand: change the generator, the seed, or HAND in make-world.js, and bake again.\n' +
    '(function (root) {\nconst MAP = {\n' + keys.map(k => JSON.stringify(k) + ': ' + JSON.stringify(baked[k])).join(',\n') + '\n};\n' +
    "if (typeof module !== 'undefined' && module.exports) module.exports = MAP; else root.GravitasMap = MAP;\n})(typeof self !== 'undefined' ? self : this);\n";
  fs.writeFileSync(out, text);

  // what was written must give back exactly what was made
  delete require.cache[require.resolve(out)];
  const again = World.bake(World.load(require(out)));
  if (JSON.stringify(again) !== JSON.stringify(baked)) { console.error('the file does not give back the continent that was made'); process.exit(1); }
  const kinds = {}; for (const l of G.lands) kinds[l.kind] = (kinds[l.kind] || 0) + 1;
  console.log('seed ' + seed + ': ' + G.sites.length + ' sites, ' + G.edges.length + ' ways, ' + G.lands.length + ' lands, ' + G.realms.length + ' realms, ' + G.starts.length + ' places to begin, ' + G.lords.length + ' lords with a seat of their own');
  console.log(Object.keys(kinds).sort().map(k => k + ' ' + kinds[k]).join(', '));
  console.log(G.realms.map(r => r.name + ' (' + r.ruler + ')').join('; '));
  console.log(path.relative(process.cwd(), out) + ': ' + Math.round(text.length / 1024) + ' KB, in ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
}
