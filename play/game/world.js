// Gravitas — the continent. Version 2 of the world: one roamed map, made from a seed. The contract is MAP.md.
//
//   World.make(seed, { onProgress })  →  G, the geography: ground, rivers, sites and ways, towns, lands, realms, places to begin.
//   World.deal(G, runSeed)            →  W, the world of one run: G with a kind, a danger, a prize and a seed dealt to every site.
//   World.bake(G) / World.load(baked) →  G as a small plain object for data/world-map.js, and back.
//   World.neighbours(W, id) → [{ site, edge }]     World.within(W, id, steps) → [ids, nearest first, the site itself at the head]
//   World.route(W, a, b) → { sites, days } by the fewest days     World.days(W, id), World.moves(W, id) → distance to every site
//   World.flaws(W) → what a deal got wrong, in words (nothing, for a fair deal)
//   World.offers(G, seed, n) → n of the places to begin, for the player to choose from     World.beginning(G, id) → what lies near one of them
//
// The game does not call make: node play/game/make-world.js <seed> bakes G into data/world-map.js, and the game loads that file.
// G.lords (the lords with a seat of their own: [{ foe, seats }]) is empty here: make-world.js writes it by hand, and deal turns it into W.lords, { [seat]: foe }.
// So are people and rivals of a realm: the enemies that are its people (land.js deals them), and the realms that lose by favour with it (run.js).
// land.grade (1 Quiet, 2 Dangerous, 3 Deadly) says how hard a land is, in every run. The generator gives it by the kind of land. For the continent the game is played on
// make-world.js writes it by hand, and the starts as well.
// Beyond MAP.md: G.step (cells between neighbouring sites), G.starts, edge.main (part of a main road), river.stem, lake.x/y/size,
// land.town (its chief settlement or -1), and on W: starts, fair, tries.
// G.roads, edge.cls and edge.segs (MAP.md, "Roads"): the generator here gives every way of its lattice one stretch of its own;
// the net the game is played on is laid over this ground by roads.js, at bake time (make-world.js).
// Lakes are in rivers' company twice: as outlines in G.lakes, and as cells of biome sea (ice when frozen) that lie above World.SEA.
//
// Pure: no page, no clock, no Math.random. Everything follows from the seed, in a fixed order, and the arithmetic keeps to + - * /
// and Math.sqrt, which every machine rounds alike (no Math.sin, Math.pow, Math.exp, Math.hypot), so a seed gives the same continent
// in node and in every browser. Coordinates: cell (cx, cy) is the square from (cx, cy) to (cx + 1, cy + 1); y grows southward.
(function (root) { 'use strict';

const BIOMES = ['sea', 'ice', 'peaks', 'plain', 'farmland', 'forest', 'marsh', 'heath', 'hills', 'highland', 'waste', 'snow'];
const B = {}; BIOMES.forEach((b, i) => { B[b] = i; });
const SITE_KINDS = ['start', 'fight', 'elite', 'lord', 'event', 'service', 'town', 'cache', 'crossing'];
const EDGE_KINDS = ['road', 'track', 'path', 'bridge', 'ford', 'ferry', 'pass', 'great'];
const VERSION = 3;   // of the world's data: 3 since the ways follow a road network (roads.js) and the open sites stand elsewhere
const FACTIONS = ['crown', 'church', 'league', 'march', 'reavers', 'dead', 'none'];
const SEA = 0.3;                                    // height below which a cell is sea
const SIZE = { w: 384, h: 352, step: 5 };           // cells across and down, and cells between two neighbouring sites
const ROUGH = [0, 0, 0, 0, 0, 1, 1, 0, 1, 1, 1, 1]; // by biome: ground that takes two days to cross without a road
const WALK = [0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1];  // by biome: ground a site can stand on

// ---- numbers from a seed ----
function mix(a, b) { let n = (Math.imul(a | 0, 0x9E3779B1) ^ Math.imul((b | 0) + 0x7F4A7C15, 0x85EBCA6B)) | 0; n ^= n >>> 15; n = Math.imul(n, 0x2C1B3C6D); n ^= n >>> 12; n = Math.imul(n, 0x297A2D39); n ^= n >>> 15; return n >>> 0; }
function rng(seed) { let a = seed >>> 0;
  const r = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.int = n => Math.floor(r() * n); r.range = (lo, hi) => lo + r() * (hi - lo); r.pick = list => list[Math.floor(r() * list.length)]; r.chance = p => r() < p; return r; }
const unit = (s, a, b) => mix(mix(s, a), b) / 4294967296;                          // a number 0..1 from a seed and two whole numbers
const clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v, smooth = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t), bump = u => u >= 1 ? 0 : (1 - u * u) * (1 - u * u);
const PI = 3.141592653589793, TAU = 2 * PI;
function sin(a) { a -= TAU * Math.floor(a / TAU + .5); if (a > PI / 2) a = PI - a; else if (a < -PI / 2) a = -PI - a; const s = a * a; return a * (1 + s * (-1 / 6 + s * (1 / 120 + s * (-1 / 5040 + s * (1 / 362880 - s / 39916800))))); }
const cos = a => sin(a + PI / 2), dist = (ax, ay, bx, by) => Math.sqrt((ax - bx) * (ax - bx) + (ay - by) * (ay - by));
// gradient noise, about -1..1, and sums of it
const GX = [], GY = []; for (let k = 0; k < 16; k++) { GX.push(cos(k * TAU / 16)); GY.push(sin(k * TAU / 16)); }
function noise(s, x, y) { const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const sx = mix(s, x0), sx1 = mix(s, x0 + 1), ka = mix(sx, y0) & 15, kb = mix(sx1, y0) & 15, kc = mix(sx, y0 + 1) & 15, kd = mix(sx1, y0 + 1) & 15;
  const a = GX[ka] * fx + GY[ka] * fy, b = GX[kb] * (fx - 1) + GY[kb] * fy, c = GX[kc] * fx + GY[kc] * (fy - 1), d = GX[kd] * (fx - 1) + GY[kd] * (fy - 1);
  return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 1.5; }
function fbm(s, x, y, oct) { let a = 1, f = 1, v = 0, n = 0; for (let o = 0; o < oct; o++) { v += a * noise(s + o * 7919, x * f, y * f); n += a; a *= .5; f *= 2; } return v / n; }
function wave(s, t) { const t0 = Math.floor(t), f = t - t0, u = f * f * (3 - 2 * f), a = unit(s, t0, 1), b = unit(s, t0 + 1, 1); return a + (b - a) * u; }   // a smooth number 0..1 along a line
// a heap of whole numbers by a key; equal keys come out by the smaller number, so the order never depends on the machine
function Heap(cap) { this.k = new Float64Array(cap); this.v = new Int32Array(cap); this.n = 0; }
Heap.prototype.push = function (key, val) { if (this.n === this.k.length) { const k = new Float64Array(this.n * 2), v = new Int32Array(this.n * 2); k.set(this.k); v.set(this.v); this.k = k; this.v = v; }
  const K = this.k, V = this.v; let i = this.n++; while (i > 0) { const p = (i - 1) >> 1; if (K[p] < key || (K[p] === key && V[p] < val)) break; K[i] = K[p]; V[i] = V[p]; i = p; } K[i] = key; V[i] = val; };
Heap.prototype.pop = function () { const K = this.k, V = this.v, top = V[0]; this.key = K[0]; const n = --this.n; if (n > 0) { const key = K[n], val = V[n]; let i = 0;
    for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && (K[c + 1] < K[c] || (K[c + 1] === K[c] && V[c + 1] < V[c]))) c++; if (key < K[c] || (key === K[c] && val < V[c])) break; K[i] = K[c]; V[i] = V[c]; i = c; } K[i] = key; V[i] = val; } return top; };
const DX = [1, 1, 0, -1, -1, -1, 0, 1], DY = [0, 1, 1, 1, 0, -1, -1, -1], DL = [1, 1.4142135623730951, 1, 1.4142135623730951, 1, 1.4142135623730951, 1, 1.4142135623730951];

// =====================================================================================================================
// THE GROUND
// =====================================================================================================================

// ---- where the land lies: a body, limbs and islands, with the coast bent by noise; the rim of the map is always sea ----
function shape(C) { const { w, h, n } = C, R = rng(mix(C.seed, 11)), m = Math.min(w, h), f = new Float32Array(n), lobes = [];
  const add = (x, y, r, a) => lobes.push({ x, y, r, a });
  add(w * R.range(.44, .56), h * R.range(.44, .56), m * R.range(.25, .31), 1);
  const limbs = 4 + R.int(3), turn = R() * TAU;                                         // limbs round the body: one always reaches north and one south, so the land has a cold end and a warm one
  for (let k = 0; k < limbs; k++) { const a = k === 0 ? -PI / 2 + R.range(-.5, .5) : k === 1 ? PI / 2 + R.range(-.5, .5) : turn + k * TAU / limbs + R.range(-.5, .5), d = m * R.range(.2, .33);
    add(w / 2 + cos(a) * d * 1.05, h / 2 + sin(a) * d, m * R.range(.15, .24), R.range(.75, 1)); }
  for (let k = 0, isles = 4 + R.int(5); k < isles; k++) { const a = R() * TAU, d = m * R.range(.33, .47); add(w / 2 + cos(a) * d * 1.08, h / 2 + sin(a) * d, m * R.range(.04, .1), R.range(.6, .95)); }
  const s1 = mix(C.seed, 12), s2 = mix(C.seed, 13), s3 = mix(C.seed, 14), s4 = mix(C.seed, 15);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const wx = x + 26 * fbm(s1, x / 85, y / 85, 3), wy = y + 26 * fbm(s2, x / 85, y / 85, 3); let v = 0;
      for (const L of lobes) { const d2 = ((wx - L.x) * (wx - L.x) + (wy - L.y) * (wy - L.y)) / (L.r * L.r); if (d2 < 1) v += L.a * (1 - d2) * (1 - d2); }
      v = (v > 1.15 ? 1.15 : v) + .36 * fbm(s3, x / 60, y / 60, 5) + .15 * fbm(s4, x / 17, y / 17, 4);
      const ex = Math.max(0, Math.abs(2 * x / w - 1) - .8) / .2, ey = Math.max(0, Math.abs(2 * y / h - 1) - .8) / .2; f[y * w + x] = v - 2.5 * (ex * ex + ey * ey); }
  const sorted = Float32Array.from(f).sort(), T = sorted[Math.floor(n * (1 - C.landShare))], land = new Uint8Array(n);
  for (let y = 4; y < h - 4; y++) for (let x = 4; x < w - 4; x++) if (f[y * w + x] > T) land[y * w + x] = 1;
  // water that the open sea does not reach becomes low ground (the rain decides later whether a lake stands there); specks of land go under
  const flood = (start, ok, mark) => { const q = [start]; mark[start] = 1; for (let k = 0; k < q.length; k++) { const c = q[k], cx = c % w, cy = (c - cx) / w; for (let d = 0; d < 8; d += 2) { const x = cx + DX[d], y = cy + DY[d]; if (x < 0 || y < 0 || x >= w || y >= h) continue; const i = y * w + x; if (!mark[i] && ok(i)) { mark[i] = 1; q.push(i); } } } return q; };
  const open = new Uint8Array(n); flood(0, i => !land[i], open); for (let i = 0; i < n; i++) if (!land[i] && !open[i]) land[i] = 1;
  const seen = new Uint8Array(n); for (let i = 0; i < n; i++) if (land[i] && !seen[i]) { const part = flood(i, j => land[j] === 1, seen); if (part.length < 9) for (const j of part) land[j] = 0; }
  C.land = land; C.field = f; C.fieldSea = T; }

// distance in cells to the nearest cell where test(i) holds, over all cells (two sweeps, good to a few parts in a hundred)
function spread(C, test) { const { w, h, n } = C, d = new Float32Array(n), BIG = 1e9; for (let i = 0; i < n; i++) d[i] = test(i) ? 0 : BIG;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; let v = d[i]; if (x > 0 && d[i - 1] + 1 < v) v = d[i - 1] + 1; if (y > 0) { if (d[i - w] + 1 < v) v = d[i - w] + 1; if (x > 0 && d[i - w - 1] + 1.414 < v) v = d[i - w - 1] + 1.414; if (x < w - 1 && d[i - w + 1] + 1.414 < v) v = d[i - w + 1] + 1.414; } d[i] = v; }
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) { const i = y * w + x; let v = d[i]; if (x < w - 1 && d[i + 1] + 1 < v) v = d[i + 1] + 1; if (y < h - 1) { if (d[i + w] + 1 < v) v = d[i + w] + 1; if (x < w - 1 && d[i + w + 1] + 1.414 < v) v = d[i + w + 1] + 1.414; if (x > 0 && d[i + w - 1] + 1.414 < v) v = d[i + w - 1] + 1.414; } d[i] = v; }
  return d; }
function blur(C, a, r, keep) { const { w, h } = C, t = new Float32Array(a.length);                                  // a box blur; cells where keep(i) is false neither give nor take
  for (let pass = 0; pass < 2; pass++) { const src = pass ? t : a, dst = pass ? a : t, ax = pass ? 0 : 1, ay = pass ? 1 : 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (keep && !keep(i)) { dst[i] = src[i]; continue; } let s = 0, c = 0;
        for (let k = -r; k <= r; k++) { const X = x + k * ax, Y = y + k * ay; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const j = Y * w + X; if (keep && !keep(j)) continue; s += src[j]; c++; } dst[i] = s / c; } }
  return a; }

// ---- height: lowland rising from the coast, mountain ranges laid as lines, hills, and then the rain cuts its valleys ----
function relief(C) { const { w, h, n, land } = C, R = rng(mix(C.seed, 21)), toSea = spread(C, i => !land[i]), toLand = spread(C, i => land[i] === 1);
  // the ranges: each a wandering line; its height swells and sinks along the line, and where it sinks low there is a gap
  const ranges = [], far = (x, y, d) => ranges.every(r => r.pts.every(p => dist(p[0], p[1], x, y) >= d));
  const lay = (major) => { for (let t = 0; t < 80; t++) { const x = R.range(.1, .9) * w, y = R.range(.1, .9) * h, i = Math.floor(y) * w + Math.floor(x); if (toSea[i] < (major ? 14 : 8) || !far(x, y, major ? 60 : 34)) continue;
      const a0 = R() * TAU, ph = R.int(1e6), pts = [[x, y]], len = major ? R.range(120, 240) : R.range(50, 110);
      for (const side of [1, -1]) { let px = x, py = y, a = a0 + (side < 0 ? PI : 0); for (let s = 0; s < len / 2; s += 6) { a += (wave(ph + (side < 0 ? 7 : 3), s / 26) - .5) * .62; px += cos(a) * 6; py += sin(a) * 6;
          if (px < 6 || py < 6 || px > w - 6 || py > h - 6) break; const j = Math.floor(py) * w + Math.floor(px); if (toLand[j] > 5) break; if (!far(px, py, 20)) break; if (side > 0) pts.push([px, py]); else pts.unshift([px, py]); } }
      if (pts.length < (major ? 12 : 6)) continue; ranges.push({ pts, amp: major ? R.range(.52, .74) : R.range(.2, .32), wid: major ? R.range(6.5, 10) : R.range(5, 8), ph, major }); return; } };
  for (let k = 0, c = 3 + R.int(3); k < c; k++) lay(true); for (let k = 0, c = 4 + R.int(4); k < c; k++) lay(false);
  const up = new Float32Array(n), foot = new Float32Array(n), s5 = mix(C.seed, 25);
  for (const r of ranges) { let along = 0, total = 0; for (let k = 1; k < r.pts.length; k++) total += dist(r.pts[k - 1][0], r.pts[k - 1][1], r.pts[k][0], r.pts[k][1]); const reach = r.wid * 3.2;
    for (let k = 1; k < r.pts.length; k++) { const [ax, ay] = r.pts[k - 1], [bx, by] = r.pts[k], L = dist(ax, ay, bx, by), x0 = Math.max(0, Math.floor(Math.min(ax, bx) - reach)), x1 = Math.min(w - 1, Math.ceil(Math.max(ax, bx) + reach)), y0 = Math.max(0, Math.floor(Math.min(ay, by) - reach)), y1 = Math.min(h - 1, Math.ceil(Math.max(ay, by) + reach));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * w + x; if (!land[i]) continue; let t = ((x + .5 - ax) * (bx - ax) + (y + .5 - ay) * (by - ay)) / (L * L); t = clamp(t, 0, 1); const d = dist(x + .5, y + .5, ax + (bx - ax) * t, ay + (by - ay) * t); if (d >= reach) continue;
          const s = along + t * L, ends = smooth(Math.min(s, total - s) / 22), swell = (r.major ? .34 : .5) + (r.major ? .66 : .5) * wave(r.ph, s / (r.major ? 19 : 12)), wid = r.wid * (.55 + .9 * wave(r.ph + 5, s / 31)), dd = Math.max(0, d + 2.6 * noise(s5, x / 8, y / 8));
          const v = r.amp * ends * swell * bump(dd / wid), f = r.amp * ends * bump(d / reach); if (v > up[i]) up[i] = v; if (f > foot[i]) foot[i] = f; }
      along += L; } }
  const s1 = mix(C.seed, 22), s2 = mix(C.seed, 23), s3 = mix(C.seed, 24), elev = new Float64Array(n);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x;
      if (!land[i]) { elev[i] = SEA * clamp(.93 - .8 * smooth(toLand[i] / 34) + .05 * noise(s3, x / 9, y / 9), .03, .97); continue; }
      const c = toSea[i], rough = fbm(s1, x / 34, y / 34, 4), crag = 1 - Math.abs(noise(s2, x / 11, y / 11));
      let e = .012 + .1 * smooth(c / 60) + (up[i] * (.8 + .3 * crag * crag) + foot[i] * (.14 + .5 * crag * crag * crag)) * (.5 + .5 * smooth(c / 6)) + .17 * Math.max(0, rough + .04) * smooth(c / 12) + .03 * fbm(s3, x / 7, y / 7, 3) * smooth(c / 4);
      elev[i] = SEA + (1 - SEA) * clamp(e, .006, 1); }
  C.elev = elev; C.toSea = toSea; C.toLand = toLand; C.ranges = ranges;
  // the rain cuts: water gathers downhill and wears the ground where much of it runs, most where the ground is steep
  for (let it = 0; it < C.erode; it++) { const count = drain(C, 1); const area = C.flux; area.fill(1); for (let k = count - 1; k >= 0; k--) { const c = C.order[k], t = C.down[c]; if (land[t]) area[t] += area[c]; }
    for (let k = 0; k < count; k++) { const c = C.order[k], t = C.down[c], f = C.cut * Math.sqrt(area[c]) / C.downLen[c], et = land[t] ? elev[t] : SEA + .0015; if (et < elev[c]) elev[c] = (elev[c] + f * et) / (1 + f); }
    const soft = new Float64Array(n); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (!land[i]) continue; let s = 0, c = 0; for (let d = 0; d < 8; d++) { const j = i + DY[d] * w + DX[d]; if (land[j]) { s += elev[j]; c++; } } soft[i] = c ? s / c : elev[i]; }
    for (let i = 0; i < n; i++) if (land[i] && soft[i]) elev[i] += .22 * (soft[i] - elev[i]); } }

