// Keepers with a character, the week, the day of a town, and strangers (keepers.js, data/keepers.js, data/days.js, data/strangers.js).
// Run: node play/game/keepers.test.js [worlds]      (40 worlds for the safeguard where no number is given)
//  1. The data is whole: every keeper, day and stranger has what a sheet shows, and no keeper shows more than five offers.
//  2. The same seed and place give the same keeper: in a second run, on a second visit, and in a run read back from its save.
//  3. The safeguard, over many worlds: where a place sold Health for coin, it still does; where a town sold an upgrade or a removal for coin, it still does.
//  4. Every offer of every keeper can be read by gives() before it is taken, and can be paid; nothing throws and no sheet is stuck.
//  5. Each new kind of price does what it says: a trophy, a card, fresh news, a Debt, a promise, free for the favoured and for the guiltless, a price that
//     follows your Wounds, a ware at a cut with its risk, what comes after fights, an upgrade that wears off, Favour moved, the temper, the second visit.
//  6. The week: seven days, one holy day all share, a market day for every town that is never the holy day, and prices that follow both.
//  7. Every day and every stranger opens on the town's own sheet and closes: its choice can be read and taken once, and the way out stays.
//  8. A saved run from before there were keepers loads and plays on.
//  9. Two places next to each other seldom have the same person for the same trade; and a run begun before that rule (no S.map.folk) keeps the people it had.
'use strict';
const assert = require('assert'), X = require('./fight.js'), R = require('./run.js'); require('./data/index.js'); const sim = require('./sim.js'); sim.onMap();
const WORLDS = +process.argv[2] || +process.env.WORLDS || 40, HERO = 'sergeant', K = R.D.keepers, DAYS = R.D.days, STR = R.D.strangers;
let bad = 0, done = 0; const say = (ok, what, more) => { done++; if (!ok) bad++; console.log((ok ? 'ok   ' : 'BAD  ') + what + (ok || more == null ? '' : '  → ' + more)); };
const KINDS = ['need', 'coin', 'body', 'max', 'nerve', 'nerveMax', 'attr', 'card', 'cards', 'remove', 'upgrade', 'edition', 'hold', 'burden', 'mend', 'gear', 'gears', 'follower', 'dismiss', 'unfollow', 'trait', 'untrait', 'schools', 'school', 'fight', 'chance', 'test', 'pick', 'carry', 'law', 'reveal', 'errand', 'favour', 'heal', 'sight', 'rumor', 'uncursed'];
const TROPHY = [1, 2, 3].map(t => Object.values(X.CARDS).filter(c => c.school === 'trophy' && c.tier === t).map(c => c.id)), isTrophy = c => X.def(c).school === 'trophy';
const count = (S, f) => S.me.deck.filter(f).length, has = (S, id) => count(S, c => c.id === id);

// A trouble of the land can shut a town (troubles.js). gate: whether the site can be entered on this day; whenOpen: goes on to the first day on which it can.
const gate = (S, id) => !(R.Troubles && R.Troubles.closed(S, id)), whenOpen = (S, id) => { for (let d = 0; d < 120 && !gate(S, id); d++) S.map.day++; return S; };
// ---- walking: to the sheet of a place, and through whatever a choice lays ----
let rs = 1; const rnd = () => { rs = (rs * 1103515245 + 12345) & 0x7fffffff; return rs / 0x7fffffff; };
const clear = S => { S.modal = null; S.queue = []; S.map.busy = null; S.pending = null; S.fight = null; S.note = null; };
function step(S) { const M = S.modal; if (S.fight) return sim.runStep(S, rnd, 'plain'); if (!M) return false;
  if (M.kind === 'event') { const ok = M.options.map((o, i) => i).filter(i => !M.options[i].off && !R.lack(S, M.options[i])); return R.choose(S, ok[ok.length - 1]); }
  if (M.kind === 'cards') return R.takeCard(S, M.cards.length ? 0 : null); if (M.kind === 'gear') return (M.ids.length && R.takeGear(S, 0)) || R.takeGear(S, null);
  if (M.kind === 'deck') { const i = S.me.deck.findIndex(c => R.eligible(S, c)); return R.pickCard(S, i < 0 ? null : i); } if (M.kind === 'doors') return R.door(S, 0);
  return R.next(S); }
const until = (S, there, most) => { for (let i = 0; i < (most || 300) && !S.over && !there(S); i++) step(S); return !S.over && there(S); };
const atSheet = S => !S.fight && !!S.modal && (S.modal.kind === 'town' || S.modal.kind === 'shop');
function toSheet(S, id) { clear(S); R.jump(S, id, true); if (!S.modal && !S.fight) R.visit(S);   // a place one has been to before is entered again
  for (let i = 0; i < 200 && !S.over && !atSheet(S); i++) { if (S.fight && !S.fight.done) S.me.body = S.me.max; step(S); }   // a choice on the way may set off a fight, which is fought before the town opens; this traveller lives through it
  return atSheet(S) ? S.modal : null; }
// a town on a day like any other, with nobody passing through: the sheet is laid again without them
function plainDay(S, day, stranger) { const X = S.modal; if (!X || X.kind !== 'town') return X; R.next(S); until(S, T => !T.fight && !T.modal, 60); R.townSet(S, X.site, day || null, stranger || null); R.visit(S); until(S, atSheet, 60); return S.modal; }
function toKeeper(S, site, sid) { let M = toSheet(S, site); if (!M) return null; if (M.kind === 'town') { M = plainDay(S); if (!M || M.kind !== 'town') return null; R.shop(S, M.shops.findIndex(x => x.id === sid)); } return S.modal && S.modal.keeper ? S.modal : null; }
// a traveller who can pay anything: `hale` for what costs Health or Nerve or asks for Guilt, and hurt for what heals
function ready(S, hale) { const m = S.me; for (const id of ['load_grain', 'load_physic', 'load_arms']) if (!m.deck.some(c => c.id === id)) m.deck.push({ id });   // a keeper may ask a load (deeds.js)
  m.coin = 400; m.max = Math.max(m.max, 40); m.body = hale ? m.max - 4 : 6; m.nerveMax = Math.max(m.nerveMax, 3); m.nerve = hale ? m.nerveMax : 0; m.deck = m.deck.filter(c => c.id !== 'guilt');
  for (const l of TROPHY) m.deck.push({ id: l[0] }, { id: l[1] }); m.deck.push({ id: 'wound' }, { id: 'wound' }, { id: 'dread' }, { id: 'doubt' }); if (hale) m.deck.push({ id: 'guilt' }, { id: 'debt' }); S.stats.bosses = Math.max(1, S.stats.bosses || 0); S.stats.slain = Math.max(1, S.stats.slain || 0); if (!m.deck.some(c => c.up)) { const c = m.deck.find(c => R.upgradable(c)); if (c) c.up = true; }   // a lord beaten, somebody slain, a card upgraded: EXPANSION 4D asks for them
  R.townSet(S, S.map.at, null, null); S.map.keep.news = { from: null, day: S.map.day }; S.map.errands = []; return S; }
