// Gravitas — puts the game and only the pictures it uses into one folder that can be opened or hosted as it is.
//   node play/game/pack.js [folder]        (default: play/game/dist, which git ignores)
// Run data/build.js first if a catalogue changed.
'use strict';
const fs = require('fs'), path = require('path');
const here = __dirname, art = path.join(here, '..', '..', 'art'), out = path.resolve(process.argv[2] || path.join(here, 'dist'));
const G = require('./data/game.js').DATA, RANK = ['common', 'uncommon', 'rare', 'rare', 'rare'];
const copy = (from, to) => { fs.mkdirSync(path.dirname(path.join(out, to)), { recursive: true }); fs.copyFileSync(from, path.join(out, to)); n++; };
let n = 0; const missing = [];
fs.rmSync(out, { recursive: true, force: true });
for (const f of ['fight.js', 'run.js', 'data/game.js', 'ui/kit.js', 'ui/kit.css', 'ui/fight-view.js', 'ui/fight-view.css', 'ui/run-view.js', 'ui/run-view.css']) copy(path.join(here, f), f);
// the map: the generator's dealer, what each site holds, the baked continent, and the painter
const noMap = []; for (const f of ['world.js', 'land.js', 'data/world-map.js', 'ui/map-view.js', 'ui/map-view.css']) { if (fs.existsSync(path.join(here, f))) copy(path.join(here, f), f); else noMap.push(f); }
if (noMap.length) console.log('Not there, so this pack plays the old flow of places and not the map: ' + noMap.join(', ') + (noMap.includes('data/world-map.js') ? '. Bake the map with node play/game/make-world.js <seed>.' : '.'));
for (const f of fs.readdirSync(path.join(here, 'ui', 'fonts'))) copy(path.join(here, 'ui', 'fonts', f), 'ui/fonts/' + f);
for (const f of fs.readdirSync(path.join(here, 'img', 'places'))) copy(path.join(here, 'img', 'places', f), 'img/places/' + f);
// the page finds its pictures beside it here, not two folders up
const page = fs.readFileSync(path.join(here, 'index.html'), 'utf8'); if (!page.includes("'../../art/'")) throw new Error('index.html no longer names ../../art/');
// The finished pictures (art/final, written by the Art Studio): the list and every picture it names, where there are any. The page reads
// the list beside it; a pack without finished pictures does not ask for one. records.json is the Studio's own and stays behind.
const fin = path.join(art, 'final'), FTAG = '<script src="../../art/final/manifest.js" onerror="void 0"></script>'; if (!page.includes(FTAG)) throw new Error('index.html no longer reads ../../art/final/manifest.js');
let finals = 0; if (fs.existsSync(path.join(fin, 'manifest.js'))) { const w = {}; try { new Function('window', fs.readFileSync(path.join(fin, 'manifest.js'), 'utf8'))(w); } catch (e) { missing.push('final/manifest.js (cannot be read: ' + e.message + ')'); }
  const pics = (w.GRAVITAS_FINAL && w.GRAVITAS_FINAL.pictures) || {};   // a thing may have several pictures: the others are listed under "more"
  for (const k of Object.keys(pics).sort()) for (const one of [pics[k]].concat(pics[k].more || [])) { const f = String((one && one.file) || ''), from = path.resolve(fin, f);
    if (f && from.startsWith(fin + path.sep) && fs.existsSync(from)) { copy(from, 'art/final/' + f); finals++; } else missing.push('final/' + (f || k)); }
  if (finals) copy(path.join(fin, 'manifest.js'), 'art/final/manifest.js'); }
fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, 'index.html'), page.replace("'../../art/'", "'art/'").replace(FTAG, finals ? FTAG.replace('../../art/', 'art/') : '')); n++;
const want = new Set(), add = (kind, id, tier) => { if (id == null) return; want.add(kind === 'item' ? `items/${RANK[tier || 0]}/${id}.png` : `${kind}s/${id}.png`); };
for (const h of Object.values(G.heroes)) add('figure', h.fig);
for (const f of Object.values(G.foes)) add('figure', f.fig);
for (const e of G.events) add('figure', e.who);
for (const s of Object.values(G.services)) add('figure', s.who);
for (const f of Object.values(G.followers)) add('figure', f.who);
for (const p of Object.values(G.places)) for (const l of p.locations || []) add('figure', l.who);
for (const g of Object.values(G.gear)) add('item', g.art, g.tier);
for (const c of Object.values(G.cards)) add('card', c.art);
for (const f of [...want].sort()) { const from = path.join(art, f); if (fs.existsSync(from)) copy(from, 'art/' + f); else missing.push(f); }
const size = (function walk(d) { return fs.readdirSync(d, { withFileTypes: true }).reduce((a, e) => a + (e.isDirectory() ? walk(path.join(d, e.name)) : fs.statSync(path.join(d, e.name)).size), 0); })(out);
console.log(`${out}: ${n} files, ${(size / 1048576).toFixed(1)} MB${finals ? `, ${finals} finished pictures` : ''}`); if (missing.length) console.log('Pictures the data names that are not there: ' + missing.join(', '));
