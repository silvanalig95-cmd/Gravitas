// Gravitas — a stand-in continent for the map painter. For development only.
// It has the shape that MAP.md promises of the run's world W (cells, sites, edges, rivers, lakes, lands, realms) and none of its rules:
// nothing here is balanced, and no test keeps watch over it. The painter was built against it before the real continent was in the tree,
// and it stays selectable on the dev page with ?fake=1 (a small land) and ?fake=2 (a land of the full size, some 2,300 sites).
// MapFake.make(seed, { w, h }) → W.
(function (root) { 'use strict';
const BIOMES = ['sea', 'ice', 'peaks', 'plain', 'farmland', 'forest', 'marsh', 'heath', 'hills', 'highland', 'waste', 'snow'];
const SITE_KINDS = ['start', 'fight', 'elite', 'lord', 'event', 'service', 'town', 'cache', 'crossing'];
const B = {}; BIOMES.forEach((b, i) => B[b] = i);
const SEA = .36;

// ---- numbers from a seed ----
function h32(s, x, y) { let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1013904223)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); n ^= n >>> 16; n = Math.imul(n, 2246822519); n ^= n >>> 15; return n >>> 0; }
const hf = (s, x, y) => h32(s, x, y) / 4294967296, sm = t => t * t * (3 - 2 * t), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
function vnoise(s, x, y) { const x0 = Math.floor(x), y0 = Math.floor(y), tx = sm(x - x0), ty = sm(y - y0), a = hf(s, x0, y0), b = hf(s, x0 + 1, y0), c = hf(s, x0, y0 + 1), d = hf(s, x0 + 1, y0 + 1); return (a + (b - a) * tx) * (1 - ty) + (c + (d - c) * tx) * ty; }
function fbm(s, x, y, oct) { let v = 0, a = .5, f = 1, n = 0; for (let i = 0; i < oct; i++) { v += a * vnoise(s + i * 17, x * f, y * f); n += a; a *= .5; f *= 2; } return v / n; }
function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }

const KINDS = ['market-town', 'pilgrim-road', 'old-road', 'standing-stones', 'heath', 'ferry', 'garrison', 'fallen-hall', 'battlefield', 'mine', 'ice-road', 'catacomb'];
const FIT = { 'market-town': ['farmland', 'plain'], 'pilgrim-road': ['plain', 'hills', 'heath'], 'old-road': ['plain', 'forest', 'heath'], 'standing-stones': ['heath', 'hills', 'highland'], heath: ['heath', 'waste'], ferry: ['marsh', 'plain', 'forest'],
  garrison: ['hills', 'highland', 'plain'], 'fallen-hall': ['forest', 'heath'], battlefield: ['waste', 'plain', 'heath'], mine: ['hills', 'highland'], 'ice-road': ['snow', 'ice'], catacomb: ['waste', 'snow', 'marsh', 'highland'] };
const A = ['Cold', 'Raven', 'Wolf', 'Dun', 'Grey', 'Ash', 'Kettle', 'Stone', 'Rook', 'Elder', 'Harrow', 'Thorn', 'Black', 'Wither', 'Salt', 'Iron', 'Marrow', 'Hollow', 'Crow', 'Mere', 'Alder', 'Gallow', 'Wend', 'Orm', 'Sorrow', 'Bitter', 'Weir', 'Fallow'];
const Z = { village: ['wick', 'stead', 'thorpe', 'ham', 'cote'], town: ['bury', 'gate', 'market', 'ford', 'bridge'], city: ['minster', 'haven', 'burgh'], lord: [' Keep', ' Hall', ' Hold', ' Tower'], bridge: [' Bridge'], ford: [' Ford'], ferry: [' Ferry'], pass: [' Pass', ' Gap'] };
const LANDZ = { plain: ['# Vale', 'The # Fields', '#mark'], farmland: ['# Vale', 'The # Furlongs', '#shire'], forest: ['#wold', 'The # Weald', '# Forest'], marsh: ['# Fens', 'The # Levels', '#mere'], heath: ['# Heath', '#moor', 'The # Downs'], hills: ['# Hills', 'The # Fells', '#dale'],
  highland: ['The # March', '#fell', 'The # Heights'], waste: ['The # Waste', '# Barrens', 'The # Reach'], snow: ['The #mark', '# Reach', 'The # Wastes'], ice: ['The # Floe', '# Sound'], peaks: ['The # Teeth'], sea: ['# Sound'] };
