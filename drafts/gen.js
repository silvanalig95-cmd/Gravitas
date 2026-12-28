// Gravitas art generator (draft): shapes in, lit pixel art out. Shared by the draft pages.
const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v => (v + 0.5) / 16);
const bay = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const RAMP = {
  steel:  ['#14171e','#272e3a','#4a5466','#7f899b','#c3cad4'],
  cloth:  ['#0f0c13','#1c1723','#2e2739','#463c54','#675b79'],
  leather:['#150f0b','#291d15','#453122','#684b34','#8f6f4e'],
  gold:   ['#2c1d0b','#573c12','#8a661f','#bd9636','#e8cd78'],
  bone:   ['#24211c','#4b463e','#7d7767','#b0a994','#ddd7c4'],
  stone:  ['#121215','#222328','#383a41','#565962','#7d818c'],
  fur:    ['#110d0a','#211812','#36281e','#4f3c2c','#6a543f'],
  glass:  ['#10161a','#1d292e','#31454a','#55706f','#94b0ab'],
};
const SRC = {
  blood:  { ramp:['#21080d','#47111b','#751e2c','#a5313f','#d35e64'], glow:'#ff9a86' },
  pact:   { ramp:['#120b1d','#25173b','#3f2c61','#644690','#9675c6'], glow:'#dcc0ff' },
  divine: { ramp:['#2a200d','#554116','#886b27','#ba9842','#e2cd88'], glow:'#fff4c8' },
  wild:   { ramp:['#0b1811','#162e1f','#254b33','#40704a','#74a46f'], glow:'#c2f5a8' },
  rune:   { ramp:['#0a111f','#16253c','#273e64','#436190','#7697c8'], glow:'#bfe0ff' },
};
const SKY = {
  moon:  ['#111d30','#1f3557','#3f6590','#8fb0cc','#dbe6ea'],
  ember: ['#2a0b10','#5e1822','#9c3530','#d0703a','#f0b866'],
  witch: ['#1a1030','#33205a','#5e3a86','#9a5fa6','#dba6c4'],
  moss:  ['#0e2016','#1c3b27','#3c6238','#7f9148','#d2cc80'],
  gold:  ['#2a1e0c','#5a4216','#93702a','#c9a548','#f4e4a8'],
  ash:   ['#141318','#26252c','#45444c','#75737a','#b5b1ac'],
  dawn:  ['#6f7fa8','#a99ab8','#e0b0a0','#f4d4a4','#fdf0cc'],
  noon:  ['#4a7fbd','#6f9fd0','#9cc0e0','#c8deec','#eef4ee'],
  autumn:['#b8794e','#d69a5e','#ecc084','#f6dcae','#fcf0d8'],
};
const E = (cx, cy, rx, ry) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;

