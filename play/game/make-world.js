// Gravitas — bakes the map. The game does not make its continent when a run starts: it loads the one this script wrote.
//
//   node play/game/make-world.js <seed>     makes the continent of that seed and writes it to play/game/data/world-map.js
//   node play/game/make-world.js            makes the continent of the seed the file already holds (after a change to the generator or to HAND)
//
// The file is a node module and, in a browser, the global GravitasMap. World.load(GravitasMap) gives the geography G, and
// World.deal(G, runSeed) the world of a run. MAP.md is the contract.
const fs = require('fs'), path = require('path'), World = require('./world.js');
const out = path.join(__dirname, 'data', 'world-map.js');

// ---- what is written by hand on a continent, by its seed ----
// The generator gives the ground, the ways, and the first names. What the world draft decides on top of that stands here, so that a new bake of the
// same seed gives the same map. Nothing here moves a site, a way, or a border: names, who holds which seat, and who the people and the rivals of a realm are.
//   names   { sites, lands, realms, rulers }, each { id: [the name the generator gave, the name on the map] }. The old name is checked, so that a
//           change to the generator that deals other names is noticed.
//   lords   the lords with a seat of their own (design/world/NAMES.md, section 2): [enemy, [seat]]. The lord holds that seat in every run and is met
//           nowhere else. With two seats, each run deals which one it is. An enemy that is not in the build yet may stand here: until it is, the
//           seat is dealt like any other.
//   people  { realm: [enemies] }, the enemies who are the people of a realm (LORE.md, section 3), ordinary and stronger ones. land.js deals about 1 fight
//           in 3 of the realm from them. An enemy that is not in the build is left out. A realm needs one of each role at least.
//   rivals  [realm, realm], the pairs that pull against each other (LORE.md, appendix B1). run.js: favour with one costs favour with the other.
const HAND = { 14: {
  names: {
    realms: { 1: ['the Free Towns of Marrowric', 'the League of Lychbridge'] },
    rulers: { 6: ['the Pale King', 'the Barrow King'] },
    lands: { 29: ['the Lych Glebe', 'the Way of Saint Orran'], 39: ['Stagcross Way', 'the Way of Ashes'], 61: ['the Cold Ice', 'Hild’s Ice'], 62: ['the Snow Whites', 'the Glass Mile'],
      68: ['the Winter Snows', 'the Winter Road'], 70: ['the Pale Marches', 'the Redward March'], 80: ['White Frost', 'the Stonebourne Ice'], 81: ['the Snow Ice', 'the Arn Ice'] },
    sites: { 231: ['Palewatch', 'Boarwatch'], 777: ['the Hall at High', 'the Briar Hall'], 1853: ['Sorrow Gate', 'Lych Gate'], 2025: ['Sorrowden', 'Eelden'], 2286: ['Sorrowcombe', 'Gorsecombe'] } },
  lords: [
    ['ferryman', [352]],          // Boar Staithe, on Yew Sound
    ['deacon', [943]],            // Kiteminster
    ['flayedprior', [1918]],      // Grim Priory
    ['palesaint', [672, 1393]],   // Hazel Priory or Saint Sigeric’s: two houses say they have the body, and each run deals which is right
    ['weepingsaint', [1015]],     // Saint Cyneburh’s
    ['ashenhost', [390]],         // Stone Camp, on Sable Lea
    ['cult-hierophant', [1580]],  // the Scar Stones
    ['nightmother', [762]],       // the Slate Circle
    ['captain', [1815]],          // Ironwall
    ['jarl', [159]],              // the Frost Hearth
    ['mute', [1319]],             // the Iron Adit
    ['choirbelow', [1384]],       // Cragseam
    ['bone-saint', [266]],        // Stag Undercroft
    ['barrowking', [13]],         // the Winter Minster
    ['trialchampion', [1247]],    // Oakgarth
    ['lastlord', [2194]],         // the Iron Ring
    // in the catalogue and not in the build yet
    ['pilgrimage', [2252]], ['bog-witch', [475]] ],   // Eagle Priory, Heronhithe. (The Hollow King of High Hall is not here: the Revenant Knight holds that seat)
  people: {
    0: ['tollmen', 'bailiffs', 'taxfarmer', 'men-at-arms', 'crossbowmen', 'deserter'],   // Sorrowric: a toll on each road, the men who bought it, the soldiers it pays, and those it has not paid
    1: ['tollmen', 'bailiffs', 'knifeman', 'cutpurses', 'fletcher'],            // the League: a chain across each road, debts collected, what a rich town draws, and the shot it hires
    2: ['sergeant', 'levy', 'deserter', 'crossbowmen'],                         // Yarrowmark: three garrisons, and a levy that was called for forty days
    3: ['lostsoldier', 'pitfighter', 'men-at-arms', 'poacher', 'footpad'],      // Aldricmark: the old king’s posted men, farmland, and garrisons that live by robbing
    4: ['flagellants', 'hangedmen', 'resurrection', 'madhermit', 'deserter'],   // Brockmere: a realm put out of the Church, where nobody may be buried
    5: ['flagellants', 'greysister', 'preacher', 'relic-thief', 'men-at-arms'], // the See: penitents, sisters, relic-sellers, and the bishop’s own army
    6: ['wight', 'hangedmen', 'grave-bride', 'drowned', 'fenlights'],           // the Barrow Realm: the dead
    7: ['reavers', 'tollmen', 'deserter', 'knifeman'] },                        // the Reaver Coast: Osric’s crews, his toll at Fen Crossing, and captains who take land without him
  rivals: [[0, 2], [0, 3], [0, 7], [4, 5], [5, 1], [5, 6]] } };
// HAND written onto a continent the generator made
function byHand(G) { const H = HAND[G.seed]; if (!H) return G; const wrong = [], put = (list, what, names) => { for (const id in names || {}) { const o = list[id], [was, now] = names[id]; if (!o || o[what] !== was) wrong.push(`${id} is ${o ? o[what] : 'missing'}, not ${was}`); else o[what] = now; } };
  put(G.sites, 'name', H.names.sites); put(G.lands, 'name', H.names.lands); put(G.realms, 'name', H.names.realms); put(G.realms, 'ruler', H.names.rulers);
  G.lords = H.lords.map(([foe, seats]) => ({ foe, seats: seats.slice() })); for (const f of G.lords) for (const v of f.seats) if (!G.sites[v] || G.sites[v].kind !== 'lord') wrong.push(`${v} is not a seat, and ${f.foe} should hold it`);
  for (const id in H.people || {}) { if (!G.realms[id]) wrong.push(id + ' is no realm, and has people'); else G.realms[id].people = H.people[id].slice(); }
  for (const [a, b] of H.rivals || []) { if (!G.realms[a] || !G.realms[b] || a === b) wrong.push(`${a} and ${b} cannot be rivals`); else { G.realms[a].rivals.push(b); G.realms[b].rivals.push(a); } } for (const r of G.realms) r.rivals.sort((a, b) => a - b);
  if (wrong.length) throw new Error('HAND does not fit the continent of seed ' + G.seed + ': ' + wrong.join('; ')); return G; }
// the continent of a seed as it is baked
const continent = (seed, o) => byHand(World.make(seed, o));
module.exports = { HAND, byHand, continent };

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
