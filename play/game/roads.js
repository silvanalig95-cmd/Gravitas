// Gravitas — the roads. One step of the bake (make-world.js): it takes the continent that world.js made and lays its ways anew, as
// people make roads, and sets the open sites where they happen to be. The contract is MAP.md, "Roads".
//
//   Roads.lay(G)  →  the geography the game is played on: the same ground (cells, rivers, lakes, lands, realms, names) and the same
//                    fixed sites (towns, crossings, seats of lords), with new ways, new open sites, and G.roads.
//
// What stays: every cell, river, lake, land and realm, and every site with a kind, where it stands. The bridges, fords, ferries and passes
// of the old net stay too, each with its line: they are the gates, the only places where a road may cross a river, water, ice or peaks.
// What is laid anew: every other stretch of road, and every open site (kind null).
//
// How. Roads are cheapest ways over the cells (ground, climb, streams), found with 16 directions. A cell that carries a road is cheaper
// for the next one, so roads gather into trunks and fork from them. In this order (lay, at the foot of the file):
//   oldRoads   the straight roads of the dead empire, through the lands named after one; what no later road uses stays as a relic
//   skeleton   the great roads between the cities, by way of the towns that lie nearly on the line; then roads for the other towns,
//              the villages and the strongholds
//   quotas     how many open sites each land is to have (its size and its ground)
//   greens     where a run can begin (o.starts): an open site a short way from its town, set before the others
//   settle     the open sites, drawn once by a weight (thick by towns, on roads and at the edge of woods, thin in the wild), each
//              joined to the nearest road by a track or a path, the nearest first
//   loops      where two sites lie close and the way round is long, a track or a path joins them
//   fill       sites at forks and on long legs, until every land has what it should and no way is longer than a few days
//   ensure     the ways of the starts and the distance to the seats of lords; then mend (net) until the rules of MAP.md hold
//   finish     the geography as it is handed on: sites, edges with their days, G.roads
// easeLines runs between them: a cell of a road moves towards the middle of its neighbours. An edge joins two sites along the road and
// is put together from the stretches of G.roads, so two edges that share a stretch share its points. The days of an edge follow the
// length of its stretches, their class (SPEED) and the ground (SLOW, DRAG), and what it crosses.
//
// Pure: no clock, no Math.random. It runs at bake time, in node; the game loads what it made.
(function (root) { 'use strict';
const World = typeof module !== 'undefined' && module.exports ? require('./world.js') : root.World;
const BIOMES = World.BIOMES, B = {}; BIOMES.forEach((b, i) => { B[b] = i; });
const CLASSES = ['great', 'road', 'track', 'path'], NONE = 9, GATES = ['bridge', 'ford', 'ferry', 'pass'];
//             sea ice peaks plain farm forest marsh heath hills highland waste snow
const TOIL = [9, 9, 9, 1, .88, 1.55, 2.7, 1.12, 1.6, 2.2, 1.7, 1.9];          // how dear the ground is to a road
const ROUGH = [0, 0, 0, 0, 0, 1, 1, 0, 1, 1, 1, 1];                            // ground where a made way is a path, not a track
const THICK = [0, 0, 0, 1.1, 1.5, .9, .6, .95, .9, .6, .55, .5];              // how thickly sites stand
const SLOW = [0, 0, 0, 0, 0, .8, 1.3, 0, .9, 1.2, .6, 1];                   // how much the ground slows a traveller
const SPEED = [8.5, 6.5, 5, 3.6], DRAG = [.15, .3, .5, .6];                    // by class: cells in a day on open ground, and how much of SLOW is felt
const EASE = [.3, .42, .58, .72];                                             // by class: the cost of a cell that has a road already, against open ground
const APART = 2.3;                                                             // no two sites nearer than this, in cells: their signs do not overlap at the two near zooms
const DX = [1, 1, 0, -1, -1, -1, 0, 1], DY = [0, 1, 1, 1, 0, -1, -1, -1], R2 = 1.4142135623730951, R5 = 2.23606797749979;
const DIR = new Int8Array(9); for (let d = 0; d < 8; d++) DIR[(DY[d] + 1) * 3 + DX[d] + 1] = d;
// the 8 knight's moves: each is one straight step and one diagonal step, taken in either order
const KNIGHT = [[2, 1], [1, 2], [-1, 2], [-2, 1], [-2, -1], [-1, -2], [1, -2], [2, -1]].map(([dx, dy]) => { const sx = Math.sign(dx), sy = Math.sign(dy), s = Math.abs(dx) === 2 ? [sx, 0] : [0, sy]; return { dx, dy, s, g: [sx, sy], sd: DIR[(s[1] + 1) * 3 + s[0] + 1], gd: DIR[(sy + 1) * 3 + sx + 1] }; });

// ---- numbers from a seed ----
function mix(a, b) { let n = (Math.imul(a | 0, 0x9E3779B1) ^ Math.imul((b | 0) + 0x7F4A7C15, 0x85EBCA6B)) | 0; n ^= n >>> 15; n = Math.imul(n, 0x2C1B3C6D); n ^= n >>> 12; n = Math.imul(n, 0x297A2D39); n ^= n >>> 15; return n >>> 0; }
const unit = (s, a, b) => mix(mix(s, a), b) / 4294967296, clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v, ease = t => t * t * (3 - 2 * t), r2 = v => Math.round(v * 100) / 100;
function vnoise(s, x, y) { const x0 = Math.floor(x), y0 = Math.floor(y), tx = ease(x - x0), ty = ease(y - y0), a = unit(s, x0, y0), b = unit(s, x0 + 1, y0), c = unit(s, x0, y0 + 1), d = unit(s, x0 + 1, y0 + 1); return (a + (b - a) * tx) * (1 - ty) + (c + (d - c) * tx) * ty; }
const hyp = (ax, ay, bx, by) => Math.sqrt((ax - bx) * (ax - bx) + (ay - by) * (ay - by));
function Heap(cap) { this.k = new Float64Array(cap); this.v = new Int32Array(cap); this.n = 0; }
Heap.prototype.push = function (key, val) { if (this.n === this.k.length) { const k = new Float64Array(this.n * 2), v = new Int32Array(this.n * 2); k.set(this.k); v.set(this.v); this.k = k; this.v = v; }
  const K = this.k, V = this.v; let i = this.n++; while (i > 0) { const p = (i - 1) >> 1; if (K[p] < key || (K[p] === key && V[p] < val)) break; K[i] = K[p]; V[i] = V[p]; i = p; } K[i] = key; V[i] = val; };
Heap.prototype.pop = function () { const K = this.k, V = this.v, top = V[0]; this.key = K[0]; const n = --this.n; if (n > 0) { const key = K[n], val = V[n]; let i = 0;
    for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && (K[c + 1] < K[c] || (K[c + 1] === K[c] && V[c + 1] < V[c]))) c++; if (key < K[c] || (key === K[c] && val < V[c])) break; K[i] = K[c]; V[i] = V[c]; i = c; } K[i] = key; V[i] = val; } return top; };
function crosses(px, py, qx, qy, rx, ry, sx, sy) { const d1 = (qx - px) * (ry - py) - (qy - py) * (rx - px), d2 = (qx - px) * (sy - py) - (qy - py) * (sx - px); if (!((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0))) return false;
  const d3 = (sx - rx) * (py - ry) - (sy - ry) * (px - rx), d4 = (sx - rx) * (qy - ry) - (sy - ry) * (qx - rx); return (d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0); }
const lineLen = pts => { let l = 0; for (let k = 1; k < pts.length; k++) l += hyp(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1]); return l; };

