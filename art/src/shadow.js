// Gravitas shadow play: the look of the first draft, kept small on purpose.
// A dark shape, two tones of light where an edge turns towards it, a disc of colour behind, and nothing drawn at the feet.
// Depends on gen.js (rasteriser, palettes) and, for the newer figures, on pix.js and dark-cast.js.
SRC.ash = { ramp: ['#141416', '#2b2b30', '#4b4b53', '#74747e', '#a9a9b2'], glow: '#eeeef2' };

// the four figures and six things of the first draft, unchanged
const FIG0 = {
  wanderer: { w:48, h:64, source:'rune', name:'Wanderer', parts:[
    { m:'cloth', d:'M17 15C13 18 11 26 10 40L8 62L40 62L38 40C37 26 35 18 31 15Z' },
    { m:'src', d:'M21 16L27 16L29 62L19 62Z', b:-0.4 },
    { m:'gold', d:'M20 34h8v2h-8Z' },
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
  knight: { w:48, h:64, source:'blood', name:'Sworn knight', parts:[
    { m:'steel', d:'M17.5 44h5.5v15h-5.5Z', b:-0.3 },
    { m:'steel', d:'M25 44h5.5v15h-5.5Z', b:-0.5 },
    { m:'leather', d:'M17.5 59h6v3h-6Z' }, { m:'leather', d:'M24.5 59h6v3h-6Z' },
    { m:'src', d:'M18 17L30 17L31.5 47L16.5 47Z' },
    { m:'leather', d:'M17.5 31h13v2h-13Z' },
    { m:'gold', d:'M23 30.5h2v3h-2Z' },
    { m:'steel', d:'M12.5 18h4.5v14h-4.5Z' }, { m:'steel', d:'M31 18h4.5v14h-4.5Z', b:-0.4 },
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
  wraith: { w:48, h:64, source:'pact', name:'Creditor wraith', parts:[
    { m:'src', d:'M17 15C12 20 10 30 9 42L7 56L11 51L13 60L17 52L20 62L24 53L28 62L31 52L35 60L37 51L41 56L39 42C38 30 36 20 31 15Z', b:-1.1 },
    { m:'void', d:'M22 17L26 17L27.5 46L24 52L20.5 46Z' },
    { m:'src', d:'M16 18L8 26L6 34L10 33L13 28L18 25Z', b:-0.6 },
    { m:'src', d:'M32 18L40 26L42 34L38 33L35 28L30 25Z', b:-0.9 },
    { m:'bone', s:1, d:'M6.5 34L5.5 39M8 34L8 40.5M9.5 33.5L10.5 39' },
    { m:'bone', s:1, d:'M41.5 34L42.5 39M40 34L40 40.5M38.5 33.5L37.5 39' },
    { m:'src', d:'M24 2C18 4 17 9 17.5 16L30.5 16C31 9 30 4 24 2Z', b:-0.5 },
    { m:'void', d:'M24 6C21 6 20.2 10 20.5 14.5L27.5 14.5C27.8 10 27 6 24 6Z' },
    { m:'glow', d:'M21.5 10h1.6v1.4h-1.6Z' }, { m:'glow', d:'M25 10h1.6v1.4h-1.6Z' },
  ]},
  horned: { w:48, h:64, source:'wild', name:'The Horned One', parts:[
    { m:'leather', s:1.5, d:'M38.5 13L37.5 62' },
    { m:'src', d:'M16 17C11 21 9 30 9 42L8 62L40 62L39 42C39 30 37 21 32 17Z', b:-0.7 },
    { m:'src', d:'M16 30L20 28L22 62L13 62Z', b:-1.2 },
    { m:'src', d:'M32 19L37.5 26L39.5 30L35.5 31.5L30.5 26Z', b:-0.3 },
    { m:'bone', d:'M36.5 29h3v3h-3Z', b:-0.5 },
    { m:'fur', d:'M13.5 18C16 14 32 14 34.5 18L35.5 24C30 27.5 18 27.5 12.5 24Z', b:0.4 },
    { m:'bone', s:1.5, d:'M21.5 7C19 5.5 16 5.8 13 1.5M18.5 5.4L18 1M16 5L11 6.5' },
    { m:'bone', s:1.5, d:'M26.5 7C29 5.5 32 5.8 35 1.5M29.5 5.4L30 1M32 5L37 6.5' },
    { m:'bone', d:'M24 5C20.5 5 19.5 8 20 11L22 19L24 21L26 19L28 11C28.5 8 27.5 5 24 5Z', b:0.3 },
    { m:'void', d:E(22, 10.5, 1.1, 1.5) }, { m:'void', d:E(26, 10.5, 1.1, 1.5) },
    { m:'void', d:'M23.5 16h1v3.5h-1Z' },
    { m:'glow', d:E(38.5, 11, 2, 2) },
  ]},
};
const ITEM0 = {
  sword: { w:32, h:32, source:'rune', name:'Longsword', parts:[
    { m:'steel', d:'M27 3L29 5L12 22L10 20Z', b:0.2 }, { m:'steel', d:'M27 3L28 4L11 21L10 20Z', b:1.6 },
    { m:'steel', d:'M26.5 3.5L30 2L28.5 5.5Z', b:1 },
    { m:'gold', d:'M7 17L15 25L13.5 26.5L5.5 18.5Z', b:0.4 },
    { m:'leather', d:'M9 21L11 23L6 28L4 26Z' },
    { m:'gold', d:E(4, 28, 1.9, 1.9), b:0.3 },
  ]},
  flask: { w:32, h:32, source:'blood', name:'Draught', parts:[
    { m:'steel', d:'M13 6h6v8h-6Z', b:0.6 },
    { m:'src', d:'M13 12L19 12L19 15C24 17 26 21 26 24C26 28 22 30 16 30C10 30 6 28 6 24C6 21 8 17 13 15Z', b:0.5 },
    { m:'leather', d:'M13 2.5h6v4h-6Z' },
    { m:'gold', d:'M12.5 11h7v1.6h-7Z' },
    { m:'glow', d:'M10 20h1.2v3h-1.2Z' },
  ]},
  skull: { w:32, h:32, source:'divine', name:'Relic skull', parts:[
    { m:'bone', d:'M10 17L22 17L21 28L11 28Z', b:-0.3 },
    { m:'bone', d:E(16, 13, 9, 9), b:0.3 },
    { m:'void', d:E(12.4, 14.5, 2.6, 2.9) }, { m:'void', d:E(19.6, 14.5, 2.6, 2.9) },
    { m:'void', d:'M16 17.5L17.4 20.6L14.6 20.6Z' },
    { m:'void', s:0.9, d:'M13.5 24V28M16 24V28M18.5 24V28' },
    { m:'glow', d:'M16 5.5L17.6 8.3L16 11L14.4 8.3Z' },
  ]},
  amulet: { w:32, h:32, source:'pact', name:'Amulet', parts:[
    { m:'gold', s:1.2, d:'M7 2C7 13 12 16 16 18C20 16 25 13 25 2', b:-0.4 },
    { m:'gold', d:E(16, 22, 6, 7), b:0.2 },
    { m:'src', d:E(16, 22, 3.8, 4.8), b:0.8 },
    { m:'void', d:E(16, 22, 1.1, 2.6) },
    { m:'glow', d:'M13.6 19.6h1.2v1.6h-1.2Z' },
  ]},
  tome: { w:32, h:32, source:'wild', name:'Tome', parts:[
    { m:'bone', d:'M8 5h18v24h-18Z', b:-0.2 },
    { m:'leather', d:'M7 4h18v24h-18Z' },
    { m:'cloth', d:'M5 4h3v24h-3Z', b:0.4 },
    { m:'gold', d:'M25 4v6l-6-6Z' }, { m:'gold', d:'M25 28v-6l-6 6Z' },
    { m:'src', d:'M16.5 10L21 16L16.5 22L12 16Z', b:1 },
    { m:'void', d:'M16.5 13L18.8 16L16.5 19L14.2 16Z' },
    { m:'glow', d:'M16 15.5h1v1h-1Z' },
  ]},
  runestone: { w:32, h:32, source:'rune', name:'Warding stone', parts:[
    { m:'stone', d:'M9 6L20 4L26 10L27 22L21 29L10 28L5 20L5 11Z' },
    { m:'glow', s:1.3, d:'M16 9V24M16 12L21 9M16 16L11 12M12.5 21L20 21' },
  ]},
};

// two more in the manner of the first four: few parts, large shapes
FIG0.king = { w:48, h:64, source:'pact', name:'The Crown', parts:[
  { m:'src', d:'M14 18C9 22 8 32 8 44L7 62L41 62L40 44C40 32 39 22 34 18Z', b:-0.6 },
  { m:'src', d:'M19 20L29 20L30.5 62L17.5 62Z', b:-0.1 },
  { m:'gold', d:'M23 22h2v40h-2Z', b:0.2 },
  { m:'bone', d:'M12 19C15 15 33 15 36 19L37 26C31 29.5 17 29.5 11 26Z', b:0.1 },
  { m:'gold', d:E(24, 27.5, 2.2, 2.2), b:0.6 },
  { m:'gold', s:1.3, d:'M11.5 22L11.5 54' }, { m:'gold', d:E(11.5, 19.6, 2.3, 2.3), b:0.7 },
  { m:'bone', d:'M9.8 36h3.6v3.6h-3.6Z', b:0.3 },
  { m:'gold', d:E(36.5, 37.4, 3.5, 3.5), b:0.5 }, { m:'gold', d:'M36 30.4h1v3.8h-1Z', b:0.9 }, { m:'gold', d:'M34.9 31.6h3.2v1h-3.2Z', b:0.9 },
  { m:'bone', d:'M34.4 40.4h4.4v2.6h-4.4Z', b:0.2 },
  { m:'bone', d:'M24 6C21 6 20 8.6 20.2 11.4L21.6 16L24 18L26.4 16L27.8 11.4C28 8.6 27 6 24 6Z', b:-0.7 },
  { m:'void', d:'M21.4 10h2v1.1h-2Z' }, { m:'void', d:'M24.6 10h2v1.1h-2Z' },
  { m:'bone', d:'M20.6 12.8L27.4 12.8L26.6 18L24 21.4L21.4 18Z', b:0.2 },
  { m:'gold', d:'M19.4 7.6L19.4 2.2L21.8 4.9L24 1.1L26.2 4.9L28.6 2.2L28.6 7.6Z', b:0.6 },
]};
FIG0.widow = { w:48, h:64, source:'ash', name:'The Widow', parts:[
  { m:'src', d:'M17 20C13 26 11.5 36 11 46L9.5 62L38.5 62L37 46C36.5 36 35 26 31 20Z', b:-0.8 },
  { m:'src', d:'M16 24L20 23L22 33L20 37L15.5 35Z', b:0.1 }, { m:'src', d:'M32 24L28 23L26 33L28 37L32.5 35Z', b:-0.2 },
  { m:'gold', d:'M20.5 31L27.5 31L28.5 34L27 40.5L21 40.5L19.5 34Z', b:0.4 }, { m:'gold', d:'M22 29h4v2h-4Z', b:0.7 }, { m:'gold', d:E(24, 28.3, 1.1, 1.1), b:0.9 },
  { m:'bone', d:'M18.8 35h3.4v3h-3.4Z', b:0.4 }, { m:'bone', d:'M25.8 35h3.4v3h-3.4Z', b:0.2 },
  { m:'src', d:'M24 3C17.5 3 15.5 9 15.5 15C15.5 20 13.6 25 12.6 31L18 27.5L20.5 21.5L27.5 21.5L30 27.5L35.4 31C34.4 25 32.5 20 32.5 15C32.5 9 30.5 3 24 3Z', b:0.3 },
  { m:'void', d:'M24 6.5C21 6.5 20.2 9.6 20.5 13L22 17.5L24 19L26 17.5L27.5 13C27.8 9.6 27 6.5 24 6.5Z' },
  { m:'bone', d:'M22.2 13.2L25.8 13.2L25.2 16.8L24 17.9L22.8 16.8Z', b:0.3 },
]};

// Most of a figure takes the colour of the light behind it. A few materials keep a colour of their own.
const OWN = { steel: 'steel', glass: 'steel', gold: 'gold', bone: 'bone', linen: 'bone', skin: 'bone' };
// what stands behind: how much light at each point, from 0 to 1, or -1 for none
const BACK = {
  disc: (W, H, y0 = .36) => (x, y) => { const d = Math.hypot(x + .5 - W / 2, y + .5 - H * y0) / (W * .45); return d > 1 ? -1 : 1 - d; },
  // an arched niche, as for a statue: light at the head, gone at the feet
  niche: (W, H) => { const hw = W * .43, cy = H * .07 + hw; return (x, y) => { const dx = x + .5 - W / 2, yy = y + .5; if (Math.abs(dx) > hw || (yy < cy && Math.hypot(dx, yy - cy) > hw)) return -1;
    return Math.max(0, 1.04 - yy / H * 1.02) * (1 - .3 * (dx / hw) * (dx / hw)); }; },
  // a tall oval that runs off the sides of the frame
  glow: (W, H) => (x, y) => { const d = Math.hypot((x + .5 - W / 2) / (W * .7), (y + .5 - H * .36) / (H * .62)); return d > 1 ? -1 : 1 - d; },
  // a square for a thing: a border, and light gathered behind the middle
  tile: (W, H) => (x, y) => { const e = Math.min(x, y, W - 1 - x, H - 1 - y); if (e < 2) return -1; if (e < 3) return .12;
    return Math.max(0, 1 - Math.hypot(x + .5 - W / 2, y + .5 - H * .47) / (W * .68)); },
  // the whole frame, light falling from above
  panel: (W, H) => (x, y) => { const e = Math.min(x, y, W - 1 - x, H - 1 - y); return e < 2 ? -1 : e < 3 ? .12 : Math.max(0, 1 - (y + .5) / H * 1.08) * (1 - .25 * Math.abs(x + .5 - W / 2) / (W / 2)); },
};
function shadowPlay(def, o = {}) {
  const W = o.w || 96, H = o.h || 128, k = o.k || Math.min(W / def.w, H / def.h), fade = o.fade === undefined ? .8 : o.fade, R = o.R || Math.max(3, Math.round(W * (o.item ? 1 / 8 : 1 / 12)));
  const v = { k, zoom: 1, rot: 0, cx: def.cx === undefined ? def.w / 2 : def.cx, cy: def.h / 2 + (o.dy || 0), taper: 0, ow: W, oh: H, R };
  const key = 'sp' + JSON.stringify(v), cache = def._r || (def._r = {}), Rr = cache[key] || (cache[key] = raster(def, v)), { part, val } = Rr, parts = def.parts;
  const S = SRC[o.source || def.source], px = new Array(W * H).fill(null), back = (typeof o.back === 'function' ? o.back : BACK[o.back || 'niche'](W, H, o.discY)), bs = Math.max(1, Math.round(W / 48));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const I = back(x, y); if (I < 0) continue; const t = I * 2.4 + .4 + (bay(x / bs | 0, y / bs | 0) - .5) * .9; if (t >= .2) px[y * W + x] = S.ramp[clamp(Math.floor(t) + 1, 1, 3)]; }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, p = part[i]; if (p < 0) continue; const m = parts[p].m, b = parts[p].b || 0;
    // the light of the first draft: the same slope, fading towards the ground
    const lit = (val[i] - 2.4 + .7 * y / H - b) * (4.6 / 4.8) + 2.4 - fade * y / H + b + (o.lift || 0), ramp = o.own !== false && OWN[m] ? RAMP[OWN[m]] : S.ramp;
    px[i] = m === 'glow' ? S.glow : m === 'void' ? '#040305' : lit >= 3.5 ? ramp[4] : lit >= 2.95 ? ramp[2] : '#0a080d'; }
  return { w: W, h: H, px };
}
// fit: the scale and the shift that stand a figure on the floor of its frame, with a little air above the head
function fit(def, W, H, max = 1.05) {
  const k0 = W / def.w, v = { k: k0 * .8, zoom: 1, rot: 0, cx: def.cx === undefined ? def.w / 2 : def.cx, cy: def.h / 2, taper: 0, ow: W, oh: H, R: 3 }, { part } = raster(def, v);
  let y0 = H, y1 = -1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (part[y * W + x] >= 0) { if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const top = (y0 - H / 2) / v.k + def.h / 2, bot = (y1 + 1 - H / 2) / v.k + def.h / 2, floor = Math.round(H / 32), air = Math.round(H / 40);
  const k = Math.min(max * k0, (H - floor - air) / (bot - top));
  return { k, dy: bot - (H - floor - H / 2) / k - def.h / 2 };
}
// a picture at its own small size, enlarged by whole pixels on the page
function chunky(img, scale) { const c = toCanvas(img, 1); c.className = 'px'; c.style.width = img.w * scale + 'px'; c.style.height = img.h * scale + 'px'; return c; }
