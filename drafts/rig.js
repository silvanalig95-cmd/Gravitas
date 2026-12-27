'use strict';
// Gravitas — posed figure generator (draft).
// A figure is a skeleton plus a pose. Clothes and gear hang from the joints, and a style decides how the
// resulting shapes are painted. Nothing here is drawn by hand per character.

const G = 132, A90 = Math.PI / 2;
const V = (x, y) => ({ x, y }), add = (a, b) => V(a.x + b.x, a.y + b.y), sub = (a, b) => V(a.x - b.x, a.y - b.y), mul = (a, k) => V(a.x * k, a.y * k);
const lerp = (a, b, t) => V(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
const unit = a => { const l = Math.hypot(a.x, a.y) || 1; return V(a.x / l, a.y / l); };
const pol = (deg, r = 1) => V(Math.sin(deg * Math.PI / 180) * r, -Math.cos(deg * Math.PI / 180) * r); // 0 = up, 90 = right, 180 = down
const rotp = (p, deg, o) => { const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180), x = p.x - o.x, y = p.y - o.y; return V(o.x + x * c - y * s, o.y + x * s + y * c); };
const nn = v => Math.round(v * 100) / 100, pt = p => nn(p.x) + ' ' + nn(p.y);
const poly = pts => 'M' + pts.map(pt).join('L') + 'Z';
function spline(pts, closed = true, t = 1) {
  const N = pts.length, g = i => closed ? pts[(i + N) % N] : pts[Math.max(0, Math.min(N - 1, i))];
  let d = 'M' + pt(pts[0]);
  for (let i = 0; i < (closed ? N : N - 1); i++) { const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    d += 'C' + pt(V(p1.x + (p2.x - p0.x) / 6 * t, p1.y + (p2.y - p0.y) / 6 * t)) + ' ' + pt(V(p2.x - (p3.x - p1.x) / 6 * t, p2.y - (p3.y - p1.y) / 6 * t)) + ' ' + pt(p2); }
  return d + (closed ? 'Z' : '');
}
function capsule(a, ra, b, rb) {
  const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  return `M${nn(a.x + nx * ra)} ${nn(a.y + ny * ra)}L${nn(b.x + nx * rb)} ${nn(b.y + ny * rb)}A${nn(rb)} ${nn(rb)} 0 0 0 ${nn(b.x - nx * rb)} ${nn(b.y - ny * rb)}L${nn(a.x - nx * ra)} ${nn(a.y - ny * ra)}A${nn(ra)} ${nn(ra)} 0 0 0 ${nn(a.x + nx * ra)} ${nn(a.y + ny * ra)}Z`;
}
const circle = (c, r) => `M${nn(c.x - r)} ${nn(c.y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
// two-bone inverse kinematics: where does the elbow or knee go, given both ends?
function ik(a, c, l1, l2, dir) {
  let dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy) || .001; const mx = l1 + l2 - .02, mn = Math.abs(l1 - l2) + .02;
  if (d > mx) { c = V(a.x + dx * mx / d, a.y + dy * mx / d); d = mx; } else if (d < mn) { c = V(a.x + dx * mn / d, a.y + dy * mn / d); d = mn; }
  const base = Math.atan2(c.y - a.y, c.x - a.x), a1 = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  return { j: V(a.x + Math.cos(base + dir * a1) * l1, a.y + Math.sin(base + dir * a1) * l1), e: c };
}

// ---------- colour ----------
const h2r = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const r2h = r => '#' + r.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const A = h2r(a), B = h2r(b); return r2h(A.map((v, i) => v + (B[i] - v) * t)); };
const sat = (h, k) => { const c = h2r(h), m = (c[0] + c[1] + c[2]) / 3; return r2h(c.map(v => m + (v - m) * k)); };
const INK = '#2a1a10';
const PIG = { vermilion:'#c23a2a', azure:'#2f4f9a', verdigris:'#3f7a5a', murrey:'#7a3a6a', ochre:'#c8983a', rose:'#b85a6a', sable:'#2e2836', linen:'#e9dfc4', woad:'#4a6a9a', russet:'#8a4a2a', forest:'#35603c',
  dusk:'#3a3048', steel:'#b4bec6', mail:'#8f9aa4', leather:'#7a5230', boot:'#4a3424', wood:'#8a6a3c', gold:'#e0b030', skin:'#e3b98f', skin2:'#b98258', skin3:'#f0d2b4' };
const HAIRC = { brown:'#4a3020', auburn:'#7a3a1c', black:'#231c1c', grey:'#9a968c', white:'#d8d4c8', blond:'#b08a44' };

// ---------- bodies ----------
const ADULT = { hs:1, neck:3.6, torso:33, sw:12.2, sd:6.2, ww:8.6, wd:5.8, pw:9.6, pd:6.6, hj:6.6, thigh:29, shin:27, foot:4, ua:20, fa:17.5, rA:[3.5, 3.0, 2.3], rL:[5.4, 4.1, 2.7], hand:2.4, nw:2.7 };
const BODY = { adult: ADULT,
  woman: Object.assign({}, ADULT, { hs:.96, torso:31.5, sw:10.6, sd:5.6, ww:7.4, wd:5.2, pw:9.8, hj:6.8, thigh:28.5, shin:26.5, ua:18.5, fa:16.5, rA:[3.0, 2.5, 2.0], rL:[5.2, 3.8, 2.5], hand:2.2, nw:2.3 }),
  youth: Object.assign({}, ADULT, { hs:.95, neck:3.2, torso:28.5, sw:10.4, sd:5.4, ww:7.4, wd:5, pw:8.2, pd:5.6, hj:5.6, thigh:25.5, shin:24, foot:3.6, ua:17.5, fa:15.5, rA:[2.9, 2.5, 2.0], rL:[4.6, 3.5, 2.4], hand:2.2, nw:2.3 }),
  child: Object.assign({}, ADULT, { hs:.86, neck:2.4, torso:20, sw:7.6, sd:4.6, ww:6.2, wd:4.4, pw:6.8, pd:4.8, hj:4.4, thigh:15.5, shin:14.5, foot:3, ua:12, fa:10.5, rA:[2.5, 2.2, 1.8], rL:[3.7, 3.0, 2.2], hand:1.9, nw:2.0 }),
  elder: Object.assign({}, ADULT, { torso:31.5, sw:11.4, ww:8.2, thigh:28, shin:26.5, rA:[3.1, 2.6, 2.1], rL:[4.9, 3.7, 2.5] }) };

// ---------- skeleton ----------
// turn: 0 faces the viewer, 1 faces right in profile. 'n' is the near side (the figure's right hand), 'f' the far side.
function rig(b, p) {
  const tb = p.turn || 0, ts = tb + (p.twist || 0), cs = Math.cos(tb * A90), sn = Math.sin(tb * A90), css = Math.cos(ts * A90), sns = Math.sin(ts * A90), st = p.stoop || 0;
  const P = V(p.x === undefined ? 50 : p.x, G - b.thigh - b.shin - b.foot + (p.drop || 0)), up = pol(p.lean || 0);
  const W = add(add(P, mul(up, b.torso * .42)), V(sn * st * .35, 0)), C = add(add(P, mul(up, b.torso)), V(sn * st, Math.abs(st) * .4));
  const J = { P, W, C, cs, sn, css, sns, tb, Sx: b.sw * Math.abs(css) + b.sd * Math.abs(sns), Wx: b.ww * Math.abs(cs) + b.wd * Math.abs(sn), Px: b.pw * Math.abs(cs) + b.pd * Math.abs(sn) };
  [['n', -1], ['f', 1]].forEach(([k, s]) => {
    const sh = add(C, V(s * b.sw * css, 2.4 + s * (p.shTilt || 0))), hip = add(P, V(s * b.hj * cs, s * (p.hipTilt || 0)));
    const ft = (p.feet && p.feet[k]) || [P.x + s * 5.5, 0], ank = V(ft[0], G - b.foot - (ft[1] || 0));
    const L = ik(hip, ank, b.thigh, b.shin, ft[2] !== undefined && ft[2] !== null ? ft[2] : (Math.abs(tb) < .3 ? -s : -1));
    const ar = (p.arms && p.arms[k]) || {}, fs = ar.fs || [1, 1], lu = b.ua * fs[0], lf = b.fa * fs[1]; let el, wr;
    if (ar.to) { const R = ik(sh, V(ar.to[0], ar.to[1]), lu, lf, ar.bend !== undefined ? ar.bend : (k === 'n' ? 1 : (Math.abs(tb) < .5 ? -1 : 1))); el = R.j; wr = R.e; }
    else { const a = ar.a || (k === 'n' ? [187, 181] : [173, 179]); el = add(sh, pol(a[0], lu)); wr = add(el, pol(a[1], lf)); }
    J[k] = { s, sh, hip, knee: L.j, ank: L.e, el, wr, frot: ft[3] || 0, front: ar.front, hide: ar.hide };
  });
  const hd = p.head || {}, nb = add(C, V(sn * .8, -.4)), nd = (p.lean || 0) + sn * (st * 4 + (hd.fwd || 0));
  const hc = add(add(nb, pol(nd, b.neck + 7 * b.hs)), V(sn * 1.1, 0));
  J.head = { c: hc, nb, f: Math.sin(Math.max(-1, Math.min(1, tb + (hd.turn || 0))) * A90), tilt: hd.tilt || 0, look: hd.look || 0 };
  return J;
}

// head shapes: front view and profile (facing right), blended by how far the head is turned
const HEAD_F = [[0, -7.5], [4.3, -5.6], [5.6, -2], [5.7, .2], [5.5, 2], [5.1, 3.4], [4.4, 5], [2.6, 7.3], [0, 8.1], [-2.6, 7.3], [-4.4, 5], [-5.5, 2.4], [-5.7, -1], [-4.3, -5.6]];
const HEAD_P = [[-.5, -7.6], [4.6, -5.6], [5.9, -2.2], [5.5, -.2], [7.9, 2.2], [5.9, 3.1], [5.9, 4.7], [5.2, 7.4], [3.2, 8.3], [.4, 6.6], [-2.2, 4.6], [-5.2, 2.8], [-7, -.8], [-5.6, -5.4]];
const HAIR_F = [[0, -8.7], [4.6, -7.4], [6.7, -3.4], [6.6, .8], [5.2, .2], [4.5, -3.4], [0, -4.9], [-4.5, -3.4], [-5.2, .2], [-6.6, .8], [-6.7, -3.4], [-4.6, -7.4]];
const HAIR_Q = [[-.3, -8.8], [4.4, -7.6], [6.5, -4.4], [6.3, -2.6], [5.2, -3.4], [3.6, -4.6], [.2, -4.4], [-2.6, -2.4], [-3.4, 1.2], [-6.4, 2.6], [-7.3, -2.6], [-5.2, -7]];
const HAIR_P = [[-.6, -8.9], [3.8, -7.9], [5.9, -5.6], [5.2, -4.4], [3.4, -4], [2, -2.2], [1.4, .6], [-.4, 1.4], [-2.6, 4.6], [-6.2, 3.6], [-7.6, -2], [-5.6, -6.6]];
const LONG_F = [[-7, -4], [-7.6, 4], [-8.4, 13], [-4, 16.5], [4, 16.5], [8.4, 13], [7.6, 4], [7, -4], [0, -9.2]];
const LONG_P = [[-7.8, -4], [-8.8, 4], [-9.8, 13], [-7.6, 17.5], [-3.6, 16.5], [-1.6, 9], [-1, 3], [2, -5], [-.5, -9.2]];
const HOOD_F = [[0, -9.8], [5.2, -7.6], [7, -1.5], [6.2, 5.5], [4.6, 10.2], [-4.6, 10.2], [-6.2, 5.5], [-7, -1.5], [-5.2, -7.6]];
const HOOD_P = [[-1, -9.9], [7.4, -8], [9.3, -1.6], [6.9, 5.6], [3.9, 10.2], [-6.1, 10.2], [-8.6, 5.5], [-9.2, -1.5], [-6.6, -7.6]];
const VEIL_F = [[0, -9.6], [5.4, -7.6], [7, -1.5], [6.8, 6], [8.4, 13.5], [-8.4, 13.5], [-6.8, 6], [-7, -1.5], [-5.4, -7.6]];
const VEIL_P = [[-1, -9.6], [6.4, -7.6], [7.4, -1.5], [5.4, 5.5], [4.2, 11], [-9.5, 14.5], [-9.4, 6], [-9.2, -1.5], [-6.6, -7.6]];

// ---------- figure: skeleton -> painted shapes, back to front ----------
function figure(spec) {
  const b = BODY[spec.body || 'adult'], p = spec.pose, o = spec.outfit || {}, J = rig(b, p), out = [], skin = spec.skin || PIG.skin;
  const F = (d, col, mat, x) => out.push(Object.assign({ d: [].concat(d), col, mat: mat || 'cloth', kind: 'fill' }, x || {}));
  const Ln = (d, w, x) => out.push(Object.assign({ d, w: w || .5, kind: 'line' }, x || {}));
  const Bar = (d, w, col, mat) => out.push({ d, w, col, mat: mat || 'wood', kind: 'bar' });
  const { P, C, W, sn, cs, css, sns } = J, N = J.n, Fa = J.f, tS = p.shTilt || 0, tH = p.hipTilt || 0;
  const tors = e => ({ nL: V(C.x - 3.2, C.y - 1.8), nR: V(C.x + 3.2, C.y - 1.8), sL: V(C.x - J.Sx - e, C.y + 1.4 - tS), sR: V(C.x + J.Sx + e, C.y + 1.4 + tS),
    aL: V(C.x - J.Sx - e + 1.2, C.y + 9.5 - tS * .6), aR: V(C.x + J.Sx + e - 1.2, C.y + 9.5 + tS * .6), wL: V(W.x - J.Wx - e, W.y), wR: V(W.x + J.Wx + e, W.y),
    hL: V(P.x - J.Px - e, P.y - 1.5 - tH), hR: V(P.x + J.Px + e, P.y - 1.5 + tH) });
  const along = (L, len) => len <= b.thigh ? lerp(L.hip, L.knee, len / b.thigh) : lerp(L.knee, L.ank, Math.min(1, (len - b.thigh) / b.shin));

  // head frame
  const h = J.head, hs = b.hs, ha = Math.abs(h.f), sg = h.f < 0 ? -1 : 1, hc = h.c, ly = h.look;
  const HP = (x, y) => rotp(V(hc.x + sg * x * hs, hc.y + y * hs), h.tilt * sg, hc), P2 = arr => arr.map(q => HP(q[0], q[1]));
  const mor = (A, B, t) => A.map((q, i) => [q[0] + (B[i][0] - q[0]) * t, q[1] + (B[i][1] - q[1]) * t]);
  const hair = spec.hair || {}, gear = spec.head || 'bare', showHair = hair.col && hair.style !== 'bald' && (gear === 'bare' || gear === 'crown');

  const cloak = () => { const k = o.cloak; if (!k) return; const T = tors(2.4), hy = G - (k.len === undefined ? 15 : k.len), back = -sn, cx = P.x + back * (4.5 + (k.sway || 0)), half = J.Px + 6.5 + (k.wide || 0);
    F(spline([V(C.x - 3.6, C.y - 2.8), V(C.x + 3.6, C.y - 2.8), T.sR, V(W.x + J.Wx + 5 + back * 2.5, W.y), V(cx + half + .8, hy - 15), V(cx + half, hy), V(cx + half * .42, hy + 2.2), V(cx - half * .05, hy - .6), V(cx - half * .5, hy + 2.4), V(cx - half, hy), V(cx - half - .8, hy - 15), V(W.x - J.Wx - 5 + back * 2.5, W.y), T.sL], true, .85), k.col, 'cloth', { role: 'cloak' });
    [-.78, .78].forEach(u => Ln('M' + pt(V(C.x + u * J.Sx * 1.15 + back * 2, C.y + 20)) + 'Q' + pt(V(cx + u * half * .95, hy - 34)) + ' ' + pt(V(cx + u * half * .78, hy - .5)), .4, { fold: 1 })); };
  const footD = L => { const u = Math.abs(sn) > .25 ? (sn > 0 ? 1 : -1) : L.s, tl = Math.abs(sn) * b.foot * 1.9 + Math.abs(cs) * 2.2, hl = Math.abs(sn) * 2, r = b.rL[2] + .5, a = L.ank;
    return spline([V(-u * r, -1), V(-u * (r * .7 + hl), b.foot * .7), V(-u * (r * .5 + hl), b.foot), V(u * (tl + r * .7), b.foot), V(u * (tl + r), b.foot - 1.5), V(u * r, -1)].map(q => rotp(V(a.x + q.x, a.y + q.y), L.frot * u, a)), true, .5); };
  const leg = L => { const lg = o.legs || { col: skin, mat: 'skin' };
    if (o.tunic && o.tunic.len === 'ankle') { F(footD(L), o.shoes || PIG.leather, 'leather'); return; }
    const parts = [capsule(L.hip, b.rL[0], L.knee, b.rL[1]), capsule(L.knee, b.rL[1], L.ank, b.rL[2])];
    if (o.boots) { F(parts, lg.col, lg.mat); F([capsule(lerp(L.knee, L.ank, .3), b.rL[1] * .93 + .5, L.ank, b.rL[2] + .6), footD(L)], o.boots, 'leather'); }
    else if (o.shoes) { F(parts, lg.col, lg.mat); F(footD(L), o.shoes, 'leather'); }
    else F(parts.concat([footD(L)]), lg.col, lg.mat); };
  const arm = A => { const t = o.tunic || {}, e = t.sleeves === 'long' ? .8 : .3, un = o.under || { col: skin, mat: 'skin' };
    const U = capsule(A.sh, b.rA[0] + e, A.el, b.rA[1] + e), Fo = capsule(A.el, b.rA[1] + e, A.wr, b.rA[2] + e);
    if (t.sleeves === 'long') F([U, Fo], t.col, 'cloth'); else if (t.sleeves === 'short') { F(Fo, un.col, un.mat); F(capsule(A.sh, b.rA[0] + .9, lerp(A.sh, A.el, .7), b.rA[1] + 1.1), t.col, 'cloth'); } else F([U, Fo], un.col, un.mat); };
  const hand = A => F(circle(add(A.wr, mul(unit(sub(A.wr, A.el)), b.hand * .7)), b.hand), skin, 'skin', { flat: 1 });
  const item = it => {
    if (it.t === 'sword') { const at = V(it.at[0], it.at[1]), d = pol(it.ang), q = V(-d.y, d.x), g = add(at, mul(d, 3.4)), tip = add(at, mul(d, it.len)), sh = add(tip, mul(d, -5)), m = it.wood ? 'wood' : 'metal';
      F(poly([add(g, mul(q, 1.5)), add(sh, mul(q, 1.15)), tip, add(sh, mul(q, -1.15)), add(g, mul(q, -1.5))]), it.wood ? PIG.wood : PIG.steel, m);
      if (!it.wood) Ln('M' + pt(add(g, mul(d, 1))) + 'L' + pt(add(tip, mul(d, -11))), .35, { fold: 1 });
      F(capsule(add(g, mul(q, 5)), .95, add(g, mul(q, -5)), .95), it.wood ? PIG.wood : PIG.gold, it.wood ? 'wood' : 'gold', { flat: 1 });
      F(capsule(add(at, mul(d, -2.8)), .95, add(at, mul(d, 2.8)), .95), PIG.leather, 'leather', { flat: 1 }); F(circle(add(at, mul(d, -4.1)), 1.55), it.wood ? PIG.wood : PIG.gold, it.wood ? 'wood' : 'gold', { flat: 1 }); }
    else if (it.t === 'staff' || it.t === 'spear' || it.t === 'scepter') { const a = V(it.a[0], it.a[1]), c = V(it.c[0], it.c[1]), d = unit(sub(c, a)), q = V(-d.y, d.x);
      F(capsule(a, it.t === 'scepter' ? .75 : .95, c, it.t === 'scepter' ? .75 : .85), it.t === 'scepter' ? PIG.gold : PIG.wood, it.t === 'scepter' ? 'gold' : 'wood', { flat: 1 });
      if (it.crook) Bar('M' + pt(c) + 'C' + pt(add(c, V(-.5, -6.5))) + ' ' + pt(add(c, V(7.5, -6.5))) + ' ' + pt(add(c, V(6.2, -.6))), 1.7, PIG.wood);
      if (it.t === 'spear') F(poly([add(c, mul(q, 1.7)), add(c, mul(d, 8)), add(c, mul(q, -1.7)), add(c, mul(d, -1.6))]), PIG.steel, 'metal');
      if (it.t === 'scepter') { F(circle(add(c, mul(d, 1.4)), 2), PIG.gold, 'gold', { flat: 1 }); F(poly([add(c, mul(d, 3)), add(add(c, mul(d, 4.6)), mul(q, 1.3)), add(c, mul(d, 6.4)), add(add(c, mul(d, 4.6)), mul(q, -1.3))]), PIG.gold, 'gold', { flat: 1 }); } }
    else if (it.t === 'bow') { Ln('M' + pt(V(it.a[0], it.a[1])) + 'L' + pt(V(it.c[0], it.c[1])), .3, { fold: 1 }); Bar('M' + pt(V(it.a[0], it.a[1])) + 'Q' + pt(V(it.q[0], it.q[1])) + ' ' + pt(V(it.c[0], it.c[1])), 1.5, PIG.wood); }
    else if (it.t === 'book') { const a = V(it.at[0], it.at[1]), w = 6.4 * (1 - Math.abs(sn) * .3), Q = (x, y) => V(a.x + x, a.y + y);
      F(poly([Q(-w - .7, -3), Q(0, -1.6), Q(w + .7, -3), Q(w + .7, 3.6), Q(0, 5), Q(-w - .7, 3.6)]), PIG.leather, 'leather');
      F(poly([Q(-w, -3.6), Q(0, -2.4), Q(0, 3.8), Q(-w, 2.6)]), PIG.linen, 'cloth'); F(poly([Q(0, -2.4), Q(w, -3.6), Q(w, 2.6), Q(0, 3.8)]), PIG.linen, 'cloth');
      [-1.2, .4, 2].forEach(y => { Ln('M' + pt(Q(-w + 1.2, y - .9)) + 'L' + pt(Q(-1, y + .1)), .3, { fold: 1 }); Ln('M' + pt(Q(1, y + .1)) + 'L' + pt(Q(w - 1.2, y - .9)), .3, { fold: 1 }); }); } };
  const items = slot => (spec.items || []).filter(it => (it.slot || 'near') === slot).forEach(item);
  const gown = () => { const t = o.tunic; if (!t) { const T = tors(0), lg = o.legs || { col: skin, mat: 'skin' }; F(spline([T.nL, T.nR, T.sR, T.aR, T.wR, T.hR, V(P.x + J.Px - 1, P.y + 5), V(P.x - J.Px + 1, P.y + 5), T.hL, T.wL, T.aL, T.sL], true, .8), lg.col, lg.mat); return; }
    const T = tors(1.3); let hL, hR, sag = 2.2;
    if (t.len === 'ankle') { const xs = [N.ank.x, Fa.ank.x]; hL = V(Math.min(xs[0], xs[1]) - 5.5 - (t.flare || 0), G - 2.4); hR = V(Math.max(xs[0], xs[1]) + 5.5 + (t.flare || 0), G - 2.4); sag = 1; }
    else { const len = b.thigh * (t.len === 'knee' ? .98 : .56), a = along(N, len), c = along(Fa, len), l = a.x < c.x ? a : c, r = a.x < c.x ? c : a, rr = b.rL[0] * .9 + 1.7 + (t.flare || 0); hL = V(l.x - rr, l.y); hR = V(r.x + rr, r.y); }
    const mid = add(lerp(hL, hR, .5), V(0, sag));
    F(spline([T.nL, T.nR, T.sR, T.aR, T.wR, T.hR, lerp(T.hR, hR, .9), hR, lerp(hR, mid, .1), mid, lerp(mid, hL, .9), hL, lerp(hL, T.hL, .1), T.hL, T.wL, T.aL, T.sL], true, .8), t.col, 'cloth', { role: 'gown' });
    const nf = t.len === 'ankle' ? 4 : t.len === 'knee' ? 3 : 2;
    for (let i = 1; i <= nf; i++) { const u = i / (nf + 1), a = add(lerp(T.wL, T.wR, .5 + (u - .5) * .75), V(0, 4)), e2 = add(lerp(hL, hR, u), V(0, -1.4 + sag * Math.sin(u * Math.PI)));
      Ln('M' + pt(a) + 'Q' + pt(add(lerp(a, e2, .55), V((u - .5) * 3.5 + sn * 1.6, 0))) + ' ' + pt(e2), .42, { fold: 1 }); }
    if (t.trim) Bar('M' + pt(V(hL.x + 1, hL.y - 2)) + 'Q' + pt(V(mid.x, mid.y - 2 + sag * .9)) + ' ' + pt(V(hR.x - 1, hR.y - 2)), 1.3, t.trim, 'gold');
    Ln('M' + pt(V(C.x - 3, C.y - 1.4)) + 'Q' + pt(V(C.x + sns * 2.4, C.y + 4.2)) + ' ' + pt(V(C.x + 3, C.y - 1.4)), .42, { fold: 1 }); };
  const trimmings = () => {
    if (o.belt) { const T = tors(1.6), a = V(T.wL.x, T.wL.y + 1.2), c = V(T.wR.x, T.wR.y + 1.2), bx = W.x + sn * b.wd * .9;
      F(poly([V(a.x, a.y - 1.15), V(c.x, c.y - 1.15), V(c.x, c.y + 1.15), V(a.x, a.y + 1.15)]), o.belt, 'leather', { flat: 1 }); F(poly([V(bx - 1.3, a.y - 1.6), V(bx + 1.3, a.y - 1.6), V(bx + 1.3, a.y + 1.6), V(bx - 1.3, a.y + 1.6)]), PIG.gold, 'gold', { flat: 1 }); }
    if (o.emblem) { const e = V(C.x + sns * b.sd * .95, C.y + 13), w = Math.abs(css) * .6 + .4; F([poly([V(e.x - 1 * w, e.y - 5), V(e.x + 1 * w, e.y - 5), V(e.x + 1 * w, e.y + 5.5), V(e.x - 1 * w, e.y + 5.5)]), poly([V(e.x - 3.8 * w, e.y - 2.2), V(e.x + 3.8 * w, e.y - 2.2), V(e.x + 3.8 * w, e.y - .2), V(e.x - 3.8 * w, e.y - .2)])], PIG.gold, 'gold', { flat: 1 }); }
    if (o.satchel) { const s = V(N.hip.x - 1.5, P.y + 6); Bar('M' + pt(V(Fa.sh.x - 2.5, C.y + .5)) + 'L' + pt(V(s.x, s.y - 4)), 1.3, PIG.leather, 'leather');
      F(spline([V(s.x - 4.6, s.y - 4.4), V(s.x + 4.6, s.y - 4.4), V(s.x + 5, s.y + 4.2), V(s.x - 5, s.y + 4.2)], true, .45), PIG.leather, 'leather'); F(poly([V(s.x - .9, s.y - .4), V(s.x + .9, s.y - .4), V(s.x + .9, s.y + 1.6), V(s.x - .9, s.y + 1.6)]), PIG.gold, 'gold', { flat: 1 }); } };
  const cowl = () => { const k = o.cowl; if (!k) return; const T = tors(2.6), d = k.len || 9;
    F(spline([V(C.x - 3.8, C.y - 2.8), V(C.x + 3.8, C.y - 2.8), V(T.sR.x + .6, T.sR.y), V(T.sR.x + .1, T.sR.y + d * .72), V(C.x + J.Sx * .5 + sn * 2, C.y + d + 2.4), V(C.x + sn * 2.6, C.y + d + 3.4), V(C.x - J.Sx * .5 + sn * 2, C.y + d + 2.4), V(T.sL.x - .1, T.sL.y + d * .72), V(T.sL.x - .6, T.sL.y)], true, .8), k.col, k.mat || 'cloth'); };
  const quiver = () => { if (!o.quiver) return; const a = V(N.sh.x + 3, C.y + 17), c = V(N.sh.x - 7.5, C.y - 8), d = unit(sub(c, a));
    [-1.3, 0, 1.3].forEach((u, i) => { const s0 = add(c, V(u, 0)), e = add(s0, mul(d, 5.5 + i)); Ln('M' + pt(s0) + 'L' + pt(e), .4, { fold: 1 }); F(poly([add(e, V(-1, .4)), add(e, mul(d, 2.6)), add(e, V(1, .4))]), PIG.linen, 'cloth', { flat: 1 }); });
    F(capsule(a, 2.2, c, 2.7), PIG.leather, 'leather'); };
  const head = () => {
    F(capsule(V(h.nb.x, h.nb.y + 1.5), b.nw + .3, HP(-1.2 * ha, 5), b.nw), skin, 'skin');
    const loc = mor(HEAD_F, HEAD_P, ha); F(spline(P2(loc)), skin, 'skin');
    const xc = 2.9 * ha, kk = 1 - .55 * ha, eyes = ha > .8 ? [[3.5, .95, 1]] : [[xc - 2.3 * kk, 1, 1], [xc + 2.3 * kk, 1 - .4 * ha, -1]];
    eyes.forEach(([ex, w, inn]) => { Ln('M' + pt(HP(ex - .5 * w, -.15 + ly)) + 'L' + pt(HP(ex + .5 * w, -.15 + ly)), 1.05, { feat: 1 });
      Ln('M' + pt(HP(ex - 1.3 * w, -1.75 + ly - (inn > 0 ? .3 : 0))) + 'L' + pt(HP(ex + 1.3 * w, -1.75 + ly - (inn > 0 ? 0 : .3))), .55, { feat: 1 }); });
    if (ha <= .8) Ln('M' + pt(HP(xc + .3, -.2 + ly)) + 'L' + pt(HP(xc + .8 + 1.4 * ha, 2.3 + ly)) + 'L' + pt(HP(xc + .1 + .8 * ha, 2.75 + ly)), .45, { feat: 1 });
    const mc = xc * (1 + .65 * ha), mh = 1.15 * (1 - .35 * ha); Ln('M' + pt(HP(mc - mh, 4.75 + ly * .6)) + 'L' + pt(HP(mc + mh, 4.75 + ly * .6)), .5, { feat: 1 });
    if (spec.beard) { const bl = spec.beard.len || .3, O = loc.slice(5, 12).map(q => [.4 * ha + (q[0] - .4 * ha) * 1.13, 1.5 + (q[1] - 1.5) * 1.13 + Math.max(0, q[1] - 4) * bl]);
      F(spline(P2([[loc[11][0] + .3, 2], [xc - 2.6 * (1 - .4 * ha), 3.5], [xc + .2 * ha, 3], [xc + 2.6 * (1 - .5 * ha), 3.5], [loc[5][0] + .1, loc[5][1] - 1.2 + ha]].concat(O)), true, .8), spec.beard.col, 'hair'); }
    if (showHair) F(spline(P2(ha < .5 ? mor(HAIR_F, HAIR_Q, ha * 2) : mor(HAIR_Q, HAIR_P, ha * 2 - 1))), hair.col, 'hair');
    const wrap = (col, mat, sc, A, B, shade) => { const outer = mor(A, B, ha).map(q => [q[0] * sc, q[1] * sc]), ox = 4.3 * ha, rx = 4.5 - 1.5 * ha, ry = 5.8, op = [], sp = [];
      for (let i = 0; i < 12; i++) { const t = i / 12 * 2 * Math.PI; op.push([ox + Math.cos(t) * rx, .7 + Math.sin(t) * ry]); }
      F(spline(P2(outer)) + spline(P2(op)), col, mat, { rule: 1 });
      if (shade) { for (let i = 0; i <= 6; i++) { const t = Math.PI + i / 6 * Math.PI; sp.push([ox + Math.cos(t) * (rx + .25), .7 + Math.sin(t) * (ry + .25)]); } sp.push([ox + rx * .5, 1.7], [ox - rx * .5, 1.2]); F(spline(P2(sp), true, .7), '#1b1522', 'void', { flat: 1 }); } };
    if (gear === 'hood') wrap(spec.hoodCol || PIG.dusk, 'cloth', 1, HOOD_F, HOOD_P, true);
    if (gear === 'veil') wrap(PIG.linen, 'cloth', 1, VEIL_F, VEIL_P, false);
    if (gear === 'kettle') { wrap(PIG.mail, 'metal', .93, HOOD_F, HOOD_P, false); const br = [];
      F(spline(P2([[-5.7, -3.3], [-5, -7.9], [-.3 * ha, -10], [5, -7.9], [5.7, -3.3], [0, -2.7]]), true, .8), PIG.steel, 'metal');
      for (let i = 0; i < 10; i++) { const t = i / 10 * 2 * Math.PI; br.push([.5 * ha + Math.cos(t) * 9.4, -3.4 + Math.sin(t) * 1.7]); } F(spline(P2(br)), PIG.steel, 'metal'); }
    if (gear === 'crown') { const cw = 5.5 * (1 - .08 * ha), x0 = -.4 * ha; F(poly(P2([[x0 - cw, -5.4], [x0 - cw - .5, -10.4], [x0 - cw * .5, -8.1], [x0, -11.3], [x0 + cw * .5, -8.1], [x0 + cw + .5, -10.4], [x0 + cw, -5.4]])), PIG.gold, 'gold', { flat: 1 }); } };

  // back to front
  cloak();
  if (showHair && hair.style === 'long') F(spline(P2(mor(LONG_F, LONG_P, ha)), true, .9), hair.col, 'hair');
  quiver(); items('back');
  if (!Fa.front && !Fa.hide) { arm(Fa); items('far'); hand(Fa); }
  leg(Fa); leg(N); gown(); trimmings();
  if (Fa.front) { arm(Fa); items('far'); if (!p.grip2) hand(Fa); }
  if (o.cowl) { arm(N); items('near'); hand(N); if (Fa.front && p.grip2) hand(Fa); cowl(); head(); }
  else { head(); arm(N); items('near'); hand(N); if (Fa.front && p.grip2) hand(Fa); }
  items('front');
  return { parts: out, J, spec };
}

// ---------- painting ----------
let UID = 0;
function drawFig(fig, st, o = {}) {
  const id = 'f' + (UID++), Lx = (o.mirror ? -1 : 1) * st.L[0], Ly = st.L[1]; let defs = '', body = '', sil = '';
  fig.parts.forEach((p, i) => {
    if (p.kind === 'line') { body += `<path d="${p.d}" fill="none" stroke="${st.ink(p)}" stroke-width="${nn(p.w * (st.lw || 1))}" stroke-linecap="round" stroke-linejoin="round"${st.inkOp ? ` opacity="${st.inkOp}"` : ''}/>`; return; }
    const base = st.tone(p), e = st.edge && st.edge(p, base);
    if (p.kind === 'bar') { if (e) body += `<path d="${p.d}" fill="none" stroke="${e.col}" stroke-width="${nn(p.w + e.w * 2)}" stroke-linecap="round"/>`; body += `<path d="${p.d}" fill="none" stroke="${base}" stroke-width="${p.w}" stroke-linecap="round"/>`; return; }
    const fr = p.rule ? ' fill-rule="evenodd"' : '', cr = p.rule ? ' clip-rule="evenodd"' : '', all = (attr) => p.d.map(d => `<path d="${d}"${attr}/>`).join('');
    const sh = st.shade && st.shade(p, base), li = st.light && st.light(p, base);
    sil += all(cr);
    if (e) body += all(` fill="none" stroke="${e.col}" stroke-width="${nn(e.w * 2)}" stroke-linejoin="round"`);
    if (sh) { defs += `<clipPath id="${id}s${i}">${all(cr + ` transform="translate(${nn(Lx * sh.d)} ${nn(Ly * sh.d)})"`)}</clipPath>`; body += all(` fill="${sh.col}"${fr}`) + `<g clip-path="url(#${id}s${i})">${all(` fill="${base}"${fr}`)}</g>`; }
    else body += all(` fill="${base}"${fr}`);
    if (li) { defs += `<mask id="${id}l${i}" maskUnits="userSpaceOnUse" x="-50" y="-50" width="300" height="300">${all(` fill="#fff"${fr}`)}<g transform="translate(${nn(-Lx * li.d)} ${nn(-Ly * li.d)})">${all(` fill="#000"${fr}`)}</g></mask>`; body += `<g mask="url(#${id}l${i})">${all(` fill="${li.col}"${fr}`)}</g>`; }
  });
  if (st.over) { const g = st.over, a = o.mirror ? [g.x2, g.x1] : [g.x1, g.x2];
    defs += `<clipPath id="${id}sil">${sil}</clipPath><linearGradient id="${id}ov" gradientUnits="userSpaceOnUse" x1="${a[0]}" y1="0" x2="${a[1]}" y2="0"><stop offset="0" stop-color="${g.col}" stop-opacity="${g.o1}"/><stop offset="1" stop-color="${g.col}" stop-opacity="${g.o2}"/></linearGradient>`;
    body += `<rect x="-20" y="-20" width="140" height="180" fill="url(#${id}ov)" clip-path="url(#${id}sil)"/>`; }
  return { defs, body };
}

// ---------- settings: ground, sky, frame ----------
const VELLUM = '#efe6cc';
const frameIllum = (c1, c2) => `<rect x="5" y="5" width="90" height="130" fill="none" stroke="${c1}" stroke-width="4.5"/><rect x="5" y="5" width="90" height="130" fill="none" stroke="#f4ecd8" stroke-width="1.1" stroke-dasharray="0.1 4.4" stroke-linecap="round"/><rect x="7.6" y="7.6" width="84.8" height="124.8" fill="none" stroke="${c2}" stroke-width=".8"/><rect x="2.4" y="2.4" width="95.2" height="135.2" fill="none" stroke="${INK}" stroke-width=".7"/>`;
const frameThin = c => `<rect x="2.5" y="2.5" width="95" height="135" fill="none" stroke="${c}" stroke-width=".9"/><rect x="4.5" y="4.5" width="91" height="131" fill="none" stroke="${c}" stroke-width=".3"/>`;
const mound = (col, line) => `<path d="M7 126C30 119.5 68 122 93 125L93 133L7 133Z" fill="${col}"${line ? ` stroke="${line}" stroke-width=".8"` : ''}/>`;
const hill = (y, amp, ph, col, w = 100, H = 140) => { let d = `M0 ${H}L0 ${y}`; for (let x = 0; x <= w; x += 4) d += `L${x} ${nn(y - amp * (Math.sin(x * .07 + ph) * .6 + Math.sin(x * .13 + ph * 2.1) * .4))}`; return `<path d="${d}L${w} ${H}Z" fill="${col}"/>`; };
const SC = {
  vellum: () => ({ back: `<rect width="100" height="140" fill="${VELLUM}"/><ellipse cx="50" cy="132.6" rx="27" ry="2.6" fill="#8a7550" opacity=".35"/><path d="M12 133.2L88 133.2" stroke="${INK}" stroke-width=".35" opacity=".55"/>` }),
  gold: (c1, c2) => id => ({ defs: `<linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ecc964"/><stop offset=".5" stop-color="#d4a838"/><stop offset="1" stop-color="#e6c058"/></linearGradient><pattern id="${id}d" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="none" stroke="#a87e1e" stroke-width=".5"/><circle cx="3.5" cy="3.5" r=".7" fill="#a87e1e"/></pattern>`,
    back: `<rect width="100" height="140" fill="${VELLUM}"/><rect x="7" y="7" width="86" height="126" fill="url(#${id}g)"/><rect x="7" y="7" width="86" height="126" fill="url(#${id}d)"/>${mound('#4f7a4a', INK)}`, front: frameIllum(c1, c2) }),
  blue: id => ({ defs: `<pattern id="${id}d" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M4.5 3.3l.5 1.2 1.2.5-1.2.5-.5 1.2-.5-1.2-1.2-.5 1.2-.5z" fill="#e0b030"/></pattern>`,
    back: `<rect width="100" height="140" fill="${VELLUM}"/><rect x="7" y="7" width="86" height="126" fill="#23417f"/><rect x="7" y="7" width="86" height="126" fill="url(#${id}d)" opacity=".85"/>${mound('#3f6a44', INK)}`, front: frameIllum('#a82a22', '#e0b030') }),
  day: id => ({ defs: `<linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fb6d6"/><stop offset=".6" stop-color="#cfe0dc"/><stop offset=".85" stop-color="#f0e6c4"/></linearGradient>`,
    back: `<rect width="100" height="140" fill="url(#${id}s)"/><circle cx="74" cy="30" r="8" fill="#fff6d8" opacity=".9"/>${hill(104, 7, 1.2, '#a9c2aa')}${hill(114, 6, 3.4, '#86a882')}${hill(127, 2.5, .4, '#5f8552')}<ellipse cx="50" cy="132.4" rx="24" ry="2.4" fill="#27361f" opacity=".4"/>`, front: frameThin('#b08a2e') }),
  dusk: id => ({ defs: `<linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2350"/><stop offset=".45" stop-color="#8c4a6a"/><stop offset=".72" stop-color="#e8935a"/><stop offset=".86" stop-color="#f6cf8a"/></linearGradient>`,
    back: `<rect width="100" height="140" fill="url(#${id}s)"/><circle cx="76" cy="96" r="12" fill="#ffe9b0"/>${hill(108, 7, 2.2, '#4a3458')}${hill(118, 5, 4.4, '#33264a')}${hill(128, 2.5, .9, '#1f1830')}`, front: frameThin('#d9ad4a') }),
  fire: id => ({ defs: `<radialGradient id="${id}s" gradientUnits="userSpaceOnUse" cx="112" cy="92" r="120"><stop offset="0" stop-color="#f6c070"/><stop offset=".3" stop-color="#b8603c"/><stop offset=".62" stop-color="#3f2338"/><stop offset="1" stop-color="#121224"/></radialGradient>`,
    back: `<rect width="100" height="140" fill="url(#${id}s)"/>${hill(129, 1.5, .9, '#140f1c')}`, front: frameThin('#d9ad4a') }),
  ember: id => ({ defs: `<linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a1528"/><stop offset=".6" stop-color="#8a2c2c"/><stop offset=".9" stop-color="#d06a34"/></linearGradient><radialGradient id="${id}d"><stop offset="0" stop-color="#ffe2a0"/><stop offset=".65" stop-color="#f29a4a"/><stop offset="1" stop-color="#c8502e"/></radialGradient>`,
    back: `<rect width="100" height="140" fill="url(#${id}s)"/><circle cx="50" cy="56" r="35" fill="url(#${id}d)"/>${hill(118, 5, 2.9, '#4a1a26')}${hill(129, 2, .9, '#1a0d14')}` }),
  stars: id => { let s = ''; for (let i = 0; i < 34; i++) { const x = 9 + ((i * 37) % 83), y = 9 + ((i * 53 + 11) % 108), r = .25 + ((i * 7) % 5) * .1; s += `<circle cx="${x}" cy="${y}" r="${nn(r)}" fill="#e0bd6c" opacity="${.45 + (i % 4) * .15}"/>`; }
    return { defs: `<radialGradient id="${id}s" cx=".5" cy=".32" r=".9"><stop offset="0" stop-color="#22355f"/><stop offset="1" stop-color="#0b101e"/></radialGradient>`,
      back: `<rect width="100" height="140" fill="${VELLUM}"/><rect x="7" y="7" width="86" height="126" fill="url(#${id}s)"/>${s}<circle cx="50" cy="30" r="21" fill="none" stroke="#e0bd6c" stroke-width=".5"/><circle cx="50" cy="30" r="23.2" fill="none" stroke="#e0bd6c" stroke-width=".25" stroke-dasharray=".6 1.6"/><path d="M7 131L93 131" stroke="#e0bd6c" stroke-width=".5"/><rect x="7" y="131" width="86" height="2" fill="#0b101e"/>`, front: frameIllum('#1d2c52', '#e0bd6c') }; },
  moss: id => ({ defs: `<linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0e1a16"/><stop offset=".7" stop-color="#1f3a2a"/><stop offset="1" stop-color="#3a5a34"/></linearGradient><radialGradient id="${id}d"><stop offset="0" stop-color="#e6f0b0"/><stop offset=".6" stop-color="#8cb060"/><stop offset="1" stop-color="#3f6a3c"/></radialGradient>`,
    back: `<rect width="100" height="140" fill="url(#${id}s)"/><circle cx="50" cy="52" r="35" fill="url(#${id}d)"/>${hill(120, 4, 1.9, '#152a20')}${hill(130, 1.5, .9, '#0a120e')}` }),
};

