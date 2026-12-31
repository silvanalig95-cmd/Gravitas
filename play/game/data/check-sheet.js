// Gravitas — checks on the sheet of the first build (sheet.js). Run: node play/game/data/check-sheet.js
// It fails loudly, with exit code 1, on anything an engine could not run or a player would be told wrongly:
//   ids            twice in the sheet, or not written like-this
//   bound cards    referred to and not defined, defined and not used, an effect that EFFECTS.md or fight.js does not know,
//                  text that does not say what the effects do, and every card played through the fight engine in both forms
//   gear           an unknown slot or kit key, a price outside its tier, text that does not say what the kit does
//   pictures       an `art` or `who` that is not in art/manifest.json
//   services       an effect or a need that WORLD.md does not know, a thing named that does not exist, a price far from the going rate
//   places         a location that design/world/places.js does not have, or a service location of the twelve places with no service
// The names of effects, needs, kit keys and slots are read from WORLD.md and EFFECTS.md, so the check follows the language as it is written.
'use strict';
const fs = require('fs'), path = require('path');
const at = (...p) => path.join(__dirname, ...p);
const errors = [], notes = [];
const bad = (where, what) => errors.push(`${where}: ${what}`);
const fatal = (what, e) => { console.error(`CHECK FAILED before it began. ${what}${e ? '\n  ' + e.message : ''}`); process.exit(1); };
const load = (what, f) => { try { return f(); } catch (e) { fatal(what, e); } };

const SHEET = load('sheet.js does not load.', () => require('./sheet.js'));
const X = load('fight.js does not load.', () => require('../fight.js'));
const KINDS = load('design/world/places.js does not load.', () => require('../../../design/world/places.js').KINDS);
const REWARDS = load('design/world/rewards.js does not load.', () => require('../../../design/world/rewards.js').REWARDS);
const MANIFEST = load('art/manifest.json cannot be read.', () => JSON.parse(fs.readFileSync(at('../../../art/manifest.json'), 'utf8')));
const WORLD = load('WORLD.md cannot be read.', () => fs.readFileSync(at('../WORLD.md'), 'utf8'));
const EFFECTS = load('EFFECTS.md cannot be read.', () => fs.readFileSync(at('../EFFECTS.md'), 'utf8'));
const SOURCE = fs.readFileSync(at('sheet.js'), 'utf8');
for (const k of ['GEAR', 'FOLLOWERS', 'TRAITS', 'CARDS', 'SERVICES', 'PLACE_SERVICES', 'PRICES']) if (!SHEET[k] || typeof SHEET[k] !== 'object') fatal(`sheet.js does not export ${k}.`);
const { GEAR, FOLLOWERS, TRAITS, CARDS, SERVICES, PLACE_SERVICES, PRICES } = SHEET;

// ---------------------------------------------------------------------------------------------------------------- the two languages, as written
const cut = (s, a, b) => { const i = s.indexOf(a); if (i < 0) return ''; const j = s.indexOf(b, i + a.length); return s.slice(i, j < 0 ? undefined : j); };
const words = (s, re) => { const out = new Set(); let m; while ((m = re.exec(s))) out.add(m[1]); return out; };
const lineWith = (s, part) => s.split('\n').find(l => l.includes(part)) || '';
const less = (set, ...drop) => { for (const d of drop) set.delete(d); return set; };

const cardTable = cut(EFFECTS, '## Effects', '## Growing numbers');
const CARD_FX = words(cardTable, /`\['(\w+)'/g);                                                   // every effect a card may carry
const ENEMY_FX = words(cardTable.split('\n').filter(l => /Enemy only/i.test(l)).join('\n'), /`\['(\w+)'/g);
const TURN = less(words(lineWith(EFFECTS, '`turn` keys'), /`(\w+)`/g), 'turn');
const POWER = less(words(lineWith(EFFECTS, '`power` keys'), /`(\w+)`/g), 'power');
const COUNTERS = words((lineWith(EFFECTS, 'Counters:').split('Counters:')[1] || '').split('and for enemies')[0], /`(\w+)`/g);
const askLine = lineWith(EFFECTS, "`'foeAttacks'`");
const QUESTIONS = words(askLine.split('for enemies')[0], /`'(\w+)'`/g);
const ENEMY_Q = words((askLine.split('for enemies')[1] || '').split("`'!x'`")[0], /`'(\w+)'`/g);
const CARD_TRAITS = less(words(lineWith(EFFECTS, '- `traits`'), /`(\w+)`/g), 'traits');
const TYPES = new Set(((lineWith(EFFECTS, '- `type`').match(/`type`: ([a-z, ]+)\./) || [])[1] || '').split(',').map(s => s.trim()).filter(Boolean));
const CARD_FIELDS = new Set(['id', 'name', 'type', 'cost', 'tier', 'school', 'text', 'fx', 'up', 'traits', 'unplayed', 'onDraw', 'thrown', 'cheaper', 'needs', 'needsText', 'bound', 'art']);
const UP_FIELDS = new Set(['text', 'fx', 'cost', 'traits', 'unplayed', 'onDraw', 'thrown', 'cheaper', 'needs', 'needsText']);

const worldTable = cut(WORLD, '## Effects', '## An option');
const WORLD_FX = words(worldTable, /`\['(\w+)'/g);                                                 // every effect an offer may carry
const NEED = less(words(lineWith(WORLD, '`need` ('), /`(\w+): [^`]*`/g), 'foul');
const KIT = less(words(lineWith(WORLD, '`kit` is what').split('A bound card')[0], /`(\w+)`/g), 'kit');
const SLOTS = new Set(((WORLD.match(/slot: '(\w+(?:\|\w+)+)'/) || [])[1] || '').split('|').filter(Boolean));
const CARRY = words(lineWith(WORLD, "`['carry'"), /`'(\w+)'`/g);
const ATTRS = new Set((lineWith(WORLD, "`['attr'").split('|')[2] || '').split(',').map(s => s.trim()).filter(Boolean));
for (const [name, set, least] of [['card effects in EFFECTS.md', CARD_FX, 30], ['enemy-only effects in EFFECTS.md', ENEMY_FX, 2], ['turn keys', TURN, 4], ['power keys', POWER, 4], ['counters', COUNTERS, 10], ['questions', QUESTIONS, 10], ['card traits', CARD_TRAITS, 4], ['card types', TYPES, 6],
  ['world effects in WORLD.md', WORLD_FX, 20], ['need keys', NEED, 8], ['kit keys', KIT, 8], ['slots', SLOTS, 6], ['carry keys', CARRY, 3], ['attributes', ATTRS, 5]]) if (set.size < least) fatal(`The page has changed shape: found only ${set.size} ${name} (${[...set].join(', ') || 'none'}).`);
for (const k of CARD_FX) if (!X.OPS[k]) notes.push(`EFFECTS.md names the effect '${k}', which fight.js does not run.`);
for (const k of Object.keys(X.OPS)) if (!CARD_FX.has(k)) notes.push(`fight.js runs the effect '${k}', which EFFECTS.md does not name.`);

const BURDENS = ['wound', 'debt', 'dread', 'guilt'];                         // the burden cards of the first build
const TWELVE = ['market-town', 'pilgrim-road', 'old-road', 'fallen-hall', 'standing-stones', 'heath', 'ferry', 'ice-road', 'garrison', 'battlefield', 'mine', 'catacomb'];
const SHARED = ['stalls', 'leech', 'smith', 'trainer', 'rest', 'shrine', 'sutler', 'armourer', 'tinker', 'hospice'];
const PRICE_BAND = [[10, 18], [20, 32], [40, 60], null];                     // by tier; a legendary piece is not sold
const TIER = ['common', 'uncommon', 'rare', 'legendary'];
const BOLD = new Set(['Held', 'Foul', 'Litany', 'Thrown', 'Unplayed', 'Once in a fight', 'Bleed', 'Hex', 'Fear', 'Weakened', 'Armour']);   // the bold words the bound cards may use, as design/cards/cards.js writes them
const PICS = {}; for (const p of MANIFEST.pictures || []) (PICS[p.group] = PICS[p.group] || new Set()).add(p.id);
const CATALOGUE = new Set(REWARDS.map(r => r.id));
const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/, isInt = Number.isInteger, str = v => typeof v === 'string' && v.trim().length > 0;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const picture = (where, key, id, group) => { if (id === undefined) bad(where, `no \`${key}\`: give a picture id or null`); else if (id !== null && !(PICS[group] && PICS[group].has(id))) bad(where, `${key} '${id}' is not a picture in the group ${group} of art/manifest.json`); };

// ---------------------------------------------------------------------------------------------------------------- ids
{ const seen = {}; let m; const re = /\bid: '([^']*)'/g; while ((m = re.exec(SOURCE))) seen[m[1]] = (seen[m[1]] || 0) + 1;
  for (const id in seen) if (seen[id] > 1) bad('ids', `'${id}' is written ${seen[id]} times in sheet.js`);
  const all = {}; for (const [kind, map] of [['gear', GEAR], ['follower', FOLLOWERS], ['trait', TRAITS], ['card', CARDS], ['service', SERVICES]]) for (const k of Object.keys(map)) {
    if (map[k].id !== k) bad(`${kind} ${k}`, `it is filed under '${k}' and carries the id '${map[k].id}'`); if (!ID.test(k)) bad(`${kind} ${k}`, 'an id is lower case, digits and single hyphens');
    if (all[k]) bad('ids', `'${k}' is both a ${all[k]} and a ${kind}`); all[k] = kind; } }

