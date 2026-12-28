// Plays many lives with a simple bot, to catch broken rules and to see how lives tend to go.
// Run: node play/year/sim.js [lives per hero] [weeks to stop at]
const W = require('./world.js'), F = require('./fight.js');
const N = Number(process.argv[2] || 100), STOP = Number(process.argv[3] || 104);
let seed = 7; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }, any = a => a[Math.floor(rnd() * a.length)];

// the fight: try every order of the hand, weigh damage dealt against damage taken
function fightRound(S) { const G = S.fight; for (let again = true; again && S.fight === G && !G.done;) { again = false; for (const c of G.hand) if (F.CARDS[c.id].chance && !F.refusal(S, c) && (c.id !== 'bones' || S.me.body > 6)) { W.card(S, c.uid); again = true; break; } }
  if (S.fight !== G) return; let top = -Infinity, plan = [], nodes = 0; const at = { foe: G.foe.body, me: S.me.body, w: F.wounds(S) };
  const score = X => { if (!X.fight || X.fight.done) return X.fight && X.fight.done === 'dead' ? -1e6 : 1e4; const P = F.preview(X); if (P.dies) return -1e6; const d = X.me.body - at.me;
    return (at.foe - X.fight.foe.body) + X.fight.foe.hex * 2.5 + (d > 0 ? d : d * 1.2) - 1.2 * P.taken - (P.wound ? 6 : 0) + (P.fellsLate ? 5e3 : 0) + X.fight.bonus * 5 - (F.wounds(X) - at.w) * 6; };
  const go = (X, seq) => { const v = score(X); if (v > top) { top = v; plan = seq; } if (!X.fight || X.fight.done || nodes++ > 400) return; const seen = new Set();
    for (const c of X.fight.hand) { if (seen.has(c.id) || F.CARDS[c.id].chance || F.refusal(X, c)) continue; seen.add(c.id); const Y = structuredClone(X); F.play(Y, c.uid); go(Y, seq.concat(c.uid)); } };
  go(S, []); for (const uid of plan) { if (S.fight !== G) return; W.card(S, uid); } if (S.fight === G && !G.done) W.endRound(S); }

function check(S, where) { const m = S.me, bad = [];
  for (const k of ['body', 'coin', 'nerve', 'name', 'max']) if (!Number.isFinite(m[k])) bad.push(k + ' is not a number');
  if (m.coin < 0) bad.push('coin below zero'); if (m.body > m.max) bad.push('body above max'); if (m.nerve < 0 || m.nerve > W.nerveMax(S)) bad.push('nerve out of range');
  for (const c of m.deck) if (!F.CARDS[c]) bad.push('unknown card ' + c); if (m.deck.length < 5) bad.push('deck too small');
  for (const s in m.gear) if (m.gear[s] && W.ITEMS[m.gear[s]].slot !== s) bad.push('item in the wrong slot');
  if (S.bound && !S.plan[0]) bad.push('bound with an empty plan'); if (!S.modal && !S.fight && !S.over && S.queue.length) bad.push('a queue with nothing shown');
  if (bad.length) throw new Error(where + ': ' + bad.join(', ') + ' (seed ' + S.seed0 + ', week ' + S.week + ')'); }

