// Checks cards.js and writes cards.md from it. Run: node design/cards/make-cards.js
// It reads the first pass (design/combat/catalogue.js) and the fight engine (play/game/fight.js) and changes neither.
'use strict';
const fs = require('fs'), path = require('path');
const C = require('./cards.js'), OLD = require('../combat/catalogue.js');
let X = null; try { X = require('../../play/game/fight.js'); } catch (e) { /* the engine is optional: its checks are skipped */ }

const all = C.ORDER.map(id => C.CARDS[id]);
const TIER = ['common', 'uncommon', 'rare', 'legendary', 'mythic'];
const schoolIds = Object.keys(C.SCHOOLS);
const inSchool = id => all.filter(k => k.school === id && k.side !== 'wolf' /* WOLFSKIN: the second side of a card is not a second card */);
const plain = t => (t || '').replace(/\*\*/g, '').replace(/\{[a-z](\d+)\}/g, '$1').replace(/\[(\d+)\]/g, '$1');
const show = t => (t || '').replace(/\{[a-z](\d+)\}/g, '$1').replace(/\[(\d+)\]/g, '$1');
const upOf = k => Object.assign({}, k, k.up || {});
const fails = [], notes = [];
const fail = (what, list) => { if (list.length) fails.push({ what, list }); };
const note = (what, list) => { if (list.length) notes.push({ what, list }); };

// ---- 1. ids and references ------------------------------------------------------------------------------------------
const oldIds = [...new Set(Object.keys(OLD.CARDS).concat(Object.keys(OLD.EXISTING)))];
fail('First-pass ids that are neither kept nor in REMOVED', oldIds.filter(id => !C.CARDS[id] && !C.REMOVED[id]));
fail('REMOVED entries that are still cards, or whose replacement is missing', Object.keys(C.REMOVED).filter(id => C.CARDS[id] || (C.REMOVED[id].by && !C.CARDS[C.REMOVED[id].by])));
fail('Aliases that point nowhere', Object.keys(C.ALIASES).filter(a => !C.CARDS[C.ALIASES[a]]));
fail('Cards in a school that is not defined', all.filter(k => !k.pool && !C.SCHOOLS[k.school]).map(k => k.id));
for (const s of Object.values(C.SCHOOLS)) {
  fail(`School ${s.id}: a partner or opponent that is not a school`, s.with.map(w => w[0]).concat([s.against[0]]).filter(x => !C.SCHOOLS[x]));
  fail(`School ${s.id}: a keyword that is not in KEYWORDS`, [s.keyword].concat(s.also || []).filter(x => !C.KEYWORDS[x]));
  fail(`School ${s.id}: two partners and one opponent, each with a reason`, s.with.length === 2 && s.with.every(w => w[1]) && s.against[1] ? [] : ['shape']);
}
for (const [id, o] of Object.entries(C.ORIGINS)) {
  fail(`Origin ${id}: cards that do not exist`, o.deck.concat([o.own]).filter(x => !C.CARDS[x]));
  fail(`Origin ${id}: schools that do not exist`, o.schools.filter(x => !C.SCHOOLS[x]));
  const d = o.deck.map(x => C.CARDS[x]).filter(Boolean);
  const ok = o.deck.length === 10 && d.filter(k => k.basic).length === 7 && o.schools.every(s => d.some(k => k.school === s && k.tier === 0)) && o.deck.includes(o.own) && C.CARDS[o.own] && C.CARDS[o.own].pool === 'bound';
  fail(`Origin ${id}: the deck is not 7 plain cards, a common of each school and a card of its own`, ok ? [] : [o.deck.join(' ')]);
}
note('Schools that no origin opens', schoolIds.filter(s => !Object.values(C.ORIGINS).some(o => o.schools.includes(s))));

// ---- 2. counts ----------------------------------------------------------------------------------------------------
const tiers = list => [0, 1, 2, 3, 4].map(t => list.filter(k => k.tier === t).length);
const counts = {};
for (const s of schoolIds) { const l = inSchool(s), t = tiers(l); counts[s] = t;
  const ok = l.length >= 20 && l.length <= 31 && t[0] >= 7 && t[0] <= 11 && t[1] >= 5 && t[1] <= 11 && t[2] >= 3 && t[2] <= 8 && t[3] >= 2 && t[3] <= 3 && t[4] === 0;   // widened by expansion 1 (was 20 to 22 cards: 7-9, 5-8, 3-6, 2)
  fail(`School ${s}: counts out of bounds (20 to 31 cards; about 10, 9, 6, 3)`, ok ? [] : [`${l.length}: ${t.join('/')}`]); }
const pool = inSchool('common').filter(k => !k.basic), mythics = inSchool('mythic'), bound = inSchool('bound'), burdens = inSchool('burden');
counts.common = tiers(pool); counts.mythic = tiers(mythics); counts.bound = tiers(bound);
fail('Common pool: 28 to 60 cards, 3 legendaries at most', pool.length >= 28 && pool.length <= 60 && counts.common[3] <= 3 ? [] : [String(pool.length)]);   // widened by expansion 1 (was 28 to 32, no legendary)
fail('Mythics: 10 to 17', mythics.length >= 10 && mythics.length <= 17 ? [] : [String(mythics.length)]);   // widened by expansion 1 (was 10 to 14)
fail('Number of schools: 11 to 15', schoolIds.length >= 11 && schoolIds.length <= 15 ? [] : [String(schoolIds.length)]);
fail('Mythics without a source', mythics.filter(k => !k.from).map(k => k.id));
fail('Bound cards that do not say what they are bound to', bound.filter(k => typeof k.bound !== 'object').map(k => k.id));