// =====================================================================================================================
// THE GROUND AS A ROAD SEES IT
// =====================================================================================================================
function setup(G0, tune) { const w = G0.w, h = G0.h, n = w * h, c = G0.cells, seed = G0.seed, biome = c.biome, river = c.river;
  const C = Object.assign({ G0, w, h, n, seed, biome, river, elev: c.elev, land: c.land, loops: 1, thick: 1 }, tune || {});
  const walk = C.walk = new Uint8Array(n), riv2 = C.riv2 = new Uint8Array(n), nearRiv = C.nearRiv = new Uint8Array(n), base = C.base = new Float32Array(n), wet = i => biome[i] === B.sea || biome[i] === B.ice;
  for (let i = 0; i < n; i++) { walk[i] = biome[i] >= 3 ? 1 : 0; riv2[i] = river[i] >= 2 ? 1 : 0; }
  for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) { const i = y * w + x; if (riv2[i]) for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) nearRiv[i + dy * w + dx] = 1; }
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (!walk[i]) continue; let shore = 0, bank = 0; for (let d = 0; d < 8; d++) { const j = i + DY[d] * w + DX[d]; if (wet(j)) shore = 1; if (riv2[j]) bank = 1; }
      base[i] = TOIL[biome[i]] * (.8 + .32 * vnoise(seed + 901, x / 9, y / 9) + .14 * vnoise(seed + 902, x / 3.3, y / 3.3)) * (nearRiv[i] && !bank ? .86 : 1) + (river[i] === 1 ? .7 : 0) + (shore ? .3 : 0) + (bank ? .15 : 0); }
  // where the cell of a road is drawn: its middle, until the lines are eased at the end. Fixed sites and the ends of gates keep their own place
  C.px = new Float64Array(n); C.py = new Float64Array(n); for (let i = 0; i < n; i++) { C.px[i] = i % w + .5 + (unit(seed + 911, i, 0) - .5) * .44; C.py[i] = Math.floor(i / w) + .5 + (unit(seed + 911, i, 1) - .5) * .44; }
  C.cls = new Uint8Array(n).fill(NONE); C.link = new Uint8Array(n * 8).fill(NONE); C.old = new Uint8Array(n * 8); C.oline = new Int32Array(n); C.oord = new Int32Array(n); C.olines = []; C.deg = new Uint8Array(n); C.near = new Uint8Array(n); C.node = new Uint8Array(n); C.pin = new Uint8Array(n); C.siteAt = new Int32Array(n).fill(-1);
  C.heap = new Heap(4096); C.dist = new Float64Array(n); C.prev = new Int32Array(n); C.via = new Int32Array(n); C.stamp = new Int32Array(n); C.tick = 0; C.d2 = new Float32Array(n); C.s2 = new Int32Array(n); C.tick2 = 0;
  // the rivers that must be crossed at a gate, kept by the squares they pass through
  const RB = 2, rbw = Math.ceil(w / RB), rbox = new Map(), bar = (a, b) => { const seg = [a[0], a[1], b[0], b[1]]; for (let y = Math.floor(Math.min(a[1], b[1]) / RB); y <= Math.floor(Math.max(a[1], b[1]) / RB); y++) for (let x = Math.floor(Math.min(a[0], b[0]) / RB); x <= Math.floor(Math.max(a[0], b[0]) / RB); x++) { const key = y * rbw + x; if (!rbox.has(key)) rbox.set(key, []); rbox.get(key).push(seg); } };
  for (const r of G0.rivers) if (r.width >= 2) for (let k = 1; k < r.pts.length; k++) bar(r.pts[k - 1], r.pts[k]);
  C.cuts = (ax, ay, bx, by) => { for (let y = Math.floor(Math.min(ay, by) / RB); y <= Math.floor(Math.max(ay, by) / RB); y++) for (let x = Math.floor(Math.min(ax, bx) / RB); x <= Math.floor(Math.max(ax, bx) / RB); x++) { const l = rbox.get(y * rbw + x); if (l) for (const s of l) if (crosses(ax, ay, bx, by, s[0], s[1], s[2], s[3])) return true; } return false; };
  // the sites: those the geography fixed, first; the open ones are added later. { cell, x, y, old (the fixed site, or null), land }
  C.sites = []; C.cellOf = (x, y) => Math.floor(y) * w + Math.floor(x); C.grid = new Map(); C.GS = 4;
  C.addSite = (cell, x, y, old) => { if (!old) { x = r2(x); y = r2(y); C.px[cell] = x; C.py[cell] = y; } const id = C.sites.length, p = { id, cell, x, y, old: old || null, land: old ? old.land : C.land[cell], skel: false }; C.sites.push(p); C.siteAt[cell] = id; C.node[cell] |= 1; C.pin[cell] = 1; const key = Math.floor(y / C.GS) * 1024 + Math.floor(x / C.GS); if (!C.grid.has(key)) C.grid.set(key, []); C.grid.get(key).push(id); return p; };
  C.moveSite = (p, cell) => { const key = q => Math.floor(q.y / C.GS) * 1024 + Math.floor(q.x / C.GS), was = C.grid.get(key(p)); was.splice(was.indexOf(p.id), 1); C.siteAt[p.cell] = -1; C.node[p.cell] &= ~1; p.cell = cell; p.x = C.px[cell]; p.y = C.py[cell]; p.land = C.land[cell]; C.siteAt[cell] = p.id; C.node[cell] |= 1; C.pin[cell] = 1; if (!C.grid.has(key(p))) C.grid.set(key(p), []); C.grid.get(key(p)).push(p.id); };
  // every site nearer than r to a point: f(site, distance)
  C.around = (x, y, r, f) => { for (let gy = Math.floor((y - r) / C.GS); gy <= Math.floor((y + r) / C.GS); gy++) for (let gx = Math.floor((x - r) / C.GS); gx <= Math.floor((x + r) / C.GS); gx++) { const l = C.grid.get(gy * 1024 + gx); if (l) for (const id of l) { const p = C.sites[id]; if (p.dead) continue; const d = hyp(x, y, p.x, p.y); if (d < r) f(p, d); } } };
  for (const p of G0.sites) if (p.kind) { const cell = C.cellOf(p.x, p.y); C.addSite(cell, p.x, p.y, p); C.px[cell] = p.x; C.py[cell] = p.y; C.pin[cell] = 1; }
  // the gates: the crossings of the old net, each with its line
  C.gates = []; C.gatesAt = new Map(); const at = (cell, g) => { if (!C.gatesAt.has(cell)) C.gatesAt.set(cell, []); C.gatesAt.get(cell).push(g); };
  for (const e of G0.edges) { if (!GATES.includes(e.kind)) continue; const A = G0.sites[e.a], Z = G0.sites[e.b], a = C.cellOf(A.x, A.y), b = C.cellOf(Z.x, Z.y); let sea = 0, ice = 0, peaks = 0, rw = 0;
    for (let k = 0; k + 1 < e.pts.length; k++) { const [ax, ay] = e.pts[k], [bx, by] = e.pts[k + 1], m = Math.max(1, Math.ceil(hyp(ax, ay, bx, by) * 2)); for (let j = 0; j <= m; j++) { const i = C.cellOf(ax + (bx - ax) * j / m, ay + (by - ay) * j / m); if (biome[i] === B.sea) sea++; else if (biome[i] === B.ice) ice++; else if (biome[i] === B.peaks) peaks++; if (river[i] > rw) rw = river[i]; } }
    const over = peaks ? 'peaks' : sea ? 'water' : ice ? 'ice' : 'river', len = lineLen(e.pts), id = C.gates.length;
    const cost = e.kind === 'bridge' ? 1 + len : e.kind === 'ford' ? 3 + len : e.kind === 'ferry' ? (over === 'river' ? 7 + len : 5 + 1.1 * len) : over === 'peaks' ? 4 + 1.8 * len : 4 + 1.5 * len;
    C.gates.push({ id, a, b, pts: e.pts.map(p => [p[0], p[1]]), kind: e.kind, main: !!e.main, over, rw, len, cost, use: NONE }); at(a, id); at(b, id);
    for (const [cell, p] of [[a, A], [b, Z]]) { C.px[cell] = p.x; C.py[cell] = p.y; C.pin[cell] = 1; C.node[cell] |= 1; }
    // no road crosses the line of a crossing, as none crosses a river
    for (let k = 1; k < e.pts.length; k++) { bar(e.pts[k - 1], e.pts[k]); const x = Math.floor(e.pts[k][0]), y = Math.floor(e.pts[k][1]); for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (x + dx >= 0 && y + dy >= 0 && x + dx < w && y + dy < h) nearRiv[(y + dy) * w + x + dx] = 1; } }
  return C; }

