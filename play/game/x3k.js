// Gravitas: the tempers of the keepers that do more than move a price, and what 14 more keepers, 12 more strangers and 10 more days of a town do that the
// game could not do before (expansion 3, part k). The words and the numbers are in data/x3k.js; the catalogue for readers is design/world/living/KEEPERS.md.
//
// keepers.js calls this file, and nobody else does (run.js: terms, for what holds in your next fights):
//   settle     who has which temper: one that suits the person and has something to act on here, no temper twice in a town, and never one that can keep you
//              from it with whoever is the only plain door to Health (or, in a town, to an upgrade or a removal)
//   pctOf      what the temper does to one price now, in hundredths. Everything about a price is still added up in priceOf (keepers.js)
//   shifts     what else moves a price today: a keeper who sends you on, a word from the Town Gossip, the first thing bought at a sale by the candle
//   gift, limit, mark   it costs nothing; it is not for sale (now); it brings a Debt, and you see it
//   way, take  the second way to pay: toss for it, a Debt, a trophy, or Health in place of coin. One small button beside the usual one
//   bought     what follows a purchase        enter: what coming in does        now: the line under the keeper's name, what the temper does to you at this moment
// Kept in S.map.keep (S.g.keep in the Gauntlet): mood { [keeper's key]: { d, n: things bought on day d, b: last day you bought, s: last day you came, miss, owed } },
//   gone { [key]: the day a grieving keeper gave you something }, sold { at, d, by: who sold you something in this town today }, word { at, d, pct }, prep [what holds for your next fights].
// Runs begun before (S.map.folk below 3) keep their keepers and the three old tempers.
(function (root) { 'use strict';
const OLD = .2;   // how often one of the three old tempers is dealt, where the person has others
const MARK = 3;   // S.map.folk of a run that has these people

function attach(E) {
  const { D, Fight, api, dice, mix32, hash, kept, keep, today, seller, keyOf, plainOf, defOf } = E;
  const TU = id => (D.keepers.TEMPERS || {})[id] || {}, deck = S => S.me.deck.map(c => Fight.def(c)), count = (n, one, more) => `${n} ${n === 1 ? one : more || one + 's'}`;
  const m0 = (S, key) => (kept(S).mood || {})[key] || {}, mood = (S, key) => { const k = keep(S); return k.mood[key] || (k.mood[key] = {}); }, taken = (S, m) => m.d === today(S) ? m.n || 0 : 0, here = S => S.map ? S.map.at : S.g && api.X6 && api.X6.day ? 'road:' + S.g.at /* EXPANSION 6a: one market, not the whole stretch */ : 'road';
  const X6 = api.X6 || {}, notHere = id => !!TU(id).map && !(X6.temper && X6.temper[id]);   // EXPANSION 6a (added line): the tempers that stay on the map. Without x6a.js all that ask for it
  const dayOf = X => X.g ? X6.day ? X6.day(X) : null /* EXPANSION 6a */ : X.town && X.town.day && D.days ? D.days.DAYS.find(d => d.id === X.town.day.id) || null : null, flat = X => !!(dayOf(X) || {}).flat;
  const temperOf = (S, X, kp) => !kp ? null : flat(X) || (!S.map && notHere(kp.temper)) ? 'fair' : kp.temper, fare = S => !!E.law(S).fare;
  const wounds = S => S.me.deck.filter(c => c.id === 'wound').length, trait = (S, t) => deck(S).some(K => (K.traits || []).includes(t)), trophies = S => S.me.deck.filter(E.isTrophy).length;
  const fine = S => Object.values(S.me.gear).map(id => D.gear[id]).find(g => g && g.tier >= 2) || null, renown = S => !S.map && X6.fame ? X6.fame(S) /* EXPANSION 6a */ : api.renown && S.map ? api.renown(S) : 0;
  const favour = S => { const R = S.map && E.realmAt(E.worldOf(S), S.map.at); return R ? (E.favourDoes || E.favourNow)(S, R.id) : 0; };
  const sold = S => { const s = kept(S).sold; return s && s.at === here(S) && s.d === today(S) ? s.by : []; };
  // the offers of one keeper on a sheet, without the plain one the safeguard has put there: no temper touches that one
  const mine = (S, X, kp) => X.offers.filter(o => seller(X, o) === kp && !o.staple);

  // ---- what a temper does to a price: hundredths more or less, and why (for the line and for the price). `o`: this offer, or null for the line ----
  const PCT = {
    proud: (S, t, c) => { const n = c.m.miss || 0; return [Math.min(t.most, t.step * n - t.less), n ? `you left ${count(n, 'time')} with nothing` : '']; },
    haggler: (S, t, c) => [taken(S, c.m) ? -t.then : t.first],
    hurried: (S, t) => [-t.less], slow: (S, t) => [-t.less], crooked: (S, t) => [-t.less], talkative: (S, t) => [t.more],
    drinker: (S, t, c) => { const l = []; for (let i = 10; i <= t.most; i += 10) l.push(-i, i); return [l[mix32(mix32(S.map.run, hash(String(c.key))), S.map.day * 13 + 17) % l.length]]; },
    warworn: (S, t) => { const n = wounds(S); return [-Math.min(t.most, t.each * n), n ? count(n, '**Wound**', '**Wounds**') + ' in your deck' : '']; },
    devout: (S, t) => { const l = trait(S, 'litany'), f = trait(S, 'foul'); return [(l ? -t.by : 0) + (f ? t.by : 0), l && f ? 'you have both' : l ? 'you have a **Litany** card' : f ? 'you have a **Foul** card' : 'you have neither']; },
    jealous: (S, t, c) => { const f = sold(S)[0]; return f && f.key !== c.key ? [t.by, `you bought from ${f.name} first`] : [-t.by]; },
    loyal: (S, t) => { const n = favour(S); return [-t.each * n, `your **Favour** is ${n > 0 ? '+' : ''}${n}`]; },
    unimpressed: (S, t) => { const n = renown(S); return n >= t.at ? [-t.less, `your **Renown** is ${n}`] : [0]; },
    shrewd: (S, t) => [t.more * Math.floor(S.me.coin / t.each) - t.less, `you carry ${S.me.coin} **coin**`],
    snobbish: (S, t) => { const g = fine(S); return g ? [-t.less, `you wear ${g.name}`] : [t.more]; },
    sociable: (S, t) => { const n = S.me.followers.length; return n ? [-t.each * n, count(n, '**follower**', '**followers**')] : [t.alone]; },
    superstitious: (S, t) => { const n = S.me.deck.length; return [n % 2 ? t.by : -t.by, `${n} cards`]; },
    forgetful: (S, t, c) => [c.o && c.o.again === 1 ? -t.less : 0],
  };
  const run = (S, X, o, kp) => { const id = temperOf(S, X, kp), t = TU(id), key = keyOf(X, kp), own = !S.map && X6.pctOf ? X6.pctOf(S, id, t, { X, o, kp, key, m: m0(S, key) }) : null; return own ? own /* EXPANSION 6a */ : PCT[id] ? PCT[id](S, t, { X, o, kp, key, m: m0(S, key) }) : [t.pct || 0]; };
  const pctOf = (S, X, o, kp) => run(S, X, o, kp)[0];

  // ---- the line under the keeper's name: { pct, text }, with the number as it stands now ----
  const SAID = {
    hurried: (S, t, c) => taken(S, c.m) ? 'Nothing more today.' : '', grieving: (S, t, c) => c.m.gift ? 'You have taken yours.' : '',
    trusting: (S, t, c) => c.m.owed ? 'You owe already.' : '', covetous: S => { const n = trophies(S); return n ? `You have ${count(n, '**trophy**', '**trophies**')}.` : 'You have no **trophy**.'; },
    crooked: (S, t) => S.me.attr.wits >= t.wits ? 'You see which.' : `Your **Wits** are ${S.me.attr.wits || 0}.`,
    smuggler: S => { const h = api.hunter && api.hunter(S); return h ? `${h.by} ${h.sex === 'n' ? 'are' : 'is'} ${count(h.days, 'day')} behind you.` : 'You have heard of nobody after you.'; },
    neighbourly: (S, t, c) => sold(S).some(x => x.key === c.key) ? 'They ask less now.' : '',
    unimpressed: (S, t) => { const n = renown(S); return n < t.at ? `Your **Renown** is ${n}.` : null; },
  };
  function now(S, kp) { const X = S && S.modal; if (!kp || !X || !X.offers || (!S.map && notHere(kp.temper))) return null; if (fare(S)) return null; if (flat(X)) return { pct: 0, text: `Not today: ${dayOf(X).name.replace(/^./, c => c.toLowerCase())}.` };
    const t = TU(kp.temper), key = keyOf(X, kp), c = { X, kp, key, m: m0(S, key) }; if (SAID[kp.temper]) { const s = SAID[kp.temper](S, t, c); if (s != null) return s ? { pct: 0, text: s } : null; }
    if ((!PCT[kp.temper] && !(!S.map && X6.pctOf && X6.pctOf(S, kp.temper, t, c)) /* EXPANSION 6a */) || ['forgetful', 'talkative', 'slow', 'hurried', 'crooked'].includes(kp.temper)) return null; const [n, why] = run(S, X, null, kp);
    return { pct: n, text: `${kp.temper === 'drinker' ? 'Today' : 'Now'} ${n ? `${Math.abs(n)}% ${n < 0 ? 'less' : 'more'}` : 'the usual price'}${why ? ': ' + why : ''}.` }; }

  // ---- what else moves a price today ----
  function shifts(S, X, o, kp) { const l = [], key = keyOf(X, kp), by = sold(S); if (!kp) return l; const s = flat(X) ? null : by.find(x => x.t === 'neighbourly' && x.key !== key); if (s) l.push({ pct: -TU('neighbourly').less, name: `${s.name} sent you` });
    const w = kept(S).word; if (w && w.at === here(S) && w.d === today(S)) l.push({ pct: -w.pct, name: 'The Town Gossip spoke for you' }); const d = dayOf(X); if (d && d.first && !by.length) l.push({ pct: d.first, name: d.name }); return l; }

  // ---- what is not for sale, what costs nothing, and what a cheat has done to one thing ----
  const gift = (S, X, o, kp) => !!kp && !o.staple && temperOf(S, X, kp) === 'grieving' && !m0(S, keyOf(X, kp)).gift && (o.price > 0 || (o.pay && ['trophy', 'card', 'news', 'debt', 'load'].includes(o.pay.k)));
  function limit(S, X, o, kp) { if (!kp || o.staple || fare(S)) return null; const id = temperOf(S, X, kp), t = TU(id), m = m0(S, keyOf(X, kp));
    if (id === 'hurried' && taken(S, m)) return 'Sells you only 1 thing a day.'; if (id === 'grieving' && m.gift) return S.map ? 'Sells nothing more. Tomorrow somebody else works here.' : 'Sells nothing more.' /* EXPANSION 6a */;
    if (id === 'unimpressed' && renown(S) < t.at && mine(S, X, kp).indexOf(o) >= t.shows) return !S.map && X6.notYet ? X6.notYet(t.at) /* EXPANSION 6a */ : `Not before your Renown is ${t.at}.`; return null; }
  const trap = o => o.price > 0 && !o.pay && !o.staple && plainOf(o) !== 'heal';   // never the plain way to Health
  const bad = (S, X, kp) => { const id = o => mix32(hash(String(o.label || o.ware + o.id)), mix32(S.map ? S.map.run : S.g.seed, hash(String(keyOf(X, kp))))), l = mine(S, X, kp).filter(trap); return l.length ? l.reduce((a, b) => id(b) < id(a) ? b : a) : null; };
  const mark = (S, X, o, kp) => kp && temperOf(S, X, kp) === 'crooked' && S.me.attr.wits >= TU('crooked').wits && bad(S, X, kp) === o ? '**Debt** in your deck [+1!]' : null;

  // ---- the second way to pay ----
  function way(S, X, raw, o, kp, off) { const id = temperOf(S, X, kp), p = o.price, t = TU(id), m = m0(S, keyOf(X, kp)); if (!kp || raw.staple || raw.pay || !(p > 0) || fare(S)) return null; const rest = Math.max(0, p - (t.upTo || 0)), and = rest ? ` + ${rest} coin` : '', poor = rest > S.me.coin ? `Costs ${rest} coin as well.` : null;
    if (id === 'gambler') return { k: 'toss', name: 'or toss for it', tip: ['_50 in 100:_ you pay nothing', `_50 in 100:_ you pay [${2 * p}!] **coin**`], off: off || (S.me.coin < 2 * p ? `You need ${2 * p} coin to toss.` : null) };
    if (id === 'trusting' && !m.owed) return { k: 'debt', name: 'or a Debt' + and, rest, tip: ['**Debt** in your deck [+1!]'].concat(rest ? `You pay ${rest} **coin**` : []), off: off || poor };
    if (id === 'covetous') return { k: 'trophy', name: 'or a trophy' + and, rest, tip: ['You give 1 **trophy** of your choice'].concat(rest ? `You pay ${rest} **coin**` : []), off: off || (trophies(S) ? null : 'You have no trophy in your deck.') || poor };
    if (id === 'rough' && !E.heals(raw.fx)) return { k: 'health', name: `or ${t.body} Health` + and, rest, tip: [`**Health** [-${t.body}]`].concat(rest ? `You pay ${rest} **coin**` : []), off: off || (S.me.body > t.body ? null : `Needs more than ${t.body} Health.`) || poor };
    return null; }
  function take(S, j) { const X = S && S.modal; if (!X || X.kind !== 'shop' || S.over) return false; const o = E.offersOf(S)[j], w = o && o.way, raw = X.offers[j]; if (!w || w.off) return false; const kp = seller(X, raw), key = keyOf(X, kp), p = o.price;
    if (w.k === 'trophy') { E.payDeck(S, X, { k: 'trophy' }, o, 'Paid with a trophy', (w.rest ? [['coin', -w.rest]] : []).concat(E.fxOf(o), raw.risk || [], [['law', 'kpaid', j]])); return true; }
    X.free = j; let ok; try { ok = E.buy(S, j); } finally { delete X.free; } if (!ok) return false; const say = [], k = keep(S); if (key && k.paid[key] == null) k.paid[key] = today(S);
    if (w.k === 'toss') { if (Fight.rand(S) < .5) say.push({ say: 'You win the toss, and pay nothing.', good: true }); else { S.me.coin = Math.max(0, S.me.coin - 2 * p); say.push({ say: `You lose the toss, and pay ${2 * p} coin.` }); } }
    else { if (w.rest) E.apply(S, [['coin', -w.rest]], say); if (w.k === 'debt') { mood(S, key).owed = 1; E.apply(S, [['burden', 'debt', 1]], say); } else E.apply(S, [['body', -TU('rough').body]], say); }
    S.note = say.concat(S.note || []); return true; }

  // ---- what follows a purchase, and what coming in does ----
  function bought(S, X, raw, kp, out) { if (!kp || S.over) return; const k = keep(S), key = keyOf(X, kp), m = mood(S, key), d = today(S), id = temperOf(S, X, kp), t = TU(id), at = here(S); out = out || (S.note = S.note || []);
    if (!k.sold || k.sold.at !== at || k.sold.d !== d) k.sold = { at, d, by: [] }; if (!k.sold.by.some(x => x.key === key)) k.sold.by.push({ key, id: kp.id, name: kp.name.split(' the ')[0], t: id }); m.b = d; if (raw.staple) return;
    const trapped = id === 'crooked' && bad(S, X, kp) === raw; if (m.d !== d) { m.d = d; m.n = 0; } m.n++;
    if (id === 'forgetful') { raw.again = (raw.again || 0) + 1; if (raw.again === 1) { delete raw.used; delete raw.taken; } }
    if (id === 'grieving') { m.gift = 1; k.gone[key] = d; }
    if (id === 'talkative') E.apply(S, S.map ? [['reveal', { n: 1, within: t.within }]] : [['law', 'kahead']], out);
    if (trapped) { E.apply(S, [['burden', 'debt', 1]], out); out.push({ say: 'It was the bad one. A Debt comes with it.' }); }
    if (id === 'smuggler' && raw.ware) { if (S.map) behind(S, -1, out); else if (X6.smuggled) X6.smuggled(S, out); /* EXPANSION 6a */ } }
  function behind(S, n, out) { const w = S.map && S.map.ways, h = w && w.h; if (!h) return false; h.g = Math.max(0, h.g + n); const X = (D.ways.HUNTERS || []).find(x => x.id === h.i) || {}; if (X.never) h.g = Math.min(h.g, D.ways.TUNE.chase.lost - 1); const v = api.hunter && api.hunter(S); if (v) out.push({ say: `${v.by} ${v.sex === 'n' ? 'are' : 'is'} now ${count(v.days, 'day')} behind you.` }); return true; }
  function enter(S, key, X) { const m0_ = m0(S, key), d = today(S); if (m0_.s === d) return; const m = mood(S, key); if (m.s != null && m.b !== m.s) m.miss = (m.miss || 0) + 1; m.s = d; for (const o of X.offers || []) if (o.again && !o.used) delete o.again; }

  // ---- a grieving keeper is gone the day after ----
  const gone = (S, site) => { const g = kept(S).gone, l = []; if (g) for (const key in g) { const i = key.indexOf(':'); if (+key.slice(0, i) === site && g[key] < today(S)) l.push(key.slice(i + 1)); } return l; };
  // the sheet is dealt anew for whoever stands there now, who does not know you
  const moved = (S, key, k) => { if (!k.gone || k.gone[key] == null || k.gone[key] >= today(S) || k.menus[key] === 2) return false; delete k.paid[key]; delete k.mood[key]; return true; };

  // ---- which temper: `offers` is the whole menu of the person ----
  const fitsHere = (id, offers, o) => { const t = TU(id), n = t.needs || {}, coin = offers.filter(x => !x.staple && !x.pay && (x.price > 0 || x.ware)); if (!t.name) return false;
    if ((n.goods && coin.filter(x => !E.heals(x.fx) && !(x.fx || []).some(e => e[0] === 'mend' && e[1] === 'wound')).length < n.goods) || (n.work && coin.filter(x => workOne(x)).length < n.work)) return false;   // EXPANSION 4D (added line): keepers.js
    return !(n.coin && coin.length < n.coin) && !(n.ware && offers.filter(x => x.ware && !x.pay).length < n.ware) && !(n.kinds && offers.filter(x => !x.staple).length < n.kinds) && !(n.two && !o.two) && !(n.realm && !o.realm) && !(n.traps && coin.filter(x => trap(x) || x.ware).length < n.traps) && !(n.cold && !coin.some(x => !E.heals(x.fx))); };
  // EXPANSION 4D (added lines): one plain piece of work on your cards, which a thorough keeper does twice; and whether this run knows the tempers of data/x4d.js
  const workOne = x => !x.ware && (x.fx || []).some(e => (e[0] === 'upgrade' || e[0] === 'remove') && (e[1] || {}).n === 1 && !(e[1] || {}).then && (e[1] || {}).burden !== 'only') && /\b1 (random )?(\*\*\w+\*\* |\*\*Guard )?card/.test(x.text || '');
  const moodsOf = (def, o) => (def.moods || []).concat(o.new4 ? def.moods4 || [] : []);
  const round = (l, r) => { const i = Math.floor(r() * l.length); return l.slice(i).concat(l.slice(0, i)); };
  function deal(r, def, offers, o, used) { const moods = round(moodsOf(def, o).filter(o.may || (() => true)), r), old = round(def.tempers, r), l = r() < OLD || !moods.length ? old.slice(0, 1).concat(moods, old) : moods.concat(old), ok = l.filter(id => fitsHere(id, offers, o) && (!o.soft || !TU(id).hard)); return ok.find(id => !used.has(id)) || ok[0] || 'fair'; }
  function settle(S, site, shops, picks, need, comp, base) { const l = shops.filter(x => picks[x.id]), used = new Set(), W = E.worldOf(S), o = { two: l.length > 1, realm: !!E.realmAt(W, site), new4: (S.map.folk || 0) >= 4 /* EXPANSION 4D */ }, dies = id => dice(mix32(mix32(S.map.run, site), (hash(id) + 30011) | 0));
    for (const x of l) { const p = picks[x.id]; p.temper = deal(dies(x.id), defOf(p.id), comp(p, x.id), p.late ? Object.assign({ may: id => id !== 'grieving' }, o) : o, used); used.add(p.temper); }
    for (const kind of need) { const doors = shops.filter(x => (picks[x.id] ? comp(picks[x.id], x.id) : base(x.id)).some(y => plainOf(y) === kind)), safe = x => !picks[x.id] || !TU(picks[x.id].temper).hard || comp(picks[x.id], x.id).some(y => y.staple && plainOf(y) === kind);
      if (!doors.length || doors.some(safe)) continue; const x = doors[0], p = picks[x.id]; p.temper = deal(dies(x.id), defOf(p.id), comp(p, x.id), Object.assign({ soft: true }, o), new Set(l.filter(y => y !== x).map(y => picks[y.id].temper))); } }
  // on the road: only what makes sense there, and nothing that could keep you from the one who sells Health
  function road(S, p, offers, o) { const at = (o && o.at) || [], alone = at.includes('lone'), r = dice(mix32(mix32(S.g.seed, S.g.n), hash('temper ' + p.id)));
    return deal(r, defOf(p.id), offers, { new4: true /* EXPANSION 4D */, two: !alone, realm: !!X6.temper, soft: !!(o && o.heal), may: id => !notHere(id) /* EXPANSION 6a */ && !(TU(id).stall && !alone) }, new Set()); }

  // ---- offers that need more than a line of effects: why one cannot be taken now, and what its number is now ----
  const law = (o, id) => (o.fx || []).find(e => e[0] === 'law' && e[1] === id), per = (S, a) => a.of === 'any' ? deck(S).filter(K => K.type === 'burden').length : S.me.deck.filter(c => c.id === a.of).length;
  const leaves = S => S.me.followers.filter(f => !(D.followers[f] || {}).stays), low = (S, up) => Object.keys(api.ATTRS || {}).filter(a => a !== up && (S.me.attr[a] || 0) > 0);
  function idle(S, o) { if (law(o, 'kbehind') && !(api.hunter && api.hunter(S))) return 'You have heard of nobody who is after you.'; if (law(o, 'kcopy') && !S.me.deck.some(c => fits(S, c, { why: 'kcopy', tier: law(o, 'kcopy')[2].tier }))) return 'You have no card that can be copied.';
    if (law(o, 'kless') && !low(S, law(o, 'kless')[2].up).length) return 'You have no other attribute to give.'; if ((o.fx || []).some(e => e[0] === 'dismiss') && !leaves(S).length) return 'You have no follower who can leave you.'; return null; }
  const live = (S, o) => { const e = law(o, 'kper'); if (e) { const n = per(S, e[2]); return `Now [+${n * (e[2].heal || e[2].coin)}]`; } return null; };
  function payOf(S, pay) { if (pay.k === 'follower') return { k: 'follower', text: '1 follower of yours', off: leaves(S).length ? null : 'You have no follower who can leave you.' };
    if (pay.k === 'gear') return { k: 'gear', text: '1 piece of gear', off: Object.keys(S.me.gear).length ? null : 'You have no gear.' };
    if (pay.k === 'purse') return { k: 'coin', text: `All your coin: ${S.me.coin}`, off: S.me.coin >= pay.least ? null : `You need at least ${pay.least} coin.` }; return null; }
  // a second one of a card: Commons and Uncommons, no Burden, nothing that hangs on gear, a follower or a promise
  const fits = (S, c, X) => { const K = Fight.def(c); return K.type !== 'burden' && !c.bound && !c.errand && (K.tier || 0) <= X.tier && K.school !== 'trophy' && K.kind !== 'trophy' && !api.fullOf(S, c.id); };
  function pickCard(S, i) { const X = S.modal; if (!X || X.kind !== 'deck' || X.why !== 'kcopy' || i == null) return null; const c = S.me.deck[i]; if (!c || !fits(S, c, X)) return false; S.me.deck.push(c.up ? { id: c.id, up: true } : { id: c.id }); S.stats.cards++; S.note = [{ k: 'card', id: c.id, up: !!c.up }]; S.last = { sheet: 'deck', why: 'kcopy', id: c.id }; S.picked = { id: c.id, up: !!c.up }; E.advance(S); return true; }

  const DE = E.DEEDS, event = (S, title, text, options) => E.push(S, { kind: 'event', title, text, options });
  Object.assign(DE, {
    kprep(S, out, a) { keep(S).prep.push(Object.assign({}, a)); out.push({ say: a.bet ? 'The bet stands for your next fight.' : a.heal ? `The bread lasts for ${a.n} won fights.` : a.n === 1 ? 'It holds for your next fight.' : `It holds for your next ${a.n} fights.` }); },
    kper(S, out, a) { const n = per(S, a); if (a.heal) E.apply(S, [['heal', n * a.heal]], out); if (a.coin) E.apply(S, [['coin', n * a.coin]], out); },
    kword(S, out, n) { keep(S).word = { at: here(S), d: today(S), pct: n }; out.push({ say: `Every keeper in this town asks ${n}% less today.` }); },
    kstake(S, out, most) { const n = Math.min(most, S.me.coin); E.apply(S, [['coin', Fight.rand(S) < .5 ? n : -n]], out); },
    kdole(S, out, n) { if (S.me.coin >= n) E.apply(S, [['burden', 'guilt', 1]], out); },
    klose(S, out) { const l = S.me.deck.filter(c => Fight.def(c).type !== 'burden' && !c.bound && !c.errand); if (l.length < 2) return; const c = l[Math.floor(Fight.rand(S) * l.length)]; S.me.deck.splice(S.me.deck.indexOf(c), 1); out.push({ k: 'lost', id: c.id, up: !!c.up }); },
    krenown(S, out, n) { if (api.fame) api.fame(S, n, n > 0 ? 'a name on a wall, and a story to it' : 'a story about you', out); },
    kbehind(S, out, n) { behind(S, n, out); },
    kahead(S, out) { const G = S.g; if (!G) return; if ((G.scout || 0) < G.n) out.push({ say: 'You know now what waits on the hidden steps of this stretch.' }); G.scout = Math.max(G.scout || 0, G.n); },
    kless(S, out, a) { const l = low(S, a.up); if (!l.length) return; E.apply(S, [['attr', a.up, 1]], out); event(S, 'The other foot', 'Choose 1 attribute. It falls by 1.', l.map(k => ({ label: api.ATTRS[k], hint: `You have ${S.me.attr[k]}.`, fx: [['attr', k, -1]] }))); },
    kmelt(S, out) { const l = Object.values(S.me.gear); if (l.length) event(S, 'Melted down', 'Choose 1 piece of your gear. You lose it, and get half its price in coin.', l.map(id => ({ label: D.gear[id].name, hint: `You get ${Math.floor(api.gearPrice(id) / 2)} coin.`, fx: [['law', 'kmelted', id]] }))); },
    kmelted(S, out, id) { if (E.loseGear(S, id, out)) E.apply(S, [['coin', Math.floor(api.gearPrice(id) / 2)]], out); },
    kcopy(S, out, a) { E.push(S, { kind: 'deck', why: 'kcopy', n: 1, tier: a.tier, title: 'Choose 1 card. A second one like it joins your deck', must: false }); } });
  for (const k of ['kprep', 'kper', 'kstake', 'kdole', 'klose', 'kahead', 'kless', 'kmelt', 'kmelted', 'kcopy']) DE[k].road = true;

  // ---- what holds in your next fights ----
  function terms(S, n, t) { const l = kept(S).prep; if (!l || !l.length || n.type === 'camp') return t; for (const x of l) for (const k in x.terms || {}) t[k] = k === 'foresee' || k === 'idle' ? Math.max(t[k] || 0, x.terms[k]) : k === 'hand' ? x.terms[k] : (t[k] || 0) + x.terms[k]; return t; }
  function after(S, won, camp, out) { const k = (S.map || S.g).keep; if (camp || !k || !k.prep || !k.prep.length) return; const l = k.prep; k.prep = [];
    for (const x of l) { if (x.bet) { const ok = won && S.me.body * 2 >= S.me.max; out.push({ say: ok ? `The bet is won: ${x.bet} coin.` : 'The bet is lost.', good: ok || undefined }); if (ok) E.apply(S, [['coin', x.bet]], out); continue; } if (x.heal) { if (won) E.apply(S, [['heal', x.heal]], out); else { k.prep.push(x); continue; } } if (x.n > 1) k.prep.push(Object.assign({}, x, { n: x.n - 1 })); } }

  // what is bought from a slow keeper: what it costs beside coin is paid now, what it gives comes after your next won fight
  const isCost = e => (['body', 'nerve', 'coin', 'max', 'nerveMax'].includes(e[0]) && e[1] < 0) || e[0] === 'burden' || e[0] === 'errand' || e[0] === 'dismiss' || (e[0] === 'law' && ['kprep', 'klater'].includes(e[1]));
  const later = (S, X, raw, kp) => !!kp && !raw.staple && temperOf(S, X, kp) === 'slow' && !fare(S);
  const delayed = fx => { const now = fx.filter(isCost), then = fx.filter(e => !isCost(e)); return then.length ? now.concat([['law', 'klater', { n: 1, fx: then }]]) : now; };

  return { MARK, pctOf, shifts, gift, limit, mark, way, take, bought, enter, gone, moved, settle, road, now, live, idle, payOf, fits, pickCard, terms, after, later, delayed, temperOf, workOne /* EXPANSION 4D */ };
}

const api = { attach, OLD, MARK };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.X3K = api;
})(typeof self !== 'undefined' ? self : this);
