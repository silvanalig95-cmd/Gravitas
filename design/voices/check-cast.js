// The cast (design/voices/cast/*.json): does everybody who speaks have a voice, and does every direction still belong to a line of the game? Build the data first.
//   node design/voices/check-cast.js            fails with a list of what is wrong; notes do not fail
//   node design/voices/check-cast.js --near     also the ten pairs of descriptions that are most alike
//   --cast <folder>                             with either: another folder of the cast
'use strict';
const path = require('path'), { gather, readCast, spoken } = require('./lines.js');

const WORDS = { voice: [15, 45], direction: [3, 14] }, ALIKE = 0.5;
// A capital letter inside a description is a place or a people out of this list, or it fails: so no name of a person, a film, or a game gets in unseen. A new place is added here.
const PLACES = new Set(('British English Englishman Englishwoman Scottish Scot Scots Scotsman Scotswoman Irish Irishman Irishwoman Welsh Welshman Welshwoman Cornish Cornishman Manx Gaelic Cumbrian Northumbrian Yorkshireman Yorkshirewoman Norse Scandinavian Icelandic Danish Norwegian Cockney Geordie Britain England Scotland Ireland Wales Isles Isle Islands Islander Man Wight Highland Highlands Highlander Lowland Lowlands Borders Hebrides Hebridean Orkney Orcadian Shetland Skye Lewis Argyll Galloway Ayrshire Fife Aberdeen Aberdeenshire Inverness Caithness Perthshire Glasgow Glaswegian Edinburgh Dundee Ulster Belfast Derry Antrim Donegal Connemara Connacht Galway Mayo Kerry Cork Munster Leinster Wexford Limerick Dublin County Anglesey Gwynedd Snowdonia Pembrokeshire Carmarthen Cardiff Swansea Valleys '
  + 'Cumbria Northumberland Durham Newcastle Tyneside Teesside Yorkshire Leeds Sheffield Hull Whitby Lancashire Manchester Liverpool Cheshire Derbyshire Peak Nottingham Nottinghamshire Lincolnshire Leicestershire Staffordshire Shropshire Herefordshire Worcestershire Warwickshire Birmingham Coventry Midlands Black Country Norfolk Suffolk Essex Cambridgeshire Fens Fenland East Anglia Anglian End London Thames Kent Kentish Sussex Surrey Hampshire Oxford Oxfordshire Gloucestershire Bristol Wiltshire Dorset Somerset Devon Devonshire Cornwall Dartmoor Exmoor Pennines Pennine Dales Moors North South West Northern Southern Western Eastern Country').split(' '));
const NEVER = /\b(sounds? like (?!a |an |the |somebody|someone|old|dry|wet|cold)|in the style of|imitat\w*|impression of|impersonat\w*|celebrity|actor known|famous|film star|movie|trailer|video ?game|narrator of|from the (film|series|show|game)|gandalf|saruman|gollum|sauron|vader|yoda|voldemort|dumbledore|hagrid|geralt|witcher|skyrim|diablo|dark souls|elden ring|warcraft|warhammer|hobbit|narnia|discworld|baldur\w*|game of thrones)\b/i;

const count = s => String(s || '').trim().split(/\s+/).filter(Boolean).length;
const LITTLE = new Set('a an and as at almost but by for from her his in into is it its just like more neither no nor not of off on one only or out over own quite rather so some than that the their then there to too under up very voice when who with without'.split(' '));
const content = s => new Set((String(s).toLowerCase().match(/[a-z]+/g) || []).filter(w => !LITTLE.has(w)));
const alike = (a, b) => { const A = content(a), B = content(b), both = [...A].filter(w => B.has(w)).length; return both / (A.size + B.size - both || 1); };

