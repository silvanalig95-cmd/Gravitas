// Gravitas — the living land on the screens (the rules: ../troubles.js; the words and numbers: ../data/troubles.js).
// One block of tidings on the sheet of a town, a village or an inn; the Tidings of the Journal; what is known of a land's troubles in the panel of
// the map; ink on the map for every trouble known by report or by sight. A rumour puts no mark on the map.
// One symbol stands for each kind of trouble wherever it is named: a banner (war), a bell (fever), a sickle (failed harvest), a pavilion (fair).
// run-view.js and map-view.js call in here from one marked block each (LivingView.sheet, journal, describe, ink, legend). Nothing here opens a sheet of its own.
(function (root) { 'use strict';
const K = root.Kit;
const SYM = {
  't-war': 'M6 2.5h2v1.6h10.5l-2.6 4 2.6 4H8V22H6zM8 6v4.2h6.9l-1.4-2.1 1.4-2.1z',
  't-fever': 'M12 2.2a1.5 1.5 0 0 1 1.5 1.5v.5c3 .8 4.6 3.4 4.6 6.7 0 2.6.6 4.3 2 5.6v1.4H3.9v-1.4c1.4-1.3 2-3 2-5.6 0-3.3 1.6-5.9 4.6-6.7v-.5A1.5 1.5 0 0 1 12 2.2zM9.6 19.4h4.8a2.4 2.4 0 0 1-4.8 0z',
  't-harvest': 'M4.2 20.6L8 16.8a8.6 8.6 0 0 1-1-12.5l1.5 1.4a6.6 6.6 0 0 0 9.4 9.2l1.4 1.5a8.6 8.6 0 0 1-9.9 1.6l-3.8 3.9z',
  't-fair': 'M12 2l1.1 2.8h6.4l-3 3.1L20.5 20h-17L7.5 7.9l-3-3.1h6.4zM10.6 20v-5.2a1.4 1.4 0 0 1 2.8 0V20',
  't-word': 'M3 9.5c0-1 .6-1.6 1.6-1.4 6 1.2 10.6.3 14.6-3.3.8-.7 1.8-.2 1.8.9v10.6c0 1.1-1 1.6-1.8.9-2.6-2.3-5.4-3.5-8.7-3.8l1.2 5.1H8.6l-1.5-5.2-2.5.3c-1 .2-1.6-.4-1.6-1.4z',
  't-gate': 'M4 21V9.5C4 5.4 7.6 2.5 12 2.5s8 2.9 8 7V21h-2.4v-9.5h-2.3V21h-2.1v-9.5h-2.4V21H8.7v-9.5H6.4V21z',
  't-site': 'M12 2.5l8.5 5v9l-8.5 5-8.5-5v-9zM12 7.2l-4.3 2.5v4.6l4.3 2.5 4.3-2.5V9.7z' };
if (K) for (const k in SYM) K.icons[k] = `<path fill="currentColor" fill-rule="evenodd" stroke="none" d="${SYM[k]}"/>`;
const HUE = { war: '#e0685a', fever: '#b98be6', dearth: '#e2a253', good: '#8fd0c4' }, DARK = { war: '#8f2f27', fever: '#5a3a8a', dearth: '#7d5520', good: '#2f6a62' };
const esc = s => K.esc(s == null ? '' : String(s)), plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const sym = r => K.icon(r.kind === 'site' ? 't-site' : r.icon, 'lv-sym h-' + r.hue);
const GRADE = { rumour: 'Rumour', report: 'Report', sight: 'Seen', site: 'Word' };
const ageOf = r => r.grade === 'rumour' || r.age == null ? '' : r.grade === 'sight' && /^You stand/.test(r.where) ? 'as it is today' : r.age <= 0 ? 'word of today' : `word ${plural(r.age, 'day')} old`;
const tipOf = r => K.tip({ h: r.name, k: r.grade === 'rumour' ? 'A rumour' : r.stage ? `${GRADE[r.grade]} · ${r.stage}` : GRADE[r.grade], t: (r.next ? [r.next] : []).concat(r.grade === 'rumour' ? ['A rumour names the kind of trouble, a rough direction, and whose lands. Nearer to it, a town tells where it is and how it stands.'] : []).concat(String(r.rule || '').split('\n').map(x => x.replace(/^> /, ''))) });

// ---- the block of tidings on a sheet: at most `lines` rows, the new and the near first; the rest is in the Journal ----
const HEARS = { village: 'A village', town: 'A town', city: 'A city', inn: 'An inn' };
function block(R, S, M) { const T = R.Troubles, W = R.world(S), site = W.sites[M.site != null ? M.site : S.map.at], who = T.tellerOf(R.worldDealt(S).sites[site.id]), far = who && R.TROUBLES.TUNE.hear[who]; if (!who || !M.tidings) return '';
  const rows = M.tidings.map(x => T.rowOf(S, x, site.id)).filter(Boolean), shown = rows.slice(0, T.lines), fresh = rows.filter(r => r.fresh).length, more = rows.length - shown.length;
  const row = r => `<div class="lv-row g-${r.grade}${r.fresh ? ' new' : ''}"><i class="dot"${r.fresh ? ' title="New to you"' : ''}></i>${sym(r)}<span class="lead"><b class="term"${tipOf(r)}>${esc(r.lead)}</b></span><span class="where">${esc(r.where)}</span><span class="age">${esc(ageOf(r))}</span></div>`;
  return `<div class="lv-tid"><div class="lv-tid-h"><span class="t-label">${K.icon('t-word', 'lv-sym')} Tidings heard here</span><i>${HEARS[who]} tells what happened within ${far[0]} days of road, and rumours from within ${far[1]}.</i></div>
    ${shown.length ? shown.map(row).join('') : '<p class="lv-nil">No tidings have come here.</p>'}
    ${rows.length ? `<p class="lv-tid-foot">${fresh ? `New to you: ${fresh}. ` : ''}${more > 0 ? `${more} more in the Journal. ` : ''}Tidings that name a place are marked on your map. The Journal <span class="key">J</span> keeps them all, with what comes next.</p>` : ''}</div>`; }
// a sheet as run-view.js laid it, with what the living land adds: the tidings of a town or an inn, and the sign of the trouble on a shut gate
function sheet(R, S, M, h) { if (M.kind === 'town' && M.tidings) { const b = block(R, S, M); return !b ? h : h.includes('<!--tidings-->') ? h.replace('<!--tidings-->', () => b) : h.replace('<div class="tshops">', () => b + '<div class="tshops">'); }
  if (M.kind === 'shop' && !M.town && M.tidings) { const b = block(R, S, M); return b ? h.replace('<div class="shopbody">', () => b + '<div class="shopbody">') : h; }
  if (M.kind === 'result' && M.living) { const L = M.living, kind = R.Troubles.KINDS[L.shut || (L.lost === 'sack' ? 'war' : null)] || (L.t != null && (R.Troubles.chron(S).byId.get(L.t) || {}).kind && R.Troubles.KINDS[R.Troubles.chron(S).byId.get(L.t).kind]) || null;
    return kind ? h.replace('<h3>', () => `<div class="lv-gate h-${kind.hue}">${K.icon(L.shut ? 't-gate' : kind.icon, 'lv-sym')}<span class="t-label term"${K.tip({ h: kind.name, t: kind.rule.split('\n').map(x => x.replace(/^> /, '')) })}>${esc(kind.name)}</span></div><h3>`) : h; }
  return h; }

// ---- the Journal: every tiding, with where and on what day it was learned ----
function journal(R, S, h) { const rows = R.Troubles.journal(S), mark = '<section class="jsec"><div class="t-label">Favour</div>'; if (!h.includes(mark)) return h;
  const row = r => `<div class="lv-j g-${r.grade}">${sym(r)}<div><p class="lead"><b class="term"${tipOf(r)}>${esc(r.lead)}</b></p>${r.next && !r.over ? `<p class="next">${esc(r.next)}</p>` : ''}<p class="how"><span class="chip">${GRADE[r.grade]}</span>${esc(r.learned)}${r.grade !== 'rumour' && r.where ? ` · ${esc(r.where)}` : ''}${ageOf(r) && !/today$/.test(ageOf(r)) ? ` · ${esc(ageOf(r))}` : ''}</p></div></div>`;
  const sec = `<section class="jsec lv-jsec"><div class="t-label term"${K.tip({ h: 'Tidings', t: ['A rumour names a kind of trouble, a direction, and whose lands. A report names the place and the stage, and says how old the word is. What you see yourself is exact.', `News travels ${R.TROUBLES.TUNE.pace} days of road in a day. A city hears further than a town, and a town further than a village or an inn. News older than ${R.TROUBLES.TUNE.stale} days is not told.`] })}>Tidings</div>${rows.length ? rows.map(row).join('') : '<p>You have heard no tidings. Towns, villages and inns tell them.</p>'}</section>`;
  return h.replace(mark, () => sec + mark); }

// ---- the panel of the map: what you know of the troubles of the land a site lies in, and of a town's gate ----
function describe(R, S, s, out) { const v = R.know(S, s.id) >= 1 ? R.sight(S, s.id) : null; if (!v || !v.land) return out; out.notes = out.notes || [];
  if (v.gate) out.notes.unshift({ html: `<span class="lv-note-h h-war">${K.icon('t-gate', 'lv-sym')}<b>${esc(v.gate.text)}</b></span>`, bad: true });
  for (const r of v.land.troubles || []) out.notes.push({ bad: r.hue !== 'good', good: r.hue === 'good', html: `<div class="lv-note"><span class="lv-note-h h-${r.hue}">${sym(r)}<b class="term"${tipOf(r)}>${esc(r.name)}</b></span><p class="lv-st"><b>${esc(r.stage)}</b> <i>${esc(ageOf(r))}</i></p>${(r.lines || []).map(t => `<p>${esc(t)}</p>`).join('')}${r.next && !r.over ? `<p class="lv-next"><span class="t-label">Next</span> ${esc(r.next)}</p>` : ''}</div>` });
  return out; }

// ---- ink on the map ----
const P2 = {}, path = k => P2[k] || (P2[k] = new Path2D(SYM[k]));
function glyph(g, k, x, y, size, colour) { g.save(); g.translate(x - size / 2, y - size / 2); g.scale(size / 24, size / 24); g.fillStyle = colour; g.fill(path(k), 'evenodd'); g.restore(); }
let kept = { key: '', marks: [] };
function marksOf(R, S) { const M = S.map, key = M.run + ':' + M.day + ':' + M.at + ':' + JSON.stringify(M.heard || {}); if (kept.key !== key) kept = { key, marks: R.Troubles.marks(S) }; return kept.marks; }
function ink(R, S, env) { if (!S || !S.map || !R.Troubles) return; const g = env.g, W = env.W, near = env.near, marks = marksOf(R, S), on = (x, y) => x > -80 && y > -80 && x < env.vw + 80 && y < env.vh + 80;
  const ringR = s => Math.max(env.radius(s, env.f) + 7, 13);
  g.save(); g.lineJoin = g.lineCap = 'round'; const tags = [];
  for (const m of marks) { const hue = HUE[m.hue], dark = DARK[m.hue]; g.globalAlpha = m.faded ? .5 : 1;
    if (m.road && m.road.length > 1) { const pts = []; for (let i = 0; i + 1 < m.road.length; i++) { const a = W.sites[m.road[i]], b = W.sites[m.road[i + 1]], e = a && b && a.edges.map(k => W.edges[k]).find(e => (e.a === a.id && e.b === b.id) || (e.b === a.id && e.a === b.id)), way = e && env.P.ways[e.id]; if (!way) { if (a && b) pts.push([a.x, a.y], [b.x, b.y]); continue; }
          const rev = e.b === a.id, q = [0, 0, 0]; for (let k = 0; k <= 16; k++) { const d = way.len * k / 16; env.along(way.p, way.L, rev ? way.len - d : d, q); pts.push([q[0], q[1]]); } }
      if (pts.length > 1) { const draw = () => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(env.SX(p[0]), env.SY(p[1])) : g.moveTo(env.SX(p[0]), env.SY(p[1]))); g.stroke(); };
        g.setLineDash([]); g.strokeStyle = 'rgba(12,8,8,.72)'; g.lineWidth = 7.5; draw(); g.strokeStyle = hue; g.lineWidth = 3.2; g.setLineDash([11, 7]); draw(); g.setLineDash([]);
        const p = pts[pts.length - 1], o = pts[Math.max(0, pts.length - 4)], x = env.SX(p[0]), y = env.SY(p[1]), an = Math.atan2(y - env.SY(o[1]), x - env.SX(o[0])), r0 = ringR(W.sites[m.road[m.road.length - 1]]) + 3;   // the head of the march: an arrow before the place it goes for
        g.save(); g.translate(x - Math.cos(an) * r0, y - Math.sin(an) * r0); g.rotate(an); g.beginPath(); g.moveTo(2, 0); g.lineTo(-11, -7); g.lineTo(-7, 0); g.lineTo(-11, 7); g.closePath(); g.fillStyle = hue; g.strokeStyle = 'rgba(12,8,8,.8)'; g.lineWidth = 1.5; g.fill(); g.stroke(); g.restore(); } }
    for (const ring of m.rings) { const s = W.sites[ring.site]; if (!s) continue; const x = env.SX(s.x), y = env.SY(s.y), r = ringR(s); if (!on(x, y)) continue; const circle = (rr, w, c, dash) => { g.beginPath(); g.arc(x, y, rr, 0, Math.PI * 2); g.setLineDash(dash || []); g.lineWidth = w; g.strokeStyle = c; g.stroke(); g.setLineDash([]); };
      if (ring.as === 'siege') { circle(r, 5.5, 'rgba(12,8,8,.7)'); circle(r, 2.4, hue); g.strokeStyle = hue; g.lineWidth = 2.2; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; g.beginPath(); g.moveTo(x + Math.cos(a) * (r + 1), y + Math.sin(a) * (r + 1)); g.lineTo(x + Math.cos(a) * (r + 6), y + Math.sin(a) * (r + 6)); g.stroke(); } }
      else if (ring.as === 'shut') { circle(r, 5.5, 'rgba(12,8,8,.7)'); circle(r, 2.4, hue); circle(r + 5, 1.3, hue, [2, 4]); }
      else if (ring.as === 'fever') { circle(r, 5, 'rgba(12,8,8,.6)'); circle(r, 2.2, hue, [6, 5]); }
      else if (ring.as === 'dearth') { circle(r - 1, 4.5, 'rgba(12,8,8,.55)'); circle(r - 1, 1.8, hue, [3, 4]); }
      else if (ring.as === 'fair') { circle(r, 5, 'rgba(12,8,8,.6)'); circle(r, 2.2, hue, [9, 5]); }
      else if (ring.as === 'taken') { glyph(g, 't-war', x + r * .9 + 1, y - r * .9 + 1, 17, 'rgba(12,8,8,.85)'); glyph(g, 't-war', x + r * .9, y - r * .9, 16, HUE.war); }
      else { g.globalAlpha = 1; const c = '#c9584c'; g.lineWidth = 5.5; g.strokeStyle = 'rgba(12,8,8,.75)'; for (const pass of [0, 1]) { g.beginPath(); g.moveTo(x - r * .72, y - r * .72); g.lineTo(x + r * .72, y + r * .72); g.moveTo(x + r * .72, y - r * .72); g.lineTo(x - r * .72, y + r * .72); g.stroke(); g.lineWidth = 2.4; g.strokeStyle = c; } g.globalAlpha = m.faded ? .5 : 1; } }
    if (m.label) { const s = W.sites[m.at]; if (s) tags.push({ m, x: env.SX(s.x), y: env.SY(s.y), r: ringR(s), hue, dark }); } }
  // the labels, over all the rings: the symbol of the trouble, its stage, and how old the word is. Far out, the symbol alone.
  g.globalAlpha = 1; g.textBaseline = 'middle'; g.textAlign = 'left';
  for (const t of tags) { if (!on(t.x, t.y)) continue; const m = t.m, full = near >= .2, x0 = Math.round(t.x + t.r * .7 + 6), y0 = Math.round(t.y - t.r - (full ? 30 : 22)); g.globalAlpha = m.faded ? .62 : 1;
    if (!full) { g.beginPath(); g.arc(x0 + 10, y0 + 10, 11, 0, Math.PI * 2); g.fillStyle = '#15110f'; g.fill(); g.lineWidth = 1.2; g.strokeStyle = t.hue; g.stroke(); glyph(g, m.icon, x0 + 10, y0 + 10, 14, t.hue); continue; }
    g.font = "600 10.5px Cinzel, serif"; const label = m.label.toUpperCase(), w1 = g.measureText(label).width; g.font = "italic 400 11.5px Spectral, serif"; const w2 = g.measureText(m.sub).width, w = Math.ceil(Math.max(w1, w2)) + 38, hgt = 34;
    g.fillStyle = 'rgba(21,17,15,.94)'; g.strokeStyle = t.hue; g.lineWidth = 1; g.beginPath(); g.rect(x0 + .5, y0 + .5, w, hgt); g.fill(); g.stroke(); g.fillStyle = t.hue; g.fillRect(x0 + 1, y0 + 1, 2.5, hgt - 1);
    glyph(g, m.icon, x0 + 16, y0 + hgt / 2, 16, t.hue); g.fillStyle = '#f1e6cf'; g.font = "600 10.5px Cinzel, serif"; g.fillText(label, x0 + 29, y0 + 11.5); g.fillStyle = '#b9b0a0'; g.font = "italic 400 11.5px Spectral, serif"; g.fillText(m.sub, x0 + 29, y0 + 24.5); }
  g.restore(); }
// the rows the legend of the map gains: the four symbols
function legend() { const row = (k, hue, name, text) => `<div><span class="mv-badge lv-lg h-${hue}">${K.icon(k)}</span><b>${name}</b><i>${text}</i></div>`;
  return row('t-war', 'war', 'War', 'A march, a siege, a town that fell.') + row('t-fever', 'fever', 'Fever', 'A town with fever, or shut against it.') + row('t-harvest', 'dearth', 'Failed harvest', 'Dear bread, hunger, flight.') + row('t-fair', 'good', 'Fair', 'Cheaper wares while it is open.'); }

const api = { SYM, HUE, block, sheet, journal, describe, ink, legend };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.LivingView = api;
})(typeof self !== 'undefined' ? self : this);
