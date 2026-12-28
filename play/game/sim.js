// Gravitas — the simulator. Bots play fights and whole runs so that numbers can be compared before a person plays them.
//   node play/game/sim.js duels [n] [--world test]   every starting character against every enemy, at three levels
//   node play/game/sim.js runs [n] [--world test]    whole runs: how deep they get, and what kills them
// The bots are plain. They show which numbers are far out, not how a good player fares.
'use strict';
const X = require('./fight.js'), R = require('./run.js');

// ---- the fight bot: tries the orders of play open this round and keeps the one that leaves it best off ----
const burdensIn = S => { const F = S.fight; let n = 0; for (const l of [F.hand, F.draw, F.discard]) for (const c of l) if (X.CARDS[c.id].type === 'burden') n++; return n; };
function value(S, was) { const F = S.fight, f = F.foe; if (F.done === 'dead') return -1e6; if (F.done === 'slain' || F.done === 'broke') return 1e5 + S.me.body * 12 - (burdensIn(S) - was.burdens) * 30; if (F.done === 'left') return S.me.body * 3 - f.body;
  return S.me.body * 2.2 - f.body * 1.1 - f.guard * .3 + (f.hex || 0) * 2.4 + (f.bleed || 0) * .7 + (f.fear || 0) * 1.6 + (f.weak || 0) * 1.5 + F.me.guard * .25 - (F.me.hex || 0) * 2 - (burdensIn(S) - was.burdens) * 9 + Object.keys(F.pw || {}).length * 4; }
function answer(S) { const F = S.fight; if (!F.ask) return; const worth = c => { const K = X.def(c); return K.type === 'burden' ? -9 : K.cost == null ? -5 : K.tier + (K.cost <= F.me.effort ? 1 : 0); }; X.choose(S, F.hand.slice().sort((a, b) => worth(a) - worth(b)).slice(0, F.ask.n).map(c => c.uid)); }
function plan(S, budget) { const was = { burdens: burdensIn(S) }; let best = { v: -Infinity, first: null }, nodes = 0;
  (function go(T, first) { nodes++; const E = X.clone(T); X.endRound(E); const v = value(E, was) - (first ? 0 : .01); if (v > best.v) best = { v, first }; if (nodes >= budget || T.fight.done) return;
    const tried = {}; for (const c of T.fight.hand) { const k = c.id + (c.up ? '+' : ''); if (tried[k] || X.refusal(T, c)) continue; tried[k] = 1; const N = X.clone(T); X.play(N, c.uid); answer(N); if (N.fight.done) { const v2 = value(N, was); if (v2 > best.v) best = { v: v2, first: first || c.uid }; continue; } go(N, first || c.uid); if (nodes >= budget) return; } })(S, null);
  return best; }
const BOTS = {
  // looks ahead within the round
  plain(S) { const F = S.fight; if (F.ask) return answer(S); const p = plan(S, 60); if (p.first == null) { if (p.v < -1e5 && S.me.nerve > 0 && !F.turn.nerve && F.hand.length && X.nerve(S)) return; return X.endRound(S); } X.play(S, p.first); },
  // plays whatever it can, left to right: the floor
  careless(S) { const F = S.fight; if (F.ask) return X.choose(S, F.hand.slice(0, F.ask.n).map(c => c.uid)); const c = F.hand.find(c => !X.refusal(S, c)); if (c) X.play(S, c.uid); else X.endRound(S); } };
function playFight(S, bot) { const F = S.fight; let n = 0; while (!F.done && n++ < 600) BOTS[bot || 'plain'](S); if (!F.done) F.done = 'left'; return F.done; }

// ---- duels: one character, fresh, against one enemy ----
function duel(hero, foe, lvl, n, bot) { const r = { n, won: 0, lost: 0, body: 0, rounds: 0, wounds: 0 };
  for (let i = 0; i < n; i++) { const S = R.newRun(1000 + i * 31 + lvl, hero), b = S.me.body, w = S.me.deck.length; S.phase = 'place'; X.begin(S, foe, lvl, {}); const how = playFight(S, bot);
    if (how === 'dead') r.lost++; else { if (how !== 'left' && how !== 'yield') r.won++; r.body += b - S.me.body; } r.rounds += S.fight.round; r.wounds += Math.max(0, S.me.deck.length - w); }
  const alive = n - r.lost; return { win: r.won / n, dead: r.lost / n, body: alive ? r.body / alive : 0, rounds: r.rounds / n, burdens: r.wounds / n }; }
function duels(heroes, n, levels, bot) { const rows = []; for (const foe of Object.keys(X.FOES)) for (const lvl of levels) { const row = { foe, lvl, boss: !X.FOES[foe].yields && !X.FOES[foe].breakAt }; for (const h of heroes) row[h] = duel(h, foe, lvl, n, bot); rows.push(row); } return rows; }