const RIV = ['The # Water', 'The #', '#run', 'The #bourne', '#beck', 'The #flow'], LAKES = ['# Mere', 'The # Water', 'Lake #', '# Tarn'];
const REALMS = [['The Crown of Aldermark', 'King Osric the Grey', 'crown', 1], ['The See of Saint Ormund', 'The Archprelate Wulfhere', 'church', 4], ['The League of Five Towns', 'The Council of Reeves', 'league', 6], ['The Marches of Harrowgard', 'The Margrave Sigeric', 'crown', 2],
  ['The Northern Jarldoms', 'Jarl Ulfric Half-Hand', 'crown', 5], ['The Free Cantons', 'The Moot of Elders', 'league', 3], ['The Kingdom of Wendmark', 'Queen Aelfwyn', 'crown', 7], ['The Abbey Lands of Saint Hild', 'The Abbess Eadgyth', 'church', 0]];

function make(seed, o) { o = o || {}; seed = (seed | 0) || 1; const w = o.w || 60, h = o.h || 40, n = w * h, R = rng(seed * 7919 + 13), s = (o.step || 2.4) / 2.4, big = Math.sqrt(n / 2400) / s;   // s: how many times wider than usual the sites stand apart, in cells
  const elev = new Float32Array(n), wet = new Float32Array(n), temp = new Float32Array(n), biome = new Uint8Array(n), landOf = new Int16Array(n).fill(-1), realmOf = new Int16Array(n).fill(-1), river = new Uint8Array(n);
  const at = (x, y) => y * w + x, inb = (x, y) => x >= 0 && y >= 0 && x < w && y < h, pick = a => a[(R() * a.length) | 0];

  // ---- the ground: a continent with sea all round, ranges across it, a cold north and a dry south ----
  const F = Math.pow(big, .55);                                                                                                                // a larger land has more features, not larger ones
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const nx = (x + .5) / w * 2 - 1, ny = (y + .5) / h * 2 - 1, i = at(x, y), u = x / F / s, v = y / F / s;
    const edge = 1 - Math.pow(Math.max(Math.abs(nx), Math.abs(ny)), 2.6) * 1.05 - .1 * Math.pow(Math.hypot(nx, ny), 2);
    const ridge = 1 - Math.abs(fbm(seed + 71, u / 13, v / 13, 3) - .5) * 2, range = Math.pow(clamp(ridge, 0, 1), 5) * .34;
    const e = .16 + .5 * fbm(seed + 3, u / 10, v / 10, 4) * edge + .2 * edge + range * clamp(edge * 1.4, 0, 1) - .16 * Math.pow(fbm(seed + 91, u / 7, v / 7, 2), 2);
    elev[i] = clamp(e, 0, 1); temp[i] = clamp((y + .5) / h * .95 + .12 + (fbm(seed + 29, u / 8, v / 8, 2) - .5) * .3 - Math.max(0, e - SEA) * .4, 0, 1);
    wet[i] = clamp(fbm(seed + 43, u / 9, v / 9, 3) * 1.25 - .12 + (1 - (x + .5) / w) * .12 - Math.max(0, ny) * .1, 0, 1); }
  for (let i = 0; i < n; i++) { const e = elev[i], t = temp[i], m = wet[i];
    biome[i] = e < SEA ? (t < .2 ? B.ice : B.sea) : e > .75 ? B.peaks : t < .22 ? B.snow : e > .66 ? B.highland : e > .575 ? B.hills : (m > .6 && e < SEA + .075) ? B.marsh : m > .56 ? B.forest : (m < .36 && t > .5) ? B.waste : m < .45 ? B.heath : B.plain; }
  const isWater = i => biome[i] === B.sea || biome[i] === B.ice, solid = i => !isWater(i) && biome[i] !== B.peaks;

  // ---- rivers: every land cell drains to the sea by the lowest way (a flood from the sea inward), and the rain gathers along it ----
  const down = new Int32Array(n).fill(-1), order = [], seen = new Uint8Array(n), open = [], N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], N8 = N4.concat([[1, 1], [-1, 1], [1, -1], [-1, -1]]), lvl = new Float32Array(n);
  for (let i = 0; i < n; i++) if (isWater(i)) seen[i] = 1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = at(x, y); if (!seen[i]) continue; for (const [dx, dy] of N4) { const X = x + dx, Y = y + dy; if (inb(X, Y) && !seen[at(X, Y)]) { open.push(i); lvl[i] = elev[i]; break; } } }
  while (open.length) { let b = 0; for (let k = 1; k < open.length; k++) if (lvl[open[k]] < lvl[open[b]]) b = k; const i = open[b], x = i % w, y = (i / w) | 0; open[b] = open[open.length - 1]; open.pop(); order.push(i);
    for (const [dx, dy] of N8) { const X = x + dx, Y = y + dy; if (!inb(X, Y)) continue; const j = at(X, Y); if (seen[j]) continue; seen[j] = 1; down[j] = i; lvl[j] = Math.max(elev[j] + hf(seed + 5, X, Y) * .012, lvl[i] + .0005); open.push(j); } }
  const acc = new Float32Array(n); for (let i = 0; i < n; i++) if (!isWater(i)) acc[i] = .35 + wet[i] * 1.3 + (biome[i] === B.peaks || biome[i] === B.highland ? .9 : 0);
  for (let k = order.length - 1; k >= 0; k--) { const i = order[k]; if (down[i] >= 0 && !isWater(i)) acc[down[i]] += acc[i]; }
  for (let i = 0; i < n; i++) if (!isWater(i)) river[i] = acc[i] > 110 * s * s ? 3 : acc[i] > 44 * s * s ? 2 : acc[i] > 15 * s * s ? 1 : 0;
  const rivers = [], lakes = [], traced = new Uint8Array(n), jit = i => [(i % w) + .5 + (hf(seed + 61, i, 1) - .5) * .56, ((i / w) | 0) + .5 + (hf(seed + 61, i, 2) - .5) * .56];
  const sources = []; for (let i = 0; i < n; i++) if (river[i]) { let fed = false; const x = i % w, y = (i / w) | 0; for (const [dx, dy] of N8) { const X = x + dx, Y = y + dy; if (inb(X, Y) && down[at(X, Y)] === i && river[at(X, Y)]) fed = true; } if (!fed) sources.push(i); }
  // the longest runs first, so the main stem keeps its name and the others end where they join it
  const runLen = i => { let c = 0; while (i >= 0 && !isWater(i)) { c++; i = down[i]; } return c; }, lenOf = new Map(sources.map(s => [s, runLen(s)])); sources.sort((a, b) => lenOf.get(b) - lenOf.get(a));
  for (const s of sources) { let i = s, pts = [], wd = river[i]; const name = pick(RIV).replace('#', pick(A)); const push = () => { if (pts.length > 1) rivers.push({ pts, width: wd, name }); };
    while (i >= 0) { if (isWater(i)) { const p = pts[pts.length - 1], q = [(i % w) + .5, ((i / w) | 0) + .5]; pts.push([p[0] + (q[0] - p[0]) * .8, p[1] + (q[1] - p[1]) * .8]); break; } pts.push(jit(i)); if (traced[i]) break; traced[i] = 1;
      if (river[i] !== wd && pts.length > 1) { push(); pts = [jit(i)]; wd = river[i]; } i = down[i]; } push(); }
  // lakes: still water where a river runs over flat ground
  const flat = []; for (let i = 0; i < n; i++) if (river[i] >= 1 && river[i] <= 2 && down[i] >= 0 && Math.abs(elev[i] - elev[down[i]]) < .012 / s && elev[i] > SEA + .03 && biome[i] !== B.snow) flat.push(i);
  for (let k = 0; k < 200 && lakes.length < Math.round(4 * big * big) && flat.length; k++) { const i = flat[(R() * flat.length) | 0], c = jit(i); if (lakes.some(l => Math.hypot(l.cx - c[0], l.cy - c[1]) < 9 * s)) continue;
    const r0 = (.75 + R() * .55) * s, pts = [], ph = R() * 9; for (let a = 0; a < 18; a++) { const t = a / 18 * Math.PI * 2, r = r0 * (1 + .22 * Math.sin(t * 2 + ph) + .14 * Math.sin(t * 3 + ph * 2.3)); pts.push([+(c[0] + Math.cos(t) * r * 1.25).toFixed(3), +(c[1] + Math.sin(t) * r).toFixed(3)]); }
    lakes.push({ pts, name: pick(LAKES).replace('#', pick(A)), cx: c[0], cy: c[1], r: r0 * 1.3 }); }

  // ---- sites: scattered over the land that can be walked, never closer than a short ride ----
  const BK = Math.ceil(2 * s), bw = Math.ceil(w / BK), bh = Math.ceil(h / BK); let bucket = [];
  const rebucket = list => { bucket = Array.from({ length: bw * bh }, () => []); list.forEach((s, i) => bucket[Math.floor(s.y / BK) * bw + Math.floor(s.x / BK)].push(i)); };
  const around = (x, y, r, f) => { const x0 = Math.max(0, Math.floor((x - r) / BK)), x1 = Math.min(bw - 1, Math.floor((x + r) / BK)), y0 = Math.max(0, Math.floor((y - r) / BK)), y1 = Math.min(bh - 1, Math.floor((y + r) / BK)); for (let by = y0; by <= y1; by++) for (let bx = x0; bx <= x1; bx++) for (const i of bucket[by * bw + bx]) if (f(i) === true) return true; return false; };
  const cand = [], GS = 1.18 * s; for (let gy = 0; gy * GS < h; gy++) for (let gx = 0; gx * GS < w; gx++) cand.push([gx * GS + R() * GS, gy * GS + R() * GS, R()]);
  cand.sort((a, b) => a[2] - b[2]); let sites = []; rebucket(sites);
  for (const [x, y] of cand) { if (x < .6 || y < .6 || x > w - .6 || y > h - .6) continue; const i = at(Math.floor(x), Math.floor(y)); if (biome[i] === B.sea || biome[i] === B.peaks) continue;
    if (biome[i] === B.ice) { let nearLand = false; for (const [dx, dy] of N8) for (let k = 1; k <= 3 * s; k++) { const X = Math.floor(x) + dx * k, Y = Math.floor(y) + dy * k; if (inb(X, Y) && solid(at(X, Y))) nearLand = true; } if (!nearLand) continue; }
    if (lakes.some(l => Math.hypot(l.cx - x, l.cy - y) < l.r + .5 * s)) continue; const min = (biome[i] === B.ice || biome[i] === B.snow || biome[i] === B.waste ? 2.1 : biome[i] === B.plain ? 1.5 : 1.7) * s;
    if (around(x, y, min, k => Math.hypot(sites[k].x - x, sites[k].y - y) < min)) continue; sites.push({ x: +x.toFixed(3), y: +y.toFixed(3) }); bucket[Math.floor(y / BK) * bw + Math.floor(x / BK)].push(sites.length - 1); }

  // ---- ways: two sites are joined when no third lies between them (so no two ways cross), unless sea or peaks lie between ----
  const cross = (a, b) => { let sea = 0, peak = 0, riv = 0; const steps = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * 4); for (let k = 1; k < steps; k++) { const t = k / steps, i = at(Math.floor(a.x + (b.x - a.x) * t), Math.floor(a.y + (b.y - a.y) * t)); if (biome[i] === B.sea) sea++; else if (biome[i] === B.peaks) peak++; if (river[i] > riv) riv = river[i]; } return { sea, peak, riv }; };
  const links = []; sites.forEach((a, i) => around(a.x, a.y, 6.5 * s, j => { if (j <= i) return; const b = sites[j], d = Math.hypot(a.x - b.x, a.y - b.y); if (d > 6.5 * s) return; const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    if (around(mx, my, d / 2, k => k !== i && k !== j && Math.hypot(sites[k].x - mx, sites[k].y - my) < d / 2 - .02)) return; const c = cross(a, b); links.push({ a: i, b: j, d, sea: c.sea, peak: c.peak, riv: c.riv }); }));
  const par = sites.map((_, i) => i), find = i => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; }, join = (a, b) => { a = find(a); b = find(b); if (a === b) return false; par[a] = b; return true; };
  let edges = []; links.sort((p, q) => p.d - q.d);
  for (const l of links) if (!l.sea && !l.peak && l.d < 4.3 * s) { join(l.a, l.b); edges.push(l); }
  for (const l of links) if (l.sea || l.peak) { const fresh = find(l.a) !== find(l.b); if (fresh || (R() < .1 && l.d < 4.6 * s)) { join(l.a, l.b); l.kind = l.sea ? 'ferry' : 'pass'; edges.push(l); } }
  // drop what stayed cut off from the largest part, then thin the net a little so that some sites are dead ends
  const sizeOf = {}; sites.forEach((_, i) => { const r = find(i); sizeOf[r] = (sizeOf[r] || 0) + 1; }); const main = +Object.keys(sizeOf).sort((p, q) => sizeOf[q] - sizeOf[p])[0], keep = sites.map((_, i) => find(i) === main), newId = []; let c = 0; keep.forEach((k, i) => newId[i] = k ? c++ : -1);
  sites = sites.filter((_, i) => keep[i]); edges = edges.filter(e => keep[e.a] && keep[e.b]).map(e => Object.assign(e, { a: newId[e.a], b: newId[e.b] })); rebucket(sites);
  const deg = sites.map(() => 0); edges.forEach(e => { deg[e.a]++; deg[e.b]++; });
  const linked = skip => { const adj = sites.map(() => []); edges.forEach((e, k) => { if (k !== skip) { adj[e.a].push(e.b); adj[e.b].push(e.a); } }); const q = [0], got = new Uint8Array(sites.length); got[0] = 1; let c = 1; while (q.length) { const v = q.pop(); for (const u of adj[v]) if (!got[u]) { got[u] = 1; c++; q.push(u); } } return c === sites.length; };
  for (let k = edges.length - 1, cuts = 0; k >= 0 && cuts < 700; k--) { const e = edges[k]; if (e.kind || deg[e.a] < 3 || deg[e.b] < 3 || R() > .3 * (e.d / 3 / s)) continue; cuts++; if (linked(k)) { edges.splice(k, 1); deg[e.a]--; deg[e.b]--; } }
  edges.forEach((e, k) => e.id = k); sites.forEach((s, i) => { s.id = i; s.edges = []; }); edges.forEach(e => { sites[e.a].edges.push(e.id); sites[e.b].edges.push(e.id); });
  const other = (e, id) => e.a === id ? e.b : e.a, hops = from => { const d = new Int32Array(sites.length).fill(-1), q = [from]; d[from] = 0; for (let k = 0; k < q.length; k++) for (const ei of sites[q[k]].edges) { const u = other(edges[ei], q[k]); if (d[u] < 0) { d[u] = d[q[k]] + 1; q.push(u); } } return d; };
  sites.forEach(s => s.biome = biome[at(Math.floor(s.x), Math.floor(s.y))]);

  // ---- lands: grown from seeds far from each other ----
  const nl = clamp(Math.round(sites.length / 24), 6, 120), seeds = [(R() * sites.length) | 0], far = hops(seeds[0]);
  while (seeds.length < nl) { let b = 0; for (let i = 0; i < sites.length; i++) if (far[i] > far[b]) b = i; seeds.push(b); const d = hops(b); for (let i = 0; i < sites.length; i++) if (d[i] < far[i]) far[i] = d[i]; }
  const lof = new Int32Array(sites.length).fill(-1), q = []; seeds.forEach((s, k) => { lof[s] = k; q.push(s); });
  for (let k = 0; k < q.length; k++) for (const ei of sites[q[k]].edges) { const e = edges[ei], u = other(e, q[k]); if (lof[u] < 0 && !(e.kind && R() < .7)) { lof[u] = lof[q[k]]; q.push(u); } }
  for (let pass = 0; pass < 6; pass++) sites.forEach((s, i) => { if (lof[i] < 0) for (const ei of s.edges) { const u = other(edges[ei], i); if (lof[u] >= 0) lof[i] = lof[u]; } });
  const lands = seeds.map((_, k) => ({ id: k, sites: [] })); sites.forEach((s, i) => { if (lof[i] < 0) lof[i] = 0; s.land = lof[i]; lands[lof[i]].sites.push(i); });
  let freeKinds = KINDS.slice(); const usedNames = {};
  for (const L of lands) { const cnt = {}; let bx = 0, by = 0; for (const id of L.sites) { const s = sites[id]; cnt[s.biome] = (cnt[s.biome] || 0) + 1; bx += s.x; by += s.y; } L.biome = +Object.keys(cnt).sort((p, q) => cnt[q] - cnt[p])[0]; L.x = +(bx / L.sites.length).toFixed(2); L.y = +(by / L.sites.length).toFixed(2); L.size = L.sites.length; L.cnt = cnt; }
  for (const L of lands.slice().sort((p, q) => (q.cnt[B.snow] || 0) + (q.cnt[B.ice] || 0) - (p.cnt[B.snow] || 0) - (p.cnt[B.ice] || 0))) { if (!freeKinds.length) freeKinds = KINDS.slice(); let best = freeKinds[0], bs = -1;
    for (const k of freeKinds) { let sc = R() * .3; FIT[k].forEach((b, r) => sc += (L.cnt[B[b]] || 0) / L.size * (3 - r)); if (sc > bs) { bs = sc; best = k; } } L.kind = best; freeKinds.splice(freeKinds.indexOf(best), 1);
    for (let t = 0; t < 40; t++) { L.name = pick(LANDZ[BIOMES[L.biome]] || LANDZ.plain).replace('#', pick(A)); if (!usedNames[L.name]) break; } usedNames[L.name] = 1; delete L.cnt; }

  // ---- what stands where ----
  const names = {}, nameFor = sub => { for (let t = 0; t < 40; t++) { const nm = pick(A) + (sub === 'lord' ? pick(A).toLowerCase() : '') + pick(Z[sub]); if (!names[nm]) { names[nm] = 1; return nm; } } return pick(A) + pick(A).toLowerCase() + pick(Z[sub]); };
  const mid = sites.map((s, i) => i).filter(i => deg[i] >= 3 && deg[i] <= 5 && [B.plain, B.forest, B.heath].includes(sites[i].biome)).sort((p, q) => Math.hypot(sites[p].x - w / 2, sites[p].y - h / 2) - Math.hypot(sites[q].x - w / 2, sites[q].y - h / 2));
  const start = mid.length ? mid[0] : 0, dist = hops(start); sites.forEach(s => { s.kind = null; s.sub = null; s.name = null; });
  sites[start].kind = 'start';
  for (const e of edges) if (!e.kind && e.riv >= 2) e.kind = e.d < 2.6 * s && R() < .6 ? 'bridge' : 'ford';
  for (const e of edges) if (e.kind) { const a = sites[e.a], b = sites[e.b], s = (!a.kind && (deg[e.a] <= deg[e.b] || b.kind)) ? a : !b.kind ? b : null; if (s && dist[s.id] > 1 && (e.kind === 'ferry' || e.kind === 'pass' || R() < .55) && !s.edges.some(k => sites[other(edges[k], s.id)].kind === 'crossing')) { s.kind = 'crossing'; s.sub = e.kind; s.name = nameFor(e.kind); } }
  lands.forEach((L, k) => { const free = () => L.sites.filter(id => !sites[id].kind), central = ids => ids.slice().sort((p, q) => Math.hypot(sites[p].x - L.x, sites[p].y - L.y) - Math.hypot(sites[q].x - L.x, sites[q].y - L.y));
    const sub = L.kind === 'market-town' ? 'city' : (L.kind === 'heath' || L.kind === 'ice-road' || L.kind === 'catacomb' || L.kind === 'battlefield') ? 'village' : 'town';
    let f = central(free().filter(id => deg[id] >= 2)); const t = f[0]; if (t != null) { sites[t].kind = 'town'; sites[t].sub = sub; sites[t].name = nameFor(sub); L.seat = t; } else L.seat = L.sites[0];
    f = free().filter(id => dist[id] > 3).sort((p, q) => Math.hypot(sites[q].x - L.x, sites[q].y - L.y) * .3 + deg[q] - Math.hypot(sites[p].x - L.x, sites[p].y - L.y) * .3 - deg[p]);
    if (k % 4 !== 3 && f.length) { const s = sites[f[0]]; s.kind = 'lord'; s.name = nameFor('lord'); L.seat = s.id; }
    if (L.size > 22) { f = free().filter(id => deg[id] >= 2 && Math.hypot(sites[id].x - sites[L.seat].x, sites[id].y - sites[L.seat].y) > 3.5 * s); if (f.length) { const s = sites[pick(f)]; s.kind = 'town'; s.sub = 'village'; s.name = nameFor('village'); } }
    const subs = ['healer', 'rest', 'trader', 'smith', 'trainer', 'shrine', 'rest']; let si = (k * 3) % subs.length;
    for (const tid of L.sites.filter(id => sites[id].kind === 'town')) for (const ei of sites[tid].edges) { const u = sites[other(edges[ei], tid)]; if (!u.kind && R() < .62) { u.kind = 'service'; u.sub = subs[si++ % subs.length]; } }
    for (const id of free()) { const s = sites[id], r = R(); if (r < .46) s.kind = (R() < .14 && dist[id] > 3) ? 'elite' : 'fight'; else if (r < .53) s.kind = 'cache'; else if (r < .6) { s.kind = 'service'; s.sub = subs[si++ % subs.length]; } else { s.kind = 'event'; s.sub = R() < .5 ? 'door' : 'choice'; } }
    L.level = Math.round(dist[L.seat] / 5); });
  // farmland lies round the settlements
  const sc = s; for (const s of sites) if (s.kind === 'town') { const r = (s.sub === 'city' ? 2.3 : s.sub === 'town' ? 1.7 : 1.15) * sc; for (let y = Math.floor(s.y - r); y <= s.y + r; y++) for (let x = Math.floor(s.x - r); x <= s.x + r; x++) { if (!inb(x, y)) continue; const i = at(x, y);
        if (Math.hypot(x + .5 - s.x, y + .5 - s.y) <= r + hf(seed + 7, x, y) * .5 && (biome[i] === B.plain || biome[i] === B.heath || biome[i] === B.forest || biome[i] === B.marsh)) biome[i] = B.farmland; } }
  sites.forEach((s, i) => { s.biome = biome[at(Math.floor(s.x), Math.floor(s.y))]; s.landmark = s.kind === 'town' || s.kind === 'lord' || s.kind === 'crossing'; s.level = Math.floor(dist[i] / 4); s.danger = clamp(1 + ((R() * 1.6 + s.level * .35) | 0) + (s.kind === 'elite' || s.kind === 'lord' ? 1 : 0), 1, 3); s.prize = clamp(((R() * 2.4) | 0) + s.danger - 1 + (s.kind === 'lord' ? 1 : 0), 0, 4); s.seed = h32(seed, i, 99); });

  // ---- the kinds of way, and the line each is drawn along ----
  const roadSet = new Set(), townIds = sites.filter(s => s.kind === 'town' || s.kind === 'lord' || s.kind === 'start').map(s => s.id), isTown = new Uint8Array(sites.length); townIds.forEach(t => isTown[t] = 1);
  for (const t of townIds) { const d = new Map([[t, 0]]), from = new Map(), done = new Set(), openQ = [t], found = [];                                  // the cheapest ways from each settlement to the two nearest to it
    while (openQ.length && found.length < 2) { let b = 0; for (let k = 1; k < openQ.length; k++) if (d.get(openQ[k]) < d.get(openQ[b])) b = k; const v = openQ[b]; openQ[b] = openQ[openQ.length - 1]; openQ.pop(); if (done.has(v)) continue; done.add(v); if (d.get(v) > 16 * s) break; if (v !== t && isTown[v]) found.push(v);
      for (const ei of sites[v].edges) { const e = edges[ei], u = other(e, v), c = d.get(v) + e.d * (e.kind === 'ferry' || e.kind === 'pass' ? 2.5 : 1) * (roadSet.has(ei) ? .6 : 1); if (!d.has(u) || c < d.get(u)) { d.set(u, c); from.set(u, ei); openQ.push(u); } } }
    for (let u of found) while (u !== t && from.has(u)) { roadSet.add(from.get(u)); u = other(edges[from.get(u)], u); } }
  const rough = b => b === B.forest || b === B.marsh || b === B.hills || b === B.highland || b === B.snow || b === B.ice;
  edges = edges.map(e => { const a = sites[e.a], b = sites[e.b], r = rough(a.biome) || rough(b.biome), kind = e.kind || (roadSet.has(e.id) ? 'road' : r ? 'track' : 'path');
    const days = kind === 'ferry' || kind === 'pass' ? 3 : kind === 'track' || kind === 'ford' ? 2 : 1, bend = (hf(seed + 83, e.id, 0) - .5) * (kind === 'ferry' ? .1 : .34) * e.d, nx = -(b.y - a.y) / e.d, ny = (b.x - a.x) / e.d, mx = (a.x + b.x) / 2 + nx * bend, my = (a.y + b.y) / 2 + ny * bend, pts = [];
    for (let k = 0; k <= 8; k++) { const t = k / 8, u = 1 - t; pts.push([+(u * u * a.x + 2 * u * t * mx + t * t * b.x).toFixed(3), +(u * u * a.y + 2 * u * t * my + t * t * b.y).toFixed(3)]); }
    return { id: e.id, a: e.a, b: e.b, kind, days, pts }; });

  // ---- realms, and some land that is nobody's ----
  const ladj = lands.map(() => new Set()); edges.forEach(e => { const p = sites[e.a].land, q2 = sites[e.b].land; if (p !== q2) { ladj[p].add(q2); ladj[q2].add(p); } });
  const nr = clamp(Math.round(lands.length / 11), 3, REALMS.length), rof = lands.map(() => -1), rq = [], rseed = [lands.slice().sort((p, q) => p.x - q.x)[0].id];
  while (rseed.length < nr) { let b = -1, bd = -1; for (const L of lands) { let d = 1e9; for (const s of rseed) d = Math.min(d, Math.hypot(L.x - lands[s].x, L.y - lands[s].y)); if (d > bd) { bd = d; b = L.id; } } rseed.push(b); }
  rseed.forEach((l, k) => { rof[l] = k; rq.push(l); }); const cap = Math.ceil(lands.length * .82 / nr), rc = rseed.map(() => 1);
  for (let k = 0; k < rq.length; k++) for (const u of ladj[rq[k]]) if (rof[u] < 0 && rc[rof[rq[k]]] < cap) { rof[u] = rof[rq[k]]; rc[rof[u]]++; rq.push(u); }
  const realms = rseed.map((_, k) => ({ id: k, name: REALMS[k][0], ruler: REALMS[k][1], faction: REALMS[k][2], tint: REALMS[k][3], lands: [] })); lands.forEach(L => { L.realm = rof[L.id]; if (L.realm >= 0) realms[L.realm].lands.push(L.id); });
  realms.forEach(r => { const seats = r.lands.map(l => lands[l].sites.find(id => sites[id].kind === 'town')).filter(id => id != null); r.capital = seats.find(id => sites[id].sub === 'city') ?? seats[0] ?? lands[r.lands[0]].sites[0]; });
  sites.forEach(s => s.realm = lands[s.land].realm);
  // every cell of land belongs to the land of the site nearest to it
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = at(x, y); if (biome[i] === B.sea) continue; let b = -1, bd = 3.6 * s; around(x + .5, y + .5, 3.6 * s, k => { const e = Math.hypot(sites[k].x - x - .5, sites[k].y - y - .5); if (e < bd) { bd = e; b = k; } }); if (b >= 0) { landOf[i] = sites[b].land; realmOf[i] = sites[b].realm; } }
  lakes.forEach(l => { delete l.cx; delete l.cy; delete l.r; });
  if (o.onProgress) o.onProgress(1);
  return { v: 2, seed, run: seed, w, h, fake: true, cells: { elev, wet, temp, biome, land: landOf, realm: realmOf, river }, sites, edges, rivers, lakes, lands, realms, start }; }