// Water finds its way: from the sea upward, every cell learns a lower neighbour to drain to. A hollow is filled to its brim (fill = 1)
// so that nothing is left without a way down. Sets C.down, C.downLen, C.order (land cells, lowest first) and returns how many they are.
function drain(C, fill) { const { w, h, n, land, elev } = C, heap = C.heap, done = new Uint8Array(n), order = C.order, down = C.down, EPS = 2e-6; heap.n = 0; let count = 0;
  for (let i = 0; i < n; i++) if (!land[i]) { done[i] = 1; down[i] = -1; }
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (land[i]) continue; for (let d = 0; d < 8; d++) if (land[i + DY[d] * w + DX[d]]) { heap.push(elev[i], i); break; } }
  while (heap.n) { const c = heap.pop(), ec = land[c] ? elev[c] : SEA - .001; if (land[c]) order[count++] = c;
    for (let d = 0; d < 8; d++) { const j = c + DY[d] * w + DX[d]; if (done[j]) continue; done[j] = 1; if (fill && elev[j] <= ec) elev[j] = ec + EPS; C.from[j] = c; heap.push(elev[j], j); } }
  for (let k = 0; k < count; k++) { const c = order[k]; let best = -1, slope = 0; for (let d = 0; d < 8; d++) { const j = c + DY[d] * w + DX[d], s = (elev[c] - elev[j]) / DL[d]; if (s > slope) { slope = s; best = d; } }
    if (best < 0) { down[c] = C.from[c]; const j = C.from[c], dx = (j % w) - (c % w), dy = Math.floor(j / w) - Math.floor(c / w); C.downLen[c] = dx && dy ? DL[1] : 1; } else { down[c] = c + DY[best] * w + DX[best]; C.downLen[c] = DL[best]; } }
  return count; }

// ---- the sea comes up the lowest valleys, lakes gather in hollows, and every cell learns for good where its water goes ----
function water(C) { const { w, h, n, land, elev } = C, R = rng(mix(C.seed, 31));
  const low = SEA + (1 - SEA) * C.drown, q = []; for (let i = 0; i < n; i++) if (land[i] && elev[i] < low && C.toSea[i] <= 1.01) q.push(i);
  for (let k = 0; k < q.length; k++) { const c = q[k]; if (!land[c]) continue; land[c] = 0; elev[c] = SEA * .93; for (let d = 0; d < 8; d += 2) { const j = c + DY[d] * w + DX[d]; if (land[j] && elev[j] < low && C.toSea[j] < 22) q.push(j); } }
  C.toSea = spread(C, i => !land[i]); C.toLand = spread(C, i => land[i] === 1);
  // hollows where a lake will stand: dug a little deeper than the valley falls below them, so the water has to rise before it finds its way out
  let count = drain(C, 1); const area = C.flux; area.fill(1); for (let k = count - 1; k >= 0; k--) { const c = C.order[k], t = C.down[c]; if (land[t]) area[t] += area[c]; }
  const spots = [], want = 4 + R.int(5), bowl = new Uint8Array(n), s1 = mix(C.seed, 32);
  for (let t = 0; t < 4000 && spots.length < want; t++) { const i = C.order[R.int(count)], x = i % w, y = (i - x) / w, e = (elev[i] - SEA) / (1 - SEA); if (C.toSea[i] < 13 || area[i] < 24 || area[i] > 4000 || e < .015 || e > .4) continue; if (spots.some(s => dist(s.x, s.y, x, y) < 44)) continue;
    const r = R.range(4, 12) * (e > .2 ? .55 : 1); let c = i, far = 0; while (far < r + 1 && land[c]) { c = C.down[c]; far++; } if (!land[c]) continue; const deep = elev[i] - elev[c] + (1 - SEA) * R.range(.012, .034), sx = R.range(.7, 1.4);
    spots.push({ x, y }); for (let Y = Math.floor(y - r * 2); Y <= y + r * 2; Y++) for (let X = Math.floor(x - r * 2); X <= x + r * 2; X++) { if (X < 2 || Y < 2 || X >= w - 2 || Y >= h - 2) continue; const j = Y * w + X; if (!land[j] || C.toSea[j] < 5) continue;
        const d = Math.sqrt((X - x) * (X - x) * sx + (Y - y) * (Y - y) / sx) * (1 + .4 * noise(s1, X / 5, Y / 5)); if (d < r) { elev[j] = Math.max(SEA + .003, elev[j] - deep * bump(d / r)); bowl[j] = 1; } } }
  const dug = Float64Array.from(elev); count = drain(C, 1); C.count = count;
  const lake = new Int16Array(n).fill(-1), lakes = []; for (let i = 0; i < n; i++) { if (!bowl[i] || lake[i] >= 0 || elev[i] - dug[i] < 1e-4) continue; const id = lakes.length, cells = [i]; lake[i] = id;
    for (let k = 0; k < cells.length; k++) { const c = cells[k]; for (let d = 0; d < 8; d++) { const j = c + DY[d] * w + DX[d]; if (bowl[j] && lake[j] < 0 && elev[j] - dug[j] >= 1e-4) { lake[j] = id; cells.push(j); } } }
    if (cells.length < 5) { for (const c of cells) lake[c] = -2; continue; } lakes.push({ cells }); }
  for (let i = 0; i < n; i++) if (lake[i] === -2) lake[i] = -1;
  const E = new Float32Array(n); for (let i = 0; i < n; i++) E[i] = land[i] ? (elev[i] - SEA) / (1 - SEA) : 0; C.E = E; C.lake = lake; C.lakeList = lakes; }

// ---- warmth and rain: cold in the north and on high ground; the wind brings rain from the sea, loses it on rising ground, and leaves the far side dry ----
function climate(C) { const { w, h, n, land, E, lake } = C, R = rng(mix(C.seed, 41)), temp = new Float32Array(n), raw = new Float32Array(n), s1 = mix(C.seed, 42), s2 = mix(C.seed, 43);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, lat = (y + .5) / h + .045 * fbm(s1, x / 80, y / 80, 2); temp[i] = clamp(.04 + .92 * lat - .5 * E[i] + .03 * noise(s1 + 1, x / 21, y / 21), 0, 1); }
  const west = R.chance(.7) ? 1 : -1, lean = R.range(-.4, .4), carry = new Float32Array(n), rain = new Float32Array(n); C.wind = [west, lean];
  for (let k = 0; k < w; k++) { const x = west > 0 ? k : w - 1 - k, ux = x - west; for (let y = 0; y < h; y++) { const i = y * w + x; let m = 1, eu = 0;
      if (ux >= 0 && ux < w) { const fy = clamp(y - lean, 0, h - 1.001), y0 = Math.floor(fy), t = fy - y0, a = y0 * w + ux, b = a + w; m = carry[a] * (1 - t) + carry[b] * t; eu = E[a] * (1 - t) + E[b] * t; }
      if (!land[i]) carry[i] = m + (1 - m) * .1; else if (lake[i] >= 0) carry[i] = m + (1 - m) * .04;
      else { const p = Math.min(m * .6, m * (.014 + 2.6 * Math.max(0, E[i] - eu))); rain[i] = p; carry[i] = m - p * .55; } } }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!land[i]) continue;
      raw[i] = .5 * Math.min(rain[i] / .014, 2.2) + .3 * (1 - smooth(C.toSea[i] / 20)) + .16 * fbm(s2, x / 38, y / 38, 3) - .34 * smooth((temp[i] - .6) / .36) + .1 * smooth((.36 - temp[i]) / .3); }
  blur(C, raw, 2, i => land[i] === 1);
  // moisture is kept as a rank among the land's cells, so that every continent has its wet woods and its dry heaths, in the places its winds give them
  const ids = []; for (let i = 0; i < n; i++) if (land[i]) ids.push(i); ids.sort((a, b) => raw[a] - raw[b] || a - b); const wet = new Float32Array(n); ids.forEach((i, k) => { wet[i] = (k + .5) / ids.length; });
  for (let i = 0; i < n; i++) if (!land[i] || lake[i] >= 0) wet[i] = 1;
  C.temp = temp; C.wet = wet; }

// ---- rivers: rain gathers downhill; where enough has gathered there is a stream, then a river, then a great river ----
function rivers(C) { const { w, h, n, land, lake, elev } = C, flux = C.flux, river = new Uint8Array(n), count = C.count; flux.fill(0);
  for (let k = 0; k < count; k++) { const c = C.order[k]; flux[c] = .3 + C.wet[c] + (C.temp[c] < .2 ? .2 : 0); } for (let k = count - 1; k >= 0; k--) { const c = C.order[k], t = C.down[c]; if (land[t]) flux[t] += flux[c]; }
  const [T1, T2, T3] = C.riverAt; for (let k = 0; k < count; k++) { const c = C.order[k]; if (lake[c] < 0) river[c] = flux[c] >= T3 ? 3 : flux[c] >= T2 ? 2 : flux[c] >= T1 ? 1 : 0; }
  // from each mouth upstream: the larger branch is the same river, the smaller a river of its own that joins it
  const ups = new Map(); for (let k = 0; k < count; k++) { const c = C.order[k]; if (!river[c]) continue; const t = C.down[c]; if (land[t] && river[t]) { if (!ups.has(t)) ups.set(t, []); ups.get(t).push(c); } }
  const mouths = []; for (let k = 0; k < count; k++) { const c = C.order[k]; if (river[c] && !(land[C.down[c]] && river[C.down[c]])) mouths.push(c); } mouths.sort((a, b) => flux[b] - flux[a] || a - b);
  const stems = [], fixed = new Uint8Array(n), todo = mouths.map(c => ({ last: c, into: C.down[c], parent: -1 })).reverse();
  while (todo.length) { const job = todo.pop(), cells = []; let c = job.last; for (;;) { cells.push(c); const u = (ups.get(c) || []).slice().sort((a, b) => flux[b] - flux[a] || a - b); if (!u.length) break; for (let k = u.length - 1; k >= 1; k--) todo.push({ last: u[k], into: c, parent: stems.length }); if (u.length > 1) fixed[c] = 1; c = u[0]; }
    cells.reverse(); stems.push({ cells, into: job.into, parent: job.parent, flux: flux[job.last], width: river[job.last] }); }
  // the line of each river: through the middles of its cells, eased; where a river rises from a lake or runs out into water the line reaches into the water
  const s1 = mix(C.seed, 51), mid = c => { const x = c % w, y = (c - x) / w; return land[c] && lake[c] < 0 ? [x + .5 + (unit(s1, c, 1) - .5) * .5, y + .5 + (unit(s1, c, 2) - .5) * .5] : [x + .5, y + .5]; };
  const pieces = []; stems.forEach((S, id) => { const line = S.cells.map(mid), cls = S.cells.map(c => river[c]), hold = S.cells.map(c => fixed[c]); hold[0] = 1;
    const first = S.cells[0]; let src = -1; for (let d = 0; d < 8; d++) { const j = first + DY[d] * w + DX[d]; if (lake[j] >= 0 && C.down[j] === first) { src = j; break; } }
    if (src >= 0) { line.unshift(mid(src)); cls.unshift(cls[0]); hold.unshift(1); S.fromLake = lake[src]; }
    line.push(mid(S.into)); cls.push(cls[cls.length - 1]); hold.push(1); for (let k = 1; k < cls.length; k++) if (cls[k] !== cls[k - 1]) hold[k] = 1;
    for (let pass = 0; pass < 3; pass++) { const old = line.map(p => p.slice()); for (let k = 1; k < line.length - 1; k++) if (!hold[k]) { line[k][0] = (old[k - 1][0] + 2 * old[k][0] + old[k + 1][0]) / 4; line[k][1] = (old[k - 1][1] + 2 * old[k][1] + old[k + 1][1]) / 4; } }
    for (const p of line) { p[0] = r2(p[0]); p[1] = r2(p[1]); }
    S.line = line; S.to = !land[S.into] ? 'sea' : lake[S.into] >= 0 ? 'lake' : 'river'; let from = 0; for (let k = 1; k <= cls.length; k++) if (k === cls.length || cls[k] !== cls[k - 1]) { const pts = line.slice(from, Math.min(k + 1, line.length)); if (pts.length > 1) pieces.push({ pts, width: cls[from], stem: id, name: null }); from = k; } });
  C.river = river; C.stems = stems; C.riverPieces = pieces; }

// ---- the ground of every cell, from height, warmth and moisture ----
function biomes(C) { const { w, h, n, land, lake, E, temp, wet, river } = C, biome = new Uint8Array(n), hs = []; for (let i = 0; i < n; i++) if (land[i] && lake[i] < 0) hs.push(E[i]); hs.sort((a, b) => a - b);
  const peakAt = clamp(hs[Math.floor(hs.length * .945)], .3, .5), highAt = clamp(hs[Math.floor(hs.length * .87)], peakAt * .55, peakAt * .8), hillAt = clamp(hs[Math.floor(hs.length * .74)], .1, peakAt * .5), slope = new Float32Array(n), nearWater = spread(C, i => !land[i] || lake[i] >= 0 || river[i] >= 2);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (!land[i]) continue; let s = 0; for (let d = 0; d < 8; d += 2) { const j = i + DY[d] * w + DX[d], v = Math.abs(E[i] - (land[j] ? E[j] : 0)); if (v > s) s = v; } slope[i] = s; }
  const ts = []; for (let i = 0; i < n; i++) if (land[i] && lake[i] < 0 && E[i] <= peakAt) ts.push(temp[i]); ts.sort((a, b) => a - b); C.snowAt = clamp(ts[Math.floor(ts.length * .105)], .14, .27); C.iceAt = C.snowAt - .035;
  const coldSea = (x, y) => .04 + .92 * ((y + .5) / h + .045 * fbm(C.seed + 61, x / 80, y / 80, 2)) + .05 * fbm(C.seed + 62, x / 30, y / 30, 3) - .05 * (1 - smooth(C.toLand[y * w + x] / 12));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, e = E[i], t = temp[i], m = wet[i]; let b;
      if (!land[i]) b = coldSea(x, y) < C.iceAt ? B.ice : B.sea;
      else if (lake[i] >= 0) b = t < C.iceAt ? B.ice : B.sea;
      else if (e > peakAt && river[i] < 2) b = B.peaks;
      else if (t < C.snowAt) b = B.snow;
      else if (e > highAt) b = B.highland;
      else if (e > hillAt || slope[i] > .05) b = B.hills;
      else if (e < .04 && slope[i] < .009 && nearWater[i] <= 2.05 && m > .5 + .2 * noise(C.seed + 63, x / 12, y / 12)) b = B.marsh;
      else if (m < .1 + .1 * smooth((t - .45) / .3)) b = B.waste;
      else if (m < .33) b = B.heath;
      else if (m > .6) b = B.forest;
      else b = B.plain;
      biome[i] = b; }
  // a cell alone among others takes the ground of its neighbours; the sea, the peaks and the rivers' gaps stay as they are
  for (let pass = 0; pass < 2; pass++) { const old = Uint8Array.from(biome), cnt = new Uint8Array(12); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x, b = old[i]; if (b <= B.peaks) continue; cnt.fill(0); let same = 0;
        for (let d = 0; d < 8; d++) { const o = old[i + DY[d] * w + DX[d]]; cnt[o]++; if (o === b) same++; } if (same >= 3) continue; let best = b, top = same; for (let k = B.plain; k < 12; k++) if (cnt[k] > top) { top = cnt[k]; best = k; } if (top >= 4) biome[i] = best; } }
  C.biome = biome; C.peakAt = peakAt; C.hillAt = hillAt; C.highAt = highAt; C.slope = slope; }

// =====================================================================================================================
// THE NET: sites, and the ways between them
// =====================================================================================================================
const r2 = v => Math.round(v * 100) / 100;
// do the two segments p-q and r-s cross each other (touching at an end does not count)?
function crosses(px, py, qx, qy, rx, ry, sx, sy) { const d1 = (qx - px) * (ry - py) - (qy - py) * (rx - px), d2 = (qx - px) * (sy - py) - (qy - py) * (sx - px); if (!((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0))) return false;
  const d3 = (sx - rx) * (py - ry) - (sy - ry) * (px - rx), d4 = (sx - rx) * (qy - ry) - (sy - ry) * (qx - rx); return (d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0); }
// lines kept by the squares they pass through, to ask quickly what a new line would cross
function Lines(w, h, size) { this.size = size; this.bw = Math.ceil(w / size); this.bh = Math.ceil(h / size); this.box = Array.from({ length: this.bw * this.bh }, () => []); this.seg = []; }
Lines.prototype.span = function (a, b, f) { const z = this.size, x0 = Math.max(0, Math.floor(Math.min(a[0], b[0]) / z)), x1 = Math.min(this.bw - 1, Math.floor(Math.max(a[0], b[0]) / z)), y0 = Math.max(0, Math.floor(Math.min(a[1], b[1]) / z)), y1 = Math.min(this.bh - 1, Math.floor(Math.max(a[1], b[1]) / z)); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) f(this.box[y * this.bw + x]); };
Lines.prototype.add = function (id, pts) { for (let k = 1; k < pts.length; k++) { const s = this.seg.length; this.seg.push([id, pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1]]); this.span(pts[k - 1], pts[k], box => box.push(s)); } };
Lines.prototype.hits = function (pts, skip) { const out = [], seen = new Set(); for (let k = 1; k < pts.length; k++) { const a = pts[k - 1], b = pts[k]; this.span(a, b, box => { for (const s of box) { const g = this.seg[s]; if ((skip && skip(g[0])) || seen.has(s)) continue; if (crosses(a[0], a[1], b[0], b[1], g[1], g[2], g[3], g[4])) { seen.add(s); out.push(g[0]); } } }); } return out; };
function Union(n) { const p = new Int32Array(n); for (let i = 0; i < n; i++) p[i] = i; const find = i => { while (p[i] !== i) { p[i] = p[p[i]]; i = p[i]; } return i; }; return { find, join(a, b) { a = find(a); b = find(b); if (a === b) return false; if (a < b) p[b] = a; else p[a] = b; return true; } }; }
// a bent line from A to B in m steps; off is how far the middle is pushed aside, as a share of the length
function curve(P, Q, off, m) { const mx = (P.x + Q.x) / 2 - (Q.y - P.y) * off, my = (P.y + Q.y) / 2 + (Q.x - P.x) * off, pts = []; for (let k = 0; k <= m; k++) { const t = k / m, u = 1 - t; pts.push([r2(u * u * P.x + 2 * u * t * mx + t * t * Q.x), r2(u * u * P.y + 2 * u * t * my + t * t * Q.y)]); } return pts; }