const copy = S => JSON.parse(JSON.stringify(S)), lab = o => o.label || o.ware + ':' + (o.pay ? o.pay.k : '') + (o.cut || '');
const readable = l => Array.isArray(l) && l.every(it => it && it.k !== 'unknown' && KINDS.includes(it.k) && typeof it.text === 'string' && (it.text || it.k === 'law') && !/\bBody\b/.test(it.text));
const sitesOf = S => R.world(S).sites.filter(s => s.kind === 'town' || s.kind === 'service');
const win = S => { const at = R.world(S).sites[S.map.at], near = R.world(S).sites.filter(s => s.kind === 'fight' && !S.map.done[s.id]).sort((a, b) => Math.hypot(a.x - at.x, a.y - at.y) - Math.hypot(b.x - at.x, b.y - at.y));
  for (const f of near.slice(0, 20)) { clear(S); R.jump(S, f.id, true); for (let n = 0; !S.fight && S.modal && n < 20; n++) { if (S.modal.kind === 'event' && S.modal.options) R.choose(S, S.modal.options.length - 1); else if (!R.next(S)) break; } if (!S.fight) continue;
    S.fight.foe.body = 0; S.fight.done = 'slain'; R.fightOver(S); const told = [S.modal].concat(S.queue).filter(m => m && m.out).flatMap(m => m.out).concat(S.note || []).map(x => x.say || x.text || '').join(' | '); until(S, T => !T.fight && !T.modal, 60); return told; } return null; };

// ---- 1. the data ----
{ const ids = l => l.map(x => x.id), uniq = l => new Set(l).size === l.length, T = Object.keys(K.TEMPERS), WANTS = ['coin', 'trophy', 'card', 'health', 'nerve', 'debt', 'promise', 'news', 'favour', 'free'];
  say(K.KEEPERS.length >= 40 && uniq(ids(K.KEEPERS)), `about forty keepers, each once (${K.KEEPERS.length})`);
  say(DAYS.DAYS.length >= 40 && uniq(ids(DAYS.DAYS)) && DAYS.WEEK.days.length === 7, `about forty days of a town, each once (${DAYS.DAYS.length}), in a week of seven`);
  say(STR.STRANGERS.length >= 30 && uniq(ids(STR.STRANGERS)), `about thirty strangers, each once (${STR.STRANGERS.length})`);
  const lacks = []; for (const k of K.KEEPERS) { const Tr = K.TRADES[k.sort];
    if (!Tr || !k.title || !k.line || !k.pic || !k.twist || !k.wants || !WANTS.includes(k.want) || !(k.tempers || []).length || !k.tempers.every(t => T.includes(t)) || !k.own || !k.own.label) lacks.push(k.id + ': a field');
    for (const id of (k.always || []).concat(k.from || [])) if (!Tr.offers[id]) lacks.push(`${k.id}: no offer ${id} in the trade`);
    const most = (k.always || []).length + (k.menu || []).length + Math.min(k.n || 0, (k.from || []).length) + 1; if (most > 5 || most < 3) lacks.push(`${k.id}: ${most} offers`); }
  say(!lacks.length, 'every keeper has a title, a line, a picture, a want, a temper, a twist and one offer of their own, and shows three to five offers', lacks.join('; '));
  const owns = K.KEEPERS.map(k => k.own.label); say(uniq(owns), 'the offer nobody else has is nobody else’s', owns.filter((l, i) => owns.indexOf(l) !== i).join(', '));
  const lines = K.KEEPERS.map(k => k.line).concat(STR.STRANGERS.map(s => s.line), DAYS.DAYS.map(d => d.line)); say(uniq(lines), 'no line stands twice', lines.filter((l, i) => lines.indexOf(l) !== i).join(' | '));
  const dl = DAYS.DAYS.filter(d => !d.name || !d.line || !(d.does || d.offer || d.prices)).map(d => d.id); say(!dl.length, 'every day has a name, one line, and changes a price or adds a choice', dl.join(', '));
  const sl = STR.STRANGERS.filter(s => !s.title || !s.line || !s.pic || !s.offer || !s.offer.label || !s.offer.text).map(s => s.id); say(!sl.length, 'every stranger has a title, one line, a picture and one offer', sl.join(', '));
  const known = DAYS.DAYS.filter(d => d.known).map(d => d.id).sort().join(); say(known === 'holy,market', 'the days known ahead are the market day and the holy day', known); }

// ---- 2. the same seed and place give the same keeper ----
{ const A = R.newRun(11, HERO, {}), B = R.newRun(11, 'crone', {}), C = R.newRun(12, HERO, {}), all = S => sitesOf(S).map(s => { const st = R.staples(S, s.id); return Object.keys(st.keepers).map(sid => { const k = R.keeperAt(S, s.id, sid); return [s.id, sid, k.id, k.name, k.temper, R.menuOf(S, s.id, sid).map(lab).join('/')].join(':'); }).join(','); }).join(';');
  const a = all(A); say(a.length > 2000 && a === all(B), 'a second run of the same seed, as another character, finds the same keepers with the same menus');
  say(a !== all(C), 'another seed deals other keepers'); say(a === all(copy(A)), 'a run read back from its save finds the same keepers');
  const town = sitesOf(A).find(s => s.kind === 'town' && Object.keys(R.staples(A, s.id).keepers).length >= 2), sid = Object.keys(R.staples(A, town.id).keepers)[0];
  let M = toKeeper(A, town.id, sid); const first = M && [M.keeper.name, M.keeper.temper, M.offers.map(lab).join('/')].join(' : '); say(!!M && !M.keeper.known, 'a keeper’s sheet opens under the keeper’s name', first);
  ready(A); const j = R.offersOf(A).findIndex(o => !o.off && o.price > 0 && !o.cost), p1 = j >= 0 ? R.offersOf(A)[j].price : 0; say(j >= 0 && R.buy(A, j), 'something is bought there for coin'); until(A, T => T.modal && T.modal.kind === 'shop', 60);
  R.next(A); R.next(A); clear(A); A.map.day += 2; const S2 = copy(A); M = toKeeper(S2, town.id, sid); const second = M && [M.keeper.name, M.keeper.temper, M.offers.map(lab).join('/')].join(' : ');
  say(first === second, 'a second visit, two days later and from a save, finds the same person with the same menu', first + '  ||  ' + second);
  say(!!M && M.keeper.known, 'and the keeper knows a traveller who paid there before'); }

