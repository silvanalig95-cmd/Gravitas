// Renders the continent for the world bible: realms.png or lands.png.
//   node design/world/make-maps.js [realms|lands]    writes design/world/maps/<name>.png; needs Playwright (NODE_PATH)
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const GAME = path.join(__dirname, '../../play/game').replace(/\\/g, '/'), OUT = path.join(__dirname, 'maps');
const which = process.argv[2] || 'realms';
const page = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: Cinzel; font-weight: 400; src: url('file://${GAME}/ui/fonts/cinzel-400.woff2'); }
@font-face { font-family: Cinzel; font-weight: 600; src: url('file://${GAME}/ui/fonts/cinzel-600.woff2'); }
@font-face { font-family: Spectral; font-weight: 400; src: url('file://${GAME}/ui/fonts/spectral-400.woff2'); }
@font-face { font-family: Spectral; font-weight: 600; src: url('file://${GAME}/ui/fonts/spectral-600.woff2'); }
@font-face { font-family: Spectral; font-weight: 400; font-style: italic; src: url('file://${GAME}/ui/fonts/spectral-400i.woff2'); }
body { margin: 0; background: #0d1014; } .f { font-family: Cinzel; } .g { font-family: Spectral; }
</style></head><body><span class="f">a</span><span class="f" style="font-weight:600">a</span><span class="g">a</span><span class="g" style="font-weight:600">a</span><span class="g" style="font-style:italic">a</span>
<script src="file://${GAME}/world.js"></script><script src="file://${GAME}/data/world-map.js"></script>
<script>
window.draw = async function (which) {
  await document.fonts.ready; await Promise.all(['400 20px Cinzel', '600 20px Cinzel', '400 20px Spectral', '600 20px Spectral', 'italic 400 20px Spectral'].map(f => document.fonts.load(f)));
  const G = World.load(GravitasMap), w = G.w, h = G.h, C = G.cells, SEA = World.BIOMES.indexOf('sea'), ICE = World.BIOMES.indexOf('ice'), PEAKS = World.BIOMES.indexOf('peaks');
  const S = which === 'lands' ? 11 : 8;
  // open sea against lakes
  const open = new Uint8Array(w * h); { const q = []; for (let x = 0; x < w; x++) q.push(x, (h - 1) * w + x); for (let y = 0; y < h; y++) q.push(y * w, y * w + w - 1); const seen = new Uint8Array(w * h); while (q.length) { const i = q.pop(); if (seen[i]) continue; seen[i] = 1; if (C.biome[i] !== SEA) continue; open[i] = 1; const x = i % w, y = (i / w) | 0; if (x > 0) q.push(i - 1); if (x < w - 1) q.push(i + 1); if (y > 0) q.push(i - w); if (y < h - 1) q.push(i + w); } }
  // crop to the land
  let x0 = w, x1 = 0, y0 = h, y1 = 0; for (let i = 0; i < w * h; i++) if (C.biome[i] !== SEA) { const x = i % w, y = (i / w) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  x0 = Math.max(0, x0 - 6); y0 = Math.max(0, y0 - 6); x1 = Math.min(w - 1, x1 + 6); y1 = Math.min(h - 1, y1 + 6);
  const mw = (x1 - x0 + 1) * S, mh = (y1 - y0 + 1) * S, LEG = which === 'lands' ? 0 : 1120, TOP = 0;
  const cv = document.createElement('canvas'); cv.width = mw + LEG; cv.height = mh + TOP; document.body.appendChild(cv); const g = cv.getContext('2d');
  g.fillStyle = '#0d1014'; g.fillRect(0, 0, cv.width, cv.height);
  const X = x => (x - x0 + 0.5) * S, Y = y => (y - y0 + 0.5) * S + TOP;
  const HUE = ['#338ced', '#e24d8b', '#e76624', '#00a888', '#d28e05', '#9887ef', '#0aac23', '#eb6263'];   // Sorrowric, Marrowric, Yarrowmark, Aldricmark, Brockmere, Greymouth, Barrow Realm, Reaver Coast
  const rgb = hx => [1, 3, 5].map(i => parseInt(hx.slice(i, i + 2), 16));
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const DARK = [20, 23, 27], NOBODY = [58, 58, 56], ICEC = [92, 104, 114], LAKE = [26, 40, 54];
  // --- ground
  const img = g.createImageData(mw, mh), D = img.data;
  for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) { const i = cy * w + cx, b = C.biome[i]; let c;
    if (b === SEA) c = open[i] ? [13, 16, 20] : LAKE;
    else { const r = C.realm[i], e = Math.max(0, Math.min(1, (C.elev[i] - World.SEA) / (1 - World.SEA)));
      // light from the north-west, from the slope of the ground
      const il = i - 1 >= 0 ? C.elev[i - 1] : C.elev[i], iu = i - w >= 0 ? C.elev[i - w] : C.elev[i]; const slope = Math.max(-1, Math.min(1, ((C.elev[i] - il) + (C.elev[i] - iu)) * 26));
      let base = b === ICE ? mix(DARK, ICEC, 0.55) : r >= 0 ? mix(DARK, rgb(HUE[r]), which === 'lands' ? 0.30 : 0.44) : mix(DARK, NOBODY, 0.8);
      if (b === PEAKS) base = mix(base, [150, 150, 150], 0.25);
      const k = 0.86 + e * 0.35 + slope * 0.16; c = base.map(v => Math.max(0, Math.min(255, v * k))); }
    for (let py = 0; py < S; py++) for (let px = 0; px < S; px++) { const o = (((cy - y0) * S + py) * mw + (cx - x0) * S + px) * 4; D[o] = c[0]; D[o + 1] = c[1]; D[o + 2] = c[2]; D[o + 3] = 255; } }
  g.putImageData(img, 0, TOP);
  // --- coast, lake shores, borders of realms (and of lands)
  const seg = (ax, ay, bx, by) => { g.moveTo((ax - x0) * S, (ay - y0) * S + TOP); g.lineTo((bx - x0) * S, (by - y0) * S + TOP); };
  const edgeLines = (test, style, width) => { g.beginPath(); for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) { const i = cy * w + cx; if (cx < x1 && test(i, i + 1)) seg(cx + 1, cy, cx + 1, cy + 1); if (cy < y1 && test(i, i + w)) seg(cx, cy + 1, cx + 1, cy + 1); } g.strokeStyle = style; g.lineWidth = width; g.stroke(); };
  edgeLines((a, b) => (C.biome[a] === SEA) !== (C.biome[b] === SEA), 'rgba(190,200,210,0.55)', 1.4);
  if (which === 'lands') edgeLines((a, b) => C.biome[a] !== SEA && C.biome[b] !== SEA && C.land[a] !== C.land[b] && C.land[a] >= 0 && C.land[b] >= 0, 'rgba(230,220,190,0.42)', 1.2);
  for (let r = 0; r < G.realms.length; r++) edgeLines((a, b) => C.biome[a] !== SEA && C.biome[b] !== SEA && C.realm[a] !== C.realm[b] && (C.realm[a] === r || C.realm[b] === r), HUE[r], which === 'lands' ? 2.6 : 3);
  // --- rivers
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (const r of G.rivers) { g.beginPath(); r.pts.forEach(([x, y], k) => k ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))); g.strokeStyle = r.width === 1 ? 'rgba(104,150,190,0.45)' : 'rgba(118,168,210,0.95)'; g.lineWidth = r.width === 1 ? 1.2 : r.width === 2 ? 2.6 : 4.4; g.stroke(); }
  // --- ways
  for (const e of G.edges) { if (!e.pts || e.pts.length < 2) continue; g.beginPath(); e.pts.forEach(([x, y], k) => k ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)));
    if (e.kind === 'road' || e.kind === 'bridge') { g.strokeStyle = 'rgba(214,180,120,0.75)'; g.lineWidth = 1.6; g.setLineDash([]); }
    else if (e.kind === 'ferry') { g.strokeStyle = 'rgba(160,200,235,0.8)'; g.lineWidth = 1.4; g.setLineDash([5, 5]); }
    else if (e.kind === 'pass') { g.strokeStyle = 'rgba(230,230,230,0.7)'; g.lineWidth = 1.4; g.setLineDash([2, 4]); }
    else { g.strokeStyle = e.kind === 'track' ? 'rgba(214,180,120,0.30)' : 'rgba(214,180,120,0.13)'; g.lineWidth = 1; g.setLineDash([]); }
    g.stroke(); } g.setLineDash([]);
  // --- text helpers
  const text = (s, x, y, font, fill, o = {}) => { g.font = font; g.textAlign = o.align || 'center'; g.textBaseline = o.base || 'middle'; if (o.space) { try { g.letterSpacing = o.space; } catch (e) {} } if (o.halo !== 0) { g.lineWidth = o.halo || 4; g.strokeStyle = o.haloC || 'rgba(8,10,13,0.9)'; g.strokeText(s, x, y); } g.fillStyle = fill; g.fillText(s, x, y); try { g.letterSpacing = '0px'; } catch (e) {} };
  // --- sites
  const caps = new Set(G.realms.map(r => r.capital));
  for (const s of G.sites) { if (!s.kind) { if (which === 'lands') { g.fillStyle = 'rgba(230,220,200,0.25)'; g.fillRect(X(s.x) - 1, Y(s.y) - 1, 2, 2); } continue; }
    const x = X(s.x), y = Y(s.y);
    if (caps.has(s.id)) continue;
    if (s.kind === 'town') { const r = s.sub === 'city' ? 5 : s.sub === 'town' ? 3.2 : 1.8; g.beginPath(); if (s.sub === 'city') g.rect(x - r, y - r, 2 * r, 2 * r); else g.arc(x, y, r, 0, 7); g.fillStyle = s.sub === 'village' ? 'rgba(240,232,215,0.55)' : '#f0e8d7'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#0d1014'; g.stroke(); }
    else if (s.kind === 'lord' && which === 'lands') { g.beginPath(); g.moveTo(x, y - 5); g.lineTo(x + 4.5, y + 4); g.lineTo(x - 4.5, y + 4); g.closePath(); g.fillStyle = '#d6b478'; g.fill(); g.lineWidth = 1.2; g.strokeStyle = '#0d1014'; g.stroke(); }
    else if (s.kind === 'crossing' && which === 'lands') { g.beginPath(); g.moveTo(x - 4, y - 4); g.lineTo(x + 4, y + 4); g.moveTo(x + 4, y - 4); g.lineTo(x - 4, y + 4); g.strokeStyle = '#cfe2f2'; g.lineWidth = 2; g.stroke(); } }
  window.META = { mw, mh, S, x0, y0, LEG };
  if (which === 'lands') return drawLands();
  // === REALMS picture ===
  // names of rivers (the longer named ones) and lakes
  const byName = {}; for (const r of G.rivers) if (r.name && r.width >= 2) (byName[r.name] = byName[r.name] || []).push(...r.pts);
  for (const [n, pts] of Object.entries(byName)) { if (pts.length < 18) continue; const m = pts[(pts.length * 0.5) | 0]; text(n, X(m[0]) + 8, Y(m[1]) - 11, 'italic 400 23px Spectral', '#b4d4ec', { halo: 5 }); }
  const LK = { 'Gallow Water': [34, 30], 'Mourn Mere': [0, -4] }; for (const k of G.lakes) { const o = LK[k.name] || [0, 0]; text(k.name, X(k.x) + o[0], Y(k.y) + o[1], 'italic 400 23px Spectral', '#b4d4ec', { halo: 5 }); }
  // cities and the larger towns
  for (const s of G.sites) { if (s.kind !== 'town' || caps.has(s.id) || s.sub !== 'city') continue; text(s.name, X(s.x) + 11, Y(s.y) - 1, '600 27px Spectral', '#f0e8d7', { align: 'left', halo: 5.5 }); }
  // capitals
  for (const r of G.realms) { const s = G.sites[r.capital], x = X(s.x), y = Y(s.y); g.beginPath(); g.arc(x, y, 11, 0, 7); g.fillStyle = '#0d1014'; g.fill(); g.lineWidth = 3; g.strokeStyle = HUE[r.id]; g.stroke(); g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? 3.4 : 8; k ? g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fillStyle = '#f6efe0'; g.fill();
    const left = { 6: 0, 7: 1, 0: 0, 3: 1 }[r.id]; text(s.name, x + (left ? -18 : 18), y + 1, '600 33px Cinzel', '#f6efe0', { align: left ? 'right' : 'left', halo: 7 }); }
  // realm names
  const LAB = { 0: [282, 148, 50], 1: [50, 213, 32], 2: [168, 135, 44], 3: [224, 247, 44], 4: [122, 199, 40], 5: [96, 150, 36], 6: [70, 60, 36], 7: [325, 291, 30] };
  for (const r of G.realms) { const [lx, ly, sz] = LAB[r.id]; const nm = r.name.replace(/^the /, '').toUpperCase(); const parts = nm.split(' OF '); const lines = parts.length === 2 ? [parts[0] + ' OF', parts[1]] : nm.length > 16 ? [nm.split(' ').slice(0, -1).join(' '), nm.split(' ').slice(-1)[0]] : [nm];
    lines.forEach((ln, k) => text(ln, X(lx), Y(ly) + k * sz * 1.08, '600 ' + sz + 'px Cinzel', '#ffffff', { halo: 7, haloC: 'rgba(8,10,13,0.82)', space: '3px' }));
    text(r.ruler, X(lx), Y(ly) + lines.length * sz * 1.08 + 2, 'italic 400 ' + Math.round(sz * 0.66) + 'px Spectral', '#e9dfca', { halo: 5 }); }
  // the lands that belong to nobody
  for (const l of G.lands) { if (l.realm != null && l.realm >= 0) continue; const o = ({ 'the Grim Wolds': [-46, 14], 'Cinder Causeway': [30, -22], 'the Snow Ice': [0, 8], 'the Ironwall March': [-56, -10] })[l.name] || [0, 0]; text(l.name, X(l.x) + o[0], Y(l.y) + o[1], 'italic 400 21px Spectral', '#d6d2c8', { halo: 5 }); }
  text('THE ICE', X(300), Y(40), '600 44px Cinzel', '#d5dee6', { halo: 6, space: '12px' }); text('no way through', X(300), Y(40) + 40, 'italic 400 24px Spectral', '#d5dee6', { halo: 5 });
  // starts
  G.starts.forEach((id, k) => { const s = G.sites[id], x = X(s.x), y = Y(s.y); g.beginPath(); g.moveTo(x, y - 19); g.lineTo(x + 16, y); g.lineTo(x, y + 19); g.lineTo(x - 16, y); g.closePath(); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 3.5; g.strokeStyle = '#0d1014'; g.stroke(); text(String(k + 1), x, y + 1, '600 21px Spectral', '#0d1014', { halo: 0 }); });
  // --- legend
  const lx = mw + 36; let ly = 84; g.fillStyle = '#12161b'; g.fillRect(mw, 0, LEG, cv.height); g.fillStyle = 'rgba(214,180,120,0.5)'; g.fillRect(mw, 0, 2, cv.height);
  text('THE CONTINENT', lx, ly, '600 58px Cinzel', '#f6efe0', { align: 'left', halo: 0, space: '4px' }); ly += 58;
  text('Realms, capitals, waters, and the five places a run begins', lx, ly, 'italic 400 30px Spectral', '#c9c0ac', { align: 'left', halo: 0 }); ly += 32;
  text('Map of seed ' + G.seed + ': ' + G.sites.length + ' sites, ' + G.lands.length + ' lands, ' + G.realms.length + ' realms. North is up.', lx, ly + 8, '400 26px Spectral', '#9a927f', { align: 'left', halo: 0 }); ly += 93;
  const sitesOf = r => G.sites.filter(s => s.realm === r).length;
  for (const r of G.realms) { g.fillStyle = HUE[r.id]; g.fillRect(lx, ly - 20, 42, 42); g.strokeStyle = '#0d1014'; text(r.name.replace(/^the /, ''), lx + 62, ly - 9, '600 35px Cinzel', '#f6efe0', { align: 'left', halo: 0 }); text(r.ruler + ' · ' + G.sites[r.capital].name + ' · ' + r.lands.length + ' lands, ' + sitesOf(r.id) + ' sites', lx + 62, ly + 30, '400 26px Spectral', '#c9c0ac', { align: 'left', halo: 0 }); ly += 107; }
  g.fillStyle = 'rgb(50,50,49)'; g.fillRect(lx, ly - 20, 42, 42); text('Lands that belong to nobody', lx + 62, ly - 9, '600 35px Cinzel', '#f6efe0', { align: 'left', halo: 0 }); text(G.lands.filter(l => !(l.realm >= 0)).length + ' lands, ' + G.sites.filter(s => !(s.realm >= 0)).length + ' sites: the north ice roads, and the hills in the middle', lx + 62, ly + 30, '400 26px Spectral', '#c9c0ac', { align: 'left', halo: 0 }); ly += 107;
  g.fillStyle = 'rgb(60,67,74)'; g.fillRect(lx, ly - 20, 42, 42); text('Ice and peaks', lx + 62, ly - 9, '600 35px Cinzel', '#f6efe0', { align: 'left', halo: 0 }); text('No sites and no ways. Nobody crosses it.', lx + 62, ly + 30, '400 26px Spectral', '#c9c0ac', { align: 'left', halo: 0 }); ly += 139;
  // marks
  const mark = (draw, label, sub) => { draw(lx + 21, ly); text(label, lx + 62, ly - (sub ? 12 : 0), '600 30px Spectral', '#f6efe0', { align: 'left', halo: 0 }); if (sub) text(sub, lx + 62, ly + 25, '400 25px Spectral', '#c9c0ac', { align: 'left', halo: 0 }); ly += sub ? 62 : 44; };
  mark((x, y) => { g.beginPath(); g.arc(x, y, 11, 0, 7); g.fillStyle = '#0d1014'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#f6efe0'; g.stroke(); g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? 3.4 : 8; k ? g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fillStyle = '#f6efe0'; g.fill(); }, 'Capital', 'ringed in the colour of its realm');
  mark((x, y) => { g.fillStyle = '#f0e8d7'; g.fillRect(x - 5, y - 5, 10, 10); }, 'City (named), town (dot), village (small dot)');
  mark((x, y) => { g.beginPath(); g.moveTo(x, y - 13); g.lineTo(x + 11, y); g.lineTo(x, y + 13); g.lineTo(x - 11, y); g.closePath(); g.fillStyle = '#fff'; g.fill(); text('1', x, y + 1, '600 22px Spectral', '#0d1014', { halo: 0 }); }, 'A place where a run begins', '');
  ly += 14; G.starts.forEach((id, k) => { const s = G.sites[id], l = G.lands[s.land]; text((k + 1) + '   site ' + id + ', ' + l.name + ' (' + G.realms[s.realm].name.replace(/^the /, '') + ')', lx + 62, ly - 18, '400 26px Spectral', '#c9c0ac', { align: 'left', halo: 0 }); ly += 39; }); ly += 38;
  mark((x, y) => { g.beginPath(); g.moveTo(x - 14, y); g.lineTo(x + 14, y); g.strokeStyle = 'rgba(214,180,120,0.9)'; g.lineWidth = 2; g.stroke(); }, 'Road (1 day a move)', 'fainter: tracks and paths (1 or 2 days)');
  mark((x, y) => { g.beginPath(); g.setLineDash([5, 5]); g.moveTo(x - 14, y); g.lineTo(x + 14, y); g.strokeStyle = 'rgba(160,200,235,0.9)'; g.lineWidth = 2; g.stroke(); g.setLineDash([]); }, 'Ferry (3 days); dotted white: a pass (3 days)');
  mark((x, y) => { g.beginPath(); g.moveTo(x - 14, y + 4); g.quadraticCurveTo(x, y - 10, x + 14, y + 2); g.strokeStyle = 'rgba(118,168,210,0.95)'; g.lineWidth = 3; g.stroke(); }, 'River, lake');
  // scale: the mean length of a road move
  let n = 0, len = 0; for (const e of G.edges) if (e.kind === 'road') { const a = G.sites[e.a], b = G.sites[e.b]; len += Math.hypot(a.x - b.x, a.y - b.y); n++; } const per = len / n;
  ly += 14; g.strokeStyle = '#f6efe0'; g.lineWidth = 2; g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx + per * 10 * S, ly); g.moveTo(lx, ly - 7); g.lineTo(lx, ly + 7); g.moveTo(lx + per * 10 * S, ly - 7); g.lineTo(lx + per * 10 * S, ly + 7); g.stroke(); text('10 days by road, about', lx, ly + 26, '400 26px Spectral', '#c9c0ac', { align: 'left', halo: 0 }); ly += 102;
  text('Days between capitals, by the quickest way', lx, ly, '600 30px Spectral', '#f6efe0', { align: 'left', halo: 0 }); ly += 49;
  const ab = ['Sor', 'Lyc', 'Yar', 'Ald', 'Bro', 'Gre', 'Bar', 'Rea']; const cw = 108;
  ab.forEach((a, k) => text(a, lx + 120 + k * cw, ly, '600 25px Spectral', HUE[k], { halo: 0 })); ly += 41;
  for (const a of G.realms) { text(ab[a.id], lx, ly, '600 25px Spectral', HUE[a.id], { align: 'left', halo: 0 }); for (const b of G.realms) { const rt = a.id === b.id ? null : World.route(G, a.capital, b.capital); text(rt ? String(rt.days) : '·', lx + 120 + b.id * cw, ly, '400 26px Spectral', '#e9dfca', { halo: 0 }); } ly += 39; }
  return true;

  function drawLands() {
    const KA = { 'market-town': 'market town', 'pilgrim-road': 'pilgrim road', 'old-road': 'old road', 'standing-stones': 'stones', heath: 'heath', ferry: 'ferry', garrison: 'garrison', 'fallen-hall': 'fallen hall', battlefield: 'battlefield', mine: 'mine', 'ice-road': 'ice road', catacomb: 'catacomb' };
    for (const r of G.rivers) { }
    for (const s of G.sites) { if (!s.name) continue; const cap = caps.has(s.id); if (cap) { const x = X(s.x), y = Y(s.y); g.beginPath(); g.arc(x, y, 9, 0, 7); g.fillStyle = '#0d1014'; g.fill(); g.lineWidth = 3; g.strokeStyle = HUE[s.realm]; g.stroke(); g.beginPath(); g.arc(x, y, 3.5, 0, 7); g.fillStyle = '#fff'; g.fill(); }
      const big = cap || s.sub === 'city'; text(s.name + (which === 'lands' ? ' ' + s.id : ''), X(s.x) + 8, Y(s.y) + (s.kind === 'lord' ? 9 : -7), (big ? '600 16px' : s.kind === 'lord' ? 'italic 400 13px' : '400 13px') + ' Spectral', s.kind === 'lord' ? '#e2c48e' : s.kind === 'crossing' ? '#cfe2f2' : '#f0e8d7', { align: 'left', halo: 3.5 }); }
    const byName = {}; for (const r of G.rivers) if (r.name && r.width >= 2) (byName[r.name] = byName[r.name] || []).push(...r.pts);
    for (const [n, pts] of Object.entries(byName)) { const m = pts[(pts.length * 0.5) | 0]; text(n, X(m[0]) + 6, Y(m[1]) + 12, 'italic 400 14px Spectral', '#a8cbe6', { halo: 3.5 }); }
    for (const k of G.lakes) text(k.name, X(k.x), Y(k.y), 'italic 400 15px Spectral', '#a8cbe6', { halo: 3.5 });
    for (const l of G.lands) { text(l.name.toUpperCase(), X(l.x), Y(l.y), '600 17px Cinzel', '#ffffff', { halo: 5, space: '1px' }); text(l.id + ' · ' + KA[l.kind] + ' · ' + l.biome, X(l.x), Y(l.y) + 18, 'italic 400 13px Spectral', '#e9dfca', { halo: 4 }); }
    G.starts.forEach((id, k) => { const s = G.sites[id], x = X(s.x), y = Y(s.y); g.beginPath(); g.moveTo(x, y - 11); g.lineTo(x + 9, y); g.lineTo(x, y + 11); g.lineTo(x - 9, y); g.closePath(); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#0d1014'; g.stroke(); text('start ' + (k + 1) + ' (' + id + ')', x + 13, y, '600 14px Spectral', '#fff', { align: 'left', halo: 4 }); });
    return true;
  }
};
window.small = function (wide) { const cv = document.querySelector('canvas'), c2 = document.createElement('canvas'); c2.width = wide; c2.height = Math.round(cv.height * wide / cv.width); const g = c2.getContext('2d'); g.imageSmoothingQuality = 'high';
  // step down by halves for a clean reduction
  let src = cv; while (src.width / 2 > wide) { const t = document.createElement('canvas'); t.width = src.width / 2 | 0; t.height = src.height / 2 | 0; const tg = t.getContext('2d'); tg.imageSmoothingQuality = 'high'; tg.drawImage(src, 0, 0, t.width, t.height); src = t; }
  g.drawImage(src, 0, 0, c2.width, c2.height); return c2.toDataURL('image/png'); };
</script></body></html>`;
(async () => {
  const file = path.join(require('os').tmpdir(), 'gravitas-map-page.html'); fs.writeFileSync(file, page);
  const browser = await chromium.launch(); const pg = await browser.newPage(); const errs = [];
  pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); pg.on('pageerror', e => errs.push(String(e)));
  await pg.goto('file://' + file); await pg.evaluate(w => window.draw(w), which);
  const meta = await pg.evaluate(() => window.META);
  const big = await pg.evaluate(() => document.querySelector('canvas').toDataURL('image/png'));
  fs.writeFileSync(path.join(OUT, which + '.png'), Buffer.from(big.split(',')[1], 'base64'));
  console.log(which, JSON.stringify(meta), errs.length ? 'ERRORS ' + errs.join(' | ') : 'no errors');
  await browser.close();
})();