// =====================================================================================================================
// THE CHEAPEST WAY
// =====================================================================================================================
// is a node (a site, the end of a gate, a fork) within two cells of r, other than r itself?
function nodeNear(C, r) { const w = C.w; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if ((dx || dy) && C.node[r + dy * w + dx]) return true; return false; }
// From the cells `from`, outward by cost, until target(cell) holds: returns that cell, or -1. With no target, it reaches everything (read C.dist where C.stamp is C.tick).
// o: { gates: false (none), noGate (all but this one), inside (a mask of the cells that may be used), max (cost) }
function search(C, from, target, o) { o = o || {}; const { w, walk, riv2, base, elev, cls, link, near, node, heap, dist, prev, via, stamp, px, py, nearRiv, oline, oord } = C, t = ++C.tick, inside = o.inside || null, max = o.max || 1e18;
  heap.n = 0; for (const s of from) { dist[s] = 0; prev[s] = -1; via[s] = -1; stamp[s] = t; heap.push(0, s); }
  const f = i => cls[i] < NONE ? EASE[cls[i]] : near[i] ? 2 : 1;
  // what one step from a to its neighbour b in direction d costs, or -1 where there is none
  let along = false; const step = (a, b, d) => { if (!walk[b] || riv2[b] || (inside && !inside[b])) return -1;
    if (d & 1) { const c1 = a + DX[d], c2 = a + DY[d] * w; if (!walk[c1] || !walk[c2]) return -1; if (cls[c1] < NONE && cls[c2] < NONE && link[c1 * 8 + DIR[(DY[d] + 1) * 3 - DX[d] + 1]] < NONE) return -1; }   // no step over a corner of water or rock, and none across a road that runs the other diagonal
    if ((nearRiv[a] || nearRiv[b]) && C.cuts(px[a], py[a], px[b], py[b])) return -1;
    const de = Math.abs(elev[a] - elev[b]), ra = cls[a] < NONE, rb = cls[b] < NONE; along = oline[a] && oline[a] === oline[b] && Math.abs(oord[a] - oord[b]) === 1; let k = (d & 1 ? R2 : 1) * (base[a] + base[b]) * .5 * (along ? Math.min(.5, (f(a) + f(b)) * .5) : (f(a) + f(b)) * .5) + (30 * de + 1500 * de * de) * ((ra && rb) || along ? .5 : 1);
    // leaving a road or joining one makes a fork: best at a site or a fork that is there, and never just beside one
    if (ra !== rb) { const r = ra ? a : b; k += node[r] ? 0 : nodeNear(C, r) ? 5 : 1.2; } else if (ra && link[a * 8 + d] === NONE) k += (node[a] ? 0 : 3) + (node[b] ? 0 : 3);
    return k; };
  while (heap.n) { const a = heap.pop(), da = heap.key; if (da > dist[a]) continue; if (da > max) break; if (target && target(a)) return a;
    for (let d = 0; d < 8; d++) { const b = a + DY[d] * w + DX[d], k = step(a, b, d); if (k < 0) continue; const nd = da + k; if (stamp[b] !== t || nd < dist[b]) { stamp[b] = t; dist[b] = nd; prev[b] = a; via[b] = -1; heap.push(nd, b); } }
    for (let m = 0; m < 8; m++) { const M = KNIGHT[m], b = a + M.dy * w + M.dx; if (!walk[b] || riv2[b]) continue; const m1 = a + M.s[1] * w + M.s[0], m2 = a + M.g[1] * w + M.g[0];
      let k1 = step(a, m1, M.sd); if (k1 >= 0) { const k = step(m1, b, M.gd); k1 = k < 0 ? -1 : k1 + k; } let q1 = step(a, m2, M.gd); if (q1 >= 0) { const k = step(m2, b, M.sd); q1 = k < 0 ? -1 : q1 + k; }
      if (k1 < 0 && q1 < 0) continue; const first = q1 < 0 || (k1 >= 0 && k1 <= q1), nd = da + (first ? k1 : q1) * (R5 / (1 + R2));   // the straight line is shorter than its two steps
      if (stamp[b] !== t || nd < dist[b]) { stamp[b] = t; dist[b] = nd; prev[b] = a; via[b] = first ? m1 : m2; heap.push(nd, b); } }
    if (o.gates !== false) { const gs = C.gatesAt.get(a); if (gs) for (const g of gs) { if (g === o.noGate) continue; const X = C.gates[g], b = X.a === a ? X.b : X.a; if (inside && !inside[b]) continue; const nd = da + X.cost * (X.use < NONE ? .6 : 1);
        if (stamp[b] !== t || nd < dist[b]) { stamp[b] = t; dist[b] = nd; prev[b] = a; via[b] = -2 - g; heap.push(nd, b); } } } }
  return -1; }
// the way the last search found to `end`: cells in order from the source; a gate between two cells stands as -2 - its id
function trail(C, end) { const rev = [end]; for (let b = end; C.prev[b] >= 0; b = C.prev[b]) { const v = C.via[b]; if (v !== -1) rev.push(v); rev.push(C.prev[b]); } return rev.reverse(); }
const roughShare = (C, T) => { let r = 0, c = 0; for (const v of T) if (v >= 0) { c++; r += ROUGH[C.biome[v]]; } return c ? r / c : 0; };
const trailLen = (C, T) => { let l = 0, last = -1; for (const v of T) { if (v < 0) { l += C.gates[-2 - v].len; last = -1; continue; } if (last >= 0) l += (last % C.w !== v % C.w && Math.floor(last / C.w) !== Math.floor(v / C.w)) ? R2 : 1; last = v; } return l; };
// a trail becomes road of class k: its cells and the links between them; where a road was already, the better class stays. Returns how many cells are new
function commit(C, T, k) { const w = C.w; let fresh = 0, last = -1; for (const v of T) { if (v < 0) { const X = C.gates[-2 - v]; if (k < X.use) X.use = k; last = -1; continue; }
    if (C.cls[v] === NONE) { fresh++; for (let d = 0; d < 8; d++) C.near[v + DY[d] * w + DX[d]]++; } if (k < C.cls[v]) C.cls[v] = k;
    if (last >= 0) { const d = DIR[(Math.floor(v / w) - Math.floor(last / w) + 1) * 3 + (v % w) - (last % w) + 1], e = (d + 4) & 7; if (C.oline[last] && C.oline[last] === C.oline[v] && Math.abs(C.oord[last] - C.oord[v]) === 1) { C.old[last * 8 + d] = 1; C.old[v * 8 + e] = 1; } if (C.link[last * 8 + d] === NONE) { C.deg[last]++; C.deg[v]++; if (C.deg[last] > 2) C.node[last] |= 2; if (C.deg[v] > 2) C.node[v] |= 2; } if (k < C.link[last * 8 + d]) { C.link[last * 8 + d] = k; C.link[v * 8 + e] = k; } }
    last = v; } return fresh; }
// a road of class k (a number, or a function of the trail) from a to b; from a to the nearest road when b is null. Returns the trail, or null where no way is found
function route(C, a, b, k, o) { const end = search(C, [a], b == null ? c => C.cls[c] < NONE : c => c === b, o); if (end < 0) return null; const T = trail(C, end); commit(C, T, typeof k === 'function' ? k(T) : k); return T; }
// how far it is from a to b along the roads that are laid, in cells; more than `bound` is not looked for (returns Infinity)
function netLen(C, a, b, bound) { const { w, link, heap, d2, s2 } = C, t = ++C.tick2; heap.n = 0; d2[a] = 0; s2[a] = t; heap.push(0, a);
  while (heap.n) { const v = heap.pop(), dv = heap.key; if (dv > d2[v] + 1e-6) continue; if (v === b) return dv; if (dv > bound) break;
    for (let d = 0; d < 8; d++) { if (link[v * 8 + d] === NONE) continue; const u = v + DY[d] * w + DX[d], nd = dv + (d & 1 ? R2 : 1); if (s2[u] !== t || nd < d2[u]) { s2[u] = t; d2[u] = nd; heap.push(nd, u); } }
    const gs = C.gatesAt.get(v); if (gs) for (const g of gs) { const X = C.gates[g]; if (X.use === NONE) continue; const u = X.a === v ? X.b : X.a, nd = dv + X.len; if (s2[u] !== t || nd < d2[u]) { s2[u] = t; d2[u] = nd; heap.push(nd, u); } } }
  return Infinity; }

// =====================================================================================================================
// THE ROADS OF THE REALMS: great roads, roads, and the ways to the crossings
// =====================================================================================================================
// The straight roads of the dead empire: one through every land that is named after one, along the length of the land and some way beyond it.
// Where a river, water or rock breaks it, it ends. What the living roads use of it is a road still; the rest is laid down as a relic (see net).
function oldRoads(C) { const { w, h, n, land, walk, riv2, seed, cls, link } = C, L = C.G0.lands;
  L.forEach((l, k) => { if (l.kind !== 'old-road') return; let sx = 0, sy = 0, m = 0; for (let i = 0; i < n; i++) if (land[i] === k) { sx += i % w + .5; sy += Math.floor(i / w) + .5; m++; } if (!m) return; const cx = sx / m, cy = sy / m; let a = 0, b = 0, c = 0;
    for (let i = 0; i < n; i++) if (land[i] === k) { const dx = i % w + .5 - cx, dy = Math.floor(i / w) + .5 - cy; a += dx * dx; b += dx * dy; c += dy * dy; }
    const th = .5 * Math.atan2(2 * b, a - c) + (unit(seed + 941, k, 2) - .5) * .5, ux = Math.cos(th), uy = Math.sin(th); let lo = 0, hi = 0; for (let i = 0; i < n; i++) if (land[i] === k) { const t = (i % w + .5 - cx) * ux + (Math.floor(i / w) + .5 - cy) * uy; if (t < lo) lo = t; if (t > hi) hi = t; }
    const far = side => 3 + Math.floor(Math.pow(unit(seed + 941, k, side), 2) * 30), t0 = lo - far(0), t1 = hi + far(1), flat = Math.abs(ux) >= Math.abs(uy), cells = [], pos = [];
    // the cells of the line: one to a column where it runs flat, one to a row where it runs steep
    if (flat) { const xa = clamp(Math.round(cx + Math.min(t0 * ux, t1 * ux)), 3, w - 4), xb = clamp(Math.round(cx + Math.max(t0 * ux, t1 * ux)), 3, w - 4); for (let x = xa; x < xb; x++) { const X = x + .5, Y = cy + (X - cx) * uy / ux; if (Y < 3 || Y > h - 4) continue; cells.push(Math.floor(Y) * w + x); pos.push([r2(X), r2(Y)]); } }
    else { const ya = clamp(Math.round(cy + Math.min(t0 * uy, t1 * uy)), 3, h - 4), yb = clamp(Math.round(cy + Math.max(t0 * uy, t1 * uy)), 3, h - 4); for (let y = ya; y < yb; y++) { const Y = y + .5, X = cx + (Y - cy) * ux / uy; if (X < 3 || X > w - 4) continue; cells.push(y * w + Math.floor(X)); pos.push([r2(X), r2(Y)]); } }
    const good = i => walk[i] && !riv2[i] && land[i] >= 0 && !C.oline[i], at = j => C.pin[cells[j]] ? [C.px[cells[j]], C.py[cells[j]]] : pos[j];
    const joins = j => { const p = cells[j - 1], q = cells[j]; if (!good(p) || !good(q)) return false; const dx = q % w - p % w, dy = Math.floor(q / w) - Math.floor(p / w); if (Math.abs(dx) > 1 || Math.abs(dy) > 1) return false;
      if (dx && dy) { const c1 = p + dx, c2 = p + dy * w; if (!walk[c1] || !walk[c2]) return false; } const A = at(j - 1), Z = at(j); return !C.cuts(A[0], A[1], Z[0], Z[1]); };
    // from the middle of the land outward, each way, until a gap too wide to have been bridged
    let mid = 0, md = 1e9; cells.forEach((cell, j) => { const d = hyp(pos[j][0], pos[j][1], cx, cy); if (d < md) { md = d; mid = j; } }); let from = mid, to = mid;
    for (let j = mid + 1, gap = 0; j < cells.length; j++) { if (joins(j)) { gap = 0; to = j; } else if (++gap > 3) break; } for (let j = mid, gap = 0; j > 0; j--) { if (joins(j)) { gap = 0; from = j - 1; } else if (++gap > 3) break; }
    let piece = [from]; const lay = () => { if (piece.length < 6) return; const id = C.olines.length + 1, T = piece.map(j => cells[j]); piece.forEach((j, o) => { const cell = cells[j]; if (!C.pin[cell]) { C.px[cell] = pos[j][0]; C.py[cell] = pos[j][1]; C.pin[cell] = 1; } C.oline[cell] = id; C.oord[cell] = o; }); C.olines.push(T); };
    for (let j = from + 1; j <= to; j++) { if (joins(j)) piece.push(j); else { lay(); piece = [j]; } } lay(); }); }
