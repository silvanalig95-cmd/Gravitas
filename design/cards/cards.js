// Gravitas — the player's fight cards, as data. play/game/data/build.js takes them into the game: every school, and every card without `wants`
// whose gear, follower or trait the game has. The third pass brought the cards of the last seven schools to the rules that came after them.
// It reworks the first pass in design/combat/catalogue.js and the 36 cards of play/road/fight.js. Every id of the
// first pass is either still here (also when the card was rewritten or moved) or listed in REMOVED with the reason.
// Cards belong to SCHOOLS of about twenty. A character has no class: its origin opens two schools, a third can be
// opened in the world, and card offers are dealt from the open schools and the common pool. A new mechanic is a new
// school, so no run's pool grows as the game grows.
// tier: 0 common (grey), 1 uncommon (blue), 2 rare (gold), 3 legendary (ember), 4 mythic (black opal). Burdens have none.
// Every card but a burden has `up`, its one upgraded form: the same card, better, shown with a plus after the name.
// `up` holds only the fields that change. `text` and `fx` are written in the language of play/game/EFFECTS.md:
// {a7} attack, {g7} Guard, {h4} Hex, {c5} companion, {f6} Fear grow with the character; [4] is a fixed number.
// A card with `wants` in place of `fx` needs something the engine does not have yet; the string says what.
// Numbers are held to RATES. cards.md is written from this file by make-cards.js, which also runs the checks.
(function (root) {
'use strict';

// ---- the words. home: the school that owns the word, or 'all'. re: how the word is found in a card's text.
const KEYWORDS = {
  // on cards, for everyone
  once:     { name: 'Once in a fight', home: 'all', re: 'Once in a fight', rule: 'Gone for the rest of the fight once played.' },
  held:     { name: 'Held', home: 'all', re: '\\bHeld\\b', rule: 'If a Held card is in your hand when the round ends, it stays there, and you draw one card fewer next round.' },
  unplayed: { name: 'Unplayed', home: 'nerve', re: 'Unplayed', rule: 'An Unplayed effect happens if the card is still in your hand when you end the round, before the enemy plays its cards.' },
  bound:    { name: 'Bound', home: 'all', re: null, rule: 'A Bound card is in your deck while you carry the gear, keep the follower or have the trait it belongs to, and leaves with it. (The first pass called this a Signature card. Signature now means an enemy’s own card.)' },
  usedup:   { name: 'Used up', home: 'all', re: 'Used up', rule: 'Leaves your deck for good when played. Carried in the pack.' },
  begins:   { name: 'Begins in hand', home: 'all', re: 'Begins every fight in your hand', rule: 'The card is in your first hand of every fight, in place of one draw.' },
  // on the enemy, for everyone
  hex:      { name: 'Hex', home: 'curse', re: '\\bHex\\b', rule: 'A number on the enemy. At the end of every round it loses that much Health. Guard does not stop it. Hex does not fade. Wits adds to the Hex your cards give.' },
  weakened: { name: 'Weakened', home: 'all', re: 'Weakened', rule: 'Each attack of a Weakened enemy loses 6, and more with Wits. The Mindless cannot be Weakened.' },
  bleed:    { name: 'Bleed', home: 'bleed', re: '\\bBleed\\b|bleeding|bleeds', rule: 'A number on the enemy. Each time it plays an attack card it first loses Health equal to its Bleed, and its Bleed is then halved, rounding down. If that fells it, the blow never lands. Guard does not stop it. The Dead do not bleed.' },
  fear:     { name: 'Fear', home: 'fear', re: '\\bFear\\b', rule: 'A number on the enemy. It breaks at 1 more Health for each Fear on it, never above 60% of its maximum Health. Fear does not fade. Presence adds to the Fear your cards give. The Dead and the Fearless take none.' },
  spoil:    { name: 'Spoil', home: 'heavy', re: 'Spoil|winding up|Wind-up', rule: 'A wind-up card shows a number. Take that much from the enemy’s Health in the round it winds up, and the card it was preparing is never played.' },
  goad:     { name: 'Goad', home: 'tempo', re: '\\bGoad', rule: 'One card the enemy shows that does not attack gives way to the next attack card in the enemy’s deck, or to an attack card the enemy has at hand if the deck holds none. A drawn card gives way first, then the chosen card. The Mindless cannot be goaded.' },
  backstab: { name: 'Backstab', home: 'all', re: '\\bBackstab\\b', rule: 'A Backstab effect happens only if the target has no Guard just before the attack. On the enemy’s cards the target is you.' },
  armour:   { name: 'Armour', home: 'all', re: 'Armour', rule: 'Each of your attacks loses the enemy’s Armour before it lands. Hex, Bleed and Fear do not.' },
  // the school words
  heavy:    { name: 'Heavy', home: 'heavy', re: '\\bHeavy\\b', rule: 'A card you pay 2 Effort or more for is Heavy, whatever school it is from.' },
  unmarked: { name: 'Unmarked', home: 'counter', re: 'Unmarked', rule: 'An Unmarked effect happens if the enemy attacked you last round and you lost no Health in that round, to it or to your own cards.' },
  followup: { name: 'Follow-up', home: 'quick', re: 'Follow-up', rule: 'A Follow-up effect happens if you have already attacked this round.' },
  order:    { name: 'Order', home: 'company', re: '\\bOrder', rule: 'An Order effect happens if you have played a companion’s card this round.' },
  oath:     { name: 'Oath', home: 'oath', re: '\\bOaths?\\b', rule: 'An Oath card is better than its price. Play a Foul card and every Oath in your deck becomes a Broken Oath, for good.' },
  foul:     { name: 'Foul', home: 'foul', re: '\\bFoul\\b', rule: 'A dishonourable card, better than its price. Playing one, or letting its Unplayed effect happen, breaks every Oath in your deck for good. It forfeits a trial by combat. The Oathbound will not take one.' },
  open:     { name: 'Open', home: 'foul', re: '\\bOpen\\b', rule: 'The enemy is Open in a round when it shows no attack: its back is turned.' },
  litany:   { name: 'Litany', home: 'faith', re: 'Litany', rule: 'Litany N: the card’s first number is N greater for each Litany card you have played before it in this fight. A card marked Litany with no number counts and does not grow.' },
  blood:    { name: 'Blood', home: 'blood', re: '\\bBlood \\[', rule: 'Blood N: you lose N Health as you play the card.' },
  raw:      { name: 'Raw', home: 'blood', re: '\\bRaw\\b', rule: 'A Raw effect happens if you lost Health last round, to the enemy or to your own Blood cards.' },
  thrown:   { name: 'Thrown', home: 'nerve', re: 'Thrown', rule: 'A Thrown effect happens when you spend Nerve to throw your hand away with the card in it.' },
  steel:    { name: 'Steel', home: 'nerve', re: '\\bSteel:', rule: 'Steel: you may spend 1 Nerve as you play the card, for the effect after the word.' },
  known:    { name: 'Known', home: 'tempo', re: 'Known', rule: 'An enemy’s card is Known if you saw it before this round: this enemy played it earlier in this run, a Wind-up prepared it, or one of your cards showed it to you.' },
  read:     { name: 'Read', home: 'tempo', re: '\\bRead\\b', rule: 'You have Read the round if 1 or more of the cards the enemy shows this round are Known.' },
  lasting:  { name: 'Lasting', home: 'all', re: '\\bLasting\\.', rule: 'A Lasting card stays in play when you play it. What it does happens at the start of each later round. The card says what makes it leave play.' },   // expansion 1
};

// ---- how the cards are worded, so that one phrase always means one thing
const WORDING = [
  '“The enemy deals N less this round” is taken once from the round’s total of attacks, however many attack cards it plays.',
  '“If the enemy attacks this round” means it shows at least one attack card. “The biggest attack it shows” is one card; “all it will deal” is the total.',
  '“Deal N twice” is two attacks. What the character adds (Might, a weapon) is added to every hit, as the engine does it, and Armour is taken from every hit. Cards with many hits are priced low for that reason.',
  '“Your next attack deals N more” is added to one hit. “Your attacks deal N more this round” is added to every hit.',
  '“Instead” replaces the number before it. “More” adds to it.',
  'A burden “out of this fight” is back in the deck when the fight ends. “Mended” or “for good” means it is gone.',
  '“Companion’s card” means any card of the type companion: a follower’s Bound card or one of the Company’s own hands.',
  'An upgraded card is written with a plus: Hew+. `up` holds only what changes.',
];

// ---- RATES: what one Effort buys. Derived from play/road/fight.js (Strike 7, Parry 9, Lunge 10, Bulwark 13, Hex 4, Brace 4)
// and the first pass. Every card here is held to it; make-cards.js checks the plain shapes. One point is 1 damage or 1 Guard.
const RATES = {
  unit: 'One point is 1 damage or 1 Guard. Points bought by tier, for each cost.',
  perEffort: {       // [common, uncommon, rare, legendary]
    0: [4, 5, 6, 8],        // a free card: about half a card’s worth, because it still takes a place in the hand
    1: [9, 11, 13, 16],
    2: [20, 24, 28, 34],    // twice the rate and 2 more: a two-Effort card takes the character’s bonus once, where two cards take it twice
    3: [null, null, 42, 52],
  },
  starter: 7,        // Strike and Guard: in starting decks only, never offered, there to be replaced
  worth: [
    { what: '1 damage, or 1 Guard', points: 1, note: 'Guard past the blow is wasted, so big Guard cards may run a point or two over.' },
    { what: '1 Hex', points: 3, note: 'It is taken every round and ignores Guard. A fight lasts four to six rounds. Common 3 Hex, uncommon 4, rare 5 for 1 Effort.' },
    { what: '1 Bleed', points: 1.5, note: 'A Bleed of 6 takes 6, 9, then 10 Health over one, two and three attacks. Common 6 Bleed for 1 Effort.' },
    { what: '1 Fear', points: 1.5, note: 'Worth nothing against the Dead and the Fearless, so most Fear cards also do something else. Common 6 Fear for 1 Effort.' },
    { what: 'A card drawn', points: 3, note: 'A free card that only draws 1 is fair. Draw cards run a little under the rate: they get better as the deck does.' },
    { what: '1 Effort this round', points: 9, note: 'A whole common card. Never free without a condition, a drawback or Once in a fight.' },
    { what: '1 Effort next round', points: 7, note: 'Late, and the enemy has moved in between.' },
    { what: '1 Health healed', points: 3, note: 'Health does not come back between fights. Healing is Once in a fight unless it is 2 or less.' },
    { what: 'The enemy deals 1 less this round', points: 0.8, note: 'Guard that is lost if no blow comes, and that Finesse does not add to.' },
    { what: 'Weakened for a round', points: 5, note: 'Six less, if it attacks. More against an enemy that plays several attack cards.' },
    { what: 'An extra hit', points: 2, note: 'Each hit after the first takes the character’s bonus again: “Deal 4 twice” is priced as 10.' },
  ],
  condition: [
    { kind: 'Often true (the enemy attacks, the enemy has no Guard, Raw)', pays: 'Rate plus 2 or 3 when it holds; never under two thirds of the rate when it does not.' },
    { kind: 'True about half the time (Follow-up, Order, Unmarked, a Heavy card played first)', pays: 'Rate plus 4 to 6 when it holds: about half as much again. Floor of two thirds.' },
    { kind: 'Seldom true, or needs setting up (Open, a wind-up, a Wound in hand, Read on a first meeting)', pays: 'Rate plus 7 or more, or double. The floor may drop to half.' },
    { kind: '“Can only be played if”', pays: 'Costs 0 and pays like a 1-Effort card of its tier, or better.' },
  ],
  drawback: [
    { what: 'Lose 1 Health (Blood 1)', buys: 3 },
    { what: 'A Wound joins your deck', buys: 10 },
    { what: '1 less Effort next round', buys: 8 },
    { what: 'Draw 1 card fewer next round', buys: 3 },
    { what: 'The enemy deals 1 more to you this round', buys: 0.8 },
    { what: 'Foul', buys: 'A quarter more than the rate. The price is every Oath you hold, and any court.' },
    { what: 'Oath', buys: 'A fifth more than the rate. The price is every Foul card you will ever be offered.' },
  ],
  once: 'Once in a fight: a card is seen about twice in a fight, so one use is worth about 1.6 times the rate, or an effect that lasts the rest of the fight.',
  held: 'Held is worth 2 points: the card waits for its round, and waiting costs a draw. As an upgrade it is a gift.',
  unplayed: 'An Unplayed effect is worth a free card of its tier (4, 5 or 6 points), because with 3 Effort and 5 cards something is always left over. The played face then pays three quarters of the rate. Effort from an Unplayed effect is kept to two cards in the whole game.',
  usedUp: 'Used up: about three times the rate. Only pack goods.',
  litany: 'A Litany card starts at about two thirds of the rate and passes it at the second or third Litany card played. Growth is 2 a card for 1 Effort, 4 for 2 Effort, 1 for Hex or healing.',
  legendary: 'A legendary pays 16 for 1 Effort and bends one rule of its school. One copy in a run.',
  mythic: 'A mythic is not on the scale. It changes a rule of the run and names its price.',
  assumed: 'Two rulings the table leans on, both as play/game/fight.js has them: the character’s bonus is added to every hit, and Unplayed effects happen before the enemy plays.',
};

// ---- the cards. c(where, id, name, type, tier, cost, text, fx, up, o)
// where: a school id, or 'common', 'mythic', 'bound', 'burden'.
// fx: the effects, or null (then o.wants says what the engine would need).
// up: [text, fx], [text, fx, more] or { cost: n }: the upgraded form, only what changes. more: cost, unplayed, thrown, cheaper, needs, wants.
// o: f flavour, cond conditional, best one of the best tenth, basic a starting card that is never offered, bound what a Bound card belongs to,
//    from where a mythic comes from, how what lifts a burden, note, and the engine's own fields: unplayed, onDraw, thrown, cheaper, needs, needsText, wants.
const SCHOOLS = {}, CARDS = {}, ORDER = [];
const POOLS = { common: 1, mythic: 1, bound: 1, burden: 1 };
const BOLD = /Once in a fight|Used up|Follow-up|Unplayed|Thrown|\bHeld\b|\bHex\b|Weakened|\bBleed\b|\bFear\b|\bSpoil\b|\bGoad\b|\bBackstab\b|\bArmour\b|\bHeavy\b|\bUnmarked\b|\bOrders?\b|(?<!Broken )\bOaths?\b|\bFoul\b|\bOpen\b|\bLitany\b|\bBlood(?= \[)|\bRaw\b|\bSteel(?=:)|\bKnown\b|\bRead(?=:)|(?<=have )Read\b|\bStalled\b|Wind-up|\bStance\b|\bSpoiled\b|\bReturn(?= \[)|\bForbidden\b|\bBlessed\b|\bTraps?\b(?!\*)|\bPledges?\b|\bKept(?=:)|\bRecruits?\b|\bLasting(?=\.)|Wire at the Ankle|(?<=and a )Pitfall/g;
const TRAITS = { held: /(^|[.:] )Held\./, once: /Once in a fight\./, used: /Used up\./, oath: /^Oath\./, foul: /^Foul\./, litany: /Litany( \[\d+\])?\./, opening: /Begins every fight in your hand\./ };
const traitsOf = t => Object.keys(TRAITS).filter(k => TRAITS[k].test(t));
const bold = t => t.replace(BOLD, m => '**' + m + '**');
const ENGINE = ['traits', 'unplayed', 'onDraw', 'thrown', 'cheaper', 'costAll', 'spares', 'foeHealth', 'needs', 'needsText', 'forbids', 'wants', 'stance', 'most'];   // most: how many copies of the card a deck may hold (the free cards that draw 2 or more)
function c(where, id, name, type, tier, cost, text, fx, up, o) { o = o || {};
  if (CARDS[id]) throw new Error('card id used twice: ' + id);
  const card = { id, name, type, tier: where === 'burden' ? null : tier, cost, school: where };
  if (POOLS[where]) card.pool = where;
  const upText = Array.isArray(up) ? up[0] : null;
  card.text = bold(text); if (fx) card.fx = fx;
  const tr = traitsOf(text); if (tr.length) card.traits = tr;
  for (const k of ENGINE) if (o[k] != null) card[k] = o[k];
  card.keywords = Object.keys(KEYWORDS).filter(k => KEYWORDS[k].re && new RegExp(KEYWORDS[k].re).test(text + ' ' + (upText || '')));
  if (where === 'bound') { card.keywords.push('bound'); card.bound = o.bound || true; }
  card.flavour = o.f || null; card.conditional = !!o.cond;
  if (up == null) card.up = null;
  else if (!Array.isArray(up)) card.up = up;
  else { const u = {}; if (up[0] != null && up[0] !== text) { u.text = bold(up[0]); const t2 = traitsOf(up[0]); if (t2.join() !== tr.join()) u.traits = t2; }
    if (up[1]) u.fx = up[1]; Object.assign(u, up[2] || {}); card.up = u; }
  card.best = !!o.best;
  for (const k of ['from', 'basic', 'how', 'note']) if (o[k] != null) card[k] = o[k];
  if (o.foeText) card.foeText = bold(o.foeText);   // the enemy-card voice of a card enemies also play (play/game/WORDING.md)
  CARDS[id] = card; ORDER.push(id); }
function school(id, o) { SCHOOLS[id] = Object.assign({ id }, o); }
// x(): a card of expansion 1 (design/cards/expansion-1.md). The same as c(), and it also carries what only these cards have: the word Lasting, and the fields of play/game/EFFECTS.md, “Expansion 1”
// (lasts: what a card in play does; lights: the question that lights it; stands: 'fight', 'round' or 'next', how long its effect is shown beside your character; noWound, toTheEnd: what a mythic lays on the run).
// meets (the school or system the card touches) and why (what it is for) are kept apart from the card, for the design page: api.EXP1.
function x(where, id, name, type, tier, cost, text, fx, up, o) { o = o || {}; c(where, id, name, type, tier, cost, text, fx, up, o); const card = CARDS[id], word = t => t.replace(/(?<!\*)\bLasting(?=\.)/, '**Lasting**');
  card.text = word(card.text); if (card.up && card.up.text) card.up.text = word(card.up.text); if (/\bLasting\./.test(text) && !card.keywords.includes('lasting')) card.keywords.push('lasting');
  for (const k of ['lasts', 'lights', 'stands', 'noWound', 'toTheEnd']) if (o[k] != null) card[k] = o[k]; if (o.needs != null && o.lights == null) card.lights = o.needs;
  (x.all = x.all || {})[id] = { meets: o.meets || null, why: o.why || null }; }

// =====================================================================================================================
// THE COMMON POOL: plain steel. Glue, answers and honest staples that any character can be offered. No school word
// is built here. Held and Unplayed each have a teacher in it, because every school may use those two words.
// =====================================================================================================================
c('common', 'strike', 'Strike', 'attack', 0, 1, 'Deal {a7}.', [['hit', 7]], ['Deal {a10}.', [['hit', 10]]], { basic: true, foeText: 'Deals {a7}.' });
c('common', 'guard', 'Guard', 'guard', 0, 1, 'Gain {g7} Guard.', [['guard', 7]], ['Gain {g10} Guard.', [['guard', 10]]], { basic: true, foeText: 'The enemy gains {g7} Guard.' });
// common
c('common', 'lunge', 'Lunge', 'attack', 0, 1, 'Deal {a9}.', [['hit', 9]], ['Deal {a12}.', [['hit', 12]]], { f: 'The first thing taught in the yard at Larkwell, and the last thing trusted.', foeText: 'Deals {a9}.' });
c('common', 'parry', 'Parry', 'guard', 0, 1, 'Gain {g9} Guard.', [['guard', 9]], ['Gain {g12} Guard.', [['guard', 12]]], { foeText: 'The enemy gains {g9} Guard.' });
c('common', 'brace', 'Brace', 'guard', 0, 0, 'Gain {g4} Guard.', [['guard', 4]], ['Gain {g4} Guard. Draw [1] card.', [['guard', 4], ['draw', 1]]], { foeText: 'The enemy gains {g4} Guard.' });
c('common', 'hold', 'Hold Fast', 'guard', 0, 2, 'Gain {g20} Guard.', [['guard', 20]], ['Gain {g20} Guard. You begin next round with {g6} Guard.', [['guard', 20], ['guardNext', 6]]], { f: 'Marrowall’s whole drill, in two words.' });
c('common', 'overhand', 'Overhand', 'attack', 0, 2, 'Deal {a17}. Draw [1] card.', [['hit', 17], ['draw', 1]], ['Deal {a21}. Draw [1] card.', [['hit', 21], ['draw', 1]]]);
c('common', 'shove', 'Shove', 'attack', 0, 1, 'Deal {a6}. The enemy deals [4] less damage this round.', [['hit', 6], ['cut', 4]], ['Deal {a6}. The enemy deals [4] less damage this round. Draw [1] card.', [['hit', 6], ['cut', 4], ['draw', 1]]], { f: 'On Marrowall there is one way down that is not a stair.' });
c('common', 'press', 'Press', 'attack', 0, 1, 'Deal {a7}. Backstab: deal {a11} instead.', [['if', 'foeNoGuard', [['hit', 11]], [['hit', 7]]]],
  ['The enemy loses up to [4] Guard. Then deal {a7}. Backstab: deal {a11} instead.', [['breakGuard', 4], ['if', 'foeNoGuard', [['hit', 11]], [['hit', 7]]]]], { cond: true });
c('common', 'overreach', 'Overreach', 'attack', 0, 1, 'Deal {a13}. The enemy deals [3] more damage to you this round.', [['hit', 13], ['cut', -3]],
  ['Deal {a16}. The enemy deals [3] more damage to you this round.', [['hit', 16], ['cut', -3]]], { f: 'Sigeric the Elder reached too far at the ford, and Aldricmark has a boy king.' });
c('common', 'inandout', 'In and Out', 'attack', 0, 1, 'Deal {a5} and gain {g5} Guard.', [['hit', 5], ['guard', 5]], ['Deal {a6} and gain {g7} Guard.', [['hit', 6], ['guard', 7]]], { foeText: 'Deals {a5}. The enemy gains {g5} Guard.' });
c('common', 'pommel', 'Pommel', 'attack', 0, 0, 'The enemy loses up to [6] Guard. Then deal {a3}.', [['breakGuard', 6], ['hit', 3]],
  ['The enemy loses up to [6] Guard. Then deal {a3}. Draw [1] card.', [['breakGuard', 6], ['hit', 3], ['draw', 1]]]);
c('common', 'turnblade', 'Turn the Blade', 'guard', 0, 1, 'Gain {g6} Guard. Draw [1] card.', [['guard', 6], ['draw', 1]], ['Gain {g8} Guard. Draw [1] card.', [['guard', 8], ['draw', 1]]]);
c('common', 'breath', 'Catch Your Breath', 'guard', 0, 1, 'Gain {g6} Guard. Unplayed: next round you have [1] more Effort.', [['guard', 6]],
  ['Gain {g9} Guard. Unplayed: next round you have [1] more Effort.', [['guard', 9]]], { unplayed: [['effortNext', 1]], best: true, f: 'Raven Stair has a ledge cut every forty steps, for exactly this.' });
c('common', 'patience', 'Patience', 'guard', 0, 1, 'Gain {g7} Guard. Unplayed: you begin next round with {g5} Guard.', [['guard', 7]],
  ['Held. Gain {g7} Guard. Unplayed: you begin next round with {g5} Guard.', null], { f: 'The Council of Valosse has outwaited three kings so far.', unplayed: [['guardNext', 5]] });
c('common', 'giveground', 'Give Ground', 'guard', 0, 0, 'Gain {g9} Guard. Next round you have [1] less Effort.', [['guard', 9], ['effortNext', -1]],
  ['Gain {g9} Guard. Next round you draw [1] card fewer.', [['guard', 9], ['drawNext', -1]]], { f: 'You lend him one step, and you will want it back.' });
c('common', 'wind', 'Second Wind', 'trick', 0, 1, 'Once in a fight. Heal [5] Health.', [['heal', 5]], { cost: 0 }, { f: 'Found by the levy somewhere after day one hundred.' });
c('common', 'sleight', 'Sleight', 'trick', 0, 0, 'Draw [2] cards. Then discard [1] card.', [['draw', 2], ['discard', 1]], ['Draw [3] cards. Then discard [1] card.', [['draw', 3], ['discard', 1]]],
  { most: 2, note: 'Also the cheapest way to put a Wound out of your hand for a round.' });
// uncommon
c('common', 'sunder', 'Sunder', 'attack', 1, 1, 'The enemy loses all Guard. Then deal {a6}.', [['breakGuard'], ['hit', 6]], ['The enemy loses all Guard and deals [3] less damage this round. Then deal {a6}.', [['breakGuard'], ['cut', 3], ['hit', 6]]], { f: 'A shield is only wood. Tell it so.' });
c('common', 'halfsword', 'Half-Sword', 'attack', 1, 1, 'Deal {a8}. This attack ignores Armour.', [['hit', 8, { pierce: true }]],
  ['Deal {a10}. This attack ignores Guard and Armour.', [['hit', 10, { pierce: true, through: true }]]], { f: 'How the Free Company opens plate: one hand on the grip, one on the blade.' });
c('common', 'shieldarm', 'Shield-Arm', 'guard', 1, 1, 'Held. Gain {g11} Guard.', [['guard', 11]], ['Held. Gain {g14} Guard.', [['guard', 14]]], { f: 'The arm that does the dull work.',});
c('common', 'feint', 'Feint', 'trick', 1, 0, 'The enemy deals [5] less damage this round.', [['cut', 5]], ['The enemy deals [6] less damage this round. Draw [1] card.', [['cut', 6], ['draw', 1]]], { f: 'He guards the cut that never comes.' });
c('common', 'unshaken', 'Unshaken', 'guard', 1, 1, 'Gain {g7} Guard. [1] Dread in your hand is set aside until the fight ends.', [['guard', 7], ['toss', 'dread']],
  ['Gain {g7} Guard. Up to [3] Dread in your hand are set aside until the fight ends.', [['guard', 7], ['toss', 'dread'], ['toss', 'dread'], ['toss', 'dread']]], { f: 'Afraid, yes. Still here.' });
c('common', 'bind', 'Bind', 'guard', 1, 1, 'Gain {g6} Guard. The enemy deals [3] less damage this round and next round.', [['guard', 6], ['cut', 3], ['cutNext', 3]],
  ['Gain {g6} Guard. The enemy deals [5] less damage this round and next round.', [['guard', 6], ['cut', 5], ['cutNext', 5]]], { f: 'Blade on blade, and neither of you going anywhere.' });
c('common', 'cutcover', 'Cut and Cover', 'attack', 1, 2, 'Deal {a12} and gain {g12} Guard.', [['hit', 12], ['guard', 12]], ['Deal {a15} and gain {g15} Guard.', [['hit', 15], ['guard', 15]]], { f: 'Drilled on every wall the old kingdom paid for, and on a few since.' });
c('common', 'finishit', 'Finish It', 'attack', 1, 1, 'Deal {a8}. If the enemy is at half Health or less, deal {a15} instead.', [['if', 'foeHalf', [['hit', 15]], [['hit', 8]]]],
  ['Deal {a8}. If the enemy is at half Health or less, deal {a15} instead and draw [1] card.', [['if', 'foeHalf', [['hit', 15], ['draw', 1]], [['hit', 8]]]]], { f: 'He is asking you to. Not in words.', cond: true });
c('common', 'quick', 'Quick Hands', 'trick', 1, 0, 'Draw [2] cards.', [['draw', 2]], ['Draw [2] cards. Gain {g3} Guard.', [['draw', 2], ['guard', 3]]], { f: 'Fast hands find things.', most: 2 });
c('common', 'takestock', 'Take Stock', 'trick', 1, 1, 'Draw [2] cards. Gain {g4} Guard.', [['draw', 2], ['guard', 4]], ['Draw [2] cards. Gain {g7} Guard.', [['draw', 2], ['guard', 7]]], { f: 'A breath, a look, and the count of who is standing.' });
// rare
c('common', 'bulwark', 'Bulwark', 'guard', 2, 1, 'Gain {g14} Guard.', [['guard', 14]], ['Gain {g14} Guard. Draw [1] card.', [['guard', 14], ['draw', 1]]], { f: 'Stoneward was built on the same principle, and is still there.' });
c('common', 'rally', 'Rally', 'trick', 2, 0, 'Once in a fight. Gain [1] Effort and draw [2] cards.', [['effort', 1], ['draw', 2]],
  ['Once in a fight. Gain [1] Effort and draw [3] cards.', [['effort', 1], ['draw', 3]]], { f: 'One more time, as though it were the first.' });
c('common', 'slip', 'Slip', 'trick', 2, 2, 'Held. Once in a fight. The enemy’s attacks deal no damage to you this round.', [['turn', 'untouched']], { cost: 1 },
  { f: 'Where the blow lands, you are a memory.', note: 'One perfect answer to the one big blow. Test it against every wind-up before keeping it.' });
c('common', 'cleanstroke', 'Clean Stroke', 'attack', 2, 1, 'Deal {a12}. This attack ignores Guard and Armour.', [['hit', 12, { pierce: true, through: true }]],
  ['Deal {a16}. This attack ignores Guard and Armour.', [['hit', 16, { pierce: true, through: true }]]], { f: 'No waste in it. The gap, and then through.' });
// ---- expansion 1 (design/cards/expansion-1.md): cards of no school, in every tier ----
x('common', 'latecut', 'Late Cut', 'attack', 0, 1, 'Deal {a7}. If this is the rightmost card in your hand, deal {a11} instead.', [['if', 'rightmost', [['hit', 11]], [['hit', 7]]]], ['Deal {a7}. If this is the rightmost card in your hand, deal {a11} instead and draw [1] card.', [['if', 'rightmost', [['hit', 11], ['draw', 1]], [['hit', 7]]]]], { cond: true, f: 'Let him finish. Then begin.', meets: 'position in the hand', why: 'Cards to its right are played first, or it is played as it is.' });
x('common', 'shoulderit', 'Shoulder It', 'trick', 0, 0, 'Draw [1] card. If you have a Burden in your hand, choose one: it is set aside until the fight ends, and you draw [1] more card.', [['draw', 1], ['if', { burdensHand: 1 }, [['spend', 'burden', [['draw', 1]]]]]], ['Draw [1] card. If you have a Burden in your hand, choose one: it is set aside until the fight ends, and you draw [2] more cards.', [['draw', 1], ['if', { burdensHand: 1 }, [['spend', 'burden', [['draw', 2]]]]]]], { lights: { burdensHand: 1 }, cond: true, f: 'It does not get lighter. You get used to where it sits.', meets: 'burdens', why: 'Never dead: a card for a card in a clean deck, and a Burden out of the way in a wounded one.' });
x('common', 'tightenstraps', 'Tighten the Straps', 'guard', 0, 1, 'Gain {g6} Guard, and [1] more for each piece of gear you carry (up to [4] more).', [['guard', [6, 'gear', 1, 4]]], ['Gain {g8} Guard, and [1] more for each piece of gear you carry (up to [4] more).', [['guard', [8, 'gear', 1, 4]]]], { cond: true, f: 'Every buckle you own, one hole tighter.', meets: 'gear', why: 'Worse than Guard with empty hands and better than Parry with a full kit.' });
x('common', 'buymoment', 'Buy a Moment', 'trick', 0, 0, 'Pay [2] coin. The enemy deals [6] less damage this round.', [['payCoin', 2], ['cut', 6]], ['Pay [1] coin. The enemy deals [6] less damage this round.', [['payCoin', 1], ['cut', 6]], { needs: { coin: 1 }, needsText: 'Needs 1 coin.', lights: { coin: 1 } }], { needs: { coin: 2 }, needsText: 'Needs 2 coin.', f: 'A purse thrown at the feet makes most men look down.', meets: 'coin', why: 'Guard for coin, not for Effort. The coin is spent for good.' });
x('common', 'giveandtake', 'Give and Take', 'attack', 0, 1, 'Deal {a7}. If the last card you played this round was a Guard card, deal {a11} instead.', [['if', 'afterGuard', [['hit', 11]], [['hit', 7]]]], ['Deal {a7}. If the last card you played this round was a Guard card, deal {a11} instead and gain {g4} Guard.', [['if', 'afterGuard', [['hit', 11], ['guard', 4]], [['hit', 7]]]]], { cond: true, f: 'The shield goes first. The arm follows it.', meets: 'order of play', why: 'Pays for a round that guards and then attacks, in that order.' });
x('common', 'backoff', 'Back Off', 'guard', 0, 1, 'Gain {g7} Guard. If the last card you played this round was an attack card, gain {g11} Guard instead.', [['if', 'afterAttack', [['guard', 11]], [['guard', 7]]]], ['Gain {g7} Guard. If the last card you played this round was an attack card, gain {g11} Guard instead and draw [1] card.', [['if', 'afterAttack', [['guard', 11], ['draw', 1]], [['guard', 7]]]]], { cond: true, f: 'You hit him. Now be somewhere else.', meets: 'order of play', why: 'The other half of Give and Take. A hand that holds both has one right order.' });
x('common', 'downtolast', 'Down to the Last', 'trick', 0, 1, 'Draw [2] cards. If this is the last card in your hand, draw [3] cards instead.', [['if', 'lastCard', [['draw', 3]], [['draw', 2]]]], ['Draw [2] cards. If this is the last card in your hand, draw [4] cards instead.', [['if', 'lastCard', [['draw', 4]], [['draw', 2]]]]], { cond: true, f: 'When there is nothing left to try, you think of something.', meets: 'timing', why: 'A second hand for a deck of cheap cards that empties its first.' });
x('common', 'dresscut', 'Dress the Cut', 'trick', 0, 1, 'Once in a fight. Lasting. At the start of each round, heal [2] Health. Leaves play after [3] rounds.', [], ['Once in a fight. Lasting. At the start of each round, heal [2] Health. Leaves play after [4] rounds.', null, { lasts: { each: [['heal', 2]], rounds: 4 } }], { lasts: { each: [['heal', 2]], rounds: 3 }, f: 'Moss, a strip of shirt, and no time to do it well.', meets: 'Lasting', why: 'More than Second Wind heals, but over three rounds, and only if the fight lasts that long.' });
x('common', 'toolstrade', 'Tools of the Trade', 'trick', 0, 0, 'Take a Bound card from your draw pile into your hand. If there is none, draw [1] card.', [['fetchBound', 1]], ['Held. Take a Bound card from your draw pile into your hand. If there is none, draw [1] card.', null], { f: 'Your own hammer. Your own hound. You know where they are.', meets: 'gear and followers', why: 'Finds the card your gear, your follower or your trait put in the deck.' });
// uncommon
x('common', 'tryagain', 'Try It Again', 'trick', 1, 0, 'Take a card of your choice from your discard pile into your hand. It cannot be a Burden or another Try It Again.', [['recall', 'any']], ['Take a card of your choice from your discard pile into your hand. It cannot be a Burden or another Try It Again. Draw [1] card.', [['recall', 'any'], ['draw', 1]]], { f: 'It nearly worked. That is a reason of a kind.', meets: 'the discard pile', why: 'The card the round needs, if it has already been played once.' });
x('common', 'gatheryourself', 'Gather Yourself', 'trick', 1, 0, 'Discard your hand. Then draw [1] card for each card you discarded, and [1] more.', [['mulligan', 1]], ['Discard your hand. Then draw [1] card for each card you discarded, and [2] more.', [['mulligan', 2]]], { f: 'Three breaths. Then the same fight, with better ideas.', meets: 'Nerve', why: 'What Nerve does, for Effort. Nothing is Thrown by it.' });
x('common', 'outlast', 'Outlast', 'attack', 1, 1, 'Deal {a6}, and [1] more for each round of this fight that has passed (up to [8] more).', [['hit', [6, 'gone', 1, 8]]], ['Deal {a8}, and [1] more for each round of this fight that has passed (up to [10] more).', [['hit', [8, 'gone', 1, 10]]]], { cond: true, f: 'He was better than you an hour ago.', meets: 'timing', why: 'Weak in the first rounds and the best plain attack in the game from the sixth.' });
x('common', 'longguard', 'Long Guard', 'trick', 1, 1, 'Lasting. At the start of each round, the enemy deals [3] less damage this round. Leaves play at the end of a round in which you played [4] or more cards.', [], { cost: 0 }, { lasts: { each: [['cut', 3]], until: { played: 4 } }, f: 'Point out, feet still. It is dull, and it works.', meets: 'Lasting', why: 'A measured guard that a busy round gives up.' });
x('common', 'sidebet', 'Side Bet', 'trick', 1, 0, 'Once in a fight. Pay [3] coin. Draw [1] card. If you win this fight, you gain [7] coin.', [['payCoin', 3], ['draw', 1], ['power', 'wager', 7]], ['Once in a fight. Pay [3] coin. Draw [1] card. If you win this fight, you gain [9] coin.', [['payCoin', 3], ['draw', 1], ['power', 'wager', 9]]], { needs: { coin: 3 }, needsText: 'Needs 3 coin.', stands: 'fight', f: 'Somebody on the wall is always taking odds.', meets: 'coin', why: 'Coin for the trouble of drawing it: the card replaces itself. Yielding loses the stake.' });
x('common', 'travellight', 'Travel Light', 'attack', 1, 1, 'Deal {a7}. If your deck holds [15] cards or fewer, deal {a12} instead.', [['if', 'lightDeck', [['hit', 12]], [['hit', 7]]]], ['Deal {a9}. If your deck holds [15] cards or fewer, deal {a15} instead.', [['if', 'lightDeck', [['hit', 15]], [['hit', 9]]]]], { cond: true, f: 'Everything you own, and none of it spare.', meets: 'the deck', why: 'A reason to refuse cards and to pay to have cards removed.' });
x('common', 'strengthnumbers', 'Strength in Numbers', 'guard', 1, 1, 'Gain {g7} Guard, and [3] more for each follower with you (up to [6] more).', [['guard', [7, 'followers', 3, 6]]], ['Gain {g9} Guard, and [3] more for each follower with you (up to [9] more).', [['guard', [9, 'followers', 3, 9]]]], { cond: true, f: 'Somebody else to hit is a kind of armour.', meets: 'followers', why: 'Guard for whoever travels with company, whatever schools are open.' });
x('common', 'braceforit', 'Brace for It', 'guard', 1, 1, 'Gain {g7} Guard. If the enemy shows a Wind-up card, you begin next round with {g8} Guard.', [['guard', 7], ['if', 'foeWinding', [['guardNext', 8]]]], ['Gain {g9} Guard. If the enemy shows a Wind-up card, you begin next round with {g10} Guard.', [['guard', 9], ['if', 'foeWinding', [['guardNext', 10]]]]], { cond: true, f: 'You can see it coming. So can your knees.', meets: 'Wind-up', why: 'The answer to a Wind-up for a deck that cannot meet the Spoil number.' });
// rare
x('common', 'layitdown', 'Lay It Down', 'trick', 2, 1, 'Once in a fight. Choose a Burden in your hand, your draw pile, or your discard pile, but not A Promise. It is removed from your deck for the rest of the run. You lose [3] Health.', [['pay', 3], ['unburden', true]], ['Once in a fight. Choose a Burden in your hand, your draw pile, or your discard pile, but not A Promise. It is removed from your deck for the rest of the run. You lose [1] Health.', [['pay', 1], ['unburden', true]]], { needs: 'canLay', needsText: 'Only with a Burden that is not A Promise.', cond: true, f: 'Cut it out, burn it shut, and do not look.', meets: 'burdens', why: 'One Burden gone for good in each fight, wherever it lies.' });
x('common', 'wellwornkit', 'Well-Worn Kit', 'trick', 2, 1, 'Lasting. At the start of each round, your attacks deal [1] more damage this round for each 2 pieces of gear you carry (up to [3] more). You also gain {g1} Guard, and [1] more for each piece of gear you carry (up to [5] more).', [], { cost: 0 }, { lasts: { each: [['edge', [0, 'gear', 0.5, 3]], ['guard', [1, 'gear', 1, 5]]] }, cond: true, f: 'The Free Company buys nothing new. New has not been tried.', meets: 'gear', why: 'A deck built on what the character carries. With two pieces it is poor, and with six it is the best card in the deck.' });
x('common', 'holdfield', 'Hold the Field', 'attack', 2, 1, 'Deal {a8}, and [4] more for each of your cards in play (up to [12] more).', [['hit', [8, 'lasting', 4, 12]]], ['Deal {a10}, and [4] more for each of your cards in play (up to [16] more).', [['hit', [10, 'lasting', 4, 16]]]], { cond: true, f: 'What you have set up around you, he has to come through.', meets: 'Lasting', why: 'The attack of a deck that keeps cards in play, from whatever schools.' });
x('common', 'mastershand', 'Master’s Hand', 'attack', 2, 1, 'Deal {a8}, and [1] more for each upgraded card in your deck (up to [10] more).', [['hit', [8, 'ups', 1, 10]]], ['Deal {a10}, and [1] more for each upgraded card in your deck (up to [12] more).', [['hit', [10, 'ups', 1, 12]]]], { cond: true, f: 'Tesra of Ormbrook charges by the lesson. It shows.', meets: 'upgrades', why: 'A reason to spend coin at the trainer and not at the stall.' });
x('common', 'narrowground', 'Narrow Ground', 'trick', 2, 2, 'Once in a fight. Can only be played if the enemy shows [2] or more cards. For the rest of the fight, the enemy plays [1] card fewer each round, and you can play no more than [3] cards each round.', [['slow', 1, 3]], { cost: 1 }, { needs: { theirCards: 2 }, needsText: 'Only if the enemy shows 2 or more cards.', cond: true, f: 'A doorway, a ford, a stair. One at a time.', meets: 'the terms of the fight', why: 'An answer to enemies that play three cards a round. It is poison to a deck of many cheap cards.' });
x('common', 'knowtools', 'Know Your Tools', 'trick', 2, 1, 'Lasting. Your Bound cards cost [1] Effort less. Leaves play at the end of a round in which you played no Bound card.', [['turn', 'boundCheap', 1]], { cost: 0 }, { lasts: { each: [['turn', 'boundCheap', 1]], until: 'noBound' }, f: 'Ten years with the same axe. It has stopped arguing.', meets: 'gear and followers', why: 'Makes the cards of gear, followers and traits the middle of the deck.' });
// legendary
x('common', 'walkitoff', 'Walk It Off', 'trick', 3, 1, 'Lasting. At the start of each round, if you have a Burden in your hand, [1] Burden in your hand is set aside until the fight ends and you draw [1] card.', [], { cost: 0 }, { lasts: { each: [['if', { burdensHand: 1 }, [['shed1'], ['draw', 1]]]] }, f: 'Saint Orran came on foot, and left the rest by the road.', meets: 'burdens', why: 'A deck full of Wounds and Guilt that plays as if it had none, once this is found each fight.' });
x('common', 'thieftakersknot', 'The Thief-Taker’s Knot', 'trick', 3, 0, 'Once in a fight. Draw [1] card. For the rest of the fight, the enemy cannot get away. If you let the enemy go, you gain [5] coin.', [['draw', 1], ['power', 'noEscape', 1], ['power', 'ransom', 5]], ['Once in a fight. Draw [1] card. For the rest of the fight, the enemy cannot get away. If you let the enemy go, you gain [8] coin.', [['draw', 1], ['power', 'noEscape', 1], ['power', 'ransom', 8]]], { stands: 'fight', f: 'Mardrek works for whichever court pays. The knot is his own.', meets: 'the enemy breaking', why: 'Makes the end of every fight a free choice between a trophy and coin.' });
x('common', 'standardstands', 'The Standard Still Stands', 'trick', 3, 1, 'Lasting. While this card is in play, your other cards in play do not leave play. At the start of each round, gain {g2} Guard. Leaves play at the end of a round in which you lost [8] Health or more.', [], { cost: 0 }, { lasts: { anchor: true, each: [['guard', 2]], until: { wasLost: 8 } }, best: true, f: 'The Vigil’s banner still stands on Hoar Field, frozen upright.', meets: 'Lasting', why: 'Every Lasting card in the deck loses its condition. The deck then has one thing to protect.' });

// =====================================================================================================================
// THE SCHOOLS. Each: about 8 common, 6 uncommon, 4 rare, 2 legendary. A school is playable from its commons alone,
// and most of its cards both feed and use its word.
// =====================================================================================================================

// ---- HEAVY ----------------------------------------------------------------------------------------------------------
school('heavy', { name: 'The Headsman’s Trade', attr: 'might', keyword: 'heavy', also: ['spoil'], first: 'heavy',
  line: 'Expensive attacks that deal very high damage, and cheap cards that make your next round stronger.',
  plays: 'A card is Heavy if you pay 2 or more Effort for it, so you can play 1 Heavy card in most rounds. Other cards of this school are stronger after a Heavy card, or give you more Effort and more cards next round. Might raises the damage of every attack. The school has little Guard, so it needs a short fight.',
  beats: 'Weak against: enemies that have Guard in the round you attack, because 1 big attack is mostly blocked. Enemies that play several small cards each round. Counter. A round you spend preparing deals no damage.',
  with: [['blood', 'Pact and Use the Pain turn Health into the Effort a second Heavy card needs.'], ['nerve', 'A deck that plays one card a round leaves four in the hand, which is what Held and Unplayed are paid for.']],
  against: ['quick', 'Both want all three Effort. A round has room for one Heavy card or for a chain of small ones, never both, so each half of the deck is dead beside the other.'],
  change: 'Kept. Bide joins it from counter-fighting, because saving Effort is this school’s business. Sunder and Finish It go to the common pool as answers anyone may need.' });
c('heavy', 'hew', 'Hew', 'attack', 0, 2, 'Deal {a20}.', [['hit', 20]], ['Deal {a26}.', [['hit', 26]]], { f: 'Hawk Forest work, turned to another purpose.' });
c('heavy', 'bide', 'Bide', 'guard', 0, 1, 'Gain {g4} Guard. Next round you have [1] more Effort.', [['guard', 4], ['effortNext', 1]],
  ['Gain {g4} Guard. Next round you have [1] more Effort and draw [1] more card.', [['guard', 4], ['effortNext', 1], ['drawNext', 1]]], { f: 'A word they use on the Redward March, for standing in snow until told.' });
c('heavy', 'followthrough', 'Follow Through', 'attack', 0, 1, 'Deal {a6}. If you have played a Heavy card this round, deal {a14} instead.', [['if', 'heavyPlayed', [['hit', 14]], [['hit', 6]]]],
  ['Deal {a6}. If you have played a Heavy card this round, deal {a14} instead and draw [1] card.', [['if', 'heavyPlayed', [['hit', 14], ['draw', 1]], [['hit', 6]]]]], { cond: true });
c('heavy', 'weight', 'All Your Weight', 'attack', 0, 1, 'Deal {a13}. Next round you draw [1] card fewer.', [['hit', 13], ['drawNext', -1]],
  ['Deal {a13}.', [['hit', 13]]], { f: 'Thurgar of Dravar pulled a plough this way, the year the ox was sold.' });
c('heavy', 'bracehaft', 'Brace the Haft', 'guard', 0, 1, 'Gain {g7} Guard. If you have played a Heavy card this round, gain {g12} instead.', [['if', 'heavyPlayed', [['guard', 12]], [['guard', 7]]]],
  ['Gain {g9} Guard. If you have played a Heavy card this round, gain {g15} instead.', [['if', 'heavyPlayed', [['guard', 15]], [['guard', 9]]]]], { cond: true });
c('heavy', 'heft', 'Heft', 'trick', 0, 0, 'Your next attack this round deals [5] more damage.', [['once', 5]], ['Your next attack this round deals [5] more damage. Draw [1] card.', [['once', 5], ['draw', 1]]]);
c('heavy', 'maul', 'Maul', 'attack', 0, 2, 'Deal {a15}. If your attacks have made the enemy lose Health this round, the enemy deals [6] less damage this round.', [['hit', 15], ['if', 'reached', [['cut', 6]]]],
  ['Deal {a15}. The enemy deals [6] less damage this round.', [['hit', 15], ['cut', 6]]], { f: 'Made at Stormsump for splitting ore, which stands still for it.' });
c('heavy', 'windup', 'Wind Up', 'trick', 0, 1, 'Next round, your first attack deals [12] more damage.', [['onceNext', 12]], ['Next round, your first attack deals [12] more damage. Draw [1] card.', [['onceNext', 12], ['draw', 1]]],
  { f: 'The pit fighters at Dravar swing like this, so that the back rows see it too.' });
// uncommon
c('heavy', 'breaker', 'Breaker', 'attack', 1, 2, 'Deal {a17}. If the enemy shows a Wind-up card, deal {a30} instead.', [['if', 'foeWinding', [['hit', 30]], [['hit', 17]]]],
  ['Deal {a20}. If the enemy shows a Wind-up card, deal {a36} instead.', [['if', 'foeWinding', [['hit', 36]], [['hit', 20]]]]], { f: 'He draws back to strike. That is the moment.', cond: true });
c('heavy', 'bullthrough', 'Bull Through', 'attack', 1, 2, 'Deal {a17}. This attack ignores Guard.', [['hit', 17, { through: true }]],
  ['Deal {a17}. This attack ignores Guard and Armour.', [['hit', 17, { through: true, pierce: true }]]], { f: 'Through the shield, the arm and the argument.' });
c('heavy', 'ringbell', 'Ring His Bell', 'attack', 1, 2, 'Deal {a18}. The enemy is Weakened this round.', [['hit', 18], ['weak', 1]],
  ['Deal {a18}. The enemy is Weakened this round and next round.', [['hit', 18], ['weak', 2]]], { f: 'He will hear it for a week.' });
c('heavy', 'backswing', 'Backswing', 'attack', 1, 2, 'Deal {a16}. This card costs [1] Effort if you have already played a Heavy card this round.', [['hit', 16]],
  ['Deal {a20}. This card costs [1] Effort if you have already played a Heavy card this round.', [['hit', 20]]], { cheaper: ['heavyPlayed', 1], cond: true, best: true, f: 'The axe is already moving.' });
c('heavy', 'setfeet', 'Set Your Feet', 'guard', 1, 2, 'Gain {g16} Guard. Next round you have [1] more Effort.', [['guard', 16], ['effortNext', 1]],
  ['Gain {g20} Guard. Next round you have [1] more Effort.', [['guard', 20], ['effortNext', 1]]], { f: 'Plant them. The rest follows from the feet.', note: 'A Heavy card that guards: it turns on Follow Through, Brace the Haft and Backswing without a blow.' });
c('heavy', 'drawbreath', 'Draw Breath', 'trick', 1, 0, 'Next round you draw [1] more card. If you have played a Heavy card this round, you also have [1] more Effort next round.', [['drawNext', 1], ['if', 'heavyPlayed', [['effortNext', 1]]]],
  ['Next round you draw [2] more cards. If you have played a Heavy card this round, you also have [1] more Effort next round.', [['drawNext', 2], ['if', 'heavyPlayed', [['effortNext', 1]]]]],
  { f: 'After the stroke, before the next: the only rest there is.', cond: true });
// rare
c('heavy', 'cleave', 'Cleave', 'attack', 2, 2, 'Deal {a28}.', [['hit', 28]], ['Deal {a36}.', [['hit', 36]]], { f: 'One stroke. Two of him.' });
c('heavy', 'fell', 'Fell', 'attack', 2, 3, 'Deal {a42}.', [['hit', 42]], ['Held. Deal {a45}.', [['hit', 45]]], { f: 'Like a tree. Like a man who was standing near the tree.' });
c('heavy', 'heldblow', 'Held Blow', 'attack', 2, 2, 'Held. Deal {a18}, and [5] more for each round this card has been held (up to [25] more).', [['hit', [18, 'held', 5, 25]]],
  ['Held. Deal {a18}, and [8] more for each round this card has been held (up to [40] more).', [['hit', [18, 'held', 8, 40]]]], { f: 'The longer it hangs, the less he likes it.', best: true, note: 'Every round you wait costs a draw and buys 5.' });
c('heavy', 'cutshort', 'Cut It Short', 'attack', 2, 2, 'Deal {a18}. If the enemy shows a Wind-up card, the prepared card is cancelled.', [['hit', 18], ['spoil']], { cost: 1 },
  { f: 'He had plans for that swing.', cond: true, note: 'A Spoil without the arithmetic. Rare on purpose.' });
// legendary
c('heavy', 'longbreath', 'The Long Breath', 'trick', 3, 0, 'Once in a fight. Next round you have [3] more Effort and draw [1] card fewer.', [['effortNext', 3], ['drawNext', -1]],
  ['Once in a fight. Next round you have [3] more Effort.', [['effortNext', 3]]], { best: true, f: 'Taken before the great bell at Dorvel is rung, and before worse.' });
c('heavy', 'everything', 'Everything You Have', 'attack', 3, 2, 'This card costs all the Effort you have, and at least [2]. Deal {a0}, and [15] more for each Effort this card costs.', [['hit', [0, 'paid', 15]]],
  ['This card costs all the Effort you have, and at least [2]. Deal {a0}, and [15] more for each Effort this card costs. Next round you have [1] more Effort.', [['hit', [0, 'paid', 15]], ['effortNext', 1]]],
  { costAll: true, f: 'Old King Sigeric at the ford, when they told him to wait for the horse.' });
// ---- expansion 1 (design/cards/expansion-1.md) ----
x('heavy', 'shoulderthrough', 'Shoulder Through', 'attack', 0, 2, 'Deal {a14}. If the enemy shows [2] or more cards, deal {a22} instead.', [['if', { theirCards: 2 }, [['hit', 22]], [['hit', 14]]]], ['Deal {a14}. If the enemy shows [2] or more cards, deal {a22} instead and draw [1] card.', [['if', { theirCards: 2 }, [['hit', 22], ['draw', 1]], [['hit', 14]]]]], { cond: true, f: 'Two of them in one doorway. Aim for the doorway.', meets: 'what the enemy shows', why: 'An answer to the weakness the school names for itself: an enemy that plays several small cards a round.' });
x('heavy', 'putback', 'Put Your Back Into It', 'attack', 0, 1, 'Blood [3]. Deal {a14}. This card counts as a Heavy card.', [['pay', 3], ['hit', 14], ['turn', 'heavy', 1]], ['Blood [2]. Deal {a14}. This card counts as a Heavy card.', [['pay', 2], ['hit', 14], ['turn', 'heavy', 1]]], { f: 'Something tears. Keep swinging.', meets: 'blood', why: 'A Heavy card paid in Health, not Effort: it switches on Follow Through, Brace the Haft and Backswing and leaves 2 Effort for a real Heavy card.' });
x('heavy', 'raisedaxe', 'Raised Axe', 'trick', 1, 1, 'Lasting. At the start of each round, your first attack this round deals [5] more damage. Leaves play at the end of a round in which you played no attack card.', [], { cost: 0 }, { lasts: { each: [['once', 5]], until: '!attackCard' }, f: 'Easier to keep it up there than to lift it twice.', meets: 'Lasting', why: 'Stays in play while you attack every round, so it argues with Bide, Wind Up and every other round of preparing.' });
x('heavy', 'spitblood', 'Spit Blood', 'trick', 1, 0, 'Blood [2]. Next round you have [1] more Effort, and your first attack next round deals [4] more damage.', [['pay', 2], ['effortNext', 1], ['onceNext', 4]], ['Blood [1]. Next round you have [1] more Effort, and your first attack next round deals [4] more damage.', [['pay', 1], ['effortNext', 1], ['onceNext', 4]]], { f: 'Red on the snow, and then you get up.', meets: 'blood', why: 'The school’s preparing round bought with Health. The next round is Raw as well, with 4 Effort to spend.' });
x('heavy', 'bonebreaker', 'Bone-Breaker', 'attack', 1, 2, 'Deal {a16}. If this attack makes the enemy lose [12] Health or more, the enemy gains {f6} Fear.', [['hit', 16, { then: [['fear', 6]], min: 12 }]], ['Deal {a18}. If this attack makes the enemy lose [10] Health or more, the enemy gains {f6} Fear.', [['hit', 18, { then: [['fear', 6]], min: 10 }]]], { cond: true, f: 'Everybody in the yard heard it go.', meets: 'fear', why: 'One big blow that lands whole frightens. The enemy’s Guard decides it, so it is played after the Guard is gone.' });
x('heavy', 'savestrength', 'Save Your Strength', 'trick', 2, 0, 'Effort you do not spend this round is not lost. Next round you have that much more Effort (up to [2] more).', [['bank', 2]], ['Held. Effort you do not spend this round is not lost. Next round you have that much more Effort (up to [2] more).', null], { stands: 'round', f: 'The Marrowall men have gone three years unpaid. They ration everything.', meets: 'timing', why: 'Gives nothing by itself. It moves Effort to the round that needs it: a round of one card, then a round of five Effort.' });
x('heavy', 'stagger', 'Stagger', 'attack', 2, 2, 'Once in a fight. Deal {a18}. If your attacks have made the enemy lose [15] Health or more this round, the enemy is Stalled next round.', [['hit', 18], ['if', { reached: 15 }, [['stallNext']]]], ['Once in a fight. Deal {a18}. If your attacks have made the enemy lose [12] Health or more this round, the enemy is Stalled next round.', [['hit', 18], ['if', { reached: 12 }, [['stallNext']]]]], { cond: true, f: 'He is still standing. He has not been told yet.', meets: 'the enemy’s next round', why: 'A round of the enemy bought with damage, so the enemy’s Guard and Armour decide whether it works. Played last in a round.' });
x('heavy', 'championspace', 'The Champion’s Pace', 'trick', 3, 1, 'Lasting. At the start of each round, gain [1] Effort. Leaves play at the end of a round in which you played [3] or more cards.', [], { cost: 0 }, { lasts: { each: [['effort', 1]], until: { played: 3 } }, best: true, f: 'Hadren, the King’s Champion, walks to his fights. They wait for him.', meets: 'Lasting', why: 'Four Effort a round for a deck that plays two cards a round. The third card ends it, so every cheap card in the deck is now a question.' });

// ---- QUICK ----------------------------------------------------------------------------------------------------------
school('quick', { name: 'A Thousand Cuts', attr: 'might', keyword: 'followup', first: 'quick',
  line: 'Many cheap attacks in one round, each stronger after the first.',
  plays: 'A Follow-up effect happens only if you have already attacked this round. So play your weakest attack first, and every Follow-up card after it is stronger. Cards that add damage to your attacks add it to every attack you make this round. Might also adds its damage to every attack, so it counts several times a round.',
  beats: 'Weak against: Armour, which lowers the damage of every attack. Counter, which costs you Health each time you play an attack card. A single big enemy attack, because the Guard cards of this school are small.',
  with: [['foul', 'Knee, Boot Knife and Low Blow are free attacks, and Coat the Blade pays on every hit that lands.'], ['bleed', 'Butcher’s Eye gives Bleed for each hit that reaches the Health, and this school has the hits.']],
  against: ['heavy', 'A Heavy card takes two of the three Effort and leaves one attack to follow it up. Third Cut and Empty Hand never fire.'],
  change: 'Kept, with one word for what Twin Cut already did. Quick Hands, Rally and Sleight are card draw that any deck wants, so they go to the common pool; In and Out goes with them.' });
c('quick', 'jab', 'Jab', 'attack', 0, 0, 'Deal {a3}. Draw [1] card.', [['hit', 3], ['draw', 1]], ['Deal {a5}. Draw [1] card.', [['hit', 5], ['draw', 1]]], { f: 'Ormbrook fencing: small, rude, and first.' });
c('quick', 'leftright', 'Left, Right', 'attack', 0, 1, 'Deal {a4} [2] times.', [['hit', 4, { times: 2 }]], ['Deal {a5} [2] times.', [['hit', 5, { times: 2 }]]]);
c('quick', 'twin', 'Twin Cut', 'attack', 0, 1, 'Deal {a6}. Follow-up: deal {a6} again.', [['if', 'attacked', [['hit', 6, { times: 2 }]], [['hit', 6]]]],
  ['Deal {a7}. Follow-up: deal {a7} again.', [['if', 'attacked', [['hit', 7, { times: 2 }]], [['hit', 7]]]]], { cond: true });
c('quick', 'backhand', 'Backhand', 'attack', 0, 0, 'Deal {a2}. Follow-up: deal {a6} instead.', [['if', 'attacked', [['hit', 6]], [['hit', 2]]]],
  ['Deal {a2}. Follow-up: deal {a6} instead and draw [1] card.', [['if', 'attacked', [['hit', 6], ['draw', 1]], [['hit', 2]]]]], { f: 'As the tax farmers say: you collect again on the way back.', cond: true });
c('quick', 'stepin', 'Step In, Step Out', 'guard', 0, 1, 'Gain {g6} Guard. Follow-up: gain {g10} instead.', [['if', 'attacked', [['guard', 10]], [['guard', 6]]]],
  ['Gain {g8} Guard. Follow-up: gain {g13} instead.', [['if', 'attacked', [['guard', 13]], [['guard', 8]]]]], { cond: true });
c('quick', 'closein', 'Close In', 'trick', 0, 1, 'Your attacks deal [2] more damage this round. Draw [1] card.', [['edge', 2], ['draw', 1]],
  { cost: 0 });
c('quick', 'flurry', 'Flurry', 'attack', 0, 2, 'Deal {a5} [3] times.', [['hit', 5, { times: 3 }]], ['Deal {a6} [3] times.', [['hit', 6, { times: 3 }]]]);
c('quick', 'keepmoving', 'Keep Moving', 'trick', 0, 0, 'Draw [1] card. Follow-up: draw [2] instead.', [['if', 'attacked', [['draw', 2]], [['draw', 1]]]],
  ['Draw [1] card. Follow-up: draw [2] instead, and your next attack this round deals [3] more damage.', [['if', 'attacked', [['draw', 2], ['once', 3]], [['draw', 1]]]]], { f: 'Nobody on the Rust Street stands still long enough to be counted.', cond: true });
// uncommon
c('quick', 'grudge', 'Grudge', 'trick', 1, 0, 'Your attacks deal [3] more damage this round.', [['edge', 3]], ['Your attacks deal [3] more damage this round. Draw [1] card.', [['edge', 3], ['draw', 1]]], { f: 'Varsk has kept one for eleven years, and it is in good repair.' });
c('quick', 'thirdcut', 'Third Cut', 'attack', 1, 0, 'Can only be played if you have attacked twice this round. Deal {a13}.', [['hit', 13]],
  ['Can only be played if you have attacked twice this round. Deal {a13}. Draw [1] card.', [['hit', 13], ['draw', 1]]], { f: 'The first two were questions.', needs: { attacks: 2 }, needsText: 'Attack twice first.', cond: true, best: true });
c('quick', 'needlework', 'Needlework', 'attack', 1, 1, 'Deal {a2} [4] times.', [['hit', 2, { times: 4 }]], ['Deal {a2} [5] times.', [['hit', 2, { times: 5 }]]],
  { f: 'Nothing deep. A great many of them.', note: 'Bad alone, the best carrier in the game for a rider, and nothing at all against Armour 3.' });
c('quick', 'springback', 'Spring Back', 'guard', 1, 0, 'Gain [3] Guard for each attack you have made this round.', [['guard', [0, 'attacks', 3]]],
  ['Gain [4] Guard for each attack you have made this round.', [['guard', [0, 'attacks', 4]]]], { f: 'Gone before the answer comes.', cond: true });
c('quick', 'findbeat', 'Find the Beat', 'trick', 1, 0, 'Your attacks deal [1] more damage this round for each card you have already played this round.', [['edge', [0, 'played', 1]]],
  ['Your attacks deal [1] more damage this round for each card you have already played this round. Draw [1] card.', [['edge', [0, 'played', 1]], ['draw', 1]]], { f: 'Every fight has a tune. His is slow.', cond: true });
c('quick', 'doubleback', 'Double Back', 'trick', 1, 1, 'Put the attack card that has been in your discard pile the longest on top of your draw pile. Draw [1] card.', [['again', 'attack'], ['draw', 1]], { cost: 0 }, { f: 'The same cut. It worked the first time.' });
// rare
c('quick', 'emptyhand', 'Empty Hand', 'attack', 2, 1, 'Deal {a7}. If this is the last card in your hand, deal {a22} instead.', [['if', 'lastCard', [['hit', 22]], [['hit', 7]]]],
  ['Held. Deal {a7}. If this is the last card in your hand, deal {a22} instead.', null],
  { f: 'Nothing held back, because nothing is left.', cond: true, best: true, note: 'A Wound in the hand ruins it, which is exactly what a Wound should do.' });
c('quick', 'quicken', 'Quicken', 'trick', 2, 1, 'Draw [3] cards.', [['draw', 3]], { cost: 0 }, { f: 'The world slows. You do not.', most: 2 });
c('quick', 'rhythm', 'Find the Rhythm', 'trick', 2, 1, 'Once in a fight. For the rest of the fight, the first attack card you play each round costs [1] Effort less.', [['power', 'firstAttack', 1]], { cost: 0 }, { f: 'Once you have it, the first one is free.' });
c('quick', 'whirl', 'Whirl', 'attack', 2, 1, 'Deal {a3} once for each card you have already played this round.', [['hit', 3, { times: [0, 'played', 1] }]],
  { cost: 0 }, { f: 'By now even you do not know where it lands.', cond: true });
c('quick', 'insidereach', 'Inside His Reach', 'trick', 2, 1, 'This round, your attacks ignore Armour, and Counter does nothing to you.', [['turn', 'pierce'], ['turn', 'noCounter']], { cost: 0 },
  { f: 'Too close for his sword. Close enough for yours.', note: 'The school’s answer to the two things that beat it, at the price of a card and an Effort.' });
// legendary
c('quick', 'nevertwice', 'Never Twice in One Place', 'trick', 3, 0, 'Gain [1] Effort. Draw [1] card for each attack you have made this round (up to [5]).', [['effort', 1], ['draw', [0, 'attacks', 1, 5]]],
  ['Gain [1] Effort. Draw [1] card for each attack you have made this round (up to [5]). Your attacks deal [2] more damage this round.', [['effort', 1], ['draw', [0, 'attacks', 1, 5]], ['edge', 2]]],
  { cond: true, best: true, f: 'Taught by Tesra of Ormbrook, in a loft above the fish market.' });
c('quick', 'thousand', 'A Thousand Cuts', 'trick', 3, 1, 'Once in a fight. For the rest of the fight, each attack you make in a round deals [2] more damage than your attack before it.', [['power', 'chain', 2]], { cost: 0 },
  { f: 'Earl Hargund had thirty wounds at Sable Lea, and none was mortal.' });
// ---- expansion 1 (design/cards/expansion-1.md) ----
x('quick', 'leadhand', 'Lead Hand', 'attack', 0, 0, 'Deal {a2}. If this is the leftmost card in your hand, deal {a6} instead.', [['if', 'leftmost', [['hit', 6]], [['hit', 2]]]], ['Deal {a2}. If this is the leftmost card in your hand, deal {a6} instead and draw [1] card.', [['if', 'leftmost', [['hit', 6], ['draw', 1]], [['hit', 2]]]]], { cond: true, f: 'The hand he is not watching.', meets: 'position in the hand', why: 'Cards to its left must be played first. A free attack that sets the order of the round.' });
x('quick', 'papercuts', 'Paper Cuts', 'attack', 0, 1, 'Deal {a2} [3] times. Each of these attacks that makes the enemy lose Health gives the enemy [1] Bleed.', [['hit', 2, { times: 3, then: [['bleed', 1]] }]], ['Deal {a2} [4] times. Each of these attacks that makes the enemy lose Health gives the enemy [1] Bleed.', [['hit', 2, { times: 4, then: [['bleed', 1]] }]]], { f: 'None of them would kill a man. All of them might.', meets: 'bleed', why: 'Three attacks for every count the school keeps, and Bleed for each one that gets through Guard and Armour.' });
x('quick', 'additup', 'Add It Up', 'attack', 1, 1, 'Deal {a6}, and [3] more for each card you have played this round that cost [0] Effort (up to [12] more).', [['hit', [6, 'free', 3, 12]]], ['Deal {a8}, and [3] more for each card you have played this round that cost [0] Effort (up to [15] more).', [['hit', [8, 'free', 3, 15]]]], { cond: true, f: 'A sellsword’s arithmetic: nothing, nothing, nothing, and then the bill.', meets: 'foul', why: 'Pays for free cards. Foul has six of them, and Jab, Backhand and Third Cut count too.' });
x('quick', 'worry', 'Sore Spot', 'attack', 1, 0, 'Deal {a3}. If the enemy has Bleed, deal {a3} [3] times instead.', [['if', 'foeBleeding', [['hit', 3, { times: 3 }]], [['hit', 3]]]], ['Deal {a4}. If the enemy has Bleed, deal {a4} [3] times instead.', [['if', 'foeBleeding', [['hit', 4, { times: 3 }]], [['hit', 4]]]]], { cond: true, f: 'The same place again. He knows, and it does not help.', meets: 'bleed', why: 'One attack, or three once the enemy bleeds: for the counts this school keeps, and for every effect that happens on each attack.' });
x('quick', 'momentum', 'Momentum', 'trick', 2, 1, 'Lasting. At the start of each round, your attacks deal [1] more damage this round for each round this card has been in play (up to [4] more). Leaves play at the end of a round in which you made fewer than [3] attacks.', [], { cost: 0 }, { lasts: { each: [['edge', [0, 'inplay', 1, 4]]], unless: { attacks: 3 } }, f: 'Stop once and you must learn it all again.', meets: 'Lasting', why: 'Grows for as long as every round holds three attacks. A round of Guard throws it away.' });
x('quick', 'secondpass', 'Second Pass', 'attack', 2, 1, 'Deal {a6}, and [1] more for each card in your discard pile (up to [12] more).', [['hit', [6, 'discardPile', 1, 12]]], ['Deal {a8}, and [1] more for each card in your discard pile (up to [14] more).', [['hit', [8, 'discardPile', 1, 14]]]], { cond: true, f: 'Everything you have already tried is still on the floor between you.', meets: 'what is left in the deck', why: 'Strongest just before the discard pile is shuffled, weakest just after: a card whose worth is the state of the deck.' });
x('quick', 'norest', 'No Rest Between', 'trick', 3, 1, 'Lasting. At the start of each round, if you made [4] or more attacks last round, gain [1] Effort and draw [1] card.', [], { cost: 0 }, { lasts: { each: [['if', { attacksLast: 4 }, [['effort', 1], ['draw', 1]]]] }, best: true, f: 'Ordgar of Ormbrook rode the lists until nobody was left to unhorse.', meets: 'Lasting', why: 'Each round of four attacks pays for the next one. The mirror of The Champion’s Pace, and no deck can keep both.' });

// ---- CURSE ----------------------------------------------------------------------------------------------------------
school('curse', { name: 'The Evil Eye', attr: 'wits', keyword: 'hex', first: 'curse',
  line: 'Cards that put Hex on the enemy. Guard and Armour do not stop Hex.',
  plays: 'At the end of every round the enemy loses Health equal to the Hex on the enemy, and Hex stays for the whole fight. Hex you apply in the first rounds therefore takes the most Health. Wits raises the Hex your cards apply. The school deals little damage at once, so you need Guard to last until the Hex has done its work.',
  beats: 'Weak against: short fights and fights with a limit of rounds. Enemies that deal their highest damage in the first 2 rounds. Enemies that remove Hex from themselves.',
  with: [['tempo', 'Hollow Words and Overlook want to know which round the Guard comes; the Reader knows.'], ['counter', 'The Wall buys the rounds that Hex needs, and Hex needs no Effort once it is laid.']],
  against: ['heavy', 'Heavy ends a fight in three rounds. Hex laid in round one has paid back less than a Strike by then, and the Effort for it came out of the blow.'],
  change: 'Kept. Open Vein, Hex, Evil Eye and Blight come in from the game. Drain goes to the Red Ledger, where healing is wanted. Blight and Name It are the only two cards that multiply or cash Hex, on purpose, and since the third pass both have a ceiling.' });
c('curse', 'murmur', 'Murmur', 'curse', 0, 1, 'The enemy gains {h3} Hex.', [['hex', 3]], ['The enemy gains {h3} Hex. Unplayed: the enemy gains {h1} Hex.', null, { unplayed: [['hex', 1]] }], { f: 'Nobody in the Dry Stones asks an old woman to speak up.', foeText: 'You gain {h3} Hex.' });
c('curse', 'illwish', 'Ill Wish', 'curse', 0, 0, 'The enemy gains {h1} Hex. Draw [1] card.', [['hex', 1], ['draw', 1]], ['The enemy gains {h2} Hex. Draw [1] card.', [['hex', 2], ['draw', 1]]], { f: 'It costs nothing, which is why Hendreth is so rich in them.' });
c('curse', 'pins', 'Pins', 'curse', 0, 1, 'The enemy gains {h2} Hex, or {h4} Hex if the enemy attacks this round.', [['if', 'foeAttacks', [['hex', 4]], [['hex', 2]]]],
  ['The enemy gains {h3} Hex, or {h5} Hex if the enemy attacks this round.', [['if', 'foeAttacks', [['hex', 5]], [['hex', 3]]]]], { f: 'A name, a hair, or something he wore. The pins are the cheap part.', cond: true });
c('curse', 'vein', 'Open Vein', 'attack', 0, 1, 'Deal {a6}. The enemy gains {h1} Hex.', [['hit', 6], ['hex', 1]], ['Deal {a6}. The enemy gains {h2} Hex.', [['hit', 6], ['hex', 2]]]);
c('curse', 'wardsign', 'Ward Sign', 'guard', 0, 1, 'Gain {g6} Guard. The enemy gains {h1} Hex.', [['guard', 6], ['hex', 1]], ['Held. Gain {g6} Guard. The enemy gains {h1} Hex.', null], { f: 'In Skalm the children learn it before they learn to count.' });
c('curse', 'sourlook', 'Sour Look', 'curse', 0, 0, 'The enemy deals [2] less damage this round. If the enemy has Hex, the enemy gains {h1} Hex.', [['cut', 2], ['if', { theirHex: 1 }, [['hex', 1]]]],
  ['The enemy deals [2] less damage this round. If the enemy has Hex, the enemy gains {h1} Hex and you draw [1] card.', [['cut', 2], ['if', { theirHex: 1 }, [['hex', 1], ['draw', 1]]]]], { cond: true });
c('curse', 'layiton', 'Lay It On', 'curse', 0, 2, 'The enemy gains {h7} Hex.', [['hex', 7]], ['The enemy gains {h9} Hex.', [['hex', 9]]]);
c('curse', 'tally', 'Tally', 'attack', 0, 1, 'Deal {a4}, and [1] more for each Hex on the enemy (up to [10] more).', [['hit', [4, 'theirHex', 1, 10]]],
  ['Deal {a6}, and [1] more for each Hex on the enemy (up to [12] more).', [['hit', [6, 'theirHex', 1, 12]]]], { cond: true, note: 'The curse deck’s own attack, so that Hex is worth something on the round it is laid.' });
// uncommon
c('curse', 'hex', 'Hex', 'curse', 1, 1, 'The enemy gains {h4} Hex.', [['hex', 4]], ['The enemy gains {h4} Hex. Draw [1] card.', [['hex', 4], ['draw', 1]]], { f: 'It holds until somebody is paid, and the Church charges more than she does.' });
c('curse', 'eye', 'Evil Eye', 'curse', 1, 1, 'The enemy is Weakened this round and next round.', [['weak', 2]], ['The enemy is Weakened this round and the next [2] rounds.', [['weak', 3]]], { f: 'She only looked at him. He dropped the cup.' });
c('curse', 'wither', 'Wither', 'curse', 1, 1, 'The enemy gains {h2} Hex. For the rest of the fight, each of the enemy’s attacks deals [1] less damage.', [['hex', 2], ['cutFight', 1]],
  ['The enemy gains {h3} Hex. For the rest of the fight, each of the enemy’s attacks deals [1] less damage.', [['hex', 3], ['cutFight', 1]]], { f: 'The strength goes out of the arm first.' });
c('curse', 'spite', 'Spite', 'curse', 1, 1, 'The enemy gains {h2} Hex, and [2] more for each Burden in your hand.', [['hex', [2, 'burdensHand', 2]]],
  ['The enemy gains {h2} Hex, and [3] more for each Burden in your hand.', [['hex', [2, 'burdensHand', 3]]]],
  { f: 'Everything done to you, handed on.', cond: true, best: true, note: 'A hand full of Wounds and Dread is a good hand for exactly one card.' });
c('curse', 'hollow', 'Hollow Words', 'curse', 1, 1, 'If the enemy attacks this round, the enemy is Weakened this round. If the enemy does not attack, the enemy gains {h5} Hex.', [['if', 'foeAttacks', [['weak', 1]], [['hex', 5]]]],
  ['Held. If the enemy attacks this round, the enemy is Weakened this round. If the enemy does not attack, the enemy gains {h5} Hex.', null], { f: 'Whatever he does next, he was told it would fail.' });
c('curse', 'knot', 'Witch-Knot', 'curse', 1, 1, 'Held. The enemy gains {h3} Hex, and [1] more for each round this card has been held (up to [4] more).', [['hex', [3, 'held', 1, 4]]],
  ['Held. The enemy gains {h3} Hex, and [2] more for each round this card has been held (up to [6] more).', [['hex', [3, 'held', 2, 6]]]], { f: 'Tied and left on the table, it only gets tighter.' });
c('curse', 'feed', 'Feed on It', 'trick', 1, 1, 'Once in a fight. Heal [2] Health, and [1] more for each Hex on the enemy (up to [6] more).', [['heal', [2, 'theirHex', 1, 6]]],
  { cost: 0 }, { f: 'His bad luck has to go somewhere.', cond: true });
c('curse', 'sourwell', 'Sour the Well', 'curse', 1, 1, 'The enemy cannot heal this round. The enemy gains {h3} Hex, or {h5} Hex if the enemy has Guard.', [['turn', 'noHeal'], ['if', 'foeNoGuard', [['hex', 3]], [['hex', 5]]]],
  ['The enemy cannot heal this round. The enemy gains {h4} Hex, or {h7} Hex if the enemy has Guard.', [['turn', 'noHeal'], ['if', 'foeNoGuard', [['hex', 4]], [['hex', 7]]]]], { f: 'The well at Bittermill went sour the year of the battle. They blame the Bishop.', cond: true });
// rare
c('curse', 'blight', 'Blight', 'curse', 2, 1, 'The enemy gains {h2} Hex, and [1] more for each Hex already on the enemy (up to [10] more).', [['hex', [2, 'theirHex', 1, 10]]],
  ['Held. The enemy gains {h2} Hex, and [1] more for each Hex already on the enemy (up to [10] more).', null],
  { f: 'It was in the rye round Arnbridge the summer after the Rider asked the way.', cond: true, note: 'The one doubler, with a ceiling since the third pass.' });
c('curse', 'nameit', 'Name It', 'curse', 2, 1, 'Once in a fight. The enemy loses [4] Health, and [1] more for each Hex on the enemy (up to [20] more). The Hex stays.', [['lose', [4, 'theirHex', 1, 20]]],
  ['The enemy loses [4] Health, and [1] more for each Hex on the enemy (up to [20] more). The Hex stays.', null], { cond: true, f: 'A thing with a name can be found again.' });
c('curse', 'doom', 'Doom', 'curse', 2, 2, 'In [3] rounds, at the end of the round, the enemy loses [34] Health. Guard does not block this.', [['doom', 3, 34]],
  ['In [2] rounds, at the end of the round, the enemy loses [34] Health. Guard does not block this.', [['doom', 2, 34]]], { f: 'Three days, said the old women. They were generous.', note: 'A promise the fight has to live long enough to keep. Wits does not add to it.' });
c('curse', 'overlook', 'Overlook', 'curse', 2, 1, 'The enemy gains {h3} Hex, and [1] more for each 2 Guard the enemy has (up to [6] more).', [['hex', [3, 'theirGuard', 0.5, 6]]],
  { cost: 0 }, { cond: true, best: true, f: 'Tola of Heronhithe never looks straight at what she means to sink.' });
// legendary
c('curse', 'jar', 'The Thing in the Jar', 'curse', 3, null, 'Held. Cannot be played. Unplayed: the enemy gains {h2} Hex.', [],
  ['Held. Cannot be played. Unplayed: the enemy gains {h2} Hex and you gain {g4} Guard.', null, { unplayed: [['hex', 2], ['guard', 4]] }],
  { unplayed: [['hex', 2]], best: true, f: 'Fished out of the Sedge Levels and sold by a woman glad to see it go.' });
c('curse', 'saidthrice', 'Said Three Times', 'curse', 3, 2, 'Once in a fight. For the rest of the fight, the enemy loses Health to Hex [2] times at the end of every round.', [['power', 'hexTwice', 1]], { cost: 1 },
  { f: 'At Skalm a thing said three times after dark is held to have been heard.' });
// ---- expansion 1 (design/cards/expansion-1.md) ----
x('curse', 'seencoming', 'Seen Coming', 'curse', 0, 1, 'The enemy gains {h2} Hex. Read: the enemy gains {h4} Hex instead.', [['if', 'read', [['hex', 4]], [['hex', 2]]]], ['The enemy gains {h2} Hex. Read: the enemy gains {h4} Hex instead and you draw [1] card.', [['if', 'read', [['hex', 4], ['draw', 1]], [['hex', 2]]]]], { cond: true, f: 'She had the words ready before he moved.', meets: 'tempo', why: 'Hex that is paid for by knowing the enemy’s cards.' });
x('curse', 'avert', 'Avert', 'guard', 0, 1, 'Gain {g7} Guard. If the enemy has [6] Hex or more, the enemy deals [4] less damage this round.', [['guard', 7], ['if', { theirHex: 6 }, [['cut', 4]]]], ['Gain {g8} Guard. If the enemy has [4] Hex or more, the enemy deals [5] less damage this round.', [['guard', 8], ['if', { theirHex: 4 }, [['cut', 5]]]]], { cond: true, f: 'Two fingers and a spit. It has stopped worse.', meets: 'defence', why: 'The school had one Guard card. This one is worth more the further the curse has gone.' });
x('curse', 'oldacquaintance', 'Old Acquaintance', 'curse', 1, 1, 'The enemy gains {h2} Hex, and [1] more for each different card of this enemy that is Known (up to [3] more).', [['hex', [2, 'known', 1, 3]]], ['The enemy gains {h2} Hex, and [1] more for each different card of this enemy that is Known (up to [5] more).', [['hex', [2, 'known', 1, 5]]]], { cond: true, f: 'You know its habits. That is most of a curse.', meets: 'tempo', why: 'Grows with every card of the enemy you have seen, in this fight or an earlier one.' });
x('curse', 'hangingcurse', 'Hanging Curse', 'curse', 1, 1, 'Lasting. At the start of each round, the enemy gains [1] Hex. Leaves play at the end of a round in which you played an attack card.', [], ['Lasting. The enemy gains {h1} Hex. At the start of each round, the enemy gains [1] Hex. Leaves play at the end of a round in which you played an attack card.', [['hex', 1]]], { lasts: { each: [['hexFlat', 1]], until: 'attackCard' }, f: 'Said once, and left in the air over him.', meets: 'Lasting', why: 'A curse that keeps working while your hands stay off the steel. Open Vein and Tally end it.' });
x('curse', 'passiton', 'Pass It On', 'curse', 1, 1, 'A Burden of your choice in your hand is set aside until the fight ends, and the enemy gains {h4} Hex. If you have no Burden in your hand, the enemy gains {h2} Hex.', [['if', { burdensHand: 1 }, [['spend', 'burden', [['hex', 4]]]], [['hex', 2]]]], ['A Burden of your choice in your hand is set aside until the fight ends, and the enemy gains {h5} Hex. If you have no Burden in your hand, the enemy gains {h3} Hex.', [['if', { burdensHand: 1 }, [['spend', 'burden', [['hex', 5]]]], [['hex', 3]]]]], { cond: true, f: 'It was never yours to begin with. Now it is his.', meets: 'burdens', why: 'Clears a Burden out of the hand for the fight and pays the ordinary rate for it, no more.' });
x('curse', 'dregs', 'Dregs', 'curse', 2, 1, 'The enemy gains {h2} Hex. If your draw pile is empty, the enemy gains {h7} Hex instead.', [['if', 'drawEmpty', [['hex', 7]], [['hex', 2]]]], { cost: 0 }, { cond: true, f: 'What is left in the cup was always going to be there.', meets: 'what is left in the deck', why: 'Worth most at one moment of the deck’s turning, which draw cards can bring about.' });
x('curse', 'looktoolong', 'Look Too Long', 'curse', 2, 1, 'The enemy gains {h6} Hex. A Dread is added to your discard pile for this fight.', [['hex', 6], ['burden', 'dread']], ['The enemy gains {h8} Hex. A Dread is added to your discard pile for this fight.', [['hex', 8], ['burden', 'dread']]], { f: 'It looked back, which the old women said it would.', meets: 'burdens', why: 'The strongest plain curse, at the price of a Burden. Spite, Pass It On and Wear It Openly can use the Dread, and every other deck simply carries it.' });
x('curse', 'lullaby', 'The Lullaby', 'curse', 3, 1, 'Lasting. At the start of each round, if the enemy has [8] Hex or more, the enemy is Weakened this round.', [], ['Lasting. At the start of each round, if the enemy has [6] Hex or more, the enemy is Weakened this round.', null, { lasts: { each: [['if', { theirHex: 6 }, [['weak', 1]]]] } }], { lasts: { each: [['if', { theirHex: 8 }, [['weak', 1]]]] }, f: 'No spinning after dark. The Night Mother hums it anyway.', meets: 'Lasting', why: 'The defence the school never had, owed to the Hex already laid. The Mindless do not hear it.' });

// ---- BLOOD ----------------------------------------------------------------------------------------------------------
school('blood', { name: 'The Red Ledger', attr: 'might', keyword: 'blood', also: ['raw'], first: 'blood',
  line: 'Strong cards that cost you Health, and cards that are stronger when you are hurt.',
  plays: 'A Blood card makes you lose the Health written after the word Blood when you play it, and it gives more than its Effort cost in return. A Raw effect happens only if you lost Health last round, and Health lost to your own Blood cards counts. Other cards use the Wounds in your hand or in your deck. Might raises the damage of every attack.',
  beats: 'Weak against: a long run, because Health is not restored after a fight and Blood cards spend it. Enemies that deal high damage in 1 attack while your Health is low. A route with no healer on it.',
  with: [['heavy', 'Pact and Use the Pain buy the Effort for a second Heavy card in the round.'], ['curse', 'Spite counts the Wounds in your hand, and Blood Tithe lays Hex for no Effort.']],
  against: ['counter', 'The Wall is paid for losing no Health. This school is paid for losing some. Unmarked and Raw are never true in the same round.'],
  change: 'Kept, and given two words: Blood N for the price and Raw for the payoff, so that the commons work without a Wound in the deck. Drain joins it. Knucklebones goes to Cold Nerve, where gambling belongs.' });
c('blood', 'bitedown', 'Bite Down', 'trick', 0, 0, 'Blood [2]. Draw [2] cards.', [['pay', 2], ['draw', 2]], ['Blood [1]. Draw [2] cards.', [['pay', 1], ['draw', 2]]]);
c('blood', 'grit', 'Grit', 'trick', 0, 0, 'Can only be played when Raw. Gain [1] Effort.', [['effort', 1]], ['Can only be played when Raw. Gain [1] Effort and draw [1] card.', [['effort', 1], ['draw', 1]]],
  { f: 'What the Redward garrison was paid in, the last two winters.', needs: 'lostLast', needsText: 'Only if you lost Health last round.', cond: true });
c('blood', 'bleedfor', 'Bleed for It', 'attack', 0, 1, 'Blood [3]. Deal {a17}.', [['pay', 3], ['hit', 17]], ['Blood [2]. Deal {a17}.', [['pay', 2], ['hit', 17]]]);
c('blood', 'tithe', 'Blood Tithe', 'curse', 0, 0, 'Blood [2]. The enemy gains {h3} Hex.', [['pay', 2], ['hex', 3]], ['Blood [1]. The enemy gains {h3} Hex.', [['pay', 1], ['hex', 3]]], { f: 'The See takes a tenth of everything. This is the other kind.' });
c('blood', 'clench', 'Clench', 'guard', 0, 1, 'Gain {g8} Guard. Raw: gain {g12} instead.', [['if', 'lostLast', [['guard', 12]], [['guard', 8]]]],
  ['Gain {g10} Guard. Raw: gain {g15} instead.', [['if', 'lostLast', [['guard', 15]], [['guard', 10]]]]], { cond: true });
c('blood', 'redhand', 'Red Hand', 'attack', 0, 1, 'Deal {a8}. Raw: deal {a12} instead.', [['if', 'lostLast', [['hit', 12]], [['hit', 8]]]],
  ['Deal {a10}. Raw: deal {a15} instead.', [['if', 'lostLast', [['hit', 15]], [['hit', 10]]]]], { cond: true });
c('blood', 'drain', 'Drain', 'attack', 0, 2, 'Deal {a13}. Heal [2] Health.', [['hit', 13], ['heal', 2]], ['Deal {a17}. Heal [2] Health.', [['hit', 17], ['heal', 2]]]);
c('blood', 'headbutt', 'Headbutt', 'attack', 0, 0, 'Blood [2]. Deal {a9}.', [['pay', 2], ['hit', 9]], ['Blood [1]. Deal {a9}.', [['pay', 1], ['hit', 9]]], { f: 'It hurts him more. Slightly.' });
// uncommon
c('blood', 'usepain', 'Use the Pain', 'trick', 1, 0, 'Blood [1]. Gain [1] Effort. If you have a Wound in your hand, it is set aside until the fight ends, and you gain [2] Effort instead.', [['pay', 1], ['if', 'woundHand', [['toss', 'wound'], ['effort', 2]], [['effort', 1]]]],
  ['Blood [1]. Gain [1] Effort. If you have a Wound in your hand, it is set aside until the fight ends, and you gain [2] Effort instead. Draw [1] card.', [['pay', 1], ['if', 'woundHand', [['toss', 'wound'], ['effort', 2]], [['effort', 1]]], ['draw', 1]]],
  { f: 'It hurts. Good. Hold on to that.', lights: 'woundHand', cond: true, best: true });
c('blood', 'oldscars', 'Old Scars', 'guard', 1, 1, 'Gain {g7} Guard, and [5] more for each Wound in your hand.', [['guard', [7, 'woundsHand', 5]]],
  ['Gain {g9} Guard, and [6] more for each Wound in your hand.', [['guard', [9, 'woundsHand', 6]]]], { f: 'The skin is thicker where it was opened.', cond: true });
c('blood', 'scab', 'Pick the Scab', 'attack', 1, 1, 'Deal {a9}. If you have a Wound in your hand, deal {a17} instead and lose [2] Health.', [['if', 'woundHand', [['hit', 17], ['pay', 2]], [['hit', 9]]]],
  ['Deal {a9}. If you have a Wound in your hand, deal {a17} instead.', [['if', 'woundHand', [['hit', 17]], [['hit', 9]]]]], { f: 'It was nearly healed. Nearly is no use to you.', cond: true });
c('blood', 'cauterise', 'Cauterise', 'trick', 1, 1, 'Blood [2]. A Wound in your hand is set aside until the fight ends. Draw [2] cards.', [['pay', 2], ['toss', 'wound'], ['draw', 2]], { cost: 0 }, { f: 'Hot iron, a strap to bite, and no more bleeding.' });
c('blood', 'scartissue', 'Scar Tissue', 'guard', 1, 1, 'Gain {g8} Guard. For the rest of the fight, you get a Wound only if you lose [10] Health or more in a single round.', [['guard', 8], ['power', 'scar', 10]],
  { cost: 0 },
  { f: 'After enough of them, a cut is only a cut.', note: 'The engine adds the number each time it is played: a second Scar Tissue makes the line 20.' });
c('blood', 'pact', 'Pact', 'trick', 1, 0, 'Blood [3]. Gain [2] Effort.', [['pay', 3], ['effort', 2]], ['Blood [2]. Gain [2] Effort.', [['pay', 2], ['effort', 2]]], { f: 'Made at Chalk Barrow, with the usual lender, on the usual terms.',});
// rare
c('blood', 'reckoning', 'Reckoning', 'attack', 2, 2, 'Deal {a10}, and [6] more for each Wound in your deck (up to [30] more).', [['hit', [10, 'wounds', 6, 30]]],
  ['Deal {a10}, and [8] more for each Wound in your deck (up to [40] more).', [['hit', [10, 'wounds', 8, 40]]]], { f: 'Each one remembered. Each one returned.', cond: true });
c('blood', 'bloodprice', 'Blood Price', 'attack', 2, 1, 'Deal {a24}. A Wound is added to your deck.', [['hit', 24], ['burden', 'wound', true]],
  ['Deal {a24}. A Wound is added to your deck for this fight only.', [['hit', 24], ['burden', 'wound']]], { f: 'The old law set it at forty shillings for a free man. It has gone up.' });
c('blood', 'redmist', 'Red Mist', 'trick', 2, 1, 'Once in a fight. For the rest of the fight your attacks deal [4] more damage, and your cards give you no Guard.', [['power', 'edge', 4], ['power', 'noGuard']],
  ['Once in a fight. For the rest of the fight your attacks deal [6] more damage, and your cards give you no Guard.', [['power', 'edge', 6], ['power', 'noGuard']]], { f: 'Armour still works. So does being dead.' });
c('blood', 'backwall', 'Back to the Wall', 'trick', 2, 0, 'Once in a fight. Gain [1] Effort. If you are missing [10] Health or more, gain [3] Effort instead.', [['if', { missing: 10 }, [['effort', 3]], [['effort', 1]]]],
  ['Once in a fight. Gain [1] Effort. If you are missing [10] Health or more, gain [3] Effort instead. Draw [1] card.', [['if', { missing: 10 }, [['effort', 3]], [['effort', 1]]], ['draw', 1]]], { f: 'With the gates of Meldar barred behind them, the watch fought very well.', lights: { missing: 10 }, cond: true });
c('blood', 'nothingleft', 'Nothing Left to Lose', 'attack', 2, 2, 'Deal {a10}, and [1] more for each Health you are missing (up to [24] more).', [['hit', [10, 'missing', 1, 24]]], { cost: 1 }, { f: 'Redham was founded by men like this, from five armies.', cond: true });
c('blood', 'sharewound', 'Share the Wound', 'attack', 2, 1, 'Deal {a7}. If you have a Wound in your hand, the Wound is set aside until the fight ends, and each of the enemy’s attacks deals [3] less damage for the rest of the fight.',
  [['hit', 7], ['if', 'woundHand', [['toss', 'wound'], ['cutFight', 3]]]],
  ['Deal {a10}. If you have a Wound in your hand, the Wound is set aside until the fight ends, and each of the enemy’s attacks deals [4] less damage for the rest of the fight.', [['hit', 10], ['if', 'woundHand', [['toss', 'wound'], ['cutFight', 4]]]]],
  { cond: true, best: true, f: 'Here. You carry it for a while.' });
// legendary
c('blood', 'pastcaring', 'Past Caring', 'trick', 3, 1, 'Once in a fight. For the rest of the fight, you cannot get a Wound, and your attacks deal [3] more damage.', [['power', 'scar', 99], ['power', 'edge', 3]],
  { cost: 0 }, { f: 'Eleven wounds at Slate Camp, and he complained of his feet.' });
c('blood', 'redledger', 'The Red Ledger', 'trick', 3, 0, 'Once in a fight. If you win this fight, heal all the Health your own cards have cost you in this fight.', [['power', 'ledger', 1]],
  ['Once in a fight. Begins every fight in your hand. If you win this fight, heal all the Health your own cards have cost you in this fight.', null],
  { best: true, f: 'The book is kept at Valosse. Three kings are in it.' });
// ---- expansion 1 (design/cards/expansion-1.md) ----
x('blood', 'tasteofiron', 'Taste of Iron', 'attack', 0, 1, 'Deal {a7}. If you have lost Health this round, deal {a12} instead.', [['if', { lostNow: 1 }, [['hit', 12]], [['hit', 7]]]], ['Deal {a7}. If you have lost Health this round, deal {a12} instead and gain {g4} Guard.', [['if', { lostNow: 1 }, [['hit', 12], ['guard', 4]], [['hit', 7]]]]], { cond: true, f: 'Your own, mostly.', meets: 'order of play', why: 'Raw looks at last round. This looks at this one: a Blood card played first, or the enemy’s Counter, switches it on.' });
x('blood', 'bareteeth', 'Bare Your Teeth', 'guard', 0, 1, 'Gain {g5} Guard, and [1] more for each 2 Health you are missing (up to [7] more).', [['guard', [5, 'missing', 0.5, 7]]], ['Gain {g6} Guard, and [1] more for each 2 Health you are missing (up to [9] more).', [['guard', [6, 'missing', 0.5, 9]]]], { cond: true, f: 'Nothing guards like a man with little left to guard.', meets: 'defence', why: 'Guard that grows as Health falls, for a school that spends Health.' });
x('blood', 'secondeffort', 'Second Effort', 'trick', 1, 0, 'Can only be played if you have played a Heavy card this round. Blood [2]. Gain [2] Effort.', [['pay', 2], ['effort', 2]], ['Can only be played if you have played a Heavy card this round. Blood [1]. Gain [2] Effort.', [['pay', 1], ['effort', 2]]], { needs: 'heavyPlayed', needsText: 'Play a Heavy card first.', cond: true, f: 'The first swing was strength. This one is spite.', meets: 'heavy', why: 'The second Heavy card of a round, bought with Health.' });
x('blood', 'writeinred', 'Write It in Red', 'curse', 1, 1, 'The enemy gains {h2} Hex, and [1] more for each 2 Health you have lost this round (up to [4] more).', [['hex', [2, 'lostNow', 0.5, 4]]], ['The enemy gains {h3} Hex, and [1] more for each 2 Health you have lost this round (up to [5] more).', [['hex', [3, 'lostNow', 0.5, 5]]]], { cond: true, f: 'The League keeps its books in ink. This one is older.', meets: 'curse', why: 'Hex for the Health your own cards have cost you this round. It is played last.' });
x('blood', 'runhot', 'Run Hot', 'trick', 2, 0, 'Lasting. At the start of each round, lose [2] Health and gain [1] Effort. Leaves play at the end of a round in which you played no attack card.', [], ['Lasting. Draw [1] card. At the start of each round, lose [2] Health and gain [1] Effort. Leaves play at the end of a round in which you played no attack card.', [['draw', 1]]], { lasts: { each: [['pay', 2], ['effort', 1]], until: '!attackCard' }, f: 'You can stop whenever you like. You only have to stop.', meets: 'Lasting', why: 'Four Effort every round and every round Raw, for 2 Health a round. It ends when you hold back for a round, and not before.' });
x('blood', 'lickwounds', 'Lick Your Wounds', 'trick', 2, 1, 'Once in a fight. Heal [1] Health for each 2 Health you are missing (up to [8]).', [['heal', [0, 'missing', 0.5, 8]]], { cost: 0 }, { cond: true, f: 'Not a cure. Only less of it on the outside.', meets: 'timing', why: 'Healing that is worth most late and low, where this school lives.' });
x('blood', 'bloodforblood', 'Blood for Blood', 'trick', 3, 1, 'Once in a fight. For the rest of the fight, each time one of your own cards costs you Health, the enemy loses as much Health.', [['power', 'bloodShare', 1]], { cost: 0 }, { stands: 'fight', best: true, f: 'Prior Thelan had thirty monks, and kept count on his own back.', meets: 'the school’s own rule', why: 'Every Blood cost becomes a loss the enemy’s Guard cannot stop, and counts towards a Spoil number.' });

// ---- FAITH ----------------------------------------------------------------------------------------------------------
school('faith', { name: 'The Penitent', attr: 'will', keyword: 'litany', first: 'faith',
  line: 'Litany cards get stronger with every Litany card you have already played in the fight.',
  plays: 'A Litany card shows a number after the word Litany. The first number on the card is that much higher for each Litany card you have already played in this fight. The count starts at 0 in every fight, so the school is weak in a short fight and strong in a long one. A card that is not a Litany card does not raise the count.',
  beats: 'Weak against: short fights and fights with a limit of rounds. Enemies that are strongest in the first 3 rounds. Guilt, a Burden that stops you playing Litany cards while it is in your hand.',
  with: [['counter', 'The Wall buys the long fight, and Psalm is already most of a wall.'], ['nerve', 'Both lean on Will. Compline says a verse by being left alone, which is what that school does all day.']],
  against: ['quick', 'Every Jab between two Psalms is a verse not said. Amen never lands, and the riders have nothing with hits to ride on.'],
  change: 'Kept, with the growth written as Litany N and held to 2 a card. Judgement has a ceiling. The Scourge stays with the gear it belongs to. It leans on Will through Nerve: Penance+ can be paid in it.' });
c('faith', 'psalm', 'Psalm', 'guard', 0, 1, 'Gain {g6} Guard. Litany [2].', [['guard', [6, 'litany', 2]]], ['Gain {g8} Guard. Litany [2].', [['guard', [8, 'litany', 2]]]], { f: 'The one for travellers. Saint Orran is said to have walked the land on it.' });
c('faith', 'miserere', 'Miserere', 'trick', 0, 1, 'Once in a fight. Heal [3] Health. Litany [1].', [['heal', [3, 'litany', 1]]], { cost: 0 }, { f: 'Hendreth has sung it for eight years to a bishop who is not listening.' });
c('faith', 'rebuke', 'Rebuke', 'attack', 0, 1, 'Deal {a6}. Litany [2].', [['hit', [6, 'litany', 2]]],
  ['Deal {a6}. Litany [2]. This attack deals double damage to the Dead and to Bodiless enemies.', [['hit', [6, 'litany', 2], { dead2: true }]]], { f: 'The Bishop gave one to a king, and Hendreth has had no priest since.' });
c('faith', 'holdlight', 'Hold Up the Light', 'trick', 0, 1, 'The enemy deals [5] less damage this round. Litany [3].', [['cut', [5, 'litany', 3]]],
  ['The enemy deals [7] less damage this round. Litany [3].', [['cut', [7, 'litany', 3]]]], { f: 'As Saint Hild did, going down after the buried shift.' });
c('faith', 'response', 'Response', 'trick', 0, 0, 'Gain {g2} Guard. Litany [1].', [['guard', [2, 'litany', 1]]], ['Gain {g2} Guard. Litany [1]. Draw [1] card.', [['guard', [2, 'litany', 1]], ['draw', 1]]],
  { note: 'A verse for nothing: its work is to raise the count.' });
c('faith', 'dirge', 'Dirge', 'curse', 0, 1, 'The enemy gains {h2} Hex. Litany [1].', [['hex', [2, 'litany', 1]]], ['The enemy gains {h3} Hex. Litany [1].', [['hex', [3, 'litany', 1]]]], { f: 'In Hendreth it is sung at night, by men no bishop ordained.' });
c('faith', 'lesson', 'Lesson', 'trick', 0, 1, 'Litany. Draw [2] cards.', [['draw', 2]], { cost: 0 }, { most: 2 });
c('faith', 'sermon', 'Sermon', 'attack', 0, 2, 'Deal {a12}. Litany [4].', [['hit', [12, 'litany', 4]]], ['Deal {a15}. Litany [4].', [['hit', [15, 'litany', 4]]]], { f: 'Short, by Thessane’s standards: it ends before anyone is burned.' });
// uncommon
c('faith', 'penance', 'Penance', 'trick', 1, 0, 'Litany. Lose [2] Health. This card counts as [3] Litany cards played.', [['pay', 2], ['litany', 2]],
  ['Litany. Lose [1] Health. This card counts as [3] Litany cards played.', [['pay', 1], ['litany', 2]]], { f: 'Three strokes, counted aloud. Prior Thelan no longer counts his.' });
c('faith', 'amen', 'Amen', 'trick', 1, 0, 'Can only be played if you have played at least [1] card this round and every card you played this round was a Litany card. Gain [1] Effort and draw [1] card.', [['effort', 1], ['draw', 1]],
  ['Can only be played if you have played at least [1] card this round and every card you played this round was a Litany card. Gain [1] Effort and draw [2] cards.', [['effort', 1], ['draw', 2]]],
  { f: 'So be it. The oldest word they know.', needs: ['onlyLitany', { played: 1 }], needsText: 'Only if every card you played this round was a Litany card.', cond: true, best: true });
c('faith', 'martyr', 'Martyr’s Share', 'guard', 1, 1, 'Gain {g7} Guard, and [3] more for each Wound in your deck (up to [12] more).', [['guard', [7, 'wounds', 3, 12]]],
  ['Gain {g7} Guard, and [4] more for each Wound in your deck (up to [16] more).', [['guard', [7, 'wounds', 4, 16]]]], { f: 'They charge a penny at Ostrel to see the tree Saint Edran was tied to.', cond: true });
c('faith', 'bell', 'Ring the Bell', 'trick', 1, 1, 'Once in a fight. The enemy loses all Guard and cannot heal this round. If the enemy is one of the Dead, the enemy loses [8] Health at the end of the round.',
  [['breakGuard'], ['turn', 'noHeal'], ['if', 'dead', [['doom', 0, 8]]]],
  ['Once in a fight. The enemy loses all Guard and cannot heal this round. If the enemy is one of the Dead, the enemy loses [14] Health at the end of the round.', [['breakGuard'], ['turn', 'noHeal'], ['if', 'dead', [['doom', 0, 14]]]]], { f: 'The dead know that sound. They were buried to it.' });
c('faith', 'blessblade', 'Bless the Blade', 'trick', 1, 1, 'Litany. Your attacks deal [3] more damage this round. This round, Bodiless enemies take full damage from your attacks.', [['edge', 3], ['turn', 'blessed']], { cost: 0 }, { f: 'Water, a word, and the edge means it.' });
c('faith', 'compline', 'Compline', 'guard', 1, 1, 'Gain {g5} Guard. Litany [2]. Unplayed: this card counts as [1] Litany card played.', [['guard', [5, 'litany', 2]]],
  ['Held. Gain {g5} Guard. Litany [2]. Unplayed: this card counts as [1] Litany card played.', null], { unplayed: [['litany', 1]], f: 'Said under the breath, it still counts.' });
// rare
c('faith', 'judgement', 'Judgement', 'attack', 2, 2, 'Once in a fight. Deal {a0}, and [5] more for each Litany card you have played in this fight (up to [50] more).', [['hit', [0, 'litany', 5, 50]]],
  ['Once in a fight. Deal {a0}, and [6] more for each Litany card you have played in this fight (up to [60] more).', [['hit', [0, 'litany', 6, 60]]]],
  { f: 'Everything said so far was the charge.', cond: true, best: true, note: 'The whole fight is the wind-up. Six Litany cards make it 30, ten make it 50, and it comes once.' });
c('faith', 'layhands', 'Lay On Hands', 'trick', 2, 1, 'Once in a fight. Heal [6] Health. A Wound in your hand is removed from your deck for the rest of the run.', [['heal', 6], ['mend', 'wound']],
  { cost: 0 }, { f: 'The Grey Sisters of Thessane do it daily and call it nursing.' });
c('faith', 'castout', 'Cast Out', 'curse', 2, 2, 'The enemy gains {h5} Hex, and [3] more for each Dread in your hand. Then [1] Dread in your hand is set aside until the fight ends.', [['hex', [5, 'dreadHand', 3]], ['toss', 'dread']], { cost: 1 },
  { f: 'Named, and told to go.', cond: true, note: 'Turns a Dread-giver’s whole plan into a curse on it. The first pass removed every Dread from every pile; the engine can toss one from the hand.' });
c('faith', 'sanctuary', 'Sanctuary', 'guard', 2, 2, 'Litany. Gain {g14} Guard. If you have played no attack this round, your Guard is not removed when the next round begins.', [['guard', 14], ['if', 'noAttack', [['keep']]]],
  ['Litany. Gain {g14} Guard. Your Guard is not removed when the next round begins.', [['guard', 14], ['keep']]], { f: 'Saint Wend’s law: no blood on this floor, whoever is following.' });
// legendary
c('faith', 'requiem', 'Requiem', 'attack', 3, 1, 'Litany. Deal {a0} and gain {g0} Guard, each [3] more for each Litany card you have played in this fight.', [['hit', [0, 'litany', 3]], ['guard', [0, 'litany', 3]]],
  { cost: 0 },
  { cond: true, f: 'Read each morning at Candle Abbey, for the dead of Sable Lea.' });
c('faith', 'wholeoffice', 'The Whole Office', 'trick', 3, 1, 'Once in a fight. For the rest of the fight, each Litany card you play counts as [2] Litany cards.', [['power', 'litany2', 1]], { cost: 0 },
  { f: 'Sung seven times a day under Cragseam, by a choir that has not come up.' });
// ---- expansion 1 (design/cards/expansion-1.md) ----
x('faith', 'mortify', 'Mortify', 'trick', 0, 0, 'Litany. Blood [1]. Draw [1] card.', [['pay', 1], ['draw', 1]], ['Litany. Blood [1]. Draw [2] cards.', [['pay', 1], ['draw', 2]]], { f: 'The Barefoot of Bittermill forgive one another with a rope’s end.', meets: 'blood', why: 'A free Litany card for 1 Health. It makes the next round Raw.' });
x('faith', 'invocation', 'Invocation', 'trick', 0, 0, 'Your next attack this round deals [3] more damage. Litany [1].', [['once', [3, 'litany', 1]]], ['Your next attack this round deals [3] more damage. Litany [1]. Draw [1] card.', [['once', [3, 'litany', 1]], ['draw', 1]]], { f: 'The saint’s name first. Then the arm.', meets: 'order of play', why: 'The school had no card that prepares another. This one is spent on the next attack, so it decides which attack that is.' });
x('faith', 'confession', 'Confess', 'trick', 1, 0, 'Every Burden in your hand is set aside until the fight ends. Draw [1] card for each. If you have no Burden in your hand, draw [1] card.', [['shed']], ['Held. Every Burden in your hand is set aside until the fight ends. Draw [1] card for each. If you have no Burden in your hand, draw [1] card.', null], { f: 'Said aloud, to anybody. It weighs the same but somewhere else.', meets: 'burdens', why: 'Not a Litany card, so Guilt does not stop it. It gives back the hand a Burden took and nothing more.' });
x('faith', 'plainsong', 'Plainsong', 'trick', 1, 1, 'Lasting. Litany. At the start of each round, this card counts as [1] Litany card played. Leaves play at the end of a round in which you played no Litany card.', [], { cost: 0 }, { lasts: { each: [['litany', 1]], until: 'noLitany' }, f: 'One note, held until the voice gives out. Then the next voice.', meets: 'Lasting', why: 'A chant that goes on counting while every round has a Litany card in it.' });
x('faith', 'offerup', 'Offer It Up', 'trick', 1, 0, 'Litany. Draw [1] card. If you have a Wound in your hand, it is set aside until the fight ends, this card counts as [2] Litany cards played, and you heal [2] Health.', [['if', 'woundHand', [['toss', 'wound'], ['litany', 1], ['heal', 2]]], ['draw', 1]], ['Litany. Draw [1] card. If you have a Wound in your hand, it is set aside until the fight ends, this card counts as [3] Litany cards played, and you heal [2] Health.', [['if', 'woundHand', [['toss', 'wound'], ['litany', 2], ['heal', 2]]], ['draw', 1]]], { lights: 'woundHand', cond: true, f: 'It hurt anyway. It may as well count.', meets: 'blood', why: 'A verse for nothing, and more than that with a Wound in the hand.' });
x('faith', 'antiphon', 'Antiphon', 'trick', 2, 0, 'Litany. Take a Litany card of your choice from your discard pile into your hand. It cannot be another Antiphon.', [['recall', 'litany']], ['Held. Litany. Take a Litany card of your choice from your discard pile into your hand. It cannot be another Antiphon.', null], { f: 'One side of the choir asks. The other has heard it before.', meets: 'the discard pile', why: 'The verse you need, said again in the same pass of the deck.' });
x('faith', 'holyday', 'Holy Day', 'trick', 2, 1, 'Litany. Once in a fight. Can only be played if you have not attacked this round. The enemy’s attacks deal no damage to you this round. You cannot play attack cards for the rest of this round.', [['truce']], ['Held. Litany. Once in a fight. Can only be played if you have not attacked this round. The enemy’s attacks deal no damage to you this round. You cannot play attack cards for the rest of this round.', null], { needs: 'noAttack', needsText: 'Only before you attack this round.', stands: 'round', f: 'No blood may be shed on Saint Orran’s day. Ask Hendreth.', meets: 'the terms of the round', why: 'A truce that binds you as well. A deck of Litany Guard and tricks loses nothing by it, and a deck of attacks loses the round.' });
x('faith', 'newwords', 'The New Words', 'trick', 3, 1, 'Once in a fight. For the rest of the fight, every card you play counts as a Litany card.', [['power', 'allLitany', 1]], { cost: 0 }, { stands: 'fight', f: 'The old hymns, with new words. The Deacon of Kiteminster sang them.', meets: 'every other school', why: 'The Litany stops caring what is said. It makes a deck of two schools one deck.' });

// ---- NERVE ----------------------------------------------------------------------------------------------------------
school('nerve', { name: 'Cold Nerve', attr: 'will', keyword: 'unplayed', also: ['held', 'thrown', 'steel'], first: 'nerve',
  line: 'Cards that do something when you keep them in your hand or discard them with Nerve.',
  plays: 'An Unplayed effect happens if the card is still in your hand when you end the round, and it costs no Effort. A Held card stays in your hand when the round ends, and you draw 1 card fewer next round. A Thrown effect happens when you spend Nerve to discard your hand, and a Steel effect lets you spend 1 Nerve to make the card stronger. Will gives you more Nerve.',
  beats: 'Weak against: enemies that make you discard cards or draw fewer cards. Burdens, which take up places in your hand. Anything else that costs Nerve, because Nerve does not come back during a fight.',
  with: [['heavy', 'One Heavy card a round leaves four cards in the hand, and this school pays for each of them.'], ['faith', 'Will feeds both, and a slow fight is many rounds of Unplayed effects.']],
  against: ['quick', 'Quick hands empties the hand to turn on Empty Hand. This school is paid for what stays in it. One deck cannot do both in a round.'],
  change: 'Widened. Cold nerve alone was half a school: the Nerve pool is 2 to 5. Held and Unplayed had no home of their own in the first pass, so they live here now, and Nerve is the sharp end of the same habit. Knucklebones joins from the Red Ledger; Unshaken goes to the common pool.' });
c('nerve', 'bidetime', 'Bide Your Time', 'trick', 0, 1, 'Draw [2] cards. Unplayed: next round, draw [1] more card.', [['draw', 2]],
  ['Draw [2] cards. Unplayed: next round, draw [2] more cards.', null, { unplayed: [['drawNext', 2]] }], { f: 'The King Under the Hill has never called a debt in early.', unplayed: [['drawNext', 1]] });
c('nerve', 'stillness', 'Stillness', 'guard', 0, 1, 'Gain {g8} Guard. Thrown: gain {g8} Guard.', [['guard', 8]], ['Gain {g8} Guard. Thrown: gain {g8} Guard and draw [1] card.', null, { thrown: [['guard', 8], ['draw', 1]] }], { thrown: [['guard', 8]] });
c('nerve', 'waitopening', 'Wait for the Opening', 'attack', 0, 1, 'Held. Deal {a8}, and [5] more if this card has been held for [1] round or more.', [['hit', [8, 'held', 5, 5]]],
  ['Held. Deal {a8}, and [5] more for each round this card has been held (up to [10] more).', [['hit', [8, 'held', 5, 10]]]], { f: 'The Free Company has waited three years at Ironwall for one.' });
c('nerve', 'steady', 'Steady', 'guard', 0, 0, 'Gain {g3} Guard. Unplayed: you begin next round with {g4} Guard and draw [1] more card.', [['guard', 3]],
  ['Gain {g5} Guard. Unplayed: you begin next round with {g6} Guard and draw [1] more card.', [['guard', 5]], { unplayed: [['guardNext', 6], ['drawNext', 1]] }], { f: 'What the sergeant says at Stoneward, where there is nothing else to give out.', unplayed: [['guardNext', 4], ['drawNext', 1]] });
c('nerve', 'coldeye', 'Cold Eye', 'trick', 0, 1, 'The enemy deals [8] less damage this round. Unplayed: the enemy deals [4] less damage this round.', [['cut', 8]],
  ['The enemy deals [10] less damage this round. Unplayed: the enemy deals [5] less damage this round.', [['cut', 10]], { unplayed: [['cut', 5]] }], { f: 'How an alderman of Valosse looks at a king, and then at his collateral.', unplayed: [['cut', 4]] });
c('nerve', 'coiled', 'Coiled', 'attack', 0, 1, 'Deal {a7}. Unplayed: your first attack next round deals [5] more damage.', [['hit', 7]],
  ['Deal {a9}. Unplayed: your first attack next round deals [7] more damage.', [['hit', 9]], { unplayed: [['onceNext', 7]] }], { unplayed: [['onceNext', 5]] });
c('nerve', 'throwitin', 'Throw It In', 'trick', 0, 0, 'Draw [1] card. Thrown: gain [1] Effort.', [['draw', 1]],
  ['Draw [1] card. Thrown: gain [1] Effort and {g4} Guard.', null, { thrown: [['effort', 1], ['guard', 4]] }], { thrown: [['effort', 1]] });
c('nerve', 'coldblood', 'Cold Blood', 'attack', 0, 1, 'Deal {a8}. If you have spent Nerve this round, deal {a16} instead.', [['if', 'nerveSpent', [['hit', 16]], [['hit', 8]]]],
  ['Deal {a10}. If you have spent Nerve this round, deal {a19} instead.', [['if', 'nerveSpent', [['hit', 19]], [['hit', 10]]]]], { cond: true });
// uncommon
c('nerve', 'steeled', 'Steeled Blow', 'attack', 1, 1, 'Deal {a8}. Steel: deal {a20} instead.', [['steel', 1, [['hit', 20]], [['hit', 8]]]], ['Deal {a10}. Steel: deal {a24} instead.', [['steel', 1, [['hit', 24]], [['hit', 10]]]]],
  { f: 'Decide first. Then swing.', best: true,
    note: 'Twelve more for a Nerve. The Nerve was also your second look at a bad hand and your way past a hazard, so the price is different every time.' });
c('nerve', 'secondlook', 'Second Look', 'trick', 1, 0, 'Draw [3] cards. Then discard [2] cards.', [['draw', 3], ['discard', 2]], ['Draw [4] cards. Then discard [2] cards.', [['draw', 4], ['discard', 2]]], { f: 'The first look is what he wants you to see.', most: 2 });
c('nerve', 'fold', 'Know When to Fold', 'guard', 1, 0, 'Gain {g4} Guard. Thrown: the enemy deals [6] less damage this round.', [['guard', 4]],
  ['Gain {g5} Guard. Thrown: the enemy deals [8] less damage this round.', [['guard', 5]], { thrown: [['cut', 8]] }], { f: 'Wynflaed gave up Cragpale without a fight, and still has an army.', thrown: [['cut', 6]] });
c('nerve', 'bones', 'Knucklebones', 'trick', 1, 0, 'An even chance: gain [2] Effort. If not, lose [2] Health.', [['chance', 0.5, [['effort', 2]], [['pay', 2]]]],
  ['An even chance: gain [2] Effort. If not, lose [1] Health.', [['chance', 0.5, [['effort', 2]], [['pay', 1]]]]], { f: 'Leofwine lost a warhorse on these at Ashstow, and still says they were honest.' });
c('nerve', 'keepcounsel', 'Keep Your Counsel', 'guard', 1, 1, 'Gain {g8} Guard. Unplayed: gain {g5} Guard.', [['guard', 8]],
  ['Held. Gain {g8} Guard. Unplayed: gain {g5} Guard.', null], { f: 'King Carveth has said nothing for eight years, and nobody has caught him out.', unplayed: [['guard', 5]], note: 'Guard for nothing, for leaving it alone. The plainest reason to hold a card back.' });
c('nerve', 'readypoint', 'Ready Point', 'attack', 1, 1, 'Deal {a8}. Unplayed: if the enemy attacks this round, deal {a4}.', [['hit', 8]],
  ['Deal {a8}. Unplayed: deal {a4}.', null, { unplayed: [['hit', 4]] }], { f: 'It does nothing. It is only there, pointing.', unplayed: [['if', 'foeAttacks', [['hit', 4]]]], cond: true });
// rare
c('nerve', 'ironwill', 'Iron Will', 'guard', 2, 1, 'Gain {g5} Guard, and [4] more for each Nerve you have (up to [16] more).', [['guard', [5, 'nerve', 4, 16]]], ['Gain {g6} Guard, and [5] more for each Nerve you have (up to [20] more).', [['guard', [6, 'nerve', 5, 20]]]],
  { f: 'Fear is a thing you may have later.', cond: true, best: true, note: 'Pays for Nerve kept, where Cold Blood pays for Nerve spent. It sets the school against itself, which is where the decisions are.' });
c('nerve', 'resolve', 'Resolve', 'trick', 2, 1, 'Once in a fight. Gain [1] Nerve. Draw [1] card.', [['nerve', 1], ['draw', 1]], { cost: 0 }, { f: 'You find there is a little more. There always is.', note: 'Nerve made in a fight is Nerve for the next barrow.' });
c('nerve', 'lookdeath', 'Look It in the Eye', 'trick', 2, 0, 'Once in a fight. Needs [1] Nerve. This round, if you would die, you stay at [1] Health instead. Lose all your Nerve.', [['turn', 'spared'], ['nerve', -9]],
  ['Once in a fight. Needs [1] Nerve. This round, if you would die, you stay at [1] Health instead. Lose [1] Nerve.', [['turn', 'spared'], ['nerve', -1]]], { f: 'Those at Arnbridge who gave him directions say he was civil about it.', needs: { nerve: 1 }, needsText: 'Needs 1 Nerve.', cond: true });
c('nerve', 'deadcalm', 'Dead Calm', 'trick', 2, 1, 'Once in a fight. For the rest of the fight, each Nerve you spend also gives you [1] Effort.', [['power', 'calm', 1]], { cost: 0 }, { f: 'The heart slows. The hands get on with it.' });
// legendary
c('nerve', 'stillhand', 'The Still Hand', 'trick', 3, null, 'Held. Cannot be played. Unplayed: gain {g4} Guard, and next round you have [1] more Effort.', [],
  ['Held. Cannot be played. Unplayed: gain {g4} Guard, and next round you have [1] more Effort and draw [1] more card.', null, { unplayed: [['guard', 4], ['effortNext', 1], ['drawNext', 1]] }],
  { unplayed: [['guard', 4], ['effortNext', 1]], best: true, f: 'The barber at Slate Camp cut for nine days after Cross Mead and never shook.' });
c('nerve', 'stillwater', 'Still Water', 'trick', 3, 1, 'Once in a fight. For the rest of the fight, your Unplayed effects happen [2] times.', [['power', 'still', 1]], { cost: 0 },
  { f: 'Widow Mere has shown no ripple in three years, whatever the wind does.' });
// ---- expansion 1 (design/cards/expansion-1.md) ----
x('nerve', 'deadweight', 'Dead Weight', 'guard', 0, 1, 'Gain {g5} Guard, and [2] more for each other card in your hand (up to [8] more).', [['guard', [5, 'hand', 2, 8]]], ['Gain {g7} Guard, and [2] more for each other card in your hand (up to [8] more).', [['guard', [7, 'hand', 2, 8]]]], { cond: true, f: 'Everything you are not doing, held in front of you.', meets: 'heavy', why: 'Guard for a full hand: played first, and best in a deck that plays one card a round.' });
x('nerve', 'keepback', 'Keep It Back', 'trick', 0, 0, 'Draw [1] card. Then choose a card in your hand. This round, that card counts as Held.', [['draw', 1], ['holdOne']], ['Draw [1] card and gain {g3} Guard. Then choose a card in your hand. This round, that card counts as Held.', [['draw', 1], ['guard', 3], ['holdOne']]], { f: 'Not this round. He will keep.', meets: 'heavy', why: 'Any card kept for the round that can pay for it.' });
x('nerve', 'setjaw', 'Set Your Jaw', 'guard', 1, 1, 'Gain {g8} Guard. Steel: this round you also cannot lose more than [5] Health.', [['guard', 8], ['steel', 1, [['turn', 'cap', 5]], []]], ['Gain {g8} Guard. Steel: this round you also cannot lose more than [3] Health.', [['guard', 8], ['steel', 1, [['turn', 'cap', 3]], []]]], { f: 'Teeth together. It keeps them in.', meets: 'Nerve', why: 'The second card in the game with Steel: Nerve spent to live through one round.' });
x('nerve', 'coldfury', 'Cold Fury', 'attack', 1, 1, 'Deal {a8}, and [3] more for each Nerve you have spent in this fight (up to [9] more).', [['hit', [8, 'nerveUsed', 3, 9]]], ['Deal {a10}, and [3] more for each Nerve you have spent in this fight (up to [12] more).', [['hit', [10, 'nerveUsed', 3, 12]]]], { cond: true, f: 'The shaking stopped a while ago. That is the worrying part.', meets: 'Nerve', why: 'Nerve that is gone is not wasted: every point spent in the fight stays in this card.' });
x('nerve', 'unblinking', 'Unblinking', 'trick', 2, 1, 'Lasting. At the start of each round, gain {g2} Guard, and [2] more for each card that was in your hand when the last round ended (up to [6] more).', [], { cost: 0 }, { lasts: { each: [['guard', [2, 'left', 2, 6]]] }, f: 'Talek says what the king means. The king watches him say it.', meets: 'Lasting', why: 'Pays every round for what you left unplayed the round before.' });
x('nerve', 'nottoday', 'Not Today', 'trick', 2, 0, 'Can only be played if you have Nerve. Spend [1] Nerve. The enemy’s attack with the highest damage is not played this round.', [['spendNerve', 1], ['delay', true]], ['Held. Can only be played if you have Nerve. Spend [1] Nerve. The enemy’s attack with the highest damage is not played this round.', null], { needs: { nerve: 1 }, needsText: 'Needs 1 Nerve.', cond: true, f: 'You look at it until it thinks better.', meets: 'Nerve', why: 'Nerve as a price on a card. It counts as Nerve spent, for Cold Blood, Dead Calm and Cold Fury.' });
x('nerve', 'saynothing', 'Say Nothing', 'trick', 3, 1, 'Once in a fight. For the rest of the fight, cards left in your hand are not discarded when a round ends. You hold [8] cards at most.', [['keepAll', 8]], { cost: 0 }, { stands: 'fight', best: true, f: 'King Carveth has not spoken for eight years. Orrangate listens.', meets: 'the terms of the fight', why: 'Every card is Held. The law of the ice road, brought to any fight.' });

// ---- COUNTER --------------------------------------------------------------------------------------------------------
school('counter', { name: 'The Wall', attr: 'finesse', keyword: 'unmarked', first: 'counter',
  line: 'Guard cards, and cards that are stronger after a round in which you lost no Health.',
  plays: 'An Unmarked effect happens only if the enemy attacked you last round and you lost no Health in that round. So you gain enough Guard to block the whole attack, and next round your Unmarked cards are stronger. Other cards of this school count the Guard you have. Finesse raises the Guard each of your cards gives.',
  beats: 'Weak against: Hex and Bleed, which Guard does not block. Enemies that remove your Guard or ignore it. Enemies that do not attack, and Ranged attacks, because then nothing is Unmarked. Fights with a limit of rounds.',
  with: [['oath', 'Vow of the Shield and Here I Stand are the best Guard for the price, and an Oath deck is in no hurry.'], ['nerve', 'A hand of Guard cards is never all played. Held and Unplayed pay for the ones left over.']],
  against: ['blood', 'A Blood card costs Health, and Health lost to your own cards marks you as surely as his do. Unmarked and Raw are never true in the same round.'],
  change: 'Kept, and given a word. The first pass asked “did the enemy attack” on every card; Unmarked asks whether the wall held, which is the thing the school is about. Bide goes to the Headsman, Bind and Slip to the common pool.' });
c('counter', 'deflect', 'Deflect', 'guard', 0, 1, 'Gain {g7} Guard. If the enemy attacks this round, gain {g11} instead.', [['if', 'foeAttacks', [['guard', 11]], [['guard', 7]]]],
  ['Gain {g9} Guard. If the enemy attacks this round, gain {g14} instead.', [['if', 'foeAttacks', [['guard', 14]], [['guard', 9]]]]], { cond: true });
c('counter', 'countercut', 'Counter-Cut', 'attack', 0, 1, 'Deal {a7}. Unmarked: deal {a13} instead.', [['if', 'tookNoneLast', [['hit', 13]], [['hit', 7]]]],
  ['Deal {a9}. Unmarked: deal {a16} instead.', [['if', 'tookNoneLast', [['hit', 16]], [['hit', 9]]]]], { cond: true });
c('counter', 'riposte', 'Riposte', 'attack', 0, 1, 'Gain {g6} Guard. If the enemy attacks this round, deal {a7}.', [['guard', 6], ['if', 'foeAttacks', [['hit', 7]]]],
  ['Held. Gain {g6} Guard. If the enemy attacks this round, deal {a7}.', null], { f: 'Tesra’s pupils learn the answer before the question.', cond: true });
c('counter', 'standsquare', 'Stand Square', 'guard', 0, 2, 'Gain {g17} Guard. If you then have [20] Guard or more, draw [1] card.', [['guard', 17], ['if', { guard: 20 }, [['draw', 1]]]],
  ['Gain {g19} Guard. Draw [1] card.', [['guard', 19], ['draw', 1]]], { f: 'Cragmarch teaches this first, and for some of them it is the whole course.' });
c('counter', 'shieldrim', 'Shield Rim', 'attack', 0, 0, 'Deal {a3}. If you have [8] Guard or more, deal {a7} instead.', [['if', { guard: 8 }, [['hit', 7]], [['hit', 3]]]],
  ['Deal {a3}. If you have [5] Guard or more, deal {a7} instead.', [['if', { guard: 5 }, [['hit', 7]], [['hit', 3]]]]], { cond: true });
c('counter', 'matchhim', 'Match Him', 'guard', 0, 1, 'Gain {g6} Guard. If the enemy shows an attack that deals [12] or more, gain {g14} instead.', [['if', { shows: 12 }, [['guard', 14]], [['guard', 6]]]],
  ['Gain {g6} Guard. If the enemy shows an attack that deals [9] or more, gain {g14} instead.', [['if', { shows: 9 }, [['guard', 14]], [['guard', 6]]]]], { cond: true });
c('counter', 'givenothing', 'Give Nothing', 'trick', 0, 0, 'Can only be played when Unmarked. Draw [2] cards and gain {g3} Guard.', [['draw', 2], ['guard', 3]],
  ['Can only be played when Unmarked. Draw [2] cards and gain {g6} Guard.', [['draw', 2], ['guard', 6]]], { f: 'The Council’s answer to three kings, since the autumn the war stopped.', needs: 'tookNoneLast', needsText: 'Only if the enemy attacked last round and you lost no Health.', cond: true });
c('counter', 'staybehind', 'Stay Behind It', 'guard', 0, 1, 'Gain {g7} Guard. You begin next round with {g4} Guard.', [['guard', 7], ['guardNext', 4]],
  ['Gain {g8} Guard. You begin next round with {g6} Guard.', [['guard', 8], ['guardNext', 6]]]);
// uncommon
c('counter', 'catch', 'Catch', 'guard', 1, 1, 'Gain {g8} Guard. If the enemy attacks this round, your first attack next round deals [8] more damage.', [['guard', 8], ['if', 'foeAttacks', [['onceNext', 8]]]],
  ['Gain {g8} Guard. Your first attack next round deals [8] more damage.', [['guard', 8], ['onceNext', 8]]], { f: 'Stop it cold, and remember where he left himself.', cond: true });
c('counter', 'wearhim', 'Wear Him Down', 'guard', 1, 1, 'Gain {g8} Guard. For the rest of the fight, each of the enemy’s attacks deals [1] less damage.', [['guard', 8], ['cutFight', 1]],
  ['Gain {g11} Guard. For the rest of the fight, each of the enemy’s attacks deals [1] less damage.', [['guard', 11], ['cutFight', 1]]], { f: 'How the League fought the Bishop: it let him pay his army a second summer.' });
c('counter', 'stopthrust', 'Stop-Thrust', 'attack', 1, 1, 'Deal {a8}. If the enemy shows an attack that deals [15] or more, deal {a16} instead, and the enemy deals [6] less damage this round.', [['if', { shows: 15 }, [['hit', 16], ['cut', 6]], [['hit', 8]]]],
  ['Deal {a8}. If the enemy shows an attack that deals [12] or more, deal {a16} instead, and the enemy deals [6] less damage this round.', [['if', { shows: 12 }, [['hit', 16], ['cut', 6]], [['hit', 8]]]]], { f: 'The bigger the swing, the longer the door stands open.', cond: true });
c('counter', 'rollwith', 'Roll With It', 'guard', 1, 1, 'This round you cannot lose more than [6] Health.', [['turn', 'cap', 6]], ['Held. This round you cannot lose more than [6] Health.', null],
  { f: 'Go where it sends you. Arrive in one piece.', note: 'The cheap answer to a wind-up, and no use against three small cuts. It marks you all the same.' });
c('counter', 'dropshield', 'Lead With the Shield', 'attack', 1, 1, 'Deal {a4}, and [1] more for each 2 Guard you have (up to [14] more).', [['hit', [4, 'guard', 0.5, 14]]],
  ['Deal {a6}, and [1] more for each 2 Guard you have (up to [18] more).', [['hit', [6, 'guard', 0.5, 18]]]], { f: 'A shield weighs twelve pounds. So does a hammer.', cond: true });
c('counter', 'answer', 'Answer', 'attack', 1, 0, 'Can only be played when Unmarked. Deal {a12}.', [['hit', 12]], ['Can only be played when Unmarked. Deal {a12}. Draw [1] card.', [['hit', 12], ['draw', 1]]],
  { f: 'He asked. This is what comes back.', needs: 'tookNoneLast', needsText: 'Only if the enemy attacked last round and you lost no Health.', cond: true });
// rare
c('counter', 'digin', 'Dig In', 'guard', 2, 2, 'Once in a fight. Gain {g12} Guard. For the rest of the fight you begin every round with [4] Guard.', [['guard', 12], ['power', 'guard', 4]], { cost: 1 }, { f: 'Slate Camp was dug in a night before Cross Mead, and is a village now.' });
c('counter', 'giveback', 'Give It Back', 'attack', 2, 2, 'Deal {a8}, and [1] more for each Guard you have (up to [22] more).', [['hit', [8, 'guard', 1, 22]]],
  ['Deal {a8}, and [1] more for each Guard you have (up to [30] more).', [['hit', [8, 'guard', 1, 30]]]], { cond: true, best: true, f: 'The shield is also a weapon. Ask anyone it has landed on.' });
c('counter', 'exactlyenough', 'Exactly Enough', 'guard', 2, 1, 'Gain {g10} Guard. Unmarked: gain [1] Effort.', [['guard', 10], ['if', 'tookNoneLast', [['effort', 1]]]],
  ['Gain {g10} Guard. Unmarked: gain [1] Effort and draw [1] card.', [['guard', 10], ['if', 'tookNoneLast', [['effort', 1], ['draw', 1]]]]], { f: 'Not a finger more than the blow needs.', cond: true });
c('counter', 'lowernothing', 'Lower Nothing', 'trick', 2, 1, 'Held. Your Guard is not removed when the next round begins.', [['keep']], { cost: 0 }, { f: 'The arm burns. The shield stays where it is.' });
// legendary
c('counter', 'wallremembers', 'The Wall Remembers', 'guard', 3, 2, 'Once in a fight. Gain {g16} Guard. For the rest of the fight, your Guard is not removed when a new round begins.', [['guard', 16], ['power', 'keep', 1]], { cost: 1 },
  { f: 'Marrowall sets a new stone for every man it loses.', note: 'Kept Guard was the first pass’s worry. It is a legendary here, one copy, and the ninth round still comes.' });
c('counter', 'breakonit', 'Let Him Break on It', 'trick', 3, 1, 'Once in a fight. For the rest of the fight, at the end of each round in which the enemy attacked and you lost no Health, the enemy loses [6] Health.', [['power', 'punish', 6]],
  ['Once in a fight. For the rest of the fight, at the end of each round in which the enemy attacked and you lost no Health, the enemy loses [6] Health and is Weakened next round.', [['power', 'punish', 6], ['power', 'punishWeak', 1]]],
  { best: true, f: 'How the Free Company holds Ironwall: the others do the running.' });
// ---- expansion 1 (design/cards/expansion-1.md) ----
x('counter', 'coverup', 'Cover Up', 'guard', 0, 1, 'Gain {g3} Guard, and [4] more for each card the enemy shows (up to [12] more).', [['guard', [3, 'theirCards', 4, 12]]], ['Held. Gain {g3} Guard, and [4] more for each card the enemy shows (up to [12] more).', null], { cond: true, f: 'Count what is coming. Then be smaller than that.', meets: 'what the enemy shows', why: 'Poor against one card and good against three.' });
x('counter', 'holdthemoff', 'Hold Them Off', 'guard', 0, 1, 'Gain {g8} Guard. Order: the enemy also deals [4] less damage this round.', [['guard', 8], ['if', 'companionPlayed', [['cut', 4]]]], ['Gain {g8} Guard. Order: the enemy also deals [4] less damage this round, and you draw [1] card.', [['guard', 8], ['if', 'companionPlayed', [['cut', 4], ['draw', 1]]]]], { cond: true, f: 'Somebody else’s spear makes a fine fence.', meets: 'company', why: 'A wall with a second man in it. Any follower switches it on.' });
x('counter', 'shieldwall', 'Shield Wall', 'guard', 1, 1, 'Lasting. Gain {g3} Guard. At the start of each round, gain {g3} Guard. Leaves play at the end of a round in which you lost Health.', [['guard', 3]], ['Lasting. Gain {g4} Guard. At the start of each round, gain {g4} Guard. Leaves play at the end of a round in which you lost Health.', [['guard', 4]], { lasts: { each: [['guard', 4]], until: 'lostLast' } }], { lasts: { each: [['guard', 3]], until: 'lostLast' }, f: 'Brannok’s men at Stoneward hold it like a door.', meets: 'Lasting', why: 'Guard every round for as long as nothing gets through. The first Health lost takes it down.' });
x('counter', 'shieldstogether', 'Shields Together', 'guard', 1, 1, 'Gain {g8} Guard, and [3] more for each Companion card you have played this round (up to [6] more).', [['guard', [8, 'companions', 3, 6]]], ['Gain {g9} Guard, and [3] more for each Companion card you have played this round (up to [9] more).', [['guard', [9, 'companions', 3, 9]]]], { cond: true, f: 'Rim over rim. Nobody has to like his neighbour.', meets: 'company', why: 'Counts the Companion cards of the round, so it is played after them.' });
x('counter', 'standsworn', 'Stand as Sworn', 'guard', 1, 1, 'Oath. Gain {g9} Guard. Unmarked: gain {g14} instead.', [['if', 'tookNoneLast', [['guard', 14]], [['guard', 9]]]], ['Oath. Gain {g11} Guard. Unmarked: gain {g17} instead.', [['if', 'tookNoneLast', [['guard', 17]], [['guard', 11]]]]], { cond: true, f: 'The post is the oath. Leaving it is the other thing.', meets: 'oath', why: 'An Oath in this school: it counts for every card that counts Oaths, and a Foul card breaks it.' });
x('counter', 'turnedge', 'Turn the Edge', 'guard', 2, 1, 'Gain {g6} Guard. This round, each attack of the enemy that your Guard blocks completely makes the enemy lose [4] Health.', [['guard', 6], ['turn', 'thorns', 4]], ['Gain {g8} Guard. This round, each attack of the enemy that your Guard blocks completely makes the enemy lose [5] Health.', [['guard', 8], ['turn', 'thorns', 5]]], { stands: 'round', f: 'He hits the boss of the shield. His wrist learns something.', meets: 'what the enemy shows', why: 'Worth nothing against one great blow you cannot stop and a great deal against three small ones you can.' });
x('counter', 'shieldfirst', 'Shield First', 'trick', 2, 1, 'Once in a fight. For the rest of the fight, you begin every round with [6] Guard, and your attacks deal [1] less damage.', [['power', 'guard', 6], ['power', 'edge', -1]], { cost: 0 }, { f: 'Dig first. Decide what you are defending afterwards.', meets: 'the terms of the fight', why: 'Trades your attacks for a standing wall. Give It Back and Lead With the Shield make the trade a good one.' });
x('counter', 'neverfirst', 'Never Struck First', 'trick', 3, 1, 'Lasting. At the start of each round, if you are Unmarked, gain [1] Effort.', [], { cost: 0 }, { lasts: { each: [['if', 'tookNoneLast', [['effort', 1]]]] }, best: true, f: 'Swithun the justiciar never did. He was very rarely second.', meets: 'Lasting', why: 'Every round the wall holds against an attack pays an Effort the round after.' });

// ---- BLEED ----------------------------------------------------------------------------------------------------------
school('bleed', { name: 'The Bleeder', attr: 'might', keyword: 'bleed', first: 'bleed',
  line: 'Cards that put Bleed on the enemy. Bleed takes Health from the enemy each time the enemy attacks.',
  plays: 'When the enemy attacks, the enemy first loses Health equal to the Bleed on the enemy, and the Bleed is then halved. Guard does not block this. Add Bleed just before the enemy attacks, when the number is highest. In a round in which the enemy does not attack, Bleed takes no Health and is not halved.',
  beats: 'Weak against: the Dead, who cannot Bleed. Enemies that spend rounds without attacking. Fights that must end in the first 3 rounds.',
  with: [['quick', 'Butcher’s Eye gives Bleed for every hit that reaches the Health; Needlework is four hits.'], ['tempo', 'The Reader knows which round the attack comes, which is the round the Bleed should be highest.']],
  against: ['curse', 'Hex and Bleed are two slow clocks paid for from the same three Effort. Half a Hex and half a Bleed kill later than either whole.'],
  change: 'Kept. Twist the Blade no longer doubles without limit, and Salt in the Cut is no longer Foul: the school should not break Oaths by accident.' });
c('bleed', 'gash', 'Gash', 'attack', 0, 1, 'Deal {a5}. The enemy gains [3] Bleed.', [['hit', 5], ['bleed', 3]], ['Deal {a6}. The enemy gains [4] Bleed.', [['hit', 6], ['bleed', 4]]], { foeText: 'Deals {a5}. You gain [3] Bleed.' });
c('bleed', 'oldwounds', 'Old Wounds', 'attack', 0, 1, 'Deal {a7}. If the enemy has Bleed, deal {a12} instead.', [['if', 'foeBleeding', [['hit', 12]], [['hit', 7]]]],
  ['Deal {a9}. If the enemy has Bleed, deal {a15} instead.', [['if', 'foeBleeding', [['hit', 15]], [['hit', 9]]]]], { f: 'Everybody over twenty has one from the war, and it still tells the weather.', cond: true });
c('bleed', 'nick', 'Nick', 'attack', 0, 0, 'Deal {a2}. The enemy gains [2] Bleed.', [['hit', 2], ['bleed', 2]], ['Deal {a2}. The enemy gains [2] Bleed. Draw [1] card.', [['hit', 2], ['bleed', 2], ['draw', 1]]]);
c('bleed', 'hamstring', 'Hamstring', 'attack', 0, 1, 'Deal {a4}. The enemy gains [2] Bleed and deals [4] less damage this round.', [['hit', 4], ['bleed', 2], ['cut', 4]],
  ['Deal {a5}. The enemy gains [3] Bleed and deals [5] less damage this round.', [['hit', 5], ['bleed', 3], ['cut', 5]]], { f: 'The reavers do it to the plough oxen first, so that nobody follows.' });
c('bleed', 'keepdistance', 'Keep Your Distance', 'guard', 0, 1, 'Gain {g7} Guard. If the enemy has Bleed, gain {g11} instead.', [['if', 'foeBleeding', [['guard', 11]], [['guard', 7]]]],
  ['Gain {g9} Guard. If the enemy has Bleed, gain {g14} instead.', [['if', 'foeBleeding', [['guard', 14]], [['guard', 9]]]]], { f: 'The guard at Marvane is paid to do this to everyone who comes by land.', cond: true });
c('bleed', 'openhim', 'Open Him Up', 'trick', 0, 1, 'The enemy gains [6] Bleed.', [['bleed', 6]], ['Held. The enemy gains [6] Bleed.', null]);
c('bleed', 'lethimcome', 'Let Him Come', 'guard', 0, 1, 'Gain {g6} Guard. If the enemy attacks this round, the enemy gains [3] Bleed.', [['guard', 6], ['if', 'foeAttacks', [['bleed', 3]]]],
  ['Gain {g6} Guard. The enemy gains [3] Bleed.', [['guard', 6], ['bleed', 3]]], { cond: true });
c('bleed', 'deepcut', 'Deep Cut', 'attack', 0, 2, 'Deal {a12}. The enemy gains [6] Bleed.', [['hit', 12], ['bleed', 6]], ['Deal {a14}. The enemy gains [8] Bleed.', [['hit', 14], ['bleed', 8]]]);
// uncommon
c('bleed', 'twist', 'Twist the Blade', 'attack', 1, 1, 'Deal {a5}. The enemy gains [2] Bleed, and [1] more for each Bleed already on the enemy (up to [8] more).', [['hit', 5], ['bleed', [2, 'theirBleed', 1, 8]]],
  ['Deal {a5}. The enemy gains [2] Bleed, and [1] more for each Bleed already on the enemy (up to [12] more).', [['hit', 5], ['bleed', [2, 'theirBleed', 1, 12]]]], { f: 'In is the easy part.', cond: true });
c('bleed', 'waitforit', 'Wait for It', 'trick', 1, 0, 'The enemy gains [3] Bleed. If the enemy shows no attack this round, the enemy gains [8] Bleed instead.', [['if', 'foeIdle', [['bleed', 8]], [['bleed', 3]]]],
  ['The enemy gains [3] Bleed. If the enemy shows no attack this round, the enemy gains [8] Bleed instead. Draw [1] card.', [['if', 'foeIdle', [['bleed', 8]], [['bleed', 3]]], ['draw', 1]]],
  { f: 'He rests. The wound does not.', cond: true, note: 'The school’s dead round, given a use.' });
c('bleed', 'salt', 'Salt in the Cut', 'trick', 1, 1, 'The enemy gains [3] Bleed. This round, the enemy’s Bleed is not halved when the enemy attacks. Draw [1] card.', [['bleed', 3], ['turn', 'salt'], ['draw', 1]], { cost: 0 },
  { f: 'It keeps meat. It does other things to the living.', cond: true, best: true, note: 'Against an enemy that plays two attack cards a round, the Bleed is paid twice in full.' });
c('bleed', 'bloodfloor', 'Blood on the Floor', 'guard', 1, 1, 'Gain {g5} Guard, and [1] more for each Bleed on the enemy (up to [10] more).', [['guard', [5, 'theirBleed', 1, 10]]],
  ['Gain {g7} Guard, and [1] more for each Bleed on the enemy (up to [12] more).', [['guard', [7, 'theirBleed', 1, 12]]]], { cond: true, f: 'He slips in it before you do.' });
c('bleed', 'followblood', 'Follow the Blood', 'attack', 1, 1, 'Deal {a6}, and [1] more for each Bleed on the enemy (up to [10] more).', [['hit', [6, 'theirBleed', 1, 10]]],
  ['Deal {a6}, and [1] more for each Bleed on the enemy (up to [10] more). This attack ignores Guard.', [['hit', [6, 'theirBleed', 1, 10], { through: true }]]], { f: 'Mardrek has followed worse trails than this across three realms, for less.', cond: true });
c('bleed', 'slowhim', 'He Is Slowing', 'trick', 1, 0, 'The enemy deals [3] less damage this round. For each 2 Bleed on the enemy, the enemy deals [1] less (up to [6]).', [['cut', [3, 'theirBleed', 0.5, 6]]],
  ['The enemy deals [3] less damage this round. For each 2 Bleed on the enemy, the enemy deals [1] less (up to [6]). Draw [1] card.', [['cut', [3, 'theirBleed', 0.5, 6]], ['draw', 1]]], { f: 'Count his breaths. There are fewer each time.', cond: true });
// rare
c('bleed', 'letitrun', 'Let It Run', 'attack', 2, 2, 'Deal {a14}. The enemy gains [1] Bleed for each 2 Health the enemy has lost to your attacks this round.', [['hit', 14], ['bleed', [0, 'reached', 0.5]]],
  ['Deal {a18}. The enemy gains [1] Bleed for each 2 Health the enemy has lost to your attacks this round.', [['hit', 18], ['bleed', [0, 'reached', 0.5]]]], { f: 'Open it wide and step back.', note: 'Play it last. Guard and Armour take from the blow and so from the Bleed.' });
c('bleed', 'butcher', 'Butcher’s Eye', 'trick', 2, 1, 'Once in a fight. For the rest of the fight, each of your attacks that makes the enemy lose Health gives the enemy [2] Bleed.', [['power', 'bleedOnHit', 2]], { cost: 0 }, { f: 'A carcass has seams. So does a man.' });
c('bleed', 'white', 'White as Tallow', 'trick', 2, 1, 'The enemy loses [6] Health, and [1] more for each Bleed on the enemy (up to [20] more). The Bleed stays.', [['lose', [6, 'theirBleed', 1, 20]]], { cost: 0 }, { cond: true, f: 'The colour goes first. Then the opinions.' });
c('bleed', 'meetcharge', 'Meet the Charge', 'guard', 2, 2, 'Gain {g16} Guard. If the enemy attacks this round, the enemy gains [8] Bleed.', [['guard', 16], ['if', 'foeAttacks', [['bleed', 8]]]],
  ['Gain {g16} Guard. The enemy gains [8] Bleed.', [['guard', 16], ['bleed', 8]]], { f: 'Done properly once, at Sable Lea, against the king’s horse.', cond: true });
// legendary
c('bleed', 'deadonfeet', 'Dead on His Feet', 'attack', 3, 2, 'Deal {a16}. Then the enemy loses [2] Health for each Bleed on the enemy (up to [40]). The Bleed stays.', [['hit', 16], ['lose', [0, 'theirBleed', 2, 40]]],
  ['Deal {a16}. Then the enemy loses [3] Health for each Bleed on the enemy (up to [60]). The Bleed stays.', [['hit', 16], ['lose', [0, 'theirBleed', 3, 60]]]], { cond: true, best: true, f: 'Nobody told the dead at Hoar Field either.' });
c('bleed', 'butchersbill', 'The Butcher’s Bill', 'trick', 3, 1, 'Once in a fight. The enemy gains [5] Bleed. For the rest of the fight, when the enemy attacks, the enemy’s Bleed goes down by [3] at most.', [['bleed', 5], ['power', 'bleedBy', 3]],
  ['Once in a fight. The enemy gains [5] Bleed. For the rest of the fight, when the enemy attacks, the enemy’s Bleed goes down by [2] at most.', [['bleed', 5], ['power', 'bleedBy', 2]], { cost: 0 }],
  { f: 'Four hundred dead from Morvar alone, when the names were read out after Sable Lea.' });
// ---- expansion 1 (design/cards/expansion-1.md) ----
x('bleed', 'stalk', 'Stalk', 'trick', 0, 0, 'The enemy gains [2] Bleed. Unplayed: the enemy gains [3] Bleed.', [['bleed', 2]], ['Held. The enemy gains [2] Bleed. Unplayed: the enemy gains [3] Bleed.', null], { unplayed: [['bleed', 3]], f: 'You do nothing, and you watch what that does to it.', meets: 'nerve', why: 'A free card that is better left in the hand. It asks whether the round can spare the place.' });
x('bleed', 'pickmoment', 'Pick Your Moment', 'attack', 0, 1, 'Held. Deal {a5}. The enemy gains [1] Bleed, and [2] more for each round this card has been held (up to [6] more).', [['hit', 5], ['bleed', [1, 'held', 2, 6]]], ['Held. Deal {a7}. The enemy gains [1] Bleed, and [2] more for each round this card has been held (up to [8] more).', [['hit', 7], ['bleed', [1, 'held', 2, 8]]]], { cond: true, f: 'The hide is thinnest behind the shoulder. It will turn.', meets: 'nerve', why: 'A cut that gets worse the longer you wait with it, at the price of a card less each round.' });
x('bleed', 'drawhimon', 'Draw Him On', 'trick', 1, 1, 'Goad the enemy. The enemy gains [6] Bleed.', [['goad'], ['bleed', 6]], ['Goad the enemy. The enemy gains [6] Bleed. Draw [1] card.', [['goad'], ['bleed', 6], ['draw', 1]]], { f: 'Show it your back. It cannot help itself.', meets: 'tempo', why: 'Bleed costs the enemy Health only when the enemy attacks. This makes the enemy attack.' });
x('bleed', 'bloodtrail', 'Blood Trail', 'trick', 1, 1, 'Lasting. The enemy gains [2] Bleed. At the start of each round, the enemy gains [2] Bleed. Leaves play at the end of a round in which your attacks made the enemy lose no Health.', [['bleed', 2]], { cost: 0 }, { lasts: { each: [['bleed', 2]], until: '!reached' }, f: 'Bright spots on the bracken, closer together every mile.', meets: 'Lasting', why: 'Bleed every round for as long as one attack a round gets through. Guard and Armour end it.' });
x('bleed', 'runitdown', 'Run It Down', 'trick', 2, 1, 'Once in a fight. The enemy gains [4] Bleed. For the rest of the fight, the enemy’s chance to get away is [3]% lower for each Bleed on the enemy.', [['bleed', 4], ['power', 'hobble', 3]], ['Once in a fight. The enemy gains [6] Bleed. For the rest of the fight, the enemy’s chance to get away is [4]% lower for each Bleed on the enemy.', [['bleed', 6], ['power', 'hobble', 4]]], { stands: 'fight', f: 'Nothing that leaves a trail gets far in the Hawk Forest.', meets: 'the enemy breaking', why: 'Bleed decides whether a broken enemy gets away. It is the huntsman’s way to a trophy.' });
x('bleed', 'cutstraps', 'Cut the Straps', 'attack', 2, 1, 'Deal {a5}. If the enemy has Armour, the enemy loses [1] Armour for the rest of the fight. If the enemy has none, the enemy gains [4] Bleed.', [['hit', 5], ['if', 'foeArmoured', [['rend', 1]], [['bleed', 4]]]], ['Deal {a7}. If the enemy has Armour, the enemy loses [2] Armour for the rest of the fight. If the enemy has none, the enemy gains [5] Bleed.', [['hit', 7], ['if', 'foeArmoured', [['rend', 2]], [['bleed', 5]]]]], { cond: true, f: 'Plate is only as good as the leather that holds it on.', meets: 'the enemy’s Armour', why: 'The school of many small cuts loses most to Armour. This takes the Armour off for good.' });
x('bleed', 'walkitdown', 'Walk It Down', 'trick', 3, 1, 'Lasting. At the end of each round in which the enemy showed no attack card, the enemy loses [1] Health for each Bleed on the enemy.', [], { cost: 0 }, { lasts: { after: [['if', 'foeQuiet', [['lose', [0, 'theirBleed', 1]]]]] }, best: true, f: 'In the Hawk Forest nobody chases a hurt thing. They walk behind.', meets: 'Lasting', why: 'Bleed did nothing in a round in which the enemy did not attack. Now there is no round in which the enemy may rest.' });

// ---- FEAR -----------------------------------------------------------------------------------------------------------
school('fear', { name: 'The Terror', attr: 'presence', keyword: 'fear', first: 'fear',
  line: 'Cards that put Fear on the enemy, so that the enemy breaks at higher Health.',
  plays: 'Each Fear on an enemy raises the breaking point of that enemy by 1 Health, up to 60% of the Health the enemy started with. From that point on the enemy does everything by half and tries to get away, and Fear raises the chance that it does. Fear stays for the whole fight. Other cards of this school count the Fear on the enemy to deal more damage or to lower the damage of the enemy. Presence raises the Fear your cards apply.',
  beats: 'Weak against: the Dead and Fearless enemies, who take no Fear. Enemies that cannot break: Fear does not weaken those enemies, and only the cards that count Fear still help. The school deals little damage of its own.',
  with: [['company', 'Presence feeds both, and a line of spears behind you is most of an argument.'], ['oath', 'Before Witnesses is Fear and an Oath at once, and Give Quarter ends what the Fear began.']],
  against: ['heavy', 'A Headsman kills at full Health. Fear moves the Health at which a man runs, and a man who is dead in three rounds never gets there.'],
  change: 'Kept, with a second use for the number: half the first pass’s Fear cards did nothing once the enemy could not break. Now the school’s own cards count Fear, so it is worth laying on a boss that will never run.' });
c('fear', 'stare', 'Stare', 'trick', 0, 0, 'The enemy gains {f3} Fear.', [['fear', 3]], ['The enemy gains {f3} Fear. Draw [1] card.', [['fear', 3], ['draw', 1]]], { f: 'The Mute of the Iron Adit does nothing else, and men confess.' });
c('fear', 'bellow', 'Bellow', 'trick', 0, 1, 'The enemy gains {f4} Fear and deals [4] less damage this round.', [['fear', 4], ['cut', 4]],
  ['The enemy gains {f4} Fear and deals [6] less damage this round.', [['fear', 4], ['cut', 6]]]);
c('fear', 'loom', 'Loom', 'guard', 0, 1, 'Gain {g6} Guard. The enemy gains {f2} Fear.', [['guard', 6], ['fear', 2]], ['Gain {g8} Guard. The enemy gains {f3} Fear.', [['guard', 8], ['fear', 3]]]);
c('fear', 'showblood', 'Show Him His Blood', 'attack', 0, 1, 'Deal {a6}. If your attacks have made the enemy lose Health this round, the enemy gains {f3} Fear.', [['hit', 6], ['if', 'reached', [['fear', 3]]]],
  ['Deal {a8}. If your attacks have made the enemy lose Health this round, the enemy gains {f4} Fear.', [['hit', 8], ['if', 'reached', [['fear', 4]]]]]);
c('fear', 'rout', 'Rout', 'attack', 0, 1, 'Deal {a6}, and [1] more for each 2 Fear on the enemy (up to [8] more).', [['hit', [6, 'theirFear', 0.5, 8]]],
  ['Deal {a8}, and [1] more for each 2 Fear on the enemy (up to [10] more).', [['hit', [8, 'theirFear', 0.5, 10]]]], { f: 'At Sable Lea the king’s line went all at once, like a hedge in a flood.', cond: true });
c('fear', 'stepforward', 'Step Forward', 'attack', 0, 1, 'Deal {a7}. The enemy gains {f2} Fear.', [['hit', 7], ['fear', 2]], ['Deal {a7}. The enemy gains {f2} Fear, or {f5} Fear if the enemy shows no attack this round.', [['hit', 7], ['if', 'foeIdle', [['fear', 5]], [['fear', 2]]]]]);
c('fear', 'holdeye', 'Hold His Eye', 'guard', 0, 1, 'Gain {g5} Guard, and [1] more for each 2 Fear on the enemy (up to [8] more).', [['guard', [5, 'theirFear', 0.5, 8]]],
  ['Gain {g7} Guard, and [1] more for each 2 Fear on the enemy (up to [10] more).', [['guard', [7, 'theirFear', 0.5, 10]]]], { cond: true });
c('fear', 'cowhim', 'Cow Him', 'trick', 0, 2, 'The enemy gains {f9} Fear and is Weakened this round.', [['fear', 9], ['weak', 1]],
  ['The enemy gains {f9} Fear and is Weakened this round and next round.', [['fear', 9], ['weak', 2]]]);
// uncommon
c('fear', 'sayname', 'Say Your Name', 'trick', 1, 1, 'Once in a fight. The enemy gains {f9} Fear and is Weakened this round and next round.', [['fear', 9], ['weak', 2]], { cost: 0 }, { f: 'It has been heard before, in worse places.' });
c('fear', 'laugh', 'Laugh', 'trick', 1, 0, 'The enemy gains {f3} Fear. If you lost Health last round, the enemy gains {f5} Fear instead and you draw [1] card.', [['if', 'lostLast', [['fear', 5], ['draw', 1]], [['fear', 3]]]],
  ['The enemy gains {f4} Fear. If you lost Health last round, the enemy gains {f7} Fear instead and you draw [1] card.', [['if', 'lostLast', [['fear', 7], ['draw', 1]], [['fear', 4]]]]],
  { cond: true, f: 'Nothing worries a man like the wrong reaction.' });
c('fear', 'kneesgo', 'His Knees Go', 'trick', 1, 1, 'The enemy deals [6] less damage this round. For each 2 Fear on the enemy, the enemy deals [1] less (up to [8]).', [['cut', [6, 'theirFear', 0.5, 8]]],
  ['Held. The enemy deals [6] less damage this round. For each 2 Fear on the enemy, the enemy deals [1] less (up to [8]).', null], { f: 'The sword arm is willing. The legs have other plans.', cond: true, best: true });
c('fear', 'falter', 'Falter', 'trick', 1, 1, 'Once in a fight. The enemy is Weakened this round. If the enemy has [10] Fear or more, the enemy is Stalled this round instead.', [['if', { theirFear: 10 }, [['stall']], [['weak', 1]]]],
  ['Once in a fight. The enemy is Weakened this round. If the enemy has [6] Fear or more, the enemy is Stalled this round instead.', [['if', { theirFear: 6 }, [['stall']], [['weak', 1]]]]],
  { f: 'One step back. He did not mean to take it.', cond: true, note: 'The Mindless do not falter.' });
c('fear', 'makeplain', 'Make It Plain', 'attack', 1, 1, 'Deal {a8}. If the enemy is at half Health or less, the enemy gains {f6} Fear.', [['hit', 8], ['if', 'foeHalf', [['fear', 6]]]],
  ['Deal {a8}. If the enemy is at half Health or less, the enemy gains {f6} Fear and is Weakened this round.', [['hit', 8], ['if', 'foeHalf', [['fear', 6], ['weak', 1]]]]], { f: 'He has seen his own blood. Now he believes.', cond: true });
c('fear', 'wearopenly', 'Wear It Openly', 'trick', 1, 1, 'The enemy gains {f5} Fear, and [2] more for each Burden in your hand (up to [6] more). The enemy deals [4] less damage this round.', [['fear', [5, 'burdensHand', 2, 6]], ['cut', 4]],
  ['The enemy gains {f5} Fear, and [3] more for each Burden in your hand (up to [9] more). The enemy deals [6] less damage this round.', [['fear', [5, 'burdensHand', 3, 9]], ['cut', 6]]], { cond: true, f: 'The brand, the scars, the thing that follows you.' });
// rare
c('fear', 'offerterms', 'Offer Terms', 'trick', 2, 1, 'If the enemy is at half Health or less, can break, and is not broken yet, the enemy breaks now. Otherwise the enemy gains {f7} Fear and is Weakened this round.', [['if', ['foeHalf', 'foeCanBreak', 'foeSteady'], [['breakNow']], [['fear', 7], ['weak', 1]]]], { cost: 0 }, { f: 'Walk away, and I will let you.', cond: true });
c('fear', 'noquarter', 'No Quarter', 'trick', 2, 1, 'Your attacks deal [3] more damage this round. For each 2 Fear on the enemy, they deal [1] more (up to [8]).', [['edge', [3, 'theirFear', 0.5, 8]]], { cost: 0 }, { f: 'Not offered at the Fallow Furlongs, by either side, on a holy day.', cond: true });
c('fear', 'example', 'Make an Example', 'attack', 2, 2, 'Deal {a18}. If your attacks have made the enemy lose Health this round, the enemy gains {f8} Fear.', [['hit', 18], ['if', 'reached', [['fear', 8]]]],
  ['Deal {a18}. The enemy gains {f8} Fear.', [['hit', 18], ['fear', 8]]], { f: 'Tavian kept Earl Hargund’s head and sent the rest home, to be understood.' });
c('fear', 'olddead', 'What the Dead Remember', 'trick', 2, 1, 'Once in a fight. For the rest of the fight, Dead and Fearless enemies take Fear too, and break by it. The enemy gains {f7} Fear.', [['haunt'], ['fear', 7]], { cost: 0 },
  { f: 'They were afraid once. It can be brought back.', note: 'The school’s one answer to the enemies that blank it. Rare, so it is not a given.' });
// legendary
c('fear', 'longshadow', 'The Long Shadow', 'attack', 3, 1, 'Deal {a5}, and [1] more for each Fear on the enemy (up to [20] more). This attack ignores Guard. The enemy gains {f6} Fear.', [['hit', [5, 'theirFear', 1, 20], { through: true }], ['fear', 6]],
  { cost: 0 },
  { cond: true, best: true, f: 'Seen on the ice below Redward, the evening before the garrison left.' });
c('fear', 'lettell', 'Let One Go to Tell It', 'trick', 3, 1, 'Once in a fight. The enemy gains {f9} Fear and is Weakened this round. If the enemy gets away in this fight or you let the enemy go, the next enemy you meet begins with half the Fear this enemy had.', [['fear', 9], ['weak', 1], ['power', 'tell', 0.5]],
  ['Once in a fight. The enemy gains {f9} Fear and is Weakened this round. If the enemy gets away in this fight or you let the enemy go, the next enemy you meet begins with all the Fear this enemy had.', [['fear', 9], ['weak', 1], ['power', 'tell', 1]]],
  { f: 'The reavers leave one man alive in each village, to spare themselves the next.' });
// ---- expansion 1 (design/cards/expansion-1.md) ----
x('fear', 'takeyourtime', 'Take Your Time', 'trick', 0, 1, 'The enemy gains {f3} Fear. Your first attack next round deals [6] more damage.', [['fear', 3], ['onceNext', 6]], ['The enemy gains {f4} Fear. Your first attack next round deals [8] more damage.', [['fear', 4], ['onceNext', 8]]], { f: 'You test the edge with your thumb where it can see.', meets: 'heavy', why: 'The preparing round of a Heavy deck, spent on Fear as well.' });
x('fear', 'lethimthink', 'Let Him Think', 'guard', 0, 1, 'Gain {g7} Guard. If the enemy shows no attack this round, the enemy gains {f4} Fear.', [['guard', 7], ['if', 'foeIdle', [['fear', 4]]]], ['Held. Gain {g7} Guard. If the enemy shows no attack this round, the enemy gains {f4} Fear.', null], { cond: true, f: 'Silence does the work. You only have to stand in it.', meets: 'what the enemy shows', why: 'Guard in a round that needs none, turned into Fear.' });
x('fear', 'nowheretorun', 'Nowhere to Run', 'trick', 1, 1, 'The enemy gains {f6} Fear. For the rest of the fight, the enemy’s chance to get away is [20]% lower.', [['fear', 6], ['power', 'chase', 20]], ['The enemy gains {f7} Fear. For the rest of the fight, the enemy’s chance to get away is [30]% lower.', [['fear', 7], ['power', 'chase', 30]]], { stands: 'fight', f: 'You stand in the gate. That is the whole of it.', meets: 'the enemy breaking', why: 'A Fear deck breaks enemies early, and a frightened enemy runs faster. This closes the door first.' });
x('fear', 'unhurried', 'Unhurried', 'trick', 1, 1, 'Lasting. The enemy gains {f2} Fear. At the start of each round, the enemy gains {f2} Fear. Leaves play at the end of a round in which you lost [5] Health or more.', [['fear', 2]], { cost: 0 }, { lasts: { each: [['fear', 2]], until: { wasLost: 5 } }, f: 'The first rule of the trade: never be seen to hurry.', meets: 'Lasting', why: 'Fear every round for as long as you are not seen to be hurt badly. It needs some Guard in front of it.' });
x('fear', 'showofforce', 'Show of Force', 'trick', 1, 1, 'The enemy gains {f6} Fear, and [2] more for each Companion card you have played this round (up to [6] more).', [['fear', [6, 'companions', 2, 6]]], ['The enemy gains {f7} Fear, and [2] more for each Companion card you have played this round (up to [8] more).', [['fear', [7, 'companions', 2, 8]]]], { cond: true, f: 'One man is a threat. Four are an argument.', meets: 'company', why: 'Counts the Companion cards of the round, so it is played after them.' });
x('fear', 'nowayout', 'No Way Out', 'trick', 2, 1, 'Lasting. The enemy cannot break in this fight. At the start of each round, your attacks deal [1] more damage this round for each 3 Fear on the enemy (up to [5] more).', [['stand']], { cost: 0 }, { lasts: { each: [['edge', [0, 'theirFear', 1 / 3, 5]]] }, f: 'A cornered thing fights badly. It also fights to the end.', meets: 'Lasting', why: 'Turns the school over: Fear no longer ends the fight early, and every 3 Fear is 1 damage on every attack.' });
x('fear', 'nameprice', 'Name Your Price', 'trick', 2, 1, 'Once in a fight. The enemy gains {f6} Fear. If you let the enemy go in this fight, you gain [1] coin for each 2 Fear on the enemy (up to [10] coin).', [['fear', 6], ['power', 'ransomFear', 0.5], ['power', 'ransomCap', 10]], { cost: 0 }, { stands: 'fight', f: 'He will pay it. Look at him.', meets: 'coin', why: 'A reason to let a broken enemy go, and to frighten it well past the point where it breaks.' });
x('fear', 'headsenthome', 'The Head Sent Home', 'trick', 3, 1, 'Lasting. At the start of each round, if the enemy has [10] Fear or more and shows [2] or more cards, the last card the enemy shows is not played this round.', [], ['Lasting. At the start of each round, if the enemy has [6] Fear or more and shows [2] or more cards, the last card the enemy shows is not played this round.', null, { lasts: { each: [['if', [{ theirFear: 6 }, { theirCards: 2 }], [['drop']]]] } }], { lasts: { each: [['if', [{ theirFear: 10 }, { theirCards: 2 }], [['drop']]]] }, f: 'Earl Hargund came home from Sable Lea without it.', meets: 'Lasting', why: 'Fear that takes a card from the enemy every round. It answers the bands and the lords that play three.' });

// ---- COMPANY --------------------------------------------------------------------------------------------------------
school('company', { name: 'The Company', attr: 'presence', keyword: 'order', first: 'company',
  line: 'Companion cards, and cards that are stronger after you have played a Companion card.',
  plays: 'A Companion card is a follower or an animal that acts for you. An Order effect happens only if you have already played a Companion card this round, so play the Companion card first. Some cards also count the Companion cards in your hand. Presence raises the numbers on your Companion cards.',
  beats: 'Weak against: a hand with no Companion card in it, because then no Order effect happens. Enemies that make you discard cards. Burdens such as Dread, which take up places in your hand. Low Presence.',
  with: [['fear', 'Presence feeds both. A Sergeant in the line and a Bellow in front of it.'], ['quick', 'A Hired Spear is an attack by another hand, the Order cards after it are cheap, and Close In lifts every one of them.']],
  against: ['nerve', 'Cold Nerve is paid for the cards it does not play. The Company is paid for playing a companion first and a card after. One hand cannot do both.'],
  change: 'Rebuilt. The first pass’s company was eight orders that were dead without a follower on the sheet. The school now has six hands of its own (companion cards that anyone who opens it can draft), so it works from its commons. The followers of the sheet keep their Bound cards and count as companions for every Order.' });
c('company', 'hiredspear', 'Hired Spear', 'companion', 0, 1, 'Deal {c9}.', [['hit', 9]], ['Deal {c12}.', [['hit', 12]]], { f: 'Three years unpaid by one king or another, and glad of the change.' });
c('company', 'torchbearer', 'Torchbearer', 'companion', 0, 1, 'Gain {c6} Guard. Draw [1] card.', [['guard', 6], ['draw', 1]], ['Gain {c8} Guard. Draw [1] card.', [['guard', 8], ['draw', 1]]]);
c('company', 'campfollower', 'Camp Follower', 'companion', 0, 0, 'Gain {c4} Guard.', [['guard', 4]], ['Held. Gain {c4} Guard.', null],
  { f: 'She came north with Tavian’s army and saw no reason to go home with it.', note: 'Its work is to be a companion’s card that costs nothing: every Order after it is on.' });
c('company', 'levy', 'Levy Spearmen', 'companion', 0, 2, 'Deal {c10} and gain {c10} Guard.', [['hit', 10], ['guard', 10]], ['Deal {c12} and gain {c12} Guard.', [['hit', 12], ['guard', 12]]], { f: 'Called to Coldmuster for forty days, some time ago.' });
c('company', 'flank', 'Flank', 'attack', 0, 1, 'Deal {a7}. Order: deal {a13} instead.', [['if', 'companionPlayed', [['hit', 13]], [['hit', 7]]]],
  ['Deal {a9}. Order: deal {a16} instead.', [['if', 'companionPlayed', [['hit', 16]], [['hit', 9]]]]], { cond: true });
c('company', 'whistle', 'Whistle', 'trick', 0, 0, 'Take a Companion card from your draw pile into your hand. If there is none, draw [1] card.', [['fetch', 'companion', 1, 'draw']],
  ['Take a Companion card from your draw pile into your hand. If there is none, draw [1] card. Gain {g4} Guard.', [['fetch', 'companion', 1, 'draw'], ['guard', 4]]]);
c('company', 'thatone', 'That One', 'attack', 0, 0, 'Deal {a3}. Order: deal {a9} instead.', [['if', 'companionPlayed', [['hit', 9]], [['hit', 3]]]],
  ['Deal {a4}. Order: deal {a11} instead and draw [1] card.', [['if', 'companionPlayed', [['hit', 11], ['draw', 1]], [['hit', 4]]]]], { cond: true });
c('company', 'coverme', 'Cover Me', 'guard', 0, 1, 'Gain {g7} Guard. Order: gain {g12} instead.', [['if', 'companionPlayed', [['guard', 12]], [['guard', 7]]]],
  ['Gain {g9} Guard. Order: gain {g15} instead.', [['if', 'companionPlayed', [['guard', 15]], [['guard', 9]]]]], { cond: true });
// uncommon
c('company', 'standbehind', 'Stand Behind Me', 'guard', 1, 1, 'Gain {g8} Guard, and [3] more for each Companion card in your hand.', [['guard', [8, 'companionsHand', 3]]],
  ['Gain {g8} Guard, and [5] more for each Companion card in your hand.', [['guard', [8, 'companionsHand', 5]]]], { f: 'They are behind you. That works both ways.', cond: true });
c('company', 'doublepay', 'Double Pay', 'trick', 1, 0, 'Pay [2] coin. Gain [1] Effort and take a Companion card from your draw pile into your hand.', [['coin', -2], ['effort', 1], ['fetch', 'companion', 1]],
  ['Pay [1] coin. Gain [1] Effort and take a Companion card from your draw pile into your hand.', [['coin', -1], ['effort', 1], ['fetch', 'companion', 1]], { needs: { coin: 1 }, needsText: 'Needs 1 coin.' }],
  { needs: { coin: 2 }, needsText: 'Needs 2 coin.', f: 'The Free Company’s rate for holding what the others ran from.', note: 'The purse is a price the fight cannot refill.' });
c('company', 'onmyword', 'On My Word', 'trick', 1, 1, 'Take a Companion card from your draw pile into your hand. The next Companion card you play this round takes effect [2] times.', [['fetch', 'companion', 1], ['turn', 'twice', 1]], { cost: 0 },
  { f: 'Again. And this time as if you meant it.', cond: true });
c('company', 'crossbowman', 'Crossbowman', 'companion', 1, 1, 'Held. Deal {c11}. This attack ignores Armour.', [['hit', 11, { pierce: true }]],
  ['Held. Deal {c11}. This attack ignores Guard and Armour.', [['hit', 11, { pierce: true, through: true }]]], { f: 'One bolt, well chosen. Then the long business of the windlass.' });
c('company', 'closeranks', 'Close Ranks', 'guard', 1, 2, 'Gain {g16} Guard. Order: gain {g25} instead.', [['if', 'companionPlayed', [['guard', 25]], [['guard', 16]]]],
  ['Gain {g16} Guard. Order: gain {g25} instead, and you begin next round with {g6} Guard.', [['if', 'companionPlayed', [['guard', 25], ['guardNext', 6]], [['guard', 16]]]]], { f: 'Shoulder to shoulder, and nobody the hero.', cond: true });
c('company', 'sergeant', 'Sergeant', 'companion', 1, 1, 'Your attacks and the attacks of your Companion cards deal [3] more damage this round. Draw [1] card.', [['edge', 3], ['draw', 1]], { cost: 0 }, { f: 'He does not shout. He has not needed to for years.' });
// rare
c('company', 'together', 'All Together', 'attack', 2, 2, 'Deal {a18}. Order: deal {a32} instead.', [['if', 'companionPlayed', [['hit', 32]], [['hit', 18]]]],
  ['Deal {a18}. Order: deal {a32} instead, and this card costs [1] Effort.', null, { cheaper: ['companionPlayed', 1] }], { f: 'Not one after another. All of you. Now.', cond: true, best: true });
c('company', 'holdline', 'Hold the Line', 'guard', 2, 2, 'Gain {g18} Guard. Take up to [2] Companion cards from your draw pile into your hand.', [['guard', 18], ['fetch', 'companion', 2]],
  { cost: 1 }, { f: 'Nobody is asked to win. Only to stay.' });
c('company', 'knowwork', 'They Know Their Work', 'trick', 2, 1, 'Once in a fight. For the rest of the fight, the first Companion card you play each round costs [1] Effort less. Draw [1] card.', [['power', 'firstCompanion', 1], ['draw', 1]], { cost: 0 },
  { f: 'You stopped giving the order a long time ago.' });
c('company', 'spendthem', 'Spend Them', 'trick', 2, 0, 'Draw [1] card. Then, if you have a Companion card in your hand, set one aside until the fight ends and gain [2] Effort.', [['draw', 1], ['spend', 'companion', [['effort', 2]]]],
  ['Draw [2] cards. Then, if you have a Companion card in your hand, set one aside until the fight ends and gain [2] Effort.', [['draw', 2], ['spend', 'companion', [['effort', 2]]]]],
  { cond: true, f: 'How King Tavian fought at Sable Lea, and why he is short of men at Marrowall.' });
// legendary
c('company', 'colours', 'The Company’s Colours', 'trick', 3, 1, 'Once in a fight. For the rest of the fight, each Companion card you play also deals {c4} and gives you {c4} Guard.', [['power', 'colours', 4]], { cost: 0 },
  { f: 'Men will die for a rag on a pole, and the Free Company’s is red.' });
c('company', 'diefor', 'They Would Die for You', 'trick', 3, 0, 'Held. If you have a Companion card in your hand, set one aside until the fight ends, and the enemy’s attacks deal no damage to you this round. If not, gain {g8} Guard.', [['if', 'companionHand', [['turn', 'untouched'], ['spend', 'companion', []]], [['guard', 8]]]],
  ['Held. If you have a Companion card in your hand, discard one, and the enemy’s attacks deal no damage to you this round. If not, gain {g8} Guard.', [['if', 'companionHand', [['turn', 'untouched'], ['spend', 'companion', [], 'discard']], [['guard', 8]]]]],
  { cond: true, best: true, f: 'Nine men still salute Earl Waltheof, and he knows each one’s mother by name.' });
// ---- expansion 1 (design/cards/expansion-1.md) ----
x('company', 'callback', 'Call Him Back', 'trick', 0, 0, 'Take a Companion card of your choice from your discard pile into your hand. If there is none, draw [1] card.', [['if', { companionsDiscard: 1 }, [['recall', 'companion']], [['draw', 1]]]], ['Held. Take a Companion card of your choice from your discard pile into your hand. If there is none, draw [1] card.', null], { f: 'He had not gone far. They never do before pay day.', meets: 'the discard pile', why: 'The same man twice in one pass of the deck. Whistle finds the next one and this finds the last one.' });
x('company', 'veteran', 'Veteran', 'companion', 0, 1, 'Gain {c6} Guard. Unmarked: also deal {c6}.', [['guard', 6], ['if', 'tookNoneLast', [['hit', 6]]]], ['Gain {c8} Guard. Unmarked: also deal {c8}.', [['guard', 8], ['if', 'tookNoneLast', [['hit', 8]]]]], { cond: true, f: 'He has stood in a line before. He has opinions about yours.', meets: 'counter', why: 'A man who does twice the work when the wall held last round.' });
x('company', 'manatback', 'Man at Your Back', 'companion', 1, 1, 'Lasting. At the start of each round, the enemy loses [3] Health. Leaves play at the end of a round in which you lost [5] Health or more.', [], { cost: 0 }, { lasts: { each: [['lose', 3]], until: { wasLost: 5 } }, f: 'He stays while you look like winning.', meets: 'Lasting', why: 'A Companion card that keeps working without being played again, for as long as you keep the enemy off.' });
x('company', 'pushofpike', 'Level the Pikes', 'attack', 1, 1, 'Deal {a5}, and [1] more for each 2 Guard you have (up to [8] more). Order: this attack ignores Guard.', [['if', 'companionPlayed', [['hit', [5, 'guard', 0.5, 8], { through: true }]], [['hit', [5, 'guard', 0.5, 8]]]]], ['Deal {a7}, and [1] more for each 2 Guard you have (up to [10] more). Order: this attack ignores Guard.', [['if', 'companionPlayed', [['hit', [7, 'guard', 0.5, 10], { through: true }]], [['hit', [7, 'guard', 0.5, 10]]]]]], { cond: true, f: 'Nobody fences in the press. You lean.', meets: 'counter', why: 'The attack of a wall: played after the Guard cards and after a Companion card.' });
x('company', 'rollcall', 'Roll Call', 'companion', 2, 1, 'Deal {c4} and gain {c4} Guard, each [3] more for each follower with you (up to [6] more).', [['hit', [4, 'followers', 3, 6]], ['guard', [4, 'followers', 3, 6]]], ['Deal {c6} and gain {c6} Guard, each [3] more for each follower with you (up to [9] more).', [['hit', [6, 'followers', 3, 9]], ['guard', [6, 'followers', 3, 9]]]], { cond: true, f: 'Dravent’s clerk reads the names every morning. Fewer answer than are paid.', meets: 'followers', why: 'The first card that counts the followers themselves, not their cards.' });
x('company', 'standingorders', 'Standing Orders', 'trick', 2, 1, 'Lasting. The Order effects of your cards happen even if you have played no Companion card this round. Leaves play at the end of a round in which you lost Health.', [['turn', 'ordered', true]], { cost: 0 }, { lasts: { each: [['turn', 'ordered', true]], until: 'lostLast' }, f: 'Said once, at the gate, so nobody has to shout later.', meets: 'Lasting', why: 'Frees the round from playing a Companion card first, for as long as the line holds.' });
x('company', 'standsto', 'The Company Stands To', 'trick', 3, 1, 'Lasting. At the start of each round, take a Companion card from your draw pile into your hand.', [], { cost: 0 }, { lasts: { each: [['fetch', 'companion', 1]] }, best: true, f: 'Dravent’s Free Company stands to at Ironwall every dawn, paid or not.', meets: 'Lasting', why: 'A sixth card every round, and always a Companion card. Every Order effect in the deck is then certain.' });

// ---- OATH -----------------------------------------------------------------------------------------------------------
school('oath', { name: 'The Sworn Sword', attr: 'will', keyword: 'oath', first: 'oath',
  line: 'Oath cards are stronger than their cost, as long as you never play a Foul card.',
  plays: 'An Oath card gives more damage or Guard than another card of the same cost. Some Oath cards count the Oath cards in your deck, so each Oath card you add makes those stronger. If you ever play a Foul card, every Oath card in your deck becomes a Broken Oath, a Burden, for the rest of the run. Some Oath cards stop you from yielding in the fight in which you play them.',
  beats: 'Weak against: any Foul card in your deck. Fights you would rather yield. Enemies that need a special answer, such as Armour or an enemy that does not attack, because the school has high numbers and few other effects.',
  with: [['counter', 'The Wall wants cheap Guard and time; the Oaths are the cheapest Guard there is.'], ['fear', 'A sworn man who cannot yield is frightening, and Before Witnesses says so.']],
  against: ['foul', 'The first Foul card played breaks every Oath for good. Opening both schools is a choice between them made at every offer.'],
  change: 'Kept. The Oath card of the game is renamed Shield-Oath so that the word means one thing. Oaths now count each other, which the first pass left to two cards.' });
c('oath', 'firstblow', 'First Blow', 'attack', 0, 1, 'Oath. Deal {a10}. In the first round of a fight, deal {a16} instead.', [['if', 'firstRound', [['hit', 16]], [['hit', 10]]]],
  ['Oath. Deal {a12}. In the first round of a fight, deal {a19} instead.', [['if', 'firstRound', [['hit', 19]], [['hit', 12]]]]]);
c('oath', 'cleanhands', 'Clean Hands', 'trick', 0, 0, 'Oath. Draw [1] card, and [1] more if there are [4] or more Oaths in your deck.', [['draw', 1], ['if', { oaths: 4 }, [['draw', 1]]]],
  ['Oath. Draw [1] card, and [1] more if there are [3] or more Oaths in your deck.', [['draw', 1], ['if', { oaths: 3 }, [['draw', 1]]]]]);
c('oath', 'vowshield', 'Vow of the Shield', 'guard', 0, 1, 'Oath. Gain {g11} Guard.', [['guard', 11]], ['Oath. Held. Gain {g11} Guard.', null]);
c('oath', 'fairstroke', 'Fair Stroke', 'attack', 0, 1, 'Oath. Deal {a11}.', [['hit', 11]], ['Oath. Deal {a11}. If the enemy attacks this round, gain {g4} Guard.', [['hit', 11], ['if', 'foeAttacks', [['guard', 4]]]]]);
c('oath', 'straight', 'Straight at Him', 'attack', 0, 2, 'Oath. Deal {a18}, and [1] more for each Oath in your deck (up to [10] more).', [['hit', [18, 'oaths', 1, 10]]], ['Oath. Deal {a20}, and [1] more for each Oath in your deck (up to [12] more).', [['hit', [20, 'oaths', 1, 12]]]]);
c('oath', 'nostepback', 'No Step Back', 'guard', 0, 1, 'Oath. Gain {g13} Guard. You cannot yield in this fight.', [['guard', 13], ['power', 'noYield', 1]],
  ['Oath. Gain {g16} Guard. You cannot yield in this fight.', [['guard', 16], ['power', 'noYield', 1]]], { best: true, f: 'Said aloud, so that it is harder to take back.' });
c('oath', 'givenword', 'The Given Word', 'trick', 0, 0, 'Oath. Your next attack this round deals [1] more damage for each Oath in your deck (up to [10] more).', [['once', [0, 'oaths', 1, 10]]],
  ['Oath. Your next attack this round deals [1] more damage for each Oath in your deck (up to [10] more). Draw [1] card.', [['once', [0, 'oaths', 1, 10]], ['draw', 1]]], { f: 'Aldric’s oath is still the form: on his name, with a hand on iron.' });
c('oath', 'weightword', 'The Weight of a Word', 'guard', 0, 1, 'Oath. Gain {g6} Guard, and [1] more for each Oath in your deck (up to [8] more).', [['guard', [6, 'oaths', 1, 8]]],
  ['Oath. Gain {g8} Guard, and [1] more for each Oath in your deck (up to [10] more).', [['guard', [8, 'oaths', 1, 10]]]]);
// uncommon
c('oath', 'challenge', 'Challenge', 'trick', 1, 1, 'Oath. Goad the enemy. Gain {g6} Guard.', [['goad'], ['guard', 6]], ['Oath. Goad the enemy. Gain {g10} Guard.', [['goad'], ['guard', 10]]],
  { f: 'Loudly, by name, with people watching.' });
c('oath', 'swornstroke', 'Sworn Stroke', 'attack', 1, 1, 'Oath. Deal {a7}, and [1] more for each Oath in your deck (up to [10] more).', [['hit', [7, 'oaths', 1, 10]]],
  ['Oath. Deal {a7}, and [1] more for each Oath in your deck (up to [10] more). This attack ignores Armour.', [['hit', [7, 'oaths', 1, 10], { pierce: true }]]], { f: 'Every promise kept is weight behind the edge.',});
c('oath', 'witnesses', 'Before Witnesses', 'trick', 1, 1, 'Oath. The enemy gains {f8} Fear. Draw [1] card. You cannot yield in this fight.', [['fear', 8], ['draw', 1], ['power', 'noYield', 1]], { cost: 0 }, { f: 'Said where people can hear, so it cannot be unsaid.' });
c('oath', 'vigil', 'Vigil', 'guard', 1, 1, 'Oath. Held. Gain {g8} Guard, and [4] more for each round this card has been held.', [['guard', [8, 'held', 4]]],
  ['Oath. Held. Gain {g8} Guard, and [4] more for each round this card has been held. Unplayed: gain {g3} Guard.', null, { unplayed: [['guard', 3]] }], { f: 'Kept by six hundred knights the night before Hoar Field.' });
c('oath', 'shieldweak', 'Shield of the Weak', 'guard', 1, 1, 'Oath. Gain {g9} Guard. You begin next round with {g6} Guard.', [['guard', 9], ['guardNext', 6]],
  ['Oath. Gain {g10} Guard. You begin next round with {g8} Guard.', [['guard', 10], ['guardNext', 8]]], { f: 'Somebody behind you cannot run. So you do not.' });
c('oath', 'vengeance', 'Vengeance', 'attack', 1, 1, 'Oath. Deal {a9}. If you lost Health last round, deal {a17} instead.', [['if', 'lostLast', [['hit', 17]], [['hit', 9]]]],
  ['Oath. Deal {a11}. If you lost Health last round, deal {a20} instead.', [['if', 'lostLast', [['hit', 20]], [['hit', 11]]]]], { f: 'Sworn by the Countess over a coffin that was a head short.', cond: true });
// rare
c('oath', 'oath', 'Shield-Oath', 'guard', 2, 2, 'Oath. Gain {g16} Guard. Your Guard is not removed when the next round begins.', [['guard', 16], ['keep']], ['Oath. Gain {g16} Guard. Your Guard is not removed when the next round begins. Draw [1] card.', [['guard', 16], ['keep'], ['draw', 1]]], { f: 'Sworn on the shield, so the shield stays up.' });
c('oath', 'herestand', 'Here I Stand', 'trick', 2, 1, 'Oath. Once in a fight. For the rest of the fight you begin every round with [5] Guard, and you cannot yield.', [['power', 'guard', 5], ['power', 'noYield', 1]], { cost: 0 }, { f: 'Hereward said it at the door of High Hall, two hundred years ago, and meant it.' });
c('oath', 'quarter', 'Give Quarter', 'trick', 2, 0, 'Oath. Once in a fight. Can only be played if the enemy is at half Health or less. Gain [1] Nerve. If the enemy can break, the enemy breaks now.', [['nerve', 1], ['breakNow']],
  ['Oath. Once in a fight. Can only be played if the enemy is at half Health or less. Gain [1] Nerve and heal [4] Health. If the enemy can break, the enemy breaks now.', [['nerve', 1], ['heal', 4], ['breakNow']]],
  { needs: 'foeHalf', needsText: 'Only if the enemy is at half Health or less.', cond: true, f: 'Abbess Thalis buries both sides. It has made Candle Abbey very hard to burn.' });
c('oath', 'unbroken', 'Unbroken', 'guard', 2, 2, 'Oath. Gain {g14} Guard, and [2] more for each Oath in your deck (up to [16] more).', [['guard', [14, 'oaths', 2, 16]]],
  ['Oath. Gain {g18} Guard, and [2] more for each Oath in your deck (up to [20] more).', [['guard', [18, 'oaths', 2, 20]]]], { f: 'Each word kept holds up the next.' });
// legendary
c('oath', 'unbrokenword', 'The Unbroken Word', 'attack', 3, 2, 'Oath. Once in a fight. Deal {a0}, and [6] more for each Oath in your deck (up to [48] more).', [['hit', [0, 'oaths', 6, 48]]],
  ['Oath. Deal {a0}, and [6] more for each Oath in your deck (up to [48] more).', null], { best: true, f: 'What eight wardens swore to Aldric held for a hundred and forty years.' });
c('oath', 'keptatlast', 'Kept at Last', 'trick', 3, 1, 'Once in a fight. [1] Broken Oath in your deck becomes the Oath card it was, for the rest of the run. Gain [1] Nerve.', [['mendOath', 1], ['nerve', 1]],
  ['Once in a fight. Every Broken Oath in your deck becomes the Oath card it was, for the rest of the run. Gain [1] Nerve.', [['mendOath', 'all'], ['nerve', 1]]],
  { f: 'Sworn to a dying man at Ashstow, and kept to his daughter.', note: 'Not an Oath itself, on purpose: it is the one way back.' });
// ---- expansion 1 (design/cards/expansion-1.md) ----
x('oath', 'unstained', 'Unstained', 'attack', 0, 1, 'Oath. Deal {a9}. If you have lost no Health in this fight, deal {a14} instead.', [['if', 'unhurt', [['hit', 14]], [['hit', 9]]]], ['Oath. Deal {a11}. If you have lost no Health in this fight, deal {a17} instead.', [['if', 'unhurt', [['hit', 17]], [['hit', 11]]]]], { cond: true, f: 'A white surcoat is a boast. Keep it white.', meets: 'counter', why: 'Strong for as long as nothing at all has got through. The first Health lost ends it for the fight.' });
x('oath', 'keepword', 'Keep Your Word', 'guard', 0, 1, 'Oath. Gain {g8} Guard, and [4] more for each Burden in your hand (up to [8] more).', [['guard', [8, 'burdensHand', 4, 8]]], ['Oath. Gain {g10} Guard, and [4] more for each Burden in your hand (up to [12] more).', [['guard', [10, 'burdensHand', 4, 12]]]], { cond: true, f: 'What you promised is in your hand, in the way.', meets: 'burdens', why: 'A Promise taken at an errand board is a Burden in the hand. This is the card that is glad of it.' });
x('oath', 'vowsword', 'Vow of the Sword', 'trick', 1, 1, 'Oath. Lasting. At the start of each round, your attacks deal [3] more damage this round. Leaves play at the end of a round in which you played a Guard card.', [], { cost: 0 }, { lasts: { each: [['edge', 3]], until: 'guardCard' }, f: 'The oldest form of it. It has no clause about shields.', meets: 'Lasting', why: 'The school’s other half: it forbids the Guard cards the Vow of the Shield is made of.' });
x('oath', 'notamark', 'Not a Mark on You', 'guard', 1, 1, 'Oath. Gain {g6} Guard, and [2] more for each round of this fight in which you lost no Health (up to [10] more).', [['guard', [6, 'cleanRounds', 2, 10]]], ['Oath. Gain {g8} Guard, and [2] more for each round of this fight in which you lost no Health (up to [12] more).', [['guard', [8, 'cleanRounds', 2, 12]]]], { cond: true, f: 'He looks for a wound on you, and finds none.', meets: 'counter', why: 'A wall that is higher for every round it has held.' });
x('oath', 'glove', 'Throw Down the Glove', 'trick', 2, 1, 'Oath. Once in a fight. For the rest of the fight, your attacks deal [4] more damage, each of the enemy’s attacks deals [2] more damage, and you cannot yield.', [['power', 'edge', 4], ['bonus', 2], ['power', 'noYield', 1]], { cost: 0 }, { f: 'Some still pick it up. Most kick it back.', meets: 'the terms of the fight', why: 'Both sides hit harder and nobody may leave. It is good for the side that attacks more often.' });
x('oath', 'parole', 'His Parole', 'trick', 2, 1, 'Oath. Once in a fight. Gain {g6} Guard. If you let the enemy go in this fight, you gain [1] Nerve and [6] coin.', [['guard', 6], ['power', 'parole', 1], ['power', 'ransom', 6]], { cost: 0 }, { stands: 'fight', f: 'He gives his word. You find out what yours is worth.', meets: 'the enemy breaking', why: 'Mercy that pays. It asks you to let the enemy go, with no trophy.' });
x('oath', 'oldestoath', 'The Oldest Oath', 'trick', 3, 1, 'Oath. Once in a fight. For the rest of the fight, each Oath in your deck counts as [2] Oaths.', [['power', 'oath2', 2]], { cost: 0 }, { stands: 'fight', best: true, f: 'Eight wardens swore to Aldric at High Hall. Count who kept it.', meets: 'the school’s own rule', why: 'A deck of two schools holds half the Oaths. With this it counts as a deck of one.' });

// ---- FOUL -----------------------------------------------------------------------------------------------------------
school('foul', { name: 'The Knife in the Dark', attr: 'finesse', keyword: 'foul', also: ['open'], first: 'foul',
  line: 'Foul cards are stronger than their cost, and strongest when the enemy shows no attack.',
  plays: 'A Foul card gives more than another card of the same cost. The enemy is Open in a round in which the enemy shows no attack card, and an Open effect is much stronger in such a round. Held Foul cards can wait in your hand for that round. Playing a Foul card turns every Oath card in your deck into a Broken Oath, a Burden, for the rest of the run.',
  beats: 'Weak against: a deck with Oath cards in it. Enemies that attack every round, because those enemies are never Open. Mindless enemies, who cannot be Stalled or Weakened.',
  with: [['quick', 'Knee and Boot Knife are free attacks to open a round with, and Coat the Blade pays on every hit.'], ['tempo', 'The Reader stalls and wrong-foots him: every round he is made to waste is a round he is Open.']],
  against: ['oath', 'One Foul card breaks every Oath in the deck for good. There is no half measure and no way to hide it.'],
  change: 'Kept, and given Open, so that the school has something to build toward besides being cheap. Its commons stay a quarter over the rate: that is the offer, and the world is the price.' });
c('foul', 'lowblow', 'Low Blow', 'attack', 0, 0, 'Foul. Deal {a4}. The enemy deals [2] less damage this round.', [['hit', 4], ['cut', 2]], ['Foul. Deal {a5}. The enemy deals [3] less damage this round.', [['hit', 5], ['cut', 3]]]);
c('foul', 'knee', 'Knee', 'attack', 0, 0, 'Foul. Deal {a6}.', [['hit', 6]], ['Foul. Deal {a6}. Draw [1] card.', [['hit', 6], ['draw', 1]]], { foeText: 'Deals {a6}.' });
c('foul', 'sand', 'Sand in the Eyes', 'trick', 0, 0, 'Foul. The enemy is Weakened this round.', [['weak', 1]], ['Foul. The enemy is Weakened this round. Draw [1] card.', [['weak', 1], ['draw', 1]]], { f: 'Fen Crossing sand is best, the reavers say: it has shell in it.' });
c('foul', 'kidney', 'Kidney', 'attack', 0, 1, 'Foul. Deal {a8}. Open: deal {a18} instead.', [['if', 'foeIdle', [['hit', 18]], [['hit', 8]]]],
  ['Foul. Held. Deal {a8}. Open: deal {a18} instead.', null], { cond: true });
c('foul', 'bootknife', 'Boot Knife', 'attack', 0, 0, 'Foul. Held. Deal {a5}.', [['hit', 5]], ['Foul. Held. Deal {a5}. Open: deal {a11} instead.', [['if', 'foeIdle', [['hit', 11]], [['hit', 5]]]]], { f: 'Valosse fashion. The aldermen call theirs a letter-opener.' });
c('foul', 'gouge', 'Gouge', 'attack', 0, 1, 'Foul. Deal {a7}. For the rest of the fight, each of the enemy’s attacks deals [1] less damage.', [['hit', 7], ['cutFight', 1]],
  ['Foul. Deal {a9}. For the rest of the fight, each of the enemy’s attacks deals [1] less damage.', [['hit', 9], ['cutFight', 1]]]);
c('foul', 'talking', 'Keep Him Talking', 'trick', 0, 0, 'Foul. The enemy deals [4] less damage this round. In the first round of a fight, [8] less instead.', [['if', 'firstRound', [['cut', 8]], [['cut', 4]]]],
  ['Foul. The enemy deals [4] less damage this round. In the first round of a fight, [8] less instead, and you draw [1] card.', [['if', 'firstRound', [['cut', 8], ['draw', 1]], [['cut', 4]]]]], { f: 'Ask him about his back pay.' });
c('foul', 'somebodyelse', 'Behind Somebody Else', 'guard', 0, 1, 'Foul. Gain {g12} Guard.', [['guard', 12]], ['Foul. Held. Gain {g12} Guard.', null], { f: 'There is usually somebody.' });
// uncommon
c('foul', 'coat', 'Coat the Blade', 'trick', 1, 1, 'Foul. This round, each of your attacks that makes the enemy lose Health gives the enemy [2] Hex.', [['turn', 'hexOnHit', 2]], { cost: 0 },
  { f: 'What is on the blade is nobody’s business.', best: true, note: 'Two Hex a hit, and Needlework is four hits. The best two-card trick in the game is meant to be found; if it is found every run, the number goes to 1.' });
c('foul', 'beg', 'Beg', 'trick', 1, 1, 'Foul. The enemy deals [8] less damage this round. Your first attack next round deals [8] more damage.', [['cut', 8], ['onceNext', 8]],
  ['Foul. The enemy deals [10] less damage this round. Your first attack next round deals [10] more damage.', [['cut', 10], ['onceNext', 10]]], { f: 'He likes it. They always like it.' });
c('foul', 'cuthispurse', 'Cut His Purse', 'attack', 1, 1, 'Foul. Once in a fight. Deal {a10}. If your attacks have made the enemy lose Health this round, gain [4] coin.', [['hit', 10], ['if', 'reached', [['coin', 4]]]],
  ['Foul. Once in a fight. Deal {a10}. If your attacks have made the enemy lose Health this round, gain [6] coin.', [['hit', 10], ['if', 'reached', [['coin', 6]]]]], { f: 'He will not be needing it.' });
c('foul', 'caltrops', 'Caltrops', 'trick', 1, 1, 'Foul. Once in a fight. For the rest of the fight, the enemy loses [3] Health each time the enemy plays an attack card. A Ranged attack does not count.', [['power', 'caltrops', 3]], { cost: 0 }, { f: 'Four points. One is always up.' });
c('foul', 'hisback', 'His Back', 'attack', 1, 0, 'Foul. Can only be played when the enemy is Open. Deal {a14}.', [['hit', 14]], ['Foul. Held. Can only be played when the enemy is Open. Deal {a14}.', null],
  { f: 'He turned it. That was a decision.', needs: 'foeIdle', needsText: 'Only if the enemy shows no attack this round.', cond: true });
c('foul', 'bootin', 'Put the Boot In', 'attack', 1, 1, 'Foul. Deal {a9}. If the enemy is Weakened, deal {a17} instead.', [['if', 'foeWeak', [['hit', 17]], [['hit', 9]]]], ['Foul. Deal {a11}. If the enemy is Weakened, deal {a20} instead.', [['if', 'foeWeak', [['hit', 20]], [['hit', 11]]]]],
  { f: 'He is down. That is when it is safest.', cond: true });
// rare
c('foul', 'playdead', 'Play Dead', 'trick', 2, 1, 'Foul. Once in a fight. The enemy is Stalled this round. Your first attack next round deals [8] more damage.', [['stall'], ['onceNext', 8]], { cost: 0 },
  { f: 'Half of those who lived through Cross Mead lived through it like this.', note: 'The Mindless are not fooled.' });
c('foul', 'falseyield', 'False Yield', 'trick', 2, 1, 'Foul. The enemy loses all Guard. Your attacks deal [6] more damage this round. You cannot yield in this fight.', [['breakGuard'], ['edge', 6], ['power', 'noYield', 1]],
  ['Foul. The enemy loses all Guard. Your attacks deal [6] more damage this round. Draw [1] card. You cannot yield in this fight.', [['breakGuard'], ['edge', 6], ['draw', 1], ['power', 'noYield', 1]]],
  { f: 'Nobody believes you twice. Once is enough.' });
c('foul', 'cutthroat', 'Cut-Throat', 'attack', 2, 2, 'Foul. Deal {a26}. This attack ignores Guard. Open: deal {a38} instead.', [['if', 'foeIdle', [['hit', 38, { through: true }]], [['hit', 26, { through: true }]]]],
  ['Foul. Deal {a30}. This attack ignores Guard. Open: deal {a44} instead.', [['if', 'foeIdle', [['hit', 44, { through: true }]], [['hit', 30, { through: true }]]]]], { f: 'No trumpet, no challenge, no second cut.', cond: true });
c('foul', 'bribe', 'Bribe', 'trick', 2, 0, 'Foul. Pay [6] coin. The enemy is Stalled this round.', [['coin', -6], ['stall']],
  ['Foul. Pay [4] coin. The enemy is Stalled this round.', [['coin', -4], ['stall']], { needs: { coin: 4 }, needsText: 'Needs 4 coin.' }],
  { needs: { coin: 6 }, needsText: 'Needs 6 coin.', best: true, f: 'In Sevar it is called a fee, and there is a clerk to write the receipt.', note: 'Not once in a fight: the purse is the limit. Wasted on the Mindless.' });
// legendary
c('foul', 'knifedark', 'The Knife in the Dark', 'attack', 3, 1, 'Foul. Held. Deal {a12}. This attack ignores Guard and Armour. Open: deal {a30} instead.',
  [['if', 'foeIdle', [['hit', 30, { through: true, pierce: true }]], [['hit', 12, { through: true, pierce: true }]]]],
  ['Foul. Held. Begins every fight in your hand. Deal {a12}. This attack ignores Guard and Armour. Open: deal {a30} instead.', null],
  { cond: true, f: 'How a seat comes free on the Council of Valosse.' });
c('foul', 'nothingbeneath', 'Nothing Is Beneath You', 'trick', 3, 1, 'Foul. Once in a fight. For the rest of the fight, the enemy always counts as Open.', [['power', 'open', 1]], { cost: 0 },
  { f: 'He robbed the wounded at the Bram Burn, and bought a mill.' });
// ---- expansion 1 (design/cards/expansion-1.md) ----
x('foul', 'shank', 'Shank', 'attack', 0, 0, 'Foul. Deal {a2} [2] times. Open: deal {a2} [4] times instead.', [['if', 'foeIdle', [['hit', 2, { times: 4 }]], [['hit', 2, { times: 2 }]]]], ['Foul. Deal {a3} [2] times. Open: deal {a3} [4] times instead.', [['if', 'foeIdle', [['hit', 3, { times: 4 }]], [['hit', 3, { times: 2 }]]]]], { cond: true, f: 'Quick, low, and more often than is polite.', meets: 'quick', why: 'Two attacks for nothing, and four when the enemy is Open. It feeds every card that counts attacks.' });
x('foul', 'spiteye', 'Spit in His Eye', 'trick', 0, 0, 'Foul. The enemy deals [3] less damage this round. If you have lost Health this round, the enemy is also Weakened this round.', [['cut', 3], ['if', { lostNow: 1 }, [['weak', 1]]]], ['Foul. The enemy deals [5] less damage this round. If you have lost Health this round, the enemy is also Weakened this round.', [['cut', 5], ['if', { lostNow: 1 }, [['weak', 1]]]]], { cond: true, f: 'Blood carries further than plain spit.', meets: 'blood', why: 'Played after a Blood card it is two cards in one.' });
x('foul', 'slowpoison', 'Slow Poison', 'trick', 1, 1, 'Foul. Lasting. At the start of each round, the enemy loses [3] Health. Leaves play after [4] rounds.', [], ['Foul. Lasting. At the start of each round, the enemy loses [4] Health. Leaves play after [4] rounds.', null, { lasts: { each: [['lose', 4]], rounds: 4 } }], { lasts: { each: [['lose', 3]], rounds: 4 }, f: 'Sold as rat-bane. The rats are not consulted.', meets: 'Lasting', why: 'Health the enemy loses at the start of a round counts towards a Spoil number of that round.' });
x('foul', 'hisproblem', 'His Problem Now', 'trick', 1, 0, 'Foul. The enemy is Weakened this round. If you have a Burden in your hand, choose one: it is set aside until the fight ends.', [['weak', 1], ['if', { burdensHand: 1 }, [['spend', 'burden', []]]]], ['Foul. The enemy is Weakened this round. If you have a Burden in your hand, choose one: it is set aside until the fight ends, and you draw [1] card.', [['weak', 1], ['if', { burdensHand: 1 }, [['spend', 'burden', [['draw', 1]]]]]]], { lights: { burdensHand: 1 }, cond: true, f: 'You hand him your troubles. He takes them, being polite.', meets: 'burdens', why: 'Sand in the Eyes, and a Burden out of the way. A Broken Oath is a Burden, and this school makes them.' });
x('foul', 'takeshield', 'Take His Shield', 'trick', 2, 1, 'Foul. Gain {g4} Guard. The enemy loses up to [10] Guard. You gain as much Guard as the enemy lost.', [['guard', 4], ['stealGuard', 10]], { cost: 0 }, { lights: { theirGuard: 1 }, cond: true, f: 'It was only his while he was holding it.', meets: 'the enemy’s Guard', why: 'Worth little against a bare enemy and two cards against a shielded one.' });
x('foul', 'asheruns', 'As He Runs', 'attack', 2, 1, 'Foul. Deal {a10}. The enemy cannot get away this round.', [['turn', 'noEscape', true], ['hit', 10]], ['Foul. Deal {a13}. The enemy cannot get away this round.', [['turn', 'noEscape', true], ['hit', 13]]], { stands: 'round', f: 'The back is the largest part of a man.', meets: 'the enemy breaking', why: 'The attack for the round in which a broken enemy would be gone.' });
x('foul', 'onemoretrick', 'One More Trick', 'trick', 3, 1, 'Foul. Once in a fight. Take a card of your choice that was set aside in this fight into your hand.', [['recall', 'spent']], { cost: 0 }, { f: 'Oslac hanged three at Kedrene and charged for four.', meets: 'cards set aside', why: 'A second use of a card that is Once in a fight, from any school.' });

// ---- TEMPO ----------------------------------------------------------------------------------------------------------
school('tempo', { name: 'The Reader', attr: 'wits', keyword: 'read', also: ['known', 'goad'], first: 'tempo',
  line: 'Cards that are stronger once you have seen what the enemy plays, and cards that show you the enemy’s next round.',
  plays: 'An enemy’s card is Known if you saw it before this round: the enemy played it, a Wind-up prepared it, or one of your cards showed it to you. You have Read a round if 1 or more of the cards the enemy shows are Known, and a Read effect happens only in such a round. In a long fight most rounds from the third on are Read. Size Up lets you Read the next round at once. Wits raises the Hex and the Weakened your cards apply.',
  beats: 'Weak against: the first 2 rounds against a new enemy, because no card is Known yet. Enemies with many different cards. Mindless enemies, who cannot be goaded, Stalled, or put off. The school deals little damage of its own.',
  with: [['counter', 'To guard exactly you must know the blow. The Reader knows it, and Goad makes sure there is one.'], ['foul', 'Wrong-Foot and Not Yet make rounds in which he shows no attack, which is when the knife comes out.']],
  against: ['blood', 'The Red Ledger wants to be hit and to hit back at once. Reading is slow, and its rounds of looking are paid for in Health that school has already spent.'],
  change: 'Made simpler in the third pass. The enemy’s whole round and its prepared card are shown to everybody now, so a school that is paid for finding out what comes had little left to find. Read asks for one Known card instead of all of them (true in 2 rounds of 10 in round 2, in 7 of 10 in round 4), a prepared or foreseen card is Known, and the school’s own sight goes one round further than everybody’s: Size Up and An Open Book show the round after this one.' });
c('tempo', 'sizeup', 'Size Up', 'trick', 0, 0, 'Draw [1] card. You see the cards the enemy will play next round. Those cards are Known.', [['draw', 1], ['look', 1]],
  ['Draw [1] card. You see the cards the enemy will play in the next [2] rounds. Those cards are Known.', [['draw', 1], ['look', 2]]]);
c('tempo', 'anticipate', 'Anticipate', 'guard', 0, 1, 'Gain {g7} Guard. Read: gain {g12} instead.', [['if', 'read', [['guard', 12]], [['guard', 7]]]], ['Gain {g9} Guard. Read: gain {g15} instead.', [['if', 'read', [['guard', 15]], [['guard', 9]]]]], { cond: true });
c('tempo', 'seenbefore', 'Seen It Before', 'attack', 0, 1, 'Deal {a7}. Read: deal {a12} instead.', [['if', 'read', [['hit', 12]], [['hit', 7]]]], ['Deal {a9}. Read: deal {a15} instead.', [['if', 'read', [['hit', 15]], [['hit', 9]]]]], { f: 'Every hedge knight from Scarfell to Larkham opens the same way.', cond: true });
c('tempo', 'takeopening', 'Take the Opening', 'trick', 0, 0, 'Draw [1] card. If the enemy shows no attack this round, gain [1] Effort.', [['draw', 1], ['if', 'foeIdle', [['effort', 1]]]],
  ['Draw [1] card. If the enemy shows no attack this round, gain [2] Effort.', [['draw', 1], ['if', 'foeIdle', [['effort', 2]]]]], { cond: true });
c('tempo', 'tell', 'The Tell', 'trick', 0, 1, 'If the enemy attacks this round, the enemy deals [8] less damage this round. If the enemy does not attack, draw [2] cards.', [['if', 'foeAttacks', [['cut', 8]], [['draw', 2]]]],
  ['If the enemy attacks this round, the enemy deals [10] less damage this round. If the enemy does not attack, draw [3] cards.', [['if', 'foeAttacks', [['cut', 10]], [['draw', 3]]]]], { best: true, f: 'Everyone has one. His is the shoulder.' });
c('tempo', 'bait', 'Bait', 'guard', 0, 1, 'Gain {g6} Guard. If the enemy attacks this round, your next attack this round deals [6] more damage.', [['guard', 6], ['if', 'foeAttacks', [['once', 6]]]],
  ['Gain {g6} Guard. Your next attack this round deals [6] more damage.', [['guard', 6], ['once', 6]]], { f: 'A full purse, shown once, on the Rust Street.', cond: true });
c('tempo', 'watchfeet', 'Watch His Feet', 'trick', 0, 0, 'Draw [1] card. Read: draw [2] instead.', [['if', 'read', [['draw', 2]], [['draw', 1]]]], ['Draw [1] card. Read: draw [2] instead and gain {g4} Guard.', [['if', 'read', [['draw', 2], ['guard', 4]], [['draw', 1]]]]], { cond: true });
c('tempo', 'crowd', 'Crowd Him', 'attack', 0, 1, 'Deal {a7}. If the enemy shows no attack this round, deal {a13} instead.', [['if', 'foeIdle', [['hit', 13]], [['hit', 7]]]],
  ['Deal {a7}. If the enemy shows no attack this round, deal {a13} instead and draw [1] card.', [['if', 'foeIdle', [['hit', 13], ['draw', 1]], [['hit', 7]]]]], { cond: true });
// uncommon
c('tempo', 'goad', 'Goad', 'trick', 1, 1, 'Goad the enemy. The enemy deals [6] less damage this round. Draw [1] card.', [['goad'], ['cut', 6], ['draw', 1]], { cost: 0 },
  { f: 'His mother, his lord, his sword arm. Pick one.', note: 'You choose that a blow comes, and are paid for it. It is still a blow.' });
c('tempo', 'halfstep', 'Half a Step', 'guard', 1, 0, 'Gain {g4} Guard. Read: gain {g8} instead.', [['if', 'read', [['guard', 8]], [['guard', 4]]]], ['Gain {g5} Guard. Read: gain {g10} instead.', [['if', 'read', [['guard', 10]], [['guard', 5]]]]], { f: 'Half a step is enough, if it is the right half.', cond: true });
c('tempo', 'callit', 'Call It', 'trick', 1, 0, 'Gain {g4} Guard. Read: gain [1] Effort instead.', [['if', 'read', [['effort', 1]], [['guard', 4]]]], ['Gain {g6} Guard. Read: gain [1] Effort instead and draw [1] card.', [['if', 'read', [['effort', 1], ['draw', 1]], [['guard', 6]]]]],
  { cond: true, f: 'Say it before he does it. He hates that.' });
c('tempo', 'stepinside', 'Step Inside the Swing', 'attack', 1, 1, 'Deal {a9}. If the enemy shows a Wind-up card, deal {a18} instead.', [['if', 'foeWinding', [['hit', 18]], [['hit', 9]]]],
  ['Held. Deal {a9}. If the enemy shows a Wind-up card, deal {a18} instead.', null], { f: 'A big swing has a quiet place in the middle.', cond: true });
c('tempo', 'notyet', 'Not Yet', 'trick', 1, 1, 'The enemy’s attack with the highest damage is put off to next round, where it takes the place of another card. If the enemy shows no attack, draw [2] cards.', [['if', 'foeAttacks', [['delay']], [['draw', 2]]]],
  ['Held. The enemy’s attack with the highest damage is put off to next round, where it takes the place of another card. If the enemy shows no attack, draw [2] cards.', null],
  { f: 'He will do it. Only not when he meant to.', best: true, cond: true, note: 'The card is owed, and it is Known when it comes. The Mindless cannot be put off.' });
c('tempo', 'measure', 'The Measure of Him', 'attack', 1, 1, 'Deal {a7}, and [2] more for each different card of this enemy that is Known (up to [10] more).', [['hit', [7, 'known', 2, 10]]],
  ['Deal {a9}, and [2] more for each different card of this enemy that is Known (up to [12] more).', [['hit', [9, 'known', 2, 12]]]], { f: 'Reach, temper, bad knee. You have his sum.', cond: true });
// rare
c('tempo', 'wrongfoot', 'Wrong-Foot', 'trick', 2, 1, 'Once in a fight. The enemy is Stalled this round.', [['stall']], { cost: 0 }, { f: 'He steps where you were going to be. You are not.', note: 'The Mindless cannot be wrong-footed.' });
c('tempo', 'byheart', 'By Heart', 'trick', 2, 1, 'Once in a fight. For the rest of the fight, you begin each round you have Read with [1] more Effort.', [['power', 'readEffort', 1]], { cost: 0 },
  { f: 'You could say his part along with him.', cond: true });
c('tempo', 'threemoves', 'Three Moves Ahead', 'guard', 2, 2, 'Gain {g18} Guard. Next round you have [1] more Effort and draw [1] more card.', [['guard', 18], ['effortNext', 1], ['drawNext', 1]],
  ['Gain {g22} Guard. Next round you have [1] more Effort and draw [1] more card.', [['guard', 22], ['effortNext', 1], ['drawNext', 1]]], { f: 'This round is settled. You are fighting the next.' });
c('tempo', 'gapinpattern', 'The Gap in the Pattern', 'attack', 2, 1, 'Deal {a10}. Read: deal {a18} instead, and this attack ignores Guard and Armour.', [['if', 'read', [['hit', 18, { through: true, pierce: true }]], [['hit', 10]]]],
  ['Deal {a12}. Read: deal {a22} instead, and this attack ignores Guard and Armour.', [['if', 'read', [['hit', 22, { through: true, pierce: true }]], [['hit', 12]]]]], { f: 'Ordgar of Ormbrook drops his shoulder on the third pass, and has lost once.', cond: true });
// legendary
c('tempo', 'howitends', 'I Know How This Ends', 'trick', 3, 1, 'Once in a fight. For the rest of the fight, the enemy deals [6] less damage in each round you have Read.', [['power', 'readCut', 6], ['if', 'read', [['cut', 6]]]],
  ['Once in a fight. For the rest of the fight, the enemy deals [9] less damage in each round you have Read.', [['power', 'readCut', 9], ['if', 'read', [['cut', 9]]]]],
  { best: true, f: 'Jorent said so in the first year of the war, and lent to all three kings.' });
c('tempo', 'openbook', 'An Open Book', 'trick', 3, 0, 'Once in a fight. For the rest of the fight, you see the cards the enemy will play next round, and you have Read every round.', [['foresee', 1], ['power', 'openBook', 1]],
  ['Once in a fight. Begins every fight in your hand. For the rest of the fight, you see the cards the enemy will play next round, and you have Read every round.', null],
  { f: 'The boy king at Brackmouth wants High Hall, and it is written all over him.' });
// ---- expansion 1 (design/cards/expansion-1.md) ----
x('tempo', 'thinkahead', 'Think Ahead', 'trick', 0, 0, 'Draw [2] cards. Then put a card of your choice from your hand on top of your draw pile.', [['draw', 2], ['stow']], ['Draw [3] cards. Then put a card of your choice from your hand on top of your draw pile.', [['draw', 3], ['stow']]], { f: 'This round is already lost or won. Think about the next.', most: 2, meets: 'what is left in the deck', why: 'Sleight throws a card away. This saves one for the round that needs it.' });
x('tempo', 'feelout', 'Feel Him Out', 'guard', 0, 1, 'Gain {g6} Guard. Next round you have Read.', [['guard', 6], ['readNext']], ['Gain {g6} Guard. Draw [1] card. Next round you have Read.', [['guard', 6], ['draw', 1], ['readNext']]], { stands: 'next', f: 'The first exchange is for learning. Try to pay little for it.', meets: 'timing', why: 'Makes the next round Read whatever the enemy shows, so every Read effect can be planned a round ahead.' });
x('tempo', 'foretold', 'Foretold', 'curse', 1, 1, 'The enemy gains {h3} Hex. You see the cards the enemy will play next round. Those cards are Known.', [['hex', 3], ['look', 1]], ['The enemy gains {h3} Hex. You see the cards the enemy will play in the next [2] rounds. Those cards are Known.', [['hex', 3], ['look', 2]]], { f: 'She said what it would do. Then it had to.', meets: 'curse', why: 'A Curse card in this school. What it shows is Known, which Old Acquaintance and every Read effect count.' });
x('tempo', 'badtiming', 'Bad Timing', 'curse', 1, 1, 'The enemy gains {h2} Hex. If the enemy shows a Wind-up card, the enemy gains {h5} Hex instead.', [['if', 'foeWinding', [['hex', 5]], [['hex', 2]]]], ['The enemy gains {h3} Hex. If the enemy shows a Wind-up card, the enemy gains {h6} Hex instead.', [['if', 'foeWinding', [['hex', 6]], [['hex', 3]]]]], { cond: true, f: 'The worst word at the worst moment. It is a craft.', meets: 'curse', why: 'An answer to a Wind-up that needs no damage.' });
x('tempo', 'studyhim', 'Study Him', 'trick', 1, 1, 'Lasting. At the start of each round you have Read, draw [1] card.', [], { cost: 0 }, { lasts: { each: [['if', 'read', [['draw', 1]]]] }, f: 'Every habit he has is a door left open.', meets: 'Lasting', why: 'Pays a card for every round you know something about. It is weak against an enemy you meet for the first time.' });
x('tempo', 'whilerecovers', 'While He Recovers', 'trick', 2, 0, 'Draw [1] card. If a card the enemy prepared was cancelled this round, also gain [2] Effort.', [['draw', 1], ['if', 'spoiled', [['effort', 2]]]], ['Draw [2] cards. If a card the enemy prepared was cancelled this round, also gain [2] Effort.', [['draw', 2], ['if', 'spoiled', [['effort', 2]]]]], { cond: true, f: 'All that weight in the air and nowhere to put it.', meets: 'Wind-up and Spoil', why: 'A card for nothing in any round, and a second half of the round for whoever met the Spoil number in the first half.' });
x('tempo', 'stepahead', 'A Step Ahead', 'guard', 2, 1, 'Gain {g8} Guard. If you see the cards the enemy will play next round, you begin next round with {g8} Guard.', [['guard', 8], ['if', 'ahead', [['guardNext', 8]]]], ['Gain {g10} Guard. If you see the cards the enemy will play next round, you begin next round with {g10} Guard.', [['guard', 10], ['if', 'ahead', [['guardNext', 10]]]]], { cond: true, f: 'You stand where the blade was going to be, a little early.', meets: 'what the enemy will play', why: 'Guard for two rounds once the next round is seen. Size Up and Foretold turn it on.' });
x('tempo', 'leaddance', 'Lead the Dance', 'trick', 3, 1, 'Lasting. At the start of each round, Goad the enemy. The enemy deals [3] less damage this round.', [], { cost: 0 }, { lasts: { each: [['goad'], ['cut', 3]] }, f: 'Wynflaed sold the horses. The boy king thinks he chose to stay.', meets: 'Lasting', why: 'The enemy attacks every round and does little else: no Guard card, no Wind-up, no curse that a Goad can turn aside.' });

// ---- THE FENCING LOFT -----------------------------------------------------------------------------------------------
// The first school of design/cards/next. A card may carry `stance`: effects that happen when you end the round, if it is the last card you played (play/game/EFFECTS.md).
KEYWORDS.stance = { name: 'Stance', home: 'loft', re: '\\bStance\\b', rule: 'A Stance effect happens when you end the round, before the enemy’s cards take effect, and only if the card is the last card you played in that round.' };
school('loft', { name: 'The Fencing Loft', attr: 'finesse', keyword: 'stance', first: 'loft',
  line: 'Cards with a second effect that happens only if they are the last card you play in the round.',
  plays: 'A Stance effect happens when you end the round, before the enemy’s cards take effect, and only on the last card you played. So each round you choose the card to end on: one that protects you now, or one that makes your next round better. The order of the other cards does not matter. Some cards are stronger if a Stance effect happened last round. Finesse raises the Guard each of your cards gives.',
  beats: 'Weak against: enemies that play several attacks in a round, because only 1 Stance effect happens each round. A hand with several Stance cards uses only one of them. Places that limit how many cards you may play. The school cannot heal and has few cards that deal high damage.',
  with: [['quick', 'A Thousand Cuts always has a cheap card left over to end on, and the Stance pays for the Guard that school does not have.'], ['counter', 'The Wall wants to lose no Health. A Stance is Guard, or less damage, on top of the card you would have played.']],
  against: ['nerve', 'Cold Nerve wants cards left in the hand and pays for them there. The Loft wants the one good card played last, not kept.'],
  change: 'New. It takes the idea of the Fencing School from the list of schools not built, and leaves out cards that only set a stance: here every card is a card, and the order is the stance.' });
c('loft', 'lo_high', 'High Guard', 'guard', 0, 1, 'Gain {g7} Guard. Stance: gain {g4} more Guard.', [['guard', 7]], ['Gain {g9} Guard. Stance: gain {g6} more Guard.', [['guard', 9]], { stance: [['guard', 6]] }], { stance: [['guard', 4]], cond: true });
c('loft', 'lo_point', 'Long Point', 'attack', 0, 1, 'Deal {a7}. Stance: the enemy deals [6] less damage this round.', [['hit', 7]],
  ['Deal {a9}. Stance: the enemy deals [8] less damage this round.', [['hit', 9]], { stance: [['cut', 8]] }], { stance: [['cut', 6]], cond: true });
c('loft', 'lo_half', 'Half Step', 'trick', 0, 0, 'Draw [1] card. Stance: gain {g4} Guard.', [['draw', 1]], ['Draw [1] card. Stance: gain {g4} Guard, and next round you draw [1] more card.', null, { stance: [['guard', 4], ['drawNext', 1]] }], { stance: [['guard', 4]], cond: true });
c('loft', 'lo_low', 'Low Line', 'attack', 0, 1, 'Deal {a7}. Stance: your first attack next round deals [6] more damage.', [['hit', 7]], ['Deal {a9}. Stance: your first attack next round deals [8] more damage.', [['hit', 9]], { stance: [['onceNext', 8]] }], { stance: [['onceNext', 6]], cond: true });
c('loft', 'lo_plough', 'The Plough', 'guard', 0, 1, 'Gain {g7} Guard. Stance: you begin next round with {g6} Guard.', [['guard', 7]], ['Gain {g7} Guard. Stance: you begin next round with {g6} Guard and draw [1] more card.', null, { stance: [['guardNext', 6], ['drawNext', 1]] }], { stance: [['guardNext', 6]], cond: true });
c('loft', 'lo_recover', 'Recover', 'guard', 0, 0, 'Gain {g3} Guard. Stance: next round you draw [1] more card.', [['guard', 3]], ['Gain {g5} Guard. Stance: next round you draw [1] more card.', [['guard', 5]]], { stance: [['drawNext', 1]], cond: true });
c('loft', 'lo_stand', 'Thrust and Stand', 'attack', 0, 2, 'Deal {a17}. Stance: gain {g8} Guard.', [['hit', 17]], ['Deal {a21}. Stance: gain {g10} Guard.', [['hit', 21]], { stance: [['guard', 10]] }], { stance: [['guard', 8]], cond: true });
c('loft', 'lo_change', 'Change of Line', 'attack', 0, 0, 'Deal {a4}. If a Stance effect happened last round, deal {a8} instead.', [['if', 'stoodLast', [['hit', 8]], [['hit', 4]]]],
  ['Deal {a4}. If a Stance effect happened last round, deal {a8} instead and draw [1] card.', [['if', 'stoodLast', [['hit', 8], ['draw', 1]], [['hit', 4]]]]], { cond: true });
// uncommon
c('loft', 'lo_door', 'Door Guard', 'guard', 1, 1, 'Gain {g9} Guard. Stance: if the enemy attacks this round, the enemy loses [7] Health.', [['guard', 9]], ['Gain {g9} Guard. Stance: the enemy loses [9] Health.', null, { stance: [['lose', 9]] }],
  { stance: [['if', 'foeAttacks', [['lose', 7]]]], cond: true, f: 'He may come in. It is the coming in that costs.' });
c('loft', 'lo_talk', 'Let Him Walk', 'trick', 1, 1, 'Draw [2] cards. Stance: next round you have [1] more Effort.', [['draw', 2]], ['Draw [3] cards. Stance: next round you have [1] more Effort.', [['draw', 3]]], { stance: [['effortNext', 1]], cond: true, f: 'He has walked further than you have. Let him.' });
c('loft', 'lo_blind', 'Blind Side', 'attack', 1, 1, 'Deal {a8}. Stance: the enemy is Weakened this round.', [['hit', 8]], ['Deal {a8}. Stance: the enemy is Weakened this round and next round.', null, { stance: [['weak', 2]] }], { stance: [['weak', 1]], cond: true, f: 'One eye, one step to the left.' });
c('loft', 'lo_allout', 'All the Way Out', 'attack', 1, 1, 'Deal {a15}. Stance: the enemy deals [6] more damage this round.', [['hit', 15]], ['Deal {a18}. Stance: the enemy deals [6] more damage this round.', [['hit', 18]]],
  { stance: [['more', 6]], cond: true, note: 'The one Stance you do not want: it asks for another card after it.', f: 'Good reach. Now get back.' });
c('loft', 'lo_stay', 'Stay in It', 'guard', 1, 1, 'Gain {g10} Guard. If a Stance effect happened last round, draw [1] card.', [['guard', 10], ['if', 'stoodLast', [['draw', 1]]]], ['Gain {g10} Guard. Draw [1] card. If a Stance effect happened last round, draw [2] cards instead.', [['guard', 10], ['if', 'stoodLast', [['draw', 2]], [['draw', 1]]]]], { cond: true, f: 'You were comfortable there. So was he.' });
c('loft', 'lo_slow', 'The Slow Blade', 'attack', 1, 2, 'Deal {a19}. Stance: the enemy loses [10] Health.', [['hit', 19]], ['Deal {a23}. Stance: the enemy loses [12] Health.', [['hit', 23]], { stance: [['lose', 12]] }], { stance: [['lose', 10]], cond: true, f: 'He saw it. He had time to think about it.' });
// rare
c('loft', 'lo_quarrel', 'An Old Quarrel', 'attack', 2, 1, 'Deal {a9}, and [3] more for each Stance effect that has happened in this fight (up to [15] more).', [['hit', [9, 'stances', 3, 15]]], ['Deal {a11}, and [4] more for each Stance effect that has happened in this fight (up to [20] more).', [['hit', [11, 'stances', 4, 20]]]], { cond: true, f: 'The same argument, a little shorter each time.' });
c('loft', 'lo_nothing', 'Nobody There', 'guard', 2, 1, 'Gain {g5} Guard. Stance: the enemy’s first attack this round deals no damage.', [['guard', 5]], ['Held. Gain {g5} Guard. Stance: the enemy’s first attack this round deals no damage.', null], { stance: [['turn', 'firstOff']], cond: true, f: 'He put his whole back into it.' });
c('loft', 'lo_habit', 'Good Habits', 'trick', 2, 1, 'Once in a fight. For the rest of the fight, each time a Stance effect happens, gain {g3} Guard, and next round you draw [1] more card.', [['power', 'habit', 3], ['power', 'habitDraw', 1]], { cost: 0 }, { f: 'Ten years of being hit on the same knuckle.' });
c('loft', 'lo_return', 'The Returning Cut', 'attack', 2, 0, 'Held. Can only be played if a Stance effect happened last round. Deal {a13}.', [['hit', 13]], ['Held. Can only be played if a Stance effect happened last round. Deal {a13}. Stance: gain {g6} Guard.', null, { stance: [['guard', 6]] }], { needs: 'stoodLast', needsText: 'No Stance effect happened last round.', cond: true, f: 'It went past him once already.' });
// legendary
c('loft', 'lo_two', 'Grimbald’s Two Guards', 'trick', 3, 0, 'Once in a fight. For the rest of the fight, the Stance effects of the last [2] cards you play each round happen.', [['power', 'stance2', 2]], ['Once in a fight. Begins every fight in your hand. For the rest of the fight, the Stance effects of the last [2] cards you play each round happen.', null], { f: 'Grimbald of Larkwell stood in two places. Men died aiming at one.' });
c('loft', 'lo_forty', 'The Forty-First Guard', 'guard', 3, 2, 'Gain {g14} Guard. Stance: the enemy’s first attack this round hits the enemy instead of you.', [['guard', 14]], { cost: 1 }, { stance: [['turn', 'reflect']], cond: true, f: 'Tesra of Ormbrook teaches forty guards. This one she keeps to herself.' });

// =====================================================================================================================
// MYTHICS: in no school and in no offer. Each is one of a kind, is earned by a deed, changes how the run is played,
// and names its price on the card. `from` says where it comes from, so the world can place it.
// =====================================================================================================================
c('mythic', 'hunger', 'The Hunger', 'trick', 4, null, 'Cannot be played. When you draw this card, gain [2] Effort, lose [2] Health, and draw [1] card.', [],
  ['Cannot be played. When you draw this card, gain [2] Effort, lose [2] Health, and draw [2] cards.', null, { onDraw: [['effort', 2], ['pay', 2], ['draw', 2]] }],
  { onDraw: [['effort', 2], ['pay', 2], ['draw', 1]], best: true, f: 'It was a man once, at Saint Ysmere’s gate, in the famine year.',
    from: 'A deed: sit down and eat at the table of a barrow lord when the place’s last boss offers a place at it, in place of fighting for the spoils.',
    note: 'Five Effort and five cards, on the rounds it comes, and two Health each time. It makes the next round Raw. The only mythic the engine can run today.' });
c('mythic', 'blackledger', 'The Black Ledger', 'trick', 4, 0, 'Take any card from your draw pile into your hand. A Debt is added to your deck for the rest of the run.', [['burden', 'debt', true], ['search']],
  ['Take any card from your draw pile or your discard pile into your hand. A Debt is added to your deck for the rest of the run.', [['burden', 'debt', true], ['search', true]]],
  { f: 'The King Under the Hill keeps this one, and the dead are not crossed out of it.',
    from: 'A kind of place: the strongroom of a counting-house or a tollkeeper’s hall, taken from its last boss when you ruin him in place of robbing him.' });
c('mythic', 'absolution', 'Absolution Bought', 'trick', 4, 1, 'Once in a fight. For the rest of the fight, Foul cards do not break your Oaths, and you lose [2] Health each time you play a Foul card.', [['power', 'absolved', 2]],
  ['Once in a fight. Begins every fight in your hand. For the rest of the fight, Foul cards do not break your Oaths, and you lose [2] Health each time you play a Foul card.', null],
  { f: 'Thessane keeps a price list, and this was the dearest thing on it.',
    from: 'A deed: buy the great indulgence at a cathedral or an abbey, for most of a full purse, from a prelate who should not be selling it.',
    note: 'The one way to hold both the Sworn Sword and the Knife in the Dark. Until it is drawn, every Foul card in the hand is a decision.' });
c('mythic', 'borrowedface', 'The Borrowed Face', 'trick', 4, 1, 'Until the fight ends, this card is a copy of the last card the enemy played, as a card of your own.', null,
  ['Until the fight ends, this card is a copy of any Known card of this enemy, as a card of your own.', null],
  { wants: 'A card that becomes the player’s version (the Trophy) of an enemy card for the rest of the fight.', f: 'Left on a peg at Thorness by something that had finished with it.',
    from: 'A kind of boss: taken from a thing that wears other people, in a mummers’ hall or a plague house, when it is slain and not let go.' });
c('mythic', 'thirteenth', 'The Thirteenth Hour', 'trick', 4, 0, 'Once in a fight. Discard your hand and draw [5] cards. Gain [3] Effort. Your maximum Health is [1] lower for the rest of the run.', [['renew', 5], ['effort', 3], ['maxHealth', -1]],
  ['Once in a fight. Discard your hand and draw [6] cards. Gain [4] Effort. Your maximum Health is [1] lower for the rest of the run.', [['renew', 6], ['effort', 4], ['maxHealth', -1]]],
  { f: 'The bell at Candlestow struck thirteen. People got up and dressed.',
    from: 'A deed: ring the cracked bell at the top of a drowned or ruined church, which every sign in the place tells you not to do.' });
c('mythic', 'sineater', 'The Sin-Eater’s Bread', 'trick', 4, 0, 'A Burden in your hand is set aside until the fight ends. Gain [1] Effort and draw [1] card. While this card is in your deck, none of your Burdens can be removed.', null,
  ['Every Burden in your hand is set aside until the fight ends. Gain [1] Effort and draw [1] card for each. While this card is in your deck, none of your Burdens can be removed.', null],
  { wants: 'A toss of any burden from the hand, and a rule of the run that forbids mending while the card is held.', best: true, f: 'In Hendreth no priest may shrive the dead, so somebody eats this instead.',
    from: 'A deed: take the bread at a wake in a village with a death in it, when nobody else will.',
    note: 'Wounds, Debts and Dread become fuel, and none of them ever leaves. The deck to build is the one that should be dead.' });
c('mythic', 'lastcandle', 'The Last Candle', 'trick', 4, null, 'Held. Cannot be played. Unplayed: heal [2] Health. This card can do this [15] times in the whole run. After that it becomes a Dread for the rest of the run.', null,
  ['Held. Cannot be played. Unplayed: heal [2] Health. This card can do this [15] times in the whole run. After that it leaves your deck.', null],
  { wants: 'A counter on one card that lasts across fights, and a card that turns into another when the counter runs out.', f: 'Hollowness has burned one for Saint Elvine every night for thirty years.',
    from: 'A kind of place: the last lit shrine in a barrow or a crypt, taken from the altar after its boss, in place of the place’s relic.',
    note: 'Thirty Health, in a game where Health does not come back. Then a Dread that never leaves.' });
c('mythic', 'borrowedtime', 'Borrowed Time', 'trick', 4, null, 'Cannot be played. Once in a fight, wherever this card is, a loss that would kill you leaves you at [1] Health instead. Your maximum Health is then [3] lower for the rest of the run.', [],
  ['Cannot be played. Once in a fight, wherever this card is, a loss that would kill you leaves you at [1] Health instead. Your maximum Health is then [2] lower for the rest of the run.', null, { spares: 2 }],
  { spares: 3, f: 'The ferryman of Yew Sound can wait, and has said what it will cost.',
    from: 'A deed: die. The first time you fall in a run, the ferryman offers it once, in place of the end.' });
c('mythic', 'oldmaster', 'The Old Master’s Hand', 'trick', 4, 1, 'Once in a fight. For the rest of the fight, every card in your deck is in its upgraded form. While this card is in your deck, none of your cards can be upgraded.', null, { cost: 0 },
  { wants: 'A power that plays every card as its `up` form, and a rule of the run that closes the smith, the shrine and the witch to you.', f: 'Grimbald of Larkwell’s hands shake until there is a sword in them.',
    from: 'A deed: beat a fencing-master in a bout without losing Health, and then sit with him until he dies.' });
c('mythic', 'bookofnames', 'The Book of Names', 'trick', 4, 0, 'Once in a fight. Held. Every card of this enemy is Known, and the enemy’s attack with the highest damage is not played this round. While this card is in your deck, every enemy has [4] more Health.', [['allKnown'], ['delay', true]],
  ['Held. Every card of this enemy is Known, and the enemy’s attack with the highest damage is not played this round. While this card is in your deck, every enemy has [4] more Health.', null],
  { foeHealth: 4, f: 'Oslac’s register. All of Kedrene is in it, and three of them twice.',
    from: 'A kind of boss: the register of an inquisitor or a witchfinder, taken from his table when he is beaten.' });
c('mythic', 'lostbanner', 'The Lost Banner', 'companion', 4, 2, 'Once in a fight. Play every Companion card in your hand and your draw pile at no cost. While this card is in your deck, the attacks of soldiers and deserters deal [2] more damage.', null,
  ['Once in a fight. Play every Companion card in your hand, your draw pile, and your discard pile at no cost. While this card is in your deck, the attacks of soldiers and deserters deal [2] more damage.', null],
  { wants: 'An effect that plays every card of one type from the hand and the draw pile for nothing; the price is the fight term `extraHit` against soldiery.', f: 'The Vigil’s, frozen upright on Hoar Field with six hundred men around it.',
    from: 'A kind of place: carried out of a battlefield or a fallen keep past its boss. Giving it back to its lord ends it, for a legendary of your choosing.' });
c('mythic', 'notchedblock', 'The Notched Block', 'attack', 4, 1, 'Deal {a6}, and [2] more for each different enemy you have slain in this run (up to [30] more). Each enemy that got away or that you let go in this run counts as [1] fewer.', [['hit', [6, 'notches', 2, 30]]],
  ['Deal {a6}, and [2] more for each different enemy you have slain in this run (up to [30] more). Each enemy that got away or that you let go in this run counts as [1] fewer. This attack ignores Guard and Armour.', [['hit', [6, 'notches', 2, 30], { through: true, pierce: true }]]],
  { f: 'From Dorvel. One side was worn out, so they turned it over.',
    from: 'A deed: slay three bosses in a row and spare nothing in their places. The headsman’s block is waiting at the third.',
    note: 'It grows only by killing, in a game that pays you to let men yield.' });
c('mythic', 'bloodsilver', 'Blood Silver', 'trick', 4, 0, 'Spend any amount of coin. For each coin, deal [2] or gain [2] Guard. While this card is in your deck, fights pay you double coin, and you can have no followers.', null,
  ['Spend any amount of coin. For each coin, deal [2] and gain [2] Guard. While this card is in your deck, fights pay you double coin, and you can have no followers.', null],
  { wants: 'A card that asks for an amount of coin and a choice, and two rules of the run: double spoils in coin, no followers.', f: 'Thirty pieces, paid on delivery by any of three courts.',
    from: 'A deed: sell a follower, a patron or a guest to the people looking for them.' });
// ---- expansion 1 (design/cards/expansion-1.md) ----
x('mythic', 'crownunderhill', 'The Crown Under the Hill', 'trick', 4, 0, 'Lasting. This card begins every fight in play. At the start of each round, gain [1] Effort. While this card is in your deck, no enemy breaks and you cannot yield.', [], ['Lasting. This card begins every fight in play. At the start of each round, gain [1] Effort and draw [1] card. While this card is in your deck, no enemy breaks and you cannot yield.', null, { lasts: { each: [['effort', 1], ['draw', 1]], opens: true } }], { lasts: { each: [['effort', 1]], opens: true }, toTheEnd: true, f: 'He lends his gold to anyone. The crown he never lent.', from: 'A deed: take the crown from the sleeper’s head in a barrow, when its last boss has offered gold to leave the crown where it lies.', note: 'Four Effort in every round of every fight. The price is that every fight is to the death, the enemy’s or yours: no enemy let go, no trophy that gets away, no way out.', meets: 'the enemy breaking, yielding', why: 'A fourth Effort for ever, and no fight that ends early.' });
x('mythic', 'marrowstone', 'The Marrowall Stone', 'trick', 4, null, 'Cannot be played. While this card is in your deck, no Wound is added to your deck in a fight. Each time a Wound would be added, your maximum Health is [1] lower for the rest of the run instead.', [], ['Cannot be played. When you draw this card, gain {g4} Guard. While this card is in your deck, no Wound is added to your deck in a fight. Each time a Wound would be added, your maximum Health is [1] lower for the rest of the run instead.', null, { onDraw: [['guard', 4]] }], { noWound: 1, f: 'Marrowall takes a stone for each man. This one was cut early.', from: 'A deed: carry a stone up to the wall for a man who is not dead yet, at a garrison that has not been paid, and take the one the mason hands back.', note: 'A run without Wounds, paid for in maximum Health, one point at a time. It is a dead card in the hand whenever it is drawn.', meets: 'burdens', why: 'Wounds stop being cards and become a count that only goes one way.' });
x('mythic', 'taxseal', 'The Tax Farmer’s Seal', 'trick', 4, null, 'Cannot be played. When you draw this card, gain [3] coin. While this card is in your deck, every enemy has [6] more Health.', [], ['Cannot be played. When you draw this card, gain [5] coin. While this card is in your deck, every enemy has [6] more Health.', null, { onDraw: [['coin', 5]] }], { onDraw: [['coin', 3]], foeHealth: 6, f: 'Four men collect one toll. The seal is why Flaven collects first.', from: 'A deed: take the seal from a toll house or a counting-house when its keeper offers the seal to be let go, and let the keeper go.', note: 'Coin every time it is drawn, in every fight, and a place in the hand lost each time. Every enemy is harder for it.', meets: 'coin', why: 'Makes coin a thing the fight produces, for the cards and services that spend it.' });

// =====================================================================================================================
// BOUND CARDS: in your deck while you carry the gear, keep the follower or have the trait, and gone with it.
// They are never offered. `bound` says what each belongs to. A follower's cards are of the type companion, and count
// for every Order. Tiers here say how hard the thing is to come by, and what its upgrade costs.
// =====================================================================================================================
// followers
c('bound', 'hound', 'The Hound', 'companion', 1, 1, 'Deal {c5} and gain {c5} Guard.', [['hit', 5], ['guard', 5]], ['Held. Deal {c5} and gain {c5} Guard.', null], { f: 'Asks for nothing. Notices everything.', bound: { follower: 'The hound' } });
c('bound', 'hired', 'Hired Blade', 'companion', 0, 1, 'Deal {c10}.', [['hit', 10]], ['Deal {c13}.', [['hit', 13]]], { bound: { follower: 'A hired blade' }, f: 'Paid by the week. Check which week it is.' });
c('bound', 'pilgrim', 'The Pilgrim', 'companion', 1, 1, 'Heal {c1} Health and gain {c4} Guard.', [['heal', 1], ['guard', 4]], ['Litany. Heal {c1} Health and gain {c4} Guard.', null], { f: 'She prays for you. She is honest about the odds.', bound: { follower: 'The pilgrim' } });
c('bound', 'foundling', 'The Foundling', 'companion', 1, 0, 'Draw [1] card and gain {c2} Guard.', [['draw', 1], ['guard', 2]],
  ['Draw [1] card and gain {c2} Guard. Unplayed: gain {c3} Guard.', null, { unplayed: [['guard', 3]] }], { bound: { follower: 'The foundling' }, f: 'She watches your back. Somebody should.' });
c('bound', 'squire', 'The Squire', 'companion', 1, 1, 'Gain {c6} Guard. Your next attack this round deals [4] more damage.', [['guard', 6], ['once', 4]],
  ['Gain {c8} Guard. Your next attack this round deals [6] more damage.', [['guard', 8], ['once', 6]]], { f: 'Holds the horse, hands the lance, learns the trade.', bound: { follower: 'A squire' } });
c('bound', 'surgeon', 'The Barber-Surgeon', 'companion', 2, 1, 'Once in a fight. Heal {c3} Health. A Wound in your hand is set aside until the fight ends.', [['heal', 3], ['toss', 'wound']],
  ['Once in a fight. Heal {c3} Health. A Wound in your hand is removed from your deck for the rest of the run.', [['heal', 3], ['mend', 'wound']]], { bound: { follower: 'A barber-surgeon' }, f: 'Shaves, bleeds, pulls teeth. Ask which before you sit.' });
c('bound', 'fool', 'The Fool', 'companion', 1, 0, 'The enemy deals [4] less damage this round. An even chance: [8] less instead.', [['chance', 0.5, [['cut', 8]], [['cut', 4]]]],
  ['The enemy deals [5] less damage this round. An even chance: [10] less instead.', [['chance', 0.5, [['cut', 10]], [['cut', 5]]]]], { f: 'He falls over. Sometimes at exactly the right moment.', bound: { follower: 'A fool' } });
c('bound', 'bannerman', 'The Banner-Bearer', 'companion', 3, 1, 'The enemy gains {f8} Fear. Gain [1] Effort and take a Companion card from your draw pile into your hand.', [['fear', 8], ['effort', 1], ['fetch', 'companion', 1]],
  ['The enemy gains {f8} Fear. Gain [1] Effort and take up to [2] Companion cards from your draw pile into your hand.', [['fear', 8], ['effort', 1], ['fetch', 'companion', 2]]],
  { bound: { follower: 'A banner-bearer' }, f: 'He carried the raven at Sable Lea, and has never said where he left it.' });
c('bound', 'bowgirl', 'The Poacher’s Daughter', 'companion', 1, 1, 'Deal {c7}. If the enemy shows a Wind-up card, deal {c14} instead.', [['if', 'foeWinding', [['hit', 14]], [['hit', 7]]]],
  ['Held. Deal {c7}. If the enemy shows a Wind-up card, deal {c14} instead.', null], { f: 'Rabbits, mostly. A man is a bigger rabbit.', bound: { follower: 'An archer' }, cond: true });
c('bound', 'ox', 'The Ox', 'companion', 1, 2, 'Deal {c15} and gain {c7} Guard.', [['hit', 15], ['guard', 7]], ['Deal {c18} and gain {c9} Guard.', [['hit', 18], ['guard', 9]]], { f: 'Does not know his own strength. You do.', bound: { follower: 'A big man' } });
c('bound', 'lightfingers', 'Light-Fingers', 'companion', 1, 0, 'Draw [1] card. Gain [1] coin.', [['draw', 1], ['coin', 1]], ['Draw [1] card. Gain [2] coin.', [['draw', 1], ['coin', 2]]],
  { bound: { follower: 'A thief' }, f: 'His, yours, somebody’s. He is not a detail man.' });
c('bound', 'herbwife', 'The Herb-Wife', 'companion', 1, 1, 'The enemy gains {h5} Hex. Lose [1] Health.', [['hex', 5], ['pay', 1]], ['The enemy gains {h5} Hex.', [['hex', 5]]], { f: 'She knows what grows on graves, and what it is for.', bound: { follower: 'A herb-wife' } });
// gear: hand
c('bound', 'sig_falchion', 'Reaver’s Stroke', 'attack', 1, 1, 'Deal {a8}. If the enemy has no Guard left after this attack, the enemy gains [3] Bleed.', [['hit', 8], ['if', 'foeNoGuard', [['bleed', 3]]]],
  ['Deal {a8}. The enemy gains [3] Bleed.', [['hit', 8], ['bleed', 3]]], { f: 'A butcher’s blade that went to war.', bound: { gear: 'Reaver’s Falchion (hand)' } });
c('bound', 'sig_staff', 'Thornwork', 'curse', 1, 1, 'Gain {g5} Guard. The enemy gains {h2} Hex.', [['guard', 5], ['hex', 2]], ['Held. Gain {g5} Guard. The enemy gains {h2} Hex.', null], { f: 'Cut on a hanging day, they say. They would.', bound: { gear: 'Blackthorn Staff (hand)' } });
c('bound', 'sig_blade', 'The Castellan’s Answer', 'attack', 2, 1, 'Deal {a10}. If you have Guard, deal {a15} instead.', [['if', 'guarded', [['hit', 15]], [['hit', 10]]]],
  ['Deal {a12}. If you have Guard, deal {a18} instead.', [['if', 'guarded', [['hit', 18]], [['hit', 12]]]]], { f: 'It has held a gate before. It expects to again.', bound: { gear: 'The Castellan’s Blade (hand)' }, cond: true });
c('bound', 'sig_hammer', 'Crack the Shell', 'attack', 1, 2, 'Deal {a16}. The enemy loses [2] Armour for the rest of the fight.', null, ['Deal {a20}. The enemy loses [2] Armour for the rest of the fight.', null],
  { f: 'Plate keeps out swords. It was not asked about this.', bound: { gear: 'War Hammer (hand)' }, wants: 'An effect that lowers the enemy’s Armour.' });
c('bound', 'sig_spear', 'Set the Spear', 'guard', 1, 1, 'Gain {g7} Guard. If the enemy attacks this round, deal {a9}.', [['guard', 7], ['if', 'foeAttacks', [['hit', 9]]]],
  ['Held. Gain {g7} Guard. If the enemy attacks this round, deal {a9}.', null], { f: 'Made for boar. A boar also comes straight on.', bound: { gear: 'Boar Spear (hand)' }, cond: true });
c('bound', 'sig_bill', 'Hook and Pull', 'attack', 1, 1, 'The enemy loses up to [8] Guard. Then deal {a8}. The enemy deals [3] less damage this round.', [['breakGuard', 8], ['hit', 8], ['cut', 3]],
  ['The enemy loses up to [10] Guard. Then deal {a10}. The enemy deals [4] less damage this round.', [['breakGuard', 10], ['hit', 10], ['cut', 4]]], { f: 'A hedging tool. Men are a kind of hedge.', bound: { gear: 'Bill-Hook (hand)' } });
c('bound', 'sig_scourge', 'The Scourge', 'attack', 1, 1, 'Blood [2]. Deal {a11}. Litany [2].', [['pay', 2], ['hit', [11, 'litany', 2]]], ['Blood [1]. Deal {a11}. Litany [2].', [['pay', 1], ['hit', [11, 'litany', 2]]]],
  { bound: { gear: 'Penitent’s Scourge (hand)' }, best: true, f: 'The first stroke is always for yourself.' });
// gear: off hand
c('bound', 'sig_dirk', 'Off-Hand Dirk', 'attack', 0, 0, 'Deal {a3}. Follow-up: deal {a6} instead.', [['if', 'attacked', [['hit', 6]], [['hit', 3]]]],
  ['Deal {a4}. Follow-up: deal {a8} instead.', [['if', 'attacked', [['hit', 8]], [['hit', 4]]]]], { bound: { gear: 'Long Dirk (off hand)' }, cond: true });
c('bound', 'sig_buckler', 'Buckler Punch', 'attack', 0, 0, 'Deal {a3} and gain {g3} Guard.', [['hit', 3], ['guard', 3]], ['Deal {a3} and gain {g3} Guard. Draw [1] card.', [['hit', 3], ['guard', 3], ['draw', 1]]], { bound: { gear: 'Buckler (off hand)' } });
c('bound', 'sig_kite', 'Shield Bash', 'attack', 1, 1, 'Deal {a0}, and [1] more for each Guard you have (up to [16] more).', [['hit', [0, 'guard', 1, 16]]],
  ['Deal {a0}, and [1] more for each Guard you have (up to [22] more).', [['hit', [0, 'guard', 1, 22]]]], { f: 'Three feet of limewood, moving quickly.', bound: { gear: 'Kite Shield (off hand)' }, cond: true });
c('bound', 'sig_sling', 'Sling Stone', 'attack', 0, 0, 'Held. Deal {a4}.', [['hit', 4]], ['Held. Deal {a4}. If the enemy shows a Wind-up card, deal {a10} instead.', [['if', 'foeWinding', [['hit', 10]], [['hit', 4]]]]], { bound: { gear: 'Sling (off hand)' } });
c('bound', 'sig_maingauche', 'Left-Hand Parry', 'guard', 1, 0, 'Gain {g4} Guard. Follow-up: gain {g8} instead.', [['if', 'attacked', [['guard', 8]], [['guard', 4]]]],
  ['Gain {g5} Guard. Follow-up: gain {g10} instead.', [['if', 'attacked', [['guard', 10]], [['guard', 5]]]]], { f: 'The right hand talks. The left one listens.', bound: { gear: 'Parrying Dagger (off hand)' }, cond: true });
// gear: body and feet
c('bound', 'sig_mail', 'Trust the Mail', 'guard', 1, 0, 'Once in a fight. Gain {g8} Guard.', [['guard', 8]], ['Once in a fight. Gain {g8} Guard. You cannot get a Wound this round.', [['guard', 8], ['turn', 'noWound']]], { f: 'Four thousand rings. Any one can save you.', bound: { gear: 'Mail Shirt (body)' } });
c('bound', 'sig_harness', 'Steel Front', 'guard', 2, 1, 'Gain {g9} Guard. You cannot get a Wound this round.', [['guard', 9], ['turn', 'noWound']],
  ['Held. Gain {g9} Guard. You cannot get a Wound this round.', null], { f: 'Somebody was paid a great deal to make this hard to kill.', bound: { gear: 'The Castellan’s Harness (body)' } });
c('bound', 'sig_courier', 'Light Feet', 'trick', 1, 0, 'Once in a fight. Gain [1] Effort.', [['effort', 1]], ['Once in a fight. Gain [1] Effort and draw [1] card.', [['effort', 1], ['draw', 1]]], { f: 'Good boots are the cheapest armour.', bound: { gear: 'Courier’s Boots (feet)' } });
// gear: charms
c('bound', 'sig_hare', 'Rub the Foot', 'trick', 0, 0, 'Once in a fight. Discard your hand and draw the same number of cards. This costs no Nerve.', null,
  ['Once in a fight. Discard your hand and draw the same number of cards. This costs no Nerve, and every Thrown effect happens.', null],
  { bound: { gear: 'Hare’s Foot (charm)' }, wants: 'The Nerve action as an effect that spends no Nerve (and, for the upgrade, runs `thrown`).' });
c('bound', 'sig_knuckle', 'Kiss the Knuckle', 'trick', 1, 0, 'Once in a fight. Up to [3] Dread in your hand are set aside until the fight ends.', [['toss', 'dread'], ['toss', 'dread'], ['toss', 'dread']],
  ['Once in a fight. Up to [3] Dread in your hand are set aside until the fight ends. Draw [1] card.', [['toss', 'dread'], ['toss', 'dread'], ['toss', 'dread'], ['draw', 1]]], { f: 'Saint Velian’s, the seller swore. Hazel Priory counts its own every feast.', bound: { gear: 'Saint’s Knuckle (charm)' } });
c('bound', 'sig_crown', 'The Crown Speaks', 'trick', 3, 0, 'Once in a fight. The enemy gains {f14} Fear. A Dread is added to your discard pile for this fight.', [['fear', 14], ['burden', 'dread']],
  ['Once in a fight. The enemy gains {f14} Fear.', [['fear', 14]]], { bound: { gear: 'The Pale Crown (charm)' }, f: 'It has Earl Cenric’s voice, and it is asking about the rent.' });
// gear: pack
c('bound', 'sig_lantern', 'Raise the Lantern', 'trick', 1, 0, 'Once in a fight. For the rest of the fight, you see the cards the enemy will play next round. This round, Bodiless enemies take full damage from your attacks.', [['foresee', 1], ['turn', 'blessed']],
  ['Once in a fight. For the rest of the fight, you see the cards the enemy will play next round. This round, Bodiless enemies take full damage from your attacks. Draw [1] card.', [['foresee', 1], ['turn', 'blessed'], ['draw', 1]]],
  { f: 'Light enough to see what is coming. No more.', bound: { gear: 'Horn Lantern (pack)' } });
c('bound', 'sig_rope', 'Tangle', 'trick', 0, 1, 'Once in a fight. The enemy deals [6] less damage this round and next round.', [['cut', 6], ['cutNext', 6]], { cost: 0 }, { bound: { gear: 'Rope and Irons (pack)' } });
c('bound', 'sig_picks', 'Find the Gap', 'attack', 0, 1, 'Deal {a7}. This attack ignores Armour.', [['hit', 7, { pierce: true }]], ['Deal {a7}. This attack ignores Guard and Armour.', [['hit', 7, { pierce: true, through: true }]]], { bound: { gear: 'Thief’s Picks (pack)' } });
c('bound', 'sig_seal', 'Wave the Seal', 'trick', 1, 0, 'Once in a fight. Can only be played against an enemy that serves a lord. The enemy is Stalled this round.', null,
  ['Once in a fight. Can only be played against an enemy that serves a lord. The enemy is Stalled this round, and you draw [1] card.', null],
  { f: 'The wax is real. The rest is confidence.', bound: { gear: 'Forged Seal (pack)' }, wants: 'A question on the enemy’s kind (it serves a lord); the effect is `stall`.', cond: true });
c('bound', 'sig_horn', 'Sound the Horn', 'trick', 1, 1, 'Once in a fight. Take every Companion card from your draw pile into your hand.', [['fetch', 'companion', 9]], { cost: 0 }, { f: 'Three notes. They know what three notes means.', bound: { gear: 'Hunting Horn (pack)' }, cond: true });
c('bound', 'sig_whet', 'Whetted Edge', 'trick', 0, 1, 'Once in a fight. Your attacks deal [2] more damage for the rest of the fight.', [['power', 'edge', 2]], { cost: 0 }, { bound: { gear: 'Whetstone (pack)' } });
// pack goods: used up
c('bound', 'use_salve', 'Pot of Salve', 'trick', 0, 0, 'Used up. Heal [6] Health.', [['heal', 6]], ['Used up. Heal [10] Health.', [['heal', 10]]], { bound: { gear: 'A pot of salve in the pack' } });
c('bound', 'use_linen', 'Clean Linen', 'trick', 0, 1, 'Used up. A Wound in your hand is removed from your deck for the rest of the run.', [['mend', 'wound']], { cost: 0 }, { bound: { gear: 'Linen in the pack' }, cond: true });
c('bound', 'use_holywater', 'Holy Water', 'trick', 1, 0, 'Used up. The Dead lose [12] Health when the round ends. Anyone else gets wet.', [['if', 'dead', [['doom', 0, 12]]]],
  ['Used up. The Dead lose [18] Health when the round ends. Anyone else gets wet.', [['if', 'dead', [['doom', 0, 18]]]]], { f: 'Blessed at Thessane, or so the seller swore, three realms from Thessane.', bound: { gear: 'A flask in the pack' }, cond: true });
c('bound', 'use_smoke', 'Smoke-Pot', 'trick', 1, 0, 'Used up. You escape. The fight ends, and you win nothing from it.', null, ['Used up. You escape. The fight ends, and you keep what you had already won in it.', null],
  { f: 'Courage is one thing. This is another, and cheaper.', bound: { gear: 'A smoke-pot in the pack' }, wants: 'An effect that ends the fight as a flight.' });
c('bound', 'use_nightshade', 'Nightshade', 'curse', 1, 0, 'Foul. Used up. The enemy gains {h6} Hex.', [['hex', 6]], ['Used up. The enemy gains {h6} Hex.', null], { f: 'A drop for sleep. Two for the long sleep.', bound: { gear: 'A vial in the pack' } });
c('bound', 'use_firepot', 'Fire-Pot', 'attack', 2, 1, 'Used up. Deal {a16}, and [4] more for each member of the enemy’s band still standing (up to [24] more). A single enemy counts as [1] member. This attack ignores Guard.', [['hit', [16, 'men', 4, 24], { through: true }]],
  ['Used up. Deal {a20}, and [5] more for each member of the enemy’s band still standing (up to [30] more). A single enemy counts as [1] member. This attack ignores Guard.', [['hit', [20, 'men', 5, 30], { through: true }]]],
  { bound: { gear: 'A pot of pitch in the pack' }, f: 'Pitch, a rag, and somebody else’s thatch.' });
c('bound', 'use_spirits', 'Strong Spirits', 'trick', 0, 0, 'Used up. Gain [2] Effort. Next round you draw [1] card fewer.', [['effort', 2], ['drawNext', -1]], ['Used up. Gain [2] Effort.', [['effort', 2]]], { bound: { gear: 'A flask in the pack' } });
// traits and origins
c('bound', 'tr_forhire', 'Earn It', 'attack', 1, 1, 'Deal {a9}, and [1] more for each 5 coin you have (up to [6] more).', [['hit', [9, 'coin', 0.2, 6]]],
  ['Deal {a9}, and [1] more for each 4 coin you have (up to [8] more).', [['hit', [9, 'coin', 0.25, 8]]]], { bound: { trait: 'For Hire' }, best: true, f: 'A full purse steadies the hand. So does an empty one, differently.' });
c('bound', 'tr_sight', 'I Saw This', 'trick', 1, 0, 'Once in a fight. For the rest of the fight, you see the cards the enemy will play next round. Draw [1] card.', [['foresee', 1], ['draw', 1]],
  ['Once in a fight. For the rest of the fight, you see the cards the enemy will play next round. Draw [2] cards.', [['foresee', 1], ['draw', 2]]], { f: 'She has watched this before, from further off.', bound: { trait: 'The Sight' } });
c('bound', 'tr_marked', 'Show the Brand', 'trick', 1, 0, 'Once in a fight. The enemy gains {f8} Fear.', [['fear', 8]], ['Once in a fight. The enemy gains {f8} Fear and is Weakened this round.', [['fear', 8], ['weak', 1]]], { f: 'They burned it in so that everyone would know. Everyone does.', bound: { trait: 'Branded' } });
c('bound', 'tr_touched', 'Barrow-Chill', 'curse', 1, 1, 'The enemy gains {h3} Hex. If you have a Dread in your hand, the enemy gains {h6} Hex instead.', [['if', 'dreadHand', [['hex', 6]], [['hex', 3]]]],
  ['The enemy gains {h4} Hex. If you have a Dread in your hand, the enemy gains {h7} Hex instead.', [['if', 'dreadHand', [['hex', 7]], [['hex', 4]]]]], { f: 'Something came home with you from the Cold Graves, and sits nearest the fire.', bound: { trait: 'Barrow-touched' }, cond: true });
c('bound', 'tr_scarred', 'Seen Worse', 'guard', 1, 0, 'Gain {g4} Guard. If the enemy shows an attack that deals [12] or more, gain {g12} Guard instead.', [['if', { shows: 12 }, [['guard', 12]], [['guard', 4]]]],
  ['Gain {g5} Guard. If the enemy shows an attack that deals [10] or more, gain {g14} Guard instead.', [['if', { shows: 10 }, [['guard', 14]], [['guard', 5]]]]],
  { f: 'This? This is not the worst one.', bound: { trait: 'Scarred' }, cond: true });
c('bound', 'tr_pact', 'What Is Owed', 'curse', 2, 0, 'Once in a fight. Blood [3]. Double the enemy’s Hex.', [['pay', 3], ['hexTimes', 2]], ['Once in a fight. Blood [2]. Double the enemy’s Hex.', [['pay', 2], ['hexTimes', 2]]],
  { f: 'The King Under the Hill does not send reminders. He sends a man.', bound: { trait: 'Pact-bound' }, cond: true, note: 'The second doubler in the game, and the reason Blight should be one to a deck.' });
c('bound', 'tr_oathbound', 'By My Oath', 'guard', 1, 1, 'Oath. Gain {g8} Guard, and [2] more for each Oath in your deck (up to [10] more).', [['guard', [8, 'oaths', 2, 10]]],
  ['Oath. Gain {g10} Guard, and [2] more for each Oath in your deck (up to [12] more).', [['guard', [10, 'oaths', 2, 12]]]], { f: 'The lord is dead. The oath did not notice.', bound: { trait: 'Oathbound' } });
c('bound', 'tr_hood', 'The Hood', 'trick', 1, 0, 'The enemy gains {f4} Fear. Your next attack this round deals [4] more damage.', [['fear', 4], ['once', 4]],
  ['The enemy gains {f4} Fear. Your next attack this round deals [4] more damage. Draw [1] card.', [['fear', 4], ['once', 4], ['draw', 1]]], { bound: { trait: 'The Hood' }, f: 'Nobody has ever asked him to take it off.' });
c('bound', 'tr_drill', 'The Front Rank', 'companion', 1, 0, 'Gain {c3} Guard. Your next attack this round deals [3] more damage.', [['guard', 3], ['once', 3]],
  ['Gain {c4} Guard. Your next attack this round deals [5] more damage.', [['guard', 4], ['once', 5]]], { bound: { trait: 'Drilled' }, f: 'Six men who do what they are told. Rarer than it sounds.' });
c('bound', 'tr_markstaff', 'The Marking Staff', 'attack', 1, 1, 'Deal {a8}. Stance: the enemy deals [6] less damage this round.', [['hit', 8]], ['Deal {a10}. Stance: the enemy deals [8] less damage this round.', [['hit', 10]], { stance: [['cut', 8]] }],
  { stance: [['cut', 6]], cond: true, bound: { gear: 'Marking Staff' }, f: 'A notch for every parish. Three for every argument.' });

// =====================================================================================================================
// BURDENS: no rarity, no upgrade. Each takes a place in the hand. `how` says what lifts it.
// =====================================================================================================================
c('burden', 'wound', 'Wound', 'burden', 0, null, 'Cannot be played. When you draw this card, it takes up [1] place in your hand for that round.', [], null, { how: 'A leech, clean linen, Lay On Hands.' });
c('burden', 'deepwound', 'Deep Wound', 'burden', 0, null, 'Cannot be played. When you draw this card, lose [1] Health.', [], null, { onDraw: [['pay', 1]], how: 'A leech makes it a Wound.' });
c('burden', 'scar', 'Scar', 'burden', 0, null, 'Cannot be played. In a round in which you draw this card, you cannot get a Wound.', [], null, { onDraw: [['turn', 'noWound']], how: 'It does not mend. Some would not want it to.' });
c('burden', 'bleeding', 'Bleeding', 'burden', 0, 1, 'If this card is in your hand when the round ends, lose [2] Health. You can play this card for [1] Effort. Then it is set aside until the fight ends.', [], null,
  { traits: ['once'], unplayed: [['pay', 2]], how: 'Gone when the fight ends.' });
c('burden', 'irons', 'Irons', 'burden', 0, 2, 'In a round in which you draw this card, your attacks deal [3] less damage. You can play this card for [2] Effort. Then this penalty ends, and this card is set aside until the fight ends.', [['edge', 3]], null,
  { traits: ['once'], onDraw: [['edge', -3]], how: 'A smith strikes them off.' });
c('burden', 'pox', 'The Pox', 'burden', 0, null, 'Cannot be played. When you draw this card, the first card you play this round costs [1] Effort more.', [], null,
  { onDraw: [['turn', 'tax', 1]], how: 'An infirmary cures it.' });
c('burden', 'doubt', 'Doubt', 'burden', 0, null, 'Cannot be played. When you draw this card, [1] other card in your hand is discarded at random. A Burden is never discarded this way.', [], null, { onDraw: [['discardRandom', 1]], how: 'A shrine, or a fight won without spending Nerve.' });
c('burden', 'guilt', 'Guilt', 'burden', 0, null, 'Cannot be played. While this card is in your hand, you cannot play Oath or Litany cards.', [], null,
  { forbids: ['oath', 'litany'], how: 'Confession lifts it.' });
c('burden', 'brokenoath', 'Broken Oath', 'burden', 0, null, 'Cannot be played. In a round in which you draw this card, your attacks deal [2] less damage.', [], null,
  { onDraw: [['edge', -2]], how: 'Kept at Last turns it back into the Oath card it was. One that was a broken promise has no card to turn back into. What removes a Burden removes either.', note: 'One card under two ids: the engine calls it `broken` (see ALIASES), and Kept at Last mends it under either.' });
c('burden', 'debt', 'Debt', 'burden', 0, 0, 'When you draw this card, you have [1] less Effort this round. You can play this card for [6] coin. Then it is removed from your deck for the rest of the run.', [['coin', -6]], null,
  { traits: ['used'], onDraw: [['effort', -1]], needs: { coin: 6 }, needsText: 'Needs 6 coin.', how: 'Pay it, in a fight or to the lender.' });
c('burden', 'dread', 'Dread', 'burden', 0, null, 'Cannot be played. This card is removed from your deck when this fight ends. If you receive it outside a fight, it is removed when your next fight ends.', [], null, { how: 'Gone when the fight ends, drawn or not. Unshaken, Cast Out and a saint’s knuckle put it out sooner.' });
c('burden', 'rot', 'Grave-Rot', 'burden', 0, null, 'Cannot be played. If this card is in your hand when the round ends, lose [1] Health.', [], null, { unplayed: [['pay', 1]], how: 'An infirmary cures it.' });
c('burden', 'fenwater', 'Fen-Water', 'burden', 0, null, 'Cannot be played. When you draw this card, the next Guard card you play this round gives [4] less Guard.', [], null, { onDraw: [['guardOnce', -4]], how: 'A night by a fire.' });
c('burden', 'promise', 'A Promise', 'burden', 0, null, 'Cannot be played. When you draw this card, gain {g2} Guard. When you keep the promise, this card becomes the card that the errand pays. If you break the promise, this card becomes a Broken Oath.', [], null, { onDraw: [['guard', 2]], how: 'Keep the promise. Nothing else lifts it, and breaking it makes it a Broken Oath.' });
c('burden', 'evilluck', 'Evil Luck', 'burden', 0, null, 'Cannot be played. When you draw this card, there is an even chance that you have [1] less Effort this round.', [], null, { onDraw: [['chance', 0.5, [['effort', -1]], []]], how: 'A hedge-witch, for a price.' });
c('burden', 'shame', 'Shame', 'burden', 0, null, 'Cannot be played. This card is removed from your deck when you next win a fight in which you could have yielded.', [], null, { how: 'Win a fight you could have yielded.' });
c('burden', 'caltrop', 'Caltrops Underfoot', 'burden', 0, 1, 'When you draw this card, lose [2] Health. You can play this card for [1] Effort. Then it is set aside until the fight ends.', [], null, { traits: ['once'], onDraw: [['pay', 2]], how: 'Gone when the fight ends.' });
c('burden', 'illwished', 'Ill-Wished', 'burden', 0, null, 'Cannot be played. When you draw this card, lose [2] Health.', [], null, { onDraw: [['pay', 2]], how: 'A hedge-witch lifts it, or the death of whoever wished it.' });
c('burden', 'weariness', 'Weariness', 'burden', 0, null, 'Cannot be played. This card is removed from your deck when this fight ends.', [], null, { how: 'Gone when the fight ends. One joins your deck each round from the ninth.' });

//==CARDS==

// what counts as carrying a school's word when make-cards.js counts them: a pattern in the text, or a kind of card
// (a card that costs 2 is Heavy without saying so; a cheap attack is what a Follow-up follows; a companion's card is what an Order follows)
const CARRIES = {
  heavy: { minCost: 2, re: 'Heavy|Wind-up|more Effort|attack deals|attack this round deals' },
  quick: { type: 'attack', maxCost: 1, re: 'Follow-up|attacked twice|each attack|attacks deal|already played|last card|attack you have made' },
  curse: { re: 'Hex' }, bleed: { re: 'Bleed|bleeding' }, fear: { re: 'Fear|breaks' }, faith: { re: 'Litany' }, oath: { re: 'Oath' }, foul: { re: 'Foul|Open' },
  blood: { re: 'Blood \\d|Raw|Wound|Health you are missing|Health or less|Lose \\d Health' },
  nerve: { re: 'Unplayed|Held|Thrown|Steel|Nerve' },
  counter: { type: 'guard', re: 'Unmarked|Guard you have|have \\[\\d+\\] Guard|Guard is not removed|shows an attack|lose more than' },
  company: { type: 'companion', re: 'Order|[Cc]ompanion' },
  tempo: { re: 'Read|Known|Goad|shows no attack|Wind-up|If the enemy attacks|Stalled|next round' },
  loft: { re: 'Stance' },
};
for (const s in CARRIES) SCHOOLS[s].carries = CARRIES[s];

// =====================================================================================================================
// What the cards above do not say
// =====================================================================================================================
const MYTHIC_RULES = [
  'A mythic is in no school and in no offer. It is never sold and never a fight’s spoil. It comes from the deed its `from` names, and from nowhere else.',
  'A run seeds two of them among its places. Most runs find neither. Rumour, a mark on the map or a follower’s story tells you one is near, and never what the deed is.',
  'You may hold two. A third must replace one, and a replaced mythic is gone from the run.',
  'A mythic cannot be laid down at a shrine or cut by a service. Its `from` or its own text says how it ends, where it ends at all.',
  'Each one changes a rule of the run and names its price on the card. A mythic that is only a bigger number is a legendary and belongs in a school.',
  'Its upgrade is a second deed, set by the world, never a price in coin.',
];

// ids of the first pass that are gone, and what took their place
const REMOVED = {
  debt_r: { reason: 'It was the revised Debt, kept beside the old one for comparison. The revision is now the Debt.', by: 'debt' },
};
// the fight engine turns a broken Oath into the card `broken`; here that card is `brokenoath`, the first pass’s id
const ALIASES = { broken: 'brokenoath' };
CARDS.brokenoath.art = 'brand';   // so that it wears the same picture under both ids

// ---- ORIGINS: eight starting characters. Each opens two schools. deck: 7 plain cards, one common of each school, one card of its own.
// fig: a figure of art/manifest.json. The first three are the heroes of play/road/world.js with their numbers kept.
const ORIGINS = {
  sworn: { name: 'The Sworn', fig: 'hedge-knight', line: 'The oath outlived the lord.', body: 26, coin: 8,
    attr: { might: 3, finesse: 1, wits: 1, will: 3, presence: 2 }, schools: ['oath', 'counter'], own: 'tr_oathbound', trait: 'Oathbound',
    deck: ['strike', 'strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'vowshield', 'deflect', 'tr_oathbound'],
    bad: 'Weak against: Armour, and enemies that do not attack. This character has high numbers and few special effects. With Finesse 1, Guard cards give only their printed Guard. A Foul card played from this deck would turn every Oath card into a Broken Oath.' },
  sellsword: { name: 'The Sellsword', fig: 'hired-blade', line: 'Loyal while the purse is heavy.', body: 22, coin: 14,
    attr: { might: 2, finesse: 3, wits: 2, will: 2, presence: 2 }, schools: ['quick', 'foul'], own: 'tr_forhire', trait: 'For Hire',
    deck: ['strike', 'strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'twin', 'lowblow', 'tr_forhire'],
    bad: 'Weak against: Armour, and a single big enemy attack. This character deals damage with many small attacks, and Armour lowers each of them. The Guard cards of this character are small. This character plays Foul cards, so Oath cards are of no use in this deck.' },
  crone: { name: 'The Crone', fig: 'bog-witch', line: 'Knows what the midwife buried.', body: 20, coin: 8,
    attr: { might: 0, finesse: 1, wits: 4, will: 3, presence: 2 }, schools: ['curse', 'tempo'], own: 'tr_sight', trait: 'The Sight',
    deck: ['strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'guard', 'murmur', 'tell', 'tr_sight'],
    bad: 'Weak against: short fights and fights with a limit of rounds. This character has Might 0, so attacks deal only their printed damage. Hex needs several rounds to work, and this character has only 20 Health to last them. In the first rounds against a new enemy no card is Known, so Read effects do not happen.' },
  deserter: { name: 'The Deserter', fig: 'deserter', line: 'He left before the end. So he saw the end coming.', body: 24, coin: 6,
    attr: { might: 3, finesse: 2, wits: 1, will: 2, presence: 2 }, schools: ['blood', 'foul'], own: 'tr_scarred', trait: 'Scarred',
    deck: ['strike', 'strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'redhand', 'knee', 'tr_scarred'],
    bad: 'Weak against: a long run. Blood cards cost Health, and Health is not restored after a fight. This character starts with 6 coin, too little to pay a healer early. This character plays Foul cards, so Oath cards are of no use in this deck.' },
  penitent: { name: 'The Penitent', fig: 'flagellant', line: 'Whatever it was, he has not finished paying.', body: 24, coin: 4,
    attr: { might: 2, finesse: 1, wits: 2, will: 4, presence: 1 }, schools: ['faith', 'blood'], own: 'sig_scourge', gear: 'Penitent’s Scourge',
    deck: ['strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'guard', 'psalm', 'clench', 'sig_scourge'],
    bad: 'Weak against: the first 3 rounds of every fight. The Litany count starts at 0 in each fight, so Litany cards are weak at first, and Blood cards cost Health. Guilt, a Burden, stops this character playing Litany cards while it is in the hand.' },
  executioner: { name: 'The Executioner', fig: 'executioner', line: 'Good at one thing. It was always going to come up.', body: 28, coin: 8,
    attr: { might: 4, finesse: 0, wits: 1, will: 2, presence: 3 }, schools: ['heavy', 'fear'], own: 'tr_hood', trait: 'The Hood',
    deck: ['strike', 'strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'hew', 'bellow', 'tr_hood'],
    bad: 'Weak against: enemies that play several small cards each round, and enemies that have Guard in the round this character attacks. This character plays 1 big attack a round. With Finesse 0, Guard cards give only their printed Guard. The Dead take no Fear.' },
  sergeant: { name: 'The Sergeant', fig: 'sergeant', line: 'Twenty years of other men’s wars, and a voice to show for it.', body: 24, coin: 10,
    attr: { might: 2, finesse: 2, wits: 1, will: 2, presence: 4 }, schools: ['company', 'counter'], own: 'tr_drill', trait: 'Drilled',
    deck: ['strike', 'strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'flank', 'deflect', 'tr_drill'],
    bad: 'Weak against: a hand with no Companion card in it, because then no Order effect happens. Dread and other Burdens take up the places of Companion cards in the hand.' },
  huntsman: { name: 'The Huntsman', fig: 'hound-keeper', line: 'He is not in a hurry. The dog is.', body: 22, coin: 8,
    attr: { might: 3, finesse: 2, wits: 2, will: 2, presence: 1 }, schools: ['bleed', 'nerve'], own: 'hound',
    deck: ['strike', 'strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'gash', 'waitopening', 'hound'],
    bad: 'Weak against: the Dead, who cannot Bleed, and enemies that do not attack, because Bleed takes Health from the enemy only when the enemy attacks. With Presence 1, Companion cards such as The Hound have only their printed numbers.' },
};
// the ninth: the first character of design/cards/next, here for the playtest of Stance. The proposal pairs the Loft with a school that is not built yet, so this character opens A Thousand Cuts beside it.
ORIGINS.boundswalker = { name: 'The Bounds-Walker', fig: 'pilgrim', line: 'He knows where every parish ends. He has buried somebody on most of the lines.', body: 24, coin: 8,
  attr: { might: 2, finesse: 3, wits: 1, will: 3, presence: 1 }, schools: ['loft', 'quick'], own: 'tr_markstaff', gear: 'Marking Staff',
  deck: ['strike', 'strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'lo_point', 'jab', 'tr_markstaff'],
  bad: 'Weak against: enemies that play several attacks in a round, because only 1 Stance effect happens each round. Only the last card you play counts, so drawing several Stance cards in one hand wastes most of them. This character has Might 2 and no card that deals high damage, so an enemy with much Health or Armour takes many rounds.' };

// ---- REWARDS: how cards reach the deck. A proposal in numbers for the world to use. Shares are per card shown.
const REWARDS = {
  offer: {
    what: 'After a fight you are shown three cards and take one or none.',
    slots: [
      'With two schools open: one card from each school, and a third that is plain steel three times in four and a school card otherwise. A quarter of what you see is plain steel.',
      'With three schools open: one card from each school; each has one chance in five of being plain steel in its place. A fifth of what you see is plain steel.',
      'Never two copies of a card in one offer. A card you hold two copies of is shown half as often. A legendary you hold is never shown again.',
    ],
    tierShare: {   // per card shown: [common, uncommon, rare, legendary], by how deep the place is
      early: [62, 32, 6, 0],     // places 1 and 2
      mid:   [48, 38, 13, 1],    // places 3 and 4
      late:  [36, 40, 21, 3],    // place 5 and after
    },
    rarePity: 'Each offer that shows no rare adds 3 to the rare share of the next, until one is shown.',
    poolTiers: 'Plain steel has no legendaries. Its rares come at half the rare share; the other half falls to uncommon.',
    count: 'A long run shows about 30 offers, so about 35 cards of each open school: every common and uncommon about twice, each rare about once. Twenty cards a school is sized to that.',
  },
  thirdSchool: {
    when: 'Offered once, by the boss that ends the third place, and again by each later boss until it is taken. Three is the most a character may open.',
    choice: 'Three schools are shown. One is a partner (`with`) of a school you hold; two are drawn at random from the rest. A school listed `against` one of yours can come up, and its warning is shown with it.',
    cost: 'It is taken in place of that boss’s card. Elsewhere a master may teach the school he keeps for 40 coin: a fencing-master, a hedge-witch, a chaplain, a captain of a free company.',
    comesWith: 'Two commons of the new school, chosen from four, so that it works from the day it is opened.',
    price: 'The real price is the offers: with three schools, each one’s share of what you are shown falls from three eighths to about a quarter.',
  },
  legendary: {
    rule: 'One copy of each in a run. A character with two schools has four in reach, with three schools six.',
    boss: 'A boss shows three cards with at least one rare. Each card has a chance to be a legendary of an open school: 15 in 100 at the first two bosses, 30 at the third and fourth, 45 after. Each boss that shows none adds 15 to the next.',
    sure: 'The first boss at the third place or later, if you hold no legendary, shows two of them, one from each of your first schools. So a run that reaches its third place has been offered a legendary.',
    parting: 'A place’s parting gift may be one, named before you choose it: the abbot’s blessing, the captain’s own trick.',
    quest: 'A quest may name a legendary as its reward when it is given, so that you can work toward the card your deck wants.',
    ordinary: 'In an ordinary offer: none early, 1 card in 100 in the middle places, 3 in 100 late. That is about one late offer in eleven.',
    expected: 'About two offered in a run of six places, and one or two taken.',
  },
  mythic: {
    rule: 'Never in an offer, a shop or a boss’s spoils. Only from the deed named on the card. See MYTHIC_RULES.',
    seeded: 'Two deeds are seeded in a run, out of thirteen. The target is that about one run in four ends with a mythic in the deck.',
  },
  upgrade: {
    rule: 'An upgrade turns one card into its `up` form, for good. A card is upgraded once. Burdens are never upgraded.',
    price: 'Where coin is asked: 10 for a common, 16 for an uncommon, 27 for a rare. Legendaries and mythics are never upgraded for coin.',
    expected: 'A long run upgrades six to nine cards of a deck of twenty to twenty-five.',
    ways: [
      { who: 'A smith', what: 'Attack and guard cards of plain steel, the Headsman’s Trade, the Wall, A Thousand Cuts and the Bleeder. Bound cards of weapons and armour.', price: 'Coin. One card a visit.' },
      { who: 'A fencing-master', what: 'Any attack or trick of A Thousand Cuts, the Wall, the Reader or the Headsman’s Trade.', price: 'A bout. Win it and the lesson is free; lose it and you pay, in coin and a little Health.' },
      { who: 'A hedge-witch', what: 'Curse cards, and any card that gives Hex or Fear.', price: 'Coin, or Health, or a burden taken in trade: Ill-Wished, Evil Luck.' },
      { who: 'A shrine, a chaplain, a hermit', what: 'Oath cards and Litany cards.', price: 'An offering, a vow (A Promise joins your deck), or a card laid down for good.' },
      { who: 'A leech or a barber-surgeon', what: 'Blood cards and Raw cards of the Red Ledger.', price: '2 Health, or coin.' },
      { who: 'A fence, a thieves’ fair', what: 'Foul cards.', price: 'Coin, or a job done for the house.' },
      { who: 'The lists, a tourney field', what: 'Heavy cards.', price: 'A pass ridden and won. Lost, it costs a Wound.' },
      { who: 'A hermitage, a night’s watch, any rest', what: 'Cards of Cold Nerve; at a camp, any one common.', price: 'The rest itself: you upgrade in place of healing.' },
      { who: 'A veteran, a muster, a free company’s captain', what: 'The Company’s orders and hands.', price: 'Coin, or a round of drink and a night lost.' },
      { who: 'A gallows field, a battlefield', what: 'Fear cards.', price: 'A deed: three enemies let go or got away since you last came by.' },
      { who: 'A hunter’s lodge, a shambles', what: 'Bleed cards.', price: 'Coin, or game brought in.' },
      { who: 'A gaming house, a scriptorium', what: 'Cards of the Reader.', price: 'A game won, or a thing told that the house did not know.' },
      { who: 'A follower', what: 'That follower’s own Bound card.', price: 'Their demand, met. It cannot be bought.' },
      { who: 'A trait', what: 'The trait’s own Bound card.', price: 'The trait’s deed, set by the world: three contracts kept for the Sellsword, a vow kept for the Sworn.' },
      { who: 'A boss', what: 'Any one card, as one of the spoils to choose from: the card, the upgrade or the purse.', price: 'The fight.' },
      { who: 'An event', what: 'A card at random, or one of a named type.', price: 'Whatever the event asks.' },
      { who: 'A legendary', what: 'Its own upgrade.', price: 'Never coin. The school’s own master, found once in a run, or a boss beaten in a fight in which the card was played.' },
    ],
  },
};

// ---- THE PROCESS: how this file grows. Printed at the top of cards.md.
const PROCESS = {
  school: [
    'Find the decision first. A school is one question asked every round: one blow or three, guard exactly or guard enough, play it or keep it. If you cannot say the question in a sentence, there is no school yet, only a pile of cards.',
    'Give it one word. The word must be checkable at the table from what is in front of the player (what the enemy shows, what was played, what is in the hand), and it must be true about half the time in a deck that is built for it. Always true is a number; seldom true is a trap.',
    'Name what feeds the word and what uses it, and make most cards do both. A card that only feeds and a card that only pays are two dead cards until they meet. Flank is an attack that is better after a companion; Hired Spear is a companion that is an attack.',
    'Write the eight commons before anything else, and play the school from them alone, on paper, against three enemies: one that attacks every round, one that guards and waits, one with Armour. If the commons do not make a deck, no rare will save it.',
    'Hold every card to RATES. Write the plain card first (what does 1 Effort buy at this tier?), then pay for the condition or the drawback from the table. When the condition holds, the card must clearly beat the plain card. When it does not, it must still be worth about two thirds.',
    'Six uncommons: the second way to use the word. Two that count something (Fear on him, Oaths in your deck), two that are free when the word is true, one answer to what beats the school, one bridge to a partner school.',
    'Four rares: one rest-of-the-fight effect, one big payoff with a ceiling, one that changes when the word is true, one strong plain card. Two legendaries: each bends one rule of the school, and at least one of them should run in the engine as it stands.',
    'Say what beats it, and leave that true. Then name two schools it works with and one it fights, with the reason in cards, not adjectives.',
    'Write the engine fields as you go. If a card needs something the engine lacks, say what in `wants` and leave `fx` out. If more than a third of a school is `wants`, the school is asking for an engine feature: ask for the one question or counter that unlocks all of them.',
    'Run make-cards.js. Fix what it prints. Then cut the weakest fifth and write those again.',
  ],
  checklist: [
    '20 to 22 cards: about 8 common, 6 uncommon, 4 rare, 2 legendary.',
    'One headline word, with its rule in KEYWORDS, its pattern in BOLD and, if the engine reads it, in TRAITS.',
    'At least 14 of the cards feed the word, use it, or both. Count them.',
    'At least two guard cards and two ways to draw among the commons and uncommons. A school that cannot guard or draw is half a deck.',
    'An answer inside the school to its own worst enemy, at uncommon or rare, never common.',
    'No card plainly worse than a card of the same or a lower tier that the same character could be offered, plain steel included.',
    'No more than five free cards. Each free card is worth half a card or has a condition.',
    'Every condition can be met from the school’s own commons, without one particular other card.',
    'Every card has `up`. No more than four in ten upgrades change numbers only.',
    'Its entry in SCHOOLS: plays, beats, two `with`, one `against`, each with a reason. An origin that opens it, or a note saying none does yet.',
    'An upgrader in REWARDS.upgrade.ways: who in the world makes these cards better.',
  ],
  upgrade: [
    'The upgraded card is the same card, better. The player should know what Hew+ does before reading it.',
    'Reach for these in order: a drawback removed (Blood 3 to Blood 2, the Wound from Blood Price lasting only the fight); a condition loosened (a blow of 15 to a blow of 12); a cost down by 1; a word added (Held, draw a card, Begins in hand); and only then a bigger number.',
    'A bigger number should be about a quarter more, and at least 2. Plus 1 is not an upgrade anyone feels.',
    'Never change what the card is for. If the upgrade makes it a different card, it is a different card: write that one.',
    'A cost of 1 to 0 is the strongest upgrade there is. Keep it for cards that are played once a fight or that do nothing alone.',
    'Do not upgrade the drawback away from a card whose drawback is the point. Overreach+ still opens you up; it only hits harder.',
    'A legendary’s upgrade should be an event: a limit lifted (The Unbroken Word is no longer once in a fight), a second rule bent. A mythic’s upgrade eases its price or widens its reach, and is earned by a deed.',
    'Write `up` with only what changes: `{ text, fx }`, or `{ cost }`.',
  ],
  mistakes: [
    'The glue card. “Draw 1, gain 3 Guard” in every school is thirteen copies of one card. Glue lives in plain steel; a school’s cheap cards carry its word.',
    'The parasite. A card that is blank without one specific other card. Use the Pain needs a Wound, and the school makes Wounds four ways; that is the line.',
    'The doubler. Anything that doubles a number that does not fade ends fights on its own. Blight and What Is Owed are the only two, and both are doubts.',
    'The free card. The first pass had 65 of 204 at no cost. A hand of five free cards is a round with no decision in it.',
    'Kept Guard. Guard that stays makes every later round easier than the one before. It is rare or legendary here, and always one round or one copy.',
    'The second resource. A school that needs its own counter on the sheet (rage, focus, charges) is a new game. Count something that is already on the table.',
    'The word that is always true. If the condition holds nine rounds in ten, the card is a number with extra reading.',
    'Per-hit arithmetic. The character’s bonus is added to every hit. Three hits of 5 is not 15, it is 15 plus three bonuses, and it is nothing against Armour 5.',
    'Healing. Health does not come back between fights, so every point of healing is worth three of anything else, and a repeatable heal is the strongest card in a long run.',
    'Answering your own weakness at common. A school that is beaten by nothing is plain steel with a name.',
    'Modern words and machines. No clockwork, no chemistry, no “combo”. Crossbows, pitch, crude powder and siege engines are the ceiling.',
    'Jokes. One dry line in ten cards. A card that winks at the player is out.',
  ],
  ideas: [
    { name: 'The Archer', word: 'Loosed', text: 'A bow is a deck inside the deck. Arrow cards are Loosed when played: they leave the fight and are counted in a quiver that Gather puts back. The decision is how many to spend before the enemy closes, because once he has attacked you twice you are in reach and bow cards cost 1 more. Leans on Finesse. Works with the Reader; fights the Wall, which wants him close.' },
    { name: 'The Poisoner', word: 'Dose', text: 'Doses are laid on the enemy and do nothing until the third, when they all pay at once and are gone. Two Doses is a wasted round and four is a wasted card, so the school is counting to three under pressure. Every card is Foul, which is the price of the school. Leans on Wits. The Evil Eye wants a long fight; this wants an exact one.' },
    { name: 'The Siege-Master', word: 'Lit', text: 'Pitch, powder and a slow match. A Lit card is played now and goes off at the end of the next round, for much more than its price, whether you still want it to or not. The decision is committing a round ahead against an enemy whose next cards you cannot see. Clumsy on purpose. Works with the Reader, who knows what next round holds.' },
    { name: 'The Kennel', word: 'Blooded', text: 'One beast, one card, and a school of cards that make it better for the rest of the run: each time the beast’s card reaches the enemy’s Health it is Blooded, and at three, six and ten it changes. The school is a single long upgrade, and the decision is spending rounds to feed a card that may not be drawn. Leans on Presence.' },
    { name: 'The Gambler', word: 'Stake', text: 'Stake N: put N Health or coin on the card before it is played; an even chance doubles the card or loses the stake. Knucklebones is the seed. The school needs cards that bend the odds (a marked die, a second throw) or it is only noise, and the bending is where the decisions are. Leans on Will, through Nerve: a Nerve buys a second throw.' },
    { name: 'The Tongue', word: 'Terms', text: 'A fight has Terms: to the death, to first blood, to yield. This school changes them in the middle. Cards that offer, raise and call: the enemy at half Health may accept terms that end the fight with half the spoils and none of the risk. Useless against beasts and the Dead, strong against anything with a lord. Leans on Presence.' },
    { name: 'The Barrow-Reader', word: 'Exhumed', text: 'The discard pile is a grave and this school digs. An Exhumed effect happens when a card is taken back out of the discard pile, and half the school is ways to do it. The decision is what to throw away so that it can come back. Double Back is the seed. Leans on Wits. Works with Cold Nerve, whose Thrown cards go where this school is looking.' },
    { name: 'The Fencing School', word: 'Stance', text: 'Three stances, High, Low and Close; each card is played from one and leaves you in another. A card is better played from the stance it names. The round is a path through three cards, and the hand tells you which path exists. No counter on the sheet: the stance is the last card you played. Leans on Finesse.' },
    { name: 'The Hermit', word: 'Spare', text: 'Paid for a small deck. A Spare effect happens if your deck holds fifteen cards or fewer, and the school’s other half lays cards down for good in the middle of a fight. The decision is made at every offer: the best card to take is none. It fights every school that wants one more piece. Leans on Will.' },
    { name: 'The Purse', word: 'Bought', text: 'Coin as Effort. A Bought card may be paid for in coin, at 3 a point, and the school makes coin inside the fight to spend there. It is strong at the start of a run and poor at the end of a place, which is the wrong way round and is the point: the decision is whether this fight is worth what the smith would have cost.' },
    { name: 'Omens', word: 'Augury', text: 'The top of your own deck. Augury N: look at the top N cards and put them back in any order. The payoff cards name a type: “if the top card of your deck is an attack”. The decision is arranging next round at the cost of this one. Leans on Wits. Works with the Headsman, who needs exactly one card next round.' },
    { name: 'The Armourer', word: 'Fitted', text: 'Bound cards matter. A Fitted effect counts the gear you carry or pays when a Bound card has been played this round. The school makes the sheet part of the deck: the decision is in the shop, between the better blade and the blade this school can use. It needs more gear in the world than there is now.' },
    { name: 'The Plague-Doctor', word: 'Fever', text: 'Fever goes on both sides. The enemy’s Fever makes its cards cost it Health; yours makes your hand one card smaller. Tinctures move Fever from you to him and back. The decision is how sick you can afford to be. No use against the Dead, strong against a band, where it spreads. Leans on Wits.' },
    { name: 'The Gaoler', word: 'Shackled', text: 'One of the enemy’s shown cards is Shackled: it is not played this round and comes back next round, and the school pays for each card held this way. Not Yet is the seed. The decision is which blow to put off, knowing it is owed. A boss with pace 3 and one shackle on it is a different fight. Leans on Might.' },
    { name: 'The Mummer', word: 'Guise', text: 'A Guise card copies the type of the last card you played and is better for it: after an attack it is an attack. The school is a set of cards that are whatever you needed a moment ago, and its legendary is the Trophy rule turned inward: a card that becomes the last card the enemy played. Leans on Presence.' },
  ],
};

// ---- DOUBTS: what is not settled.
const DOUBTS = [
  'The character’s bonus is added to every hit (the engine does it so). Cards with many hits are priced low for it, but Needlework with Might 4 and Grudge is 4 hits of 9. Armour is the only brake. If quick hands win too easily, add the bonus once a card and raise their numbers.',
  'Open means “shows no attack”. Against an enemy that plays two or three cards a round that is seldom true, and the Knife in the Dark shrinks to cheap Foul cards. The other reading, “shows any card that is not an attack”, would make Open common. It needs play to choose.',
  'Unmarked is last round’s news: the enemy attacked and took none of your Health. It runs in the engine as it stands, but it is never true in the first round or after a round with no blow in it. The first idea, “your Guard covers all he shows this round”, is the better word and needs one engine question.',
  'The Reader runs since the third pass, on a softer Read (one Known card, not all). In a long fight Read is true in nearly every round from the fourth on, which is close to the word that is always true. If it plays flat, ask for two Known cards, or let Known fade.',
  'Rates moved the old staples: Hew 18 to 20, Cleave 25 to 28, Hold Fast 16 to 20, Fell 36 to 42, and Lunge from an uncommon 10 to a common 9. Enemy decks that hold these cards by id will hit harder or softer than their writer meant.',
  'Kept Guard: Lower Nothing, Shield-Oath, Sanctuary and The Wall Remembers. Each is one round or one copy, but a Wall and Oath deck can hold all four.',
  'Doublers: Blight has a ceiling of 10 more since the third pass. What Is Owed (Bound to the Pact) still doubles without one, and has no trait in the game yet. Give it the same ceiling when it comes.',
  'Coat the Blade gives 2 Hex a hit. With Needlework that is 8 Hex for 2 Effort and two uncommons. It may need to be 1.',
  'The Terror against the Dead and the Fearless: eight of its twenty cards do something else as well, and What the Dead Remember is rare. A crypt may still be a place a Fear character should not enter, which is a fair thing for a place to be.',
  'The Company depends on drawing a companion’s card. It has six hands of its own, Whistle, Double Pay and Hold the Line to find them; if Order is still off more than half the time, Camp Follower should cost nothing and draw.',
  'Will has no card type of its own. It feeds Nerve, and three schools lean on it (the Sworn Sword, the Penitent, Cold Nerve) without Will making any of their numbers bigger. A rule such as “every 2 Will adds 1 to Oath and Litany cards” would fix that and is not mine to make.',
  'Every legendary runs since the third pass, and 7 of the 13 mythics. No deed in the world hands a mythic out yet, and no offer reaches tier 4. The other six ask for rules of the run (mending closed, upgrading closed, followers barred), for a counter on one card, or for a copy of an enemy’s card.',
  'An upgrade that only adds `wants` (The Knife in the Dark+) leaves a card whose plain form runs and whose upgraded form does not. The build has to treat `up.wants` as “no upgrade yet”.',
  'Healing: Second Wind, Miserere, Drain, Feed on It, Lay On Hands, the Pilgrim and the Barber-Surgeon. The Pilgrim heals each time she is drawn and Presence adds to it. She may be the strongest follower in a long run.',
  'Vigil grows without a ceiling while held. The ninth round’s Weariness is the only brake. Held Blow has a ceiling since the third pass.',
  'The numbers are from a table and arithmetic, not from play. The engine has played every card that has effects once, plain and upgraded, against four test enemies, which shows that they run and not that they are fair.',
];
//==TAIL==

// ---- The Stone Rite (design/cards/stone-rite.js): its keywords, its school, its cards and The Stone-Keeper are added here, from a file of their own ----
{ const SR = typeof require === 'function' ? require('./stone-rite.js') : root.StoneRite; if (SR) SR.cards({ c, school, KEYWORDS, ORIGINS, ENGINE }); }
// ---- The second expansion (design/cards/expansion-2.js): its keywords and 145 cards, from a file of their own ----
{ const X2 = typeof require === 'function' ? require('./expansion-2.js') : root.Expansion2; if (X2) { X2.cards({ c, KEYWORDS, ENGINE }); X2.schools(SCHOOLS); } }
// ---- The third expansion, the repairs (design/cards/expansion-3r.js): cards nobody wanted, written anew in their old places ----
{ const X3R = typeof require === 'function' ? require('./expansion-3r.js') : root.Expansion3R; if (X3R) X3R.cards({ c, CARDS, ORDER }); }
{ const X3 = typeof require === 'function' ? require('./expansion-3a.js') : root.Expansion3a; if (X3) X3.cards({ c, KEYWORDS, ENGINE }); }   // EXPANSION 3A: The Long Winter
// ---- The third expansion, part 2: The Unburied (design/cards/expansion-3b.js): 35 cards and The Relic-Carver, from a file of their own ----
{ const X3 = typeof require === 'function' ? require('./expansion-3b.js') : root.Expansion3b; if (X3) X3.cards({ c, ORIGINS, ENGINE }); }

// ==== EXPANSION 3C begin ====
{ const X3 = typeof require === 'function' ? require('./expansion-3c.js') : root.Expansion3c; if (X3) X3.cards({ c, ORIGINS, ENGINE }); }   // The Old Things (design/cards/expansion-3c.js): 35 cards and The Drover
// ==== EXPANSION 3C end ====
// ==== EXPANSION 4B begin ====
{ const X4 = typeof require === 'function' ? require('./expansion-4b.js') : root.Expansion4b; if (X4) { X4.cards({ c, ENGINE }); if (X4.repairs) X4.repairs({ c, CARDS, ORDER }); } }   // 60 cards and the repair of fourteen older ones (design/cards/expansion-4b.js)
// ==== EXPANSION 4B end ====
// ==== EXPANSION 5c begin ====
{ const KB = typeof require === 'function' ? require('./the-bones.js') : root.TheBones; if (KB) KB.cards({ c, school, KEYWORDS, ORIGINS, ENGINE, KETTLE: true }); }   // The Bones (design/cards/the-bones.js): 42 cards, a mythic, and The Tallyman
// ==== EXPANSION 5c end ====
// ==== WOLFSKIN begin ====
{ const WS = typeof require === 'function' ? require('./wolfskin.js') : root.Wolfskin; if (WS) WS.cards({ c, school, KEYWORDS, CARDS, ORDER, ORIGINS, ENGINE }); }   // The Wolfskin (design/cards/wolfskin.js): 48 cards with two sides, and The Wolfcoat
// ==== WOLFSKIN end ====
// ==== EXPANSION 5F begin ====
{ const X5 = typeof require === 'function' ? require('./expansion-5f.js') : root.Expansion5f; if (X5) X5.cards({ c }); }   // 70 cards of two schools (design/cards/expansion-5f.js); what they need of a fight: play/game/x5f.js
// ==== EXPANSION 5F end ====
// ==== EXPANSION 5b begin ====
{ const SR = typeof require === 'function' ? require('./still-room.js') : root.StillRoom; if (SR) SR.cards({ c, school, KEYWORDS, CARDS, ORDER, ORIGINS, ENGINE }); }   // The Alembic (design/cards/still-room.js): 44 cards and The Alchemist
// ==== EXPANSION 5b end ====
// ==== EXPANSION 5G begin ====
{ const X5 = typeof require === 'function' ? require('./expansion-5g.js') : root.Expansion5g; if (X5) X5.cards({ c, ENGINE }); }   // 71 cards of two schools, for 38 pairs (design/cards/expansion-5g.js)
// ==== EXPANSION 5G end ====
const api = { KEYWORDS, WORDING, RATES, SCHOOLS, CARDS, ORDER, MYTHIC_RULES, REMOVED, ALIASES, ORIGINS, REWARDS, PROCESS, DOUBTS };
api.EXP1 = x.all;   // expansion 1: for each new card, what it meets and what it is for
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Cards = api;
})(typeof self !== 'undefined' ? self : this);
