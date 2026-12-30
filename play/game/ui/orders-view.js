// Gravitas: the screens of travel orders (orders.js). A place further along the roads is chosen like any other: the panel names the way there, stop by stop, and the button sets out.
// While an order stands, a plate at the foot of the map says where the player is bound and what comes next, and Space goes on. Its way is drawn on the map.
(function (root) { 'use strict';
const GOLD = '#e6c887', plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, days = n => plural(n, 'day');

// u: { R, S(), esc, W() }. K: the kit
function make(u) { const { R, S, esc } = u, K = root.Kit, ic = (n, c) => K.icon(n, c), sites = () => R.world(S()).sites;
  const SIGN = { fight: ['fight', 'Enemies'], elite: ['fight', 'Strong enemies'], lord: ['name', 'The seat of a lord'], crossing: ['fight', 'A held crossing'] };
  const nameOf = id => { const s = sites()[id], k = R.know(S(), id); return k >= 2 && s.name ? s.name : k >= 2 && u.kindOf ? u.kindOf(s) : 'A place you do not know'; };
  // what is said of a way: its stops and days, what the player knows to be held on it, and how much of it they do not know
  const heldText = w => `${w.held.length === 1 ? 'A place on the way is held' : `${w.held.length} places on the way are held`} by enemies`, darkText = w => `You know nothing of ${w.dark === 1 ? '1 place' : `${w.dark} places`} on the way`;
  const listTip = w => { const mid = w.sites.slice(1, -1), show = mid.slice(0, 9); return { h: 'The way by road', k: `${plural(w.stops, 'stop')} · ${days(w.days)}`, t: show.map((id, i) => `${i + 1}. ${nameOf(id)}${w.held.includes(id) ? ' (held by enemies)' : ''}`).concat(mid.length > show.length ? [`and ${mid.length - show.length} more`] : [], ['You stop at every one of them, and meet what is there.']) }; };

  // ---- the panel: a place that is not next door ----
  function dress(side, s, chosen) { const st = S(), foot = side.querySelector('.mv-foot'); if (!foot || !st || !st.map || s.id === st.map.at || R.ways(st).some(w => w.site === s.id)) return; const r = R.roads(st, s.id), o = R.order(st), bound = o && o.to === s.id; if (!r) return;
    const old = foot.querySelector('.mv-hint'); if (!r.quick) { if (old && !foot.querySelector('.btn')) old.textContent = r.why; return; }
    const row = w => `<div class="or-road"><span class="t-label">By road</span><p><span class="term"${K.tip(listTip(w))}><b>${w.stops}</b> stops · <b>${w.days}</b> days</span></p>${w.held.length ? `<div class="or-warn ill">${ic('fight')}<span>${heldText(w)}</span></div>` : ''}${w.dark ? `<div class="or-warn">${ic('rumor')}<span>${darkText(w)}</span></div>` : ''}</div>`;
    const btn = (w, calm, cls, label) => `<button type="button" class="btn${cls}" data-rv="order:${s.id}${calm ? ':calm' : ''}">${label} · ${days(w.days)}</button>`;
    const body = document.createElement('div'); body.className = 'or-foot'; const more = r.calm ? btn(r.calm, true, ' quiet', r.calm.held.length ? 'Pass fewer enemies' : 'Go round the enemies') : '';
    body.innerHTML = row(r.quick) + (chosen ? (bound ? `<div class="mv-hint">You are on your way there. Space goes on.</div>` : btn(r.quick, false, '', 'Go there') + more + `<div class="mv-hint">You stop at every place on the way. Space goes on from each.</div>`) : `<div class="mv-hint">Click to choose this place.</div>`);
    // what else can be done stands below it: off the road (ui/ways-view.js), where the land allows that
    const off = foot.querySelector('[data-rv^="offroad"]'); if (off) { const how = foot.querySelector('.wy-how'), hint = foot.querySelector('.mv-hint'); off.classList.add('quiet'); if (hint && !off.disabled) hint.remove(); if (how) { how.classList.add('or-off'); const m = how.querySelector('.wy-ms'), t = how.querySelector('.t-label'), i = how.querySelector('.wy-hd i'); if (m) m.remove(); if (i) i.remove(); if (t) t.textContent = 'Off the road'; foot.prepend(body); body.after(how); } else foot.prepend(body); } else { if (old) old.remove(); foot.prepend(body); } }

  // ---- the plate at the foot of the map ----
  function plate() { const st = S(), o = R.order(st); if (!o) return ''; const to = o.name || nameOf(o.to);
    if (!o.next) return `<div class="or-plate"><div class="or-to"><span class="t-label">Bound for</span><b>${esc(to)}</b></div><div class="or-next ill">${esc(o.why)}</div><button type="button" class="btn quiet or-end" data-rv="order:end">Stop here</button></div>`;
    const n = o.next, s = sites()[n.site], last = n.site === o.to, sg = n.known >= 2 && SIGN[s.kind] && n.held ? SIGN[s.kind] : null, d = R.sight(st, n.site), gr = sg && d && d.land ? s.danger : 0;
    return `<div class="or-plate"><div class="or-to"><span class="t-label">Bound for</span><b>${esc(to)}</b><i class="term"${K.tip(listTip(o))}><em>${o.stops}</em> ${o.stops === 1 ? 'stop' : 'stops'} · <em>${o.days}</em> ${o.days === 1 ? 'day' : 'days'}</i></div>
      <div class="or-next"><span class="t-label">Next</span><b>${last ? 'You arrive' : esc(nameOf(n.site))}</b><i>${days(n.days)}${sg ? ` <span class="or-held">${ic(sg[0])}${esc(sg[1])}${gr > 1 ? `, ${gr > 2 ? 'deadly' : 'dangerous'}` : ''}</span>` : ''}</i></div>
      <button type="button" class="btn or-go" data-rv="order:on">Go on<kbd>Space</kbd></button><button type="button" class="btn quiet or-end" data-rv="order:end"${K.tip({ h: 'Stop here', t: 'You take back the order and go where you like.' })}>Stop here</button></div>`; }

  // ---- on the map: the way of the order, or of the place that is chosen ----
  function ink(ev, sel) { const st = S(); if (!st || !st.map) return; const o = R.order(st), g = ev.g, far = sel && sel.id !== st.map.at && !(o && o.to === sel.id) && !R.ways(st).some(w => w.site === sel.id) ? R.roads(st, sel.id) : null;
    const line = (w, strong) => { const q = [0, 0, 0], wd = Math.max(.6, Math.min(1, ev.near)); g.save(); g.lineJoin = g.lineCap = 'round'; g.beginPath(); w.edges.forEach((k, i) => { const p = ev.P.ways[k]; if (!p) return; const rev = ev.W.edges[k].b === w.sites[i], gap = id => Math.min(p.len * .32, (ev.near >= .4 || id === w.sites[0] ? Math.max(ev.radius(ev.site(id), ev.f), 6) + 4 : 0) / ev.z), d0 = gap(w.sites[i]), d1 = p.len - gap(w.sites[i + 1]), n = Math.max(6, Math.ceil((d1 - d0) * ev.z / 14)); for (let j = 0; j <= n; j++) { const d = d0 + (d1 - d0) * j / n; ev.along(p.p, p.L, rev ? p.len - d : d, q); j ? g.lineTo(ev.SX(q[0]), ev.SY(q[1])) : g.moveTo(ev.SX(q[0]), ev.SY(q[1])); } });
      g.strokeStyle = 'rgba(7,9,12,.66)'; g.lineWidth = 7.5 * wd; g.stroke(); g.strokeStyle = GOLD; g.lineWidth = (strong ? 3.2 : 2.4) * wd; g.globalAlpha = strong ? 1 : .8; g.setLineDash(strong ? [] : [9 * wd, 7 * wd]); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
      for (const id of w.sites.slice(1, -1)) { const s = ev.site(id), x = ev.SX(s.x), y = ev.SY(s.y), r = 4.6 * wd; if (ev.near >= .4 && ev.K[id]) continue; g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.closePath(); g.fillStyle = '#12151a'; g.fill(); g.strokeStyle = GOLD; g.lineWidth = 1.4; g.stroke(); }   // the stops, where the map shows no sign of its own
      g.restore(); };
    const flag = (id, txt) => { const s = ev.site(id), r = Math.max(ev.radius(s, ev.f), 6), x = ev.SX(s.x), y = ev.SY(s.y); if (x < 30 || y < 30 || x > ev.vw - 30 || y > ev.vh - 30) return; g.save(); g.font = '600 11px Cinzel, serif'; const w = Math.ceil(g.measureText(txt).width) + 16, bx = Math.round(x - w / 2) + .5, by = Math.round(y + r + 9) + .5; g.fillStyle = '#12151a'; g.strokeStyle = 'rgba(7,9,12,.8)'; g.lineWidth = 4; g.strokeRect(bx, by, w, 19); g.fillRect(bx, by, w, 19); g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(bx, by, w, 19); g.fillStyle = '#f6e9cb'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, bx + w / 2, by + 10.5); g.restore(); };
    if (o && o.edges) { line(o, !far); flag(o.to, days(o.days)); } if (far && far.quick) { line(far.quick, false); flag(sel.id, days(far.quick.days)); } }
  return { dress, plate, ink }; }

root.OrdersView = { make };
})(typeof self !== 'undefined' ? self : this);