// ---- 3. the safeguard over many worlds ----
{ let sites = 0, lack = [], most = 0, kept = 0; const met = {}, twins = [];
  for (let seed = 1; seed <= WORLDS; seed++) { const S = R.newRun(seed, HERO, {});
    for (const s of sitesOf(S)) { const st = R.staples(S, s.id), shops = (R.dealt(S, s.id) || {}).shops || [], base = new Set(shops.flatMap(x => ((R.D.services[x.id] || {}).offers || []).map(R.plainOf).filter(Boolean))); sites++;
      const now = new Set(shops.flatMap(x => (R.menuOf(S, s.id, x.id) || (R.D.services[x.id] || {}).offers || []).map(R.plainOf).filter(Boolean)));
      if (base.has('heal') && !now.has('heal')) lack.push(`world ${seed}, ${s.name || s.id}: no Health for coin`); if (s.kind === 'town' && base.has('work') && !now.has('work')) lack.push(`world ${seed}, ${s.name || s.id}: no upgrade or removal for coin`);
      for (const [sid, kid] of Object.entries(st.keepers)) { kept++; met[kid] = (met[kid] || 0) + 1; most = Math.max(most, R.menuOf(S, s.id, sid).length); }
      const names = Object.keys(st.keepers).map(sid => R.keeperAt(S, s.id, sid).name.split(' the ')[0]); if (new Set(names).size < names.length) twins.push(`world ${seed}, ${s.name || s.id}: ${names.join(', ')}`); } }
  say(!lack.length, `${WORLDS} worlds, ${sites} places: wherever Health was sold for coin it still is, and every town that sold an upgrade or a removal for coin still does`, lack.slice(0, 6).join('; ') + (lack.length > 6 ? ` … ${lack.length} in all` : ''));
  say(most <= 5, 'no keeper offers more than five things', String(most)); say(!twins.length, 'no two keepers of one place share a given name', twins.slice(0, 5).join('; ')); let never = K.KEEPERS.filter(k => !met[k.id]).map(k => k.id);
  // the rarest stand less than twice in a world: whoever is missing is looked for in a few worlds more
  for (let seed = WORLDS + 1; never.length && seed <= WORLDS + 14; seed++) { const S = R.newRun(seed, HERO, {}); for (const s of sitesOf(S)) for (const kid of Object.values(R.staples(S, s.id).keepers)) met[kid] = (met[kid] || 0) + 1; never = never.filter(id => !met[id]); }
  say(!never.length, `every keeper is met somewhere (${kept} keepers dealt)`, never.join(', '));
  // the same on the sheets themselves, as a traveller finds them on the day of arrival, in three worlds: a plain offer costs coin and nothing else
  let seen = 0, shut = 0; const miss = [];
  for (let seed = 1; seed <= 3; seed++) { const S0 = R.newRun(seed, HERO, {}); for (const s of sitesOf(S0)) { const shops = (R.dealt(S0, s.id) || {}).shops || [], base = new Set(shops.flatMap(x => ((R.D.services[x.id] || {}).offers || []).map(R.plainOf).filter(Boolean))); if (!base.size) continue;
      const S = R.newRun(seed, HERO, {}); S.map.day += s.id % 9; if (!gate(S, s.id)) { shut++; continue; } const M = toSheet(S, s.id); if (!M) { miss.push(`world ${seed}, ${s.name || s.id}: no sheet`); continue; } const got = new Set(); seen++; if (R.law(S).fare) continue;
      const look = () => { const raw = S.modal.offers, off = R.offersOf(S); if (S.modal.keeper && off.length > 5) miss.push(`world ${seed}, ${s.name || s.id}: ${off.length} offers`); off.forEach((o, j) => { const k = R.plainOf(raw[j]); if (k && ((o.price > 0 && !o.cost) || (o.cost && o.cost.k === 'free'))) got.add(k); }); };   // for coin, or for nothing to one who is let off
      if (M.kind === 'shop') look(); else M.shops.forEach((x, j) => { if (!R.D.services[x.id]) return; R.shop(S, j); look(); R.next(S); });
      if (base.has('heal') && !got.has('heal')) miss.push(`world ${seed}, ${s.name || s.id}: no Health for coin on the sheets`); if (s.kind === 'town' && base.has('work') && !got.has('work')) miss.push(`world ${seed}, ${s.name || s.id}: no upgrade or removal for coin on the sheets`); } }
  say(!miss.length && seen > 300, `the same on the sheets as they are laid, on whatever day one arrives (${seen} places; ${shut} more had their gate shut by a trouble)`, miss.slice(0, 6).join('; ') + (miss.length > 6 ? ` … ${miss.length} in all` : '')); }