const FIG = {
  wanderer: { w:48, h:64, source:'rune', parts:[
    { m:'cloth', d:'M17 15C13 18 11 26 10 40L8 62L40 62L38 40C37 26 35 18 31 15Z' },
    { m:'cloth', d:'M12 40L14.5 39L13.5 62L9 62Z', b:-0.5 }, { m:'cloth', d:'M33.5 39L36 40L39 62L34.5 62Z', b:-0.7 },
    { m:'src', d:'M21 16L27 16L29 62L19 62Z', b:0.2 },
    { m:'leather', d:'M20 34h8v2h-8Z' }, { m:'gold', d:'M23 33.6h2v2.8h-2Z', b:0.4 },
    { m:'steel', d:'M23 31h2v27l-1 3l-1-3Z', b:0.3 },
    { m:'steel', d:'M23 31h1v27h-1Z', b:1.7 },
    { m:'gold', d:'M19.5 29h9v2h-9Z', b:0.4 },
    { m:'leather', d:'M23 23h2v6h-2Z' },
    { m:'gold', d:E(24, 22.5, 1.5, 1.5) },
    { m:'cloth', d:'M15 18L19 17L23 24L22 29L16 28Z', b:0.5 },
    { m:'cloth', d:'M33 18L29 17L25 24L26 29L32 28Z', b:0.2 },
    { m:'leather', d:'M21.5 25h5v4h-5Z', b:0.4 },
    { m:'cloth', d:'M24 3C18.5 3 17 9 17.5 16L30.5 16C31 9 29.5 3 24 3Z', b:0.5 },
    { m:'void', d:'M24 6C21 6 20.2 10 20.5 14.5L27.5 14.5C27.8 10 27 6 24 6Z' },
  ]},
  back: { w:48, h:64, source:'rune', parts:[
    { m:'leather', s:1.5, d:'M37.5 12L36.5 62' },
    { m:'cloth', d:'M17 15C13 18 11 26 10 40L8 62L40 62L38 40C37 26 35 18 31 15Z' },
    { m:'cloth', d:'M19 38L23 37L24 62L16 62Z', b:-0.6 }, { m:'cloth', d:'M27 37L31 39L34 62L26 62Z', b:-0.4 },
    { m:'leather', s:2, d:'M13.5 45L33 19', b:-0.3 },
    { m:'leather', d:'M17 27C17 24.5 31 24.5 31 27L31 36C31 39 17 39 17 36Z', b:0.3 },
    { m:'leather', s:0.9, d:'M17.5 31.5h13', b:1.2 }, { m:'gold', d:'M23 30.3h2v2.4h-2Z' },
    { m:'fur', d:'M16 22C18 20 30 20 32 22L32 26C28 24.6 20 24.6 16 26Z', b:0.5 },
    { m:'gold', s:1.5, d:'M33 19L35.6 15.4', b:0.5 }, { m:'gold', s:1.1, d:'M31.4 15.8L36.2 19.4', b:0.3 },
    { m:'cloth', d:'M31 18L35 22L38 30L34.5 31L30 25Z', b:0.3 },
    { m:'leather', d:'M35.5 29h3v3h-3Z', b:0.5 },
    { m:'cloth', d:'M24 3C18.5 3 17 9 17.5 16L30.5 16C31 9 29.5 3 24 3Z', b:0.5 },
    { m:'cloth', s:0.8, d:'M24 4.5L24 15', b:-0.7 },
  ]},
  knight: { w:48, h:64, source:'blood', parts:[
    { m:'steel', d:'M17.5 44h5.5v15h-5.5Z', b:-0.3 }, { m:'steel', d:'M25 44h5.5v15h-5.5Z', b:-0.5 },
    { m:'steel', d:'M17.2 50h6v2.4h-6Z', b:0.5 }, { m:'steel', d:'M24.8 50h6v2.4h-6Z', b:0.2 },
    { m:'leather', d:'M17 59h6.5v3h-6.5Z' }, { m:'leather', d:'M24.5 59h6.5v3h-6.5Z' },
    { m:'src', d:'M18 17L30 17L31.5 47L16.5 47Z' },
    { m:'src', d:'M22.5 33L25.5 33L26.5 47L21.5 47Z', b:-0.8 },
    { m:'leather', d:'M17.5 31h13v2h-13Z' }, { m:'gold', d:'M23 30.5h2v3h-2Z' },
    { m:'gold', d:'M23.5 20h1v8h-1Z', b:0.3 }, { m:'gold', d:'M21.5 22.5h5v1h-5Z', b:0.3 },
    { m:'steel', d:'M12.5 18h4.5v14h-4.5Z' }, { m:'steel', d:'M31 18h4.5v14h-4.5Z', b:-0.4 },
    { m:'steel', d:'M12.2 24.5h5.1v2h-5.1Z', b:0.6 },
    { m:'steel', d:E(14.5, 18, 4, 3.3), b:0.5 }, { m:'steel', d:E(33.5, 18, 4, 3.3), b:0.1 },
    { m:'steel', d:'M12 31h5v4h-5Z', b:0.3 },
    { m:'steel', d:'M21 13.5h6v3h-6Z', b:-0.6 },
    { m:'steel', d:'M24 4C20.5 4 19.5 7 19.5 10L19.5 14L28.5 14L28.5 10C28.5 7 27.5 4 24 4Z', b:0.5 },
    { m:'void', d:'M21 8.5h6v1.5h-6Z' }, { m:'void', d:'M23.5 10h1v3.5h-1Z' },
    { m:'gold', d:'M10.5 35h8v1.6h-8Z', b:0.4 },
    { m:'steel', d:'M13.5 36.6h2v20l-1 3l-1-3Z', b:0.3 }, { m:'steel', d:'M13.5 36.6h1v20h-1Z', b:1.7 },
    { m:'steel', d:'M29 21L41 21L41 33C41 40 37 44 35 46C33 44 29 40 29 33Z', b:0.3 },
    { m:'src', d:'M30.5 22.5L39.5 22.5L39.5 33C39.5 39 36.5 42 35 43.5C33.5 42 30.5 39 30.5 33Z', b:0.3 },
    { m:'gold', d:'M34.5 25h1v14h-1Z', b:0.6 }, { m:'gold', d:'M32 29.5h6v1h-6Z', b:0.6 },
  ]},
  wraith: { w:48, h:64, source:'pact', parts:[
    { m:'src', d:'M17 15C12 20 10 30 9 42L7 56L11 51L13 60L17 52L20 62L24 53L28 62L31 52L35 60L37 51L41 56L39 42C38 30 36 20 31 15Z', b:-0.3 },
    { m:'src', d:'M12 36L15 34L16 52L13 59L11 51Z', b:-1 }, { m:'src', d:'M33 34L36 36L37 51L35 59L32 52Z', b:-1.2 },
    { m:'void', d:'M22 17L26 17L27.5 46L24 52L20.5 46Z' },
    { m:'bone', s:0.8, d:'M21.5 24h5M21.3 27.5h5.4M21.2 31h5.6M21.3 34.5h5.4', b:-1.2 },
    { m:'src', d:'M16 18L8 26L6 34L10 33L13 28L18 25Z', b:0.2 },
    { m:'src', d:'M32 18L40 26L42 34L38 33L35 28L30 25Z', b:-0.2 },
    { m:'bone', s:1, d:'M6.5 34L5.5 39M8 34L8 40.5M9.5 33.5L10.5 39' },
    { m:'bone', s:1, d:'M41.5 34L42.5 39M40 34L40 40.5M38.5 33.5L37.5 39' },
    { m:'gold', s:0.9, d:'M19 17.5C21 20 27 20 29 17.5', b:0.2 },
    { m:'src', d:'M24 2C18 4 17 9 17.5 16L30.5 16C31 9 30 4 24 2Z', b:0.3 },
    { m:'void', d:'M24 6C21 6 20.2 10 20.5 14.5L27.5 14.5C27.8 10 27 6 24 6Z' },
    { m:'glow', d:'M21.5 10h1.6v1.4h-1.6Z' }, { m:'glow', d:'M25 10h1.6v1.4h-1.6Z' },
  ]},
  horned: { w:48, h:64, source:'wild', parts:[
    { m:'leather', s:1.5, d:'M38.5 13L37.5 62' },
    { m:'src', d:'M16 17C11 21 9 30 9 42L8 62L40 62L39 42C39 30 37 21 32 17Z', b:-0.2 },
    { m:'src', d:'M16 30L20 28L22 62L13 62Z', b:-0.9 }, { m:'src', d:'M27 28L31 30L34 62L26 62Z', b:-0.6 },
    { m:'src', d:'M32 19L37.5 26L39.5 30L35.5 31.5L30.5 26Z', b:0.2 },
    { m:'bone', d:'M36.5 29h3v3h-3Z', b:-0.5 },
    { m:'fur', d:'M13.5 18C16 14 32 14 34.5 18L35.5 24C30 27.5 18 27.5 12.5 24Z', b:0.6 },
    { m:'bone', s:0.9, d:'M20 24.5L20 28M24 25.5L24 29.5M28 24.5L28 28', b:-0.3 },
    { m:'bone', s:1.5, d:'M21.5 7C19 5.5 16 5.8 13 1.5M18.5 5.4L18 1M16 5L11 6.5' },
    { m:'bone', s:1.5, d:'M26.5 7C29 5.5 32 5.8 35 1.5M29.5 5.4L30 1M32 5L37 6.5' },
    { m:'bone', d:'M24 5C20.5 5 19.5 8 20 11L22 19L24 21L26 19L28 11C28.5 8 27.5 5 24 5Z', b:0.3 },
    { m:'void', d:E(22, 10.5, 1.1, 1.5) }, { m:'void', d:E(26, 10.5, 1.1, 1.5) },
    { m:'void', d:'M23.5 16h1v3.5h-1Z' },
    { m:'glow', d:E(38.5, 11, 2, 2) },
  ]},
};
const ITEM = {
  sword: { w:32, h:32, source:'rune', parts:[
    { m:'steel', d:'M27 3L29 5L12 22L10 20Z', b:0.2 }, { m:'steel', d:'M27 3L28 4L11 21L10 20Z', b:1.6 },
    { m:'steel', d:'M26.5 3.5L30 2L28.5 5.5Z', b:1 },
    { m:'steel', d:'M17.6 12.6L18.4 13.4L16.4 15.4L15.6 14.6Z', b:-2 },
    { m:'gold', d:'M7 17L15 25L13.5 26.5L5.5 18.5Z', b:0.4 },
    { m:'leather', d:'M9 21L11 23L6 28L4 26Z' },
    { m:'leather', s:0.7, d:'M8.6 23.4L7.4 22.2M7 25L5.8 23.8', b:1.2 },
    { m:'gold', d:E(4, 28, 1.9, 1.9), b:0.3 },
  ]},
  flask: { w:32, h:32, source:'wild', parts:[
    { m:'glass', d:'M13.5 6h5v8h-5Z', b:0.4 },
    { m:'glass', d:'M13.5 12L18.5 12L18.5 15C23 17 25 20.5 25 23.5C25 27.5 21.5 29.5 16 29.5C10.5 29.5 7 27.5 7 23.5C7 20.5 9 17 13.5 15Z', b:0.3 },
    { m:'src', d:'M8.2 20.5L23.8 20.5C24.6 21.5 25 22.5 25 23.5C25 27.5 21.5 29.5 16 29.5C10.5 29.5 7 27.5 7 23.5C7 22.5 7.4 21.5 8.2 20.5Z', b:0.8 },
    { m:'leather', d:'M13.5 2.5h5v4h-5Z' },
    { m:'leather', s:0.8, d:'M13 11.6h6', b:0.8 },
    { m:'glow', d:'M10.4 22.5h1v2.4h-1Z' },
  ]},
  skull: { w:32, h:32, source:'divine', parts:[
    { m:'bone', d:'M10.5 17L21.5 17L20.5 27.5L11.5 27.5Z', b:-0.3 },
    { m:'bone', d:'M16 4C10 4 7.5 8.5 7.5 13C7.5 16.5 9 19 11 20.5L21 20.5C23 19 24.5 16.5 24.5 13C24.5 8.5 22 4 16 4Z', b:0.3 },
    { m:'void', d:E(12.4, 14.5, 2.5, 2.8) }, { m:'void', d:E(19.6, 14.5, 2.5, 2.8) },
    { m:'void', d:'M16 17.5L17.3 20.4L14.7 20.4Z' },
    { m:'void', s:0.8, d:'M13.5 24V27.5M16 24V27.5M18.5 24V27.5' },
    { m:'void', s:0.6, d:'M19 5.5L20.5 8L19.8 10.5' },
    { m:'glow', d:'M16 6.5L17.2 8.6L16 10.7L14.8 8.6Z' },
  ]},
  amulet: { w:32, h:32, source:'pact', parts:[
    { m:'gold', s:1, d:'M7 2C7 13 12 16 16 18C20 16 25 13 25 2', b:-0.4 },
    { m:'gold', d:'M16 15L22 22L16 29.5L10 22Z', b:0.2 },
    { m:'src', d:'M16 17.5L20 22L16 27L12 22Z', b:1 },
    { m:'void', d:E(16, 22, 0.9, 2.4) },
    { m:'glow', d:'M14 20.4h1v1.2h-1Z' },
  ]},
  runestone: { w:32, h:32, source:'rune', parts:[
    { m:'stone', d:'M9 6L20 4L26 10L27 22L21 29L10 28L5 20L5 11Z' },
    { m:'stone', d:'M20 4L26 10L27 22L21 29L20 17Z', b:-0.8 },
    { m:'glow', s:1.1, d:'M14 9V24M14 12L18.5 9M14 16L9.5 12M10.5 21L17.5 21' },
  ]},
};

