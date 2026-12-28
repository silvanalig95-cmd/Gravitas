// Gravitas — the Contest, with cards. The second candidate for the core of the game, built to be compared with the dice.
// Two kinds of contest share one frame: the other side shows its move, you draw a hand, you spend Effort to play from it.
// A fight is played from your fight deck and a talk from your talk deck. The two decks never mix.
// Pure rules: no page, no clock, no hidden randomness. The whole state is plain data and can be saved at any point.
(function (root) {
'use strict';

const EFFORT = 3;       // Effort each round
const HAND = 5;         // cards drawn each round
const WOUND_AT = 7;     // lose this much Body in one round of a fight and a Wound joins your fight deck
const MEND = 4;         // Body regained after a fight is won
const REST = { body: 9, nerve: 1 };
const ANGER = 3;        // at this much Anger the other side stops talking
const STORM = 10;       // and the terms move this far against you
const RATTLE_AT = 7;    // give this much ground in one round of a talk and you are Rattled
const SETTLE = 4;       // settle early and it has the last word: the terms move this far its way
const WEAK = 6;         // what a Weakened opponent loses from every attack or press
const TIERS = ['Common', 'Uncommon', 'Rare', 'Burden'];
// where the terms stand when a talk closes, from best to worst
const BANDS = [{ id: 'written', at: 30, name: 'Written off' }, { id: 'fair', at: 10, name: 'Fair terms' }, { id: 'its', at: -10, name: 'Its terms' }, { id: 'ruin', at: -Infinity, name: 'Ruinous terms' }];
const grade = t => BANDS.find(b => t >= b.at).id;

// the only source of chance: a counter in the state, so a saved contest replays the same
function rand(S) { let a = S.seed = (S.seed + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const pick = (S, list) => list[Math.floor(rand(S) * list.length)];
function shuffle(S, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand(S) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// what a card can do. In a fight you hit its Body through its Guard; in a talk you press the terms through its Resolve.
function hit(S, n) { const f = S.foe; n += S.turn.edge; const g = Math.min(f.guard, n); f.guard -= g; f.body -= n - g; S.turn.attacks++; S.log.push(g ? `You strike for ${n}. Its Guard stops ${g}.` : `You strike for ${n}.`); }
function press(S, n, through) { const f = S.foe; n += S.turn.edge + S.hero.lever; const g = through ? 0 : Math.min(f.guard, n); f.guard -= g; f.terms += n - g; S.turn.attacks++; S.log.push(g ? `You press for ${n}. Its Resolve stops ${g}.` : `You press for ${n}.`); }
function block(S, n) { S.hero.guard += n; }
function heal(S, n) { const h = S.hero, was = h.body; h.body = Math.min(h.max, h.body + n); S.log.push(`You heal ${h.body - was}.`); }
function pay(S, n, line) { S.hero.body -= n; S.log.push(line); }
function give(S, n, line) { S.foe.terms -= n; S.log.push(line); }
function anger(S, n) { const f = S.foe; f.anger = Math.max(0, f.anger + n); S.log.push(n > 0 ? `Its Anger rises to ${f.anger}.` : `Its Anger falls to ${f.anger}.`); }
function gain(S, id, deck) { if (deck) S.decks[deck].push(id); S.discard.push({ uid: S.uid++, id }); }   // deck: the card is kept after this contest
const wounds = S => S.decks.fight.filter(c => c === 'wound').length;

// deck: which deck the card belongs to. tier: 0 Common, 1 Uncommon, 2 Rare, 3 Burden.
// spent: gone for the rest of the contest once played. chance: the card draws or gambles, so its result cannot be known before it is played.
const CARDS = {
  // ---- the fight deck
  strike:    { deck: 'fight', name: 'Strike',       type: 'attack', cost: 1, tier: 0, text: 'Deal 7.', play: S => hit(S, 7) },
  guard:     { deck: 'fight', name: 'Guard',        type: 'guard',  cost: 1, tier: 0, text: 'Gain 7 Guard.', play: S => block(S, 7) },
  brace:     { deck: 'fight', name: 'Brace',        type: 'guard',  cost: 0, tier: 0, text: 'Gain 4 Guard.', play: S => block(S, 4) },
  lowblow:   { deck: 'fight', name: 'Low Blow',     type: 'attack', cost: 0, tier: 0, text: 'Deal 4.', play: S => hit(S, 4) },
  parry:     { deck: 'fight', name: 'Parry',        type: 'guard',  cost: 1, tier: 0, text: 'Gain 9 Guard.', play: S => block(S, 9) },
  wind:      { deck: 'fight', name: 'Second Wind',  type: 'trick',  cost: 1, tier: 0, spent: true, text: 'Heal 5. Once in a fight.', play: S => heal(S, 5) },
  vein:      { deck: 'fight', name: 'Open Vein',    type: 'attack', cost: 1, tier: 0, text: 'Deal 4. The enemy gains 1 Hex.', play: S => { hit(S, 4); S.foe.hex += 1; } },
  riposte:   { deck: 'fight', name: 'Riposte',      type: 'guard',  cost: 1, tier: 1, text: 'Gain 5 Guard. If the enemy attacks this round, deal 7.', play: S => { block(S, 5); if (S.intent.atk != null) hit(S, 7); } },
  hew:       { deck: 'fight', name: 'Hew',          type: 'attack', cost: 2, tier: 1, text: 'Deal 18.', play: S => hit(S, 18) },
  feint:     { deck: 'fight', name: 'Feint',        type: 'trick',  cost: 0, tier: 1, text: 'The enemy’s attack loses 5 this round.', play: S => { S.turn.cut += 5; } },
  lunge:     { deck: 'fight', name: 'Lunge',        type: 'attack', cost: 1, tier: 1, text: 'Deal 10.', play: S => hit(S, 10) },
  twin:      { deck: 'fight', name: 'Twin Cut',     type: 'attack', cost: 1, tier: 1, text: 'Deal 6. If you have already attacked this round, deal 6 more.', play: S => { const again = S.turn.attacks > 0; hit(S, 6); if (again) hit(S, 6); } },
  hex:       { deck: 'fight', name: 'Hex',          type: 'curse',  cost: 1, tier: 1, text: 'The enemy gains 4 Hex. At the end of every round it takes its Hex as damage. Guard does not stop it.', play: S => { S.foe.hex += 4; S.log.push(`Hex rises to ${S.foe.hex}.`); } },
  eye:       { deck: 'fight', name: 'Evil Eye',     type: 'curse',  cost: 1, tier: 1, text: 'The enemy is Weakened this round and the next: its attacks lose 6.', play: S => { S.foe.weak = Math.max(S.foe.weak, 2); S.log.push('The Evil Eye is on it.'); } },
  drain:     { deck: 'fight', name: 'Drain',        type: 'attack', cost: 2, tier: 1, text: 'Deal 9 and heal 4.', play: S => { hit(S, 9); heal(S, 4); } },
  sunder:    { deck: 'fight', name: 'Sunder',       type: 'attack', cost: 1, tier: 1, text: 'Break the enemy’s Guard, then deal 6.', play: S => { S.foe.guard = 0; hit(S, 6); } },
  hold:      { deck: 'fight', name: 'Hold Fast',    type: 'guard',  cost: 2, tier: 1, text: 'Gain 16 Guard.', play: S => block(S, 16) },
  quick:     { deck: 'fight', name: 'Quick Hands',  type: 'trick',  cost: 0, tier: 1, chance: true, text: 'Draw 2 cards.', play: S => draw(S, 2) },
  bide:      { deck: 'fight', name: 'Bide',         type: 'guard',  cost: 1, tier: 1, text: 'Gain 4 Guard. Next round you have 1 more Effort.', play: S => { block(S, 4); S.hero.bonus += 1; } },
  hound:     { deck: 'fight', name: 'The Hound',    type: 'companion', cost: 1, tier: 1, text: 'Deal 5 and gain 5 Guard.', play: S => { block(S, 5); hit(S, 5); } },
  oath:      { deck: 'fight', name: 'Oath',         type: 'guard',  cost: 1, tier: 2, text: 'Gain 6 Guard. The Guard you hold when this round ends stays for the next.', play: S => { block(S, 6); S.hero.keep = true; } },
  grudge:    { deck: 'fight', name: 'Grudge',       type: 'trick',  cost: 0, tier: 2, text: 'Your attacks deal 3 more this round.', play: S => { S.turn.edge += 3; } },
  bones:     { deck: 'fight', name: 'Knucklebones', type: 'trick',  cost: 0, tier: 2, chance: true, text: 'An even chance: gain 2 Effort, or lose 2 Body.', play: S => { if (rand(S) < .5) { S.turn.effort += 2; S.log.push('The bones fall well. 2 Effort.'); } else pay(S, 2, 'The bones fall badly. You lose 2.'); } },
  pact:      { deck: 'fight', name: 'Pact',         type: 'trick',  cost: 0, tier: 2, text: 'Gain 2 Effort. Lose 2 Body.', play: S => { S.turn.effort += 2; pay(S, 2, 'The Pact takes 2.'); } },
  reckoning: { deck: 'fight', name: 'Reckoning',    type: 'attack', cost: 2, tier: 2, text: 'Deal 8, and 6 more for each Wound in your deck.', play: S => hit(S, 8 + 6 * wounds(S)) },
  bloodprice:{ deck: 'fight', name: 'Blood Price',  type: 'attack', cost: 1, tier: 2, text: 'Deal 15. A Wound joins your deck.', play: S => { hit(S, 15); gain(S, 'wound', 'fight'); } },
  // ---- the talk deck
  argue:     { deck: 'parley', name: 'Argue',          type: 'attack', cost: 1, tier: 0, text: 'Press 7.', play: S => press(S, 7) },
  firm:      { deck: 'parley', name: 'Stand Firm',     type: 'guard',  cost: 1, tier: 0, text: 'Gain 7 Composure.', play: S => block(S, 7) },
  plain:     { deck: 'parley', name: 'Plain Speech',   type: 'attack', cost: 0, tier: 0, text: 'Press 3.', play: S => press(S, 3) },
  flatter:   { deck: 'parley', name: 'Flatter',        type: 'attack', cost: 1, tier: 0, text: 'Press 4 and gain 4 Composure.', play: S => { block(S, 4); press(S, 4); } },
  soft:      { deck: 'parley', name: 'Soft Answer',    type: 'trick',  cost: 0, tier: 0, text: 'Its Anger falls by 1. Gain 3 Composure.', play: S => { block(S, 3); if (S.foe.anger) anger(S, -1); } },
  threaten:  { deck: 'parley', name: 'Threaten',       type: 'attack', cost: 1, tier: 1, text: 'Press 14. Its Anger rises by 1.', play: S => { press(S, 14); anger(S, 1); } },
  haggle:    { deck: 'parley', name: 'Haggle',         type: 'attack', cost: 1, tier: 1, text: 'Press 5. If you have already pressed this round, press 5 more.', play: S => { const again = S.turn.attacks > 0; press(S, 5); if (again) press(S, 5); } },
  bluff:     { deck: 'parley', name: 'Bluff',          type: 'trick',  cost: 0, tier: 1, text: 'Its press loses 5 this round.', play: S => { S.turn.cut += 5; } },
  callit:    { deck: 'parley', name: 'Call the Bluff', type: 'attack', cost: 1, tier: 1, text: 'Break its Resolve, then press 6.', play: S => { S.foe.guard = 0; press(S, 6); } },
  doubt:     { deck: 'parley', name: 'Sow Doubt',      type: 'curse',  cost: 1, tier: 1, text: 'It gains 2 Doubt. At the end of every round the terms move your way by its Doubt. Resolve does not stop it.', play: S => { S.foe.hex += 2; S.log.push(`Doubt rises to ${S.foe.hex}.`); } },
  stare:     { deck: 'parley', name: 'Evil Eye',       type: 'curse',  cost: 1, tier: 1, text: 'It is Weakened this round and the next: its presses lose 6.', play: S => { S.foe.weak = Math.max(S.foe.weak, 2); S.log.push('The Evil Eye is on it.'); } },
  silence:   { deck: 'parley', name: 'Long Silence',   type: 'guard',  cost: 1, tier: 1, text: 'Gain 5 Composure. Next round you have 1 more Effort.', play: S => { block(S, 5); S.hero.bonus += 1; } },
  witness:   { deck: 'parley', name: 'Call a Witness', type: 'attack', cost: 2, tier: 1, text: 'Press 17.', play: S => press(S, 17) },
  word:      { deck: 'parley', name: 'Your Word',      type: 'attack', cost: 1, tier: 2, text: 'Press 9. Resolve does not stop it.', play: S => press(S, 9, true) },
  ground:    { deck: 'parley', name: 'Give Ground',    type: 'trick',  cost: 0, tier: 2, text: 'The terms move 4 its way. Gain 2 Effort.', play: S => { S.turn.effort += 2; give(S, 4, 'You give 4.'); } },
  lots:      { deck: 'parley', name: 'Cast Lots',      type: 'trick',  cost: 0, tier: 2, chance: true, text: 'An even chance: gain 2 Effort, or the terms move 3 its way.', play: S => { if (rand(S) < .5) { S.turn.effort += 2; S.log.push('The lots fall well. 2 Effort.'); } else give(S, 3, 'The lots fall badly. You give 3.'); } },
  lever:     { deck: 'parley', name: 'Leverage',       type: 'trick',  cost: 1, tier: 2, spent: true, text: 'Your presses move 2 more for the rest of the talk. Once in a talk.', play: S => { S.hero.lever += 2; } },
  wine:      { deck: 'parley', name: 'Send for Wine',  type: 'guard',  cost: 1, tier: 2, spent: true, text: 'The talk lasts one round longer. Gain 4 Composure. Once in a talk.', play: S => { S.foe.patience += 1; block(S, 4); } },
  // ---- burdens can turn up in either deck
  wound:     { deck: 'any', name: 'Wound', type: 'burden', cost: null, tier: 3, text: 'Cannot be played. It takes a place in your hand until it is mended.' },
  debt:      { deck: 'any', name: 'Debt',  type: 'burden', cost: null, tier: 3, text: 'Cannot be played. When you draw it, you have 1 less Effort this round.' },
  rattled:   { deck: 'any', name: 'Rattled', type: 'burden', cost: null, tier: 3, text: 'Cannot be played. It takes a place in your hand for the rest of the talk.' },
};
const BASIC = ['strike', 'guard', 'argue', 'firm'];

const HEROES = {
  sworn: { name: 'The Sworn', line: 'The oath outlived the lord.', way: 'Heavy and patient in a fight. Blunt in a talk, but his word is believed.',
    body: 26, nerve: 2, fight: ['strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'brace', 'riposte', 'hew', 'oath'],
    parley: ['argue', 'argue', 'argue', 'firm', 'firm', 'firm', 'plain', 'word', 'threaten'] },
  sellsword: { name: 'The Sellsword', line: 'Loyal while the purse is heavy.', way: 'Quick hands and a grudge. Haggles as he fights: the order of his cards matters.',
    body: 22, nerve: 3, fight: ['strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'feint', 'lunge', 'twin', 'grudge'],
    parley: ['argue', 'argue', 'argue', 'firm', 'firm', 'haggle', 'bluff', 'ground', 'threaten'] },
  crone: { name: 'The Crone', line: 'Knows what the midwife buried.', way: 'Frail. Her curses and her doubts grow every round.',
    body: 20, nerve: 2, fight: ['strike', 'strike', 'guard', 'guard', 'guard', 'hex', 'hex', 'eye', 'drain', 'bones'],
    parley: ['argue', 'argue', 'firm', 'firm', 'firm', 'doubt', 'doubt', 'stare', 'lots'] },
};

// Every opponent shows what it will do before you play a card. All of them get worse with time.
const FOES = {
  poacher: { arena: 'fight', name: 'The Poacher', line: 'The forest is the lord’s. The bow is his.', habit: 'Aims, then looses, and every aimed shot is worse than the last.',
    body: 50, breakAt: 8, yieldOk: true, yieldText: 'He takes your purse and your boots.',
    next(S) { const f = S.foe; const id = f.aim ? 'loose' : pick(S, f.last === 'fall' ? ['snap', 'aim'] : f.last === 'loose' ? ['snap', 'fall', 'aim'] : ['snap', 'snap', 'aim', 'aim', 'fall']); f.last = id;
      return { snap: { id, name: 'Snap Shot', atk: 12, text: 'A quick arrow.' }, aim: { id, name: 'Nock and Aim', atk: 6, text: 'A knife to keep you off. His next shot is aimed.' },
        loose: { id, name: 'Loose', atk: 22 + f.rage, text: 'The aimed arrow.' }, fall: { id, name: 'Fall Back', atk: 8, guard: 8, text: 'A parting arrow. He gains 8 Guard this round.' } }[id]; },
    after(S, it) { S.foe.aim = it.id === 'aim' ? 1 : 0; if (it.id === 'loose') S.foe.rage += 4; },
    end: { slain: 'The Poacher is dead. He had brothers.', broke: 'He throws down the bow. A man who owes you his life is worth more than his boots.', yield: 'He takes your purse and your boots. You walk home.' } },
  creditor: { arena: 'parley', name: 'The Creditor', line: 'It remembers what you owe.', habit: 'A talk, not a fight. After six rounds the deal closes where the terms stand. Its presses grow by 2 every round.',
    patience: 6, terms: -10,
    next(S) { const f = S.foe, n = 2 * (S.round - 1); const id = pick(S, f.last === 'ledger' ? ['claim', 'marker'] : f.last === 'marker' ? ['claim', 'claim', 'ledger'] : ['claim', 'claim', 'marker', 'ledger', 'ledger']); f.last = id;
      return { claim: { id, name: 'Presses Its Claim', atk: 14 + n, text: 'With interest.' }, marker: { id, name: 'Calls a Marker', atk: 10 + n, guard: 4, debt: true, text: 'It gains 4 Resolve this round. A Debt joins your deck for the rest of the talk.' },
        ledger: { id, name: 'Cites the Ledger', atk: 6 + n, guard: 12, text: 'Every line of it. It gains 12 Resolve this round.' } }[id]; },
    after(S, it) { if (it.debt) { gain(S, 'debt'); S.last.push('A Debt joins your deck.'); } },
    end: { written: 'It closes the ledger. For once, nothing is owed.', fair: 'It will be back on the agreed day, and no sooner.', its: 'You sign where it points. The Debt goes with you.',
      ruin: 'It smiles, which is worse. Two Debts go with you.', anger: 'It stops talking.' } },
  headsman: { arena: 'fight', name: 'The Headsman', line: 'Paid by the stroke.', habit: 'Heft, fall, wrench free, shove. Every fall is heavier. He does not accept surrender.',
    body: 80, breakAt: 0, yieldOk: false, yieldText: 'The sentence stands.',
    next(S) { const f = S.foe, id = ['heft', 'fall', 'rest', 'shove'][f.step % 4]; f.step++; f.last = id;
      return { heft: { id, name: 'Heft the Axe', atk: 8, guard: 6, text: 'The pommel first. He gains 6 Guard. The axe falls next round.' }, fall: { id, name: 'The Axe Falls', atk: 26 + f.rage, text: 'All of it, on you.' },
        rest: { id, name: 'Wrench It Free', text: 'No attack. The axe is stuck in the block.' }, shove: { id, name: 'Shove', atk: 14, text: 'The haft, in your ribs.' } }[id]; },
    after(S, it) { if (it.id === 'fall') S.foe.rage += 5; },
    end: { slain: 'The Headsman is down. The crowd came for a death and got one.' } },
};
const ORDER = ['poacher', 'creditor', 'headsman'];

function start(hero, seed) { const H = HEROES[hero];
  const S = { v: 2, seed: seed | 0, stage: 0, phase: 'play', arena: 'fight', round: 0, over: null, fell: null, deal: null, offer: null, picks: 0, intent: null, log: [], last: [], uid: 1,
    hero: { id: hero, body: H.body, max: H.body, nerve: H.nerve, guard: 0, keep: false, bonus: 0, lever: 0 }, turn: null, foe: null,
    decks: { fight: H.fight.slice(), parley: H.parley.slice() }, draw: [], hand: [], discard: [], spent: [] };
  begin(S); return S; }
function begin(S) { const id = ORDER[S.stage], F = FOES[id], h = S.hero; S.phase = 'play'; S.arena = F.arena; S.round = 0; S.fell = null; S.offer = null; S.last = [];
  S.foe = { id, body: F.body || 0, max: F.body || 0, guard: 0, hex: 0, weak: 0, aim: 0, rage: 0, step: 0, last: null, terms: F.terms || 0, anger: 0, patience: F.patience || 0 };
  S.draw = shuffle(S, S.decks[S.arena].map(id => ({ uid: S.uid++, id }))); S.hand = []; S.discard = []; S.spent = []; h.guard = 0; h.keep = false; h.bonus = 0; h.lever = 0; nextRound(S); }
function nextRound(S) { const h = S.hero; S.round++; S.log = []; S.intent = FOES[S.foe.id].next(S); S.foe.guard = S.intent.guard || 0;
  if (!h.keep) h.guard = 0; h.keep = false; S.turn = { effort: EFFORT + h.bonus, attacks: 0, edge: 0, cut: 0 }; h.bonus = 0; draw(S, HAND); }
function draw(S, n) { for (let i = 0; i < n; i++) { if (!S.draw.length) { if (!S.discard.length) return; S.draw = shuffle(S, S.discard); S.discard = []; }
    const c = S.draw.pop(); S.hand.push(c); if (c.id === 'debt') { S.turn.effort = Math.max(0, S.turn.effort - 1); S.log.push('A Debt comes due. 1 less Effort.'); } } }

const fallen = (S, body) => body <= 0 ? 'slain' : body <= FOES[S.foe.id].breakAt ? 'broke' : null;
const clear = S => { S.hand = []; S.draw = []; S.discard = []; S.spent = []; };
function lose(S) { S.phase = 'over'; S.over = { result: 'dead', stage: S.stage, round: S.round }; }
function prize(S, picks) { if (S.stage === ORDER.length - 1) { S.phase = 'over'; S.over = { result: 'won', stage: S.stage, round: S.round }; return; }
  S.phase = 'reward'; S.picks = picks; S.offer = picks ? makeOffer(S) : [{ type: 'rest' }]; if (!picks) S.picks = 1; }
function win(S, how) { const h = S.hero; S.fell = how; h.body = Math.min(h.max, h.body + MEND); if (how === 'broke') h.nerve++; clear(S); prize(S, 1); }   // a spared enemy is worth 1 Nerve
// a talk closes: when its patience runs out, when you settle, or when its Anger boils over
function close(S, why) { const f = S.foe; if (why === 'anger') { f.terms -= STORM; S.log.push(`It stops talking. The terms move ${STORM} against you.`); }
  const band = grade(f.terms); S.fell = band; S.deal = { band, terms: f.terms, why }; S.last = S.log.slice();
  if (band === 'its') S.decks.fight.push('debt'); if (band === 'ruin') S.decks.fight.push('debt', 'debt');
  clear(S); prize(S, band === 'written' ? 2 : band === 'ruin' ? 0 : 1); }

// why this card cannot be played, or null if it can
function refusal(S, card) { const K = CARDS[card.id];
  if (S.phase !== 'play') return 'No contest is under way.';
  if (K.type === 'burden') return 'A burden cannot be played.';
  return K.cost > S.turn.effort ? `${K.name} costs ${K.cost} Effort.` : null; }
function play(S, uid) { const i = S.hand.findIndex(c => c.uid === uid); if (i < 0 || refusal(S, S.hand[i])) return false; const card = S.hand[i], K = CARDS[card.id];
  S.turn.effort -= K.cost; S.hand.splice(i, 1); (K.spent ? S.spent : S.discard).push(card); K.play(S);
  if (S.hero.body <= 0) { lose(S); return true; }
  if (S.arena === 'fight') { const how = fallen(S, S.foe.body); if (how) { S.last = S.log.slice(); win(S, how); } }
  else if (S.foe.anger >= ANGER) close(S, 'anger');
  return true; }
// Nerve: throw the hand away and draw as many again
function nerve(S) { const n = S.hand.length; if (S.phase !== 'play' || S.hero.nerve < 1 || !n) return false; S.hero.nerve--; S.discard.push(...S.hand); S.hand = []; S.log.push('You steel yourself and look again.'); draw(S, n); return true; }

// what happens if the round ends now
function preview(S) { const it = S.intent, f = S.foe, h = S.hero, P = { tick: f.hex, guard: h.guard };
  P.incoming = it.atk == null ? null : Math.max(0, it.atk - S.turn.cut - (f.weak > 0 ? WEAK : 0));
  P.taken = P.incoming == null ? 0 : Math.max(0, P.incoming - h.guard);
  if (S.arena === 'fight') { P.dies = P.taken >= h.body; P.wound = !P.dies && P.taken >= WOUND_AT; P.fellsLate = !P.dies && P.tick > 0 ? fallen(S, f.body - P.tick) : null; }
  else { P.terms = f.terms - P.taken + P.tick; P.band = grade(P.terms); P.final = S.round >= f.patience; P.rattled = !P.final && P.taken >= RATTLE_AT; }
  return P; }

function endRound(S) { if (S.phase !== 'play') return S; const P = preview(S), h = S.hero, f = S.foe, F = FOES[f.id], it = S.intent, out = S.log.slice();
  S.last = out;
  if (S.arena === 'fight') {
    if (it.atk != null) { h.body -= P.taken; out.push(P.taken ? `${it.name}: you take ${P.taken}.` : `${it.name}: you take nothing.`);
      if (h.body <= 0) { lose(S); return S; }
      if (P.taken >= WOUND_AT) { gain(S, 'wound', 'fight'); out.push('A wound. A Wound joins your fight deck until it is mended.'); } }
    else out.push(`${it.name}.`);
    if (f.hex) { f.body -= f.hex; out.push(`The Hex takes ${f.hex}.`); const how = fallen(S, f.body); if (how) { win(S, how); return S; } } }
  else { f.terms -= P.taken; out.push(P.taken ? `${it.name}: the terms move ${P.taken} its way.` : `${it.name}: you give nothing.`);
    if (f.hex) { f.terms += f.hex; out.push(`Doubt moves the terms ${f.hex} your way.`); }
    if (S.round >= f.patience) { S.log = out; close(S, 'time'); return S; }
    if (P.taken >= RATTLE_AT) { gain(S, 'rattled'); out.push('Rattled. A dead card joins your deck for the rest of the talk.'); } }
  if (f.weak) f.weak--;
  F.after(S, it); S.discard.push(...S.hand); S.hand = []; nextRound(S); return S; }

// give up a fight, or close a talk where the terms stand
function yieldNow(S) { if (S.phase !== 'play') return false; if (S.arena === 'parley') { S.foe.terms -= SETTLE; S.log.push(`You settle. It has the last word: the terms move ${SETTLE} its way.`); close(S, 'settle'); return true; }
  if (!FOES[S.foe.id].yieldOk) return false; S.phase = 'over'; S.over = { result: 'yield', stage: S.stage, round: S.round }; S.last = ['You yield.']; return true; }

// after a contest: a fight card, then a talk card if a talk comes next (otherwise a second fight card or the chance to lay one down), or rest
function makeOffer(S) { const had = [], next = FOES[ORDER[S.stage + 1]];
  const card = deck => { for (;;) { const r = rand(S), t = r < .5 ? 0 : r < .86 ? 1 : 2, id = pick(S, Object.keys(CARDS).filter(k => CARDS[k].deck === deck && CARDS[k].tier === t && !BASIC.includes(k)));
    if (!had.includes(id)) { had.push(id); return { type: 'card', id }; } } };
  return [card('fight'), next.arena === 'parley' ? card('parley') : rand(S) < .35 ? { type: 'shed' } : card('fight'), { type: 'rest' }]; }
function took(S) { S.picks--; if (S.picks <= 0 || S.offer.every(o => o.taken)) { S.stage++; begin(S); } else S.phase = 'reward'; }
function choose(S, i) { if (S.phase !== 'reward' || !S.offer[i] || S.offer[i].taken) return false; const o = S.offer[i], h = S.hero;
  if (o.type === 'shed') { S.phase = 'shed'; S.shedding = i; return true; }
  if (o.type === 'card') S.decks[CARDS[o.id].deck].push(o.id);
  else { h.body = Math.min(h.max, h.body + REST.body); h.nerve += REST.nerve; const w = S.decks.fight.indexOf('wound'); if (w >= 0) S.decks.fight.splice(w, 1); }
  o.taken = true; took(S); return true; }
// lay one card down for good, from either deck
function shed(S, deck, i) { if (S.phase !== 'shed' || !S.decks[deck] || S.decks[deck][i] == null || S.decks[deck].length < 4) return false;
  S.decks[deck].splice(i, 1); S.offer[S.shedding].taken = true; took(S); return true; }
function keep(S) { if (S.phase !== 'shed') return false; S.phase = 'reward'; return true; }   // change your mind about laying a card down

const api = { EFFORT, HAND, WOUND_AT, MEND, REST, ANGER, STORM, RATTLE_AT, SETTLE, WEAK, TIERS, BANDS, grade, CARDS, HEROES, FOES, ORDER, wounds, start, play, nerve, refusal, preview, endRound, yieldNow, choose, shed, keep };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Contest = api;
})(typeof self !== 'undefined' ? self : this);
