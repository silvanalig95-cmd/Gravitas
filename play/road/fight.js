// Gravitas — the fight. One aspect of the game: it opens when a fight arises and closes back to the road.
// Each round the enemy shows its move, you draw a hand from your fight deck, and you spend Effort to play from it.
// What you are shapes your cards: Might adds to attacks, Finesse to guards, Wits to curses, Presence to companions, and gear adds its own.
// Pure rules. The character lives in S.me and outlasts the fight; S.fight is the fight itself and is dropped when it ends.
(function (root) {
'use strict';

const EFFORT = 3;       // Effort each round
const HAND = 5;         // cards drawn each round
const WOUND_AT = 7;     // lose this much Body in one round and a Wound joins your deck
const WEAK = 6;         // what a Weakened enemy loses from every attack, before Wits
const TIERS = ['Common', 'Uncommon', 'Rare', 'Burden'];

// the only source of chance: a counter in the state, so a saved game replays the same
function rand(S) { let a = S.seed = (S.seed + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const pick = (S, list) => list[Math.floor(rand(S) * list.length)];
function shuffle(S, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand(S) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// what the character adds to every card: every 2 points of an attribute give 1, and gear gives what it says (me.kit)
const half = n => Math.floor((n || 0) / 2);
function mods(me) { const a = me.attr || {}, k = me.kit || {};
  return { atk: half(a.might) + (k.atk || 0), grd: half(a.finesse) + (k.grd || 0), hex: half(a.wits) + (k.hex || 0), comp: half(a.presence), ward: k.ward || 0, first: k.first || 0 }; }

// what a card can do. who: 'comp' for a companion's card, which grows with Presence instead
function hit(S, n, who) { const F = S.fight, f = F.foe, M = mods(S.me); n += F.turn.edge + (who === 'comp' ? M.comp : M.atk); const g = Math.min(f.guard, n); f.guard -= g; f.body -= n - g; F.turn.attacks++; F.log.push(g ? `You strike for ${n}. Its Guard stops ${g}.` : `You strike for ${n}.`); }
function block(S, n, who) { const M = mods(S.me); S.fight.guard += n + (who === 'comp' ? M.comp : M.grd); }
function curse(S, n) { const f = S.fight.foe; f.hex += n + mods(S.me).hex; S.fight.log.push(`Hex rises to ${f.hex}.`); }
function heal(S, n) { const h = S.me, was = h.body; h.body = Math.min(h.max, h.body + n); S.fight.log.push(`You heal ${h.body - was}.`); }
function pay(S, n, line) { S.me.body -= n; S.fight.log.push(line); }
function gain(S, id, lasting) { const F = S.fight; if (lasting) S.me.deck.push(id); F.discard.push({ uid: F.uid++, id }); }
const wounds = S => S.me.deck.filter(c => c === 'wound').length;

// tier: 0 Common, 1 Uncommon, 2 Rare, 3 Burden. spent: gone for the rest of the fight once played.
// chance: the card draws or gambles, so its result cannot be known before it is played. text(b): b is what mods() gives.
const CARDS = {
  strike:    { name: 'Strike',       type: 'attack', cost: 1, tier: 0, text: b => `Deal ${7 + b.atk}.`, play: S => hit(S, 7) },
  guard:     { name: 'Guard',        type: 'guard',  cost: 1, tier: 0, text: b => `Gain ${7 + b.grd} Guard.`, play: S => block(S, 7) },
  brace:     { name: 'Brace',        type: 'guard',  cost: 0, tier: 0, text: b => `Gain ${4 + b.grd} Guard.`, play: S => block(S, 4) },
  lowblow:   { name: 'Low Blow',     type: 'attack', cost: 0, tier: 0, text: b => `Deal ${4 + b.atk}.`, play: S => hit(S, 4) },
  parry:     { name: 'Parry',        type: 'guard',  cost: 1, tier: 0, text: b => `Gain ${9 + b.grd} Guard.`, play: S => block(S, 9) },
  wind:      { name: 'Second Wind',  type: 'trick',  cost: 1, tier: 0, spent: true, text: () => 'Heal 5. Once in a fight.', play: S => heal(S, 5) },
  vein:      { name: 'Open Vein',    type: 'attack', cost: 1, tier: 0, text: b => `Deal ${4 + b.atk}. The enemy gains 1 Hex.`, play: S => { hit(S, 4); S.fight.foe.hex += 1; } },
  riposte:   { name: 'Riposte',      type: 'guard',  cost: 1, tier: 1, text: b => `Gain ${5 + b.grd} Guard. If the enemy attacks this round, deal ${7 + b.atk}.`, play: S => { block(S, 5); if (S.fight.intent.atk != null) hit(S, 7); } },
  hew:       { name: 'Hew',          type: 'attack', cost: 2, tier: 1, text: b => `Deal ${18 + b.atk}.`, play: S => hit(S, 18) },
  feint:     { name: 'Feint',        type: 'trick',  cost: 0, tier: 1, text: () => 'The enemy’s attack loses 5 this round.', play: S => { S.fight.turn.cut += 5; } },
  lunge:     { name: 'Lunge',        type: 'attack', cost: 1, tier: 1, text: b => `Deal ${10 + b.atk}.`, play: S => hit(S, 10) },
  twin:      { name: 'Twin Cut',     type: 'attack', cost: 1, tier: 1, text: b => `Deal ${6 + b.atk}. If you have already attacked this round, deal ${6 + b.atk} more.`, play: S => { const again = S.fight.turn.attacks > 0; hit(S, 6); if (again) hit(S, 6); } },
  hex:       { name: 'Hex',          type: 'curse',  cost: 1, tier: 1, text: b => `The enemy gains ${4 + b.hex} Hex. At the end of every round it takes its Hex as damage. Guard does not stop it.`, play: S => curse(S, 4) },
  eye:       { name: 'Evil Eye',     type: 'curse',  cost: 1, tier: 1, text: b => `The enemy is Weakened this round and the next: its attacks lose ${WEAK + b.hex}.`, play: S => { const f = S.fight.foe; f.weak = Math.max(f.weak, 2); f.weakBy = WEAK + mods(S.me).hex; S.fight.log.push('The Evil Eye is on it.'); } },
  drain:     { name: 'Drain',        type: 'attack', cost: 2, tier: 1, text: b => `Deal ${9 + b.atk} and heal 4.`, play: S => { hit(S, 9); heal(S, 4); } },
  sunder:    { name: 'Sunder',       type: 'attack', cost: 1, tier: 1, text: b => `Break the enemy’s Guard, then deal ${6 + b.atk}.`, play: S => { S.fight.foe.guard = 0; hit(S, 6); } },
  hold:      { name: 'Hold Fast',    type: 'guard',  cost: 2, tier: 1, text: b => `Gain ${16 + b.grd} Guard.`, play: S => block(S, 16) },
  quick:     { name: 'Quick Hands',  type: 'trick',  cost: 0, tier: 1, chance: true, text: () => 'Draw 2 cards.', play: S => draw(S, 2) },
  bide:      { name: 'Bide',         type: 'guard',  cost: 1, tier: 1, text: b => `Gain ${4 + b.grd} Guard. Next round you have 1 more Effort.`, play: S => { block(S, 4); S.fight.bonus += 1; } },
  oath:      { name: 'Oath',         type: 'guard',  cost: 1, tier: 2, text: b => `Gain ${6 + b.grd} Guard. The Guard you hold when this round ends stays for the next.`, play: S => { block(S, 6); S.fight.keep = true; } },
  grudge:    { name: 'Grudge',       type: 'trick',  cost: 0, tier: 2, text: () => 'Your attacks deal 3 more this round.', play: S => { S.fight.turn.edge += 3; } },
  bones:     { name: 'Knucklebones', type: 'trick',  cost: 0, tier: 2, chance: true, text: () => 'An even chance: gain 2 Effort, or lose 2 Body.', play: S => { if (rand(S) < .5) { S.fight.turn.effort += 2; S.fight.log.push('The bones fall well. 2 Effort.'); } else pay(S, 2, 'The bones fall badly. You lose 2.'); } },
  pact:      { name: 'Pact',         type: 'trick',  cost: 0, tier: 2, text: () => 'Gain 2 Effort. Lose 2 Body.', play: S => { S.fight.turn.effort += 2; pay(S, 2, 'The Pact takes 2.'); } },
  reckoning: { name: 'Reckoning',    type: 'attack', cost: 2, tier: 2, text: b => `Deal ${8 + b.atk}, and 6 more for each Wound in your deck.`, play: S => hit(S, 8 + 6 * wounds(S)) },
  bloodprice:{ name: 'Blood Price',  type: 'attack', cost: 1, tier: 2, text: b => `Deal ${15 + b.atk}. A Wound joins your deck.`, play: S => { hit(S, 15); gain(S, 'wound', true); } },
  cleave:    { name: 'Cleave',       type: 'attack', cost: 2, tier: 2, text: b => `Deal ${25 + b.atk}.`, play: S => hit(S, 25) },
  bulwark:   { name: 'Bulwark',      type: 'guard',  cost: 1, tier: 2, text: b => `Gain ${13 + b.grd} Guard.`, play: S => block(S, 13) },
  blight:    { name: 'Blight',       type: 'curse',  cost: 1, tier: 2, text: b => `Double the enemy’s Hex, then add ${2 + b.hex}.`, play: S => { S.fight.foe.hex *= 2; curse(S, 2); } },
  rally:     { name: 'Rally',        type: 'trick',  cost: 0, tier: 2, spent: true, chance: true, text: () => 'Gain 1 Effort and draw 2 cards. Once in a fight.', play: S => { S.fight.turn.effort += 1; draw(S, 2); } },
  // companions are cards: they act when drawn, and Presence makes them stronger
  hound:     { name: 'The Hound',    type: 'companion', cost: 1, tier: 1, text: b => `Deal ${5 + b.comp} and gain ${5 + b.comp} Guard.`, play: S => { block(S, 5, 'comp'); hit(S, 5, 'comp'); } },
  hired:     { name: 'Hired Blade',  type: 'companion', cost: 1, tier: 1, text: b => `Deal ${9 + b.comp}. Paid by the week.`, play: S => hit(S, 9, 'comp') },
  pilgrim:   { name: 'The Pilgrim',  type: 'companion', cost: 1, tier: 1, text: b => `Heal ${3 + b.comp} and gain ${3 + b.comp} Guard.`, play: S => { block(S, 3, 'comp'); heal(S, 3 + mods(S.me).comp); } },
  foundling: { name: 'The Foundling', type: 'companion', cost: 0, tier: 1, chance: true, text: b => `Draw 1 card and gain ${2 + b.comp} Guard. She watches your back.`, play: S => { block(S, 2, 'comp'); draw(S, 1); } },
  // burdens
  wound:     { name: 'Wound', type: 'burden', cost: null, tier: 3, text: () => 'Cannot be played. It takes a place in your hand until it is mended.' },
  debt:      { name: 'Debt',  type: 'burden', cost: null, tier: 3, text: () => 'Cannot be played. When you draw it, you have 1 less Effort this round.' },
  dread:     { name: 'Dread', type: 'burden', cost: null, tier: 3, text: () => 'Cannot be played. Gone when the fight ends.' },
};
const text = (id, me) => CARDS[id].text(mods(me || {}));

// Every enemy shows what it will do before you play a card. All of them get worse with time. lvl makes some of them stronger.
const FOES = {
  footpad: { name: 'The Footpad', line: 'A knife and an apology.', habit: 'Quick, light, and not paid enough to die. He runs when nearly spent.',
    body: l => 24 + 5 * l, breakAt: 6, yieldOk: true, yieldText: 'He takes half your purse.',
    next(S) { const f = S.fight.foe, l = f.lvl, id = pick(S, f.last === 'circle' ? ['cut', 'lunge'] : ['cut', 'cut', 'lunge', 'circle']); f.last = id;
      return { cut: { id, name: 'Cut', atk: 7 + l, text: 'Low and fast.' }, lunge: { id, name: 'Lunge', atk: 11 + 2 * l, text: 'All his weight behind it.' }, circle: { id, name: 'Circle', atk: 4 + l, guard: 6, text: 'He looks for an opening. 6 Guard this round.' } }[id]; },
    end: { slain: 'The Footpad is dead in the ditch.', broke: 'He runs. He will tell it differently.', yield: 'He takes half your purse and wishes you a safe road.' } },
  poacher: { name: 'The Poacher', line: 'The forest is the lord’s. The bow is his.', habit: 'Aims, then looses, and every aimed shot is worse than the last. He yields when nearly spent.',
    body: l => 40 + 6 * l, breakAt: 8, yieldOk: true, yieldText: 'He takes half your purse.',
    next(S) { const f = S.fight.foe, l = f.lvl; const id = f.aim ? 'loose' : pick(S, f.last === 'fall' ? ['snap', 'aim'] : f.last === 'loose' ? ['snap', 'fall', 'aim'] : ['snap', 'snap', 'aim', 'aim', 'fall']); f.last = id;
      return { snap: { id, name: 'Snap Shot', atk: 11 + l, text: 'A quick arrow.' }, aim: { id, name: 'Nock and Aim', atk: 5, text: 'A knife to keep you off. His next shot is aimed.' },
        loose: { id, name: 'Loose', atk: 20 + 2 * l + f.rage, text: 'The aimed arrow.' }, fall: { id, name: 'Fall Back', atk: 7, guard: 8, text: 'A parting arrow. 8 Guard this round.' } }[id]; },
    after(S, it) { const f = S.fight.foe; f.aim = it.id === 'aim' ? 1 : 0; if (it.id === 'loose') f.rage += 4; },
    end: { slain: 'The Poacher is dead. He had brothers.', broke: 'He throws down the bow.', yield: 'He takes half your purse and your pride.' } },
  reavers: { name: 'The Reavers', line: 'They came up the river when the garrison stopped being paid.', habit: 'A war cry makes the next charge worse. The band is stronger every season. They scatter when nearly broken.',
    body: l => 70 + 9 * l, breakAt: 10, yieldOk: false, yieldText: 'They do not take prisoners.',
    next(S) { const f = S.fight.foe, l = f.lvl, id = f.last === 'cry' ? 'charge' : pick(S, f.last === 'wall' ? ['charge', 'cry'] : ['charge', 'charge', 'wall', 'cry']); f.last = id;
      return { charge: { id, name: 'Charge', atk: 16 + 2 * l + f.rage, text: 'All of them at once.' }, wall: { id, name: 'Shield Wall', atk: 9 + l, guard: 12 + 2 * l, text: `They lock shields. ${12 + 2 * l} Guard this round.` },
        cry: { id, name: 'War Cry', atk: 4 + l, text: 'Stones and spears. Their next charge hits 6 harder.' } }[id]; },
    after(S, it) { const f = S.fight.foe; if (it.id === 'cry') f.rage += 6; if (it.id === 'charge') f.rage = 0; },
    end: { slain: 'The reavers are dead to the last man.', broke: 'What is left of them runs for the river.' } },
  wight: { name: 'The Barrow-Wight', line: 'It was a king once. It still expects tribute.', habit: 'Its touch puts Dread in your deck: dead cards, for this fight only. It grows stronger every round.',
    body: l => 44 + 10 * l, breakAt: 0, yieldOk: false, yieldText: 'The dead do not bargain.',
    next(S) { const F = S.fight, f = F.foe, n = F.round - 1 + 2 * f.lvl, id = pick(S, f.last === 'song' ? ['touch', 'grasp'] : f.last === 'touch' ? ['grasp', 'song', 'touch'] : ['touch', 'touch', 'grasp', 'song']); f.last = id;
      return { touch: { id, name: 'Chill Touch', atk: 7 + n, dread: true, text: 'A Dread joins your deck.' }, grasp: { id, name: 'Grasp', atk: 12 + n, text: 'Fingers like roots.' },
        song: { id, name: 'Hollow Song', guard: 6, mend: 6, text: 'No attack. It knits itself: 6 Guard, and it heals 6 when the round ends.' } }[id]; },
    after(S, it) { const F = S.fight, f = F.foe; if (it.dread) { gain(S, 'dread', false); F.last.push('A Dread joins your deck.'); } if (it.mend) { f.body = Math.min(f.max, f.body + it.mend); F.last.push(`It heals ${it.mend}.`); } },
    end: { slain: 'It lies down again. It will not stay down for ever.' } },
  champion: { name: 'The Fair’s Champion', line: 'Undefeated, the banner says. The banner is new.', habit: 'He winds up, then swings. He takes a yield, and so does the crowd.',
    body: l => 46 + 8 * l, breakAt: 10, yieldOk: true, yieldText: 'You lose your stake and some skin.',
    next(S) { const f = S.fight.foe, l = f.lvl, id = f.aim ? 'hay' : pick(S, f.last === 'clinch' ? ['jab', 'wind'] : ['jab', 'jab', 'wind', 'clinch']); f.last = id;
      return { jab: { id, name: 'Jab', atk: 9 + l, text: 'To keep you honest.' }, wind: { id, name: 'Wind Up', atk: 4, text: 'A shove. The big one comes next.' }, hay: { id, name: 'Haymaker', atk: 21 + 3 * l, text: 'The one the crowd paid for.' },
        clinch: { id, name: 'Clinch', atk: 5, guard: 9, text: 'He leans on you. 9 Guard this round.' } }[id]; },
    after(S, it) { S.fight.foe.aim = it.id === 'wind' ? 1 : 0; },
    end: { slain: 'He does not get up. The crowd goes quiet, then louder.', broke: 'He taps the boards. The banner will need changing.', yield: 'You tap the boards. Nobody remembers who came second.' } },
  creditor: { name: 'The Creditor', line: 'It remembers what you owe.', habit: 'Its attacks grow by 1 every round. A Lien puts a Debt in your deck for the rest of the fight.',
    body: l => 60 + 13 * l, breakAt: 0, yieldOk: false, yieldText: 'It is past taking terms.',
    next(S) { const F = S.fight, f = F.foe, n = F.round - 1 + f.lvl; const id = pick(S, f.last === 'shroud' ? ['collect', 'lien'] : f.last === 'lien' ? ['collect', 'collect', 'shroud'] : ['collect', 'collect', 'lien', 'lien', 'shroud']); f.last = id;
      return { collect: { id, name: 'Collect', atk: 9 + n, text: 'With interest.' }, lien: { id, name: 'Lien', atk: 7 + n, debt: true, text: 'A Debt joins your deck for this fight.' },
        shroud: { id, name: 'Shroud', atk: 4 + n, guard: 10, text: 'A cold hand. 10 Guard this round.' } }[id]; },
    after(S, it) { if (it.debt) { gain(S, 'debt', false); S.fight.last.push('A Debt joins your deck.'); } },
    end: { slain: 'It folds the ledger and thins into the air. For a while, the page with your name is blank.' } },
  headsman: { name: 'The Headsman', line: 'Paid by the stroke.', habit: 'Heft, fall, wrench free, shove. Every fall is heavier. He does not accept surrender.',
    body: l => 64 + 13 * l, breakAt: 0, yieldOk: false, yieldText: 'The sentence stands.',
    next(S) { const f = S.fight.foe, l = f.lvl, id = ['heft', 'fall', 'rest', 'shove'][f.step % 4]; f.step++; f.last = id;
      return { heft: { id, name: 'Heft the Axe', atk: 6 + l, guard: 6, text: 'The pommel first. 6 Guard. The axe falls next round.' }, fall: { id, name: 'The Axe Falls', atk: 20 + 2 * l + f.rage, text: 'All of it, on you.' },
        rest: { id, name: 'Wrench It Free', text: 'No attack. The axe is stuck in the block.' }, shove: { id, name: 'Shove', atk: 10 + l, text: 'The haft, in your ribs.' } }[id]; },
    after(S, it) { if (it.id === 'fall') S.fight.foe.rage += 5; },
    end: { slain: 'The Headsman is down. Somebody will have to tell the heir.' } },
  finder: { name: 'The Witchfinder', line: 'He has a book, and your name is in it.', habit: 'He questions, then brands. His questions put Dread in your deck for this fight, and his prayers close his wounds. He takes no confession but the last.',
    body: l => 58 + 13 * l, breakAt: 0, yieldOk: false, yieldText: 'He has heard recanting before.',
    next(S) { const f = S.fight.foe, l = f.lvl, id = S.fight.round === 1 ? 'question' : pick(S, f.last === 'pray' ? ['question', 'brand'] : f.last === 'question' ? ['brand', 'brand', 'pray'] : ['question', 'question', 'brand', 'pray']); f.last = id;
      return { question: { id, name: 'The Question', atk: 7 + l, dread: true, text: 'A Dread joins your deck.' }, brand: { id, name: 'The Brand', atk: 15 + 2 * l + f.rage, text: 'Hot iron. Each brand is worse than the last.' },
        pray: { id, name: 'Prayer', guard: 8 + l, mend: 5, text: `No attack. ${8 + l} Guard, and he heals 5 when the round ends.` } }[id]; },
    after(S, it) { const F = S.fight, f = F.foe; if (it.dread) { gain(S, 'dread', false); F.last.push('A Dread joins your deck.'); } if (it.mend) { f.body = Math.min(f.max, f.body + it.mend); F.last.push(`He heals ${it.mend}.`); } if (it.id === 'brand') f.rage += 3; },
    end: { slain: 'The Witchfinder lies in the road. The book is still open.' } },
};

function begin(S, id, lvl) { const F0 = FOES[id], body = F0.body(lvl || 0);
  const F = S.fight = { foe: { id, lvl: lvl || 0, body, max: body, guard: 0, hex: 0, weak: 0, weakBy: WEAK, aim: 0, rage: 0, step: 0, last: null }, round: 0, intent: null, turn: null, guard: 0, keep: false, bonus: 0,
    draw: [], hand: [], discard: [], spent: [], log: [], last: [], done: null, uid: 1 };
  F.draw = shuffle(S, S.me.deck.map(id => ({ uid: F.uid++, id }))); nextRound(S); return F; }
function nextRound(S) { const F = S.fight, M = mods(S.me); F.round++; F.log = []; F.intent = FOES[F.foe.id].next(S); F.foe.guard = F.intent.guard || 0;
  if (!F.keep) F.guard = 0; F.keep = false; F.guard += M.ward; F.turn = { effort: EFFORT + F.bonus + (F.round === 1 ? M.first : 0), attacks: 0, edge: 0, cut: 0 }; F.bonus = 0; draw(S, HAND); }
function draw(S, n) { const F = S.fight; for (let i = 0; i < n; i++) { if (!F.draw.length) { if (!F.discard.length) return; F.draw = shuffle(S, F.discard); F.discard = []; }
    const c = F.draw.pop(); F.hand.push(c); if (c.id === 'debt') { F.turn.effort = Math.max(0, F.turn.effort - 1); F.log.push('A Debt comes due. 1 less Effort.'); } } }

const fallen = (S, body) => body <= 0 ? 'slain' : body <= FOES[S.fight.foe.id].breakAt ? 'broke' : null;
function finish(S, how) { const F = S.fight; F.done = how; F.last = F.last.concat(F.log); F.log = []; }

// why this card cannot be played, or null if it can
function refusal(S, card) { const F = S.fight, K = CARDS[card.id];
  if (!F || F.done) return 'No fight is under way.';
  if (K.type === 'burden') return 'A burden cannot be played.';
  return K.cost > F.turn.effort ? `${K.name} costs ${K.cost} Effort.` : null; }
function play(S, uid) { const F = S.fight; if (!F || F.done) return false; const i = F.hand.findIndex(c => c.uid === uid); if (i < 0 || refusal(S, F.hand[i])) return false; const card = F.hand[i], K = CARDS[card.id];
  F.turn.effort -= K.cost; F.hand.splice(i, 1); (K.spent ? F.spent : F.discard).push(card); K.play(S);
  if (S.me.body <= 0) { finish(S, 'dead'); return true; }
  const how = fallen(S, F.foe.body); if (how) { F.last = []; finish(S, how); } return true; }
// Nerve: throw the hand away and draw as many again
function nerve(S) { const F = S.fight; if (!F || F.done) return false; const n = F.hand.length; if (S.me.nerve < 1 || !n) return false; S.me.nerve--; F.discard.push(...F.hand); F.hand = []; F.log.push('You steel yourself and look again.'); draw(S, n); return true; }

// what happens if the round ends now
function preview(S) { const F = S.fight, it = F.intent, f = F.foe, h = S.me, P = { tick: f.hex, guard: F.guard };
  P.incoming = it.atk == null ? null : Math.max(0, it.atk - F.turn.cut - (f.weak > 0 ? f.weakBy : 0));
  P.taken = P.incoming == null ? 0 : Math.max(0, P.incoming - F.guard);
  P.dies = P.taken >= h.body; P.wound = !P.dies && P.taken >= WOUND_AT; P.fellsLate = !P.dies && P.tick > 0 ? fallen(S, f.body - P.tick) : null; return P; }

function endRound(S) { const F = S.fight; if (!F || F.done) return false; const P = preview(S), h = S.me, f = F.foe, K = FOES[f.id], it = F.intent, out = F.log.slice();
  F.last = out; F.log = [];
  if (it.atk != null) { h.body -= P.taken; out.push(P.taken ? `${it.name}: you take ${P.taken}.` : `${it.name}: you take nothing.`);
    if (h.body <= 0) { F.done = 'dead'; return true; }
    if (P.taken >= WOUND_AT) { gain(S, 'wound', true); out.push('A wound. A Wound joins your deck until it is mended.'); } }
  else out.push(`${it.name}.`);
  if (f.hex) { f.body -= f.hex; out.push(`The Hex takes ${f.hex}.`); const how = fallen(S, f.body); if (how) { F.done = how; return true; } }
  if (f.weak) f.weak--;
  if (K.after) K.after(S, it); F.discard.push(...F.hand); F.hand = []; nextRound(S); return true; }

function yieldNow(S) { const F = S.fight; if (!F || F.done || !FOES[F.foe.id].yieldOk) return false; F.last = ['You yield.']; F.done = 'yield'; return true; }

const api = { EFFORT, HAND, WOUND_AT, WEAK, TIERS, CARDS, FOES, rand, pick, shuffle, half, mods, text, wounds, begin, play, nerve, refusal, preview, endRound, yieldNow };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Fight = api;
})(typeof self !== 'undefined' ? self : this);