// ---- 4. every offer of every keeper is read and paid; 5. each new kind of price ----
const PROVED = {}, prove = k => { PROVED[k] = (PROVED[k] || 0) + 1; };
{ const want = {}; for (const k of K.KEEPERS) { const T = K.TRADES[k.sort].offers; want[k.id] = new Set((k.always || []).concat(k.from || []).map(id => T[id]).concat(k.menu || [], [k.own]).map(lab)); }
  const total = Object.values(want).reduce((a, s) => a + s.size, 0), wrong = [], risk = { guilt: 0, none: 0 }; let paid = 0, read = 0;
  const lawOf = (raw, id) => (raw.fx || []).find(e => e[0] === 'law' && e[1] === id);
  for (let seed = 1; seed <= 12 && Object.values(want).some(s => s.size); seed++) { const S0 = R.newRun(seed, HERO, {});
    for (const s of sitesOf(S0)) for (const [sid, kid] of Object.entries(R.staples(S0, s.id).keepers)) { if (!R.menuOf(S0, s.id, sid).some(o => want[kid].has(lab(o)))) continue;
      const S = whenOpen(R.newRun(seed, HERO, {}), s.id), M = toKeeper(S, s.id, sid); if (!M || M.keeper.id !== kid) { wrong.push(`${kid} in world ${seed}: the sheet did not open`); continue; } if (R.law(S).fare) continue;
      // ---- EXPANSION 3K (added lines): the offers are paid at a fair keeper's (x3k.test.js has the other tempers), by one with a follower, a piece of gear, and somebody at the heels ----
      M.keeper.temper = 'fair'; if (!S.me.followers.length) S.me.followers.push(Object.keys(R.D.followers).find(f => !R.D.followers[f].stays)); if (!Object.keys(S.me.gear).length) { const g = Object.keys(R.D.gear).find(g => R.D.gear[g].tier === 1); S.me.gear[R.D.gear[g].slot] = g; }
      S.map.ways = Object.assign({ how: null, h: null, o: [], q: 0, l: [], c: [], b: {}, n: [] }, S.map.ways); if (!S.map.ways.h) S.map.ways.h = { i: R.D.ways.HUNTERS.find(h => !h.never).id, c: Object.keys(R.D.ways.CAUSES)[0], s: s.id, g: 6, d: S.map.day, k: S.map.day };
      const saves = [JSON.stringify(ready(copy(S), false)), JSON.stringify(ready(copy(S), true))];
      for (let j = 0; j < M.offers.length; j++) { const L = lab(M.offers[j]), who = `${kid} | ${L}`; if (!want[kid].has(L)) continue; let T = null, o = null;
        for (const save of saves) { T = JSON.parse(save); o = R.offersOf(T)[j]; if (!o.off) break; } const raw = T.modal.offers[j], items = R.gives(T, o); read++;
        if (!readable(items) || !readable(R.gives(T, o, { veil: true }))) { wrong.push(`${who}: gives() cannot read it`); continue; } if (o.off) { wrong.push(`${who}: cannot be paid (${o.off})`); continue; }
        if (!(o.price > 0) && !o.cost && !(raw.fx || []).some(e => ['body', 'nerve', 'max', 'coin', 'burden', 'errand', 'chance'].includes(e[0])) && !raw.free && !/^Costs no \*\*coin\*\*/.test(raw.text || '')) wrong.push(`${who}: costs nothing and does not say so`);
        const was = { coin: T.me.coin, trophies: count(T, isTrophy), ids: T.me.deck.map(c => c.id), debt: has(T, 'debt'), promise: has(T, 'promise'), guilt: has(T, 'guilt'), errands: T.map.errands.length, later: (T.map.keep.later || []).length, fav: (R.favourOf(T) || {}).n };
        // the price, before it is paid: the temper, the second visit, Favour, Guilt, Wounds
        const priced = (f, U = copy(T)) => { f(U); return R.offersOf(U)[j]; };
        if (raw.price >= 10 && !raw.staple && !raw.pay && !raw.free && !raw.ware) { const g = priced(U => { U.modal.keeper.temper = 'grasping'; }).price, f = priced(U => { U.modal.keeper.temper = 'fair'; }).price, op = priced(U => { U.modal.keeper.temper = 'open'; }).price;
          if (!(g > f && f > op)) wrong.push(`${who}: the temper does not move the price (${g}, ${f}, ${op})`); else prove('temper');
          const kn = priced(U => { U.modal.keeper.temper = 'fair'; U.map.keep.paid[U.modal.key] = U.map.day - 1; }).price, kg = priced(U => { U.modal.keeper.temper = 'grasping'; U.map.keep.paid[U.modal.key] = U.map.day - 1; }).price;
          if (!(kn < f && kg === g)) wrong.push(`${who}: a second visit does not move the price as it should (${f} to ${kn}; grasping ${g} to ${kg})`); else prove('known'); }
        if (raw.free === 'guiltless') { const a = priced(U => { U.me.deck = U.me.deck.filter(c => c.id !== 'guilt'); }), b = priced(U => { U.me.deck.push({ id: 'guilt' }); }); if (!(a.price === 0 && a.cost && a.cost.k === 'free' && b.price > 0 && !b.cost)) wrong.push(`${who}: not free to the guiltless alone (${a.price}, ${b.price})`); else prove('free to the guiltless'); }
        if (raw.free === 'favour') { const rid = R.favourOf(T).realm, a = priced(U => { U.map.favour = Object.assign(U.map.favour || {}, { [rid]: R.FAVOUR.good }); }), b = priced(U => { U.map.favour = Object.assign(U.map.favour || {}, { [rid]: 0 }); }); if (!(a.price === 0 && a.cost && a.cost.k === 'free' && b.price > 0 && !b.cost)) wrong.push(`${who}: not free to the favoured alone (${a.price}, ${b.price})`); else prove('free to the favoured'); }
        if (raw.scale) { const a = priced(U => { U.me.deck = U.me.deck.filter(c => c.id !== 'wound'); }).price, b = priced(U => { U.me.deck.push({ id: 'wound' }); }).price; if (!(b < a || a <= raw.scale.min * 1.2 + 1)) wrong.push(`${who}: the price does not follow your Wounds (${a}, ${b})`); else if (b < a) prove('a price that follows your Wounds'); }
        if (raw.pay && raw.pay.k === 'news') { const a = priced(U => { U.map.keep.news = null; }); if (!a.off) wrong.push(`${who}: sold for news to one who has none`); }
        if (raw.pay && raw.pay.k === 'trophy') { const a = priced(U => { U.me.deck = U.me.deck.filter(c => !isTrophy(c)); }); if (!a.off) wrong.push(`${who}: sold for a trophy to one who has none`); }
        if (raw.pay && raw.pay.k !== 'purse') { if (!o.cost || !o.cost.text || !o.cost.k) wrong.push(`${who}: the price is not shown before the choice`); const a = priced(U => { U.me.coin = 0; }); if (o.price || a.price || /coin/i.test(a.off || '')) wrong.push(`${who}: asks coin as well (${o.price}, ${a.off})`); else prove('no coin beside another price'); }
        { const loss = (raw.fx || []).find(e => (e[0] === 'body' || e[0] === 'nerve') && e[1] < 0); if (loss && !o.price && !raw.pay && !(o.cost && o.cost.k === 'free')) { if (!(o.cost && o.cost.k === (loss[0] === 'body' ? 'health' : 'nerve') && o.cost.text.startsWith(String(-loss[1])))) wrong.push(`${who}: the Health or Nerve it asks does not stand where the price stands`); else prove('Health or Nerve as the price'); } }
        let ok = false; try { ok = R.buy(T, j); until(T, U => !U.fight && U.modal && U.modal.kind === 'shop', 400); } catch (e) { wrong.push(`${who}: throws (${e.message})`); continue; }
        if (!ok) { wrong.push(`${who}: was not sold`); continue; } if (T.over) { wrong.push(`${who}: the run ended`); continue; } if (!(T.modal && T.modal.kind === 'shop' && T.modal.keeper)) { wrong.push(`${who}: the sheet is stuck at ${T.modal && T.modal.kind}`); continue; }
        paid++; want[kid].delete(L); const k = raw.pay && raw.pay.k, gone = was.ids.slice(); for (const c of T.me.deck) { const i = gone.indexOf(c.id); if (i >= 0) gone.splice(i, 1); }
        if (k === 'trophy') { if (count(T, isTrophy) !== was.trophies - 1 || T.me.coin < was.coin) wrong.push(`${who}: a trophy was not what it cost`); else prove('a trophy'); }
        if (k === 'card') { if (gone.length < 1 || T.me.coin < was.coin) wrong.push(`${who}: a card was not what it cost`); else prove('a card of your deck'); }
        if (k === 'load') { if (count(T, c => X.CARDS[c.id].load) !== 2 || T.me.coin < was.coin) wrong.push(`${who}: a load was not what it cost`); else prove('a load'); }
        if (k === 'news') { if (T.map.keep.news && !lawOf(raw, 'knews')) wrong.push(`${who}: the news was not spent`); else prove('fresh news'); }
        if (k === 'debt') { if (has(T, 'debt') !== was.debt + 1) wrong.push(`${who}: no Debt was taken on`); else prove('a Debt taken on'); }
        if (k === 'errand') { if (T.map.errands.length !== was.errands + 1 || has(T, 'promise') !== was.promise + 1) wrong.push(`${who}: no promise was taken on`); else prove('a promise'); }
        if (!k && o.price > 0 && T.me.coin > was.coin - o.price + 60) wrong.push(`${who}: the coin was not paid`);
        if (raw.risk) { risk[has(T, 'guilt') > was.guilt ? 'guilt' : 'none']++; if (raw.cut) prove('a ware at a cut'); }
        if (lawOf(raw, 'klater')) { if ((T.map.keep.later || []).length !== was.later + 1) wrong.push(`${who}: nothing is kept for later`); else prove('what comes after fights'); }
        if (lawOf(raw, 'kwear')) { if (!T.me.deck.some(c => c.up && c.wears > 0)) wrong.push(`${who}: no upgrade that wears off`); else prove('an upgrade that wears off'); }
        if (lawOf(raw, 'kfavour')) { const n = lawOf(raw, 'kfavour')[2], now = R.favourOf(T).n; if (now !== Math.max(R.FAVOUR.min, Math.min(R.FAVOUR.max, was.fav + n))) wrong.push(`${who}: Favour did not move by ${n}`); else prove('Favour moved'); }
        if (lawOf(raw, 'knews')) { if (!R.newsOf(T).fresh) wrong.push(`${who}: no news was given`); else prove('news given'); } } } }
  const left = Object.entries(want).filter(([, s]) => s.size).map(([k, s]) => `${k}: ${[...s].join(', ')}`);
  say(!wrong.length, `every offer of every keeper is read by gives() before it is taken (${read} read)`, [...new Set(wrong)].slice(0, 10).join('; ') + (wrong.length > 10 ? ` … ${wrong.length} in all` : ''));
  say(!left.length && paid >= total, `every offer of every keeper was paid at least once: ${total} offers of ${K.KEEPERS.length} keepers`, left.slice(0, 8).join('; '));
  // the risk of a ware at a cut, over many of them
  for (let seed = 1; seed <= 12 && risk.guilt + risk.none < 60; seed++) { const S0 = R.newRun(seed, HERO, {}); for (const s of sitesOf(S0)) for (const [sid, kid] of Object.entries(R.staples(S0, s.id).keepers)) { if (risk.guilt + risk.none >= 60 || !R.menuOf(S0, s.id, sid).some(o => o.risk)) continue;
      const S = whenOpen(R.newRun(seed, HERO, {}), s.id), M = toKeeper(S, s.id, sid); if (!M || R.law(S).fare) continue; ready(S, false); M.offers.forEach((raw, j) => { if (!raw.risk) return; const T = copy(S), g = has(T, 'guilt'), o = R.offersOf(T)[j]; T.seed = (T.seed + 7919 * (s.id * 7 + j + 1)) | 0; if (o.off || !R.buy(T, j)) return; until(T, U => !U.fight && U.modal && U.modal.kind === 'shop', 100); risk[has(T, 'guilt') > g ? 'guilt' : 'none']++; }); } }
  say(risk.guilt > 5 && risk.none > risk.guilt, 'a ware at a cut leaves Guilt about one time in three', JSON.stringify(risk)); if (risk.guilt && risk.none) prove('the risk of a cut ware');
  for (const k of ['a trophy', 'a card of your deck', 'fresh news', 'a Debt taken on', 'a promise', 'free to the favoured', 'free to the guiltless', 'a price that follows your Wounds', 'a ware at a cut', 'the risk of a cut ware', 'what comes after fights', 'an upgrade that wears off', 'Favour moved', 'news given', 'no coin beside another price', 'Health or Nerve as the price', 'temper', 'known'])
    say(PROVED[k] > 0, `a new kind of price holds: ${k} (${PROVED[k] || 0} times)`); }