// the life: a little sense, mostly chance
function step(S) { const T = W.table(S);
  if (S.fight) return fightRound(S);
  if (T) { if (T.kind === 'result' || T.kind === 'report') return W.choose(S, 0);
    if (T.kind === 'event') { const all = T.options.map((o, i) => o.off ? -1 : i).filter(i => i >= 0), calm = all.filter(i => !(T.options[i].gains || []).some(g => g.k === 'fight')); return W.choose(S, any(calm.length && rnd() < .75 ? calm : all)); }
    if (T.kind === 'check') { if (T.odds.win < 45 && T.canPush && !T.push) W.push(S); return W.roll(S); }
    if (T.kind === 'cards') return W.choose(S, rnd() < .85 ? Math.floor(rnd() * 3) : -1);
    if (T.kind === 'shed') { const i = S.me.deck.findIndex(c => c === 'wound' || c === 'debt'); return W.choose(S, i >= 0 ? i : S.me.deck.indexOf('strike')); } }
  if (S.me.salve && S.me.body < S.me.max - 6) return W.salve(S);
  const acts = W.actions(S), free = acts.filter(a => a.kind === 'free' && !a.off), todo = acts.filter(a => a.kind !== 'free' && !a.off && a.planned < 0 && !(a.foe && S.me.body < S.me.max * .7)), routes = W.routes(S).filter(r => !r.off && !(r.reavers && S.me.body < 20));
  const r = rnd();
  if (S.bound) { if (S.reavers.alive && W.LINE[S.reavers.plan[0].i] === S.at && rnd() < .5) return W.walk(S); if (free.length && r < .15) return W.act(S, any(free).key); return W.endWeek(S, rnd() < .6); }
  if (!S.debt.paid && S.at === 'saltmere') { const pay = free.find(a => a.key === 'a:pay'); if (pay) return W.act(S, pay.key); }
  const poor = S.me.coin < 12, work = todo.filter(a => a.kind === 'bond' && a.board && (a.done || []).some(g => g.k === 'coin' && g.n > 0));
  if (poor && !S.plan[0] && work.length && r < .85) return W.plan(S, any(work).key);
  if (free.length && r < .2) { const a = any(free.filter(a => !poor || !a.cost || a.key === 'a:pay')); if (a) return W.act(S, a.key); }
  const short = routes.filter(x => x.kind === 'short'), long = routes.filter(x => x.kind === 'long' && x.planned < 0);
  if (!S.plan[0] && short.length && r < .38) return W.travel(S, any(short).to);
  if (!S.plan[0]) { if (S.me.body < S.me.max * .5 && r < .8) { const rest = todo.find(a => a.key === 'a:rest' || a.key === 'a:infirmary'); if (rest) return W.plan(S, rest.key); return W.endWeek(S); }
    if (long.length && r < .5) return W.plan(S, any(long).key); if (todo.length) { const a = any(todo); return W.plan(S, a.key, a.ways ? any(a.ways).i : undefined); } return W.endWeek(S); }
  if (!S.plan[1] && rnd() < .12 && todo.length && S.me.body > 14) { const a = any(todo.filter(a => a.kind === 'deed')); if (a) return W.plan(S, a.key, a.ways ? any(a.ways).i : undefined); }
  const P = W.plans(S); for (const p of P) if (p && p.check && p.check.odds.win < 45 && p.canPush && !p.push) return W.steel(S, p.slot);
  return W.endWeek(S, false); }

const pad = (s, n) => String(s).padEnd(n), pc = (n, d) => (100 * n / d).toFixed(0) + ' %';
console.log(pad('hero', 11) + pad('alive wk 26', 13) + pad('alive wk 52', 13) + pad(`alive wk ${STOP}`, 14) + pad('median wk', 11) + pad('Name@end', 10) + pad('coin', 6) + pad('debt paid', 11) + pad('fights', 8) + pad('bands', 7) + pad('cards+', 8) + pad('gear', 6) + 'attr+');
for (const hero in W.HEROES) { let a26 = 0, a52 = 0, aS = 0, name = 0, coin = 0, paid = 0, fights = 0, bands = 0, cards = 0, gear = 0, attr = 0; const why = {}, weeks = [];
  for (let i = 0; i < N; i++) { const S = W.start(hero, 1000 + i * 7919); S.seed0 = 1000 + i * 7919; let rail = 0, inFight = false; const a0 = Object.values(W.HEROES[hero].attr).reduce((x, y) => x + y, 0);
    while (!S.over && S.week <= STOP && rail++ < 30000) { if (S.fight && !inFight) fights++; inFight = !!S.fight; const ok = step(S); check(S, hero + ' life ' + i); }
    if (rail >= 30000) throw new Error('a life got stuck: ' + hero + ' ' + i + ' week ' + S.week + ' modal ' + JSON.stringify(S.modal) + ' plan ' + JSON.stringify(S.plan));
    const wk = S.over ? S.over.week : STOP + 1; weeks.push(wk); if (wk > 26) a26++; if (wk > 52) a52++; if (wk > STOP) aS++;
    if (S.over) { const k = S.over.why.replace(/ in week \d+/, '').replace(/week \d+/, ''); why[k] = (why[k] || 0) + 1; }
    name += S.me.name; coin += S.me.coin; if (S.debt.paid) paid++; bands += S.reavers.broken; cards += S.me.deck.length - W.HEROES[hero].deck.length; gear += Object.values(S.me.gear).filter(Boolean).length; attr += Object.values(S.me.attr).reduce((x, y) => x + y, 0) - a0; }
  weeks.sort((x, y) => x - y);
  console.log(pad(hero, 11) + pad(pc(a26, N), 13) + pad(pc(a52, N), 13) + pad(pc(aS, N), 14) + pad(weeks[N >> 1], 11) + pad((name / N).toFixed(1), 10) + pad((coin / N).toFixed(0), 6) + pad(pc(paid, N), 11) + pad((fights / N).toFixed(1), 8) + pad((bands / N).toFixed(1), 7) + pad((cards / N).toFixed(1), 8) + pad((gear / N).toFixed(1), 6) + (attr / N).toFixed(1));
  console.log('   deaths: ' + Object.entries(why).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => `${k} ×${v}`).join(' | ')); }
