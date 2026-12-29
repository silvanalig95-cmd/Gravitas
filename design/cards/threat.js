// Gravitas — the balance figures for the enemies in foes.js. Run: node design/cards/threat.js [--fights 60] [--md] [enemy ids...]
// It loads the fight engine and lets two kinds of player meet every enemy at three levels: 0, 4 and 8 for an enemy met from the start,
// 3, 5 and 8 for one first met in the middle of a run, 7, 8 and 9 for a late one (`from` in foes.js). It prints:
//   shown   the damage the enemy shows in a round, average and worst (before Guard)
//   r14 r20 r28   rounds a deck dealing exactly 14, 20 or 28 a round in two blows needs to finish it, through its Guard, Armour, healing and Counter
//   lost½   Body lost by that flat dealer (the one matched to the level) if it blocks half of everything shown, and that as a share of a reference Body
//   bot     a greedy player with the reference deck for the level (four decks: levels 0 to 2, 3 and 4, 5 and 6, 7 and on): fights won, rounds,
//           share of Body lost, burdens kept for good a fight (Wounds mostly)
//   flags   where the enemy falls outside the band for its role (BUDGET in foes.js): LOW HIGH SHORT LONG DEADLY SPIKE. A flag the enemy's
//           entry accepts, with its reason in `accept`, is printed small.
// The reference decks are small cards of this file's own, so the figures do not move when the player's cards change.
// The enemies do hold some of the player's cards (SHARED in foes.js): those are read from cards.js, so a change there moves these figures.
'use strict';
const path = require('path');
const X = require(path.join(__dirname, '../../play/game/fight.js')), D = require('./foes.js');
// the player's cards that enemy decks hold come from cards.js; what it lacks (the burdens) from the stand-ins in foes.js
let real = {}; try { real = require('./cards.js').CARDS || {}; } catch (e) { real = {}; }
const shared = Object.assign({}, D.STANDINS); for (const [id, c] of Object.entries(real)) if (c.fx) shared[id] = c;
const R = (name, type, cost, fx, o) => Object.assign({ name, type, cost, tier: 0, school: 'ref', text: '', fx }, o);
const REF = { r_strike: R('Strike', 'attack', 1, [['hit', 7]]), r_lunge: R('Lunge', 'attack', 1, [['hit', 10]]), r_hew: R('Hew', 'attack', 2, [['hit', 18]]), r_quick: R('Jab', 'attack', 0, [['hit', 4]]), r_twin: R('Twin Cut', 'attack', 1, [['hit', 6, { times: 2 }]]),
  r_guard: R('Guard', 'guard', 1, [['guard', 7]]), r_parry: R('Parry', 'guard', 1, [['guard', 9]]), r_brace: R('Brace', 'guard', 0, [['guard', 4]]), r_hold: R('Hold Fast', 'guard', 2, [['guard', 16]]), r_hex: R('Hex', 'curse', 1, [['hex', 4]]),
  r_lunge2: R('Lunge+', 'attack', 1, [['hit', 13]]), r_hew2: R('Hew+', 'attack', 2, [['hit', 24]]), r_twin2: R('Twin Cut+', 'attack', 1, [['hit', 8, { times: 2 }]]), r_parry2: R('Parry+', 'guard', 1, [['guard', 12]]), r_brace2: R('Brace+', 'guard', 0, [['guard', 6]]), r_hold2: R('Hold Fast+', 'guard', 2, [['guard', 21]]), r_hex2: R('Hex+', 'curse', 1, [['hex', 6]]),
  r_flat14: R('Flat 14', 'attack', 0, [['hit', 7, { times: 2 }]]), r_flat20: R('Flat 20', 'attack', 0, [['hit', 10, { times: 2 }]]), r_flat28: R('Flat 28', 'attack', 0, [['hit', 14, { times: 2 }]]) };
X.use({ cards: Object.assign({}, shared, D.cards, REF), foes: D.foes });

