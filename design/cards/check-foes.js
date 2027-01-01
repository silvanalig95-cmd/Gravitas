// Gravitas — checks the enemies' rounds by playing them. Every enemy of the game has a plan (design/cards/foe-scripts.js), whose cards and rows are checked by play/game/plans.test.js;
// what is played here holds for it as for the older way, which an enemy without a plan still has: it may hold cards at hand (`hand`) and choose one of them each round by a rule (`mind`);
// the rest of its round is drawn from its deck (play/game/fight.js, "the enemy's chosen card"). This reads design/cards/foes.js for the data and
// plays the built game (play/game/data/game.js) for the rounds, so run `node play/game/data/build.js` first.
//   node design/cards/check-foes.js [--only a,b] [--levels 0,3,6] [--rounds 300] [--jobs 4] [--quiet]
// What is checked, by the data alone:
//   - every card of a hand exists and is no blank, and a hand has 2 or 3 cards;
//   - the rule names only cards of the hand and only conditions the engine knows (`youLong` only if the engine records the cards you played), ends on a bare card, and can reach every card of the hand;
//   - an enemy with a hand and 1 card a round has a deck only if something raises its cards a round (its turn, `paceAt`), and has no `opens`;
//   - `plays` begins with the right number of cards a round and the texts name every card of the hand.
// What is checked by playing (three starting characters, at least --rounds rounds for each enemy and level):
//   - no round in which the enemy does nothing, and none in which all it does is gain Guard (enemies with a hand);
//   - no round of an enemy with a hand without its chosen card, except where a prepared card took its place or the enemy was stalled;
//   - printed to look at: a chosen Wind-up beside a second Wind-up. Both prepared cards follow, so the next round is a heavy one;
//   - dead rounds: rounds that are neither a threat nor a set-up that pays (play/game/sim.js, roundFeel). Never 2 in a row for an enemy with a hand,
//     and no enemy above 1 dead round in 10;
//   - printed: the share of rounds without an attack and the share of dead rounds, for each enemy and level.
// Exits 1 on a fault.
'use strict';
const path = require('path'), root = path.join(__dirname, '..', '..');
const args = process.argv.slice(2), opt = k => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : null; };
const LEVELS = (opt('levels') || '0,3,6').split(',').map(Number), ROUNDS = +(opt('rounds') || 300), JOBS = +(opt('jobs') || 1), QUIET = args.includes('--quiet'), PART = opt('part');
const FO = require('./foes.js'), CARDS = Object.assign({}, require('./cards.js').CARDS, FO.STANDINS, FO.cards);
require(path.join(root, 'play/game/data/index.js'));   // puts the built game into the engine
const Sim = require(path.join(root, 'play/game/sim.js')), X = require(path.join(root, 'play/game/fight.js')), R = require(path.join(root, 'play/game/run.js'));
const built = Object.keys(X.FOES), only = opt('only') ? opt('only').split(',') : built, heroes = Object.keys(R.D.heroes);