// what comes later does come, and what wears off does wear off
{ const find = (S, f) => { for (const s of sitesOf(S)) for (const [sid, kid] of Object.entries(R.staples(S, s.id).keepers)) { const j = R.menuOf(S, s.id, sid).findIndex(f); if (j >= 0) return { site: s.id, sid, kid }; } return null; }, law = id => o => (o.fx || []).some(e => e[0] === 'law' && e[1] === id && (id !== 'klater' || (e[2].fx || []).some(x => x[0] === 'heal')));
  let S = R.newRun(5, HERO, {}), at = find(S, law('klater')), M = at && toKeeper(S, at.site, at.sid); ready(S); let j = M ? M.offers.findIndex(law('klater')) : -1;
  if (j < 0) say(false, 'a keeper sells Health that comes after fights'); else { const n = M.offers[j].fx.find(e => e[1] === 'klater')[2].n; R.buy(S, j); until(S, T => T.modal && T.modal.kind === 'shop', 60); R.next(S); R.next(S); const body = S.me.body, told = [];
    for (let i = 0; i < n - 1; i++) told.push(win(S)); const mid = S.me.body, left = S.map.keep.later.length; told.push(win(S));
    say(left === 1 && !S.map.keep.later.length && S.me.body > mid && /comes now/.test(told[n - 1] || ''), `Health bought for later comes after ${n} won fights, and the sheet of that fight says so`, JSON.stringify([body, mid, S.me.body, left, told])); }
  S = R.newRun(5, HERO, {}); at = find(S, law('kwear')); M = at && toKeeper(S, at.site, at.sid); ready(S); j = M ? M.offers.findIndex(law('kwear')) : -1;
  if (j < 0) say(false, 'a keeper sells an upgrade that wears off'); else { R.buy(S, j); until(S, T => T.modal && T.modal.kind === 'shop', 60); R.next(S); R.next(S); const c = S.me.deck.find(c => c.wears), n = c && c.wears; const told = []; for (let i = 0; i < n; i++) told.push(win(S));
    say(n === 6 && !c.up && !c.wears && /worn off/.test(told[n - 1] || '') && !/worn off/.test(told[n - 2] || ''), 'an upgrade that holds for 6 fights is gone after the sixth, and the sheet of that fight says so', JSON.stringify([n, c, told.slice(-2)])); } }

