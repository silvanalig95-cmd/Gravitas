// Gravitas — the combat catalogue, as data. A design document, not rules: nothing here is wired into the game.
// Every card and opponent is written against play/road/fight.js as it stands: 3 Effort a round, a fresh hand of 5,
// Guard that lasts a round, Hex, Weakened, Wounds at 7 Body lost in a round, Nerve, a shown enemy move, break and yield.
// Numbers are base numbers: fight.js adds what the character adds (see `scales`).
// cards.md and opponents.md are written from this file by make.js, so the three never disagree.
(function (root) {
'use strict';

// ---- the words the catalogue adds. status: 'core' build first, 'try' prototype one at a time, 'park' not now.
const KEYWORDS = {
  spoil:     { name: 'Spoil', status: 'core', on: 'enemy move', rule: 'A wind-up move shows a number. Take that much from the enemy’s Body in the round it winds up, and the move it is preparing never comes.' },
  fear:      { name: 'Fear', status: 'core', on: 'enemy', rule: 'An enemy breaks at 1 more Body for each Fear on it, but never above half its greatest Body. Fear does not fade. Presence adds to the Fear your cards give, as it does to companions.' },
  bleed:     { name: 'Bleed', status: 'core', on: 'enemy', rule: 'When a bleeding enemy attacks, it first loses Body equal to its Bleed, and its Bleed is then halved, rounding down. If the Bleed fells it, the blow never lands. Guard does not stop it.' },
  held:      { name: 'Held', status: 'core', on: 'card', rule: 'If a Held card is in your hand when the round ends, it stays there, and you draw one card fewer next round.' },
  unplayed:  { name: 'Unplayed', status: 'core', on: 'card', rule: 'An Unplayed effect happens if the card is still in your hand when the round ends.' },
  foul:      { name: 'Foul', status: 'core', on: 'card', rule: 'A dishonourable card. Playing one breaks every Oath in your deck for good. The Oathbound will not take one.' },
  oath:      { name: 'Oath', status: 'core', on: 'card', rule: 'An Oath card is better than its price. If you play a Foul card, every Oath in your deck becomes a Broken Oath, for good.' },
  signature: { name: 'Signature', status: 'core', on: 'card', rule: 'A card that is in your deck while you carry the thing, the follower or the trait it belongs to, and leaves with it.' },
  usedup:    { name: 'Used up', status: 'core', on: 'card', rule: 'A card that leaves your deck for good when played. Carried in the pack.' },
  spent:     { name: 'Once in a fight', status: 'exists', on: 'card', rule: 'Already in fight.js as `spent`: gone for the rest of the fight once played.' },
  litany:    { name: 'Litany', status: 'try', on: 'card', rule: 'A Litany card grows by the number it shows for each Litany card you have played before it in this fight.' },
  thrown:    { name: 'Thrown', status: 'try', on: 'card', rule: 'A Thrown effect happens when you spend Nerve with the card in your hand.' },
  steel:     { name: 'Steel', status: 'try', on: 'card', rule: 'A card that lets you spend 1 Nerve as you play it, for a stronger effect.' },
  goad:      { name: 'Goad', status: 'try', on: 'enemy', rule: 'A goaded enemy attacks this round: its move becomes its plainest attack. Each enemy names one. The Mindless cannot be goaded.' },
  stall:     { name: 'Stall', status: 'try', on: 'enemy', rule: 'A stalled enemy does nothing this round. Next round it does what it showed.' },
  foresight: { name: 'Foresight', status: 'try', on: 'you', rule: 'You see the enemy’s next move as well as this one.' },
  armour:    { name: 'Armour', status: 'try', on: 'enemy', rule: 'Each of your attacks loses the enemy’s Armour before it lands. Hex, Bleed and Fear do not.' },
  counter:   { name: 'Counter', status: 'try', on: 'enemy move', rule: 'While the move shows Counter, each attack you make costs you that much Body.' },
  band:      { name: 'Band', status: 'try', on: 'enemy', rule: 'A band is several men with one Body. Each time it loses a man’s worth of Body, a man is down, and its moves count the men left.' },
  dead:      { name: 'The Dead', status: 'try', on: 'enemy', rule: 'The Dead do not bleed, do not fear, and do not break.' },
  bodiless:  { name: 'Bodiless', status: 'try', on: 'enemy', rule: 'Your attacks deal half to the Bodiless. Hex and Litany cards are not halved.' },
  fearless:  { name: 'Fearless', status: 'try', on: 'enemy', rule: 'Takes no Fear and does not break.' },
  mindless:  { name: 'Mindless', status: 'try', on: 'enemy', rule: 'Cannot be goaded, stalled or Weakened, and a Feint takes nothing from its attack.' },
  serves:    { name: 'Serves a lord', status: 'try', on: 'enemy', rule: 'Lawmen and liveried men. Some cards and traits work only on them, or never on them.' },
  terms:     { name: 'Terms', status: 'try', on: 'fight', rule: 'A line that changes what this one fight is: how it ends, what is forbidden, or how long it lasts.' },
  ransom:    { name: 'Ransom', status: 'try', on: 'enemy', rule: 'Some enemies pay one thing if they break and another if they die.' },
  twofaced:  { name: 'Two-faced move', status: 'try', on: 'enemy move', rule: 'The enemy shows two moves and makes one of them, on an even chance.' },
  weariness: { name: 'Weariness', status: 'try', on: 'fight', rule: 'From round 7, a Weariness joins your deck every round: a dead card, gone when the fight ends.' },
  measure:   { name: 'Measure', status: 'park', on: 'fight', rule: 'The fight is Apart or Close. Some cards and moves change it, and some work only at one of them.' },
};

// ---- the groups the cards are filed under: the build each belongs to, what it wants, and what beats it
const GROUPS = {
  steel:   { title: 'Plain steel', intro: 'Staples any deck might take. They fill holes in the starting set, and three of them teach the two hand-keeping words, Held and Unplayed, at Common.' },
  heavy:   { title: 'Heavy blows', intro: 'Might. Few cards, big numbers, and the one build that spoils wind-ups by force. It wants Effort saved up (Bide, Wind Up, Held Blow) and hates enemies that hit back when struck, or that punish a round spent loading.' },
  counter: { title: 'Counter-fighting', intro: 'Finesse. It reads the shown move and is paid for reading it right: cards that are one thing when the enemy attacks and another when it does not. It beats telegraphed hitters and is beaten by anything that punishes guarding or runs a clock.' },
  quick:   { title: 'Quick hands', intro: 'Many small attacks in a round. Every one of them takes Grudge, Flank or a coated blade, so the build is about stacking a rider and then counting hits. Armour and Counter are its natural enemies.' },
  bleed:   { title: 'Bleed', intro: 'Bleed is taken when the enemy attacks, so the build is about timing: load it before the charge, not before the shield wall. Goad is its best friend. The Dead do not bleed at all.' },
  curse:   { title: 'Curses', intro: 'Wits. Hex is slow, certain, and blind to Guard. The new cards give it things to read (the enemy’s Guard, your own burdens) and give its counters something to remove. Clocks and cleansers beat it.' },
  fear:    { title: 'Fear', intro: 'Presence. A second way to win: raise the Body at which an enemy breaks, then bring it there. Worthless against the Dead and the Fearless, and a question of money against those worth more alive.' },
  company: { title: 'Followers and orders', intro: 'Presence. Followers are cards; orders are cheap cards that are only good beside them. The build is strong when it draws together and awkward when it does not, and the Hired Blade wants paying.' },
  oath:    { title: 'Oaths', intro: 'Oath cards are a little better than they should be, and all of them break for good the first time you play something Foul. The build is a promise you make to your own deck.' },
  foul:    { title: 'Dirty fighting', intro: 'Foul cards are cheap, strong, and often at their best when the enemy is not looking. They cost you every Oath you hold, they forfeit a trial by combat, and the Oathbound cannot take them.' },
  faith:   { title: 'Faith', intro: 'Litany cards start weak and grow with every one played, so the build is slow, steady, and ends on a Judgement. It heals a little, it is the proper answer to the Dead and the Bodiless, and anything on a clock outruns it.' },
  blood:   { title: 'Blood and scars', intro: 'Body and Wounds as a second purse. Every card here is a bad idea that works. Body does not come back between fights and Wounds stay in the deck, so the build wins fights and loses runs unless it finds healing.' },
  nerve:   { title: 'Cold nerve', intro: 'Will. Nerve stops being only a second draw: cards pay you for throwing them away, for keeping Nerve unspent, or for spending it at the right moment. Nerve is also what gets you out of trouble in ventures, so every use here is paid for twice.' },
  tempo:   { title: 'Reading and tempo', intro: 'Cards about the enemy’s shown move itself: seeing further, forcing it, delaying it, and being paid for having seen it coming.' },
  gear:    { title: 'What you carry', intro: 'Signature cards are in your deck while you hold the thing. Changing a sword changes a card. Pack goods are cards that are Used up: a pot of salve is a draw like any other, and it may not come when you need it.' },
  trait:   { title: 'What you are', intro: 'One card for each trait, in the deck for as long as the trait is yours.' },
  burden:  { title: 'Burdens', intro: 'What is wrong with you is in your deck. The new ones are not all dead weight: some can be bought off in the fight, some protect you a little, and two of them are a way out.' },
};

// ---- how the cards already in fight.js would be filed, and which of them take a new word
const EXISTING = {
  strike: 'steel', guard: 'steel', brace: 'steel', parry: 'steel', lunge: 'steel', wind: 'steel', hold: 'steel', bulwark: 'steel',
  hew: 'heavy', cleave: 'heavy', sunder: 'heavy', riposte: 'counter', bide: 'counter', feint: 'tempo', quick: 'quick', twin: 'quick', grudge: 'quick', rally: 'quick',
  vein: 'curse', hex: 'curse', eye: 'curse', drain: 'curse', blight: 'curse', oath: 'oath', lowblow: 'foul', bones: 'blood', pact: 'blood', reckoning: 'blood', bloodprice: 'blood',
  hound: 'company', hired: 'company', pilgrim: 'company', foundling: 'company', wound: 'burden', debt: 'burden', dread: 'burden',
};
const RETAG = { lowblow: ['foul'], oath: ['oath'], hound: ['signature'], hired: ['signature'], pilgrim: ['signature'], foundling: ['signature'] };

// ---- cards. tier: 0 Common, 1 Uncommon, 2 Rare, 3 Burden. cost null: cannot be played.
// o.s what the character adds ('atk' Might and gear, 'grd' Finesse and gear, 'hex' Wits, 'comp' Presence, 'fear' Presence), o.k the words it uses,
// o.best one of the designs worth building first, o.needs what must be yours for the card to exist, o.f a flavour line, o.n a design note.
const CARDS = {};
function c(id, name, type, tier, cost, text, o) { o = o || {}; const k = o.k || [];
  CARDS[id] = { id, name, type, tier, cost, group: o.g, text, scales: o.s || null, keywords: k, spent: k.includes('spent'), chance: !!o.chance, held: k.includes('held'), foul: k.includes('foul'), oath: k.includes('oath'), litany: k.includes('litany'), usedUp: k.includes('usedup'),
    best: !!o.best, needs: o.needs || null, flavour: o.f || null, note: o.n || null }; }

// plain steel
c('shove', 'Shove', 'attack', 0, 1, 'Deal 5. The enemy’s attack loses 3 this round.', { g: 'steel', s: 'atk' });
c('press', 'Press', 'attack', 0, 1, 'Deal 6. If the enemy has no Guard, deal 10 instead.', { g: 'steel', s: 'atk', n: 'Reads the move: worth more on the rounds the enemy leaves itself open.' });
c('overhand', 'Overhand', 'attack', 0, 2, 'Deal 15.', { g: 'steel', s: 'atk', n: 'The Common two-Effort blow, between two Strikes (14) and a Hew (18).' });
c('overreach', 'Overreach', 'attack', 0, 1, 'Deal 11. The enemy’s attack deals 3 more to you this round.', { g: 'steel', s: 'atk', n: 'Free on a round when no attack is coming.' });
c('giveground', 'Give Ground', 'guard', 0, 0, 'Gain 6 Guard. Next round you have 1 less Effort.', { g: 'steel', s: 'grd', n: 'A loan. The opposite of Bide.' });
c('turnblade', 'Turn the Blade', 'guard', 0, 1, 'Gain 5 Guard. Draw 1 card.', { g: 'steel', s: 'grd', chance: true });
c('breath', 'Catch Your Breath', 'guard', 0, 1, 'Gain 5 Guard. Unplayed: next round you have 1 more Effort.', { g: 'steel', s: 'grd', k: ['unplayed'], best: true, n: 'Two cards in one: a weak Guard now, or an Effort later for leaving it alone. The plainest teacher of Unplayed.' });
c('patience', 'Patience', 'guard', 0, 1, 'Gain 6 Guard. Unplayed: you begin next round with 6 Guard.', { g: 'steel', s: 'grd', k: ['unplayed'], n: 'Guard this round for 1 Effort, or next round for nothing.' });
c('shieldarm', 'Shield-Arm', 'guard', 1, 1, 'Gain 11 Guard. Held.', { g: 'steel', s: 'grd', k: ['held'], best: true, n: 'Kept back for the blow you can see coming, at the price of a draw every round you keep it.' });
c('halfsword', 'Half-Sword', 'attack', 1, 1, 'Deal 8. Armour does not reduce this.', { g: 'steel', s: 'atk', f: 'One hand on the grip, one on the blade, and the point where the plates meet.' });
c('pommel', 'Pommel', 'attack', 0, 0, 'Deal 3. If the enemy is winding up, deal 7 instead.', { g: 'steel', s: 'atk', n: 'A free nudge toward a Spoil.' });

// heavy blows
c('maul', 'Maul', 'attack', 1, 2, 'Deal 16. If this reaches its Body, the enemy’s attack loses 5 this round.', { g: 'heavy', s: 'atk' });
c('windup', 'Wind Up', 'trick', 1, 1, 'Next round, your first attack deals 10 more.', { g: 'heavy', n: 'You telegraph too. Spend it on a round when the enemy shows nothing worth answering.' });
c('fell', 'Fell', 'attack', 2, 3, 'Deal 36.', { g: 'heavy', s: 'atk', f: 'Like a tree. Like a man who was standing near the tree.', n: 'The whole round in one card. It spoils almost anything and leaves you open to whatever was not a wind-up.' });
c('breaker', 'Breaker', 'attack', 1, 2, 'Deal 12. If the enemy is winding up, deal 20 instead.', { g: 'heavy', s: 'atk' });
c('weight', 'All Your Weight', 'attack', 1, 1, 'Deal 14. Next round you draw 1 card fewer.', { g: 'heavy', s: 'atk' });
c('followthrough', 'Follow Through', 'attack', 1, 1, 'Deal 6. If you have played a card that costs 2 or more this round, deal 13 instead.', { g: 'heavy', s: 'atk' });
c('bullthrough', 'Bull Through', 'attack', 1, 2, 'Deal 12. Guard does not stop it.', { g: 'heavy', s: 'atk', n: 'The answer to a shield wall for those with no Sunder.' });
c('finishit', 'Finish It', 'attack', 2, 1, 'Deal 8. If the enemy is at half its Body or less, deal 18 instead.', { g: 'heavy', s: 'atk' });
c('heldblow', 'Held Blow', 'attack', 2, 2, 'Deal 18. Held. Each round it is held, it deals 5 more for the rest of the fight.', { g: 'heavy', s: 'atk', k: ['held'], best: true, n: 'Every round you wait costs a draw and buys 5. The question is always whether this is the round.' });
c('cutshort', 'Cut It Short', 'attack', 2, 2, 'Deal 10. If the enemy is winding up, the move it is preparing never comes.', { g: 'heavy', s: 'atk', k: ['spoil'], n: 'A Spoil without the arithmetic. Rare on purpose: with two of these, wind-ups stop being a problem.' });
c('ringbell', 'Ring His Bell', 'attack', 1, 2, 'Deal 13. The enemy is Weakened next round.', { g: 'heavy', s: 'atk' });

// counter-fighting
c('catch', 'Catch the Blade', 'guard', 1, 1, 'Gain 8 Guard. If you take nothing from the enemy’s attack this round, next round you have 1 more Effort.', { g: 'counter', s: 'grd', n: 'Pays only for a full block, so it asks how much more Guard you are willing to add to it.' });
c('countercut', 'Counter-Cut', 'attack', 1, 1, 'Deal 5. If you hold 10 or more Guard, deal 12 instead.', { g: 'counter', s: 'atk' });
c('bind', 'Bind', 'guard', 1, 1, 'Gain 6 Guard. The enemy’s attack loses 4 this round and the next.', { g: 'counter', s: 'grd' });
c('slip', 'Slip', 'trick', 2, 2, 'You take nothing from the enemy’s attack this round. Held. Once in a fight.', { g: 'counter', k: ['held', 'spent'], n: 'Risky. One perfect answer to the one big blow may make telegraphed blows too easy. Test it against the Headsman before keeping it.' });
c('deflect', 'Deflect', 'guard', 0, 1, 'If the enemy attacks this round, gain 9 Guard. If it does not, draw 2 cards.', { g: 'counter', s: 'grd', chance: true, best: true, n: 'Never a dead card, and a small lesson in reading the move at Common.' });
c('wearhim', 'Wear Him Down', 'guard', 1, 1, 'Gain 7 Guard. If your Guard stops the whole of the enemy’s attack this round, it is Weakened next round.', { g: 'counter', s: 'grd' });
c('digin', 'Dig In', 'guard', 2, 2, 'Gain 12 Guard. For the rest of the fight you begin every round with 3 Guard. Once in a fight.', { g: 'counter', s: 'grd', k: ['spent'] });
c('stopthrust', 'Stop-Thrust', 'attack', 1, 1, 'Deal 7. If the enemy shows an attack of 15 or more, deal 14 instead and its attack loses 4.', { g: 'counter', s: 'atk', best: true, f: 'The bigger the swing, the more room inside it.', n: 'Good exactly when things look worst.' });
c('rollwith', 'Roll With It', 'guard', 1, 1, 'This round you cannot lose more than 6 Body. Once in a fight.', { g: 'counter', k: ['spent'], best: true, n: 'Plays on the Wound line: 6 is one short of a Wound. It turns the Axe into a bruise, once.' });
c('dropshield', 'Drop the Shield', 'trick', 1, 0, 'Lose all your Guard. Your next attack this round deals that much more, to 15 at most.', { g: 'counter', n: 'For the round when Guard turned out not to be needed: kept Guard, armour, a spoiled wind-up.' });
c('answer', 'Answer', 'attack', 1, 1, 'Deal 6. If the enemy attacked you last round and you took nothing, deal 14 instead.', { g: 'counter', s: 'atk' });
c('matchhim', 'Match Him', 'guard', 1, 1, 'Gain as much Guard as the enemy has, to 14 at most. If it has none, gain 5.', { g: 'counter', s: 'grd' });

// quick hands
c('flurry', 'Flurry', 'attack', 1, 2, 'Deal 4 three times.', { g: 'quick', s: 'atk', n: 'Three attacks: Might, Grudge and Flank count three times, and so does Armour.' });
c('jab', 'Jab', 'attack', 0, 0, 'Deal 3. Draw 1 card.', { g: 'quick', s: 'atk', chance: true });
c('thirdcut', 'Third Cut', 'attack', 1, 0, 'Can only be played if you have attacked twice this round. Deal 12.', { g: 'quick', s: 'atk', best: true, n: 'Free, and useless alone. The reward for building a deck that reaches it.' });
c('sleight', 'Sleight', 'trick', 0, 0, 'Discard a card from your hand. Draw 2 cards.', { g: 'quick', chance: true, n: 'Also the cheapest way to get a Wound out of your hand for a round.' });
c('quicken', 'Quicken', 'trick', 2, 1, 'Draw 3 cards.', { g: 'quick', chance: true });
c('rhythm', 'Find the Rhythm', 'trick', 2, 1, 'For the rest of the fight, the first attack you play each round costs 1 less. Once in a fight.', { g: 'quick', k: ['spent'] });
c('leftright', 'Left, Right', 'attack', 0, 1, 'Deal 4 twice.', { g: 'quick', s: 'atk' });
c('needlework', 'Needlework', 'attack', 1, 1, 'Deal 2 four times.', { g: 'quick', s: 'atk', f: 'Nothing deep. A great many of them.', n: 'Four attacks for 1 Effort. Bad alone, the best carrier in the game for a coated blade or a Butcher’s Eye, and nothing at all against Armour 2.' });
c('springback', 'Spring Back', 'guard', 1, 0, 'Gain 3 Guard for each attack you have made this round.', { g: 'quick', s: null });
c('emptyhand', 'Empty Hand', 'attack', 2, 1, 'Deal 6. If this is the last card in your hand, deal 20 instead.', { g: 'quick', s: 'atk', best: true, n: 'Asks you to play out the whole hand first. A Wound in hand ruins it, which is exactly what a Wound should do.' });
c('inandout', 'In and Out', 'attack', 1, 1, 'Deal 6 and gain 4 Guard.', { g: 'quick', s: 'atk' });
c('findbeat', 'Find the Beat', 'trick', 1, 0, 'Your attacks deal 1 more this round for each card you have already played this round.', { g: 'quick' });

// bleed
c('gash', 'Gash', 'attack', 0, 1, 'Deal 5. The enemy gains 3 Bleed.', { g: 'bleed', s: 'atk', k: ['bleed'] });
c('hamstring', 'Hamstring', 'attack', 1, 1, 'Deal 4. The enemy gains 2 Bleed, and its attack loses 3 this round.', { g: 'bleed', s: 'atk', k: ['bleed'] });
c('twist', 'Twist the Blade', 'trick', 1, 0, 'Can only be played if one of your attacks has reached the enemy’s Body this round. Double its Bleed.', { g: 'bleed', k: ['bleed'], best: true, n: 'The multiplier. Because Bleed halves each time it is taken, doubling it just before a charge is worth far more than doubling it before a shield wall. Watch it beside Blight: the game should have two doublers at most.' });
c('deepcut', 'Deep Cut', 'attack', 1, 2, 'Deal 9. The enemy gains 6 Bleed.', { g: 'bleed', s: 'atk', k: ['bleed'] });
c('letitrun', 'Let It Run', 'attack', 2, 2, 'Deal 6. The enemy gains as much Bleed as this took from its Body.', { g: 'bleed', s: 'atk', k: ['bleed'] });
c('butcher', 'Butcher’s Eye', 'trick', 2, 1, 'For the rest of the fight, each of your attacks that reaches the enemy’s Body gives it 1 Bleed. Once in a fight.', { g: 'bleed', k: ['bleed', 'spent'], n: 'Joins this build to Quick hands.' });
c('waitforit', 'Wait for It', 'guard', 1, 1, 'Gain 6 Guard. If the enemy loses Body to Bleed this round, next round you have 1 more Effort.', { g: 'bleed', s: 'grd', k: ['bleed'] });
c('white', 'Bleed Him White', 'trick', 2, 1, 'The enemy loses Body equal to its Bleed, now. Its Bleed stays.', { g: 'bleed', k: ['bleed'], n: 'Bleed without waiting for the attack. The build’s answer to an enemy that sits behind its shield.' });
c('oldwounds', 'Open Old Wounds', 'attack', 1, 1, 'Deal 6. If the enemy is bleeding, it gains 4 Bleed.', { g: 'bleed', s: 'atk', k: ['bleed'] });
c('salt', 'Salt', 'trick', 1, 0, 'Foul. The next time the enemy bleeds, its Bleed does not fall.', { g: 'bleed', k: ['bleed', 'foul'] });

// curses
c('murmur', 'Murmur', 'curse', 0, 1, 'The enemy gains 3 Hex.', { g: 'curse', s: 'hex', n: 'Hex at Common, so that the build can start before the first Uncommon.' });
c('illwish', 'Ill Wish', 'curse', 0, 0, 'The enemy gains 1 Hex. Draw 1 card.', { g: 'curse', s: 'hex', chance: true });
c('wither', 'Wither', 'curse', 1, 1, 'The enemy gains 2 Hex. Its attacks lose 1 for the rest of the fight.', { g: 'curse', s: 'hex' });
c('nameit', 'Name It', 'curse', 2, 1, 'The enemy takes its Hex now. For the rest of the fight its Hex cannot be removed. Once in a fight.', { g: 'curse', k: ['spent'], f: 'A thing with a name can be found again.', n: 'The answer to the Grey Sister and the Pale Saint, who clean themselves.' });
c('spite', 'Spite', 'curse', 1, 1, 'The enemy gains 2 Hex, and 2 more for each burden in your hand.', { g: 'curse', s: 'hex', best: true, n: 'A hand full of Wounds and Dread is a good hand for exactly one card. It makes the worst draws playable without making them good.' });
c('hollow', 'Hollow Words', 'curse', 1, 1, 'If the enemy attacks this round, it is Weakened this round. If it does not, it gains 5 Hex.', { g: 'curse', s: 'hex' });
c('feed', 'Feed on It', 'trick', 1, 1, 'Heal as much as the enemy’s Hex, to 7 at most. Once in a fight.', { g: 'curse', k: ['spent'] });
c('doom', 'Doom', 'curse', 2, 2, 'At the end of the third round from now, the enemy loses 30 Body. Guard does not stop it.', { g: 'curse', n: 'Wits does not add to it. A promise the fight has to live long enough to keep.' });
c('overlook', 'Overlook', 'curse', 2, 1, 'Half the enemy’s Guard this round becomes Hex.', { g: 'curse', best: true, n: 'Turns the enemy’s shield round into the curse build’s best round. 12 Guard becomes 6 Hex every round after, so it must stay Rare.' });
c('pins', 'Pins', 'curse', 0, 1, 'The enemy gains 2 Hex. If it attacks this round, 2 more.', { g: 'curse', s: 'hex' });
c('knot', 'Witch-Knot', 'curse', 1, 1, 'The enemy gains 3 Hex. Held. Unplayed: the enemy gains 1 Hex.', { g: 'curse', s: 'hex', k: ['held', 'unplayed'], n: 'Tied and left on the table, it works slowly for nothing, and costs you a draw each round.' });
c('sourwell', 'Sour the Well', 'curse', 1, 1, 'The enemy cannot heal or gain Guard next round.', { g: 'curse', n: 'Needs Foresight, or an enemy with a habit, to be more than a guess.' });

// fear
c('stare', 'Stare Him Down', 'trick', 0, 1, 'The enemy gains 6 Fear.', { g: 'fear', s: 'fear', k: ['fear'] });
c('bellow', 'Bellow', 'trick', 1, 1, 'The enemy gains 4 Fear, and its attack loses 4 this round.', { g: 'fear', s: 'fear', k: ['fear'] });
c('showblood', 'Show Them Blood', 'attack', 1, 1, 'Deal 7. If this reaches its Body, the enemy gains 5 Fear.', { g: 'fear', s: 'atk', k: ['fear'] });
c('sayname', 'Say Your Name', 'trick', 1, 0, 'The enemy gains as much Fear as your Name, to 12 at most. Once in a fight.', { g: 'fear', k: ['fear', 'spent'], best: true, n: 'The score of the run, used as a weapon. Weak in the first fights of a life and worth a great deal by the fortieth turn.' });
c('offerterms', 'Offer Terms', 'trick', 2, 1, 'If the enemy can break and is at half its Body or less, it breaks now.', { g: 'fear', k: ['fear'], best: true, f: 'Most men want to be told they may stop.' });
c('noquarter', 'No Quarter', 'trick', 2, 0, 'For the rest of the fight the enemy cannot break, and your attacks deal 3 more. Once in a fight.', { g: 'fear', k: ['spent'], best: true, n: 'For when the head is worth more than the ransom. It also throws away the Nerve you would have had for letting him go.' });
c('example', 'Make an Example', 'attack', 2, 2, 'Deal 14. The enemy gains as much Fear as this took from its Body, to 14 at most.', { g: 'fear', s: 'atk', k: ['fear'] });
c('loom', 'Loom', 'guard', 1, 1, 'Gain 6 Guard. The enemy gains 3 Fear, or 6 if it is not attacking this round.', { g: 'fear', s: 'grd', k: ['fear'] });
c('laugh', 'Laugh at It', 'trick', 1, 0, 'Can only be played if you lost Body last round. The enemy gains 7 Fear.', { g: 'fear', s: 'fear', k: ['fear'] });
c('rout', 'Rout', 'attack', 1, 1, 'Deal 5, and 4 more for each 5 Fear on the enemy.', { g: 'fear', s: 'atk', k: ['fear'], n: 'So that Fear is worth something before the end.' });

// followers and orders
c('squire', 'The Squire', 'companion', 1, 1, 'Gain 6 Guard. The next attack you play this round costs 1 less.', { g: 'company', s: 'comp', k: ['signature'], needs: { follower: 'A squire' } });
c('surgeon', 'The Barber-Surgeon', 'companion', 1, 1, 'Heal 3. A Wound in your hand is out of this fight.', { g: 'company', s: 'comp', k: ['signature'], needs: { follower: 'A barber-surgeon' }, f: 'Shaves, bleeds and buries. Reasonable rates.' });
c('fool', 'The Fool', 'companion', 1, 0, 'The enemy’s attack loses 4 this round. An even chance: it loses 8 instead.', { g: 'company', s: null, k: ['signature'], chance: true, needs: { follower: 'A fool' } });
c('bannerman', 'The Banner-Bearer', 'companion', 2, 1, 'The enemy gains 5 Fear. Your other companions’ cards cost 1 less this round.', { g: 'company', s: 'comp', k: ['signature', 'fear'], needs: { follower: 'A banner-bearer' } });
c('bowgirl', 'The Poacher’s Daughter', 'companion', 1, 1, 'Deal 6. If the enemy is winding up, deal 12 instead.', { g: 'company', s: 'comp', k: ['signature'], needs: { follower: 'An archer' } });
c('ox', 'The Ox', 'companion', 1, 2, 'Deal 13 and gain 5 Guard.', { g: 'company', s: 'comp', k: ['signature'], needs: { follower: 'A big man' } });
c('lightfingers', 'Light-Fingers', 'companion', 1, 0, 'Draw 1 card. If this fight is won, gain 3 coin.', { g: 'company', k: ['signature'], chance: true, needs: { follower: 'A thief' } });
c('herbwife', 'The Herb-Wife', 'companion', 1, 1, 'The enemy gains 3 Hex. She takes her due: lose 1 Body.', { g: 'company', s: 'comp', k: ['signature'], needs: { follower: 'A herb-wife' } });
c('flank', 'Flank', 'trick', 0, 0, 'If you have played a companion’s card this round, your attacks deal 4 more this round.', { g: 'company' });
c('whistle', 'Whistle', 'trick', 0, 0, 'Take a companion’s card from your draw pile into your hand.', { g: 'company', chance: true });
c('together', 'All Together', 'trick', 2, 1, 'Play every companion’s card in your hand without paying for it.', { g: 'company' });
c('coverme', 'Cover Me', 'guard', 1, 1, 'Gain 5 Guard, and 5 more for each companion’s card in your hand.', { g: 'company', s: 'grd' });
c('standbehind', 'Stand Behind Him', 'trick', 1, 0, 'Put a companion’s card from your hand out of this fight. The enemy’s attack loses 12 this round.', { g: 'company', best: true, f: 'He was paid to stand in front. It was in the terms, more or less.', n: 'A follower as a shield, at the price of his card for the rest of the fight. With the Hurt rule, also at the price of a week of his health.' });
c('doublepay', 'Double Pay', 'trick', 1, 0, 'Pay 3 coin. Play a companion’s card from your discard pile without paying its Effort.', { g: 'company', best: true, n: 'Coin spent inside a fight. The purse becomes a fourth thing to manage beside Effort, Body and Nerve.' });
c('holdline', 'Hold the Line', 'guard', 2, 2, 'Gain 10 Guard. For the rest of the fight, each companion’s card you play gives you 3 Guard. Once in a fight.', { g: 'company', s: 'grd', k: ['spent'] });
c('thatone', 'That One', 'attack', 0, 1, 'Deal 5. If you have a companion’s card in your hand, deal 9 instead.', { g: 'company', s: 'atk' });

// oaths
c('vowshield', 'Vow of the Shield', 'guard', 1, 1, 'Oath. Gain 10 Guard.', { g: 'oath', s: 'grd', k: ['oath'] });
c('firstblow', 'Let Him Strike First', 'guard', 0, 1, 'Oath. Gain 7 Guard. In the first round of a fight, gain 13 instead.', { g: 'oath', s: 'grd', k: ['oath'] });
c('challenge', 'Challenge', 'trick', 1, 0, 'Oath. Goad the enemy, and gain 5 Guard. Once in a fight.', { g: 'oath', k: ['oath', 'goad', 'spent'] });
c('quarter', 'Quarter', 'trick', 2, 0, 'Oath. The enemy gains 8 Fear. If it breaks in this fight, gain 1 Nerve more. Once in a fight.', { g: 'oath', s: 'fear', k: ['oath', 'fear', 'spent'] });
c('swornstroke', 'Sworn Stroke', 'attack', 1, 1, 'Oath. Deal 7, and 2 more for each Oath in your deck.', { g: 'oath', s: 'atk', k: ['oath'], best: true, n: 'Counts the deck, not the hand, so every Oath taken makes every Sworn Stroke better, and one Foul card makes them all Broken Oaths.' });
c('herestand', 'Here I Stand', 'guard', 2, 2, 'Oath. Gain 12 Guard. For the rest of the fight your Guard is kept from round to round, and you cannot yield. Once in a fight.', { g: 'oath', s: 'grd', k: ['oath', 'spent'], n: 'Probably too strong beside the Oath card already in the game. One of the two should go.' });
c('witnesses', 'Before Witnesses', 'trick', 1, 1, 'Oath. Your next attack this round deals 8 more. If it ends the fight, gain 1 Nerve.', { g: 'oath', k: ['oath'] });
c('vigil', 'Vigil', 'guard', 1, 1, 'Oath. Gain 7 Guard. Held. Each round it is held, it gains 3 more for the rest of the fight.', { g: 'oath', s: 'grd', k: ['oath', 'held'] });
c('vengeance', 'Oath of Vengeance', 'attack', 2, 1, 'Oath. Deal 7. If you lost Body last round, deal 15 instead.', { g: 'oath', s: 'atk', k: ['oath'] });
c('cleanhands', 'Clean Hands', 'trick', 0, 0, 'Oath. Draw 1 card and gain 3 Guard.', { g: 'oath', k: ['oath'], chance: true, n: 'Plain value, and the reason an honest deck is a little better than a careless one.' });
c('shieldweak', 'Shield the Weak', 'guard', 1, 1, 'Oath. Gain 6 Guard. Put a companion’s card from your discard pile on top of your draw pile.', { g: 'oath', s: 'grd', k: ['oath'] });

// dirty fighting
c('sand', 'Sand in the Eyes', 'trick', 0, 0, 'Foul. The enemy’s attack loses 8 this round. Once in a fight.', { g: 'foul', k: ['foul', 'spent'] });
c('knee', 'Knee', 'attack', 0, 0, 'Foul. Deal 6.', { g: 'foul', s: 'atk', k: ['foul'], n: 'Low Blow, already in the game at 4 for nothing, should be Foul as well and sit under this.' });
c('coat', 'Coat the Blade', 'trick', 1, 1, 'Foul. This round, each of your attacks that reaches the enemy’s Body gives it 2 Hex.', { g: 'foul', k: ['foul'], best: true, n: 'Poison is Hex that has to get through Guard. With Needlework it is 8 Hex for 2 Effort, if nothing stops the needles. The Hex here is not raised by Wits.' });
c('kidney', 'Knife in the Kidney', 'attack', 1, 1, 'Foul. Deal 7. If the enemy is not attacking this round, deal 15 instead.', { g: 'foul', s: 'atk', k: ['foul'], best: true, n: 'Best on the round the enemy rests, heals, prays or winds up: when its back is turned.' });
c('playdead', 'Play Dead', 'trick', 2, 1, 'Foul. The enemy does not attack this round. Next round your first attack deals 10 more. Once in a fight.', { g: 'foul', k: ['foul', 'spent'] });
c('bootknife', 'Boot Knife', 'attack', 1, 0, 'Foul. Deal 5. Held.', { g: 'foul', s: 'atk', k: ['foul', 'held'] });
c('gouge', 'Gouge', 'attack', 1, 1, 'Foul. Deal 6. The enemy is Weakened next round.', { g: 'foul', s: 'atk', k: ['foul'] });
c('talking', 'While He Is Talking', 'attack', 1, 1, 'Foul. In the first round of a fight, deal 16. After that, deal 6.', { g: 'foul', s: 'atk', k: ['foul'] });
c('beg', 'Beg', 'trick', 1, 0, 'Foul. The enemy’s attack loses 10 this round. It loses all its Fear. Once in a fight.', { g: 'foul', k: ['foul', 'spent'], f: 'It works. That is the worst of it.' });
c('cuthispurse', 'Cut His Purse', 'attack', 1, 1, 'Foul. Deal 5 and take 4 coin. Once in a fight.', { g: 'foul', s: 'atk', k: ['foul', 'spent'] });
c('caltrops', 'Caltrops', 'trick', 1, 1, 'Foul. For the rest of the fight, the enemy loses 3 Body whenever it attacks. Once in a fight.', { g: 'foul', k: ['foul', 'spent'] });
c('falseyield', 'False Yield', 'trick', 2, 0, 'Foul. Only against an enemy that would take your yield. It has no Guard this round, your attacks deal 6 more this round, and you cannot yield in this fight. Once in a fight.', { g: 'foul', k: ['foul', 'spent'], best: true, n: 'Spends the one mercy the fight offered you. Useless against anything that takes no prisoners.' });
c('hisback', 'Wait for His Back', 'trick', 1, 0, 'Foul. Cannot be played. Unplayed: if the enemy did not attack this round, your first attack next round deals 9 more.', { g: 'foul', k: ['foul', 'unplayed'], n: 'A card that is only ever left in the hand. Does leaving a Foul card unplayed break an Oath? No: only playing one does. That makes this the one Foul card an oath-keeper can carry, which is a good joke and a real loophole. Decide which.' });

// faith
c('psalm', 'Psalm', 'guard', 0, 1, 'Gain 5 Guard. Litany: 2 more for each Litany card you have played this fight.', { g: 'faith', s: 'grd', k: ['litany'] });
c('miserere', 'Miserere', 'trick', 0, 1, 'Heal 3. Litany: 1 more for each Litany card you have played this fight. Once in a fight.', { g: 'faith', k: ['litany', 'spent'] });
c('rebuke', 'Rebuke', 'attack', 1, 1, 'Deal 4. Litany: 3 more for each Litany card you have played this fight. The Dead and the Bodiless take double.', { g: 'faith', s: 'atk', k: ['litany'] });
c('holdlight', 'Hold Up the Light', 'trick', 1, 1, 'The enemy’s attack loses 3 this round. Litany: 2 more for each Litany card you have played this fight.', { g: 'faith', k: ['litany'] });
c('judgement', 'Judgement', 'attack', 2, 2, 'Deal 6 for each Litany card you have played this fight. Once in a fight.', { g: 'faith', s: 'atk', k: ['litany', 'spent'], best: true, n: 'The whole fight is the wind-up. Six Litany cards make it 36, ten make it 60, and it comes once.' });
c('penance', 'Penance', 'trick', 1, 0, 'Lose 3 Body. It counts as two Litany cards played.', { g: 'faith', k: ['litany'] });
c('layhands', 'Lay On Hands', 'trick', 2, 1, 'Heal 6. A Wound in your hand is mended for good. Once in a fight.', { g: 'faith', k: ['spent'], n: 'Mending inside a fight is worth coin outside it. Rare, and it needs the Wound in the hand at the same time.' });
c('castout', 'Cast Out', 'curse', 2, 2, 'Every Dread in your hand and your piles is out of this fight. The enemy gains 3 Hex for each.', { g: 'faith', best: true, n: 'Turns the Wight’s and the Witchfinder’s whole plan into a curse on them. Dead weight against anything else.' });
c('sanctuary', 'Sanctuary', 'guard', 2, 2, 'Gain 12 Guard. If you play no attack this round, this Guard is kept for the next. Litany.', { g: 'faith', s: 'grd', k: ['litany'] });
c('amen', 'Amen', 'trick', 1, 0, 'Can only be played if every card you have played this round was a Litany card. Gain 1 Effort and draw 1 card.', { g: 'faith', k: ['litany'], chance: true });
c('martyr', 'Martyr’s Share', 'guard', 1, 1, 'Gain 4 Guard, and 4 more for each Wound in your deck.', { g: 'faith', s: 'grd' });
c('bell', 'Ring the Bell', 'trick', 1, 1, 'The enemy loses all its Guard and cannot heal this round. The Dead lose 8 Body. Once in a fight.', { g: 'faith', k: ['spent'] });
c('blessblade', 'Bless the Blade', 'trick', 1, 1, 'This round your attacks deal 2 more, and the Bodiless take them in full. Litany.', { g: 'faith', k: ['litany'] });

// blood and scars
c('bitedown', 'Bite Down', 'trick', 0, 0, 'Lose 3 Body. Draw 2 cards.', { g: 'blood', chance: true });
c('oldscars', 'Old Scars', 'guard', 1, 1, 'Gain 5 Guard, and 4 more for each Wound in your hand.', { g: 'blood', s: 'grd' });
c('cauterise', 'Cauterise', 'trick', 1, 1, 'Lose 3 Body. A Wound in your hand is out of this fight.', { g: 'blood' });
c('redmist', 'Red Mist', 'trick', 2, 1, 'For the rest of the fight your attacks deal 4 more, and your cards give you no Guard. Once in a fight.', { g: 'blood', k: ['spent'], n: 'Armour still works. So does being dead.' });
c('bleedfor', 'Bleed for It', 'attack', 1, 1, 'Lose 4 Body. Deal 16.', { g: 'blood', s: 'atk' });
c('usepain', 'Use the Pain', 'trick', 1, 0, 'Discard a Wound from your hand. Gain 2 Effort.', { g: 'blood', best: true, n: 'A Wound in hand becomes two Effort. The Wound comes back round, so the card is worth more the worse off you are, which is the whole build in one line.' });
c('backwall', 'Back to the Wall', 'trick', 2, 0, 'Can only be played at 8 Body or less. Gain 3 Effort. Once in a fight.', { g: 'blood', k: ['spent'] });
c('scartissue', 'Scar Tissue', 'guard', 1, 1, 'Gain 7 Guard. For the rest of the fight, a Wound joins your deck only when you lose 10 or more in a round.', { g: 'blood', s: 'grd' });
c('tithe', 'Blood Tithe', 'curse', 1, 0, 'Lose 2 Body. The enemy gains 4 Hex.', { g: 'blood', s: 'hex' });
c('nothingleft', 'Nothing Left to Lose', 'attack', 2, 2, 'Deal 8, and as much again as the Body you are missing, to 22 more at most.', { g: 'blood', s: 'atk' });
c('sharewound', 'Share the Wound', 'attack', 2, 1, 'Deal 6. Put a Wound from your hand on the enemy: it is out of this fight, and the enemy’s attacks lose 3 for the rest of it.', { g: 'blood', s: 'atk', best: true, f: 'Here. You carry it for a while.' });
c('grit', 'Grit', 'trick', 0, 0, 'Can only be played if you lost Body last round. Gain 1 Effort.', { g: 'blood' });
c('scab', 'Pick the Scab', 'attack', 1, 1, 'Deal 9. If you have a Wound in your hand, deal 15 instead and lose 2 Body.', { g: 'blood', s: 'atk' });

// cold nerve
c('throwitin', 'Throw It In', 'trick', 1, 0, 'Draw 1 card. Thrown: gain 1 Effort this round.', { g: 'nerve', k: ['thrown'], chance: true });
c('stillness', 'Stillness', 'guard', 1, 1, 'Gain 6 Guard. Thrown: gain 6 Guard.', { g: 'nerve', s: 'grd', k: ['thrown'] });
c('resolve', 'Resolve', 'trick', 2, 1, 'If you have no Nerve, gain 1 Nerve. Once in a fight.', { g: 'nerve', k: ['spent'], n: 'Nerve made in a fight is Nerve for the next barrow. Kept narrow on purpose.' });
c('steeled', 'Steeled Blow', 'attack', 1, 1, 'Deal 8. You may spend 1 Nerve: deal 19 instead.', { g: 'nerve', s: 'atk', k: ['steel'], best: true, n: 'Eleven more for a Nerve. The Nerve was also your second look at a bad hand and your way past a hazard, so the price is real and different every time.' });
c('bidetime', 'Bide Your Time', 'trick', 0, null, 'Cannot be played. Unplayed: next round, draw 2 more cards.', { g: 'nerve', k: ['unplayed'], n: 'A hand slot now for two cards later. If you spend Nerve, it goes with the rest.' });
c('ironwill', 'Iron Will', 'guard', 2, 1, 'Gain 4 Guard for each Nerve you have.', { g: 'nerve', s: 'grd', best: true, n: 'Pays for Nerve kept, not Nerve spent. It sets the build against itself, which is where the decisions are.' });
c('lookdeath', 'Look It in the Eye', 'trick', 2, 0, 'Needs 1 Nerve. This round, if the enemy’s attack would kill you, you are left at 1 Body instead. Lose all your Nerve. Once in a fight.', { g: 'nerve', k: ['steel', 'spent'] });
c('secondlook', 'Second Look', 'trick', 1, 0, 'Discard any number of cards from your hand. Draw as many.', { g: 'nerve', chance: true });
c('deadcalm', 'Dead Calm', 'trick', 2, 1, 'For the rest of the fight, each Nerve you spend also gives you 1 Effort. Once in a fight.', { g: 'nerve', k: ['spent'] });
c('fold', 'Know When to Fold', 'guard', 1, 0, 'Gain 3 Guard. Thrown: the enemy’s attack loses 5 this round.', { g: 'nerve', s: 'grd', k: ['thrown'] });
c('unshaken', 'Unshaken', 'guard', 1, 1, 'Gain 6 Guard. A Dread in your hand is out of this fight.', { g: 'nerve', s: 'grd' });
c('coldblood', 'Cold Blood', 'attack', 1, 1, 'Deal 7. If you have spent Nerve this round, deal 13 instead.', { g: 'nerve', s: 'atk' });

// reading and tempo
c('sizeup', 'Size Up', 'trick', 0, 0, 'For the rest of the fight you see the enemy’s next move as well as this one. Once in a fight.', { g: 'tempo', k: ['foresight', 'spent'] });
c('goad', 'Goad', 'trick', 1, 1, 'The enemy attacks this round: its move becomes its plainest attack.', { g: 'tempo', k: ['goad'], best: true, n: 'Stops a prayer, a heal, a wind-up or a shield wall, at the price of taking a blow you chose. It is also what makes Riposte, Set the Spear and Bleed pay on demand.' });
c('wrongfoot', 'Wrong-Foot', 'trick', 2, 2, 'The enemy does nothing this round. Next round it does what it showed. Once in a fight.', { g: 'tempo', k: ['stall', 'spent'], best: true, n: 'Delays, never cancels. One free round to load a Held Blow, to heal, or to finish a wind-up of your own.' });
c('crowd', 'Crowd Him', 'attack', 1, 1, 'Deal 6. If the enemy is winding up, the move it is preparing loses 6.', { g: 'tempo', s: 'atk' });
c('bait', 'Bait', 'trick', 1, 0, 'If the enemy attacks this round, your next guard card blocks 6 more. If it does not, your next attack deals 6 more.', { g: 'tempo' });
c('anticipate', 'Anticipate', 'guard', 1, 1, 'Gain 5 Guard. If you saw this move a round ago, gain 12 instead.', { g: 'tempo', s: 'grd', k: ['foresight'], best: true, n: 'The payoff that makes Foresight a build and not a convenience.' });
c('takeopening', 'Take the Opening', 'attack', 1, 1, 'Deal 7. If the enemy shows no attack this round, gain 1 Effort.', { g: 'tempo', s: 'atk' });
c('tell', 'Spot the Tell', 'trick', 1, 0, 'Draw 1 card. If the enemy shows the move it made last round, draw 2 instead.', { g: 'tempo', chance: true });

// what you carry: signature cards
c('sig_falchion', 'Reaver’s Stroke', 'attack', 1, 1, 'Deal 8. If the enemy has no Guard, it gains 3 Bleed.', { g: 'gear', s: 'atk', k: ['signature', 'bleed'], needs: { gear: 'Reaver’s Falchion (hand)' } });
c('sig_staff', 'Thornwork', 'curse', 1, 1, 'Gain 5 Guard. The enemy gains 2 Hex.', { g: 'gear', s: 'hex', k: ['signature'], needs: { gear: 'Blackthorn Staff (hand)' } });
c('sig_blade', 'The Castellan’s Answer', 'attack', 2, 1, 'Deal 10. If you hold Guard, deal 15 instead.', { g: 'gear', s: 'atk', k: ['signature'], needs: { gear: 'The Castellan’s Blade (hand)' } });
c('sig_dirk', 'Off-Hand Dirk', 'attack', 0, 0, 'Deal 3. If you have attacked this round, deal 6 instead.', { g: 'gear', s: 'atk', k: ['signature'], needs: { gear: 'Long Dirk (off hand)' } });
c('sig_buckler', 'Buckler Punch', 'attack', 0, 0, 'Deal 3 and gain 3 Guard.', { g: 'gear', s: 'atk', k: ['signature'], needs: { gear: 'Buckler (off hand)' } });
c('sig_kite', 'Shield Bash', 'attack', 1, 1, 'Deal as much as the Guard you hold, to 16 at most.', { g: 'gear', k: ['signature'], needs: { gear: 'Kite Shield (off hand)' }, n: 'Borrowed plainly from Slay the Spire’s Body Slam, with a ceiling.' });
c('sig_mail', 'Trust the Mail', 'guard', 1, 0, 'Gain 8 Guard. Once in a fight.', { g: 'gear', s: 'grd', k: ['signature', 'spent'], needs: { gear: 'Mail Shirt (body)' } });
c('sig_harness', 'Steel Front', 'guard', 2, 1, 'Gain 9 Guard. You cannot take a Wound this round.', { g: 'gear', s: 'grd', k: ['signature'], needs: { gear: 'The Castellan’s Harness (body)' } });
c('sig_courier', 'Light Feet', 'trick', 1, 0, 'Gain 1 Effort. Once in a fight.', { g: 'gear', k: ['signature', 'spent'], needs: { gear: 'Courier’s Boots (feet)' }, n: 'Would replace the boots’ present rule of 1 more Effort in the first round: the same gift, but drawn, so it may come when it matters or not at all.' });
c('sig_hare', 'Rub the Foot', 'trick', 0, 0, 'Shuffle your hand into your draw pile and draw as many. It costs no Nerve. Once in a fight.', { g: 'gear', k: ['signature', 'spent'], chance: true, needs: { gear: 'Hare’s Foot (charm)' } });
c('sig_knuckle', 'Kiss the Knuckle', 'trick', 1, 0, 'Every Dread in your hand is out of this fight. Once in a fight.', { g: 'gear', k: ['signature', 'spent'], needs: { gear: 'Saint’s Knuckle (charm)' } });
c('sig_crown', 'The Crown Speaks', 'trick', 2, 0, 'The enemy gains 10 Fear. A Dread joins your deck for this fight. Once in a fight.', { g: 'gear', s: 'fear', k: ['signature', 'fear', 'spent'], needs: { gear: 'The Pale Crown (charm)' } });
c('sig_lantern', 'Raise the Lantern', 'trick', 1, 0, 'For the rest of the fight you see the enemy’s next move as well. This round the Bodiless take your attacks in full. Once in a fight.', { g: 'gear', k: ['signature', 'foresight', 'spent'], needs: { gear: 'Horn Lantern (pack)' } });
c('sig_rope', 'Tangle', 'trick', 0, 1, 'The enemy’s attack loses 6 this round and the next. Once in a fight.', { g: 'gear', k: ['signature', 'spent'], needs: { gear: 'Rope and Irons (pack)' } });
c('sig_picks', 'Find the Gap', 'attack', 0, 1, 'Deal 6. Armour does not reduce this.', { g: 'gear', s: 'atk', k: ['signature'], needs: { gear: 'Thief’s Picks (pack)' } });
c('sig_seal', 'Wave the Seal', 'trick', 1, 0, 'Only against those who serve a lord: the enemy does not attack this round. Once in a fight.', { g: 'gear', k: ['signature', 'spent'], needs: { gear: 'Forged Seal (pack)' }, f: 'It is a very good seal. Nobody has yet asked whose.' });
c('sig_hammer', 'Crack the Shell', 'attack', 1, 2, 'Deal 12. The enemy loses 2 Armour for the rest of the fight.', { g: 'gear', s: 'atk', k: ['signature'], needs: { gear: 'War Hammer (hand, new)' } });
c('sig_spear', 'Set the Spear', 'guard', 1, 1, 'Gain 6 Guard. If the enemy attacks this round, it loses 8 Body before the blow lands.', { g: 'gear', s: 'grd', k: ['signature'], best: true, needs: { gear: 'Boar Spear (hand, new)' }, n: 'A guard card that kills. If the 8 fells the enemy, the blow never lands. Goad makes it certain.' });
c('sig_sling', 'Sling Stone', 'attack', 0, 0, 'Deal 4. Held.', { g: 'gear', s: 'atk', k: ['signature', 'held'], needs: { gear: 'Sling (off hand, new)' } });
c('sig_maingauche', 'Left-Hand Parry', 'guard', 1, 0, 'Gain 4 Guard. If you have attacked this round, gain 8 instead.', { g: 'gear', s: 'grd', k: ['signature'], needs: { gear: 'Parrying Dagger (off hand, new)' } });
c('sig_bill', 'Hook and Pull', 'attack', 1, 1, 'The enemy loses 8 Guard. Then deal 6.', { g: 'gear', s: 'atk', k: ['signature'], needs: { gear: 'Bill-Hook (hand, new)' } });
c('sig_horn', 'Sound the Horn', 'trick', 1, 1, 'Take every companion’s card from your draw pile into your hand. Once in a fight.', { g: 'gear', k: ['signature', 'spent'], chance: true, needs: { gear: 'Hunting Horn (pack, new)' } });
c('sig_whet', 'Whetted Edge', 'trick', 0, 0, 'Your attacks deal 2 more for the rest of the fight. Once in a fight.', { g: 'gear', k: ['signature', 'spent'], needs: { gear: 'Whetstone (pack, new)' } });
c('sig_scourge', 'The Scourge', 'attack', 1, 1, 'Lose 2 Body. Deal 9. Litany.', { g: 'gear', s: 'atk', k: ['signature', 'litany'], needs: { gear: 'Penitent’s Scourge (hand, new)' } });
// what you carry: pack goods, used up
c('use_salve', 'Pot of Salve', 'trick', 0, 0, 'Heal 6. Used up.', { g: 'gear', k: ['usedup'], needs: { gear: 'A pot of salve in the pack' }, n: 'Salve today is used outside fights only. As a card it can also be used inside one, if it is drawn.' });
c('use_linen', 'Clean Linen', 'trick', 0, 1, 'A Wound in your hand is mended for good. Used up.', { g: 'gear', k: ['usedup'], needs: { gear: 'Linen in the pack' } });
c('use_holywater', 'Holy Water', 'trick', 1, 0, 'The Dead and the Bodiless lose 12 Body. Anyone else gets wet. Used up.', { g: 'gear', k: ['usedup'], needs: { gear: 'A flask in the pack' } });
c('use_smoke', 'Smoke-Pot', 'trick', 1, 0, 'You get away. The fight ends, and you take nothing from it. Used up.', { g: 'gear', k: ['usedup'], best: true, needs: { gear: 'A smoke-pot in the pack' }, n: 'A way out of a fight that offers none, which must be bought beforehand and drawn in time. What follows you is still following.' });
c('use_nightshade', 'Nightshade', 'curse', 1, 0, 'Foul. The enemy gains 6 Hex. Used up.', { g: 'gear', k: ['usedup', 'foul'], needs: { gear: 'A vial in the pack' } });
c('use_firepot', 'Fire-Pot', 'attack', 2, 1, 'Deal 14. A band takes double. Used up.', { g: 'gear', k: ['usedup'], needs: { gear: 'A pot of pitch in the pack' } });
c('use_spirits', 'Strong Spirits', 'trick', 0, 0, 'Gain 2 Effort this round. Next round you draw 1 card fewer. Used up.', { g: 'gear', k: ['usedup'], needs: { gear: 'A flask in the pack' } });

// what you are
c('tr_forhire', 'Earn It', 'attack', 1, 1, 'Deal 8. If this ends the fight, gain 5 coin.', { g: 'trait', s: 'atk', k: ['signature'], needs: { trait: 'For Hire' } });
c('tr_sight', 'I Saw This', 'trick', 1, 0, 'For the rest of the fight you see the enemy’s next move as well. Draw 1 card. Once in a fight.', { g: 'trait', k: ['signature', 'foresight', 'spent'], chance: true, needs: { trait: 'The Sight' } });
c('tr_marked', 'Show the Brand', 'trick', 1, 0, 'The enemy gains 8 Fear, unless it serves a lord. Once in a fight.', { g: 'trait', s: 'fear', k: ['signature', 'fear', 'spent'], needs: { trait: 'Branded' } });
c('tr_touched', 'Barrow-Chill', 'curse', 1, 1, 'The enemy gains 3 Hex. If you have a Dread in your hand, 6 instead.', { g: 'trait', s: 'hex', k: ['signature'], needs: { trait: 'Barrow-touched' } });
c('tr_scarred', 'Seen Worse', 'guard', 1, 0, 'Can only be played if the enemy shows an attack of 15 or more. Gain 8 Guard.', { g: 'trait', s: 'grd', k: ['signature'], needs: { trait: 'Scarred' } });
c('tr_pact', 'What Is Owed', 'curse', 2, 0, 'Lose 3 Body. Double the enemy’s Hex.', { g: 'trait', k: ['signature'], needs: { trait: 'Pact-bound' }, n: 'A second Blight, free, paid in Body. If the Old Craft ambition hands out both, Hex doubles twice a cycle. Count before shipping it.' });

// burdens. lasting: stays in the deck after the fight.
c('deepwound', 'Deep Wound', 'burden', 3, null, 'Cannot be played. When you draw it, lose 1 Body. A leech can make it a Wound.', { g: 'burden', n: 'From losing 14 or more in one round: twice the Wound line.' });
c('scar', 'Scar', 'burden', 3, null, 'Cannot be played. In a round when it is in your hand, you cannot take a Wound.', { g: 'burden', best: true, n: 'What a Wound becomes when it is mended cheaply. Still a dead card, but one that guards the Wound line on the rounds it shows up. A full mending costs more and leaves nothing.' });
c('bleeding', 'Bleeding', 'burden', 3, 1, 'If it is in your hand when the round ends, lose 2 Body. You may play it for 1 Effort: it is out of this fight.', { g: 'burden', n: 'For this fight only. An Effort now, or 2 Body every time it comes round.' });
c('irons', 'Irons', 'burden', 3, 2, 'While it is in your hand your attacks deal 3 less. You may play it for 2 Effort: it is out of this fight.', { g: 'burden', n: 'For this fight only.' });
c('pox', 'The Pox', 'burden', 3, null, 'Cannot be played. When you draw it, the first card you play this round costs 1 more. An infirmary cures it.', { g: 'burden', n: 'Lasting.' });
c('doubt', 'Doubt', 'burden', 3, null, 'Cannot be played. When you draw it, discard a card at random.', { g: 'burden', n: 'For this fight only.' });
c('guilt', 'Guilt', 'burden', 3, null, 'Cannot be played. While it is in your hand you cannot play Oath or Litany cards. Confession lifts it.', { g: 'burden', n: 'Lasting. Dead weight to most, poison to the two builds that claim to be good.' });
c('brokenoath', 'Broken Oath', 'burden', 3, null, 'Cannot be played. While it is in your hand, your cards deal 2 less and block 2 less. It does not mend.', { g: 'burden', n: 'Lasting. What every Oath card becomes when you play something Foul.' });
c('debt_r', 'Debt (revised)', 'burden', 3, 0, 'When you draw it, you have 1 less Effort this round. You may play it for 6 coin: it leaves your deck for good.', { g: 'burden', best: true, n: 'Debt as it is in the game, plus a way to pay it in the middle of a fight, when 6 coin and a card play are both dear.' });
c('rot', 'Grave-Rot', 'burden', 3, null, 'Cannot be played. If it is in your hand when the round ends, lose 1 Body. An infirmary cures it.', { g: 'burden', n: 'Lasting.' });
c('fenwater', 'Fen-Water', 'burden', 3, null, 'Cannot be played. When you draw it, your guard cards block 2 less this round.', { g: 'burden', n: 'For this fight only.' });
c('promise', 'A Promise', 'burden', 3, null, 'Cannot be played. When you have done what you promised, it becomes a Rare card of your choosing.', { g: 'burden', best: true, n: 'Lasting. A quest that sits in your hand in every fight until it is done. Given by encounters: carry the letter, bury the man, come back by winter.' });
c('evilluck', 'Evil Luck', 'burden', 3, null, 'Cannot be played. When you draw it, an even chance: you have 1 less Effort this round.', { g: 'burden', chance: true, n: 'Lasting, until someone who knows how lifts it.' });
c('shame', 'Shame', 'burden', 3, null, 'Cannot be played. It leaves your deck when you next beat an enemy that would have taken your yield.', { g: 'burden', best: true, n: 'Lasting. What yielding costs beyond the purse, and it is paid off by fighting, not by coin.' });
c('caltrop', 'Caltrops Underfoot', 'burden', 3, 1, 'When you draw it, lose 2 Body. You may play it for 1 Effort: it is out of this fight.', { g: 'burden', n: 'For this fight only.' });
c('illwished', 'Ill-Wished', 'burden', 3, null, 'Cannot be played. When you draw it, lose 2 Body.', { g: 'burden', n: 'For this fight only. How an enemy’s curse on you is written: as cards, not as a number.' });
c('weariness', 'Weariness', 'burden', 3, null, 'Cannot be played. Gone when the fight ends.', { g: 'burden', k: ['weariness'], n: 'For this fight only. One joins your deck every round from the seventh: the fight’s own clock.' });

// ---- opponents. stage: 1 early road trouble, 2 mid threats, 3 elite and pursuer class, 4 late horrors.
// body: [at level 0, more for each level]. breakAt 0: it never breaks. yields: what yielding costs, or null if it takes no yield.
// A move's atk is written as the game would show it (L is the enemy's level); a0 is the same blow as a plain number at level 0, about three rounds in, for comparing enemies.
// w: how often the move comes up, roughly. plain: the move a Goad forces. spoil: the Body to take in that round to stop what follows.
const FOES = {};
function m(name, atk, a0, text, o) { o = o || {}; return { name, atk, a0: a0 || 0, text: text || '', guard: o.guard == null ? null : o.guard, spoil: o.spoil || null, counter: o.counter || null, w: o.w == null ? 1 : o.w, plain: !!o.plain }; }
function o(id, name, stage, line, d) { FOES[id] = Object.assign({ id, name, stage, line, natures: [], armour: 0, band: null, terms: null, ransom: null, yields: null, note: null }, d); }

// stage 1: early road trouble
o('deserter', 'The Starved Deserter', 1, 'He ran from the war, and then from the war’s rations.', { body: [26, 5], breakAt: 8, yields: 'He takes your food and a third of your purse.',
  habit: 'Hungrier every round: his attacks lose 1 for each round gone. What he snatches he keeps unless you beat him.',
  twist: 'The one enemy that gets weaker. Waiting him out behind Guard is a real plan, and the price is the coin he lifts while you wait.',
  moves: [m('Flail', '9 + L − rounds gone', 8, 'He swings like a man who has not eaten.', { w: 2, plain: true }), m('Snatch', '4 + L', 4, 'He takes 3 coin from your purse.'), m('Cower', null, 0, 'No attack.', { guard: 8 })],
  spoils: 'What he took, and 2 coin. Broken and not slain: he will follow you for his keep, a Hired Blade with no hiring price.' });
o('tollmen', 'The Toll-Men', 1, 'A chain, three staves, and a toll that went up this morning.', { body: [30, 6], breakAt: 10, band: { men: 3, each: 10 }, yields: 'You pay the toll: 5 coin.',
  habit: 'Three men. Every 10 Body you take from them puts one down.',
  twist: 'A band at its simplest. Their attack is 4 for each man standing, so the first 10 you deal is also the best Guard you will play.',
  moves: [m('Staves', '4 a man + L', 10, 'All of them at once.', { w: 2, plain: true }), m('Bar the Way', '2 a man', 5, 'They close up.', { guard: '4 a man' }), m('Whistle for Another', null, 0, 'Wind-up. Spoil 8, or a fourth man joins: 10 Body and one more stave.', { spoil: 8 })],
  spoils: 'The toll box: 6 coin. A Common card.' });
o('cutpurses', 'The Cutpurse and Her Brother', 1, 'He apologises for bumping into you. She is already gone.', { body: [28, 5], breakAt: 9, yields: 'They take the whole purse.',
  habit: 'One jostles, one cuts. A Lift takes a card out of your hand for the rest of the fight.',
  twist: 'They steal cards, not Body. Whatever you most want to keep in your hand should be played first.',
  moves: [m('Jostle', '5 + L', 5, 'Next round you draw 1 card fewer.'), m('Lift', '3', 3, 'She takes a card from your hand at random, for this fight.'), m('Knife', '10 + L', 10, 'When the talking fails.', { plain: true })],
  spoils: '5 coin, and what they had lifted from someone else: a Common card.' });
o('resurrection', 'The Resurrection Men', 1, 'The physicians pay by the body, and are not particular about the date.', { body: [34, 6], breakAt: 10, yields: 'They take half your purse, and look at you as if measuring.',
  habit: 'Dirt in your face means you do not see their next move.',
  twist: 'Every other round is fought blind. Guard for the worst, or gamble on the best.',
  moves: [m('Shovel', '10 + L', 10, 'The flat of it.', { w: 2, plain: true }), m('Dirt in Your Face', '4', 4, 'You do not see their next move.'), m('Sack and Rope', '6 + L', 6, 'They try to bag you.', { guard: 6 })],
  spoils: '4 coin, and something off the cart: a pot of salve, or linen.' });
o('hedgewitch', 'The Hedge-Witch', 1, 'She was here before the hedge.', { body: [22, 4], breakAt: 0, yields: 'She takes a card from your deck, for good. Her choice.',
  habit: 'Each Ill Wish puts an Ill-Wished in your deck for this fight. She has almost no Body.',
  twist: 'A race against your own deck filling up. Anything kills her. The question is how many wishes you allow first.',
  moves: [m('Ill Wish', null, 0, 'No attack. An Ill-Wished joins your deck for this fight.', { w: 2 }), m('Thorn', '6 + L', 6, 'A stick with opinions.', { plain: true }), m('Bar the Door', null, 0, 'No attack.', { guard: 10 })],
  spoils: 'A curse card to choose.' });
o('bailiffs', 'The Bailiff’s Men', 1, 'They have a warrant. One of them can nearly read it.', { body: [36, 6], breakAt: 12, band: { men: 3, each: 12 }, natures: ['serves'], yields: 'A fine of 8 coin. If you cannot pay, the Brand.',
  habit: 'They want you in irons, not dead.',
  twist: 'Irons are a burden you can pay Effort to throw off, in a fight where yielding is cheap with a full purse and ruinous with an empty one.',
  moves: [m('Cudgels', '3 a man + L', 8, 'Not hard. Often.', { w: 2, plain: true }), m('Irons', '4', 4, 'An Irons joins your hand next round.'), m('Read the Warrant', null, 0, 'Wind-up. Spoil 9, or next round: Take Him, 16 + 2L.', { guard: 9, spoil: 9 })],
  spoils: '6 coin. If you killed them: a price on your head, and the Thief-Taker sets out.' });
o('lostsoldier', 'The Lost Soldier', 1, 'Nobody told him it was over. Nobody would know who to tell.', { body: [38, 6], breakAt: 0,
  habit: 'He does what you did. Spend more Effort attacking than guarding, and next round he attacks. Otherwise he waits behind his shield.',
  twist: 'You are fighting your own last round. A round spent guarding buys his shield; a round spent attacking buys his answer.',
  moves: [m('Stand To', '7', 7, 'The first round only.', { guard: 5 }), m('Answer in Kind', '8 + L, and 2 for each attack you made last round', 11, 'Shown after you attacked.', { plain: true }), m('Shield Up', '5 + L', 5, 'Shown after you guarded.', { guard: 12 })],
  spoils: 'His shield: a Buckler, or a Kite Shield from level 2. Or 5 coin.' });
o('drowned', 'The Drowned Man', 1, 'The fen gives back what it is given, in the end.', { body: [32, 7], breakAt: 0, natures: ['dead'],
  habit: 'Slow: it moves two rounds in three. What it drags down stays wet.',
  twist: 'Its Drag only matters if it reaches your Body, so it is the first enemy that asks you to block one particular blow and let the others through.',
  moves: [m('Reach', '8 + L', 8, 'Slow and certain.', { plain: true }), m('Drag Down', '6 + L', 6, 'If it reaches your Body, a Fen-Water joins your deck for this fight.'), m('Sink', null, 0, 'No attack. It heals 6.')],
  spoils: 'Whatever it drowned with: 3 coin, or a Common piece of gear.' });
o('beggars', 'The Beggar King’s Boys', 1, 'Five of them. None over twelve.', { body: [30, 5], breakAt: 12, band: { men: 5, each: 6 }, yields: 'They take 6 coin and the smallest thing in your pack.',
  habit: 'They run when two are left.',
  twist: 'Bring them to nothing instead of letting them break, and a Guilt joins your deck. The only fight where hitting too hard is the mistake.',
  moves: [m('Stones', '2 a boy + L', 8, 'From three sides.', { w: 2, plain: true }), m('Swarm', '3 a boy', 11, 'All over you.'), m('Pick Pockets', '1 a boy', 4, 'They take 1 coin for each boy.')],
  spoils: 'Your own coin back, and 3 more. Slain: nothing more, and Guilt.' });
o('preacher', 'The Road Preacher', 1, 'The end is coming. He would like it noted that he said so first.', { body: [30, 6], breakAt: 0, natures: ['fearless'],
  habit: 'He scourges himself, and every scourging makes his blows 4 heavier.',
  twist: 'He spends his own Body to grow. Guard long enough and he does half your work; wait too long and one Lay On is a Wound.',
  moves: [m('Scourge Himself', null, 0, 'No attack. He loses 4 Body. His attacks deal 4 more for the rest of the fight.', { w: 2 }), m('Sermon', '6 + L + scourgings', 10, 'With gestures.', { plain: true }), m('Lay On', '10 + L + scourgings', 14, 'With the book.')],
  spoils: 'His book: a Litany card to choose.' });
o('drunkknight', 'The Drunk Knight', 1, 'He has a horse somewhere. He had a lord somewhere.', { body: [40, 8], breakAt: 12, armour: 3, yields: 'He takes half your purse and tells you about his wars.', ransom: 'Broken: 12 coin from his family, eventually. Slain: a Mail Shirt, dented.',
  habit: 'He sways, then swings. Armour 3.',
  twist: 'Armour takes 3 from every attack you make. Needlework does nothing to him; one Hew does nearly everything. The first enemy that tells you your deck has a shape.',
  moves: [m('Sway', null, 0, 'No attack and no Guard. Next round: the Great Swing.'), m('Great Swing', '16 + 2L', 16, 'It would cut a door in half.'), m('Mailed Fist', '8 + L', 8, 'Casual.', { guard: 6, plain: true })],
  spoils: 'The ransom, or the mail. Not both.' });

// stage 2: mid threats
o('sergeant', 'The Sergeant-at-Arms', 2, 'Twenty years of other men’s mistakes.', { body: [52, 9], breakAt: 10, natures: ['serves'], yields: 'A fine of 10 coin.',
  habit: 'On his shield rounds, every attack you make costs you 4 Body.',
  twist: 'Counter. There are rounds when attacking is simply wrong, unless you take the shield away first.',
  moves: [m('Mace', '12 + L', 12, 'No flourish.', { w: 2, plain: true }), m('Shield and Wait', null, 0, 'No attack. Counter 4.', { guard: 14, counter: 4 }), m('Shield Rush', '9 + L', 9, 'The boss of it, in your teeth.', { guard: 8 })],
  spoils: '8 coin and a card, Common or Uncommon.' });
o('hedgeknight', 'The Hedge Knight', 2, 'Landless, lordless, and still better armed than you.', { body: [60, 10], breakAt: 20, armour: 4, yields: 'He takes your purse and the thing in your hand.', ransom: 'Broken: 20 coin. Slain: his harness, and no ransom.',
  habit: 'Couches the lance, then rides it home. Armour 4. He yields early: he has done this before.',
  twist: 'You choose your spoils by how you end it. He is worth coin alive and steel dead, and No Quarter and Offer Terms are the two cards that let you choose. His Armour means seven Strikes will not spoil the lance and one Hew will.',
  moves: [m('Couch the Lance', null, 0, 'Wind-up. Spoil 10, or next round: the Lance.', { guard: 4, spoil: 10 }), m('The Lance', '24 + 2L', 24, 'Only after a wind-up.', { w: .7 }), m('Sword', '11 + L', 11, 'Workmanlike.', { w: 2, plain: true }), m('Visor Down', '6', 6, 'He waits for you to tire.', { guard: 12 })],
  spoils: 'The ransom, or the harness.' });
o('plaguecart', 'The Plague Cart', 2, 'Two carters, paid by the load.', { body: [44, 8], breakAt: 14, yields: 'They let you pass. It costs nothing but the road.',
  habit: 'A Cough that reaches your Body leaves the Pox, and the Pox stays.',
  twist: 'The fight is easy and the bill comes later. Every round near the cart risks a burden that lasts until an infirmary, so speed is worth more than Body here.',
  moves: [m('Hook', '9 + L', 9, 'For moving what does not want moving.', { w: 2, plain: true }), m('Cough', '3', 3, 'If it reaches your Body, a Pox joins your deck, for good.'), m('Quicklime', '6', 6, 'Next round you draw 1 card fewer.')],
  spoils: '9 coin taken from the dead, and whatever that does to your Name.' });
o('duellist', 'The Duellist', 2, 'She has killed four men over a matter of precedence at a door.', { body: [46, 8], breakAt: 0, terms: 'To first blood. Whoever loses 10 or more Body in one round has lost. Nobody dies.',
  habit: 'She watches what you do and answers it. Play two attack cards in a round, and next round she parries.',
  twist: 'Both of you lose by taking 10 in a round, so the fight is one clean exchange that you set up over several rounds.',
  moves: [m('Salute', null, 0, 'The first round only. No attack.', { guard: 6 }), m('Lunge', '13 + L', 13, 'The whole arm.', { w: 2, plain: true }), m('Parry and Answer', null, 0, 'Shown after a round in which you played two or more attack cards. Counter 6.', { guard: 12, counter: 6 }), m('Stop-Hit', '8 + L', 8, 'A warning.', { guard: 8 })],
  spoils: 'Her stake: 12 coin, 2 Name, and a card from Counter-fighting. If you lose: your stake, and a Shame.' });
o('taxfarmer', 'The Tax Farmer and His Guard', 2, 'He bought the right to collect. He intends to see a return.', { body: [58, 9], breakAt: 16, band: { men: 3, each: 14 }, natures: ['serves'], yields: 'You pay the tax: 10 coin, at any moment in the fight.',
  habit: 'Three halberds and a man with a strongbox. When the guards are down, he pays you to stop.',
  twist: 'The prize leaks. Each time he Counts the Coin unspoiled, 4 coin leaves the strongbox for somewhere safer. Tempo is money, to the coin.',
  moves: [m('Halberds', '4 a guard + L', 10, 'Reach, and no hurry.', { w: 2, plain: true }), m('Close Ranks', '2 a guard', 4, 'Around the box.', { guard: '5 a guard' }), m('Count the Coin', null, 0, 'Wind-up. Spoil 10, or 4 coin leaves your spoils.', { spoil: 10 })],
  spoils: 'The strongbox: 24 coin, less what he sent away. The Watch notes your face.' });
o('hangedmen', 'The Hanged Men', 2, 'Three on one beam. Nobody cut them down, so they came down.', { body: [54, 9], breakAt: 0, band: { men: 3, each: 18 }, natures: ['dead'],
  habit: 'When one is put down, the others kick 4 harder.',
  twist: 'A band turned inside out: thinning it makes it worse. End all three in one round, or accept what the last one becomes.',
  moves: [m('Kick', '3 a man + L + 4 for each one down', 10, 'Heels first.', { w: 2, plain: true }), m('The Rope', '5', 5, 'Next round you draw 1 card fewer.'), m('Swing', null, 0, 'No attack.', { guard: 8 })],
  spoils: '5 coin from their pockets, and a Rare card that one of them died knowing.' });
o('fenlights', 'The Fen Lights', 2, 'Follow me, they say, in the voice of whoever you last buried.', { body: [30, 6], breakAt: 0, natures: ['bodiless', 'fearless'],
  habit: 'When it Beckons, you lose 2 Body at the end of the round for every card still in your hand. Guard does not stop it.',
  twist: 'Steel is halved, and unplayed cards hurt: Wounds, Dread and Held cards all count. It wants your hand empty, the opposite of what half this catalogue teaches.',
  moves: [m('Beckon', null, 4, 'No attack. Lose 2 Body for each card left in your hand when the round ends.', { w: 2 }), m('Flare', '8 + L', 8, 'Close, suddenly.', { plain: true }), m('Gutter', null, 0, 'No attack. It heals 5.')],
  spoils: 'Nothing you can carry. A sight of the land two roads on, and 1 Name.' });
o('deacon', 'The Deacon and His Choir', 2, 'The old hymns, with new words.', { body: [50, 9], breakAt: 0, natures: ['fearless'],
  habit: 'Every Verse left unspoiled makes every later Hymn 5 heavier.',
  twist: 'A wind-up every other round. Spoiling is a tax you pay again and again, or a debt you let grow and then have to block.',
  moves: [m('Verse', null, 0, 'Wind-up. Spoil 10, or his Hymns deal 5 more for the rest of the fight.', { guard: 6, spoil: 10, w: 2 }), m('Hymn', '10 + L + 5 for each Verse', 15, 'All together now.', { w: 2, plain: true }), m('Collection', '6', 6, 'They take 4 coin.')],
  spoils: 'The plate: 8 coin. A Litany card, if you can stand to take it.' });
o('pitfighter', 'The Pit’s Favourite', 2, 'He has a name. The crowd gave him a better one.', { body: [56, 9], breakAt: 12, yields: 'You lose your stake.',
  terms: 'The crowd. Deal 12 or more in a round and they are yours: 1 more Effort next round. Gain more Guard than you deal damage in a round and they are his: his attacks deal 3 more for the rest of the fight. A Foul card counts as 12 dealt.',
  habit: 'He plays to the crowd, and so must you.',
  twist: 'A third party scores the fight. Turtling is punished for good, and dirty fighting is applauded.',
  moves: [m('Hook', '11 + L', 11, 'The crowd likes the sound.', { w: 2, plain: true }), m('Headbutt', '8 + L', 8, 'Next round you draw 1 card fewer.'), m('Play to the Crowd', null, 0, 'No attack. His next attack deals 6 more.')],
  spoils: 'The purse: 14 coin, 2 Name.' });
o('trialchampion', 'The Lord’s Champion', 2, 'God defends the right. The lord has made sure of God’s champion.', { body: [60, 10], breakAt: 0, armour: 2, natures: ['serves'],
  terms: 'Before the court. Play a Foul card and you have lost, and are Branded. No yield. Oath cards deal or block 3 more.',
  habit: 'Measures you, hews, and every fourth round gives the court what it came for.',
  twist: 'The rules of the place reach into your deck. A dirty deck has dead cards here; an honest one is paid for its honesty, for once.',
  moves: [m('Measure You', '6', 6, 'He is in no hurry.', { guard: 10 }), m('Hew', '15 + L', 15, 'Plain and heavy.', { w: 2, plain: true }), m('The Judgement', null, 0, 'Wind-up. Spoil 16, or next round: 26 + 2L.', { guard: 8, spoil: 16 }), m('The Judgement Falls', '26 + 2L', 26, 'Only after a wind-up.', { w: .7 })],
  spoils: 'The verdict: whatever you were accused of is forgotten. 4 Name.' });
o('knifeman', 'The Knife-Man', 2, 'Small, quiet, and standing closer than he was.', { body: [44, 8], breakAt: 10, yields: 'He takes whatever you were carrying out.',
  habit: 'A Slash that reaches your Body leaves you Bleeding.',
  twist: 'Bleeding is a burden with a price on it: 1 Effort to bind it, or 2 Body every time it comes round. He turns your Effort against your Body.',
  moves: [m('Slash', '9 + L', 9, 'If it reaches your Body, a Bleeding joins your deck for this fight.', { w: 2, plain: true }), m('Feint and Stick', '6 + L, twice', 12, 'Two blows. Guard stops them in turn.'), m('Fade', null, 0, 'No attack.', { guard: 10 })],
  spoils: '7 coin and a card from Dirty fighting.' });
o('madhermit', 'The Mad Hermit', 2, 'He has been arguing with something for eleven years. He is losing.', { body: [42, 8], breakAt: 0, natures: ['fearless'],
  habit: 'He shows two moves and makes one of them, on an even chance.',
  twist: 'Two-faced moves. You plan for both or you gamble, and Nerve is the wrong tool: the uncertainty is his, not your hand’s.',
  moves: [m('A Stone, or a Blessing', '14 + L, or none', 7, 'An even chance: a stone, or he heals you 3.'), m('The Staff, or a Howl', '9 + L, or none', 5, 'An even chance: the staff, or a Dread joins your deck.', { plain: true }), m('An Embrace, or Sleep', '18 + 2L, or none', 9, 'An even chance: he crushes you, or he sleeps.')],
  spoils: 'Whatever he was guarding: a charm, Uncommon.' });
o('fletcher', 'The Black Fletcher', 2, 'He does not need to be near you. He would prefer not to be.', { body: [40, 7], breakAt: 10, yields: 'He takes half your purse, from a distance.',
  habit: 'Behind his pavise two rounds in three. He steps out to span the bow.',
  twist: 'A window. One round in three is worth attacking, so the fight pays for everything that carries strength across rounds: Bide, Wind Up, Held Blow.',
  moves: [m('Bolt', '16 + 2L', 16, 'From behind the pavise.', { guard: 14 }), m('Behind the Pavise', '5', 5, 'He waits.', { guard: 14, plain: true }), m('Span the Bow', null, 0, 'No attack, no Guard. Wind-up. Spoil 12, or his next Bolt deals 6 more.', { spoil: 12 })],
  spoils: 'A crossbow you cannot use and can sell: 10 coin.' });
o('changeling', 'The Child on the Road', 2, 'Alone, crying, and a long way from any house.', { body: [36, 8], breakAt: 0, natures: ['fearless'],
  habit: 'It weeps for three rounds. Take Body from it while it weeps, and a Guilt joins your deck. Every round it weeps, what comes after is 4 worse.',
  twist: 'Hurt a crying child and carry it for good, or stand there while it grows. A Goad ends the weeping early without the Guilt.',
  moves: [m('Weep', null, 0, 'The first three rounds. No attack. Its later attacks deal 4 more.', { w: 1.5 }), m('The Turn', '12 + L + 4 for each round wept', 20, 'It was never a child.', { plain: true }), m('Bite', '9 + L + 4 for each round wept', 17, 'It heals 4.')],
  spoils: 'Nothing. 2 Name, if a village was near enough to hear of it.' });
o('greysister', 'The Grey Sister', 2, 'She nursed the dying until she saw how much quicker it could be.', { body: [46, 8], breakAt: 8, yields: 'She takes a pot of salve, or 5 coin.',
  habit: 'Every third round she Absolves herself: all her Hex, Bleed and Fear are gone.',
  twist: 'She wipes the slate on a visible beat. Slow builds must spend themselves between Absolutions, or carry Name It.',
  moves: [m('Knife', '11 + L', 11, 'She knows where.', { plain: true }), m('Mercy-Stroke', '7 + L, and 6 more if you have a Wound in your hand', 9, 'She finishes what others started.'), m('Absolve', null, 0, 'No attack. Her Hex, Bleed and Fear are gone.', { guard: 6 })],
  spoils: 'Her bag: 2 pots of salve, 4 coin.' });

// stage 3: elite and pursuer class
o('oathbreaker', 'The Oath-Breaker', 3, 'He kept every oath but one. Nobody remembers the others.', { body: [78, 13], breakAt: 0, armour: 3,
  habit: 'Every guard card you play gives his attacks 1 more for the rest of the fight.',
  twist: 'He feeds on caution. The Wall, the safest deck in the game, is the worst one to bring.',
  moves: [m('Turncoat’s Cut', '12 + L + 1 for each guard card you have played', 15, 'He learned it from better men.', { w: 2, plain: true }), m('Break Guard', '8 + L', 8, 'Your Guard is gone before it lands, kept Guard as well.'), m('Sneer', null, 0, 'No attack.', { guard: 10 })],
  spoils: 'His sword, Rare. He was Sworn once, and it shows in the steel.' });
o('flayedprior', 'The Flayed Prior', 3, 'He took the skin off as an example. Then he kept going.', { body: [84, 14], breakAt: 0, natures: ['fearless'],
  habit: 'Penance takes 6 Body from both of you, and Guard stops none of it.',
  twist: 'He trades Body one for one, with four times your Body. A Goad turns a Penance into a blow you can block.',
  moves: [m('Penance', null, 6, 'No attack. You each lose 6 Body.', { w: 2 }), m('Lash', '11 + L', 11, 'Knotted.', { plain: true }), m('Litany of Knives', '7 + L + 2 for each round gone', 13, 'He knows it by heart.')],
  spoils: 'His scourge, and a Rare Litany card.' });
o('thieftaker', 'The Thief-Taker', 3, 'Paid on delivery. Condition not specified.', { body: [70, 13], breakAt: 0, natures: ['serves'], yields: 'He takes you in: all your coin, and the thing in your hand.',
  habit: 'He has been where you were going. The fight begins with 2 Caltrops Underfoot in your deck.',
  twist: 'A pursuer who starts the fight before it starts. If Take Alive reaches your Body, the fight ends as a yield whether you offered one or not.',
  moves: [m('Net', '5 + L', 5, 'An Irons joins your hand next round.'), m('Cudgel', '13 + L', 13, 'To soften the goods.', { w: 2, plain: true }), m('Close the Trap', null, 0, 'Wind-up. Spoil 14, or next round: Take Alive.', { guard: 8, spoil: 14 }), m('Take Alive', '22 + 2L', 22, 'Only after a wind-up. If it reaches your Body, you are taken.', { w: .7 })],
  spoils: '12 coin, 4 Name, a Rare card. For a while nobody is being paid to find you.', note: 'A fourth pursuer, for the Branded.' });
o('mute', 'The Inquisitor’s Mute', 3, 'He does not ask the questions. He is what happens after them.', { body: [96, 15], breakAt: 0, natures: ['fearless', 'mindless'],
  habit: 'Raises the maul for two rounds, and on the third it falls. He does nothing else.',
  twist: 'One blow, on a count you can see from the first round. Take 30 from his Body across the two rounds of raising and it does not fall. He cannot be goaded, fooled or Weakened.',
  moves: [m('Raise', '6 + L', 6, 'A shove with the haft. Wind-up over two rounds. Spoil 30 across both.', { w: 2, spoil: 30 }), m('The Fall', '40 + 3L', 40, 'Every third round, unless spoiled.')],
  spoils: '6 coin. He carried nothing else, and his master will hear of it.' });
o('barrowking', 'The Barrow-King', 3, 'He was buried with his court. They were not asked.', { body: [90, 15], breakAt: 0, natures: ['dead'],
  habit: 'He still expects tribute, and takes it in coin or in Body.',
  twist: 'He taxes your purse in the middle of the fight. Coin is a second Body here, and a poor traveller fights a harder king.',
  moves: [m('Tribute', null, 6, 'No attack. Pay 6 coin, or lose 12 Body when the round ends. Guard does not stop it.'), m('Royal Grasp', '14 + L + 1 for each round gone', 17, 'He takes what is his.', { w: 2, plain: true }), m('Call the Thanes', null, 0, 'No attack. 8 Guard next round as well.', { guard: 16 }), m('The Crown’s Weight', '8', 8, '2 Dread join your deck.')],
  spoils: 'The Pale Crown, if the crown is why you came. 20 coin of grave silver.' });
o('jarl', 'The Jarl and His Hearth-Men', 3, 'The ones who stayed when the river froze.', { body: [100, 14], breakAt: 12, band: { men: 4, each: 15 },
  habit: 'Four hearth-men, then the Jarl with 40 Body of his own. Fear works on the men only: with enough of it they leave him at 40.',
  twist: 'Two fights in one Body. Fear can end the first half early; nothing but steel ends the second.',
  moves: [m('Shield-Storm', '4 a man + 6 + L', 16, 'The whole line, leaning.', { w: 2, plain: true }), m('Horn', null, 0, 'Wind-up. Spoil 12, or two men come back: 30 Body.', { guard: '3 a man', spoil: 12 }), m('The Jarl’s Axe', '18 + 2L', 18, 'Only when two men or fewer stand.')],
  spoils: '18 coin, 5 Name, a Reaver’s Falchion.' });
o('mirror', 'The One Who Wears Your Face', 3, 'It came out of the fen wearing your coat.', { body: 'three times your greatest Body', bodyN: [75, 0], breakAt: 0, natures: ['fearless'],
  habit: 'Each round it shows two cards from a copy of your own deck, and plays them at you.',
  twist: 'Your deck is its moveset. Your attacks become its attacks, your guards its Guard, and your Wounds and Debts make it stumble. The leaner and sharper you are, the worse it is. The one fight where burdens are armour.',
  moves: [m('Two of your cards', 'what your cards deal', 12, 'Attack cards hit you for their number. Guard cards give it Guard. A curse puts a Dread in your deck. A burden does nothing.')],
  spoils: 'A second copy of any one card you hold.' });
o('palesaint', 'The Pale Saint', 3, 'It has not moved from the niche in two hundred years. It has moved now.', { body: [80, 13], breakAt: 0, natures: ['fearless'],
  habit: 'When it is Blessed, the Hex on it becomes Guard for the round, and half its Hex is gone.',
  twist: 'The answer to the curse build. Hex feeds its Guard, so the Evil Eye must strike before the Blessing or bring Sunder.',
  moves: [m('Blessing', null, 0, 'No attack. Its Hex becomes Guard this round. Half its Hex is gone.', { guard: 'its Hex' }), m('Rod', '12 + L', 12, 'Spare not.', { w: 2, plain: true }), m('Benediction', null, 0, 'No attack. It heals 8.', { guard: 8 }), m('Lay Low', '18 + 2L', 18, 'For the proud.')],
  spoils: 'A Saint’s Knuckle. Whoever was praying to it will want a word.' });
o('tourney', 'The Champion of the Lists', 3, 'Forty tourneys. One loss, which he will explain.', { body: [70, 12], breakAt: 0, armour: 3,
  terms: 'Three passes. The fight lasts three rounds, all three shown from the start. Whoever has lost less Body wins. Nobody dies: a blow that would kill leaves you at 1 Body, beaten, with a Wound.',
  habit: 'Three lances, each heavier than the last.',
  twist: 'A fight of fixed length with full sight of it. No luck in his moves at all: nine Effort, fifteen cards, three known blows. The nearest thing in the game to a chess problem.',
  moves: [m('First Lance', '16 + 2L', 16, 'To see how you sit.'), m('Second Lance', '18 + 2L', 18, 'He sets his shield.', { guard: 6 }), m('Third Lance', '22 + 2L', 22, 'For the gallery.')],
  spoils: 'His ransom: 25 coin, 5 Name. If you lose: the thing in your hand, and a Shame.' });
o('nightmother', 'The Night Mother', 3, 'Every village has a story about her. The stories do not agree, and all of them are true.', { body: [72, 13], breakAt: 0,
  habit: 'Every round she forbids something: attacks, or guards, or tricks and curses cost 1 more that round. It is shown with her move.',
  twist: 'A tax on one kind of card each round. A deck that is all one thing has rounds where it can barely play.',
  moves: [m('Nails', '12 + L', 12, 'Long ones.', { w: 2, plain: true }), m('Brew', null, 4, 'No attack. 2 Ill-Wished join your deck for this fight.'), m('Shriek', '8', 8, 'A Dread joins your deck.')],
  spoils: 'A Rare curse, and Evil Luck unless you were civil about it.' });
o('captain', 'The Free Company’s Captain', 3, 'War is a trade. He is a tradesman.', { body: [90, 14], breakAt: 20, band: { men: 5, each: 12 }, yields: 'You pay them off: 15 coin, at any moment in the fight.',
  habit: 'Disciplined: Fear on them counts half. If you have a Hired Blade, the Captain outbids you, and that card is out of this fight.',
  twist: 'He fights you with money. Your hired man changes sides for the afternoon, and the cheapest way through may be your own purse.',
  moves: [m('Push of Pike', '3 a man + L', 12, 'In step.', { w: 2, plain: true }), m('Hedge', '2 a man', 8, 'Counter 3.', { guard: '3 a man', counter: 3 }), m('Double Pay', null, 0, 'Wind-up. Spoil 12, or their attacks deal 3 more for the rest of the fight.', { spoil: 12 })],
  spoils: 'The pay chest: 22 coin. Broken: one of them will follow you, for wages.' });

// stage 4: late horrors
o('ashenhost', 'The Ashen Host', 4, 'The town burned with the gates barred. They would like to discuss it.', { body: [120, 16], breakAt: 0, band: { men: 8, each: 15 }, natures: ['dead'],
  habit: 'Eight of the burned dead. The first time they fall, they rise again at 40 Body, unless a Litany card struck the last blow.',
  twist: 'A band that does not break and does not stay down. Faith ends it once; everyone else kills it twice.',
  moves: [m('March', '2 a man + 4 + L', 16, 'They do not hurry.', { w: 2, plain: true }), m('Bury', '10', 10, '2 Dread join your deck.'), m('Close Up', null, 0, 'No attack.', { guard: '2 a man' })],
  spoils: '5 Name. Ash.' });
o('hollowking', 'The Hollow King', 4, 'The crown is still on. There is nothing under it.', { body: [130, 18], breakAt: 0, natures: ['dead'],
  habit: 'Crownfall deals 3 more for every Dread and every Wound in your deck.',
  twist: 'He is as strong as you are burdened. The Red Ledger dies here; Cast Out and Unshaken are worth a Rare each.',
  moves: [m('Dread Decree', null, 0, 'No attack. 2 Dread join your deck.'), m('Crownfall', '10 + L, and 3 for each Dread and Wound in your deck', 19, 'It was always going to fall on someone.', { w: 2, plain: true }), m('Hollow Court', null, 0, 'No attack. He heals 8.', { guard: 14 })],
  spoils: 'A Rare piece of gear from the hoard, 30 coin, 6 Name.' });
o('famine', 'The Famine', 4, 'It walks behind the bad harvests, tidying up.', { body: [100, 15], breakAt: 0, natures: ['bodiless', 'fearless'],
  habit: 'Every second round your hand is one card smaller, for the rest of the fight.',
  twist: 'A clock on your hand, not on your Body. By the seventh round you draw two cards. Held cards do not shrink.',
  moves: [m('Gnaw', '9 + L + 1 for each round gone', 13, 'Patient.', { w: 2, plain: true }), m('Empty Bowl', null, 0, 'No attack. A card of your choice in your hand is out of this fight.'), m('Thin Wind', '6', 6, 'It goes through you.', { guard: 8 })],
  spoils: 'It leaves. That is the spoil. 6 Name.' });
o('fenthing', 'The Thing in the Fen', 4, 'The peat keeps everything. It kept this too long.', { body: [150, 20], breakAt: 0, armour: 5, natures: ['fearless', 'mindless'],
  habit: 'It swallows the best card in your hand and keeps it until it is dead. Armour 5.',
  twist: 'Armour 5, and a habit of eating your answer. Whatever your deck leans on, it should have two of.',
  moves: [m('Swallow', '8', 8, 'It takes the highest card in your hand, by tier, until it is slain.'), m('Wallow', null, 0, 'No attack. It heals 10.'), m('Heave', null, 0, 'Wind-up. Spoil 18, or next round: 26 + 2L.', { spoil: 18 }), m('The Heave Lands', '26 + 2L', 26, 'Only after a wind-up.', { w: .7 }), m('Mire', '10 + L', 10, '2 Fen-Water join your deck.')],
  spoils: 'What it swallowed before you: two Rare cards to choose between, and your own back.' });
o('lastlord', 'The Last Lord', 4, 'He holds a county of ash, and holds it well.', { body: [120, 16], breakAt: 30, armour: 3, yields: 'He takes your oath, if you have one to give, and the thing in your hand if you do not.', ransom: 'Broken: 60 coin and 8 Name. Slain: his sword, and every keep hears of it.',
  habit: 'When he Commands, you must spend 1 Nerve next round before you may play attack cards.',
  twist: 'A tax in Nerve for the right to hit him. Fear works on him, and his Standard takes it off again.',
  moves: [m('Command', null, 0, 'No attack. Next round, attack cards cannot be played unless you spend 1 Nerve.', { guard: 12 }), m('King’s Stroke', '20 + 2L', 20, 'He has had practice.', { w: 2, plain: true }), m('The Standard', '8', 8, 'His attacks deal 2 more for the rest of the fight. His Fear is gone.')],
  spoils: 'The ransom, or the sword.' });
o('choirbelow', 'The Choir Below', 4, 'The abbey sank. The singing did not stop.', { body: [120, 15], breakAt: 0, band: { men: 10, each: 12 }, natures: ['fearless'],
  habit: 'Three Verses, then the Hymn. Each Verse round in which you take 14 from them delays the Hymn by a round. Each singer down takes 4 from it.',
  twist: 'A blow you can delay and shrink but never cancel. Kill enough of the choir before the last Verse and the Hymn is survivable; kill none, and it is 45.',
  moves: [m('Verse', '1 a singer + 4', 12, 'Wind-up. Spoil 14 to delay the Hymn a round.', { w: 3, spoil: 14 }), m('The Hymn', '45, less 4 for each singer down', 30, 'Then they begin again.')],
  spoils: '7 Name, and silence.' });
o('palerider', 'The Pale Rider', 4, 'Not Death. One of the ones who ride ahead and make the arrangements.', { body: [140, 18], breakAt: 0, natures: ['fearless', 'mindless'],
  terms: 'The appointed hour. At the end of round 9, you die.',
  habit: 'He guards more than he strikes. He does not need to win, only to last.',
  twist: 'A hard clock, shown from the first round. Everything slow in your deck is dead weight, and nothing delays the hour.',
  moves: [m('Pass By', null, 0, 'No attack.', { guard: 16 }), m('Scythe', '14 + L', 14, 'Unhurried.', { w: 2 }), m('The Glass', null, 0, 'Wind-up. Spoil 15, or the hour comes one round sooner.', { spoil: 15 })],
  spoils: 'One more life than you were owed: your greatest Body rises by 5. 10 Name.' });
o('weepingsaint', 'The Weeping Saint', 4, 'The stone has wept since the famine year. Now it has stood up.', { body: [110, 15], breakAt: 0, natures: ['fearless', 'mindless'],
  habit: 'Whatever Body it loses beyond 15 in one round, you lose as well.',
  twist: 'A ceiling on every round. Heavy blows and big finishes hurt their owner; steady Hex and Bleed are the only safe tools.',
  moves: [m('Tears', null, 2, 'No attack. An Ill-Wished joins your deck for this fight.'), m('Stone Hand', '16 + 2L', 16, 'It has had a long time to think about where.', { w: 2 }), m('Stillness', null, 0, 'No attack.', { guard: 10 })],
  spoils: 'A Rare charm, and the abbey’s thanks or its fury.' });
o('pilgrimage', 'The Black Pilgrimage', 4, 'Ten thousand penitents, walking to a shrine that burned a century ago.', { body: 'beyond counting', bodyN: [300, 0], breakAt: 0,
  terms: 'Hold the bridge. Live through 7 rounds, or put 40 Fear on them, and they turn aside. They cannot be killed: there are always more.',
  habit: 'They press harder every round: 2 more each time.',
  twist: 'A fight you cannot win by killing. Guard, Fear and time are the only tools.',
  moves: [m('Press', '10 + 2 for each round gone', 16, 'The front rank has no choice.', { w: 2, plain: true }), m('Trample', '16 + 2 for each round gone', 24, 'Every third round.'), m('Wail', '6', 6, 'A Dread joins your deck.')],
  spoils: 'The crossing is yours, and the town behind you knows who held it: 8 Name.' });
o('yourdead', 'Your Own Dead', 4, 'You know the walk. You know the sword.', { body: 'four times the greatest Body of the last character you lost', bodyN: [100, 0], breakAt: 0, natures: ['dead'],
  habit: 'It carries the deck of your last life, and plays two of its cards at you each round.',
  twist: 'The better your last life went, the worse this fight is, and the better its spoils. The run before this one is an enemy in this one.',
  moves: [m('Two cards of the dead', 'what those cards deal', 14, 'As The One Who Wears Your Face, but from the deck you died with.')],
  spoils: 'One card from that deck, and the best thing it was carrying.', note: 'After NetHack’s bones files. Needs the last life’s deck and gear saved when a character dies.' });

// the enemies already in fight.js at level 0, measured by running their own move code for rounds 1 to 6 (4000 fights each), for comparison
const KNOWN = [
  { name: 'The Footpad', stage: 1, body: 24, avg: 7.6, big: 11 }, { name: 'The Poacher', stage: 1, body: 40, avg: 11.3, big: 28 }, { name: 'The Fair’s Champion', stage: 2, body: 46, avg: 9.5, big: 21 },
  { name: 'The Barrow-Wight', stage: 2, body: 44, avg: 8.9, big: 17 }, { name: 'The Reavers', stage: 2, body: 70, avg: 13.2, big: 22 }, { name: 'The Creditor', stage: 3, body: 60, avg: 9.9, big: 14 },
  { name: 'The Headsman', stage: 3, body: 64, avg: 11.2, big: 25 }, { name: 'The Witchfinder', stage: 3, body: 58, avg: 9.8, big: 27 },
];

const api = { KEYWORDS, GROUPS, EXISTING, RETAG, CARDS, FOES, KNOWN };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Catalogue = api;
})(typeof self !== 'undefined' ? self : this);
