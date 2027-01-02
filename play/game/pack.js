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
for (const f of ['fight.js', 'data/troubles.js', 'troubles.js', 'ui/living-view.js', 'ui/living-view.css', 'run.js', 'data/game.js', 'ui/kit.js', 'ui/kit.css', 'ui/voices.js', 'ui/music.js', 'ui/playing.js', 'ui/sound.js', 'data/strokes.js', 'ui/fight-shapes.js', 'ui/fight-fx.js', 'ui/fight-view.js', 'ui/fight-view.css', 'ui/run-view.js', 'ui/run-view.css']) copy(path.join(here, f), f);
for (const f of ['data/focus.js', 'data/kin.js', 'draft.js', 'gauntlet.js', 'data/x4e.js', 'x4e.js', 'ui/x4e-view.js', 'ui/x4e-view.css', 'ui/gauntlet-view.js', 'ui/gauntlet-view.css']) copy(path.join(here, f), f);   // gauntlet: the mode without a map
for (const f of ['data/x4f.js', 'x4f.js', 'ui/x4f-view.js', 'ui/x4f-view.css']) copy(path.join(here, f), f);   // EXPANSION 4F: the run of the Gauntlet
for (const f of ['data/x6a.js', 'x6a.js', 'ui/x6a-view.js', 'ui/x6a-view.css', 'data/x6b.js', 'x6b.js', 'x6b-land.js', 'ui/x6b-view.js', 'ui/x6b-view.css']) copy(path.join(here, f), f);   // EXPANSION 6a: the people and things of the Journey in the Gauntlet
copy(path.join(here, 'x5g.js'), 'x5g.js');   // EXPANSION 5G (added line)
copy(path.join(here, 'x5f.js'), 'x5f.js');   // EXPANSION 5F (added line): what its cards need of a fight
copy(path.join(here, 'lines.js'), 'lines.js');   // further lines for one thing, dealt by the run
copy(path.join(here, 'keepers.js'), 'keepers.js');   // KEEPERS (added line): the rules of keepers, days and strangers, which run.js reads when it loads
for (const f of ['deeds.js', 'ui/deeds-view.js', 'ui/deeds-view.css']) copy(path.join(here, f), f);   // THE HAND (added line): deeds, loads, ties and Renown (its data is in data/game.js)
for (const f of ['wanderers.js', 'ui/wanderers-view.js', 'ui/wanderers-view.css']) copy(path.join(here, f), f);   // THE ROAD (added line): people on the road and rivals (their data is in data/game.js)
for (const f of ['ways.js', 'ui/ways-view.js', 'ui/ways-view.css']) copy(path.join(here, f), f);   // THE WAYS (added line): how you travel, the leads and who is after you (their data is in data/game.js)
for (const f of ['orders.js', 'ui/orders-view.js', 'ui/orders-view.css']) copy(path.join(here, f), f);   // TRAVEL ORDERS (added line)
for (const f of ['realms.js', 'ui/realms-view.js', 'ui/realms-view.css']) copy(path.join(here, f), f);   // THE REALMS (added line): a land at peace, the empty seat, and what realms do (their data is in data/game.js)
for (const f of ['deaths.js', 'ui/deaths-view.js', 'ui/deaths-view.css']) copy(path.join(here, f), f);   // THE DEATHS (added line): rulers and lords who die without you (their data is in data/game.js)
for (const f of ['work.js', 'ui/work-view.js', 'ui/work-view.css']) copy(path.join(here, f), f);   // THE WORK (added line): followers with work, and work in camp (their data is in data/game.js)
for (const f of ['ordeal.js', 'ui/ordeal-view.js', 'ui/ordeal-view.css']) copy(path.join(here, f), f);   // EXPANSION 3O (added line): the Ordeals (their data is in data/game.js)
for (const f of ['ledger.js', 'data/ledger.js', 'ui/ledger-view.js', 'ui/ledger-view.css', 'img/chart/chart-ground.webp', 'img/chart/chart-marks.webp']) copy(path.join(here, f), f);   // THE LEDGER (added line): the book, and the two pictures of its chart
for (const f of ['ui/kettle-view.js', 'ui/kettle-view.css']) copy(path.join(here, f), f);   // EXPANSION 5b (added line): the Kettle of The Alembic on the fight screen
for (const f of ['editions.js', 'ui/editions.js', 'ui/editions.css', ...[0, 1, 2, 3, 4].map(t => `ui/frame-full-${t}.png`)]) copy(path.join(here, f), f);   // EDITIONS (added line): the rare looks of cards
for (const f of ['ui/bones-view.js', 'ui/bones-view.css']) copy(path.join(here, f), f);   // EXPANSION 5c (added line): the row of bones
for (const f of ['ui/sources.js', 'ui/sources.css']) copy(path.join(here, f), f);   // SOURCES (added line): the mark of a line from a real work
for (const f of ['ui/anims.js', 'ui/anims.css']) copy(path.join(here, f), f);   // ANIMATIONS (added line): the list of all fight animations
for (const f of ['voice-road.js', 'ui/voice-road.css']) copy(path.join(here, f), f);   // EXPANSION 3V (added line): the one line said outside of a fight
for (const f of ['ui/signs.js', 'ui/place-view.js', 'ui/place-view.css']) copy(path.join(here, f), f);   // THE PLACE (added line): the screen of a place and its large signs
// the map: the generator's dealer, what each site holds, the baked continent, and the painter
const noMap = []; for (const f of ['world.js', 'land.js', 'data/world-map.js', 'ui/map-roads.js', 'ui/map-view.js', 'ui/map-view.css']) { if (fs.existsSync(path.join(here, f))) copy(path.join(here, f), f); else noMap.push(f); }
if (noMap.length) throw new Error('Not there, and the game needs it: ' + noMap.join(', ') + (noMap.includes('data/world-map.js') ? '. Bake the map with node play/game/make-world.js <seed>.' : '.'));
for (const f of fs.readdirSync(path.join(here, 'ui', 'fonts'))) copy(path.join(here, 'ui', 'fonts', f), 'ui/fonts/' + f);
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
// The placeholders are some 170 tiny pictures. They travel in one file, because a hosted page may hold 512 files at most and the painted
// pictures need the room. The page asks for a path as before and gets the picture itself. The name in the picture's type keeps two
// placeholders with the same content apart: the game tells things apart by their picture.
const LOOK = 'const art = (kind, id, tier) =>'; if (page.split(LOOK).length !== 2) throw new Error('index.html no longer defines its pictures with "' + LOOK + '"');
const PTAG = '<script src="art/placeholders.js"></script>', pix = {}, keep = (from, f) => { pix[f] = `data:image/png;name=${encodeURIComponent(f.replace(/[^a-z0-9]+/gi, '-'))};base64,${fs.readFileSync(from).toString('base64')}`; };
for (const f of fs.readdirSync(path.join(here, 'img', 'places'))) keep(path.join(here, 'img', 'places', f), 'img/places/' + f);
fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, 'index.html'), page.replace("'../../art/'", "'art/'")
  .replace(LOOK, 'const PIX = window.GRAVITAS_PIX || {}, art = (...a) => { const f = artFile(...a); return f && (PIX[f] || f); };\nconst artFile = (kind, id, tier) =>')
  .replace(FTAG, PTAG + (finals ? '\n' + FTAG.replace('../../art/', 'art/') : ''))); n++;