// ---- sites: a staggered lattice, each point shaken a little and kept where a traveller can stand ----
function lattice(C) { const { w, h, n, step: s } = C, sd = mix(C.seed, 71), rowH = s * .8660254, cols = Math.floor((w - 8) / s), rows = Math.floor((h - 8) / rowH), at = new Int32Array(cols * rows).fill(-1), sites = [];
  const walk = new Uint8Array(n); for (let i = 0; i < n; i++) walk[i] = WALK[C.biome[i]] && C.lake[i] < 0 ? 1 : 0; C.walk = walk;
  const ok = (x, y) => { if (x < 3 || y < 3 || x > w - 3 || y > h - 3) return false; const i = Math.floor(y) * w + Math.floor(x); return walk[i] === 1 && C.river[i] < 2; };
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const bx = 4 + (i + (j & 1 ? .75 : .25)) * s, by = 4 + (j + .5) * rowH;
      for (let t = 0; t < 10; t++) { const x = r2(bx + (unit(sd, j * cols + i, t * 2) - .5) * .58 * s), y = r2(by + (unit(sd, j * cols + i, t * 2 + 1) - .5) * .58 * s); if (ok(x, y)) { at[j * cols + i] = sites.length; sites.push({ x, y, i, j }); break; } } }
  C.sites = sites; C.lat = { at, cols, rows }; }

const BENDS = [0, .17, -.17, .3, -.3, .42, -.42];
// the cells under a drawn line, taken every half cell along it: a way is judged as it is drawn
function under(C, pts) { const out = []; for (let k = 0; k + 1 < pts.length; k++) { const ax = pts[k][0], ay = pts[k][1], bx = pts[k + 1][0], by = pts[k + 1][1], m = Math.max(1, Math.ceil(dist(ax, ay, bx, by) * 2)); for (let j = 0; j <= m; j++) out.push(Math.floor(ay + (by - ay) * j / m) * C.w + Math.floor(ax + (bx - ax) * j / m)); } return out; }
// a way over open ground from A to B: the straightest line that keeps to ground one can walk and crosses the fewest rivers. Null if there is none.
function trace(C, P, Q, riv) { const L = dist(P.x, P.y, Q.x, Q.y), base = .16 * noise(C.seed + 77, (P.x + Q.x) / 22, (P.y + Q.y) / 22); let best = null;
  for (const o of BENDS) { const pts = curve(P, Q, base + o, Math.max(3, Math.round(L / 1.2))); if (under(C, pts).some(i => !C.walk[i])) continue; const hit = riv.hits(pts); let cross = 0; const stems = []; for (const k of hit) { const p = C.riverPieces[k]; if (p.width > cross) cross = p.width; if (!stems.includes(p.stem)) stems.push(p.stem); }
    const score = hit.length * (cross === 3 ? 30 : 10) + Math.abs(base + o) * 3; if (!best || score < best.score) best = { score, pts, len: L, cross, stems, over: null }; if (!hit.length && o === 0) break; }
  return best; }
// a way over what cannot be walked: water (a ferry, or a winter road where the water is frozen) or peaks (a pass). Null if both lie between, or open ground does.
function traceOver(C, P, Q) { const L = dist(P.x, P.y, Q.x, Q.y); let best = null;
  for (const o of [0, .12, -.12, .24, -.24]) { const pts = curve(P, Q, o, Math.max(3, Math.round(L / 1.2))), cells = under(C, pts); let water = 0, ice = 0, peaks = 0, first = -1, last = -1, inner = 0, top = 0;
    cells.forEach((i, k) => { if (C.walk[i]) return; if (C.biome[i] === B.peaks) { peaks++; if (C.E[i] > top) top = C.E[i]; } else { water++; if (C.biome[i] === B.ice) ice++; } if (first < 0) first = k; last = k; });
    if (first < 0 || (water && peaks)) continue; for (let k = first; k <= last; k++) if (C.walk[cells[k]]) inner++; if (inner > 2) continue;
    const score = peaks ? peaks + 8 * top : water + Math.abs(o) * 4; if (!best || score < best.score) best = { score, pts, len: L, cross: 0, stems: [], over: peaks ? 'pass' : ice === water ? 'ice' : 'ferry' }; }
  return best; }

// ---- the ways that could be: between neighbours on the lattice over open ground, and the few ferries and passes the land needs ----
function ways(C) { const { w, h, step: s } = C, { at, cols, rows } = C.lat; let sites = C.sites;
  const riv = new Lines(w, h, 4); C.riverPieces.forEach((p, k) => { if (p.width >= 2) riv.add(k, p.pts); }); C.rivLines = riv;
  let links = []; const linked = new Set(), key = (a, b) => a < b ? a * 65536 + b : b * 65536 + a;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = at[j * cols + i]; if (a < 0) continue; const p = j & 1;
      for (const [di, dj] of [[1, 0], [p - 1, 1], [p, 1]]) { const I = i + di, J = j + dj; if (I < 0 || I >= cols || J >= rows) continue; const b = at[J * cols + I]; if (b < 0) continue; const t = trace(C, sites[a], sites[b], riv); if (t) { t.a = a; t.b = b; links.push(t); linked.add(key(a, b)); } } }
  // every pair within reach that open ground does not join may be joined over water or peaks
  const z = s * 3.1, bw = Math.ceil(w / z), box = Array.from({ length: bw * Math.ceil(h / z) }, () => []); sites.forEach((p, id) => box[Math.floor(p.y / z) * bw + Math.floor(p.x / z)].push(id));
  const near = (p, r, f) => { const x0 = Math.max(0, Math.floor((p.x - r) / z)), x1 = Math.min(bw - 1, Math.floor((p.x + r) / z)), y0 = Math.max(0, Math.floor((p.y - r) / z)), y1 = Math.min(box.length / bw - 1, Math.floor((p.y + r) / z)); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) for (const id of box[y * bw + x]) f(id); };
  let over = []; sites.forEach((p, a) => near(p, z, b => { if (b <= a || linked.has(key(a, b)) || dist(p.x, p.y, sites[b].x, sites[b].y) > z) return; const t = traceOver(C, p, sites[b]); if (t) { t.a = a; t.b = b; over.push(t); } }));
  over.sort((p, q) => p.len - q.len || p.a - q.a || p.b - q.b);
  const lines = new Lines(w, h, 6); links.forEach((e, k) => lines.add(k, e.pts)); const clear = e => !lines.hits(e.pts, k => { const g = links[k]; return g.a === e.a || g.b === e.a || g.a === e.b || g.b === e.b; }).length;
  const take = e => { lines.add(links.length, e.pts); links.push(e); e.taken = true; };
  // first the crossings without which a part of the land could not be reached at all
  const U = Union(sites.length); for (const e of links) U.join(e.a, e.b);
  for (const e of over) if (U.find(e.a) !== U.find(e.b) && clear(e)) { U.join(e.a, e.b); take(e); }
  const size = new Map(); sites.forEach((p, id) => size.set(U.find(id), (size.get(U.find(id)) || 0) + 1)); let main = -1; for (const [k, v] of size) if (main < 0 || v > size.get(main) || (v === size.get(main) && k < main)) main = k;
  // an island of some size that is still alone gets one long ferry to the nearest shore; smaller ones stay empty
  const parts = [...size.keys()].filter(k => k !== main && size.get(k) >= 7).sort((a, b) => size.get(b) - size.get(a) || a - b);
  for (const part of parts) { let best = null; sites.forEach((p, a) => { if (U.find(a) !== part) return; near(p, s * 13, b => { if (U.find(b) !== U.find(main)) return; const d = dist(p.x, p.y, sites[b].x, sites[b].y); if (d > s * 13 || (best && d >= best.len)) return; const t = traceOver(C, p, sites[b]); if (t && t.over !== 'pass') { t.a = a; t.b = b; if (clear(t)) best = t; } }); }); if (best) { U.join(best.a, best.b); best.far = true; take(best); } }
  const keep = sites.map((p, id) => U.find(id) === U.find(main)), newId = []; let c = 0; keep.forEach((k, id) => { newId[id] = k ? c++ : -1; });
  sites = sites.filter((p, id) => keep[id]); links = links.filter(e => keep[e.a] && keep[e.b]); for (const e of links) { e.a = newId[e.a]; e.b = newId[e.b]; } over = over.filter(e => !e.taken && keep[e.a] && keep[e.b]); for (const e of over) { e.a = newId[e.a]; e.b = newId[e.b]; }
  sites.forEach((p, id) => { p.id = id; p.links = []; }); links.forEach((e, k) => { sites[e.a].links.push(k); sites[e.b].links.push(k); });
  // then those that spare a long way round: a ferry over a firth, a pass through a range
  const lines2 = new Lines(w, h, 6); links.forEach((e, k) => lines2.add(k, e.pts)); const clear2 = e => !lines2.hits(e.pts, k => { const g = links[k]; return g.a === e.a || g.b === e.a || g.a === e.b || g.b === e.b; }).length;
  const hops = (a, b, max) => { const d = new Map([[a, 0]]), q = [a]; for (let k = 0; k < q.length; k++) { const v = q[k], dv = d.get(v); if (v === b) return dv; if (dv >= max) continue; for (const li of sites[v].links) { const e = links[li], u = e.a === v ? e.b : e.a; if (!d.has(u)) { d.set(u, dv + 1); q.push(u); } } } return max + 1; };
  const spare = { ferry: 0, pass: 0, ice: 0 }, cap = { ferry: 9, pass: 9, ice: 4 };
  for (const e of over) { if (spare[e.over] >= cap[e.over] || e.len < s * 1.2) continue; const mx = (sites[e.a].x + sites[e.b].x) / 2, my = (sites[e.a].y + sites[e.b].y) / 2;
    if (links.some(g => g.over && dist(mx, my, (sites[g.a].x + sites[g.b].x) / 2, (sites[g.a].y + sites[g.b].y) / 2) < s * 5)) continue; if (hops(e.a, e.b, 13) <= 13 || !clear2(e)) continue;
    spare[e.over]++; lines2.add(links.length, e.pts); sites[e.a].links.push(links.length); sites[e.b].links.push(links.length); links.push(e); }
  C.sites = sites; C.links = links; }

// ---- settlements: cities where a river meets the sea or another river, on a sheltered shore, in rich lowland; towns between them; villages where there is land to farm ----
function settle(C) { const { w, h, n, step: s, sites, biome, river, land, lake } = C, sd = mix(C.seed, 81), N = sites.length, mouth = new Uint8Array(n), meet = new Uint8Array(n);
  for (const S of C.stems) { if (S.width < 2) continue; const last = S.cells[S.cells.length - 1]; if (S.to === 'sea' && biome[S.into] === B.sea) mouth[last] = S.width; else if (S.to === 'river') meet[S.into] = 1; else if (S.to === 'lake') meet[last] = 1; }
  for (const p of sites) { const cx = Math.floor(p.x), cy = Math.floor(p.y), r = 7; let riv = 0, m = 0, j = 0, coast = 0, shore = 0, seaN = 0, good = 0, tot = 0;
    for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) { if (x < 0 || y < 0 || x >= w || y >= h) continue; const d2 = (x - cx) * (x - cx) + (y - cy) * (y - cy); if (d2 > r * r) continue; const i = y * w + x, b = biome[i]; tot++;
        if (!land[i]) { if (b === B.sea) { seaN++; if (d2 <= 9) coast = 1; } } else if (lake[i] >= 0) { if (d2 <= 9) shore = 1; } else if (C.temp[i] > .3) good += b === B.plain ? 1 : b === B.forest ? .55 : b === B.heath ? .4 : 0;
        if (d2 <= 9 && river[i] > riv) riv = river[i]; if (d2 <= 18) { if (mouth[i] > m) m = mouth[i]; if (meet[i]) j = 1; } }
    const b = biome[Math.floor(p.y) * w + Math.floor(p.x)], harsh = b === B.marsh || b === B.waste || b === B.snow || b === B.highland ? 1 : 0, cold = C.temp[Math.floor(p.y) * w + Math.floor(p.x)] < .32 ? 1 : 0, haven = coast ? (seaN / tot > .1 && seaN / tot < .6 ? 1.3 : .5) : 0; good /= tot;
    p.draw = (m ? 1.6 + .6 * m : 0) + 1.6 * j + [0, .2, .9, 1.5][riv] + haven + .8 * shore + 4.5 * good; p.harsh = harsh; p.cold = cold; p.hill = b === B.hills ? 1 : 0; p.good = good; p.water = riv >= 2 || coast || shore ? 1 : 0; p.riv = riv; p.mouth = m; p.shore = shore; p.coast = coast; p.town = null; }
  const placed = [], far = (p, d, kinds) => placed.every(q => (kinds && !kinds.includes(q.town)) || dist(p.x, p.y, q.x, q.y) >= d);
  const place = (kind, count, score, gap) => { const order = sites.filter(p => !p.town).map(p => [score(p), p]).sort((a, b) => b[0] - a[0] || a[1].id - b[1].id); let c = 0; for (const [v, p] of order) { if (c >= count || v < -50) break; if (!gap(p)) continue; p.town = kind; placed.push(p); c++; } };
  const edge = p => p.links.length >= 3 ? 0 : 3;                                                    // a town wants ways out
  place('city', clamp(Math.round(N / 250), 6, 11), p => p.draw - 6 * p.harsh - 1.3 * p.hill - 1.6 * p.cold - edge(p) + .8 * unit(sd, p.id, 1), p => far(p, s * 9.5));
  place('town', Math.round(N / 54), p => .6 * p.draw - 2.2 * p.harsh - .5 * p.hill - .5 * p.cold - edge(p) + 1.6 * unit(sd, p.id, 2), p => far(p, s * 4.6));
  place('village', Math.round(N / 21), p => (p.links.length < 2 ? -99 : 0) + 4 * p.good + .5 * p.water - 1.4 * p.harsh - .3 * p.cold + 1.3 * unit(sd, p.id, 3), p => far(p, s * 2.3));
  // fields round them, as far as the place is large
  for (const p of placed) { const R = p.town === 'city' ? 8.5 : p.town === 'town' ? 5.4 : 3.1, cx = Math.floor(p.x), cy = Math.floor(p.y), r = Math.ceil(R * 1.3); p.fields = [];
    for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) { if (x < 0 || y < 0 || x >= w || y >= h) continue; const i = y * w + x, b = biome[i]; if (b !== B.plain && b !== B.forest && b !== B.heath && (b !== B.hills || p.town === 'village')) continue;
        const d = dist(x + .5, y + .5, p.x, p.y) / (R * (1 + .3 * noise(sd, x / 6, y / 6))); if (d < (b === B.plain ? 1 : b === B.forest ? .62 : b === B.heath ? .5 : .36)) { p.fields.push(i, b); biome[i] = B.farmland; } } }
  C.towns = placed; }

// the cheapest way from a to b over the links, by a cost for each link; returns the links of the way
function cheapest(C, a, b, cost) { const N = C.sites.length, d = new Float64Array(N).fill(1e18), via = new Int32Array(N).fill(-1), heap = new Heap(256); d[a] = 0; heap.push(0, a);
  while (heap.n) { const v = heap.pop(); if (heap.key > d[v]) continue; if (v === b) break; for (const li of C.sites[v].links) { const e = C.links[li], u = e.a === v ? e.b : e.a, c = d[v] + cost(li); if (c < d[u]) { d[u] = c; via[u] = li; heap.push(c, u); } } }
  const out = []; for (let v = b; v !== a && via[v] >= 0;) { const e = C.links[via[v]]; out.push(via[v]); v = e.a === v ? e.b : e.a; } return out.reverse(); }
const TOIL = [9, 9, 9, 1, .9, 1.5, 2.6, 1.15, 1.7, 2.3, 1.8, 2];                                      // by biome: how hard the ground is on a traveller with a cart
function toil(C, e) { let t = 0; for (const p of e.pts) t += TOIL[C.biome[Math.floor(p[1]) * C.w + Math.floor(p[0])]]; return t / e.pts.length; }
function roughShare(C, e) { let t = 0; for (const p of e.pts) t += ROUGH[C.biome[Math.floor(p[1]) * C.w + Math.floor(p[0])]]; return t / e.pts.length; }

// ---- main roads: every city and town is joined to its neighbours by the cheapest way; a way that others already use is cheaper, so roads gather into highways ----
function roads(C) { const { sites, links, step: s } = C, big = C.towns.filter(p => p.town !== 'village'), pairs = new Map(), key = (a, b) => a < b ? a * 65536 + b : b * 65536 + a;
  const base = links.map(e => e.over ? (e.over === 'pass' ? 5 : 6) + e.len / s : e.len / s * toil(C, e) + (e.cross === 3 ? 6 : e.cross === 2 ? 2.2 : 0));
  const reach = a => { const d = new Float64Array(sites.length).fill(1e18), heap = new Heap(256); d[a] = 0; heap.push(0, a); while (heap.n) { const v = heap.pop(); if (heap.key > d[v]) continue; for (const li of sites[v].links) { const e = links[li], u = e.a === v ? e.b : e.a, c = d[v] + base[li]; if (c < d[u]) { d[u] = c; heap.push(c, u); } } } return d; };
  for (const p of big) { const d = reach(p.id), city = p.town === 'city', near = big.filter(q => q !== p && (!city || q.town === 'city')).map(q => [d[q.id], q]).sort((a, b) => a[0] - b[0] || a[1].id - b[1].id).slice(0, city ? 3 : 2); near.forEach(([cost, q], k) => { if (k < (city ? 2 : 1) || dist(p.x, p.y, q.x, q.y) < s * 16) pairs.set(key(p.id, q.id), [p, q, dist(p.x, p.y, q.x, q.y)]); }); }
  const all = []; for (let i = 0; i < big.length; i++) for (let j = i + 1; j < big.length; j++) all.push([big[i], big[j], dist(big[i].x, big[i].y, big[j].x, big[j].y)]); all.sort((a, b) => a[2] - b[2] || a[0].id - b[0].id || a[1].id - b[1].id);
  const U = Union(sites.length); for (const t of all) if (U.join(t[0].id, t[1].id)) pairs.set(key(t[0].id, t[1].id), t);          // and none is left out: the shortest tree over all of them
  const rank = t => (t[0].town === 'city' ? 0 : 1) + (t[1].town === 'city' ? 0 : 1), list = [...pairs.values()].sort((a, b) => rank(a) - rank(b) || a[2] - b[2] || a[0].id - b[0].id || a[1].id - b[1].id);
  for (const e of links) e.main = false; for (const [p, q] of list) for (const li of cheapest(C, p.id, q.id, k => base[k] * (links[k].main ? .5 : 1))) links[li].main = true;
  C.roadCost = base; }

