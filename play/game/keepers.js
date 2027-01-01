// Gravitas: keepers with a character, the week and the day of a town, and strangers.
// The direction is design/world/living/LIVING.md (section 12). The catalogue for readers is design/world/living/KEEPERS.md.
// The content is data: data/keepers.js (the trades, the keepers, the tempers), data/days.js (the week and the days), data/strangers.js.
//
// This file holds the rules, and run.js hands it what it needs (the block "KEEPERS" at the end of run.js):
//   a keeper      A service at a place is kept by a person, dealt from the seed of the run and the place: the same run and place give the same person,
//                 with the same temper and the same menu. Only wares and people for hire are dealt anew when the place has new offers.
//   the safeguard Wherever a service sold Health for coin, a plain way to buy Health for coin stays at that site. In a village, a town or a city,
//                 a plain upgrade or a plain removal for coin stays where there was one. (siteKeepers)
//   a price       Coin, by the keeper's temper. Or a trophy, a card, fresh news, a promise, a Debt. Or nothing, for some. All of it in priceOf and payOf.
//   the week      Seven days. One is holy everywhere, and every town holds its market on one other.
//   a town's day  On arrival at most one happening holds in a town. It changes prices that day, or adds one choice.
//   a stranger    About one visit in four, somebody who belongs to no place, with one offer. Gone when you leave.
//   the tempers   What most of them do is in x3k.js (EXPANSION 3K): this file asks it wherever it says TK.
//   news          You carry fresh news for NEWS_DAYS days after you leave a town. It is not news where it comes from, and it is told once.
// What the run keeps is S.map.keep, made when it is first needed: a game saved before this file loads without it.
(function (root) { 'use strict';
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
const MAX = 5;            // a keeper's sheet shows at most this many offers
const NEWS_DAYS = 7;      // how long news is fresh
const STAPLES = ['heal', 'work'];   // Health for coin, and an upgrade or a removal for coin
// what a row of a town says a service has, in this order, and at most MAX of them
const HAS = ['heal', 'wound', 'burden', 'nerve', 'upgrade', 'remove', 'hold', 'gear', 'card', 'attr', 'max', 'follower', 'coin', 'sites'];

function attach(E) {
  const { D, Fight, api, mix32, dice } = E, push0 = E.push, shopSheet0 = E.shopSheet, serviceOffers0 = E.serviceOffers, offersOf0 = E.offersOf, buy0 = E.buy, next0 = E.next, fits0 = E.fits, pickCard0 = E.pickCard, fightOver0 = E.fightOver, sight0 = E.sight;
  const KD = () => D.keepers || null, DD = () => D.days || null, SD = () => D.strangers || null, on = S => !!(S && S.map && KD() && D.land), road = S => !!(S && !S.map && S.g && KD() && D.road), open = S => on(S) || road(S), today = S => S.map ? S.map.day : S.g.n, world = S => E.worldOf(S);
  let TK = null;   // EXPANSION 3K (added line): the tempers (x3k.js), attached at the end of this function
  const X6 = api.X6 || (api.X6 = {});   // EXPANSION 6a (added line): what x6a.js lays over these rules in the Gauntlet. Empty without it, and then nothing below that asks it changes
  const markOf = S => S.map.folk || 0;   // EXPANSION 3K (added line): what of `since` a run knows: 0, 2, or 3
  const note = (k, id) => { if (api.keepHook) api.keepHook(k, id); };   // for whoever counts (sim.js)

  // ---- what the run keeps ----
  const fresh = () => ({ paid: {}, menus: {}, later: [], news: null, day: {}, str: {}, mood: {}, gone: {}, prep: [], sold: null, word: null, p4: {} /* EXPANSION 4D, below */ }), EMPTY = fresh();   // from mood on: x3k.js (EXPANSION 3K)
  const kept = S => { const at = S.map || S.g; return (at && at.keep) || EMPTY; };   // on the map in S.map.keep, in the Gauntlet in S.g.keep
  const keep = S => { const at = S.map || S.g, k = at.keep || (at.keep = fresh()), f = fresh(); for (const x in f) if (k[x] === undefined) k[x] = f[x]; return k; };

  // ---- the state of the land (war, fever, hunger, a fair), and what your name does to a price: deeds.js says. Every price and every roll of a day reads it here. ----
  const landState = (S, site) => api.landHook ? api.landHook.state(S, site) : null;   // deeds.js: 't-war', 't-fever', 't-hunger', 't-fair' (data/days.js, `only` and `more`)
  const landShift = (S, X, o) => api.landHook ? api.landHook.shift(S, X, o) : null;   // { pct, name }: what the state of the land does to this price

  // ---- where a place lies: the sound of its realm, the kind of its land, and what kind of place it is ----
  const SOUNDS = E.ERRANDS.kinds.hunt.sounds, STOCK = E.ERRANDS.kinds.hunt.stock;
  const soundOf = (S, site) => { const R = E.realmAt(world(S), site), hit = R && SOUNDS.find(x => R.name.includes(x[0])); return hit ? hit[1] : 'high'; };
  const tokens = (S, site) => { const W = world(S), s = W.sites[site], land = E.landOf(W, s.land); return [soundOf(S, site), land ? land.kind : '', s.kind === 'town' ? s.sub || 'village' : 'lone']; };
  const weight = (x, t) => (x.never || []).some(k => t.includes(k)) || (x.only && !x.only.some(k => t.includes(k))) ? 0 : (x.w || 1) * ((x.more || []).some(k => t.includes(k)) ? 3 : 1);
  const pickW = (r, l, t) => { const w = l.map(x => weight(x, t)), sum = w.reduce((a, b) => a + b, 0); if (!sum) return null; let n = r() * sum; for (let i = 0; i < l.length; i++) { n -= w[i]; if (n < 0) return l[i]; } return l[l.length - 1]; };
  const given = (r, sound, sex) => { const st = STOCK[sound] || STOCK.high, l = st[sex] || st.m; return l[Math.floor(r() * l.length)]; };

  // ---- the keepers ----
  const defOf = id => KD().KEEPERS.find(k => k.id === id) || null, baseOffers = sid => (D.services[sid] && D.services[sid].offers) || [];
  // a plain offer: coin for Health, or coin for an upgrade or a removal, with nothing else asked and nothing taken
  const hurts = fx => (fx || []).some(e => ((e[0] === 'body' || e[0] === 'max' || e[0] === 'nerve' || e[0] === 'coin') && e[1] < 0) || e[0] === 'burden');
  const plainOf = o => { if (!o || o.ware || !(o.price > 0) || o.pay || hurts(o.fx) || (o.need && Object.keys(o.need).some(k => k !== 'coin'))) return null; const fx = o.fx || [];
    return fx.some(e => e[0] === 'heal' && e[1] > 0) ? 'heal' : fx.some(e => e[0] === 'upgrade' || (e[0] === 'remove' && !(e[1] && e[1].burden))) ? 'work' : null; };
  const plains = offers => { const s = new Set(); for (const o of offers) { const k = plainOf(o); if (k) s.add(k); } return s; };
  // Who stands where, for the whole map at once, so that a traveller does not meet the same person at one place after another: for each service in turn
  // the keepers of the same trade at the nearest places are left out, the nearest first (APART: what is left of the weight of the one at the nearest place, the
  // second nearest, and so on). `alt`: the same among those who are never only a second door. Runs begun before this rule (no S.map.folk) keep the keepers they had.
  const APART = [0, .01, .04, .12, .3, .55]; let FOLK = new WeakMap(), FOLK_FOR = null;
  function folkOf(S) { const K = KD(), W = world(S); if (FOLK_FOR !== K) { FOLK = new WeakMap(); FOLK_FOR = K; } const mk = Math.max(2, markOf(S)), byMark = FOLK.get(W) || {}; let P = byMark[mk]; if (P) return P; FOLK.set(W, byMark); P = byMark[mk] = {}; const r = dice(mix32(S.map.run, 40961)), stood = {};
    W.sites.forEach((s, site) => { if (s.kind !== 'town' && s.kind !== 'service') return; const t = tokens(S, site); for (const x of ((E.dealtBase(S, s) || {}).shops) || []) { const sort = K.KEPT[x.id]; if (!sort || !D.services[x.id]) continue; const old = stood[sort] || (stood[sort] = []), pool = K.KEEPERS.filter(k => k.sort === sort && (k.since || 0) <= mk), rank = new Map();
      for (const o of old.map(o => [(o.x - s.x) ** 2 + (o.y - s.y) ** 2, o.id]).sort((a, b) => a[0] - b[0])) if (!rank.has(o[1])) rank.set(o[1], rank.size);
      const one = l => { const w = l.map(k => weight(k, t) * (rank.has(k.id) && rank.get(k.id) < APART.length ? APART[rank.get(k.id)] : 1)), sum = w.reduce((a, b) => a + b, 0); let n = r() * sum; if (!sum) return (l.find(k => weight(k, t)) || l[0] || {}).id; for (let i = 0; i < l.length; i++) { n -= w[i]; if (n < 0) return l[i].id; } return l[l.length - 1].id; };
      const id = one(pool), alt = one(pool.filter(k => !k.second)); (P[site] = P[site] || {})[x.id] = { id, alt }; old.push({ x: s.x, y: s.y, id }); } }); return P; }
  // one keeper for one service: who, of which temper, under which given name, and which of the trade's offers are drawn. `strict`: nobody who is only ever a second door
  // `late` (EXPANSION 3K): whoever comes after somebody who has gone: neither of the two who could have stood there before, and nobody who is only a second door
  function dealOne(S, site, sid, strict, late) { const K = KD(), sort = K.KEPT[sid], t = tokens(S, site), r = dice(mix32(mix32(S.map.run, site), (hash(sid) + (strict ? 7919 : 0) + (late ? 104729 : 0)) | 0));
    const pool = K.KEEPERS.filter(k => k.sort === sort && !((strict || late) && k.second) && (k.since || 0) <= markOf(S) && !(late && late.includes(k.id))), set = S.map.folk && !late ? (folkOf(S)[site] || {})[sid] : null, first = pickW(r, pool, t) || pool[Math.floor(r() * pool.length)], def = (set && defOf(strict ? set.alt : set.id)) || first; if (!def) return null;
    const temper = def.tempers[Math.floor(r() * def.tempers.length)], name = given(r, t[0], def.sex), from = (def.from || []).slice(), drawn = [];
    for (let i = 0; i < (def.n || 0) && from.length; i++) drawn.push(from.splice(Math.floor(r() * from.length), 1)[0]);
    return Object.assign({ id: def.id, sort, temper, given: name, drawn, graft: [] }, late ? { late: true } : null); }
  // what a keeper offers: the offers of the trade this one always has, their own versions, the ones drawn, and the one nobody else has
  function comp(p, sid) { const def = defOf(p.id), T = KD().TRADES[p.sort].offers, l = (def.always || []).map(id => T[id]).concat(def.menu || [], p.drawn.map(id => T[id]), [Object.assign({}, def.own, { own: true })]).filter(Boolean);
    for (const kind of p.graft) { const o = baseOffers(sid).find(o => plainOf(o) === kind); if (!o) continue; l.unshift(Object.assign({}, o, { staple: true }));
      while (l.length > MAX) { let i = l.length - 1; while (i >= 0 && (l[i].own || l[i].staple || plainOf(l[i]))) i--; if (i < 0) break; l.splice(i, 1); } }
    return l.slice(0, Math.max(MAX, p.graft.length + 1)); }
  // The keepers of a site, with the safeguard. A plain way stays: where the keeper dealt is one who never takes coin (`second`), another is dealt in their place.
  // Where the one dealt simply lacks it, the plain offer the service had is put on that keeper's menu, in place of one that was drawn.
  let CACHE = new WeakMap(), CACHE_FOR = null;
  function siteKeepers(S, site) { const K = KD(), W = world(S); if (CACHE_FOR !== K) { CACHE = new WeakMap(); CACHE_FOR = K; } let C = CACHE.get(W); if (!C) CACHE.set(W, C = new Map()); const left = TK && markOf(S) >= TK.MARK ? TK.gone(S, site) : [], key = [markOf(S), site].concat(left).join(':'); let o = C.get(key);   // `left`: those who have gone since (x3k.js)
    if (o) return o;
    const s = W.sites[site], shops = ((s && E.dealt(S, s)) || {}).shops || [], here = shops.filter(x => D.services[x.id]), picks = {}, base = new Set(); o = { picks, need: [], have: [] };
    for (const x of here) { for (const k of plains(baseOffers(x.id))) base.add(k); if (K.KEPT[x.id]) picks[x.id] = dealOne(S, site, x.id, false, left.includes(x.id) ? Object.values((folkOf(S)[site] || {})[x.id] || {}) : null); }
    const has = kind => here.some(x => plains(picks[x.id] ? comp(picks[x.id], x.id) : baseOffers(x.id)).has(kind));
    o.need = STAPLES.filter(k => base.has(k) && (k === 'heal' || s.kind === 'town'));
    for (let pass = 0; pass < 2; pass++) for (const kind of o.need) { if (has(kind)) continue; const x = here.find(x => picks[x.id] && plains(baseOffers(x.id)).has(kind)); if (!x) continue; let p = picks[x.id];
      if (defOf(p.id).second) { p = picks[x.id] = dealOne(S, site, x.id, true); if (has(kind)) continue; } if (!p.graft.includes(kind)) p.graft.push(kind); }
    // two keepers of one place do not share a given name: the later one takes the next name of the realm's stock
    { const used = new Set(), st = STOCK[soundOf(S, site)] || STOCK.high; for (const x of here) { const p = picks[x.id]; if (!p) continue; const l = st[defOf(p.id).sex] || st.m; let i = Math.max(0, l.indexOf(p.given)); for (let n = 0; n < l.length && used.has(l[i % l.length]); n++) i++; p.given = l[i % l.length]; used.add(p.given); } }
    if (TK && markOf(S) >= TK.MARK) TK.settle(S, site, here, picks, o.need, comp, baseOffers);   // EXPANSION 3K (added line)
    o.have = STAPLES.filter(has); C.set(key, o); return o; }
  function keeperAt(S, site, sid) { if (!on(S) || !KD().KEPT[sid]) return null; const p = siteKeepers(S, site).picks[sid]; if (!p) return null; const def = defOf(p.id), T = KD().TEMPERS[p.temper];
    return { id: def.id, sort: p.sort, name: `${p.given} the ${def.title}`, line: def.line, pic: def.pic, stand: def.stand || null, want: def.want, wants: def.wants, temper: p.temper, temperName: T.name, temperText: T.text }; }
  // what a service has, as the row of a town lists it: the kinds of thing, the commonest first
  function hasOf(offers) { const t = new Set(D.land.offersOf({ offers })), walk = fx => { for (const e of fx || []) { if (e[0] === 'reveal') t.add('sites'); else if (e[0] === 'coin' && e[1] > 0) t.add('coin'); else if (e[0] === 'chance') { walk(e[2]); walk(e[3]); } else if (e[0] === 'test') { walk(e[3]); walk(e[4]); } } };
    for (const o of offers) if (!o.ware) walk(o.fx); return HAS.filter(k => t.has(k)); }
  const WORDS = { heal: 'heal Health', wound: 'remove Wounds', burden: 'remove Burdens', nerve: 'regain Nerve', max: 'raise your maximum Health', gear: 'get gear', card: 'get cards', upgrade: 'upgrade cards', remove: 'remove cards from your deck', hold: 'make a card Held', attr: 'raise an attribute', follower: 'take on a follower', coin: 'get coin', sites: 'learn of sites' };
  const listed = l => l.length < 2 ? l.join('') : l.length === 2 ? l.join(' and ') : l.slice(0, -1).join(', ') + ', and ' + l[l.length - 1];
  // a service as a town's sheet and the map show it: under the keeper's name where it has one, with what can be had there
  function dressShop(S, site, s) { const kp = keeperAt(S, site, s.id), offers = kp ? comp(siteKeepers(S, site).picks[s.id], s.id) : baseOffers(s.id), has = hasOf(offers);
    return Object.assign({}, s, { has: has.slice(0, kp && kp.want !== 'coin' ? MAX - 1 : MAX) }, kp ? { name: kp.name, line: kp.line, who: kp.stand, pic: kp.pic, keeper: kp.id, place: s.name, temper: kp.temperName, want: kp.want, wants: kp.wants, holds: has.length ? `Here you can ${listed(has.map(k => WORDS[k]))}.` : '' } : null); }

  // ---- a promise as a price: an errand of the town, taken on when the offer is taken ----
  function dealErrand(S, site, kinds, j) { const p = E.period(S), r = dice(mix32(mix32(S.map.run, site), p * 131 + j + 9001)); let ks = (kinds || ['carry', 'word', 'hunt']).filter(k => E.ERRANDS.kinds[k] && E.ERRANDS.kinds[k].keep !== 'choose'); if (!ks.length) return null;
    const n = Math.floor(r() * ks.length), X = E.reckon(S, site); ks = ks.slice(n).concat(ks.slice(0, n));
    for (const k of ks) { const o = E.dealOffer(S, site, k, r, X, []); if (o) return Object.assign(o, { id: `${site}.${p}.k${j}`, coin: 0, tier: null }); } return null; }
  const promised = o => (o.fx || []).some(e => e[0] === 'errand' && e[1] === 'take');
  // what is promised, in a line under the offer's text: where to
  const promiseLine = (S, o) => { const e = (o.fx || []).find(e => e[0] === 'errand' && e[1] === 'take'), v = e && E.errandView ? E.errandView(S, e[2]) : null; return v ? `\n> ${v.line}${v.left == null ? '' : ` You have ${v.left} ${v.left === 1 ? 'day' : 'days'}.`}` : ''; };
  const withErrand = (S, o, e) => Object.assign(o, { fx: [['errand', 'take', e]].concat(o.fx || []) });

  // ---- the menu of a keeper, dealt: wares and people for hire by the run's own dice, as every service deals them ----
  function dealMenu(S, site, sid) { const p = siteKeepers(S, site).picks[sid], lift = KD().TEMPERS[p.temper].lift || 0, l = comp(p, sid).map(o => o.ware && lift && !o.pay ? Object.assign({}, o, { tier: o.tier.map(n => Math.min(3, n + lift)) }) : o), out = [], seen = new Set();   // `lift`: x3k.js
    l.forEach((o, j) => { let d; D.services['~keeper'] = { offers: [o] }; try { d = serviceOffers0(S, '~keeper')[0]; } finally { delete D.services['~keeper']; } if (!d) return;
      if (o.ware) { if (seen.has(d.ware + d.id)) return; seen.add(d.ware + d.id); for (const k of ['pay', 'cut', 'risk']) if (o[k]) d[k] = o[k]; }
      if (d.pay && d.pay.k === 'errand') { const e = dealErrand(S, site, d.pay.kinds, j); if (!e) return; withErrand(S, d, e); }
      out.push(d); });
    return out; }
  function shopSheet(S, site, s) { const kp = on(S) ? keeperAt(S, site, s.id) : null; if (!kp) return shopSheet0(S, site, s); const M = S.map, key = site + ':' + s.id, k = keep(S);
    if (!M.shops[key] || !k.menus[key] || (TK && TK.moved(S, key, k))) { M.shops[key] = dealMenu(S, site, s.id); k.menus[key] = k.gone && k.gone[key] != null && k.gone[key] < today(S) ? 2 : 1; }   // moved: somebody else stands here now (x3k.js)
    const base = (((E.dealt(S, world(S).sites[site]) || {}).shops || []).find(x => x.id === s.id) || {}).name || null, X = shopSheet0(S, site, Object.assign({}, s, { name: kp.name, line: kp.line, who: kp.stand }));
    X.keeper = Object.assign({}, kp, { place: base, known: knows(S, key) }); if (TK) TK.enter(S, key, X); note('keeper', kp.id); if (api.keepHook) for (const o of X.offers || []) note('show', kp.id + ' | ' + (o.label || o.ware)); return X; }
  const knows = (S, key) => { const d = kept(S).paid[key]; return d != null && today(S) > d; };

  // ---- the week ----
  const weekday = S => (S.map.day + mix32(S.map.run, 7001) % 7) % 7;
  const marketDay = (S, site) => { const n = mix32(mix32(S.map.run, site), 7002) % 6; return n >= DD().WEEK.holy ? n + 1 : n; };   // never the holy day
  function weekOf(S, site) { if (!S || !S.map || !DD()) return null; const W = DD().WEEK, n = weekday(S), s = site != null && world(S) ? world(S).sites[site] : null, m = s && s.kind === 'town' ? marketDay(S, site) : null;
    return { n, name: W.days[n], holy: n === W.holy, holyName: W.days[W.holy], text: W.text, market: m == null ? null : { n: m, name: W.days[m], away: (m - n + 7) % 7 } }; }

  // ---- the day of a town, and a stranger: rolled from the run, the town and the day, and kept while that day lasts ----
  const dayDef = id => (DD() && DD().DAYS.find(d => d.id === id)) || null, strangerDef = id => (SD() && SD().STRANGERS.find(d => d.id === id)) || null;
  function happening(S, site) { const Dd = DD(); if (!Dd) return null; const n = weekday(S); if (n === Dd.WEEK.holy) return 'holy'; if (n === marketDay(S, site)) return 'market';
    const r = dice(mix32(mix32(S.map.run, site), S.map.day * 7 + 3)); if (r() >= Dd.LUCK) return null; const x = pickW(r, Dd.DAYS.filter(d => !d.known && (d.since || 0) <= markOf(S)) /* since: EXPANSION 4D */, tokens(S, site).concat(landState(S, site) || [])); return x ? x.id : null; }
  function strangerRoll(S, site) { const Sd = SD(); if (!Sd) return null; const back = comesAgain(S, site); if (back) return back; const r = dice(mix32(mix32(S.map.run, site), S.map.day * 7 + 5)); if (r() >= Sd.ODDS) return null; const x = pickW(r, Sd.STRANGERS.filter(d => mayMeet(S, d)), tokens(S, site)); return x ? x.id : null; }   // comesAgain, mayMeet: EXPANSION 4D, below
  const strangerName = (S, def) => { const r = dice(mix32(S.map.run, hash(def.back && !def.kin ? def.back.of : def.id))) /* back: EXPANSION 4D */, keys = Object.keys(STOCK); return `${given(r, keys[Math.floor(r() * keys.length)], def.sex)} the ${def.title}`; };
  // a stranger stands in a town today. One who asks a promise has it dealt now; where none can be dealt, nobody stands there
  function strangerSet(S, site, id) { const st = keep(S).str[site] = { d: S.map.day, id: id || null }, def = st.id && strangerDef(st.id), pay = def && def.offer.pay;
    if (pay && pay.k === 'errand') { const e = dealErrand(S, site, pay.kinds, 77); if (e) st.errand = e; else st.id = null; } return st; }
  // for the checks and for a look at one of them: this day and this stranger hold at a town today (null: none). It holds until the day turns
  function townSet(S, site, day, stranger) { if (!on(S)) return false; keep(S).day[site] = { d: S.map.day, id: day && dayDef(day) ? day : null }; strangerSet(S, site, stranger && strangerDef(stranger) ? stranger : null); return true; }
  function dressTown(S, X) { const k = keep(S), M = S.map, site = X.site; X.shops = (X.shops || []).map(s => dressShop(S, site, s)); X.week = weekOf(S, site);
    let d = k.day[site]; if (!d || d.d !== M.day) d = k.day[site] = { d: M.day, id: happening(S, site) };
    let st = k.str[site]; if (!st || st.d !== M.day) st = strangerSet(S, site, strangerRoll(S, site));
    const dd = d.id && dayDef(d.id), sd = st.id && !st.gone && strangerDef(st.id);
    X.day = dd ? { id: dd.id, name: dd.name, line: dd.line, does: dd.does || '', known: !!dd.known, offer: !!dd.offer } : null;
    X.stranger = sd ? { id: sd.id, name: strangerName(S, sd), line: sd.line, pic: sd.pic, stand: sd.stand || null } : null;
    if (dd) note('day', dd.id); if (sd) note('stranger', sd.id); note('town', X.size); }
  function push(S, modal) { if (modal && modal.kind === 'town' && on(S) && !modal.week) dressTown(S, modal); return push0(S, modal); }

  // ---- news ----
  function newsOf(S, site) { const n = kept(S).news, at = site != null ? site : S.map && S.map.at; if (!n || !S.map) return { fresh: false, text: 'You carry no fresh news.' }; const left = NEWS_DAYS - (S.map.day - n.day);
    if (left < 0) return { fresh: false, text: 'Your news is stale.' }; if (n.from === at) return { fresh: false, text: 'Your news is from here. It is not news here.' };
    const s = n.from != null && world(S) ? world(S).sites[n.from] : null; return { fresh: true, from: s && s.name ? s.name : null, days: left, text: `You carry fresh news${s && s.name ? ` from ${s.name}` : ''}.` }; }

  // ---- what an offer costs: the keeper's own price logic, in one place ----
  const pct = (p, n) => p <= 0 || !n ? p : n <= -100 ? 0 : Math.max(1, Math.round(p * (100 + n) / 100));
  const freeNow = (S, why, site) => why === 'job' ? !!(S.g && (S.g.jobs || []).length) : why === 'guiltless' ? !S.me.deck.some(c => c.id === 'guilt') : why === 'favour' ? (() => { const R = E.realmAt(world(S), site); return !!R && (E.favourDoes || E.favourNow)(S, R.id) >= E.FAVOUR.good; })() : false;   // favourDoes: THE DEATHS (added): 0 where the books were burned
  // whose offer it is: the one keeper of the sheet, or, at a market of the Gauntlet, the one at whose stand it lies (o.kp)
  const seller = (X, o) => X.keeper || (X.stands && o && o.kp != null && X.stands[o.kp] ? X.stands[o.kp].keeper : null), keyOf = (X, kp) => X.key || (kp ? 'r:' + kp.id : null);
  const sortAt = X => X.keeper ? X.keeper.sort : D.land ? D.land.sortOf(D, X.service) : null;
  const hires = o => !o.ware && (o.fx || []).some(e => e[0] === 'follower');
  function dayShift(S, X, o) { const d = X.g /* EXPANSION 6a: a market of the Gauntlet has its day on the sheet, and the trade is that of the stand */ ? X6.day && X6.day(X) : X.town && X.town.day && dayDef(X.town.day.id), sort = X.g ? X.stands && o.kp != null ? X.stands[o.kp].sort : null : sortAt(X); if (!d || !d.prices || !sort) return null; let n = 0; for (const x of d.prices) if (x.sorts.includes(sort) && (!x.hire || hires(o))) n += x.pct; return n ? { pct: n, name: d.name } : null; }
  // { price: what the keeper asks today, plain: the same on a day like any other, why: what moved it today, free: why it costs nothing }
  // base (EXPANSION 3K): before the temper and before the keeper knew you, which stands struck through beside the price; mood: what those two did to it, in words
  function priceOf(S, X, o) { let p = o.price || 0, free = null; const kp = seller(X, o), mood = [], pc = n => `${n > 0 ? '+' : ''}${n}%`, site = X.town ? X.town.site : S.map ? S.map.at : null;
    if (TK && X.free != null && X.offers[X.free] === o) return { price: 0, plain: 0, base: 0, mood: '', why: '', free: null };   // paid in the second way (x3k.js, take)
    if (TK && TK.gift(S, X, o, kp)) return { price: 0, plain: 0, base: 0, mood: '', why: '', free: 'gift' };
    if (o.pay) return { price: 0, plain: 0, base: 0, mood: '', why: '', free: null };   // what is paid with something else costs no coin: a ware has a coin price of its own, and it does not hold here
    if (o.scale && o.scale.by === 'wound') p = Math.max(o.scale.min || 0, p + o.scale.per * S.me.deck.filter(c => c.id === 'wound').length);
    if (o.cut) p = pct(p, o.cut - 100);
    const base = p, m = kp && !o.staple ? TK ? TK.pctOf(S, X, o, kp) : KD().TEMPERS[kp.temper].pct : 0; if (m) { p = pct(p, m); mood.push(`${kp.temperName}: this price ${pc(m)}`); }
    if (kp && kp.temper !== 'grasping' && knows(S, keyOf(X, kp))) { p = pct(p, -KD().KNOWN); mood.push(`Knows you: this price ${pc(-KD().KNOWN)}`); }
    if (o.free && freeNow(S, o.free, site)) { free = o.free; p = 0; }
    const plain = p, why = [], d = dayShift(S, X, o), l = S.map ? landShift(S, X, o) : X6.shift ? X6.shift(S, X, o) /* EXPANSION 6a */ : null; if (d) { p = pct(p, d.pct); why.push(`${d.name}: this price ${d.pct > 0 ? '+' : ''}${d.pct}%`); } if (l) { p = pct(p, l.pct); why.push(`${l.name}: this price ${l.pct > 0 ? '+' : ''}${l.pct}%`); }
    if (TK) for (const x of TK.shifts(S, X, o, kp)) { p = pct(p, x.pct); why.push(`${x.name}: this price ${pc(x.pct)}`); }
    return { price: p, plain, base, mood: mood.join('\n'), why: why.join('\n'), free }; }
  // ---- what is paid that is not coin ----
  const isTrophy = c => { const K = Fight.def(c); return K.school === 'trophy' || K.kind === 'trophy'; };
  function fits(S, c, X) { if (TK && X.why === 'kcopy') return TK.fits(S, c, X); return fits0(S, c, X) && (!X.trophy || isTrophy(c)); }
  const payPick = (pay, o) => ({ why: 'leave', tier: pay.same && o && o.id && Fight.CARDS[o.id] ? Fight.CARDS[o.id].tier : pay.tier, type: pay.type, trophy: pay.k === 'trophy' || undefined });
  const rare = t => (api.RARITY && api.RARITY[t]) || 'Rare';
  // { k, text }: what is asked in place of coin, for the sheet. And why it cannot be paid now, or null
  function payOf(S, pay, o, errand) { const P = payPick(pay, o), an = w => (/^[AEIOU]/i.test(w) ? 'An ' : 'A ') + w;
    if (pay.k === 'trophy') return { k: 'trophy', text: P.tier ? `${an(rare(P.tier))} trophy or better` : 'A trophy', off: S.me.deck.some(c => fits(S, c, P)) ? null : P.tier ? `You have no ${rare(P.tier)} trophy in your deck.` : 'You have no trophy in your deck.' };
    if (pay.k === 'card') { const what = `${P.tier ? rare(P.tier) + ' ' : ''}${P.type ? P.type + ' ' : ''}card`; return { k: 'card', text: an(what) + (P.tier ? ' or better' : ' of yours'), off: S.me.deck.some(c => fits(S, c, P)) ? null : `You have no ${what} to give.` }; }
    if (pay.k === 'news') { const n = newsOf(S); return { k: 'news', text: 'Fresh news', off: n.fresh ? null : n.text }; }
    if (pay.k === 'load' && !S.map && X6.load) return X6.load(S, pay);   // EXPANSION 6a (added line)
    if (pay.k === 'load') return { k: 'load', text: api.landHook ? api.landHook.pay.text(pay.type) : 'A load', off: api.landHook ? api.landHook.pay.off(S, pay.type) : 'You carry no load.' };
    if (pay.k === 'debt') return { k: 'debt', text: 'A Debt in your deck', off: null };
    if (pay.k === 'errand' || pay.k === 'word') return { k: 'promise', text: 'A promise', off: null };
    return TK ? TK.payOf(S, pay) : null; }
  const promiseFull = S => (S.map.errands || []).length >= E.ERRANDS.limit ? `You already carry ${E.ERRANDS.limit} promises.` : null;
  const wearIdle = (S, o) => { const w = (o.fx || []).find(e => e[0] === 'law' && e[1] === 'kwear'); return w && !S.me.deck.some(c => fits(S, c, { why: 'upgrade', type: w[2] && w[2].type })) ? 'No card of yours can be upgraded.' : null; };
  const payDeck = (S, X, pay, o, title, then) => { S.modal = Object.assign({ kind: 'deck', n: 1, title, then, must: false }, payPick(pay, o)); S.queue.unshift(X); };
  const payTitle = pay => pay.k === 'trophy' ? 'Paid with a trophy' : 'Paid with a card';
  const spendNews = S => { keep(S).news = null; };

  // an offer that asks no coin and takes Health or Nerve: that is its price, and it stands where the coin stands
  const bloodCost = o => { const b = (o.fx || []).find(e => (e[0] === 'body' || e[0] === 'nerve') && e[1] < 0); return b ? { k: b[0] === 'body' ? 'health' : 'nerve', text: `${-b[1]} ${b[0] === 'body' ? 'Health' : 'Nerve'}` } : null; };
  function offersOf(S) { const X = S.modal; if (!X || X.kind !== 'shop' || !open(S)) return offersOf0(S);
    const raw = X.offers, P = raw.map(o => priceOf(S, X, o)), run = get => { X.offers = raw.map((o, j) => get(P[j]) === (o.price || 0) ? o : Object.assign({}, o, { price: get(P[j]) })); try { return offersOf0(S); } finally { X.offers = raw; } };
    const l = run(p => p.price), fare = !!E.law(S).fare, u = P.some(p => p.price && (p.price !== p.base || TK)) ? run(p => p.base) : null, z = TK ? run(() => 0) : null;   // z: what stands in the way beside coin
    return l.map((o, j) => { const r = raw[j], p = P[j];
      if (u) { const was = u[j].usual != null ? u[j].usual : u[j].price; delete o.usual; if (o.price && was !== o.price) { o.usual = was; o.why = [p.mood, p.why, o.why].filter(Boolean).join('\n'); } }
      if (p.free && !fare) o.cost = { k: 'free', text: p.free === 'gift' ? 'No cost: the 1 thing' : p.free === 'favour' ? 'No cost: the realm favours you' : p.free === 'job' ? 'No cost: you carry a job' : 'No cost: no Guilt in your deck' };
      const kp = seller(X, r), pay = r.pay && !fare && p.free !== 'gift' ? payOf(S, r.pay, o) : null; if (pay) o.cost = { k: pay.k, text: pay.text };
      if (!o.cost && !o.price) o.cost = bloodCost(r);
      if (promised(r) && !r.used) o.text = (r.text || '') + promiseLine(S, r);
      if (!o.off) o.off = (pay && pay.off) || (promised(r) ? promiseFull(S) : null) || wearIdle(S, r);
      if (TK) { const t = TK.live(S, r); if (t) o.text = `${o.text || ''}\n> ${t}`; if (!o.off) o.off = TK.idle(S, r) || TK.limit(S, X, r, kp); o.mark = TK.mark(S, X, r, kp); const w = o.used || o.taken ? null : TK.way(S, X, r, o, kp, z[j].off || TK.idle(S, r)); if (w) o.way = w; }
      if (X6.off && !S.map && !o.off) o.off = X6.off(S, X, r);   // EXPANSION 6a (added line)
      return o; }); }
  const fxOf = o => o.ware === 'card' ? [['card', o.id, o.ed ? { ed: o.ed } : undefined]] : o.ware === 'gear' ? [['gear', o.id]] : o.fx || [];   // EXPANSION 3K (added line)
  function buy(S, j) { const X = S.modal; if (!X || X.kind !== 'shop' || !open(S)) return buy0(S, j); const o = offersOf(S)[j], raw = X.offers[j]; if (!o || o.off) return false; const kp = seller(X, raw), gift = !!(TK && TK.gift(S, X, raw, kp)), pay = raw.pay && !E.law(S).fare && !gift ? raw.pay : null, slow = TK && TK.later(S, X, raw, kp), who = kp ? kp.id : X.service;
    if (pay && (pay.k === 'trophy' || pay.k === 'card')) { const fx = slow ? TK.delayed(fxOf(o)) : fxOf(o); payDeck(S, X, pay, o, payTitle(pay), fx.concat(raw.risk || [], [['law', 'kpaid', j]])); return true; }
    if (slow) { const out = []; S.me.coin -= o.price; if (o.once || o.ware) raw.used = true; else if (o.perVisit) raw.taken = true; E.apply(S, TK.delayed(fxOf(o)), out); S.note = out; S.last = { sheet: 'service', service: X.service || null, offer: j, label: o.label || null, ware: o.ware || null, id: o.id || null, price: o.price }; if (!S.over && S.queue.length) { S.queue.push(X); S.modal = S.queue.shift(); } }   // EXPANSION 3K: it comes later
    else if (!buy0(S, j)) return false; if (S.over) return true;
    if (pay && pay.k === 'purse') { const n = S.me.coin; S.me.coin = 0; S.note.push({ k: 'coin', n: -n }); }
    if (pay && pay.k === 'news') spendNews(S); if (pay && pay.k === 'debt') E.apply(S, [['burden', 'debt', 1]], S.note); if (pay && pay.k === 'load' && !S.map && X6.unload) X6.unload(S, pay.type); else /* EXPANSION 6a */ if (pay && pay.k === 'load' && api.landHook) api.landHook.pay.take(S, pay.type); if (raw.risk) E.apply(S, raw.risk, S.note);
    if (kp && o.price > 0 && kept(S).paid[keyOf(X, kp)] == null) keep(S).paid[keyOf(X, kp)] = today(S);
    if (TK) TK.bought(S, X, raw, kp);   // EXPANSION 3K (added line)
    if (X6.bought && !S.map && !S.over) X6.bought(S, X, raw, kp);   // EXPANSION 6a (added line)
    note('take', who + ' | ' + (o.label || o.ware)); return true; }
  // the sheets a purchase laid come before the sheet it was made on
  const behind = (S, X) => { const i = S.queue.indexOf(X); if (i >= 0 && S.queue.length > 1) { S.queue.splice(i, 1); S.queue.push(X); } };
  E.DEEDS.kpaid = (S, out, j) => { const X = S.queue.find(m => m && m.kind === 'shop'), o = X && X.offers && X.offers[j]; if (!o) return; if (o.once || o.ware) o.used = true; else if (E.heals(o.fx)) o.taken = true; if (TK) TK.bought(S, X, o, seller(X, o), out); if (X6.bought && !S.map) X6.bought(S, X, o, seller(X, o)); /* EXPANSION 6a */ behind(S, X); note('take', (X.keeper ? X.keeper.id : X.service) + ' | ' + (o.label || o.ware)); };

  // ---- rules the game lacked: something that comes later, an upgrade that wears off, favour moved, news carried ----
  E.DEEDS.klater = (S, out, a) => { if (!a || !a.fx) return; const n = a.n || 1; keep(S).later.push({ n, fx: a.fx }); out.push({ say: `What is still to come arrives after you have won ${n} more ${n === 1 ? 'fight' : 'fights'}.` }); };
  E.DEEDS.kfavour = (S, out, n) => { const R = E.realmAt(world(S), S.map.at); if (R) E.moveFavour(S, R.id, n, out); };
  E.DEEDS.knews = (S, out) => { keep(S).news = { from: null, day: S.map.day }; out.push({ say: `You carry fresh news. It is fresh for ${NEWS_DAYS} days.` }); };
  E.DEEDS.kwear = (S, out, a) => push0(S, { kind: 'deck', why: 'upgrade', n: (a && a.n) || 1, type: a && a.type, wears: (a && a.wears) || 6 });
  for (const k of ['kpaid', 'klater', 'kwear']) E.DEEDS[k].road = true;
  function pickCard(S, i) { const own = TK ? TK.pickCard(S, i) : null; if (own != null) return own; const X = S.modal, c = X && X.kind === 'deck' && i != null ? S.me.deck[i] : null, was = c && c.up; if (!pickCard0(S, i)) return false; if (c && X.wears && X.why === 'upgrade' && c.up && !was) c.wears = X.wears; return true; }
  function fightOver(S) { const how = S.fight && S.fight.done, camp = S.ctx && S.ctx.kind === 'camp'; if (!fightOver0(S)) return false; if (S.over || !(S.map || S.g)) return true;
    const mine = [], k = (S.map || S.g).keep;
    for (const c of S.me.deck) if (c.wears && --c.wears <= 0) { delete c.wears; delete c.up; mine.push({ say: `The upgrade of ${Fight.def(c).name} has worn off.` }); }
    if (k && k.later && k.later.length && E.won(how) && !camp) { const due = []; k.later = k.later.filter(x => --x.n > 0 || (due.push(x), false)); for (const x of due) { mine.push({ say: 'What you paid for earlier comes now.' }); E.apply(S, x.fx, mine); } }
    if (TK) TK.after(S, E.won(how), camp, mine);   // EXPANSION 3K (added line)
    if (mine.length) { const R = [S.modal].concat(S.queue).find(m => m && m.kind === 'result'); if (R && R.out) R.out.push(...mine); else S.note = (S.note || []).concat(mine); }
    return true; }

  // ---- the one choice of a town's day, and the one offer of a stranger ----
  const townThing = (S, X, what) => { const st = (what === 'day' ? kept(S).day : kept(S).str)[X.site], def = st && st.id && !st.gone ? (what === 'day' ? dayDef(st.id) : strangerDef(st.id)) : null; return def && def.offer && X[what === 'day' ? 'day' : 'stranger'] ? { st, def: optNow && def.also ? Object.assign({}, def, { offer: def.also[optNow - 1] }) : def } : null; };
  let optNow = 0;   // EXPANSION 4D (added line): which of the options of a stranger is meant: 0 is `offer`, the others are those of `also`
  function townOffer(S, what, X) { X = X || (S && S.modal); if (!X || X.kind !== 'town' || !on(S)) return null; const t = townThing(S, X, what); if (!t) return null; let o = Object.assign({}, t.def.offer); if (t.st.errand) withErrand(S, o, t.st.errand);
    const pay = o.pay ? payOf(S, o.pay, o) : null, price = o.price || 0;
    const off = t.st.taken ? 'Taken.' : (S.me.coin < price ? `Costs ${price} coin.` : null) || E.lack(S, o) || E.idle(S, o.fx) || (pay && pay.off) || (promised(o) ? promiseFull(S) : null) || wearIdle(S, o) || (TK && TK.idle(S, o));
    { const now = TK && !t.st.taken && TK.live(S, o); if (now) o.text = `${o.text || ''}\n> ${now}`; }   // EXPANSION 3K (added line)
    if (t.st.errand && !t.st.taken) o.text = (o.text || '') + promiseLine(S, o);
    return Object.assign(o, { price, off, taken: !!t.st.taken, cost: pay ? { k: pay.k, text: pay.text } : !price ? bloodCost(o) : null, items: E.gives(S, o) }); }
  function townDo(S, what) { const X = S && S.modal, o = townOffer(S, what); if (!o || o.off) return false; const t = townThing(S, X, what), out = [];
    if (o.pay && (o.pay.k === 'trophy' || o.pay.k === 'card')) { payDeck(S, X, o.pay, o, payTitle(o.pay), (o.fx || []).concat([['law', 'ktook', what]])); return true; }
    S.me.coin -= o.price; keep(S); t.st.taken = true; if (o.pay && o.pay.k === 'news') spendNews(S); if (o.pay && o.pay.k === 'load' && api.landHook) api.landHook.pay.take(S, o.pay.type);
    E.apply(S, o.fx || [], out); S.note = out; S.last = { sheet: 'town', site: X.site, took: what, id: t.st.id, label: o.label }; note('take', what + ':' + t.st.id); if (S.over) return true;
    if (S.pending) { S.queue.push(X); E.advance(S); } else if (S.queue.length) { S.queue.push(X); S.modal = S.queue.shift(); } return true; }
  E.DEEDS.ktook = (S, out, what) => { const X = S.queue.find(m => m && m.kind === 'town'), t = X && townThing(S, X, what); if (!t) return; t.st.taken = true; S.last = { sheet: 'town', site: X.site, took: what, id: t.st.id }; behind(S, X); note('take', what + ':' + t.st.id); };
  // leaving a town: the stranger is gone, and you carry the town's news
  function next(S) { const X = S && S.modal, town = X && X.kind === 'town' && on(S) ? X : null; if (!next0(S)) return false;
    if (town) { const k = keep(S); if (k.str[town.site]) k.str[town.site].gone = true; k.news = { from: town.site, day: S.map.day }; } return true; }

  // ---- what the map says of a site: the keeper by name, and the market day of a town ----
  function sight(S, id) { const o = sight0(S, id); if (!o || !on(S)) return o; if (o.holds && o.holds.shops) { const was = o.holds.shops, now = was.map(s => D.services[s.id] ? dressShop(S, id, s) : s);
      const text = was.length > 1 ? was.reduce((t, s, i) => t.replace(`${s.name} (`, () => `${now[i].name} (`), String(o.holds.holds || '')) : o.holds.holds;   // the sentence on the map names the keepers, as the town's sheet does
      o.holds = Object.assign({}, o.holds, { shops: now, holds: text }); }
    if (o.kind === 'town') o.week = weekOf(S, id); return o; }
  // for the checks: which plain ways a site must keep, and which it has
  const staples = (S, site) => { if (!on(S)) return null; const o = siteKeepers(S, site); return { need: o.need.slice(), have: o.have.slice(), keepers: Object.fromEntries(Object.entries(o.picks).map(([sid, p]) => [sid, p.id])) }; };
  const menuOf = (S, site, sid) => on(S) && KD().KEPT[sid] && siteKeepers(S, site).picks[sid] ? comp(siteKeepers(S, site).picks[sid], sid) : null;

  // ---- ON THE ROAD: the same people in the Gauntlet (gauntlet.js), where there is no map, no town and no realm ----
  // What of an offer needs a map is said another way there (data/road.js): a promise is a job without pay, news is what you have seen and costs Nerve, a realm's favour is a job you carry.
  // A person is dealt with the stretch: { sid: the service, id, temper, drawn, graft }. The given name is the person's for the whole run, so whoever comes again is known by it.
  E.DEEDS.kroad = (S, out, a) => { const G = S.g; if (!G) return; if (a.steps) G.scout = Math.max(G.scout || 0, G.n + a.steps - 1); if (a.lord) { const L = G.steps[G.steps.length - 1], l = G.told || (G.told = []); if (L && !l.includes(L.foe)) l.push(L.foe); }
    out.push({ say: a.steps ? 'You know now what waits on the road.' : 'You know now how the lord of this stretch fights.' }); };
  const RD = () => D.road, nameless = o => o.replace(/^\*\*A Promise\*\*.*(?:\n|$)/m, '');
  function personOf(S, id, sex) { const k = keep(S), N = k.names || (k.names = {}), r = dice(mix32(S.g.seed, hash('person ' + id))), keys = Object.keys(STOCK); if (!N[id]) { const had = Object.values(N); let n = null; for (let i = 0; i < 40 && (!n || had.includes(n)); i++) n = given(r, keys[Math.floor(r() * keys.length)], sex); N[id] = n; } return N[id]; }
  function toRoad(o) { if (X6.toRoad) return X6.toRoad(o); /* EXPANSION 6a: the one table of translations (data/x6a.js) */ if (o.ware) return o; const p = o.pay && o.pay.k; if (p === 'load' || (o.fx || []).some(e => e[0] === 'reveal' || (e[0] === 'law' && (e[1] === 'knews' || e[1] === 'kfavour')))) return null;
    if (p === 'news') return Object.assign({}, o, { pay: null, text: '**Nerve** [-1]\n' + o.text, need: Object.assign({}, o.need, { nerve: 1 }), fx: [['nerve', -1]].concat(o.fx || []) });
    if (p === 'errand') return Object.assign({}, o, { pay: { k: 'word' }, text: nameless(o.text || '') }); return o.free === 'favour' ? Object.assign({}, o, { free: 'job' }) : o; }
  E.DEEDS.kroad.road = true;
  function roadOffers(p) { const def = defOf(p.id), T = KD().TRADES[def.sort].offers, W = RD().ROAD[p.id] || {}, swap = o => { const x = (W.menu || []).find(x => x.label === o.label); return x ? Object.assign({}, x, { label: x.as || x.label }) : o; };
    let l = (def.always || []).map(id => T[id]).concat((def.menu || []).map(swap), p.drawn.map(id => T[id])).map(toRoad).concat(W.add || []).filter(Boolean); const own = toRoad(W.own || def.own); if (own) l.push(Object.assign({}, own, { own: true }));
    for (const kind of p.graft || []) { const o = baseOffers(p.sid).find(o => plainOf(o) === kind); if (o && !l.some(x => plainOf(x) === kind)) l.unshift(Object.assign({}, o, { staple: true })); }
    while (l.length > MAX) { let i = l.length - 1; while (i >= 0 && (l[i].own || l[i].staple || plainOf(l[i]))) i--; if (i < 0) break; l.splice(i, 1); } return l; }
  // who stands there: of the trade of that service, one met the fewest times in this run. `heal`: Health is to be had for coin there, so nobody who never takes it, and the plain offer is on the menu
  function roadDeal(S, sid, r, o) { const sort = KD().KEPT[sid], met = (o && o.met) || {}, t = (o && o.at) || []; if (!sort || !road(S)) return null; let l = KD().KEEPERS.filter(k => k.sort === sort && !(o && o.heal && k.second) && !(k.never || []).some(x => t.includes(x)));
    const late = (o && o.late) || [], other = l.filter(k => !late.includes(k.id)); if (other.length) l = other;   // nobody you met only just now
    const low = Math.min(...l.map(k => met[k.id] || 0)); l = l.filter(k => (met[k.id] || 0) === low); const def = pickW(r, l, t) || l[0]; if (!def) return null; met[def.id] = (met[def.id] || 0) + 1;
    const from = (def.from || []).slice(), drawn = [], temper = def.tempers[Math.floor(r() * def.tempers.length)]; for (let i = 0; i < (def.n || 0) && from.length; i++) drawn.push(from.splice(Math.floor(r() * from.length), 1)[0]); personOf(S, def.id, def.sex);
    const p = { sid, id: def.id, temper, drawn, graft: [] }; if (o && o.heal && !plains(roadOffers(p)).has('heal')) p.graft.push('heal'); if (TK) p.temper = TK.road(S, p, roadOffers(p), o); return p; }
  function roadKeeper(S, p) { const def = defOf(p.id), T = KD().TEMPERS[p.temper], W = RD().ROAD[p.id] || {}; return { id: def.id, sort: def.sort, name: `${personOf(S, def.id, def.sex)} the ${def.title}`, line: W.line || def.line, pic: def.pic, stand: def.stand || null, want: W.want || def.want, wants: W.wants || def.wants, temper: p.temper, temperName: T.name, temperText: (X6.temper && X6.temper[p.temper] /* EXPANSION 6a */ || T.road || T).text, trade: KD().TRADES[def.sort].name, known: knows(S, 'r:' + def.id) }; }
  // the menu, dealt: wares by the run's own dice, `lift` rarities higher; and for a promise the job it is (o.word gives it: gauntlet.js). An offer nobody can be asked for now is left out
  function roadMenu(S, p, o) { const out = [], seen = new Set(), lift = ((o && o.lift) || 0) + (X6.temper ? KD().TEMPERS[p.temper].lift || 0 : 0) /* EXPANSION 6a: a smuggler */; for (const x of roadOffers(p)) { const y = x.ware && lift ? Object.assign({}, x, { tier: x.tier.map((n, i) => Math.max(n, Math.min(i ? 3 : 2, n + lift))) }) : x; let d; D.services['~keeper'] = { offers: [y] }; try { d = serviceOffers0(S, '~keeper')[0]; } finally { delete D.services['~keeper']; } if (!d) continue;
      if (x.ware) { if (seen.has(d.ware + d.id)) continue; seen.add(d.ware + d.id); for (const k of ['pay', 'cut', 'risk']) if (x[k]) d[k] = x[k]; }
      if (d.pay && d.pay.k === 'word') { const J = o && o.word ? o.word() : null; if (!J) continue; d.fx = [['job', J.job]].concat(d.fx || []); d.text = (d.text || '') + `\n> ${J.text}`; }
      if (x.own) d.own = true; if (x.staple || plainOf(x)) d.plain = plainOf(x); out.push(d); } return out; }

  // ---- EXPANSION 3K begin ---- the tempers, and what the people who came with them can do (x3k.js)
  { const X3 = typeof module !== 'undefined' && module.exports ? require('./x3k.js') : root.X3K; if (X3) TK = X3.attach(Object.assign({}, E, { hash, kept, keep, today, seller, keyOf, plainOf, defOf, isTrophy, payDeck, fxOf, offersOf, buy: (S, j) => api.buy(S, j) })); }
  // ---- EXPANSION 3K end ----
  // ==== EXPANSION 4D begin ==== people who remember: 12 tempers that change how you deal, what a keeper remembers of you, strangers with a choice and a second meeting, days that change what
  // can be done, and what 10 more keepers do. The words and the numbers are in data/x4d.js. It lays itself over the functions of x3k.js (TK) and over five of this file.
  // Kept in S.map.keep (S.g.keep in the Gauntlet): in mood[key], beside what x3k.js keeps there: wait (visits in a row without a purchase), amb (the day the dearest thing was bought), purse (your coin
  //   when you came in last), f { dear, hag, loot: the day it happened }, mem { d, id, say, used }, lord (that memory is spent) · in p4: from { [follower]: the site where they joined you }, lost and helped { [site]: spent },
  //   due { n, by, site: half a price still to pay }, bell { at, d, n: things bought here today }, met { [stranger]: { d, opt, at } }.
  // Runs begun before (S.map.folk below 4) keep the people, the tempers, the strangers and the days they had, and nobody in them remembers anything new.
  const NEW4 = 4, new4 = S => !!S && !!KD() && (S.map ? markOf(S) >= NEW4 : !!S.g), U4 = id => KD().TEMPERS[id] || {}, MEM = id => (KD().MEMORIES || {})[id] || null, T3 = TK, p4 = S => { const k = keep(S); return k.p4 || (k.p4 = {}); }, seen4 = S => kept(S).p4 || {};
  const mood0 = (S, key) => (kept(S).mood || {})[key] || {}, mood4 = (S, key) => { const k = keep(S); return k.mood[key] || (k.mood[key] = {}); }, site4 = S => S.map ? S.map.at : null, coins = n => `${n} coin`;
  const at4 = (S, kp) => S.map ? S.map.at : 'k:' + kp.id;   // EXPANSION 6a (added line): on the road it is the person, and not the place, that remembers
  const dayHere = S => { if (!S.map) return X6.dayHere ? X6.dayHere(S) /* EXPANSION 6a */ : null; const d = kept(S).day[S.map.at]; return d && d.d === today(S) && d.id ? dayDef(d.id) : null; }, fare4 = S => !!E.law(S).fare, low4 = S => S.me.body * 2 <= S.me.max;
  // healing: whatever gives Health or takes a Wound away. No temper, no memory and no day of this block keeps it from you
  const cures = o => !!o && (!!o.staple || !!o.heals || E.heals(o.fx) || (o.fx || []).some(e => e[0] === 'mend' && e[1] === 'wound'));
  const noDearer = (S, o) => cures(o) && fare4(S);   // where every service takes a card, a higher price would ask for a rarer card: no new temper and no memory does that to healing
  const plainly = o => !!o && !o.staple && !o.pay && !o.p4 && o.price > 0, goodsOf = (S, X, kp) => X.offers.filter(o => seller(X, o) === kp && plainly(o) && !cures(o));
  const dearest = (S, X, kp, left) => goodsOf(S, X, kp).filter(o => !left || !o.used).reduce((a, b) => !a || b.price > a.price ? b : a, null);
  const rareGear = S => Object.values(S.me.gear).filter(id => D.gear[id] && !D.gear[id].cursed && D.gear[id].tier >= 2), article = w => (/^[AEIOU]/i.test(w) ? 'an ' : 'a ') + w;

  // ---- what a keeper remembers. On the map it is settled when you come in and stands for that day; on the road it is read from what is kept ----
  const GOOD_DEEDS = ['hold', 'word', 'host', 'physic', 'cart', 'pale', 'share', 'barn', 'famine', 'council'], OWN_WAY = ['proud', 'p4-patient', 'hurried', 'grieving', 'unimpressed', 'p4-single', 'p4-merciful', 'p4-ambitious'];
  const PAYS_TWICE = ['gambler', 'trusting', 'covetous', 'rough', 'p4-single', 'p4-carefree', 'p4-vain', 'p4-unhurried', 'p4-evenhanded'];
  const helpedAt = (S, site) => Object.keys(((S.map.hand || {}).done) || {}).some(k => { const [, id, at] = k.split(':'); return +at === site && GOOD_DEEDS.includes(id); });
  const lostFrom = (S, site) => Object.entries(seen4(S).from || {}).some(([f, at]) => at === site && !S.me.followers.includes(f) && !(api.workIs && api.workIs(S, f)));
  const lordGone = (S, site) => { const s = world(S).sites[site], l = s && S.map.lands && S.map.lands[s.land]; return !!(l && l.lordDown); };
  const CALLS = {
    'p4-lost': (S, c) => c.site != null && !(seen4(S).lost || {})[c.site] && lostFrom(S, c.site),
    'p4-helped': (S, c) => c.site != null && !(seen4(S).helped || {})[c.site] && helpedAt(S, c.site),
    'p4-lord': (S, c) => c.site != null && !c.m.lord && lordGone(S, c.site),
    'p4-poor': (S, c, t) => (c.purse || 0) >= t.had && S.me.coin <= t.now,
    'p4-spoils': (S, c) => c.old('loot') && !PAYS_TWICE.includes(c.kp.temper),
    'p4-bargain': (S, c) => c.old('hag'), 'p4-paid': (S, c) => c.old('dear'),
    'p4-nothing': (S, c, t) => (c.m.wait || 0) >= t.visits && !OWN_WAY.includes(c.kp.temper) && !(c.day && c.day.ownOnly) && c.X.offers.some(o => o.own && !cures(o) && !o.used) && c.X.offers.some(o => plainly(o) && !o.own && !o.used) };
  function recalls(S, X, kp, key, purse) { if (!KD().MEMORIES || !new4(S) || fare4(S)) return null; const m = mood0(S, key), day = dayHere(S), c = { X, kp, key, m, purse, day, site: site4(S), old: k => m.f && m.f[k] != null && m.f[k] < today(S) };
    for (const id in KD().MEMORIES) { const t = MEM(id), call = (!S.map && X6.calls && X6.calls[id]) || CALLS[id] /* EXPANSION 6a */; if ((t.map && !S.map && !X6.calls) || (t.bad && day && day.pardon) || !call || !call(S, c, t)) continue; return { d: today(S), id, say: mix32(S.map ? S.map.run : S.g.seed, hash(id + key) + today(S)) % t.said.length }; } return null; }
  const memOf = (S, X, kp) => { if (!kp || !new4(S)) return null; const key = keyOf(X, kp), m = mood0(S, key).mem; if (m && m.d === today(S)) return !m.id ? null : m.used || !(({ 'p4-lost': seen4(S).lost, 'p4-helped': seen4(S).helped })[m.id] || {})[at4(S, kp)] ? m : Object.assign({}, m, { used: true }); return S.map ? null : recalls(S, X, kp, key); };
  const open4 = (S, X, kp) => { const m = memOf(S, X, kp); return m && !m.used ? m.id : null; };   // the memory that still waits for your first purchase
  // for the sheet: the flag beside the temper, its rule, and what the keeper says in place of the usual line. used: it has done what it does, and the flag stays until you leave
  function memoryNow(S, kp) { const X = S && S.modal; if (!kp || !X || !X.offers) return null; const m = memOf(S, X, kp); if (!m) return null; const t = MEM(m.id); return { id: m.id, name: t.name, text: !S.map && X6.memory && X6.memory[m.id] ? X6.memory[m.id].text /* EXPANSION 6a */ : t.text, say: t.said[m.say], used: !!m.used, bad: !!t.bad }; }

  // ---- the tempers ----
  const PCT4 = {
    'p4-patient': (S, t, c) => { const n = c.m.wait || 0; return [Math.max(-t.most, t.more - t.step * n), n ? `you left ${n} ${n === 1 ? 'time' : 'times'} with nothing` : '']; },
    'p4-single': (S, t, c) => [c.o && dearest(S, c.X, c.kp) === c.o ? -t.less : 0], 'p4-merciful': (S, t) => [low4(S) ? -t.less : 0],
    'p4-ambitious': (S, t, c) => [c.m.amb === today(S) ? -t.less : 0], 'p4-obliging': (S, t) => [-t.less], 'p4-thorough': (S, t, c) => [c.o && c.o.x2 ? t.more : 0], 'p4-sharp': (S, t) => [-t.less] };
  const SAID4 = {
    'p4-patient': (S, t, c) => { const [n, why] = PCT4['p4-patient'](S, t, c); return [n, `Now ${n ? `${Math.abs(n)}% ${n < 0 ? 'less' : 'more'}` : 'the usual price'}${why ? ': ' + why : ''}.`]; },
    'p4-curious': S => S.me.deck.some(c => fits(S, c, { why: 'p4-lend', tier: 2 })) ? null : [0, 'You have no Rare card to show.'],
    'p4-merciful': S => low4(S) ? [-1, 'You are hurt enough.'] : [1, `Your **Health** is ${S.me.body} of ${S.me.max}.`], 'p4-ambitious': (S, t, c) => c.m.amb === today(S) ? [-t.less, `Now ${t.less}% less.`] : null,
    'p4-obliging': S => { const d = seen4(S).due; return d && d.n ? [0, `You owe ${d.n} **coin** in the next town.`] : null; }, 'p4-vain': S => [0, `Your **Renown** is ${api.renown ? api.renown(S) : 0}.`], 'p4-sharp': S => [0, `Your **Nerve** is ${S.me.nerve}.`] };
  const temper4 = (S, X, kp) => T3.temperOf(S, X, kp), ctx4 = (S, X, o, kp) => { const key = keyOf(X, kp); return { X, o, kp, key, m: mood0(S, key) }; };
  function limit4(S, X, o, kp) { if (!kp || o.p4 || cures(o) || fare4(S)) return null; const id = temper4(S, X, kp), m = mood0(S, keyOf(X, kp)), t = U4(id), day = dayHere(S);
    if (id === 'p4-single' && dearest(S, X, kp) !== o) return 'Sells only the dearest thing.'; if (id === 'p4-merciful' && !low4(S)) return 'Not while your Health is above half.';
    if (id === 'p4-ambitious' && m.amb !== today(S)) { const top = dearest(S, X, kp, true); if (top && top !== o) return 'Sells the dearest thing first.'; }
    if (id === 'p4-sharp' && S.me.nerve < t.nerve) return `Costs ${t.nerve} Nerve as well.`; if (open4(S, X, kp) === 'p4-nothing' && o.own) return 'Buy something else first.';
    if (day && day.most && S.map) { const b = seen4(S).bell; if (b && b.at === S.map.at && b.d === today(S) && b.n >= day.most) return `You have bought ${day.most} things here today.`; }
    if (day && day.ownOnly && day.ownOnly.includes(S.map ? sortAt(X) : kp.sort /* EXPANSION 6a */) && !o.own) return 'Not today. The shutters are down.'; return null; }
  // the second way to pay. `off`: what stands in the way beside coin
  function way4(S, X, raw, o, kp, off) { const p = o.price, id = temper4(S, X, kp), t = U4(id), coin = S.me.coin; if (!kp || raw.staple || raw.pay || raw.p4 || !(p > 0) || fare4(S)) return null;
    const half = Math.ceil(p / 2), and = n => n ? ` + ${n} coin` : '', poor = n => n > coin ? `Costs ${n} coin as well.` : null, pays = n => n ? [`You pay ${n} **coin**`] : [], rar = n => (api.RARITY || [])[n] || 'Rare';
    if (id === 'p4-single' && dearest(S, X, kp) === raw) return { k: 'card', tier: t.tier, rest: 0, name: `or ${article(rar(t.tier))} card`, tip: [`You give 1 ${rar(t.tier)} card of your choice or better`], off: off || (S.me.deck.some(c => fits(S, c, { why: 'leave', tier: t.tier })) ? null : `You have no ${rar(t.tier)} card to give.`) };
    if (id === 'p4-carefree') return p <= coin || coin * 100 < p * t.part || !coin ? null : { k: 'purse', rest: coin, name: `or all your coin: ${coin}`, tip: [`You pay ${coin} **coin** in place of ${p}`], off };
    if (!S.map && id === 'p4-vain') return null; if (!S.map && id === 'p4-unhurried') return X6.waits ? { k: 'wait', rest: half, wins: X6.waits, name: `or ${half} coin, after ${X6.waits} won fights`, tip: [`It comes to you after you have won ${X6.waits} more fights`].concat(pays(half)), off: off || (half > coin ? `Costs ${half} coin.` : null) } : null;   // EXPANSION 6a (added line)
    if (id === 'p4-vain') { const rest = Math.max(0, p - t.upTo), r = api.renown ? api.renown(S) : 0; return { k: 'renown', rest, name: 'or 1 Renown' + and(rest), tip: ['Your **Renown** [-1]'].concat(pays(rest)), off: off || (r < 1 ? 'You have no Renown.' : null) || poor(rest) }; }
    if (id === 'p4-unhurried') return { k: 'wait', rest: half, days: t.days, name: `or ${half} coin and ${t.days} days`, tip: [`You wait here: ${t.days} days pass`].concat(pays(half)), off: off || (half > coin ? `Costs ${half} coin.` : null) };
    if (id === 'p4-evenhanded' && raw.ware) { const card = raw.ware === 'card', K = card ? Fight.CARDS[raw.id] : D.gear[raw.id], tier = (K && K.tier) || 0, any = card ? S.me.deck.some(c => fits(S, c, { why: 'leave', tier })) : swaps(S, tier).length, what = `${rar(tier)} ${card ? 'card' : 'piece'}`;
      return { k: card ? 'card' : 'gear', tier, rest: half, name: `or ${article(what)}${and(half)}`, tip: [card ? `You give 1 ${rar(tier)} card of your choice or better` : `You give 1 ${rar(tier)} piece of gear or better`].concat(pays(half)), off: off || (any ? null : `You have no ${what} to give.`) || poor(half) }; }
    if (memOf(S, X, kp) && memOf(S, X, kp).id === 'p4-spoils') { const rest = Math.max(0, p - MEM('p4-spoils').upTo); return { k: 'trophy', rest, name: 'or a trophy' + and(rest), tip: ['You give 1 **trophy** of your choice'].concat(pays(rest)), off: off || (S.me.deck.some(isTrophy) ? null : 'You have no trophy in your deck.') || poor(rest) }; }
    return null; }
  const swaps = (S, tier) => Object.values(S.me.gear).filter(id => D.gear[id] && !D.gear[id].cursed && (D.gear[id].tier || 0) >= tier);
  let asked4 = false;   // the price of a thing that would be free, asked once without asking whether it is free
  const freed = (S, X, o, kp) => { if (!kp || asked4 || !plainly(o) || open4(S, X, kp) !== 'p4-helped') return false; asked4 = true; try { return priceOf(S, X, o).price <= MEM('p4-helped').upTo; } finally { asked4 = false; } };
  if (T3) TK = Object.assign({}, T3, {
    pctOf(S, X, o, kp) { const id = temper4(S, X, kp); if (o && o.p4) return 0; if (PCT4[id]) { const n = PCT4[id](S, U4(id), ctx4(S, X, o, kp))[0]; return n > 0 && noDearer(S, o) ? 0 : n; } return T3.pctOf(S, X, o, kp) + (o && o.x2 ? U4('p4-thorough').more : 0); },   // x2: work done twice stays dearer on a day that changes the temper
    now(S, kp) { if (S && !S.map && X6.now && kp && S.modal && S.modal.offers) { const own = X6.now(S, S.modal, kp); if (own !== undefined) return own; }   // EXPANSION 6a (added line)
      const a = T3.now(S, kp), X = S && S.modal; if (a || !kp || !X || !X.offers || !SAID4[kp.temper] || fare4(S) || temper4(S, X, kp) !== kp.temper) return a; const r = SAID4[kp.temper](S, U4(kp.temper), ctx4(S, X, null, kp)); return r ? { pct: r[0], text: r[1] } : null; },
    shifts(S, X, o, kp) { const l = T3.shifts(S, X, o, kp); if (!kp || o.staple) return l; const id = open4(S, X, kp), t = id && MEM(id), day = dayHere(S);
      if (t && (id !== 'p4-poor' || S.me.coin < t.below) && (t.less || (t.more && !noDearer(S, o)))) l.push({ pct: t.more || -t.less, name: t.name }); if (day && day.own && o.own) l.push({ pct: day.own, name: day.name }); return l; },
    gift: (S, X, o, kp) => T3.gift(S, X, o, kp) || freed(S, X, o, kp),
    limit: (S, X, o, kp) => o.p4 ? null : T3.limit(S, X, o, kp) || limit4(S, X, o, kp),
    way(S, X, raw, o, kp, off) { const w = T3.way(S, X, raw, o, kp, off) || way4(S, X, raw, o, kp, off); if (w && !w.off) w.off = TK.limit(S, X, raw, kp); return w; },
    take(S, j) { const X = S && S.modal; if (!X || X.kind !== 'shop' || S.over) return false; const o = offersOf(S)[j], w = o && o.way, raw = X.offers[j]; if (!w || w.off) return false; const kp = seller(X, raw), key = keyOf(X, kp), late = [['law', 'kpaid', j]];
      const fact = k => { const m = mood4(S, key); (m.f = m.f || {})[k] = today(S); };
      if (w.k === 'trophy') { payDeck(S, X, { k: 'trophy' }, o, 'Paid with a trophy', (w.rest ? [['coin', -w.rest]] : []).concat(fxOf(o), raw.risk || [], late, [['law', 'p4loot', key]])); return true; } if (w.k === 'toss') { if (!T3.take(S, j)) return false; if (new4(S) && (S.note || []).some(x => x.good && /win the toss/.test(x.say || ''))) fact('hag'); return true; }
      if (w.k === 'card') { payDeck(S, X, { k: 'card', tier: w.tier }, o, 'Paid with a card', (w.rest ? [['coin', -w.rest]] : []).concat(fxOf(o), raw.risk || [], late)); return true; }
      if (w.k === 'gear') { S.modal = { kind: 'event', title: 'Paid with gear', text: 'Choose 1 piece of your gear to give.', options: swaps(S, w.tier).map(id => ({ label: D.gear[id].name, fx: [['law', 'p4geared', { id, j, rest: w.rest }]] })).concat([{ label: 'Keep it all', fx: [] }]) }; S.queue.unshift(X); return true; }
      if (!['purse', 'renown', 'wait'].includes(w.k)) return T3.take(S, j);
      if (w.k === 'wait' && !S.map) { const fx = T3.delayed(fxOf(o)).map(e => e[0] === 'law' && e[1] === 'klater' ? ['law', 'klater', Object.assign({}, e[2], { n: e[2].n === 1 ? w.wins : e[2].n })] : e), out = []; S.me.coin -= w.rest; raw.used = true; E.apply(S, fx.concat(raw.risk || []), out); S.note = out; const k = keep(S); if (key && k.paid[key] == null) k.paid[key] = today(S); TK.bought(S, X, raw, kp, out); return true; }   // EXPANSION 6a (added line)
      X.free = j; let ok; try { ok = api.buy(S, j); } finally { delete X.free; } if (!ok) return false; const say = [], k = keep(S); if (key && k.paid[key] == null) k.paid[key] = today(S);
      if (w.rest) E.apply(S, [['coin', -w.rest]], say); if (w.k === 'renown' && api.fame) api.fame(S, -1, 'a favour called in at a counter', say); if (w.k === 'wait' && E.pass) { E.pass(S, w.days, say); say.push({ say: `${w.days} days have passed.` }); }
      S.note = say.concat(S.note || []); return true; },
    enter(S, key, X) { if (!S.map || !new4(S)) return T3.enter(S, key, X); const kp = X.keeper, day = dayHere(S), was = mood0(S, key), first = was.s !== today(S);
      if (day && day.mood && U4(day.mood).name) Object.assign(kp, { temper: day.mood, temperName: U4(day.mood).name, temperText: (!S.map && X6.temper && X6.temper[day.mood] /* EXPANSION 6a */ || U4(day.mood)).text });   // every keeper is of this temper today
      if (first && was.s != null) mood4(S, key).wait = was.b === was.s ? 0 : (was.wait || 0) + 1;
      T3.enter(S, key, X); wants(S, X, kp); const m = mood4(S, key), purse = m.purse; if (first) m.purse = S.me.coin; if (first || !(m.mem && m.mem.id)) m.mem = recalls(S, X, kp, key, first ? purse : 0) || { d: today(S), id: null }; },
    // what follows a purchase: a memory is spent, a new one is made, and the temper has its due
    bought(S, X, raw, kp, out) { if (raw.p4) return; if (!kp || S.over || !new4(S)) return T3.bought(S, X, raw, kp, out); const key = keyOf(X, kp), id = temper4(S, X, kp), best = id === 'p4-ambitious' && !cures(raw), mem = open4(S, X, kp), free = freed(S, X, raw, kp), d = today(S), pay = paidNow; paidNow = null;
      T3.bought(S, X, raw, kp, out); const o = out || S.note || (S.note = []); if (raw.staple) return; const m = mood4(S, key), q = p4(S), t = mem && MEM(mem), f = m.f || (m.f = {});
      const spend = () => { m.mem = Object.assign({}, m.mem && m.mem.d === d && m.mem.id ? m.mem : recallsAs(S, X, kp, key, mem), { used: true }); };
      if (mem === 'p4-helped' ? free : t && !['p4-poor', 'p4-spoils'].includes(mem)) { spend(); if (mem === 'p4-lost') (q.lost = q.lost || {})[at4(S, kp)] = 1; if (mem === 'p4-helped') (q.helped = q.helped || {})[at4(S, kp)] = 1; if (mem === 'p4-bargain') delete f.hag; if (mem === 'p4-paid') delete f.dear; if (mem === 'p4-lord') { m.lord = 1; if (!S.map && X6.lordSaw) X6.lordSaw(S, o); else /* EXPANSION 6a */ E.apply(S, [['reveal', { n: t.sites, within: t.within }]], o); } if (mem === 'p4-nothing') m.wait = 0; }
      if (raw.pay && ['trophy', 'gear', 'load'].includes(raw.pay.k)) f.loot = d;
      if (pay && pay.base > 0) { const own = pay.own;   // what the temper alone took off: a memory or an old acquaintance is no haggling, and a mercy is none either
        if (!['p4-obliging', 'p4-merciful', 'p4-ambitious'].includes(id) && pay.price > 0 && pay.base >= 8 && (own <= -MEM('p4-bargain').by || (id === 'haggler' && own < 0))) { f.hag = d; delete f.dear; } else if (!(t && t.bad) && (pay.price >= MEM('p4-paid').from || pay.price * 100 >= pay.base * (100 + MEM('p4-paid').by))) { f.dear = d; delete f.hag; } }
      m.wait = 0; if (best) m.amb = d; if (id === 'p4-obliging' && pay && pay.price > 0) { const u = q.due && q.due.n ? q.due : (q.due = { n: 0, by: kp.name.split(' the ')[0], site: site4(S) }); u.n += pay.price; u.site = site4(S); }
      if (id === 'p4-sharp' && !cures(raw)) E.apply(S, [['nerve', -U4(id).nerve]], o);
      const day = dayHere(S); if (day && day.most && S.map && !cures(raw)) { const b = q.bell && q.bell.at === S.map.at && q.bell.d === d ? q.bell : (q.bell = { at: S.map.at, d, n: 0 }); b.n++; } },
    live(S, o) { const a = T3.live(S, o); if (a) return a; const X = S.modal, kp = X && X.kind === 'shop' && X.offers ? seller(X, o) : null, id = kp ? temper4(S, X, kp) : null, L = k => (o.fx || []).find(e => e[0] === 'law' && e[1] === k);
      if (L('p4half')) return `Now [+${Math.floor((S.me.max - S.me.body) / 2)}]`; if (L('p4table')) { const p = L('p4table')[2]; return `Now [+${p.base + p.each * S.me.followers.length}]`; } if (L('p4lords')) return `Now [+${Math.min(L('p4lords')[2].most, S.stats.bosses || 0)}]`;
      return id === 'p4-sharp' && !o.p4 && !cures(o) ? '**Nerve** [-1] as well' : null; },
    idle(S, o) { const a = T3.idle(S, o); if (a) return a; for (const e of o.fx || []) { if (e[0] !== 'law') continue; const any = w => S.me.deck.some(c => fits(S, c, w)), x = e[2] || {};
        if (e[1] === 'p4lend' && !any({ why: 'p4-lend', tier: x.tier, up: x.up })) return x.up ? 'You have no card that can be left here.' : 'You have no Rare card to leave here.'; if (e[1] === 'p4again' && !any({ why: 'p4-again' })) return 'You have no card that can be learned again.'; if (e[1] === 'p4first' && !any({ why: 'p4-first' })) return 'Every card of yours is in your first hand already.';
        if (e[1] === 'p4page' && !any({ why: 'p4-page' })) return 'You have no upgraded card.'; if (e[1] === 'p4half' && S.me.body >= S.me.max) return 'You are not hurt.'; if (e[1] === 'p4swap' && !swappable(S).length) return 'You have no gear he would take.'; if (e[1] === 'p4trade' && !leavers(S).length) return 'You have no follower who can leave you.'; } return null; },
    payOf(S, pay) { if (pay.k === 'p4coin') return { k: 'coin', text: `${pay.n} coin`, off: S.me.coin >= pay.n ? null : `Costs ${pay.n} coin.` }; if (pay.k === 'p4rare') return { k: 'gear', text: '1 Rare piece of gear', off: rareGear(S).length ? null : 'You have no Rare piece of gear.' }; return T3.payOf(S, pay); },
    pickCard(S, i) { const a = T3.pickCard(S, i); if (a != null) return a; const X = S.modal; if (!X || X.kind !== 'deck' || !/^p4-/.test(X.why || '') || i == null) return null; const c = S.me.deck[i]; if (!c || !fits(S, c, X)) return false; const K = Fight.def(c), out = [], away = () => { S.me.deck.splice(i, 1); out.push({ k: 'lost', id: c.id, up: !!c.up }); };
      if (X.why === 'p4-lend') { away(); keep(S).later.push({ n: X.lend.n, fx: [['law', 'p4back', { card: Object.assign({}, c), up: !!X.lend.up }]] }); if (X.lend.coin) E.apply(S, [['coin', X.lend.coin]], out); out.push({ say: `${K.name} comes back ${X.lend.up ? 'upgraded ' : ''}after ${X.lend.n === 1 ? 'your next won fight' : `${X.lend.n} won fights`}.` }); }
      else if (X.why === 'p4-first') { c.first = true; out.push({ say: `${K.name} is in your hand at the start of every fight.`, good: true }); }
      else if (X.why === 'p4-page') { delete c.up; out.push({ say: `${K.name} is no longer upgraded.` }); E.apply(S, [['coin', X.coin]], out); }
      else { away(); const l = api.drawCards(S, { n: 3, tier: [K.tier || 0, K.tier || 0], type: K.type }).filter(x => x.id !== c.id && Fight.CARDS[x.id].up); if (l.length) ahead(S, { kind: 'cards', title: 'Learned again', cards: l.map(x => Object.assign({}, x, { up: true })) }); }
      S.note = out; S.last = { sheet: 'deck', why: X.why, id: c.id }; S.picked = { id: c.id, up: !!c.up }; E.advance(S); return true; },
    // a card that is always in your first hand is laid into it as the fight begins (fight.js, terms.startHand)
    terms(S, n, t) { t = T3.terms(S, n, t); const l = S.me.deck.filter(c => c.first).map(c => c.id); if (l.length && t) t.startHand = (t.startHand || []).concat(l); return t; } });
  // what follows a choice comes before the sheet of the shop, which waits in the queue
  const ahead = (S, m) => { const n = S.queue.length; E.push(S, m); if (S.queue.length > n) S.queue.unshift(S.queue.pop()); };
  const recallsAs = (S, X, kp, key, id) => { const m = recalls(S, X, kp, key); return m && m.id === id ? m : { d: today(S), id, say: 0 }; };
  { const fits1 = fits, own = c => { const K = Fight.def(c); return K.type !== 'burden' && !c.bound && !c.errand; };   // which cards such a choice allows
    fits = function (S, c, X) { const w = X.why; if (!/^p4-/.test(w || '')) return fits1(S, c, X); const K = Fight.def(c), few = S.me.deck.filter(own).length <= 5;
      if (w === 'p4-lend') return own(c) && !few && (X.tier == null || (K.tier || 0) >= X.tier) && (!X.up || api.upgradable(c)); if (w === 'p4-again') return own(c) && !isTrophy(c) && (K.tier || 0) <= 3 && ['attack', 'guard', 'trick'].includes(K.type);
      return w === 'p4-first' ? K.type !== 'burden' && K.cost != null && !c.first : w === 'p4-page' ? !!c.up && !c.wears : false; }; }
  // what was paid for the thing just bought: the two memories of a price are made of it
  let paidNow = null; { const buy1 = buy; buy = function (S, j) { const X = S && S.modal, raw = X && X.kind === 'shop' && X.offers && X.offers[j]; paidNow = null; if (raw && open(S) && seller(X, raw) && plainly(raw) && X.free == null) { const o = offersOf(S)[j]; paidNow = { price: o.price, base: priceOf(S, X, raw).base, own: TK ? TK.pctOf(S, X, raw, seller(X, raw)) || 0 : 0 }; } try { return buy1(S, j); } finally { paidNow = null; } }; }

  // ---- what the menu of such a keeper has beside the usual: something to show, and work done twice. And who can be hired there now and then ----
  const twice = o => { const t = o.text.replace(/\b1 (random )?((\*\*\w+\*\* |\*\*Guard )?)card/, (all, r, w) => `[2] ${r || ''}${w}card`).replace(/card(\*\*)?( of your choice| from your deck|$)/m, (all, b, z) => `cards${b || ''}${z}`); return Object.assign({}, o, { x2: true, text: t, fx: o.fx.map(e => (e[0] === 'upgrade' || e[0] === 'remove') && (e[1] || {}).n === 1 ? [e[0], Object.assign({}, e[1], { n: 2 })] : e) }); };
  const shape = (l, temper) => { if (temper === 'p4-thorough') return l.map(o => plainly(o) && T3.workOne(o) ? twice(o) : o); if (temper !== 'p4-curious') return l; const t = U4(temper);
    return l.concat([{ label: 'A card of yours, to look at', text: `1 Rare card of yours or better leaves your deck until you win a fight\n**Coin** [+${t.pays}]`, price: 0, once: true, p4: 'show', fx: [['law', 'p4lend', { n: 1, tier: t.tier, coin: t.pays, title: 'Choose 1 Rare card or better. It comes back after your next won fight' }]], gives: [{ k: 'law', id: 'p4lend', text: 'It comes back after your next won fight.', sym: 'coin', tag: `Coin ${t.pays}` }] }]); };
  { const deal1 = dealMenu; dealMenu = function (S, site, sid) { const l = deal1(S, site, sid); if (!new4(S)) return l; const p = siteKeepers(S, site).picks[sid], r = dice(mix32(mix32(S.map.run, site), hash(sid) + 4409)); let out = shape(l, p.temper);
      for (const [sort, o, some] of KD().HIRES4 || []) { const hit = r() * some < 1, who = o.fx[0][1]; if (!hit || sort !== p.sort || S.me.followers.includes(who) || out.some(hires)) continue; if (out.length >= MAX) { let i = out.length - 1; while (i >= 0 && (out[i].own || out[i].staple || out[i].p4 || plainOf(out[i]))) i--; if (i < 0) break; out = out.slice(0, i).concat(out.slice(i + 1)); } out.push(Object.assign({}, o)); break; }
      return out; };
    const road1 = roadMenu; roadMenu = function (S, p, o) { const l = shape(road1(S, p, o), p.temper); return X6.menu ? X6.menu(S, p, l, { wants, hires, plainOf, MAX }) /* EXPANSION 6a */ : l; }; }
  // somebody with you who wants to be paid, or to have a piece of yours: it stands on the menu where it can be done
  function wants(S, X, kp) { const l = X.offers; for (let i = l.length - 1; i >= 0; i--) if (l[i].p4 === 'wish') l.splice(i, 1); for (const f of S.me.followers) { const G = D.followers[f], w = G && G.wish; if (!w || ((S.me.co || {})[f] || {}).wish) continue; const one = { price: 0, once: true, p4: 'wish', gives: [{ k: 'law', id: 'p4wish', text: G.text.split('\n').pop(), sym: 'companion', tag: 'A wish' }] };
      if (w.pay && kp.sort === 'rest') l.push(Object.assign({ label: `What ${G.name.replace(/^The /, 'the ')} is owed`, text: 'His card is upgraded\nThe damage of each of your **attacks** [+1] while he is with you', pay: { k: 'p4coin', n: w.pay }, need: { coin: w.pay }, fx: [['coin', -w.pay], ['law', 'p4wish', f]] }, one));
      if (w.gear && (kp.sort === 'smith' || kp.sort === 'trader')) l.push(Object.assign({ label: `A piece of yours for ${G.name.replace(/^The /, 'the ')}`, text: 'His card is upgraded\n**Guard** at the start of every round [+3] while he is with you', pay: { k: 'p4rare' }, fx: [['law', 'p4give', f]] }, one)); } }

  // ---- strangers: more than one thing can be done with them, and some come again ----
  function mayMeet(S, d) { return (d.since || 0) <= markOf(S) && !d.back && !(d.slain && !(S.stats.slain > 0)) && !(d.also && (seen4(S).met || {})[d.id]); }
  function comesAgain(S, site) { const met = seen4(S).met; if (!met || !new4(S)) return null; const r = dice(mix32(mix32(S.map.run, site), S.map.day * 7 + 6)), l = SD().STRANGERS.filter(d => { const b = d.back, m = b && met[b.of]; return m && !met[d.id] && m.at !== site && S.map.day - m.d >= 4 && (b.opt == null || b.opt === m.opt); }); return l.length && r() < .4 ? l[Math.floor(r() * l.length)].id : null; }
  { const offer1 = townOffer, do1 = townDo, at = (i, f) => { const was = optNow; optNow = i; try { return f(); } finally { optNow = was; } };
    // what can be done with a stranger: one of these, and the others are closed then. opt: the one that was chosen
    api.townOffers = (S, what, X) => { X = X || (S && S.modal); if (!X || X.kind !== 'town' || !on(S)) return []; const t = townThing(S, X, what); if (!t) return []; const n = what === 'stranger' ? 1 + (t.def.also || []).length : 1; return Array.from({ length: n }, (_, i) => at(i, () => offer1(S, what, X))).map((o, i) => !o || !t.st.taken || n < 2 ? o : Object.assign(o, (t.st.opt || 0) === i ? {} : { taken: false, off: 'You chose otherwise.' })); };
    townDo = function (S, key) { const [what, n] = String(key).split(':'), i = +n || 0, X = S && S.modal, t = X && X.kind === 'town' && on(S) ? townThing(S, X, what) : null; if (!t || i > (t.def.also || []).length) return false; const st = t.st, id = st.id, site = X.site; if (!at(i, () => do1(S, what))) return false;
      if (what === 'stranger' && t.def.also) { st.opt = i; const q = p4(S); (q.met = q.met || {})[id] = { d: S.map.day, opt: i, at: site }; } return true; }; }
  // coming into a town: half a price still owed is paid, and a wish may come true (run.js). What was done stands on the sheet of the town in one line each (X.told4)
  { const dress1 = dressTown; dressTown = function (S, X) { dress1(S, X); const u = seen4(S).due, say = []; if (u && u.n && u.site !== X.site) { const paid = S.me.coin >= u.n; E.apply(S, paid ? [['coin', -u.n]] : [['burden', 'debt', 1]], []); say.push(paid ? `You pay the ${coins(u.n)} you still owed to ${u.by}.` : `You cannot pay the ${coins(u.n)} you still owe to ${u.by}. A Debt is added to your deck.`); p4(S).due = null; }
      if (api.wishTown) say.push(...api.wishTown(S, X)); if (say.length) X.told4 = say; }; }

  // ---- what the new offers do ----
  const swappable = S => Object.entries(S.me.gear).filter(([s, id]) => D.gear[id] && !D.gear[id].cursed && !D.gear[id].unique && (D.gear[id].tier || 0) <= 3 && api.SLOTS[D.gear[id].slot]).map(x => x[1]), leavers = S => S.me.followers.filter(f => !(D.followers[f] || {}).stays), asks = (S, title, text, options) => ahead(S, { kind: 'event', title, text, options });
  Object.assign(E.DEEDS, {
    p4lend(S, out, a) { E.push(S, { kind: 'deck', why: 'p4-lend', n: 1, tier: a.tier, up: a.up, lend: { n: a.n, up: a.up, coin: a.coin }, title: a.title, must: false }); },
    p4back(S, out, a) { const c = Object.assign({}, a.card); if (a.up && Fight.CARDS[c.id] && Fight.CARDS[c.id].up) c.up = true; S.me.deck.push(c); out.push({ k: 'card', id: c.id, up: !!c.up }); },
    p4turn(S, out, a) { if (S.me.deck.some(c => c.id === a.from)) E.apply(S, [['mend', a.from, 1], ['card', a.to]], out); },
    p4loot(S, out, key) { if (!new4(S)) return; const m = mood4(S, key); (m.f = m.f || {}).loot = today(S); },
    p4half(S, out) { E.apply(S, [['heal', Math.floor((S.me.max - S.me.body) / 2)]], out); },
    p4table(S, out, a) { E.apply(S, [['heal', a.base + a.each * S.me.followers.length]], out); },
    p4lords(S, out, a) { E.apply(S, [['max', Math.min(a.most, S.stats.bosses || 0)]], out); },
    p4wait(S, out, n) { if (S.map && E.pass) { E.pass(S, n, out); out.push({ say: `${n} days have passed.` }); } },
    p4mend(S, out, what) { const has = id => S.me.deck.some(c => c.id === id), id = what === 'fault' ? (has('guilt') ? 'guilt' : 'shame') : what; if (has(id)) E.apply(S, [['mend', id, 1]], out); },
    p4bet(S, out) { out.push({ say: 'She writes your name down, and the sum beside it.' }); },
    p4again(S, out, a) { E.push(S, { kind: 'deck', why: 'p4-again', n: 1, title: a.title, must: false }); }, p4first(S, out, a) { E.push(S, { kind: 'deck', why: 'p4-first', n: 1, title: a.title, must: false }); },
    p4page(S, out, a) { E.push(S, { kind: 'deck', why: 'p4-page', n: 1, coin: a.coin, title: a.title, must: false }); },
    p4swap(S, out) { asks(S, 'Yours for one of his', 'Choose 1 piece of your gear. You lose it, and may take 1 of 3 others for the same slot.', swappable(S).map(id => ({ label: D.gear[id].name, hint: `${api.RARITY[D.gear[id].tier || 0]}, for the ${api.SLOTS[D.gear[id].slot]} slot`, fx: [['law', 'p4swapped', id]] }))); },
    p4swapped(S, out, id) { const G = D.gear[id], t = G.tier || 0; if (!E.loseGear(S, id, out)) return; const l = api.drawGear(S, { n: 4, tier: [t, Math.min(3, t + 1)], slot: G.slot }).filter(x => x !== id).slice(0, 3); if (l.length) ahead(S, { kind: 'gear', title: 'Yours for one of his', ids: l }); },
    p4trade(S, out, a) { asks(S, 'One out of the book', `Choose 1 follower. They stay here, and you may take on 1 of ${a.n} others.`, leavers(S).map(f => ({ label: D.followers[f].name, fx: [['law', 'p4traded', { id: f, n: a.n }]] }))); },
    p4traded(S, out, a) { const pool = Object.values(D.followers).filter(G => (G.tier || 0) <= 1 && G.id !== a.id && !G.of && !G.ordeal && !G.stays && !G.loan && !(G.wish && !new4(S)) && !(G.wish && !S.map && !X6.menu /* EXPANSION 6a: here a wish can be granted too */) && !S.me.followers.includes(G.id) && !(api.workNo && api.workNo(S, G.id))), l = []; E.apply(S, [['unfollow', a.id]], out);
      while (l.length < a.n && pool.length) l.push(pool.splice(Math.floor(Fight.rand(S) * pool.length), 1)[0]); if (l.length) asks(S, 'One out of the book', 'Choose who goes with you.', l.map(G => ({ label: G.name, hint: G.text, fx: [['follower', G.id]] })).concat([{ label: 'Nobody', fx: [] }])); },
    p4geared(S, out, a) { const X = S.queue.find(m => m && m.kind === 'shop'), raw = X && X.offers[a.j]; if (!raw || !E.loseGear(S, a.id, out)) return; mood4(S, keyOf(X, seller(X, raw))).f = Object.assign(mood0(S, keyOf(X, seller(X, raw))).f || {}, { loot: today(S) }); E.apply(S, [['coin', -a.rest]].concat(fxOf(raw), raw.risk || [], [['law', 'kpaid', a.j]]), out); },
    p4wish(S, out, f) { if (api.wishDone) api.wishDone(S, f, out); },
    p4give(S, out, f) { const w = rareGear(S); if (w.length) asks(S, 'Something of yours', `Choose 1 piece of your gear for ${D.followers[f].name.replace(/^The /, 'the ')}. You do not get it back.`, w.map(id => ({ label: D.gear[id].name, hint: D.gear[id].text, fx: [['law', 'p4given', { id, f }]] }))); },
    p4given(S, out, a) { if (E.loseGear(S, a.id, out) && api.wishDone) api.wishDone(S, a.f, out); } });
  for (const k of ['p4lend', 'p4back', 'p4turn', 'p4half', 'p4table', 'p4lords', 'p4mend', 'p4again', 'p4first', 'p4page', 'p4swap', 'p4swapped', 'p4trade', 'p4traded', 'p4geared', 'p4loot', 'p4wish', 'p4give', 'p4given']) E.DEEDS[k].road = true;
  Object.assign(api, { memoryNow, NEW4 });
  // where somebody joined you: the people of that place ask after them later
  api.joined4 = (S, f) => { const s = S.map && new4(S) && world(S) ? world(S).sites[S.map.at] : null; if (!s) return; const q = p4(S), l = q.from || (q.from = {}); if (s.kind === 'town' || s.kind === 'service') l[f] = S.map.at; else delete l[f]; };
  // ==== EXPANSION 4D end ====
  api.strangerNamed = (S, id) => { const d = strangerDef(id); return d ? strangerName(S, d) : null; };   // THE LEDGER (added line): the name of a stranger met before (ledger.js)
  return { push, shopSheet, offersOf, buy, next, fits, pickCard, fightOver, sight,
    api: { keepHook: null, NEWS_DAYS, keeperAt, menuOf, staples, weekOf, newsOf, townOffer, townDo, townSet, plainOf, landState, roadDeal, roadKeeper, roadMenu, roadOffers, personOf },
    tempers: TK };   // EXPANSION 3K (added words): run.js takes the two functions of the next block from it
}

const api = { attach, MAX, NEWS_DAYS, HAS };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Keepers = api;
})(typeof self !== 'undefined' ? self : this);
