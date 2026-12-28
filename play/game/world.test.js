// Checks of the continent: node play/game/world.test.js
// One check for each rule that MAP.md gives the generator, over forty continents (SEEDS=8 node play/game/world.test.js for a quick look),
// then the baked map of the game: that the file is what the generator makes today, that every run dealt on it keeps the balance, and that
// the dealer of contents (land.js) can deal every site of it. At the end a table of numbers for a person to read.
'use strict';
const assert = require('assert'), fs = require('fs'), path = require('path'), World = require('./world.js'), { DATA } = require('./data/game.js'); World.use(DATA.places);
const COUNT = Number(process.env.SEEDS) || 40, SEEDS = Array.from({ length: COUNT }, (_, i) => i % 2 ? (i + 1) * 7919 : i / 2 + 1), RUNS = Number(process.env.RUNS) || 300;
const B = {}; World.BIOMES.forEach((b, i) => { B[b] = i; });
const KINDS = Object.keys(DATA.places), SMALL = ['catacomb', 'mine', 'ferry', 'fallen-hall'], LARGE = ['market-town', 'pilgrim-road', 'old-road', 'heath', 'garrison', 'battlefield'], MILD = ['heath', 'pilgrim-road', 'old-road', 'market-town'];
const SUBS = { town: ['village', 'town', 'city'], crossing: ['bridge', 'ferry', 'pass', 'ford'], service: ['healer', 'rest', 'smith', 'trader', 'trainer', 'shrine'], event: ['door', 'choice'] };
const DAYS = { road: 1, bridge: 1, track: 1, path: 2, ford: 2, ferry: 3, pass: 3 }, ROUGH = ['forest', 'marsh', 'hills', 'highland', 'waste', 'snow'];

// ---- the book of checks: each rule has a name, and is tried on every continent ----
const book = new Map(), rule = (name, seed, f) => { if (!book.has(name)) book.set(name, { tried: 0, failed: [] }); const c = book.get(name); c.tried++; try { f(); } catch (e) { c.failed.push('seed ' + seed + ': ' + e.message); } };
const mean = a => a.reduce((s, v) => s + v, 0) / (a.length || 1), pct = v => (100 * v).toFixed(1);
const deepEqual = (a, b, at) => { if (a === b) return; if (ArrayBuffer.isView(a) || Array.isArray(a)) { assert(b && a.length === b.length, at + ': length'); for (let i = 0; i < a.length; i++) deepEqual(a[i], b[i], at + '[' + i + ']'); return; }
  if (a && b && typeof a === 'object' && typeof b === 'object') { assert.strictEqual(Object.keys(a).sort().join(), Object.keys(b).sort().join(), at + ': fields'); for (const k of Object.keys(a)) deepEqual(a[k], b[k], at + '.' + k); return; } assert.fail(at + ': ' + a + ' is not ' + b); };

// ---- reading a world, written here anew so that the checks do not lean on the generator's own reading ----
const cellOf = (G, x, y) => Math.floor(y) * G.w + Math.floor(x);
const other = (e, v) => e.a === v ? e.b : e.a;
function hops(G, from, bar) { const d = new Int32Array(G.sites.length).fill(1e9), q = []; for (const a of from) { d[a] = 0; q.push(a); } for (let k = 0; k < q.length; k++) for (const ei of G.sites[q[k]].edges) { const u = other(G.edges[ei], q[k]); if (d[u] > d[q[k]] + 1 && !(bar && bar(u))) { d[u] = d[q[k]] + 1; q.push(u); } } return d; }
function daysFrom(G, a, only) { const N = G.sites.length, d = new Float64Array(N).fill(1e9), done = new Uint8Array(N), heap = []; d[a] = 0;
  const push = (k, v) => { heap.push([k, v]); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], lastItem = heap.pop(); if (heap.length) { heap[0] = lastItem; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return top; };
  push(0, a); while (heap.length) { const [k, v] = pop(); if (done[v]) continue; done[v] = 1; for (const ei of G.sites[v].edges) { const e = G.edges[ei], u = other(e, v); if (only && !only(e)) continue; if (k + e.days < d[u]) { d[u] = k + e.days; push(d[u], u); } } } return d; }
// every stretch of a line, sampled at half a cell: f(cell index)
const along = (G, pts, f) => { for (let k = 0; k + 1 < pts.length; k++) { const [ax, ay] = pts[k], [bx, by] = pts[k + 1], m = Math.max(1, Math.ceil(Math.sqrt((bx - ax) * (bx - ax) + (by - ay) * (by - ay)) * 2)); for (let j = 0; j <= m; j++) f(cellOf(G, ax + (bx - ax) * j / m, ay + (by - ay) * j / m)); } };
const cuts = (p, q, r, s) => { const o = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), d1 = o(p, q, r), d2 = o(p, q, s), d3 = o(r, s, p), d4 = o(r, s, q); return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0)); };
// lines kept in boxes, to find which of them cross
function Boxes(G, size) { const bw = Math.ceil(G.w / size), box = new Map(); const keys = (p, q) => { const out = [], x0 = Math.floor(Math.min(p[0], q[0]) / size), x1 = Math.floor(Math.max(p[0], q[0]) / size), y0 = Math.floor(Math.min(p[1], q[1]) / size), y1 = Math.floor(Math.max(p[1], q[1]) / size); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) out.push(y * bw + x); return out; };
  return { add(tag, pts) { for (let k = 0; k + 1 < pts.length; k++) for (const key of keys(pts[k], pts[k + 1])) { if (!box.has(key)) box.set(key, []); box.get(key).push([tag, pts[k], pts[k + 1]]); } },
    hit(pts, skip) { const out = new Set(); for (let k = 0; k + 1 < pts.length; k++) for (const key of keys(pts[k], pts[k + 1])) for (const [tag, r, s] of box.get(key) || []) if (!(skip && skip(tag)) && cuts(pts[k], pts[k + 1], r, s)) out.add(tag); return [...out]; } }; }