const want = new Set(), add = (kind, id, tier) => { if (id == null) return; want.add(kind === 'item' ? `items/${RANK[tier || 0]}/${id}.png` : `${kind}s/${id}.png`); };
for (const h of Object.values(G.heroes)) add('figure', h.fig);
for (const f of Object.values(G.foes)) add('figure', f.fig);
for (const e of G.events) add('figure', e.who);
for (const s of Object.values(G.services)) add('figure', s.who);
for (const k of ((G.keepers || {}).KEEPERS || []).concat((G.strangers || {}).STRANGERS || [])) add('figure', k.stand);   // KEEPERS (added line): the figure that stands in for a keeper or a stranger until their own picture is painted
for (const k of ((G.wanderers || {}).PEOPLE || []).concat((G.wanderers || {}).RIVALS || [])) add('figure', k.stand);   // THE ROAD (added line): the figure that stands in for somebody until their own picture is painted
for (const h of (G.ways || {}).HUNTERS || []) add('figure', h.stand); for (const l of (G.leads || {}).LEADS || []) { add('event', l.art.replace('event/', '')); add('place', 'lead-' + l.id); for (const s of l.steps) { add('figure', s.stand); add('figure', 'lead-' + l.id); } }   // THE WAYS (added line): the same for a pursuer, and for whoever knows more of a lead and the place itself
for (const f of Object.values(G.followers)) add('figure', f.who);
for (const p of Object.values(G.places)) for (const l of p.locations || []) add('figure', l.who);
for (const g of Object.values(G.gear)) add('item', g.art, g.tier);
for (const c of Object.values(G.cards)) add('card', c.art);
for (const f of [...want].sort()) { const from = path.join(art, f); if (fs.existsSync(from)) keep(from, 'art/' + f); else missing.push(f); }
fs.mkdirSync(path.join(out, 'art'), { recursive: true }); fs.writeFileSync(path.join(out, 'art', 'placeholders.js'), '// The placeholder pictures of the game, written by pack.js.\nwindow.GRAVITAS_PIX = ' + JSON.stringify(pix) + ';\n'); n++;
const size = (function walk(d) { return fs.readdirSync(d, { withFileTypes: true }).reduce((a, e) => a + (e.isDirectory() ? walk(path.join(d, e.name)) : fs.statSync(path.join(d, e.name)).size), 0); })(out);
console.log(`${out}: ${n} files, ${(size / 1048576).toFixed(1)} MB, ${Object.keys(pix).length} placeholders in one file${finals ? `, ${finals} finished pictures` : ''}`); if (n > 512) console.log(`Careful: a hosted page may hold 512 files, and this is ${n}.`); if (missing.length) console.log('Pictures the data names that are not there: ' + missing.join(', '));