// ---- 3. every card: fields, upgrade, flavour ----------------------------------------------------------------------
const TYPES = ['attack', 'guard', 'trick', 'curse', 'companion', 'burden'];
TYPES.push('rite', 'ally');   // The Stone Rite (design/cards/stone-rite.js): a Rite and an Ally stay on the field
fail('Cards with a missing field or an unknown type', all.filter(k => !k.name || !TYPES.includes(k.type) || !k.text || !Array.isArray(k.keywords) || (k.pool !== 'burden' && !(k.tier >= 0 && k.tier <= 4))).map(k => k.id));
fail('Burdens with a tier or an upgrade', burdens.filter(k => k.tier != null || k.up).map(k => k.id));
fail('Cards without an upgrade', all.filter(k => k.pool !== 'burden' && (!k.up || !Object.keys(k.up).length)).map(k => k.id));
fail('Cards with neither fx nor wants', all.filter(k => !k.fx && !k.wants).map(k => k.id));
fail('Cards with both fx and wants', all.filter(k => k.fx && k.wants).map(k => k.id));
fail('Flavour longer than 12 words', all.filter(k => k.flavour && k.flavour.split(/\s+/).length > 12).map(k => `${k.id} (${k.flavour.split(/\s+/).length})`));
fail('Cards above common without a flavour line', all.filter(k => k.tier >= 1 && !k.flavour).map(k => k.id));
const names = {}; all.forEach(k => (names[k.name] = names[k.name] || []).push(k.id));
fail('Two cards with one name', Object.values(names).filter(l => l.length > 1).map(l => l.join(' = ')));

// an upgrade must change something the game can see
const SEEN = ['fx', 'cost', 'unplayed', 'thrown', 'onDraw', 'needs', 'cheaper', 'costAll', 'spares', 'foeHealth', 'traits', 'wants', 'stance', 'lasts'];
const FIELD = ['each', 'released', 'ripe', 'ripeAt', 'broken', 'deed', 'falls', 'wardsRite', 'ripens', 'standsFirst', 'standsAt', 'winCost']; SEEN.push(...FIELD);   // The Stone Rite: what a Rite, an Ally and the crown do is in these fields, not in fx
fail('Upgrades whose text changes but nothing the engine runs does', all.filter(k => k.up && k.up.text && k.fx && !SEEN.some(f => k.up[f] !== undefined)).map(k => k.id));
fail('Upgrades that change the effect and not the text', all.filter(k => k.up && !k.up.text && SEEN.some(f => f !== 'cost' && k.up[f] !== undefined)).map(k => k.id));
// numbers only: same words, same cost, only digits differ
const shape = t => plain(t).replace(/\d+/g, '#');
const up = all.filter(k => k.up);
// a smaller number is a price lowered or a condition loosened, which is a change in how the card plays
const digits = t => (plain(t).match(/\d+/g) || []).map(Number);
const numbersOnly = up.filter(k => k.up.text && k.up.cost === undefined && shape(k.up.text) === shape(k.text) && !digits(k.text).some((v, i) => digits(k.up.text)[i] < v));
const share = Math.round(100 * numbersOnly.length / up.length);
fail('More than four in ten upgrades change numbers only', share > 40 ? [`${numbersOnly.length} of ${up.length} (${share}%)`] : []);
for (const s of schoolIds.concat(['common'])) { const l = inSchool(s).filter(k => k.up), n = l.filter(k => numbersOnly.includes(k)).length;
  if (n / l.length > 0.5) note(`Numbers-only upgrades are more than half of ${s}`, [`${n} of ${l.length}`]); }

// ---- 4. power: the plain shapes against RATES, and same-shape cards against each other ------------------------
const PLAIN = [[/^Deal (\d+)\.$/, 1, 'attack'], [/^Gain (\d+) Guard\.$/, 1, 'guard'], [/^The enemy gains (\d+) Hex\.$/, 3, 'hex'], [/^The enemy gains (\d+) Bleed\.$/, 1.5, 'bleed'], [/^The enemy gains (\d+) Fear\.$/, 1.5, 'fear']];
const tag = k => /^Oath\./.test(plain(k.text)) ? 1.2 : /^Foul\./.test(plain(k.text)) ? 1.25 : 1;
const body = k => plain(k.text).replace(/^(Oath|Foul)\. /, '');
const offRate = [];
for (const k of all) { if (k.basic || k.pool === 'burden' || k.pool === 'mythic' || k.cost == null) continue;
  for (const [re, pts, what] of PLAIN) { const m = body(k).match(re); if (!m) continue;
    const want = (C.RATES.perEffort[k.cost] || [])[k.tier]; if (want == null) continue;
    const got = m[1] * pts, fair = want * tag(k); if (Math.abs(got - fair) > Math.max(2, fair * 0.15)) offRate.push(`${k.id}: ${what} worth ${got}, the rate is ${Math.round(fair * 10) / 10}`); } }
