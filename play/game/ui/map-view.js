// Gravitas — the map. One continent, roamed: where you stand, the ways that lead on, and what is known of the sites at their ends.
// It draws the run's world W (MAP.md, "The world's data") as an engraved map in bronze and slate. It keeps nothing and decides nothing:
// the page says where the player stands and how much they know of each site, and the map says which site they chose.
//
//   const view = MapView.mount(el, { W, at, know(site) → 0..4, describe(site) → words for the panel, status() → html,
//                                    onTravel(site), onCamp(), errands() → the promises held, biomes, sea, shores, realms, level });
//   view.set({ at })      → a promise, kept when the marker has arrived along the way. { at, instant: true } moves it without the journey.
//   view.refresh()        what is known has changed: ask know() again for every site, and draw
//   view.home()           back to where the player stands        view.zoom(-1 | 1)   one level closer or further
//   view.fit()  the map has another size now
//   view.look(x, y, level)  show a place (cells; level 0 is nearest)     view.destroy()
//   view.realms(on)       realm mode on or off (without an argument: the other way round); view.realmMode says which
//   view.at, view.selected, view.level, view.levels (dots to a cell), view.ready (nothing left to paint or move), view.stats (what was measured)
//
// know: 0 unseen (not drawn), 1 a site is there (a question mark), 2 its kind is known (its sign), 3 what it holds is known, 4 dealt with.
// state(site) → what has become of a site the player has dealt with (MAP.md, "Coming back"). Asked for those sites only, whenever the page says that
//   something changed. Given at mount, or set later as view.state (then call refresh()). 'over' or nothing: it is over (grey, with a tick) · 'quiet': emptied, and over
//   for now (grey, three dots in place of the tick) · 'open': a town or a service, as the player left it (its sign as before) · 'new': it has something
//   new, 'back': someone else holds it (its sign as before, with a bright stud).
// describe(site) may also give banner: html of a picture of the place in the page's own frame. It lies behind the name of the site and fades into the panel. Without one the panel has
//   no picture and keeps no room for one. dress(side, site), given at mount or set later as view.dress: the page may set its own signs into the panel
//   after it is written (the sign of a kind beside a name, the symbol of a rule word). The picture takes only room that is free: where the panel would have to be scrolled because of it, it is set
//   lower, and where that is not enough it lies behind the name of the site instead, dimmed, and takes no room at all. What a return to a site finds the page says in its own words (text, said).
// describe(site) may give any of { title, kind, text, picture, land: { name, kind }, realm, law: { name, text }, holds: [{ name, text, good }],
//   notes: [{ text or html, good, bad }], rows: [[label, html]], go: { label, hint }, camp: { label, hint, off } (with `off` there is no button, and the hint says why) }; what it leaves out the map says
//   in plain words of its own. status() is the line for where the player stands (the day, and whatever else the run wants said there).
//   A law may also give { html (its text with the page's own marks, in place of text), tip (the attributes of the page's hover for its name) }.
//   realmRows: [[label, html]] are laid under the realm: what the page has to say of it (your favour).
//   people: html, the sentence under those rows on who the people of the realm are and how often you fight them. realmTip: the attributes of the page's hover for the
//   realm's name, which says the same. dangerTip: the same for the danger of a site, and land.tip for the danger of its land.
// cover() → [width, height] of what the page lays over the top left corner of the map, so that no flag stands under it.
// errands() gives the promises held as the map shows them, asked for whenever what is known is: [{ title, label (the name of the goal), left (days), late,
//   chosen, to (the site the way ends at, or null), land (the land that is searched, or null), maybe: [sites that can hold what is searched for],
//   spots: the same sites, the nearest first, as { id, way, text (what the flag of the site says), hot (the pointer is on it) }, way: { sites, edges } or null }].
//   A goal carries a flag with the days left. A goal out of sight has its flag at the edge of the map, on the side where it lies. The way of the chosen
//   one is drawn as a firm line, the sites of a search are ringed, and the panel marks the way out that begins the shortest way to a goal.
//   A goal may also give text (what its flag says, in place of the days: the map then shows the chosen goal alone and dims the rest), short (its number, for a goal that is not chosen), and offer: true (not promised yet: its flag and its way are gold, not blue).
// pick(site id) → true when the page takes a click on a site for itself (the board of a town chooses the errand that leads there).
// biomes and sea default to World.BIOMES and World.SEA. shores: false hides the coast, the relief and the signs of unseen ground (it is then
//   plain dark). realms: false letters no realm. level: the level of zoom to begin at. grades: ['', quiet, dangerous, deadly], what each grade of a land means, for the legend. realmMode: true begins in realm mode. life: false shows nothing that moves.
//
// How it is drawn. The ground never changes, so it is made ready once for a world (prepare) and painted into squares of 512 dots, at each
// level of zoom, when first seen, and kept: the seen ground in colour, the unseen ground as a plate not yet inked, and the two joined
// along the edge of what the player has seen. A frame is those squares, the names, the ways, and the sites. What changes with the pointer
// lies on a sheet of its own, so that pointing at a site paints nothing of the map again.
(function (root) { 'use strict';
const TAU = Math.PI * 2, TILE = 512, CAP = 110;
const BIOMES = ['sea', 'ice', 'peaks', 'plain', 'farmland', 'forest', 'marsh', 'heath', 'hills', 'highland', 'waste', 'snow'];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, sm = t => t * t * (3 - 2 * t), step = (a, b, v) => sm(clamp((v - a) / (b - a), 0, 1));
function h32(s, x, y) { let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1013904223)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); n ^= n >>> 16; n = Math.imul(n, 2246822519); n ^= n >>> 15; return n >>> 0; }
const hf = (s, x, y) => h32(s, x, y) / 4294967296;
function vn(s, x, y) { const x0 = Math.floor(x), y0 = Math.floor(y), tx = sm(x - x0), ty = sm(y - y0), a = hf(s, x0, y0), b = hf(s, x0 + 1, y0), c = hf(s, x0, y0 + 1), d = hf(s, x0 + 1, y0 + 1); return (a + (b - a) * tx) * (1 - ty) + (c + (d - c) * tx) * ty; }
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

// ---- words ----
const DANGER = ['', 'Quiet', 'Dangerous', 'Deadly'], PRIZE = ['Meagre', 'Fair', 'Good', 'Rich', 'A hoard'];
const WAY = { great: 'Great road', road: 'Road', track: 'Track', path: 'Path', bridge: 'Bridge', ford: 'Ford', ferry: 'Ferry', pass: 'Pass' };
const WAYSAY = { great: 'A great road', road: 'A made road', track: 'A rough track', path: 'A footpath', bridge: 'A road over a bridge', ford: 'A ford through the river', ferry: 'A ferry over the water', pass: 'A pass over the mountains' };
const days = n => n + (n === 1 ? ' day' : ' days');
// the sign of every kind of site: its name, and what it means in a sentence
const SIGN = { unknown: ['An unknown site', 'Something is here. What it is you learn when you stand on it, or when you hear of it.'],
  start: ['Where you set out', 'The site where your road began.'], fight: ['A fight', 'Enemies hold this site. You fight when you arrive.'], elite: ['A hard fight', 'An enemy stronger than the common kind of this land holds this site.'],
  lord: ['A lord’s seat', 'The stronghold of the lord of this land.'], event: ['An encounter', 'Something happens here, and you choose what to do.'], door: ['A door', 'One thing waits here, and nothing else.'],
  healer: ['A healer', 'Health is restored here, at a price.'], rest: ['A place to rest', 'A roof and a fire.'], smith: ['A smith', 'Gear is made and mended here.'], trader: ['A trader', 'Wares are bought and sold here.'], trainer: ['A trainer', 'Cards are taught and bettered here.'], shrine: ['A shrine', 'A holy place by the way.'],
  village: ['A village', 'A few roofs and a well.'], town: ['A town', 'A market, an inn, and people who talk.'], city: ['A city', 'Walls, guilds, and everything for sale.'], cache: ['A cache', 'Something was left here.'],
  bridge: ['A bridge', 'The river is crossed here by a bridge.'], ford: ['A ford', 'The river is waded here.'], ferry: ['A ferry', 'A boat crosses the water here.'], pass: ['A pass', 'The way over the mountains.'] };
const signOf = s => !s.kind ? 'unknown' : s.kind === 'service' || s.kind === 'crossing' ? (SIGN[s.sub] ? s.sub : 'unknown') : s.kind === 'town' ? (SIGN[s.sub] ? s.sub : 'town') : s.kind === 'event' ? (s.sub === 'door' ? 'door' : 'event') : SIGN[s.kind] ? s.kind : 'unknown';
// six tones, and no more: an enemy, help, gain, a quiet thing, a settlement, a crossing
const TONE = { unknown: 'calm', fight: 'foe', elite: 'foe', lord: 'foe', healer: 'aid', rest: 'aid', smith: 'gain', trader: 'gain', trainer: 'gain', cache: 'gain', shrine: 'calm', event: 'calm', door: 'calm', village: 'home', town: 'home', city: 'home', bridge: 'way', ford: 'way', ferry: 'way', pass: 'way', start: 'home' };
const INK = { foe: '#e6907f', aid: '#a8d4a4', gain: '#e6c887', calm: '#cfcbdc', home: '#efe2c6', way: '#a9bfdc' };
const PIP = ['#8fa77c', '#d2a24c', '#c9584c'];

// ---- the signs of the sites: drawn in a box of 24. A string is filled; { d, line } is drawn as a line. ----
// The signs of the map that the game has a symbol for are that symbol: an array of filled paths, 16 by 16.
// >>> drawn in drafts/symbols/symbols.js, written here by drafts/symbols/to-kit.js
const SAME = {
  flag: ['M2.2 .8H4V15.2H2.2Z', 'M5 1.6H14V12.6L9.5 9 5 12.6Z'],
  fight: ['M12.89 2.48L12.73 4.3L7.33 10.74L8.74 11.93L7.78 13.08L6.13 11.69L4.85 13.23L5.15 13.48L4.25 14.55L2.49 13.08L3.39 12L3.7 12.26L4.98 10.73L3.34 9.35L4.3 8.2L5.72 9.39L11.12 2.95Z', 'M3.11 2.48L4.88 2.95L10.28 9.39L11.7 8.2L12.66 9.35L11.02 10.73L12.3 12.26L12.61 12L13.51 13.08L11.75 14.55L10.85 13.48L11.15 13.23L9.87 11.69L8.22 13.08L7.26 11.93L8.67 10.74L3.27 4.3Z'],
  elite: ['M8 1.5C4.4 1.5 2 4 2 7.3 2 9.3 2.9 10.8 4.3 11.6V14.5H6V12.9H7.2V14.5H8.8V12.9H10V14.5H11.7V11.6C13.1 10.8 14 9.3 14 7.3 14 4 11.6 1.5 8 1.5ZM5.6 5.9a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4ZM10.4 5.9a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4ZM8 9.6L7.2 11.2H8.8Z'],
  healer: ['M8 14.9L2.4 8.7C.7 6.7 1.3 2.7 4.5 2.4 6 2.3 7.4 3.2 8 4.6 8.6 3.2 10 2.3 11.5 2.4 14.7 2.7 15.3 6.7 13.6 8.7Z'],
  trader: ['M7.2 1.2H8.8V3H14V4.4H8.8V13.2H12V14.8H4V13.2H7.2V4.4H2V3H7.2Z', 'M3 5.2L5.6 9.4A2.8 2.4 0 0 1 .4 9.4Z', 'M13 5.2L15.6 9.4A2.8 2.4 0 0 1 10.4 9.4Z'],
  cache: ['M1.6 6.4C1.6 3.6 3.4 2.4 5.4 2.4H10.6C12.6 2.4 14.4 3.6 14.4 6.4Z', 'M1.6 7.6H6.4V9.8H9.6V7.6H14.4V14H1.6Z'],
  tick: ['M1.4 8.6L3.2 6.6 6.4 9.8 12.8 2.6 14.8 4.4 6.4 13.6Z'],
  days: ['M3 1.5H13V3H3ZM3 13H13V14.5H3Z', 'M4.2 4H11.8L8.9 8 11.8 12H4.2L7.1 8Z'] };
// <<<
// The others are the map's own, 24 by 24.
const GLYPH = { ...SAME, start: 'M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z',
  lord: 'M3 7.5l4.6 4.2L12 4.5l4.4 7.2L21 7.5 19.3 17H4.7zM4.7 18.6h14.6v2H4.7z',
  event: { d: 'M12 21v-8M12 13L6.5 6.5M12 13l5.5-6.5M6.3 10.7l.2-4.2 4.2.4M17.7 10.7l-.2-4.2-4.2.4', line: 2 },
  door: 'M5 21V10a7 7 0 0 1 14 0v11zM8.2 21h7.6V10.2a3.8 3.8 0 0 0-7.6 0z',
  rest: 'M12 3.5L21.5 20H14l-2-5.5-2 5.5H2.5z',
  smith: 'M2.5 7.5h18v2.6c-2.6.2-4.4 1.2-5.3 3h-.2v2.4h2.5v3H6.5v-3H9v-2.4C8 11.4 5.6 10 2.5 9.6z',
  trainer: { d: 'M12 3.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM12 7.8a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4zM8.5 15.8L6 21M15.5 15.8L18 21', line: 1.8 },
  shrine: 'M10.8 2.5h2.4V7h4v2.4h-4V17h3.3v2H19v2.5H5V19h2.5v-2h3.3V9.4h-4V7h4z',
  village: 'M3.5 12L12 5l8.5 7h-2.3v7.5h-4.4V15h-3.6v4.5H5.8V12z', town: 'M4 20v-9l5-4 5 4v9zM15 20v-6l2.5-2.5L20 14v6z',
  city: 'M5 21V9H4V4h3.2v2H10V4h4v2h2.8V4H20v5h-1v12h-4.5v-5a2.5 2.5 0 0 0-5 0v5z',
  bridge: 'M2 8.5h20v2.4h-1.6V17h-2.3a3.05 3.05 0 0 0-6.1 0 3.05 3.05 0 0 0-6.1 0H3.6v-6.1H2z',
  ford: { d: 'M3 9.5c1.5-1.5 3-1.5 4.5 0s3 1.5 4.5 0 3-1.5 4.5 0 3 1.5 4.5 0M3 15c1.5-1.5 3-1.5 4.5 0s3 1.5 4.5 0 3-1.5 4.5 0 3 1.5 4.5 0', line: 2 },
  ferry: 'M2.5 14.5h19l-3.5 5H6zM11 3.5h1.4V13H11zM13.4 4.5l5.6 8h-5.6z', pass: 'M2 19.5L8.5 7l3.5 6.2L15 8.5l7 11h-7.5L12 15.3 9.5 19.5z' };
// In the game the signs of the kinds are the kit's (Kit.kinds: one table for the map and for every list). The shapes above stay for a page without the kit.
if (root.Kit && root.Kit.kinds) for (const k in root.Kit.kinds) { const g = root.Kit.kinds[k][0]; if (GLYPH[k] && (typeof g !== 'string' || !root.Kit.icons[g])) GLYPH[k] = g; }
const svgGlyph = (key, cls) => { const g = GLYPH[key]; if (!g) return `<span class="mv-g q ${cls || ''}">?</span>`; if (Array.isArray(g)) return `<svg class="mv-g ${cls || ''}" viewBox="0 0 16 16">${g.map(d => `<path fill-rule="evenodd" d="${d}"/>`).join('')}</svg>`; return typeof g === 'string' ? `<svg class="mv-g ${cls || ''}" viewBox="0 0 24 24"><path fill-rule="evenodd" d="${g}"/></svg>` : `<svg class="mv-g line ${cls || ''}" viewBox="0 0 24 24" style="stroke-width:${g.line}"><path d="${g.d}"/></svg>`; };

// ---- the colours of the ground: dark washes, so that what the player can act on is the brightest thing on the map ----
const WASH = { sea: [17, 23, 31], ice: [58, 70, 83], peaks: [54, 53, 53], plain: [50, 56, 41], farmland: [64, 59, 39], forest: [29, 42, 32], marsh: [34, 47, 45], heath: [59, 51, 50], hills: [61, 54, 40], highland: [62, 58, 52], waste: [70, 57, 41], snow: [80, 87, 97] };
const TINT = [[168, 80, 74], [79, 120, 168], [92, 143, 90], [184, 149, 72], [125, 95, 168], [74, 147, 144], [184, 112, 63], [168, 95, 134]];

// ---- lines ----
function chaikin(p, closed, times) { for (let t = 0; t < times; t++) { const n = p.length / 2, q = []; if (n < 3) return p; if (!closed) q.push(p[0], p[1]);
    for (let i = 0; i < (closed ? n : n - 1); i++) { const j = (i + 1) % n, ax = p[i * 2], ay = p[i * 2 + 1], bx = p[j * 2], by = p[j * 2 + 1]; q.push(ax * .75 + bx * .25, ay * .75 + by * .25, ax * .25 + bx * .75, ay * .25 + by * .75); }
    if (!closed) q.push(p[n * 2 - 2], p[n * 2 - 1]); p = q; } return p; }
// the lines along which a field of numbers crosses a level (marching squares), joined into runs
function contours(F, fw, fh, lv) { const px = new Map(), nb = new Map(), link = (a, b) => { let l = nb.get(a); if (!l) nb.set(a, l = []); l.push(b); l = nb.get(b); if (!l) nb.set(b, l = []); l.push(a); };
  for (let y = 0; y < fh - 1; y++) for (let x = 0; x < fw - 1; x++) { const i = y * fw + x, a = F[i] - lv, b = F[i + 1] - lv, c = F[i + fw + 1] - lv, d = F[i + fw] - lv, k = (a > 0 ? 8 : 0) | (b > 0 ? 4 : 0) | (c > 0 ? 2 : 0) | (d > 0 ? 1 : 0); if (!k || k === 15) continue;
    const T = i * 2, L = i * 2 + 1, R = (i + 1) * 2 + 1, Bt = (i + fw) * 2;
    if ((a > 0) !== (b > 0) && !px.has(T)) px.set(T, [x + a / (a - b), y]); if ((b > 0) !== (c > 0) && !px.has(R)) px.set(R, [x + 1, y + b / (b - c)]);
    if ((d > 0) !== (c > 0) && !px.has(Bt)) px.set(Bt, [x + d / (d - c), y + 1]); if ((a > 0) !== (d > 0) && !px.has(L)) px.set(L, [x, y + a / (a - d)]);
    switch (k) { case 1: case 14: link(L, Bt); break; case 2: case 13: link(Bt, R); break; case 3: case 12: link(L, R); break; case 4: case 11: link(T, R); break; case 6: case 9: link(T, Bt); break; case 7: case 8: link(L, T); break; case 5: link(L, T); link(Bt, R); break; case 10: link(L, Bt); link(T, R); break; } }
  const used = new Set(), out = [], walk = start => { const pts = []; let prev = -1, cur = start; for (;;) { used.add(cur); const p = px.get(cur); pts.push(p[0], p[1]); const l = nb.get(cur); let nx = -1; for (const c2 of l) if (c2 !== prev && !used.has(c2)) { nx = c2; break; }
      if (nx < 0) return { pts, closed: l.length === 2 && l.indexOf(start) >= 0 && pts.length > 4 }; prev = cur; cur = nx; } };
  for (const [k, l] of nb) if (l.length === 1 && !used.has(k)) out.push(walk(k)); for (const k of nb.keys()) if (!used.has(k)) out.push(walk(k)); return out; }
// how far every dot of a picture lies from the nearest dot that holds 0, in dots: two sweeps, good to a few parts in a hundred.
// D is a picture w dots wide; only the frame [x0, y0, x1, y1) of it is read and written.
function chamfer(D, w, f) { const a = 1, b = 1.4142, x0 = f[0], y0 = f[1], x1 = f[2], y1 = f[3]; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = y * w + x; let v = D[i]; if (!v) continue; if (x > x0) v = Math.min(v, D[i - 1] + a); if (y > y0) { v = Math.min(v, D[i - w] + a); if (x > x0) v = Math.min(v, D[i - w - 1] + b); if (x < x1 - 1) v = Math.min(v, D[i - w + 1] + b); } D[i] = v; }
  for (let y = y1 - 1; y >= y0; y--) for (let x = x1 - 1; x >= x0; x--) { const i = y * w + x; let v = D[i]; if (!v) continue; if (x < x1 - 1) v = Math.min(v, D[i + 1] + a); if (y < y1 - 1) { v = Math.min(v, D[i + w] + a); if (x < x1 - 1) v = Math.min(v, D[i + w + 1] + b); if (x > x0) v = Math.min(v, D[i + w - 1] + b); } D[i] = v; } return D; }
const lengths = p => { const L = new Float32Array(p.length / 2); for (let i = 1; i < L.length; i++) L[i] = L[i - 1] + Math.hypot(p[i * 2] - p[i * 2 - 2], p[i * 2 + 1] - p[i * 2 - 1]); return L; };
function along(p, L, d, out) { const n = L.length; if (d <= 0) { out[0] = p[0]; out[1] = p[1]; out[2] = Math.atan2(p[3] - p[1], p[2] - p[0]); return out; } let i = 1; while (i < n - 1 && L[i] < d) i++; const t = clamp((d - L[i - 1]) / (L[i] - L[i - 1] || 1), 0, 1), ax = p[i * 2 - 2], ay = p[i * 2 - 1], bx = p[i * 2], by = p[i * 2 + 1];
  out[0] = ax + (bx - ax) * t; out[1] = ay + (by - ay) * t; out[2] = Math.atan2(by - ay, bx - ax); return out; }