// a road of class k from site a to site b that calls at the towns and villages it would pass close by, where that is no great way round
function through(C, a, b, k) { const cost = (p, q) => { const end = search(C, [p.cell], c => c === q.cell); return end < 0 ? null : [C.dist[end], trail(C, end)]; }, whole = cost(a, b); if (!whole) return false; const by = [];
  whole[1].forEach((c, i) => { if (c < 0) return; C.around(c % C.w + .5, Math.floor(c / C.w) + .5, 4, (p, d) => { if (p === a || p === b || !p.old || p.old.kind !== 'town' || d > (p.old.sub === 'village' ? 1.8 : 2.8)) return; const was = by.find(q => q[0] === p); if (!was) by.push([p, i, d]); else if (d < was[2]) { was[1] = i; was[2] = d; } }); });
  by.sort((p, q) => p[1] - q[1]); let cur = a, rest = whole[0];
  for (const [t] of by) { const there = cost(cur, t); if (!there) continue; const on = cost(t, b); if (!on || there[0] + on[0] > 1.3 * rest + 2) continue; commit(C, there[1], k); cur = t; rest = on[0]; }
  const last = cost(cur, b); if (last) commit(C, last[1], k); return true; }

function skeleton(C) { const S = C.sites, n = C.n, L = C.G0.lands, cities = S.filter(p => p.old.sub === 'city'), towns = S.filter(p => p.old.sub === 'town'), villages = S.filter(p => p.old.sub === 'village'), seats = S.filter(p => p.old.kind === 'lord');
  // how dear the way is from every city to every cell
  const D = cities.map(p => { search(C, [p.cell], null); const d = new Float64Array(n).fill(1e18); for (let i = 0; i < n; i++) if (C.stamp[i] === C.tick) d[i] = C.dist[i]; return d; }), far = (i, p) => D[i][p.cell];
  // great roads: every city to its two nearest (a third if it is hardly further), and none left out
  const pairs = new Map(), pair = (i, j) => pairs.set(Math.min(i, j) * 64 + Math.max(i, j), [Math.min(i, j), Math.max(i, j)]);
  cities.forEach((p, i) => { const o = cities.map((q, j) => j).filter(j => j !== i && far(i, cities[j]) < 1e17).sort((a, b) => far(i, cities[a]) - far(i, cities[b]) || a - b); o.slice(0, 2).forEach(j => pair(i, j)); if (o.length > 2 && far(i, cities[o[2]]) < 1.35 * far(i, cities[o[1]])) pair(i, o[2]); });
  { const inTree = new Set([0]); while (inTree.size < cities.length) { let best = null; for (const i of inTree) cities.forEach((q, j) => { if (inTree.has(j)) return; const d = far(i, q); if (d < 1e17 && (!best || d < best[0])) best = [d, i, j]; }); if (!best) break; pair(best[1], best[2]); inTree.add(best[2]); } }
  const list = [...pairs.values()].sort((a, b) => far(a[0], cities[a[1]]) - far(b[0], cities[b[1]]) || a[0] - b[0] || a[1] - b[1]);
  for (const [i, j] of list) { const whole = far(i, cities[j]), by = towns.filter(t => far(i, t) + far(j, t) <= 1.1 * whole).sort((a, b) => far(i, a) - far(i, b) || a.id - b.id), chain = [cities[i], ...by, cities[j]];
    for (let k = 0; k + 1 < chain.length; k++) through(C, chain[k], chain[k + 1], 0); }
  // roads: a town off the great roads goes to the nearest road, and to its two nearest neighbours where no road serves
  const nearCity = p => Math.min(...D.map(d => d[p.cell])), big = cities.concat(towns), off = towns.filter(t => C.cls[t.cell] === NONE).sort((a, b) => nearCity(a) - nearCity(b) || a.id - b.id);
  for (const t of off) route(C, t.cell, null, 1);
  for (const t of off) { const nb = big.filter(q => q !== t && hyp(q.x, q.y, t.x, t.y) < 70).sort((a, b) => hyp(a.x, a.y, t.x, t.y) - hyp(b.x, b.y, t.x, t.y) || a.id - b.id).slice(0, 2); for (const q of nb) through(C, t, q, 1); }
  // the old bridges, ferries and passes of the main roads keep a road
  const civil = ['market-town', 'garrison', 'pilgrim-road', 'old-road'], rough = T => roughShare(C, T) >= .5;
  const gate = X => { const k = X.main ? 1 : X.kind === 'bridge' ? 1 : 2; let got = X.use < NONE; for (const end of [X.a, X.b]) { if (C.cls[end] < NONE) continue; const T = route(C, end, null, T => X.main || !rough(T) ? k : 3, { noGate: X.id }); if (T) got = true; }
    if (C.cls[X.a] < NONE && C.cls[X.b] < NONE && X.use === NONE) { X.use = X.main || X.kind === 'bridge' ? k : Math.max(k, Math.min(C.cls[X.a], C.cls[X.b], 3)); if (C.cls[X.a] > X.use) C.cls[X.a] = X.use; if (C.cls[X.b] > X.use) C.cls[X.b] = X.use; } return got; };
  for (const X of C.gates) if (X.main && X.use === NONE) gate(X);
  // villages go to their market by a road, or by a track where the country is rough; strongholds by what their land is
  for (const v of villages) if (C.cls[v.cell] === NONE) route(C, v.cell, null, T => rough(T) ? 2 : 1);
  for (const p of seats) if (C.cls[p.cell] === NONE) route(C, p.cell, null, T => civil.includes(L[p.land].kind) ? (rough(T) ? 2 : 1) : rough(T) ? 3 : 2);
  for (const X of C.gates) if (X.use === NONE) gate(X);
  for (const p of S) if (C.cls[p.cell] === NONE) route(C, p.cell, null, 2);   // a keeper of a crossing whose gate could not be reached from its side
  for (const p of S) p.skel = true; }
// =====================================================================================================================
// THE OPEN SITES: where they happen to be, and the tracks and paths that reach them
// =====================================================================================================================
// how far every cell lies from the nearest cell where test holds (two sweeps)
function spread(C, test) { const { w, h, n } = C, d = new Float32Array(n); for (let i = 0; i < n; i++) d[i] = test(i) ? 0 : 1e9;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + R2, d[i - w + 1] + R2); }
  for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) { const i = y * w + x; d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + R2, d[i + w - 1] + R2); } return d; }