fail('Plain cards off the rate by more than 15%', offRate);

// same shape, same type, same cost, same Oath or Foul mark: the higher or equal tier must not be worse in every number
const offered = all.filter(k => !k.pool || k.pool === 'common').filter(k => !k.basic);
const sig = k => [k.type, k.cost, shape(k.text), k.needs ? JSON.stringify(k.needs).replace(/\d+/g, '#') : ''].join('|');
const nums = k => (plain(k.text).match(/\d+/g) || []).map(Number);
const bySig = {}; offered.forEach(k => (bySig[sig(k)] = bySig[sig(k)] || []).push(k));
const worse = [], same = [];
for (const l of Object.values(bySig)) for (const a of l) for (const b of l) { if (a === b) continue; const x = nums(a), y = nums(b);
  if (x.length !== y.length || !x.length) continue;
  const lowerIsBetter = /at most \d+ Body|of \d+ or more|\d+ or more Oaths|\d+ Fear or more|Blood \d+|Lose \d+ Body|Pay \d+ coin/.test(plain(a.text));
  if (lowerIsBetter) continue;
  if (x.every((v, i) => v <= y[i]) && x.some((v, i) => v < y[i]) && a.tier >= b.tier) worse.push(`${a.id} (${TIER[a.tier]}, ${a.school}) is plainly worse than ${b.id} (${TIER[b.tier]}, ${b.school})`);
  if (x.every((v, i) => v === y[i]) && a.id < b.id) same.push(`${a.id} (${a.school}) and ${b.id} (${b.school})`); }
fail('A card plainly worse than a same-shape card of the same or a lower tier', worse);
fail('Two offered cards that are the same card', same);

// free cards
// free: costs nothing, with no condition, no price in Body or coin and no limit
const free = l => l.filter(k => k.cost === 0).length;
const trulyFree = l => l.filter(k => k.cost === 0 && !k.needs && !k.conditional && !(k.traits || []).includes('once') && !/"pay"|"coin",-/.test(JSON.stringify(k.fx || []))).map(k => k.id);
for (const s of schoolIds) if (trulyFree(inSchool(s)).length > 5) note(`More than five cards in ${s} are free with no condition, price or limit`, trulyFree(inSchool(s)));

// how much of a school carries its word
const carries = {};
for (const s of schoolIds) { const S = C.SCHOOLS[s], words = [S.keyword].concat(S.also || []), l = inSchool(s);
  const cr = S.carries || {};
  carries[s] = l.filter(k => words.some(w => k.keywords.includes(w)) || (cr.re && new RegExp(cr.re).test(plain(k.text) + ' ' + plain((k.up || {}).text))) || (cr.type && k.type === cr.type && (cr.maxCost == null || k.cost <= cr.maxCost)) || (cr.minCost && k.cost >= cr.minCost)).length;
  if (carries[s] < 14) note(`Fewer than 14 cards of ${s} feed or use its word`, [`${carries[s]} of ${l.length}`]); }

// the best tenth
const best = all.filter(k => k.best), offeredAll = all.filter(k => k.pool !== 'burden');
if (Math.abs(best.length - offeredAll.length / 10) > 4) note('`best` is not about a tenth', [`${best.length} of ${offeredAll.length}`]);