const table = [];
// =====================================================================================================================
// the geography of one continent
// =====================================================================================================================
function geography(seed, G) { const { w, h, cells: c, sites: S, edges: E, lands: L } = G, n = w * h, N = S.length, water = i => c.biome[i] === B.sea || c.biome[i] === B.ice;
  const towns = S.filter(p => p.kind === 'town'), townIds = towns.map(p => p.id), toTown = hops(G, townIds);

  rule('the continent has the size and the parts that MAP.md gives it, and lies in the sea', seed, () => { assert.strictEqual(G.v, 2); assert.strictEqual(G.seed, seed); assert(N >= 2000 && N <= 2600, N + ' sites'); assert(L.length >= 60 && L.length <= 90, L.length + ' lands'); assert(G.realms.length >= 6 && G.realms.length <= 10, G.realms.length + ' realms');
    for (const k of ['elev', 'wet', 'temp', 'biome', 'land', 'realm', 'river']) assert.strictEqual(c[k].length, n, k); assert(c.elev instanceof Float32Array && c.biome instanceof Uint8Array && c.land instanceof Int16Array && c.river instanceof Uint8Array);
    for (let x = 0; x < w; x++) for (const y of [0, 1, h - 2, h - 1]) assert(water(y * w + x), 'land at the edge'); for (let y = 0; y < h; y++) for (const x of [0, 1, w - 2, w - 1]) assert(water(y * w + x), 'land at the edge');
    for (let i = 0; i < n; i++) { assert(c.elev[i] >= 0 && c.elev[i] <= 1 && c.wet[i] >= 0 && c.wet[i] <= 1 && c.temp[i] >= 0 && c.temp[i] <= 1 && c.biome[i] < 12 && c.river[i] <= 3); if (c.biome[i] !== B.sea && c.biome[i] !== B.ice) assert(c.elev[i] >= World.SEA, 'ground below the sea'); }
    S.forEach((p, id) => { assert.strictEqual(p.id, id); assert(World.BIOMES.includes(p.biome) && p.biome === World.BIOMES[c.biome[cellOf(G, p.x, p.y)]], 'the ground of site ' + id); }); E.forEach((e, id) => { assert.strictEqual(e.id, id); assert(e.a !== e.b && S[e.a].edges.includes(id) && S[e.b].edges.includes(id)); }); });

  rule('rivers run downhill, gather, and end in the sea, a lake, or a larger river', seed, () => { let big = 0; const ends = new Map(), key = p => Math.round(p[0] * 2) + ',' + Math.round(p[1] * 2); for (const r of G.rivers) for (const p of r.pts) ends.set(key(p), (ends.get(key(p)) || 0) + 1);
    for (let i = 0; i < n; i++) { if (!c.river[i]) continue; let low = false; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const j = i + dy * w + dx; if (j !== i && (c.river[j] || water(j)) && c.elev[j] <= c.elev[i]) low = true; } assert(low, 'a river with nowhere lower to run, at ' + (i % w) + ',' + Math.floor(i / w)); }
    for (const r of G.rivers) { assert(r.width >= 1 && r.width <= 3 && r.pts.length >= 2); if (r.width === 3) big++; const a = r.pts[0], z = r.pts[r.pts.length - 1]; assert(c.elev[cellOf(G, a[0], a[1])] >= c.elev[cellOf(G, z[0], z[1])] - 1e-4, 'a river that climbs');
      let met = ends.get(key(z)) > 1; for (let dy = -2; dy <= 2 && !met; dy++) for (let dx = -2; dx <= 2; dx++) { const x = Math.floor(z[0]) + dx, y = Math.floor(z[1]) + dy; if (x >= 0 && y >= 0 && x < w && y < h && water(y * w + x)) met = true; } assert(met, 'a river that ends nowhere, at ' + z); }
    assert(big >= 2, 'no great river'); assert(G.rivers.filter(r => r.width >= 2).every(r => r.name), 'a river without a name'); assert(G.lakes.every(k => k.name && k.pts.length > 5), 'a lake without name or shore'); });

  rule('the ground follows the weather: forest where it is wet, heath and waste where it is dry, snow and ice in the cold north, marsh low and wet', seed, () => { const by = World.BIOMES.map(() => ({ n: 0, wet: 0, temp: 0, y: 0, e: 0 })); let land = 0, north = 0, cold = 0;
    for (let i = 0; i < n; i++) { const b = by[c.biome[i]]; b.n++; b.wet += c.wet[i]; b.temp += c.temp[i]; b.y += Math.floor(i / w) / h; b.e += c.elev[i]; if (c.biome[i] !== B.sea && c.biome[i] !== B.ice) land++; if (c.biome[i] === B.snow || c.biome[i] === B.ice) { cold++; if (Math.floor(i / w) < h / 2) north++; } }
    const m = (name, k) => by[B[name]][k] / by[B[name]].n; for (const b of ['plain', 'forest', 'heath', 'hills', 'snow', 'peaks']) assert(by[B[b]].n > land * .02, 'hardly any ' + b); assert(by[B.marsh].n > 0 && by[B.waste].n > 0 && by[B.highland].n > 0 && by[B.ice].n > 0);
    assert(m('forest', 'wet') > m('plain', 'wet') && m('plain', 'wet') > m('heath', 'wet') && m('heath', 'wet') > m('waste', 'wet'), 'wet: forest ' + m('forest', 'wet').toFixed(2) + ', plain ' + m('plain', 'wet').toFixed(2) + ', heath ' + m('heath', 'wet').toFixed(2) + ', waste ' + m('waste', 'wet').toFixed(2));
    assert(m('marsh', 'wet') > m('plain', 'wet') && m('marsh', 'e') < m('plain', 'e'), 'marsh is not low and wet'); assert(m('snow', 'temp') < m('forest', 'temp') - .15 && m('snow', 'y') < m('forest', 'y') - .1 && m('ice', 'y') < .3, 'the cold is not in the north'); assert(north > cold * .97, 'snow or ice in the south');
    assert(m('peaks', 'e') > m('highland', 'e') && m('highland', 'e') > m('hills', 'e') && m('hills', 'e') > m('plain', 'e'), 'heights out of order');
    let coldest = 1; for (let i = 0; i < n; i++) if (c.biome[i] === B.forest && c.temp[i] < coldest) coldest = c.temp[i]; assert(coldest > m('snow', 'temp'), 'forest in the snow'); });

  rule('farmland lies round settlements, and every city and every town on ground that can be tilled has some', seed, () => { const near = new Uint8Array(n), r = Math.ceil(G.step * 2.4); for (const p of towns) { let own = 0; for (let y = Math.floor(p.y) - r; y <= Math.floor(p.y) + r; y++) for (let x = Math.floor(p.x) - r; x <= Math.floor(p.x) + r; x++) if (x >= 0 && y >= 0 && x < w && y < h) { near[y * w + x] = 1; if (c.biome[y * w + x] === B.farmland) own++; } assert(own > 0 || p.sub === 'village' || (p.sub === 'town' && !['plain', 'farmland', 'forest', 'heath', 'hills'].includes(p.biome)), p.name + ' has no fields'); }
    for (let i = 0; i < n; i++) if (c.biome[i] === B.farmland) assert(near[i], 'fields far from anyone, at ' + (i % w) + ',' + Math.floor(i / w)); });

  const riverBoxes = Boxes(G, 6); G.rivers.forEach((r, k) => { if (r.width >= 2) riverBoxes.add(k, r.pts); });
  rule('nothing stands or walks on sea, ice or peaks: ferries cross water, passes cross ranges or ice, and every other way keeps to the ground', seed, () => { for (const p of S) { const b = c.biome[cellOf(G, p.x, p.y)]; assert(b !== B.sea && b !== B.ice && b !== B.peaks, 'site ' + p.id + ' stands on ' + World.BIOMES[b]); }
    for (const e of E) { let wet = 0, high = 0, ice = 0, great = 0, rough = 0; along(G, e.pts, i => { const b = c.biome[i]; if (b === B.sea) wet++; if (b === B.ice) ice++; if (b === B.peaks) high++; if (c.river[i] === 3) great++; }); if (e.kind === 'ferry' && riverBoxes.hit(e.pts).some(k => G.rivers[k].width === 3)) great++; for (const p of e.pts) if (ROUGH.includes(World.BIOMES[c.biome[cellOf(G, p[0], p[1])]])) rough++;
      assert(World.EDGE_KINDS.includes(e.kind) && e.days === DAYS[e.kind], e.kind + ' of ' + e.days + ' days'); const a = e.pts[0], z = e.pts[e.pts.length - 1]; assert(Math.hypot(a[0] - S[e.a].x, a[1] - S[e.a].y) < .02 && Math.hypot(z[0] - S[e.b].x, z[1] - S[e.b].y) < .02, 'way ' + e.id + ' is not drawn from site to site');
      if (e.kind === 'ferry') assert(wet + ice + great > 0 && !high, 'a ferry over no water'); else if (e.kind === 'pass') assert(high + ice > 0 && !wet, 'a pass over no range'); else assert(!wet && !ice && !high, 'a ' + e.kind + ' over ' + (wet ? 'water' : ice ? 'ice' : 'peaks') + ', way ' + e.id);
      if (e.kind === 'path') assert(rough * 2 >= e.pts.length, 'a path over open ground'); if (e.kind === 'track') assert(rough * 2 < e.pts.length, 'a track through rough ground'); } });

  rule('rivers are crossed at bridges, fords and ferries, and nowhere else', seed, () => { for (const e of E) { const over = riverBoxes.hit(e.pts); if (e.kind === 'bridge' || e.kind === 'ford') assert(over.length > 0, 'a ' + e.kind + ' over no river, way ' + e.id); else if (e.kind !== 'ferry') assert(!over.length, 'a ' + e.kind + ' wades the ' + (over.length && G.rivers[over[0]].name) + ', way ' + e.id);
      if (e.kind === 'bridge') assert(e.main, 'a bridge off the roads'); } });

  rule('no two ways cross, the ways hang together, and the net has shape: ends, chokepoints and hubs', seed, () => { const boxes = Boxes(G, 6); for (const e of E) boxes.add(e.id, e.pts); for (const e of E) { const hit = boxes.hit(e.pts, id => id === e.id || E[id].a === e.a || E[id].b === e.a || E[id].a === e.b || E[id].b === e.b); assert(!hit.length, 'way ' + e.id + ' crosses way ' + hit[0]); }
    const pairs = new Set(); for (const e of E) { const k = Math.min(e.a, e.b) * 65536 + Math.max(e.a, e.b); assert(!pairs.has(k), 'two ways between the same sites'); pairs.add(k); }
    const d = hops(G, [0]); for (let v = 0; v < N; v++) assert(d[v] < 1e9, 'site ' + v + ' cannot be reached'); const deg = [0, 0, 0, 0, 0, 0, 0, 0, 0]; for (const p of S) deg[Math.min(8, p.edges.length)]++; const per = 2 * E.length / N;
    assert(!deg[0] && per > 2.7 && per < 3.4, per.toFixed(2) + ' ways to a site'); assert(deg[1] > N * .03 && deg[1] < N * .12, deg[1] + ' ends of ways'); assert(deg[5] + deg[6] + deg[7] + deg[8] > N * .05, 'no hubs'); assert(deg[7] + deg[8] === 0, 'a site with more than six ways');
    // chokepoints: ways whose loss would cut the continent in two (found by low-link)
    const low = new Int32Array(N), num = new Int32Array(N).fill(-1); let t = 0, cutWays = 0; const stack = [[0, -1, 0]]; num[0] = low[0] = t++;
    while (stack.length) { const top = stack[stack.length - 1], [v, via] = top; if (top[2] < S[v].edges.length) { const ei = S[v].edges[top[2]++]; if (ei === via) continue; const u = other(E[ei], v); if (num[u] < 0) { num[u] = low[u] = t++; stack.push([u, ei, 0]); } else if (num[u] < low[v]) low[v] = num[u]; } else { stack.pop(); if (stack.length) { const p = stack[stack.length - 1][0]; if (low[v] < low[p]) low[p] = low[v]; if (low[v] > num[p]) cutWays++; } } }
    assert(cutWays > deg[1] + 5, 'no chokepoints beyond the dead ends'); });

  rule('roads join the settlements: every city and town is on the roads, the roads hang together, and from a city to the next the road is the quick way or nearly', seed, () => { const d = new Int32Array(N).fill(-1), q = [], first = towns.find(p => p.sub === 'city'); assert(first, 'no city'); d[first.id] = 0; q.push(first.id);
    for (let k = 0; k < q.length; k++) for (const ei of S[q[k]].edges) { const e = E[ei], u = other(e, q[k]); if (e.main && d[u] < 0) { d[u] = d[q[k]] + 1; q.push(u); } }
    for (const p of towns) if (p.sub !== 'village') assert(d[p.id] >= 0, p.name + ' is not on the roads'); for (const e of E) { if (e.kind === 'road') assert(e.main); if (e.main) assert(e.kind === 'road' || e.kind === 'bridge' || e.kind === 'ferry' || e.kind === 'pass', 'a main road that is a ' + e.kind); }
    const cities = towns.filter(p => p.sub === 'city'); assert(cities.length >= 6 && towns.filter(p => p.sub === 'town').length >= 25 && towns.filter(p => p.sub === 'village').length >= 60, 'too few settlements');
    for (const a of cities) { const all = daysFrom(G, a.id), byRoad = daysFrom(G, a.id, e => e.main); let near = null; for (const b of cities) if (b !== a && (!near || all[b.id] < all[near.id])) near = b;
      assert(byRoad[near.id] <= all[near.id] * 1.3 + 2, 'from ' + a.name + ' to ' + near.name + ' the road takes ' + byRoad[near.id] + ' days, the quickest way ' + all[near.id]); } });

  rule('a land hangs together and has 12 to 45 sites; every site lies in one land, every cell of ground in the land round it', seed, () => { const seen = new Uint8Array(N); L.forEach((land, id) => { assert.strictEqual(land.id, id); assert(land.size === land.sites.length && land.size >= 12 && land.size <= 45, land.name + ' has ' + land.size + ' sites'); assert(KINDS.includes(land.kind), land.kind); assert(World.BIOMES.includes(land.biome));
      for (const v of land.sites) { assert(!seen[v] && S[v].land === id); seen[v] = 1; } const inside = new Set(land.sites), q = [land.sites[0]], got = new Set(q); for (let k = 0; k < q.length; k++) for (const ei of S[q[k]].edges) { const u = other(E[ei], q[k]); if (inside.has(u) && !got.has(u)) { got.add(u); q.push(u); } } assert.strictEqual(got.size, land.size, land.name + ' is in pieces');
      assert(c.land[cellOf(G, land.x, land.y)] === id, 'the name of ' + land.name + ' would be written outside it'); });
    for (let v = 0; v < N; v++) { assert(seen[v], 'site ' + v + ' is in no land'); assert.strictEqual(c.land[cellOf(G, S[v].x, S[v].y)], S[v].land, 'the cell of site ' + v); assert.strictEqual(S[v].realm, L[S[v].land].realm); }
    for (let i = 0; i < n; i++) { if (water(i) && c.elev[i] < World.SEA) assert(c.land[i] === -1 && c.realm[i] === -1, 'a land in the sea'); else if (!water(i)) { assert(c.land[i] >= 0, 'ground in no land'); assert.strictEqual(c.realm[i], L[c.land[i]].realm); } } });

  rule('the kind of a land fits its ground, every kind is there several times, and the lands that offer little are small and few', seed, () => { const count = {}; for (const k of KINDS) count[k] = 0; const ferryAt = new Uint8Array(N), nearWater = new Uint8Array(N), nearPeaks = new Uint8Array(N); for (const e of E) if (e.kind === 'ferry') ferryAt[e.a] = ferryAt[e.b] = 1;
    for (const p of S) for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const x = Math.floor(p.x) + dx, y = Math.floor(p.y) + dy, d2 = dx * dx + dy * dy; if (x < 0 || y < 0 || x >= w || y >= h || d2 > 16) continue; const i = y * w + x; if (c.biome[i] === B.peaks) nearPeaks[p.id] = 1; if (d2 <= 8 && (c.biome[i] === B.sea || c.river[i] === 3)) nearWater[p.id] = 1; }
    for (const land of L) { count[land.kind]++; const share = f => land.sites.filter(v => f(S[v])).length / land.size, on = (...names) => share(p => names.includes(p.biome)), where = land.name + ' (' + land.kind + ', ' + land.size + ' sites)';
      if (SMALL.includes(land.kind)) assert(land.size <= 18, where + ' is too large'); if (land.kind === 'standing-stones' || land.kind === 'ice-road') assert(land.size <= 30, where + ' is too large');
      if (land.kind === 'mine') assert(on('hills', 'highland') + share(p => p.biome === 'snow' && nearPeaks[p.id]) >= .6, where + ' is not in the hills');
      if (land.kind === 'ice-road') assert(on('snow') >= .5, where + ' is not in the cold');
      if (land.kind === 'ferry') assert(land.sites.filter(v => ferryAt[v]).length >= 2 || on('marsh') >= .25 || share(p => nearWater[p.id]) >= .55, where + ' is not on water');
      if (land.kind === 'market-town') assert(land.sites.some(v => S[v].sub === 'city' || S[v].sub === 'town'), where + ' has no town');
      if (land.kind === 'heath') assert(on('heath', 'plain', 'farmland', 'forest') >= .6 && on('snow') < .3 && !land.sites.some(v => S[v].sub === 'city') && land.sites.filter(v => S[v].sub === 'town').length <= 1, where + ' is no heath');
      if (land.kind === 'fallen-hall') assert(!land.sites.some(v => S[v].sub === 'city' || S[v].sub === 'town') && share(p => p.kind === 'town') <= .1, where + ' is not forsaken');
      if (land.kind === 'catacomb') assert(!land.sites.some(v => S[v].sub === 'city' || S[v].sub === 'town'), where + ' lies under a town');
      if (land.kind === 'pilgrim-road') assert(on('snow') < .6, where + ' is under snow');
      if (land.kind === 'battlefield') assert(land.realm >= 0 && land.sites.some(v => S[v].edges.some(ei => { const u = S[other(E[ei], v)]; return u.realm >= 0 && u.realm !== land.realm; })), where + ' lies where no two realms meet'); }
    for (const k of KINDS) assert(count[k] >= (SMALL.includes(k) ? 2 : 3), 'only ' + count[k] + ' of ' + k); for (const k of SMALL) assert(count[k] <= 5, count[k] + ' of ' + k);
    const small = mean(SMALL.map(k => count[k])), large = mean(LARGE.map(k => count[k])); assert(large > small * 1.8, 'the common kinds are not common: ' + JSON.stringify(count)); for (const k of LARGE) assert(count[k] >= 5, 'only ' + count[k] + ' of ' + k);
    const size = k => mean(L.filter(l => l.kind === k).map(l => l.size)); for (const k of LARGE) assert(size(k) >= 22, k + ' lands are small: ' + size(k).toFixed(1)); });

  rule('the geography fixes towns, crossings and one seat of a lord in every land, names them, and leaves the rest open', seed, () => { const seats = L.map(() => 0);
    for (const p of S) { if (p.kind === null) { assert(p.sub === null && p.name === null && p.landmark === false, 'an open site with a name'); continue; } assert(['town', 'crossing', 'lord'].includes(p.kind), p.kind); assert(p.landmark === true && typeof p.name === 'string' && p.name.length > 2, 'a landmark without a name');
      if (p.kind === 'lord') { seats[p.land]++; assert.strictEqual(L[p.land].seat, p.id); } else assert(SUBS[p.kind].includes(p.sub), p.kind + '/' + p.sub); if (p.kind === 'crossing') assert(p.edges.some(ei => E[ei].kind === p.sub), p.name + ' keeps no ' + p.sub); }
    L.forEach((land, id) => assert.strictEqual(seats[id], 1, land.name + ' has ' + seats[id] + ' seats'));
    for (const land of L) { const open = land.sites.filter(v => !S[v].kind).length; assert(open >= Math.ceil(.4 * land.size) + 3, land.name + ' leaves only ' + open + ' of ' + land.size + ' sites open'); } });

  rule('realms: territories round their capitals, each in one piece, with a ruler and a faction; some land is nobody’s', seed, () => { const names = new Set(); let wild = 0; for (const land of L) if (land.realm < 0) wild++; assert(wild >= 3 && wild <= L.length * .35, wild + ' lands without a master');
    G.realms.forEach((r, id) => { assert.strictEqual(r.id, id); assert(World.FACTIONS.includes(r.faction) && r.faction !== 'none'); assert(r.name && r.ruler && !names.has(r.name) && !names.has(r.ruler), 'a realm without its own name'); names.add(r.name); names.add(r.ruler); assert(r.tint >= 0 && r.tint <= 7 && r.lands.length >= 2, r.name + ' has ' + r.lands.length + ' lands');
      assert(S[r.capital] && S[r.capital].realm === id && S[r.capital].landmark, 'the capital of ' + r.name); if (['crown', 'church', 'league', 'march'].includes(r.faction)) assert.strictEqual(S[r.capital].sub, 'city', 'the capital of ' + r.name + ' is no city');
      for (const l of r.lands) assert.strictEqual(L[l].realm, id); const inside = new Set(r.lands), q = [S[r.capital].land], got = new Set(q); for (let k = 0; k < q.length; k++) for (const v of L[q[k]].sites) for (const ei of S[v].edges) { const l = S[other(E[ei], v)].land; if (inside.has(l) && !got.has(l)) { got.add(l); q.push(l); } } assert.strictEqual(got.size, r.lands.length, r.name + ' is in pieces'); });
    for (const e of E) { const a = S[e.a].realm, b = S[e.b].realm; if (a >= 0 && b >= 0 && a !== b) assert(G.realms[a].tint !== G.realms[b].tint, 'two neighbours of one colour'); } assert(G.realms.filter(r => r.faction === 'crown').length >= 2, 'no kings'); });

  rule('names: none twice on a continent, none with a number, and each fits where it lies', seed, () => { const seen = new Set(), take = (name, what) => { assert(typeof name === 'string' && /^[A-Za-z’ -]+$/.test(name), what + ' is called "' + name + '"'); assert(!seen.has(name), name + ' twice'); seen.add(name); };
    for (const p of S) if (p.name) take(p.name, 'a site'); for (const land of L) take(land.name, 'a land'); for (const k of G.lakes) take(k.name, 'a lake'); for (const nm of new Set(G.rivers.map(r => r.name).filter(Boolean))) take(nm, 'a river');
    const byWater = p => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const x = Math.floor(p.x) + dx, y = Math.floor(p.y) + dy; if (x >= 0 && y >= 0 && x < w && y < h && (water(y * w + x) || c.river[y * w + x] >= 2)) return true; } return false; };
    for (const p of towns) { if (/(mouth|haven|hithe|staithe|port|ness|mere|water|pool|bourne|wade|brook|mill)$/.test(p.name)) assert(byWater(p), p.name + ' is nowhere near water'); if (/(bridge|ford)$/.test(p.name)) assert(p.edges.some(ei => E[ei].kind === 'bridge' || E[ei].kind === 'ford'), p.name + ' has neither bridge nor ford');
      if (/(fen|holm|ey)$/.test(p.name)) assert(p.biome === 'marsh' || byWater(p), p.name + ' is dry'); if (/(tor|fell|cliff|law)$/.test(p.name)) assert(p.biome === 'hills' || p.biome === 'highland', p.name + ' is on flat ground'); } });

  rule('there are 4 to 8 places to begin, far apart: quiet sites in mild lands with 3 to 5 ways out, a town near, and no lord within 3 moves', seed, () => { assert(G.starts.length >= 4 && G.starts.length <= 8, G.starts.length + ' places to begin');
    G.starts.forEach((id, k) => { const p = S[id], d = hops(G, [id]); assert(p.kind === null, 'a start on a ' + p.kind); assert(p.edges.length >= 3 && p.edges.length <= 5, p.edges.length + ' ways out'); assert(MILD.includes(L[p.land].kind), 'a start in a ' + L[p.land].kind + ' land'); assert(!['snow', 'marsh', 'highland', 'waste'].includes(p.biome), 'a start on ' + p.biome);
      for (const q of S) if (q.kind === 'lord') assert(d[q.id] > 3, 'a lord ' + d[q.id] + ' moves from a start'); assert(toTown[id] >= 1 && toTown[id] <= 4, 'no town near a start'); let room = 0; for (let v = 0; v < N; v++) if (d[v] <= 8) room++; assert(room >= 60, 'a start hemmed in: ' + room + ' sites within 8 moves');
      for (const next of G.starts.slice(k + 1)) assert(d[next] >= 8, 'two starts ' + d[next] + ' moves apart'); }); });
  return { toTown, townIds }; }