// ---------------------------------------------------------------------------------------------------------------- what a thing's text says its kit is
// The text of a piece of gear, a follower or a trait states its numbers in fixed lines (WORDING.md). They are read back and must be the kit,
// no more and no less.
const LINES = { atk: 'Damage of each of your **attacks** [N]', grd: '**Guard** from each of your cards that gives Guard [N]', hex: '**Hex** your cards apply [N]', comp: 'Numbers on your **Companion** cards [N]',
  ward: '**Guard** at the start of every round [N]', first: '_First round of every fight:_ **Effort** [N]', nerve: 'Maximum **Nerve** [N]', max: '**Maximum Health** [N]' };
function said(text) { const kit = {}; let card = null; for (const l of text.split('\n')) { const n = /\[([+-]\d+)\]/.exec(l), k = n && Object.keys(LINES).find(x => LINES[x] === l.replace(n[0], '[N]')), c = /^Adds \*\*(.+?)\*\* to your deck$/.exec(l);
    if (k) kit[k] = (kit[k] || 0) + +n[1]; else if (/^You (carry|have) a light\b/.test(l)) kit.light = 1; else if (c) card = c[1]; }
  return { kit, card }; }
function carried(where, T, o) { o = o || {};
  if (!str(T.name)) bad(where, 'no name'); if (!str(T.text)) bad(where, 'no text'); if (!str(T.line)) bad(where, 'no line'); if (T.later !== undefined && !str(T.later)) bad(where, '`later` is a sentence, or left out');
  if (T.from === undefined) bad(where, 'no `from`: name the catalogue entry, or null'); else if (T.from !== null && !CATALOGUE.has(T.from)) bad(where, `from '${T.from}' is not an entry in design/world/rewards.js`);
  if (T.cards) bad(where, 'one bound card to a thing: use `card`');
  const kit = T.kit || {}; if (T.kit && !Object.keys(kit).length) bad(where, 'an empty kit: leave it out');
  for (const k in kit) { if (!KIT.has(k)) bad(where, `unknown kit key '${k}' (WORLD.md knows ${[...KIT].join(', ')})`); else if (!isInt(kit[k]) || kit[k] === 0) bad(where, `kit.${k} is ${kit[k]}: a whole number, not 0`); else if (k === 'light' && kit[k] !== 1) bad(where, 'kit.light is 1'); else if (k === 'ward' && kit[k] < 0) bad(where, 'kit.ward cannot be less than 0'); }
  if (T.card != null && !CARDS[T.card]) bad(where, `its card '${T.card}' is not defined in CARDS`);
  if (str(T.text)) { const S = said(T.text); if (!same(Object.entries(S.kit).sort(), Object.entries(kit).sort())) bad(where, `the text says ${JSON.stringify(S.kit)} and the kit is ${JSON.stringify(kit)}`);
    const name = T.card && CARDS[T.card] ? CARDS[T.card].name : null; if (S.card !== name) bad(where, name ? `the text should have the line “Adds **${name}** to your deck”${S.card ? ` It says “${S.card}”.` : ''}` : `the text adds “${S.card}”, and there is no card`); }
  if (!T.wants && !o.bare && !T.card && !Object.keys(kit).length) bad(where, 'it does nothing: no kit and no card'); }

// ---------------------------------------------------------------------------------------------------------------- gear
const working = Object.values(GEAR).filter(g => !g.wants), dormant = Object.values(GEAR).filter(g => g.wants);
for (const g of Object.values(GEAR)) { const where = `gear ${g.id}`; carried(where, g);
  if (!SLOTS.has(g.slot)) bad(where, `unknown slot '${g.slot}' (WORLD.md knows ${[...SLOTS].join(', ')})`);
  if (!isInt(g.tier) || g.tier < 0 || g.tier > 3) bad(where, `tier ${g.tier}: the first build has 0 common to 3 legendary`);
  else { const band = PRICE_BAND[g.tier]; if (!band) { if (g.price !== null) bad(where, `a legendary piece is not sold: price null, not ${g.price}`); } else if (!isInt(g.price) || g.price < band[0] || g.price > band[1]) bad(where, `price ${g.price}: ${TIER[g.tier]} gear costs ${band[0]} to ${band[1]}`); }
  picture(where, 'art', g.art, 'items');
  if (g.wants) { if (!str(g.wants)) bad(where, '`wants` is a sentence'); if (g.kit || g.card) bad(where, 'a piece that waits for a rule (`wants`) has no kit and no card'); }
  else if (g.card && CARDS[g.card] && CARDS[g.card].tier !== g.tier) bad(where, `it is ${TIER[g.tier]} and its card ${g.card} is tier ${CARDS[g.card].tier}`); }
for (const s of SLOTS) { const cheap = working.filter(g => g.slot === s && g.tier === 0 && g.price < 15); if (!cheap.length) bad(`slot ${s}`, 'no common piece under 15 coin'); }
{ const lamps = working.filter(g => g.slot === 'pack' && same(g.kit, { light: 1 })); if (!lamps.length) bad('gear', 'no lantern: one pack piece must have kit { light: 1 }');
  const better = working.filter(g => g.tier >= 1), shaped = better.filter(g => g.card || Object.keys(g.kit || {}).length > 1);
  if (shaped.length * 2 < better.length) bad('gear', `only ${shaped.length} of ${better.length} uncommon-and-better pieces carry a card or a kit of two parts: at least half should`);
  const froms = {}; for (const g of Object.values(GEAR)) if (g.from) { if (froms[g.from]) bad(`gear ${g.id}`, `made from the same catalogue entry as ${froms[g.from]}`); froms[g.from] = g.id; } }

// ---------------------------------------------------------------------------------------------------------------- followers
{ const list = Object.values(FOLLOWERS), cards = {}; if (list.length < 8 || list.length > 10) bad('followers', `${list.length}: the first build has 8 to 10`);
  for (const id of ['hired-blade', 'hound', 'pilgrim', 'squire', 'torchbearer']) if (!FOLLOWERS[id]) bad('followers', `'${id}' is missing: events name it`);
  for (const f of list) { const where = `follower ${f.id}`; carried(where, f); picture(where, 'who', f.who, 'figures'); if (f.wants) bad(where, 'a follower that waits for a rule cannot be hired: leave it out');
    if (!f.card) bad(where, 'no card: a follower is a companion card in the deck'); else if (CARDS[f.card]) { if (CARDS[f.card].type !== 'companion') bad(where, `its card ${f.card} is ${CARDS[f.card].type}, not a companion`); if (cards[f.card]) bad(where, `shares the card ${f.card} with ${cards[f.card]}`); cards[f.card] = f.id; }
    if (f.tier !== undefined && (!isInt(f.tier) || f.tier < 0 || f.tier > 3)) bad(where, `tier ${f.tier}`); } }

