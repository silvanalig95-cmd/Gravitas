// Gravitas: checks data/events.js against the world language in WORLD.md, and then against the run engine itself.
//   node play/game/data/check-events.js               every check
//   node play/game/data/check-events.js --no-engine   the data alone, without driving it through run.js
//   node play/game/data/check-events.js --part 1/8     an eighth of what is played through the engine: the whole takes an hour, so run the parts side by side
// It fails loudly: a list of problems and exit code 1.
'use strict';
const path = require('path');
const { EVENTS, TERMS } = require('./events.js');

const FAMILIES = ['town', 'hold', 'holy', 'wild', 'ruin', 'war', 'under', 'water', 'uncanny', 'outcast'];
const DEPTHS = ['early', 'mid', 'late', 'any'];
const BANDS = ['early', 'mid', 'late'];
const ATTR = ['might', 'finesse', 'wits', 'will', 'presence'];
const EFFECTS = ['coin', 'body', 'heal', 'max', 'nerve', 'nerveMax', 'attr', 'card', 'cards', 'remove', 'upgrade', 'edition', 'hold', 'burden', 'mend', 'gear', 'gears', 'follower', 'dismiss', 'trait', 'untrait', 'school', 'fight', 'chance', 'test', 'pick', 'say', 'var', 'carry'];
const NEEDS = ['coin', 'body', 'nerve', 'attr', 'trait', 'notTrait', 'card', 'burden', 'follower', 'gear', 'room'];
const ENGINE_TERMS = ['hand', 'keepHand', 'startHand', 'maxPlays', 'roundGuard', 'guard', 'allyHits', 'piles', 'body', 'max', 'hex', 'fear', 'extraBody', 'extraHit', 'breakMore', 'noBreak', 'noYield', 'foeGuard', 'foeHeal', 'curseHeals', 'deck', 'idle', 'leaveAfter', 'hidden', 'foresee', 'ring'];
// what this file may name while the other lists are being written
const CARD_IDS = ['strike', 'guard', 'wound', 'debt', 'dread', 'guilt'];
CARD_IDS.push('crownunderhill', 'marrowstone', 'taxseal', 'standardstands', 'thieftakersknot');   // expansion 1: the events at the end of events.js hand out these cards by name
const BURDENS = ['wound', 'debt', 'dread', 'guilt'];
const FOLLOWERS = ['hired-blade', 'hound', 'pilgrim', 'squire', 'torchbearer'];
FOLLOWERS.push('pack-mule', 'gutter-boy', 'sexton', 'alewife', 'runaway-novice', 'raven', 'poachers-daughter', 'pedlar', 'journeyman-smith', 'straggler', 'plague-doctor', 'gleeman', 'moneylenders-bruiser', 'poor-knight', 'destrier', 'cunning-woman', 'catchpole', 'quiet-woman', 'hostage', 'abbess-of-saint-hilds', 'hungry-child');   // the second company (data/sheet.js)
FOLLOWERS.push('bear-leader', 'skinner', 'sled-driver');   // EXPANSION 3A
// ==== EXPANSION 4c begin ====
FOLLOWERS.push('w4-man-from-the-nets', 'w4-widow-of-ravensey', 'w4-cradle-cat'); EFFECTS.push('w4did', 'w4law'); NEEDS.push('otherLaw');   // The Drowned Shore (x4c.js)
// ==== EXPANSION 4c end ====
const TRAITS = ['oathbound'], DID = new Set(EVENTS.flatMap(e => (JSON.stringify([e.options, e.recalls || []]).match(/"w4did","\w+"/g) || []).map(x => x.split('"')[3])));   // DID: EXPANSION 4c, what the events of The Drowned Shore remember
FOLLOWERS.push('stone-counter', 'man-without-a-name', 'cattle-dog'); CARD_IDS.push('to_ring', 'elmboard', 'wendnessdam', 'thrandpurse', 'edranload');   // EXPANSION 3C: The Old Things (x3c.js)
CARD_IDS.push('j4_loom');   // EXPANSION 4B (x4b.js)
{ const W = require('./wolfskin-b.js'); FOLLOWERS.push(...W.FOLLOWERS.map(f => f.id)); TRAITS.push(...W.TRAITS.map(t => t.id)); }   // WOLFSKIN B (added line)
const SLOTS = ['hand', 'off', 'body', 'feet', 'charm', 'pack'];
const TYPES = ['attack', 'guard', 'curse', 'trick', 'companion'];
const CARRY = ['gateIdle', 'noHeal'];           // 'noGate' would skip a fight, so it is not allowed here
// the families of the lands on the map. A land of any kind can lie near the start of a run or far from it, so each family is met at every depth
const BUILD = ['town', 'holy', 'uncanny', 'ruin', 'wild', 'water', 'hold', 'war', 'under'];
// what the law of a land of that family sets on every fight, over anything a term says. A term that sets the same key there would be a rule that does not hold.
const LAW_SETS = { hold: ['maxPlays', 'roundGuard'], water: ['hand', 'keepHand'] };
const MIN = { door: 6, unknown: 4 };