const B = D.BUDGET || {};
const LEVELS = B.levels || [0, 4, 8];
// an enemy is measured at three levels, beginning where the places first let it be met (`from`)
const levelsOf = id => { const a = D.foes[id].from || 0; return a >= 7 ? [7, 8, 9] : a >= 3 ? [3, 5, 8] : LEVELS; };
const deckOf = l => Object.entries(l).flatMap(([id, n]) => Array(n).fill({ id }));
// the reference player of each part of a run: Body, attributes (2 points add 1 to every blow or Guard), deck
const PLAYERS = [
  { upTo: 2, name: 'early', band: 0, flat: 14, attr: {}, deck: deckOf({ r_strike: 4, r_guard: 4, r_lunge: 1, r_brace: 1 }) },
  { upTo: 4, name: 'mid', band: 1, flat: 20, attr: { might: 4, finesse: 4 }, deck: deckOf({ r_strike: 3, r_guard: 3, r_lunge: 2, r_parry: 2, r_hew: 1, r_quick: 2, r_brace: 1, r_hex: 1 }) },
  { upTo: 6, name: 'mid, later', band: 1, flat: 20, attr: { might: 5, finesse: 5, wits: 2 }, deck: deckOf({ r_strike: 2, r_guard: 2, r_lunge2: 2, r_parry: 1, r_parry2: 2, r_hew: 1, r_hew2: 1, r_quick: 2, r_twin: 1, r_brace: 1, r_hex: 1 }) },   // some cards upgraded
  { upTo: 99, name: 'late', band: 2, flat: 28, attr: { might: 6, finesse: 6, wits: 2 }, deck: deckOf({ r_strike: 1, r_lunge2: 3, r_parry: 1, r_parry2: 3, r_hew2: 2, r_hold2: 1, r_quick: 2, r_twin2: 2, r_brace2: 1, r_hex2: 2 }) }];   // most cards upgraded once
const playerAt = lvl => PLAYERS.find(p => lvl <= p.upTo), bodyAt = lvl => 26 + Math.round(1.75 * Math.min(8, lvl));   // 26 at level 0, 33 at 4, 40 from 8
// lost: the share of Body the bot may lose, early, mid and late. rounds, the least share of fights won, and the worst round as a share of the reference Body.
const BANDS = B.bands || { ordinary: { lost: [[4, 16], [6, 20], [8, 26]], rounds: [2.5, 5], win: [98, 97, 95], worst: .8 }, gatekeeper: { lost: [[6, 24], [10, 28], [12, 34]], rounds: [3, 6], win: [95, 95, 92], worst: .9 }, boss: { lost: [[22, 45], [25, 52], [28, 60]], rounds: [4, 9], win: [88, 85, 80], worst: 1.2 } };

const hash = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h | 0; };
// what the caller adds: cards that join from a level on, and what a place would give this enemy (`sim` in foes.js)
const termsFor = (id, lvl) => { const f = D.foes[id], t = Object.assign({}, f.sim); t.deck = (t.deck || []).concat((f.adds || []).filter(a => a[0] <= lvl).flatMap(a => Array(a[2] || 1).fill(a[1]))); return t; };
const runnable = id => { const f = D.foes[id], ids = f.deck.map(d => d[0]).concat((f.adds || []).map(a => a[1])); const seen = new Set(); const ok = c => { if (seen.has(c)) return true; seen.add(c); const K = X.CARDS[c]; return !!K && !!K.fx && (!K.wind || ok(K.wind)); }; return ids.every(ok); };
function start(id, lvl, body, attr, deck, seed) { const S = { seed, me: { body, max: body, nerve: 0, nerveMax: 0, coin: 30, attr: Object.assign({}, attr), kit: {}, deck: deck.map(c => ({ id: c.id })) } }; X.begin(S, id, lvl, termsFor(id, lvl)); return S; }
const answer = S => { const F = S.fight; if (!F.ask) return; const h = F.hand.slice().sort((a, b) => (X.def(a).type === 'burden' ? 0 : 1) - (X.def(b).type === 'burden' ? 0 : 1)); X.choose(S, h.slice(0, F.ask.n).map(c => c.uid)); };

// ---- the flat dealer: exactly P a round in two blows, and half of what is shown blocked
function flat(id, lvl, P, seed) { const S = start(id, lvl, 999, {}, Array(5).fill({ id: 'r_flat' + P }), seed); let shown = 0, worst = 0, rounds = 0, seen = 0;
  while (!S.fight.done && S.fight.round <= 25) { answer(S); const c = S.fight.hand.find(c => c.id === 'r_flat' + P); if (c) X.play(S, c.uid); if (S.fight.done) { rounds = S.fight.round; break; }
    const inc = X.preview(S).incoming; shown += inc; seen++; worst = Math.max(worst, inc); S.fight.me.guard = Math.floor(inc / 2); rounds = S.fight.round; X.endRound(S); }
  return { rounds: S.fight.done ? rounds : 26, lost: 999 - S.me.body, shown: shown / Math.max(1, seen), worst }; }

