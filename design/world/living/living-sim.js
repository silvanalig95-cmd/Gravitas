// Gravitas — a living land, tried on the real map. The trial behind design/world/living/LIVING.md. It reads the game and changes no file of it.
//
//   node design/world/living/living-sim.js walk [runs per character] [--jobs 4] [--walks file]
//        Plays whole runs with the game's own bot (play/game/sim.js, the bot 'plain', every starting character, on the baked continent) and
//        writes down where the character stood on each day, its coin, and the fights it had won. Slow: about 2 seconds a run.
//   node design/world/living/living-sim.js [--walks file] [--worlds 3] [--json file] [--tune '{"gap":20}']
//        Lays troubles over those runs, for several seeded worlds a run, and prints the figures the proposal uses.
//        Without recorded runs it records 6 a character first. The default file is gravitas-living-walks.json in the system's temp folder.
//   node design/world/living/living-sim.js fronts
//        Only the geography of the six wars: where each front lies and how far it is from the ten places where a run begins.
//
// What is modelled (the first build step of the proposal): a war between two rival realms, a plague that travels the roads from town to town,
// a failed harvest in two or three neighbouring lands, and a fair as the one good gathering. Each is a fixed chain of stages with a length in
// days, laid down whole on the day it begins, so that the game could show the next stage and its day. One trouble is already under way when a
// run begins. Troubles begin either anywhere on the continent or within reach of the traveller: the report gives both. A war may open on any
// way over the border of its two realms. News of each stage travels the roads and is told in villages, towns and cities, and by the people of
// inns, healers, smiths, traders and trainers that stand alone, for a while. A trouble is also seen from a few days of road off.
//
// A land "carries the mark" of a trouble while one of its stages stands in it (the proposal: the trouble's own people are met there, and it may set a
// term of the fight). A land is "at the worst stage" during a siege and during the flight of a famine (the proposal: one grade harder).
//
// What is left out, plainly:
//   - The traveller does not react. The bot was recorded in a world without troubles and walks the same way here: it does not avoid a front,
//     go to a fair, or flee a fever. So "stood inside" and "heard of" are what happens to a player who ignores the news, and a player who
//     reads it will stand inside fewer troubles, or more, as they choose.
//   - Nothing a traveller does changes a trouble: no contract kept, no siege relieved. Whether a town falls is decided by the seed.
//   - Sight is reckoned from the places where a stage happens, not from the border of a troubled land. In the game the way into a marked land would
//     show the mark before the step, as it shows the grade of a land today, so nobody would walk in unwarned. "Known before the step" is lower here.
//   - Troubles do not act on each other, except that a fair is called off when its town is shut or its land is troubled.
//   - A trouble shuts or empties towns and villages only. A healer or an inn that stands alone on the road is never touched.
//   - Fights are not played again: a land that is "troubled" would be a grade harder, and the run would end sooner or pay more. Not measured.
//   - The bot is plain and dies sooner than a person who has learned the game. Long runs are the long tail of its runs.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
const GAME = path.join(__dirname, '..', '..', '..', 'play', 'game');
const args = process.argv.slice(2), opt = k => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : null; };
const WALKS = path.resolve(opt('walks') || path.join(os.tmpdir(), 'gravitas-living-walks.json'));

// ======================================================================================================================= recording the runs
// One run of the game's bot. The steps are the simulator's own (Sim.runStep); only the bookkeeping is added.
function record(first, count, heroes) { const world = require(path.join(GAME, 'data', 'index.js')), R = require(path.join(GAME, 'run.js')), Sim = require(path.join(GAME, 'sim.js'));
  Sim.onMap(); const out = [];
  for (const hero of heroes || world.heroes || Object.keys(R.D.heroes)) for (let i = 0; i < count; i++) { const seed = first + i; let a = seed * 7919 + 1; const r = () => { a = (a * 1103515245 + 12345) & 0x7fffffff; return a / 0x7fffffff; };
    const S = R.newRun(seed, hero), tr = [[0, S.map.at, S.me.coin, 0]]; let at = S.map.at, day = S.map.day, coin = S.me.coin, earned = 0, camps = 0;
    for (let n = 0; n < 20000 && !S.over && S.map.day < 1200; n++) { try { Sim.runStep(S, r, 'plain'); } catch (e) { break; }
      if (S.me.coin > coin) earned += S.me.coin - coin; coin = S.me.coin;
      if (S.map.at !== at || S.map.day !== day) { if (S.map.at === at) camps += S.map.day - day; at = S.map.at; day = S.map.day; tr.push([day, at, coin, S.map.won || 0]); } }
    out.push({ hero, seed, start: S.map.start, days: S.map.day, moves: S.map.moves, won: S.map.won || 0, lords: S.map.lords || 0, dead: !!S.over, earned, camps, tr }); }
  return out; }
function walk(per, jobs, done) { const { spawn } = require('child_process'), parts = []; let left = 0; const got = [], chunk = Math.ceil(per / jobs);
  for (let j = 0; j < jobs; j++) { const n = Math.min(chunk, per - j * chunk); if (n <= 0) break; const f = path.join(os.tmpdir(), `gravitas-living-${process.pid}-${j}.json`); parts.push(f); left++;
    spawn(process.execPath, [__filename, 'walk-part', String(100 + j * chunk), String(n), f], { stdio: ['ignore', 'ignore', 'inherit'] }).on('exit', () => { got.push(...JSON.parse(fs.readFileSync(f, 'utf8'))); fs.unlinkSync(f);
      if (!--left) { got.sort((a, b) => a.hero < b.hero ? -1 : a.hero > b.hero ? 1 : a.seed - b.seed); fs.writeFileSync(WALKS, JSON.stringify(got)); console.log(`${got.length} runs written to ${WALKS}`); if (done) done(); } }); } }
if (args[0] === 'walk-part') { fs.writeFileSync(args[3], JSON.stringify(record(+args[1], +args[2]))); return; }
if (args[0] === 'walk') { walk(+(args.find((a, i) => i > 0 && /^\d+$/.test(a)) || 12), +(opt('jobs') || Math.max(1, Math.min(4, os.cpus().length))), null); return; }