// ---------------------------------------------------------------------------------------------------------------- traits
{ const list = Object.values(TRAITS); if (list.length < 10 || list.length > 14) bad('traits', `${list.length}: the first build has about 12`);
  const O = TRAITS.oathbound; if (!O) bad('traits', "'oathbound' is missing"); else { if (O.oathbound !== true) bad('trait oathbound', 'it must carry oathbound: true'); if (!/^You cannot take a \*\*Foul\*\* choice/.test(O.text)) bad('trait oathbound', 'its text begins “You cannot take a **Foul** choice”'); }
  if (!TRAITS.branded) bad('traits', "'branded' is missing");
  for (const t of list) { const where = `trait ${t.id}`; carried(where, t, { bare: t.oathbound === true }); if (t.wants) bad(where, 'a trait that waits for a rule: leave it out');
    if (t.oathbound !== undefined && t.id !== 'oathbound') bad(where, 'only the Oathbound carry `oathbound`');
    if (!['training', 'blessing', 'reputation', 'scar', 'vow'].includes(t.kind)) bad(where, `kind '${t.kind}': training, blessing, reputation, scar or vow`);
    if (t.kind === 'scar' && !(Object.values(t.kit || {}).some(n => n < 0) || (CARDS[t.card] && CARDS[t.card].type === 'burden'))) bad(where, 'a scar has a cost: a kit number below 0, or a burden for its card'); } }

// ---------------------------------------------------------------------------------------------------------------- bound cards: shape, language, text
const owners = {}; for (const [kind, map] of [['gear', GEAR], ['follower', FOLLOWERS], ['trait', TRAITS]]) for (const T of Object.values(map)) if (T.card != null) (owners[T.card] = owners[T.card] || []).push(`${kind} ${T.id}`);
for (const id of Object.keys(CARDS)) if (!owners[id]) bad(`card ${id}`, 'defined and never used: no gear, follower or trait brings it');
for (const id of Object.keys(owners)) if (owners[id].length > 1) bad(`card ${id}`, `brought by more than one thing: ${owners[id].join(', ')}`);

function number(where, n, what) { if (isInt(n)) return; if (!Array.isArray(n) || n.length < 2 || n.length > 4) return bad(where, `${what}: ${JSON.stringify(n)} is not a number or [base, counter, by, at most]`);
  const [base, key, k, max] = n; if (!isInt(base)) bad(where, `${what}: the base ${base} is not a whole number`); if (!COUNTERS.has(key) || !X.COUNT[key]) bad(where, `${what}: unknown counter '${key}'`);
  if (k != null && typeof k !== 'number') bad(where, `${what}: grows by ${k}`); if (max != null && !isInt(max)) bad(where, `${what}: at most ${max}`); }
function question(where, q) { if (Array.isArray(q)) return q.forEach(x => question(where, x));
  if (typeof q === 'string') { const n = q.replace(/^!/, ''); if (!QUESTIONS.has(n) || !X.ASK[n]) bad(where, `unknown question '${q}'`); else if (ENEMY_Q.has(n)) bad(where, `the question '${q}' is asked from the enemy's side`); return; }
  if (q && typeof q === 'object' && Object.keys(q).length === 1) { const [k, v] = Object.entries(q)[0]; if (k !== 'body' && k !== 'shows' && !(COUNTERS.has(k) && X.COUNT[k])) bad(where, `unknown counter '${k}' in a question`); if (!isInt(v)) bad(where, `the question { ${k}: ${v} } needs a whole number`); return; }
  bad(where, `not a question: ${JSON.stringify(q)}`); }
const NUMBERED = new Set(['hit', 'guard', 'guardNext', 'hex', 'bleed', 'fear', 'cut', 'cutNext', 'cutFight', 'edge', 'once', 'onceNext', 'guardOnce', 'heal', 'pay', 'coin', 'draw', 'effort']);
const PLAIN = new Set(['weak', 'nerve', 'effortNext', 'drawNext', 'discard', 'hexTimes', 'bleedTimes', 'litany']);
function cardFx(where, list) { if (!Array.isArray(list)) return bad(where, 'effects are a list');
  for (const e of list) { if (!Array.isArray(e) || typeof e[0] !== 'string') { bad(where, `not an effect: ${JSON.stringify(e)}`); continue; } const [k, a, b, c] = e;
    if (!CARD_FX.has(k)) { bad(where, `unknown card effect '${k}': EFFECTS.md does not have it`); continue; } if (!X.OPS[k]) { bad(where, `fight.js does not run '${k}'`); continue; } if (ENEMY_FX.has(k)) bad(where, `'${k}' is for enemies only`);
    if (k === 'if') { question(where, a); if (!Array.isArray(b)) bad(where, "'if' needs a list for when it holds"); else cardFx(where, b); if (c != null) cardFx(where, c); }
    else if (k === 'chance') { if (!(a > 0 && a < 1)) bad(where, `a chance of ${a}`); cardFx(where, b || []); cardFx(where, c || []); }
    else if (k === 'turn') { if (!TURN.has(a)) bad(where, `unknown turn key '${a}'`); }
    else if (k === 'power') { if (!POWER.has(a)) bad(where, `unknown power key '${a}'`); if (b != null && !isInt(b)) bad(where, `power ${a} of ${b}`); }
    else if (k === 'burden' || k === 'toss' || k === 'mend') { if (!BURDENS.includes(a)) bad(where, `'${k}' names '${a}': the burdens are ${BURDENS.join(', ')}`); }
    else if (k === 'fetch' || k === 'again') { if (!TYPES.has(a)) bad(where, `'${k}' of the type '${a}'`); if (k === 'fetch' && b != null && !isInt(b)) bad(where, `fetch ${b}`); }
    else if (k === 'doom') { if (!isInt(a) || !isInt(b)) bad(where, 'doom needs rounds and a number'); }
    else if (NUMBERED.has(k)) { number(where, a, k); if (k === 'hit' && b) { for (const o in b) if (!['times', 'pierce', 'through', 'holy', 'dead2'].includes(o)) bad(where, `unknown way to hit: ${o}`); if (b.times != null) number(where, b.times, 'times'); } }
    else if (PLAIN.has(k)) { if (!isInt(a)) bad(where, `'${k}' takes a whole number, not ${JSON.stringify(a)}`); } } }

// what the text must say, and what it may say, for a card's effects: {a7} {g7} {h4} {c5} {f6} for numbers that grow, [4] for fixed ones
function expected(K) { const need = [], may = [], comp = K.type === 'companion';
  const num = (letter, n) => { if (typeof n === 'number') return need.push(letter + Math.abs(n)); need.push(letter + n[0]); const k = n[2] == null ? 1 : n[2]; (k === 1 ? may : need).push('#' + k); if (n[3] != null) need.push('#' + n[3]); };
  const ask = q => { if (Array.isArray(q)) q.forEach(ask); else if (q && typeof q === 'object') { const [k, v] = Object.entries(q)[0]; (k === 'body' || k === 'shows' ? need : may).push('#' + v); } };
  const go = list => { for (const e of list || []) { const [k, a, b, c] = e;
    if (k === 'hit') { num(comp ? 'c' : 'a', a); if (b && b.times) may.push('#' + b.times); } else if (k === 'guard') num(comp ? 'c' : 'g', a); else if (k === 'guardNext') num('g', a); else if (k === 'hex') num('h', a); else if (k === 'fear') num('f', a); else if (k === 'heal') num(comp ? 'c' : '#', a);
    else if (['bleed', 'cut', 'cutNext', 'cutFight', 'edge', 'once', 'onceNext', 'guardOnce', 'pay', 'coin', 'draw', 'effort', 'effortNext', 'drawNext', 'nerve', 'discard', 'litany'].includes(k)) num('#', a);
    else if (k === 'weak') (a === 1 ? may : need).push('#' + a); else if (k === 'hexTimes' || k === 'bleedTimes') may.push('#' + a); else if (k === 'fetch') ((b || 1) === 1 ? may : need).push('#' + (b || 1)); else if (k === 'breakGuard') { if (a != null) need.push('#' + a); } else if (k === 'doom') need.push('#' + a, '#' + b);
    else if (k === 'turn') { if (a === 'cap') need.push('#' + b); if (a === 'spared') need.push('#1'); } else if (k === 'power') { if (b != null && b !== 1) need.push('#' + b); else may.push('#1'); }
    else if (k === 'if') { ask(a); go(b); go(c); } else if (k === 'chance') { may.push('#' + Math.round(a * 100)); go(b); go(c); } } };
  go(K.fx); go(K.unplayed); go(K.onDraw); go(K.thrown); if (K.cheaper) { ask(K.cheaper[0]); need.push('#' + K.cheaper[1]); } if (K.needs) ask(K.needs); return { need, may }; }