// ---- 5. the engine: every effect, question and counter must exist, and the text must name the fx's numbers -------
const wants = [];
for (const k of all) { if (k.wants) wants.push(`${k.id} (${k.school}): ${k.wants}`); if (k.up && k.up.wants && k.up.wants !== k.wants && k.fx) wants.push(`${k.id}+ (${k.school}, the upgrade only): ${k.up.wants}`); }
const engine = { ran: 0, errors: [] };
if (X) {
  const TURN = ['cap', 'spared', 'untouched', 'hexOnHit', 'noHeal', 'noWound', 'salt', 'blessed', 'pierce', 'noCounter', 'tax', 'twice', 'firstOff', 'reflect'], POWER = ['edge', 'guard', 'keep', 'noGuard', 'bleedOnHit', 'caltrops', 'firstAttack', 'calm', 'scar', 'noYield', 'chain', 'ledger', 'litany2', 'punish', 'punishWeak', 'open', 'hexTwice', 'still', 'bleedBy', 'tell', 'firstCompanion', 'colours', 'readEffort', 'readCut', 'openBook', 'absolved', 'stance2', 'habit', 'habitDraw'];
  TURN.push('heavy', 'ordered', 'boundCheap', 'thorns', 'noEscape'); POWER.push('chase', 'hobble', 'noEscape', 'ransom', 'ransomFear', 'ransomCap', 'parole', 'wager', 'allLitany', 'bloodShare', 'oath2');   // expansion 1 (play/game/EFFECTS.md)
  TURN.push('riteFast', 'freeRite', 'releaseGuard'); POWER.push('releaseDraw', 'releaseGuard', 'brokenGives');   // The Stone Rite
  TURN.push('wsClean'); POWER.push('wsFull', 'wsGrown', 'wsTrade', 'wsRises', 'wsFree', 'wsScab', 'wsNumb');   // WOLFSKIN (added line)
  POWER.push('kbFriend', 'kbSteady');   // EXPANSION 5c (added line): The Bones
  POWER.push('quarters', 'rations');   // EXPANSION 3A
  POWER.push('stake', 'ebbflood');   // EXPANSION 4c
  const bad = [];
  const num = (id, n) => { if (Array.isArray(n) && !Array.isArray(n[0]) /* WOLFSKIN: a list of effects inside an effect */ && !X.COUNT[n[1]]) bad.push(`${id}: counter ${n[1]}`); };
  const ask = (id, q) => { if (Array.isArray(q)) return q.forEach(x => ask(id, x)); if (typeof q === 'string') { if (!X.ASK[q.replace(/^!/, '')]) bad.push(`${id}: question ${q}`); return; }
    const key = Object.keys(q)[0]; if (key !== 'body' && key !== 'shows' && !X.COUNT[key]) bad.push(`${id}: question ${key}`); };
  const walk = (id, fx) => { for (const e of fx || []) { if (!X.OPS[e[0]]) { bad.push(`${id}: effect ${e[0]}`); continue; }
    if (e[0] === 'if') { ask(id, e[1]); walk(id, e[2]); walk(id, e[3]); } else if (e[0] === 'chance' || e[0] === 'steel') { walk(id, e[2]); walk(id, e[3]); } else if (e[0] === 'spend') walk(id, e[2]);
    else { e.slice(1).forEach(n => num(id, n)); if (e[2] && e[2].times) num(id, e[2].times); if (e[0] === 'turn' && !TURN.includes(e[1])) bad.push(`${id}: turn key ${e[1]}`); if (e[0] === 'power' && !POWER.includes(e[1])) bad.push(`${id}: power key ${e[1]}`);
      if (['burden', 'toss', 'mend'].includes(e[0]) && !C.CARDS[e[1]]) bad.push(`${id}: card ${e[1]}`); } } };
  const forms = k => [[k.id, k]].concat(k.up ? [[k.id + '+', upOf(k)]] : []);
  for (const k of all) for (const [id, f] of forms(k)) { walk(id, f.fx); walk(id, f.unplayed); walk(id, f.thrown); walk(id, f.onDraw); walk(id, f.stance); if (f.lasts) { walk(id, f.lasts.each); walk(id, f.lasts.after); if (f.lasts.until) ask(id, f.lasts.until); if (f.lasts.unless) ask(id, f.lasts.unless); } if (f.lights) ask(id, f.lights); if (f.needs) ask(id, f.needs); if (f.cheaper) ask(id, f.cheaper[0]);
    (f.traits || []).forEach(t => { if (!['held', 'once', 'used', 'oath', 'foul', 'litany', 'opening'].includes(t)) bad.push(`${id}: trait ${t}`); }); }
  for (const k of all) for (const [id, f] of forms(k)) for (const key of ['each', 'released', 'ripe', 'broken', 'deed', 'falls']) walk(id, f[key]);   // The Stone Rite
  fail('Effects, questions, counters or keys the engine does not have', bad);

  // the numbers in the text must be the numbers in the effects
  const flat = (v, out) => { if (Array.isArray(v)) v.forEach(x => flat(x, out)); else if (v && typeof v === 'object') Object.values(v).forEach(x => flat(x, out)); else if (typeof v === 'number') { out.add(Math.abs(v)); if (v > 0 && v < 1) out.add(Math.round(1 / v)); } return out; };
  const KNOWN = { lookdeath: 'the 1 is the Health a spared loss leaves', 'lookdeath+': 'the same', levy: '', borrowedtime: 'the same 1', 'borrowedtime+': 'the same', penance: 'the card itself counts as the third', 'penance+': 'the same', 'unshaken+': 'three times one Dread', sig_knuckle: 'the same', 'sig_knuckle+': 'the same', 'eye+': 'this round and 2 more are 3', wound: 'the place in the hand is the card itself' };
  Object.assign(KNOWN, { additup: 'the 0 is the cost of the cards it counts', 'additup+': 'the same', travellight: 'the 15 is the size of the deck the question lightDeck asks for', 'travellight+': 'the same', 'offerup+': 'the card itself counts as the third' });   // expansion 1
  KNOWN['nr_ravens+'] = 'the Rite counts 2 rounds: its own, and the 1 more that is in the effects';   // The Stone Rite
  const TWICE = /litany2|hexTwice|still|twice/;   // effects that make something count or happen 2 times
  const drift = [];
  for (const k of all) for (const [id, f] of forms(k)) { if (!f.fx || (id.endsWith('+') && f.wants)) continue;
    const have = flat([f.fx, f.unplayed, f.thrown, f.onDraw, f.needs, f.cheaper, f.cost, f.spares, f.foeHealth, f.stance, f.lasts, f.noWound].concat(FIELD.map(x => f[x])), new Set()); if (TWICE.test(JSON.stringify(f.fx))) have.add(2);
    const said = (f.text.match(/\{[a-z]\d+\}|\[\d+\]/g) || []).map(t => Number(t.replace(/\D/g, '')));
    const lost = said.filter(n => !have.has(n) && !(n === 1 && (/for each/i.test(f.text) || /spared|toss|mend|keep|stall/.test(JSON.stringify(f.fx))))); if (lost.length && !(id in KNOWN)) drift.push(`${id}: the text says ${lost.join(', ')} and the effects do not`); }
  fail('Text and fx that disagree on a number', drift);

  // and they must run: each card played once, plain and upgraded, against an enemy that attacks and one that does not
  const cards = {}; for (const k of all) cards[k.id] = Object.assign({}, k, { fx: k.fx || [] }); for (const a in C.ALIASES) cards[a] = cards[C.ALIASES[a]];
  cards.t_rest = { name: 'Rest', type: 'guard', cost: 0, tier: 0, text: '', fx: [['guard', 3]] }; cards.t_wind = { name: 'Wind', type: 'attack', cost: 1, tier: 0, text: '', fx: [['guard', 2]], wind: 'cleave', spoil: 99 };
  X.use({ cards, foes: { t_hits: { name: 'Hits', body: [200, 0], breakAt: 10, deck: [['strike', 3]], yields: 'x' }, t_idle: { name: 'Idle', body: [200, 0], breakAt: 0, deck: [['t_rest', 3]] }, t_winds: { name: 'Winds', body: [200, 0], deck: [['t_wind', 3]], armour: 2 }, t_dead: { name: 'Dead', body: [200, 0], natures: ['dead'], deck: [['strike', 3]] } } });
  for (const k of all) { if (!k.fx || k.cost == null && !k.unplayed && !k.onDraw) continue;
    for (const upg of [false, true]) { if (upg && (!k.up || k.up.wants)) continue;
      for (const foe of ['t_hits', 't_idle', 't_winds', 't_dead']) { try {
        const S = { seed: 11, me: { body: 30, max: 40, nerve: 2, nerveMax: 3, coin: 30, attr: { might: 2, finesse: 2, wits: 2, will: 2, presence: 2 }, kit: {}, deck: [k.id, k.id, 'wound', 'dread', 'hiredspear', 'strike', 'vowshield'].map(id => ({ id, up: upg && id === k.id })) } };
        X.begin(S, foe); const F = S.fight; F.turn.effort = 9; let c = F.hand.find(h => h.id === k.id);
        if (c && !X.refusal(S, c)) { X.play(S, c.uid); if (F.ask) X.choose(S, F.hand.slice(0, F.ask.n).map(h => h.uid)); }
        X.text({ id: k.id, up: upg }, S); if (!F.done) X.endRound(S); if (!S.fight.done) X.endRound(S); engine.ran++;
      } catch (e) { engine.errors.push(`${k.id}${upg ? '+' : ''} against ${foe}: ${e.message}`); } } } }
  fail('Cards that throw in the engine', [...new Set(engine.errors)].slice(0, 40));
}