// ---- the data ----
const name = id => (CARDS[id] || X.CARDS[id] || {}).name || id;
const hits = id => { const go = l => (l || []).some(e => e[0] === 'hit' || ((e[0] === 'if' || e[0] === 'chance') && (go(e[2]) || go(e[3])))); return go((CARDS[id] || {}).fx); };
const conds = q => Array.isArray(q) ? q.flatMap(conds) : [q.replace(/^!/, '')];
function still(id) { const f = FO.foes[id], F = [], W = [], H = f.hand || [], pace = f.pace || 1, deck = (f.deck || []).map(d => d[0]), later = (f.adds || []).map(a => a[1]).concat((f.turnFx || []).filter(e => e[0] === 'addCard').map(e => e[1]));
  const lifts = (f.turnFx || []).some(e => e[0] === 'pace') || !!f.paceAt;
  if (X.planOf(id)) return { F, W };   // its plan is checked by play/game/plans.test.js
  if (!H.length) { if (f.mind) F.push('a rule (`mind`) without a hand'); return { F, W }; }
  if (H.length < 2 || H.length > 3) F.push(`a hand of ${H.length}: it should hold 2 or 3 cards`);
  if (new Set(H).size !== H.length) F.push('the same card twice in the hand');
  for (const c of H) { const K = CARDS[c]; if (!K) F.push(`hand card ${c} does not exist`); else if (K.type === 'burden' || !((K.fx || []).length || K.wind || K.counter)) F.push(`hand card ${c} (${K.name}) is a blank`); if (!X.CARDS[c]) F.push(`hand card ${c} is not in the built game`); }
  const m = f.mind || 'gap', named = new Set();
  if (m === 'cycle') H.forEach(c => named.add(c));
  else if (m === 'gap') { const at = H.find(hits), other = H.find(c => !hits(c)); if (!at || !other) F.push('the rule `gap` needs a card that attacks and one that does not'); [at, other].forEach(c => c && named.add(c)); }
  else if (!Array.isArray(m) || !m.length) F.push('the rule is neither `gap`, `cycle`, nor a list');
  else { m.forEach((r, i) => { if (typeof r === 'string') { if (r === 'cycle') H.forEach(c => named.add(c)); else named.add(r); if (i !== m.length - 1) F.push(`the rule has a line after its last card (${r})`); return; }
      if (!Array.isArray(r) || r.length !== 2) return F.push(`line ${i + 1} of the rule is not [when, card]`); named.add(r[1]);
      for (const k of conds(r[0])) { if (!X.MIND[k]) F.push(`the rule asks "${k}", which the engine does not know`); else if (k === 'youLong' && !RECORDS_PLAYED) F.push('the rule asks "youLong", but the engine records no number of cards played in the round before (fight.js, settle: F.was.played)'); } });
    if (typeof m[m.length - 1] !== 'string') F.push('the rule does not end on a bare card for "otherwise"'); }
  for (const c of named) if (!H.includes(c)) F.push(`the rule names ${c}, which is not in the hand`);
  for (const c of H) if (!named.has(c)) F.push(`hand card ${c} (${name(c)}) is never chosen by the rule`);
  if (pace === 1 && deck.length && !lifts) F.push('1 card a round by choice, yet a deck that nothing ever draws from');
  if (pace === 1 && !deck.length && later.length) F.push('cards join a deck that nothing ever draws from');
  if (pace === 1 && f.opens) F.push('`opens` does nothing for an enemy that never draws in round 1');
  if (pace > 1 && !deck.length) F.push(`${pace} cards a round, but no deck to draw from`);
  const texts = [f.habit, f.twist, f.plays].filter(Boolean).join(' '), want = pace === 1 ? '1 card each round' : `${pace} cards each round`;
  if (!String(f.plays || '').startsWith(want)) F.push(`\`plays\` should begin "${want}"`);
  for (const c of H) if (!texts.includes(name(c))) W.push(`the texts do not name ${name(c)}`);
  if (pace === 1 && !deck.length && !/has no deck/.test(f.plays || '')) W.push('`plays` does not say that the enemy has no deck');
  return { F, W }; }

// The condition youLong ("you played 5 or more cards in the round before") reads S.fight.was.played. It is asked of the engine itself: play 1 round and see whether the number is there.
const RECORDS_PLAYED = (() => { const S = R.newRun(7, heroes[0]); S.phase = 'place'; X.begin(S, built[0], 0, {}); const c = S.fight.hand.find(c => !X.refusal(S, c)); if (c) X.play(S, c.uid); const n = S.fight.turn ? S.fight.turn.played : 0; if (S.fight.ask || S.fight.done) return typeof S.fight.was.played === 'number'; X.endRound(S); return S.fight.was.played === n; })();

