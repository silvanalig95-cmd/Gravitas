// The Book of the Land: makes a wiki out of the lore book of Gravitas.
//   node build.js            both outputs: out/page (a web page with its own pictures) and play/game/book (the same book inside the game, pictures by path)
//   node build.js --no-pics  the same, without looking at the pictures again
// It reads design/world/lore/*.md, changes nothing there, and says what is new, what it could not match, and what it left out.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const M = require('./md.js'), { TOLD, OPEN, SRC, END, words } = M;
const HERE = __dirname, REPO = process.env.GRAVITAS || require('path').resolve(__dirname, '../../../..'), LORE = REPO + '/design/world/lore/';
const PYTHON = process.env.PYTHON || 'python3';
const C = require('./plan.js');                                   // which chapter is which, names, hand-made tables
const say = (...a) => console.log(...a), notes = [];
const read = f => fs.readFileSync(f, 'utf8');

// ================================================================ the book: read, clean, parse
const all = fs.readdirSync(LORE).filter(f => f.endsWith('.md')).sort(), files = all.filter(f => !C.workshop.includes(f)).map(f => f.replace(/\.md$/, ''));
for (const f of files) if (!C.known.includes(f)) notes.push('NEW CHAPTER without a plan, taken section by section: ' + f);
for (const f of C.known) if (!files.includes(f)) notes.push('MISSING CHAPTER: ' + f);
const edits = JSON.parse(read(HERE + '/edits.json')), ledger = {}, BOOK = {};
for (const f of files) {
  let s = read(LORE + f + '.md').replace(/\r/g, ''); const led = ledger[f] = { src: words(s), cut: [], add: [], blocks: [] };
  const cut = (kind, t) => led.cut.push([kind, t.replace(/\s+/g, ' ').trim()]), add = t => led.add.push(t);
  for (const e of edits) if (e.file === f + '.md') { const n = s.split(e.old).length - 1; if (n !== 1) { notes.push(`EDIT no longer fits (${n} times): ${e.file}: ${JSON.stringify(e.old.slice(0, 90))}`); continue; } s = s.replace(e.old, () => e.new); led.cut.push(['hand edit', e.old]); led.add.push(e.new); }
  s = s.replace(/^Marks:.*$/m, m => { cut('line that explains the marks', m); return ''; });
  const st = {}, B = M.parse(s); led.addMark = 0;
  for (const b of B) {
    if (/^\*?Pattern:/.test(b.s || '')) { b.t = 'pattern'; b.s = b.s.replace(/^\*?Pattern:\*?\s*/, ''); cut('the word “Pattern”', 'Pattern:'); }
    M.eachText(b, x => M.cleanSources(M.cleanMarks(x.replace(/^\*In the game\.\*\s*/, m => { cut('“In the game.”', 'In the game.'); return ''; }).replace(/\*In the game\.\*\s*/g, m => { cut('“In the game.”', 'In the game.'); return ''; }), cut, t => add(t)), st, (k, t) => cut(k, t)));
    if (f === 'life' && b.t === 'p') b.s = b.s.replace(/([”’]|\bH|trusted\.)((?:, [^·]*?)?) (S|E|H|T)\b(, in modern spelling|, “tratler” in the original)?(?= ·|$)/g, (m, a, x, k, y) => { cut('source of a quotation, now a mark to point at', k + (y || '')); return a + x + SRC + C.proverbs[k] + (y || '') + END; });
  }
  if (f === 'houses') for (const b of B) if (b.items) M.eachText(b, x => x.replace(/(^|[\s(])r\. (?=(\d|about|only)|since)/g, (m, a, past) => { const w = past ? 'ruled' : 'ruling'; cut('“r.”, now “ruled” or “ruling”', 'r.'); add(w); return a + w + ' '; }));
  for (const b of B) { const m = b.t === 'h' && b.s.match(/^\d+\.\s+/); if (m) { cut('number of a heading', m[0]); b.num = m[0].trim(); } }
  B.forEach((b, i) => { b.f = f; b.i = i; b.arts = new Set(); });
  // empty paragraphs are what an edit has emptied
  BOOK[f] = B.filter(b => !((b.t === 'p') && !b.s.trim()));
  led.list = BOOK[f]; led.nav = (b, kind, t) => { led.cut.push([kind, t || M.textOf(b)]); if (!t) b.nav = true; };
}

// ================================================================ names and addresses
const ascii = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/æ/g, 'ae').replace(/ø/g, 'o').replace(/ð/g, 'd').replace(/[’']/g, '');
const slug = s => ascii(s.replace(/\[\[[^\]|]*[#|]([^\]]*)\]\]/g, '$1')).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60).replace(/-$/, '');
const RESERVED = new Set(['settings', 'sidebar', 'customize', 'upgrade', 'downloads', 'home', 'map', 'years', 'index', 'search']);
const key = s => s.replace(/\*/g, '').replace(/^the /i, '').toLowerCase().replace(/[’']s\b/g, '’s').trim();
const ARTS = {}, ORDER = [], HEADS = {};                            // HEADS['file#heading'] = [article, anchor]
function art(o) { let id = o.id || slug(o.t.replace(/^(The|A|An) /, '')); if (RESERVED.has(id) || /^comment-/.test(id)) id += '-page'; if (ARTS[id]) id = id + '-' + (o.k || 'page'); let n = 2; while (ARTS[id]) id = id.replace(/-\d+$/, '') + '-' + n++; const a = Object.assign({ facts: [], body: [], toc: [], kids: [], pics: [] }, o, { id }); ARTS[id] = a; ORDER.push(a); return a; }
const head = (f, h, a, anchor) => { const k = f + '#' + key(h); if (!HEADS[k]) HEADS[k] = [a.id, anchor || '']; };
const put = (a, b, how) => { b.arts.add(a.id); a.body.push(how ? Object.assign({ b }, how) : { b }); };
const use = (a, b) => b.arts.add(a.id);
const plainTitle = s => s.replace(/^\d+\.\s+/, '').replace(/\[\[[^\]|]*[#|]([^\]]*)\]\]/g, '$1').replace(/\*/g, '');

// sections(B, level): [{h, body}], what stands before the first is .intro
function sections(B, level) { const out = []; out.intro = []; let cur = null; for (const b of B) { if (b.t === 'h' && b.l === level) { cur = { h: b, t: b.s, body: [] }; out.push(cur); } else (cur ? cur.body : out.intro).push(b); } return out; }
const firstP = B => B.find(b => b.t === 'p');
const CH = {};                                                     // chapters: id → {id, t, intro:[blocks], groups:[{t, intro, items}]}
function chapter(id, t, o) { return CH[id] = Object.assign({ id, t, groups: [], intro: [] }, o); }
const intoChapter = (ch, group, a) => { a.ch = ch.id; let g = ch.groups.find(x => x.t === group); if (!g) ch.groups.push(g = { t: group, items: [] }); g.items.push(a.id); return g; };
const chapterIntro = (ch, blocks) => { for (const b of blocks) { if (b.t === 'h') { b.arts.add(ch.id); continue; } b.arts.add(ch.id); ch.intro.push({ b }); } };

// ---------------------------------------------------------------- the realms and their lands
const W = require(REPO + '/play/game/data/world-map.js'), SITES = new Map(), LANDS = new Map();
W.sites.forEach((s, i) => { if (s[6]) SITES.set(key(s[6]), { i, x: s[0] / 100, y: s[1] / 100, land: s[2], realm: s[4], kind: s[5], name: s[6] }); });
W.lands.forEach((l, i) => LANDS.set(key(l[1]), { i, name: l[1], realm: null, x: l[6] / 100, y: l[7] / 100 }));
const realms = chapter('realms', 'The realms'), LANDART = {};
const UP = s => s[0].toUpperCase() + s.slice(1);
for (const R of C.realms) { const B = BOOK[R.file]; if (!B) continue;
  const a = R.art = art({ id: R.id, t: R.title, k: R.nobody ? 'realm' : 'realm', short: R.short }); intoChapter(realms, '', a);
  const h2 = sections(B, 2); head(R.file, '', a); HEADS[R.file] = [a.id, ''];
  for (const b of h2.intro) { if (b.t === 'h') use(a, b); else put(a, b, { lead: true }); }
  for (const s of h2) { const t = s.t, an = slug(t);
    if (t === 'Ten people without a title') { const p = art({ id: R.id + '-ten-people', t: 'Ten people without a title: ' + R.short, k: 'people' }); use(p, s.h); head(R.file, t, p); p.sub = 'People of ' + R.of + ' whom no chronicle names'; for (const b of s.body) put(p, b, { entries: true }); p.parent = a.id; a.ten = p.id; intoChapter(realms, '', p); a.body.push({ kids: 'Ten people without a title', note: p.id, an }); a.toc.push([an, 'Ten people without a title']); continue; }
    a.toc.push([an, plainTitle(t)]); head(R.file, t, a, an); put(a, s.h, { h: 2, an });
    if (R.landsIn === t) { const h3 = sections(s.body, 3); for (const b of h3.intro) put(a, b); const made = [];
      for (const x of h3) { const names = C.landNames(x.t).filter(n => LANDS.has(key(n))); if (!names.length) { notes.push('no land of the map for ' + R.file + '#' + x.t); put(a, x.h, { h: 3, an: slug(x.t) }); for (const b of x.body) put(a, b); continue; }
        names.forEach((n, j) => { const L = LANDS.get(key(n)), la = art({ t: UP(L.name), k: 'land', realm: R.id }); LANDART[L.i] = la; if (!j) head(R.file, x.t, la); use(la, x.h); for (const b of x.body) put(la, b); made.push(la.id); }); }
      a.lands = made; a.body.push({ landlist: true }); }
    else for (const b of s.body) { if (b.t === 'h') { put(a, b, { h: b.l, an: slug(b.s) }); head(R.file, b.s, a, slug(b.s)); a.toc.push([slug(b.s), plainTitle(b.s), 1]); } else put(a, b); }
  }
}

// ---------------------------------------------------------------- the places of the map
const places = chapter('places', 'Places'), PL = {}, KIND = C.placeKinds;
{ const B = BOOK.places, h1 = sections(B, 1); chapterIntro(places, h1[0].body); use(places, h1[0].h); places.intro = places.intro.filter(x => x.b.t !== 'h');
  for (const s of h1.slice(1)) {
    if (s.t === 'The named places') { use(places, s.h); for (const g of sections(s.body, 2)) { const R = C.realms.find(r => g.t.startsWith(r.places)) || {}; use(places, g.h); ledger.places.nav(g.h, 'heading of a table, now a heading of the chapter'); const gname = UP((R.short || g.t.replace(/:.*/, '')).replace(/^the /, 'The ')); for (const b of g.body) { use(places, b); if (b.t !== 'table') { ledger.places.nav(b, 'line that leads to another file or explains a table'); continue; } ledger.places.nav(b, 'head of a table, now the facts beside an article', b.head.join(' ')); b.headOut = true;
          for (const r of b.rows) { const name = r[0].replace(/\*/g, ''), site = SITES.get(key(name)); const col = h => { const i = b.head.findIndex(x => x.toLowerCase().startsWith(h)); return i < 0 ? '' : r[i]; }; const land = col('land'), days = col('days') || '', L = LANDS.get(key(land));
            if (!site) { notes.push('not on the map: ' + name); }
            const a = art({ t: name, k: 'place', realm: R.id, kind: col('what'), land, days }); PL[key(name)] = a; a.site = site; head('places', name, a); intoChapter(places, gname, a); b.arts.add(a.id); a.first = col('what one sees') || r[r.length - 1]; a.capital = R.capital;
            if (L && !LANDART[L.i]) { const la = LANDART[L.i] = art({ t: UP(L.name), k: 'land', realm: R.id, bare: true }); (R.art.lands = R.art.lands || []).push(la.id); } if (L) { LANDART[L.i].places = LANDART[L.i].places || []; LANDART[L.i].places.push(a.id); a.landart = LANDART[L.i].id; } } } } }
    else if (s.t === 'Ruins, battlefields, and wonders') { const ch = chapter('ruins', 'Ruins, battlefields, and wonders'); const h2 = sections(s.body, 2); use(ch, s.h); for (const b of h2.intro) { use(ch, b); ch.intro.push({ b }); }
      for (const g of h2) { use(ch, g.h); for (const x of sections(g.body, 3)) { const same = PL[key(x.t)], note = x.body[0]; let a;
          if (same) { a = same; a.ruin = true; (a.also = a.also || []).push(ch.id); } else { a = art({ t: x.t, k: 'ruin' }); }
          use(a, x.h); head('places', x.t, a); if (note) { use(a, note); a.note = note.s.replace(/^\*|\*$/g, '').replace(/\s*·\s*(no name on the map|a lead of the game)[^·]*$/g, '').replace(/; a lead of the game/, ''); if (note.s.replace(/^\*|\*$/g, '') !== a.note) ledger.places.cut.push(['“no name on the map”', note.s.replace(/^\*|\*$/g, '').slice(a.note.length)]); note.s = '*' + a.note + '*'; }
          for (const b of x.body.slice(1)) put(a, b, { place: true });
          if (!same) intoChapter(ch, g.t, a); else { let gr = ch.groups.find(q => q.t === g.t); if (!gr) ch.groups.push(gr = { t: g.t, items: [] }); gr.items.push(a.id); } } } }
    else { const ch = CH.ruins, a = art({ t: s.t, k: 'chapter' }); use(a, s.h); head('places', s.t, a); intoChapter(ch, s.t, a); for (const b of s.body) { put(a, b, { rows: true }); if (b.t === 'table') for (const r of b.rows) for (const m of r[0].matchAll(/\*\*(.+?)\*\*/g)) head('places', m[1], a, slug(m[1])); } } }
  HEADS.places = ['places', '']; }
for (const n of SITES.keys()) if (!PL[n]) notes.push('on the map, but not in the book: ' + n);

// paragraphs of the realm files that are about one place go to that place too
const isPlace = n => PL[key(n)];
function segments(t) { const out = []; for (const s of M.sentences(t)) { const named = [...s.matchAll(/\*\*(?:\[\[[^\]|]*[#|])?(.+?)(?:\]\])?\*\*/g)].map(m => m[1]).filter(isPlace); if (named.length) { const last = out[out.length - 1]; if (last && last.names.join() === named.map(key).join()) last.s.push(s); else out.push({ names: named.map(key), s: [s] }); } else if (out.length) out[out.length - 1].s.push(s); } return out; }
for (const R of C.realms) { if (!BOOK[R.file]) continue; let on = false, sec = null, own = null;
  for (const b of BOOK[R.file]) { if (b.t === 'h') { if (b.l === 2) on = R.placesIn === '*' || R.placesIn.includes(b.s); sec = b; own = b.l === 3 && R.nobody && isPlace(b.s) ? PL[key(b.s)] : null; continue; } if (!on) continue;
    const from = (() => { const L = C.landNames(sec.s).map(n => LANDS.get(key(n))).find(Boolean); return L && LANDART[L.i] ? LANDART[L.i].id : R.art.id; })();
    if (own && b.t !== 'table') { own.body.unshift({ b, from, order: 1 }); b.arts.add(own.id); own.pulled = (own.pulled || 0) + 1; continue; }
    const bare = s => /see (above|below)/.test(s) || !kidsWords(s), kidsWords = s => s.replace(/\*\*.+?\*\*/g, '').replace(/\band\b/g, '').replace(/[^\p{L}]+/gu, ''); // only names: nothing is said about them
    const give = (t, kids) => { for (const g of segments(t)) if (kids || !bare(g.s.join(' '))) for (const n of new Set(g.names)) { const a = PL[n]; (a.parts = a.parts || []).push({ s: g.s.join(' ').replace(/^- /, ''), from, kids: kids || null }); } };
    if (b.t === 'p') { const after = BOOK[R.file][BOOK[R.file].indexOf(b) + 1]; give(b.s, /:\*\*$/.test(b.s) && after && after.t === 'ul' ? after : null); } else if (b.t === 'ul') for (const it of b.items) give(it.s); } }
for (const k in PL) if (PL[k].pulled) { const a = PL[k], o = a.body.filter(x => x.order), r = a.body.filter(x => !x.order); a.body = [...o.reverse(), ...r]; }

// ---------------------------------------------------------------- persons
const persons = chapter('persons', 'The persons'), PERSON = {};
function person(o) { const a = art(Object.assign({ k: 'person' }, o)); return a; }
function lineFacts(a, s) { // born 542 · alive · Sevar · king since 566
  const p = s.replace(/^\*|\*$/g, '').split(/\s+·\s+/); let rest = []; a.years = {};
  for (const x of p) { let m; if ((m = x.match(/^born (about )?(\d+)$/))) { a.facts.push(['Born', x.replace('born ', '')]); a.years.b = +m[2]; } else if (x === 'alive') { a.alive = true; } else if ((m = x.match(/^died (about |after |before )?(\d+)$/))) { a.facts.push(['Died', x.replace('died ', '')]); a.years.d = +m[2]; } else if (x === 'walks') a.facts.push(['Now', 'walks']); else if (/^lived about/.test(x)) a.facts.push(['Lived', x.replace('lived ', '')]); else if (x === 'older than the count') a.facts.push(['Born', x]); else rest.push(x); }
  if (a.alive) { const b = a.years.b; a.facts.push(['Age', b ? (/about/.test(s.split('·')[0]) ? 'about ' : '') + (600 - b) + ', alive' : 'alive']); }
  else if (a.years.b && a.years.d) a.facts.push(['Age', 'died at about ' + (a.years.d - a.years.b)]);
  const where = rest.length > 1 || /^(Sevar|the (March|League|See|island|road)|Hendreth|Aldricmark|Ironwall|Redham)/.test(rest[0] || '') ? rest.shift() : ''; if (where) a.facts.push(['Country', where]); if (rest.length === 1 && !where && (isPlace(rest[0]) || C.whereOnly.test(rest[0]))) { a.facts.push(['Where', UP(rest[0])]); a.where = ''; a.sub = (a.years.d ? 'Of old times, now at ' : 'At ') + rest[0].replace(/^The /, 'the '); return; } if (rest.length) { a.facts.push(['Office', UP(rest.join(', '))]); a.office = rest.join(', '); } a.where = where; a.sub = UP([a.office, a.where && !a.office ? 'of ' + a.where : ''].filter(Boolean).join(', ') || (a.alive ? 'Alive in the year 600' : '')); }
{ const B = BOOK.persons, h1 = sections(B, 1); use(persons, h1[0].h); chapterIntro(persons, h1[0].body);
  for (const g of h1.slice(1)) { const G = g.t; use(persons, g.h); HEADS['persons#' + key(G)] = ['persons', slug(G)]; const h3 = sections(g.body, 3);
    if (G === 'Those whom one can be') { const gr = { t: G, items: [], intro: [] }; persons.groups.unshift(gr);
      for (const b of g.body) { if (b.t === 'pattern') { use(persons, b); persons.pattern = b; continue; } const m = b.s.match(/^\*\*(The [^*]+?)\.\*\*\s*/); if (!m) { use(persons, b); gr.intro.push({ b }); continue; } const a = person({ t: m[1], k: 'hero' }); use(a, b); head('persons', m[1], a); a.ch = 'persons'; gr.items.push(a.id); a.text = b.s.slice(m[0].length); a.src = b;
        const sp = a.text.split(/\s*\*\*(Would know (?:him|her)|Against (?:him|her)):\*\*\s*/); a.custom = [{ p: sp[0] }]; for (let i = 1; i < sp.length; i += 2) a.custom.push({ p: `**${sp[i]}:** ${sp[i + 1]}` }); }
      continue; }
    for (const b of h3.intro) { use(persons, b); persons.intro.push({ b }); }
    for (const x of h3) { const line = x.body.find(b => b.t === 'p' && /^\*(born|died|lived|older)/.test(b.s));
      if (!line) { // several persons under one heading
        use(persons, x.h); ledger.persons.nav(x.h, 'heading over several persons, who now stand by themselves'); HEADS['persons#' + key(x.t)] = ['persons', slug(G)]; for (const b of x.body) { for (const part of (b.s || '').split(/\s+·\s+(?=\*\*)/)) { const m = part.match(/^\*\*([^*]+)\*\*,?\s*/); if (!m) { notes.push('persons: not understood: ' + part.slice(0, 80)); continue; } if (/^\[\[/.test(m[1])) { b.arts.add('persons'); continue; } const a = person({ t: m[1] }); head('persons', m[1], a); use(a, b); intoChapter(persons, G, a); a.group = G; const rest = part.slice(m[0].length); const y = rest.match(/^born (\d+),?\s*/); if (y) { a.facts.push(['Born', y[1]], ['Age', String(600 - y[1])]); a.years = { b: +y[1] }; } a.custom = [{ p: UP(rest.replace(/^born \d+,?\s*/, '').replace(/\.?$/, '.')) }]; a.sub = C.subs[a.id] || UP(rest.replace(/^born \d+,?\s*/, '').split(/[,;.]/)[0]); } } continue; }
      const a = person({ t: x.t }); PERSON[key(x.t)] = a; head('persons', x.t, a); use(a, x.h); use(a, line); lineFacts(a, line.s); a.group = G; intoChapter(persons, G, a);
      let extra = false; for (const b of x.body) { if (b === line) continue; if (/^\*The other three:\*/.test(b.s || '')) extra = true; if (extra && b.t === 'p' && /\*\*/.test(b.s)) { use(persons, b); const t = b.s.replace(/^\*The other three:\*\s*/, ''); a.after = a.after || []; for (const part of t.split(/\s+·\s+(?=\*\*)/)) { const m = part.match(/^\*\*([^*]+)\*\*,?\s*/); if (!m) continue; const q = person({ t: m[1] }); head('persons', m[1], q); use(q, b); intoChapter(persons, G, q); const y = part.match(/born (\d+)/); if (y) { q.facts.push(['Born', y[1]], ['Age', String(600 - y[1])]); q.years = { b: +y[1] }; } q.custom = [{ p: UP(part.slice(m[0].length).replace(/^born \d+,?\s*/, '').replace(/\.?$/, '.')) }]; q.sub = C.subs[q.id] || 'Alderman of the League'; } continue; } put(a, b); } } }
  HEADS.persons = ['persons', '']; }

// ---------------------------------------------------------------- chapters that are cut at one level of heading
const SINGLE = {};
function cutAt(f, chId, title, o) { o = o || {}; const B = BOOK[f]; if (!B) return; const ch = CH[chId] || chapter(chId, title); HEADS[f] = [ch.id, '']; let group = o.group || ''; const lv = o.level || 2;
  const secs = sections(B, lv); const intro = []; for (const b of secs.intro) { if (b.t === 'h') { use(ch, b); if (b.l === 1 && b !== secs.intro[0]) group = b.s; } else intro.push(b); } chapterIntro(ch, intro); ch.h1 = (B.find(b => b.t === 'h') || {}).s;
  let a0 = null; for (const s of secs) { const name = plainTitle(s.t); if (o.skip && o.skip(name, s, ch)) continue; const a = art({ t: (o.names && o.names[s.t]) || name, k: o.k || 'chapter' }); a.file = f; use(a, s.h); head(f, s.t, a); head(f, name, a); intoChapter(ch, group, a); let cur = a;
    for (const b of s.body) { if (b.t === 'h' && b.l < lv) { use(ch, b); group = b.s; cur = null; continue; } if (!cur) { use(ch, b); const g = ch.groups.find(x => x.t === group) || (ch.groups.push({ t: group, items: [] }), ch.groups[ch.groups.length - 1]); (g.intro = g.intro || []).push({ b }); head(f, group, ch, slug(group)); continue; }
      if (b.t === 'h') { if (o.own && o.own[b.s]) { cur = art({ id: o.own[b.s].id, t: o.own[b.s].t, k: o.k || 'chapter' }); cur.file = f; use(cur, b); head(f, b.s, cur); intoChapter(ch, group, cur); if (o.own[b.s].part) { cur.parent = a.id; if (!a.parts2) { a.parts2 = []; a.body.push({ partlist: true }); } a.parts2.push(cur.id); } continue; } if (cur.parent === a.id) cur = a; const an = slug(plainTitle(b.s)); put(cur, b, { h: b.l, an }); head(f, b.s, cur, an); cur.toc.push([an, plainTitle(b.s), b.l > 3 ? 1 : 0]); } else put(cur, b); } } return ch; }
cutAt('history', 'history', 'History', { names: C.names.history, own: { 'The nine days': { id: 'the-long-night', t: 'The nine days of the Long Night' } } });
cutAt('houses', 'houses', 'The houses', { k: 'house' });
cutAt('factions', 'factions', 'Factions, companies, orders, and trades', { level: 3, k: 'faction' });
cutAt('faith-and-the-dead', 'faith', 'Faith and the dead');
// old things: a region with its things
{ const f = 'old-things', B = BOOK[f], ch = chapter('old-things', 'Old things'); HEADS[f] = [ch.id, '']; const h2s = []; let grp = ''; const secs = sections(B, 2); chapterIntro(ch, secs.intro);
  for (const s of secs) { const h3 = sections(s.body.filter(b => !(b.t === 'h' && b.l === 1)), 3); for (const b of s.body) if (b.t === 'h' && b.l === 1) use(ch, b);
    const a = art({ t: s.t, k: h3.length ? 'region' : 'chapter' }); a.file = f; use(a, s.h); head(f, s.t, a); const group = h3.length ? s.t : 'And besides'; intoChapter(ch, group, a); for (const b of h3.intro) put(a, b);
    for (const x of h3) { const t = art({ t: x.t, k: 'thing' }); t.file = f; t.region = a.id; use(t, x.h); head(f, x.t, t); intoChapter(ch, group, t); a.kids.push(t.id);
      const split = C.splitThings.includes(x.t); for (const b of x.body) { const m = split && b.t === 'p' && b.s.match(/^\*\*(?:\[\[[^\]]*\]\])?([^*\]]+?)\.?\*\*/); const name = m && C.thingNames[m[1]]; if (!name) { put(t, b); continue; } const y = art({ t: name === true ? m[1] : name, k: 'thing' }); y.file = f; y.region = t.id; head(f, m[1], y); head(f, y.t, y); intoChapter(ch, group, y); put(y, b); t.kids.push(y.id); } } } }
cutAt('relics-and-things', 'relics', 'Relics and things', { level: 3, k: 'relic', skip: null });
cutAt('life', 'life', 'Life');
cutAt('tensions', 'tensions', 'What pulls at the land today', { k: 'tension' });
cutAt('trade-and-roads', 'trade', 'Trade and roads');
cutAt('wars-and-treaties', 'wars', 'Wars and treaties', { own: C.battles });
for (const f of files) if (!C.known.includes(f)) cutAt(f, slug(f), (BOOK[f].find(b => b.t === 'h') || { s: f }).s);
require('./assemble.js')({ M, C, W, SITES, LANDS, LANDART, PL, PERSON, ARTS, ORDER, CH, HEADS, BOOK, ledger, notes, art, key, slug, words, HERE, REPO, PYTHON, UP, sections, say, intoChapter, use, put, edits, files });