// ---- 6. the first pass, card by card ------------------------------------------------------------------------------
const HOME = { steel: 'common', gear: 'bound', trait: 'bound', burden: 'burden' };
const tally = { unchanged: [], renumbered: [], rewritten: [], moved: [], dropped: [] };
for (const id of Object.keys(OLD.CARDS)) { const o = OLD.CARDS[id], k = C.CARDS[id]; if (!k) { tally.dropped.push(id); continue; }
  const home = HOME[o.group] || o.group; if (k.school !== home) tally.moved.push(id);
  if (plain(k.text) === o.text && k.cost === o.cost && k.type === o.type) tally.unchanged.push(id);
  else if (shape(k.text) === o.text.replace(/\d+/g, '#') && k.type === o.type) tally.renumbered.push(id); else tally.rewritten.push(id); }
const game = { kept: [], moved: [] };
for (const id of Object.keys(OLD.EXISTING)) { const k = C.CARDS[id]; if (!k) continue; const home = HOME[OLD.EXISTING[id]] || OLD.EXISTING[id]; (k.school === home ? game.kept : game.moved).push(id); }
['hound', 'hired', 'pilgrim', 'foundling', 'wound', 'debt', 'dread'].forEach(id => { if (C.CARDS[id] && !OLD.EXISTING[id]) game.kept.push(id); });

// ---- 7. cards.md ---------------------------------------------------------------------------------------------------
const L = [], p = s => L.push(s), cell = s => String(s == null ? '' : s).replace(/\|/g, '/').replace(/\n/g, ' ');
const costOf = k => k.cost == null ? '—' : k.cheaper ? `${k.cost} (${k.cheaper[1]})` : String(k.cost);
const upLine = k => { if (!k.up) return ''; const u = k.up, bits = []; if (u.text) bits.push(show(u.text)); if (u.cost !== undefined) bits.push(u.text ? `Costs ${u.cost}.` : `Costs ${u.cost} in place of ${k.cost}.`); return bits.join(' '); };
const row = k => `| ${k.best ? '**' + k.name + '** ◆' : k.name}${k.wants ? ' †' : (k.up && k.up.wants ? ' ‡' : '')} | ${k.type} | ${costOf(k)} | ${cell(show(k.text))}${k.flavour ? ' *' + cell(k.flavour) + '*' : ''} | ${cell(upLine(k))} |`;
const table = list => { p('| Card | Type | Cost | Text | Upgraded |'); p('|---|---|---|---|---|'); list.forEach(k => p(row(k))); p(''); };
const byTier = (list, from) => { for (let t = from || 0; t <= 4; t++) { const l = list.filter(k => k.tier === t); if (!l.length) continue; p(`**${TIER[t][0].toUpperCase() + TIER[t].slice(1)}** (${l.length})`); p(''); table(l); } };
const notesOf = list => { const l = list.filter(k => k.note); if (!l.length) return; l.forEach(k => p(`- *${k.name}.* ${k.note}`)); p(''); };

