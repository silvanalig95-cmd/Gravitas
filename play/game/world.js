// Gravitas — the land. An endless map of places, made from a seed. Pure geography: no page, no run, nothing kept.
// The land is a grid of cells. A cell is sea, peaks, or land. Every land cell is a place; a road joins most neighbours.
// Sea and peaks cannot be crossed, except where a strait or a pass is narrow: there a crossing stands (a ferry, an ice road, a mine, a garrison).
// So the roads out of a place are its neighbours on the land: sometimes one, sometimes five. Everything about a cell follows from the seed
// and its position, so the map never has to be saved: a run keeps the seed and where it has been.
(function (root) { 'use strict';
let KINDS = {};                                     // the kinds of place, from the data: { id: { name, family, depth, danger, names } }
const cache = new Map();
function use(places) { KINDS = places || {}; cache.clear(); return api; }

// ---- numbers from a position ----
function h32(s, x, y) { let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1013904223)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); n ^= n >>> 16; n = Math.imul(n, 2246822519); n ^= n >>> 15; return n >>> 0; }
const h = (s, x, y) => h32(s, x, y) / 4294967296, smooth = t => t * t * (3 - 2 * t);
function noise(s, x, y, scale) { const fx = x / scale, fy = y / scale, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = smooth(fx - x0), ty = smooth(fy - y0);
  const a = h(s, x0, y0), b = h(s, x0 + 1, y0), c = h(s, x0, y0 + 1), d = h(s, x0 + 1, y0 + 1); return (a + (b - a) * tx) * (1 - ty) + (c + (d - c) * tx) * ty; }

// ---- the ground ----
const SEA = .385, PEAKS = .66, COLD = .6;           // about a quarter of the map is sea or ice and an eighth is peaks: world.test.js keeps watch
const height = (W, x, y) => .58 * noise(W.seed + 11, x, y, 5.5) + .3 * noise(W.seed + 23, x, y, 2.6) + .12 * h(W.seed + 37, x, y);
const isCold = (W, x, y) => noise(W.seed + 51, x, y, 9) > COLD;
const NEAR = [[1, 0], [0, 1], [-1, 0], [0, -1]], DIAG = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
// what the ground of a cell is, for any cell: sea, ice (frozen sea), shore, low, heath, hills, peaks
function ground(W, x, y) { const key = W.seed + '|g|' + x + '|' + y; let g = cache.get(key); if (g) return g; const e = height(W, x, y), cold = isCold(W, x, y);
  let t = e < SEA ? (cold ? 'ice' : 'sea') : e > PEAKS ? 'peaks' : e < .5 ? 'low' : e < .57 ? 'heath' : 'hills';
  if (t === 'low' || t === 'heath') for (const [dx, dy] of NEAR) if (height(W, x + dx, y + dy) < SEA) { t = 'shore'; break; }
  g = { t, cold, e, solid: t !== 'sea' && t !== 'ice' && t !== 'peaks' }; cache.set(key, g); return g; }

// ---- which kind of place fits which ground. A kind the table does not know is placed by its family. ----
const HOME = { 'market-town': { shore: 2.2, low: 1.8 }, 'pilgrim-road': { low: 3, heath: 1, hills: .6 }, 'old-road': { low: 2, heath: 2, shore: 1.5, hills: 1 }, 'standing-stones': { heath: 2.6, hills: 1.2 }, heath: { heath: 4, low: .8, shore: .6 },
  ferry: { strait: 1 }, garrison: { low: .8, hills: 1.1, pass: 1, shore: .5 }, 'fallen-hall': { hills: 2, heath: 1.2 }, battlefield: { low: 2, heath: 1.6, shore: .8 }, mine: { hills: 2.4, pass: 2 }, 'ice-road': { frozen: 1 }, catacomb: { low: .9, hills: 1 } };