// ---- 6. the week ----
{ const S = R.newRun(21, HERO, {}), towns = sitesOf(S).filter(s => s.kind === 'town'), W = DAYS.WEEK, w0 = R.weekOf(S, towns[0].id), names = []; for (let i = 0; i < 7; i++) { names.push(R.weekOf(S, towns[0].id).name); S.map.day++; }
  say(new Set(names).size === 7 && R.weekOf(S, towns[0].id).name === w0.name, 'seven days, and the eighth is the first again', names.join(' '));
  const mk = towns.map(t => R.weekOf(S, t.id).market.n); say(mk.every(n => n !== W.holy && n >= 0 && n < 7) && new Set(mk).size >= 5, 'every town has a market day, never the holy day, and the towns differ', [...new Set(mk)].join(','));
  say(towns.every(t => R.weekOf(S, t.id).holyName === W.days[W.holy]) && sitesOf(S).filter(s => s.kind === 'service').every(s => R.weekOf(S, s.id).market === null), 'one holy day is shared by all, and a lone place has no market');
  // on its market day a town says so, and its traders ask less; on the holy day the shrines ask less
  const sorted = (S, sort) => sitesOf(S).find(s => s.kind === 'town' && Object.values(R.staples(S, s.id).keepers).some(k => K.KEEPERS.find(x => x.id === k).sort === sort) && !R.law(Object.assign(copy(S), { map: Object.assign(copy(S).map, { at: s.id }) })).fare);
  const shift = (sort, dayId, away) => { const T = R.newRun(21, HERO, {}), t = sorted(T, sort); if (!t) return 'no town with a ' + sort; T.map.day += away(T, t.id); const M = toSheet(T, t.id); if (!M || M.kind !== 'town') return 'no sheet'; if (!M.day || M.day.id !== dayId) return `the day is ${M.day && M.day.id}`;
    const j = M.shops.findIndex(x => x.sort === sort || (x.keeper && K.KEEPERS.find(k => k.id === x.keeper).sort === sort)); ready(T); R.shop(T, j); const off = R.offersOf(T).filter(o => o.usual != null && o.price < o.usual); return off.length ? null : 'no price is lower than usual: ' + R.offersOf(T).map(o => `${o.price}/${o.usual}`).join(' '); };
  // (the day is counted so that the travel to the town ends on it: the walk there is tried for each day of the week)
  const onDay = (sort, dayId, isIt) => { let why = null; for (let d = 0; d < 7; d++) { why = shift(sort, dayId, () => d); if (!why) return null; } return why; };
  say(!onDay('trader', 'market'), 'on its market day a town says so on its sheet, and its traders ask less than usual', onDay('trader', 'market'));
  say(!onDay('shrine', 'holy'), 'on the holy day a town says so on its sheet, and its shrine asks less than usual', onDay('shrine', 'holy'));
  const T = R.newRun(21, HERO, {}); R.jump(T, towns[0].id, false); const o = R.sight(T, towns[0].id); say(!!o && !!o.week && !!o.week.market && typeof o.week.market.away === 'number', 'the map knows a town’s market day ahead'); }