// ---------- rasterise + light (k = resolution multiplier) ----------
// which part covers each pixel (-1 = empty)
function partMap(def, v) {
  const k = v.k, w = v.ow, h = v.oh, parts = def.parts;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d', { willReadFrequently:true });
  const part = new Int16Array(w * h).fill(-1);
  parts.forEach((p, i) => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.translate(w / 2, h / 2); g.rotate(v.rot); g.scale(k * v.zoom, k * v.zoom); g.translate(-v.cx, -v.cy);
    const path = new Path2D(p.d);
    if (p.s) { g.lineWidth = p.s; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(path); } else g.fill(path);
    const d = g.getImageData(0, 0, w, h).data, th = p.s ? 90 : 128;
    for (let j = 0; j < w * h; j++) if (d[j * 4 + 3] >= th) part[j] = i;
  });
  if (v.taper) { const src = part.slice(); for (let y = 0; y < h; y++) { const sc = 1 + v.taper * (y / h - 0.5);
    for (let x = 0; x < w; x++) { const sx = Math.round(w / 2 + (x + 0.5 - w / 2) / sc - 0.5); part[y * w + x] = (sx < 0 || sx >= w) ? -1 : src[y * w + sx]; } } }
  return part;
}
function raster(def, v) {
  const w = v.ow, h = v.oh, parts = def.parts, part = partMap(def, v);
  const R = v.R || 4, Hm = new Float32Array(w * h), val = new Float32Array(w * h);   // the bevel grows with the picture, so a larger picture keeps the same light
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? -1 : part[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const p = at(x, y); if (p < 0) continue; let best = R + 1;
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) if (at(x + dx, y + dy) !== p) { const dd = Math.hypot(dx, dy); if (dd < best) best = dd; }
    const t = Math.min(1, (best - 0.5) / R); Hm[y * w + x] = Math.sqrt(1 - (1 - t) * (1 - t));
  }
  const L = [-0.45, -0.65, 0.61], K = 2.4 * R / 4;
  const hh = (x, y, p) => at(x, y) === p ? Hm[y * w + x] : 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const p = at(x, y); if (p < 0) continue;
    const nx = -(hh(x + 1, y, p) - hh(x - 1, y, p)) / 2 * K, ny = -(hh(x, y + 1, p) - hh(x, y - 1, p)) / 2 * K;
    const len = Math.hypot(nx, ny, 1), I = (nx * L[0] + ny * L[1] + L[2]) / len;
    val[y * w + x] = (I - L[2]) * 4.8 + 2.4 - (y / h) * 0.7 + (parts[p].b || 0);
  }
  return { w, h, part, val };
}
function backdropFn(kind, w, h) {
  const cx = w / 2;
  if (kind === 'disc') { const cy = h * 0.36, rad = w * 0.46; return (x, y) => { const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy); return d > rad ? -1 : 0.25 + 0.75 * (1 - d / rad); }; }
  if (kind === 'ring') { const cy = h * 0.36, rad = w * 0.46; return (x, y) => { const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy); if (d > rad) return -1; const t = d / rad; return t > 0.78 ? 0.5 + (1 - Math.abs(t - 0.89) / 0.11) * 0.5 : 0.1 + t * 0.22; }; }
  if (kind === 'arch') { const hw = w * 0.37, cy0 = h * 0.5, bot = h * 0.97, top = cy0 - Math.sqrt(3) * hw; return (x, y) => { const dx = x + 0.5 - cx; if (Math.abs(dx) > hw || y > bot) return -1;
    if (y < cy0 && Math.hypot(x + 0.5 - (dx >= 0 ? cx - hw : cx + hw), y + 0.5 - cy0) > 2 * hw) return -1; return 0.12 + clamp((y - top) / (bot - top), 0, 1) * 0.88; }; }
  if (kind === 'sky') return (x, y) => 0.09 + 0.9 * (y / h);
  if (kind === 'mist') return (x, y) => clamp((y / h) * 1.3 - 0.25, 0, 1) * 0.92;
  return () => -1;
}
// returns { w, h, px } where px holds a colour string or null per pixel
function shade(def, o = {}) {
  const k = o.k || 1, v = { k, zoom: o.zoom || 1, rot: (o.rot || 0) * Math.PI / 180, cx: o.cx === undefined ? def.w / 2 : o.cx, cy: o.cy === undefined ? def.h / 2 : o.cy, taper: o.taper || 0, ow: o.ow || def.w * k, oh: o.oh || def.h * k };
  const key = JSON.stringify(v), cache = def._r || (def._r = {}), R = cache[key] || (cache[key] = raster(def, v));
  const { w, h, part, val } = R, parts = def.parts, S = SRC[o.source || def.source];
  const sky = SKY[o.sky || 'moon'], bd = backdropFn(o.backdrop || 'none', w, h);
  const shift = 0.25 + (o.shadow === undefined ? 0.5 : o.shadow) * 1.7;
  const px = new Array(w * h).fill(null);
  const bg = (x, y) => { const I = bd(x, y); if (I < 0) return null; const t = I * 5 + (bay(x, y) - 0.5) * 1.0; return t < 0.35 ? null : sky[clamp(Math.floor(t), 0, 4)]; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) px[y * w + x] = bg(x, y);
  if (o.ground) { const gy = o.ground === true ? Math.round(62 * k) : o.ground; for (let y = gy; y < h; y++) for (let x = 0; x < w; x++) px[y * w + x] = o.groundColor || '#060407'; }
  const filled = (x, y) => x >= 0 && y >= 0 && x < w && y < h && part[y * w + x] >= 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, p = part[i]; if (p < 0) continue;
    const m = parts[p].m; let c;
    if (m === 'void') c = o.day ? '#1c161c' : '#050406'; else if (m === 'glow') c = S.glow;
    else { const tv = val[i] + (bay(x, y) - 0.5) * 0.55 - shift, t = Math.floor(tv), ramp = m === 'src' ? S.ramp : RAMP[m];
      c = t < 0 ? (o.day ? ramp[0] : '#08060b') : ramp[Math.min(4, t)];
      if (tv < 1.2 && o.rim !== false) { // back rim on the shadow side, only where nothing bright is behind
        for (const [dx, dy] of (o.rimColor ? [[1, 0], [-1, 0], [0, -1]] : [[1, 0], [0, 1], [-1, 0], [0, -1]])) { if (o.rimColor && y > h * 0.72) break; const nx = x + dx, ny = y + dy; if (!filled(nx, ny) && nx >= 0 && ny >= 0 && nx < w && ny < h && px[ny * w + nx] === null) { c = o.rimColor || sky[1]; break; } }
      }
    }
    px[i] = c;
  }
  return { w, h, px };
}
function toCanvas(img, scale) {
  const c = document.createElement('canvas'); c.width = img.w * scale; c.height = img.h * scale; const g = c.getContext('2d');
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) { const col = img.px[y * img.w + x]; if (col) { g.fillStyle = col; g.fillRect(x * scale, y * scale, scale, scale); } }
  return c;
}
function noise1(seed) {
  const h = i => { let n = Math.imul(i, 374761393) + Math.imul(seed, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  return x => { const i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f); return h(i) + (h(i + 1) - h(i)) * s; };
}
function scene(seed, P, feature, W, H) {
  const r = rng(seed), n1 = noise1(seed), buf = new Array(W * H);
  const set = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < H) buf[y * W + x] = c; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const t = y / (H * 0.72) * (P.sky.length - 1) + (bay(x, y) - 0.5) * 0.95; buf[y * W + x] = P.sky[clamp(Math.floor(t), 0, P.sky.length - 1)]; }
  if (P.stars) for (let i = 0; i < 50; i++) set(r() * W, r() * H * 0.5, r() < 0.3 ? P.stars[1] : P.stars[0]);
  const mx = W * (0.5 + r() * 0.35), my = 12 + r() * 8, mr = P.moonR || 7;
  for (let y = -mr; y <= mr; y++) for (let x = -mr; x <= mr; x++) { if (x * x + y * y > mr * mr) continue; if (P.crescent && (x - 4) * (x - 4) + (y + 1) * (y + 1) < mr * mr * 0.8) continue;
    set(mx + x, my + y, (x * 0.5 + y * 0.7 > mr * 0.45) ? P.moon[1] : P.moon[0]); }
  if (P.cloud) for (let c = 0; c < 5; c++) { const cx = r() * W, cy = 5 + r() * H * 0.3;
    for (let b = 0; b < 4; b++) { const bx = cx + (b - 1.5) * 7 + r() * 4, rx = 6 + r() * 8, ry = 2 + r() * 2.5;
      for (let y = -ry; y <= 1; y++) for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1) set(bx + x, cy + y, y > -1 ? P.cloud[1] : P.cloud[0]); } }
  const n = 4;
  for (let i = 0; i < n; i++) {
    const base = H * (0.5 + 0.125 * i), amp = 11 - 2 * i, fq = 0.028 + 0.012 * i, off = 100 + i * 57.3;
    const top = []; for (let x = 0; x < W; x++) top[x] = Math.round(base - (n1(x * fq + off) * amp + n1(x * fq * 2.9 + off * 2) * amp * 0.4) + amp * 0.6);
    const col = P.ridge[i];
    for (let x = 0; x < W; x++) for (let y = top[x]; y < H; y++) { const depth = y - top[x], fog = i < n - 1 ? clamp((depth - 2) / 11, 0, 1) * 0.85 : 0; buf[y * W + x] = bay(x, y) < fog ? P.fog : col; }
    const F = feature[i]; if (!F) continue;
    if (F === 'keep') { const x0 = Math.round(W * (0.52 + r() * 0.2)), g0 = Math.min(top[x0], top[x0 + 8], top[x0 + 20]);
      const box = (x, y, w, h) => { for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) set(xx, yy, col); };
      box(x0, g0 - 25, 10, 31); for (const k of [0, 4, 8]) box(x0 + k, g0 - 27, 2, 2);
      box(x0 + 10, g0 - 10, 20, 16); for (let k = 10; k < 30; k += 4) box(x0 + k, g0 - 12, 2, 2);
      box(x0 + 28, g0 - 17, 8, 23); for (const k of [28, 31, 34]) box(x0 + k, g0 - 19, 2, 2);
      box(x0 - 12, g0 - 6, 12, 12); for (let k = -12; k < 0; k += 4) box(x0 + k, g0 - 8, 2, 2);
      set(x0 + 4, g0 - 18, P.window); set(x0 + 5, g0 - 18, P.window); set(x0 + 31, g0 - 10, P.window); set(x0 + 18, g0 - 4, P.window); set(x0 + 4, g0 - 9, P.window); }
    if (F === 'pines') for (let x = 2 + r() * 4; x < W; x += 3 + r() * 6) { const hgt = 6 + Math.floor(r() * 8), xi = Math.round(x), g0 = top[clamp(xi, 0, W - 1)] + 1;
      for (let k = 0; k <= hgt; k++) { const hw = Math.floor(k / 2.6 + (k % 3 === 2 ? 1 : 0)); for (let d = -hw; d <= hw; d++) set(xi + d, g0 - hgt + k, col); } }
    if (F === 'stones') { let x = Math.round(W * (0.5 + r() * 0.1));
      for (let k = 0; k < 6; k++) { const wd = 2 + Math.floor(r() * 3), hgt = 8 + Math.floor(r() * 9), g0 = top[clamp(x, 0, W - 1)] + 1;
        for (let yy = g0 - hgt; yy < g0; yy++) for (let xx = x; xx < x + wd; xx++) set(xx, yy, col);
        if (k === 2) for (let xx = x - 1; xx < x + 9; xx++) { set(xx, g0 - hgt - 1, col); set(xx, g0 - hgt - 2, col); }
        x += wd + 3 + Math.floor(r() * 5); } }
  }
  return { w: W, h: H, px: buf };
}
const PALS = {
  dusk:  { sky:['#191225','#34203c','#63304a','#a04c44','#d98a4c','#efc070'], moon:['#f6e3a6','#e8c476'], moonR:6, ridge:['#55304a','#3a2240','#24162e','#110b17'], fog:'#8a4a55', window:'#ffd67a' },
  night: { sky:['#060912','#0a111f','#101c31','#182a47','#24405f'], stars:['#7f93ad','#dfe9f2'], moon:['#e3ebf1','#b4c3d1'], moonR:7, crescent:true, ridge:['#1b2f49','#132238','#0b1626','#050911'], fog:'#2d4a69', window:'#ffd67a' },
  morning:{ sky:['#7fa6c9','#a2c0d8','#c6d8e0','#e4dcc4','#f4dea8'], moon:['#fff8dc','#f8e4a0'], moonR:5, cloud:['#f4f2ea','#d6dce0'], ridge:['#a3bac4','#7f9f98','#557a60','#2f4c36'], fog:'#dce6e0', window:'#3a2a1c' },
  noon:   { sky:['#4f86c0','#6fa2d2','#96bfe0','#c2dcea','#e6f0ec'], moon:['#fffbe8','#fdf0b8'], moonR:5, cloud:['#fbfaf4','#d9e2e8'], ridge:['#8fb0c4','#6f9a8a','#4c7d4f','#2c5230'], fog:'#d6e6e6', window:'#3a2a1c' },
  autumn: { sky:['#b8794e','#d69a5e','#ecc084','#f6dcae','#fcf0d8'], moon:['#fff4d0','#f6d488'], moonR:6, cloud:['#fbeed4','#e6c8a0'], ridge:['#b89474','#9a6c46','#7a4c2c','#3f2a1c'], fog:'#f2dcb8', window:'#2a1a10' },
  red:   { sky:['#090507','#16090d','#290f16','#41161d','#5a2126'], stars:['#6b3a3a','#b88a7a'], moon:['#d24a42','#a52f33'], moonR:9, ridge:['#32141b','#220e14','#15090d','#080405'], fog:'#55202a', window:'#ffd67a' },
};

// paste a shaded figure onto a scene buffer
function composite(sc, fg, ox, oy) { for (let y = 0; y < fg.h; y++) for (let x = 0; x < fg.w; x++) { const c = fg.px[y * fg.w + x]; if (c && oy + y >= 0 && oy + y < sc.h && ox + x >= 0 && ox + x < sc.w) sc.px[(oy + y) * sc.w + ox + x] = c; } return sc; }