const tally = list => { const m = {}; for (const x of list) m[x] = (m[x] || 0) + 1; return m; };
const shown = k => k[0] === '#' ? `[${k.slice(1)}]` : `{${k}}`;
const uses = (K, name) => { const go = l => (l || []).some(e => e[0] === name || ((e[0] === 'if' || e[0] === 'chance') && (go(e[2]) || go(e[3])))); return go(K.fx) || go(K.unplayed) || go(K.onDraw) || go(K.thrown); };
function cardText(where, K) { const t = K.text; if (!str(t)) return bad(where, 'no text');
  const toks = []; const rest = t.replace(/\{([aghcf])(\d+)\}|\[(\d+)\]/g, (_, k, n, m) => { toks.push(k ? k + n : '#' + m); return ''; });
  if (/\d/.test(rest)) bad(where, `a number in the text is not written {a7} or [4]: “${t}”`); if (/[{}\[\]]/.test(rest)) bad(where, `a broken number in the text: “${t}”`);
  const { need, may } = expected(K), T = tally(toks), N = tally(need), M = tally(may);
  for (const k in N) if ((T[k] || 0) < N[k]) bad(where, `the effects have ${shown(k)}${N[k] > 1 ? ' ' + N[k] + ' times' : ''} and the text ${T[k] ? 'has it ' + T[k] + ' times' : 'does not'}: “${t}”`);
  for (const k in T) if (T[k] > (N[k] || 0) + (M[k] || 0)) bad(where, `the text says ${shown(k)} and the effects do not: “${t}”`);
  const comp = K.type === 'companion'; if (comp && toks.some(k => 'agf'.includes(k[0]))) bad(where, 'on a companion card every number that grows is written {c5}, or {h4} for Hex'); if (!comp && toks.some(k => k[0] === 'c')) bad(where, '{c5} is for companion cards');
  let m; const re = /\*\*([^*]+)\*\*/g; while ((m = re.exec(t))) if (!BOLD.has(m[1])) bad(where, `**${m[1]}** is not a keyword of the game`);
  const has = tr => (K.traits || []).includes(tr), says = (re, yes, what) => { if (re.test(t) !== !!yes) bad(where, yes ? `the text does not say ${what}` : `the text says ${what} and the card is not`); };
  says(/\*\*Held\*\*/, has('held'), '**Held**'); says(/\*\*Foul\*\*/, has('foul'), '**Foul**'); says(/\*\*Once in a fight\*\*\./, has('once'), '“**Once in a fight**.”'); says(/\*\*Litany\*\*/, has('litany'), '**Litany**');
  says(/\*\*Thrown\*\*:/, K.thrown, '“**Thrown**:”'); says(/\*\*Unplayed\*\*:/, K.unplayed, '“**Unplayed**:”'); says(/When you draw it/, K.onDraw, '“When you draw it”'); says(/^Cannot be played\./, K.cost == null, '“Cannot be played.” first');
  for (const [op, word] of [['bleed', 'Bleed'], ['hex', 'Hex'], ['fear', 'Fear'], ['weak', 'Weakened']]) if (uses(K, op) && !t.includes(`**${word}**`)) bad(where, `it gives ${word} and the text does not say **${word}**`);
  // the set phrases of design/cards/cards.js, so that one effect reads the same on every card
  const grows = l => (l || []).some(e => (Array.isArray(e[1]) && e[1][3] != null) || ((e[0] === 'if' || e[0] === 'chance') && (grows(e[2]) || grows(e[3])))), hit = (K, key) => { const go = l => (l || []).some(e => (e[0] === 'hit' && e[2] && e[2][key]) || ((e[0] === 'if' || e[0] === 'chance') && (go(e[2]) || go(e[3])))); return go(K.fx) || go(K.thrown) || go(K.unplayed) || go(K.onDraw); };
  for (const [yes, re, phrase] of [[uses(K, 'stall'), /The enemy plays no cards this round\./, 'The enemy plays no cards this round.'], [uses(K, 'spoil'), /the card it is preparing is never played/, 'the card it is preparing is never played'], [uses(K, 'cut'), /deals \[\d+\] less this round/, 'deals [3] less this round'],
    [uses(K, 'keep'), /Your Guard stays for the next round\./, 'Your Guard stays for the next round.'], [uses(K, 'guardNext'), /you begin next round with \{g\d+\} Guard/, 'you begin next round with {g4} Guard'], [uses(K, 'fetch'), /companion’s cards? from your draw pile into your hand/, 'a companion’s card from your draw pile into your hand'],
    [uses(K, 'toss'), /in your hand (is|are) out of this fight/, 'in your hand is out of this fight'], [uses(K, 'mend'), /mended for good/, 'mended for good'], [uses(K, 'breakGuard'), /loses (all its|up to \[\d+\]) Guard/, 'loses all its Guard'],
    [grows(K.fx) || grows(K.unplayed) || grows(K.thrown) || grows(K.onDraw), /more at most/, 'to [8] more at most'], [hit(K, 'through') && hit(K, 'pierce'), /Guard and \*\*Armour\*\* do not stop it/, 'Guard and **Armour** do not stop it'], [hit(K, 'dead2'), /The Dead and the Bodiless take double\./, 'The Dead and the Bodiless take double.'],
    [K.cheaper, /[Ii]t costs \[\d\]/, 'It costs [0] if …'], [K.needs, /^(\*\*Foul\*\*\. )?Can only be played /, 'Can only be played …, first']]) if (yes && !re.test(t)) bad(where, `the text does not use the set phrase “${phrase}”: “${t}”`); }
function cardShape(where, K) {
  if (!TYPES.has(K.type)) bad(where, `unknown type '${K.type}'`); if (!(K.cost === null || (isInt(K.cost) && K.cost >= 0 && K.cost <= 3))) bad(where, `cost ${K.cost}: 0 to 3, or null`); if (!isInt(K.tier) || K.tier < 0 || K.tier > 3) bad(where, `tier ${K.tier}`);
  for (const tr of K.traits || []) { if (!CARD_TRAITS.has(tr)) bad(where, `unknown trait '${tr}'`); if (tr === 'used') bad(where, "'used' would take a bound card out of the deck for good: use 'once'"); if (tr === 'oath') bad(where, 'a bound card is not an Oath'); }
  for (const f of ['fx', 'unplayed', 'onDraw', 'thrown']) if (K[f] != null) cardFx(`${where} ${f}`, K[f]); if (!Array.isArray(K.fx)) bad(where, 'no fx list (an empty one for a card that is never played)');
  if (K.cheaper) { if (!Array.isArray(K.cheaper) || K.cheaper.length !== 2 || !isInt(K.cheaper[1])) bad(where, 'cheaper is [question, cost]'); else { question(where + ' cheaper', K.cheaper[0]); if (K.cost != null && K.cheaper[1] >= K.cost) bad(where, 'cheaper is not cheaper'); } }
  if (K.needs) { question(where + ' needs', K.needs); if (!str(K.needsText)) bad(where, '`needs` without `needsText`: the player is told why it cannot be played'); }
  if (K.cost === null) { if ((K.fx || []).length) bad(where, 'it cannot be played and has fx'); if (!K.unplayed && !K.onDraw && !K.thrown) bad(where, 'it cannot be played and does nothing in the hand'); }
  if (K.type === 'burden' && K.cost !== null) bad(where, 'a burden cannot be played: cost null');
  if (K.type === 'companion') { if (uses(K, 'fear')) bad(where, 'Fear on a companion card: the engine adds Presence once and the text would show the companion number'); if (uses(K, 'guardNext')) bad(where, 'guardNext on a companion card grows with Finesse and the text would show the companion number'); }
  cardText(where, K); }
for (const K of Object.values(CARDS)) { const where = `card ${K.id}`;
  for (const f of Object.keys(K)) if (!CARD_FIELDS.has(f)) bad(where, `unknown field '${f}'`); if (!str(K.name)) bad(where, 'no name');
  if (K.bound !== true) bad(where, 'bound: true is missing'); if (K.school !== 'bound') bad(where, "school is 'bound'"); if (!/^[gft]-/.test(K.id)) bad(where, 'a bound card id starts g-, f- or t-');
  picture(where, 'art', K.art, 'cards'); cardShape(where, K);
  const U = K.up; if (!U || typeof U !== 'object' || !Object.keys(U).length) { bad(where, 'no upgraded form (`up`)'); continue; }
  for (const f of Object.keys(U)) { if (!UP_FIELDS.has(f)) bad(where, `up changes '${f}', which an upgrade does not change`); else if (same(U[f], K[f])) bad(where, `up.${f} is the same as the card's`); }
  if (['fx', 'unplayed', 'onDraw', 'thrown', 'cheaper', 'traits', 'needs'].some(f => f in U) && !('text' in U)) bad(where, 'up changes what the card does and not its text');
  if (U.cost != null && K.cost != null && U.cost > K.cost) bad(where, 'the upgraded form costs more');
  cardShape(where + '+', Object.assign({}, K, U)); }

