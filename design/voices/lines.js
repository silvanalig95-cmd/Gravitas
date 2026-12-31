// The spoken lines of the game, as one list for the Art Studio (its page "Voices"): who says what, on which occasion, in which manner, and under which mark the recording lies.
//   node design/voices/lines.js            writes design/voices/lines.json. The game's build (play/game/data/build.js) does the same at its end, so the list follows every changed line.
//   node design/voices/lines.js --check    writes nothing, and ends with an error when the list is not what it would write
//   node design/voices/lines.js --gaps     names the speakers without a voice, the occasions without a direction, and directions for lines that nobody says
//   --cast <folder>                        with any of these: another folder of the cast (nothing is written then)
//
// It reads the game's data and the cast (design/voices/cast/*.json: a voice and the directions for each speaker, written by hand). The Studio itself needs no node: it reads lines.json.
// The mark of a line is made from its words alone, and the game makes it the same way (play/game/ui/voices.js, markOf): so a line finds its recording, a changed word makes a new line, and a line that stays keeps
// what was recorded. The direction and the voice are kept with each recording: the Studio says when one was made with another direction or another voice.
//
// Not in the list: what stands between two stars (a gesture, never spoken), and lines with {name} (they stay text only).
'use strict';
const fs = require('fs'), path = require('path');
const HERE = __dirname, OUT = path.join(HERE, 'lines.json'), CAST = path.join(HERE, 'cast');

// as in fight.js (voiceKey), written to the base of 36
const markOf = t => { let h = 7; for (let i = 0; i < t.length; i++) h = (Math.imul(h, 31) + t.charCodeAt(i)) >>> 0; return h.toString(36); };

