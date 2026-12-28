// Gravitas — bakes the map. The game does not make its continent when a run starts: it loads the one this script wrote.
//
//   node play/game/make-world.js <seed>     makes the continent of that seed and writes it to play/game/data/world-map.js
//   node play/game/make-world.js            makes the continent of the seed the file already holds (after a change to the generator)
//
// The file is a node module and, in a browser, the global GravitasMap. World.load(GravitasMap) gives the geography G, and
// World.deal(G, runSeed) the world of a run. MAP.md is the contract.
const fs = require('fs'), path = require('path'), World = require('./world.js');
const out = path.join(__dirname, 'data', 'world-map.js');
let seed = Number(process.argv[2]);
if (!Number.isInteger(seed) || seed <= 0) { try { seed = require(out).seed; } catch (e) { seed = 0; } }
if (!Number.isInteger(seed) || seed <= 0) { console.error('usage: node play/game/make-world.js <seed>   (a whole number above 0)'); process.exit(1); }

const t0 = Date.now(); let said = '';
const G = World.make(seed, { onProgress: (share, what) => { if (what !== said) { said = what; console.log(String(Math.round(share * 100)).padStart(3) + '%  ' + what); } } });
const baked = World.bake(G), keys = Object.keys(baked);
const text = '// Gravitas — the map, baked by play/game/make-world.js from seed ' + seed + '. Not written by hand: change the generator or the seed and bake again.\n' +
  '(function (root) {\nconst MAP = {\n' + keys.map(k => JSON.stringify(k) + ': ' + JSON.stringify(baked[k])).join(',\n') + '\n};\n' +
  "if (typeof module !== 'undefined' && module.exports) module.exports = MAP; else root.GravitasMap = MAP;\n})(typeof self !== 'undefined' ? self : this);\n";
fs.writeFileSync(out, text);

// what was written must give back exactly what was made
delete require.cache[require.resolve(out)];
const again = World.bake(World.load(require(out)));
if (JSON.stringify(again) !== JSON.stringify(baked)) { console.error('the file does not give back the continent that was made'); process.exit(1); }
const kinds = {}; for (const l of G.lands) kinds[l.kind] = (kinds[l.kind] || 0) + 1;
console.log('seed ' + seed + ': ' + G.sites.length + ' sites, ' + G.edges.length + ' ways, ' + G.lands.length + ' lands, ' + G.realms.length + ' realms, ' + G.starts.length + ' places to begin');
console.log(Object.keys(kinds).sort().map(k => k + ' ' + kinds[k]).join(', '));
console.log(G.realms.map(r => r.name + ' (' + r.ruler + ')').join('; '));
console.log(path.relative(process.cwd(), out) + ': ' + Math.round(text.length / 1024) + ' KB, in ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