// =====================================================================================================================
// one run dealt on a continent
// =====================================================================================================================
function balance(G, W, tell) { const S = W.sites, N = S.length, fightish = k => k === 'fight' || k === 'elite' || k === 'lord';
  const rest = hops(W, S.filter(p => p.kind === 'town' || (p.kind === 'service' && (p.sub === 'rest' || p.sub === 'healer'))).map(p => p.id)), trade = hops(W, S.filter(p => p.sub === 'city' || (p.kind === 'service' && p.sub === 'trader')).map(p => p.id));
  for (let v = 0; v < N; v++) { assert(rest[v] <= 5, tell + ': site ' + v + ' is ' + rest[v] + ' moves from rest'); assert(trade[v] <= 8, tell + ': site ' + v + ' is ' + trade[v] + ' moves from a trader'); }
  for (const land of W.lands) { const f = land.sites.filter(v => S[v].kind === 'fight' || S[v].kind === 'elite').length; assert(f >= .4 * land.size && f <= .5 * land.size, tell + ': ' + land.name + ' has ' + f + ' fights on ' + land.size + ' sites'); }
  const free = hops(W, [W.start], v => fightish(S[v].kind)), lands = new Set(); for (let v = 0; v < N; v++) if (free[v] < 1e9) lands.add(S[v].land); assert(lands.size <= 2, tell + ': ' + lands.size + ' lands can be reached without a fight');
  const d = hops(W, [W.start]); for (const p of S) if (p.kind === 'elite' || p.kind === 'lord') assert(d[p.id] > 3, tell + ': a ' + p.kind + ' ' + d[p.id] + ' moves from the start'); assert(S[W.start].edges.length >= 3 && S[W.start].edges.length <= 5); }