function quotas(C) { const { n, G0, biome, walk, land } = C, L = G0.lands, SMALL = ['catacomb', 'mine', 'ferry', 'fallen-hall'], MIDDLE = ['standing-stones', 'ice-road'];
  const sum = L.map(() => 0), cnt = L.map(() => 0); for (let i = 0; i < n; i++) if (walk[i] && land[i] >= 0) { sum[land[i]] += THICK[biome[i]]; cnt[land[i]]++; }
  const dens = L.map((l, k) => cnt[k] ? sum[k] / cnt[k] : 1), fixed = L.map(() => 0); for (const p of C.sites) if (p.old) fixed[p.land]++;
  const raw = L.map((l, k) => l.sites.length * dens[k]), all = L.reduce((s, l) => s + l.sites.length, 0), norm = all / raw.reduce((s, v) => s + v, 0) * C.thick;
  // least: what a land must have (12 sites, and room for its fights beside its towns and seats); want: what it is given if the country has the places for them
  C.dens = dens; C.fixedIn = fixed; C.least = L.map((l, k) => Math.max(12, Math.ceil((fixed[k] + 4.5) / .6))); C.want = L.map((l, k) => { const cap = SMALL.includes(l.kind) ? 18 : MIDDLE.includes(l.kind) ? 30 : 45; return clamp(Math.round(raw[k] * norm), Math.min(C.least[k], cap), cap); }); C.have = fixed.slice(); }
function settle(C) { const { w, h, n, seed, G0, biome, walk, riv2, land, cls } = C, S = C.sites, sd = mix(seed, 921), L = G0.lands, cx = i => i % w + .5, cy = i => Math.floor(i / w) + .5;
  const usable = i => walk[i] && !riv2[i] && land[i] >= 0 && C.siteAt[i] < 0 && !C.gatesAt.has(i), cells = L.map(() => []); for (let i = 0; i < n; i++) if (walk[i] && land[i] >= 0) cells[land[i]].push(i);
  // how thickly people sit: by the ground, round the towns, and in clumps that follow nothing but chance
  const pull = new Float32Array(n), dense = C.dense = new Float32Array(n);
  for (const p of S) { if (!p.old || p.old.kind !== 'town') continue; const R = p.old.sub === 'city' ? 11 : p.old.sub === 'town' ? 8 : 5, amp = p.old.sub === 'city' ? 3.4 : p.old.sub === 'town' ? 2.4 : 1.5;
    for (let y = Math.floor(p.y - R); y <= p.y + R; y++) for (let x = Math.floor(p.x - R); x <= p.x + R; x++) { const d = hyp(x + .5, y + .5, p.x, p.y) / R; if (d < 1) pull[y * w + x] += amp * (1 - d) * (1 - d); } }
  for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) { const i = y * w + x; if (!walk[i]) continue; const v = .62 * vnoise(sd + 1, x / 16, y / 16) + .38 * vnoise(sd + 2, x / 6.5, y / 6.5), c = clamp((v - .32) / .36, 0, 1); dense[i] = THICK[biome[i]] * (.1 + 2 * Math.pow(c, 2.4) + .6 * Math.min(1, pull[i])) * (1 + pull[i]); }
  const room = (x, y, r) => { let ok = true; C.around(x, y, r, () => { ok = false; }); return ok; };
  // where a site would stand in a cell: on the road, if the cell has one; else somewhere in the cell
  const sx = cell => cls[cell] < NONE || C.pin[cell] ? C.px[cell] : r2(cx(cell) + (unit(sd, cell, 1) - .5) * .56), sy = cell => cls[cell] < NONE || C.pin[cell] ? C.py[cell] : r2(cy(cell) + (unit(sd, cell, 2) - .5) * .56);
  const put = cell => { const on = cls[cell] < NONE, x = sx(cell), y = sy(cell); C.px[cell] = x; C.py[cell] = y;
    const p = C.addSite(cell, x, y, null); p.skel = on && cls[cell] <= 1; C.have[p.land]++; return p; };
  // how dear the way to the roads is from every cell, and how far it is
  const reckon = () => { const roads = []; for (let i = 0; i < n; i++) if (cls[i] < NONE) roads.push(i); search(C, roads, null); const d = new Float32Array(n).fill(1e9); for (let i = 0; i < n; i++) if (C.stamp[i] === C.tick) d[i] = C.dist[i]; return d; };
  // each lone site is joined to the nearest road: a track over open ground, a path through rough ground; the nearest first, so the far ones hang on the near ones
  const join = toNet => { const lone = S.filter(p => !p.old && !p.dead && cls[p.cell] === NONE).sort((a, b) => toNet[a.cell] - toNet[b.cell] || a.id - b.id);
    for (const p of lone) { if (cls[p.cell] < NONE) continue; if (!route(C, p.cell, null, T => roughShare(C, T) >= .5 ? 3 : 2)) { p.dead = true; C.siteAt[p.cell] = -1; C.node[p.cell] &= ~1; C.have[p.land]--; } } };
  // a site at every gate that has no keeper: at a ford, a bridge, the landing of a ferry, the foot of a pass
  for (const X of C.gates) { if (X.use === NONE) continue; const ends = [X.a, X.b].filter(e => C.siteAt[e] < 0 && land[e] >= 0), want = X.len > 8 ? 2 : C.siteAt[X.a] >= 0 || C.siteAt[X.b] >= 0 ? 0 : 1, free = e => { let m = 1e9; C.around(C.px[e], C.py[e], 9, (p, d) => { if (d < m) m = d; }); return m; };
    ends.sort((a, b) => free(b) - free(a) || a - b); let k = 0; for (const e of ends) { if (k >= want) break; if (free(e) < APART) continue; put(e); k++; } }
  // a crossing that no road came to from one side (it leads to a corner of the land that has no other way in): a site at its far end, so that it leads somewhere
  for (const X of C.gates) { if (X.use < NONE || land[X.a] < 0 || land[X.b] < 0) continue; let any = false; for (const e of [X.a, X.b]) { if (C.siteAt[e] >= 0 || cls[e] < NONE) continue; let m = 1e9; C.around(C.px[e], C.py[e], 9, (p, d) => { if (d < m) m = d; }); if (m >= APART) { put(e); any = true; } }
    if (any) commit(C, [X.a, -2 - X.id, X.b], X.kind === 'bridge' ? 1 : ROUGH[biome[X.a]] ? 3 : 2); }
  // the far places: a mine, a chapel, a ruin, a steading, each well away from any road, and the ways that were trodden to them
  let toNet = reckon(), toRoad = spread(C, i => cls[i] < NONE);
  L.forEach((l, k) => { const want = Math.round((C.want[k] - C.have[k]) * (C.dens[k] < .8 ? .16 : .09)); if (want <= 0) return; const order = [];
    for (const i of cells[k]) { if (!usable(i) || toNet[i] >= 1e9 || toRoad[i] < 5) continue; order.push([-Math.log(Math.max(1e-12, unit(sd, i, 5))) / (Math.min(toRoad[i], 14) * (.4 + vnoise(sd + 3, (i % w) / 5, Math.floor(i / w) / 5))), i]); }
    order.sort((a, b) => a[0] - b[0] || a[1] - b[1]); let got = 0; for (const [, i] of order) { if (got >= want) break; if (!room(sx(i), sy(i), 6.5)) continue; put(i); got++; } });
  join(toNet);
  // the others, land by land: along the roads and near them, drawn by their weight, each with the room that the country leaves it. Where a land does not fill, the room is narrowed
  toNet = reckon(); toRoad = spread(C, i => cls[i] < NONE); const ON = [4.5, 4, 3, 3], LEAST = [4.4, 3.6, APART, APART]; C.spare = L.map(() => 0);
  L.forEach((l, k) => { let open = C.want[k] - C.have[k]; const hold = Math.round(open * .1); open -= hold; C.spare[k] = hold; if (open <= 0) return; const cand = [];
    for (const i of cells[k]) { if (!usable(i) || toNet[i] >= 1e9) continue; const on = cls[i] < NONE, d = toRoad[i]; if (!on && (d < APART + .1 || d > 6)) continue;
      const wood = biome[i] === B.forest, edge = (biome[i - 1] === B.forest) !== wood || (biome[i + 1] === B.forest) !== wood || (biome[i - w] === B.forest) !== wood || (biome[i + w] === B.forest) !== wood;
      const wt = dense[i] * (on ? ON[cls[i]] * (C.node[i] & 2 ? 2.5 : 1) : .12 * (1 - .7 * (d - APART) / (6 - APART))) * (edge ? 1.5 : 1); cand.push([-Math.log(Math.max(1e-12, unit(sd, i, 3))) / wt, i]); }
    cand.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    // one pass, in the order of the draw, at the widest room at which the land fills: so the thick places fill first and thickly, and what is thin stays empty.
    // (To fill at the widest room first and then narrow it would spread the sites evenly, which is what a country does not do.)
    let got = [];
    for (const scale of [1, .8, .64, .5, .4, .32]) { got = []; for (const [, i] of cand) { if (got.length >= open) break; const on = cls[i] < NONE, r = clamp(4.6 * scale / Math.sqrt(dense[i]), on ? Math.max(APART, LEAST[cls[i]] * (pull[i] > .5 ? .75 : 1)) : APART + .4, 13), x = sx(i), y = sy(i);
        if (!room(x, y, r) || got.some(g => hyp(g[1], g[2], x, y) < r)) continue; got.push([i, x, y]); } if (got.length >= open) break; }
    for (const g of got) put(g[0]); });
  join(toNet); }

