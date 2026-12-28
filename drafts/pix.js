// Gravitas pixel renderer (draft 6): shadow play at a finer grain. Dark shapes, edge light, a disc of colour.
// Depends on gen.js for the palettes, the rasteriser and the bevel lighting.
Object.assign(RAMP, {
  wool:  ['#120e0c', '#231b16', '#3a2d23', '#554231', '#735c44'],
  rust:  ['#170a0a', '#2e1212', '#4a1d1a', '#6b2c24', '#8f4433'],
  moss:  ['#0b110c', '#162017', '#253426', '#3a4c36', '#566a4c'],
  blue:  ['#0a0e18', '#141c2e', '#22304a', '#36486a', '#526a8e'],
  linen: ['#1a1814', '#33302a', '#565145', '#807966', '#aaa38c'],
  skin:  ['#1c120e', '#3a251c', '#62412f', '#946a4c', '#c49a74'],
  ash:   ['#111113', '#222225', '#3a3a3f', '#58585e', '#7c7c84'],
});
Object.assign(SKY, {
  plague: ['#12160c', '#262d14', '#4c5422', '#8a8a3a', '#cfc77a'],
  frost:  ['#0e1620', '#1e3040', '#44627a', '#8eaabc', '#dde8ee'],
  blood:  ['#140608', '#300a10', '#5c1218', '#96231f', '#d8562e'],
});
const PD = 1.76;   // pixels to one figure unit: a 100 x 140 figure becomes 176 x 246

// ---------- building figures from shapes ----------
const pg = pts => 'M' + pts.map(q => q[0] + ' ' + q[1]).join('L') + 'Z';
const cut = (V, T, r) => { const dx = T[0] - V[0], dy = T[1] - V[1], l = Math.hypot(dx, dy) || 1, t = Math.min(r / l, .5); return [+(V[0] + dx * t).toFixed(2), +(V[1] + dy * t).toFixed(2)]; };
function rpg(pts, r) { if (!r) return pg(pts); const n = pts.length; let d = '';
  for (let i = 0; i < n; i++) { const V = pts[i], a = cut(V, pts[(i + n - 1) % n], r), b = cut(V, pts[(i + 1) % n], r); d += (i ? 'L' : 'M') + a[0] + ' ' + a[1] + 'Q' + V[0] + ' ' + V[1] + ' ' + b[0] + ' ' + b[1]; }
  return d + 'Z'; }
const mir = pts => pts.map(q => [+(100 - q[0]).toFixed(2), q[1]]).reverse();
const oct = (cx, cy, r) => Array.from({ length: 8 }, (_, i) => [+(cx + Math.cos((i + .5) * Math.PI / 4) * r).toFixed(2), +(cy + Math.sin((i + .5) * Math.PI / 4) * r).toFixed(2)]);
// a sleeve or limb: shoulder, elbow, wrist, with half-widths at each
function arm(S, E, W, a, b, c) { const nv = (p, q) => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
  const n1 = nv(S, E), n2 = nv(E, W), m0 = [n1[0] + n2[0], n1[1] + n2[1]], l = Math.hypot(m0[0], m0[1]) || 1, nm = [m0[0] / l, m0[1] / l], k = 1 / Math.max(.5, nm[0] * n1[0] + nm[1] * n1[1]);
  const o = (p, n, w) => [+(p[0] + n[0] * w).toFixed(2), +(p[1] + n[1] * w).toFixed(2)];
  return [o(S, n1, a), o(E, nm, b * k), o(W, n2, c), o(W, n2, -c), o(E, nm, -b * k), o(S, n1, -a)]; }
const DEFR = { cloth: 1.4, src: 1.4, wool: 1.4, rust: 1.4, moss: 1.4, blue: 1.4, linen: 1.4, fur: 1, bone: 1, skin: 1, leather: .6, steel: .5, gold: .25, void: .4, glow: .3, stone: .6, ash: .6, glass: .4 };
function B(source, sky, extra = {}) { const parts = []; let last = 'cloth';
  const X = pts => (extra.flip ? pts.map(q => [100 - q[0], q[1]]) : pts).map(q => [+q[0].toFixed(2), +q[1].toFixed(2)]), ln = pts => 'M' + X(pts).map(q => q[0] + ' ' + q[1]).join('L');
  const api = {
    p: (m, pts, x = {}) => { last = m; parts.push(Object.assign({ m, d: rpg(X(pts), x.r === undefined ? (DEFR[m] === undefined ? 1 : DEFR[m]) : x.r) }, x)); return api; },
    pm: (m, pts, x) => api.p(m, pts, x).p(m, mir(pts), x),
    // a fold or seam: a dark line in whatever material was drawn last
    l: (pts, w, x) => { parts.push(Object.assign({ m: last, s: Math.max(w || .6, .6), d: ln(pts), b: -1.8 }, x)); return api; },
    lm: (pts, w, x) => api.l(pts, w, x).l(pts.map(q => [100 - q[0], q[1]]), w, x),
    sl: (m, pts, w, x) => { parts.push(Object.assign({ m, s: w, d: ln(pts) }, x)); return api; },
    s: (m, d, w, x) => { parts.push(Object.assign({ m, d, s: w }, x)); return api; },
    f: (m, d, x) => { last = m; parts.push(Object.assign({ m, d }, x)); return api; },
    done: () => Object.assign({ w: 100, h: 140, source, sky, parts }, extra) };
  return api; }