function run(seed, G, start, runSeed, geo) { const W = World.deal(G, runSeed, { start }), S = W.sites, N = S.length, tell = 'run ' + runSeed + ' from ' + start, fromStart = hops(W, [start]);
  rule('a deal leaves no site empty and changes nothing that the geography fixed', seed, () => { assert(W && W.fair, tell + ': ' + (W && W.flaws)); assert.strictEqual(W.v, 2); assert.strictEqual(W.run, runSeed); assert.strictEqual(W.start, start); assert(W.cells === G.cells && W.edges === G.edges && W.rivers === G.rivers && W.lakes === G.lakes && W.realms === G.realms, 'the deal copied the ground');
    for (const p of S) { const g = G.sites[p.id]; assert(World.SITE_KINDS.includes(p.kind), tell + ': site ' + p.id + ' is ' + p.kind); assert(SUBS[p.kind] ? SUBS[p.kind].includes(p.sub) : p.sub === null, p.kind + '/' + p.sub); if (g.kind) assert(p.kind === g.kind && p.sub === g.sub); assert(p.name === g.name && p.landmark === g.landmark && p.land === g.land && p.realm === g.realm && p.biome === g.biome && p.x === g.x && p.y === g.y && p.edges === g.edges);
      assert(Number.isInteger(p.danger) && p.danger >= 1 && p.danger <= 3 && Number.isInteger(p.prize) && p.prize >= 0 && p.prize <= 4 && Number.isInteger(p.level) && p.level >= 0 && p.level <= 9 && Number.isInteger(p.seed) && p.seed >= 0, tell + ': the numbers of site ' + p.id); assert((p.kind === 'start') === (p.id === start)); }
    assert(new Set(S.map(p => p.seed)).size > N * .99, 'sites share their seeds'); for (const p of G.sites) assert(p.level === undefined && p.danger === undefined, 'the deal wrote on the geography'); });
  rule('balance: rest within 5 moves and a trader within 8, fights on 40 to 50% of every land, no way from the start to a third land without a fight, no elite or lord within 3 moves of the start', seed, () => { balance(G, W, tell); assert.deepStrictEqual(World.flaws(W), []); });
  rule('what a land holds follows the place: trades by the settlements, fights and caches in the outback', seed, () => { const at = k => S.filter(p => p.kind === k), far = list => mean(list.map(p => Math.min(geo.toTown[p.id], 9))), trades = at('service'), wayside = trades.filter(p => geo.toTown[p.id] > 2);
    assert(trades.length - wayside.length >= trades.length * .55, 'only ' + (trades.length - wayside.length) + ' of ' + trades.length + ' trades are by a settlement'); assert(far(at('fight')) > far(trades) + .4 && far(at('elite')) > far(at('fight')) && far(at('cache')) > far(trades), 'the outback is no wilder than the fields');
    const share = k => at(k).length / N; assert(share('fight') + share('elite') > .4 && share('fight') + share('elite') < .5 && share('elite') > .05 && share('elite') < .12 && share('event') > .15 && share('cache') > .04 && share('cache') < .1 && share('service') > .05 && share('service') < .15, 'shares of kinds');
    for (const land of W.lands) { assert(land.sites.some(v => S[v].kind === 'cache'), land.name + ' has no cache'); assert(land.sites.some(v => S[v].kind === 'elite') || land.sites.every(v => S[v].kind !== 'fight' || fromStart[v] <= 3), land.name + ' has no elite'); } });
  rule('difficulty rises outward: the level of a site is its days of travel from the start on a scale of ten, and the late kinds of land lie far out', seed, () => { const d = daysFrom(W, start), seen = new Set(); let top = 0; for (const p of S) { assert.strictEqual(p.level, Math.min(9, Math.floor(10 * d[p.id] / W.reach)), 'the level of site ' + p.id); seen.add(p.level); if (d[p.id] > top) top = d[p.id]; }
    assert(seen.size === 10, 'levels ' + [...seen].sort().join()); assert(W.reach > top * .45 && W.reach <= top, 'the far end is ' + top + ' days off, the scale ends at ' + W.reach); for (const ei of S[start].edges) assert(S[other(W.edges[ei], start)].level === 0, 'a hard site beside the start');
    for (const land of W.lands) { const lv = land.sites.map(v => S[v].level).sort((a, b) => a - b); assert.strictEqual(land.level, lv[lv.length >> 1]); if (land.kind === 'ice-road' || land.kind === 'catacomb') assert(land.level >= 5, tell + ': ' + land.name + ' (' + land.kind + ') is of level ' + land.level); if (land.sites.includes(start)) assert(land.level <= 1 && MILD.includes(land.kind)); }
    const late = S.filter(p => p.level >= 7).length / N, early = S.filter(p => p.level < 3).length / N; assert(late > .04 && early > .06, 'early ' + pct(early) + '%, late ' + pct(late) + '%'); });
  return W; }