// ---- the rounds ----
function played(id, lvl) { const hand = !!X.planOf(id) || ((X.FOES[id] || {}).hand || []).length > 0, o = { rounds: 0, attack: 0, other: 0, guard: 0, nothing: 0, unchosen: 0, twoWinds: 0, dead: 0, deadRun: 0, deadTwice: 0, picks: {}, examples: [] }; let row = 0;
  const note = (S, what) => { if (o.examples.length < 3) o.examples.push(`${what} in round ${S.fight.round}: ${S.fight.foe.shown.map(c => name(c.id)).join(' + ') || 'no card'}`); };
  // An enemy that hungers (`hungers`) rests in the round after it has eaten: the player earned that round, so it is not a dead one.
  const rests = S => !!(X.FOES[id] || {}).hungers && X.MIND.fed(S);
  const log = (S, kind, feel) => { if (feel === 'dead' && rests(S)) feel = 'rest'; const f = S.fight.foe, L = f.shown.filter(c => !c.gone); o.rounds++; o[kind]++; if (kind === 'nothing') note(S, 'nothing'); if (kind === 'guard' && hand) note(S, 'only Guard');
    if (S.fight.round === 1) row = 0; if (feel === 'dead') { o.dead++; row++; if (row === 2) { o.deadTwice++; note(S, 'second dead round'); } else if (o.examples.filter(e => e.startsWith('dead')).length < 1) note(S, 'dead'); o.deadRun = Math.max(o.deadRun, row); } else if (feel) row = 0;
    const ch = L.find(c => c.chosen); if (ch) { o.picks[ch.id] = (o.picks[ch.id] || 0) + 1; if (X.def(ch).wind && L.some(c => c !== ch && X.def(c).wind)) { o.twoWinds++; note(S, 'two Wind-ups'); } } };
  let n = 8; for (let pass = 0; pass < 6 && o.rounds < ROUNDS; pass++) { o.rounds = o.attack = o.other = o.guard = o.nothing = o.unchosen = o.twoWinds = o.dead = o.deadRun = o.deadTwice = 0; o.picks = {}; o.examples = []; row = 0;
    for (const h of heroes) o.unchosen += Sim.profile(h, id, lvl, n, { log }).unchosen; n = Math.ceil(n * Math.max(1.5, ROUNDS / Math.max(1, o.rounds)) * 1.15); }
  return o; }
function check(id) { const f = FO.foes[id], out = { id, plan: !!X.planOf(id), hand: !!X.planOf(id) || !!(f.hand || []).length, by: {}, F: [], W: [] }, s = still(id); out.F.push(...s.F); out.W.push(...s.W);
  if (out.F.some(x => /does not exist|not in the built game/.test(x))) return out;
  for (const lvl of LEVELS) { const o = out.by[lvl] = played(id, lvl), at = `level ${lvl}`;
    if (o.nothing) out.F.push(`${at}: ${o.nothing} of ${o.rounds} rounds do nothing (${o.examples[0] || ''})`);
    if (o.guard) (out.hand ? out.F : out.W).push(`${at}: ${o.guard} of ${o.rounds} rounds are only Guard (${o.examples.find(e => e.startsWith('only')) || ''})`);
    if (o.unchosen) out.F.push(`${at}: ${o.unchosen} rounds without the chosen card and without a prepared card in its place`);
    if (o.twoWinds) out.W.push(`${at}: ${o.twoWinds} rounds show the chosen Wind-up beside another Wind-up (${o.examples.find(e => e.startsWith('two')) || ''})`);
    if (o.deadTwice) (out.hand ? out.F : out.W).push(`${at}: ${o.deadTwice} times 2 dead rounds in a row, longest run ${o.deadRun} (${o.examples.find(e => e.startsWith('second')) || ''})`);
    if (o.dead > o.rounds * .105) (out.hand ? out.F : out.W).push(`${at}: ${o.dead} of ${o.rounds} rounds are dead, more than 1 in 10 (${o.examples.find(e => e.startsWith('dead')) || ''})`);
    if (out.hand && !out.plan) for (const c of f.hand) if (!o.picks[c] && lvl === LEVELS[0]) out.W.push(`${at}: ${name(c)} was never chosen in ${o.rounds} rounds`); }
  return out; }