// ======================================================================================================================= the continent
const World = require(path.join(GAME, 'world.js')), G = World.load(require(path.join(GAME, 'data', 'world-map.js')));
const SITES = G.sites, LANDS = G.lands, REALMS = G.realms, N = SITES.length;
const ADJ = SITES.map(() => []); for (const e of G.edges) { ADJ[e.a].push([e.b, e.days]); ADJ[e.b].push([e.a, e.days]); }
const TOWNS = SITES.filter(s => s.kind === 'town'), isTown = id => SITES[id].kind === 'town';
const short = r => r == null || r < 0 ? 'nobody' : REALMS[r].name.replace(/^the (Kingdom of |League of |Realm of |See of )?/, '');
const landName = l => LANDS[l].name;
// days of road from one site to every other (the quickest way, as the game's World.route counts it), kept once asked for
const DIST = new Map();
function daysFrom(src) { let d = DIST.get(src); if (d) return d; d = new Float32Array(N).fill(1e9); d[src] = 0; const heap = [[0, src]];
  const up = i => { while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const down = i => { for (;;) { let m = i; const l = 2 * i + 1, r = l + 1; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } };
  while (heap.length) { const [c, u] = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; down(0); } if (c > d[u]) continue;
    for (const [v, w] of ADJ[u]) if (c + w < d[v]) { d[v] = c + w; heap.push([c + w, v]); up(heap.length - 1); } }
  DIST.set(src, d); return d; }
// lands that touch, by the ways between their sites
const LAND_NEXT = LANDS.map(() => new Set()); for (const e of G.edges) { const a = SITES[e.a].land, b = SITES[e.b].land; if (a !== b && a >= 0 && b >= 0) { LAND_NEXT[a].add(b); LAND_NEXT[b].add(a); } }

// ======================================================================================================================= the numbers that were chosen
// Every number of the model. The proposal says why each stands as it does; --tune '{"gap":20}' tries others.
const TUNE = Object.assign({
  opening: 10,              // if more than 0: one trouble is already under way when the run begins. It began so many days before day 0, and the character sets out knowing of it
  first: 10,                // the day the first trouble of the run itself begins
  gap: 14, shrink: .95, least: 6,   // days from one beginning to the next: gap, then gap × shrink, and so on, never under `least`
  bag: ['plague', 'harvest', 'war', 'fair'],   // the kinds, dealt like cards: all four before any comes again
  near: [3, 10],            // an aimed trouble begins at least and at most so many days of road from where the traveller stands
  muster: 8, march: 6, siege: 12, falls: [.5, .35], after: 14,   // a war: days of each stage, the chance that the first and the second town fall, days the land stays troubled after the truce
  fever: 8, cordon: 10, spread: 7, second: 12, reach: 6, most: 6, empties: .35,   // a plague: a town has the fever, then is shut; it passes to the nearest town within `reach` days after `spread` days, a city or the first town to a second one after `second`; `most` towns; the chance that a village is left empty
  dearth: 14, hunger: 18, flight: 10, lands: 3, leaves: 1 / 3,   // a failed harvest: days of dear bread, of hunger (villages shut), of flight; how many lands; the share of villages left empty
  ahead: 16, lasts: 10,     // a fair: cried so many days ahead, open so many days
  pace: 2, village: 12, town: 24, city: 40, stale: 40,   // news: days of road it covers in a day; how far a village, a town and a city hear; how old news may be and still be told
  tellers: 'all',           // who tells news: 'towns' = villages, towns and cities; 'all' = also every inn, healer, smith, trader and trainer that stands alone on the road, as far as a village hears
  sight: 3,                 // if more than 0: a trouble is seen, and so known, from so many days of road off (smoke, a column on the road, a shut gate)
  fairNear: [2, 8],         // a fair may be aimed nearer than the other kinds: [least, most] days of road, or null for `near`
  fronts: 'all', frontReach: 8,   // 'all': a war may open on any way over the border; 'road': only on the road between the two chief seats
  again: 40,                // the same two realms, the same town or the same land are left alone for so many days after their trouble is over
  within: 6                 // "within reach": days of road to a place to rest or be treated
}, JSON.parse(opt('tune') || '{}'));