// What an occasion is called on the page, and the manner when neither the line nor the speaker has one of its own.
const OCC = {
  pick: ['Where the character is chosen', 'to one listener, close and unhurried'],
  start: ['The fight begins', 'to an enemy a few steps away, firm'], answer: ['Answers the enemy’s first word', 'a quick reply, firm'], known: ['Knows you from an earlier fight', 'low, recognising an enemy'], spared: ['You let them go once', 'surprised, wary'],
  hurt: ['Badly hit', 'through pain, short of breath'], blow: ['Has landed a heavy blow', 'grim and satisfied'], blocked: ['A blow was held off', 'steady, unimpressed'], low: ['Close to falling', 'exhausted, in pain, stubborn'],
  retort: ['Told that it is over', 'in pain, defiant'], breaks: ['The enemy breaks', 'out of breath, urgent'], dies: ['Falls', 'dying, very weak, slow'], wins: ['Has won', 'out of breath, quiet'], fled: ['The enemy got away', 'tired, watching them go'],
  letgo: ['Lets the enemy go', 'quiet, decided'], yield: ['Gives up', 'beaten, with an effort'], burden: ['A Burden comes into the hand', 'low, to oneself'], great: ['Plays a rare card', 'sure, with force'], ally: ['An Ally falls', 'shaken, angry'],
  dead: ['To the dead', 'low and wary'], beast: ['To an animal', 'low, holding still'], uncanny: ['To something uncanny', 'hushed, uneasy'], lord: ['To a lord', 'firm, looking up at him'], gate: ['To the keeper of a gate', 'firm, plain'],
  rival: ['To a rival', 'to somebody known by name'], hunted: ['To a pursuer', 'tired of running'], again: ['Met again', 'low, recognising an enemy'],
  first: ['The first day', 'to oneself, setting out'], hundred: ['The hundredth day', 'to oneself, tired'], village: ['In a village', 'quiet, looking round'], town: ['In a town', 'quiet, looking round'], city: ['In a city', 'quiet, looking round'],
  healer: ['At a healer', 'dry, putting up with pain'], rest: ['At an inn', 'tired'], smith: ['At a smith', 'plain, businesslike'], trader: ['At a trader', 'dry, doubtful'], trainer: ['At a trainer', 'plain'], shrine: ['At a shrine', 'hushed'],
  crossing: ['At a crossing', 'wary'], cache: ['At a hidden store', 'low, pleased'], known: ['Knows you from an earlier fight', 'low, recognising an enemy'], camp: ['A night in camp', 'quiet, by a fire'], hunger: ['A land with hunger', 'low, troubled'],
  fever: ['A land with fever', 'low, uneasy'], war: ['A land at war', 'low, grim'], lordfell: ['A lord has fallen', 'tired, sober'], joins: ['A follower joins', 'plain, not unkind'], leaves: ['A follower leaves', 'quiet, holding back'], lost: ['A follower is lost', 'grieving, quiet'],
  back: ['A follower is back', 'relieved, plain'], gear: ['Rare gear is found', 'low, impressed'], card: ['A rare card is learned', 'thoughtful'], coin: ['The last coin is gone', 'dry'], kept: ['A promise was kept', 'plain, relieved'], unkept: ['A promise was broken', 'ashamed, low'],
  well: ['Met on the road', 'plain, sizing somebody up'], warm: ['Met on the road, a friend', 'glad, and hiding it'], cold: ['Met on the road, an enemy', 'cold, quiet'], met: ['Met on the road', 'plain, to a stranger'],
};
// The state of the body on an occasion. It stands before the mood of every line that is said then, unless the direction speaks of it already: whoever dies says it in a dying voice, however calm or proud
// the mood is, and whoever was just struck is heard to be in pain. The dead and the uncanny have no breath to lose: their voice goes out. (`low` is the state of your own side only: an enemy
// says those lines when it is you who is close to falling.)
const OF_BREATH = /\bdying|last breath|breath (?:\w+ )*(?:gone|going|short|out|leaving|failing|cut|nearly)|(?:no|little|out of|short of|without) breath|breathless|chok|gasp|fading/i;
const BODY = {
  dies: { living: ['dying, almost no breath left, weak and broken', OF_BREATH], dead: ['the voice failing and going out, very weak', /fading|failing|going out|falling apart|very weak|dying|breath leaving/i] },
  hurt: { living: ['just struck, through pain', /pain|teeth|gasp|grunt|breath|wind(?:ed|less)|struck|wince|hiss|groan/i] },
  low: { living: ['badly wounded, short of breath', /pain|breath|gasp|wound|weak|teeth|pant|hoarse|exhaust|spent|falter/i] },
};
BODY.dies.uncanny = BODY.dies.dead; for (const o of Object.values(BODY)) { o.group = o.living; o.beast = o.living; }
const inBody = (s, kind, occ, text) => { const [first, last] = [occ.split('/')[0], occ.split('/').pop()], b = (BODY[last] || {})[kind]; return !b || (last === 'low' ? !/^(hero|follower)\//.test(s.id) : first !== 'fight' && first !== last) || b[1].test(text) ? text : `${b[0]}; ${text}`; };
const GROUPS = { hero: 'characters', foe: 'enemies', follower: 'followers' };   // everybody else: people

const spoken = t => typeof t === 'string' && !!t.trim() && !/^\s*\*/.test(t) && !t.includes('{name}');
const asSaid = t => t.replace(/^\{[\w-]+\} /, '');   // a line that begins with {he} or {hound} is said without that mark

function readCast(folder) {
  const cast = {}, from = {}, faults = [], entries = [], waits = [];
  for (const f of fs.existsSync(folder) ? fs.readdirSync(folder).filter(f => f.endsWith('.json')).sort() : []) {
    let list; try { list = JSON.parse(fs.readFileSync(path.join(folder, f), 'utf8')); } catch (e) { faults.push(`${f} cannot be read: ${e.message}`); continue; }
    for (const s of Array.isArray(list) ? list : [list]) { if (!s || !s.id) { faults.push(`${f}: a speaker without an id.`); continue; } if (cast[s.id]) faults.push(`“${s.id}” stands in ${from[s.id]} and in ${f}.`); else { cast[s.id] = s; from[s.id] = f; } entries.push({ ...s }); }
  }
  // The nine rivals of the road speak with the voice they have as enemies (voiceOf): their entry only adds directions to that enemy's, which come first.
  for (const s of Object.values(cast)) if (s.voiceOf) { const o = cast[s.voiceOf]; if (o) { o.moods = { ...s.moods, ...o.moods }; o.lines = { ...s.lines, ...o.lines }; } else waits.push(`“${s.id}” speaks with the voice of “${s.voiceOf}”, who is not in the cast.`); delete cast[s.id]; }
  return { cast, faults, entries, waits };
}

// The trial: some twenty lines that are recorded first, to hear whether the voices do what the directions say before a whole night is spent on them. Voices that were chosen already and four new ones, loud and quiet, old and
// young, and directions with a gesture in them. A line that is no longer said is replaced by another of the same speaker.
const TRIAL = [
  ['hero/executioner', 'If you would kneel, it would be easier for both of us.', 'My turn on the block.'],
  ['hero/crone', 'There will be kicks, I fancy, and blows.', 'Strike an old woman. That will be remembered.'],
  ['hero/sergeant', 'Walk it off. That was an order, and it was for me.', 'Hold the line without me.'],
  ['hero/huntsman', 'Softly, friend, he is here.', 'That was my good arm.'],
  ['hero/penitent', 'Is it paid? Tell me it is paid.', 'Yes. I have that coming.'],
  ['foe/lastlord', 'Give me another horse!', 'Gentlemen, I shall detain you no longer.'],
  ['foe/tollmen', 'Toll. It went up this morning.', 'Leave the box! Run!'],
  ['foe/wight', 'Your rings. Your breath. Either will serve.'],
  ['foe/grave-bride', 'Lie beside me. There is room.', 'Mind the dress. My mother sewed it.'],
  ['follower/squire', 'In your service I am wounded.', 'Up, and let us be going.'],
  ['stranger/widow', 'I do not hope. I only want to know where to put the flowers.'],
];
function trialOf(speakers) {
  const out = [];
  for (const [id, ...texts] of TRIAL) { const s = speakers.find(s => s.id === id); if (!s) continue; const taken = new Set(); for (const t of texts) { const l = s.lines.find(l => l.text === t && !taken.has(l)) || s.lines.find(l => !l.seldom && !taken.has(l) && !texts.includes(l.text)); if (l) { taken.add(l); out.push([id, markOf(l.text)]); } } }
  return out;
}

// Who says what: [{ id, name, nature, pic, lines: [{ raw, text, occ, seldom, pool, raws }] }]. `raws`: every way the line stands in the data ({he} …). `pool`: borrowed from the lines that all enemies of a nature share. `seldom`: heard only when the enemy's own lines for the occasion are used up, or when an enemy that ran is met again.
function gather(D) {
  const V = D.voices, M = V.more || {}, FURTHER = D.lines || {}, AGAIN = require('../../play/game/data/troubles.js').AGAIN, out = [];
  const speaker = (id, name, nature, pic) => { const lines = [], seen = new Map(); const s = { id, name, nature, pic, lines }; out.push(s);
    s.add = (occ, list, seldom, pool) => { for (const raw of Array.isArray(list) ? list : []) { if (!spoken(raw)) continue; const text = asSaid(raw); if (seen.has(text)) { seen.get(text).raws.push(raw); continue; } const l = { raw, text, occ, seldom: !!seldom, pool: !!pool, raws: [raw] }; seen.set(text, l); lines.push(l); } }; return s; };
  // lines from works of others that stand beside ours at the same place of the data (design/writing/lines, dealt by lines.js)
  const further = at => Object.keys(FURTHER).filter(k => k.startsWith(at + '/')).flatMap(k => FURTHER[k]);
  const NAMES = Object.fromEntries(Object.entries(D.foes).map(([id, f]) => [id, f.name]));

  for (const [id, h] of Object.entries(D.heroes)) { const s = speaker('hero/' + id, h.name, 'living', 'hero/' + id), more = (M.heroes || {})[id] || {}, own = V.heroes[id] || {};
    s.add('pick', more.pick); for (const occ of new Set([...Object.keys(own), ...Object.keys(more.fight || {})])) { s.add('fight/' + occ, own[occ]); s.add('fight/' + occ, (more.fight || {})[occ]); }
    for (const [foe, l] of Object.entries(more.to || {})) s.add('to/' + foe, l);
    for (const [occ, l] of Object.entries(more.road || {})) if (Array.isArray(l)) s.add('road/' + occ, l); else for (const [land, m] of Object.entries(l || {})) s.add('road/lands/' + land, m); }

  for (const [id, f] of Object.entries(D.foes)) { const v = f.voice; if (!v || v.silent) continue; const s = speaker('foe/' + id, f.name, v.nature, 'enemy/' + id);
    for (const occ of Object.keys(v)) s.add(occ, v[occ]);
    const rival = ((D.wanderers || {}).RIVALS || []).find(r => r.foe === id); if (rival) for (const [occ, l] of Object.entries(rival.voice || {})) { s.add('meet/' + occ, l); s.add('meet/' + occ, further(`wanderers/RIVALS/${rival.id}/voice/${occ}`)); }
    const named = /^[rh]-/.test(id), own = occ => (v[occ] || []).some(spoken);
    if (v.pool !== false && f.role !== 'boss' && f.role !== 'gatekeeper') { const P = V.pools[v.nature] || {}, said = Object.keys(P).filter(o => o !== 'again' && (o !== 'breaks' || f.breakAt));
      for (const occ of said) if (!own(occ)) s.add(occ, P[occ], false, true); for (const occ of said) if (own(occ)) s.add(occ, P[occ], true, true); }
    // an enemy that ran is met again: troubles.js, begun()
    if (f.breakAt && f.role !== 'boss' && !named && v.nature !== 'beast') { s.add('again', AGAIN.own[id] || AGAIN.pool, true, !AGAIN.own[id]); s.add('again', (V.pools[v.nature] || {}).again, true, true); } }

  for (const [id, l] of Object.entries(M.followers || {})) { const s = speaker('follower/' + id, (D.followers[id] || {}).name || id, 'living', 'follower/' + id); for (const occ of Object.keys(l)) s.add('road/' + occ, l[occ]); }
  for (const p of (D.wanderers || {}).PEOPLE || []) { const s = speaker('stranger/' + p.id, `${p.name}, ${p.what}`, 'living', 'figure/road-' + p.id); s.add('meet/met', p.voice); s.add('meet/met', further(`wanderers/PEOPLE/${p.id}/voice`)); }
  return { speakers: out.filter(s => s.lines.length), NAMES };
}

// The direction of a line: its own, then the speaker's for the occasion; for a borrowed line that of the pool between them; and at last the plain one of OCC.
function manner(cast, s, l) {
  const own = cast[s.id] || {}, pool = cast['pool/' + s.nature] || {}, last = l.occ.split('/').pop(), first = l.occ.split('/')[0], keys = [l.occ, last, l.occ.replace(/^(fight|road|meet)\//, ''), first === 'road' && l.occ.includes('lands/') ? 'lands' : first, first === 'to' ? 'start' : last];
  const line = c => (c.lines || {})[l.raw] || (c.lines || {})[l.text], mood = c => { for (const k of keys) if (typeof (c.moods || {})[k] === 'string' && c.moods[k].trim()) return c.moods[k]; return null; };
  const alone = line(own) || line(pool), given = alone || mood(own) || mood(pool), text = given || (OCC[last] || OCC[first === 'to' ? 'start' : first === 'road' ? 'village' : 'start'])[1];
  return { text: inBody(s, own.kind || s.nature || 'living', l.occ, text).replace(/[()]/g, ',').replace(/\s+/g, ' ').trim(), given: !!given, alone: !!alone };
}
const title = (occ, NAMES) => { const p = occ.split('/'), last = p[p.length - 1]; if (p[0] === 'to') return `To ${NAMES[last] || last}`; if (p.includes('lands')) return 'A new land: ' + last.replace(/-/g, ' '); if (p[0] === 'road' && last === 'known') return 'A keeper who knows you'; if (p[0] === 'road' && last === 'low') return 'Badly hurt, on the road'; if (p[0] === 'meet' && last === 'hurt') return 'Met on the road, hurt'; return (OCC[last] || [last])[0]; };

function make(D, folder = CAST) {
  const { cast, faults, waits } = readCast(folder), { speakers, NAMES } = gather(D), gaps = waits, broken = faults.slice(), used = {}, occasions = {}, plain = [], early = []; let lines = 0, seldom = 0;
  const list = speakers.map(s => { const c = cast[s.id] || {}, marks = {}, bare = new Set(); if (!c.voice) gaps.push(`${s.id} (${s.name}) has no voice in the cast yet.`);
    const rows = s.lines.map(l => { const m = markOf(l.text), d = manner(cast, s, l); if (marks[m]) broken.push(`${s.id}: “${l.text}” and “${marks[m]}” have the same mark.`); marks[m] = l.text; if (!d.given) bare.add(l.occ); else if (!d.alone) plain.push([s.id, l.occ, l.text]); lines++; if (l.seldom) seldom++; occasions[l.occ] = title(l.occ, NAMES);
      for (const id of [s.id, 'pool/' + s.nature]) { used[id] = used[id] || new Set([]); for (const raw of l.raws) used[id].add(raw).add(l.text); } const row = [m, l.occ, l.text, d.text]; if (l.seldom) row.push(1); return row; });
    if (c.voice && bare.size) gaps.push(`${s.id}: no direction for ${[...bare].join(', ')}.`);
    const o = { id: s.id, group: GROUPS[s.id.split('/')[0]] || 'people', name: c.name || s.name, kind: c.kind || s.nature, pic: s.pic, voice: c.voice || '', sample: c.sample || '' }; if (c.sex) o.sex = c.sex; if (c.look) o.look = c.look; if (c.room) o.room = c.room; if (c.lower) o.lower = c.lower; o.lines = rows; return o; });
  for (const c of Object.values(cast)) { const known = used[c.id]; if (!known) { if (!c.mute) early.push(c.id); continue; } for (const t of Object.keys(c.lines || {})) if (!known.has(t)) gaps.push(`${c.id}: a direction for “${t}”, which is not said.`); }
  return { list, occasions, gaps, broken, lines, seldom, plain, early, trial: trialOf(speakers), said: speakers };
}
// one speaker's line on a line of its own, so that a changed line is a small change
function text(made) { return '{"v":1,"occasions":' + JSON.stringify(made.occasions) + ',\n"trial":' + JSON.stringify(made.trial) + ',\n"speakers":[\n' + made.list.map(s => { const { lines, ...head } = s; return JSON.stringify(head).slice(0, -1) + ',"lines":[\n' + lines.map(l => JSON.stringify(l)).join(',\n') + ']}'; }).join(',\n') + '\n]}\n'; }
const now = () => fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8').replace(/\r\n/g, '\n') : '';
// for build.js: writes the list where it changed, and says what is wrong
function write(D) { const made = make(D), t = text(made); if (now() !== t) fs.writeFileSync(OUT, t); return made; }

module.exports = { make, text, write, gather, readCast, markOf, spoken, OUT, CAST };
if (require.main === module) {
  const D = require('../../play/game/data/index.js').data, arg = process.argv.slice(2).find(a => /^--(check|gaps)$/.test(a)), other = process.argv.indexOf('--cast'), made = make(D, other > 0 ? path.resolve(process.argv[other + 1]) : CAST), by = {}; for (const s of made.list) { const b = by[s.group] = by[s.group] || [0, 0]; b[0]++; b[1] += s.lines.length; }
  for (const b of made.broken) console.log('BROKEN  ' + b);
  if (arg === '--gaps') {
    for (const g of made.gaps) console.log(g);
    if (made.early.length) console.log(`In the cast, and without a line in the game yet: ${made.early.join(', ')}.`);
    const by = {}; for (const [id, occ] of made.plain) { const k = `${id} ${occ}`; by[k] = (by[k] || 0) + 1; } if (made.plain.length) console.log(`${made.plain.length} lines have no direction of their own and take that of their occasion: ${Object.entries(by).map(([k, n]) => `${k} (${n})`).slice(0, 40).join(', ')}${Object.keys(by).length > 40 ? ', …' : ''}.`);
  }
  const same = now() === text(made); if (!arg && other < 0 && !same) fs.writeFileSync(OUT, text(made));
  console.log(`${made.list.length} speakers, ${made.lines} lines (${made.seldom} of them seldom heard): ${Object.entries(by).map(([g, [a, b]]) => `${g} ${a} with ${b}`).join(', ')}. ${made.gaps.length} gaps${arg === '--gaps' ? '' : made.gaps.length ? ' (--gaps names them)' : ''}.`);
  if (arg === '--check' && other < 0 && !same) { console.log('design/voices/lines.json is out of date. Run: node design/voices/lines.js'); process.exit(1); }
  if (made.broken.length) process.exit(1);
}
