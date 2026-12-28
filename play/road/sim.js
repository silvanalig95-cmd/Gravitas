// Gravitas — the road: a bot that lives many lives, to find broken states and to see how long a careless and a careful traveller last.
// node sim.js [lives per hero] [turns to stop at]
const W = require('./world.js'), F = require('./fight.js'); const N = +(process.argv[2] || 30), STOP = +(process.argv[3] || 120);
function fightRound(S) { const G = S.fight; for (let again = true; again && S.fight === G && !G.done;) { again = false; for (const c of G.hand) if (F.CARDS[c.id].chance && !F.refusal(S, c) && (c.id !== 'bones' || S.me.body > 6)) { W.card(S, c.uid); again = true; break; } }
  if (S.fight !== G || G.done) return; let top = -Infinity, plan = [], nodes = 0; const at = { foe: G.foe.body, me: S.me.body, w: F.wounds(S) };
  const score = X => { if (X.fight.done) return X.fight.done === 'dead' ? -1e6 : 1e4; const P = F.preview(X); if (P.dies) return -1e6; const d = X.me.body - at.me;
    return (at.foe - X.fight.foe.body) + X.fight.foe.hex * 2.5 + (d > 0 ? d : d * 1.2) - 1.2 * P.taken - (P.wound ? 6 : 0) + (P.fellsLate ? 5e3 : 0) + X.fight.bonus * 5 - (F.wounds(X) - at.w) * 6; };
  const go = (X, seq) => { const v = score(X); if (v > top) { top = v; plan = seq; } if (X.fight.done || nodes++ > 300) return; const seen = new Set();
    for (const c of X.fight.hand) { if (seen.has(c.id) || F.CARDS[c.id].chance || F.refusal(X, c)) continue; seen.add(c.id); const Y = structuredClone(X); F.play(Y, c.uid); go(Y, seq.concat(c.uid)); } };
  go(S, []); for (const uid of plan) { if (S.fight !== G || G.done) return; W.card(S, uid); } if (S.fight === G && !G.done) W.endRound(S); }
const check = (S, where) => { const m = S.me; for (const [k, v] of Object.entries({ body: m.body, max: m.max, coin: m.coin, nerve: m.nerve, name: m.name, salve: m.salve, turn: S.turn, hc: S.hunter.c })) if (!Number.isFinite(v)) throw new Error(`${k} is ${v} ${where}`);
  if (m.coin < 0 || m.nerve < 0 || m.name < 0 || m.salve < 0) throw new Error('below nothing ' + where + JSON.stringify([m.coin, m.nerve, m.name, m.salve])); if (!S.over && m.body <= 0) throw new Error('dead but walking ' + where); if (m.body > m.max) throw new Error('over the greatest Body ' + where);
  if (m.nerve > W.nerveMax(S)) throw new Error('too much Nerve ' + where); if (m.comps.length > W.compMax(S) + 1) throw new Error('too many followers ' + where); JSON.parse(JSON.stringify(S)); };
// careful: 0 takes what comes, 1 rests when hurt, leaves a venture when the odds turn, and keeps ahead of what follows
function step(S, careful, r) { const m = S.me;
  if (S.fight) return fightRound(S);
  if (S.venture) { const V = S.venture; if (V.done) return W.ventureClose(S); if (V.pending) return (m.nerve > 0 && (V.pending.type === 'bust' || m.body < m.max * .6)) ? W.ventureSteel(S) : W.ventureFace(S);
    const o = W.ventureOdds(S), worth = V.pile.length; if (!V.deck.length) return W.ventureLeave(S); const stop = careful ? o.bust > (m.nerve ? 34 : 15 + (worth < 2 ? 12 : 0)) || (o.fight > 15 && m.body < m.max * .5) : o.bust > 45 || r() < .08; return stop ? W.ventureLeave(S) : W.ventureTurn(S); }
  const X = S.modal;
  if (X) { if (X.kind === 'ambs') return W.choose(S, Math.floor(r() * X.ids.length)); if (X.kind === 'result') return W.next(S); if (X.kind === 'cards') return W.takeCard(S, X.ids[Math.floor(r() * X.ids.length)]);
    if (X.kind === 'shed') { const i = m.deck.findIndex(c => c === 'wound' || c === 'debt'); return W.shed(S, i >= 0 ? i : m.deck.findIndex(c => c === 'strike' || c === 'guard')); }
    if (X.kind === 'shop') { const ws = W.offers(S); const n = W.here(S), list = n.wares[X.id]; for (let i = 0; i < list.length; i++) { const w = list[i]; if (w.t === 'shed' && m.deck.length < 9) continue; if (w.t === 'item' && m.gear[W.ITEMS[w.id].slot] && W.ITEMS[m.gear[W.ITEMS[w.id].slot]].tier >= W.ITEMS[w.id].tier) continue; if (w.t === 'salve' && m.salve >= 3) continue; if (w.t === 'heal' && m.body > m.max - 5) continue; if (W.buy(S, i)) return true; } return W.next(S); }
    if (X.kind === 'meet') { const cs = W.choicesOf(S), ok = cs.map((c, i) => i).filter(i => !cs[i].off); if (!ok.length) throw new Error('an encounter with no way out: ' + X.title);
      const safe = ok.filter(i => !cs[i].fx.some(f => (f.k === 'body' && f.n < 0 && -f.n >= m.body) || (careful && f.k === 'fight' && m.body < m.max * .5 && ok.length > 1))); const list = safe.length ? safe : ok; return W.choose(S, list[Math.floor(r() * list.length)]); }
    throw new Error('unknown thing on the table: ' + X.kind); }
  if (m.salve && m.body <= m.max - W.SALVE) return W.salve(S);
  const os = W.offers(S).filter(o => !o.off), rs = W.roads(S), H = W.hunterView(S), hurt = m.body < m.max * (careful ? .55 : .3);
  const on = rs.filter(x => x.dir === 'on'); const go = () => W.travel(S, on[Math.floor(r() * on.length)].to);
  if (careful) { const rest = os.find(o => o.kind === 'rest' && !o.filler) || os.find(o => o.kind === 'shop' && (o.wares || []).some(w => w.t === 'heal' && !w.off)); if (hurt && rest) return W.pickOpt(S, rest.i);
    if (H.behind != null && H.behind <= 1 && hurt && on.length) return go();
    const good = os.filter(o => !o.filler && !(o.kind === 'fight' && (hurt || o.foe.body > 30 + 14 * m.deck.length / 3)) && !(o.kind === 'rest' && m.body > m.max - 4)); if (good.length) { const a = good.find(o => o.amb) || good[Math.floor(r() * good.length)]; return W.pickOpt(S, a.i); } return go(); }
  if (!os.length || r() < .25 || os.every(o => o.filler)) return go(); return W.pickOpt(S, os[Math.floor(r() * os.length)].i); }
