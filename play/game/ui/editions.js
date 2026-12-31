// How the editions of cards look (which card has one, and how often: editions.js). Read by ui/kit.js when a card is drawn.
//   EditionLook.paint(ed, g, w, h, id) works on the painting of a card once it is drawn, with blend modes alone (a page opened from the disk may not read a picture's points, and filters are slow)
//   EditionLook.layers(ed, K)        the moving light over the painting, and what lies on the border
//   EditionLook.words(ed)            its name and what it means, for the explanation beside the card
// Every edition moves in a way of its own (MOVES below): light runs round the gold, the moon passes through mist, a heart beats, a candle flickers, colours flow on oil, motes hang before a full painting, water plays, a slit
// of the true painting crosses the negative, gold leaf falls, and the shards of the broken one flash in turn. And on each the light follows the pointer. Only transform and opacity move. It can be turned off in the menu (Animations in a fight: "Special cards shimmer"),
// and it stands still where the system asks for little movement. Colours of border and words: ui/editions.css.
(function (root) {
  'use strict';
  const doc = root.document, LIST = () => root.Editions ? root.Editions.LIST : {};
  const fill = (g, w, h, op, style) => { g.globalCompositeOperation = op; g.fillStyle = style; g.fillRect(0, 0, w, h); };
  const run = (g, x0, y0, x1, y1, stops, rgb) => { const l = g.createLinearGradient(x0, y0, x1, y1); for (const [a, c] of stops) l.addColorStop(a, rgb ? `rgba(${rgb}, ${c})` : c); return l; };
  const GREY = '#808080', P = {
    gilded(g, w, h) { fill(g, w, h, 'saturation', 'rgba(120, 120, 120, .55)'); fill(g, w, h, 'color', 'rgba(206, 140, 58, .70)'); fill(g, w, h, 'overlay', 'rgba(255, 196, 120, .34)'); fill(g, w, h, 'color-dodge', run(g, 0, h * .1, w, h * .8, [[0, 0], [.34, 0], [.45, .22], [.56, 0], [1, 0]], '255, 186, 104')); },
    moonlit(g, w, h) { fill(g, w, h, 'saturation', GREY); fill(g, w, h, 'color', 'rgba(120, 152, 196, .42)'); fill(g, w, h, 'overlay', 'rgba(190, 214, 245, .30)'); fill(g, w, h, 'color-dodge', run(g, 0, 0, w, h * .7, [[0, 0], [.42, 0], [.5, .18], [.6, 0], [1, 0]], '210, 228, 255')); },
    blood(g, w, h) { fill(g, w, h, 'saturation', GREY); fill(g, w, h, 'overlay', 'rgba(255, 255, 255, .34)'); fill(g, w, h, 'multiply', '#d3241c'); },
    woodcut(g, w, h) { fill(g, w, h, 'saturation', GREY); fill(g, w, h, 'color-dodge', 'rgb(150, 150, 150)'); fill(g, w, h, 'overlay', 'rgba(255, 255, 255, .55)'); fill(g, w, h, 'lighten', '#1d150d'); fill(g, w, h, 'multiply', '#dccba4'); },
    oil(g, w, h) { const c = ['203, 208, 106', '207, 138, 62', '200, 64, 52', '160, 80, 180', '70, 150, 140']; fill(g, w, h, 'overlay', run(g, 0, 0, w, h, Array.from({ length: 16 }, (_, i) => [i / 15, `rgba(${c[i % 5]}, .5)`]))); },
    full() {},
        negative(g, w, h) { fill(g, w, h, 'difference', '#fff'); fill(g, w, h, 'multiply', 'rgb(150, 170, 185)'); fill(g, w, h, 'overlay', 'rgba(20, 30, 40, .35)'); },
    dust(g, w, h) { fill(g, w, h, 'multiply', run(g, 0, 0, w, 0, [[0, 'rgb(150, 132, 108)'], [.2, 'rgb(255, 252, 246)'], [.8, 'rgb(255, 252, 246)'], [1, 'rgb(150, 132, 108)']])); } };
  // Beryl: the card is a cut stone of green and blue. Three steps of facets run round the painting, and through each of them it is seen a little moved, as through the slope of a gem.
  // The flat face in the middle stays clear. A facet: the side it looks to (0 above, then clockwise), its step from outside, and its corners, all in the measure of the window (0 to 1).
  const CUT = (() => { const A = 304 / 216, oct = (d, c) => { const x = d / 216, y = d / 304, u = c / 216, v = c / 304; return [[x + u, y], [1 - x - u, y], [1 - x, y + v], [1 - x, 1 - y - v], [1 - x - u, 1 - y], [x + u, 1 - y], [x, 1 - y - v], [x, y + v]]; }, R = [oct(0, 30), oct(13, 27), oct(29, 25), oct(48, 24)], out = [];
    for (let k = 0; k < 3; k++) for (let i = 0; i < 8; i++) { const j = (i + 1) % 8, a = R[k][i], b = R[k][j], c = R[k + 1][j], d = R[k + 1][i]; if (k === 1 || (i % 4 === 2 && k === 0)) { const n = i % 4 === 2 ? 3 : i % 2 ? 1 : 2, at = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; for (let m = 0; m < n; m++) { const p = at(a, b, m / n), q = at(a, b, (m + 1) / n), r = at(d, c, (m + .5) / n), l = at(d, c, Math.max(0, m - .5) / n), z = at(d, c, Math.min(n, m + 1.5) / n); out.push({ way: i, k, tri: 1, p: [p, q, r] }); if (m === 0) out.push({ way: i, k, tri: 2, p: [a, r, d] }); out.push({ way: i, k, tri: 2, p: m === n - 1 ? [q, c, r] : [q, z, r] }); } } else out.push({ way: i, k, tri: 0, p: [a, b, c, d] }); }
    return { facets: out, face: R[3], A }; })();
  P.beryl = (g, w, h, u) => { fill(g, w, h, 'saturation', 'rgba(128, 128, 128, .5)'); fill(g, w, h, 'color', 'rgba(38, 142, 136, .66)'); fill(g, w, h, 'overlay', run(g, 0, 0, w, h, [[0, 'rgba(186, 250, 238, .42)'], [.5, 'rgba(70, 180, 170, .10)'], [1, 'rgba(4, 44, 54, .62)']]));
    glass.width = w; glass.height = h; glass.getContext('2d').drawImage(g.canvas, 0, 0); const q = w / 216, T = [[0, -1], [.7, -.7], [1, 0], [.7, .7], [0, 1], [-.7, .7], [-1, 0], [-.7, -.7]]; let a = 1 + Math.floor(u * 2147480000); const r = () => (a = (a * 16807) % 2147483647) / 2147483647; r();
    g.globalCompositeOperation = 'source-over'; for (const f of CUT.facets) { const [x, y] = T[f.way], up = (x * -.5 + y * -.86), lit = up * (f.k === 1 ? .8 : 1) * (f.tri === 2 ? .55 : 1) + (r() - .5) * .34 - f.k * .06, d = (f.tri === 2 ? 9 : 17) - f.k * 3;
      g.save(); g.beginPath(); f.p.forEach(([X, Y], i) => g[i ? 'lineTo' : 'moveTo'](X * w, Y * h)); g.closePath(); g.clip(); g.drawImage(glass, x * d * q, y * d * q); g.fillStyle = lit > 0 ? `rgba(196, 255, 244, ${(.08 + .40 * lit).toFixed(3)})` : `rgba(0, 30, 40, ${(.12 + .74 * -lit).toFixed(3)})`; g.fillRect(0, 0, w, h); g.restore(); }
    const edge = (p, close) => { g.beginPath(); p.forEach(([X, Y], i) => g[i ? 'lineTo' : 'moveTo'](X * w, Y * h)); if (close) g.closePath(); }; g.lineJoin = 'round'; for (const f of CUT.facets) { edge(f.p, true); g.lineWidth = .55 * q; g.strokeStyle = f.way > 1 && f.way < 6 ? 'rgba(170, 240, 226, .30)' : 'rgba(220, 255, 248, .46)'; g.stroke(); } edge(CUT.face, true); g.lineWidth = 1 * q; g.strokeStyle = 'rgba(224, 255, 248, .6)'; g.stroke(); };
  // Shattered: the painting itself is cut into shards that run out from the point of a blow. Every shard is moved and turned a little, catches the light in its own way, and has a bright and a dark edge.
  // A few small ones beside the blow have fallen out. `u` (0 to 1) says which break it is, so that two cards are not broken alike and one card stays broken as it was.
  const glass = doc && doc.createElement('canvas');
  P.shattered = (g, w, h, u) => { let a = 1 + Math.floor(u * 2147480000); const r = () => (a = (a * 16807) % 2147483647) / 2147483647; r(); r();
    glass.width = w; glass.height = h; glass.getContext('2d').drawImage(g.canvas, 0, 0);
    const cx = w * (.28 + .5 * r()), cy = h * (.2 + .14 * r()), N = 14, q = w / 216, R = [0, .07, .17, .31, .5, .78, 1.5].map(x => x * Math.max(w, h)), at = Array.from({ length: N }, (_, i) => (i + .75 * (r() - .5)) / N * 6.283);
    const pt = R.map((d, k) => at.map(t => { const l = d * (k && k < 6 ? 1 + .42 * (r() - .5) : 1), v = t + (k ? .1 * (r() - .5) : 0); return [cx + Math.cos(v) * l, cy + Math.sin(v) * l]; })), shards = [];
    for (let k = 0; k < R.length - 1; k++) for (let i = 0; i < N; i++) { const j = (i + 1) % N, c = k ? [pt[k][i], pt[k + 1][i], pt[k + 1][j], pt[k][j]] : [[cx, cy], pt[1][i], pt[1][j]]; if (k > 1 && r() < .45) shards.push([c[0], c[1], c[2]], [c[0], c[2], c[3]]); else shards.push(c); }
    g.globalCompositeOperation = 'source-over'; g.fillStyle = '#050709'; g.fillRect(0, 0, w, h);
    for (const c of shards) { const mx = c.reduce((s, p) => s + p[0], 0) / c.length, my = c.reduce((s, p) => s + p[1], 0) / c.length, far = Math.hypot(mx - cx, my - cy) / h, near = Math.max(0, 1 - far * 1.5); if (far < .13 && r() < .3) continue;
      const dx = (r() - .5) * w * .05 * (.35 + near), dy = (r() - .5) * w * .05 * (.35 + near), rot = (r() - .5) * .12 * (.3 + near), z = 1 + (r() - .3) * .08, gap = (.35 + near * .75) * q, e = c.map(([x, y]) => { const d = Math.hypot(x - mx, y - my) || 1; return [x - (x - mx) / d * gap, y - (y - my) / d * gap]; });
      g.save(); g.beginPath(); e.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.clip(); g.translate(mx + dx, my + dy); g.rotate(rot); g.scale(z, z); g.drawImage(glass, -mx, -my); g.setTransform(1, 0, 0, 1, 0, 0);
      const t = r(), v = r() * 6.283, L = Math.max(w, h) * .22, l = g.createLinearGradient(mx - Math.cos(v) * L, my - Math.sin(v) * L, mx + Math.cos(v) * L, my + Math.sin(v) * L); l.addColorStop(0, `rgba(214, 232, 240, ${.03 + .2 * t * t})`); l.addColorStop(.5, 'rgba(214, 232, 240, 0)'); l.addColorStop(1, `rgba(0, 4, 8, ${.08 + .26 * r()})`); g.fillStyle = l; g.fillRect(0, 0, w, h); g.restore();
      const way = (e[1][0] - e[0][0]) * (e[2][1] - e[0][1]) - (e[1][1] - e[0][1]) * (e[2][0] - e[0][0]) > 0 ? 1 : -1;
      for (let i = 0; i < e.length; i++) { const A = e[i], B = e[(i + 1) % e.length], nx = B[1] - A[1], ny = A[0] - B[0], d = Math.hypot(nx, ny) || 1, s = (nx / d * -.6 + ny / d * -.8) * way; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.lineWidth = q * (s > 0 ? .8 : .6); g.strokeStyle = s > 0 ? `rgba(226, 240, 246, ${.2 + .55 * s * (.5 + .5 * near)})` : 'rgba(4, 8, 12, .7)'; g.stroke(); }
      const big = Math.abs((e[1][0] - e[0][0]) * (e[2][1] - e[0][1]) - (e[1][1] - e[0][1]) * (e[2][0] - e[0][0])); if (list && mx > 0 && mx < w && my > 0 && my < h * .74 && big > w * h * .006) list.push(e); } };
  // the larger shards of the upper part, drawn in light on three small pictures that lie over the painting and flash in turn (MOVES.shattered)
  let list = null; function flashes(win, w, h, u) { const l = list; list = null; if (!win || !l) return; [...win.querySelectorAll('.ed-flash > canvas')].forEach((c, k, all) => { const z = Math.min(1, 240 / w); c.width = Math.round(w * z); c.height = Math.round(h * z); const g = c.getContext('2d'); g.scale(z, z);
      l.forEach((e, i) => { if ((i * 5 + Math.floor(u * 97)) % 7 !== k * 2) return; const a = e[0], b = e[Math.floor(e.length / 2)], f = g.createLinearGradient(a[0], a[1], b[0], b[1]); f.addColorStop(0, 'rgba(236, 247, 252, .95)'); f.addColorStop(.5, 'rgba(190, 216, 230, .35)'); f.addColorStop(1, 'rgba(236, 247, 252, .75)'); g.fillStyle = f; g.beginPath(); e.forEach(([x, y], n) => g[n ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.fill(); }); }); }
  function paint(ed, g, w, h, id) { const f = P[ed]; if (!f) return; const u = num((id || '') + '/break'); list = ed === 'shattered' ? [] : null; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); f(g, w, h, u); g.restore(); if (list) flashes(g.canvas.parentElement, w, h, u); }

  // Gold dust: flecks of leaf gathered along the border, thinning out towards the middle. Drawn once (six ways, so that two cards are not alike) and laid over the card as a picture.
  const W = 216, H = 304, KINDS = 6, made = {};
  function flecks(n) { if (made[n]) return made[n]; let a = 7919 * (n + 1); const r = () => (a = (a * 16807) % 2147483647) / 2147483647, z = 3, c = doc.createElement('canvas'); c.width = W * z; c.height = H * z; const g = c.getContext('2d'); g.scale(z, z);
    const TONE = [[92, 60, 20], [150, 104, 38], [196, 146, 62], [226, 184, 98], [250, 226, 160]];
    for (let i = 0; i < 3400; i++) { const side = r() * (2 * W + 2 * H), d = 3 + -Math.log(1 - r() * .995) * (5 + 4 * Math.sin(side / 47 + n) ** 2), [x, y] = side < W ? [side, d] : side < W + H ? [W - d, side - W] : side < 2 * W + H ? [side - W - H, H - d] : [d, side - 2 * W - H];
      const far = Math.min(1, d / 34), s = (.28 + 1.15 * Math.pow(r(), 3.2)) * (1 - .35 * far), t = TONE[Math.min(4, Math.floor(r() * r() * 6.4))]; g.fillStyle = `rgba(${t}, ${(.95 - .55 * far) * (.55 + .45 * r())})`;
      const q = r() * 6.283, k = 3 + Math.floor(r() * 3); g.beginPath(); for (let j = 0; j < k; j++) { const e = q + j / k * 6.283, m = s * (.6 + .8 * r()); g[j ? 'lineTo' : 'moveTo'](x + Math.cos(e) * m, y + Math.sin(e) * m); } g.fill(); }
    return made[n] = `url(${c.toDataURL()})`; }

  // The stones of the rarity on a special card. They are inlaid in the border: its two lines part before each stone, run round it at an even distance, and close again behind it, so that the border itself is the setting and nothing lies over it.
  // Every stone lies exactly in the middle between the two lines (MID), so that they part and close at the same points. The square stones of a mythic card fill the step that the line makes at each lower corner. In the measure of the card (216 by 304).
  // The colours stand in ui/editions.css: --b0, --b1, --b2 the inner line from left to right, --x0 the stone, --x1 to --x4 the four colours of a mythic one.
  const n2 = v => +v.toFixed(2), LIT = [-.48, -.66, .58], OUTER = 298.5, INNER = 296, MID = (OUTER + INNER) / 2, GAP = 1.3, M = 108, made2 = {};
  const loz = (a, b) => [[-a, 0], [0, -b], [a, 0], [0, b]], hexa = (a, b, c) => [[-a, 0], [c - a, -b], [a - c, -b], [a, 0], [a - c, b], [c - a, b]], sq = h => [[-h, -h], [h, -h], [h, h], [-h, h]];
  const sides = P => P.map((p, i) => { const q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), x = (q[1] - p[1]) / l, y = (p[0] - q[0]) / l; return [x, y, x * p[0] + y * p[1]]; });
  const grow = (P, k) => { const e = sides(P), n = P.length; return P.map((_, i) => { const [a, b, c] = e[(i + n - 1) % n], [d, f, g] = e[i], q = a * f - b * d; return [((c + k) * f - b * (g + k)) / q, (a * (g + k) - (c + k) * d) / q]; }); }, shrink = (P, z) => P.map(([x, y]) => [x * z, y * z]);
  const cutAt = (P, at, sg) => { const o = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length], a = (p[0] + p[1] * .55 - at) * sg, b = (q[0] + q[1] * .55 - at) * sg; if (a >= 0) o.push(p); if (a * b < 0) { const t = a / (a - b); o.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } }); return o; };
  const both = (d, P, a, b) => [[M - d, MID, P, [a]], [M + d, MID, P, [b == null ? a : b]]];
  // from the middle outwards: where, the cut, the colours, and whether it is the great one
  const SET = [[[M, MID, loz(6.6, 4), [0], 1]], [[M, MID, loz(8.8, 4.15), [0], 1], ...both(23, loz(3.1, 2.2), 0)], [[M, MID, loz(10.8, 4.25), [0], 1], ...both(25.5, loz(3.3, 2.3), 0), ...both(36.1, loz(2.8, 2), 0)],
    [[M, MID, hexa(16, 4.25, 4.25), [0], 1], ...both(27, hexa(5, 2.3, 2.3), 0), ...both(39, loz(3.1, 2.2), 0), ...both(49, loz(2.7, 1.95), 0)], [[M, MID, hexa(18.5, 4.35, 4.35), [1, 2, 3, 4], 1], ...both(30.5, hexa(6, 2.4, 2.4), 1, 4), ...both(43.5, loz(3.2, 2.25), 1, 4), ...both(53.5, loz(2.8, 2), 1, 4), ...both(62.7, loz(2.4, 1.8), 1, 4)]];
  // the run of a line along the foot, from the right to the left or back: straight at y, and round each stone on the side `sg` (1 below, -1 above)
  function line(t, y, sg) { const out = []; for (const [x0, y0, P] of [...SET[t]].sort((a, b) => a[0] - b[0])) { const Q = grow(P, GAP).map(([a, b]) => [x0 + a, y0 + b]), l = Q.reduce((m, p) => p[0] < m[0] ? p : m), r = Q.reduce((m, p) => p[0] > m[0] ? p : m), mid = Q.filter(p => (p[1] - y0) * sg > .01).sort((a, b) => a[0] - b[0]);
      const at = (p, q) => { const k = (y - p[1]) / (q[1] - p[1]); return k <= 0 ? [p[0], y] : [p[0] + (q[0] - p[0]) * k, y]; }; out.push([at(l, mid[0]), ...mid, at(r, mid[mid.length - 1])]); } return out; }
  const pts = l => l.map(p => n2(p[0]) + ' ' + n2(p[1])).join('L');
  function gem(x, y, P, cs, big) { const at = Q => 'M' + pts(Q.map(([a, b]) => [x + a, y + b])) + 'Z', e = sides(P), n = P.length, out = [`<path class="e-in" d="${at(grow(P, GAP - .4))}"/>`];
    const rings = big ? [[1, .78, .86], [.78, .5, .5]] : [[1, .5, .62]], T = shrink(P, .5), X = Math.max(...P.map(p => p[0])), tone = v => v >= 1 ? `${n2(Math.max(35, 100 - (v - 1) * 90))}%, #fff` : `${n2(Math.max(18, v * 100))}%, #000`;
    const face = (Q, v) => cs.forEach((c, k) => { let R = Q; if (cs.length > 1) { if (k) R = cutAt(R, -X + 2 * X * k / cs.length, 1); if (k < cs.length - 1) R = cutAt(R, -X + 2 * X * (k + 1) / cs.length, -1); } if (R.length > 2) out.push(`<path class="e-f" fill="color-mix(in srgb, var(--x${c}) ${tone(v)})" d="${at(R)}"/>`); });
    for (const [r0, r1, tilt] of rings) { const U = shrink(P, r0), V = shrink(P, r1); e.forEach(([a, b], i) => { const j = (i + 1) % n, l = Math.max(0, tilt * (a * LIT[0] + b * LIT[1]) + Math.sqrt(1 - tilt * tilt) * LIT[2]); face([U[i], U[j], V[j], V[i]], .3 + 1.12 * l); }); } face(T, 1.04);
    const h = Math.max(...P.map(p => p[1])); if (big) { const t0 = P[1][0] * .5, t1 = P[2][0] * .5; out.push(n === 4 ? `<path class="e-g" d="M${n2(x - X * .43)} ${n2(y - .1)}L${n2(x)} ${n2(y - h * .42)}"/>` : `<path class="e-g" d="M${n2(x + t0)} ${n2(y - h * .40)}H${n2(x + t0 + (t1 - t0) * .62)}"/>`, `<path class="e-crack" d="M${n2(x - X * .2)} ${n2(y - h * .96)}L${n2(x - X * .06)} ${n2(y - h * .3)}L${n2(x - X * .16)} ${n2(y + h * .1)}L${n2(x + X * .08)} ${n2(y + h * .9)}M${n2(x - X * .06)} ${n2(y - h * .3)}L${n2(x + X * .3)} ${n2(y - h * .1)}L${n2(x + X * .5)} ${n2(y + h * .42)}"/>`); }
    return out.join(''); }
  const svg = (cls, a) => `<svg${cls ? ` class="${cls}"` : ''} viewBox="0 0 216 304" width="216" height="304">${a}</svg>`;
  function stones(t) { if (made2[t]) return made2[t]; let up = '';
    { const X0 = 12.2, run = [[X0, INNER], ...line(t, INNER, -1).flat(), [216 - X0, INNER]], N = 14, step = (216 - 2 * X0) / N, bits = [[]]; let k = 0;   // the inner line in fourteen lengths, each a little further on in the colour of the metal
      run.forEach((p, i) => { if (i) { const q = run[i - 1]; for (let x = X0 + (k + 1) * step; k < N - 1 && x < p[0]; x = X0 + (++k + 1) * step) { const c = [x, q[1] + (p[1] - q[1]) * (x - q[0]) / (p[0] - q[0])]; bits[bits.length - 1].push(c); bits.push([c]); } } bits[bits.length - 1].push(p); });
      up = `<path class="e-cut" d="M${pts(run)}"/>` + bits.map((l, i) => { const v = i / (N - 1) * 2, a = Math.min(1, Math.floor(v)); return `<path class="e-line" stroke="color-mix(in srgb, var(--b${a + 1}) ${n2((v - a) * 100)}%, var(--b${a}))" d="M${pts(i < N - 1 ? [...l, [l[l.length - 1][0] + .2, l[l.length - 1][1] + .2 * (bits[i + 1][1][1] - bits[i + 1][0][1]) / (bits[i + 1][1][0] - bits[i + 1][0][0])]] : l)}"/>`; }).join(''); }
    const ends = t === 4 ? gem(5.7, 298.3, sq(3.7), [1]) + gem(210.3, 298.3, sq(3.7), [4]) : '';
    return made2[t] = svg('c-set eds', up + SET[t].map(q => gem(...q)).join('') + ends); }
  function frame(t) { const k = 'f' + t; if (made2[k]) return made2[k]; const foot = t == null ? '' : line(t, OUTER, 1).reverse().map(l => 'L' + pts([...l].reverse())).join(''), d = `M11.5 5.5H204.5V11.5H210.5V292.5H204.5V298.5${foot}L11.5 298.5V292.5H5.5V11.5H11.5Z`;
    return made2[k] = svg('', `<path class="f-hi" transform="translate(.9 .9)" d="${d}"/><path class="f-cut" d="${d}"/><path class="f-au" d="${d}"/>`); }

  const now = () => (root.performance ? root.performance.now() : 0) / 1000, num = w => root.Editions ? root.Editions.dice(String(w)) : 0;
  // Full painting has a frame of its own: a briar of cast metal with the stones of the rarity set into it, and the painting ends at its inner edge (ui/frame-full-0.png to -4.png, computed by design/cards/make-frame.py).
  // A card is drawn anew many times in a fight. Its light goes on where it was: every movement is begun as if it had run since the page was opened, each card at a time of its own.
  // Full painting: the more words, the more of the painting is shown above them (n: the lines of the text). It ends sooner then, and fades into the foot of the card.
  const style = (ed, K, n) => { const u = num(K && K.id), t = Math.max(0, Math.min(1, ((n || 0) - 3.5) / 3.5)); return `--et:-${(now() + 11 * u).toFixed(2)}s` + (ed === 'full' ? `;--fh:${Math.round(288 - 34 * t)}px;--fe:${Math.round(90 * Math.min(1, t * 3))}px` : ''); };
  // ---- the movements ----
  // bits(n, seed, f): n small things, each with a place and a time of its own, drawn by dice from the card's name, so that a card keeps them when it is drawn anew
  const bits = (n, id, f) => Array.from({ length: n }, (_, i) => { const d = k => num(id + '/' + k + i); return `<i style="${f(d, i)}"></i>`; }).join(''), box = (cls, h) => `<b class="ed-m ${cls}">${h}</b>`;
  const star = (n, id, x0, x1, y0, y1) => bits(n, id, (d, i) => `left:${n2(x0 + d('x') * (x1 - x0))}%;top:${n2(y0 + (i + d('y')) / n * (y1 - y0))}%;--ei:${n2(d('t'))};--ek:${n2(.6 + d('k') * .8)}`);
  // light goes round the stone: the facets of one side and one step light up together, the inner steps after the outer ones and the other way round
  const facets = (() => { let h = null; return () => { if (h) return h; const by = {}; for (const f of CUT.facets) if (f.tri !== 2) (by[f.k + '/' + f.way] = by[f.k + '/' + f.way] || []).push(f); h = Object.values(by).flatMap(l => l.map((f, i) => `<i style="clip-path:polygon(${f.p.map(([x, y]) => n2(x * 100) + '% ' + n2(y * 100) + '%').join(',')});--ei:${n2(((f.k === 1 ? 8 - f.way : f.way) / 8 + f.k * .21 + i * .05) % 1)}"></i>`)).join(''); return h; }; })();
  const MOVES = {
    gilded: id => box('ed-stars', star(6, id, 8, 92, 4, 62)),
    moonlit: id => box('ed-mist', '<i></i><i></i>') + box('ed-stars', star(7, id, 6, 94, 3, 40)),
    blood: id => box('ed-beat', '<i></i>') + box('ed-run', bits(6, id, (d, i) => `left:${n2(6 + (i + d('x') * .8) * 15.5)}%;--ei:${n2(d('t'))};--ek:${n2(.7 + d('k') * .8)}`)),
    woodcut: () => box('ed-candle', '<i></i>') + box('ed-glow', '<i></i>') + box('ed-spark', bits(5, 'spark', (d, i) => `left:${n2(48 + d('x') * 44)}%;--ei:${n2((i + d('t')) / 5)};--ek:${n2(d('k') * 30 - 15)}`)),
    oil: () => box('ed-film', '<i></i><i></i>'),
    full: id => box('ed-motes', bits(16, id, (d, i) => `left:${n2(d('x') * 100)}%;top:${n2(d('y') * 78)}%;--ei:${n2(d('t'))};--ek:${n2(.4 + d('k') * 1.1)};--ew:${n2(d('w') * 36 - 18)}px`)),
    beryl: id => box('ed-cut', facets()) + box('ed-face', `<i style="clip-path:polygon(${CUT.face.map(([x, y]) => n2(x * 100) + '% ' + n2(y * 100) + '%').join(',')})"><u></u></i>`) + box('ed-stars', star(6, id, 6, 94, 3, 60)),
    negative: () => box('ed-slit', '<i><b>%P</b></i>'),   // %P: the painting once more, as it was painted (kit.js puts it there)
    dust: id => box('ed-leaf', bits(14, id, (d, i) => `left:${n2(d('x') * 96)}%;--ei:${n2((i + d('t')) / 14)};--ek:${n2(.55 + d('k') * .75)};--ew:${n2(d('w') * 44 - 22)}px`)),
    shattered: () => box('ed-flash', '<canvas></canvas><canvas></canvas><canvas></canvas>') };
  const TWINKLE = [[14, 38], [88, 9], [205, 96], [9, 186], [203, 236], [64, 296], [150, 10], [206, 30], [10, 262]], RING = { gilded: 1, moonlit: 1, oil: 1, shattered: 1 };
  function layers(ed, K) { const id = String(K && K.id), n = Math.floor(num(id + '/fleck') * KINDS), moves = doc && MOVES[ed] ? MOVES[ed](id) : '';
    return { frame: ed === 'full' ? () => '<i class="ed-cast"></i>' : frame, stones: ed === 'full' ? () => '' : stones, over: `${ed === 'full' ? '' : '<i class="ed-l ed-a"></i>'}${moves}<i class="ed-l ed-b"></i>`,
      rim: (RING[ed] ? '<b class="ed-ring"><i></i></b>' : '') + ((ed === 'dust' || ed === 'full') && doc ? `<i class="ed-dust${ed === 'full' ? ' bare' : ''}"${ed === 'full' ? '' : ` style="background-image:${flecks(n)}"`}>${TWINKLE.map(([x, y], i) => `<i style="left:${x}px;top:${y}px;--ei:${i}"></i>`).join('')}</i>` : '') }; }
  // the light under the pointer: where it stands on the card, from 0 to 1 (one listener for the whole page, once a frame)
  if (doc) { let on = null, at = null; doc.addEventListener('pointermove', e => { const c = e.target.closest && e.target.closest('.cw'), f = c && c.querySelector('.fF .ed-b') ? c : null; if (on && on !== f) on.style.removeProperty('--px'); on = f; if (!f) return; const first = !at; at = e; if (first) root.requestAnimationFrame(() => { const e = at; at = null; if (!on || !on.isConnected) return; const r = on.getBoundingClientRect(); on.style.setProperty('--px', Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)).toFixed(3)); on.style.setProperty('--py', Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)).toFixed(3)); }); }, { passive: true }); }
  const words = ed => LIST()[ed] ? { name: LIST()[ed].name, text: 'A special edition of this card. It looks different and plays the same.' } : null;
  root.EditionLook = { paint, layers, style, words, flecks };
})(window);
