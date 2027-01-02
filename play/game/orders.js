// Gravitas: travel orders. The player names a place further along the roads than the next one, and walks there stop by stop.
//
// An order skips nothing. It is one place kept in the run, S.map.order; every leg of it is one ordinary travel() to a neighbouring site, with its days, its fight, its event or its
// town, and the player sets out on each leg themselves (goOn). So it costs what the same way costs by hand, and nothing in the game has to know of it.
//
//   roads(S, id)      the ways to a site by road: { to, quick, calm, why }. quick: the fewest days. calm: the way with the fewest held places on it that the player knows of, where it has
//                     fewer than the quick one; or null. Both: { days, stops, sites: [from … to], edges, held: [the known held sites between], dark: sites between that the player knows
//                     nothing of }. why: the reason there is no way, or null
//   setOrder(S, id, calm)   the order to go there. dropOrder(S) takes it back
//   order(S)          the order that stands: { to, name, calm, days, stops, sites, edges, held, dark, next: { site, days, way, known, held } | null, why }, or null. The way is reckoned
//                     anew from where the player stands, so it follows them when a fight throws them back, and goes round a seat that a lord has taken
//   goOn(S)           walks the next leg of it
//
// It ends when the player stands at the place (whatever they meet there), and when they travel by hand to a place that does not lie on it.
// A way never leads through the seat of a lord who still holds it: there you fight or you turn back (run.js, reckon). A seat can be the end of an order.
(function (root) { 'use strict';
const FIGHTS = ['fight', 'elite', 'lord', 'crossing'];

function attach(E, api) {   // E: what the run hands over; api: its list of functions as it stands
  const on = S => !!(S && S.map && S.map.at != null && E.worldOf(S)), siteOf = (S, id) => E.worldOf(S).sites[id];
  // held by enemies, as far as the player knows. A site they emptied counts once they have learned who came (LIVING.held would tell them: to ask it is to know)
  const knownHeld = (S, id) => { if (E.know(S, id) < 2 || !FIGHTS.includes(siteOf(S, id).kind)) return false; if (!S.map.done[id]) return true; const x = (S.map.slots || {})[id]; return !!(x && x.k && x.by && x.by.f); };
  // The fewest days from where the player stands to every site, by the days the ways take this character. `calm`: a held place that the player knows of counts for so much that the way goes round it
  // wherever it can. Kept until something changes that the ways could hang on
  const HELD = 1000; let memo = { key: null, S: null };
  function reach(S, calm) { const M = S.map, key = [M.run, M.start, M.at, M.day, M.moves, M.won, M.lords, M.dealt, S.me.followers.join(), Object.values(S.me.gear).join(), S.me.traits.join(), Object.values(M.seen).reduce((a, b) => a + b, 0)].join('|'); if (memo.key !== key || memo.S !== S) memo = { key, S }; const k = calm ? 'calm' : 'quick'; if (memo[k]) return memo[k];
    const W = E.worldOf(S), N = W.sites.length, d = new Float64Array(N).fill(1e9), via = new Int32Array(N).fill(-1), by = new Int32Array(N).fill(-1), shut = new Uint8Array(N), heavy = new Uint8Array(N), from = M.at, hk = [0], hv = [from]; d[from] = 0;
    for (const s of W.sites) { if (s.kind === 'lord' && E.heldSeat(S, s)) shut[s.id] = 1; if (calm && knownHeld(S, s.id)) heavy[s.id] = 1; }
    const put = (q, v) => { let i = hk.length; hk.push(q); hv.push(v); while (i > 0) { const p = (i - 1) >> 1; if (hk[p] <= q) break; hk[i] = hk[p]; hv[i] = hv[p]; i = p; } hk[i] = q; hv[i] = v; };
    const take = () => { const k0 = hk[0], v0 = hv[0], q = hk.pop(), v = hv.pop(), n = hk.length; if (n) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && hk[c + 1] < hk[c]) c++; if (hk[c] >= q) break; hk[i] = hk[c]; hv[i] = hv[c]; i = c; } hk[i] = q; hv[i] = v; } return [k0, v0]; };
    while (hk.length) { const [q, v] = take(); if (q > d[v] || (v !== from && shut[v])) continue; for (const ei of W.sites[v].edges || []) { const e = W.edges[ei], u = e.a === v ? e.b : e.a, c = q + E.daysOf(S, e) + (v !== from && heavy[v] ? HELD : 0); if (c < d[u]) { d[u] = c; via[u] = v; by[u] = ei; put(c, u); } } }
    return memo[k] = { d, via, by }; }
  function road(S, id, calm) { const W = E.worldOf(S), from = S.map.at, X = reach(S, calm); if (X.d[id] >= 1e9) return null; const sites = [id], edges = []; for (let v = id; v !== from; v = X.via[v]) { edges.push(X.by[v]); sites.push(X.via[v]); } sites.reverse(); edges.reverse(); const mid = sites.slice(1, -1);
    return { days: edges.reduce((a, k) => a + E.daysOf(S, W.edges[k]), 0), stops: edges.length, sites, edges, held: mid.filter(x => knownHeld(S, x)), dark: mid.filter(x => E.know(S, x) < 2).length }; }
  const NONE = 'No road leads there, except through the seat of a lord.';
  function roads(S, id) { if (!on(S) || !siteOf(S, id) || id === S.map.at) return null; const quick = road(S, id, false); if (!quick) return { to: id, quick: null, calm: null, why: NONE }; const c = quick.held.length ? road(S, id, true) : null; return { to: id, quick, calm: c && c.held.length < quick.held.length ? c : null, why: null }; }

  // The way that was drawn is kept to its end, as long as it is open and no longer than any other: two ways of the same length do not take turns
  function kept(S, o, w) { const i = w && o.way ? o.way.indexOf(S.map.at) : -1; if (i < 0 || o.way[o.way.length - 1] !== o.to) return w; const W = E.worldOf(S), sites = o.way.slice(i), edges = [];
    for (let j = 1; j < sites.length; j++) { const x = W.sites[sites[j]], k = (W.sites[sites[j - 1]].edges || []).find(k => W.edges[k].a === sites[j] || W.edges[k].b === sites[j]); if (k == null || (j < sites.length - 1 && x.kind === 'lord' && E.heldSeat(S, x))) return w; edges.push(k); }
    const days = edges.reduce((a, k) => a + E.daysOf(S, W.edges[k]), 0), mid = sites.slice(1, -1), held = mid.filter(x => knownHeld(S, x)); if (days > w.days || held.length > w.held.length) return w;
    return { days, stops: edges.length, sites, edges, held, dark: mid.filter(x => E.know(S, x) < 2).length }; }
  function order(S) { const o = on(S) && S.map.order; if (!o || o.to === S.map.at || !siteOf(S, o.to)) return null; const R = roads(S, o.to), w = R && kept(S, o, (o.calm && R.calm) || R.quick), s = siteOf(S, o.to), name = E.know(S, o.to) >= 2 && s.name ? s.name : null; if (!w) return { to: o.to, name, calm: !!o.calm, next: null, why: NONE };
    const n = w.sites[1], e = E.worldOf(S).edges[w.edges[0]]; return Object.assign({ to: o.to, name, calm: !!o.calm, why: null }, w, { next: { site: n, days: E.daysOf(S, e), way: e.kind || 'road', known: E.know(S, n), held: knownHeld(S, n) } }); }
  function setOrder(S, id, calm) { const R = E.idleNow(S) && roads(S, id); if (!R || !R.quick) return false; S.map.order = { to: id, way: (calm && R.calm || R.quick).sites }; if (calm && R.calm) S.map.order.calm = 1; return true; }
  const dropOrder = S => { if (!on(S) || !S.map.order) return false; delete S.map.order; return true; };
  let going = false;
  function goOn(S) { const o = E.idleNow(S) ? order(S) : null; if (!o || !o.next) return false; going = true; try { return api.travel(S, o.next.site); } finally { going = false; } }
  // every way the player takes, by an order or by hand
  function travel(S, id) { const o = on(S) ? S.map.order : null, was = o && !going ? order(S) : null, ok = E.travel(S, id); if (ok && o && S.map.order && (S.map.at === o.to || (!going && !(was && was.sites && was.sites.includes(id))))) delete S.map.order; return ok; }
  return { travel, api: { roads, order, setOrder, dropOrder, goOn } }; }

const api = { attach };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Orders = api;
})(typeof self !== 'undefined' ? self : this);
