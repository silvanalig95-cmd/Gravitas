// Gravitas — the rules of the second expansion (design/cards/next/EXPANSION-2.md, cards-exp2.js), as one block over play/game/fight.js. A trial: nothing here is wired in.
//   const { world, ADD, KEYWORDS } = require('./engine-exp2.js');
//   const W = world();        the game's modules loaded once more, with the block in fight.js, with a cache of their own: { X (fight), R (run), Sim, Gauntlet(), D (data) }
//   const P = world(false);   the same without the block, to compare with
// The block is put in front of the line "const api = {" of fight.js, as engine-next.js and engine-nature.js do it. It adds effects, questions and counts, and it wraps functions; no line of fight.js is changed.
// To build it into the game: paste ADD at that place, and add the fields of FIELDS to ENGINE in design/cards/cards.js.
//
// What a card may carry (beside the fields the game knows):
//   returns n                 Return [n]: after n more cards played this round, the card goes from the discard pile back into the hand, once each round
//   spoil n                   on a card of yours whose effect is ['windup', fx, { spoiled }]: Health lost in the round that cancels what is prepared
//   trap { on, fx, back }     a Trap. on: 'attack', { hits: n } (an attack that deals n or more), 'notAttack', 'second' (the second card of a round). back: after springing it goes into the hand
//   onRite fx, firm           an Ally that acts when a Rite of yours is released or broken; a Rite that cannot be broken
//   schools [a, b]            a card of two schools (school names the first of them, for everything that knows only one)
//   token                     a card that is never offered and only comes from other cards (the Recruit)
//   hush n                    while it is in your deck: cards cost 1 Effort less, and n cards a round are the most
//   bristle n                 on an enemy's card: while it is shown, the enemy gains n Guard each time you play an attack card
'use strict';
const fs = require('fs'), path = require('path'), Module = require('module');
const GAME = path.join(__dirname, '../../../play/game'), FIGHT = path.join(GAME, 'fight.js');
const FIELDS = ['returns', 'spoil', 'trap', 'onRite', 'firm', 'schools', 'token', 'hush', 'bristle'];

