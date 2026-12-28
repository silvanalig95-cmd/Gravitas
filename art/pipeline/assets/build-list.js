#!/usr/bin/env node
/*
 * build-list.js: the list of every picture Gravitas needs.
 *
 *   node art/pipeline/assets/build-list.js              read the data, write list/assets.json and list/assets.csv
 *   node art/pipeline/assets/build-list.js --check      read and count only, write nothing
 *   node art/pipeline/assets/build-list.js --set play   only what the first build's data holds (play/game/data)
 *   node art/pipeline/assets/build-list.js --set design only the design catalogue (design/)
 *   node art/pipeline/assets/build-list.js --root <folder> --out <folder>
 *
 * It needs nothing but node. It changes nothing outside --out (default: list/ beside this file).
 *
 * To point it at other data, change SOURCES below (one line per file) and, for a
 * file of a new shape, PLAY_EXPORTS (which export holds which class of picture).
 * See ../ASSETS.md for what the fields mean.
 */
'use strict';
const fs = require('fs');
const path = require('path');

/* ------------------------------------------------------------------ what to read */

// One line per data file. `set` says which list it belongs to: the design catalogue, or the first build.
// `read` names the reader below. A file that is missing or does not load is skipped with a message.
// Where two files describe the same picture, the file named first here wins.
// design/cards/ is the newer card set. The older catalogue's cards are read only as a fallback, when
// design/cards/cards.js gave none (`cards: 'fallback'`; true = always, false = never). Its enemies are
// still read, because the places name some that design/cards/foes.js does not hold yet.
const SOURCES = [
  { set: 'design', file: 'design/cards/cards.js', read: 'designCards' },
  { set: 'design', file: 'design/combat/catalogue.js', read: 'designCatalogue', cards: 'fallback', foes: true },
  { set: 'design', file: 'design/cards/foes.js', read: 'designFoes' },
  { set: 'design', file: 'design/world/places.js', read: 'designPlaces' },
  { set: 'design', file: 'design/world/events.js', read: 'designEvents' },
  { set: 'design', file: 'design/world/rewards.js', read: 'designRewards' },
  { set: 'design', file: 'design/world/quests.js', read: 'designQuests' },
  { set: 'play', folder: 'play/game/data', read: 'playData' },   // every data file in the folder (not make-*, check-*, build-*, test-*)
];

// For the first build's data: which export holds which class. A file may hold several.
// An export that is not named here is reported and skipped; add it when the build's data settles.
const PLAY_EXPORTS = {
  PLACES: 'place', KINDS: 'place',
  CARDS: 'card', ENEMY_CARDS: 'enemy-card', BURDENS: 'card',
  ENEMIES: 'figure', FOES: 'figure', CHARACTERS: 'figure', HEROES: 'figure',
  EVENTS: 'event', ENTRIES: 'event',
  GEAR: 'item', RELICS: 'item', ITEMS: 'item',
  FOLLOWERS: 'follower',
  SERVICES: 'people',          // no picture of their own: the person at the door (`who`) is a figure
  TRAITS: null, STATES: null, PLACE_SERVICES: null, PRICES: null,   // null: known, and no picture
};

// Size per class. `paint` is what ComfyUI is asked for, `show` what the game's screen gives it today
// (CSS pixels in the drafts), `keep` the size to store in the game (twice the shown size, for sharp screens).
const CLASSES = {
  card:       { aspect: '1:1',  paint: [1024, 1024], show: [192, 192], keep: [384, 384] },
  figure:     { aspect: '3:4',  paint: [864, 1152],  show: [96, 128],  keep: [384, 512] },
  follower:   { aspect: '3:4',  paint: [864, 1152],  show: [96, 128],  keep: [384, 512] },
  item:       { aspect: '1:1',  paint: [1024, 1024], show: [96, 96],   keep: [256, 256] },
  place:      { aspect: '12:5', paint: [1536, 640],  show: [728, 300], keep: [1536, 640] },
  background: { aspect: '12:5', paint: [1536, 640],  show: [1600, 560], keep: [1920, 800] },
  event:      { aspect: '3:2',  paint: [1216, 832],  show: [608, 416], keep: [1216, 832] },
};