// ---------- styles: from illuminated miniature to edge-lit silhouette ----------
const flat = p => p.flat || p.mat === 'void';
const STY = {
  study: { L: [-.7, -.7], tone: p => p.col, shade: (p, c) => flat(p) ? 0 : { d: 1.4, col: mix(c, '#2a1830', .32) }, light: (p, c) => flat(p) ? 0 : { d: .85, col: mix(c, '#fff4d8', .4) }, edge: () => ({ col: INK, w: .5 }), ink: () => INK, scene: SC.vellum },
  mini: { L: [-.7, -.7], tone: p => p.col, edge: () => ({ col: INK, w: .8 }), ink: () => INK, scene: SC.gold('#2f4a7a', '#b02a20') },
  model: { L: [-.7, -.7], tone: p => p.col, shade: (p, c) => flat(p) ? 0 : { d: 1.5, col: mix(c, '#2a1830', .36) }, light: (p, c) => flat(p) ? 0 : { d: .9, col: mix(c, '#fff4d8', .42) }, edge: () => ({ col: INK, w: .5 }), ink: () => INK, scene: SC.blue },
  day: { L: [.6, -.8], tone: p => p.col, shade: (p, c) => flat(p) ? 0 : { d: 1.5, col: mix(c, '#2a2440', .34) }, light: (p, c) => flat(p) ? 0 : { d: .9, col: mix(c, '#fffbe6', .45) }, edge: () => ({ col: '#3a2a22', w: .4 }), ink: () => '#3a2a22', scene: SC.day },
  shadow: { L: [-.7, -.7], tone: p => mix(p.col, '#1c1420', .5), light: (p, c) => flat(p) ? 0 : { d: 1.1, col: mix(p.col, '#ffe9b0', .3) }, edge: () => ({ col: '#1a1014', w: .6 }), ink: () => '#1a1014', scene: SC.gold('#8f231c', '#2f4a7a') },
  dusk: { L: [.8, -.5], tone: p => mix(sat(p.col, .9), '#33203f', .42), shade: (p, c) => flat(p) ? 0 : { d: 1.8, col: mix(c, '#100a18', .5) }, light: (p, c) => flat(p) ? 0 : { d: 1.15, col: mix(p.col, '#ffc56a', .55) }, edge: () => ({ col: '#160e1a', w: .45 }), ink: () => '#160e1a', scene: SC.dusk },
  half: { L: [.92, -.3], tone: p => p.col, shade: (p, c) => flat(p) ? 0 : { d: 2.2, col: mix(c, '#0e0a16', .55) }, light: (p, c) => flat(p) ? 0 : { d: 1.1, col: mix(p.col, '#ffd28a', .5) }, edge: () => ({ col: '#140e18', w: .45 }), ink: () => '#140e18', over: { x1: 22, x2: 70, col: '#0c0914', o1: .82, o2: 0 }, scene: SC.fire },
  backlit: { L: [0, -1], tone: p => p.mat === 'void' ? '#0c070c' : mix(mix(sat(p.col, 1.1), '#000000', .56), '#3a1420', .18), edge: p => ({ col: mix(p.col, '#ffdca8', .38), w: .42 }), ink: () => '#f0b878', inkOp: .55, scene: SC.ember },
  gilt: { L: [0, -1], tone: p => p.mat === 'gold' ? '#c9a03c' : p.mat === 'void' ? '#05070c' : mix('#0d1120', p.col, .22), edge: () => ({ col: '#e0bd6c', w: .38 }), ink: () => '#e0bd6c', inkOp: .7, scene: SC.stars },
  edge: { L: [0, -1], tone: p => p.mat === 'gold' ? '#6c5628' : p.mat === 'void' ? '#050406' : '#120e15', edge: p => ({ col: mix(sat(p.col, .8), '#ffffff', .22), w: .3 }), ink: () => '#b8c8a0', inkOp: .4, scene: SC.moss },
};

