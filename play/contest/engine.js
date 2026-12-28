// Gravitas — the Contest. A test of one candidate for the core of the game.
// Three enemies in a row. Body, wounds and Nerve carry over; after each win you take one thing from three.
// Pure rules: no page, no clock, no hidden randomness. The whole state is plain data and can be saved at any point.
(function (root) {
'use strict';

// what a slot asks of a die
const NEED = {
  any:   { label: 'Any',  ok: () => true },
  low:   { label: '1–2',  ok: v => v <= 2 },
  upto3: { label: '1–3',  ok: v => v <= 3 },
  mid:   { label: '3–4',  ok: v => v === 3 || v === 4 },
  high:  { label: '5–6',  ok: v => v >= 5 },
  six:   { label: '6',    ok: v => v === 6 },
  odd:   { label: 'Odd',  ok: v => v % 2 === 1 },
  pair:  { label: 'Pair', ok: () => true },   // two dice of one value
};

// An art takes dice and adds to the round's tally T. d.g is what the Oath die adds to Guard, d.a what the Grudge die adds to an attack.
// slots: how many dice the art takes in a round (0 = as many as you like). A pair art acts once, on both dice.
const ARTS = {
  strike:  { name: 'Strike',      kind: 'attack', need: 'any',   slots: 0, text: 'Deal the die as damage.', fx: (T, d) => { T.dmg += d.v + d.a; } },
  guard:   { name: 'Guard',       kind: 'guard',  need: 'any',   slots: 0, text: 'Gain the die as Guard.', fx: (T, d) => { T.guard += d.v + d.g; } },
  brace:   { name: 'Brace',       kind: 'guard',  need: 'upto3', slots: 1, text: 'Gain the die plus 3 as Guard.', fx: (T, d) => { T.guard += d.v + 3 + d.g; } },
  riposte: { name: 'Riposte',     kind: 'guard',  need: 'high',  slots: 1, text: 'Gain 4 Guard. If the enemy attacks this round, deal 6.', fx: (T, d, it) => { T.guard += 4 + d.g; if (it.atk != null) T.dmg += 6; } },
  hew:     { name: 'Hew',         kind: 'attack', need: 'six',   slots: 1, text: 'Deal 11.', fx: (T, d) => { T.dmg += 11 + d.a; } },
  feint:   { name: 'Feint',       kind: 'trick',  need: 'low',   slots: 1, text: 'The enemy’s attack loses 5 this round.', fx: T => { T.cut += 5; } },
  lunge:   { name: 'Lunge',       kind: 'attack', need: 'mid',   slots: 1, text: 'Deal 7.', fx: (T, d) => { T.dmg += 7 + d.a; } },
  twin:    { name: 'Twin Cut',    kind: 'attack', need: 'pair',  slots: 2, text: 'Two dice of one value. Deal both plus 5.', fx2: (T, a, b) => { T.dmg += a.v + b.v + 5 + a.a + b.a; } },
  eye:     { name: 'Evil Eye',    kind: 'curse',  need: 'low',   slots: 1, text: 'The enemy is Weakened this round and the next: its attacks lose 4.', fx: T => { T.weak = 2; } },
  hex:     { name: 'Hex',         kind: 'curse',  need: 'odd',   slots: 1, text: 'The enemy gains 2 Hex. At the end of every round it takes its Hex as damage. Guard does not stop it.', fx: T => { T.hex += 2; } },
  drain:   { name: 'Drain',       kind: 'attack', need: 'six',   slots: 1, text: 'Deal 6 and heal 3.', fx: (T, d) => { T.dmg += 6 + d.a; T.heal += 3; } },
  // found along the way
  lowblow: { name: 'Low Blow',    kind: 'attack', need: 'low',   slots: 1, text: 'Deal 6.', fx: (T, d) => { T.dmg += 6 + d.a; } },
  parry:   { name: 'Parry',       kind: 'guard',  need: 'mid',   slots: 1, text: 'Gain 7 Guard.', fx: (T, d) => { T.guard += 7 + d.g; } },
  sunder:  { name: 'Sunder',      kind: 'attack', need: 'high',  slots: 1, text: 'Deal 5. The enemy’s Guard counts for nothing this round.', fx: (T, d) => { T.dmg += 5 + d.a; T.pierce = true; } },
  wind:    { name: 'Second Wind', kind: 'trick',  need: 'low',   slots: 1, text: 'Heal 3.', fx: T => { T.heal += 3; } },
  vein:    { name: 'Open Vein',   kind: 'attack', need: 'odd',   slots: 1, text: 'Deal 3. The enemy gains 1 Hex.', fx: (T, d) => { T.dmg += 3 + d.a; T.hex += 1; } },
  hold:    { name: 'Hold Fast',   kind: 'guard',  need: 'pair',  slots: 2, text: 'Two dice of one value. Gain both plus 6 as Guard.', fx2: (T, a, b) => { T.guard += a.v + b.v + 6 + a.g + b.g; } },
};

const DICE = {
  plain:  { name: 'Die',          text: 'An ordinary die.' },
  oath:   { name: 'Oath die',     text: 'Sworn to protect. Gives 3 more Guard on a guarding art.' },
  grudge: { name: 'Grudge die',   text: 'Deals 3 more on an attack. It will not guard.' },
  bone:   { name: 'Knucklebone',  text: 'Lands only on 1 or 6.' },
  loaded: { name: 'Loaded die',   text: 'Lands only on 4, 5 or 6.' },
  pact:   { name: 'Pact die',     text: 'Always a 6. Each round you place it, you lose 1 Body.' },
};

const HEROES = {
  sworn: { name: 'The Sworn', line: 'The oath outlived the lord.', way: 'Heavy and patient. Turns the enemy’s blow against him.',
    body: 26, nerve: 2, dice: ['plain', 'plain', 'plain', 'oath'], arts: ['strike', 'guard', 'brace', 'riposte', 'hew'] },
  sellsword: { name: 'The Sellsword', line: 'Loyal while the purse is heavy.', way: 'Quick hands and a grudge. Makes much of a bad roll.',
    body: 22, nerve: 3, dice: ['plain', 'plain', 'plain', 'grudge'], arts: ['strike', 'guard', 'feint', 'lunge', 'twin'] },
  crone: { name: 'The Crone', line: 'Knows what the midwife buried.', way: 'Frail. Her curses grow every round she lives.',
    body: 18, nerve: 2, dice: ['plain', 'plain', 'plain', 'bone'], arts: ['strike', 'guard', 'eye', 'hex', 'drain'] },
};

const pick = (S, list) => list[Math.floor(rand(S) * list.length)];
// Every enemy shows what it will do before you place a die. Most of them attack on most rounds, and all of them get worse with time.
const FOES = {
  poacher: { name: 'The Poacher', line: 'The forest is the lord’s. The bow is his.', habit: 'Aims, then looses, and every aimed shot is worse than the last. Yields when nearly spent.',
    body: 44, breakAt: 8, yieldOk: true, yieldText: 'He takes your purse and your boots.',
    next(S) { const f = S.foe; const id = f.aim ? 'loose' : pick(S, f.last === 'fall' ? ['snap', 'aim'] : f.last === 'loose' ? ['snap', 'fall', 'aim'] : ['snap', 'snap', 'aim', 'aim', 'fall']); f.last = id;
      return { snap: { id, name: 'Snap Shot', atk: 12, text: 'A quick arrow.' }, aim: { id, name: 'Nock and Aim', atk: 6, text: 'A knife to keep you off. His next shot is aimed.' },
        loose: { id, name: 'Loose', atk: 22 + f.rage, text: 'The aimed arrow.' }, fall: { id, name: 'Fall Back', atk: 8, guard: 8, text: 'A parting arrow. He gains 8 Guard this round.' } }[id]; },
    after(S, it) { S.foe.aim = it.id === 'aim' ? 1 : 0; if (it.id === 'loose') S.foe.rage += 4; },
    end: { slain: 'The Poacher is dead. He had brothers.', broke: 'He throws down the bow. A man who owes you his life is worth more than his boots.', yield: 'He takes your purse and your boots. You walk home.' } },
  creditor: { name: 'The Creditor', line: 'It remembers what you owe.', habit: 'Its attacks grow by 1 every round. A Lien holds your highest die.',
    body: 56, breakAt: 0, yieldOk: true, yieldText: 'It adds a line to the ledger. You owe double.',
    next(S) { const f = S.foe, n = S.round - 1; const id = pick(S, f.last === 'shroud' ? ['collect', 'lien'] : f.last === 'lien' ? ['collect', 'collect', 'shroud'] : ['collect', 'collect', 'lien', 'lien', 'shroud']); f.last = id;
      return { collect: { id, name: 'Collect', atk: 11 + n, text: 'With interest.' }, lien: { id, name: 'Lien', atk: 9 + n, seize: true, text: 'It holds your highest die this round.' },
        shroud: { id, name: 'Shroud', atk: 6 + n, guard: 10, text: 'A cold hand. It gains 10 Guard this round.' } }[id]; },
    after() {},
    end: { slain: 'It folds the ledger and thins into the air. Nothing is written off.', broke: '', yield: 'It adds a line to the ledger. You owe double, and it knows where you sleep.' } },
  headsman: { name: 'The Headsman', line: 'Paid by the stroke.', habit: 'Heft, fall, wrench free, shove. Every fall is heavier. He does not accept surrender.',
    body: 76, breakAt: 0, yieldOk: false, yieldText: 'The sentence stands.',
    next(S) { const f = S.foe, id = ['heft', 'fall', 'rest', 'shove'][f.step % 4]; f.step++; f.last = id;
      return { heft: { id, name: 'Heft the Axe', atk: 8, guard: 6, text: 'The pommel first. He gains 6 Guard. The axe falls next round.' }, fall: { id, name: 'The Axe Falls', atk: 26 + f.rage, text: 'All of it, on you.' },
        rest: { id, name: 'Wrench It Free', text: 'No attack. The axe is stuck in the block.' }, shove: { id, name: 'Shove', atk: 14, text: 'The haft, in your ribs.' } }[id]; },
    after(S, it) { if (it.id === 'fall') S.foe.rage += 5; },
    end: { slain: 'The Headsman is down. The crowd came for a death and got one.', broke: '', yield: '' } },
};
const ORDER = ['poacher', 'creditor', 'headsman'];
const WOUND_AT = 7;     // lose this much Body in one round and a die is lamed
const MEND = 4;         // Body regained after a win
const REST = { body: 9, nerve: 1 };

// the only source of chance: a counter in the state, so a saved contest replays the same
function rand(S) { let a = S.seed = (S.seed + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
function rollDie(S, d) { const r = rand(S); d.v = d.kind === 'pact' ? 6 : d.kind === 'bone' ? (r < .5 ? 1 : 6) : d.kind === 'loaded' ? 4 + Math.floor(r * 3) : d.lame ? 1 + Math.floor(r * 3) : 1 + Math.floor(r * 6); }
const newDie = (S, kind) => ({ id: S.dice.length, kind, lame: false, v: 1, at: null, seized: false });

function start(hero, seed) { const H = HEROES[hero];
  const S = { v: 2, seed: seed | 0, stage: 0, phase: 'fight', round: 0, over: null, fell: null, offer: null, intent: null, log: [],
    hero: { id: hero, body: H.body, max: H.body, nerve: H.nerve, wounds: 0, arts: H.arts.slice() }, foe: null, dice: [] };
  H.dice.forEach(k => S.dice.push(newDie(S, k))); beginFight(S); return S; }
function beginFight(S) { const id = ORDER[S.stage], F = FOES[id]; S.phase = 'fight'; S.round = 0; S.fell = null; S.offer = null;
  S.foe = { id, body: F.body, max: F.body, hex: 0, weak: 0, aim: 0, rage: 0, step: 0, last: null }; nextRound(S); }
function nextRound(S) { S.round++; S.intent = FOES[S.foe.id].next(S);
  for (const d of S.dice) { d.at = null; d.seized = false; rollDie(S, d); }
  if (S.intent.seize) S.dice.reduce((a, d) => d.v > a.v ? d : a).seized = true; }

// why this die cannot go on this art, or null if it can
function refusal(S, die, art) { const A = ARTS[art], on = S.dice.filter(d => d.at === art);
  if (S.phase !== 'fight') return 'No contest is under way.';
  if (!S.hero.arts.includes(art)) return 'You do not know this art.';
  if (die.seized) return 'This die is held.';
  if (die.at) return 'This die is already placed.';
  if (die.kind === 'grudge' && A.kind === 'guard') return 'The Grudge die will not guard.';
  if (A.slots && on.length >= A.slots) return 'This art is full.';
  if (A.need === 'pair') return on.length && on[0].v !== die.v ? `${A.name} needs two dice of one value.` : null;
  return NEED[A.need].ok(die.v) ? null : `${A.name} needs ${NEED[A.need].label}.`; }
function place(S, id, art) { const d = S.dice[id]; if (refusal(S, d, art)) return false; d.at = art; return true; }
function unplace(S, id) { if (S.phase === 'fight') S.dice[id].at = null; }
function reroll(S) { const free = S.dice.filter(d => !d.at && !d.seized); if (S.phase !== 'fight' || S.hero.nerve < 1 || !free.length) return false; S.hero.nerve--; free.forEach(d => rollDie(S, d)); return true; }

// what the dice on the table would do if the round ended now
function tally(S) { const T = { dmg: 0, guard: 0, cut: 0, heal: 0, hex: 0, weak: 0, idle: 0, pay: 0, pierce: false }, it = S.intent, f = S.foe, h = S.hero;
  for (const art of h.arts) { const A = ARTS[art], on = S.dice.filter(d => d.at === art).map(d => ({ v: d.v, g: d.kind === 'oath' ? 3 : 0, a: d.kind === 'grudge' ? 3 : 0 }));
    if (A.fx2) { if (on.length === 2) A.fx2(T, on[0], on[1], it); else T.idle += on.length; } else on.forEach(d => A.fx(T, d, it)); }
  T.pay = S.dice.filter(d => d.at && d.kind === 'pact').length;
  T.dealt = Math.max(0, T.dmg - (T.pierce ? 0 : it.guard || 0));
  T.incoming = it.atk == null ? null : Math.max(0, it.atk - T.cut - (f.weak > 0 || T.weak ? 4 : 0));
  T.taken = T.incoming == null ? 0 : Math.max(0, T.incoming - T.guard);
  T.tick = f.hex + T.hex;
  const F = FOES[f.id], after = f.body - T.dealt, down = b => b <= 0 ? 'slain' : b <= F.breakAt ? 'broke' : null;
  T.bled = T.pay >= h.body;                                           // the Pact die is paid first
  T.fells = T.bled ? null : down(after);                              // the enemy falls to your blow, before it acts
  T.dies = T.bled || (!T.fells && T.taken >= Math.min(h.max, h.body - T.pay + T.heal));
  T.wound = !T.fells && !T.dies && T.taken >= WOUND_AT;
  T.fellsLate = !T.fells && !T.dies && T.tick > 0 ? down(after - T.tick) : null;   // or to its Hex, after it has acted
  return T; }

function commit(S) { if (S.phase !== 'fight') return S; const T = tally(S), h = S.hero, f = S.foe, F = FOES[f.id], it = S.intent, log = [];
  const lose = () => { S.phase = 'over'; S.over = { result: 'dead', stage: S.stage, round: S.round }; S.log = log; return S; };
  const win = how => { S.log = log; S.fell = how; h.body = Math.min(h.max, h.body + MEND);
    if (S.stage === ORDER.length - 1) { S.phase = 'over'; S.over = { result: 'won', stage: S.stage, round: S.round }; } else { S.phase = 'reward'; S.offer = makeOffer(S); } return S; };
  if (T.pay) { h.body -= T.pay; log.push(`The Pact die takes ${T.pay}.`); if (h.body <= 0) return lose(); }
  if (T.weak) { f.weak = Math.max(f.weak, T.weak); log.push('The Evil Eye is on it.'); }
  if (T.hex) { f.hex += T.hex; log.push(`Hex rises to ${f.hex}.`); }
  if (T.heal) { h.body = Math.min(h.max, h.body + T.heal); log.push(`You heal ${T.heal}.`); }
  if (T.dmg) { f.body -= T.dealt; log.push(T.dealt < T.dmg ? `You strike for ${T.dmg}. Its Guard stops ${T.dmg - T.dealt}.` : `You strike for ${T.dealt}.`); }
  if (T.fells) return win(T.fells);
  if (it.atk != null) { h.body -= T.taken; log.push(T.taken ? `${it.name}: you take ${T.taken}.` : `${it.name}: you take nothing.`);
    if (h.body <= 0) return lose();
    if (T.taken >= WOUND_AT) { const d = S.dice.find(d => d.kind === 'plain' && !d.lame); h.wounds++; if (d) d.lame = true; log.push(d ? 'A wound. One die is lamed: it rolls 1 to 3 until it mends.' : 'A wound.'); } }
  else log.push(`${it.name}.`);
  if (f.hex) { f.body -= f.hex; log.push(`The Hex takes ${f.hex}.`); if (T.fellsLate) return win(T.fellsLate); }
  if (f.weak) f.weak--;
  F.after(S, it); S.log = log; nextRound(S); return S; }

function yieldNow(S) { if (S.phase !== 'fight' || !FOES[S.foe.id].yieldOk) return false; S.phase = 'over'; S.over = { result: 'yield', stage: S.stage, round: S.round }; S.log = ['You yield.']; return true; }

// after a win: one art, one art or die, or rest
function makeOffer(S) { const arts = Object.keys(ARTS).filter(a => !S.hero.arts.includes(a)), take = () => arts.splice(Math.floor(rand(S) * arts.length), 1)[0];
  const dice = Object.keys(DICE).filter(k => k === 'plain' || !S.dice.some(d => d.kind === k));
  return [{ type: 'art', id: take() }, rand(S) < .6 ? { type: 'die', id: pick(S, dice) } : { type: 'art', id: take() }, { type: 'rest' }]; }
function choose(S, i) { if (S.phase !== 'reward' || !S.offer[i]) return false; const o = S.offer[i], h = S.hero;
  if (o.type === 'art') h.arts.push(o.id); else if (o.type === 'die') S.dice.push(newDie(S, o.id));
  else { h.body = Math.min(h.max, h.body + REST.body); h.nerve += REST.nerve; const d = S.dice.find(d => d.lame); if (d) { d.lame = false; h.wounds = Math.max(0, h.wounds - 1); } }
  S.stage++; beginFight(S); return true; }

const api = { NEED, ARTS, DICE, HEROES, FOES, ORDER, WOUND_AT, MEND, REST, start, place, unplace, reroll, refusal, tally, commit, yieldNow, choose };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Contest = api;
})(typeof self !== 'undefined' ? self : this);