function life(hero, seed, careful) { let x = seed * 7919 + 13; const r = () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x / 0x7fffffff; }; const S = W.start(hero, seed); let n = 0;
  while (!S.over && S.turn <= STOP) { const before = JSON.stringify([S.turn, S.modal && S.modal.kind, S.fight && [S.fight.round, S.fight.hand.length, S.fight.foe.body, S.me.body], S.venture && [S.venture.deck.length, S.venture.pending, S.venture.done && 1, S.venture.peeks], S.me.salve, S.me.coin, S.queue.length, S.at, S.me.deck.length, S.me.gear, S.me.body]);
    const ok = step(S, careful, r); check(S, `(${hero} seed ${seed} turn ${S.turn})`); if (ok === false || JSON.stringify([S.turn, S.modal && S.modal.kind, S.fight && [S.fight.round, S.fight.hand.length, S.fight.foe.body, S.me.body], S.venture && [S.venture.deck.length, S.venture.pending, S.venture.done && 1, S.venture.peeks], S.me.salve, S.me.coin, S.queue.length, S.at, S.me.deck.length, S.me.gear, S.me.body]) === before) throw new Error(`nothing happened (${hero} seed ${seed} turn ${S.turn}) ${before}`);
    if (++n > 60000) throw new Error('a life that will not end'); }
  return S; }
const med = a => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];
for (const careful of [0, 1]) { console.log(careful ? '--- a careful traveller' : '--- a careless traveller'); console.log('hero'.padEnd(11) + ['alive t30', 'alive t60', `alive t${STOP}`, 'median', 'Name', 'roads', 'fights', 'ventures', 'busts', 'pursuers', 'ambitions', 'cards', 'gear', 'followers'].map(h => h.padEnd(10)).join(''));
  for (const hero in W.HEROES) { const L = []; for (let i = 0; i < N; i++) L.push(life(hero, 1000 + i * 37 + careful, careful)); const end = L.map(S => S.over ? S.over.turn : STOP + 1), avg = f => (L.reduce((a, S) => a + f(S), 0) / N).toFixed(1), pct = t => Math.round(100 * end.filter(e => e > t).length / N) + ' %';
    console.log(hero.padEnd(11) + [pct(30), pct(60), pct(STOP), med(end), avg(S => S.me.name), avg(S => S.stats.roads), avg(S => S.stats.fights), avg(S => S.stats.ventures), avg(S => S.stats.busts), avg(S => S.hunter.slain), avg(S => S.ambDone.length), avg(S => S.me.deck.length - 10), avg(S => Object.values(S.me.gear).filter(Boolean).length), avg(S => S.me.comps.length)].map(v => String(v).padEnd(10)).join(''));
    const why = {}; for (const S of L) if (S.over) { const c = S.over.cause.replace(/^Died: .*/, 'Died of a choice.'); why[c] = (why[c] || 0) + 1; } console.log('   ' + Object.entries(why).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([c, n]) => `${c} ×${n}`).join(' | ')); } }
