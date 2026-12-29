// Gravitas — a trial engine for the nature school (NATURE.md). A design tool: the game does not load it and it changes no file.
// It reads play/game/fight.js as text, adds the block of engine-next.js (Ally, Ground and the rest) and then the block below, in memory,
// and hands back the same api. check-nature.js plays the duels with it. The block below is also the list of what fight.js would need.
// Three cores were tried and all three are here, so that the comparison in NATURE.md can be run again:
//   RITE    the one that was chosen: a card that stays beside you, gathers, and is loosed or broken
//   CALLED  a card that is paid for now and comes at the start of the next round
//   SIGN    one of three signs shows each round, and cards have a better line under their sign
'use strict';
const fs = require('fs'), path = require('path'), Module = require('module'), { execFileSync } = require('child_process');
// The game's engine and data are being worked on while this proposal is written, and engine-next.js no longer fits the fight.js of the working tree
// (fight.js now has a field of its own called `line`, and Stance, Falters and Stays of its own). So this tool reads the files it stands on as they were
// in one commit, with `git show`, which changes nothing. Every figure in NATURE.md is from that commit. `live` reads the working tree instead.
const PIN = '9a26cc8de18856cf5696949c3db1e10eb78419f8', ROOT = path.join(__dirname, '../../..'), FIGHT = 'play/game/fight.js';
let told = false;
function source(rel, live) { const file = path.join(ROOT, rel); if (live) return fs.readFileSync(file, 'utf8');
  try { return execFileSync('git', ['show', PIN + ':' + rel], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] }); }
  catch (e) { if (!told) { told = true; console.error(`Commit ${PIN.slice(0, 7)} cannot be read with git, so the files of the working tree are used. The figures may differ from NATURE.md.`); } return fs.readFileSync(file, 'utf8'); } }
// a file of the repository as a module, from the pinned commit
function pinned(rel, live) { const file = path.join(ROOT, rel), m = new Module(file + '#pin', null); m.filename = file; m.paths = Module._nodeModulePaths(path.dirname(file)); m._compile(source(rel, live), file); return m.exports; }