// ---- thinning: of the ways that could be, the roads stay, rivers are crossed only here and there, and of the rest enough are dropped to give the net a shape ----
function thin(C) { const { sites, links, step: s } = C, sd = mix(C.seed, 91), N = sites.length, alive = links.map(() => true), deg = sites.map(p => p.links.length);
  const reach = (a, b, max, skip) => { const seen = new Map([[a, 0]]), q = [a]; for (let k = 0; k < q.length; k++) { const v = q[k], dv = seen.get(v); if (dv >= max) continue; for (const li of sites[v].links) { if (li === skip || !alive[li]) continue; const e = links[li], u = e.a === v ? e.b : e.a; if (u === b) return true; if (!seen.has(u)) { seen.set(u, dv + 1); q.push(u); } } } return false; };
  const drop = li => { alive[li] = false; deg[links[li].a]--; deg[links[li].b]--; }, order = links.map((e, k) => k).sort((a, b) => unit(sd, a, 1) - unit(sd, b, 1) || a - b);
  // rivers: a ford every so often along a river, a ferry now and then over a great one; the other ways over them go, unless a place would be cut off
  const kept = []; links.forEach((e, k) => { if (e.cross && (e.main || e.over)) kept.push(e); });
  const mid = e => [(sites[e.a].x + sites[e.b].x) / 2, (sites[e.a].y + sites[e.b].y) / 2], lone = (e, gap) => { const m = mid(e); return kept.every(g => !g.stems.some(t => e.stems.includes(t)) || dist(m[0], m[1], mid(g)[0], mid(g)[1]) >= gap); };
  for (const k of order) { const e = links[k]; if (!e.cross || e.main || e.over) continue; if (lone(e, e.cross === 3 ? s * 9 : s * 3.6) && e.stems.length === 1) { kept.push(e); e.ford = true; continue; } if (reach(e.a, e.b, N, k)) drop(k); else { kept.push(e); e.ford = true; } }
  // the rest: a way is dropped only if its two ends stay joined by a short way round, and no place is left with fewer ways than it should have
  const least = sites.map(p => p.town === 'city' ? 4 : p.town === 'town' ? 3 : unit(sd, p.id, 2) < .13 && !p.town ? 1 : 2); let ways = 0; for (const a of alive) if (a) ways++;
  const want = C.waysPerSite * N / 2, sparse = e => noise(sd, (sites[e.a].x + sites[e.b].x) / 80, (sites[e.a].y + sites[e.b].y) / 80) * .3;       // some country has fewer ways than other country
  for (let round = 0; round < 3 && ways > want; round++) for (const k of order) { if (ways <= want) break; const e = links[k]; if (!alive[k] || e.main || e.over || e.ford) continue; if (deg[e.a] <= least[e.a] || deg[e.b] <= least[e.b]) continue;
      if (round < 2 && unit(sd, k, 3 + round) < (roughShare(C, e) >= .5 ? .25 : .5) + sparse(e)) continue; if (!reach(e.a, e.b, round ? 7 : 5, k)) continue; drop(k); ways--; }
  // and some places are the end of their way
  for (const p of sites) { if (least[p.id] !== 1 || unit(sd, p.id, 9) > .6) continue; for (const k of p.links.slice().sort((a, b) => unit(sd, a, 8) - unit(sd, b, 8) || a - b)) { if (deg[p.id] <= 1) break; const e = links[k], o = e.a === p.id ? e.b : e.a; if (!alive[k] || e.main || e.over || e.ford || deg[o] <= Math.max(2, least[o])) continue; if (reach(e.a, e.b, 8, k)) drop(k); } }
  // what is left becomes the edges
  const edges = []; links.forEach((e, k) => { if (!alive[k]) return; const rough = roughShare(C, e) >= .5; let kind, days;
    if (e.over) { kind = e.over === 'ferry' ? 'ferry' : 'pass'; days = 3; } else if (e.cross) { if (e.main) { kind = 'bridge'; days = 1; } else if (e.cross === 3) { kind = 'ferry'; days = 3; } else { kind = 'ford'; days = 2; } }
    else if (e.main) { kind = 'road'; days = 1; } else if (rough) { kind = 'path'; days = 2; } else { kind = 'track'; days = 1; }
    edges.push({ id: edges.length, a: e.a, b: e.b, kind, days, pts: e.pts, main: !!e.main, over: e.over || (e.cross ? 'river' : null), stems: e.stems, len: e.len }); });
  for (const p of sites) p.edges = []; for (const e of edges) { sites[e.a].edges.push(e.id); sites[e.b].edges.push(e.id); }
  C.edges = edges; }

// =====================================================================================================================
// THE PEOPLE: where a run may begin, lands, realms, and what the geography fixes
// =====================================================================================================================
const GROUP = [9, 9, 9, 0, 0, 1, 2, 3, 4, 4, 5, 6];                         // by biome, the sort of country: open, wood, wet, dry, high, dead, cold
function hopsFrom(X, from, stop) { const N = X.sites.length, d = new Int32Array(N).fill(1e9), q = []; for (const a of from) { d[a] = 0; q.push(a); }
  for (let k = 0; k < q.length; k++) { const v = q[k]; if (stop != null && d[v] >= stop) continue; for (const [u] of X.adj[v]) if (d[u] > d[v] + 1) { d[u] = d[v] + 1; q.push(u); } } return d; }
function daysFrom(X, a) { const N = X.sites.length, d = new Float64Array(N).fill(1e9), heap = new Heap(64); d[a] = 0; heap.push(0, a);
  while (heap.n) { const v = heap.pop(); if (heap.key > d[v]) continue; for (const [u, ei] of X.adj[v]) { const c = d[v] + X.edges[ei].days; if (c < d[u]) { d[u] = c; heap.push(c, u); } } } return d; }
const link = X => X.sites.map(p => p.edges.map(ei => { const e = X.edges[ei]; return [e.a === p.id ? e.b : e.a, ei]; }));

// what the lie of each site is: its country, and whether peaks, great water or ice are close by
function survey(C) { const { w, h, sites, biome } = C; C.adj = link(C);
  for (const p of sites) { const cx = Math.floor(p.x), cy = Math.floor(p.y); p.b = biome[cy * w + cx]; p.g = GROUP[p.b]; p.peaks = 0; p.big = 0; p.ice = 0;
    for (let y = cy - 4; y <= cy + 4; y++) for (let x = cx - 4; x <= cx + 4; x++) { if (x < 0 || y < 0 || x >= w || y >= h) continue; const d2 = (x - cx) * (x - cx) + (y - cy) * (y - cy), j = y * w + x; if (d2 > 16) continue;
        if (biome[j] === B.peaks) p.peaks = 1; if (d2 <= 8 && (biome[j] === B.sea || C.river[j] === 3)) p.big = 1; if (d2 <= 10 && biome[j] === B.ice) p.ice = 1; }
    const has = k => p.edges.some(e => C.edges[e].kind === k) ? 1 : 0; p.ferry = has('ferry'); p.pass = has('pass'); p.road = p.edges.some(e => C.edges[e].main) ? 1 : 0; } }

// ---- places to begin: quiet sites in mild country, well apart, and all of them far from the cold end of the land, so that what is late for one run is late for every run ----
function starts(C) { const { sites, step: s, w } = C, N = sites.length, sd = mix(C.seed, 111), toTown = hopsFrom(C, C.towns.map(p => p.id)), toCity = hopsFrom(C, C.towns.filter(p => p.town === 'city').map(p => p.id));
  const plain = e => { const k = C.edges[e].kind; return k === 'road' || k === 'track' || k === 'path'; };
  const quiet = p => !p.town && p.edges.length >= 3 && p.edges.length <= 5 && (p.g === 0 || p.g === 1 || p.g === 3) && C.temp[Math.floor(p.y) * w + Math.floor(p.x)] > .4 && toTown[p.id] >= 1 && toTown[p.id] <= 4 && toCity[p.id] >= 2 && p.edges.every(plain);
  const cands = []; for (const p of sites.filter(quiet).sort((a, b) => unit(sd, a.id, 1) - unit(sd, b.id, 1) || a.id - b.id)) { if (cands.some(c => dist(c.p.x, c.p.y, p.x, p.y) < s * 2.6)) continue; const near = hopsFrom(C, [p.id], 8); let room = 0; for (let i = 0; i < N; i++) if (near[i] <= 8) room++; if (room >= 75) cands.push({ p }); }
  const snow = sites.filter(p => p.g === 6).map(p => p.id); let maxFar = 0;
  for (const c of cands) { const d = daysFrom(C, c.p.id), sorted = Float64Array.from(d).sort(); c.far = sorted[Math.floor((N - 1) * .97)]; c.f = new Float32Array(N); for (let i = 0; i < N; i++) c.f[i] = Math.min(1, d[i] / c.far); let t = 0; for (const i of snow) t += c.f[i]; c.snow = snow.length ? t / snow.length : 1; if (c.far > maxFar) maxFar = c.far; }
  const like = c => (c.p.g === 0 ? .25 : c.p.g === 3 ? .15 : 0) + (c.p.edges.length === 4 ? .1 : 0) + .3 * unit(sd, c.p.id, 2), chosen = [], minF = new Float32Array(N).fill(1);
  const reserve = c => { let k = 0; for (let i = 0; i < N; i++) if (Math.min(minF[i], c.f[i]) >= .7) k++; return k / N; }, take = c => { chosen.push(c); for (let i = 0; i < N; i++) if (c.f[i] < minF[i]) minF[i] = c.f[i]; };
  const first = cands.filter(c => c.snow >= .7).sort((a, b) => (like(b) + 1.5 * (1 - b.far / maxFar) + b.snow) - (like(a) + 1.5 * (1 - a.far / maxFar) + a.snow) || a.p.id - b.p.id)[0] || cands.slice().sort((a, b) => b.snow - a.snow || a.p.id - b.p.id)[0];
  if (first) take(first);
  for (const [apart, kept, cold] of [[13, .09, .68], [10, .07, .62], [8, .05, .55]]) { while (chosen.length < C.startCount) { const hop = hopsFrom(C, chosen.map(c => c.p.id)); let best = null, bv = -1e9;
      for (const c of cands) { if (chosen.includes(c) || hop[c.p.id] < apart || c.snow < cold || reserve(c) < kept) continue; const v = like(c) + Math.min(hop[c.p.id], 30) / 30; if (v > bv) { bv = v; best = c; } } if (!best) break; take(best); } if (chosen.length >= 4) break; }
  C.starts = chosen.map(c => c.p.id); C.minF = minF; C.toTown = toTown; C.fromStart = hopsFrom(C, C.starts); for (const id of C.starts) sites[id].start = true; }

// two parts of a set of sites that hang together, as even as the ways allow
function bisect(C, ids) { const inside = new Set(ids), sweep = a => { const d = new Map([[a, 0]]), q = [a]; for (let k = 0; k < q.length; k++) for (const [u] of C.adj[q[k]]) if (inside.has(u) && !d.has(u)) { d.set(u, d.get(q[k]) + 1); q.push(u); } return q[q.length - 1]; };
  const a = sweep(ids[0]), b = sweep(a), side = new Map([[a, 0], [b, 1]]), front = [[a], [b]], count = [1, 1];
  while (count[0] + count[1] < ids.length) { let t = count[0] <= count[1] ? 0 : 1; if (!front[t].length) t = 1 - t; if (!front[t].length) break; const v = front[t][0]; let grew = false;
    for (const [u] of C.adj[v]) if (inside.has(u) && !side.has(u)) { side.set(u, t); front[t].push(u); count[t]++; grew = true; break; } if (!grew) front[t].shift(); }
  return [ids.filter(i => side.get(i) === 0), ids.filter(i => side.get(i) !== 0)]; }

// ---- lands: first the small lands of the kinds that have little to offer, each set where its ground is; then the rest of the country is shared out round the cities and towns ----
const SMALL = ['catacomb', 'mine', 'ferry', 'fallen-hall'], MIDDLE = ['standing-stones', 'ice-road'], LARGE = ['market-town', 'pilgrim-road', 'old-road', 'heath', 'garrison', 'battlefield'];
function lands(C) { const { sites, step: s } = C, N = sites.length, sd = mix(C.seed, 121), of = new Int32Array(N).fill(-1), list = [], far = C.fromStart, toTown = C.toTown;
  const free = p => of[p.id] < 0 && p.town !== 'city' && p.town !== 'town' && far[p.id] >= 3;
  const grow = (c, size, fit) => { const inside = new Set([c.id]), hop = new Map([[c.id, 0]]), out = [c.id];
    while (out.length < size) { let best = -1, bv = -1e9; for (const v of out) for (const [u] of C.adj[v]) { if (inside.has(u) || !free(sites[u])) continue; if (!hop.has(u) || hop.get(u) > hop.get(v) + 1) hop.set(u, hop.get(v) + 1); let ties = 0; for (const [x] of C.adj[u]) if (inside.has(x)) ties++;
          const val = fit(sites[u]) - .16 * hop.get(u) + .28 * (ties - 1) + .1 * unit(sd, u, 3); if (val > bv || (val === bv && u < best)) { bv = val; best = u; } } if (best < 0) break; inside.add(best); out.push(best); }
    // a pocket that the new land would cut off from everything else belongs to it
    for (const v of out.slice()) for (const [u] of C.adj[v]) { if (inside.has(u) || of[u] >= 0) continue; const seen = new Set([u]), q = [u]; for (let k = 0; k < q.length && q.length < 12; k++) for (const [x] of C.adj[q[k]]) if (!inside.has(x) && of[x] < 0 && !seen.has(x)) { seen.add(x); q.push(x); }
        if (q.length < 12) for (const x of q) { if (!free(sites[x])) return null; inside.add(x); out.push(x); } }
    return out; };
  const small = (kind, count, fit, centre, least, proof, made) => { made = made || []; const cands = sites.filter(p => free(p) && centre(p)).map(p => { let t = fit(p), k = 1; for (const [u] of C.adj[p.id]) { t += fit(sites[u]); k++; for (const [x] of C.adj[u]) { t += .5 * fit(sites[x]); k += .5; } } return [t / k + .15 * unit(sd, p.id, 4), p]; }).sort((a, b) => b[0] - a[0] || a[1].id - b[1].id);
    for (const [, p] of cands) { if (made.length >= count) break; if (of[p.id] >= 0 || made.some(q => dist(q.x, q.y, p.x, p.y) < s * 11)) continue; const got = grow(p, 13 + Math.floor(unit(sd, p.id, 5) * 4), fit); if (!got || got.length < 12 || got.length > 18) continue;
      let t = 0; for (const v of got) t += fit(sites[v]); if (t / got.length < least || (proof && !proof(got))) continue; for (const v of got) of[v] = list.length; list.push({ sites: got, lock: kind }); made.push(p); } return made; };
  const more = N > 2250 ? 1 : 0;
  const tomb = p => 1 + (p.g === 5 ? .7 : p.g === 4 ? .3 : p.g === 6 ? .1 : 0) - (p.town ? .5 : 0) + 2 * (C.minF[p.id] - .7), tombs = small('catacomb', 3, tomb, p => C.minF[p.id] >= .74, .95, got => got.every(v => C.minF[v] >= .64));
  if (tombs.length < 2) small('catacomb', 2, tomb, p => C.minF[p.id] >= .62, .6, got => got.every(v => C.minF[v] >= .56), tombs);
  small('mine', 3 + more, p => (p.g === 4 ? 1 : p.b === B.snow && p.peaks ? .6 : 0) + .5 * p.peaks - .15 * p.road, p => p.g === 4 && far[p.id] >= 9, .9);
  small('ferry', 3 + more, p => Math.min(2, 1.6 * p.ferry + (p.g === 2 ? 1.1 : 0) + .7 * p.big), p => (p.ferry || p.g === 2 || p.big) && far[p.id] >= 4, .75, got => got.filter(v => sites[v].ferry).length >= 2 || got.filter(v => sites[v].g === 2).length >= 4 || got.filter(v => sites[v].big).length >= got.length * .6);
  small('fallen-hall', 3, p => (p.g === 1 || p.g === 4 ? 1 : p.g === 3 ? .5 : .15) + (toTown[p.id] >= 3 ? .4 : 0) - .5 * p.road - (p.town ? .6 : 0), p => toTown[p.id] >= 3 && far[p.id] >= 9 && C.minF[p.id] >= .22 && C.minF[p.id] < .8, .9);
  // the rest: seeds at the cities, at towns, and wherever is furthest from every seed so far; each site goes to the seed it reaches most cheaply, and rivers, ranges and a change of country make the going dear
  const cost = (v, u, ei) => { const k = C.edges[ei].kind; return 1 + (sites[v].g !== sites[u].g ? 1.2 : 0) + (k === 'bridge' || k === 'ford' ? 1.5 : k === 'ferry' || k === 'pass' ? 4 : 0); };
  const spreadFrom = (seeds, d, own, bias) => { const heap = new Heap(256); seeds.forEach((a, k) => { const from = bias ? bias[k] : 0; if (d[a] > from) { d[a] = from; if (own) own[a] = k; heap.push(from, a); } }); while (heap.n) { const v = heap.pop(); if (heap.key > d[v]) continue; for (const [u, ei] of C.adj[v]) { if (of[u] >= 0 && of[u] < fixed) continue; const c = d[v] + cost(v, u, ei); if (c < d[u]) { d[u] = c; if (own) own[u] = own[v]; heap.push(c, u); } } } };
  const fixed = list.length, open = sites.filter(p => of[p.id] < 0), want = Math.max(1, Math.round(open.length / C.landSize)), seeds = [], d = new Float64Array(N).fill(1e9);
  for (const p of C.towns) if (p.town === 'city' && of[p.id] < 0) seeds.push(p.id); spreadFrom(seeds, d);
  for (const p of C.towns) if (p.town === 'town' && of[p.id] < 0 && d[p.id] >= 7 && seeds.length < want * .7) { seeds.push(p.id); spreadFrom([p.id], d); }
  for (;;) { let best = -1; for (const p of open) if (best < 0 || d[p.id] > d[best]) best = p.id; if (best < 0 || d[best] <= 2 || (seeds.length >= want && d[best] < 1e8)) break; seeds.push(best); spreadFrom([best], d); }
  // twice each seed moves to the middle of what it holds; then a land that holds too much starts later and one that holds too little earlier, until they are of a size
  let own = new Int32Array(N).fill(-1); const bias = seeds.map(() => 0), even = open.length / seeds.length;
  for (let round = 0; round < 8; round++) { own = new Int32Array(N).fill(-1); const dd = new Float64Array(N).fill(1e9); spreadFrom(seeds, dd, own, bias); if (round === 7) break;
    const sx = seeds.map(() => 0), sy = seeds.map(() => 0), sc = seeds.map(() => 0); for (const p of open) { const k = own[p.id]; if (k < 0) continue; sx[k] += p.x; sy[k] += p.y; sc[k]++; }
    if (round < 2) seeds.forEach((a, k) => { if (sites[a].town === 'city' || !sc[k]) return; let best = a, bd = 1e9; for (const p of open) if (own[p.id] === k) { const e = dist(p.x, p.y, sx[k] / sc[k], sy[k] / sc[k]); if (e < bd) { bd = e; best = p.id; } } seeds[k] = best; });
    else seeds.forEach((a, k) => { bias[k] = clamp(bias[k] + 2.2 * (sc[k] - even) / even, -5, 7); }); }
  seeds.forEach(() => list.push({ sites: [], lock: null })); for (const p of open) { const k = own[p.id]; of[p.id] = fixed + (k < 0 ? 0 : k); list[of[p.id]].sites.push(p.id); }
  // sizes: a land too large is halved, a land too small joins the neighbour it shares most with; the small lands keep their bounds
  const bounds = L => { const m = new Map(); for (const v of L.sites) for (const [u] of C.adj[v]) if (of[u] !== of[v]) m.set(of[u], (m.get(of[u]) || 0) + 1); return m; };
  const put = (ids, k) => { for (const v of ids) of[v] = k; list[k].sites = ids; }, halve = k => { const [a, b] = bisect(C, list[k].sites); put(a, k); list.push({ sites: [], lock: null }); put(b, list.length - 1); };
  for (let turn = 0; turn < 900; turn++) { let k = list.findIndex(L => L.sites.length > 45); if (k >= 0) { list[k].lock = null; halve(k); continue; }
    k = -1; for (let i = 0; i < list.length; i++) { const z = list[i].sites.length; if (z > 0 && !list[i].keep && z < (list[i].lock ? 12 : turn < 500 ? 16 : 12) && (k < 0 || z < list[k].sites.length)) k = i; } if (k < 0) break;
    const L = list[k], nb = bounds(L); let best = -1, bv = -1e9; for (const [j, shared] of nb) { const M = list[j], sum = M.sites.length + L.sites.length, v = shared / L.sites.length - (sum > 45 ? 5 + sum / 45 : 0) - (M.lock ? (sum > 18 ? 9 : 2) : 0) + (majority(C, M.sites) === majority(C, L.sites) ? .4 : 0); if (v > bv || (v === bv && j < best)) { bv = v; best = j; } }
    if (best < 0) break; const M = list[best]; if (M.lock && M.sites.length + L.sites.length > 18 && L.sites.length >= 12) { L.keep = true; continue; }      // a small land of fair size is not swallowed by one that must stay small
    if (M.lock && M.sites.length + L.sites.length > 18) M.lock = null; put(M.sites.concat(L.sites), best); L.sites = []; }
  // the cold country is cut into lands of middling size, for the winter roads
  for (let k = 0; k < list.length; k++) { const L = list[k]; if (L.lock || L.sites.length < 31 || L.sites.filter(v => sites[v].g === 6).length < L.sites.length * .6) continue; const [a, b] = bisect(C, L.sites); if (a.length >= 14 && b.length >= 14) { put(a, k); list.push({ sites: [], lock: null }); put(b, list.length - 1); } }
  // and where there are more lands than the continent should have, the two smallest neighbours of like ground become one
  const most = Math.round(N / C.landMean); for (let turn = 0; turn < 60; turn++) { const live = list.filter(L => L.sites.length); if (live.length <= most) break; let pair = null, pv = 1e9;
    list.forEach((L, k) => { if (!L.sites.length || L.lock) return; const g = majority(C, L.sites); for (const [j, shared] of bounds(L)) { const M = list[j]; if (j <= k || M.lock) continue; const sum = L.sites.length + M.sites.length, h = majority(C, M.sites), like = h === g; if (sum > (g === 6 || h === 6 ? 30 : 42)) continue; const v = sum - .4 * shared - (like ? 6 : 0); if (v < pv) { pv = v; pair = [k, j]; } } });
    if (!pair) break; const [k, j] = pair; put(list[k].sites.concat(list[j].sites), k); list[j].sites = []; }
  C.lands = list.filter(L => L.sites.length).map((L, id) => ({ id, sites: L.sites.slice().sort((a, b) => a - b), lock: L.lock, kind: L.lock })); for (const L of C.lands) for (const v of L.sites) sites[v].land = L.id; }