// ---- the helpers world.js promises ----
function neighbours(W, id) { return W.sites[id].edges.map(k => { const e = W.edges[k]; return { site: W.sites[e.a === id ? e.b : e.a], edge: e }; }); }
function within(W, id, steps) { const d = new Map([[id, 0]]), q = [id]; for (let k = 0; k < q.length; k++) { if (d.get(q[k]) >= steps) continue; for (const nb of neighbours(W, q[k])) if (!d.has(nb.site.id)) { d.set(nb.site.id, d.get(q[k]) + 1); q.push(nb.site.id); } } return q; }
function route(W, a, b) { const d = new Map([[a, 0]]), from = new Map(), open = [a]; while (open.length) { open.sort((p, q) => d.get(p) - d.get(q)); const v = open.shift(); if (v === b) break; for (const nb of neighbours(W, v)) { const c = d.get(v) + nb.edge.days; if (!d.has(nb.site.id) || c < d.get(nb.site.id)) { d.set(nb.site.id, c); from.set(nb.site.id, v); if (!open.includes(nb.site.id)) open.push(nb.site.id); } } }
  if (!d.has(b)) return null; const sites = [b]; while (sites[0] !== a) sites.unshift(from.get(sites[0])); return { sites, days: d.get(b) }; }

const api = { make, neighbours, within, route, BIOMES, SITE_KINDS, SEA, use() { return api; } };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MapFake = api;
})(typeof self !== 'undefined' ? self : this);