// ---- 7. every day and every stranger opens and closes ----
{ const wrong = [], n = Math.max(DAYS.DAYS.length, STR.STRANGERS.length); let took = 0, shown = 0; const S0 = R.newRun(31, HERO, {}), towns = sitesOf(S0).filter(s => s.kind === 'town');
  for (let i = 0; i < n * 2; i++) { const d = DAYS.DAYS[i % DAYS.DAYS.length], st = STR.STRANGERS[i % STR.STRANGERS.length], t = towns[(i * 7) % towns.length], who = `${d.id} and ${st.id} in ${t.name}`;
    try { const S = R.newRun(31, HERO, {}); let M = toSheet(S, t.id); if (!M || M.kind !== 'town') { wrong.push(`${who}: no town sheet`); continue; } ready(S, i >= n); M = plainDay(S, d.id, st.id);
      if (i >= n) { S.map.keep.news = { from: null, day: S.map.day }; if (!S.me.followers.some(f => !R.D.followers[f].stays)) S.me.followers.push(Object.keys(R.D.followers).find(f => !R.D.followers[f].stays && !S.me.followers.includes(f))); }   // EXPANSION 3K (added line): news from elsewhere, and somebody who can leave
      if (!M || M.kind !== 'town' || !M.day || M.day.id !== d.id || !M.day.line || !M.day.name) { wrong.push(`${who}: the day is not on the town’s sheet`); continue; }
      if (!M.stranger || M.stranger.id !== st.id) { if (st.offer.pay && st.offer.pay.k === 'errand' && !M.stranger) { /* a promise could not be dealt here: nobody stands there */ } else { wrong.push(`${who}: the stranger is not on the town’s sheet`); continue; } }
      shown++; if (S.queue.some(m => m && (m.day || m.stranger) && m !== M)) wrong.push(`${who}: a second sheet was laid`);
      for (const what of ['day', 'stranger']) { if (what === 'stranger' && i >= n) for (const id of ['dread', 'guilt', 'wound']) if (!has(S, id)) S.me.deck.push({ id });   // the day may have taken the last one
        const o = R.townOffer(S, what); if (what === 'day' ? !!d.offer !== !!o : !!M.stranger !== !!o) { wrong.push(`${who}: the ${what} has ${o ? 'a' : 'no'} choice`); continue; } if (!o) continue;
        if (!o.label || !o.text || !readable(o.items)) { wrong.push(`${who}: the choice of the ${what} cannot be read`); continue; } if (o.off) { if (i >= n) wrong.push(`${who}: the choice of the ${what} cannot be taken (${o.off})`); continue; }
        if (!R.townDo(S, what)) { wrong.push(`${who}: the choice of the ${what} was refused`); continue; } if (!until(S, T => !T.fight && T.modal && T.modal.kind === 'town', 400)) { wrong.push(`${who}: after the ${what}, ${S.over ? 'the run ended' : 'the sheet is stuck at ' + (S.modal && S.modal.kind)}`); break; }
        took++; const again = R.townOffer(S, what); if (!again || !again.taken || !again.off || R.townDo(S, what)) wrong.push(`${who}: the choice of the ${what} can be taken twice`); }
      if (S.over || !S.modal || S.modal.kind !== 'town') continue; const X = S.modal;
      X.shops.forEach((x, j) => { if (!R.D.services[x.id]) return; R.shop(S, j); if (!S.modal || S.modal.kind !== 'shop') { wrong.push(`${who}: ${x.name} does not open`); return; } R.offersOf(S).forEach(o => { if (!readable(R.gives(S, o))) wrong.push(`${who}: an offer of ${x.name} cannot be read`); }); R.next(S); if (S.modal !== X) wrong.push(`${who}: ${x.name} does not close`); });
      R.next(S); until(S, T => !T.fight && !T.modal, 60); if (S.modal || S.fight || !R.ways(S).length) wrong.push(`${who}: the town does not let go`);
      const k = S.map.keep; if (M.stranger && !(k.str[t.id] && k.str[t.id].gone)) wrong.push(`${who}: the stranger is still there after you left`); if (!R.newsOf(S, towns[(i * 7 + 1) % towns.length].id).fresh) wrong.push(`${who}: you carry no news out of the town`);
    } catch (e) { wrong.push(`${who}: throws (${e.message})`); } }
  say(!wrong.length, `every day and every stranger stands on the town’s own sheet, and the town lets go (${shown} towns)`, [...new Set(wrong)].slice(0, 10).join('; ') + (wrong.length > 10 ? ` … ${wrong.length} in all` : ''));
  say(took >= 60, `their choices were read and taken, each once (${took} taken)`);
  // how often: a stranger in about one town visit in four, a day by luck in about one in three (and the market and the holy day by the week)
  let v = 0, s = 0, luck = 0, kn = 0; const S = R.newRun(32, HERO, {}); for (let d = 0; d < 14; d++) { for (const t of towns.slice(0, 60)) { const T = copy(S); T.map.day += d; const M = toSheet(T, t.id); if (!M || M.kind !== 'town') continue; v++; if (M.stranger) s++; if (M.day) M.day.known ? kn++ : luck++; } }
  say(s / v > .17 && s / v < .33, `a stranger is met in about one town visit in four (${s} of ${v})`); say(kn / v > .2 && kn / v < .36 && luck / v > .12 && luck / v < .36, `a town has its market or the holy day two days in seven, and another day by luck (${kn} and ${luck} of ${v})`); }

// ---- 8. a saved run from before there were keepers ----
{ const data = { keepers: R.D.keepers, days: R.D.days, strangers: R.D.strangers }; let saves = [], err = null;
  R.use({ keepers: null, days: null, strangers: null });
  try { for (const seed of [41, 42, 43, 44, 45]) { const S = R.newRun(seed, HERO, {}); let r = seed; const rn = () => { r = (r * 1103515245 + 12345) & 0x7fffffff; return r / 0x7fffffff; }; let town = null, shop = null;
      for (let i = 0; i < 4000 && !S.over && !(town && shop); i++) { sim.runStep(S, rn, 'plain'); if (!S.fight && S.modal && S.modal.kind === 'town' && !town) town = JSON.stringify(S); if (!S.fight && S.modal && S.modal.kind === 'shop' && !shop) shop = JSON.stringify(S); }
      saves.push(town, shop, S.over ? null : JSON.stringify(S)); } } finally { R.use(data); }
  saves = saves.filter(Boolean); say(saves.length >= 6 && saves.every(s => !JSON.parse(s).map.keep && !/"keeper"|"week"/.test(s)), `runs were saved without keepers: at a town’s sheet, at a service’s sheet, and on the road (${saves.length})`);
  let moved = 0, towns = 0; for (const save of saves) { const S = JSON.parse(save); let r = 7; const rn = () => { r = (r * 1103515245 + 12345) & 0x7fffffff; return r / 0x7fffffff; };
    try { if (S.modal && S.modal.kind === 'shop') { R.offersOf(S).forEach(o => R.gives(S, o)); } if (S.modal && S.modal.kind === 'town') { R.townOffer(S, 'day'); R.townOffer(S, 'stranger'); }
      for (let i = 0; i < 1500 && !S.over; i++) { sim.runStep(S, rn, 'plain'); moved++; if (S.modal && S.modal.kind === 'town' && S.modal.week) towns++; } } catch (e) { err = e.message + ' ' + String(e.stack).split('\n')[1]; break; } }
  say(!err && moved > 1500 && towns > 0, 'each loads, plays on, and finds the week and the keepers at its next town', err || `${moved} steps, ${towns} town sheets`); }