const ADD = String.raw`
// ==== RITE: one card that stays beside you. When you end the round, before the enemy's cards, it does its "each" line. It counts the rounds
// it has stood, and is Ripe when the count reaches the number on its card (ripeAt). If an attack of the enemy took Health from you in a round,
// it is broken instead: it ends, and nothing is loosed. Health an Ally lost is not yours, so a beast in front keeps the Rite standing.
// Loose: the Rite ends and its "loosed" line runs, or its "ripe" line if it is Ripe. You may loose your Rite at any time in your turn, at no cost
// (api.looseNow: the one thing here that is no card), some cards loose it, and a new Rite looses the old one.
// S.nature holds the switches of the trial: { breakAt, mode: 'scatter' | 'still', replace: 'replaced', fewer, signs, callBreak }.
const NAT = S => S.nature || {};
const rites = S => S.fight.rites = S.fight.rites || [];
const ripeAt = R => def(R).ripeAt || 3, ripe = R => R.n >= ripeAt(R);
const warded = S => !!S.fight.pw.riteFast || !!S.fight.turn.riteFast || allies(S, 'me').some(y => def(y).wardsRite);
function riteEnd(S, R, how) { const F = S.fight, l = rites(S), i = l.indexOf(R); if (i < 0) return; l.splice(i, 1); if (!R.ghost && !has(def(R), 'once')) F.discard.push({ uid: R.uid, id: R.id, up: R.up }); say(S, 'rite', { id: R.id, how, n: R.n });
  if (how === 'broken') { F.ritesBroken = (F.ritesBroken || 0) + 1; return; } if (how !== 'loosed') return; loosed(S, R); }
function loosed(S, R) { const F = S.fight, T = F.turn, K = def(R), r = ripe(R); T.loosed = (T.loosed || 0) + 1; T.loosedN = Math.max(T.loosedN || 0, R.n); if (r) { T.loosedRipe = true; F.ripeAll = (F.ripeAll || 0) + 1; } F.loosedAll = (F.loosedAll || 0) + 1; F.gatheredAll = (F.gatheredAll || 0) + R.n;
  const was = F.riteNow; F.riteNow = R.n; run(S, 'me', R, r && K.ripe ? K.ripe : K.loosed); F.riteNow = was;
  if (!F.done && F.pw.looseDraw) draw(S, F.pw.looseDraw); if (!F.done && F.pw.looseGuard) { F.me.guard += F.pw.looseGuard; say(S, 'guard', { who: 'me', n: F.pw.looseGuard }); } }
OPS.rite = (S, a, c, n) => { const F = S.fight, l = rites(S), max = F.pw.rites || 1; while (l.length >= max && !F.done) riteEnd(S, l[0], NAT(S).replace || 'loosed'); if (F.done) return;
  l.push({ uid: c.uid, id: c.id, up: c.up, n: num(S, n || 0, a, c) + (F.pw.riteStart || 0), at: F.round }); F.ritesLaid = (F.ritesLaid || 0) + 1; say(S, 'rite', { id: c.id, how: 'laid' }); };
OPS.loose = S => { for (const R of rites(S).slice()) if (!S.fight.done) riteEnd(S, R, 'loosed'); };
OPS.looseKeep = S => { for (const R of rites(S).slice()) if (!S.fight.done) loosed(S, R); };             // the legendary: the line happens, and the Rite stands on as it is
OPS.gather = (S, a, c, n) => { for (const R of rites(S)) R.n += num(S, n, a, c); };
function riteDeeds(S) { const F = S.fight; for (const R of rites(S).slice()) { if (F.done) return; const was = F.riteNow, K = def(R); F.riteNow = R.n; run(S, 'me', R, ripe(R) && K.eachRipe ? K.eachRipe : K.each); F.riteNow = was; } }
OPS.riteDeed = S => riteDeeds(S);
// Health taken past Guard, Armour and Ally, as fire takes it. No attribute adds to it.
OPS.scald = (S, a, c, n) => { lose(S, other(a), num(S, n, a, c), 'rite'); check(S); };
// when the round has ended: broken if an attack of the enemy took Health from you (the rule), or by a trial rule of S.nature.breakAt: a number (so much Health lost in the round, however), 0 (never)
const breaks = S => { const F = S.fight, at = NAT(S).breakAt; return at === 0 ? false : at > 0 ? F.turn.lost >= at : F.foe.landed > 0; };
function riteRound(S) { const F = S.fight, N = NAT(S), hit = breaks(S);
  if (hit && F.turn.loosed && !F.turn.loosedRipe) F.saved = (F.saved || 0) + 1;   // a Rite loosed before it was Ripe in a round that would have broken it
  for (const R of rites(S).slice()) { if (hit && !warded(S)) { if (N.mode === 'scatter') { R.n = 0; F.ritesBroken = (F.ritesBroken || 0) + 1; } else riteEnd(S, R, 'broken'); continue; } if (N.fewer) F.nx.draw -= N.fewer; if (N.mode === 'still' && F.turn.lost > 0) continue;
    R.n += 1 + (def(R).gathers || 0) + (F.pw.gather || 0) + allies(S, 'me').reduce((t, y) => t + (def(y).gatherMore || 0), 0); F.riteRounds = (F.riteRounds || 0) + 1; }
  if ((F.called || []).length && N.callBreak && F.turn.lost >= N.callBreak) { for (const k of F.called.splice(0)) F.discard.push(k); F.callsBroken = (F.callsBroken || 0) + 1; } }
// a Rite of the enemy: a card that Stays (engine-next.js) and counts its rounds. In the round it is Ripe its line happens once, and the card is gone.
OPS.foeRipe = (S, a, c, at, fx) => { const f = S.fight.foe; if (COUNT.stayed(S, a, c) < at) return; run(S, 'foe', c, fx); unprepare(f, c.id); (f.stayed = f.stayed || {})[c.id] = 0; };
// the Health the enemy has lost this round, less 3 for each 2 levels of the enemy: so that a number that breaks something grows with the enemy
COUNT.lostOverLevel = S => S.fight.foe.lostNow - Math.floor(1.5 * (S.fight.foe.lvl || 0));
Object.assign(COUNT, { standing: S => Math.min(1, rites(S).length) + Math.min(1, allies(S, 'me').length), gathered: S => S.fight.riteNow != null ? S.fight.riteNow : Math.max(0, ...rites(S).map(R => R.n)), loosedN: S => S.fight.turn.loosedN || 0, ritesLaid: S => S.fight.ritesLaid || 0 });
Object.assign(ASK, { rite: S => rites(S).length > 0, riteRipe: S => rites(S).some(ripe), loosedNow: S => (S.fight.turn.loosed || 0) > 0, loosedRipe: S => !!S.fight.turn.loosedRipe, cameNow: S => (S.fight.turn.came || 0) > 0, signStorm: S => S.fight.sign === 'storm', signRoot: S => S.fight.sign === 'root', signHorn: S => S.fight.sign === 'horn' });

// ==== CALLED (tried, not chosen): the card is paid for now and its "comes" line runs at the start of your next round.
OPS.call = (S, a, c) => { const F = S.fight; (F.called = F.called || []).push({ uid: c.uid, id: c.id, up: c.up }); F.calls = (F.calls || 0) + 1; };
OPS.comeNow = S => comes(S);
function comes(S) { const F = S.fight; for (const k of (F.called || []).splice(0)) { if (F.done) return; F.turn.came = (F.turn.came || 0) + 1; run(S, 'me', k, def(k).comes); if (!allies(S, 'me').some(y => y.uid === k.uid)) F.discard.push(k); } check(S); }

// ==== SIGN (tried, not chosen): one of three signs shows at the start of each round, never the one of the round before.
const SIGNS = ['storm', 'root', 'horn'];
OPS.sign = (S, a, c, k) => { S.fight.sign = k; };

// ---- the round, wrapped
const playN = play; play = function (S, uid) { const F = S.fight; if (!F || F.done) return false; const c = F.hand.find(k => k.uid === uid);
  if (c && def(c).lit && !refusal(S, c)) { const L = F.lit = F.lit || {}, x = L[c.id] = L[c.id] || [0, 0]; x[0]++; if (test(S, def(c).lit, 'me')) x[1]++; }   // for the check: how often a card with a condition is played with the condition met
  const ok = playN(S, uid);
  if (ok && c && (rites(S).some(R => R.uid === c.uid) || (F.called || []).some(k => k.uid === c.uid))) { const j = F.discard.findIndex(k => k.uid === c.uid); if (j >= 0) F.discard.splice(j, 1); } return ok; };
const settleN = settle; settle = function (S) { const F = S.fight; riteDeeds(S); if (F.done) return; settleN(S); if (F.done) return; riteRound(S); };
const nextN = nextRound; nextRound = function (S) { const F = S.fight; if (NAT(S).signs) { const l = SIGNS.filter(k => k !== F.sign); F.sign = l[Math.floor(rand(S) * l.length)]; } nextN(S); comes(S); };
// the mythic: a Rite that stands when the fight begins. It is no card of the deck, so nothing goes to the discard pile when it ends.
const beginN = begin; begin = function (S, id, lvl, terms) { const F = beginN(S, id, lvl, terms), k = S.me.deck.find(k => def(k).standsFirst); if (k) rites(S).push({ uid: 'rite0', id: def(k).standsFirst, up: false, n: def(k).standsAt || 0, at: 1, ghost: true }); return F; };
`;