// ---------------------------------------------------------------------------------------------------------------- bound cards: through the fight engine
// Each card, plain and upgraded, is drawn, read, played, thrown away by Nerve and left in the hand, against four kinds of enemy, well and hurt.
// Then every list of effects on it, each side of every `if`, is run by itself, so that no branch goes untried.
const stub = (name, type, cost, fx, o) => Object.assign({ name, type, cost, tier: 0, school: type === 'burden' ? 'burden' : 'common', text: '', fx }, o);
const STUBS = { 'check-blow': stub('Blow', 'attack', 1, [['hit', 7]]), 'check-ward': stub('Ward', 'guard', 1, [['guard', 7]]), 'check-friend': stub('Friend', 'companion', 1, [['hit', 5]]),
  'check-swing': stub('Swing', 'attack', 1, [['hit', 9]], { school: 'enemy', enemy: true }), 'check-wait': stub('Wait', 'guard', 1, [['guard', 5]], { school: 'enemy', enemy: true }), 'check-windup': stub('Wind-up', 'attack', 1, [['guard', 3]], { school: 'enemy', enemy: true, wind: 'check-swing', spoil: 10 }) };
for (const id of BURDENS.concat('broken')) if (!X.CARDS[id]) STUBS[id] = stub(id[0].toUpperCase() + id.slice(1), 'burden', null, []);
const foe = (name, deck, o) => Object.assign({ name, body: [300, 0], breakAt: 0, deck: [[deck, 4]], yields: null }, o);
const FOES = { 'check-fighter': foe('Fighter', 'check-swing'), 'check-sleeper': foe('Sleeper', 'check-wait'), 'check-corpse': foe('Corpse', 'check-swing', { natures: ['dead'] }), 'check-winder': foe('Winder', 'check-windup') };
X.use({ cards: Object.assign({}, STUBS, CARDS), foes: FOES });
const WAYS = [['well', {}], ['hurt and marked', { body: 9, coin: 40, wounds: 3, mark: true }]];
const finite = (where, S) => { const F = S.fight, f = F.foe, bag = { body: S.me.body, coin: S.me.coin, nerve: S.me.nerve, guard: F.me.guard, hex: F.me.hex, 'enemy Body': f.body, 'enemy Guard': f.guard, 'enemy Hex': f.hex, 'enemy Bleed': f.bleed, 'enemy Fear': f.fear, 'enemy bonus': f.bonus, weak: f.weak };
  for (const k in F.turn || {}) if (typeof F.turn[k] !== 'boolean' && F.turn[k] != null && k !== 'countered') bag['turn.' + k] = F.turn[k]; for (const k in F.nx) bag['next.' + k] = F.nx[k]; for (const k in F.pw) bag['power.' + k] = F.pw[k];
  for (const k in bag) if (k !== 'turn.last' && k !== 'turn.kinds' && k !== 'turn.back' && (typeof bag[k] !== 'number' || !Number.isFinite(bag[k])))   /* turn.last names the kind of the last card, turn.kinds counts the kinds, turn.back names the cards that Returned */ { bad(where, `after it, ${k} is ${JSON.stringify(bag[k])}`); return false; } return true; };
function fight(id, up, enemy, way, hand) { const deck = [id, id, id, 'check-friend', 'check-friend', 'wound', 'dread', 'guilt', 'check-blow', 'check-blow', 'check-ward'].concat(Array(way.wounds || 0).fill('wound')).map(x => x === id ? { id, up } : { id: x });
  const S = { seed: 11, me: { body: way.body || 30, max: 36, nerve: 2, nerveMax: 3, coin: way.coin || 12, attr: { might: 2, finesse: 2, wits: 2, will: 2, presence: 2 }, kit: {}, deck } };
  X.begin(S, enemy, 0, hand ? { startHand: hand } : {}); const F = S.fight; F.turn.effort = 9; if (way.mark) { F.foe.hex = 3; F.foe.bleed = 4; F.foe.guard += 5; F.foe.body = 120; F.me.guard = 4; } return S; }
const answer = S => { const F = S.fight; if (F.ask) X.choose(S, F.hand.slice(0, F.ask.n).map(c => c.uid)); };
const leaves = list => { const out = []; const go = l => { if (!Array.isArray(l) || !l.length) return; out.push(l); for (const e of l) if (e[0] === 'if' || e[0] === 'chance') { go(e[2]); go(e[3]); } }; go(list); return out; };
let plays = 0, branches = 0;
for (const K of Object.values(CARDS)) for (const up of [false, true]) { const id = K.id, where = `card ${id}${up ? '+' : ''} in a fight`; let played = 0, refused = null;
  try { const D = X.def({ id, up }); if (up && !D.upgraded) { bad(where, 'the engine finds no upgraded form'); continue; }
    for (const enemy of Object.keys(FOES)) for (const [wayName, way] of WAYS) { const here = `${where} (${FOES[enemy].name}, ${wayName})`;
      // a deck of it, as it comes
      let S = fight(id, up, enemy, way, null), mine = S.fight.hand.find(c => c.id === id); if (mine) { const t = X.text(mine, S); if (/[{}]/.test(t)) bad(here, `its text does not render: “${t}”`); }
      for (let r = 0; r < 3 && !S.fight.done; r++) { for (const c of S.fight.hand.slice()) if (c.id === id && !X.refusal(S, c) && X.play(S, c.uid)) { played++; plays++; answer(S); finite(here, S); if (S.fight.done) break; } if (!S.fight.done) { X.endRound(S); finite(here, S); S.fight.turn.effort = 9; } }
      // in the opening hand, beside a Wound, a Dread and a companion
      S = fight(id, up, enemy, way, [id, 'wound', 'dread', 'check-friend', 'check-blow']); mine = S.fight.hand.find(c => c.id === id); if (!mine) { bad(here, 'it did not come to the hand'); continue; }
      const why = X.refusal(S, mine); if (D.cost == null) { if (!why) bad(here, 'it has no cost and the engine would play it'); } else if (why) refused = why; else { if (!X.play(S, mine.uid)) bad(here, 'the engine would not play it'); else { played++; plays++; answer(S); finite(here, S); } }
      if (!S.fight.done) { X.endRound(S); finite(here, S); } if (!S.fight.done) { X.endRound(S); finite(here, S); }
      // thrown away by Nerve, then left in the hand at the end of the round
      S = fight(id, up, enemy, way, [id, id, 'guilt', 'check-friend', 'check-ward']); if (!X.nerve(S)) bad(here, 'Nerve could not be spent'); else finite(here, S); if (!S.fight.done) { X.endRound(S); finite(here, S); }
      // every list of effects by itself
      for (const f of ['fx', 'unplayed', 'onDraw', 'thrown']) for (const list of leaves(D[f])) { S = fight(id, up, enemy, way, [id, 'wound', 'dread', 'guilt', 'check-friend']); const c = S.fight.hand.find(c => c.id === id);
        X.OPS.if(S, 'me', c, [], list, []); branches++; answer(S); if (finite(`${here}, ${f} ${JSON.stringify(list)}`, S) && !S.fight.done) { X.endRound(S); finite(`${here}, the round after ${f} ${JSON.stringify(list)}`, S); } } }
    if (D.cost != null && !played) bad(where, `it was never played${refused ? `: “${refused}”` : ''}`);
  } catch (e) { bad(where, `the engine threw: ${e.message}`); } }

