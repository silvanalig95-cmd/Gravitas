// Checks of what a site holds: node play/game/land.test.js
// The map generator is not asked: the worlds here are built by hand in the shape MAP.md gives (W.lands, sites with kind, sub, land, danger,
// level, prize, seed). Each has one land of every kind, and each land has every kind of site. At the end a table is printed of what each
// kind of land deals, for a person to read.
'use strict';
const assert = require('assert'), crypto = require('crypto'), { execFileSync } = require('child_process'), Land = require('./land.js'), { DATA } = require('./data/game.js');

// ---- worlds built by hand ----
const KINDS = Object.keys(DATA.places), SUBS = { service: Land.SORTS, town: ['village', 'town', 'city'], crossing: ['bridge', 'ford', 'ferry', 'pass'], event: ['door', 'choice'] };
// the ground each kind of land lies on, as the generator promises ("its kind fits its ground")
const GROUNDS = { 'market-town': ['farmland', 'plain'], 'pilgrim-road': ['plain', 'farmland', 'hills'], 'old-road': ['plain', 'forest', 'heath'], 'standing-stones': ['heath', 'hills'], heath: ['heath'], ferry: ['marsh', 'plain'],
  garrison: ['hills', 'plain'], 'fallen-hall': ['hills', 'forest'], battlefield: ['plain', 'heath'], mine: ['hills', 'highland'], 'ice-road': ['snow', 'ice'], catacomb: ['plain', 'hills'] };
// one land: 40 sites, of which 13 are fights or elites
const LAYOUT = [].concat(Array(10).fill(['fight']), Array(3).fill(['elite']), [['lord']], Array(4).fill(['event', 'door']), Array(4).fill(['event', 'choice']), SUBS.service.map(s => ['service', s]), SUBS.town.map(s => ['town', s]),
  Array(4).fill(['cache']), SUBS.crossing.map(s => ['crossing', s]), [['start']]);
function h32(a, b, c) { let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 1013904223)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); n ^= n >>> 16; n = Math.imul(n, 2246822519); return (n ^ (n >>> 15)) >>> 0; }
// o.grade: one grade for every land, else each land has the grade its number gives it. As world.js deals it, the level and the danger of a site go by the grade. o.index: biomes as indexes into Land.biomes, as the cells of the map have them. o.layout: other sites.
const LEVEL = [0, 0, 2, 4], gradeAt = (seed, li, o) => o.grade || 1 + h32(seed, li, 9) % 3;
function makeWorld(seed, o) { o = o || {}; const W = { v: 2, seed, w: 120, h: 8, sites: [], edges: [], rivers: [], lakes: [], lands: [], realms: [{ id: 0, name: 'The Reach', ruler: 'Nobody', faction: null, capital: 0, lands: [], tint: 0 }], start: 0 };
  KINDS.forEach((kind, li) => { const land = { id: li, kind, name: DATA.places[kind].names[seed % DATA.places[kind].names.length], biome: GROUNDS[kind][0], realm: 0, sites: [], seat: null, grade: gradeAt(seed, li, o), level: 0, x: li * 10 + 3, y: 1, size: 0 }; land.level = LEVEL[land.grade];
    (o.layout || LAYOUT).forEach(([k, sub], i) => { const id = W.sites.length, ground = GROUNDS[kind][h32(seed, id, 1) % GROUNDS[kind].length], named = (k === 'town' || k === 'lord' || k === 'crossing') && h32(seed, id, 6) % 2 === 0;
      W.sites.push({ id, x: li * 10 + (i % 8) + .5, y: Math.floor(i / 8) + .5, biome: o.index ? Land.biomes.indexOf(ground) : ground, land: li, realm: 0, kind: k, sub: sub || null, name: named ? `${k} ${id}` : null, landmark: k === 'town' || k === 'lord' || k === 'crossing',
        danger: ['town', 'service', 'start'].includes(k) ? 1 : Math.min(3, land.grade + (k === 'elite' || k === 'lord' ? 1 : 0)), level: land.level, prize: h32(seed, id, 4) % 5, seed: h32(seed, id, 5), edges: [] });
      land.sites.push(id); if (k === 'lord') land.seat = id; });
    land.size = land.sites.length; W.lands.push(land); W.realms[0].lands.push(li); });
  return W; }
const dealAll = W => W.sites.map(s => Land.deal(W, s, DATA));
const digest = W => crypto.createHash('sha1').update(JSON.stringify(dealAll(W))).digest('hex');
if (process.argv[2] === '--digest') { console.log(digest(makeWorld(+process.argv[3]))); process.exit(0); }   // the fresh process of the determinism check

// ---- helpers ----
let n = 0; const it = (name, f) => { try { f(); n++; } catch (e) { console.error('FAILED: ' + name + '\n  ' + (e.stack || e.message).split('\n').slice(0, 4).join('\n  ')); process.exitCode = 1; } };
const SEEDS = Array.from({ length: 160 }, (_, i) => (i + 1) * 7919), F = DATA.foes, V = DATA.services, EV = Object.fromEntries(DATA.events.map(e => [e.id, e])), TERMS = DATA.terms.map(t => t.id);
const WORLDS = SEEDS.map(s => makeWorld(s)), DEALT = WORLDS.map(W => ({ W, deals: dealAll(W) }));
const each = f => { for (const { W, deals } of DEALT) deals.forEach((d, i) => f(d, W.sites[i], W.lands[W.sites[i].land], W)); };
const where = (d, s, land) => `${land.kind} ${s.kind}${s.sub ? '/' + s.sub : ''} (seed ${s.seed}, ${Land.GRADES[land.grade]})`;
// every enemy an effect list can lead to, and every piece of gear it names
function walk(fx, seen) { for (const e of fx || []) { if (e[0] === 'fight') { seen.foes.push(e[1]); if (e[2] && e[2].win) walk(e[2].win, seen); } else if (e[0] === 'gears') seen.gear.push(...((e[1] && e[1].ids) || [null])); else if (e[0] === 'gear') seen.gear.push(e[1]);
    else if (e[0] === 'chance') { walk(e[2], seen); walk(e[3], seen); } else if (e[0] === 'test') { walk(e[3], seen); walk(e[4], seen); } else if (e[0] === 'pick') for (const o of e[1]) walk(o.fx, seen); } return seen; }
const effects = d => walk([].concat(d.door ? d.door.fx : [], (d.options || []).flatMap(o => o.fx), d.cache ? d.cache.fx : []), { foes: [], gear: [] });
const foesOf = d => [d.foe].concat(effects(d).foes).filter(x => x != null);
function holes(x, path) { if (x === undefined || typeof x === 'function' || (typeof x === 'number' && !isFinite(x))) return [path]; if (x && typeof x === 'object') return Object.keys(x).flatMap(k => holes(x[k], path + '.' + k)).concat(Array.isArray(x) ? [] : Object.keys(x).filter(k => x[k] === undefined).map(k => path + '.' + k)); return []; }
function freeze(x, seen) { seen = seen || new Set(); if (!x || typeof x !== 'object' || seen.has(x) || ArrayBuffer.isView(x)) return x; seen.add(x); Object.freeze(x); for (const k of Object.keys(x)) freeze(x[k], seen); return x; }
const share = (counts, top) => { const all = Object.values(counts).reduce((a, b) => a + b, 0), l = Object.entries(counts).sort((a, b) => b[1] - a[1]); return l.slice(0, top || 99).map(([k, v]) => `${k} ${Math.round(v / all * 100)}%`).join(' · ') + (top && l.length > top ? ` · and ${l.length - top} more` : ''); };
const pctOf = (a, b) => Math.round(1000 * a / b) / 10;
const count = (o, k, by) => { o[k] = (o[k] || 0) + (by == null ? 1 : by); };