function panel(fig, st, o = {}) {
  const id = 'p' + (UID++), sc = st.scene(id), fg = drawFig(fig, st, o), w = o.w || 160;
  return `<svg width="${w}" height="${nn(w * 1.4)}" viewBox="0 0 100 140"><defs>${sc.defs || ''}${fg.defs}</defs>${sc.back}<g${o.mirror ? ' transform="translate(100 0) scale(-1 1)"' : ''}>${fg.body}</g>${sc.front || ''}</svg>`;
}
function portrait(fig, st, o = {}) {
  const id = 'r' + (UID++), fg = drawFig(fig, st, o), c = fig.J.head.c, w = o.w || 120, cx = o.mirror ? 100 - c.x : c.x, R = 16;
  return `<svg width="${w}" height="${w}" viewBox="${nn(cx - R - 1.5)} ${nn(c.y - R + 1.5)} ${2 * R + 3} ${2 * R + 3}"><defs>${fg.defs}<clipPath id="${id}c"><circle cx="${nn(cx)}" cy="${nn(c.y + 3)}" r="${R}"/></clipPath></defs>
    <g clip-path="url(#${id}c)"><rect x="-50" y="-50" width="300" height="300" fill="${o.bg || '#23417f'}"/><g${o.mirror ? ' transform="translate(100 0) scale(-1 1)"' : ''}>${fg.body}</g></g>
    <circle cx="${nn(cx)}" cy="${nn(c.y + 3)}" r="${R}" fill="none" stroke="${o.ring || '#d9ad4a'}" stroke-width="1.5"/><circle cx="${nn(cx)}" cy="${nn(c.y + 3)}" r="${R + .9}" fill="none" stroke="${INK}" stroke-width=".35"/><circle cx="${nn(cx)}" cy="${nn(c.y + 3)}" r="${R - .9}" fill="none" stroke="${INK}" stroke-width=".3"/></svg>`;
}