// a face: kept in shade, eyes lost in their sockets
const face = (b, cy, o = {}) => { b.p(o.m || 'skin', [[50, cy - 6.6], [45.8, cy - 5.2], [45.2, cy], [46.6, cy + 4.6], [50, cy + 7], [53.4, cy + 4.6], [54.8, cy], [54.2, cy - 5.2]], { r: 1.5, b: (o.b || 0) - 1 });
  if (!o.blind) b.pm('void', [[46.5, cy - 2.2], [48.5, cy - 1.9], [48.5, cy - .8], [46.6, cy - 1]], { r: .2 });
  b.p(o.m || 'skin', [[49.3, cy - 1.4], [50.7, cy - 1.4], [51.1, cy + 2.4], [48.9, cy + 2.4]], { r: .5, b: (o.b || 0) - .7 });
  return b; };
const mitt = (b, pts, m, x) => { const cx = pts.reduce((s, q) => s + q[0], 0) / pts.length, cy = pts.reduce((s, q) => s + q[1], 0) / pts.length;
  return b.p(m || 'skin', pts.map(q => [cx + (q[0] - cx) * .92, cy + (q[1] - cy) * .92]), Object.assign({ r: 1.3 }, x)); };
const fist = (b, x, y, m, x2) => mitt(b, [[x - 2.8, y - 2.6], [x + 2.8, y - 2.8], [x + 3, y + 2.4], [x - 2.6, y + 2.8]], m, x2);

// ---------- light ----------
const _lum = {}, lum = c => _lum[c] === undefined ? (_lum[c] = (parseInt(c.slice(1, 3), 16) * .3 + parseInt(c.slice(3, 5), 16) * .59 + parseInt(c.slice(5, 7), 16) * .11) / 255) : _lum[c];
const darker = (c, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
const ACC = { gold: 2, bone: 1, glass: 1 };   // materials that keep a little of their own colour in the dark
// a figure or item as a layer of pixels: colours where it is, null where it is not, and which pixels are dark edges
function layer(def, o = {}) {
  const k = o.k || PD, w = o.w || Math.round(def.w * k), h = o.h || Math.round(def.h * k);
  const v = { k, zoom: 1, rot: (o.rot || 0) * Math.PI / 180, cx: o.cx === undefined ? def.w / 2 : o.cx, cy: o.cy === undefined ? def.h / 2 : o.cy, taper: 0, ow: w, oh: h };
  const key = JSON.stringify(v), cache = def._r || (def._r = {}), R = cache[key] || (cache[key] = raster(def, v));
  const { part, val } = R, parts = def.parts, S = SRC[o.source || def.source], shift = .25 + (o.shadow === undefined ? .36 : o.shadow) * 1.7;
  const px = new Array(w * h).fill(null), rim = new Uint8Array(w * h), filled = (x, y) => (x >= 0 && y >= 0 && x < w && y < h) ? part[y * w + x] >= 0 : !!o.bleed;
  const edge = (x, y) => (filled(x + 1, y) ? 0 : 1) | (filled(x - 1, y) ? 0 : 2) | (filled(x, y - 1) ? 0 : 4) | (filled(x, y + 1) ? 0 : 8);
  if (o.dark) { const sh = o.dark === true ? 2.7 : o.dark, li = o.line === undefined ? 1 : o.line;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, p = part[i]; if (p < 0) continue; const m = parts[p].m; let c;
      if (m === 'void') c = '#030204'; else if (m === 'glow') c = S.glow;
      else { const ramp = m === 'src' ? S.ramp : RAMP[m], t = Math.floor(val[i] + (bay(x, y) - .5) * .55 - sh), a = x + 1 < w ? part[i + 1] : -1, d = y + 1 < h ? part[i + w] : -1;
        c = t >= 0 ? ramp[Math.min(4, t + 2)] : (li >= 0 && ((a >= 0 && a !== p) || (d >= 0 && d !== p))) ? ramp[li] : ACC[m] ? ramp[ACC[m] - 1] : '#08060b'; }
      px[i] = c; if (m !== 'glow') rim[i] = edge(x, y); }
    return { w, h, k, px, rim, base: def.base === undefined ? 134 : def.base }; }
  if (o.gild) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, p = part[i]; if (p < 0) continue; const m = parts[p].m, a = x + 1 < w ? part[i + 1] : -1, c = y + 1 < h ? part[i + w] : -1;
      px[i] = m === 'glow' ? o.gild[2] : m === 'gold' ? o.gild[1] : ((a >= 0 && a !== p) || (c >= 0 && c !== p)) ? o.gild[0] : '#08060b'; rim[i] = edge(x, y); }
    return { w, h, k, px, rim, base: def.base === undefined ? 134 : def.base }; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, p = part[i]; if (p < 0) continue; const m = parts[p].m; let c;
    if (m === 'void') c = '#050406'; else if (m === 'glow') c = S.glow;
    else { const tv = val[i] + (bay(x, y) - .5) * .55 - shift, t = Math.floor(tv), ramp = m === 'src' ? S.ramp : RAMP[m]; c = t < 0 ? '#08060b' : ramp[Math.min(4, t)]; }
    if (m !== 'glow') rim[i] = edge(x, y);
    px[i] = c; }
  return { w, h, k, px, rim, base: def.base === undefined ? 134 : def.base };
}
// put a layer on a background. Dark edges that stand against a dark part of the background catch the light.
function stage(bg, fig, o = {}) {
  const W = bg.w, H = bg.h, out = o.into || bg.px.slice(), gy = bg.gy || H, ox = o.x === undefined ? Math.round((W - fig.w) / 2) : o.x, oy = o.y === undefined ? gy - Math.round(fig.base * fig.k) : o.y;
  const rc = o.rim || bg.rim, thr = lum(rc) * .7, dark = (X, Y) => { if (X < 0 || Y < 0 || X >= W || Y >= H) return false; const c = bg.px[Y * W + X]; return !c || lum(c) < thr; };
  for (let y = 0; y < fig.h; y++) for (let x = 0; x < fig.w; x++) { const i = y * fig.w + x; let c = fig.px[i]; if (!c) continue; const X = ox + x, Y = oy + y; if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
    const r = fig.rim[i]; if (r && o.rim !== false) c = (Y < (o.rimTo === undefined ? gy - 3 : o.rimTo) && ((r & 1 && dark(X + 1, Y)) || (r & 2 && dark(X - 1, Y)) || (r & 4 && dark(X, Y - 1)))) ? (o.fade && bay(X, Y) > 1.3 - Y / gy ? DEEP : rc) : DEEP;
    out[Y * W + X] = c; }
  if (bg.fore && !o.into && o.fore !== false) bg.fore(out);
  return { w: W, h: H, px: out };
}

