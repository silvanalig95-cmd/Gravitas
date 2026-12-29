// Gravitas — the chart of the continent: a picture to show, not a screen of the game. The ground is painted by the game's own map painter
// (MapView.ground in play/game/ui/map-view.js: relief, forest, mountains, coast, rivers); the roads, the signs, the lettering and the ornaments
// are drawn here on top of it. Every name is read from the world's data when the chart is made, so after a rename it only has to be made again.
//
//   node design/world/maps/make-chart.js [game folder] [output folder]
//
//   game folder     play/game of this repository (the default), or a packed build of it (node play/game/pack.js <folder>): any folder that holds
//                   world.js, data/world-map.js, ui/map-roads.js, ui/map-view.js and ui/fonts
//   output folder   where chart.png (5400 by 3800, lossless) and chart-preview.png (2560 wide) are written; the default is this folder
//
// It needs Playwright with its Chromium (require('playwright')), and fetches nothing from the web. One run takes about half a minute.
// CHART_WIDTH=2700 makes a smaller sheet (everything is drawn to scale), CHART_DEBUG=1 lists every name that found no room, CHART_BOXES=1 draws
// the boxes the lettering was held against. Each run prints how many names were set and how many left out, and the result of the last check.
//
// CHART_LEDGER=1 makes the two pictures the game's ledger is drawn from (ui/ledger-view.js), for the leaf Chart: chart-ground.webp, the same chart
// without its roads, signs and lettering, because a run may not see a place it has not learned of; and chart-marks.webp, the ornaments alone on
// nothing (the frame, the title, the rose, the ships). They go to play/game/img/chart unless a folder is given, 3600 wide unless CHART_WIDTH says so.
//
// What is on the chart: the realms with their rulers and their borders, the lands, the cities, towns and villages, the seats of the lords, the
// passes, ferries and bridges that have a name, the great roads and the roads (no tracks and no paths), the rivers and lakes. No lettering lies
// on other lettering: what finds no room is moved, and where that does not help the least important name is left out. Nothing on it is a name
// of this script's making: the title of the game and the words of the legend apart, every word comes from the data.
'use strict';
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const GAME = path.resolve(process.argv[2] || path.join(__dirname, '..', '..', '..', 'play', 'game')), LEDGER = !!process.env.CHART_LEDGER, OUT = path.resolve(process.argv[3] || (LEDGER ? path.join(GAME, 'img', 'chart') : __dirname));
const NEED = ['world.js', 'data/world-map.js', 'ui/map-roads.js', 'ui/map-view.js'];
const FONTS = [['Cinzel', 400, 'normal', 'cinzel-400.woff2'], ['Cinzel', 600, 'normal', 'cinzel-600.woff2'], ['Spectral', 400, 'normal', 'spectral-400.woff2'], ['Spectral', 400, 'italic', 'spectral-400i.woff2'],
  ['Spectral', 600, 'normal', 'spectral-600.woff2'], ['Cormorant Garamond', 700, 'normal', 'cormorant-garamond-700.woff2']];