const ADD = String.raw`
// ==== EXPANSION 2 (design/cards/next/EXPANSION-2.md) ====
Object.assign(RULES, { blessed: 3, pledge: 3 });   // what each Blessed adds, and the Health a broken Pledge costs
const x2Last = S => { const l = lineOf(S).cards; return l[l.length - 1] || null; };
const x2Hits = fx => (fx || []).some(e => e[0] === 'hit' || (FORKS.has(e[0]) && (x2Hits(e[2]) || x2Hits(e[3]))));
const x2Kind = c => { const t = def(c).type; return t === 'attack' ? 'attack' : t === 'guard' ? 'guard' : 'other'; };
const x2Choices = (S, f) => S.fight.hand.filter(k => def(k).type !== 'burden' && (!f || f(k)));
const x2Flat = (S, c, n) => { S.fight.me.guard += n; guardCame(S, 'me', def(c).name, n); say(S, 'guard', { who: 'me', n }); };
function x2Best(S) { return Math.max(0, ...S.fight.foe.shown.filter(c => !c.gone && strikes(S, c)).map(c => foeHit(S, c))); }
// the Health you lost in this round and the last that you have not won back yet
const x2Owed = S => { const F = S.fight, T = F.turn; return Math.max(0, F.was.lost - (F.wonLast || 0)) + Math.max(0, T.lost - (T.won || 0)); };
Object.assign(ASK, { myWind: S => (S.fight.prep || []).length > 0, noEffort: S => S.fight.turn.effort <= 0, lastStance: S => { const c = x2Last(S); return !!c && !!def(c).stance; }, trapSet: S => xIn(S).some(c => def(c).trap),
  endedAttack: S => S.fight.endedOn === 'attack', endedGuard: S => S.fight.endedOn === 'guard', keptLast: S => S.fight.keptAt === S.fight.round - 1 && S.fight.round > 1, riteOrAlly: S => !!(S.fight.rite || S.fight.ally),
  returned: S => !!(NOW && (S.fight.turn.back || {})[NOW.uid]), oneAttackCard: S => ((S.fight.turn.kinds || {}).attack || 0) === 1, someLost: S => S.fight.turn.lost > 0, foeBusy: S => S.fight.foe.shown.some(c => def(c).wind && !c.gone) || S.fight.foe.shown.filter(c => !c.gone).length >= 3, oneOfEach: S => { const k = S.fight.turn.kinds || {}; return !!(k.attack && k.guard && Object.keys(k).some(t => t !== 'attack' && t !== 'guard')); }, otherCard: S => x2Choices(S, k => !NOW || k.uid !== NOW.uid).length > 0, youRite: S => !!S.fight.rite });
Object.assign(COUNT, { backs: (S, a, c) => (c && c.backs) || 0, times: (S, a, c) => (c && c.times) || 0, spentGuard: S => { const T = S.fight.turn; return T.spentGuard != null ? T.spentGuard : S.fight.me.guard; }, paidCoin: S => { const T = S.fight.turn; return T.paidCoin != null ? T.paidCoin : S.me.coin; },
  companionsAll: S => S.fight.companionsAll || 0, pledges: S => S.fight.kept || 0, theirBest: S => x2Best(S), riteGone: S => { const f = S.fight.field || {}; return (f.ripe || 0) + (f.early || 0) + (f.broken || 0); }, companionsNow: S => (S.fight.turn.kinds || {}).companion || 0, theirAttacks: S => S.fight.foe.shown.filter(c => !c.gone && strikes(S, c)).length, theirOthers: S => Math.max(0, S.fight.foe.shown.filter(c => !c.gone).length - 1), inHandNow: S => S.fight.hand.filter(k => def(k).type !== 'burden').length, trapsIn: S => xIn(S).filter(c => def(c).trap).length, blest: (S, a, c) => (c && c.blest) || 0, foeLostLast: S => S.fight.foe.lostLast || 0,
  foeTimes: (S, a, c) => (S.fight.foe.times || {})[(c || {}).id] || 0 });

Object.assign(OPS, {
  // ---- your own Wind-up ----
  windup(S, a, c, fx, o) { const F = S.fight; (F.prep = F.prep || []).push(Object.assign({ uid: c.uid, id: c.id, up: c.up, fx, spoil: def(c).spoil, round: F.round }, o || {})); say(S, 'prepared', { id: c.id }); },
  fallNow(S) { const F = S.fight, l = F.prep || []; F.prep = []; for (const p of l) { if (F.done) return; run(S, 'me', p, p.fx); if (p.again) F.prep.push(Object.assign({}, p, { round: F.round })); } },
  // ---- Forbidden ---- kind: attack, guard, other, all. rounds: 1 this round, 2 this and the next, 99 the fight. from: 1 begins next round
  forbid(S, a, c, kind, n, rounds, from) { const F = S.fight, at = F.round + (from || 0); (F.ban = F.ban || []).push({ kind, n, at, to: at + rounds - 1 }); say(S, 'forbid', { kind, n }); },
  forbidOne(S, a, c, n, rounds, from) { ask(S, c, 'Choose what is Forbidden', [['attack', 'Attack cards'], ['guard', 'Guard cards'], ['other', 'All other cards']].map(([k, label], i) => ({ uid: i + 1, label, fx: [['forbid', k, n, rounds, from]] }))); },
  // ---- Blessed ---- what: 'choose', 'this', 'hand', 'handGuard', 'left'
  bless(S, a, c, what, n) { n = n || 1; const F = S.fight, H = x2Choices(S), do1 = k => { k.blest = (k.blest || 0) + n; say(S, 'blessed', { uid: k.uid, n: k.blest }); };
    if (what === 'this') return do1(c); if (what === 'left') { if (H[0]) do1(H[0]); return; } if (what === 'hand') return H.forEach(do1); if (what === 'handGuard') return H.filter(k => def(k).type === 'guard').forEach(do1);
    ask(S, c, 'Choose a card to bless', H.map(k => ({ uid: k.uid, hand: true, fx: [['blessIt', k.uid, n]] })), 'Bless'); },
  blessIt(S, a, c, uid, n) { const k = S.fight.hand.find(k => k.uid === uid); if (k) { k.blest = (k.blest || 0) + n; say(S, 'blessed', { uid, n: k.blest }); } },
  // ---- Pledge ---- what: noAttack, noGuard, maxCards (n)
  pledge(S, a, c, what, n, fx) { const F = S.fight; (F.pledges = F.pledges || []).push({ uid: c.uid, id: c.id, up: c.up, what, n, at: F.round + 1, fx }); say(S, 'pledge', { id: c.id }); },
  // ---- Health won back, Guard and Fear spent, coin spent ----
  winBack(S, a, c, n) { const F = S.fight, T = F.turn, m = S.me; let x = Math.min(n, x2Owed(S), m.max - m.body); if (x <= 0) return; m.body += x; say(S, 'heal', { who: 'me', n: x }); const l = Math.min(x, Math.max(0, F.was.lost - (F.wonLast || 0))); F.wonLast = (F.wonLast || 0) + l; T.won = (T.won || 0) + x - l; },
  dropGuard(S, a, c, n) { const F = S.fight, G = F.me, x = n === 'all' ? G.guard : n === 'half' ? Math.ceil(G.guard / 2) : Math.min(G.guard, n); G.guard -= x; F.turn.spentGuard = x; if (x) say(S, 'broken', { who: 'me', n: x }); },
  purse(S, a, c, most, back) { const x = Math.min(most, S.me.coin); S.me.coin -= x; const T = S.fight.turn; T.paidCoin = x; if (back) T.refund = x; if (x) say(S, 'coin', { n: -x }); },
  lastly(S, a, c, q, fx) { const T = S.fight.turn; (T.lastly = T.lastly || []).push({ q, fx, c: { uid: c.uid, id: c.id, up: c.up } }); },   // when you end the round, if the question then holds
  price(S, a, c, blood, coin, fx) { const o = [{ uid: 1, label: 'Blood ' + blood, fx: [['pay', blood]].concat(fx) }]; if (S.me.coin >= coin) o.push({ uid: 2, label: 'Pay ' + coin + ' coin', fx: [['payCoin', coin]].concat(fx) }); ask(S, c, 'Choose one', o); },
  credit(S, a, c, min, fx) { const T = S.fight.turn; (T.credit = T.credit || []).push({ min, fx, c: { uid: c.uid, id: c.id, up: c.up } }); },
  // ---- the cards of the enemy ----
  outOfTurn(S) { const F = S.fight, f = F.foe; if (f.natures.includes('mindless')) return say(S, 'immune', { what: 'stall' }); const late = f.shown.filter(k => !k.gone && !k.acted && !stays(k.id)); for (const k of late) if (def(k).wind) unprepare(f, def(k).wind); const ids = late.map(k => k.id); f.keep = false; reveal(S); setNext(f, prepared(f).concat(ids)); say(S, 'delayed', { id: ids[0] }); },
  sameAgain(S) { const f = S.fight.foe; if (f.natures.includes('mindless')) return say(S, 'immune', { what: 'stall' }); f.sameNext = f.shown.filter(k => !k.gone && !stays(k.id)).map(k => k.id); },
  unlearn(S, a, c) { const f = S.fight.foe, seen = {}; ask(S, c, 'Choose a card of the enemy', f.shown.filter(k => !k.gone && !k.acted && !def(k).ally && !seen[k.id] && (seen[k.id] = 1)).map(k => ({ uid: k.uid, id: k.id, fx: [['unlearnIt', k.id]] }))); },
  unlearnIt(S, a, c, id) { const f = S.fight.foe; (f.unlearned = f.unlearned || []).push(id); for (const k of f.shown) if (k.id === id && !k.gone) { k.gone = true; if (def(k).wind) unprepare(f, def(k).wind); if (def(k).counter) f.counter = Math.max(0, f.counter - def(k).counter); say(S, 'delayed', { id, never: true }); } },
  // the last card shown is not played; an attack among them you make instead
  steal(S, a, c, most) { const f = S.fight.foe, l = f.shown.filter(k => !k.gone && !stays(k.id)), k = f.natures.includes('mindless') || f.shown.filter(k => !k.gone).length < 2 ? null : l[l.length - 1], n = k && strikes(S, k) ? Math.min(most, foeHit(S, k)) : 0; OPS.drop(S); if (n && k.gone) run(S, 'me', c, [['hit', n]]); },
  bareNext(S) { S.fight.foe.bareNext = true; },
  cancelIt(S) { const k = S.fight.springs; if (k) { k.gone = true; if (def(k).wind) unprepare(S.fight.foe, def(k).wind); say(S, 'delayed', { id: k.id, never: true }); } },   // inside a Trap: the card that sprang it does nothing
  slayBroken(S) { const F = S.fight, f = F.foe; if (!F.done && fallen(f) === 'broke') { f.body = 0; finish(S, 'slain'); } },
  // ---- cards of yours ----
  turnOver(S, a, c) { const F = S.fight, back = F.discard.filter(k => k.playedIn !== F.round && k.uid !== c.uid), G = def(c).lasts.turnPile; if (!back.length) return say(S, 'nothing', {}); F.discard = F.discard.filter(k => !back.includes(k)); F.draw = shuffle(S, F.draw.concat(back)); say(S, 'shuffle', {}); F.turn.effort += G[0]; draw(S, G[1]); },
  either(S, a, c, opts) { ask(S, c, 'Choose one', opts.map((o, i) => ({ uid: i + 1, label: o[0], fx: o[1] }))); },
  conjure(S, a, c, id, n) { const F = S.fight; for (let i = 0; i < (n || 1); i++) take(S, { uid: F.uid++, id }); },   // cards that join the fight, into the hand
  muster(S, a, c, n, up) { const F = S.fight; for (let i = 0; i < n; i++) take(S, { uid: F.uid++, id: 'recruit', up: !!up }); },
  hone(S, a, c, all) { const l = x2Choices(S, k => !k.up && CARDS[k.id].up); if (all) return l.forEach(k => { k.up = true; }); ask(S, c, 'Choose a card to upgrade', l.map(k => ({ uid: k.uid, hand: true, fx: [['honeIt', k.uid]] })), 'Upgrade'); },
  honeIt(S, a, c, uid) { const k = S.fight.hand.find(k => k.uid === uid); if (k) k.up = true; },
  twin(S, a, c, n) { ask(S, c, 'Choose a card to copy', x2Choices(S).map(k => ({ uid: k.uid, hand: true, fx: [['twinIt', k.uid, n || 1]] })), 'Copy'); },
  twinIt(S, a, c, uid, n) { const F = S.fight, k = F.hand.find(k => k.uid === uid); for (let i = 0; k && i < n; i++) take(S, { uid: F.uid++, id: k.id, up: k.up, blest: k.blest, less: (k.less || 0) + 1 }); },
  sift(S, a, c, n) { const F = S.fight; if (!F.draw.length) return draw(S, 1); const l = F.draw.slice(-n); ask(S, c, 'Choose a card to take into your hand', l.map(k => ({ uid: k.uid, id: k.id, up: k.up, fx: [['takeOut', k.uid], ['mill', l.filter(o => o !== k).map(o => o.uid)]] }))); },
  mill(S, a, c, uids) { const F = S.fight; for (const u of uids) { const i = F.draw.findIndex(k => k.uid === u); if (i >= 0) F.discard.push(F.draw.splice(i, 1)[0]); } },
  callTop(S, a, c, keep) { ask(S, c, 'Say what lies on top of your draw pile', [['attack', 'An attack card'], ['guard', 'A Guard card'], ['other', 'Another card']].map(([k, label], i) => ({ uid: i + 1, label, fx: [['turnTop', k, keep]] }))); },
  turnTop(S, a, c, kind, keep) { const F = S.fight, n = F.hand.length; draw(S, 1); const k = F.hand[n]; if (!k) return; const won = x2Kind(k) === kind; say(S, 'chance', { won }); if (won) return OPS.effort(S, a, c, 1); if (!keep) { F.hand.splice(n, 1); F.discard.push(k); say(S, 'discarded', { id: k.id }); } },
  putBy(S, a, c) { ask(S, c, 'Choose a card to put by', x2Choices(S, k => def(k).cost != null).map(k => ({ uid: k.uid, hand: true, fx: [['putItBy', k.uid]] })), 'Put by'); },
  putItBy(S, a, c, uid) { const k = S.fight.hand.find(k => k.uid === uid); if (!k) return; k.less = (k.less || 0) + 1; if (!k.hold && !has(def(k), 'held')) { k.hold = true; k.hold1 = true; } },
  setAside(S, a, c, fx) { ask(S, c, 'Choose a card to set aside', S.fight.hand.map(k => ({ uid: k.uid, hand: true, fx: [['putAway', k.uid]].concat(fx || []) })), 'Set aside'); },
  throwAll(S, a, c, shed) { const F = S.fight, l = F.hand; F.hand = []; F.turn.thrown = l.length; for (const k of l) (shed && def(k).type === 'burden' ? F.spent : F.discard).push(k); say(S, 'discarded', { id: 'hand' }); },
  fare(S, a, c, free, fx) { const F = S.fight, l = x2Choices(S), top = Math.max(-1, ...l.map(k => def(k).tier || 0)); ask(S, c, 'Choose the card that is taken', l.filter(k => free || (def(k).tier || 0) === top).map(k => ({ uid: k.uid, hand: true, fx: [['fareIt', k.uid]].concat(fx || []) })), 'Give up'); },
  fareIt(S, a, c, uid) { const F = S.fight, i = F.hand.findIndex(k => k.uid === uid); if (i < 0) return; const k = F.hand.splice(i, 1)[0], j = S.me.deck.findIndex(d => d.id === k.id && !d.up === !k.up); if (j >= 0) S.me.deck.splice(j, 1); say(S, 'mended', { id: k.id }); },
  shut(S, a, c, n) { const T = S.fight.turn; T.shutAt = Math.min(T.shutAt == null ? 99 : T.shutAt, T.played + 1 + n); },   // n more cards this round, and no more
  echo(S) { const T = S.fight.turn; T.echo = (T.echo || 0) + 1; },
  later(S, a, c, r, fx) { const F = S.fight; (F.later = F.later || []).push({ at: F.round + r, fx, c: { uid: c.uid, id: c.id, up: c.up } }); say(S, 'power', { k: 'later' }); },
  stanceNow(S) { const F = S.fight, l = x2Last(S); if (!l || !def(l).stance) return say(S, 'nothing', {}); say(S, 'stance', { uid: l.uid, id: l.id }); run(S, 'me', l, def(l).stance); F.stances = (F.stances || 0) + 1; },
  firstFree(S) { S.fight.freeNext = true; }, backNext(S, a, c) { const F = S.fight; (F.comes = F.comes || []).push(c.uid); },
  giveUp(S, a, c, fx) { const F = S.fight, o = []; if (F.rite) o.push({ uid: 1, label: 'Your Rite is broken', fx: [['riteBreaks']].concat(fx) }); if (F.ally) o.push({ uid: 2, label: 'Your Ally falls', fx: [['allyFalls']].concat(fx) }); ask(S, c, 'Choose what you give up', o); },
  riteBreaks(S) { endRite(S, 'broken'); }, allyFalls(S) { fall(S, 'me'); }, deedNow(S, a, c, n) { const F = S.fight; for (let i = 0; i < (n || 1) && F.ally && !F.done; i++) run(S, 'me', F.ally, def(F.ally).deed); },
  // ---- effects of the enemy's cards ----
  shakeOff(S) { const f = S.fight.foe; f.hex = half(f.hex); f.bleed = half(f.bleed); say(S, 'hex', { who: 'foe', n: f.hex }); }, strip(S) { const c = xIn(S)[0]; if (c) xLeave(S, c); else say(S, 'nothing', {}); }, setBack(S, a, c, n) { const R = S.fight.rite; if (R) { R.n = Math.max(0, R.n - n); say(S, 'ripen', { id: R.id, n: R.n }); } },
  banYou(S, a, c, n) { S.fight.banYou = (S.fight.banYou || 0) + n; }, taxNext(S, a, c, n) { S.fight.taxNext = (S.fight.taxNext || 0) + n; }, blankNext(S) { S.fight.blankNext = true; }, grab(S) { const F = S.fight, i = F.hand.findIndex(k => def(k).type !== 'burden'); if (i >= 0) { const k = F.hand.splice(i, 1)[0]; F.spent.push(k); say(S, 'gone', { id: k.id }); } } });
COUNT.thrown = (S, a, c) => { const T = S.fight.turn; return T.thrown != null ? T.thrown : S.fight.hand.filter(k => !c || k.uid !== c.uid).length; };

// ---- what an attack of either side deals, in a round of Close Quarters, and a first attack that meets nobody ----
{ const hit0 = OPS.hit; OPS.hit = function (S, a, c, n, o) { const F = S.fight, T = F.turn; if (T.capHit == null && !(a === 'me' && T.blank) && !(a === 'foe' && T.reflectAll)) return hit0(S, a, c, n, o); const times = o && o.times ? num(S, o.times, a, c) : 1, o1 = Object.assign({}, o, { times: null });
    for (let i = 0; i < times && !F.done; i++) { let x = num(S, n, a, c); if (a === 'foe' && T.reflectAll) T.reflect = true; if (a === 'me' && T.blank) { T.blank = false; x = -99; } else if (T.capHit != null) x = Math.min(x, T.capHit - atkBonus(S, a, c) - (a === 'me' ? T.once : 0)); hit0(S, a, c, x, o1); } }; }
{ const foeHit0 = foeHit; foeHit = function (S, c) { const x = foeHit0(S, c), T = S.fight.turn; return T && T.capHit != null ? Math.min(x, T.capHit) : x; }; }
{ const lose0 = lose; lose = function (S, a, n, why) { const F = S.fight; if (a === 'me' && why === 'blow' && n > 0 && F.turn.lend) { F.debt = (F.debt || 0) + n; F.debtAt = F.round + 1; say(S, 'lent', { n }); return 0; } const x = lose0(S, a, n, why); if (a === 'foe' && why === 'blow' && n >= 8 && F.pw.barber && !F.done) OPS.winBack(S, 'me', null, F.pw.barber); return x; }; }   // The Barber of Cross Mead
{ const fear0 = OPS.fear; OPS.fear = function (S, a, c, n) { fear0(S, a, c, n); const F = S.fight; if (F.pw.rope && !F.done) { lose(S, 'foe', num(S, n, a, c) + mods(S.me).f, 'price'); check(S); } }; }   // The Fourth Rope
{ const pay0 = OPS.pay; OPS.pay = function (S, a, c, n) { const F = S.fight, was = F.paid || 0; pay0(S, a, c, n); if (a === 'me' && F.pw.tears && (F.paid || 0) > was && !F.done) { OPS.litany(S, a, c, 1); x2Flat(S, c, 4 + mods(S.me).g); } }; }   // The Tears of Saint Ysmere
{ const idle0 = ASK.foeIdle; ASK.foeIdle = S => !!S.fight.turn.open || (S.fight.turn.openAt != null && S.fight.turn.attacks >= S.fight.turn.openAt) || idle0(S); }
{ const worth0 = worth; worth = function (S, who, c, K, k, n, g) { const w = worth0(S, who, c, K, k, n, g), T = S && S.fight && S.fight.turn; if (who === 'me' && c && c.blest && ((k === 'a' && K.type === 'attack') || (k === 'g' && K.type === 'guard'))) { const x = RULES.blessed * c.blest; w.parts.push({ from: 'blessed', n: x }); w.value += x; } if (k === 'a' && T && T.capHit != null && w.value > T.capHit) { w.parts.push({ from: 'cap', n: T.capHit - w.value }); w.value = T.capHit; } return w; }; }
{ const grows0 = grows; grows = function (K) { const m = grows0(K), add = fx => { const g = grows0({ fx }); for (const k in g) if (!m[k]) m[k] = g[k]; }; (K.fx || []).forEach(e => { if (e[0] === 'windup') add(e[1]); if (e[0] === 'pledge') add(e[3]); }); if (K.trap) add(K.trap.fx); (K.fx || []).forEach(e => { if (e[0] === 'lastly' || e[0] === 'later') add(e[2]); }); return m; }; }

// ---- what a card costs, and whether it can be played ----
const x2Hush = S => { const k = S.me.deck.find(k => def(k).hush); return k ? def(k).hush : 0; };
const x2Quarter = S => xIn(S).find(c => (def(c).lasts || {}).every);
{ const end0 = endRound; endRound = function (S) { const F = S.fight; if (F && !F.done && !F.ask && F.pw.cold) for (const c of F.hand.filter(c => def(c).type !== 'burden').slice(0, F.pw.cold)) { F.nx.draw += 1; c.cold = 1; if (!c.hold && !has(def(c), 'held')) { c.hold = true; c.hold1 = true; } } return end0(S); }; }   // Ice on the Arn
{ const cost0 = cost; cost = function (S, c) { let x = cost0(S, c); if (x == null) return x; const F = S.fight, T = F.turn, K = def(c); if (K.costAll) return x; if (c.less) x -= c.less; if (c.cold) x -= 1; if (x2Hush(S)) x -= 1;
    if (T.back && T.back[c.uid]) x -= 1; if (T.firstFree && !T.played) x = 0; const q = x2Quarter(S); if (q && (q.count || 0) >= def(q).lasts.every) x = 0; if (F.pw.unmarkedOath && has(K, 'oath') && (T.oaths || 0) < F.pw.unmarkedOath && ASK.tookNoneLast(S)) x = 0; return Math.max(0, x); }; }
{ const refusal0 = refusal; refusal = function (S, c) { const F = S.fight; if (F && !F.done && !F.ask && F.turn && def(c).cost != null) { const T = F.turn, h = x2Hush(S); if (T.shutAt != null && T.played >= T.shutAt) return 'You cannot play another card this round.'; if (h && T.played >= h) return 'No more than ' + h + ' cards a round while this card is in your deck.'; } return refusal0(S, c); }; }

// ---- playing a card ----
{ const play0 = play; play = function (S, uid) { const F = S.fight; if (!F || F.done || F.ask) return false; const c = F.hand.find(k => k.uid === uid); if (!c || refusal(S, c)) return false; const K = def(c), T = F.turn, x = cost(S, c), b = RULES.blessed * (c.blest || 0), swings = K.type === 'attack' && x2Hits(K.fx), was = T.attacks;
    delete T.spentGuard; delete T.paidCoin; delete T.thrown; delete T.refund; const echo = T.echo > 0 && (K.type === 'attack' || K.type === 'guard') && x <= 1; if (b && swings) T.once += b; const quarter = x2Quarter(S);
    if (!play0(S, uid)) return false; delete c.less; delete c.cold; c.times = (c.times || 0) + 1; delete T.refund;
    if (b && swings && T.attacks === was) T.once = Math.max(0, T.once - b); if (b && !swings && !F.done) x2Flat(S, c, b);
    if (echo && !F.done) { T.echo--; if (!F.ask) { const m = NOW; NOW = c; run(S, 'me', c, K.fx); NOW = m; spoilCheck(S); untilCheck(S); check(S); } }
    delete T.spentGuard; delete T.paidCoin; delete T.thrown; if (F.done) return true;
    if (quarter && xIn(S).includes(quarter)) quarter.count = (quarter.count || 0) >= def(quarter).lasts.every ? 0 : (quarter.count || 0) + 1;
    if (K.type === 'companion') F.companionsAll = (F.companionsAll || 0) + 1; if (has(K, 'oath')) T.oaths = (T.oaths || 0) + 1;
    // a Pledge for this round, broken by this card
    for (const p of (F.pledges || []).slice()) if (p.at === F.round && ((p.what === 'noAttack' && K.type === 'attack') || (p.what === 'noGuard' && K.type === 'guard') || (p.what === 'maxCards' && T.played > p.n))) { F.pledges.splice(F.pledges.indexOf(p), 1); say(S, 'pledgebroken', { id: p.id }); lose(S, 'me', RULES.pledge, 'price'); F.paid = (F.paid || 0) + RULES.pledge; check(S); if (F.done) return true; }
    if (T.banned && K.type === 'attack') { lose(S, 'me', T.banned, 'price'); check(S); if (F.done) return true; }   // what the enemy has Forbidden you
    // the enemy's guard that rises with your attacks
    if (K.type === 'attack' && !F.foe.stalled) for (const k of F.foe.shown) if (!k.gone && def(k).bristle) { F.foe.guard += def(k).bristle; guardCame(S, 'foe', def(k).name, def(k).bristle); say(S, 'guard', { who: 'foe', n: def(k).bristle }); }
    if (F.pw.boat && K.type === 'attack' && !T.boat) T.boat = c.uid;
    // Return: the cards played this round that have seen enough others go by
    const L = lineOf(S).cards, back = T.back = T.back || {}, seen = {}; for (let i = L.length - 1; i >= 0; i--) { const e = L[i]; if (seen[e.uid]) continue; seen[e.uid] = 1; const need = Math.min(def(e).returns || 99, T.boat === e.uid ? F.pw.boat : 99); if (back[e.uid] || L.length - 1 - i < need) continue;
      const j = F.discard.findIndex(k => k.uid === e.uid); if (j < 0) continue; const k = F.discard.splice(j, 1)[0]; back[e.uid] = true; k.backs = (k.backs || 0) + 1; F.hand.push(k); say(S, 'return', { uid: k.uid, id: k.id }); }
    return true; }; }

// ---- the enemy plays a card: Traps, what is Forbidden, and Calixene's page ----
{ const foeCard0 = foeCard; foeCard = function (S, c) { const F = S.fight, f = F.foe, K = def(c), T = F.turn, kind = x2Kind(c), hit = strikes(S, c, true); T.foePlays = (T.foePlays || 0) + 1; (f.times = f.times || {}); 
    for (const t of xIn(S).slice()) { const R = def(t).trap; if (!R || F.done) continue; const on = R.on, springs = on === 'attack' ? K.type === 'attack' && hit : on === 'notAttack' ? K.type !== 'attack' && K.type !== 'burden' : on === 'second' ? T.foePlays === 2 : on && on.hits ? hit && foeHit(S, c) >= on.hits : false; if (!springs || c.gone) continue;
      say(S, 'trap', { id: t.id, by: c.id }); F.springs = c; for (let i = 0; i < (F.pw.snares ? 2 : 1) && !F.done; i++) run(S, 'me', t, R.fx); F.springs = null; if (F.done) return; if (R.back) { F.inPlay.splice(F.inPlay.indexOf(t), 1); delete t.since; F.hand.push(t); t.hold = true; t.hold1 = true; say(S, 'return', { uid: t.uid, id: t.id }); } else xLeave(S, t); }
    if (c.gone) { c.acted = true; return; }
    if (K.type !== 'burden') { let n = 0; for (const b of F.ban || []) if (b.at <= F.round && b.to >= F.round && (b.kind === 'all' || b.kind === kind)) n += b.n; if (F.pw.ring && F.rite && kind === 'attack') n += F.pw.ring; if (n) { say(S, 'forbidden', { id: c.id, n }); lose(S, 'foe', n, 'price'); check(S); if (F.done) return; if (F.pw.wheel) OPS.hexFlat(S, 'me', c, F.pw.wheel); }
      if (F.pw.page && (F.knew || []).includes(c.id)) OPS.hexFlat(S, 'me', c, F.pw.page); }
    foeCard0(S, c); f.times[c.id] = (f.times[c.id] || 0) + 1; }; }

// ---- the last cards you played: The Floor at Valosse ----
{ const standing0 = standing; standing = function (S) { const F = S.fight; if (F && F.turn && F.pw.floor && lineOf(S).cards.length >= F.pw.floor) return lineOf(S).cards.filter(c => def(c).stance); return standing0(S); }; }
// ---- when you end the round, before the enemy's cards; and after them ----
{ const settle0 = settle; settle = function (S) { const F = S.fight, T = F.turn, L = lineOf(S).cards, me = { uid: 0, id: 'recruit' };
    for (const p of (F.pledges || []).filter(p => p.at === F.round)) { F.pledges.splice(F.pledges.indexOf(p), 1); F.kept = (F.kept || 0) + 1; F.keptAt = F.round; say(S, 'pledgekept', { id: p.id }); run(S, 'me', p, p.fx); if (F.done) return; }
    for (const x of T.lastly || []) if (!F.done && test(S, x.q, 'me')) run(S, 'me', x.c, x.fx);
    if (F.pw.twoOaths) { const k = T.kinds || {}; if (!k.attack) x2Flat(S, { id: 'valgaroaths' }, 10 + mods(S.me).g); if (!k.guard) lose(S, 'foe', 6, 'price'); }
    if (F.pw.longWatch) { const x = F.pw.longWatch + Math.min(4 * F.pw.longWatch, F.pw.longWatch * COUNT.inHandNow(S)); OPS.bleed(S, 'me', me, x); } for (const x of T.credit || []) if (T.reached >= x.min && !F.done) run(S, 'me', x.c, x.fx);
    if (F.rite && def(F.rite).firm) T.riteFast = true; spoilCheck(S); untilCheck(S); check(S); if (F.done) return;
    const owed = F.debt && F.debtAt <= F.round ? F.debt : 0; settle0(S); if (F.done) return; if (owed) { F.debt -= owed; lose(S, 'me', owed, 'price'); check(S); if (F.done) return; }
    if (T.spill && F.me.guard > 0) { lose(S, 'foe', Math.min(T.spill, F.me.guard), 'punish'); check(S); if (F.done) return; }
    if (T.share && T.lost > 0) { lose(S, 'foe', Math.min(T.share, 3 * T.lost), 'punish'); if (T.shareBack) OPS.winBack(S, 'me', me, T.shareBack); check(S); if (F.done) return; }
    if (F.pw.straw) { lose(S, 'foe', F.pw.straw, 'price'); check(S); if (F.done) return; if (!(T.kinds || {}).guard) { lose(S, 'me', 2, 'price'); check(S); } } }; }
{ const endRite0 = endRite; endRite = function (S, how) { const F = S.fight, had = !!F.rite; endRite0(S, how); if (had && F.ally && !F.done && def(F.ally).onRite) { say(S, 'allydeed', { id: F.ally.id, uid: F.ally.uid }); run(S, 'me', F.ally, def(F.ally).onRite); } }; }

// ---- a new round ----
{ const nextRound0 = nextRound; nextRound = function (S) { const F = S.fight, T = F.turn;
    if (T) { F.wonLast = T.won || 0; F.endedOn = T.last || null; F.nx.draw += F.pw.handMore || 0;
      // your Wind-ups that were Spoiled: the Health you lost this round, whatever took it
      F.prep = (F.prep || []).filter(p => { if (p.spoil == null || T.firm || T.lost < p.spoil) return true; say(S, 'windspoiled', { id: p.id }); if (p.spoiled === 'hand') F.comes = (F.comes || []).concat(p.uid); return false; }); }
    nextRound0(S); if (F.done) return; const N = F.turn; if (F.taxNext) { N.tax = (N.tax || 0) + F.taxNext; F.taxNext = 0; } if (F.banYou) { N.banned = F.banYou; F.banYou = 0; } if (F.blankNext) { N.blank = true; F.blankNext = false; } if (F.freeNext) { N.firstFree = true; F.freeNext = false; }
    if (F.foe.bareNext) { F.foe.bareNext = false; F.foe.guard = 0; F.foe.guardFrom = []; } F.ban = (F.ban || []).filter(b => b.to >= F.round);
    for (const u of F.comes || []) for (const l of [F.discard, F.draw]) { const i = l.findIndex(k => k.uid === u); if (i >= 0) { F.hand.push(l.splice(i, 1)[0]); break; } } F.comes = [];
    for (const x of (F.later || []).filter(x => x.at <= F.round)) { F.later.splice(F.later.indexOf(x), 1); run(S, 'me', x.c, x.fx); if (F.done) return; }
    if ((F.prep || []).length) { OPS.fallNow(S); if (F.done) return; spoilCheck(S); untilCheck(S); check(S); } }; }
// a round the enemy plays again, and a card it has forgotten
{ const layDown0 = layDown; layDown = function (S) { const F = S.fight, f = F.foe, no = f.unlearned || []; if (f.sameNext) { const ids = f.sameNext; f.sameNext = null; if (ids.length) { if (f.at) f.at--; const kept = f.shown.filter(k => stays(k.id)); f.shown = ids.map(id => ({ uid: F.uid++, id, forced: true })).concat(kept); } }
    if (no.length) { f.shown = f.shown.filter(k => !no.includes(k.id)); if (!f.shown.length) { const D = FOES[f.id] || {}, p = [D.plain].concat(f.list.filter(id => hits(id) && !CARDS[id].wind), 'strike').find(id => id && CARDS[id] && !no.includes(id)); if (p) f.shown.push({ uid: F.uid++, id: p, forced: true }); } }
    layDown0(S); }; }
{ const draw0 = draw; draw = function (S, n) { const F = S.fight, held = xIn(S).find(c => (def(c).lasts || {}).turnPile), before = F.shuffles || 0; draw0(S, n); if (held && (F.shuffles || 0) > before && !F.done) { const G = def(held).lasts.turnPile; F.turn.effort += G[0]; draw0(S, G[1]); } }; }
{ const shuffle0 = shuffle; shuffle = function (S, a) { if (S && S.fight && S.fight.round) S.fight.shuffles = (S.fight.shuffles || 0) + 1; return shuffle0(S, a); }; }
{ const finish0 = finish; finish = function (S, how) { const T = S.fight.turn; finish0(S, how); if (how === 'slain' && T && T.refund) { S.me.coin += T.refund; say(S, 'coin', { n: T.refund }); T.refund = 0; } }; }
// ==== end of EXPANSION 2 ====
`;