const rng = seed => { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

// ======================================================================================================================= the six wars: geography
// A war follows the quickest road from the attacker's chief seat to the defender's. The front is where that road leaves the attacker's realm.
// Its towns are the first two settlements of the defender on that road. Lands the road crosses on the way, whoever holds them, are troubled.
const PAIRS = []; for (const r of REALMS) for (const q of r.rivals || []) if (r.id < q) PAIRS.push([r.id, q]);
function warPlan(a, b) { const rt = World.route(G, REALMS[a].capital, REALMS[b].capital), S = rt.sites; let bi = S.findIndex(id => SITES[id].realm !== a); if (bi < 0) bi = 1;
  const marks = []; for (let i = bi; i < S.length && marks.length < 2; i++) if (SITES[S[i]].realm === b && isTown(S[i])) marks.push(i);
  if (!marks.length) { for (let i = bi; i < S.length && marks.length < 1; i++) if (SITES[S[i]].realm === b && SITES[S[i]].kind === 'lord') marks.push(i); }
  const lands = (i, j) => [...new Set(S.slice(Math.max(0, i), j + 1).map(id => SITES[id].land))];
  const edges = G.edges.filter(e => (SITES[e.a].realm === a && SITES[e.b].realm === b) || (SITES[e.a].realm === b && SITES[e.b].realm === a)).length;
  return { a, b, route: S, days: rt.days, border: S[bi], edges, towns: marks.map(i => S[i]), toFront: daysFrom(REALMS[a].capital)[S[marks[0]]], fromHome: daysFrom(REALMS[b].capital)[S[marks[0]]],
    hot: [lands(bi - 1, marks[0]), marks.length > 1 ? lands(marks[0], marks[1]) : []], third: [...new Set(S.slice(bi, marks[marks.length - 1]).map(id => SITES[id].realm).filter(r => r !== a && r !== b))] }; }
const ROADS = []; for (const [a, b] of PAIRS) { ROADS.push(warPlan(a, b)); ROADS.push(warPlan(b, a)); }
// Every way over a border can be a front. The host crosses there and goes for the defender's nearest settlement within `frontReach` days of road,
// and then for the next nearest. Ways that lead to the same first settlement are one front. The road between the chief seats is one of them.
function frontsOf(a, b) { const out = new Map();
  for (const e of G.edges) { let x = e.a, y = e.b; if (SITES[x].realm === b && SITES[y].realm === a) [x, y] = [y, x]; if (SITES[x].realm !== a || SITES[y].realm !== b) continue;
    const D = daysFrom(y), towns = TOWNS.filter(s => s.realm === b && D[s.id] <= TUNE.frontReach).sort((p, q) => D[p.id] - D[q.id] || p.id - q.id).slice(0, 2).map(s => s.id);
    if (!towns.length || (out.has(towns[0]) && out.get(towns[0]).reach <= D[towns[0]])) continue;
    const r1 = World.route(G, x, towns[0]).sites, r2 = towns.length > 1 ? World.route(G, towns[0], towns[1]).sites : [], lands = l => [...new Set(l.map(id => SITES[id].land))];
    out.set(towns[0], { a, b, border: y, reach: D[towns[0]], towns, hot: [lands(r1), lands(r2)], edges: 1, days: 0, toFront: daysFrom(REALMS[a].capital)[towns[0]], fromHome: daysFrom(REALMS[b].capital)[towns[0]], third: [] }); }
  return [...out.values()]; }
const ALLFRONTS = []; for (const [a, b] of PAIRS) { ALLFRONTS.push(...frontsOf(a, b)); ALLFRONTS.push(...frontsOf(b, a)); }
const WARS = TUNE.fronts === 'road' ? ROADS : ALLFRONTS;
function fronts() { const out = [];
  console.log('\n== The six wars: is there a front the roads can reach? ==');
  console.log('A war follows the quickest road between the two chief seats. "Ways over the border" are the ways that join a site of one realm to a site of the other.');
  for (const w of ROADS) { const t = w.towns.map(id => `${SITES[id].name} (${SITES[id].sub || 'seat'})`).join(', then ');
    const starts = G.starts.map(s => daysFrom(s)[w.towns[0]]), near = starts.filter(d => d <= 20).length;
    console.log(`  ${short(w.a).padEnd(13)} marches on ${short(w.b).padEnd(13)} ways over the border ${String(w.edges).padStart(2)} · the whole road ${String(w.days).padStart(2)} days · first town ${t} · ${Math.round(w.toFront)} days from the attacker's seat, ${Math.round(w.fromHome)} from the defender's`
      + ` · troubled lands: ${w.hot[0].concat(w.hot[1]).filter((x, i, l) => l.indexOf(x) === i).map(landName).join(', ')}${w.third.length ? ` · crosses ${w.third.map(short).join(', ')}` : ''} · within 20 days of ${near} of the 10 beginnings (nearest ${Math.round(Math.min(...starts))} days)`);
    out.push({ attacker: short(w.a), defender: short(w.b), borderWays: w.edges, roadDays: w.days, towns: w.towns.map(id => SITES[id].name), daysFromAttacker: Math.round(w.toFront), daysFromDefender: Math.round(w.fromHome), lands: w.hot[0].concat(w.hot[1]).map(landName), beginningsWithin20: near, nearestBeginning: Math.round(Math.min(...starts)) }); }
  const per = G.starts.map(s => { const d = ROADS.map(w => daysFrom(s)[w.towns[0]]); return Math.min(...d); });
  console.log(`  From each of the 10 beginnings, the nearest front of any of the six wars, on the road between the chief seats, is ${per.map(Math.round).sort((a, b) => a - b).join(', ')} days away.`);
  console.log(`\n  If a war may open on any way over the border (the host goes for the defender's nearest settlement within ${TUNE.frontReach} days of the crossing):`);
  const all = []; for (const [a, b] of PAIRS) { const f = frontsOf(a, b), g = frontsOf(b, a), names = l => l.map(w => SITES[w.towns[0]].name).join(', ');
    console.log(`  ${short(a)} and ${short(b)}: ${f.length + g.length} fronts · ${short(a)} can strike at ${names(f) || 'nothing'} · ${short(b)} can strike at ${names(g) || 'nothing'}`); all.push({ pair: [short(a), short(b)], fronts: f.length + g.length, first: names(f), second: names(g) }); }
  const per2 = G.starts.map(s => Math.min(...ALLFRONTS.map(w => daysFrom(s)[w.towns[0]])));
  console.log(`  From each of the 10 beginnings, the nearest of these ${ALLFRONTS.length} fronts is ${per2.map(Math.round).sort((a, b) => a - b).join(', ')} days away.`);
  out.any = all; out.nearestRoad = per.map(Math.round); out.nearestAny = per2.map(Math.round);
  return out; }
if (args[0] === 'fronts') { fronts(); return; }

// ======================================================================================================================= troubles
// A trouble, laid down whole on the day it begins:
//   { id, kind, name, born, end, seat (the site it is reckoned from), hot: [[land, from, to]] (lands that are troubled: a grade harder, its own people met),
//     shut: [[site, from, to]] (a settlement nobody enters), dear: [[site, from, to]] (open, at worse prices), lost: [[site, from]] (sacked or empty for the rest of the run),
//     events: [{ day, site, what }] (what a town can hear of), fair: { site, from, to } }
const settlements = land => LANDS[land].sites.filter(isTown);
// the chief place of a land: its city, else its first town, else its first village, else the seat of its lord
const chief = land => { const t = settlements(land).sort((a, b) => a - b); return t.length ? (t.find(id => SITES[id].sub === 'city') || t.find(id => SITES[id].sub === 'town') || t[0]) : LANDS[land].seat; };
const BREAD = LANDS.filter(l => l.realm >= 0 && settlements(l.id).filter(id => SITES[id].sub === 'village').length >= 2).map(l => l.id);
function makeWar(T, r, plan, day) { const t = TUNE, ev = [], hot = [], hard = [], shut = [], lost = [], cap = id => REALMS[id].capital; let d = day;
  ev.push({ day: d, site: cap(plan.a), what: 'muster' }, { day: d, site: cap(plan.b), what: 'muster' }); d += t.muster;
  let end = d; const from0 = d;
  for (let k = 0; k < plan.towns.length; k++) { const town = plan.towns[k]; d += t.march; ev.push({ day: d, site: town, what: 'siege' }); shut.push([town, d, d + t.siege]); for (const l of plan.hot[k]) hard.push([l, d, d + t.siege]); d += t.siege; const falls = isTown(town) && SITES[town].sub !== 'city' && r() < t.falls[k];   // a city is besieged and never sacked: the war ends at its wall
    ev.push({ day: d, site: town, what: falls ? 'sack' : 'relief' }); if (falls) lost.push([town, d]); end = d; for (const l of plan.hot[k]) hot.push([l, k ? d - t.siege - t.march : from0, 0]); if (!falls) break; }
  ev.push({ day: end, site: cap(plan.a), what: 'truce' }, { day: end, site: cap(plan.b), what: 'truce' }); for (const h of hot) h[2] = end + t.after;
  return Object.assign(T, { name: `${short(plan.a)} on ${short(plan.b)}`, seat: plan.towns[0], end: end + t.after, over: end, hot, hard, shut, lost, dear: [], events: ev, pair: [plan.a, plan.b] }); }
function makePlague(T, r, origin, day, free) { const t = TUNE, struck = new Map([[origin, day]]), jobs = [[day + t.spread, origin], [day + t.second, origin]];
  while (jobs.length && struck.size < t.most) { jobs.sort((x, y) => x[0] - y[0]); const [d, from] = jobs.shift(), D = daysFrom(from); let best = -1;
    for (const s of TOWNS) if (!struck.has(s.id) && !(free.get(s.id) > d) && D[s.id] <= t.reach && (best < 0 || D[s.id] < D[best] || (D[s.id] === D[best] && s.id < best))) best = s.id;
    if (best < 0) continue; struck.set(best, d); jobs.push([d + t.spread, best]); if (SITES[best].sub === 'city') jobs.push([d + t.second, best]); }
  const ev = [], hot = [], shut = [], dear = [], lost = []; let end = day;
  for (const [s, d] of struck) { ev.push({ day: d, site: s, what: 'fever' }, { day: d + t.fever, site: s, what: 'cordon' }, { day: d + t.fever + t.cordon, site: s, what: 'passed' }); dear.push([s, d, d + t.fever]); shut.push([s, d + t.fever, d + t.fever + t.cordon]);
    hot.push([SITES[s].land, d, d + t.fever + t.cordon]); if (SITES[s].sub === 'village' && r() < t.empties) lost.push([s, d + t.fever + t.cordon]); end = Math.max(end, d + t.fever + t.cordon); free.set(s, d + t.fever + t.cordon + t.again); }
  return Object.assign(T, { name: `the fever of ${SITES[origin].name}`, seat: origin, end, over: end, hot, hard: [], shut, dear, lost, events: ev, towns: [...struck.keys()] }); }
function makeHarvest(T, r, land, day, free) { const t = TUNE, lands = [land]; for (const n of [...LAND_NEXT[land]].sort((a, b) => a - b)) if (lands.length < t.lands && LANDS[n].realm === LANDS[land].realm && BREAD.includes(n) && !(free.get(n) > day)) lands.push(n);
  const ev = [], hot = [], shut = [], dear = [], lost = [], c = chief(land), d1 = day + t.dearth, d2 = d1 + t.hunger, d3 = d2 + t.flight;
  ev.push({ day, site: c, what: 'failed' }, { day: d1, site: c, what: 'hunger' }, { day: d2, site: c, what: 'flight' }, { day: d3, site: c, what: 'over' });
  for (const l of lands) { free.set(l, d3 + t.again); hot.push([l, d1, d3]); for (const s of settlements(l)) { dear.push([s, day, d1]); if (SITES[s].sub === 'village') { shut.push([s, d1, d2]); if (r() < t.leaves) lost.push([s, d2]); } else dear.push([s, d1, d3]); } }
  return Object.assign(T, { name: `the failed harvest of ${landName(land)}`, seat: c, end: d3, over: d3, hot, hard: lands.map(l => [l, d2, d3]), shut, dear, lost, events: ev, lands }); }
function makeFair(T, r, site, day) { const t = TUNE; return Object.assign(T, { name: `the fair of ${SITES[site].name}`, seat: site, end: day + t.ahead + t.lasts, over: day + t.ahead + t.lasts, hot: [], hard: [], shut: [], dear: [], lost: [], events: [{ day, site, what: 'cried' }, { day: day + t.ahead, site, what: 'opens' }], fair: { site, from: day + t.ahead, to: day + t.ahead + t.lasts } }); }

// The troubles of one world, for a traveller whose place on each day is known. mode: 'even' (anywhere on the continent) or 'aimed' (within reach of the traveller).
function troubles(seed, until, whereOn, mode) { const r = rng(seed), list = [], t = TUNE, struck = new Map(), usedLands = new Map(), wars = new Map(), fairs = new Map(), home = SITES[whereOn(0)].land; let day = t.first, gap = t.gap, bag = [], k = 0;
  const busy = (m, key, d) => m.get(key) > d, hotNow = (l, d) => list.some(T => T.hot.some(h => h[0] === l && h[1] <= d + t.ahead && d < h[2]));
  const pickFrom = (cands, pos, range) => { if (!cands.length) return null; if (mode !== 'aimed') return cands[Math.floor(r() * cands.length)]; const N = range || t.near, D = daysFrom(pos), near = cands.filter(c => D[c.seat] >= N[0] && D[c.seat] <= N[1]);
    if (near.length) return near[Math.floor(r() * near.length)]; let best = null; for (const c of cands) if (D[c.seat] >= N[0] && (!best || D[c.seat] < D[best.seat])) best = c; return best || cands[Math.floor(r() * cands.length)]; };
  const lostNow = d => { const s = new Set(); for (const T of list) for (const [x, from] of T.lost) if (from <= d) s.add(x); return s; };
  const fill = () => { bag = t.bag.slice(); for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } };
  // the trouble that is already under way on day 0: never a fair, and taken out of the first hand of kinds
  let open = t.opening > 0; if (open) { fill(); const i = bag.findIndex(x => x !== 'fair'); bag.push(bag.splice(i, 1)[0]); day = -t.opening; }
  while (day <= until) { if (!bag.length) fill();
    const kind = bag.pop(), pos = whereOn(day), T = { id: k++, kind, born: day, opening: open }, gone = lostNow(day); let c = null;
    // the trouble that is under way on day 0 spares the land in which the run begins: nobody sets out a grade harder
    const spare = open ? home : -1, pair = w => Math.min(w.a, w.b) + ':' + Math.max(w.a, w.b);
    if (kind === 'war') { c = pickFrom(WARS.filter(w => !busy(wars, pair(w), day) && !gone.has(w.towns[0]) && !w.hot[0].concat(w.hot[1]).includes(spare)).map(w => ({ seat: w.towns[0], w })), pos); if (c) { makeWar(T, r, c.w, day); wars.set(pair(c.w), T.end + t.again); } }
    else if (kind === 'plague') { c = pickFrom(TOWNS.filter(s => s.sub !== 'village' && !busy(struck, s.id, day) && !gone.has(s.id) && s.land !== spare).map(s => ({ seat: s.id })), pos); if (c) makePlague(T, r, c.seat, day, struck); }
    else if (kind === 'harvest') { c = pickFrom(BREAD.filter(l => !busy(usedLands, l, day) && l !== spare && !LAND_NEXT[l].has(spare)).map(l => ({ seat: chief(l), l })), pos); if (c) makeHarvest(T, r, c.l, day, usedLands); }
    else { c = pickFrom(TOWNS.filter(s => s.sub !== 'village' && !busy(fairs, s.id, day) && !gone.has(s.id) && !hotNow(s.land, day)).map(s => ({ seat: s.id })), pos, t.fairNear); if (c) { fairs.set(c.seat, day + t.ahead + t.lasts + t.again); makeFair(T, r, c.seat, day); } }
    if (c) list.push(T); if (open) { open = false; day = t.first; continue; } day += Math.max(t.least, Math.round(gap)); gap *= t.shrink; }
  return list; }