// ---------- the cast ----------
const CH = {};
CH.knight = { hair: { col: HAIRC.brown, style: 'short' }, beard: { col: HAIRC.brown, len: .25 },
  pose: { x: 47, turn: .42, twist: -.1, drop: 1.2, hipTilt: 1.2, shTilt: -1.2, feet: { n: [41.5, 0], f: [58, 0] }, arms: { n: { to: [58.2, 62.4] }, f: { to: [58.7, 65.6], front: true } }, head: { turn: .12, tilt: 5 }, grip2: true },
  outfit: { legs: { col: PIG.mail, mat: 'metal' }, tunic: { col: PIG.vermilion, len: 'knee', sleeves: 'none' }, under: { col: PIG.mail, mat: 'metal' }, belt: PIG.leather, emblem: 'cross', cloak: { col: PIG.azure, len: 16, sway: 2 }, cowl: { col: PIG.mail, mat: 'metal', len: 5 } },
  items: [{ t: 'sword', at: [58.5, 64], ang: 178.7, len: 68 }] };
CH.pilgrim = { skin: PIG.skin3, head: 'hood', hoodCol: PIG.dusk,
  pose: { x: 46, turn: .78, lean: 5, stoop: 1.2, drop: .6, feet: { n: [35, 1.6, null, 16], f: [60, 0] }, arms: { n: { to: [63.6, 64] }, f: { hide: true } }, head: { tilt: 9 } },
  outfit: { tunic: { col: PIG.verdigris, len: 'ankle', sleeves: 'long', flare: 1 }, shoes: PIG.boot, belt: '#c8a85a', cloak: { col: PIG.dusk, len: 10, sway: 5 }, cowl: { col: PIG.dusk, len: 9 }, satchel: true },
  items: [{ t: 'staff', a: [67, 132], c: [61.4, 14], crook: true }] };