// ---- determinism ----
it('the same site deals the same thing twice, in a copy of the world, and in a fresh process', () => { const W = makeWorld(4242), a = dealAll(W), b = dealAll(W), copy = dealAll(JSON.parse(JSON.stringify(W)));
  assert.deepStrictEqual(a, b); assert.deepStrictEqual(a, copy); assert.notDeepStrictEqual(a, dealAll(makeWorld(4243)));
  for (const s of W.sites) assert.deepStrictEqual(Land.deal(W, s, DATA), a[s.id]);   // asked in any order, a site holds what it held
  for (const s of W.sites.slice().reverse()) assert.deepStrictEqual(Land.deal(W, s, DATA), a[s.id]);
  assert.strictEqual(execFileSync(process.execPath, [__filename, '--digest', '4242'], { encoding: 'utf8' }).trim(), digest(W)); });
it('a deal changes neither the world nor the data', () => { const W = freeze(makeWorld(99)); freeze(DATA); const a = dealAll(W); for (const l of W.lands) Land.summary(W, l, DATA); assert.deepStrictEqual(dealAll(W), a);
  a[0].title = 'changed'; if (a[0].pays) a[0].pays.coin[0] = 999; assert.notStrictEqual(Land.deal(W, W.sites[0], DATA).title, 'changed'); assert.notStrictEqual(Land.pays('fight', 0, 1).coin[0], 999); });
it('no draw uses Math.random', () => { const was = Math.random; Math.random = () => { throw new Error('Math.random was called'); }; try { const W = makeWorld(31337); dealAll(W); for (const l of W.lands) Land.summary(W, l, DATA); } finally { Math.random = was; } });

// ---- everything dealt is whole and exists ----
it('nothing is undefined, and every id exists in the data', () => { each((d, s, land) => { const at = where(d, s, land); assert.deepStrictEqual(holes(d, 'deal'), [], at);
    assert.strictEqual(d.kind, s.kind); assert.strictEqual(d.site, s.id); assert.strictEqual(d.level >= s.level, true, at); assert(typeof d.title === 'string' && d.title.length, at + ': no title'); assert(typeof d.holds === 'string', at); if (s.name) assert.strictEqual(d.title, s.name);
    assert.deepStrictEqual(d.law, { kind: land.kind, name: DATA.places[land.kind].lawName, text: DATA.places[land.kind].law, short: DATA.places[land.kind].lawShort }, at); assert.deepStrictEqual(Land.law(null, s, DATA), null); assert.deepStrictEqual(Land.law({ lands: DEALT[0].W.lands }, s, DATA), d.law);
    if (SUBS[s.kind]) assert(SUBS[s.kind].includes(d.sub), at + ': sub ' + d.sub); else assert.strictEqual(d.sub, null);
    for (const f of foesOf(d)) assert(F[f], at + ': no such enemy ' + f); const fx = effects(d); for (const g of fx.gear) assert(DATA.gear[g] && !DATA.gear[g].wants, at + ': no such gear ' + g);
    if (d.event != null) assert(EV[d.event], at + ': no such event ' + d.event); if (d.term != null) assert(TERMS.includes(d.term), at + ': no such condition ' + d.term); if (d.trophy != null) assert(DATA.cards[d.trophy], at + ': no such card ' + d.trophy);
    for (const id of d.services || []) assert(V[id], at + ': no such service ' + id); }); });
it('a site with no sub, an unknown kind, no land, or a seed that is no whole number is still dealt', () => { const W = makeWorld(7), odd = [];
  for (const k of ['fight', 'elite', 'lord', 'event', 'service', 'town', 'cache', 'crossing', 'start', 'shipwreck']) for (const seed of [12345, .4217, 'abc', undefined]) for (const land of [3, 99]) odd.push({ id: 9000 + odd.length, kind: k, land, seed, level: 4 });
  for (const s of odd) { const d = Land.deal(W, s, DATA); assert.deepStrictEqual(holes(d, 'deal'), [], s.kind); assert(d.title, s.kind); assert.deepStrictEqual(d, Land.deal(W, s, DATA)); if (s.land === 99) assert.strictEqual(d.law, null); if (SUBS[s.kind]) assert(SUBS[s.kind].includes(d.sub), s.kind + ' sub ' + d.sub); }
  assert.notDeepStrictEqual(Land.deal(W, { id: 1, kind: 'fight', land: 3, seed: .1 }, DATA).foe + Land.deal(W, { id: 1, kind: 'cache', land: 3, seed: .1 }, DATA).holds, Land.deal(W, { id: 1, kind: 'fight', land: 3, seed: .9 }, DATA).foe + Land.deal(W, { id: 1, kind: 'cache', land: 3, seed: .9 }, DATA).holds); });

// ---- fights ----
it('a fight is an ordinary enemy of the land, an elite one of its gatekeepers, a lord one of its lords, at the level of the land, and a stronger enemy and a lord 1 level above it', () => { each((d, s, land) => { if (!['fight', 'elite', 'lord'].includes(s.kind)) return; const P = DATA.places[land.kind], K = Land.kind(DATA, land.kind), at = where(d, s, land), near = P.gate.concat(P.foes, Land.ALSO_FIGHTS[land.kind] || []);
    assert.strictEqual(d.role, s.kind === 'lord' ? 'boss' : s.kind); assert.strictEqual(d.title, s.name || d.called || F[d.foe].name); assert(d.holds.includes(F[d.foe].name));
    if (K.one) { assert.strictEqual(d.foe, K.one, at); assert.strictEqual(d.level, s.level); assert.strictEqual(d.term, null); return; }
    if (s.kind === 'fight') { assert.strictEqual(F[d.foe].role, 'ordinary', at + ': ' + d.foe); assert(near.includes(d.foe), at); assert.strictEqual(d.level, s.level); assert.strictEqual(d.up, 0); }
    if (s.kind === 'elite') { assert.strictEqual(F[d.foe].role, 'gatekeeper', at + ': ' + d.foe); assert(near.includes(d.foe) || (Land.ALSO_ELITES[land.kind] || []).includes(d.foe), at); assert.strictEqual(d.level, s.level + 1); assert.strictEqual(d.up, 1); }
    if (s.kind === 'lord') { assert.strictEqual(F[d.foe].role, 'boss', at + ': ' + d.foe); assert(P.wayout.concat(Land.ALSO_LORDS[land.kind] || []).includes(d.foe), at); assert.strictEqual(d.level, s.level + 1); assert.strictEqual(d.up, 1); assert(d.holds.includes('1 level above')); assert.strictEqual(d.term, null); assert.strictEqual(d.pays.ctx, 'boss'); assert.strictEqual(d.pays.trophy, 1); assert.strictEqual(d.trophy, F[d.foe].trophy); }
    if (d.term) { const t = DATA.terms.find(x => x.id === d.term); assert(!t.wants && (t.fits.includes('any') || t.fits.includes(P.family)), at + ': ' + d.term); assert(s.danger >= 2, at + ': a condition at danger 1'); assert(d.holds.includes(t.name)); } }); });