// The keywords of the expansion, in the shape of KEYWORDS in design/cards/cards.js. Wind-up and Spoil are the game's own words: what is new is that a card of yours can carry them.
const KEYWORDS = {
  return: { name: 'Return', home: 'quick', re: '\\bReturn(?:ed|s)?\\b', rule: 'Return with a number: when you have played that many more cards this round, this card goes from your discard pile back into your hand, and costs 1 Effort less until the round ends. It does so once each round.' },
  forbidden: { name: 'Forbidden', home: 'curse', re: '\\bForbidden\\b', rule: 'Forbidden with a number: each time the enemy plays a card of the kind that is Forbidden, the enemy first loses that much Health. Guard does not block it.' },
  blessed: { name: 'Blessed', home: 'faith', re: '\\bBlessed\\b', rule: 'A Blessed card that attacks deals 3 more damage with its first attack. Any other Blessed card also gives you 3 Guard when you play it. A card can be Blessed more than once, and it stays Blessed until the fight ends.' },
  trap: { name: 'Trap', home: 'bleed', re: '\\bTraps?\\b', rule: 'A Trap stays in play until what it waits for happens. Then it does what it says, before that card of the enemy takes effect, and goes to your discard pile. Guard the enemy has already gained stays.' },
  pledge: { name: 'Pledge', home: 'oath', re: '\\bPledges?\\b', rule: 'A Pledge is a promise about next round. If you have kept it when you end that round, the effect after “Kept” happens. If you break it, you lose 3 Health at once and the effect does not happen.' },
  kept: { name: 'Kept', home: 'oath', re: '\\bKept\\b', rule: 'What a Pledge gives you if you keep it. It happens when you end the round the Pledge was about, before the enemy’s cards take effect.' },
};
// the lines the glossary would gain for the game's own words
const ALSO = { windup: 'A Wind-up of yours: what it prepares happens at the start of next round, after the enemy has shown its cards and you have drawn yours. An attack it makes counts as an attack you have made that round.', spoil: 'On a card of yours: if you lose that much Health or more in the round in which you play it, what it prepares does not happen.' };