// ============ the ground, made ready once for a world ============
// Everything here follows from W alone. It is kept with W, so that mounting the map a second time costs nothing.
const READY = new WeakMap();
function prepare(W, cfg) { let P = READY.get(W); if (P) return P; const t0 = performance.now(), parts = {}; let tl = t0; const lap = k => { const t = performance.now(); parts[k] = Math.round(t - tl); tl = t; };
  const w = W.w, h = W.h, n = w * h, C = W.cells, B = {}; cfg.biomes.forEach((b, i) => B[b] = i); const seed = (W.seed | 0) || 1, SEA = cfg.sea, name = i => cfg.biomes[i] || 'plain';
  const open = i => C.biome[i] === B.sea, wat = i => C.biome[i] === B.sea || C.biome[i] === B.ice;
  // how far apart sites stand, in cells: every fineness below is measured against it, so that a coarse grid and a fine one give the same map
  const el = W.edges.map(e => Math.hypot(W.sites[e.a].x - W.sites[e.b].x, W.sites[e.a].y - W.sites[e.b].y)).sort((a, b) => a - b), stride = W.roads && W.step ? W.step : el.length ? el[el.length >> 1] : 2.4   /* with roads the sites stand unevenly, and the step of the land is the measure */, U = stride / 2.4, Us = clamp(U, 1, 1.6);
  // what counts as high for a peak, as wet for a forest, as cold for a tree: measured in this world, not assumed
  const stat = { pLo: 0, pHi: 1, oldWet: 2, cold: .38 }; { let lo = 2, hi = -1; const fw = [], st = []; for (let i = 0; i < n; i++) { const b = C.biome[i]; if (b === B.peaks) { if (C.elev[i] < lo) lo = C.elev[i]; if (C.elev[i] > hi) hi = C.elev[i]; } else if (b === B.forest) fw.push(C.wet[i]); else if (b === B.snow) st.push(C.temp[i]); }
    fw.sort(); st.sort(); if (hi > lo) { stat.pLo = lo; stat.pHi = hi; } if (fw.length) stat.oldWet = fw[Math.floor(fw.length * .68)]; if (st.length) stat.cold = st[Math.floor(st.length * .8)] + .16; }
  // two fields at the cells: solid ground (above 0) against water and ice, and everything that is not open sea (above 0) against the sea
  const mA = new Float32Array(n), mB = new Float32Array(n); for (let i = 0; i < n; i++) { const m = SEA == null ? 1 : clamp(Math.max(Math.abs(C.elev[i] - SEA), .012) / .07, 0, 1); mA[i] = wat(i) ? -m : m; mB[i] = open(i) ? -m : m; }
  const cell = arr => (x, y) => { const gx = clamp(x - .5, 0, w - 1.001), gy = clamp(y - .5, 0, h - 1.001), i = gx | 0, j = gy | 0, tx = gx - i, ty = gy - j, k = j * w + i; return (arr[k] * (1 - tx) + arr[k + 1] * tx) * (1 - ty) + (arr[k + w] * (1 - tx) + arr[k + w + 1] * tx) * ty; };
  const cA = cell(mA), cB = cell(mB), elevAt = cell(C.elev), cellOf0 = (x, y) => clamp(Math.floor(y), 0, h - 1) * w + clamp(Math.floor(x), 0, w - 1);
  // the same fields, fine, with the coast made ragged
  const SM = clamp(Math.round(6 / U), 2, 6), PAD = 2, fw = w * SM + 1 + PAD * 2, fh = h * SM + 1 + PAD * 2, FA = new Float32Array(fw * fh).fill(-1), FB = new Float32Array(fw * fh).fill(-1);
  // only near a shore does the raggedness matter: elsewhere the field is taken as it lies, which is most of the work saved
  const shore = new Uint8Array(n); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (x + 1 < w && (wat(i) !== wat(i + 1) || open(i) !== open(i + 1))) shore[i] = shore[i + 1] = 1; if (y + 1 < h && (wat(i) !== wat(i + w) || open(i) !== open(i + w))) shore[i] = shore[i + w] = 1; }
  for (let pass = 0; pass < 2; pass++) { const o = shore.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (o[i]) continue; if ((x && o[i - 1]) || (x + 1 < w && o[i + 1]) || (y && o[i - w]) || (y + 1 < h && o[i + w]) || (x && y && o[i - w - 1]) || (x + 1 < w && y && o[i - w + 1]) || (x && y + 1 < h && o[i + w - 1]) || (x + 1 < w && y + 1 < h && o[i + w + 1])) shore[i] = 1; } }
  for (let j = PAD; j < fh - PAD; j++) for (let i = PAD; i < fw - PAD; i++) { const x = (i - PAD) / SM, y = (j - PAD) / SM; if (!shore[cellOf0(x, y)]) { FA[j * fw + i] = cA(x, y); FB[j * fw + i] = cB(x, y); continue; }
      const X = x + ((vn(seed + 11, x * 1.25 / Us, y * 1.25 / Us) - .5) * .42 + (vn(seed + 12, x * 3.6 / Us, y * 3.6 / Us) - .5) * .16) * Us, Y = y + ((vn(seed + 13, x * 1.25 / Us, y * 1.25 / Us) - .5) * .42 + (vn(seed + 14, x * 3.6 / Us, y * 3.6 / Us) - .5) * .16) * Us;
      if (i === PAD || j === PAD || i === fw - PAD - 1 || j === fh - PAD - 1) { const k = clamp(Math.floor(y), 0, h - 1) * w + clamp(Math.floor(x), 0, w - 1); FA[j * fw + i] = wat(k) ? -1 : cA(X, Y); FB[j * fw + i] = open(k) ? -1 : cB(X, Y); } else { FA[j * fw + i] = cA(X, Y); FB[j * fw + i] = cB(X, Y); } }
  // no site and no way may stand in the water because the coast was made ragged
  const bump = (F, x, y, r, top) => { const x0 = Math.max(0, Math.floor((x - r) * SM) + PAD), x1 = Math.min(fw - 1, Math.ceil((x + r) * SM) + PAD), y0 = Math.max(0, Math.floor((y - r) * SM) + PAD), y1 = Math.min(fh - 1, Math.ceil((y + r) * SM) + PAD);
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const d = Math.hypot((i - PAD) / SM - x, (j - PAD) / SM - y) / r; if (d < 1) { const v = top * (1 - d * d); if (v > F[j * fw + i]) F[j * fw + i] = v; } } };
  const cellOf = (x, y) => clamp(Math.floor(y), 0, h - 1) * w + clamp(Math.floor(x), 0, w - 1), dry = (x, y, r) => { const k = cellOf(x, y); if (!wat(k)) bump(FA, x, y, r, .5); if (!open(k)) bump(FB, x, y, r, .5); };
  for (const s of W.sites) dry(s.x, s.y, .42 * U); for (const e of W.edges) if (e.kind !== 'ferry') for (const p of e.pts) dry(p[0], p[1], .22 * U);
  const fine = F => (x, y) => { const gx = clamp(x * SM + PAD, 0, fw - 1.001), gy = clamp(y * SM + PAD, 0, fh - 1.001), i = gx | 0, j = gy | 0, tx = gx - i, ty = gy - j, k = j * fw + i; return (F[k] * (1 - tx) + F[k + 1] * tx) * (1 - ty) + (F[k + fw] * (1 - tx) + F[k + fw + 1] * tx) * ty; };
  const toPath = (list, times) => { const path = new Path2D(); for (const c of list) { if (c.pts.length < 6) continue; const p = chaikin(c.pts, c.closed, times); path.moveTo((p[0] - PAD) / SM, (p[1] - PAD) / SM); for (let k = 2; k < p.length; k += 2) path.lineTo((p[k] - PAD) / SM, (p[k + 1] - PAD) / SM); if (c.closed) path.closePath(); } return path; };
  const landPath = toPath(contours(FA, fw, fh, 0), 1), shelfPath = toPath(contours(FB, fw, fh, 0), 1);
  lap('coast');
  // how far out to sea, in cells: for the depth lines, the wave lines, and the colour of the water
  const D = new Float32Array(fw * fh), a1 = 1 / SM, a2 = Math.SQRT2 / SM; for (let i = 0; i < D.length; i++) D[i] = FB[i] > 0 ? 0 : 99;
  for (let j = 1; j < fh; j++) for (let i = 1; i < fw - 1; i++) { const k = j * fw + i; if (D[k]) D[k] = Math.min(D[k], D[k - 1] + a1, D[k - fw] + a1, D[k - fw - 1] + a2, D[k - fw + 1] + a2); }
  for (let j = fh - 2; j >= 0; j--) for (let i = fw - 2; i > 0; i--) { const k = j * fw + i; if (D[k]) D[k] = Math.min(D[k], D[k + 1] + a1, D[k + fw] + a1, D[k + fw + 1] + a2, D[k + fw - 1] + a2); }
  const D2 = new Float32Array(D); for (let pass = 0; pass < 2; pass++) { for (let j = 1; j < fh - 1; j++) for (let i = 1; i < fw - 1; i++) { const k = j * fw + i; D2[k] = (D[k - 1] + D[k + 1] + D[k - fw] + D[k + fw] + D[k] * 2) / 6; } D.set(D2); }
  const depth = [.3, .7, 1.25].map(lv => toPath(contours(D, fw, fh, lv * U), 2)), distAt = fine(D), landAt = fine(FA), shelfAt = fine(FB);

  lap('sea');
  // the kinds of ground flow into each other along a wandering line: the same wander for the washes and for the drawn signs
  const tmp = [0, 0], WA = .8 * U * clamp(.6 + .4 * U, 1, 1.5), WL = WA * 1.5, WB = WL * 2.4;   // lands cut in blocks get a wider wander, so that no border runs ruler-straight
  const swell = (x, y, fine) => { const a = x / WL, b = y / WL, c = x / WB, d = y / WB; let dx = (vn(seed + 21, a, b) - .5) * WA * .6 + (vn(seed + 25, c, d) - .5) * WA * .9, dy = (vn(seed + 23, a, b) - .5) * WA * .6 + (vn(seed + 26, c, d) - .5) * WA * .9;
    if (fine) { const e = x * 2.7 / Us, f = y * 2.7 / Us; dx += (vn(seed + 22, e, f) - .5) * .28 * Us; dy += (vn(seed + 24, e, f) - .5) * .28 * Us; } tmp[0] = dx; tmp[1] = dy; return tmp; };
  const wander = (x, y) => { swell(x, y, true); tmp[0] += x; tmp[1] += y; return tmp; };
  // where a point of the cells is seen on the map: the wander turned round (a border between cells is drawn where the washes meet)
  const seenAt = (x, y) => { let ux = x, uy = y; for (let it = 0; it < 3; it++) { swell(ux, uy, false); ux = x - tmp[0]; uy = y - tmp[1]; } return [ux, uy]; };
  const biomeAt = (x, y) => { const p = wander(x, y); return C.biome[cellOf(p[0], p[1])]; };
  // realms: how near each cell of a realm lies to its border, for the band of colour along the inside of it
  const band = new Float32Array(n), N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]]; { let front = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (C.realm[i] < 0 || wat(i)) continue; for (const [dx, dy] of N4) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const j = Y * w + X; if (!wat(j) && C.realm[j] !== C.realm[i]) { band[i] = 1; front.push(i); break; } } }
    const deep = 3.4 * U; for (let d = 1; d < deep && front.length; d++) { const next = []; for (const i of front) { const x = i % w, y = (i / w) | 0; for (const [dx, dy] of N4) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const j = Y * w + X; if (!band[j] && C.realm[j] === C.realm[i] && !wat(j)) { band[j] = 1 - d / deep; next.push(j); } } } front = next; } }
  const col = new Float32Array(n * 3), tint = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const c = WASH[name(C.biome[i])] || WASH.plain, wetv = C.wet[i], cold = 1 - C.temp[i], v = (1.07 - .16 * wetv) * (1 + (hf(seed + 31, i, 0) - .5) * .05);
    col[i * 3] = c[0] * v - 3 * cold; col[i * 3 + 1] = c[1] * v; col[i * 3 + 2] = c[2] * v + 4 * cold; const r = C.realm[i] >= 0 && W.realms[C.realm[i]] ? TINT[W.realms[C.realm[i]].tint & 7] : null; if (r) { tint[i * 3] = r[0]; tint[i * 3 + 1] = r[1]; tint[i * 3 + 2] = r[2]; } }
  const bandAt = cell(band);
  lap('realms');
  // the washes: one picture of the land and the ice, one of the water, three dots to a cell; they are laid under the drawn lines, enlarged and soft
  const SC = clamp(Math.round(3.4 / U), 1, 3), ww = w * SC, wh = h * SC, landWash = sheet(ww, wh), seaWash = sheet(ww, wh), darkWash = sheet(ww, wh), li = new ImageData(ww, wh), si = new ImageData(ww, wh), di = new ImageData(ww, wh), tr = .42 * Us, TAP = [[0, 0, 2], [tr, 0, 1], [-tr, 0, 1], [0, tr, 1], [0, -tr, 1]], t2 = .8, TAP2 = [[0, 0, 2], [t2, 0, 1], [-t2, 0, 1], [0, t2, 1], [0, -t2, 1], [t2, t2, .7], [-t2, t2, .7], [t2, -t2, .7], [-t2, -t2, .7]];
  const not = (k, own) => open(k) || (own ? wat(k) : !wat(k)), ICE = WASH.ice;
  for (let py = 0; py < wh; py++) for (let px = 0; px < ww; px++) { const x = (px + .5) / SC, y = (py + .5) / SC, q = (py * ww + px) * 4, d = distAt(x, y), t = step(0, 2.6 * U, d), mot = .92 + .16 * vn(seed + 43, x * .4 / U, y * .4 / U); si.data[q] = mix(30, 15, t) * mot; si.data[q + 1] = mix(42, 21, t) * mot; si.data[q + 2] = mix(54, 29, t) * mot; si.data[q + 3] = 255;
      if (d > 2.5) { li.data[q] = ICE[0]; li.data[q + 1] = ICE[1]; li.data[q + 2] = ICE[2]; li.data[q + 3] = 255; di.data[q] = 20.4; di.data[q + 1] = 22.7; di.data[q + 2] = 27.2; di.data[q + 3] = 255; continue; }   // far out at sea: nothing of the land shows
      const p = wander(x, y), X = p[0], Y = p[1]; let r = 0, g = 0, b = 0, sum = 0; const own = landAt(x, y) > 0;
      for (const [dx, dy, wt] of TAP) { const k = cellOf(X + dx, Y + dy); if (not(k, own)) continue; r += col[k * 3] * wt; g += col[k * 3 + 1] * wt; b += col[k * 3 + 2] * wt; sum += wt; }
      if (!sum) for (let ring = 1; ring < 5 && !sum; ring++) for (let a = 0; a < 8; a++) { const k = cellOf(x + Math.cos(a * .785) * ring * .8 * Us, y + Math.sin(a * .785) * ring * .8 * Us); if (!not(k, own)) { r += col[k * 3]; g += col[k * 3 + 1]; b += col[k * 3 + 2]; sum++; } }
      if (sum) { r /= sum; g /= sum; b /= sum; } else if (own) { r = 40; g = 46; b = 40; } else { r = WASH.ice[0]; g = WASH.ice[1]; b = WASH.ice[2]; }
      // light from the north-west on the rise and fall of the ground, and a mottle so that no wash lies flat
      const k0 = cellOf(x, y), rug = clamp(((C.elev[k0] - (SEA == null ? .35 : SEA)) * 3.2), .12, 1), o2 = .32 * U, e1 = elevAt(x + o2, y + o2) + (vn(seed + 41, (x + o2) * 1.9 / U, (y + o2) * 1.9 / U) - .5) * .07 * rug, e0 = elevAt(x - o2, y - o2) + (vn(seed + 41, (x - o2) * 1.9 / U, (y - o2) * 1.9 / U) - .5) * .07 * rug;
      const sh = clamp(1 + (e1 - e0) * 6.5, .7, 1.34) * (.94 + .12 * vn(seed + 42, x * .55 / U, y * .55 / U)); let tr2 = 0, tg2 = 0, tb2 = 0, tw = 0, ts = 1; if (bandAt(X, Y) > 0) { ts = 0; for (const [dx, dy, wt] of TAP2) { const k = cellOf(X + dx, Y + dy), bw2 = wat(k) ? 0 : band[k] * wt; tr2 += tint[k * 3] * bw2; tg2 += tint[k * 3 + 1] * bw2; tb2 += tint[k * 3 + 2] * bw2; tw += bw2; ts += wt; } }
      const bd = tw / ts, tb = bd * bd * .2 + bd * .03; if (tw) { tr2 /= tw; tg2 /= tw; tb2 /= tw; }
      li.data[q] = mix(r * sh, tr2, tb); li.data[q + 1] = mix(g * sh, tg2, tb); li.data[q + 2] = mix(b * sh, tb2, tb); li.data[q + 3] = 255; const dk = 15.5 + 15 * clamp((sh - .72) / .56, 0, 1); di.data[q] = dk * .9; di.data[q + 1] = dk; di.data[q + 2] = dk * 1.2; di.data[q + 3] = 255; }
  landWash.getContext('2d').putImageData(li, 0, 0); seaWash.getContext('2d').putImageData(si, 0, 0); if (U > 1.4 && SC > 1) { const t = sheet(w, h), tg = t.getContext('2d'), lg = landWash.getContext('2d'); tg.imageSmoothingQuality = lg.imageSmoothingQuality = 'high'; tg.drawImage(landWash, 0, 0, w, h); lg.globalAlpha = .7; lg.drawImage(t, 0, 0, ww, wh); lg.globalAlpha = 1; } { const t = sheet(Math.ceil(ww / 3), Math.ceil(wh / 3)), tg = t.getContext('2d'), dg = darkWash.getContext('2d'); dg.putImageData(di, 0, 0); tg.imageSmoothingQuality = dg.imageSmoothingQuality = 'high'; tg.drawImage(darkWash, 0, 0, t.width, t.height); dg.drawImage(t, 0, 0, ww, wh); }

  lap('washes');
  // rivers and lakes, smoothed; and a coarse picture of where they lie, so that no tree is drawn in a river
  const flat = pts => { const f = []; for (const p of pts) f.push(p[0], p[1]); return f; }, box = p => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i < p.length; i += 2) { if (p[i] < x0) x0 = p[i]; if (p[i] > x1) x1 = p[i]; if (p[i + 1] < y0) y0 = p[i + 1]; if (p[i + 1] > y1) y1 = p[i + 1]; } return [x0, y0, x1, y1]; };
  const rivers = (W.rivers || []).filter(r => r.pts && r.pts.length > 1).map(r => { const p = chaikin(flat(r.pts), false, 2); return { p, L: lengths(p), box: box(p), width: clamp(r.width | 0, 1, 3), name: r.name }; });
  const round = f => { const n0 = f.length / 2, seg = []; let tot = 0; for (let i = 0; i < n0; i++) { const j = (i + 1) % n0, d = Math.hypot(f[j * 2] - f[i * 2], f[j * 2 + 1] - f[i * 2 + 1]); seg.push(d); tot += d; } const n = Math.max(8, Math.round(tot / (.5 * U))); let q = []; { let i = 0, acc = 0; for (let k = 0; k < n; k++) { const d = tot * k / n; while (i < n0 - 1 && acc + seg[i] < d) { acc += seg[i]; i++; } const j = (i + 1) % n0, t = seg[i] ? (d - acc) / seg[i] : 0; q.push(f[i * 2] + (f[j * 2] - f[i * 2]) * t, f[i * 2 + 1] + (f[j * 2 + 1] - f[i * 2 + 1]) * t); } }
    for (let it = 0; it < 5; it++) { const o2 = q.slice(); for (let k = 0; k < n; k++) { const a = (k + n - 1) % n, b = (k + 1) % n; q[k * 2] = (o2[a * 2] + 2 * o2[k * 2] + o2[b * 2]) / 4; q[k * 2 + 1] = (o2[a * 2 + 1] + 2 * o2[k * 2 + 1] + o2[b * 2 + 1]) / 4; } } return q; };
  const inside = (f, x, y) => { let c = false; for (let i = 0, n = f.length / 2, j = n - 1; i < n; j = i++) { const xi = f[i * 2], yi = f[i * 2 + 1], xj = f[j * 2], yj = f[j * 2 + 1]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  // a lake that lies in the cells as water takes its shape from the shore drawn round it (lakeWet covers it and a little more, to be cut by the shore); one that is only an outline is drawn as given
  const lakes = (W.lakes || []).filter(l => l.pts && l.pts.length > 2).map(l => { const raw = flat(l.pts), b0 = box(raw); let wet = 0, dryc = 0; for (let y = Math.floor(b0[1]); y <= b0[3]; y++) for (let x = Math.floor(b0[0]); x <= b0[2]; x++) if (inside(raw, x + .5, y + .5)) { if (wat(cellOf(x, y))) wet++; else dryc++; }
    const sunk = wet > dryc; let p = chaikin(sunk ? raw : round(raw), true, sunk ? 1 : 2); const b = box(p), cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2; if (sunk) { p = p.slice(); for (let i = 0; i < p.length; i += 2) { const dx = p[i] - cx, dy = p[i + 1] - cy, d = Math.hypot(dx, dy) || 1; p[i] += dx / d * 1.1; p[i + 1] += dy / d * 1.1; } }
    return { p, box: b, name: l.name, x: cx, y: cy, sunk }; });
  const lakePath = new Path2D(), lakeWet = new Path2D(); for (const l of lakes) { const lp = l.sunk ? lakeWet : lakePath; lp.moveTo(l.p[0], l.p[1]); for (let i = 2; i < l.p.length; i += 2) lp.lineTo(l.p[i], l.p[i + 1]); lp.closePath(); }
  const anySunk = lakes.some(l => l.sunk);
  const WR = clamp(Math.round(4 / U), 2, 4), wc = sheet(w * WR, h * WR), wg = wc.getContext('2d'); wg.scale(WR, WR); wg.lineCap = wg.lineJoin = 'round'; wg.strokeStyle = wg.fillStyle = '#fff';
  for (const r of rivers) { wg.lineWidth = [.3, .42, .6][r.width - 1] * U; wg.beginPath(); wg.moveTo(r.p[0], r.p[1]); for (let i = 2; i < r.p.length; i += 2) wg.lineTo(r.p[i], r.p[i + 1]); wg.stroke(); } wg.lineWidth = .3 * U; wg.fill(lakePath); wg.stroke(lakePath);
  const wetData = wg.getImageData(0, 0, w * WR, h * WR).data, wetAt = (x, y) => wetData[(clamp((y * WR) | 0, 0, h * WR - 1) * w * WR + clamp((x * WR) | 0, 0, w * WR - 1)) * 4 + 3];
  // one name for each river, written along its longest reach
  const named = new Map(); for (const r of rivers) if (r.name && r.width >= 2) { const b = named.get(r.name), len = r.L[r.L.length - 1]; if (len > 3.5 * U && (!b || len > b.L[b.L.length - 1])) named.set(r.name, r); }

  lap('water');
  // borders: the edges between cells of different realms (and of different lands), joined into runs and rounded
  const borders = (arr, same, coast) => { const segs = new Map(), add = (a, b) => { (segs.get(a) || segs.set(a, []).get(a)).push(b); (segs.get(b) || segs.set(b, []).get(b)).push(a); }, V = w + 1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (wat(i) && !coast) continue; if (x + 1 < w && (coast || !wat(i + 1)) && arr[i] !== arr[i + 1] && (!same || same(i, i + 1))) add(y * V + x + 1, (y + 1) * V + x + 1); if (y + 1 < h && (coast || !wat(i + w)) && arr[i] !== arr[i + w] && (!same || same(i, i + w))) add((y + 1) * V + x, (y + 1) * V + x + 1); }
    const used = new Set(), path = new Path2D(), ek = (a, b) => a < b ? a * 4e6 + b : b * 4e6 + a, run = (a, b) => { const p = [a % V, (a / V) | 0]; let prev = a, cur = b; used.add(ek(a, b)); for (;;) { p.push(cur % V, (cur / V) | 0); const l = segs.get(cur); if (l.length !== 2) break; const nx = l[0] === prev ? l[1] : l[0]; if (used.has(ek(cur, nx))) break; used.add(ek(cur, nx)); prev = cur; cur = nx; }
        // a staircase becomes a line through the middles of its steps
        const m = [p[0], p[1]]; for (let i = 0; i + 3 < p.length; i += 2) m.push((p[i] + p[i + 2]) / 2, (p[i + 1] + p[i + 3]) / 2); m.push(p[p.length - 2], p[p.length - 1]); const closed = p[0] === p[p.length - 2] && p[1] === p[p.length - 1], s = chaikin(closed ? m.slice(2, -2) : m, closed, 2);
        for (let i = 0; i < s.length; i += 2) { const q = seenAt(s[i], s[i + 1]); s[i] = q[0]; s[i + 1] = q[1]; }
        path.moveTo(s[0], s[1]); for (let i = 2; i < s.length; i += 2) path.lineTo(s[i], s[i + 1]); if (closed) path.closePath(); };
    for (const [a, l] of segs) if (l.length !== 2) for (const b of l) if (!used.has(ek(a, b))) run(a, b); for (const [a, l] of segs) for (const b of l) if (!used.has(ek(a, b))) run(a, b); return path; };
  const realmPath = borders(C.realm), landBorder = borders(C.land, (i, j) => C.realm[i] === C.realm[j]), lines = new Map();
  // the whole outline of one land, its coast included: worked out when it is first asked for
  const outline = id => { let p = lines.get(id); if (!p) { const m = new Uint8Array(w * h); for (let i = 0; i < m.length; i++) if (C.land[i] === id && !wat(i)) m[i] = 1; lines.set(id, p = borders(m, null, true)); } return p; };
  // the whole outline of one realm, for realm mode; and the realm a point lies in
  const realmShape = id => { let p = lines.get('r' + id); if (!p) { const m = new Uint8Array(w * h); for (let i = 0; i < m.length; i++) if (C.realm[i] === id && !wat(i)) m[i] = 1; lines.set('r' + id, p = borders(m, null, true)); } return p; }, realmAt = (x, y) => C.realm[cellOf(x, y)];

  lap('borders');
  // the ways, smoothed, and where the mark of a bridge, a ford or a pass stands on each
  // the ways: with the roads (ui/map-roads.js) a way is the stretches of road it runs over; without them, a line of its own
  const net = root.MapRoads ? root.MapRoads.prepare(W, { chaikin, lengths, box, along, elevAt, wetAt, dryAt: (x, y) => !wat(cellOf(x, y)), landOf: (x, y) => C.land[cellOf(x, y)], biomeName: (x, y) => name(C.biome[cellOf(x, y)]) }) : null, ways = net ? net.ways : W.edges.map(e => { const p = chaikin(flat(e.pts), false, 2), L = lengths(p), o = { p, L, len: L[L.length - 1], box: box(p), mark: null };
    if (e.kind === 'bridge' || e.kind === 'ford' || e.kind === 'pass') { let best = -1, bi = (p.length / 4) | 0; for (let i = 2; i < p.length / 2 - 2; i++) { const v = e.kind === 'pass' ? elevAt(p[i * 2], p[i * 2 + 1]) * 255 : wetAt(p[i * 2], p[i * 2 + 1]); if (v > best) { best = v; bi = i; } } o.mark = along(p, L, L[bi], [0, 0, 0]); } return o; });
  // the names of lands and realms: along the long axis of what they name
  const axis = ids => { let mx = 0, my = 0; for (const id of ids) { mx += W.sites[id].x; my += W.sites[id].y; } mx /= ids.length || 1; my /= ids.length || 1; let xx = 0, yy = 0, xy = 0; for (const id of ids) { const dx = W.sites[id].x - mx, dy = W.sites[id].y - my; xx += dx * dx; yy += dy * dy; xy += dx * dy; }
    const n2 = ids.length || 1; xx /= n2; yy /= n2; xy /= n2; let ang = .5 * Math.atan2(2 * xy, xx - yy); const big = (xx + yy) / 2 + Math.hypot((xx - yy) / 2, xy); if (Math.abs(ang) > 1.05) ang = 0; return { x: mx, y: my, ang: clamp(ang, -.42, .42), ext: Math.sqrt(big) * 2 }; };
  const landNames = W.lands.map(L => { const a = axis(L.sites); return { id: L.id, text: String(L.name || '').toUpperCase(), x: L.x != null ? L.x : a.x, y: L.y != null ? L.y : a.y, ang: a.ang, ext: a.ext, size: L.size || L.sites.length }; });
  const realmNames = W.realms.map(R => { const ids = []; for (const l of R.lands) for (const id of W.lands[l].sites) ids.push(id); const a = axis(ids); return { id: R.id, text: String(R.name || '').toUpperCase(), x: a.x, y: a.y, ang: a.ang * .6, ext: a.ext, size: ids.length }; });
    // which sites lie where: a grid of buckets for finding the site under the pointer
  const BK = Math.ceil(stride * 1.7), bw = Math.ceil(w / BK), bh = Math.ceil(h / BK), buckets = Array.from({ length: bw * bh }, () => []); for (const s of W.sites) buckets[clamp(Math.floor(s.y / BK), 0, bh - 1) * bw + clamp(Math.floor(s.x / BK), 0, bw - 1)].push(s.id);
  const FR = clamp(Math.round(4 / U), 1, 4), vnoise = new Float32Array(w * FR * h * FR); for (let j = 0; j < h * FR; j++) for (let i = 0; i < w * FR; i++) vnoise[j * w * FR + i] = vn(seed + 51, i / FR * 1.1 / U, j / FR * 1.1 / U) * .65 + vn(seed + 52, i / FR * 3.1 / U, j / FR * 3.1 / U) * .35;
  P = { W, B, name, seed, stat, landPath, shelfPath, depth, distAt, landAt, shelfAt, biomeAt, wetAt, elevAt, landWash, seaWash, darkWash, rivers, lakes, lakePath, lakeWet, anySunk, named, realmPath, landBorder, outline, realmShape, realmAt, ways, net, landNames, realmNames, stride, U, FR, buckets, BK, bw, bh, vnoise, ms: 0 };
  lap('ways and names'); P.parts = parts; P.ms = performance.now() - t0; READY.set(W, P); return P; }