const errors = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const isInt = n => Number.isInteger(n);
const tierPair = t => Array.isArray(t) && t.length === 2 && t.every(isInt) && t[0] >= 0 && t[1] <= 4 && t[0] <= t[1];
const onlyKeys = (o, keys) => Object.keys(o || {}).every(k => keys.includes(k));
// run.js draws an event at a depth if it is for any depth, for that depth, or for the middle when the run is late
const drawnAt = (e, band) => e.depth === 'any' || e.depth === band || (band === 'late' && e.depth === 'mid');

function optional(file) { try { return require(file); } catch (e) { return null; } }
const catalogue = optional(path.join(__dirname, '../../../design/world/events.js'));
const FOE_IDS = Object.keys((optional(path.join(__dirname, 'game.js')) || { DATA: {} }).DATA.foes || {});
const manifest = optional(path.join(__dirname, '../../../art/manifest.json'));
const CAT = catalogue ? new Set(catalogue.ENTRIES.map(e => e.id)) : null;
const ART = manifest ? new Set(manifest.pictures.map(p => p.id)) : null;

function checkText(where, key, s, o) { o = o || {};
  if (typeof s !== 'string' || !s.trim()) return err(where, `${key} is missing`);
  if (/[\u2014\u2013]/.test(s)) err(where, `${key} has a dash flourish`);
  // an effect in lines (WORDING.md): its marks are not counted, and no line ends in a full stop
  if (o.lines) { if (/\n/.test(s) && /\.(\n|$)/.test(s)) err(where, `${key} is in lines and a line ends in a full stop`); s = s.replace(/\*\*|\[([+-]?\d+)!?\]|_(?=[^_\n]*:_)|(:)_|^> /gm, (m, n, c) => n || c || ''); }
  else if (/\n/.test(s)) err(where, `${key} is more than one line`);
  if (/'/.test(s)) err(where, `${key} has a straight apostrophe`);
  if (o.noDigits && /\d/.test(s)) err(where, `${key} lists a number: "${s}"`);
  if (o.max && s.length > o.max) err(where, `${key} is ${s.length} characters, over ${o.max}`); }

function checkNeed(where, need) { const flags = {};
  if (need == null) return flags; if (typeof need !== 'object' || Array.isArray(need)) { err(where, 'need is not an object'); return flags; }
  for (const k of Object.keys(need)) { const v = need[k];
    if (!NEEDS.includes(k)) { err(where, `unknown need key "${k}"`); continue; }
    if (['coin', 'body', 'nerve'].includes(k) && !(isInt(v) && v > 0)) err(where, `need.${k} must be a positive number`);
    if (k === 'attr') { if (!(Array.isArray(v) && ATTR.includes(v[0]) && isInt(v[1]) && v[1] >= 1 && v[1] <= 5)) err(where, 'need.attr must be [attribute, 1 to 5]'); flags.sheet = true; }
    if (k === 'trait' || k === 'notTrait') { if (!TRAITS.includes(v)) err(where, `unknown trait "${v}"`); flags.sheet = true; }
    if (k === 'card') { if (!v || typeof v !== 'object' || !Object.keys(v).length || !onlyKeys(v, ['type', 'school', 'tier']) || (v.type && !TYPES.includes(v.type))) err(where, 'need.card must be { type, school, tier }'); flags.sheet = true; }
    if (k === 'burden') { if (!BURDENS.includes(v) && v !== 'any') err(where, `unknown burden "${v}" in need`); flags.sheet = true; }
    if (k === 'follower') { if (v !== true && !FOLLOWERS.includes(v)) err(where, `unknown follower "${v}" in need`); flags.sheet = true; }
    if (k === 'gear') { if (!SLOTS.includes(v)) err(where, `need.gear must be a slot here, not "${v}"`); flags.sheet = true; }
    if (k === 'room' && v !== true) err(where, 'need.room must be true'); }
  return flags; }

// the most Body a list of effects can take, down every branch. A further choice is not counted: each of its options is refused on its own.
function worstBody(fx) { let t = 0;
  for (const e of fx || []) { if (e[0] === 'body' && e[1] < 0) t -= e[1]; if (e[0] === 'chance') t += Math.max(worstBody(e[2]), worstBody(e[3])); if (e[0] === 'test') t += Math.max(worstBody(e[3]), worstBody(e[4])); }
  return t; }

// walks a list of effects; `found` gathers what it met
function checkFx(where, fx, found) {
  if (!Array.isArray(fx)) return err(where, 'fx is not a list');
  for (const e of fx) {
    if (!Array.isArray(e) || typeof e[0] !== 'string') { err(where, `not an effect: ${JSON.stringify(e)}`); continue; }
    const [op, a, b, c, d] = e, bad = m => err(where, `${op}: ${m} in ${JSON.stringify(e).slice(0, 90)}`);
    if (!EFFECTS.includes(op)) { err(where, `unknown effect "${op}"`); continue; }
    found[op] = (found[op] || 0) + 1;
    if (['coin', 'body', 'max', 'nerve', 'nerveMax'].includes(op) && !(isInt(a) && a !== 0)) bad('needs a number that is not 0');
    if (op === 'heal' && !(isInt(a) && a > 0)) bad('needs a positive number');
    if (op === 'coin' && a < 0) found.pays = (found.pays || 0) - a;
    if (op === 'nerve' && a < 0) found.nerves = (found.nerves || 0) - a;
    if (op === 'body' && a < 0) found.bleeds = true;
    if (op === 'attr' && !(ATTR.includes(a) && isInt(b) && b !== 0)) bad('needs an attribute and a number');
    if (op === 'card' && !CARD_IDS.includes(a)) bad(`card "${a}" may not be named yet`);
    if (op === 'cards') { if (!a || !isInt(a.n) || a.n < 1 || a.n > 4) bad('needs n of 1 to 4'); if (a && a.tier && !tierPair(a.tier)) bad('tier must be [low, high]'); if (a && a.type && !TYPES.includes(a.type)) bad(`unknown card type "${a.type}"`); if (!onlyKeys(a, ['n', 'tier', 'type', 'school', 'title'])) bad('unknown key'); if (a && a.school && !['open', 'any', 'wolf' /* WOLFSKIN B */].includes(a.school)) bad('school ids may not be named yet'); }
    if (op === 'remove') { if (!a || !isInt(a.n) || a.n < 1 || ![false, true, 'only'].includes(a.burden)) bad('needs { n, burden: false | true | "only" }'); if (a && a.type && !TYPES.includes(a.type)) bad(`unknown card type "${a.type}"`); if (!onlyKeys(a, ['n', 'burden', 'type', 'school' /* WOLFSKIN B */])) bad('unknown key'); found.needsThing = true; }
    if (op === 'upgrade') { if (!a || !isInt(a.n) || a.n < 1) bad('needs n'); if (a && a.type && !TYPES.includes(a.type)) bad(`unknown card type "${a.type}"`); if (!onlyKeys(a, ['n', 'random', 'type', 'ed'])) bad('unknown key'); }
    if (op === 'edition' && (!a || !isInt(a.n) || a.n < 1 || !onlyKeys(a, ['n']))) bad('needs n and nothing else');
    if (op === 'burden' && !(BURDENS.includes(a) && isInt(b) && b > 0)) bad('needs a burden id and a count');
    if (op === 'mend' && !((BURDENS.includes(a) || a === 'any') && ((isInt(b) && b > 0) || b === 'all'))) bad('needs a burden id or "any", and a count or "all"');
      if (op === 'gear' && a !== 'w4-grey-bridle' /* EXPANSION 4c */ && !/^wf-/.test(a) /* WOLFSKIN B: the man’s own spear */) bad('a named piece of gear: use gears');
    if (op === 'gears') { if (!a || !isInt(a.n) || a.n < 1 || a.n > 4) bad('needs n of 1 to 4'); if (a && a.tier && !tierPair(a.tier)) bad('tier must be [low, high]'); if (a && a.slot && !SLOTS.includes(a.slot)) bad(`unknown slot "${a.slot}"`); if (!onlyKeys(a, ['n', 'tier', 'slot', 'title', 'pair'])) bad('unknown key'); }
    if (op === 'follower' && !FOLLOWERS.includes(a)) bad(`follower "${a}" may not be named yet`);
    if (op === 'dismiss') found.needsThing = true;
    if ((op === 'trait' || op === 'untrait') && !TRAITS.includes(a)) bad(`unknown trait "${a}"`);
    if (op === 'say') checkText(where, 'say', a, { max: 160 });
    if (op === 'var' && !(typeof a === 'string' && isInt(b))) bad('needs a key and a number');
    if (op === 'carry' && !CARRY.includes(a)) bad(`carry "${a}" is not allowed here`);
    if (op === 'chance') { if (!(typeof a === 'number' && a > 0 && a < 1)) bad('needs odds between 0 and 1'); checkFx(where, b, found); checkFx(where, c, found); }
    if (op === 'test') { if (!(ATTR.includes(a) && isInt(b) && b >= 1 && b <= 5)) bad('needs an attribute and 1 to 5'); checkFx(where, c, found); checkFx(where, d, found); found.sheet = true; }
    if (op === 'fight') { if (a !== 'local') bad('the enemy must be "local" for now'); const o = b || {}, w = {};
      if (!onlyKeys(o, ['lvl', 'terms', 'win', 'of'])) bad('unknown key'); if (o.of != null && !(Array.isArray(o.of) && o.of.length && o.of.every((f, i) => FOE_IDS.includes(f) && o.of.indexOf(f) === i))) bad('of must be a list of enemies the game has');
      if (o.lvl != null && !(isInt(o.lvl) && o.lvl >= -1 && o.lvl <= 3)) bad('lvl must be -1 to 3');
      checkTerms(where, o.terms || {}, true); if (o.win) { checkFx(where + ' (win)', o.win, w); if (w.pays || w.nerves || w.bleeds) err(where, 'a win takes something away'); for (const k of ['upgrade', 'remove']) if (w[k]) found[k] = (found[k] || 0) + w[k]; } }
    if (op === 'pick') { if (!Array.isArray(a) || a.length < 2) bad('needs two options or more'); else { const inner = a.map((o, i) => checkOption(`${where} > pick ${i + 1}`, o)); if (!inner.some(x => x.always)) err(where, 'pick has no option that is always possible'); if (inner.some(x => x.sheet)) found.sheet = true; for (const x of inner) for (const k of ['upgrade', 'remove', 'fight']) if (x.found[k]) found[k] = (found[k] || 0) + x.found[k]; }
      if (!b || !onlyKeys(b, ['title', 'text'])) bad('needs { title, text } so the further choice has a heading'); else { checkText(where, 'pick title', b.title, { max: 48 }); checkText(where, 'pick text', b.text, { max: 200 }); } }
  } }

function checkTerms(where, T, mayBeEmpty) {
  if (!T || typeof T !== 'object' || Array.isArray(T)) return err(where, 'terms is not an object');
  const keys = Object.keys(T); if (!keys.length && !mayBeEmpty) err(where, 'terms is empty');
  for (const k of keys) { if (!ENGINE_TERMS.includes(k)) err(where, `unknown engine term "${k}"`);
    if (k === 'startHand' || k === 'deck') { if (!Array.isArray(T[k]) || T[k].some(id => !CARD_IDS.includes(id))) err(where, `${k} names a card that may not be named yet`); }
    else if (k === 'piles') err(where, 'piles is the run engine\u2019s to set');
    else if (!(T[k] === true || (isInt(T[k]) && T[k] > 0))) err(where, `term ${k} must be true or a positive number`); } }

function checkOption(where, o) { const out = { always: false, sheet: false, found: {} };
  if (!o || typeof o !== 'object') { err(where, 'not an option'); return out; }
  if (!onlyKeys(o, ['label', 'hint', 'need', 'foul', 'fx', 'text'])) err(where, `unknown option key in ${JSON.stringify(Object.keys(o))}`);
  checkText(where, 'label', o.label, { max: 60 }); checkText(where, 'text', o.text, { max: 200 }); if (o.hint != null) checkText(where, 'option hint', o.hint, { max: 110, lines: true });
  if (o.foul != null && typeof o.foul !== 'boolean') err(where, 'foul must be true or false');
  const flags = checkNeed(where, o.need), f = out.found; checkFx(where, o.fx, f);
  const need = o.need || {}, worst = worstBody(o.fx);
  if (f.pays && !(need.coin >= f.pays)) err(where, `pays ${f.pays} coin but need.coin is ${need.coin || 'missing'}`);
  if (f.nerves && !(need.nerve >= f.nerves)) err(where, `spends ${f.nerves} Nerve but need.nerve is ${need.nerve || 'missing'}`);
  if (need.coin && !f.pays) err(where, 'need.coin is set but nothing is paid');
  if (need.nerve && !f.nerves) err(where, 'need.nerve is set but no Nerve is spent');
  // run.js refuses an option that would kill, counting the worse branch of a chance and the branch a test will take: no floor of Body needs writing
  if (need.body && !f.bleeds) err(where, 'need.body is set but no Body can be lost');
  if (worst > 12) err(where, `can take ${worst} Body at one stroke, more than a third of a character`);
  if ((f.pays || f.nerves || f.bleeds || need.coin || need.nerve) && !o.hint) err(where, 'has a price but no hint to show it');
  if (o.foul && !/foul/i.test(o.hint || '')) err(where, 'is foul but its hint does not say so');
  out.sheet = !!(flags.sheet || f.sheet);
  out.always = !o.need && !o.foul && !f.pays && !f.nerves && !f.bleeds && !f.needsThing;
  return out; }

// ---- events
const ids = new Set(), count = { group: {}, family: {}, depth: {}, tier: {} }, matrix = {}, wants = [], later = [];
let sheetEvents = 0, fromCat = 0, fights = 0, foulEvents = 0; const upgrades = [], removals = [];
const PLAYED = EVENTS.filter(e => !e.wants);    // run.js keeps anything that carries `wants` out of every draw
for (const f of BUILD) matrix[f] = { door: { early: 0, mid: 0, late: 0 }, unknown: { early: 0, mid: 0, late: 0 } };
for (const e of EVENTS) { const where = e.id || '(no id)';
  if (!e.id || !/^[a-z0-9-]+$/.test(e.id)) err(where, 'bad id'); if (ids.has(e.id)) err(where, 'duplicate id'); ids.add(e.id);
  if (!onlyKeys(e, ['id', 'group', 'name', 'fits', 'depth', 'tier', 'who', 'art', 'line', 'hint', 'behind', 'text', 'options', 'from', 'later', 'wants', 'recalls', 'kinds' /* EXPANSION 4c */])) err(where, `unknown key in ${JSON.stringify(Object.keys(e))}`);
  if (!['door', 'unknown'].includes(e.group)) err(where, `unknown group "${e.group}"`);
  checkText(where, 'name', e.name, { max: 48 }); checkText(where, 'line', e.line, { max: 120 }); checkText(where, 'hint', e.hint, { noDigits: true, max: 120 }); checkText(where, 'behind', e.behind, { max: 240 }); checkText(where, 'text', e.text, { max: e.group === 'unknown' ? 300 : 220 });
  // nothing shows the line of an unknown before it is met, so its scene must open with it
  if (e.group === 'unknown' && typeof e.text === 'string' && typeof e.line === 'string' && !e.text.startsWith(e.line)) err(where, 'an unknown is met unseen: its text must open with its line');
  if (!Array.isArray(e.fits) || !e.fits.length) err(where, 'fits is missing'); else if (e.fits.includes('any') ? e.fits.length !== 1 : e.fits.some(f => !FAMILIES.includes(f))) err(where, `unknown family in ${JSON.stringify(e.fits)}`);
  if (!DEPTHS.includes(e.depth)) err(where, `unknown depth "${e.depth}"`);
  if (!(isInt(e.tier) && e.tier >= 0 && e.tier <= 4)) err(where, 'tier must be 0 to 4');
  for (const k of ['who', 'art']) { if (!(k in e)) err(where, `${k} is missing (use null)`); else if (e[k] !== null && ART && !ART.has(e[k])) err(where, `${k} "${e[k]}" is not a picture in art/manifest.json`); }
  if (!('from' in e)) err(where, 'from is missing (use null)'); else if (e.from !== null) { if (CAT && !CAT.has(e.from)) err(where, `from "${e.from}" is not in the catalogue`); }
  for (const k of ['wants', 'later']) if (e[k] != null) checkText(where, k, e[k], { max: 260 });
  if (e.wants) wants.push(`${e.id}: ${e.wants}`); if (e.later) later.push(`${e.id}: ${e.later}`);
  const found = {}; let always = 0, sheet = false, foul = false;
  if (!Array.isArray(e.options) || e.options.length < 2) err(where, 'fewer than two options');
  // EXPANSION 3A begin: `recalls`, the other words and options of an event for a run that remembers an enemy (run.js, recalled)
  for (const r of e.recalls || []) { const at = `${where} (${r.how} ${r.who})`; if (!onlyKeys(r, ['how', 'who', 'text', 'options']) || !['slain', 'spared', 'away', 'outlasted', 'w4' /* EXPANSION 4c: something you did in another event */].includes(r.how) || !(r.how === 'w4' ? DID.has(r.who) : ['living', 'beast', 'lord'].includes(r.who) || FOE_IDS.includes(r.who))) err(at, 'recalls needs { how, who, text, options }'); checkText(at, 'text', r.text, { max: 400 }); if ((r.options || []).length < 2) err(at, 'fewer than two options'); if (!(r.options || []).map((o, i) => checkOption(`${at} > ${i + 1} "${o.label}"`, o)).some(x => x.always)) err(at, 'no option that is always possible'); }
  // EXPANSION 3A end
  (e.options || []).forEach((o, i) => { const r = checkOption(`${where} > ${i + 1} "${(o && o.label) || '?'}"`, o); if (r.always) always++; if (r.sheet) sheet = true; if (o && o.foul) foul = true; for (const k of Object.keys(r.found)) found[k] = (found[k] || 0) + (r.found[k] === true ? 1 : r.found[k]); });
  if (!always) err(where, 'no option that is always possible');
  if (e.wants) continue;                         // checked, but not counted: it is not in the game yet
  if (e.from !== null) fromCat++;
  if (sheet) sheetEvents++; if (foul) foulEvents++; if (found.upgrade) upgrades.push(e.id); if (found.remove) removals.push(e.id); if (found.fight) fights++;
  count.group[e.group] = (count.group[e.group] || 0) + 1; count.depth[e.depth] = (count.depth[e.depth] || 0) + 1; count.tier[e.tier] = (count.tier[e.tier] || 0) + 1;
  for (const f of e.fits || []) { count.family[f] = count.family[f] || { door: 0, unknown: 0 }; count.family[f][e.group]++; }
  for (const f of BUILD) if ((e.fits || []).includes(f) || (e.fits || []).includes('any')) for (const d of BANDS) if (drawnAt(e, d)) if (matrix[f][e.group]) matrix[f][e.group][d]++; }

for (const f of BUILD) for (const g of ['door', 'unknown']) for (const d of BANDS) if (matrix[f][g][d] < MIN[g]) err('coverage', `${f} has ${matrix[f][g][d]} ${g}s at ${d} depth, wants ${MIN[g]}`);
if (sheetEvents * 2 < PLAYED.length) err('coverage', `only ${sheetEvents} of ${PLAYED.length} events use the character`);
if (upgrades.length < 8) err('coverage', `only ${upgrades.length} events upgrade a card`);
if (removals.length < 5) err('coverage', `only ${removals.length} events remove a card`);

// ---- fight terms
let termsFromCat = 0; const termWants = [];
for (const t of TERMS) { const where = 'term ' + (t.id || '(no id)');
  if (!t.id || !/^[a-z0-9-]+$/.test(t.id)) err(where, 'bad id'); if (ids.has(t.id)) err(where, 'duplicate id'); ids.add(t.id);
  if (!onlyKeys(t, ['id', 'name', 'fits', 'line', 'rule', 'terms', 'win', 'from', 'later', 'wants'])) err(where, `unknown key in ${JSON.stringify(Object.keys(t))}`);
  checkText(where, 'name', t.name, { max: 48 }); checkText(where, 'rule', t.rule, { max: 240, lines: true }); if (t.line != null) checkText(where, 'line', t.line, { max: 120 });
  if (!Array.isArray(t.fits) || !t.fits.length || (t.fits.includes('any') ? t.fits.length !== 1 : t.fits.some(f => !FAMILIES.includes(f)))) err(where, 'bad fits');
  for (const k of ['wants', 'later']) if (t[k] != null) checkText(where, k, t[k], { max: 260 });
  if (t.wants) wants.push(`${where}: ${t.wants}`); if (t.later) later.push(`${where}: ${t.later}`);
  checkTerms(where, t.terms, !!t.wants); if (!Array.isArray(t.win) || !t.win.length) err(where, 'win is missing'); else { const w = {}; checkFx(where + ' (win)', t.win, w); if (w.pays || w.nerves || w.bleeds) err(where, 'a win takes something away'); }
  if (!('from' in t)) err(where, 'from is missing (use null)'); else if (t.from !== null && CAT && !CAT.has(t.from)) err(where, `from "${t.from}" is not in the catalogue`);
  if (t.wants) continue; if (t.from !== null) termsFromCat++;
  for (const f of Object.keys(LAW_SETS)) if ((t.fits || []).includes(f) || (t.fits || []).includes('any')) for (const k of LAW_SETS[f]) if (t.terms && k in t.terms) err(where, `sets ${k}, which the law of a ${f} land sets on every fight: the rule would not hold there`); }
const LIVE_TERMS = TERMS.filter(t => !t.wants);
const termFits = {}; for (const f of BUILD) termFits[f] = LIVE_TERMS.filter(t => t.fits.includes(f) || t.fits.includes('any')).length;
for (const f of Object.keys(termFits)) if (termFits[f] < 2) err('coverage', `${f} has ${termFits[f]} fight terms`);
if (wants.length > 6) err('coverage', `${wants.length} entries carry wants; keep it to a handful`);

// ---- the engine: every option of every event is taken once by a character who can, through run.js itself
let engine = null;
const PART = ((process.argv[process.argv.indexOf('--part') + 1] || '').match(/^(\d+)\/(\d+)$/) || [0, 1, 1]).slice(1).map(Number);
if (process.argv.includes('--part') && !(PART[1] > 1 && PART[0] >= 1 && PART[0] <= PART[1])) { console.error('--part wants a number and how many parts there are, as in 1/8'); process.exit(2); }
const mine = i => i % PART[1] === PART[0] - 1, said = t => { if (PART[1] > 1) console.error(`part ${PART.join('/')}: ${t}, ${Math.round(process.uptime())} s`); };
if (!process.argv.includes('--no-engine')) engine = enginePass();
function enginePass() { let R, X, sim, heroes, world, where = 'the game\u2019s own data (data/index.js)';
  try { X = require('../fight.js'); R = require('../run.js'); sim = require('../sim.js'); try { world = require('./index.js'); } catch (e) { world = require('../test-world.js'); where = 'the stand-in world of test-world.js'; }
    heroes = (world && world.heroes) || Object.keys(R.D.heroes); if (!heroes.length) throw new Error('no character to play'); } catch (e) { return { skipped: e.message.split('\n')[0] }; }
  const followers = Object.assign({}, R.D.followers), traits = Object.assign({}, R.D.traits);
  for (const f of FOLLOWERS) if (!followers[f]) followers[f] = { id: f, name: f }; if (!traits.oathbound) traits.oathbound = { id: 'oathbound', name: 'Oathbound', oathbound: true };
  R.use({ events: EVENTS, terms: TERMS, followers, traits }); sim.onMap(); const W = R.D.world(7); R.use({ world: W });   // one deal of the continent, for all but the whole runs below
  const cardOf = type => Object.keys(X.CARDS).find(id => { const K = X.CARDS[id]; return K.type === type && !K.bound && !K.enemy; });
  const gearOf = slot => Object.keys(R.D.gear).find(id => R.D.gear[id].slot === slot);
  const kinds = Object.keys(R.D.places), sitesOf = {}, stat = { taken: 0, fights: 0, died: 0, runs: 0, moves: 0 };
  for (const s of W.sites) if (s.kind === 'event') (sitesOf[W.lands[s.land].kind] = sitesOf[W.lands[s.land].kind] || []).push(s.id);
  let seed = 1; const rnd = () => { let a = seed * 7919 + 1; return () => { a = (a * 1103515245 + 12345) & 0x7fffffff; return a / 0x7fffffff; }; };
  // a character standing at the site of an event, in a land where the event fits, with a screen of options open
  const fitting = e => { const l = kinds.filter(k => e.fits.includes('any') || e.fits.includes(R.D.places[k].family)); return l.length ? l : kinds; };
  function stand(e, options, o, strong, at) { const S = R.newRun(seed, heroes[seed % heroes.length]), m = S.me, fit = fitting(e), kind = at || fit[seed % fit.length];
    R.jump(S, sitesOf[kind][seed % sitesOf[kind].length]); S.modal = null; S.queue = []; S.pending = null; S.map.busy = { site: S.map.at, knew: false, met: true };
    const n = o.need || {}; m.coin = strong ? 200 : n.coin || 0; m.max0 = 90; for (const a of ATTR) m.attr[a] = strong ? 5 : n.attr && n.attr[0] === a ? n.attr[1] : 0;
    m.traits = m.traits.filter(t => !(R.D.traits[t] && R.D.traits[t].oathbound) && t !== n.notTrait); if (n.trait) m.traits.push(n.trait);
    m.followers = n.follower ? [n.follower === true ? 'hound' : n.follower] : []; if (n.gear && gearOf(n.gear)) m.gear[n.gear] = gearOf(n.gear);
    for (const b of BURDENS) if (X.CARDS[b] && (strong || n.burden === b || n.burden === 'any')) m.deck.push({ id: b });
    for (const t of TYPES) if (cardOf(t) && (strong || (n.card && n.card.type === t))) m.deck.push({ id: cardOf(t) });
    if (n.card && n.card.school === 'wolf') m.deck.push({ id: 'ws_knife' });   // WOLFSKIN B
    R.refresh(S); m.body = m.max; m.nerve = m.nerveMax;
    S.modal = { kind: 'event', id: e.id, title: e.name, text: e.text, options }; return S; }
  // plays on until the map is waiting again
  function settle(S, r, where) { for (let n = 0; n < 6000; n++) { if (S.over) { stat.died++; return; } if (S.fight && !S.fight.done && !S.counted) { S.counted = true; stat.fights++; } if (!S.fight && !S.modal) return; sim.runStep(S, r, 'plain'); } err(where, 'never comes back to the map'); }
  // each option is taken by a strong character and by one who only just meets its need, three times each; one that starts a fight is also taken once in every kind of land it fits
  function take(e, options, where) { options.forEach((o, j) => { const at = `${where} > ${j + 1} "${o.label}"`, tries = [];
    for (const strong of [true, false]) for (let k = 0; k < 3; k++) tries.push([strong, null]); if (JSON.stringify(o.fx).includes('"fight"')) for (const kind of fitting(e)) tries.push([true, kind]);
    for (const [strong, kind] of tries) { seed++; try { const S = stand(e, options, o, strong, kind), why = R.lack(S, o); if (why) { err(at, `the engine refuses a character who meets its need: ${why}`); return; }
        if (!R.choose(S, j)) { err(at, 'the engine would not take it'); return; } stat.taken++; settle(S, rnd(), `${at} in a land of the kind ${R.standing(S).land.kind}`);
        const m = S.me; if (!S.over && !(m.coin >= 0 && m.body > 0 && m.nerve >= 0 && m.deck.length > 0 && ATTR.every(a => m.attr[a] >= 0))) err(at, 'leaves the character in a state that cannot be');
      } catch (x) { err(at, `the engine throws: ${x.message.split('\n')[0]}`); return; } }
    (function picks(fx) { for (const x of fx || []) { if (x[0] === 'pick') take(e, x[1], at + ' > pick'); if (x[0] === 'chance') { picks(x[2]); picks(x[3]); } if (x[0] === 'test') { picks(x[3]); picks(x[4]); } } })(o.fx); }); }
  EVENTS.forEach((e, i) => { if (mine(i)) { seed = 1 + i * 400; take(e, e.options, e.id);   // every event has dice of its own, so the parts find what the whole finds
    for (const r of e.recalls || []) take(e, r.options, `${e.id} (${r.how} ${r.who})`); } });   // recalls: EXPANSION 3A
  said('every option taken');
  // a beggar must still have a way through every event: no coin, no Nerve, 1 Body, nothing on the sheet, and sworn to do nothing foul
  for (const [i, e] of PLAYED.entries()) { if (!mine(i)) continue; seed = 100001 + i; try { const S = stand(e, e.options, {}, false), m = S.me; m.traits.push('oathbound'); R.refresh(S); m.body = 1; m.nerve = 0; m.coin = 0;
      const open = e.options.map((o, j) => j).filter(j => !R.lack(S, e.options[j])); if (!open.length) { err(e.id, 'a character with nothing has no option the engine allows'); continue; }
      const calm = open.filter(j => !JSON.stringify(e.options[j].fx).includes('"fight"')); if (!calm.length) continue;      // the only way on is a fight: allowed, and not played at 1 Body
      if (!calm.some(j => { const T = JSON.parse(JSON.stringify(S)); T.modal.options = e.options; R.choose(T, j); const r = rnd(); for (let n = 0; n < 400 && !T.over && T.modal && !T.fight; n++) sim.runStep(T, r, 'plain'); return !T.over; })) err(e.id, 'every way open to a character with nothing kills it');
    } catch (x) { err(e.id, `the engine throws for a character with nothing: ${x.message.split('\n')[0]}`); } }
  // whole runs, so that the events are met as the map deals them
  sim.onMap();
  said('nobody with nothing is stuck');
  for (const [k, h] of heroes.entries()) for (let i = 1; i <= 6; i++) { if (!mine(k * 6 + i - 1)) continue; try { const o = sim.playRun(i * 13 + 5, h, 'plain', 30000); stat.runs++; stat.moves += o.moves; if (o.stuck) err(`run ${i} as ${h}`, `goes on without end and without a fight, on day ${o.days}`); } catch (x) { err(`run ${i} as ${h}`, `the engine throws: ${x.message.split('\n')[0]}`); } said(`run ${i} as ${h} played`); }
  return { stat, world: where }; }

// ---- report
const pad = (s, n) => String(s).padEnd(n);
console.log(`In play: ${PLAYED.length} events (doors ${count.group.door || 0}, unknowns ${count.group.unknown || 0}) and ${LIVE_TERMS.length} fight terms.   Kept out until the engine has their rule: ${EVENTS.length - PLAYED.length} events, ${TERMS.length - LIVE_TERMS.length} terms.`);
console.log(`From the catalogue: ${fromCat} of ${PLAYED.length} events, ${termsFromCat} of ${LIVE_TERMS.length} terms.   New: ${PLAYED.length - fromCat} events, ${LIVE_TERMS.length - termsFromCat} terms.`);
console.log(`Depth: ${DEPTHS.map(d => `${d} ${count.depth[d] || 0}`).join(', ')}.   Tier: ${[0, 1, 2, 3, 4].map(t => `${t}: ${count.tier[t] || 0}`).join(', ')}.`);
console.log('\nBy family as written (an event may fit several):');
for (const f of FAMILIES.concat('any')) { const c = count.family[f] || { door: 0, unknown: 0 }; console.log(`  ${pad(f, 8)} doors ${pad(c.door, 3)} unknowns ${pad(c.unknown, 3)}`); }
console.log('\nWhat a land can draw (its family or any; its depth, any depth, or mid when late).');
console.log(`  ${pad('', 8)} ${pad('doors e/m/l', 16)} ${pad('unknowns e/m/l', 16)} terms`);
for (const f of BUILD) { const m = matrix[f], show = g => BANDS.map(d => m[g][d]).join(' '); console.log(`  ${pad(f, 8)} ${pad(show('door'), 16)} ${pad(show('unknown'), 16)} ${termFits[f]}`); }
console.log(`\nUse the character (attribute, trait, follower, burden, deck, gear): ${sheetEvents} of ${PLAYED.length}.`);
console.log(`Hold a foul option: ${foulEvents}.   Can start a fight: ${fights}.`);
console.log(`Upgrade a card (${upgrades.length}): ${upgrades.join(', ')}`);
console.log(`Remove a card (${removals.length}): ${removals.join(', ')}`);
console.log(`\nWants, kept out of every draw (${wants.length}):`); for (const w of wants) console.log('  ' + w);
console.log(`Later, in play without it (${later.length}):`); for (const w of later) console.log('  ' + w);
if (!CAT) console.log('\nNote: the catalogue was not found, so `from` was not checked.');
if (!ART) console.log('Note: art/manifest.json was not found, so `who` and `art` were not checked.');
if (!engine) console.log('\nThe engine was not asked.');
else if (engine.skipped) console.log(`\nThe engine could not be loaded, so nothing was driven through it: ${engine.skipped}`);
else console.log(`\nThrough run.js, in ${engine.world}: ${engine.stat.taken} options taken, ${engine.stat.fights} fights fought, ${engine.stat.died} deaths; ${engine.stat.runs} whole runs on the map, ${engine.stat.moves} moves.${PART[1] > 1 ? ` Part ${PART.join(' of ')}.` : ''}`);
if (errors.length) { console.error(`\nFAILED: ${errors.length} problem${errors.length > 1 ? 's' : ''}`); for (const e of errors) console.error('  ' + e); process.exit(1); }
console.log('\nAll checks passed.');