// ---------- backgrounds ----------
function n2(seed) { const hs = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 2246822519); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), a = hs(xi, yi), b = hs(xi + 1, yi), c = hs(xi, yi + 1), d = hs(xi + 1, yi + 1); return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy; }; }
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// light as a number from 0 to 1 for every pixel, dithered into a deep tone and the five tones of the sky
function paintI(W, H, K, I) { const deep = darker(K[0], .5), px = new Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const lv = Math.floor(I(x, y) * 6 + (bay(x, y) - .5) * .95); px[y * W + x] = lv <= 0 ? deep : K[Math.min(4, lv - 1)]; }
  return px; }
// silhouettes are drawn as canvas paths and stamped onto the pixels they cover
let _sc; function stamp(px, W, H, col, draw) { if (!_sc) _sc = document.createElement('canvas'); _sc.width = W; _sc.height = H; const g = _sc.getContext('2d', { willReadFrequently: true }); g.fillStyle = g.strokeStyle = '#000'; draw(g);
  const d = g.getImageData(0, 0, W, H).data, f = typeof col === 'function' ? col : null; for (let i = 0; i < W * H; i++) if (d[i * 4 + 3] >= 128) px[i] = f ? f(i % W, i / W | 0, px[i]) : col; }
const poly = (g, pts, W, G) => { g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0] * W, q[1] * G) : g.moveTo(q[0] * W, q[1] * G)); g.closePath(); g.fill(); };
const ground = (px, W, H, top, col) => { for (let x = 0; x < W; x++) for (let y = Math.max(0, Math.round(top(x))); y < H; y++) px[y * W + x] = col || '#07050a'; };
const ridge = (px, W, H, top, col, fog, depth) => { for (let x = 0; x < W; x++) { const t = Math.max(0, Math.round(top(x))); for (let y = t; y < H; y++) px[y * W + x] = bay(x, y) < clamp((y - t - 2) / depth, 0, 1) * .8 ? fog : col; } };
const DEEP = '#07050a';
const BG = {
  // the first look: a disc of light on black
  disc(W, H, sky) { const K = SKY[sky], G = H - 11, cx = W / 2, cy = H * .36, rad = W * .46, px = new Array(W * H).fill(null);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (y >= G) { px[y * W + x] = '#060407'; continue; } const d = Math.hypot(x + .5 - cx, y + .5 - cy); if (d > rad) continue; const t = (.25 + .75 * (1 - d / rad)) * 5 + (bay(x, y) - .5); if (t >= .35) px[y * W + x] = K[clamp(Math.floor(t), 0, 4)]; }
    return { w: W, h: H, px, rim: K[1], gy: G }; },
  // an eclipse: a thin ring of light
  ring(W, H, sky) { const K = SKY[sky], G = H - 11, cx = W / 2, cy = H * .36, rad = W * .45, px = new Array(W * H).fill(null);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (y >= G) { px[y * W + x] = '#060407'; continue; } const d = Math.hypot(x + .5 - cx, y + .5 - cy) / rad, v = d > 1 ? .5 * Math.exp(-(d - 1) * 9) : d > .86 ? 1 : .1 + .12 * d, t = v * 5 + (bay(x, y) - .5); if (t >= .6) px[y * W + x] = K[clamp(Math.floor(t), 0, 4)]; }
    return { w: W, h: H, px, rim: K[2], gy: G }; },
  // a disc with rays, as on the Fate cards
  rays(W, H, sky) { const K = SKY[sky], G = H - 11, cx = W / 2, cy = H * .36, rad = W * .36, px = new Array(W * H).fill(null);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (y >= G) { px[y * W + x] = '#060407'; continue; } const d = Math.hypot(x + .5 - cx, y + .5 - cy);
      if (d < rad) { const t = (.35 + .65 * (1 - d / rad)) * 5 + (bay(x, y) - .5); px[y * W + x] = K[clamp(Math.floor(t), 0, 4)]; } else if (d < rad + 1.5) px[y * W + x] = K[2];
      else if (d > rad + 6 && d < rad * 1.62 && Math.abs((((Math.atan2(y - cy, x - cx) / Math.PI * 12) % 1) + 1) % 1 - .5) < .055) px[y * W + x] = K[1]; }
    return { w: W, h: H, px, rim: K[2], gy: G }; },
  // open sky, brightest at the horizon
  sky(W, H, sky, seed) { const K = SKY[sky], G = H - 11, n = noise1(seed || 3), px = paintI(W, H, K, (x, y) => .05 + .95 * Math.pow(clamp(y / G, 0, 1), 1.3));
    ground(px, W, H, x => G - 1 - n(x * .05) * 3); return { w: W, h: H, px, rim: K[2], gy: G }; },
  // a low sun or moon behind the figure, hills in front of it
  sun(W, H, sky, seed) { const K = SKY[sky], G = H - 11, n = noise1(seed || 5), cx = W * .5, cy = G * .64, r = Math.min(W * .41, G * .5);
    const px = paintI(W, H, K, (x, y) => { const d = Math.hypot(x - cx, y - cy); return d < r ? .86 + .14 * (1 - d / r) : .07 + .4 * Math.pow(clamp(y / G, 0, 1), 1.5) + .3 * Math.exp(-(d - r) / (r * .22)); });
    ridge(px, W, H, x => G * .87 - n(x * .035 + 9) * G * .06, K[1], K[2], 12); ground(px, W, H, x => G - 1 - n(x * .06) * 3); return { w: W, h: H, px, rim: K[3], gy: G }; },
  // indoors: a tall window in a dark wall
  arch(W, H, sky, seed) { const K = SKY[sky], G = H - 11, m = n2(seed || 7), cx = W / 2, hw = W * .3, cy0 = H * .42, bot = G - H * .07, top = cy0 - Math.sqrt(3) * hw;
    const inA = (x, y) => { const dx = x + .5 - cx; if (Math.abs(dx) > hw || y > bot) return false; return !(y < cy0 && Math.hypot(x + .5 - (dx >= 0 ? cx - hw : cx + hw), y + .5 - cy0) > 2 * hw); };
    const px = paintI(W, H, K, (x, y) => inA(x, y) ? (Math.abs(x - cx) < 1.2 || Math.abs(y - cy0 - H * .12) < 1 ? .2 : .44 + .56 * clamp((y - top) / (bot - top), 0, 1)) : y >= G ? .05 + .5 * sstep(1.5, .3, Math.abs(x - cx) / hw) * (1 - (y - G) / 16) : .03 + .12 * m(x * .09, y * .09) - ((y % 17) < 1 ? .06 : 0) + (inA(x + 3, y) || inA(x - 3, y) || inA(x, y + 3) ? .22 : 0));
    return { w: W, h: H, px, rim: K[2], gy: G }; },
  // broken walls against the sky
  ruin(W, H, sky, seed) { const K = SKY[sky], G = H - 11, n = noise1(seed || 11), px = paintI(W, H, K, (x, y) => .06 + .88 * Math.pow(clamp(y / G, 0, 1), 1.4));
    ridge(px, W, H, x => G * .9 - n(x * .03 + 4) * G * .05, K[1], K[2], 10);
    stamp(px, W, H, K[0], g => { poly(g, [[.62, 1.1], [.62, .4], [.6, .4], [.6, .36], [.63, .36], [.63, .38], [.66, .38], [.66, .36], [.69, .36], [.69, .38], [.72, .38], [.72, .34], [.74, .37], [.74, 1.1]], W, G); });
    stamp(px, W, H, DEEP, g => { poly(g, [[0, 1.1], [0, .2], [.05, .18], [.07, .26], [.12, .24], [.14, .44], [.2, .385], [.27, .37], [.3, .4], [.24, .44], [.19, .52], [.17, 1.1]], W, G);
      poly(g, [[.84, 1.1], [.84, .5], [.82, .48], [.82, .45], [.93, .45], [.93, .48], [.91, .5], [.91, 1.1]], W, G); poly(g, [[.91, 1.1], [.91, .72], [.96, .7], [1, .64], [1, 1.1]], W, G); });
    ground(px, W, H, x => G - 1 - n(x * .09) * 4); return { w: W, h: H, px, rim: K[3], gy: G }; },
  // a dead wood in fog
  wood(W, H, sky, seed) { const K = SKY[sky], G = H - 11, r = rng(seed || 13), m = n2(seed || 13), px = paintI(W, H, K, (x, y) => .3 + .4 * Math.pow(clamp(y / G, 0, 1), 1.2) + .08 * m(x * .03, y * .02));
    const trunks = (col, n, w0, w1, br) => stamp(px, W, H, col, g => { for (let i = 0; i < n; i++) { const x = (i + .15 + r() * .7) * W / n, w = w0 + r() * (w1 - w0), lean = (r() - .5) * w * 1.5; g.beginPath(); g.moveTo(x - w / 2, G + 2); g.lineTo(x - w / 2 + lean, -2); g.lineTo(x + w / 2 * .7 + lean, -2); g.lineTo(x + w / 2, G + 2); g.fill();
      for (let b = 0; b < br; b++) { const y = G * (.08 + r() * .5), dir = r() < .5 ? -1 : 1, len = (8 + r() * 26) * W / 176; g.lineWidth = Math.max(1, w * .28); g.beginPath(); g.moveTo(x + lean * (1 - y / G), y); g.lineTo(x + dir * len * .7, y - len * .55); g.lineTo(x + dir * len, y - len * 1.1); g.stroke(); } } });
    trunks(K[2], Math.round(W / 20), 2, 4, 0); trunks(K[1], Math.round(W / 34), 4, 8, 2); trunks(DEEP, Math.max(2, Math.round(W / 80)), 11, 17, 3);
    ground(px, W, H, x => G - 1); return { w: W, h: H, px, rim: K[3], gy: G, fore: out => { for (let y = G - 20; y < H; y++) for (let x = 0; x < W; x++) if (bay(x, y) < clamp((y - G + 20) / 30, 0, .62) * (.5 + m(x * .03, y * .2))) out[y * W + x] = K[2]; } }; },
  // a town burning on the horizon
  fire(W, H, sky, seed) { const K = SKY[sky], G = H - 11, r = rng(seed || 17), m = n2(seed || 17), hz = G * .86;
    const px = paintI(W, H, K, (x, y) => { let v = .02 + .2 * Math.pow(clamp(y / G, 0, 1), 3) + .98 * Math.exp(-Math.pow((y - hz) / (H * .12), 2)); if (y < hz) v *= 1 - .7 * sstep(.4, .75, m(x * .022, y * .016)) * sstep(hz, hz * .45, y); return v; });
    const roofs = []; for (let x = -4; x < W; ) { const w = (12 + r() * 16) * W / 176 * (W > 250 ? .55 : 1), hh = 7 + r() * 10; roofs.push([x, w, hh, r()]); x += w + r() * 6; }
    stamp(px, W, H, (x, y) => (y + x * .3) % 5 < 1.2 ? K[3] : K[4], g => roofs.forEach(([x, w, hh, f]) => { if (f < .62) return; const t = hz - hh - 6; g.beginPath(); g.moveTo(x + w * .2, t + 4); g.lineTo(x + w * .34, t - 12 - f * 14); g.lineTo(x + w * .5, t - 3); g.lineTo(x + w * .64, t - 16 - f * 8); g.lineTo(x + w * .84, t + 4); g.fill(); }));
    stamp(px, W, H, DEEP, g => roofs.forEach(([x, w, hh, f]) => { g.beginPath(); g.moveTo(x, G); g.lineTo(x, hz - hh); g.lineTo(x + w / 2, hz - hh - 7 - f * 4); g.lineTo(x + w, hz - hh); g.lineTo(x + w, G); g.fill(); if (f > .8) g.fillRect(x + w * .6, hz - hh - 18, 3, 14); }));
    for (let i = 0; i < W * .45; i++) { const x = r() * W | 0, y = hz * (.25 + r() * .65) | 0; px[y * W + x] = r() < .4 ? K[4] : K[3]; }
    ground(px, W, H, x => G - 2); return { w: W, h: H, px, rim: K[3], gy: G }; },
  // fog, a pale sun, the ground half gone
  mist(W, H, sky, seed) { const K = SKY[sky], G = H - 11, m = n2(seed || 19), n = noise1(seed || 19), sx = W * .66, sy = H * .19, sr = Math.max(8, W * .075);
    const px = paintI(W, H, K, (x, y) => { const d = Math.hypot(x - sx, y - sy); return d < sr ? .9 : .4 + .1 * m(x * .02, y * .045) + .07 * y / G + .22 * Math.exp(-(d - sr) / (sr * 1.6)); });
    ridge(px, W, H, x => G * .8 - n(x * .11) * G * .05 - n(x * .4) * 3, K[1], K[2], 26); ground(px, W, H, x => G - 1 - n(x * .05) * 2, K[0]);
    return { w: W, h: H, px, rim: K[3], gy: G, fore: out => { for (let y = G - 30; y < H; y++) for (let x = 0; x < W; x++) if (m(x * .014 + 40, y * .17) > .5 && bay(x, y) < .2 + .6 * clamp((y - G + 30) / 34, 0, 1)) out[y * W + x] = K[2]; } }; },
  // heavy cloud, a rift of light, rain
  storm(W, H, sky, seed) { const K = SKY[sky], G = H - 11, m = n2(seed || 23), n = noise1(seed || 23), r = rng(seed || 23), fbm = (x, y) => m(x, y) * .6 + m(x * 2.1 + 7, y * 2.1 + 3) * .3 + m(x * 4.3, y * 4.3) * .1;
    const px = paintI(W, H, K, (x, y) => (.14 + .42 * Math.pow(clamp(y / G, 0, 1), 2.2) + .6 * Math.exp(-Math.pow((y - G * .84) / (H * .045), 2))) * (1 - .86 * sstep(.36, .66, fbm(x * .018, y * .03)) * sstep(G * .95, G * .6, y)));
    ridge(px, W, H, x => G * .9 - n(x * .04) * G * .04, K[0], K[1], 8);
    for (let i = 0; i < W * .55; i++) { const x = r() * W, y = r() * G * .95, len = 4 + r() * 5; for (let j = 0; j < len; j++) { const X = Math.round(x - j * .4), Y = Math.round(y + j); if (X >= 0 && X < W && Y < G) { const c = px[Y * W + X]; if (lum(c) < lum(K[2])) px[Y * W + X] = K[1]; } } }
    ground(px, W, H, x => G - 1 - n(x * .07) * 3); return { w: W, h: H, px, rim: K[2], gy: G }; },
  // after the battle
  field(W, H, sky, seed) { const K = SKY[sky], G = H - 11, n = noise1(seed || 29), r = rng(seed || 29), top = x => G - 3 - n(x * .035) * 6, px = paintI(W, H, K, (x, y) => .08 + .9 * Math.pow(clamp(y / G, 0, 1), 1.6));
    ridge(px, W, H, x => G * .9 - n(x * .02 + 3) * G * .04, K[1], K[2], 9);
    const pikes = (col, cnt, l0, l1, lw) => stamp(px, W, H, col, g => { g.lineWidth = lw; for (let i = 0; i < cnt; i++) { const x = (i + r()) * W / cnt, a = (r() - .5) * .8, len = (l0 + r() * (l1 - l0)) * G / 235, x2 = x + Math.sin(a) * len, y2 = top(x) - Math.cos(a) * len; g.beginPath(); g.moveTo(x, top(x) + 3); g.lineTo(x2, y2); g.stroke();
      if (r() < .3) { g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 + 9, y2 + 3); g.lineTo(x2 + 3, y2 + 5); g.lineTo(x2 + 8, y2 + 9); g.lineTo(x2 + .6, y2 + 9); g.fill(); } } });
    pikes(K[0], Math.round(W / 26), 18, 40, 1); pikes(DEEP, Math.round(W / 22), 36, 104, 1.5);
    stamp(px, W, H, DEEP, g => { g.lineWidth = 1; for (let i = 0; i < W / 30; i++) { const x = r() * W, y = G * (.1 + r() * .4), s = 2 + r() * 2; g.beginPath(); g.moveTo(x - s, y - s * .6); g.lineTo(x, y); g.lineTo(x + s, y - s * .7); g.stroke(); }
      for (let i = 0; i < W / 40; i++) { const x = r() * W; g.beginPath(); g.ellipse(x, top(x) + 1, 5 + r() * 5, 3 + r() * 2, 0, Math.PI, 0); g.fill(); } });
    ground(px, W, H, top); return { w: W, h: H, px, rim: K[3], gy: G }; },
  // graves on a hill under the moon
  graves(W, H, sky, seed) { const K = SKY[sky], G = H - 11, r = rng(seed || 31), n = noise1(seed || 31), mx = W * .3, my = H * .2, mr = Math.max(9, Math.min(W * .12, H * .14)), top = x => G - 3 - 10 * Math.exp(-Math.pow((x - W * .55) / (W * .45), 2)) - n(x * .05) * 3;
    const px = paintI(W, H, K, (x, y) => { const d = Math.hypot(x - mx, y - my); return d < mr ? .96 : .04 + .3 * Math.pow(clamp(y / G, 0, 1), 2) + .4 * Math.exp(-(d - mr) / (mr * 1.1)); });
    ridge(px, W, H, x => G * .9 - n(x * .025 + 8) * G * .05, K[0], K[1], 8);
    stamp(px, W, H, DEEP, g => { const cnt = Math.round(W / 24); for (let i = 0; i < cnt; i++) { const x = (i + .2 + r() * .6) * W / cnt; if (Math.abs(x - W / 2) < W * .1 && W < 250) continue; const hh = 9 + r() * 15, ww = hh * .55; g.save(); g.translate(x, top(x) + 2); g.rotate((r() - .5) * .32);
        if (r() < .3) { g.beginPath(); g.moveTo(-ww * .5, 0); g.lineTo(-ww * .5, -hh * .6); g.arc(0, -hh * .6, ww * .5, Math.PI, 0); g.lineTo(ww * .5, 0); g.fill(); } else { g.fillRect(-1, -hh, 2.4, hh); g.fillRect(-ww / 2, -hh * .74, ww, 2.4); } g.restore(); }
      const tx = W * .9, ty = top(tx); g.lineWidth = 4; g.beginPath(); g.moveTo(tx, ty + 4); g.lineTo(tx - 3, G * .62); g.lineTo(tx - 9, G * .4); g.stroke(); g.lineWidth = 2; g.beginPath(); g.moveTo(tx - 3, G * .62); g.lineTo(tx + 9, G * .46); g.lineTo(tx + 10, G * .36); g.moveTo(tx - 7, G * .48); g.lineTo(tx - 20, G * .4); g.lineTo(tx - 24, G * .31); g.moveTo(tx - 9, G * .4); g.lineTo(tx - 5, G * .27); g.stroke(); });
    ground(px, W, H, top); return { w: W, h: H, px, rim: K[2], gy: G }; },
  // stars, a thin moon, mountains
  night(W, H, sky, seed) { const K = SKY[sky], G = H - 11, r = rng(seed || 37), n = noise1(seed || 37), px = paintI(W, H, K, (x, y) => .03 + .34 * Math.pow(clamp(y / G, 0, 1), 2.4));
    for (let i = 0; i < W * .5; i++) { const x = r() * W | 0, y = r() * G * .75 | 0; px[y * W + x] = r() < .25 ? K[4] : K[2]; }
    const mx = W * .72, my = H * .15, mr = Math.max(6, W * .05); for (let y = -mr; y <= mr; y++) for (let x = -mr; x <= mr; x++) if (x * x + y * y <= mr * mr && (x - mr * .5) * (x - mr * .5) + (y + mr * .2) * (y + mr * .2) > mr * mr * .8) px[Math.round(my + y) * W + Math.round(mx + x)] = K[4];
    ridge(px, W, H, x => G * .78 - n(x * .022 + 5) * G * .16 - n(x * .09) * G * .03, K[0], K[1], 22); ridge(px, W, H, x => G * .92 - n(x * .04 + 20) * G * .06, darker(K[0], .7), K[0], 8);
    ground(px, W, H, x => G - 1 - n(x * .06) * 3); return { w: W, h: H, px, rim: K[2], gy: G }; },
  // a keep on a rise, a few windows lit
  keep(W, H, sky, seed) { const K = SKY[sky], G = H - 11, n = noise1(seed || 41), r = rng(seed || 41), cx = W * .62, cy = G * .6, sr = G * .3, base = G * .8;
    const px = paintI(W, H, K, (x, y) => { const d = Math.hypot(x - cx, y - cy); return d < sr ? .9 : .06 + .5 * Math.pow(clamp(y / G, 0, 1), 1.6) + .25 * Math.exp(-(d - sr) / (sr * .4)); });
    ridge(px, W, H, x => G * .88 - n(x * .02 + 2) * G * .07, K[1], K[2], 12);
    const u = G / 121; stamp(px, W, H, DEEP, g => { const x0 = W * .44, bx = (x, y, w, h) => g.fillRect(Math.round(x0 + x * u), Math.round(base - y * u), Math.round(w * u), Math.round(y * u) + 30), cren = (x, y, w) => { for (let k = 0; k < w; k += 4) g.fillRect(Math.round(x0 + (x + k) * u), Math.round(base - (y + 2) * u), Math.round(2 * u), Math.round(2 * u) + 1); };
      bx(0, 44, 13, 0); cren(0, 44, 13); bx(13, 22, 26, 0); cren(13, 22, 26); bx(36, 34, 11, 0); cren(36, 34, 11); bx(-16, 14, 16, 0); cren(-16, 14, 16); bx(47, 12, 22, 0); cren(47, 12, 22); g.beginPath(); g.moveTo(x0 - 60 * u, G + 4); g.lineTo(x0 - 16 * u, base - 4 * u); g.lineTo(x0 + 70 * u, base - 2 * u); g.lineTo(x0 + 120 * u, G + 4); g.fill(); });
    [[5, 34], [6, 20], [40, 24], [24, 12]].forEach(([x, y]) => { const X = Math.round(W * .44 + x * u), Y = Math.round(base - y * u); px[Y * W + X] = K[4]; px[(Y + 1) * W + X] = K[4]; });
    ground(px, W, H, x => G - 1 - n(x * .06) * 3); return { w: W, h: H, px, rim: K[3], gy: G }; },
  // a gallows on a bare hill
  gallows(W, H, sky, seed) { const K = SKY[sky], G = H - 11, n = noise1(seed || 43), r = rng(seed || 43), top = x => G - 4 - 16 * Math.exp(-Math.pow((x - W * .6) / (W * .3), 2)) - n(x * .05) * 3, u = G / 121;
    const px = paintI(W, H, K, (x, y) => .1 + .82 * Math.pow(clamp(y / G, 0, 1), 1.5));
    ridge(px, W, H, x => G * .9 - n(x * .02 + 6) * G * .05, K[1], K[2], 9);
    stamp(px, W, H, DEEP, g => { const x = W * .6, y = top(x); g.fillRect(x, y - 52 * u, 3 * u, 56 * u); g.fillRect(x - 30 * u, y - 52 * u, 33 * u, 3 * u); g.lineWidth = 2 * u; g.beginPath(); g.moveTo(x + 1, y - 40 * u); g.lineTo(x - 12 * u, y - 51 * u); g.stroke();
      g.lineWidth = 1; g.beginPath(); g.moveTo(x - 22 * u, y - 50 * u); g.lineTo(x - 22 * u, y - 36 * u); g.stroke(); g.beginPath(); g.ellipse(x - 22 * u, y - 32 * u, 2.6 * u, 4 * u, 0, 0, 7); g.stroke();
      for (let i = 0; i < 5; i++) { const bx = W * (.08 + r() * .84), by = G * (.12 + r() * .35), s = 2 + r() * 2; g.beginPath(); g.moveTo(bx - s, by - s * .6); g.lineTo(bx, by); g.lineTo(bx + s, by - s * .7); g.stroke(); }
      g.fillRect(x - 3 * u, y - 55 * u, 5 * u, 3 * u); g.beginPath(); g.moveTo(x - 4 * u, y - 55 * u); g.lineTo(x - 1 * u, y - 59 * u); g.lineTo(x + 3 * u, y - 55 * u); g.fill(); });
    ground(px, W, H, top); return { w: W, h: H, px, rim: K[3], gy: G }; },
};
// a square of dark with a disc in the colour of the thing's rank
BG.tile = (W, H, sky) => { const K = SKY[sky], cx = W / 2, cy = H / 2, rad = W * .42, px = new Array(W * H).fill(null);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.hypot(x + .5 - cx, y + .5 - cy); if (d > rad) continue; const t = (.3 + .7 * (1 - d / rad) * (1.15 - .3 * y / H)) * 5 + (bay(x, y) - .5); if (t >= .35) px[y * W + x] = K[clamp(Math.floor(t), 0, 4)]; }
  for (let i = 0; i < W; i++) px[i] = px[(H - 1) * W + i] = px[i * W] = px[i * W + W - 1] = K[1];
  return { w: W, h: H, px, rim: K[3], gy: H }; };