function majority(C, ids) { const c = [0, 0, 0, 0, 0, 0, 0]; for (const v of ids) c[C.sites[v].g]++; let best = 0; for (let k = 1; k < 7; k++) if (c[k] > c[best]) best = k; return best; }

// ---- realms: territories grown outward from capitals by the cost of travel, so that rivers and ranges make the borders; the furthest and harshest lands are nobody's ----
function realms(C) { const { sites, lands: L, step: s } = C, N = sites.length, nb = L.map(() => new Map());
  for (const e of C.edges) { const a = sites[e.a].land, b = sites[e.b].land; if (a !== b) { nb[a].set(b, (nb[a].get(b) || 0) + 1); nb[b].set(a, (nb[b].get(a) || 0) + 1); } } C.landNb = nb;
  const cities = C.towns.filter(p => p.town === 'city'), caps = [];
  while (caps.length < Math.min(cities.length, C.realmCount)) { let best = null, bv = -1e9; for (const p of cities) { if (caps.includes(p)) continue; let near = 1e9; for (const q of caps) near = Math.min(near, dist(p.x, p.y, q.x, q.y)); const v = caps.length ? near / s + 1.5 * p.draw : p.draw; if (v > bv) { bv = v; best = p; } } caps.push(best); }
  const d = new Float64Array(N).fill(1e9), own = new Int32Array(N).fill(-1), heap = new Heap(256); caps.forEach((p, k) => { d[p.id] = 0; own[p.id] = k; heap.push(0, p.id); });
  while (heap.n) { const v = heap.pop(); if (heap.key > d[v]) continue; for (const [u, ei] of C.adj[v]) { const e = C.edges[ei], c = d[v] + e.days + (e.kind === 'bridge' ? 2 : e.kind === 'ford' ? 3 : e.kind === 'ferry' || e.kind === 'pass' ? 7 : 0); if (c < d[u]) { d[u] = c; own[u] = own[v]; heap.push(c, u); } } }
  let maxD = 0; for (const X of L) { const votes = caps.map(() => 0); let t = 0, harsh = 0; for (const v of X.sites) { votes[own[v]]++; t += d[v]; const p = sites[v]; if (p.g === 6 || p.g === 5 || p.g === 2 || p.b === B.highland) harsh++; }
    let k = 0; for (let i = 1; i < votes.length; i++) if (votes[i] > votes[k]) k = i; X.realm = k; X.reach = t / X.sites.length; X.harsh = harsh / X.sites.length; if (X.reach > maxD) maxD = X.reach; X.city = X.sites.some(v => sites[v].town === 'city'); X.townN = X.sites.filter(v => sites[v].town === 'town').length; }
  const wild = X => X.reach / maxD + .5 * X.harsh - .25 * X.townN + (X.lock === 'catacomb' || X.lock === 'fallen-hall' ? .3 : 0), order = L.filter(X => !X.city).sort((a, b) => wild(b) - wild(a) || a.id - b.id);
  for (let k = 0; k < Math.min(order.length, Math.round(L.length * C.wildShare)); k++) order[k].realm = -1;
  // a realm hangs together: land cut off from its capital falls to the neighbour it shares most with, or to nobody
  const whole = k => { const home = sites[caps[k].id].land; L[home].realm = k; const seen = new Set([home]), q = [home]; for (let i = 0; i < q.length; i++) for (const j of nb[q[i]].keys()) if (L[j].realm === k && !seen.has(j)) { seen.add(j); q.push(j); } return seen; };
  for (let pass = 0; pass < 4; pass++) caps.forEach((p, k) => { const seen = whole(k); for (const X of L) if (X.realm === k && !seen.has(X.id)) { let best = -1, bv = 0; if (pass < 3) for (const [j, shared] of nb[X.id]) { const r = L[j].realm; if (r >= 0 && r !== k && shared > bv) { bv = shared; best = r; } } X.realm = best; } });
  const R = caps.map((p, k) => ({ id: k, capital: p.id, faction: 'crown', lands: [] }));
  // of the lands that are nobody's, two stretches may have masters of another sort: the dead in the far country, reavers on a cold or lonely coast
  const seenW = new Set(), parts = []; for (const X of L) { if (X.realm >= 0 || seenW.has(X.id)) continue; const q = [X.id]; seenW.add(X.id); for (let i = 0; i < q.length; i++) for (const j of nb[q[i]].keys()) if (L[j].realm < 0 && !seenW.has(j)) { seenW.add(j); q.push(j); }
    let n = 0, far = 0, coast = 0, cold = 0; for (const j of q) for (const v of L[j].sites) { n++; far += C.minF[v]; coast += sites[v].big; cold += sites[v].g === 6 ? 1 : 0; } parts.push({ lands: q, n, far: far / n, coast: coast / n, cold: cold / n, tomb: q.filter(j => L[j].lock === 'catacomb' || L[j].lock === 'fallen-hall') }); }
  let wildLeft = L.filter(X => X.realm < 0).length;
  const claim = (part, faction, home, most) => { const inside = new Set(part.lands), q = [home], seen = new Set(q); for (let i = 0; i < q.length; i++) for (const j of [...nb[q[i]].keys()].sort((a, b) => a - b)) if (inside.has(j) && !seen.has(j)) { seen.add(j); q.push(j); }
    const take = q.slice(0, Math.min(most, wildLeft - 4)); if (take.length < 2) return; const k = R.length; R.push({ id: k, capital: -1, home, faction, lands: [] }); for (const j of take) L[j].realm = k; wildLeft -= take.length; part.taken = true; };
  const dead = parts.filter(p => p.lands.length >= 2 && p.n >= 30 && p.far >= .5).sort((a, b) => (b.far + .4 * b.tomb.length) - (a.far + .4 * a.tomb.length) || a.lands[0] - b.lands[0])[0]; if (dead) claim(dead, 'dead', dead.tomb.length ? dead.tomb[0] : dead.lands[0], 9);
  const sea = parts.filter(p => !p.taken && p.lands.length >= 2 && p.n >= 30 && p.coast >= .25).sort((a, b) => (b.coast + .6 * b.cold) - (a.coast + .6 * a.cold) || a.lands[0] - b.lands[0])[0];
  if (sea) claim(sea, 'reavers', sea.lands.slice().sort((a, b) => { const c = j => L[j].sites.filter(v => sites[v].big).length / L[j].sites.length; return c(b) - c(a) || a - b; })[0], 5);
  for (const X of L) if (X.realm >= 0) R[X.realm].lands.push(X.id);
  // who rules the others: a league where the towns stand thick on a coast, the Church in a small realm, a march lord on the edge of the wild, kings in the rest
  const civil = R.filter(r => r.faction === 'crown'); for (const r of civil) { let n = 0, towns = 0, edge = 0, all = 0; for (const j of r.lands) { n += L[j].sites.length; towns += L[j].townN + (L[j].city ? 2 : 0); for (const [x, shared] of nb[j]) { if (L[x].realm === r.id) continue; all += shared; if (L[x].realm < 0 || R[L[x].realm].faction !== 'crown') edge += shared; } } r.n = n; r.thick = towns / Math.max(1, r.lands.length); r.edge = all ? edge / all : 0; r.coast = sites[r.capital].coast ? 1 : 0; }
  const pick = (list, score) => list.filter(r => r.faction === 'crown').sort((a, b) => score(b) - score(a) || a.id - b.id)[0];
  if (civil.length >= 3) { const r = pick(civil, r => r.thick + 2 * r.coast); if (r) r.faction = 'league'; } if (civil.length >= 4) { const r = pick(civil, r => -r.n); if (r) r.faction = 'church'; }
  if (civil.length >= 5) { const r = pick(civil, r => r.edge); if (r) r.faction = 'march'; } if (civil.length >= 7) { const r = pick(civil, r => r.edge); if (r) r.faction = 'march'; }
  for (const r of R) { const used = new Set(); for (const j of r.lands) for (const x of nb[j].keys()) { const o = L[x].realm; if (o >= 0 && o !== r.id && R[o].tint != null) used.add(R[o].tint); } let t = r.id % 8; while (used.has(t) && used.size < 8) t = (t + 1) % 8; r.tint = t; }
  C.realms = R; for (const X of L) for (const v of X.sites) sites[v].realm = X.realm; }

// ---- the kind of each land: the one its ground, its place among the realms and its distance from the places where runs begin fit best, with every kind present several times ----
function kinds(C) { const { sites, lands: L } = C, sd = mix(C.seed, 141), nb = C.landNb, count = {}; for (const k of SMALL.concat(MIDDLE, LARGE)) count[k] = 0;
  for (const X of L) { const n = X.sites.length, c = [0, 0, 0, 0, 0, 0, 0]; let road = 0, vill = 0, f = 0, pass = 0, near = 1e9; X.hasStart = false;
    for (const v of X.sites) { const p = sites[v]; c[p.g]++; road += p.road; if (p.town === 'village') vill++; f += C.minF[v]; pass += p.pass; if (p.start) X.hasStart = true; if (C.fromStart[v] < near) near = C.fromStart[v]; }
    X.share = c.map(v => v / n); X.road = road / n; X.vill = vill; X.far = f / n; X.pass = pass; X.near = near; X.size = n; X.rivals = []; X.wildEdge = false;
    for (const j of nb[X.id].keys()) { const r = L[j].realm; if (r < 0) X.wildEdge = X.realm >= 0; else if (X.realm >= 0 && r !== X.realm && !X.rivals.includes(r)) X.rivals.push(r); } if (X.kind) count[X.kind]++; }
  const faction = X => X.realm >= 0 ? C.realms[X.realm].faction : 'none';
  const fit = (X, kind) => { const [open, wood, , dry, high, dead, cold] = X.share, mid = X.hasStart || X.near < 6 ? 0 : 1; if (X.hasStart && kind !== 'heath' && kind !== 'pilgrim-road' && kind !== 'old-road' && kind !== 'market-town') return 0;
    switch (kind) {
      case 'market-town': return X.city ? 100 : X.townN ? 1.5 + 1.5 * open + .3 * X.vill : 0;
      case 'ice-road': return cold >= .5 && X.far >= C.lateAt && X.size <= 30 ? 20 * cold : 0;
      case 'heath': return dry + open + wood >= .64 && cold < .25 && X.townN <= 1 ? (.3 + 1.7 * dry + open + .6 * wood) * (1.5 - .9 * X.far) * (X.townN ? .7 : 1) : 0;
      case 'pilgrim-road': return cold >= .5 ? 0 : .5 + 2 * X.road + .25 * X.vill + .8 * (open + dry) + (faction(X) === 'church' ? 1.5 : 0);
      case 'old-road': return .8 + 2.6 * X.road + .5 * wood + .3 * high;
      case 'garrison': return mid * (.4 + 1.6 * high + (X.wildEdge ? 1 : 0) + (X.rivals.length ? .5 : 0) + (faction(X) === 'march' ? 1.4 : 0) + .6 * Math.min(1, X.pass));
      case 'battlefield': return mid * (X.rivals.length ? 2.2 + 1.2 * (open + dry) : 0);
      case 'standing-stones': return ((1.6 * dry + 1.3 * high + .6 * open + .6 * dead + .4 * cold) * (X.townN ? .4 : 1) + (X.realm < 0 ? .5 : 0)) * (X.size <= 30 ? 1 : 0);
      default: return 0; } };
  const give = (X, kind) => { X.kind = kind; count[kind]++; }, like = (X, kind) => { let same = 0; for (const j of nb[X.id].keys()) if (L[j].kind === kind) same++; return fit(X, kind) * (same ? .55 : 1) + .05 * unit(sd, X.id, 2); };
  for (const X of L) if (!X.kind && X.city) give(X, 'market-town');
  const cold = L.filter(X => !X.kind && fit(X, 'ice-road') > 0).sort((a, b) => fit(b, 'ice-road') - fit(a, 'ice-road') || a.id - b.id); for (const X of cold.slice(0, 6)) give(X, 'ice-road');
  const need = { heath: .1, battlefield: .075, garrison: .085, 'standing-stones': .05, 'pilgrim-road': .09, 'old-road': .09, 'market-town': .1 };
  for (let turn = 0, gave = true; gave && turn < 20; turn++) { gave = false; for (const kind of Object.keys(need)) { if (count[kind] >= Math.max(3, Math.round(need[kind] * L.length))) continue; const X = L.filter(X => !X.kind && fit(X, kind) > 0).sort((a, b) => like(b, kind) - like(a, kind) || a.id - b.id)[0]; if (X) { give(X, kind); gave = true; } } }
  // the rest, best fit first, each kind wanted less the nearer it comes to its share of the continent
  const pool = [['old-road', .16], ['market-town', .16], ['pilgrim-road', .15], ['heath', .14], ['garrison', .13], ['battlefield', .1], ['standing-stones', .07]], left = L.filter(X => !X.kind), top = {};
  for (const [kind] of pool) { top[kind] = 1e-9; for (const X of left) top[kind] = Math.max(top[kind], fit(X, kind)); }                  // each kind is measured against the best ground it could have
  for (let full = 0; left.length;) { let at = -1, best = 'old-road', bv = 0; left.forEach((X, k) => { for (const [kind, share] of pool) { if (!full && count[kind] >= Math.ceil(share * L.length)) continue; const v = like(X, kind) / top[kind]; if (fit(X, kind) > 0 && v > bv) { bv = v; best = kind; at = k; } } });
    if (at < 0) { if (full) { for (const X of left) give(X, 'old-road'); break; } full = 1; continue; } give(left[at], best); left.splice(at, 1); }
  C.kindCount = count; }