p('# Gravitas: the cards'); p('');
p('Written from `cards.js` by `make-cards.js`. Do not edit this file: change the data and run the script, which also runs the checks at the end of this page.'); p('');
p(`${all.length} cards: ${schoolIds.length} schools with ${schoolIds.reduce((n, s) => n + inSchool(s).length, 0)} cards between them, ${pool.length} of plain steel and the two starting cards, ${mythics.length} mythics, ${bound.length} Bound cards and ${burdens.length} burdens. Every card but a burden has one upgraded form.`); p('');
p('Marks: ◆ one of the best tenth. † the card needs something the fight engine does not have yet (listed at the end). ‡ only its upgrade does. A cost such as `2 (1)` is the cost and what it falls to when the card says so. Numbers are the printed ones; the character adds to them.'); p('');
p('Contents: [The process](#the-process) · [Words](#the-words) · [Rates](#rates) · [Schools](#the-schools) · [Plain steel](#plain-steel) · [Mythics](#mythics) · [Bound cards](#bound-cards) · [Burdens](#burdens) · [Origins](#origins) · [Rewards](#rewards) · [Removed](#removed) · [Doubts](#doubts) · [Checks](#what-the-checks-say)'); p('');

p('## The process'); p('');
p('How this file grows. A new mechanic is a new school of about twenty cards, so the pool a run draws from stays the same size however many schools there are.'); p('');
p('### Writing a school'); p(''); C.PROCESS.school.forEach((s, i) => p(`${i + 1}. ${s}`)); p('');
p('### The checklist'); p(''); C.PROCESS.checklist.forEach(s => p(`- [ ] ${s}`)); p('');
p('### Writing an upgrade'); p(''); C.PROCESS.upgrade.forEach(s => p(`- ${s}`)); p('');
p('### Mistakes to avoid'); p(''); C.PROCESS.mistakes.forEach(s => p(`- ${s}`)); p('');
p('### Schools not built'); p(''); p(`${C.PROCESS.ideas.length} ideas, each with the word it would be built on. None has cards yet.`); p('');
C.PROCESS.ideas.forEach(i => { p(`**${i.name}** (*${i.word}*). ${i.text}`); p(''); });

p('## The words'); p('');
p('| Word | Home | Rule |'); p('|---|---|---|');
Object.values(C.KEYWORDS).forEach(k => p(`| **${k.name}** | ${k.home === 'all' ? 'everyone' : C.SCHOOLS[k.home].name} | ${cell(k.rule)} |`)); p('');
p('How cards are worded:'); p(''); C.WORDING.forEach(w => p(`- ${w}`)); p('');

p('## Rates'); p('');
p(C.RATES.unit); p('');
p('| Cost | Common | Uncommon | Rare | Legendary |'); p('|---|---|---|---|---|');
Object.entries(C.RATES.perEffort).forEach(([c, r]) => p(`| ${c} Effort | ${r.map(v => v == null ? '—' : v).join(' | ')} |`)); p('');
p(`Strike and Guard, the starting cards, are worth ${C.RATES.starter}. They are in starting decks only and are there to be replaced.`); p('');
p('| What | Points | Note |'); p('|---|---|---|'); C.RATES.worth.forEach(w => p(`| ${w.what} | ${w.points} | ${cell(w.note)} |`)); p('');
p('| A condition that is | Pays |'); p('|---|---|'); C.RATES.condition.forEach(w => p(`| ${cell(w.kind)} | ${cell(w.pays)} |`)); p('');
p('| A drawback | Buys |'); p('|---|---|'); C.RATES.drawback.forEach(w => p(`| ${w.what} | ${w.buys} |`)); p('');
['once', 'held', 'unplayed', 'usedUp', 'litany', 'legendary', 'mythic', 'assumed'].forEach(k => p(`- ${C.RATES[k]}`)); p('');