it('an enemy marked lateOnly is met in Deadly lands alone, and one marked notEarly in all but the Quiet ones', () => { for (const [mark, from] of [['lateOnly', 3], ['notEarly', 2]]) { const all = Object.keys(F).filter(f => F[f][mark]), seen = new Set(); assert(all.length, 'the data has no such enemy any more: ' + mark);
    each((d, s, land) => { for (const f of foesOf(d)) if (F[f][mark]) { seen.add(f); assert(land.grade >= from, where(d, s, land) + ': ' + f); } }); assert.strictEqual(seen.size, all.length, 'never dealt: ' + all.filter(f => !seen.has(f)).join(', '));
    for (const seed of SEEDS.slice(0, 12)) { const W = makeWorld(seed, { grade: from - 1 }); for (const d of dealAll(W)) for (const f of foesOf(d)) assert(!F[f][mark], `${f} in a ${Land.GRADES[from - 1]} land`); } } });
it('the grade of a land is said in words with the numbers that are true, on its panel and wherever it is named', () => { const World = require('./world.js'); assert.deepStrictEqual(Land.GRADES, World.GRADES); for (const g of [1, 2, 3]) { const up = World.GRADE_LEVEL[g], t = Land.GRADE_TEXT[g]; assert(t.startsWith(Land.GRADES[g] + ' land.')); assert(up ? t.includes(`${up} levels higher`) : /no extra levels/.test(t), t); assert.strictEqual(LEVEL[g], up); }
  const W = makeWorld(5); for (const l of W.lands) { const S = Land.summary(W, l, DATA); assert.strictEqual(S.grade, l.grade); assert.strictEqual(S.gradeName, Land.GRADES[l.grade]); assert.strictEqual(S.lines.find(x => x.k === 'grade').text, Land.GRADE_TEXT[l.grade]); } });
it('who attacks a camp is an ordinary enemy of the land or of its realm, as the grade allows, and pays coin alone', () => { for (const seed of SEEDS.slice(0, 20)) { const W = makeWorld(seed); W.realms[0].people = ['levy', 'sergeant', 'captain']; for (const land of W.lands) { const K = Land.kind(DATA, land.kind), l = Land.raiders(W, W.sites[land.sites[0]], DATA); assert(l.length >= (K.one ? 1 : 4), land.kind + ': ' + l); if (K.one) { assert.deepStrictEqual(l, [K.one]); continue; }
      for (const f of l) assert(F[f].role === 'ordinary' && (K.fight.includes(f) || f === 'levy') && !(F[f].lateOnly && land.grade < 3) && !(F[f].notEarly && land.grade < 2), land.kind + ': ' + f); } }
  for (const g of [1, 2, 3]) assert.deepStrictEqual(Land.pays('camp', 4, g), { ctx: 'camp', coin: [4, 1], cards: null, gear: null, trophy: 0 }); });
it('every kind of land has several lords who may hold its seat, in a land of any grade', () => { for (const k in DATA.places) { const K = Land.kind(DATA, k); if (K.one) continue; assert(K.lord.length >= 4, k + ' has only ' + K.lord.length + ' lords');
    for (const [name, ok] of [['early', f => !F[f].lateOnly && !F[f].notEarly], ['mid', f => !F[f].lateOnly], ['late', () => true]]) assert(K.lord.filter(ok).length >= 2, `${k}: fewer than 2 lords ${name}`); } });
it('every stronghold of one land holds the same lord, and the summary names that lord', () => { for (const seed of SEEDS.slice(0, 30)) { const W = makeWorld(seed, { layout: [['lord'], ['fight'], ['lord'], ['town', 'town'], ['lord']] });
    for (const land of W.lands) { const lords = land.sites.map(id => Land.deal(W, W.sites[id], DATA)).filter(d => d.kind === 'lord').map(d => d.foe); assert.strictEqual(new Set(lords).size, 1, land.kind); assert.strictEqual(Land.summary(W, land, DATA).lord, lords[0]); } } });
it('an elite pays more than a fight and a lord more than an elite, and a better prize never pays less', () => { for (const far of [1, 2, 3]) for (let p = 0; p <= 4; p++) { const f = Land.pays('fight', p, far), e = Land.pays('elite', p, far), l = Land.pays('lord', p, far), g = Land.pays('guard', p, far);
      for (const [lo, hi] of [[f, e], [e, l], [g, f]]) { assert(hi.coin[0] >= lo.coin[0] && hi.coin[1] >= lo.coin[1]); assert(hi.cards.tier[0] >= lo.cards.tier[0] && hi.cards.tier[1] >= lo.cards.tier[1]); assert(hi.trophy >= lo.trophy); }
      assert(e.coin[0] > f.coin[0] && e.coin[1] > f.coin[1]); assert(l.gear && l.coin[0] > e.coin[0]); assert(!f.gear && !g.gear); if (e.gear) assert(l.gear.n >= e.gear.n && l.gear.tier[0] >= e.gear.tier[0] && l.gear.tier[1] >= e.gear.tier[1]);
      if (p) for (const role of ['fight', 'elite', 'lord']) { const a = Land.pays(role, p - 1, far), b = Land.pays(role, p, far); assert(b.coin[0] >= a.coin[0] && b.cards.tier[0] >= a.cards.tier[0] && b.cards.tier[1] >= a.cards.tier[1]); } } });
it('a harder land pays better: coin, cards, and gear, for a fight, a stronger enemy, and a lord', () => { const sum = {}; each((d, s, land) => { if (!d.pays || !['fight', 'elite', 'lord'].includes(s.kind)) return; const t = sum[s.kind + land.grade] = sum[s.kind + land.grade] || { n: 0, coin: 0, tier: 0, gear: 0 }, p = Land.pays(s.kind, Math.min(4, land.grade + (s.kind === 'elite' ? 1 : 0)), land.grade), at = LEVEL[land.grade] + d.up; t.n++; t.coin += p.coin[0] + p.coin[1] * at; t.tier += p.cards.tier[0] + p.cards.tier[1]; t.gear += p.gear ? p.gear.tier[0] + p.gear.tier[1] + p.gear.n : 0; });
  for (const k of ['fight', 'elite', 'lord']) for (const g of [2, 3]) { const a = sum[k + (g - 1)], b = sum[k + g], per = (t, x) => t[x] / t.n; assert(per(b, 'coin') > per(a, 'coin') && per(b, 'tier') >= per(a, 'tier') && per(b, 'gear') >= per(a, 'gear') && (per(b, 'tier') > per(a, 'tier') || per(b, 'gear') > per(a, 'gear')), `${k} in a ${Land.GRADES[g]} land: ${JSON.stringify([a, b])}`); } });