// ---- what the geography fixes on the sites: the towns, one seat of a lord in every land, and keepers at the bridges, ferries and passes ----
function fixed(C) { const { sites, lands: L, step: s } = C, sd = mix(C.seed, 151); let struck = false;
  for (const X of L) { const n = X.sites.length; X.room = n - Math.ceil(.4 * n) - 4 - (X.hasStart ? 1 : 0); let towns = X.sites.filter(v => sites[v].town); const vill = towns.filter(v => sites[v].town === 'village').sort((a, b) => sites[a].good - sites[b].good || a - b);
    while (towns.length + 1 > X.room && vill.length) { const v = vill.shift(), f = sites[v].fields; sites[v].town = null; towns = towns.filter(x => x !== v); for (let k = 0; k < f.length; k += 2) C.biome[f[k]] = f[k + 1]; struck = true; } X.room -= towns.length; X.guards = 0;
    const rank = v => sites[v].town === 'city' ? 3 : sites[v].town === 'town' ? 2 : 1; X.town = towns.length ? towns.slice().sort((a, b) => rank(b) - rank(a) || sites[b].draw - sites[a].draw || a - b)[0] : -1; }
  C.towns = C.towns.filter(p => p.town); for (const p of sites) { p.kind = p.town ? 'town' : null; p.sub = p.town || null; if (struck) { p.b = C.biome[Math.floor(p.y) * C.w + Math.floor(p.x)]; p.g = GROUP[p.b]; } }
  for (const X of L) { let cx = 0, cy = 0; for (const v of X.sites) { cx += sites[v].x; cy += sites[v].y; } cx /= X.sites.length; cy /= X.sites.length; X.cx = cx; X.cy = cy;
    const toTown = X.town >= 0 ? hopsFrom(C, [X.town], 6) : null, ok = X.sites.filter(v => !sites[v].town && !sites[v].start), far = ok.filter(v => C.fromStart[v] >= 4), pool = far.length ? far : ok.slice().sort((a, b) => C.fromStart[b] - C.fromStart[a] || a - b).slice(0, 1);
    let best = -1, bv = -1e9; for (const v of pool) { const p = sites[v], val = -.5 * dist(p.x, p.y, cx, cy) / s + (p.g === 4 ? .6 : 0) + (p.edges.length >= 3 ? .3 : p.edges.length === 1 ? -.4 : 0) + (toTown && toTown[v] >= 2 && toTown[v] <= 4 ? .5 : 0) + .4 * unit(sd, v, 1); if (val > bv) { bv = val; best = v; } }
    X.seat = best; if (best >= 0) { sites[best].kind = 'lord'; X.room--; } }
  const rank = e => (e.main ? 0 : 3) + (e.kind === 'pass' ? 0 : e.kind === 'ferry' ? 1 : 2), ways = C.edges.filter(e => e.kind === 'bridge' || e.kind === 'ferry' || e.kind === 'pass').sort((a, b) => rank(a) - rank(b) || a.id - b.id);
  for (const e of ways) { const ends = [sites[e.a], sites[e.b]]; if (ends.some(p => p.kind === 'crossing' || p.sub === 'city' || p.sub === 'town')) continue;
    const p = ends.filter(p => !p.kind && !p.start && C.fromStart[p.id] >= 2 && L[p.land].room > 0 && L[p.land].guards < Math.max(1, Math.round(L[p.land].sites.length / 10))).sort((a, b) => a.edges.length - b.edges.length || a.id - b.id)[0]; if (!p) continue;
    p.kind = 'crossing'; p.sub = e.kind; p.way = e.id; L[p.land].room--; L[p.land].guards++; } }

// a place to begin must let a deal wall it in: the towns and crossings that hang on it lie in two lands at most, no lord sits within three moves, and the fights on its ways out are not more than their lands may hold
function proven(C) { const { sites, lands: L } = C; C.starts = C.starts.filter(id => { const got = [id], seen = new Set(got), lands = new Set(), ringIn = new Map(), ring = new Set(); let ok = sites[id].edges.length >= 3 && sites[id].edges.length <= 5;
    for (let k = 0; k < got.length; k++) for (const [x] of C.adj[got[k]]) if (!seen.has(x) && (sites[x].kind === 'town' || sites[x].kind === 'crossing')) { seen.add(x); got.push(x); }
    for (const x of got) lands.add(sites[x].land); if (lands.size > 2) ok = false;
    for (const v of got) for (const [x] of C.adj[v]) if (!seen.has(x) && !ring.has(x)) { ring.add(x); if (!sites[x].kind) ringIn.set(sites[x].land, (ringIn.get(sites[x].land) || 0) + 1); }
    for (const [l, k] of ringIn) if (k > Math.floor(.5 * L[l].sites.length)) ok = false;
    const near = hopsFrom(C, [id], 3); for (const X of L) if (X.seat >= 0 && near[X.seat] <= 3) ok = false; return ok; }); }

// ---- names: English compounds built from parts, each used once on a continent and fitted to its ground ----
const ROOT = { any: ['Ash', 'Alder', 'Arn', 'Black', 'Bitter', 'Brack', 'Bram', 'Brock', 'Carrow', 'Crow', 'Dun', 'Elder', 'Fallow', 'Gall', 'Grey', 'Grim', 'Hale', 'Harrow', 'Hart', 'Hild', 'Kettle', 'Lark', 'Lych', 'Marrow', 'Mourn', 'Nether', 'Orran', 'Raven', 'Rook', 'Sorrow', 'Stag', 'Tallow', 'Thorn', 'Wend', 'Wither', 'Wolf', 'Yarrow', 'Aldric', 'Gallow', 'Candle', 'Weir', 'Orm', 'Sable', 'Thistle', 'Long', 'Red', 'Old', 'Hollow', 'Widow', 'Cross'],
  wood: ['Oak', 'Yew', 'Hazel', 'Holl', 'Bracken', 'Wych', 'Elm', 'Briar', 'Hawk', 'Boar', 'Birch', 'Fern'], wet: ['Fen', 'Mire', 'Eel', 'Reed', 'Sedge', 'Murk', 'Moss', 'Heron', 'Otter', 'Rush', 'Withy'], dry: ['Furze', 'Gorse', 'Whin', 'Ling', 'Kite', 'Broom', 'Hare', 'Dry'],
  high: ['Stone', 'Slate', 'Flint', 'Iron', 'Tarn', 'Crag', 'Storm', 'High', 'Eagle', 'Scar'], dead: ['Salt', 'Cinder', 'Dusk', 'Ember', 'Chalk', 'Rust', 'Bone', 'Dust', 'Shade', 'Bleak'], cold: ['Frost', 'Rime', 'Hoar', 'Cold', 'White', 'Winter', 'Pale', 'North', 'Snow', 'Ice'] };
const BY_GROUP = ['any', 'wood', 'wet', 'dry', 'high', 'dead', 'cold'];
const ENDS = { city: ['bury', 'gate', 'minster', 'chester', 'borough', 'market'], town: ['wick', 'market', 'ham', 'ton', 'stead', 'stow', 'worth', 'well', 'cross', 'gate', 'bury'], village: ['thorpe', 'by', 'ham', 'ton', 'cote', 'stead', 'croft', 'wick', 'den', 'combe'],
  mouth: ['mouth', 'mouth', 'haven'], coast: ['haven', 'hithe', 'ness', 'staithe', 'port'], river: ['bourne', 'wade', 'mill', 'brook'], bridge: ['bridge', 'bridge', 'ford'], shore: ['mere', 'water', 'pool'],
  ground: [[], ['ley', 'hurst', 'shaw', 'holt', 'wood'], ['fen', 'holm', 'mere', 'ey'], ['moor', 'wold', 'field', 'down'], ['down', 'cliff', 'tor', 'fell', 'law'], ['well', 'stone', 'low', 'cairn'], ['garth', 'holm', 'ness', 'by']] };
const SEATS = { 'market-town': ['{R} Keep', '{R} Castle', '{R}hold', '{R}garth'], garrison: ['{R}muster', '{R}pale', '{R}garth', '{R}hold', '{R}march', '{R}wall', '{R}ward'], 'fallen-hall': ['{R}hall', '{R} Hall', 'Roofless {R}', 'the Hall at {R}'], battlefield: ['{R}field', '{R} Camp', '{R}mead', 'the {R} Standard'],
  mine: ['{R}seam', '{R} Delf', '{R}lode', 'the {R} Adit', '{R}sump'], ferry: ['{R} Landing', '{R}hithe', '{R} Staithe', 'the {R} Chain'], 'ice-road': ['{R} Holdfast', '{R}garth', 'the {R} Hearth', '{R} Watch'], catacomb: ['{R}gate Vaults', 'the {R} Minster', '{R} Undercroft', 'the {R} Crypt'],
  'pilgrim-road': ['{R} Abbey', '{R} Priory', '{R}minster', 'Saint {N}’s'], 'old-road': ['{R} Tower', '{R}watch', 'the {R} Mile-fort', '{R} Toll'], 'standing-stones': ['{R} Ring', 'the {R} Stones', '{R} Barrow', 'the {R} Circle'], heath: ['{R} Lodge', '{R} Tower', '{R}hold', '{R} Steading'] };
const WAYS = { bridge: ['{R} Bridge', '{R}bridge'], ferry: ['{R} Ferry', '{R} Crossing', 'the {R} Boat'], pass: ['{R} Pass', '{R} Gap', '{R} Stair', '{R} Gate'], ice: ['the {R} Ice', '{R} Crossing'] };
const WATERS = { flow: ['Wend', 'Arn', 'Orm', 'Eel', 'Dun', 'Lark', 'Weir', 'Hild', 'Brack', 'Hart', 'Carrow', 'Marrow', 'Yarrow', 'Wither', 'Sorrow', 'Rook', 'Thorn', 'Kettle', 'Ling', 'Hale', 'Gall', 'Bram'], water: ['Grey', 'Black', 'Cold', 'Mire', 'White', 'Red', 'Rust', 'Slate', 'Murk', 'Bitter', 'Pale', 'Still'], bourne: ['Ash', 'Otter', 'Alder', 'Elder', 'Heron', 'Hazel', 'Stag', 'Wolf', 'Raven', 'Crow', 'Stone', 'Flint'] };
const GROUND_WORD = ['Vale', 'Weald', 'Fens', 'Downs', 'Hills', 'Waste', 'Snows'];
const LAND_NAMES = { 'market-town': ['the Vale of {T}', '{T} Hundred', 'the {T} Liberty', '{T} Fields', 'the {T} Shire'], 'pilgrim-road': ['Saint {N}’s Way', 'the {R} Glebe', '{R} Abbeylands', '{R}cross Way', 'Saint {N}’s Mile'],
  'old-road': ['the {R} Street', '{R} Causeway', 'the Old {R} Road', 'the {R} Mile', 'the {R} Straight'], 'standing-stones': ['the {R} Stones', '{R} Ring', 'the {R} Sisters', '{R} Barrows', 'the {R} Teeth'], heath: ['{R} Heath', '{R} Down', '{R} Common', '{R} Moor', 'the {R} Wold'], 'heath wood': ['{R} Chase', 'the {R} Wilds', '{R} Forest', 'the {R} Hursts', '{R} Frith'],
  garrison: ['the {S} March', 'the {S} Pale', 'the {R} Marches', '{R} Wardlands', 'the {S} Watch'], battlefield: ['{R} Field', 'the {R} Furlongs', '{R} Lea', 'the Field of {R}', '{R} Mead'], mine: ['the {R} Delfs', 'the {R} Hills', '{R} Fell', 'the {R} Seams', 'the {R} Diggings'],
  ferry: ['{R} Water', 'the {R} Reaches', '{R} Sound', 'the {R} Shore', 'the {R} Narrows'], 'ferry wet': ['the {R} Fens', '{R} Marsh', 'the {R} Levels', '{R} Carr'], 'ice-road': ['the {R} Ice', 'the {R} Snows', '{R} Frost', 'the {R} Floes', 'the {R} Whites'], catacomb: ['the {R} Barrows', 'the {R} Lows', 'the {R} Graves', '{R} Hollows', 'the {R} Deeps'],
  'fallen-hall': ['the {R} Reach', '{R} Waste', 'the Lost {R}lands'], 'fallen-hall wood': ['the {R} Weald', '{R} Wood', 'the {R} Shaws'], 'fallen-hall high': ['the {R} Wolds', '{R} Edge', 'the {R} Heights'] };
const MEN = ['Aldric', 'Osric', 'Edric', 'Godric', 'Leofric', 'Wulfhere', 'Sigeric', 'Hereward', 'Aelfgar', 'Cuthred', 'Oswin', 'Edmund', 'Harold', 'Thurstan', 'Wystan', 'Cenric', 'Beorn', 'Eadred', 'Ulfric', 'Godwin'], WOMEN = ['Hild', 'Eadgyth', 'Aelfwyn', 'Mildred', 'Wynflaed', 'Osgyth', 'Cyneburh', 'Aethelflaed', 'Godgifu', 'Leofrun'], SAINTS = ['Orran', 'Hild', 'Wend', 'Ormund', 'Cuthred', 'Osgyth', 'Aldhelm', 'Werburh', 'Edmund', 'Oswin', 'Mildred', 'Cyneburh', 'Wystan', 'Godric', 'Eadgyth', 'Leofric', 'Sigeric', 'Hereward', 'Wynflaed', 'Thurstan'];
const STYLE = ['', '', '', ' the Grey', ' the Elder', ' the Stern', ' the Lame', ' the Pious', ' Ironhand', ' the Younger', ' the Silent', ' II', ' III', ' IV'];
const REALM_NAMES = { crown: [['the Kingdom of {X}', 'the Crown of {X}', 'the Realm of {X}'], ['King {M}{E}', 'Queen {F}{E}']], church: [['the See of {C}', 'the Abbey Lands of Saint {N}', 'the Holy See of {C}'], ['Archbishop {M}', 'the Abbess {F}', 'Prince-Bishop {M}']],
  league: [['the League of {C}', 'the {X} League', 'the Free Towns of {X}'], ['the Council of {C}', 'Alderman {M} of {C}', 'the Burghers of {C}']], march: [['the {X} March', 'the Marches of {X}', 'the {X} Marches'], ['Margrave {M}{E}', 'the Lord Warden {M}', 'Earl {M}{E}', 'Countess {F}']],
  reavers: [['the Reaver Coast', 'the {X} Reavers', 'the Wrack Coast', 'the Sea-kings of {X}'], ['Sea-king {M}', 'the Reaver-lord {M}', 'Jarl {M}{E}']], dead: [['the Hollow Kingdom', 'the Barrow Realm', 'the Kingdom Under the Hill', 'the Pale Marches'], ['the Pale King', 'the Barrow King', 'the Unburied Earl', 'the Queen Under the Hill']],
  none: [['the Free Dales of {X}'], ['no lord']] };
function names(C) { const { sites, lands: L } = C, R = rng(mix(C.seed, 161)), used = new Set(), often = new Map(), vowel = c => 'aeiouy'.includes(c.toLowerCase());
  const root = g => { for (let t = 0; t < 40; t++) { const pool = g > 0 && R() < .6 ? ROOT[BY_GROUP[g]] : ROOT.any, r = R.pick(pool); if ((often.get(r) || 0) < (t < 20 ? 2 : 4)) return r; } return R.pick(ROOT.any); };
  const weld = (a, z) => { const last = a[a.length - 1].toLowerCase(), first = z[0].toLowerCase(); if ((vowel(last) && vowel(first)) || a.toLowerCase().endsWith(z.toLowerCase()) || (last === first && a[a.length - 2].toLowerCase() === last) || a.toLowerCase() === z.toLowerCase()) return null; return last === first ? a + z.slice(1) : a + z; };
  const fresh = (make, spare) => { for (let t = 0; t < 80; t++) { const got = make(); if (got && got[0] && !used.has(got[0])) { used.add(got[0]); if (got[1]) often.set(got[1], (often.get(got[1]) || 0) + 1); return got[0]; } } for (;;) { const a = R.pick(ROOT.any), b = R.pick(ROOT.any).toLowerCase(), got = a.toLowerCase() === b ? null : weld(a, b), name = got && (spare ? spare.replace('{R}', got) : got); if (name && !used.has(name)) { used.add(name); return name; } } };
  const rare = list => { let least = 1e9; for (const p of list) least = Math.min(least, seenPattern.get(p) || 0); const pool = list.filter(p => (seenPattern.get(p) || 0) === least), p = R.pick(pool); return p; }, seenPattern = new Map(), spend = p => seenPattern.set(p, (seenPattern.get(p) || 0) + 1);
  const fill = (pattern, g, more) => { const r = root(g); let out = pattern; if (pattern.toLowerCase().replace('{r}', '').includes(r.toLowerCase())) return null; if (out.includes('{R}')) { const at = out.indexOf('{R}'), tail = out.slice(at + 3), word = /^[a-z]/.test(tail) ? tail.match(/^[a-z-]+/)[0] : ''; if (word) { const joined = weld(r, word); if (!joined) return null; out = out.slice(0, at) + joined + tail.slice(word.length); } else out = out.replace('{R}', r); }
    out = out.replace('{N}', () => R.pick(SAINTS)).replace('{G}', GROUND_WORD[g]); for (const k of Object.keys(more || {})) out = out.replace('{' + k + '}', more[k]); return [out, r]; };
  // waters first, so that a bridge can take the name of its river
  const bare = n => n.replace(/^the /, ''); C.stems.forEach(S => { S.name = null; }); C.stems.map((S, id) => [S, id]).filter(([S]) => S.width >= 2).sort((a, b) => b[0].flux - a[0].flux || a[1] - b[1]).forEach(([S]) => { S.name = fresh(() => { const k = R.int(4); if (k === 0) { const r = R.pick(WATERS.flow); return ['the ' + r, r]; } if (k === 1) { const r = R.pick(WATERS.water); return [r + 'water', r]; } if (k === 2) { const r = R.pick(WATERS.bourne); return ['the ' + r + 'bourne', r]; } const r = R.pick(WATERS.flow); return ['the ' + r + ' Burn', r]; }); });
  for (const p of C.riverPieces) p.name = p.width >= 2 ? C.stems[p.stem].name : null;
  for (const K of C.lakeList) K.name = fresh(() => { const g = K.high ? 4 : K.cold ? 6 : 0; return fill(R.pick(K.high ? ['{R} Tarn', '{R} Water'] : ['{R} Mere', '{R} Water', 'the {R} Pool', '{R} Mere']), g); });
  // towns: the ending says where the place lies
  for (const p of sites) { p.name = null; if (!p.town) continue; const bridge = p.edges.some(e => C.edges[e].kind === 'bridge' || C.edges[e].kind === 'ford');
    p.name = fresh(() => { const pool = ENDS[p.town].slice(); const add = (list, times) => { for (let k = 0; k < times; k++) pool.push(...list); }; if (p.mouth) add(ENDS.mouth, 2); else if (p.coast) add(ENDS.coast, 2); if (bridge) add(ENDS.bridge, 2); else if (p.riv >= 2) add(ENDS.river, 1); if (p.shore) add(ENDS.shore, 2); add(ENDS.ground[p.g], p.town === 'city' ? 0 : 2);
      const r = root(p.g), got = weld(r, R.pick(pool)); return got ? [got, r] : null; }); }
  // the seats of lords, after the kind of their land; the keepers of crossings, after their river where it has a name
  for (const X of L) { if (X.seat < 0) continue; const p = sites[X.seat]; const pattern = rare(SEATS[X.kind] || SEATS.heath); spend(pattern); p.name = fresh(() => fill(pattern, p.g)); }
  const riverOf = e => { for (const t of e.stems || []) if (C.stems[t].name) return bare(C.stems[t].name); return null; };
  for (const p of sites) { if (p.kind !== 'crossing') continue; const e = C.edges[p.way], river = riverOf(e), kind = e.over === 'ice' ? 'ice' : p.sub; p.name = fresh(() => { if (river && R() < .75 && !used.has(river + (p.sub === 'bridge' ? ' Bridge' : ' Ferry'))) return [river + (p.sub === 'bridge' ? ' Bridge' : ' Ferry'), null]; return fill(R.pick(WAYS[kind]), p.g); }); }
  // lands, after their kind and their ground; a garrison's land after its stronghold, a market town's after its town
  for (const X of L) { const g = majority(C, X.sites), key = X.kind === 'heath' && g === 1 ? 'heath wood' : X.kind === 'ferry' && g === 2 ? 'ferry wet' : X.kind === 'fallen-hall' && g === 1 ? 'fallen-hall wood' : X.kind === 'fallen-hall' && g === 4 ? 'fallen-hall high' : X.kind, seat = X.seat >= 0 ? sites[X.seat].name : '', town = X.town >= 0 ? sites[X.town].name : null;
    X.g = g; const pattern = rare(LAND_NAMES[key] || LAND_NAMES.heath); spend(pattern); X.name = fresh(() => { if (pattern.includes('{T}') && !town) return fill('the {R} ' + GROUND_WORD[g], g); if (pattern.includes('{S}') && (!seat || /[ ’]/.test(seat))) return fill(pattern.replace('{S}', '{R}'), g); return fill(pattern, g, { T: town, S: seat }); }); }
  // realms and those who rule them, no two of one name
  const taken = new Set(), once = list => { for (let t = 0; t < 60; t++) { const nm = R.pick(list); if (!taken.has(nm)) { taken.add(nm); return nm; } } return R.pick(list); };
  for (const r of C.realms) { if (r.capital < 0) r.capital = L[r.home].seat; const cap = sites[r.capital].name, [titles, rulers] = REALM_NAMES[r.faction] || REALM_NAMES.none, region = () => { for (;;) { const got = weld(R.pick(ROOT.any), R.pick(['mark', 'land', 'mere', 'wold', 'shire', 'ric'])); if (got) return got; } };
    r.name = fresh(() => [R.pick(titles).replace('{X}', region()).replace('{C}', cap).replace('{N}', R.pick(SAINTS)), null]); r.ruler = fresh(() => [R.pick(rulers).replace('{M}', () => once(MEN)).replace('{F}', () => once(WOMEN)).replace('{E}', () => R.pick(STYLE)).replace('{C}', cap), null]); } }