p('## The schools'); p('');
p('| School | Leans on | Word | Cards | C / U / R / L | Feed or use the word | Opened by |'); p('|---|---|---|---|---|---|---|');
for (const s of schoolIds) { const S = C.SCHOOLS[s]; p(`| [${S.name}](#${S.name.toLowerCase().replace(/[^a-z ]/g, '').replace(/ /g, '-')}) | ${S.attr[0].toUpperCase() + S.attr.slice(1)} | ${C.KEYWORDS[S.keyword].name} | ${inSchool(s).length} | ${counts[s].slice(0, 4).join(' / ')} | ${carries[s]} | ${Object.values(C.ORIGINS).filter(o => o.schools.includes(s)).map(o => o.name).join(', ') || '—'} |`); } p('');
for (const s of schoolIds) { const S = C.SCHOOLS[s], l = inSchool(s);
  p(`### ${S.name}`); p('');
  p(`*${S.line}* Leans on ${S.attr[0].toUpperCase() + S.attr.slice(1)}. Its word: **${C.KEYWORDS[S.keyword].name}**${(S.also || []).length ? ', with ' + S.also.map(a => C.KEYWORDS[a].name).join(', ') : ''}. Id \`${s}\`.`); p('');
  p(`**How it plays.** ${S.plays}`); p('');
  p(`**What beats it.** ${S.beats}`); p('');
  p(`**Goes well with** ${S.with.map(w => `${C.SCHOOLS[w[0]].name}: ${w[1]}`).join(' And ')}`); p('');
  p(`**Goes badly with** ${C.SCHOOLS[S.against[0]].name}: ${S.against[1]}`); p('');
  p(`**Against the first pass.** ${S.change}`); p('');
  byTier(l); notesOf(l); }

p('## Plain steel'); p('');
p('The common pool: glue, answers and honest staples that any character can be offered. No school’s word is built here. Strike and Guard are the starting cards and are never offered.'); p('');
table(inSchool('common').filter(k => k.basic)); byTier(pool); notesOf(inSchool('common'));

p('## Mythics'); p(''); C.MYTHIC_RULES.forEach(r => p(`- ${r}`)); p('');
for (const k of mythics) { p(`**${k.name}**${k.best ? ' ◆' : ''}${k.wants ? ' †' : ''} · ${k.type} · cost ${costOf(k)}`); p(''); p(`${show(k.text)} *${k.flavour}*`); p(''); p(`- Upgraded: ${upLine(k)}`); p(`- Where it comes from: ${k.from}`); if (k.note) p(`- ${k.note}`); p(''); }

p('## Bound cards'); p('');
p('In your deck while you carry the gear, keep the follower or have the trait, and gone with it. Never offered. The tier says how hard the thing is to come by.'); p('');
p('| Card | Bound to | Tier | Type | Cost | Text | Upgraded |'); p('|---|---|---|---|---|---|---|');
bound.forEach(k => p(`| ${k.best ? '**' + k.name + '** ◆' : k.name}${k.wants ? ' †' : ''} | ${cell(Object.values(k.bound)[0])} | ${TIER[k.tier]} | ${k.type} | ${costOf(k)} | ${cell(show(k.text))}${k.flavour ? ' *' + cell(k.flavour) + '*' : ''} | ${cell(upLine(k))} |`)); p(''); notesOf(bound);

p('## Burdens'); p(''); p('No rarity and no upgrade. Each takes a place in the hand.'); p('');
p('| Burden | Cost | Text | What lifts it |'); p('|---|---|---|---|'); burdens.forEach(k => p(`| ${k.name}${k.wants ? ' †' : ''} | ${costOf(k)} | ${cell(show(k.text))} | ${cell(k.how)} |`)); p('');

p('## Origins'); p('');
p('Eight starting characters. Each opens two schools and starts with seven plain cards, one common of each school and one card of its own.'); p('');
for (const o of Object.values(C.ORIGINS)) { const a = o.attr;
  p(`**${o.name}.** *${o.line}* Figure \`${o.fig}\`. Body ${o.body}, coin ${o.coin}. Might ${a.might}, Finesse ${a.finesse}, Wits ${a.wits}, Will ${a.will}, Presence ${a.presence}.`); p('');
  p(`- Opens: ${o.schools.map(s => C.SCHOOLS[s].name).join(' and ')}.`);
  const n = {}; o.deck.forEach(id => n[id] = (n[id] || 0) + 1);
  p(`- Starts with: ${Object.keys(n).map(id => (n[id] > 1 ? n[id] + ' ' : '') + C.CARDS[id].name).join(', ')}. Its own card is ${C.CARDS[o.own].name}${o.trait ? ', from the trait ' + o.trait : o.gear ? ', from the ' + o.gear : o.follower ? ', from ' + o.follower.toLowerCase() : ', in the deck from the start'}.`);
  p(`- Bad at: ${o.bad}`); p(''); }

p('## Rewards'); p(''); const R = C.REWARDS;
p('A proposal, in numbers, for how cards reach the deck.'); p('');
p(`**An ordinary offer.** ${R.offer.what}`); p(''); R.offer.slots.forEach(s => p(`- ${s}`)); p('');
p('| Where | Common | Uncommon | Rare | Legendary |'); p('|---|---|---|---|---|');
p(`| Places 1 and 2 | ${R.offer.tierShare.early.join(' | ')} |`); p(`| Places 3 and 4 | ${R.offer.tierShare.mid.join(' | ')} |`); p(`| Place 5 and after | ${R.offer.tierShare.late.join(' | ')} |`); p('');
p(`Shares are for each card shown, in a hundred. ${R.offer.rarePity} ${R.offer.poolTiers} ${R.offer.count}`); p('');
p(`**A third school.** ${R.thirdSchool.when} ${R.thirdSchool.choice} ${R.thirdSchool.cost} ${R.thirdSchool.comesWith} ${R.thirdSchool.price}`); p('');
p(`**Legendaries.** ${R.legendary.rule}`); p(''); ['boss', 'sure', 'parting', 'quest', 'ordinary', 'expected'].forEach(k => p(`- ${R.legendary[k]}`)); p('');
p(`**Mythics.** ${R.mythic.rule} ${R.mythic.seeded}`); p('');
p(`**Upgrades.** ${R.upgrade.rule} ${R.upgrade.price} ${R.upgrade.expected}`); p('');
p('| Who or where | What they make better | The price |'); p('|---|---|---|'); R.upgrade.ways.forEach(w => p(`| ${w.who} | ${cell(w.what)} | ${cell(w.price)} |`)); p('');