// ---- the bot: tries each card in hand on a copy, keeps the one that leaves the round looking best, stops when none helps
const W = { taken: 1.5, wound: 7, spoil: 10, hex: 1.6, kill: 500 };
function look(S) { const P = X.preview(S), F = S.fight, f = F.foe; if (F.done) return F.done === 'dead' ? -1e6 : W.kill * 2; if (P.end === 'dead') return -1e5; const isB = c => X.def(c).type === 'burden'; let v = -(f.body + f.guard * .3) - P.foeLoses + W.taken * (S.me.body - P.taken) - 8 * S.me.deck.filter(isB).length - 2.5 * (F.hand.filter(isB).length + F.draw.filter(isB).length + F.discard.filter(isB).length) - (P.wound ? W.wound : 0) + f.hex * W.hex * 3 + f.bleed * .8 + f.fear * .5;
  if (P.end === 'slain' || P.end === 'broke') v += W.kill; for (const c of f.shown) if (X.def(c).wind && c.gone) v += W.spoil; v += F.turn.effort * .05 + F.pw.edge * 6 + (F.pw.guard || 0) * 4 + F.nx.guard * .8 + F.nx.once * .6 + F.nx.effort * 5 + F.nx.draw * 2 - F.nx.cut * -1; return v; }
// Falters and Stays (play/game/EFFECTS.md). This bot looks one card ahead, and both ask for several cards before anything changes, so the way there
// is given a worth of its own: half of what the faltered attack would spare, by the share of the Health already taken, and half of what stopping a
// card that stays is worth, by the share of the cards already played. Both are 0 for an enemy that has neither.
const leans = S => { const F = S.fight; if (F.done) return 0; let v = 0; for (const c of F.foe.shown) { const K = X.def(c); if (c.gone) continue;
    if (K.falter && F.foe.lostNow < K.falter) { let full = 0; try { full = X.foeHit(S, c); } catch (e) { full = 0; } v += W.taken * (full - Math.floor(full / 2)) * .5 * F.foe.lostNow / K.falter; }
    if (K.until) { const u = X.until(S, c); v += W.spoil * .5 * u.have / u.need; } } return v; };
{ const look0 = look; look = S => look0(S) + leans(S); }
function bot(id, lvl, seed) { const P = playerAt(lvl), body = bodyAt(lvl), S = start(id, lvl, body, P.attr, P.deck, seed);
  while (!S.fight.done && S.fight.round <= 20) { for (let guardStop = 0; guardStop < 12 && !S.fight.done; guardStop++) { answer(S); let best = null, bv = look(S); const tried = new Set();
      for (const c of S.fight.hand) { if (tried.has(c.id) || X.refusal(S, c)) continue; tried.add(c.id); const T = X.clone(S); X.play(T, c.uid); const v = look(T); if (v > bv + 1e-9) { bv = v; best = c; } }
      if (!best) break; X.play(S, best.uid); }
    if (!S.fight.done) X.endRound(S); }
  const how = S.fight.done || 'timeout'; return { how, rounds: S.fight.round, lost: how === 'dead' ? body : Math.max(0, body - S.me.body), body, wounds: S.me.deck.filter(c => X.def(c).type === 'burden').length, coin: 30 - S.me.coin }; }

function measure(id, lvl, n) { const f = D.foes[id], P = playerAt(lvl), body = bodyAt(lvl), o = { id, lvl, role: f.role, foeBody: f.body[0] + f.body[1] * lvl, ref: body }; const avg = (l, k) => l.reduce((a, x) => a + x[k], 0) / l.length;
  for (const p of [14, 20, 28]) { const l = []; for (let i = 0; i < Math.max(12, n / 2); i++) l.push(flat(id, lvl, p, hash(id + lvl + 'f' + p + i))); o['r' + p] = avg(l, 'rounds'); if (p === P.flat) { o.shown = avg(l, 'shown'); o.worst = Math.max(...l.map(x => x.worst)); o.half = avg(l, 'lost'); } }
  const l = []; for (let i = 0; i < n; i++) l.push(bot(id, lvl, hash(id + lvl + 'b' + i))); o.win = 100 * l.filter(x => x.how === 'slain' || x.how === 'broke').length / n; o.dead = 100 * l.filter(x => x.how === 'dead').length / n; o.rounds = avg(l, 'rounds'); o.lost = 100 * avg(l, 'lost') / body; o.wounds = avg(l, 'wounds'); o.coin = avg(l, 'coin');
  const b0 = BANDS[f.role] || BANDS.ordinary, part = P.band, b = { lost: b0.lost[part], rounds: b0.rounds, win: b0.win[part], worst: b0.worst }, fl = []; if (o.lost < b.lost[0]) fl.push('LOW'); if (o.lost > b.lost[1]) fl.push('HIGH'); if (o.rounds < b.rounds[0]) fl.push('SHORT'); if (o.rounds > b.rounds[1]) fl.push('LONG'); if (o.win < b.win) fl.push('DEADLY'); if (o.worst > b.worst * body) fl.push('SPIKE');
  // a flag the enemy's entry accepts, with its reason in `accept`, is printed small: LOW and SHORT unless `acceptFlags` names others
  const ok = f.accept ? f.acceptFlags || ['LOW', 'SHORT'] : []; o.flags = fl.map(x => ok.includes(x) ? x.toLowerCase() + ' (accepted)' : x); return o; }