const inIv = (L, key, d) => { for (const x of L) if (x[0] === key && x[1] <= d && d < x[2]) return true; return false; };
function stateOf(list) { const shut = new Map(), lost = new Map(), hot = new Map(), hard = new Map(), dear = new Map(), add = (m, k, v) => { let l = m.get(k); if (!l) m.set(k, l = []); l.push(v); };
  for (const T of list) { for (const [s, a, b] of T.shut) add(shut, s, [a, b, T.id]); for (const [s, a] of T.lost) if (!lost.has(s) || lost.get(s) > a) lost.set(s, a); for (const [l, a, b] of T.hot) add(hot, l, [a, b, T.id]); for (const [l, a, b] of T.hard) add(hard, l, [a, b, T.id]); for (const [s, a, b] of T.dear) add(dear, s, [a, b, T.id]); }
  const has = (m, k, d) => { const l = m.get(k); if (l) for (const x of l) if (x[0] <= d && d < x[1]) return true; return false; };
  return { shutAt: (s, d) => has(shut, s, d), lostAt: (s, d) => lost.has(s) && lost.get(s) <= d, hotAt: (l, d) => has(hot, l, d), hardAt: (l, d) => has(hard, l, d), dearAt: (s, d) => has(dear, s, d), hot, shut, lost,
    closed: (s, d) => (lost.has(s) && lost.get(s) <= d) || has(shut, s, d) }; }