// ---- the game's modules, loaded side by side with the ones the game uses ----
function world(add, more) { const cache = {}, text = add === false ? '' : ADD + (more || '');
  const load = file => { if (cache[file]) return cache[file].exports; if (!file.startsWith(GAME) || file.endsWith('world-map.js')) return require(file); let src = fs.readFileSync(file, 'utf8');
    if (text && file === FIGHT) { const at = src.lastIndexOf('\nconst api = {'); if (at < 0) throw new Error('fight.js has no line "const api = {" any more: find the new place for the block'); src = src.slice(0, at) + '\n' + text + src.slice(at); }
    if (file.endsWith('sim.js') && world.simAdd) { const mark = '\nplan = withRelease(plan);'; const at = src.indexOf(mark); if (at < 0) throw new Error('sim.js has changed: ' + mark.trim()); src = src.slice(0, at) + '\n' + world.simAdd + src.slice(at); }
    if (text && file.endsWith('run.js')) src = twoSchools(src);
    const m = new Module(file, null); m.filename = file; m.paths = []; cache[file] = m; m.require = id => id.startsWith('.') ? load(path.resolve(path.dirname(file), id.endsWith('.js') ? id : id + '.js')) : require(id); m._compile(src, file); return m.exports; };
  const I = load(path.join(GAME, 'data/index.js')), X = load(FIGHT); return { X, R: load(path.join(GAME, 'run.js')), Sim: load(path.join(GAME, 'sim.js')), Gauntlet: () => load(path.join(GAME, 'gauntlet.js')), D: I.data }; }
// How two-school cards are offered: the one line of run.js that would change (inSchool), and the weight of an offer. A card of two schools is offered to whoever has both open.
const PAIR_WEIGHT = 3;
function twoSchools(src) { const a = "const inSchool = (S, K, school) => ", b = "(C[id].school === 'common' ? .6 : 1)"; if (!src.includes(a) || !src.includes(b)) throw new Error('run.js has changed: inSchool or drawCards');
  return src.replace(a, "const inSchool = (S, K, school) => K.token ? false : K.schools ? K.schools.every(s => S.me.schools.includes(s)) && (!school || school === 'open' || school === 'any' || K.schools.includes(school)) : inSchool1(S, K, school);\nconst inSchool1 = (S, K, school) => ").replace(b, `(C[id].schools ? ${PAIR_WEIGHT} : C[id].school === 'common' ? .6 : 1)`); }
module.exports = { ADD, FIELDS, KEYWORDS, ALSO, PAIR_WEIGHT, world, twoSchools };
