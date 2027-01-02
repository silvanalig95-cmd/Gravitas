// Gravitas — applies the table of names, design/world/renames.json, to everything that carries a name.
//
//   node design/world/apply-renames.js            applies the table, rebuilds what is generated, and lists every old name that is still found
//   node design/world/apply-renames.js --check    changes nothing: only lists where an old name is still found (exit 1 if any is)
//   node design/world/apply-renames.js --all      also changes the files that are left alone by default (HANDS_OFF below)
//   node design/world/apply-renames.js --no-build applies the table and does not run the generators
//
// What it does, in this order:
//   1. Every text file of the tree takes the new names in place: no line is moved, wrapped, or sorted. Left out are .git, .claude, node_modules,
//      art/final, art/spare, the Studio's program (art/studio/app, src, tests, tools), this script, the table, and the generator's stock of names
//      (play/game/world.js: the map is baked from it, and HAND in make-world.js renames what it makes).
//   2. A picture key of a named place is site/<slug of the name>: every such key moves with its name, in every file (prompt files, the edited prompts).
//   3. play/game/make-world.js: HAND[seed].names holds pairs [the generator's name, the name on the map]. The second of a pair takes the new name, a pair
//      is added for a name that the generator made and the table renames, and the rest of HAND (which refers to the map by name) takes the new names.
//   4. The generators run: the bake of the map, the game data, the list of pictures, and the pages that are written from the catalogues.
//   5. Every place where an old name is still found is printed.
//   A passage between the marks old-names:begin and old-names:end (in a comment) quotes old names on purpose: it is not changed and not listed.
// It is safe to run twice: the second run finds nothing to change. A file or an entry that was added after the table was written is handled
// like any other, because the script walks the tree and does not hold a list of files.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '../..'), TABLE = path.join(__dirname, 'renames.json'), ARGS = new Set(process.argv.slice(2));
const CHECK = ARGS.has('--check'), ALL = ARGS.has('--all'), BUILD = !ARGS.has('--no-build') && !CHECK;

