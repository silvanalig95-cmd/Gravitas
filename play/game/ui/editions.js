// How the editions of cards look (which card has one, and how often: editions.js). Read by ui/kit.js when a card is drawn.
//   EditionLook.paint(ed, g, w, h, id) works on the painting of a card once it is drawn, with blend modes alone (a page opened from the disk may not read a picture's points, and filters are slow)
//   EditionLook.layers(ed, K)        the moving light over the painting, and what lies on the border
//   EditionLook.words(ed)            its name and what it means, for the explanation beside the card
// The movement is slow and rests for most of the time. It can be turned off in the menu (Animations in a fight: "Special cards shimmer"),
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
    drowned(g, w, h) { fill(g, w, h, 'color', 'rgba(58, 128, 112, .60)'); fill(g, w, h, 'overlay', run(g, 0, 0, 0, h, [[0, 'rgba(170, 235, 210, .35)'], [1, 'rgba(6, 40, 44, .65)']])); },
    negative(g, w, h) { fill(g, w, h, 'difference', '#fff'); fill(g, w, h, 'multiply', 'rgb(150, 170, 185)'); fill(g, w, h, 'overlay', 'rgba(20, 30, 40, .35)'); },
    dust(g, w, h) { fill(g, w, h, 'multiply', run(g, 0, 0, w, 0, [[0, 'rgb(150, 132, 108)'], [.2, 'rgb(255, 252, 246)'], [.8, 'rgb(255, 252, 246)'], [1, 'rgb(150, 132, 108)']])); } };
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
      for (let i = 0; i < e.length; i++) { const A = e[i], B = e[(i + 1) % e.length], nx = B[1] - A[1], ny = A[0] - B[0], d = Math.hypot(nx, ny) || 1, s = (nx / d * -.6 + ny / d * -.8) * way; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.lineWidth = q * (s > 0 ? .8 : .6); g.strokeStyle = s > 0 ? `rgba(226, 240, 246, ${.2 + .55 * s * (.5 + .5 * near)})` : 'rgba(4, 8, 12, .7)'; g.stroke(); } } };
  function paint(ed, g, w, h, id) { const f = P[ed]; if (!f) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); f(g, w, h, num((id || '') + '/break')); g.restore(); }

  // Gold dust: flecks of leaf gathered along the border, thinning out towards the middle. Drawn once (six ways, so that two cards are not alike) and laid over the card as a picture.
  const W = 216, H = 304, KINDS = 6, made = {};
  function flecks(n) { if (made[n]) return made[n]; let a = 7919 * (n + 1); const r = () => (a = (a * 16807) % 2147483647) / 2147483647, z = 3, c = doc.createElement('canvas'); c.width = W * z; c.height = H * z; const g = c.getContext('2d'); g.scale(z, z);
    const TONE = [[92, 60, 20], [150, 104, 38], [196, 146, 62], [226, 184, 98], [250, 226, 160]];
    for (let i = 0; i < 3400; i++) { const side = r() * (2 * W + 2 * H), d = 3 + -Math.log(1 - r() * .995) * (5 + 4 * Math.sin(side / 47 + n) ** 2), [x, y] = side < W ? [side, d] : side < W + H ? [W - d, side - W] : side < 2 * W + H ? [side - W - H, H - d] : [d, side - 2 * W - H];
      const far = Math.min(1, d / 34), s = (.28 + 1.15 * Math.pow(r(), 3.2)) * (1 - .35 * far), t = TONE[Math.min(4, Math.floor(r() * r() * 6.4))]; g.fillStyle = `rgba(${t}, ${(.95 - .55 * far) * (.55 + .45 * r())})`;
      const q = r() * 6.283, k = 3 + Math.floor(r() * 3); g.beginPath(); for (let j = 0; j < k; j++) { const e = q + j / k * 6.283, m = s * (.6 + .8 * r()); g[j ? 'lineTo' : 'moveTo'](x + Math.cos(e) * m, y + Math.sin(e) * m); } g.fill(); }
    return made[n] = `url(${c.toDataURL()})`; }

  const now = () => (root.performance ? root.performance.now() : 0) / 1000, num = w => root.Editions ? root.Editions.dice(String(w)) : 0;
  // Full painting has a frame of its own: a briar in old gold that grows along the edge of the card. A stem, a thinner shoot that winds round it, thorns, and a few small leaves. Drawn once.
  const BRIAR = (() => { const IN = 6.6, L = IN, R = W - IN, T = IN, B = H - IN, rr = 7, pts = [], n = v => +v.toFixed(2); let sd = 5; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const seg = (x0, y0, x1, y1) => { const d = Math.hypot(x1 - x0, y1 - y0), k = Math.round(d); for (let i = 0; i < k; i++) pts.push([x0 + (x1 - x0) * i / k, y0 + (y1 - y0) * i / k, -(y1 - y0) / d, (x1 - x0) / d]); };
    const bend = (cx, cy, a) => { for (let i = 0; i < 11; i++) { const t = (a + 90 * i / 11) * Math.PI / 180, c = Math.cos(t), s = Math.sin(t); pts.push([cx + c * rr, cy + s * rr, -c, -s]); } };
    seg(L + rr, T, R - rr, T); bend(R - rr, T + rr, -90); seg(R, T + rr, R, B - rr); bend(R - rr, B - rr, 0); seg(R - rr, B, L + rr, B); bend(L + rr, B - rr, 90); seg(L, B - rr, L, T + rr); bend(L + rr, T + rr, 180);
    const N = pts.length, f = i => i / N * 6.283, stem = i => .55 * Math.sin(f(i) * 19) + .35 * Math.sin(f(i) * 31 + 1), shoot = i => 2.5 * Math.sin(f(i) * 27) * (.75 + .25 * Math.sin(f(i) * 7));
    const at = (i, d) => { const [x, y, nx, ny] = pts[(i + N) % N]; return n(x + nx * d) + ' ' + n(y + ny * d); }, line = g => 'M' + pts.map((_, i) => at(i, g(i))).join('L') + 'Z'; let th = '', lf = '';
    for (let i = 4; i < N; i += Math.round(13 * (.75 + .5 * r()))) { const s = r() < .62 ? 1 : -1, l = s > 0 ? 3.6 + r() * 1.6 : 2.9, lean = r() < .5 ? 2 : -2, b = stem(i); th += `M${at(i - 2, b + s * .6)}L${at(i + lean, b + s * l)}L${at(i + 2, b + s * .6)}Z`; }
    for (const q of [.06, .115, .29, .345, .43, .475, .6, .655, .74, .8, .9, .95]) { const i = Math.round(q * N); lf += `M${at(i, 1)}Q${at(i + 3, 6.6)} ${at(i + 9, 7.4)}Q${at(i + 7, 2.6)} ${at(i, 1)}Z`; }
    const a = line(stem), b = line(shoot);
    return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><path class="b-u" d="${a}"/><path class="b-u2" d="${b}"/><path class="b-uf" d="${th + lf}"/><path class="b-g2" d="${b}"/><path class="b-g" d="${a}"/><path class="b-h" transform="translate(-.45 -.45)" d="${a}"/><path class="b-t" d="${th}"/><path class="b-l" d="${lf}"/></svg>`; })();
  // A card is drawn anew many times in a fight. Its light goes on where it was: every movement is begun as if it had run since the page was opened, each card at a time of its own.
  // Full painting: the more words, the more of the painting is shown above them (n: the lines of the text). It ends sooner then, and fades into the foot of the card.
  const style = (ed, K, n) => { const u = num(K && K.id), t = Math.max(0, Math.min(1, ((n || 0) - 3.5) / 3.5)); return `--et:-${(now() + 11 * u).toFixed(2)}s` + (ed === 'full' ? `;--fh:${Math.round(302 - 34 * t)}px;--fe:${Math.round(90 * Math.min(1, t * 3))}px` : ''); };
  const TWINKLE = [[14, 38], [88, 9], [205, 96], [9, 186], [203, 236], [64, 296], [150, 10]];
  function layers(ed, K) { const n = Math.floor(num((K && K.id) + '/fleck') * KINDS);
    return { frame: ed === 'full' ? BRIAR : null, over: ed === 'full' ? '' : `<i class="ed-l ed-a"></i><i class="ed-l ed-b"></i>`, rim: ed === 'dust' && doc ? `<i class="ed-dust" style="background-image:${flecks(n)}">${TWINKLE.map(([x, y], i) => `<i style="left:${x}px;top:${y}px;--ei:${i}"></i>`).join('')}</i>` : '' }; }
  const words = ed => LIST()[ed] ? { name: LIST()[ed].name, text: 'A special edition of this card. It looks different and plays the same.' } : null;
  root.EditionLook = { paint, layers, style, words, flecks };
})(window);