// =====================================================================================================================
// forty continents
// =====================================================================================================================
const times = [], t00 = Date.now();
SEEDS.forEach((seed, k) => { const t0 = Date.now(), G = World.make(seed), ms = Date.now() - t0; times.push(ms);
  const geo = geography(seed, G);
  if (k < 4) rule('the same seed gives the same continent, and another seed another', seed, () => { const a = JSON.stringify(World.bake(G)), b = JSON.stringify(World.bake(World.make(seed))); assert(a === b, 'two makes differ'); assert(a !== JSON.stringify(World.bake(World.make(seed + 1)))); });
  rule('a baked continent loads as the very continent that was made', seed, () => { const text = JSON.stringify(World.bake(G)); deepEqual(World.load(JSON.parse(text)), G, 'G'); assert(text.length < 2e6, 'a baked map of ' + Math.round(text.length / 1024) + ' KB'); });
  const frozen = JSON.stringify(G.sites), row = { seed, ms, sites: G.sites.length, ways: (2 * G.edges.length / G.sites.length).toFixed(2), lands: G.lands.length, realms: G.realms.length, starts: G.starts.length };
  G.starts.forEach((start, j) => { const W = run(seed, G, start, 1000 + j, geo); if (j === 0) { rule('a deal is the same for the same run seed, and another for another', seed, () => { deepEqual(World.deal(G, 1000, { start }).sites, W.sites, 'sites'); assert(JSON.stringify(World.deal(G, 2000, { start }).sites) !== JSON.stringify(W.sites)); assert(G.starts.includes(World.deal(G, 77).start)); });
      const c = {}; for (const p of W.sites) c[p.kind] = (c[p.kind] || 0) + 1; row.kinds = c; } });
  rule('a deal leaves no site empty and changes nothing that the geography fixed', seed, () => assert.strictEqual(JSON.stringify(G.sites), frozen, 'the deal wrote on the geography'));
  rule('helpers: neighbours, within and route agree with the ways', seed, () => { const a = G.starts[0], nb = World.neighbours(G, a); assert.strictEqual(nb.length, G.sites[a].edges.length); for (const { site, edge } of nb) assert(site !== G.sites[a] && (edge.a === a || edge.b === a) && (edge.a === site.id || edge.b === site.id));
    const d = hops(G, [a]), near = World.within(G, a, 4); assert.strictEqual(near[0], a); assert.strictEqual(near.length, d.filter(v => v <= 4).length); for (const v of near) assert(d[v] <= 4); const b = G.starts[G.starts.length - 1], way = World.route(G, a, b), dd = daysFrom(G, a); assert(way.sites[0] === a && way.sites[way.sites.length - 1] === b); assert.strictEqual(way.days, dd[b]);
    let sum = 0; for (let k2 = 0; k2 + 1 < way.sites.length; k2++) { const e = G.edges[G.sites[way.sites[k2]].edges.find(ei => other(G.edges[ei], way.sites[k2]) === way.sites[k2 + 1])]; assert(e, 'the route jumps'); sum += e.days; } assert.strictEqual(sum, way.days); });
  // across the continent, coast to coast by the shortest way
  const ends = f => G.sites.reduce((best, p) => f(p) > f(best) ? p : best), west = ends(p => -p.x), east = ends(p => p.x), north = ends(p => -p.y), south = ends(p => p.y), ew = World.route(G, west.id, east.id), ns = World.route(G, north.id, south.id);
  row.ew = hops(G, [west.id])[east.id] + ' moves, ' + ew.days + ' days'; row.ns = hops(G, [north.id])[south.id] + ' moves, ' + ns.days + ' days'; row.landKinds = KINDS.map(kd => String(G.lands.filter(l => l.kind === kd).length).padStart(4)).join(' '); table.push(row); });

