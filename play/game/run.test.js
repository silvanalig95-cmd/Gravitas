// Plays whole runs at random with a small stand-in world, to find anything that breaks or gets stuck. Run: node play/game/run.test.js [runs]
'use strict';
const assert = require('assert'), X = require('./fight.js'), R = require('./run.js');
const WORLD = require(process.argv.includes('--world') && process.argv[process.argv.indexOf('--world') + 1] === 'real' ? './data/index.js' : './test-world.js');
// a player with no plan: every legal thing has a chance
function step(S, r) { const one = l => l[Math.floor(r() * l.length)];
  if (S.fight) { const F = S.fight; if (F.done) return R.fightOver(S); if (F.ask) return X.choose(S, F.hand.slice(0, F.ask.n).map(c => c.uid)); const can = F.hand.filter(c => !X.refusal(S, c)); if (can.length && r() < .85) return X.play(S, one(can).uid); if (r() < .05) X.nerve(S); return X.endRound(S); }
  const M = S.modal; if (M) { if (M.kind === 'doors') return R.door(S, Math.floor(r() * M.ids.length)); if (M.kind === 'event') { const ok = M.options.map((o, i) => i).filter(i => !M.options[i].off && !R.lack(S, M.options[i])); assert(ok.length, 'no option possible in ' + M.title); return R.choose(S, one(ok)); }
    if (M.kind === 'result') return R.next(S); if (M.kind === 'shop') { const ok = R.offersOf(S).map((o, i) => i).filter(i => !R.offersOf(S)[i].off); return ok.length && r() < .6 ? R.buy(S, one(ok)) : R.next(S); }
    if (M.kind === 'cards') return R.takeCard(S, r() < .8 ? Math.floor(r() * M.cards.length) : null); if (M.kind === 'gear') return R.takeGear(S, r() < .8 ? Math.floor(r() * M.ids.length) : null);
    if (M.kind === 'deck') { const ok = S.me.deck.map((c, i) => i).filter(i => R.eligible(S, S.me.deck[i])); return R.pickCard(S, ok.length && (M.must || r() < .85) ? one(ok) : null); } throw new Error('Unknown modal ' + M.kind); }
  if (S.phase === 'roads') return R.takeRoad(S, Math.floor(r() * S.roads.length));
  if (S.phase === 'place') { const pl = S.place, n = pl.cols[pl.at].nodes; if (R.law(S).buyOff && r() < .3 && R.buyOff(S, 0)) return true; return R.enter(S, Math.floor(r() * n.length)); }
  throw new Error('Nothing to do in phase ' + S.phase); }
const runs = +process.argv[2] || 300; let steps = 0, deep = 0, rounds = 0; const seen = {}, kinds = {};
for (let i = 0; i < runs; i++) { let a = i * 7919 + 1; const r = () => { a = (a * 1103515245 + 12345) & 0x7fffffff; return a / 0x7fffffff; }; const S0 = R.newRun(i + 1, WORLD.heroes[i % WORLD.heroes.length]); let S = S0; S.me.body = S.me.max = S.me.max0 = 400;   // a long life, to reach every place
  for (let n = 0; n < 6000 && !S.over; n++) { const before = JSON.stringify(S); let ok; try { ok = step(S, r); if (S.fight && !S.fight.done) rounds = Math.max(rounds, S.fight.round); } catch (e) { console.error(`run ${i}, step ${n}: ${e.stack}\nmodal: ${JSON.stringify(S.modal)}\nplace: ${S.place && S.place.kind}`); process.exit(1); }
    if (S.modal) kinds[S.modal.kind] = 1; if (S.place) seen[S.place.kind] = (seen[S.place.kind] || 0) + 1; steps++;
    if (ok === false && JSON.stringify(S) === before) { console.error(`run ${i}, step ${n}: stuck. phase ${S.phase}, modal ${JSON.stringify(S.modal)}, place ${JSON.stringify(S.place && { k: S.place.kind, at: S.place.at, busy: S.place.busy })}`); process.exit(1); }
    if (n % 50 === 0) S = JSON.parse(JSON.stringify(S)); }   // a saved game is the game
  deep = Math.max(deep, S.depth); assert(S.me.deck.every(c => X.CARDS[c.id]), 'unknown card in deck'); }
console.log(`${runs} runs, ${steps} steps, deepest ${deep} places. Places entered: ${Object.keys(seen).length} of 12. Screens seen: ${Object.keys(kinds).join(', ')}`);
