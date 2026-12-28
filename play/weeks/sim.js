// Plays the twelve weeks many times with a simple bot, to catch broken rules and to see how lives tend to go.
// Run: node play/weeks/sim.js [runs per hero]
const W = require('./world.js'), F = require('./fight.js');
const N = Number(process.argv[2] || 200);
let seed = 7; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }, any = a => a[Math.floor(rnd() * a.length)];

// the fight: try every order of the hand, weigh damage dealt against damage taken
function fightRound(S) { const w = 1.2, G = S.fight; for (let again = true; again && S.fight && !S.fight.done;) { again = false; for (const c of S.fight.hand) if (F.CARDS[c.id].chance && !F.refusal(S, c) && (c.id !== 'bones' || S.me.body > 6)) { W.card(S, c.uid); again = true; break; } }
  if (!S.fight || S.fight !== G) return; let top = -Infinity, plan = []; const at = { foe: S.fight.foe.body, me: S.me.body, wounds: F.wounds(S) };
  const score = X => { if (!X.fight || X.fight.done) return X.fight && X.fight.done === 'dead' ? -1e6 : 1e4; const P = F.preview(X); if (P.dies) return -1e6; const d = X.me.body - at.me;
    return (at.foe - X.fight.foe.body) + X.fight.foe.hex * 2.5 + (d > 0 ? d : d * w) - w * P.taken - (P.wound ? 5 * w : 0) + (P.fellsLate ? 5e3 : 0) + X.fight.bonus * 5 - (F.wounds(X) - at.wounds) * 6; };
  const go = (X, seq) => { const v = score(X); if (v > top) { top = v; plan = seq; } if (!X.fight || X.fight.done) return; const seen = new Set();
    for (const c of X.fight.hand) { if (seen.has(c.id) || F.CARDS[c.id].chance || F.refusal(X, c)) continue; seen.add(c.id); const Y = structuredClone(X); F.play(Y, c.uid); go(Y, seq.concat(c.uid)); } };
  go(S, []); for (const uid of plan) { if (!S.fight || S.fight !== G) return; W.card(S, uid); } if (S.fight === G && !G.done) W.endRound(S); }

function check(S, where) { const m = S.me, bad = [];
  for (const k of ['body', 'coin', 'nerve', 'name']) if (!Number.isFinite(m[k])) bad.push(k + ' is not a number');
  if (m.coin < 0) bad.push('coin below zero'); if (m.body > m.max) bad.push('body above max'); if (S.days < 0) bad.push('days below zero'); if (m.nerve < 0 || m.nerve > W.NERVE_MAX) bad.push('nerve out of range');
  for (const c of m.deck) if (!F.CARDS[c]) bad.push('unknown card ' + c); if (m.deck.length < 5) bad.push('deck too small');
  if (bad.length) throw new Error(where + ': ' + bad.join(', ') + ' (seed ' + S.seed0 + ')'); }

// the life: a little sense, mostly chance
function step(S) { const T = W.table(S);
  if (S.fight) return fightRound(S);
  if (T) { if (T.kind === 'result') return W.choose(S, 0);
    if (T.kind === 'event') { const ok = T.options.map((o, i) => o.off ? -1 : i).filter(i => i >= 0 && !(T.options[i].hint || '').includes('a fight') ), all = T.options.map((o, i) => o.off ? -1 : i).filter(i => i >= 0); return W.choose(S, any(ok.length && rnd() < .7 ? ok : all)); }
    if (T.kind === 'dare') return W.choose(S, S.me.body > S.me.max * .6 && rnd() < .6 ? 0 : 1);
    if (T.kind === 'check') { if (T.odds < 45 && T.canPush && !T.push) W.push(S); return W.roll(S); }
    if (T.kind === 'cards') return W.choose(S, rnd() < .85 ? Math.floor(rnd() * 3) : -1);
    if (T.kind === 'shed') { const i = S.me.deck.findIndex(c => c === 'wound' || c === 'debt'); return W.choose(S, i >= 0 ? i : S.me.deck.indexOf('strike')); } }
  if (S.me.salve && S.me.body < S.me.max - 6) return W.salve(S);
  const acts = W.actions(S).filter(a => !a.off), moves = W.places(S).filter(p => p.cost != null && p.can && !(p.reavers && S.me.body < 18));
  if (!S.debt.paid && S.at === 'saltmere') { const pay = acts.find(a => a.key === 'a:pay'); if (pay) return W.act(S, pay.key); }
  const r = rnd(); if ((r < .25 || !acts.length) && moves.length && S.days > 0) return W.travel(S, any(moves).id);
  if (acts.length && r < .9) { const a = any(acts); return W.act(S, a.key, a.ways ? any(a.ways).i : undefined); }
  return W.endWeek(S); }

const pad = (s, n) => String(s).padEnd(n);
console.log(pad('hero', 11) + pad('wintered', 10) + pad('died in a fight', 17) + pad('died otherwise', 16) + pad('Name', 7) + pad('coin', 7) + pad('debt paid', 11) + pad('fights', 8) + pad('reavers broken', 16) + 'cards gained');
for (const hero in W.HEROES) { let win = 0, dfight = 0, dother = 0, name = 0, coin = 0, paid = 0, fights = 0, broke = 0, cards = 0; const why = {};
  for (let i = 0; i < N; i++) { const S = W.start(hero, 1000 + i * 7919); S.seed0 = 1000 + i * 7919; let rail = 0, inFight = false;
    while (!S.over && rail++ < 4000) { if (S.fight && !inFight) fights++; inFight = !!S.fight; step(S); check(S, hero + ' run ' + i); }
    if (!S.over) throw new Error('a run did not end: ' + hero + ' ' + i);
    if (S.over.result === 'wintered') { win++; name += S.me.name; coin += S.me.coin; } else { (S.over.why.startsWith('Killed') ? dfight++ : dother++); const k = S.over.why.replace(/ in week \d+/, '').replace(/week \d+/, ''); why[k] = (why[k] || 0) + 1; }
    if (S.debt.paid) paid++; if (!S.reavers.alive) broke++; cards += S.me.deck.length - W.HEROES[hero].deck.length; }
  const pc = n => (100 * n / N).toFixed(0) + ' %';
  console.log(pad(hero, 11) + pad(pc(win), 10) + pad(pc(dfight), 17) + pad(pc(dother), 16) + pad(win ? (name / win).toFixed(1) : '-', 7) + pad(win ? (coin / win).toFixed(0) : '-', 7) + pad(pc(paid), 11) + pad((fights / N).toFixed(1), 8) + pad(pc(broke), 16) + (cards / N).toFixed(1));
  console.log('   deaths: ' + Object.entries(why).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => `${k} ×${v}`).join(' | ')); }