// =====================================================================================================================
// the baked map of the game
// =====================================================================================================================
const file = path.join(__dirname, 'data', 'world-map.js');
if (!fs.existsSync(file)) rule('the baked map is in the tree', 0, () => assert.fail('play/game/data/world-map.js is missing: node play/game/make-world.js <seed>'));
else { const baked = require(file), G = World.load(baked), Land = require('./land.js'), seed = baked.seed, t0 = Date.now();
  rule('the baked map is what the generator makes for its seed today, and is under 2 MB', seed, () => { assert.strictEqual(baked.format, 'gravitas-map'); assert.strictEqual(baked.version, 2); assert(fs.statSync(file).size < 2e6, Math.round(fs.statSync(file).size / 1024) + ' KB'); deepEqual(G, World.make(seed), 'G'); });
  const geo = geography(seed, G); let slow = 0, tries = 0; const begun = {}, levels = {};
  for (let r = 1; r <= RUNS; r++) { const t = Date.now(), W = World.deal(G, r); slow = Math.max(slow, Date.now() - t); tries += W.tries; begun[W.start] = (begun[W.start] || 0) + 1;
    rule('every run dealt on the baked map keeps the balance (' + RUNS + ' run seeds)', seed, () => { assert(W.fair, 'run ' + r + ': ' + W.flaws); balance(G, W, 'run ' + r); for (const p of W.sites) assert(World.SITE_KINDS.includes(p.kind)); }); }
  rule('every run dealt on the baked map keeps the balance (' + RUNS + ' run seeds)', seed, () => { assert(slow < 500, 'a deal took ' + slow + ' ms'); assert.strictEqual(Object.keys(begun).length, G.starts.length, 'runs begin at ' + Object.keys(begun).length + ' of ' + G.starts.length + ' starts'); });
  G.starts.forEach((start, j) => { const W = run(seed, G, start, 500 + j, geo); levels[start] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(lv => W.sites.filter(p => p.level === lv).length / W.sites.length);
    rule('the dealer of contents can deal every site of the baked map', seed, () => { for (const p of W.sites) { const got = Land.deal(W, p, DATA); assert(got && typeof got === 'object' && got.kind, 'nothing dealt at site ' + p.id + ' (' + p.kind + ')'); } for (const land of W.lands) if (Land.summary) assert(Land.summary(W, land, DATA)); }); });
  console.log('\nThe baked map: seed ' + seed + ', ' + G.sites.length + ' sites, ' + G.lands.length + ' lands, ' + G.realms.length + ' realms, ' + Math.round(fs.statSync(file).size / 1024) + ' KB. ' + RUNS + ' runs dealt in ' + (Date.now() - t0) + ' ms with the checks, the slowest deal ' + slow + ' ms, ' + (tries / RUNS).toFixed(2) + ' tries each.');
  console.log('Share of sites at each level 0..9, for each place to begin:'); for (const s of G.starts) console.log('  from ' + String(s).padStart(4) + ' in ' + G.lands[G.sites[s].land].name.padEnd(26) + levels[s].map(v => pct(v).padStart(5)).join(' ') + '   early ' + pct(levels[s][0] + levels[s][1] + levels[s][2]) + '%, late ' + pct(levels[s][7] + levels[s][8] + levels[s][9]) + '%'); }

