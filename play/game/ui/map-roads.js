// Gravitas — the roads of the map. The painter (ui/map-view.js) draws the ground and the sites; this file draws what lies between them:
// the road network by class, its bridges, fords, ferries and passes, the relics of the old straight roads, and the names of the great roads.
// It is loaded before ui/map-view.js. Without it the painter draws every way as a line of its own, as it did before there were roads.
//
// The data (MAP.md, "Roads"): W.roads are stretches of road, each { id, cls, kind, old, name, pts }, and every way W.edges[k] runs over the
// stretches e.segs names (+(id + 1) forward, -(id + 1) backward). A stretch is drawn once, however many ways share it.
//   cls   0 great road (a double line with a pale bed), 1 road (one firm line), 2 track (dashed), 3 path (dotted),
//         4 relic of an old road that no way runs over (two faint broken lines)
//   kind  null, or what the stretch crosses: bridge, ford, ferry, pass. Each has its mark where it crosses.
// A world without roads (ui/map-fake.js) is read as one stretch to a way.
//
// It also holds what else is new on the map with the roads: realm mode (the realms washed in their colours, their names and rulers, a pennon on every town), the plate
// that says whose land the player stands in, the word when a border is crossed, the small things that stand by the roads, a day's journey as a scale, and what moves.
//
//   const N = MapRoads.prepare(W, tools)    the lines, made ready once for a world: N.roads, N.ways (as the painter's P.ways were), N.named, N.marks, N.stones, N.ground(way)
//   const R = MapRoads.mount(env)           the hand that draws them for one mounted map. In a frame, in this order: R.begin, R.under, (R.realmNames), R.roads, R.marks, R.beside,
//                                           then the painter's sites, then R.holds and R.alive. R.learn() when what is known has changed, R.mode(on) for realm mode.
(function (root) { 'use strict';
const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const GATE = { bridge: 1, ford: 1, ferry: 1, pass: 1 }, WANDER = [.05, .1, .2, .27];   // how far a road of each class may wander from its reckoned line, in cells
function h32(s, x, y) { let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1013904223)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); n ^= n >>> 16; n = Math.imul(n, 2246822519); n ^= n >>> 15; return n >>> 0; }
const hf = (s, x, y) => h32(s, x, y) / 4294967296, vn1 = (s, x) => { const i = Math.floor(x), t = x - i, u = t * t * (3 - 2 * t), a = hf(s, i, 3), b = hf(s, i + 1, 3); return a + (b - a) * u; };
const DAY = [8.5, 6.5, 5, 3.6];   // how many cells a day carries on a great road, a road, a track, a path over easy ground: roads.js SPEED (world.test.js holds the two together)
const GROUND = { forest: 'through forest', marsh: 'through marsh', heath: 'over heath', hills: 'over hills', highland: 'over high ground', waste: 'through waste', snow: 'through snow', farmland: 'through fields', plain: 'over open land', peaks: 'over the mountains', ice: 'over ice', sea: 'over water' };
// what stands by the roads of a land of each kind
const BY_KIND = { battlefield: ['mill', 'gallows', 'cross', 'stakes'], catacomb: ['barrow', 'chapel', 'cross'], 'fallen-hall': ['tower', 'column'], ferry: ['stakes', 'cross'], garrison: ['gallows', 'tower'], heath: ['stones', 'barrow', 'gallows'], 'ice-road': ['cairn'],
  'market-town': ['gallows', 'cross', 'mill'], mine: ['adit', 'cairn'], 'old-road': ['column', 'barrow', 'cross'], 'pilgrim-road': ['cross', 'chapel', 'cross', 'cairn'], 'standing-stones': ['stones', 'stones', 'cairn'] };
// Each is a few strokes, some 12 dots high at the nearest: a gallows, standing stones, a wayside cross, a roofless chapel, a burnt mill, a cairn, a barrow, a broken tower, the mouth of a mine, stakes in a marsh, a broken column, a milestone
const MARK = {
  gallows(g, s) { g.moveTo(-2.5 * s, 0); g.lineTo(2.5 * s, 0); g.moveTo(0, 0); g.lineTo(0, -11 * s); g.lineTo(6.5 * s, -11 * s); g.moveTo(0, -7.5 * s); g.lineTo(3.2 * s, -11 * s); g.moveTo(5.4 * s, -11 * s); g.lineTo(5.4 * s, -6.6 * s); },
  stones(g, s) { for (const [x, h, w] of [[-5, 6.5, 1.5], [-.5, 9, 1.8], [4.6, 5.5, 1.4]]) { g.moveTo((x - w) * s, 0); g.lineTo((x - w * .7) * s, -h * s); g.lineTo((x + w * .8) * s, -(h - .8) * s); g.lineTo((x + w) * s, 0); } g.moveTo(-8 * s, 0); g.lineTo(8 * s, 0); },
  cross(g, s) { g.moveTo(-3 * s, 0); g.lineTo(3 * s, 0); g.moveTo(-1.8 * s, -1.6 * s); g.lineTo(1.8 * s, -1.6 * s); g.moveTo(0, 0); g.lineTo(0, -11 * s); g.moveTo(-3.4 * s, -7.6 * s); g.lineTo(3.4 * s, -7.6 * s); },
  chapel(g, s) { g.moveTo(-5 * s, 0); g.lineTo(-5 * s, -6 * s); g.lineTo(-1 * s, -10 * s); g.lineTo(1.2 * s, -7.4 * s); g.moveTo(5 * s, 0); g.lineTo(5 * s, -4.4 * s); g.lineTo(3 * s, -5.6 * s); g.moveTo(-6.5 * s, 0); g.lineTo(6.5 * s, 0); g.moveTo(-1.4 * s, 0); g.lineTo(-1.4 * s, -3.4 * s); g.lineTo(1.4 * s, -3.4 * s); g.lineTo(1.4 * s, 0); g.moveTo(-1 * s, -10 * s); g.lineTo(-1 * s, -13 * s); g.moveTo(-2.4 * s, -11.8 * s); g.lineTo(.4 * s, -11.8 * s); },
  mill(g, s) { g.moveTo(-4.5 * s, 0); g.lineTo(-2 * s, -7 * s); g.lineTo(2 * s, -7 * s); g.lineTo(4.5 * s, 0); g.moveTo(-6 * s, 0); g.lineTo(6 * s, 0); g.moveTo(-2.4 * s, -7 * s); g.lineTo(0, -9.6 * s); g.lineTo(2.4 * s, -7 * s); g.moveTo(0, -8 * s); g.lineTo(-6.4 * s, -13.4 * s); g.moveTo(0, -8 * s); g.lineTo(5 * s, -12.2 * s); g.moveTo(0, -8 * s); g.lineTo(5.6 * s, -3.6 * s); },
  cairn(g, s) { g.moveTo(-5.5 * s, 0); g.lineTo(5.5 * s, 0); g.moveTo(-4.6 * s, 0); g.lineTo(-3 * s, -3.2 * s); g.lineTo(-.4 * s, -3.4 * s); g.lineTo(.6 * s, 0); g.lineTo(1.6 * s, -3 * s); g.lineTo(3.8 * s, -3 * s); g.lineTo(4.6 * s, 0); g.moveTo(-2.2 * s, -3.3 * s); g.lineTo(-1 * s, -6.4 * s); g.lineTo(1.6 * s, -6.2 * s); g.lineTo(2.6 * s, -3 * s); },
  barrow(g, s) { g.moveTo(-9 * s, 0); g.quadraticCurveTo(-5 * s, -6.4 * s, 0, -6.4 * s); g.quadraticCurveTo(5 * s, -6.4 * s, 9 * s, 0); g.moveTo(-10.5 * s, 0); g.lineTo(10.5 * s, 0); g.moveTo(-1.6 * s, 0); g.lineTo(-1.6 * s, -2.6 * s); g.lineTo(1.6 * s, -2.6 * s); g.lineTo(1.6 * s, 0); },
  tower(g, s) { g.moveTo(-3.6 * s, 0); g.lineTo(-3.6 * s, -11 * s); g.lineTo(-1.4 * s, -9.2 * s); g.lineTo(.4 * s, -11.6 * s); g.lineTo(1.8 * s, -7.4 * s); g.lineTo(3.6 * s, -6.4 * s); g.lineTo(3.6 * s, 0); g.moveTo(-5.4 * s, 0); g.lineTo(6.6 * s, 0); g.moveTo(-.9 * s, 0); g.lineTo(-.9 * s, -3 * s); g.lineTo(.9 * s, -3 * s); g.lineTo(.9 * s, 0); },
  adit(g, s) { g.moveTo(-8 * s, 0); g.quadraticCurveTo(-3 * s, -9 * s, 2 * s, -8 * s); g.quadraticCurveTo(6 * s, -6 * s, 8 * s, 0); g.moveTo(-3 * s, 0); g.lineTo(-3 * s, -4.6 * s); g.lineTo(2 * s, -4.6 * s); g.lineTo(2 * s, 0); g.moveTo(-3.8 * s, -4.6 * s); g.lineTo(2.8 * s, -4.6 * s); g.moveTo(-9.5 * s, 0); g.lineTo(9.5 * s, 0); },
  stakes(g, s) { g.moveTo(-5 * s, 0); g.lineTo(-4 * s, -7 * s); g.moveTo(-.6 * s, 0); g.lineTo(.4 * s, -9 * s); g.moveTo(4 * s, 0); g.lineTo(5.4 * s, -6 * s); g.moveTo(-4.6 * s, -4.2 * s); g.lineTo(5 * s, -3.6 * s); g.moveTo(-7 * s, 1 * s); g.lineTo(-2.6 * s, 1 * s); g.moveTo(1.4 * s, 1.2 * s); g.lineTo(7 * s, 1.2 * s); },
  column(g, s) { g.moveTo(-4.4 * s, 0); g.lineTo(4.4 * s, 0); g.moveTo(-3 * s, -1.6 * s); g.lineTo(3 * s, -1.6 * s); g.moveTo(-2 * s, -1.6 * s); g.lineTo(-2 * s, -10 * s); g.lineTo(.2 * s, -8.4 * s); g.lineTo(2 * s, -9.4 * s); g.lineTo(2 * s, -1.6 * s); g.moveTo(5.4 * s, 0); g.lineTo(8.6 * s, 0); g.moveTo(5.8 * s, -1.6 * s); g.lineTo(8.2 * s, -1.6 * s); },
  stone(g, s) { g.moveTo(-1.9 * s, 0); g.lineTo(-1.9 * s, -3.6 * s); g.quadraticCurveTo(0, -6.6 * s, 1.9 * s, -3.6 * s); g.lineTo(1.9 * s, 0); g.moveTo(-3.2 * s, 0); g.lineTo(3.2 * s, 0); } };
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), cap = t => { t = String(t == null ? '' : t); return t.charAt(0).toUpperCase() + t.slice(1); };
const classOf = kind => kind === 'great' ? 0 : kind === 'road' || kind === 'bridge' ? 1 : kind === 'path' || kind === 'ferry' ? 3 : 2;