// ======================================================================================================================= the measuring
const HEAR = { village: () => TUNE.village, town: () => TUNE.town, city: () => TUNE.city };
const q = (l, p) => { if (!l.length) return NaN; const s = l.slice().sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; }, mean = l => l.length ? l.reduce((a, b) => a + b, 0) / l.length : NaN;
const f1 = x => isNaN(x) ? '  –' : x.toFixed(1), pct = x => isNaN(x) ? '  –' : Math.round(x * 100) + '%';
// places to rest or be treated in a run's world: every settlement, and the inns and healers that stand alone
const DEALT = new Map(); function dealOf(run) { const key = run.seed + ':' + run.start; let o = DEALT.get(key); if (!o) { const W = World.deal(G, run.seed, run.start != null ? { start: run.start } : {});
    o = { rests: W.sites.filter(s => s.kind === 'town' || (s.kind === 'service' && (s.sub === 'rest' || s.sub === 'healer'))).map(s => s.id), service: new Set(W.sites.filter(s => s.kind === 'service').map(s => s.id)) }; DEALT.set(key, o); } return o; }
const restsOf = run => dealOf(run).rests;

// One run in one world: what the traveller hears, stands inside, finds shut, and has within reach.
function measure(run, list) { const st = stateOf(list), tr = run.tr, heard = new Map(), seen = new Map(), inside = new Map(), came = new Map(), ages = [], shutArrivals = [], rests = restsOf(run), service = dealOf(run).service, told = [], reach = { base: [], now: [], near0: [], near1: [], steps: 0, bare0: 0, bare1: 0, days: [] };
  // what a place that tells news knows on a day: the freshest stage of each trouble that has reached it
  const tell = (s, d, far) => { for (const T of list) { if (T.born > d) continue; let fresh = -1e9; for (const e of T.events) { if (e.day > d || d - e.day > TUNE.stale) continue; const dist = daysFrom(e.site)[s]; if (dist <= far && e.day + dist / TUNE.pace <= d && e.day > fresh) fresh = e.day; }
      if (fresh > -1e9 && !heard.has(T.id)) { heard.set(T.id, d); ages.push(d - fresh); } } };
  // the character sets out knowing what is under way in its own country
  if (TUNE.opening > 0) for (const T of list) if (T.opening) heard.set(T.id, 0);
  for (let i = 0; i < tr.length; i++) { const [d, s] = tr[i], until = i + 1 < tr.length ? tr[i + 1][0] : run.days, site = SITES[s], land = site.land;
    // standing in a troubled land
    const H = st.hot.get(land); if (H) for (const [a, b, id] of H) if (a <= until && d < b && !inside.has(id)) { inside.set(id, Math.max(d, a)); came.set(id, a > d || (i > 0 && SITES[tr[i - 1][1]].land === land)); }
    // a settlement: what it tells, and whether its gate is open
    if (site.kind === 'town' && (i === 0 || tr[i - 1][1] !== s)) { if (st.closed(s, d)) shutArrivals.push(d); if (!st.lostAt(s, d)) { told.push(d); tell(s, d, HEAR[site.sub]()); } }
    else if (TUNE.tellers === 'all' && service.has(s) && (i === 0 || tr[i - 1][1] !== s)) { told.push(d); tell(s, d, TUNE.village); }
    // what is seen from where the character stands
    if (TUNE.sight > 0) { const Ds = daysFrom(s); for (const T of list) { if (seen.has(T.id) || T.born > until || T.end <= d) continue; for (const e of T.events) if (e.day <= until && Ds[e.site] <= TUNE.sight) { seen.set(T.id, Math.max(d, e.day)); break; } } }
    // places to rest within reach, with every gate open and as the troubles leave them
    const D = daysFrom(s); let base = 0, now = 0, n0 = 1e9, n1 = 1e9; for (const p of rests) { const x = D[p]; if (x < n0) n0 = x; if (x <= TUNE.within) base++; if (SITES[p].kind === 'town' && st.closed(p, d)) continue; if (x < n1) n1 = x; if (x <= TUNE.within) now++; }
    reach.steps++; reach.base.push(base); reach.now.push(now); reach.near0.push(n0); reach.near1.push(n1); if (!base) reach.bare0++; if (!now) reach.bare1++; reach.days.push(d); }
  // fairs: heard of in time to walk there, and stood in while it was open
  const fairs = []; for (const T of list) if (T.fair) { const F = T.fair, off = st.closed(F.site, F.from) || st.hotAt(SITES[F.site].land, F.from), h = heard.get(T.id); let could = false, been = false;
      if (h != null) { let at = tr[0][1]; for (const x of tr) { if (x[0] > h) break; at = x[1]; } could = h + daysFrom(at)[F.site] < F.to; }
      for (const x of tr) if (x[1] === F.site && x[0] >= F.from && x[0] < F.to) been = true; fairs.push({ born: T.born, off, heard: h, could, been }); }
  // known: heard of or seen, whichever came first
  const known = new Map(heard); for (const [id, d] of seen) if (!known.has(id) || known.get(id) > d) known.set(id, d);
  let hotDays = 0, hardDays = 0; for (let i = 0; i < tr.length; i++) { const [d, s] = tr[i], until = i + 1 < tr.length ? tr[i + 1][0] : run.days; if (st.hotAt(SITES[s].land, d)) hotDays += until - d; if (st.hardAt(SITES[s].land, d)) hardDays += until - d; }
  return { heard, seen, known, inside, came, ages, shutArrivals, reach, fairs, st, told, hotDays, hardDays }; }

