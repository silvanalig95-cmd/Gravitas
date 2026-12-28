// Gravitas — the map: where you stand, the roads that lead on, and what is known of the places at their ends.
// It draws the land that world.js makes. It keeps nothing: the page tells it where the player stands and where they have been,
// and it tells the page which place the player chose. MapView.mount(el, { W, at, been, describe(node), onTravel(node) }).
(function (root) { 'use strict';
const CELL = 118, R = 6, RES = 3;                       // a cell in px, how many cells are drawn around the player, px per painted dot of ground
const DANGER = ['', 'Quiet', 'Dangerous', 'Deadly'], PRIZE = ['Meagre', 'Fair', 'Good', 'Rich', 'A hoard'];
const GLYPH = { 'market-town': 'M4 20v-9l5-4 5 4v9zM15 20v-6l2.5-2.5L20 14v6z', 'pilgrim-road': 'M10.8 3h2.4v5h5v2.4h-5V21h-2.4V10.4h-5V8h5z', 'old-road': 'M8 21c-.5-5 6-6.500 6-11 0-3-2-4.500-3-7h2.600c1 2.500 3.400 4 3.400 7 0 5-6.500 6.500-6 11z',
  'standing-stones': 'M3.500 20V10l2-2.500 2 2.500v10zM10 20V6l2-3 2 3v14zM16.500 20v-8l2-2.500 2 2.500v8z', heath: 'M3 20c1-5 2-7.500 3.500-10 0 4 .8 7 1 10zM9.500 20c1-7 2-10 3.500-14 0 6 1 10 1.200 14zM16 20c1-5 2-7.500 3.500-10 0 4 .8 7 1 10z',
  ferry: 'M2.500 14.500h19l-3.500 5H6zM11 3.500h1.400V13H11zM13.400 4.500l5.600 8h-5.600z', garrison: 'M5 21V9H4V4h3.200v2H10V4h4v2h2.800V4H20v5h-1v12h-4.500v-5a2.500 2.500 0 0 0-5 0v5z', 'fallen-hall': 'M3 21V9.500h3V21zM9 21V6.500h3V21zM16 21v-7.500l3.500 2V21zM2.500 9l11-5.500v2.300L2.500 11.300z',
  battlefield: 'M3 3.500h2.200l9.300 9.300 1.300-1.300 1.500 1.500-2 2 3.200 3.200-1.500 1.500-3.200-3.200-2 2-1.500-1.500 1.300-1.300L3 6zM21 3.500h-2.200l-5 5 1.700 1.700L21 6zM8.200 14.300l1.500 1.500-3.900 3.900-1.500-1.500z', mine: 'M2.500 9.500c5.500-5.500 13.500-5.500 19 0l-1.800 1.300C15 7.500 9 7.500 4.300 10.800zM10.900 7.500h2.200V21h-2.200z',
  'ice-road': 'M11.200 2.500h1.600v6.700l5.800-3.300.8 1.400-5.800 3.300 5.800 3.300-.8 1.400-5.800-3.300v6.700h-1.600V12L5.400 15.300l-.8-1.400 5.800-3.300-5.800-3.300.8-1.400 5.800 3.300z', catacomb: 'M12 3a7.500 7.500 0 0 0-7.500 7.500c0 2.800 1.300 4.400 3.200 5.300V20h8.600v-4.200c1.900-.9 3.200-2.500 3.200-5.300A7.500 7.500 0 0 0 12 3zM9 9.300a1.900 1.900 0 1 1 0 3.800 1.900 1.900 0 0 1 0-3.800zm6 0a1.900 1.900 0 1 1 0 3.800 1.900 1.900 0 0 1 0-3.800z',
  start: 'M12 3l2.700 6 6.300.6-4.800 4.200 1.500 6.200L12 16.700 6.300 20l1.500-6.200L3 9.600 9.300 9z' };
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, sm = t => t * t * (3 - 2 * t);
const frac = n => n - Math.floor(n), wob = (a, b) => frac(Math.sin(a.x * 12.9898 + a.y * 78.233 + b.x * 37.719 + b.y * 11.131) * 43758.5453);

function mount(el, o) { const World = o.World || root.World, W = o.W, SEA = World.LEVELS.sea, PEAKS = World.LEVELS.peaks;
  let pos, been, know, sel = null, hover = null, view = { x: 0, y: 0, z: 1 }, box = null, drag = null, size = (2 * R + 1) * CELL;
  el.innerHTML = `<div class="mv"><div class="mv-map"><div class="mv-world"><canvas class="mv-ground"></canvas><svg class="mv-over" xmlns="http://www.w3.org/2000/svg"></svg></div><div class="mv-keys"><button type="button" data-do="home" title="Back to where you stand">Centre</button><span>Drag to move the map · wheel to zoom</span></div></div><aside class="mv-side"></aside></div>`;
  const map = el.querySelector('.mv-map'), world = el.querySelector('.mv-world'), canvas = el.querySelector('canvas'), svg = el.querySelector('svg'), side = el.querySelector('.mv-side');
  const sx = n => (n.px - (pos.x - R) + .5) * CELL, sy = n => ((pos.y + R) - n.py + .5) * CELL;

  // what is known: 3 a place you have been to, 2 a place one road from there (known well), 1 a place two roads away (heard of)
  function learn() { const k = new Map(), put = (n, l) => { if ((k.get(n.id) || 0) < l) k.set(n.id, l); };
    for (const id of been) { const a = World.byId(W, id); if (!a) continue; put(a, 3); for (const b of World.roads(W, a.x, a.y)) { put(b, 2); for (const c of World.roads(W, b.x, b.y)) put(c, 1); } } return k; }
  const level = n => know.get(n.id) || 0, reach = n => World.joined(W, pos, n), near = n => Math.abs(n.x - pos.x) <= R && Math.abs(n.y - pos.y) <= R;

  // ---- the ground, painted once for each place you stand in ----
  function ground() { const N = Math.round(size / RES), G = 2 * R + 3, E = new Float32Array(G * G), C = new Float32Array(G * G), V = new Float32Array(G * G), x0 = pos.x - R - 1, y1 = pos.y + R + 1;
    for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const g = World.ground(W, x0 + i, y1 - j); E[j * G + i] = g.e; C[j * G + i] = g.cold ? 1 : 0; }
    // how much of the land is seen: clear around what is known, dark beyond
    for (const [id, l] of know) { const n = World.byId(W, id), reachOut = l >= 2 ? 2.4 : 1.6; for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const d = Math.hypot(x0 + i - n.x, y1 - j - n.y), v = clamp(1.25 - d / reachOut, 0, 1); if (v > V[j * G + i]) V[j * G + i] = v; } }
    canvas.width = canvas.height = N; const ctx = canvas.getContext('2d'), img = ctx.createImageData(N, N), d = img.data, row = new Float32Array(N);
    const at = (A, gx, gy) => { const i = Math.floor(gx), j = Math.floor(gy), tx = sm(gx - i), ty = sm(gy - j), a = A[j * G + i], b = A[j * G + i + 1], c = A[(j + 1) * G + i], e = A[(j + 1) * G + i + 1]; return (a + (b - a) * tx) * (1 - ty) + (c + (e - c) * tx) * ty; };
    for (let py = 0; py < N; py++) { let left = 0; for (let px = 0; px < N; px++) { const gx = px * RES / CELL + .5, gy = py * RES / CELL + .5, e = at(E, gx, gy), c = at(C, gx, gy), v = sm(clamp(at(V, gx, gy), 0, 1)); let r, g, b;
        if (e < SEA) { const t = clamp((SEA - e) / .11, 0, 1); const ice = sm(clamp((c - .3) / .4, 0, 1)); r = mix(mix(34, 17, t), mix(70, 50, t), ice); g = mix(mix(48, 25, t), mix(82, 61, t), ice); b = mix(mix(62, 35, t), mix(94, 72, t), ice); }
        else { const t = (e - SEA) / (PEAKS - SEA); if (e > PEAKS) { const u = clamp((e - PEAKS) / .09, 0, 1); r = mix(84, 138, u); g = mix(78, 132, u); b = mix(69, 122, u); } else if (t < .45) { r = mix(58, 70, t / .45); g = mix(66, 62, t / .45); b = mix(44, 50, t / .45); } else { const u = (t - .45) / .55; r = mix(70, 96, u); g = mix(62, 84, u); b = mix(50, 68, u); }
          if (c > .01) { r = mix(r, 96, c * .34); g = mix(g, 103, c * .34); b = mix(b, 110, c * .34); }
          const sh = clamp(((px ? left : e) - e) * 26 + (row[px] ? (row[px] - e) * 26 : 0), -.5, .5); r *= 1 - sh; g *= 1 - sh; b *= 1 - sh; }       // light from the north-west
        const coast = Math.abs(e - SEA); if (coast < .005) { const u = 1 - coast / .005; r = mix(r, 122, u * .55); g = mix(g, 134, u * .55); b = mix(b, 142, u * .55); }
        const grain = (frac(Math.sin(px * 127.1 + py * 311.7) * 43758.5453) - .5) * 7, q = (py * N + px) * 4; d[q] = mix(17, r + grain, v); d[q + 1] = mix(20, g + grain, v); d[q + 2] = mix(25, b + grain, v); d[q + 3] = 255; left = e; row[px] = e; } }
    ctx.putImageData(img, 0, 0); }

  // ---- roads and places ----
  function over() { const nodes = [...know.keys()].map(id => World.byId(W, id)).filter(n => n && near(n)), out = [];
    for (const a of nodes) for (const b of World.roads(W, a.x, a.y)) { const lb = level(b); if (lb && a.id > b.id) continue; if (lb && !near(b)) continue;
        const x1 = sx(a), y1 = sy(a), x2 = sx(b), y2 = sy(b), k = (wob(a, b) - .5) * 26, mx = (x1 + x2) / 2 - (y2 - y1) / CELL * k, my = (y1 + y2) / 2 + (x2 - x1) / CELL * k;
        if (!lb) { if (level(a) < 2) continue; out.push(`<path class="mv-road stub" d="M${x1.toFixed(1)} ${y1.toFixed(1)}Q${mix(x1, mx, .5).toFixed(1)} ${mix(y1, my, .5).toFixed(1)} ${mix(x1, x2, .36).toFixed(1)} ${mix(y1, y2, .36).toFixed(1)}"/>`); continue; }
        const now = a.id === pos.id || b.id === pos.id, done = been.has(a.id) && been.has(b.id);
        out.push(`<path class="mv-road ${now ? 'now' : done ? 'done' : 'far'}" d="M${x1.toFixed(1)} ${y1.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}"/>`); }
    nodes.sort((a, b) => level(a) - level(b) || (reach(a) ? 1 : 0) - (reach(b) ? 1 : 0));
    for (const n of nodes) { const l = level(n), here = n.id === pos.id, can = reach(n), was = been.has(n.id), r = here ? 21 : can ? 21 : l >= 2 ? 16 : 12, g = GLYPH[n.start ? 'start' : n.kind] || GLYPH.start, s = r / 17;
      const cls = ['mv-node', 'k' + l, here ? 'here' : '', can ? 'can' : '', was && !here ? 'was' : '', sel && sel.id === n.id ? 'sel' : '', 'd' + (l >= 2 ? n.danger : 0)].filter(Boolean).join(' ');
      let h = `<g class="${cls}" data-id="${n.id}" transform="translate(${sx(n).toFixed(1)} ${sy(n).toFixed(1)})">`;
      if (can || here) h += `<circle class="halo" r="${r + 9}"/>`;
      h += `<rect class="plate" x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" transform="rotate(45)"/><path class="glyph" d="${g}" transform="translate(${(-12 * s).toFixed(2)} ${(-12 * s).toFixed(2)}) scale(${s.toFixed(3)})"/>`;
      if (l >= 2 && !was && !n.start) h += `<g class="pips" transform="translate(${r + 7} ${-r - 2})">${[0, 1, 2].map(i => `<rect x="${i * 7}" y="0" width="5" height="5" transform="rotate(45 ${i * 7 + 2.5} 2.5)" class="${i < n.danger ? 'on' : ''}"/>`).join('')}</g>`;
      if (here || can || (sel && sel.id === n.id) || (hover && hover.id === n.id)) h += `<text class="name" y="${r + 24}">${esc(here ? 'You are here' : n.name)}</text>`;
      out.push(h + `<circle class="hit" r="${r + 12}"/></g>`); }
    svg.setAttribute('viewBox', `0 0 ${size} ${size}`); svg.innerHTML = out.join(''); }

  // ---- the panel: what is known of one place, in plain words ----
  function panel() { const n = hover || sel || pos, l = level(n), here = n.id === pos.id, can = reach(n), was = been.has(n.id), D = (o.describe && o.describe(n, { level: l, here, can, was })) || {}, outs = World.roads(W, n.x, n.y).length, ways = World.roads(W, pos.x, pos.y);
    const pic = D.picture ? `<div class="mv-pic" style="background-image:url('${esc(D.picture)}')"></div>` : `<div class="mv-pic none"></div>`, row = (k, v, c) => `<div class="mv-row ${c || ''}"><span>${k}</span><b>${v}</b></div>`;
    let h = `<div class="mv-head">${pic}<div class="mv-title"><div class="t-label">${esc(here ? 'Where you stand' : was ? 'You have been here' : l >= 2 ? (can ? 'A road leads here' : 'Known to you') : 'Heard of')}</div><h2>${esc(n.name)}</h2>${D.kind ? `<div class="mv-kind">${esc(D.kind)}</div>` : ''}</div></div><div class="mv-body">`;
    if (here) { h += `<p class="mv-say">${ways.length === 1 ? 'One road leads on from here.' : ways.length + ' roads lead on from here.'} Choose a place on the map to see what is known of it.</p>` + (o.status ? `<div class="mv-status">${o.status()}</div>` : '') + `<div class="mv-list">${ways.map(w => `<button type="button" class="mv-way d${been.has(w.id) ? 0 : w.danger}" data-id="${w.id}"><svg viewBox="0 0 24 24"><path d="${GLYPH[w.kind] || GLYPH.start}"/></svg><span><b>${esc(w.name)}</b><i>${esc(((o.describe && o.describe(w, {}) || {}).kind || '') + (been.has(w.id) ? ' · been here: you pass through' : ' · ' + DANGER[w.danger].toLowerCase() + ' · pays ' + PRIZE[w.prize].toLowerCase()))}</i></span></button>`).join('')}</div>`; }
    else if (was) h += `<p class="mv-say">You have dealt with this place. ${can ? 'You can pass through it without a fight, and nothing more is to be had here.' : 'No road leads here from where you stand.'}</p>` + row('Roads on from there', outs - (can ? 1 : 0));
    else if (l >= 2) { h += row('Danger', `<i class="mv-pips">${[0, 1, 2].map(i => `<s class="${i < n.danger ? 'on' : ''}"></s>`).join('')}</i> ${DANGER[n.danger]}`, 'd' + n.danger) + row('Pays', PRIZE[n.prize], 'p' + n.prize) + row('Roads on from there', outs - 1 || 'None: you come back the way you went');
      if (D.law) h += `<div class="mv-law"><div class="t-label">The law of the place</div><b>${esc(D.law.name)}</b><p>${esc(D.law.text)}</p></div>`;
      if (D.holds && D.holds.length) h += `<div class="mv-holds"><div class="t-label">What it holds</div>${D.holds.map(x => `<div class="${x.good ? 'good' : ''}"><b>${esc(x.name)}</b><span>${esc(x.text || '')}</span></div>`).join('')}</div>`;
      if (D.gate) h += row('At its gate', esc(D.gate)); if (D.notes) h += D.notes.map(x => `<p class="mv-note ${x.good ? 'good' : x.bad ? 'bad' : ''}">${esc(x.text)}</p>`).join(''); }
    else h += `<p class="mv-say">You have heard the name and what kind of place it is. More is known once you stand one road away.</p>`;
    h += `</div><div class="mv-foot">`;
    if (!here) h += can ? `<button type="button" class="btn" data-do="go">${was ? 'Pass through' : 'Take this road'}</button>` + (was ? '' : `<div class="mv-hint">${esc(D.cost || 'A fight waits at the gate of every place.')}</div>`) : `<div class="mv-hint">No road leads there from where you stand.</div>`;
    side.innerHTML = h + `</div>`; }

  // ---- moving the map ----
  function place() { const w = map.clientWidth, hgt = map.clientHeight, z = view.z; view.x = clamp(view.x, w - size * z, 0); view.y = clamp(view.y, hgt - size * z, 0); world.style.transform = `translate(${view.x.toFixed(1)}px,${view.y.toFixed(1)}px) scale(${z})`; }
  function home() { const w = map.clientWidth, hgt = map.clientHeight; let far = 1.6;                                                    // show everything that is known within three cells, and a margin
    for (const id of know.keys()) { const n = World.byId(W, id), d = Math.max(Math.abs(n.px - pos.px) * hgt / w, Math.abs(n.py - pos.py)); if (d <= 3.2 && d > far) far = d; }
    view.z = clamp(hgt / ((2 * far + 1.5) * CELL), .75, 1.6); view.x = w / 2 - sx(pos) * view.z; view.y = hgt / 2 - sy(pos) * view.z; place(); }
  function draw() { over(); panel(); }
  function set(s) { pos = World.byId(W, s.at); been = new Set(s.been || []); been.add(pos.id); know = learn(); sel = hover = null; world.style.width = world.style.height = size + 'px'; ground(); draw(); home(); }
  const nodeOf = t => { const g = t.closest && t.closest('[data-id]'); return g ? World.byId(W, g.getAttribute('data-id')) : null; };
  const on = (t, ev, f, opt) => t.addEventListener(ev, f, opt);
  on(map, 'pointerdown', e => { if (e.target.closest('.mv-keys')) return; drag = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y, moved: false, node: nodeOf(e.target) }; map.setPointerCapture(e.pointerId); });
  on(map, 'pointermove', e => { if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (drag.moved || Math.hypot(dx, dy) > 5) { drag.moved = true; view.x = drag.vx + dx; view.y = drag.vy + dy; map.classList.add('moving'); place(); } return; } const n = nodeOf(e.target), id = n && n.id; if ((hover && hover.id) !== id) { hover = n; draw(); } });
  on(map, 'pointerup', e => { const d = drag; drag = null; map.classList.remove('moving'); if (!d || d.moved) return; const n = d.node; if (!n) { if (sel) { sel = null; draw(); } return; } sel = n.id === pos.id ? null : n; hover = null; draw(); });
  on(map, 'pointerleave', () => { if (hover && !drag) { hover = null; draw(); } });
  on(map, 'dblclick', e => { const n = nodeOf(e.target); if (n && reach(n) && o.onTravel) o.onTravel(n); });
  on(map, 'wheel', e => { e.preventDefault(); const r = map.getBoundingClientRect(), cx = e.clientX - r.left, cy = e.clientY - r.top, z = clamp(view.z * (e.deltaY < 0 ? 1.12 : 1 / 1.12), Math.max(.55, Math.max(r.width, r.height) / size), 1.7); view.x = cx - (cx - view.x) * z / view.z; view.y = cy - (cy - view.y) * z / view.z; view.z = z; place(); }, { passive: false });
  on(el, 'click', e => { const b = e.target.closest('[data-do],.mv-way'); if (!b) return; if (b.classList.contains('mv-way')) { sel = World.byId(W, b.getAttribute('data-id')); draw(); return; } const what = b.getAttribute('data-do'); if (what === 'home') home(); if (what === 'go' && sel && reach(sel) && o.onTravel) o.onTravel(sel); });
  on(side, 'pointerover', e => { const b = e.target.closest('.mv-way'); if (b) { const n = World.byId(W, b.getAttribute('data-id')); svg.querySelectorAll('.mv-node.point').forEach(x => x.classList.remove('point')); const g = svg.querySelector(`[data-id="${n.id}"]`); if (g) g.classList.add('point'); } });
  on(side, 'pointerout', () => svg.querySelectorAll('.mv-node.point').forEach(x => x.classList.remove('point')));
  const fit = () => place(); root.addEventListener('resize', fit);
  set({ at: o.at, been: o.been });
  return { set, home, destroy() { root.removeEventListener('resize', fit); el.innerHTML = ''; }, get selected() { return sel; } }; }

const api = { mount, GLYPH, DANGER, PRIZE };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MapView = api;
})(typeof self !== 'undefined' ? self : this);