// ---- whole runs ----
const rate = c => { const K = X.def(c); return K.tier * 2 + (K.type === 'power' ? 1 : 0) + (c.trophy ? 2 : 0) + (K.school === 'common' ? 0 : .5); };
function runStep(S, r, bot) { const one = l => l[Math.floor(r() * l.length)], m = S.me, hurt = m.body < m.max * .55;
  if (S.fight) { if (S.fight.done) return R.fightOver(S); return BOTS[bot](S); }
  const M = S.modal; if (M) {
    if (M.kind === 'doors') return R.door(S, Math.floor(r() * M.ids.length));
    if (M.kind === 'event') { const ok = M.options.map((o, i) => i).filter(i => !M.options[i].off && !R.lack(S, M.options[i])); if (!ok.length) throw new Error('No option can be taken: ' + M.title);
      const safe = ok.filter(i => !(M.options[i].fx || []).some(e => (e[0] === 'body' && e[1] < 0 && hurt) || (e[0] === 'fight' && hurt))); return R.choose(S, one(safe.length ? safe : ok)); }
    if (M.kind === 'result') return R.next(S);
    if (M.kind === 'shop') { const off = R.offersOf(S), ok = off.map((o, i) => i).filter(i => !off[i].off && !off[i].fare); const heal = ok.find(i => hurt && (off[i].fx || []).some(e => e[0] === 'heal')); if (heal != null) return R.buy(S, heal); return ok.length && r() < .5 ? R.buy(S, one(ok)) : R.next(S); }
    if (M.kind === 'cards') { if (!M.cards.length) return R.takeCard(S, null); let b = 0; M.cards.forEach((c, i) => { if (rate(c) > rate(M.cards[b])) b = i; }); return R.takeCard(S, m.deck.length > 24 && rate(M.cards[b]) < 4 ? null : b); }
    if (M.kind === 'gear') { const free = M.ids.findIndex(id => !m.gear[R.D.gear[id].slot]); let b = free >= 0 ? free : 0; if (free < 0) M.ids.forEach((id, i) => { if (R.D.gear[id].tier > R.D.gear[M.ids[b]].tier) b = i; }); const G = R.D.gear[M.ids[b]], have = m.gear[G.slot] && R.D.gear[m.gear[G.slot]]; return R.takeGear(S, have && have.tier >= G.tier ? null : b); }
    if (M.kind === 'deck') { const ok = m.deck.map((c, i) => i).filter(i => R.eligible(S, m.deck[i])); if (!ok.length) return R.pickCard(S, null); const by = f => ok.reduce((a, i) => f(m.deck[i]) > f(m.deck[a]) ? i : a, ok[0]);
      return R.pickCard(S, M.why === 'upgrade' || M.why === 'hold' ? by(rate) : by(c => (X.def(c).type === 'burden' ? 10 : 0) - rate(c))); }
    throw new Error('Unknown screen: ' + M.kind); }
  if (S.phase === 'roads') return R.takeRoad(S, Math.floor(r() * S.roads.length));
  if (S.phase === 'place') return R.enter(S, Math.floor(r() * S.place.cols[S.place.at].nodes.length));
  throw new Error('Nothing to do in phase ' + S.phase); }
function playRun(seed, hero, bot, max) { let a = seed * 7919 + 1; const r = () => { a = (a * 1103515245 + 12345) & 0x7fffffff; return a / 0x7fffffff; }, S = R.newRun(seed, hero); let last = null;
  for (let n = 0; n < (max || 20000) && !S.over; n++) { if (S.fight && !S.fight.done) last = { foe: S.fight.foe.id, place: S.place.kind, kind: S.ctx && S.ctx.kind }; runStep(S, r, bot || 'plain'); }
  return { depth: S.depth, over: S.over, last, deck: S.me.deck.length, coin: S.me.coin, stats: S.stats, alive: !S.over }; }

module.exports = { BOTS, plan, playFight, duel, duels, runStep, playRun };

if (require.main === module) { const args = process.argv.slice(2), mode = args[0] || 'duels', n = +(args.find(a => /^\d+$/.test(a)) || 0), wi = args.indexOf('--world'), world = require(wi >= 0 && args[wi + 1] === 'test' ? './test-world.js' : './data/index.js');
  const heroes = world.heroes || Object.keys(R.D.heroes), pct = x => String(Math.round(x * 100)).padStart(3) + '%', pad = (s, k) => String(s).padEnd(k), t0 = Date.now();
  if (mode === 'duels') { console.log(pad('enemy', 20) + pad('lvl', 4) + heroes.map(h => pad(h + ': wins  Body lost  rounds', 34)).join('')); for (const row of duels(heroes, n || 40, [0, 3, 6], 'plain')) console.log(pad(row.foe, 20) + pad(row.lvl, 4) + heroes.map(h => pad(`${pct(row[h].win)}   ${row[h].body.toFixed(1).padStart(5)}   ${row[h].rounds.toFixed(1).padStart(5)}` + (row[h].dead > .2 ? `   dies ${pct(row[h].dead).trim()}` : ''), 34)).join('')); }
  else { for (const bot of ['plain', 'careless']) for (const h of heroes) { const runs = n || 60, depth = [], dead = {}, where = {}; let fights = 0; for (let i = 0; i < runs; i++) { const o = playRun(i + 1, h, bot, 30000); depth.push(o.depth); fights += o.stats.fights; if (o.over && o.last) { dead[o.last.foe] = (dead[o.last.foe] || 0) + 1; where[o.last.kind] = (where[o.last.kind] || 0) + 1; } }
      depth.sort((a, b) => a - b); const top = o => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => `${k} ${v}`).join(', ');
      console.log(`${pad(bot, 9)} ${pad(h, 10)} places passed: median ${depth[runs >> 1]}, best ${depth[runs - 1]}, worst ${depth[0]}; fights a run ${(fights / runs).toFixed(1)}; killed by: ${top(dead)}; at: ${top(where)}`); } }
  console.log(`(${((Date.now() - t0) / 1000).toFixed(1)} s)`); }