// ---------------------------------------------------------------------------------------------------------------- services
const KINDS_OF = ['heal', 'mend', 'remove', 'upgrade', 'card', 'gear'], gives = {};         // what each service makes reachable for coin
function worldFx(where, list, found) { if (!Array.isArray(list)) return bad(where, 'fx is a list');
  for (const e of list) { if (!Array.isArray(e) || typeof e[0] !== 'string') { bad(where, `not an effect: ${JSON.stringify(e)}`); continue; } const [k, a, b, c, d] = e; found.push(e);
    if (!WORLD_FX.has(k)) { bad(where, `unknown effect '${k}': WORLD.md does not have it`); continue; }
    const opts = (o, keys) => { if (o == null) return; if (typeof o !== 'object') return bad(where, `'${k}' takes { ${keys.join(', ')} }`); for (const x in o) if (!keys.includes(x)) bad(where, `'${k}' does not know '${x}'`);
      if (o.tier && !(Array.isArray(o.tier) && o.tier.length === 2 && o.tier[0] <= o.tier[1])) bad(where, `tier ${JSON.stringify(o.tier)}: [lowest, highest]`); if (o.type && !TYPES.has(o.type)) bad(where, `unknown card type '${o.type}'`); if (o.slot && !SLOTS.has(o.slot)) bad(where, `unknown slot '${o.slot}'`); };
    if (['coin', 'body', 'heal', 'max', 'nerve', 'nerveMax'].includes(k)) { if (!isInt(a) || a === 0) bad(where, `'${k}' of ${JSON.stringify(a)}`); }
    else if (k === 'attr') { if (!ATTRS.has(a)) bad(where, `unknown attribute '${a}'`); if (!isInt(b)) bad(where, 'attr needs a number'); }
    else if (k === 'card') { if (!BURDENS.includes(a)) bad(where, `names the card '${a}': the other cards are not settled, so sell a ware or make an offer of cards`); }
    else if (k === 'cards') { opts(a, ['n', 'tier', 'type', 'school', 'title']); if (a && a.tier && a.tier[1] > 3) bad(where, 'no mythic cards in the first build'); }
    else if (k === 'remove') { opts(a, ['n', 'burden', 'type']); if (a && ![undefined, false, true, 'only'].includes(a.burden)) bad(where, "remove: burden is false, true or 'only'"); }
    else if (k === 'upgrade') opts(a, ['n', 'random', 'type']);
    else if (k === 'burden' || k === 'mend') { if (!BURDENS.includes(a) && !(k === 'mend' && a === 'any')) bad(where, `'${k}' names '${a}': the burdens are ${BURDENS.join(', ')}`); if (b != null && !isInt(b) && !(k === 'mend' && b === 'all')) bad(where, `'${k}' of ${b}`); }
    else if (k === 'gear') { if (!GEAR[a]) bad(where, `no gear '${a}'`); else if (GEAR[a].wants) bad(where, `the gear '${a}' does nothing yet`); }
    else if (k === 'gears') { opts(a, ['n', 'tier', 'slot', 'title']); }
    else if (k === 'follower') { if (!FOLLOWERS[a]) bad(where, `no follower '${a}'`); }
    else if (k === 'trait' || k === 'untrait') { if (!TRAITS[a]) bad(where, `no trait '${a}'`); }
    else if (k === 'fight') bad(where, 'a service does not start a fight');
    else if (k === 'chance') { if (!(a > 0 && a < 1)) bad(where, `a chance of ${a}`); worldFx(where, b || [], found); worldFx(where, c || [], found); }
    else if (k === 'test') { if (!ATTRS.has(a)) bad(where, `unknown attribute '${a}'`); if (!isInt(b)) bad(where, 'test needs a number'); worldFx(where, c || [], found); worldFx(where, d || [], found); }
    else if (k === 'pick') { if (!Array.isArray(a) || a.length < 2) bad(where, 'pick needs two options or more'); else for (const o of a) { if (!str(o.label)) bad(where, 'an option without a label'); need(where, o.need); worldFx(where, o.fx || [], found); } }
    else if (k === 'say') { if (!str(a)) bad(where, 'say needs a line'); } else if (k === 'var') { if (!str(a)) bad(where, 'var needs a key'); }
    else if (k === 'carry') { if (!CARRY.has(a)) bad(where, `unknown carry key '${a}' (WORLD.md knows ${[...CARRY].join(', ')})`); } } }
function need(where, n) { if (n == null) return; for (const k in n) { const v = n[k]; if (!NEED.has(k)) { bad(where, `unknown need '${k}' (WORLD.md knows ${[...NEED].join(', ')})`); continue; }
  if (['coin', 'body', 'nerve'].includes(k) && !isInt(v)) bad(where, `need.${k} is a whole number`); if (k === 'attr' && !(Array.isArray(v) && ATTRS.has(v[0]) && isInt(v[1]))) bad(where, "need.attr is ['wits', 3]");
  if ((k === 'trait' || k === 'notTrait') && !TRAITS[v]) bad(where, `no trait '${v}'`); if (k === 'burden' && v !== 'any' && !BURDENS.includes(v)) bad(where, `need.burden '${v}'`); if (k === 'follower' && v !== true && !FOLLOWERS[v]) bad(where, `no follower '${v}'`);
  if (k === 'gear' && !SLOTS.has(v) && !GEAR[v]) bad(where, `need.gear '${v}' is not a slot or a piece`); if (k === 'room' && v !== true) bad(where, 'need.room is true'); if (k === 'card' && (typeof v !== 'object' || Object.keys(v).some(x => !['type', 'school', 'tier'].includes(x)))) bad(where, 'need.card is { type, school, tier }'); } }