// ---- events ----
const fitsHere = (e, s, land) => { const fam = DATA.places[land.kind].family, far = ['', 'early', 'mid', 'late'][land.grade]; assert(e.depth === 'any' || !e.depth || e.depth === far || (far === 'late' && e.depth === 'mid'), `${e.id} (${e.depth}) in a ${Land.GRADES[land.grade]} land`);
  if (s.kind === 'town') return e.fits.includes('town') || (['hold', 'holy'].includes(fam) && e.fits.includes(fam)) || (e.fits.includes('any') && !Land.OUTBACK.includes(e.id));
  return e.fits.includes(fam) || e.fits.includes('any') || (Land.GROUND[s.biome] || []).some(f => e.fits.includes(f)); };
it('an event is one that may occur in that land, on that ground, and at that grade', () => { each((d, s, land) => { if (s.kind !== 'event') return; const e = EV[d.event], at = where(d, s, land); assert(e, at + ': no event'); assert(fitsHere(e, s, land), at + ': ' + e.id + ' fits ' + e.fits);
    assert.strictEqual(d.title, e.name); assert.strictEqual(d.sub, s.sub); assert.strictEqual(e.group, s.sub === 'door' ? 'door' : 'unknown', at + ': ' + e.id);
    if (s.sub === 'choice') { assert.strictEqual(d.option, null); assert.strictEqual(d.options.length, e.options.length); d.options.forEach((o, i) => assert.strictEqual(o.label, e.options[i].label)); assert.strictEqual(d.door, undefined); assert.strictEqual(d.holds, e.hint); }
    else { const o = e.options[d.option]; assert(o, at + ': no option ' + d.option); assert(o.fx.some(x => x[0] !== 'say'), at + ': ' + e.id + ' option ' + d.option + ' does nothing'); assert.deepStrictEqual([d.door.id, d.door.opt, !!d.door.foul], [e.id, d.option, !!o.foul]); assert.strictEqual(d.label, o.label); assert.strictEqual(d.options, undefined); assert.strictEqual(d.holds, o.hint || e.hint); assert.deepStrictEqual(d.need, o.need || null); }
    const fx = effects(d); assert(!fx.foes.includes('local') && !fx.gear.includes(null), at + ': something is not settled'); for (const f of fx.foes) if (f !== d.foe) assert(F[f]);
    if (d.foe) { const K = Land.kind(DATA, land.kind); assert(K.one ? d.foe === K.one : F[d.foe].role === 'ordinary' && K.fight.includes(d.foe), at + ': ' + d.foe); } else assert.strictEqual(fx.foes.length, 0); }); });
it('what a door holds is one option that does something, and options anybody can take are the usual ones', () => { let open = 0, all = 0; each((d, s) => { if (s.kind !== 'event' || s.sub !== 'door') return; const n = EV[d.event].options[d.option].need || {}; all++; if (!n.trait && !n.notTrait && !n.follower) open++; }); assert(open / all > .9, `only ${open} of ${all} doors ask for no trait and no follower`); });
it('no event is met twice in one land', () => { for (const { W, deals } of DEALT) for (const land of W.lands) { const ids = land.sites.map(id => deals[id].event).filter(Boolean); assert.strictEqual(new Set(ids).size, ids.length, `${land.kind} (seed ${W.seed}): ${ids.sort()}`); } });
it('where a land has more event sites than events, events come round again and none is left out', () => { const W = makeWorld(11, { layout: Array(40).fill(['event', 'door']), grade: 2 });
  for (const land of W.lands) { const ids = land.sites.map(id => Land.deal(W, W.sites[id], DATA).event), pool = new Set(land.sites.flatMap(id => Land.events(W, W.sites[id], DATA, 'door').map(x => x.id))); assert(ids.every(Boolean)); assert.strictEqual(new Set(ids).size, Math.min(40, pool.size), land.kind); } });

// ---- services and towns ----
const PROMISE = { healer: t => t.includes('heal'), rest: t => t.includes('heal'), smith: t => t.includes('upgrade') && t.includes('gear'), trader: t => t.includes('gear') || t.includes('card'), trainer: t => t.includes('upgrade') || t.includes('card') || t.includes('attr'),
  shrine: t => t.includes('nerve') || t.includes('burden') || t.includes('remove') || t.includes('max') };
it('every service of the data has one sort, and offers what its sort promises', () => { const all = Land.SORTS.flatMap(s => Land.sorts[s]); assert.deepStrictEqual(all.slice().sort(), Object.keys(V).sort(), 'the table of sorts and the services of the data differ'); assert.strictEqual(new Set(all).size, all.length);
  for (const s of Land.SORTS) { assert(V[Land.COMMON[s]] && Land.sorts[s].includes(Land.COMMON[s])); for (const id of Land.sorts[s]) { assert.strictEqual(Land.sortOf(DATA, id), s); assert(PROMISE[s](Land.offersOf(V[id])), `${id} is called a ${s} and offers ${Land.offersOf(V[id])}`); } }
  for (const s of Land.sorts.healer.concat(Land.sorts.rest)) assert(V[s].offers.some(o => (o.fx || []).some(e => (e[0] === 'heal' || e[0] === 'body') && e[1] > 0)), s + ' heals no Health'); });
it('a service site holds one service of the sort asked for, the land’s own where it has one', () => { const own = {}, all = {}; each((d, s, land) => { if (s.kind !== 'service') return; const K = Land.kind(DATA, land.kind), at = where(d, s, land), id = d.services[0];
    assert.strictEqual(d.services.length, 1); assert.deepStrictEqual(d.sorts, [s.sub]); assert.strictEqual(Land.sortOf(DATA, id), s.sub, at + ': ' + id); assert.strictEqual(d.shops[0].id, id); assert(d.holds.startsWith('Here you can '), at);
    assert(K.services[s.sub].includes(id) || id === Land.COMMON[s.sub] || (s.sub === 'trader' && id === 'tinker'), at + ': ' + id); if (K.services[s.sub].length) { count(all, land.kind + s.sub); if (K.services[s.sub].includes(id)) count(own, land.kind + s.sub); } });
  for (const k of Object.keys(all)) assert(own[k] / all[k] > .7, `${k}: the land’s own service only ${own[k]} times in ${all[k]}`); });
