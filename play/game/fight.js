// Gravitas — the fight engine. Pure rules, no page.
// Cards are data. A card's `fx` is a list of effects, and the player and the enemy use the same ones, so an enemy can hold a card you could own.
//   ['hit', 7]  ['guard', 6]  ['hex', 3]  ['draw', 1]  ['if', 'foeAttacks', [..then], [..else]]
// A number may grow: [6, 'wounds', 4, 16] is 6, and 4 more for each Wound, up to 16 more.
// The enemy plays `pace` cards a round: one chosen from the cards it has at hand, where it has any, and the others drawn from its own shuffled deck. They are shown, and resolve when the round ends. Its Guard stands at once.
// The drawn cards are dealt first, so the enemy chooses knowing them, and it does not spend a whole round on defence where its hand holds something else (notDefenceAlone).
(function (root) {
'use strict';

const RULES = { spoilEvery: 2, plans: true, exchange: false, exchangeHit: [[0, -2], [4, -1], [6, 0]], moreAt: { ordinary: [5, 10], gatekeeper: [5, 9], boss: [5, 8] }, stepCards: { ordinary: 4, gatekeeper: 4, boss: 5 }, foeCards: 5, effort: 3, hand: 5, woundAt: 7, weak: 6, wearyAt: 9, longTurn: 5, spoilsKept: true };
let CARDS = {}, FOES = {};
function use(c) { if (c.cards) CARDS = Object.assign({}, CARDS, c.cards); if (c.foes) FOES = Object.assign({}, FOES, c.foes); api.CARDS = CARDS; api.FOES = FOES; }

// ---- chance: one counter in the state, so a saved game replays the same ----
function rand(S) { let a = S.seed = (S.seed + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const pick = (S, l) => l[Math.floor(rand(S) * l.length)];
function shuffle(S, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand(S) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// ---- cards ----
// the card as it is now: an upgraded card is the same card with some fields replaced
const cache = new Map();
// A card written as one word, 'strike+' for the upgraded one. The name of a card joined from two may itself end in a plus (x4e.js), and then it stands in the list as it is.
const marked = k => k.slice(-1) === '+' && !CARDS[k] ? { id: k.slice(0, -1), up: true } : { id: k, up: false };
function def(card) { const id = typeof card === 'string' ? card : card.id, K = CARDS[id]; if (!K) throw new Error('No such card: ' + id); if (!card.up || !K.up) return K;
  let U = cache.get(K); if (!U) { U = Object.assign({}, K, K.up, { name: K.name + '+', up: null, upgraded: true }); cache.set(K, U); } return U; }
const half = n => Math.floor((n || 0) / 2);
// what the character adds to every card: 2 points of an attribute give 1, and gear gives what it says (me.kit)
function mods(me) { const a = me.attr || {}, k = me.kit || {}; return { a: half(a.might) + (k.atk || 0), g: half(a.finesse) + (k.grd || 0), h: half(a.wits) + (k.hex || 0), c: half(a.presence) + (k.comp || 0), f: half(a.presence) }; }
const has = (K, t) => (K.traits || []).includes(t);
// Card text carries its own numbers: {a7} is an attack's 7 and shows what it is worth now. a attack, g guard, h hex, c companion, f fear.
// A card has two voices. `text` is written for the one who plays it ("Deal {a7}."); a card an enemy can play as well carries `foeText`,
// written from the player's seat ("Deals {a7}."). An enemy's own card has only `text`, and that is already written from the player's seat.
const NUMBER = /\{([aghcf])(\d+)\}/g, PRINTS = { hit: 'a', guard: 'g', guardNext: 'g', hex: 'h', fear: 'f', heal: 'c', cut: 'n', edge: 'n', once: 'n', bleed: 'n', draw: 'n', lose: 'n', pay: 'n' };   // n: a plain number, to which the character adds nothing
const voice = (K, who) => (who === 'foe' && K.foeText) || K.text || '';
const FORKS = new Set(['if', 'chance', 'steel']);   // effects with two halves: what happens, and what happens otherwise
// the numbers of a card that grow, found by the number printed for them: {g6} on a card whose Guard is [6, 'litany', 2] stands for that growing number
function grows(K) { const m = {}; (function go(l) { for (const e of l || []) { if (!Array.isArray(e)) continue; const k = PRINTS[e[0]]; if (k && Array.isArray(e[1]) && !m[k + e[1][0]]) m[k + e[1][0]] = e[1]; if (FORKS.has(e[0])) { go(e[2]); go(e[3]); } } })(K.fx); return m; }
// What an enemy's own strength may take from an attack: never so much that the smallest number printed on the card falls below 1. What happens in the fight (Weakened, a broken enemy, a law) may still take it to 0.
const LEAST = new Map(), least = K => { if (!LEAST.has(K)) { let m = 0; (function go(l) { for (const e of l || []) { if (!Array.isArray(e)) continue; if (e[0] === 'hit') { const b = Array.isArray(e[1]) ? e[1][0] : e[1]; if (b >= 1) m = m ? Math.min(m, b) : b; } else if (FORKS.has(e[0])) { go(e[2]); go(e[3]); } } })(K.fx); LEAST.set(K, m); } return LEAST.get(K); };
let lifted = () => 0;   // (S, c): how much the rule above gives back to an enemy's card now; written below the last rule that changes an enemy's attacks
// Every number a card prints, as it stands now, with what changes it: [{ k, base, value, usual, grows, parts: [{ from, n, key?, of? }] }].
// from: might finesse wits presence (2 points give 1; `of` is the attribute), gear, edge (this round and this fight), chain, weak, level (an enemy's strength), least (an enemy's strength never takes an attack below 1), grow (`key` says what is counted), falter, broken (half of an enemy's number).
// `usual` is what the number is without anything that came and will go in this fight: a page marks a number that differs from it.
// A number that grows by a count (`grows`: the count's name) is listed even where the words print it plainly; `now` lists just those.
function worth(S, who, c, K, k, n, g, whole) { const F = S && S.fight && S.fight.turn ? S.fight : null, p = [], add = (from, x, more) => { if (x) p.push(Object.assign({ from, n: x }, more)); }; let usual = n;
  if (who === 'foe') { const f = F && F.foe, D = f && FOES[f.id]; if (k === 'a' && f) { const lvl = (D && D.grow != null ? D.grow : 1) * (f.lvl || 0) + ((F.terms && F.terms.extraHit) || 0), own = lvl + (f.hitMod || 0), up = lifted(S, c); add('level', own); add('least', up); usual += own + up; add('edge', f.bonus - lvl); add('weak', -(f.weak > 0 && !f.natures.includes('mindless') ? f.weakBy : 0)); } }
  else { const me = (S && S.me) || {}, at = me.attr || {}, kit = me.kit || {}, attr = (id, more) => { add(id, half(at[id]), { of: at[id] || 0 }); add('gear', more || 0); usual += half(at[id]) + (more || 0); };
    if (K.type === 'companion' && !'hfn'.includes(k)) attr('presence', kit.comp); else if (k === 'a') attr('might', kit.atk); else if (k === 'g') attr('finesse', kit.grd); else if (k === 'h') attr('wits', kit.hex); else if (k === 'f' || (k === 'c' && !g)) attr('presence', k === 'c' ? kit.comp : 0);
    if (k === 'a' && F) { add('edge', F.turn.edge + F.pw.edge); add('chain', (F.pw.chain || 0) * F.turn.attacks); add('weak', -(F.me.weak > 0 ? F.me.weakBy : 0)); } }
  const grown = g && F ? (k === 'g' && who === 'foe' && c && c.laid != null ? c.laid : num(S, g, who, c)) - g[0] : 0; add('grow', grown, { key: g && g[1] });
  if (who === 'foe' && k === 'a' && F && faltered(S, c)) { const t = Math.max(0, n + p.reduce((t, x) => t + x.n, 0)); add('falter', Math.floor(t / 2) - t); }   // Falters: half of the whole number
  if (who === 'foe' && F && !whole && dulled(S, k === 'a') && !(k === 'g' && c.stood)) { const t = Math.max(0, n + p.reduce((t, x) => t + x.n, 0)); add('broken', halfUp(t) - t); }   // a broken enemy: half of the whole number, rounded up
  const value = Math.max(0, n + p.reduce((t, x) => t + x.n, 0)); return { k, base: n, value, usual, grows: g ? g[1] : null, grown, parts: p }; }
function parts(card, S, who) { who = who || 'me'; const c = typeof card === 'string' ? { id: card } : card, K = def(c), G = grows(K), out = [];
  voice(K, who).replace(NUMBER, (_, k, n) => { out.push(worth(S, who, c, K, k, +n, G[k + n])); return ''; }); return out; }
function now(card, S, who) { who = who || 'me'; const c = typeof card === 'string' ? { id: card } : card, K = def(c), G = grows(K); if (!(S && S.fight && S.fight.turn)) return [];
  const paid = (K.fx || []).filter(e => e[0] === 'pay' && Array.isArray(e[1])).map(e => 'n' + e[1][0]);   // Health the card costs whoever plays it
  return Object.keys(G).map(key => Object.assign(worth(S, who, c, K, key[0], +key.slice(1), G[key], paid.includes(key)), paid.includes(key) ? { price: true } : null)).map(x => { const most = x.price && who === 'foe' ? canPay(S.fight.foe) : null; if (most == null || x.value <= most) return x; x.parts = (x.parts || []).concat([{ from: 'spares', n: most - x.value }]); x.value = most; return x; }); }
// The words of a card with its numbers as they stand now. [9+] is higher and [5-] lower than the mark: for your card the number printed on it,
// for an enemy's card what it usually deals at its level (so that only what changed in this fight is marked).
// A number that grows by a count stays in the words as the rule states it, and the card ends with what it comes to at this moment: "Now: [10+]."
function text(card, S, who) { who = who || 'me'; const P = parts(card, S, who), show = (v, mark) => `[${v}${v > mark ? '+' : v < mark ? '-' : ''}]`; let i = 0;
  const plain = who === 'foe' && dulled(S) ? dullText(def(card), card.stood) : voice(def(card), who), words = plain.replace(NUMBER, () => { const x = P[i++], cut = x.grows ? x.parts.filter(p => p.from === 'broken' || p.from === 'wolfhalf' /* WOLFSKIN */).reduce((t, p) => t + p.n, 0) : 0, v = Math.max(0, x.value - cut - x.grown); return show(v, who === 'foe' ? x.usual : x.base); });
  if (who === 'foe' && def(card).spoil && S && S.fight) return words.replace(/(\*\*Spoil\*\*) \[\d+\]/, `$1 [${spoilAt(S, card)}]`);
  const N = now(card, S, who); return N.length ? `${words} Now: ${N.map(x => { const cut = x.parts.filter(p => p.from === 'broken' || p.from === 'wolfhalf' /* WOLFSKIN */).reduce((t, p) => t + p.n, 0); return cut ? show(x.value, x.value + 1) : show(x.value, Math.max(0, x.value - x.grown)); }).join(' and ')}.` : words; }

// ---- counting and asking ----
const inHand = (S, f) => S.fight.hand.filter(c => f(def(c), c)).length;
const deckCount = (S, id) => S.me.deck.filter(c => c.id === id).length;
// An enemy's counted cards (["rage", 1]): each card counts those played before it, and those that lie to its left in the same round and are still to come. One that is annulled (gone, or the
// enemy is Stalled) no longer counts, and the numbers of the cards after it go back. So a number on the table is what the card really comes to.
const counted = K => (K.fx || []).reduce((n, e) => n + (e[0] === 'rage' && typeof e[1] === 'number' ? e[1] : 0), 0);
function ahead4(S, c) { const f = S.fight.foe, i = c && c.uid != null && !c.acted && !f.stalled ? f.shown.findIndex(k => k.uid === c.uid) : 0; let n = 0; for (let j = 0; j < i; j++) { const k = f.shown[j]; if (!k.gone && !k.acted) n += counted(def(k)); } return n; }
// Guard stands from the moment its card is laid down (c.laid: what its number came to, c.gave: what the enemy got). Where a counted card before it is annulled, it loses what that card gave it.
function recount(S) { const F = S.fight, f = F && F.foe; if (!f || F.done || !f.counts) return; for (const c of f.shown) { if (c.laid == null || c.gone || c.acted) continue; const g = counts4(def(c)); if (!g || g[1] !== 'rage') continue;
    const n = num(S, g, 'foe', c), full = x => c.stood ? x : halfUp(x), d = Math.max(-f.guard, full(n) - full(c.laid)); if (n === c.laid) continue; c.laid = n; c.gave += d; f.guard += d; const e = (f.guardFrom || []).find(x => x.from === def(c).name); if (e) e.n += d; if (d) say(S, 'guard', { who: 'foe', n: d, off: d < 0 }); } }
const counts4 = K => { const l = (K.fx || []).filter(e => e[0] === 'guard'); return l.length === 1 && Array.isArray(l[0][1]) ? l[0][1] : null; };
const COUNT = {
  wounds: S => deckCount(S, 'wound'), woundsHand: S => inHand(S, (K, c) => c.id === 'wound'), burdensHand: S => inHand(S, K => K.type === 'burden'), dreadHand: S => inHand(S, (K, c) => c.id === 'dread'),
  burdens: S => S.me.deck.filter(c => def(c).type === 'burden').length, oaths: S => S.me.deck.filter(c => has(def(c), 'oath')).length, companionsHand: S => inHand(S, K => K.type === 'companion'),
  attacks: S => S.fight.turn.attacks, played: S => S.fight.turn.played, litany: S => S.fight.litany, nerve: S => S.me.nerve, missing: S => S.me.max - S.me.body, round: S => S.fight.round, gone: S => S.fight.round - 1,
  guard: (S, a) => side(S, a).guard, theirGuard: (S, a) => side(S, other(a)).guard, theirHex: (S, a) => side(S, other(a)).hex, theirBleed: (S, a) => side(S, other(a)).bleed, theirFear: S => S.fight.foe.fear,
  reached: S => S.fight.turn.reached, held: (S, a, c) => (c && c.held) || 0, rage: (S, a, c) => c && c.acted && c.raged != null ? c.raged : S.fight.foe.rage + ahead4(S, c), men: S => S.fight.foe.band ? Math.ceil(Math.max(0, S.fight.foe.body) / S.fight.foe.band) : 1, coin: S => S.me.coin,
  // the Effort a card was paid (before it is played: what it would cost now); the different cards of this enemy that are Known; the kinds of enemy slain in this run, less the enemies that broke
  paid: (S, a, c) => c ? (c.paid != null ? c.paid : cost(S, c) || 0) : 0, known: S => new Set(S.fight.knew || []).size, notches: S => Math.max(0, Object.keys(S.slain || {}).length - (S.letgo || 0)) };
function num(S, n, a, card) { if (typeof n === 'number') return n; const [base, key, k, max] = n; let x = COUNT[key](S, a, card) * (k == null ? 1 : k); if (max != null) x = Math.min(max, x); return base + Math.floor(x); }
const hits = c => { const go = l => (l || []).some(e => e[0] === 'hit' || (FORKS.has(e[0]) && (go(e[2]) || go(e[3])))); return go(def(c).fx); };
// Whether an enemy's card does something of one kind (`op`) as the round stands: its conditions are asked now, before any of the enemy's cards happens.
// Of an even chance either half counts, because nobody knows yet which one comes. `sure` looks at the half that will come: only the rules ask that, never a page.
function does(S, c, op, sure) { const peek = p => { const T = { seed: S.seed }; return rand(T) < p; }, go = l => (l || []).some(e => e[0] === op || (e[0] === 'if' && go(test(S, e[1], 'foe') ? e[2] : e[3])) || (e[0] === 'chance' && (sure ? go(peek(e[1]) ? e[2] : e[3]) : go(e[2]) || go(e[3])))); return go(def(c).fx); }
// `hits` asks whether a card holds an attack at all; `strikes` whether it attacks this round as things stand
// A card may ask whether its own side attacks this round, and attack either way: while a card is being asked, it counts as an attack, or it would ask itself without end
const asked = new Set(), strikes = (S, c, sure) => { if (!hits(c)) return false; if (asked.has(c)) return true; asked.add(c); try { return does(S, c, 'hit', sure); } finally { asked.delete(c); } };
// Ranged: an attack from out of reach. Guard stops it like any other, but nothing of yours answers it: cards and powers that ask whether the
// enemy attacks read a Ranged attack as none. The enemy is still attacking, so it is not Open.
const ranged = c => !!def(c).ranged;
const foeAttacks = S => !S.fight.foe.stalled && S.fight.foe.shown.some(c => !c.gone && strikes(S, c));
const foeStrikes = S => !S.fight.foe.stalled && S.fight.foe.shown.some(c => !c.gone && !ranged(c) && strikes(S, c));
const ASK = {
  foeAttacks: foeStrikes, foeIdle: S => !!S.fight.pw.open || !foeAttacks(S), foeWeak: S => S.fight.foe.weak > 0, foeWinding: S => S.fight.foe.shown.some(c => !c.gone && windsUp(def(c))), foeNoGuard: S => S.fight.foe.guard <= 0, foeHalf: S => S.fight.foe.body <= S.fight.foe.max / 2, foeBleeding: S => S.fight.foe.bleed > 0,
  attacked: S => S.fight.turn.attacks > 0, guarded: (S, a) => side(S, a).guard > 0, reached: S => S.fight.turn.reached > 0, lostLast: S => S.fight.was.lost > 0, tookNoneLast: S => S.fight.was.attacked && !S.fight.was.lost,
  nerveSpent: S => S.fight.turn.nerve > 0, firstRound: S => S.fight.round === 1, lastCard: S => S.fight.hand.length === 0, woundHand: S => COUNT.woundsHand(S) > 0, dreadHand: S => COUNT.dreadHand(S) > 0,
  companionPlayed: S => S.fight.turn.companions > 0, companionHand: S => COUNT.companionsHand(S) > 0, heavyPlayed: S => S.fight.turn.heavy > 0, noAttack: S => S.fight.turn.attacks === 0, onlyLitany: S => S.fight.turn.played === S.fight.turn.litany, dead: S => S.fight.foe.natures.includes('dead'),
  read: S => !!S.fight.pw.openBook || S.fight.foe.shown.some(c => (S.fight.knew || []).includes(c.id)), foeCanBreak: S => S.fight.foe.breakAt > 0 && !S.fight.foe.stands, foeSteady: S => !brokenNow(S.fight.foe),
  // from the enemy's side
  youGuard: S => S.fight.guardPlayed > 0, youHurt: S => S.me.body <= S.me.max / 2, foeHurt: S => S.fight.foe.body <= S.fight.foe.max / 2, youNoGuard: S => S.fight.me.guard <= 0 };
function test(S, q, a) { if (Array.isArray(q)) return q.every(x => test(S, x, a)); if (typeof q === 'string') return q[0] === '!' ? !test(S, q.slice(1), a) : ASK[q](S, a);
  const [k, v] = Object.entries(q)[0]; if (k === 'body') return S.me.body <= v; if (k === 'shows') return a !== 'foe' && S.fight.foe.shown.some(c => !c.gone && strikes(S, c) && foeHit(S, c) >= v); return COUNT[k](S, a) >= v; }   // {guard: 10} asks for at least 10

// ---- the two sides ----
const other = a => a === 'me' ? 'foe' : 'me';
const side = (S, a) => S.fight[a];
// where this round's Guard came from, for the screen: [{ from, n }] on each side, begun anew with every round
const guardCame = (S, a, from, n) => { if (n) { const x = side(S, a); (x.guardFrom = x.guardFrom || []).push({ from, n }); } };
const body = (S, a) => a === 'me' ? S.me.body : S.fight.foe.body;
function say(S, t, o) { S.fight.ev.push(Object.assign({ t }, o)); }
function lose(S, a, n, why) { if (n <= 0) return 0; const F = S.fight; if (a === 'me') { if (F.turn.cap != null) n = Math.min(n, Math.max(0, F.turn.cap - F.turn.lost)); S.me.body -= n; F.turn.lost += n; if (S.me.body <= 0 && F.turn.spared) { S.me.body = 1; F.turn.spared = false; say(S, 'spared', {}); } else if (S.me.body <= 0 && !F.borrowed) { const k = S.me.deck.find(k => def(k).spares); if (k) { F.borrowed = true; S.me.body = 1; OPS.maxHealth(S, a, k, -def(k).spares); say(S, 'spared', {}); } } }
  else { F.foe.body -= n; F.foe.lostNow += n; } say(S, 'lose', { who: a, n, why }); return n; }
// what an enemy's card would deal, for its first hit, before your Guard
function foeHit(S, c) { const e = (function go(l) { for (const x of l || []) { if (x[0] === 'hit') return x; if (x[0] === 'if') { const r = go(test(S, x[1], 'foe') ? x[2] : x[3]); if (r) return r; } } return null; })(def(c).fx); return e ? foeBlow(S, c, num(S, e[1], 'foe', c) + atkBonus(S, 'foe', c)) : 0; }
function atkBonus(S, a, c) { const F = S.fight, K = def(c); if (a === 'foe') return F.foe.bonus + (F.foe.hitMod || 0) - (F.foe.weak > 0 && !F.foe.natures.includes('mindless') ? F.foe.weakBy : 0);
  const M = mods(S.me); return (K.type === 'companion' ? M.c : M.a) + F.turn.edge + F.pw.edge + (F.pw.chain || 0) * F.turn.attacks - (F.me.weak > 0 ? F.me.weakBy : 0); }

const OPS = {
  hit(S, a, c, n, o) { const F = S.fight, t = other(a), T = side(S, t); o = o || {}; const times = o.times ? num(S, o.times, a, c) : 1;
    for (let i = 0; i < times && !F.done; i++) { let x = num(S, n, a, c) + atkBonus(S, a, c);
      if (a === 'me') { x += F.turn.once; F.turn.once = 0; if (T.armour && !o.pierce && !F.turn.pierce) x -= T.armour; if (T.natures.includes('bodiless') && !o.holy && !F.turn.blessed) x = Math.floor(x / 2); if (o.dead2 && (T.natures.includes('dead') || T.natures.includes('bodiless'))) x *= 2; }
      else { x = foeBlow(S, c, x); const cut = Math.min(Math.max(0, x), F.foe.natures.includes('mindless') ? 0 : F.turn.cut); F.turn.cut -= cut; x -= cut; if (F.turn.untouched) x = 0; x = stanceMeets(S, c, x); if (x == null) continue; }
      x = Math.max(0, x); const g = o.through ? 0 : Math.min(T.guard, x); T.guard -= g; const al = shield(S, t, x - g); say(S, 'hit', { who: a, n: x, guard: g, ally: al, body: x - g - al, card: c ? def(c).name : null, uid: c ? c.uid : null }); if (al) shielded(S, t, al); const got = lose(S, t, x - g - al, 'blow');
      if (a === 'me') { F.turn.attacks++; F.turn.reached += got; if (got && F.pw.bleedOnHit) OPS.bleed(S, a, c, F.pw.bleedOnHit); if (got && F.turn.hexOnHit) T.hex += F.turn.hexOnHit; if (F.foe.counter && !F.turn.noCounter) lose(S, 'me', counterNow(S), 'counter'); }   // Counter answers every hit: a card that hits three times is answered three times
      else F.foe.landed += got; check(S); } },
  guard(S, a, c, n) { const F = S.fight, M = mods(S.me); let x = num(S, n, a, c); if (a === 'me') { if (F.pw.noGuard) return; x += (def(c).type === 'companion' ? M.c : M.g) + F.turn.guardOnce; F.turn.guardOnce = 0; F.guardPlayed += x; } side(S, a).guard += x; guardCame(S, a, def(c).name, x); say(S, 'guard', { who: a, n: x }); },
  keep(S) { S.fight.me.keep = true; },
  hex(S, a, c, n) { let x = num(S, n, a, c); if (a === 'me') x += mods(S.me).h; side(S, other(a)).hex += x; say(S, 'hex', { who: other(a), n: x }); },
  hexTimes(S, a, c, k) { const T = side(S, other(a)); T.hex *= k; say(S, 'hex', { who: other(a), n: T.hex }); },
  // Health lost without an attack, a number that may grow by what lies on the one who loses it
  lose(S, a, c, n) { lose(S, other(a), num(S, n, a, c), { theirHex: 'hex', theirBleed: 'bleed' }[n[1]] || 'price'); check(S); },
  hexNow(S, a) { lose(S, other(a), dull(S, a, side(S, other(a)).hex), 'hex'); check(S); },
  bleed(S, a, c, n) { const T = side(S, other(a)); if (T.natures && T.natures.includes('dead')) return say(S, 'immune', { what: 'bleed' }); T.bleed += num(S, n, a, c); say(S, 'bleed', { who: other(a), n: T.bleed }); },
  bleedTimes(S, a, c, k) { const T = side(S, other(a)); T.bleed *= k; say(S, 'bleed', { who: other(a), n: T.bleed }); },
  bleedNow(S, a) { lose(S, other(a), dull(S, a, side(S, other(a)).bleed), 'bleed'); check(S); },
  fear(S, a, c, n) { const f = S.fight.foe; if (!S.fight.pw.fearAll && (f.natures.includes('dead') || f.natures.includes('fearless'))) return say(S, 'immune', { what: 'fear' }); const x = num(S, n, a, c) + mods(S.me).f; f.fear += x; say(S, 'fear', { who: 'foe', n: x }); check(S); },
  calm(S, a, c, n) { const f = S.fight.foe, x = Math.min(Math.max(0, f.fear), n == null ? Infinity : num(S, n, a, c)); if (x) { f.fear -= x; say(S, 'fear', { who: 'foe', n: -x }); check(S); } },   // Fear taken off the enemy: `n`, or all of it
  toll(S, a, c, n) { const N = S.fight.nx; N.toll = Math.max(N.toll || 0, n); },   // a price in Nerve on your first attack card of the next round
  weak(S, a, c, n) { const T = side(S, other(a)); if (T.natures && T.natures.includes('mindless')) return say(S, 'immune', { what: 'weak' }); T.weak = Math.max(T.weak, n); T.weakBy = RULES.weak + (a === 'me' ? mods(S.me).h : 0); say(S, 'weak', { who: other(a), n }); },
  cut(S, a, c, n) { S.fight.turn.cut += num(S, n, a, c); say(S, 'cut', { n: num(S, n, a, c) }); }, cutNext(S, a, c, n) { S.fight.nx.cut += num(S, n, a, c); },
  cutFight(S, a, c, n) { S.fight.foe.bonus -= num(S, n, a, c); say(S, 'cut', { n: num(S, n, a, c) }); },
  edge(S, a, c, n) { S.fight.turn.edge += num(S, n, a, c); }, once(S, a, c, n) { S.fight.turn.once += num(S, n, a, c); }, onceNext(S, a, c, n) { S.fight.nx.once += num(S, n, a, c); }, guardOnce(S, a, c, n) { S.fight.turn.guardOnce += num(S, n, a, c); },
  heal(S, a, c, n) { const x = num(S, n, a, c) + (a === 'me' && def(c).type === 'companion' ? mods(S.me).c : 0); if (a === 'me') { const was = S.me.body; S.me.body = Math.min(S.me.max, S.me.body + x); say(S, 'heal', { who: a, n: S.me.body - was }); } else { const f = S.fight.foe, was = f.body; if (S.fight.turn.noHeal) return; f.body = Math.min(f.max, f.body + x); say(S, 'heal', { who: a, n: f.body - was }); check(S); } },
  // What an enemy pays in Health for a card of its own never breaks or kills it: it stops 1 above its breaking point (canPay). A loss that your play has decided (a card
  // that reads you) stands behind a condition in its data and is no price: that one can finish the enemy.
  pay(S, a, c, n) { let x = num(S, n, a, c); if (a === 'foe' && (def(c).fx || []).some(e => e[0] === 'pay')) x = Math.min(x, canPay(S.fight.foe)); const got = lose(S, a, x, 'price'); if (a === 'me') S.fight.paid = (S.fight.paid || 0) + (got || 0); check(S); },
  draw(S, a, c, n) { draw(S, num(S, n, a, c)); }, effort(S, a, c, n) { S.fight.turn.effort = Math.max(0, S.fight.turn.effort + num(S, n, a, c)); say(S, 'effort', { n: num(S, n, a, c) }); },
  effortNext(S, a, c, n) { S.fight.nx.effort += n; }, drawNext(S, a, c, n) { S.fight.nx.draw += n; }, guardNext(S, a, c, n) { const M = mods(S.me); S.fight.nx.guard += num(S, n, a, c) + (def(c).type === 'companion' ? M.c : M.g); },
  breakGuard(S, a, c, n) { const T = side(S, other(a)), x = Math.min(T.guard, n == null ? T.guard : n); T.guard -= x; say(S, 'broken', { who: other(a), n: x }); },
  spoil(S) { S.fight.foe.shown.forEach(k => { if (windsUp(def(k))) spoil(S, k); }); }, stall(S) { const f = S.fight.foe; if (f.natures.includes('mindless')) return say(S, 'immune', { what: 'stall' }); f.stalled = true; say(S, 'stall', {}); },
  burden(S, a, c, id, lasting) { give(S, id, lasting, a === 'foe' ? `${S.fight.foe.name} gave it to you with the card ${def(c).name}.` : `It came with your card ${def(c).name}.`); }, toss(S, a, c, id) { const F = S.fight, i = F.hand.findIndex(k => k.id === id); if (i < 0) return; F.spent.push(F.hand.splice(i, 1)[0]); say(S, 'gone', { id }); },
  mend(S, a, c, id) { const F = S.fight, i = F.hand.findIndex(k => k.id === id); if (i < 0) return; F.hand.splice(i, 1); const j = S.me.deck.findIndex(k => k.id === id); if (j >= 0) S.me.deck.splice(j, 1); say(S, 'mended', { id }); },
  nerve(S, a, c, n) { S.me.nerve = Math.max(0, Math.min(S.me.nerveMax, S.me.nerve + n)); say(S, 'nerve', { n }); }, coin(S, a, c, n) { const had = S.me.coin; S.me.coin = Math.max(0, had + num(S, n, a, c)); const x = S.me.coin - had; if (x < 0 && a === 'foe') S.fight.foe.took = (S.fight.foe.took || 0) - x; say(S, 'coin', { n: x }); },
  power(S, a, c, k, n) { S.fight.pw[k] = (S.fight.pw[k] || 0) + (n == null ? 1 : n); say(S, 'power', { k }); }, turn(S, a, c, k, v) { S.fight.turn[k] = v == null ? true : v; }, litany(S, a, c, n) { S.fight.litany += n * (S.fight.pw.litany2 ? 2 : 1); },
  // Steel: 1 Nerve may be spent for the first half; with no Nerve left the second half happens unasked. It counts as Nerve spent this round.
  steel(S, a, c, n, x, y) { if (S.me.nerve < n) return run(S, a, c, y); ask(S, c, 'Steel', [{ uid: 1, label: `Spend ${n} Nerve`, fx: [['spendNerve', n]].concat(x) }, { uid: 2, label: 'Keep your Nerve', fx: y }]); },
  spendNerve(S, a, c, n) { const F = S.fight; OPS.nerve(S, a, c, -n); F.turn.nerve += n; F.turn.effort += (F.pw.calm || 0) * n; },
  // a card of one type leaves your hand, of your choice, and then something happens; with none in the hand nothing does. to: 'discard', else it is set aside until the fight ends
  spend(S, a, c, type, fx, to) { ask(S, c, `Choose a ${type[0].toUpperCase() + type.slice(1)} card to ${to ? 'discard' : 'set aside'}`, S.fight.hand.filter(k => def(k).type === type).map(k => ({ uid: k.uid, hand: true, fx: [['putAway', k.uid, to]].concat(fx || []) })), to ? 'Discard' : 'Set aside'); },
  putAway(S, a, c, uid, to) { const F = S.fight, i = F.hand.findIndex(k => k.uid === uid); if (i < 0) return; const k = F.hand.splice(i, 1)[0]; F[to || 'spent'].push(k); say(S, to ? 'discarded' : 'gone', { id: k.id }); },
  // any card of the draw pile (and of the discard pile, with 'all') into the hand, of your choice. The piles are offered in the order of their names, so that the order of the draw stays hidden
  search(S, a, c, all) { const F = S.fight, seen = {}, l = F.draw.concat(all ? F.discard : []).filter(k => !seen[k.id + !!k.up] && (seen[k.id + !!k.up] = 1)).sort((x, y) => def(x).name < def(y).name ? -1 : 1); ask(S, c, 'Choose a card to take into your hand', l.map(k => ({ uid: k.uid, id: k.id, up: k.up, fx: [['takeOut', k.uid]] }))); },
  takeOut(S, a, c, uid) { for (const l of [S.fight.draw, S.fight.discard]) { const i = l.findIndex(k => k.uid === uid); if (i >= 0) return take(S, l.splice(i, 1)[0]); } },
  renew(S, a, c, n) { const F = S.fight; F.discard.push(...F.hand); F.hand = []; draw(S, n); },   // the hand goes to the discard pile and n cards are drawn
  foresee(S, a, c, n) { const F = S.fight; F.pw.foresee = Math.max(F.pw.foresee || 0, n); F.ahead = look(S, n); },   // from now on you see the enemy's next n rounds
  look(S, a, c, n) { const F = S.fight; F.ahead = look(S, Math.max(n, (F.ahead || []).length)); },   // the same, once: the rounds shown pass by
  allKnown(S) { const F = S.fight, f = F.foe, l = (S.seen = S.seen || {})[f.id] = S.seen[f.id] || []; F.knew = [...new Set(f.list.concat(handOf(f.id)))]; for (const id of F.knew) if (!l.includes(id)) l.push(id); },
  // the enemy's attack that would deal the most is put off: it is played next round, in the place of another card. never: it is not played at all
  delay(S, a, c, never) { const f = S.fight.foe; if (f.natures.includes('mindless')) return say(S, 'immune', { what: 'stall' }); const k = f.shown.filter(k => !k.gone && !k.acted && !stays(k.id) && strikes(S, k)).sort((x, y) => foeHit(S, y) - foeHit(S, x))[0]; if (!k) return say(S, 'nothing', {});
    k.gone = true; if (def(k).wind) unprepare(f, def(k).wind); if (def(k).counter) f.counter = Math.max(0, f.counter - def(k).counter); if (!never) { k.late = true; prepare(f, k.id); } say(S, 'delayed', { id: k.id, never: !!never }); },
  // your Fear lands on the Dead and the Fearless, and they can break by it
  haunt(S) { const F = S.fight, f = F.foe; F.pw.fearAll = 1; if (!f.breakAt && !term(S, 'noBreak') && (f.natures.includes('dead') || f.natures.includes('fearless'))) f.breakAt = 1; say(S, 'power', { k: 'fearAll' }); },
  maxHealth(S, a, c, n) { const m = S.me; m.max0 = Math.max(1, (m.max0 == null ? m.max : m.max0) + n); m.max = Math.max(1, m.max + n); m.body = Math.min(m.body, m.max); },   // for the rest of the run
  // a card thrown from the hand by chance, once the draw that caused it is done
  discardRandom(S, a, c, n) { S.fight.toss = (S.fight.toss || 0) + (n || 1); },
  // Goad: one shown card that does not attack gives way to an attack. A drawn card gives way first and goes back on top of the deck; otherwise the chosen card does, and stays at hand.
  // The attack is the next one in the enemy's deck, or, where the deck has none left to draw, one the enemy has at hand. A card a Wind-up prepared never gives way. Guard already given stays.
  goad(S) { const F = S.fight, f = F.foe; if (f.natures.includes('mindless')) return say(S, 'immune', { what: 'goad' }); const idle = k => !k.gone && !k.acted && !strikes(S, k); let i = f.shown.findIndex(k => !k.forced && idle(k)); if (i < 0) i = f.shown.findIndex(k => k.chosen && idle(k));
    if (i < 0) return say(S, 'nothing', { what: 'goad' }); const back = f.shown[i]; let atk = null; for (let n = f.draw.length - 1; n >= 0 && !atk; n--) if (strikes(S, f.draw[n])) atk = f.draw.splice(n, 1)[0];
    if (!atk) { const can = handOf(f.id).filter(id => id !== back.id && strikes(S, id)), id = can.find(id => !f.shown.some(k => k.id === id)) || can[0]; if (!id) return say(S, 'nothing', { what: 'goad' }); atk = { uid: F.uid++, id, forced: true, chosen: !!back.chosen }; }
    f.shown[i] = atk; if (!back.forced) f.draw.push({ uid: back.uid, id: back.id }); if (def(back).wind) unprepare(f, def(back).wind); if (def(back).counter) f.counter = Math.max(0, f.counter - def(back).counter); show(S, atk); say(S, 'goad', { id: atk.id, back: back.id }); },
  // a Broken Oath made whole: the deck remembers what each one was
  mendOath(S, a, c, n) { const F = S.fight; let left = n === 'all' ? 99 : n || 1; for (const d of S.me.deck) { if (left <= 0) break; if (!isBroken(d) || !d.was) continue; const was = d.was; d.id = was; delete d.was; left--; for (const l of [F.hand, F.draw, F.discard]) { const k = l.find(k => isBroken(k) && k.was === was); if (k) { k.id = was; delete k.was; break; } } say(S, 'oathmended', { id: was }); } },
  doom(S, a, c, r, n) { S.fight.doom.push(Object.assign({ at: S.fight.round + r, n, on: other(a) }, a === 'foe' && dulled(S) ? { half: true } : null)); say(S, 'doom', { n }); },
  // breakNow: the enemy breaks at the Health it has. leaves: the enemy goes by its own card, and you win: it gets away, or (peace) it goes as one you let go. Where it cannot get away, it stays
  breakNow(S) { const f = S.fight.foe; if (!(f.breakAt > 0) || f.stands || f.body <= 0) return; f.brokeAt = Math.max(f.brokeAt || 0, f.body); check(S); },
  leaves(S, a, c, peace) { const F = S.fight; if (!(F.foe.breakAt > 0) || F.foe.stands) return; if (peace) F.spared = { own: true }; else if (held(S)) return say(S, 'held', {}); else F.escaped = { own: true }; finish(S, 'broke'); },
  rage(S, a, c, n) { S.fight.foe.rage += n; }, bonus(S, a, c, n) { S.fight.foe.bonus += n; say(S, 'stronger', { n }); }, pace(S, a, c, n) { S.fight.foe.pace += n; S.fight.foe.risen = (S.fight.foe.risen || 0) + n; }, addCard(S, a, c, id, n) { if (planOf(S.fight.foe.id)) { const f = S.fight.foe; for (let i = 0; i < (n || 1); i++) (f.joins = f.joins || []).push(id); return; } for (let i = 0; i < (n || 1); i++) S.fight.foe.discard.push({ uid: S.fight.uid++, id }); },
  // cards of one type out of the draw pile. or: 'draw', where there is none a card is drawn in its place
  fetch(S, a, c, type, n, or) { const F = S.fight; for (let i = 0; i < (n || 1); i++) { const j = F.draw.findIndex(k => def(k).type === type); if (j < 0) return or === 'draw' ? draw(S, 1) : undefined; take(S, F.draw.splice(j, 1)[0]); } },
  again(S, a, c, type) { const F = S.fight, j = F.discard.findIndex(k => def(k).type === type); if (j >= 0) F.draw.push(F.discard.splice(j, 1)[0]); },
  discard(S, a, c, n) { const F = S.fight; if (F.hand.length) F.ask = { do: 'discard', n: Math.min(n, F.hand.length) }; },
  chance(S, a, c, p, x, y) { const won = rand(S) < p; say(S, 'chance', { won }); run(S, a, c, won ? x : y); }, if(S, a, c, q, x, y) { run(S, a, c, test(S, q, a) ? x : y); } };
// A question with named answers: { do: 'pick', say, button, card, opts: [{ uid, label | id, up | hand, fx }] }. One is chosen by its uid and its effects happen. A question with one answer is not asked.
function ask(S, c, words, opts, button) { if (!opts.length) return; if (opts.length === 1) return run(S, 'me', c, opts[0].fx); S.fight.ask = { do: 'pick', n: 1, say: words, button: button || null, card: { uid: c.uid, id: c.id, up: c.up, held: c.held }, opts }; }
function run(S, a, c, fx) { for (const e0 of fx || []) { if (S.fight.done) return; const e = a === 'foe' && dulled(S) ? dullFx(S, c, e0) : e0, f = OPS[e[0]]; if (!f) throw new Error(`Unknown effect ${e[0]} on ${c.id}`); f(S, a, c, ...e.slice(1)); if (a === 'me' && S.fight.foe.counts) recount(S); } }

// ---- terms: what the law of the place changes about one fight. Every field is optional. ----
// hand, keepHand (nothing is thrown down, 8 at most), startHand [ids], maxPlays, roundGuard, guard (yours at the start), allyHits (while you are at half Body or more), piles (the deck as the last fight left it),
// body, max, hex, fear (the enemy as you left it), extraBody, extraHit, breakMore, noBreak, noYield, foeGuard, foeHeal (while above half), curseHeals, deck [ids it holds as well], idle (rounds it only guards), leaveAfter, wounds (Health it lost before), hidden, foresee, ring
const term = (S, k, d) => { const t = S.fight.terms; return t && t[k] != null ? t[k] : d; };
const ATTR = ['might', 'finesse', 'wits', 'will', 'presence'];
// the piles of an unbroken march, brought in line with a deck that may have changed since
function lay(S, piles) { const F = S.fight, left = S.me.deck.map(c => Object.assign({ id: c.id, up: c.up, hold: c.hold }, c.ed ? { ed: c.ed } : null, c.from ? { from: c.from, at: c.at } : null)), out = { draw: [], discard: [], spent: [] };
  for (const k of ['draw', 'discard', 'spent']) for (const c of piles[k] || []) { const i = left.findIndex(d => d.id === c.id && !d.up === !c.up); if (i >= 0) out[k].push(Object.assign({ uid: F.uid++ }, left.splice(i, 1)[0])); }
  out.discard.push(...left.map(c => Object.assign({ uid: F.uid++ }, c))); return out; }
// ---- two laws of the land that act inside a fight (run.js, LAND). Each lies over the plain function, whose own lines stay as they are. ----
// terms.edge n: each of your attacks deals n more damage for the whole fight. terms.penance n: each attack card you play costs you n Health (never your last); with terms.penanceOnce only the first of a round.
// terms.foePenance n: each attack card the enemy plays costs the enemy n Health. (The pilgrim road: "Answered in kind".)
// terms.drift n: at the start of every round 1 card in your hand costs 1 Effort less and n others cost 1 more, for that round: card.shift. (The standing stones: "Nothing where it was".)
{ const begun = begin, played = play, costs = cost, rounds = nextRound, settled = settle;
  begin = function (S, id, lvl, terms) { const F = begun(S, id, lvl, terms); if (F && term(S, 'edge')) F.pw.edge += term(S, 'edge'); return F; };
  cost = function (S, c) { const x = costs(S, c); return x == null || !c.shift ? x : Math.max(0, x + c.shift); };
  play = function (S, uid) { const F = S.fight, c = F && !F.done ? F.hand.find(k => k.uid === uid) : null, atk = !!c && def(c).type === 'attack', ok = played(S, uid); if (!ok) return ok;
    if (atk && term(S, 'penance') && !S.fight.done && !(term(S, 'penanceOnce') && S.fight.turn.penance)) { S.fight.turn.penance = true; const n = Math.min(term(S, 'penance'), S.me.body - 1); if (n > 0) { lose(S, 'me', n, 'price'); S.fight.paid = (S.fight.paid || 0) + n; S.fight.penance = (S.fight.penance || 0) + n; } }
    return ok; };
  settle = function (S) { const F = S.fight, f = F.foe, n = term(S, 'foePenance') && !f.stalled ? f.shown.filter(c => !c.gone && strikes(S, c)).length : 0; settled(S); if (n && !F.done) { lose(S, 'foe', n * term(S, 'foePenance'), 'price'); check(S); } };
  // the costs that moved go back, and after the draw of the new round others move
  function shift(S) { const F = S.fight, n = term(S, 'drift'); for (const l of [F.hand, F.draw, F.discard, F.spent]) for (const c of l) delete c.shift; if (!n || F.done) return;
    const can = F.hand.filter(c => { const K = def(c); return K.cost != null && !K.costAll && K.type !== 'burden'; }), down = can.filter(c => costs(S, c) >= 1); if (!down.length || can.length < 2) return;
    const a = pick(S, down), rest = can.filter(c => c !== a); a.shift = -1; for (let i = 0; i < n && rest.length; i++) { const b = pick(S, rest); rest.splice(rest.indexOf(b), 1); b.shift = 1; } }
  nextRound = function (S) { rounds(S); if (term(S, 'drift')) shift(S); }; }
// the enemy's next n rounds, dealt on a copy. The enemy shuffles by its own chance, so nothing you do changes what it draws, short of stalling or spoiling it.
// What it chooses from its hand can turn on what you do, so the rounds ahead are dealt again at the start of every round.
function foresee(S, n) { const C = clone(S), out = []; for (let r = 0; r < n; r++) { const f = C.fight.foe; C.fight.round++; putBack(f); f.stalled = false; f.shown = []; reveal(C); out.push(f.shown.map(c => c.id)); } return out; }
// the same, and what you were shown is Known from then on
function look(S, n) { const out = foresee(S, n), id = S.fight.foe.id, l = (S.seen = S.seen || {})[id] = S.seen[id] || []; for (const c of out.flat()) if (!l.includes(c)) l.push(c); return out; }
// the shown cards go back: a drawn one to the enemy's deck, and the first card of a Stalled round is owed for the next
function putBack(f) { f.discard.push(...f.shown.filter(c => !c.forced).map(c => ({ uid: c.uid, id: c.id }))); if (f.stalled) { const l = f.shown.filter(c => !c.gone && !c.acted).map(c => c.id); setNext(f, l.filter((id, i) => !i || stays(id)).concat(f.shown.filter(c => c.late).map(c => c.id))); } }

// ---- the ends of a fight ----
// An enemy that can break gives up when it stands at its breaking point or below: its own number and your Fear on it, never more than half of what it began with.
// At 0 it is slain. So an enemy that breaks is slain only by a loss that takes it from above the breaking point to 0 at once.
const canPay = f => Math.max(0, f.body - (f.body <= breaksAt(f) ? 0 : breaksAt(f)) - 1);   // the most Health an enemy pays for a card of its own: it neither breaks nor kills itself
// brokeAt: the Health at which a card broke it. Fear raises the point by 1 each, up to 60% of the Health the enemy started with (RULES.fearUpTo). breakAt of the data is the point at level 0: it grows with the enemy's Health (begin)
function breaksAt(f) { return f.breakAt > 0 && !f.stands ? Math.max(f.brokeAt || 0, Math.min(f.breakAt, f.max), Math.min(Math.floor(f.max * RULES.fearUpTo), f.breakAt + f.fear)) : 0; }
function fallen(f) { if (f.body <= 0) return 'slain'; return f.body <= breaksAt(f) ? 'broke' : null; }
// The enemy breaks at the moment it stands at its breaking point or below, also in the middle of your round, and the fight goes on (see A BROKEN ENEMY).
// check is asked after everything that moves Health or Fear. foe.broke is the round in which the enemy broke; healed above the point it is 0 again.
function check(S) { const F = S.fight, f = F.foe; if (F.done) return; if (S.me.body <= 0 && !F.whatIf) return finish(S, 'dead'); if (f.body <= 0) return finish(S, 'slain'); const low = fallen(f) === 'broke';
  if (low && !f.broke) { f.broke = F.round; f.brokeOnce = f.brokeOnce || F.round; if (temperOf(f) !== 'stand') setNext(f, []); say(S, 'breaks', { temper: temperOf(f) }); } else if (!low && f.broke) { f.broke = 0; f.brokeAt = 0; say(S, 'steady', {}); } }
function close(S) { const F = S.fight; F.closing = true; F.turn.odds = (flight(S) || {}).chance || 0; check(S); if (!F.done) settle(S); }
function finish(S, how) { const F = S.fight; F.done = how; say(S, 'end', { how }); if ((how === 'slain' || how === 'broke') && F.pw.ledger && F.paid) { const n = Math.min(F.paid, S.me.max - S.me.body); S.me.body += n; say(S, 'heal', { who: 'me', n }); } if (F.attr0) S.me.attr = F.attr0; if (how === 'slain') (S.slain = S.slain || {})[F.foe.id] = true; else if (how === 'broke') S.letgo = (S.letgo || 0) + 1; if (how === 'broke' && F.pw.tell) S.tale = Math.floor(F.foe.fear * F.pw.tell); if (how !== 'dead' && how !== 'left') { S.met = S.met || {}; S.met[F.foe.id] = true; } }

// ---- your cards ----
const inText = n => String(n).replace(/^The /, 'the ');   // a name in the middle of a sentence
function give(S, id, lasting, why) { const F = S.fight, from = why ? { from: why } : null; if (lasting) S.me.deck.push(Object.assign({ id }, from)); F.discard.push(Object.assign({ uid: F.uid++, id }, from)); /* why: origins.js */ say(S, 'burden', { id, lasting: !!lasting }); }
function take(S, c) { const F = S.fight; c.held = 0; F.hand.push(c); say(S, 'draw', { uid: c.uid }); const K = def(c); if (K.onDraw) run(S, 'me', c, K.onDraw); }
// When the draw pile is empty the discard pile is shuffled into it, except for the cards played this round: free cards that draw could otherwise go round without end.
function draw(S, n) { const F = S.fight; for (let i = 0; i < n; i++) { if (!F.draw.length) { const back = F.discard.filter(c => c.playedIn !== F.round); if (!back.length) break; F.discard = F.discard.filter(c => c.playedIn === F.round); F.draw = shuffle(S, back); say(S, 'shuffle', {}); } take(S, F.draw.pop()); }
  // cards thrown away by what was drawn go once the draw is done, so that the order of the draw does not matter; a burden is never the one to go
  while (F.toss > 0) { F.toss--; const l = F.hand.filter(k => def(k).type !== 'burden'); if (!l.length) { F.toss = 0; break; } const k = pick(S, l); F.hand.splice(F.hand.indexOf(k), 1); F.discard.push(k); say(S, 'discarded', { id: k.id }); } }
function cost(S, c) { const F = S.fight, K = def(c); if (K.cost == null) return null; let x = K.cost; if (K.cheaper && test(S, K.cheaper[0], 'me')) x = K.cheaper[1]; if (K.type === 'attack' && !F.turn.attacks) x -= F.pw.firstAttack || 0; if (K.type === 'companion' && !F.turn.companions) x -= F.pw.firstCompanion || 0; if (!F.turn.played && F.turn.tax) x += F.turn.tax; if (K.costAll) x = Math.max(x, F.turn.effort); return Math.max(0, x); }
// Whether a card in your hand states a condition that holds right now, so that the screen can light the card up: an "if" whose better part will happen, or a lower cost that applies.
// It answers from what is known before the card is played. A condition that only the card's own blow can decide (whether it reaches Health) lights up only if an earlier card has already settled it.
function lit(c, S) { const F = S.fight; if (!F || F.done || !F.turn) return false; const K = def(c); if (K.cost == null) return false;
  const ok = q => { if (q === 'lastCard') return F.hand.length === 1 && F.hand[0].uid === c.uid; try { return !!test(S, q, 'me'); } catch (e) { return false; } };
  const go = l => (l || []).some(e => e[0] === 'steel' ? S.me.nerve >= e[1] : e[0] === 'if' && ((e[2] && e[2].length ? ok(e[1]) : !ok(e[1]) && !!(e[3] && e[3].length)) || go(ok(e[1]) ? e[2] : e[3])));
  return !!(K.cheaper && ok(K.cheaper[0])) || go(K.fx); }
const tollOn = (S, K) => K.type === 'attack' ? S.fight.turn.toll || 0 : 0;   // the Nerve this card costs beside its Effort
function refusal(S, c) { const F = S.fight, K = def(c); if (!F || F.done) return 'No fight is under way.'; if (F.ask) return 'Choose first.'; if (F.turn.played >= term(S, 'maxPlays', 99)) return `No more than ${term(S, 'maxPlays')} cards a round here.`; if (K.cost == null) return K.type === 'burden' ? 'A burden cannot be played.' : 'It works by staying in your hand.'; { const g = F.hand.find(k => k.uid !== c.uid && (def(k).forbids || []).some(t => has(K, t))); if (g) return `${def(g).name} is in your hand.`; }
  const no = ((FOES[F.foe.id] || {}).forbids || []).find(t => has(K, t)); if (no) return `${no[0].toUpperCase() + no.slice(1)} cards cannot be played in this fight.`;   // a fight fought by rules: the enemy's data names the kind of card
  if (tollOn(S, K) > S.me.nerve) return `Your first attack card this round also costs ${tollOn(S, K)} Nerve.`;
  if (K.needs && !test(S, K.needs, 'me')) return K.needsText || 'Not now.'; const x = cost(S, c); return x > F.turn.effort ? `${K.name} costs ${x} Effort.` : null; }
function play(S, uid) { const F = S.fight; if (!F || F.done) return false; const i = F.hand.findIndex(c => c.uid === uid); if (i < 0 || refusal(S, F.hand[i])) return false; const c = F.hand[i], K = def(c), x = cost(S, c);
  F.blow = c.friend ? null : Object.assign({ id: c.id, up: !!c.up }, c.ed ? { ed: c.ed } : null);   // the card that deals the last blow, if this one does (editions.js)
  F.ev = []; F.turn.effort -= x; F.hand.splice(i, 1); say(S, 'play', { uid, id: c.id }); const T = F.turn, toll = tollOn(S, K); if (toll) { S.me.nerve -= toll; T.toll = 0; say(S, 'nerve', { n: -toll }); } if (K.type === 'attack' && F.me.bleed) { lose(S, 'me', F.me.bleed, 'bleed'); F.me.bleed = half(F.me.bleed); check(S); }
  c.paid = x; run(S, 'me', c, K.fx); if (K.type === 'companion') { if (T.twice && !F.done) { T.twice--; run(S, 'me', c, K.fx); } if (F.pw.colours) run(S, 'me', c, [['hit', F.pw.colours], ['guard', F.pw.colours]]); } delete c.paid; T.played++; if (K.type === 'companion') T.companions++; if (x >= 2) T.heavy++; if (K.type === 'attack' && K.cost >= 2) F.heavies++; if (K.type === 'curse' && term(S, 'curseHeals') && !F.done) { const f = F.foe; f.body = Math.min(f.max, f.body + term(S, 'curseHeals')); say(S, 'heal', { who: 'foe', n: term(S, 'curseHeals') }); check(S); } if (has(K, 'litany')) { F.litany += F.pw.litany2 ? 2 : 1; T.litany++; }
  if (has(K, 'foul') && F.pw.absolved) lose(S, 'me', F.pw.absolved, 'price'); else if (has(K, 'foul')) S.me.deck.forEach(k => { if (has(def(k), 'oath')) { k.was = k.id; k.id = 'broken'; delete k.up; } }), [F.hand, F.draw, F.discard].forEach(l => l.forEach(k => { if (has(def(k), 'oath')) { k.was = k.id; k.id = 'broken'; delete k.up; say(S, 'oathbroken', {}); } }));
  if (has(K, 'used')) { const j = S.me.deck.findIndex(k => k.id === c.id); if (j >= 0) S.me.deck.splice(j, 1); } else { c.playedIn = F.round; (has(K, 'once') ? F.spent : F.discard).push(c); } noteCard(S, c); spoilCheck(S); check(S); lookAgain(S); return true; }
const lookAgain = S => { const F = S.fight; if (F.ahead && F.ahead.length && !F.done) F.ahead = look(S, F.ahead.length); };   // what you did may have changed the enemy's next rounds
function choose(S, uids) { const F = S.fight, A = F && F.ask; if (!A || uids.length !== A.n) return false; F.ask = null; F.ev = []; if (A.do === 'pick') { run(S, 'me', A.card, (A.opts.find(o => o.uid === uids[0]) || A.opts[0]).fx); spoilCheck(S); check(S); lookAgain(S); return true; } for (const u of uids) { const i = F.hand.findIndex(c => c.uid === u); if (i >= 0) F.discard.push(F.hand.splice(i, 1)[0]); } return true; }
// Nerve: throw the hand away and draw as many again
function nerve(S) { const F = S.fight; if (!F || F.done || F.ask || S.me.nerve < 1 || !F.hand.length) return false; const n = F.hand.length; F.ev = []; S.me.nerve--; F.turn.nerve++; const thrown = F.hand; F.hand = []; F.discard.push(...thrown); for (const c of thrown) if (def(c).thrown) run(S, 'me', c, def(c).thrown); if (F.pw.calm) F.turn.effort += F.pw.calm; if (!F.done) draw(S, n); return true; }

const isBroken = c => c.id === 'broken' || c.id === 'brokenoath';   // Broken Oath is one card under two ids
// ---- the enemy's cards ----
// The cards prepared for next round: `next` is the first of them and `also` holds any further ones, so that two Wind-ups in one round both keep what they prepared.
const prepared = f => [f.next].concat(f.also || []).filter(Boolean);
function setNext(f, l) { f.next = l[0] || null; f.also = l.slice(1); }
const prepare = (f, id) => setNext(f, prepared(f).concat(id));
function unprepare(f, id) { const l = prepared(f), i = l.indexOf(id); if (i >= 0) l.splice(i, 1); setNext(f, l); }
const stays = id => (CARDS[id] || {}).wind === id;   // a card that prepares itself again
const windsUp = K => !!K.wind && (K.wind !== K.id || !!K.spoil);   // a Wind-up, as its text says. A card that only stays on the table (an Ally of the enemy, a card that Stays) is none
function spoil(S, k) { const F = S.fight; if (k.gone) return; k.gone = true; unprepare(F.foe, def(k).wind); say(S, 'spoiled', { id: k.id }); }
// the Health an enemy must lose in one round for its Wind-up to be cancelled: what its card says, and 1 more for every RULES.spoilEvery levels it has
function spoilAt(S, c) { const K = def(c), f = S && S.fight && S.fight.foe; return K.spoil ? K.spoil + (f ? Math.floor((f.lvl || 0) / RULES.spoilEvery) : 0) : 0; }
function spoilCheck(S) { const F = S.fight; for (const k of F.foe.shown) { const K = def(k); if (K.wind && K.spoil && !k.gone && F.foe.lostNow >= spoilAt(S, k)) spoil(S, k); } }
// ---- Stance, Falters, Stays: the first three rules of design/cards/next ----
// Stance. A card of yours may carry `stance`: effects that happen when you end the round, before the enemy's cards, if that card is the last card you played in the round.
// F.line is what you played this round: { round, cards: [{ uid, id, up }] in the order played, attacks, guards: how many of them were attack cards and Guard cards }.
// F.stood says how the last ended round ended: { round, n: how many Stance effects happened }. F.stances counts them over the fight.
const lineOf = S => { const F = S.fight; return F.line && F.line.round === F.round ? F.line : { round: F.round, cards: [], attacks: 0, guards: 0 }; };
function noteCard(S, c) { const F = S.fight, L = F.line = lineOf(S), K = def(c); L.cards.push({ uid: c.uid, id: c.id, up: c.up }); if (K.type === 'attack') L.attacks++; if (K.type === 'guard') L.guards++; untilCheck(S); }
// the cards whose Stance effect happens if the round ends now: the last card you played, if it has one (the last 2 cards under Grimbald's Two Guards: the power stance2 holds how many cards count)
function standing(S) { const F = S.fight; if (!F || !F.turn) return []; return lineOf(S).cards.slice(-Math.max(1, F.pw.stance2 || 1)).filter(c => def(c).stance); }
function stand(S) { const F = S.fight, f = F.foe, since = f.since = f.since || {}; F.stood = { round: F.round, n: 0 };
  for (const c of standing(S)) { if (F.done) return; say(S, 'stance', { uid: c.uid, id: c.id }); run(S, 'me', c, def(c).stance); F.stood.n++; F.stances = (F.stances || 0) + 1; if (F.pw.habit && !F.done) { OPS.guard(S, 'me', c, F.pw.habit); F.nx.draw += F.pw.habitDraw || 0; } }
  // since when each card that Stays has stayed: counted from the round it was first shown, and forgotten once it is gone
  for (const id of Object.keys(since)) if (!f.shown.some(k => k.id === id && !k.gone)) delete since[id]; for (const k of f.shown) if (def(k).until && !k.gone && since[k.id] == null) since[k.id] = F.round; }
// what a Stance of yours does to the enemy's first attack of the round: it deals no damage (`firstOff`), or it lands on the enemy (`reflect`, and then null comes back)
function stanceMeets(S, c, x) { const F = S.fight, f = F.foe; if (F.turn.firstOff) { F.turn.firstOff = false; return 0; } if (!F.turn.reflect) return x; F.turn.reflect = false; x = Math.max(0, x);
  const g = Math.min(f.guard, x); f.guard -= g; say(S, 'hit', { who: 'me', n: x, guard: g, body: x - g, card: c ? def(c).name : null, uid: null, back: true }); lose(S, 'foe', x - g, 'blow'); check(S); return null; }
// Falters. An enemy's attack card may carry `falter`: a number. Once the enemy has lost that much Health in the round, each attack of that card deals half, rounded down.
// The halving comes first: what your cards take off the enemy's attacks is taken off the halved number.
const faltered = (S, c) => { const K = CARDS[typeof c === 'string' ? c : (c || {}).id]; return !!(K && K.falter && S && S.fight) && S.fight.foe.lostNow >= K.falter; };
const falterOf = (S, c, x) => faltered(S, c) ? Math.floor(Math.max(0, x) / 2) : x;
// Stays until. A card of the enemy that prepares itself again (wind: its own id) may carry `until`: what you must do within one round to stop it,
// { attackCards: n } or { guardCards: n }. It is asked after every card you play. A stopped card is gone at once: it does nothing more this round and is not prepared again.
function untilCheck(S) { const F = S.fight; for (const k of F.foe.shown) { const K = def(k); if (K.until && !k.gone && test(S, K.until, 'me')) { if (F.foe.since) delete F.foe.since[k.id]; spoil(S, k); } } }
Object.assign(COUNT, { attackCards: S => lineOf(S).attacks, guardCards: S => lineOf(S).guards, stances: S => S.fight.stances || 0,
  // the rounds an enemy's card has stayed before this one
  stayed: (S, a, c) => { const s = S.fight.foe.since || {}, id = c && c.id; return id != null && s[id] != null ? Math.max(0, S.fight.round - s[id]) : 0; } });
Object.assign(ASK, { stoodLast: S => { const s = S.fight.stood; return !!s && s.n > 0 && s.round === S.fight.round - 1; } });
// the enemy deals more this round (the price of a Stance): taken from the same pool that "deals less" fills
OPS.more = function (S, a, c, n) { S.fight.turn.cut -= num(S, n, a, c); say(S, 'stronger', { n: num(S, n, a, c), round: true }); };
// For the screens. stance(S): the Stance as the round stands, { last: the last card you played or null, cards: [{ uid, id, up, on }] whose Stance effect happens if the round ends
// now (on: false where its condition does not hold), guard, cut: the Guard it gives and what it takes off the enemy's attacks (less than 0: the enemy deals more), off, back: the enemy's first attack deals nothing, or is turned on the enemy }.
function stance(S) { const F = S.fight; if (!F || !F.turn || F.done) return null; const L = lineOf(S), last = L.cards[L.cards.length - 1] || null;
  const on = fx => (fx || []).some(e => e[0] !== 'if' || ((() => { try { return test(S, e[1], 'me'); } catch (x) { return false; } })() ? on(e[2]) : on(e[3])));
  const cards = standing(S).map(c => ({ uid: c.uid, id: c.id, up: c.up, on: on(def(c).stance) })), C = clone(S), G = C.fight; G.ev = []; if (cards.length) stand(C);
  return { last, cards, guard: G.me.guard - F.me.guard, cut: (G.turn.cut || 0) - (F.turn.cut || 0), off: !!G.turn.firstOff, back: !!G.turn.reflect,
    // and what else it does: Health the enemy loses, Weakened, and what it gives next round (your first attack, Guard, cards, Effort)
    lose: Math.max(0, F.foe.body - G.foe.body), weak: G.foe.weak > F.foe.weak, once: G.nx.once - F.nx.once, guardNext: G.nx.guard - F.nx.guard, draw: G.nx.draw - F.nx.draw, effort: G.nx.effort - F.nx.effort }; }
// falters(S, c): { need, lost, on } for an enemy's card that Falters, else null. until(S, c): { what: 'attack' | 'guard', need, have, stayed } for one that Stays until you do something, else null.
function falters(S, c) { const K = def(c); return K.falter ? { need: K.falter, lost: S.fight.foe.lostNow, on: faltered(S, c) } : null; }
function until(S, c) { const K = def(c); if (!K.until) return null; const k = Object.keys(K.until)[0]; return { what: k === 'guardCards' ? 'guard' : 'attack', need: K.until[k], have: Math.min(K.until[k], COUNT[k](S, 'me')), stayed: COUNT.stayed(S, 'foe', c) }; }
// a card of the enemy is laid down: you know it from now on, its Guard and its Counter stand at once, and what it winds up is prepared
function show(S, c) { const F = S.fight, f = F.foe, K = def(c), learn = (o, id) => { const l = o[f.id] = o[f.id] || []; if (!l.includes(id)) l.push(id); }; learn(S.seen = S.seen || {}, c.id); if (c.chosen) learn(S.seenHand = S.seenHand || {}, c.id); if (!f.showed.includes(c.id)) f.showed.push(c.id);
  if (K.wind) prepare(f, K.wind); if (term(S, 'exchange')) return; if (K.counter) f.counter += K.counter; const G = (K.fx || []).filter(e => e[0] === 'guard'); if (G.length && !dulled(S)) c.stood = true; const g = counts4(K), was = f.guard; if (g) { c.laid = num(S, g, 'foe', c); if (g[1] === 'rage') f.counts = true; } run(S, 'foe', c, G); if (g) c.gave = f.guard - was; }   // stood: its Guard stands whole, also if the enemy breaks later in the round
function foeDraw(S) { const f = S.fight.foe; if (!f.draw.length) { f.draw = shuffle(f, f.discard); f.discard = []; } return f.draw.pop(); }
// ---- the enemy's chosen card ----
// An enemy may hold a few cards at hand (FOES[id].hand). Each round it plays exactly one of them by a rule the player can learn, and draws the rest of its `pace` cards from its deck.
// So no round is empty, and one card of every round can be foreseen by a player who knows the enemy. `mind` says how it chooses:
//   'gap' (the default)    an attack from its hand when none of its drawn cards attacks, otherwise the first card of its hand that does not attack
//   'cycle'                its hand in order, again and again
//   [[when, id], ..., id]  the first line whose condition holds; the last entry, a bare id, is what it plays otherwise. `when` is a key of MIND, '!key', or a list of them.
// A card prepared by a wind-up takes the place of the chosen card for that round. A card that stays in play does not: it takes the place of a drawn card, and an enemy that draws none plays it beside the chosen one.
const MIND = { drawnAttack: S => S.fight.foe.shown.some(c => !c.gone && strikes(S, c)), drawnGuard: S => S.fight.foe.shown.some(c => !c.gone && does(S, c, 'guard')), lostLast: S => S.fight.foe.lostLast > 0,
  hurt: S => S.fight.foe.body <= S.fight.foe.max / 2, youHurt: S => S.me.body <= S.me.max / 2, weak: S => S.fight.foe.weak > 0, first: S => S.fight.round === 1, odd: S => S.fight.round % 2 === 1, even: S => S.fight.round % 2 === 0, third: S => S.fight.round % 3 === 0,
  drawnWind: S => S.fight.foe.shown.some(c => !c.gone && windsUp(def(c))), youLostLast: S => S.fight.was.lost > 0, youHexed: S => S.fight.me.hex > 0, youCoin: S => S.me.coin > 0, youLong: S => S.fight.was.played >= RULES.longTurn };
const WHEN = { drawnAttack: ['another card the enemy shows that round attacks', 'no other card the enemy shows that round attacks'], drawnGuard: ['another card the enemy shows that round gives Guard', 'no other card the enemy shows that round gives Guard'],
  lostLast: ['the enemy lost Health in the round before', 'the enemy lost no Health in the round before'], hurt: ['the enemy is at half Health or less', 'the enemy is above half Health'], youHurt: ['you are at half Health or less', 'you are above half Health'],
  weak: ['the enemy is Weakened', 'the enemy is not Weakened'], first: ['it is round 1', 'it is not round 1'], odd: ['the round has an odd number (1, 3, 5, and so on)', 'the round has an even number (2, 4, 6, and so on)'], even: ['the round has an even number (2, 4, 6, and so on)', 'the round has an odd number (1, 3, 5, and so on)'],
  third: ['the number of the round can be divided by 3 (3, 6, 9, and so on)', 'the number of the round cannot be divided by 3'],
  drawnWind: ['another card the enemy shows that round is a Wind-up', 'no other card the enemy shows that round is a Wind-up'], youLostLast: ['you lost Health in the round before', 'you lost no Health in the round before'],
  youHexed: ['you have Hex', 'you have no Hex'], youCoin: ['you have coin', 'you have no coin'], youLong: [`you played ${RULES.longTurn} or more cards in the round before`, `you played ${RULES.longTurn - 1} or fewer cards in the round before`] };
// ---- added with the third lot of enemies (design/cards/more-foes.md). New lines only: three counters, one condition for a rule of choice, one condition for a card, two effects ----
COUNT.lostBefore = S => S.fight.foe.lostLast;   // the Health the enemy lost in the round before (Given Back)
COUNT.fallen = S => { const f = S.fight.foe; return f.band ? Math.max(0, Math.ceil(f.max / f.band) - COUNT.men(S)) : 0; };   // the members of a band that no longer stand (They Get Up Again)
COUNT.landed = S => S.fight.foe.landed;   // the Health the enemy's attacks have taken from you so far this round. For a condition, not for a number: before the round ends it is 0, and a number would show that (It Drinks)
COUNT.inHand = (S, a, c) => S.fight.hand.filter(k => !c || k.uid !== c.uid).length;   // the cards in your hand: at the end of a round those you did not play, for your own card those beside it, before and after you play it (The Cold Gets In)
COUNT.laid = (S, a) => { const f = S.fight.foe; return Math.max(0, f.hex) + Math.max(0, f.fear) + (a === 'foe' ? 0 : Math.max(0, f.bleed)); };   // the Hex and Fear on the enemy, and on a card of yours its Bleed too. An enemy pays its Bleed and halves it as it attacks, so its own card does not count it (Entered Against You)
MIND.youNerve = S => S.me.nerve > 0; WHEN.youNerve = ['you have Nerve', 'you have no Nerve'];   // a rule of choice may ask whether you have Nerve (the Confessor)
ASK.answerChanged = S => (S.fight.foe.rage > 0) !== (S.fight.turn.attacks > 0);   // the enemy wrote down in its Rage whether you attacked last round, and this round you do the other thing (Asked Again)
OPS.wage = (S, a, c, n) => { const f = S.fight.foe; f.took = Math.max(0, (f.took || 0) - num(S, n, a, c)); };   // n of the coin the enemy has taken is pay and not loot: slaying the enemy does not bring it back. Written after ['coin', -n], which takes it and which the screen shows (The Arrears)
OPS.quail = (S, a, c, n) => { const f = S.fight.foe, x = num(S, n, a, c); f.fear += x; say(S, 'fear', { who: 'foe', n: x }); check(S); };   // Fear an enemy lays on itself: the number as written, nothing of yours added (Hoar Field)
const minds = (S, q) => Array.isArray(q) ? q.every(x => minds(S, x)) : q[0] === '!' ? !MIND[q.slice(1)](S) : MIND[q](S);
const LENT = {};   // EXPANSION 4F: { [enemy]: the plan it follows in the fight at hand } (terms.plan)
const planOf = id => RULES.plans && (LENT[id] /* EXPANSION 4F */ || (FOES[id] || {}).script) || null;   // the enemy's plan, where it has one (see THE PLAN OF AN ENEMY below). It then draws nothing, chooses nothing, and has no cards at hand
const handOf = id => planOf(id) ? [] : ((FOES[id] || {}).hand || []).filter(c => CARDS[c]);
function chooseCard(S) { const f = S.fight.foe, H = handOf(f.id); if (!H.length) return null; const m = (FOES[f.id] || {}).mind || 'gap';
  if (m === 'cycle') return H[f.turnOf++ % H.length];
  if (m === 'gap') { const at = H.find(id => hits(id)), other = H.find(id => !hits(id)); return MIND.drawnAttack(S) ? other || at : at || other; }
  for (const r of m) { if (r === 'cycle') return H[f.turnOf++ % H.length]; if (typeof r === 'string') return r; if (minds(S, r[0])) return r[1]; } return H[0]; }   // a list may end in 'cycle': exceptions first, and otherwise the hand in its order, which waits while an exception is played
// No round of defence alone. An enemy that shows other cards beside its chosen card has seen them before it chooses: where every one of them only defends
// (it gives Guard, with or without Counter, and nothing else), the enemy does not choose a card that only defends as well. It plays the first attack of its hand
// in its place, or else the first card of its hand that does more. An enemy that plays 1 card a round keeps its rule: there the card is the round.
const defends = c => { const K = def(c), flat = l => (l || []).flatMap(e => FORKS.has(e[0]) ? flat(e[2]).concat(flat(e[3])) : [e[0]]), o = flat(K.fx); return !K.wind && K.type !== 'burden' && o.length > 0 && o.every(x => x === 'guard'); };
const guardSwap = id => { const H = handOf(id), M = H.filter(c => !defends(c)); return M.length < H.length ? M.find(c => hits(c)) || M[0] || null : null; };   // the card it plays instead, where its hand holds both kinds
function notDefenceAlone(S, id) { const f = S.fight.foe, to = guardSwap(f.id), there = f.shown.filter(c => !c.gone); if (!id || !to || !defends(id) || !there.length || !there.every(defends)) return id; return stays(to) && f.shown.some(c => c.id === to) ? id : to; }
// the same rule in plain words, for the screens: { hand: [ids], how, lines: [sentences] }. Made from the rule itself, so that the words cannot say something else than the code does.
// The first line says how many cards of a round are chosen and where the others come from. The rule follows, and then what else there is to know: a deck that joins later, and what a Wind-up does to the choice.
const WHERE = x => x === .5 ? 'half Health' : `${Math.round(x * 100)}% of the enemy’s full Health`;
function mind(id) { const H = handOf(id); if (!H.length) return null; const D = FOES[id] || {}, m = D.mind || 'gap', nm = c => CARDS[c].name, deck = (D.deck || []).length > 0, one = (D.pace || 1) === 1;
  const lines = [one ? 'Each round the enemy plays 1 of these cards by choice, and no other card.' : 'Each round the enemy plays 1 of these cards by choice, and draws the other cards of the round from the deck.'];
  const says = q => (Array.isArray(q) ? q : [q]).map(x => x[0] === '!' ? WHEN[x.slice(1)][1] : WHEN[x][0]).join(' and ');
  if (m === 'cycle') lines.push(H.length > 1 ? `The enemy plays them in this order, again and again: ${H.map(nm).join(', ')}.` : `The enemy plays ${nm(H[0])} every round.`);
  else if (m === 'gap') { const at = H.find(c => hits(c)), other = H.find(c => !hits(c)); lines.push(at && other ? `The enemy plays ${nm(at)} when ${WHEN.drawnAttack[1]}, and ${nm(other)} otherwise.` : `The enemy plays ${nm(at || other)} every round.`); }
  else { const rows = []; for (const r of m) { const last = rows[rows.length - 1]; if (typeof r === 'string') rows.push({ id: r }); else if (last && last.id === r[1]) last.when.push(says(r[0])); else rows.push({ id: r[1], when: [says(r[0])] }); }   // the first line that fits counts, so every line after it says "Otherwise"
    rows.forEach((r, i) => lines.push(r.id === 'cycle' ? `Otherwise the enemy plays its cards in this order, again and again: ${H.map(nm).join(', ')}. The order waits in a round in which another line of this rule is followed.` : !r.when ? `Otherwise the enemy plays ${nm(r.id)}.` : `${i ? 'Otherwise the' : 'The'} enemy plays ${nm(r.id)} when ${r.when.join(', and also when ')}.`)); }
  { const to = guardSwap(id), drawsNow = !one, drawsLater = one && deck && (D.paceAt || (D.turnAt && (D.turnFx || []).some(e => e[0] === 'pace' && e[1] > 0)));   // said only where the enemy can show a card beside the chosen one
    if (to && (drawsNow || drawsLater)) lines.push(`The enemy does not spend a whole round on defence: when every other card the enemy shows that round gives nothing but Guard or Counter, the enemy plays ${nm(to)} in place of ${H.filter(defends).map(nm).join(' or ')}.`); }
  const more = one ? 'also draws 1 card from the deck each round' : 'draws 1 card more from the deck each round'; if (deck && D.paceAt) lines.push(`If the enemy’s level is ${D.paceAt} or higher, the enemy ${more}.`);
  if (deck && D.turnAt && (D.turnFx || []).some(e => e[0] === 'pace' && e[1] > 0)) lines.push(`Once the enemy has fallen to ${WHERE(D.turnAt)} or less, the enemy ${more} for the rest of the fight.`);
  const all = H.concat(deck ? D.deck.map(d => d[0]) : [], deck ? (D.adds || []).map(a => a[1]) : []).filter(c => CARDS[c] && CARDS[c].wind); if (all.some(c => !stays(c))) lines.push('A card that a Wind-up prepared is played in place of the chosen card.');
  for (const c of new Set(all.filter(stays))) lines.push(`While ${nm(c)} stays in play, the enemy plays that card as well as the chosen card.`); return { hand: H, how: typeof m === 'string' ? m : 'rules', lines }; }
// what you know of the cards it has at hand: every one once you have fought it before, and otherwise only the ones it has shown
function atHand(S) { const f = S.fight.foe, seen = (S.seenHand || {})[f.id] || [], all = !!(S.met && S.met[f.id] && !f.fresh); return handOf(f.id).map(id => all || seen.includes(id) ? id : null); }
function reveal(S) { const F = S.fight, f = F.foe, came = prepared(f); f.shown = []; setNext(f, []); let slot = handOf(f.id).length > 0; for (const id of came) { f.shown.push({ uid: F.uid++, id, forced: true }); if (!stays(id)) slot = false; }
  const top = f.pace - (slot ? 1 : 0); while (f.shown.length < top && (f.draw.length || f.discard.length)) { const c = foeDraw(S); f.shown.push(c); }
  if (slot) { let id = chooseCard(S); if (stays(id) && f.shown.some(c => c.id === id)) id = handOf(f.id).find(x => x !== id) || null; id = notDefenceAlone(S, id); if (id) f.shown.unshift({ uid: F.uid++, id, forced: true, chosen: true }); }
  layDown(S); }
// the cards of the round lie on the table: a round of blanks is filled, last round's Guard falls, and every card is shown
function layDown(S) { const F = S.fight, f = F.foe;
  // No enemy does nothing for a whole round: where every card it would show is a blank (a Stumble, a Wound), it also plays its plainest attack. Each enemy names that card.
  if (f.shown.length && f.shown.every(c => def(c).type === 'burden')) { const p = (FOES[f.id] || {}).plain; if (p && CARDS[p] && CARDS[p].type !== 'burden') f.shown.push({ uid: F.uid++, id: p, forced: true }); }
  if (f.keep) f.guardFrom = f.guard ? [{ from: 'Kept from the round before', n: f.guard }] : []; else { f.guard = 0; f.guardFrom = []; } f.counter = 0;
  for (const c of f.shown) show(S, c); say(S, 'reveal', { ids: f.shown.map(c => c.id) }); }
// what you know of its deck: every card once you have fought it before, and otherwise only the ones it has shown
function known(S) { const f = S.fight.foe, seen = (S.seen || {})[f.id] || [], all = !!(S.met && S.met[f.id] && !f.fresh), n = {}; for (const id of f.list) n[id] = (n[id] || 0) + 1;
  return Object.keys(n).map(id => { const hide = def(id).hidden && !seen.includes(id); return (all && !hide) || seen.includes(id) ? { id, n: n[id] } : { id: null, n: n[id] }; }).sort((a, b) => !a.id - !b.id); }

// what an enemy's data adds to every attack of it, or takes off: one number, or a list of [from level, number] of which the last that applies counts.
// It pays for a card more each round. It is part of the enemy as you meet it, so the numbers on its cards count it unmarked, and it is kept apart from `bonus`, which is what changes in the fight.
function byLevel(m, lvl, none) { if (!Array.isArray(m)) return m == null ? none : m; let x = none; for (const [at, n] of m) if (lvl >= at) x = n; return x; }
function hitModAt(D, lvl) { return byLevel(D.hitMod, lvl, 0); }
// In the Gauntlet the enemies of the later stretches are tougher beside their level: from stretch RULES.late.from on, each stretch adds to the Health of every enemy and lowers its breaking point (down to RULES.late.least of what it would be)
RULES.late = { from: 4, health: .05, breaks: .08, least: .4 };
function lateOf(S) { const n = S.g ? Math.max(0, (S.g.n || 1) - RULES.late.from + 1) : 0; return { n, health: 1 + n * RULES.late.health, breaks: Math.max(RULES.late.least, 1 - n * RULES.late.breaks) }; }
function begin(S, id, lvl, terms) { const late = lateOf(S); if (RULES.exchange) terms = Object.assign({}, terms, { exchange: true }); const D = FOES[id]; if (!D) throw new Error('No such enemy: ' + id); lvl = lvl || 0; const b = Math.round((D.body[0] + D.body[1] * lvl) * late.health * (planOf(id) ? byLevel(planOf(id).tough, planLevel(id, lvl, (terms || {}).pace), 1) : 1)) + S.me.deck.reduce((t, c) => t + (def(c).foeHealth || 0), 0), told = (D.natures || []).some(n => n === 'dead' || n === 'fearless') ? 0 : S.tale || 0, plan = planOf(id), list = plan ? planCards(id, lvl, (terms || {}).pace) : D.deck.flatMap(([c, n]) => Array(n || 1).fill(c)); if (!plan) for (const [at, c, n] of D.adds || []) if (lvl >= at && CARDS[c]) list.push(...Array(n || 1).fill(c));   // cards that join its deck from a level on
  const T = terms || {}; if (T.extraBody && T.body == null) T.max = T.body = b + T.extraBody; if (T.deck) list.push(...T.deck);
  const F = S.fight = { heavies: 0, me: { guard: T.guard || 0, keep: false, hex: 0, bleed: 0, weak: 0, weakBy: RULES.weak }, round: 0, turn: null, nx: { effort: 0, draw: 0, guard: 0, once: 0, cut: 0, toll: 0 }, pw: { edge: 0 }, was: { lost: 0, attacked: false, played: 0 }, doom: [], litany: 0, guardPlayed: 0,
    draw: [], hand: [], discard: [], spent: [], ev: [], done: null, ask: null, uid: 1, terms: terms || null,
    foe: { id, lvl, name: D.name, body: T.body != null ? T.body : b, max: T.max || b, guard: 0, hex: T.hex || 0, bleed: 0, fear: (T.fear || 0) + told, weak: 0, weakBy: RULES.weak, armour: D.armour || 0, natures: D.natures || [], band: D.band ? Math.ceil(b / D.band) : 0, plural: !!(D.plural || D.band), breakAt: T.noBreak ? 0 : Math.round((D.breakAt || 0) * late.breaks * b / Math.max(1, D.body[0])) + (D.breakAt || T.breakMore ? T.breakMore || 0 : 0), pace: plan ? planMore(id, lvl, (terms || {}).pace) : (D.pace || 1) + (D.paceAt && lvl >= D.paceAt ? 1 : 0), bonus: (D.grow == null ? 1 : D.grow) * lvl + (T.extraHit || 0), hitMod: (plan ? byLevel(plan.hit, planLevel(id, lvl, (terms || {}).pace), 0) : hitModAt(D, lvl)) + (T.exchange ? byLevel(RULES.exchangeHit, lvl, 0) : 0), mod0: (plan ? byLevel(plan.hit, planLevel(id, lvl, (terms || {}).pace), 0) : hitModAt(D, lvl)) + (T.exchange ? byLevel(RULES.exchangeHit, lvl, 0) : 0), rage: 0, counter: 0, stalled: false, lostNow: 0, lostLast: 0, turnOf: 0, landed: 0, next: null, also: [], shown: [], showed: [], list, draw: [], discard: [], seed: Math.floor(rand(S) * 2147483647) } };
  F.luck = (Math.imul(F.foe.seed ^ 0x5bd1e995, 0x2c1b3c6d) >>> 0) / 4294967296;   // the lot of this fight, from 0 to 1: whether the enemy carries its trophy (run.js, trophyOf). Cast as the fight begins, so that the screen can say it
  F.foe.draw = shuffle(F.foe, list.map(c => ({ uid: F.uid++, id: c }))); if (D.opens) { const i = F.foe.draw.findIndex(c => c.id === D.opens); if (i >= 0) F.foe.draw.push(F.foe.draw.splice(i, 1)[0]); }
  if (T.wounds) { const f = F.foe; f.body = Math.max(Math.ceil(f.max * .3), breaksAt(f) + 1, f.body - T.wounds); }   // the Hunt of the Gauntlet: never so many wounds that the fight is over before it begins
  if (T.piles) Object.assign(F, lay(S, T.piles)); else { F.draw = shuffle(S, S.me.deck.map(c => Object.assign({ uid: F.uid++, id: c.id, up: c.up, hold: c.hold }, c.ed ? { ed: c.ed } : null, c.from ? { from: c.from, at: c.at } : null))); for (const c of F.draw.filter(c => has(def(c), 'opening'))) { F.draw.splice(F.draw.indexOf(c), 1); F.hand.push(c); } }
  for (const id of T.startHand || []) { const i = F.draw.findIndex(c => c.id === id); if (i >= 0) F.hand.push(F.draw.splice(i, 1)[0]); }
  delete S.tale; if (T.ring) F.attr0 = Object.assign({}, S.me.attr); F.me.keep = !!T.guard; nextRound(S); return F; }
function nextRound(S) { const F = S.fight, N = F.nx, k = S.me.kit || {}; F.round++; F.guardPlayed = 0; F.foe.lostLast = F.foe.lostNow; F.foe.lostNow = 0; F.foe.landed = 0; F.foe.stalled = false;
  F.turn = { effort: Math.max(0, RULES.effort + N.effort + (F.round === 1 ? k.first || 0 : 0)), attacks: 0, played: 0, companions: 0, heavy: 0, litany: 0, nerve: 0, reached: 0, lost: 0, edge: 0, once: N.once, guardOnce: 0, cut: N.cut, cap: null, toll: N.toll || 0 };
  if (!F.me.keep && !F.pw.keep) F.me.guard = 0; F.me.guardFrom = F.me.guard ? [{ from: 'Kept from the round before', n: F.me.guard }] : []; F.me.keep = false;
  for (const [from, n] of [['A card you played the round before', N.guard], ['Your gear', k.ward || 0], ['A card of yours that stays in play', F.pw.guard || 0], ['A rule of this fight', term(S, 'roundGuard', 0)]]) if (n) { F.me.guard += n; guardCame(S, 'me', from, n); } if (F.attr0 && F.round > 1) { const a = Object.assign({}, S.me.attr); ATTR.forEach((x, i) => { S.me.attr[ATTR[(i + 1) % 5]] = a[x] || 0; }); } F.nx = { effort: 0, draw: 0, guard: 0, once: 0, cut: 0, toll: 0 }; if (F.round >= RULES.wearyAt && CARDS.weariness) give(S, 'weariness');
  // the cards you know before the enemy shows this round's: seen in this run, or prepared before your eyes
  F.knew = [...new Set(((S.seen || {})[F.foe.id] || []).concat(prepared(F.foe), known(S).map(c => c.id), atHand(S)).filter(Boolean))]; reveal(S); if (ASK.read(S)) { F.turn.effort += F.pw.readEffort || 0; F.turn.cut += F.pw.readCut || 0; } if (F.round === 1) F.foe.guard += term(S, 'foeGuard', 0); if (F.round <= term(S, 'idle', 0)) { F.foe.shown.forEach(c => { c.gone = true; }); setNext(F.foe, []); F.foe.guard += term(S, 'idleGuard', 0); }
  if (term(S, 'foresee') || F.pw.foresee) F.ahead = look(S, Math.max(F.pw.foresee || 0, term(S, 'foresee', 0) - F.round)); else if (F.ahead) F.ahead = F.ahead.length > 1 ? look(S, F.ahead.length - 1) : null;
  const h = term(S, 'hand', RULES.hand) + N.draw; draw(S, term(S, 'keepHand') ? Math.min(h, Math.max(0, 8 - F.hand.length)) : Math.max(0, h - F.hand.length)); }

// gauntlet: terms.pace n: the enemy draws n cards more each round, for the whole fight. Among so many cards none is shown three times in one round: a card the enemy already drew this round
// gauntlet: (twice, or once where it is at hand too and may still be chosen) goes back under another one of its deck. The lines above stay as they are; without the term nothing here does anything.
{ const shows = reveal, draws = foeDraw, enough = (f, c) => f.shown.filter(x => x.id === c.id).length >= (handOf(f.id).includes(c.id) ? 1 : 2);   // gauntlet:
  reveal = function (S) { const f = S.fight.foe, n = term(S, 'pace', 0); if (n && !f.paced) { f.paced = true; f.pace += n; } return shows(S); };   // gauntlet:
  foeDraw = function (S) { const f = S.fight.foe, c = draws(S); if (!term(S, 'pace', 0) || !c || !enough(f, c)) return c; for (const l of [f.draw, f.discard]) for (let i = l.length - 1; i >= 0; i--) if (!enough(f, l[i])) { const d = l[i]; l[i] = c; return d; } return c; }; }   // gauntlet:

// ==== THE PLAN OF AN ENEMY ====
// Every enemy of the game has a plan, written by hand in design/cards/foe-scripts.js: FOES[id].script. It draws no cards. Each round is a row of cards that belong together, and the rows come in their order.
//   script: { turn: [row, ..],  the rounds in their order, again and again      open: [row, ..]  the first rounds, played once
//             hurt: [row, ..],  the rounds from the moment the enemy has fallen to `turnAt` of its Health (a half), again and again
//             late: { from, rows },  the rounds from round `from` of the fight on, again and again, while the enemy is not hurt: what it has for a slow fight
//             rise: [round, ..],  from each of these rounds on the enemy plays 1 card more a round, for the rest of the fight
//             more: [id, ..],   the cards added where the enemy plays more cards a round (planMoreOf says which comes first)
//             hit: n | [[from level, n], ..]  what every attack of it deals more or less, and
//             tough: n | [[from level, n], ..]  its Health as a share of what its data says: both set by design/cards/tune-foes.js }
//   row: [id | [id, id, ..] | { if, then, else } | { grow: [x, x, ..] }, ..]  the cards from left to right. Of a list in a row one card is played, by chance. The third form asks a question of MIND ('!' before it: the opposite), and plays the one card or the other, or none.
//        The fourth is one place of the row over time: its first entry the first time the enemy plays its circle of rows, the second the second time, the last from then on. An entry that is null is no card yet.
// A card that a Wind-up prepared takes the place of the first attack of its row, so a cancelled Wind-up leaves that ordinary attack. A card that Stays lies beside the row.
// foe.pace counts the cards more than its rows hold: by its level (RULES.moreAt, one step for each level in the list of its role), by the terms of the fight (terms.pace), by `rise`, and by the enemy's own cards.
// By its level alone no round of an enemy comes to more than RULES.stepCards of its role. No round holds more than RULES.foeCards.
// Whatever grows is said when it happens: foe.grew is { round, pace, cards, late } for the round in which it does, with an event 'grew', and foe.risen counts the cards a round the enemy has gained in this fight.
// foe.joins are cards that came to the enemy in the fight (a Stumble): each takes the place of one card of the next round. terms.deck are cards it holds as well: one of them comes beside the row every third round.
const roleOf = id => (FOES[id] || {}).role || 'ordinary';
function planStep(id, lvl) { return (RULES.moreAt[roleOf(id)] || RULES.moreAt.ordinary).filter(at => lvl >= at).length; }   // the cards more a round by its level alone
// the level whose numbers (hit, tough) count. A second step is paid for with lighter attacks, so where the terms of the fight have already filled the rounds (2 cards more and up: the late stretches of the Gauntlet) and it adds nothing, it takes nothing off either
function planLevel(id, lvl, pace) { const at = (RULES.moreAt[roleOf(id)] || RULES.moreAt.ordinary)[1]; return at && pace >= 2 && lvl >= at ? at - 1 : lvl; }
function planMore(id, lvl, pace) { return planStep(id, lvl) + (pace || 0); }
function planRows(P) { return [].concat(P.open || [], P.turn, P.hurt || [], P.late ? P.late.rows : []); }
function planIds(x) { return typeof x === 'string' ? [x] : Array.isArray(x) ? x : x.grow ? x.grow.filter(Boolean).flatMap(planIds) : [x.then, x.else].filter(Boolean); }   // every card an entry of a row can be
const planNow = (x, pass) => x && x.grow ? x.grow[Math.min(pass, x.grow.length - 1)] : x;   // what a place of a row holds the first time round (pass 0), the second time (1), and so on
function planPick(S, x) { return typeof x === 'string' ? x : Array.isArray(x) ? x[Math.floor(rand(S.fight.foe) * x.length)] : (x.if[0] === '!' ? !MIND[x.if.slice(1)](S) : MIND[x.if](S)) ? x.then : x.else || null; }
// the next card more for a row: one that does what the row lacks (a blow, or something beside its blows), if it can be one the row does not hold yet. A card more brings a round to two blows and never to a third, unless the enemy has nothing else to add. None is laid down three times
function planMoreOf(ids, l) { const blow = id => hits({ id }), blows = ids.filter(blow).length, wants = !blows ? true : blows > 1 || blows === ids.length ? false : null, n = id => ids.filter(x => x === id).length, L = l.filter(id => n(id) < 2 && !(n(id) && CARDS[id].wind)); return L.slice().sort((a, b) => (n(a) - n(b)) * 2 + (wants == null ? 0 : (blow(b) === wants) - (blow(a) === wants)))[0] || null; }
const chainOf = id => { const out = []; for (let x = (CARDS[id] || {}).wind; x && !out.includes(x); x = (CARDS[x] || {}).wind) out.push(x); return out; };   // what a Wind-up brings, and what that brings
function planFill(ids, l, n, id, step) { const cap = RULES.stepCards[roleOf(id)] || RULES.foeCards; for (let k = 0; k < n && ids.length < RULES.foeCards; k++) { if (k < step && ids.length >= cap) continue; const id = planMoreOf(ids, l); if (!id) break; ids.push(id); } return ids; }
// the cards a round it can come to gain in the fight: by `rise`, and by a card of its own that says so (Help Comes, More Come Up, The King Wakes)
function planUp(id) { const P = planOf(id), paces = l => (l || []).some(e => Array.isArray(e) && (e[0] === 'pace' || (FORKS.has(e[0]) && (paces(e[2]) || paces(e[3]))))); return (P.rise || []).length + (planRows(P).flat().flatMap(planIds).some(c => CARDS[c] && [c, CARDS[c].wind].some(x => x && paces((CARDS[x] || {}).fx))) ? 1 : 0); }
function planCards(id, lvl, pace) { const P = planOf(id), out = [], add = c => { if (CARDS[c] && !out.includes(c)) { out.push(c); for (const x of [CARDS[c].wind, CARDS[c].ripePlays]) if (x) add(x); } }; planRows(P).flat().flatMap(planIds).forEach(add); if (planMore(id, lvl, pace) + planUp(id)) (P.more || []).flatMap(planIds).forEach(add); return out; }
// how many cards the enemy lays down in a round, [fewest, most], for the screens
function cardsAt(id, lvl, pace) { const P = planOf(id), D = FOES[id] || {}; if (!P) { const n = (D.pace || 1) + (D.paceAt && lvl >= D.paceAt ? 1 : 0) + (pace || 0); return [n, n]; } const step = planStep(id, lvl), n = step + (pace || 0), up = planUp(id);
  const some = (l, pass, least) => l.map(x => planNow(x, pass)).filter(x => x && (!least || !x.then || x.else)).map(x => planIds(x)[0]), size = (r, pass, least) => planFill(some(r, pass, least), some(P.more || [], 0, least), n + (least ? 0 : up), id, step).length, l = planRows(P); return [Math.max(1, Math.min(...l.map(r => size(r, 0, true)))), Math.max(...l.flatMap(r => [0, 1, 2].map(k => size(r, k))))]; }
{ const shows = reveal; reveal = function (S) { const F = S.fight, f = F.foe, P = planOf(f.id); if (!P) return shows(S); const came = prepared(f), open = P.open || [], lent = term(S, 'deck') || []; f.shown = []; setNext(f, []); f.discard = []; const grew = {};
    const T = brokenNow(f) && f.broke && f.broke < F.round ? ((FOES[f.id] || {}).broken || {}).rows : null; let ids;   // broken: it plays by its temper
    if (T) { const at = f.ranAt || 0, own = T.flat().flatMap(planIds); f.ranAt = at + 1; f.grew = null; ids = T[at % T.length].map(x => planPick(S, x)).filter(Boolean); for (let k = 0; k < Math.floor(f.pace / 2) && ids.length < RULES.foeCards && temperOf(f) !== 'stand'; k++) { const id = own.find(id => !ids.includes(id)); if (!id) break; ids.push(id); } if (f.pace < 0 && ids.length > 1) ids.splice(Math.max(1, ids.length + f.pace)); }
    else {
    if (P.hurt && !f.hurtAt && f.body <= f.max * ((FOES[f.id] || {}).turnAt || .5)) { f.hurtAt = F.round; f.at = 0; }
    if (P.late && !f.hurtAt && !f.lateAt && F.round >= P.late.from) { f.lateAt = F.round; f.at = 0; grew.late = true; }
    if ((P.rise || []).includes(F.round)) { f.pace++; f.risen = (f.risen || 0) + 1; grew.pace = true; }
    const L = f.hurtAt ? P.hurt : f.lateAt ? P.late.rows : P.turn, opens = !f.hurtAt && F.round <= open.length, at = opens ? 0 : f.at || 0, pass = Math.floor(at / L.length), row = opens ? open[F.round - 1] : L[at % L.length]; if (!opens) f.at = at + 1;
    if (pass && at % L.length === 0 && L.some(r => r.some(x => x.grow && x.grow.length > pass))) grew.cards = true;   // the circle begins again, and holds more than the time before
    f.grew = Object.keys(grew).length ? Object.assign({ round: F.round }, grew) : null; if (f.grew) say(S, 'grew', Object.assign({}, f.grew));
    ids = row.map(x => planNow(x, pass)).filter(Boolean).map(x => planPick(S, x)).filter(Boolean);
    { const runs = ids.filter(id => CARDS[id] && !stays(id) && chainOf(id).some(x => came.includes(x))); if (runs.length) { ids = ids.filter(id => !runs.includes(id)); planFill(ids, (P.more || []).map(x => planPick(S, x)).filter(Boolean), runs.length); } }   // a chain of Wind-ups is not begun again while it runs: another card stands there this round
    for (const id of came) if (stays(id) && !ids.includes(id)) ids.push(id);   // what lies there already counts as a card of the round before any is added
    planFill(ids, (P.more || []).map(x => planPick(S, x)).filter(Boolean), f.pace, f.id, planStep(f.id, f.lvl)); if (f.pace < 0 && ids.length > 1) ids.splice(Math.max(1, ids.length + f.pace));
    if (lent.length && F.round % 3 === 0 && ids.length < RULES.foeCards) ids.push(lent[(F.round / 3 - 1) % lent.length]);
    }
    let room = Math.max(ids.length, came.length); for (const id of came) { if (stays(id)) { if (!ids.includes(id)) { ids.push(id); room++; } continue; } const i = ids.findIndex(x => hits(x) && !came.includes(x)); if (i >= 0) ids[i] = id; else ids.unshift(id); }
    while (ids.length > Math.min(room, RULES.foeCards)) { const i = ids.findLastIndex(x => !came.includes(x)); ids.splice(i >= 0 ? i : ids.length - 1, 1); }   // a prepared card comes in place of one of the row, never on top of it
    if (!T && (f.joins || []).length) { const i = ids.findLastIndex(x => !came.includes(x) && !hits(x)), at = i >= 0 ? i : ids.length - 1; ids[at] = f.joins.shift(); }
    for (const id of ids) if (CARDS[id]) f.shown.push({ uid: F.uid++, id, forced: came.includes(id) });
    f.draw = shuffle(f, f.list.filter(id => hits(id) && !CARDS[id].wind && !ids.includes(id) && !f.list.some(w => CARDS[w].wind === id)).map(id => ({ uid: F.uid++, id })));   // what Goad brings out: an attack of the enemy it does not play this round
    layDown(S); }; }

// one card of the enemy happens. Its Guard stands already (see show), except in a round played card by card, where it comes with the card
function foeCard(S, c) { const F = S.fight, f = F.foe, K = def(c), hit = strikes(S, c, true), whole = term(S, 'exchange'), raged = counted(K) || f.rage ? f.rage : null; c.acted = true; if (whole && K.counter) f.counter += K.counter; say(S, 'foeplay', { id: c.id, uid: c.uid }); if (hit && !ranged(c)) F.turn.struck = true; if (f.bleed && hit) { lose(S, 'foe', f.bleed, 'bleed'); f.bleed = F.turn.salt ? f.bleed : Math.max(half(f.bleed), F.pw.bleedBy ? f.bleed - F.pw.bleedBy : 0); check(S); if (F.done) return; }
  if (hit && !ranged(c) && F.pw.caltrops) { lose(S, 'foe', F.pw.caltrops, 'caltrops'); check(S); if (F.done) return; } run(S, 'foe', c, whole ? K.fx : (K.fx || []).filter(e => e[0] !== 'guard')); if (raged != null) c.raged = raged; }   // raged: what it counted when it was played
// everything that happens when the round ends, up to the next one
function settle(S) { const F = S.fight, f = F.foe; stand(S); if (F.done) return; for (const c of F.hand.slice()) if (def(c).unplayed) for (let i = 0; i < (F.pw.still ? 2 : 1) && !F.done; i++) run(S, 'me', c, def(c).unplayed);
  if (!f.stalled) for (const c of f.shown) { if (F.done) return; if (!c.gone && !c.acted) foeCard(S, c); } const attacked = !!F.turn.struck;
  if (F.done) return; if (F.turn.lost >= (F.pw.scar || RULES.woundAt) && !F.turn.noWound) give(S, 'wound', true, `You lost ${F.turn.lost} Health in one round against ${inText(F.foe.name)}.`);
  for (let i = 0; f.hex && i < (F.pw.hexTwice ? 2 : 1); i++) { lose(S, 'foe', f.hex, 'hex'); check(S); if (F.done) return; } if (F.me.hex) { lose(S, 'me', F.me.hex, 'hex'); F.me.hex = Math.max(0, F.me.hex - 1); check(S); if (F.done) return; }
  for (const d of F.doom.filter(d => d.at <= F.round)) { lose(S, d.on, d.on === 'me' && !d.half ? dull(S, 'foe', d.n) : d.n, 'doom'); check(S); if (F.done) return; } F.doom = F.doom.filter(d => d.at > F.round);
  if (F.pw.punish && attacked && !F.turn.lost) { lose(S, 'foe', F.pw.punish, 'punish'); if (F.pw.punishWeak) { f.weak = Math.max(f.weak, 2); f.weakBy = RULES.weak + mods(S.me).h; } check(S); if (F.done) return; }
  if (term(S, 'allyHits') && S.me.body >= S.me.max / 2) { lose(S, 'foe', term(S, 'allyHits'), 'line'); check(S); if (F.done) return; } if (term(S, 'foeHeal') && f.body > f.max / 2) { const was = f.body; f.body = Math.min(f.max, f.body + term(S, 'foeHeal')); if (f.body > was) say(S, 'heal', { who: 'foe', n: f.body - was }); check(S); } F.was = { lost: F.turn.lost, attacked, played: F.turn.played }; }
function endRound(S) { const F = S.fight; if (!F || F.done || F.ask) return false; F.ev = []; F.blow = null; close(S); if (F.done) return true; if (runs(S)) return true; if (F.round >= term(S, 'leaveAfter', 999)) { finish(S, 'left'); return true; } const f = F.foe; if (f.weak) f.weak--; if (F.me.weak) F.me.weak--;
  putBack(f);
  const D = FOES[f.id]; if (D.turnAt && !f.turned && f.body <= f.max * D.turnAt && !(f.broke && temperOf(f) !== 'stand')) { f.turned = true; say(S, 'turned', { line: D.turnLine }); run(S, 'foe', { id: f.list[0], uid: 0 }, planOf(f.id) ? (D.turnFx || []).filter(e => e[0] !== 'pace' && e[0] !== 'addCard') : D.turnFx); }
  const keep = [], gone = [], all = term(S, 'keepHand'); for (const c of F.hand) if (all || c.hold || has(def(c), 'held')) { c.held = (c.held || 0) + 1; keep.push(c); } else gone.push(c); F.discard.push(...gone); F.hand = keep; F.closing = false; nextRound(S); return true; }
const clone = S => JSON.parse(JSON.stringify(S));
// the round as it would end now, played out on a copy: the same rules, so it cannot disagree with what happens
// What one card of the hand would do to the enemy at once, were it played now: the enemy's Guard and Health before and after. null where the card
// cannot be played now. `ask` says that the card would first ask for a choice, so what is shown is only what happens before it.
function previewPlay(S, uid) { const F0 = S.fight; if (!F0 || F0.done || F0.ask) return null; const C = clone(S); C.fight.ev = []; if (term(S, 'exchange') && term(S, 'hidden')) C.fight.terms = Object.assign({}, C.fight.terms, { exchange: false }); if (!play(C, uid)) return null; const f0 = F0.foe, f1 = C.fight.foe;
  // me: your own Health before and after the card (a card's price in Health, and what Counter takes from you for each hit)
  return { guard: [Math.max(0, f0.guard || 0), Math.max(0, f1.guard || 0)], body: [Math.max(0, f0.body), Math.max(0, f1.body)], ally: [f0.ally ? f0.ally.body : 0, f1.ally ? f1.ally.body : 0], me: [Math.max(0, S.me.body), Math.max(0, C.me.body)], counter: C.fight.ev.filter(e => e.t === 'lose' && e.who === 'me' && e.why === 'counter').reduce((n, e) => n + e.n, 0), ask: !!C.fight.ask, done: C.fight.done || null, breaks: brokenNow(f1) && !brokenNow(f0) }; }   // breaks: the enemy would break by it
const byHeal = (ev, who) => ev.reduce((n, e) => n + (e.t === 'heal' && e.who === who ? Math.max(0, e.n) : 0), 0);
const byHex = (ev, who) => ev.reduce((n, e) => n + (e.t === 'lose' && e.why === 'hex' && e.who === who ? e.n : 0), 0);
// What the enemy would lose if the round ended now, how much of it to Hex, and what it would gain by healing (`gains`): both in full, not one less the other. Hex is taken after the enemy's attacks: where those would kill you first, it is counted as if you lived (`dead`).
// What the screen shows: the round as it would end now, and where you would die in it, all the same counted to its end, as if you stood until then (`whatIf`): the enemy's
// attacks in full, and your Hex after them, which is what you have to meet. `end` still says 'dead'.
function forecast(S) { const P = preview(S); if (!P || P.end !== 'dead') return P; const C = clone(S); C.fight.whatIf = true; const Q = preview(C); return Q ? Object.assign(Q, { end: 'dead' }) : P; }
function ahead(S, P) { P = P || forecast(S); if (!P) return null; const dead = P.end === 'dead'; const gains = Math.max(P.foeHeal, -P.foeLoses), loses = Math.max(0, P.foeLoses + gains); return { loses, hex: Math.min(loses, P.foeHex), gains, dead }; }
function preview(S) { const C = clone(S), F = C.fight; if (F.done) return null; F.ev = []; const b = C.me.body, fb = F.foe.body; close(C); let shown = 0; for (const e of F.ev) if (e.t === 'hit' && e.who === 'foe') shown += e.n; return { incoming: shown, hits: F.ev.filter(e => e.t === 'hit' && e.who === 'foe').map(e => ({ card: e.card, uid: e.uid, n: e.n, guard: e.guard, ally: e.ally || 0, health: e.body })), taken: b - C.me.body, foeLoses: fb - F.foe.body, foeHex: byHex(F.ev, 'foe'), meHex: byHex(F.ev, 'me'), meWhy: F.ev.reduce((o, e) => { if (e.t === 'lose' && e.who === 'me' && e.n > 0) o[e.why] = (o[e.why] || 0) + e.n; return o; }, {}) /* what takes Health from you, by its cause (blow: attacks) */, foeHeal: byHeal(F.ev, 'foe'), meHeal: Math.max(byHeal(F.ev, 'me'), C.me.body - b), lost: Math.max(0, b - C.me.body + byHeal(F.ev, 'me')) /* what you lose, before anything you heal */, wound: F.ev.some(e => e.t === 'burden' && e.id === 'wound'), end: F.done, field: fieldFate(S, C), claim: F.ev.reduce((t, e) => t + (e.t === 'lose' && e.why === 'claim' && e.who === 'me' ? e.n : 0), 0) /* WOLFSKIN */ }; }
function yieldNow(S) { const F = S.fight; if (!F || F.done || !FOES[F.foe.id].yields || F.pw.noYield || term(S, 'noYield')) return false; F.ev = []; finish(S, 'yield'); return true; }

// ==== A BROKEN ENEMY ==== (the rule with its reasons and its measurements: design/escape/ESCAPE.md)
// An enemy breaks at the moment its Health is at its breaking point or below (check, above), also in the middle of your round. The fight goes on.
//   1. Broken, it does everything by half, rounded up: see THE HALF.          2. In the round in which it breaks it cannot get away. From the next round on it may, when the round ends: runs.
//   3. From the next round on it plays by its temper, not by its plan: FOES[id].broken = { temper, rows, spare }, written in design/cards/tempers.js (rows as in a plan; reveal reads them).
//      coward   behind its Guard        order   an attack and a Guard card        bolts   no Guard        bargains   weak cards, and a better price for being let go
//      stand    a last stand: it never gets away, nothing of it is halved, and its cards give no Guard
//   4. Healed above the point it is steady again, and its plan goes on. Broken once more, the round of warning is owed once more.
// What is kept: foe.broke (the round in which it broke, 0 while it is steady) · foe.tries (the rounds in which it tried to get away and did not) · foe.brokeAt (the Health at which a card broke it) · foe.ranAt (which row of its temper comes next)
//   turn.blocked (you have blocked its way this round) · turn.odds (the chance as it stood when you ended the round: that is what is thrown)
// The ends: 'slain' · 'broke' with F.escaped { chance, round } (it got away; own: by a card of its own) · 'broke' with F.spared (you let it go).
const TEMPERS = ['coward', 'order', 'bolts', 'bargains', 'stand'];
// The chance in 100 that it gets away, by temper, and what moves it. rise: for every round in which it has tried. least and most: the chance is never less or more, unless a card says that it cannot get away
RULES.fearUpTo = .6;
RULES.flight = { base: { coward: 75, order: 55, bolts: 85, bargains: 40 }, rise: { coward: 15, order: 25, bolts: 15, bargains: 15 }, fear: 2, fearMost: 20, lost: 1, bleed: 2, bleedMost: 16, stalled: 25, block: 40, cost: 1, least: 5, most: 95 };
// Which numbers of a broken enemy are halved: 'all' is the rule. 'damage' (its attacks alone) and 'none' are here for the simulator's comparisons
RULES.dull = 'all';
const temperOf = f => { const B = (FOES[f.id] || {}).broken; return B ? B.temper : 'bolts'; };   // an enemy that breaks only through a card of yours (Fear on the Dead) has no temper written for it: it runs
const brokenNow = f => !!f && f.body > 0 && f.body <= breaksAt(f);
// ---- the half ----
// One place for all of it. Every effect of an enemy's card passes through run, and there its amount is halved (dullFx); an attack is halved when all that is added to it is counted (foeBlow).
// A number that grows is halved once, as a whole. An effect of 1 stays 1. DULL names the effects with an amount and where in the effect it stands. What is not in it is not halved:
// what the enemy pays itself (pay), rounds and conditions, how often an attack strikes, Burdens, Weakened, Stalled. Guard it has when it breaks stays whole; Counter and a Doom of earlier rounds are halved when they strike.
const DULL = { guard: 1, foeGuard: 1, fieldGuard: 1, guardNext: 1, hex: 1, hexFlat: 1, bleed: 1, lose: 1, fieldHit: 1, heal: 1, coin: 1, bonus: 1, calm: 1, quail: 1, onceNext: 1, effortNext: 1, drawNext: 1, nerve: 1, toll: 1, breakGuard: 1, doom: 2 };
const halfUp = n => n < 0 ? -Math.ceil(-n / 2) : Math.ceil(n / 2);
const dulled = (S, blow) => !!(S && S.fight) && RULES.dull !== 'none' && (blow || RULES.dull === 'all') && brokenNow(S.fight.foe) && temperOf(S.fight.foe) !== 'stand';
const dull = (S, a, n, blow) => a === 'foe' && dulled(S, blow) ? halfUp(n) : n;
const foeBlow = (S, c, x) => dull(S, 'foe', falterOf(S, c, x), true);
function dullFx(S, c, e) { const i = DULL[e[0]]; if (!i || typeof e[i] === 'string' || e[i] == null) return e; const out = e.slice(), n = halfUp(num(S, e[i], 'foe', c)); out[i] = Array.isArray(e[i]) ? [n, e[i][1], 0] : n; return out; }
// what an effect on an enemy's card comes to as the enemy stands: itself, or halved. Guard that was laid down before the enemy broke stays whole (c.stood). For the screen, which plays the cards out on a copy
const foeFx = (S, c, e) => dulled(S) && !(e[0] === 'guard' && c.stood) ? dullFx(S, c, e) : e;
const counterNow = S => dull(S, 'foe', S.fight.foe.counter);   // what one hit of yours costs you
// The amounts that a card's words print plainly, [6], halved like the others: [3-]. A number that says when, how often, or up to what stays, and so does the price the enemy pays itself.
const PLAIN = /((?:gains?|heals|takes|you lose|goes down by|deals|\*\*Counter\*\*|you have|you draw|also costs) )\[(\d+)\](?! times| or more| coin or more| \*\*Nerve\*\* or more|[^.]*\bfor each\b)/gi;
const dullText = (K, stood) => voice(K, 'foe').replace(PLAIN, (m, w, n, at, all) => stood && /^ Guard/.test(all.slice(at + m.length)) ? m : `${w}[${halfUp(+n)}${halfUp(+n) < +n ? '-' : ''}]`);
// ---- getting away ----
const held = S => !!(S.fight.turn.noEscape || S.fight.pw.noEscape);   // a card says that it cannot get away
// The state of a broken enemy, or null: { temper, stand, since (the round it broke), now (it can get away when this round ends), chance (at the end of this round), next (the chance the next round begins with), held, parts: [{ from, n }] }
// from: temper · rounds · fear · lost (Health taken from it this round) · bleed · stalled · block · card (Nowhere to Run) · trail (Run It Down) · hold (gear and followers) · least, most (the limits) · held (a card: it cannot get away)
function flight(S) { const F = S && S.fight, f = F && F.foe; if (!F || F.done || !F.turn || !brokenNow(f)) return null; const R = RULES.flight, t = temperOf(f), since = f.broke || F.round, stand = t === 'stand', out = { temper: t, stand, since, now: !stand && since < F.round, chance: 0, next: 0, held: !stand && held(S), parts: [] }; if (stand) return out;
  const p = out.parts, add = (from, n, more) => { if (n) p.push(Object.assign({ from, n }, more)); }, sum = () => p.reduce((t, x) => t + x.n, 0), within = n => Math.max(R.least, Math.min(R.most, n));
  add('temper', R.base[t]); add('rounds', R.rise[t] * (f.tries || 0), { k: f.tries || 0 }); add('fear', Math.min(R.fearMost, R.fear * Math.max(0, f.fear)), { k: f.fear });
  add('bleed', -Math.min(R.bleedMost, R.bleed * f.bleed), { k: f.bleed }); add('card', -(F.pw.chase || 0)); add('trail', -(F.pw.hobble || 0) * f.bleed); add('hold', -((S.me.kit || {}).hold || 0)); out.next = F.pw.noEscape ? 0 : within(sum()); if (!out.now) return out;
  add('lost', -R.lost * Math.max(0, f.lostNow), { k: f.lostNow }); add('stalled', f.stalled ? -R.stalled : 0); add('block', F.turn.blocked ? -R.block : 0);
  const n = sum(), x = within(n); if (out.held) p.push({ from: 'held', n: -n }); else if (x !== n) p.push({ from: x > n ? 'least' : 'most', n: x - n }); out.chance = out.held ? 0 : x; return out; }
// The round has ended, and the enemy's cards have taken effect: the dice are thrown. Only endRound does it. preview() plays no more than close(), so no forecast can know how they fall.
// F.blind (set by the bots on the copies they try things on) leaves the throw out as well; F.maybe is the chance that was thrown for last.
function runs(S) { const F = S.fight, f = F.foe; if (!brokenNow(f) || !f.broke || f.broke >= F.round || temperOf(f) === 'stand') return false; const chance = F.turn.odds || 0;
  F.maybe = chance; if (!F.blind && chance > 0 && rand(S) * 100 < chance) { F.escaped = { chance, round: F.round }; say(S, 'away', { chance }); finish(S, 'broke'); return true; } f.tries = (f.tries || 0) + 1; say(S, 'stays', { chance }); return false; }
// Block the way: open to everybody, once a round, for 1 Effort, while the enemy can get away. blocks(S): why not, or null.
function blocks(S) { const F = S && S.fight, Q = flight(S); if (!F || F.done) return 'No fight is under way.'; if (F.ask) return 'Choose first.'; if (!Q || !Q.now) return 'The enemy cannot get away this round.'; if (Q.held) return 'The enemy cannot get away.'; if (F.turn.blocked) return 'You have blocked the way this round.'; return F.turn.effort < RULES.flight.cost ? `Costs ${RULES.flight.cost} Effort.` : null; }
function block(S) { if (blocks(S)) return false; const F = S.fight; F.ev = []; F.turn.effort -= RULES.flight.cost; F.turn.blocked = true; say(S, 'effort', { n: -RULES.flight.cost }); say(S, 'block', { n: RULES.flight.block }); return true; }
// You let a broken enemy go: the fight ends at once, before its cards take effect. What it gives you for that is the business of the run (run.js, spareOf).
function letGo(S) { const F = S && S.fight; if (!F || F.done || F.ask || !brokenNow(F.foe)) return false; F.ev = []; F.spared = { round: F.round }; finish(S, 'broke'); return true; }

// ==== VOICE LINES: what is said in a fight ====
// Nothing here changes a fight. It only chooses words, and it never draws from the fight's dice: the choice comes from a seed of its own, taken
// when the fight begins, so the same fight played the same way says the same things, and a reload shows the line that stood there.
// The lines come with the data (design/cards/voices.js): an enemy's own as FOES[id].voice, the pools by nature and the characters' lines through
// use({ voices }). An enemy or a character without lines says nothing. What is kept, in S.fight.voice:
//   seed, n (lines said), used (their texts: no line twice in a fight), last { me, foe } (the round each side last spoke in),
//   now { who: 'me' | 'foe', text, why } or null (the line that stands now: until your next step, or until the next line).
// Who speaks when: one line as the fight begins and one as it ends; in between a side speaks at most every second round, and of several
// occasions in one step the weightiest is taken. The enemy has the first word; your character speaks when the enemy cannot or may not.
// ==== EXPANSION 3V begin ====
// More occasions (design/cards/voices-heroes.js lists them), and silence where no line was chosen. What the rules of picking are:
//   The more particular goes before the more general: to this one enemy, then a rival or a pursuer by name, then a lord or a keeper of the way, then the nature of the enemy, then anybody.
//   No line twice in a fight, and none again in a run before 60 others have been said (S.vox.said, which the lines outside of a fight share: voice-road.js). With nothing fresh left, nobody speaks.
//   Some lines answer: the enemy opened with a word, told you in the middle of the fight that you are done, or begs. The answer comes with your next step, and never to a sound (*…*).
//   Small occasions (a blocked attack, a Burden in the hand, a rare card, an Ally that falls) come once a fight at most, and not where somebody spoke this round or the last.
// What a run keeps is S.vox: { said: [the last 60 lines], let: { enemy id: 1 } (kinds of which you let one go) }. It is made when it is first needed, so an older saved run stays valid.
const VOICES = { pools: {}, heroes: {}, more: {} }, VOICE_REST = 60, voiceKey = t => { let h = 7; for (let i = 0; i < t.length; i++) h = (Math.imul(h, 31) + t.charCodeAt(i)) >>> 0; return h; };
const voiceMix = (a, b) => { let h = ((a >>> 0) ^ Math.imul((b | 0) + 0x9e3779b9, 0x85ebca6b)) >>> 0; h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0; h = Math.imul(h ^ (h >>> 12), 0x297a2d39) >>> 0; return (h ^ (h >>> 15)) >>> 0; };
const voiceOwn = D => D.role === 'boss' || D.role === 'gatekeeper';   // these never borrow from a pool
const voxOf = S => S.vox || (S.vox = { said: [] }), spoken = t => /^\*/.test(t) ? false : !!t;   // spoken: words, and not a described sound
function voiceSaid(S, raw) { const l = voxOf(S).said, k = voiceKey(raw), i = l.indexOf(k); if (i >= 0) l.splice(i, 1); l.push(k); while (l.length > VOICE_REST) l.shift(); }
// a line as it stands: {name} is what a rival or a pursuer is called; a line that begins with {he} is not said of a woman or a crowd, and one that begins with {hound} wants that follower with you. Null: it cannot be said here
function voiceFill(S, t, foe) { const m = /^\{([\w-]+)\} /.exec(t); if (m && m[1] === 'he') { if (((VOICES.more || {}).notHe || []).includes(foe)) return null; t = t.slice(m[0].length); } else if (m && m[1] !== 'name') { if (!(S.me.followers || []).includes(m[1]) && !(S.me.deck || []).some(c => !c.bound && c.id === 'f-' + m[1])) return null; t = t.slice(m[0].length); } if (!t.includes('{name}')) return t; const n = ((VOICES.more || {}).names || {})[foe]; return n ? t.replace(/\{name\}/g, n) : null; }
const linesBy = (h, occ, foe) => { const M = ((VOICES.more || {}).heroes || {})[h] || {}; return occ === 'to' ? (M.to || {})[foe] || [] : ((VOICES.heroes[h] || {})[occ] || []).concat((M.fight || {})[occ] || []); };
// THE PAIRS: a character made for a pair of schools has lines of its own and may say those out of old books that belong to its kin (VOICES.pairs, design/characters). kinLines(hero, get): get(h) gives the lines of h
let KINSET = null; const kinLines = (hero, get) => { const P = VOICES.pairs, k = P && P.kin[hero]; if (!k) return []; if (!KINSET || KINSET.P !== P) KINSET = { P, books: new Set((VOICES.more || {}).books || []), manly: new Set(P.manly || []) }; const f = P.women.includes(hero); return k.flatMap(get).filter(t => { const n = voiceKey(t); return KINSET.books.has(n) && !(f && KINSET.manly.has(n)); }); };
const heroLines = (S, occ, foe) => [...new Set(linesBy(S.me.hero, occ, foe).concat(kinLines(S.me.hero, h => linesBy(h, occ, foe))))];
// the lines one side has left for an occasion, as [as written, as said]: its own first, then (for an ordinary enemy) the pool of its nature
function voiceLines(S, who, occ) { const F = S.fight, V = F.voice, id = F.foe.id, late = S.vox ? S.vox.said : [], lives = who === 'foe' && occ === 'wins' && F.done === 'yield' ? (VOICES.more || {}).alive : null, free = l => (l || []).filter(t => (!lives || lives.includes(t)) && !late.includes(voiceKey(t))).map(t => [t, voiceFill(S, t, id)]).filter(x => x[1] && !V.used.includes(x[1])); if (who === 'me') return free(heroLines(S, occ, id));
  const D = FOES[id] || {}, v = D.voice; if (!v || v.silent) return []; const own = free(v[occ]); return own.length || v.pool === false || voiceOwn(D) ? own : free((VOICES.pools[v.nature] || {})[occ]); }
// one of the lines L ([as written, as said]), n: a number of its own. Lines out of old books and our own take turns: whichever kind was said less in this run (S.vox.k) goes first, where both have one
function voicePick(S, L, n) { const X = voxOf(S), B = VOICES.more && VOICES.more.books || [], old = L.filter(x => B.includes(voiceKey(x[0]))), k = X.k || 0, side = old.length && old.length < L.length ? (k > 0 || (!k && n % 2) ? L.filter(x => !old.includes(x)) : old) : L, x = side[(n >>> 3) % side.length]; if (B.length) X.k = Math.max(-3, Math.min(3, k + (old.includes(x) ? 1 : -1))); return x; }
function speak(S, who, occ) { const F = S.fight, V = F.voice, L = voiceLines(S, who, occ); if (!L.length) return false; const [raw, text] = voicePick(S, L, voiceMix(V.seed, V.n * 16 + OCCASIONS.indexOf(occ) * 2 + (who === 'me' ? 1 : 0)));
  V.n++; V.used.push(text); voiceSaid(S, raw); V.last[who] = F.round; V.now = { who, text, why: occ }; say(S, 'voice', { who, text, why: occ }); return true; }
const OCCASIONS = ['start', 'hurt', 'blow', 'low', 'breaks', 'dies', 'wins', 'to', 'rival', 'hunted', 'again', 'lord', 'gate', 'dead', 'beast', 'uncanny', 'answer', 'retort', 'blocked', 'burden', 'great', 'ally', 'fled', 'letgo', 'yield', 'known', 'spared'];
const voiceFirst = (S, tries) => tries.some(([who, occ]) => speak(S, who, occ)), named = id => id.startsWith('r-') ? 'rival' : id.startsWith('h-') ? 'hunted' : null;
const isBurden = c => def(c).type === 'burden', isGreat = c => { const D = def(c); return !D.enemy && ((D.tier || 0) >= 3 || D.kind === 'signature') && D.type !== 'burden'; };
// the occasions of your first word to this enemy, the most particular first. A nature your character has lines for is not passed over: with none of them fresh, nothing is said
function heroLadder(S) { const id = S.fight.foe.id, D = FOES[id] || {}, nat = (D.voice || {}).nature, l = ['to'], alive = !nat || nat === 'living'; if (named(id)) l.push(named(id)); if (alive) { if (voiceOwn(D)) l.push(D.role === 'boss' ? 'lord' : 'gate'); return l.concat('start'); } l.push(nat); return heroLines(S, nat, id).length ? l : l.concat('start'); }
const voiceBefore = S => { const F = S && S.fight; return F && F.voice ? { me: S.me.body, lost: F.foe.lostNow || 0, round: F.round, broke: F.foe.broke || 0, now: F.voice.now, held: (F.hand || []).filter(isBurden).length } : null; };
function voiceStart(S) { const F = S.fight, f = F.foe, D = FOES[f.id] || {}, me = heroLadder(S).map(o => ['me', o]), foe = [['foe', 'start']], X = S.vox || {}; F.voice = { seed: voiceMix(f.seed || 0, f.lvl || 0), n: 0, used: [], last: { me: -9, foe: -9 }, now: null };
  if (named(f.id) && (S.met || {})[f.id] && !(S.slain || {})[f.id]) foe.unshift(['foe', 'known']); else if ((X.let || {})[f.id]) foe.unshift(['foe', 'spared']);
  const talk = foe.length < 2 && talkFor(S); if (talk) { F.voice.talk = { l: talk, i: 0 }; talkOn(S); } else voiceFirst(S, voiceOwn(D) || voiceMix(F.voice.seed, 101) % 4 ? foe.concat(me) : me.concat(foe)); if (F.voice.now && F.voice.now.why === 'spared') delete X.let[f.id]; for (const who of ['me', 'foe']) if (F.voice.last[who] < 0) F.voice.last[who] = F.round - 1; }   // whoever did not open may speak from the second round on
// EXCHANGES (design/characters/talks.js): two to four lines that answer each other. VOICES.talks: { heroes: { hero: { enemy: [[who, line], …] } }, kinds: [{ me: [heroes] or null, foe: [enemies], l: [[who, line], …] }] }.
// A personal one opens the fight if it has not been heard in this run (S.vox.had); one by kind does so in about one fight in three. The first line stands when the fight begins, each further one comes with your next step. An enemy that breaks, or a fight that ends, cuts it off
function talkFor(S) { const T = VOICES.talks; if (!T) return null; const F = S.fight, id = F.foe.id, h = S.me.hero, X = voxOf(S), had = X.had || [], own = ((T.heroes || {})[h] || {})[id], took = (k, l) => { (X.had = had).push(k); return l; }; if (own && !had.includes('@' + id)) return took('@' + id, own);
  if (voiceMix(F.voice.seed, 503) % 3) return null; const L = (T.kinds || []).map((k, i) => [k, i]).filter(([k, i]) => k.foe.includes(id) && (!k.me || k.me.includes(h)) && !had.includes(i)), near = L.filter(([k]) => k.me), all = near.length ? near : L; if (!all.length) return null; const [k, i] = all[voiceMix(F.voice.seed, 509) % all.length]; return took(i, k.l); }
function talkOn(S) { const F = S.fight, V = F.voice, t = V.talk; if (!t) return false; const [who, text] = t.l[t.i++]; if (t.i >= t.l.length) delete V.talk; V.last[who] = F.round; V.used.push(text); V.now = { who, text, why: 'talk' }; say(S, 'voice', V.now); return true; }
// what you say to what the enemy has just said. n: the line that stood before this step
function voiceReply(S, n) { const V = S.fight.voice, D = FOES[S.fight.foe.id] || {}, nat = (D.voice || {}).nature, words = spoken(n.text); if (n.who !== 'foe') return false;
  if (n.why === 'start' || n.why === 'again' || n.why === 'known' || n.why === 'spared') { if (n.why === 'again' && speak(S, 'me', 'again')) return true; if (heroLadder(S).filter(o => o !== 'start').some(o => speak(S, 'me', o))) return true; return words && nat === 'living' && voiceMix(V.seed, 307) % 5 < 2 && speak(S, 'me', 'answer'); }
  return words && nat === 'living' && (n.why === 'low' || n.why === 'blow') && voiceMix(V.seed, 311 + V.n) % 3 === 0 && speak(S, 'me', 'retort'); }
// after a step of yours. b: what stood before it (voiceBefore).
function voiceAfter(S, b) { const F = S.fight, V = F && F.voice; if (!V || !b) return; const D = FOES[F.foe.id] || {}, f = F.foe, m = S.me, mine = !voiceOwn(D) && voiceMix(V.seed, 211 + V.n) % 4 === 0, begs = (D.voice || {}).nature === 'living';
  if (F.done || (f.broke && !b.broke)) delete V.talk; if (V.talk) { talkOn(S); return; }   // an exchange goes on before anything else is said
  if (F.done) { V.now = null; if (F.spared) { const X = voxOf(S); (X.let = X.let || {})[f.id] = 1; }
    const T = { slain: [['foe', 'dies'], ['me', 'wins']], broke: F.escaped ? [['foe', 'breaks'], ['me', 'fled']] : F.spared && heroLines(S, 'letgo', f.id).length ? [['me', 'letgo'], ['foe', 'breaks']] : [['foe', 'breaks'], ['me', 'wins']], dead: [['foe', 'wins'], ['me', 'dies']], yield: [['foe', 'wins'], ['me', 'yield']] }[F.done]; if (T) voiceFirst(S, mine ? T.slice().reverse() : T); return; }
  if (f.broke && !b.broke) { V.now = null; if (speak(S, 'foe', 'breaks') || (begs && speak(S, 'me', 'breaks'))) return; }                 // it has just broken: the enemy's word goes before any other
  // a lord that changes: what is seen of it stands in its box as a described moment (between two stars), and counts as its word
  V.now = null; const turn = F.ev.find(e => e.t === 'turned' && e.line); if (turn) { V.last.foe = F.round; V.now = { who: 'foe', text: '*' + turn.line + '*', why: 'turn' }; say(S, 'voice', V.now); return; }
  // the occasions of this step, the weightiest first: you fall low; the enemy's loss this round has grown large; the enemy has landed a heavy blow
  // (the enemy's loss is counted over the round, so a round of many small attacks weighs as much as one great blow; a round that has just ended is in lostLast)
  const lost = (F.round === b.round ? f.lostNow : f.lostLast) || 0, large = f.max * .2, took = Math.max(0, b.me - m.body), third = m.max / 3, C = [];
  if (m.body <= third && b.me > third) C.push(['foe', 'low', 3]); if (m.body <= m.max / 5 && b.me > m.max / 5) C.push(['me', 'low', 2.9]); if (lost >= large && b.lost < large) C.push(['foe', 'hurt', 1 + lost / f.max], ['me', 'blow', .9 + lost / f.max]);
  if (took >= Math.max(3, m.max * .2)) C.push(['foe', 'blow', 1 + took / m.max], ['me', 'hurt', .9 + took / m.max]);
  C.sort((x, y) => y[2] - x[2]); for (const [who, occ] of C) if (F.round - V.last[who] >= 2 && speak(S, who, occ)) return;
  if (b.now && b.now.why === 'breaks' && b.now.who === 'foe' && begs && spoken(b.now.text) && speak(S, 'me', 'breaks')) return; if (b.now && voiceReply(S, b.now)) return;
  // the small occasions, once a fight each, and only into a silence: nobody spoke this round or the last
  if (F.round - Math.max(V.last.me, V.last.foe) < 2) return; const did = V.did || {}, once = occ => { if (did[occ] || !speak(S, 'me', occ)) return false; (V.did = did)[occ] = 1; return true; }, half = voiceMix(V.seed, 401 + F.round) % 2 === 0;
  if (F.ev.some(e => e.t === 'allyfell' && e.who === 'me') && once('ally')) return; if (F.ev.some(e => e.t === 'play' && isGreat({ id: e.id })) && once('great')) return;
  if (F.round > b.round && !took && F.ev.filter(e => e.t === 'hit' && e.who === 'foe' && !e.body && !e.ally).some(e => (e.guard || 0) >= m.max * .2) && half && once('blocked')) return; if ((F.hand || []).filter(isBurden).length > b.held && half) once('burden'); }
// ==== EXPANSION 3V end ====

// ==== EXPANSION 1 (design/cards/expansion-1.md, play/game/EFFECTS.md "Expansion 1") ====
// Everything the expansion's cards need is in this one block. It adds to OPS, ASK and COUNT and wraps a few of the functions above; no line above is changed.
// Lasting: a card whose data carries `lasts` goes into play when it is played (S.fight.inPlay), not to the discard pile.
//   lasts: { each: fx at the start of each later round, after: fx at the end of each round, until: a question asked when a round ends (true: the card leaves play),
//            unless: a question asked when a round ends (false: the card leaves play), rounds: n (it leaves after n rounds), anchor: true (while it is in play no other card leaves play), opens: true (it begins every fight in play) }
//   A card that leaves play goes to the discard pile, or is set aside if it is Once in a fight. In play a card carries `since`, the round it was played in.
let NOW = null;   // the card a question is being asked about, for questions about the card itself (where it is in the hand, how long it has been held)
const xIn = S => S.fight.inPlay || [];
const xAsk = (S, c, q) => { const was = NOW; NOW = c; try { return test(S, q, 'me'); } finally { NOW = was; } };
const xPos = S => { const F = S.fight, i = NOW ? F.hand.findIndex(k => k.uid === NOW.uid) : -1; return i >= 0 ? { first: i === 0, last: i === F.hand.length - 1 } : (NOW && F.at && F.at.uid === NOW.uid ? F.at : {}); };
function xLeave(S, c) { const F = S.fight, i = xIn(S).indexOf(c); if (i < 0) return; F.inPlay.splice(i, 1); delete c.since; (has(def(c), 'once') ? F.spent : F.discard).push(c); say(S, 'outplay', { id: c.id }); say(S, 'power', { k: 'inplay' }); }
const xNames = (S, l) => { const seen = {}; return l.filter(k => !seen[k.id + !!k.up] && (seen[k.id + !!k.up] = 1)).sort((x, y) => def(x).name < def(y).name ? -1 : 1); };
// ---- questions ----
{ const read0 = ASK.read, order0 = ASK.companionPlayed;
  Object.assign(ASK, {
    afterAttack: S => S.fight.turn.last === 'attack', afterGuard: S => S.fight.turn.last === 'guard',    // the last card you played this round
    firstPlay: S => S.fight.turn.played === 0, leftmost: S => !!xPos(S).first, rightmost: S => !!xPos(S).last,
    drawEmpty: S => S.fight.draw.length === 0, spoiled: S => (S.fight.turn.spoilt || 0) > 0, ahead: S => !!((S.fight.ahead || [])[0]),
    attackCard: S => ((S.fight.turn.kinds || {}).attack || 0) > 0, guardCard: S => ((S.fight.turn.kinds || {}).guard || 0) > 0, noLitany: S => S.fight.turn.litany === 0, noBound: S => !(S.fight.turn.bound > 0),
    foeArmoured: S => (S.fight.foe.armour || 0) > 0, foeQuiet: S => !S.fight.foe.shown.some(c => !c.gone && strikes(S, c)), lightDeck: S => S.me.deck.length <= 15, canLay: S => ['hand', 'draw', 'discard'].some(p => S.fight[p].some(k => def(k).type === 'burden' && k.id !== 'promise')),
    foeSatOut: S => !S.fight.was.attacked, unhurt: S => (S.fight.lostAll || 0) + S.fight.turn.lost === 0,
    read: S => !!S.fight.readThis || read0(S), companionPlayed: S => !!S.fight.turn.ordered || order0(S) }); }
// ---- counts ----
{ const oaths0 = COUNT.oaths;
  Object.assign(COUNT, {
    hand: (S, a, c) => S.fight.hand.filter(k => !c || k.uid !== c.uid).length, theirCards: S => S.fight.foe.shown.filter(c => !c.gone).length, drawPile: S => S.fight.draw.length, discardPile: S => S.fight.discard.length,
    lasting: S => xIn(S).length, inplay: (S, a, c) => { const F = S.fight, k = c && c.since != null ? c : xIn(S).find(k => c && k.id === c.id); return k ? F.round - k.since + (F.counting ? 0 : 1) : 1; }, /* rounds in play when its effect next happens */ lostNow: S => S.fight.turn.lost, wasLost: S => S.fight.was.lost,
    followers: S => (S.me.followers || []).length, gear: S => Object.keys(S.me.gear || {}).length, deck: S => S.me.deck.length, ups: S => S.me.deck.filter(c => c.up).length,
    free: S => S.fight.turn.free || 0, companions: S => S.fight.turn.companions, nerveUsed: S => (S.fight.nerveUsed || 0) + S.fight.turn.nerve, left: (S, a, c) => S.fight.counting ? S.fight.left || 0 : S.fight.hand.filter(k => !c || k.uid !== c.uid).length, /* the cards in the hand when the last round ended; shown before that: the cards in it now */ attacksLast: S => S.fight.attacksLast || 0,
    aheadCards: S => ((S.fight.ahead || [])[0] || []).length, cleanRounds: S => S.fight.clean || 0, companionsDiscard: S => S.fight.discard.filter(k => def(k).type === 'companion').length, kept: (S, a, c) => ((c || NOW) || {}).held || 0,
    oaths: S => oaths0(S) * ((S.fight && S.fight.pw.oath2) || 1) }); }
// ---- effects ----
{ const hit0 = OPS.hit, pay0 = OPS.pay, if0 = OPS.if;
  Object.assign(OPS, {
    // hit with { then: fx, min: n }: after each of these attacks that makes the enemy lose Health (n or more), fx happens. An enemy's attack in a round of `thorns`: blocked completely, it costs the enemy Health.
    hit(S, a, c, n, o) { const F = S.fight, times = o && o.times ? num(S, o.times, a, c) : 1;
      if (a === 'me' && o && o.then) { const o1 = Object.assign({}, o, { times: null, then: null }); for (let i = 0; i < times && !F.done; i++) { const was = F.turn.reached; hit0(S, a, c, n, o1); if (!F.done && F.turn.reached - was >= (o.min || 1)) run(S, a, c, o.then); } return; }
      if (a === 'foe' && F.turn.thorns) { const o1 = Object.assign({}, o, { times: null }); for (let i = 0; i < times && !F.done; i++) { const was = F.turn.lost, g = F.me.guard; hit0(S, a, c, n, o1); if (!F.done && F.turn.lost === was && F.me.guard < g) { lose(S, 'foe', F.turn.thorns, 'punish'); check(S); } } return; }
      return hit0(S, a, c, n, o); },
    pay(S, a, c, n) { const F = S.fight, was = F.paid || 0; pay0(S, a, c, n); const got = (F.paid || 0) - was; if (a === 'me' && F.pw.bloodShare && got > 0 && !F.done) { lose(S, 'foe', got, 'price'); check(S); } },   // Blood for Blood
    if(S, a, c) { const was = NOW; NOW = c; try { return if0.apply(this, arguments); } finally { NOW = was; } },
    hexFlat(S, a, c, n) { const T = side(S, other(a)), x = num(S, n, a, c); T.hex += x; say(S, 'hex', { who: other(a), n: x }); },   // Hex to which Wits adds nothing
    stand(S) { const F = S.fight; F.foe.stands = true; F.terms = Object.assign({}, F.terms, { noBreak: true }); say(S, 'power', { k: 'stands' }); },                                                         // the enemy cannot break in this fight
    rend(S, a, c, n) { const f = S.fight.foe; f.armour = Math.max(0, (f.armour || 0) - n); say(S, 'power', { k: 'rend' }); },         // Armour off the enemy for the rest of the fight
    // the last card the enemy shows is not played this round, where it shows 2 or more. A card that stays in play is never the one.
    drop(S) { const f = S.fight.foe; if (f.natures.includes('mindless')) return say(S, 'immune', { what: 'stall' }); const l = f.shown.filter(k => !k.gone); if (l.length < 2) return say(S, 'nothing', {}); const k = l.filter(k => !stays(k.id)).pop(); if (!k) return say(S, 'nothing', {});
      k.gone = true; if (def(k).wind) unprepare(f, def(k).wind); if (def(k).counter) f.counter = Math.max(0, f.counter - def(k).counter); say(S, 'delayed', { id: k.id, never: true }); },
    stallNext(S) { S.fight.stallNext = true; }, readNext(S) { S.fight.readNext = true; }, bank(S, a, c, n) { S.fight.turn.bank = n; },
    // a card out of the discard pile into the hand, of your choice: of one type, 'litany', or any; 'spent': a card set aside in this fight. A Burden is never offered.
    recall(S, a, c, what) { const F = S.fight, ok = k => def(k).type !== 'burden' && k.id !== c.id && (what === 'litany' ? has(def(k), 'litany') : !what || what === 'any' || what === 'spent' || def(k).type === what);
      const l = xNames(S, (what === 'spent' ? F.spent : F.discard).filter(ok)); if (!l.length) return say(S, 'nothing', {}); ask(S, c, 'Choose a card to take into your hand', l.map(k => ({ uid: k.uid, id: k.id, up: k.up, fx: [['takeBack', k.uid]] }))); },
    takeBack(S, a, c, uid) { const F = S.fight; for (const l of [F.discard, F.spent]) { const i = l.findIndex(k => k.uid === uid); if (i >= 0) return take(S, l.splice(i, 1)[0]); } },
    // one card of your hand counts as Held this round
    holdOne(S, a, c) { ask(S, c, 'Choose a card to keep', S.fight.hand.filter(k => def(k).type !== 'burden' && !k.hold && !has(def(k), 'held')).map(k => ({ uid: k.uid, hand: true, fx: [['holdIt', k.uid]] })), 'Keep'); },
    holdIt(S, a, c, uid) { const k = S.fight.hand.find(k => k.uid === uid); if (k && !k.hold) { k.hold = true; k.hold1 = true; say(S, 'power', { k: 'hold' }); } },
    // one card of your hand goes on top of your draw pile
    stow(S, a, c) { ask(S, c, 'Choose a card to put on top of your draw pile', S.fight.hand.map(k => ({ uid: k.uid, hand: true, fx: [['stowIt', k.uid]] })), 'Put back'); },
    stowIt(S, a, c, uid) { const F = S.fight, i = F.hand.findIndex(k => k.uid === uid); if (i >= 0) { F.draw.push(F.hand.splice(i, 1)[0]); say(S, 'discarded', { id: 'stowed' }); } },
    // Burdens out of the hand. shed: all of them, and a card drawn for each (1 where there was none). shed1: one. unburden: one of your choice, wherever it lies, leaves the deck for the rest of the run (A Promise cannot be chosen).
    shed(S) { const F = S.fight, l = F.hand.filter(k => def(k).type === 'burden'); for (const k of l) { F.hand.splice(F.hand.indexOf(k), 1); F.spent.push(k); say(S, 'gone', { id: k.id }); } draw(S, Math.max(1, l.length)); },
    shed1(S) { const F = S.fight, i = F.hand.findIndex(k => def(k).type === 'burden'); if (i >= 0) { const k = F.hand.splice(i, 1)[0]; F.spent.push(k); say(S, 'gone', { id: k.id }); } },
    unburden(S, a, c) { const F = S.fight, seen = {}; ask(S, c, 'Choose a Burden to lay down', [].concat(F.hand, F.draw, F.discard).filter(k => def(k).type === 'burden' && k.id !== 'promise' && !seen[k.id] && (seen[k.id] = 1)).map(k => ({ uid: k.uid, id: k.id, fx: [['unburdenIt', k.uid]] })), 'Lay down'); },
    unburdenIt(S, a, c, uid) { const F = S.fight, l = ['hand', 'draw', 'discard'].map(p => F[p]).find(l => l.some(k => k.uid === uid)); if (!l) return; const k = l.splice(l.findIndex(k => k.uid === uid), 1)[0], j = S.me.deck.findIndex(d => d.id === k.id); if (j >= 0) S.me.deck.splice(j, 1); say(S, 'mended', { id: k.id }); },
    mulligan(S, a, c, more) { const F = S.fight, n = F.hand.length; F.discard.push(...F.hand); F.hand = []; draw(S, n + (more || 0)); },                         // the hand goes and as many cards are drawn; nothing is Thrown
    fetchBound(S, a, c, n) { const F = S.fight, j = F.draw.findIndex(k => def(k).bound); if (j < 0) return draw(S, n); take(S, F.draw.splice(j, 1)[0]); },
    slow(S, a, c, n, most) { const F = S.fight; F.foe.pace = planOf(F.foe.id) ? F.foe.pace - n : Math.max(1, F.foe.pace - n); F.terms = Object.assign({}, F.terms, { maxPlays: Math.min(most, term(S, 'maxPlays', 99)) }); say(S, 'power', { k: 'slow' }); },   // Narrow Ground
    keepAll(S) { const F = S.fight; F.terms = Object.assign({}, F.terms, { keepHand: true }); say(S, 'power', { k: 'keepAll' }); },   // Say Nothing: the hand is not thrown down, as under the law of the ice road
    payCoin(S, a, c, n) { S.me.coin = Math.max(0, S.me.coin - n); say(S, 'coin', { n: -n }); },   // coin you spend yourself: it is not coin the enemy took, so a win does not return it
    stealGuard(S, a, c, n) { const F = S.fight, f = F.foe, x = Math.min(f.guard, n); if (!x) return say(S, 'nothing', {}); f.guard -= x; say(S, 'broken', { who: 'foe', n: x }); F.me.guard += x; guardCame(S, 'me', def(c).name, x); say(S, 'guard', { who: 'me', n: x }); },
    truce(S) { const T = S.fight.turn; T.untouched = true; T.truce = true; } }); }
// ---- the functions wrapped. Each keeps the old one and calls it. ----
{ const spoil0 = spoil; spoil = function (S, k) { const was = k.gone; spoil0(S, k); if (!was && k.gone) S.fight.turn.spoilt = (S.fight.turn.spoilt || 0) + 1; }; }
{ const lit0 = lit; lit = function (c, S) { const was = NOW; NOW = c; try { const F = S.fight, K = def(c); if (lit0(c, S)) return true; if (!K.lights || !F || F.done || !F.turn || K.cost == null) return false; try { return !!test(S, K.lights, 'me'); } catch (e) { return false; } } finally { NOW = was; } }; }   // lights: the question that lights a card whose condition is not an `if`
{ const cost0 = cost; cost = function (S, c) { const was = NOW; NOW = c; try { let x = cost0(S, c); if (S.fight.turn.boundCheap && def(c).bound) x = Math.max(0, x - S.fight.turn.boundCheap); return x; } finally { NOW = was; } }; }
{ const refusal0 = refusal; refusal = function (S, c) { const was = NOW; NOW = c; try { const F = S.fight, K = def(c); if (F && !F.done && !F.ask && F.turn && K.cost != null) { if (F.turn.truce && K.type === 'attack') return 'A holy day: you cannot play attack cards this round.'; } return refusal0(S, c); } finally { NOW = was; } }; }
{ const play0 = play; play = function (S, uid) { const F = S.fight; if (!F || F.done) return false; const i = F.hand.findIndex(k => k.uid === uid), c = F.hand[i]; if (!c) return false; const K = def(c), x = cost(S, c); F.at = { uid, first: i === 0, last: i === F.hand.length - 1 };
    if (!play0(S, uid)) return false; const T = F.turn; T.last = K.type; (T.kinds = T.kinds || {})[K.type] = (T.kinds[K.type] || 0) + 1; if (!x) T.free = (T.free || 0) + 1; if (K.bound) T.bound = (T.bound || 0) + 1;
    if (K.stands) { const e = { id: c.id, up: !!c.up, round: K.stands === 'round' ? F.round : K.stands === 'next' ? F.round + 1 : 0 }; F.standing = (F.standing || []).filter(o => o.id !== e.id || o.round !== e.round).concat([e]); }   // shown beside your character: for the fight (round 0), for this round, or for the next one
    if (F.pw.allLitany && !has(K, 'litany')) { F.litany += F.pw.litany2 ? 2 : 1; T.litany++; }
    if (K.lasts) { for (const l of [F.discard, F.spent]) { const j = l.indexOf(c); if (j >= 0) l.splice(j, 1); } c.since = F.round; (F.inPlay = F.inPlay || []).push(c); say(S, 'inplay', { id: c.id }); say(S, 'power', { k: 'inplay' }); }
    return true; }; }
{ const endRound0 = endRound; endRound = function (S) { const F = S.fight; if (F && !F.done && !F.ask) F.left = F.hand.length; return endRound0(S); }; }
{ const nextRound0 = nextRound; nextRound = function (S) { const F = S.fight, T = F.turn;
    if (!T) {   // the fight begins: cards that begin in play, and what a card in the deck lays on every fight
      for (const c of F.draw.concat(F.hand)) if ((def(c).lasts || {}).opens) { for (const l of [F.draw, F.hand]) { const j = l.indexOf(c); if (j >= 0) l.splice(j, 1); } c.since = 0; (F.inPlay = F.inPlay || []).push(c); }
      if (S.me.deck.some(k => def(k).toTheEnd)) { F.foe.stands = true; F.pw.noYield = 1; } }
    else {      // a round has ended: what is carried over, what the cards in play do, and which of them leave
      F.nerveUsed = (F.nerveUsed || 0) + T.nerve; F.lostAll = (F.lostAll || 0) + T.lost; if (!T.lost) F.clean = (F.clean || 0) + 1; F.attacksLast = T.attacks; F.banked = T.bank ? Math.min(T.bank, T.effort) : 0; F.nx.effort += F.banked;
      F.counting = true; for (const c of xIn(S).slice()) { const L = def(c).lasts; if (L.after && !F.done) run(S, 'me', c, L.after); } F.counting = false; if (!F.done && xIn(S).length) check(S); if (F.done) return;
      const anchored = xIn(S).some(c => def(c).lasts.anchor);
      for (const c of xIn(S).slice()) { const L = def(c).lasts, out = (L.rounds && F.round - c.since >= L.rounds) || (L.until && xAsk(S, c, L.until)) || (L.unless && !xAsk(S, c, L.unless)); if (out && (L.anchor || !anchored)) xLeave(S, c); } }
    F.readThis = !!F.readNext; F.readNext = false; nextRound0(S);
    for (const l of [F.hand, F.draw, F.discard, F.spent]) for (const k of l) if (k.hold1) { delete k.hold; delete k.hold1; }
    if (F.stallNext) { F.stallNext = false; OPS.stall(S); }
    F.counting = true; for (const c of xIn(S).slice()) { if (F.done) break; const L = def(c).lasts; if (L.each && F.round > c.since) run(S, 'me', c, L.each); } F.counting = false;
    if (!F.done && xIn(S).length) { spoilCheck(S); check(S); } }; }
// a growing number in what a card in play does each round is printed like any other, with what it comes to now
{ const grows0 = grows; grows = function (K) { const m = grows0(K), L = K.lasts; if (L) for (const l of [L.each, L.after]) { const g = grows0({ fx: l }); for (const k in g) if (!m[k]) m[k] = g[k]; } return m; }; }
// the fight ends: coin and Nerve that cards promised for an enemy let go, and a bet on the fight
{ const finish0 = finish; finish = function (S, how) { const F = S.fight; finish0(S, how); const gain = n => { if (n > 0) { S.me.coin += n; say(S, 'coin', { n }); } };
    if (how === 'broke' && F.spared) { gain((F.pw.ransom || 0) + Math.min(F.pw.ransomCap || 0, Math.floor((F.pw.ransomFear || 0) * (F.foe.fear || 0)))); if (F.pw.parole) { S.me.nerve = Math.min(S.me.nerveMax, S.me.nerve + 1); say(S, 'nerve', { n: 1 }); } }
    if (how === 'slain' || how === 'broke') gain(F.pw.wager || 0); }; }
// The Marrowall Stone: no Wound joins the deck in a fight; the maximum Health pays for each
{ const give0 = give; give = function (S, id, lasting, why) { if (lasting && id === 'wound' && S.me.deck.some(k => def(k).noWound)) { OPS.maxHealth(S, 'me', null, -def(S.me.deck.find(k => def(k).noWound)).noWound); return say(S, 'stone', {}); } return give0(S, id, lasting, why); }; }
// A choice among cards that are not in the hand (Try It Again, Antiphon, One More Trick), answered with no card at all, takes the first one: as a wrong card always did
{ const choose0 = choose; choose = function (S, uids) { const A = S.fight && S.fight.ask; return choose0(S, A && A.do === 'pick' && A.n === 1 && !uids.length && A.opts.length ? [A.opts[0].uid] : uids); }; }

// One more thing an enemy's rule of choice may ask: whether the enemy is below its full Health. A card that only heals and guards is not chosen at
// full Health with it. (It was needed once a character could take 2 or 3 Health from an enemy in a round: the enemy healed that in the same round, had
// "lost Health in the round before", and spent the next round on two cards that did nothing but give Guard.)
MIND.belowFull = S => S.fight.foe.body < S.fight.foe.max; WHEN.belowFull = ['the enemy is below full Health', 'the enemy is at full Health'];
// ==== RITES AND ALLIES: what stands on the field (design/cards/next/NATURE.md; built for The Stone Rite, design/cards/stone-rite.js) ====
// A Rite is a card of yours of type 'rite' that stays on the field when it is played: F.rite = { uid, id, up, n, laid } (ghost: it is no card of the deck).
//   n counts the rounds it has stood. It is Ripe once n reaches the card's `ripeAt`. One at a time: a Rite card cannot be played while a Rite of yours stands.
//   each      what it does when you end the round, before the enemy's cards take effect
//   released  what it does when you release it before it is Ripe          ripe      what it does when you release it Ripe
//   broken    what it does when it breaks (most Rites: nothing)
//   Releasing is no card and costs no Effort: release(S), at any time in your turn. Breaking: when the round ends, a Rite of yours breaks if an attack of
//   the enemy took Health from you in that round (F.foe.landed). Its card goes to the discard pile. Health an ally lost, Hex and what you paid yourself do not break it.
//   RULES.riteLock: a Rite that is not Ripe cannot be released in a round in which the enemy attacks. Without it no Rite ever breaks except by your own wish,
//   because the forecast of the round always shows the break in time to release (measured: 1 or 2 broken in 100 fights). With it, a Rite you lay is at stake
//   until it is Ripe, and you release it early in a round of quiet, before an attack you see coming.
//   What a Rite deals is no attack card: your attributes add nothing to it, and Armour does not reduce it (weather does not care for mail). Guard stops it.
// An ally stands at a fighter's side: F.ally (yours, from a card of type 'ally': { uid, id, up, body, max }) and F.foe.ally (the enemy's: { id, body, max }).
//   It has Health of its own. An attack takes what the fighter's Guard lets through from the ally first, and only the rest from the fighter. At 0 Health it falls.
//   Yours does its `deed` when you end the round, before the enemy's cards. One at a time: a new ally takes the place of the old one, which leaves.
//   What an ally deals is no attack card either: attributes add nothing, and Guard and Armour both stop it. Health an ally loses is not yours: it gives no Wound and breaks no Rite.
//   The enemy's ally is a card that Stays (wind: its own id) with `ally: [Health, more a level]` (rounded down, so .5 is 1 more every 2 levels). It is shown every round and plays like any card, until it falls.
//   FOES[id].ally names the card. Your attacks take the ally's Health before the enemy's, and Health the ally loses does not count as Health the enemy lost.
// An enemy's Rite is a card that Stays and counts its rounds, with `ripeAt` and `ripePlays`: when it has stayed ripeAt rounds, it is gone and the enemy plays
//   the card ripePlays in the next round. Like every card that Stays, it ends at once when you do what its `until` asks: { foeLost: n } is n Health taken from the enemy in one round.
RULES.riteLock = true;
const fieldTally = S => (S.fight.field = S.fight.field || { laid: 0, ripe: 0, early: 0, broken: 0 });
const ripeAt = R => def(R).ripeAt || 2, isRipe = R => !!R && R.n >= ripeAt(R);
const allyOf = (S, a) => (a === 'me' ? S.fight.ally : S.fight.foe.ally) || null;
// what an ally takes of an attack that its fighter's Guard let through. shield only counts; shielded says so, and lets the ally fall
function shield(S, t, x) { const A = allyOf(S, t); if (!A || x <= 0) return 0; const n = Math.min(A.body, x); A.body -= n; return n; }
function shielded(S, t, n) { const A = allyOf(S, t); if (!A) return; say(S, 'allyhit', { who: t, n, left: A.body, id: A.id }); if (A.body <= 0) fall(S, t); }
function fall(S, t, left) { const F = S.fight, A = allyOf(S, t); if (!A) return; say(S, left ? 'allyleft' : 'allyfell', { who: t, id: A.id });
  if (t === 'me') { F.ally = null; if (!A.ghost) F.discard.push({ uid: A.uid, id: A.id, up: A.up, hold: A.hold, playedIn: F.round }); if (!left && def(A).falls) run(S, 'me', A, def(A).falls); }
  else { F.foe.ally = null; for (const k of F.foe.shown) if (k.id === A.id && !k.gone) { k.gone = true; k.fell = true; } unprepare(F.foe, A.id); } }
// What a Rite or an ally of yours deals, and the Guard it gives: plain numbers.
OPS.fieldHit = function (S, a, c, n, o) { const F = S.fight, t = other(a), T = side(S, t); o = o || {}; let x = num(S, n, a, c); if (T.armour && !o.pierce && def(c).type !== 'rite') x -= T.armour; if (T.natures && T.natures.includes('bodiless')) x = Math.floor(x / 2);
  x = Math.max(0, x); const g = o.through ? 0 : Math.min(T.guard, x); T.guard -= g; const al = shield(S, t, x - g); say(S, 'hit', { who: a, n: x, guard: g, ally: al, body: x - g - al, card: def(c).name, uid: c.uid, field: def(c).type }); if (al) shielded(S, t, al); lose(S, t, x - g - al, 'blow'); check(S); };
OPS.fieldGuard = function (S, a, c, n) { const x = num(S, n, a, c); side(S, a).guard += x; guardCame(S, a, def(c).name, x); say(S, 'guard', { who: a, n: x, field: def(c).type }); };
// a card of yours takes its place on the field
OPS.rite = function (S, a, c) { const F = S.fight; if (a !== 'me' || F.rite) return; F.rite = { uid: c.uid, id: c.id, up: c.up, hold: c.hold, n: 0, laid: F.round }; c.afield = true; fieldTally(S).laid++; say(S, 'rite', { id: c.id, uid: c.uid }); };
OPS.ally = function (S, a, c, n) { const F = S.fight; if (a !== 'me') return; if (F.ally) fall(S, 'me', true); const b = Math.max(1, num(S, n, a, c) + mods(S.me).c); F.ally = { uid: c.uid, id: c.id, up: c.up, hold: c.hold, body: b, max: b }; c.afield = true; say(S, 'ally', { id: c.id, uid: c.uid, n: b }); };
// your Rite counts n rounds more; your Rite does what it does when released, and stays; your ally gets Health back
OPS.ripen = function (S, a, c, n) { const R = S.fight.rite; if (!R) return; const was = isRipe(R); R.n += n || 1; say(S, 'ripen', { id: R.id, n: R.n, ripe: isRipe(R) && !was }); };
OPS.riteEcho = function (S) { const R = S.fight.rite; if (!R) return; const K = def(R); say(S, 'riteecho', { id: R.id, ripe: isRipe(R) }); run(S, 'me', R, isRipe(R) ? K.ripe : K.released); };
OPS.allyHeal = function (S, a, c, n) { const A = S.fight.ally; if (!A) return; const was = A.body; A.body = Math.min(A.max, A.body + num(S, n, a, c)); say(S, 'allyheal', { id: A.id, n: A.body - was }); };
Object.assign(ASK, { rite: S => !!S.fight.rite, riteRipe: S => isRipe(S.fight.rite), released: S => (S.fight.turn.released || 0) > 0, releasedRipe: S => !!S.fight.turn.releasedRipe, ally: S => !!S.fight.ally, foeRite: S => S.fight.foe.shown.some(c => !c.gone && !!def(c).ripePlays) });
Object.assign(COUNT, { riteRounds: S => S.fight.rite ? S.fight.rite.n : 0, field: S => (S.fight.rite ? 1 : 0) + (S.fight.ally ? 1 : 0), foeLost: S => S.fight.foe.lostNow });
Object.assign(MIND, { youRite: S => !!S.fight.rite, allyUp: S => !!S.fight.foe.ally }); Object.assign(WHEN, { youRite: ['a Rite of yours stands', 'no Rite of yours stands'], allyUp: ['the enemy’s ally stands', 'the enemy’s ally has fallen'] });
// A Rite of yours ends: released (what it gives depends on whether it is Ripe) or broken.
function endRite(S, how) { const F = S.fight, R = F.rite, T = fieldTally(S); if (!R) return; const K = def(R), ripe = isRipe(R); F.rite = null; if (!R.ghost) F.discard.push({ uid: R.uid, id: R.id, up: R.up, hold: R.hold, playedIn: F.round });   // playedIn: like a card played this round, it is not shuffled back before the round ends
  if (how === 'broken') { T.broken++; say(S, 'ritebroken', { id: R.id, n: R.n }); run(S, 'me', R, K.broken); if (F.pw.brokenGives && !F.done) run(S, 'me', R, K.released); return; }   // pw.brokenGives: a broken Rite still does what it does when released
  T[ripe ? 'ripe' : 'early']++; F.turn.released = (F.turn.released || 0) + 1; if (ripe) F.turn.releasedRipe = true; say(S, 'release', { id: R.id, uid: R.uid, ripe, n: R.n }); run(S, 'me', R, ripe ? K.ripe : K.released);
  const g = (F.pw.releaseGuard || 0) + (+F.turn.releaseGuard || 0); if (g && !F.done) OPS.fieldGuard(S, 'me', R, g); if (F.pw.releaseDraw && !F.done) draw(S, F.pw.releaseDraw); }   // pw: for the rest of the fight; turn: this round
// Why your Rite cannot be released now, or null where it can.
function releasable(S) { const F = S && S.fight, R = F && F.rite; if (!F || F.done) return 'No fight is under way.'; if (F.ask) return 'Choose first.'; if (!R) return 'No Rite of yours stands.';
  return isRipe(R) || !RULES.riteLock || F.turn.freeRite || !foeAttacks(S) ? null : 'This Rite is not Ripe. A Rite that is not Ripe cannot be released in a round in which the enemy attacks.'; }
function release(S) { if (releasable(S)) return false; const F = S.fight; F.ev = []; endRite(S, 'released'); if (!F.done) { spoilCheck(S); untilCheck(S); check(S); lookAgain(S); } return true; }
// When you end the round, before the enemy's cards: your Rite and your ally do what they do each round.
function fieldDeeds(S) { const F = S.fight, R = F.rite, A = F.ally; if (A && def(A).wardsRite) F.turn.riteFast = true;   // an ally that keeps the Rite from breaking does so for the whole of the round it ends at your side, also if it falls in it
  if (R && !F.done && (def(R).each || []).length) { say(S, 'ritedeed', { id: R.id, uid: R.uid }); run(S, 'me', R, def(R).each); }
  if (A && F.ally === A && !F.done && (def(A).deed || []).length) { say(S, 'allydeed', { id: A.id, uid: A.uid }); run(S, 'me', A, def(A).deed); } if ((R || A) && !F.done) { spoilCheck(S); untilCheck(S); } }
// When the enemy's cards have taken effect: your Rite breaks or counts the round, and an enemy's Rite that has stayed its rounds is Ripe.
function fieldRound(S) { const F = S.fight, f = F.foe, R = F.rite; if (F.done) return;
  if (R) { if (f.landed > 0 && !F.turn.riteFast) endRite(S, 'broken'); else { const was = isRipe(R); R.n += 1 + (F.ally ? def(F.ally).ripens || 0 : 0); say(S, 'ritecount', { id: R.id, n: R.n, ripe: isRipe(R) && !was }); } }
  // An enemy's Rite in its last round (k.ripens, set when the round's cards were shown) has prepared the card it plays when Ripe, as a Wind-up does. Stopped or put off, it has not ripened.
  for (const k of f.shown) { const K = def(k); if (!K.ripePlays || !k.ripens) continue; if (k.gone || f.stalled) { unprepare(f, K.ripePlays); continue; } if (f.since) delete f.since[k.id]; say(S, 'foeripe', { id: k.id, plays: K.ripePlays }); } }
{ const spoil0 = spoil; spoil = function (S, k) { const was = !!k.gone; spoil0(S, k); if (!was && k.gone && k.ripens) unprepare(S.fight.foe, def(k).ripePlays); }; }
{ const stand0 = stand; stand = function (S) { stand0(S); if (!S.fight.done) untilCheck(S); }; }   // a Stance effect may take the Health that stops a card which Stays
{ const settle0 = settle; settle = function (S) { fieldDeeds(S); if (S.fight.done) return; settle0(S); fieldRound(S); }; }
// A card that took its place on the field is in no pile while it stands there.
{ const play0 = play; play = function (S, uid) { const r = play0(S, uid); if (r) { const F = S.fight; for (const l of [F.discard, F.spent]) { const i = l.findIndex(k => k.afield); if (i >= 0) delete l.splice(i, 1)[0].afield; } } return r; }; }
// The enemy's ally stands from the first round on. A deck may hold a card that lays a Rite before the fight begins (`standsFirst`: the Rite's id, `standsAt`: the rounds it has stood already).
{ const reveal0 = reveal; reveal = function (S) { const F = S.fight, f = F.foe, D = FOES[f.id] || {}, K = D.ally && CARDS[D.ally];
    if (F.round === 1 && K && K.ally && f.ally === undefined) { const b = Math.floor(K.ally[0] + (K.ally[1] || 0) * f.lvl); f.ally = { id: D.ally, body: b, max: b }; prepare(f, D.ally); } reveal0(S);
    // the last round of an enemy's Rite: it does not prepare itself again, it prepares the card it plays when Ripe, so that you see that card a round ahead
    for (const k of f.shown) { const Kk = def(k); if (Kk.ripePlays && !k.gone && COUNT.stayed(S, 'foe', k) + 1 >= (Kk.ripeAt || 2)) { unprepare(f, k.id); prepare(f, Kk.ripePlays); k.ripens = true; } } }; }
{ const begin0 = begin; begin = function (S) { const F = begin0.apply(null, arguments), k = S.me.deck.find(k => def(k).standsFirst && CARDS[def(k).standsFirst]); if (k && !F.rite) { const K = def(k); F.rite = { uid: F.uid++, id: K.standsFirst, n: K.standsAt || 0, laid: 0, ghost: true }; fieldTally(S).laid++; } return F; }; }
// a card of the deck that takes from your greatest Health for each fight you win (`winCost`)
{ const finish0 = finish; finish = function (S, how) { finish0(S, how); if (how === 'slain' || how === 'broke') for (const k of S.me.deck) if (def(k).winCost) OPS.maxHealth(S, 'me', k, -def(k).winCost); }; }
// until(S, c) for a card that Stays until the enemy has lost Health: { what: 'health', need, have, stayed }
{ const until0 = until; until = function (S, c) { const K = def(c); if (!K.until || K.until.foeLost == null) return until0(S, c); return { what: 'health', need: K.until.foeLost, have: Math.min(K.until.foeLost, Math.max(0, S.fight.foe.lostNow)), stayed: COUNT.stayed(S, 'foe', c) }; }; }
// For the screens. field(S): what stands on the field, in numbers. previewRelease(S): what releasing your Rite now would do, played on a copy.
//   rite: { uid, id, up, n, at, ripe, left: rounds until it is Ripe, can: it can be released now, why: the reason it cannot, warded: it cannot break this round }
//   ally: { uid, id, up, body, max }    foeAlly: { id, body, max }
//   foeRite: { uid, id, n: rounds stayed, at, left: rounds until it is Ripe, plays: the card it then plays, need, have: the Health that ends it, and how much the enemy has lost this round }
function field(S) { const F = S && S.fight; if (!F || !F.turn) return { rite: null, ally: null, foeAlly: null, foeRite: null }; const R = F.rite, A = F.ally, why = R ? releasable(S) : null, k = F.foe.shown.find(c => !c.gone && def(c).ripePlays), K = k && def(k);
  return { rite: R ? { uid: R.uid, id: R.id, up: R.up, n: R.n, at: ripeAt(R), ripe: isRipe(R), left: Math.max(0, ripeAt(R) - R.n), can: !why, why, warded: !!(F.turn.riteFast || (A && def(A).wardsRite)) } : null,
    ally: A ? { uid: A.uid, id: A.id, up: A.up, body: A.body, max: A.max } : null, foeAlly: F.foe.ally ? Object.assign({}, F.foe.ally) : null,
    foeRite: K ? { uid: k.uid, id: k.id, n: COUNT.stayed(S, 'foe', k), at: K.ripeAt || 2, left: Math.max(1, (K.ripeAt || 2) - COUNT.stayed(S, 'foe', k)), plays: K.ripePlays, need: K.until && K.until.foeLost || 0, have: Math.max(0, F.foe.lostNow) } : null }; }
// what the round, ended now, would do to what stands on the field: asked of the copy the forecast has played to its end
function fieldFate(S, C) { const R0 = S.fight.rite, R1 = C.fight.rite, A0 = S.fight.ally, A1 = C.fight.ally, same = !!(A0 && A1 && A1.uid === A0.uid), f0 = S.fight.foe.ally, f1 = C.fight.foe.ally;
  return { rite: !R0 ? null : !R1 || R1.uid !== R0.uid ? 'breaks' : isRipe(R1) && !isRipe(R0) ? 'ripens' : 'holds', riteN: R0 && R1 && R1.uid === R0.uid ? R1.n : null, ally: A0 ? A0.body - (same ? A1.body : 0) : 0, allyFalls: !!A0 && !same, foeAlly: f0 ? f0.body - (f1 ? f1.body : 0) : 0, foeAllyFalls: !!f0 && !f1 }; }
function previewRelease(S) { const F0 = S && S.fight; if (!F0 || !F0.rite) return null; const why = releasable(S), R = F0.rite, out = { can: !why, why, ripe: isRipe(R), id: R.id }; if (why) return out; const C = clone(S); C.fight.ev = []; release(C); const f0 = F0.foe, f1 = C.fight.foe;
  return Object.assign(out, { guard: [Math.max(0, f0.guard || 0), Math.max(0, f1.guard || 0)], body: [Math.max(0, f0.body), Math.max(0, f1.body)], ally: [f0.ally ? f0.ally.body : 0, f1.ally ? f1.ally.body : 0], mine: [F0.me.guard, C.fight.me.guard], drew: C.fight.hand.length - F0.hand.length, done: C.fight.done || null }); }

// ---- THE HAND (added block): what the loads and the ties need (design/cards/hand.js; the rules of the run are in deeds.js) ----
// terms.war: this fight is in the lands of the war whose Banner you carry. terms.writ: in the lands of the realm that sealed your Writ. deeds.js sets both when the fight begins.
Object.assign(ASK, { warLand: S => !!term(S, 'war'), writLand: S => !!term(S, 'writ'), greatFoe: S => (FOES[S.fight.foe.id] || {}).role !== 'ordinary' });
// physic: your Bleed, Hex and Weakened are gone, and n Wounds leave your deck for the rest of the run, wherever they lie
OPS.physic = function (S, a, c, n) { const F = S.fight, M = F.me; M.bleed = 0; M.hex = 0; M.weak = 0; for (let i = 0; i < (n || 1); i++) { const j = S.me.deck.findIndex(k => k.id === 'wound'); if (j < 0) break; S.me.deck.splice(j, 1); for (const l of [F.hand, F.discard, F.draw]) { const w = l.findIndex(k => k.id === 'wound'); if (w >= 0) { l.splice(w, 1); break; } } say(S, 'mended', { id: 'wound' }); } };
OPS.foeGuard = function (S, a, c, n) { const x = num(S, n, a, c); S.fight.foe.guard += x; guardCame(S, 'foe', def(c).name, x); say(S, 'guard', { who: 'foe', n: x }); };
// ---- end of THE HAND ----

// ==== TRIAL 2: A ROUND PLAYED CARD BY CARD ====
// Off unless a fight's terms say so, or RULES.exchange, which the game's menu switches: it holds from the next fight on, and a fight under way keeps its rule.
// terms.exchange: true: after every card you play the enemy plays its next card, from left to right, and that card happens at once. When you end the round, the enemy plays what it has left.
// The enemy's attacks deal less at the lower levels (RULES.exchangeHit, by level): its first card comes when you have played a single one, so more of it reaches your Health.
// Its Guard and its Counter come with the card and not before. The cards themselves are the same. A Nerve spent and a Rite released are no card, and the enemy does not answer them.
{ const play0 = play, choose0 = choose, reply = S => { const F = S.fight; if (!F || F.done || F.ask || !F.turn.owes) return; F.turn.owes = false; if (F.foe.stalled) return; const c = F.foe.shown.find(c => !c.gone && !c.acted); if (!c) return; foeCard(S, c); if (!F.done) { spoilCheck(S); untilCheck(S); lookAgain(S); } };
  play = function (S, uid) { const r = play0(S, uid), F = S.fight; if (r && term(S, 'exchange') && !F.done) { F.turn.owes = true; reply(S); } return r; };
  choose = function (S, uids) { const r = choose0(S, uids); if (r) reply(S); return r; }; }

// ==== EXPANSION 2 (design/cards/expansion-2.js, play/game/EFFECTS.md "Expansion 2") ====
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
  returned: S => !!(NOW && (S.fight.turn.back || {})[NOW.uid]), oneAttackCard: S => ((S.fight.turn.kinds || {}).attack || 0) === 1, someLost: S => S.fight.turn.lost > 0, foeBusy: S => S.fight.foe.shown.some(c => !c.gone && windsUp(def(c))) || S.fight.foe.shown.filter(c => !c.gone).length >= 3, oneOfEach: S => { const k = S.fight.turn.kinds || {}; return !!(k.attack && k.guard && Object.keys(k).some(t => t !== 'attack' && t !== 'guard')); }, otherCard: S => x2Choices(S, k => !NOW || k.uid !== NOW.uid).length > 0, youRite: S => !!S.fight.rite });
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
  turnTop(S, a, c, kind, keep) { const F = S.fight, n = F.hand.length; draw(S, 1); const k = F.hand[n]; if (!k) return; const won = x2Kind(k) === kind; say(S, 'called', { won }); if (won) return OPS.effort(S, a, c, 1); if (!keep) { F.hand.splice(n, 1); F.discard.push(k); say(S, 'discarded', { id: k.id }); } },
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
{ const settle0 = settle; settle = function (S) { const F = S.fight, T = F.turn, L = lineOf(S).cards, me = { uid: 0, id: 'recruit' }, said = (F.ev || []).length;
    for (const p of (F.pledges || []).filter(p => p.at === F.round)) { F.pledges.splice(F.pledges.indexOf(p), 1); F.kept = (F.kept || 0) + 1; F.keptAt = F.round; say(S, 'pledgekept', { id: p.id }); run(S, 'me', p, p.fx); if (F.done) return; }
    for (const x of T.lastly || []) if (!F.done && test(S, x.q, 'me')) run(S, 'me', x.c, x.fx);
    if (F.pw.twoOaths) { const k = T.kinds || {}; if (!k.attack) x2Flat(S, { id: 'valgaroaths' }, 10 + mods(S.me).g); if (!k.guard) lose(S, 'foe', 6, 'price'); }
    if (F.pw.longWatch) { const x = F.pw.longWatch + Math.min(4 * F.pw.longWatch, F.pw.longWatch * COUNT.inHandNow(S)); OPS.bleed(S, 'me', me, x); } for (const x of T.credit || []) if (T.reached >= x.min && !F.done) run(S, 'me', x.c, x.fx);
    if (F.rite && def(F.rite).firm) T.riteFast = true; if ((F.ev || []).length > said) { spoilCheck(S); untilCheck(S); check(S); } if (F.done) return;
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

// ==== EXPANSION 3O begin: somebody who walks with you and has cards of their own (terms.friend), and terms.openDraw ====
// terms.friend = { id, name, of: the trait of the cards they learn, l: [{ id, up }], plays: how many they may play in this fight, learns, rest: they play none }
// F.friend     = the same, and used: how many they have played, l[i].out: this one is played, got: the card they learned in this fight
// friendNo(S, i) says why they cannot play that card now, or null. friendPlay(S, i) plays it: it costs no Effort, it is yours for as long as it happens, and it goes back to them afterwards.
// A rule of the enemy that forbids a kind of card is meant for you, and does not hold for them. terms.openDraw: so many cards more in your hand when the fight begins
ASK.poor = S => S.me.coin < 10;   // you have less than 10 coin (Owed Nothing)
ASK.alone = S => !S.me.followers.length;   // nobody follows you (Bare Is Your Back)
const friendLearns = (F, c) => { const f = F.friend, K = def(c); return !!f && f.learns && !f.got && !c.friend && has(K, f.of) && !has(K, 'used') && K.type !== 'burden' && K.cost != null && !K.enemy && !f.l.some(k => k.id === c.id); };
const friendAway = F => { for (const k of ['hand', 'draw', 'discard', 'spent']) if (F[k].some(c => c.friend)) F[k] = F[k].filter(c => !c.friend); };
function friendNo(S, i) { const F = S.fight, f = F && F.friend, k = f && f.l[i]; if (!k || F.done) return 'No fight is under way.'; if (f.rest) return `${f.name} plays no card in this fight.`; if (f.used >= f.plays) return `${f.name} has played ${f.plays === 1 ? 'a card' : `${f.plays} cards`} in this fight.`; if (k.out) return `${f.name} has played this card in this fight.`; return refusal(S, { uid: -1, id: k.id, up: k.up, friend: true }); }
function friendPlay(S, i) { if (friendNo(S, i)) return false; const F = S.fight, f = F.friend, k = f.l[i], c = { uid: F.uid++, id: k.id, friend: true }; if (k.up) c.up = true; F.hand.push(c); if (!play(S, c.uid)) { F.hand = F.hand.filter(x => x !== c); return false; } k.out = true; f.used++; F.ev.splice(1, 0, { t: 'friend', id: k.id, name: f.name }); friendAway(F); return true; }
{ const begin0 = begin, next0 = nextRound, refusal0 = refusal, cost0 = cost, play0 = play;
  begin = function (S, id, lvl, terms) { const F = begin0(S, id, lvl, terms), T = terms && terms.friend, n = term(S, 'openDraw', 0); if (T) F.friend = Object.assign({ used: 0, got: null }, T, { l: T.l.map(k => Object.assign({}, k)) }); if (n && !F.done) draw(S, n); return F; };
  nextRound = function (S) { if (S.fight.friend) friendAway(S.fight); next0(S); };
  cost = function (S, c) { const x = cost0(S, c); return c.friend && x != null ? 0 : x; };
  refusal = function (S, c) { if (!c.friend) return refusal0(S, c); const E = FOES[S.fight.foe.id] || {}, was = E.forbids; E.forbids = null; try { return refusal0(S, c); } finally { if (was === undefined) delete E.forbids; else E.forbids = was; } };
  play = function (S, uid) { const F = S.fight, c = F && !F.done && F.friend ? F.hand.find(c => c.uid === uid) : null, learns = c && friendLearns(F, c), ok = play0(S, uid); if (ok && learns) { F.friend.got = c.up ? { id: c.id, up: true } : { id: c.id }; F.ev.push({ t: 'friendlearns', id: c.id, name: F.friend.name }); } return ok; }; }
// ==== EXPANSION 3O end ====
// ==== EXPANSION 3R: the repairs (design/cards/expansion-3r.js, play/game/EFFECTS.md "Expansion 3: the repairs") begin ====
Object.assign(PRINTS, { guardFlat: 'n', recallLess: 'n' });
Object.assign(ASK, { backTurned: S => ASK.foeIdle(S) || ASK.foeWeak(S) });   // the enemy is Open or Weakened
Object.assign(COUNT, { effortLeft: S => Math.max(0, S.fight.turn.effort), force: S => S.fight.turn.companions + S.fight.turn.heavy,
  gathered: (S, a, c) => (c && c.gathered) || 0,                                                                             // what a card in play has counted for itself (gather)
  stood: (S, a, c) => c && c.n != null ? c.n : S.fight.rite ? S.fight.rite.n : 0 });                                          // the rounds a Rite has stood, also while it is being released
Object.assign(OPS, {
  guardFlat(S, a, c, n) { const x = num(S, n, a, c); if (a === 'foe') { if (x > 0) S.fight.lateGuard = { n: x, from: def(c).name }; return; } if (x > 0 && !S.fight.pw.noGuard) x2Flat(S, c, x); },                     // Guard to which Finesse adds nothing. An enemy has it from the next round on, since the Guard of a round is gone when the round ends
  gather(S, a, c, n) { c.gathered = (c.gathered || 0) + n; },
  // Doom that grows: r rounds from now n Health, and `step` more for each Curse card played before then, `most` more in all
  doomGrows(S, a, c, r, n, step, most) { S.fight.doom.push({ at: S.fight.round + r, n, on: other(a), step, room: most, by: c.uid }); say(S, 'doom', { n }); },
  // This round and the next ones your attacks deal n more and your cards give no Guard
  mist(S, a, c, n, rounds) { const F = S.fight; F.mist = { n: ((F.mist && F.mist.to >= F.round && F.mist.n) || 0) + n, to: F.round + rounds - 1 }; F.turn.edge += n; F.pw.noGuard = 1; say(S, 'power', { k: 'mist' }); },
  // Take a card of one type out of the discard pile, or out of the draw pile, and let it cost less the next time it is played
  recallLess(S, a, c, type, less) { const l = xNames(S, S.fight.discard.filter(k => def(k).type === type && k.uid !== c.uid)); if (!l.length) return say(S, 'nothing', {}); ask(S, c, 'Choose a card to take into your hand', l.map(k => ({ uid: k.uid, id: k.id, up: k.up, fx: [['lessIt', k.uid, less], ['takeBack', k.uid]] }))); },
  fetchLess(S, a, c, type, n) { const F = S.fight; for (let i = 0; i < n; i++) { const j = F.draw.findIndex(k => def(k).type === type); if (j < 0) return; const k = F.draw.splice(j, 1)[0]; k.less = (k.less || 0) + 1; take(S, k); } },
  lessIt(S, a, c, uid, n) { const k = S.fight.discard.find(k => k.uid === uid); if (k) k.less = (k.less || 0) + n; },
  shedBurdens(S) { const F = S.fight; for (const k of F.hand.filter(k => def(k).type === 'burden')) { F.hand.splice(F.hand.indexOf(k), 1); F.spent.push(k); say(S, 'gone', { id: k.id }); } },
  standTo(S, a, c) { const F = S.fight; if (F.draw.some(k => def(k).type === 'companion')) return OPS.fetch(S, a, c, 'companion', 1); OPS.muster(S, a, c, 1); },
  stillHeld(S) { const F = S.fight; for (const l of [F.hand, F.draw, F.discard]) for (const k of l) if (def(k).unplayed && def(k).type !== 'burden') k.hold = true; },   // Still Water: the cards with an Unplayed effect stay in the hand
  coat(S, a, c, n, hex) { const P = S.fight.pw; P.coat = (P.coat || 0) + n; P.coatHex = Math.max(P.coatHex || 0, hex); say(S, 'power', { k: 'coat' }); } });
// each attack of yours by itself: Butcher's Eye (7 Health or more), Coat the Blade (the next few that take Health)
RULES.butcherAt = 7;
{ const hit0 = OPS.hit; OPS.hit = function (S, a, c, n, o) { const F = S.fight; if (a !== 'me' || !(F.pw.butcher || F.pw.coat)) return hit0(S, a, c, n, o); const times = o && o.times ? num(S, o.times, a, c) : 1, o1 = Object.assign({}, o, { times: null });
    for (let i = 0; i < times && !F.done; i++) { const was = F.turn.reached; hit0(S, a, c, n, o1); const got = F.turn.reached - was; if (F.done || got <= 0) continue; if (F.pw.butcher && got >= RULES.butcherAt) OPS.bleed(S, a, c, F.pw.butcher); if (F.pw.coat > 0) { F.pw.coat--; OPS.hexFlat(S, a, c, F.pw.coatHex); } } }; }
// playing a card: a Doom that grows with Curse cards, and a card in play that waits for your n-th attack of the round (lasts.attack: [n, fx])
{ const play0 = play; play = function (S, uid) { const F = S.fight; if (!F || F.done || !F.turn) return play0(S, uid); const c = F.hand.find(k => k.uid === uid), was = F.turn.attacks, K = c && def(c); if (!play0(S, uid)) return false; if (F.done) return true;
    if (K.type === 'curse') for (const d of F.doom) if (d.step && d.by !== uid && d.room > 0) { const x = Math.min(d.step, d.room); d.n += x; d.room -= x; say(S, 'doom', { n: d.n }); }
    for (const k of xIn(S).slice()) { const L = def(k).lasts.attack; if (L && was < L[0] && F.turn.attacks >= L[0]) { say(S, 'power', { k: 'inplay' }); run(S, 'me', k, L[1]); } } return true; }; }
// the enemy breaks: Nowhere to Run, once in a fight
{ const check0 = check; check = function (S) { const F = S.fight, was = F.foe.broke; check0(S); if (!was && F.foe.broke && !F.done && F.pw.onBreak) { const n = F.pw.onBreak; delete F.pw.onBreak; lose(S, 'foe', n, 'price'); check0(S); } }; }
// Run It Down: while it Bleeds, the enemy cannot get away
{ const trails = S => S.fight.pw.trail && S.fight.foe.bleed > 0, still = (S, go) => { const P = S.fight.pw, had = P.noEscape; P.noEscape = 1; try { return go(); } finally { if (had == null) delete P.noEscape; else P.noEscape = had; } };
  const flight0 = flight; flight = function (S) { return S && S.fight && trails(S) ? still(S, () => flight0(S)) : flight0(S); }; const leaves0 = OPS.leaves; OPS.leaves = function (S, a, c, peace) { return trails(S) && !peace ? still(S, () => leaves0(S, a, c, peace)) : leaves0(S, a, c, peace); }; }
// a new round: Red Mist, and what the first attack of each round deals more
{ const nextRound0 = nextRound; nextRound = function (S) { const F = S.fight, M = F.mist; if (M && F.round + 1 > M.to) { delete F.pw.noGuard; F.mist = null; } nextRound0(S); if (F.done) return; if (F.mist) F.turn.edge += F.mist.n; if (F.pw.firstEdge && F.round > 1) F.turn.once += F.pw.firstEdge; }; }
{ const grows0 = grows; grows = function (K) { const m = grows0(K), g = (K.type === 'rite' && grows0({ fx: [].concat(K.each || [], K.released || [], K.ripe || []) })) || {}; for (const k in g) if (!m[k]) m[k] = g[k]; return m; }; }   // what a Rite does and grows by
// ---- the second laws of the lands, as far as they act inside a fight (run.js, LAND2, says which fight is under which; the words are in data/x3r.js). Each is a term of the fight ----
// crowd [coin, guard, rounds]: at the end of rounds 1 to `rounds` the side that lost less Health in the round is paid, you in coin, the enemy in Guard for the next round.
// hours [every, n]: in every such round each attack of both sides deals n less. slowed [effort, cards]: in round 1 you have so much less (below 0: more). watch n: in round 1 the enemy shows n cards more and you draw n more.
// answer n: in every n-th round the first attack card of each side happens twice. bare n: an attack that Guard stops completely still takes n Health. water [guard, health]: at the end of a round each side loses so much Guard, or Health if it has none.
// rise [you, enemy]: the first time a side falls it stands up again with that part of its maximum Health. wall [guard, n]: the first time a side has half its Health or less it gains Guard and its attacks deal n more.
// air [round, n]: from the end of that round on both sides lose n Health. ice [at, n, foe]: every attack card of either side is a crack, and the side that makes the last loses n (the enemy `foe`, where that is given). hunger [you, enemy]: the first attack of a side in a round that takes Health heals it.
{ const TERMS2 = ['bare', 'hunger'], other2 = a => a === 'me' ? 'foe' : 'me', heal2 = (S, a, n) => { const F = S.fight, m = S.me, x = a === 'me' ? Math.min(n, m.max - m.body) : Math.min(n, F.foe.max - F.foe.body); if (x <= 0) return; if (a === 'me') m.body += x; else F.foe.body += x; say(S, 'heal', { who: a, n: x }); };
  const crack = (S, a) => { const F = S.fight, T = term(S, 'ice'); if (!T || F.done) return; F.cracks = (F.cracks || 0) + 1; if (F.cracks < T[0]) return; F.cracks = 0; say(S, 'power', { k: 'ice' }); lose(S, a, a === 'foe' && T[2] != null ? T[2] : T[1], 'law'); check(S); };
  const wall = S => { const F = S.fight, T = term(S, 'wall'); if (!T || F.done || !F.turn) return; F.walled = F.walled || {};
    if (!F.walled.me && S.me.body <= S.me.max / 2) { F.walled.me = 1; if (!F.pw.noGuard) { F.me.guard += T[0]; guardCame(S, 'me', 'The law of this land', T[0]); say(S, 'guard', { who: 'me', n: T[0] }); } F.pw.edge += T[1]; }
    if (!F.walled.foe && F.foe.body <= F.foe.max / 2) { F.walled.foe = 1; F.foe.guard += T[0]; guardCame(S, 'foe', 'The law of this land', T[0]); say(S, 'guard', { who: 'foe', n: T[0] }); F.foe.bonus += T[1]; } };
  const hit0 = OPS.hit; OPS.hit = function (S, a, c, n, o) { const F = S.fight; if (!F.terms || !TERMS2.some(k => F.terms[k])) return hit0(S, a, c, n, o); const times = o && o.times ? num(S, o.times, a, c) : 1, o1 = Object.assign({}, o, { times: null }), bare = term(S, 'bare'), H = term(S, 'hunger'), took = () => a === 'me' ? F.turn.reached : F.foe.landed;
    for (let i = 0; i < times && !F.done; i++) { const was = took(), from = F.ev.length; hit0(S, a, c, n, o1); const e = F.ev.slice(from).find(e => e.t === 'hit' && e.who === a); if (F.done || !e) continue;
      if (bare && e.n > 0 && e.guard >= e.n) { lose(S, other2(a), bare, 'law'); check(S); }
      if (H && !F.done && took() > was) { const k = a === 'me' ? 'fedMe' : 'fedFoe'; if (!F.turn[k]) { F.turn[k] = 1; heal2(S, a, H[a === 'me' ? 0 : 1]); } } } };
  const play0 = play, choose0 = choose, again = S => { const F = S.fight, c = F.turn && F.turn.again; if (!c || F.done || F.ask) return; F.turn.again = null; say(S, 'power', { k: 'answer' }); run(S, 'me', c, def(c).fx); if (!F.done) { spoilCheck(S); check(S); lookAgain(S); } };
  play = function (S, uid) { const F = S.fight, c = F && !F.done ? F.hand.find(k => k.uid === uid) : null, atk = !!c && def(c).type === 'attack', copy = c && { uid: c.uid, id: c.id, up: c.up, blest: c.blest }; if (!play0(S, uid)) return false; if (!atk || F.done) return true;
    const n = term(S, 'answer'); if (n && F.round % n === 0 && !F.turn.answered) { F.turn.answered = 1; F.turn.again = copy; again(S); } if (!F.done) crack(S, 'me'); return true; };
  choose = function (S, uids) { const r = choose0(S, uids); if (r && S.fight && !S.fight.done) again(S); return r; };
  const foeCard0 = foeCard; foeCard = function (S, c) { const F = S.fight, hit = strikes(S, c, true), n = term(S, 'answer'); foeCard0(S, c); if (!hit || F.done) return;
    if (n && F.round % n === 0 && !F.turn.foeAnswered) { F.turn.foeAnswered = 1; say(S, 'power', { k: 'answer' }); run(S, 'foe', c, (def(c).fx || []).filter(e => e[0] !== 'guard')); if (F.done) return; } crack(S, 'foe'); };
  const check0 = check; check = function (S) { const F = S.fight, T = term(S, 'rise'); if (T && !F.done) { F.rose = F.rose || {};
      if (S.me.body <= 0 && !F.rose.me) { const was = S.me.body; F.rose.me = 1; S.me.body = Math.max(1, Math.ceil(S.me.max * T[0])); say(S, 'heal', { who: 'me', n: S.me.body - was }); say(S, 'power', { k: 'rise' }); }
      if (S.me.body > 0 && F.foe.body <= 0 && !F.rose.foe) { const f = F.foe, was = f.body; F.rose.foe = 1; f.body = Math.max(1, Math.ceil(f.max * T[1])); f.breakAt = 0; f.broke = 0; f.brokeAt = 0; say(S, 'heal', { who: 'foe', n: f.body - was }); say(S, 'power', { k: 'rise' }); } }
    check0(S); wall(S); };
  const nextRound0 = nextRound; nextRound = function (S) { const F = S.fight, f = F.foe, first = F.round === 0, slow = term(S, 'slowed'), watch = term(S, 'watch'), H = term(S, 'hours');
    if (first && slow) { F.nx.effort -= slow[0]; F.nx.draw -= slow[1]; } if (first && watch) { F.nx.draw += watch; f.pace += watch; } if (F.rung) { f.hitMod += F.rung; F.rung = 0; }
    nextRound0(S); if (first && watch) f.pace -= watch; if (H && F.round % H[0] === 0) { F.rung = H[1]; F.turn.edge -= H[1]; f.hitMod -= H[1]; }
    if (F.paid2) { f.guard += F.paid2; guardCame(S, 'foe', 'The law of this land', F.paid2); F.paid2 = 0; } if (F.lateGuard) { f.guard += F.lateGuard.n; guardCame(S, 'foe', F.lateGuard.from, F.lateGuard.n); F.lateGuard = null; } wall(S); };
  const settle0 = settle; settle = function (S) { const F = S.fight, f = F.foe; settle0(S); if (F.done) return; const C = term(S, 'crowd'), W = term(S, 'water'), A = term(S, 'air');
    if (C && F.round <= C[2]) { const me = F.turn.lost, foe = f.lostNow; if (me < foe) { S.me.coin += C[0]; F.crowdPaid = (F.crowdPaid || 0) + C[0]; say(S, 'coin', { n: C[0] }); } else if (foe < me) F.paid2 = C[1]; }
    if (W) for (const a of ['me', 'foe']) { const x = side(S, a); if (x.guard > 0) x.guard = Math.max(0, x.guard - W[0]); else lose(S, a, W[1], 'law'); check(S); if (F.done) return; }
    if (A && F.round >= A[0]) { lose(S, 'foe', A[1], 'law'); check(S); if (F.done) return; lose(S, 'me', A[1], 'law'); check(S); } }; }
// ==== EXPANSION 3R end ====
// ==== EXPANSION 3C begin (The Old Things: design/cards/expansion-3c.js, play/game/EFFECTS.md "Expansion 3, The Old Things") ====
// Eight enemies with a rule of their own (FOES[id].odd), and the effects of 35 cards. Nothing above is changed: OPS, ASK and COUNT grow, and functions are wrapped.
// What an enemy asks of you (which card the Bride plays, whether you give up a Burden, what you sell) is no F.ask: it never stops the round. It has an answer that stands from the start,
//   you may change it (pickOffer), and it is carried out when the card that asks takes effect. So preview() is right at every moment for the answer that stands.
// Kept in the fight: foe.offer { at, pair, sel } (the Bride) · foe.wheel (steps the Mill's wheel has turned) · foe.ajar (steps the door stands open) · foe.rendered, foe.sold · F.tally (cards you have played against the counted stone)
//   F.lent { attribute: points } · turn.give (the Burden you give) · turn.sell (the attribute you sell) · did { id, up, dealt, guard } (the last card you played this round) · F.after3 (what is still to happen of the card you are playing)
const c3Unseen = S => !!(S.blind && S.fight.blind);   // only for the playtest: in its head, a bot that does not look at the question of an enemy plays on as if there were none (x3c.test.js --question)
const c3Odd = S => (FOES[S.fight.foe.id] || {}).odd || null;
const c3Learn = (S, ids) => { const l = (S.seen = S.seen || {})[S.fight.foe.id] = S.seen[S.fight.foe.id] || []; for (const id of ids) if (!l.includes(id)) l.push(id); };
const c3Entry = (S, id) => S.fight.foe.shown.find(k => k.id === id && !k.gone && !k.acted) || null;
const c3Burdens = S => { const seen = {}; return S.fight.hand.filter(k => def(k).type === 'burden' && k.id !== 'promise' && !seen[k.id] && (seen[k.id] = 1)); };
const c3Price = S => 14 + 3 * (S.fight.foe.lvl || 0);   // what the One Who Lends Names pays for 2 points
const c3Sells = S => ATTR.filter(k => (S.me.attr[k] || 0) >= 2);
const c3Dam = S => { const D = S.fight.dam; return D && S.fight.round <= D.to ? D : null; };
// damage a card of yours deals beside its attack: a plain number, and no attack
function c3Hit(S, c, n) { const F = S.fight, f = F.foe; let x = f.natures.includes('bodiless') ? Math.floor(n / 2) : n; if (F.turn.dud) x = 0; const g = Math.min(f.guard, x); f.guard -= g; const al = shield(S, 'foe', x - g); say(S, 'hit', { who: 'me', n: x, guard: g, ally: al, body: x - g - al, card: def(c).name, uid: c.uid }); if (al) shielded(S, 'foe', al); lose(S, 'foe', x - g - al, 'blow'); check(S); }
const c3Bare = S => { const F = S.fight; if (F.turn && F.turn.bare) { F.me.guard = 0; F.foe.guard = 0; } };
// the wheel of the Mill: the card at which it stands lies among the enemy's cards, and turns into the next one
function c3Turn(S, n) { if (c3Unseen(S)) return; const f = S.fight.foe, W = (FOES[f.id] || {}).wheel, k = W && f.shown.find(k => k.wheel && !k.acted); if (!k) return; f.wheel += n; k.id = W[f.wheel % W.length]; k.gone = (f.unlearned || []).includes(k.id) || !!(S.fight.turn.plainOnly && x2Kind(k) === 'other'); say(S, 'wheel', { id: k.id, n }); }
Object.assign(COUNT, {
  unspent: S => c3Unseen(S) ? 0 : S.fight.turn.effort, mirror: S => c3Unseen(S) ? 0 : (S.fight.did || {}).dealt || 0, tally: S => (S.fight.tally || 0) % 3, ajar: S => S.fight.foe.ajar || 0, wheeled: S => { const f = S.fight.foe, W = (FOES[f.id] || {}).wheel; return W ? Math.floor((f.wheel || 0) / W.length) : 0; },
  rendered: S => S.fight.foe.rendered || 0, sold: S => S.fight.foe.sold || 0, sworn: S => COUNT.oaths(S) + COUNT.litany(S), tallyAll: S => S.fight.playedAll || 0, bestAttr: S => Math.max(0, ...ATTR.map(k => S.me.attr[k] || 0)),
  paidThird: S => Math.floor(COUNT.paidCoin(S) / 3), theirOdd: S => S.fight.foe.shown.filter(k => !k.gone && x2Kind(k) === 'other').length,
  laidDown: S => { const F = S.fight; return F.turn.laidDown != null ? F.turn.laidDown : [F.hand, F.draw, F.discard].reduce((n, l) => n + l.filter(k => def(k).type === 'burden').length, 0); } });
Object.assign(ASK, { onlyCard: S => S.fight.turn.played === 1, thirdPlay: S => S.fight.turn.played === 2, mirrorNone: S => { const d = S.fight.did; return !!d && !d.dealt && !d.guard; },
  renders: S => { const id = S.fight.turn.give; return !!id && S.fight.hand.some(k => k.id === id); } });
Object.assign(OPS, {
  // ---- the enemies ----
  render(S) { const F = S.fight, i = F.hand.findIndex(k => k.id === F.turn.give); if (i < 0) return; const k = F.hand.splice(i, 1)[0], j = S.me.deck.findIndex(d => d.id === k.id); if (j >= 0) S.me.deck.splice(j, 1); F.foe.rendered = (F.foe.rendered || 0) + 1; F.turn.give = null; say(S, 'mended', { id: k.id }); },
  mirrorGuard(S, a, c, most) { const d = S.fight.did; if (d && d.guard) S.fight.foe.nextGuard = (S.fight.foe.nextGuard || 0) + Math.min(most, d.guard); },
  saved(S, a, c, most) { if (!c3Unseen(S)) S.fight.nx.effort += Math.min(most, S.fight.turn.effort); },
  recount(S) { S.fight.tally = 0; say(S, 'tally', { n: 0 }); }, ajar(S, a, c, n) { S.fight.foe.ajar = (S.fight.foe.ajar || 0) + n; say(S, 'ajar', { n: S.fight.foe.ajar }); },
  buyName(S, a, c) { const F = S.fight, f = F.foe, m = S.me, k = F.turn.sell; if (!k || !c3Sells(S).includes(k)) return; const L = F.lent = F.lent || {}; m.attr[k] -= 2; L[k] = (L[k] || 0) + 2; if (k === 'will' && m.nerveMax > 1) { m.nerveMax--; F.lentNerve = (F.lentNerve || 0) + 1; m.nerve = Math.min(m.nerve, m.nerveMax); }
    const n = c3Price(S); m.coin += n; F.turn.sell = null; f.sold = (f.sold || 0) + 1; say(S, 'coin', { n }); say(S, 'sold', { attr: k, n: 2 }); OPS.bonus(S, a, c, 1); },
  // ---- your cards ----
  bareAll(S) { const F = S.fight; F.turn.bare = true; for (const w of ['me', 'foe']) { const n = side(S, w).guard; if (n) say(S, 'broken', { who: w, n }); } c3Bare(S); },
  foeNow(S) { const F = S.fight, f = F.foe; if (f.stalled) return; for (const k of f.shown.slice()) { if (F.done) return; if (!k.gone && !k.acted) foeCard(S, k); } if (!F.done) { spoilCheck(S); check(S); } },
  twiceIn(S, a, c, n) { const T = S.fight.turn; (T.twiceAt = T.twiceAt || []).push(T.played + n); }, warm(S) { S.fight.turn.warmAt = lineOf(S).cards.length + 1; }, mouth(S, a, c, n) { S.fight.turn.mouth = n; },
  swapGuard(S, a, c, most) { const F = S.fight, m = Math.min(most, F.me.guard), t = Math.min(most, F.foe.guard); if (!m && !t) return say(S, 'nothing', {}); F.me.guard += t - m; F.foe.guard += m - t; guardCame(S, 'me', def(c).name, t - m); guardCame(S, 'foe', def(c).name, m - t); say(S, 'swapped', { me: t, foe: m }); },
  plainRound(S) { const T = S.fight.turn, f = S.fight.foe; T.plainOnly = true; for (const k of f.shown) if (!k.gone && !k.acted && x2Kind(k) === 'other') { k.gone = true; if (def(k).wind) unprepare(f, def(k).wind); say(S, 'delayed', { id: k.id, never: true }); } },
  dogs(S, a, c, n, each) { const F = S.fight, l = F.discard.filter(k => def(k).type === 'companion').slice(-n); for (const k of l) { const r = { c: Object.assign({}, k), fx: def(k).fx }; if (F.after3) F.after3.runs.push(r); else run(S, 'me', r.c, r.fx); } if (F.after3) for (let i = l.length; i < n; i++) F.after3.runs.push({ c: { uid: c.uid, id: 'recruit' }, fx: [['hit', each]] }); },
  dam(S, a, c, n, k, max) { const F = S.fight; F.dam = { to: F.round + n - 1, k, max, sum: 0 }; say(S, 'power', { k: 'dam' }); }, peace(S, a, c, n) { const F = S.fight; F.peaceTo = F.round + n - 1; F.turn.peace = true; F.turn.untouched = true; },
  allDown(S) { const F = S.fight; let n = 0; for (const p of ['hand', 'draw', 'discard']) { const l = F[p].filter(k => def(k).type === 'burden'); F[p] = F[p].filter(k => def(k).type !== 'burden'); F.spent.push(...l); n += l.length; for (const k of l) say(S, 'gone', { id: k.id }); } F.turn.laidDown = n; } });
// ---- what an attack deals: none by a card the stone does not count, none under a truce, none before the dam breaks; and never less than the round demands ----
const c3Floor = (S, a, c) => { const F = S.fight, T = F.turn; let x = T.floorHit; if (a === 'me') return x - atkBonus(S, a, c) - T.once; if (!F.foe.natures.includes('mindless')) x += Math.max(0, T.cut); if (dulled(S, true)) x = 2 * x - 1; if (faltered(S, c)) x *= 2; return x - atkBonus(S, a, c); };
{ const hit0 = OPS.hit; OPS.hit = function (S, a, c, n, o) { const F = S.fight, T = F.turn, D = a === 'me' ? c3Dam(S) : null, none = a === 'me' && (T.dud || T.peace || D); if (!none && T.floorHit == null) return hit0(S, a, c, n, o); const times = o && o.times ? num(S, o.times, a, c) : 1, o1 = Object.assign({}, o, { times: null });
    for (let i = 0; i < times && !F.done; i++) { let x = num(S, n, a, c); if (T.floorHit != null) x = Math.max(x, c3Floor(S, a, c)); if (!none) { hit0(S, a, c, x, o1); continue; }
      const once = T.once; if (D && !T.dud && !T.peace) { let y = x + atkBonus(S, a, c) + once; if (T.capHit != null) y = Math.min(y, T.capHit); if (F.foe.armour && !(o && o.pierce) && !T.pierce) y -= F.foe.armour; if (F.foe.natures.includes('bodiless') && !(o && o.holy) && !T.blessed) y = Math.floor(y / 2); D.sum += Math.max(0, y); }
      hit0(S, a, c, -9999, o1); if (T.dud) T.once = once; } }; }
{ const foeHit0 = foeHit; foeHit = function (S, c) { const x = foeHit0(S, c), T = S.fight.turn; return x > 0 && T && T.floorHit != null ? Math.max(x, T.floorHit) : x; }; }
{ const bonus0 = atkBonus, midwife = S => S.fight.pw.midwife ? S.fight.pw.midwife * Math.min(8, Math.floor(Math.max(0, S.fight.foe.hex) / 2)) : 0; atkBonus = function (S, a, c) { return bonus0(S, a, c) + (a === 'me' ? midwife(S) : 0); };
  const worth0 = worth; worth = function (S, who, c, K, k, n, g, whole) { const w = worth0(S, who, c, K, k, n, g, whole), F = S && S.fight && S.fight.turn ? S.fight : null, more = (from, x) => { if (x) { w.parts.push({ from, n: x }); w.value += x; } }; if (!F) return w; const hitting = k === 'a' || (k === 'c' && K.type === 'companion' && x2Hits(K.fx));
    if (who === 'me' && hitting) more('midwife', midwife(S)); if (who === 'me' && k === 'g' && K.type === 'guard') more('guardMore', F.pw.guardMore || 0); if (hitting && F.turn.floorHit != null && w.value < F.turn.floorHit) more('floor', F.turn.floorHit - w.value); return w; }; }
{ const lose0 = lose; lose = function (S, a, n, why) { const F = S.fight, T = F.turn; if (a === 'foe' && T) { if (T.dud) return 0; if (T.foeCap != null) n = Math.min(n, Math.max(0, T.foeCap - F.foe.lostNow)); } const x = lose0(S, a, n, why); if (x > 0 && T && T.firstBlood) { const m = T.firstBlood; T.firstBlood = 0; lose(S, a, m, 'price'); } return x; }; }
// ---- Guard: more from your Guard cards, and none in a round of Shields Down ----
for (const k of ['guard', 'fieldGuard', 'foeGuard', 'stealGuard', 'swapGuard']) { const op0 = OPS[k]; OPS[k] = function (S, a, c) { const F = S.fight; if (F.turn.bare) return; if (k === 'guard' && a === 'me' && F.pw.guardMore && def(c).type === 'guard') F.turn.guardOnce += F.pw.guardMore; return op0.apply(this, arguments); }; }
// ---- playing a card: what happens a second time, and what the rules of the round and of the enemy make of it ----
const c3Fx = K => (K.fx || []).filter(e => !['rite', 'ally', 'twiceIn', 'shut'].includes(e[0]));   // of a card that takes effect again: what takes its place on the field does so once
const c3Seen = (S, A) => { for (const e of S.fight.ev.slice(A.at)) if (e.who === 'me' && !e.field && !e.back) { if (e.t === 'hit') A.dealt += e.n; else if (e.t === 'guard') A.guard += e.n; } A.at = S.fight.ev.length; };
function c3After(S) { const F = S.fight, A = F.after3, T = F.turn; if (!A) return; const was = NOW;
  while (!F.done && !F.ask && A.runs.length) { const r = A.runs.shift(); NOW = r.c; run(S, 'me', r.c, r.fx); NOW = was; delete T.spentGuard; delete T.paidCoin; delete T.thrown; delete T.laidDown; }
  if (!F.done && !F.ask && A.crossed) { const t = def(A.c).type; if (t === 'attack') { if (!T.bare) x2Flat(S, A.c, A.crossed); } else if (t === 'guard') c3Hit(S, A.c, A.crossed); A.crossed = 0; }
  c3Seen(S, A); F.did = { id: A.c.id, up: A.c.up, dealt: A.dealt, guard: A.guard }; if (F.done || F.ask) return; F.after3 = null; T.dud = false; if (A.mouth && T.mouth > 0) { T.mouth--; draw(S, 1); } c3Bare(S); spoilCheck(S); untilCheck(S); check(S); lookAgain(S); }
{ const play0 = play; play = function (S, uid) { const F = S.fight; if (!F || F.done || F.ask) return false; const c = F.hand.find(k => k.uid === uid); if (!c || refusal(S, c)) return false; const T = F.turn, K = def(c), again = (T.twiceAt || []).filter(n => n === T.played).length + (F.playedAll ? 0 : Math.max(0, ...S.me.deck.map(k => def(k).thrice || 0))), copy = Object.assign({}, c, { paid: cost(S, c) }), counts = c3Odd(S) === 'counted' && !c3Unseen(S);
    F.after3 = { c: copy, runs: [], crossed: T.crossed || 0, mouth: !!T.mouth, dealt: 0, guard: 0, at: 0 }; T.dud = counts && (F.tally || 0) % 3 !== 2; delete T.laidDown;
    if (!play0(S, uid)) { F.after3 = null; T.dud = false; return false; } F.playedAll = (F.playedAll || 0) + 1; if (counts) { F.tally = (F.tally || 0) + 1; say(S, 'tally', { n: F.tally % 3 }); }
    if (F.done) { F.after3 = null; return true; } for (let i = 0; i < again; i++) F.after3.runs.push({ c: copy, fx: c3Fx(K) }); if (again) say(S, 'again', { id: c.id, n: again }); c3After(S); if (!F.done) c3Turn(S, 1); return true; }; }
{ const choose0 = choose; choose = function (S, uids) { const F = S.fight, A = F && F.after3, T = F && F.turn, r = choose0(S, uids); if (r && A && F.after3 === A) { A.at = 0; c3After(S); } return r; }; }
{ const refusal0 = refusal; refusal = function (S, c) { const F = S.fight; if (F && !F.done && !F.ask && F.turn && F.turn.plainOnly && def(c).cost != null && !['attack', 'guard'].includes(def(c).type)) return 'You can play only attack cards and Guard cards this round.'; return refusal0(S, c); }; }
{ const foeCard0 = foeCard; foeCard = function (S, c) { const T = S.fight.turn; c3Bare(S); if (T.plainOnly && x2Kind(c) === 'other') { c.gone = true; return; } return foeCard0(S, c); }; }
{ const release0 = release; release = function (S) { const r = release0(S); if (r) c3Bare(S); return r; }; }
// ---- the cards of the round: the Bride's two, the wheel, the door, and the Guard the shadow took from you ----
{ const layDown0 = layDown; layDown = function (S) { const F = S.fight, f = F.foe, D = FOES[f.id] || {}, room = n => { while (f.shown.length > RULES.foeCards - n) { const i = f.shown.findLastIndex(k => !k.forced); f.shown.splice(i < 0 ? f.shown.length - 1 : i, 1); } };
    if (D.offers) { if (f.sameNext) { const own = f.sameNext.filter(id => !D.offers.flat().includes(id)); f.sameNext = null; if (own.length) f.shown = own.map(id => ({ uid: F.uid++, id, forced: true })); }
      const was = f.offer, owed = was ? was.pair[1 - was.sel] : null, at = was ? was.at + 1 : 0, pair = D.offers[at % D.offers.length]; room(owed ? 2 : 1); f.offer = { at, pair, sel: 0 }; f.shown.unshift({ uid: F.uid++, id: pair[0], asked: true }); if (owed) f.shown.unshift({ uid: F.uid++, id: owed, up: true, forced: true, owed: true }); c3Learn(S, pair); }
    if (D.wheel) { room(1); f.wheel = f.wheel == null ? 0 : f.wheel + 1; f.shown.push({ uid: F.uid++, id: D.wheel[f.wheel % D.wheel.length], wheel: true }); c3Learn(S, D.wheel); }
    if (D.odd === 'door') f.ajar = (f.ajar || 0) + 1;
    layDown0(S); if (D.wheel) { const n = f.shown.reduce((t, k) => t + (k.gone ? 0 : def(k).turns || 0), 0); if (n) c3Turn(S, n); }
    if (f.nextGuard) { f.guard += f.nextGuard; guardCame(S, 'foe', 'What you did in the round before', f.nextGuard); f.nextGuard = 0; } }; }
{ const planCards0 = planCards; planCards = function (id, lvl, pace) { const D = FOES[id] || {}, l = planCards0(id, lvl, pace); for (const x of [].concat(D.offers ? D.offers.flat() : [], D.wheel || [])) if (!l.includes(x)) l.push(x); return l; };
  const cardsAt0 = cardsAt; cardsAt = function (id, lvl, pace) { const D = FOES[id] || {}, [a, b] = cardsAt0(id, lvl, pace), n = D.offers ? 2 : D.wheel ? 1 : 0; return n ? [Math.min(RULES.foeCards, a + 1), Math.min(RULES.foeCards, b + n)] : [a, b]; }; }
// ---- a new round ----
{ const nextRound0 = nextRound; nextRound = function (S) { const F = S.fight, T = F.turn; F.did = null;
    if (!T) F.nx.draw -= Math.max(0, ...S.me.deck.map(k => def(k).thrice ? def(k).thriceLess || 0 : 0));
    else { F.after3 = null; if (F.pw.lesson && T.last && F.endedOn && T.last !== F.endedOn) { F.nx.effort += F.pw.lesson; F.nx.draw += F.pw.lesson; } if (F.pw.fair) F.nx.once += 3 + Math.min(F.pw.fair, T.lost);
      if (T.warmAt != null) for (const e of lineOf(S).cards.slice(T.warmAt)) { const i = F.discard.findIndex(k => k.uid === e.uid); if (i >= 0) F.draw.push(F.discard.splice(i, 1)[0]); } }
    nextRound0(S); if (F.done) return; if (F.peaceTo >= F.round) { F.turn.peace = true; F.turn.untouched = true; }
    const D = F.dam; if (D && F.round > D.to) { F.dam = null; const n = Math.min(D.max, Math.floor(D.sum * (1 + D.k))); if (n > 0) { lose(S, 'foe', n, 'price'); spoilCheck(S); check(S); } } }; }
// the fight ends: what was lent comes back
{ const finish0 = finish; finish = function (S, how) { const F = S.fight, m = S.me; finish0(S, how); if (F.lent && !F.attr0) for (const k in F.lent) m.attr[k] = (m.attr[k] || 0) + F.lent[k]; if (F.lentNerve) m.nerveMax += F.lentNerve; F.lent = null; F.lentNerve = 0; }; }
// ---- the questions ---- offer(S): null, or { by, uid (the card that asks), fixed (why the answer cannot be changed any more, or null), opts: [{ key, on, card, attr, coin }] }. The first answer is the one that stands from the start.
function offer(S) { const F = S && S.fight; if (!F || F.done || !F.turn) return null; const odd = c3Odd(S), T = F.turn, f = F.foe;
  if (odd === 'bride') { const k = f.shown.find(k => k.asked && !k.gone && !k.acted), O = f.offer; return !k || !O ? null : { by: odd, uid: k.uid, fixed: T.played || T.released ? 'You have already played a card this round.' : null, opts: O.pair.map((id, i) => ({ key: String(i), on: O.sel === i, card: { id }, then: { id: O.pair[1 - i], up: true } })) }; }
  if (odd === 'fat') { const k = c3Entry(S, 'so_render'); return !k ? null : { by: odd, uid: k.uid, fixed: null, opts: [{ key: 'none', on: !ASK.renders(S) }].concat(c3Burdens(S).map(b => ({ key: b.id, on: T.give === b.id && ASK.renders(S), card: { id: b.id } }))) }; }
  if (odd === 'names') { const k = c3Entry(S, 'so_price'); return !k ? null : { by: odd, uid: k.uid, fixed: null, opts: [{ key: 'none', on: !T.sell }].concat(c3Sells(S).map(a => ({ key: a, on: T.sell === a, attr: a, coin: c3Price(S) }))) }; }
  return null; }
function pickOffer(S, key) { const O = offer(S), F = S.fight; if (!O || O.fixed || F.ask || !O.opts.some(o => o.key === key)) return false; F.ev = [];
  if (O.by === 'bride') { const f = F.foe, k = f.shown.find(k => k.uid === O.uid); f.offer.sel = +key; k.id = f.offer.pair[+key]; if (!f.showed.includes(k.id)) f.showed.push(k.id); lookAgain(S); }
  if (O.by === 'fat') F.turn.give = key === 'none' ? null : key; if (O.by === 'names') F.turn.sell = key === 'none' ? null : key; return true; }
// through the door: the fight ends, nothing is won, and the run puts you where the door leads (run.js, doorTo)
function goThrough(S) { const F = S.fight; if (!F || F.done || F.ask || c3Odd(S) !== 'door') return false; F.ev = []; F.through = { steps: F.foe.ajar || 1 }; finish(S, 'left'); return true; }
// what the rule of this enemy comes to at this moment, for the screen: null for every other enemy
function oddity(S) { const F = S && S.fight, D = F && FOES[F.foe.id]; if (!F || !F.turn || !D || !D.odd) return null; const f = F.foe, o = { odd: D.odd, offer: offer(S) };
  if (D.odd === 'well') Object.assign(o, { left: F.turn.effort, heals: c3Entry(S, 'so_leave') ? Math.min(4 * F.turn.effort, Math.max(0, f.max - f.body)) : 0 }); if (D.odd === 'fat') o.given = f.rendered || 0; if (D.odd === 'shadow') o.did = F.did ? Object.assign({}, F.did) : null;
  if (D.odd === 'counted') { o.count = (F.tally || 0) % 3; o.next = o.count + 1; o.counts = o.count === 2; } if (D.odd === 'door') { o.steps = f.ajar || 1; o.to = (F.leads || [])[Math.min(o.steps, (F.leads || []).length) - 1] || null; }
  if (D.odd === 'mill') { const W = D.wheel, k = f.shown.find(k => k.wheel); Object.assign(o, { at: (f.wheel || 0) % W.length, laps: COUNT.wheeled(S), stopped: !k || !!k.acted, wheel: W.map((id, i) => ({ id, after: (i - (f.wheel || 0) % W.length + W.length) % W.length })) }); }
  if (D.odd === 'names') { o.sold = f.sold || 0; o.lent = Object.assign({}, F.lent); o.price = c3Price(S); } return o; }
// ==== EXPANSION 3C end ====

// ==== EXPANSION 3A begin (design/cards/expansion-3a.js, play/game/EFFECTS.md "Expansion 3, part 1") ====
// The Long Winter: Frozen cards, cards that get cheaper, eight enemies with a law of their own (FOES[id].law and the field that does it), enemy cards hidden from you, and gear that is used by a button.
const wD = S => FOES[S.fight.foe.id] || {}, wNum = (S, n) => Array.isArray(n) ? n[0] + Math.floor(n[1] * (S.fight.foe.lvl || 0)) : n;   // a number of a law: [at level 0, more a level]
const TOOLS = { of: () => null };   // the gear by its id: run.js fills this in
{ const def0 = def; def = function (c) { if (c && typeof c.id === 'string' && c.id.startsWith('tool:')) { const G = TOOLS.of(c.id.slice(5)) || {}; return { id: c.id, name: G.name || '', type: 'trick', cost: 0, tier: G.tier || 0, text: (G.use || {}).text || '', fx: (G.use || {}).fx || [], traits: [] }; } return def0(c); }; }
{ const say0 = say; say = function (S, t, o) { if (t === 'hit' && o && o.who === 'foe' && S.fight.turn) S.fight.turn.stopped = (S.fight.turn.stopped || 0) + (o.guard || 0); return say0(S, t, o); }; }   // what your Guard has blocked this round

// ---- hidden cards ---- k.veil on a shown card of the enemy: you know that it is there, and not what it is. For every question of your cards it counts as an attack, so that none of them gives it away
const veiled = S => S.fight && S.fight.foe.shown.some(k => k.veil && !k.gone && !k.acted);
const openly = (S, f) => { if (!veiled(S)) return f(); const F = S.fight.foe, all = F.shown; F.shown = all.filter(k => !k.veil || k.gone || k.acted); try { return f(); } finally { F.shown = all; } };
function unveil(S) { const F = S.fight; let n = 0; for (const k of F.foe.shown) if (k.veil) { delete k.veil; n++; veilLearn(S, k.id); for (const g of F.foe.guardFrom || []) if (g.veil === k.uid) { g.from = def(k).name; delete g.veil; } } if (n) say(S, 'unveiled', { n }); return n; }
function veilLearn(S, id) { const f = S.fight.foe, l = (S.seen = S.seen || {})[f.id] = S.seen[f.id] || []; if (!l.includes(id)) l.push(id); if (!f.showed.includes(id)) f.showed.push(id); }
{ const read0 = ASK.read, quiet0 = ASK.foeQuiet, best0 = COUNT.theirBest, attacks0 = COUNT.theirAttacks, foeAttacks0 = ASK.foeAttacks, test0 = test, idle0 = ASK.foeIdle, preview0 = preview, free0 = releasable;
  ASK.read = S => openly(S, () => read0(S)); ASK.foeQuiet = S => !veiled(S) && quiet0(S); ASK.foeAttacks = S => veiled(S) || foeAttacks0(S); ASK.foeIdle = S => (!veiled(S) || !!S.fight.turn.open || !!S.fight.pw.open) && idle0(S);
  COUNT.theirBest = S => openly(S, () => best0(S)); COUNT.theirAttacks = S => openly(S, () => attacks0(S)) + S.fight.foe.shown.filter(k => k.veil && !k.gone && !k.acted).length;
  test = function (S, q, a) { return a !== 'foe' && q && q.shows != null && veiled(S) ? openly(S, () => test0(S, q, a)) : test0(S, q, a); };
  releasable = function (S) { const no = free0(S), F = S && S.fight; return no || !F || !veiled(S) || isRipe(F.rite) || !RULES.riteLock || F.turn.freeRite ? no : 'This Rite is not Ripe. While a card of the enemy is hidden from you, only a Ripe Rite can be released.'; };
  // the forecast of the round leaves the hidden cards out, and says how many there are (`unseen`)
  preview = function (S) { if (!S.fight || S.fight.done || !veiled(S)) return preview0(S); const C = clone(S); let n = 0; for (const k of C.fight.foe.shown) if (k.veil && !k.gone && !k.acted) { k.gone = true; n++; } const P = preview0(C); return P && Object.assign(P, { unseen: n }); }; }

// ---- questions and counts ----
{ const otherIn = (S, f) => S.fight.hand.some(k => (!NOW || k.uid !== NOW.uid) && f(k)), costly = (S, k) => def(k).type !== 'burden' && def(k).cost != null && !def(k).costAll && (cost(S, k) || 0) > 0;
  Object.assign(ASK, { noAttackLast: S => S.fight.round > 1 && !S.fight.attackedLast, bigInHand: S => otherIn(S, k => (cost(S, k) || 0) >= 2), otherCostly: S => otherIn(S, k => costly(S, k)), otherAny: S => otherIn(S, () => true),
    foeStarved: S => (S.fight.foe.starved || 0) > 0, foeTookNone: S => S.fight.foe.landed === 0, foeWholeLast: S => S.fight.round > 1 && S.fight.foe.lostLast <= 0, foeWalled: S => S.fight.foe.guard > 10 });
  Object.assign(COUNT, { blockedLast: S => S.fight.stoppedLast || 0, lastBlow: S => S.fight.turn.lastBlow || 0, quietRounds: S => S.fight.quiet || 0, eaten: S => S.fight.foe.eaten || 0, frozenHand: S => S.fight.hand.filter(k => k.frost).length,
    bigHand: (S, a, c) => S.fight.hand.filter(k => (!c || k.uid !== c.uid) && (cost(S, k) || 0) >= 2).length, riteStood: (S, a, c) => c && c.n != null ? c.n : S.fight.rite ? S.fight.rite.n : 0,
    // the Guard this card took from the enemy; before it is played: what it would take now
    guardTaken: (S, a, c) => { const T = S.fight.turn; if (T.guardTaken != null) return T.guardTaken; const e = c ? (def(c).fx || []).find(e => e[0] === 'breakGuard') : null; return Math.min(S.fight.foe.guard, e && e[1] != null ? e[1] : 99); } });
  Object.assign(OPS, {
    // ---- Frozen ---- n more cards of the hand become Frozen when the next round begins
    freezeNext(S, a, c, n) { const F = S.fight; F.freeze = (F.freeze || 0) + n; say(S, 'power', { k: 'freeze' }); },
    // ---- cards of yours ----
    keepHand(S) { const F = S.fight; F.turn.keepHand = true; if (F.closing) wKeep(S); },
    bankFire(S, a, c) { ask(S, c, 'Choose a card to put by', S.fight.hand.filter(k => costly(S, k)).map(k => ({ uid: k.uid, hand: true, fx: [['bankIt', k.uid]] })), 'Put by'); },
    bankIt(S, a, c, uid) { const F = S.fight, i = F.hand.findIndex(k => k.uid === uid); if (i < 0) return; const k = F.hand.splice(i, 1)[0]; (F.banked3 = F.banked3 || []).push({ at: F.round + 1, k }); say(S, 'gone', { id: k.id }); },
    coal(S, a, c, n) { ask(S, c, 'Choose a card that costs less', S.fight.hand.filter(k => costly(S, k)).map(k => ({ uid: k.uid, hand: true, fx: [['coalIt', k.uid, n]] })), 'Warm it'); },
    coalIt(S, a, c, uid, n) { const k = S.fight.hand.find(k => k.uid === uid); if (k) k.coal = (k.coal || 0) + n; },
    warmHand(S, a, c, n) { const F = S.fight; for (const k of F.hand) if (def(k).cost != null) k.warm = [F.round, (k.warm && k.warm[0] === F.round ? k.warm[1] : 0) + n]; say(S, 'power', { k: 'warm' }); },
    tithe(S, a, c, base, per, most) { ask(S, c, 'Choose a card to give up', S.fight.hand.map(k => ({ uid: k.uid, hand: true, fx: [['putAway', k.uid], ['hit', base + Math.min(most, per * (cost(S, k) || 0))]] })), 'Give it'); },
    bleedEach(S, a, c, n) { const F = S.fight; for (let i = 0, x = 1 + Math.min(n, COUNT.companionsNow(S)); i < x && !F.done; i++) OPS.bleedNow(S, a); },
    // the enemy plays only the first n cards it shows. always: also where the enemy is Mindless
    onlyFirst(S, a, c, n, always) { const f = S.fight.foe; if (f.natures.includes('mindless') && !always) return say(S, 'immune', { what: 'stall' }); let i = 0, did = 0; for (const k of f.shown) { if (k.gone || k.acted || i++ < n) continue; k.gone = true; did++; if (def(k).wind) unprepare(f, def(k).wind); if (def(k).counter) f.counter = Math.max(0, f.counter - def(k).counter); say(S, 'delayed', { id: k.veil ? null : k.id, never: true }); } if (!did) say(S, 'nothing', {}); },
    // ---- gear that is used: numbers to which your attributes add nothing ----
    flatGuard(S, a, c, n) { x2Flat(S, c, n); }, thin(S, a, c, n) { S.fight.turn.thin = (S.fight.turn.thin || 0) + n; }, unveilNow(S) { unveil(S); },
    // ---- cards of the enemy ----
    veilNext(S, a, c, n) { S.fight.veilMore = (S.fight.veilMore || 0) + n; }, eatMore(S, a, c, n) { S.fight.turn.eatMore = (S.fight.turn.eatMore || 0) + n; },
    onceNextMe(S, a, c, n) { S.fight.nx.once += n; } }); }
const wKeep = S => { for (const k of S.fight.hand) if (!k.hold && !has(def(k), 'held')) { k.hold = true; k.hold1 = true; } };
// the leftmost n cards of the hand that cost Effort at all (gear may keep your cards from it: kit.noFrost). One that is Frozen already stays as it is
function freeze(S, n) { if ((S.me.kit || {}).noFrost) return 0; let did = 0; for (const k of S.fight.hand.filter(k => def(k).type !== 'burden' && def(k).cost != null && !def(k).costAll).slice(0, n)) if (!k.frost) { k.frost = 1; did++; say(S, 'frozen', { uid: k.uid, id: k.id }); } return did; }
{ const break0 = OPS.breakGuard; OPS.breakGuard = function (S, a, c, n) { const T = side(S, other(a)), g = T.guard; break0(S, a, c, n); if (a === 'me') S.fight.turn.guardTaken = Math.max(0, g - T.guard); }; }
{ const bleed0 = OPS.bleed; OPS.bleed = function (S, a, c, n) { return a === 'me' && wD(S).noBleed ? say(S, 'immune', { what: 'bleed' }) : bleed0(S, a, c, n); }; }

// ---- what a card costs ----
const wLess = (S, c, K) => K.lessPer ? Math.min(K.lessPer[2] || 99, Math.floor(COUNT[K.lessPer[0]](S, 'me', c) / K.lessPer[1])) : 0;   // a third number: the most it can be less
{ const cost0 = cost; cost = function (S, c) { let x = cost0(S, c); if (x == null) return x; const K = def(c), F = S.fight; if (K.costAll) return x; x -= wLess(S, c, K) + (c.coal || 0) + (c.warm && c.warm[0] === F.round ? c.warm[1] : 0); return Math.max(0, x + (c.frost || 0)); }; }
{ const lit0 = lit; lit = function (c, S) { if (lit0(c, S)) return true; const F = S.fight, K = def(c); return !!(F && !F.done && F.turn && K.lessPer && K.cost != null && wLess(S, c, K) > 0); }; }

// ---- playing a card ----
{ const play0 = play; play = function (S, uid) { const F = S.fight; if (!F || F.done || F.ask) return false; const c = F.hand.find(k => k.uid === uid); if (!c || refusal(S, c)) return false; const T = F.turn, K = def(c), thin = T.thin || 0; delete T.guardTaken;
    if (!play0(S, uid)) return false; delete c.frost; delete c.warm; delete T.guardTaken; if (F.done) return true;
    if (K.type === 'companion' && F.pw.quarters) x2Flat(S, { id: 'winterquarters' }, F.pw.quarters + mods(S.me).c);
    if (thin) { lose(S, 'me', thin, 'price'); F.paid = (F.paid || 0) + thin; check(S); } return true; }; }

// ---- the Health one single hit takes ---- (To the Bone counts it; the Bear's Wind-ups ask for a large one)
const spoilBlowAt = (S, c) => { const n = def(c).spoilBlow; return n ? n + Math.floor((S.fight.foe.lvl || 0) / RULES.spoilEvery) : 0; };
{ const lose0 = lose; lose = function (S, a, n, why) { const F = S.fight, x = lose0(S, a, n, why); if (a === 'foe' && why === 'blow' && F.turn) { const T = F.turn; T.lastBlow = x; T.bestHit = Math.max(T.bestHit || 0, x); for (const k of F.foe.shown) { const at = spoilBlowAt(S, k); if (at && x >= at && !k.gone && !k.acted) spoil(S, k); } } return x; }; }

{ const text0 = text; text = function (card, S, who) { const w = text0(card, S, who); return who === 'foe' && def(card).spoilBlow && S && S.fight ? w.replace(/(one single hit that takes) \[\d+\]/, `$1 [${spoilBlowAt(S, card)}]`) : w; }; }

// ---- the laws of the eight enemies (each is a field of its data; the words are in its `law`) ----
const wFar = S => { const n = wD(S).farOff; return !!n && S.fight.round % n !== 0; };   // the Sled is far off
const wMissing = S => { const t = wD(S).thaws; return t && S.fight.foe.guard != null ? Math.floor(Math.max(0, wNum(S, t.wall) - S.fight.foe.guard) / t.per) : 0; };   // the Guard the Thaw has lost
MIND.far = S => wFar(S); WHEN.far = ['the enemy is far off', 'the enemy is here']; MIND.fed = S => !!S.fight.foe.fedAt && S.fight.foe.fedAt === S.fight.round - 1; WHEN.fed = ['the enemy has eaten in the round before', 'the enemy has not eaten in the round before'];
{ const atk0 = atkBonus; atkBonus = function (S, a, c) { return atk0(S, a, c) + (a === 'foe' ? wMissing(S) : 0); }; }
{ const worth0 = worth; worth = function (S, who, c, K, k, n, g, whole) { const w = worth0(S, who, c, K, k, n, g, whole); if (who === 'foe' && k === 'a' && S && S.fight && S.fight.turn) { const x = wMissing(S); if (x) { w.parts.push({ from: 'law', n: x }); w.value += x; } } return w; }; }
{ const hit0 = OPS.hit; OPS.hit = function (S, a, c, n, o) { if (a !== 'me' || !wFar(S)) return hit0(S, a, c, n, o); const F = S.fight, times = o && o.times ? num(S, o.times, a, c) : 1, o1 = Object.assign({}, o, { times: null });
    for (let i = 0; i < times && !F.done; i++) { const more = atkBonus(S, a, c) + F.turn.once; hit0(S, a, c, Math.floor(Math.max(0, num(S, n, a, c) + more) / 2) - more, o1); } }; }
// the cards of the round are laid down: the ice round the Thaw, and the cards the Night hides
{ const lay0 = layDown; layDown = function (S) { const F = S.fight, f = F.foe, D = wD(S), t = D.thaws, seen = ((S.seen || {})[f.id] || []).slice(), showed = f.showed.slice(), told = f.told || [];
    if (t) { f.keep = true; f.guard = F.round === 1 ? wNum(S, t.wall) : Math.max(0, f.guard - t.falls); } lay0(S); if (t) { const g = (f.guardFrom || [])[0]; if (g && /^Kept/.test(g.from)) g.from = 'The ice around the enemy'; }
    const n = D.veils ? D.veils.reduce((x, [at, n]) => F.round >= at ? n : x, 0) + (F.veilMore || 0) : F.veilMore || 0; F.veilMore = 0; let left = n; f.told = [];
    for (let i = f.shown.length - 1; i > 0 && left > 0; i--) { const k = f.shown[i]; left--; if (told.includes(k.id)) continue; k.veil = true; for (const g of f.guardFrom || []) if (g.from === def(k).name && !g.veil) { g.from = 'A hidden card'; g.veil = k.uid; } }
    if (veiled(S)) { for (const k of f.shown) if (k.veil && !f.shown.some(o => o.id === k.id && !o.veil)) { if (!seen.includes(k.id)) S.seen[f.id] = S.seen[f.id].filter(id => id !== k.id); if (!showed.includes(k.id)) f.showed = f.showed.filter(id => id !== k.id); } } }; }
{ const settle0 = settle; settle = function (S) { const F = S.fight, f = F.foe, D = wD(S), T = F.turn;
    if (veiled(S)) { if (F.blind) { for (const k of f.shown) if (k.veil && D.plain) k.id = D.plain; }   // the bots try things on a copy: there a hidden card is the enemy's plain attack, because they do not know it either
      else for (const k of f.shown) if (k.veil) veilLearn(S, k.id); }
    settle0(S); if (F.done) return; const struck = !!T.struck, landed = f.landed || 0;
    if (D.starves && struck && !brokenNow(f)) { const L = D.starves; if (landed >= L.need) { if (f.starved) { f.bonus -= f.starved; f.starved = 0; say(S, 'law', { k: 'fed' }); } } else { const x = Math.min(L.by, L.most - (f.starved || 0)); if (x > 0) { f.starved = (f.starved || 0) + x; f.bonus += x; say(S, 'law', { k: 'starved', n: x }); say(S, 'stronger', { n: x }); } } }
    if (D.eats) { const L = lineOf(S).cards.slice(-1 - (T.eatMore || 0)).reverse(); for (const e of L) { if ((f.eaten || 0) >= D.eats.cards) break; const i = F.discard.findIndex(k => k.uid === e.uid); if (i < 0) continue; const k = F.discard.splice(i, 1)[0], x = Math.min(D.eats.most - (f.fedBy || 0), def(k).cost || 0); F.spent.push(k); f.eaten = (f.eaten || 0) + 1; say(S, 'law', { k: 'eats', id: k.id, n: x }); if (x > 0) { f.fedBy = (f.fedBy || 0) + x; f.bonus += x; say(S, 'stronger', { n: x }); } } }
    if (D.hungers) { const H = D.hungers; if (landed >= wNum(S, H.need)) { f.rage = 0; f.fedAt = F.round; say(S, 'law', { k: 'fed' }); } else f.rage += struck && !landed ? 2 : 1; }
    // the sun rises: the fight is over, and it is won. It counts neither as slain nor as let go
    if (D.sunrise && F.round >= D.sunrise && !F.done) { F.outlasted = true; const l = S.letgo; finish(S, 'broke'); S.letgo = l; say(S, 'law', { k: 'sunrise' }); } }; }
// ---- the round ends, and a new one begins ----
{ const end0 = endRound; endRound = function (S) { const F = S.fight; if (F && !F.done && !F.ask && F.turn.keepHand) wKeep(S); return end0(S); }; }
{ const next0 = nextRound; nextRound = function (S) { const F = S.fight, T = F.turn; F.foe.told = F.ahead && F.ahead[0] ? F.ahead[0].slice() : [];
    if (T) { const n = (T.kinds || {}).attack || 0; F.attackedLast = n > 0; F.quiet = n ? 0 : (F.quiet || 0) + 1; F.stoppedLast = T.stopped || 0; if (F.pw.rations) { F.nx.effort += F.pw.rations; F.nx.draw -= F.pw.rations; } }
    next0(S); if (F.done) return; for (const b of (F.banked3 || []).filter(b => b.at <= F.round)) { F.banked3.splice(F.banked3.indexOf(b), 1); b.k.warm = [F.round, 99]; F.hand.push(b.k); say(S, 'draw', { uid: b.k.uid }); }
    if (F.round >= 4 && (S.me.kit || {}).dawn) F.turn.effort += S.me.kit.dawn;   // The Lantern of the Ninth Night
    const n = (wD(S).freezes || 0) + (F.freeze || 0); F.freeze = 0; if (n) freeze(S, n); }; }
// The law of this enemy as it stands, for the screens (an older `law` that is only a string is a note for foes.md): { name, text (its words with the numbers of this level), now: what it comes to in this round, short, hot } or null
function law(S) { const F = S && S.fight, D = F ? wD(S) : {}, W = D.law; if (!W || !W.text || !F.turn) return null; const f = F.foe, T = F.turn, N = {}; for (const o of [D.starves, D.thaws, D.eats, D.hungers, { sunrise: D.sunrise }]) for (const k in o || {}) if (!Array.isArray(o[k]) || typeof o[k][0] === 'number') N[k] = wNum(S, o[k]);
  const out = { name: W.name, text: W.text.replace(/\{(\w+)\}/g, (_, k) => `[${N[k]}]`), now: null, short: null, hot: false, icon: 'fight' }, set = (short, now, hot, icon) => Object.assign(out, { short, now, hot: !!hot, icon: icon || out.icon });
  if (D.starves) set(`attacks +${f.starved || 0}`, f.starved ? `The enemies’ attacks deal [${f.starved}] more damage. Let them take [${N.need}] Health in one round to end this.` : 'The enemies’ attacks deal no more damage than usual.', f.starved > 0);
  if (D.freezes) { const n = F.hand.filter(k => k.frost).length; set(n === 1 ? '1 card' : `${n} cards`, n ? `Frozen cards in your hand: [${n}].` : 'There is no Frozen card in your hand.', n > 0, 'effort'); }
  if (D.thaws) { const x = wMissing(S); set(`attacks +${x}`, `The enemy has [${f.guard}] Guard of [${N.wall}]. Its attacks deal [${x}] more damage.`, x > 0, 'guard'); }
  if (D.eats) { const n = 1 + (T.eatMore || 0) + f.shown.filter(k => !k.gone && !k.acted && (def(k).fx || []).some(e => e[0] === 'eatMore')).length, full = D.eats.cards - (f.eaten || 0), L = full > 0 ? lineOf(S).cards.slice(-n).filter(e => F.discard.some(k => k.uid === e.uid)).slice(-full) : [], names = L.map(e => def(e).name); Object.assign(out, { eats: L.map(e => e.uid) }); set(full <= 0 ? 'full' : names.length ? names.join(', ') : 'none yet', (full <= 0 ? `The enemy has eaten [${D.eats.cards}] cards. It eats no more.` : names.length ? `If the round ends now, the enemy eats ${names.join(' and ')}.` : 'If the round ends now, the enemy eats nothing.') + (f.fedBy ? ` Its attacks deal [${f.fedBy}] more damage from what it has eaten.` : ''), names.length > 0, 'card'); }
  if (D.farOff) { const far = wFar(S); set(far ? (D.farOff - F.round % D.farOff === 1 ? 'next round' : `in ${D.farOff - F.round % D.farOff} rounds`) : 'now', far ? `The enemy is far off. Rounds until it is here: [${D.farOff - F.round % D.farOff}].` : 'The enemy is here this round. Your attacks deal their full damage.', !far, 'hourglass'); }
  if (f.shown.some(k => def(k).spoilBlow)) { const k = f.shown.find(k => def(k).spoilBlow), at = spoilBlowAt(S, k), best = T.bestHit || 0; set(k.gone ? 'stopped' : `best hit ${best} of ${at}`, k.gone ? 'The great blow is stopped.' : `Your best single hit this round took [${best}] Health. It takes [${at}] to stop the great blow.`, !k.gone, 'body'); }
  if (D.hungers) { const calm = MIND.fed(S); set(calm ? 'fed' : String(f.rage), calm ? 'The enemy has eaten. It does not attack this round.' : `The enemy’s hunger is [${f.rage}]. It ends when the enemy takes [${N.need}] Health or more from you in one round.`, !calm && f.rage > 2, 'bleed'); }
  if (D.sunrise) { const left = Math.max(0, D.sunrise - F.round); set(`round ${F.round} of ${D.sunrise}`, left ? `The sun rises after round [${D.sunrise}]. Rounds to go after this one: [${left}].` : 'The sun rises when this round ends. If you are alive then, you have won.', left < 3, 'hourglass'); }
  return out; }

// ---- gear that you use ---- once in a fight each, for no Effort. It is no card: nothing that counts cards counts it. F.used holds the round in which each was used
function tools(S) { const F = S && S.fight; return Object.values((S && S.me && S.me.gear) || {}).map(id => TOOLS.of(id)).filter(G => G && G.use).map(G => ({ id: G.id, name: G.name, text: G.use.text, used: spentTool(F, G), each: G.use.each || null, why: toolWhy(S, G.id) })); }
const spentTool = (F, G) => { const n = (F && F.used && F.used[G.id]) || 0; return G.use.each === 'round' && n !== F.round ? 0 : n; };   // use.each 'round': its button is there again in the next round
function toolWhy(S, id) { const F = S && S.fight, G = TOOLS.of(id), U = G && G.use; if (!F || F.done) return 'No fight is under way.'; if (!U || !Object.values(S.me.gear || {}).includes(id)) return 'You do not have this with you.'; if (F.ask) return 'Choose first.'; if (spentTool(F, G)) return U.each === 'round' ? 'Used this round.' : `Used in round ${F.used[id]} of this fight.`;
  if (U.from && F.round < U.from) return `It can only be used from round ${U.from} on.`; return U.needs && !test(S, U.needs, 'me') ? U.needsText || 'Not now.' : null; }
function useTool(S, id) { if (toolWhy(S, id)) return false; const F = S.fight, G = TOOLS.of(id); F.ev = []; F.blow = null; (F.used = F.used || {})[id] = F.round; say(S, 'tool', { id, name: G.name }); run(S, 'me', { uid: 0, id: 'tool:' + id }, G.use.fx); if (!F.done) { spoilCheck(S); untilCheck(S); check(S); lookAgain(S); } return true; }
// ==== EXPANSION 3A end ====

// ==== EXPANSION 3B: The Unburied (design/cards/expansion-3b.js, play/game/EFFECTS.md "Expansion 3, The Unburied") begin ====
// Cards of yours: struck (an Ally: fx each time an attack takes Health from it), lies (fx at the start of each round while the card is in your discard pile), saves (an Ally that keeps you alive once),
//   lasts: { shuffled: fx each time the discard pile becomes the draw pile, played: [type, fx] each time you play a card of that type, twoDeeds: your Ally does what it does each round twice }
// Enemies: getsUp { body, unless }, rentBack (a share of its full Health), burdenHeal n, burdenToll n, learns n, voicesOf and soloOf { voice: card }, gifts. State in the fight: foe.upAgain, F.rent, F.sins, k.shroud (the round in which a card is covered), F.uTally, foe.learnt, foe.silent, F.gifts.
const uFoe = S => FOES[S.fight.foe.id] || {}, uPiles = S => { const F = S.fight; return [F.hand, F.draw, F.discard, F.spent, xIn(S)]; };
const uKey = c => c.id + (c.up ? '+' : ''), uMost = S => Math.max(0, ...Object.values(S.fight.uTally || {}));
const uCovered = (S, k) => !!(S && S.fight && k && k.shroud === S.fight.round);
Object.assign(COUNT, { allyHalf: S => S.fight.ally ? S.fight.ally.body / 2 : 0, litanyDiscard: S => S.fight.discard.filter(k => has(def(k), 'litany')).length, attacksDiscard: S => S.fight.discard.filter(k => def(k).type === 'attack').length,
  rented: S => (S.fight.rent || []).length, mostPlayed: S => uMost(S), gifts: S => S.fight.gifts || 0, playedTwo: S => S.fight.turn.played + (S.fight.playedLast || 0) });
Object.assign(ASK, { upAgain: S => !!S.fight.foe.upAgain, twinDown: S => !!NOW && S.fight.discard.some(k => k.id === NOW.id && k.uid !== NOW.uid), litanyOther: S => S.fight.hand.some(k => has(def(k), 'litany') && (!NOW || k.uid !== NOW.uid)), shroudHand: S => S.fight.hand.some(k => uCovered(S, k)) });
Object.assign(OPS, {
  fearFlat(S, a, c, n) { OPS.fear(S, a, c, num(S, n, a, c) - mods(S.me).f); },   // Fear to which Presence adds nothing
  // ---- the discard pile ----
  inter(S, a, c, fx) { ask(S, c, 'Choose a card to set aside', xNames(S, S.fight.discard).map(k => ({ uid: k.uid, id: k.id, up: k.up, fx: [['interIt', k.uid]].concat(fx || []) })), 'Set aside'); },
  interIt(S, a, c, uid) { const F = S.fight, i = F.discard.findIndex(k => k.uid === uid); if (i < 0) return; const k = F.discard.splice(i, 1)[0]; F.spent.push(k); say(S, 'gone', { id: k.id }); },
  // n cards of your choice, one after the other, out of the discard pile into the hand; they cost `less` Effort less until the round ends. kind: of one type only
  exhume(S, a, c, n, less, kind) { const l = xNames(S, S.fight.discard.filter(k => def(k).type !== 'burden' && k.id !== c.id && (!kind || def(k).type === kind))); if (!l.length) return say(S, 'nothing', {}); ask(S, c, 'Choose a card to take into your hand', l.map(k => ({ uid: k.uid, id: k.id, up: k.up, fx: [['takeBack', k.uid]].concat(less ? [['lessNow', k.uid, less]] : [], n > 1 ? [['exhume', n - 1, less, kind]] : []) }))); },
  lessNow(S, a, c, uid, n) { const k = S.fight.hand.find(k => k.uid === uid); if (k) { k.less = (k.less || 0) + n; k.lessNow = (k.lessNow || 0) + n; } },
  ontop(S, a, c) { const l = xNames(S, S.fight.discard.filter(k => def(k).type !== 'burden')); if (!l.length) return say(S, 'nothing', {}); ask(S, c, 'Choose a card to put on top of your draw pile', l.map(k => ({ uid: k.uid, id: k.id, up: k.up, fx: [['ontopIt', k.uid]] })), 'Put on top'); },
  ontopIt(S, a, c, uid) { const F = S.fight, i = F.discard.findIndex(k => k.uid === uid); if (i >= 0) { F.draw.push(F.discard.splice(i, 1)[0]); say(S, 'discarded', { id: 'stowed' }); } },
  takeTop(S, a, c) { const F = S.fight, k = F.discard[F.discard.length - 1]; if (!k || def(k).type === 'burden') return say(S, 'nothing', {}); take(S, F.discard.pop()); },
  copyDown(S, a, c, most) { const F = S.fight, there = uPiles(S).reduce((t, l) => t + l.filter(k => k.id === c.id && k.uid !== c.uid).length, 1); if (there >= most) return; F.discard.push({ uid: F.uid++, id: c.id, up: c.up, playedIn: F.round }); say(S, 'copied', { id: c.id, n: there + 1 }); },
  copyLitany(S, a, c, n) { ask(S, c, 'Choose a Litany card to copy', S.fight.hand.filter(k => has(def(k), 'litany') && k.uid !== c.uid).map(k => ({ uid: k.uid, hand: true, fx: [['copyIt', k.uid, n]] })), 'Copy'); },
  copyIt(S, a, c, uid, n) { const F = S.fight, k = F.hand.find(k => k.uid === uid); for (let i = 0; k && i < n; i++) { take(S, { uid: F.uid++, id: k.id, up: k.up, blest: k.blest }); OPS.lessNow(S, a, c, F.hand[F.hand.length - 1].uid, 1); } },
  // ---- the enemies ----
  rent(S) { const F = S.fight, k = F.discard.pop(); if (!k) return say(S, 'nothing', {}); (F.rent = F.rent || []).push(k); say(S, 'rent', { id: k.id }); },
  sin(S, a, c, n) { const F = S.fight; for (let i = 0; i < n; i++) F.draw.push({ uid: F.uid++, id: 'x3_sin' }); say(S, 'burden', { id: 'x3_sin', lasting: false }); },
  shroud(S, a, c, n) { S.fight.shroudNext = (S.fight.shroudNext || 0) + n; }, giftMore(S, a, c, n) { S.fight.giftMore = (S.fight.giftMore || 0) + n; }, gift(S, a, c) { S.fight.gifts = (S.fight.gifts || 0) + 1; if (S.fight.gifts <= 6) OPS.bonus(S, 'foe', c, 2); },
  learnt(S) { const F = S.fight, t = F.uTally || {}; F.foe.learnt = Object.keys(t).sort((x, y) => t[y] - t[x]).slice(0, uFoe(S).learns || 3); if (!F.foe.learnt.length) F.foe.learnt = ['strike']; say(S, 'learnt', { ids: F.foe.learnt }); },
  hush(S, a, c, v) { const f = S.fight.foe; (f.silent = f.silent || []).push(v); for (const k of f.shown) if (def(k).voice === v && !k.acted) k.gone = true; say(S, 'silent', { id: (uFoe(S).voicesOf || {})[v] }); } });
const uUnburden0 = OPS.unburdenIt; OPS.unburdenIt = function (S, a, c, uid) { uUnburden0(S, a, c, uid); if (uFoe(S).burdenToll) S.fight.sins = (S.fight.sins || 0) - 1; };   // a Burden removed from the deck counts like one set aside

// ---- your cards ----
{ const shielded0 = shielded; shielded = function (S, t, n) { const A = t === 'me' && allyOf(S, t); if (A && n > 0 && def(A).struck) { say(S, 'allydeed', { id: A.id, uid: A.uid }); run(S, 'me', A, def(A).struck); if (S.fight.done) return; } return shielded0(S, t, n); }; }
{ const fall0 = fall; fall = function (S, t, left) { const F = S.fight, A = t === 'me' ? F.ally : null; if (A && def(A).saves) F.turn.stoodBy = A.uid; fall0(S, t, left); if (A && has(def(A), 'once')) { const i = F.discard.findIndex(k => k.uid === A.uid); if (i >= 0) F.spent.push(F.discard.splice(i, 1)[0]); } }; }
{ const deeds0 = fieldDeeds; fieldDeeds = function (S) { const F = S.fight, A = F.ally; deeds0(S); if (F.done || !A || F.ally !== A || !(def(A).deed || []).length) return; for (const c of xIn(S)) if ((def(c).lasts || {}).twoDeeds && !F.done && F.ally === A) { say(S, 'allydeed', { id: A.id, uid: A.uid }); run(S, 'me', A, def(A).deed); } if (!F.done) { spoilCheck(S); untilCheck(S); } }; }
const uShuffled = (S, was) => { const F = S.fight, k = (S.me.kit || {}).shuffleGuard; for (let i = was; i < (F.shuffles || 0) && !F.done; i++) { uGuard(S, k); for (const c of xIn(S)) if ((def(c).lasts || {}).shuffled && !F.done) run(S, 'me', c, def(c).lasts.shuffled); } };
{ const draw0 = draw; draw = function (S, n) { const was = S.fight.shuffles || 0; draw0(S, n); uShuffled(S, was); }; }
{ const turnOver0 = OPS.turnOver; OPS.turnOver = function (S, a, c) { const was = S.fight.shuffles || 0; turnOver0(S, a, c); uShuffled(S, was); }; }

// ---- when somebody would fall: Osmer, The Man With the Spade, and the rent that comes back ----
{ const lose0 = lose; lose = function (S, a, n, why) { const x = lose0(S, a, n, why); if (a === 'foe' && x > 0) S.fight.foe.lastLoss = x; return x; }; }
{ const check0 = check; check = function (S) { const F = S.fight, f = F.foe, D = uFoe(S); if (F.done) return;
    if (S.me.body <= 0) { const uid = F.ally && def(F.ally).saves ? F.ally.uid : F.turn.stoodBy; if (uid != null && !F.stoodUp) { F.stoodUp = true; S.me.body = 1; F.turn.untouched = true; say(S, 'spared', {}); if (F.ally && F.ally.uid === uid) { const A = F.ally; F.ally = null; F.spent.push({ uid: A.uid, id: A.id, up: A.up, hold: A.hold }); say(S, 'allyfell', { who: 'me', id: A.id }); } } }
    if (f.body <= 0 && D.getsUp && !f.upAgain && (f.lastLoss || 0) < D.getsUp.unless) { f.upAgain = true; f.body = Math.min(f.max, D.getsUp.body); say(S, 'upagain', { n: f.body }); }
    if (D.rentBack && (F.rent || []).length && f.lostNow >= Math.ceil(f.max * D.rentBack)) { F.discard.push(...F.rent); say(S, 'rentback', { n: F.rent.length }); F.rent = []; }
    return check0(S); }; }

// ==== EXPANSION 4D begin ==== somebody who dies in your place (terms.stead { n, id, card }: run.js, a wish): once in the fight, where your Health would be 0 it is n, and their card leaves the fight ====
{ const check0 = check; check = function (S) { const F = S.fight, T = F.done ? null : term(S, 'stead', null); if (T && !F.stead && S.me.body <= 0) { F.stead = true; S.me.body = Math.min(S.me.max, T.n); for (const l of [F.hand, F.draw, F.discard]) for (let i = l.length - 1; i >= 0; i--) if (l[i].id === T.card) F.spent.push(l.splice(i, 1)[0]); say(S, 'stead', { n: S.me.body, id: T.id }); } return check0(S); }; }
// ==== EXPANSION 4D end ====

// ---- Burdens and The Unabsolved: each Burden you play, and each that is set aside, costs the enemy Health ----
function uToll(S) { const F = S.fight, n = uFoe(S).burdenToll; if (!n || F.done) return; const gone = F.spent.filter(k => def(k).type === 'burden').length, more = gone - (F.sins || 0); if (more > 0) { F.sins = gone; say(S, 'sin', { n: more }); lose(S, 'foe', n * more, 'price'); check(S); } }

// ---- playing a card ----
{ const play0 = play; play = function (S, uid) { const F = S.fight; if (!F || F.done || F.ask) return false; const c = F.hand.find(k => k.uid === uid), K = c && def(c); if (!play0(S, uid)) return false;
    if (K.type === 'attack' || K.type === 'guard') { const t = F.uTally = F.uTally || {}, k = uKey(c); t[k] = (t[k] || 0) + 1; } if (K.type === 'attack') F.turn.struckOut = true;
    if (F.done) return true; if (F.pw.foulHex && has(K, 'foul')) OPS.hexFlat(S, 'me', c, F.pw.foulHex);
    for (const x of xIn(S).slice()) { const P = (def(x).lasts || {}).played; if (P && P[0] === K.type && !F.done) run(S, 'me', x, P[1]); }
    if (K.type === 'burden' && !has(K, 'once') && uFoe(S).burdenToll) F.sins = (F.sins || 0) - 1; uToll(S); uHush(S); return true; }; }
{ const choose0 = choose; choose = function (S, uids) { const r = choose0(S, uids); if (r && S.fight && !S.fight.done) { uToll(S); uHush(S); } return r; }; }
{ const release0 = release; release = function (S) { const r = release0(S); if (r && !S.fight.done) uHush(S); return r; }; }
// a gift does not go into the discard pile when you steel yourself, and does not count as a card thrown away
{ const nerve0 = nerve; nerve = function (S) { const F = S.fight, l = F && F.hand ? F.hand.filter(k => def(k).fleeting) : []; if (!l.length || F.done || F.ask) return nerve0(S); F.hand = F.hand.filter(k => !l.includes(k)); const r = nerve0(S); F.hand.push(...l); return r; }; }

// ---- The Canons: at each third of their Health you choose the voice that falls silent ----
function uHush(S) { const F = S.fight, f = F.foe, V = uFoe(S).voicesOf; if (!V || F.done || F.ask) return; const quiet = f.silent || [], due = f.body <= f.max / 3 ? 2 : f.body <= f.max * 2 / 3 ? 1 : 0; if (quiet.length >= due) return;
  const l = Object.keys(V).filter(v => !quiet.includes(v)); ask(S, { uid: 0, id: V[l[0]] }, 'Choose the voice that falls silent', l.map((v, i) => ({ uid: i + 1, id: V[v], fx: [['hush', v]] })), 'Silence it'); }
{ const layDown0 = layDown; layDown = function (S) { const F = S.fight, f = F.foe, D = uFoe(S);
    if (D.voicesOf) { const quiet = f.silent || [], left = Object.keys(D.voicesOf).filter(v => !quiet.includes(v)); f.shown = f.shown.filter(k => !quiet.includes(def(k).voice)); let sings = f.shown.filter(k => def(k).voice); if (!sings.length) { const k = { uid: F.uid++, id: D.voicesOf[left[0]], forced: true }; f.shown.unshift(k); sings = [k]; } if (left.length === 1) { f.shown = f.shown.filter(k => !def(k).voice || k === sings[0]); sings[0].id = D.soloOf[left[0]]; } }
    // The Twice-Buried Knight: in the place of Learnt From You lies one of the cards he has learnt, one after the other
    if (D.learns) for (const k of f.shown) if (def(k).learnt) { const l = f.learnt && f.learnt.length ? f.learnt : ['strike']; f.learntAt = f.learntAt || 0; k.id = 'm_' + l[f.learntAt++ % l.length]; if (!f.list.includes(k.id)) f.list = f.list.concat(k.id); }
    layDown0(S); }; }
// a card of yours in the hand of the enemy: m_<id> or m_<id>+ is made from your card when it is first asked for. Its attacks and its Guard hold at most `CAP`, and a growing number counts half of what it can grow by
{ const CAP = 12, def0 = def; const n1 = n => typeof n === 'number' ? n : n[0] + (n[3] != null ? Math.floor(n[3] / 2) : 4);
  const turnRound = fx => { const out = []; (function go(l) { for (const e of l || []) { if (!Array.isArray(e)) continue; const [k, x, o] = e;
      if (k === 'hit') { const t = o && o.times ? Math.max(1, Math.min(4, n1(o.times))) : 1, each = Math.max(1, Math.round(Math.min(CAP, n1(x) * t) / t)); out.push(['hit', each, Object.assign(t > 1 ? { times: t } : {}, o && o.through ? { through: true } : {})]); }
      else if (k === 'guard') out.push(['guard', Math.min(CAP, n1(x))]); else if (k === 'hex' || k === 'hexFlat') out.push(['hexFlat', Math.min(3, n1(x))]); else if (k === 'bleed') out.push(['bleed', Math.min(4, n1(x))]); else if (k === 'heal') out.push(['heal', Math.min(6, n1(x))]);
      else if (k === 'if' || k === 'chance') { const best = [e[2], e[3]].map(l => JSON.stringify(l || []).length ? (l || []).reduce((t, y) => t + (y[0] === 'hit' ? n1(y[1]) * (y[2] && y[2].times ? n1(y[2].times) : 1) : y[0] === 'guard' ? n1(y[1]) : 1), 0) : 0); go(best[1] > best[0] ? e[3] : e[2]); } else if (k === 'windup') go(e[1]); else if (k === 'pledge') go(e[3]); } })(fx); return out; };
  const words = fx => fx.map(([k, x, o]) => k === 'hit' ? 'Deals {a' + x + '}' + (o.times ? ' [' + o.times + '] times' : '') + '.' + (o.through ? ' Guard does not block this attack.' : '') : k === 'guard' ? 'The enemy gains [' + x + '] Guard.' : k === 'hexFlat' ? 'You gain [' + x + '] **Hex**.' : k === 'bleed' ? 'You gain [' + x + '] **Bleed**.' : 'The enemy heals [' + x + '] Health.').join(' ');
  def = function (card) { const id = typeof card === 'string' ? card : card && card.id; if (id && id.slice(0, 2) === 'm_' && !CARDS[id]) { const { id: from, up } = marked(id.slice(2)), K = def0({ id: from, up }); let fx = turnRound(K.fx).slice(0, 4); if (!fx.some(e => e[0] === 'hit' || e[0] === 'guard')) fx = [K.type === 'guard' ? ['guard', 7] : ['hit', 7, {}]].concat(fx);
      CARDS[id] = { id, name: K.name, type: K.type === 'guard' && !fx.some(e => e[0] === 'hit') ? 'guard' : 'attack', kind: 'own', school: 'enemy', enemy: true, of: 'twiceburied', mirror: from, art: K.art, flavour: 'He learnt it from you.', text: words(fx), fx }; } return def0(card); }; }

// ---- the round ends, and the next one begins ----
{ const settle0 = settle; settle = function (S) { const F = S.fight, D = uFoe(S); settle0(S); if (F.done) return; uToll(S); if (F.done) return;
    if (D.burdenHeal) { const n = COUNT.burdensHand(S); if (n && F.foe.body < F.foe.max) OPS.heal(S, 'foe', null, D.burdenHeal * n); }
    if (F.pw.nineNights) { const n = Math.min(F.pw.nineNights, Math.floor((F.foe.fear || 0) / 4)); if (n > 0) OPS.hexFlat(S, 'me', null, n); }
    F.hand = F.hand.filter(k => !def(k).fleeting); }; }
{ const nextRound0 = nextRound; nextRound = function (S) { const F = S.fight, D = uFoe(S); F.playedLast = F.turn ? F.turn.played : 0;
    for (const l of uPiles(S)) for (const k of l) if (k.lessNow) { k.less = Math.max(0, (k.less || 0) - k.lessNow); if (!k.less) delete k.less; delete k.lessNow; }
    nextRound0(S); if (F.done) return;
    for (const c of F.discard.slice()) if (def(c).lies && F.round > 1 && !F.done) run(S, 'me', c, def(c).lies); if (F.done) return;
    if (F.shroudNext) { const l = F.hand.filter(k => def(k).type !== 'burden' && !def(k).fleeting); for (let i = 0; i < F.shroudNext && l.length; i++) { const k = l.splice(Math.floor(rand(F.foe) * l.length), 1)[0]; k.shroud = F.round; say(S, 'shroud', { uid: k.uid }); } F.shroudNext = 0; }
    if (D.gifts) { for (let i = 0; i < 1 + (F.giftMore || 0); i++) take(S, { uid: F.uid++, id: 'x3_gift' }); F.giftMore = 0; }
    uHush(S); }; }
// ---- gear: the kit keys of play/game/data/x3b.js, and the follower who takes one blow for you (afterYou) ----
OPS.afterYou = function (S) { S.fight.turn.after = true; };
const uGuard = (S, n) => { if (n) { S.fight.me.guard += n; guardCame(S, 'me', 'Your gear', n); say(S, 'guard', { who: 'me', n }); } };
{ const foeCard1 = foeCard; foeCard = function (S, c) { const T = S.fight.turn; if (!T.after || def(c).type !== 'attack') return foeCard1(S, c); T.after = false; const was = T.untouched; T.untouched = true; say(S, 'blowtaken', { uid: c.uid }); foeCard1(S, c); if (S.fight.turn === T) T.untouched = was; }; }
{ const heal1 = OPS.heal; OPS.heal = function (S, a, c, n) { if (a === 'me' && (S.me.kit || {}).noHeal) return say(S, 'nothing', {}); return heal1(S, a, c, n); }; }
{ const ally1 = OPS.ally; OPS.ally = function (S, a, c, n) { ally1(S, a, c, n); const A = S.fight.ally, k = (S.me.kit || {}).allyBody; if (k && A && A.uid === c.uid) { A.body += k; A.max += k; } }; }
{ const take1 = take; take = function (S, c) { take1(S, c); if (def(c).type === 'burden') uGuard(S, (S.me.kit || {}).burdenGuard); }; }
{ const settle1 = settle; settle = function (S) { settle1(S); const F = S.fight, k = S.me.kit || {}; if (F.done || (!k.drain && !k.thirst)) return; const n = (k.drain || 0) + (k.thirst && !F.turn.struckOut ? k.thirst : 0); if (n) { lose(S, 'me', n, 'price'); check(S); } }; }
{ const nextRound1 = nextRound; nextRound = function (S) { const F = S.fight, k = S.me.kit || {}, first = F.round === 0; if (k.draw || (first && k.firstDraw)) F.nx.draw += (k.draw || 0) + (first ? k.firstDraw || 0 : 0); if (first) { F.me.hex += k.ownHex || 0; F.litany += k.litany || 0; } nextRound1(S); if (k.eff && !F.done) F.turn.effort += k.eff; }; }

// what the fight screen says beside the enemy about a rule of its own: [{ icon, n, name, text }]
function foeNotes(S) { const F = S && S.fight; if (!F || !F.turn) return []; const f = F.foe, D = uFoe(S), out = [], add = (icon, n, name, text) => out.push({ icon, n, name, text }), nm = k => def(k).name + (k.up ? '+' : '');
  if (D.getsUp) add(f.upAgain ? 'skull' : 'heal', null, f.upAgain ? 'Got up again' : 'Gets up again', f.upAgain ? 'The enemy has got up once. The next time it falls, it stays down.' : `The first time the enemy falls, it gets up again with ${D.getsUp.body} Health. It stays down if the blow that fells it deals ${D.getsUp.unless} or more damage past its Guard.`);
  if (D.rentBack) { const l = F.rent || []; add('card', l.length, 'Cards held for the rent', (l.length ? 'The enemy holds: ' + l.map(nm).join(', ') + '. ' : 'The enemy holds no card of yours. ') + `They go back to your discard pile when the enemy loses ${Math.ceil(f.max * D.rentBack)} Health in one round, and when the fight ends.`); }
  if (f.id === 'bier') { const n = Math.max(0, 5 - F.round); add('hourglass', n || null, n ? 'The bier is carried' : 'The fifth man is up', n ? `In round 5 the enemies put the bier down, and the man on it gets up. That is in ${n} round${n > 1 ? 's' : ''}.` : 'The enemies now play other cards than before.'); }
  if (D.burdenToll) add('burden', COUNT.burdensHand(S), 'Burdens in your hand', `At the end of the round, the enemy heals ${D.burdenHeal} Health for each Burden in your hand. Each time you play a Burden or a Burden of yours is set aside, the enemy loses ${D.burdenToll} Health.`);
  if (D.learns) { const t = F.uTally || {}, l = f.learnt || Object.keys(t).sort((x, y) => t[y] - t[x]).slice(0, D.learns), names = l.map(k => { const { id, up } = marked(k); return def(id).name + (up ? '+' : '') + (f.learnt ? '' : ` (${t[k]})`); }).join(', ');
    add('eye', l.length || null, f.learnt ? 'Learnt from you' : 'Is learning from you', f.learnt ? `For the rest of the fight the enemy plays these cards of yours: ${names}.` : (l.length ? `You have played most often: ${names}. ` : '') + `When the enemy has lost half its Health, it keeps the ${D.learns} attack and Guard cards you have played most often, and plays them against you.`); }
  if (D.voicesOf) { const q = f.silent || [], l = Object.keys(D.voicesOf).filter(v => !q.includes(v)); add('horn', l.length, 'Voices', (l.length > 1 ? `Still singing: ${l.map(v => def(D.voicesOf[v]).name).join(', ')}. ` : `${def(D.voicesOf[l[0]]).name} sings alone. `) + (l.length > 1 ? `When the enemies have ${Math.floor(f.max * (l.length === 3 ? 2 : 1) / 3)} Health or less, you choose the next voice that falls silent.` : 'It does so until the fight ends.')); }
  if (D.gifts) add('coin', F.gifts || 0, 'Gifts used', `You have used ${F.gifts || 0} Gift${F.gifts === 1 ? '' : 's'} of the House in this fight. Each of the enemy’s attacks deals ${Math.min(12, 2 * (F.gifts || 0))} more damage for it (up to 12), and The Account Is Read Out deals another ${Math.min(12, 2 * (F.gifts || 0))} more.`);
  return out; }
// ==== EXPANSION 3B end ====

// ==== EXPANSION 4E begin: terms for the rules of a stretch, the grounds, and the names of the Gauntlet (x4e.js; play/game/EFFECTS.md, "Expansion 4: the Gauntlet") ====
// Each holds for one fight and lies over the plain functions. Unless it says otherwise, it holds for both sides.
// blood n: the side that first takes Health with an attack deals n more with each attack from then on. firstHit n: the first attack of each side in a round deals n more; foeFirst n: only the enemy's.
// later n: every attack of a side after its first in a round deals n less. still n: in the first n rounds no attack deals damage. guardMore n: every card that gives Guard gives n more. foeMax n: the enemy lays down no more than n cards a round.
// lessAt [[from, to, n], ..]: in these rounds the enemy plays n cards less (below 0: more). breath n: a side that made no attack in a round deals n more with each attack in the next. stands: each side keeps half the Guard it has left when a round ends.
// Yours alone: ashes (the first card you play each round is set aside until the fight ends), drawMore n (n cards more each round), opens [a, b] (a cards more in round 1, b less in round 2), tide n (n Effort more in odd rounds, n less in even ones),
//   level [low, high] (no card costs less or more), patient (the first card left in your hand stays there, and costs 1 less in the next round), unburied (once, an attack or loss that would kill you leaves you 1 Health: F.unburied)
// woundPart p: the enemy starts without this part of its Health, as with `wounds` (never below 30%, nor at its breaking point). light [ids]: these cards cost 1 less the first time they are played.
{ const HITS = ['blood', 'later', 'still', 'firstHit', 'foeFirst'], sideName = 'A rule of this fight', times4 = (S, o, a, c) => o && o.times ? num(S, o.times, a, c) : 1;
  const hit0 = OPS.hit; OPS.hit = function (S, a, c, n, o) { const F = S.fight; if (!F.terms || !HITS.some(k => F.terms[k])) return hit0(S, a, c, n, o); const all = times4(S, o, a, c), o1 = Object.assign({}, o, { times: null }), key = a === 'me' ? 'nthMe' : 'nthFoe';
    for (let i = 0; i < all && !F.done; i++) { const nth = F.turn[key] || 0, from = F.ev.length; F.turn[key] = nth + 1;
      if (F.round <= term(S, 'still', 0)) { if (a === 'me') F.turn.attacks++; say(S, 'hit', { who: a, n: 0, guard: 0, ally: 0, body: 0, card: c ? def(c).name : null, uid: c ? c.uid : null }); continue; }
      const d = nth ? -term(S, 'later', 0) : a === 'foe' ? term(S, 'firstHit', 0) + term(S, 'foeFirst', 0) : 0;   // yours stands in turn.once, where the cards show it
      if (a === 'me') F.turn.edge += d; else F.foe.hitMod += d; try { hit0(S, a, c, n, o1); } finally { if (a === 'me') F.turn.edge -= d; else F.foe.hitMod -= d; }
      const b = term(S, 'blood', 0); if (b && !F.blooded && !F.done && F.ev.slice(from).some(e => e.t === 'hit' && e.who === a && !e.back && e.body > 0)) { F.blooded = a; if (a === 'me') F.pw.edge += b; else F.foe.bonus += b; say(S, 'power', { k: 'blood' }); } } };
  const guard0 = OPS.guard; OPS.guard = function (S, a, c, n) { const F = S.fight, m = term(S, 'guardMore', 0); if (!m || (a === 'me' && F.pw.noGuard)) return guard0(S, a, c, n); if (a === 'me') { F.turn.guardOnce += m; return guard0(S, a, c, n); } guard0(S, a, c, n); F.foe.guard += m; guardCame(S, 'foe', sideName, m); };
  const reveal0 = reveal; reveal = function (S) { const F = S.fight, n = (term(S, 'lessAt') || []).reduce((t, [a, b, n]) => t + (F.round >= a && F.round <= b ? n : 0), 0); if (!n) return reveal0(S); F.foe.pace -= n; try { return reveal0(S); } finally { F.foe.pace += n; } };   // also where the rounds ahead are dealt on a copy
  const lay0 = layDown; layDown = function (S) { const f = S.fight.foe, n = term(S, 'foeMax', 0); if (n && f.shown.length > n) f.shown = f.shown.slice(0, n); lay0(S); };
  const cost0 = cost; cost = function (S, c) { const x = cost0(S, c), L = term(S, 'level'); return x == null || !L || c.friend ? x : Math.min(L[1], Math.max(L[0], x)); };
  const play0 = play; play = function (S, uid) { const F = S.fight, first = !!F && !F.done && !!F.turn && !F.turn.played, id = play0(S, uid); if (id && first && term(S, 'ashes')) { const i = F.discard.findIndex(k => k.uid === uid); if (i >= 0) { const k = F.discard.splice(i, 1)[0]; F.spent.push(k); say(S, 'gone', { id: k.id }); } } return id; };
  const lose0 = lose; lose = function (S, a, n, why) { const F = S.fight; if (a === 'me' && n >= S.me.body && S.me.body > 0 && term(S, 'unburied') && !F.unburied && !F.turn.spared) { F.unburied = true; n = S.me.body - 1; say(S, 'spared', {}); } return lose0(S, a, n, why); };
  const settle0 = settle; settle = function (S) { const F = S.fight, foe = foeAttacks(S); settle0(S); if (!F.done && term(S, 'breath')) F.rested = { me: !F.turn.attacks, foe: !foe }; };
  const end0 = endRound; endRound = function (S) { const F = S.fight, can = F && !F.done && !F.ask && F.hand; if (!can || !term(S, 'patient')) return end0(S);
    for (const l of [F.hand, F.discard, F.draw]) for (const k of l) if (k.patient) { delete k.patient; if (k.less) k.less--; if (!k.less) delete k.less; }   // the card kept a round ago was not played: it costs what it did
    const k = F.hand.find(k => { const K = def(k); return !k.hold && !has(K, 'held') && K.type !== 'burden' && K.cost != null; }); if (k) k.hold = true; const r = end0(S); if (k) { delete k.hold; if (r && !F.done && F.hand.includes(k)) { k.patient = 1; k.less = (k.less || 0) + 1; } } return r; };
  const nextRound0 = nextRound; nextRound = function (S) { const F = S.fight, f = F.foe, N = F.nx, round = F.round + 1, open = term(S, 'opens'), T = term(S, 'tide', 0), mine = term(S, 'stands') && !F.me.keep && !F.pw.keep ? half(F.me.guard) : 0, theirs = term(S, 'stands') && !f.keep ? half(f.guard) : 0, B = F.rested;
    if (F.breathOn) { f.hitMod -= F.breathOn; F.breathOn = 0; } if (open) N.draw += round === 1 ? open[0] : round === 2 ? -open[1] : 0; N.draw += term(S, 'drawMore', 0); if (T) N.effort += round % 2 ? T : -T;
    nextRound0(S); if (F.done) return;
    for (const [a, g] of [['me', mine], ['foe', theirs]]) if (g) { side(S, a).guard += g; guardCame(S, a, 'Kept from the round before', g); } F.turn.once += term(S, 'firstHit', 0);
    if (B) { F.rested = null; const n = term(S, 'breath'); if (B.me) F.turn.edge += n; if (B.foe) { F.breathOn = n; f.hitMod += n; } } };
  const begin0 = begin; begin = function (S, id, lvl, terms) { const p = terms && terms.woundPart; if (p) { const C = clone(S); delete C.fight; terms = Object.assign({}, terms, { wounds: (terms.wounds || 0) + Math.round(begin0(C, id, lvl, Object.assign({}, terms, { woundPart: null })).foe.max * p) }); }
    const F = begin0(S, id, lvl, terms); for (const id of (terms && terms.light) || []) { const k = F.hand.concat(F.draw).find(k => k.id === id && !k.light); if (k) { k.light = 1; k.less = (k.less || 0) + 1; } } return F; }; }
// ==== EXPANSION 4E end ====
// ==== EXPANSION 4B begin (design/cards/expansion-4b.js, play/game/EFFECTS.md "Expansion 4, part B") ====
// Six effects of cards of yours. COUNT.ownBlood: the Health your own cards have cost you in this fight · pays (an Ally): it loses the Health your own cards cost you · lasts.gone and lasts.goneMost: fx each time a
// card of yours is set aside while the card is in play, so many times a round at most · the powers philene (the first Litany card of a round makes your Rite do what it does each round), lastWinter (cards cost less, and
// each card you play is set aside, until the piles are nearly empty and all of them come back) and halvel (the first card of a round that costs 2 Effort or more takes effect twice)
COUNT.ownBlood = S => S.fight.paid || 0;
{ const pay0 = OPS.pay; OPS.pay = function (S, a, c, n) { const A = a === 'me' ? S.fight.ally : null; if (!A || !def(A).pays) return pay0(S, a, c, n); const x = num(S, n, a, c); if (x <= 0) return; A.body = Math.max(0, A.body - x); say(S, 'allyhit', { who: 'me', n: x, left: A.body, id: A.id }); if (A.body <= 0) fall(S, 'me'); }; }
{ const cost0 = cost; cost = function (S, c) { const x = cost0(S, c); return x == null || !S.fight.pw.lastWinter || def(c).costAll ? x : Math.max(0, x - S.fight.pw.lastWinter); }; }
// the cards that The Last Winter burns: each card played after it, as soon as it lies in the discard pile (a Rite, an Ally, or a Lasting card once it leaves)
const jBurn = S => { const F = S.fight, l = F.ash; if (!l || !l.length) return; for (const uid of l.slice()) { const i = F.discard.findIndex(k => k.uid === uid); if (i < 0) continue; const k = F.discard.splice(i, 1)[0]; F.spent.push(k); (F.burnt = F.burnt || []).push(k); l.splice(l.indexOf(uid), 1); } };
// and its end: a round that begins with fewer than 5 cards in both piles gives them back
const jThaw = S => { const F = S.fight; if (!F.pw.lastWinter || F.done) return; jBurn(S); if (F.draw.length + F.discard.length >= 5) return; const l = (F.burnt || []).filter(k => F.spent.includes(k)); F.spent = F.spent.filter(k => !l.includes(k)); F.discard.push(...l); F.burnt = F.ash = null; delete F.pw.lastWinter; F.asideOf = F.spent.length; F.standing = (F.standing || []).filter(o => !(def(o).fx || []).some(e => e[1] === 'lastWinter')); };
// what is set aside: the cards that lie there and did not lie there when it was last asked
const jGone = S => { const F = S.fight; jBurn(S); if (F.done) return; const was = F.asideOf || 0, now = F.spent.length; F.asideOf = now; if (now <= was || !F.turn) return; const T = F.turn;
  for (const x of xIn(S).slice()) { const L = def(x).lasts || {}; if (!L.gone) continue; const k = T.aside = T.aside || {}; for (let i = was; i < now && (k[x.uid] || 0) < (L.goneMost || 99) && !F.done; i++) { k[x.uid] = (k[x.uid] || 0) + 1; run(S, 'me', x, L.gone); } } F.asideOf = F.spent.length; };
{ const play0 = play; play = function (S, uid) { const F = S.fight; if (!F || F.done || F.ask) return false; const c = F.hand.find(k => k.uid === uid); if (!c || refusal(S, c)) return false; const T = F.turn, K = def(c), sung = T.litany, twice = F.pw.halvel && !T.halvel && (cost(S, c) || 0) >= 2, burns = !!F.pw.lastWinter;
    if (twice) { T.halvel = true; (T.twiceAt = T.twiceAt || []).push(T.played); } if (!play0(S, uid)) { if (twice) { T.halvel = false; T.twiceAt.pop(); } return false; }
    if (burns) (F.ash = F.ash || []).push(c.uid); if (!F.done && F.pw.philene && !sung && T.litany > 0 && F.rite) { const R = F.rite; say(S, 'riteecho', { id: R.id, ripe: isRipe(R) }); run(S, 'me', R, def(R).each); if (!F.done) check(S); }
    if (!F.done) jGone(S); return true; }; }
{ const choose0 = choose; choose = function (S, uids) { const r = choose0(S, uids); if (r && S.fight && !S.fight.done && !S.fight.ask) jGone(S); return r; }; }
{ const next0 = nextRound; nextRound = function (S) { jThaw(S); next0(S); if (!S.fight.done) jGone(S); }; }
// ==== EXPANSION 4B end ====
// ==== EXPANSION 4F begin: enemies who last a whole run of the Gauntlet (x4f.js) ====
// terms.plan = { id, script }: in this fight the enemy of that id follows this plan, and not the one of its data. It is plain data, so a saved fight goes on with it (lend is asked again before each round).
// terms.quits: the fight is over the moment the enemy breaks. It gets away. terms.breaksBy: it breaks at this part of its Health, where its own point is lower.
// r4m_<id>: a card of yours in the hand of such an enemy, where the card has no enemy wording of its own (foeText). It is made as m_<id> is, and keeps its own words below the rule.
function lend(id, T) { if (T && T.plan && T.plan.id === id) { LENT[id] = T.plan.script; for (const c of planRows(T.plan.script).flat().concat(T.plan.script.more || []).flatMap(planIds)) def(c); } else delete LENT[id]; }
{ const def1 = def, begin1 = begin, reveal1 = reveal, check1 = check;
  def = function (card) { const id = typeof card === 'string' ? card : card && card.id; if (id && id.slice(0, 4) === 'r4m_' && !CARDS[id]) { const from = id.slice(4), own = def1(marked(from)), M = def1('m_' + from); CARDS[id] = Object.assign({}, CARDS['m_' + from] || M, { id, of: 'rival', flavour: own.flavour || '' }); } return def1(card); };
  begin = function (S, id, lvl, terms) { lend(id, terms); const F = begin1(S, id, lvl, terms); if (term(S, 'breaksBy')) F.foe.breakAt = Math.max(F.foe.breakAt, Math.ceil(F.foe.max * term(S, 'breaksBy'))); return F; };
  reveal = function (S) { lend(S.fight.foe.id, S.fight.terms); return reveal1(S); };
  check = function (S) { check1(S); const F = S.fight, f = F && F.foe; if (F && !F.done && f.broke && term(S, 'quits')) { F.escaped = { own: true }; say(S, 'away', { chance: 100 }); finish(S, 'broke'); } }; }
// The Years (x4f.js). terms.early = { effort, draw }: so much more in round 1 · terms.late = { from, pace }: from that round on the enemy plays more cards · terms.tide: see 4E · terms.linger n: up to n Guard stay on both sides when a round ends
// The hardships: terms.firstLess n: your first attack each round deals n less · terms.firstDraw n: so many cards more (less) in round 1 · terms.rush = { to, pace }: more cards of the enemy up to that round · terms.myHex n: you start with n Hex on you
// The cards that are not finished (turnsInto): F.counted counts how often each was played in this fight. F.cardsOf: all cards you played in it
{ const play1 = play; play = function (S, uid) { const F = S.fight, c = F && !F.done ? F.hand.find(c => c.uid === uid) : null, ok = play1(S, uid); if (ok && c) { if (!c.friend) F.cardsOf = (F.cardsOf || 0) + 1; if (def(c).turnsInto) { const R = F.counted || (F.counted = {}); R[c.id] = (R[c.id] || 0) + 1; } } return ok; }; }
{ const next1 = nextRound; nextRound = function (S) { const F = S.fight, f = F.foe, N = F.nx, r = F.round + 1, E = term(S, 'early'), L = term(S, 'late'), l = term(S, 'stands') ? 0 : term(S, 'linger', 0) /* half of it stays already (4E) */, mine = l && !F.me.keep && !F.pw.keep ? Math.min(l, F.me.guard) : 0, its = l && !f.keep ? Math.min(l, f.guard) : 0;
  if (E && r === 1) { N.effort += E.effort || 0; N.draw += E.draw || 0; } if (L && r === L.from) f.pace += L.pace; if (term(S, 'firstLess')) N.once -= term(S, 'firstLess'); if (r === 1) { N.draw += term(S, 'firstDraw', 0); F.me.hex += term(S, 'myHex', 0); } const R = term(S, 'rush'); if (R && r === 1) f.pace += R.pace; if (R && r === R.to + 1) f.pace -= R.pace; next1(S); if (F.done) return; if (mine) { F.me.guard += mine; guardCame(S, 'me', 'Kept from the round before', mine); } if (its) { f.guard += its; guardCame(S, 'foe', 'Kept from the round before', its); } }; }
// ==== EXPANSION 4F end ====
// ==== EXPANSION 4c begin (The Drowned Shore: design/cards/expansion-4c.js, play/game/EFFECTS.md "Expansion 4, The Drowned Shore") ====
// Ten enemies with a rule of their own, each a field of its data: lure, nets, deep, folk, breath, rope, rolls, stakes, wall, tide. Nothing above is changed: OPS, ASK, COUNT and MIND grow, and functions are wrapped.
// Kept in the fight: k.lure on the false attack among the enemy's cards, k.falseLight once you have seen it · foe.lureAt (the Health it must lose this round for that) · F.net [{ at, k }] (cards in the net, back in round `at`) ·
//   F.haul [{ at, k }] (cards you have sent for) · F.folk (villagers) · F.breath · F.rope (steps to their side, below 0 to yours) · F.ashore (the round in which they play one card only) · F.stakes (still in) · turn.pulled · F.wall · foe.tideMore
//   turn.foeEdge (what each attack of the enemy deals more this round)
const d4 = S => (S && S.fight && FOES[S.fight.foe.id]) || {}, d4n = (S, k, x) => { const D = d4(S)[k]; return D && D[x] != null ? wNum(S, D[x]) : 0; }, D4 = ['lure', 'nets', 'deep', 'folk', 'breath', 'rope', 'rolls', 'stakes', 'wall', 'tide'];
const d4Flood = S => S.fight.round % 2 === 0, d4In = S => (((S.fight.turn || {}).kinds || {}).attack || 0) > 0;
const d4Tide = S => { const T = d4(S).tide; return !T ? 0 : (d4Flood(S) ? 1 : -1) * (wNum(S, T.by) + (S.fight.round >= T.from ? T.more : 0) + (S.fight.foe.tideMore || 0)); };
const d4Out = S => { const K = d4(S).stakes; return K ? 3 - (S.fight.stakes == null ? 3 : S.fight.stakes) : 0; };
// what each attack of the enemy deals more or less, and what each of yours does
const d4Foe = S => { const F = S.fight, D = d4(S); if (!F.turn) return 0; return d4Tide(S) + (F.turn.foeEdge || 0) + (D.nets ? d4n(S, 'nets', 'each') * (F.net || []).length : 0) + (D.deep ? d4In(S) ? d4n(S, 'deep', 'into') : -D.deep.out : 0) + (D.folk ? F.folk || 0 : 0) + (D.rolls ? Math.min(D.rolls.most, Math.floor(F.foe.lostNow / D.rolls.per)) : 0) + (D.stakes ? D.stakes.each * d4Out(S) : 0); };
// gear (data/x4c.js): flood and ebb (your attacks in even rounds, and in odd ones), tines (each hit of an attack with several hits)
const d4Many = K => (K.fx || []).filter(e => e[0] === 'hit').length > 1 || (K.fx || []).some(e => e[0] === 'hit' && e[2] && e[2].times && e[2].times !== 1);
const d4Gear = (S, K) => { const k = S.me.kit || {}; return (d4Flood(S) ? k.flood || 0 : k.ebb || 0) + (k.tines && K && d4Many(K) ? k.tines : 0); };
const d4Mine = (S, K) => d4Tide(S) + (S.fight.pw.ebbflood && d4Flood(S) ? S.fight.pw.ebbflood : 0) + (K && K.type === 'attack' ? d4Gear(S, K) : 0);
{ const atk0 = atkBonus; atkBonus = function (S, a, c) { return atk0(S, a, c) + (a === 'foe' ? d4Foe(S) : d4Mine(S, c && def(c))); }; }
{ const worth0 = worth; worth = function (S, who, c, K, k, n, g, whole) { const w = worth0(S, who, c, K, k, n, g, whole), F = S && S.fight && S.fight.turn ? S.fight : null; if (!F) return w; const more = (from, x) => { if (x) { w.parts.push({ from, n: x }); w.value = Math.max(0, w.value + x); } };
    if (who === 'foe') { if (k === 'a') { const x = d4Foe(S); if (x && !whole && dulled(S, true)) { const t = w.parts.reduce((t, p) => t + (p.from === 'broken' ? 0 : p.n), n) + x, now = w.value; w.parts.push({ from: 'law', n: halfUp(Math.max(0, t)) - now }); w.value = halfUp(Math.max(0, t)); } else more('law', x); } return w; }
    if (k === 'a' || (k === 'c' && K.type === 'companion' && x2Hits(K.fx))) { more('law', d4Tide(S)); if (d4Flood(S)) more('edge', F.pw.ebbflood || 0); if (k === 'a' && K.type === 'attack') more('gear', d4Gear(S, K)); } if (k === 'g' && K.type === 'guard' && !d4Flood(S)) more('edge', F.pw.ebbflood || 0); return w; }; }
{ const op0 = OPS.guard; OPS.guard = function (S, a, c) { const F = S.fight; if (a === 'me' && F.pw.ebbflood && !d4Flood(S) && def(c).type === 'guard' && !F.turn.bare) F.turn.guardOnce += F.pw.ebbflood; return op0.apply(this, arguments); }; }

Object.assign(COUNT, { netted: S => (S.fight.net || []).length, folk: S => S.fight.folk || 0, breathGone: S => d4(S).breath ? d4(S).breath.full - (S.fight.breath || 0) : 0, tookCoin: S => S.fight.foe.took || 0, guardOver: S => Math.max(0, S.fight.me.guard - S.fight.foe.guard), lostThisRound: S => S.fight.foe.lostNow,
  breached: S => { const T = S.fight.turn; return T.breach != null ? T.breach : S.fight.me.guard + S.fight.foe.guard; } });
Object.assign(ASK, { inWater: S => d4In(S), noBreath: S => !!d4(S).breath && !S.fight.breath, ropeTheirs: S => (S.fight.rope || 0) > 0, loose: S => d4Out(S) >= 2, wallLow: S => !!d4(S).wall && S.fight.wall <= 8, flood: S => d4Flood(S), guardAhead: S => S.fight.me.guard > S.fight.foe.guard, drawNotEmpty: S => S.fight.draw.length > 0 });
MIND.loose = S => d4Out(S) >= 2; WHEN.loose = ['2 or more stakes are out', 'at most 1 stake is out'];
Object.assign(OPS, {
  // ---- the enemies ----
  lureMore(S, a, c, n) { S.fight.lureNext = (S.fight.lureNext || 0) + n; }, netMore(S, a, c, n) { S.fight.turn.netMore = (S.fight.turn.netMore || 0) + n; }, folkMore(S, a, c, n) { S.fight.folkNext = (S.fight.folkNext || 0) + n; },
  breathTake(S, a, c, n) { const F = S.fight; F.breath = Math.max(0, (F.breath || 0) - n); say(S, 'law', { k: 'breath' }); }, mendWall(S, a, c, n) { const F = S.fight; if (!d4(S).wall) return; F.wall = Math.min(d4n(S, 'wall', 'wall'), F.wall + n); say(S, 'law', { k: 'mended' }); }, tideMore(S, a, c, n) { const f = S.fight.foe; f.tideMore = (f.tideMore || 0) + n; say(S, 'stronger', { n }); },
  // ---- your cards ----
  falseOne(S) { const f = S.fight.foe, l = f.shown.filter(k => !k.gone && !k.acted && strikes(S, k)); if (!l.length) return say(S, 'nothing', {}); const k = pick(S, l); k.gone = true; if (def(k).wind) unprepare(f, def(k).wind); if (def(k).counter) f.counter = Math.max(0, f.counter - def(k).counter); say(S, 'delayed', { id: k.veil ? null : k.id, never: true }); },
  haul(S, a, c, n) { const F = S.fight, seen = {}, l = F.draw.filter(k => def(k).cost != null && def(k).type !== 'burden' && !seen[k.id + !!k.up] && (seen[k.id + !!k.up] = 1)).sort((x, y) => def(x).name < def(y).name ? -1 : 1); if (!l.length) return say(S, 'nothing', {}); ask(S, c, 'Choose a card to send for', l.map(k => ({ uid: k.uid, id: k.id, up: k.up, fx: [['haulIt', k.uid, n]] })), 'Send for it'); },
  haulIt(S, a, c, uid, n) { const F = S.fight, i = F.draw.findIndex(k => k.uid === uid); if (i < 0) return; const k = F.draw.splice(i, 1)[0]; (F.haul = F.haul || []).push({ at: F.round + n, k }); say(S, 'gone', { id: k.id }); },
  bothEdge(S, a, c, n) { const T = S.fight.turn; T.edge += n; T.foeEdge = (T.foeEdge || 0) + n; say(S, 'power', { k: 'bothEdge' }); }, foeStronger(S, a, c, n) { S.fight.foe.bonus += n; say(S, 'stronger', { n }); },
  breach(S) { const F = S.fight; F.turn.breach = F.me.guard + F.foe.guard; for (const w of ['me', 'foe']) { const n = side(S, w).guard; if (n) say(S, 'broken', { who: w, n }); side(S, w).guard = 0; } } });

// ---- The Lamps: one of their attacks is false ---- it is marked when the cards are laid down, and shown once they have lost enough Health. Until then every forecast counts it as an attack, because you do not know better
{ const lay0 = layDown; layDown = function (S) { const F = S.fight, f = F.foe, D = d4(S); if (F.ashore === F.round) { for (const k of f.shown.slice(1)) if (def(k).wind) unprepare(f, def(k).wind); f.shown = f.shown.slice(0, 1); } lay0(S);
    if (D.lure) { const l = f.shown.filter(k => !k.gone && strikes(S, k)); f.lureAt = d4n(S, 'lure', 'find') + (F.lureNext || 0); F.lureNext = 0; if (l.length >= 2) l[Math.floor(rand(f) * l.length)].lure = true; } }; }
const d4Lured = S => S.fight.foe.shown.find(k => k.lure && !k.gone && !k.acted);
{ const lose0 = lose; lose = function (S, a, n, why) { const x = lose0(S, a, n, why), F = S.fight, f = F.foe; if (a !== 'foe' || x <= 0 || !F.turn) return x;
    if (d4(S).lure && !F.lureKept && f.lostNow >= f.lureAt) { const k = d4Lured(S); if (k) { k.gone = true; k.falseLight = true; say(S, 'law', { k: 'lure', id: k.id }); } }
    if (d4(S).folk && why === 'blow' && F.folk > 0) { F.folk--; say(S, 'law', { k: 'folk' }); } return x; }; }
{ const preview0 = preview; preview = function (S) { if (!S.fight || S.fight.done || !d4(S).lure || !d4Lured(S)) return preview0(S); const C = clone(S); C.fight.lureKept = true; const P = preview0(C); return P && Object.assign(P, { oneFalse: true }); }; }

// ---- The Sea-Wall: what Guard blocks comes off it ----
{ const say0 = say; say = function (S, t, o) { if (t === 'hit' && o && o.guard && S.fight.wall != null) S.fight.wall = Math.max(0, S.fight.wall - o.guard); return say0(S, t, o); }; }
// ---- Held Under: each card uses breath ----
{ const play0 = play; play = function (S, uid) { const F = S.fight; if (!F || F.done || F.ask || !play0(S, uid)) return false; if (F.breath == null || F.done) return true; if (F.breath > 0) F.breath--; else { lose(S, 'me', d4n(S, 'breath', 'hurt'), 'law'); check(S); } return true; }; }

// ---- the round ends ---- in this order: the enemy's cards, Hex and the rest, then the rope, the wall, the net
const d4Catch = S => { const F = S.fight, N = d4(S).nets, l = F.net = F.net || []; for (let i = 0; i < 1 + (F.turn.netMore || 0) && l.length < N.most; i++) { let b = null; for (const k of F.hand) if (def(k).type !== 'burden' && def(k).cost != null && !def(k).fleeting && (!b || (cost(S, k) || 0) > (cost(S, b) || 0))) b = k; if (!b) return; F.hand.splice(F.hand.indexOf(b), 1); l.push({ at: F.round + N.stay, k: b }); say(S, 'law', { k: 'net', id: b.id }); } };
{ const settle0 = settle; settle = function (S) { const F = S.fight, f = F.foe, D = d4(S); if (D.lure && !F.lureKept && !F.blind) { const k = d4Lured(S); if (k) { k.gone = true; k.falseLight = true; say(S, 'law', { k: 'lure', id: k.id }); } }   // a bot that tries things on a copy does not know it either: there all attacks are real
    const hand = F.hand.length, kit = S.me.kit || {}; settle0(S); if (F.done) return; F.left4 = hand; if (kit.leak && hand > (kit.leakFrom || 0)) { lose(S, 'me', kit.leak * (hand - (kit.leakFrom || 0)), 'price'); check(S); if (F.done) return; }   // Wicker Eel-Trap and The Grey Horse's Bridle: the cards left in your hand
    if (D.rope) { const n = Math.sign(f.guard - F.me.guard), bite = d4n(S, 'rope', 'bite'); if (n) { F.rope = (F.rope || 0) + n; say(S, 'law', { k: 'rope' }); }
      if (F.rope >= D.rope.need) { F.rope = 0; F.nx.draw -= 1; lose(S, 'me', bite, 'law'); check(S); if (F.done) return; } else if (-(F.rope || 0) >= D.rope.need) { F.rope = 0; F.ashore = F.round + 1; lose(S, 'foe', bite, 'law'); check(S); if (F.done) return; } }
    if (D.wall && F.wall <= 0) { const n = d4n(S, 'wall', 'water'); say(S, 'law', { k: 'wall' }); for (const w of ['foe', 'me']) { const x = side(S, w), g = Math.min(x.guard, n); x.guard -= g; lose(S, w, n - g, 'law'); check(S); if (F.done) return; } F.wall = d4n(S, 'wall', 'wall'); F.wallBroke = (F.wallBroke || 0) + 1; }
    if (D.nets) d4Catch(S); }; }
// ---- a new round ----
const d4Cap = S => { const F = S.fight, K = d4(S).stakes; if (K) F.turn.foeCap = F.stakes ? d4n(S, 'stakes', 'c' + F.stakes) : null; };
{ const next0 = nextRound; nextRound = function (S) { const F = S.fight, D = d4(S), first = F.round === 0;
    if (first) { if (D.folk) F.folk = D.folk.start; if (D.breath) F.breath = D.breath.full; if (D.rope) F.rope = 0; if (D.stakes) F.stakes = 3; if (D.wall) F.wall = d4n(S, 'wall', 'wall'); } else { if (D.folk) F.folk = Math.min(D.folk.most, (F.folk || 0) + D.folk.come + (F.folkNext || 0)); F.folkNext = 0; if (D.breath) F.breath = Math.min(D.breath.full, F.breath + D.breath.back); if (D.stakes && F.stakes > 0 && F.round + 1 >= D.stakes.from && (F.round + 1 - D.stakes.from) % D.stakes.every === 0) { F.stakes--; say(S, 'law', { k: 'stakes' }); } }
    const k = S.me.kit || {}, kept = F.me.keep || F.pw.keep, was = F.me.guard, gate = k.gate && (F.round + 1) % 3 === 0; if (gate) F.nx.draw += 2;
    next0(S); if (F.done) return; for (const n of [k.dry && !kept ? Math.min(k.dry, was) : 0, k.trap && !first ? k.trap * (F.left4 || 0) : 0]) if (n > 0) { F.me.guard += n; guardCame(S, 'me', 'Your gear', n); } if (gate) F.turn.effort += k.gate; d4Cap(S); if (F.pw.stake) F.turn.effort += F.pw.stake;
    for (const l of [F.net, F.haul]) for (const b of (l || []).filter(b => b.at <= F.round)) { l.splice(l.indexOf(b), 1); b.k.warm = [F.round, 99]; F.hand.push(b.k); say(S, 'draw', { uid: b.k.uid }); } }; }

// ---- Three Stakes: you may pull one out, once in a round ---- it is an offer (see offer above) that takes effect at once and cannot be taken back
{ const offer0 = offer, pick0 = pickOffer, odd0 = oddity;
  offer = function (S) { const F = S && S.fight; if (!F || F.done || !F.turn || c3Odd(S) !== 'stakes') return offer0(S); return !F.stakes ? null : { by: 'stakes', uid: null, fixed: F.turn.pulled ? 'You have already pulled out a stake this round.' : null, opts: [{ key: 'hold', on: true }, { key: 'pull', on: false }] }; };
  pickOffer = function (S, key) { if (c3Odd(S) !== 'stakes') return pick0(S, key); const O = offer(S), F = S.fight; if (!O || O.fixed || F.ask || !['hold', 'pull'].includes(key)) return false; F.ev = []; if (key === 'pull') { F.stakes--; F.turn.pulled = true; d4Cap(S); say(S, 'law', { k: 'stakes' }); lookAgain(S); } return true; };
  oddity = function (S) { const o = odd0(S); if (o && o.odd === 'stakes') { const F = S.fight; Object.assign(o, { stakes: F.stakes || 0, cap: F.stakes ? d4n(S, 'stakes', 'c' + F.stakes) : null, then: F.stakes > 1 ? d4n(S, 'stakes', 'c' + (F.stakes - 1)) : null, each: d4(S).stakes.each }); } return o; }; }

// ---- what the page says of the rule as it stands ----
{ const law0 = law; law = function (S) { const F = S && S.fight, D = d4(S), W = D.law, key = D4.find(k => D[k]); if (!F || !key || !W || !F.turn) return law0(S); const f = F.foe, N = {}; for (const k in D[key]) N[k] = wNum(S, D[key][k]);
  const out = { name: W.name, text: W.text.replace(/\{(\w+)\}/g, (_, k) => `[${N[k]}]`), now: null, short: null, hot: false, icon: 'fight' }, set = (short, now, hot, icon) => Object.assign(out, { short, now, hot: !!hot, icon: icon || out.icon }), more = n => `attacks ${n < 0 ? '−' : '+'}${Math.abs(n)}`, C = () => { const C = clone(S); C.fight.ev = []; close(C); return C; };
  if (D.lure) { const k = f.shown.find(k => k.falseLight), hid = d4Lured(S), left = Math.max(0, f.lureAt - f.lostNow); set(k ? 'found' : hid ? `${left} Health to go` : 'none', k ? `${def(k).name} is false. It is not played this round.` : hid ? `One of the attacks shown is false. The enemies must lose [${left}] more Health this round before you see which one.` : 'No attack is false this round.', !!hid, 'eye'); }
  if (D.nets) { const n = (F.net || []).length; set(n ? `${n} ${n > 1 ? 'cards' : 'card'}` : 'empty', n ? `In the net: ${F.net.map(b => `${def(b.k).name} (back in round ${b.at})`).join(', ')}. Each attack of the enemy deals [${n * N.each}] more damage.` : 'The net is empty.', n > 0, 'card'); }
  if (D.deep) { const i = d4In(S); set(i ? `in, ${more(N.into)}` : `out, ${more(-N.out)}`, i ? `You are in the water. Each attack of the enemy deals [${N.into}] more damage this round.` : `You are not in the water. Each attack of the enemy deals [${N.out}] less damage, as long as you play no attack card this round.`, i); }
  if (D.breath) set(`${F.breath} of ${N.full}`, F.breath ? `You can play [${F.breath}] more ${F.breath > 1 ? 'cards' : 'card'} before you have no breath left.` : `You have no breath left. Each card you play now costs you [${N.hurt}] Health.`, F.breath < 2, 'body');
  if (D.folk) set(String(F.folk), `Villagers: [${F.folk}]. Each attack of the enemies deals [${F.folk}] more damage. At most [${Math.min(N.most, F.folk + N.come + (F.folkNext || 0)) - F.folk}] more come up next round.`, F.folk > 3, 'companion');
  if (D.rope) { const r = F.rope || 0, G = C().fight, end = r + Math.sign(G.foe.guard - G.me.guard), to = x => x > 0 ? `${x} to them` : x < 0 ? `${-x} to you` : 'middle'; set(to(r), `The rope ${r ? `has been pulled [${Math.abs(r)}] step to ${r > 0 ? 'their' : 'your'} side` : 'is in the middle'}. If the round ends now, you have [${G.me.guard}] Guard left and the enemies have [${G.foe.guard}]: ${G.me.guard === G.foe.guard ? 'the rope stays where it is' : end >= N.need ? 'you go under' : -end >= N.need ? 'they are pulled ashore' : `it goes to ${to(end) === 'middle' ? 'the middle' : 'your side'}`.replace('your side', G.foe.guard > G.me.guard ? 'their side' : 'your side')}.`, r > 0, 'guard'); }
  if (D.rolls) { const n = Math.min(N.most, Math.floor(f.lostNow / N.per)); set(more(n), `The enemy has lost [${f.lostNow}] Health this round. Each of its attacks deals [${n}] more damage.`, n > 0); }
  if (D.stakes) { const k = F.stakes || 0, left = k ? Math.max(0, N['c' + k] - f.lostNow) : 0; set(k ? `${k} in, ${left} Health left` : 'all out', (k ? `Stakes in: [${k}]. The enemy can lose [${left}] more Health this round.` : 'All stakes are out. There is no limit to what the enemy can lose in a round.') + ` Each of its attacks deals [${(3 - k) * N.each}] more damage.`, k > 0 && !left, 'spoil'); }
  if (D.wall) { const G = C().fight, broke = G.wallBroke !== F.wallBroke || G.done; set(`${F.wall} of ${N.wall}`, `Strength of the wall: [${F.wall}]. ${broke ? 'If the round ends now, it breaks.' : `If the round ends now, it has [${G.wall}] left.`}`, broke || F.wall < 9, 'guard'); }
  if (D.tide) { const x = d4Tide(S); set(`${x > 0 ? 'flood' : 'ebb'}, ${more(x)}`, x > 0 ? `The tide is in. Each attack, yours or the enemy’s, deals [${x}] more damage this round.` : `The tide is out. Each attack, yours or the enemy’s, deals [${-x}] less damage this round. Next round it is in.`, x > 0, 'hourglass'); }
  return out; }; }
// ==== EXPANSION 4c end ====

// ==== WOLFSKIN begin (design/cards/wolfskin.js, EFFECTS.md "The Wolfskin") ====
// A Wolfskin card has two entries in CARDS: `<id>`, the human side, and `<id>-wolf`, the wolf side (`side: 'wolf'`). Each names the other in `other`. The deck holds the human side;
// in a fight the id of the card in your hand and piles is the side that is up. You begin as a human.
//   S.fight.ws = { wolf: bool, claim: n, changes, taken (Health the Claim took in this fight), humanRounds, wolfRounds (rounds ended in each form), begin (what the next wolf form's Claim begins at, on top),
//     ease, half, all (what the next taking of the Claim is spared), skin: null | 'bear' | 'raven' | 'old', when: promises for "when you next become a wolf" [{ c, fx }], aside: cards laid by, plate: the deck holds a two-sided card }
//   S.fight.turn.ws* are of this round alone: wsChanged, wsTook, wsFresh, wsStay, wsPlate, wsCheap, wsWhen, wsWhenWolf, wsBack, wsEnd, wsHome, wsRest, wsBoth, wsAllFours, wsStruck, wsMan, wsTurned
RULES.wolfHit = 3; RULES.wolfGuard = .75; RULES.wolfPlate = 1; RULES.wolfClaim = 1; RULES.wolfBear = 9; RULES.wolfRaven = 1; RULES.wolfOldClaim = 3;   // wolfRaven: what the raven’s attacks deal more; its plate costs nothing
const wsOf = S => S.fight.ws || (S.fight.ws = { wolf: false, claim: 0, changes: 0, taken: 0, humanRounds: 0, wolfRounds: 0, begin: 0, ease: 0, half: false, all: 0, skin: null, when: [], aside: [], plate: S.me.deck.some(k => !!def(k).other) });
const wsWolf = S => !!(S && S.fight && S.fight.ws && S.fight.ws.wolf), wsClaim = S => (S.fight.ws || {}).claim || 0, wsTwo = k => !!(k && CARDS[k.id] && CARDS[k.id].other), wsSide = id => id.slice(-5) === '-wolf' ? 'wolf' : 'human';
const wsFull = S => { const F = S.fight; return !!F.pw.wsFull || ['bear', 'old'].includes((F.ws || {}).skin); };   // the Guard your cards give is not halved
// the card shows the side of your form. A card that was turned over by itself (k.side) keeps its side until it is played or the round ends; a card in play turns only where its other side stays in play as well
function wsTurn(S, k, inPlay) { if (!wsTwo(k)) return false; const want = k.side || (wsWolf(S) !== !!k.flip ? 'wolf' : 'human'), O = CARDS[k.id].other; if (wsSide(k.id) === want || (inPlay && !(CARDS[k.id].lasts && CARDS[O].lasts))) return false; k.id = O; return true; }
function wsSync(S) { const F = S.fight; if (!F.ws) return; for (const l of [F.hand, F.draw, F.discard, F.spent, F.ws.aside]) for (const k of l) wsTurn(S, k); for (const k of xIn(S)) wsTurn(S, k, true); }
// the Claim rises or falls
function wsRise(S, n) { const F = S.fight, W = wsOf(S), was = W.claim; W.claim = Math.max(0, W.claim + n); const d = W.claim - was; if (d) say(S, 'claim', { n: d, claim: W.claim }); if (d > 0 && F.pw.wsRises && !F.done) { lose(S, 'foe', F.pw.wsRises, 'price'); check(S); } return d; }
// what the Claim would take now: { takes, foe: what the enemy loses by it }. `end`: at the end of a fight, where 1 Health always stays with you
function wsPrice(S, end) { const F = S.fight, W = F.ws; if (!W || !W.claim || (end && F.pw.wsFree)) return { takes: 0, foe: 0 }; if (W.all) return { takes: 0, foe: W.all * W.claim };
  let n = W.claim; if (W.half) n = Math.floor(n / 2); n = Math.max(0, n - W.ease); if (end) n = Math.min(n, Math.max(0, S.me.body - 1)); return { takes: n, foe: n * (F.pw.wsTrade || 0) }; }
function wsTake(S, end) { const F = S.fight, W = wsOf(S), T = F.turn; if (!W.claim) return; const P = wsPrice(S, end); W.claim = 0; if (!(end && F.pw.wsFree)) { W.all = 0; W.half = false; W.ease = 0; }
  if (P.takes) { const got = lose(S, 'me', P.takes, 'claim') || 0; W.taken += got; T.wsTook = (T.wsTook || 0) + got; } if (!end) { check(S); if (P.foe && !F.done) { lose(S, 'foe', P.foe, 'price'); check(S); } } }
// You take your other form. how: 'free' the Claim takes nothing and falls to 0, 'keep' it takes nothing and stays as it is
function wsChange(S, how) { const F = S.fight, W = wsOf(S), T = F.turn; if (F.done) return false; if (T.wsStay || W.skin === 'old' && W.wolf) { say(S, 'nothing', { what: 'change' }); return false; }
  for (const k of xIn(S).slice()) { const L = def(k).lasts; if (L.changed && !F.done) run(S, 'me', k, L.changed); } if (F.done) return false;
  const promised = (T.wsWhen || []).slice(); T.wsWhen = [];
  if (W.wolf) { if (how === 'free') W.claim = 0; else if (how !== 'keep') wsTake(S); if (F.done) return false; W.wolf = false; }
  else { W.wolf = true; if (W.begin) { const b = W.begin; W.begin = 0; wsRise(S, b); } if (F.done) return false; promised.push(...W.when, ...(T.wsWhenWolf || [])); W.when = []; T.wsWhenWolf = []; }
  W.changes++; T.wsChanged = (T.wsChanged || 0) + 1; T.wsFresh = true; const was = F.hand.map(k => def(k)), turned = []; wsSync(S);
  say(S, 'change', { who: 'me', wolf: W.wolf, claim: W.claim }); T.wsTurned = T.wsTurned || []; F.hand.slice().forEach((k, i) => { if (def(k) === was[i]) return; if (!T.wsTurned.includes(k.uid)) T.wsTurned.push(k.uid); if (was[i].turns) turned.push([k, was[i].turns]); });
  if (W.wolf && W.aside.length) { for (const k of W.aside.splice(0)) { F.hand.push(k); wsTurn(S, k); say(S, 'draw', { uid: k.uid }); if (k.lessBack) { OPS.lessNow(S, 'me', k, k.uid, k.lessBack); delete k.lessBack; } } }
  for (const u of T.wsBack || []) { const i = F.discard.findIndex(k => k.uid === u); if (i >= 0) { const k = F.discard.splice(i, 1)[0]; F.hand.push(k); say(S, 'draw', { uid: k.uid }); } } T.wsBack = [];
  for (const [k, fx] of turned) if (!F.done) run(S, 'me', k, fx); for (const p of promised) if (!F.done) run(S, 'me', p.c, p.fx);
  if (W.wolf) for (const k of xIn(S).filter(k => def(k).lasts.tenth)) { if (F.done) break; const n = k.count || 0; F.inPlay.splice(F.inPlay.indexOf(k), 1); if (!k.ghost) { delete k.since; delete k.count; k.playedIn = F.round; F.discard.push(k); wsTurn(S, k); } say(S, 'outplay', { id: k.id }); say(S, 'power', { k: 'inplay' }); if (n) { OPS.effort(S, 'me', k, n); draw(S, n); } }
  if (W.skin === 'raven' && !F.done) draw(S, 1); if (!F.done) wsLay(S); return true; }
const wsLay = S => { const T = S.fight.turn; if (T.wsCheapTurned) for (const k of S.fight.hand) if ((T.wsTurned || []).includes(k.uid) && !k.wsLess) { k.wsLess = S.fight.round; OPS.lessNow(S, 'me', k, k.uid, 1); } };   // It Shows Through
// ---- the plate beside your character: change once a round for 2 Effort ----
const changeCost = S => Math.max(0, ((S.fight.ws || {}).skin === 'raven' ? 0 : RULES.wolfPlate) - (S.fight.turn.wsCheap || 0));
function changeWhy(S) { const F = S && S.fight; if (!F || F.done || !F.turn) return 'No fight is under way.'; if (F.ask) return 'Choose first.'; const W = F.ws, T = F.turn; if (!W || !W.plate) return 'You hold no Wolfskin card.';
  if (W.skin === 'old' && W.wolf) return 'What you wear does not come off in this fight.'; if (T.wsStay) return 'You cannot change for the rest of this round.'; if (T.wsPlate) return 'You have already used this once this round.'; const x = changeCost(S); return x > T.effort ? `This costs ${x} Effort.` : null; }
function changeForm(S) { if (changeWhy(S)) return false; const F = S.fight, x = changeCost(S); F.ev = []; F.blow = null; F.turn.effort -= x; F.turn.wsPlate = true; wsChange(S); if (!F.done) { spoilCheck(S); untilCheck(S); check(S); lookAgain(S); } return true; }
// what the plate says, and what a change would come to: { wolf, claim, to, cost, why, takes, dies, foe, turns, skin, promises, aside, taken }. null where you hold no Wolfskin card and are no wolf
function formOf(S) { const F = S && S.fight; if (!F || !F.turn || !F.ws || !(F.ws.plate || F.ws.changes)) return null; const W = F.ws, P = W.wolf ? wsPrice(S) : { takes: 0, foe: 0 }, E = wsPrice(S, true), next = W.wolf && !F.turn.wsRest ? (W.skin === 'old' ? RULES.wolfOldClaim : RULES.wolfClaim) : 0;
  return { wolf: W.wolf, claim: W.claim, next, to: W.wolf ? 'human' : 'wolf', cost: changeCost(S), why: changeWhy(S), takes: P.takes, dies: P.takes >= S.me.body, foe: P.foe, ends: E.takes, spared: W.ease || W.half || W.all ? { less: W.ease, half: W.half, all: W.all } : null, turns: F.hand.filter(k => wsTwo(k) && !k.side).length, skin: W.skin, promises: W.when.map(p => p.c), aside: W.aside.length, taken: W.taken, begin: W.begin, stay: !!F.turn.wsStay }; }
// what changing by the plate (uid null), or playing that card, would do to you by the Claim, played out on a copy: { me: [before, after], claim: [before, after], takes, foe: [before, after], wolf, dies }. null where it cannot be done or you do not change
function previewChange(S, uid) { const F0 = S && S.fight; if (!F0 || F0.done || F0.ask || !F0.ws) return null; const C = clone(S), n = F0.ws.changes, was = F0.turn.wsTook || 0; if (!(uid == null ? changeForm(C) : play(C, uid))) return null; const W = C.fight.ws; const dead = C.fight.done === 'dead' && F0.ws.claim > 0 && (uid == null || wsChanges(def(F0.hand.find(k => k.uid === uid)))); if (W.changes === n && !dead) return null;
  return { me: [S.me.body, C.me.body], claim: [F0.ws.claim, W.claim], takes: dead ? S.me.body - C.me.body : (C.fight.turn.wsTook || 0) - was, foe: [F0.foe.body, C.fight.foe.body], wolf: W.wolf, dies: C.fight.done === 'dead' }; }
// ---- effects ----
{ const keep = (S, k) => ({ uid: k.uid, id: k.id, up: k.up });
  Object.assign(OPS, {
    // from the enemy's side: the enemy takes its other form (S.fight.foe.wolf). As a wolf each of its attacks deals RULES.wolfHit more, and its own Claim rises by 1 each round and is taken from it when it changes back
    change(S, a, c, how) { if (a === 'foe') { const f = S.fight.foe; f.wolf = !f.wolf; if (!f.wolf && f.claim) { const n = how === 'free' ? 0 : Math.min(f.claim, Math.max(0, f.body - 1)); f.claim = 0; lose(S, 'foe', n, 'claim'); check(S); } say(S, 'change', { who: 'foe', wolf: f.wolf, claim: f.claim || 0 }); return; } wsChange(S, how); },
    stay(S) { S.fight.turn.wsStay = true; },
    claim(S, a, c, n) { const W = wsOf(S); wsRise(S, n === 'none' ? -W.claim : num(S, n, a, c)); }, doubleClaim(S) { wsRise(S, wsClaim(S)); }, begins(S, a, c, n) { wsOf(S).begin += n; }, restClaim(S) { S.fight.turn.wsRest = true; },
    ease(S, a, c, n) { wsOf(S).ease += n; }, easeHalf(S) { wsOf(S).half = true; }, easeAll(S, a, c, n) { const W = wsOf(S); W.all = Math.max(W.all, n); }, payNow(S) { wsTake(S); },
    // promises. 'wolf': when you next become a wolf, in this fight. 'round': if you change later this round. 'wolfNow': if you become a wolf later this round
    when(S, a, c, q, fx) { const T = S.fight.turn, p = { c: keep(S, c), fx }; if (q === 'wolf') wsOf(S).when.push(p); else if (q === 'round') (T.wsWhen = T.wsWhen || []).push(p); else (T.wsWhenWolf = T.wsWhenWolf || []).push(p); },
    back(S, a, c) { const T = S.fight.turn; (T.wsBack = T.wsBack || []).push(c.uid); }, homeAtEnd(S) { S.fight.turn.wsHome = true; },
    atEnd(S, a, c, q, fx, first) { const T = S.fight.turn; (T.wsEnd = T.wsEnd || []).push({ q, fx, first: !!first, c: keep(S, c) }); },
    drawScent(S, a, c, n) { const F = S.fight; for (let i = 0; i < n && !F.done; i++) { const was = F.hand.map(k => k.uid); draw(S, 1); for (const k of F.hand) if (!was.includes(k.uid) && def(k).type === 'attack') OPS.lessNow(S, a, c, k.uid, 1); } },
    markGuard(S) { S.fight.turn.wsMark = S.fight.foe.guard; },
    layBy(S, a, c, n, less, more) { const l = x2Choices(S, k => k.uid !== c.uid).map(k => ({ uid: k.uid, hand: true, fx: [['layIt', k.uid, less]].concat(n > 1 ? [['layBy', n - 1, less, true]] : []) })); if (!l.length) return; ask(S, c, more ? 'Choose a second card to set aside, or none' : 'Choose a card to set aside', more ? l.concat([{ uid: -1, label: 'No other card', fx: [] }]) : l, 'Set aside'); },
    layIt(S, a, c, uid, less) { const F = S.fight, i = F.hand.findIndex(k => k.uid === uid); if (i < 0) return; const k = F.hand.splice(i, 1)[0]; k.lessBack = less || 0; wsOf(S).aside.push(k); say(S, 'power', { k: 'putby' }); },
    turnOne(S, a, c, less) { ask(S, c, 'Choose a card to turn over', x2Choices(S, k => k.uid !== c.uid && wsTwo(k)).map(k => ({ uid: k.uid, hand: true, fx: [['turnIt', k.uid, less]] })), 'Turn over'); },
    turnIt(S, a, c, uid, less) { const F = S.fight, T = F.turn, k = F.hand.find(k => k.uid === uid); if (!wsTwo(k)) return; const was = def(k); k.side = wsSide(k.id) === 'wolf' ? 'human' : 'wolf'; wsTurn(S, k); T.wsTurned = T.wsTurned || []; if (!T.wsTurned.includes(uid)) T.wsTurned.push(uid); if (less) OPS.lessNow(S, a, c, uid, less); say(S, 'turnover', { uid }); if (was.turns) run(S, 'me', k, was.turns); wsLay(S); },
    lessSelf(S, a, c, n) { OPS.lessNow(S, a, c, c.uid, n); }, lessTurned(S) { S.fight.turn.wsCheapTurned = true; wsLay(S); },
    bothNext(S) { S.fight.turn.wsBoth = true; }, backHuman(S) { S.fight.turn.wsAllFours = true; }, cheapChange(S, a, c, n) { S.fight.turn.wsCheap = (S.fight.turn.wsCheap || 0) + n; },
    otherSide(S, a, c, id, up) { const K = def({ id, up }); if (K.lasts) { const F = S.fight; (F.inPlay = F.inPlay || []).push(Object.assign({ uid: F.uid++, id, up, since: F.round, ghost: true, flip: true }, K.lasts.from ? { count: K.lasts.from } : null)); say(S, 'power', { k: 'inplay' }); } say(S, 'turnover', { uid: c.uid, both: true }); run(S, a, { uid: c.uid, id, up }, K.fx); },
    // the Claim falls by up to n, and something for each 1 it fell
    sate(S, a, c, n, per) { const x = -wsRise(S, -Math.min(n, wsClaim(S))); if (x > 0) { lose(S, 'foe', x * per, 'price'); check(S); } else say(S, 'nothing', {}); }, sateHex(S, a, c, n, base) { const x = -wsRise(S, -Math.min(n, wsClaim(S))); OPS.hex(S, a, c, base + Math.max(0, x)); },
    shedClaim(S, a, c, base, per, most) { const x = -wsRise(S, -wsClaim(S)); draw(S, base + Math.min(most, Math.floor(Math.max(0, x) / per))); },
    skin(S, a, c, k) { wsOf(S).skin = k; say(S, 'power', { k: 'skin', skin: k }); } }); }
Object.assign(ASK, { wolf: wsWolf, human: S => !wsWolf(S), changedNow: S => !!S.fight.turn.wsChanged, freshChange: S => !!S.fight.turn.wsFresh, neverChanged: S => !(S.fight.ws || {}).changes, claimLow: S => wsClaim(S) <= 2, wolfStruck: S => !!S.fight.turn.wsStruck, manGuarded: S => !!S.fight.turn.wsMan,
  stoodFast: S => S.fight.was.attacked && !S.fight.turn.lost, tookLastGuard: S => (S.fight.turn.wsMark || 0) > 0 && S.fight.foe.guard <= 0, otherSkin: S => S.fight.hand.some(k => wsTwo(k) && (!NOW || k.uid !== NOW.uid)), foeWolf: S => !!S.fight.foe.wolf });
Object.assign(COUNT, { claim: wsClaim, claimNow: S => S.fight.turn.wsTook || 0, claimAll: S => (S.fight.ws || {}).taken || 0, turnedNow: S => (S.fight.turn.wsTurned || []).length, changes: S => (S.fight.ws || {}).changes || 0, changesNow: S => S.fight.turn.wsChanged || 0, humanRounds: S => (S.fight.ws || {}).humanRounds || 0, wolfRounds: S => (S.fight.ws || {}).wolfRounds || 0,
  wsOthers: S => S.fight.hand.filter(k => def(k).type !== 'burden' && (!NOW || k.uid !== NOW.uid)).length, foeClaim: S => S.fight.foe.claim || 0 });
// ---- the wolf form: what your attacks deal and what your Guard cards give ----
// The bear asks for an attack card of 2 Effort or more: what is printed on it, or what it costs now (a Frozen card costs 1 more), whichever is higher
const wsHeavy = (S, c, K) => K.type === 'attack' && Math.max(K.cost || 0, c && typeof c === 'object' ? (c.paid != null ? c.paid : cost(S, c) || 0) : 0) >= 2;
const wsHit = (S, c) => { const K = def(c); const F = S.fight, W = F.ws; if (!W || !W.wolf) return 0; return (W.skin === 'bear' ? (wsHeavy(S, c, K) ? RULES.wolfBear : 0) : W.skin === 'raven' ? RULES.wolfRaven : RULES.wolfHit) + (F.pw.wsGrown ? Math.min(F.pw.wsGrown, W.claim) : 0); };
{ const atk1 = atkBonus; atkBonus = function (S, a, c) { return atk1(S, a, c) + (a === 'me' ? wsHit(S, c) : S.fight.foe.wolf ? RULES.wolfHit : 0); }; }
const wsShare = x => Math.ceil(x * RULES.wolfGuard - 1e-9);   // what is left of the Guard a card gives in wolf form, rounded up
const wsFirst = (S, K) => { let w = wsWolf(S); for (const e of K.fx || []) { if (e[0] === 'change' && !S.fight.turn.wsStay && (S.fight.ws || {}).skin !== 'old') w = !w; else if (e[0] === 'guard' || e[0] === 'guardNext') break; } return w; };   // the form in which the card's Guard comes: a card that changes you first gives it in the other one
{ const worth1 = worth; worth = function (S, who, c, K, k, n, g, whole) { const w = worth1(S, who, c, K, k, n, g, whole), F = S && S.fight && S.fight.turn ? S.fight : null; if (!F) return w; const more = (from, x) => { if (x) { w.parts.push({ from, n: x }); w.value = Math.max(0, w.value + x); } };
    if (who === 'me' && (k === 'a' || (k === 'c' && K.type === 'companion' && x2Hits(K.fx)))) { if (F.turn.capHit == null || w.value < F.turn.capHit) more('wolf', wsHit(S, c)); } else if (who === 'foe' && k === 'a' && F.foe.wolf && !whole) more('wolf', RULES.wolfHit);
    if (who === 'me' && k === 'g' && wsFirst(S, K) && !wsFull(S)) more('wolfhalf', wsShare(w.value) - w.value); return w; }; }
{ const guard1 = OPS.guard, next1 = OPS.guardNext, halved = S => wsWolf(S) && !wsFull(S);
  OPS.guard = function (S, a, c, n) { const F = S.fight; if (a !== 'me' || !F.ws || !F.turn) return guard1(S, a, c, n); if (!wsWolf(S)) F.turn.wsMan = true; if (!halved(S)) return guard1(S, a, c, n); const was = F.me.guard, ev = F.ev.length; guard1(S, a, c, n); const x = F.me.guard - was, y = x - wsShare(x); if (x <= 1 || !y) return;
    F.me.guard -= y; F.guardPlayed -= y; const l = F.me.guardFrom || [], g = l[l.length - 1], e = F.ev.slice(ev).reverse().find(e => e.t === 'guard' && e.who === 'me'); if (g) g.n -= y; if (e) e.n -= y; };
  OPS.guardNext = function (S, a, c, n) { const N = S.fight.nx, was = N.guard; next1(S, a, c, n); if (a === 'me' && halved(S)) { const x = N.guard - was; N.guard -= x - wsShare(x); } }; }
{ const hit1 = OPS.hit; OPS.hit = function (S, a, c, n, o) { if (a === 'me' && wsWolf(S)) S.fight.turn.wsStruck = true; return hit1(S, a, c, n, o); }; }
{ const pay1 = OPS.pay; OPS.pay = function (S, a, c, n) { if (a === 'me' && wsWolf(S) && S.fight.pw.wsNumb) { wsRise(S, S.fight.pw.wsNumb); return; } return pay1(S, a, c, n); }; }   // It Does Not Hurt
{ const lose1 = lose; lose = function (S, a, n, why) { const x = lose1(S, a, n, why), F = S.fight; if (a === 'me' && x > 0 && F.pw.wsScab && !F.closing && !F.done && S.me.body > 0) OPS.fieldGuard(S, 'me', { uid: 0, id: 'ws_hurts' }, F.pw.wsScab * x); return x; }; }   // It Will Hurt Tomorrow
// ---- the course of a round ----
{ const take2 = take; take = function (S, c) { wsTurn(S, c); return take2(S, c); }; }
const wsChanges = (K, all) => { const go = l => (l || []).some(e => e[0] === 'change' || (e[0] === 'if' && (go(e[2]) || go(e[3])))); return go(K.fx); };
{ const refusal1 = refusal; refusal = function (S, c) { const F = S.fight; if (F && !F.done && !F.ask && F.turn && F.turn.wsStay && wsChanges(def(c))) return 'You cannot change for the rest of this round.'; return refusal1(S, c); }; }
{ const play1 = play; play = function (S, uid) { const F = S.fight; if (!F || F.done || F.ask) return play1(S, uid); const c = F.hand.find(k => k.uid === uid), T = F.turn; if (!c || (!F.ws && !wsTwo(c))) return play1(S, uid);
    const two = wsTwo(c), id = c.id, armed = two && !/^ws_both/.test(id), both = armed && T.wsBoth, back = armed && T.wsAllFours, W = wsOf(S), n0 = W.changes, own = c.side; if (!play1(S, uid)) return false; delete c.wsLess; if (c.side) delete c.side; if (F.turn !== T) return true; if (W.changes === n0) T.wsFresh = false;
    if (two && !F.done) { if (both) T.wsBoth = false; if (back) T.wsAllFours = false; const K = CARDS[id];
      if (both || (W.skin === 'old' && W.wolf && !(K.fx || []).some(e => e[0] === 'skin'))) { const e = ['otherSide', K.other, !!c.up]; if (F.ask) for (const o of F.ask.opts || []) o.fx = (o.fx || []).concat([e]); else { run(S, 'me', c, [e]); spoilCheck(S); untilCheck(S); check(S); } }
      if (back && !F.done) { const i = F.discard.findIndex(k => k.uid === uid); if (i >= 0) { const k = F.discard.splice(i, 1)[0]; k.side = 'human'; F.hand.push(k); say(S, 'draw', { uid }); } }
      if (K.lasts && K.lasts.tenth) { const k = xIn(S).find(k => k.uid === uid); if (k) k.count = def(k).lasts.from || 0; } }
    if (!F.done) wsSync(S); return true; }; }
{ const choose1 = choose; choose = function (S) { const r = choose1.apply(null, arguments); if (r && S.fight && !S.fight.done && S.fight.ws) wsSync(S); return r; }; }
{ const settle1 = settle; settle = function (S) { const F = S.fight, T = F.turn; if (!F.ws) return settle1(S); const ends = first => { for (const x of T.wsEnd || []) if (x.first === first && !F.done && test(S, x.q, 'me')) { run(S, 'me', x.c, x.fx); if (!F.done) check(S); } };
    if (T.wsHome && wsWolf(S)) wsChange(S); if (F.done) return; ends(true); if (F.done) return; settle1(S); if (!F.done) ends(false); }; }
{ const nextRound1 = nextRound; nextRound = function (S) { const F = S.fight, T = F.turn, W = F.ws;
    if (T && W) { if (W.wolf) W.wolfRounds++; else W.humanRounds++; if (W.wolf && !T.wsRest) wsRise(S, W.skin === 'old' ? RULES.wolfOldClaim : RULES.wolfClaim); if (F.done) return; for (const k of xIn(S)) { const L = def(k).lasts; if (L.tenth && !W.wolf) k.count = Math.min(L.tenth, (k.count || 0) + 1); }
      for (const l of [F.hand, F.draw, F.discard, F.spent]) for (const k of l) { delete k.side; delete k.wsLess; } wsSync(S); }
    if (T && F.foe.wolf) F.foe.claim = (F.foe.claim || 0) + 1; nextRound1(S); }; }
{ const begin1 = begin; begin = function (S) { const F = begin1.apply(null, arguments); if (F && !F.done && S.me.deck.some(k => !!def(k).other)) wsOf(S); return F; }; }
// the fight ends: the Claim takes its Health (you keep 1), and every card has its human side up again
{ const finish1 = finish; finish = function (S, how) { const F = S.fight, W = F.ws; if (!W || W.ending) return finish1(S, how); W.ending = true; if (F.turn && F.turn.wsClean && how === 'slain') W.claim = 0; if (how !== 'dead' && F.turn) { W.endTook = Math.max(0, S.me.body); wsTake(S, true); W.endTook -= Math.max(0, S.me.body); }
    finish1(S, how); W.wasWolf = W.wolf; for (const l of [F.hand, F.draw, F.discard, F.spent, W.aside, xIn(S)]) for (const k of l) if (wsTwo(k) && wsSide(k.id) === 'wolf') k.id = CARDS[k.id].other; if (F.blow && wsTwo(F.blow) && wsSide(F.blow.id) === 'wolf') F.blow.id = CARDS[F.blow.id].other; delete W.ending; }; }
// what growing numbers of cards with two sides count: inside promises and Lasting cards nothing is printed but plain numbers, so `grows` needs no more
// ==== WOLFSKIN end ====

// ==== WOLFSKIN B begin (design/cards/wolfskin-foes.js, EFFECTS.md "The Wolfskin, part 2") ====
// An enemy that has two forms: FOES[id].shape = { beast: what its other form is called ('Wolf'), man: 'Human', hit: what that form adds to each of its attacks (3 where nothing stands), claim: by how much its Claim rises each round (1), start: the Claim it begins with, from: 'beast' where it begins in that form, free: the Claim takes nothing from it }.
// S.fight.foe.wolf is true while it is in its other form, whatever that form is. FOES[id].wf = { kind, .. numbers } is the question this enemy asks; each number is one number or [at level 0, more a level]:
//   inside   owes: what each attack card of yours that hits the wolf adds to its Claim                      twin     heal: what the leaf gives back at the end of a round. foe.pair = the Health of the two
//   paw      more, less: what its attacks deal more or less by what you played. foe.looked: turned round     raven    need: the Health you must lose in a round so that it comes down. foe.down = the round in which it is a human
//   soldier  pieces, each: foe.clothes lie there; each piece you took this round adds `each` to its attacks  skin     tight: by how much the Claim of the one who wears it rises each round
//   nine     again: its Claim after a gift. foe.gifts: how often fed, foe.fedAt: the round                         evening  most, each, tired, open: foe.fit counts the fit, foe.tired: the rounds after it
//   bodvik   sleep, hide, back: foe.sleep is what the sleeper has left, foe.wokeAt the round he woke        jarna    every, need, each, tongue: foe.kin = the brothers who are alive, foe.doomed = the one she goes to
const wfD = S => S && S.fight ? wD(S).wf || null : null, wfIs = (S, k) => (wfD(S) || {}).kind === k, wfN = (S, k) => wNum(S, wfD(S)[k]), wfShape = S => S && S.fight ? wD(S).shape || null : null;
const wfHit = S => { const P = wfShape(S); return P && P.hit != null ? wNum(S, P.hit) : RULES.wolfHit; }, wfOthers = S => { const T = S.fight.turn; return Math.max(0, (T.played || 0) - ((T.kinds || {}).attack || 0)); };
const wfHunts = S => { const wolfish = ((S.fight.turn.kinds || {}).attack || 0) > wfOthers(S) || wsWolf(S); return S.fight.foe.looked ? !wolfish : wolfish; };   // the Hunter: whether you are what he is after this round
const WF_KIN = [['The eldest', 'gives you [3] Guard', '3 Guard'], ['The second', 'lets you draw [1] card more', '1 card'], ['The third', 'makes your first attack deal [3] more damage', '3 damage'], ['The fourth', 'heals [1] of your Health', '1 Health'], ['The youngest', 'gives you [1] Effort', '1 Effort']];
// what the rule of this enemy adds to each of its attacks now
function wfMore(S) { const F = S.fight, f = F.foe, T = F.turn || {}, W = wfD(S); let x = f.wolf ? wfHit(S) - RULES.wolfHit : 0; if (!W) return x;
  if (W.kind === 'paw') x += wfHunts(S) ? wfN(S, 'more') : -wfN(S, 'less'); else if (W.kind === 'soldier') x += (T.wfTook || 0) * wfN(S, 'each'); else if (W.kind === 'evening') x += f.wolf ? (f.fit || 0) * wfN(S, 'each') : f.tired ? -wfN(S, 'tired') : 0;
  else if (W.kind === 'bodvik') x += f.wolf && T.wfPast ? wfN(S, 'back') : 0; else if (W.kind === 'jarna') x += (WF_KIN.length - (f.kin || WF_KIN).length) * wfN(S, 'each'); return x; }
{ const atk2 = atkBonus; atkBonus = function (S, a, c) { return atk2(S, a, c) + (a === 'foe' ? wfMore(S) : 0); }; }
{ const worth2 = worth; worth = function (S, who, c, K, k, n, g, whole) { const w = worth2(S, who, c, K, k, n, g, whole); if (who === 'foe' && k === 'a' && !whole && S && S.fight && S.fight.turn) { const x = wfMore(S); if (x) { w.parts.push({ from: 'law', n: x }); w.value = Math.max(0, w.value + x); } } return w; }; }
// ---- the forms ----
// the enemy takes the other form. The Claim takes its Health when it becomes a human again, but never the last
function wfTurn(S, beast) { const f = S.fight.foe, P = wfShape(S) || {}; if (!!f.wolf === !!beast) return; f.wolf = !!beast; const n = beast || P.free ? 0 : Math.min(f.claim || 0, Math.max(0, f.body - 1)); if (!beast) f.claim = 0; if (n) lose(S, 'foe', n, 'claim'); wfTurned(S); say(S, 'change', { who: 'foe', wolf: f.wolf, claim: f.claim || 0 }); }
function wfTurned(S) { const f = S.fight.foe, W = wfD(S); if (!W) return; if (W.kind === 'soldier' && f.wolf) f.clothes = W.pieces; if (W.kind === 'bodvik') { f.sleep = f.wolf ? wfN(S, 'sleep') : 0; f.armour = f.wolf ? wfN(S, 'hide') : 0; } }
{ const change2 = OPS.change; OPS.change = function (S, a, c, how) { change2(S, a, c, how); if (a === 'foe' && !S.fight.done) wfTurned(S); }; }
function wfFirst(S) { const f = S.fight.foe, P = wfShape(S), W = wfD(S); f.wfSet = true; if (P) { f.wolf = P.from === 'beast'; f.claim = P.start || 0; } if (!W) return; if (W.kind === 'twin') f.pair = [Math.ceil(f.body / 2), Math.floor(f.body / 2)]; if (W.kind === 'jarna') f.kin = WF_KIN.map((x, i) => i); if (W.kind === 'evening') { f.calm = 2; f.fit = 0; } wfTurned(S); }
// which form a new round brings, where that is a matter of the round and not of a card
function wfDay(S) { const F = S.fight, f = F.foe, W = wfD(S); if (!W) return; if (W.kind === 'raven') wfTurn(S, f.down !== F.round); else if (W.kind === 'nine') wfTurn(S, true); else if (W.kind === 'jarna') wfTurn(S, F.round % W.every === 0);
  else if (W.kind === 'evening') { if (f.wolf && f.fit >= W.most) { wfTurn(S, false); f.fit = 0; f.tired = true; f.calm = 2; } if (!f.wolf) { if (f.calm <= 0) { f.tired = false; wfTurn(S, true); } else f.calm--; } }
  else if (W.kind === 'bodvik') f.sits = !f.wolf && F.round >= (f.wokeAt || 0) + 2 && !prepared(f).includes('wf_eyesclose'); }
{ const reveal2 = reveal; reveal = function (S) { const f = S.fight.foe; if (wfShape(S) || wfD(S)) { if (!f.wfSet) wfFirst(S); wfDay(S); } return reveal2(S); }; }
// a look ahead: the form that the cards on the table bring is there when the next ones are laid down
{ const foresee2 = foresee; foresee = function (S, n) { if (!wfShape(S) && !wfChanger(S.fight.foe)) return foresee2(S, n); const C = clone(S), out = []; for (let r = 0; r < n; r++) { const F = C.fight, f = F.foe; if (!f.stalled) for (const k of f.shown) if (!k.gone && !k.acted && wsChanges(def(k)) && (f.wfSet || !wfShape(C))) { f.wolf = !f.wolf; wfTurned(C); } if (wfIs(C, 'evening') && f.wolf) f.fit++; F.round++; putBack(f); f.stalled = false; f.shown = []; reveal(C); out.push(f.shown.map(c => c.id)); } return out; }; }
Object.assign(MIND, { wolf: S => !!S.fight.foe.wolf, tired: S => !!S.fight.foe.tired, sits: S => !!S.fight.foe.sits, looked: S => !!S.fight.foe.looked, bare: S => !!S.fight.foe.wolf && !S.fight.foe.clothes, alone: S => !(S.fight.foe.kin || []).length });
Object.assign(WHEN, { wolf: ['the enemy is in its other form', 'the enemy is a human'], tired: ['the fit is over', 'the enemy is not tired'], sits: ['the enemy has been awake for a round', 'the enemy has only just woken'], looked: ['the enemy has looked into the bag', 'the enemy has not looked into the bag'], bare: ['no clothes lie there any more', 'clothes lie there'], alone: ['no brother is alive', 'a brother is alive'] });
Object.assign(COUNT, { snakes: S => (S.fight.foe.pair || [1]).filter(n => n > 0).length, otherCards: wfOthers, setAside: S => S.fight.spent.filter(k => def(k).type !== 'burden').length });
const wfFood = S => S.fight.hand.filter(k => { const K = def(k); return K.type !== 'burden' && !K.fleeting && K.cost != null && K.cost > 0 && (!NOW || k.uid !== NOW.uid); });
Object.assign(ASK, { oddRound: S => S.fight.round % 2 === 1, bledLately: S => S.fight.turn.lost > 0 || S.fight.was.lost > 0, hasFood: S => wfFood(S).length > (S.fight.foe.gifts || 0), anySpent: S => S.fight.spent.some(k => def(k).type !== 'burden' && !def(k).fleeting && (!NOW || k.id !== NOW.id)) });
// ---- what your attacks meet ----
{ const hit2 = OPS.hit; OPS.hit = function (S, a, c, n, o) { const W = a === 'me' ? wfD(S) : null, F = S.fight, f = F.foe, T = F.turn; if (!W) return hit2(S, a, c, n, o);
    if (W.kind === 'raven' && f.wolf) { const times = o && o.times ? num(S, o.times, a, c) : 1, o1 = Object.assign({}, o, { times: null }); for (let i = 0; i < times && !F.done; i++) { const more = atkBonus(S, a, c) + T.once; hit2(S, a, c, Math.floor(Math.max(0, num(S, n, a, c) + more) / 2) - more, o1); } return; }
    if (W.kind === 'skin' && wsWolf(S)) { const l = f.natures; f.natures = l.filter(x => x !== 'bodiless'); try { return hit2(S, a, c, n, o); } finally { f.natures = l; } }
    if (W.kind === 'evening' && f.tired) return hit2(S, a, c, num(S, n, a, c) + wfN(S, 'open'), o);
    if (W.kind === 'bodvik' && f.wolf && T.wfPast) { const g = f.guard, r = f.armour; f.guard = 0; f.armour = 0; try { return hit2(S, a, c, n, o); } finally { if (f.wolf) { f.guard = g; f.armour = r; } } }
    return hit2(S, a, c, n, o); }; }
{ const lose2 = lose; lose = function (S, a, n, why) { const W = a === 'foe' && n > 0 ? wfD(S) : null, F = S.fight, f = F.foe, T = F.turn || {}; if (!W) return lose2(S, a, n, why);
    if (W.kind === 'bodvik' && f.wolf && T.wfPast && why === 'blow') { const x = Math.min(n, f.sleep); f.sleep -= x; say(S, 'law', { k: 'sleep', n: x }); if (f.sleep <= 0) wfWakes(S); return x; }
    if (W.kind === 'twin' && f.pair) { let i = why === 'blow' && T.wfAt != null ? T.wfAt : f.pair[0] >= f.pair[1] ? 0 : 1; if (f.pair[i] <= 0) i = 1 - i; const x = Math.min(n, f.pair[i]); if (x <= 0) return 0; f.pair[i] -= x; return lose2(S, a, x, why); }
    return lose2(S, a, n, why); }; }
{ const heal2 = OPS.heal; OPS.heal = function (S, a, c, n) { const f = S.fight.foe, was = f.body; heal2(S, a, c, n); if (a === 'foe' && f.pair && f.body > was) f.pair[f.pair[0] <= f.pair[1] ? 0 : 1] += f.body - was; }; }
function wfWakes(S) { const F = S.fight, f = F.foe; f.wokeAt = F.round; for (const k of f.shown) if (!k.acted) { k.gone = true; if (def(k).wind) unprepare(f, def(k).wind); } f.guard = 0; f.guardFrom = []; f.counter = 0; wfTurn(S, false); say(S, 'law', { k: 'wakes' }); }
{ const foeCard2 = foeCard; foeCard = function (S, c) { const f = S.fight.foe, K = def(c); if (K.snake != null && f.pair && f.pair[K.snake] <= 0) { c.gone = true; say(S, 'delayed', { id: c.id, never: true }); return; } return foeCard2(S, c); }; }   // a snake that lies dead does not play its card
// ---- effects ----
Object.assign(OPS, {
  // cards of yours
  oweNext(S, a, c, n) { const F = S.fight; F.wfOwe = (F.wfOwe || 0) + n; say(S, 'power', { k: 'owe' }); }, edgeLess(S, a, c, n) { const F = S.fight; F.wfLess = (F.wfLess || 0) + n; say(S, 'power', { k: 'owe' }); },
  wear(S) { const W = wsOf(S); W.plate = true; if (!wsWolf(S)) wsChange(S); },
  raise(S, a, c) { const l = xNames(S, S.fight.spent.filter(k => def(k).type !== 'burden' && !def(k).fleeting && k.id !== c.id)); if (!l.length) return say(S, 'nothing', {}); ask(S, c, 'Choose a card that comes back', l.map(k => ({ uid: k.uid, id: k.id, up: k.up, fx: [['raiseIt', k.uid]] })), 'Bring it back'); },
  raiseIt(S, a, c, uid) { const F = S.fight, i = F.spent.findIndex(k => k.uid === uid); if (i < 0) return; const k = F.spent.splice(i, 1)[0]; F.hand.push(k); say(S, 'draw', { uid }); OPS.lessNow(S, a, c, uid, 9); },
  giveUpOne(S, a, c, fx) { ask(S, c, 'Choose a card to give', x2Choices(S, k => k.uid !== c.uid && !def(k).fleeting).map(k => ({ uid: k.uid, hand: true, fx: [['putAway', k.uid]].concat(fx) })), 'Give it'); },
  // tokens
  meat(S, a, c, left) { const l = wfFood(S).filter(k => k.uid !== c.uid), n = left || 1 + (S.fight.foe.gifts || 0); if (l.length < n) return say(S, 'nothing', {}); ask(S, c, n > 1 ? `Choose a card to give. ${n} are needed` : 'Choose a card to give', l.map(k => ({ uid: k.uid, hand: true, fx: [['putAway', k.uid]].concat(n > 1 ? [['meat', n - 1]] : [['fed']]) })), 'Give it'); },
  fed(S) { const F = S.fight, f = F.foe; f.gifts = (f.gifts || 0) + 1; f.fedAt = F.round; for (const k of f.shown) if (!k.gone && !k.acted && hits(k)) { k.gone = true; if (def(k).wind) unprepare(f, def(k).wind); } wfTurn(S, false); f.claim = wfN(S, 'again'); say(S, 'law', { k: 'fed' }); if (f.gifts >= 3 && !F.done) { F.spared = { own: true }; finish(S, 'broke'); } },
  past(S) { S.fight.turn.wfPast = true; say(S, 'law', { k: 'past' }); },
  honey(S) { const F = S.fight; F.honey = F.round; F.me.guard = 0; F.me.guardFrom = []; F.turn.wfOpen = true; say(S, 'law', { k: 'honey' }); },
  doomKin(S, a, c, i) { S.fight.foe.doomed = i; say(S, 'law', { k: 'doomed' }); },
  // cards of the enemy
  skinOff(S) { if (wsWolf(S)) wsChange(S); }, likeYou(S, a, c) { if (!!S.fight.foe.wolf !== wsWolf(S)) OPS.change(S, 'foe', c); }, clot(S, a, c) { S.fight.foe.bleed = 0; },
  snare(S, a, c, n) { S.fight.wfSnare = (S.fight.wfSnare || 0) + n; }, clothesBack(S, a, c, n) { const f = S.fight.foe, W = wfD(S); if (W && f.clothes > 0) { f.clothes = Math.min(W.pieces, f.clothes + n); say(S, 'law', { k: 'clothes' }); } }, beam(S) { S.fight.wfBeam = S.fight.round + 1; }, fitOn(S, a, c, n) { const f = S.fight.foe; if (f.wolf) f.fit = (f.fit || 0) + n; } });
DULL.snare = 1;
{ const guard2 = OPS.guard; OPS.guard = function (S, a, c, n) { if (a === 'me' && S.fight.turn && S.fight.turn.wfOpen) return say(S, 'nothing', {}); return guard2(S, a, c, n); }; OPS.fieldGuard = (g => function (S, a, c, n) { if (a === 'me' && S.fight.turn && S.fight.turn.wfOpen) return say(S, 'nothing', {}); return g(S, a, c, n); })(OPS.fieldGuard); }   // Honey on Your Face: no Guard this round
// ---- playing a card ----
{ const play2 = play; play = function (S, uid) { const F = S.fight, T = F && F.turn; if (!F || F.done || F.ask || !T) return play2(S, uid); const W = wfD(S), f = F.foe, c = F.hand.find(k => k.uid === uid); if (!c || (!W && !T.wfSnare) || refusal(S, c)) return play2(S, uid);
    const K = def(c), b = f.body, blow = K.type === 'attack'; T.wfAt = W && W.kind === 'twin' && blow ? (T.wfBlows || 0) % 2 : null; if (!play2(S, uid)) return false; if (blow) T.wfBlows = (T.wfBlows || 0) + 1; if (F.done || F.turn !== T) return true;
    if (W && W.kind === 'inside' && blow && f.wolf && f.body < b) { f.claim = (f.claim || 0) + wfN(S, 'owes'); say(S, 'law', { k: 'owes' }); }
    if (W && W.kind === 'soldier' && !blow && f.wolf && f.clothes > 0) { f.clothes--; T.wfTook = (T.wfTook || 0) + 1; say(S, 'law', { k: 'clothes' }); if (!f.clothes) say(S, 'law', { k: 'bare' }); }
    if (T.wfSnare && blow && T.wfBlows >= 2) { const n = T.wfSnare; T.wfSnare = 0; say(S, 'law', { k: 'snare' }); lose(S, 'me', n, 'price'); check(S); } return true; }; }
// ---- the round ends ----
{ const settle2 = settle; settle = function (S) { settle2(S); const F = S.fight, f = F.foe, T = F.turn, W = wfD(S); if (F.done) return; if (T.wfOpen) { lose(S, 'foe', wfIs(S, 'jarna') ? wfN(S, 'tongue') : 20, 'price'); check(S); if (F.done) return; } if (!W) return;
    if (W.kind === 'twin') { const i = f.pair[0] <= f.pair[1] ? 0 : 1, x = Math.min(wfN(S, 'heal'), f.pair[1 - i] - f.pair[i]); if (x > 0) { f.pair[i] += x; f.body += x; say(S, 'heal', { who: 'foe', n: x }); } }
    else if (W.kind === 'paw') { if (!f.looked && f.body <= f.max / 2 && !brokenNow(f)) { f.looked = true; say(S, 'law', { k: 'looked' }); } }
    else if (W.kind === 'raven') { if (f.wolf && T.lost >= wfN(S, 'need')) f.down = F.round + 1; }
    else if (W.kind === 'soldier') { if (f.wolf && f.clothes > 0) { const x = Math.min(Math.floor(f.lostNow / 2), f.max - f.body); if (x > 0) { f.body += x; say(S, 'heal', { who: 'foe', n: x }); } } else if (f.wolf && f.claim > 0) { lose(S, 'foe', f.claim, 'claim'); check(S); } }
    else if (W.kind === 'evening') { if (f.wolf) f.fit = (f.fit || 0) + (T.lost > 0 ? 1 : 2); }
    else if (W.kind === 'jarna' && f.wolf && f.kin.length && f.doomed != null) { if (f.lostNow < wfN(S, 'need')) { f.kin = f.kin.filter(i => i !== f.doomed); say(S, 'law', { k: 'taken' }); if (wfN(S, 'each')) say(S, 'stronger', { n: wfN(S, 'each') }); } f.doomed = null; } }; }
// ---- a new round ----
{ const next2 = nextRound; nextRound = function (S) { const F = S.fight, f = F.foe, T = F.turn, P = wfShape(S), W = wfD(S); if (T && P && f.wolf && P.claim != null) f.claim = Math.max(-1, (f.claim || 0) + wNum(S, P.claim) - 1);   // the general rule adds 1
    if (T && W && W.kind === 'skin' && wsWolf(S) && !T.wsRest) { wsRise(S, wfN(S, 'tight') - RULES.wolfClaim); if (F.done) return; }
    const owe = F.wfOwe || 0, less = F.wfLess || 0, snare = F.wfSnare || 0; F.wfOwe = F.wfLess = F.wfSnare = 0; next2(S); if (F.done) return; if (less) F.turn.edge -= less; if (snare) F.turn.wfSnare = snare; if (owe) { lose(S, 'me', owe, 'price'); check(S); if (F.done) return; } if (W) wfDawn(S, W); }; }
{ const end4 = endRound; endRound = function (S) { const F = S.fight; if (F && !F.done && F.ask && F.ask.first) { const A = F.ask; F.ask = null; run(S, 'me', A.card, A.opts[0].fx); } return end4(S); }; }   // whoever ends the round without naming a brother has named the first in the row
const wfPlate = S => { const W = wsOf(S); W.plate = true; S.fight.turn.wsCheap = (S.fight.turn.wsCheap || 0) + (W.wolf ? 0 : 1); };   // the Skin: everybody can put it on for nothing, and take it off for 1 Effort
function wfDawn(S, W) { const F = S.fight, f = F.foe, T = F.turn, give = id => take(S, { uid: F.uid++, id });
  if (W.kind === 'skin') wfPlate(S); else if (W.kind === 'nine') { if (f.wolf && f.fedAt !== F.round - 1) give('wf_meat'); } else if (W.kind === 'bodvik') { if (f.wolf) give('wf_past'); }
  else if (W.kind === 'jarna') { if (F.wfBeam !== F.round) for (const i of f.kin) { if (i === 0) { F.me.guard += 3; guardCame(S, 'me', 'The eldest brother', 3); } else if (i === 1) draw(S, 1); else if (i === 2) T.once += 3; else if (i === 3) OPS.heal(S, 'me', { uid: 0, id: 'wf_heavierbeam' }, 1); else T.effort += 1; }
    if (f.wolf) { if (f.kin.length) ask(S, { uid: 0, id: 's_wf_midnight' }, 'Which brother does she go to', f.kin.map(i => ({ uid: i + 1, label: `${WF_KIN[i][0].replace(/^The (.)/, (_, c) => c.toUpperCase())}: ${WF_KIN[i][2]}`, fx: [['doomKin', i]] })), 'Choose him'), F.ask && (F.ask.first = true); else if (!F.honey) give('wf_honey'); } } }
// ---- gear, traits and rules of a stretch (data/wolfskin-b.js) ---- terms of a fight, each a number:
//   wfHide n: the first time the Claim would take Health from you, the piece takes it, and gives no more of its n Guard in this fight    wfCap n: the Claim never rises above n      wfSpear n: your attacks on a beast, or on an enemy in its other form, deal n more
//   wfTorch n: a beast begins with n Fear      wfCoat n: in odd rounds your attacks deal n more, in even rounds your cards that give Guard give n more      wfEvening n: rounds 1 to 3 your attacks deal 1 less, from round 4 on n more
//   wfSave n: once, where your Health would be 0, it is n, nothing more takes Health from you in that round, and you are a wolf until the fight ends (fight.wfSaved: the round)      wfThird: you are a wolf in every third round      wfRage n: at half Health or less your attacks deal n more
//   wfTides n: in odd rounds all attacks deal n more, in even rounds all Guard is n more      wfLate: what the attacks of a round would take from either side, it takes at the end of the next one
const wfBeastly = S => ((wD(S).voice || {}).nature === 'beast') || !!S.fight.foe.wolf;
// what these add to each attack of yours, with the name each of them has on the screen
function wfYours(S) { const F = S.fight, l = [], put = (name, n) => { if (n) l.push({ name, n }); }; if (!F.terms || !F.turn) return l; const odd = F.round % 2 === 1, x = k => term(S, k, 0);
  if (x('wfSpear') && wfBeastly(S)) put('Against a beast', x('wfSpear')); if (x('wfCoat') && odd) put('An odd round', x('wfCoat')); if (x('wfEvening')) put(F.round >= 4 ? 'Round 4 or later' : 'Before round 4', F.round >= 4 ? x('wfEvening') : -1); if (x('wfRage') && S.me.body <= S.me.max / 2) put('At half Health or less', x('wfRage')); if (x('wfTides') && odd) put('An odd round', x('wfTides')); return l; }
{ const atk3 = atkBonus; atkBonus = function (S, a, c) { return atk3(S, a, c) + (a === 'me' ? wfYours(S).reduce((t, p) => t + p.n, 0) : (S.fight.turn && S.fight.turn.wfFoeMore || 0) + (term(S, 'wfTides', 0) && S.fight.round % 2 ? term(S, 'wfTides', 0) : 0)); }; }
// An enemy's own strength never takes an attack below 1 (see LEAST). What makes the enemy stronger in the fight counts first, so that nothing is given twice; what makes it weaker comes after, and may take the attack to 0.
{ const atk4 = atkBonus; lifted = (S, c) => { const F = S && S.fight, f = F && F.turn && F.foe, D = f && FOES[f.id], low = f && c ? least(def(c)) : 0; if (!low) return 0;
    const own = (D && D.grow != null ? D.grow : 1) * (f.lvl || 0) + ((F.terms && F.terms.extraHit) || 0) + (f.mod0 != null ? f.mod0 : f.hitMod || 0); if (low + own >= 1) return 0;
    const weak = f.weak > 0 && !f.natures.includes('mindless') ? f.weakBy : 0; return Math.max(0, 1 - low - own - Math.max(0, atk4(S, 'foe', c) + weak - own)); };
  atkBonus = function (S, a, c) { return atk4(S, a, c) + (a === 'foe' ? lifted(S, c) : 0); }; }
{ const worth3 = worth; worth = function (S, who, c, K, k, n, g, whole) { const w = worth3(S, who, c, K, k, n, g, whole), F = S && S.fight; if (whole || !F || !F.turn || !F.terms && !F.turn.wfFoeMore) return w; const add = (name, x) => { if (x) { w.parts.push({ from: 'wf', name, n: x }); w.value = Math.max(0, w.value + x); } }, tide = term(S, 'wfTides', 0), odd = F.round % 2;
    if (who === 'me' && (k === 'a' || (k === 'c' && K && K.type === 'companion' && !g && (K.fx || []).some(e => e[0] === 'hit')))) for (const p of wfYours(S)) add(p.name, p.n); if (who === 'foe' && k === 'a') { add('You put it off until now', F.turn.wfFoeMore || 0); if (tide && odd) add('An odd round', tide); }
    if (k === 'g' && !odd && tide) add('An even round', tide); if (who === 'me' && k === 'g' && !odd && term(S, 'wfCoat', 0) && K && (K.type === 'guard' || (K.fx || []).some(e => e[0] === 'guard'))) add('An even round', term(S, 'wfCoat', 0)); return w; }; }
{ const guard3 = OPS.guard; OPS.guard = function (S, a, c, n) { const F = S.fight, even = F.turn && F.round % 2 === 0, x = !even ? 0 : term(S, 'wfTides', 0) + (a === 'me' ? term(S, 'wfCoat', 0) : 0); return guard3(S, a, c, x ? num(S, n, a, c) + x : n); }; }
{ const rise2 = wsRise; wsRise = function (S, n) { const cap = term(S, 'wfCap', 0); return rise2(S, cap && n > 0 ? Math.max(0, Math.min(n, cap - wsOf(S).claim)) : n); }; }
{ const price2 = wsPrice; wsPrice = function (S, end) { const P = price2(S, end); return P.takes && term(S, 'wfHide', 0) && !S.fight.wfTorn ? { takes: 0, foe: 0 } : P; }; const take3 = wsTake; wsTake = function (S, end) { const F = S.fight, W = wsOf(S), torn = W.claim > 0 && term(S, 'wfHide', 0) && !F.wfTorn && price2(S, end).takes > 0; take3(S, end); if (torn) { F.wfTorn = true; say(S, 'law', { k: 'torn' }); } }; }
{ const change3 = wsChange; wsChange = function (S, how) { const F = S.fight; if (F.wfSaved && wsWolf(S)) { say(S, 'nothing', { what: 'change' }); return false; } return change3(S, how); }; }
{ const why2 = changeWhy; changeWhy = function (S) { const F = S && S.fight, w = why2(S); if (F && F.turn && !F.done && F.wfSaved && wsWolf(S)) return 'What you wear does not come off in this fight.'; return w && /hold no Wolfskin/.test(w) && F && F.ws && F.ws.changes ? 'You cannot choose when you change.' : w; }; }
{ const check2 = check; check = function (S) { const F = S.fight, n = F.done || !F.turn || F.wfSaved ? 0 : term(S, 'wfSave', 0); if (n && S.me.body <= 0) { S.me.body = Math.min(S.me.max, n); if (!wsWolf(S)) { F.turn.wsStay = false; wsChange(S); } F.wfSaved = F.round; say(S, 'heal', { who: 'me', n: S.me.body }); say(S, 'law', { k: 'saved' }); } return check2(S); }; }
{ const begin2 = begin; begin = function (S, id, lvl, terms) { const beast = ((FOES[id] || {}).voice || {}).nature === 'beast'; if (terms && terms.wfTorch && beast) terms = Object.assign({}, terms, { fear: (terms.fear || 0) + terms.wfTorch }); return begin2.call(null, S, id, lvl, terms); }; }
Object.assign(OPS, { foeMoreNext(S, a, c, n) { const F = S.fight; F.wfFoeMore = (F.wfFoeMore || 0) + n; say(S, 'power', { k: 'owe' }); } });
{ const next3 = nextRound; nextRound = function (S) { const F = S.fight, T0 = F.turn, more = F.wfFoeMore || 0; F.wfFoeMore = 0; next3(S); if (F.done || !F.turn || F.turn === T0) return; if (more) F.turn.wfFoeMore = more;
    if (F.wfTorn && term(S, 'wfHide', 0)) F.me.guard = Math.max(0, F.me.guard - term(S, 'wfHide', 0)); if (term(S, 'wfThird', 0)) { const third = F.round % 3 === 0; if (wsWolf(S) !== third && (third || F.wfThird)) { wsOf(S); wsChange(S); F.wfThird = third; if (!F.done) check(S); } } }; }
// wfLate: a blow is written down, and taken a round later. What is owed stands beside the numbers of the round (wfOwed)
{ const lose3 = lose; lose = function (S, a, n, why) { const F = S.fight; if (F && a === 'me' && F.wfSaved === F.round) return 0; if (!F || !F.turn || F.done || !(n > 0) || why !== 'blow' || !term(S, 'wfLate', 0)) return lose3(S, a, n, why); const D = F.wfDue = F.wfDue || { me: 0, foe: 0, me2: 0, foe2: 0 }; D[a] += n; say(S, 'law', { k: 'late' }); return n; };
  const settle3 = settle; settle = function (S) { settle3(S); const F = S.fight, D = F.wfDue; if (F.done || !D) return; for (const a of ['foe', 'me']) { const n = D[a + '2']; D[a + '2'] = D[a]; D[a] = 0; if (n && !F.done) { lose3(S, a, n, 'late'); check(S); } } }; }
const wfOwed = S => { const F = S && S.fight, D = F && F.wfDue; return !F || !F.terms || !F.terms.wfLate ? null : { me: D ? D.me2 : 0, foe: D ? D.foe2 : 0, me1: D ? D.me : 0, foe1: D ? D.foe : 0 }; };
// ---- what the screen says ---- the form of the enemy, for the plate at its name: { wolf, name, claim (null where none is shown), hit, now, then (two sentences), next (what the coming round brings, or null) }. null for an enemy that has one form only
const wfChanger = f => (f.list || []).some(id => CARDS[id] && wsChanges(CARDS[id]));
function foeForm(S) { const F = S && S.fight; if (!F || !F.foe || !F.turn) return null; const f = F.foe, P = wfShape(S) || {}, W = wfD(S) || {}; if (!P.beast && !f.wolf && !wfChanger(f)) return null; const beast = P.beast || 'Wolf', man = P.man || 'Human', b = beast.toLowerCase(), hit = wfHit(S), up = P.claim != null ? wNum(S, P.claim) : 1, own = !P.free;
  const does = hit ? `each of its attacks deals [${hit}] more damage` : W.kind === 'raven' ? 'your attacks deal half damage' : W.kind === 'bodvik' ? `each hit of yours takes [${f.armour || wNum(S, W.hide)}] less from it` : 'it fights in another way', shown = f.shown.some(k => !k.gone && !k.acted && wsChanges(def(k)));
  const next = shown ? (f.wolf ? man : beast) : W.kind === 'jarna' ? (F.round % W.every === W.every - 1 ? beast : f.wolf ? man : null) : W.kind === 'raven' && !f.wolf ? beast : W.kind === 'nine' && !f.wolf ? beast : W.kind === 'evening' && !f.wolf && f.calm <= 0 ? beast : null;
  return { wolf: !!f.wolf, name: f.wolf ? beast : man, claim: own && (f.wolf || f.claim) ? f.claim || 0 : null, hit, next, now: f.wolf ? `The enemy is a ${b}: ${does}.` : `The enemy is a human. As a ${b}, ${does}.`, then: !own ? 'The Claim takes no Health from this enemy.' : f.wolf ? `Its Claim rises by [${up}] at the end of each round. When it becomes a human again, it loses that much Health.` : `Its Claim rises each round it is a ${b}, and takes that much Health when it becomes a human again.` }; }
{ const law2 = law; law = function (S) { const W = wfD(S), D = W ? wD(S).law : null; if (!W || !D || !S.fight.turn) return law2(S); const F = S.fight, f = F.foe, T = F.turn, N = {}; for (const k in W) if (k !== 'kind') N[k] = wNum(S, W[k]);
    const out = { name: D.name, text: D.text.replace(/\{(\w+)\}/g, (_, k) => `[${N[k]}]`), now: null, short: null, hot: false, icon: D.icon || 'change' }, set = (short, now, hot, icon) => Object.assign(out, { short, now, hot: !!hot, icon: icon || out.icon }), many = (n, w) => `[${n}] ${w}${n === 1 ? '' : 's'}`;
    switch (W.kind) {
      case 'inside': set(f.wolf ? `+${N.owes} for each attack` : 'human', f.wolf ? `Each attack card of yours that takes Health from the enemy this round raises its Claim by [${N.owes}].` : 'The enemy is a human. Your attacks raise no Claim this round.', false, 'claim'); break;
      case 'twin': { const at = (T.wfBlows || 0) % 2, dead = f.pair.findIndex(n => n <= 0); set(`left ${Math.max(0, f.pair[0])}, right ${Math.max(0, f.pair[1])}`, `The left snake has [${Math.max(0, f.pair[0])}] Health, and the right snake has [${Math.max(0, f.pair[1])}]. ` + (dead >= 0 ? `The ${dead ? 'right' : 'left'} snake lies dead. Every attack hits the other one now.` : `Your next attack card hits the ${at ? 'right' : 'left'} snake.`), dead >= 0, 'heal'); break; }
      case 'paw': { const h = wfHunts(S); set(h ? `attacks +${N.more}` : `attacks −${N.less}`, (h ? `He is after you. Each of his attacks deals [${N.more}] more damage this round.` : `He is not after you. Each of his attacks deals [${N.less}] less damage this round.`) + ` You have played ${many((T.kinds || {}).attack || 0, 'attack card')} and ${many(wfOthers(S), 'other card')} this round.`, h, 'fight'); break; }
      case 'raven': set(f.wolf ? (T.lost >= N.need ? 'comes down' : 'in the air') : 'on the ground', f.wolf ? `The enemy is in the air. You have lost [${T.lost}] Health this round. At [${N.need}] or more, it comes down next round.` : 'The enemy is on the ground this round. Your attacks deal their full damage.', !f.wolf, 'body'); break;
      case 'soldier': set(!f.wolf ? 'dressed' : f.clothes ? `${f.clothes} of ${W.pieces} left` : 'all gone', !f.wolf ? 'The enemy still wears the clothes.' : f.clothes ? `Clothes beside the road: [${f.clothes}].` + (T.wfTook ? ` You took [${T.wfTook}] this round. Each attack of the enemy deals [${T.wfTook * N.each}] more damage for it.` : '') : `No clothes are left. At the end of this round, the enemy loses [${f.claim || 0}] Health to its Claim.`, f.wolf && !f.clothes, 'pack'); break;
      case 'skin': set(wsWolf(S) ? 'you wear it' : 'nobody wears it', wsWolf(S) ? `You wear the skin. Your attacks deal their full damage. The Claim rises by [${N.tight}] at the end of this round.` : 'Nobody wears the skin. Your attacks deal half damage to it.', wsWolf(S)); break;
      case 'nine': { const n = f.gifts || 0; set(`given ${n} of 3`, `You have fed the enemy [${n}] ${n === 1 ? 'time' : 'times'}. ` + (n < 3 ? `The next time costs ${many(n + 1, 'card')}.` : '') + (f.wolf && f.fedAt === F.round - 1 ? ' It takes nothing from you this round.' : ''), false, 'card'); break; }
      case 'evening': set(f.wolf ? `fit ${f.fit} of ${W.most}` : f.tired ? 'worn out' : f.calm <= 0 ? 'next round' : 'in 2 rounds', f.wolf ? `The fit stands at [${f.fit}]. Each attack of the enemy deals [${f.fit * N.each}] more damage for it.` : f.tired ? `The fit is over. Each attack of the enemy deals [${N.tired}] less damage, and each attack of yours deals [${N.open}] more.` : 'The fit has not come yet.', f.wolf && f.fit > 1, 'hourglass'); break;
      case 'bodvik': set(f.wolf ? `sleep ${f.sleep}` : 'awake', f.wolf ? (T.wfPast ? 'You have gone past the bear. Your attacks this round take away the sleep of the man and not the Health of the enemy.' : `The man at the embers has [${f.sleep}] sleep left.`) : 'The man is awake, and there is no bear.', !f.wolf, 'hourglass'); break;
      case 'jarna': { const to = W.every - F.round % W.every, names = f.kin.map(i => `${WF_KIN[i][0]} ${WF_KIN[i][1]}`).join('. '); set(f.wolf ? (f.kin.length ? `lost ${Math.min(f.lostNow, N.need)} of ${N.need}` : 'for you') : to === 1 ? 'next round' : `in ${to} rounds`, (f.wolf ? (f.kin.length ? `It is midnight. She takes a brother at the end of this round unless she loses [${N.need}] Health in it. She has lost [${f.lostNow}].` : 'It is midnight, and there is nobody left but you.') : `Rounds until midnight: [${to}].`) + (f.kin.length ? ` Alive in the stocks: ${names}.` : ''), f.wolf, 'hourglass'); break; }
    } return out; }; }
// The printed number of a blow is what the card deals. A blow that the strength of the land had brought below nothing is not lifted from nothing by what the wolf adds, and a blow
// that comes after the card with which he changes, in the same round, counts the form that he has by then.
{ const worth4 = worth; worth = function (S, who, c, K, k, n, g, whole) { const w = worth4(S, who, c, K, k, n, g, whole), F = S && S.fight; if (who !== 'foe' || k !== 'a') return w; const all = () => Math.max(0, w.base + w.parts.reduce((t, x) => t + x.n, 0));
  if (!whole && F && F.turn && c && c.uid != null) { const l = F.foe.shown || [], i = l.findIndex(x => x.uid === c.uid), turns = i > 0 && l[i] && !l[i].acted ? l.slice(0, i).filter(x => !x.gone && !x.acted && wsChanges(def(x))).length : 0; if (turns % 2) { const now = F.foe.wolf; if (now) w.parts = w.parts.filter(x => x.from !== 'wolf'); else w.parts.push({ from: 'wolf', n: RULES.wolfHit });
    w.parts = w.parts.filter(x => x.from !== 'least'); F.foe.wolf = !now; try { const up = lifted(S, c); if (up) w.parts.push({ from: 'least', n: up }); } finally { F.foe.wolf = now; }   // what is given back depends on the form, too
    w.value = all(); if (F.turn.capHit != null) w.value = Math.min(w.value, F.turn.capHit); return w; } }
  w.value = Math.min(w.value, all()); return w; }; }
// ==== WOLFSKIN B end ====

// ==== EXPANSION 5c begin: The Bones (design/cards/the-bones.js, EFFECTS.md "The Bones") ====
// Whoever holds a card of the Bones throws RULES.bones knucklebones at the start of each round, after the draw. A bone has four sides, 1, 3, 4, and 6, and the side under n is 7 - n.
//   S.fight.kb = { seed: the chance of the bones, kept apart from every other chance of the fight, b: [bone, ..], ids, more: bones thrown more each round, sum: the numbers of all bones spent in this fight,
//     count: the count of To Ninety-Nine, or null, venus: rounds in which a Venus lay there, venusAt: the last of them, won, lost: stakes won and lost in this fight, still: the round in which no bone is thrown again,
//     ones: the round in which every bone you throw shows 1, last: the last stake { round, id, kind, me: [n, ..], foe: [n, ..], won }, foe: the enemy's bones { at: round, l: [n, ..] } }
//   bone: { id, n: the side that lies up, spent, keep: it is not thrown again next round, held: the round for which it was kept, split: it shows both sides and counts as 7, temp: thrown in addition, for this round }
//   S.fight.turn.kb* are of this round alone: kbUsed ('turn' or 'guard', the use without a card), kbOff (bones spent), kbN (the number of the bone a card is spending now), kbGot (how many it spent at once), kbMute (your attacks deal nothing)
// A bone that is spent does not lie there any more: it counts for no pair, no Venus, and no sum. All of it is saved with the fight, and a fight that is loaded throws what it would have thrown.
Object.assign(RULES, { bones: 4, bonesMost: 8, boneSides: [1, 3, 4, 6], boneOdds: [1, 1, 1, 1], boneGuard: 1, ninety: 99, readFall: 14 });   // boneOdds: how often each side falls. boneGuard: the Effort of the use without a card. bonesMost: as many can lie there at once
let kbUnsure = false;   // set by a throw inside a look ahead for the screen (F.peek): what the page shows is then only what is certain, or what can be won and lost
const kbIs = k => { const K = def(k); return K.school === 'bones' || (K.schools || []).includes('bones') || !!K.bones; };
const kbShows = b => b.split ? [b.n, 7 - b.n] : [b.n], kbNum = b => b.split ? 7 : b.n, kbAll = S => ((S.fight || {}).kb || {}).b || [], kbLie = S => kbAll(S).filter(b => !b.spent);
const kbSide = (S, n) => kbLie(S).filter(b => kbShows(b).includes(n)), kbSum = S => kbLie(S).reduce((t, b) => t + kbNum(b), 0), kbKinds = S => new Set(kbLie(S).flatMap(kbShows)).size, kbAlike = S => Math.max(0, ...RULES.boneSides.map(n => kbSide(S, n).length));
const KBSIDES = { low: [1, 3], middle: [3, 4], high: [4, 6] };
const kbFind = (S, which) => KBSIDES[which] ? kbFind(S, KBSIDES[which]) : which == null ? kbLie(S) : Array.isArray(which) ? kbLie(S).filter(b => kbShows(b).some(n => which.includes(n))) : kbSide(S, which);
// the chance of the bones. A bot that looks ahead on a copy (F.blind) must not see how they will fall: there they fall in another way
function kbRand(S) { const K = S.fight.kb; if (S.fight.blind && !K.salt) { K.salt = 1; K.seed ^= 0x1f123bb5; } return rand(K); }
function kbThrown(S) { const K = S.fight.kb, O = RULES.boneOdds, x = kbRand(S) * O.reduce((a, b) => a + b, 0); let t = 0; for (let i = 0; i < 4; i++) if (x < (t += O[i])) return RULES.boneSides[i]; return 6; }
const kbMine = S => S.fight.kb.ones === S.fight.round ? (kbRand(S), 1) : kbThrown(S);
function kbOf(S) { const F = S.fight; if (!F.kb) { F.kb = { seed: Math.imul(F.foe.seed ^ 0x6b6e6b6c, 0x2545f491) | 0, b: [], ids: 0, more: 0, sum: 0, count: null, venus: 0, venusAt: 0, won: 0, lost: 0 }; if (F.turn) kbRound(S); } return F.kb; }
// the throw that begins a round
function kbRound(S) { const F = S.fight, K = F.kb, house = xIn(S).some(c => def(c).lasts.house), all = K.still === F.round, stays = b => !b.spent && (b.keep || ((house || all) && !b.temp)), l = K.b.filter(b => !b.temp), now = [];
  for (const b of K.b.filter(b => b.temp && stays(b))) { const i = l.findIndex(x => !stays(x) && !x.split); if (i >= 0) { delete b.temp; l[i] = b; } }   // a bone thrown in addition that was kept takes the place of one that would be thrown again
  while (l.length < RULES.bones + K.more) l.push({ id: ++K.ids, spent: true }); K.b = l;
  for (const b of l) { if (stays(b)) b.held = F.round; else { b.n = kbMine(S); delete b.held; now.push(b.id); } delete b.spent; delete b.keep; }
  say(S, 'bones', { how: 'round', l: kbFell(S, now) }); kbLook(S, true); }
// What the view is told (S.fight.ev): 'bones' { how: 'round' | 'again' | 'cup' | 'more' | 'foe', l: [{ id, n }] } bones thrown, with the side each came to rest on ('foe': the enemy's, without ids) ·
// 'boneturn' { l: [{ id, from, to, turned }] } bones laid on another side (turned: on the one opposite) · 'boneoff' { id, n } spent · 'bonekeep' { id } · 'bonesplit' { id } · 'venus' and 'dogs' {} when they come to lie there · 'stake' { kind, me, foe, was, won }
const kbFell = (S, ids) => ids.map(id => ({ id, n: kbAll(S).find(b => b.id === id).n }));
// after every change of what lies there: a Venus is counted once a round
function kbLook(S, fresh) { const F = S.fight, K = F.kb; if (F.done) return; const dogs = kbSide(S, 1).length >= 2; if (dogs && (fresh || !F.turn.kbDogs)) say(S, 'dogs', {}); F.turn.kbDogs = dogs; if (K.venusAt === F.round || kbKinds(S) < 4) return; K.venusAt = F.round; K.venus++; say(S, 'venus', {}); const R = F.rite; if (R && def(R).venus) OPS.ripen(S, 'me', R, def(R).venus); }
// a question whose answer is a bone, or several. ask.bones: 'one' (a bone is clicked and that is the answer), 'any' (bones are marked, and the button answers; ask.none: no bone is an answer too), 'side' (a side for the bone ask.at), 'throw' (one of two throws).
// Each option names its bones by their ids. Bones that are all alike are not asked about
function kbAsk(S, c, words, l, fx, button) { if (!l.length) return say(S, 'nothing', {}); const like = b => b.n === l[0].n && !b.split === !l[0].split && !b.keep === !l[0].keep && !b.temp === !l[0].temp; if (l.every(like)) l = [l[0]];
  ask(S, c, words, l.map(b => ({ uid: b.id, bones: [b.id], label: b.split ? `${b.n} and ${7 - b.n}` : String(b.n), fx: fx(b) })), button); if (S.fight.ask) S.fight.ask.bones = 'one'; }
function kbAskAny(S, c, words, l, fx, button, none, most) { if (!l.length) return say(S, 'nothing', {}); const o = []; l = l.slice(0, 8);
  for (let m = (1 << l.length) - 1; m >= (none ? 0 : 1); m--) { const ids = l.filter((b, i) => m >> i & 1).map(b => b.id); if (most && ids.length > most) continue; o.push({ uid: m + 1, bones: ids, label: ids.map(i => kbNum(l.find(b => b.id === i))).join(', ') || 'None', fx: fx(ids) }); }
  ask(S, c, words, o, button); if (S.fight.ask) Object.assign(S.fight.ask, { bones: 'any', none: !!none }); }
const kbGet = (S, id) => kbAll(S).find(b => b.id === id && !b.spent);
Object.assign(ASK, { bone: S => kbLie(S).length > 0, hasOne: S => kbSide(S, 1).length > 0, hasThree: S => kbSide(S, 3).length > 0, hasFour: S => kbSide(S, 4).length > 0, hasSix: S => kbSide(S, 6).length > 0, lowBone: S => kbFind(S, 'low').length > 0, midBone: S => kbFind(S, 'middle').length > 0, never: () => false, boneRoom: S => kbAll(S).length < RULES.bonesMost, pair: S => kbAlike(S) >= 2, threeAlike: S => kbAlike(S) >= 3, venus: S => kbKinds(S) >= 4, dogs: S => kbSide(S, 1).length >= 2,
  bonesGone: S => kbAll(S).length > 0 && !kbLie(S).length, kbWhole: S => kbLie(S).some(b => !b.split), stakeLost: S => ((S.fight.kb || {}).lost || 0) > 0,
  bonesAhead: S => kbSum(S) > kbFoeSum(S), bonesBehind: S => kbSum(S) < kbFoeSum(S) });   // the last two: your bones against those an enemy has thrown
Object.assign(COUNT, { bones: S => kbLie(S).length, boneSum: kbSum, boneLow: S => Math.min(7, ...kbLie(S).map(kbNum)) % 7 || (kbLie(S).length ? 7 : 0), boneHigh: S => Math.max(0, ...kbLie(S).map(kbNum)), boneKinds: kbKinds, ones: S => kbSide(S, 1).length, sixes: S => kbSide(S, 6).length,
  lows: S => kbLie(S).filter(b => b.split || b.n <= 3).length, threesNow: S => { const T = S.fight.turn; return T.kbGot != null ? T.kbGot : kbSide(S, 3).length; }, bonesOff: S => S.fight.turn.kbOff || 0, bonesSpent: S => ((S.fight.kb || {}).sum || 0), venuses: S => ((S.fight.kb || {}).venus || 0), riteStood: (S, a, c) => c && c.n != null ? c.n : (S.fight.rite || { n: 0 }).n, stakesLost: S => ((S.fight.kb || {}).lost || 0),
  bone: S => { const T = S.fight.turn; return T.kbN != null ? T.kbN : COUNT.boneHigh(S); }, theirBones: S => kbFoeSum(S) });   // bone: the number of the bone the card is spending, and before that the highest that lies there
// ---- an enemy who throws: a card of the enemy with `throws: n` throws n bones as it is laid down, and they lie there for the round. loads: { to: n, foul: m }: all of them show n, or m while you hold a Foul card ----
const kbLoads = S => { const k = S.fight.foe.shown.find(k => !k.gone && def(k).loads); return k ? def(k).loads : null; };
const kbFoeBones = S => { const F = S.fight, E = F && F.kb && F.kb.foe; if (!E || E.at !== F.round) return []; const L = kbLoads(S); return L ? E.l.map(() => L.foul != null && F.hand.some(k => has(def(k), 'foul')) ? L.foul : L.to) : E.l; };
const kbFoeSum = S => kbFoeBones(S).reduce((t, n) => t + n, 0);
Object.assign(OPS, {
  // ---- spending ---- kbSpend which fx: one bone (that shows `which`), then fx, in which the count `bone` is its number. kbEvery which fx [null once]: every bone that shows it, fx for each of them or once for all. kbAny _ fx: as many as you like, fx for each
  kbOff(S, a, c, id) { const F = S.fight, K = kbOf(S), T = F.turn, b = kbGet(S, id); if (!b) return; const n = kbNum(b); b.spent = true; delete b.keep; T.kbN = n; T.kbOff = (T.kbOff || 0) + 1; K.sum += n; if (K.count != null) K.count += n; say(S, 'boneoff', { id, n });
    if (K.count >= RULES.ninety && K.count != null) return OPS.kbWin(S); for (const k of xIn(S).slice()) if (def(k).lasts.spent && !F.done) run(S, 'me', k, def(k).lasts.spent); },
  kbEnd(S) { S.fight.turn.kbN = null; S.fight.turn.kbGot = null; },
  kbSpend(S, a, c, which, fx) { kbOf(S); kbAsk(S, c, which ? `Choose a bone that shows ${[].concat(KBSIDES[which] || which).join(' or ')}` : 'Choose a bone to spend', kbFind(S, which), b => [['kbOff', b.id]].concat(fx || [], [['kbEnd']]), 'Spend'); },
  kbEvery(S, a, c, which, fx, off, once) { kbOf(S); const T = S.fight.turn, l = kbFind(S, which); if (once) { for (const b of l) OPS.kbOff(S, a, c, b.id); T.kbGot = l.length; if (!S.fight.done) run(S, a, c, fx); } else for (const b of l) { if (S.fight.done) return; OPS.kbOff(S, a, c, b.id); if (!S.fight.done) run(S, a, c, fx); } OPS.kbEnd(S); },
  kbAny(S, a, c, most, fx) { kbOf(S); kbAskAny(S, c, most && kbLie(S).length > most ? `Choose up to ${most} bones to spend` : 'Choose the bones to spend', kbLie(S), ids => [['kbEach', ids, fx]], 'Spend', false, most); },
  kbEach(S, a, c, ids, fx) { for (const id of ids) { if (S.fight.done) return; OPS.kbOff(S, a, c, id); if (!S.fight.done) run(S, a, c, fx); } OPS.kbEnd(S); },
  // ---- turning ---- how: 1 (a bone you choose), 'any' (as many as you like), 'all', 'low' (those that show 4 or 6), 'high' (those that show 1 or 3)
  kbTurn(S, a, c, how, fx) { kbOf(S); const l = kbLie(S).filter(b => !b.split), more = fx || [];
    if (how === 1) return l.length ? kbAsk(S, c, 'Choose a bone to turn', l, b => [['kbFlip', [b.id]]].concat(more), 'Turn') : run(S, a, c, more); if (how === 'any') return l.length ? kbAskAny(S, c, 'Choose the bones to turn', l, ids => [['kbFlip', ids]].concat(more), 'Turn', true) : run(S, a, c, more);
    OPS.kbFlip(S, a, c, l.filter(b => how === 'all' || (how === 'low') === (b.n > 3)).map(b => b.id)); run(S, a, c, more); },
  kbFlip(S, a, c, ids) { const l = ids.map(id => kbGet(S, id)).filter(b => b && !b.split); if (!l.length) return; for (const b of l) b.n = 7 - b.n; say(S, 'boneturn', { l: l.map(b => ({ id: b.id, from: 7 - b.n, to: b.n, turned: true })) }); kbLook(S); },
  // ---- throwing again ---- how: 1, 'any', 'all'.
  kbAgain(S, a, c, how, fx) { kbOf(S); const l = kbLie(S), more = fx || []; if (how === 1) return l.length ? kbAsk(S, c, 'Choose a bone to throw again', l, b => [['kbCast', [b.id]]].concat(more), 'Throw') : run(S, a, c, more);
    if (how === 'any') return l.length ? kbAskAny(S, c, 'Choose the bones to throw again', l, ids => [['kbCast', ids]].concat(more), 'Throw', true) : run(S, a, c, more); OPS.kbCast(S, a, c, l.map(b => b.id)); run(S, a, c, more); },
  kbCast(S, a, c, ids) { const F = S.fight, l = ids.map(id => kbGet(S, id)).filter(Boolean); if (!l.length) return; if (F.peek) { kbUnsure = true; return; } for (const b of l) b.n = kbMine(S); say(S, 'bones', { how: 'again', l: kbFell(S, l.map(b => b.id)) }); kbLook(S); },
  // ---- keeping ----
  kbKeep(S, a, c) { kbOf(S); kbAsk(S, c, 'Choose a bone to keep', kbLie(S).filter(b => !b.keep), b => [['kbKeepIt', b.id]], 'Keep'); }, kbKeepIt(S, a, c, id) { const b = kbGet(S, id); if (b) { b.keep = true; say(S, 'bonekeep', { id }); } },
  kbStill(S) { kbOf(S).still = S.fight.round + 1; say(S, 'power', { k: 'kbStill' }); },
  // Under the Cup: all bones are thrown again, and you keep the throw you like better
  kbCup(S, a, c) { kbOf(S); const F = S.fight, l = kbLie(S); if (!l.length) return say(S, 'nothing', {}); if (F.peek) { kbUnsure = true; return; } const was = l.map(b => [b.id, b.n]), to = l.map(b => [b.id, kbMine(S)]);
    ask(S, c, 'Choose a throw', [{ uid: 1, label: 'New', throw: to.map(x => x.slice()), fx: [['kbPut', to, true]] }, { uid: 2, label: 'Old', throw: was.map(x => x.slice()), fx: [] }], 'Keep'); F.ask.bones = 'throw'; say(S, 'bones', { how: 'cup', l: to.map(([id, n]) => ({ id, n })) }); },
  kbPut(S, a, c, l) { const was = l.map(([id]) => (kbGet(S, id) || {}).n); for (const [id, n] of l) { const b = kbGet(S, id); if (b) b.n = n; } say(S, 'boneturn', { l: l.map(([id, n], i) => ({ id, from: was[i], to: n, turned: false })) }); kbLook(S); },
  // ---- more bones, and bones laid as you like ----
  kbMore(S, a, c, n, round) { const K = kbOf(S), now = []; n = Math.min(n, RULES.bonesMost - K.b.length); if (!round) K.more += n; for (let i = 0; i < n; i++) { const b = { id: ++K.ids, n: S.fight.peek ? 1 : kbMine(S) }; if (round) b.temp = true; K.b.push(b); now.push(b.id); } if (S.fight.peek) kbUnsure = true; say(S, 'bones', { how: 'more', l: kbFell(S, now) }); kbLook(S); },
  kbSplit(S, a, c) { kbOf(S); kbAsk(S, c, 'Choose the bone that splits', kbLie(S).filter(b => !b.split), b => [['kbSplitIt', b.id]], 'Split'); }, kbSplitIt(S, a, c, id) { const b = kbGet(S, id); if (b) { b.split = true; const o = b.temp && kbAll(S).find(x => !x.temp && !x.split); if (o) { delete b.temp; o.temp = true; } /* it stays for the fight, and another is the one thrown in addition */ say(S, 'bonesplit', { id }); kbLook(S); } },
  kbLay(S, a, c, how) { kbOf(S); const l = kbLie(S); if (!l.length) return say(S, 'nothing', {}); if (how === 'all') return OPS.kbFace(S, a, c, l.map(b => b.id)); kbAsk(S, c, 'Choose a bone to lay as you like', l, b => [['kbFace', [b.id]]], 'Choose'); },
  kbFace(S, a, c, ids) { const b = kbGet(S, ids[0]), rest = ids.slice(1); if (!b) return; const sides = b.split ? [[6, '1 and 6'], [4, '3 and 4']] : RULES.boneSides.map(n => [n, String(n)]);
    ask(S, c, rest.length ? `Choose what this bone shows, and then ${rest.length} more` : 'Choose what this bone shows', sides.map(([n, label]) => ({ uid: n, side: n, bones: [b.id], label, fx: [['kbSet', b.id, n]].concat(rest.length ? [['kbFace', rest]] : []) })), 'Lay it down'); Object.assign(S.fight.ask, { bones: 'side', at: b.id, left: rest.length }); },
  kbSet(S, a, c, id, n) { const b = kbGet(S, id); if (!b) return; if (b.n !== n) { const from = b.n; b.n = n; say(S, 'boneturn', { l: [{ id, from, to: n, turned: from + n === 7 }] }); } kbLook(S); }, kbOnes(S) { kbOf(S).ones = S.fight.round + 1; say(S, 'power', { k: 'kbOnes' }); },
  // ---- the stake ---- kbStake kind won lost. 'one': you throw a bone, and 4 or 6 wins. 'both': each throws a bone, and yours wins if it is not lower. 'rose': you throw one of your own bones again, and it wins if it then shows more. 'field': each throws 4, and yours win if they add up to more ('field5': you throw 5). pw.kbFriend: you throw twice, and the better throw counts
  kbStake(S, a, c, kind, x, y, id) { const F = S.fight, K = kbOf(S); if (kind === 'rose' && id == null) return kbLie(S).length ? kbAsk(S, c, 'Choose a bone to throw again', kbLie(S), b => [['kbStake', kind, x, y, b.id]], 'Throw') : run(S, a, c, y); if (F.peek) { kbUnsure = true; if (!/^field/.test(kind)) { run(S, a, c, x); if (!F.done) run(S, a, c, y); } return; }
    const n = kind === 'field' ? 4 : kind === 'field5' ? 5 : 1, sum = l => l.reduce((t, i) => t + i, 0), mine = () => Array.from({ length: n }, () => kbMine(S)); let me = mine(), off = null; if (F.pw.kbFriend) { off = mine(); if (sum(off) > sum(me)) [me, off] = [off, me]; } const foe = kind === 'one' || kind === 'rose' ? null : Array.from({ length: Math.min(n, 4) }, () => kbThrown(S));
    const own = kind === 'rose' ? kbGet(S, id) : null, was = own ? own.n : 0; if (own) { own.n = me[0]; say(S, 'bones', { how: 'again', l: kbFell(S, [id]) }); kbLook(S); }
    const won = kind === 'one' ? me[0] >= 4 : kind === 'both' ? me[0] >= foe[0] : kind === 'rose' ? me[0] > was : sum(me) > sum(foe); K[won ? 'won' : 'lost']++; K.last = { round: F.round, id: c.id, kind, was, me, off, foe, won }; say(S, 'stake', { kind, me, foe, was, won }); run(S, a, c, won ? x : y); },
  kbMute(S) { S.fight.turn.kbMute = true; say(S, 'power', { k: 'kbMute' }); }, kbHalf(S) { lose(S, 'me', Math.floor(S.me.body / 2), 'price'); check(S); },
  // ---- another way to win ----
  kbCount(S, a, c, from) { const K = kbOf(S); K.count = Math.max(K.count || 0, from || 0); say(S, 'power', { k: 'kbCount' }); },
  kbWin(S) { const F = S.fight; if (F.done) return; F.wonBy = 'bones'; F.foe.body = 0; finish(S, 'slain'); } });   // the enemy counts as slain: what it carries is yours
for (const k of ['kbSpend', 'kbEvery', 'kbAny', 'kbTurn', 'kbAgain', 'kbStake']) FORKS.add(k);   // what happens inside them belongs to the card: its numbers, and whether it is an attack
// ---- attacks that deal nothing: the lost stake of Double or Nothing ----
{ const hit5 = OPS.hit; OPS.hit = function (S, a, c, n, o) { return hit5(S, a, c, a === 'me' && S.fight.turn.kbMute ? -999 : n, o); }; }
{ const worth5 = worth; worth = function (S, who, c, K, k, n, g, whole) { const w = worth5(S, who, c, K, k, n, g, whole); if (who === 'me' && k === 'a' && S && S.fight && S.fight.turn && S.fight.turn.kbMute && w.value) { w.parts.push({ from: 'wf', name: 'You lost the stake', n: -w.value }); w.value = 0; } return w; }; }
// ---- the course of a fight ----
{ const next5 = nextRound; nextRound = function (S) { next5(S); const F = S.fight, n = F.done ? 0 : F.foe.shown.reduce((m, k) => Math.max(m, k.gone ? 0 : def(k).throws || 0), 0); if (F.done) return;
    if (F.kb) kbRound(S); else if (n || S.me.deck.some(kbIs) || F.hand.some(kbIs)) kbOf(S); if (n) { F.kb.foe = { at: F.round, l: Array.from({ length: n }, () => kbThrown(S)) }; say(S, 'bones', { how: 'foe', l: F.kb.foe.l.map(n => ({ n })) }); } }; }
{ const play5 = play; play = function (S, uid) { const F = S.fight, c = F && !F.done && !F.ask && F.hand.find(k => k.uid === uid), T = F && F.turn; if (!c) return play5(S, uid); const K = def(c), b = c.blest && K.type === 'attack' && x2Hits(K.fx) ? RULES.blessed * c.blest : 0, was = T.attacks, echo = T.echo > 0 && (K.type === 'attack' || K.type === 'guard') && (cost(S, c) || 0) <= 1;
    if (!play5(S, uid)) return false; if (!F.done && F.ask && F.ask.bones) { if (b && T.attacks === was) T.once += b; if (echo) F.ask.echo = true; }   // a card that asks for a bone: its Blessing and its second time wait for the answer
    if (!F.done && !F.kb && F.hand.some(kbIs)) kbOf(S); return true; }; }
{ const choose5 = choose; choose = function (S, uids) { const F = S.fight, A = F && F.ask; if (!A || !A.bones) return choose5(S, uids); const c = A.card, r = choose5(S, uids); if (r && A.echo && !F.done) { if (F.ask) F.ask.echo = true; else { run(S, 'me', c, def(c).fx); spoilCheck(S); check(S); } } return r; }; }
// ---- the use without a card, once a round: a bone is turned, or it is spent for Guard. With A Steady Hand a bone is laid as you like for 1 Nerve, as often as you have Nerve ----
function boneWhy(S, what) { const F = S && S.fight; if (!F || F.done || !F.turn) return 'No fight is under way.'; if (F.ask) return 'Choose first.'; if (!F.kb) return 'You hold no card of the Bones.'; if (!kbLie(S).length) return 'You have no bone left this round.';
  if (what === 'nerve') return !F.pw.kbSteady ? 'You need A Steady Hand.' : S.me.nerve < 1 ? 'You have no Nerve left.' : null; if (F.turn.kbUsed) return 'You have already done this once this round.'; if (what === 'turn' && !kbLie(S).some(b => !b.split)) return 'This bone shows both its sides.';
  return what === 'guard' && F.turn.effort < RULES.boneGuard ? `This costs ${RULES.boneGuard} Effort.` : null; }
function useBone(S, what, id) { if (boneWhy(S, what) || !kbGet(S, id) || (what === 'turn' && kbGet(S, id).split)) return false; const F = S.fight, T = F.turn, c = { uid: 0, id: 'kb_steady' }; F.ev = []; F.blow = null;
  if (what === 'nerve') { OPS.spendNerve(S, 'me', c, 1); OPS.kbFace(S, 'me', c, [id]); } else { T.kbUsed = what; if (what === 'turn') OPS.kbFlip(S, 'me', c, [id]); else { const n = kbNum(kbGet(S, id)); T.effort -= RULES.boneGuard; OPS.kbOff(S, 'me', c, id); OPS.kbEnd(S); if (!F.done) { F.me.guard += n; guardCame(S, 'me', 'A bone you spent', n); say(S, 'guard', { who: 'me', n, field: 'bone' }); } } }
  if (!F.done) { spoilCheck(S); untilCheck(S); check(S); lookAgain(S); } return true; }
// ---- what the screen asks ----
// bonesOf(S): { bones: [{ id, n, num, sides, spent, keep, held, split, temp }], sum, word: 'Venus' | 'Dogs' | null, count, of (To Ninety-Nine), turn, guard, nerve: why each use is closed, or null, steady, used, stake (this round's), lost, foe: the enemy's bones, house, still, ones }
function bonesOf(S) { const F = S && S.fight, K = F && F.turn && F.kb; if (!K) return null; const last = K.last && K.last.round === F.round ? K.last : null;
  return { bones: K.b.map(b => ({ id: b.id, n: b.n, num: kbNum(b), sides: kbShows(b), spent: !!b.spent, keep: !!b.keep, held: b.held === F.round, split: !!b.split, temp: !!b.temp })), sum: kbSum(S), word: ASK.venus(S) ? 'Venus' : ASK.dogs(S) ? 'Dogs' : null, count: K.count, of: RULES.ninety,
    turn: boneWhy(S, 'turn'), guard: boneWhy(S, 'guard'), nerve: boneWhy(S, 'nerve'), steady: !!F.pw.kbSteady, used: F.turn.kbUsed || null, stake: last, won: K.won, lost: K.lost, foe: kbFoeBones(S), house: xIn(S).some(c => def(c).lasts.house), still: K.still === F.round + 1, ones: K.ones === F.round + 1 ? 'next' : K.ones === F.round ? 'now' : null }; }
// the bones a card would use or that fulfil what it asks for, by their ids, as they lie now; null for a card that has nothing to do with them
function bonesFor(S, card) { const K = def(card), F = S.fight; if (!F || !F.kb) return null; const out = new Set(); let any = false; const put = l => { any = true; for (const b of l) out.add(b.id); }, lie = kbLie(S), alike = n => lie.filter(b => kbShows(b).some(s => kbSide(S, s).length >= n));
  const ASKED = { pair: () => alike(2), threeAlike: () => alike(3), venus: () => ASK.venus(S) ? lie : [], dogs: () => ASK.dogs(S) ? kbSide(S, 1) : [], hasSix: () => kbSide(S, 6), hasOne: () => kbSide(S, 1), hasThree: () => kbSide(S, 3), hasFour: () => kbSide(S, 4) };
  const COUNTED = { boneSum: () => lie, boneLow: () => lie.filter(b => kbNum(b) === COUNT.boneLow(S)).slice(0, 1), boneKinds: () => { const seen = new Set(); return lie.filter(b => { const l = kbShows(b).filter(s => !seen.has(s)); l.forEach(s => seen.add(s)); return l.length; }); }, ones: () => kbSide(S, 1), lows: () => lie.filter(b => b.split || b.n <= 3), threesNow: () => kbSide(S, 3) };
  const q = x => { if (Array.isArray(x)) x.forEach(q); else if (typeof x === 'string' && ASKED[x]) put(ASKED[x]()); else if (x && typeof x === 'object') for (const k in x) if (COUNTED[k]) put(COUNTED[k]()); };
  (function go(l) { for (const e of l || []) { if (!Array.isArray(e)) continue; if (Array.isArray(e[1]) && COUNTED[e[1][1]]) put(COUNTED[e[1][1]]()); if (e[2] && e[2].times && COUNTED[e[2].times[1]]) put(COUNTED[e[2].times[1]]()); if (e[0] === 'if') q(e[1]); else if (e[0] === 'kbSpend' || e[0] === 'kbEvery') put(kbFind(S, e[1] || null)); else if (e[0] === 'kbStake') { if (e[1] === 'rose') put(lie); } else if (['kbAny', 'kbAgain', 'kbKeep', 'kbCup', 'kbLay'].includes(e[0])) put(lie); else if (e[0] === 'kbTurn') put(lie.filter(b => !b.split && (typeof e[1] === 'number' || e[1] === 'any' || e[1] === 'all' || (e[1] === 'low') === (b.n > 3)))); else if (e[0] === 'kbSplit') put(lie.filter(b => !b.split)); if (FORKS.has(e[0])) { go(e[2]); go(e[3]); } } })(K.fx);
  return any ? [...out] : null; }
// a number that hangs on the bone you will spend: the card says from where to where it goes, and for bones spent together what all of them come to
{ const text5 = text; text = function (card, S, who) { const s = text5(card, S, who), F = S && S.fight; if (who === 'foe' || !F || !F.turn || !F.kb) return s; const K = def(card), e = (K.fx || []).find(e => e[0] === 'kbSpend' || e[0] === 'kbAny' || (e[0] === 'kbEvery' && !e[4])); if (!e) return s;
    const l = e[0] === 'kbAny' ? kbLie(S).map(kbNum).sort((a, b) => b - a).slice(0, e[1] || 99) : (e[1] ? kbFind(S, e[1]) : kbLie(S)).map(kbNum), T = F.turn, cut = s.replace(/ Now: [^.]*\.$/, ''); if (!l.length) return cut; if (e[0] === 'kbEvery') return `${cut} Now: [${l.length}] ${l.length === 1 ? 'time' : 'times'}.`; if (cut === s) return s;
    const at = n => { T.kbN = n; try { return now(card, S, who).filter(x => x.grows === 'bone').map(x => x.value)[0] || 0; } finally { T.kbN = null; } }, lo = at(Math.min(...l)), hi = at(Math.max(...l)); return e[0] === 'kbAny' ? `${cut} Now: [${l.reduce((t, n) => t + at(n), 0)}] with ${l.length < kbLie(S).length ? `the ${l.length} highest` : 'all of them'}.` : lo === hi ? `${cut} Now: [${hi}].` : `${cut} Now: [${lo}] to [${hi}].`; }; }
// The hover over a card. What a throw will bring is not shown: `maybe` says that only the certain part stands there, or for a stake both what it wins and what it loses. A card that asks for a bone shows its best answer, and `upto` says so
{ const look5 = previewPlay; previewPlay = function (S, uid) { const F = S.fight; if (!F || !F.kb || F.done || F.ask) return look5(S, uid); F.peek = true; kbUnsure = false; try { const r = look5(S, uid); if (!r) return r; const maybe = kbUnsure; if (r.ask) { const C = clone(S); if (play(C, uid) && C.fight.ask && (C.fight.ask.bones === 'one' || C.fight.ask.bones === 'any')) { const q = previewPick(C, bestBones(C)); if (q) { Object.assign(r, { guard: [r.guard[0], q.guard[1]], body: [r.body[0], q.body[1]], me: [r.me[0], q.me[1]], ally: [r.ally[0], q.ally[1]], upto: C.fight.ask.opts.length > 1, breaks: q.breaks }); } } } if (maybe || kbUnsure) r.maybe = true; return r; } finally { delete F.peek; kbUnsure = false; } }; }
const bestBones = S => { const A = S.fight.ask, v = o => o.bones.reduce((t, id) => t + kbNum(kbAll(S).find(b => b.id === id)), 0); return A.opts.slice().sort((a, b) => v(b) - v(a))[0].uid; };
// what one answer to the question that stands would do at once
function previewPick(S, uid) { const F0 = S.fight; if (!F0 || !F0.ask) return null; const C = clone(S), f0 = F0.foe; C.fight.peek = true; if (!choose(C, [uid])) return null; const f1 = C.fight.foe; return { guard: [Math.max(0, f0.guard), Math.max(0, f1.guard)], body: [Math.max(0, f0.body), Math.max(0, f1.body)], ally: [f0.ally ? f0.ally.body : 0, f1.ally ? f1.ally.body : 0], me: [Math.max(0, S.me.body), Math.max(0, C.me.body)], own: [F0.me.guard, C.fight.me.guard], done: C.fight.done || null, breaks: brokenNow(f1) && !brokenNow(f0) }; }
// ==== EXPANSION 5c end ====

// ==== THE EIGHT PIECES begin (data/sheet.js, "the eight that waited for a rule"; EFFECTS.md) ====
// Locking Gauntlet: canHold, whether there is a card you can keep. Herald's Tabard: no attack from either side this round
{ const keeps = S => S.fight.hand.some(k => def(k).type !== 'burden' && !k.hold && !has(def(k), 'held'));
  ASK.canHold = S => !!S.fight && keeps(S);
  OPS.herald = function (S) { const F = S.fight, l = F.foe.shown.filter(k => !k.gone && !k.acted && strikes(S, k)); F.turn.herald = true;
    for (const k of l) { k.gone = true; if (def(k).wind) unprepare(F.foe, def(k).wind); if (def(k).counter) F.foe.counter = Math.max(0, F.foe.counter - def(k).counter); say(S, 'delayed', { id: k.id, never: true }); } if (!l.length) say(S, 'nothing', {}); };
  const refusal0 = refusal; refusal = function (S, c) { const F = S.fight; if (F && !F.done && !F.ask && F.turn && F.turn.herald && def(c).type === 'attack') return 'Herald’s Tabard: you cannot play attack cards this round.'; return refusal0(S, c); };
  // Marked Ring: the third kind of card in a round
  const play0 = play; play = function (S, uid) { const F = S.fight, k = S.me.kit || {}, n0 = F && F.turn ? Object.keys(F.turn.kinds || {}).length : 0; if (!play0(S, uid)) return false;
    if (k.kinds && !F.done && !F.turn.marked && n0 < 3 && Object.keys(F.turn.kinds || {}).length >= 3) { F.turn.marked = true; F.nx.effort += k.kinds; say(S, 'power', { k: 'marked' }); } return true; };
  // Lodestone: the rarest card of your deck is in the first hand, and a Burden with it
  const begin0 = begin; begin = function (S, id, lvl, terms) { const n = (S.me.kit || {}).lode; if (!n || (terms && terms.piles)) return begin0(S, id, lvl, terms);
    const l = S.me.deck.filter(c => !['burden', 'curse'].includes(def(c).type)).sort((a, b) => (def(b).tier || 0) - (def(a).tier || 0) || (b.up ? 1 : 0) - (a.up ? 1 : 0)), b = S.me.deck.find(c => def(c).type === 'burden');
    return begin0(S, id, lvl, Object.assign({}, terms, { startHand: ((terms && terms.startHand) || []).concat(l.slice(0, n).map(c => c.id), b ? [b.id] : []) })); }; }
// ==== THE EIGHT PIECES end ====
// ==== EXPANSION 5F begin (play/game/x5f.js, design/cards/expansion-5f.js, play/game/EFFECTS.md "Expansion 5, part F"): Pledges that ask for a deed, cards in play that wait for a card of yours ====
{ const X5 = typeof require === 'function' ? require('./x5f.js') : root.X5f; if (X5) X5.rules({ OPS, ASK, COUNT, RULES, def, has, xIn, test, say, run: (...a) => run(...a), check: S => check(S), lose: (...a) => lose(...a), spoilCheck: S => spoilCheck(S), standing: S => standing(S), played: S => lineOf(S).cards,
    wrap: (k, f) => { if (k === 'play') play = f(play); else if (k === 'settle') settle = f(settle); else if (k === 'lose') lose = f(lose); } }); }
// ==== EXPANSION 5F end ====
// ==== HALLMARKS begin: what a character always begins with, where it is a rule that acts by itself in a fight (design/characters/hallmarks.js says the moments and the effects). Each acts once in a round, or once in a fight, and nothing is added to its numbers ====
const MARKS = {}, ONCE_A_FIGHT = ['start', 'round', 'attack1'];
const marksOf = S => S.me.traits ? S.me.traits.map(t => MARKS[t]).filter(Boolean) : [];
const MARK_FX = {
  guard(S, n, name) { S.fight.me.guard += n; guardCame(S, 'me', name, n); say(S, 'guard', { who: 'me', n }); },
  hex(S, n) { S.fight.foe.hex += n; say(S, 'hex', { who: 'foe', n }); },
  bleed(S, n) { const f = S.fight.foe; if ((f.natures || []).includes('dead')) return; f.bleed += n; say(S, 'bleed', { who: 'foe', n: f.bleed }); },
  fear(S, n) { const F = S.fight, f = F.foe; if (!F.pw.fearAll && ['dead', 'fearless'].some(x => (f.natures || []).includes(x))) return; f.fear += n; say(S, 'fear', { who: 'foe', n }); check(S); },
  draw(S, n) { draw(S, n); }, drawNext(S, n) { S.fight.nx.draw += n; }, once(S, n) { S.fight.turn.once += n; }, onceNext(S, n) { S.fight.nx.once += n; },
  effort(S, n) { S.fight.turn.effort += n; say(S, 'effort', { n }); }, nerve(S, n) { const was = S.me.nerve; S.me.nerve = Math.min(S.me.nerveMax, was + n); if (S.me.nerve > was) say(S, 'nerve', { n: S.me.nerve - was }); },
  heal(S, n) { OPS.heal(S, 'me', { id: 'strike' }, n); }, lose(S, n) { lose(S, 'me', Math.min(n, S.me.body - 1), 'price'); }, harm(S, n) { lose(S, 'foe', n, 'punish'); check(S); } };
// every rule that waits for this moment acts, unless it has acted already. ok: what the moment asks besides (the number of the card or of the round)
function mark(S, when, ok) { const F = S.fight; for (const M of marksOf(S)) (M.on || []).forEach(([w, fx, n], i) => { if (w !== when || F.done || !F.turn || (ok && !ok(n))) return; const box = ONCE_A_FIGHT.includes(w) ? F : F.turn, key = M.id + ':' + i; if ((box.marked9 || {})[key]) return;
  box.marked9 = Object.assign({}, box.marked9, { [key]: 1 }); say(S, 'mark', { id: M.id, name: M.name }); for (const [k, x] of fx) if (!F.done) MARK_FX[k](S, x, M.name); }); }
// for the screen: the rules that can still act this round, in short words; and of those that wait for a round, the one that acts when the next begins
function marksNow(S) { const F = S && S.fight, l = []; if (!F || F.done || !F.turn) return l; for (const M of marksOf(S)) { if (M.save) { if (!F.markSaved) l.push({ id: M.id, name: M.name, short: M.short }); continue; } if (!M.short) continue;
  const soon = (M.on || []).some(([w, , n], i) => w === 'third' ? F.round % 3 === 2 : w === 'round' ? F.round === n - 1 : !((ONCE_A_FIGHT.includes(w) ? F : F.turn).marked9 || {})[M.id + ':' + i] && w !== 'start'); if (soon) l.push({ id: M.id, name: M.name, short: M.short }); } return l; }
{ const play0 = play; play = function (S, uid) { const F = S.fight; if (!F || F.done || !F.turn || !marksOf(S).length) return play0(S, uid); const c = F.hand.find(k => k.uid === uid); if (!c) return play0(S, uid);
    const K = def(c), T = F.turn, n0 = T.played, first = K.type === 'attack' && !T.attacks, bled = F.foe.bleed > 0, paid = cost(S, c) || 0, rite0 = F.rite && F.rite.uid, has9 = t => has(K, t); if (!play0(S, uid)) return false; if (F.done || F.turn !== T) return true;
    if (K.type === 'attack') { mark(S, 'attack'); mark(S, 'attack1'); if (first) mark(S, bled ? 'bleeding' : 'clean'); } if (K.type === 'guard') mark(S, 'guard'); if (K.type === 'companion') mark(S, 'companion'); for (const t of ['foul', 'litany']) if (has9(t)) mark(S, t); if (K.stance) mark(S, 'stance'); if (paid >= 2) mark(S, 'heavy');
    mark(S, 'card', n => n0 < n && T.played >= n); if (!F.done && F.rite && F.rite.uid !== rite0) mark(S, 'laid'); return true; }; }
{ const next0 = nextRound; nextRound = function (S) { const F = S.fight; next0(S); if (F.done || !F.turn || !marksOf(S).length) return; if (F.round === 1) mark(S, 'start'); mark(S, 'round', n => F.round === n); if (F.round % 3 === 0) mark(S, 'third'); if (F.round > 1 && F.was.attacked) mark(S, 'answered'); if (F.rite) mark(S, 'rite'); }; }
{ const close0 = close; close = function (S) { const F = S.fight; if (!F.done && F.turn && F.turn.effort > 0) mark(S, 'unspent'); if (!F.done) close0(S); }; }
{ const change0 = wsChange; wsChange = function (S, how) { const r = change0(S, how); if (r && !S.fight.done) mark(S, wsWolf(S) ? 'wolf' : 'human'); return r; }; }
{ const lose0 = lose; lose = function (S, a, n, why) { const F = S.fight; if (a === 'me' && F && F.markSaved && F.markSaved === F.round) return 0; const x = lose0(S, a, n, why); if (a === 'me' && why === 'blow' && x > 0 && S.me.body > 0 && F.turn && !F.done) mark(S, 'hurt'); return x; }; }
{ const check0 = check; check = function (S) { const F = S.fight; if (S.me.body <= 0 && !F.done && F.turn && !F.markSaved) { const M = marksOf(S).find(M => M.save); if (M) { S.me.body = 1; F.markSaved = F.round; say(S, 'mark', { id: M.id, name: M.name }); say(S, 'heal', { who: 'me', n: 1 }); } } return check0(S); }; }
{ const yours0 = wfYours; wfYours = function (S) { const l = yours0(S), F = S.fight; if (F.turn) for (const M of marksOf(S)) if (M.late && F.round >= M.late[0]) l.push({ name: M.name, n: M.late[1] }); return l; }; }
// ==== HALLMARKS end ====
// ==== EXPANSION 5b begin (design/cards/still-room.js, EFFECTS.md "The Alembic") ====
// The Kettle stands beside you in every fight if your deck holds a card of The Alembic (or a piece of gear gives you one: kit.kettle). It holds ingredients of three kinds, and a Pour makes all of them take effect.
//   S.fight.st = { in: ['herb' | 'salt' | 'ash', ..] in the order they were added, stood: the rounds the brew has stood (0 whenever the Kettle is empty), cap, pours, spilt, over, from (how many came out of the Flask), last (what the last Pour was),
//                  again: what takes effect once more when the next round begins, never (nothing spills, and it stays from fight to fight), once (so many Pours in a fight, 0 or missing: as many as you like) }          S.fight.foe.st: the same for an enemy who brews
//   S.fight.turn.st*: of this round alone: stPoured (Pours), stPlate, stLid, stBank, stLess, stSoup, stOwe, stSpilt          S.me.flask = { in: [..], stood }: what is carried to the next fight
// What was decided about the rule: the steeping belongs to the brew as a whole, so what is added late counts as much as what was there first, and the count begins anew only when the Kettle is empty.
// What is added to a full Kettle runs over and is lost. What spills is the ingredient that was added last. A Pour is no attack: the Salt of one Pour is one hit, which Guard and Armour meet once, and nothing that helps your attacks or your Guard cards adds to it.
RULES.kettle = { holds: 4, atMost: 6, herb: 6, salt: 6, ash: 2, steep: 4, ashEvery: 2, spillAt: 8, plate: 1, flask: 4 };
const stKINDS = ['herb', 'salt', 'ash'], stNAME = { herb: 'Herb', salt: 'Salt', ash: 'Ash' }, stPOT = { id: 'st_kettle', name: 'The Kettle', type: 'brew', tier: 0, cost: null, text: '', fx: [] }, stWORDS = new Map();
{ const def5 = def; def = function (c) { return (c && typeof c === 'object' ? c.id : c) === 'st_kettle' ? stPOT : def5(c); }; }
const stCard = K => { let x = stWORDS.get(K); if (x == null) stWORDS.set(K, x = /"st[A-Z]/.test(JSON.stringify([K.fx, K.unplayed, K.lasts, K.onDraw, K.stance, K.needs])) || K.school === 'still' || (K.schools || []).includes('still') || !!K.stNever); return x; };   // a card that has to do with the Kettle
const stHas = S => !!(S.me.kit || {}).kettle || S.me.deck.some(k => stCard(def(k)));
const stOf = (S, a) => a === 'foe' ? S.fight.foe.st : S.fight.st, stNew = () => ({ in: [], stood: 0, cap: RULES.kettle.holds, pours: 0, spilt: 0, over: 0 });
const stMake = (S, a) => { const w = a === 'foe' ? S.fight.foe : S.fight; return w.st || (w.st = stNew()); };
// what happens to a Kettle is said with what is in it afterwards (st: [in, stood]), so that the screen can follow
const stSay = (S, t, o) => { const B = stOf(S, o.who || 'me'); say(S, t, Object.assign({ st: B ? [B.in.slice(), B.stood] : null }, o)); };
const stUp = B => Math.min(RULES.kettle.steep, B.stood), stEach = (B, k) => RULES.kettle[k] + (k === 'ash' ? Math.floor(stUp(B) / RULES.kettle.ashEvery) : stUp(B));
const stStone = (S, a) => a === 'me' && !!S.fight.pw.stStone;
// what the Lasting cards in play do to the Kettle (lasts: { stHolds, stSlow, stStay, stRuns }); for an enemy the same names stand on its own S.fight.foe.st
const stLast = (S, a, k) => a === 'me' ? xIn(S).reduce((n, c) => n + (+(def(c).lasts || {})[k] || 0), 0) : +((S.fight.foe.st || {})[k]) || 0, stCap = (S, a) => Math.min(RULES.kettle.atMost, stOf(S, a).cap + stLast(S, a, 'stHolds')), stShut = B => !!B && B.once > 0 && B.pours >= B.once;   // stShut: no more Pours in this fight
const stKinds = l => stKINDS.filter(k => l.includes(k)), stOne = (S, a, l) => l.length > 0 && (stStone(S, a) || stKinds(l).length === 1), stThree = (S, a, l) => l.length > 0 && (stStone(S, a) || stKinds(l).length === 3);
// what a list of ingredients comes to. more: { herb, salt, ash }: how much more each of a kind counts
function stSum(S, a, l, more) { const B = stOf(S, a), m = more || {}, all = stStone(S, a), n = k => all ? l.length : l.filter(x => x === k).length, h = n('herb'), s = n('salt'), x = n('ash');
  return { n: l.length, herbs: h, salts: s, ashes: x, guard: h * (stEach(B, 'herb') + (m.herb || 0)), dmg: s * (stEach(B, 'salt') + (m.salt || 0)), hex: x * (stEach(B, 'ash') + (m.ash || 0)) }; }
// it takes effect: first the Guard, then the Hex, and the damage last
function stDo(S, a, c, P, o) { const F = S.fight; if (P.guard) OPS.fieldGuard(S, a, c, dull(S, a, P.guard)); if (P.hex && !F.done) OPS.hexFlat(S, a, c, dull(S, a, P.hex)); if (P.dmg && !F.done) OPS.fieldHit(S, a, c, dull(S, a, P.dmg), o && o.through ? { through: true } : null); }
// how much more each ingredient counts by the card that pours: { herb, salt, ash } always, and more: [Herb and Salt, Ash] where `if` holds of the brew (one: a single kind, three: all three kinds, fresh: it has not stood for a round, few: 2 ingredients or fewer)
function stMore(S, a, l, o) { const B = stOf(S, a), m = { herb: o.herb || 0, salt: o.salt || 0, ash: o.ash || 0 }, ok = !o.if || ({ one: () => stOne(S, a, l), three: () => stThree(S, a, l), fresh: () => !B.stood, few: () => l.length <= 2 })[o.if](); if (o.more && ok) { m.herb += o.more[0]; m.salt += o.more[0]; m.ash += o.more[1]; } return m; }
// an ingredient that spills or runs over: under It Runs into the Fire it takes effect by itself
function stLost(S, a, k) { const p = stLast(S, a, 'stRuns'); if (p) { const P = stSum(S, a, [k], { herb: p, salt: p, ash: Math.floor(p / 3) }); stSay(S, 'pour', Object.assign({ who: a, lost: true }, P)); stDo(S, a, { uid: 0, id: 'st_kettle' }, P); } }
function stSpill(S, a, n) { const F = S.fight, B = stOf(S, a); for (let i = 0; i < n && B && B.in.length && !B.never && !F.done; i++) { const k = B.in.pop(); B.spilt++; F.turn.stSpilt = (F.turn.stSpilt || 0) + 1; stSay(S, 'spill', { who: a, k }); stLost(S, a, k); if (!B.in.length) B.stood = 0; } }
const stAsk = (S, c, words, kinds, fx, button) => ask(S, c, words, kinds.map(k => ({ uid: stKINDS.indexOf(k) + 1, label: stNAME[k], kettle: k, fx: fx(k) })), button);
Object.assign(OPS, {
  // n ingredients of a kind go into the Kettle: 'herb', 'salt', 'ash', or 'random'
  stAdd(S, a, c, kind, n) { const F = S.fight, B = stMake(S, a); for (let i = 0; i < (n || 1) && !F.done; i++) { const k = kind === 'random' ? pick(S, stKINDS) : kind; if (B.in.length >= stCap(S, a)) { B.over++; stSay(S, 'brew', { who: a, k, over: true }); stLost(S, a, k); } else { B.in.push(k); stSay(S, 'brew', { who: a, k, n: B.in.length }); } } },
  stMissing(S, a, c) { for (const k of stKINDS) if (!stMake(S, a).in.includes(k)) OPS.stAdd(S, a, c, k); },   // one of each kind that is not in it
  // n ingredients of your choice. o: { not: [kinds], each: how many of the chosen kind, inside: only kinds that are in the Kettle }
  stChoose(S, a, c, n, o) { o = o || {}; const B = stMake(S, a), l = stKINDS.filter(k => !(o.not || []).includes(k) && (!o.inside || B.in.includes(k))); if (!l.length || n < 1) return; if (a === 'foe') { for (let i = 0; i < n; i++) OPS.stAdd(S, a, c, 'random'); return; }
    stAsk(S, c, n > 1 ? `Choose an ingredient. After this you choose ${n - 1} more` : o.not ? 'Choose a different ingredient' : 'Choose an ingredient', l, k => [['stAdd', k, o.each || 1]].concat(n > 1 ? [['stChoose', n - 1, o.apart ? Object.assign({}, o, { not: (o.not || []).concat(k) }) : o]] : []), 'Add'); },
  stFill(S, a, c, n) { const B = stMake(S, a), room = Math.min(n || 99, stCap(S, a) - B.in.length); if (room > 0) OPS.stChoose(S, a, c, room); },   // the Kettle is filled with what you choose, up to n of it
  // Pour. o: { only: 'choose' or a kind (one ingredient, the rest stays), herb, salt, ash, more, if (stMore), through (Guard does not block it), again: true or a question (it takes effect once more when the next round begins), then: effects that happen afterwards }
  stPour(S, a, c, o) { o = o || {}; const F = S.fight, B = stMake(S, a); if (!B.in.length || stShut(B)) return say(S, 'nothing', { what: 'kettle' });
    if (o.only === 'choose') return stAsk(S, c, 'Choose an ingredient to pour', stKinds(B.in), k => [['stPour', Object.assign({}, o, { only: k })]], 'Pour');
    const l = o.only ? [o.only] : B.in.slice(); if (a === 'me' && stLast(S, a, 'stStay') && o.stays === undefined) { const fx = k => [['stPour', Object.assign({}, o, { stays: k })]]; return F.closing ? run(S, a, c, fx(l[l.length - 1])) : stAsk(S, c, 'Choose an ingredient that is not used up', stKinds(l), fx, 'Keep'); }
    const P = stSum(S, a, l, stMore(S, a, l, o)), L = { n: l.length, herbs: P.herbs, salts: P.salts, ashes: P.ashes, one: stOne(S, a, l), three: stThree(S, a, l), stood: B.stood, guard: P.guard, dmg: P.dmg, hex: P.hex };
    if (o.only) B.in.splice(B.in.lastIndexOf(o.only), 1); else B.in = []; if (o.stays) B.in.push(o.stays); if (!B.in.length) B.stood = 0;
    B.pours++; B.last = L; F.turn.stPoured = (F.turn.stPoured || 0) + 1; stSay(S, 'pour', Object.assign({ who: a, by: c.id }, P, { stood: L.stood }));
    if (o.again && !F.done && (o.again === true || test(S, o.again, a))) { (B.again = B.again || []).push({ guard: P.guard, dmg: P.dmg, hex: P.hex, through: !!o.through, c: { uid: 0, id: c.id, up: !!c.up } }); say(S, 'power', { k: 'again' }); }
    stDo(S, a, c, P, o); if (o.then && !F.done) run(S, a, c, o.then); },
  stSteep(S, a, c, n) { const B = stOf(S, a); if (!B || !B.in.length) return say(S, 'nothing', { what: 'kettle' }); B.stood += n; stSay(S, 'steep', { who: a, n, stood: B.stood }); },   // the brew counts as if it had stood n rounds more
  stSpill(S, a, c, n) { stSpill(S, a, n || 1); }, stEmpty(S, a) { const B = stOf(S, a); if (B) { B.in = []; B.stood = 0; stSay(S, 'brew', { who: a, empty: true }); } },
  stTake(S, a, c, k) { const B = stOf(S, a); if (!B || !B.in.length) return; if (!k) return stAsk(S, c, 'Choose an ingredient to take out', stKinds(B.in), k => [['stTake', k]], 'Take out'); B.in.splice(B.in.lastIndexOf(k), 1); if (!B.in.length) B.stood = 0; stSay(S, 'brew', { who: a, k, out: true }); },
  stBottle(S) { const B = stOf(S, 'me'), m = S.me; if (!B || !B.in.length) return say(S, 'nothing', { what: 'kettle' }); const was = (m.flask || {}).in || []; m.flask = { in: was.concat(B.in).slice(0, Math.max(RULES.kettle.flask, stCap(S, 'me'))), stood: 0 }; B.in = []; B.stood = 0; stSay(S, 'flask', { n: m.flask.in.length }); },
  stLitany(S, a, c, n) { const x = num(S, n, a, c); if (x > 0) { OPS.litany(S, a, c, x); say(S, 'power', { k: 'litany' }); } },   // the Herbs of the last Pour count as Litany cards
  stLid(S) { S.fight.turn.stLid = true; say(S, 'power', { k: 'lid' }); }, stBank(S, a, c, n) { S.fight.turn.stBank = (S.fight.turn.stBank || 0) + n; say(S, 'power', { k: 'bank' }); },
  stEase(S, a, c, n) { const T = S.fight.turn, x = num(S, n, a, c); T.stLess = (T.stLess || 0) + x; if (x) say(S, 'cut', { n: x, each: true }); },   // each of the enemy's attacks deals that much less this round
  stRend(S, a, c, n) { const x = Math.min(num(S, n, a, c), side(S, other(a)).armour || 0); if (x > 0 && a === 'me') OPS.rend(S, a, c, x); },   // Armour off the enemy for the rest of the fight, in a growing number
  stFeed(S, a, c, per) { const n = per * (S.me.followers || []).length; if (n > 0) OPS.heal(S, a, { uid: 0, id: 'st_kettle' }, n); },   // Health for each follower with you; nothing adds to it
  stMend(S, a, c, n) { const F = S.fight; for (let i = num(S, n, a, c); i > 0; i--) { const l = [F.hand, F.discard].find(l => l.some(k => k.id === 'wound' || k.id === 'dread')); if (!l) return; const k = l.splice(l.findIndex(k => k.id === 'wound' || k.id === 'dread'), 1)[0]; F.spent.push(k); say(S, 'gone', { id: k.id }); } },
  stSoup(S) { S.fight.turn.stSoup = (S.fight.turn.stSoup || 0) + 1; say(S, 'power', { k: 'soup' }); } });
const stB = f => (S, a) => { const B = S.fight && stOf(S, a); return B ? f(B, S) : 0; }, stL = k => stB(B => (B.last || {})[k] || 0), stN = k => stB((B, S) => S.fight.pw.stStone ? B.in.length : B.in.filter(x => x === k).length);
Object.assign(COUNT, { stIn: stB(B => B.in.length), stHerbs: stN('herb'), stSalts: stN('salt'), stAshes: stN('ash'), stStood: stB(B => B.stood), stKinds: stB((B, S) => S.fight.pw.stStone && B.in.length ? 3 : stKinds(B.in).length), stRoom: (S, a) => stOf(S, a) ? Math.max(0, stCap(S, a) - stOf(S, a).in.length) : 0, stPours: stB(B => B.pours), stPoured: S => S.fight.turn.stPoured || 0, stSpilt: stB(B => B.spilt), pouredHerbs: stL('herbs'), pouredSalts: stL('salts'), pouredAshes: stL('ashes'), poured: stL('n') });
Object.assign(ASK, { stFull: (S, a) => { const B = stOf(S, a); return !!B && B.in.length >= stCap(S, a || 'me'); }, stEmpty: (S, a) => !COUNT.stIn(S, a), stFresh: (S, a) => { const B = stOf(S, a); return !!B && B.in.length > 0 && !B.stood; }, stOne: (S, a) => { const B = stOf(S, a); return !!B && stOne(S, a || 'me', B.in); }, stThree: (S, a) => { const B = stOf(S, a); return !!B && stThree(S, a || 'me', B.in); }, pouredThree: (S, a) => !!((stOf(S, a) || {}).last || {}).three });
// ---- the Pour beside your character: once a round, for 1 Effort ----
const stDone = B => B.once > 1 ? `You have already poured ${B.once} times in this fight.` : 'You have already poured in this fight.';
const pourCost = () => RULES.kettle.plate, stPours = K => (K.fx || []).some(e => e[0] === 'stPour');
function pourWhy(S) { const F = S && S.fight; if (!F || F.done || !F.turn) return 'No fight is under way.'; if (F.ask) return 'Choose first.'; const B = F.st, T = F.turn; if (!B) return 'You have no Kettle.'; if (!B.in.length) return 'The Kettle is empty.'; if (stShut(B)) return stDone(B); if (T.stPlate) return 'You have already used this once this round.'; return pourCost(S) > T.effort ? `This costs ${pourCost(S)} Effort.` : null; }
function pour(S) { if (pourWhy(S)) return false; const F = S.fight; F.ev = []; F.blow = null; F.turn.effort -= pourCost(S); F.turn.stPlate = true; run(S, 'me', { uid: 0, id: 'st_kettle' }, [['stPour']]); if (!F.done) { spoilCheck(S); untilCheck(S); check(S); lookAgain(S); } return true; }
// What the plate says, or null where you have no Kettle (at: [in, stood], the same for another brew than the one that stands there, while the round plays. who: 'foe' for the Kettle of an enemy who brews): in: [{ k, n: what it counts for now }], cap, stood, up (how much more each Herb and Salt counts), ash (how much more each Ash counts), now: { guard, dmg, hex } if it were poured now, next: the same after one more round, cost, why, full, kinds
function kettleOf(S, at, who) { const a = who || 'me', F = S && S.fight, B0 = F && stOf(S, a), B = B0 && at ? Object.assign({}, B0, { in: at[0], stood: at[1] }) : B0; if (!F || !F.turn || !B) return null; const K = RULES.kettle, w = a === 'foe' ? F.foe : F, sum = B1 => { const was = w.st; w.st = B1; try { const P = stSum(S, a, B.in); return { guard: P.guard, dmg: P.dmg, hex: P.hex }; } finally { w.st = was; } }, slow = 1 + stLast(S, a, 'stSlow'), cap = stCap(S, a), each = B1 => ({ herb: stEach(B1, 'herb'), salt: stEach(B1, 'salt'), ash: stEach(B1, 'ash') });
  return { in: B.in.map(k => ({ k, n: stEach(B, k) })), cap, each: each(B), stood: B.stood, steep: K.steep, up: stUp(B), ash: Math.floor(stUp(B) / K.ashEvery), now: sum(B), next: sum(Object.assign({}, B, { stood: B.stood + slow })), cost: pourCost(S), why: a === 'me' ? pourWhy(S) : null, full: B.in.length >= cap, most: stUp(B) >= K.steep, kinds: stKinds(B.in), poured: a === 'me' ? F.turn.stPoured || 0 : 0, pours: B.pours, from: B.from || 0, never: !!B.never, once: B.once || 0, lid: a === 'me' && !!F.turn.stLid, safe: !!(B.never || a === 'me' && F.turn.stLid), slow: slow > 1, stone: stStone(S, a), stays: !!stLast(S, a, 'stStay'), runs: stLast(S, a, 'stRuns'), pot: a === 'me' && xIn(S).some(c => def(c).lasts.stFull), again: B.again || null, flask: ((S.me.flask || {}).in || []).slice() }; }
// what the Pour beside your character (uid null), or a card that pours, would do, played out on a copy up to its first choice. null where it cannot be done
function previewPour(S, uid) { const F0 = S && S.fight; if (!F0 || F0.done || F0.ask || !F0.st) return null; const C = clone(S), n = F0.st.pours, F = C.fight; if (!(uid == null ? pour(C) : play(C, uid))) return null; while (!F.done && F.ask && F.ask.opts && F.ask.opts.every(o => o.kettle) && uid == null) if (!choose(C, [F.ask.opts[0].uid])) break; if (F.st.pours === n) return null;
  return { me: [S.me.body, C.me.body], mine: [F0.me.guard, F.me.guard], guard: [Math.max(0, F0.foe.guard), Math.max(0, F.foe.guard)], body: [Math.max(0, F0.foe.body), Math.max(0, F.foe.body)], hex: [F0.foe.hex, F.foe.hex], left: F.st.in.slice(), last: F.st.last, lost: [(preview(S) || {}).lost || 0, F.done ? 0 : (preview(C) || {}).lost || 0], done: F.done || null, breaks: brokenNow(F.foe) && !brokenNow(F0.foe) }; }
// ---- the course of a fight ----
{ const atk5 = atkBonus; atkBonus = function (S, a, c) { return atk5(S, a, c) - (a === 'foe' ? S.fight.turn && S.fight.turn.stLess || 0 : 0); }; }   // Poppy Heads
{ const worth5 = worth; worth = function (S, who, c, K, k, n, g, whole) { const w = worth5(S, who, c, K, k, n, g, whole), x = who === 'foe' && k === 'a' && !whole && S && S.fight && S.fight.turn ? S.fight.turn.stLess || 0 : 0; if (x) { w.parts.push({ from: 'poppy', n: -x }); w.value = Math.max(0, w.value - x); } return w; }; }
{ const refusal5 = refusal; refusal = function (S, c) { const F = S.fight; if (F && !F.done && !F.ask && stShut(F.st) && stPours(def(c))) return stDone(F.st); return refusal5(S, c); }; }
const stOwed = S => { const F = S.fight, T = F.turn; if (T && T.stOwe > 0 && !F.done && !F.ask) { T.stOwe--; OPS.stChoose(S, 'me', { uid: 0, id: 'st_kettle' }, 1); } };   // Soup for the Company: what each Companion card of the round adds
{ const play5 = play; play = function (S, uid) { const F = S.fight, c = F && !F.done && F.turn ? F.hand.find(k => k.uid === uid) : null, soup = c && def(c).type === 'companion' ? F.turn.stSoup || 0 : 0, T = F && F.turn; if (!play5(S, uid)) return false; if (soup && F.turn === T) { T.stOwe = (T.stOwe || 0) + soup; stOwed(S); } return true; }; }
{ const choose5 = choose; choose = function (S) { const r = choose5.apply(null, arguments); if (r && S.fight && !S.fight.done) stOwed(S); return r; }; }
// a round ends: a pot that pours by itself does so before the enemy's cards, and what you lost in the round decides what spills
{ const settle5 = settle; settle = function (S) { const F = S.fight, B = F.st, T = F.turn; if (B) for (const k of xIn(S).slice()) { const q = def(k).lasts.stFull; if (q && !F.done && B.in.length && B.in.length >= stCap(S, 'me')) run(S, 'me', k, [['stPour', { more: q }]]); } if (F.done) return; settle5(S); if (F.done) return;
    if (F.st && T.lost >= RULES.kettle.spillAt && !T.stLid) stSpill(S, 'me', 1); if (F.foe.st && !F.done && F.foe.lostNow >= (F.foe.st.spillAt || RULES.kettle.spillAt)) stSpill(S, 'foe', 1); }; }
{ const next5 = nextRound; nextRound = function (S) { const F = S.fight, T = F.turn; if (T) for (const a of ['me', 'foe']) { const B = stOf(S, a); if (!B || !B.in.length) continue; B.stood += 1 + stLast(S, a, 'stSlow') + (a === 'me' && !T.stPoured ? T.stBank || 0 : 0); }
    next5(S); for (const a of ['me', 'foe']) { const B = stOf(S, a); if (!B || !B.again || F.done) continue; const l = B.again; B.again = null; for (const P of l) if (!F.done) { stSay(S, 'pour', Object.assign({ who: a, again: true, by: P.c.id }, P)); stDo(S, a, P.c, P, P); } if (!F.done) check(S); } }; }
// the Flask: what it holds is in the Kettle when the fight begins, and steeps anew. The same holds for the Kettle That Was Never Washed: what is in it stays, its age does not
{ const begin5 = begin; begin = function (S) { const F = begin5.apply(null, arguments), E = F && !F.done && (FOES[F.foe.id] || {}).kettle; if (E) F.foe.st = Object.assign(stNew(), E, { in: (E.in || []).slice() }); /* an enemy who brews: kettle: { in, spillAt, stHolds, .. } in its data */ if (!F || F.done || !stHas(S)) return F; const B = stMake(S, 'me'), m = S.me, never = Math.max(0, ...m.deck.map(k => def(k).stNever || 0)); if (never) { B.never = true; B.once = never; }
    if (m.flask) { B.in = m.flask.in.concat(B.in).slice(0, stCap(S, 'me')); B.from = Math.min(stCap(S, 'me'), m.flask.in.length); m.flask = null; } return F; }; }
{ const finish5 = finish; finish = function (S, how) { finish5(S, how); const F = S.fight, B = F.st, m = S.me; if (!B || B.over5) return; B.over5 = true; if (how === 'dead') return; const won = how === 'slain' || how === 'broke', l = ((m.flask || {}).in || []).concat(won || B.never ? B.in : []).slice(0, Math.max(RULES.kettle.flask, B.never ? RULES.kettle.atMost : 0, ((m.flask || {}).in || []).length));
    m.flask = l.length ? { in: l, stood: 0 } : null; if (l.length) stSay(S, 'flask', { n: l.length, end: true }); }; }
// ==== EXPANSION 5b end ====
// ==== EXPANSION 5G begin (design/cards/expansion-5g.js; the rules: x5g.js; play/game/EFFECTS.md "Expansion 5, part G"): cards of two schools ====
{ const X5 = typeof require === 'function' ? require('./x5g.js') : root.X5g;
  if (X5) { const R = X5.rules({ OPS, ASK, COUNT, def, num, has, say, xIn, lineOf, strikes, run: (...a) => run(...a), test: (...a) => test(...a), check: S => check(S), standing: S => standing(S) });
    const lose0 = lose; lose = function (S, who, n, why) { const F = S.fight, of = () => who === 'me' ? S.me.body : F.foe.body, was = F ? of() : 0, r = lose0.apply(null, arguments); if (F) R.lost(S, who, was - of(), why); return r; };
    const cost0 = cost; cost = function (S, c) { const x = cost0(S, c), K = def(c); return x == null || K.costLeast == null || x >= K.costLeast || !COUNT[K.lessPer[0]](S, 'me', c) ? x : K.costLeast; };   // `costLeast`: lessPer never brings it below
    const play0 = play; play = function (S, uid) { const F = S.fight, c = F && F.hand.find(k => k.uid === uid), heavy = F && F.turn ? F.turn.heavy : 0; if (!play0(S, uid)) return false; if (!F.done) R.played(S, c, F.turn.heavy > heavy); return true; };
    const standing0 = standing; standing = function (S) { return S.fight && S.fight.pw && S.fight.pw.tenYears ? [] : standing0(S); };   // Ten Years in Four: they have happened already
    const stand0 = stand; stand = function (S) { R.stand(S, stand0); };
    const settle0 = settle; settle = function (S) { const T = S.fight.turn; settle0(S); if (!S.fight.done) R.settled(S, T); };
    const next0 = nextRound; nextRound = function (S) { R.next(S, S.fight.turn); next0(S); }; } }
// ==== EXPANSION 5G end ====
const api = { lateOf, inText, lifted: (S, c) => lifted(S, c), lend, ahead, forecast, /* EXPANSION 4F */ law, tools, toolWhy, useTool, TOOLS, veiled, unveil, freeze, spoilBlowAt, /* EXPANSION 3A */ planOf, spoilAt, RULES, CARDS, FOES, OPS, ASK, COUNT, use, rand, pick, shuffle, def, mods, text, parts, now, grows, breaksAt, windsUp, ranged, strikes, defends, foeStrikes, cost, num, test, hits, foeHit, foeAttacks, known, atHand, mind, planOf, planCards, cardsAt, MIND, prepared, lit, begin, play, choose, nerve, refusal, preview, previewPlay, endRound, yieldNow, foresee, clone, has };
// ---- the entrances: what the screen, the bots and the tests call. Each is the function above, and after a step the words are chosen (voice
// lines). Inside this file the plain functions are used, so a look ahead on a copy (preview) says nothing.
{ const steps = { play, choose, nerve, endRound, yieldNow, letGo, block, release, friendPlay, useTool /* EXPANSION 3A */ };
  for (const k of Object.keys(steps)) api[k] = function (S) { const b = voiceBefore(S), r = steps[k].apply(null, arguments); if (r) voiceAfter(S, b); return r; };
  api.begin = function (S) { const F = begin.apply(null, arguments); voiceStart(S); return F; };
  api.use = function (c) { if (c && c.voices) Object.assign(VOICES, c.voices); for (const t of Object.values((c && c.marks) || {})) if (t.on || t.late || t.save) MARKS[t.id] = t; /* HALLMARKS */ return use.apply(null, arguments); };
  Object.assign(api, { VOICES, flight, blocks, brokenNow, temperOf, dulled, halfUp, foeFx, DULL, counterNow, TEMPERS }); }   // a broken enemy
Object.assign(api, { friendNo });   // EXPANSION 3O (added line)
Object.assign(api, { standing, stand, stance, falters, until, faltered });   // Stance, Falters, Stays
Object.assign(api, { kinLines, voiceMix, voiceKey, voiceSaid, voiceFill, voicePick, voxOf });   // EXPANSION 3V (added line): for the lines outside of a fight (voice-road.js)
Object.assign(api, { field, releasable, previewRelease, isRipe, ripeAt, allyOf, fieldDeeds });   // Rites and allies (release is among the entrances)
// ==== EXPANSION 3C begin ====
Object.assign(api, { offer, pickOffer, oddity }); { const go = goThrough; api.goThrough = function (S) { return go(S); }; }
// ==== EXPANSION 3C end ====
Object.assign(api, { bonesOf, bonesFor, boneWhy, previewPick, bonesIs: kbIs, useBone(S) { const b = voiceBefore(S), r = useBone.apply(null, arguments); if (r) voiceAfter(S, b); return r; } });   // EXPANSION 5c (added line): The Bones
Object.assign(api, { foeNotes, covered: uCovered });   // EXPANSION 3B: what the screen says of an enemy's own rule, and whether a card in your hand is covered
// ==== WOLFSKIN begin ====
Object.assign(api, { formOf, previewChange, changeWhy, changeCost, wsPrice, wsChanges, wsWolf, change(S) { const b = voiceBefore(S), r = changeForm(S); if (r) voiceAfter(S, b); return r; }, otherOf: c => { const K = CARDS[typeof c === 'string' ? c : c.id]; return K && K.other ? { id: K.other, up: !!(c && c.up) } : null; }, humanId: id => CARDS[id] && CARDS[id].side === 'wolf' ? CARDS[id].other : id });
// ==== WOLFSKIN end ====
Object.assign(api, { marksNow });   // HALLMARKS (added line)
// ==== EXPANSION 5b begin ====
Object.assign(api, { kettleOf, previewPour, pourWhy, pourCost, stCard, KETTLE: RULES.kettle, pour(S) { const b = voiceBefore(S), r = pour(S); if (r) voiceAfter(S, b); return r; } });
// ==== EXPANSION 5b end ====
Object.assign(api, { foeForm, wfYours, wfOwed });   // WOLFSKIN B (added line): the form of the enemy, for the plate at its name
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Fight = api;
})(typeof self !== 'undefined' ? self : this);