// ============ the lines, made ready once for a world ============
// Stretches that run on through a site or a fork are smoothed as one line, so that a road does not bend at every sign it passes.
function prepare(W, T) { const E = W.edges, raw = W.roads && W.roads.length ? W.roads : null;
  const R = raw ? raw.map(r => ({ id: r.id, cls: r.cls, kind: r.kind || null, old: !!r.old, name: r.name || null, pts: r.pts })) : E.map(e => ({ id: e.id, cls: classOf(e.kind), kind: GATE[e.kind] ? e.kind : null, old: false, name: null, pts: e.pts }));
  const segsOf = raw ? e => e.segs : e => [e.id + 1], nodes = new Map(), ends = R.map(() => [null, null]);
  // every end of a stretch, at its node, with the direction in which the stretch leaves it
  for (const r of R) for (const tail of [0, 1]) { const P = r.pts, n = P.length, p = P[tail ? n - 1 : 0], k = p[0] + ',' + p[1]; let nd = nodes.get(k); if (!nd) nodes.set(k, nd = { x: p[0], y: p[1], ends: [], m: null });
    let q = p; for (let i = 1; i < n; i++) { q = P[tail ? n - 1 - i : i]; if (Math.hypot(q[0] - p[0], q[1] - p[1]) >= 1.2) break; } const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, e = { r, tail, dx: (q[0] - p[0]) / d, dy: (q[1] - p[1]) / d, thru: null, nd }; nd.ends.push(e); ends[r.id][tail] = e; }
  // at a node one pair of stretches runs through: the straightest, and rather two of one class and one name
  for (const nd of nodes.values()) { let best = null, bs = -.62; for (let i = 0; i < nd.ends.length; i++) for (let j = i + 1; j < nd.ends.length; j++) { const a = nd.ends[i], b = nd.ends[j]; if (a.r === b.r) continue; const dot = a.dx * b.dx + a.dy * b.dy; if (dot > -.62) continue;
        const s = dot - (a.r.cls === b.r.cls ? .25 : 0) - (a.r.name && a.r.name === b.r.name ? .3 : 0) + ((a.r.cls === 4) !== (b.r.cls === 4) ? .3 : 0); if (s < bs) { bs = s; best = [a, b]; } } if (best) { best[0].thru = best[1]; best[1].thru = best[0]; } }
  const done = new Uint8Array(R.length), flat = [], moved = [], seed = (W.seed | 0) || 1, lineLen = P => { let l = 0; for (let i = 1; i < P.length; i++) l += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return l; };
  for (const r0 of R) { if (done[r0.id]) continue; let cur = r0, tail = 0, guard = 0; for (;;) { const t = ends[cur.id][tail].thru; if (!t || t.r === r0 || guard++ > 4000) break; cur = t.r; tail = 1 - t.tail; }
    const seq = []; let from = tail; for (;;) { seq.push({ r: cur, rev: from === 1 }); done[cur.id] = 1; const t = ends[cur.id][1 - from].thru; if (!t || done[t.r.id]) break; cur = t.r; from = t.tail; }
    flat.length = 0; const cut = []; for (const s of seq) { const P = s.r.pts, n = P.length, first = flat.length / 2 - (flat.length ? 1 : 0); cut.push(first); for (let i = flat.length ? 1 : 0; i < n; i++) { const p = P[s.rev ? n - 1 - i : i]; flat.push(p[0], p[1]); }
      // no hand draws a track as straight as it was reckoned: between its ends a lesser way wanders a little, the more the poorer it is. A crossing stays where it is
      const amp = s.r.kind || s.r.cls > 3 ? 0 : WANDER[s.r.cls]; if (amp && n > 3) { let d = 0; const len = lineLen(P), ph = hf(seed + 31, s.r.id, 7) * 40; for (let i = 1; i < n - 1; i++) { const j = first + i, ax = flat[j * 2 - 2], ay = flat[j * 2 - 1], bx = flat[j * 2 + 2], by = flat[j * 2 + 3]; d += Math.hypot(flat[j * 2] - ax, flat[j * 2 + 1] - ay);
          const tx = bx - ax, ty = by - ay, tl = Math.hypot(tx, ty) || 1, k = amp * Math.min(1, d / 1.6, (len - d) / 1.6) * (vn1(seed + s.r.id * 13, ph + d / 3.1) * 2 - 1); moved.push(j, -ty / tl * k, tx / tl * k); } for (let i = 0; i < moved.length; i += 3) { flat[moved[i] * 2] += moved[i + 1]; flat[moved[i] * 2 + 1] += moved[i + 2]; } moved.length = 0; } } const n = flat.length / 2; cut.push(n - 1);
    const q = T.chaikin(flat.slice(), false, 2), smooth = q.length === n * 8, mid = i => [(q[(4 * i + 1) * 2] + q[(4 * i + 2) * 2]) / 2, (q[(4 * i + 1) * 2 + 1] + q[(4 * i + 2) * 2 + 1]) / 2];
    seq.forEach((s, k) => { const a = cut[k], b = cut[k + 1], p = []; if (!smooth) { for (let i = a; i <= b; i++) p.push(flat[i * 2], flat[i * 2 + 1]); }
      else { if (a > 0) { const m = mid(a); p.push(m[0], m[1]); ends[s.r.id][s.rev ? 1 : 0].nd.m = m; } for (let i = a > 0 ? 4 * a + 2 : 0, e = b < n - 1 ? 4 * b + 1 : 4 * n - 1; i <= e; i++) p.push(q[i * 2], q[i * 2 + 1]); if (b < n - 1) { const m = mid(b); p.push(m[0], m[1]); } }
      if (s.rev) { const o = []; for (let i = p.length - 2; i >= 0; i -= 2) o.push(p[i], p[i + 1]); s.r.p = o; } else s.r.p = p; }); }
  // where a road runs through a node, what else ends there ends on the road
  for (const r of R) { for (const tail of [0, 1]) { const m = ends[r.id][tail].nd.m; if (m) { const i = tail ? r.p.length - 2 : 0; r.p[i] = m[0]; r.p[i + 1] = m[1]; } }
    r.L = T.lengths(r.p); r.len = r.L[r.L.length - 1]; r.box = T.box(r.p); r.users = []; r.mark = null;
    // a track or a path over snow or ice is drawn warmer and stronger: the pale line of the other ways is lost on that ground
    r.snow = false; if (T.biomeName && r.cls >= 2 && r.cls <= 3) { let n = 0, m = 0; for (let i = 0; i < r.p.length; i += 8) { const b = T.biomeName(r.p[i], r.p[i + 1]); m++; if (b === 'snow' || b === 'ice') n++; } r.snow = n * 2 >= m; } r.thru = [ends[r.id][0].thru ? ends[r.id][0].thru.r.id : -1, ends[r.id][1].thru ? ends[r.id][1].thru.r.id : -1];
    // the mark of a crossing stands where the water is widest under it, or the ground highest; a ferry's in the middle of its water
    if (r.kind) { const p = r.p, n = p.length / 2; let best = -1, bi = n >> 1; if (r.kind !== 'ferry') for (let i = 2; i < n - 2; i++) { const v = r.kind === 'pass' ? T.elevAt(p[i * 2], p[i * 2 + 1]) * 255 : T.wetAt(p[i * 2], p[i * 2 + 1]); if (v > best) { best = v; bi = i; } } r.mark = T.along(p, r.L, r.kind === 'ferry' ? r.len / 2 : r.L[bi], [0, 0, 0]); } }
  // a way is its stretches, end to end
  const ways = E.map(e => { const p = [], segs = segsOf(e); for (const s of segs) { const r = R[Math.abs(s) - 1], q = r.p, n = q.length / 2; r.users.push(e.id); for (let i = p.length ? 1 : 0; i < n; i++) { const j = s > 0 ? i : n - 1 - i; p.push(q[j * 2], q[j * 2 + 1]); } }
    const L = T.lengths(p), gate = segs.map(s => R[Math.abs(s) - 1]).find(r => r.kind); return { p, L, len: L[L.length - 1], box: T.box(p), mark: gate ? gate.mark : null, segs }; });
  // the named roads, each as the lines along which its name can be lettered: its stretches end to end, and how long each is
  const named = []; { const byName = new Map(); for (const r of R) if (r.name && r.cls <= 1) (byName.get(r.name) || byName.set(r.name, []).get(r.name)).push(r);
    for (const [name, list] of byName) { const own = new Set(list.map(r => r.id)), used = new Set(), free = (r, tail) => !ends[r.id][tail].nd.ends.some(o => o.r !== r && own.has(o.r.id)),
        next = (r, tail) => { const e = ends[r.id][tail]; if (e.thru && own.has(e.thru.r.id) && !used.has(e.thru.r.id)) return e.thru; for (const o of e.nd.ends) if (o.r !== r && own.has(o.r.id) && !used.has(o.r.id)) return o; return null; };
      const order = list.slice().sort((a, b) => (free(b, 0) || free(b, 1) ? 1 : 0) - (free(a, 0) || free(a, 1) ? 1 : 0) || a.id - b.id);
      for (const r0 of order) { if (used.has(r0.id)) continue; let r = r0, from = free(r0, 0) ? 0 : free(r0, 1) ? 1 : 0; const p = [], parts = [];
        for (;;) { used.add(r.id); const q = r.p, n = q.length / 2; for (let i = p.length ? 1 : 0; i < n; i++) { const j = from ? n - 1 - i : i; p.push(q[j * 2], q[j * 2 + 1]); } parts.push(r.id, r.len); const t = next(r, 1 - from); if (!t) break; r = t.r; from = t.tail; }
        const L = T.lengths(p); named.push({ name, p, L, len: L[L.length - 1], box: T.box(p), parts }); } } }
  // small things that stand by the roads, by the kind of the land and its ground, and a milestone on every long stretch of great road. Each is known with the stretch it stands at.
  const marks = [], stones = []; if (T.dryAt) { const occ = new Set(), key = (x, y) => Math.floor(x * 2) * 4096 + Math.floor(y * 2); for (const r of R) for (let i = 0; i < r.p.length; i += 2) occ.add(key(r.p[i], r.p[i + 1]));
    const grid = new Map(), gk = (x, y) => Math.floor(x / 4) * 4096 + Math.floor(y / 4); for (const s of W.sites) { const k = gk(s.x, s.y); (grid.get(k) || grid.set(k, []).get(k)).push(s); }
    const clear = (x, y, d) => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) for (const s of grid.get(gk(x + i * 4, y + j * 4)) || []) if (Math.hypot(s.x - x, s.y - y) < d) return false; return true; }, RATE = [.5, .42, .3, .2], o = [0, 0, 0];
    for (const r of R) { if (r.kind || r.cls > 3 || r.len < 2.6) continue;
      if (!r.cls && r.len >= 3) { const a = T.along(r.p, r.L, r.len / 2, o), sd = hf(seed + 93, r.id, 2) < .5 ? -1 : 1, x = a[0] - Math.sin(a[2]) * .36 * sd, y = a[1] + Math.cos(a[2]) * .36 * sd; if (clear(x, y, 1.3) && T.dryAt(x, y)) stones.push({ x, y, r: r.id }); }
      if (hf(seed + 91, r.id, 1) >= RATE[r.cls]) continue; const a = T.along(r.p, r.L, r.len * (.3 + .4 * hf(seed + 92, r.id, 1)), o), sd = hf(seed + 93, r.id, 1) < .5 ? -1 : 1, off = .72 + .3 * hf(seed + 94, r.id, 1), x = a[0] - Math.sin(a[2]) * off * sd, y = a[1] + Math.cos(a[2]) * off * sd;
      if (!T.dryAt(x, y) || T.wetAt(x, y) > 30 || occ.has(key(x, y)) || !clear(x, y, 1.9) || marks.some(m => Math.hypot(m.x - x, m.y - y) < 3.4)) continue;
      const land = W.lands[T.landOf(x, y)], b = T.biomeName(x, y), list = b === 'marsh' ? ['stakes'] : b === 'snow' || b === 'highland' || b === 'peaks' ? ['cairn', 'cairn', 'stones'] : (land && BY_KIND[land.kind]) || ['cross'];
      // not the same thing twice within sight of one another, where the land has more than one
      let kind = list[Math.floor(hf(seed + 95, r.id, 1) * list.length)]; const seen = marks.filter(m => Math.hypot(m.x - x, m.y - y) < 10).map(m => m.kind), other = list.filter(k => !seen.includes(k)); if (seen.includes(kind) && other.length) kind = other[Math.floor(hf(seed + 96, r.id, 1) * other.length)];
      marks.push({ x, y, r: r.id, kind }); } }
  // the ground a way runs through, in words: what most of it crosses
  const ground = k => { const w = ways[k]; if (w.ground === undefined) { w.ground = ''; if (T.biomeName) { const n = {}, m = Math.max(4, Math.round(w.len * 2)), o = [0, 0, 0]; for (let i = 0; i <= m; i++) { T.along(w.p, w.L, w.len * i / m, o); const b = T.biomeName(o[0], o[1]); n[b] = (n[b] || 0) + 1; }
        const top = Object.keys(n).sort((a, b) => n[b] - n[a]), a = top[0], b = top[1]; w.ground = !GROUND[a] ? '' : n[a] >= (m + 1) * .7 || !b || !GROUND[b] || n[b] < (m + 1) * .3 ? GROUND[a] : GROUND[a] + ' and ' + GROUND[b].replace(/^(through|over) /, ''); } } return w.ground; };
  return { roads: R, ways, nodes, named, marks, stones, ground }; }

