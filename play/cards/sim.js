// Plays the card Contest many times with simple policies, to see whether the numbers hold and whether the choice matters.
// Run: node play/cards/sim.js [runs per row]
const C = require('./engine.js');
const N = Number(process.argv[2] || 300);

// A policy weighs ground lost against ground gained. It never uses Nerve, never yields and never settles, so a person should do better.
const POLICIES = { reckless: .3, steady: 1.2, timid: 6 };

// Cards that draw or gamble are played first and blind, so the search below never sees a result it could not know.
function blind(S) { for (let again = true; again && S.phase === 'play';) { again = false;
  for (const c of S.hand) { const id = c.id, ok = !C.refusal(S, c) && (id === 'quick' || id === 'lots' || (id === 'bones' && S.hero.body > 6) || (id === 'pact' && S.hero.body > 12));
    if (ok) { C.play(S, c.uid); again = true; break; } } } }

// every order in which the rest of the hand can be played, scored at the point of stopping
function best(S, w) { let top = -Infinity, plan = []; const talk = S.arena === 'parley', left = talk ? S.foe.patience - S.round : 0;
  const at = { body: S.foe.body, terms: S.foe.terms, me: S.hero.body, weak: S.foe.weak, w: C.wounds(S), anger: S.foe.anger, lever: S.hero.lever, stage: S.stage };
  const score = (X, n) => { if (X.phase !== 'play' || X.stage !== at.stage) return X.over && X.over.result === 'dead' ? -1e6 : talk ? -1e5 : 1e4 - n;   // a talk that ends mid-round ended in Anger
    const P = C.preview(X), d = X.hero.body - at.me, kept = X.hero.keep ? Math.max(0, X.hero.guard - (P.incoming || 0)) : 0;
    const common = X.foe.hex * 2.5 + (d > 0 ? d : d * w) - w * P.taken + kept * .4 + X.hero.bonus * 5 + (X.foe.weak > at.weak ? 3 : 0);
    if (talk) return common - (P.rattled ? 4 * w : 0) + (X.foe.terms - at.terms) - (X.foe.anger - at.anger) * (X.foe.anger >= C.ANGER - 1 ? 9 : 3) + (X.hero.lever - at.lever) * left * 2 + (X.foe.patience - S.foe.patience) * 6;
    if (P.dies) return -1e6 + (at.body - X.foe.body);
    return common + (at.body - X.foe.body) - (P.wound ? 5 * w : 0) + (P.fellsLate ? 5e3 : 0) - (C.wounds(X) - at.w) * 6; };
  const go = (X, seq) => { const v = score(X, seq.length); if (v > top) { top = v; plan = seq; } if (X.phase !== 'play' || X.stage !== at.stage) return; const seen = new Set();
    for (const c of X.hand) { if (seen.has(c.id) || C.CARDS[c.id].chance || C.refusal(X, c)) continue; seen.add(c.id); const Y = structuredClone(X); C.play(Y, c.uid); go(Y, seq.concat(c.uid)); } };
  go(S, []); for (const uid of plan) C.play(S, uid); }

// rewards: rest when hurt, the talk card before a talk, otherwise the first card offered
function reward(S) { const hurt = S.hero.body < S.hero.max * .55 || C.wounds(S); let i = S.offer.findIndex((o, k) => !o.taken && (hurt ? o.type === 'rest' : o.type === 'card' && (k === 1 || S.offer[1].type !== 'card' || C.CARDS[S.offer[1].id].deck !== 'parley')));
  if (i < 0) i = S.offer.findIndex(o => !o.taken && o.type !== 'shed'); C.choose(S, i); }

const pad = (s, n) => String(s).padEnd(n);
console.log(pad('hero', 11) + pad('policy', 10) + pad('beat 1', 8) + pad('talk: written / fair / its / ruin', 36) + pad('terms', 7) + pad('beat 3', 8) + pad('rounds 1/3', 12) + pad('body left', 11) + 'wounds');
for (const hero in C.HEROES) for (const p in POLICIES) { if (process.argv[3] && process.argv[3] !== hero) continue; const beat = [0, 0, 0], rounds = [0, 0, 0], fights = [0, 0, 0], band = { written: 0, fair: 0, its: 0, ruin: 0 }; let left = 0, wounds = 0, terms = 0, talks = 0;
  for (let i = 0; i < N; i++) { const S = C.start(hero, 1000 + i * 7919); let rail = 0, got = 0;
    while (S.phase !== 'over' && rail++ < 400) { if (S.phase === 'reward') { reward(S); continue; } const st = S.stage, r = S.round, before = C.wounds(S), talk = S.arena === 'parley', t0 = S.foe;
      blind(S); if (S.phase === 'play' && S.stage === st) best(S, POLICIES[p]); if (S.phase === 'play' && S.stage === st) C.endRound(S); got += Math.max(0, C.wounds(S) - before);
      if (S.phase !== 'play' || S.stage !== st) { fights[st]++; rounds[st] += r; if (talk) { band[S.fell]++; terms += t0.terms; talks++; } if (S.phase === 'reward' || (S.over && S.over.result === 'won')) beat[st]++; } }
    wounds += got; if (S.over && S.over.result === 'won') left += S.hero.body / S.hero.max; }
  const pc = n => (100 * n / (talks || 1)).toFixed(0);
  console.log(pad(hero, 11) + pad(p, 10) + pad((100 * beat[0] / N).toFixed(0) + ' %', 8) + pad(`${pc(band.written)} / ${pc(band.fair)} / ${pc(band.its)} / ${pc(band.ruin)}`, 36) + pad(talks ? (terms / talks).toFixed(0) : '-', 7)
    + pad((100 * beat[2] / N).toFixed(0) + ' %', 8) + pad([0, 2].map(i => fights[i] ? (rounds[i] / fights[i]).toFixed(1) : '-').join(' / '), 12) + pad(beat[2] ? (100 * left / beat[2]).toFixed(0) + ' %' : '-', 11) + (wounds / N).toFixed(1)); }