// 9. A choice that sets off a fight: the fight comes at once, before the town, the shop, or whoever else was waiting, and these come back after the spoils.
{ const evs = Object.values(R.D.events).filter(e => (e.options || []).some(o => (o.fx || []).some(f => f[0] === 'fight'))), PLACE = ['town', 'shop', 'board', 'road']; let tried = 0; const wrong = [];
  for (const e of evs) for (let j = 0; j < e.options.length; j++) { if (!(e.options[j].fx || []).some(f => f[0] === 'fight')) continue; const S = R.newRun(31 + tried, HERO); if (!until(S, S => S.modal && S.modal.kind === 'town' && !S.pending, 900)) { const W = R.world ? R.world(S) : null; void W; }
    const town = S.modal && S.modal.kind === 'town' ? S.modal : { kind: 'town', site: S.map ? S.map.at : 0, services: [] }; S.me.coin = 200; S.me.body = S.me.max; S.queue = [town]; S.modal = null; S.pending = null; S.fight = null; const real = R.lack; void real;
    R.open(S, { event: e.id }); const ev = [S.modal].concat(S.queue).find(m => m && m.kind === 'event'); if (!ev) continue; S.queue = [town]; S.modal = ev; ev.options[j] = Object.assign({}, ev.options[j], { need: undefined, off: undefined }); if (!R.choose(S, j)) continue; tried++;
    let early = null; for (let i = 0; i < 30 && !S.fight && !S.over && S.pending; i++) { if (S.modal && PLACE.includes(S.modal.kind)) { early = S.modal.kind; break; } step(S); } if (early) { wrong.push(`${e.id} ${j}: ${early} before the fight`); continue; }
    if (S.over || !S.fight) { if (!S.over && ![S.modal].concat(S.queue).some(m => m === town)) wrong.push(`${e.id} ${j}: no fight, and the town is gone`); continue; }
    if ([S.modal].concat(S.queue).includes(town)) wrong.push(`${e.id} ${j}: the town waits in the queue of the fight`); S.fight.done = 'slain'; R.fightOver(S); if (S.over) continue; const l = [S.modal].concat(S.queue).filter(Boolean);
    if (l[0].kind !== 'result' || l[l.length - 1] !== town || S.after) wrong.push(`${e.id} ${j}: after the fight ${l.map(m => m.kind).join(', ')}`); }
  say(tried >= 25 && !wrong.length, `a choice that sets off a fight: ${tried} of them, the fight comes first and the town after its spoils`, wrong.slice(0, 6).join(' · ') || `${tried} tried`);
  // and in runs played by the rules, no place is ever on the table while a fight waits
  let looked = 0, held = 0; const bad9 = []; for (let w = 0; w < 24; w++) { const S = R.newRun(900 + w, Object.keys(R.D.heroes)[w % 10]), rn = (n => () => { n = (n * 1103515245 + 12345) & 0x7fffffff; return n / 0x7fffffff; })(77 + w);
    for (let i = 0; i < 700 && !S.over; i++) { sim.runStep(S, rn, 'plain'); looked++; if (S.after) held++; if (S.pending && S.modal && ['town', 'shop', 'board'].includes(S.modal.kind)) { bad9.push(`${S.modal.kind} in world ${900 + w}`); break; } if (!S.over && !S.pending && !S.fight && S.after) { bad9.push(`put by and forgotten in world ${900 + w}`); break; } } }
  say(!bad9.length && held > 0, `in ${looked} steps of 24 runs no place stands before a fight that waits (${held} steps with a place put by)`, bad9.slice(0, 4).join(' · ') || 'nothing was ever put by'); }

// ---- 9. neighbours ----
{ let pairs = 0, same = 0; const late = new Set(K.KEEPERS.filter(k => k.since).map(k => k.id)), old = new Set(), now = new Set(), sortOf = Object.fromEntries(K.KEEPERS.map(k => [k.id, k.sort]));
  for (let seed = 1; seed <= 8; seed++) { const S = R.newRun(seed, HERO), W = R.world(S), adj = W.sites.map(() => []); W.edges.forEach(e => { adj[e.a].push(e.b); adj[e.b].push(e.a); });
    const of = (S, i) => Object.values((R.staples(S, i) || {}).keepers || {}), was = JSON.parse(JSON.stringify(S)); delete was.map.folk; delete was.map.keep;
    W.sites.forEach((_, i) => { const mine = of(S, i); mine.forEach(id => now.add(id)); of(was, i).forEach(id => old.add(id));
      for (const j of adj[i]) if (j > i) for (const a of mine) for (const b of of(S, j)) if (sortOf[a] === sortOf[b]) { pairs++; if (a === b) same++; } }); }
  say(pairs > 200 && same / pairs < .06, `next to each other, 2 places have the same person for a trade in ${(100 * same / pairs).toFixed(1)} of 100 cases (${pairs} pairs)`);
  say([...late].every(id => now.has(id)) && ![...late].some(id => old.has(id)), `the ${late.size} people who came later stand in new runs, and in no run begun before them`); }

// ---- 10. nothing for nothing, again and again (the designer, 1 January: the well-keeper took cards out of the deck as often as one had coin) ----
// More than once in a visit: only what cures a Burden or teaches a card, for its price each time, and what is paid for with a trophy or a card. Everything else is taken once, until the place has new offers.
{ const cures = o => (o.price > 0 || (o.fx || []).some(e => e[0] === 'body' && e[1] < 0)) && (o.fx || []).every(e => e[0] === 'mend' || e[0] === 'cards' || (e[0] === 'body' && e[1] < 0)), bad = [], all = [];
  for (const k of K.KEEPERS) for (const o of [...(k.menu || []), k.own]) if (o && o.fx) all.push([k.name, o]); for (const [id, V] of Object.entries(R.D.services)) for (const o of V.offers || []) if (o.fx) all.push([id, o]); for (const [id, T] of Object.entries(K.TRADES)) for (const o of Object.values(T.offers)) if (o.fx) all.push([id, o]);
  for (const [who, o] of all) if (!o.once && !o.ware && !o.pay && !R.heals(o.fx) && !cures(o)) bad.push(`${who}: ${o.label}`);
  say(all.length > 100 && !bad.length, `of ${all.length} offers, none gives something for good as often as you like${bad.length ? ': ' + bad.join(', ') : ''}`); }

// ---- EXPANSION 3K (added line): the tempers that do more than move a price, and the people who came with them ----
require('./x3k.test.js')(say, Math.min(WORLDS, 12));
console.log(bad ? `keepers.test: ${bad} of ${done} checks FAILED.` : `keepers.test: all ${done} checks passed.`); process.exit(bad ? 1 : 0);