function table(opt) { opt = opt || {}; const n = opt.fights || 60, ids = (opt.ids && opt.ids.length ? opt.ids : Object.keys(D.foes)), rows = [], skipped = [];
  for (const id of ids) { if (!D.foes[id]) throw new Error('No such enemy: ' + id); if (!runnable(id)) { skipped.push(id); continue; } for (const lvl of levelsOf(id)) rows.push(measure(id, lvl, n)); } return { rows, skipped, n }; }
const f1 = x => x.toFixed(1), pad = (s, n) => String(s).padEnd(n), lpad = (s, n) => String(s).padStart(n);
function text(t) { const L = [`${pad('enemy', 18)}${pad('role', 11)}lvl Body | shown worst | r14  r20  r28 | lost½      | bot: won rounds lost  kept   | flags`];
  for (const r of t.rows) L.push(`${pad(r.id, 18)}${pad(r.role, 11)}${lpad(r.lvl, 2)} ${lpad(r.foeBody, 4)}  | ${lpad(f1(r.shown), 5)} ${lpad(r.worst, 5)} | ${lpad(f1(r.r14), 4)} ${lpad(f1(r.r20), 4)} ${lpad(f1(r.r28), 4)} | ${lpad(f1(r.half), 5)} ${lpad(Math.round(100 * r.half / r.ref), 3)}% | ${lpad(Math.round(r.win), 7)}% ${lpad(f1(r.rounds), 5)} ${lpad(Math.round(r.lost), 4)}% ${lpad(f1(r.wounds), 5)}  | ${r.flags.join(' ')}`);
  const fl = t.rows.filter(r => r.flags.some(x => x === x.toUpperCase())); L.push('', `${t.rows.length} rows, ${t.n} bot fights each. Outside its band: ${fl.length} rows (${[...new Set(fl.map(r => r.id))].join(', ') || 'none'}).`, `Not run, for want of an fx on some card: ${t.skipped.length} (${t.skipped.join(', ') || 'none'}).`); return L.join('\n'); }
function markdown(t) { const L = ['| Enemy | Role | Level | Body | Shown a round | Worst round | Rounds at 14 / 20 / 28 | Lost, blocking half | Bot: won | Rounds | Body lost | Burdens kept | Flags |', '|---|---|---|---|---|---|---|---|---|---|---|---|---|'];
  for (const r of t.rows) L.push(`| ${D.foes[r.id].name} | ${r.role} | ${r.lvl} | ${r.foeBody} | ${f1(r.shown)} | ${r.worst} | ${f1(r.r14)} / ${f1(r.r20)} / ${f1(r.r28)} | ${f1(r.half)} (${Math.round(100 * r.half / r.ref)}%) | ${Math.round(r.win)}% | ${f1(r.rounds)} | ${Math.round(r.lost)}% | ${f1(r.wounds)} | ${r.flags.join(', ')} |`); return L.join('\n'); }

const api = { table, text, markdown, measure, BANDS, PLAYERS, LEVELS, levelsOf, bodyAt };
if (require.main === module) { const a = process.argv.slice(2), i = a.indexOf('--fights'), n = i >= 0 ? +a[i + 1] : 60, ids = a.filter((x, j) => !x.startsWith('--') && (i < 0 || j !== i + 1)), t = table({ fights: n, ids }); console.log(a.includes('--md') ? markdown(t) : text(t)); }
module.exports = api;