// ---- the report ----
const pct = x => String(Math.round(x * 100)).padStart(3) + '%';
function rule(id) { const P = X.planOf(id), f = FO.foes[id], m = f.mind || 'gap'; if (P) return `a plan of ${P.turn.length} rounds${P.open ? `, ${P.open.length} before them` : ''}${P.hurt ? `, ${P.hurt.length} from half Health down` : ''}`; if (!(f.hand || []).length) return 'no hand: draws every card'; return `${f.hand.map(name).join(', ')} | ${typeof m === 'string' ? m : m.map(r => r === 'cycle' ? 'then in order' : typeof r === 'string' ? name(r) : `${[].concat(r[0]).join('+')}: ${name(r[1])}`).join('; ')}`; }
function report(list) { let faults = 0, warns = 0; const T = { rounds: 0, quiet: 0, guard: 0, nothing: 0, dead: 0 };
  console.log('enemy              cards  no attack at level ' + LEVELS.join(' / ') + ' | dead rounds at level ' + LEVELS.join(' / ') + ', longest run | hand | rule');
  for (const o of list) { const f = FO.foes[o.id], q = LEVELS.map(l => o.by[l] ? pct(1 - o.by[l].attack / Math.max(1, o.by[l].rounds)) : '   ?').join(' ') + ' | ' + LEVELS.map(l => o.by[l] ? pct(o.by[l].dead / Math.max(1, o.by[l].rounds)) : '   ?').join(' ') + ', ' + Math.max(0, ...LEVELS.map(l => o.by[l] ? o.by[l].deadRun : 0)) + ' |';
    for (const l of LEVELS) if (o.by[l]) { T.rounds += o.by[l].rounds; T.quiet += o.by[l].rounds - o.by[l].attack; T.guard += o.by[l].guard; T.nothing += o.by[l].nothing; T.dead += o.by[l].dead; }
    console.log(`${o.id.padEnd(18)} ${o.plan ? X.cardsAt(o.id, LEVELS[0], 0).join('-') + '→' + X.cardsAt(o.id, LEVELS[LEVELS.length - 1], 0).join('-') : String(f.pace || 1) + (f.paceAt ? '→' + ((f.pace || 1) + 1) + '@' + f.paceAt : '') + ((f.turnFx || []).some(e => e[0] === 'pace') ? '+1' : '')}`.padEnd(26) + q.padEnd(38) + ' ' + rule(o.id));
    for (const x of o.F) { faults++; console.log('  FAULT  ' + x); } if (!QUIET) for (const x of o.W) { warns++; console.log('  look   ' + x); } }
  console.log(`\n${list.length} enemies, ${list.filter(o => o.plan).length} with a plan. Rounds without an attack: ${pct(T.quiet / Math.max(1, T.rounds))} of ${T.rounds} (only Guard ${pct(T.guard / Math.max(1, T.rounds))}, nothing ${pct(T.nothing / Math.max(1, T.rounds))}). Dead rounds: ${pct(T.dead / Math.max(1, T.rounds))}.`);
  console.log(`${faults} faults, ${warns} to look at.`); process.exit(faults ? 1 : 0); }

const ids = only.filter(id => { if (!FO.foes[id]) { console.log(`No enemy "${id}".`); return false; } if (!X.FOES[id]) { console.log(`${id} is not in the built game.`); return false; } return true; });
if (PART) { process.stdout.write(JSON.stringify(ids.map(check))); }
else if (JOBS > 1) { const { spawn } = require('child_process'), parts = Array.from({ length: JOBS }, () => []), got = []; ids.forEach((id, i) => parts[i % JOBS].push(id)); let left = 0;
  parts.forEach(p => { if (!p.length) return; left++; let buf = ''; const ch = spawn(process.execPath, [__filename, '--part', '1', '--only', p.join(','), '--levels', LEVELS.join(','), '--rounds', String(ROUNDS)], { stdio: ['ignore', 'pipe', 'inherit'] });
    ch.stdout.on('data', d => { buf += d; }); ch.on('exit', () => { try { got.push(...JSON.parse(buf)); } catch (e) { console.log('A part failed: ' + p.join(',')); process.exitCode = 1; } if (!--left) report(got.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id))); }); }); }
else report(ids.map(check));