// Where a run is to begin (o.starts: [{ land, town }], by the ids of the geography that was given): an open site of that land a short way from that town, with ways enough to choose from,
// and no seat of a lord close by. The roads would not always leave such a place by themselves, so one is set: before the others, a site; after them, its ways.
function greens(C, list) { const { w, n, land, walk, riv2, cls } = C, S = C.sites, seats = S.filter(p => p.old && p.old.kind === 'lord'); C.greens = [];
  for (const g of list || []) { const town = S.find(p => p.old && p.old.id === g.town); if (!town) continue; let best = -1, bs = -1e9;
    for (let y = Math.max(2, Math.floor(town.y - 12)); y <= Math.min(C.h - 3, town.y + 12); y++) for (let x = Math.max(2, Math.floor(town.x - 12)); x <= Math.min(w - 3, town.x + 12); x++) { const i = y * w + x; if (land[i] !== g.land || !walk[i] || riv2[i] || C.siteAt[i] >= 0 || C.gatesAt.has(i) || C.oline[i]) continue;
        const X = cls[i] < NONE ? C.px[i] : x + .5, Y = cls[i] < NONE ? C.py[i] : y + .5, d = hyp(X, Y, town.x, town.y); if (d < 3 || d > 12) continue; let ok = true; C.around(X, Y, APART + .4, () => { ok = false; }); if (!ok) continue;
        let lord = 1e9; for (const q of seats) lord = Math.min(lord, hyp(X, Y, q.x, q.y)); const s = (cls[i] < NONE ? 3 : 0) + (C.deg[i] > 2 ? -2 : 0) + .5 * Math.min(lord, 22) - .6 * Math.abs(d - 4.5) + unit(C.seed + 971, i, 0); if (s > bs) { bs = s; best = i; } }
    if (best < 0) continue; if (cls[best] === NONE) { C.px[best] = best % w + .5; C.py[best] = Math.floor(best / w) + .5; } const p = C.addSite(best, C.px[best], C.py[best], null); p.green = true; C.have[p.land]++; C.greens.push(p); } }
// the ways of those sites: three at the least, and four moves at the least to any seat of a lord
function ensure(C) { const S = C.sites; let changed = 0;
  for (const p of C.greens || []) { if (p.dead) continue;
    for (let k = 0; k < 3; k++) { const N = net(C), R = reach(C, N, p), nb = new Set(R.map(r => r.to)); if (nb.size >= 3) break; const own = new Set([p.cell]); for (const r of R) for (const [s] of r.path) for (const c of s.cells) own.add(c);
      const inside = new Uint8Array(C.n).fill(1); for (const c of own) if (c !== p.cell && hyp(C.px[c], C.py[c], p.x, p.y) < 3.2) inside[c] = 0; const end = search(C, [p.cell], c => C.cls[c] < NONE && !own.has(c), { inside, max: 80, gates: false }); if (end < 0) break;
      const T = trail(C, end); commit(C, T, roughShare(C, T) >= .5 ? 3 : 2); changed++; }
    for (let k = 0; k < 5; k++) { const N = net(C), from = new Map([[p.id, null]]), q = [[p.id, 0]]; let hit = null; for (let i = 0; i < q.length && !hit; i++) { const [v, d] = q[i]; if (d >= 3) continue; for (const r of reach(C, N, S[v])) if (!from.has(r.to)) { from.set(r.to, [v, r]); q.push([r.to, d + 1]); if (S[r.to].old && S[r.to].old.kind === 'lord') { hit = r.to; break; } } }
      if (hit == null) break; let best = null; for (let v = hit; from.get(v); v = from.get(v)[0]) { const r = from.get(v)[1], cells = []; for (const [s] of r.path) if (s.gate < 0) for (let j = 1; j < s.cells.length - 1; j++) cells.push(s.cells[j]); for (const c of cells) { if (C.siteAt[c] >= 0 || C.land[c] < 0) continue; let m = 1e9; C.around(C.px[c], C.py[c], 8, (o, d) => { if (d < m) m = d; }); if (m >= APART && (!best || m > best[0])) best = [m, c]; } }
      if (!best) break; const o = C.addSite(best[1], C.px[best[1]], C.py[best[1]], null); o.skel = C.cls[best[1]] <= 1; C.have[o.land]++; changed++; } }
  return changed; }

// loops: where two sites lie close and the way round by road is long, a track or a path joins them. More of them where the land is thick with people
function loops(C) { const S = C.sites, L = C.G0.lands, cand = [], used = L.map(() => 0), share = k => clamp(.2 * C.dens[k], .08, .24) * C.loops;
  for (const a of S) { if (a.dead) continue; const R = 8 + 8 * clamp(1.1 - C.dens[a.land], 0, .6); C.around(a.x, a.y, R, (b, d) => { if (b.id > a.id && d >= 3) cand.push([unit(C.seed + 951, a.id, b.id), a.id, b.id, d]); }); }
  cand.sort((p, q) => p[0] - q[0] || p[1] - q[1] || p[2] - q[2]);
  for (const [, ia, ib, d] of cand) { const a = S[ia], b = S[ib]; if (used[a.land] >= share(a.land) * C.have[a.land] || used[b.land] >= share(b.land) * C.have[b.land]) continue;
    if (netLen(C, a.cell, b.cell, 3 * d + 6) < Infinity) continue; const end = search(C, [a.cell], c => c === b.cell, { max: (1.7 * d + 2) * 3.2 }); if (end < 0) continue;
    const T = trail(C, end); if (trailLen(C, T) > 1.7 * d + 2) continue; if (!commit(C, T, roughShare(C, T) >= .5 ? 3 : 2)) continue; used[a.land] += .5; used[b.land] += .5; } }
// =====================================================================================================================
// FROM CELLS TO STRETCHES AND EDGES
// =====================================================================================================================
// The net as it lies: stretches of road between breaks (sites, forks, ends of gates, a change of class), and for every break the stretches that leave it.
function net(C) { const { w, n, cls, link } = C, arms = new Uint8Array(n), gateArms = c => (C.gatesAt.get(c) || []).filter(g => C.gates[g].use < NONE);
  // a way that ends at nothing is taken up again; of an old road, what is taken up stays as a relic
  const count = c => { let k = 0; for (let d = 0; d < 8; d++) if (link[c * 8 + d] < NONE) k++; return k + gateArms(c).length; }, q = [];
  for (let i = 0; i < n; i++) if (cls[i] < NONE) { arms[i] = count(i); if (arms[i] <= 1 && C.siteAt[i] < 0) q.push(i); }
  for (let k = 0; k < q.length; k++) { const c = q[k]; if (cls[c] === NONE || C.siteAt[c] >= 0 || arms[c] > 1) continue; for (let d = 0; d < 8; d++) if (link[c * 8 + d] < NONE) { const u = c + DY[d] * w + DX[d], e = (d + 4) & 7; C.old[c * 8 + d] = 0; C.old[u * 8 + e] = 0; link[c * 8 + d] = NONE; link[u * 8 + e] = NONE; C.deg[c]--; C.deg[u]--; arms[u]--; if (arms[u] <= 1) q.push(u); }
    for (const g of gateArms(c)) { const X = C.gates[g], u = X.a === c ? X.b : X.a; X.use = NONE; arms[u]--; if (arms[u] <= 1) q.push(u); } cls[c] = NONE; arms[c] = 0; C.node[c] &= ~2; for (let d = 0; d < 8; d++) C.near[c + DY[d] * w + DX[d]]--; }
  const isBreak = c => { if (C.siteAt[c] >= 0 || arms[c] !== 2 || gateArms(c).length) return true; let k = -1, o = -1; for (let d = 0; d < 8; d++) if (link[c * 8 + d] < NONE) { if (k < 0) { k = link[c * 8 + d]; o = C.old[c * 8 + d]; } else if (link[c * 8 + d] !== k || C.old[c * 8 + d] !== o) return true; } return false; };
  const brk = new Uint8Array(n); for (let i = 0; i < n; i++) if (cls[i] < NONE && isBreak(i)) brk[i] = 1;
  const stretches = [], at = new Map(), hang = (c, s) => { if (!at.has(c)) at.set(c, []); at.get(c).push(s); }, done = new Uint8Array(n * 8);
  for (let i = 0; i < n; i++) { if (!brk[i]) continue; for (let d0 = 0; d0 < 8; d0++) { if (link[i * 8 + d0] === NONE || done[i * 8 + d0]) continue; const cells = [i], k = link[i * 8 + d0]; let c = i, d = d0;
      for (;;) { const u = c + DY[d] * w + DX[d]; done[c * 8 + d] = 1; done[u * 8 + ((d + 4) & 7)] = 1; cells.push(u); if (brk[u]) break; let nd = -1; for (let e = 0; e < 8; e++) if (e !== ((d + 4) & 7) && link[u * 8 + e] < NONE) nd = e; c = u; d = nd; }
      const s = { id: stretches.length, a: i, b: cells[cells.length - 1], cells, k, gate: -1, old: !!C.old[i * 8 + d0] }; stretches.push(s); hang(s.a, s); if (s.b !== s.a) hang(s.b, s); } }
  for (const X of C.gates) if (X.use < NONE) { const s = { id: stretches.length, a: X.a, b: X.b, cells: [X.a, X.b], k: X.kind === 'bridge' ? Math.min(X.use, 1) : X.use, gate: X.id, old: false }; stretches.push(s); hang(X.a, s); hang(X.b, s); }
  return { stretches, at, brk, arms }; }