function load(live) { const src = source(FIGHT, live), at = src.lastIndexOf('\nconst api = {'); if (at < 0) throw new Error('fight.js no longer has the line this file adds its block before (const api = {).');
  const NEXT = pinned('design/cards/next/engine-next.js', live), file = path.join(ROOT, FIGHT), m = new Module(file + '#nature', null); m.filename = file; m.paths = [];
  m._compile(src.slice(0, at) + '\n' + NEXT.ADD + '\n' + ADD + src.slice(at).replace('const api = {', 'const api = { ripe: R => R.n >= (def(R).ripeAt || 3), looseNow: S => { const F = S.fight; if (!F || F.done || F.ask || !rites(S).length) return false; F.ev = []; OPS.loose(S); check(S); return true; }, settled: S => { const C = clone(S); C.fight.ev = []; settle(C); return C; },'), file + '#nature'); return m.exports; }
module.exports = { load, ADD, pinned, source, PIN };
if (require.main === module) { const live = process.argv.includes('--live'), X = load(live), old = Object.keys(pinned(FIGHT, live).OPS); console.log(`The trial engine for the nature school loads on ${live ? 'the working tree' : 'commit ' + PIN.slice(0, 7)}. Effects it adds to fight.js: ` + Object.keys(X.OPS).filter(k => !old.includes(k)).join(', ') + '.'); }