// the face of a Fate card: a pale disc, a ruled border
BG.card = (W, H, sky) => { const K = SKY[sky], G = H - 30, cx = W / 2, cy = H * .37, rad = W * .4, px = new Array(W * H).fill('#0b0810');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.hypot(x + .5 - cx, y + .5 - cy); if (d < rad) { const t = (.5 + .5 * (1 - d / rad)) * 5 + (bay(x, y) - .5); px[y * W + x] = K[clamp(Math.floor(t), 1, 4)]; } else if (d < rad + 1.5) px[y * W + x] = K[2];
    else { const a = Math.atan2(y - cy, x - cx), ray = Math.abs(((a / Math.PI * 12) % 1 + 1) % 1 - .5) < .06 && d < rad * 1.5 && d > rad + 5; if (ray) px[y * W + x] = K[1]; } }
  const line = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) px[y * W + x] = c; };
  const box = (i, c) => { line(i, i, W - 1 - i, i, c); line(i, H - 1 - i, W - 1 - i, H - 1 - i, c); line(i, i, i, H - 1 - i, c); line(W - 1 - i, i, W - 1 - i, H - 1 - i, c); };
  box(0, K[2]); box(1, K[2]); box(4, K[1]); line(5, G + 9, W - 6, G + 9, K[1]); line(5, G + 10, W - 6, H - 6, '#0b0810');
  return { w: W, h: H, px, rim: K[2], gy: G + 9 }; };
// a finished picture as a canvas, one picture pixel to one screen pixel
const show = (img, cls) => { const c = toCanvas(img, 1); c.className = cls || 'px'; return c; };
