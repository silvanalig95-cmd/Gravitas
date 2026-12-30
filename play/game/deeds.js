// Gravitas: your hand in a trouble (step 2 of the living land). Deeds at the places the map has, loads to carry, ties that bind, and Renown.
// The design with its reasons is design/world/living/DEEDS.md; the words and every number are in data/deeds.js; the cards are in design/cards/hand.js.
//
// It lies over the run as troubles.js and keepers.js do: run.js hands over what these rules read (E), and takes back the functions they wrap, in the block THE HAND.
// Nothing here is needed by a run that touches none of it: what a run keeps is made when it is first needed (S.map.hand), so a run saved before still loads.
//
// What a run keeps, in S.map.hand:
//   ties   { banner: { t: the war, side: the realm whose Banner it is, day }, writ: { realm, day, until, won, t }, colours: { site, day } }
//   done   { [trouble:deed:site]: day }    a deed is done once for a trouble at a place
//   fame   [{ d: the day, s: the site, n: how much, w: what was seen, all: 1 once the criers carry it }]    Renown is the sum. A place has heard what had the time to come there
//   seen   { [site]: [day, grain, physic, arms] }    what that place paid for each good when you were there
//   sold   [[site, good, day]]              what you sold where: a town pays less for the next of the same
//   pass   { s: site, d: day }              the gate that is open to you, for this visit
//   wait   { deed, ... }                    a deed that waits on the end of its fight
//   told   { [trouble:site]: event }        tidings you sold there
//   joined, chall, shun                     how many followers your name has brought, the won fights at the last challenger, the villages that paid you to go
(function (root) { 'use strict';
const NODE = typeof module !== 'undefined' && module.exports, T = NODE ? require('./troubles.js') : root.Troubles;
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, signed = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n), cap = s => s ? s[0].toUpperCase() + s.slice(1) : s, clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const mark = n => `[${n > 0 ? '+' : '-'}${Math.abs(n)}]`, bad = n => `[${n > 0 ? '+' : '-'}${Math.abs(n)}!]`, listOr = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' or ' + l[l.length - 1];
const ATTR = { might: 'Might', finesse: 'Finesse', wits: 'Wits', will: 'Will', presence: 'Presence' }, GOODS = ['grain', 'physic', 'arms'];

function attach(E) {
  const { D, Fight, LIVING, api } = E, H = () => D.deeds || null, TU = T.TUNE;
  const on = S => !!(S && S.map && H() && LIVING && D.land && S.map.run != null), EMPTY = { ties: {}, done: {}, fame: [], seen: {}, sold: [], pass: null, wait: null, told: {}, joined: 0, chall: null, shun: {} };
  const kept = S => (S.map && S.map.hand) || EMPTY, keep = S => { const h = S.map.hand || (S.map.hand = {}); for (const k in EMPTY) if (h[k] === undefined) h[k] = JSON.parse(JSON.stringify(EMPTY[k])); return h; };
  const chron = S => LIVING.chron(S), day = S => S.map.day, defOf = id => H().DEEDS.find(d => d.id === id), note = (what, id, n) => { if (api.handHook) api.handHook(what, id, n); };
  const siteOf = (S, id) => chron(S).W.sites[id], landOf = (S, id) => { const W = chron(S).W; return W.lands[W.sites[id].land]; }, nameOf = (S, id) => T.placeName(chron(S).W, id);
  const realmHere = (S, id) => E.realmAt(E.worldOf(S), id), realmName = (S, r) => { const W = chron(S).W, x = W.realms.find(q => q && q.id === r); return x ? x.name : ''; }, short = (S, r) => T.short(chron(S).W, r);
  const distOf = (S, a, b) => a === b ? 0 : T.daysFrom(chron(S).g, a)[b];

  // ======================================================================================================== 1. what stands at a place today
  // { C, s, war, siege: { T, k, from, to }, fever: { T, k, stage: 'fever' | 'cordon', from, to }, hunger: { T, stage: 'failed' | 'hunger' | 'flight', from }, fair }
  function scene(S, id) { const C = chron(S), s = C.W.sites[id], d = day(S), out = { C, s, war: null, siege: null, fever: null, hunger: null, fair: null }; if (!s || T.lostAt(C, id, d)) return out; const shut = T.shutAt(C, id, d);
    for (const X of C.list) { if (X.born > d) break; if (d >= X.over) continue;
      if (X.kind === 'war' && (s.realm === X.plan.a || s.realm === X.plan.b)) { if (shut && shut.T === X) { out.siege = { T: X, k: X.plan.towns.indexOf(id), from: shut.from, to: shut.to }; out.war = X; } else if (!out.war) out.war = X; }
      if (X.kind === 'fever') { const k = X.plan.struck.findIndex(x => x[0] === id), ev = k < 0 ? null : X.ev.filter(e => e.k === k && e.day <= d).pop(); if (ev && (ev.what === 'fever' || ev.what === 'cordon')) { const end = X.ev.find(e => e.k === k && e.day > d); out.fever = { T: X, k, stage: ev.what, from: ev.day, to: end ? end.day : d }; } }
      if (X.kind === 'harvest' && X.plan.lands.includes(s.land)) { const e = X.ev[T.lastEvent(X, d)]; if (e && e.what !== 'over') out.hunger = { T: X, stage: e.what, from: e.day }; }
      if (X.kind === 'fair' && X.seat === id && X.fair.from <= d && d < X.fair.to) out.fair = X; }
    return out; }
  // the number a village has among the villages of a failed harvest (troubles.js, buildHarvest: the chance leaves<number>)
  function villageOf(C, X, id) { let v = 0; for (const l of X.plan.lands) for (const s of T.settlements(C.W, l)) if (C.W.sites[s].sub === 'village') { if (s === id) return v; v++; } return -1; }

  // ---- how a deed turns a trouble. The change is laid over what was turned before; what it does is told before and after with the same words ----
  const turnedOf = (S, X) => ((S.map.troubles || {}).turned || {})[X.id] || {};
  const lay = (was, ch) => { const now = Object.assign({}, was); for (const k of ['len', 'odds', 'end', 'add', 'min']) if (ch[k]) now[k] = Object.assign({}, was[k], ch[k]); for (const k of ['stop', 'over']) if (ch[k] != null) now[k] = ch[k]; return now; };
  const turn = (S, X, ch) => { if (ch) LIVING.turn(S, X.id, ch); };
  // days taken off a stage: never so many that it would have ended before tomorrow
  const cut = (S, X, key, n, from) => { const tw = turnedOf(S, X); return { add: { [key]: ((tw.add || {})[key] || 0) - n }, min: { [key]: from == null ? 1 : Math.max(1, day(S) - from + 1) } }; };
  const odds = (S, X, key, pct) => ({ odds: { [key]: (((turnedOf(S, X).odds) || {})[key] || 0) + pct / 100 } });
  // how long a stage still lasts, as the traveller is told it: never the day itself, because nobody knows it
  function lasts(S, key, base, from, tw) { const r = T.spanOf(tw, key, base), gone = from == null ? 0 : day(S) - from, a = Math.max(1, r[0] - gone), b = Math.max(a, r[1] - gone); return a === b ? plural(a, 'day') : `${a} to ${b} days`; }
  const chanceOf = (tw, key, p) => tw.end && tw.end[key] != null ? (tw.end[key] ? 1 : 0) : T.oddsOf(tw, key, p);
  const m = (what, was, now, good) => ({ what, was, now, good });
  // the town a war goes for next, or stands before now: { k, town }. null where it only goes for cities, which never fall
  function aimOf(S, X) { const d = day(S), e = X.ev.filter(e => e.day <= d).pop(), k = e && e.k != null ? e.k : 0; return { k, town: X.plan.towns[k], city: siteOf(S, X.plan.towns[k]).sub === 'city' }; }
  const fallMove = (S, X, k, ch, good) => { const tw = turnedOf(S, X), key = 'falls' + k; return m(`${nameOf(S, X.plan.towns[k])} falls`, T.inN(chanceOf(tw, key, TU.falls[k] || 0)), T.inN(chanceOf(lay(tw, ch), key, TU.falls[k] || 0)), good); };
  const daysMove = (S, what, key, base, from, X, ch, good) => m(what, lasts(S, key, base, from, turnedOf(S, X)), lasts(S, key, base, from, lay(turnedOf(S, X), ch)), good);

  // ======================================================================================================== 2. gates: what you are, with one lender at most
  // { text, ok, rows: [{ attr, need, you, lent, by }] }. One of the attributes named is enough. `lent` is the 1 point of the best lender you have with you
  function lender(S, attr) { const L = H().LENDERS[attr] || [], me = S.me, worn = Object.values(me.gear || {}); for (const id of L) { if ((me.followers || []).includes(id)) return D.followers[id]; if (worn.includes(id)) return D.gear[id]; } return null; }
  function gateOf(S, gate) { if (!gate) return null; const rows = Object.keys(gate).map(attr => { const need = gate[attr], you = (S.me.attr || {})[attr] || 0, by = you < need ? lender(S, attr) : null; return { attr, name: ATTR[attr], need, you, lent: by ? 1 : 0, by: by ? by.name : null, ok: you + (by ? 1 : 0) >= need, who: (H().LENDERS[attr] || []).map(id => (D.followers[id] || D.gear[id] || {}).name).filter(Boolean) }; });
    return { rows, ok: rows.some(r => r.ok), need: listOr(rows.map(r => `${r.name} ${r.need}`)), text: rows.map(r => `${r.name} ${r.need}: you ${r.you}${r.lent ? `, ${/^The /.test(r.by) ? r.by.replace(/^The /, 'the ') : 'the ' + r.by} 1` : ''}`).join(' · ') }; }

  // ======================================================================================================== 3. Renown: what others saw, at a rider's pace
  const RN = () => H().RENOWN, sum = l => clamp(l.reduce((a, x) => a + x.n, 0), RN().min, RN().max);
  const renown = S => on(S) ? sum(kept(S).fame) : 0;
  const knows = (S, x, site) => x.all || x.d + distOf(S, site, x.s) / TU.pace <= day(S);
  function heard(S, site) { if (!on(S)) return 0; const id = site == null ? S.map.at : site; return id == null ? 0 : sum(kept(S).fame.filter(x => knows(S, x, id))); }
  // when a place will have heard all that is told of you: days from now, 0 if it has
  const hearsIn = (S, site) => Math.max(0, ...kept(S).fame.map(x => knows(S, x, site) ? 0 : Math.ceil(x.d + distOf(S, site, x.s) / TU.pace - day(S))));
  function fame(S, n, what, out) { if (!n || !on(S)) return; const h = keep(S), was = renown(S); h.fame.push({ d: day(S), s: S.map.at, n, w: what }); if (h.fame.length > 40) h.fame.splice(0, h.fame.length - 40); const now = renown(S); S.stats.renownMost = Math.max(S.stats.renownMost || 0, now); S.stats.renownLeast = Math.min(S.stats.renownLeast || 0, now);
    if (out) out.push({ k: 'law', id: 'renown', n: now - was, bad: n < 0 || undefined, text: `Your Renown ${n > 0 ? 'rises' : 'falls'} by ${Math.abs(now - was)}. It is now ${signed(now) || 0}. Word of it travels ${TU.pace} days of road in a day.` }); note('renown', now); }
  // what your name does at a place that has heard so much, in lines: for the strip, a town's sheet, and the checks
  function nameDoes(S, n) { const R = RN(), l = [], b = Math.min(R.breaks.most, Math.floor(Math.max(0, n) / R.breaks.per)); if (n >= R.hire.at) l.push(`Taking on a follower costs ${-R.hire.pct}% less.`); if (b) l.push(`The breaking point of enemies is ${b} Health higher.`); if (n >= defOf('council').heard) l.push('Councils hear you, and realms trust you with a Writ.'); if (n >= defOf('challenge').heard) l.push('Challengers come to try you.');
    if (n <= R.ill.at) l.push(`Taking on a follower costs ${R.ill.pct}% more.`, 'Enemies do not break.'); if (n <= defOf('shun').heard) l.push('A village pays you to leave.'); return l; }
  // the next thing a better name would do at a place that has heard so much: one line, or null
  function nameNext(n) { const R = RN(), J = defOf('joins').at, at = {}, put = (k, t) => { (at[k] = at[k] || []).push(t); }; put(R.hire.at, 'followers cost less'); for (let i = 1; i <= R.breaks.most; i++) put(i * R.breaks.per, 'enemies break sooner'); J.forEach(k => put(k, 'someone asks to join you')); put(defOf('council').heard, 'councils hear you'); put(defOf('challenge').heard, 'challengers come');
    const k = Object.keys(at).map(Number).sort((a, b) => a - b).find(k => k > n); return k == null ? null : `At ${k}: ${at[k].length < 2 ? at[k][0] : at[k].slice(0, -1).join(', ') + ', and ' + at[k][at[k].length - 1]}.`; }
  // for the strip: the number, what is told, and the rule. `here` is what the place you stand in has heard
  function renownView(S) { if (!on(S)) return null; const h = kept(S), n = renown(S), here = heard(S), R = RN(), J = defOf('joins').at;
    return { n, here, last: h.fame.slice(-4).reverse().map(x => ({ n: x.n, text: x.w, where: nameOf(S, x.s), day: x.d })), does: nameDoes(S, here), next: nameNext(here), wait: hearsIn(S, S.map.at),
      rule: [`Renown is what is told of you. An errand you kept raises it by ${R.promise}, a lord you beat by ${R.lord}, and a deed by what it says. Foul deeds lower it.`, `Word of a deed travels ${TU.pace} days of road in a day. A place that has not heard of it treats you as nobody.`],
      steps: [`${R.hire.at} or more: taking on a follower costs ${-R.hire.pct}% less.`, `Every ${R.breaks.per}: the breaking point of enemies is 1 Health higher, up to ${R.breaks.most}.`, `${J.join(' and ')}: someone asks to join you.`, `${defOf('council').heard} or more: councils hear you, and realms trust you with a Writ.`, `${defOf('challenge').heard} or more: challengers come.`, `${signed(R.ill.at)} or less: followers cost ${R.ill.pct}% more, and enemies do not break.`, `${signed(defOf('shun').heard)} or less: villages pay you to leave.`] }; }

  // ======================================================================================================== 4. loads
  const loadOf = c => { const K = Fight.CARDS[c.id]; return K && K.load || null; }, isTie = c => { const K = Fight.CARDS[c.id]; return K && K.tie || null; };
  const loads = S => S.me.deck.filter(loadOf), countOf = (S, g) => S.me.deck.filter(c => loadOf(c) === g).length;
  function limitOf(S) { const c = H().CARRY, me = S.me, rows = [['', c.base]], pack = me.gear && me.gear.pack, beast = c.beasts.find(b => (me.followers || []).includes(b)); if (pack) rows.push([(D.gear[pack] || {}).name || 'a Pack', c.pack]); if (((me.attr || {}).might || 0) >= c.might) rows.push([`Might ${c.might}`, c.strong]); if (beast) rows.push([D.followers[beast].name, c.beast]);
    return { n: rows.reduce((a, r) => a + r[1], 0), rows, rule: `You can carry ${c.base} load. You can carry 1 more with a piece of gear in the Pack slot, 1 more with Might ${c.might} or more, and 1 more with ${beast ? D.followers[beast].name.replace(/^The /, 'the ') : (D.followers[c.beasts[0]] || { name: 'a pack animal' }).name.replace(/^The /, 'the ')}.` }; }
  // why no further load can be taken, or null
  const loadLack = S => loads(S).length >= limitOf(S).n ? `You can carry ${plural(limitOf(S).n, 'load')}.` : null;
  // the price of a good at a place on a day: what it costs there, and what the place pays. It can be asked for a day that has passed: that is what tidings tell
  function parts(S, site, g, d) { const C = chron(S), s = C.W.sites[site], land = C.W.lands[s.land], L = H().LOADS[g], M = H().MARKET, out = []; if (d == null) d = day(S);
    if (land && L.cheap.includes(land.kind)) out.push([-M.land, 'the kind of this land']); else if (land && L.dear.includes(land.kind)) out.push([M.land, 'the kind of this land']);
    const n = Math.floor(T.rng(T.mix(T.mix(C.seed, 7000 + site * 3 + GOODS.indexOf(g)), Math.floor(d / 7)))() * (2 * M.noise + 1)) - M.noise; if (n) out.push([n, 'the week']);
    for (const X of C.list) { if (X.born > d) break; if (d >= X.over) continue; let p = 0;
      if (g === 'grain' && X.kind === 'harvest' && X.plan.lands.includes(s.land)) { const e = X.ev[T.lastEvent(X, d)]; p = e.what === 'failed' ? M.dearth : e.what === 'hunger' ? M.hunger : M.flight; }
      if (g === 'physic' && X.kind === 'fever') { const k = X.plan.struck.findIndex(x => x[0] === site), e = k < 0 ? null : X.ev.filter(e => e.k === k && e.day <= d).pop(); if (e && e.what === 'fever') p = M.fever; else if (e && e.what === 'cordon') p = M.cordon; }
      if (g === 'arms' && X.kind === 'war') { if (T.inAt(T.index(C).hot, s.land, d).some(h => h[2] === X)) p = M.front; else if (s.realm === X.plan.a || s.realm === X.plan.b) p = M.war; }
      if (X.kind === 'fair' && X.seat === site && X.fair.from <= d) p = M.fair;
      if (p) out.push([p, T.titleOf(C, X), X]); }
    return out; }
  const worth = (S, site, g, d) => Math.max(3, Math.round(H().LOADS[g].price * (100 + Math.max(H().MARKET.least, parts(S, site, g, d).reduce((a, x) => a + x[0], 0))) / 100));
  const glut = (S, site, g) => kept(S).sold.filter(x => x[0] === site && x[1] === g && day(S) - x[2] < H().MARKET.glutDays).length;
  const paysFor = (S, site, g, d) => Math.max(1, Math.floor(worth(S, site, g, d) * H().MARKET.sell * (d == null ? Math.max(20, 100 - glut(S, site, g) * H().MARKET.glut) : 100) / 10000));
  // what a place has for sale: by its size, dealt for the run. What a trouble has made scarce there is not for sale
  function stockOf(S, site) { const C = chron(S), s = C.W.sites[site], r = T.rng(T.mix(C.seed, 7900 + site)), l = GOODS.slice(), sc = scene(S, site); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
    return l.slice(0, H().MARKET.stock[s.sub] || 1).filter(g => !(g === 'grain' && sc.hunger) && !(g === 'physic' && sc.fever) && !(g === 'arms' && sc.war && T.inAt(T.index(C).hot, s.land, day(S)).some(h => h[2] === sc.war))); }
  // what is known of the price elsewhere: from the towns you were in, as it was then, and from what was told of a trouble, as it was on the day of the tiding. The best first
  function pricesKnown(S, g, from) { const C = chron(S), h = kept(S), at = from == null ? S.map.at : from, i = GOODS.indexOf(g), best = new Map(), put = (site, d, n, how) => { if (site === at || !C.W.sites[site] || C.W.sites[site].kind !== 'town' || T.lostAt(C, site, d)) return; const x = best.get(site); if (!x || x.day < d) best.set(site, { site, day: d, n, how }); };
    for (const s in h.seen) put(+s, h.seen[s][0], h.seen[s][1 + i], 'seen');
    const K = S.map.heard || {}; for (const id in K) { const [grade, n] = K[id], X = C.byId.get(+id); if (grade < 2 || !X || !X.ev[n] || day(S) - X.ev[n].day > TU.stale) continue; const e = X.ev[n]; if ({ grain: 'harvest', physic: 'fever', arms: 'war' }[g] === X.kind) put(e.p, e.day, paysFor(S, e.p, g, e.day), 'told'); }
    return best; }
  const farPrices = (S, g, from) => { const at = from == null ? S.map.at : from; return [...pricesKnown(S, g, from).values()].sort((a, b) => b.n - a.n).slice(0, 2).map(x => ({ site: x.site, name: nameOf(S, x.site), n: x.n, ago: day(S) - x.day, how: x.how, dist: Math.round(distOf(S, at, x.site)), dir: T.dirOf(chron(S).W, at, x.site) })); };
  // for the map: what a place paid for the goods you carry, when you last saw or heard it
  const priceAt = (S, site) => !on(S) ? [] : GOODS.filter(g => countOf(S, g)).map(g => { const x = pricesKnown(S, g).get(site); return x && { good: g, name: H().LOADS[g].name, icon: H().LOADS[g].icon, n: x.n, ago: day(S) - x.day }; }).filter(Boolean);
  const gouges = (S, site, g) => { if (g !== 'grain') return null; const sc = scene(S, site), X = sc.hunger; return X && X.stage !== 'failed' && !kept(S).done[`${X.T.id}:gouge`] ? X.T : null; };
  // the market of the place you stand in: a row for each good. { good, name, icon, buy (null: not for sale), sell, held, offBuy, offSell, why, far, gouge }
  function market(S, site) { if (!on(S)) return null; const id = site == null ? S.map.at : site, stock = stockOf(S, id), lim = limitOf(S), full = loadLack(S);
    return { site: id, held: loads(S).length, limit: lim.n, rule: lim.rule, rows: GOODS.map(g => { const L = H().LOADS[g], buy = stock.includes(g) ? worth(S, id, g) : null, n = countOf(S, g), G = gouges(S, id, g);
      return { good: g, name: L.name, icon: L.icon, card: L.card, fight: L.fight, buy, sell: paysFor(S, id, g), held: n, offBuy: buy == null ? 'Not for sale here.' : full || (S.me.coin < buy ? `Costs ${buy} coin.` : null), offSell: n ? null : 'You carry none.', why: parts(S, id, g).map(x => `${cap(x[1])}: ${signed(x[0])}%`).concat(glut(S, id, g) ? [`You sold it here a short while ago: −${glut(S, id, g) * H().MARKET.glut}%`] : []), far: farPrices(S, g, id), gouge: G ? `Sold to the hungry at this price, it costs you 1 Favour here.` : null }; }) }; }
  const seePrices = (S, id) => { const s = siteOf(S, id); if (s && s.kind === 'town') keep(S).seen[id] = [day(S)].concat(GOODS.map(g => paysFor(S, id, g))); };
  function drop(S, test) { const i = S.me.deck.findIndex(test); return i < 0 ? null : S.me.deck.splice(i, 1)[0]; }
  // one load bought or sold on the market sheet. A plain load is sold before an upgraded one
  function trade(S, good, sell) { const X = S.modal; if (!on(S) || !X || X.kind !== 'market') return false; const M = market(S, X.site), r = M.rows.find(r => r.good === good), out = []; if (!r || (sell ? r.offSell : r.offBuy)) return false; const h = keep(S);
    if (sell) { const G = gouges(S, X.site, good), i = S.me.deck.findIndex(c => loadOf(c) === good && !c.up), c = i >= 0 ? S.me.deck.splice(i, 1)[0] : drop(S, c => loadOf(c) === good); E.apply(S, [['coin', r.sell]], out); h.sold = h.sold.filter(x => day(S) - x[2] < H().MARKET.glutDays).concat([[X.site, good, day(S)]]); S.stats.loadsSold = (S.stats.loadsSold || 0) + 1; S.stats.loadCoin = (S.stats.loadCoin || 0) + r.sell; note('sell', good, r.sell - (c && c.paid || 0));
      if (G) { h.done[`${G.id}:gouge`] = day(S); const R = realmHere(S, X.site); if (R) E.moveFavour(S, R.id, -1, out); } }
    else { S.me.coin -= r.buy; S.me.deck.push({ id: r.card, paid: r.buy }); out.push({ k: 'card', id: r.card }); S.stats.loadsBought = (S.stats.loadsBought || 0) + 1; S.stats.loadCoin = (S.stats.loadCoin || 0) - r.buy; note('buy', good, r.buy); }
    seePrices(S, X.site); S.note = out; S.last = { sheet: 'market', site: X.site, good, sell: !!sell }; return true; }
  // the market is a sheet of its own behind its rectangle, as every service is
  function openMarket(S) { const X = S.modal; if (!on(S) || !X || X.kind !== 'town') return false; S.note = null; S.modal = { kind: 'market', site: X.site, title: `The market of ${X.title}`, town: X }; seePrices(S, X.site); return true; }

  // ======================================================================================================== 5. ties
  const tieCard = (S, id) => S.me.deck.find(c => isTie(c) === id) || null, warOf = (S, id) => chron(S).byId.get(id) || null;
  const inWar = (S, X) => !!X && S.map.at != null && T.hotAt(chron(S), siteOf(S, S.map.at).land, day(S)).includes(X), inRealm = (S, r) => { const R = S.map.at != null && realmHere(S, S.map.at); return !!R && R.id === r; };
  function bind(S, id, data, out) { const def = H().TIES[id]; keep(S).ties[id] = data; if (!tieCard(S, id)) S.me.deck.push({ id: def.card }); if (out) out.push({ k: 'card', id: def.card }); S.stats.ties = (S.stats.ties || 0) + 1; note('tie', id); }
  // a tie ends: paid off or handed back, it is gone; broken, it becomes the Burden it names
  function unbind(S, id, broken, out) { const def = H().TIES[id]; delete keep(S).ties[id]; drop(S, c => isTie(c) === id); if (broken && def.broken) { S.me.deck.push({ id: def.broken }); if (out) out.push({ k: 'turned', id: def.broken, was: def.card, text: `${def.name} in your deck has become a ${Fight.CARDS[def.broken].name}.` }); note('broken', id); } else if (out) out.push({ say: `${def.name} leaves your deck.` }); }
  // what a tie holds you to, in a sentence with its numbers: for its card, the panel of the character and the checks
  function tiesOf(S) { if (!on(S)) return []; const h = kept(S); return Object.keys(H().TIES).filter(id => h.ties[id]).map(id => { const t = h.ties[id], def = H().TIES[id], fill = { pay: def.pay, wins: `[${def.wins - (t.won || 0)}] ${t.won ? 'more ' : ''}fight${def.wins - (t.won || 0) === 1 ? '' : 's'}`, coin: def.coin, realm: t.realm != null ? realmName(S, t.realm) : '', until: t.until };
    const war = id === 'banner' ? warOf(S, t.t) : null; return { id, card: def.card, name: def.name, of: id === 'banner' ? `Of ${short(S, t.side)}, in the war of ${T.titleOf(chron(S), war).replace(/^The /, 'the ')}` : id === 'writ' ? `Of ${realmName(S, t.realm)}` : `From the lists of ${nameOf(S, t.site)}`, holds: def.holds.replace(/\{(\w+)\}/g, (_, k) => fill[k]), live: id === 'banner' ? inWar(S, war) : id === 'writ' ? inRealm(S, t.realm) : true }; }); }
  // days have passed, or a deck has changed: a war that is over pays its men off, a Writ past its day is worth nothing, and a tie whose card is gone is gone
  function look(S) { if (!on(S) || !S.map.hand) return; const h = S.map.hand, say = (title, text, out) => E.push(S, { kind: 'result', title, text, out, hand: true });
    for (const id of Object.keys(h.ties || {})) if (!tieCard(S, id)) delete h.ties[id]; const b = h.ties.banner, w = h.ties.writ;
    if (b) { const X = warOf(S, b.t); if (!X || day(S) >= X.over) { const out = []; unbind(S, 'banner', false, out); say('The war is over', X ? `${T.titleOf(chron(S), X)}: the hosts go home. The paymaster closes his book, and your Banner is worth the cloth.` : 'The hosts go home.', out); } }
    if (w && day(S) > w.until) { const out = []; unbind(S, 'writ', false, out); say('The Writ has run out', `The day written on it has passed. ${cap(realmName(S, w.realm))} pays nothing for it.`, out); } }

  // ======================================================================================================== 6. deeds: what can be done here
  // An offer: { id, key, T, kind, icon, label, name, line, text (what it does, one line each), moves [{ what, was, now, good }], price, cost ({ k, text }: what is asked that is not coin), gate, foe, lvl, foul, off, change }
  const lineFav = (S, R, n) => { if (!R) return null; const l = n > 0 ? E.favourKept(S, R).slice(1).filter(x => x.n) : []; return `**Favour** with ${R.name}\u00a0${mark(n)}` + (l.length ? `\n**Favour** with ${l.length === 1 ? l[0].name : `its ${l.length} rivals`}\u00a0${mark(-1)}` : ''); },
    lineRen = n => `**Renown** ${mark(n)}`, foeName = id => (Fight.FOES[id] || {}).name || id;
  const foeFor = (S, def, salt) => { const l = [].concat(def.foe || []); return l[T.mix(S.map.run, 5100 + (salt || 0) * 13 + S.map.at) % l.length]; };
  const lvlHere = S => E.levelNow(S);
  // a sergeant signs men on in some of the towns at war only: which ones is fixed for each war of a run
  const signsHere = (S, X, site) => T.mix(T.mix(chron(S).seed, 7100 + X.id), site) / 4294967296 < defOf('coin').share;
  const MAKE = {
    coin(S, o, c) { const X = c.war, h = kept(S), b = h.ties.banner, R = realmHere(S, S.map.at), aim = aimOf(S, X), mine = c.s.realm === X.plan.b; if (b || !signsHere(S, X, S.map.at)) return null; const P = H().TIES.banner.pay;
      side(S, o, X, aim, mine);
      o.text = [`You take on the tie **The Banner**`, `**Coin** [+${P}] for each fight you win in the lands of this war`, 'Enemies there do not break', lineFav(S, R, o.def.favour)]; return o; },
    turn(S, o, c) { const X = c.war, b = kept(S).ties.banner, aim = aimOf(S, X), mine = c.s.realm === X.plan.b; if (!b || b.t !== X.id || b.side === c.s.realm) return null; side(S, o, X, aim, mine);
      o.text = [`**Coin** [+${o.def.coin}]`, 'Your Banner becomes the Burden **Turncoat**', 'You take on the Banner of this side', lineRen(o.def.renown)]; return o; },
    back(S, o, c) { const b = kept(S).ties.banner, R = realmHere(S, S.map.at); if (!b || b.t !== c.war.id || b.side !== c.s.realm || b.day === day(S)) return null; o.T = c.war; o.text = ['**The Banner** leaves your deck', lineFav(S, R, o.def.favour)]; return o; },
    council(S, o, c) { if (c.s.sub === 'village') return null; const X = c.war, G = gateOf(S, o.def.gate), said = heard(S) >= o.def.heard; o.T = X; o.gate = Object.assign(G, { ok: G.ok || said, or: `or Renown ${o.def.heard} here: ${signed(heard(S)) || 0}`, need: `${G.need}, or Renown ${o.def.heard} here` }); o.change = { over: day(S) + o.def.days }; o.days = o.def.days;
      o.moves = [m('The war', 'goes on', `ends in ${plural(o.def.days, 'day')}`, true)]; o.text = [`You stay for [${o.def.days}] days`, `**Favour** with both realms\u00a0${mark(o.def.favour)}`, lineRen(o.def.renown)]; if (kept(S).ties.banner && kept(S).ties.banner.t === X.id) o.text.push('Your Banner is paid off with the war'); return o; },
    word(S, o, c) { const g = c.siege, X = g.T, R = realmHere(S, S.map.at), city = c.s.sub === 'city'; o.T = X; o.gate = Object.assign(gateOf(S, o.def.gate), { soft: true }); const ch = lay(city ? {} : odds(S, X, 'falls' + g.k, o.def.fall), cut(S, X, 'siege' + g.k, o.def.cut, g.from)); o.change = ch;
      o.moves = [city ? null : fallMove(S, X, g.k, ch, true), daysMove(S, 'The siege lasts', 'siege' + g.k, TU.siege, g.from, X, ch, true)].filter(Boolean); o.foe = o.gate.ok ? null : foeFor(S, o.def, 1); o.lvl = lvlHere(S);
      o.text = [o.gate.ok ? 'You go through unseen' : `You are seen, and fight ${foeName(o.foe)}`, 'You may take 1 of 3 cards', lineFav(S, R, o.def.favour), lineRen(o.def.renown)]; return o; },
    hold(S, o, c) { const g = c.siege, X = g.T, R = realmHere(S, S.map.at), left = lasts(S, 'siege' + g.k, TU.siege, g.from, turnedOf(S, X)); o.T = X; o.gate = Object.assign(gateOf(S, o.def.gate), { soft: true }); o.foe = o.def.foe[0]; o.lvl = lvlHere(S); o.wait = Math.max(0, g.to - 1 - day(S)); o.change = { end: { ['falls' + g.k]: false } };
      o.moves = [c.s.sub === 'city' ? null : fallMove(S, X, g.k, o.change, true), m('The war', 'goes on', 'ends', true)].filter(Boolean); o.terms = Object.assign({ noYield: true, leaveAfter: o.def.rounds, roundGuard: 3 }, o.gate.ok ? { idle: 1 } : null);
      o.text = [`You wait inside until the last assault, ${left}. Each day heals [${o.def.heal}] Health`, `Then you fight ${foeName(o.foe)}: win, or stand [${o.def.rounds}] rounds. You cannot yield`, o.gate.ok ? 'You choose the ground: the enemy plays no card in round 1' : null, 'You may take 1 of 3 pieces of gear', lineFav(S, R, o.def.favour), lineRen(o.def.renown)].filter(Boolean); if (kept(S).ties.banner && kept(S).ties.banner.side === X.plan.a && kept(S).ties.banner.t === X.id) o.off = 'You carry the Banner of the besiegers.'; return o; },
    open(S, o, c) { if (c.s.sub === 'city') return null; const g = c.siege, X = g.T, R = realmHere(S, S.map.at), G = gateOf(S, o.def.gate); o.T = X; o.gate = G.ok ? G : Object.assign(G, { soft: true }); if (G.ok) o.price = 0; o.change = { end: { ['falls' + g.k]: true, ['sacked' + g.k]: true }, len: { ['siege' + g.k]: day(S) - g.from } };
      o.moves = [m(nameOf(S, S.map.at), 'holds out', 'falls today, and lies in ruins', false)]; o.free = `No cost with Finesse ${o.def.gate.finesse}`; o.text = [`**Coin** [+${o.def.coin}]`, 'You may take 1 of 3 pieces of gear', '**Guilt** in your deck [+1!]', lineFav(S, R, o.def.favour), lineRen(o.def.renown)]; if (kept(S).ties.banner && kept(S).ties.banner.side === X.plan.b && kept(S).ties.banner.t === X.id) o.text.push('Your Banner becomes the Burden **Turncoat**'); return o; },
    host(S, o, c) { return head(S, o, c.siege.T, 'The war', 'goes on', 'ends today'); },
    pass(S, o, c) { const f = c.fever; if (!f || f.stage !== 'cordon') return null; o.T = f.T; const G = gateOf(S, o.def.gate); o.gate = Object.assign(G, { soft: true }); if (G.ok) o.price = 0; o.free = `No cost with Will ${o.def.gate.will}`; o.text = ['The town is open to you for this visit', 'A load of **Physic** sells here for [' + paysFor(S, S.map.at, 'physic') + '] coin']; return o; },
    physic(S, o, c) { const f = c.fever; if (!f) return null; const X = f.T, R = realmHere(S, S.map.at), herb = (S.me.followers || []).includes('herb-wife'), small = c.s.sub === 'village'; o.T = X; const ch = cut(S, X, 'cordon' + f.k, o.def.cut, f.stage === 'cordon' ? f.from : null); if (small) ch.end = { ['empties' + f.k]: false }; o.change = ch;
      o.moves = [daysMove(S, f.stage === 'cordon' ? 'The gate stays shut for' : 'The gate will be shut for', 'cordon' + f.k, TU.cordon, f.stage === 'cordon' ? f.from : null, X, ch, true)]; if (small) o.moves.push(m('The village is left empty', T.inN(chanceOf(turnedOf(S, X), 'empties' + f.k, TU.empties)), 'never', true));
      needs(S, o, 'physic', herb); o.text = ['You may take 1 of 3 cards', lineFav(S, R, o.def.favour), lineRen(o.def.renown)]; if (herb) o.text.unshift('The Herb-Wife makes do: you keep the load'); return o; },
    cart(S, o, c) { const f = c.fever; if (!f || turnedOf(S, f.T).stop != null) return null;   // it was stopped once: there is no second cart in the same fever
      o.T = f.T; o.foe = o.def.foe[0]; o.lvl = lvlHere(S) + o.def.up; o.change = { stop: day(S) }; o.moves = [m('The fever', 'goes from town to town', 'strikes no further town', true)]; o.text = [`You fight ${foeName(o.foe)}, [${o.def.up}] level${o.def.up === 1 ? '' : 's'} stronger`, 'The fight pays its **coin** and its cards', lineRen(o.def.renown)]; return o; },
    pale(S, o, c) { const f = c.fever; if (!f || f.stage !== 'cordon' || (f.k < 1 && day(S) < 18)) return null; return head(S, o, f.T, 'The fever', 'runs its course', 'ends in every town today'); },
    share(S, o, c) { const g = c.hunger; if (!g) return null; const X = g.T, R = realmHere(S, S.map.at), v = villageOf(c.C, X, S.map.at), key = g.stage === 'flight' ? 'flight' : 'hunger', base = TU[key]; o.T = X; const ch = cut(S, X, key, o.def.cut, g.stage === 'failed' ? null : g.from); o.moves = [daysMove(S, key === 'flight' ? 'The hungry are on the roads for' : g.stage === 'failed' ? 'The hunger will last' : 'The hunger lasts', key, base, g.stage === 'failed' ? null : g.from, X, ch, true)];
      if (v >= 0 && g.stage !== 'flight') { o.moves.push(m('This village is left empty', T.inN(chanceOf(turnedOf(S, X), 'leaves' + v, T.oddsOf(turnedOf(S, X), 'leaves', TU.leaves))), 'never', true)); ch.end = { ['leaves' + v]: false }; } o.change = ch;
      needs(S, o, 'grain'); o.text = [`**Coin** [+${o.def.coin}]`, lineFav(S, R, o.def.favour), lineRen(o.def.renown)]; if (o.shut) o.text.unshift('The doors open to you for this visit'); return o; },
    barn(S, o, c) { const g = c.hunger; if (!g || c.s.sub === 'village' || g.stage === 'flight' || !(T.oddsOf(turnedOf(S, g.T), 'leaves', TU.leaves) > 0)) return null; const X = g.T, R = realmHere(S, S.map.at); o.T = X; o.gate = gateOf(S, o.def.gate); o.change = odds(S, X, 'leaves', -100); o.moves = [m('Each village is left empty', T.inN(T.oddsOf(turnedOf(S, X), 'leaves', TU.leaves)), 'never', true)];
      o.text = [lineRen(o.def.renown)]; if (childCan(S)) o.text.push('The Hungry Child joins you as a **follower**'); o.text.push(lineFav(S, R, o.def.favour)); return o; },
    guard(S, o, c) { const g = c.hunger; if (!g || c.s.sub === 'village' || g.stage === 'flight' || !(T.oddsOf(turnedOf(S, g.T), 'leaves', TU.leaves) > 0)) return null;   // once a barn stands open there is none to stand before
      const X = g.T, R = realmHere(S, S.map.at); o.T = X; o.foe = foeFor(S, o.def, 2); o.lvl = lvlHere(S); o.change = odds(S, X, 'leaves', o.def.leaves); o.moves = [m('Each village is left empty', T.inN(T.oddsOf(turnedOf(S, X), 'leaves', TU.leaves)), T.inN(T.oddsOf(lay(turnedOf(S, X), o.change), 'leaves', TU.leaves)), false)];
      o.text = [`You fight ${foeName(o.foe)}`, `**Coin** [+${o.def.coin}] beside what the fight pays`, lineFav(S, R, o.def.favour), lineRen(o.def.renown)]; return o; },
    famine(S, o, c) { const g = c.hunger; if (!g || g.stage !== 'flight') return null; return head(S, o, g.T, 'The hunger', 'runs its course', 'ends today'); },
    lists(S, o, c) { const P = H().TIES.colours; o.T = c.fair; o.gate = gateOf(S, o.def.gate); o.foe = foeFor(S, o.def, 3); o.lvl = lvlHere(S); o.text = [`You fight ${foeName(o.foe)}`, 'You may take 1 of 3 pieces of gear', kept(S).ties.colours ? null : `A patron offers you the tie **The Colours**, or [${o.def.patron}] coin`, lineRen(o.def.renown)].filter(Boolean); return o; },
    purse(S, o, c) { const X = c.fair; o.T = X; o.gate = gateOf(S, o.def.gate); o.change = cut(S, X, 'lasts', o.def.cut, X.fair.from); o.moves = [daysMove(S, 'The fair lasts', 'lasts', TU.lasts, X.fair.from, X, o.change, false)]; o.text = [`**Coin** [+${o.def.coin}]`, lineRen(o.def.renown)]; return o; },
    criers(S, o, c) { const n = renown(S), far = kept(S).fame.filter(x => !x.all).length; if (n <= 0) return null; o.T = c.fair; o.text = [`Every town has heard of you from today: **Renown** ${signed(n)}`]; if (!far) o.off = 'It is cried already.'; return o; },
    writ(S, o, c) { const R = realmHere(S, S.map.at), W = H().TIES.writ; if (!R || c.s.sub === 'village' || kept(S).ties.writ) return null; const X = c.war || (c.hunger && c.hunger.T) || (c.fever && c.fever.T); if (!X) return null; const f = E.favourNow(S, R.id), h = heard(S); if (f < o.def.favourAt - 1 && h < o.def.heard - 1) return null; o.T = X;
      o.gate = { rows: [], ok: f >= o.def.favourAt || h >= o.def.heard, need: `Favour ${signed(o.def.favourAt)}, or Renown ${o.def.heard} here`, text: `Favour ${signed(o.def.favourAt)}: yours ${signed(f) || 0} · or Renown ${o.def.heard} here: ${signed(h) || 0}` }; o.text = ['You take on the tie **The Writ**', `Win [${W.wins}] fights in the lands of ${R.name} within [${W.days}] days`, `Then: **Coin** [+${W.coin}], and your **Favour** there [+${W.favour}]`]; return o; },
    joins(S, o) { const h = kept(S), at = o.def.at[h.joined || 0]; if (at == null || heard(S) < at) return null; const l = H().JOIN.filter(id => D.followers[id] && !(S.me.followers || []).includes(id) && !(api.workNo && api.workNo(S, id)));   /* THE WORK (added words): not whoever is away */ if (!l.length) return null; const id = l[T.mix(S.map.run, 6200 + (h.joined || 0)) % l.length], F = D.followers[id]; o.follower = id; o.name = `${F.name} asks to join you`; o.text = [`${F.name} joins you as a **follower**, for nothing`].concat(String(F.text || '').split('\n').slice(0, 2)); if (E.room(S) <= 0) o.off = 'You have no room for another follower.'; return o; },
    challenge(S, o) { const h = kept(S); if (heard(S) < o.def.heard || (h.chall != null && S.map.won - h.chall < o.def.every)) return null; o.foe = foeFor(S, o.def, 4 + S.map.won); o.lvl = lvlHere(S) + o.def.up; o.text = [`You fight ${foeName(o.foe)}, [${o.def.up}] level${o.def.up === 1 ? '' : 's'} stronger`, 'You may take 1 of 2 pieces of gear', lineRen(o.def.renown), `If you leave the town without this fight: ${lineRen(o.def.refuse)}`]; return o; },
    shun(S, o, c) { if (c.s.sub !== 'village' || heard(S) > o.def.heard || kept(S).shun[S.map.at]) return null; o.text = [`**Coin** [+${o.def.coin}]`, 'You leave the village now']; return o; },
  };
  // what one more on a side does to its war: the town it goes for falls more or less likely. A city never falls: there it is the length of the siege
  function side(S, o, X, aim, mine) { o.T = X; if (!aim.city) { o.change = odds(S, X, 'falls' + aim.k, mine ? -o.def.fall : o.def.fall); o.moves = [fallMove(S, X, aim.k, o.change, mine)]; return; }
    const e = X.ev.filter(e => e.day <= day(S) && e.what === 'siege' && e.k === aim.k).pop(), from = e ? e.day : null; o.change = cut(S, X, 'siege' + aim.k, mine ? o.def.cut : -o.def.cut, from); o.moves = [daysMove(S, `The siege of ${nameOf(S, aim.town)} ${e ? 'lasts' : 'will last'}`, 'siege' + aim.k, TU.siege, from, X, o.change, mine)]; }
  // the head of a trouble: a boss with no yielding. It ends the trouble everywhere, on the day it falls. One you have killed is dead: he heads no later trouble (S.map.fallen),
  // and a stronghold that was dealt to him has another lord (troubles.js, deal)
  function head(S, o, X, what, was, now) { if ((S.map.fallen || {})[o.def.foe[0]]) return null; o.T = X; o.foe = o.def.foe[0]; o.lvl = lvlHere(S); o.change = { over: day(S) }; o.moves = [m(what, was, now, true)]; o.head = true; o.terms = { noYield: true }; o.text = [`You fight ${foeName(o.foe)}, a boss of level [${o.lvl}]. You cannot yield`, 'You may take 1 of 3 pieces of gear, and its trophy', lineRen(o.def.renown)]; return o; }
  // a load is asked. `keepIt`: it is shown to be needed, and stays with you
  function needs(S, o, g, keepIt) { o.cost = { k: 'load', text: keepIt ? `A load of ${H().LOADS[g].name}, which you keep` : `A load of ${H().LOADS[g].name}` }; o.load = keepIt ? null : g; if (!countOf(S, g)) o.off = `You carry no load of ${H().LOADS[g].name}.`; }
  const childCan = S => !!D.followers['hungry-child'] && !(S.me.followers || []).includes('hungry-child') && E.room(S) > 0;
  const AT = { gate: ['word', 'hold', 'open', 'host'], cordon: ['pass', 'physic', 'cart', 'pale'], doors: ['share', 'famine'], town: ['lists', 'purse', 'criers', 'share', 'barn', 'guard', 'famine', 'physic', 'cart', 'council', 'coin', 'turn', 'back'], rest: ['joins', 'challenge', 'shun', 'writ'] };
  const signOf = def => H().SIGNS[def.kind] || ['tie', 'acc'];
  const FOR = { lists: 'fair', purse: 'fair', criers: 'fair', share: 'hunger', barn: 'hunger', guard: 'hunger', famine: 'hunger', physic: 'fever', cart: 'fever', pass: 'fever', pale: 'fever', council: 'war', coin: 'war', turn: 'war', back: 'war', word: 'siege', hold: 'siege', open: 'siege', host: 'siege' };
  function make(S, id, c, shut) { const def = defOf(id), need = FOR[id]; if (need && !c[need]) return null; const o = { id, def, kind: def.kind, icon: signOf(def)[0], hue: signOf(def)[1], label: def.label, name: def.name, line: def.line, price: def.price || 0, moves: [], text: [], foul: !!def.foul, off: null, shut: !!shut }; const r = MAKE[id](S, o, c); if (!r) return null; if (api.deathsMoves) o.moves.push(...api.deathsMoves(S, o));   // THE DEATHS (added): a deed that helps the town helps its ruler (deaths.js)
   
    o.text = o.text.filter(Boolean).flatMap(t => t.split('\n')); o.key = `${o.T ? o.T.id : 'x'}:${id}:${def.kind === 'renown' || id === 'writ' ? '' : S.map.at}`; if (def.kind !== 'renown' && id !== 'back' && kept(S).done[o.key] != null && !(id === 'pass')) return null;
    if (o.foul && E.oathbound(S)) o.off = 'This is Foul. You are Oathbound, and do nothing Foul.'; if (!o.off && o.gate && !o.gate.ok && !o.gate.soft) o.off = `Needs ${o.gate.need}.`; if (!o.off && S.me.coin < o.price) o.off = `Costs ${o.price} coin.`; return o; }
  // the deeds of the sheet that lies open: a town, or a gate that is shut. Deeds you can do come before those you cannot; where there are too many, the last ones of a kind give way
  function deeds(S, X) { X = X || (S && S.modal); if (!on(S) || !X || S.map.at == null || !S.map.busy) return []; const shut = X.kind === 'result' && X.living && X.living.shut, town = X.kind === 'town' && X.site === S.map.at; if (!shut && !town) return []; const c = scene(S, S.map.at);
    if (shut) { const l = AT[c.siege ? 'gate' : c.fever && c.fever.stage === 'cordon' ? 'cordon' : 'doors'].map(id => make(S, id, c, true)).filter(Boolean); return l.slice(0, 4); }
    const M = H().MOST, all = AT.town.map(id => make(S, id, c)).filter(Boolean), l = []; for (const o of all.filter(o => !o.off).concat(all.filter(o => o.off))) if (l.length < M.trouble) l.push(o); l.sort((a, b) => all.indexOf(a) - all.indexOf(b));
    const rest = AT.rest.map(id => make(S, id, c)).filter(Boolean); return l.concat(rest.filter(o => !o.off).concat(rest.filter(o => o.off)).slice(0, M.rest)); }
  // the names of what could be done at a place, for the map: what stands there is taken as it was last told
  function deedsAt(S, id) { if (!on(S)) return []; const C = chron(S), s = C.W.sites[id], K = S.map.heard || {}; if (!s || s.kind !== 'town') return []; const out = []; const c = scene(S, id), knows = X => X && K[X.id] && K[X.id][0] >= 2; const over = x => { const tw = turnedOf(S, x[2]); return (x[0] === 'cart' && tw.stop != null) || ((x[0] === 'barn' || x[0] === 'guard') && !(T.oddsOf(tw, 'leaves', TU.leaves) > 0)); };
    const add = l => { for (const x of l) if (kept(S).done[`${x[2].id}:${x[0]}:${id}`] == null && !over(x)) out.push({ id: x[0], name: defOf(x[0]).name, icon: signOf(defOf(x[0]))[0], hue: signOf(defOf(x[0]))[1] }); };
    if (knows(c.siege && c.siege.T)) add(['word', 'hold', 'open'].filter(x => x !== 'open' || s.sub !== 'city').map(x => [x, 'war', c.siege.T])); else if (knows(c.war)) add(['coin'].concat(s.sub === 'village' ? [] : ['council']).filter(x => x !== 'coin' || (!kept(S).ties.banner && signsHere(S, c.war, id))).map(x => [x, 'war', c.war]));
    if (c.fever && knows(c.fever.T)) add((c.fever.stage === 'cordon' ? ['pass', 'physic', 'cart'] : ['physic', 'cart']).map(x => [x, 'fever', c.fever.T])); if (c.hunger && knows(c.hunger.T)) add((s.sub === 'village' ? ['share'] : c.hunger.stage === 'flight' ? ['share', 'famine'] : ['share', 'barn', 'guard']).map(x => [x, 'dearth', c.hunger.T])); if (c.fair && knows(c.fair)) add(['lists', 'purse'].map(x => [x, 'good', c.fair]));
    return out; }

  // ======================================================================================================== 7. doing it
  // the site is met again as it now stands: a town's sheet, or its gate
  function revisit(S) { const M = S.map, b = M.busy; if (!b || S.over) return; b.left = false; b.back = false; E.meet(S, E.worldOf(S).sites[M.at], b); }
  const spoil = (S, tier) => ['gears', { n: 3, tier: tier || [1, day(S) < 16 ? 2 : 3] }];
  // S.modal is the town or the gate. The deed is paid, the days pass, the fight is fought; what comes of it is a sheet with the trouble before and after, and then the place is met again
  function deed(S, id) { const X = S && S.modal, o = deeds(S).find(o => o.id === id); if (!o || o.off) return false; const h = keep(S), rest = S.queue, out = []; S.queue = []; S.modal = null; S.note = null; note('deed', id); S.stats.deeds = (S.stats.deeds || 0) + 1; S.last = { sheet: 'deed', id, site: S.map.at, label: o.name };
    if (o.def.kind !== 'renown' && id !== 'back' && id !== 'pass') h.done[o.key] = day(S);
    if (o.price) E.apply(S, [['coin', -o.price]], out); if (o.load) { const c = drop(S, c => loadOf(c) === o.load); note('spent', o.load, c && c.paid || 0); out.push({ say: `You give up a load of ${H().LOADS[o.load].name}.` }); }
    const w = { id, key: o.key, t: o.T ? o.T.id : null, change: o.change || null, moves: o.moves, name: o.name, icon: o.icon, hue: o.hue, label: o.label, kind: o.kind, foul: o.foul, at: S.map.at, patron: id === 'lists' && !h.ties.colours };
    if (o.wait) { E.pass(S, o.wait, out); const n = Math.min(S.me.max - S.me.body, o.wait * o.def.heal); if (n > 0) E.apply(S, [['heal', n]], out); }
    if (o.days) E.pass(S, o.days, out);
    if (S.over) return true;
    if (o.foe) { h.wait = Object.assign(w, { out, rest }); const pays = D.land.pays(o.head ? 'lord' : id === 'hold' || id === 'challenge' || id === 'lists' ? 'elite' : 'fight', 1, LIVING.gradeOf(S, siteOf(S, S.map.at).land)); if (id === 'challenge') pays.gear = { n: 2, tier: [1, 3] }; else if (id === 'hold' || id === 'lists' || o.head) pays.gear = { n: 3, tier: [1, o.head || day(S) > 15 ? 3 : 2] }; delete pays.ctx;
      openFight(S, { type: 'fight', role: 'deed', foe: o.foe, lvl: o.lvl, terms: o.terms || null, pays, deed: id, asked: false });
      if (!S.fight && !S.pending) { finish(S, 'broke', []); if (S.modal && S.modal.kind === 'result' && !S.modal.deed) { const f = S.queue.findIndex(m => m && m.deed); if (f > 0) S.queue.unshift(S.queue.splice(f, 1)[0]); } } return true; }
    settle(S, w, 'done', out); S.queue.push(...rest); return true; }
  // the fight of a deed has ended: `how` as the fight says it
  function finish(S, how, out) { const h = keep(S), w = h.wait; if (!w) return; h.wait = null; const rest = w.rest || [], paid = w.out || []; settle(S, w, how, paid.concat(out)); S.queue.push(...rest.filter(Boolean)); }
  const OUTCOME = {
    coin: 'You have their coin and their cloth. The cloth goes in front.', turn: 'By evening both sides know your name, and how it is spelled.', back: 'You owe them nothing. They would put it another way.', council: 'It takes three days, and most of it is about who sits where. Then nine men agree that they are tired.',
    word: ['The letter is in. A rope comes down for the answer, and nobody asks what you saw.', 'You do not get through. The letter is ash, and so is the coat.'], hold: ['When it is light there are ladders in the ditch, and nobody on them. The host is folding its tents.', ''], open: 'It takes less time than the bargaining did. You are given first pick, and you take it, and do not look at the street.',
    host: ['Without the man in the tent there is no army, only men a long way from home. They start walking.', ''], pass: 'The small door opens as far as a chain allows. Inside, the street is very clean.', physic: 'You hear a bell in there that has not rung for a week. It is not the burying bell.', cart: ['The cart burns for most of a night. In the next town they will never know how near it came.', 'The cart rolls on. The driver does not look back.'],
    pale: ['The horse goes on a while without him. By noon, in every town that had it, somebody asks for soup.', ''], share: 'It does not go far. It goes as far as you can see.', barn: 'The doors stand open, and the steward stands beside them, counting out loud. After a while nobody listens.', guard: ['They go home, those that can. The barn is full. The steward counts your coin a third time.', 'The barn is empty by morning. Nobody pays you for that.'],
    famine: ['It leaves by the back door of the last house, and the pot on the fire boils over.', ''], lists: ['The man who had not been down all week is down. They are shouting your name, or something near it.', 'You leave the sand by the side they carry people out.'], purse: 'By the time the bear has sat down you are over the bridge. Behind you somebody is shouting, then everybody is.', criers: 'By spring it is a dragon.',
    writ: 'The wax is still warm when he puts it in your hand. He does not wish you luck. He wishes it done.', joins: 'There is nothing to agree on. There is one more at the fire tonight.', challenge: ['There is a longer story to tell now.', 'There is a story to tell now, and it is about somebody else.'], shun: 'They watch you to the last house, and then they bar the road.' };
  function settle(S, w, how, out) { const id = w.id, def = defOf(id), h = keep(S), C = chron(S), X = w.t != null ? C.byId.get(w.t) : null, done = how === 'done' || E.won(how) || (id === 'hold' && how === 'left'), R = realmHere(S, S.map.at), line = [].concat(OUTCOME[id]), fx = []; note(done ? 'did' : 'failed', id);
    const sheet = { kind: 'result', title: w.name, text: done ? line[0] : line[1] || '', out, deed: { id, t: w.t, kind: w.kind, icon: w.icon, hue: w.hue, label: w.label, foul: w.foul || undefined, done, moves: done ? w.moves : [] } }; E.push(S, sheet);
    if (!done) { out.push({ say: w.kind === 'renown' ? 'Nothing is told of it.' : 'Nothing has changed here. You cannot try this again.' }); if (id === 'challenge') h.chall = S.map.won; return revisit(S); }
    if (id === 'council') { const F = S.map.favour || (S.map.favour = {}); if (X) for (const r of [X.plan.a, X.plan.b]) { const was = E.favourNow(S, r), now = Math.min(3, was + def.favour); F[r] = now; if (now !== was) out.push({ k: 'favour', realm: r, name: realmName(S, r), n: now - was, now, text: `Your favour with ${realmName(S, r)} rises by ${now - was}. It is now ${signed(now)}.` }); } }
    if (X && w.change) { const ch = JSON.parse(JSON.stringify(w.change)); if (id === 'hold') { const g = T.shutAt(C, S.map.at, day(S)); ch.over = day(S); if (g) ch.len = { ['siege' + X.plan.towns.indexOf(S.map.at)]: Math.max(0, day(S) - g.from) }; } if (ch.over != null) ch.over = day(S); turn(S, X, ch); LIVING.see(S); }
    // what the deed gives
    if (id === 'turn') unbind(S, 'banner', true, out); if (id === 'open' && h.ties.banner && X && h.ties.banner.t === X.id && h.ties.banner.side === X.plan.b) unbind(S, 'banner', true, out);
    if (id === 'back') unbind(S, 'banner', false, out); if (id === 'coin' || id === 'turn') bind(S, 'banner', { t: X.id, side: siteOf(S, S.map.at).realm, day: day(S) }, out);
    if (id === 'writ') bind(S, 'writ', { realm: R.id, day: day(S), until: day(S) + H().TIES.writ.days, won: 0, t: X ? X.id : null }, out);
    if (id === 'hold' && how === 'left') fx.push(spoil(S));   // the fight itself pays only for a win
    if (def.coin) fx.push(['coin', def.coin]); if (id === 'open') fx.push(['burden', 'guilt', 1], spoil(S, [1, 3])); if (id === 'word' || id === 'physic') fx.push(['cards', { n: 3, title: id === 'word' ? 'What the garrison could spare' : 'What the house could spare' }]);
    if (id === 'joins') { const f = MAKE.joins(S, { def }, null); if (f && f.follower) fx.push(['follower', f.follower]); h.joined = (h.joined || 0) + 1; } if (id === 'barn' && childCan(S)) fx.push(['follower', 'hungry-child']);
    if (id === 'criers') for (const x of h.fame) x.all = 1; if (id === 'challenge') h.chall = S.map.won; if (id === 'shun') h.shun[S.map.at] = day(S);
    if (fx.length) E.apply(S, fx, out); if (id !== 'council' && def.favour && R) E.moveFavour(S, R.id, def.favour, out); if (def.renown) fame(S, def.renown, w.name, out);
    if (w.patron) E.push(S, { kind: 'event', title: 'A patron', from: `The fair of ${nameOf(S, S.map.at)}`, text: 'Someone on the benches has sent a boy down with a strip of silk. He says there is coin instead, if you would rather.', options: [
      { label: 'Wear The Colours', hint: H().TIES.colours.holds.replace(/\{coin\}/, H().TIES.colours.coin).replace(/[[\]]/g, ''), fx: [['law', 'htie', 'colours']], gives: [{ k: 'card', id: H().TIES.colours.card, up: false, text: 'The Colours are added to your deck.' }], text: 'The boy ties it on himself. He has done it before.' }, { label: 'Take the coin', hint: null, fx: [['coin', def.patron]], text: 'The boy counts it out, and looks up at the benches, and shrugs.' }] });
    if (id === 'pass' || (id === 'share' && w.at === S.map.at && T.shutAt(chron(S), S.map.at, day(S)))) h.pass = { s: S.map.at, d: day(S) };
    look(S); if (id === 'shun') return; revisit(S); }
  E.DEEDS.htie = (S, out, id) => { if (H() && H().TIES[id]) bind(S, id, { site: S.map.at, day: day(S) }, out); };
  // a load handed to you, or taken: ['law', 'hload', good]. Where you can carry no more, it is sold on the spot for what the place would pay
  E.DEEDS.hload = (S, out, g) => { if (!on(S) || !H().LOADS[g]) return; if (loadLack(S)) { const n = paysFor(S, S.map.at, g); out.push({ say: `You can carry no more. You sell the load of ${H().LOADS[g].name} on the spot.` }); return E.apply(S, [['coin', n]], out); } S.me.deck.push({ id: H().LOADS[g].card, paid: 0 }); out.push({ k: 'card', id: H().LOADS[g].card }); };
  E.DEEDS.hfame = (S, out, a) => fame(S, a && a.n != null ? a.n : a, (a && a.w) || 'A deed', out);

  // ======================================================================================================== 8. tidings bought and sold
  // { buy: { price, off, n }, sell: { n, coin, off, warns } } for the town whose sheet lies open. Sold: what you have seen yourself, not long ago, and what has not come here yet
  const farther = (S, id) => { const C = chron(S), K = S.map.heard || {}, Dd = T.daysFrom(C.g, id), t = H().TIDINGS, out = []; for (const X of C.list) { if (X.born > day(S)) break; if (day(S) >= X.over) continue; const had = K[X.id]; let n = -1, dist = 1e9; X.ev.forEach((e, i) => { const q = Math.min(...e.sites.map(s => Dd[s])); if (e.day + q / TU.pace <= day(S) && q <= t.far) { n = i; dist = q; } }); if (n >= 0 && (!had || had[0] < 2 || had[1] < n)) out.push({ X, n, dist }); } return out.sort((a, b) => a.dist - b.dist).slice(0, t.most); };
  const unheard = (S, id) => { const C = chron(S), K = S.map.heard || {}, s = C.W.sites[id], t = H().TIDINGS, news = T.newsAt(C, id, s.sub || 'village', day(S)); return Object.keys(K).filter(k => { const h = K[k], X = C.byId.get(+k); return X && h[0] === 3 && day(S) - h[2] <= t.fresh && day(S) < X.over && !T.landsOn(C, X, day(S)).has(s.land) && !news.some(x => x.T === X && x.g === 2 && x.n >= h[1]) && (kept(S).told[`${k}:${id}`] == null || kept(S).told[`${k}:${id}`] < h[1]); }).map(k => ({ X: C.byId.get(+k), n: K[k][1] })); };
  function tidings(S, X) { X = X || (S && S.modal); if (!on(S) || !X || X.kind !== 'town' || X.site !== S.map.at) return null; const t = H().TIDINGS, l = farther(S, X.site), u = unheard(S, X.site), raven = (S.me.followers || []).includes(t.free), price = raven ? 0 : t.price, w = u.find(x => x.X.kind === 'war' && warned(S, x.X, X.site) != null);
    return { buy: { price, n: l.length, raven, off: !l.length ? 'Nobody here knows of more.' : S.me.coin < price ? `Costs ${price} coin.` : null }, sell: { n: u.length, coin: u.length * t.sell, off: u.length ? null : 'You have seen nothing that is news here.', warns: w ? `${nameOf(S, X.site)} is warned: it falls ${T.inN(chanceOf(turnedOf(S, w.X), 'falls' + warned(S, w.X, X.site), TU.falls[warned(S, w.X, X.site)] || 0))}, after this ${T.inN(chanceOf(lay(turnedOf(S, w.X), odds(S, w.X, 'falls' + warned(S, w.X, X.site), t.warned)), 'falls' + warned(S, w.X, X.site), TU.falls[warned(S, w.X, X.site)] || 0))}` : null } }; }
  // the number of a town among those a war still goes for, or null
  const warned = (S, X, id) => { const k = X.plan.towns.indexOf(id); return k >= 0 && k >= aimOf(S, X).k && siteOf(S, id).sub !== 'city' ? k : null; };
  function tell(S, what) { const X = S && S.modal, V = tidings(S), h = V && keep(S), out = []; if (!V || V[what].off) return false; const t = H().TIDINGS;
    if (what === 'buy') { S.me.coin -= V.buy.price; const l = farther(S, X.site), K = S.map.heard || (S.map.heard = {}); X.tidings = l.map(x => { K[x.X.id] = [2, x.n, day(S), X.site]; return { t: x.X.id, g: 2, n: x.n, dist: Math.round(x.dist), fresh: 1 }; }).concat((X.tidings || []).filter(r => !l.some(x => x.X.id === r.t))); note('tidings', 'buy', V.buy.price); LIVING.see(S); }
    else { for (const x of unheard(S, X.site)) { h.told[`${x.X.id}:${X.site}`] = x.n; const k = x.X.kind === 'war' ? warned(S, x.X, X.site) : null; if (k != null) { turn(S, x.X, odds(S, x.X, 'falls' + k, t.warned)); out.push({ say: `${nameOf(S, X.site)} is warned.` }); } } E.apply(S, [['coin', V.sell.coin]], out); note('tidings', 'sell', V.sell.coin); }
    S.note = out; S.last = { sheet: 'town', site: X.site, took: 'tidings', what }; return true; }

  // ======================================================================================================== 9. the functions of the run that these rules lie over
  const { next: next0, fits: fits0, fightOver: fightOver0, openFight: openFight0, termsFor: termsFor0, pass: pass0, push: push0 } = E;
  const loadOrTie = c => !!(loadOf(c) || isTie(c));
  // a load or a tie is never removed at a service and never pays a price that asks for a card; a load pays where a load is asked (X.load)
  const fits = (S, c, X) => X && X.load ? loadOf(c) === X.load : loadOrTie(c) && X && X.why !== 'upgrade' && X.why !== 'hold' ? false : fits0(S, c, X);
  function push(S, modal) { const r = push0(S, modal); if (modal && modal.kind === 'town' && on(S) && modal.site != null) { seePrices(S, modal.site); for (const o of deeds(S, modal)) note('meet', o.id, o.off ? 0 : 1); note('town', modal.site); } else if (modal && modal.kind === 'result' && modal.living && modal.living.shut && on(S)) for (const o of deeds(S, modal)) note('meet', o.id, o.off ? 0 : 1); return r; }
  function next(S) { const X = S && S.modal; if (X && X.kind === 'market') { S.last = { sheet: 'market', site: X.site, left: true }; S.note = null; S.modal = X.town || null; if (!S.modal) E.advance(S); return true; }
    const dare = X && X.kind === 'town' && on(S) ? deeds(S, X).find(o => o.id === 'challenge') : null; if (!next0(S)) return false; if (dare && !S.over) { keep(S).chall = S.map.won; const out = []; fame(S, dare.def.refuse, 'A challenge refused', out); note('failed', 'challenge'); } if (X && X.kind === 'town' && S.map && S.map.hand) S.map.hand.pass = null; return true; }
  function openFight(S, n) { const r = openFight0(S, n); if (S.fight && S.ctx && n && n.deed) S.ctx.deed = n.deed; return r; }
  // what your name and your ties do to a fight. `from` says for the fight screen which of them set a term
  function termsFor(S, n, extra, foe) { const t = termsFor0(S, n, extra, foe); if (!on(S) || n.type === 'camp' || S.map.at == null) return t; const R = RN(), h = kept(S), b = h.ties.banner, w = h.ties.writ, can = ((Fight.FOES[foe] || {}).breakAt || 0) > 0, from = {};
    if (h.fame.length && can) { const r = heard(S), x = Math.min(R.breaks.most, Math.floor(Math.max(0, r) / R.breaks.per)); if (r <= R.stand) { t.noBreak = true; from.noBreak = 'what is told of you'; } else if (x) { t.breakMore = (t.breakMore || 0) + x; from.breakMore = 'your Renown'; } }
    if (b && inWar(S, warOf(S, b.t))) { t.war = true; if (can) { t.noBreak = true; from.noBreak = 'The Banner'; } } if (w && day(S) <= w.until && inRealm(S, w.realm)) t.writ = true; if (Object.keys(from).length) t.from = from; return t; }
  // the end of a fight: what your ties pay, what your name gains, and the deed the fight was for
  function fightOver(S) { const F = S.fight, how = F && F.done, c = S.ctx || {}, foe = F ? F.foe.id : null, held = on(S) ? loads(S).length : 0; if (!fightOver0(S)) return false; if (S.over || !on(S)) return true; const h = kept(S), out = [], K = Fight.FOES[foe] || {}, camp = c.kind === 'camp';
    for (const x of ['banner', 'writ', 'colours']) if (h.ties[x] && !tieCard(S, x)) delete h.ties[x];
    if (how === 'slain' && K.role === 'boss' && S.map) { const M = S.map, f = M.fallen = M.fallen || {}; if (f[foe] !== 'deed') f[foe] = c.deed ? 'deed' : 'seat'; }
    if (E.won(how) && !camp) { const b = h.ties.banner, w = h.ties.writ;
      if (b && inWar(S, warOf(S, b.t))) { out.push({ say: 'Your side pays you for this fight.' }); E.apply(S, [['coin', H().TIES.banner.pay]], out); note('banner', 'pay', H().TIES.banner.pay); }
      if (w && inRealm(S, w.realm)) { w.won++; const n = H().TIES.writ.wins - w.won; if (n > 0) out.push({ say: `The Writ: ${plural(n, 'fight')} more to win.` }); else { out.push({ say: 'What the Writ asked is done.' }); unbind(S, 'writ', false, out); E.apply(S, [['coin', H().TIES.writ.coin]], out); E.moveFavour(S, w.realm, H().TIES.writ.favour, out); note('writ', 'kept'); } }
      if (h.ties.colours && K.role !== 'ordinary') { out.push({ say: 'Whoever gave you The Colours has heard of it.' }); E.apply(S, [['coin', H().TIES.colours.coin]], out); note('colours', 'pay'); }
      if (c.kind === 'boss') fame(S, RN().lord, 'A lord beaten', out); }
    if (how === 'yield' && h.ties.colours) { out.push({ say: 'You yielded under The Colours.' }); unbind(S, 'colours', true, out); }
    if (out.length) { const r = [S.modal].concat(S.queue).find(m => m && m.kind === 'result'); if (r && r.out) r.out.push(...out); else S.note = (S.note || []).concat(out); }
    if (h.wait && c.deed) { const w = h.wait, was = [S.modal].concat(S.queue).filter(Boolean); S.modal = null; S.queue = []; w.rest = w.rest || []; finish(S, how, []); const now = [S.modal].concat(S.queue).filter(Boolean); /* first how the fight ended, then what came of the deed, then the spoils, then the place again */
      const all = was.slice(0, 1).concat(now.slice(0, 1), was.slice(1), now.slice(1)); S.modal = all.shift() || null; S.queue = all; }
    void held; return true; }
  function pass(S, n, told) { pass0(S, n, told); if (on(S)) look(S); }

  // ======================================================================================================== 10. what the keepers read: the state of the land, and what your name does to a price
  function state(S, site) { if (!on(S)) return []; const c = scene(S, site), l = []; if (c.war && T.hotAt(c.C, c.s.land, day(S)).includes(c.war)) l.push('t-war'); if (c.fever) l.push('t-fever'); if (c.hunger) l.push('t-hunger'); if (c.fair) l.push('t-fair'); return l; }
  function shift(S, X, o) { if (!on(S) || !kept(S).fame.length || !(o.fx || []).some(e => e[0] === 'follower')) return null; const n = heard(S), R = RN(); return n >= R.hire.at ? { pct: R.hire.pct, name: `Your Renown (${signed(n)})` } : n <= R.ill.at ? { pct: R.ill.pct, name: `Your ill fame (${signed(n)})` } : null; }
  // a load as payment: what the keepers ask of it (keepers.js, payOf and buy)
  const payLoad = { text: g => `A load of ${H().LOADS[g].name}`, off: (S, g) => on(S) && countOf(S, g) ? null : `You carry no load of ${H() ? H().LOADS[g].name : g}.`, take: (S, g) => { const c = drop(S, c => loadOf(c) === g); note('spent', g, c && c.paid || 0); return !!c; } };
  // a gate that is open to you for this visit (troubles.js asks it first)
  { const gate0 = LIVING && LIVING.gate; if (LIVING) LIVING.gate = function (S, site, b) { const p = on(S) && S.map.hand && S.map.hand.pass; if (p && p.s === site.id && p.d === S.map.day && !T.lostAt(chron(S), site.id, S.map.day)) return false; return gate0(S, site, b); }; }
  // an errand kept: whoever waited for it tells it on
  const errandKept = (S, out) => { if (on(S)) fame(S, RN().promise, 'A promise kept', out); }, errandTells = S => on(S) ? RN().promise : 0;
  api.landHook = { state, shift, pay: payLoad, errandKept, errandTells };

  return { next, fits, push, fightOver, openFight, termsFor, pass,
    api: { handHook: null, deeds, deedsAt, priceAt, deed, market, openMarket, trade, tidings, tellTidings: tell, renown, heard, renownView, fame, ties: tiesOf, loads, loadLimit: limitOf, loadPrice: worth, loadPays: paysFor, gateOf, bindTie: bind, signsHere, scene, handOf: kept, seePrices } };
}

const Hand = { attach, ATTR, GOODS };
if (NODE) module.exports = Hand; else root.Hand = Hand;
})(typeof self !== 'undefined' ? self : this);