it('a village holds 1 or 2 services, a town 2 or 3, a city 4, and each has what it must', () => { const sizes = { village: {}, town: {}, city: {} }; each((d, s, land) => { if (s.kind !== 'town') return; const at = where(d, s, land), n = d.services.length; count(sizes[s.sub], n);
    assert.strictEqual(d.sub, s.sub); assert.strictEqual(new Set(d.sorts).size, n, at + ': two services of one sort'); assert.strictEqual(new Set(d.services).size, n); d.services.forEach((id, i) => { assert.strictEqual(Land.sortOf(DATA, id), d.sorts[i], at); assert([V[id].name].concat(Land.NAMES[id] || []).includes(d.shops[i].name), at + ': ' + d.shops[i].name); }); assert.strictEqual(new Set(d.shops.map(x => x.name)).size, n, at + ': two services of one name');
    if (s.sub === 'village') { assert(n === 1 || n === 2, at + ': ' + n); assert(d.sorts.includes('rest') || d.sorts.includes('healer'), at + ': a village with neither rest nor healer'); }
    if (s.sub === 'town') { assert(n === 2 || n === 3, at + ': ' + n); assert(d.sorts.includes('rest'), at + ': a town with nowhere to rest'); }
    if (s.sub === 'city') { assert.strictEqual(n, 4, at); for (const must of ['rest', 'healer', 'trader']) assert(d.sorts.includes(must), at + ': a city with no ' + must); assert(d.services.includes('stalls'), at + ': a city without its stalls'); }
    if (s.sub !== 'village') d.services.forEach((id, i) => assert(id === Land.COMMON[d.sorts[i]] || Land.IN_TOWN.includes(id), at + ': ' + id + ' stands in the open, not in a ' + s.sub));
    assert(d.holds.includes(String(n)) && d.shops.every(x => d.holds.includes(x.name)), at); });
  assert(sizes.village[1] && sizes.village[2] && sizes.town[2] && sizes.town[3], 'a size of town never has one of its counts'); });
it('the names of the common services: each belongs to one service only, and none is the name of a site or a service of a land', () => { const by = {}, taken = new Set(Object.values(DATA.places).flatMap(p => p.locations.map(l => l.name)));
  for (const id in Land.NAMES) { assert(V[id], 'names for no service: ' + id); assert(Land.NAMES[id].length >= 2, id + ' has too few names'); for (const n of Land.NAMES[id]) { assert(!by[n], n + ' is a name of ' + by[n] + ' and of ' + id); by[n] = id; assert(!taken.has(n) || V[id].name === n, n + ' is also a site'); for (const v in V) if (v !== id) assert.notStrictEqual(V[v].name, n, n + ' is also the service ' + v); } } });
// The people of a realm: the same worlds, once with a realm that has people of its own and once without.
const FOLK = ['tollmen', 'sergeant', 'men-at-arms', 'levy', 'nobody-in-the-build'], ofRealm = people => SEEDS.slice(0, 120).map(s => { const W = makeWorld(s); W.realms[0].people = people; return W; });
const LATER = Object.assign({}, DATA, { foes: Object.assign({}, F, { levy: Object.assign({}, F.levy, { lateOnly: true }) }) });   // the levy, met only in Deadly lands
it('about 1 ordinary fight in 3 and 1 stronger fight in 3 of a realm is against its own people, in every kind of land but one held by a single enemy', () => { const by = {}; const Ws = ofRealm(FOLK);
  for (const W of Ws) W.sites.forEach(s => { if (s.kind !== 'fight' && s.kind !== 'elite') return; const land = W.lands[s.land], K = Land.kind(DATA, land.kind), d = Land.deal(W, s, DATA), own = FOLK.includes(d.foe), c = by[land.kind + ' ' + s.kind] = by[land.kind + ' ' + s.kind] || [0, 0]; c[1]++; if (own) c[0]++;
      if (K.one) return assert.strictEqual(d.foe, K.one, 'the people of the realm stand in a land that is one enemy’s'); assert.strictEqual(F[d.foe].role, s.kind === 'fight' ? 'ordinary' : 'gatekeeper'); assert(own || K[s.kind].includes(d.foe), d.foe); assert.strictEqual(d.level, s.level + d.up); assert.strictEqual(d.up, s.kind === 'elite' ? 1 : 0);
      if (s.kind === 'elite') assert(d.holds.includes('1 level above')); });
  for (const at in by) { const [kind, role] = at.split(' '), K = Land.kind(DATA, kind), [own, all] = by[at]; if (K.one) { assert.strictEqual(own, 0); continue; } const its = K[role].filter(f => FOLK.includes(f)).length / K[role].length, want = Math.max(Land.PEOPLE, its), off = Math.abs(own / all - want);
    assert(off < 4 * Math.sqrt(want * (1 - want) / all), `${at}: ${pctOf(own, all)}% of the fights are against the people of the realm, not ${Math.round(100 * want)}%`); } });
it('the people of a realm change nobody but the enemy of a fight: not its condition, its ground, or its pay, and no lord, crossing, event, or service', () => { const A = ofRealm(FOLK), B = ofRealm([]); let changed = 0;
  A.forEach((W, i) => W.sites.forEach(s => { const a = Land.deal(W, s, DATA), b = Land.deal(B[i], B[i].sites[s.id], DATA); if (s.kind === 'fight' || s.kind === 'elite') { if (a.foe !== b.foe) changed++; for (const k of ['term', 'where', 'level', 'up', 'role', 'pays', 'law']) assert.deepStrictEqual(a[k], b[k], s.kind + ' ' + k); } else assert.deepStrictEqual(a, b, s.kind); }));
  assert(changed > 500, changed + ' fights changed'); const W = A[0]; for (const s of W.sites) s.realm = -1; assert.deepStrictEqual(dealAll(W), dealAll(B[0]).map(d => d), 'a land of nobody has no people'); });
it('a site of a realm deals the same enemy whenever it is asked, and in a copy of the world', () => { const W = ofRealm(FOLK)[3], a = dealAll(W); assert.deepStrictEqual(dealAll(W), a); assert.deepStrictEqual(dealAll(JSON.parse(JSON.stringify(W))), a); for (const s of W.sites.slice().reverse()) assert.deepStrictEqual(Land.deal(W, s, DATA), a[s.id]); });
it('one of the people who is met only in Deadly lands stands only there', () => { let near = 0, far = 0; for (const W of ofRealm(['levy', 'sergeant'])) for (const s of W.sites) if (s.kind === 'fight' && !Land.kind(DATA, W.lands[s.land].kind).fight.includes('levy')) { const d = Land.deal(W, s, LATER); if (d.foe === 'levy') W.lands[s.land].grade === 3 ? far++ : near++; } assert.strictEqual(near, 0); assert(far > 50, far + ' in Deadly lands'); });
it('the people of a realm are named: only enemies of the build, no boss, ordinary and stronger apart', () => { const W = ofRealm(FOLK.concat('captain'))[0]; assert.deepStrictEqual(Land.people(W, 0, DATA), FOLK.slice(0, 4)); assert.deepStrictEqual(Land.people(W, 0, DATA, 'elite'), ['tollmen', 'sergeant']); assert.deepStrictEqual(Land.people(W, 0, DATA, 'fight'), ['men-at-arms', 'levy']); for (const r of [-1, 7, undefined]) assert.deepStrictEqual(Land.people(W, r, DATA), []); assert.deepStrictEqual(Land.people(makeWorld(1), 0, DATA), []);
  const said = land => (Land.summary(W, land, DATA).lines.find(l => l.k === 'people') || {}).text; assert.strictEqual(said(W.lands[KINDS.indexOf('mine')]), 'About 1 fight in 3 in this realm is against its own people: The Toll-Men, The Sergeant-at-Arms, The Men-at-Arms, and The Levy.'); assert.strictEqual(said(W.lands[KINDS.indexOf('fallen-hall')]), undefined); });