// ---- which land each cell of ground lies in: that of the nearest site, where rivers and ranges count as far ----
function owner(C) { const { w, n, sites, biome } = C, land = new Int16Array(n).fill(-1), realm = new Int16Array(n).fill(-1), d = new Float32Array(n).fill(1e9), heap = C.heap; heap.n = 0;
  for (const p of sites) { const i = Math.floor(p.y) * w + Math.floor(p.x); if (d[i] > 0) { d[i] = 0; land[i] = p.land; heap.push(0, i); } }
  while (heap.n) { const c = heap.pop(); if (heap.key > d[c]) continue; for (let k = 0; k < 8; k++) { const j = c + DY[k] * w + DX[k]; if (!C.land[j]) continue; const cost = Math.fround(d[c] + DL[k] * (biome[j] === B.peaks ? 3 : C.lake[j] >= 0 ? 2.5 : 1) + (C.river[j] >= 2 ? 4 : 0)); if (cost < d[j]) { d[j] = cost; land[j] = land[c]; heap.push(cost, j); } } }
  // ground that no site reaches (an islet, a rock in a lake) goes with the land nearest to it over the water
  const lone = []; for (let i = 0; i < n; i++) if (C.land[i] && land[i] < 0) lone.push(i);
  if (lone.length) { const near = Int16Array.from(land), q = []; for (let i = 0; i < n; i++) if (near[i] >= 0) q.push(i); for (let k = 0; k < q.length; k++) { const c = q[k], x = c % w; for (let d = 0; d < 8; d += 2) { const j = c + DY[d] * w + DX[d]; if (j < 0 || j >= n || (DX[d] === 1 && x === w - 1) || (DX[d] === -1 && x === 0) || near[j] >= 0) continue; near[j] = near[c]; q.push(j); } } for (const i of lone) land[i] = near[i]; }
  for (let i = 0; i < n; i++) if (land[i] >= 0) realm[i] = C.lands[land[i]].realm; C.cellLand = land; C.cellRealm = realm;
  // where the name of each land goes: its middle, or the site nearest its middle where the middle lies outside it
  for (const X of C.lands) { X.x = r2(X.cx); X.y = r2(X.cy); if (land[Math.floor(X.y) * w + Math.floor(X.x)] === X.id) continue; let best = X.sites[0], bd = 1e9; for (const v of X.sites) { const e = dist(sites[v].x, sites[v].y, X.cx, X.cy); if (e < bd) { bd = e; best = v; } } X.x = sites[best].x; X.y = sites[best].y; } }

// the shores of the lakes, and where their names go
function shores(C) { const { w } = C; for (const K of C.lakeList) { K.pts = outline(C, K.cells); let sx = 0, sy = 0, e = 0, t = 0; for (const c of K.cells) { sx += c % w + .5; sy += Math.floor(c / w) + .5; e += C.E[c]; t += C.temp[c]; } sx /= K.cells.length; sy /= K.cells.length;
    let best = K.cells[0], bd = 1e9; for (const c of K.cells) { const dd = dist(c % w + .5, Math.floor(c / w) + .5, sx, sy); if (dd < bd) { bd = dd; best = c; } } K.x = best % w + .5; K.y = Math.floor(best / w) + .5; K.high = e / K.cells.length > C.hillAt; K.cold = t / K.cells.length < C.snowAt + .05; } }

// the outline of a group of cells, as a closed line eased at the corners
function outline(C, cells) { const { w } = C, inside = new Set(cells), next = new Map(), key = (x, y) => y * (w + 1) + x, add = (x0, y0, x1, y1) => { const k = key(x0, y0); if (!next.has(k)) next.set(k, []); next.get(k).push([x1, y1]); };
  for (const c of cells) { const x = c % w, y = (c - x) / w; if (!inside.has(c - w)) add(x, y, x + 1, y); if (!inside.has(c + 1)) add(x + 1, y, x + 1, y + 1); if (!inside.has(c + w)) add(x + 1, y + 1, x, y + 1); if (!inside.has(c - 1)) add(x, y + 1, x, y); }
  let best = []; for (const k0 of [...next.keys()].sort((a, b) => a - b)) { while (next.get(k0) && next.get(k0).length) { const loop = []; let k = k0; for (;;) { const outs = next.get(k); if (!outs || !outs.length) break; const p = outs.shift(); loop.push(p); k = key(p[0], p[1]); if (k === k0) break; } if (loop.length > best.length) best = loop; } }
  let pts = best; for (let pass = 0; pass < 2; pass++) { const out = []; for (let k = 0; k < pts.length; k++) { const a = pts[k], b = pts[(k + 1) % pts.length]; out.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } pts = out; }
  return pts.map(p => [r2(p[0]), r2(p[1])]); }

// ---- the geography as it is handed on: plain data, numbers rounded as the baked file keeps them ----
function finish(C) { const { w, h, n, sites } = C, elev = new Float32Array(n), wet = new Float32Array(n), temp = new Float32Array(n);
  for (let i = 0; i < n; i++) { const e = C.land[i] ? Math.max(SEA + .002, C.elev[i]) : Math.min(SEA - .002, C.elev[i]); elev[i] = Math.round(clamp(e, 0, 1) * 65535) / 65535; wet[i] = Math.round(clamp(C.wet[i], 0, 1) * 255) / 255; temp[i] = Math.round(clamp(C.temp[i], 0, 1) * 255) / 255; }
  const G = { v: VERSION, seed: C.seed, w, h, step: C.step, cells: { elev, wet, temp, biome: C.biome, land: C.cellLand, realm: C.cellRealm, river: C.river } };
  G.sites = sites.map(p => ({ id: p.id, x: p.x, y: p.y, biome: BIOMES[p.b], land: p.land, realm: p.realm, kind: p.kind, sub: p.sub, name: p.name, landmark: !!p.kind, edges: p.edges.slice() }));
  // every way of the lattice is a stretch of road of its own: a main road a road (class 1), a path a path (3), any other a track (2). roads.js lays them anew
  G.edges = C.edges.map(e => ({ id: e.id, a: e.a, b: e.b, kind: e.kind, days: e.days, main: e.main, cls: e.main ? 1 : e.kind === 'path' ? 3 : 2, segs: [e.id + 1], pts: e.pts }));
  G.roads = G.edges.map(e => ({ id: e.id, cls: e.cls, kind: ['bridge', 'ford', 'ferry', 'pass'].includes(e.kind) ? e.kind : null, old: false, name: null, pts: e.pts }));
  G.rivers = C.riverPieces.map(p => ({ pts: p.pts, width: p.width, name: p.name, stem: p.stem }));
  G.lakes = C.lakeList.map(K => ({ pts: K.pts, name: K.name, x: K.x, y: K.y, size: K.cells.length }));
  G.lands = C.lands.map(X => ({ id: X.id, kind: X.kind, name: X.name, biome: BIOMES[[B.plain, B.forest, B.marsh, B.heath, B.hills, B.waste, B.snow][X.g]], realm: X.realm, sites: X.sites.slice(), seat: X.seat, town: X.town, x: X.x, y: X.y, size: X.sites.length, grade: KIND_GRADE[X.kind] }));
  G.realms = C.realms.map(r => ({ id: r.id, name: r.name, ruler: r.ruler, faction: r.faction, capital: r.capital, lands: r.lands.slice(), tint: r.tint, people: [], rivals: [] }));
  G.starts = C.starts.slice(); G.lords = []; return G; }

const STAGES = [['The sea and the shape of the land', shape], ['Mountains, and the rain that wears them down', relief], ['Lakes and running water', water], ['Winds and weather', climate], ['Rivers', rivers], ['Woods, heaths and snows', biomes], ['Places', lattice], ['Ways', ways],
  ['Towns and fields', settle], ['Roads', roads], ['Tracks and paths', thin], ['Where a run may begin', C => { survey(C); starts(C); }], ['Lands', lands], ['Realms', realms], ['The law of each land', kinds], ['Seats and crossings', C => { fixed(C); proven(C); }], ['Shores and borders', C => { shores(C); owner(C); }], ['Names', names]];
// The geography of a continent. o.onProgress(share 0..1, what is being made) is called before each stage; o.laps, if given, collects how long each took.
function make(seed, o) { o = o || {}; seed = (seed | 0) || 1; const w = o.w || SIZE.w, h = o.h || SIZE.h, n = w * h;
  const C = Object.assign({ seed, w, h, n, step: SIZE.step, landShare: .43, erode: 16, cut: .12, drown: .0085, riverAt: [60, 260, 1100], waysPerSite: 3.2, startCount: 6, landSize: 33, landMean: 29.5, realmCount: 6, wildShare: .24, lateAt: .62 }, o.tune || {},
    { heap: new Heap(n), order: new Int32Array(n), down: new Int32Array(n), from: new Int32Array(n), downLen: new Float32Array(n), flux: new Float32Array(n) });
  STAGES.forEach(([label, stage], k) => { if (o.onProgress) o.onProgress(k / STAGES.length, label); const t = o.laps ? Date.now() : 0; stage(C); if (o.laps) o.laps.push([label, Date.now() - t]); });
  if (o.onProgress) o.onProgress(1, 'Done'); return o.debug ? C : finish(C); }

// =====================================================================================================================
// READING A WORLD: who is next to whom, what lies within reach, the quickest way
// =====================================================================================================================
const NET = new WeakMap();                                                    // the ways of a world as lists of neighbours, kept by its list of edges (which G and every W dealt from it share)
function net(W) { let X = NET.get(W.edges); if (!X) { const N = W.sites.length; X = { sites: W.sites, edges: W.edges, stamp: new Int32Array(N), hop: new Int32Array(N), queue: new Int32Array(N), tick: 0 }; X.adj = link(X); NET.set(W.edges, X); } return X; }
// every site within r moves of v, nearest first: f(site id, moves)
function ball(X, v, r, f) { const { stamp, queue, hop, adj } = X, t = ++X.tick; let n = 0; stamp[v] = t; hop[v] = 0; queue[n++] = v;
  for (let k = 0; k < n; k++) { const a = queue[k], d = hop[a]; f(a, d); if (d >= r) continue; for (const [u] of adj[a]) if (stamp[u] !== t) { stamp[u] = t; hop[u] = d + 1; queue[n++] = u; } } }
function neighbours(W, id) { return net(W).adj[id].map(([u, e]) => ({ site: W.sites[u], edge: W.edges[e] })); }
function within(W, id, steps) { const out = []; ball(net(W), id, steps, u => { out.push(u); }); return out; }                      // the site itself first, then nearest first
function route(W, a, b) { const X = net(W), N = W.sites.length, d = new Float64Array(N).fill(1e9), via = new Int32Array(N).fill(-1), heap = new Heap(64); d[a] = 0; heap.push(0, a);
  while (heap.n) { const v = heap.pop(); if (heap.key > d[v]) continue; if (v === b) break; for (const [u, ei] of X.adj[v]) { const c = d[v] + W.edges[ei].days; if (c < d[u]) { d[u] = c; via[u] = v; heap.push(c, u); } } }
  if (d[b] >= 1e9) return null; const sites = [b]; while (sites[sites.length - 1] !== a) sites.push(via[sites[sites.length - 1]]); return { sites: sites.reverse(), days: d[b] }; }
const days = (W, from) => daysFrom(net(W), from), moves = (W, from) => hopsFrom(net(W), [from]);

// =====================================================================================================================
// THE DEAL: what a run finds on the sites that the geography left open
// =====================================================================================================================
const KIND_LIST = ['market-town', 'pilgrim-road', 'old-road', 'standing-stones', 'heath', 'ferry', 'garrison', 'fallen-hall', 'battlefield', 'mine', 'ice-road', 'catacomb'];
// How hard a land is: its grade, the same in every run. A grade adds so many levels to every enemy of the land, and what is won there is worth more.
const GRADES = ['', 'Quiet', 'Dangerous', 'Deadly'], GRADE_LEVEL = [0, 0, 2, 4];
// the grade of a land by its kind, for a continent whose grades nobody has written by hand
const KIND_GRADE = { 'market-town': 1, 'pilgrim-road': 1, 'old-road': 1, heath: 1, 'standing-stones': 2, ferry: 2, garrison: 2, mine: 2, 'fallen-hall': 3, battlefield: 3, 'ice-road': 3, catacomb: 3 };
const TRADES = { city: ['smith', 'trainer', 'trader', 'healer', 'shrine', 'smith', 'trainer'], town: ['smith', 'trader', 'healer', 'shrine', 'trainer', 'rest'], village: ['shrine', 'healer', 'rest', 'smith', 'shrine'] };
const MORE = { 'pilgrim-road': ['shrine', 'shrine'], garrison: ['smith', 'trainer'], 'market-town': ['trader', 'trader'], 'standing-stones': ['shrine', 'shrine'], mine: ['smith'], battlefield: ['healer'] };
const isFight = k => k === 'fight' || k === 'elite' || k === 'lord';

// The rules a deal must keep, checked on the finished world. Returns what is wrong, in words; an empty list is a fair deal.
function flaws(W) { const X = net(W), N = W.sites.length, out = [], S = W.sites, towns = [], rests = [], traders = [];
  for (const p of S) { if (p.kind === 'town') { towns.push(p.id); rests.push(p.id); if (p.sub === 'city') traders.push(p.id); } if (p.kind === 'service' && (p.sub === 'rest' || p.sub === 'healer')) rests.push(p.id); if (p.kind === 'service' && p.sub === 'trader') traders.push(p.id); if (!p.kind) out.push('site ' + p.id + ' holds nothing'); }
  const r = hopsFrom(X, rests), t = hopsFrom(X, traders); let worstR = 0, worstT = 0; for (let v = 0; v < N; v++) { if (r[v] > worstR) worstR = r[v]; if (t[v] > worstT) worstT = t[v]; }
  if (worstR > 5) out.push('a site lies ' + worstR + ' moves from any rest'); if (worstT > 8) out.push('a site lies ' + worstT + ' moves from any trader');
  for (const L of W.lands) { let f = 0; for (const v of L.sites) if (S[v].kind === 'fight' || S[v].kind === 'elite') f++; if (f < Math.ceil(.4 * L.sites.length) || f > Math.floor(.5 * L.sites.length)) out.push(L.name + ' has ' + f + ' fights on ' + L.sites.length + ' sites'); }
  const seen = new Uint8Array(N), q = [W.start], lands = new Set([S[W.start].land]); seen[W.start] = 1; for (let k = 0; k < q.length; k++) for (const [u] of X.adj[q[k]]) if (!seen[u] && !isFight(S[u].kind)) { seen[u] = 1; q.push(u); lands.add(S[u].land); }
  if (lands.size > 2) out.push('a way from the start reaches ' + lands.size + ' lands without a fight');
  ball(X, W.start, 3, v => { if (S[v].kind === 'elite' || S[v].kind === 'lord') out.push('a ' + S[v].kind + ' within 3 moves of the start'); });
  if (S[W.start].edges.length < 3 || S[W.start].edges.length > 5) out.push('the start has ' + S[W.start].edges.length + ' ways out'); return out; }