for (const id of SHARED) if (!SERVICES[id]) bad('services', `the shared service '${id}' is missing`);
for (const V of Object.values(SERVICES)) { const at = `service ${V.id}`, g = gives[V.id] = {};
  if (!str(V.name)) bad(at, 'no name'); if (!str(V.line)) bad(at, 'no line'); picture(at, 'who', V.who, 'figures'); if (V.wants !== undefined && !str(V.wants)) bad(at, '`wants` is a sentence');
  if (!Array.isArray(V.offers) || V.offers.length < 3 || V.offers.length > 5) { bad(at, `${(V.offers || []).length} offers: a service has 3 to 5`); if (!Array.isArray(V.offers)) continue; }
  const labels = {}; V.offers.forEach((o, i) => { const where = `${at}, offer ${i + 1}${o.label ? ` “${o.label}”` : o.ware ? ` (${o.ware} ware)` : ''}`;
    if (o.ware !== undefined) { for (const k in o) if (!['ware', 'tier', 'slot', 'type', 'school'].includes(k)) bad(where, `a ware does not know '${k}'`); if (o.ware !== 'gear' && o.ware !== 'card') return bad(where, "a ware is 'gear' or 'card'");
      if (!(Array.isArray(o.tier) && o.tier.length === 2 && isInt(o.tier[0]) && isInt(o.tier[1]) && o.tier[0] >= 0 && o.tier[0] <= o.tier[1])) return bad(where, `tier ${JSON.stringify(o.tier)}: [lowest, highest]`);
      if (o.ware === 'gear') { if (o.type || o.school) bad(where, 'a gear ware has a slot, not a type or a school'); if (o.slot && !SLOTS.has(o.slot)) bad(where, `unknown slot '${o.slot}'`); if (o.tier[1] > 2) bad(where, 'legendary gear is not sold');
        if (!working.some(x => x.tier >= o.tier[0] && x.tier <= o.tier[1] && (!o.slot || x.slot === o.slot))) bad(where, 'no piece of gear fits it'); g.gear = true; }
      else { if (o.slot) bad(where, 'a card ware has no slot'); if (o.type && !TYPES.has(o.type)) bad(where, `unknown card type '${o.type}'`); if (o.tier[1] > 3) bad(where, 'no mythic cards in the first build'); g.card = true; } return; }
    for (const k in o) if (!['label', 'text', 'price', 'need', 'fx', 'once', 'foul', 'hint', 'some'].includes(k)) bad(where, `an offer does not know '${k}'`);
    if (!str(o.label)) bad(where, 'no label'); else { if (labels[o.label]) bad(where, 'the same label twice in one service'); labels[o.label] = true; } if (!str(o.text)) bad(where, 'no text'); if (!isInt(o.price) || o.price < 0) bad(where, `price ${o.price}`);
    if (o.once !== undefined && typeof o.once !== 'boolean') bad(where, 'once is true or left out'); need(where, o.need); const found = []; if (!Array.isArray(o.fx) || !o.fx.length) return bad(where, 'no fx'); worldFx(where, o.fx, found);
    const of = k => found.filter(e => e[0] === k), N = o.need || {}, body = of('body').filter(e => e[1] < 0).reduce((n, e) => n - e[1], 0), top = o.fx.map(e => e[0]);
    if (of('var').length) bad(where, "a counter of the stay ('var') belongs to the law of one place: say it under `wants`");
    const worst = l => (l || []).reduce((t, e) => t + (e[0] === 'body' && e[1] < 0 ? -e[1] : e[0] === 'test' ? Math.max(worst(e[3]), worst(e[4])) : e[0] === 'chance' ? Math.max(worst(e[2]), worst(e[3])) : e[0] === 'pick' ? Math.max(0, ...(e[1] || []).map(x => worst(x.fx))) : 0), 0), plain = o.fx.reduce((t, e) => t + (e[0] === 'body' && e[1] < 0 ? -e[1] : 0), 0);
    if (worst(o.fx) > plain && !(N.body >= worst(o.fx))) bad(where, `it can take ${worst(o.fx)} Body inside a test or a choice, where run.js does not look before it refuses a deadly offer: say need: { body: ${worst(o.fx)} }`);
    if ((of('upgrade').length || of('remove').length || of('hold').length || of('attr').length || of('nerveMax').length || of('max').some(e => e[1] > 0)) && !o.once) bad(where, 'it changes the character for good and can be bought again: mark it once');
    if (of('follower').length && !N.room) bad(where, 'it hires a follower without need: { room: true }: the coin could buy nothing');
    for (const e of of('mend')) if (!N.burden || (N.burden !== 'any' && e[1] !== 'any' && N.burden !== e[1])) bad(where, `it mends a ${e[1]} without need: { burden: '${e[1]}' }: the coin could buy nothing`);
    if (of('remove').some(e => e[1] && e[1].burden === 'only') && !N.burden) bad(where, "it removes a burden without need: { burden: 'any' }");
    for (const e of of('gear')) if (GEAR[e[1]] && GEAR[e[1]].price !== o.price) bad(where, `${e[1]} costs ${GEAR[e[1]].price} and is sold here for ${o.price}`);
    // the going rates
    if (same(top, ['heal']) && o.fx[0][1] < 90) { const n = o.fx[0][1]; if (o.price < n * PRICES.heal * .7 || o.price > n * PRICES.heal * 1.3) bad(where, `${n} Body for ${o.price} coin: healing goes at about ${PRICES.heal} coin a point`); }
    if (same(top, ['mend']) && o.fx[0][1] === 'wound' && o.fx[0][2] !== 'all' && (o.price < PRICES.mend - 4 || o.price > PRICES.mend + 2)) bad(where, `a Wound mended for ${o.price}: the going rate is ${PRICES.mend}`);
    if (of('remove').some(e => !e[1] || e[1].burden !== 'only') && !body && o.price < PRICES.remove) bad(where, `a card removed for ${o.price}: the going rate is ${PRICES.remove}, and rising`);
    if (of('upgrade').length && !body) { const rate = of('upgrade').every(e => e[1].random) ? Math.round(PRICES.upgrade * .6) : PRICES.upgrade; if (o.price < rate - 2 || o.price > rate + 2) bad(where, `a card upgraded for ${o.price}: the going rate is ${rate}`); }
    // the text says the numbers the effects carry, and no others
    const inText = [...o.text.matchAll(/\[[+-]?(\d+)!?\]/g)].map(m => +m[1]), digits = (o.text.match(/\d+/g) || []).map(Number), inFx = []; (function nums(l) { for (const e of l) { const k = e[0];
      if (k === 'heal' && e[1] >= 90) { if (!/\*\*Health\*\*.* maximum/.test(o.text)) bad(where, 'it heals everything and the text does not say “**Health** up to your maximum”'); } else if (k === 'nerve' && e[1] >= 9) { if (!/\*\*Nerve\*\*.* maximum/.test(o.text)) bad(where, 'it gives all Nerve and the text does not say “**Nerve** up to your maximum”'); }
      else if (['coin', 'body', 'heal', 'max', 'nerve', 'nerveMax'].includes(k)) inFx.push(Math.abs(e[1])); else if (k === 'mend' && isInt(e[2])) inFx.push(e[2]); else if (k === 'attr') inFx.push(Math.abs(e[2])); else if (k === 'test') { inFx.push(e[2]); nums(e[3] || []); nums(e[4] || []); } else if (k === 'chance') { nums(e[2] || []); nums(e[3] || []); } else if (k === 'pick') for (const x of e[1] || []) nums(x.fx || []); } })(o.fx);
    for (const n of inText) if (!inFx.includes(n) && n !== o.price) bad(where, `the text says ${n} and the effects do not: “${o.text}”`); for (const n of inFx) if (!digits.includes(n) && n !== 1) bad(where, `the effects have ${n} and the text does not: “${o.text}”`);
    if (o.price > 0) { if (of('heal').length || of('body').some(e => e[1] > 0)) g.heal = true; if (of('mend').some(e => e[1] === 'wound' || e[1] === 'any')) g.mend = true; if (of('remove').some(e => !e[1] || e[1].burden !== 'only')) g.remove = true; if (of('upgrade').length) g.upgrade = true; if (of('cards').length) g.card = true; if (of('gear').length || of('gears').length) g.gear = true; } }); }

// ---------------------------------------------------------------------------------------------------------------- places
const cover = {}; { const used = new Set();
  for (const p of Object.keys(PLACE_SERVICES)) if (!TWELVE.includes(p)) bad(`place ${p}`, 'not one of the twelve places of the first build');
  for (const p of TWELVE) { const K = KINDS[p], M = PLACE_SERVICES[p]; cover[p] = {}; if (!K) { bad(`place ${p}`, 'not in design/world/places.js'); continue; } if (!M) { bad(`place ${p}`, 'no services given'); continue; }
    const names = K.locations.filter(l => l.step === 'service').map(l => l.name);
    for (const n of names) if (!(n in M)) bad(`place ${p}`, `its service location “${n}” has no service`);
    for (const n of Object.keys(M)) { const L = K.locations.find(l => l.name === n); if (!L) { bad(`place ${p}`, `“${n}” is not a location there (it has ${K.locations.map(l => l.name).join(', ')})`); continue; } if (L.step !== 'service') bad(`place ${p}`, `“${n}” is a ${L.step}, not a service`);
      if (!SERVICES[M[n]]) { bad(`place ${p}`, `“${n}” has the service '${M[n]}', which does not exist`); continue; } used.add(M[n]); Object.assign(cover[p], gives[M[n]]);
      if (L.who && SERVICES[M[n]].who && L.who !== SERVICES[M[n]].who) bad(`place ${p}`, `“${n}” is kept by ${L.who} in places.js and its service '${M[n]}' by ${SERVICES[M[n]].who}`); } }
  for (const id of Object.keys(SERVICES)) if (!used.has(id)) bad(`service ${id}`, 'no place has it');
  for (const k of KINDS_OF) { const n = TWELVE.filter(p => cover[p][k]).length; if (n < 7) bad('places', `${k} can be bought in only ${n} of the twelve places: it should be within reach in most`); } }

// ---------------------------------------------------------------------------------------------------------------- the going rates
{ const P = PRICES; if (!Array.isArray(P.card) || P.card.length < 4 || P.card.some((n, i) => !isInt(n) || (i && n <= P.card[i - 1]))) bad('PRICES', 'card is a rising list of prices by tier'); for (const k of ['heal', 'mend', 'remove', 'upgrade']) if (!(P[k] > 0)) bad('PRICES', `${k} is missing`);
  const offers = Object.values(SERVICES).flatMap(V => (V.offers || []).filter(o => !o.ware && Array.isArray(o.fx))), at = (k, price) => offers.some(o => o.price === price && o.fx.length === 1 && o.fx[0][0] === k);
  if (!at('mend', P.mend)) bad('PRICES', `no service mends a Wound for ${P.mend}`); if (!at('remove', P.remove)) bad('PRICES', `no service removes a card for ${P.remove}`); if (!at('upgrade', P.upgrade)) bad('PRICES', `no service upgrades a card for ${P.upgrade}`); }

