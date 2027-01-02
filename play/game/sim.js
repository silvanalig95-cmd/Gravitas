// Gravitas — the simulator. Bots play fights and whole runs so that numbers can be compared before a person plays them.
//   node play/game/sim.js duels [n] [--world test]   every starting character against every enemy, at three levels
//   node play/game/sim.js runs [n] [--world test]    whole runs on the map: how many moves and days they last, and what kills them
//   node play/game/sim.js foes [n] [--grown] [--only a,b] [--levels 0,3,6] [--json file] [--jobs 4]
//                                                     every enemy round by round: fights won, Health lost, rounds, what the enemy shows a round,
//                                                     and the share of its rounds that attack, do something else, only gain Guard, or do nothing;
//                                                     and what each round asks of you: a threat, a set-up that pays, or nothing (a dead round), with the longest run of dead rounds
//   node play/game/sim.js turns [n] [--only a,b] [--levels 0,3,6]
//                                                     every enemy against a deck of cheap cards played in long turns, and against an ordinary grown deck
//                                                     held to 3 cards a round. Each side's Health lost is set against that side's mean over the enemies shown,
//                                                     so an enemy that costs the long turn more than the short one stands out: which enemies answer a long turn
// duels and runs print the share of dead rounds as well.
// The bots are plain. They show which numbers are far out, not how a good player fares.
'use strict';
const X = require('./fight.js'), R = require('./run.js');
require('./draft.js');   // which cards of two schools the Journey offers (Run.ALSO.stands)

// A copy to try things on. The bots do not know how the dice fall when a broken enemy tries to get away (fight.js, A BROKEN ENEMY): on a copy nothing is thrown, F.maybe keeps the chance, and value() weighs it.
const copy = S => { const C = X.clone(S); if (C.fight) C.fight.blind = true; return C; };
// ---- the fight bot: tries the orders of play open this round and keeps the one that leaves it best off ----
const burdensIn = S => { const F = S.fight; let n = 0; for (const l of [F.hand, F.draw, F.discard]) for (const c of l) if (X.CARDS[c.id].type === 'burden') n++; return n; };
// ---- a broken enemy (fight.js): the three ends, each worth so many Health of yours: slain (the trophy and the coin), got away (half the coin), let go (what it gives). ----
// They are read once from the fight as it stands (endsOf), before the bot tries anything. A broken enemy can be let go at any time, so its fight is as good as won: what is left to weigh is what going on costs and what it may still bring.
const ENDS0 = { slay: 0, away: 0, go: 0 }, WORTH = { coin: .5, trophy: [9, 3], lead: 1, favour: 3, tale: 2.5, gear: [5, 2], nerve: 2, round: 12 }; let ENDS = ENDS0;
function endsOf(S) { const F = S.fight; let st = null; try { st = R.stakes(S); } catch (e) { /* a duel outside a run */ } if (!st) return ENDS0; const T = st.trophy, G = st.spare, m = S.me, n = G ? +((/\d+/.exec(G.short) || [1])[0]) : 0;
  const go = !G ? 0 : G.worth != null ? G.worth : G.kind === 'lead' ? WORTH.lead * n : G.kind === 'gear' ? WORTH.gear[0] + (/ of /.test(G.short) ? WORTH.gear[1] : 0) : G.kind === 'rest' ? Math.min(m.max - m.body, Math.ceil(m.max * .2)) + (m.nerve < m.nerveMax ? WORTH.nerve : 0) : WORTH[G.kind] || 0;
  return { slay: WORTH.coin * st.coin + (T && T.shown && T.leaves ? WORTH.trophy[0] + WORTH.trophy[1] * ((X.CARDS[T.id] || {}).tier || 1) : 0), away: WORTH.coin * st.half, go }; }
function broken(S) { const F = S.fight, f = F.foe, Q = X.flight(S) || {}, base = 1e5 + S.me.body * 12, rounds = Math.max(.3, (f.body + f.guard * .5 - (f.hex || 0) - (f.bleed || 0) * .5) / WORTH.round + (f.armour || 0) * .1), stays = Q.stand ? 1 : Math.pow(1 - (Q.now ? Q.chance : Q.next || 0) / 100, Math.max(0, rounds - (Q.now ? .5 : 1))), costs = (Q.stand ? 8 : 3.5) + f.lvl * .5;
  const on = stays * ENDS.slay + (1 - stays) * ENDS.away - costs * Math.max(0, rounds - .5), v = base + 12 * Math.max(ENDS.go, on), p = (F.maybe || 0) / 100; return p ? (1 - p) * v + p * (base + 12 * ENDS.away) : v; }
function value(S, was) { const F = S.fight, f = F.foe; if (F.done === 'dead') return -1e6; if (F.done === 'slain' || F.done === 'broke') return 1e5 + S.me.body * 12 + 12 * ENDS[F.done === 'slain' ? 'slay' : F.escaped ? 'away' : 'go'] - (burdensIn(S) - was.burdens) * 30;
  if (X.brokenNow(f)) return broken(S) - (burdensIn(S) - was.burdens) * 30; if (F.done === 'left') return S.me.body * 3 - f.body;
  return S.me.body * 2.2 - f.body * 1.1 - f.guard * .3 + (f.hex || 0) * 2.4 + (f.bleed || 0) * .7 + (f.fear || 0) * 1.6 + (f.weak || 0) * 1.5 + F.me.guard * .25 - (F.me.hex || 0) * 2 - (burdensIn(S) - was.burdens) * 9 + Object.keys(F.pw || {}).length * 4; }
// ---- Stance, Falters, Stays (EFFECTS.md): what the bot knows of them. Each part is 0 in a fight that has none of the three. ----
// Falters needs nothing here: the bot ends the round on a copy for every order of play it tries, and there a faltered attack deals half.
// A card of the enemy that stays is there again next round. What it takes is counted for the rounds it would go on, so that the bot pays what stops it when that is cheap.
const staysOn = S => { const F = S.fight; let v = 0; for (const c of F.foe.shown) { const K = X.def(c); if (!K.until || c.gone) continue; let n = 0;
    for (const e of K.fx || []) { try { if (e[0] === 'hit') n += X.foeHit(S, c); else if (e[0] === 'lose') n += X.num(S, e[1], 'foe', c); } catch (x) { n += 4; } } v += 2.2 * n * 1.5; } return v; };
{ const value0 = value; value = (S, was) => { const v = value0(S, was); return S.fight.done ? v : v - staysOn(S); }; }
// ---- Rites and allies (fight.js, "Rites and allies"): what the bot knows of them. Each part is 0 in a fight that has none. ----
// A Rite that stands is worth a share of what it gives Ripe, the larger the nearer it is, and an ally is worth its Health and its deed. RITE_WORTH scales the guess (0: a bot that thinks a standing Rite worth nothing).
const FX_WORTH = { fieldHit: e => 1.1 * (+e[1] || 0), hit: e => 1.1 * (+e[1] || 0), lose: e => 1.1 * (+e[1] || 0), fieldGuard: e => .7 * (+e[1] || 0), guard: e => .7 * (+e[1] || 0), heal: e => 2 * (+e[1] || 0), weak: e => 5 * (+e[1] || 1), stall: () => 12, draw: e => 3 * (+e[1] || 1), keep: () => 2, cut: e => .8 * (+e[1] || 0) };
const fxWorth = fx => (fx || []).reduce((t, e) => t + (e[0] === 'if' ? Math.max(fxWorth(e[2]), fxWorth(e[3])) : FX_WORTH[e[0]] ? FX_WORTH[e[0]](e) : 0), 0);
let RITE_WORTH = 1;
function fieldWorth(S) { const F = S.fight, R = F.rite, A = F.ally; let v = 0; if (R) { const K = X.def(R), at = X.ripeAt(R), near = Math.min(1, R.n / at); v += RITE_WORTH * (fxWorth(K.ripe) * (.3 + .6 * near) + fxWorth(K.each) * .8); } if (A) v += A.body * 1.1 + fxWorth(X.def(A).deed) * 1.2; if (F.foe.ally) v -= F.foe.ally.body * .8; return v; }
{ const value1 = value; value = (S, was) => { const v = value1(S, was); return S.fight.done ? v : v + fieldWorth(S); }; }
// a step of the bot: a card of the hand by its uid, 'release' (the Rite is let go, which is no card), or 'block' (the way of a broken enemy is blocked)
let step = (S, first) => first === 'release' ? X.release(S) : first === 'block' ? X.block(S) : X.play(S, first);
// The plan below tries the cards of the hand. Where a Rite can be released, the bot also looks at the round with the Rite released first, and takes that where it ends better.
// A card that wants the Rite standing is so played before the release, and one that wants it released after: the bot plans again after every step.
const withRelease = plan0 => (S, budget) => { const best = plan0(S, budget); if (!S.fight.rite || X.releasable(S)) return best; const N = copy(S); X.release(N); const was = { burdens: burdensIn(S) }, v = N.fight.done ? value(N, was) : plan0(N, budget).v; return v > best.v ? { v, first: 'release' } : best; };
// What the Stance of the last card gives for the next round, which the state after the round does not show: a stronger first attack, cards, Effort.
const stanceNext = T => { if (!X.standing(T).length) return 0; const s = X.stance(T); return s ? s.once * .15 + s.draw * 2.5 + s.effort * 6 + s.guardNext * .4 : 0; };
// The order in which plays are tried: a hand with Stance cards tries them last, so that the first lines looked at end on one of them.
const tries = T => { const h = T.fight.hand; return h.some(c => X.def(c).stance) ? h.filter(c => !X.def(c).stance).concat(h.filter(c => X.def(c).stance)) : h; };
function answer(S) { const F = S.fight; if (!F.ask) return; if (F.ask.do === 'pick') { const was = { burdens: burdensIn(S) }, best = F.ask.opts.map(o => { const N = copy(S); X.choose(N, [o.uid]); if (!N.fight.done) X.endRound(N); return { uid: o.uid, v: value(N, was) }; }).sort((a, b) => b.v - a.v)[0]; X.choose(S, [best.uid]); return; }
  const worth = c => { const K = X.def(c); return K.type === 'burden' ? -9 : K.cost == null ? -5 : K.tier + (K.cost <= F.me.effort ? 1 : 0); }; X.choose(S, F.hand.slice().sort((a, b) => worth(a) - worth(b)).slice(0, F.ask.n).map(c => c.uid)); }
function plan(S, budget) { const was = { burdens: burdensIn(S) }; let best = { v: -Infinity, first: null }, nodes = 0;
  (function go(T, first) { nodes++; const E = copy(T); X.endRound(E); const v = value(E, was) + stanceNext(T) - (first ? 0 : .01); if (v > best.v) best = { v, first }; if (nodes >= budget || T.fight.done) return;
    const tried = {}; for (const c of tries(T)) { const k = c.id + (c.up ? '+' : ''); if (tried[k] || X.refusal(T, c)) continue; tried[k] = 1; const N = copy(T); X.play(N, c.uid); answer(N); if (N.fight.done) { const v2 = value(N, was); if (v2 > best.v) best = { v: v2, first: first || c.uid }; continue; } go(N, first || c.uid); if (nodes >= budget) return; } })(S, null);
  return best; }
// ---- expansion 1 (added lines): what the bots must know to play the cards of design/cards/expansion-1.md ----
// A card in play is worth the rounds it still has: the more of the enemy is left, the more. A card that would leave play loses that worth, so a bot plays to keep it
// (an attack card for Raised Axe, three attacks for Momentum). What a card played makes hold for the fight, a round made Read, an enemy Stalled next round and Effort
// carried over count too. Two cards in play are weighed by what they cost: Run Hot only while Health is plentiful, No Way Out only once the Fear is there.
const IN_PLAY = { runhot: S => S.me.body > 18 ? 9 : -12, nowayout: S => (S.fight.foe.fear || 0) >= 9 ? 12 : -8 };
{ const value0 = value; value = function (S, was) { const v = value0(S, was), F = S.fight; if (F.done || X.brokenNow(F.foe)) return v; const long = Math.min(1, F.foe.body / 40);
    return v + (F.inPlay || []).reduce((t, c) => t + (IN_PLAY[c.id] ? IN_PLAY[c.id](S) : 6 + 3 * (X.def(c).tier || 0)), 0) * long + (F.standing || []).filter(e => !e.round).length * 4 * long + (F.readThis ? 3 : 0) + (F.foe.stalled ? 8 : 0) + (F.banked || 0) * 6; }; }
// A choice among the cards of the hand (Keep It Back, Think Ahead): the bot keeps or puts back the best card it cannot pay for now, else its dearest; never a Burden while another card is there.
{ const answer0 = answer; answer = function (S) { const F = S.fight, A = F.ask; if (!A || A.do !== 'pick' || !A.opts.length || !A.opts.every(o => o.hand) || /Burden/.test(A.say || '')) return answer0(S);
    const worth = o => { const c = F.hand.find(k => k.uid === o.uid), K = c && X.def(c); if (!K) return -99; if (K.type === 'burden' || K.cost == null) return -50; return (X.cost(S, c) > F.turn.effort ? 10 : 0) + (K.tier || 0) * 2 + K.cost; };
    X.choose(S, [A.opts.slice().sort((a, b) => worth(b) - worth(a))[0].uid]); }; }
// What the bot must know to play the second expansion (Wind-up, Blessed, Forbidden, Traps, Pledges, what lasts for the fight), and how it answers what those cards ask.
{ const RATE = { attack: 1.3, guard: .7, other: .6, all: 2.4 }, POWER = { rope: 12, wheel: 14, boat: 10, cold: 12, barber: 8, snares: 6, twoOaths: 22, tears: 8, longWatch: 12, page: 12, floor: 8, ring: 12, straw: 18, unmarkedOath: 8, handMore: 9 };
  const fw = fx => (fx || []).reduce((t, e) => t + (e[0] === 'effortNext' || e[0] === 'effort' ? 6 * e[1] : e[0] === 'drawNext' ? 3 * e[1] : e[0] === 'bleed' ? 1.2 * (Array.isArray(e[1]) ? e[1][0] + 3 : e[1]) : e[0] === 'cancelIt' ? 9 : e[0] === 'turn' && e[1] === 'reflectAll' ? 24 : 0), fxWorth(fx));
  const value0 = value; value = (S, was) => { const v = value0(S, was), F = S.fight; if (F.done || F.flee || !F.turn) return v; const long = Math.min(1, F.foe.body / 40); let x = 0; if (!F.turn.played) x += (F.turn.effort - 3) * 6 + (F.hand.length - 5) * 2.5;
    for (const l of [F.hand, F.draw, F.discard]) for (const c of l) { if (c.blest) x += 3 * c.blest * long; if (c.less) x += 4; if (c.id === 'recruit') x += 2.5 * long; }
    for (const b of F.ban || []) x += b.n * (RATE[b.kind] || 1) * Math.min(4, b.to - Math.max(F.round, b.at) + 1) * long; for (const p of F.pledges || []) x += .6 * fw(p.fx); for (const p of F.prep || []) x += (p.again ? 28 : 0) * long; for (const p of F.later || []) x += .7 * fw(p.fx);
    for (const c of F.inPlay || []) if (X.def(c).trap) x += .75 * fw(X.def(c).trap.fx) - 6 - 3 * (X.def(c).tier || 0) * long; if (F.debt) x -= 1.6 * F.debt; for (const d of F.doom || []) if (d.on === 'foe') x += .9 * d.n; for (const k in POWER) if (F.pw[k]) x += POWER[k] * long; x += (F.foe.unlearned || []).length * 14 * long; if (F.foe.sameNext) x += 2; return v + x; };
  const answer0 = answer; answer = S => { const F = S.fight, A = F.ask; if (!A || A.do !== 'pick' || !A.opts.length) return answer0(S); const go = f => X.choose(S, [A.opts.slice().sort((a, b) => f(b) - f(a))[0].uid]), hand = o => F.hand.find(k => k.uid === o.uid), pay = c => X.cost(S, c) != null && X.cost(S, c) <= F.turn.effort;
    if (/^Say what lies/.test(A.say)) { const n = { attack: 0, guard: 0, other: 0 }; for (const c of F.draw) { const t = X.def(c).type; n[t === 'attack' || t === 'guard' ? t : 'other']++; } return go(o => n[o.fx[0][1]]); }
    if (/to bless$/.test(A.say)) return go(o => { const c = hand(o), K = X.def(c); return (pay(c) ? 4 : 0) + (K.type === 'attack' ? 2 : 1) - (X.cost(S, c) || 0) + ((K.traits || []).includes('once') ? -5 : 0); });
    if (/to upgrade$/.test(A.say)) return go(o => (pay(hand(o)) ? 4 : 0) + (X.def(hand(o)).tier || 0)); if (/to copy$/.test(A.say)) return go(o => (pay(hand(o)) ? 3 : 0) + 2 * (X.def(hand(o)).tier || 0) + X.cost(S, hand(o)));
    if (/^Choose a card to set aside|that is taken$/.test(A.say)) return go(o => { const K = X.def(hand(o)); return K.type === 'burden' ? 9 : -(K.tier || 0) * 2 - (pay(hand(o)) ? 1 : 0) + (['strike', 'guard'].includes(K.id) ? 1 : 0); });
    if (/take into your hand$/.test(A.say) && A.opts.every(o => o.id)) return go(o => { const K = X.def(o); return (K.tier || 0) * 2 + (K.cost != null && K.cost <= F.turn.effort ? 3 : 0) + (K.cost || 0); }); return answer0(S); }; }

