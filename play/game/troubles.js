// Gravitas — the living land, step 1 (design/world/living/LIVING.md; section 0 holds the owner's rulings).
// Troubles (war, fever, failed harvest, fair), the news of them, emptied sites that somebody else takes, and enemies that ran and are met again.
// The numbers and the words are in data/troubles.js. This file has two parts:
//   1. The chronicle: the troubles of one world. They begin anywhere on the continent, by their own causes. Nothing in this part knows where the
//      traveller is: a chronicle is made from a world and a seed alone, so two walks through one world see the same troubles.
//   2. living(E): what a run does with it (run.js hands over what it needs as E and lays the result over its own functions, at its end).
// Rolled, not laid down whole: the order of the stages of a trouble is fixed and known; how long a stage lasts is a span, and what its last
// stage ends in is a chance. Every roll comes from the run's seed and the number of the trouble, so a saved run keeps none of them. A later
// step may turn a trouble (`turned`, below): set the length of a stage, shift a chance, or decide an end.
(function (root) { 'use strict';
const NODE = typeof module !== 'undefined' && module.exports;
const DATA = NODE ? require('./data/troubles.js') : root.TroublesData;
const TUNE = DATA.TUNE, SLOTS = DATA.SLOTS, KINDS = DATA.KINDS, STAGES = DATA.STAGES, RUMOUR = DATA.RUMOUR, AGAIN = DATA.AGAIN;

// ---- dice ----
const mix = (a, b) => { let h = ((a >>> 0) ^ Math.imul((b | 0) + 0x9e3779b9, 0x85ebca6b)) >>> 0; h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0; h = Math.imul(h ^ (h >>> 12), 0x297a2d39) >>> 0; return (h ^ (h >>> 15)) >>> 0; };
const rng = seed => { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const one = (r, l) => l[Math.min(l.length - 1, Math.floor(r() * l.length))];
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

// ======================================================================================================== the continent, as troubles need it
const GEO = new WeakMap(), SHARED = new WeakMap();   // by world; and by the ways of a continent, whose worlds differ only in what their sites hold
function geoOf(W) { let g = GEO.get(W); if (g) return g; const sig = W.sites.map(s => s.kind === 'town' ? s.sub + s.realm : '').join(','); g = SHARED.get(W.edges); if (g && g.sig === sig) { GEO.set(W, g); return g; } const S = W.sites, adj = S.map(() => []), next = W.lands.map(() => new Set()), ok = l => l != null && l >= 0 && !!W.lands[l];
  for (const e of W.edges) { adj[e.a].push([e.b, e.days]); adj[e.b].push([e.a, e.days]); const a = S[e.a].land, b = S[e.b].land; if (a !== b && ok(a) && ok(b)) { next[a].add(b); next[b].add(a); } }
  g = { W, adj, next, towns: S.filter(s => s.kind === 'town'), dist: new Map(), fronts: null, bread: null, sig }; GEO.set(W, g); SHARED.set(W.edges, g); return g; }
// days of road from one site to every other, by the quickest way. Kept once asked for.
function daysFrom(g, src) { let d = g.dist.get(src); if (d) return d; const N = g.W.sites.length; d = new Float32Array(N).fill(1e9); d[src] = 0; const H = [[0, src]];
  const up = i => { while (i > 0) { const p = (i - 1) >> 1; if (H[p][0] <= H[i][0]) break; [H[p], H[i]] = [H[i], H[p]]; i = p; } };
  const down = () => { let i = 0; for (;;) { const l = i * 2 + 1, r = l + 1; let m = i; if (l < H.length && H[l][0] < H[m][0]) m = l; if (r < H.length && H[r][0] < H[m][0]) m = r; if (m === i) break; [H[m], H[i]] = [H[i], H[m]]; i = m; } };
  while (H.length) { const [c, x] = H[0], last = H.pop(); if (H.length) { H[0] = last; down(); } if (c > d[x]) continue; for (const [y, w] of g.adj[x]) { const n = c + w; if (n < d[y]) { d[y] = n; H.push([n, y]); up(H.length - 1); } } }
  if (g.dist.size > 400) g.dist.clear(); g.dist.set(src, d); return d; }
// the quickest way from one site to another, as a list of sites
function wayOf(g, a, b) { const D = daysFrom(g, a), out = [b]; let x = b, guard = 0; if (D[b] >= 1e9) return [a, b]; while (x !== a && guard++ < 5000) { let best = -1; for (const [y, w] of g.adj[x]) if (Math.abs(D[y] + w - D[x]) < 1e-3 && (best < 0 || y < best)) best = y; if (best < 0) break; out.push(x = best); } return out.reverse(); }
const settlements = (W, land) => (W.lands[land].sites || []).filter(id => W.sites[id].kind === 'town');
// the chief place of a land: its city, else its first town, else its first village, else the seat of its lord
const chief = (W, land) => { const t = settlements(W, land).sort((a, b) => a - b), sub = k => t.find(id => W.sites[id].sub === k); return t.length ? (sub('city') != null ? sub('city') : sub('town') != null ? sub('town') : t[0]) : W.lands[land].seat != null ? W.lands[land].seat : (W.lands[land].sites || [])[0]; };
const breadOf = g => g.bread || (g.bread = g.W.lands.filter(l => l && l.realm != null && l.realm >= 0 && settlements(g.W, l.id).filter(id => g.W.sites[id].sub === 'village').length >= 2).map(l => l.id));
const short = (W, r) => { const R = r == null || r < 0 ? null : W.realms[r]; if (!R) return 'nobody'; const m = /^the (?:Kingdom|League|Realm|See) of (.+)$/.exec(R.name); return m ? m[1] : R.name; };   // Sevar, Hendreth, the Varsk March
// Every way over a border between two rival realms can be a front. The host of `a` crosses there and goes for the nearest settlement of `b` within
// `frontReach` days of road, and then for the next nearest. Ways that lead to the same first settlement are one front.
function frontsOf(g, a, b) { const W = g.W, S = W.sites, out = new Map();
  for (const e of W.edges) { let x = e.a, y = e.b; if (S[x].realm === b && S[y].realm === a) [x, y] = [y, x]; if (S[x].realm !== a || S[y].realm !== b) continue;
    const D = daysFrom(g, y), towns = g.towns.filter(s => s.realm === b && D[s.id] <= TUNE.frontReach).sort((p, q) => D[p.id] - D[q.id] || p.id - q.id).slice(0, 2).map(s => s.id);
    if (!towns.length || (out.has(towns[0]) && out.get(towns[0]).reach <= D[towns[0]])) continue;
    const lands = l => [...new Set(l.map(id => S[id].land))].filter(l => l != null && l >= 0 && W.lands[l]);
    out.set(towns[0], { a, b, border: y, reach: D[towns[0]], towns, hot: [lands(wayOf(g, x, towns[0])), towns.length > 1 ? lands(wayOf(g, towns[0], towns[1])) : []] }); }
  return [...out.values()]; }
function fronts(g) { if (g.fronts) return g.fronts; const out = []; for (const r of g.W.realms) for (const q of r.rivals || []) if (r.id < q) { out.push(...frontsOf(g, r.id, q)); out.push(...frontsOf(g, q, r.id)); } return g.fronts = out; }

// ======================================================================================================== 1. the chronicle
// A trouble: { id, kind, born, seat (the site it is reckoned from), plan (where it goes: fixed when it begins), u (its dice),
//   ev: [{ day, what, sites (where the news starts from), p (the place it names), k }] in the order of the days,
//   hot: [[land, from, to]] (marked: 1 fight in 3 against its people), hard: [[land, from, to]] (its worst stage: a grade harder),
//   shut: [[site, from, to]], dear: [[site, from, to, per cent]], realms: [[realm, from, to, per cent]], lost: [[site, from, how]] (for the rest of the run),
//   held: [[land, from, realm]] (for the rest of the run), fair: { site, from, to }, over (the day its last stage ends), end (the day its marks are gone) }
// turned: { [id]: { len: { stage: days }, odds: { chance: +/- }, end: { chance: true | false } } }. The stages and chances of each kind are named in the builders below.
//   and, for the deeds of the traveller (deeds.js, step 2): add { stage: +/- days } on the length that was rolled, min { stage: days } below which no stage is cut
//   (the days that have passed already), stop: a day after which a fever strikes no further town, over: the day on which the whole trouble ends.
const span = (T, tw, key, s, i) => tw && tw.len && tw.len[key] != null ? Math.max(0, tw.len[key] | 0) : Math.max((tw && tw.min && tw.min[key]) || 0, s[0] + Math.floor(T.u[i] * (s[1] - s[0] + 1)) + ((tw && tw.add && tw.add[key]) || 0));
// the same span as it is told: [least, most] days, with what a deed took off it
const spanOf = (tw, key, s) => tw && key && ((tw.add && tw.add[key]) || (tw.min && tw.min[key])) ? s.map(n => Math.max((tw.min && tw.min[key]) || 0, n + ((tw.add && tw.add[key]) || 0))) : s;
const oddsOf = (tw, key, p) => Math.max(0, Math.min(1, p + ((tw && tw.odds && tw.odds[key]) || 0)));
const chance = (T, tw, key, p, i) => tw && tw.end && tw.end[key] != null ? !!tw.end[key] : T.u[i] < oddsOf(tw, key, p);
// war. Stages: muster, march0, siege0, march1, siege1. Chances: falls0, sacked0, falls1, sacked1.
function buildWar(C, T, tw) { const t = TUNE, P = T.plan, W = C.W, cap = r => W.realms[r].capital, ev = [], hot = [], hard = [], shut = [], lost = [], held = []; let d = T.born;
  ev.push({ day: d, what: 'muster', sites: [cap(P.a), cap(P.b)], p: P.towns[0] }); d += span(T, tw, 'muster', t.muster, 0); const from0 = d; let end = d;
  for (let k = 0; k < P.towns.length; k++) { const town = P.towns[k], s = W.sites[town], m0 = d; ev.push({ day: d, what: 'march', sites: [k ? P.towns[k - 1] : P.border], p: town, k }); d += span(T, tw, 'march' + k, t.march, 1 + k * 4);
    const L = span(T, tw, 'siege' + k, t.siege, 2 + k * 4); ev.push({ day: d, what: 'siege', sites: [town], p: town, k }); shut.push([town, d, d + L]); hard.push([s.land, d, d + L]); d += L;
    const falls = s.sub !== 'city' && chance(T, tw, 'falls' + k, t.falls[k] || 0, 3 + k * 4), sacked = falls && chance(T, tw, 'sacked' + k, t.sacked, 4 + k * 4);   // a city is besieged and never falls: the war ends at its wall
    ev.push({ day: d, what: !falls ? 'relief' : sacked ? 'sack' : 'taken', sites: [town], p: town, k }); if (sacked) lost.push([town, d, 'sack']); else if (falls) held.push([s.land, d, P.a]);
    for (const l of new Set(P.hot[k].concat(s.land))) hot.push([l, k ? m0 : from0, 0]); end = d; if (!falls) break; }
  ev.push({ day: end, what: 'truce', sites: [cap(P.a), cap(P.b)], p: P.towns[0] }); for (const h of hot) h[2] = end + t.after;
  return Object.assign(T, { ev, hot, hard, shut, lost, held, dear: [], realms: [[P.a, T.born, end, t.dear.war], [P.b, T.born, end, t.dear.war]], fair: null, over: end, end: end + t.after }); }
// fever. Per town it reaches (k = 0, 1, ...): stages fever<k>, cordon<k>; chance empties<k> (a village alone).
function buildFever(C, T, tw) { const t = TUNE, W = C.W, ev = [], hot = [], shut = [], dear = [], lost = []; let end = T.born;
  T.plan.struck.forEach(([s, d], k) => { if (tw && tw.stop != null && d > tw.stop) return; const f = span(T, tw, 'fever' + k, t.fever, 3 * k), c = span(T, tw, 'cordon' + k, t.cordon, 3 * k + 1), gone = W.sites[s].sub === 'village' && chance(T, tw, 'empties' + k, t.empties, 3 * k + 2);
    ev.push({ day: d, what: 'fever', sites: [s], p: s, k }, { day: d + f, what: 'cordon', sites: [s], p: s, k }, { day: d + f + c, what: gone ? 'empty' : 'passed', sites: [s], p: s, k });
    dear.push([s, d, d + f, t.dear.fever]); shut.push([s, d + f, d + f + c]); hot.push([W.sites[s].land, d, d + f + c]); if (gone) lost.push([s, d + f + c, 'empty']); end = Math.max(end, d + f + c); });
  ev.sort((a, b) => a.day - b.day); return Object.assign(T, { ev, hot, hard: [], shut, dear, lost, held: [], realms: [], fair: null, over: end, end }); }
// failed harvest. Stages: dearth, hunger, flight. Chance: leaves<the number of the village in the plan>.
function buildHarvest(C, T, tw) { const t = TUNE, W = C.W, P = T.plan, ev = [], hot = [], shut = [], dear = [], lost = [], c = [T.seat], d1 = T.born + span(T, tw, 'dearth', t.dearth, 0), d2 = d1 + span(T, tw, 'hunger', t.hunger, 1), d3 = d2 + span(T, tw, 'flight', t.flight, 2); let v = 0;
  ev.push({ day: T.born, what: 'failed', sites: c, p: T.seat }, { day: d1, what: 'hunger', sites: c, p: T.seat }, { day: d2, what: 'flight', sites: c, p: T.seat }, { day: d3, what: 'over', sites: c, p: T.seat });
  for (const l of P.lands) { hot.push([l, d1, d3]); for (const s of settlements(W, l)) { dear.push([s, T.born, d1, t.dear.harvest]); if (W.sites[s].sub === 'village') { shut.push([s, d1, d2]); if (chance(T, tw, 'leaves' + v, oddsOf(tw, 'leaves', t.leaves), 3 + Math.min(v, 36))) lost.push([s, d2, 'empty']); v++; } else dear.push([s, d1, d3, t.dear.harvest]); } }
  return Object.assign(T, { ev, hot, hard: P.lands.map(l => [l, d2, d3]), shut, dear, lost, held: [], realms: [], fair: null, over: d3, end: d3 }); }
// fair. Stage: lasts. The day it opens is cried, and is no roll.
function buildFair(C, T, tw) { const t = TUNE, s = T.seat, a = T.born + t.ahead, b = a + span(T, tw, 'lasts', t.lasts, 0);
  return Object.assign(T, { ev: [{ day: T.born, what: 'cried', sites: [s], p: s }, { day: a, what: 'opens', sites: [s], p: s }, { day: b, what: 'closes', sites: [s], p: s }], hot: [[C.W.sites[s].land, a, b]], hard: [], shut: [], dear: [[s, a, b, t.dear.fair]], lost: [], held: [], realms: [], fair: { site: s, from: a, to: b }, over: b, end: b }); }
const BUILD = { war: buildWar, fever: buildFever, harvest: buildHarvest, fair: buildFair };
// a trouble that a deed ended (over: the day): what was still to come does not come, and what stands ends on that day. What happened before stays as it was
function cutShort(C, T, day) { if (day >= T.over) return T; const t = TUNE, last = { war: 'truce', fever: 'passed', harvest: 'over', fair: 'closes' }[T.kind], sites = T.kind === 'war' ? [C.W.realms[T.plan.a].capital, C.W.realms[T.plan.b].capital] : null, open = T.shut.filter(x => x[1] <= day && day < x[2]).map(x => x[0]), was = T.ev[T.ev.length - 1], more = T.kind === 'war' ? t.after : 0;
  const ev = T.ev.filter(e => e.day <= day), clip = (l, i, n) => l.filter(x => x[i] < day + n && (x[i] <= day)).map(x => { const y = x.slice(); y[i + 1] = Math.min(y[i + 1], day + n); return y; });
  if (T.kind === 'war' && open.length) { const e = ev.filter(e => e.p === open[0]).pop(); ev.push({ day, what: 'relief', sites: [open[0]], p: open[0], k: e ? e.k : 0 }); }
  if (T.kind === 'fever') for (const s of open.length ? open : [T.seat]) ev.push({ day, what: 'passed', sites: [s], p: s, k: Math.max(0, T.plan.struck.findIndex(x => x[0] === s)) }); else ev.push({ day, what: last, sites: sites || was.sites, p: was.p });
  return Object.assign(T, { ev, hot: clip(T.hot, 1, more), hard: clip(T.hard, 1, 0), shut: clip(T.shut, 1, 0), dear: clip(T.dear, 1, 0), realms: clip(T.realms, 1, 0), lost: T.lost.filter(x => x[1] <= day), held: T.held.filter(x => x[1] <= day), fair: T.fair ? Object.assign({}, T.fair, { to: Math.min(T.fair.to, day) }) : null, over: day, end: day + more }); }
const build = (C, T, tw) => { BUILD[T.kind](C, T, tw || null); return tw && tw.over != null ? cutShort(C, T, tw.over) : T; };

const CHRON = new WeakMap();
// the numbers a run began with (data/troubles.js, BEGUN)
const TUNED = { [DATA.BEGUN.now]: Object.fromEntries(Object.keys(DATA.BEGUN[1]).map(k => [k, TUNE[k]])), 1: DATA.BEGUN[1] }; let tuned = DATA.BEGUN.now;
const asBegun = n => { n = TUNED[n] ? n : 1; if (n !== tuned) { if (tuned === DATA.BEGUN.now) for (const k in TUNED[tuned]) TUNED[tuned][k] = TUNE[k]; Object.assign(TUNE, TUNED[n]); tuned = n; } };
function chronicle(W, seed) { let m = CHRON.get(W); if (!m) CHRON.set(W, m = new Map()); const key = seed + '/' + tuned; let C = m.get(key); if (C) return C; if (m.size > 3) m.clear();
  C = { W, seed: seed >>> 0, g: geoOf(W), list: [], next: { day: TUNE.opening > 0 ? -TUNE.opening : TUNE.first, gap: TUNE.gap, bag: [], fills: 0, k: 0, open: TUNE.opening > 0 }, busy: { wars: new Map(), struck: new Map(), lands: new Map(), fairs: new Map() }, nat: [], turned: null, key: '', idx: null, byId: new Map() };
  C.reach = day => reach(C, day); C.turn = turned => turn(C, turned); m.set(key, C); return C; }
// Where and when troubles begin. Each begins by its own cause, from the dice of its own number; what stood before it is reckoned by the
// natural course of the earlier ones (C.nat), so that turning one trouble moves no other.
function reach(C, until) { const t = TUNE, N = C.next, W = C.W, g = C.g, B = C.busy, S = W.sites, busy = (m, key, d) => m.get(key) > d; let grew = false;
  while (N.day <= until) { if (!N.bag.length) { const r = rng(mix(C.seed, 90001 + N.fills++)); N.bag = t.bag.slice(); for (let i = N.bag.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [N.bag[i], N.bag[j]] = [N.bag[j], N.bag[i]]; }
      if (N.open) { const i = N.bag.findIndex(x => x !== 'fair'); N.bag.push(N.bag.splice(i, 1)[0]); } }   // the trouble that is under way as a run begins is never a fair
    const kind = N.bag.pop(), day = N.day, id = N.k++, r = rng(mix(C.seed, 1000 + id)), T = { id, kind, born: day, u: null }, gone = new Set(), hotSoon = l => C.nat.some(n => n.hot.some(h => h[0] === l && h[1] <= day + t.ahead && day < h[2]));
    for (const n of C.nat) for (const [x, from] of n.lost) if (from <= day) gone.add(x);
    const pair = w => Math.min(w.a, w.b) + ':' + Math.max(w.a, w.b), pickOf = l => l.length ? l[Math.floor(r() * l.length)] : null; let made = false;
    if (kind === 'war') { const live = C.nat.filter(n => n.kind === 'war' && n.born <= day && day < n.over).length, w = live >= t.wars ? null : pickOf(fronts(g).filter(w => !busy(B.wars, pair(w), day) && !gone.has(w.towns[0])));
      if (w) { T.seat = w.towns[0]; T.plan = w; made = true; } }
    else if (kind === 'fever') { const o = pickOf(g.towns.filter(s => s.sub !== 'village' && !busy(B.struck, s.id, day) && !gone.has(s.id)));
      if (o) { const struck = new Map([[o.id, day]]), jobs = [[day + t.spread[0] + Math.floor(r() * (t.spread[1] - t.spread[0] + 1)), o.id], [day + t.second, o.id]];   // it goes on to the nearest town it has not struck, within `reach` days of road
        while (jobs.length && struck.size < t.most) { jobs.sort((x, y) => x[0] - y[0]); const [d, from] = jobs.shift(), D = daysFrom(g, from); let best = -1;
          for (const s of g.towns) if (!struck.has(s.id) && !busy(B.struck, s.id, d) && !gone.has(s.id) && D[s.id] <= t.reach && (best < 0 || D[s.id] < D[best] || (D[s.id] === D[best] && s.id < best))) best = s.id;
          if (best < 0) continue; struck.set(best, d); jobs.push([d + t.spread[0] + Math.floor(r() * (t.spread[1] - t.spread[0] + 1)), best]); if (S[best].sub === 'city') jobs.push([d + t.second, best]); }
        T.seat = o.id; T.plan = { struck: [...struck] }; made = true; } }
    else if (kind === 'harvest') { const l = pickOf(breadOf(g).filter(l => !busy(B.lands, l, day)));
      if (l != null) { const lands = [l]; for (const n of [...g.next[l]].sort((a, b) => a - b)) if (lands.length < t.lands && W.lands[n].realm === W.lands[l].realm && breadOf(g).includes(n) && !busy(B.lands, n, day)) lands.push(n); T.seat = chief(W, l); T.plan = { lands }; made = true; } }
    else { const s = pickOf(g.towns.filter(s => s.sub !== 'village' && !busy(B.fairs, s.id, day) && !gone.has(s.id) && !hotSoon(s.land))); if (s) { T.seat = s.id; T.plan = {}; made = true; } }
    if (made) { T.u = Array.from({ length: 48 }, r); build(C, T, null); const n = { id, kind, born: T.born, over: T.over, end: T.end, hot: T.hot.map(h => h.slice()), lost: T.lost.map(h => h.slice()) }; C.nat.push(n);
      if (kind === 'war') B.wars.set(pair(T.plan), n.end + t.again); else if (kind === 'fever') for (const h of T.shut) B.struck.set(h[0], h[2] + t.again); else if (kind === 'harvest') for (const l of T.plan.lands) B.lands.set(l, n.end + t.again); else B.fairs.set(T.seat, n.end + t.again);
      if (C.turned && C.turned[id]) build(C, T, C.turned[id]); C.list.push(T); C.byId.set(id, T); grew = true; }
    if (N.open) { N.open = false; N.day = t.first; } else { N.day += Math.max(t.least, Math.round(N.gap)); N.gap *= t.shrink; } }
  if (grew) C.idx = null; return C; }
function turn(C, turned) { if (turned === C.turned) return C; const key = turned && Object.keys(turned).length ? JSON.stringify(turned) : ''; if (key !== C.key) { const was = C.turned || {}, now = turned || {};
    for (const T of C.list) if (JSON.stringify(was[T.id] || null) !== JSON.stringify(now[T.id] || null)) build(C, T, now[T.id]); C.idx = null; C.key = key; } C.turned = turned || null; return C; }

// ---- what stands where on a day ----
// One worst stage on a land at a time: where the worst stages of two troubles would meet in one land, the earlier trouble has the land.
function index(C) { if (C.idx) return C.idx; const I = { shut: new Map(), lost: new Map(), hot: new Map(), hard: new Map(), dear: new Map(), held: new Map(), realms: [] }, add = (m, k, v) => { let l = m.get(k); if (!l) m.set(k, l = []); l.push(v); };
  for (const T of C.list) { for (const [s, a, b] of T.shut) add(I.shut, s, [a, b, T]); for (const [l, a, b] of T.hot) add(I.hot, l, [a, b, T]); for (const [l, a, b] of T.hard) { const had = I.hard.get(l); if (!had || !had.some(x => x[0] < b && a < x[1])) add(I.hard, l, [a, b, T]); } for (const [s, a, b, pct] of T.dear) add(I.dear, s, [a, b, T, pct]);
    for (const [s, a, how] of T.lost) { const o = I.lost.get(s); if (!o || o[0] > a) I.lost.set(s, [a, how, T]); } for (const [l, a, realm] of T.held) add(I.held, l, [a, realm, T]); for (const [realm, a, b, pct] of T.realms) I.realms.push([realm, a, b, T, pct]); }
  return C.idx = I; }
const inAt = (m, k, d) => { const l = m.get(k), out = []; if (l) for (const x of l) if (x[0] <= d && d < x[1]) out.push(x); return out; };
const lostAt = (C, s, d) => { const o = index(C).lost.get(s); return o && o[0] <= d ? { day: o[0], how: o[1], T: o[2] } : null; };
const shutAt = (C, s, d) => { if (lostAt(C, s, d)) return null; const x = inAt(index(C).shut, s, d)[0]; return x ? { from: x[0], to: x[1], T: x[2] } : null; };
const hotAt = (C, l, d) => inAt(index(C).hot, l, d).map(x => x[2]);
const hardAt = (C, l, d) => { const x = inAt(index(C).hard, l, d)[0]; return x ? x[2] : null; };
const heldAt = (C, l, d) => { let best = null; for (const x of index(C).held.get(l) || []) if (x[0] <= d && (!best || x[0] > best[0])) best = x; return best ? { day: best[0], realm: best[1], T: best[2] } : null; };
// what a trouble does to the price of a service at a site: [{ pct, T }]. The realm is the one the site was dealt to.
function dearAt(C, s, d) { const out = inAt(index(C).dear, s, d).map(x => ({ pct: x[3], T: x[2] })), site = C.W.sites[s]; if (lostAt(C, s, d)) return []; for (const x of index(C).realms) if (x[0] === site.realm && x[1] <= d && d < x[2] && !out.some(o => o.T === x[3])) out.push({ pct: x[4], T: x[3] }); return out; }
// the lands a trouble stands in on a day: marked, harder, or with a place of it that is shut, dear or holding a fair
function landsOn(C, T, d) { const out = new Set(), S = C.W.sites; if (d < T.born || d >= T.end) return out; for (const [l, a, b] of T.hot.concat(T.hard)) if (a <= d && d < b) out.add(l); for (const [s, a, b] of T.shut.concat(T.dear)) if (a <= d && d < b) out.add(S[s].land);
  if (T.kind === 'fair') out.add(S[T.seat].land); if (T.kind === 'harvest') for (const l of T.plan.lands) out.add(l); return out; }
const standing = (C, l, d) => C.list.filter(T => T.born <= d && d < T.end && landsOn(C, T, d).has(l));
const lastEvent = (T, d) => { let n = -1; for (let i = 0; i < T.ev.length; i++) if (T.ev[i].day <= d) n = i; return n; };

// ---- news. An event is told at a place once it has had the time to come there (`pace` days of road a day), while it is not stale. ----
// kind: 'village' | 'town' | 'city' | 'inn'. Returns [{ T, g: 2 a report | 1 a rumour, n: the latest event told, dist }].
function newsAt(C, site, kind, d) { const t = TUNE, far = t.hear[kind] || t.hear.village, D = daysFrom(C.g, site), out = [];
  for (const T of C.list) { if (T.born > d) break; if (d - T.end > t.stale) continue; let rep = -1, rum = -1, near = 1e9;
    T.ev.forEach((e, n) => { if (e.day > d || d - e.day > t.stale) return; let dist = 1e9; for (const s of e.sites) dist = Math.min(dist, D[s]); if (dist > far[1] || e.day + dist / t.pace > d) return; near = Math.min(near, dist); if (dist <= far[0]) rep = n; else rum = n; });
    if (rep >= 0) out.push({ T, g: 2, n: rep, dist: Math.round(D[T.ev[rep].p]) }); else if (rum >= 0) out.push({ T, g: 1, n: rum, dist: Math.round(near) }); }
  return out; }

// ---- words ----
const DIRS = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'];
const dirOf = (W, a, b) => { const p = W.sites[a], q = W.sites[b]; if (!p || !q || (p.x === q.x && p.y === q.y)) return null; return DIRS[((Math.round(Math.atan2(q.y - p.y, q.x - p.x) / (Math.PI / 4)) % 8) + 8) % 8]; };
const listOf = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1];
const placeName = (W, s) => { const x = W.sites[s]; return x && x.name ? x.name : x && W.lands[x.land] ? `a place in ${W.lands[x.land].name}` : 'a place'; };
const inN = p => { const c = Math.round(p * 100); for (const [a, b] of [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [9, 10]]) if (Math.abs(c - a / b * 100) < 1.7) return `${a} in ${b}`; return c <= 0 ? 'never' : c >= 100 ? 'always' : `${c} in 100`; };
const titleOf = (C, T) => { const W = C.W; return T.kind === 'war' ? `${short(W, T.plan.a)} against ${short(W, T.plan.b)}`.replace(/^the /, 'The ') : T.kind === 'fever' ? `The fever of ${placeName(W, T.seat)}` : T.kind === 'harvest' ? `The failed harvest of ${W.lands[T.plan.lands[0]].name}` : `The fair of ${placeName(W, T.seat)}`; };
const fills = (C, T, e) => { const W = C.W, land = T.kind === 'harvest' ? listOf(T.plan.lands.map(l => W.lands[l].name)) : W.lands[W.sites[e.p].land] ? W.lands[W.sites[e.p].land].name : 'the land';
  return { a: T.plan && T.plan.a != null ? short(W, T.plan.a) : '', b: T.plan && T.plan.b != null ? short(W, T.plan.b) : '', p: placeName(W, e.p), l: land, n: T.fair ? T.fair.from : '' }; };
const cap1 = s => s ? s[0].toUpperCase() + s.slice(1) : s;
// one line for an event of a trouble, as a town tells it
function lineOf(C, T, n) { const e = T.ev[n], st = STAGES[T.kind][e.what], f = fills(C, T, e); return cap1(st.line.replace(/\{(\w)\}/g, (_, k) => f[k])); }
// a rumour: its kind, a rough direction, and whose lands. No place.
function rumourOf(C, T, from) { const W = C.W, e = T.ev[0], dir = dirOf(W, from, e.p), r = W.sites[e.p].realm; return `${RUMOUR[T.kind]}${dir ? ` to the ${dir}` : ' near here'}, in the lands of ${short(W, r)}.`; }
// What comes next, with its numbers, for a trouble known up to its event n, read on day `today`. The spans are counted on from the day of that event.
function nextOf(C, T, n, today, tw) { const t = TUNE, e = T.ev[n], W = C.W, f = fills(C, T, e), k = e.k || 0;
  const more = (s, key) => { s = spanOf(tw, key, s); const a = Math.max(0, e.day + s[0] - today), b = Math.max(0, e.day + s[1] - today); return b <= 0 ? null : a === b ? `${plural(b, 'day')} more` : `${a} to ${b} days more`; }, late = 'By now this is likely over.';
  const say = (s, text, key) => { const m = more(s, key); return m ? text.replace('{m}', m) : late; };
  if (T.kind === 'war') { const P = T.plan, city = W.sites[e.p].sub === 'city';
    if (e.what === 'muster') return say(t.muster, `The hosts muster for {m}. Then ${f.a} marches on ${f.p}.`, 'muster');
    if (e.what === 'march') return say(t.march, `The march lasts {m}. Then ${f.p} is besieged.`, 'march' + k);
    if (e.what === 'siege') return say(t.siege, `The siege lasts {m}.`, 'siege' + k) + (city ? ` ${f.p} is a city, and a city never falls.` : ` ${f.p} falls: ${inN(tw && tw.end && tw.end['falls' + k] === false ? 0 : oddsOf(tw, 'falls' + k, t.falls[k] || 0))}.`);
    if (e.what === 'sack' || e.what === 'taken') return k + 1 < P.towns.length ? `The host of ${f.a} marches on to ${placeName(W, P.towns[k + 1])}.` : 'The war ends with a truce.';
    if (e.what === 'relief') return 'The war ends with a truce.';
    return say([t.after, t.after], 'Its lands stay marked for {m}.'); }
  if (T.kind === 'fever') { const village = W.sites[e.p].sub === 'village';
    if (e.what === 'fever') return say(t.fever, `The fever runs for {m}. Then ${f.p} shuts its gate for ${t.cordon[0]} to ${t.cordon[1]} days.`, 'fever' + k);
    if (e.what === 'cordon') return say(t.cordon, 'The gate stays shut for {m}.', 'cordon' + k) + (village ? ` The village is left empty: ${inN(tw && tw.end && tw.end['empties' + k] === false ? 0 : oddsOf(tw, 'empties' + k, t.empties))}.` : '');
    return e.what === 'empty' ? 'It stays empty for the rest of the run.' : 'The fever may still run in other towns.'; }
  if (T.kind === 'harvest') {
    if (e.what === 'failed') return say(t.dearth, 'Bread is dear for {m}. Then comes hunger: the villages shut their doors.', 'dearth');
    if (e.what === 'hunger') return say(t.hunger, 'The hunger lasts {m}. Then the hungry take to the roads, and these lands are one grade harder.', 'hunger');
    if (e.what === 'flight') return say(t.flight, `The flight lasts {m}. Each village is left empty: ${inN(oddsOf(tw, 'leaves', t.leaves))}.`, 'flight');
    return 'Villages that were left stay empty for the rest of the run.'; }
  if (e.what === 'cried') return T.fair.from > today ? `It opens on day ${T.fair.from}, in ${plural(T.fair.from - today, 'day')}, and lasts ${t.lasts[0]} to ${t.lasts[1]} days.` : say([t.ahead + t.lasts[0], t.ahead + t.lasts[1]], 'It is open by now, for {m}.');
  if (e.what === 'opens') return say(t.lasts, 'The fair lasts {m}.', 'lasts');
  return 'The stalls are down.'; }

// ======================================================================================================== 2. a run in the living land
// E, from run.js: { Fight, D (the data of the run: D.land, D.services), landData(), base(S) (the world as it was dealt), know(S, id), learn(S, id, level),
//   lawFoe(S) (the law of the land you stand in says who is fought), oneFoe(kind) (a kind of land with one enemy by law), hunts(S) (a Set of the sites errands name),
//   plain(S, site) (what land.js deals there), push(S, sheet), siteStep(S) }
// What a saved run keeps of all this, in S.map:
//   troubles: { turned }, heard: { [trouble]: [grade (1 rumour, 2 report, 3 sight), the latest event known, the day it was learned, the site where] },
//   slots: { [site]: { d (the day it was emptied), n (how often), w (the wait in days), was: [enemies that held it], by (undefined: nobody yet · 0: nobody comes ·
//     { f: enemy, r: which enemy that ran, t: trouble } · { s: a service }), at (the day it was taken), k (1: the traveller knows) } },
//   ran: [{ f (the enemy), from, d, w, to (where it runs), at (where it has gone to ground), n (how often it has come back), x (1: gone for good), k (1: known) }],
//   lay: { sites: { [site]: service }, lands: { [land]: realm } } (what the traveller knows has changed on the map: settled sites, lands under another realm).
function living(E) {
  const FOES = () => E.Fight.FOES, LAND = () => E.D.land, slotsOf = M => M.slots || (M.slots = {}), ranOf = M => M.ran || (M.ran = []), heardOf = M => M.heard || (M.heard = {}), turnedOf = M => (M.troubles && M.troubles.turned) || {};
  const chron = S => { const M = S.map; asBegun(M.tune); const C = chronicle(E.base(S), M.run); C.turn(M.troubles ? M.troubles.turned : null); return C.reach(M.day); };
  const isSlot = k => k === 'fight' || k === 'elite', bump = (S, k) => { S.stats[k] = (S.stats[k] || 0) + 1; };
  const SLOT_RULE = `The enemy you beat here never holds this site again.\nAfter ${SLOTS.wait[0]} to ${SLOTS.wait[1]} days someone else may take it: the people of a trouble that stands in this land, another enemy of this land, peaceful folk, or nobody. In a land with more emptied sites this takes longer, and peaceful folk come more often.\nAn enemy that got away goes to ground at another site, in this land or the next. Met again it is ${plural(SLOTS.ran.up, 'level')} stronger. It comes back at most ${plural(SLOTS.ran.times, 'time')}.`;

  // ---- the world as the traveller knows it has changed: a settled site is a service, a land that was taken is of the realm that took it ----
  // The cells of a world in which lands have changed hands: the same cells with the realm of those lands changed, so that the map draws the border where it now runs.
  // One set of cells is kept for one set of changes, so that worlds which differ only in their sites share what the map has prepared (ui/map-view.js).
  const LAID = new WeakMap(), CELLS = new WeakMap();
  function cellsOf(W, lands) { const C = W.cells, ids = Object.keys(lands || {}).sort((a, b) => a - b); if (!ids.length || !C || !C.realm || !C.land) return C; const key = ids.map(l => l + ':' + lands[l]).join(',');
    let m = CELLS.get(W); if (!m) CELLS.set(W, m = new Map()); let c = m.get(key); if (!c) { const realm = C.realm.slice(), land = C.land; for (let i = 0; i < land.length; i++) { const r = lands[land[i]]; if (r != null) realm[i] = r; } if (m.size > 3) m.clear(); m.set(key, c = Object.assign({}, C, { realm })); } return c; }
  function world(S, W) { const lay = S && S.map && S.map.lay; if (!W || !lay) return W; let c = LAID.get(lay); if (c && c.base === W) return c.W; const sites = W.sites.slice(), lands = W.lands.slice();
    for (const l in lay.lands || {}) if (lands[l]) { lands[l] = Object.assign({}, lands[l], { realm: lay.lands[l], was: lands[l].realm }); for (const id of lands[l].sites || []) sites[id] = Object.assign({}, sites[id], { realm: lay.lands[l] }); }
    for (const id in lay.sites || {}) if (sites[id]) sites[id] = Object.assign({}, sites[id], { kind: 'service', sub: lay.sites[id], settled: true });
    c = { base: W, W: Object.assign({}, W, { sites, lands, cells: cellsOf(W, lay.lands), base: W }) }; LAID.set(lay, c); return c.W; }
  const relay = (M, f) => { const lay = { sites: Object.assign({}, (M.lay || {}).sites), lands: Object.assign({}, (M.lay || {}).lands) }; f(lay); M.lay = lay; };
  // lands the traveller knows were taken in a war
  function landsKnown(S) { const M = S.map, C = chron(S), H = heardOf(M), now = (M.lay || {}).lands || {}; for (const id in H) { const T = C.byId.get(+id), h = H[id]; if (!T || h[0] < 2) continue;
      for (let n = 0; n <= h[1] && n < T.ev.length; n++) { const p = C.W.sites[T.ev[n].p]; if (p && p.kind === 'town') E.learn(S, p.id, 2); }   // a report names its places: a town it names is on the map from then on
      for (const [l, d, realm] of T.held) { const n = T.ev.findIndex(e => e.what === 'taken' && e.day === d && C.W.sites[e.p].land === l); if (n >= 0 && n <= h[1] && now[l] !== realm && !(E.later && E.later(S, l, d))) relay(M, lay => { lay.lands[l] = realm; }); } } }

  // ---- what a site holds, with what the living land adds: who has taken an emptied site, an enemy that ran, the people of a trouble, a harder grade ----
  const stands = (id, grade) => { const e = FOES()[id]; return !!e && (e.lateOnly ? grade === 3 : !e.notEarly || grade > 1); };
  const asFoe = (d, site, id, more) => { const e = FOES()[id], cards = E.Fight.CARDS || {}; return Object.assign({}, d, { foe: id, title: site.name || e.name, called: null, who: e.fig || null, line: null, trophy: e.trophy && cards[e.trophy] ? e.trophy : null, holds: `A fight against ${e.name}.` }, more); };
  const againName = r => AGAIN.name.replace('{name}', (FOES()[r.f] || {}).name || 'The enemy');
  const again = (d, site, r, i) => asFoe(d, site, r.f, { called: againName(r), level: (d.level || 0) + SLOTS.ran.up, ran: i, term: null, holds: `A fight against ${FOES()[r.f].name}, who got away from you before. The enemy is ${plural(SLOTS.ran.up, 'level')} stronger for it.` });
  const STEP = new WeakMap(), stepOf = (W, g) => { let t = STEP.get(W); if (!t) { t = [0, 0, 2, 4]; for (const l of W.lands) if (l && l.level != null) t[LAND().gradeOf(l)] = l.level; STEP.set(W, t); } return g < 3 ? t[g + 1] - t[g] : 0; };
  function deal(S, site, d) { const M = S && S.map; if (!M || !d || !site || site.id == null || M.run == null) return d; const base = E.base(S).sites[site.id], k = base ? base.kind : site.kind; if (k !== 'fight' && k !== 'elite' && k !== 'lord') return d; if (site.kind === 'service') return d;
    const C = chron(S), W = C.W, land = W.lands[site.land], grade = land ? LAND().gradeOf(land) : 1; let out = d;
    if (isSlot(k) && d.foe) { const s = (M.slots || {})[site.id], by = s && s.by, i = (M.ran || []).findIndex(r => !r.x && r.at === site.id);
      if (M.done[site.id]) { if (by && by.f && FOES()[by.f]) out = by.r != null && M.ran[by.r] ? again(out, site, M.ran[by.r], by.r) : asFoe(out, site, by.f, { term: null, slot: true, trouble: by.t != null ? by.t : null }); }
      else if (i >= 0 && FOES()[M.ran[i].f]) out = again(out, site, M.ran[i], i);
      else if (!E.oneFoe(land && (E.lawKey ? E.lawKey(S, land) : land.kind))) { const T = hotAt(C, site.land, M.day).find(T => rng(mix(mix(M.run, site.id + 31), T.id + 7))() < TUNE.people), l0 = T ? KINDS[T.kind].people[k].filter(id => stands(id, grade)) : [], l = E.thin && l0.length && k === 'fight' ? E.thin(S, site, l0, (LAND().LATE.folk || {})[T.kind] || true) : l0;
        if (l.length) out = asFoe(out, site, one(rng(mix(mix(M.run, site.id + 57), T.id)), l), { trouble: T.id, holds: `A fight against ${FOES()[one(rng(mix(mix(M.run, site.id + 57), T.id)), l)].name}, of ${KINDS[T.kind].folk}.` }); } }
    // the lord of this stronghold fell to you elsewhere, as the head of a trouble (deeds.js): another lord of such a land holds all its strongholds, and where none is left, any boss who has no seat of his own
    if (k === 'lord' && !M.done[site.id] && out.foe && (M.fallen || {})[out.foe] === 'deed') { const F = FOES(), bound = Object.values(W.lords || {}), ok = id => F[id] && F[id].role === 'boss' && !(M.fallen || {})[id] && !bound.includes(id) && stands(id, grade), own = ((LAND().kind(E.landData(), land.kind) || {}).lord || []).filter(ok), l = own.length ? own : Object.keys(F).filter(ok).sort();
      if (l.length) out = asFoe(out, site, one(rng(mix(M.run, site.land + 9100)), l), { term: null, holds: `A fight against ${F[one(rng(mix(M.run, site.land + 9100)), l)].name}, the new lord of this land.` }); }
    const H = land && grade < 3 ? hardAt(C, site.land, M.day) : null; if (H && d.foe) out = Object.assign({}, out, { level: (out.level || 0) + stepOf(W, grade), pays: LAND().pays(k, Math.min(4, (site.prize | 0) + 1), grade + 1), harder: H.id });
    return out; }
  // the levels a trouble adds where you stand, and the grade of a land as it is now
  const hardHere = (S, land) => { const M = S && S.map; if (!M || M.run == null || land == null) return null; const C = chron(S), L = C.W.lands[land]; return L && LAND().gradeOf(L) < 3 ? hardAt(C, land, M.day) : null; };
  const stepAt = (S, land) => { const W = E.base(S), L = W.lands[land]; return L && hardHere(S, land) ? stepOf(W, LAND().gradeOf(L)) : 0; }, up = S => { const M = S && S.map; return M && M.at != null && M.run != null ? stepAt(S, E.base(S).sites[M.at].land) : 0; };
  const gradeOf = (S, land) => { const L = E.base(S).lands[land], g = L ? LAND().gradeOf(L) : 1; return hardHere(S, land) ? g + 1 : g; };
  const gone = S => { const M = S && S.map; return !!M && M.at != null && !!lostAt(chron(S), M.at, M.day); };
  const closed = (S, id) => { const M = S && S.map, s = M && E.base(S).sites[id]; if (!s || s.kind !== 'town') return false; const C = chron(S); return !!(lostAt(C, id, M.day) || shutAt(C, id, M.day)); };

  // ---- prices: what troubles do to a service in a town. A healer or an inn that stands alone is never touched. ----
  const pctAt = (S, site) => { const M = S && S.map, s = M && M.run != null && E.base(S).sites[site]; return s && s.kind === 'town' ? dearAt(chron(S), site, M.day) : []; };
  function price(S, site, p) { if (!p) return p; let pct = 0; for (const x of pctAt(S, site)) pct += x.pct; return pct ? Math.max(1, Math.round(p * (100 + pct) / 100)) : p; }
  const priceWhy = (S, site) => { const l = pctAt(S, site); if (!l.length) return []; const C = chron(S); return l.map(x => `${titleOf(C, x.T)}: services here cost ${Math.abs(x.pct)}% ${x.pct > 0 ? 'more' : 'less'}.`); };

  // ---- a town that is shut, sacked or empty. True: the gate was the whole of the visit. ----
  function gate(S, site, b) { const M = S.map; if (!M || site.kind !== 'town') return false; const C = chron(S), id = site.id, lost = lostAt(C, id, M.day), shut = lost ? null : shutAt(C, id, M.day), name = site.name || 'This place', small = site.sub === 'village'; if (!lost && !shut) return false;
    E.learn(S, id, 3); see(S);
    if (lost) { const T = lost.T, sack = lost.how === 'sack'; bump(S, 'lost');
      E.push(S, { kind: 'result', title: sack ? `${name} lies in ruins` : `${name} stands empty`, living: { lost: lost.how, t: T.id }, out: [],
        text: `${sack ? `${name} fell on day ${lost.day} and was sacked` : `${T.kind === 'fever' ? 'The fever' : 'Hunger'} emptied ${name} on day ${lost.day}`}. Nobody is left: no services, no board, no tidings. It stays so for the rest of the run. You may make camp here.` }); return true; }
    const T = shut.T, n = T.ev.reduce((best, e, i) => e.day <= M.day && (e.p === id || T.kind === 'harvest') && ['siege', 'cordon', 'hunger'].includes(e.what) ? i : best, lastEvent(T, M.day)); bump(S, 'shut'); b.left = true;   // the door is left shut: the town is as it was, and you may come back
    E.push(S, { kind: 'result', title: small ? `${name} has shut its doors` : `The gate of ${name} is shut`, living: { shut: T.kind, t: T.id }, out: [],
      text: `${lineOf(C, T, n)} Nobody goes in: no services, no board, no tidings. ${nextOf(C, T, n, M.day, turnedOf(M)[T.id])} You may come back when it is open.` }); return true; }

  // ---- tidings ----
  const tellerOf = s => !s ? null : s.kind === 'town' ? (TUNE.hear[s.sub] ? s.sub : 'village') : s.kind === 'service' && s.sub === 'rest' && !s.settled ? 'inn' : null;
  // Sight: you stand in the land of a trouble. Exact and current.
  function see(S) { const M = S.map; if (!M || M.at == null || M.run == null) return false; const C = chron(S), land = C.W.sites[M.at].land, H = heardOf(M); let got = false;
    for (const T of standing(C, land, M.day)) { const n = lastEvent(T, M.day), h = H[T.id]; if (n >= 0 && (!h || h[0] < 3 || h[1] < n)) { H[T.id] = [3, n, M.day, M.at]; got = true; } }
    landsKnown(S); return got; }
  // What is told at the place you have entered: a town, a village or an inn. It is written into `heard`, and comes back as the rows of the sheet:
  // [{ t, g, n, dist, fresh } for a trouble · { slot, dist, fresh } for an emptied site that was taken · { ran, dist, fresh } for an enemy that ran and was seen], the new and the near first.
  function tell(S, site) { const M = S.map, kind = tellerOf(site); if (!M || !kind) return null; const C = chron(S), H = heardOf(M), rows = [], D = daysFrom(C.g, site.id), t = TUNE;
    for (const x of newsAt(C, site.id, kind, M.day)) { const id = x.T.id, h = H[id], better = !h || (x.g === 2 && (h[0] < 2 || x.n > h[1])); if (better) H[id] = [x.g, x.n, M.day, site.id]; if (x.g < 2 && h && h[0] >= 2) continue; rows.push({ t: id, g: x.g, n: x.n, dist: x.dist, fresh: better ? 1 : 0 }); }
    for (const id in M.slots || {}) { const s = M.slots[id]; if (!s.by || s.k || +id === site.id || D[id] > SLOTS.news || s.at + D[id] / t.pace > M.day) continue; s.k = 1; if (s.by.s) relay(M, lay => { lay.sites[id] = s.by.s; }); rows.push({ slot: +id, dist: Math.round(D[id]), fresh: 1 }); }
    (M.ran || []).forEach((r, i) => { if (r.x || r.k || r.at == null || D[r.at] > SLOTS.news) return; r.k = 1; E.learn(S, r.at, 3); rows.push({ ran: i, dist: Math.round(D[r.at]), fresh: 1 }); });
    landsKnown(S); return rows.sort((a, b) => b.fresh - a.fresh || a.dist - b.dist); }
  // A row as the screens show it: { kind, icon, hue, grade: 'rumour' | 'report' | 'sight' | 'site', name, stage, lead, where, age, next, fresh, rule, learned }.
  function rowOf(S, x, from) { const M = S.map, C = chron(S), W = C.W, at = from != null ? from : M.at, away = (to, dist) => { const dir = dirOf(W, at, to), n = dist != null ? dist : Math.round(daysFrom(C.g, at)[to]); return n <= 0 ? 'Here' : `${plural(n, 'day')} of road${dir ? ' ' + dir : ''}`; };
    if (x.slot != null) { const s = (M.slots || {})[x.slot], site = W.sites[x.slot], land = W.lands[site.land], by = s && s.by; if (!by) return null; const r = by.r != null ? (M.ran || [])[by.r] : null, sv = by.s ? E.D.land.deal(E.world(S), E.world(S).sites[x.slot], E.landData()) : null;
      return { kind: 'site', icon: by.f ? 'fight' : 'shop', hue: by.f ? 'war' : 'good', grade: 'site', name: 'A site you emptied', lead: by.f ? `A site you emptied in ${land.name} is held again: ${r ? againName(r) : FOES()[by.f].name}.` : `Folk have settled at a site you emptied in ${land.name}: ${sv && sv.title ? sv.title : 'a service'}.`, where: away(x.slot, x.dist), fresh: !!x.fresh, rule: SLOT_RULE, site: x.slot }; }
    if (x.ran != null) { const r = (M.ran || [])[x.ran]; if (!r || r.at == null) return null; const land = W.lands[W.sites[r.at].land]; return { kind: 'site', icon: 'fight', hue: 'war', grade: 'site', name: 'An enemy that ran', lead: `${againName(r)}, was seen in ${land.name}.`, where: away(r.at, x.dist), fresh: !!x.fresh, rule: SLOT_RULE, site: r.at }; }
    const T = C.byId.get(x.t); if (!T || !T.ev[x.n]) return null; const K = KINDS[T.kind], e = T.ev[x.n], st = STAGES[T.kind][e.what], age = M.day - e.day;
    if (x.g < 2) return { t: T.id, kind: T.kind, icon: K.icon, hue: K.hue, grade: 'rumour', name: K.name, lead: rumourOf(C, T, x.at != null ? x.at : at), where: 'A rumour: no place is named', fresh: !!x.fresh, rule: K.rule };
    const here = x.g === 3 && landsOn(C, T, M.day).has(W.sites[M.at].land);
    return { t: T.id, kind: T.kind, icon: K.icon, hue: K.hue, grade: x.g === 3 ? 'sight' : 'report', name: titleOf(C, T), stage: st.name, lead: lineOf(C, T, x.n), where: here ? 'You stand in its land' : away(e.p, from != null ? x.dist : null), age, over: !!st.over,
      next: nextOf(C, T, x.n, M.day, turnedOf(M)[T.id]), fresh: !!x.fresh, rule: K.rule, site: e.p }; }
  // everything the traveller has learned, for the Journal: the rows above, each with where and on what day it was learned. The newest first.
  function journal(S) { const M = S && S.map; if (!M || M.run == null) return []; const C = chron(S), W = C.W, H = heardOf(M), out = [], placed = id => { const s = W.sites[id]; return !s ? '' : s.name ? `at ${s.name}` : W.lands[s.land] ? `in ${W.lands[s.land].name}` : ''; };
    for (const id in H) { const h = H[id], T = C.byId.get(+id); if (!T) continue; const r = rowOf(S, { t: +id, g: h[0], n: h[1], at: h[3] }); if (!r) continue; if (r.over && M.day - T.ev[h[1]].day > TUNE.stale && !T.lost.length && !T.held.length) continue;
      r.day = h[2]; r.learned = `${h[0] === 3 ? 'Seen' : h[0] === 2 ? 'Told' : 'Heard'} ${placed(h[3])} on day ${h[2]}`; out.push(r); }
    for (const id in M.slots || {}) { const s = M.slots[id]; if (s.k && s.by) { const r = rowOf(S, { slot: +id }); if (r) { r.day = s.at; r.learned = `Taken on day ${s.at}`; out.push(r); } } }
    (M.ran || []).forEach((x, i) => { if (x.k && !x.x && x.at != null && !M.done[x.at]) { const r = rowOf(S, { ran: i }); if (r) { r.day = x.d; r.learned = `It ran from you on day ${x.d}`; out.push(r); } } });
    return out.sort((a, b) => b.day - a.day); }
  // What the traveller knows of the troubles of one land, for the panel of the map: [{ the row, lines: [what it does in this land] }]. Told as it was last known.
  function landNews(S, land) { const M = S && S.map; if (!M || M.run == null || land == null) return []; const C = chron(S), W = C.W, H = heardOf(M), out = [], here = W.sites[M.at].land === land;
    for (const id in H) { const h = H[id], T = C.byId.get(+id); if (!T || h[0] < 2) continue; const e = T.ev[h[1]], d = here ? M.day : e.day; if (!landsOn(C, T, d).has(land) || (!here && M.day - e.day > TUNE.stale)) continue;
      const r = rowOf(S, { t: +id, g: h[0], n: h[1] }), K = KINDS[T.kind], lines = []; if (!r) continue;
      if (T.hot.some(x => x[0] === land && x[1] <= d && d < x[2])) lines.push(`1 fight in 3 in this land is against ${K.folk}.`);
      if (hardAt(C, land, d) === T) { if (LAND().gradeOf(W.lands[land]) < 3) r.hard = true; lines.push(r.hard ? 'This land is one grade harder while this lasts, and its fights pay as that grade.' : 'This land is Deadly already, and is no harder for it.'); }
      const pct = T.dear.concat(T.realms.map(x => [null, x[1], x[2], x[3], x[0]])).find(x => x[1] <= d && d < x[2] && (x[0] == null ? W.lands[land].realm === x[4] : W.sites[x[0]].land === land)); if (pct) lines.push(`Services in ${T.kind === 'war' ? 'the towns of both realms' : T.kind === 'harvest' ? 'its towns and villages' : 'the town'} cost ${Math.abs(pct[3])}% ${pct[3] > 0 ? 'more' : 'less'}.`);
      r.lines = lines; out.push(r); }
    return out; }
  // What the traveller knows of a town's gate: { state: 'shut' | 'ruin' | 'empty', text } or null. By sight it is as it is; by report, as it was told.
  function gateNews(S, id) { const M = S && S.map; if (!M || M.run == null) return null; const C = chron(S), W = C.W, s = W.sites[id], H = heardOf(M); if (!s || s.kind !== 'town') return null; const here = W.sites[M.at].land === s.land;
    for (const k in H) { const h = H[k], T = C.byId.get(+k); if (!T || h[0] < 2) continue; const d = here ? M.day : T.ev[h[1]].day, lost = T.lost.find(x => x[0] === id && x[1] <= d);
      if (lost) return { state: lost[2] === 'sack' ? 'ruin' : 'empty', text: lost[2] === 'sack' ? 'Sacked. It lies in ruins for the rest of the run.' : 'Empty. Nobody is left here for the rest of the run.' };
      if (T.shut.some(x => x[0] === id && x[1] <= d && d < x[2]) && (here || M.day - d <= TUNE.stale)) return { state: 'shut', text: here ? 'Its gate is shut. No services, no board.' : `Its gate was shut when you last had word, ${plural(M.day - d, 'day')} ago.` }; }
    return null; }
  // The ink on the map: one mark for each trouble known by report or by sight, as it was last known.
  //   [{ id, kind, hue, icon, label, sub, at (the site the label stands at), rings: [{ site, as: 'siege' | 'shut' | 'fever' | 'dearth' | 'fair' | 'ruin' | 'taken' }], road: [sites] | null, lands: [land], faded }]
  function marks(S) { const M = S && S.map; if (!M || M.run == null) return []; const C = chron(S), W = C.W, H = heardOf(M), out = [];
    for (const id in H) { const h = H[id], T = C.byId.get(+id); if (!T || h[0] < 2) continue; const n = h[1], e = T.ev[n], K = KINDS[T.kind], st = STAGES[T.kind][e.what], age = M.day - e.day, known = T.ev.slice(0, n + 1), rings = [], m = { id: T.id, kind: T.kind, hue: K.hue, icon: K.icon, label: '', sub: '', at: e.p, rings, road: null, lands: [], faded: false };
      for (const v of known) if (v.what === 'sack' || v.what === 'empty') rings.push({ site: v.p, as: 'ruin' }); else if (v.what === 'taken') rings.push({ site: v.p, as: 'taken' });
      if (T.kind === 'harvest' && n >= 2) for (const x of T.lost) if (!rings.some(r => r.site === x[0])) rings.push({ site: x[0], as: 'ruin' });
      const live = !st.over && age <= TUNE.stale, next = live ? nextOf(C, T, n, M.day, turnedOf(M)[T.id]) : '';
      if (live) { m.faded = /^By now/.test(next); m.label = `${K.name} · ${st.name}`; m.sub = h[0] === 3 && landsOn(C, T, M.day).has(W.sites[M.at].land) ? 'you stand in it' : age <= 0 ? 'word of today' : `word ${plural(age, 'day')} old`;
        if (T.kind === 'war') { if (e.what === 'march') m.road = wayOf(C.g, e.sites[0], e.p); else if (e.what === 'siege') rings.push({ site: e.p, as: 'siege' }); else m.at = W.realms[T.plan.a].capital; }
        else if (T.kind === 'fever') { const last = new Map(); for (const v of known) last.set(v.p, v.what); for (const [s, what] of last) if (what === 'fever') rings.push({ site: s, as: 'fever' }); else if (what === 'cordon') rings.push({ site: s, as: 'shut' }); }
        else if (T.kind === 'harvest') { m.lands = T.plan.lands.slice(); for (const l of m.lands) for (const s of settlements(W, l)) if (!rings.some(r => r.site === s) && E.know(S, s) >= 1) rings.push({ site: s, as: 'dearth' }); }
        else rings.push({ site: e.p, as: 'fair' });
        if (rings.some(r => r.site === M.at)) m.at = M.at; }   // the label stands at the traveller's own town when the trouble is there
      if (m.label || rings.length) out.push(m); }
    return out; }

  // ---- emptied sites, and enemies that ran ----
  // the enemies that belong to a land: its own, and the people of its realm, of the role of the site
  function landFoes(S, site) { const W = E.world(S), land = W.lands[site.land], K = land && LAND().kind(E.landData(), E.lawKey ? E.lawKey(S, land) : land.kind), grade = land ? LAND().gradeOf(land) : 1; if (!K) return [];
    const own = site.kind === 'elite' ? (K.elite.length ? K.elite : K.fight) : K.fight.length ? K.fight : K.elite, all = [...new Set(own.concat(LAND().people(W, W.sites[site.id].realm, E.landData(), site.kind)))].filter(id => FOES()[id]), now = all.filter(id => stands(id, grade)), l = now.length ? now : all; return E.thin && site.kind !== 'elite' ? E.thin(S, site, l) : l; }
  // the wait is over: the land fills the site, or nobody comes
  function fill(S, id, s) { const M = S.map, C = chron(S), W = C.W, site = W.sites[id], set = E.rule ? E.rule(S, id) : null, r = rng(mix(mix(M.run, 77001 + id), s.n * 2 + 1)), others = Object.keys(M.slots).filter(k => +k !== id && W.sites[k].land === site.land && !(M.slots[k].by && M.slots[k].by.f)).length;
    const T = hotAt(C, site.land, M.day)[0] || hardAt(C, site.land, M.day), not = l => l.filter(f => !s.was.includes(f) && FOES()[f]); let by = 0;
    if (set) { if (set.foe) { const l = not(landFoes(S, site)); if (l.length) by = { f: one(r, l) }; } else if (r() * 100 < set.folk) { const sub = one(r, SLOTS.folk), d = LAND().deal(W, Object.assign({}, site, { kind: 'service', sub }), E.landData()); if (d && (d.shops || []).length) by = { s: sub }; } }   // THE REALMS (added line): what holds in the whole land decides who comes (realms.js)
    else if (T && r() * 100 < SLOTS.trouble) { const l = not(E.thin && site.kind === 'fight' ? E.thin(S, site, KINDS[T.kind].people.fight, (LAND().LATE.folk || {})[T.kind] || true) : KINDS[T.kind].people[site.kind] || []); if (l.length) by = { f: one(r, l), t: T.id }; }
    else { const x = r() * 100, pFoe = Math.max(5, SLOTS.odds.foe - SLOTS.calmer * others), pFolk = Math.min(60, SLOTS.odds.folk + SLOTS.calmer / 2 * others);
      if (x < pFoe) { const l = not(landFoes(S, site)); if (l.length) by = { f: one(r, l) }; }
      else if (x < pFoe + pFolk) { const sub = one(r, SLOTS.folk), d = LAND().deal(W, Object.assign({}, site, { kind: 'service', sub }), E.landData()); if (d && (d.shops || []).length) by = { s: sub }; } }
    s.by = by; s.at = M.day; }
  // Where an enemy that ran goes to ground: another fight site of the same land, or of a neighbouring land that is no harder than it; never its old site and never the seat of a lord.
  // A site nobody has dealt with comes first; else a site you emptied that nobody has taken. Null: no site is free, and the enemy is gone.
  function hideout(S, from, i, r) { const M = S.map, W = E.base(S), g = geoOf(W), a = W.sites[from], D = daysFrom(g, from), grade = l => LAND().gradeOf(W.lands[l]), lands = new Set([a.land, ...[...(g.next[a.land] || [])].filter(l => grade(l) <= grade(a.land))]), hunts = E.hunts(S), taken = new Set((M.ran || []).filter((x, j) => j !== i && !x.x).map(x => x.at != null ? x.at : x.to));
    const ok = s => isSlot(s.kind) && s.id !== from && s.id !== M.at && lands.has(s.land) && !hunts.has(s.id) && !taken.has(s.id) && D[s.id] < 1e9 && !E.oneFoe(E.lawKey ? E.lawKey(S, W.lands[s.land]) : W.lands[s.land].kind), near = l => l.sort((p, q) => D[p.id] - D[q.id] || p.id - q.id).slice(0, 3);
    const free = near(W.sites.filter(s => ok(s) && !M.done[s.id] && !(M.slots || {})[s.id])), empty = near(W.sites.filter(s => ok(s) && M.done[s.id] && M.slots && M.slots[s.id] && M.slots[s.id].by === undefined)), l = free.length ? free : empty; return l.length ? one(r, l).id : null; }
  function ground(S, r, i) { const M = S.map, W = E.base(S), s = r.to != null ? W.sites[r.to] : null, sl = slotsOf(M), fine = s && r.to !== M.at && !(M.ran || []).some((x, j) => j !== i && !x.x && x.at === r.to) && (M.done[r.to] ? sl[r.to] && sl[r.to].by === undefined : !sl[r.to]);
    const to = fine ? r.to : hideout(S, r.from, i, rng(mix(mix(M.run, 99001 + r.from), r.n + 1))); if (to == null) { r.x = 1; r.to = null; return; } r.to = to; r.at = to; r.n = (r.n || 0) + 1; if (M.done[to]) { sl[to].by = { f: r.f, r: i }; sl[to].at = M.day; delete sl[to].k; } }
  // days have passed, or you have arrived: the waits that are over are settled. Nothing comes to the site you stand on.
  function tick(S) { const M = S && S.map; if (!M || M.run == null || M.at == null) return; for (const id in M.slots || {}) { const s = M.slots[id]; if (s.by === undefined && M.day >= (E.due ? E.due(S, +id, s) : s.d + s.w) && +id !== M.at) fill(S, +id, s); }
    (M.ran || []).forEach((r, i) => { if (!r.x && r.at == null && r.to != null && M.day >= r.d + r.w) ground(S, r, i); }); }
  // A fight at a site is won. The site is emptied: the enemy never holds it again, and after a wait somebody else may. An enemy that got away goes to ground elsewhere. One that you let go (c.spared) does not.
  // Returns the words for the sheet of the won fight, or null where nothing is said.
  function ended(S, c, how) { const M = S && S.map; if (!M || !c || c.site == null || (how !== 'slain' && how !== 'broke') || !isSlot(c.role)) return null; if (c.living !== undefined) return c.living;
    const W = E.base(S), id = c.site, site = W.sites[id], land = W.lands[site.land], after = (E.quiet && E.quiet(S, id)) ? ' ' + E.quiet(S, id) : ' After some days someone else may hold this site again.'; let words;   // THE REALMS: E.quiet, what holds in the whole land (realms.js)
    if (c.errand == null && (E.lawFoe(S) || E.oneFoe(land && (E.lawKey ? E.lawKey(S, land) : land.kind)))) words = 'This site stays empty for the rest of the run.';
    else { const sl = slotsOf(M), old = sl[id], foe = c.foe || null, n = (old ? old.n : 0) + 1, r = rng(mix(mix(M.run, 77001 + id), n * 2)), others = Object.keys(sl).filter(k => +k !== id && W.sites[k].land === site.land).length, plain = E.plain(S, site), ran = ranOf(M);
      sl[id] = { d: M.day, n, w: SLOTS.wait[0] + Math.floor(r() * (SLOTS.wait[1] - SLOTS.wait[0] + 1)) + SLOTS.slower * others, was: [...new Set((old ? old.was : []).concat(foe || [], plain && plain.foe ? plain.foe : []))] };
      let R = c.ran != null ? ran[c.ran] : null;
      if (how === 'slain') { if (R) { R.x = 1; R.at = null; } words = 'The enemy is slain.' + after; }
      else if (c.spared) { if (R) { R.x = 1; R.at = null; } words = 'The enemy goes its way.' + after; }   // let go (run.js, spareOf): it never comes back
      else if (c.errand != null || !foe) words = 'The enemy ran.' + after;
      else { if (!R) { R = { f: foe, from: id, n: 0 }; ran.push(R); } R.at = null; delete R.k;
        if (R.n >= SLOTS.ran.times) { R.x = 1; words = 'The enemy ran for the last time, and is gone.' + after; }
        else { const j = ran.indexOf(R), rr = rng(mix(mix(M.run, 88001 + id), R.n + 1)); R.from = id; R.d = M.day; R.w = SLOTS.ran.wait[0] + Math.floor(rr() * (SLOTS.ran.wait[1] - SLOTS.ran.wait[0] + 1)); R.to = hideout(S, id, j, rr);
          if (R.to == null) { R.x = 1; words = 'The enemy ran, and has nowhere left to go to ground. It is gone.' + after; }
          else { const dir = dirOf(W, id, R.to), far = W.sites[R.to].land !== site.land ? W.lands[W.sites[R.to].land] : null; words = `The enemy ran${dir ? ' ' + dir : ''}${far ? `, toward ${far.name}` : ''}. It never holds this site again; someone else may.`; } } } }
    c.living = words; return words; }
  // A fight at a site has begun. An enemy that ran and is met again says so, beside its picture, before anything else is said.
  function begun(S, n) { const M = S && S.map, F = S && S.fight, c = S && S.ctx; if (!M || !F || !c || n.site == null) return; const site = E.base(S).sites[n.site]; c.foe = F.foe.id; if (!site || !isSlot(site.kind) || n.errand != null) return;
    const d = deal(S, site, E.plain(S, site)); if (d.trouble != null && d.foe === F.foe.id) bump(S, 'host'); if (M.done[n.site]) bump(S, 'retaken');
    if (d.ran == null || d.foe !== F.foe.id) return; const r = M.ran[d.ran], D0 = FOES()[r.f] || {}, V = F.voice; c.ran = d.ran; r.k = 1; bump(S, 'again');
    const lines = AGAIN.own[r.f] || ((D0.voice || {}).nature === 'beast' ? AGAIN.beast : (D0.voice || {}).silent ? [] : AGAIN.pool);
    // ==== EXPANSION 3V begin: lines out of old books beside ours (design/cards/voices-books.js, occasion `again`), half and half; none that was said a short while ago ====
    const X = E.Fight, more = X.voiceSaid && lines.length && lines !== AGAIN.beast ? ((D0.voice || {}).again || []).concat(((X.VOICES.pools || {})[(D0.voice || {}).nature] || {}).again || []).filter(t => !X.voxOf(S).said.includes(X.voiceKey(t))) : [], lot = mix(M.run, d.ran * 8 + (r.n || 0)), from = more.length && (lot >>> 9) % 2 ? more : lines, text = from.length ? from[lot % from.length] : null; if (more.includes(text)) X.voiceSaid(S, text);
    // ==== EXPANSION 3V end ====
    if (V && text) { const e = F.ev.filter(x => x.t === 'voice').pop(), now = { who: 'foe', text, why: 'again' }; V.now = now; V.used.push(text); V.last.foe = F.round; if (e) Object.assign(e, now); else F.ev.push(Object.assign({ t: 'voice' }, now)); } }
  // you arrive at a site you have dealt with, and somebody holds it: the fight begins as at any site held by enemies
  const held = (S, id) => { const M = S && S.map, s = M && (M.slots || {})[id]; if (s && s.by && s.by.f && FOES()[s.by.f]) { s.k = 1; return true; } return false; };
  // you have arrived: what has become of an emptied site is seen, and folk who settled there are met
  function arrive(S, id) { const M = S && S.map; if (!M || M.at !== id) return; const s = (M.slots || {})[id];
    if (s && s.by !== undefined && !s.k) { s.k = 1; if (s.by && s.by.s) { relay(M, lay => { lay.sites[id] = s.by.s; }); bump(S, 'folk'); if (!S.over && !S.modal && !S.fight && !S.pending && !M.busy) { M.busy = { site: id, again: true }; E.siteStep(S); } } }
    see(S); }
  // what a return to an emptied site finds (run.js, returnOf)
  function retOf(S, id) { const M = S.map, s = (M.slots || {})[id]; if (!s) return { state: 'over', text: 'Cleared for good.', rule: null, n: null }; const by = s.k ? s.by : undefined;
    if (by === 0) return { state: 'over', text: 'Nobody has taken this site. It stays empty.', rule: SLOT_RULE, n: null };
    if (by && by.f && FOES()[by.f]) return { state: 'back', text: `Held again: ${by.r != null && M.ran[by.r] ? againName(M.ran[by.r]) : FOES()[by.f].name}.`, rule: SLOT_RULE, n: 0 };
    const own = E.quiet && E.quiet(S, id); if (own) return { state: 'quiet', text: 'Empty. ' + own, rule: null, n: null };   // THE REALMS (added line)
    return { state: 'quiet', text: 'Empty. After some days someone else may hold this site.', rule: SLOT_RULE, n: null }; }
  // A later step turns a trouble: change = { len: { stage: days }, odds: { chance: +/- }, end: { chance: true | false } }. The stages and chances are named in part 1.
  function turnOne(S, id, change) { const M = S.map, was = turnedOf(M), old = was[id] || {}, now = {}; for (const k of ['len', 'odds', 'end', 'add', 'min']) if (old[k] || (change && change[k])) now[k] = Object.assign({}, old[k], change && change[k]); for (const k of ['stop', 'over']) { const x = change && change[k] != null ? change[k] : old[k]; if (x != null) now[k] = x; }
    M.troubles = { turned: Object.assign({}, was, { [id]: now }) }; return chron(S).byId.get(id) || null; }
  const begin = S => { const M = S && S.map; if (!M) return; if (!M.troubles) M.troubles = { turned: {} }; heardOf(M); slotsOf(M); ranOf(M); if (M.at != null) see(S); };
  // for the measuring: what a run has met so far (the simulator's reports)
  function probe(S, live) { const M = S && S.map; if (!M || M.run == null || M.at == null) return; const C = chron(S), H = heardOf(M), st = S.stats, land = C.W.sites[M.at].land;
    for (const id in H) { live.heard.add(+id); if (H[id][0] >= 2) live.report.add(+id); if (H[id][0] === 3) live.inside.add(+id); }
    if (live.firstNews == null && live.heard.size) live.firstNews = M.day; if (live.firstIn == null && live.inside.size) live.firstIn = M.day;
    const hard = inAt(index(C).hard, land, M.day).length, hot = hotAt(C, land, M.day).length; if (hard) live.worst = 1; if (hard > 1) live.twoWorst = 1;
    if (M.day > live.lastDay) { const n = M.day - live.lastDay; if (hot) live.hotDays += n; if (hard) live.hardDays += n; live.lastDay = M.day; }
    live.retaken = st.retaken || 0; live.shut = st.shut || 0; live.lost = st.lost || 0; live.peace = st.folk || 0; live.people = st.host || 0; live.again = st.again || 0; }
  return { chron, world, deal, up, stepAt, gradeOf, hardHere, gone, closed, price, priceWhy, gate, tellerOf, see, tell, rowOf, journal, landNews, gateNews, marks, tick, ended, begun, held, arrive, retOf, turn: turnOne, begin, probe, SLOT_RULE, lines: TUNE.lines, KINDS };
}

const api = { living, index, TUNE, SLOTS, KINDS, STAGES, AGAIN, mix, rng, geoOf, daysFrom, wayOf, fronts, chronicle, lostAt, shutAt, hotAt, hardAt, heldAt, dearAt, landsOn, standing, lastEvent, newsAt, dirOf, titleOf, lineOf, rumourOf, nextOf, spanOf, oddsOf, inAt, settlements, inN, short, placeName, plural, listOf, one };
if (NODE) module.exports = api; else root.Troubles = api;
})(typeof self !== 'undefined' ? self : this);