// every site that a site reaches along the roads without passing another site: [{ to (site), path: [[stretch, reversed], ...], forks }]. A fork without a site is passed through.
function reach(C, N, p) { const out = [], go = (cell, from, path, forks) => { for (const s of N.at.get(cell) || []) { if (s === from || path.some(q => q[0] === s)) continue; const rev = s.b === cell && s.a !== cell, far = rev ? s.a : s.b, next = path.concat([[s, rev]]), t = C.siteAt[far];
      if (t >= 0) { if (t !== p.id) out.push({ to: t, path: next, forks }); } else if (forks < 4) go(far, s, next, forks + 1); } }; go(p.cell, null, [], 0); return out; }
const stretchLen = (C, s) => { if (s.gate >= 0) return C.gates[s.gate].len; let l = 0; for (let k = 1; k < s.cells.length; k++) l += hyp(C.px[s.cells[k - 1]], C.py[s.cells[k - 1]], C.px[s.cells[k]], C.py[s.cells[k]]); return l; };

// the kind a gate has now: a road makes a bridge of a ford; a bridge stays a bridge whatever uses it, and a ferry a ferry, for the river there is too wide for a bridge
const gateKind = X => X.kind === 'ford' && X.use <= 1 ? 'bridge' : X.kind;
// the days a stretch takes: its length by the speed of its class, slower over rough ground; a gate by what it is
function stretchDays(C, s) { if (s.gate >= 0) { const X = C.gates[s.gate], kind = gateKind(X); return kind === 'bridge' ? X.len / SPEED[s.k] : kind === 'ford' ? .5 + X.len / SPEED[s.k] : kind === 'ferry' ? (X.over === 'river' ? 1.3 + X.len / 6 : 1 + X.len / 10) : X.over === 'peaks' ? X.len / 2.3 : X.len / 3.2; }
  let t = 0; for (let k = 1; k < s.cells.length; k++) { const a = s.cells[k - 1], b = s.cells[k]; t += hyp(C.px[a], C.py[a], C.px[b], C.py[b]) / SPEED[s.k] * (1 + DRAG[s.k] * (SLOW[C.biome[a]] + SLOW[C.biome[b]]) * .5); } return t; }

// sites at forks, and on the long legs: until every land has what it should, no way is longer than a few days, and no site has more ways than a hand of fingers
function fill(C) { const { w } = C, S = C.sites, L = C.G0.lands; let added = 0;
  const free = (cell, r) => { let ok = C.siteAt[cell] < 0 && C.land[cell] >= 0; if (ok) C.around(C.px[cell], C.py[cell], r, () => { ok = false; }); return ok; };
  const put = cell => { const p = C.addSite(cell, C.px[cell], C.py[cell], null); p.skel = C.cls[cell] <= 1; C.have[p.land]++; added++; return p; };
  let N = net(C);
  // a fork without a site, and an open site on the road a few steps from it: the site stands at the fork
  { const moved = new Set(); for (const [cell, list] of N.at) { if (C.siteAt[cell] >= 0 || list.length < 3 || C.gatesAt.has(cell) || C.land[cell] < 0) continue; let best = null;
      for (const s of list) { if (s.gate >= 0 || s.cells.length > 4) continue; const other = s.a === cell ? s.b : s.a, id = C.siteAt[other]; if (id < 0 || moved.has(id)) continue; const p = S[id]; if (p.old || (N.at.get(other) || []).length > 2 || C.gatesAt.has(other)) continue; if (!best || s.cells.length < best[1]) best = [p, s.cells.length]; }
      if (!best) continue; const p = best[0]; let ok = true; C.around(C.px[cell], C.py[cell], APART, q => { if (q !== p) ok = false; }); if (!ok) continue; moved.add(p.id); C.have[p.land]--; C.moveSite(p, cell); C.have[p.land]++; }
    if (moved.size) N = net(C); }
  // forks: a crossroads always; the others where the land still wants sites, the loneliest first
  const forks = []; for (const [cell, list] of N.at) if (C.siteAt[cell] < 0 && list.length >= 3) { let m = 1e9; C.around(C.px[cell], C.py[cell], 12, (p, d) => { if (d < m) m = d; }); forks.push([m, cell, list.length]); }
  forks.sort((a, b) => (b[2] >= 4) - (a[2] >= 4) || b[0] - a[0] || a[1] - b[1]);
  for (const [, cell, k] of forks) { const l = C.land[cell]; if (!free(cell, APART)) continue; if (k >= 4 || (C.have[l] < Math.min(45, C.want[l] + 3) && free(cell, 3))) put(cell); }
  // then, round by round: a site too rich in ways gives one of its forks a site; a way too long gets a site at its middle; a land too thin gets sites on its longest legs
  for (let round = 0; round < 6; round++) { N = net(C); const before = added, legs = [];
    for (const p of S) { if (p.dead) continue; const R = reach(C, N, p), tos = new Set(R.map(r => r.to)); if (tos.size > 6 || R.some(r => r.forks >= 3)) { const fk = new Map(); for (const r of R) { let cell = p.cell; r.path.forEach(([s, rev], i) => { cell = rev ? s.a : s.b; if (i < r.path.length - 1) fk.set(cell, (fk.get(cell) || 0) + 1); }); }
        const best = [...fk].filter(([cell]) => free(cell, APART)).sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]; if (best) put(best[0]); }
      for (const r of R) if (r.to > p.id) { let len = 0, days = 0, ferry = false; for (const [s] of r.path) { len += stretchLen(C, s); days += stretchDays(C, s); if (s.gate >= 0 && C.gates[s.gate].len > 8) ferry = true; } legs.push({ len, days, path: r.path, from: p.cell, ferry }); } }
    // the cell of a leg nearest to a share t of its length, where a site has room
    const mid = (leg, t, r, land) => { const cells = []; let cell = leg.from; for (const [s, rev] of leg.path) { if (s.gate < 0) { const cs = rev ? s.cells.slice().reverse() : s.cells; for (let k = 1; k < cs.length - 1; k++) cells.push(cs[k]); } cell = rev ? s.a : s.b; if (C.siteAt[cell] < 0) cells.push(cell); }
      const want = Math.floor(cells.length * t); let best = -1; for (let k = 0; k < cells.length; k++) { const c = cells[k]; if (land != null && C.land[c] !== land) continue; if (!free(c, r)) continue; if (best < 0 || Math.abs(k - want) < Math.abs(best - want)) best = k; } return best < 0 ? -1 : cells[best]; };
    legs.sort((a, b) => b.days - a.days || a.from - b.from);
    for (const leg of legs) { if (leg.days < 3.5) break; if (leg.ferry) continue; const c = mid(leg, .5, APART); if (c >= 0) put(c); }
    legs.sort((a, b) => b.len - a.len || a.from - b.from);
    for (const leg of legs) { if (leg.len < 5) break; const t = .34 + .32 * unit(C.seed + 931, leg.from, round), lands = new Set(); for (const [s] of leg.path) for (const c of s.cells) if (C.land[c] >= 0) lands.add(C.land[c]);
      for (const l of lands) if (C.have[l] < C.least[l]) { const c = mid(leg, t, Math.max(APART, Math.min(3.4, leg.len * .3)), l); if (c >= 0) { put(c); break; } } }
    if (added === before) break; }
  // a land that is still too thin: steadings off the road, each with its own way to it
  L.forEach((l, k) => { if (C.have[k] >= C.least[k]) return; const order = []; for (let i = 0; i < C.n; i++) if (C.land[i] === k && C.walk[i] && !C.riv2[i] && C.cls[i] === NONE && C.siteAt[i] < 0) order.push([unit(C.seed + 961, i, 0), i]); order.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    for (const [, i] of order) { if (C.have[k] >= C.least[k]) break; if (!free(i, APART + .5)) continue; const p = put(i); if (!route(C, i, null, T => roughShare(C, T) >= .5 ? 3 : 2)) { p.dead = true; C.siteAt[i] = -1; C.node[i] &= ~1; C.have[k]--; added--; } } });
  return added; }

// a land hangs together: where its sites fall into parts, a way through the land (or along its very edge) joins them. A part of open sites that no way reaches is given up