// ---- EXPANSION 3R: what the bots must know of the repaired cards (design/cards/expansion-3r.js) begin ----
// A number that grows is worth what it begins with and a little of what it grows by. The damage promised for the next round (a stronger first attack, stronger attacks), Red Mist, a blade that is still coated,
// a Doom that still has room, and what the breaking of the enemy will cost it.
for (const k of ['fieldHit', 'lose', 'cut', 'fieldGuard']) { const f = FX_WORTH[k]; FX_WORTH[k] = e => Array.isArray(e[1]) ? f([e[0], e[1][0] + 1.5 * (e[1][2] == null ? 1 : e[1][2])]) : f(e); }
Object.assign(IN_PLAY, { nowayout: S => (S.fight.foe.fear || 0) >= 5 ? 14 : -8, headsenthome: S => (S.fight.foe.fear || 0) >= 7 ? 22 : 11, momentum: S => 12 + 3 * Math.max(0, ...(S.fight.inPlay || []).map(c => c.gathered || 0)) });
{ const value0 = value; value = (S, was) => { const v = value0(S, was), F = S.fight; if (F.done || F.flee || !F.turn) return v; const long = Math.min(1, F.foe.body / 40), P = F.pw; let x = 0; if (!F.turn.played) x += .75 * (F.turn.once || 0) + 1.6 * (F.turn.edge || 0);
    if (P.firstEdge) x += 4 * long; if (P.butcher) x += 8 * long; if (P.coat) x += 1.8 * P.coat * P.coatHex * long; if (P.onBreak && F.foe.breakAt > 0) x += .5 * P.onBreak; if (P.still) x += 6 * long; for (const d of F.doom || []) if (d.on === 'foe' && d.room) x += .3 * d.room; return v + x; }; }
// ---- EXPANSION 3R end ----

// EXPANSION 3A begin: what the bot knows of The Long Winter (fight.js, the block of the same name): Frozen cards, cards put by or made cheaper, the laws of its enemies, what those cards ask, and gear used by a button
{ const POWER = { quarters: 8, rations: 12 }, value0 = value;
  value = (S, was) => { const v = value0(S, was), F = S.fight, f = F.foe; if (F.done || F.flee || !F.turn || X.brokenNow(f)) return v; const long = Math.min(1, f.body / 40), D = X.FOES[f.id] || {}; let x = 0;
    for (const l of [F.hand, F.draw, F.discard]) for (const c of l) { if (c.frost) x -= l === F.hand ? 4 : 2; if (c.coal) x += 5 * c.coal * long; } for (const b of F.banked3 || []) x += 4 + 3 * (X.def(b.k).cost || 0); for (const k in POWER) if (F.pw[k]) x += POWER[k] * long;
    if (D.starves) x -= 4 * (f.starved || 0) * long; if (D.eats) x -= 5 * (f.fedBy || 0) * long; if (D.hungers) x -= 3 * f.rage; return v + x; };
  const answer0 = answer; answer = S => { const F = S.fight, A = F.ask; if (!A || A.do !== 'pick' || !A.opts.length || !/^Choose a card (?:to put by|that costs less|to give up)$/.test(A.say)) return answer0(S); const card = o => F.hand.find(k => k.uid === o.uid), pay = c => { const n = X.cost(S, c); return n != null && n <= F.turn.effort; };
    const worth = /to give up$/.test(A.say) ? o => { const c = card(o), K = X.def(c); return (X.cost(S, c) || 0) * 3 - (K.tier || 0) * 2 + (K.type === 'burden' ? 8 : 0); } : o => { const c = card(o), K = X.def(c); return (K.cost || 0) * 4 + (K.tier || 0) + (/to put by$/.test(A.say) && !pay(c) ? 6 : 0); };
    X.choose(S, [A.opts.slice().sort((a, b) => worth(b) - worth(a))[0].uid]); }; }
// Gear with a button: the step 'use:<id>'. It can be used once in a fight, so the round has to end better by TOOL_KEEP than without it, by less the nearer the end of the fight is
const TOOL_KEEP = 9, withTools = plan0 => (S, budget) => { const best = plan0(S, budget), F = S.fight, was = { burdens: burdensIn(S) }; let out = best; if (F.ask || X.brokenNow(F.foe)) return best; const keep = TOOL_KEEP * Math.min(1, F.foe.body / 30) * (S.me.body < S.me.max * .35 ? .4 : 1);
  for (const t of X.tools(S)) { if (t.why) continue; const N = copy(S); X.useTool(N, t.id); const v = (N.fight.done ? value(N, was) : plan0(N, budget).v) - keep; if (v > out.v) out = { v, first: 'use:' + t.id }; } return out; };
{ const step0 = step; step = (S, first) => typeof first === 'string' && first.startsWith('use:') ? X.useTool(S, first.slice(4)) : step0(S, first); }
plan = withTools(plan);
// EXPANSION 3A end
// ==== EXPANSION 3C begin (The Old Things): what the bots must know of the eight enemies and of the 35 cards ====
// A card the Bride still owes, the count of the stone, what a Burden given and a name sold cost for the rest of the fight, and what a power, a dam or a truce will bring. Each part is 0 in a fight without them.
{ const HARM = { hit: 2.2, hex: 2, heal: 1.1, guard: .3 }, harm = (id, up) => { const K = X.CARDS[id], fx = up && K.up && K.up.fx || K.fx || []; return fx.reduce((t, e) => t + (e[0] === 'drawNext' ? 3 * -e[1] : e[0] === 'burden' ? 9 : HARM[e[0]] ? HARM[e[0]] * (+e[1] || (e[1] || [])[0] || 0) : 0), 0); };
  const value0 = value; value = (S, was) => { const v = value0(S, was), F = S.fight; if (F.done || !F.turn) return v; const f = F.foe, odd = S.blind ? null : (X.FOES[f.id] || {}).odd, rounds = Math.min(5, f.body / 14), long = Math.min(1, f.body / 40); let x = 0;
    if (f.offer && f.offer.pair) x -= .6 * f.shown.filter(k => k.owed).reduce((t, k) => t + harm(k.id, true), 0); if (odd === 'counted') x += [0, 3, 7][(F.tally || 0) % 3]; if (f.rendered) x -= f.rendered * 4 * rounds; if (f.sold) x += f.sold * ((14 + 3 * f.lvl) * .5 - 5 * rounds); if (odd === 'well') x += Math.min(2, F.turn.effort - 3); if (odd === 'mill') x -= ((f.wheel || 0) % 4 === 3 ? 6 : 0);
    if (F.pw.midwife) x += (4 + Math.min(18, f.hex) * .8) * long; if (F.pw.lesson) x += 14 * long; if (F.pw.fair) x += 12 * long; if (F.pw.guardMore) x += 3 * F.pw.guardMore * long; if (F.dam) x += 1.1 * Math.min(F.dam.max, F.dam.sum * 1.5) + 4; if (F.peaceTo >= F.round) x += 12; return v + x; }; }
// Before its first card of a round the bot tries each answer to what the enemy asks, and keeps the one after which its best round ends best. A bot that does not look (S.blind) leaves the first answer as it stands.
const answerOffer = S => { const F = S.fight; if (F.offered === F.round || S.blind) return; F.offered = F.round; const O = X.offer(S); if (!O || O.fixed || O.opts.length < 2) return; let best = null; for (const o of O.opts) { const N = copy(S); X.pickOffer(N, o.key); const v = plan(N, 30).v; if (!best || v > best.v + .01) best = { v, key: o.key }; } X.pickOffer(S, best.key); };
// Through the door only where there is somewhere to go: when the best round it can find still leaves it near death and the door is far from beaten.
const throughDoor = S => { const F = S.fight; if (S.blind || !(S.map || S.g || F.leads) || (X.FOES[F.foe.id] || {}).odd !== 'door' || F.ask || F.foe.body < 14) return false; return plan(S, 40).v < -1e5 || S.me.body <= S.me.max * .3; };
// ==== EXPANSION 3C end ====
// ==== EXPANSION 3B: The Unburied begin ==== what the bot must know of the new Allies, of the cards that use the discard pile, and of the rules of the eight enemies.
// ASKS3B.on = false gives the bot that does not know what those enemies ask; x3b.test.js --questions sets the two side by side.
const ASKS3B = { on: true };
{ const grown = n => Array.isArray(n) ? (n[0] || 0) + (n[3] || 6) * .5 : +n || 0; for (const [k, r] of [['fieldHit', 1.1], ['fieldGuard', .7], ['fearFlat', 1.4], ['hexFlat', 2.4], ['litany', 1.5], ['drawNext', 3], ['allyHeal', .8]]) FX_WORTH[k] = e => r * grown(e[1]); FX_WORTH.shed1 = () => 4;
  Object.assign(FX_WORTH, { deedNow: () => 3 });
  const value0 = value; value = (S, was) => { const v = value0(S, was), F = S.fight; if (F.done || F.flee || !F.turn) return v; const f = F.foe, long = Math.min(1, f.body / 40), D = X.FOES[f.id] || {}; let x = 0; if (F.pw.foulHex) x += 9 * long; if (F.pw.nineNights) x += (4 + Math.min(20, f.fear || 0) * .8) * long;
    for (const c of F.discard) { const K = X.def(c); if (K.lies) x += 1.4 * fxWorth(K.lies) * long; } if (F.ally) { const K = X.def(F.ally); x += .35 * fxWorth(K.falls) + .6 * fxWorth(K.struck) + (K.saves ? 10 : 0); }
    if (!ASKS3B.on) return v + x; if (D.rentBack) for (const k of F.rent || []) { const K = X.def(k); x -= 1 + 2.5 * (K.cost || 0) + 1.5 * (K.tier || 0); } if (f.id === 'bier' && F.round < 6) x -= f.body * .5; if (D.gifts) x -= (2 + 16 * f.body / f.max) * Math.min(6, F.gifts || 0); if (D.getsUp && !f.upAgain && f.body < 8) x -= 5; if (D.voicesOf) x += 10 * (f.silent || []).length;
    if (D.learns && !f.learnt) { const t = F.uTally || {}, l = Object.keys(t).sort((a, b) => t[b] - t[a]).slice(0, D.learns); for (const k of l) for (const e of X.def('m_' + k).fx) x -= e[0] === 'hit' ? .8 * e[1] * ((e[2] || {}).times || 1) : e[0] === 'guard' ? .4 * e[1] : 1.5 * e[1]; }
    return v + x; };
  const answer0 = answer; answer = S => { const F = S.fight, A = F.ask; if (!A || A.do !== 'pick' || !A.opts.length || A.opts.some(o => o.hand)) return answer0(S); const go = f => X.choose(S, [A.opts.slice().sort((a, b) => f(b) - f(a))[0].uid]), T = o => { const K = X.def(o); return (K.tier || 0) * 2 + (K.cost || 0); };
    if (A.say === 'Choose a card to set aside' && A.opts.every(o => o.id)) return go(o => X.def(o).type === 'burden' ? 99 : -T(o)); if (/on top of your draw pile$/.test(A.say) && A.opts.every(o => o.id)) return go(T);
    if ((X.FOES[F.foe.id] || {}).gifts && A.opts.length === 3 && A.opts[1].fx && JSON.stringify(A.opts[1].fx).includes('draw')) { const was = { burdens: burdensIn(S) }; return go(o => { const N = copy(S); X.choose(N, [o.uid]); return N.fight.done || N.fight.ask ? value(N, was) : plan(N, 10).v; }); }
    return answer0(S); }; }
// ==== EXPANSION 3B end ====

// ==== EXPANSION 4B begin ==== what the bot must know of the 60 cards of design/cards/expansion-4b.js: what an effect promised for next round is worth, the three powers, and the Rites that grow with what you did
{ const grown = n => Array.isArray(n) ? (n[0] || 0) + (n[3] || 6) * .5 : +n || 0; for (const [k, f] of Object.entries({ guardFlat: e => .7 * grown(e[1]), ripen: e => 3 * grown(e[1]), drop: () => 8, winBack: e => 1.2 * grown(e[1]), later: e => .7 * fxWorth(e[2]), turn: e => e[1] === 'open' ? 4 : 0, bleed: e => 1.2 * grown(e[1]), twiceIn: () => 9 })) if (!FX_WORTH[k]) FX_WORTH[k] = f;
  const POWER = { philene: 10, lastWinter: 18, halvel: 16 }, has = (F, id) => [F.hand, F.draw, F.discard].some(l => l.some(c => c.id === id)), sets = K => (K.traits || []).includes('once') || K.id === 'recruit';
  Object.assign(IN_PLAY, { j4_pace: S => 3 + 2 * [S.fight.hand, S.fight.draw, S.fight.discard].flat().filter(c => X.def(c).type === 'companion').length, j4_hands: () => 12, j4_round: S => 7 + 40 / (4 + S.me.deck.length), j4_altarsafe: () => 9, j4_leftover: S => 3 + 2.5 * Math.min(6, [S.fight.hand, S.fight.draw, S.fight.discard].flat().filter(c => sets(X.def(c))).length) + (S.fight.pw.lastWinter ? 20 : 0), j4_loom: () => 0 });
  const value0 = value; value = (S, was) => { const v = value0(S, was), F = S.fight; if (F.done || F.flee || !F.turn || X.brokenNow(F.foe)) return v; const long = Math.min(1, F.foe.body / 40), R = F.rite; let x = 0;
    for (const k in POWER) if (F.pw[k]) x += POWER[k] * long; if (F.paid && (has(F, 'j4_skorvald') || has(F, 'j4_names'))) x += .5 * Math.min(20, F.paid) * long;
    if (R && /^j4_(?:moot|altar|leans)$/.test(R.id)) { const near = Math.min(1, R.n / X.ripeAt(R)); for (const e of X.def(R).ripe) if (Array.isArray(e[1])) x += 1.1 * (X.num(S, e[1], 'me', R) - e[1][0] - 1.5 * e[1][2]) * (.3 + .6 * near); }
    if (S.me.deck.some(c => c.id === 'j4_grind')) x += 1.5 * long * Math.max(0, [F.hand, F.draw, F.discard, F.inPlay || []].flat().filter(c => c.up).length - S.me.deck.filter(c => c.up).length); return v + x; }; }