CH.huntress = { body: 'woman', hair: { col: HAIRC.auburn, style: 'long' },
  pose: { x: 50, turn: .3, lean: -1.5, drop: 1.8, hipTilt: 1.8, shTilt: -1.6, feet: { n: [45, 0], f: [60.5, 0] }, arms: { n: { to: [42.5, 71], fs: [1, .9] }, f: { to: [70, 74] } }, head: { turn: .38, tilt: -3 } },
  outfit: { legs: { col: PIG.russet }, boots: PIG.boot, tunic: { col: PIG.forest, len: 'thigh', sleeves: 'long' }, belt: PIG.leather, cowl: { col: PIG.ochre, len: 7 }, quiver: true },
  items: [{ t: 'bow', slot: 'far', a: [66, 116], q: [74.5, 74], c: [65, 34] }] };
CH.lore = { body: 'woman', skin: PIG.skin2, head: 'veil',
  pose: { x: 49, turn: .3, drop: .6, hipTilt: .6, shTilt: -.5, feet: { n: [45, 0], f: [54.5, 0] }, arms: { n: { to: [46.8, 62.5], fs: [1, .62] }, f: { to: [57.6, 62.2], fs: [1, .62], front: true } }, head: { look: .6, tilt: 6 }, grip2: true },
  outfit: { tunic: { col: PIG.murrey, len: 'ankle', sleeves: 'long', trim: PIG.gold }, shoes: PIG.sable, belt: '#d8c48a' },
  items: [{ t: 'book', at: [52.3, 60.4] }] };