function mend(C, N, last) { const S = C.sites, L = C.G0.lands, w = C.w, adj = S.map(() => []); for (const p of S) if (!p.dead) for (const r of reach(C, N, p)) adj[p.id].push(r.to); let laid = 0; C.torn = [];
  L.forEach((l, k) => { const own = S.filter(p => !p.dead && p.land === k); if (!own.length) return; const part = new Map(); let parts = 0;
    for (const p of own) { if (part.has(p.id)) continue; const q = [p.id]; part.set(p.id, parts); for (let i = 0; i < q.length; i++) for (const u of adj[q[i]]) if (S[u].land === k && !part.has(u)) { part.set(u, parts); q.push(u); } parts++; }
    if (parts < 2) return; let inside = new Uint8Array(C.n); for (let i = 0; i < C.n; i++) if (C.land[i] === k) inside[i] = 1;
    for (let it = 0; it < 3; it++) { const next = Uint8Array.from(inside); for (let i = w + 1; i < C.n - w - 1; i++) if (!inside[i] && C.walk[i]) for (let d = 0; d < 8; d++) if (inside[i + DY[d] * w + DX[d]]) { next[i] = 1; break; } inside = next; }
    for (const p of S) if (!p.dead && p.land !== k) inside[p.cell] = 0;
    const size = []; for (const v of part.values()) size[v] = (size[v] || 0) + 1; let main = 0; for (let v = 1; v < parts; v++) if (size[v] > size[main]) main = v;
    for (let v = 0; v < parts; v++) { if (v === main) continue; const mine = own.filter(p => part.get(p.id) === v), goal = new Set(own.filter(p => part.get(p.id) === main).map(p => p.cell)), end = search(C, mine.map(p => p.cell), c => goal.has(c), { inside });
      if (end < 0 || last) { if (mine.every(p => !p.old)) { for (const p of mine) { p.dead = true; C.siteAt[p.cell] = -1; C.node[p.cell] &= ~1; C.have[k]--; } laid++; } else C.torn.push(l.name); continue; } const T = trail(C, end); commit(C, T, roughShare(C, T) >= .5 ? 3 : 2); laid++; } });
  return laid; }
// the lines are eased: a cell of a road moves towards the middle of its neighbours, and stays inside its cell; no line may come to cross a river by it
function easeLines(C) { const { w, n, cls, link, px, py } = C, cx = i => i % w + .5, cy = i => Math.floor(i / w) + .5, held = new Uint8Array(n);
  for (let pass = 0; pass < 5; pass++) { const ox = Float64Array.from(px), oy = Float64Array.from(py);
    for (let i = 0; i < n; i++) { if (cls[i] === NONE || C.pin[i] || held[i]) continue; let sx = 0, sy = 0, k = 0; for (let d = 0; d < 8; d++) if (link[i * 8 + d] < NONE) { const u = i + DY[d] * w + DX[d]; sx += ox[u]; sy += oy[u]; k++; } if (k < 2) continue;
      const f = k === 2 ? .5 : .3; px[i] = clamp(ox[i] + f * (sx / k - ox[i]), cx(i) - .42, cx(i) + .42); py[i] = clamp(oy[i] + f * (sy / k - oy[i]), cy(i) - .42, cy(i) + .42); }
    for (let i = 0; i < n; i++) { if (cls[i] === NONE || !C.nearRiv[i]) continue; for (let d = 0; d < 4; d++) if (link[i * 8 + d] < NONE) { const u = i + DY[d] * w + DX[d]; if (C.cuts(px[i], py[i], px[u], py[u])) for (const c of [i, u]) if (!C.pin[c]) { px[c] = cx(c); py[c] = cy(c); held[c] = 1; } } } }
  for (let i = 0; i < n; i++) if (cls[i] < NONE) { px[i] = r2(px[i]); py[i] = r2(py[i]); }
  }

// =====================================================================================================================
// THE GEOGRAPHY AS IT IS HANDED ON
// =====================================================================================================================
function finish(C) { const G0 = C.G0, N = net(C), w = C.w, alive = C.sites.filter(p => !p.dead), idOf = new Map(), oldId = new Map(); alive.forEach((p, k) => { idOf.set(p.id, k); if (p.old) oldId.set(p.old.id, k); });
  const sites = alive.map((p, id) => p.old ? Object.assign({}, p.old, { id, edges: [] }) : { id, x: p.x, y: p.y, biome: BIOMES[C.biome[p.cell]], land: p.land, realm: G0.lands[p.land].realm, kind: null, sub: null, name: null, landmark: false, edges: [] });
  const roads = N.stretches.map(s => { if (s.gate >= 0) { const X = C.gates[s.gate]; return { id: s.id, cls: s.k, kind: gateKind(X), old: false, name: null, pts: X.pts.map(p => [p[0], p[1]]) }; } return { id: s.id, cls: s.k, kind: null, old: s.old, name: null, pts: s.cells.map(c => [C.px[c], C.py[c]]) }; });
  const RANK = { ferry: 4, pass: 3, ford: 2, bridge: 1 }, edges = [], seen = new Map(); let kept_n = 0;
  for (const p of alive) for (const r of reach(C, N, p)) { if (r.to < p.id) continue; let t = 0, kind = null; const by = [0, 0, 0, 0], segs = [], pts = [];
      for (const [s, rev] of r.path) { const R = roads[s.id], len = stretchLen(C, s); t += stretchDays(C, s); by[s.k] += len; if (R.kind && (!kind || RANK[R.kind] > RANK[kind])) kind = R.kind; segs.push(rev ? -(s.id + 1) : s.id + 1); const line = rev ? R.pts.slice().reverse() : R.pts; for (let k = pts.length ? 1 : 0; k < line.length; k++) pts.push(line[k]); }
      let cls = 0; for (let k = 1; k < 4; k++) if (by[k] > by[cls]) cls = k; const a = idOf.get(p.id), b = idOf.get(r.to), key = a * 65536 + b, e = { a, b, kind: kind || CLASSES[cls], cls, days: clamp(Math.round(t), 1, 4), main: cls <= 1, segs, pts, t };
      const was = seen.get(key); if (was == null) { seen.set(key, edges.length); edges.push(e); } else if (t < edges[was].t) edges[was] = e; }   // of two ways between the same two sites, the quicker
  edges.forEach((e, id) => { e.id = id; delete e.t; sites[e.a].edges.push(id); sites[e.b].edges.push(id); });
  // a stretch that no way runs over (the slower of two ways between the same two sites) is not kept: what is drawn can be travelled
  { const used = roads.map(() => false), now = []; for (const e of edges) for (const s of e.segs) used[Math.abs(s) - 1] = true; const kept = roads.filter((r, i) => { if (used[i]) now[i] = kept_n++; return used[i]; }); kept.forEach((r, i) => { r.id = i; }); for (const e of edges) e.segs = e.segs.map(s => (s < 0 ? -1 : 1) * (now[Math.abs(s) - 1] + 1)); roads.length = 0; roads.push(...kept); }
  // what is left of the old straight roads, which no one travels: drawn, and no way of the game
  for (const T of C.olines) { let run = [T[0]]; const end = () => { if (run.length > 1) roads.push({ id: roads.length, cls: 4, kind: null, old: true, name: null, pts: run.map(c => [C.px[c], C.py[c]]) }); };
    for (let j = 1; j < T.length; j++) { const d = DIR[(Math.floor(T[j] / w) - Math.floor(T[j - 1] / w) + 1) * 3 + (T[j] % w) - (T[j - 1] % w) + 1]; if (C.link[T[j - 1] * 8 + d] === NONE) run.push(T[j]); else { end(); run = [T[j]]; } } end(); }
  const lands = G0.lands.map(l => Object.assign({}, l, { sites: [], seat: oldId.get(l.seat), town: l.town >= 0 ? oldId.get(l.town) : -1 })); for (const p of sites) lands[p.land].sites.push(p.id); for (const l of lands) l.size = l.sites.length;
  const realms = G0.realms.map(r => Object.assign({}, r, { capital: oldId.get(r.capital), lands: r.lands.slice(), people: (r.people || []).slice(), rivals: (r.rivals || []).slice() }));
  const G = Object.assign({}, G0, { sites, edges, roads, lands, realms, lords: [] });
  // where a run may begin, for a continent on which nobody has chosen by hand: the open site nearest to each of the old places, with 3 to 5 ways out
  const starts = []; for (const id of G0.starts) { const o = G0.sites[id]; let best = null, bd = 12; for (const p of sites) { if (p.kind || p.edges.length < 3 || p.edges.length > 5 || p.land !== o.land || starts.includes(p.id)) continue; const d = hyp(p.x, p.y, o.x, o.y); if (d < bd) { bd = d; best = p; } } if (best) starts.push(best.id); }
  G.starts = starts; return G; }
// The geography with its roads. o.tune changes the numbers the roads are laid by; o.debug gives the working state instead.
function lay(G0, o) { o = o || {}; const C = setup(G0, o.tune); oldRoads(C); skeleton(C); easeLines(C); quotas(C); greens(C, o.starts); settle(C); loops(C); easeLines(C); fill(C); ensure(C);
  for (let k = 0; k < 6; k++) { if (!mend(C, net(C))) break; easeLines(C); fill(C); ensure(C); }
  mend(C, net(C), true); easeLines(C); return o.debug ? C : finish(C); }
const api = { lay, CLASSES, SPEED, APART };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Roads = api;
})(typeof self !== 'undefined' ? self : this);