it('the enemies added to a land are enemies of the game with the right part, and no land has a thin pool', () => { for (const [t, role] of [['ALSO_FIGHTS', 'ordinary'], ['ALSO_ELITES', 'gatekeeper'], ['ALSO_LORDS', 'boss']]) for (const k in Land[t]) for (const f of Land[t][k]) { assert(DATA.places[k], k); assert(F[f] && F[f].role === role, t + ' ' + k + ': ' + f); }
  for (const k in DATA.places) { const K = Land.kind(DATA, k); if (K.one) continue; for (const part of ['fight', 'elite']) assert.strictEqual(new Set(K[part]).size, K[part].length, k + ' holds an enemy twice'); assert(K.fight.length >= 6 && K.fight.filter(f => !F[f].lateOnly).length >= 5, k + ' has only ' + K.fight.length + ' ordinary enemies'); assert(K.elite.length >= 3, k + ' has only ' + K.elite.length + ' stronger enemies'); } });
it('a lord with a seat of its own is met there and nowhere else', () => { for (const seed of SEEDS.slice(0, 20)) { const W = makeWorld(seed, { layout: [['lord'], ['fight'], ['lord'], ['town', 'town'], ['lord']] }), seat = W.sites.find(s => s.kind === 'lord' && DATA.places[W.lands[s.land].kind].wayout.includes('ferryman')) || W.sites.find(s => s.kind === 'lord' && !Land.kind(DATA, W.lands[s.land].kind).one); W.lords = { [seat.id]: 'captain' };
    for (const s of W.sites) if (s.kind === 'lord') { const d = Land.deal(W, s, DATA); if (s.id === seat.id) { assert.strictEqual(d.foe, 'captain'); assert.strictEqual(d.trophy, F.captain.trophy); assert.strictEqual(Land.summary(W, W.lands[s.land], DATA).lord, 'captain'); } else if (s.land !== seat.land) assert.notStrictEqual(d.foe, 'captain', 'the captain is met at site ' + s.id); } } });
it('a lord goes by a proper name where the boss has one, every stronghold of a land by the same, and nobody else does', () => { const seen = {}; for (const seed of SEEDS) { const W = makeWorld(seed), by = {}; for (const s of W.sites) { const d = Land.deal(W, s, DATA); if (s.kind !== 'lord') { assert(!d.called, 'site ' + s.id + ' of kind ' + s.kind + ' has a called name'); continue; } const names = F[d.foe].called || [null]; assert(names.includes(d.called), d.foe + ' goes by ' + d.called); assert(!(s.land in by) || by[s.land] === d.called, 'two names in one land'); by[s.land] = d.called; (seen[d.foe] = seen[d.foe] || new Set()).add(d.called); } }
  for (const f in seen) if ((F[f].called || []).length > 1) assert(seen[f].size > 1, f + ' always goes by the same of its names'); });
it('a town may hold a town event and never one of the open road', () => { const met = { village: 0, town: 0, city: 0 }, all = { village: 0, town: 0, city: 0 }, wild = ['wild', 'water', 'uncanny', 'ruin', 'under', 'war', 'outcast']; each((d, s, land) => { if (s.kind !== 'town') return; all[s.sub]++; if (d.event == null) { assert.strictEqual(d.foe, null); return; } met[s.sub]++;
    const e = EV[d.event], at = where(d, s, land), fam = DATA.places[land.kind].family; assert(fitsHere(e, s, land), at + ': ' + e.id + ' fits ' + e.fits); assert(!Land.OUTBACK.includes(e.id), at); assert(!e.fits.every(f => wild.includes(f)), at + ': ' + e.id + ' is an event of the wilds');
    if (!e.fits.includes('town') && !e.fits.includes('any')) assert(['hold', 'holy'].includes(fam), at + ': ' + e.id);
    if (e.group === 'door') assert(e.options[d.option].fx.some(x => x[0] !== 'say')); else assert.strictEqual(d.options.length, e.options.length); });
  for (const z of Object.keys(all)) assert(Math.abs(met[z] / all[z] - Land.TOWN_EVENT[z]) < .06, `${z}: an event in ${met[z]} of ${all[z]}`); });

// ---- caches and crossings ----
it('a cache holds coin, a piece of gear, or a choice of cards, and a better prize holds more', () => { const coin = [[], [], [], [], []], what = [{}, {}, {}, {}, {}]; each((d, s, land) => { if (s.kind !== 'cache') return; const c = d.cache, at = where(d, s, land), G = Land.PRIZE[s.prize]; count(what[s.prize], c.what);
    if (c.what === 'coin') { assert(c.coin >= G.coin + 3 * s.level && c.coin < G.coin + 3 * s.level + 5, at + ': ' + c.coin); assert.deepStrictEqual(c.fx, [['coin', c.coin]]); assert(d.holds.includes(String(c.coin))); coin[s.prize].push(c.coin - 3 * s.level); }
    else if (c.what === 'gear') { assert.strictEqual(c.ids.length, 1); const g = DATA.gear[c.ids[0]]; assert(g.tier >= G.tier[0] && g.tier <= G.tier[1] && !g.wants && !g.unique, at + ': ' + g.id); assert.deepStrictEqual(c.fx[0][1].ids, c.ids); assert(d.holds.includes(g.name)); }
    else { assert.strictEqual(c.what, 'card'); assert.deepStrictEqual(c.fx, [['cards', { n: 3, tier: G.tier, title: 'A cache of cards' }]]); } });
  const mean = l => l.reduce((a, b) => a + b, 0) / l.length; for (let p = 1; p <= 4; p++) { assert(mean(coin[p]) > mean(coin[p - 1])); assert(Land.PRIZE[p].tier[0] >= Land.PRIZE[p - 1].tier[0] && Land.PRIZE[p].tier[1] >= Land.PRIZE[p - 1].tier[1]);
    const part = (w, k) => (w[k] || 0) / Object.values(w).reduce((a, b) => a + b, 0); assert(part(what[p], 'coin') < part(what[p - 1], 'coin') + .03, 'a better cache is more often only coin'); } for (const w of what) assert(w.coin && w.gear && w.card); });
it('a bridge, a ferry, and a pass ask a toll or a fight, a ford a fight, and the guard is of the ferry or the garrison', () => { const theirs = new Set(['ferry', 'garrison'].flatMap(k => DATA.places[k].gate.concat(DATA.places[k].foes)));
  for (const sub of Object.keys(Land.GUARDS)) for (const f of Land.GUARDS[sub]) { assert(F[f], 'no such enemy ' + f); assert(theirs.has(f), f + ' is of neither the ferry nor the garrison'); assert(F[f].role !== 'boss'); }
  each((d, s, land) => { if (s.kind !== 'crossing') return; const at = where(d, s, land), K = Land.kind(DATA, land.kind); assert.strictEqual(d.role, 'guard'); assert.strictEqual(d.level, s.level); assert(d.holds.includes(F[d.foe].name));
    if (K.one) { assert.strictEqual(d.foe, K.one); assert.strictEqual(d.toll, null); return; } assert(Land.GUARDS[s.sub].includes(d.foe), at + ': ' + d.foe);
    if (s.sub === 'ford') assert.strictEqual(d.toll, null, at); else { assert.strictEqual(d.toll.coin, Land.TOLL.base + Land.TOLL.level * s.level + Land.TOLL.danger * s.danger, at); assert(d.holds.includes(d.toll.coin + ' coin')); } }); });