CH.penitent = { hair: { col: HAIRC.black, style: 'short' },
  pose: { x: 46, turn: .85, lean: 4, stoop: 1, drop: 27, feet: { n: [25, 3, -1, 100], f: [74, 0] }, arms: { n: { to: [58.5, 70], fs: [1, .85], bend: 1 }, f: { to: [59.6, 69.4], fs: [1, .85], bend: 1, front: true } }, head: { tilt: 13 }, grip2: true },
  outfit: { legs: { col: PIG.sable }, shoes: PIG.leather, tunic: { col: PIG.ochre, len: 'thigh', sleeves: 'long' }, belt: PIG.leather } };
CH.queen = { body: 'woman', skin: PIG.skin3, hair: { col: HAIRC.black, style: 'long' }, head: 'crown',
  pose: { x: 48, turn: .2, drop: .5, hipTilt: -.8, shTilt: .8, feet: { n: [44.5, 0], f: [53.5, 0] }, arms: { n: { to: [40.6, 70], fs: [1, .8] }, f: { to: [71, 51], bend: 1, front: true } }, head: { turn: .25, tilt: -2 } },
  outfit: { tunic: { col: PIG.azure, len: 'ankle', sleeves: 'long', trim: PIG.gold, flare: 2 }, shoes: PIG.vermilion, belt: PIG.gold, cloak: { col: PIG.vermilion, len: 4, wide: 2 } },
  items: [{ t: 'scepter', a: [41.5, 78], c: [37, 32] }] };
