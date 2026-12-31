// Checks the book of lore. Run from anywhere:  nice -n 10 node design/world/lore/check.js [--names]
//   links     every [[file#Heading]] leads to a heading, or to a name in bold, of that file
//   persons   nobody acts before birth or after death (rows of the table of years and dated entries of history.md), parents and reigns are possible
//   register  every proper name in the book stands in register.md
//   names     no new name is too close to another (rule of NAMES.md section 0); shown in full with --names
//   places    every place of the table in places.md is on the map, every named site of the map is in the table
//   text      straight quotes, words the brief forbids, links that were never closed
'use strict';
const fs = require('fs'), path = require('path');
const HERE = __dirname, WORLD = path.join(HERE, '..'), ROOT = path.join(HERE, '..', '..', '..');
const TODAY = 600, show = process.argv.includes('--names');
const read = f => fs.readFileSync(f, 'utf8');
const files = fs.readdirSync(HERE).filter(f => f.endsWith('.md') && f !== 'STATE.md');
const text = Object.fromEntries(files.map(f => [f.slice(0, -3), read(path.join(HERE, f))]));
const wrong = [], note = [];
const say = (kind, where, what) => wrong.push(`${kind}: ${where}: ${what}`);
const norm = s => s.toLowerCase().replace(/[*`]/g, '').replace(/\s+/g, ' ').trim();

// ---- links
const targets = {};
for (const [f, t] of Object.entries(text)) {
  const T = targets[f] = [];
  for (const m of t.matchAll(/^#{1,6} (.+)$/gm)) T.push(norm(m[1]));
  for (const m of t.matchAll(/\*\*([^*\n]+)\*\*/g)) T.push(norm(m[1]));
}
let links = 0;
for (const [f, t] of Object.entries(text)) {
  if ((t.match(/\[\[/g) || []).length !== (t.match(/\]\]/g) || []).length) say('text', f, 'a link is not closed');
  for (const m of t.matchAll(/\[\[([^\]]+)\]\]/g)) {
    links++;
    let [to, head] = m[1].split('|')[0].split('#'); to = to || f;
    if (!targets[to]) { say('link', f, `no file ${to}.md for [[${m[1]}]]`); continue; }
    if (!head) continue;
    const h = norm(head);
    if (!targets[to].some(x => x === h || (x.startsWith(h) && !/[a-z]/.test(x[h.length])))) say('link', f, `[[${m[1]}]] leads nowhere`);
  }
}

// ---- persons
const persons = {};
const P = (text.persons || '').split(/^### /m).slice(1);
for (const b of P) {
  const [name, line] = [b.split('\n')[0].trim(), b.split('\n')[1] || ''];
  if (!line.startsWith('*')) { if (!/^(Other people|Rivals)/.test(name)) note.push(`persons: ${name} has no line of years`); continue; }
  const y = r => { const m = line.match(r); return m ? +m[1] : null; };
  persons[name] = { born: y(/born (?:about |before |after )?(\d+)/), died: y(/died (?:about |before |after )?(\d+)/), walks: /· walks/.test(line), alive: /· alive/.test(line), line };
  const p = persons[name];
  if (p.alive && p.died) say('person', name, 'is alive and has died');
  if (!p.alive && !p.died && !/open|gone|not known|unknown/.test(line)) note.push(`persons: ${name} is neither alive nor dead`);
  if (p.born && p.died && (p.died < p.born || p.died - p.born > 90)) say('person', name, `born ${p.born}, died ${p.died}`);
  if (p.alive && p.born && TODAY - p.born > 95) say('person', name, `is ${TODAY - p.born} years old`);
  const r = line.match(/since (\d{3})/); if (r && p.born && +r[1] < p.born) say('person', name, 'reigns before birth');
}
const H = text.history || '';
const rows = [];
for (const m of H.matchAll(/^\| (\d+) \| (\d+) \| (.+) \|$/gm)) { rows.push([+m[1], m[3]]); if (+m[1] + +m[2] !== TODAY && +m[1] > 1) say('years', 'history', `${m[1]} was not ${m[2]} years ago`); }
for (const m of H.matchAll(/^- \*\*(\d+)\*\* · (.+)$/gm)) rows.push([+m[1], m[2]]);
for (const [year, t] of rows) for (const part of t.split(' · ')) for (const m of part.matchAll(/\[\[persons#([^\]|]+)/g)) {
  const p = persons[m[1]]; if (!p) continue;
  if (p.born && year < p.born) say('years', String(year), `${m[1]} was born in ${p.born}`);
  if (p.died && year > p.died && !p.walks) note.push(`years: ${year} names ${m[1]}, who died in ${p.died} (all right if it only speaks of him): ${part.slice(0, 90)}`);
}

// ---- the map
const MAPF = path.join(ROOT, 'play/game/data/world-map.js');
let sites = new Set();
if (fs.existsSync(MAPF)) {
  const s = read(MAPF), i = s.indexOf('"sites"'), cut = i < 0 ? s : s.slice(i);
  for (const m of cut.matchAll(/,"([^"]+)"\]/g)) sites.add(m[1].replace(/^./, c => c.toUpperCase()));
  const table = new Set([...(text.places || '').matchAll(/^\| \*\*([^*]+)\*\* \| (?:city|town|village|seat|pass|ferry|bridge) \|/gm)].map(m => m[1]));
  for (const n of table) if (!sites.has(n)) say('place', 'places', `${n} is not on the map`);
  for (const n of sites) if (/^(The )?[A-Z]/.test(n) && !table.has(n) && !/^(Halberdiers|Fevered|Footpad|Bier|Confessor|Crows|Kinsman)$/.test(n)) say("place", "places", `${n} is on the map and not in the table`);
  if (table.size < 200) say('place', 'places', `only ${table.size} places in the table`);
}

// ---- names
const COMMON = new Set(), caps = new Map();
for (const [f, t0] of Object.entries(text)) {
  if (f === 'register' || f === 'README' || f === 'conflicts') continue;
  // sources and patterns speak of our own world
  const t = t0.split('\n').filter(l => !/^Pattern:|^> \*|^> [A-Z][^“]*tr\. /.test(l)).join('\n').replace(/\*[^*\n]+\*,? (?:under \d+, )?(?:tr\.|ed\.|vol\.)[^.\n]*\.[^.\n]*\./g, ' ');
  for (const m of t.matchAll(/[A-Za-z\u00c0-\u017f]+/g)) {
    const w = m[0], before = t.slice(Math.max(0, m.index - 2), m.index);
    // a capital in the middle of a sentence is a name; one at its beginning may be anything
    if (/^[a-z]/.test(w)) COMMON.add(w); else if (/^[A-Z][a-z]{2,}$/.test(w) && /([a-z0-9,;)’] |#|\[)$/.test(before)) { if (!caps.has(w)) caps.set(w, new Set()); caps.get(w).add(f); }
  }
}
// words with a capital that are no names of this land: the calendar, sources, words of the game, titles of hooks
const NOT = new Set(('God January February April June July September October November December Monday Tuesday Tuesdays Thursday Friday Fridays Saturday Sunday Sundays Easter Lammas Yule Laud Prime ' +
  'Scotch Pappity Stampoy Thomas Preston Gadelica Carmichael Exoniensis Thorpe Goodman Paris Power Bateson Baildon Baron Canterbury Tales Grand ' +
  'Nerve Terror Penitent Effort Loft Bleeder Burden Sir Mistress Preacher Pasture Unlucky Flayed Rivals Lesser Ashen Washer Ebb').split(' '));
const reg = text.register || '';
const inReg = new Set([...reg.matchAll(/[A-Za-z]+/g)].map(m => m[0]));
const unknown = [...caps].filter(([w, f]) => !COMMON.has(w.toLowerCase()) && !inReg.has(w) && !NOT.has(w) && !(f.size === 1 && f.has('hooks')));
for (const [w, fs_] of unknown) say('register', [...fs_].join(', '), `${w} is not in register.md`);

const lev = (a, b) => { a = a.toLowerCase(); b = b.toLowerCase(); const p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { let l = p[0]; p[0] = i; for (let j = 1; j <= b.length; j++) { const t = p[j]; p[j] = Math.min(p[j] + 1, p[j - 1] + 1, l + (a[i - 1] !== b[j - 1])); l = t; } } return p[b.length]; };
const OLD = new Map();
try { for (const r of JSON.parse(read(path.join(WORLD, 'renames.json'))).names) for (const w of ((!r.new || r.new === 'keep') ? r.old : r.new).split(/[^A-Za-z]+/)) if (/^[A-Z][a-z]{2,}$/.test(w)) OLD.set(w, r.sound || ''); } catch (e) { note.push('names: renames.json could not be read'); }
const newNames = [...reg.matchAll(/^\| \*\*([^*]+)\*\* \| (person|house|place, gone)[^|]*\| ([^|]*)\|/gm)].map(m => [m[1].split(/[ ,]/)[0], m[3]]).filter(([w]) => /^[A-Z][a-z]{3,}$/.test(w) && !OLD.has(w));
const seen = new Map(); let close = 0;
for (const [w, sound] of newNames) {
  if (seen.has(w)) continue; const hi = /high|Aldricmark|Barrow|older/.test(sound);
  for (const [o, s] of [...OLD, ...seen]) { if (o === w || (hi && /high|Aldricmark|Barrow|older/.test(s))) continue; const need = Math.min(o.length, w.length) < 6 ? 2 : 3; if (lev(o, w) < need) { close++; if (show) note.push(`names: ${w} is close to ${o}`); } }
  seen.set(w, sound);
}

// ---- the text itself
const BAD = /\b(okay|gun|musket|pistol|cannon|powder keg|engine|electric|minute hand|percent|psychology|bureaucrat\w*|economy|technolog\w*|Westeros|Mordor|Gondor|Hogwarts|zombie\w*)\b/i;
let words = 0;
for (const [f, t] of Object.entries(text)) {
  words += t.split(/\s+/).length;
  if (/[a-z]'[a-z]|"\w/.test(t.replace(/`[^`]*`/g, ''))) say('text', f, 'straight quotes: ' + (t.replace(/`[^`]*`/g, '').match(/.{12}([a-z]'[a-z]|"\w).{12}/) || [''])[0]);
  if (f !== 'conflicts' && f !== 'README') { const m = t.match(BAD); if (m) say('text', f, `“${m[0]}”`); }
}

console.log(`${files.length} files, about ${words} words, ${links} links, ${Object.keys(persons).length} persons, ${sites.size} named places, ${close} names close to another (--names shows them)`);
if (note.length) console.log('\nTo look at:\n' + note.map(n => '  ' + n).join('\n'));
if (wrong.length) { console.log('\nWrong:\n' + wrong.map(n => '  ' + n).join('\n')); process.exitCode = 1; } else console.log('\nNothing wrong.');