// Everybody in the game who says something, as lines.js finds it (the one list of what is spoken): speaker -> { occasion: [lines] }, with the names of the occasions as in the Studio's list (fight/low, road/village, road/lands/moor,
// to/tollmen, meet/met; an enemy's stand alone). `may`: lines somebody can also say, borrowed from a pool or kept for an enemy that ran. They may have a direction and need none.
function game(D) {
  const out = {}, may = {}, needs = new Set(), W = D.wanderers || {}, add = (id, o, l) => { const s = out[id] = out[id] || {}; (s[o] = s[o] || []).push(...l); };
  for (const n in D.voices.pools) { for (const [o, l] of Object.entries(D.voices.pools[n])) if (Array.isArray(l) && l.length) add('pool/' + n, o, l); may['pool/' + n] = []; if (Object.values(D.voices.pools[n]).flat().some(spoken)) needs.add('pool/' + n); }
  for (const s of gather(D).speakers) { needs.add(s.id); may[s.id] = []; for (const l of s.lines) if (l.pool || l.seldom) { may[s.id].push(...l.raws); if (may['pool/' + s.nature]) may['pool/' + s.nature].push(...l.raws); } else add(s.id, l.occ, l.raws); }
  const known = new Set([...needs, ...Object.keys(D.heroes).map(x => 'hero/' + x), ...Object.keys(D.followers || {}).map(x => 'follower/' + x), ...Object.keys(D.foes).map(x => 'foe/' + x), ...(W.RIVALS || []).map(r => 'stranger/' + r.id)]);
  return { out, may, needs, known };
}
// The mood of an occasion stands under its full name, or under its last step when that is not also the name of another occasion of the same speaker (low in a fight, low on the road); `lands` and `to` stand for all below them.
function moodOf(moods, occ, all) {
  const has = k => typeof (moods || {})[k] === 'string' && !!moods[k].trim(), p = occ.split('/'), last = p[p.length - 1];
  if (has(occ)) return true; if (p[0] === 'to') return has('to'); if (occ.startsWith('road/lands/')) return has('lands');
  return has(last) && (p[0] === 'fight' || p.length === 1 || !all.some(o => o !== occ && o.split('/').pop() === last && !o.startsWith('to/')));
}