// ============ the hand that draws them ============
// env: { W, P, N, ctx, K() → what is known of every site, at() → where the player stands, SX, SY, dpr() }
function mount(env) { const W = env.W, P = env.P, N = env.N, R = N.roads, ctx = env.ctx, along = env.along, SX = env.SX, SY = env.SY;
  const lev = new Uint8Array(R.length), now = new Uint8Array(R.length); let lists = [], nowList = [], stubs = [], relics = [];
  // a relic lies in open country: it is known when a site near it is
  const near = R.map(r => { if (r.cls !== 4) return null; const out = [], p = r.p, mx = (p[0] + p[p.length - 2]) / 2, my = (p[1] + p[p.length - 1]) / 2, reach = r.len / 2 + 4.5; for (const s of W.sites) if (Math.hypot(s.x - mx, s.y - my) < reach) out.push(s.id); return out; });

  // what is known of the roads: a stretch is known when a way over it joins two sites the player knows of; it is bright when it leads on from where they stand
  function learn() { const K = env.K(), at = env.at(); lev.fill(0); now.fill(0); stubs = []; relics = [];
    for (const e of W.edges) { const ka = K[e.a], kb = K[e.b]; if (!ka || !kb) continue; const l = ka === 4 && kb === 4 ? 2 : 1, here = e.a === at || e.b === at; for (const s of N.ways[e.id].segs) { const i = Math.abs(s) - 1; if (lev[i] < l) lev[i] = l; if (here) now[i] = 1; } }
    // a way of which one end is known fades into the dark from where it leaves the roads that are known
    for (const e of W.edges) { const ka = K[e.a], kb = K[e.b]; if (!ka === !kb) continue; const w = N.ways[e.id], fromA = !!ka; let d = 0, open = false; for (let i = 0; i < w.segs.length; i++) { const r = R[Math.abs(w.segs[fromA ? i : w.segs.length - 1 - i]) - 1]; if (lev[r.id]) d += r.len; else { open = true; break; } } if (open) stubs.push({ w, fromA, d }); }
    lists = []; nowList = []; for (let c = 3; c >= 0; c--) for (const l of [1, 2]) for (const snow of [false, true]) { const list = R.filter(r => r.cls === c && lev[r.id] === l && !now[r.id] && r.snow === snow); if (list.length) lists.push({ cls: c, lev: l, snow, list }); } for (let c = 3; c >= 0; c--) { const list = R.filter(r => r.cls === c && now[r.id]); if (list.length) nowList.push({ cls: c, lev: 3, list }); }
    for (const r of R) if (r.cls === 4 && near[r.id].some(id => K[id])) relics.push(r); }

  const trace = (g, r) => { const p = r.p; g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); };
  // [width, dashes, colour, how strong] of a class of road at a distance: near (the neighbourhood and the land), mid (the realm), far (the continent)
  const BRONZE = '#9c7a44', PALE = '#efdcae', LINE = '#e2cc98', WATER = '#a9bfdc', BRIGHT = '#f6e2ae', INK = '#f3cf8c';   // INK: a track or a path over snow, warmer and stronger than elsewhere
  const STYLE = { near: [[3.9, null, BRONZE, 1], [1.9, null, LINE, .92], [1.5, [6, 4.6], LINE, .86], [1.6, [.01, 4.4], LINE, .84]], mid: [[2.5, null, BRONZE, 1], [1.3, null, LINE, .82], [1, [4.2, 3.4], LINE, .6], [1, [.01, 3.2], LINE, .5]], far: [[1.5, null, LINE, .95], [.95, null, LINE, .6], [.6, null, LINE, .36], [.5, null, LINE, .24]] };
  // Called with the world's transform set: one cell is z dots.
  function roads(z, nearK, inView) { const u = 1 / z, pps = z * P.stride, wf = clamp(Math.pow(pps / 165, .4), .42, 1), far = pps < 30, mid = pps < 60 && !far, band = far ? 'far' : mid ? 'mid' : 'near', k = far || mid ? 1 : wf; ctx.lineJoin = ctx.lineCap = 'round';
    // the relics of the old roads: two faint lines, broken
    if (!far) { ctx.strokeStyle = 'rgba(196,184,156,.5)'; ctx.lineWidth = (mid ? .8 : 1) * u; ctx.lineCap = 'butt'; ctx.setLineDash([5 * u * k, 3.2 * u * k, 1.4 * u * k, 3.2 * u * k]); ctx.beginPath(); for (const r of relics) { if (!inView(r.box, 1)) continue; const p = r.p, n = p.length, dx = p[n - 2] - p[0], dy = p[n - 1] - p[1], d = Math.hypot(dx, dy) || 1, ox = -dy / d * (mid ? 1.1 : 1.7) * u * k, oy = dx / d * (mid ? 1.1 : 1.7) * u * k;
        for (const s of [-1, 1]) { ctx.moveTo(p[0] + ox * s, p[1] + oy * s); for (let i = 2; i < n; i += 2) ctx.lineTo(p[i] + ox * s, p[i + 1] + oy * s); } } ctx.stroke(); ctx.lineCap = 'round'; ctx.setLineDash([]); }
    if (!far) for (const s of stubs) { const w = s.w; if (!inView(w.box, 1)) continue; const len = Math.min((w.len - s.d) * .42, P.stride * .5), d0 = s.fromA ? s.d : w.len - s.d, sg = s.fromA ? 1 : -1, a = along(w.p, w.L, d0, [0, 0, 0]), b = along(w.p, w.L, d0 + sg * len, [0, 0, 0]), gr = ctx.createLinearGradient(a[0], a[1], b[0], b[1]);
        gr.addColorStop(0, 'rgba(201,164,103,.42)'); gr.addColorStop(1, 'rgba(201,164,103,0)'); ctx.strokeStyle = gr; ctx.lineWidth = 1.4 * u * wf; ctx.setLineDash([.01, 4.4 * u * wf]); ctx.beginPath(); for (let i = 0; i <= 6; i++) { const q = along(w.p, w.L, d0 + sg * len * i / 6, [0, 0, 0]); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.stroke(); } ctx.setLineDash([]);
    for (const g of lists.concat(nowList)) { const lit = g.lev === 3, ink = g.snow && !lit, st = STYLE[band][g.cls], a = lit ? 1 : ink ? (far ? .6 : mid ? .86 : 1) * (g.lev === 2 ? 1 : .88) : st[3] * (g.lev === 2 ? 1 : .74), wd = st[0] * k * (lit ? (g.cls ? 1.45 : 1.2) : ink ? (far ? 1.3 : 1.28) : 1);
      for (const ferry of [false, true]) { ctx.beginPath(); let any = false; for (const r of g.list) if ((r.kind === 'ferry') === ferry && inView(r.box, 1)) { trace(ctx, r); any = true; } if (!any) continue;
        const dash = ferry ? (far ? null : [.01, (mid ? 4.4 : 6.6) * k]) : st[1], dashed = d => ctx.setLineDash(d ? d.map(v => v * u * (lit ? 1.15 : 1)) : []);
        // the dark under the line, so that it stands off the ground
        if (!far || lit) { dashed(lit ? null : dash); ctx.globalAlpha = 1; ctx.strokeStyle = lit ? 'rgba(7,9,12,.72)' : ink ? 'rgba(12,10,8,.7)' : mid ? 'rgba(7,9,12,.4)' : dash ? 'rgba(7,9,12,.62)' : 'rgba(7,9,12,.5)'; ctx.lineWidth = (wd + (lit ? 3.4 : mid ? 1.6 : ink ? 1.9 : dash ? 1.9 : 2.4)) * u; if (!dash || !mid || ink) ctx.stroke(); }
        ctx.globalAlpha = a; dashed(dash); if (lit) { ctx.shadowColor = 'rgba(243,219,164,.55)'; ctx.shadowBlur = 7 * env.dpr(); }
        ctx.strokeStyle = ferry ? (lit ? '#d5e3f5' : WATER) : lit ? BRIGHT : ink ? INK : st[2]; ctx.lineWidth = (ferry ? Math.min(wd, 1.9 * k * (lit ? 1.3 : 1)) : wd) * u; ctx.stroke(); ctx.shadowBlur = 0;
        // the pale bed of a great road, between its two lines
        if (!g.cls && !far && !ferry) { ctx.strokeStyle = lit ? '#fff6dc' : PALE; ctx.lineWidth = wd * (mid ? .46 : .5) * u; ctx.stroke(); } } }
    ctx.globalAlpha = 1; ctx.setLineDash([]); }

  // the mark of a bridge (two bars along the way), of a ford (two bars across it), of a pass (a chevron), of a ferry (a boat). In dots of the screen.
  function marks(z, nearK, inView) { if (z * P.stride < 60) return; const s0 = clamp(nearK, .6, 1); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const r of R) { if (!r.mark || !lev[r.id] || r.cls > 3 || !inView(r.box, 1)) continue; const x = SX(r.mark[0]), y = SY(r.mark[1]), s = s0 * (r.cls === 0 ? 1.25 : 1), lit = now[r.id]; ctx.save(); ctx.translate(x, y);
      for (const pass of [0, 1]) { ctx.strokeStyle = pass ? (r.kind === 'ferry' ? (lit ? '#e4eefa' : WATER) : lev[r.id] === 1 && !lit ? '#c9a467' : '#f3dba4') : 'rgba(7,9,12,.8)'; ctx.lineWidth = (pass ? 1.6 : 4.2) * s; ctx.beginPath();
        if (r.kind === 'pass') { ctx.moveTo(-5.5 * s, 1.5 * s - 7 * s); ctx.lineTo(0, -4.5 * s - 7 * s); ctx.lineTo(5.5 * s, 1.5 * s - 7 * s); }
        else if (r.kind === 'ferry') { ctx.moveTo(-6.5 * s, -8 * s); ctx.quadraticCurveTo(0, -2.5 * s, 6.5 * s, -8 * s); ctx.closePath(); ctx.moveTo(0, -8 * s); ctx.lineTo(0, -15 * s); ctx.lineTo(4.4 * s, -10.4 * s); ctx.lineTo(0, -10.4 * s); }
        else { ctx.rotate(pass ? 0 : r.mark[2]); if (r.kind === 'bridge') for (const k of [-1, 1]) { ctx.moveTo(-7.5 * s, k * 5.6 * s); ctx.lineTo(-5 * s, k * 3.4 * s); ctx.lineTo(5 * s, k * 3.4 * s); ctx.lineTo(7.5 * s, k * 5.6 * s); } else for (const k of [-1, 1]) { ctx.moveTo(k * 2.4 * s, -4.6 * s); ctx.lineTo(k * 2.4 * s, 4.6 * s); } } ctx.stroke(); } ctx.restore(); } }

  // ---- what is lettered and drawn beside the roads ----
  // Whatever this file letters in a frame keeps clear of the signs and names of the sites (ob.boxes), of the names the painter lettered (ob.discs), of the names of
  // rivers and lakes that lie in the ground, and of what it has lettered itself (own).
  const own = [], o3 = [0, 0, 0]; let obs = { boxes: [], discs: [] };
  // What is in the way lies in a grid over the view, so that a letter is held only against what is near it: a box is [left, top, right, bottom, lettering], a disc [x, y, r]
  const CELL = 80, cells = []; let gw = 1, gh = 1; const gx = x => clamp(Math.floor(x / CELL) + 1, 0, gw - 1), gy = y => clamp(Math.floor(y / CELL) + 1, 0, gh - 1);
  const lay = (it, x0, y0, x1, y1) => { const i0 = gx(x0), i1 = gx(x1), j1 = gy(y1); for (let j = gy(y0); j <= j1; j++) for (let i = i0; i <= i1; i++) cells[j * gw + i].push(it); };
  const mine = (x, y, r) => { const q = [x, y, r]; own.push(q); lay(q, x - r, y - r, x + r, y + r); };
  const hit = (x, y, r) => { const i0 = gx(x - r), i1 = gx(x + r), j1 = gy(y + r); for (let j = gy(y - r); j <= j1; j++) for (let i = i0; i <= i1; i++) { const L = cells[j * gw + i]; for (let k = 0; k < L.length; k++) { const b = L[k];
        if (b.length === 3 ? Math.hypot(b[0] - x, b[1] - y) < b[2] + r : x > b[0] - r && x < b[2] + r && y > b[1] - r && y < b[3] + r) return true; } } return false; };
  // Called first in a frame, with what is in the way: ob = { boxes: [[left, top, right, bottom]] in dots of the screen, discs: [[x, y, r]] }
  function begin(z, inView, ob) { obs = ob || { boxes: [], discs: [] }; own.length = 0; { const [vw, vh] = env.view(); gw = Math.ceil(vw / CELL) + 2; gh = Math.ceil(vh / CELL) + 2; while (cells.length < gw * gh) cells.push([]); for (let i = 0; i < gw * gh; i++) cells[i].length = 0; for (const b of obs.boxes) lay(b, b[0], b[1], b[2], b[3]); for (const d of obs.discs) lay(d, d[0] - d[2], d[1] - d[2], d[0] + d[2], d[1] + d[2]); }
    const css = z * P.U; if (css < 26 || !P.named) return; const rf = clamp(css * .17, 9.5, 12.5);
    for (const r of P.named.values()) { if (!inView(r.box, 2)) continue; const tot = r.L[r.L.length - 1], tw = r.name.length * rf * .56 / z; if (tw > tot * .9) continue; for (let i = 0; i <= 6; i++) { const a = along(r.p, r.L, tot / 2 + (i / 6 - .5) * tw, o3); if (!env.seen || env.seen(a[0], a[1])) mine(SX(a[0]), SY(a[1]), rf * 1.7); } }   // (the name of a river in the dark is not there to be kept clear of)
    for (const l of P.lakes || []) if (l.name && inView(l.box, 3) && (!env.seen || env.seen(l.x, l.box[3]))) { const tw = l.name.length * rf * .5; for (let i = -2; i <= 2; i++) mine(SX(l.x) + i * tw / 4, SY(l.box[3]) + rf * .9, rf); } }

  // realm mode: every realm washed in its colour and the borders between them firm. Drawn over the ground, under everything else.
  const TINT = env.tint || [], tintOf = Rm => TINT[Rm.tint & 7] || [150, 150, 150], bright = (t, k) => `rgb(${t.map(v => Math.round(v + (255 - v) * k)).join(',')})`; let realmOn = false;
  function under(z, zd, ox, oy) { if (!realmOn || !P.realmShape) return; ctx.setTransform(zd, 0, 0, zd, ox, oy); for (const Rm of W.realms) { ctx.fillStyle = `rgba(${tintOf(Rm).join(',')},.27)`; ctx.fill(P.realmShape(Rm.id), 'evenodd'); }
    ctx.lineJoin = 'round'; ctx.setLineDash([]); ctx.strokeStyle = 'rgba(7,9,12,.75)'; ctx.lineWidth = 4.8 / z; ctx.stroke(P.realmPath); ctx.strokeStyle = 'rgba(246,230,188,.95)'; ctx.lineWidth = 1.8 / z; ctx.stroke(P.realmPath); }
  // the names of the realms and of those who rule them, large: in place of the names of the lands
  function realmNames(z) { const d = env.dpr(), [vw, vh] = env.view(); ctx.setTransform(d, 0, 0, d, 0, 0);
    // the list of the realms stands over the right of the map: no name is lettered under it
    const m0 = map.getBoundingClientRect(), k0 = key.hidden ? null : key.getBoundingClientRect(), kl = k0 ? k0.left - m0.left - 14 : vw, kb = k0 ? k0.bottom - m0.top + 16 : 0, cv = env.cover && env.cover();   // nor under what the page lays over the top of the map
    // nor on the player, the flag, and the sites the player can go to
    const s0 = W.sites[env.at()], Kn = env.K(), must = [[SX(s0.x), SY(s0.y), 24], [SX(s0.x) + 9, SY(s0.y) - 30, 24]]; for (const k of s0.edges) { const e = W.edges[k], t = W.sites[e.a === s0.id ? e.b : e.a]; if (Kn[t.id]) must.push([SX(t.x), SY(t.y), 20]); }
    const moving = scaleZ > 0 && Math.abs(z - scaleZ) > 1e-6;   // between two levels of zoom the names keep their places and grow or shrink with the map
    for (const Nm of P.realmNames.slice().sort((a, b) => b.size - a.size)) { const Rm = W.realms[Nm.id], n = Nm.text.length, x0 = SX(Nm.x), y0 = SY(Nm.y), wide = .74 * n + .34 * (n - 1), fs0 = clamp(Nm.ext * z * .085, 16.5, 33); let put = null, least = 1e9;
      const size = (sc, k) => { const fs = Math.max(13.5, fs0 * sc) * (k || 1), rs = clamp(fs * .62, 11.5, 18); return { fs, track: fs * .34, tw: fs * wide, rs, line: fs * 1.02 + rs * .3 }; };
      // a name at one place, in one size: null where it has no room or lies on other lettering, else what it costs there (a sign covered costs; a dot far out less)
      const at = (cx, cy, ang, sc, c) => { const S = size(sc), { fs, tw, rs, line } = S, R = tw / 2 + fs * 2, ex = Math.abs(Math.cos(ang)) * tw / 2 + 18, ey = Math.abs(Math.sin(ang)) * tw / 2 + fs;
        if (cx - ex <= 0 || cx + ex >= vw || cy - ey <= 44 || cy + ey + line >= vh - 56 || (cx + ex > kl && cy - ey < kb) || (cv && cx - ex < cv[0] + 8 && cy - ey < cv[1] + 8)) return null;
        const ds = [], m = Math.max(2, Math.ceil(tw / fs)); for (let i = 0; i <= m; i++) { const t = (i / m - .5) * tw; ds.push([cx + Math.cos(ang) * t, cy + Math.sin(ang) * t, fs * .72], [cx + Math.cos(ang) * t * .5 - Math.sin(ang) * line, cy + Math.sin(ang) * t * .5 + Math.cos(ang) * line, rs * .8]); }
        // (it is held only against what lies within its own reach)
        const near = l => l.filter(q => Math.hypot(q[0] - cx, q[1] - cy) < R + q[2]), B = obs.boxes.filter(b => b[0] < cx + R && b[2] > cx - R && b[1] < cy + R && b[3] > cy - R), D = near(obs.discs).concat(near(own), near(must));
        for (const q of ds) { for (const o of D) if (Math.hypot(q[0] - o[0], q[1] - o[1]) < q[2] + o[2]) return null; for (const b of B) if (q[0] > b[0] - q[2] && q[0] < b[2] + q[2] && q[1] > b[1] - q[2] && q[1] < b[3] + q[2]) { if (b[4]) return null; const w = b[2] - b[0]; c += w > 15 ? 3 : w / 22; } }
        return Object.assign(S, { cx, cy, ds, ang, sc, c }); };
      // The place found is kept while the map is moved under it, as long as it still has room there: a name does not swim
      const was = kept.get(Nm.id);
      if (was && moving) { const S = size(was.sc, z / was.z * (clamp(Nm.ext * was.z * .085, 16.5, 33) / fs0)); put = Object.assign(S, { cx: SX(was.wx), cy: SY(was.wy), ds: [], ang: was.ang }); }
      else if (was && was.z === z && was.vw === vw && was.vh === vh) put = at(SX(was.wx), SY(was.wy), was.ang, was.sc, 0);
      // Else: where the whole of a name has room it stands across its realm; or smaller; or moved along its own line clear of the list; or level in the part of the realm
      // that is in sight. Of all of these the one that costs least: a sign covered, then a smaller hand, then a place further from the middle of the realm
      if (!put) { for (const sc of [1, .86, .74, .62]) { const { fs, tw } = size(sc); if (least < 1 || tw > vw - 60) continue;
          const on = (x, y, a) => { let c = 0; for (const t of [-.4, -.2, 0, .2, .4]) if (env.realmAt(env.cam.x + (x + Math.cos(a) * t * tw - vw / 2) / z, env.cam.y + (y + Math.sin(a) * t * tw - vh / 2) / z) === Nm.id) c++; return c; }, need = Math.min(4, on(x0, y0, Nm.ang));   // and as much of it on its own ground as where it would stand by itself
          const tries = [[x0, y0, Nm.ang]]; { const ex = Math.abs(Math.cos(Nm.ang)) * tw / 2 + 18; if (x0 + ex > kl && y0 - fs < kb + 40) { const xs = kl - ex - 6; tries.push([xs, y0 - (x0 - xs) * Math.tan(Nm.ang), Nm.ang]); } } { const right = y0 - fs < kb ? kl : vw, x = clamp(x0, tw / 2 + 24, Math.max(tw / 2 + 24, right - tw / 2 - 24)), y = clamp(y0, 76, vh - 100), wy = env.cam.y + (y - vh / 2) / z; if ((x !== x0 || y !== y0) && [-.32, 0, .32].every(k => env.realmAt(env.cam.x + (x + k * tw - vw / 2) / z, wy) === Nm.id)) tries.push([x, y, 0]); }
          for (let ti = 0; ti < tries.length; ti++) { const [x, y, ang] = tries[ti];
            for (const k of [0, .5, -.5, 1, -1, 1.5, -1.5, 2, -2, 3, -3]) for (const j of [0, 1, -1]) { const off = k * (fs * 1.2 + 18), al = j * fs * 1.7, cx = x - Math.sin(ang) * off + Math.cos(ang) * al, cy = y + Math.cos(ang) * off + Math.sin(ang) * al, c = Math.abs(k) * .4 + Math.abs(j) * .2 + ti * .5 + (1 - sc) * 8; if (c >= least || on(cx, cy, ang) < need) continue;
              const p = at(cx, cy, ang, sc, c); if (p && p.c < least) { least = p.c; put = p; } } } }
        if (put) kept.set(Nm.id, { wx: env.cam.x + (put.cx - vw / 2) / z, wy: env.cam.y + (put.cy - vh / 2) / z, ang: put.ang, sc: put.sc, z, vw, vh }); else kept.delete(Nm.id); }
      if (!put) continue; for (const q of put.ds) mine(q[0], q[1], q[2]); env.letter(Nm.text, put.cx, put.cy, put.ang, put.fs, put.track, 'rgba(250,238,206,.96)', 'rgba(9,11,14,.78)', 0);
      if (Rm.ruler) { ctx.save(); ctx.translate(put.cx, put.cy); ctx.rotate(put.ang); ctx.font = `italic 500 ${put.rs.toFixed(1)}px Spectral, Georgia, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(9,11,14,.82)'; ctx.lineWidth = 3.4; ctx.strokeText(Rm.ruler, 0, put.line); ctx.fillStyle = 'rgba(238,222,182,.96)'; ctx.fillText(Rm.ruler, 0, put.line); ctx.restore(); } } }

  // the things by the roads, the milestones, and the names of the great roads. In dots of the screen.
  function beside(z, nearK, inView) { const d = env.dpr(), pps = z * P.stride, [vw, vh] = env.view(); ctx.setTransform(d, 0, 0, d, 0, 0); ctx.lineJoin = ctx.lineCap = 'round'; ctx.setLineDash([]);
    if (pps >= 60) { const s = clamp(nearK * 1.42, .84, 1.42), draw = (list, name, k) => { for (const pass of [0, 1]) for (const lv of [1, 2]) { ctx.beginPath(); let any = false; for (const m of list) { if ((lev[m.r] === 2 || now[m.r] ? 2 : lev[m.r]) !== lv) continue; const x = SX(m.x), y = SY(m.y); if (x < -20 || x > vw + 20 || y < -6 || y > vh + 24) continue; ctx.save(); ctx.translate(x, y); MARK[name || m.kind](ctx, s * k); ctx.restore(); any = true; if (pass) mine(x, y - 4 * s, 8 * s); }   // the names of roads keep clear of them
            if (!any) continue; ctx.strokeStyle = pass ? (lv === 2 ? 'rgba(232,214,172,.92)' : 'rgba(214,196,156,.7)') : 'rgba(7,9,12,.62)'; ctx.lineWidth = pass ? 1.15 : 3.3; ctx.stroke(); } };
      draw(N.marks, null, 1); if (pps >= 100) draw(N.stones, 'stone', 1); }
    names(z, pps, inView, vw, vh); }
  // The name of a great road is lettered along it, beside the line, wherever a run of it is known, nearly straight, and free of other lettering
  function names(z, pps, inView, vw, vh) { if (pps < 40 || !N.named.length) return; const fs = pps >= 120 ? 13.5 : pps >= 60 ? 12 : 10.5, gap = fs * .045, over = 13.2 * clamp(Math.pow(pps / 165, .55), .42, 1.15) + 3, a = [0, 0, 0], b = [0, 0, 0], m3 = [0, 0, 0]; ctx.font = `italic 500 ${fs}px Spectral, Georgia, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const c of N.named) { if (!inView(c.box, 1)) continue; if (!c.ws || c.wsFor !== fs) { c.chars = [...c.name]; c.ws = c.chars.map(ch => ctx.measureText(ch).width + gap); c.wsFor = fs; } const chars = c.chars, ws = c.ws, tw = ws.reduce((p, q) => p + q, 0); if (c.len * z < tw * 1.25) continue;
      // the runs of it that the player knows: each is lettered by itself, so that a road of which little is known has its name there too
      const runs = []; { let acc = 0, s = -1; for (let i = 0; i < c.parts.length; i += 2) { const kn = lev[c.parts[i]] > 0; if (kn && s < 0) s = acc; if (!kn && s >= 0) { runs.push(s, acc); s = -1; } acc += c.parts[i + 1]; } if (s >= 0) runs.push(s, acc); }
      for (let r = 0; r < runs.length; r += 2) { const r0 = runs[r] * z, len = (runs[r + 1] - runs[r]) * z, n = Math.max(1, Math.floor(len / Math.max(tw * 3.2, 460))); if (len < tw * 1.25) continue;
      for (let k = 0; k < n; k++) { const mid = r0 + len * (k + .5) / n; let done = false;
        for (const sh of [0, .35, -.35, .7, -.7, 1.2, -1.2, 1.8, -1.8, 2.5, -2.5]) { if (done) break; const d0 = mid + sh * tw - tw / 2, d1 = d0 + tw; if (d0 < r0 + 5 || d1 > r0 + len - 5) continue; along(c.p, c.L, d0 / z, a); along(c.p, c.L, d1 / z, b); const ax = SX(a[0]), ay = SY(a[1]), bx = SX(b[0]), by = SY(b[1]);
          if (Math.max(ax, bx) < 0 || Math.min(ax, bx) > vw || Math.max(ay, by) < 0 || Math.min(ay, by) > vh || Math.hypot(bx - ax, by - ay) < tw * .93) continue; const flip = bx < ax;
          // The letters stand on one even bow through the two ends and the middle of this run, not on every small turn of the road (there they would close up and gape).
          // Where the road leaves that bow by more than a little, the run is not lettered
          along(c.p, c.L, (d0 + d1) / 2 / z, m3); const mx = SX(m3[0]), my = SY(m3[1]), ux = mx - (ax + bx) / 2, uy = my - (ay + by) / 2, qx = (ax + bx) / 2 + 2 * ux, qy = (ay + by) / 2 + 2 * uy; if (Math.hypot(ux, uy) > tw * .11) continue;
          const bow = (t, o) => { const u = 1 - t; o[0] = u * u * ax + 2 * u * t * qx + t * t * bx; o[1] = u * u * ay + 2 * u * t * qy + t * t * by; o[2] = Math.atan2(u * (qy - ay) + t * (by - qy), u * (qx - ax) + t * (bx - qx)); return o; };
          let fit = true; for (const t of [.25, .75]) { along(c.p, c.L, (d0 + t * tw) / z, a); bow(t, b); if (Math.hypot(SX(a[0]) - b[0], SY(a[1]) - b[1]) > fs * .5) fit = false; } if (!fit) continue;
          // on a bend it stands on the outer side, where the letters open
          bow(.5, m3); const s1 = (flip ? 1 : -1) * (-Math.sin(m3[2]) * ux + Math.cos(m3[2]) * uy) >= 0 ? 1 : -1, bent = Math.hypot(ux, uy) > fs * .3;
          // beside the line; where the signs of sites stand thick on the road, over them
          for (const [side, lift] of [[s1, 0], [-s1, 0], [s1, 1], [-s1, 1]]) { if (bent && side !== s1) continue; const at = [], up = (flip ? 1 : -1) * side * (fs * .92 + lift * over); let acc = 0, free = true;
            for (let i = 0; i < chars.length && free; i++) { bow((flip ? tw - acc - ws[i] / 2 : acc + ws[i] / 2) / tw, a); acc += ws[i]; const x = a[0] - Math.sin(a[2]) * up, y = a[1] + Math.cos(a[2]) * up; if (hit(x, y, fs * .6)) free = false; else at.push(x, y, a[2] + (flip ? Math.PI : 0)); }
            if (!free) continue; for (let i = 0; i < chars.length; i++) { const x = at[i * 3], y = at[i * 3 + 1]; mine(x, y, fs * .7); ctx.save(); ctx.translate(x, y); ctx.rotate(at[i * 3 + 2]); ctx.strokeStyle = 'rgba(9,11,14,.8)'; ctx.lineWidth = fs * .3; ctx.strokeText(chars[i], 0, 0); ctx.fillStyle = 'rgba(240,222,178,.96)'; ctx.fillText(chars[i], 0, 0); ctx.restore(); } done = true; break; } } } } } }

  // who holds which town, in realm mode: a pennon in the colour of the realm; over its capital a larger one, swallow-tailed
  const towns = W.sites.filter(s => s.kind === 'town');
  function holds(z, f) { if (!realmOn) return; const K = env.K(), d = env.dpr(), far = z * P.stride < 30, [vw, vh] = env.view(); ctx.setTransform(d, 0, 0, d, 0, 0); ctx.lineJoin = 'round'; ctx.lineCap = 'butt'; ctx.setLineDash([]);
    for (const s of towns) { if (K[s.id] < 2 || s.realm < 0 || !W.realms[s.realm]) continue; const x = SX(s.x), y = SY(s.y); if (x < -30 || x > vw + 30 || y < -10 || y > vh + 40) continue; const Rm = W.realms[s.realm], col = bright(tintOf(Rm), .3), top = Rm.capital === s.id;
      if (far) { const r = (s.sub === 'city' ? 3.6 : s.sub === 'village' ? 2.1 : 2.8) + (top ? 4.2 : 2.8); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.strokeStyle = 'rgba(7,9,12,.8)'; ctx.lineWidth = top ? 4.4 : 3.4; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = top ? 2.4 : 1.5; ctx.stroke(); continue; }
      const r = env.radius(s, f), px = Math.round(x + r * .74) + .5, py = y - r * .7, h = top ? 16 : 11.5, fw = top ? 13 : 9, fh = top ? 8.5 : 6;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py - h); ctx.strokeStyle = 'rgba(7,9,12,.85)'; ctx.lineWidth = 3.4; ctx.stroke(); ctx.strokeStyle = '#efe2c6'; ctx.lineWidth = 1.3; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(px + .6, py - h); ctx.lineTo(px + .6 + fw, py - h); if (top) ctx.lineTo(px + .6 + fw - 3.4, py - h + fh / 2); ctx.lineTo(px + .6 + fw, py - h + fh); ctx.lineTo(px + .6, py - h + fh); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = 'rgba(7,9,12,.9)'; ctx.lineWidth = 1; ctx.stroke(); } }

  // ---- what stands on the map beside the drawing: whose land this is, the crossing of a border, the realms by name, a day's journey, and what moves ----
  const map = env.map, mk = (cls, before) => { const e = document.createElement('div'); e.className = cls; before ? map.insertBefore(e, before) : map.appendChild(e); return e; };
  const life = mk('mv-life', map.querySelector('.mv-me')), where = mk('mv-where'), toast = mk('mv-enter'), key = mk('mv-realmkey'), scale = mk('mv-scale'); key.hidden = true; toast.setAttribute('role', 'status');
  // What moves is a few clouds' shadows, two flights of birds, and the smoke of the towns: all of it small pieces that the browser moves by itself (no drawing in a frame),
  // still while the page is hidden, and not there at all for who asked for less motion (ui/map-view.css)
  life.innerHTML = '<i class="mv-cloud c1"></i><i class="mv-cloud c2"></i><i class="mv-cloud c3"></i><svg class="mv-birds b1" viewBox="0 0 60 30"><path d="M4 12q4-5 7 0q3-5 7 0M26 5q4-5 7 0q3-5 7 0M22 22q3-4 6 0q3-4 6 0M44 16q3-4 6 0q3-4 6 0"/></svg><svg class="mv-birds b2" viewBox="0 0 60 30"><path d="M6 8q4-5 7 0q3-5 7 0M30 18q3-4 6 0q3-4 6 0M40 6q3-4 6 0q3-4 6 0"/></svg><div class="mv-smokes"></div>';
  if (env.life === false) life.hidden = true; const smokes = life.querySelector('.mv-smokes'), pool = []; let smokeN = 0, scaleZ = 0, lastAt = -1, lastRealm = null, timer = 0, seenW = 0, seenH = 0; const kept = new Map();   // kept: where the name of each realm stands in realm mode
  // Called in every frame: the smoke stands over the towns the player knows of, where the map shows them
  function alive(z, f, zLevel) { if (!life.hidden) { const K = env.K(), [vw, vh] = env.view(); let n = 0;
      if (z * P.stride >= 60) for (const s of towns) { if (K[s.id] < 2 || n >= 24) continue; const x = SX(s.x), y = SY(s.y); if (x < -20 || x > vw + 20 || y < 0 || y > vh + 40) continue; const r = env.radius(s, f); let e = pool[n]; if (!e) { e = pool[n] = document.createElement('i'); e.className = 'mv-smoke'; e.innerHTML = '<b></b><b></b><b></b>'; smokes.appendChild(e); } e.style.transform = `translate(${(x + r * .2).toFixed(1)}px,${(y - r - 1).toFixed(1)}px)`; if (e.hidden) e.hidden = false; n++; }
      for (let i = n; i < smokeN; i++) pool[i].hidden = true; smokeN = n; }
    // a day's journey, at this level of zoom
    { const v = env.view(); if (v[0] !== seenW || v[1] !== seenH) { seenW = v[0]; seenH = v[1]; place(); } }
    if (Math.abs(zLevel - scaleZ) > 1e-6) { scaleZ = zLevel; const g = DAY[0] * zLevel, half = g > 230; scale.innerHTML = `<b>A day’s journey</b><span><i style="width:${Math.round(half ? g / 2 : g)}px"></i>${half ? 'half a day ' : ''}on a great road</span><span><i style="width:${Math.round(DAY[3] * zLevel)}px"></i>on a path</span>`; } }
  // whose land the player stands in; and when they have crossed a border, that is said for a moment
  function stand() { const s = W.sites[env.at()], Rm = s.realm >= 0 ? W.realms[s.realm] : null, D = (env.describe && env.describe(s)) || {}, rows = (D.realmRows || []).filter(r => r[2] !== 'panel').map(r => `<em>${esc(r[0])} ${r[1]}</em>`).join('');
    where.innerHTML = Rm ? `<i style="background:${bright(tintOf(Rm), .14)}"></i><div><span class="t">You stand in</span><b>${esc(cap(D.realm || Rm.name))}</b><span>${esc(Rm.ruler || '')}${rows}</span></div>` : '<i class="none"></i><div><span class="t">You stand in</span><b>No lord’s land</b><span>No realm holds this ground.</span></div>';
    if (lastAt >= 0 && lastAt !== s.id && lastRealm !== s.realm) { toast.innerHTML = Rm ? `<span>You cross into</span><b>${esc(Rm.name)}</b><i>${esc(Rm.ruler || '')}</i>` : '<span>You cross into</span><b>land that no lord holds</b>'; toast.classList.remove('on'); void toast.offsetWidth; toast.classList.add('on'); clearTimeout(timer); timer = setTimeout(() => toast.classList.remove('on'), 4200); }
    lastAt = s.id; lastRealm = s.realm; kept.clear(); if (realmOn) realmKey(); place(); if (typeof requestAnimationFrame === 'function') requestAnimationFrame(place); }
  // Where the page lays something over the top of the map (env.cover: how far right and how far down it reaches), the sign of whose land this is
  // stands under it, and the list of the realms under that
  function place() { const c = env.cover && env.cover(), vw = env.view()[0], low = !!c && c[0] > vw - 92 - (where.offsetWidth || 300) - 12 && c[1] > 16; where.classList.toggle('low', low); where.style.top = low ? Math.round(c[1] + 10) + 'px' : '';
    key.style.top = low ? Math.round(c[1] + 20 + (where.offsetParent ? where.offsetHeight || 60 : -10)) + 'px' : ''; }   // (a page that says elsewhere whose land this is does not show the sign: then the list stands in its place)
  // the realms by name, in realm mode: colour, name, ruler, capital, and what the page says of each (your favour)
  function realmKey() { const K = env.K(), here = W.sites[env.at()].realm;
    key.innerHTML = '<div class="t-label">The realms</div>' + W.realms.map(Rm => { const c0 = W.sites[Rm.capital], c = c0 && c0.realm === Rm.id ? c0 : null, seen = (c && K[c.id] ? c : null) || W.sites.find(s => s.realm === Rm.id && K[s.id]), D = (seen && env.describe && env.describe(seen)) || {}, rows = (D.realmRows || []).filter(r => r[2] !== 'panel').map(r => ` · ${esc(r[0])} ${r[1]}`).join(''), force = (D.realmRows || []).find(r => r[2] === 'panel' && r[0] === 'Strength');   // THE REALMS: rows for the panel alone stay there, how strong a realm is has a line of its own, and a capital that another realm holds speaks for that one
      return `<div class="${Rm.id === here ? 'here' : ''}" title="${esc(cap(Rm.name))}: ${esc(Rm.ruler || '')}${c && c.name ? ', at ' + esc(c.name) : ''}"><i style="background:${bright(tintOf(Rm), .14)}"></i><b>${esc(cap(Rm.name))}</b><span>${esc(Rm.ruler || '')}${c && c.name ? ', at ' + esc(c.name) : ''}${rows}${Rm.id === here ? ' · you stand here' : ''}</span>${force ? `<span class="rl-key">${force[1]}</span>` : ''}</div>`; }).join('') + '<p>A pennon over a town has the colour of the realm that holds it. The larger one flies over the capital.</p>'; }
  function mode(on) { realmOn = !!on; key.hidden = !realmOn; kept.clear(); if (realmOn) realmKey(); place(); }
  // a way in words, for the panel: what kind of way, the name of the road if it has one, and the ground it crosses
  function say(e, base) { const w = N.ways[e.id]; let name = null, best = 0; for (const s of w.segs) { const r = R[Math.abs(s) - 1]; if (r.name && r.len > best) { best = r.len; name = r.name; } } const g = N.ground(e.id); return base + (name ? ' (' + name + ')' : '') + (g ? ', ' + g : ''); }
  function destroy() { clearTimeout(timer); }

  return { learn() { learn(); stand(); }, roads, marks, begin, under, realmNames, beside, holds, alive, mode, say, destroy, known: i => lev[i], lit: i => now[i], get realms() { return realmOn; } }; }

const api = { prepare, mount, classOf, DAY };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MapRoads = api;
})(typeof self !== 'undefined' ? self : this);