function report() { const runs = JSON.parse(fs.readFileSync(WALKS, 'utf8')), K = +(opt('worlds') || 3), J = { tune: TUNE }; const say = s => console.log(s);
  // ---- 1. how long a run lasts ----
  say(`== 1. How long a run lasts (the game's bot 'plain', ${runs.length} runs, ${new Set(runs.map(r => r.hero)).size} characters) ==`);
  const days = runs.map(r => r.days), moves = runs.map(r => r.moves), won = runs.map(r => r.won);
  say(`  days:  a quarter end by day ${q(days, .25)}, half by day ${q(days, .5)}, three quarters by day ${q(days, .75)}, nine in ten by day ${q(days, .9)}; mean ${f1(mean(days))}, longest ${Math.max(...days)}`);
  say(`  moves: ${q(moves, .25)} / ${q(moves, .5)} / ${q(moves, .75)} / ${q(moves, .9)} (quartiles and the ninth tenth); fights won: ${q(won, .25)} / ${q(won, .5)} / ${q(won, .75)} / ${q(won, .9)}`);
  const perDay = runs.filter(r => r.days >= 20), cpd = perDay.map(r => r.earned / r.days), camp = perDay.map(r => r.camps / r.days), fpd = perDay.map(r => r.won / r.days), mpd = perDay.map(r => r.moves / r.days);
  say(`  in runs of 20 days or more: ${f1(mean(mpd) * 10)} moves, ${f1(mean(fpd) * 10)} fights won and ${f1(mean(camp) * 10)} nights in camp in every 10 days; ${f1(mean(cpd))} coin earned a day (${f1(mean(perDay.map(r => r.earned / Math.max(1, r.won))))} for each fight won)`);
  const lands = runs.map(r => new Set(r.tr.map(x => SITES[x[1]].land)).size), realms = runs.map(r => new Set(r.tr.map(x => SITES[x[1]].realm)).size), towns = runs.map(r => new Set(r.tr.filter(x => isTown(x[1])).map(x => x[1])).size), far = runs.map(r => { const D = daysFrom(r.tr[0][1]); let m = 0; for (const x of r.tr) if (D[x[1]] > m) m = D[x[1]]; return m; });
  say(`  a run stands in ${q(lands, .5)} lands (three quarters: ${q(lands, .75)}, nine in ten: ${q(lands, .9)}) of ${q(realms, .5)} realms (${q(realms, .9)}), enters ${q(towns, .5)} settlements (${q(towns, .9)}), and gets ${Math.round(q(far, .5))} days of road from where it began (${Math.round(q(far, .9))})`);
  const byHero = {}; for (const r of runs) (byHero[r.hero] = byHero[r.hero] || []).push(r.days);
  say('  by character, days (median, ninth tenth): ' + Object.entries(byHero).map(([h, l]) => `${h} ${q(l, .5)}, ${q(l, .9)}`).join(' · '));
  J.runs = { n: runs.length, days: { q25: q(days, .25), q50: q(days, .5), q75: q(days, .75), q90: q(days, .9), mean: mean(days) }, moves: { q50: q(moves, .5), q90: q(moves, .9) }, won: { q50: q(won, .5), q90: q(won, .9) }, coinADay: mean(cpd), coinAFight: mean(perDay.map(r => r.earned / Math.max(1, r.won))), lands: { q50: q(lands, .5), q90: q(lands, .9) }, far: { q50: q(far, .5), q90: q(far, .9) } };

  // ---- 2 to 4: troubles over the runs ----
  const HOR = [30, 60, 100, 150, 250, 400];
  J.modes = {};
  for (const mode of ['even', 'aimed']) { const rows = HOR.map(() => ({ n: 0, began: [], heard: [], known: [], inside: [], warned: [], lostAll: [], lostNear: [], shutArr: [], running: [] })), whole = { n: 0, any: 0, anyIn: 0, firstHeard: [], firstIn: [], told: [], gapTold: [], hot: [], hard: [], walked: 0, walkedKnown: 0, cameTo: 0, cameKnown: 0 }, ages = [], warn = [], R0 = { base: [], now: [], near0: [], near1: [], steps: 0, bare0: 0, bare1: 0, thin0: 0, thin1: 0 }, fair = { n: 0, off: 0, heard: 0, could: 0, been: 0 }, kinds = {}, lens = { war: [], plague: [], harvest: [], fair: [] };
    const late = { steps: 0, bare0: 0, bare1: 0, thin0: 0, thin1: 0, base: [], now: [], near1: [], near0: [] };
    for (const run of runs) for (let k = 0; k < K; k++) { const whereOn = d => { let at = run.tr[0][1]; for (const x of run.tr) { if (x[0] > d) break; at = x[1]; } return at; };
        const list = troubles(run.seed * 1000 + k * 77 + run.hero.length * 13 + (mode === 'aimed' ? 5 : 0), run.days, whereOn, mode), m = measure(run, list);
        for (const T of list) { lens[T.kind].push(T.over - T.born); const o = kinds[T.kind] = kinds[T.kind] || { n: 0, heard: 0, inside: 0 }; o.n++; if (m.known.has(T.id)) o.heard++; if (m.inside.has(T.id)) o.inside++; }
        // the whole run: does it meet the system at all, and when
        whole.n++; const opened = new Set(list.filter(T => T.opening).map(T => T.id)), later = [...m.known].filter(([id]) => !opened.has(id)).map(x => x[1]); if (m.known.size) whole.any++; if (m.inside.size) { whole.anyIn++; whole.firstIn.push(Math.min(...m.inside.values())); } if (later.length) whole.firstHeard.push(Math.min(...later));
        whole.told.push(m.told.length); for (let i = 1; i < m.told.length; i++) whole.gapTold.push(m.told[i] - m.told[i - 1]); if (run.days >= 20) { whole.hot.push(m.hotDays / run.days); whole.hard.push(m.hardDays / run.days); }
        for (const [id, d] of m.inside) { const knew = m.known.has(id) && m.known.get(id) < d; if (m.came.get(id)) { whole.cameTo++; if (knew) whole.cameKnown++; } else { whole.walked++; if (knew) whole.walkedKnown++; } }
        HOR.forEach((H, i) => { if (run.days < H) return; const row = rows[i]; row.n++; const began = list.filter(T => T.born <= H);
          row.began.push(began.length); row.running.push(list.filter(T => T.born <= H && T.end > H).length); row.heard.push(began.filter(T => m.heard.has(T.id) && m.heard.get(T.id) <= H).length); row.known.push(began.filter(T => m.known.has(T.id) && m.known.get(T.id) <= H).length);
          const ins = began.filter(T => m.inside.has(T.id) && m.inside.get(T.id) <= H); row.inside.push(ins.length); row.warned.push(ins.filter(T => m.known.has(T.id) && m.known.get(T.id) < m.inside.get(T.id)).length);
          let all = 0, near = 0; for (const T of list) for (const [s, from] of T.lost) if (from <= H) { all++; if (daysFrom(whereOn(from))[s] <= 10) near++; } row.lostAll.push(all); row.lostNear.push(near); row.shutArr.push(m.shutArrivals.filter(d => d <= H).length); });
        ages.push(...m.ages); for (const [id, d] of m.inside) if (m.known.has(id) && m.known.get(id) < d) warn.push(d - m.known.get(id));
        const Q = m.reach; R0.steps += Q.steps; R0.bare0 += Q.bare0; R0.bare1 += Q.bare1; for (let i = 0; i < Q.base.length; i++) { R0.base.push(Q.base[i]); R0.now.push(Q.now[i]); R0.near0.push(Q.near0[i]); R0.near1.push(Q.near1[i]); if (Q.base[i] <= 1) R0.thin0++; if (Q.now[i] <= 1) R0.thin1++;
          if (Q.days[i] >= 100) { late.steps++; late.base.push(Q.base[i]); late.now.push(Q.now[i]); late.near0.push(Q.near0[i]); late.near1.push(Q.near1[i]); if (!Q.base[i]) late.bare0++; if (!Q.now[i]) late.bare1++; if (Q.base[i] <= 1) late.thin0++; if (Q.now[i] <= 1) late.thin1++; } }
        for (const F of m.fairs) { if (F.born > run.days - TUNE.ahead) continue; fair.n++; if (F.off) fair.off++; if (F.heard != null) fair.heard++; if (F.could && !F.off) fair.could++; if (F.been && !F.off) fair.been++; } }
    say(`\n== 2. Troubles a traveller hears of and stands inside, by length of run — troubles begin ${mode === 'even' ? 'ANYWHERE on the continent' : `WITHIN REACH (${TUNE.near[0]} to ${TUNE.near[1]} days of road from the traveller)`} (${K} worlds a run) ==`);
    say('  a run of at least   runs   begun  running  heard of  known (heard or seen)  stood inside  of those, known first  settlements lost (all, within 10 days)  shut gates met');
    HOR.forEach((H, i) => { const r = rows[i]; if (!r.n) return; say(`  ${String(H).padStart(4)} days        ${String(r.n).padStart(5)}   ${f1(mean(r.began)).padStart(5)}   ${f1(mean(r.running)).padStart(5)}    ${f1(mean(r.heard)).padStart(5)}          ${f1(mean(r.known)).padStart(5)}              ${f1(mean(r.inside)).padStart(5)}           ${pct(mean(r.warned) / Math.max(1e-9, mean(r.inside))).padStart(5)}                 ${f1(mean(r.lostAll)).padStart(5)}  ${f1(mean(r.lostNear)).padStart(5)}                 ${f1(mean(r.shutArr)).padStart(5)}`); });
    say(`  of all runs, short ones too: ${pct(whole.any / whole.n)} come to know of a trouble, ${pct(whole.anyIn / whole.n)} stand inside one; the first news after setting out comes on day ${q(whole.firstHeard, .5)} (half; three quarters by day ${q(whole.firstHeard, .75)}); a run first stands inside one on day ${q(whole.firstIn, .5)} (half)`);
    say(`  a run is told news in ${q(whole.told, .5)} places (nine in ten: ${q(whole.told, .9)}), ${q(whole.gapTold, .5)} days apart (half; three quarters ${q(whole.gapTold, .75)}); in a run of 20 days or more, ${pct(q(whole.hot, .5))} of its days are spent in a land that carries the mark of a trouble (half; three quarters ${pct(q(whole.hot, .75))}), and ${pct(mean(whole.hard))} on average in a land at the worst stage of a war or a famine (three quarters of runs: ${pct(q(whole.hard, .75))} or less)`);
    say(`  of the troubles stood inside, ${pct(whole.walked / Math.max(1, whole.walked + whole.cameTo))} were walked into, and ${pct(whole.walkedKnown / Math.max(1, whole.walked))} of those were known before the step; the rest came to the land where the traveller already stood, and ${pct(whole.cameKnown / Math.max(1, whole.cameTo))} of those were known before they came`);
    say('  by kind (all runs, whole length): ' + Object.entries(kinds).map(([k, o]) => `${k}: ${o.n} begun, ${pct(o.heard / o.n)} known, ${pct(o.inside / o.n)} stood inside, ${Math.round(mean(lens[k]))} days long`).join(' · '));
    say(`\n== 3. How old news is when it is heard (${mode}) ==`);
    say(`  ${ages.length} first hearings: half are ${q(ages, .5)} days old or less, three quarters ${q(ages, .75)}, nine in ten ${q(ages, .9)}. Where a traveller was warned before walking in, the warning came ${q(warn, .5)} days ahead (a quarter: ${q(warn, .25)} or less; three quarters: ${q(warn, .75)} or less).`);
    say(`\n== 4. Places to rest or be treated within ${TUNE.within} days of road (settlements, and inns and healers that stand alone) (${mode}) ==`);
    say(`  with every gate open: ${f1(mean(R0.base))} within reach on average; none on ${pct(R0.bare0 / R0.steps)} of the days, 1 or none on ${pct(R0.thin0 / R0.steps)}; the nearest is ${f1(mean(R0.near0))} days off (nine in ten: ${f1(q(R0.near0, .9))})`);
    say(`  with the troubles:    ${f1(mean(R0.now))} within reach on average; none on ${pct(R0.bare1 / R0.steps)} of the days, 1 or none on ${pct(R0.thin1 / R0.steps)}; the nearest is ${f1(mean(R0.near1))} days off (nine in ten: ${f1(q(R0.near1, .9))})`);
    if (late.steps) say(`  after day 100 only:   ${f1(mean(late.base))} → ${f1(mean(late.now))} within reach; none on ${pct(late.bare0 / late.steps)} → ${pct(late.bare1 / late.steps)} of the days; 1 or none on ${pct(late.thin0 / late.steps)} → ${pct(late.thin1 / late.steps)}; the nearest ${f1(mean(late.near0))} → ${f1(mean(late.near1))} days off (nine in ten: ${f1(q(late.near0, .9))} → ${f1(q(late.near1, .9))})`);
    say(`  fairs cried at least ${TUNE.ahead} days before the run ended: ${fair.n}; called off ${pct(fair.off / fair.n)}; heard of ${pct(fair.heard / fair.n)}; heard of in time to walk there ${pct(fair.could / fair.n)}; the bot, which does not listen, stood in ${pct(fair.been / fair.n)}`);
    J.modes[mode] = { whole: { runs: whole.n, know: whole.any / whole.n, inside: whole.anyIn / whole.n, firstNews: q(whole.firstHeard, .5), firstInside: q(whole.firstIn, .5), toldPlaces: q(whole.told, .5), toldGap: q(whole.gapTold, .5), hotShare: q(whole.hot, .5), hardShare: mean(whole.hard), walkedIn: whole.walked / Math.max(1, whole.walked + whole.cameTo), walkedKnown: whole.walkedKnown / Math.max(1, whole.walked), cameKnown: whole.cameKnown / Math.max(1, whole.cameTo) },
      horizons: HOR.map((H, i) => ({ days: H, runs: rows[i].n, begun: mean(rows[i].began), running: mean(rows[i].running), heard: mean(rows[i].heard), known: mean(rows[i].known), inside: mean(rows[i].inside), warnedShare: mean(rows[i].warned) / Math.max(1e-9, mean(rows[i].inside)), lost: mean(rows[i].lostAll), lostNear: mean(rows[i].lostNear), shutGates: mean(rows[i].shutArr) })).filter(r => r.runs),
      kinds, lengths: Object.fromEntries(Object.entries(lens).map(([k, l]) => [k, mean(l)])), newsAge: { q50: q(ages, .5), q75: q(ages, .75), q90: q(ages, .9) }, warning: { q25: q(warn, .25), q50: q(warn, .5), q75: q(warn, .75) },
      rest: { open: { mean: mean(R0.base), none: R0.bare0 / R0.steps, thin: R0.thin0 / R0.steps, nearest: mean(R0.near0), nearest90: q(R0.near0, .9) }, troubled: { mean: mean(R0.now), none: R0.bare1 / R0.steps, thin: R0.thin1 / R0.steps, nearest: mean(R0.near1), nearest90: q(R0.near1, .9) },
        late: late.steps ? { open: mean(late.base), troubled: mean(late.now), none: [late.bare0 / late.steps, late.bare1 / late.steps], nearest90: [q(late.near0, .9), q(late.near1, .9)] } : null }, fairs: fair }; }

  // ---- 5. the fronts ----
  const F = fronts(); J.fronts = { road: F.slice(), any: F.any, nearestRoad: F.nearestRoad, nearestAny: F.nearestAny };

  // ---- 6. a holding ----
  say('\n== 6. Does a holding pay back? ==');
  say('  Bought in the first town or city the run enters with the price in its purse (the bot also spends on other things, so this is late rather than early).');
  say('  It pays a rent for every 10 days, and keeps at most 3 rents waiting. "In its realm": collected in any settlement of the realm it stands in. "Anywhere": in any settlement.');
  say('  "By fights": the rent is paid for every 3 fights won, at once, wherever you are. With troubles (aimed): no rent while its town is shut, and none after it is lost.');
  const BANDS = [[0, 60, 'under 60 days'], [60, 120, '60 to 120'], [120, 240, '120 to 240'], [240, 1e9, '240 and more']];
  J.holding = [];
  for (const [price, rent] of [[60, 10], [60, 15], [60, 20], [90, 15], [40, 10]]) { say(`  price ${price} coin, rent ${rent} coin (pays for itself in ${Math.ceil(price / rent) * 10} days at the soonest):`);
    for (const [lo, hi, label] of BANDS) { const L = runs.filter(r => r.days >= lo && r.days < hi); if (!L.length) continue; const res = { realm: [], any: [], fights: [], troubled: [] }; let bought = 0, buyDay = [], lostN = 0, n = 0;
      for (const run of L) for (let k = 0; k < K; k++) { n++; const tr = run.tr; let bi = -1; for (let i = 1; i < tr.length; i++) { const s = SITES[tr[i][1]]; if (s.kind === 'town' && s.sub !== 'village' && tr[i][2] >= price) { bi = i; break; } }
          if (bi < 0) continue; bought++; const [d0, home, , won0] = tr[bi], realm = SITES[home].realm; buyDay.push(d0);
          const whereOn = d => { let at = tr[0][1]; for (const x of tr) { if (x[0] > d) break; at = x[1]; } return at; }, st = stateOf(troubles(run.seed * 1000 + k * 77 + run.hero.length * 13 + 5, run.days, whereOn, 'aimed'));
          // `last`: the day up to which the rents are settled. At a settlement that counts, every whole 10 days since then is a rent, 3 at most are kept.
          const collect = (anywhere, troubled) => { let got = 0, last = d0; for (let i = bi + 1; i < tr.length; i++) { const [d, s] = tr[i], S = SITES[s]; if (S.kind !== 'town' || (!anywhere && S.realm !== realm)) continue; if (troubled && st.closed(s, d)) continue;
              const due = Math.floor((d - last) / 10); if (due <= 0) continue; let terms = 0; for (let j = 1; j <= due; j++) if (!(troubled && st.closed(home, last + j * 10))) terms++; got += Math.min(3, terms) * rent; last += due * 10; } return got; };
          res.realm.push(collect(false, false)); res.any.push(collect(true, false)); res.troubled.push(collect(false, true)); res.fights.push(Math.floor((run.won - won0) / 3) * rent); if (st.lostAt(home, run.days)) lostN++; }
      const line = (l) => `${pct(l.filter(x => x >= price).length / Math.max(1, l.length))} paid back, ${f1(mean(l))} coin on average`;
      say(`    runs of ${label.padEnd(14)} ${String(L.length).padStart(4)} runs · bought in ${pct(bought / n)}${bought ? `, on day ${q(buyDay, .5)} (half)` : ''} · in its realm: ${line(res.realm)} · anywhere: ${line(res.any)} · by fights: ${line(res.fights)} · in its realm, with troubles: ${line(res.troubled)}, lost in ${pct(lostN / Math.max(1, bought))}`);
      J.holding.push({ price, rent, band: label, runs: L.length, bought: bought / n, buyDay: q(buyDay, .5), realm: [res.realm.filter(x => x >= price).length / Math.max(1, bought), mean(res.realm)], any: [res.any.filter(x => x >= price).length / Math.max(1, bought), mean(res.any)], fights: [res.fights.filter(x => x >= price).length / Math.max(1, bought), mean(res.fights)], troubled: [res.troubled.filter(x => x >= price).length / Math.max(1, bought), mean(res.troubled)], lost: lostN / Math.max(1, bought) }); } }
  say('\nThe numbers of the model: ' + JSON.stringify(TUNE));
  if (opt('json')) fs.writeFileSync(path.resolve(opt('json')), JSON.stringify(J, null, 1)); }

if (!fs.existsSync(WALKS)) { console.log(`No recorded runs at ${WALKS}: recording 6 for each character first.`); walk(6, Math.max(1, Math.min(4, os.cpus().length)), report); } else report();