// one life
CH.child = { body: 'child', hair: { col: HAIRC.brown, style: 'short' },
  pose: { x: 50, turn: .3, hipTilt: .6, shTilt: -.5, feet: { n: [46.5, 0], f: [55, 0] }, arms: { n: { to: [36.5, 84] } }, head: { turn: .1, tilt: -4 } },
  outfit: { tunic: { col: PIG.vermilion, len: 'thigh', sleeves: 'short' }, shoes: PIG.leather, belt: PIG.leather },
  items: [{ t: 'sword', at: [35.6, 82.6], ang: -18, len: 21, wood: true }] };
CH.youth = { body: 'youth', hair: { col: HAIRC.brown, style: 'short' },
  pose: { x: 48, turn: .45, drop: 1, hipTilt: 1, shTilt: -.8, feet: { n: [43, 0], f: [56, 0] }, arms: { n: { to: [35.2, 72] }, f: { to: [55.5, 71], front: true, bend: -1 } }, head: { turn: .15, tilt: -2 } },
  outfit: { legs: { col: PIG.sable }, shoes: PIG.leather, tunic: { col: PIG.vermilion, len: 'knee', sleeves: 'long' }, belt: PIG.leather },
  items: [{ t: 'spear', a: [34.4, 132], c: [36, 22] }] };
CH.elder = { body: 'elder', hair: { col: HAIRC.white, style: 'short' }, beard: { col: HAIRC.white, len: 1.1 },
  pose: { x: 44, turn: .62, lean: 7, stoop: 3.2, drop: 2, feet: { n: [38, 0], f: [50, 0] }, arms: { n: { to: [58.5, 80] }, f: { hide: true } }, head: { tilt: 8, fwd: 6 } },
  outfit: { tunic: { col: PIG.vermilion, len: 'ankle', sleeves: 'long' }, shoes: PIG.boot, belt: PIG.leather, cloak: { col: PIG.azure, len: 8, sway: 2 } },
  items: [{ t: 'staff', a: [62, 132], c: [58.4, 79.5] }] };