// ======================================================================================================================================
// Everything below this line, to the end of chart(), runs in the page.
// ======================================================================================================================================
async function chart(o) {
  const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, sm = t => t * t * (3 - 2 * t);
  function h32(s, x, y) { let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1013904223)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); n ^= n >>> 16; n = Math.imul(n, 2246822519); n ^= n >>> 15; return n >>> 0; }
  const hf = (s, x, y) => h32(s, x, y) / 4294967296;
  const vn = (s, x, y) => { const x0 = Math.floor(x), y0 = Math.floor(y), tx = sm(x - x0), ty = sm(y - y0), a = hf(s, x0, y0), b = hf(s, x0 + 1, y0), c = hf(s, x0, y0 + 1), d = hf(s, x0 + 1, y0 + 1); return (a + (b - a) * tx) * (1 - ty) + (c + (d - c) * tx) * ty; };
  const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const log = [], say = (...a) => log.push(a.join(' '));
  await document.fonts.ready; await Promise.all(['400 20px Cinzel', '600 20px Cinzel', '400 20px Spectral', 'italic 400 20px Spectral', '600 20px Spectral', '700 20px "Cormorant Garamond"'].map(f => document.fonts.load(f)));
  if (!self.MapView || !MapView.ground) throw new Error('The map painter of this folder has no MapView.ground: it is older than the chart. Use play/game of this repository, or pack a build from it.');

  // ---------------------------------------------------------------------------------------------------------------- the sheet
  // All measures below are in points of the design: a sheet 5400 wide. u is how many dots a point is.
  const SW = 5400, SH = 3800, u = o.width / SW, EDGE = 132;            // EDGE: from the edge of the sheet to the picture of the map
  const mx0 = EDGE, my0 = EDGE, mx1 = SW - EDGE, my1 = SH - EDGE, mw = mx1 - mx0, mh = my1 - my0;
  const G0 = World.load(GravitasMap), BIO = World.BIOMES, ICE = BIO.indexOf('ice'), SEA = BIO.indexOf('sea'), water = b => b === ICE || b === SEA;
  // where the land lies, and with it how large the map is drawn: the land in the middle, with open sea round it
  let lx0 = 1e9, ly0 = 1e9, lx1 = -1e9, ly1 = -1e9; { const C = G0.cells; for (let i = 0; i < G0.w * G0.h; i++) if (!water(C.biome[i])) { const x = i % G0.w, y = (i / G0.w) | 0; if (x < lx0) lx0 = x; if (x + 1 > lx1) lx1 = x + 1; if (y < ly0) ly0 = y; if (y + 1 > ly1) ly1 = y + 1; }
    for (const s of G0.sites) if (s.kind) { lx0 = Math.min(lx0, s.x - 2); lx1 = Math.max(lx1, s.x + 2); ly0 = Math.min(ly0, s.y - 3); ly1 = Math.max(ly1, s.y + 2); } }
  const ppc = o.ppc || Math.floor(Math.min(mw / (lx1 - lx0 + 2 * 78), mh / (ly1 - ly0 + 2 * 26)) * 4) / 4, cw = mw / ppc, ch = mh / ppc;   // points to a cell
  const X0 = Math.round((lx0 + lx1) / 2 - cw / 2 + (o.shiftX || 0)), Y0 = Math.round((ly0 + ly1) / 2 - ch / 2 + (o.shiftY || 0));               // the cell of the world at the corner of the picture

  // ---------------------------------------------------------------------------------------------------------------- the world, with sea round it
  // The world's grid ends where the generator stopped. The chart shows more sea than that, so the grid is widened: open sea to the west, east and south,
  // and the ice of the north carried on to both sides with an edge as ragged as its own. Nothing of the world itself is changed, only moved by (L, T).
  const L = Math.max(0, -X0) + 6, T = Math.max(0, -Y0) + 6, R = Math.max(0, Math.ceil(X0 + cw) - G0.w) + 6, B = Math.max(0, Math.ceil(Y0 + ch) - G0.h) + 6;
  const G = (() => { const w0 = G0.w, h0 = G0.h, w = w0 + L + R, h = h0 + T + B, n = w * h, C0 = G0.cells, seed = (G0.seed | 0) || 1;
    const C = { elev: new Float32Array(n), wet: new Float32Array(n), temp: new Float32Array(n), biome: new Uint8Array(n), land: new Int16Array(n).fill(-1), realm: new Int16Array(n).fill(-1), river: new Uint8Array(n) };
    const run = x => { let y = 0; while (y < h0 && C0.biome[y * w0 + x] === ICE) y++; return y; }, iceW = run(0), iceE = run(w0 - 1);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const ox = x - L, oy = y - T, k0 = clamp(oy, 0, h0 - 1) * w0 + clamp(ox, 0, w0 - 1), k = y * w + x; C.elev[k] = C0.elev[k0]; C.wet[k] = C0.wet[k0]; C.temp[k] = C0.temp[k0];
        if (ox >= 0 && oy >= 0 && ox < w0 && oy < h0) { C.biome[k] = C0.biome[k0]; C.land[k] = C0.land[k0]; C.realm[k] = C0.realm[k0]; C.river[k] = C0.river[k0]; continue; }
        if (ox >= 0 && ox < w0) { C.biome[k] = C0.biome[k0] === ICE ? ICE : SEA; continue; }
        const d = ox < 0 ? -ox : ox - w0 + 1, ramp = Math.min(1, d / 9), edge = (ox < 0 ? iceW : iceE) + ramp * ((vn(seed + 71, ox / 19, .5) - .5) * 15 + (vn(seed + 72, ox / 7.5, oy / 7.5) - .5) * 9 + (vn(seed + 73, ox / 3.2, oy / 3.2) - .5) * 3.4);
        C.biome[k] = oy < edge ? ICE : SEA; if (C.biome[k] === SEA && !water(C0.biome[k0])) C.elev[k] = World.SEA - .08; }
    const mv = p => [p[0] + L, p[1] + T], line = a => Object.assign({}, a, { pts: a.pts.map(mv) }), at = a => Object.assign({}, a, { x: a.x + L, y: a.y + T });
    return Object.assign({}, G0, { w, h, cells: C, sites: G0.sites.map(at), edges: G0.edges.map(line), roads: G0.roads.map(line), rivers: G0.rivers.map(line), lakes: G0.lakes.map(line), lands: G0.lands.map(at) }); })();
  const BX0 = X0 + L, BY0 = Y0 + T, SX = x => mx0 + (x - BX0) * ppc, SY = y => my0 + (y - BY0) * ppc, CX = x => BX0 + (x - mx0) / ppc, CY = y => BY0 + (y - my0) / ppc;
  const t0 = performance.now(), GR = MapView.ground(G, { ppc: ppc * u, q: (o.q || 1.5) * u, box: [BX0, BY0, BX0 + cw, BY0 + ch], bare: true }), P = GR.P, C = G.cells; say('ground', Math.round(performance.now() - t0), 'ms, points to a cell', ppc);
  const cellAt = (x, y) => clamp(Math.floor(CY(y)), 0, G.h - 1) * G.w + clamp(Math.floor(CX(x)), 0, G.w - 1);   // the cell under a point of the sheet

  const cv = sheet(SW * u, SH * u), ctx = cv.getContext('2d', { alpha: !!o.ledger }); ctx.imageSmoothingQuality = 'high';
  const SHEET = (g = ctx) => g.setTransform(u, 0, 0, u, 0, 0), WORLD = (g = ctx) => g.setTransform(ppc * u, 0, 0, ppc * u, (mx0 - BX0 * ppc) * u, (my0 - BY0 * ppc) * u);
  // ---- the colours: the game's own (ui/map-view.js, ui/map-roads.js) ----
  const PLATE = '#090b0e', PALE = '#efdcae', LINE = '#e2cc98', BRONZE = '#9c7a44', GOLD = '#c9a467', BONE = '#ece0c2', SLATE = '#a9bfdc', WATERINK = 'rgba(150,182,208,.9)', FOE = '#dc9280', HALO = 'rgba(8,10,13,.8)';
  const TINT = [[168, 80, 74], [79, 120, 168], [92, 143, 90], [184, 149, 72], [125, 95, 168], [74, 147, 144], [184, 112, 63], [168, 95, 134]];
  const tintOf = r => TINT[(r.tint | 0) & 7], rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

  SHEET(); ctx.fillStyle = PLATE; ctx.fillRect(0, 0, SW, SH);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(GR.canvas, Math.round(mx0 * u), Math.round(my0 * u)); SHEET();
  const mapClip = () => { ctx.beginPath(); ctx.rect(mx0, my0, mw, mh); ctx.clip(); };
  const seaPath = new Path2D(); seaPath.rect(BX0 - 1, BY0 - 1, cw + 2, ch + 2); seaPath.addPath(P.shelfPath);   // the open sea: with 'evenodd'

  // ---------------------------------------------------------------------------------------------------------------- where the ornaments stand
  // They are placed first, because the lettering of the map keeps clear of them. Each stands in open sea.
  const ROSE = { x: SX(L + 402), y: SY(T + 168), r: 236 }, STAR = { x: SX(L - 30), y: SY(T + 132), r: 54 };
  const ROWS = 12, TITLE = { x: mx0 + 84, y: my1 - 90 - 452, w: 852, h: 452 }, LEGEND = { w: 600, h: 112 + ROWS * 45 + 36 + 44 + 2 * 84 + 12 }; LEGEND.x = mx1 - 90 - LEGEND.w; LEGEND.y = my1 - 90 - LEGEND.h;
  const SHIP = { x: SX(L - 22), y: SY(T + 214), s: 1.5 }, SHIP2 = { x: SX(L + 262), y: SY(T + 86), s: .86 };

  // ---------------------------------------------------------------------------------------------------------------- the sea
  ctx.save(); mapClip();
  // water lines: short strokes of the graver along every shore, as the sea of an engraved chart is shaded
  { const gap = 7, stepx = 3, runs = [[], [], []]; let row = 0;
    for (let y = my0 + 4; y < my1; y += gap, row++) { const wy = CY(y); let start = 0, cls = -1; for (let x = mx0; x <= mx1 + stepx; x += stepx) { const wx = CX(x), d = P.distAt(wx, wy);
        const reach = (1.0 + 2.9 * vn(77, wx / 8 + row * .37, row * .61)) * (row % 2 ? 1 : .6), c = x <= mx1 && d > .16 && d < reach && P.shelfAt(wx, wy) < 0 ? (d < reach * .38 ? 0 : d < reach * .72 ? 1 : 2) : -1;
        if (c !== cls) { if (cls >= 0) runs[cls].push(start, x, y); start = x; cls = c; } } }
    ctx.lineCap = 'butt'; ctx.lineWidth = 1.1; runs.forEach((list, k) => { ctx.strokeStyle = `rgba(140,172,198,${[.3, .19, .1][k]})`; ctx.beginPath(); for (let i = 0; i < list.length; i += 3) { ctx.moveTo(list[i], list[i + 2] + .5); ctx.lineTo(list[i + 1], list[i + 2] + .5); } ctx.stroke(); }); }
  // the lines of the winds, from the rose over all the sea
  { WORLD(); ctx.save(); ctx.clip(seaPath, 'evenodd'); SHEET(); const far = Math.hypot(SW, SH); ctx.lineCap = 'butt';
    for (let k = 0; k < 32; k++) { const a = k * TAU / 32, dx = Math.sin(a), dy = -Math.cos(a); ctx.strokeStyle = `rgba(201,164,103,${k % 4 === 0 ? .2 : k % 2 === 0 ? .13 : .075})`; ctx.lineWidth = k % 4 === 0 ? 1.3 : 1; ctx.beginPath(); ctx.moveTo(ROSE.x + dx * ROSE.r, ROSE.y + dy * ROSE.r); ctx.lineTo(ROSE.x + dx * far, ROSE.y + dy * far); ctx.stroke(); }
    for (let k = 0; k < 16; k++) { const a = k * TAU / 16, dx = Math.sin(a), dy = -Math.cos(a); ctx.strokeStyle = `rgba(201,164,103,${k % 2 === 0 ? .13 : .07})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(STAR.x + dx * STAR.r * .5, STAR.y + dy * STAR.r * .5); ctx.lineTo(STAR.x + dx * far, STAR.y + dy * far); ctx.stroke(); }
    ctx.restore(); }
  // the far north and the corners of the sheet fall into the dark
  { SHEET(); let g = ctx.createLinearGradient(0, my0, 0, my0 + 330); g.addColorStop(0, 'rgba(7,9,13,.62)'); g.addColorStop(1, 'rgba(7,9,13,0)'); ctx.fillStyle = g; ctx.fillRect(mx0, my0, mw, 330);
    g = ctx.createRadialGradient(SW / 2, SH / 2, SH * .52, SW / 2, SH / 2, Math.hypot(SW, SH) * .56); g.addColorStop(0, 'rgba(5,7,10,0)'); g.addColorStop(1, 'rgba(5,7,10,.5)'); ctx.fillStyle = g; ctx.fillRect(mx0, my0, mw, mh); }

  // ---------------------------------------------------------------------------------------------------------------- the realms: a band of colour inside each border
  { const hs = .5, bw = mw * u * hs, bh = mh * u * hs, A = sheet(bw, bh), a = A.getContext('2d'), M = sheet(bw, bh), m = M.getContext('2d'), W2 = g => g.setTransform(ppc * u * hs, 0, 0, ppc * u * hs, -BX0 * ppc * u * hs, -BY0 * ppc * u * hs);
    const shapes = G.realms.map(r => P.realmShape(r.id)), none = P.realmShape(-1);
    G.realms.forEach((r, i) => { const t = tintOf(r), comb = new Path2D(); comb.addPath(shapes[i]); comb.addPath(P.landPath);
      m.setTransform(1, 0, 0, 1, 0, 0); m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, M.width, M.height); W2(m); m.fillStyle = m.strokeStyle = '#fff'; m.lineJoin = 'round'; m.lineWidth = 2.6; m.fill(shapes[i], 'evenodd'); m.stroke(shapes[i]);
      m.globalCompositeOperation = 'destination-out'; shapes.forEach((s, j) => { if (j !== i) m.fill(s, 'evenodd'); }); m.fill(none, 'evenodd'); m.globalCompositeOperation = 'destination-in'; m.fill(P.landPath, 'evenodd');
      a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = 'source-over'; a.globalAlpha = 1; a.clearRect(0, 0, A.width, A.height); W2(a); a.lineJoin = a.lineCap = 'round'; a.strokeStyle = rgba(t, 1);
      for (const [wd, al] of [[5.2, .045], [3.7, .06], [2.5, .085], [1.5, .12], [.7, .17]]) { a.globalAlpha = al; a.lineWidth = wd; a.stroke(comb); }
      a.setTransform(1, 0, 0, 1, 0, 0); a.globalAlpha = 1; a.globalCompositeOperation = 'destination-in'; a.drawImage(M, 0, 0);
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(A, Math.round(mx0 * u), Math.round(my0 * u), Math.round(mw * u), Math.round(mh * u)); }); SHEET(); }
  // borders: of the lands a row of fine dots, of the realms a line of dashes and dots
  { WORLD(); ctx.save(); ctx.clip(P.landPath, 'evenodd'); const p = v => v / ppc; ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(236,214,160,.3)'; ctx.lineWidth = p(1.3); ctx.lineCap = 'round'; ctx.setLineDash([p(.1), p(6)]); ctx.stroke(P.landBorder);
    ctx.strokeStyle = 'rgba(10,12,15,.55)'; ctx.lineWidth = p(4.4); ctx.setLineDash([p(11), p(6), p(.1), p(6)]); ctx.stroke(P.realmPath); ctx.strokeStyle = 'rgba(244,226,180,.9)'; ctx.lineWidth = p(2); ctx.stroke(P.realmPath); ctx.setLineDash([]); ctx.restore(); SHEET(); }

  // ---------------------------------------------------------------------------------------------------------------- the roads
  const ROADS = P.net.roads, trace = (g, r) => { const p = r.p; g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); };
  if (!o.ledger) { WORLD(); const p = v => v / ppc; ctx.lineJoin = ctx.lineCap = 'round'; const of = f => { const q = new Path2D(); for (const r of ROADS) if (f(r)) trace(q, r); return q; };
    const lesser = of(r => r.cls === 1 && r.kind !== 'ferry'), great = of(r => r.cls === 0 && r.kind !== 'ferry'), ferry = of(r => r.kind === 'ferry' && r.cls <= 3);
    ctx.strokeStyle = 'rgba(7,9,12,.5)'; ctx.lineWidth = p(4.2); ctx.stroke(lesser); ctx.strokeStyle = 'rgba(226,204,152,.86)'; ctx.lineWidth = p(1.8); ctx.stroke(lesser);
    ctx.strokeStyle = 'rgba(7,9,12,.62)'; ctx.lineWidth = p(7.4); ctx.stroke(great); ctx.strokeStyle = BRONZE; ctx.lineWidth = p(4.8); ctx.stroke(great); ctx.strokeStyle = PALE; ctx.lineWidth = p(2); ctx.stroke(great);
    ctx.strokeStyle = 'rgba(7,9,12,.5)'; ctx.lineWidth = p(5); ctx.setLineDash([p(.1), p(8.5)]); ctx.stroke(ferry); ctx.strokeStyle = SLATE; ctx.lineWidth = p(2.8); ctx.stroke(ferry); ctx.setLineDash([]); SHEET(); }
  ctx.restore();

  // ---------------------------------------------------------------------------------------------------------------- what is in the way of lettering
  // Every piece of lettering and every sign is a box that may be turned. Two pieces collide when their boxes do.
  const GRID = 120, gw = Math.ceil(SW / GRID), gh = Math.ceil(SH / GRID), cells = Array.from({ length: gw * gh }, () => []);
  const box = (cx, cy, w, h, ang, tag) => { const c = Math.cos(ang || 0), s = Math.sin(ang || 0), hw = w / 2, hh = h / 2, ex = Math.abs(c) * hw + Math.abs(s) * hh, ey = Math.abs(s) * hw + Math.abs(c) * hh; return { cx, cy, hw, hh, c, s, tag, x0: cx - ex, y0: cy - ey, x1: cx + ex, y1: cy + ey }; };
  const apart = (a, b, pad) => { if (a.x1 + pad < b.x0 || b.x1 + pad < a.x0 || a.y1 + pad < b.y0 || b.y1 + pad < a.y0) return true; const dx = b.cx - a.cx, dy = b.cy - a.cy;
    for (const [ux, uy] of [[a.c, a.s], [-a.s, a.c], [b.c, b.s], [-b.s, b.c]]) { const ra = a.hw * Math.abs(a.c * ux + a.s * uy) + a.hh * Math.abs(-a.s * ux + a.c * uy), rb = b.hw * Math.abs(b.c * ux + b.s * uy) + b.hh * Math.abs(-b.s * ux + b.c * uy); if (Math.abs(dx * ux + dy * uy) > ra + rb + pad) return true; } return false; };
  const each = (b, pad, fn) => { const i0 = clamp(Math.floor((b.x0 - pad) / GRID), 0, gw - 1), i1 = clamp(Math.floor((b.x1 + pad) / GRID), 0, gw - 1), j0 = clamp(Math.floor((b.y0 - pad) / GRID), 0, gh - 1), j1 = clamp(Math.floor((b.y1 + pad) / GRID), 0, gh - 1); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (fn(cells[j * gw + i])) return true; return false; };
  const lay = b => { each(b, 0, c => { c.push(b); }); return b; };
  // skip: one box, or a kind of box, that does not count
  const hit = (b, pad, skip) => { let found = null; each(b, pad || 0, c => { for (const o2 of c) if (o2 !== skip && !(skip && o2.tag === skip) && !apart(b, o2, pad || 0)) { found = o2; return true; } }); return found; };
  const inside = (b, m) => b.x0 >= mx0 + m && b.y0 >= my0 + m && b.x1 <= mx1 - m && b.y1 <= my1 - m;
  const free = (bs, pad, skip) => bs.every(b => inside(b, 12) && !hit(b, pad, skip));
  lay(box(TITLE.x + TITLE.w / 2, TITLE.y + TITLE.h / 2, TITLE.w + 36, TITLE.h + 36, 0, 'fixed')); lay(box(LEGEND.x + LEGEND.w / 2, LEGEND.y + LEGEND.h / 2, LEGEND.w + 36, LEGEND.h + 36, 0, 'fixed'));
  lay(box(ROSE.x, ROSE.y, ROSE.r * 1.72, ROSE.r * 1.72, Math.PI / 4, 'fixed')); lay(box(ROSE.x, ROSE.y - ROSE.r * 1.1, 80, 110, 0, 'fixed')); lay(box(SHIP.x + 8 * SHIP.s, SHIP.y - 62 * SHIP.s, 250 * SHIP.s, 210 * SHIP.s, 0, 'fixed')); lay(box(STAR.x, STAR.y, STAR.r * 2.3, STAR.r * 2.3, 0, 'fixed')); lay(box(SHIP2.x - 8 * SHIP2.s, SHIP2.y - 62 * SHIP2.s, 250 * SHIP2.s, 210 * SHIP2.s, 0, 'fixed'));

  // how much is drawn under a place: roads, rivers, borders and coast, as a coarse picture. Lettering is set where there is least of it.
  const INKS = 6, inkW = Math.ceil(SW / INKS), inkH = Math.ceil(SH / INKS), ink = (() => { const c = sheet(inkW, inkH), g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, inkW, inkH); g.setTransform(ppc / INKS, 0, 0, ppc / INKS, (mx0 - BX0 * ppc) / INKS, (my0 - BY0 * ppc) / INKS);
    g.globalCompositeOperation = 'lighter'; g.lineCap = g.lineJoin = 'round'; const st = (pth, v, wd) => { g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = wd; g.stroke(pth); };
    st(P.landPath, 70, 1.1); st(P.realmPath, 110, 1.1); const rv = new Path2D(); for (const r of P.rivers) if (r.width >= 2) { rv.moveTo(r.p[0], r.p[1]); for (let i = 2; i < r.p.length; i += 2) rv.lineTo(r.p[i], r.p[i + 1]); } st(rv, 90, 1);
    const rd = [new Path2D(), new Path2D()]; for (const r of ROADS) if (r.cls <= 1 || r.kind === 'ferry') trace(rd[r.cls === 0 ? 0 : 1], r); st(rd[1], 110, 1); st(rd[0], 170, 1.3);
    const d = g.getImageData(0, 0, inkW, inkH).data, a = new Uint8Array(inkW * inkH); for (let i = 0; i < a.length; i++) a[i] = d[i * 4]; return a; })();
  const inkAt = (x, y) => ink[clamp(Math.floor(y / INKS), 0, inkH - 1) * inkW + clamp(Math.floor(x / INKS), 0, inkW - 1)] / 255;
  const inkUnder = b => { let sum = 0; for (let v = -b.hh + 2; v <= b.hh - 2 + .01; v += Math.max(4, Math.min(6, b.hh - 2))) for (let t = -b.hw; t <= b.hw; t += 6) sum += inkAt(b.cx + b.c * t - b.s * v, b.cy + b.s * t + b.c * v); return sum / 10; };

  // ---------------------------------------------------------------------------------------------------------------- the signs
  const crenel = (x0, x1, y, n, d) => { const out = [], mwd = (x1 - x0) / (2 * n - 1); for (let i = 0; i < 2 * n - 1; i++) { const xa = x0 + i * mwd, xb = xa + mwd, yy = i % 2 ? y : y - d; out.push(xa, yy, xb, yy); } return out; };
  const poly = (g, p) => { g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); };
  const solid = (g, pts, fill, halo) => { g.lineJoin = 'round'; g.beginPath(); poly(g, pts); if (halo !== false) { g.strokeStyle = HALO; g.lineWidth = 4.6; g.stroke(); } g.fillStyle = fill; g.fill(); };
  const banner = (g, x, y, tint, big) => { const k = big ? 1 : .8, c = tint.map(v => Math.min(255, v * 1.12 + 22)); g.lineCap = 'butt'; g.strokeStyle = HALO; g.lineWidth = 4.2; g.beginPath(); g.moveTo(x, y + 1); g.lineTo(x, y - 15 * k); g.stroke();
    g.beginPath(); poly(g, [x, y - 15 * k, x + 16 * k, y - 15 * k, x + 11.5 * k, y - 10.5 * k, x + 16 * k, y - 6 * k, x, y - 6 * k]); g.strokeStyle = HALO; g.lineWidth = 4; g.stroke(); g.fillStyle = rgba(c, 1); g.fill(); g.strokeStyle = BONE; g.lineWidth = 1.1; g.stroke();
    g.strokeStyle = BONE; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y + 1); g.lineTo(x, y - 15.6 * k); g.stroke(); };
  const DARK = '#15130f', ROOF = '#b58848';
  // each sign is drawn with the place of the site at (0, 0): the foot of a building, the middle of a mark. box: the room it takes, [x0, y0, x1, y1].
  const SIGN = {
    city: { box: [-24, -41, 24, 1], draw(g, cap) { solid(g, [-23, 0, -23, -21, ...crenel(-23, -14, -21, 2, 3.2), -14, -12, ...crenel(-14, -6.4, -12, 2, 2.6), -6, -12, -6, -27, -8.6, -27, 0, -40, 8.6, -27, 6, -27, 6, -12, ...crenel(6.4, 14, -12, 2, 2.6), 14, -21, ...crenel(14, 23, -21, 2, 3.2), 23, 0], BONE);
        g.beginPath(); poly(g, [-8.6, -27, 0, -40, 8.6, -27]); g.fillStyle = ROOF; g.fill(); g.fillStyle = DARK; g.beginPath(); g.moveTo(-4, 0); g.lineTo(-4, -6); g.arc(0, -6, 4, Math.PI, 0); g.lineTo(4, 0); g.closePath(); g.fill();
        g.fillRect(-19.3, -15.5, 1.7, 5.5); g.fillRect(17.6, -15.5, 1.7, 5.5); g.fillRect(-.85, -23, 1.7, 5.5); g.fillRect(-10.6, -7.6, 1.5, 3.6); g.fillRect(9.1, -7.6, 1.5, 3.6); if (cap) banner(g, 0, -39, cap, true); } },
    town: { box: [-12.5, -31, 13, 1], draw(g, cap) { solid(g, [-10, 0, -10, -15, -11.6, -15, -6.5, -26, -1.4, -15, -3, -15, -3, -8.6, 4, -15.6, 12.4, -7.6, 11, -7.6, 11, 0], BONE);
        g.beginPath(); poly(g, [-11.6, -15, -6.5, -26, -1.4, -15]); poly(g, [-3, -8.6, 4, -15.6, 12.4, -7.6, -3, -7.6]); g.fillStyle = ROOF; g.fill(); g.fillStyle = DARK; g.fillRect(2.4, -5.2, 3.2, 5.2); g.fillRect(-7.3, -11.6, 1.6, 4.4);
        if (cap) banner(g, -6.5, -25, cap); else { g.lineCap = 'butt'; for (const [c, wd] of [[HALO, 3.6], [BONE, 1.4]]) { g.strokeStyle = c; g.lineWidth = wd; g.beginPath(); g.moveTo(-6.5, -25.4); g.lineTo(-6.5, -30.6); g.moveTo(-8.5, -28.6); g.lineTo(-4.5, -28.6); g.stroke(); } } } },
    village: { box: [-6, -6, 6, 6], draw(g, cap) { g.beginPath(); g.arc(0, 0, 4.4, 0, TAU); g.strokeStyle = HALO; g.lineWidth = 5.4; g.stroke(); g.fillStyle = '#16181c'; g.fill(); g.strokeStyle = BONE; g.lineWidth = 2; g.stroke(); if (cap) banner(g, 0, -4, cap); } },
    lord: { box: [-8, -27, 10, 1], draw(g, cap) { solid(g, [-6.6, 0, -5.2, -3.4, -5.2, -14, ...crenel(-6.2, 6.2, -14, 3, 3.2), 5.2, -14, 5.2, -3.4, 6.6, 0], FOE); g.fillStyle = DARK; g.fillRect(-1.3, -5.6, 2.6, 5.6); g.fillRect(-.8, -11.6, 1.6, 3.4);
        if (cap) banner(g, 0, -16.6, cap); else { g.lineCap = 'butt'; g.strokeStyle = HALO; g.lineWidth = 3.8; g.beginPath(); g.moveTo(0, -16.4); g.lineTo(0, -26); g.stroke(); solid(g, [0, -26.4, 8.6, -23.6, 0, -20.8], FOE); g.strokeStyle = FOE; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -16.4); g.lineTo(0, -26.2); g.stroke(); } } },
    pass: { box: [-9, -9, 9, 9], turn: true, draw(g) { g.lineCap = 'round'; for (const [c, wd] of [[HALO, 5.4], [SLATE, 2.2]]) { g.strokeStyle = c; g.lineWidth = wd; g.beginPath(); g.arc(0, -12.5, 9, Math.PI * .3, Math.PI * .7); g.stroke(); g.beginPath(); g.arc(0, 12.5, 9, Math.PI * 1.3, Math.PI * 1.7); g.stroke(); } } },
    bridge: { box: [-9, -8, 9, 8], turn: true, draw(g) { g.lineCap = 'round'; g.lineJoin = 'round'; for (const [c, wd] of [[HALO, 5.4], [PALE, 2.2]]) { g.strokeStyle = c; g.lineWidth = wd; g.beginPath(); for (const k of [-1, 1]) { g.moveTo(-8.5, k * 6.6); g.lineTo(-5.4, k * 3.8); g.lineTo(5.4, k * 3.8); g.lineTo(8.5, k * 6.6); } g.stroke(); } } },
    ferry: { box: [-9, -17, 9, 4], draw(g) { g.lineJoin = 'round'; g.lineCap = 'round'; const shape = () => { g.beginPath(); g.moveTo(-8, -5); g.quadraticCurveTo(0, 5.4, 8, -5); g.closePath(); g.moveTo(0, -5); g.lineTo(0, -16); g.lineTo(6, -8.4); g.lineTo(0, -8.4); };
        shape(); g.strokeStyle = HALO; g.lineWidth = 5.2; g.stroke(); shape(); g.fillStyle = SLATE; g.fill(); g.strokeStyle = SLATE; g.lineWidth = 1.6; g.stroke(); } } };
  const signOf = s => s.kind === 'town' ? (SIGN[s.sub] ? s.sub : 'town') : s.kind === 'lord' ? 'lord' : s.kind === 'crossing' && SIGN[s.sub] ? s.sub : null;
  const capitalOf = new Map(); for (const r of G.realms) if (r.capital != null) capitalOf.set(r.capital, r);
  const edgeAngle = s => { let best = null; for (const id of s.edges || []) { const e = G.edges[id]; if (!e || !e.pts || e.pts.length < 2) continue; const mine = e.kind === s.sub, p = e.a === s.id ? e.pts : e.pts.slice().reverse(), q = p[Math.min(p.length - 1, 2)]; if (!best || (mine && !best.mine)) best = { mine, a: Math.atan2(q[1] - p[0][1], q[0] - p[0][0]) }; } return best ? best.a : 0; };
  const PLACES = []; for (const s of G.sites) { const key = signOf(s); if (!key) continue; const x = SX(s.x), y = SY(s.y), S = SIGN[key], cap = capitalOf.get(s.id) || null; if (x < mx0 + 20 || x > mx1 - 20 || y < my0 + 20 || y > my1 - 20) continue;
    const b = S.box.slice(); if (cap && key !== 'village') b[1] -= key === 'city' ? 15 : 12; if (cap) b[2] = Math.max(b[2], 16);
    PLACES.push({ s, key, x, y, cap, ang: S.turn ? edgeAngle(s) : 0, sb: [x + b[0], y + b[1], x + b[2], y + b[3]], rank: key === 'city' ? 0 : key === 'town' ? 1 : cap ? 1 : key === 'lord' ? 3 : key === 'village' ? 4 : 2 }); }
  for (const p of PLACES) p.ob = lay(box((p.sb[0] + p.sb[2]) / 2, (p.sb[1] + p.sb[3]) / 2, p.sb[2] - p.sb[0] - 2, p.sb[3] - p.sb[1] - 2, 0, 'sign'));

  // ---------------------------------------------------------------------------------------------------------------- lettering
  const F = { cinzel: (px, wt) => `${wt || 600} ${px}px Cinzel, serif`, ital: px => `italic 400 ${px}px Spectral, serif`, text: (px, wt) => `${wt || 400} ${px}px Spectral, serif`, num: px => `700 ${px}px "Cormorant Garamond", Cinzel, serif` };
  const mctx = sheet(8, 8).getContext('2d'), wcache = new Map(), widthOf = (font, text) => { const k = font + '|' + text; let w = wcache.get(k); if (w == null) { mctx.font = font; w = mctx.measureText(text).width; wcache.set(k, w); } return w; };
  // one line of lettering, set letter by letter along a line that may bend. at(t) → [x, y, angle] for the distance t from the middle of the line.
  const setLine = (text, font, px, track, at, capsOnly) => { const ch = [...text], ws = ch.map(c => c === ' ' ? px * .3 + track * .55 : widthOf(font, c)), total = ws.reduce((a, b) => a + b, 0) + track * (ch.length - 1), hgt = capsOnly ? px * .74 : px * .98, lift = capsOnly ? px * .35 : px * .26, glyphs = []; let t = -total / 2;
    for (let i = 0; i < ch.length; i++) { const q = at(t + ws[i] / 2); if (ch[i] !== ' ') glyphs.push({ c: ch[i], x: q[0], y: q[1], a: q[2], w: ws[i] }); t += ws[i] + track; }
    return { glyphs, total, font, px, boxes: glyphs.map(g => box(g.x + Math.sin(g.a) * lift, g.y - Math.cos(g.a) * lift, g.w + Math.min(track, px * .5) * .5, hgt, g.a)) }; };
  const drawLine = (ln, fill, halo, hw) => { ctx.font = ln.font; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round'; for (const pass of [0, 1]) { if (!pass && !halo) continue; for (const g of ln.glyphs) { ctx.save(); ctx.translate(g.x, g.y); ctx.rotate(g.a);
        if (!pass) { ctx.strokeStyle = halo; ctx.lineWidth = hw || ln.px * .24; ctx.strokeText(g.c, 0, 0); } else { ctx.fillStyle = fill; ctx.fillText(g.c, 0, 0); } ctx.restore(); } } };
  // a straight piece of lettering in one go (kerned), with its box. align: -1 begins at x, 0 has its middle there, 1 ends there. y is the middle of its height.
  const setText = (text, font, px, track, x, y, align, ang, capsOnly) => { const w = widthOf(font, text) + track * ([...text].length - 1), hgt = capsOnly ? px * .76 : px * .98, c = Math.cos(ang || 0), s = Math.sin(ang || 0), mxp = x - align * w / 2 * c, myp = y - align * w / 2 * s;
    return { text, font, px, track, w, ang: ang || 0, cx: mxp, cy: myp, base: capsOnly ? px * .36 : px * .27, boxes: [box(mxp, myp, w + 4, hgt, ang || 0)] }; };
  const drawText = (t, fill, halo, hw) => { ctx.save(); ctx.translate(t.cx, t.cy); ctx.rotate(t.ang); ctx.font = t.font; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round'; if ('letterSpacing' in ctx) ctx.letterSpacing = t.track + 'px';
    if (halo) { ctx.strokeStyle = halo; ctx.lineWidth = hw || t.px * .26; ctx.strokeText(t.text, -t.w / 2, t.base); } ctx.fillStyle = fill; ctx.fillText(t.text, -t.w / 2, t.base); if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'; ctx.restore(); };
  const LETTERED = [], put = (kind, item, draw) => { for (const b of item.boxes) { b.tag = kind; b.of = LETTERED.length; lay(b); } LETTERED.push({ kind, draw }); };
  const count = {}, tally = (k, ok) => { const c = count[k] || (count[k] = [0, 0]); c[ok ? 0 : 1]++; };
  const cap1 = t => { t = String(t || ''); return t.charAt(0).toUpperCase() + t.slice(1); };

  // ---- a name beside its sign: the places round the sign are tried in turn, and the one with least drawn under it is kept ----
  const beside = (p, text, font, px, track, capsOnly, o2) => { const [x0, y0, x1, y1] = p.sb, cx = (x0 + x1) / 2, tall = y1 - y0 > 16, hgt = capsOnly ? px * .76 : px * .98, mid = tall ? y1 - Math.max(hgt * .56, (y1 - y0) * .36) : (y0 + y1) / 2, g = o2.gap || 6; let best = null;
    const tries = [[x1 + g, mid, -1, 0], [x1 + g * .5, y0 + hgt * .1, -1, .5], [x1 + g * .5, y1 + hgt * .3, -1, .6], [x0 - g, mid, 1, .35], [x0 - g * .5, y0 + hgt * .1, 1, .8], [x0 - g * .5, y1 + hgt * .3, 1, .9], [cx, y1 + g * .6 + hgt / 2, 0, .7], [cx, y0 - g * .6 - hgt / 2, 0, 1],
      [x1 + g * 2.4, mid, -1, 1.5], [x0 - g * 2.4, mid, 1, 1.7], [x1 + g, y0 - hgt * .5, -1, 1.7], [x1 + g, y1 + hgt * .8, -1, 1.8], [x0 - g, y0 - hgt * .5, 1, 1.9], [x0 - g, y1 + hgt * .8, 1, 2], [cx, y1 + g * 2 + hgt / 2, 0, 1.9], [cx, y0 - g * 2 - hgt / 2, 0, 2.1]].slice(0, o2.tries || 16);
    for (const [x, y, al, pref] of tries) { const t = setText(text, font, px, track, x, y, al, 0, capsOnly); if (!free(t.boxes, o2.pad || 3, p.ob)) continue; const cost = pref + inkUnder(t.boxes[0]) * (o2.ink || 1); if (o2.most != null && cost - pref > o2.most) continue; if (!best || cost < best.cost) best = { cost, t }; }
    return best && best.t; };
  const nameOf = s => cap1(String(s.name || '').trim());
  const byRank = k => PLACES.filter(p => p.key === k && nameOf(p.s)).sort((a, b) => (b.cap ? 1 : 0) - (a.cap ? 1 : 0) || a.s.id - b.s.id);
  for (const p of byRank('city')) { const px = p.cap ? 33 : 30, t = beside(p, nameOf(p.s).toUpperCase(), F.cinzel(px, 600), px, px * .07, true, { gap: 8, ink: .8 }); tally('city', !!t); if (t) put('city', t, () => drawText(t, '#f6ead0', HALO, px * .26)); else say('no room for the city', nameOf(p.s)); }
  for (const p of byRank('town').concat(PLACES.filter(p => p.cap && p.key !== 'city' && p.key !== 'town' && nameOf(p.s)))) { const px = p.cap ? 23.5 : 22, t = beside(p, nameOf(p.s), F.cinzel(px, 600), px, px * .04, false, { gap: 6, ink: .9 }); tally(p.key === 'town' ? 'town' : 'capital', !!t); if (t) put('town', t, () => drawText(t, '#f1e4c6', HALO, px * .27)); else say('no room for the town', nameOf(p.s)); }

  // ---- the realms: the name in large capitals along the realm, the ruler beneath ----
  // Many ways of laying the name are tried (one line or two, along the realm or level, bent or straight, here or a little aside), and the one is kept whose letters
  // lie most on the realm's own ground and least on signs.
  { const realmOfPoint = (x, y) => { if (x < mx0 || y < my0 || x > mx1 || y > my1) return -3; const k = cellAt(x, y); return water(C.biome[k]) ? -2 : C.realm[k]; };
    const order = G.realms.map(r => { let n = 0, sx = 0, sy = 0; const pts = []; for (let y = 0; y < G.h; y++) for (let x = 0; x < G.w; x++) { const k = y * G.w + x; if (C.realm[k] === r.id && !water(C.biome[k])) { n++; sx += x; sy += y; if ((x + y * 3) % 2 === 0) pts.push(SX(x + .5), SY(y + .5)); } } return { r, n, cx: SX(sx / (n || 1) + .5), cy: SY(sy / (n || 1) + .5), pts }; }).filter(q => q.n).sort((a, b) => b.n - a.n);
    for (const q of order) { const r = q.r, name = String(r.name || '').toUpperCase(), words = name.split(' '), ruler = cap1(r.ruler), tint = tintOf(r), small = q.n < 2400, onSea = small ? .3 : 2.1, aside = small ? 1 : 2.2;
      let xx = 0, yy = 0, xy = 0; for (let i = 0; i < q.pts.length; i += 2) { const dx = q.pts[i] - q.cx, dy = q.pts[i + 1] - q.cy; xx += dx * dx; yy += dy * dy; xy += dx * dy; } let main = .5 * Math.atan2(2 * xy, xx - yy);
      const span = th => { const c = Math.cos(th), s = Math.sin(th), a = [], b = []; for (let i = 0; i < q.pts.length; i += 8) { const dx = q.pts[i] - q.cx, dy = q.pts[i + 1] - q.cy; a.push(dx * c + dy * s); b.push(-dx * s + dy * c); } a.sort((m, n2) => m - n2); b.sort((m, n2) => m - n2); const pc = (v, f) => v[Math.floor((v.length - 1) * f)]; return { a0: pc(a, .04), a1: pc(a, .96), b0: pc(b, .06), b1: pc(b, .94) }; };
      const breaks = [[name]]; for (let i = 1; i < words.length; i++) { breaks.push([words.slice(0, i).join(' '), words.slice(i).join(' ')]); for (let j = i + 1; j < words.length; j++) breaks.push([words.slice(0, i).join(' '), words.slice(i, j).join(' '), words.slice(j).join(' ')]); }
      const lean = clamp(main, -.34, .34), angles = small ? [...new Set([0, clamp(main, -.12, .12)])] : Math.abs(main) <= .8 ? [...new Set([lean, lean * .5, 0])] : [0, .16, -.16];
      let best = null; for (const lines of breaks) for (const th of angles) { const sp = span(th), La = sp.a1 - sp.a0, Lb = sp.b1 - sp.b0, mid = (sp.a0 + sp.a1) / 2, midb = (sp.b0 + sp.b1) / 2, c = Math.cos(th), s = Math.sin(th), longest = lines.reduce((m, l) => Math.max(m, l.length), 0);
          for (const px of [...new Set([clamp(Lb * .22 / Math.sqrt(lines.length), 44, 78), clamp(Lb * .16 / Math.sqrt(lines.length), 44, 64), 44])]) { const font = F.cinzel(px, 600), nat = l => [...l].reduce((m, ch) => m + (ch === ' ' ? px * .3 : widthOf(font, ch)), 0);
            for (const fill of [.84, .68, .52]) { const track = clamp((La * fill - nat(lines.find(l => l.length === longest))) / Math.max(1, longest - 1), px * .16, px * 1.3), gap = px * 1.36;
              for (const ob of [0, -.16, .16, -.32, .32, -.5, .5, -.72, .72, -1, 1, -1.3, 1.3]) for (const oa of [0, -.12, .12, -.26, .26, -.45, .45]) for (const sag of [0, -.07, .07]) { const ox = q.cx + c * (mid + oa * La) - s * (midb + ob * Lb), oy = q.cy + s * (mid + oa * La) + c * (midb + ob * Lb);
                  const set = lines.map((l, i) => { const off = (i - (lines.length - 1) / 2) * gap, wide = nat(l) + track * (l.length - 1), sg = sag * wide; return setLine(l, font, px, track, t => { const v = off - sg * (1 - (2 * t / wide) ** 2), a = Math.atan(8 * sg * t / (wide * wide)); return [ox + c * t - s * v, oy + s * t + c * v, th + a]; }, true); });
                  const rpx = clamp(px * .46, 27, 38), rfont = F.ital(rpx), roff = (lines.length - 1) / 2 * gap + px * .5 + rpx * .78, wide0 = set[set.length - 1].total, sg0 = sag * wide0, rl = setLine(ruler, rfont, rpx, rpx * .05, t => { const v = roff - sg0 * (1 - (2 * t / wide0) ** 2), a = Math.atan(8 * sg0 * t / (wide0 * wide0)); return [ox + c * t - s * v, oy + s * t + c * v, th + a]; }, false);
                  let cost = 0, n = 0, bad = false, signs = 0; for (const ln of set.concat([rl])) for (const b of ln.boxes) { const dear = (ln === rl ? 1 : .7) * (small ? 2 : 1); n++; if (!inside(b, 16)) { bad = true; break; } if (hit(b, 5, 'sign')) { bad = true; break; } const at = realmOfPoint(b.cx, b.cy); cost += at === r.id ? 0 : at === -2 ? onSea : 3.4; if (hit(b, 2)) signs += dear; cost += inkUnder(b) * .12; } if (bad) continue;
                  cost = cost / n * 10 + signs + (lines.length - 1) * 1.2 - px / 78 * 2.4 + Math.abs(ob) * aside + Math.abs(oa) * 1.6 + Math.abs(sag) * 4 + Math.abs(th - lean) * .8 + (track > px ? (track / px - 1) * 2.5 : 0) + (fill < .6 ? .4 : 0);
                  if (!best || cost < best.cost) best = { cost, set, rl, px }; } } } }
      if (!best) { tally('realm', false); say('no room for the realm', name); continue; } tally('realm', true);
      const face = [mix(240, tint[0], .2), mix(226, tint[1], .2), mix(190, tint[2], .2)];
      for (const ln of best.set) put('realm', ln, () => drawLine(ln, rgba(face, .76), 'rgba(8,10,13,.5)', ln.px * .1)); put('realm', best.rl, () => drawLine(best.rl, rgba(face, .84), 'rgba(8,10,13,.62)', best.rl.px * .2)); } }

  // ---- the lands: small spaced capitals, where the land has room for them ----
  { const landAt = (x, y) => { if (x < mx0 || y < my0 || x > mx1 || y > my1) return -3; return C.land[cellAt(x, y)]; }, px = 16.5, font = F.cinzel(px, 400), track = px * .24, by = new Map(P.landNames.map(n => [n.id, n]));
    for (const Ld of G.lands.slice().sort((a, b) => (b.size || 0) - (a.size || 0))) { const text = String(Ld.name || '').toUpperCase(); if (!text) continue; const x = SX(Ld.x), y = SY(Ld.y), a0 = ((by.get(Ld.id) || {}).ang || 0) * .7, words = text.split(' '); let done = null;
      const two = words.length > 1 ? (() => { let b = null; for (let i = 1; i < words.length; i++) { const l1 = words.slice(0, i).join(' '), l2 = words.slice(i).join(' '), d = Math.abs(l1.length - l2.length); if (!b || d < b.d) b = { d, v: [l1, l2] }; } return b.v; })() : null;
      const tryAt = (lines, cx2, cy2, ang) => { const c = Math.cos(ang), s = Math.sin(ang), gap = px * 1.22, set = lines.map((l, i) => { const off = (i - (lines.length - 1) / 2) * gap; return setText(l, font, px, track, cx2 - s * off, cy2 + c * off, 0, ang, true); });
        const bs = set.map(t => t.boxes[0]); if (!free(bs, 7)) return null; let own = 0, n = 0, inkc = 0; for (const b of bs) { for (const f of [-.8, -.4, 0, .4, .8]) { n++; const id = landAt(b.cx + b.c * b.hw * f, b.cy + b.s * b.hw * f); if (id === Ld.id) own++; } inkc += inkUnder(b); } if (own < n * .6) return null; return { set, cost: inkc }; };
      let best = null; for (const lines of two ? [[text], two] : [[text]]) for (const ang of [a0, 0]) for (const [dx, dy] of [[0, 0], [0, -24], [0, 24], [0, -48], [0, 48], [-50, 0], [50, 0], [-50, -30], [50, 30], [-50, 30], [50, -30], [0, -76], [0, 76], [-100, 0], [100, 0]]) { const t = tryAt(lines, x + dx, y + dy, ang); if (!t) continue;
            const cost = t.cost + (Math.abs(dx) + Math.abs(dy)) / 60 + (lines.length - 1) * .5 + (ang === a0 ? 0 : .2); if (!best || cost < best.cost) best = { cost, set: t.set }; }
      tally('land', !!best); if (best) for (const t of best.set) put('land', t, () => drawText(t, 'rgba(234,217,178,.8)', 'rgba(8,10,13,.68)', px * .26)); else say('no room for the land', text); } }

  // ---- rivers and lakes: in the hand of the map, along the water ----
  const alongLine = (pts, text, font, px, track, side, most) => { // pts: flat points of the sheet; the name is set on the straightest reach that is free
    const n = pts.length / 2, Ls = new Float32Array(n); for (let i = 1; i < n; i++) Ls[i] = Ls[i - 1] + Math.hypot(pts[i * 2] - pts[i * 2 - 2], pts[i * 2 + 1] - pts[i * 2 - 1]); const len = Ls[n - 1], ws = [...text].map(c => c === ' ' ? px * .3 : widthOf(font, c)), total = ws.reduce((a, b) => a + b, 0) + track * (ws.length - 1); if (total > len * .94) return null;
    const pos = d => { let i = 1; while (i < n - 1 && Ls[i] < d) i++; const t = clamp((d - Ls[i - 1]) / (Ls[i] - Ls[i - 1] || 1), 0, 1); return [mix(pts[i * 2 - 2], pts[i * 2], t), mix(pts[i * 2 - 1], pts[i * 2 + 1], t)]; };
    const dirAt = (d, h) => { const a = pos(Math.max(0, d - h)), b = pos(Math.min(len, d + h)); return Math.atan2(b[1] - a[1], b[0] - a[0]); }; let best = null;
    for (let k = 0; k < 60; k++) { const start = (len - total) / 2 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 24; if (start < 6 || start + total > len - 6) { if (k > 0 && Math.ceil(k / 2) * 24 > (len - total) / 2) break; continue; }
      const a0 = dirAt(start + total / 2, total / 2), flip = Math.cos(a0) < 0; let turn = 0, prev = null;
      const ln = setLine(flip ? [...text].reverse().join('') : text, font, px, track, t => { const d = start + total / 2 + t, q = pos(d); let a = dirAt(d, px * 1.6); if (prev != null) { let da = a - prev; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU; turn += Math.abs(da); } prev = a; const ar = a + (flip ? Math.PI : 0), up = side > 0 ? px * .46 : -px * 1.02; return [q[0] + Math.sin(ar) * up, q[1] - Math.cos(ar) * up, ar]; }, false);
      if (turn > (most || 1.5)) continue; if (!free(ln.boxes, 3)) continue; let inkc = 0; for (const b of ln.boxes) inkc += inkAt(b.cx, b.cy); const cost = turn * 1.4 + inkc * .25 + Math.abs(start - (len - total) / 2) / 300; if (!best || cost < best.cost) best = { cost, ln }; }
    return best && best.ln; };
  const sheetLine = p => { const out = new Array(p.length); for (let i = 0; i < p.length; i += 2) { out[i] = SX(p[i]); out[i + 1] = SY(p[i + 1]); } // smoothed a little more for lettering
    for (let it = 0; it < 6; it++) for (let i = 2; i < out.length - 2; i += 2) { out[i] = (out[i - 2] + 2 * out[i] + out[i + 2]) / 4; out[i + 1] = (out[i - 1] + 2 * out[i + 1] + out[i + 3]) / 4; } return out; };
  { const reaches = new Map(), near = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by) < .3, chains = []; for (const r of P.rivers) if (r.name) (reaches.get(r.name) || reaches.set(r.name, []).get(r.name)).push(r);
    for (const [name, list] of reaches) { const left = new Set(list); let best = null; while (left.size) { const r = left.values().next().value; left.delete(r); let pts = Array.from(r.p), grew = true, wide = r.width;
        while (grew) { grew = false; for (const q of left) { const n = pts.length, m = q.p.length; if (near(q.p[0], q.p[1], pts[n - 2], pts[n - 1])) pts = pts.concat(Array.from(q.p).slice(2)); else if (near(q.p[m - 2], q.p[m - 1], pts[0], pts[1])) pts = Array.from(q.p).concat(pts.slice(2)); else continue; wide = Math.max(wide, q.width); left.delete(q); grew = true; break; } }
        let len = 0; for (let i = 2; i < pts.length; i += 2) len += Math.hypot(pts[i] - pts[i - 2], pts[i + 1] - pts[i - 1]); if (wide >= 2 && (!best || len > best.len)) best = { name, pts, len }; } if (best && best.len > 5) chains.push(best); }
    for (const r of chains.sort((a, b) => b.len - a.len)) { const pts = sheetLine(r.pts), text = cap1(r.name), ink3 = 'rgba(8,11,15,.74)'; let ln = null, px = 18; for (const [size, most] of [[18, 1.6], [16.5, 2.3], [15.5, 3.2]]) { for (const side of [1, -1]) { ln = alongLine(pts, text, F.ital(size), size, size * .1, side, most); if (ln) break; } if (ln) { px = size; break; } }
      if (ln) { tally('river', true); put('river', ln, () => drawLine(ln, WATERINK, ink3, px * .26)); continue; }
      // too short or too winding for its name: the name stands beside it, turned the way the river runs
      const n = pts.length / 2, size = 16, font = F.ital(size); let best = null; for (const f of [.5, .36, .64, .24, .76]) { const i = clamp(Math.round((n - 1) * f), 1, n - 2), i0 = Math.max(0, i - 4), i1 = Math.min(n - 1, i + 4); let a = Math.atan2(pts[i1 * 2 + 1] - pts[i0 * 2 + 1], pts[i1 * 2] - pts[i0 * 2]); if (Math.cos(a) < 0) a += Math.PI; a = clamp(Math.atan2(Math.sin(a), Math.cos(a)), -1.15, 1.15);
        for (const sd of [-1, 1]) { const off = size * .7 + 3, t = setText(text, font, size, size * .04, pts[i * 2] + Math.sin(a) * off * sd, pts[i * 2 + 1] - Math.cos(a) * off * sd, 0, a, false); if (!free(t.boxes, 3)) continue; const cost = inkUnder(t.boxes[0]) + Math.abs(f - .5); if (cost < 1.2 && (!best || cost < best.cost)) best = { cost, t }; } }
      tally('river', !!best); if (best) { const t = best.t; put('river', t, () => drawText(t, WATERINK, ink3, size * .26)); } else say('no room for the river', r.name); } }
  for (const l of P.lakes) { if (!l.name) continue; const px = 17.5, font = F.ital(px), bx = [SX(l.box[0]), SY(l.box[1]), SX(l.box[2]), SY(l.box[3])], t = beside({ sb: bx, ob: null }, cap1(l.name), font, px, px * .03, false, { gap: 5, ink: 1 }); tally('lake', !!t); if (t) put('lake', t, () => drawText(t, WATERINK, 'rgba(8,11,15,.74)', px * .26)); else say('no room for the lake', l.name); }

  // ---- the lesser places: named only where there is clearly room ----
  for (const p of PLACES.filter(p => p.key === 'lord' && !p.cap && nameOf(p.s)).sort((a, b) => a.s.id - b.s.id)) { const px = 16.5, t = beside(p, nameOf(p.s), F.ital(px), px, px * .02, false, { gap: 4, pad: 5, tries: 8, most: .5 }); tally('seat', !!t); if (t) put('seat', t, () => drawText(t, '#e9b3a2', HALO, px * .27)); }
  for (const p of PLACES.filter(p => p.rank === 2 && nameOf(p.s)).sort((a, b) => a.s.id - b.s.id)) { const px = 16.5, t = beside(p, nameOf(p.s), F.ital(px), px, px * .02, false, { gap: 4, pad: 5, tries: 8, most: .7 }); tally('crossing', !!t); if (t) put('crossing', t, () => drawText(t, '#bccde4', HALO, px * .27)); }
  for (const p of PLACES.filter(p => p.key === 'village' && !p.cap && nameOf(p.s)).sort((a, b) => a.s.id - b.s.id)) { const px = 16.5, t = beside(p, nameOf(p.s), F.ital(px), px, px * .02, false, { gap: 4, pad: 5, tries: 8, most: .45 }); tally('village', !!t); if (t) put('village', t, () => drawText(t, '#dbcfb2', HALO, px * .27)); }
  // ---- the great roads that have a name: lettered along the road, last of all ----
  { const longest = new Map(); for (const nr of P.net.named) { const b = longest.get(nr.name); if (!b || nr.len > b.len) longest.set(nr.name, nr); }
    for (const nr of [...longest.values()].sort((a, b) => b.len - a.len)) { const px = 15.5, font = F.ital(px), ln = alongLine(sheetLine(nr.p), cap1(nr.name), font, px, px * .14, 1, 1.1) || alongLine(sheetLine(nr.p), cap1(nr.name), font, px, px * .14, -1, 1.1); tally('road', !!ln); if (ln) put('road', ln, () => drawLine(ln, 'rgba(226,196,138,.92)', 'rgba(8,10,13,.74)', px * .27)); } }

  // ---------------------------------------------------------------------------------------------------------------- now it is drawn: lettering of the ground, signs, names
  if (!o.ledger) {
  ctx.save(); mapClip(); SHEET();
  for (const l of LETTERED) if (l.kind === 'realm' || l.kind === 'land') l.draw();
  for (const p of PLACES.slice().sort((a, b) => a.y - b.y)) { ctx.save(); ctx.translate(p.x, p.y); if (p.ang) { let a = p.ang; ctx.rotate(a); } SIGN[p.key].draw(ctx, p.cap ? tintOf(p.cap) : null); ctx.restore(); }
  for (const l of LETTERED) if (l.kind !== 'realm' && l.kind !== 'land') l.draw();
  ctx.restore();
  } else { self.GROUND = sheet(cv.width, cv.height); self.GROUND.getContext('2d').drawImage(cv, 0, 0); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); }   // for the ledger: the ground is put by, and the ornaments go on an empty sheet

  // ---------------------------------------------------------------------------------------------------------------- the ornaments
  SHEET();
  const rule = (x0, y0, x1, y1, c, wd) => { ctx.strokeStyle = c; ctx.lineWidth = wd; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); };
  const rect = (x, y, w, h, c, wd) => { ctx.strokeStyle = c; ctx.lineWidth = wd; ctx.strokeRect(x, y, w, h); };
  // ---- the frame: a double rule, and between its lines a measure with a tick at every fifth cell of the world ----
  { ctx.lineCap = 'butt'; ctx.lineJoin = 'miter'; const a = 56, b = 76, c = 104, d = EDGE - 9;   // a: the outer rule · b to c: the measure · d: the inner rule, with a fine one at the picture
    ctx.fillStyle = PLATE; ctx.beginPath(); ctx.rect(0, 0, SW, SH); ctx.rect(mx0, my0, mw, mh); ctx.fill('evenodd');
    rect(a, a, SW - 2 * a, SH - 2 * a, BRONZE, 4); rect(a + 8, a + 8, SW - 2 * a - 16, SH - 2 * a - 16, 'rgba(226,204,152,.55)', 1.2);
    rect(b, b, SW - 2 * b, SH - 2 * b, 'rgba(226,204,152,.8)', 1.3); rect(c, c, SW - 2 * c, SH - 2 * c, 'rgba(226,204,152,.8)', 1.3);
    rect(d, d, SW - 2 * d, SH - 2 * d, BRONZE, 5); rect(mx0 - .75, my0 - .75, mw + 1.5, mh + 1.5, 'rgba(239,220,174,.85)', 1.5);
    const band = (horiz, lo, hi, at0, at1) => { const first = Math.ceil(lo / 5) * 5; for (let v = first; v <= hi; v += 5) { const t = at0 + (v - lo) * ppc, big = v % 25 === 0; if (t < at0 + 2 || t > at1 - 2) continue; for (const e of [0, 1]) { const len = big ? c - b : (c - b) * .42; ctx.strokeStyle = 'rgba(226,204,152,.78)'; ctx.lineWidth = big ? 1.5 : 1; ctx.beginPath(); if (horiz) { ctx.moveTo(t, e ? SH - c : b + (c - b) - len); ctx.lineTo(t, e ? SH - c + len : c); } else { ctx.moveTo(e ? SW - c : c - len, t); ctx.lineTo(e ? SW - c + len : c, t); } ctx.stroke(); } }
      // every other stretch of 25 cells is filled, as the measure of an old chart is
      const f0 = Math.floor(lo / 25) * 25; for (let v = f0; v < hi; v += 25) { if (((v / 25) % 2 + 2) % 2 !== 0) continue; const t0 = clamp(at0 + (v - lo) * ppc, at0, at1), t1 = clamp(at0 + (v + 25 - lo) * ppc, at0, at1); if (t1 - t0 < 1) continue; ctx.fillStyle = 'rgba(156,122,68,.5)'; for (const e of [0, 1]) { const h2 = (c - b) * .36; if (horiz) ctx.fillRect(t0, e ? SH - c + (c - b) * .32 : b + (c - b) * .32, t1 - t0, h2); else ctx.fillRect(e ? SW - c + (c - b) * .32 : b + (c - b) * .32, t0, h2, t1 - t0); } } };
    band(true, X0, X0 + cw, mx0, mx1); band(false, Y0, Y0 + ch, my0, my1);
    for (const [x, y] of [[b, b], [SW - c, b], [b, SH - c], [SW - c, SH - c]]) { const s = c - b, cx2 = x + s / 2, cy2 = y + s / 2; ctx.fillStyle = PLATE; ctx.fillRect(x, y, s, s); rect(x, y, s, s, 'rgba(226,204,152,.8)', 1.3); ctx.fillStyle = GOLD; ctx.beginPath(); ctx.moveTo(cx2, cy2 - 9); ctx.lineTo(cx2 + 9, cy2); ctx.lineTo(cx2, cy2 + 9); ctx.lineTo(cx2 - 9, cy2); ctx.closePath(); ctx.fill(); } }

  // ---- the rose of the winds, and a lesser star in the western sea ----
  const windrose = (x, y, r, full) => { const pt = (a, d) => [x + Math.sin(a) * d, y - Math.cos(a) * d]; ctx.lineJoin = 'miter'; ctx.lineCap = 'butt';
    const point = (a, len, wing, wa, light, dark) => { const tip = pt(a, len), l = pt(a - wa, wing), rt = pt(a + wa, wing); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(l[0], l[1]); ctx.lineTo(tip[0], tip[1]); ctx.closePath(); ctx.fillStyle = light; ctx.fill(); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(rt[0], rt[1]); ctx.lineTo(tip[0], tip[1]); ctx.closePath(); ctx.fillStyle = dark; ctx.fill();
      ctx.strokeStyle = PALE; ctx.lineWidth = full ? 1.2 : 1; ctx.beginPath(); ctx.moveTo(l[0], l[1]); ctx.lineTo(tip[0], tip[1]); ctx.lineTo(rt[0], rt[1]); ctx.lineTo(x, y); ctx.lineTo(l[0], l[1]); ctx.moveTo(x, y); ctx.lineTo(tip[0], tip[1]); ctx.stroke(); };
    if (!full) { ctx.fillStyle = 'rgba(9,12,16,.6)'; ctx.beginPath(); ctx.arc(x, y, r * .62, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(226,204,152,.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, r * .62, 0, TAU); ctx.stroke(); for (let k = 0; k < 4; k++) point((k + .5) * TAU / 4, r * .62, r * .17, TAU / 16, '#7d6238', '#14171b'); for (let k = 0; k < 4; k++) point(k * TAU / 4, r, r * .15, TAU / 8, BONE, '#14171b'); return; }
    ctx.fillStyle = 'rgba(9,12,16,.5)'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    for (const [rr, wd, c] of [[r, 2.2, GOLD], [r * .955, 1, 'rgba(226,204,152,.8)'], [r * .86, 1, 'rgba(226,204,152,.8)'], [r * .6, .9, 'rgba(226,204,152,.45)']]) { ctx.strokeStyle = c; ctx.lineWidth = wd; ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.stroke(); }
    for (let k = 0; k < 128; k++) { const a = k * TAU / 128, big = k % 4 === 0, p0 = pt(a, r * (big ? .86 : .9)), p1 = pt(a, r * .955); rule(p0[0], p0[1], p1[0], p1[1], 'rgba(226,204,152,.78)', big ? 1.4 : .9); }
    for (let k = 0; k < 32; k++) if (k % 2) { const a = k * TAU / 32, p0 = pt(a, r * .22), p1 = pt(a, r * .6); rule(p0[0], p0[1], p1[0], p1[1], 'rgba(226,204,152,.5)', 1); }
    for (let k = 0; k < 8; k++) point((k + .5) * TAU / 8, r * .52, r * .2, TAU / 32, '#7d6238', '#14171b');
    for (let k = 0; k < 4; k++) point((k + .5) * TAU / 4, r * .74, r * .17, TAU / 16, GOLD, '#14171b');
    for (let k = 0; k < 4; k++) point(k * TAU / 4, k ? r * .955 : r * 1.0, r * .15, TAU / 8, BONE, '#14171b');
    ctx.fillStyle = '#14171b'; ctx.beginPath(); ctx.arc(x, y, r * .045, 0, TAU); ctx.fill(); ctx.strokeStyle = PALE; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.font = F.cinzel(46, 600); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round'; ctx.strokeStyle = HALO; ctx.lineWidth = 9; ctx.strokeText('N', x, y - r - 26); ctx.fillStyle = PALE; ctx.fillText('N', x, y - r - 26); };
  windrose(ROSE.x, ROSE.y, ROSE.r, true); windrose(STAR.x, STAR.y, STAR.r, false);

  // ---- a ship under sail, in line: a cog of one mast, as the merchants of such a coast would sail ----
  const ship = (x, y, s, dir) => { ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s); ctx.lineJoin = ctx.lineCap = 'round'; const INK = 'rgba(234,214,166,.95)', DIM = 'rgba(234,214,166,.56)', FAINT = 'rgba(234,214,166,.3)', BODY = '#0c1016', WAVE = 'rgba(150,182,208,.6)';
    const st = (d, c, w) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(typeof d === 'string' ? new Path2D(d) : d); }, fl = (d, c) => { ctx.fillStyle = c; ctx.fill(typeof d === 'string' ? new Path2D(d) : d); };
    // stays and shrouds, behind everything
    st('M6 -156 L120 -56 M6 -156 L-91 -55 M6 -138 L-34 -20 M6 -138 L-20 -18 M6 -138 L34 -17 M6 -138 L46 -19', DIM, .9);
    st('M-27.5 -40 L-15.5 -39 M-23 -60 L-11.5 -59 M-18 -80 L-7.5 -79 M-13 -100 L-3.5 -99.4 M-8 -118 L.5 -117.6', FAINT, .8);
    // the sail, bellied to leeward, with its seams, its reef band and the shade on its lee side
    const sail = new Path2D('M-54 -123 L62 -127 C77 -100 77 -66 62 -40 C38 -48 -22 -47 -48 -38 C-59 -64 -61 -98 -54 -123 Z'); fl(sail, BODY); ctx.save(); ctx.clip(sail);
    for (let i = 0; i < 6; i++) { const t = (i + 1) / 7, xt = -54 + 116 * t, xb = -48 + 110 * t; ctx.strokeStyle = DIM; ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(xt, -126); ctx.quadraticCurveTo(xt + 10 * t + 2, -82, xb, -38); ctx.stroke(); }
    st('M-58 -66 C-20 -74 30 -74 72 -68', DIM, .9); ctx.strokeStyle = DIM; ctx.lineWidth = .9; ctx.beginPath(); for (let i = 0; i < 9; i++) { const xr = -48 + i * 13.4; ctx.moveTo(xr, -70.5); ctx.lineTo(xr - 1, -64); } ctx.stroke();
    ctx.strokeStyle = FAINT; ctx.lineWidth = .8; ctx.beginPath(); for (let j = -122; j < -40; j += 4.6) { ctx.moveTo(44, j); ctx.lineTo(76, j + 5); } ctx.stroke(); ctx.restore(); st(sail, INK, 1.5);
    st('M6 -14 L6 -160', INK, 2.3); st('M-57 -123 L65 -127.2', INK, 2.6);
    fl('M-3 -131 L-5 -141 L17 -141 L15 -131 Z', BODY); st('M-3 -131 L-5 -141 L17 -141 L15 -131 Z', INK, 1.3);
    fl('M6 -160 C19 -163 29 -154 46 -158 L38 -153 L46 -148 C29 -147 19 -152 6 -150 Z', INK);
    // the castles, the hull with its strakes, the bowsprit
    for (const d of ['M-90 -33 L-93 -55 L-51 -55 L-49 -27 L-68 -26 Z', 'M66 -25 L63 -44 L99 -51 L92 -40 Z']) { fl(d, BODY); st(d, INK, 1.4); } st('M-86 -55 L-85 -47 M-78 -55 L-77.5 -47 M-70 -55 L-69.8 -47 M-62 -55 L-62 -47 M-92 -47 L-50.4 -47 M70 -45 L70.6 -38 M78 -46.6 L78.4 -38.6 M86 -48.2 L86.2 -39.4', DIM, .9);
    st('M88 -40 L122 -57', INK, 1.8);
    const hull = new Path2D('M-84 -34 C-82 -17 -76 -1 -63 9 q7 -4 14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 C70 1 82 -15 92 -40 C84 -34 76 -28 66 -24 C30 -12 -34 -12 -68 -26 Z'); fl(hull, BODY);
    ctx.save(); ctx.clip(hull); for (const k of [7, 14, 21]) st(`M-86 ${-33 + k} C-76 ${-22 + k} -34 ${-12 + k} 0 ${-13 + k} C34 ${-12 + k} 70 ${-22 + k} 94 ${-40 + k}`, DIM, .9); ctx.strokeStyle = FAINT; ctx.lineWidth = .8; ctx.beginPath(); for (let i = -70; i < 60; i += 5) { ctx.moveTo(i, 2); ctx.lineTo(i + 3, 10); } ctx.stroke(); ctx.restore();
    st('M-63 9 C-76 -1 -82 -17 -84 -34 L-68 -26 C-34 -12 30 -12 66 -24 C76 -28 84 -34 92 -40 C82 -15 70 1 49 9', INK, 1.7);
    // the water: under the hull, the wave at the bow, the wake
    st('M-63 9 q7 -4 14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0', WAVE, 1.2); st('M46 12 C60 2 76 0 84 8 C88 12 84 17 79 14 M70 17 C82 10 98 12 108 18 M96 26 q8 -4 16 0 t16 0', WAVE, 1.2);
    st('M-70 17 q-9 -4 -18 0 t-18 0 t-18 0 M-52 26 q-8 -4 -16 0 t-16 0 t-16 0 t-16 0 M-20 20 q7 -3.6 14 0 t14 0 M16 28 q7 -3.6 14 0 t14 0 t14 0 M-134 30 q-8 -4 -16 0 t-16 0 M52 36 q7 -3.6 14 0 t14 0', WAVE, 1.1);
    ctx.restore(); };
  ship(SHIP.x, SHIP.y, SHIP.s, 1); ship(SHIP2.x, SHIP2.y, SHIP2.s, -1);

  // ---- a tablet for the title and one for the signs ----
  const tablet = (x, y, w, h) => { const r = 26, path = () => { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.arc(x + w, y, r, Math.PI, Math.PI / 2, true); ctx.lineTo(x + w, y + h - r); ctx.arc(x + w, y + h, r, -Math.PI / 2, Math.PI, true); ctx.lineTo(x + r, y + h); ctx.arc(x, y + h, r, 0, -Math.PI / 2, true); ctx.lineTo(x, y + r); ctx.arc(x, y, r, Math.PI / 2, 0, true); ctx.closePath(); };
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 40 * u; ctx.shadowOffsetY = 8 * u; path(); const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#12161c'); g.addColorStop(1, '#0c0f13'); ctx.fillStyle = g; ctx.fill(); ctx.restore();
    ctx.lineJoin = 'round'; path(); ctx.strokeStyle = BRONZE; ctx.lineWidth = 3.4; ctx.stroke(); ctx.strokeStyle = 'rgba(226,204,152,.6)'; ctx.lineWidth = 1.1; ctx.strokeRect(x + 15, y + 15, w - 30, h - 30);
    for (const [cx2, cy2] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) { ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(cx2 + (cx2 === x ? 1 : -1) * 0, cy2, 5, 0, TAU); ctx.fill(); } };
  const centred = (text, font, track, x, y, fill) => { ctx.font = font; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; if ('letterSpacing' in ctx) ctx.letterSpacing = track + 'px'; const w = ctx.measureText(text).width - track; ctx.fillStyle = fill; ctx.fillText(text, x - w / 2, y); if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'; return w; };
  const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'], inWords = n => WORDS[n] || String(n);
  { const { x, y, w, h } = TITLE, cx2 = x + w / 2; tablet(x, y, w, h);
    const g = ctx.createLinearGradient(0, y + 110, 0, y + 232); g.addColorStop(0, '#f3e3b6'); g.addColorStop(1, '#c9a467'); centred('GRAVITAS', F.cinzel(114, 400), 28, cx2, y + 212, g);
    const yr = y + 262; rule(cx2 - 300, yr, cx2 - 22, yr, 'rgba(201,164,103,.8)', 1.4); rule(cx2 + 22, yr, cx2 + 300, yr, 'rgba(201,164,103,.8)', 1.4); ctx.fillStyle = GOLD; ctx.beginPath(); ctx.moveTo(cx2, yr - 9); ctx.lineTo(cx2 + 9, yr); ctx.lineTo(cx2, yr + 9); ctx.lineTo(cx2 - 9, yr); ctx.closePath(); ctx.fill();
    if (o.ledger) { centred('A chart of the continent,', F.ital(56), .6, cx2, y + 338, 'rgba(236,224,194,.92)'); centred('inked where you have been', F.ital(56), .6, cx2, y + 402, 'rgba(236,224,194,.92)'); } else {
    centred('A chart of the continent,', F.ital(40), .6, cx2, y + 330, 'rgba(236,224,194,.92)'); centred(`its ${inWords(G.realms.length)} realms, their roads and towns`, F.ital(40), .6, cx2, y + 382, 'rgba(236,224,194,.92)'); } }
  if (!o.ledger) { const { x, y, w, h } = LEGEND, cx2 = x + w / 2; tablet(x, y, w, h); centred('THE SIGNS', F.cinzel(34, 600), 9, cx2, y + 74, PALE); rule(x + 60, y + 98, x + w - 60, y + 98, 'rgba(201,164,103,.7)', 1.2);
    const word = (k, plain) => { const s = MapView.SIGN && MapView.SIGN[k] && MapView.SIGN[k][0]; return s ? cap1(String(s).replace(/^(a|an|the)\s+/i, '')) : plain; }, way = (k, plain) => (MapView.WAY && MapView.WAY[k]) || plain;
    const rows = [['city', word('city', 'City')], ['town', word('town', 'Town')], ['village', word('village', 'Village')], ['cap', 'Chief seat of a realm'], ['lord', word('lord', 'Lord’s seat')], ['pass', word('pass', 'Pass')], ['ferry', word('ferry', 'Ferry')], ['bridge', word('bridge', 'Bridge')], ['great', way('great', 'Great road')], ['road', way('road', 'Road')], ['realm', 'Border of a realm'], ['land', 'Border of a land']].slice(0, ROWS);
    let ry = y + 112 + 22.5; const sx = x + 106, tx = x + 180; ctx.lineCap = 'round';
    for (const [k, label] of rows) { ctx.save(); const line = (dash, c, wd) => { ctx.setLineDash(dash); ctx.strokeStyle = c; ctx.lineWidth = wd; ctx.beginPath(); ctx.moveTo(sx - 46, ry); ctx.lineTo(sx + 46, ry); ctx.stroke(); ctx.setLineDash([]); };
      if (SIGN[k]) { const b = SIGN[k].box; ctx.translate(sx, ry - (b[1] + b[3]) / 2); SIGN[k].draw(ctx, null); } else if (k === 'cap') { ctx.translate(sx - 6, ry + 14); SIGN.town.draw(ctx, TINT[3]); }
      else if (k === 'great') { line([], 'rgba(7,9,12,.62)', 7.4); line([], BRONZE, 4.8); line([], PALE, 2); } else if (k === 'road') { line([], 'rgba(7,9,12,.5)', 4.2); line([], 'rgba(226,204,152,.86)', 1.8); }
      else if (k === 'realm') { line([11, 6, .1, 6], 'rgba(10,12,15,.55)', 4.4); line([11, 6, .1, 6], 'rgba(244,226,180,.9)', 2); } else if (k === 'land') line([.1, 6], 'rgba(236,214,160,.6)', 1.6);
      ctx.restore(); ctx.font = F.text(27); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(236,224,194,.94)'; ctx.fillText(label, tx, ry + 1); ry += 45; }
    // a day's journey, as the game reckons it (MapRoads.DAY: cells a day on a great road, a road, a track, a path)
    const DAY = (self.MapRoads && MapRoads.DAY) || [8.5, 6.5, 5, 3.6]; ry = y + 112 + ROWS * 45; rule(x + 60, ry + 12, x + w - 60, ry + 12, 'rgba(201,164,103,.7)', 1.2); centred('A DAY’S JOURNEY', F.cinzel(23, 600), 6, cx2, ry + 58, PALE); ry += 36 + 44 + 30;
    for (const [cells2, label] of [[DAY[0], 'days on a ' + way('great', 'Great road').toLowerCase()], [DAY[1], 'days on a ' + way('road', 'Road').toLowerCase()]]) { const d = cells2 * ppc, n = 5, bx = cx2 - d * n / 2; ctx.lineCap = 'butt';
      for (let i = 0; i < n; i++) { ctx.fillStyle = i % 2 ? '#0c0f13' : GOLD; ctx.fillRect(bx + i * d, ry, d, 9); } rect(bx, ry, d * n, 9, PALE, 1.2); ctx.font = F.num(21); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = PALE; for (let i = 0; i <= n; i++) { rule(bx + i * d, ry - 5, bx + i * d, ry, PALE, 1.2); ctx.fillText(String(i), bx + i * d, ry - 10); }
      ctx.font = F.ital(22); ctx.fillStyle = 'rgba(236,224,194,.86)'; ctx.fillText(label, cx2, ry + 34); ry += 84; } }

  // for the maker of the chart: every box that lettering was held against (CHART_BOXES=1)
  if (o.boxes) { const seen = new Set(); ctx.lineWidth = 1; for (const c of cells) for (const b of c) { if (seen.has(b)) continue; seen.add(b); ctx.save(); ctx.translate(b.cx, b.cy); ctx.rotate(Math.atan2(b.s, b.c)); ctx.strokeStyle = b.tag === 'sign' ? 'rgba(255,80,80,.9)' : b.tag === 'fixed' ? 'rgba(80,160,255,.9)' : 'rgba(80,255,120,.9)'; ctx.strokeRect(-b.hw, -b.hh, b.hw * 2, b.hh * 2); ctx.restore(); } }

  // ---------------------------------------------------------------------------------------------------------------- hand it over
  // the last check: no lettering on other lettering, none on an ornament, none out of the frame; and how many letters of a realm's name lie on a sign (the one thing allowed, when a realm is full of them)
  const check = { crossed: 0, cut: 0, onSign: 0 }; { const crossed = new Set(), onSign = new Set(), cut = new Set();
    for (const c of cells) for (const a of c) { if (a.of == null) continue; if (!inside(a, 0)) cut.add(a.of);
      for (const b of c) { if (b === a || b.of === a.of || apart(a, b, 0)) continue; if (b.of != null) crossed.add(Math.min(a.of, b.of) + ':' + Math.max(a.of, b.of)); else if (b.tag === 'sign' && a.tag === 'realm') onSign.add(a.of); else crossed.add(a.of + ':' + b.tag); } }
    check.crossed = crossed.size; check.cut = cut.size; check.onSign = onSign.size; }

  self.CHART = cv; self.SMALL = (wide => { const c2 = sheet(wide, cv.height * wide / cv.width), g = c2.getContext('2d'); g.imageSmoothingQuality = 'high'; let src = cv; while (src.width / 2 > wide) { const t = sheet(src.width / 2, src.height / 2), tg = t.getContext('2d'); tg.imageSmoothingQuality = 'high'; tg.drawImage(src, 0, 0, t.width, t.height); src = t; } g.drawImage(src, 0, 0, c2.width, c2.height); return c2; })(o.preview);
  if (o.ledger) { const webp = async (c, q) => new Uint8Array(await (await new Promise(done => c.toBlob(done, 'image/webp', q))).arrayBuffer()); self.FILES = { ground: await webp(self.GROUND, .8), marks: await webp(cv, .86) }; return { size: [cv.width, cv.height], count, check, log, bytes: { ground: self.FILES.ground.length, marks: self.FILES.marks.length }, ms: Math.round(performance.now() - t0) }; }
  const bytes = async c => new Uint8Array(await (await new Promise(done => c.toBlob(done, 'image/png'))).arrayBuffer()); self.FILES = { chart: await bytes(self.CHART), preview: await bytes(self.SMALL) };
  return { size: [cv.width, cv.height], count, check, log, bytes: { chart: self.FILES.chart.length, preview: self.FILES.preview.length }, ms: Math.round(performance.now() - t0) };
}

// ======================================================================================================================================
// The browser writes a PNG fast, not small. The same picture is packed again here: every dot stays as it is, and the file loses a third of its weight.
function repack(png) { const zlib = require('zlib'); try {
  const table = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; }), crc = b => { let c = -1; for (let i = 0; i < b.length; i++) c = table[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const chunk = (type, data) => { const h = Buffer.alloc(8), t = Buffer.alloc(4); h.writeUInt32BE(data.length, 0); h.write(type, 4, 'latin1'); t.writeUInt32BE(crc(Buffer.concat([h.subarray(4), data])), 0); return Buffer.concat([h, data, t]); };
  let head = null; const idat = [], before = []; for (let at = 8; at < png.length;) { const len = png.readUInt32BE(at), type = png.toString('latin1', at + 4, at + 8), data = png.subarray(at + 8, at + 8 + len); at += 12 + len; if (type === 'IHDR') head = Buffer.from(data); else if (type === 'IDAT') idat.push(data); else if (type === 'IEND') break; else if (!idat.length && type !== 'PLTE') before.push(chunk(type, data)); }
  if (!head || head[8] !== 8 || (head[9] !== 6 && head[9] !== 2) || head[12]) return png;   // only plain pictures of 8 bits, with or without alpha
  const w = head.readUInt32BE(0), h = head.readUInt32BE(4), n = head[9] === 6 ? 4 : 3, row = w * n, raw = zlib.inflateSync(Buffer.concat(idat)), px = Buffer.alloc(row * h); let opaque = n === 4;
  for (let y = 0; y < h; y++) { const f = raw[y * (row + 1)], i0 = y * (row + 1) + 1, o0 = y * row; for (let x = 0; x < row; x++) { const a = x >= n ? px[o0 + x - n] : 0, b = y ? px[o0 + x - row] : 0, c = x >= n && y ? px[o0 + x - row - n] : 0; let pr = 0;
      if (f === 1) pr = a; else if (f === 2) pr = b; else if (f === 3) pr = (a + b) >> 1; else if (f === 4) { const q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c); pr = pa <= pb && pa <= pc ? a : pb <= pc ? b : c; } px[o0 + x] = (raw[i0 + x] + pr) & 255; } }
  if (opaque) for (let i = 3; i < px.length; i += 4) if (px[i] !== 255) { opaque = false; break; }
  const m = opaque ? 3 : n, line = w * m, img = opaque ? Buffer.alloc(line * h) : px; if (opaque) for (let i = 0, j = 0; i < px.length; i += 4, j += 3) { img[j] = px[i]; img[j + 1] = px[i + 1]; img[j + 2] = px[i + 2]; }
  // each row with the filter that leaves the smallest numbers
  const out = Buffer.alloc((line + 1) * h), tries = [0, 1, 2, 3, 4].map(() => Buffer.alloc(line));
  for (let y = 0; y < h; y++) { const o0 = y * line, sum = [0, 0, 0, 0, 0]; for (let x = 0; x < line; x++) { const v = img[o0 + x], a = x >= m ? img[o0 + x - m] : 0, b = y ? img[o0 + x - line] : 0, c = x >= m && y ? img[o0 + x - line - m] : 0, q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c), pre = [0, a, b, (a + b) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c];
      for (let k = 0; k < 5; k++) { const d = (v - pre[k]) & 255; tries[k][x] = d; sum[k] += d < 128 ? d : 256 - d; } }
    let best = 0; for (let k = 1; k < 5; k++) if (sum[k] < sum[best]) best = k; out[y * (line + 1)] = best; tries[best].copy(out, y * (line + 1) + 1); }
  head[9] = opaque ? 2 : head[9]; return Buffer.concat([png.subarray(0, 8), chunk('IHDR', head), ...before, chunk('IDAT', zlib.deflateSync(out, { level: 7, memLevel: 9 })), chunk('IEND', Buffer.alloc(0))]);
} catch (e) { return png; } }

(async () => {
  for (const f of NEED.concat(FONTS.map(v => 'ui/fonts/' + v[3]))) if (!fs.existsSync(path.join(GAME, f))) { console.error(`Not there: ${path.join(GAME, f)}\nGive the folder of the game (play/game) or of a packed build as the first argument.`); process.exit(1); }
  const started = Date.now(), width = +process.env.CHART_WIDTH || (LEDGER ? 3600 : 5400);
  const face = FONTS.map(([family, weight, style, file]) => `@font-face { font-family: '${family}'; font-weight: ${weight}; font-style: ${style}; src: url(data:font/woff2;base64,${fs.readFileSync(path.join(GAME, 'ui', 'fonts', file)).toString('base64')}) format('woff2'); }`).join('\n');
  const browser = await chromium.launch(), page = await browser.newPage(), errors = [];
  page.on('pageerror', e => errors.push(String(e.stack || e))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  try {
    await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${face}\nbody { margin: 0; background: #090b0e; }</style></head><body>${FONTS.map(([family, weight, style]) => `<span style="font-family:'${family}';font-weight:${weight};font-style:${style}">a1</span>`).join('')}</body></html>`);
    for (const f of NEED) await page.addScriptTag({ path: path.join(GAME, f) });
    const res = await page.evaluate(`(${chart})(${JSON.stringify({ width, preview: Math.min(2560, width), ppc: +process.env.CHART_PPC || 0, q: +process.env.CHART_Q || 0, shiftX: +process.env.CHART_SHIFT_X || 0, shiftY: +process.env.CHART_SHIFT_Y || 0, boxes: !!process.env.CHART_BOXES, ledger: LEDGER })})`);
    fs.mkdirSync(OUT, { recursive: true });
    for (const [key, file] of LEDGER ? [['ground', 'chart-ground.webp'], ['marks', 'chart-marks.webp']] : [['chart', 'chart.png'], ['preview', 'chart-preview.png']]) { const parts = [], STEP = 6 << 20; for (let at = 0; at < res.bytes[key]; at += STEP) parts.push(Buffer.from(await page.evaluate(([k, a, b]) => { const v = self.FILES[k].subarray(a, b); let s = ''; for (let i = 0; i < v.length; i += 32768) s += String.fromCharCode.apply(null, v.subarray(i, i + 32768)); return btoa(s); }, [key, at, Math.min(res.bytes[key], at + STEP)]), 'base64'));
      const png = LEDGER ? Buffer.concat(parts) : repack(Buffer.concat(parts)); fs.writeFileSync(path.join(OUT, file), png); console.log(`${path.join(OUT, file)}  ${key === "preview" ? "preview" : res.size.join(" by ")}  ${(png.length / 1048576).toFixed(1)} MB`); }
    console.log(`check: ${res.check.crossed} names cross another name or an ornament, ${res.check.cut} are cut by the frame, ${res.check.onSign} names of realms touch a sign`);
    console.log('lettered (left out): ' + Object.keys(res.count).map(k => `${k} ${res.count[k][0]} (${res.count[k][1]})`).join(', '));
    if (process.env.CHART_DEBUG) console.log(res.log.join('\n'));
    console.log(`made in ${((Date.now() - started) / 1000).toFixed(1)} s` + (errors.length ? `\nERRORS in the page:\n${errors.join('\n')}` : ''));
  } catch (e) { console.error(String(e && e.stack || e)); if (errors.length) console.error(errors.join('\n')); process.exitCode = 1; }
  await browser.close();
})();