// ---- what was found ----
console.log('\n' + SEEDS.length + ' continents, ' + (mean(times) / 1000).toFixed(2) + ' s each to make (slowest ' + (Math.max(...times) / 1000).toFixed(2) + ' s); all checks in ' + ((Date.now() - t00) / 1000).toFixed(0) + ' s.');
console.log('\n   seed  sites  ways lands realms starts  west to east          north to south        lands by kind: ' + KINDS.map(k => k.slice(0, 4)).join(' '));
for (const r of table.slice(0, 12)) console.log(String(r.seed).padStart(7) + String(r.sites).padStart(7) + String(r.ways).padStart(6) + String(r.lands).padStart(6) + String(r.realms).padStart(7) + String(r.starts).padStart(7) + '  ' + r.ew.padEnd(22) + r.ns.padEnd(22) + '               ' + r.landKinds);
if (table.length) { const sum = {}; let all = 0; for (const r of table) for (const k of World.SITE_KINDS) { sum[k] = (sum[k] || 0) + ((r.kinds || {})[k] || 0); all += (r.kinds || {})[k] || 0; } console.log('\nShare of site kinds over all continents: ' + World.SITE_KINDS.map(k => k + ' ' + pct(sum[k] / all) + '%').join(', ')); }
let passed = 0; console.log(''); for (const [name, c] of book) { if (!c.failed.length) { passed++; continue; } process.exitCode = 1; console.error('FAILED on ' + c.failed.length + ' of ' + c.tried + ': ' + name); for (const m of c.failed.slice(0, 4)) console.error('    ' + m); }
console.log(passed + ' of ' + book.size + ' checks passed');