// ---------------------------------------------------------------------------------------------------------------- through run.js, where it is there
// The run engine and its stand-in world are not part of the sheet, so their absence is a note. What they cannot do with the sheet is an error.
(function world() { let R, W; try { R = require('../run.js'); W = require('../test-world.js'); } catch (e) { return notes.push(`Not tried in run.js: ${e.message.split('\n')[0]}`); }
  const hero = W && W.heroes && W.heroes[0]; if (!hero || !['use', 'newRun', 'refresh', 'apply', 'lack', 'drawGear'].every(k => typeof R[k] === 'function')) return notes.push('Not tried in run.js: it has changed shape.');
  X.use({ cards: CARDS }); R.use({ gear: GEAR, followers: FOLLOWERS, traits: TRAITS, services: SERVICES });
  const fresh = () => { const S = R.newRun(5, hero); S.me.coin = 500; S.me.attr.presence = 8; S.me.max0 = 40; R.refresh(S); S.me.body = 30; for (const b of ['wound', 'wound', 'dread', 'guilt', 'debt']) S.me.deck.push({ id: b }); return S; };
  let tried = 0; const tryIt = (where, f) => { tried++; try { f(); } catch (e) { bad(where, `run.js could not carry it out: ${e.message}`); } };
  const arrives = (where, S, was, T, src) => { for (const k in T.kit || {}) if ((S.me.kit[k] || 0) - (was[k] || 0) !== T.kit[k]) bad(where, `run.js: kit.${k} did not arrive`); if (T.card && !S.me.deck.some(c => c.id === T.card && c.bound === src)) bad(where, 'run.js: its card did not join the deck'); };
  for (const g of working) tryIt(`gear ${g.id}`, () => { const S = fresh(), was = Object.assign({}, S.me.kit); R.apply(S, [['gear', g.id]], []); if (S.me.gear[g.slot] !== g.id) return bad(`gear ${g.id}`, 'run.js did not put it in its slot'); arrives(`gear ${g.id}`, S, was, g, 'gear:' + g.id);
    const other = working.find(x => x.slot === g.slot && x.id !== g.id && x.card !== g.card); if (other && g.card) { R.apply(S, [['gear', other.id]], []); if (S.me.deck.some(c => c.id === g.card)) bad(`gear ${g.id}`, 'run.js: its card stayed in the deck after the piece was put down'); } });
  for (const f of Object.values(FOLLOWERS)) tryIt(`follower ${f.id}`, () => { const S = fresh(); S.me.followers = []; R.refresh(S); const was = Object.assign({}, S.me.kit); R.apply(S, [['follower', f.id]], []); if (!S.me.followers.includes(f.id)) return bad(`follower ${f.id}`, 'run.js did not let them join'); arrives(`follower ${f.id}`, S, was, f, 'follower:' + f.id); });
  for (const t of Object.values(TRAITS)) tryIt(`trait ${t.id}`, () => { const S = fresh(); S.me.traits = []; R.refresh(S); const was = Object.assign({}, S.me.kit); R.apply(S, [['trait', t.id]], []); if (!S.me.traits.includes(t.id)) return bad(`trait ${t.id}`, 'run.js did not give it'); arrives(`trait ${t.id}`, S, was, t, 'trait:' + t.id);
    if (typeof R.oathbound === 'function' && R.oathbound(S) !== (t.oathbound === true)) bad(`trait ${t.id}`, 'run.js disagrees about who is Oathbound'); });
  // whole kits: one piece in every slot, two followers and two traits, then three rounds of a fight with everything in the deck
  const bySlot = {}; for (const g of working) (bySlot[g.slot] = bySlot[g.slot] || []).push(g); const rounds = Math.max(...Object.values(bySlot).map(l => l.length)), F = Object.keys(FOLLOWERS), T = Object.keys(TRAITS), enemy = Object.keys(X.FOES).find(id => !/^check-/.test(id));
  for (let i = 0; i < rounds && enemy; i++) tryIt(`kit ${i + 1}`, () => { const S = fresh(); S.me.body = S.me.max; for (const s in bySlot) R.apply(S, [['gear', bySlot[s][i % bySlot[s].length].id]], []); S.me.followers = []; S.me.traits = []; R.refresh(S);
    R.apply(S, [['follower', F[i % F.length]], ['follower', F[(i + 3) % F.length]], ['trait', T[i % T.length]], ['trait', T[(i + 5) % T.length]]], []); S.me.body = S.me.max; X.begin(S, enemy, 0, {});
    for (let r = 0; r < 3 && !S.fight.done; r++) { for (const c of S.fight.hand.slice()) { const t = X.text(c, S); if (/[{}]/.test(t)) bad(`card ${c.id}`, `its text does not render in a run: “${t}”`); if (!S.fight.done && !X.refusal(S, c)) { X.play(S, c.uid); answer(S); } } if (!S.fight.done) X.endRound(S); } finite(`kit ${i + 1}`, S); });
  // every offer: someone well off can take it, and run.js carries it out; every gear ware has stock
  for (const V of Object.values(SERVICES)) (V.offers || []).forEach((o, i) => { const where = `service ${V.id}, offer ${i + 1}${o.label ? ` “${o.label}”` : ''}`;
    if (o.ware === 'gear') return tryIt(where, () => { if (!R.drawGear(fresh(), { n: 1, tier: o.tier, slot: o.slot }).length) bad(where, 'run.js draws no stock for this ware'); }); if (o.ware || !Array.isArray(o.fx)) return;
    const lists = []; (function go(l) { lists.push(l); for (const e of l) { if (e[0] === 'test') { go(e[3] || []); go(e[4] || []); } if (e[0] === 'chance') { go(e[2] || []); go(e[3] || []); } if (e[0] === 'pick') for (const x of e[1] || []) go(x.fx || []); } })(o.fx);
    tryIt(where, () => { const S = fresh(), why = R.lack(S, o); if (why) return bad(where, `a character with coin, burdens and room still cannot take it: “${why}”`); for (const l of lists) { const N = fresh(); R.apply(N, l, []); if (N.over) bad(where, 'it kills a character at 30 Body'); } }); });
  notes.push(`Tried in run.js with its stand-in world: ${tried} things carried, worn, hired, fought with and bought.`);
})();

// ---------------------------------------------------------------------------------------------------------------- the count
const pad = (s, n) => String(s).padEnd(n), num = (s, n) => String(s).padStart(n);
console.log('Gear that works, by slot and tier');
console.log('  ' + pad('', 8) + TIER.map(t => num(t, 11)).join('') + num('all', 7));
for (const s of SLOTS) { const row = working.filter(g => g.slot === s); console.log('  ' + pad(s, 8) + TIER.map((t, i) => num(row.filter(g => g.tier === i).length, 11)).join('') + num(row.length, 7)); }
console.log('  ' + pad('all', 8) + TIER.map((t, i) => num(working.filter(g => g.tier === i).length, 11)).join('') + num(working.length, 7));
{ const better = working.filter(g => g.tier >= 1); console.log(`  ${working.filter(g => g.card).length} bring a card, ${working.filter(g => g.kit).length} have a kit, ${working.filter(g => g.card && g.kit).length} both; ${better.filter(g => g.card || Object.keys(g.kit || {}).length > 1).length} of ${better.length} uncommon-and-better pieces carry a card or a kit of two parts.`);
  if (dormant.length) console.log(`  ${dormant.length} more wait for a rule and are kept out of every draw: ${dormant.map(g => g.id).join(', ')}.`); }
{ const C = Object.values(CARDS), by = p => C.filter(c => c.id.startsWith(p)).length; console.log(`Bound cards: ${C.length} (${by('g-')} of gear, ${by('f-')} of followers, ${by('t-')} of traits). By type: ${[...TYPES].map(t => `${C.filter(c => c.type === t).length} ${t}`).join(', ')}. In the engine: ${plays} plays, ${branches} lists of effects run by themselves.`); }
console.log(`Followers: ${Object.keys(FOLLOWERS).length}. Traits: ${Object.keys(TRAITS).length} (${Object.values(TRAITS).filter(t => t.kind === 'scar').length} scars).`);
{ const V = Object.values(SERVICES), offers = V.reduce((n, v) => n + (v.offers || []).length, 0); console.log(`Services: ${V.length} (${SHARED.filter(id => SERVICES[id]).length} shared, ${V.length - SHARED.filter(id => SERVICES[id]).length} written for one location), ${offers} offers. ${V.filter(v => v.wants).length} hold something no offer can say yet.`); }
console.log('What coin can buy, place by place');
console.log('  ' + pad('', 17) + KINDS_OF.map(k => num(k, 9)).join('') + '   services');
for (const p of TWELVE) console.log('  ' + pad(p, 17) + KINDS_OF.map(k => num((cover[p] || {})[k] ? 'yes' : '.', 9)).join('') + '   ' + Object.values(PLACE_SERVICES[p] || {}).join(', '));
console.log('  ' + pad('places', 17) + KINDS_OF.map(k => num(TWELVE.filter(p => (cover[p] || {})[k]).length, 9)).join(''));
for (const n of notes) console.log('Note: ' + n);
if (errors.length) { console.error(`\nCHECK FAILED: ${errors.length} thing${errors.length > 1 ? 's' : ''} wrong in the sheet.`); for (const e of errors) console.error('  ' + e); process.exit(1); }
console.log('\nThe sheet holds.');