const FAMILY = { town: { shore: 3, low: 3 }, holy: { low: 3, heath: 1 }, ruin: { low: 1.5, heath: 1.5, hills: 1.5 }, uncanny: { heath: 2, hills: 1 }, wild: { heath: 3, low: 1 }, water: { strait: 1 }, hold: { low: 1, hills: 1.5, pass: 1 }, war: { low: 1.5, heath: 1.5 }, under: { hills: 2, pass: 1 } };
const BANDS = ['early', 'mid', 'late'], ring = (W, x, y) => Math.max(Math.abs(x - W.start.x), Math.abs(y - W.start.y)), bandAt = r => r <= 2 ? 0 : r <= 5 ? 1 : 2;
// how well a kind fits a distance from the start: the hard places lie further out
function far(kind, r) { const d = BANDS.indexOf(kind.depth); if (d < 0) return 1; const b = bandAt(r); return d === b ? 1.6 : d < b ? .7 : d === b + 1 && r >= 2 ? .3 : 0; }
function weights(W, x, y, spot) { const r = ring(W, x, y), out = []; for (const id of Object.keys(KINDS)) { const K = KINDS[id]; if (K.closed) continue; const w = ((HOME[id] || FAMILY[K.family] || {})[spot] || 0) * far(K, r); if (w > 0) out.push([id, w]); } return out; }
function choose(list, u) { let t = 0; for (const x of list) t += x[1]; let at = u * t; for (const x of list) { at -= x[1]; if (at < 0) return x[0]; } return list.length ? list[list.length - 1][0] : null; }
// A strait or a pass: a cell of sea or peaks with solid land on two opposite sides. Not every one is crossed.
function crossing(W, x, y, g) { const a = ground(W, x - 1, y).solid && ground(W, x + 1, y).solid, b = ground(W, x, y - 1).solid && ground(W, x, y + 1).solid; if (!a && !b) return null;
  if (h(W.seed + 67, x, y) > (g.t === 'peaks' ? .55 : .7)) return null; return a && b ? (h(W.seed + 71, x, y) < .5 ? 'h' : 'v') : a ? 'h' : 'v'; }
const spotOf = (g, cross) => cross ? (g.t === 'peaks' ? 'pass' : g.t === 'ice' ? 'frozen' : 'strait') : g.t;
function firstKind(W, x, y) { const g = ground(W, x, y), cross = g.solid ? null : crossing(W, x, y, g); if (!g.solid && !cross) return null; const list = weights(W, x, y, spotOf(g, cross));
  if (!list.length) return g.solid ? { list: [], kind: null, cross } : null; return { list, kind: choose(list, h(W.seed + 83, x, y)), cross }; }

// ---- a place on the map ----
function at(W, x, y) { const key = W.seed + '|' + W.start.x + '|' + W.start.y + '|n|' + x + '|' + y; if (cache.has(key)) return cache.get(key); let node = null;
  if (x === W.start.x && y === W.start.y) node = { id: x + ',' + y, x, y, kind: null, start: true, name: 'Where you set out', ground: ground(W, x, y).t, cold: ground(W, x, y).cold, danger: 0, prize: 0, ring: 0, cross: null, seed: h32(W.seed + 97, x, y) };
  else { const f = firstKind(W, x, y); if (f) { let kind = f.kind;
      // two neighbours of one kind are dull: where the west or the south neighbour would be the same, this one takes its second choice
      if (kind && f.list.length > 1) { const w = firstKind(W, x - 1, y), s = firstKind(W, x, y - 1); if ((w && w.kind === kind) || (s && s.kind === kind)) kind = choose(f.list.filter(k => k[0] !== kind), h(W.seed + 89, x, y)); }
      if (!kind) kind = KINDS['old-road'] ? 'old-road' : Object.keys(KINDS)[0];
      const K = KINDS[kind] || {}, g = ground(W, x, y), r = ring(W, x, y), u = h(W.seed + 101, x, y), names = K.names || [K.name || kind];
      let danger = (K.danger || 2) + (u < Math.min(.4, .16 + r * .02) ? 1 : u > .86 ? -1 : 0); danger = Math.max(1, Math.min(3, danger)); if (r <= 1) danger = Math.min(2, danger);
      const prize = Math.max(0, Math.min(4, danger - 1 + (h(W.seed + 103, x, y) < .18 ? 1 : 0) + (r >= 7 ? 1 : 0)));
      node = { id: x + ',' + y, x, y, kind, name: names[((((x + 3 * y + (h32(W.seed + 107, 0, 0) % 997)) % names.length) + names.length) * 7) % names.length], ground: g.t, cold: g.cold, danger, prize, ring: r, cross: f.cross, seed: h32(W.seed + 97, x, y) }; } }
  // where it is drawn: a little off the grid, so that the map does not look ruled
  if (node) { node.px = x + (h(W.seed + 109, x, y) - .5) * .36; node.py = y + (h(W.seed + 113, x, y) - .5) * .36; }
  cache.set(key, node); return node; }