// ==== EXPANSION 4B end ====
// ==== EXPANSION 5F begin ==== what the bot must know of the cards of design/cards/expansion-5f.js: what its new effects promise, the two powers, and the cards in play that are worth as much as the deck feeds them
{ const grown = n => Array.isArray(n) ? (n[0] || 0) + (n[3] || 6) * .5 : +n || 0; for (const [k, f] of Object.entries({ conjure: e => 3.5 * (e[2] || 1), once: e => .6 * grown(e[1]), onceNext: e => .6 * grown(e[1]), edge: e => 2 * grown(e[1]), hex: e => 2.4 * grown(e[1]), litanyFrom: e => .7 * e[2], stanceNow: () => 7, lastly: e => .5 * fxWorth(e[2]), effort: e => 6 * e[1], effortNext: e => 6 * e[1] })) if (!FX_WORTH[k]) FX_WORTH[k] = f;
  const all = S => [S.fight.hand, S.fight.draw, S.fight.discard].flat().map(c => X.def(c)), count = (S, f) => all(S).filter(f).length, T = (K, t) => (K.traits || []).includes(t);
  Object.assign(IN_PLAY, { u5_body: S => 4 * Math.min(5, X.COUNT.oaths(S, 'me') / 2), u5_deed: S => 2 + count(S, K => T(K, 'oath')), u5_hedge: () => 11, u5_glass: S => Math.min(18, 1.1 * S.fight.foe.hex), u5_eleven: S => S.fight.ws ? 11 : 7, u5_house: S => Math.min(14, 1.6 * count(S, K => K.type === 'attack')), u5_miles: S => S.fight.ws ? 12 : 9, u5_thousand: S => 2 + 3 * count(S, K => T(K, 'foul')), u5_poleaxe: S => Math.min(16, 3 * count(S, K => K.cost >= 2)),
    u5_answer: () => 14, u5_candle: S => Math.min(8, count(S, K => T(K, 'litany'))), u5_priest: S => S.fight.ws ? Math.min(12, 2 * count(S, K => T(K, 'litany'))) : 1, u5_prince: S => 2 + 2 * count(S, K => /Blood\*\* \[/.test(K.text || '')), u5_halfway: () => 14 });
  const POWER = { bothPay: S => 3 * count(S, K => JSON.stringify(K.fx || []).includes('"pledge"')), notAsked: S => S.fight.ws ? 2 * count(S, K => JSON.stringify(K.fx || []).includes('"pledge"')) : 0 };
  const value0 = value; value = (S, was) => { const v = value0(S, was), F = S.fight; if (F.done || F.flee || !F.turn || X.brokenNow(F.foe)) return v; let x = 0; for (const k in POWER) if (F.pw[k]) x += POWER[k](S); return v + x * Math.min(1, F.foe.body / 40); }; }
// ==== EXPANSION 5F end ====
// ==== EXPANSION 4c begin ====
// what the bots must know of The Drowned Shore: cards in the net and cards sent for, the villagers, the rope, the breath, the stakes, and what the new trophies bring. A bot that does not look (S.blind) knows none of it
{ Object.assign(FX_WORTH, { falseOne: () => 7, haul: () => 5, bothEdge: e => .5 * e[1], saved: e => 2 * e[1], breach: () => 0 });
  const value0 = value; value = (S, was) => { const v = value0(S, was), F = S.fight; if (F.done || F.flee || !F.turn) return v; const f = F.foe, D = X.FOES[f.id] || {}, long = Math.min(1, f.body / 40); let x = 0;
    if (F.pw.stake) x += 9 * F.pw.stake * long; if (F.pw.ebbflood) x += 3 * F.pw.ebbflood * long; for (const b of F.haul || []) x += 4 + 3 * (X.def(b.k).cost || 0); if (S.blind || !D.shore) return v + x;
    if (D.nets) for (const b of F.net || []) x += 2 + 3 * (X.def(b.k).cost || 0) - 4 * long; if (D.folk) x -= 2.5 * (F.folk || 0) * long; if (D.rope) x -= 5 * (F.rope || 0) - (F.ashore > F.round ? 6 : 0); if (D.breath) x += 2.2 * F.breath * long; if (D.stakes) x += (4 - 1.5 * F.round / 3) * (F.stakes || 0) * long;
    if (D.wall && F.wall < 8 && S.me.body < 12) x -= 4; return v + x; }; }
// ==== EXPANSION 4c end ====
// ==== WOLFSKIN begin (fight.js, "WOLFSKIN"): what the bots must know of a form, of the Claim, and of the plate that changes you ====
// A step 'change' uses the plate. The bot tries the round as it stands, with the change first, and with the change after each card of the hand; it plans again after every step.
const WOLFBOT = { form: 1, pay: 1 };   // how much the bot thinks of the form it is in, and of Health the Claim will take
{ const long0 = S => Math.min(1, S.fight.foe.body / 40), uses = new Map(), grows = id => { if (!uses.has(id)) uses.set(id, /"claim",(?:1|2|3|\.5)/.test(JSON.stringify([X.CARDS[id].fx, X.CARDS[id].lasts])) || /"claim":[4-9]/.test(JSON.stringify(X.CARDS[id].fx))); return uses.get(id); };
  // what a form is worth in the coming round, with the hand that lies there: a wolf's attacks deal more and its Guard cards give less
  function formWorth(S) { const F = S.fight, W = F.ws, hand = F.hand.map(c => X.def(c)), long = long0(S); let hit = 0, grd = 0; for (const K of hand) { if (K.type === 'attack') hit++; if (K.type === 'guard') grd++; } const more = W.skin === 'raven' ? 1 : 3, comes = F.foe.shown.some(c => !c.gone && X.foeHit(S, c) > 0);
    return Math.max(-9, Math.min(9, Math.min(3, hit) * more * 1.1 - (F.pw.wsFull || W.skin === 'bear' || W.skin === 'old' || !comes ? 0 : Math.min(2, grd) * 8 * (1 - X.RULES.wolfGuard)))) * long; }
  const value0 = value; value = (S, was) => { const v = value0(S, was), F = S.fight, W = F.ws; if (!W || !F.turn || F.done) return v; const long = long0(S), P = F.pw; let x = 0;
    const pays = X.brokenNow(F.foe) ? 12 : 2.2, takes = P.wsFree ? .3 * W.claim : W.wolf || W.claim ? X.wsPrice(S, true).takes : 0; x -= WOLFBOT.pay * pays * takes; if (X.brokenNow(F.foe)) return v + x;
    if (W.claim) { let n = 0; for (const c of S.me.deck) { const o = X.CARDS[c.id].other; if (o && grows(o)) n++; } x += W.claim * Math.min(1.7, .3 * n) * long; }
    if (W.wolf) x += WOLFBOT.form * formWorth(S); x -= W.begin * 1.2; x += Math.min(4, W.ease) * .9 + (W.half ? 4 : 0) + (W.all ? 3 * W.all : 0); for (const p of W.when) x += .55 * fxWorth(p.fx.map(e => e[0] === 'effort' ? ['draw', 2 * e[1]] : e[0] === 'once' ? ['lose', e[1]] : e[0] === 'bleed' ? ['lose', e[1]] : Array.isArray(e[1]) ? [e[0], Math.min(e[1][3] || 9, 10)] : e)) * long; x += W.aside.length * 4;
    for (const c of F.inPlay || []) { const L = X.def(c).lasts || {}; if (L.changed) x += 8 * long; if (L.tenth) x += 5 * long + (c.count || 0) * 6 * long; }
    if (P.wsFull) x += 6 * long; if (P.wsGrown) x += 9 * long; if (P.wsTrade) x += 11 * long; if (P.wsRises) x += 16 * long; if (P.wsScab) x += 7 * long; if (P.wsNumb) x += 3 * long; if (W.skin === 'bear') x += (S.me.deck.filter(c => { const K = X.def(c); return K.type === 'attack' && K.cost >= 2; }).length - 1) * 4 * long; if (W.skin === 'raven') x += 12 * long; if (W.skin === 'old') x += 26 * long;
    return v + x; };
  const step0 = step; step = (S, first) => first === 'change' ? X.change(S) : step0(S, first);
  const plan0 = plan; plan = (S, budget) => { let best = plan0(S, budget); const F = S.fight; if (!F.ws || F.ask) return best; const was = { burdens: burdensIn(S) }, look = (N, b) => N.fight.done ? value(N, was) : plan0(N, b).v;
    if (!X.changeWhy(S)) { const N = copy(S); X.change(N); const v = look(N, budget); if (v > best.v) best = { v, first: 'change' }; }
    const tried = {}; for (const c of F.hand) { const k = c.id + (c.up ? '+' : ''); if (tried[k] || X.refusal(S, c)) continue; tried[k] = 1; const N = copy(S); X.play(N, c.uid); answer(N); if (N.fight.done || X.changeWhy(N)) continue; X.change(N); const v = look(N, Math.ceil(budget / 3)); if (v > best.v) best = { v, first: c.uid }; }
    return best; };
  // what a card asks: which cards to set aside, which one to turn over, and whether to change by Steel (the usual answer tries each option to the end of the round)
  const answer0 = answer; answer = S => { const F = S.fight, A = F.ask; if (!A || !F.ws || A.do !== 'pick') return answer0(S); const go = f => X.choose(S, [A.opts.slice().sort((a, b) => f(b) - f(a))[0].uid]), hand = o => F.hand.find(k => k.uid === o.uid);
    if (/to set aside/.test(A.say)) return go(o => { const k = hand(o); if (!k) return 2; const K = X.def(k), O = K.other ? X.def({ id: K.other, up: k.up }) : K; return O.type === 'attack' ? 5 + (O.cost || 0) + (O.tier || 0) : 0; });
    if (/to turn over/.test(A.say)) { const was = { burdens: burdensIn(S) }; return go(o => { const N = copy(S); X.choose(N, [o.uid]); return N.fight.done ? value(N, was) : plan0(N, 14).v; }); } return answer0(S); };
}
// ==== WOLFSKIN end ====
// ==== WOLFSKIN B begin: what the bots must know of the ten enemies (fight.js, "WOLFSKIN B") ==== WFBOT.on = false gives the bot that does not know what they ask; wolfskin-b.test.js sets the two side by side
const WFBOT = { on: true };
{ const value0 = value; value = (S, was) => { const v = value0(S, was), F = S.fight; if (!WFBOT.on || F.done || !F.turn) return v; const f = F.foe, W = (X.FOES[f.id] || {}).wf; let x = 0; const long = Math.min(1, f.body / 40); if (F.wfOwe) x -= 2.2 * F.wfOwe; if (F.wfLess) x -= F.wfLess * 1.6 * long;
    if (!W || X.brokenNow(f)) return v + x; const n = k => Array.isArray(W[k]) ? W[k][0] + Math.floor(W[k][1] * f.lvl) : W[k];
    if (f.wolf && f.claim > 0 && W.kind !== 'jarna' && W.kind !== 'nine') x += Math.min(f.claim, f.body) * .9;                                                                        // what it will pay
    if (W.kind === 'raven' && f.down === F.round) x += 7 + 1.1 * Math.min(f.claim || 0, f.body);
    if (W.kind === 'soldier') x -= f.wolf ? (f.clothes || 0) * 5 * long : 25 * long; if (W.kind === 'skin') { const w = F.ws && F.ws.wolf; if (w) x += 7 * long - (F.ws.claim > 8 ? 4 : 0); }
    if (W.kind === 'nine') x += 9 * (f.gifts || 0); if (W.kind === 'evening' && f.wolf) x += 2.5 * (f.fit || 0); if (W.kind === 'bodvik' && f.wolf) x += (n('sleep') - f.sleep) * 1.0; if (W.kind === 'jarna') x += 9 * f.kin.length;
    return v + x; }; }
// ==== WOLFSKIN B end ====
// ==== EXPANSION 5b begin (fight.js, "EXPANSION 5b"): what the bots must know of the Kettle ====
// A step 'pour' uses the Kettle itself. The bot tries the round as it stands, with the Pour first, and with the Pour after each card of the hand; it plans again after every step. What is in the Kettle when the round has ended is worth
// what it would do if it were poured in the round to come or in the one after it, seen against the blow that is coming, by less the Effort of that Pour. STBOT.on = false gives the bot that thinks a brew worth nothing, and so pours at once.
const STBOT = { on: true, keep: .87, cost: 5, per: 4, grd: .8, flask: 9 }; let stDeep = 0;
{ const READS = new Map(), reads = id => { if (!READS.has(id)) READS.set(id, /"st(?:Herbs|Salts|Ashes|In|Full)"/.test(JSON.stringify(X.CARDS[id] && X.CARDS[id].fx || []))); return READS.get(id); };
  function brewWorth(S) { const F = S.fight, K = X.kettleOf(S), f = F.foe; if (!K || !K.in.length) return 0; if (K.never && K.pours >= K.once) return 2.5 * K.in.length; /* poured out for this fight: it is for the next one */ const long = Math.min(1, f.body / 40), seen = f.shown.filter(c => !c.gone).reduce((t, c) => { const h = Math.max(0, X.foeHit(S, c) || 0), e = (X.def(c).fx || []).find(e => e[0] === 'hit'); return t + h * (+((e || [])[2] || {}).times || 1); }, 0), usual = 8 + (f.lvl || 0), blow = P => 1.55 * Math.min(P.guard, Math.max(seen, usual)) * STBOT.grd + .15 * P.guard;
    const worth = P => 1.1 * Math.min(f.body, Math.max(0, P.dmg - .5 * f.guard - (P.dmg ? f.armour || 0 : 0))) + 2.4 * P.hex * long + blow(P) + (P.dmg >= f.body + f.guard ? 12 : 0), v = Math.max(worth(K.now), STBOT.keep * worth(K.next)); let x = Math.max(.4 * v, STBOT.keep * v - STBOT.cost * Math.min(1, K.in.length / STBOT.per));
    let n = 0; for (const c of S.me.deck) if (reads(c.id)) n++; x += Math.min(2, n) * .5 * K.in.length * long; if ([F.hand, F.draw, F.discard].some(l => l.some(c => c.id === 'st_quint'))) x += 4.5 * Math.min(7, K.stood) * long; return x; }
  const value0 = value; value = (S, was) => { const v = value0(S, was), F = S.fight, B = F.st; if (!B || !STBOT.on || F.done === 'dead') return v; const kept = ((S.me.flask || {}).in || []).length; if (F.done) return v + STBOT.flask * (F.done === 'slain' || F.done === 'broke' ? kept : .5 * kept); if (!F.turn) return v;
    let x = 4 * kept; if (X.brokenNow(F.foe)) return v + x + 2 * B.in.length; x += brewWorth(S); if (F.pw.stStone) x += 22 * Math.min(1, F.foe.body / 40); for (const P of B.again || []) x += P.dmg + 2.4 * P.hex + .8 * P.guard; return v + x; };
  const step0 = step; step = (S, first) => first === 'pour' ? X.pour(S) : step0(S, first);
  const plan0 = plan; plan = (S, budget) => { stDeep++; try { let best = plan0(S, budget); const F = S.fight; if (!F.st || F.ask) return best; const was = { burdens: burdensIn(S) }, look = (N, b) => N.fight.done ? value(N, was) : plan0(N, b).v, pours = T => { X.pour(T); while (T.fight.ask && !T.fight.done) answer(T); };
    if (!X.pourWhy(S)) { const N = copy(S); pours(N); const v = look(N, budget); if (v > best.v) best = { v, first: 'pour' }; }
    const tried = {}; for (const c of F.hand) { const k = c.id + (c.up ? '+' : ''); if (tried[k] || X.refusal(S, c)) continue; tried[k] = 1; const N = copy(S); X.play(N, c.uid); let n = 0; while (N.fight.ask && !N.fight.done && n++ < 8) answer(N); if (N.fight.done || X.pourWhy(N)) continue; pours(N); const v = look(N, Math.ceil(budget / 3)); if (v > best.v) best = { v, first: c.uid }; }
    return best; } finally { stDeep--; } };
  // what a card of The Alembic asks: outside of its planning the bot tries each ingredient and plans the rest of the round with it
  const answer0 = answer; answer = S => { const F = S.fight, A = F.ask; if (!A || A.do !== 'pick' || !A.opts.length || !A.opts.every(o => o.kettle)) return answer0(S); const was = { burdens: burdensIn(S) };
    X.choose(S, [A.opts.map(o => { const N = copy(S); X.choose(N, [o.uid]); let n = 0; while (N.fight.ask && !N.fight.done && n++ < 6) X.choose(N, [N.fight.ask.opts[0].uid]); if (N.fight.done) return { uid: o.uid, v: value(N, was) }; if (!stDeep) return { uid: o.uid, v: plan(N, 16).v }; X.endRound(N); return { uid: o.uid, v: value(N, was) }; }).sort((a, b) => b.v - a.v)[0].uid]); answer(S); /* a card that asks twice (Stir) is answered to the end, because a plan answers only once for each card */ }; }
// ==== EXPANSION 5b end ====

// ==== EXPANSION 5c begin: The Bones (fight.js, "EXPANSION 5c"): what the bots must know of the bones ====
// A bot has three steps more: 'kb:turn:3' (bone 3 is turned without a card), 'kb:guard:3' (it is spent for Guard), 'kb:nerve:3' (it is laid as you like for 1 Nerve).
// What a throw is worth to the hand is guessed by worthOf(S, bones, cards): each card of the hand is weighed by its own effects as they would be with those bones, and the dearest that the Effort pays for are counted.
// All questions about bones are answered with it; what is not known yet (a throw) is weighed over every way, or many ways, in which the bones can fall. BONEBOT.on = false gives the bot that takes the first answer and uses no bone without a card.
const BONEBOT = { on: true };
{ const SIDES = X.RULES.boneSides, num = b => b.split ? 7 : b.n, shows = (b, n) => b.n === n || (b.split && 7 - b.n === n), lie = S => X.bonesOf(S) ? S.fight.kb.b.filter(b => !b.spent) : [], BONECARD = new Map();
  const on = id => { if (!BONECARD.has(id)) BONECARD.set(id, /"(?:kb\w+|pair|threeAlike|venus|dogs|has(?:One|Three|Four|Six)|bone\w*|ones|lows|threesNow)"/.test(JSON.stringify(X.CARDS[id].fx || []))); return BONECARD.get(id); }, THROWS = /"kb(?:Again|More|Cup|Stake)"/, throwing = c => on(c.id) && THROWS.test(JSON.stringify(X.def(c).fx));
  const counts = B => { const k = { 1: 0, 3: 0, 4: 0, 6: 0 }; for (const b of B) { k[b.n]++; if (b.split) k[7 - b.n]++; } return k; };
  const holds = (q, B, S) => { if (Array.isArray(q)) return q.every(x => holds(x, B, S)); const k = counts(B), m = Math.max(k[1], k[3], k[4], k[6]); if (q && typeof q === 'object') return Object.keys(q).every(c => tally(c, B, S) >= q[c]); switch (q) { case 'bone': return B.length > 0; case 'pair': return m >= 2; case 'threeAlike': return m >= 3; case 'venus': return !!(k[1] && k[3] && k[4] && k[6]); case 'dogs': return k[1] >= 2; case 'hasOne': return k[1] > 0; case 'hasThree': return k[3] > 0; case 'hasFour': return k[4] > 0; case 'hasSix': return k[6] > 0; case 'lowBone': return k[1] + k[3] > 0; case 'midBone': return k[3] + k[4] > 0; case 'bonesGone': return !B.length; } try { return X.test(S, q, 'me'); } catch (e) { return false; } };
  const tally = (c, B, S, n) => { const k = counts(B); switch (c) { case 'bone': return n != null ? n : Math.max(0, ...B.map(num)); case 'bones': return B.length; case 'boneSum': return B.reduce((t, b) => t + num(b), 0); case 'boneLow': return B.length ? Math.min(...B.map(num)) : 0; case 'boneKinds': return SIDES.filter(s => k[s]).length; case 'ones': return k[1]; case 'sixes': return k[6]; case 'lows': return B.filter(b => b.split || b.n <= 3).length; case 'threesNow': return k[3]; } try { return X.num(S, [0, c, 1], 'me'); } catch (e) { return 0; } };
  const amount = (x, B, S, n) => typeof x === 'number' ? x : Array.isArray(x) ? Math.min(x[3] != null ? x[0] + x[3] : 1e9, x[0] + (x[2] == null ? 1 : x[2]) * tally(x[1], B, S, n)) : 0;
  // one number for a list of effects. R: what the round needs { a, g, h: what your attributes add, need: how much Guard is wanted, lag: a bag that gives Guard for each bone spent }. G.left: the bones left over
  function val(fx, B, S, R, G, n) { let v = 0; for (const e of fx || []) { if (!Array.isArray(e)) continue; const k = e[0], x = () => amount(e[1], B, S, n);
      if (k === 'hit') v += 1.1 * Math.max(0, x() + R.a - R.armour) * (e[2] && e[2].times ? amount(e[2].times, B, S, n) : 1); else if (k === 'guard' || k === 'fieldGuard' || k === 'guardFlat') { const g = x() + (k === 'guard' ? R.g : 0), use = Math.min(g, Math.max(0, R.need - G.guard)); G.guard += g; v += 1.9 * use + .2 * (g - use); }
      else if (k === 'hex') v += 2.4 * (x() + R.h); else if (k === 'draw') v += 3 * x(); else if (k === 'effort') v += 6 * x(); else if (k === 'pay') v -= 2.2 * x(); else if (k === 'keep') v += 3; else if (k === 'look') v += 2; else if (k === 'if') v += val(holds(e[1], B, S) ? e[2] : e[3], B, S, R, G, n);
      else if (k === 'kbSpend') { const l = B.filter(b => !e[1] || [].concat({ low: [1, 3], middle: [3, 4], high: [4, 6] }[e[1]] || e[1]).some(s => shows(b, s))); if (!l.length) return -99; let best = null; for (const b of l) { const g = Object.assign({}, G), w = val(e[2], B.filter(z => z !== b), S, R, g, num(b)) + R.each * num(b) + R.bag; if (!best || w > best.w + .01) best = { w, b, g }; } v += best.w; Object.assign(G, best.g); G.left = G.left.filter(z => z !== best.b); }
      else if (k === 'kbEvery') { const l = B.filter(b => shows(b, e[1])); if (!l.length) return -99; v += val(e[2], B, S, R, G) * (e[4] ? 1 : l.length) + l.length * R.bag; G.left = G.left.filter(z => !l.includes(z)); } else if (k === 'kbAny') { for (const b of B.slice().sort((a, b) => num(b) - num(a)).slice(0, e[1] || 99)) v += val(e[2], B, S, R, G, num(b)) + R.each * num(b) + R.bag; G.left = []; }
      else if (k === 'kbStake') { const p = { one: .5, both: .625, rose: .55, field: .46, field5: .66 }[e[1]], q = S.fight.pw.kbFriend ? 1 - (1 - p) * (1 - p) : p; v += q * val(e[2], B, S, R, Object.assign({}, G)) + (1 - q) * val(e[3], B, S, R, Object.assign({}, G)); } else if (k === 'kbTurn' || k === 'kbAgain') v += val(e[2], B, S, R, G); } return v; }
  const needs = S => { const F = S.fight, m = X.mods(S.me), long = Math.min(1, F.foe.body / 40), bag = (F.inPlay || []).filter(c => X.def(c).lasts.spent).reduce((t, c) => t + .8 * X.def(c).lasts.spent[0][1], 0); let need = 0; try { need = Math.max(0, X.preview(S).incoming); } catch (e) { /* nothing is shown */ } return { a: m.a + (F.pw.hit || 0), g: m.g, h: m.h, armour: F.foe.armour || 0, need, bag, each: F.kb && F.kb.count != null ? .25 + .9 * F.kb.count / 99 : 0, long }; };
  function worthOf(S, B, hand, R, effort) { const l = []; for (const c of hand) { if (!on(c.id)) continue; const K = X.def(c), price = K.cost == null ? 99 : X.cost(S, c); if (price > effort) continue; const G = { guard: 0, left: B }, v = val(K.fx, B, S, R, G); if (v > 0) l.push({ v, price, fx: K.fx, spends: G.left.length < B.length }); }
    l.sort((a, b) => a.spends - b.spends || b.v / (b.price + .3) - a.v / (a.price + .3)); let e = effort, t = 0; const G = { guard: 0, left: B }; for (const c of l) { if (c.price > e) continue; const B0 = c.spends ? G.left : B, v = val(c.fx, B0, S, R, G); if (v <= 0) continue; t += v; e -= c.price; } if (e > 0 && !S.fight.turn.kbUsed && G.left.length) { const n = Math.max(...G.left.map(num)), use = Math.min(n, Math.max(0, R.need - G.guard)); t += 1.9 * use + R.bag; } return t; }
  const left = S => S.fight.turn.effort, hold = S => S.fight.hand.filter(c => X.def(c).cost != null);
  // what the bones a throw leaves and those it throws are worth on the average: every way for up to 2 bones, else a fixed number of ways
  function thrown(S, keep, n, R, hand) { let t = 0, m = 0; const go = (l, k) => { if (!k) { t += worthOf(S, keep.concat(l), hand, R, left(S)); m++; return; } for (const s of SIDES) go(l.concat({ n: s }), k - 1); }; if (n <= 2) go([], n); else { let x = 12345 + n; for (let i = 0; i < 24; i++) { const l = []; for (let j = 0; j < n; j++) { x = (Math.imul(x, 1103515245) + 12345) >>> 0; l.push({ n: SIDES[(x >>> 16) & 3] }); } t += worthOf(S, keep.concat(l), hand, R, left(S)); m++; } } return t / m; }
  const patterns = new Map(), all4 = n => { if (!patterns.has(n)) { const out = []; (function go(l, from) { if (l.length === n) return out.push(l); for (let i = from; i < 4; i++) go(l.concat(SIDES[i]), i); })([], 0); patterns.set(n, out); } return patterns.get(n); };
  // the best way to lay n bones beside those that stay
  const laid = (S, stay, n, R, hand) => { let best = null; for (const p of all4(Math.min(n, 5))) { const w = worthOf(S, stay.concat(p.map(s => ({ n: s }))), hand, R, left(S)); if (!best || w > best.w + .01) best = { w, p }; } return best; };
  const answer0 = answer; answer = S => { const F = S.fight, A = F.ask; if (!A || !A.bones) return answer0(S); if (!BONEBOT.on) return X.choose(S, [A.opts[0].uid]); const B = lie(S), R = needs(S), hand = hold(S), by = id => B.find(b => b.id === id), others = ids => B.filter(b => !ids.includes(b.id)), go = f => { let best = null; const seen = {}; for (const o of A.opts) { const k = A.bones === 'any' || A.bones === 'one' ? o.bones.map(i => num(by(i)) + (by(i).split ? 's' : '') + (by(i).keep ? 'k' : '')).sort().join() : o.uid; if (k in seen) continue; seen[k] = 1; const v = f(o); if (!best || v > best.v + .01) best = { v, o }; } return X.choose(S, [best.o.uid]); };
    const fx = (A.opts.find(o => (o.fx || []).length) || { fx: [] }).fx, what = fx.length ? fx[0][0] : '', now = (l) => worthOf(S, l, hand, R, left(S)), later = b => num(b) >= 6 || b.split ? 2.5 : b.n === 1 ? 1 : .5;
    if (A.bones === 'throw') return go(o => now(B.map(b => { const t = o.throw.find(x => x[0] === b.id); return t ? Object.assign({}, b, { n: t[1] }) : b; })));
    if (A.bones === 'side') { const rest = A.left + 1, ids = B.slice(B.findIndex(b => b.id === A.at)).slice(0, rest).map(b => b.id), b = by(A.at); if (b.split) return X.choose(S, [A.opts[0].uid]); const p = laid(S, others(ids), ids.length, R, hand).p; return X.choose(S, [p[p.length - 1]]); }
    if (what === 'kbOff') return go(o => { const b = by(o.bones[0]), G = { guard: 0, left: [] }; return val(o.fx.slice(1, -1), others([b.id]), S, R, G, num(b)) + R.each * num(b) + worthOf(S, others([b.id]), hand, Object.assign({}, R, { need: Math.max(0, R.need - G.guard) }), left(S)); });
    if (what === 'kbEach') return go(o => { const G = { guard: 0, left: [] }; let v = 0; for (const i of o.bones) v += val(fx[0][2], others(o.bones), S, R, G, num(by(i))) + R.each * num(by(i)) + R.bag; return v + worthOf(S, others(o.bones), hand, R, left(S)); });
    if (what === 'kbFlip') return go(o => now(B.map(b => o.bones.includes(b.id) ? { n: 7 - b.n } : b)) - .05 * o.bones.length); if (what === 'kbCast' || what === 'kbStake') return go(o => what === 'kbStake' ? thrown(S, others(o.bones), 1, R, hand) + (6 - num(by(o.bones[0]))) * 2.5 : thrown(S, others(o.bones), o.bones.length, R, hand) - .05 * o.bones.length);
    if (what === 'kbFace') return go(o => by(o.bones[0]).split ? -1 : laid(S, others(o.bones), 1, R, hand).w); if (what === 'kbKeepIt' || what === 'kbSplitIt') return go(o => { const b = by(o.bones[0]); return what === 'kbSplitIt' ? -num(b) : S.me.deck.some(c => c.id === 'kb_low' || c.id === 'kb_dogluck') && !S.me.deck.some(c => c.id === 'kb_teeth' || c.id === 'kb_sixes') ? (b.n === 1 ? 4 : 0) : later(b); }); return answer0(S); };
  const step0 = step; step = (S, first) => { if (typeof first !== 'string' || first.slice(0, 3) !== 'kb:') return step0(S, first); const [, what, id] = first.split(':'); return X.useBone(S, what, +id); };
  // the best use of a bone without a card, by what the hand makes of it; `into`: the hand as it is
  function uses(S) { const B = lie(S), R = needs(S), hand = hold(S), w = worthOf(S, B, hand, R, left(S)), out = []; let best = null; if (!X.boneWhy(S, 'turn')) { for (const b of B) { if (b.split) continue; const v = worthOf(S, B.map(z => z === b ? { n: 7 - b.n } : z), hand, R, left(S)) - w; if (v > 1 && (!best || v > best.v)) best = { v, k: 'kb:turn:' + b.id }; } if (best) out.push(best.k); }
    if (!X.boneWhy(S, 'nerve') && S.me.nerve > 0) { let m = null; for (const b of B) { if (b.split) continue; const v = laid(S, B.filter(z => z !== b), 1, R, hand).w - w; if (v > 6 && (!m || v > m.v)) m = { v, k: 'kb:nerve:' + b.id }; } if (m) out.push(m.k); }
    if (!X.boneWhy(S, 'guard')) { let m = null; for (const b of B) { const v = Math.min(num(b), R.need) * 1.9 + R.each * num(b) + worthOf(S, B.filter(z => z !== b), hand, R, left(S) - 1); if (!m || v > m.v) m = { v, k: 'kb:guard:' + b.id }; } if (m && (R.need > 0 || R.each || hand.some(c => c.id === 'kb_nothing'))) out.push(m.k); } return out; }
  const plan0 = plan; plan = (S, budget) => { let best = plan0(S, budget); const F = S.fight; if (!F.kb || F.ask || !BONEBOT.on) return best; const was = { burdens: burdensIn(S) }, look = (N, b) => N.fight.done ? value(N, was) : plan0(N, b).v;
    for (const k of uses(S)) { const N = copy(S); if (!step(N, k)) continue; if (N.fight.ask) answer(N); const v = look(N, Math.ceil(budget / 2)) - .02; if (v > best.v) best = { v, first: k }; }
    // a card that throws: on a copy it has fallen in one way only. It is weighed by several, and played when that is better than the best round without it
    for (let i = 0; i < 2; i++) { const c = typeof best.first === 'number' && F.hand.find(c => c.uid === best.first); if (!c || !throwing(c)) break; let v = 0; const ways = 4; for (let j = 0; j < ways; j++) { const N = copy(S); N.fight.kb.seed = Math.imul(N.fight.kb.seed ^ (0x9e37 * (j + 1)), 0x2545f491) | 0; X.play(N, c.uid); for (let q = 0; N.fight.ask && q < 6; q++) answer(N); v += Math.max(-400, Math.min(2e5, look(N, Math.ceil(budget / 4)))) / ways; }
      const Z = copy(S); Z.fight.hand = Z.fight.hand.filter(k => k.id !== c.id); const o = plan0(Z, Math.ceil(budget / 2)); if (v >= o.v) { best = { v, first: c.uid }; break; } best = o; } return best; };
  // what stands for the rest of the fight
  Object.assign(IN_PLAY, { kb_house: () => 12, kb_bag: () => 13, kb_ninety: () => 0 }); const HOLDS = { kbFriend: S => 2 + 4 * S.me.deck.filter(c => /"kbStake"/.test(JSON.stringify(X.CARDS[c.id].fx || []))).length, kbSteady: S => 5 + 2.5 * S.me.nerve };
  const value0 = value; value = (S, was) => { const v = value0(S, was), F = S.fight, K = F.kb; if (!K || F.done || F.flee || !F.turn || X.brokenNow(F.foe)) return v; const long = Math.min(1, F.foe.body / 40); let x = (11 * K.more + 9 * K.b.filter(b => b.split).length) * long; for (const k in HOLDS) if (F.pw[k]) x += HOLDS[k](S) * long; if (K.count != null) x += 6 + 95 * Math.pow(K.count / 99, 1.6); if (K.still === F.round) x += 1;
    for (const b of K.b) if (b.keep) x += 1; if (K.lost && S.me.deck.some(c => c.id === 'kb_streak')) x += 2 * Math.min(4, K.lost) * long; if (F.rite && F.rite.id === 'kb_stone') x += 7 * F.rite.n * long; return v + x; };
}
// ==== EXPANSION 5c end ====
// ==== EXPANSION 5G begin ==== what the bot must know of the cards of two schools in design/cards/expansion-5g.js: the new effects, the three powers, and what a card in play is worth with the deck that lies round it
{ const grown = n => Array.isArray(n) ? (n[0] || 0) + Math.min((n[3] || 6) * .5, 8) : +n || 0, piles = S => [S.fight.hand, S.fight.draw, S.fight.discard].flat(), share = (S, f) => { const l = piles(S); return l.length ? l.filter(c => f(X.def(c), c)).length / l.length : 0; }, heavy = K => K.cost >= 2;
  for (const [k, f] of Object.entries({ riteNow: () => 5, riteEcho: () => 14, look: () => 1.5, dusk: e => .5 * fxWorth(e[2]), lastly: e => fxWorth(e[2]), atEnd: e => .7 * fxWorth(e[2]), delay: () => 11, standAgain: e => 1.1 * e[1], muster: e => 4 * grown(e[1]), calm: e => -1.6 * grown(e[1]), hex: e => 2.4 * grown(e[1]), fear: e => 1.4 * grown(e[1]), once: e => .9 * grown(e[1]) })) if (!FX_WORTH[k]) FX_WORTH[k] = f;
  const POWER = { alight: S => 5 + 8 * share(S, K => /"(pay|claim)"/.test(JSON.stringify(K.fx || []))), goesBad: S => 5 + 20 * share(S, K => /"bleed"/.test(JSON.stringify(K))) + Math.min(6, S.fight.foe.bleed || 0), tenYears: S => 24 * share(S, K => !!K.stance) - 2 };
  Object.assign(IN_PLAY, { w5_straw: S => 5 + Math.min(8, S.fight.foe.bleed || 0), w5_letting: S => 4 + .8 * Math.min(10, S.fight.foe.bleed || 0), w5_called: S => 2 + 24 * share(S, K => !!K.stance), w5_fivemen: S => 2 + 30 * share(S, K => K.type === 'companion'), w5_driven: S => 2 + 1.6 * share(S, heavy) * (6 + Math.min(10, S.fight.foe.hex || 0)) * 1.5, w5_deadmarch: S => 5 + Math.min(10, S.fight.foe.fear || 0),
    w5_tied: S => 3 + 12 * share(S, K => K.type === 'attack') + 10 * share(S, K => K.type === 'curse'), w5_table: S => 2 + 24 * share(S, K => K.type === 'companion'), w5_weeks: S => 2 + 24 * share(S, K => K.type === 'companion'), w5_answer: () => 8, 'w5_answer-wolf': S => 2 + 1.5 * Math.min(5, ((S.fight.ws || {}).claim || 0) + 1), w5_name: S => 2 + 24 * share(S, K => K.type === 'companion'), 'w5_name-wolf': S => 2 + 28 * share(S, K => K.type === 'companion'), w5_when: () => 8, 'w5_when-wolf': () => 7 });
  const value0 = value; value = (S, was) => { const v = value0(S, was), F = S.fight; if (F.done || F.flee || !F.turn || X.brokenNow(F.foe)) return v; const long = Math.min(1, F.foe.body / 40); let x = 0; for (const k in POWER) if (F.pw[k]) x += (POWER[k](S) - 4) * long;
    for (const c of F.hand) if (X.def(c).aches && c.gathered) x += .8 * Math.min(20, 2 * c.gathered);                          // what An Hour on the Rope has gathered
    const r = F.rite; if (r && X.def(r).twoStances) x += 24 * share(S, K => !!K.stance) * long; if (r && X.def(r).heavy) x += 9 * share(S, heavy) * long; return v + x; }; }
// ==== EXPANSION 5G end ====

plan = withRelease(plan);
const BOTS = {
  // looks ahead within the round
  plain(S) { const F = S.fight; if (F.ask) return answer(S); const p = plan(S, 60); if (p.first == null) { if (p.v < -1e5 && S.me.nerve > 0 && !F.turn.nerve && F.hand.length && X.nerve(S)) return; return X.endRound(S); } step(S, p.first); },
  // plays whatever it can, left to right: the floor
  careless(S) { const F = S.fight; if (F.ask) return X.choose(S, F.hand.slice(0, F.ask.n).map(c => c.uid)); const c = F.hand.find(c => !X.refusal(S, c)); if (c) X.play(S, c.uid); else X.endRound(S); } };
// plays long turns: after the play it thinks best, it goes on playing whatever it still can, cheapest first, and ends the round only with nothing left to play
BOTS.long = S => { const F = S.fight; if (F.ask) return answer(S); const p = plan(S, 60); if (p.first != null) return step(S, p.first); const c = F.hand.filter(c => !X.refusal(S, c)).sort((a, b) => X.cost(S, a) - X.cost(S, b))[0]; if (c) return X.play(S, c.uid); X.endRound(S); };
// plays 3 cards a round at most
BOTS.three = S => { const F = S.fight; if (F.ask) return answer(S); if (F.turn.played >= 3) return X.endRound(S); const p = plan(S, 60); if (p.first == null) return X.endRound(S); step(S, p.first); };
// A broken enemy: every bot knows what the three ends are worth to it, lets the enemy go where that is worth at least as much as the best round it finds, and blocks the way where that helps.
{ const plan1 = plan; plan = (S, budget) => { const best = plan1(S, budget); if (X.blocks(S)) return best; const N = copy(S); X.block(N); const b = plan1(N, budget); return b.v > best.v ? { v: b.v, first: 'block' } : best; }; }
for (const k of Object.keys(BOTS)) { const bot = BOTS[k]; BOTS[k] = S => { const F = S.fight, low = X.brokenNow(F.foe); if (k !== 'careless' && !F.ask && X.oddity(S)) { answerOffer(S); if (throughDoor(S)) return X.goThrough(S); }   /* EXPANSION 3C (added words) */ if (F.foe.breakAt > 0 && (F.knows !== F.foe.showed.length || F.told !== low)) { F.knows = F.foe.showed.length; F.told = low; F.ends = endsOf(S); } ENDS = F.ends || ENDS0;
  if (low && !F.ask && 1e5 + S.me.body * 12 + 12 * ENDS.go >= plan(S, 60).v) return X.letGo(S); return bot(S); }; }
// A fight played out. tally, if given, counts the enemy's rounds by what they ask of the player (see roundFeel).
function playFight(S, bot, tally) { const F = S.fight; let n = 0, seen = 0; while (!F.done && n++ < 600) { if (tally && F.round !== seen) { seen = F.round; note(tally, S); } BOTS[bot || 'plain'](S); } if (!F.done) F.done = 'left'; return F.done; }

// ---- duels: one character, fresh, against one enemy ----
function duel(hero, foe, lvl, n, bot) { const r = { n, won: 0, lost: 0, body: 0, rounds: 0, wounds: 0 }, T = tallyNew();
  for (let i = 0; i < n; i++) { const S = R.newRun(1000 + i * 31 + lvl, hero), b = S.me.body, w = S.me.deck.length; X.begin(S, foe, lvl, {}); T.row = 0; const how = playFight(S, bot, T);
    if (how === 'dead') r.lost++; else { if (how !== 'left' && how !== 'yield') r.won++; r.body += b - S.me.body; } r.rounds += S.fight.round; r.wounds += Math.max(0, S.me.deck.length - w); }
  const alive = n - r.lost; return { win: r.won / n, dead: r.lost / n, body: alive ? r.body / alive : 0, rounds: r.rounds / n, burdens: r.wounds / n, feel: T }; }
function duels(heroes, n, levels, bot) { const rows = []; for (const foe of Object.keys(X.FOES)) for (const lvl of levels) { const row = { foe, lvl, boss: !X.FOES[foe].yields && !X.FOES[foe].breakAt }; for (const h of heroes) row[h] = duel(h, foe, lvl, n, bot); rows.push(row); } return rows; }

// ---- the enemy round by round ----
// What a round of the enemy asks of the player, read from the cards it shows before anything is played:
//   'threat'  the cards would take Health from a player who plays no Guard, or take coin, cards, Effort or Nerve, or put a Burden in the deck.
//             Hex, Bleed and Weakened count, and so does Counter: Guard that hits back.
//   'setup'   no threat, but a set-up that pays: a Wind-up, or a gain that lasts and is not wasted (strength for the rest of the fight, a counted card
//             where the enemy holds a card that counts, healing below full Health, Fear shaken off, a real card for a deck that is drawn from, a card more a round)
//   'dead'    everything else: Guard that is gone before anyone attacks into it, healing at full Health, a penalty on something you had no reason to do
//             (Sneer with no attack beside it), taking coin from an empty purse, a blank.
// A condition about your Guard is read as "you play no Guard"; a condition about the rest of your turn (whether you attack, how many cards) may fall either way.
const GUARDED = { youGuard: false, youNoGuard: true, guarded: false }, EITHER = new Set(['attacked', 'noAttack', 'heavyPlayed', 'reached', 'lastCard', 'nerveSpent', 'companionPlayed']), EITHER_N = new Set(['attacks', 'played']);
function branches(S, e) { const q = e[1], neg = typeof q === 'string' && q[0] === '!', k = typeof q === 'string' ? q.replace(/^!/, '') : null; if (k && k in GUARDED) return [GUARDED[k] !== neg ? e[2] : e[3]]; if (k && EITHER.has(k)) return [e[2], e[3]];
  if (q && typeof q === 'object' && !Array.isArray(q)) { const key = Object.keys(q)[0]; if (key === 'theirGuard') return [e[3]]; if (EITHER_N.has(key)) return [e[2], e[3]]; } let on; try { on = X.test(S, q, 'foe'); } catch (x) { return [e[2], e[3]]; } return [on ? e[2] : e[3]]; }
const amount = (S, c, n) => { if (!Array.isArray(n)) return n; if (n[1] === 'played' || n[1] === 'attacks') return (n[0] || 0) + n[2]; try { return X.num(S, n, 'foe', c); } catch (x) { return 1; } };
function threatens(S, c, fx) { const F = S.fight; return (fx || []).some(e => { const k = e[0];
  if (k === 'hit') return amount(S, c, e[1]) + F.foe.bonus + (F.foe.hitMod || 0) + X.lifted(S, c) > 0; if (k === 'coin') return S.me.coin > 0; if (k === 'drawNext' || k === 'effortNext') return e[1] < 0; if (k === 'nerve') return e[1] < 0 && S.me.nerve > 0;
  if (k === 'burden' || k === 'hex' || k === 'bleed' || k === 'doom' || k === 'weak' || k === 'toll') return true; if (k === 'again') return F.discard.some(d => X.def(d).type === e[1]);
  if (k === 'chance') return threatens(S, c, e[2]) || threatens(S, c, e[3]); if (k === 'if') return branches(S, e).some(b => threatens(S, c, b)); return false; }); }
{ const threatens0 = threatens; threatens = (S, c, fx) => threatens0(S, c, fx) || (fx || []).some(e => e[0] === 'lose'); }   // Health taken past your Guard is a threat too
const COUNTS = {};   // enemy → does any card it can play count the counted cards (so that a counted card is a set-up)?
function countsRage(id) { if (id in COUNTS) return COUNTS[id]; const D = X.FOES[id] || {}, ids = X.planOf(id) ? new Set(X.planCards(id, 9, 2)) : new Set([].concat(D.hand || [], (D.deck || []).map(d => d[0]), (D.adds || []).map(a => a[1]), (D.turnFx || []).filter(e => e[0] === 'addCard').map(e => e[1])));
  for (const c of [...ids]) { let w = (X.CARDS[c] || {}).wind, n = 0; while (w && !ids.has(w) && n++ < 6) { ids.add(w); w = (X.CARDS[w] || {}).wind; } }
  return COUNTS[id] = [...ids].some(c => { const s = JSON.stringify((X.CARDS[c] || {}).fx || []); return /\["hit",\[-?\d+,"rage"/.test(s) || /\{"rage":/.test(s.replace(/\["if",\{"rage":1\},\[\]/g, '')); }); }
function setsUp(S, c, fx) { const F = S.fight, f = F.foe, D = X.FOES[f.id] || {}; return (fx || []).some(e => { const k = e[0];
  if (k === 'bonus') return e[1] > 0; if (k === 'pace') return e[1] > 0; if (k === 'rage') return countsRage(f.id); if (k === 'heal') return f.body < f.max; if (k === 'fear') return e[1] < 0 && f.fear > 0; if (k === 'calm') return f.fear > 0; if (k === 'breakNow' || k === 'leaves') return true;
  if (k === 'addCard') return (X.CARDS[e[1]] || {}).type !== 'burden' && (f.pace > ((D.hand || []).length ? 1 : 0)); if (k === 'chance') return setsUp(S, c, e[2]) || setsUp(S, c, e[3]); if (k === 'if') return branches(S, e).some(b => setsUp(S, c, b)); return false; }); }
function roundFeel(S) { const L = S.fight.foe.shown.filter(c => !c.gone); let setup = false; for (const c of L) { const K = X.def(c); if (K.type === 'burden') continue; if (K.counter || threatens(S, c, K.fx)) return 'threat'; if (K.wind || setsUp(S, c, K.fx)) setup = true; } return setup ? 'setup' : 'dead'; }
// a count of rounds by what they ask, with the longest run of dead rounds in a row inside one fight. Rounds a law of the place made idle are left out.
const tallyNew = () => ({ rounds: 0, threat: 0, setup: 0, dead: 0, run: 0, twice: 0, row: 0 });
function note(T, S) { const F = S.fight; if (F.round === 1) T.row = 0; if (F.foe.shown.length && F.foe.shown.every(c => c.gone)) return; const k = roundFeel(S); T.rounds++; T[k]++; if (k === 'dead') { T.row++; if (T.row === 2) T.twice++; T.run = Math.max(T.run, T.row); } else T.row = 0; return k; }
const tallyAdd = (a, b) => { for (const k of ['rounds', 'threat', 'setup', 'dead', 'twice']) a[k] += b[k]; a.run = Math.max(a.run, b.run); return a; };
// What a round of the enemy is to the player, read from the cards it shows before anything is played:
//   'attack'   a card that deals damage is shown (what your cards mean by "the enemy attacks", a Ranged attack included)
//   'other'    no attack, but something that matters: a Wind-up, a Counter, a Burden, Hex, coin, healing, a lasting bonus
//   'guard'    nothing but Guard
//   'nothing'  nothing at all
// An effect counts only if it would do something as the fight stands: healing at full Health, taking coin from an empty purse and the like do not.
const YOURS = new Set(['youGuard', 'youNoGuard', 'attacked', 'noAttack', 'heavyPlayed', 'reached', 'lastCard', 'guarded']), OWN = new Set(['attacks', 'played', 'theirGuard', 'guard', 'coin']);
function matters(S, c, fx) { const F = S.fight, f = F.foe; return (fx || []).some(e => { const k = e[0];
  if (k === 'guard') return false; if (k === 'heal') return f.body < f.max; if (k === 'coin') return S.me.coin > 0; if (k === 'nerve') return S.me.nerve > 0; if (k === 'fear') return f.fear > 0;
  if (k === 'again') return F.discard.some(d => X.def(d).type === e[1]); if (k === 'chance') return matters(S, c, e[2]) || matters(S, c, e[3]);
  if (k === 'if') { const q = e[1], yours = typeof q === 'string' ? YOURS.has(q.replace(/^!/, '')) : !Array.isArray(q) && OWN.has(Object.keys(q)[0]); if (yours) return matters(S, c, e[2]) || matters(S, c, e[3]); let on = false; try { on = X.test(S, q, 'foe'); } catch (x) { return true; } return matters(S, c, on ? e[2] : e[3]); }
  return true; }); }
function roundKind(S) { const F = S.fight, L = F.foe.shown.filter(c => !c.gone); if (X.foeAttacks(S)) return 'attack'; let guard = false;
  for (const c of L) { const K = X.def(c); if (K.type === 'burden') continue; if (K.wind || K.counter || matters(S, c, K.fx)) return 'other'; if ((K.fx || []).some(e => e[0] === 'guard')) guard = true; } return guard ? 'guard' : 'nothing'; }
// A character as it might stand at a level, for fights above level 0: more Health, higher Might and Finesse, and upgraded cards. A rough stand-in for a run's growth, not a measure of it.
function grow(S, lvl) { const m = S.me, up = lvl >= 7 ? 1 : lvl >= 5 ? .5 : 0, a = lvl >= 7 ? 6 : lvl >= 5 ? 5 : lvl >= 3 ? 4 : 0; m.max += Math.round(1.75 * Math.min(8, lvl)); m.body = m.max; m.attr.might += a; m.attr.finesse += a; if (lvl >= 5) m.attr.wits += 2;
  let n = 0; for (const c of m.deck) if (X.CARDS[c.id].up && (n++ % 2 === 0 ? up > 0 : up >= 1)) c.up = true; return S; }
// One character against one enemy, n fights, every round logged. opts: { grown, bot, log(S, kind) }
function profile(hero, foe, lvl, n, opts) { opts = opts || {}; const r = { n, won: 0, dead: 0, lost: 0, rounds: 0, shown: 0, worst: 0, kinds: { attack: 0, other: 0, guard: 0, nothing: 0 }, strikes: 0, unchosen: 0, played: 0 }, hand = !X.planOf(foe) && ((X.FOES[foe] || {}).hand || []).length > 0, T = tallyNew();
  for (let i = 0; i < n; i++) { const S = R.newRun(1000 + i * 31 + lvl, hero); if (opts.grown) grow(S, lvl); if (opts.build) opts.build(S, lvl); const b = S.me.body; X.begin(S, foe, lvl, {}); const F = S.fight; let seen = 0, steps = 0, prepared = [], stalled = false;
    while (!F.done && steps++ < 600) { if (F.round !== seen) { seen = F.round; const k = roundKind(S), feel = note(T, S); r.kinds[k]++; r.rounds++; if (X.foeStrikes(S)) r.strikes++; const inc = X.preview(S).incoming; r.shown += inc; r.worst = Math.max(r.worst, inc);
        if (hand && !F.foe.shown.some(c => c.chosen) && !(F.foe.shown[0] && F.foe.shown[0].forced && (stalled || prepared.includes(F.foe.shown[0].id)))) r.unchosen++;
        prepared = X.prepared(F.foe); if (opts.log) opts.log(S, k, feel); }
      const was = F.turn.played, at = F.round; BOTS[opts.bot || 'plain'](S); stalled = F.foe.stalled; if (F.round === at && F.turn.played > was) r.played += F.turn.played - was; }
    if (!F.done) F.done = 'left'; if (F.done === 'dead') r.dead++; else if (F.done !== 'left' && F.done !== 'yield') r.won++; r.lost += Math.min(b, b - S.me.body); }
  const R_ = Math.max(1, r.rounds), share = k => r.kinds[k] / R_; return { n, win: r.won / n, dead: r.dead / n, lost: r.lost / n, rounds: r.rounds / n, shown: r.shown / R_, worst: r.worst, attack: share('attack'), other: share('other'), guard: share('guard'), nothing: share('nothing'), strikes: r.strikes / R_, unchosen: r.unchosen, total: r.rounds,
    threat: T.threat / Math.max(1, T.rounds), setup: T.setup / Math.max(1, T.rounds), deadRounds: T.dead / Math.max(1, T.rounds), deadRun: T.run, deadTwice: T.twice, played: r.played / R_ }; }
function profiles(heroes, foes, n, levels, opts) { const rows = []; for (const foe of foes) for (const lvl of levels) { const row = { foe, lvl, by: {} }; for (const h of heroes) row.by[h] = profile(h, foe, lvl, n, opts); rows.push(row); } return rows; }
// one enemy at one level over all characters: the means, with rounds weighted by how many were played
function sum(row) { const L = Object.values(row.by), m = k => L.reduce((t, x) => t + x[k], 0) / L.length, T = L.reduce((t, x) => t + x.total, 0) || 1, w = k => L.reduce((t, x) => t + x[k] * x.total, 0) / T;
  return { win: m('win'), dead: m('dead'), lost: m('lost'), rounds: m('rounds'), shown: w('shown'), worst: Math.max(...L.map(x => x.worst)), attack: w('attack'), other: w('other'), guard: w('guard'), nothing: w('nothing'), strikes: w('strikes'), unchosen: L.reduce((t, x) => t + x.unchosen, 0), total: T,
    threat: w('threat'), setup: w('setup'), deadRounds: w('deadRounds'), deadRun: Math.max(...L.map(x => x.deadRun || 0)), deadTwice: L.reduce((t, x) => t + (x.deadTwice || 0), 0), played: w('played') }; }
// A deck that plays long turns: the Penitent with cheap cards and cards that draw, as a run might leave it. For the question which enemies answer a long turn.
const CYCLER = ['quick', 'sleight', 'bitedown', 'headbutt', 'response', 'response', 'amen', 'lesson', 'brace', 'grit', 'pommel', 'turnblade'];
function cycler(S, lvl) { for (const id of CYCLER) if (X.CARDS[id]) S.me.deck.push({ id }); S.me.max += 6 + Math.round(1.75 * Math.min(8, lvl || 0)); S.me.body = S.me.max; return S; }
// Every enemy against two players: the deck above played in long turns, and an ordinary grown deck held to 3 cards a round. The two are not equally strong,
// so each one's Health lost is set against its own mean over the enemies shown; `answer` is how much more an enemy costs the long turn than the short one, on that scale.
const answersTurn = id => (X.planOf(id) ? X.planCards(id, 9, 0) : (X.FOES[id] || {}).hand || []).filter(c => { const K = X.CARDS[c] || {}; return K.counter || /"played"|"attacks"/.test(JSON.stringify(K.fx || [])); });
function turns(foes, n, levels) { const rows = []; for (const foe of foes) for (const lvl of levels) rows.push({ foe, lvl, long: profile('penitent', foe, lvl, n, { bot: 'long', build: cycler }), three: profile('penitent', foe, lvl, n, { bot: 'three', grown: true }), reads: answersTurn(foe) });
  for (const lvl of levels) { const L = rows.filter(r => r.lvl === lvl), m = k => L.reduce((t, r) => t + r[k].lost, 0) / L.length, ml = m('long'), mt = m('three'); for (const r of L) { r.relLong = r.long.lost / ml; r.relThree = r.three.lost / mt; r.answer = r.relLong - r.relThree; } } return rows; }

// ---- whole runs, on the map ----
// The continent the game is played on, handed to the run. Without it R.newRun gives a character and no map.
let BAKED = null; function onMap() { const World = require('./world.js'); if (!BAKED) BAKED = World.load(require('./data/world-map.js')); R.use({ world: (seed, start) => World.deal(BAKED, seed, { start }), land: require('./land.js') }); }
// The first step of the way to the nearest site not dealt with, by moves, or null. `avoid`: sites it does not go to.
function toward(S, avoid) { const W = R.world(S), at = S.map.at, from = new Map([[at, null]]), q = [at];
  for (let i = 0; i < q.length; i++) { const id = q[i]; if (id !== at && !S.map.done[id]) { if (avoid && avoid(id)) continue; let x = id; while (from.get(x) !== at) x = from.get(x); return x; }
    for (const k of W.sites[id].edges) { const e = W.edges[k], nb = e.a === id ? e.b : e.a; if (!from.has(nb)) { from.set(nb, id); q.push(nb); } } } return null; }
// A character goes for the seat of a lord only while it is hale: known seats are passed by, and at the gate it turns back.
const hale = S => S.me.body > S.me.max * .8;
// When a bot makes camp: below this share of its Health, and for as many nights as the chance of an attack before the end stays under `risk` in 100 (1 night at least).
const CAMPS = { below: .6, risk: 35 };
// The grade of a land is seen on the map: a bot goes into a Deadly land only while it is hale and enemies have grown by WARY levels at least, so that its deck has grown too.
// While nothing heals it until it has won a fight (carry.noHeal), the bot does not spare itself, or it would walk about for ever (hurtNow).
const WARY = 4, hard = (S, id) => { const W = R.world(S), l = W.sites[id].land; return W.lands[l].grade === 3 && l !== W.sites[S.map.at].land && !(hale(S) && R.growth(S) >= WARY); };
const nightsFor = S => { const L = R.campPlan(S).nights.filter(x => x.chance <= CAMPS.risk); return Math.max(1, L.length); };
const rate = c => { const K = X.def(c); return K.tier * 2 + (K.type === 'power' ? 1 : 0) + (c.trophy ? 2 : 0) + (K.school === 'common' ? 0 : .5); };
function runStep(S, r, bot) { const one = l => l[Math.floor(r() * l.length)], m = S.me, hurt = m.body < m.max * .55;
  if (S.fight) { if (S.fight.done) return R.fightOver(S); return BOTS[bot](S); }
  const M = S.modal; if (M) {
    if (M.kind === 'doors') return R.door(S, Math.floor(r() * M.ids.length));
    if (M.kind === 'event' && M.gate) return R.choose(S, hale(S) ? 1 : 0);
    if (M.kind === 'event') { const ok = M.options.map((o, i) => i).filter(i => !M.options[i].off && !R.lack(S, M.options[i])); if (!ok.length) throw new Error('No option can be taken: ' + M.title);
      const safe = ok.filter(i => !(M.options[i].fx || []).some(e => (e[0] === 'body' && e[1] < 0 && hurt) || (e[0] === 'fight' && hurt))); return R.choose(S, one(safe.length ? safe : ok)); }
    if (M.kind === 'town') { const i = Math.floor(r() * M.shops.length); return M.shops.length && r() < .55 ? R.shop(S, i) : R.next(S); }
    if (M.kind === 'result' || M.kind === 'board') return R.next(S);
    if (M.kind === 'shop') { const off = R.offersOf(S), ok = off.map((o, i) => i).filter(i => !off[i].off && !off[i].fare); const heal = ok.find(i => hurt && (off[i].fx || []).some(e => e[0] === 'heal')); if (heal != null) return R.buy(S, heal); return ok.length && r() < .5 ? R.buy(S, one(ok)) : R.next(S); }
    if (M.kind === 'cards') { if (!M.cards.length) return R.takeCard(S, null); let b = 0; M.cards.forEach((c, i) => { if (rate(c) > rate(M.cards[b])) b = i; }); return R.takeCard(S, m.deck.length > 24 && rate(M.cards[b]) < 4 ? null : b); }
    if (M.kind === 'gear') { const free = M.ids.findIndex(id => !m.gear[R.D.gear[id].slot]); let b = free >= 0 ? free : 0; if (free < 0) M.ids.forEach((id, i) => { if (R.D.gear[id].tier > R.D.gear[M.ids[b]].tier) b = i; }); const G = R.D.gear[M.ids[b]], have = m.gear[G.slot] && R.D.gear[m.gear[G.slot]]; return R.takeGear(S, (have && have.tier >= G.tier) || (R.equipOff && R.equipOff(S, M.ids[b])) ? null : b); }
    if (M.kind === 'deck') { const ok = m.deck.map((c, i) => i).filter(i => R.eligible(S, m.deck[i])); if (!ok.length) return R.pickCard(S, null); const by = f => ok.reduce((a, i) => f(m.deck[i]) > f(m.deck[a]) ? i : a, ok[0]);
      return R.pickCard(S, M.why === 'upgrade' || M.why === 'hold' || M.why === 'edition' ? by(rate) : by(c => (X.def(c).type === 'burden' ? 10 : 0) - rate(c))); }
    // the draft of the Gauntlet: the set, and the pile, that are worth most by the same eye. A pile is left if a card in it is worth less than half of what a card is worth on the whole
    if (M.kind === 'sets') { const worth = s => s.cards.reduce((t, c) => t + rate(c), 0); let b = 0; M.sets.forEach((s, i) => { if (worth(s) > worth(M.sets[b])) b = i; }); return R.ALSO.sheets.sets(S, m.deck.length > 24 && worth(M.sets[b]) < 7 ? null : b); }
    if (M.kind === 'piles') { const p = S.g.piles[M.at]; return R.ALSO.sheets.piles(S, !p ? 0 : p.reduce((t, c) => t + rate(c) - 2, 0) > 0 ? 0 : 1); }
    throw new Error('Unknown screen: ' + M.kind); }
  if (!S.map) throw new Error('Nothing to do: there is no map. Call onMap() before the run is made.');
  if (hurt && !R.visitOff(S) && r() < .4) return R.visit(S); if (m.body < m.max * CAMPS.below && !R.campOff(S) && !S.carry.noHeal) return R.camp(S, nightsFor(S));
  const to = r() < .92 ? toward(S, id => hard(S, id) || (R.know(S, id) >= 2 && R.world(S).sites[id].kind === 'lord' && !hale(S))) : null; return R.travel(S, to != null ? to : one(R.ways(S)).site); }
function playRun(seed, hero, bot, max) { let a = seed * 7919 + 1; const r = () => { a = (a * 1103515245 + 12345) & 0x7fffffff; return a / 0x7fffffff; }, S = R.newRun(seed, hero), T = tallyNew(), by = {}; let last = null, seen = null, fought = 0, stuck = false;
  for (let n = 0; n < (max || 20000) && !S.over; n++) { if (S.fight) fought = n; else if (n - fought > 4000) { stuck = true; break; }   // stuck: it has met no fight for 4000 steps
    if (S.fight && !S.fight.done) { last = { foe: S.fight.foe.id, land: R.standing(S).land.kind, kind: S.ctx && S.ctx.kind }; const F = S.fight; if (seen !== F || F.round !== F.simRound) { seen = F; F.simRound = F.round; const t = by[F.foe.id] = by[F.foe.id] || tallyNew(); note(t, S); } } runStep(S, r, bot || 'plain'); }
  for (const t of Object.values(by)) tallyAdd(T, t); return { moves: S.map.moves, days: S.map.day, lords: S.map.lords, over: S.over, last, deck: S.me.deck.length, coin: S.me.coin, stats: S.stats, alive: !S.over, stuck, feel: T, feelBy: by }; }

// ---- expansion 1 (added lines): which cards the bot takes ----
// The bot takes the rarest card it is shown. That is blind to what a card needs, and many of the expansion's cards need something: a follower, gear, Burdens, cards of one kind.
// So a card of this list is passed over while the deck cannot use it (it counts 5 less). Offers without such a card are answered exactly as before.
const deckFacts = S => { const m = S.me, D = m.deck.map(c => X.def(c)), n = f => D.filter(f).length, txt = K => K.text || '';
  return { n: D.length, bound: n(K => K.bound), gear: Object.values(m.gear || {}).filter(Boolean).length, followers: (m.followers || []).length, companions: n(K => K.type === 'companion'), burdens: n(K => K.type === 'burden'), wounds: m.deck.filter(c => c.id === 'wound').length,
    ups: m.deck.filter(c => c.up).length, heavy: n(K => K.cost >= 2), guards: n(K => K.type === 'guard'), attacks: n(K => K.type === 'attack'), order: n(K => /\*\*Order\*\*/.test(txt(K))), oaths: n(K => /"oaths"/.test(JSON.stringify(K.fx || []))), blood: n(K => /\*\*Blood\*\*/.test(txt(K))),
    once: n(K => /Once in a fight/.test(txt(K))), lasting: n(K => K.lasts), fear: n(K => /\*\*Fear\*\*|Fear/.test(txt(K))) }; };
const NEEDS = { knowtools: d => d.bound >= 4, wellwornkit: d => d.gear >= 3, tightenstraps: d => d.gear >= 2, strengthnumbers: d => d.followers >= 1, rollcall: d => d.followers >= 1, shieldstogether: d => d.companions >= 2, showofforce: d => d.companions >= 2,
  holdthemoff: d => d.companions >= 1, standingorders: d => d.order >= 3, layitdown: d => d.burdens >= 1, walkitoff: d => d.burdens >= 2,
  mastershand: d => d.ups >= 3, travellight: d => d.n <= 16, secondeffort: d => d.heavy >= 3, vowsword: d => d.guards * 3 <= d.n, momentum: d => d.attacks * 2 >= d.n, norest: d => d.attacks * 2 >= d.n, oldestoath: d => d.oaths >= 3, bloodforblood: d => d.blood >= 4,
  onemoretrick: d => d.once >= 2, holdfield: d => d.lasting >= 2, nowayout: d => d.fear >= 5, runhot: d => d.blood >= 4, spitblood: () => false, narrowground: () => false };
// Spit Blood: the bot cannot weigh Health now against Effort next round (nor can it for Bide), so it leaves the card. Narrow Ground answers enemies that play two cards a round, and the bot cannot know whom it will meet.
{ const runStep0 = runStep; runStep = function (S, r, bot) { const M = S.modal; if (S.fight || !M || M.kind !== 'cards' || !M.cards.some(c => NEEDS[c.id])) return runStep0(S, r, bot);
    const d = deckFacts(S), rate2 = c => rate(c) - (NEEDS[c.id] && !NEEDS[c.id](d) ? 5 : 0); let b = 0; M.cards.forEach((c, i) => { if (rate2(c) > rate2(M.cards[b])) b = i; }); return R.takeCard(S, S.me.deck.length > 24 && rate2(M.cards[b]) < 4 ? null : b); }; }
// ---- the living land (troubles.js): a bot does not walk to a town whose gate is shut, or that is sacked or empty. It needs no other cleverness: troubles are met as they come ----
{ const toward0 = toward; toward = function (S, avoid) { const T = R.Troubles; return toward0(S, T && S.map ? id => !!(avoid && avoid(id)) || (R.know(S, id) >= 2 && T.closed(S, id)) : avoid); }; }
// ---- KEEPERS (added block): the bot and what keepers, a town's day and strangers ask ----
// The plainest way. A price it can weigh, it pays as before: coin, a trophy or a card of its deck (it gives its worst that fits), fresh news, and what costs nothing.
// Health it pays only where it is not hurt afterwards (the mark at which it looks for a healer): keepers ask Health far more often than the services did.
// What it cannot weigh, it passes over: a Debt or a promise taken on as the price, and a ware that may turn out badly. The one choice of a day and of a stranger it takes
// half the time, where it can be paid. KEEP_TALLY() gives what was met, shown and taken, for the figures of a balance run.
const KEEP_SEEN = {}; if ('keepHook' in R) R.keepHook = (k, id) => { const t = KEEP_SEEN[k] = KEEP_SEEN[k] || {}; t[id] = (t[id] || 0) + 1; };
const KEEP_TALLY = () => KEEP_SEEN;
{ const runStep1 = runStep, blind = o => !!o && ((o.pay && (o.pay.k === 'debt' || o.pay.k === 'errand')) || !!o.risk || (o.fx || []).some(e => e[0] === 'burden' || (e[0] === 'errand' && e[1] === 'take')));
  const bleeds = (S, o) => { const n = (o.fx || []).reduce((t, e) => t + (e[0] === 'body' && e[1] < 0 ? -e[1] : 0), 0); return (n > 0 && S.me.body - n < S.me.max * .55) || (o.fx || []).some(e => e[0] === 'fight' && S.me.body < S.me.max * .55); };
  runStep = function (S, r, bot) { const M = S.modal; if (S.fight || !M || !R.townOffer || (M.kind !== 'town' && M.kind !== 'shop')) return runStep1(S, r, bot);
    const m = S.me, hurt = m.body < m.max * .55;
    if (M.kind === 'town') { for (const what of ['day', 'stranger']) { let key = what, o = R.townOffer(S, what); { const l = what === 'stranger' && R.townOffers ? R.townOffers(S, what) : []; if (l.length > 1) { const ok = l.map((x, i) => i).filter(i => !l[i].off && !l[i].taken && !blind(l[i]) && !bleeds(S, l[i])), i = l.some(x => x.taken) || !ok.length ? -1 : ok[Math.floor(r() * ok.length)]; o = l[i]; key = what + (i > 0 ? ':' + i : ''); } } /* EXPANSION 4D (added words): a stranger with whom more than one thing can be done: one of them, by luck */
      if (!o || o.off || o.taken || blind(o) || bleeds(S, o)) continue; if (r() < .5 && R.townDo(S, key)) return true; }
      return runStep1(S, r, bot); }
    if (!M.keeper) return runStep1(S, r, bot);
    const off = R.offersOf(S), ok = off.map((o, i) => i).filter(i => !off[i].off && !off[i].fare && !blind(M.offers[i]) && !bleeds(S, M.offers[i])), heal = ok.find(i => hurt && (off[i].fx || []).some(e => e[0] === 'heal')); if (heal != null) return R.buy(S, heal);
    return ok.length && r() < .5 ? R.buy(S, ok[Math.floor(r() * ok.length)]) : R.next(S); }; }
// ---- THE HAND (added block): the bot and deeds, loads, ties and Renown (deeds.js) ----
// The plainest way again. It looks at each deed once a visit and does it half the time where it can (a foul one one time in four). A fight it takes only while it is not hurt, the head of
// a trouble and a last assault only while it is hale and has grown. It buys a load where it is no dearer than usual and it has coin to spare, always where it knows of a town that pays more
// than it costs, and it sells where it gets more than it gave. In a fight it plays a load only when it needs it: a load has a price, and the bot counts it (LOAD_WORTH).
// HAND_TALLY() gives what was met, done and earned. `seek(true)`: a bot that walks to the places within 7 moves where it knows something can be done, to a shut gate before
// any other, for measuring the deeds that the plain bot, who keeps away from shut gates, hardly meets.
// `hands(false)`: a bot that passes by all of it, and so turns no trouble (troubles.test.js walks with it).
const HAND_SEEN = {}; if ('handHook' in R) R.handHook = (k, id, n) => { const t = HAND_SEEN[k] = HAND_SEEN[k] || {}, x = t[id] = t[id] || { n: 0, sum: 0 }; x.n++; if (typeof n === 'number') x.sum += n; };
const HAND_TALLY = () => HAND_SEEN; let SEEK = false, HANDS = true; const seek = on => { SEEK = !!on; }, hands = on => { HANDS = !!on; };
const isLoad = c => !!(X.CARDS[c.id] || {}).load, LOAD_WORTH = S => S.me.body < S.me.max * .4 || (X.FOES[S.fight.foe.id] || {}).role === 'boss' ? 12 : 40;
{ const value2 = value; value = (S, was) => { const v = value2(S, was); if (!S.map || S.fight.done === 'dead') return v; let n = 0; for (const c of S.me.deck) if (isLoad(c)) n++; return n ? v + n * LOAD_WORTH(S) : v; }; }
{ const runStep2 = runStep, toward1 = toward, LOOKED = new WeakMap(), WHEN = new WeakMap();   // WHEN: the day it last looked at a town, so that it does not walk to and fro between two
  // what it has looked at on this visit: a deed is weighed once, not again each time the sheet comes back
  const looked = S => { let l = LOOKED.get(S); if (!l || l.at !== S.map.at || l.day !== S.map.day) { LOOKED.set(S, l = { at: S.map.at, day: S.map.day, ids: new Set() }); if (!WHEN.has(S)) WHEN.set(S, {}); WHEN.get(S)[S.map.at] = S.map.day; } return l.ids; };
  const market = (S, r, ids) => { const V = R.market(S), m = S.me; for (const x of V.rows) { if (!x.offSell) { const c = m.deck.filter(c => c.id === x.card).sort((a, b) => (a.paid || 0) - (b.paid || 0))[0], base = c.paid || Math.round(R.D.deeds.LOADS[x.good].price * .7); if (x.sell > base || (m.coin < 8 && x.sell > 6)) return R.trade(S, x.good, true); } }
    for (const x of V.rows) { if (x.offBuy || ids.has('buy:' + x.good)) continue; ids.add('buy:' + x.good); const usual = R.D.deeds.LOADS[x.good].price, known = x.far.some(f => f.n > x.buy + 3 && f.dist < 14); if (known ? m.coin > x.buy + 5 : x.buy <= usual && m.coin > x.buy + 25 && r() < .35) return R.trade(S, x.good, false); }
    return R.next(S); };
  runStep = function (S, r, bot) { const M = S.modal; if (!HANDS || S.fight || !M || !R.deeds) return runStep2(S, r, bot); if (M.kind === 'market') return market(S, r, looked(S));
    if (M.kind !== 'town' && !(M.kind === 'result' && M.living && M.living.shut)) return runStep2(S, r, bot);
    const m = S.me, hurt = m.body < m.max * .55, ids = looked(S); if (M.kind === 'result' && !ids.has('gate')) { ids.add('gate'); R.handHook('gate', M.living.shut); for (const o of R.deeds(S)) R.handHook('meet', o.id, o.off ? 0 : 1); }
    for (const o of R.deeds(S)) { if (o.off || ids.has(o.id)) continue; ids.add(o.id); if (o.price > m.coin - 5) continue; const big = o.head || o.id === 'hold'; if (o.foe && (hurt || (big && !(hale(S) && R.growth(S) >= WARY)))) continue; if (r() < (o.foul || o.id === 'back' ? .25 : .5)) return R.deed(S, o.id); }
    if (M.kind === 'town') { if (!ids.has('market')) { ids.add('market'); if (R.market(S).rows.some(x => !x.offSell || !x.offBuy)) return R.openMarket(S); }
      const T = R.tidings(S); if (T && !ids.has('tidings')) { ids.add('tidings'); if (!T.sell.off) return R.tellTidings(S, 'sell'); if (!T.buy.off && (!T.buy.price || (m.coin > 30 && r() < .25))) return R.tellTidings(S, 'buy'); } }
    return runStep2(S, r, bot); };
  toward = function (S, avoid) { if (SEEK && S.map && R.deedsAt) { const W = R.world(S), at = S.map.at, from = new Map([[at, null]]), q = [at], steps = { [at]: 0 }; let best = null, near = null;
      for (let i = 0; i < q.length && best == null; i++) { const id = q[i]; if (steps[id] > 7) break; if (id !== at && W.sites[id].kind === 'town' && !(avoid && avoid(id)) && R.deedsAt(S, id).length && !((WHEN.get(S) || {})[id] > S.map.day - 12)) { if (R.Troubles.closed(S, id)) { best = id; break; } if (near == null) near = id; } for (const k of W.sites[id].edges) { const e = W.edges[k], nb = e.a === id ? e.b : e.a; if (!from.has(nb)) { from.set(nb, id); steps[nb] = steps[id] + 1; q.push(nb); } } }
      if (best == null) best = near; if (best != null) { let x = best; while (from.get(x) !== at) x = from.get(x); return x; } } return toward1(S, avoid); }; }
// ---- end of THE HAND ----
// ---- THE ROAD (added block): the bot and the people on the road, and rivals (wanderers.js) ----
// The plainest way once more: it speaks to whoever stands in a town half the time, and does one of the things it is shown half the time where it can (a foul one one time in four).
// A fight it takes only while it is not hurt. It never walks to anybody and never waits. ROAD_TALLY() gives who was met, what was taken, and what the rivals did.
// `roads(false)`: a bot that passes by all of it. `follow(true)`: a bot that walks to whoever it knows of within 6 moves, for measuring the player who goes after them.
const ROAD_SEEN = {}; if ('roadHook' in R) R.roadHook = (k, id, n) => { const t = ROAD_SEEN[k] = ROAD_SEEN[k] || {}, x = t[id] = t[id] || { n: 0, sum: 0, by: {} }; x.n++; if (typeof n === 'number') x.sum += n; else if (n) x.by[n] = (x.by[n] || 0) + 1; };
const ROAD_TALLY = () => ROAD_SEEN; let ROADS = true, FOLLOW = false; const roads = on => { ROADS = !!on; }, follow = on => { FOLLOW = !!on; };
{ const runStep3 = runStep, toward2 = toward, SPOKE = new WeakMap(), WENT = new WeakMap(), spoke = S => { let l = SPOKE.get(S); if (!l || l.at !== S.map.at || l.day !== S.map.day) SPOKE.set(S, l = { at: S.map.at, day: S.map.day, ids: new Set() }); return l.ids; };
  runStep = function (S, r, bot) { const M = S.modal; if (S.fight || !M || !R.roadHere) return runStep3(S, r, bot); if (M.kind === 'road' && !ROADS) return R.next(S);
    const m = S.me, hurt = m.body < m.max * .55; if (M.kind === 'town' && ROADS) { const ids = spoke(S); for (const id of R.roadHere(S)) { if (ids.has(id)) continue; ids.add(id); if (r() < .5) return R.roadOpen(S, id); } }
    if (M.kind !== 'road') return runStep3(S, r, bot);
    const ok = R.roadOptions(S, M.who).filter(o => !o.off && !(o.price > m.coin - 5) && !(o.foe && hurt)); if (!ok.length || r() < .5) return R.next(S); const o = ok[Math.floor(r() * ok.length)]; return r() < (o.foul ? .25 : 1) ? R.roadDo(S, o.id) : R.next(S); };
  toward = function (S, avoid) { if (FOLLOW && S.map && R.roadMarks) { const l = R.roadMarks(S).map(x => ({ id: x.id, to: x.bound != null && x.eta > S.map.day ? x.bound : x.site })).filter(x => x.to !== S.map.at && !((WENT.get(S) || {})[x.id] > S.map.day - 10)).map(x => ({ x, w: R.wayTo(S, x.to) })).filter(q => q.w && q.w.moves && q.w.moves <= 6 && !(avoid && avoid(q.w.sites[1])) && !R.Troubles.closed(S, q.x.to)).sort((a, b) => a.w.days - b.w.days);
      if (l.length) { const q = l[0]; if (q.w.moves === 1) { if (!WENT.has(S)) WENT.set(S, {}); WENT.get(S)[q.x.id] = S.map.day; } return q.w.sites[1]; } } return toward2(S, avoid); }; }
// ---- end of THE ROAD ----
// ---- THE WAYS (added block): the bot and how it travels, the leads, and who is after it (ways.js) ----
// It walks to a lead it knows of within LEAD_MOVES moves, asks where it can, and takes one of the things it finds at random (a foul one one time in four, a fight only while it is not hurt).
// A manner other than the march it takes only for a reason: a forced march to be there on an errand's last day or to stay ahead; by night past a held place while it is hurt, and to shake off somebody the
// night shakes; a caravan while it is hurt, has coin, and nobody comes near; off the road when it is hurt and the way between is held, or to shake off somebody close.
// Who is after it: hale, it waits for them on ground that helps, or pays where that is cheap; hurt, it pays, hides or keeps ahead. WAYS_TALLY() gives all of it.
// `ways(false)`: a bot that passes by all of it. `leads(false)`: one that does not walk to a lead. `drift(true)`: one that never uses a manner and never does anything about a pursuer.
const WAYS_SEEN = {}; if ('waysHook' in R) R.waysHook = (k, id, n) => { const t = WAYS_SEEN[k] = WAYS_SEEN[k] || {}, x = t[id] = t[id] || { n: 0, sum: 0, by: {} }; x.n++; if (typeof n === 'number') x.sum += n; else if (n) x.by[n] = (x.by[n] || 0) + 1; };
const WAYS_TALLY = () => WAYS_SEEN; let WAYSON = true, LEADSON = true, DRIFT = false; const waysOn = on => { WAYSON = !!on; }, leadsOn = on => { LEADSON = !!on; }, drift = on => { DRIFT = !!on; }, LEAD_MOVES = 9;
{ const runStep4 = runStep, toward3 = toward, hurtNow = S => S.me.body < S.me.max * .55 && !S.carry.noHeal, tellHook = (k, id, n) => { if (R.waysHook) R.waysHook(k, id, n); };
  // the manner for the way to a place, and why: null for the march
  const manner = (S, to) => { const l = R.manners(S, to), at = id => l.find(m => m.id === id && !m.off), m0 = at('march'), h = R.hunter(S), hurt = hurtNow(S), s = R.world(S).sites[to], f = at('forced'), n = at('night'), c = at('cart'); if (!m0) return at('off') ? ['off', 'far'] : null;
    const E = R.errands(S), day = S.map.day, due = E && E.held.some(e => e.to === to && e.last != null && day + m0.days === e.last + 1); if (due && f) return ['forced', 'errand'];
    const close = h && m0.apart && m0.apart.now <= 1 && !(hale(S) && h.weaker >= 10); if (close) { if (n && n.apart.now > m0.apart.now && S.me.nerve > 1) return ['night', 'hunter']; if (f) return ['forced', 'hunter']; }
    if (hurt && n && (n.seen != null ? n.seen < 45 : R.know(S, to) < 2 && s.kind !== 'town') && S.me.nerve > 1) return ['night', n.seen != null ? 'held' : 'unknown']; if (c && S.me.body < S.me.max * .75 && S.me.coin > c.price + 15 && !(c.apart && c.apart.now <= 1)) return ['cart', 'hurt']; return null; };
  const aim = S => { const l = LEADSON && R.leads ? R.leads(S).filter(x => x.open && !x.here && asked(S, x.id) < 2 && !(x.rival && x.rival.by < S.map.day)).map(x => ({ x, w: R.wayTo(S, x.site) })).filter(q => q.w && q.w.moves && q.w.moves <= LEAD_MOVES && !R.Troubles.closed(S, q.x.site) && !hard(S, q.x.site)).sort((a, b) => a.w.days - b.w.days) : []; return l.length ? l[0].w.sites[1] : null; };
  toward = function (S, avoid) { if (!WAYSON || !S.map || !R.leads) return toward3(S, avoid); const a = aim(S); let to = a != null && !(avoid && avoid(a)) ? a : toward3(S, avoid); if (to == null) return to;
    if (!DRIFT) { const k = R.world(S).sites[to], held = R.know(S, to) >= 2 && ['fight', 'elite'].includes(k.kind) && !S.map.done[to]; if (held && (hurtNow(S) || R.hunter(S))) for (const e of k.edges) { const x = R.world(S).edges[e], o = x.a === to ? x.b : x.a, r = R.manners(S, o).find(m => m.id === 'off'); if (r && !r.off && !S.map.done[o] && r.days <= 3) { tellHook('why', 'off', 'held'); R.setManner(S, o, 'off'); return o; } }
      const m = manner(S, to); if (m && R.setManner(S, to, m[0])) tellHook('why', m[0], m[1]); } return to; };
  const TRIED = new WeakMap(), tried = (S, k) => { let l = TRIED.get(S); if (!l || l.at !== S.map.at || l.day !== S.map.day) TRIED.set(S, l = { at: S.map.at, day: S.map.day, ids: new Set() }); const had = l.ids.has(k); l.ids.add(k); return had; };
  const ASKED = new WeakMap(), asked = (S, id, more) => { let l = ASKED.get(S); if (!l) ASKED.set(S, l = {}); if (more) l[id] = (l[id] || 0) + 1; return l[id] || 0; };
  const answer = (S, near, r) => { const l = R.huntAnswers(S, near).filter(o => !o.off), at = id => l.find(o => o.id === id), m = S.me, h = R.hunter(S), hurt = hurtNow(S), pay = at('pay') || at('rest'), rich = pay && m.coin >= pay.price * 1.6; if (DRIFT) return near ? 'fight' : null;
    if (near) { if (hurt && pay) return pay.id; if (hurt && at('kneel')) return 'kneel'; return rich && r() < .3 ? pay.id : 'fight'; }
    const w = at('wait'), g = R.ground(S, S.map.at), fit = m.body + (w ? Math.min(w.days * Math.ceil(m.max / 5), m.max - m.body) : 0) > m.max * .85; if (w && !g.none && fit && w.days <= 6) return 'wait'; if (rich && (hurt || r() < .5)) return pay.id; if (hurt && at('hide') && at('hide').price < m.coin * .8) return 'hide'; if (hurt && at('kneel')) return 'kneel'; return null; };
  runStep = function (S, r, bot) { const M = S.modal; if (!WAYSON || S.fight || !S.map || !R.hunter) { if (M && !S.fight && (M.kind === 'hunt' || M.kind === 'lead')) return M.near ? R.huntDo(S, 'fight') : R.next(S); return runStep4(S, r, bot); }
    if (M && M.kind === 'hunt') { const k = answer(S, M.near, r); return k ? R.huntDo(S, k) : R.next(S); }
    if (M && M.kind === 'lead') { const V = R.leadSheet(S, M.id), hurt = hurtNow(S), ok = V.opts.filter(o => !o.off && !(o.foe && hurt) && !(o.price && o.price > S.me.coin - 3) && !(o.foul && r() < .75)); if (!ok.length) return R.next(S); return R.leadDo(S, ok[Math.floor(r() * ok.length)].id); }
    if ((M && (M.kind === 'town' || (M.kind === 'shop' && !M.town))) || !M) { for (const id of R.leadsHere(S)) if (!tried(S, id) && asked(S, id) < 2 && !(R.leads(S).find(x => x.id === id).step === 1 && hurtNow(S))) if (asked(S, id, true), R.leadOpen(S, id)) return true; if (!M && R.hunter(S) && !tried(S, 'hunt') && answer(S, false, r)) return R.huntOpen(S); }
    return runStep4(S, r, bot); }; }
// ---- end of THE WAYS ----
// ---- THE REALMS (added block): the bot and a land at peace, an empty seat, and what realms do (realms.js) ----
// It goes for a bounty it knows of within BOUNTY_MOVES moves while it is not hurt. When a land lacks no more than 2 camps for its peace, it empties them before it moves on, and then goes for its lord once it is hale.
// Wardens: it says its name where it can, rides with them while it is hale, pays while it has twice the toll, fights them half the time while it is not hurt, and else turns back.
// An empty seat: its own folk where peace is no more than 2 camps away and it is not hurt; its rival where the bot is short of coin and has no name to lose with the realm; nobody where it is hale and
// has grown; else the realm. One time in three it takes any of them, so that all are seen. A fine it pays with twice the coin. REALMS_TALLY() gives what was met, done, and given.
// `realms(false)`: a bot that passes by all of it. `mind(true)`: a bot that sets its mind on the land it stands in after its third site, and does not leave it before it is at peace. `seat('rival')`: one answer always.
const REALMS_SEEN = {}; if ('realmsHook' in R) R.realmsHook = (k, id, n) => { const t = REALMS_SEEN[k] = REALMS_SEEN[k] || {}, x = t[id] = t[id] || { n: 0, sum: 0 }; x.n++; if (typeof n === 'number') x.sum += n; };
const REALMS_TALLY = () => REALMS_SEEN; let REALMSON = true, MIND = false, SEATS = null; const realmsOn = on => { REALMSON = !!on; }, mind = on => { MIND = !!on; }, seat = id => { SEATS = id || null; }, BOUNTY_MOVES = 5;
{ const runStep5 = runStep, toward4 = toward, hurtNow = S => S.me.body < S.me.max * .55 && !S.carry.noHeal, SET = new WeakMap();
  const nearest = (S, ok, most, avoid) => { const W = R.world(S), at = S.map.at, from = new Map([[at, null]]), q = [at], steps = { [at]: 0 }; for (let i = 0; i < q.length; i++) { const id = q[i]; if (steps[id] > most) break; if (id !== at && ok(id) && !(avoid && avoid(id))) { let x = id; while (from.get(x) !== at) x = from.get(x); return avoid && avoid(x) ? null : x; } for (const k of W.sites[id].edges) { const e = W.edges[k], nb = e.a === id ? e.b : e.a; if (!from.has(nb)) { from.set(nb, id); steps[nb] = steps[id] + 1; q.push(nb); } } } return null; };
  const camp = (S, id, land) => { const s = R.world(S).sites[id]; return s.land === land && ['fight', 'elite'].includes(s.kind) && !S.map.done[id]; };
  const goal = (S, avoid) => { if (hurtNow(S)) return null; const b = new Set(R.realmActs(S).filter(a => a.kind === 'bounty').map(a => a.site)); if (b.size) { const x = nearest(S, id => b.has(id), BOUNTY_MOVES, avoid); if (x != null) return x; }
    const W = R.world(S), l = W.sites[S.map.at].land; let L = l; if (MIND) { if (!SET.has(S) && S.map.won >= 3) SET.set(S, l); if (SET.has(S)) L = SET.get(S); } const V = R.landPeace(S, L); if (!V || V.none || V.peace != null || V.wild) return null; const set = MIND && SET.has(S), left = V.of - V.camps; if (!set && left > 2) return null; if (left > 0) return nearest(S, id => camp(S, id, L), set ? 14 : 4, avoid); return V.lord || !hale(S) ? null : nearest(S, id => id === W.lands[L].seat && R.know(S, id) >= 1, set ? 14 : 6, avoid); };
  toward = function (S, avoid) { if (!REALMSON || !S.map || !R.realmActs) return toward4(S, avoid); const g = goal(S, avoid); return g != null ? g : toward4(S, avoid); };
  const answer = (S, r) => { const V = R.seatView(S), l = V.answers, at = id => l.find(o => o.id === id), hurt = hurtNow(S); if (SEATS && at(SEATS)) return SEATS; if (!REALMSON) return l[0].id; if (r() < 1 / 3) return l[Math.floor(r() * l.length)].id; const f = V.owner >= 0 ? (S.map.favour || {})[V.owner] || 0 : 0;
    if (at('folk') && !hurt && (V.peace || V.need - V.n <= 2)) return 'folk'; if (at('rival') && S.me.coin < 40 && f <= 0) return 'rival'; if (at('none') && S.me.body > S.me.max * .8 && R.growth(S) >= WARY) return 'none'; return at('crown') ? 'crown' : l[0].id; };
  runStep = function (S, r, bot) { const M = S.modal; if (S.fight || !M || !S.map || !R.seatView) return runStep5(S, r, bot); if (M.kind === 'seat') return R.seatDo(S, answer(S, r));
    if (M.kind === 'post') { const l = R.postAnswers(S), at = id => l.find(o => o.id === id && !o.off), hurt = hurtNow(S), pay = at('pay'); if (!REALMSON) return R.postDo(S, pay ? 'pay' : 'back'); const raid = R.realmActs(S).some(a => a.kind === 'raid' && a.site === M.site); if (raid && at('fight') && !hurt) return R.postDo(S, 'fight'); if (at('known')) return R.postDo(S, 'known'); if (at('ride') && hale(S)) return R.postDo(S, 'ride'); if (pay && S.me.coin >= pay.price * 2) return R.postDo(S, 'pay'); if (!hurt && r() < .5) return R.postDo(S, 'fight'); return R.postDo(S, pay ? 'pay' : 'back'); }
    if (M.kind === 'town' && REALMSON) { const F = R.realmFine(S); if (F && !F.off && S.me.coin >= F.price * 2) return R.payFine(S); } return runStep5(S, r, bot); }; }
// ---- end of THE REALMS ----
// ---- THE DEATHS (added block): the bot, and rulers and lords who die without it (deaths.js) ----
// While it is hale it goes for a seat that somebody weaker holds, if it knows of one within DEAD_MOVES moves. A pardon it buys now and then, with four times the coin. DEATHS_TALLY() gives what happened and what was told.
// `deaths(false)`: a bot that passes by all of it.
const DEATHS_SEEN = {}; if ('deathsHook' in R) R.deathsHook = (what, a, b) => { const k = typeof b === 'string' ? `${what} ${b}` : what === 'told' ? `told ${a[0]}` : what; DEATHS_SEEN[k] = (DEATHS_SEEN[k] || 0) + 1; };
const DEATHS_TALLY = () => DEATHS_SEEN; let DEATHSON = true; const deathsOn = on => { DEATHSON = !!on; }, DEAD_MOVES = 6;
{ const toward5 = toward, runStep6 = runStep;
  const seatNear = (S, avoid) => { const l = new Set(R.deathMarks(S).filter(m => m.as === 'lord').map(m => R.lordDead(S, m.land)).filter(V => V.first && V.until > S.map.day + 1).map(V => V.site)); if (!l.size) return null; const W = R.world(S), at = S.map.at, from = new Map([[at, null]]), steps = { [at]: 0 }, q = [at];
    for (let i = 0; i < q.length; i++) { const id = q[i]; if (steps[id] > DEAD_MOVES) return null; if (id !== at && l.has(id)) { let x = id; while (from.get(x) !== at) x = from.get(x); return avoid && (avoid(id) || avoid(x)) ? null : x; } for (const k of W.sites[id].edges) { const e = W.edges[k], nb = e.a === id ? e.b : e.a; if (!from.has(nb)) { from.set(nb, id); steps[nb] = steps[id] + 1; q.push(nb); } } } return null; };
  toward = function (S, avoid) { if (DEATHSON && S.map && R.deathMarks && hale(S)) { const x = seatNear(S, avoid); if (x != null) return x; } return toward5(S, avoid); };
  runStep = function (S, r, bot) { const M = S.modal; if (DEATHSON && M && M.kind === 'town' && !S.fight && R.pardon) { const P = R.pardon(S); if (P && !P.off && S.me.coin >= P.price * 4 && r() < .3) return R.buyPardon(S); } return runStep6(S, r, bot); }; }
// ---- end of THE DEATHS ----
// ---- THE WORK (added block): the bot and its followers, away from it and in camp (work.js) ----
// In camp it sets somebody to keep watch where a night has a risk of WATCH_FROM or more, and the rest to forage, or to mend, or to train it. It looks once at each place whether somebody is worth sending:
// a promise that is not for it to keep on its way, a lead, somebody close behind while it is hurt, a bed ahead while it is hurt and a town is 2 to 5 days off, a lord it is ready for, and seldom a land to scout.
// It sends nobody at a risk above RISK_MOST. Where somebody waits for it, it goes there once they are ready. Somebody held it buys back with half as much coin again. WORK_TALLY() gives all of it.
// `works(false)`: a bot that passes by all of it. `sends('never')`, `sends('always')`, `sends('scout')`: nobody, whoever can go each time, or one kind only, each time.
const WORK_SEEN = {}; if ('workHook' in R) R.workHook = (k, id, n) => { const t = WORK_SEEN[k] = WORK_SEEN[k] || {}, x = t[id] = t[id] || { n: 0, sum: 0, by: {} }; x.n++; if (typeof n === 'number') x.sum += n; else if (typeof n === 'string') x.by[n] = (x.by[n] || 0) + 1; else if (n && n.risk != null) x.sum += n.risk; };
const WORK_TALLY = () => WORK_SEEN; let WORKSON = true, SENDS = null; const worksOn = on => { WORKSON = !!on; }, sends = how => { SENDS = !how || how === '1' || how === true ? null : String(how); }, WATCH_FROM = 15, RISK_MOST = 25;
{ const runStep6 = runStep, toward5 = toward, hurtNow = S => S.me.body < S.me.max * .55 && !S.carry.noHeal, LOOKS = new WeakMap(), once = S => { const k = S.map.at + ':' + S.map.moves; if (LOOKS.get(S) === k) return false; LOOKS.set(S, k); return true; };
  const evening = S => { const rows = R.campWork(S), P = R.campPlan(S); let watched = P.risk < WATCH_FROM; for (const r of rows) { const at = id => r.opts.find(o => o.id === id && !o.off), pick = !watched && at('watch') || at('forage') || at('mend') || r.opts.find(o => !o.off && o.id !== 'watch') || at('watch'); if (!pick) continue; if (pick.id === 'watch') watched = true; if (r.on !== pick.id) R.campSet(S, r.who, pick.id); } };
  const worth = (S, o) => { const s = R.world(S).sites[o.site], hurt = hurtNow(S), goes = R.wayTo(S, o.site), far = goes ? goes.days : 0;
    if (o.k === 'carry' || o.k === 'word') return o.good || far > 4 ? .5 : .25; if (o.k === 'delay') { const h = R.hunter(S); return h && h.days <= 4 && S.me.body < S.me.max * .8 ? .7 : 0; } if (o.k === 'ahead') return hurt && far >= 2 && far <= 5 && S.me.coin > 15 ? .5 : 0; if (o.k === 'in') return s.kind === 'lord' && hale(S) && R.growth(S) >= WARY && far >= 1 && far <= 5 ? .7 : 0; if (o.k === 'scout') return hale(S) && o.good ? .12 : 0; return 0; };
  const send = (S, r) => { if (R.workWhy(S)) return false; const l = [], W = R.world(S), seat = (W.lands[W.sites[S.map.at].land] || {}).seat; for (const who of S.me.followers) for (const site of [null, seat]) for (const o of R.workOffers(S, who, site)) if (!o.off && !l.some(x => x.o.key === o.key && x.o.who === who)) l.push({ o, site }); if (!l.length) return false;
    if (SENDS) { const fit = l.filter(x => SENDS === 'always' || x.o.k === SENDS).sort((a, b) => a.o.risk - b.o.risk); if (!fit.length) return false; const q = SENDS === 'always' ? fit[Math.floor(r() * fit.length)] : fit[0]; return R.sendWork(S, q.o.who, q.o.key, q.site); }
    l.sort((a, b) => a.o.risk - b.o.risk); for (const x of l) if (x.o.risk <= RISK_MOST && r() < worth(S, x.o)) return R.sendWork(S, x.o.who, x.o.key, x.site); return false; };
  const goal = (S, avoid) => { const A = R.awayOf(S); if (!A) return null; const to = A.state === 'held' ? (hale(S) ? A.site : null) : A.from != null && A.state !== 'back' ? A.site : null, w = to != null && to !== S.map.at ? R.wayTo(S, to) : null; if (!w || !w.moves || S.map.day + w.days > A.until || (A.from != null && A.state === 'out' && S.map.day + w.days < A.from) || (avoid && avoid(w.sites[1]))) return null; return w.sites[1]; };
  toward = function (S, avoid) { const g = WORKSON && S.map && R.awayOf ? goal(S, avoid) : null; return g != null ? g : toward5(S, avoid); };
  runStep = function (S, r, bot) { if (!WORKSON || S.fight || !S.map || S.modal || S.pending || !R.workHands) return runStep6(S, r, bot); if (S.me.followers.length || R.awayOf(S)) { const A = R.awayOf(S); if (A && A.state === 'held') { const V = R.workCall(S); if (S.me.coin >= V.price * 1.5 && R.workAnswer(S, 'pay')) return true; } if (!A && SENDS !== 'never' && once(S) && send(S, r)) return true; if (S.me.body < S.me.max * CAMPS.below && !R.campOff(S)) evening(S); } return runStep6(S, r, bot); }; }
// ---- end of THE WORK ----
// ==== EXPANSION 3O begin: the bot and its Ordeal (ordeal.js) ====
// `ordeals(true)`: every run begins with an Ordeal (without it, runs are as they were). The bot walks to the nearest goal, answers every beat with one of the choices it can take, a fight only while it is
// not hurt, and lets somebody who walks with it play the first card that can be played. `ordealAs(f)`: f(S, now, open) picks the choice in its place (f gets ordealNow, and the indices that can be taken).
// ORDEAL_TALLY() gives what was begun, met, chosen, learned and ended.
const ORDEAL_SEEN = {}; if ('ordealHook' in R) R.ordealHook = (k, id, n) => { const t = ORDEAL_SEEN[k] = ORDEAL_SEEN[k] || {}, x = t[id] = t[id] || { n: 0, sum: 0, by: {} }; x.n++; if (typeof n === 'number') x.sum += n; else if (n != null) x.by[n] = (x.by[n] || 0) + 1; };
const ORDEAL_TALLY = () => ORDEAL_SEEN; let ORDEALS = false, ORDEAL_AS = null; const ordeals = on => { ORDEALS = !!on; }, ordealAs = f => { ORDEAL_AS = f || null; };
{ const runStep7 = runStep, toward7 = toward, fights = (V, i) => (V.choices[i].does || []).some(t => /^You fight /.test(t));
  runStep = function (S, r, bot) { if (!ORDEALS || !R.ordealNow || !S.map) return runStep7(S, r, bot); if (!S.map.ordeal && !S.map.moves && !S.fight && !S.modal) R.ordealOn(S, {});
    if (S.fight) { const F = S.fight; if (!F.done && F.friend && !F.wait) for (let i = 0; i < F.friend.l.length; i++) if (!X.friendNo(S, i) && X.friendPlay(S, i)) return true; return runStep7(S, r, bot); }
    if (S.modal || R.ordealOff(S)) return runStep7(S, r, bot); const V = R.ordealNow(S), open = V ? V.choices.map((c, i) => i).filter(i => !V.choices[i].off) : [];
    if (open.length) { const hurt = S.me.body < S.me.max * .55, calm = open.filter(i => !(hurt && fights(V, i))), l = V.holds && !calm.length ? open : calm, i = ORDEAL_AS ? ORDEAL_AS(S, V, l) : l[Math.floor(r() * l.length)]; if (i != null) return R.ordealDo(S, i); }
    return runStep7(S, r, bot); };
  toward = function (S, avoid) { const V = ORDEALS && S.map && R.ordealNow ? R.ordealNow(S) : null, g = V && V.where.find(g => g.site !== S.map.at), w = g && R.wayTo(S, g.site); return w && w.moves ? w.sites[1] : toward7(S, avoid); }; }
// ==== EXPANSION 3O end ====
// ==== EXPANSION 4E begin: the bot and the sheets of the Gauntlet that are new in a stretch (x4e.js) ====
// G.botPick knows them (it takes what is worth most by a plain sense for Health, coin and cards). At the table it takes the card worth most, and it leaves the table if none is worth it.
{ const runStep4 = runStep; runStep = function (S, r, bot) { const M = S.modal, G = globalThis.GAUNTLET_API; if (S.fight || !M || !S.g || !G) return runStep4(S, r, bot);
    if (M.kind === 'table') { const l = M.cards.map((c, i) => i).filter(i => !M.cards[i].by), b = l.reduce((a, i) => rate(M.cards[i]) > rate(M.cards[a]) ? i : a, l[0]); return R.ALSO.sheets.table(S, !M.mine.length && (S.me.deck.length > 24 || rate(M.cards[b]) < 4) ? null : b); }
    const i = G.botPick(S, r, 'worth'); if (i == null) { if (M.kind === 'g4') return R.ALSO.sheets.g4(S, null); return runStep4(S, r, bot); }
    return M.kind === 'g4' ? R.ALSO.sheets.g4(S, M.dec === 'g4-dear' && S.me.deck.length > 24 ? null : i) : R.choose(S, i); }; }
// ==== EXPANSION 4E end ====
module.exports = { fieldWorth, riteWorth: x => { if (x != null) RITE_WORTH = x; return RITE_WORTH; }, BOTS, plan, playFight, duel, duels, onMap, toward, hale, CAMPS, nightsFor, runStep, playRun, roundKind, roundFeel, threatens, setsUp, tallyNew, tallyAdd, note, matters, grow, cycler, turns, profile, profiles, sum };
module.exports.KEEP_TALLY = KEEP_TALLY;   // KEEPERS (added line)
Object.assign(module.exports, { HAND_TALLY, seek, hands });   // THE HAND (added line)
Object.assign(module.exports, { ROAD_TALLY, roads, follow });   // THE ROAD (added line)
Object.assign(module.exports, { WAYS_TALLY, ways: waysOn, leads: leadsOn, drift });   // THE WAYS (added line)
Object.assign(module.exports, { REALMS_TALLY, realms: realmsOn, mind, seat });   // THE REALMS (added line)
Object.assign(module.exports, { DEATHS_TALLY, deaths: deathsOn });   // THE DEATHS (added line)
Object.assign(module.exports, { WORK_TALLY, works: worksOn, sends });   // THE WORK (added line)
Object.assign(module.exports, { ORDEAL_TALLY, ordeals, ordealAs });   // EXPANSION 3O (added line)

if (require.main === module) { const args = process.argv.slice(2), mode = args[0] || 'duels', n = +(args.find(a => /^\d+$/.test(a)) || 0), wi = args.indexOf('--world'), world = require(wi >= 0 && args[wi + 1] === 'test' ? './test-world.js' : './data/index.js');
  const heroes = world.heroes || Object.keys(R.D.heroes), pct = x => String(Math.round(x * 100)).padStart(3) + '%', pad = (s, k) => String(s).padEnd(k), t0 = Date.now();
  if (mode === 'duels') { console.log(pad('enemy', 20) + pad('lvl', 4) + heroes.map(h => pad(h + ': wins  Body lost  rounds', 34)).join('')); for (const row of duels(heroes, n || 40, [0, 3, 6], 'plain')) console.log(pad(row.foe, 20) + pad(row.lvl, 4) + heroes.map(h => pad(`${pct(row[h].win)}   ${row[h].body.toFixed(1).padStart(5)}   ${row[h].rounds.toFixed(1).padStart(5)}` + (row[h].dead > .2 ? `   dies ${pct(row[h].dead).trim()}` : ''), 34)).join('') + (() => { const T = heroes.reduce((t, h) => tallyAdd(t, row[h].feel), tallyNew()); return `dead rounds ${pct(T.dead / Math.max(1, T.rounds))}, longest run ${T.run}`; })()); }
  else if (mode === 'turns') { const opt = k => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : null; }, levels = (opt('levels') || '0,3,6').split(',').map(Number), ids = opt('only') ? opt('only').split(',') : Object.keys(X.FOES), rows = turns(ids, n || 40, levels);
    if (opt('json')) require('fs').writeFileSync(opt('json'), JSON.stringify({ n: n || 40, levels, rows }));
    console.log(pad('enemy', 18) + pad('lvl', 4) + 'long turns: wins  lost cards/round | 3 cards: wins  lost cards/round | against own mean: long  3 cards  answer | cards at hand that read your turn');
    for (const lvl of levels) { const L = rows.filter(r => r.lvl === lvl).sort((x, y) => y.answer - x.answer); for (const o of L) { const a = o.long, b = o.three; console.log(pad(o.foe, 18) + pad(o.lvl, 4) + `            ${pct(a.win)} ${a.lost.toFixed(1).padStart(5)}       ${a.played.toFixed(1).padStart(5)} |          ${pct(b.win)} ${b.lost.toFixed(1).padStart(5)}       ${b.played.toFixed(1).padStart(5)} |                  ${o.relLong.toFixed(2)}     ${o.relThree.toFixed(2)}   ${(o.answer >= 0 ? '+' : '') + o.answer.toFixed(2)} | ${o.reads.map(c => X.CARDS[c].name).join(', ')}`); }
      const R = L.filter(o => o.reads.length), N = L.filter(o => !o.reads.length), mean = l => l.length ? l.reduce((t, o) => t + o.answer, 0) / l.length : 0;
      console.log(`level ${lvl}: enemies with such a card at hand cost the long turn ${(mean(R) >= 0 ? '+' : '') + mean(R).toFixed(2)} against its mean compared with the short turn; the others ${(mean(N) >= 0 ? '+' : '') + mean(N).toFixed(2)}. Fewest fights won: long turns ${pct(Math.min(...L.map(o => o.long.win))).trim()}, 3 cards ${pct(Math.min(...L.map(o => o.three.win))).trim()}.\n`); } }
  else if (mode === 'foes') { const opt = k => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : null; }, grown = args.includes('--grown'), levels = (opt('levels') || '0,3,6').split(',').map(Number), only = opt('only'), ids = only ? only.split(',') : Object.keys(X.FOES), jobs = +(opt('jobs') || 1), N = n || 40;
    const show = rows => { console.log(pad('enemy', 18) + pad('lvl', 4) + heroes.map(h => pad(h + ': wins lost rounds', 30)).join('') + 'all: wins  lost rounds  shown worst | attack other guard nothing | threat set-up dead, longest run of dead rounds');
      for (const row of rows) { const a = sum(row); console.log(pad(row.foe, 18) + pad(row.lvl, 4) + heroes.map(h => pad(`${pct(row.by[h].win)}  ${row.by[h].lost.toFixed(1).padStart(5)}  ${row.by[h].rounds.toFixed(1).padStart(5)}`, 30)).join('') + `     ${pct(a.win)} ${a.lost.toFixed(1).padStart(5)} ${a.rounds.toFixed(1).padStart(5)}  ${a.shown.toFixed(1).padStart(5)} ${String(a.worst).padStart(5)} |  ${pct(a.attack)}  ${pct(a.other)}  ${pct(a.guard)}  ${pct(a.nothing)} |  ${pct(a.threat)}  ${pct(a.setup)}  ${pct(a.deadRounds)}  ${a.deadRun}`); } };
    const done = rows => { if (opt('json')) require('fs').writeFileSync(opt('json'), JSON.stringify({ n: N, grown, levels, rows })); else show(rows); console.log(`(${((Date.now() - t0) / 1000).toFixed(1)} s)`); };
    if (jobs > 1) { const { spawn } = require('child_process'), os = require('os'), path = require('path'), parts = Array.from({ length: jobs }, () => []); ids.forEach((id, i) => parts[i % jobs].push(id)); let left = 0; const got = [];
      parts.forEach((p, i) => { if (!p.length) return; left++; const f = path.join(os.tmpdir(), `gravitas-foes-${process.pid}-${i}.json`), a = [__filename, 'foes', String(N), '--only', p.join(','), '--levels', levels.join(','), '--json', f].concat(grown ? ['--grown'] : [], wi >= 0 ? ['--world', args[wi + 1]] : []);
        spawn(process.execPath, a, { stdio: ['ignore', 'ignore', 'inherit'] }).on('exit', () => { got.push(...JSON.parse(require('fs').readFileSync(f, 'utf8')).rows); require('fs').unlinkSync(f); if (!--left) done(got.sort((x, y) => ids.indexOf(x.foe) - ids.indexOf(y.foe) || x.lvl - y.lvl)); }); }); return; }
    done(profiles(heroes, ids, N, levels, { grown, bot: opt('bot') || 'plain' })); return; }
  else { onMap(); for (const bot of ['plain', 'careless']) for (const h of heroes) { const runs = n || 60, moves = []; let days = 0, lords = 0; const dead = {}, where = {}, T = tallyNew(), by = {}; let fights = 0; for (let i = 0; i < runs; i++) { const o = playRun(i + 1, h, bot, 30000); moves.push(o.moves); days += o.days; lords += o.lords; fights += o.stats.fights; tallyAdd(T, o.feel); for (const [k, t] of Object.entries(o.feelBy)) tallyAdd(by[k] = by[k] || tallyNew(), t); if (o.over && o.last) { dead[o.last.foe] = (dead[o.last.foe] || 0) + 1; where[o.last.kind] = (where[o.last.kind] || 0) + 1; } }
      moves.sort((a, b) => a - b); const top = o => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => `${k} ${v}`).join(', ');
      console.log(`${pad(bot, 9)} ${pad(h, 10)} moves: median ${moves[runs >> 1]}, most ${moves[runs - 1]}, fewest ${moves[0]}; days a run ${(days / runs).toFixed(1)}; fights a run ${(fights / runs).toFixed(1)}; lords beaten a run ${(lords / runs).toFixed(2)}; killed by: ${top(dead)}; at: ${top(where)}`);
      console.log(`${pad('', 20)} enemy rounds: threat ${pct(T.threat / Math.max(1, T.rounds)).trim()}, set-up ${pct(T.setup / Math.max(1, T.rounds)).trim()}, dead ${pct(T.dead / Math.max(1, T.rounds)).trim()}; longest run of dead rounds ${T.run}; most dead rounds: ${Object.entries(by).filter(e => e[1].dead).sort((a, b) => b[1].dead / b[1].rounds - a[1].dead / a[1].rounds).slice(0, 5).map(([k, t]) => `${k} ${pct(t.dead / t.rounds).trim()}`).join(', ') || 'none'}`); } }
  console.log(`(${((Date.now() - t0) / 1000).toFixed(1)} s)`); }
Object.assign(module.exports, { ASKS3B });   // EXPANSION 3B (added line): whether the bot knows what the enemies of The Unburied ask
Object.assign(module.exports, { BONEBOT });   // EXPANSION 5c (added line)
Object.assign(module.exports, { WOLFBOT });   // WOLFSKIN (added line)
Object.assign(module.exports, { STBOT });   // EXPANSION 5b (added line)
Object.assign(module.exports, { WFBOT });   // WOLFSKIN B (added line)
