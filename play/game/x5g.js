// Gravitas — expansion 5, part G: the rules of the cards of two schools in design/cards/expansion-5g.js. What each word means: play/game/EFFECTS.md, "Expansion 5, part G".
// fight.js loads this file and calls rules(h) once, in its block EXPANSION 5G; h holds the parts of the fight that are not in its api. rules() adds effects, questions and counters to the tables, and gives back what fight.js asks
// when Health is lost, when a card was played, when the Stance of a round happens, and when a round has been settled.
(function (root) {
'use strict';
function rules(h) {
  const { OPS, ASK, COUNT, def, num, run, test, say, check, xIn, lineOf } = h, R = {};
  const mine = S => S.fight.hand.filter(k => def(k).type !== 'burden');

  // ---- counters and questions ----
  // knownShown: the cards the enemy shows this round that are Known · leftThen: the other cards in your hand; for a Wind-up, the cards that were in it when you ended the round
  Object.assign(COUNT, { knownShown: S => S.fight.foe.shown.filter(k => !k.gone && (S.fight.knew || []).includes(k.id)).length,
    leftThen: (S, a, c) => c && c.round != null && c.round < S.fight.round ? S.fight.left || 0 : S.fight.hand.filter(k => !c || k.uid !== c.uid).length,
    handOthers: (S, a, c) => mine(S).filter(k => !c || k.uid !== c.uid).length });
  // bledLast: the Health the enemy lost to Bleed last round · litanyNow: the Litany cards of this round. Expansion 5E has the same two: whoever comes first
  const counts = !COUNT.bledLast; if (counts) COUNT.bledLast = S => S.fight.bledLast || 0;
  if (!COUNT.litanyNow) COUNT.litanyNow = S => S.fight.turn.litany || 0;
  // strikesNext: among the cards the enemy will play next round, as you see them now, is an attack · endedCurse: the last card you played in the round before was a Curse card
  Object.assign(ASK, { strikesNext: S => (((S.fight.ahead || [])[0]) || []).some(id => h.strikes(S, { uid: 0, id })), endedCurse: S => S.fight.endedOn === 'curse' });

  // ---- effects ----
  // dusk q, fx: when the round ends, after the enemy's cards, if the question then holds (as in expansion 5E)
  const dusk = !OPS.dusk; if (dusk) OPS.dusk = (S, a, c, q, fx) => { const T = S.fight.turn; (T.dusk = T.dusk || []).push({ q, fx, c: { uid: c.uid, id: c.id, up: c.up } }); };
  const winBack0 = OPS.winBack; OPS.winBack = (S, a, c, n) => winBack0(S, a, c, num(S, n, a, c));   // a number that grows, too
  Object.assign(OPS, {
    riteNow(S) { const r = S.fight.rite; if (!r) return; say(S, 'ritedeed', { id: r.id, uid: r.uid }); run(S, 'me', r, def(r).each); },   // your Rite does at once what it does each round
    holdType(S, a, c, type) { for (const k of S.fight.hand) if (def(k).type === type && !k.hold && !h.has(def(k), 'held')) { k.hold = true; k.hold1 = true; } },   // the cards of a type in your hand count as Held this round
    lastOnceMore(S, a, c, type) { const l = lineOf(S).cards, k = l[l.length - 1]; if (k && def(k).type === type) { say(S, 'called', { id: k.id }); run(S, 'me', k, def(k).fx); } },   // the last card you played this round takes effect again, if it is of the type
    // the Ally that fell stands again: out of whatever pile its card lies in. Not while another Ally stands
    standAgain(S, a, c, n) { const F = S.fight; if (F.ally) return; for (const l of [F.discard, F.draw, F.hand]) { const i = l.findIndex(k => k.uid === c.uid); if (i >= 0) { const k = l.splice(i, 1)[0]; OPS.ally(S, a, k, n); delete k.afield; return; } } } });

  // ---- what fight.js asks ----
  // somebody lost n Health
  R.lost = (S, who, n, why) => { const F = S.fight; if (!F || !F.turn || F.done || n <= 0) return; const T = F.turn;
    if (who === 'me') {
      for (const k of F.hand) if (def(k).aches) k.gathered = (k.gathered || 0) + n;   // `aches`: a card in your hand counts the Health you lose while you hold it (`gathered`)
      if (F.pw.alight) { const x = Math.min(n, F.pw.alight - (T.alight || 0)); if (x > 0) { T.alight = (T.alight || 0) + x; OPS.fearFlat(S, 'me', { uid: 0, id: 'strike' }, x); } } }
    else if (why === 'bleed') { if (counts) T.bled = (T.bled || 0) + n; if (F.pw.goesBad && F.foe.body > 0) OPS.hexFlat(S, 'me', { uid: 0, id: 'strike' }, F.pw.goesBad); } };
  // a card c was played; heavy: it was a Heavy card
  const stance = (S, c) => { const F = S.fight; say(S, 'stance', { uid: c.uid, id: c.id }); run(S, 'me', c, def(c).stance); F.stances = (F.stances || 0) + 1; if (F.pw.habit && !F.done) { OPS.guard(S, 'me', c, F.pw.habit); F.nx.draw += F.pw.habitDraw || 0; } };
  const stood = (S, n) => { const F = S.fight; for (let i = 0; i < n; i++) for (const x of xIn(S).slice()) if ((def(x).lasts || {}).stance && !F.done) run(S, 'me', x, def(x).lasts.stance); };   // lasts.stance: fx each time a Stance effect happens
  R.played = (S, c, heavy) => { const F = S.fight; if (F.done) return; if (def(c).aches) delete c.gathered;
    if (heavy) { for (const x of xIn(S).slice()) if ((def(x).lasts || {}).heavy && !F.done) run(S, 'me', x, def(x).lasts.heavy); if (F.rite && def(F.rite).heavy && !F.done) run(S, 'me', F.rite, def(F.rite).heavy); }   // `heavy`, on a Lasting card or a Rite: fx each time you play a Heavy card
    if (F.pw.tenYears && def(c).stance && !F.done) { const was = F.stances || 0; stance(S, c); F.turn.stoodNow = (F.turn.stoodNow || 0) + 1; stood(S, (F.stances || 0) - was); if (!F.done) OPS.pay(S, 'me', c, 1); if (!F.done) check(S); } };
  // you end the round, and the Stance effects happen; stand0 is what fight.js does
  R.stand = (S, stand0) => { const F = S.fight, was = F.stances || 0, l = h.standing(S); stand0(S); if (F.done) return;
    if (F.rite && def(F.rite).twoStances) for (const c of l) if (!F.done) { stance(S, c); F.stood.n++; }   // a Rite with `twoStances`: once more
    stood(S, (F.stances || 0) - was); if (F.turn.stoodNow && F.stood) F.stood.n += F.turn.stoodNow; };
  R.settled = (S, T) => { const F = S.fight; if (dusk) for (const x of T.dusk || []) if (!F.done && test(S, x.q, 'me')) run(S, 'me', x.c, x.fx); };
  R.next = (S, T) => { if (counts) S.fight.bledLast = T ? T.bled || 0 : 0; };
  return R;
}
const api = { rules };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.X5g = api;
})(typeof self !== 'undefined' ? self : this);
