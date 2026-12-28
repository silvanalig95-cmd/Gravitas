// Plays the Contest many times with simple policies, to see whether the numbers hold and whether the choice matters.
// Run: node play/contest/sim.js [runs per row]
const C = require('./engine.js');
const N = Number(process.argv[2] || 2000);

// A policy weighs damage taken against damage dealt. It never rerolls and never yields, so a person should do better.
const POLICIES = { reckless: .3, steady: 1.2, timid: 6 };

function best(S, w) { const arts = S.hero.arts, dice = S.dice.filter(d => !d.seized); let top = -Infinity, plan = null;
  const score = () => { const T = C.tally(S); if (T.dies) return -1e6 + T.dealt;
    let v = T.dealt + T.tick * 2.5 + T.heal * (S.hero.body < S.hero.max ? 1 : 0) - w * (T.taken + T.pay) - (T.wound ? 5 * w : 0) - T.idle * 3 + (T.weak && !S.foe.weak ? 2 : 0);
    if (T.fells) v += 1e4; if (T.fellsLate) v += 5e3; return v; };
  // two dice that show the same are interchangeable: try each split of them once
  const same = (a, b) => a.kind === b.kind && a.v === b.v, ch = [];
  const go = i => { if (i === dice.length) { const v = score(); if (v > top) { top = v; plan = dice.map(d => d.at); } return; }
    const lo = i && same(dice[i], dice[i - 1]) ? ch[i - 1] : -1;
    if (lo === -1) { ch[i] = -1; go(i + 1); }
    for (let k = Math.max(0, lo); k < arts.length; k++) if (C.place(S, dice[i].id, arts[k])) { ch[i] = k; go(i + 1); C.unplace(S, dice[i].id); } };
  go(0); dice.forEach((d, i) => { if (plan[i]) C.place(S, d.id, plan[i]); }); }

// rewards: rest when hurt, otherwise the first thing offered
const reward = S => C.choose(S, S.hero.body < S.hero.max * .55 || S.dice.some(d => d.lame) ? 2 : 0);

const pad = (s, n) => String(s).padEnd(n);
console.log(pad('hero', 11) + pad('policy', 10) + pad('beat 1', 8) + pad('beat 2', 8) + pad('beat 3', 8) + pad('rounds 1/2/3', 16) + pad('body left', 11) + 'wounds taken');
for (const hero in C.HEROES) for (const p in POLICIES) { const beat = [0, 0, 0], rounds = [0, 0, 0], fights = [0, 0, 0]; let left = 0, wounds = 0;
  for (let i = 0; i < N; i++) { const S = C.start(hero, 1000 + i * 7919); let rail = 0, w = 0;
    while (S.phase !== 'over' && rail++ < 400) { if (S.phase === 'reward') { reward(S); continue; } const st = S.stage, before = S.hero.wounds; best(S, POLICIES[p]); C.commit(S); w += Math.max(0, S.hero.wounds - before);
      if (S.phase !== 'fight' || S.stage !== st) { fights[st]++; rounds[st] += S.phase === 'over' ? S.over.round : S.round; if (S.phase === 'reward' || (S.over && S.over.result === 'won')) beat[st]++; } }
    wounds += w; if (S.over && S.over.result === 'won') left += S.hero.body / S.hero.max; }
  console.log(pad(hero, 11) + pad(p, 10) + beat.map(b => pad((100 * b / N).toFixed(0) + ' %', 8)).join('') + pad(rounds.map((r, i) => fights[i] ? (r / fights[i]).toFixed(1) : '-').join(' / '), 16) + pad(beat[2] ? (100 * left / beat[2]).toFixed(0) + ' %' : '-', 11) + (wounds / N).toFixed(1)); }
