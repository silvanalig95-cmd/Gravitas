/* Gravitas — drafts of a frame system for painted pictures. Still pictures for choosing a look; nothing here is part of the game.
   This file holds what every sheet shares: where the pictures are, the toning of a picture (baked once into a canvas),
   the painting of a picture into its field, and the markup of a card, a frame and the small parts of the interface.

   The pictures are read from where they lie and are never copied: the finished ones from art/final of this repository,
   the trial paintings from the scratchpad of the session that made these drafts (another place: ?scratch=file:///...).

   Toning uses nothing but drawing and blending on a canvas (no reading of points), so it also works on a page opened from a file,
   and it runs once for each picture: nothing here is a CSS filter, nothing is worked out again while something moves. */
(function () {
'use strict';
const Q = new URLSearchParams(location.search);
const HERE = document.currentScript.src.replace(/[^/]*$/, '');
const REPO = new URL('../../', HERE).href;
const SCRATCH = Q.get('scratch') || 'file:///tmp/claude-0/s/798157045424/scratchpad/';
const trial = (dir, name, kind) => `${SCRATCH}${dir}/${name}_${kind}_flux1-dev_01_00001_.png`;

// cut: what is trimmed from the file, in its own points [left, top, right, bottom] (a painted margin, bars down the sides).
// at: where the subject is, as shares of the kept picture: a field of another shape keeps that point.
// head: where a figure's head is; hz: how far a head-and-shoulders cut goes in.
const PICS = {
  'hero/sworn': { src: REPO + 'art/final/hero/sworn.jpg', at: [.5, .42], head: [.5, .22], hz: 2.1 },
  'hero/sellsword': { src: REPO + 'art/final/hero/sellsword.jpg', at: [.52, .42], head: [.55, .2], hz: 2.1 },
  'hero/penitent': { src: REPO + 'art/final/hero/penitent.jpg', at: [.55, .42], head: [.57, .18], hz: 2.1 },
  'place/market-town': { src: REPO + 'art/final/place/market-town.jpg', at: [.62, .5] },
  // the finished card pictures and places (art/final/card, art/final/place); any other 'final/<class>/<name>' is found by its address
  'final/card/breath': { src: REPO + 'art/final/card/breath.jpg', at: [.5, .56] }, 'final/card/lunge': { src: REPO + 'art/final/card/lunge.jpg', at: [.5, .5] },
  'final/card/brace': { src: REPO + 'art/final/card/brace.jpg', at: [.55, .5] }, 'final/card/pommel': { src: REPO + 'art/final/card/pommel.jpg', at: [.5, .55] },
  'final/place/ice-road': { src: REPO + 'art/final/place/ice-road.jpg', at: [.35, .45] }, 'final/place/garrison': { src: REPO + 'art/final/place/garrison.jpg', at: [.5, .5] },
  // figures of the first trial: some carry a margin or bars, cut here by eye
  'fig/bog-witch': { src: trial('upload2', 'bog-witch', 'free'), cut: [30, 0, 30, 0], at: [.5, .45], head: [.53, .17], hz: 2.2 },
  'fig/revenant-knight': { src: trial('upload2', 'revenant-knight', 'free'), cut: [46, 0, 52, 0], at: [.55, .45], head: [.6, .13], hz: 2.2 },
  'fig/knight-errant': { src: trial('upload2', 'knight-errant', 'free'), cut: [46, 36, 46, 32], at: [.55, .45], head: [.56, .16], hz: 2.3 },
  'fig/lay-sister': { src: trial('upload2', 'lay-sister', 'free'), cut: [32, 0, 38, 0], at: [.5, .42], head: [.5, .12], hz: 2.3 },
  'fig/ferryman': { src: trial('upload2', 'ferryman', 'free'), at: [.5, .45], head: [.46, .12], hz: 2.2 },
  'fig/hound-red': { src: trial('upload2', 'hound', 'free'), at: [.5, .45], head: [.3, .22], hz: 1.5 },
  'fig/hound': { src: trial('upload4', 'hound', 'scene'), at: [.6, .42], head: [.62, .3], hz: 1.25 },
  // card pictures: "free" (the subject alone on a flat ground) and "scene" (the subject in a place)
  'card/strike': { src: trial('upload4', 'strike', 'scene') }, 'card/strike-flat': { src: trial('upload2', 'strike', 'free') },
  'card/raised-shield': { src: trial('upload4', 'raised-shield', 'scene') }, 'card/raised-shield-white': { src: trial('upload2', 'raised-shield', 'free') },
  'card/mend': { src: trial('upload4', 'mend', 'scene') }, 'card/mend-pale': { src: trial('upload2', 'mend', 'free') },
  'card/vigil': { src: trial('upload4', 'vigil', 'scene') }, 'card/vigil-dark': { src: trial('upload2', 'vigil', 'free') },
  'card/curse': { src: trial('upload4', 'curse', 'scene') }, 'card/curse-black': { src: trial('upload2', 'curse', 'free') },
  'card/tonic': { src: trial('upload4', 'tonic', 'scene') }, 'card/tonic-green': { src: trial('upload3', 'tonic', 'free') },
  // gear
  'gear/arming-sword': { src: trial('upload4', 'arming-sword', 'scene') }, 'gear/boots': { src: trial('upload4', 'boots', 'scene'), at: [.5, .55] },
  'gear/lantern': { src: trial('upload4', 'lantern', 'scene'), at: [.6, .5] }, 'gear/reliquary': { src: trial('upload4', 'reliquary', 'scene'), at: [.52, .52] },
  'gear/reliquary-dark': { src: trial('upload2', 'reliquary', 'free'), at: [.5, .58] }, 'gear/tooth-charm': { src: trial('upload4', 'tooth-charm', 'scene'), at: [.42, .55] },
  // scenes
  'place/abbey-garden': { src: trial('upload3', 'abbey-garden', 'free'), at: [.6, .5] }, 'place/barrow-field': { src: trial('upload3', 'barrow-field', 'free'), at: [.5, .45] },
  'place/town-lanes': { src: trial('upload3', 'town-lanes', 'free'), at: [.5, .5] },
  'event/harvest-table': { src: trial('upload3', 'harvest-table', 'free'), at: [.45, .5] }, 'event/plague-cart': { src: trial('upload3', 'plague-cart', 'free'), at: [.45, .5] },
};

// ---------------------------------------------------------------------------------------------------------------- loading
const IMGS = new Map();
function load(id) { let r = IMGS.get(id); if (!r) { if (!PICS[id] && /^final\/[a-z]+\/[a-z0-9-]+$/.test(id)) PICS[id] = { src: REPO + 'art/' + id + '.jpg' }; const p = PICS[id]; if (!p) throw new Error('no picture ' + id); const img = new Image();
  r = { img, tones: new Map(), ready: new Promise(res => { img.onload = () => res(true); img.onerror = () => { console.error('picture does not load: ' + p.src); res(false); }; }) }; img.src = p.src; IMGS.set(id, r); } return r; }

// ---------------------------------------------------------------------------------------------------------------- toning
// The colours a picture is drawn towards are the interface's own.
const INK = '#0c0e12';      // the ground of a card: a picture's black becomes this
const PAPER = '#e6d9ba';    // aged paper: a picture's white becomes this, a little under the brightest text (#efe2c6)
const WASH = '#1b150d';     // a warm dark, laid thinly over all
const BRONZE = '#a8894f', SLATE = '#18202b';
const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const fill = (g, op, colour, a) => { g.globalCompositeOperation = op; g.globalAlpha = a == null ? 1 : a; g.fillStyle = colour; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; };
const grey = v => { const n = Math.round(v * 255); return `rgb(${n},${n},${n})`; };

// Where a picture is bright over a wide area (a sky, snow, bare paper) it is turned down; where it is dark it is left alone.
// The picture is drawn very small (its brightness on a coarse grid), turned to grey, cut off below t, inverted and spread out again:
// that is a sheet of gain between 1 (dark places) and 1 - k * (1 - t) (white places), by which the picture is multiplied.
function gainSheet(src, k, t, grid) { let w = src.width, h = src.height, cur = src;
  const small = Math.max(4, grid || 10);
  while (Math.max(w, h) > small) { w = Math.max(1, Math.ceil(w / 2)); h = Math.max(1, Math.ceil(h / 2)); const n = sheet(w, h), g = n.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(cur, 0, 0, w, h); cur = n; }
  const g = cur.getContext('2d');
  fill(g, 'saturation', '#808080'); fill(g, 'lighten', grey(t)); fill(g, 'difference', '#ffffff'); fill(g, 'lighter', grey(t)); fill(g, 'source-over', '#ffffff', 1 - k);
  while (Math.max(w, h) < 160) { w *= 2; h *= 2; const n = sheet(w, h), q = n.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(cur, 0, 0, w, h); cur = n; }
  return cur; }
function turnDown(g, k, t, grid) { const m = gainSheet(g.canvas, k, t, grid); g.globalCompositeOperation = 'multiply'; g.imageSmoothingQuality = 'high'; g.drawImage(m, 0, 0, g.canvas.width, g.canvas.height); g.globalCompositeOperation = 'source-over'; }

// The levels. 0 and 1 leave the picture as it was painted (level 1 only sinks its edge, which the frame does).
const TONES = {
  0: null, 1: null,
  // toning: wide bright areas down, whites to paper, a thin warm wash, blacks to the ink of the interface
  2: g => { turnDown(g, .42, .36); fill(g, 'saturation', '#808080', .08); fill(g, 'multiply', PAPER); fill(g, 'source-over', WASH, .06); fill(g, 'lighten', INK); },
  // stronger: the same, and every colour drawn part of the way towards bronze, the shadows towards slate
  3: g => { turnDown(g, .5, .32); fill(g, 'saturation', '#808080', .3); fill(g, 'color', BRONZE, .3); fill(g, 'multiply', '#dccba2'); fill(g, 'screen', SLATE, .55); fill(g, 'source-over', WASH, .08); fill(g, 'lighten', INK); },
  // the far end: ink and bronze paper, nearly one colour
  4: g => { turnDown(g, .5, .3); fill(g, 'saturation', '#808080', .92); fill(g, 'color', BRONZE, .8); fill(g, 'multiply', '#d8c495'); fill(g, 'screen', SLATE, .6); fill(g, 'lighten', INK); },
  // the ground behind a fight: turned down hard where it is bright, greyed a little and darkened, so that it recedes
  g: g => { turnDown(g, .74, .18, 14); fill(g, 'saturation', '#808080', .3); fill(g, 'multiply', '#c2bcae'); fill(g, 'source-over', '#0f1115', .15); fill(g, 'lighten', INK); },
  // a fighter who is down: the same picture without its colour, dark
  x: g => { fill(g, 'saturation', '#808080', .9); fill(g, 'multiply', '#a4a7af'); fill(g, 'lighten', INK); },
};
// a picture at a level: made once, kept
function toned(id, level) { const r = load(id), key = String(level); if (r.tones.has(key)) return r.tones.get(key);
  const p = PICS[id], cut = p.cut || [0, 0, 0, 0], sw = r.img.naturalWidth - cut[0] - cut[2], sh = r.img.naturalHeight - cut[1] - cut[3], s = Math.min(1, 1280 / Math.max(sw, sh));
  const c = sheet(sw * s, sh * s), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(r.img, cut[0], cut[1], sw, sh, 0, 0, c.width, c.height);
  const f = TONES[key]; if (f) f(g); r.tones.set(key, c); return c; }

// ---------------------------------------------------------------------------------------------------------------- painting a field
// <canvas class="ph" data-pic="hero/sworn" data-tone="2" data-at="0.5 0.3" data-zoom="1.6" data-cut="head">: the picture covers the field;
// the field keeps the point "at"; zoom goes in on it; data-cut="head" takes the head and shoulders of a figure.
async function paint(root) { const list = [...(root || document).querySelectorAll('canvas.ph[data-pic]')];
  await Promise.all([...new Set(list.map(c => c.dataset.pic))].map(id => load(id).ready));
  const dpr = Math.max(1, window.devicePixelRatio || 1);
  for (const cv of list) { const id = cv.dataset.pic, p = PICS[id], r = load(id); if (!r.img.naturalWidth) continue;
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) continue; const src = toned(id, cv.dataset.tone || 0);
    let at = cv.dataset.at ? cv.dataset.at.split(/\s+/).map(Number) : p.at || [.5, .5], zoom = +cv.dataset.zoom || 1;
    if (cv.dataset.cut === 'head' && p.head) { at = [p.head[0], p.head[1] + .09]; zoom = (+cv.dataset.zoom || 1) * (p.hz || 2); }
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    const k = Math.max(cv.width / src.width, cv.height / src.height) * zoom, vw = cv.width / k, vh = cv.height / k;
    const x = Math.max(0, Math.min(src.width - vw, at[0] * src.width - vw / 2)), y = Math.max(0, Math.min(src.height - vh, at[1] * src.height - vh / 2));
    const g = cv.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(src, x, y, vw, vh, 0, 0, cv.width, cv.height); }
  if (document.fonts && document.fonts.ready) await document.fonts.ready; document.documentElement.dataset.ready = '1'; }
const ph = (id, o) => { o = o || {}; return `<canvas class="ph${o.cls ? ' ' + o.cls : ''}" data-pic="${id}" data-tone="${o.tone == null ? 2 : o.tone}"${o.at ? ` data-at="${o.at.join(' ')}"` : ''}${o.zoom ? ` data-zoom="${o.zoom}"` : ''}${o.cut ? ` data-cut="${o.cut}"` : ''}${o.style ? ` style="${o.style}"` : ''}></canvas>`; };

// ---------------------------------------------------------------------------------------------------------------- symbols (from the game's kit)
const HEART = '<path d="M12 20.5s-7.5-4.6-7.5-10.4a4.2 4.2 0 017.5-2.6 4.2 4.2 0 017.5 2.6c0 5.8-7.5 10.4-7.5 10.4z"/>';
const ICONS = { body: HEART,
  guard: '<path d="M12 3 5 6v5.5c0 4.2 3 7.4 7 9.5 4-2.1 7-5.3 7-9.5V6z"/>',
  effort: '<path d="M12 3.5 20.5 12 12 20.5 3.5 12z"/>',
  nerve: '<path d="M12 3c1 3.6 5.2 5.6 5.2 10.2a5.2 5.2 0 01-10.4 0c0-2 1-3.3 2-4.3.3 1.6 1 2.5 1.9 2.7C10.3 8.6 11 5.5 12 3z"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.6"/>',
  hex: '<path d="M2.5 12c2.6-4.2 5.8-6.3 9.5-6.3s6.9 2.1 9.5 6.3c-2.6 4.2-5.8 6.3-9.5 6.3S5.1 16.2 2.5 12z"/><circle cx="12" cy="12" r="2.6"/>',
  fight: '<path d="M4.5 4.5l11 11M4.5 4.5H8M4.5 4.5V8M19.5 4.5l-11 11M19.5 4.5H16M19.5 4.5V8M6 13.5l4.5 4.5M18 13.5 13.5 18M7.5 16.5l-3 3M16.5 16.5l3 3"/>',
  trick: '<path d="M12 3.5 19 12 12 20.5 5 12z"/><path d="M12 8.5 14.8 12 12 15.5 9.2 12z"/>',
  companion: '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19.5c0-3.6 2.4-6 5.5-6s5.5 2.4 5.5 6"/><circle cx="16.8" cy="9.2" r="2.3"/><path d="M16.5 13.7c2.4.3 4 2.3 4 5.3"/>',
  burden: '<path d="M5.5 10h13l2 10h-17zM9 10V7.5a3 3 0 016 0V10"/>',
  pile: '<rect x="7" y="6.5" width="11" height="14" rx="1.5"/><path d="M5 17.5V5a1.5 1.5 0 011.5-1.5H15"/>',
  law: '<path d="M6 3.5h10.5a2 2 0 012 2v15H8a2 2 0 01-2-2zM9.5 8.5H15M9.5 12.5H15M9.5 16.5h3"/>',
  might: '<path d="M5.5 10h13l2 10h-17zM9 10V7.5a3 3 0 016 0V10"/>',
  finesse: '<path d="M20 4C12 4 7 9 6.5 17M6.5 17c5.5 0 10-3.5 12-9.5M6.5 17 4 20.5M6.5 17l5.5-6"/>',
  wits: '<circle cx="8" cy="8" r="4.2"/><path d="M11 11l9.5 9.5M16 16l2.2-2.2M18.8 18.8 21 16.6"/>',
  will: '<path d="M2.5 19.5 9 8.5l3.2 5 3.3-8.5 6 14.5z"/>',
  presence: '<path d="M4.5 16.5 3 7.5l5.5 4L12 5l3.5 6.5 5.5-4-1.5 9zM4.5 20h15"/>',
  man: '<circle cx="12" cy="7.6" r="3.5"/><path d="M5 20.5c0-4.3 3-7 7-7s7 2.7 7 7z"/>',
  litany: '<path d="M12 6.5c-2-1.4-4.6-2-7.5-2v13c2.9 0 5.5.6 7.5 2 2-1.4 4.6-2 7.5-2v-13c-2.9 0-5.5.6-7.5 2zM12 6.5v13"/>',
  sword: '<path d="M12 3v12M8.5 15h7M12 15v5.5"/>', wall: '<path d="M4 8h16v11H4zM4 12h16M4 15.5h16M9 8v4M15 8v4M12 12v3.5M7 15.5V19M17 15.5V19"/>',
  blood: '<path d="M12 3c3 5 6.2 8 6.2 11.3a6.2 6.2 0 01-12.4 0C5.8 11 9 8 12 3z"/>', cross: '<path d="M12 3.5v17M7 8.5h10"/>', knives: '<path d="M6 19 16 5M10 19 20 5"/>',
  tick: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', doors: '<path d="M3.5 20V8a2.5 2.5 0 015 0v12zM9.75 20V8a2.25 2.25 0 014.5 0v12zM15.5 20V8a2.5 2.5 0 015 0v12z"/>',
};
const icon = (n, cls) => `<svg class="ic k-${n}${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;

// ---------------------------------------------------------------------------------------------------------------- the card (the game's own markup and style sheet)
// The gem in its notch at the foot of the border: the same drawing as the game's (kit.js, setting).
function setting(t) { const cx = 32, base = 20, r2 = n => +n.toFixed(2);
  const stone = (x, h, off, cls) => { const cy = base - h, pk = r2(cy - h - off), f = r2(18.5 - pk);
    return { f, mask: `<path class="s-mask" d="M${r2(x - f + .5)} 19.4V18L${x} ${r2(pk - .3)}L${r2(x + f - .5)} 18V19.4Z"/>`, bez: `<path class="s-bez" d="M${r2(x - f)} 18.5L${x} ${pk}L${r2(x + f)} 18.5"/>`,
      gem: `<g class="s-gem ${cls || ''}"><path class="g1" d="M${x} ${cy - h}L${x - h} ${cy}H${x}Z"/><path class="g2" d="M${x} ${cy - h}L${x + h} ${cy}H${x}Z"/><path class="g3" d="M${x - h} ${cy}L${x} ${cy + h}V${cy}Z"/><path class="g4" d="M${x + h} ${cy}L${x} ${cy + h}V${cy}Z"/></g>` }; };
  const stud = x => `<path class="s-stud" d="M${r2(x)} 16l2.5 2.5l-2.5 2.5l-2.5 -2.5Z"/>`;
  const m = stone(cx, [5.5, 5.5, 6.5, 7.5, 8][t], 4.24), parts = [m];
  if (t === 4) { const d = m.f + 11.5; parts.push(stone(r2(cx - d), 4, 3.54, 'side'), stone(r2(cx + d), 4, 3.54, 'side')); }
  return `<svg class="c-set" viewBox="0 -4 64 28" width="64" height="28">${parts.map(p => p.mask).join('')}${parts.map(p => p.bez).join('')}${t === 3 ? stud(cx - m.f - 7) + stud(cx + m.f + 7) : ''}${parts.map(p => p.gem).join('')}</svg>`; }
const TYPE = { attack: ['Attack', 'fight'], guard: ['Guard', 'guard'], trick: ['Trick', 'trick'], curse: ['Curse', 'hex'], companion: ['Companion', 'companion'], burden: ['Burden', 'burden'] };
const rich = s => String(s).replace(/\*\*(.+?)\*\*/g, '<b class="kw">$1</b>').replace(/\[(\d+)(\+?)\]/g, (m, n, up) => `<b class="n${up ? ' up' : ''}">${n}</b>`);
// c: { name, type, tier, cost, text, traits, pic (a painted picture), old (the address of a pixel placeholder), tone, edge, foe: 'hit' | 'grd', cls, tag }
function card(c) { const T = TYPE[c.type] || TYPE.trick, nl = c.name.length, tone = c.tone == null ? 2 : c.tone, edge = c.edge == null ? tone > 0 : c.edge;
  const art = c.pic ? ph(c.pic, { tone, style: 'display:block;width:192px;height:192px;margin-top:-30px' }) : c.old ? `<img class="pix" src="${c.old}" style="width:192px;height:192px;margin-top:-6px" alt="">` : '';
  return `<div class="cw${c.foe ? ' foe' : ''}${c.cls ? ' ' + c.cls : ''}"${c.style ? ` style="${c.style}"` : ''}>${c.tag ? `<span class="tag">${c.tag}</span>` : ''}<div class="card fF t-${c.type} ${c.tier == null ? 'rn' : 'r' + c.tier}">
    <div class="c-art"><div class="c-win${art ? '' : ' noart'}${c.pic && edge ? ' sunk' : ''}">${art}</div></div>
    <div class="c-panel"><div class="c-name${nl > 19 ? ' xlong' : nl > 13 ? ' long' : ''}"><span>${c.name}</span></div><div class="c-box">${c.traits ? `<div class="c-traits">${c.traits}</div>` : ''}<div class="c-text">${rich(c.text || '')}</div></div></div>
    <div class="c-cost ${c.foe === 'grd' ? 'grd' : ''}"><b>${c.cost}</b></div><div class="c-tico">${icon(T[1])}</div>
    <div class="c-type"><span class="ty">${T[0]}</span></div>${c.tier != null ? `<i class="c-corn"></i>${setting(c.tier)}` : ''}
  </div></div>`; }
const cback = s => `<span class="kit-back" style="width:${Math.round(216 * s)}px;height:${Math.round(304 * s)}px"><span class="cback" style="transform:scale(${s})"><span><b>G</b></span></span></span>`;

// ---------------------------------------------------------------------------------------------------------------- frames
// A stone for a tile: the card's gem, cut the same way, in the colour of the rarity. h: its half-height in points.
const RARE = ['#a3a9b3', '#6fa8f2', '#f2c44e', '#f06a2a', '#9a62ea'], RNAME = ['Common', 'Uncommon', 'Rare', 'Legendary', 'Mythic'];
function gem(t, h, cls) { const s = h * 2 + 2, c = h + 1, col = RARE[t];
  const g = t === 4 && cls !== 'flank' ? ['#86ead6', '#a678f6', '#3a2a96', '#f0884a'] : t === 4 ? ['#c9a6fb', '#9a62ea', '#6a3fc0', '#41247e'] : [`color-mix(in srgb, ${col} 55%, #fff)`, col, `color-mix(in srgb, ${col} 76%, #000)`, `color-mix(in srgb, ${col} 50%, #000)`];
  return `<svg class="gem g${t}${cls ? ' ' + cls : ''}" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}"><path d="M${c} 0L${s} ${c}L${c} ${s}L0 ${c}Z" fill="#0c0e12"/><path d="M${c} 1.2L1.2 ${c}H${c}Z" fill="${g[0]}"/><path d="M${c} 1.2L${s - 1.2} ${c}H${c}Z" fill="${g[1]}"/><path d="M1.2 ${c}L${c} ${s - 1.2}V${c}Z" fill="${g[2]}"/><path d="M${s - 1.2} ${c}L${c} ${s - 1.2}V${c}Z" fill="${g[3]}"/></svg>`; }
// fam: plate | niche | print | inlay.  use: fig (a fighter on the stage), port (a portrait), tile (gear), fol (a follower), place, door (the picture of a door).
// o: w, h (points), tone, size ('l' | 'm' | 's'; else by width), tier (rarity, on tiles), name (a title plate or the name on a base, where the family has one),
//    cut ('head'), at, zoom, cls ('light': the hairline cut of a family), state ('hit' | 'block' | 'dead')
function frame(fam, use, id, o) { o = o || {}; const w = o.w, h = o.h, z = o.size || (w >= 170 ? 'l' : w >= 84 ? 'm' : 's'), tone = o.state === 'dead' ? 'x' : o.tone == null ? 2 : o.tone, t = o.tier;
  const cls = ['fr', 'F-' + fam, 'u-' + use, 'z-' + z, t != null ? 'r' + t : '', o.state ? 'st-' + o.state : '', o.tone === 0 ? 'raw' : '', o.name ? 'named' : '', o.cls || ''].filter(Boolean).join(' ');
  const gh = t == null ? 0 : z === 's' ? [3.5, 3.5, 4.5, 5, 5][t] : z === 'm' ? [4.5, 4.5, 5.5, 6.5, 6.5][t] : [5.5, 5.5, 6.5, 7.5, 8][t];
  const side = t === 4 && z !== 's' ? gem(4, gh - 2.5, 'flank') : '', stud = t === 3 && z !== 's' ? '<i class="stud"></i>' : '';
  const stones = t == null ? '' : `<span class="set">${side}${stud}${gem(t, gh)}${stud}${side}</span>`;
  const corners = (fam === 'print' || fam === 'inlay') && z !== 's' ? '<i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i>' : '';
  const rod = fam === 'print' && use === 'fig' ? '<i class="pole"></i><i class="rod"></i>' : '';
  const plate = o.name ? `<b class="pl"><span>${o.name}</span></b>` : '';
  const fx = o.state ? `<i class="fx ${o.state}"></i>` : '';
  return `<span class="${cls}" style="--w:${w}px;--h:${h}px${o.style ? ';' + o.style : ''}">${rod}<span class="win">${ph(id, { tone, cut: o.cut, at: o.at, zoom: o.zoom })}<i class="ov"></i>${fx}</span>${corners}${stones}${plate}</span>`; }

// ---------------------------------------------------------------------------------------------------------------- small parts of the interface
const bar = (cur, max, o) => { o = o || {}; const p = n => Math.max(0, Math.min(100, 100 * n / max)), lose = Math.min(cur, o.lose || 0); return `<div class="bar${o.me ? ' me' : ''}"><s style="width:${p(cur)}%"></s><i style="width:${p(cur)}%"></i><u style="left:${p(cur - lose)}%;width:${p(lose)}%"></u></div>`; };
const shield = n => `<div class="shield${n > 0 ? '' : ' none'}"><svg viewBox="0 0 24 27"><path d="M12 1.5 2.5 5.5v7.2c0 5.6 4 9.9 9.5 12.8 5.5-2.9 9.5-7.2 9.5-12.8V5.5z"/></svg><b>${n}</b></div>`;
const gems = (n, max, cls) => `<span class="egems ${cls || ''}">${Array.from({ length: max }, (_, i) => `<i class="egem ${i < n ? '' : 'spent'}"></i>`).join('')}</span>`;
const val = (ic, text, label) => `<span class="val">${icon(ic)}<b>${text}</b>${label ? ' ' + label : ''}</span>`;

window.Frames = { PICS, REPO, SCRATCH, load, toned, paint, ph, icon, card, cback, setting, gem, frame, bar, shield, gems, val, RARE, RNAME, TONES, Q };
})();