// Folders that are never read; files that are never changed; files that are left alone unless --all is given (their names are listed at the end).
const SKIP_DIRS = ['.git', '.claude', 'node_modules', 'art/final', 'art/spare', 'art/studio/app', 'art/studio/src', 'art/studio/tests', 'art/studio/tools'];
const NEVER = ['design/world/renames.json', 'design/world/apply-renames.js', 'design/world/character-names.json', 'play/game/world.js'];
const HANDS_OFF = [/^design\/cards\/next\//, /^play\/game\/ui\/fight-view\.js$/, /^play\/game\/ui\/kit\.js$/, /^play\/game\/fight\.js$/];
// Written by a generator of step 4: the text pass leaves the first alone (the bake writes it whole), and changes the others so that they are right even where a generator stops.
const BAKED = ['play/game/data/world-map.js'];
const BINARY = /\.(png|jpe?g|webp|gif|ico|bmp|woff2?|ttf|otf|eot|pdf|zip|gz|7z|exe|dll|bin|mp3|ogg|wav|mp4|webm|psd|safetensors|ckpt|pt|pyc|lock)$/i;
// The generators, in order. `must` stops the script when it fails; the pages may fail their own checks and are then left as the text pass made them.
// Not run: play/game/data/make-places.js. On 29 December 2026 the game's copy of the twelve places was three flavour lines behind the catalogue, and a
// change of names should not bring other lines into the game. Its names are changed by the text pass. Run it yourself when the lines are wanted.
const GENERATORS = [
  ['play/game/make-world.js', [], true], ['play/game/data/build.js', [], true], ['art/studio/data/make-assets.js', [], true],
  ['design/cards/make-cards.js', [], false], ['design/cards/make-foes.js', [], false], ['design/world/make-events.js', [], false], ['design/world/make-places.js', [], false],
  ['design/world/make-rewards.js', [], false], ['design/world/make-concordance.js', [], false]];

const T = JSON.parse(fs.readFileSync(TABLE, 'utf8')), ROWS = T.names.filter(r => r.new !== 'keep' && !r.done /* EXPANSION 5b: an old name that has become a word of the rules */);
const slugOf = t => String(t || '').toLowerCase().replace(/^the\s+/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// ---- the pairs: what is looked for, and what stands there afterwards ----
// A name of several words is looked for without its article, so that "The Vale of Stagbridge" at the head of a sentence is found too. A name of one
// word after "the" (a river) is looked for with its article, in both cases, so that the plain English word is never touched: "the Sorrow", never "sorrow".
const PAIRS = new Map(), put = (a, b) => { if (a !== b && !PAIRS.has(a)) PAIRS.set(a, b); };
for (const r of ROWS) { const a = /^the (.+)$/.exec(r.old), b = /^the (.+)$/.exec(r.new);
  if (a && b && / /.test(a[1])) put(a[1], b[1]);
  else if (a) { put(r.old, r.new); put('The ' + a[1], r.new.replace(/^the /, 'The ')); }
  else put(r.old, r.new); }
for (const [a, b] of T.also || []) put(a, b);
// A word of a name that changes with it wherever it stands alone: "Stagbridge" in "the Vale of Stagbridge" is found by the city's own row.
const KEYS = [...PAIRS.keys()].sort((a, b) => b.length - a.length || (a < b ? -1 : 1));
const NAME_RE = new RegExp('(?<![A-Za-z\\u00C0-\\u024F])(' + KEYS.map(esc).join('|') + ')(?![a-z\\u00DF-\\u024F])', 'g');
const SLUGS = new Map(); for (const r of ROWS) if (r.on === 'site') { const a = slugOf(r.old), b = slugOf(r.new); if (a !== b) SLUGS.set(a, b); }
const SLUG_RE = SLUGS.size ? new RegExp('(site/)(' + [...SLUGS.keys()].sort((a, b) => b.length - a.length).map(esc).join('|') + ')(?![a-z0-9-])', 'g') : null;
// A page may quote the old names on purpose (the register says what a thing was called before). Such a passage stands between the marks
// `old-names:begin` and `old-names:end`, in a comment of the file's own kind, and is neither changed nor listed as left over.
const KEPT_RE = /old-names:begin[\s\S]*?(?:old-names:end|$)/g;
const quoted = text => { const out = []; let m; KEPT_RE.lastIndex = 0; while ((m = KEPT_RE.exec(text))) { out.push([m.index, m.index + m[0].length]); if (!m[0].length) break; } return out; };
// The generator's stock of names (play/game/world.js) is never changed, and a page may write that stock out (concordance.md does): a line that
// holds five or more old names, all of them of the stock, is the stock, and stays as it is.
const STOCK = new Set(); let stock = 0;
{ const f = path.join(ROOT, 'play/game/world.js'), text = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : ''; let m; NAME_RE.lastIndex = 0; while ((m = NAME_RE.exec(text))) { STOCK.add(m[1]); stock++; } }
const ofStock = line => { const names = new Set(line.match(NAME_RE) || []); return names.size >= 5 && [...names].every(n => STOCK.has(n)); };
const plain = text => { let out = text.split('\n').map(line => ofStock(line) ? line : line.replace(NAME_RE, m => PAIRS.get(m))).join('\n'); if (SLUG_RE) out = out.replace(SLUG_RE, (m, p, s) => p + SLUGS.get(s)); return out; };
const renamed = text => { if (!text.includes('old-names:begin')) return plain(text); let out = '', at = 0; for (const [a, b] of quoted(text)) { out += plain(text.slice(at, a)) + text.slice(a, b); at = b; } return out + plain(text.slice(at)); };

// ---- the files ----
const rel = f => path.relative(ROOT, f).split(path.sep).join('/');
function walk(dir, out) { for (const e of fs.readdirSync(dir, { withFileTypes: true })) { const f = path.join(dir, e.name), r = rel(f);
    if (e.isSymbolicLink()) continue; if (e.isDirectory()) { if (!SKIP_DIRS.includes(r)) walk(f, out); } else if (e.isFile() && !BINARY.test(e.name)) out.push(r); } return out; }
function read(r) { const b = fs.readFileSync(path.join(ROOT, r)); if (b.length > 40e6 || b.subarray(0, 8192).includes(0)) return null; const t = b.toString('utf8'); return t.includes('\uFFFD') && !b.includes(Buffer.from('\uFFFD')) ? null : t; }
const handsOff = r => !ALL && HANDS_OFF.some(x => x.test(r));

// ---- play/game/make-world.js: the pairs of HAND ----
// The text between `names: {` and its closing brace is the pairs; everything else in the file refers to the map by the names it has now.
function closing(text, open) { let depth = 0, quote = null; for (let i = open; i < text.length; i++) { const c = text[i];
    if (quote) { if (c === '\\') i++; else if (c === quote) quote = null; } else if (c === '\'' || c === '"' || c === '`') quote = c;
    else if (c === '{' || c === '[') depth++; else if (c === '}' || c === ']') { if (--depth === 0) return i; } } return -1; }
const PAIR_RE = /\[\s*'((?:[^'\\]|\\.)*)'\s*,\s*'((?:[^'\\]|\\.)*)'\s*\]/g;
function makeWorld(text) { const at = text.search(/\bnames:\s*\{/); if (at < 0) return { text: renamed(text), added: 0, kept: [] };
  const open = text.indexOf('{', at), end = closing(text, open); let block = text.slice(open, end + 1); const firsts = [];
  const full = new Map(); for (const r of ROWS) if (r.on) full.set(r.on + '|' + r.old, r.new);   // whole names of the map, old to new
  const LISTS = { realms: 'realm', rulers: 'ruler', lands: 'land', sites: 'site', rivers: 'river', lakes: 'lake' }; let added = 0;
  for (const [list, on] of Object.entries(LISTS)) { const want = ROWS.filter(r => r.on === on); let m = new RegExp('\\b' + list + ':\\s*\\[').exec(block);
    if (!m) { if (!want.length) continue; const last = block.lastIndexOf('}'), before = block.slice(0, last).replace(/\s+$/, ''); block = before + (/[,{]$/.test(before) ? '' : ',') + '\n    ' + list + ': [] }'; m = new RegExp('\\b' + list + ':\\s*\\[').exec(block); }
    const a = block.indexOf('[', m.index), b = closing(block, a); let body = block.slice(a + 1, b); const have = new Set(), now = new Set();
    body = body.replace(PAIR_RE, (all, was, name) => { firsts.push(was); have.add(was); const to = full.get(on + '|' + name) || name; now.add(to); return to === name ? all : all.replace(/'((?:[^'\\]|\\.)*)'\s*\]$/, () => '\'' + to + '\']'); });
    const more = want.filter(r => !have.has(r.old) && !now.has(r.new)).map(r => `['${r.old}', '${r.new}']`); added += more.length;
    if (more.length) { const lines = []; for (let i = 0; i < more.length; i += 6) lines.push('      ' + more.slice(i, i + 6).join(', ')); body = body.replace(/\s+$/, '') + (body.trim() ? ',' : '') + '\n' + lines.join(',\n'); }
    block = block.slice(0, a + 1) + body + block.slice(b); }
  return { text: renamed(text.slice(0, open)) + block + renamed(text.slice(end + 1)), added, firsts }; }
// The generator's own names stand first in each pair, and are not old names left behind: where they stand in the file, as [from, to].
function firstsOf(text) { const at = text.search(/\bnames:\s*\{/), out = []; if (at < 0) return out; const open = text.indexOf('{', at), end = closing(text, open), block = text.slice(open, end + 1); let m; PAIR_RE.lastIndex = 0;
  while ((m = PAIR_RE.exec(block))) out.push([open + m.index, open + m.index + m[0].indexOf(m[1]) + m[1].length + 1]); return out; }

// ---- 1 to 3: the text ----
const files = walk(ROOT, []).sort(), changed = [], left = [];
if (!CHECK) for (const r of files) { if (NEVER.includes(r) || BAKED.includes(r) || handsOff(r)) continue; const text = read(r); if (text == null) continue;
    const out = r === 'play/game/make-world.js' ? makeWorld(text).text : renamed(text); if (out !== text) { fs.writeFileSync(path.join(ROOT, r), out); changed.push(r); } }
if (!CHECK) console.log(`names: ${ROWS.length} of ${T.names.length} rows change a name; ${PAIRS.size} forms and ${SLUGS.size} picture keys are looked for; ${changed.length} files changed` + (changed.length ? ':\n  ' + changed.join('\n  ') : '.'));

// ---- 4: what is generated ----
let failed = 0;
if (BUILD) { console.log('\nrebuilding:');
  for (const [script, args, must] of GENERATORS) { if (!fs.existsSync(path.join(ROOT, script))) { console.log(`  ${script}: not there, left out`); continue; }
    const run = cp.spawnSync(process.execPath, [path.join(ROOT, script), ...args], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 }), tail = ((run.stdout || '') + (run.stderr || '')).trim().split('\n').pop().slice(0, 150);
    console.log(`  ${script}: exit ${run.status}  ${tail}`); if (run.status !== 0 && must) { console.error((run.stderr || run.stdout || '').slice(-3000)); console.error(`\n${script} failed: nothing after it was run.`); failed = 1; break; } }
  // the maps of the design folder are pictures of the names: drawn again where Playwright can be found
  if (!failed && fs.existsSync(path.join(ROOT, 'design/world/make-maps.js'))) for (const which of ['realms', 'lands', 'grades']) { const run = cp.spawnSync(process.execPath, [path.join(ROOT, 'design/world/make-maps.js'), which], { cwd: ROOT, encoding: 'utf8', timeout: 240000 });
    console.log(`  design/world/make-maps.js ${which}: ${run.status === 0 ? 'drawn again' : 'not drawn again (it needs Playwright, see its head): design/world/maps/' + which + '.png still shows the old names'}`); } }

// ---- 5: every place where an old name is still found ----
// Looked for again in every text file, the ones left alone included. Not looked for: the table, this script, the generator's stock, and the first name of each pair of HAND.
const again = walk(ROOT, []).sort(); let listed = 0; const off = [];
for (const r of again) { if (r === 'design/world/renames.json' || r === 'design/world/apply-renames.js' || r === 'play/game/world.js') continue; const text = read(r); if (text == null) continue;
  const firsts = (r === 'play/game/make-world.js' ? firstsOf(text) : []).concat(quoted(text)); let hits = [];
  const seek = (re, show) => { re.lastIndex = 0; let m; while ((m = re.exec(text))) { if (firsts.some(([a, b]) => m.index >= a && m.index < b)) continue; hits.push([text.slice(0, m.index).split('\n').length, show(m)]); } };
  seek(NAME_RE, m => m[1]); if (SLUG_RE) seek(SLUG_RE, m => m[0]);
  const lines = text.split('\n'), lists = new Set(hits.map(h => h[0]).filter(n => ofStock(lines[n - 1]))); listed += hits.filter(h => lists.has(h[0])).length; hits = hits.filter(h => !lists.has(h[0]));
  if (!hits.length) continue;
  const by = new Map(); for (const [line, name] of hits) by.set(name, (by.get(name) || []).concat(line)); const say = [...by].map(([name, lines]) => `${name} (line ${[...new Set(lines)].slice(0, 6).join(', ')}${new Set(lines).size > 6 ? ', …' : ''})`).join('; ');
  (HANDS_OFF.some(x => x.test(r)) ? off : left).push(`  ${r}: ${say}`); }
console.log('\nold names still found: ' + (left.length ? left.length + ' files\n' + left.join('\n') : 'none.'));
if (off.length) console.log(`\nold names in the files that are left alone (change them with --all when their own work is done): ${off.length} files\n` + off.join('\n'));
if (stock) console.log(`\nplay/game/world.js holds ${stock} old names in the generator's stock${listed ? `, and pages that list the stock repeat ${listed}` : ''}. They stay: the map is baked from that stock, and HAND renames what it makes.`);
process.exit(failed || (CHECK && (left.length || off.length) ? 1 : 0));
