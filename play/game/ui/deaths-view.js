// Gravitas: rulers and lords who die without you, on the screens (the rules: ../deaths.js; the words and numbers: ../data/deaths.js).
// Nothing opens by itself. What is known of a death stands where one looks anyway: one line on the sheet of a town, a sign at the capital or the seat on the map, one row in the panel,
// one chip in the strip, and in the ledger the dead, with their day, beside whoever follows. In the towns of the See a pardon is for sale once Ulvan has bought the chair.
// run-view.js calls in here from one marked block, which lies over what ui/realms-view.js has drawn; ledger-view.js asks leaf() for the page of a realm.
(function (root) { 'use strict';
const K = root.Kit;
// what lies on the ground is dead: a crown and a helmet, each on its side
const turn = (d, deg, cx, cy, s, dx, dy) => { const a = deg * Math.PI / 180, c = Math.cos(a) * s, n = Math.sin(a) * s; return d.map(poly => 'M' + poly.map(([x, y]) => `${((x - cx) * c - (y - cy) * n + cx + dx).toFixed(2)} ${((x - cx) * n + (y - cy) * c + cy + dy).toFixed(2)}`).join('L') + 'z').join(''); };
const SYM = {
  'd-crown': turn([[[2.4, 6.2], [7.3, 10.5], [12, 3.6], [16.7, 10.5], [21.6, 6.2], [19.8, 17.2], [4.2, 17.2]]], 64, 12, 11, .92, 1, -.6) + 'M1.6 20.4h20.8v2H1.6z',
  'd-lord': turn([[[5, 20], [4.6, 9.6], [6.4, 5.4], [9.6, 3.2], [12, 2.6], [14.4, 3.2], [17.6, 5.4], [19.4, 9.600], [19, 20], [13.6, 20], [13.2, 12.4], [16.8, 11.8], [16.8, 9.8], [7.2, 9.8], [7.2, 11.8], [10.8, 12.4], [10.4, 20]]], 66, 12, 11.3, .9, 0, .4) + 'M1.6 20.6h20.8v2H1.6z',
  'd-ill': 'M1.8 4.400h2.200v8.400h15.600a2.600 2.600 0 0 1 2.600 2.600v5.200H20v-3.200H4v3.200H1.800zM5.400 8.200h5.400a2.400 2.400 0 0 1 2.400 2.400v1H5.400zM14.600 11.600c.4-1.700 1.600-2.500 3.200-2.500 1.700 0 3 1 3.600 2.700z',
  'd-knife': 'M21.800 2.200l-.5 6.300-8.200 8.200-5.800-5.800 8.200-8.200zM5.900 11.300l6.800 6.800-1.400 1.400-2.400-2.400-4.600 4.600-2-2 4.600-4.600-2.400-2.400z',
  'd-books': 'M1.800 14.800c3.500-1.200 7-1 10.200.9 3.200-1.900 6.700-2.100 10.200-.9v6.400c-3.500-1.100-7-.9-10.200 1-3.200-1.900-6.700-2.100-10.200-1zM12 1.400c.6 2.900 4.300 4.600 4.300 8.100a4.300 4.300 0 0 1-8.600 0c0-1.800.9-3 1.900-4.100.3 1 .8 1.500 1.300 1.700C10.800 5.100 11 3.200 12 1.400z',
  'd-letters': 'M1.800 5h20.400v14.400H1.800zM4.400 7.200l7.600 6.100 7.600-6.100zM4 9.300v7.900h16V9.300l-8 6.400z',
  'd-norope': 'M4.400 1.600l2.200 4.600-1.300 1.600V22H3.500V7.800L2.200 6.200zM19.600 1.600l2.200 4.600-1.300 1.600V22h-1.800V7.800l-1.300-1.600zM5.300 10.200c.9 1.600 2.600 2.800 4 4l.5 6-2 .2-.4-5.200-2.100-1.900zM18.700 10.200c-.9 1.600-2.600 2.800-4 4l-.5 6 2 .2.4-5.200 2.100-1.900z',
  'd-plough': 'M1.400 5.200l1.700-1.500 6.400 7.700h8.400c2.700 0 4.800 2.300 4.800 5.500h-8.900l-2.600 3.300H5.600l3.300-5zM1.600 21h20.800v1.800H1.600z',
  'd-candle': 'M8.800 10h6.400v10H8.800zM5.600 20.800h12.800v2H5.600zM12 1.400c.7 2 2.700 3.100 2.700 5.100a2.700 2.700 0 0 1-5.400 0c0-2 2-3.100 2.700-5.100z',
  'd-seal': 'M12 1.600a7.200 7.200 0 1 1 0 14.400 7.200 7.200 0 0 1 0-14.400zM12 3.800a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM11 5.400h2v2.400h2.400v2H13v2.800h-2V9.800H8.600v-2H11zM7.400 16l3.100 1.500-1.700 5.300-1.900-2.400-2.900.6zM16.600 16l-3.100 1.500 1.700 5.300 1.900-2.400 2.900.6z',
  'd-ships': 'M1.800 15.400h20.400c-.6 3.300-2.700 5.700-5.500 6.500H7.300c-2.800-.8-4.900-3.200-5.500-6.500zM4.600 3.200h6.300v10.400H4.600c1-3.400 1-7 0-10.400zM12.700 3.200h6.700c-1 3.400-1 7 0 10.400h-6.700zM10.900 1.400h1.800v1.800h-1.800z' };
if (K) for (const k in SYM) K.icons[k] = `<path fill="currentColor" fill-rule="evenodd" stroke="none" d="${SYM[k]}"/>`;
if (root.RealmsView) Object.assign(root.RealmsView.SYM, SYM);   // the badges of the map are drawn by realms-view.js
const HUE = { good: '#8fd0c4', gold: '#e6c275', war: '#e0685a', dearth: '#e2a253', calm: '#b9c4d6' }, cap = t => t ? t[0].toUpperCase() + t.slice(1) : t, ic = (n, c) => K.icon(n, c), sym = (n, hue) => ic(n, 'lv-sym h-' + hue), esc = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// the tips: a dead ruler and whoever follows, the new rule, a dead lord
const rulerTip = V => K.tip({ h: `${V.was} is dead`, i: 'd-crown', k: `Since day ${V.day}`, t: [V.how, V.gap ? `${V.now.comes} on day ${V.until}. Until then nobody rules here, and the strength of the realm is ${V.weaker} lower.` : `${V.now.name} ${V.now.many ? 'have' : 'has'} ruled since day ${V.until}.`] });
const ruleTip = V => K.tip({ h: V.rule.name, i: V.rule.icon, k: V.gap ? `From day ${V.until}` : `${V.now.name}, since day ${V.until}`, t: [V.rule.lines.join('\n')] });
const lordTip = V => K.tip({ h: V.first ? 'The lord is dead' : V.holds ? 'A new lord' : 'Wardens hold the seat', i: 'd-lord', k: `Since day ${V.day}`, t: [V.how, V.next].concat(V.holds ? [[V.first ? 'One level weaker than a lord of this land, and it pays what a stronger enemy pays' : '', V.first ? 'Beat them, and you say who gets the land' : '', `The trophy of ${V.wasName.replace(/^The /, 'the ')} is gone`, 'For the peace of the land its lord counts as beaten'].filter(Boolean).join('\n')] : []) });

// env: what run-view.js hands over { R, S, plural, deeds (the rectangles of ui/deeds-view.js), badge (ui/realms-view.js) }
function make(env) { const { R, plural } = env, S = () => env.S(), DV = env.deeds, W = () => R.world(S()), days = n => plural(n, 'day'), rowTip = r => K.tip({ h: r.name, i: r.icon, t: [r.lead, r.next].filter(Boolean).concat(String(r.rule || '').split('\n')) });
  const newsOf = key => R.Troubles.rowOf(S(), { dth: key, dist: null }), pending = () => R.deathMarks(S());

  // ---- a town: one line for its ruler, and in the towns of the See the pardon ----
  function town(M, h) { const s = S(), site = W().sites[M.site], r = site ? site.realm : -1, V = r >= 0 ? R.rulerNow(s, r) : null, ill = pending().find(m => m.as === 'ill' && m.site === M.site); let line = '';
    if (V) line = `<p class="favline dl-line">${sym('d-crown', 'war')}<span class="term"${rulerTip(V)}>${esc(V.was)} died on day <b>${V.day}</b>.</span> <span>${V.gap ? `Nobody rules until day <b>${V.until}</b>.` : `<b>${esc(V.now.name)}</b> ${V.now.many ? 'rule' : 'rules'} here now:`}</span> <span class="term dl-rule h-${V.rule.hue}"${ruleTip(V)}>${ic(V.rule.icon, 'lv-sym')}${V.gap ? 'Then: ' : ''}${esc(V.rule.name)}</span></p>`;
    else if (ill) { const x = Object.keys(R.deathsOf(s).k).filter(k => k[0] === 'i').map(newsOf).find(q => q && q.site === M.site && !q.over); if (x) line = `<p class="favline dl-line">${sym('d-ill', 'dearth')}<span class="term"${rowTip(x)}>${esc(x.next)}</span></p>`; }
    if (line) h = /<p class="favline">/.test(h) ? h.replace(/<p class="favline">[\s\S]*?<\/p>/, x => x + line) : h.replace('<div class="tshops">', () => line + '<div class="tshops">');
    const P = R.pardon(s); if (!P || P.full) return h; const a = h.indexOf('<div class="tshops">'); if (a < 0) return h; const i = a + '<div class="tshops">'.length;
    const t = DV.tile({ id: 'buy', act: 'pardon', icon: 'd-seal', hue: 'gold', label: P.label, name: P.title, line: P.line, text: [`**Favour** with ${P.name} [+${P.to - P.now || R.D.deaths.TUNE.pardon.favour}]`], moves: [{ what: `Favour with ${P.name}`, was: P.now, now: P.to, good: true }].filter(m => m.was !== m.now).concat(P.falls.map(f => ({ what: `Favour with ${f.name}`, was: f.now - f.n, now: f.now, good: false }))), price: P.price, off: P.off, def: { verb: P.verb } });
    return DV.shape((h.slice(0, i) + t + h.slice(i)).replace('<p class="nil">Nobody here offers anything.</p>', '')); }

  // ---- the strip: who rules, and who holds the seat of the land you stand in ----
  function strip(h) { const s = S(), at = s.map && s.map.at != null ? W().sites[s.map.at] : null; if (!at) return h; let c = ''; const V = at.realm >= 0 ? R.rulerNow(s, at.realm) : null, L = R.lordDead(s, at.land), chip = (icon, hue, name, text, tip) => `<span class="wv-chip rl-chip h-${hue}"${tip}>${ic(icon, 'lv-sym')}<b>${esc(name)}</b>${text ? `<i>${text}</i>` : ''}</span>`;
    if (L && !L.beaten && L.holds) c += L.first ? chip('d-lord', 'war', 'The lord is dead', `weaker until day <em>${L.until}</em>`, lordTip(L)) : chip('d-lord', 'war', 'A new lord', '', lordTip(L));
    if (V) { c += V.gap ? chip('d-crown', 'war', 'Nobody rules', `until day <em>${V.until}</em>`, rulerTip(V)) : chip(V.rule.icon, V.rule.hue, V.rule.name, '', ruleTip(V)); const n = V.gap ? `No ruler until day ${V.until}` : V.now.name; h = h.split(`${n} holds this realm.`).join(V.gap ? `${n}.` : `${n} ${V.now.many ? 'hold' : 'holds'} this realm.`); }
    if (!c) return h; return h.includes('<div class="wv-chips">') ? h.replace('<div class="wv-chips">', () => '<div class="wv-chips">' + c) : h.replace('<div class="rv-strip">', () => `<div class="rv-strip"><div class="wv-chips">${c}</div>`); }

  // ---- the panel of the map ----
  function describe(s, out) { const st = S(); if (R.know(st, s.id) < 1 || s.land < 0) return out; const w = W(), r = w.sites[s.id].realm, V = r >= 0 ? R.rulerNow(st, r) : null, L = s.kind === 'lord' ? R.lordDead(st, s.land) : null; out.rows = out.rows || []; out.realmRows = out.realmRows || [];
    if (V) out.realmRows.push([V.gap ? 'Its ruler' : 'New rule', V.gap ? `<span class="h-war">${ic('d-crown', 'lv-sym rl-in')}</span><span class="term"${rulerTip(V)}>dead since day ${V.day}</span>` : `<span class="h-${V.rule.hue}">${ic(V.rule.icon, 'lv-sym rl-in')}</span><span class="term"${ruleTip(V)}>${esc(V.rule.name)}</span>`, 'panel']);
    for (const key in R.deathsOf(st).k) { const c = key[0]; if (c !== 'i' && c !== 'u') continue; const x = newsOf(key); if (!x || x.site !== s.id || x.over || !pending().some(m => m.site === s.id && m.as === (c === 'i' ? 'ill' : 'restless'))) continue; out.rows.unshift([c === 'i' ? 'Its ruler' : 'Its lord', `<span class="h-dearth">${ic(x.icon, 'lv-sym rl-in')}</span><span class="term"${rowTip(x)}>${c === 'i' ? 'lies ill' : 'is not obeyed'}</span>`]); }
    if (L && !L.beaten) { if (!L.holds) { out.rows = out.rows.filter(q => !['Enemy', 'Enemy level', 'Condition', 'A win pays'].includes(q[0])); out.notes = (out.notes || []).filter(q => !/^The fight begins when you arrive/.test(q.text || '')); out.text = 'Wardens hold this seat.'; out.said = '<p class="mv-say">The lord is dead. Wardens hold this seat, and let you pass.</p>'; }
      out.rows.unshift(['The lord', `<span class="h-war">${ic('d-lord', 'lv-sym rl-in')}</span><span class="term"${lordTip(L)}>dead since day ${L.day}</span>${L.first ? ` <i>weaker until day ${L.until}</i>` : ''}`]); }
    return out; }

  // ---- signs on the map: at the capital of a dead ruler (once somebody has followed, the sign of the new rule), and at the seat of a dead lord ----
  const AS = { ruler: ['d-crown', 'war'], lord: ['d-lord', 'war'], wardens: ['d-lord', 'calm'], ill: ['d-ill', 'dearth'], restless: ['d-knife', 'dearth'] }; let memo = { key: null };
  function ink(ev) { const s = S(); if (!s || !s.map || !s.map.deaths || !env.badge) return; const M = s.map, key = [M.run, M.day, M.at, M.moves, Object.keys(M.deaths.k).length].join(':'); if (memo.key !== key) memo = { key, l: pending(), W: W() }; if (!memo.l.length) return; const g = ev.g, full = ev.near >= .2, far = ev.near < .12, r0 = full ? 13 : 9, me = memo.W.sites[M.at]; g.save(); g.lineJoin = 'round';
    for (const m of memo.l) { if (far && m.as !== 'ruler') continue; const p = memo.W.sites[m.site], x = ev.SX(p.x), y = ev.SY(p.y), r = Math.max(ev.radius(p, ev.f), 8); if (x < -60 || y < -60 || x > ev.vw + 60 || y > ev.vh + 60) continue; const dx = x - ev.SX(me.x), edge = full && x > 0 && x - r - 2 * r0 - 12 - m.text.length * 8.6 < 0, right = edge || (dx > 6 && dx < 150 && Math.abs(ev.SY(me.y) - y) < 70), [icon, hue] = m.rule ? [m.rule.icon, m.rule.hue] : AS[m.as], low = m.as === 'ruler' || m.as === 'ill';   // left and low at a town: above that stands the sign of a capital. At the left edge of the map it stands on the right, so that it can be read
      env.badge(g, Math.round(right ? x + r + r0 + 5 : x - r - r0 - 5), Math.round(low ? y + r * .75 + (full ? 5 : 2) : y + r * .35), r0, icon, HUE[hue], full ? m.text : null, !right); } g.restore(); }
  const legend = () => { const row = (k, hue, name, text) => `<div><span class="mv-badge lv-lg h-${hue}">${ic(k)}</span><b>${name}</b><i>${text}</i></div>`; return row('d-crown', 'war', 'A ruler is dead', 'Whoever follows changes one rule in that realm. Then its sign stands here.') + row('d-lord', 'war', 'A lord is dead', 'Somebody weaker holds the seat for some days.') + row('d-ill', 'dearth', 'A ruler lies ill', 'The panel says until which day, and the odds.') + row('d-knife', 'dearth', 'A lord is not obeyed', 'They may fall to their own men.'); };
  return { town, strip, describe, ink, legend }; }

// ---- the page of a realm in the ledger: the dead ruler with the day, and whoever follows with the rule ----
function leaf(V, h3, go) { if (!V) return ''; const who = (id, t) => go ? go(`lgp:${id}`, esc(t), 'lg-link') : esc(t);
  return `<div class="dl-leaf">${h3('Its ruler', `${V.learned.seen ? 'Seen' : 'Told'} on day ${V.learned.day}`)}<div class="lg-ev">${sym('d-crown', 'war')}<span>${who('r' + V.realm, V.how)}<i>Day ${V.day}</i></span></div><div class="lg-ev">${sym(V.rule.icon, V.rule.hue)}<span>${who('h' + V.realm, V.now.comes + '.')}<i>${V.gap ? `On day ${V.until}. ${esc(V.empty)}` : `Since day ${V.until}`}</i></span></div>
    <div class="dl-rules"><b class="t-label">${V.gap ? `From day ${V.until}` : esc(V.rule.name)}</b>${V.rule.lines.map(t => `<span>${K.rich(t)}</span>`).join('')}</div></div>`; }
const lordRow = x => x.death ? ` · <em class="term dl-row"${K.tip({ h: `${x.death.name} is dead`, i: 'd-lord', k: `Since day ${x.death.day}`, t: [x.death.how, x.death.next] })}>${x.death.first ? `weaker until day ${x.death.until}` : 'new'}</em>` : '';

const api = { SYM, make, leaf, lordRow };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DeathsView = api;
})(typeof self !== 'undefined' ? self : this);