// ---- the law and the summary ----
const FAULTS = [[/;/, 'a semicolon'], [/ — | – |—/, 'a dash'], [/\bBody\b/, 'Body'], [/\b(?:one|two|three|four|five|six|seven|eight|nine|ten) (?:Health|Guard|Effort|Nerve|coin|cards?|rounds?|levels?|services?)\b/i, 'a number as a word'], [/undefined|null|NaN|\[object/, 'a hole'], [/\s\s|\s[.,]|\.\./, 'bad spacing']];
const names = Object.values(F).map(f => f.name).concat(Object.values(V).map(v => v.name), Object.values(DATA.places).flatMap(p => p.locations.map(l => l.name))).sort((a, b) => b.length - a.length);
function wording(text, at) { for (const [re, what] of FAULTS) assert(!re.test(text), `${at}: ${what} in “${text}”`); let bare = text; for (const nm of names) bare = bare.split(nm).join('X'); assert(!/\b(he|she|him|his|her|hers)\b/i.test(bare), `${at}: a pronoun for a person in “${text}”`); assert(/[.]$/.test(text), `${at}: no full stop in “${text}”`); }
it('what the dealer writes keeps the rules of WORDING.md', () => { each((d, s, land) => { if (s.kind !== 'event') wording(d.holds, where(d, s, land)); for (const x of d.shops || []) wording(x.holds, x.id); }); });
it('the law of a site is the law of its land', () => { for (const W of WORLDS.slice(0, 3)) for (const s of W.sites) { const P = DATA.places[W.lands[s.land].kind], L = Land.law(W, s, DATA); assert.deepStrictEqual(L, { kind: W.lands[s.land].kind, name: P.lawName, text: P.law, short: P.lawShort }); for (const k of ['name', 'text', 'short']) assert(L[k] && typeof L[k] === 'string'); } });
it('the summary of a land says its kind, its law, who fights there, and what it holds', () => { for (const { W, deals } of DEALT.slice(0, 40)) for (const land of W.lands) { const S = Land.summary(W, land, DATA), P = DATA.places[land.kind], K = Land.kind(DATA, land.kind), mine = land.sites.map(id => deals[id]);
      assert.deepStrictEqual(S, Land.summary(W, land.id, DATA)); assert.deepStrictEqual(holes(S, 'summary'), []); assert.deepStrictEqual([S.land, S.name, S.kind, S.kindName, S.law.name], [land.id, land.name, land.kind, P.name, P.lawName]);
      for (const l of S.lines) wording(l.k === 'law' ? l.text.split('\n')[0] : l.text, land.kind + ' ' + l.k); assert.strictEqual(S.text, S.lines.map(l => l.text).join(' ')); const line = k => (S.lines.find(l => l.k === k) || { text: '' }).text;
      assert(line('kind').includes(land.name) && line('kind').includes(P.name)); assert(line('law').includes(P.lawName) && line('law').includes(P.lawShort));
      for (const f of K.one ? [K.one] : K.fight) assert(line('foes').includes(F[f].name), land.kind + ': the summary does not name ' + f); if (!K.one) for (const f of K.elite) assert(line('elites').includes(F[f].name));
      assert.strictEqual(S.lord, mine.find(d => d.kind === 'lord').foe); assert(line('lord').includes(F[S.lord].name));
      for (const s of Land.SORTS) assert.strictEqual(S.services[s], mine.filter(d => (d.sorts || []).includes(s)).length, land.kind + ' ' + s); for (const z of SUBS.town) assert.strictEqual(S.towns[z], mine.filter(d => d.kind === 'town' && d.sub === z).length); }
  const bare = makeWorld(5, { layout: [['fight'], ['event', 'choice'], ['cache']] }), S = Land.summary(bare, bare.lands[4], DATA), text = k => S.lines.find(l => l.k === k).text;
  assert.strictEqual(text('lord'), 'This land has no lord.'); assert.strictEqual(text('missing'), 'This land has no healer, no place to rest, and no trader.'); assert(!S.lines.some(l => l.k === 'services' || l.k === 'towns')); });

// ---- reach: what can be dealt at all ----
const reach = { foes: {}, events: {}, services: {}, terms: {} };
each((d, s, land) => { for (const f of foesOf(d)) (reach.foes[f] = reach.foes[f] || new Set()).add(`${land.kind} ${s.kind === 'event' || s.kind === 'town' ? 'event' : s.kind}`); if (d.event) (reach.events[d.event] = reach.events[d.event] || new Set()).add(`${land.kind} ${s.kind}`);
  for (const id of d.services || []) (reach.services[id] = reach.services[id] || new Set()).add(`${land.kind} ${s.kind}`); if (d.term) (reach.terms[d.term] = reach.terms[d.term] || new Set()).add(land.kind); });
const families = new Set(Object.values(DATA.places).map(p => p.family));
function whyNot(what, id) { if (what === 'foes') { const listed = KINDS.filter(k => ['gate', 'foes', 'wayout'].some(l => DATA.places[k][l].includes(id))); return listed.length ? `listed in ${listed.join(', ')} but its role (${F[id].role}) is asked for at no site there` : 'no kind of land lists it'; }
  if (what === 'events') { const e = EV[id]; return e.wants ? 'the event waits for a rule (wants)' : !e.fits.some(f => f === 'any' || families.has(f)) ? `it fits only ${e.fits.join(', ')}, and no land is of such a family` : 'it fits a land, but was never drawn'; }
  return KINDS.some(k => DATA.places[k].locations.some(l => l.service === id)) ? 'a land lists it, but it was never drawn' : 'no kind of land lists it, and it is not the common service of its sort'; }
const missing = { foes: Object.keys(F).filter(f => !reach.foes[f] && !F[f].rival), events: DATA.events.map(e => e.id).filter(e => !reach.events[e]), services: Object.keys(V).filter(v => !reach.services[v]), terms: TERMS.filter(t => !reach.terms[t]) };
it('every enemy, every event, and every service of the data can be dealt somewhere', () => { for (const what of ['foes', 'events', 'services']) assert.deepStrictEqual(missing[what].map(id => `${id}: ${whyNot(what, id)}`), [], what);
  assert.deepStrictEqual(missing.terms.filter(t => !DATA.terms.find(x => x.id === t).wants), [], 'conditions'); });
it('every enemy of a kind’s lists stands in that kind of land, but for a boss listed among its ordinary enemies', () => { for (const k of KINDS) { const P = DATA.places[k], K = Land.kind(DATA, k), pool = K.fight.concat(K.elite, K.lord);
    for (const f of new Set(P.gate.concat(P.foes, P.wayout))) if (!pool.includes(f)) { assert(F[f].role === 'boss' && !P.wayout.includes(f), `${k}: ${f} (${F[f].role}) is dealt nowhere in its own land`); assert(reach.foes[f], f + ' is dealt nowhere at all'); } }
  for (const k of KINDS) for (const f of new Set(DATA.places[k].foes)) { const K = Land.kind(DATA, k); if (!K.one && F[f].role !== 'boss') assert(reach.foes[f] && [...reach.foes[f]].some(x => x.startsWith(k + ' ')), `${f} is never dealt in ${k}`); } });

// ---- the report ----
const N = Object.keys;
console.log(`\nReach over ${SEEDS.length} worlds of ${KINDS.length} lands and ${LAYOUT.length} sites each (${DEALT.length * KINDS.length * LAYOUT.length} sites dealt):`);
console.log(`  enemies  ${N(reach.foes).length} of ${N(F).length}   events ${N(reach.events).length} of ${DATA.events.length}   services ${N(reach.services).length} of ${N(V).length}   conditions ${N(reach.terms).length} of ${TERMS.length}`);
for (const what of ['foes', 'events', 'services']) for (const id of missing[what]) console.log(`  CANNOT BE DEALT  ${what} ${id}: ${whyNot(what, id)}`);
// what the data lists for a kind and the dealer does not deal there, and why
for (const k of KINDS) { const P = DATA.places[k], K = Land.kind(DATA, k), lists = { gate: P.gate, foes: P.foes, wayout: P.wayout };
  for (const l of N(lists)) for (const f of new Set(lists[l])) { const as = l === 'wayout' ? 'lord' : F[f].role === 'gatekeeper' ? 'elite' : 'fight'; if (!K.one && !K[as].includes(f)) console.log(`  not dealt in ${k} as ${as === 'lord' ? 'its lord' : 'an ordinary fight'}: ${F[f].name} (${l}, role ${F[f].role})`); }
  for (const f of (Land.ALSO_ELITES[k] || [])) console.log(`  lent to ${k} as an elite, because the kind lists no gatekeeper: ${F[f].name}`); for (const v of (Land.ALSO_SERVICES[k] || [])) console.log(`  lent to ${k} as its ${Land.sortOf(DATA, v)}: ${V[v].name}`);
  if (K.one) console.log(`  ${k}: every fight, elite, lord, crossing, and event fight is ${F[K.one].name} (the kind lists no other enemy)`); }
const narrow = N(reach.events).filter(e => EV[e].depth === 'late'), early = N(reach.events).filter(e => EV[e].depth === 'early');
console.log(`  only in Deadly lands: enemies ${N(F).filter(f => F[f].lateOnly).map(f => F[f].name).join(', ')}. Events ${narrow.map(e => EV[e].name).join(', ')}.`);
console.log(`  only in Quiet lands: events ${early.map(e => EV[e].name).join(', ')}.`);

console.log('\nWhich service is of which sort:');
for (const s of Land.SORTS) console.log(`  ${s.padEnd(8)} ${Land.sorts[s].map(id => `${V[id].name}${id === Land.COMMON[s] ? ' (common)' : id === 'tinker' ? ' (common on the road)' : ''} [${KINDS.filter(k => Land.kind(DATA, k).services[s].includes(id)).join(', ') || 'no land of its own'}]`).join(' · ')}`);

console.log('\nWhat each kind of land deals (shares over all the worlds above):');
for (const kind of KINDS) { const P = DATA.places[kind], K = Land.kind(DATA, kind), c = { fight: {}, elite: {}, lord: {}, term: {}, door: {}, choice: {}, townEvent: {}, cache: {}, local: {} }, svc = {}, town = { village: { sorts: {}, names: {}, n: 0, sum: 0, ev: 0 }, town: { sorts: {}, names: {}, n: 0, sum: 0, ev: 0 }, city: { sorts: {}, names: {}, n: 0, sum: 0, ev: 0 } }, cross = {}, coin = []; let fights = 0;
  for (const { W, deals } of DEALT) for (const id of W.lands[KINDS.indexOf(kind)].sites) { const d = deals[id], s = W.sites[id];
    if (s.kind === 'fight' || s.kind === 'elite' || s.kind === 'lord') { count(c[s.kind], F[d.foe].name); if (s.kind === 'fight') { fights++; if (d.term) count(c.term, DATA.terms.find(t => t.id === d.term).name); } }
    else if (s.kind === 'event') { count(c[s.sub], EV[d.event].name); if (d.foe) count(c.local, F[d.foe].name); }
    else if (s.kind === 'service') count(svc[s.sub] = svc[s.sub] || {}, d.title)
    else if (s.kind === 'town') { const t = town[s.sub]; t.n++; t.sum += d.services.length; for (const x of d.sorts) count(t.sorts, x); for (const x of d.shops) count(t.names, x.name); if (d.event) { t.ev++; count(c.townEvent, EV[d.event].name); } }
    else if (s.kind === 'cache') { count(c.cache, d.cache.what); if (d.cache.what === 'coin') coin.push(d.cache.coin); }
    else if (s.kind === 'crossing') { const x = cross[s.sub] = cross[s.sub] || { foes: {}, toll: [] }; count(x.foes, F[d.foe].name); if (d.toll) x.toll.push(d.toll.coin); } }
  const sum = o => Object.values(o).reduce((a, b) => a + b, 0), pct = (a, b) => Math.round(a / b * 100) + '%', range = l => l.length ? `${Math.min(...l)} to ${Math.max(...l)}` : 'none';
  console.log(`\n${P.name.toUpperCase()} (${kind}, family ${P.family}; on ${GROUNDS[kind].join(', ')}). Law: ${P.lawName}. ${P.lawShort}`);
  console.log(`  fights      ${share(c.fight)}`); console.log(`  conditions  on ${pct(sum(c.term), fights)} of fights: ${share(c.term, 6) || 'none'}`); console.log(`  elites      ${share(c.elite)}`); console.log(`  lord        ${share(c.lord)}`);
  console.log(`  doors       ${N(c.door).length} different: ${share(c.door, 9)}`); console.log(`  choices     ${N(c.choice).length} different: ${share(c.choice, 9)}`); console.log(`  event fights are against ${share(c.local)}`);
  for (const s of Land.SORTS) console.log(`  ${s.padEnd(11)} ${share(svc[s])}`);
  for (const z of SUBS.town) { const t = town[z]; console.log(`  ${z.padEnd(11)} ${(t.sum / t.n).toFixed(1)} services: ${N(t.sorts).sort((a, b) => t.sorts[b] - t.sorts[a]).map(x => `${x} ${pct(t.sorts[x], t.n)}`).join(', ')}. An event in ${pct(t.ev, t.n)}.`); console.log(`              as ${share(t.names, 8)}`); }
  console.log(`  town events ${N(c.townEvent).length} different: ${share(c.townEvent, 9)}`); console.log(`  caches      ${share(c.cache)}. Coin ${range(coin)}.`);
  console.log(`  crossings   ${SUBS.crossing.map(x => `${x}: ${cross[x].toll.length ? 'toll ' + range(cross[x].toll) + ' coin or ' : ''}${share(cross[x].foes)}`).join('\n              ')}`);
  const W = DEALT[0].W; console.log(`  summary     ${Land.summary(W, W.lands[KINDS.indexOf(kind)], DATA).text}`); }

console.log(`\n${n} checks passed${process.exitCode ? ', and some FAILED (see above)' : ''}`);