function check(cast, D) {
  const bad = [], note = [], { out, may, needs, known } = game(D), by = new Map(), group = id => id.split('/')[0];
  for (const s of cast) { if (by.has(s.id)) bad.push(`${s.id}: stands in the cast twice`); by.set(s.id, s); }
  const own = cast.filter(s => !s.voiceOf), guests = cast.filter(s => s.voiceOf), there = new Set(own.map(s => group(s.id))), late = {}, voiced = s => !!(s && String(s.voice || '').trim());
  if (there.has('foe') || there.has('pool')) { there.add('foe'); there.add('pool'); }
  const occasions = id => Object.entries(out[id] || {}).filter(([, l]) => l.some(spoken)).map(([o]) => o);

  // everybody with lines has a voice, and every occasion a mood
  for (const id of needs) {
    const g = group(id), s = by.get(id), all = occasions(id), also = guests.filter(x => x.voiceOf === id);
    if (!there.has(g)) { late[g] = (late[g] || 0) + 1; for (const x of also) for (const o of all.filter(o => o.startsWith('meet/'))) if (!moodOf(x.moods, o, all)) bad.push(`${x.id}: no mood for "${o}"`); continue; }
    if (!s) { bad.push(`${id}: has lines and does not stand in the cast`); continue; }
    if (g !== 'pool' && !voiced(s)) bad.push(`${id}: has lines and no voice`);
    for (const o of all) if (![s, ...also].some(x => moodOf(x.moods, o, all))) bad.push(`${id}: no mood for "${o}"`);
  }
  for (const s of guests) if (!known.has(s.voiceOf)) bad.push(`${s.id}: speaks with the voice of ${s.voiceOf}, and nobody of that name is in the game`); else if (!by.has(s.voiceOf)) note.push(`${s.id}: speaks with the voice of ${s.voiceOf}, which is not there yet`);
  for (const g in late) note.push(`${g}: ${late[g]} speakers of the game, and no file for them yet`);

  // what stands in the cast is right in itself, and still belongs to the game
  for (const s of cast) {
    if (!known.has(s.id)) bad.push(`${s.id}: nobody of that name is in the game`);
    const id = s.voiceOf || s.id, said = Object.entries(out[id] || {}).filter(([o]) => !s.voiceOf || o.startsWith('meet/')).flatMap(([, l]) => l), lines = new Set([...said, ...(s.voiceOf ? [] : may[id] || [])]), v = String(s.voice || '');
    if (v) {
      if (!/\b(wom[ae]n|m[ae]n|boy|girl|child|countrywoman|nobleman|gentleman|Yorkshireman|Englishman)\b/i.test(v.slice(0, 110)) && !['hero/deserter', 'hero/drover'].includes(s.id)) bad.push(`${s.id}: the description does not say at its beginning whether a man, a woman, or a child speaks (the model guesses otherwise)`);
      if (s.sex != null && !['man', 'woman'].includes(s.sex)) bad.push(`${s.id}: sex is "man" or "woman", or is left out where a clip’s pitch says nothing`);
      const n = count(v); if (n < WORDS.voice[0] || n > WORDS.voice[1]) bad.push(`${s.id}: the description has ${n} words, not ${WORDS.voice.join(' to ')}`);
      const cap = [...v.matchAll(/(?<![.!?]\s|^)(?<=[\s"'(-])[A-Z][\w’'-]*/g)].map(m => m[0].replace(/[’']s$/, '')).filter(w => !PLACES.has(w)); if (cap.length) bad.push(`${s.id}: a name in the description: ${cap.join(', ')} (a place is added to PLACES in this check)`);
      const no = NEVER.exec(v); if (no) bad.push(`${s.id}: the description leans on somebody or something real: "${no[0]}"`);
      if (/[():*{}]/.test(v)) bad.push(`${s.id}: brackets, colons, and asterisks confuse the model, take them out of the description`);
      if (!String(s.sample || '').trim()) bad.push(`${s.id}: a voice without a sample text`);
    }
    if (s.mute && said.length) bad.push(`${s.id}: is marked as mute and has lines`);
    const far = [];
    for (const [where, set] of [['mood', s.moods || {}], ['line', s.lines || {}]]) for (const [k, d] of Object.entries(set)) {
      if (where === 'line') { if (!lines.has(k)) { bad.push(`${s.id}: this line is not in the game any more: "${k}"`); continue; } if (!spoken(k)) bad.push(`${s.id}: this line is never spoken and needs no direction: "${k}"`); }
      const n = count(d); if (n > WORDS.direction[1]) bad.push(`${s.id}: the direction for "${k}" has ${n} words, more than ${WORDS.direction[1]}`); else if (n < WORDS.direction[0]) far.push(k);
      if (/[():*{}]/.test(d)) bad.push(`${s.id}: brackets, colons, and asterisks confuse the model, take them out of the direction for "${k}"`);
    }
    if (far.length) note.push(`${s.id}: ${far.length} directions shorter than ${WORDS.direction[0]} words, the first for "${far[0]}"`);
    const other = new Set(guests.filter(x => x.voiceOf === s.id).flatMap(x => Object.keys(x.lines || {}))), bare = [...new Set(said)].filter(t => spoken(t) && !(s.lines || {})[t] && !other.has(t)); if (bare.length) note.push(`${s.id}: ${bare.length} lines without a direction of their own, they take the mood of their occasion, the first is "${bare[0]}"`);
  }
  const V = cast.filter(voiced), pairs = []; V.forEach((a, i) => V.slice(i + 1).forEach(b => pairs.push([alike(a.voice, b.voice), a.id, b.id]))); pairs.sort((a, b) => b[0] - a[0]);
  for (const [n, a, b] of pairs) if (n >= ALIKE) bad.push(`${a} and ${b}: their descriptions are nearly alike (${Math.round(n * 100)} percent)`);
  return { bad, note, pairs, speakers: cast.length, voices: V.length, directions: cast.reduce((n, s) => n + Object.keys(s.lines || {}).length, 0) };
}

// The entries as they stand in the files. The Studio's list joins voiceOf to its enemy; here both are looked at one by one.
const read = dir => { const { entries, faults } = readCast(dir || path.join(__dirname, 'cast')); if (faults.length) throw new Error(faults.join(' ')); return entries; };

module.exports = { check, game, read, spoken, alike };
if (require.main === module) {
  const at = process.argv.indexOf('--cast'), r = check(read(at > 0 && path.resolve(process.argv[at + 1])), require('../../play/game/data/index.js').data);
  for (const n of r.note) console.log('note   ' + n);
  for (const b of r.bad) console.log('WRONG  ' + b);
  if (process.argv.includes('--near')) for (const [n, a, b] of r.pairs.slice(0, 10)) console.log(`near   ${Math.round(n * 100)} percent  ${a}  ${b}`);
  console.log(`${r.speakers} speakers, ${r.voices} voices, ${r.directions} directions for single lines: ${r.bad.length ? r.bad.length + ' wrong' : 'in order'}.`);
  process.exit(r.bad.length ? 1 : 0);
}
