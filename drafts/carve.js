// Gravitas art draft: figures as lit relief. Flat shapes go in, each shape becomes a raised form
// with a bevelled edge, the stack of shapes becomes a height field, and one light does the rest.
// No outlines are drawn anywhere: every edge is either a lit bevel or a cast shadow.
const CV = (() => {
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const ss = (a, b, v) => { const t = cl((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  // material: bevel radius (units), bevel height (units), specular strength, shininess
  const MP = { steel: [1.2, .75, .5, 26], gold: [.8, .5, .6, 20], cloth: [2.5, 1.05, 0, 1], src: [2.5, 1.05, 0, 1], leather: [1.2, .6, .1, 9],
    bone: [1.7, .8, .04, 8], fur: [2.4, 1, 0, 1], stone: [1.6, .8, .03, 8], void: [.8, .05, 0, 1], glow: [.8, .1, 0, 1] };

  // exact Euclidean distance to the nearest seed pixel (Felzenszwalb and Huttenlocher)
  function edt(seed, w, h) {
    const INF = 1e20, m = Math.max(w, h), f = new Float64Array(m), d = new Float64Array(m), v = new Int32Array(m), z = new Float64Array(m + 1), g = new Float32Array(w * h);
    const pass = len => { let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
      for (let q = 1; q < len; q++) { let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
        while (s <= z[k]) { k--; s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
        k++; v[k] = q; z[k] = s; z[k + 1] = INF; }
      k = 0; for (let q = 0; q < len; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) * (q - v[k]) + f[v[k]]; } };
    for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) f[y] = seed[y * w + x] ? 0 : INF; pass(h); for (let y = 0; y < h; y++) g[y * w + x] = d[y]; }
    for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) f[x] = g[y * w + x]; pass(w); for (let x = 0; x < w; x++) g[y * w + x] = Math.sqrt(d[x]); }
    return g;
  }
  const bbox = (d, pad) => { const n = d.match(/-?\d*\.?\d+(?:e-?\d+)?/g).map(Number); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i + 1 < n.length; i += 2) { x0 = Math.min(x0, n[i]); x1 = Math.max(x1, n[i]); y0 = Math.min(y0, n[i + 1]); y1 = Math.max(y1, n[i + 1]); }
    return [x0 - pad, y0 - pad, x1 + pad, y1 + pad]; };

  // box blur with a running sum, edges clamped
  function blur(src, w, h, r) { if (r < 1) return src; const tmp = new Float32Array(w * h), out = new Float32Array(w * h), d = 2 * r + 1;
    for (let y = 0; y < h; y++) { let s = 0; const o = y * w; for (let x = -r; x <= r; x++) s += src[o + cl(x, 0, w - 1)]; for (let x = 0; x < w; x++) { tmp[o + x] = s / d; s += src[o + cl(x + r + 1, 0, w - 1)] - src[o + cl(x - r, 0, w - 1)]; } }
    for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += tmp[cl(y, 0, h - 1) * w + x]; for (let y = 0; y < h; y++) { out[y * w + x] = s / d; s += tmp[cl(y + r + 1, 0, h - 1) * w + x] - tmp[cl(y - r, 0, h - 1) * w + x]; } }
    return out; }

  // shapes -> buffers. Done once for each figure; every lighting style reuses them.
  // Each shape gets its own bevel and its own surface normals from its whole outline, so cloth that
  // passes under something else stays flat there instead of puffing up like a quilt.
  function build(def, k, colOf) {
    const w = Math.round(def.w * k), h = Math.round(def.h * k), n = w * h;
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d', { willReadFrequently: true });
    const part = new Int16Array(n).fill(-1), lay = new Float32Array(n), dome = new Float32Array(n), NX = new Float32Array(n), NY = new Float32Array(n), groove = new Float32Array(n), P = [];
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (const p of def.parts) { if (p.halo || p.sh) continue;
      const bb = bbox(p.d, (p.s || 0) / 2 + 1.2), x0 = cl(Math.floor(bb[0] * k), 0, w - 1), y0 = cl(Math.floor(bb[1] * k), 0, h - 1), x1 = cl(Math.ceil(bb[2] * k), 1, w), y1 = cl(Math.ceil(bb[3] * k), 1, h);
      const bw = x1 - x0, bh = y1 - y0; if (bw < 3 || bh < 3) continue;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(x0, y0, bw, bh); g.scale(k, k); const path = new Path2D(p.d);
      if (p.ln) { g.lineWidth = p.s * (p.f ? 1.5 : 2.6); g.stroke(path); } else if (p.s) { g.lineWidth = p.s; g.stroke(path); } else g.fill(path);
      const d = g.getImageData(x0, y0, bw, bh).data, m = bw * bh; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(x0, y0, bw, bh);
      if (p.ln) { let a = new Float32Array(m); for (let i = 0; i < m; i++) a[i] = d[i * 4 + 3] / 255 * (p.f ? 1 : .85); a = blur(blur(a, bw, bh, Math.round(k * (p.f ? .1 : .28))), bw, bh, 1);
        for (let yy = 0; yy < bh; yy++) for (let xx = 0; xx < bw; xx++) { const j = (y0 + yy) * w + x0 + xx; if (a[yy * bw + xx] > groove[j]) groove[j] = a[yy * bw + xx]; } continue; }
      const seed = new Uint8Array(m); let under = 0, any = 0;
      for (let i = 0; i < m; i++) { if (d[i * 4 + 3] >= 128) { any = 1; const j = (y0 + (i / bw | 0)) * w + x0 + i % bw; if (lay[j] > under) under = lay[j]; } else seed[i] = 1; }
      if (!any) continue;
      const z = Math.max(.2, under + (p.dz === undefined ? 1 : p.dz)), mp = MP[p.m] || MP.cloth, R = p.R !== undefined ? p.R : p.s ? Math.max(.35, p.s / 2) : mp[0], bev = p.bev !== undefined ? p.bev : p.s ? R * .9 : mp[1];
      const de = edt(seed, bw, bh); let dm = new Float32Array(m);
      for (let i = 0; i < m; i++) if (!seed[i]) { const t = Math.min(1, (de[i] - .5) / (R * k)); dm[i] = bev * t * (2 - t) * k; }
      dm = blur(blur(dm, bw, bh, 1), bw, bh, 1);
      const pi = P.length; P.push({ m: p.m, col: hex(colOf(p)), spec: mp[2], shin: mp[3], b: p.b || 0, emit: p.m === 'glow', fx: p.fx, tx: p.tx || (p.m === 'fur' ? 'fur' : (p.m === 'cloth' || p.m === 'src') ? 'weave' : null) });
      for (let yy = 0; yy < bh; yy++) for (let xx = 0; xx < bw; xx++) { const i = yy * bw + xx; if (seed[i]) continue; const j = (y0 + yy) * w + x0 + xx;
        part[j] = pi; lay[j] = z; dome[j] = dm[i]; groove[j] = 0;
        NX[j] = -(dm[xx + 1 < bw ? i + 1 : i] - dm[xx > 0 ? i - 1 : i]) / 2; NY[j] = -(dm[yy + 1 < bh ? i + bw : i] - dm[yy > 0 ? i - bw : i]) / 2; }
    }
    // surface texture: mail rings, fur streaks, cloth weave, as small bumps
    const TX = { mail: (x, y) => { const v = y / (k * .95), r = Math.floor(v), u = x / (k * 1.1) + (r & 1) * .5; return Math.cos(u * 6.2832) * Math.sin((v - r) * 3.1416) * k * .2; },
      fur: (x, y) => vnoise(x / (k * .3), y / (k * 2.4)) * k * .7 + vnoise(x / (k * .9) + 9, y / (k * 5)) * k * .5, weave: (x, y) => vnoise(x / (k * .2), y / (k * .2)) * k * .1 };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const j = y * w + x; if (part[j] < 0) continue; const f = TX[P[part[j]].tx]; if (!f) continue;
      NX[j] -= (f(x + 1, y) - f(x - 1, y)) / 2; NY[j] -= (f(x, y + 1) - f(x, y - 1)) / 2; }
    // fold lines and face lines are valleys cut into whatever surface they cross
    const GD = .5 * k, dbgSeed = new Uint8Array(n), Zf = new Float32Array(n); let zmax = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const j = y * w + x; if (part[j] < 0) { dbgSeed[j] = 1; continue; }
      NX[j] += (groove[x + 1 < w ? j + 1 : j] - groove[x > 0 ? j - 1 : j]) / 2 * GD; NY[j] += (groove[y + 1 < h ? j + w : j] - groove[y > 0 ? j - w : j]) / 2 * GD;
      Zf[j] = lay[j] * k + dome[j] - groove[j] * GD; if (Zf[j] > zmax) zmax = Zf[j]; }
    const dbg = edt(dbgSeed, w, h); return { def, w, h, k, n, part, P, NX, NY, Zf, dbg, dbgS: blur(blur(dbg, w, h, 2), w, h, 2), groove, zmax };
  }

  const hash = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const vnoise = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1); return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy; };

  // buffers + a lighting style -> canvas
  function render(B, st) {
    const { def, w, h, k, n, part, P, NX, NY, dbg, dbgS, groove } = B, out = new ImageData(w, h), o = out.data;
    const L0 = st.light || [-.5, -.62, .6], ll = Math.hypot(L0[0], L0[1], L0[2]), L = L0.map(v => v / ll), l2 = Math.hypot(L[0], L[1]), sx = L[0] / l2, sy = L[1] / l2, slope = L[2] / l2;
    const Hh = [L[0], L[1], L[2] + 1], hl = Math.hypot(Hh[0], Hh[1], Hh[2]); Hh[0] /= hl; Hh[1] /= hl; Hh[2] /= hl;
    // the ground the figure stands against: a recessed panel in a raised frame, or nothing (open sky)
    const fr = st.frame, FZ = fr ? fr.z * k : 0, inFrame = (x, y) => !fr || (x > fr.m * k && x < w - fr.m * k && y > fr.t * k && y < h - fr.b * k);
    const Zf = fr ? B.Zf.slice() : B.Zf; let zmax = B.zmax;
    if (fr) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const j = y * w + x; if (part[j] < 0 && !inFrame(x, y)) Zf[j] = FZ; } zmax = Math.max(zmax, FZ); }
    const soft = (st.soft || .5) * k, amb = st.amb, key = st.key, tex = st.tex === undefined ? .1 : st.tex, lights = (def.lights || []).filter(() => st.glow !== 0);
    // cavity shading: anything lower than its surroundings gathers dirt and dark
    const aoK = st.ao === undefined ? .5 : st.ao, aoR = Math.max(1, Math.round(k * .9)), Zb = aoK ? blur(blur(Zf, w, h, aoR), w, h, aoR) : null;
    const rimW = (st.rim ? st.rim.w : 0) * k, c = [0, 0, 0];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const j = y * w + x, p = part[j], Z0 = Zf[j], ux = x / k, uy = y / k;
      // cast shadow: walk toward the light and see whether anything stands above the ray
      let sh = 0; if (st.cast !== 0) { const T = (zmax - Z0) / slope; for (let t = 1.2; t < T; t += 1.2) { const xx = Math.round(x + sx * t), yy = Math.round(y + sy * t); if (xx < 0 || yy < 0 || xx >= w || yy >= h) break;
        const oc = Zf[yy * w + xx] - (Z0 + slope * t); if (oc > 0) { const s = oc / soft; if (s > sh) { sh = s; if (sh >= 1) { sh = 1; break; } } } } }
      const nz1 = vnoise(x / (k * .5), y / (k * .5)), nz2 = vnoise(x / (k * 2.6) + 31, y / (k * 2.6) + 7), nz3 = vnoise(x / (k * 11) + 5, y / (k * 11) + 53), grain = 1 + ((nz1 - .5) * .75 + (nz2 - .5) * .4 + (nz3 - .5) * .45) * tex;
      const ao = aoK ? 1 - cl((Zb[j] - Z0) / (k * 1.6), 0, 1) * aoK : 1;
      if (p < 0) { const b = st.bg(ux, uy, sh, def, inFrame(x, y), grain * (st.sky ? 1 : ao)); c[0] = b[0]; c[1] = b[1]; c[2] = b[2]; }
      else { const q = P[p];
        if (q.emit && !st.noEmit) { c[0] = q.col[0]; c[1] = q.col[1]; c[2] = q.col[2]; }
        else {
          let nx = NX[j], ny = NY[j]; const nl = Math.hypot(nx, ny, 1); nx /= nl; ny /= nl; const nzz = 1 / nl;
          let dif = cl(nx * L[0] + ny * L[1] + nzz * L[2], 0, 1) / L[2]; dif = cl(dif * .82 + q.b * .1, 0, 1.25);
          let lit = dif * (1 - sh * (st.shadowK === undefined ? .9 : st.shadowK));
          if (st.bands) { const v = lit * st.bands, f = Math.floor(v); lit = (f + ss(.5 - st.bandSoft, .5 + st.bandSoft, v - f)) / st.bands; }
          const a = st.albedo ? st.albedo(q, def) : q.col, gv = (1 - groove[j] * (st.grooveK === undefined ? .22 : st.grooveK)) * ao;
          if (st.ink) { const on = lit > st.ink.t ? 1 : 0, e = st.ink.col; for (let i = 0; i < 3; i++) c[i] = on ? a[i] * st.ink.flat * grain * gv : e[i]; }
          else for (let i = 0; i < 3; i++) c[i] = a[i] * (amb[i] + (key[i] - amb[i]) * Math.min(1, lit)) * grain * gv + (lit > 1 ? (lit - 1) * 90 * key[i] : 0);
          if (q.spec && !st.ink && st.spec !== 0) { const sp = Math.pow(cl(nx * Hh[0] + ny * Hh[1] + nzz * Hh[2], 0, 1), q.shin) * q.spec * (1 - sh) * (st.spec || 1); for (let i = 0; i < 3; i++) c[i] += sp * 200 * key[i]; }
          for (const lt of lights) { const dx = lt.x - ux, dy = lt.y - uy, d2 = dx * dx + dy * dy, dd = Math.sqrt(d2 + 16), at = lt.i / (1 + d2 / (lt.r * lt.r)), nd = cl((nx * dx + ny * dy + nzz * 4) / dd, 0, 1);
            for (let i = 0; i < 3; i++) c[i] += a[i] * lt.col[i] / 255 * at * (.25 + nd) * (st.glow || 1); }
          if (rimW) { const d = dbg[j]; if (d < rimW) { const e = dbgS[j], gx = (x + 1 < w ? dbgS[j + 1] : e) - (x > 0 ? dbgS[j - 1] : e), gy = (y + 1 < h ? dbgS[j + w] : e) - (y > 0 ? dbgS[j - w] : e), up = cl(.62 + gy * .38 - Math.abs(gx) * .05, .2, 1);
            const r = Math.pow(1 - d / rimW, 1.6) * st.rim.k * up * (uy > 131 ? 0 : 1), rc = st.rim.col(def); for (let i = 0; i < 3; i++) c[i] += (rc[i] * .75 + a[i] * .25 - c[i]) * Math.min(1, r); } }
        }
      }
      for (const lt of lights) { const dx = lt.x - ux, dy = lt.y - uy, bl = Math.exp(-(dx * dx + dy * dy) / (lt.r * lt.r * .55)) * lt.i * .22 * (st.glow || 1); for (let i = 0; i < 3; i++) c[i] += lt.col[i] * bl; }
      o[j * 4] = c[0]; o[j * 4 + 1] = c[1]; o[j * 4 + 2] = c[2]; o[j * 4 + 3] = 255;
    }
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').putImageData(out, 0, 0); return cv;
  }
  return { build, render, hex, cl, ss, vnoise, MP };
})();