const byId = (W, id) => { const p = String(id).split(',').map(Number); return at(W, p[0], p[1]); };

// ---- the roads ----
// A road joins two places side by side unless the land between them has none (about one in seven). A crossing has only the two roads along
// its line. Some places also have a road across a corner. The place where a run sets out has every road it can have.
function joined(W, a, b) { if (!a || !b) return false; const dx = b.x - a.x, dy = b.y - a.y; if (Math.abs(dx) > 1 || Math.abs(dy) > 1 || (!dx && !dy)) return false;
  const lo = a.x < b.x || (a.x === b.x && a.y < b.y) ? a : b, hi = lo === a ? b : a;
  if (dx && dy) { if (a.cross || b.cross) return false; const sx = Math.min(a.x, b.x), sy = Math.min(a.y, b.y), down = (hi.y - lo.y) * (hi.x - lo.x) > 0;   // one corner road at most in a square, so that none cross
    return (h(W.seed + 127, sx, sy) < .5) === down && h(W.seed + 131, sx, sy) < .24; }
  for (const n of [a, b]) if (n.cross && (n.cross === 'h') !== !!dx) return false;
  if (a.cross || b.cross || a.start || b.start) return true;
  return h(W.seed + (dx ? 137 : 139), lo.x, lo.y) < .86; }
function roads(W, x, y) { const me = at(W, x, y), out = []; if (!me) return out; for (const [dx, dy] of NEAR.concat(DIAG)) { const n = at(W, x + dx, y + dy); if (joined(W, me, n)) out.push(n); } return out; }

// ---- where a run begins: on open land, with roads out, on a mainland ----
function reach(W, x, y, limit, span) { const seen = new Set([x + ',' + y]), q = [[x, y]]; while (q.length && seen.size < limit) { const [cx, cy] = q.shift(); for (const n of roads(W, cx, cy)) { if (Math.abs(n.x - x) > span || Math.abs(n.y - y) > span || seen.has(n.id)) continue; seen.add(n.id); q.push([n.x, n.y]); } } return seen.size; }
function make(seed) { seed = (seed | 0) || 1; for (let r = 0; r < 60; r++) for (let x = -r; x <= r; x++) for (let y = -r; y <= r; y++) { if (Math.max(Math.abs(x), Math.abs(y)) !== r) continue;
      const W = { seed, start: { x, y } }, g = ground(W, x, y); if (g.t !== 'low' && g.t !== 'heath' && g.t !== 'shore') continue; if (isCold(W, x, y)) continue;
      const out = roads(W, x, y); if (out.length < 3 || out.length > 5) continue; if (reach(W, x, y, 300, 14) < 300) continue; return W; }
  return { seed, start: { x: 0, y: 0 } }; }

const api = { use, make, at, byId, roads, joined, ground, ring, reach, NEAR, DIAG, LEVELS: { sea: SEA, peaks: PEAKS } };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.World = api;
})(typeof self !== 'undefined' ? self : this);