/* ------------------------------------------------------------------ small tools */

const args = process.argv.slice(2);
const flag = (name) => args.includes('--' + name);
const value = (name, fallback) => { const i = args.indexOf('--' + name); return i >= 0 && args[i + 1] ? args[i + 1] : fallback; };
const HERE = __dirname;
const ROOT = path.resolve(value('root', path.join(HERE, '..', '..', '..')));
const OUT = path.resolve(value('out', path.join(HERE, 'list')));
const ONLY = value('set', null);
const CHECK = flag('check');
if (flag('help') || flag('h')) { console.log(fs.readFileSync(__filename, 'utf8').split('*/')[0].replace(/^#!.*\n\/\*\n?/, '')); process.exit(0); }
if (ONLY && !['design', 'play'].includes(ONLY)) { console.error('--set takes "design" or "play", not "' + ONLY + '".'); process.exit(2); }

const messages = [];
let filesRead = 0;
const say = (text) => { messages.push(text); };
const clean = (text) => String(text).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[’'`]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const plain = (text) => (text == null ? '' : String(text).replace(/\s+/g, ' ').trim());
const noThe = (name) => plain(name).replace(/^(the|a|an)\s+/i, '');
const entries = (thing) => Array.isArray(thing)
  ? thing.map((v, i) => [v && (v.id || v.key) || String(i), v])
  : Object.entries(thing || {});

function load(file) {
  const full = path.join(ROOT, file);
  if (!fs.existsSync(full)) { say('skipped ' + file + ': the file is not there (yet).'); return null; }
  try { const api = require(full); filesRead++; return api; }
  catch (error) { say('skipped ' + file + ': it does not load (' + String(error.message).split('\n')[0] + ').'); return null; }
}

// The placeholder pictures: their `shows` lines are the best subject lines there are today.
const placeholders = {};
(function readManifest() {
  const file = path.join(ROOT, 'art', 'manifest.json');
  if (!fs.existsSync(file)) { say('art/manifest.json is not there: no placeholder pictures to take subject lines from.'); return; }
  try {
    for (const p of JSON.parse(fs.readFileSync(file, 'utf8')).pictures || []) {
      if (!placeholders[p.id] || p.rank === 'common') placeholders[p.id] = p;   // items come in three ranks: one line each
    }
  } catch (error) { say('art/manifest.json does not read (' + error.message + ').'); }
})();
const GROUP_CLASS = { figures: 'figure', items: 'item', cards: 'card', misc: 'event' };

/* ------------------------------------------------------------------ the list */

const assets = new Map();
let currentSet = 'design';
let currentSource = '';

/*
 * add(): one picture. `key` is the id in the game's data; the asset's id is "<class>-<key>".
 * A second add() of the same asset only adds its source and what was missing: the first reader wins.
 */
function add(cls, key, fields) {
  const id = (cls === 'background' ? 'ground' : cls) + '-' + clean(key);
  const known = assets.get(id);
  if (known) {
    if (!known.source.includes(currentSource)) known.source.push(currentSource);
    if (currentSet === 'play') known.in_build = true;
    if (fields.need === 'sure') { known.need = 'sure'; delete known.open; }
    if (known.needs_subject && fields.subject && !fields.needs_subject) {
      known.subject = fields.subject; known.subject_from = fields.subject_from; known.needs_subject = false;
    }
    Object.assign(known.context, Object.assign({}, fields.context, known.context));
    if (fields.used_by) known.used_by = (known.used_by || 0) + fields.used_by;
    return known;
  }
  const size = CLASSES[cls];
  const asset = {
    id, class: cls, key: String(key), name: plain(fields.name) || String(key),
    subject: plain(fields.subject), subject_from: fields.subject_from || 'name',
    needs_subject: fields.needs_subject !== false,
    aspect: size.aspect, width: size.paint[0], height: size.paint[1],
    need: fields.need || 'sure',
    in_build: currentSet === 'play',
    placeholder: fields.placeholder || null,
    context: fields.context || {},
    source: [currentSource],
    status: { state: 'todo', style: null, file: null, seed: null, note: null },
  };
  if (asset.need === 'open') asset.open = fields.open || 'whether this picture is wanted is not decided';
  if (fields.used_by) asset.used_by = fields.used_by;
  assets.set(id, asset);
  return asset;
}

// A subject line from the best thing at hand: a placeholder's `shows`, else name and flavour line.
function subjectOf(name, pictureId, line, borrowed) {
  const p = pictureId && placeholders[pictureId];
  if (p && p.shows && !borrowed) return { subject: noThe(name) + ': ' + plain(p.shows), subject_from: 'placeholder', needs_subject: false, placeholder: p.file };
  if (p && p.shows) return { subject: noThe(name) + ' (drawn today as ' + p.name + ': ' + plain(p.shows) + ')', subject_from: 'borrowed', needs_subject: true, placeholder: p.file };
  return { subject: noThe(name) + (line ? '. ' + plain(line) : ''), subject_from: line ? 'line' : 'name', needs_subject: true };
}

// A picture id named by the data (`who`, `art`): a person at a door, a thing on a table.
// Only an id counts (letters, digits, hyphens): a quest's giver such as "A widow" is words, not a picture.
// A hazard picture is listed as "event-hazard-<id>", so that it cannot be taken for the event of the same name.
function refer(pictureId, fallbackClass) {
  if (!pictureId || typeof pictureId !== 'string' || !/^[a-z0-9][a-z0-9-]*$/.test(pictureId)) return;
  const p = placeholders[pictureId];
  const cls = p ? (GROUP_CLASS[p.group] || fallbackClass) : fallbackClass;
  const key = p && p.group === 'misc' ? String(p.set || 'thing').replace(/s$/, '') + '-' + pictureId : pictureId;
  add(cls, key, Object.assign(subjectOf(p ? p.name : pictureId, pictureId, null), {
    name: p ? p.name : pictureId, used_by: 1,
    context: p ? { set: p.set } : { note: 'named by the data, and no placeholder picture has this id' },
  }));
}

// An enemy a place of the first build names: it is in the build, whichever file describes it.
const namedByBuild = new Set();
function nameFoes(list) {
  for (const id of Array.isArray(list) ? list : (list && list.foes) || []) if (typeof id === 'string') namedByBuild.add('figure-' + clean(id));
}

/* ------------------------------------------------------------------ the readers */

let newCards = 0;
const readers = {
  designCatalogue(api, source) {
    const wanted = source.cards === true || (source.cards === 'fallback' && !newCards);
    if (wanted) for (const [key, c] of entries(api.CARDS)) addCard(key, c);
    else if (source.cards === 'fallback') say('design/combat/catalogue.js: its ' + entries(api.CARDS).length + ' cards are not read, because design/cards/cards.js holds the card set now (' + newCards + ' cards).');
    if (source.foes !== false) for (const [key, f] of entries(api.FOES)) addFoe(key, f);
  },
  designCards(api) {
    const cards = entries(api.CARDS);
    if (!cards.length) say('design/cards/cards.js loads, and holds no CARDS: the cards come from design/combat/catalogue.js.');
    newCards = cards.length;
    for (const [key, c] of cards) addCard(key, c);
  },
  designFoes(api) {
    // The file has named its exports in capitals and in small letters at different times: both are read.
    for (const [key, c] of entries(api.ENEMY_CARDS || api.cards)) addCard(key, c, { enemy: true });
    const foes = entries(api.FOES && Object.keys(api.FOES).length ? api.FOES : api.foes);
    if (!foes.length) say('design/cards/foes.js holds no enemies today: they come from design/combat/catalogue.js and design/world/places.js.');
    for (const [key, f] of foes) addFoe(key, f);
  },
  designPlaces(api) {
    for (const [key, k] of entries(api.KINDS)) addPlace(key, k);
    for (const [key, f] of entries(api.NEW_FOES)) addFoe(key, f);
  },
  designEvents(api) {
    for (const [key, e] of entries(api.ENTRIES)) addEvent(key, e);
    for (const [key, c] of entries(api.CHAINS)) addEvent(key, c, 'chain');
  },
  designRewards(api) {
    for (const [key, r] of entries(api.REWARDS)) {
      if (r.kind === 'gear' || r.kind === 'relic') addItem(key, r);
      else if (r.kind === 'follower') addFollower(key, r);
      else if (r.kind === 'service') refer(r.who, 'figure');
      else if (r.kind === 'boon') add('item', key, Object.assign(subjectOf(r.name, null, r.line), {
        name: r.name, need: 'open', open: 'a boon (' + (r.sub || 'boon') + ') has no picture in the drafts: an emblem each, one per kind of boon, or none?',
        context: { kind: 'boon', sub: r.sub || null, tier: r.tier, text: plain(r.text) },
      }));
    }
  },
  designQuests(api) {
    for (const [key, q] of entries(api.QUESTS)) {
      if (q.giver && q.giver.who) refer(q.giver.who, 'figure');
      add('event', 'quest-' + key, Object.assign(subjectOf(q.name, null, q.line), {
        name: q.name, need: 'open', open: 'a quest has no picture in the drafts: a scene each, an emblem per kind of quest, or none?',
        context: { kind: 'quest', quest: q.kind, tier: q.tier, hint: plain(q.hint) },
      }));
    }
  },
  playData(_, folder) {
    const full = path.join(ROOT, folder);
    if (!fs.existsSync(full)) { say('skipped ' + folder + ': the folder is not there (yet).'); return; }
    // Data files only: a file named make-, check-, build- or test-, or ending in .test.js, is a script and is not run.
    const files = fs.readdirSync(full).filter((f) => /\.js$/.test(f) && !/^(make|check|build|test)-|\.test\.js$/.test(f)).sort();
    if (!files.length) say(folder + ' holds no data files yet.');
    for (const file of files) {
      currentSource = folder + '/' + file;
      const api = load(currentSource);
      if (!api) continue;
      for (const name of Object.keys(api)) {
        const cls = PLAY_EXPORTS[name];
        if (cls === undefined) { say(currentSource + ': export ' + name + ' is not known to this script, skipped. Name it in PLAY_EXPORTS.'); continue; }
        if (cls === null) continue;
        for (const [key, v] of entries(api[name])) {
          if (!v || typeof v !== 'object') continue;
          const k = v.id || key;
          if (cls === 'place') addPlace(k, v);
          else if (cls === 'card') addCard(k, v);
          else if (cls === 'enemy-card') addCard(k, v, { enemy: true });
          else if (cls === 'figure') addFoe(k, v);
          else if (cls === 'event') addEvent(k, v);
          else if (cls === 'item') addItem(k, v);
          else if (cls === 'follower') addFollower(k, v);
          else if (cls === 'people') refer(v.who, 'figure');
        }
      }
    }
  },
};

function addCard(key, c, how) {
  const enemy = (how && how.enemy) || c.enemy === true;
  const bound = !enemy && (c.bound === true || c.school === 'bound');
  add('card', key, Object.assign(subjectOf(c.name, c.art || key, c.flavour), {
    name: c.name,
    need: enemy || bound ? 'open' : 'sure',
    open: enemy ? 'an enemy card is shown when the enemy plays it: its own picture, the picture of the nearest player card, or a plain back?'
      : bound ? 'a card that comes with a piece of gear or a follower: its own picture, or the picture of what it comes with?' : undefined,
    context: { type: c.type || null, school: c.school || c.group || c.family || null, tier: c.tier == null ? null : c.tier, cost: c.cost == null ? null : c.cost,
      text: plain(c.text || c.reads), side: enemy ? 'enemy' : bound ? 'bound' : 'player' },
  }));
}
function addFoe(key, f) {
  const picture = f.art || f.fig || key;        // the placeholder an enemy borrows today
  const borrowed = picture !== key;
  add('figure', key, Object.assign(subjectOf(f.name, picture, f.line, borrowed), {
    name: f.name,
    context: { kind: 'enemy', stage: f.stage == null ? null : f.stage, natures: f.natures || [], band: f.band || null, line: plain(f.line) },
  }));
}
function addPlace(key, k) {
  const context = { family: k.family || null, depth: k.depth || null, tier: k.tier == null ? null : k.tier, line: plain(k.line), hint: plain(k.hint) };
  const subject = subjectOf(k.name, null, k.line);
  add('place', key, Object.assign({}, subject, { name: k.name, context }));
  add('background', key, Object.assign({}, subject, { name: k.name, context: Object.assign({ of: 'place-' + clean(key) }, context) }));
  for (const l of k.locations || []) refer(l.who, 'figure');
  if (currentSet === 'play') { nameFoes(k.gate); nameFoes(k.foes); nameFoes(k.wayout); }
}
function addEvent(key, e, group) {
  refer(e.who, 'figure');
  refer(e.art, 'item');
  const shown = [e.who, e.art].filter(Boolean);
  add('event', key, Object.assign(subjectOf(e.name, null, e.line), {
    name: e.name, need: 'open',
    open: shown.length
      ? 'this event shows a picture already (' + shown.join(', ') + '): does it get a scene of its own as well?'
      : 'this event names no picture: a scene of its own, one picture per group of events, or the question mark of the drafts?',
    context: { kind: 'event', group: group || e.group || null, fits: e.fits || [], tier: e.tier == null ? null : e.tier, shows_today: shown, hint: plain(e.hint) },
  }));
}
function addItem(key, r) {
  add('item', key, Object.assign(subjectOf(r.name, r.art || key, r.line, r.art && r.art !== key), {
    name: r.name,
    context: { kind: r.kind || 'gear', slot: r.slot || null, tier: r.tier == null ? null : r.tier, line: plain(r.line) },
  }));
}
function addFollower(key, r) {
  const pic = r.art || r.who || key;
  add('follower', key, Object.assign(subjectOf(r.name, pic, r.line, pic !== key), {
    name: r.name, context: { tier: r.tier == null ? null : r.tier, line: plain(r.line) },
  }));
}

/* ------------------------------------------------------------------ run */

for (const source of SOURCES) {
  if (ONLY && source.set !== ONLY) continue;
  currentSet = source.set;
  currentSource = source.file || source.folder;
  if (source.folder) { readers[source.read](null, source.folder); continue; }
  const api = load(source.file);
  if (!api) continue;
  try { readers[source.read](api, source); }
  catch (error) { say('stopped reading ' + source.file + ': ' + error.message + ' (what was read before that is kept).'); }
}

const unknownFoes = [];
for (const id of namedByBuild) { const a = assets.get(id); if (a) a.in_build = true; else unknownFoes.push(id.replace(/^figure-/, '')); }
if (unknownFoes.length) say('the first build\'s places name enemies that no data file describes yet: ' + unknownFoes.sort().join(', ') + '.');

// Pictures listed by hand (extra.json), and subject lines written by hand (subjects.json): these win.
function readJson(name, what) {
  const file = path.join(HERE, name);
  if (!fs.existsSync(file)) return null;
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); }
  catch (error) { say(name + ' does not read as JSON (' + error.message + '): ' + what + ' left out.'); return null; }
}
currentSet = 'design'; currentSource = 'art/pipeline/assets/extra.json';
for (const e of (readJson('extra.json', 'the pictures listed by hand are') || {}).assets || []) {
  if (!e || !CLASSES[e.class] || !e.key) { say('extra.json: an entry without a known class and a key is left out: ' + JSON.stringify(e).slice(0, 80)); continue; }
  add(e.class, e.key, { name: e.name, subject: e.subject, subject_from: 'written', needs_subject: !e.subject, need: e.need, open: e.open, context: e.context || {} });
}
const written = (readJson('subjects.json', 'the subject lines written by hand are') || {}).subjects || {};
for (const [id, line] of Object.entries(written)) {
  const a = assets.get(id);
  if (!a) { say('subjects.json: no picture is called ' + id + ' (a line for something that left the data?).'); continue; }
  if (plain(line)) { a.subject = plain(line); a.subject_from = 'written'; a.needs_subject = false; }
}

// What the studio noted on the list before is kept: the status of each picture.
const listFile = path.join(OUT, 'assets.json');
const gone = [];
if (fs.existsSync(listFile)) {
  try {
    for (const old of JSON.parse(fs.readFileSync(listFile, 'utf8')).assets || []) {
      const now = assets.get(old.id);
      if (now && old.status) now.status = Object.assign(now.status, old.status);
      else if (!now && old.status && old.status.state !== 'todo') gone.push(old.id + ' (' + old.status.state + ')');
    }
  } catch (error) { say('the list of before (' + listFile + ') does not read: every status starts at "todo".'); }
}
if (gone.length) say('left the data, though the studio had work on them: ' + gone.join(', ') + '. Their files stay where they are.');

const ORDER = Object.keys(CLASSES);
const list = [...assets.values()].sort((a, b) => ORDER.indexOf(a.class) - ORDER.indexOf(b.class) || a.id.localeCompare(b.id));
const counts = {};
for (const cls of ORDER) counts[cls] = { all: 0, sure: 0, open: 0, in_build: 0, needs_subject: 0, done: 0 };
for (const a of list) {
  const c = counts[a.class];
  c.all++; c[a.need]++; if (a.in_build) c.in_build++; if (a.needs_subject) c.needs_subject++; if (a.status.state === 'accepted') c.done++;
}

const pad = (text, n) => String(text).padEnd(n);
console.log('Pictures Gravitas needs, by the data under ' + ROOT + (ONLY ? ' (set: ' + ONLY + ')' : '') + '\n');
console.log(pad('class', 12) + pad('all', 7) + pad('sure', 7) + pad('open', 7) + pad('in build', 10) + pad('no subject yet', 16) + 'accepted');
const sum = { all: 0, sure: 0, open: 0, in_build: 0, needs_subject: 0, done: 0 };
for (const cls of ORDER) {
  const c = counts[cls];
  for (const k of Object.keys(sum)) sum[k] += c[k];
  console.log(pad(cls, 12) + pad(c.all, 7) + pad(c.sure, 7) + pad(c.open, 7) + pad(c.in_build, 10) + pad(c.needs_subject, 16) + c.done);
}
console.log(pad('together', 12) + pad(sum.all, 7) + pad(sum.sure, 7) + pad(sum.open, 7) + pad(sum.in_build, 10) + pad(sum.needs_subject, 16) + sum.done);
console.log('\n"sure": the screens of the drafts show such a picture. "open": whether it is wanted is a decision still to take (see ASSETS.md).');
if (messages.length) console.log('\nNotes:\n' + [...new Set(messages)].map((m) => '  - ' + m).join('\n'));

if (!filesRead) { console.error('\nNo data file was found under ' + ROOT + '. Is --root the folder of the game (the one that holds design/ and play/)?'); process.exit(1); }
if (CHECK) { console.log('\n--check: nothing written.'); process.exit(0); }

const csvCell = (v) => { const s = v == null ? '' : String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
const csv = ['name,class,subject,width,height,need,in_build,needs_subject,state,title']
  .concat(list.map((a) => [a.id, a.class, a.subject, a.width, a.height, a.need, a.in_build ? 'yes' : 'no', a.needs_subject ? 'yes' : 'no', a.status.state, a.name].map(csvCell).join(',')));
fs.mkdirSync(OUT, { recursive: true });
// One picture per line, so that a change in the data shows as a change of single lines.
const head = JSON.stringify({
  note: 'Written by art/pipeline/assets/build-list.js. Do not edit by hand, except the status of a picture: subject lines go into subjects.json, extra pictures into extra.json.',
  classes: CLASSES, counts,
}, null, 1);
fs.writeFileSync(listFile, head.replace(/\n\}$/, ',\n "assets": [\n') + list.map((a) => '  ' + JSON.stringify(a)).join(',\n') + '\n ]\n}\n');
fs.writeFileSync(path.join(OUT, 'assets.csv'), csv.join('\n') + '\n');
console.log('\nWritten: ' + listFile + ' and assets.csv beside it (' + list.length + ' pictures).');
