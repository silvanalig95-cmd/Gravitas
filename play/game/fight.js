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
// Every number a card prints, as it stands now, with what changes it: [{ k, base, value, usual, grows, parts: [{ from, n, key?, of? }] }].
// from: might finesse wits presence (2 points give 1; `of` is the attribute), gear, edge (this round and this fight), chain, weak, level (an enemy's strength), grow (`key` says what is counted), falter, broken (half of an enemy's number).
// `usual` is what the number is without anything that came and will go in this fight: a page marks a number that differs from it.
// A number that grows by a count (`grows`: the count's name) is listed even where the words print it plainly; `now` lists just those.
function worth(S, who, c, K, k, n, g, whole) { const F = S && S.fight && S.fight.turn ? S.fight : null, p = [], add = (from, x, more) => { if (x) p.push(Object.assign({ from, n: x }, more)); }; let usual = n;
  if (who === 'foe') { const f = F && F.foe, D = f && FOES[f.id]; if (k === 'a' && f) { const lvl = (D && D.grow != null ? D.grow : 1) * (f.lvl || 0) + ((F.terms && F.terms.extraHit) || 0), own = lvl + (f.hitMod || 0); add('level', own); usual += own; add('edge', f.bonus - lvl); add('weak', -(f.weak > 0 && !f.natures.includes('mindless') ? f.weakBy : 0)); } }
  else { const me = (S && S.me) || {}, at = me.attr || {}, kit = me.kit || {}, attr = (id, more) => { add(id, half(at[id]), { of: at[id] || 0 }); add('gear', more || 0); usual += half(at[id]) + (more || 0); };
    if (K.type === 'companion' && !'hfn'.includes(k)) attr('presence', kit.comp); else if (k === 'a') attr('might', kit.atk); else if (k === 'g') attr('finesse', kit.grd); else if (k === 'h') attr('wits', kit.hex); else if (k === 'f' || (k === 'c' && !g)) attr('presence', k === 'c' ? kit.comp : 0);
    if (k === 'a' && F) { add('edge', F.turn.edge + F.pw.edge); add('chain', (F.pw.chain || 0) * F.turn.attacks); add('weak', -(F.me.weak > 0 ? F.me.weakBy : 0)); } }
  const grown = g && F ? num(S, g, who, c) - g[0] : 0; add('grow', grown, { key: g && g[1] });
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
  const plain = who === 'foe' && dulled(S) ? dullText(def(card), card.stood) : voice(def(card), who), words = plain.replace(NUMBER, () => { const x = P[i++], cut = x.grows ? x.parts.filter(p => p.from === 'broken').reduce((t, p) => t + p.n, 0) : 0, v = Math.max(0, x.value - cut - x.grown); return show(v, who === 'foe' ? x.usual : x.base); });
  if (who === 'foe' && def(card).spoil && S && S.fight) return words.replace(/(\*\*Spoil\*\*) \[\d+\]/, `$1 [${spoilAt(S, card)}]`);
  const N = now(card, S, who); return N.length ? `${words} Now: ${N.map(x => { const cut = x.parts.filter(p => p.from === 'broken').reduce((t, p) => t + p.n, 0); return cut ? show(x.value, x.value + 1) : show(x.value, Math.max(0, x.value - x.grown)); }).join(' and ')}.` : words; }

// ---- counting and asking ----
const inHand = (S, f) => S.fight.hand.filter(c => f(def(c), c)).length;
const deckCount = (S, id) => S.me.deck.filter(c => c.id === id).length;
const COUNT = {
  wounds: S => deckCount(S, 'wound'), woundsHand: S => inHand(S, (K, c) => c.id === 'wound'), burdensHand: S => inHand(S, K => K.type === 'burden'), dreadHand: S => inHand(S, (K, c) => c.id === 'dread'),
  burdens: S => S.me.deck.filter(c => def(c).type === 'burden').length, oaths: S => S.me.deck.filter(c => has(def(c), 'oath')).length, companionsHand: S => inHand(S, K => K.type === 'companion'),
  attacks: S => S.fight.turn.attacks, played: S => S.fight.turn.played, litany: S => S.fight.litany, nerve: S => S.me.nerve, missing: S => S.me.max - S.me.body, round: S => S.fight.round, gone: S => S.fight.round - 1,
  guard: (S, a) => side(S, a).guard, theirGuard: (S, a) => side(S, other(a)).guard, theirHex: (S, a) => side(S, other(a)).hex, theirBleed: (S, a) => side(S, other(a)).bleed, theirFear: S => S.fight.foe.fear,
  reached: S => S.fight.turn.reached, held: (S, a, c) => (c && c.held) || 0, rage: S => S.fight.foe.rage, men: S => S.fight.foe.band ? Math.ceil(Math.max(0, S.fight.foe.body) / S.fight.foe.band) : 1, coin: S => S.me.coin,
  // the Effort a card was paid (before it is played: what it would cost now); the different cards of this enemy that are Known; the kinds of enemy slain in this run, less the enemies that broke
  paid: (S, a, c) => c ? (c.paid != null ? c.paid : cost(S, c) || 0) : 0, known: S => new Set(S.fight.knew || []).size, notches: S => Math.max(0, Object.keys(S.slain || {}).length - (S.letgo || 0)) };