function dealOnce(G, runSeed, attempt, last, o) { const X = net(G), N = G.sites.length, L = G.lands, S = G.sites, base = mix(mix(G.seed, 7001), runSeed), sd = mix(base, 31 + attempt), u = (id, k) => unit(sd, id, k), R = rng(mix(sd, 5));
  const start = o.start != null ? o.start : G.starts[base % G.starts.length], kind = S.map(p => p.kind), sub = S.map(p => p.sub); kind[start] = 'start'; sub[start] = null;
  const fromStart = hopsFrom(X, [start]), toTown = hopsFrom(X, S.filter(p => p.kind === 'town').map(p => p.id));
  const open = v => kind[v] === null, size = L.map(l => l.sites.length), minF = size.map(v => Math.ceil(.4 * v)), maxF = size.map(v => Math.floor(.5 * v)), can = L.map(() => 0); for (let v = 0; v < N; v++) if (open(v)) can[S[v].land]++;
  // ---- the quiet country round the start: a few sites with no fight on them, in one land or two, and a fight on every way out of it ----
  const inQ = new Uint8Array(N), zone = []; let zoneLands = [];
  const add = (v, force) => { const got = [v], seen = new Set(got), lands = zoneLands.slice(), take = new Map();
    for (let k = 0; k < got.length; k++) for (const [x] of X.adj[got[k]]) if (!inQ[x] && !seen.has(x) && (kind[x] === 'town' || kind[x] === 'crossing')) { seen.add(x); got.push(x); }      // a town or a crossing next to it cannot be a wall: it comes too
    for (const x of got) { const l = S[x].land; if (!lands.includes(l)) lands.push(l); if (open(x)) take.set(l, (take.get(l) || 0) + 1); }
    if (!force) { if (lands.length > 2) return false; for (const [l, t] of take) if (can[l] - t < minF[l] + 1) return false; }
    for (const x of got) { inQ[x] = 1; zone.push(x); if (open(x)) can[S[x].land]--; } zoneLands = lands; return true; };
  add(start, true); const tried = new Uint8Array(N);
  for (let want = Math.max(0, 3 + R.int(8) - 2 * attempt); want > 0;) { const front = []; for (const v of zone) for (const [x] of X.adj[v]) if (!inQ[x] && !tried[x] && open(x)) front.push(x); if (!front.length) break; const v = front[R.int(front.length)]; tried[v] = 1; if (add(v, false)) want--; }
  const ring = new Uint8Array(N), ringIn = L.map(() => 0); let sound = true;
  for (const v of zone) for (const [x] of X.adj[v]) if (!inQ[x] && !ring[x]) { ring[x] = 1; if (open(x)) ringIn[S[x].land]++; else if (kind[x] !== 'lord') sound = false; }
  for (let l = 0; l < L.length; l++) if (ringIn[l] > maxF[l] || can[l] < minF[l]) sound = false;
  if (!sound && !last) return null;
  // ---- rest and trade never far: towns count, and where there is none a wayside house fills the gap ----
  const mayServe = v => open(v) && !ring[v] && (inQ[v] || can[S[v].land] - 1 >= minF[S[v].land]);
  const cover = (r, from, pick) => { const d = hopsFrom(X, from);
    for (let turn = 0; turn < 600; turn++) { let worst = -1; for (let v = 0; v < N; v++) if (d[v] > r && (worst < 0 || d[v] > d[worst])) worst = v; if (worst < 0) return true;
      const cands = []; ball(X, worst, r, c => { if (mayServe(c)) cands.push(c); }); if (!cands.length) return false;
      let best = -1, bv = -1; for (const c of cands) { let gain = 0; ball(X, c, r, x => { if (d[x] > r) gain++; }); const val = gain + .9 * u(c, 11) + (toTown[c] <= 2 ? 1.5 : 0); if (val > bv) { bv = val; best = c; } }
      kind[best] = 'service'; sub[best] = pick(best); if (!inQ[best]) can[S[best].land]--; ball(X, best, r, (x, hop) => { if (hop < d[x]) d[x] = hop; }); } return false; };
  if (!cover(5, S.filter(p => p.kind === 'town').map(p => p.id), v => u(v, 12) < .6 ? 'rest' : 'healer') && !last) return null;
  if (!cover(8, S.filter(p => p.sub === 'city').map(p => p.id), () => 'trader') && !last) return null;
  // ---- fights: four to five sites in ten of every land, the outback before the fields; the strongest of them away from the start ----
  for (const land of L) { const l = land.id, pool = land.sites.filter(v => open(v) && !inQ[v] && !ring[v]), walls = land.sites.filter(v => ring[v] && open(v));
    const want = clamp(Math.max(clamp(Math.round(size[l] * (.42 + .07 * u(l, 21))), minF[l], maxF[l]), walls.length), 0, walls.length + pool.length), key = v => u(v, 22) / (1 + .45 * Math.min(3, Math.max(0, toTown[v] - 1)));
    pool.sort((a, b) => key(a) - key(b) || a - b); const fights = walls.concat(pool.slice(0, want - walls.length)); for (const v of fights) kind[v] = 'fight';
    const hard = fights.filter(v => fromStart[v] > 3), rank = v => u(v, 23) - (S[v].edges.length === 1 ? .35 : 0) - .1 * Math.min(3, toTown[v]); hard.sort((a, b) => rank(a) - rank(b) || a - b);
    for (const v of hard.slice(0, clamp(Math.round(fights.length / 5.5), 1, 4))) kind[v] = 'elite';
    // ---- what is left: trades by the towns, caches at the ends of ways and far from anyone, and events ----
    const left = land.sites.filter(open); let trades = land.sites.filter(v => kind[v] === 'service').length, caches = 0; const maxTrades = Math.max(1, Math.round(size[l] / 8)), wantCaches = Math.max(1, Math.round(size[l] / 13));
    for (const v of left) { if (toTown[v] > 2 || trades >= maxTrades || u(v, 24) > .55) continue; let big = 'village'; ball(X, v, 2, x => { if (S[x].kind === 'town' && (S[x].sub === 'city' || (S[x].sub === 'town' && big !== 'city'))) big = S[x].sub; });
      const list = TRADES[big].concat(MORE[land.kind] || []); kind[v] = 'service'; sub[v] = list[Math.floor(u(v, 25) * list.length)]; trades++; }
    const hide = v => u(v, 26) - (S[v].edges.length === 1 ? .6 : 0) - .08 * Math.min(4, toTown[v]);
    for (const v of left.filter(open).sort((a, b) => hide(a) - hide(b) || a - b)) { if (caches >= wantCaches) break; if (v === start) continue; kind[v] = 'cache'; caches++; }
    for (const v of left) if (open(v)) { kind[v] = 'event'; sub[v] = u(v, 27) < .36 ? 'door' : 'choice'; } }
  // ---- and for every site how hard it is, what it is worth, and the seed of what it holds ----
  // danger: the grade of the land, and 1 more for a stronger enemy or a lord. level: the levels the land adds to every enemy. prize: more in a harder land.
  const sites = S.map(p => { const k = kind[p.id], g = L[p.land].grade, r = u(p.id, 42), end = p.edges.length === 1 ? 1 : 0, peace = k === 'town' || k === 'service' || k === 'start'; let prize = 0;
    if (k === 'fight') prize = g + (r < .25 ? 1 : 0) + end; else if (k === 'elite') prize = g + 1 + (r < .3 ? 1 : 0) + end; else if (k === 'lord') prize = g + 1; else if (k === 'cache') prize = g + Math.floor(r * 2.5) + end; else if (k === 'event') prize = Math.floor(r * 2) + g - 1 + end; else if (k === 'crossing') prize = g - 1;
    return { id: p.id, x: p.x, y: p.y, biome: p.biome, land: p.land, realm: p.realm, kind: k, sub: sub[p.id], name: p.name, landmark: p.landmark, danger: peace ? 1 : Math.min(3, g + (k === 'elite' || k === 'lord' ? 1 : 0)), level: GRADE_LEVEL[g], prize: Math.min(4, prize), seed: mix(base, p.id + 1), edges: p.edges }; });
  const lands = L.map(land => Object.assign({}, land, { level: GRADE_LEVEL[land.grade] }));
  // a lord with a seat of his own holds it in every run. One with two houses holds one of them, dealt by the run
  const lords = {}; for (const f of G.lords || []) lords[f.seats[mix(base, 7103 + f.seats[0]) % f.seats.length]] = f.foe;
  const W = { v: VERSION, seed: G.seed, run: runSeed, w: G.w, h: G.h, step: G.step, cells: G.cells, sites, edges: G.edges, roads: G.roads, rivers: G.rivers, lakes: G.lakes, lands, realms: G.realms, starts: G.starts, lords, start, tries: attempt + 1 };
  const wrong = flaws(W); if (wrong.length && !last) return null; W.fair = !wrong.length; if (wrong.length) W.flaws = wrong; return W; }

// The world of one run: the geography G with something dealt on every site it left open, and the place where the run begins. o.start names the start (one of G.starts) instead of letting the run seed choose.
function deal(G, runSeed, o) { o = o || {}; runSeed = (runSeed | 0) || 1; const TRIES = 12; for (let attempt = 0; attempt < TRIES; attempt++) { const W = dealOnce(G, runSeed, attempt, attempt === TRIES - 1, o); if (W) return W; } return null; }

// ---- where a run may begin, for the page that asks the player ----
// What lies near a site: { site, land: { id, name, kind, grade }, realm: { id, name }, town: { site, name, sub, days }, near: [{ id, name, kind, grade, moves }] }. near: the other lands
// within 8 moves, the nearest first.
function beginning(G, id) { const X = net(G), hop = hopsFrom(X, [id]), day = daysFrom(X, id), S = G.sites, best = new Map(); let town = -1;
  for (const p of S) { if (p.kind === 'town' && (town < 0 || day[p.id] < day[town])) town = p.id; if (hop[p.id] <= 8 && p.land !== S[id].land && (!best.has(p.land) || hop[p.id] < best.get(p.land))) best.set(p.land, hop[p.id]); }
  const land = k => { const l = G.lands[k]; return { id: k, name: l.name, kind: l.kind, grade: l.grade }; }, realm = G.realms[S[id].realm];
  return { site: id, land: land(S[id].land), realm: { id: realm.id, name: realm.name }, town: town < 0 ? null : { site: town, name: S[town].name, sub: S[town].sub, days: day[town] }, near: [...best].map(([k, moves]) => Object.assign(land(k), { moves })).sort((a, b) => a.moves - b.moves || a.id - b.id) }; }
// n of the places to begin, drawn by a seed: of different realms as far as there are enough
function offers(G, seed, n) { const R = rng(mix(G.seed, seed | 0)), left = G.starts.slice(), out = []; for (let k = left.length - 1; k > 0; k--) { const j = R.int(k + 1); [left[k], left[j]] = [left[j], left[k]]; }
  while (out.length < n && left.length) { let k = left.findIndex(v => !out.some(w => G.sites[w].realm === G.sites[v].realm)); if (k < 0) k = 0; out.push(left.splice(k, 1)[0]); } return out.map(v => beginning(G, v)); }

// =====================================================================================================================
// THE BAKED MAP: the geography as a small file, and back
// =====================================================================================================================
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', UN64 = new Uint8Array(128); for (let k = 0; k < 64; k++) UN64[B64.charCodeAt(k)] = k;
function toB64(bytes) { const parts = []; let out = ''; for (let i = 0; i < bytes.length; i += 3) { const a = bytes[i], two = i + 1 < bytes.length, three = i + 2 < bytes.length, b = two ? bytes[i + 1] : 0, c = three ? bytes[i + 2] : 0;
    out += B64[a >> 2] + B64[((a & 3) << 4) | (b >> 4)] + (two ? B64[((b & 15) << 2) | (c >> 6)] : '=') + (three ? B64[c & 63] : '='); if (out.length >= 8192) { parts.push(out); out = ''; } } parts.push(out); return parts.join(''); }
function fromB64(s) { let len = s.length / 4 * 3; if (s.endsWith('==')) len -= 2; else if (s.endsWith('=')) len -= 1; const out = new Uint8Array(len); let o = 0;
  for (let i = 0; i < s.length; i += 4) { const a = UN64[s.charCodeAt(i)], b = UN64[s.charCodeAt(i + 1)], c = UN64[s.charCodeAt(i + 2) & 127], d = UN64[s.charCodeAt(i + 3) & 127]; out[o++] = (a << 2) | (b >> 4); if (o < len) out[o++] = ((b & 15) << 4) | (c >> 2); if (o < len) out[o++] = ((c & 3) << 6) | d; } return out; }
const putInt = (out, v) => { while (v >= 128) { out.push((v & 127) | 128); v = Math.floor(v / 128); } out.push(v); };                // a whole number, not negative, in as few bytes as it needs
const reader = bytes => { let at = 0; return () => { let v = 0, m = 1, b; do { b = bytes[at++]; v += (b & 127) * m; m *= 128; } while (b & 128); return v; }; };
const packRuns = (a, add) => { const out = []; for (let i = 0; i < a.length;) { let j = i + 1; while (j < a.length && a[j] === a[i]) j++; putInt(out, a[i] + add); putInt(out, j - i); i = j; } return toB64(out); };
const unpackRuns = (s, a, add) => { const next = reader(fromB64(s)); for (let i = 0; i < a.length;) { const v = next() - add; for (let run = next(); run > 0; run--) a[i++] = v; } return a; };
const packLine = pts => { const out = []; let x = 0, y = 0; for (const p of pts) { const px = Math.round(p[0] * 100), py = Math.round(p[1] * 100); out.push(px - x, py - y); x = px; y = py; } return out; };
const unpackLine = a => { const pts = []; let x = 0, y = 0; for (let k = 0; k < a.length; k += 2) { x += a[k]; y += a[k + 1]; pts.push([x / 100, y / 100]); } return pts; };

// G as plain data that JSON can carry: heights to 16 bits, moisture and warmth to 8, runs of equal cells as one, lines as steps in hundredths of a cell
function bake(G) { const n = G.w * G.h, c = G.cells, steps = [], byte = a => { const out = new Uint8Array(n); for (let i = 0; i < n; i++) out[i] = Math.round(a[i] * 255); return toB64(out); };
  for (let i = 0, last = 0; i < n; i++) { const e = Math.round(c.elev[i] * 65535), d = e - last; putInt(steps, d < 0 ? -2 * d - 1 : 2 * d); last = e; }
  // the lines are kept once, as stretches of road; a way names the stretches it runs over (from 1, negative where it runs against the stretch)
  return { format: 'gravitas-map', version: VERSION, seed: G.seed, w: G.w, h: G.h, step: G.step,
    cells: { elev: toB64(steps), wet: byte(c.wet), temp: byte(c.temp), biome: packRuns(c.biome, 0), land: packRuns(c.land, 1), realm: packRuns(c.realm, 1), river: packRuns(c.river, 0) },
    sites: G.sites.map(p => [Math.round(p.x * 100), Math.round(p.y * 100), B[p.biome], p.land, p.kind ? SITE_KINDS.indexOf(p.kind) : -1, p.sub || 0, p.name || 0]),
    roads: G.roads.map(r => [r.cls, r.kind ? EDGE_KINDS.indexOf(r.kind) : -1, r.old ? 1 : 0, r.name || 0, packLine(r.pts)]),
    edges: G.edges.map(e => [e.a, e.b, EDGE_KINDS.indexOf(e.kind), e.days, e.cls, e.segs.slice()]),
    rivers: G.rivers.map(r => [r.width, r.stem, r.name || 0, packLine(r.pts)]), lakes: G.lakes.map(k => [k.name, Math.round(k.x * 100), Math.round(k.y * 100), k.size, packLine(k.pts)]),
    lands: G.lands.map(l => [KIND_LIST.indexOf(l.kind), l.name, B[l.biome], l.realm, l.seat, l.town, Math.round(l.x * 100), Math.round(l.y * 100), l.grade]),
    realms: G.realms.map(r => [r.name, r.ruler, FACTIONS.indexOf(r.faction), r.capital, r.tint, r.lands.slice(), (r.people || []).slice(), (r.rivals || []).slice()]), starts: G.starts.slice(), lords: (G.lords || []).map(f => [f.foe, f.seats.slice()]) }; }

// and G again from what bake gave: equal to what make gave, to the last number
function load(M) { if (!M || M.format !== 'gravitas-map' || M.version !== VERSION) throw new Error('World.load: this is not a baked map of version ' + VERSION);
  const { w, h } = M, n = w * h, elev = new Float32Array(n), next = reader(fromB64(M.cells.elev)), bytes = s => { const a = fromB64(s), out = new Float32Array(n); for (let i = 0; i < n; i++) out[i] = a[i] / 255; return out; };
  for (let i = 0, last = 0; i < n; i++) { const z = next(); last += z % 2 ? -(z + 1) / 2 : z / 2; elev[i] = last / 65535; }
  const G = { v: VERSION, seed: M.seed, w, h, step: M.step, cells: { elev, wet: bytes(M.cells.wet), temp: bytes(M.cells.temp), biome: unpackRuns(M.cells.biome, new Uint8Array(n), 0), land: unpackRuns(M.cells.land, new Int16Array(n), 1), realm: unpackRuns(M.cells.realm, new Int16Array(n), 1), river: unpackRuns(M.cells.river, new Uint8Array(n), 0) } };
  G.sites = M.sites.map((p, id) => ({ id, x: p[0] / 100, y: p[1] / 100, biome: BIOMES[p[2]], land: p[3], realm: M.lands[p[3]][3], kind: p[4] < 0 ? null : SITE_KINDS[p[4]], sub: p[5] || null, name: p[6] || null, landmark: p[4] >= 0, edges: [] }));
  G.roads = M.roads.map((r, id) => ({ id, cls: r[0], kind: r[1] < 0 ? null : EDGE_KINDS[r[1]], old: !!r[2], name: r[3] || null, pts: unpackLine(r[4]) }));
  const line = segs => { const pts = []; for (const s of segs) { const p = G.roads[Math.abs(s) - 1].pts, n = p.length; for (let k = pts.length ? 1 : 0; k < n; k++) pts.push(s > 0 ? p[k] : p[n - 1 - k]); } return pts; };
  G.edges = M.edges.map((e, id) => ({ id, a: e[0], b: e[1], kind: EDGE_KINDS[e[2]], days: e[3], main: e[4] <= 1, cls: e[4], segs: e[5].slice(), pts: line(e[5]) })); for (const e of G.edges) { G.sites[e.a].edges.push(e.id); G.sites[e.b].edges.push(e.id); }
  G.rivers = M.rivers.map(r => ({ pts: unpackLine(r[3]), width: r[0], name: r[2] || null, stem: r[1] })); G.lakes = M.lakes.map(k => ({ pts: unpackLine(k[4]), name: k[0], x: k[1] / 100, y: k[2] / 100, size: k[3] }));
  G.lands = M.lands.map((l, id) => ({ id, kind: KIND_LIST[l[0]], name: l[1], biome: BIOMES[l[2]], realm: l[3], sites: [], seat: l[4], town: l[5], x: l[6] / 100, y: l[7] / 100, size: 0, grade: l[8] || KIND_GRADE[KIND_LIST[l[0]]] })); for (const p of G.sites) G.lands[p.land].sites.push(p.id); for (const l of G.lands) l.size = l.sites.length;
  G.realms = M.realms.map((r, id) => ({ id, name: r[0], ruler: r[1], faction: FACTIONS[r[2]], capital: r[3], lands: r[5].slice(), tint: r[4], people: (r[6] || []).slice(), rivals: (r[7] || []).slice() })); G.starts = M.starts.slice(); G.lords = (M.lords || []).map(f => ({ foe: f[0], seats: f[1].slice() })); return G; }

const api = { VERSION, BIOMES, SITE_KINDS, EDGE_KINDS, FACTIONS, KINDS: KIND_LIST, GRADES, GRADE_LEVEL, SEA, SIZE, make, deal, bake, load, offers, beginning, neighbours, within, route, days, moves, flaws };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.World = api;
})(typeof self !== 'undefined' ? self : this);