p('## Removed'); p('');
Object.entries(C.REMOVED).forEach(([id, r]) => p(`- \`${id}\`: ${r.reason}${r.by ? ' Replaced by `' + r.by + '`.' : ''}`)); p('');
p(`Every other id of the first pass is still a card. Against the first pass’s ${Object.keys(OLD.CARDS).length} cards: ${tally.unchanged.length} are unchanged, ${tally.renumbered.length} keep their words with new numbers or a new price, ${tally.rewritten.length} are rewritten, ${tally.dropped.length} dropped; ${tally.moved.length} of them changed home. Of the ${game.kept.length + game.moved.length} cards of the game, ${game.kept.length} keep their home and ${game.moved.length} moved.`); p('');
p(`Changed home: ${tally.moved.concat(game.moved).map(id => `\`${id}\` to ${C.CARDS[id].school}`).join(', ')}.`); p('');
p(`The engine’s name for a broken Oath is \`broken\`; here it is \`brokenoath\`. \`ALIASES\` in the data says so.`); p('');

p('## Doubts'); p(''); C.DOUBTS.forEach(d => p(`- ${d}`)); p('');

p('## What the checks say'); p('');
p(`Counts by school and tier (common / uncommon / rare / legendary): ${schoolIds.map(s => `${s} ${counts[s].slice(0, 4).join('/')}`).join(', ')}. Plain steel ${counts.common.slice(0, 3).join('/')}. Bound ${counts.bound.slice(0, 4).join('/')}. Mythic ${mythics.length}. Burdens ${burdens.length}.`); p('');
p(`Upgrades that change numbers only: ${numbersOnly.length} of ${up.length} (${share}%). Free cards among those offered: ${free(offered)} of ${offered.length}. Marked best: ${best.length}.`); p('');
if (X) p(`Engine: ${all.filter(k => k.fx).length} cards carry \`fx\`, ${all.filter(k => k.wants).length} carry \`wants\`. Every effect, question and counter named exists in play/game/fight.js, and ${engine.ran} trial plays (each card, plain and upgraded, against four kinds of enemy) ran with ${engine.errors.length} errors.`); else p('Engine: play/game/fight.js was not found, so the engine checks were skipped.'); p('');
if (fails.length) { p('**Failing:**'); p(''); fails.forEach(f => { p(`- ${f.what}:`); f.list.forEach(x => p(`  - ${x}`)); }); p(''); } else { p('Nothing fails.'); p(''); }
if (notes.length) { p('**To look at:**'); p(''); notes.forEach(f => p(`- ${f.what}: ${f.list.join('; ')}`)); p(''); }
p('### What the engine would need'); p(''); p(`${wants.length} entries. Several share one need: the question \`read\` unlocks ${all.filter(k => k.wants && /question `read`/.test(k.wants)).length} cards.`); p(''); wants.forEach(w => p(`- ${w}`)); p('');

fs.writeFileSync(path.join(__dirname, 'cards.md'), L.join('\n'));

// ---- 8. the console -----------------------------------------------------------------------------------------------
console.log(`${all.length} cards. Schools: ${schoolIds.map(s => `${s} ${counts[s].slice(0, 4).join('/')}`).join(', ')}`);
console.log(`Pool ${counts.common.slice(0, 3).join('/')} (+2 starting), mythic ${mythics.length}, bound ${counts.bound.slice(0, 4).join('/')}, burdens ${burdens.length}.`);
console.log(`First pass: ${tally.unchanged.length} unchanged, ${tally.renumbered.length} renumbered, ${tally.rewritten.length} rewritten, ${tally.moved.length} moved, ${tally.dropped.length} dropped. Game cards: ${game.kept.length} at home, ${game.moved.length} moved.`);
console.log(`Upgrades: ${numbersOnly.length} of ${up.length} numbers only (${share}%). fx ${all.filter(k => k.fx).length}, wants ${all.filter(k => k.wants).length}. Best ${best.length}. Engine plays ${engine.ran}, errors ${engine.errors.length}.`);
console.log(fails.length ? '\nFAILING' : '\nNothing fails.'); fails.forEach(f => { console.log('- ' + f.what); f.list.forEach(x => console.log('    ' + x)); });
if (notes.length) console.log('\nTo look at'); notes.forEach(f => console.log('- ' + f.what + ': ' + f.list.join('; ')));
console.log(`\nWrote cards.md (${L.length} lines).`);
if (fails.length) process.exitCode = 1;