// ============ the drawn signs of the ground ============
// Each is a few strokes, lit from the north-west. u is the size of a sign in dots of the tile; r1..r3 are numbers from the seeded hand.
const SIGNS = {
  tree(g, x, y, u, r1, o) { const R = u * (.37 + .13 * r1) * (o.old ? 1.16 : 1), cy = y - R; g.fillStyle = o.old ? '#162019' : '#1a261d'; g.beginPath(); g.arc(x, cy, R, 0, TAU); g.fill();
    g.strokeStyle = o.old ? 'rgba(132,158,116,.5)' : 'rgba(150,172,124,.56)'; g.lineWidth = Math.max(.7, u * .09); g.beginPath(); g.arc(x, cy, R - g.lineWidth * .3, Math.PI * .98, Math.PI * 1.86); g.stroke();
    if (o.lone) { g.strokeStyle = 'rgba(201,164,103,.5)'; g.beginPath(); g.moveTo(x, y - .1 * R); g.lineTo(x, y + R * .55); g.stroke(); } },
  fir(g, x, y, u, r1) { const H = u * (.95 + .3 * r1), Wd = H * .34; g.fillStyle = '#17231f'; g.beginPath(); g.moveTo(x, y - H); g.lineTo(x + Wd, y); g.lineTo(x - Wd, y); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(140,166,138,.55)'; g.lineWidth = Math.max(.7, u * .085); g.beginPath(); g.moveTo(x - Wd, y); g.lineTo(x, y - H); g.stroke(); g.strokeStyle = 'rgba(140,166,138,.22)'; g.beginPath(); g.moveTo(x, y - H); g.lineTo(x + Wd, y); g.stroke(); },
  peak(g, x, y, u, r1, o) { const H = u * (1.5 + 1.5 * o.high) * (.78 + .44 * r1), Wl = H * (.58 + .22 * o.r2), Wr = H * (.6 + .28 * o.r3), ax = x + (o.r2 - .5) * H * .26, ay = y - H, lw = Math.max(.8, u * .095);
    const body = () => { g.beginPath(); g.moveTo(x - Wl, y); g.quadraticCurveTo(x - Wl * .5, y - H * .36, ax, ay); g.quadraticCurveTo(x + Wr * .46, y - H * .46, x + Wr, y); g.closePath(); };
    const R = [[ax, ay], [ax + H * .1, ay + H * .34], [ax - H * .03, ay + H * .62], [ax + H * .09, y]];   // the ridge that parts the lit face from the dark one
    body(); g.fillStyle = '#16181c'; g.fill();
    g.fillStyle = o.snow ? 'rgba(150,160,174,.3)' : 'rgba(140,128,104,.2)'; g.beginPath(); g.moveTo(x - Wl, y); g.quadraticCurveTo(x - Wl * .5, y - H * .36, ax, ay); for (let k = 1; k < 4; k++) g.lineTo(R[k][0], R[k][1]); g.closePath(); g.fill();
    // the dark face is hatched, stroke under stroke, as an engraver lays a shadow
    g.save(); body(); g.clip(); g.strokeStyle = o.snow ? 'rgba(160,172,188,.2)' : 'rgba(201,164,103,.2)'; g.lineWidth = lw * .7; g.beginPath(); const dx = (x + Wr - ax) / H, n = Math.max(3, Math.round(H / (u * .34)));
    for (let k = 1; k < n; k++) { const t = k / n, i = Math.min(2, Math.floor(t * 3)), f = t * 3 - i, sx = R[i][0] + (R[i + 1][0] - R[i][0]) * f, sy = R[i][1] + (R[i + 1][1] - R[i][1]) * f, len = H * (.16 + .2 * (1 - t)); g.moveTo(sx + lw, sy); g.lineTo(sx + lw + dx * len * 1.25, sy + len); } g.stroke(); g.restore();
    if (o.snow && H > u * 1.6) { g.fillStyle = 'rgba(226,232,240,.5)'; g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax - Wl * .3, ay + H * .27); g.lineTo(ax - Wl * .12, ay + H * .2); g.lineTo(ax - Wl * .06, ay + H * .3); g.lineTo(R[1][0] * .7 + ax * .3, ay + H * .22); g.closePath(); g.fill(); }
    g.lineJoin = 'round'; g.strokeStyle = 'rgba(201,164,103,.42)'; g.lineWidth = lw * .85; g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo(x + Wr * .46, y - H * .46, x + Wr, y); g.moveTo(R[0][0], R[0][1]); g.lineTo(R[1][0], R[1][1]); g.lineTo(R[2][0], R[2][1]); g.stroke();
    g.strokeStyle = o.snow ? 'rgba(222,228,236,.82)' : 'rgba(228,202,150,.82)'; g.lineWidth = lw; g.beginPath(); g.moveTo(x - Wl, y); g.quadraticCurveTo(x - Wl * .5, y - H * .36, ax, ay); g.stroke(); },
  hill(g, x, y, u, r1, o) { const a = u * (.78 + .5 * r1) * (o.big ? 1.3 : 1), b = a * (.44 + .1 * o.r2); g.fillStyle = 'rgba(12,13,14,.2)'; g.beginPath(); g.ellipse(x, y, a, b, 0, Math.PI, TAU); g.fill();
    g.strokeStyle = 'rgba(214,186,128,.52)'; g.lineWidth = Math.max(.7, u * .085); g.beginPath(); g.ellipse(x, y, a, b, 0, Math.PI * 1.04, Math.PI * 1.72); g.stroke(); g.strokeStyle = 'rgba(201,164,103,.3)'; g.beginPath(); g.ellipse(x, y, a, b, 0, Math.PI * 1.72, Math.PI * 1.97); g.stroke();
    g.strokeStyle = 'rgba(8,9,11,.4)'; g.beginPath(); for (let k = 0; k < 3; k++) { const t = 1.72 + k * .09, sx = x + Math.cos(Math.PI * t) * a * .93, sy = y + Math.sin(Math.PI * t) * b * .93; g.moveTo(sx, sy); g.lineTo(sx + a * .1, sy + b * .5); } g.stroke(); },
  crag(g, x, y, u, r1, o) { const H = u * (.7 + .4 * r1), Wd = H * .8; g.fillStyle = '#212225'; g.beginPath(); g.moveTo(x - Wd, y); g.lineTo(x - Wd * .2, y - H); g.lineTo(x + Wd * .25, y - H * .7); g.lineTo(x + Wd, y); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(214,190,140,.62)'; g.lineWidth = Math.max(.7, u * .09); g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - Wd, y); g.lineTo(x - Wd * .2, y - H); g.lineTo(x + Wd * .25, y - H * .7); g.stroke(); g.strokeStyle = 'rgba(201,164,103,.32)'; g.beginPath(); g.moveTo(x + Wd * .25, y - H * .7); g.lineTo(x + Wd, y); g.moveTo(x - Wd * .2, y - H); g.lineTo(x, y - H * .2); g.stroke(); },
  reed(g, x, y, u, r1, o) { g.lineWidth = Math.max(.7, u * .08); g.strokeStyle = 'rgba(122,156,170,.5)'; g.beginPath(); g.moveTo(x - u * .62, y); g.lineTo(x + u * .62, y); g.moveTo(x - u * .2 + o.r2 * u * .3, y + u * .24); g.lineTo(x + u * .5 + o.r2 * u * .3, y + u * .24); g.stroke();
    g.strokeStyle = 'rgba(160,172,120,.6)'; g.beginPath(); for (let k = -1; k <= 1; k++) { g.moveTo(x + k * u * .13, y - u * .04); g.lineTo(x + k * u * .26 + (r1 - .5) * u * .1, y - u * (.5 - Math.abs(k) * .1)); } g.stroke(); },
  pool(g, x, y, u, r1) { const a = u * (.5 + .4 * r1); g.fillStyle = '#1b2832'; g.beginPath(); g.ellipse(x, y, a, a * .42, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(130,165,185,.45)'; g.lineWidth = Math.max(.7, u * .07); g.stroke(); },
  tuft(g, x, y, u, r1, o) { g.strokeStyle = 'rgba(190,160,165,.5)'; g.lineWidth = Math.max(.7, u * .08); g.beginPath(); for (const k of [-1, -.35, .35, 1]) { g.moveTo(x + k * u * .08, y); g.lineTo(x + k * u * .32, y - u * (.46 - Math.abs(k) * .14) * (.8 + .4 * r1)); } g.stroke();
    if (o.r2 < .25) { g.fillStyle = 'rgba(190,160,165,.4)'; g.beginPath(); g.arc(x + u * .6, y - u * .08, Math.max(.6, u * .07), 0, TAU); g.fill(); } },
  stone(g, x, y, u, r1) { const a = u * (.2 + .14 * r1); g.fillStyle = '#26272a'; g.beginPath(); g.ellipse(x, y - a * .5, a, a * .62, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(214,190,140,.5)'; g.lineWidth = Math.max(.7, u * .08); g.beginPath(); g.ellipse(x, y - a * .5, a, a * .62, 0, Math.PI, Math.PI * 1.8); g.stroke(); },
  grass(g, x, y, u, r1) { g.strokeStyle = 'rgba(176,180,130,.4)'; g.lineWidth = Math.max(.7, u * .075); g.beginPath(); for (const dx of [-.3, .3]) { g.moveTo(x + dx * u - u * .11, y - u * .26); g.lineTo(x + dx * u, y); g.lineTo(x + dx * u + u * .11, y - u * .26); } g.stroke(); },
  dune(g, x, y, u, r1, o) { g.strokeStyle = 'rgba(226,190,130,.4)'; g.lineWidth = Math.max(.7, u * .08); g.beginPath(); g.moveTo(x - u * .8, y); g.quadraticCurveTo(x - u * .3, y - u * (.3 + .2 * r1), x + u * .1, y - u * .04); g.quadraticCurveTo(x + u * .45, y + u * .12, x + u * .85, y - u * .06); g.stroke();
    g.fillStyle = 'rgba(226,190,130,.34)'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(x - u * .5 + k * u * .42 + o.r2 * u * .2, y + u * (.2 + .12 * ((k * 7 + 3) % 3)), Math.max(.5, u * .05), 0, TAU); g.fill(); } },
  crack(g, x, y, u, r1, o) { g.strokeStyle = 'rgba(214,176,128,.36)'; g.lineWidth = Math.max(.7, u * .075); g.lineJoin = 'miter'; g.beginPath(); g.moveTo(x - u * .6, y - u * .1 * o.r2); g.lineTo(x - u * .15, y + u * .12); g.lineTo(x + u * .1, y - u * .16 * r1); g.lineTo(x + u * .6, y + u * .06); g.moveTo(x - u * .15, y + u * .12); g.lineTo(x - u * .05, y + u * .42); g.stroke(); },
  drift(g, x, y, u, r1, o) { g.strokeStyle = 'rgba(226,234,244,.36)'; g.lineWidth = Math.max(.7, u * .085); g.beginPath(); g.ellipse(x, y, u * (.7 + .5 * r1), u * .2, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); g.strokeStyle = 'rgba(20,26,34,.3)'; g.beginPath(); g.ellipse(x + u * .1, y + u * .14, u * (.5 + .4 * r1), u * .14, 0, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); },
  wave(g, x, y, u, r1, o) { g.strokeStyle = `rgba(132,164,190,${(.34 * o.a).toFixed(3)})`; g.lineWidth = Math.max(.7, u * .075); const a = u * (.4 + .4 * r1); g.beginPath(); g.moveTo(x - a, y); g.quadraticCurveTo(x - a * .5, y - u * .16, x, y); g.quadraticCurveTo(x + a * .5, y + u * .16, x + a, y); g.stroke(); } };

// the signs of one tile, scattered by a seeded hand: which sign stands where. Sorted from north to south, so that the nearer one covers the farther.
function scatter(P, ppc, q, tx, ty, u, css) { const W = P.W, B = P.B, C = W.cells, T = P.stat, U = P.U, x0 = tx * TILE / ppc, y0 = ty * TILE / ppc, span = TILE / ppc;
  const pitch = u * .94 / ppc, m = 3.2 * u / ppc, lv = P.seed ^ Math.round(ppc * 64), S = [], small = css < 12;
  const i0 = Math.floor((x0 - m) / pitch), i1 = Math.ceil((x0 + span + m) / pitch), j0 = Math.floor((y0 - m) / pitch), j1 = Math.ceil((y0 + span + m) / pitch);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const hh = h32(lv, i, j), r1 = (hh & 1023) / 1024, r2 = ((hh >>> 10) & 1023) / 1024, r3 = (hh >>> 20) / 4096, x = (i + .12 + r1 * .76) * pitch, y = (j + .12 + r2 * .76) * pitch; if (x < 0 || y < 0 || x >= W.w || y >= W.h) continue;
      const b = P.biomeAt(x, y), k = clamp(Math.floor(y), 0, W.h - 1) * W.w + clamp(Math.floor(x), 0, W.w - 1); let kind = null, o = null;
      if (b === B.sea) { if (r3 < .55) { const d = P.distAt(x, y); if (d > .1 * U && d < 1.5 * U && r3 < .55 * (1 - d / 1.5 / U) && P.shelfAt(x, y) < 0) { kind = 'wave'; o = { a: 1 - d / 1.7 / U }; } } }
      else if (b === B.ice) { if (r3 < .05 && P.shelfAt(x, y) > .1) { kind = 'drift'; o = {}; } }
      else { const cold = C.temp[k] < T.cold, cl = step(.36, .66, vn(P.seed + 61, x * .34 / U, y * .34 / U));   // cl: signs stand in clumps, with open ground between, as a hand would set them
        if (b === B.forest) { if (r3 < .93) { kind = cold && r1 > .25 ? 'fir' : 'tree'; o = { old: C.wet[k] > T.oldWet }; } }
        else if (b === B.peaks) { const high = Math.pow(clamp((C.elev[k] - T.pLo) / (T.pHi - T.pLo), 0, 1), .6); if (r3 < (small ? .17 : .1 + .05 * high)) { kind = 'peak'; o = { high, snow: C.temp[k] < T.cold - .08 || high > .8, r2, r3: hf(lv, i, j + 7777) }; } }
        else if (b === B.hills) { if (r3 < .02 + .13 * cl) { kind = 'hill'; o = { r2 }; } else if (r3 > .975 && !small) { kind = cold ? 'fir' : 'tree'; o = { lone: 1 }; } }
        else if (b === B.highland) { if (r3 < .015 + .075 * cl) { kind = 'crag'; o = {}; } else if (r3 < .03 + .15 * cl) { kind = 'hill'; o = { big: 1, r2 }; } else if (r3 > .965 && !small) { kind = 'fir'; o = {}; } }
        else if (b === B.marsh) { if (r3 < .05 + .1 * cl) { kind = 'reed'; o = { r2 }; } else if (r3 > .975 && !small) { kind = 'pool'; o = {}; } }
        else if (b === B.heath) { if (r3 < .02 + .15 * cl && !small) { kind = 'tuft'; o = { r2 }; } else if (r3 > .975 && !small) { kind = 'stone'; o = {}; } }
        else if (b === B.plain) { if (r3 < .075 * cl && !small) { kind = 'grass'; o = {}; } else if (r3 > .972) { kind = 'tree'; o = { lone: 1 }; } }
        else if (b === B.farmland) { if (r3 > .975) { kind = 'tree'; o = { lone: 1 }; } }
        else if (b === B.waste) { if (r3 < .03 + .1 * cl && !small) { kind = C.temp[k] > .55 ? 'dune' : 'crack'; o = { r2 }; } else if (r3 > .97 && !small) { kind = 'stone'; o = {}; } }
        else if (b === B.snow) { if (r3 < .03 + .09 * cl && !small) { kind = 'drift'; o = {}; } else if (r3 > .95 && C.wet[k] > .5) { kind = 'fir'; o = {}; } }
        if (kind && (P.landAt(x, y) < .1 || P.wetAt(x, y) > 30)) kind = null; }
      if (kind) S.push([y, kind, x, r1, o]); }
  S.sort((a, b) => a[0] - b[0]); return S; }

// one tile of the ground: 512 dots square, at ppc dots to a cell. q is the dots to a CSS pixel. bare: without the borders and the names of the waters (only ground() asks for that).
function paintGround(P, ppc, q, tx, ty, bare) { const W = P.W, B = P.B, C = W.cells, c = sheet(TILE, TILE), g = c.getContext('2d'), x0 = tx * TILE / ppc, y0 = ty * TILE / ppc, span = TILE / ppc, U = P.U, css = ppc / q * U, u = q * clamp(4.4 + css * .112, 4.8, 12);   // css: dots of the screen to a stretch of 1 / 2.4 of the way between two sites
  const T = P.stat, world = () => g.setTransform(ppc, 0, 0, ppc, -x0 * ppc, -y0 * ppc), dots = () => g.setTransform(1, 0, 0, 1, 0, 0), px = v => v * q / ppc, hit = (b, m) => b[2] >= x0 - m && b[0] <= x0 + span + m && b[3] >= y0 - m && b[1] <= y0 + span + m;
  g.fillStyle = '#0f151d'; g.fillRect(0, 0, TILE, TILE); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.lineJoin = g.lineCap = 'round';
  world(); g.drawImage(P.seaWash, 0, 0, W.w, W.h);
  P.depth.forEach((p, k) => { g.strokeStyle = `rgba(132,164,190,${[.26, .15, .08][k]})`; g.lineWidth = px([1, .9, .8][k]); g.stroke(p); });
  const rule = () => { dots(); g.strokeStyle = 'rgba(132,164,190,.16)'; g.lineWidth = Math.max(1, q * .8); g.beginPath(); for (let y = -((ty * TILE) % (5 * q)); y < TILE; y += 5 * q) { g.moveTo(0, y); g.lineTo(TILE, y); } g.stroke(); world(); };
  if (P.anySunk && P.lakes.some(l => l.sunk && hit(l.box, 2))) { g.save(); const wp = new Path2D(); wp.rect(x0 - 1, y0 - 1, span + 2, span + 2); wp.addPath(P.landPath); g.clip(wp, 'evenodd'); g.clip(P.lakeWet); g.fillStyle = '#1c2a38'; g.fillRect(x0, y0, span, span); rule(); g.restore(); }
  g.save(); g.clip(P.shelfPath, 'evenodd'); g.drawImage(P.landWash, 0, 0, W.w, W.h); g.restore();
  g.strokeStyle = 'rgba(196,212,228,.4)'; g.lineWidth = px(1); g.stroke(P.shelfPath);
  // the coast: a shadow just inside it, and one firm line
  g.save(); g.clip(P.landPath, 'evenodd'); g.strokeStyle = 'rgba(8,10,13,.2)'; g.lineWidth = px(css > 30 ? 12 : 7); g.stroke(P.landPath); g.strokeStyle = 'rgba(8,10,13,.22)'; g.lineWidth = px(css > 30 ? 5 : 3); g.stroke(P.landPath); g.restore();
  g.strokeStyle = 'rgba(220,192,134,.86)'; g.lineWidth = px(css > 30 ? 1.3 : 1.1); g.stroke(P.landPath);
  // borders of lands (hardly seen) and of realms (a fine line of dashes and dots: a dotted line is a path)
  if (!bare) { g.save(); g.clip(P.landPath, 'evenodd'); if (css > 14) { g.strokeStyle = 'rgba(236,214,160,.13)'; g.lineWidth = px(1); g.setLineDash([px(3), px(4)]); g.lineCap = 'butt'; g.stroke(P.landBorder); g.lineCap = 'round'; }
  g.strokeStyle = 'rgba(10,12,15,.5)'; g.lineWidth = px(css > 30 ? 3.4 : 2.6); g.setLineDash(W.roads ? (css > 30 ? [px(8), px(5), 0, px(5)] : [px(6), px(4), 0, px(4)]) : [0, px(css > 30 ? 5.2 : 4)]); g.stroke(P.realmPath); g.strokeStyle = W.roads ? 'rgba(240,222,176,.7)' : 'rgba(240,222,176,.8)'; g.lineWidth = px(css > 30 ? (W.roads ? 1.5 : 1.8) : (W.roads ? 1.3 : 1.4)); g.stroke(P.realmPath); g.setLineDash([]); g.restore(); }
  // rivers widen downstream; lakes
  const rf = clamp(Math.pow(css / 68, .5), .4, 1.1), RW = [1.4, 2.6, 4.6];
  for (const pass of [0, 1]) for (const r of P.rivers) { if (!hit(r.box, 1) || (css < 12 && r.width < 2)) continue; const wd = RW[r.width - 1] * rf, n = r.L.length, tot = r.L[n - 1] || 1; g.strokeStyle = pass ? '#5b7d98' : 'rgba(8,11,15,.5)';
      for (let i = 0; i < n - 1; i += 3) { const e = Math.min(n - 1, i + 3), t = r.L[i] / tot; g.lineWidth = px(wd * (.56 + .44 * t) + (pass ? 0 : 1.7)); g.beginPath(); g.moveTo(r.p[i * 2], r.p[i * 2 + 1]); for (let k = i + 1; k <= e; k++) g.lineTo(r.p[k * 2], r.p[k * 2 + 1]); g.stroke(); } }
  g.fillStyle = '#1c2a38'; g.fill(P.lakePath); g.strokeStyle = 'rgba(8,11,15,.5)'; g.lineWidth = px(3); g.stroke(P.lakePath); g.strokeStyle = 'rgba(132,164,190,.75)'; g.lineWidth = px(1.1); g.stroke(P.lakePath);
  g.save(); g.clip(P.lakePath); rule(); g.restore();

  // ---- the signs ----
  dots(); const lv = P.seed ^ Math.round(ppc * 64), S = scatter(P, ppc, q, tx, ty, u, css), X = x => (x - x0) * ppc, Y = y => (y - y0) * ppc, small = css < 12;
  // plough strips round the settlements: patches of furrows, each lying its own way
  const fp = 2.5 * u / ppc; for (let j = Math.floor((y0 - fp) / fp); j <= Math.ceil((y0 + span + fp) / fp); j++) for (let i = Math.floor((x0 - fp) / fp); i <= Math.ceil((x0 + span + fp) / fp); i++) { const hh = h32(lv + 5, i, j), r1 = (hh & 1023) / 1024, r2 = ((hh >>> 10) & 1023) / 1024, x = (i + .25 + r1 * .5) * fp, y = (j + .25 + r2 * .5) * fp;
      if (x < 0 || y < 0 || x >= W.w || y >= W.h || P.biomeAt(x, y) !== B.farmland || P.landAt(x, y) < .15 || P.wetAt(x, y) > 30 || (hh >>> 20) % 7 === 0) continue;
      const ang = [0, .5, .25, -.25, .12, -.4][(hh >>> 22) % 6] * Math.PI + (r1 - .5) * .3, s = fp * ppc * .43, ca = Math.cos(ang), sa = Math.sin(ang), cx = X(x), cy = Y(y), nl = small ? 3 : 5;
      g.strokeStyle = 'rgba(214,186,118,.3)'; g.lineWidth = Math.max(.7, u * .075); g.lineCap = 'butt'; g.beginPath(); for (let l = 0; l < nl; l++) { const off = (l / (nl - 1) - .5) * 2 * s * .8, len = s * (.82 + .18 * (((hh >>> l) & 3) / 3)); g.moveTo(cx - ca * len - sa * off, cy - sa * len + ca * off); g.lineTo(cx + ca * len - sa * off, cy + sa * len + ca * off); } g.stroke(); g.lineCap = 'round'; }
  // floes: the ice is cracked into plates
  const ip = 2.3 * u / ppc, node = (i, j) => { const hh = h32(lv + 9, i, j); return [(i + .2 + (hh & 1023) / 1024 * .6) * ip, (j + .2 + ((hh >>> 10) & 1023) / 1024 * .6) * ip, hh >>> 20]; }, icy = p => p[0] >= 0 && p[1] >= 0 && p[0] < W.w && p[1] < W.h && P.biomeAt(p[0], p[1]) === B.ice && P.landAt(p[0], p[1]) < 0;
  g.strokeStyle = 'rgba(206,222,238,.2)'; g.lineWidth = Math.max(.7, q * .9); g.beginPath(); for (let j = Math.floor((y0 - ip) / ip) - 1; j <= Math.ceil((y0 + span) / ip); j++) for (let i = Math.floor((x0 - ip) / ip) - 1; i <= Math.ceil((x0 + span) / ip); i++) { const a = node(i, j); if (!icy(a)) continue;
      const b = node(i + 1, j), d = node(i, j + 1); if (a[2] % 5 && icy(b)) { g.moveTo(X(a[0]), Y(a[1])); g.lineTo(X(b[0]), Y(b[1])); } if ((a[2] >> 3) % 5 && icy(d)) { g.moveTo(X(a[0]), Y(a[1])); g.lineTo(X(d[0]), Y(d[1])); } } g.stroke();
  for (const s of S) SIGNS[s[1]](g, X(s[2]), Y(s[0]), u, s[3], s[4]);

  // the names of rivers and lakes, in the hand of the map
  if (css >= 26 && !bare) { const fs = q * clamp(css * .17, 9.5, 12.5), out = [0, 0, 0]; g.font = `italic 400 ${fs}px Spectral, Georgia, serif`; g.textBaseline = 'middle'; g.textAlign = 'center'; g.lineJoin = 'round';
    const put = (ch, x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = 'rgba(9,12,16,.7)'; g.lineWidth = fs * .26; g.strokeText(ch, 0, 0); g.fillStyle = 'rgba(150,182,208,.86)'; g.fillText(ch, 0, 0); g.restore(); };
    for (const r of P.named.values()) { if (!hit(r.box, 2)) continue; const tot = r.L[r.L.length - 1] * ppc, gap = fs * .16, ws = [...r.name].map(ch => g.measureText(ch).width + gap), tw = ws.reduce((a, b) => a + b, 0); if (tw > tot * .9) continue;
      const mid = along(r.p, r.L, tot / ppc / 2, out), flip = Math.cos(mid[2]) < 0; let d = (tot - tw) / 2; const chars = [...r.name]; for (let k = 0; k < chars.length; k++) { const kk = flip ? chars.length - 1 - k : k, at = along(r.p, r.L, (d + ws[kk] / 2) / ppc, out), nx = -Math.sin(at[2]), ny = Math.cos(at[2]), side = flip ? 1 : -1; put(chars[kk], X(at[0]) + nx * side * fs * .78, Y(at[1]) + ny * side * fs * .78, at[2] + (flip ? Math.PI : 0)); d += ws[kk]; } }
    for (const l of P.lakes) { if (!l.name || !hit(l.box, 3)) continue; g.strokeStyle = 'rgba(9,12,16,.7)'; g.lineWidth = fs * .26; g.strokeText(l.name, X(l.x), Y(l.box[3]) + fs * .9); g.fillStyle = 'rgba(150,182,208,.86)'; g.fillText(l.name, X(l.x), Y(l.box[3]) + fs * .9); } }
  return c; }

// one tile of ground the player has not seen: dark slate, the shore as a hairline, the sea ruled with fine lines
function paintDark(P, ppc, q, tx, ty, shores) { const c = sheet(TILE, TILE), g = c.getContext('2d'), x0 = tx * TILE / ppc, y0 = ty * TILE / ppc, px = v => v * q / ppc, W = P.W, css = ppc / q * P.U;
  g.fillStyle = '#0b0d11'; g.fillRect(0, 0, TILE, TILE); const gap = Math.round(6 * q), off = ((ty * TILE) % gap + gap) % gap, rule = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.strokeStyle = 'rgba(126,150,176,.06)'; g.lineWidth = q; g.beginPath(); for (let y = gap - off - .5; y < TILE; y += gap) { g.moveTo(0, y); g.lineTo(TILE, y); } g.stroke(); };
  if (shores === false) { rule(); return c; } const world = () => g.setTransform(ppc, 0, 0, ppc, -x0 * ppc, -y0 * ppc); world(); g.lineJoin = 'round'; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.fillStyle = '#10141a'; g.fill(P.shelfPath, 'evenodd'); g.strokeStyle = 'rgba(168,184,200,.13)'; g.lineWidth = px(1); g.stroke(P.shelfPath); g.strokeStyle = 'rgba(126,150,176,.07)'; g.stroke(P.depth[0]);
  // where the ice runs off the chart it fades into the sea, so that the edge of the world is no straight line
  { const d = 5 * P.U, fade = (ax, ay, bx, by, rx, ry, rw, rh) => { const gr = g.createLinearGradient(ax, ay, bx, by); gr.addColorStop(0, '#0b0d11'); gr.addColorStop(.3, '#0b0d11'); gr.addColorStop(1, 'rgba(11,13,17,0)'); g.fillStyle = gr; g.fillRect(rx, ry, rw, rh); };
    if (y0 < d) fade(0, -d * .2, 0, d, -d, -d, W.w + 2 * d, 2 * d); if (y0 + TILE / ppc > W.h - d) fade(0, W.h + d * .2, 0, W.h - d, -d, W.h - d, W.w + 2 * d, 2 * d); if (x0 < d) fade(-d * .2, 0, d, 0, -d, -d, 2 * d, W.h + 2 * d); if (x0 + TILE / ppc > W.w - d) fade(W.w + d * .2, 0, W.w - d, 0, W.w - d, -d, 2 * d, W.h + 2 * d); }
  g.save(); { const sea = new Path2D(); sea.rect(x0 - 1, y0 - 1, TILE / ppc + 2, TILE / ppc + 2); sea.addPath(P.shelfPath); g.clip(sea, 'evenodd'); } rule(); g.restore(); world();
  // the land not yet seen: its rise and fall in grey, stippled as a blank on a chart is, with a faint line of light inside the shore
  g.save(); g.clip(P.landPath, 'evenodd'); g.drawImage(P.darkWash, 0, 0, W.w, W.h); g.strokeStyle = 'rgba(201,164,103,.05)'; g.lineWidth = px(css > 30 ? 18 : 10); g.stroke(P.landPath); g.lineWidth = px(css > 30 ? 7 : 4); g.stroke(P.landPath);
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = 'rgba(214,190,140,.13)'; const sp = (css > 30 ? 9 : 7) * q, lv = P.seed + 77, d = Math.max(1, Math.round(q)); for (let j = Math.floor(ty * TILE / sp); j * sp < (ty + 1) * TILE; j++) for (let i = Math.floor(tx * TILE / sp); i * sp < (tx + 1) * TILE; i++) { const hh = h32(lv, i, j); if (hh & 1) continue; g.fillRect(Math.round((i + ((hh >>> 4) & 255) / 256) * sp - tx * TILE), Math.round((j + ((hh >>> 12) & 255) / 256) * sp - ty * TILE), d, d); }
  g.restore();
  // what stands on that land shows as on a plate not yet inked: the same signs, without colour and all but dark
  const u = q * clamp(4.4 + css * .112, 4.8, 12), S = scatter(P, ppc, q, tx, ty, u, css).filter(s => s[1] !== 'wave'); if (S.length) { const t = sheet(TILE, TILE), tg = t.getContext('2d'); tg.lineJoin = tg.lineCap = 'round'; for (const s of S) SIGNS[s[1]](tg, (s[2] - x0) * ppc, (s[0] - y0) * ppc, u, s[3], s[4]);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'luminosity'; g.globalAlpha = .3; g.drawImage(t, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  world(); g.strokeStyle = 'rgba(201,164,103,.4)'; g.lineWidth = px(1); g.stroke(P.landPath); return c; }

// The ground of a world in one piece, for a chart that is made outside the game (design/world/maps/make-chart.js): all of it lit, nobody on it, and no site,
// no way and no name. Nothing in the game calls it. o: { ppc: dots to a cell, q: how many dots wide a line of 1 is, box: [x0, y0, x1, y1] in cells, which may
// reach beyond the world (open sea lies there), bare: true leaves the borders and the names of the waters to the caller, biomes, sea }.
// Gives { canvas, P: what prepare() made of the world (the coast, the waters, the borders, the roads), ppc, q, x0, y0: the dot of the world at the corner of the canvas }.
function ground(W, o) { o = o || {}; const cfg = { biomes: o.biomes || (root.World && root.World.BIOMES) || BIOMES, sea: o.sea != null ? o.sea : (root.World && typeof root.World.SEA === 'number' ? root.World.SEA : null) }, P = prepare(W, cfg);
  const ppc = o.ppc || 8, q = o.q || 1, b = o.box || [0, 0, W.w, W.h], x0 = Math.round(b[0] * ppc), y0 = Math.round(b[1] * ppc), c = sheet(Math.round(b[2] * ppc) - x0, Math.round(b[3] * ppc) - y0), g = c.getContext('2d');
  for (let ty = Math.floor(y0 / TILE); ty * TILE < y0 + c.height; ty++) for (let tx = Math.floor(x0 / TILE); tx * TILE < x0 + c.width; tx++) g.drawImage(paintGround(P, ppc, q, tx, ty, !!o.bare), tx * TILE - x0, ty * TILE - y0);
  return { canvas: c, P, ppc, q, x0, y0 }; }

// ============ the screen ============
function mount(el, o) { const W = o.W, cfg = { biomes: o.biomes || (root.World && root.World.BIOMES) || BIOMES, sea: o.sea != null ? o.sea : (root.World && typeof root.World.SEA === 'number' ? root.World.SEA : null) }, P = prepare(W, cfg);
  const know = o.know || (() => 4), LEVELS = ['Near', 'The land', 'The realm', 'The continent'];
  el.innerHTML = `<div class="mv"><div class="mv-map" tabindex="0"><canvas class="mv-ground"></canvas><canvas class="mv-over"></canvas>
    <div class="mv-me"><i></i><i></i><svg viewBox="0 0 34 54"><path class="pole" d="M8 52V3"/><path class="flag" d="M8.8 5h22l-6 7 6 7h-22z"/><circle class="knob" cx="8" cy="3.4" r="2.1"/></svg></div>
    <div class="mv-rose"><svg viewBox="0 0 60 60"><circle cx="30" cy="33" r="15.5"/><path class="a" d="M30 12l4.2 21L30 54l-4.2-21z"/><path class="b" d="M9 33l21-3.6L51 33l-21 3.6z"/><path class="n" d="M30 12l4.2 21h-4.2z"/><text x="30" y="9">N</text></svg></div>
    <div class="mv-keys"><button type="button" data-do="home" title="Back to where you stand (C)">Centre</button><span class="mv-zoom"><button type="button" data-do="out" title="Further away (−)">−</button><b></b><button type="button" data-do="in" title="Closer (+)">+</button></span><button type="button" data-do="signs" title="What the signs mean (S)">Signs</button><button type="button" data-do="realms" title="The realms: their borders, their rulers, and who holds which town (R)" aria-pressed="false">Realms</button><span class="mv-hint">Drag to move · wheel to zoom · 1 to 9 choose a way</span></div>
    <div class="mv-legend" hidden></div></div><aside class="mv-side"></aside></div>`;
  const map = el.querySelector('.mv-map'), cv = el.querySelector('.mv-ground'), ov = el.querySelector('.mv-over'), me = el.querySelector('.mv-me'), side = el.querySelector('.mv-side'), legend = el.querySelector('.mv-legend'), zlab = el.querySelector('.mv-zoom b');
  const ctx = cv.getContext('2d'), oc = ov.getContext('2d'), scratch = sheet(TILE, TILE), sx = scratch.getContext('2d'), GP = {}; for (const k in GLYPH) GP[k] = Array.isArray(GLYPH[k]) ? { paths: GLYPH[k].map(d => new Path2D(d)) } : typeof GLYPH[k] === 'string' ? { path: new Path2D(GLYPH[k]) } : { path: new Path2D(GLYPH[k].d), line: GLYPH[k].line };
  let dpr = 1, vw = 1, vh = 1, at = o.at != null ? o.at : W.start, K = new Uint8Array(W.sites.length), sel = null, hover = null, point = null, ways = [], reach = new Map(), Z = [], li = 0, cam = { x: 0, y: 0, z: 1 }, anim = null, trip = null, dirty = true, raf = 0, dead = false, frame = 0, busy = false;
  const FR = P.FR, LB = Math.max(2, Math.round(P.stride)), lw = Math.ceil(W.w / LB), lh = Math.ceil(W.h / LB);   // the dark is kept at FR dots to a cell; which ground is lit, in blocks of LB cells
  let promises = [], begins = new Map(), groups = [], stubs = [], shown = [], lit = new Uint8Array(lw * lh), vis = sheet(W.w * FR, W.h * FR), fogVer = 0, fogBox = null, fading = false, meAt = null, labelSide = new Map(), CAPN = CAP;
  const tiles = new Map(), site = id => W.sites[id], other = (e, id) => e.a === id ? e.b : e.a;
  // the roads, the realms and the life of the map, drawn by ui/map-roads.js
  const RD = P.net ? root.MapRoads.mount({ W, P, N: P.net, ctx, map, cam, along, tint: TINT, life: o.life, SX: x => SX(x), SY: y => SY(y), K: () => K, at: () => at, dpr: () => dpr, view: () => [vw, vh], radius: (s, f) => radius(s, f), letter: (...a) => letter(...a), realmAt: P.realmAt, describe: s => o.describe && o.describe(s), cover: () => o.cover && o.cover(), seen: (x, y) => seenA[clamp(Math.floor(y * FR), 0, fh - 1) * fw + clamp(Math.floor(x * FR), 0, fw - 1)] > 40 }) : null;
  let realmOn = false, lastNames = [];
  function realms(on) { realmOn = !!(RD && (on == null ? !realmOn : on)); map.classList.toggle('realms', realmOn); const b = el.querySelector('[data-do="realms"]'); if (b) b.setAttribute('aria-pressed', realmOn ? 'true' : 'false'); if (RD) RD.mode(realmOn); redraw(); }
  // What has become of the sites the player has dealt with (the page's state(site), above). A site that lives on ('open', 'new', 'back') is drawn as a
  // site whose holdings are known, not as one that is over: after learn() it stands at 3 in K, and the stud at its lower right says the rest.
  const ST = new Array(W.sites.length).fill(''), LIVE = { open: 1, new: 1, back: 1 };

  // ---- what is known: asked once for every site, whenever the page says that it changed ----
  function learn() { const tL = performance.now(); for (const s of W.sites) K[s.id] = clamp(know(s) | 0, 0, 4); if (K[at] < 1) K[at] = 1; const here = site(at);
    ways = here.edges.map(k => { const e = W.edges[k], s = site(other(e, at)), w = P.ways[k], t = along(w.p, w.L, e.a === at ? w.len * .3 : w.len * .7, [0, 0, 0]); return { site: s, edge: e, bear: Math.atan2(t[0] - here.x, -(t[1] - here.y)) }; }).sort((a, b) => ((a.bear + TAU) % TAU) - ((b.bear + TAU) % TAU));   // clockwise from the north
    promises = (o.errands && o.errands()) || []; begins = new Map(); for (const p of promises) if (p.way && p.way.sites.length > 1) { const n = p.way.sites[1]; (begins.get(n) || begins.set(n, []).get(n)).push(p); }   // by the neighbouring site its shortest way begins with
    reach = new Map(); ways.forEach((w, i) => { w.n = i + 1; if (K[w.site.id] < 1) K[w.site.id] = 1; reach.set(w.site.id, w); });
    shown = []; for (const s of W.sites) if (K[s.id]) shown.push(s); shown.sort((a, b) => (reach.has(a.id) ? 1 : 0) - (reach.has(b.id) ? 1 : 0) || K[a.id] - K[b.id] || a.y - b.y);
    // the ways: bright from where the player stands, plain between sites they know, and a stub into the dark where only one end is known
    const G = new Map(); stubs = []; for (const e of W.edges) { const ka = K[e.a], kb = K[e.b]; if (!ka && !kb) continue; if (ka && kb) { const cls = e.a === at || e.b === at ? 'now' : ka === 4 && kb === 4 ? 'done' : 'known', key = cls + '|' + e.kind; (G.get(key) || G.set(key, { cls, kind: e.kind, list: [] }).get(key)).list.push(e.id); } else stubs.push({ id: e.id, from: ka ? e.a : e.b }); }
    groups = [...G.values()].sort((a, b) => (a.cls === 'now' ? 1 : 0) - (b.cls === 'now' ? 1 : 0)); if (RD) RD.learn(); labelSide = new Map(); fog(); { const dt = performance.now() - tL, m = meter.learn; m.n++; m.ms += dt; if (dt > m.max) m.max = dt; } }
  // the ground the player has seen: clear round every site they know, widest round those they have stood on, and along the ways between.
  // Kept as a coarse picture (FR dots to a cell). When knowledge changes, only the part of it round the change is worked out again.
  const fw = W.w * FR, fh = W.h * FR, V = new Float32Array(fw * fh), far = new Float32Array(fw * fh), far2 = new Float32Array(fw * fh), seenA = new Uint8Array(fw * fh), fimg = new ImageData(fw, fh), prevK = new Uint8Array(W.sites.length); new Uint32Array(fimg.data.buffer).fill(0x00ffffff); let prevAt = -1, fogged = false;
  function fog() { const tF = performance.now(), k = P.U, RAD = [0, .9 * k, 1.2 * k, 1.4 * k, 2.1 * k], M = 2.1 * 1.15 * 1.7 * k + 1, Rm = 2 * P.stride, sm = .8 * P.stride, R = Rm * FR, soft = sm * FR;
    // where what is known changed, in cells
    let a0 = 1e9, b0 = 1e9, a1 = -1e9, b1 = -1e9; const grow = (x0, y0, x1, y1) => { if (x0 < a0) a0 = x0; if (y0 < b0) b0 = y0; if (x1 > a1) a1 = x1; if (y1 > b1) b1 = y1; };
    if (!fogged) grow(0, 0, W.w, W.h); else for (const s of W.sites) { const id = s.id; if (K[id] === prevK[id] && (id === at) === (id === prevAt)) continue; grow(s.x, s.y, s.x, s.y); for (const e of s.edges) { const b = P.ways[e].box; grow(b[0], b[1], b[2], b[3]); } }
    prevK.set(K); prevAt = at; if (a1 < a0) return; const first = !fogged; fogged = true;
    const rect = m => [Math.max(0, Math.floor((a0 - m) * FR)), Math.max(0, Math.floor((b0 - m) * FR)), Math.min(fw, Math.ceil((a1 + m) * FR)), Math.min(fh, Math.ceil((b1 + m) * FR))];
    // four frames, each wider than the last: the light is laid anew in A; it can change the picture as far as B; and to know B the distances must be right as far as C and D
    const A = rect(M), Bm = M + 2 * Rm + 1.3 * sm, B2 = rect(Bm), C2 = rect(Bm + Rm + 1.3 * sm), D2 = rect(Bm + 2 * Rm + 1.3 * sm);
    for (let y = A[1]; y < A[3]; y++) V.fill(0, y * fw + A[0], y * fw + A[2]);
    // every known site and way adds its light, and the lights run together: one clearing with a soft, uneven edge, not a string of discs
    const stamp = (x, y, r, top) => { const Q = r * 1.7, x0 = Math.max(A[0], Math.floor((x - Q) * FR)), x1 = Math.min(A[2] - 1, Math.ceil((x + Q) * FR)), y0 = Math.max(A[1], Math.floor((y - Q) * FR)), y1 = Math.min(A[3] - 1, Math.ceil((y + Q) * FR));
      for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const t = Math.hypot((i + .5) / FR - x, (j + .5) / FR - y) / Q; if (t < 1) V[j * fw + i] += top * (1 - t * t) * (1 - t * t); } };
    for (const s of shown) stamp(s.x, s.y, RAD[K[s.id]] * (s.id === at ? 1.15 : 1), 1);
    const wr = .85 * k, wq = wr * 1.7, Ax0 = A[0] / FR - wq, Ay0 = A[1] / FR - wq, Ax1 = A[2] / FR + wq, Ay1 = A[3] / FR + wq, out = [0, 0, 0];
    for (const g of groups) for (const id of g.list) { const w = P.ways[id], b = w.box; if (b[2] < Ax0 || b[0] > Ax1 || b[3] < Ay0 || b[1] > Ay1) continue; const n = Math.max(2, Math.round(w.len / (.5 * k))); for (let d = 0; d <= n; d++) { const p = along(w.p, w.L, w.len * d / n, out); stamp(p[0], p[1], wr, .34); } }
    // a gap or a hole narrower than four strides between seen ground is seen too: light spread by two strides, and taken back by as much
    for (let y = D2[1]; y < D2[3]; y++) for (let q = y * fw + D2[0], e = y * fw + D2[2]; q < e; q++) far[q] = V[q] >= .42 ? 0 : 1e6; chamfer(far, fw, D2);
    for (let y = C2[1]; y < C2[3]; y++) for (let q = y * fw + C2[0], e = y * fw + C2[2]; q < e; q++) far2[q] = far[q] <= R ? 1e6 : 0; chamfer(far2, fw, C2);
    const D = fimg.data; let bx0 = 1e9, by0 = 1e9, bx1 = -1, by1 = -1;
    for (let y = B2[1]; y < B2[3]; y++) for (let x = B2[0]; x < B2[2]; x++) { const q = y * fw + x, nz = P.vnoise[q], v = Math.max(step(.2 + .16 * nz, .62 + .2 * nz, V[q]), step(R + soft * .15, R + soft * (.7 + .6 * nz), far2[q])), a = (v * 255 + .5) | 0;
        if (seenA[q] !== a) { seenA[q] = a; D[q * 4 + 3] = a; if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; } }
    if (bx1 >= 0) { const bs = FR * LB; for (let by = Math.floor(by0 / bs); by <= Math.floor(by1 / bs); by++) for (let bx = Math.floor(bx0 / bs); bx <= Math.floor(bx1 / bs); bx++) { let any = 0; for (let y = by * bs, ye = Math.min(fh, y + bs); y < ye && !any; y++) for (let q = y * fw + bx * bs, e = y * fw + Math.min(fw, bx * bs + bs); q < e; q++) if (seenA[q] > 3) { any = 1; break; } lit[by * lw + bx] = any; }
      // what changed, in cells, with a rim: only the tiles that lie there are made anew
      fogBox = first ? null : [(bx0 - 2) / FR, (by0 - 2) / FR, (bx1 + 3) / FR, (by1 + 3) / FR]; fogVer++; vis.getContext('2d').putImageData(fimg, 0, 0, bx0, by0, bx1 - bx0 + 1, by1 - by0 + 1); }
    const dt = performance.now() - tF, m = meter.fog; m.n++; m.ms += dt; if (dt > m.max) m.max = dt; }

  // ---- size, and the levels of zoom: near (the neighbourhood), the land, the realm, and the whole continent ----
  function size() { dpr = Math.min(2, root.devicePixelRatio || 1); vw = map.clientWidth || 1; vh = map.clientHeight || 1; for (const c of [cv, ov]) { c.width = Math.round(vw * dpr); c.height = Math.round(vh * dpr); }
    const near = clamp(165 / P.stride, 14, 96), fit = Math.min(vw / (W.w + 1), vh / (W.h + 1)), old = Z[li]; Z = [near, near / 2, near / 4].filter(z => z > fit * 1.3); Z.push(Math.min(fit, near)); if (old) li = nearest(cam.z); cam.z = Z[li]; hold(); dirty = true; CAPN = Math.max(CAP, (Math.ceil(cv.width / TILE) + 1) * (Math.ceil(cv.height / TILE) + 1) * 9); }
  const nearest = z => { let b = 0; for (let i = 1; i < Z.length; i++) if (Math.abs(Math.log(Z[i] / z)) < Math.abs(Math.log(Z[b] / z))) b = i; return b; };
  function hold() { const hx = vw / 2 / cam.z, hy = vh / 2 / cam.z; cam.x = hx * 2 >= W.w + 1 ? W.w / 2 : clamp(cam.x, hx - .5, W.w - hx + .5); cam.y = hy * 2 >= W.h + 1 ? W.h / 2 : clamp(cam.y, hy - .5, W.h - hy + .5); }
  const SX = x => (x - cam.x) * cam.z + vw / 2, SY = y => (y - cam.y) * cam.z + vh / 2;
  function glide(to, dur, pin) { anim = { t0: performance.now(), dur: dur || 260, from: { x: cam.x, y: cam.y, z: cam.z }, to: { x: to.x != null ? to.x : cam.x, y: to.y != null ? to.y : cam.y, z: to.z || cam.z }, pin }; tick(); }
  function zoom(dir, px, py) { const n = clamp(li + dir, 0, Z.length - 1); if (n === li && !anim) return; li = n; const z = Z[n], ox = (px == null ? vw / 2 : px) - vw / 2, oy = (py == null ? vh / 2 : py) - vh / 2, wx = cam.x + ox / cam.z, wy = cam.y + oy / cam.z;
    glide({ z }, 260, { wx, wy, ox, oy }); zlab.textContent = LEVELS[Z.length - 1 === n && Z.length < 4 ? 3 : n]; }
  function home(near) { const s = site(at); if (near) li = 0; zlab.textContent = LEVELS[Z.length - 1 === li && Z.length < 4 ? 3 : li]; glide({ x: s.x, y: s.y, z: Z[li] }, 320); }

  // ---- tiles: the ground is painted once into squares of 512 dots and kept ----
  // Three kinds are kept: the seen ground ('g'), the unseen ground ('d'), and, where both show, the two joined along the edge of what the
  // player has seen ('f'). A frame then is one picture per square; nothing is cut or joined while the map moves.
  const want = [], tkey = (kind, ppc, tx, ty) => kind + '|' + ppc.toFixed(3) + '|' + tx + '|' + ty;
  function tile(kind, ppc, tx, ty, need) { const key = tkey(kind, ppc, tx, ty); let t = tiles.get(key); if (t) { t.used = frame; return t.c; } if (need && !want.some(w => w.key === key)) want.push({ key, kind, ppc, tx, ty }); return null; }
  function paintSome(ms) { const t0 = performance.now(); let n = 0; while (want.length && (n === 0 || performance.now() - t0 < ms)) { const w = want.shift(); if (tiles.has(w.key)) continue; const t1 = performance.now(), c = w.kind === 'g' ? paintGround(P, w.ppc, dpr, w.tx, w.ty) : paintDark(P, w.ppc, dpr, w.tx, w.ty, o.shores), dt = performance.now() - t1, m = meter[w.kind]; m.n++; m.ms += dt; if (dt > m.max) m.max = dt; tiles.set(w.key, { c, used: frame }); n++; }
    if (tiles.size > CAPN) { const old = [...tiles.entries()].sort((a, b) => a[1].used - b[1].used); for (let i = 0; i < old.length - CAPN + 16; i++) tiles.delete(old[i][0]); } return n; }
  const inWorld = (ppc, tx, ty) => tx >= 0 && ty >= 0 && tx < Math.ceil(W.w * ppc / TILE) && ty < Math.ceil(W.h * ppc / TILE);
  const litTile = (ppc, tx, ty) => { if (!inWorld(ppc, tx, ty)) return false; const s = TILE / ppc / LB, x0 = Math.max(0, Math.floor(tx * s)), x1 = Math.min(lw - 1, Math.floor((tx + 1) * s)), y0 = Math.max(0, Math.floor(ty * s)), y1 = Math.min(lh - 1, Math.floor((ty + 1) * s)); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (lit[y * lw + x]) return true; return false; };
  // the picture of one square as the player sees it now: { c, prev, t0 }. Null while its ground is not painted yet.
  function join(c, d, g, ppc, tx, ty) { const cg = c.getContext('2d'), s = TILE / ppc, x0 = tx * s, y0 = ty * s, mx0 = Math.floor(x0 * FR) - 1, my0 = Math.floor(y0 * FR) - 1, mx1 = Math.ceil((x0 + s) * FR) + 1, my1 = Math.ceil((y0 + s) * FR) + 1;
    sx.globalCompositeOperation = 'copy'; sx.drawImage(g, 0, 0); sx.globalCompositeOperation = 'destination-in'; sx.imageSmoothingEnabled = true; sx.imageSmoothingQuality = 'medium';
    // the edge of the seen is kept coarse and drawn soft; it is taken with a rim, so that no seam shows where two squares meet
    const cx0 = Math.max(0, mx0), cy0 = Math.max(0, my0), cx1 = Math.min(vis.width, mx1), cy1 = Math.min(vis.height, my1); if (cx1 > cx0 && cy1 > cy0) sx.drawImage(vis, cx0, cy0, cx1 - cx0, cy1 - cy0, (cx0 / FR - x0) * ppc, (cy0 / FR - y0) * ppc, (cx1 - cx0) / FR * ppc, (cy1 - cy0) / FR * ppc); else sx.clearRect(0, 0, TILE, TILE);
    // beyond the edge of the world nothing is seen
    sx.globalCompositeOperation = 'destination-out'; sx.fillStyle = '#000'; const ex = (W.w - x0) * ppc, ey = (W.h - y0) * ppc; if (x0 < 0) sx.fillRect(0, 0, -x0 * ppc, TILE); if (y0 < 0) sx.fillRect(0, 0, TILE, -y0 * ppc); if (ex < TILE) sx.fillRect(Math.max(0, ex), 0, TILE, TILE); if (ey < TILE) sx.fillRect(0, Math.max(0, ey), TILE, TILE);
    sx.globalCompositeOperation = 'source-over'; cg.globalCompositeOperation = 'copy'; cg.drawImage(d, 0, 0); cg.globalCompositeOperation = 'source-over'; cg.drawImage(scratch, 0, 0); }
  function seenTile(ppc, tx, ty, need, now) { const d = tile('d', ppc, tx, ty, need), isLit = litTile(ppc, tx, ty), key = tkey('f', ppc, tx, ty); let f = tiles.get(key);
    if (!isLit && !(f && f.prev)) { if (f && f.ver !== fogVer) { tiles.delete(key); f = null; } return d ? { c: d, prev: null } : null; }
    const g = isLit ? tile('g', ppc, tx, ty, need) : null; if (!d || (isLit && !g)) return f && f.ver >= 0 ? (f.used = frame, f) : null;
    if (!f) { f = { c: sheet(TILE, TILE), used: frame, ver: -1, prev: null, t0: 0 }; tiles.set(key, f); } f.used = frame;
    if (f.ver !== fogVer) { const s = TILE / ppc, same = f.ver === fogVer - 1 && fogBox && (fogBox[2] < tx * s || fogBox[0] > (tx + 1) * s || fogBox[3] < ty * s || fogBox[1] > (ty + 1) * s);
      if (!same && f.ver >= 0 && joined >= 3) { dirty = true; return f; } if (!same) { joined++; if (f.ver >= 0 && !f.prev && frame > 2) { f.prev = f.c; f.c = sheet(TILE, TILE); f.t0 = now; } const tJ = performance.now(); if (isLit) join(f.c, d, g, ppc, tx, ty); else { const cg = f.c.getContext('2d'); cg.globalCompositeOperation = 'copy'; cg.drawImage(d, 0, 0); cg.globalCompositeOperation = 'source-over'; } const m = meter.join, dt = performance.now() - tJ; m.n++; m.ms += dt; if (dt > m.max) m.max = dt; } f.ver = fogVer; }
    return f; }
  function layer(lv, need, now) { const ppc = Z[lv] * dpr, zd = cam.z * dpr, s = zd / ppc, ts = TILE * s, ox = cv.width / 2 - cam.x * zd, oy = cv.height / 2 - cam.y * zd, exact = Math.abs(s - 1) < 1e-6; let miss = 0;
    const tx0 = Math.floor(-ox / ts), tx1 = Math.floor((cv.width - ox) / ts), ty0 = Math.floor(-oy / ts), ty1 = Math.floor((cv.height - oy) / ts);
    for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) { const f = seenTile(ppc, tx, ty, need, now); if (!f) { miss++; continue; } const a = f.prev ? clamp((now - f.t0) / 420, 0, 1) : 1;
        const put = c => { if (exact) ctx.drawImage(c, Math.round(ox) + tx * TILE, Math.round(oy) + ty * TILE); else ctx.drawImage(c, ox + tx * ts, oy + ty * ts, ts + .6, ts + .6); };
        if (f.prev) { put(f.prev); ctx.globalAlpha = a * a * (3 - 2 * a); put(f.c); ctx.globalAlpha = 1; if (a >= 1) f.prev = null; else dirty = fading = true; } else put(f.c); } return miss; }
  let lastFull = 0, joined = 0; const meter = { g: { n: 0, ms: 0, max: 0 }, d: { n: 0, ms: 0, max: 0 }, join: { n: 0, ms: 0, max: 0 }, draw: { n: 0, ms: 0, max: 0 }, fog: { n: 0, ms: 0, max: 0 }, learn: { n: 0, ms: 0, max: 0 }, panel: { n: 0, ms: 0, max: 0 } };

  // ---- drawing ----
  function draw() { frame++; fading = false; joined = 0; const tD = performance.now(), cw = cv.width, ch = cv.height, zd = cam.z * dpr, lv = nearest(cam.z), ox = cw / 2 - cam.x * zd, oy = ch / 2 - cam.y * zd, z = cam.z;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = anim ? 'low' : 'high';
    // the squares of this level; while some of them are still being painted, those of the level last seen whole lie under them
    if (lastFull !== lv && lastFull < Z.length && missing(lv)) { ctx.fillStyle = '#0b0d11'; ctx.fillRect(0, 0, cw, ch); layer(lastFull, false, tD); } else if (missing(lv)) { ctx.fillStyle = '#0b0d11'; ctx.fillRect(0, 0, cw, ch); }
    if (!layer(lv, true, tD)) lastFull = lv;
    const x0 = cam.x - vw / 2 / z, x1 = cam.x + vw / 2 / z, y0 = cam.y - vh / 2 / z, y1 = cam.y + vh / 2 / z, inView = (b, m) => b[2] >= x0 - m && b[0] <= x1 + m && b[3] >= y0 - m && b[1] <= y1 + m, near = z / Z[0], f = clamp(Math.pow(near, .55), .42, 1.15);
    // the signs and the names of the sites in sight: the names of lands and realms keep clear of the names, and what the roads letter keeps clear of all of it
    const boxes = RD && (realmOn || z * P.stride >= 40) ? drawnAround(cam.x, cam.y, 0, null, true).filter(b => b[2] - b[0] > 9).map(b => [b[0] + vw / 2, b[1] + vh / 2, b[2] + vw / 2, b[3] + vh / 2, b[5] | 0]) : [];
    if (RD) RD.under(z, zd, ox, oy); names(z, near, boxes);
    if (RD) { RD.begin(z, inView, { boxes, discs: lastNames }); if (realmOn) RD.realmNames(z); }
    ctx.setTransform(zd, 0, 0, zd, ox, oy); (RD || { roads }).roads(z, near, inView); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); (RD || { marks }).marks(z, near, inView); if (RD) { RD.beside(z, near, inView); RD.holds(z, f); } sites(z, near, f, x0, y0, x1, y1); if (RD) RD.alive(z, f, Z[li]);
    over(); { const dt = performance.now() - tD, m = meter.draw; m.n++; m.ms += dt; if (dt > m.max) m.max = dt; } if (anim && frame > 3) { if (want.length) dirty = true; } else if (paintSome(frame < 3 ? 60 : 10) || want.length) dirty = true; }
  function missing(lv) { const ppc = Z[lv] * dpr, zd = cam.z * dpr, ts = TILE * zd / ppc, ox = cv.width / 2 - cam.x * zd, oy = cv.height / 2 - cam.y * zd;
    for (let ty = Math.floor(-oy / ts); ty <= Math.floor((cv.height - oy) / ts); ty++) for (let tx = Math.floor(-ox / ts); tx <= Math.floor((cv.width - ox) / ts); tx++) { if (!tiles.has(tkey('d', ppc, tx, ty)) || (litTile(ppc, tx, ty) && !tiles.has(tkey('g', ppc, tx, ty)))) return true; } return false; }

  // the names of realms and lands, lettered across them: large and faint, and moved aside rather than laid over a site the player can reach
  function letter(text, x, y, ang, fs, track, fill, halo, grade) { ctx.font = `600 ${fs.toFixed(1)}px Cinzel, serif`; const ch = [...text], ws = ch.map(c => ctx.measureText(c).width), tw = ws.reduce((a, b) => a + b, 0) + track * (ch.length - 1); ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    let d = -tw / 2; const bow = tw * .035; for (let i = 0; i < ch.length; i++) { const cx = d + ws[i] / 2, t = cx / (tw / 2 || 1), cy = bow * (t * t - .4); if (halo) { ctx.strokeStyle = halo; ctx.lineWidth = Math.max(2, fs * .16); ctx.strokeText(ch[i], cx, cy); } ctx.fillStyle = fill; ctx.fillText(ch[i], cx, cy); d += ws[i] + track; }
    if (grade) { const ps = clamp(fs * .23, 2.6, 5.6), py = fs * .86 + ps; for (let i = 0; i < 3; i++) pip(ctx, (i - 1) * ps * 2.9, py, ps, i < grade ? PIP[grade - 1] : null, .85); } ctx.restore(); return tw; }
  // one of the three marks of danger, over a site and under the name of a land
  function pip(g, x, y, ps, colour, a) { g.beginPath(); g.moveTo(x, y - ps); g.lineTo(x + ps, y); g.lineTo(x, y + ps); g.lineTo(x - ps, y); g.closePath(); g.globalAlpha = a; g.fillStyle = colour || '#14171c'; g.fill(); g.strokeStyle = colour ? 'rgba(7,9,12,.8)' : '#5d5648'; g.lineWidth = 1; g.stroke(); g.globalAlpha = 1; }
  function names(z, near, boxes) { const words = (boxes || []).filter(b => b[4]); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); const pps = z * P.stride, knownLand = new Uint8Array(W.lands.length), knownRealm = new Uint8Array(W.realms.length); for (const s of shown) if (s.land >= 0 && s.land < knownLand.length) { knownLand[s.land] = 1; if (s.realm >= 0 && s.realm < knownRealm.length) knownRealm[s.realm] = 1; }
    const mine = site(at).land, placed = lastNames = [], mustClear = [site(at), ...ways.map(w => w.site)].map(s => [SX(s.x), SY(s.y)]);
    if (pps < 30) for (const s of shown) if (s.sub === 'city' && K[s.id] >= 2) { const x = SX(s.x), y = SY(s.y); if (x > -200 && x < vw + 200 && y > -50 && y < vh + 50) mustClear.push([x, y], [x + 26, y], [x + 52, y], [x - 26, y], [x - 52, y]); }   // far out, the names of cities are kept clear too
    // a name is a row of discs along its line; it may not lie on a site the player can reach, nor on a name already lettered
    const discs = (x, y, ang, tw, fs) => { const n = Math.max(2, Math.ceil(tw / fs)), out = []; for (let i = 0; i <= n; i++) { const d = (i / n - .5) * tw; out.push([x + Math.cos(ang) * d, y + Math.sin(ang) * d, fs * .8]); } return out; };
    // (a name is first held against what lies within its own reach R of its middle: most of what is on the screen is far from it)
    const groups = [], hits = (ds, pad, cx, cy, R) => { let n = 0; const M = mustClear.filter(m => Math.hypot(m[0] - cx, m[1] - cy) < R + pad), G = groups.filter(g => Math.hypot(g[0] - cx, g[1] - cy) < R + g[2]), B = words.filter(b => b[0] < cx + R && b[2] > cx - R && b[1] < cy + R && b[3] > cy - R);
      for (const d of ds) { for (const m of M) if (Math.hypot(d[0] - m[0], d[1] - m[1]) < d[2] + pad) n++; for (const g of G) for (const p of g[3]) if (Math.hypot(d[0] - p[0], d[1] - p[1]) < d[2] + p[2]) n += 100; const q = d[2] * .62; for (const b of B) if (d[0] > b[0] - q && d[0] < b[2] + q && d[1] > b[1] - q && d[1] < b[3] + q) n += 100; } return n; };   // nor on the name of a site
    const put = (N, fs, track, fill, halo, strict, keep, grade) => { const n = N.text.length, tw = fs * .74 * n + track * (n - 1); let x = SX(N.x), y = SY(N.y); if (keep && tw < vw - 60) { const x1 = clamp(x, tw / 2 + 30, vw - tw / 2 - 30), y1 = clamp(y, 70, vh - 90); if (Math.abs(x1 - x) < tw * .5 + 60 && Math.abs(y1 - y) < 160) { x = x1; y = y1; } } if (x < -tw / 2 || x > vw + tw / 2 || y < -60 || y > vh + 60) return;
      let best = null, bh = 1e9; for (const k of [0, 1, -1, 2, -2, 3, -3]) { const off = k * (fs * 1.1 + 20), cx = x - Math.sin(N.ang) * off, cy = y + Math.cos(N.ang) * off, ds = discs(cx, cy, N.ang, tw, fs), h = hits(ds, 20, cx, cy, tw / 2 + fs); if (h < bh) { bh = h; best = { cx, cy, ds }; } if (!h) break; }
      if (bh >= (strict ? 1 : 100)) return; for (const d of best.ds) placed.push(d); groups.push([best.cx, best.cy, tw / 2 + fs, best.ds]); letter(N.text, best.cx, best.cy, N.ang, fs, track, fill, halo, grade); };
    // realms are lettered from the level of the realm outward, known or not: a traveller has heard of them. Lands only once something of them is known.
    if (pps < 60 && o.realms !== false && !realmOn) for (const N of P.realmNames) { const fs = pps < 30 ? clamp(pps * Math.sqrt(N.size) * .075, 13, 22) : clamp(pps * Math.sqrt(N.size) * .04, 20, 30), k = knownRealm[N.id]; put(N, fs, fs * (pps < 30 ? .5 : .8), k ? (pps < 30 ? 'rgba(232,206,150,.7)' : 'rgba(226,198,138,.36)') : (pps < 30 ? 'rgba(201,174,124,.36)' : 'rgba(201,174,124,.24)'), null, false); }
    if (pps >= (realmOn ? 60 : 22)) for (const N of [...P.landNames].sort((a, b) => (b.id === mine) - (a.id === mine) || b.size - a.size)) if (knownLand[N.id]) { const big = clamp(.72 + Math.sqrt(N.size) * .075, .8, 1.4), fs = pps >= 120 ? 25 * big : pps >= 60 ? 17 * big : 12.5 * big, a = (N.id === mine ? .48 : .36) * (pps < 60 ? 1.2 : 1);
        put(N, fs, clamp((N.ext * 1.3 * z - fs * .74 * N.text.length) / Math.max(1, N.text.length - 1), fs * .3, fs * (pps >= 120 ? .8 : .6)), `rgba(239,226,198,${a.toFixed(2)})`, 'rgba(9,11,14,.42)', pps < 60, N.id === mine, W.lands[N.id].grade); } }

  // the ways, by kind: a road is a firm line, a track is dashed, a path is dotted, a ferry is dots set wide over the water
  const LINE = { road: [1.8, null], bridge: [1.8, null], track: [1.5, [6, 4.6]], ford: [1.5, [6, 4.6]], pass: [1.5, [6, 4.6]], path: [1.7, [.01, 4.4]], ferry: [1.9, [.01, 6.6]] };
  const TINTS = { now: '#f3dba4', done: 'rgba(222,198,146,.74)', known: 'rgba(201,164,103,.52)' };
  function trace(g, w) { const p = w.p; g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); }
  function roads(z, near, inView) { const u = 1 / z, pps = z * P.stride, wf = clamp(Math.pow(pps / 165, .4), .42, 1), far = pps < 30; ctx.lineJoin = ctx.lineCap = 'round';
    if (!far) for (const s of stubs) { const w = P.ways[s.id], e = W.edges[s.id]; if (!inView(w.box, 1)) continue; const fromA = e.a === s.from, len = Math.min(w.len * .42, P.stride * .5), a = along(w.p, w.L, fromA ? 0 : w.len, [0, 0, 0]), b = along(w.p, w.L, fromA ? len : w.len - len, [0, 0, 0]), gr = ctx.createLinearGradient(a[0], a[1], b[0], b[1]);
        gr.addColorStop(0, 'rgba(201,164,103,.42)'); gr.addColorStop(1, 'rgba(201,164,103,0)'); ctx.strokeStyle = gr; ctx.lineWidth = 1.4 * u * wf; ctx.setLineDash([.01, 4.4 * u * wf]); ctx.beginPath(); for (let d = 0; d <= len + .01; d += len / 6) { const p = along(w.p, w.L, fromA ? d : w.len - d, [0, 0, 0]); d ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke(); }
    const plain = pps < 60; for (const pass of [0, 1]) for (const g of groups) { const now = g.cls === 'now', main = g.kind === 'road' || g.kind === 'bridge'; if (plain && !now && !pass) continue; const st = LINE[g.kind] || LINE.path, k = now ? 1.5 : 1, wd = plain && !now ? (main ? 1.25 : far ? .6 : .8) : st[0] * k * wf;
        ctx.beginPath(); let any = false; for (const id of g.list) { const w = P.ways[id]; if (inView(w.box, 1)) { trace(ctx, w); any = true; } } if (!any) continue;
        if (!pass) { ctx.setLineDash([]); ctx.strokeStyle = g.cls === 'now' ? 'rgba(7,9,12,.72)' : 'rgba(7,9,12,.5)'; ctx.lineWidth = (wd + (g.cls === 'now' ? 3.4 : 2.4)) * u; ctx.stroke(); continue; }
        ctx.setLineDash(st[1] && !(plain && !now) ? st[1].map(d => d * u * wf * (now ? 1.2 : 1)) : []); ctx.strokeStyle = g.kind === 'ferry' && !now ? 'rgba(169,191,220,.7)' : plain && !now && !main ? 'rgba(201,164,103,.4)' : TINTS[g.cls]; ctx.lineWidth = wd * u;
        if (g.cls === 'now') { ctx.shadowColor = 'rgba(243,219,164,.55)'; ctx.shadowBlur = 7 * dpr; } ctx.stroke(); ctx.shadowBlur = 0; } ctx.setLineDash([]); }
  // the mark of a bridge (two bars along the way), of a ford (two bars across it), of a pass (a chevron)
  function marks(z, near, inView) { if (z * P.stride < 60) return; const s = clamp(near, .6, 1); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const g of groups) { if (g.kind !== 'bridge' && g.kind !== 'ford' && g.kind !== 'pass') continue; for (const id of g.list) { const w = P.ways[id]; if (!w.mark || !inView(w.box, 1)) continue; const x = SX(w.mark[0]), y = SY(w.mark[1]); ctx.save(); ctx.translate(x, y);
          for (const pass of [0, 1]) { ctx.strokeStyle = pass ? (g.cls === 'known' ? '#c9a467' : '#f3dba4') : 'rgba(7,9,12,.8)'; ctx.lineWidth = (pass ? 1.6 : 4.2) * s; ctx.beginPath();
            if (g.kind === 'pass') { ctx.moveTo(-5.5 * s, 1.5 * s - 7 * s); ctx.lineTo(0, -4.5 * s - 7 * s); ctx.lineTo(5.5 * s, 1.5 * s - 7 * s); }
            else { ctx.rotate(pass ? 0 : w.mark[2]); if (g.kind === 'bridge') for (const k of [-1, 1]) { ctx.moveTo(-7.5 * s, k * 5.6 * s); ctx.lineTo(-5 * s, k * 3.4 * s); ctx.lineTo(5 * s, k * 3.4 * s); ctx.lineTo(7.5 * s, k * 5.6 * s); } else for (const k of [-1, 1]) { ctx.moveTo(k * 2.4 * s, -4.6 * s); ctx.lineTo(k * 2.4 * s, 4.6 * s); } } ctx.stroke(); } ctx.restore(); } } }

  // the sites, by what is known of them
  function glyph(g, key, x, y, s, colour) { const G = GP[key]; if (!G) return; g.save(); g.translate(x - 12 * s, y - 12 * s); g.scale(s, s); if (G.line) { g.strokeStyle = colour; g.lineWidth = G.line; g.lineCap = g.lineJoin = 'round'; g.stroke(G.path); } else if (G.paths) { g.scale(1.5, 1.5); g.fillStyle = colour; for (const p of G.paths) g.fill(p, 'evenodd'); } else { g.fillStyle = colour; g.fill(G.path, 'evenodd'); } g.restore(); }
  const radius = (s, f) => { const k = K[s.id], key = k >= 2 ? signOf(s) : 'unknown'; return (key === 'unknown' ? 9.6 : s.kind === 'town' || s.kind === 'lord' ? 15.5 : 13.2) * f * (reach.has(s.id) ? 1.1 : 1); };
  function shape(g, x, y, r, sharp) { g.beginPath(); if (sharp) { const d = r * 1.18; g.moveTo(x, y - d); g.lineTo(x + d, y); g.lineTo(x, y + d); g.lineTo(x - d, y); g.closePath(); } else g.arc(x, y, r, 0, TAU); }
  // what has become of a site the player has been to, as a stud at its lower right: three dots (emptied, and quiet for now; they lie over the tick), a bright stud (something new, or someone else holding it)
  function stud(g, bx, by, br, what) { const lit = what !== 'quiet'; if (lit) br *= 1.08; g.beginPath(); g.arc(bx, by, br, 0, TAU); g.fillStyle = lit ? '#f3dba4' : '#1d2229'; g.fill(); g.strokeStyle = lit ? '#0b0d10' : '#6a717c'; g.lineWidth = lit ? 1.5 : 1; g.stroke();
    if (lit) { g.beginPath(); g.arc(bx, by, br * .42, 0, TAU); g.fillStyle = what === 'back' ? '#a8362c' : '#7a6238'; g.fill(); } else { g.fillStyle = '#b4b9c0'; for (const d of [-1, 0, 1]) { g.beginPath(); g.arc(bx + d * br * .5, by, Math.max(.7, br * .17), 0, TAU); g.fill(); } } }
  function sites(z, near, f, x0, y0, x1, y1) { const m = 40 / z, pps = z * P.stride, mid = pps < 60 && pps >= 30, far = pps < 30, labels = []; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (const s of shown) { if (s.x < x0 - m || s.x > x1 + m || s.y < y0 - m || s.y > y1 + m) continue; const k = K[s.id], can = reach.has(s.id), here = s.id === at, key = k >= 2 ? signOf(s) : 'unknown', tone = TONE[key] || 'calm', done = k >= 4, x = SX(s.x), y = SY(s.y), mark = key !== 'unknown' && (s.kind === 'town' || s.kind === 'lord');
      // far away a site is a point: only what is seen from afar, and what the player can reach, keeps its sign
      if (far) { const big = key !== 'unknown' && (s.kind === 'town' || s.kind === 'lord'), r = big ? (s.sub === 'city' ? 3.6 : s.sub === 'village' ? 2.1 : 2.8) : can || here ? 2.2 : 1.25;
        if (big || can || here) { shape(ctx, x, y, r + 1.6, s.kind === 'lord' && big); ctx.fillStyle = 'rgba(7,9,12,.8)'; ctx.fill(); }
        shape(ctx, x, y, r, s.kind === 'lord' && big); ctx.fillStyle = can || here ? '#f3dba4' : key === 'unknown' ? 'rgba(201,164,103,.55)' : big ? (done ? '#b9b3a4' : INK[tone]) : done ? 'rgba(160,166,176,.7)' : INK[tone]; ctx.globalAlpha = big || can || here || key === 'unknown' ? 1 : .8; ctx.fill(); ctx.globalAlpha = 1;
        if (s.sub === 'city' && big) { ctx.beginPath(); ctx.arc(x, y, r + 2.6, 0, TAU); ctx.strokeStyle = 'rgba(239,226,198,.7)'; ctx.lineWidth = 1; ctx.stroke(); if (s.name) labels.push([s, x, y, r + 1, can, done]); } continue; }
      if (mid && !can && !here && !mark && key === 'unknown') { ctx.fillStyle = 'rgba(7,9,12,.6)'; ctx.beginPath(); ctx.arc(x, y, 3.4, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(214,180,118,.75)'; ctx.beginPath(); ctx.arc(x, y, 1.9, 0, TAU); ctx.fill(); continue; }
      if (mid && !can && !here && !mark) { ctx.fillStyle = 'rgba(8,10,13,.7)'; ctx.beginPath(); ctx.arc(x, y, 4.4, 0, TAU); ctx.fill(); ctx.fillStyle = done ? '#7f8690' : INK[tone]; ctx.beginPath(); ctx.arc(x, y, 2.5, 0, TAU); ctx.fill(); continue; }
      const r = radius(s, f) * (done && !can && !here ? .84 : 1), sharp = tone === 'foe' && key !== 'unknown';
      shape(ctx, x, y, r + 3.2, sharp); ctx.fillStyle = 'rgba(7,9,12,.55)'; ctx.fill();
      shape(ctx, x, y, r, sharp); ctx.fillStyle = can || here ? '#1b2028' : done ? '#15181d' : '#12151a'; ctx.fill();
      ctx.strokeStyle = can || here ? '#e6c887' : done ? '#565c66' : key === 'unknown' ? 'rgba(214,180,118,.8)' : '#a88c57'; ctx.lineWidth = can || here ? 1.7 : 1.15; ctx.stroke();
      if ((s.kind === 'town' || s.kind === 'lord') && key !== 'unknown' && r > 9) { shape(ctx, x, y, r + 3, sharp); ctx.strokeStyle = can ? 'rgba(230,200,135,.6)' : done ? 'rgba(86,92,102,.7)' : 'rgba(168,140,87,.6)'; ctx.lineWidth = 1; ctx.stroke(); }
      const col = done && !here ? '#7f8690' : INK[tone];
      if (key === 'unknown') { ctx.font = `600 ${(r * 1.28).toFixed(1)}px Cinzel, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = can ? '#f6e9cb' : '#d9c69c'; ctx.fillText('?', x, y + r * .08); }
      else { ctx.globalAlpha = can || done || k >= 3 ? 1 : .86; glyph(ctx, key, x, y, r * (sharp ? .98 : 1.16) / 12 * .86, col); ctx.globalAlpha = 1; }
      if (done && r > 7 && !here) { const bx = x + r * .78, by = y + r * .74, br = Math.max(3.6, r * .36); ctx.beginPath(); ctx.arc(bx, by, br, 0, TAU); ctx.fillStyle = '#1d2229'; ctx.fill(); ctx.strokeStyle = '#6a717c'; ctx.lineWidth = 1; ctx.stroke(); glyph(ctx, 'tick', bx, by, br * 1.5 / 24, '#b4b9c0'); }
      if ((ST[s.id] === 'quiet' || ST[s.id] === 'new' || ST[s.id] === 'back') && r > 7 && !here) stud(ctx, x + r * .78, y + r * .74, Math.max(3.6, r * .36), ST[s.id]);
      // danger, for a fight the player knows of
      if (tone === 'foe' && key !== 'unknown' && !done && r > 7.5) { const d = clamp(s.danger | 0, 1, 3), ps = Math.max(2, r * .2), py = y - r * (sharp ? 1.18 : 1) - ps - 3; for (let i = 0; i < 3; i++) pip(ctx, x + (i - 1) * ps * 2.7, py, ps, i < d ? PIP[d - 1] : null, 1); }
      if (s.name && k >= 2 && (!mid || (s.kind === 'town' && s.sub !== 'village') || can || here)) labels.push([s, x, y, r, can, done]); }
    for (const [s, x, y, r, can, done] of labels) { const N = nameAt(s, r, f, done), fs = N.fs, lx = x + N.x, ly = y + N.y; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; if ('letterSpacing' in ctx) ctx.letterSpacing = (fs * .06).toFixed(2) + 'px';
      ctx.strokeStyle = 'rgba(8,10,13,.88)'; ctx.lineWidth = 3.4; ctx.strokeText(s.name, lx, ly); ctx.fillStyle = done ? '#a2a7ae' : can ? '#f6e9cb' : '#e3d5b6'; ctx.fillText(s.name, lx, ly); if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'; } }
  // the size of a site's name, and its middle in pixels from the middle of the site
  function nameAt(s, r, f, done) { const fs = (s.sub === 'city' ? 13.5 : s.kind === 'town' || s.kind === 'lord' ? 12 : 11) * clamp(f + .12, .78, 1); ctx.font = `600 ${fs.toFixed(1)}px Cinzel, serif`; const tw = ctx.measureText(s.name).width + fs * .06 * s.name.length, side = sideFor(s, r, tw, fs);
    return { fs, tw, x: side[0] * (r + 7 + tw / 2), y: side[1] * (r + 5 + fs * .62) + (TONE[signOf(s)] !== 'foe' ? 0 : side[1] > 0 ? r * .25 : side[1] < 0 && !done ? -r * .5 : 0) }; }
  // where a site's name stands: under it, unless a way or a neighbour is there; then over it, or beside it
  function sideFor(s, r, tw, fs) { const key = s.id + '|' + li; let b = labelSide.get(key); if (b) return b; const z = Z[li], near0 = z / Z[0], C = [[0, 1], [0, -1], [1, 0], [-1, 0]]; let bs = 1e9;
    for (const c of C) { const cx = c[0] * (r + 7 + tw / 2), cy = c[1] * (r + 5 + fs * .62), hw = tw / 2 + 4, hh = fs * .7 + 3; let sc = (c[1] === 1 ? 0 : c[1] === -1 ? .6 : 1) + (reach.has(s.id) && near0 >= .4 && (c[1] === -1 || c[0] === -1) ? 2.5 : 0);   // the number of a way out stands up and to the left of its site
      for (const k of s.edges) { const e = W.edges[k]; if (!K[e.a] || !K[e.b]) continue; const w = P.ways[k], rev = e.b === s.id; for (let d = 0; d <= Math.min(w.len, 110 / z); d += 6 / z) { const p = along(w.p, w.L, rev ? w.len - d : d, [0, 0, 0]), dx = (p[0] - s.x) * z - cx, dy = (p[1] - s.y) * z - cy; if (Math.abs(dx) < hw && Math.abs(dy) < hh) { sc += 2; break; } } }
      const bx = clamp(Math.floor(s.x / P.BK), 0, P.bw - 1), by = clamp(Math.floor(s.y / P.BK), 0, P.bh - 1); for (let j = Math.max(0, by - 1); j <= Math.min(P.bh - 1, by + 1); j++) for (let i = Math.max(0, bx - 1); i <= Math.min(P.bw - 1, bx + 1); i++) for (const id of P.buckets[j * P.bw + i]) { if (id === s.id || !K[id]) continue; const t = site(id), dx = (t.x - s.x) * z - cx, dy = (t.y - s.y) * z - cy; if (Math.abs(dx) < hw + 14 && Math.abs(dy) < hh + 14) sc += 3; }
      if (sc < bs) { bs = sc; b = c; } } labelSide.set(key, b); return b; }

  // ---- the promises held: the land that is searched, the sites that can hold what is lost, the way of the chosen promise, and a flag at every goal ----
  const WAYBLUE = '#a9c8e8', hueOf = p => p.offer ? '#e6c887' : WAYBLUE;
  // While an errand is being chosen (the board, the ledger) the rest of the map stands back: a veil lies over it, with holes round you, round every site the chosen
  // errand can lead to, and along the one way that is drawn. That way is a firm line, so that it is neither a border nor a path. No land is outlined: an outline reads as a way.
  const walkLine = (way, z) => { const q = [0, 0, 0]; oc.beginPath(); way.edges.forEach((k, i) => { const w = P.ways[k], rev = W.edges[k].b === way.sites[i], n = Math.max(6, Math.ceil(w.len * z / 14)); for (let j = 0; j <= n; j++) { along(w.p, w.L, rev ? w.len * (1 - j / n) : w.len * j / n, q); i || j ? oc.lineTo(SX(q[0]), SY(q[1])) : oc.moveTo(SX(q[0]), SY(q[1])); } }); };
  const wayOf = p => { const s = p.spots && p.spots.length ? p.spots.find(q => q.hot) || p.spots[0] : null, w = s ? s.way : p.way; return w && w.edges.length ? w : null; }, spotsOf = p => p.spots && p.spots.length ? p.spots.map(q => q.id) : p.to != null ? [p.to] : [];
  function veil(p, z) { oc.save(); oc.fillStyle = 'rgba(7,9,12,.56)'; oc.fillRect(0, 0, vw, vh); oc.globalCompositeOperation = 'destination-out'; const w = wayOf(p); if (w) { walkLine(w, z); for (let d = 92; d >= 20; d -= 6) { oc.lineWidth = d; oc.strokeStyle = 'rgba(0,0,0,.13)'; oc.stroke(); } }
    for (const id of [at, ...spotsOf(p)]) { const s = site(id), x = SX(s.x), y = SY(s.y), g = oc.createRadialGradient(x, y, 18, x, y, 92); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); oc.fillStyle = g; oc.fillRect(x - 92, y - 92, 184, 184); } oc.restore(); }
  function goals(z, near, f) { if (!promises.length) return; const on = promises.find(p => p.chosen), plan = promises.some(p => p.text);
    if (plan && on) veil(on, z);
    if (on) { const w = wayOf(on); if (w) { const wd = clamp(near, .55, 1); walkLine(w, z); oc.strokeStyle = 'rgba(7,9,12,.78)'; oc.lineWidth = 8.4 * wd; oc.stroke(); oc.strokeStyle = hueOf(on); oc.lineWidth = 3.6 * wd; oc.stroke(); } }
    for (const p of promises) if (!plan || p === on) for (const id of spotsOf(p).length ? spotsOf(p) : p.maybe || []) { if (id === at || (!plan && p.to != null)) continue; const s = site(id), x = SX(s.x), y = SY(s.y), r = Math.max(radius(s, f), 6) + (plan ? 6 : 4), hot = plan && p.spots && p.spots.some(q => q.hot && q.id === id); oc.beginPath(); oc.arc(x, y, r, 0, TAU);
        if (plan) { oc.fillStyle = p.offer ? 'rgba(230,200,135,.2)' : 'rgba(169,200,232,.2)'; oc.fill(); } oc.strokeStyle = 'rgba(7,9,12,.8)'; oc.lineWidth = plan ? 7 : 3.8; oc.stroke(); oc.strokeStyle = hueOf(p); oc.lineWidth = plan ? hot ? 4 : 3 : 1.6; oc.stroke(); } }
  // A flag with the days left stands beside its goal, on the side where it covers least: not the sign and the name of the goal, and as little as can be
  // of the sites around it, their names, and the marker of the player. Two flags of one goal stand in one column. Out of sight a flag stands at the edge
  // of the map, with a point towards its goal
  const FLAG = { h: 19, step: 21, sides: ['ur', 'ul', 'dr', 'dl', 'r', 'l'] };
  // the boxes that are drawn at this level around a point of the map, each in pixels from that point: [left, top, right, bottom, how much it matters]
  function drawnAround(wx, wy, dy, own, all) { const z = Z[li], near = z / Z[0], f = clamp(Math.pow(near, .55), .42, 1.15), pps = z * P.stride, far = pps < 30, mid = pps < 60 && !far, out = [];
    for (const s of shown) { const x = (s.x - wx) * z, y = (s.y - wy) * z - dy; if (all ? Math.abs(x) > vw / 2 + 120 || Math.abs(y) > vh / 2 + 80 : Math.abs(x) > 260 || Math.abs(y) > 160) continue; const k = K[s.id], can = reach.has(s.id), here = s.id === at, known = k >= 2, big = known && (s.kind === 'town' || s.kind === 'lord'), done = k >= 4, foe = known && TONE[signOf(s)] === 'foe', m = s === own ? 6 : 1;
      const full = !far && (!mid || can || here || big), r = far ? (big ? 3.6 : 2) : full ? radius(s, f) * (done && !can && !here ? .84 : 1) : 4.4, e = full ? (r + 3) * (foe ? 1.18 : 1) : r + 1.6; out.push([x - e, y - e - (full && foe && !done ? r * .5 + 3 : 0), x + e, y + e, m]);
      if (here) out.push([x - 9, y - 54, x + 27, y, 1.5]); if (can && near >= .4) out.push([x - r * .86 - 14, y - r * .86 - 14, x - r * .86, y - r * .86, 2]);
      if (s.name && known && (far ? s.sub === 'city' : !mid || (s.kind === 'town' && s.sub !== 'village') || can || here)) { const N = nameAt(s, far ? r + 1 : r, f, done); out.push([x + N.x - N.tw / 2 - 3, y + N.y - N.fs * .7, x + N.x + N.tw / 2 + 3, y + N.y + N.fs * .7, m, 1]); } } return out; }   // the sixth: this box is lettering
  // the box of the flags on one side of a goal of the radius r, in pixels from its middle, and the two ends of the pole
  function flagBox(side, r, w, h) { const k = r * .72; if (side === 'r' || side === 'l') { const d = r + 11; return side === 'r' ? { x: d, y: -h / 2, pole: [r + 2, 0, d, 0] } : { x: -d - w, y: -h / 2, pole: [-r - 2, 0, -d, 0] }; }
    const q = side[1] === 'r' ? 1 : -1, x = q > 0 ? k + 1 : -k - 1 - w, up = side[0] === 'u', y = up ? -k - 9 - h : k + 9; return { x, y, pole: up ? [q * k, -k, q * k, y] : [q * k, k, q * k, y + h] }; }
  function flags(near, f) { if (!promises.length) return; const me0 = site(at), rows = new Map(), put = [[SX(me0.x) - 14, SY(me0.y) - 54, SX(me0.x) + 27, SY(me0.y) + 14]], [cw, chh] = (o.cover && o.cover()) || [0, 0], over = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1])); oc.font = '600 11px Cinzel, serif';
    const plan = promises.some(p => p.text), all = promises.flatMap(p => p.chosen && p.spots && p.spots.length ? p.spots.map(q => Object.assign({}, p, { to: q.id, maybe: null, text: q.text })) : [plan && !p.chosen ? Object.assign({}, p, { text: p.short || p.text, dim: true }, p.spots && p.spots.length ? { to: p.spots[0].id, maybe: null } : null) : p]);
    for (const p of all) { const s = p.to != null ? site(p.to) : null, m = !s && p.maybe && p.maybe.length ? p.maybe.map(site) : null, N = m ? { id: p.land, x: m.reduce((a, q) => a + q.x, 0) / m.length, y: Math.min(...m.map(q => q.y)) } : !s && p.land != null ? P.landNames.find(n => n.id === p.land) : null; if (!s && !N) continue;
      const key = s ? 's' + s.id : 'l' + N.id, txt = p.text || (p.left == null ? p.flag || 'A promise' : p.left === 1 ? '1 day' : p.left + ' days'), G = rows.get(key) || { s, g: s || N, dy: m ? -26 : 0, list: [], w: 0 }; rows.set(key, G); const w = Math.ceil(oc.measureText(txt).width) + 16; G.list.push([p, txt, w]); G.w = Math.max(G.w, w); }
    const plate = (p, txt, bx, by, w) => { const h = FLAG.h, bg = p.offer ? (p.chosen ? '#e6c887' : '#1b1812') : p.late ? '#5d211b' : p.chosen ? '#1c2c3b' : '#141a21', line = p.late && !p.offer ? '#e0776a' : hueOf(p); bx = Math.round(bx) + .5; by = Math.round(by) + .5; oc.beginPath(); oc.rect(bx, by, w, h); oc.strokeStyle = 'rgba(7,9,12,.8)'; oc.lineWidth = 4; oc.stroke(); oc.fillStyle = bg; oc.fill(); oc.strokeStyle = line; oc.lineWidth = p.chosen ? 1.6 : 1; oc.stroke();
      oc.font = '600 11px Cinzel, serif'; oc.fillStyle = p.offer ? (p.chosen ? '#17130a' : '#f0ddb0') : p.late ? '#ffd9d0' : p.chosen ? '#eaf3fc' : '#cfe0f0'; oc.textAlign = 'center'; oc.textBaseline = 'middle'; oc.fillText(txt, bx + w / 2, by + h / 2 + 1); };
    for (const { s, g, dy, list, w: W1 } of rows.values()) { const x0 = SX(g.x), y0 = SY(g.y) + dy, r = s ? Math.max(radius(s, f), 6) + 2 : 0, H = list.length * FLAG.step - 2, first = list[0][0], line = first.late && !first.offer ? '#e0776a' : hueOf(first);
      if (!((x0 < cw + W1 / 2 && y0 < chh + 30) || x0 < 26 || y0 < 40 || x0 > vw - 26 || y0 > vh - 26)) {   // in sight
        const there = drawnAround(g.x, g.y, dy, s); let best = null, bs = 1e9; FLAG.sides.forEach((side, i) => { const B = flagBox(side, r, W1, H), b = [B.x - 2, B.y - 2, B.x + W1 + 2, B.y + H + 2], at0 = [b[0] + x0, b[1] + y0, b[2] + x0, b[3] + y0]; let c = i * 12; for (const t of there) c += over(b, t) * t[4]; for (const q of put) c += over(at0, q) * 4;
          c += ((b[2] - b[0]) * (b[3] - b[1]) - over(at0, [4, 4, vw - 4, vh - 4])) * 6 + over(at0, [0, 0, cw + 4, chh + 4]) * 6; if (c < bs) { bs = c; best = B; } });
        put.push([x0 + best.x, y0 + best.y, x0 + best.x + W1, y0 + best.y + H]); const [ax, ay, ex, ey] = best.pole; oc.beginPath(); oc.moveTo(x0 + ax, y0 + ay); oc.lineTo(x0 + ex, y0 + ey); oc.strokeStyle = 'rgba(7,9,12,.8)'; oc.lineWidth = 4; oc.stroke(); oc.strokeStyle = line; oc.lineWidth = 1.8; oc.stroke();
        list.forEach(([p, txt, w], i) => plate(p, txt, x0 + (best.x < 0 ? best.x + W1 - w : best.x), y0 + best.y + i * FLAG.step, w)); continue; }
      for (const [p, txt, w] of list) { if (p.dim) continue; const h = FLAG.h, ang = Math.atan2(y0 - vh / 2, x0 - vw / 2), cx = clamp(x0, w / 2 + 26, vw - w / 2 - 26); let cy = clamp(y0, cx - w / 2 < cw + 20 ? chh + 34 : cx + w / 2 > vw - 90 ? 116 : 34, cx + w / 2 > vw - 340 ? vh - 98 : vh - 74), n = 0; const box = () => [cx - w / 2 - 2, cy - h / 2 - 2, cx + w / 2 + 2, cy + h / 2 + 2]; while (n++ < 6 && put.some(q => over(box(), q) > 0)) cy += y0 > vh / 2 ? -h - 4 : h + 4; put.push(box());
        const ex = cx + Math.cos(ang) * (w / 2 + 12), ey = cy + clamp(Math.sin(ang) * (h / 2 + 12), -h / 2 - 11, h / 2 + 11); oc.save(); oc.translate(ex, ey); oc.rotate(ang); oc.beginPath(); oc.moveTo(6, 0); oc.lineTo(-4, -5); oc.lineTo(-4, 5); oc.closePath(); oc.fillStyle = p.late && !p.offer ? '#e0776a' : hueOf(p); oc.strokeStyle = 'rgba(7,9,12,.85)'; oc.lineWidth = 3; oc.stroke(); oc.fill(); oc.restore(); plate(p, txt, cx - w / 2, cy - h / 2, w); } } }

  // ---- what changes with the pointer is drawn on a sheet of its own: the chosen site, its way, the numbers of the ways out ----
  function over() { const z = cam.z, near = z / Z[0], f = clamp(Math.pow(near, .55), .42, 1.15); oc.setTransform(dpr, 0, 0, dpr, 0, 0); oc.clearRect(0, 0, vw, vh); oc.lineJoin = oc.lineCap = 'round'; const lightS = hover || point || sel;
    goals(z, near, f);
    for (const s of [sel, hover || point]) { if (!s || s.id === at) continue; const w = reach.get(s.id); if (w) { const W2 = P.ways[w.edge.id], rev = w.edge.b === at, d0 = Math.min(W2.len * .3, (radius(site(at), f) + 3) / z), d1 = W2.len - Math.min(W2.len * .3, (radius(s, f) + 6) / z), q = [0, 0, 0]; oc.beginPath(); for (let k = 0; k <= 24; k++) { const d = d0 + (d1 - d0) * k / 24; along(W2.p, W2.L, rev ? W2.len - d : d, q); k ? oc.lineTo(SX(q[0]), SY(q[1])) : oc.moveTo(SX(q[0]), SY(q[1])); } oc.strokeStyle = 'rgba(7,9,12,.7)'; oc.lineWidth = 7; oc.stroke(); oc.strokeStyle = '#fff1cc'; oc.lineWidth = 3.2; oc.shadowColor = 'rgba(255,236,190,.8)'; oc.shadowBlur = 10; oc.stroke(); oc.shadowBlur = 0; } }
    for (const s of [sel, hover || point]) { if (!s) continue; const x = SX(s.x), y = SY(s.y), r = Math.max(radius(s, f), 6), sharp = K[s.id] >= 2 && TONE[signOf(s)] === 'foe' && near >= .4; shape(oc, x, y, r + 5.5, sharp); oc.strokeStyle = s === sel ? '#fff1cc' : 'rgba(255,241,204,.75)'; oc.lineWidth = s === sel ? 2.2 : 1.6; oc.stroke(); }
    if (lightS && lightS.id !== at) { const w = reach.get(lightS.id); if (w) { const W2 = P.ways[w.edge.id], m = along(W2.p, W2.L, W2.len / 2, [0, 0, 0]), txt = days(w.edge.days); oc.font = '600 11px Cinzel, serif'; const tw = oc.measureText(txt).width + 30, x = SX(m[0]), y = SY(m[1]); oc.fillStyle = '#12151a'; oc.strokeStyle = '#e6c887'; oc.lineWidth = 1; oc.beginPath(); oc.rect(Math.round(x - tw / 2) + .5, Math.round(y - 11) + .5, Math.round(tw), 21); oc.fill(); oc.stroke();
        glyph(oc, 'days', x - tw / 2 + 12, y, 12 / 24, '#e6c887'); oc.fillStyle = '#f6e9cb'; oc.textAlign = 'left'; oc.textBaseline = 'middle'; oc.fillText(txt, x - tw / 2 + 21, y + .5); } }
    if (near >= .4 && !trip && !promises.some(p => p.text)) for (const w of ways) { if (w.n > 9) continue; const s = w.site, r = radius(s, f), x = Math.round(SX(s.x) - r * .86 - 7), y = Math.round(SY(s.y) - r * .86 - 7); oc.fillStyle = '#0f1115'; oc.strokeStyle = 'rgba(230,200,135,.75)'; oc.lineWidth = 1; oc.beginPath(); oc.rect(x - 6.5, y - 6.5, 13, 13); oc.fill(); oc.stroke(); oc.fillStyle = '#e6c887'; oc.font = '600 9.5px Cinzel, serif'; oc.textAlign = 'center'; oc.textBaseline = 'middle'; oc.fillText(String(w.n), x, y + .5); }
    flags(near, f);
    const s = meAt || site(at), x = SX(s.x), y = SY(s.y); me.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; me.style.visibility = x < -40 || y < -40 || x > vw + 40 || y > vh + 60 ? 'hidden' : 'visible'; }

  // ---- time: glides of the view, the marker on its way, the clearing of the dark ----
  function tick() { if (!raf && !dead) raf = requestAnimationFrame(step2); }
  function step2(now) { raf = 0; if (dead) return; let more = false;
    if (anim) { const t = clamp((now - anim.t0) / anim.dur, 0, 1), e = 1 - Math.pow(1 - t, 3), A = anim; cam.z = Math.exp(mix(Math.log(A.from.z), Math.log(A.to.z), e)); if (A.pin) { cam.x = A.pin.wx - A.pin.ox / cam.z; cam.y = A.pin.wy - A.pin.oy / cam.z; } else { cam.x = mix(A.from.x, A.to.x, e); cam.y = mix(A.from.y, A.to.y, e); } hold(); dirty = true; if (t >= 1) anim = null; else more = true; }
    if (trip) { const t = clamp((now - trip.t0) / trip.dur, 0, 1), e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, w = trip.w, p = along(w.p, w.L, trip.rev ? w.len * (1 - e) : w.len * e, [0, 0, 0]); meAt = { x: p[0], y: p[1] }; if (trip.follow) { cam.x = mix(trip.cx, trip.to.x, e); cam.y = mix(trip.cy, trip.to.y, e); hold(); } dirty = true; if (t >= 1) { const done = trip.done; trip = null; meAt = null; done(); } else more = true; }
    if (dirty) { dirty = false; draw(); if (dirty) more = true; } if (more) tick(); else if (!ahead) ahead = setTimeout(prefetch, 80); }
  // while nothing moves, the squares of the levels next to this one are painted ahead, a few at a time, so that zooming finds them ready
  let ahead = 0;
  function prefetch() { ahead = 0; if (dead || anim || trip || drag || want.length || dirty) return; const t0 = performance.now();
    for (const lv of [li + 1, li - 1]) { if (lv < 0 || lv >= Z.length) continue; const ppc = Z[lv] * dpr, ox = cv.width / 2 - cam.x * ppc, oy = cv.height / 2 - cam.y * ppc;
      for (let ty = Math.floor(-oy / TILE); ty <= Math.floor((cv.height - oy) / TILE); ty++) for (let tx = Math.floor(-ox / TILE); tx <= Math.floor((cv.width - ox) / TILE); tx++) for (const kind of litTile(ppc, tx, ty) ? ['d', 'g'] : ['d']) { const key = tkey(kind, ppc, tx, ty); if (tiles.has(key)) continue;
          const t1 = performance.now(), c = kind === 'g' ? paintGround(P, ppc, dpr, tx, ty) : paintDark(P, ppc, dpr, tx, ty, o.shores), dt = performance.now() - t1, m = meter[kind]; m.n++; m.ms += dt; if (dt > m.max) m.max = dt; tiles.set(key, { c, used: frame });
          if (performance.now() - t0 > 7) { ahead = setTimeout(prefetch, 50); return; } } } }
  const redraw = () => { dirty = true; tick(); }, relight = () => { over(); };

  // ---- the panel: what is known of one site, in plain words ----
  const cap = t => { t = String(t == null ? '' : t); return t.charAt(0).toUpperCase() + t.slice(1); }, row = (k, v, c) => `<div class="mv-row ${c || ''}"><span>${k}</span><b>${v}</b></div>`, pips = d => `<i class="mv-pips d${d}">${[0, 1, 2].map(i => `<s class="${i < d ? 'on' : ''}"></s>`).join('')}</i>`;
  const titleOf = (s, D) => (D && D.title) || (K[s.id] >= 2 && s.name) || SIGN[K[s.id] >= 2 ? signOf(s) : 'unknown'][0];
  const grade = (d, tip) => `${pips(d)} <span class="mv-grade${tip ? ' term' : ''}"${tip || ''}>${DANGER[d]}</span>`;
  function panel() { const tP = performance.now(), s = hover || point || sel || site(at), k = K[s.id], here = s.id === at, w = reach.get(s.id), done = k >= 4, key = k >= 2 ? signOf(s) : 'unknown', tone = TONE[key], D = (o.describe && o.describe(s)) || {}, L = W.lands[s.land], R = s.realm >= 0 ? W.realms[s.realm] : null;
    const landName = (D.land && D.land.name) || (L && L.name) || '', landKind = D.land && D.land.kind, label = here ? 'Where you stand' : w ? (done ? 'You have been here' : 'A way leads here') : done ? 'You have been here' : k >= 2 ? 'Known to you' : 'Seen from afar';
    let h = `<div class="mv-head">${D.picture ? `<div class="mv-pic" style="background-image:url('${esc(D.picture)}')"></div>` : ''}<div class="mv-title"><span class="mv-badge t-${tone}${done ? ' done' : ''}">${svgGlyph(key === 'unknown' ? '' : key)}</span><div><div class="t-label">${label}</div><h2>${esc(titleOf(s, D))}</h2><div class="mv-kind">${esc(D.kind || (k >= 2 && s.name ? SIGN[key][0] : cap(landName)))}</div></div></div></div><div class="mv-body">`;
    const say = D.text || (here ? '' : done ? 'You have dealt with this site. You pass through it freely, and the days still pass.' : SIGN[key][1]); if (say) h += D.said || `<p class="mv-say">${esc(say)}</p>`;
    if (here && o.status) h += `<div class="mv-status">${o.status()}</div>`;
    if (!here) { if (w) h += row('The way there', `${svgGlyph('days')} ${esc(RD ? RD.say(w.edge, WAYSAY[w.edge.kind] || WAY[w.edge.kind] || 'A way') : WAYSAY[w.edge.kind] || WAY[w.edge.kind] || 'A way')} · ${days(w.edge.days)}`, 'way');
      if (tone === 'foe' && key !== 'unknown' && !done) h += row('Danger', grade(clamp(s.danger | 0, 1, 3), D.dangerTip), 'd' + s.danger); if (k === 3 && s.prize != null && tone === 'foe') h += row('Prize', PRIZE[clamp(s.prize | 0, 0, 4)], 'p' + s.prize); }
    if (D.rows) for (const r of D.rows) h += row(esc(r[0]), r[1]);
    h += row('Land', esc(cap(landName)) + (landKind ? ` <i>${esc(landKind)}</i>` : '')) + (L && L.grade ? row('The land is', grade(L.grade, D.land && D.land.tip), 'd' + L.grade) : '') + row('Realm', R ? `<span class="mv-realm${D.realmTip ? ' term' : ''}"${D.realmTip || ''}>${esc(cap(D.realm || R.name))}</span>` + (R.ruler ? ` <i>${esc(R.ruler)}</i>` : '') : 'No lord’s land');
    if (D.realmRows) for (const r of D.realmRows) h += row(r[0], r[1]);
    if (D.people) h += `<p class="mv-people">${D.people}</p>`;
    if (D.law) h += `<div class="mv-law"><div class="t-label">The law of the land</div><b><span${D.law.tip ? ` class="term"${D.law.tip}` : ''}>${esc(D.law.name)}</span></b>${D.law.html || `<p>${esc(D.law.text)}</p>`}</div>`;
    if (D.holds && D.holds.length && !here) h += `<div class="mv-holds"><div class="t-label">What it holds</div>${D.holds.map(x => `<div class="${x.good ? 'good' : ''}"><b>${esc(x.name)}</b><span>${esc(x.text || '')}</span></div>`).join('')}</div>`;
    if (D.notes) h += D.notes.map(x => `<div class="mv-note ${x.good ? 'good' : x.bad ? 'bad' : ''}">${x.html || esc(x.text)}</div>`).join('');
    if (here) h += `<div class="mv-list"><div class="t-label">${ways.length === 1 ? 'One way leads on' : ways.length + ' ways lead on'}</div>${ways.map(x => { const kk = K[x.site.id], ky = kk >= 2 ? signOf(x.site) : 'unknown', dn = kk >= 4, Dx = (o.describe && kk >= 2 && o.describe(x.site)) || null;
        return `<button type="button" class="mv-way t-${TONE[ky]}${dn ? ' done' : ''}" data-id="${x.site.id}"><kbd>${x.n < 10 ? x.n : ''}</kbd>${svgGlyph(ky === 'unknown' ? '' : ky)}<span><b>${esc(titleOf(x.site, Dx))}</b><i>${esc(WAY[x.edge.kind] || 'Way')} · ${days(x.edge.days)}${dn ? ' · dealt with' : ''}${TONE[ky] === 'foe' && ky !== 'unknown' && !dn ? ' · ' + DANGER[clamp(x.site.danger | 0, 1, 3)].toLowerCase() : ''}</i>${(begins.get(x.site.id) || []).map(p => `<em class="mv-goal">${svgGlyph('flag')}${esc(p.label || p.title)}</em>`).join('')}</span></button>`; }).join('')}</div>`;
    h += `</div><div class="mv-foot">`;
    if (here) { const c = D.camp || {}; if (!c.off && o.onCamp) h += `<button type="button" class="btn quiet" data-do="camp">${esc(c.label || 'Make camp')}</button>`; if (c.hint) h += `<div class="mv-hint">${esc(c.hint)}</div>`; }
    else if (w) { const g = D.go || {}; h += `<button type="button" class="btn" data-do="go">${esc(g.label || (done ? 'Pass through' : 'Travel here') + ' · ' + days(w.edge.days))}</button><div class="mv-hint">${esc(g.hint || (s === sel ? 'Enter, or click the site twice.' : 'Click to choose this site.'))}</div>`; }
    else h += `<div class="mv-hint">No way leads there from where you stand.</div>`;
    if (D.banner) h = h.replace('<div class="mv-head">', () => `<div class="mv-head pic"><div class="mv-banner">${D.banner}</div>`);   // the page's picture of the place lies behind the name of the site, always, and fades into the panel
    side.innerHTML = h + `</div>`; { const dt = performance.now() - tP, m = meter.panel; m.n++; m.ms += dt; if (dt > m.max) m.max = dt; } }
  function showSigns(on) { if (on == null) on = legend.hidden; legend.hidden = !on; if (!on) return; const S = ['fight', 'elite', 'lord', 'event', 'door', 'cache', 'healer', 'rest', 'smith', 'trader', 'trainer', 'shrine', 'village', 'town', 'city', 'bridge', 'ford', 'ferry', 'pass'], dash = Object.assign(W.roads ? { great: '' } : {}, { road: '', track: '6 4.6', path: '.01 4.4', ferry: '.01 6.6' });
    legend.innerHTML = `<header><h2>The signs of the map</h2><button type="button" class="btn quiet" data-do="signs">Close</button></header><div class="mv-lg"><section><div class="t-label">Sites</div><div class="mv-lg-grid"><div><span class="mv-badge t-calm">${svgGlyph('')}</span><b>Unknown</b><i>Something is here.</i></div>${S.map(k => `<div><span class="mv-badge t-${TONE[k]}">${svgGlyph(k)}</span><b>${esc(SIGN[k][0].replace(/^An? /, '').replace(/^./, c => c.toUpperCase()))}</b><i>${esc(SIGN[k][1])}</i></div>`).join('')}
      <div><span class="mv-badge t-calm done">${svgGlyph('tick')}</span><b>Dealt with</b><i>You pass through freely.</i></div><div><span class="mv-badge mv-lg-flag">${svgGlyph('flag')}</span><b>A promise</b><i>A flag at the place where you can keep it.</i></div></div></section>
      <section><div class="t-label">Danger</div><div class="mv-lg-ways mv-lg-danger">${[1, 2, 3].map(d => `<div><span class="mv-lg-pips">${pips(d)}</span><b>${DANGER[d]}</b><i>${esc((o.grades && o.grades[d]) || '')}</i></div>`).join('')}</div><p>The marks stand under the name of a land and over a fight you know of.</p>
      <div class="t-label mv-lg-next">Ways</div><div class="mv-lg-ways">${Object.keys(dash).map(k => `<div><svg viewBox="0 0 64 10"><path d="M3 5h58" stroke-dasharray="${dash[k]}" class="${k}"/>${k === 'great' ? '<path d="M3 5h58" class="bed"/>' : ''}</svg><b>${WAY[k]}</b><i>${k === 'great' ? 'A made road between the cities. A day on it carries furthest.' : k === 'road' ? (W.roads ? 'A made road. It crosses rivers by bridges.' : 'The quickest way. It crosses rivers by bridges.') : k === 'track' ? 'Rougher going. It crosses rivers at fords and ranges by passes.' : k === 'path' ? 'A footpath: the slowest way over land.' : 'A boat over the water. It takes days.'}</i></div>`).join('')}${W.roads ? '<div><svg viewBox="0 0 64 10"><path d="M3 5h58" stroke-dasharray="8 5 0.01 5" class="border"/></svg><b>Border</b><i>Where one realm ends and the next begins. Realms (R) shows who holds what.</i></div>' : ''}</div>
      <p>Ways from where you stand are drawn brightest, and the panel says how many days each takes. A way that fades into the dark leads to a site you have not seen.${W.roads ? ' The days of a way follow its length, the class of the road, and the ground it crosses. Two faint broken lines are an old road that nobody keeps: no way runs along it. The small drawings by the roads (a gallows, a cairn, standing stones) are marks of the country and hold nothing.' : ''}</p></section></div>`; }

  // ---- sites the player comes back to (state(site), at the head of this file). These lie over learn(), panel() and showSigns(), whose own lines stay as they are ----
  { const learnt = learn, panelled = panel, signed = showSigns, WORD = { quiet: ' · emptied', new: ' · something new', back: ' · held again' };
    learn = () => { learnt(); const fn = o.state || view.state; for (const s of W.sites) { ST[s.id] = fn && K[s.id] >= 4 ? fn(s) || '' : ''; if (LIVE[ST[s.id]]) K[s.id] = 3; } };   // after the ways and the cleared ground, which go by where the player has been
    panel = () => { panelled(); { const fn = o.dress || view.dress; if (fn) fn(side, hover || point || sel || site(at)); } 
      for (const b of side.querySelectorAll('.mv-way[data-id]')) { const w = WORD[ST[+b.dataset.id]], i = w && b.querySelector('span > i'); if (i) i.textContent = i.textContent.replace(' · dealt with', '') + w; } };
    const row = (cls, name, text) => `<div><span class="mv-badge mv-lg-stud ${cls}"><i></i></span><b>${name}</b><i>${text}</i></div>`;
    showSigns = on => { signed(on); const last = !legend.hidden && legend.querySelector('.mv-lg-grid > div:last-child'); if (last) last.insertAdjacentHTML('beforebegin', row('quiet', 'Emptied', 'Its enemy is beaten. Someone else may take it.') + row('new', 'Something new', 'New offers, a new board, or a site held again.')); }; }

  // ---- the days a way takes this character (days(edge), given at mount or set later as view.days: a mount, a guide). It lies over learn(), whose own lines stay as they are ----
  { const learnt = learn; learn = () => { learnt(); const fn = o.days || view.days; if (fn) for (const w of ways) { const d = fn(w.edge); if (d !== w.edge.days) w.edge = Object.assign({}, w.edge, { days: d }); } }; }

  // ---- the laws of the lands. Every kind of land has a law, and every law a symbol (kit.js, Kit.lawPaths: drawn on a field of 16). The words come from the page:
  // o.lawWords or view.lawWords, { <kind of land>: { name, lawName, lawShort } }, else the run's own data. The symbol stands before the name of its land on the map.
  // "Laws" beside "Realms" (L) marks every land the player knows of with the symbol of its law and lists the laws: symbol, name, one line. In the panel the law of
  // the land carries its symbol, and a way that leads into a land under another law says "law changes". These lie over letter(), names(), panel() and realms(),
  // whose own lines stay as they are.
  let lawsOn = false; const lawKeys = e => { if (dead || !el.isConnected || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '')) return; if (e.key === 'l' || e.key === 'L') laws(); };
  function laws() { /* set below, where the map has laws to show */ }
  { const LP = (root.Kit && root.Kit.lawPaths) || {}, words0 = () => o.lawWords || view.lawWords || (root.Run && root.Run.D && root.Run.D.places) || {}, drawn = {}, shape = k => drawn[k] || (drawn[k] = (LP[k] || []).map(d => new Path2D(d)));
    // EXPANSION 3R: a kind of land has two laws, and W.second (the ids of the lands under their second one) says which holds where. The second goes by the key <kind>-2, among the symbols and in the words
    const words = () => { const P = words0(), l = {}; for (const k of Object.keys(P)) { l[k] = P[k]; if (W.second && P[k] && P[k].second) l[k + '-2'] = Object.assign({ name: P[k].name }, P[k].second); } return l; };
    const kindOf = id => { const l = W.lands[id], k = !l ? null : W.second && W.second.includes(id) && LP[l.kind + '-2'] ? l.kind + '-2' : l.kind; return k && LP[k] ? k : null; }, byText = new Map(P.landNames.map(N => [N.text, N.id])), ic = k => root.Kit && root.Kit.icon ? root.Kit.icon('law-' + k) : '';
    // the law in one line of plain words, from its short form in lines
    const plain = t => String(t || '').replace(/\*\*|_/g, '').replace(/\[([+-]?\d+)!?\]/g, '$1').split('\n').map(l => l.replace(/^> /, '').trim()).filter(Boolean).map((l, i) => i ? l[0].toUpperCase() + l.slice(1) : l).join('. ') + '.';
    // one symbol on the canvas: (x, y) its middle, in the frame the canvas has at this moment
    const sym = (k, x, y, sz, fill, halo) => { ctx.save(); ctx.translate(x - sz / 2, y - sz / 2); ctx.scale(sz / 16, sz / 16); ctx.lineJoin = 'round'; for (const p of shape(k)) { if (halo) { ctx.strokeStyle = halo; ctx.lineWidth = Math.max(1.6, 40 / sz); ctx.stroke(p); } } ctx.fillStyle = fill; for (const p of shape(k)) ctx.fill(p, 'evenodd'); ctx.restore(); };
    // before the name of a land: the name moves half the symbol's room along its line, so that the two together lie where the name alone would
    const lettered = letter; letter = (text, x, y, ang, fs, track, fill, halo, grade) => { const id = grade ? byText.get(text) : null, k = id != null ? kindOf(id) : null; if (!k) return lettered(text, x, y, ang, fs, track, fill, halo, grade);
      const sz = fs * (lawsOn ? 1.5 : 1.08), gap = fs * .5, dx = (sz + gap) / 2, tw = lettered(text, x + Math.cos(ang) * dx, y + Math.sin(ang) * dx, ang, fs, track, fill, halo, grade), u = -tw / 2 - gap / 2, v = tw * .021 - fs * .04;
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang); if (lawsOn) { ctx.beginPath(); ctx.arc(u, v, sz * .82, 0, TAU); ctx.fillStyle = 'rgba(11,13,17,.9)'; ctx.fill(); ctx.strokeStyle = 'rgba(214,178,110,.9)'; ctx.lineWidth = 1.4; ctx.stroke(); }
      sym(k, u, v, sz, lawsOn ? '#f0dba6' : 'rgba(226,196,132,.86)', lawsOn ? null : 'rgba(9,11,14,.6)'); ctx.restore(); return tw + sz + gap; };
    // far out, where no land is named: in the view of the laws every known land still shows the symbol of its law
    const named = names; names = (z, near, boxes) => { named(z, near, boxes); if (!lawsOn || z * P.stride >= 22) return; const known = new Uint8Array(W.lands.length); for (const s of shown) if (s.land >= 0 && s.land < known.length) known[s.land] = 1; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (const N of P.landNames) { const k = known[N.id] ? kindOf(N.id) : null; if (!k) continue; const x = SX(N.x), y = SY(N.y); if (x < -30 || x > vw + 30 || y < -30 || y > vh + 30) continue; ctx.beginPath(); ctx.arc(x, y, 11.5, 0, TAU); ctx.fillStyle = 'rgba(11,13,17,.9)'; ctx.fill(); ctx.strokeStyle = 'rgba(214,178,110,.9)'; ctx.lineWidth = 1.2; ctx.stroke(); sym(k, x, y, 15, '#f0dba6', null); } };
    if (Object.keys(LP).length) { const rb = el.querySelector('[data-do="realms"]'), list = document.createElement('div'); list.className = 'mv-lawkey'; list.hidden = true; map.appendChild(list);
      if (rb) rb.insertAdjacentHTML('afterend', '<button type="button" data-do="laws" title="The laws of the lands: which law holds where (L)" aria-pressed="false">Laws</button>');
      const fill = () => { { const c = o.cover && o.cover(); list.style.top = c && c[0] > vw - 360 && c[1] > 70 ? Math.round(c[1] + 12) + 'px' : ''; }   // under what the page lays over the top of the map
        const Wd = words(), here = kindOf(site(at).land), known = new Set(W.sites.filter(s => K[s.id]).map(s => s.land)), kinds = Object.keys(Wd).filter(k => LP[k] && Wd[k] && Wd[k].lawName && W.lands.some(l => l && kindOf(l.id) === k && (!W.second || known.has(l.id)))); list.classList.toggle('many', kinds.length > 13);
        list.innerHTML = `<div class="t-label">The laws of the lands${W.second ? ' you know' : ''}</div>` + kinds.map(k => `<div class="${k === here ? 'here' : ''}">${ic(k)}<b>${esc(Wd[k].lawName)}<i>${k === here ? 'you stand under this law' : esc(Wd[k].name || '')}</i></b><span>${esc(plain(Wd[k].lawShort))}</span></div>`).join('') + '<p>The symbol of its law stands before the name of each land.</p>'; };
      laws = on => { lawsOn = on == null ? !lawsOn : !!on; if (lawsOn && realmOn) realms(false); map.classList.toggle('laws', lawsOn); const b = el.querySelector('[data-do="laws"]'); if (b) b.setAttribute('aria-pressed', lawsOn ? 'true' : 'false'); list.hidden = !lawsOn; if (lawsOn) fill(); redraw(); };
      const realmed = realms; realms = on => { realmed(on); if (realmOn && lawsOn) laws(false); };
      el.addEventListener('click', e => { const b = e.target.closest('[data-do="laws"]'); if (b) laws(); }); root.addEventListener('keydown', lawKeys);
      // the panel: the symbol beside the name of the law, and on each way that leads under another law
      const panelled = panel; panel = () => { panelled(); if (lawsOn) fill(); const s = hover || point || sel || site(at), k = kindOf(s.land), b = side.querySelector('.mv-law > b'), mine = kindOf(site(at).land), Wd = words(); if (b && k) b.insertAdjacentHTML('afterbegin', ic(k));
        for (const w of side.querySelectorAll('.mv-way[data-id]')) { const t = site(+w.dataset.id), kt = t ? kindOf(t.land) : null, sp = w.querySelector(':scope > span:not(.mv-g)'); if (!kt || kt === mine || t.land === site(at).land || !sp || !Wd[kt]) continue; sp.insertAdjacentHTML('beforeend', `<em class="mv-lawch">${ic(kt)}<span>Law changes: <b>${esc(Wd[kt].lawName)}</b></span></em>`); } }; } }

  // ---- THE REALMS, step 6 (ui/realms-view.js): the sign of what holds in a land (peace, its own folk, nobody), after its name. view.landMark(id) → { path (a field of 24), hue } or nothing.
  // Far out, where no land is named, the sign stands alone. These lie over letter() and names(), whose own lines stay as they are ----
  { const byText = new Map(P.landNames.map(N => [N.text, N.id])), signOfLand = id => (id != null && view.landMark && view.landMark(id)) || null, mark = (m, x, y, sz, halo) => { ctx.save(); ctx.translate(x - sz / 2, y - sz / 2); ctx.scale(sz / 24, sz / 24); if (halo) { ctx.lineJoin = 'round'; ctx.strokeStyle = halo; ctx.lineWidth = 60 / sz; ctx.stroke(m.path); } ctx.fillStyle = m.hue; ctx.fill(m.path, 'evenodd'); ctx.restore(); };
    const lettered = letter; letter = (text, x, y, ang, fs, track, fill, halo, grade) => { const m = grade ? signOfLand(byText.get(text)) : null; if (!m) return lettered(text, x, y, ang, fs, track, fill, halo, grade); const sz = fs * 1.3, gap = fs * .55, dx = (sz + gap) / 2, tw = lettered(text, x - Math.cos(ang) * dx, y - Math.sin(ang) * dx, ang, fs, track, fill, halo, grade);
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang); mark(m, tw / 2 + gap / 2, -fs * .04, sz, 'rgba(9,11,14,.7)'); ctx.restore(); return tw + sz + gap; };
    const named = names; names = (z, near, boxes) => { named(z, near, boxes); if (z * P.stride >= 22 || lawsOn || !view.landMark) return; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); for (const N of P.landNames) { const m = signOfLand(N.id); if (!m) continue; const x = SX(N.x), y = SY(N.y); if (x < -30 || x > vw + 30 || y < -30 || y > vh + 30) continue; ctx.beginPath(); ctx.arc(x, y, 12, 0, TAU); ctx.fillStyle = 'rgba(11,13,17,.9)'; ctx.fill(); ctx.strokeStyle = m.hue; ctx.lineWidth = 1.3; ctx.stroke(); mark(m, x, y, 15); } }; }

  // ---- the player's hand: drag, wheel, pointer, keys ----
  function siteAt(px, py) { const z = cam.z, f = clamp(Math.pow(z / Z[0], .55), .42, 1.15), wx = cam.x + (px - vw / 2) / z, wy = cam.y + (py - vh / 2) / z, R = 30 / z; let best = null, bd = 1e9;
    const bx0 = clamp(Math.floor((wx - R) / P.BK), 0, P.bw - 1), bx1 = clamp(Math.floor((wx + R) / P.BK), 0, P.bw - 1), by0 = clamp(Math.floor((wy - R) / P.BK), 0, P.bh - 1), by1 = clamp(Math.floor((wy + R) / P.BK), 0, P.bh - 1);
    for (let j = by0; j <= by1; j++) for (let i = bx0; i <= bx1; i++) for (const id of P.buckets[j * P.bw + i]) { if (!K[id]) continue; const s = site(id), d = Math.hypot(SX(s.x) - px, SY(s.y) - py), r = Math.max(radius(s, f) + 7, 13); if (d < r && d - (reach.has(id) ? 6 : 0) < bd) { bd = d - (reach.has(id) ? 6 : 0); best = s; } } return best; }
  const on = (t, ev, fn, opt) => t.addEventListener(ev, fn, opt), pos = e => { const r = map.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  let drag = null, wheelAt = 0, lastClick = { id: -1, t: 0 };
  function choose(s) { sel = s && s.id !== at ? s : null; hover = null; panel(); relight(); }
  function travel(s) { if (!s || busy || trip || !reach.has(s.id)) return; if (o.onTravel) o.onTravel(s); }
  on(map, 'pointerdown', e => { if (e.target.closest('.mv-keys,.mv-legend,.or-plate') || e.button) return; const [x, y] = pos(e); drag = { x, y, cx: cam.x, cy: cam.y, moved: false, site: siteAt(x, y) }; anim = null; map.setPointerCapture(e.pointerId); map.focus({ preventScroll: true }); });
  on(map, 'pointermove', e => { const [x, y] = pos(e); if (drag) { const dx = x - drag.x, dy = y - drag.y; if (drag.moved || Math.hypot(dx, dy) > 5) { drag.moved = true; map.classList.add('moving'); cam.x = drag.cx - dx / cam.z; cam.y = drag.cy - dy / cam.z; hold(); redraw(); } return; }
    if (e.target.closest('.mv-keys,.mv-legend,.or-plate')) { if (hover) { hover = null; panel(); relight(); } return; } const s = siteAt(x, y); if ((s && s.id) !== (hover && hover.id)) { hover = s; map.classList.toggle('aim', !!s); panel(); relight(); } });
  on(map, 'pointerup', e => { const d = drag; drag = null; map.classList.remove('moving'); if (!d || d.moved) return; const s = d.site, now = performance.now(); if (s && o.pick && o.pick(s.id)) return; if (!s) { if (sel) choose(null); return; }
    if (s.id === lastClick.id && now - lastClick.t < 450 && (reach.has(s.id) || view.onFar)) { lastClick = { id: -1, t: 0 }; if (reach.has(s.id)) travel(s); else view.onFar(s); return; } lastClick = { id: s.id, t: now }; choose(s); });
  on(map, 'pointerleave', () => { if (hover && !drag) { hover = null; map.classList.remove('aim'); panel(); relight(); } });
  on(map, 'wheel', e => { if (e.target.closest('.mv-legend')) return; e.preventDefault(); const now = performance.now(); if (now - wheelAt < 170 || Math.abs(e.deltaY) < 2) return; wheelAt = now; const [x, y] = pos(e); zoom(e.deltaY < 0 ? -1 : 1, x, y); }, { passive: false });
  on(el, 'click', e => { const b = e.target.closest('[data-do],.mv-way'); if (!b) return; if (b.classList.contains('mv-way')) { const s = site(+b.getAttribute('data-id')); point = null; if (sel && sel.id === s.id) travel(s); else choose(s); return; }
    const what = b.getAttribute('data-do'); if (what === 'home') home(); else if (what === 'in') zoom(-1); else if (what === 'out') zoom(1); else if (what === 'signs') showSigns(); else if (what === 'realms') realms(); else if (what === 'go') travel(sel); else if (what === 'camp' && o.onCamp && !busy && !trip) o.onCamp(); });
  on(side, 'pointerover', e => { const b = e.target.closest('.mv-way'); const s = b ? site(+b.getAttribute('data-id')) : null; if ((s && s.id) !== (point && point.id)) { point = s; relight(); } });
  on(side, 'pointerleave', () => { if (point) { point = null; relight(); } });
  const key = e => { if (dead || !el.isConnected || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '')) return; const k = e.key;
    if (k >= '1' && k <= '9') { const w = ways[+k - 1]; if (w) { if (sel && sel.id === w.site.id) travel(w.site); else choose(w.site); e.preventDefault(); } }
    else if (k === 'Enter') { if (sel && reach.has(sel.id) && !(e.target && e.target.closest && e.target.closest('button'))) { travel(sel); e.preventDefault(); } }
    else if (k === 'Escape') { if (!legend.hidden) showSigns(false); else if (sel) choose(null); }
    else if (k === 'c' || k === 'C' || k === 'Home' || k === ' ') { home(); e.preventDefault(); } else if (k === '+' || k === '=') zoom(-1); else if (k === '-' || k === '_') zoom(1); else if (k === 's' || k === 'S') showSigns(); else if (k === 'r' || k === 'R') realms();
    else if (k.startsWith('Arrow')) { const d = 90 / cam.z; glide({ x: cam.x + (k === 'ArrowLeft' ? -d : k === 'ArrowRight' ? d : 0), y: cam.y + (k === 'ArrowUp' ? -d : k === 'ArrowDown' ? d : 0) }, 140); e.preventDefault(); } };
  root.addEventListener('keydown', key); const fit = () => { size(); redraw(); }; root.addEventListener('resize', fit);

  // ---- what the page may ask ----
  function refresh() { learn(); if (sel && !K[sel.id]) sel = null; panel(); redraw(); }
  function set(s) { s = s || {}; const to = s.at != null ? s.at : at; if (to === at || !site(to)) { refresh(); return Promise.resolve(); } const w = reach.get(to); sel = hover = point = null; map.classList.remove('aim');
    if (!w || s.instant) { at = to; refresh(); const t = site(at); if (s.instant) { cam.x = t.x; cam.y = t.y; hold(); redraw(); } else glide({ x: t.x, y: t.y }, 420); return Promise.resolve(); }
    // the marker goes along the line of the way, and the view goes with it when it would leave the middle of the screen
    return new Promise(done => { const W2 = P.ways[w.edge.id], t = site(to), tx = SX(t.x), ty = SY(t.y), follow = tx < vw * .3 || tx > vw * .7 || ty < vh * .3 || ty > vh * .7 || li === 0; busy = true; over();
      trip = { t0: performance.now(), dur: clamp(300 + W2.len / P.U * 110, 380, 760), w: W2, rev: w.edge.b === at, follow, cx: cam.x, cy: cam.y, to: { x: t.x, y: t.y }, done() { at = to; busy = false; refresh(); done(); } }; anim = null; tick(); }); }
  const view = { choose: id => choose(id == null ? null : site(id)), set, refresh, home, zoom, fit, realms, get realmMode() { return realmOn; }, destroy() { dead = true; if (RD) RD.destroy(); cancelAnimationFrame(raf); clearTimeout(ahead); root.removeEventListener('keydown', key); root.removeEventListener('resize', fit); el.innerHTML = ''; },
    get selected() { return sel; }, get at() { return at; }, get centre() { return { x: cam.x, y: cam.y, z: cam.z }; }, get level() { return li; }, get levels() { return Z.slice(); }, get ready() { return !want.length && !anim && !trip && !fading && !dirty; }, get stats() { const r = m => ({ n: m.n, mean: m.n ? +(m.ms / m.n).toFixed(2) : 0, max: +m.max.toFixed(2) }); return { prepare: Math.round(P.ms), parts: P.parts, tiles: tiles.size, ground: r(meter.g), dark: r(meter.d), join: r(meter.join), draw: r(meter.draw), fog: r(meter.fog), learn: r(meter.learn), panel: r(meter.panel) }; }, resetStats() { for (const k in meter) meter[k] = { n: 0, ms: 0, max: 0 }; },
    look(x, y, level) { if (level != null) li = clamp(level, 0, Z.length - 1); cam.x = x; cam.y = y; cam.z = Z[li]; anim = null; hold(); zlab.textContent = LEVELS[Z.length - 1 === li && Z.length < 4 ? 3 : li]; redraw(); } };
  { const gone = view.destroy; Object.assign(view, { laws: on => laws(on), destroy() { root.removeEventListener('keydown', lawKeys); gone(); } }); Object.defineProperty(view, 'lawMode', { get: () => lawsOn }); }   // the view of the laws (above)
  // ---- THE LIVING LAND, step 1 (ui/living-view.js): ink for the troubles the player knows of, drawn last on the overlay, and the rows the legend gains.
  // ink(env) and legendMore() are given at mount or set later on the view, as dress and state are. These lie over over() and showSigns(), whose own lines stay as they are ----
  { const plain = over, signs = showSigns; over = () => { plain(); const fn = o.ink || view.ink; if (fn) fn({ g: oc, SX, SY, z: cam.z, near: cam.z / Z[0], f: clamp(Math.pow(cam.z / Z[0], .55), .42, 1.15), vw, vh, W, P, K, along, site, radius, at, level: li, drawnAround }); };
    // the grade of a land that the player knows to be one grade harder for now: landNow(site) → { grade, usual } or nothing
    const laid = panel; panel = () => { laid(); const fn = o.landNow || view.landNow, now = fn && fn(hover || point || sel || site(at)); if (!now || !now.usual || now.grade === now.usual) return;
      for (const r of side.querySelectorAll('.mv-row')) { const k = r.querySelector('span'), b = r.querySelector('b'); if (!k || !b || k.textContent !== 'The land is') continue; const g = b.querySelector('.mv-grade'), p = b.querySelector('.mv-pips'); r.className = 'mv-row d' + now.grade; if (g) g.textContent = DANGER[now.grade];
        if (p) { p.className = 'mv-pips d' + now.grade; [...p.children].forEach((x, i) => { x.className = i < now.grade ? 'on' : ''; }); } b.insertAdjacentHTML('beforeend', `<i>usually ${DANGER[now.usual]}</i>`); } };
    showSigns = on => { signs(on); const fn = o.legendMore || view.legendMore, last = fn && !legend.hidden && legend.querySelector('.mv-lg-grid > div:last-child'); if (last && !legend.querySelector('.lv-lg')) last.insertAdjacentHTML('beforebegin', fn()); }; }
  learn(); size(); li = clamp(o.level | 0, 0, Z.length - 1); cam.z = Z[li]; { const s = site(at); cam.x = s.x; cam.y = s.y; hold(); } zlab.textContent = LEVELS[Z.length - 1 === li && Z.length < 4 ? 3 : li]; panel(); redraw(); if (o.realmMode) realms(true);
  if (document.fonts && document.fonts.load) Promise.all(['600 12px Cinzel', '400 12px Cinzel', 'italic 400 12px Spectral'].map(f => document.fonts.load(f))).then(() => { if (dead) return; for (const k of [...tiles.keys()]) if (k[0] !== 'd') tiles.delete(k); redraw(); }, () => {});   // the names of rivers and lakes are in the ground: paint it again in the right hand
  return view; }

// ---- THE LIVING LAND, step 1: a world laid over another (W.base: the same ground, with sites or the realm of a land changed; troubles.js) ----
// What prepare() makes goes by the ground, the roads and where the sites stand, never by what a site holds. So a world laid over another takes what was
// prepared for its base, or for an earlier world with the same cells, and is not prepared again. This lies over prepare(), whose own lines stay as they are.
{ const prepared = prepare, CELLS = new WeakMap();
  prepare = function (W, cfg) { let P = READY.get(W); if (P || !W || !W.base) { if (!P) { P = prepared(W, cfg); if (W && W.cells) CELLS.set(W.cells, P); } return P; }
    const same = W.cells === W.base.cells ? prepared(W.base, cfg) : CELLS.get(W.cells); if (same && same.W.edges === W.edges && same.W.sites.length === W.sites.length) P = Object.assign({}, same, { W }); else { P = prepared(W, cfg); CELLS.set(W.cells, P); return P; }
    READY.set(W, P); return P; }; }

const api = { mount, ground, GLYPH, SIGN, DANGER, PRIZE, WAY, tools: { chaikin, lengths, along } };   // tools: for world.test.js, which holds the lines of ui/map-roads.js against the world
api.TINT = TINT;   // the colours of the realms, for a page that names a realm beside the map
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MapView = api;
})(typeof self !== 'undefined' ? self : this);
