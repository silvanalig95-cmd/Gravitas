// Gravitas — expansion 5, part F: what the cards of design/cards/expansion-5f.js (70 cards of two schools) need of a fight that was not there yet.
//   fight.js      calls this once at its end and hands over its tables and the functions a rule may hang itself into ("EXPANSION 5F" there)
// The words of every effect: play/game/EFFECTS.md, "Expansion 5, part F". The tests: play/game/x5f.test.js.
// PLEDGES
//   ['pledge', 'heavy' | 'stance', 0, fx]   a promise to do something next round: play a Heavy card, end the round with a Stance effect. Not done when you end that round, it is broken, as any Pledge
//   ['keepPledges']             every Pledge you have made is kept at once, and is gone
//   pw.bothPay                  a Pledge that is broken costs its Health and is kept all the same
//   pw.notAsked                 what you play in wolf form breaks no Pledge, and does not count for one
//   ASK.pledged                 you have a Pledge to keep this round        ASK.keptNow   you kept one this round (asked when the round ends)
// A CARD IN PLAY
//   lasts.plays: { q, fx, most }   fx each time you play a card and the question then holds, so many times a round at most. Not for the card itself when it is laid down
//   ASK.justHeavy, ASK.justLitany  the card you have just played was a Heavy one, a Litany card
//   lasts.clause: [per, most]      so much Hex on the enemy counts as one Oath in your deck, so many Oaths at most
//   lasts.prince: true             Health your own cards cost you does not keep you from being Unmarked
// QUESTIONS AND COUNTERS
//   ASK.unstruck       no attack of the enemy has taken Health from you this round       ASK.unstruckLast   none did last round
//   ASK.fewLast        you played 2 cards or fewer last round       ASK.foeBledNow   the enemy has lost Health to Bleed this round
//   COUNT.knownShown   the Known cards the enemy shows     COUNT.litanyHand   the Litany cards in your hand     COUNT.foulOther   the other Foul cards you have played this round
//   ASK.stanceLast     a Stance effect happened last round       ASK.noLitany   you have played no Litany card this round       ASK.heavyOnOpen   you have just played a Heavy card, and the enemy is Open or Weakened
//   ['cheapAttacks', n]   the attack cards in your hand cost n less this round       ['litanyFrom', counter, most, per]   counts as so many Litany cards played (one for each `per` of the counter)
(function (root) { 'use strict';
function rules(f) { const { OPS, ASK, COUNT, RULES } = f, { def, has, xIn, test } = f;
  // ---- Pledges ----
  const now = S => (S.fight.pledges || []).filter(p => p.at === S.fight.round);
  const MUST = { heavy: S => S.fight.turn.heavy > 0 || ASK.heavyPlayed(S), stance: S => f.standing(S).length > 0, minCards: (S, p) => S.fight.turn.played >= p.n };
  const take = (S, p) => { const l = S.fight.pledges, i = l.indexOf(p); if (i >= 0) l.splice(i, 1); return i >= 0; };
  const keep = (S, p) => { const F = S.fight; F.kept = (F.kept || 0) + 1; F.keptAt = F.round; f.say(S, 'pledgekept', { id: p.id }); f.run(S, 'me', p, p.fx); for (const x of xIn(S).slice()) if ((def(x).lasts || {}).kept && !F.done) f.run(S, 'me', x, def(x).lasts.kept); if (!F.done) f.check(S); };
  OPS.keepPledges = S => { const F = S.fight, l = (F.pledges || []).slice(); if (!l.length) return f.say(S, 'nothing', {}); F.pledges = []; for (const p of l) if (!F.done) keep(S, p); };
  ASK.pledged = S => now(S).length > 0; ASK.anyPledge = S => (S.fight.pledges || []).length > 0; ASK.keptNow = S => S.fight.keptAt === S.fight.round;
  f.wrap('play', play0 => function (S, uid) { const F = S.fight; if (!F || F.done || F.ask) return play0(S, uid); const c = F.hand.find(k => k.uid === uid), T = F.turn; if (!c) return false;
    const mine = now(S), asleep = F.pw.notAsked && ASK.wolf(S), heavy = T.heavy, sung = T.litany, was = (F.ev || []).length; if (asleep) for (const p of mine) p.at = -1;   // the other one was not asked
    const ok = play0(S, uid); if (asleep) for (const p of mine) { p.at = F.round; if (ok && p.what === 'maxCards') p.n++; } if (!ok || F.done || F.turn !== T) return ok;
    if (F.pw.bothPay) for (const p of mine) if (!F.pledges.includes(p) && !F.done && (F.ev || []).some(e => e.t === 'pledgebroken' && e.id === p.id) && p.at === F.round) keep(S, p);
    T.just = { heavy: T.heavy > heavy, litany: T.litany > sung }; const said = (F.ev || []).length;
    for (const x of xIn(S).slice()) { const L = (def(x).lasts || {}).plays; if (!L || x.uid === uid || F.done) continue; const n = T.playsOf = T.playsOf || {}; if ((n[x.uid] || 0) >= (L.most || 99) || !test(S, L.q, 'me')) continue; n[x.uid] = (n[x.uid] || 0) + 1; f.say(S, 'power', { k: 'inplay' }); f.run(S, 'me', x, L.fx); }
    if (!F.done && (F.ev || []).length > said) { f.spoilCheck(S); f.check(S); } return true; });
  ASK.justHeavy = S => !!(S.fight.turn.just || {}).heavy; ASK.justLitany = S => !!(S.fight.turn.just || {}).litany;
  ASK.heavyOnOpen = S => ASK.justHeavy(S) && (ASK.foeIdle(S) || ASK.foeWeak(S));
  f.wrap('settle', settle0 => function (S) { const F = S.fight, T = F.turn, said = (F.ev || []).length;
    for (const p of now(S)) if (MUST[p.what] && !MUST[p.what](S, p)) { take(S, p); f.say(S, 'pledgebroken', { id: p.id }); f.lose(S, 'me', RULES.pledge, 'price'); F.paid = (F.paid || 0) + RULES.pledge; f.check(S); if (F.done) return; if (F.pw.bothPay) keep(S, p); if (F.done) return; }
    if ((F.ev || []).length > said) f.spoilCheck(S); settle0(S); F.was = Object.assign({}, F.was, { landed: F.foe.landed || 0, own: (F.paid || 0) - (F.paidThen || 0), stances: (F.stances || 0) - (F.stancesThen || 0) }); F.paidThen = F.paid || 0; F.stancesThen = F.stances || 0; });
  // ---- what was lost, and to whom ----
  f.wrap('lose', lose0 => function (S, a, n, why) { const x = lose0.apply(null, arguments); if (a === 'foe' && why === 'bleed' && x > 0 && S.fight.turn) S.fight.turn.foeBled = true; return x; });
  ASK.foeBledNow = S => !!S.fight.turn.foeBled; ASK.unstruck = S => !S.fight.foe.landed; ASK.unstruckLast = S => S.fight.round > 1 && !(S.fight.was.landed > 0); ASK.fewLast = S => S.fight.round > 1 && S.fight.was.played <= 2; ASK.stanceLast = S => S.fight.was.stances > 0; ASK.noLitany = S => !S.fight.turn.litany;
  { const none = ASK.tookNoneLast; ASK.tookNoneLast = S => none(S) || (xIn(S).some(c => (def(c).lasts || {}).prince) && !!S.fight.was.attacked && S.fight.was.lost > 0 && S.fight.was.lost <= (S.fight.was.own || 0)); }
  // ---- counters ----
  { const oaths = COUNT.oaths; COUNT.oaths = (S, a, c) => { let n = oaths(S, a, c); if (S.fight && !S.fight.done) for (const x of xIn(S)) { const L = (def(x).lasts || {}).clause; if (L) n += Math.min(L[1], Math.floor(S.fight.foe.hex / L[0])); } return n; }; }
  COUNT.knownShown = S => S.fight.foe.shown.filter(k => !k.gone && (S.fight.knew || []).includes(k.id)).length;
  COUNT.litanyHand = S => S.fight.hand.filter(k => has(def(k), 'litany')).length;
  COUNT.foulOther = (S, a, c) => f.played(S).filter(k => has(def(k), 'foul') && !(c && k.uid === c.uid)).length;
  OPS.litanyFrom = (S, a, c, k, most, per) => { const n = Math.min(most, Math.floor(COUNT[k](S, a, c) / (per || 1))); if (n > 0) OPS.litany(S, a, c, n); };
  OPS.cheapAttacks = (S, a, c, n) => { for (const k of S.fight.hand) if (def(k).type === 'attack' && def(k).cost != null) OPS.lessNow(S, a, c, k.uid, n); f.say(S, 'power', { k: 'warm' }); };
}
if (typeof module !== 'undefined' && module.exports) module.exports = { rules }; else root.X5f = { rules };
})(typeof self !== 'undefined' ? self : this);
