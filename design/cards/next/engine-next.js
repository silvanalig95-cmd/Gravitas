// Gravitas — a trial engine for the new cards. A design tool: the game does not load it and it changes no file.
// It reads play/game/fight.js as text, adds the block below in memory, and hands back the same api. check-next.js plays the duels with it.
// The block is also the list of what fight.js would need. It wraps the engine's own functions (settle, play, nextRound ...), so each part
// stands alone and can be moved over by itself. Where the real game has to ask the player something (which card to burn), the trial decides alone.
'use strict';
const fs = require('fs'), path = require('path'), Module = require('module');
const FILE = path.join(__dirname, '../../../play/game/fight.js');

const ADD = String.raw`
// ==== STANCE: the last card you play in a round. Its stance effect runs when the round ends, before the enemy's cards.
const stancesOf = S => { const F = S.fight, l = (F.line || []).slice(F.pw.stance2 ? -2 : -1); return l.filter(c => def(c).stance); };
function stance(S) { const F = S.fight, l = stancesOf(S); F.turn.stood = l.length; for (const c of l) { if (F.done) return; run(S, 'me', c, def(c).stance); F.stances = (F.stances || 0) + 1; if (F.pw.habit) { F.nx.draw += F.pw.habit; F.me.guard += 3 + mods(S.me).g; } } }

// ==== BURN: other cards of the hand set aside until the fight ends, as the price of a card. fight.burned holds them, the last one last.
const fuel = (S, uid) => { const F = S.fight, v = c => { const K = def(c); return K.type === 'burden' ? -9 : (K.basic ? 0 : 3 + (K.tier || 0) * 2) + (c.up ? 2 : 0) + (K.cost != null && K.cost > F.turn.effort ? -4 : 0) - (K.burn ? -1 : 0); }; return F.hand.filter(c => c.uid !== uid).sort((a, b) => v(a) - v(b)); };
function burn(S, uid, n) { const F = S.fight, l = fuel(S, uid).slice(0, n === 'all' ? 99 : n); F.burned = F.burned || []; F.turn.lastBurn = l.length; F.turn.burnedBurden = l.some(c => def(c).type === 'burden'); F.turn.burned = (F.turn.burned || 0) + l.length;
  for (const c of l) { F.hand.splice(F.hand.findIndex(k => k.uid === c.uid), 1); F.burned.push(c); F.burnedAll = (F.burnedAll || 0) + 1; say(S, 'burn', { id: c.id }); if (F.pw.burnHurt) { lose(S, 'foe', F.pw.burnHurt + mods(S.me).h, 'burn'); check(S); if (F.done) return; } } }
OPS.sear = (S, a, c, n) => { lose(S, other(a), num(S, n, a, c) + (a === 'me' ? mods(S.me).h : 0), 'spell'); check(S); };   // a Spell takes Health: no Guard, no Armour, no Ally in the way
OPS.unburn = (S, a, c, n) => { const F = S.fight; for (let i = 0; i < n && (F.burned || []).length; i++) F.hand.push(F.burned.pop()); };
OPS.burnLast = (S, a, c, n) => { const F = S.fight, l = F.line || []; for (let i = 0; i < n; i++) { const k = l[l.length - 1 - i]; if (!k) return; const j = F.discard.findIndex(x => x.uid === k.uid); if (j >= 0) { (F.burned = F.burned || []).push(F.discard.splice(j, 1)[0]); say(S, 'burn', { id: k.id }); } } };   // an enemy's Spell: the last card you played is set aside
OPS.unsay = S => { const F = S.fight, l = F.foe.shown.filter(c => !c.gone && strikes(S, c)).sort((a, b) => foeHit(S, b) - foeHit(S, a)); if (l[0]) { l[0].gone = true; if (def(l[0]).wind) unprepare(F.foe, def(l[0]).wind); say(S, 'unsaid', { id: l[0].id }); } };

// ==== ALLY: someone on the field with a Health of their own. What Guard does not stop hits an Ally before you. One at a time, unless a card says more. The enemy may have one as well.
const allies = (S, a) => { const x = a === 'me' ? S.fight : S.fight.foe; return x.allies = x.allies || []; };
function fall(S, a, y, how) { const F = S.fight, l = allies(S, a); l.splice(l.indexOf(y), 1); say(S, 'allyfell', { who: a, id: y.id, how }); if (a !== 'me') { if (F.foe.allyFell == null) F.foe.allyFell = F.round; return; }
  const k = { uid: y.uid, id: y.id, up: y.up }; if (how === 'replaced') { F.discard.push(k); return; } F.fallen = (F.fallen || 0) + 1; F.fellAt = F.round; if (F.pw.rise) (F.rising = F.rising || []).push(k); else F.discard.push(k); }
function shield(S, a, x) { for (const y of allies(S, a).slice()) { if (x <= 0) break; const n = Math.min(y.body, x); y.body -= n; x -= n; say(S, 'ally', { who: a, id: y.id, n }); if (y.body <= 0) fall(S, a, y, 'slain'); } return x; }
function stand(S, a, c, n) { const F = S.fight, l = allies(S, a), max = a === 'me' && F.pw.allies ? F.pw.allies : 1; while (l.length >= max) fall(S, a, l[0], 'replaced'); l.push({ uid: c.uid, id: c.id, up: c.up, body: n }); say(S, 'ally', { who: a, id: c.id }); }
OPS.ally = (S, a, c, n) => stand(S, a, c, num(S, n, a, c) + (a === 'me' ? mods(S.me).c : 0));
OPS.allyHit = (S, a, c, n) => { const F = S.fight, f = F.foe; let x = Math.max(0, num(S, n, a, c) - (f.armour || 0)); const g = Math.min(f.guard, x); f.guard -= g; x = shield(S, 'foe', x - g); say(S, 'allyhit', { n: x }); lose(S, 'foe', x, 'ally'); check(S); };
OPS.allyHex = (S, a, c, n) => { side(S, other(a)).hex += num(S, n, a, c); };
OPS.allyGuard = (S, a, c, n) => { side(S, a).guard += num(S, n, a, c); };
OPS.allyHeal = (S, a, c, n) => { const y = allies(S, 'me')[0]; if (y) y.body += num(S, n, a, c) + (n > 6 ? mods(S.me).c : 0); };
OPS.allyDeed = (S, a) => deeds(S, a);
OPS.allyFall = S => { const F = S.fight, y = allies(S, 'me')[0]; F.turn.spent = y ? y.body : 0; if (y) fall(S, 'me', y, 'sent'); };
function deeds(S, a) { for (const y of allies(S, a).slice()) { if (S.fight.done) return; run(S, a, y, def(y).deed); } }

// ==== GROUND: one card on the field whose rule holds for both sides until another is laid or it is torn up.
const lain = S => S.fight.ground ? S.fight.round - S.fight.ground.at : 0;
function rule(S, k, a) { const F = S.fight, G = F.ground; if (!G || !G.rule[k]) return 0; if (a === 'me' && (F.freeUntil >= F.round || (F.pw.nobodys && G.by === 'me'))) return 0; return G.rule[k]; }
function lift(S) { const F = S.fight, G = F.ground; if (!G) return; F.turn.tornLain = lain(S); if (G.by === 'me') F.discard.push({ uid: G.uid, id: G.id, up: G.up }); F.ground = null; say(S, 'torn', { id: G.id }); if (F.pw.tearHurt) { lose(S, 'foe', F.pw.tearHurt, 'ground'); check(S); } }
OPS.ground = (S, a, c) => { lift(S); if (S.fight.done) return; S.fight.ground = { uid: c.uid, id: c.id, up: c.up, by: a, at: S.fight.round, rule: Object.assign({}, def(c).ground) }; say(S, 'ground', { id: c.id }); };
OPS.tear = S => lift(S);
OPS.groundMore = (S, a, c, n) => { const G = S.fight.ground; if (G) for (const k in G.rule) if (typeof G.rule[k] === 'number') G.rule[k] += n; };
OPS.free = (S, a, c, n) => { S.fight.freeUntil = S.fight.round + (n || 1) - 1; };

// ==== the attack, written anew: what it was, and Mist, Thorns, Wet Ground, Falters, Allies, a turned blow
const HIT0 = OPS.hit;
OPS.hit = function (S, a, c, n, o) { const F = S.fight; o = o || {}; const times = o.times ? num(S, o.times, a, c) : 1, K = def(c);
  for (let i = 0; i < times && !F.done; i++) { let t = other(a), x = num(S, n, a, c) + atkBonus(S, a, c); const first = !F.turn['first' + a]; F.turn['first' + a] = true;
    x += rule(S, 'more', a); if (first) x -= rule(S, 'mist', a);
    if (a === 'me') { x += F.turn.once; F.turn.once = 0; if (F.foe.armour && !o.pierce && !F.turn.pierce) x -= F.foe.armour; if (F.foe.natures.includes('bodiless') && !o.holy && !F.turn.blessed) x = Math.floor(x / 2); if (o.dead2 && (F.foe.natures.includes('dead') || F.foe.natures.includes('bodiless'))) x *= 2; }
    else { if (K.falter && F.foe.lostNow >= K.falter) x = Math.floor(x / 2); const cut = Math.min(Math.max(0, x), F.foe.natures.includes('mindless') ? 0 : F.turn.cut); F.turn.cut -= cut; x -= cut; if (F.turn.untouched) x = 0; if (first && F.turn.firstOff) x = 0; if (first && F.turn.reflect) t = 'foe'; }
    x = Math.max(0, x); const T = side(S, t), g = o.through ? 0 : Math.min(T.guard, x); T.guard -= g; const rest = shield(S, t, x - g); say(S, 'hit', { who: a, n: x, guard: x - rest, body: rest, card: K.name, uid: c.uid }); const got = lose(S, t, rest, 'blow');
    if (a === 'me') { F.turn.attacks++; F.turn.reached += got; if (got && F.pw.bleedOnHit) OPS.bleed(S, a, c, F.pw.bleedOnHit); if (got && F.turn.hexOnHit) T.hex += F.turn.hexOnHit; if (F.foe.counter && !F.turn.noCounter && F.turn.countered !== c.uid) { F.turn.countered = c.uid; lose(S, 'me', F.foe.counter, 'counter'); } } else F.foe.landed += got;
    const th = rule(S, 'thorns', a), key = a + c.uid; if (th && F.turn.thorned !== key) { F.turn.thorned = key; lose(S, a, th, 'ground'); } check(S); } };
const foeHit0 = foeHit; foeHit = function (S, c) { let x = foeHit0(S, c) + rule(S, 'more', 'foe'); const K = def(c); if (K.falter && S.fight.foe.lostNow >= K.falter) x = Math.floor(x / 2); return x; };

// ==== the enemy's side of the duel: cards that Cut In, a Stance with an Answer, cards that Stay until you do what they name, the Upper Hand
function happens(S, c) { const F = S.fight, f = F.foe, hit = strikes(S, c, true); say(S, 'foeplay', { id: c.id }); if (hit && !ranged(c)) F.turn.cutAttacked = true; if (f.bleed && hit) { lose(S, 'foe', f.bleed, 'bleed'); f.bleed = half(f.bleed); check(S); } if (hit && F.pw.caltrops && !F.done) { lose(S, 'foe', F.pw.caltrops, 'caltrops'); check(S); } if (!F.done) run(S, 'foe', c, (def(c).fx || []).filter(e => e[0] !== 'guard')); c.gone = true; c.came = true; }
function cutIns(S) { const F = S.fight, f = F.foe; if (f.stalled) return; for (const c of f.shown) if (!F.done && !c.gone && def(c).cuts && F.turn.played >= def(c).cuts) happens(S, c); }
const KIND = { attack: K => K.type === 'attack', guard: K => K.type === 'guard', other: K => K.type !== 'attack' && K.type !== 'guard', card: () => true };
function answers(S, K) { const F = S.fight, f = F.foe, id = f.stance; if (F.done || !id || F.turn.answered || f.stalled) return; const A = def(id).answer; if (!KIND[A.to](K)) return; F.turn.asked = (F.turn.asked || 0) + 1; if (F.turn.asked < (A.n || 1)) return; F.turn.answered = true; say(S, 'answer', { id }); run(S, 'foe', { id, uid: 'answer' + F.round }, A.fx); }
function offs(S) { const F = S.fight; for (const c of F.foe.shown) if (!c.gone && def(c).until && test(S, def(c).until, 'me')) { spoil(S, c); (F.foe.stayed = F.foe.stayed || {})[c.id] = 0; } }
const show0 = show; show = function (S, c) { const f = S.fight.foe, s = f.stayed = f.stayed || {}; if (def(c).until) s[c.id] = (s[c.id] || 0) + 1; show0(S, c); };
const reveal0 = reveal; reveal = function (S) { reveal0(S); const f = S.fight.foe, D = FOES[f.id]; f.stance = null; if (D.stances) { const m = D.stand || 'cycle'; if (m === 'cycle') f.stance = D.stances[(S.fight.round - 1) % D.stances.length]; else for (const r of m) { if (typeof r === 'string') { f.stance = r; break; } if (minds(S, r[0])) { f.stance = r[1]; break; } } } };
MIND.upper = S => S.fight.was.upper === 'foe'; MIND.youUpper = S => S.fight.was.upper === 'me'; MIND.allyGone = S => !allies(S, 'foe').length; MIND.ground = S => !!S.fight.ground; MIND.ownGround = S => !!S.fight.ground && S.fight.ground.by === 'foe';
WHEN.upper = ['the enemy has the Upper Hand', 'the enemy does not have the Upper Hand']; WHEN.youUpper = ['you have the Upper Hand', 'you do not have the Upper Hand']; WHEN.allyGone = ['no Ally of the enemy is on the field', 'an Ally of the enemy is on the field']; WHEN.ground = ['a Ground lies on the field', 'no Ground lies on the field']; WHEN.ownGround = ['a Ground of the enemy lies on the field', 'no Ground of the enemy lies on the field'];
const begin0 = begin; begin = function (S, id, lvl, terms) { const F = begin0(S, id, lvl, terms), D = FOES[id]; if (D.ally) stand(S, 'foe', { uid: 'a0', id: D.ally[0] }, D.ally[1] + (D.ally[2] || 0) * (lvl || 0)); if (D.lies) { F.ground = { uid: 'g0', id: D.lies, by: 'foe', at: 1, rule: Object.assign({}, def(D.lies).ground) }; } return F; };

// ---- counting and asking
Object.assign(COUNT, { burned: S => S.fight.burnedAll || 0, lastBurn: S => S.fight.turn.lastBurn || 0, stances: S => S.fight.stances || 0, lain, tornLain: S => S.fight.turn.tornLain || 0, fallen: S => S.fight.fallen || 0, spent: S => S.fight.turn.spent || 0, stayed: (S, a, c) => Math.max(0, ((S.fight.foe.stayed || {})[c.id] || 1) - 1),
  shownOver: S => Math.max(0, COUNT.shown(S) - 8), shown: S => Math.max(0, ...S.fight.foe.shown.filter(c => (!c.gone || c.came) && strikes(S, c)).map(c => foeHit(S, c))), guardCards: S => S.fight.turn.guards || 0, attackCards: S => S.fight.turn.strikes || 0, taken: S => (S.fight.burned || []).length, inHand: S => S.fight.hand.length, lostThisRound: S => S.fight.foe.lostNow, allyHealth: S => allies(S, 'me').reduce((t, y) => t + y.body, 0) });
Object.assign(ASK, { stoodLast: S => !!S.fight.was.stood, burnedNow: S => (S.fight.turn.burned || 0) > 0, burnedBurden: S => !!S.fight.turn.burnedBurden, ground: S => !!S.fight.ground, ally: (S, a) => allies(S, a === 'foe' ? 'foe' : 'me').length > 0, fellLately: S => S.fight.fellAt >= S.fight.round - 1, upper: (S, a) => S.fight.was.upper === (a || 'me') });

// ---- the round, wrapped
const refusal0 = refusal; refusal = function (S, c) { const K = def(c), F = S.fight; const r = refusal0(S, c); if (r) return r; if (typeof K.burn === 'number' && F.hand.length - 1 < K.burn) return 'You need ' + K.burn + ' other cards in your hand to burn.'; return null; };
const cost0 = cost; cost = function (S, c) { const x = cost0(S, c), F = S.fight; if (x == null || !F.pw.paper || x <= F.turn.effort) return x; const K = def(c), spare = F.hand.length - 1 - (typeof K.burn === 'number' ? K.burn : 0); return x - F.turn.effort <= spare ? F.turn.effort : x; };
const play0 = play; play = function (S, uid) { const F = S.fight; if (!F || F.done) return false; const c = F.hand.find(k => k.uid === uid); if (!c || refusal(S, c)) return false; const K = def(c), T = F.turn;
  const short = F.pw.paper ? Math.max(0, cost0(S, c) - T.effort) : 0; if (short) burn(S, uid, short); if (F.done) return true; if (K.burn) burn(S, uid, K.burn); if (F.done) return true;
  if (!play0(S, uid)) return false; F.line = (F.lineRound === F.round ? F.line : []) || []; F.lineRound = F.round; F.line.push({ uid: c.uid, id: c.id, up: c.up }); if (K.type === 'guard') T.guards = (T.guards || 0) + 1; if (K.type === 'attack') { T.strikes = (T.strikes || 0) + 1; if (T.strikes === 2 && F.pw.after2 && !F.done) { F.me.guard += F.pw.after2 + mods(S.me).g; if (F.pw.after2draw) draw(S, F.pw.after2draw); } }
  const on = K.type === 'ally' ? allies(S, 'me').some(y => y.uid === c.uid) : K.type === 'ground' && F.ground && F.ground.uid === c.uid; if (on) { const j = F.discard.findIndex(k => k.uid === c.uid); if (j >= 0) F.discard.splice(j, 1); }
  if (F.done) return true; if (T.played === 1 && rule(S, 'twice', 'me') && K.type !== 'ground' && K.type !== 'ally') run(S, 'me', c, K.fx); if (F.done) return true; answers(S, K); if (!F.done) cutIns(S); if (!F.done) offs(S); return true; };
const settle0 = settle; settle = function (S) { const F = S.fight, f = F.foe; if (F.lineRound !== F.round) F.line = []; stance(S); if (F.done) return; deeds(S, 'me'); if (F.done) return; const lead = rule(S, 'twice', 'foe') && !f.stalled ? f.shown.find(c => !c.gone) : null; settle0(S); if (F.done) return; if (lead && !lead.gone) { run(S, 'foe', lead, (def(lead).fx || []).filter(e => e[0] !== 'guard')); if (F.done) return; }
  if (!f.stalled) deeds(S, 'foe'); if (F.done) return; const b = rule(S, 'rot', 'foe') || rule(S, 'rot', 'me'); if (b) { const t = S.me.body > f.body ? 'me' : 'foe'; if (t === 'foe' || rule(S, 'rot', 'me')) lose(S, t, b, 'ground'); }
  for (const a of ['foe', 'me']) { const w = rule(S, 'wolf', a); if (w && side(S, a).guard <= 0) lose(S, a, w, 'ground'); } check(S); if (F.done) return;
  F.was.lost = F.turn.lost; if (F.turn.cutAttacked) F.was.attacked = true; F.was.stood = F.turn.stood > 0; F.was.upper = f.lostNow > F.turn.lost ? 'me' : F.turn.lost > f.lostNow ? 'foe' : null; };
const next0 = nextRound; nextRound = function (S) { const F = S.fight, D = FOES[F.foe.id] || {}; const frost = rule(S, 'frost', 'foe') ? 1 : 0; if (frost) { F.me.keep = true; F.foe.keep = true; } else if (!D.keep) F.foe.keep = false; next0(S); for (const k of (F.rising || []).splice(0)) { if (allies(S, 'me').length < (F.pw.allies || 1)) { allies(S, 'me').push(Object.assign({ body: 5 }, k)); } else F.discard.push(k); } };
`;

function load(source) { const src = source || fs.readFileSync(FILE, 'utf8'), at = src.lastIndexOf('\nconst api = {'); if (at < 0) throw new Error('fight.js no longer has the line this file adds its block before (const api = {).');
  const m = new Module(FILE + '#next', null); m.filename = FILE; m.paths = []; m._compile(src.slice(0, at) + '\n' + ADD + src.slice(at).replace('const api = {', 'const api = { settled: S => { const C = clone(S); C.fight.ev = []; settle(C); return C; },'), FILE + '#next'); return m.exports; }
module.exports = { load, ADD };
if (require.main === module) { const X = load(); console.log('The trial engine loads. New effects: ' + Object.keys(X.OPS).filter(k => !Object.keys(require(FILE).OPS).includes(k)).join(', ') + '.'); }