function num(S, n, a, card) { if (typeof n === 'number') return n; const [base, key, k, max] = n; let x = COUNT[key](S, a, card) * (k == null ? 1 : k); if (max != null) x = Math.min(max, x); return base + Math.floor(x); }
const hits = c => { const go = l => (l || []).some(e => e[0] === 'hit' || (FORKS.has(e[0]) && (go(e[2]) || go(e[3])))); return go(def(c).fx); };
// Whether an enemy's card does something of one kind (`op`) as the round stands: its conditions are asked now, before any of the enemy's cards happens.
// Of an even chance either half counts, because nobody knows yet which one comes. `sure` looks at the half that will come: only the rules ask that, never a page.
function does(S, c, op, sure) { const peek = p => { const T = { seed: S.seed }; return rand(T) < p; }, go = l => (l || []).some(e => e[0] === op || (e[0] === 'if' && go(test(S, e[1], 'foe') ? e[2] : e[3])) || (e[0] === 'chance' && (sure ? go(peek(e[1]) ? e[2] : e[3]) : go(e[2]) || go(e[3])))); return go(def(c).fx); }
// `hits` asks whether a card holds an attack at all; `strikes` whether it attacks this round as things stand
const strikes = (S, c, sure) => hits(c) && does(S, c, 'hit', sure);
// Ranged: an attack from out of reach. Guard stops it like any other, but nothing of yours answers it: cards and powers that ask whether the
// enemy attacks read a Ranged attack as none. The enemy is still attacking, so it is not Open.
const ranged = c => !!def(c).ranged;
const foeAttacks = S => !S.fight.foe.stalled && S.fight.foe.shown.some(c => !c.gone && strikes(S, c));
const foeStrikes = S => !S.fight.foe.stalled && S.fight.foe.shown.some(c => !c.gone && !ranged(c) && strikes(S, c));
const ASK = {
  foeAttacks: foeStrikes, foeIdle: S => !!S.fight.pw.open || !foeAttacks(S), foeWeak: S => S.fight.foe.weak > 0, foeWinding: S => !!S.fight.foe.shown.find(c => def(c).wind && !c.gone), foeNoGuard: S => S.fight.foe.guard <= 0, foeHalf: S => S.fight.foe.body <= S.fight.foe.max / 2, foeBleeding: S => S.fight.foe.bleed > 0,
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
  spoil(S) { S.fight.foe.shown.forEach(k => { if (def(k).wind) spoil(S, k); }); }, stall(S) { const f = S.fight.foe; if (f.natures.includes('mindless')) return say(S, 'immune', { what: 'stall' }); f.stalled = true; say(S, 'stall', {}); },
  burden(S, a, c, id, lasting) { give(S, id, lasting); }, toss(S, a, c, id) { const F = S.fight, i = F.hand.findIndex(k => k.id === id); if (i < 0) return; F.spent.push(F.hand.splice(i, 1)[0]); say(S, 'gone', { id }); },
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
function run(S, a, c, fx) { for (const e0 of fx || []) { if (S.fight.done) return; const e = a === 'foe' && dulled(S) ? dullFx(S, c, e0) : e0, f = OPS[e[0]]; if (!f) throw new Error(`Unknown effect ${e[0]} on ${c.id}`); f(S, a, c, ...e.slice(1)); } }

// ---- terms: what the law of the place changes about one fight. Every field is optional. ----
// hand, keepHand (nothing is thrown down, 8 at most), startHand [ids], maxPlays, roundGuard, guard (yours at the start), allyHits (while you are at half Body or more), piles (the deck as the last fight left it),
// body, max, hex, fear (the enemy as you left it), extraBody, extraHit, breakMore, noBreak, noYield, foeGuard, foeHeal (while above half), curseHeals, deck [ids it holds as well], idle (rounds it only guards), leaveAfter, wounds (Health it lost before), hidden, foresee, ring
const term = (S, k, d) => { const t = S.fight.terms; return t && t[k] != null ? t[k] : d; };
const ATTR = ['might', 'finesse', 'wits', 'will', 'presence'];
// the piles of an unbroken march, brought in line with a deck that may have changed since
function lay(S, piles) { const F = S.fight, left = S.me.deck.map(c => Object.assign({ id: c.id, up: c.up, hold: c.hold }, c.ed ? { ed: c.ed } : null)), out = { draw: [], discard: [], spent: [] };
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
function check(S) { const F = S.fight, f = F.foe; if (F.done) return; if (S.me.body <= 0) return finish(S, 'dead'); if (f.body <= 0) return finish(S, 'slain'); const low = fallen(f) === 'broke';
  if (low && !f.broke) { f.broke = F.round; f.brokeOnce = f.brokeOnce || F.round; if (temperOf(f) !== 'stand') setNext(f, []); say(S, 'breaks', { temper: temperOf(f) }); } else if (!low && f.broke) { f.broke = 0; f.brokeAt = 0; say(S, 'steady', {}); } }
function close(S) { const F = S.fight; F.closing = true; F.turn.odds = (flight(S) || {}).chance || 0; check(S); if (!F.done) settle(S); }
function finish(S, how) { const F = S.fight; F.done = how; say(S, 'end', { how }); if ((how === 'slain' || how === 'broke') && F.pw.ledger && F.paid) { const n = Math.min(F.paid, S.me.max - S.me.body); S.me.body += n; say(S, 'heal', { who: 'me', n }); } if (F.attr0) S.me.attr = F.attr0; if (how === 'slain') (S.slain = S.slain || {})[F.foe.id] = true; else if (how === 'broke') S.letgo = (S.letgo || 0) + 1; if (how === 'broke' && F.pw.tell) S.tale = Math.floor(F.foe.fear * F.pw.tell); if (how !== 'dead' && how !== 'left') { S.met = S.met || {}; S.met[F.foe.id] = true; } }

// ---- your cards ----
function give(S, id, lasting) { const F = S.fight; if (lasting) S.me.deck.push({ id }); F.discard.push({ uid: F.uid++, id }); say(S, 'burden', { id, lasting: !!lasting }); }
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
  if (K.wind) prepare(f, K.wind); if (term(S, 'exchange')) return; if (K.counter) f.counter += K.counter; const G = (K.fx || []).filter(e => e[0] === 'guard'); if (G.length && !dulled(S)) c.stood = true; run(S, 'foe', c, G); }   // stood: its Guard stands whole, also if the enemy breaks later in the round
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
  drawnWind: S => S.fight.foe.shown.some(c => !c.gone && !!def(c).wind), youLostLast: S => S.fight.was.lost > 0, youHexed: S => S.fight.me.hex > 0, youCoin: S => S.me.coin > 0, youLong: S => S.fight.was.played >= RULES.longTurn };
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
const planOf = id => RULES.plans && (FOES[id] || {}).script || null;   // the enemy's plan, where it has one (see THE PLAN OF AN ENEMY below). It then draws nothing, chooses nothing, and has no cards at hand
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
function begin(S, id, lvl, terms) { if (RULES.exchange) terms = Object.assign({}, terms, { exchange: true }); const D = FOES[id]; if (!D) throw new Error('No such enemy: ' + id); lvl = lvl || 0; const b = Math.round((D.body[0] + D.body[1] * lvl) * (planOf(id) ? byLevel(planOf(id).tough, planLevel(id, lvl, (terms || {}).pace), 1) : 1)) + S.me.deck.reduce((t, c) => t + (def(c).foeHealth || 0), 0), told = (D.natures || []).some(n => n === 'dead' || n === 'fearless') ? 0 : S.tale || 0, plan = planOf(id), list = plan ? planCards(id, lvl, (terms || {}).pace) : D.deck.flatMap(([c, n]) => Array(n || 1).fill(c)); if (!plan) for (const [at, c, n] of D.adds || []) if (lvl >= at && CARDS[c]) list.push(...Array(n || 1).fill(c));   // cards that join its deck from a level on
  const T = terms || {}; if (T.extraBody && T.body == null) T.max = T.body = b + T.extraBody; if (T.deck) list.push(...T.deck);
  const F = S.fight = { heavies: 0, me: { guard: T.guard || 0, keep: false, hex: 0, bleed: 0, weak: 0, weakBy: RULES.weak }, round: 0, turn: null, nx: { effort: 0, draw: 0, guard: 0, once: 0, cut: 0, toll: 0 }, pw: { edge: 0 }, was: { lost: 0, attacked: false, played: 0 }, doom: [], litany: 0, guardPlayed: 0,
    draw: [], hand: [], discard: [], spent: [], ev: [], done: null, ask: null, uid: 1, terms: terms || null,
    foe: { id, lvl, name: D.name, body: T.body != null ? T.body : b, max: T.max || b, guard: 0, hex: T.hex || 0, bleed: 0, fear: (T.fear || 0) + told, weak: 0, weakBy: RULES.weak, armour: D.armour || 0, natures: D.natures || [], band: D.band ? Math.ceil(b / D.band) : 0, plural: !!(D.plural || D.band), breakAt: T.noBreak ? 0 : Math.round((D.breakAt || 0) * b / Math.max(1, D.body[0])) + (D.breakAt || T.breakMore ? T.breakMore || 0 : 0), pace: plan ? planMore(id, lvl, (terms || {}).pace) : (D.pace || 1) + (D.paceAt && lvl >= D.paceAt ? 1 : 0), bonus: (D.grow == null ? 1 : D.grow) * lvl + (T.extraHit || 0), hitMod: (plan ? byLevel(plan.hit, planLevel(id, lvl, (terms || {}).pace), 0) : hitModAt(D, lvl)) + (T.exchange ? byLevel(RULES.exchangeHit, lvl, 0) : 0), rage: 0, counter: 0, stalled: false, lostNow: 0, lostLast: 0, turnOf: 0, landed: 0, next: null, also: [], shown: [], showed: [], list, draw: [], discard: [], seed: Math.floor(rand(S) * 2147483647) } };
  F.luck = (Math.imul(F.foe.seed ^ 0x5bd1e995, 0x2c1b3c6d) >>> 0) / 4294967296;   // the lot of this fight, from 0 to 1: whether the enemy carries its trophy (run.js, trophyOf). Cast as the fight begins, so that the screen can say it
  F.foe.draw = shuffle(F.foe, list.map(c => ({ uid: F.uid++, id: c }))); if (D.opens) { const i = F.foe.draw.findIndex(c => c.id === D.opens); if (i >= 0) F.foe.draw.push(F.foe.draw.splice(i, 1)[0]); }
  if (T.wounds) { const f = F.foe; f.body = Math.max(Math.ceil(f.max * .3), breaksAt(f) + 1, f.body - T.wounds); }   // the Hunt of the Gauntlet: never so many wounds that the fight is over before it begins
  if (T.piles) Object.assign(F, lay(S, T.piles)); else { F.draw = shuffle(S, S.me.deck.map(c => Object.assign({ uid: F.uid++, id: c.id, up: c.up, hold: c.hold }, c.ed ? { ed: c.ed } : null))); for (const c of F.draw.filter(c => has(def(c), 'opening'))) { F.draw.splice(F.draw.indexOf(c), 1); F.hand.push(c); } }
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
function foeCard(S, c) { const F = S.fight, f = F.foe, K = def(c), hit = strikes(S, c, true), whole = term(S, 'exchange'); c.acted = true; if (whole && K.counter) f.counter += K.counter; say(S, 'foeplay', { id: c.id, uid: c.uid }); if (hit && !ranged(c)) F.turn.struck = true; if (f.bleed && hit) { lose(S, 'foe', f.bleed, 'bleed'); f.bleed = F.turn.salt ? f.bleed : Math.max(half(f.bleed), F.pw.bleedBy ? f.bleed - F.pw.bleedBy : 0); check(S); if (F.done) return; }
  if (hit && !ranged(c) && F.pw.caltrops) { lose(S, 'foe', F.pw.caltrops, 'caltrops'); check(S); if (F.done) return; } run(S, 'foe', c, whole ? K.fx : (K.fx || []).filter(e => e[0] !== 'guard')); }
// everything that happens when the round ends, up to the next one
function settle(S) { const F = S.fight, f = F.foe; stand(S); if (F.done) return; for (const c of F.hand.slice()) if (def(c).unplayed) for (let i = 0; i < (F.pw.still ? 2 : 1) && !F.done; i++) run(S, 'me', c, def(c).unplayed);
  if (!f.stalled) for (const c of f.shown) { if (F.done) return; if (!c.gone && !c.acted) foeCard(S, c); } const attacked = !!F.turn.struck;
  if (F.done) return; if (F.turn.lost >= (F.pw.scar || RULES.woundAt) && !F.turn.noWound) give(S, 'wound', true);
  for (let i = 0; f.hex && i < (F.pw.hexTwice ? 2 : 1); i++) { lose(S, 'foe', f.hex, 'hex'); check(S); if (F.done) return; } if (F.me.hex) { lose(S, 'me', F.me.hex, 'hex'); F.me.hex = Math.max(0, F.me.hex - 1); check(S); if (F.done) return; }
  for (const d of F.doom.filter(d => d.at <= F.round)) { lose(S, d.on, d.on === 'me' && !d.half ? dull(S, 'foe', d.n) : d.n, 'doom'); check(S); if (F.done) return; } F.doom = F.doom.filter(d => d.at > F.round);
  if (F.pw.punish && attacked && !F.turn.lost) { lose(S, 'foe', F.pw.punish, 'punish'); if (F.pw.punishWeak) { f.weak = Math.max(f.weak, 2); f.weakBy = RULES.weak + mods(S.me).h; } check(S); if (F.done) return; }
  if (term(S, 'allyHits') && S.me.body >= S.me.max / 2) { lose(S, 'foe', term(S, 'allyHits'), 'line'); check(S); if (F.done) return; } if (term(S, 'foeHeal') && f.body > f.max / 2) { f.body = Math.min(f.max, f.body + term(S, 'foeHeal')); check(S); } F.was = { lost: F.turn.lost, attacked, played: F.turn.played }; }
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
function preview(S) { const C = clone(S), F = C.fight; if (F.done) return null; F.ev = []; const b = C.me.body, fb = F.foe.body; close(C); let shown = 0; for (const e of F.ev) if (e.t === 'hit' && e.who === 'foe') shown += e.n; return { incoming: shown, hits: F.ev.filter(e => e.t === 'hit' && e.who === 'foe').map(e => ({ card: e.card, uid: e.uid, n: e.n, guard: e.guard, ally: e.ally || 0, health: e.body })), taken: b - C.me.body, foeLoses: fb - F.foe.body, wound: F.ev.some(e => e.t === 'burden' && e.id === 'wound'), end: F.done, field: fieldFate(S, C) }; }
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
RULES.flight = { base: { coward: 75, order: 55, bolts: 85, bargains: 40 }, rise: { coward: 15, order: 25, bolts: 15, bargains: 15 }, fear: 2, fearMost: 20, lost: 1, bleed: 2, bleedMost: 16, stalled: 25, block: 20, cost: 1, least: 5, most: 95 };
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
function voiceFill(S, t, foe) { const m = /^\{([\w-]+)\} /.exec(t); if (m && m[1] === 'he') { if (((VOICES.more || {}).notHe || []).includes(foe)) return null; t = t.slice(m[0].length); } else if (m && m[1] !== 'name') { if (!(S.me.followers || []).includes(m[1])) return null; t = t.slice(m[0].length); } if (!t.includes('{name}')) return t; const n = ((VOICES.more || {}).names || {})[foe]; return n ? t.replace(/\{name\}/g, n) : null; }
const heroLines = (S, occ, foe) => { const M = ((VOICES.more || {}).heroes || {})[S.me.hero] || {}; return occ === 'to' ? (M.to || {})[foe] || [] : ((VOICES.heroes[S.me.hero] || {})[occ] || []).concat((M.fight || {})[occ] || []); };
// the lines one side has left for an occasion, as [as written, as said]: its own first, then (for an ordinary enemy) the pool of its nature
function voiceLines(S, who, occ) { const F = S.fight, V = F.voice, id = F.foe.id, late = S.vox ? S.vox.said : [], free = l => (l || []).filter(t => !late.includes(voiceKey(t))).map(t => [t, voiceFill(S, t, id)]).filter(x => x[1] && !V.used.includes(x[1])); if (who === 'me') return free(heroLines(S, occ, id));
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
  voiceFirst(S, voiceOwn(D) || voiceMix(F.voice.seed, 101) % 4 ? foe.concat(me) : me.concat(foe)); if (F.voice.now && F.voice.now.why === 'spared') delete X.let[f.id]; for (const who of ['me', 'foe']) if (F.voice.last[who] < 0) F.voice.last[who] = F.round - 1; }   // whoever did not open may speak from the second round on
// what you say to what the enemy has just said. n: the line that stood before this step
function voiceReply(S, n) { const V = S.fight.voice, D = FOES[S.fight.foe.id] || {}, nat = (D.voice || {}).nature, words = spoken(n.text); if (n.who !== 'foe') return false;
  if (n.why === 'start' || n.why === 'again' || n.why === 'known' || n.why === 'spared') { if (n.why === 'again' && speak(S, 'me', 'again')) return true; if (heroLadder(S).filter(o => o !== 'start').some(o => speak(S, 'me', o))) return true; return words && nat === 'living' && voiceMix(V.seed, 307) % 5 < 2 && speak(S, 'me', 'answer'); }
  return words && nat === 'living' && (n.why === 'low' || n.why === 'blow') && voiceMix(V.seed, 311 + V.n) % 3 === 0 && speak(S, 'me', 'retort'); }
// after a step of yours. b: what stood before it (voiceBefore).
function voiceAfter(S, b) { const F = S.fight, V = F && F.voice; if (!V || !b) return; const D = FOES[F.foe.id] || {}, f = F.foe, m = S.me, mine = !voiceOwn(D) && voiceMix(V.seed, 211 + V.n) % 4 === 0, begs = (D.voice || {}).nature === 'living';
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
{ const give0 = give; give = function (S, id, lasting) { if (lasting && id === 'wound' && S.me.deck.some(k => def(k).noWound)) { OPS.maxHealth(S, 'me', null, -def(S.me.deck.find(k => def(k).noWound)).noWound); return say(S, 'stone', {}); } return give0(S, id, lasting); }; }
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

const api = { planOf, spoilAt, RULES, CARDS, FOES, OPS, ASK, COUNT, use, rand, pick, shuffle, def, mods, text, parts, now, grows, breaksAt, ranged, strikes, defends, foeStrikes, cost, num, test, hits, foeHit, foeAttacks, known, atHand, mind, planOf, planCards, cardsAt, MIND, prepared, lit, begin, play, choose, nerve, refusal, preview, previewPlay, endRound, yieldNow, foresee, clone, has };
// ---- the entrances: what the screen, the bots and the tests call. Each is the function above, and after a step the words are chosen (voice
// lines). Inside this file the plain functions are used, so a look ahead on a copy (preview) says nothing.
{ const steps = { play, choose, nerve, endRound, yieldNow, letGo, block, release, friendPlay };
  for (const k of Object.keys(steps)) api[k] = function (S) { const b = voiceBefore(S), r = steps[k].apply(null, arguments); if (r) voiceAfter(S, b); return r; };
  api.begin = function (S) { const F = begin.apply(null, arguments); voiceStart(S); return F; };
  api.use = function (c) { if (c && c.voices) Object.assign(VOICES, c.voices); return use.apply(null, arguments); };
  Object.assign(api, { VOICES, flight, blocks, brokenNow, temperOf, dulled, halfUp, foeFx, DULL, counterNow, TEMPERS }); }   // a broken enemy
Object.assign(api, { friendNo });   // EXPANSION 3O (added line)
Object.assign(api, { standing, stand, stance, falters, until, faltered });   // Stance, Falters, Stays
Object.assign(api, { voiceMix, voiceKey, voiceSaid, voiceFill, voicePick, voxOf });   // EXPANSION 3V (added line): for the lines outside of a fight (voice-road.js)
Object.assign(api, { field, releasable, previewRelease, isRipe, ripeAt, allyOf, fieldDeeds });   // Rites and allies (release is among the entrances)
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Fight = api;
})(typeof self !== 'undefined' ? self : this);
