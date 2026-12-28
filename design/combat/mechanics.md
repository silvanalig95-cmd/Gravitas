# Mechanics

Rules worth adding to the card fight, in the order I would build them. Six are core, eleven are a second wave, and ten are cut or parked with the reason. Everything is written against `play/road/fight.js` as it stands. None of it has been played: where a number or a claim rests on arithmetic, the last section says what arithmetic.

## What the fight is today, and what it lacks

Each round the enemy shows one move. You have 3 Effort and 5 fresh cards, you play what you can afford, and the rest is thrown away. Hex and Weakened sit on the enemy as numbers. Wounds, Debt and Dread sit in your deck as cards. That is a sound base, and the last point is the best idea in it.

Five things are thin:

1. **The shown move asks one question.** Whatever the enemy shows, the answer is a Guard number. A wind-up is only a warning to save Guard for next round.
2. **The hand has no memory.** Every unplayed card is gone when the round ends, so there is never a reason to hold anything back.
3. **There is one way to win.** Body to nothing, or to a break point you cannot move.
4. **The sheet is a row of plus-ones.** A character with a falchion and one with a staff play the same cards, a little harder.
5. **Nerve is only a second draw.** It does not touch any card.

## Five tests for a new rule

1. It gives the shown move more to say, or gives the hand more to weigh. A rule that only adds a number fails.
2. The enemy’s state is numbers on the enemy. Your state is cards in your deck. No status icons on the player.
3. It fits in one line, so it can sit in a hover box.
4. It gives every build a plain counter, and that counter is visible on the road before you choose the fight.
5. The character sheet enters as something you can see: a card, or a number printed on the enemy.

## Core: build these first

### 1. Spoil

- **Rule.** A wind-up move shows a Spoil number. If the enemy loses that much Body in the round it winds up, the move it was preparing never comes, and next round it picks again.
- **Already half there.** The Poacher aims, the Champion winds up, the Headsman hefts, the Reavers cry. Today the only answer is Guard a round later.
- **Why it is a decision.** The wind-up round stops being a free round. It becomes a bid: spend everything now to cancel 24 later, or guard twice. Both numbers are on the table, so it is pure reckoning with a real fork.
- **Works with.** Heavy blows and saved Effort (Bide, Wind Up, Held Blow). Pommel, Breaker, Cut It Short and Crowd Him. Goad cancels a wind-up outright, at the price of a plain blow.
- **What could go wrong.** Low numbers mean every wind-up is spoiled and telegraphs vanish, so Spoil should rise about 2 a level; the catalogue’s numbers are level 0 only. Hex counts as Body lost, so a curse deck with 12 Hex spoils small wind-ups without playing a card. That may be what the build is paying for, or it may be degenerate. If it is, count attacks only.
- **Adds to fight.js.** `intent.windup`, `intent.spoil`, a running count of Body the enemy lost this round, one check at round’s end.

### 2. Fear and breaking

- **Rule.** Fear is a number on the enemy. It breaks at its own break point plus its Fear, never above half its greatest Body. Fear does not fade. Presence adds to the Fear your cards give, as it adds to companions now. An enemy with no break point of its own can still be frightened into one, unless it is Fearless or Dead.
- **Ransom.** Some enemies pay one thing broken and another slain. The Hedge Knight is 20 coin alive or a harness dead.
- **Pursuers.** A broken pursuer comes back. A slain one does not. Fear is the cheap way out that leaves the problem alive.
- **Nerve.** The game already pays 1 Nerve when an enemy breaks. Fear therefore feeds Cold Nerve, and may make Nerve too cheap; watch it.
- **Why it is a decision.** It is a second way to end a fight, and with Ransom the ending has a price. No Quarter and Offer Terms exist to let you choose which ending you get.
- **Honest view.** Fear on its own is damage that ignores Guard and stops at half. Its difference from Hex is smaller than the flavour suggests. What earns it a place is what hangs on it: Ransom, the pursuer rule, and Presence as its attribute. Without those I would cut it.
- **What could go wrong.** It dies late. Fear can work on 27 of the 47 new opponents, but only 2 of the 10 late horrors. A Fear deck has to become something else by then, or the late list needs more things that can be frightened. I would change the list, not the rule.
- **Adds to fight.js.** `foe.fear`; `fallen()` uses `min(breakAt + fear, floor(max / 2))`; a nature check.

### 3. Held and Unplayed

- **Rule.** A **Held** card left in your hand at round’s end stays there, and you draw one fewer next round. An **Unplayed** effect happens if the card is still in your hand when the round ends.
- **Why it is a decision.** With 3 Effort and 5 cards there are nearly always cards left over, and today they are waste. Unplayed gives the leftovers a job: Catch Your Breath is 5 Guard now, or 1 Effort next round if you leave it alone. Hand slots become a second currency beside Effort. It needs no new state at all, which makes it the cheapest decision in this catalogue.
- **Works with.** Nerve, which throws the whole hand away, Held cards included. Held Blow, Slip, Shield-Arm and Vigil. The Fen Lights and the Famine, which punish cards in hand.
- **What could go wrong.** Two Held cards make a three-card draw, and a player can lock themselves out; the screen must say “you will draw 3” before the round ends. Held Blow behind a wall of Guard grows without limit (18, 23, 28, 33 after three rounds). Weariness is the brake.
- **Source.** Held is Retain from Slay the Spire. Unplayed is that game’s end-of-turn curses, turned to the player’s use.
- **Adds to fight.js.** Card flags `held` and `onUnplayed`; `nextRound` draws `HAND` less the cards held.

### 4. Foul and Oaths

- **Rule.** Some cards are **Foul**. Some are **Oaths**, and an Oath is better than its price. Play a Foul card and every Oath in your deck becomes a Broken Oath for good: a dead card that also weakens the hand it sits in. The Oathbound cannot take Foul cards at all, which extends what that trait already does on the road.
- **Why it is a decision.** It is a deck-building choice that lasts a whole life, and a fight choice at the worst moment. Sand in the Eyes would save you a Wound right now and cost you four cards for ever. Foul cards are the most efficient in the catalogue on purpose.
- **Works with.** Terms: before the court a Foul card forfeits; in the pit it is applauded.
- **What could go wrong.** If players simply never mix them, it is two pools and no tension. Foul cards must be cheap and offered often, and some should come attached to things you would carry anyway (Nightshade, the Boot Knife). Low Blow, already in the game, would become Foul; no starting deck holds one, so nothing breaks today. A permanent loss from one click needs a warning the first time.
- **Adds to fight.js.** Flags `foul` and `oath`; on playing a Foul card, swap each Oath in `me.deck` and in the piles.

### 5. What you carry is in your deck

- **Rule.** A piece of gear, a follower or a trait may put a **signature** card in your deck while you have it. It leaves when the thing leaves. Pack goods are cards that are **Used up**: gone for good when played. Followers already work this way.
- **Why it is a decision.** This is how equipment, followers and traits become a core part of play in the fight’s own language. A Kite Shield is no longer 2 more Guard; it is Shield Bash in your deck, which changes what the deck wants. With six slots, buying gear is deck-building and selling it is card removal. A Smoke-Pot is a dead draw in nine fights and your life in the tenth, and you chose to carry it.
- **Recommendation.** Weapons and armour keep a small flat number and gain a card. Charms become cards only.
- **Pack goods are not the pack slot.** The pack slot holds one tool (rope, picks, lantern, seal). Goods are carried in numbers, as salve is today. I assume room for about four; that limit is a guess.
- **What could go wrong.** Bloat: six pieces of gear, three followers and a trait are ten forced cards on a twelve-card deck. Either the cards are good enough to want, or gear can be left in the pack unworn. Drawing is luck, so a shield you did not draw is no shield. That is why armour keeps its flat number.
- **Source.** Equipment that adds cards is used by several deck-builders, Banners of Ruin among them.
- **Adds to fight.js.** The fight deck is built at `begin` from owned cards plus signatures; a Used-up card is removed from `me.deck` when played.

### 6. Bleed

- **Rule.** Bleed is a number on the enemy. When a bleeding enemy attacks, it first loses Body equal to its Bleed, and the Bleed is then halved, rounding down. If that fells it, the blow never lands. Guard does not stop it. The Dead do not bleed.
- **Why it is a decision.** Hex is always and slowly. Bleed is only when it swings, so it reads the shown move: load it before the charge, not before the shield wall. Goad cashes it on demand.
- **Honest view.** It is a second slow damage, and the weakest of the six. It stays because it is the only status that cares whether the enemy attacks, and that is the thing the fight shows you. If only five core rules ship, drop this one.
- **What could go wrong.** Twist the Blade doubles Bleed for no Effort and is probably too strong; it should likely cost 1. Against an enemy that attacks every round, Bleed is just Hex paid sooner.
- **Adds to fight.js.** `foe.bleed`, resolved in `endRound` before the enemy’s attack.

## Second wave: try these once the core is in

### 7. Natures

- **Rule.** A word on the enemy that switches a tool off. **The Dead** do not bleed, fear or break. **The Bodiless** take half from attacks, and Hex and Litany in full. **The Fearless** take no Fear. **The Mindless** cannot be goaded, stalled or Weakened. **Those who serve a lord** are open to some cards and closed to others.
- **Why.** It is the visible counter from test 4. It is not a type chart: a nature removes an answer, it never multiplies a number.
- **Risk.** “You brought the wrong deck” is only fair if the road showed the nature before you chose. Fearless sits on 14 of 47 opponents, which is too many for the Fear build. Mindless (4) could fold into Fearless.

### 8. Armour and Counter

- **Rule.** **Armour N:** each of your attacks loses N before it lands. **Counter N**, shown on a move: each attack you make that round costs you N Body.
- **Why.** The two cheapest ways to make the count of attacks matter. Armour punishes many small blows; Counter punishes attacking on that round at all. Quick hands has to answer both.
- **Risk.** Flat reduction is brutal on small hits: Needlework does nothing at Armour 2. Keep Armour at 5 or less, and teach it early with the Drunk Knight.

### 9. Bands

- **Rule.** A band is several men with one Body. Each time it loses a man’s worth, a man is down, and its moves count the men standing.
- **Why.** Damage dealt is Guard gained, so the attack-or-guard split tilts toward striking first. The Hanged Men turn it over: each one down makes the rest worse.
- **Source.** The Banner Saga, where strength is both health and damage.
- **Risk.** It snowballs both ways. Rally moves with a Spoil number (Whistle, Horn) are the brake.

### 10. Goad, Stall and Foresight

- **Rule.** **Goad:** the enemy attacks this round with its plainest attack. **Stall:** it does nothing this round and does next round what it showed. **Foresight:** you see its next move as well.
- **Why.** These change the question where every other card answers it. Goad is the best single card idea here: it stops a heal, a wind-up or a shield round, and it makes Riposte, Bleed and Set the Spear pay on demand, all for the price of a blow you chose.
- **Risk.** Cheap and common Goads kill every wind-up enemy. One to a deck, 1 Effort, and the Mindless ignore it. Stall is a single card and could be cut.

### 11. Litany

- **Rule.** A Litany card grows by the number it shows for each Litany card you have played before it in this fight.
- **Why.** A build whose strength is the length of the fight. It wants what every other build fears, and a clock kills it.
- **Source.** The pattern of cards that grow each time one is played, as with Claw in Slay the Spire.
- **Risk.** Growth over a whole fight runs away. Judgement is 36 at six Litany cards and 60 at ten. Count it in play before trusting it.

### 12. Nerve in the fight: Thrown and Steel

- **Rule.** A **Thrown** effect happens when you spend Nerve with the card in hand. A **Steel** card lets you spend 1 Nerve as you play it, for more.
- **Why.** Nerve is also what gets you through a barrow, so every Nerve spent in a fight is paid for outside it. Iron Will pays for Nerve kept and Steeled Blow for Nerve spent, which sets the build against itself.
- **Risk.** The pool is 2 to 5. More than a dozen such cards in the whole game and Nerve is too precious to spend anywhere.

### 13. Terms of a fight

- **Rule.** A fight may carry one line of Terms that changes how it ends, what is forbidden, or how long it lasts: to first blood, before the court, the crowd, three passes, hold the bridge, the appointed hour.
- **Why.** The cheapest variety there is. The same enemy under different Terms is a different fight, and the road card can state the Terms before you choose.
- **Source.** Fight modifiers of the kind Monster Train uses for its trials.
- **Risk.** Each line is special-case code. Keep the list short, about eight, and reuse them.

### 14. Burdens with a price

- **Rule.** A burden may be more than a dead card: it may bite when drawn (Ill-Wished), weaken the hand it sits in (Irons, Guilt), be thrown off for Effort or coin (Bleeding, Irons, the revised Debt), or lift when you do something (Shame, A Promise).
- **Why.** This is how an enemy attacks your deck and not your Body. A burden with a price is a small decision every time it comes round: 1 Effort now, or 2 Body each cycle.
- **Risk.** Too many and a hand is five dead cards with nothing to decide. I would add a safety rule: never more than two burdens in a drawn hand, and the rest go to the bottom of the pile. That rule is new and untested.

### 15. Followers in harm’s way

- **Rule.** A companion’s card can be spent for more than its text: put out of the fight to take a blow (Stand Behind Him), paid to act twice (Double Pay), or bought by the enemy (the Free Company’s Captain).
- **Why.** Followers gain stakes, and the hired man’s wage matters inside the fight.
- **Risk.** If a follower can be hurt for good it needs its own bookkeeping. Start with “out of this fight” only.

### 16. Weariness

- **Rule.** From round 7, a Weariness joins your deck every round: a dead card, gone when the fight ends.
- **Why.** Held cards, kept Guard and growing Litany all reward waiting. Something has to end a fight that both sides are happy to prolong, and a dead card is the game’s own way to do it.
- **Risk.** It lands hardest on the slow builds. Add it only if stalling turns out to be a real problem.

### 17. Two-faced and hidden moves

- **Rule.** An enemy shows two moves and makes one on an even chance, or its next move is hidden.
- **Why.** A change of pace: you plan for both or gamble.
- **Risk.** It works against the best thing the fight has, the shown move. Two opponents use it. This is the first thing I would cut.

## How the character sheet enters the fight

| Part of the sheet | Today | Proposed |
|---|---|---|
| Might | Half of it on every attack card | The same. Heavy blows and Spoil are where it pays. |
| Finesse | Half on every guard card | The same. Counter-fighting cards read the shown move. |
| Wits | Half on Hex | The same, plus Foresight cards. |
| Will | Nothing in the fight; it sets Nerve | Thrown and Steel cards give Nerve, and so Will, a job in the fight. |
| Presence | Half on companions’ cards; how many follow you | Also half on Fear. |
| Gear, six slots | Flat numbers | A signature card for each piece. 24 are written: for 16 of the 19 pieces in the game (the three plainest keep only their number) and for 8 new ones. |
| Goods | A count of salve, used between fights | Goods that are cards and are Used up: 7 written. |
| Followers | 4, each a card | 8 more, and 8 orders that are only good beside them. |
| Traits | Nothing in the fight | A signature card each: 6 written. The Oathbound cannot take Foul cards. |
| Burdens | Wound, Debt, Dread | 17 more, most with a price or a way out. |
| Coin | Nothing | A few cards and enemies take coin mid-fight: Double Pay, the revised Debt, the Barrow-King’s Tribute, buying off the Captain. |
| Name | Nothing | Say Your Name: Fear equal to your Name. |

## Every status, in one table

| Where | What | How it goes away |
|---|---|---|
| On the enemy | Hex (in the game): Body lost at each round’s end | Never, unless the enemy cleanses |
| On the enemy | Weakened (in the game): attacks lose 6 | After its rounds |
| On the enemy | Bleed: Body lost when it attacks | Halves each time |
| On the enemy | Fear: raises its break point | Never, unless the enemy rallies |
| On the enemy | Armour, Counter, a nature | Printed on it |
| On you | Nothing. Everything done to you is a card. | Mended, paid, played, or lifted |

Two slow harms and one morale number are enough. Poison is not a third: it is Hex delivered by a blade (Coat the Blade, Nightshade).

## The order of a round

1. Draw. Burdens with a draw effect bite.
2. You play cards.
3. You end the round. Unplayed effects happen.
4. If the enemy attacks: Bleed first. If that fells it, stop.
5. The enemy’s move. Counter has already been paid, attack by attack.
6. The Wound line is checked.
7. Hex.
8. Spoil is checked against all the Body the enemy lost this round.
9. Slain or broken is checked, with Fear.
10. Held cards stay. The rest are discarded.

## Cut or parked

| Idea | Verdict | Why |
|---|---|---|
| Distance: Apart and Close (after Fights in Tight Spaces) | Parked | A second axis that every card and every move would have to speak to. Worth a test of its own, not a bolt-on. |
| A third slow harm (poison, burn) | Cut | Two is the limit of what a player tracks. |
| Damage kinds and a chart of weaknesses | Cut | Rewards knowing the chart, not reading the fight. Natures do the job by removing answers. |
| Guard that carries over by default | Cut | It makes guarding always right. It should stay a Rare effect. |
| Effort that grows each round | Cut | Three is what makes a hand a puzzle. |
| Several enemies at once, and summons | Parked | Needs targeting and a second intent on screen. Bands give most of the feeling for none of the cost. |
| Dice on damage, critical hits | Cut | The fight shows you everything. Chance belongs in the draw and in a few marked cards. |
| Cards that care where they sit in the hand | Cut | Fiddly, and hard to show well. |
| Status numbers on the player | Cut | Breaks test 2. |
| Upgrading a card | Parked | Attributes and gear already make a card grow. It may still be wanted as a reward at a fencing-master. |

## If I had to cut from my own list

In this order: two-faced moves, Weariness, Stall, the Mindless nature, Thrown (keeping Steel), then Bleed. The four I would fight for are Spoil, Held and Unplayed, signature cards, and Foul against Oaths.

## What fight.js would need

| Change | For |
|---|---|
| `foe.bleed`, `foe.fear`, `foe.armour`, `foe.natures`, `foe.men` | Bleed, Fear, Armour, Natures, Bands |
| `intent.windup`, `intent.spoil`, `intent.counter`, `intent.plain`; Body lost this round | Spoil, Counter, Goad |
| Card flags `held`, `foul`, `oath`, `litany`, `usedUp`; hooks `onUnplayed`, `onThrown`, `onDraw` | Held, Unplayed, Foul, Oaths, Litany, pack goods, Nerve, burdens that bite |
| `fallen()` reads Fear; spoils read slain or broken | Fear, Ransom |
| The fight deck is built at `begin` from owned cards and signatures | Gear, followers, traits |
| `fight.terms`, checked at round’s end | Terms |
| A count of Litany cards and of attacks this fight; the last intent shown | Litany, Anticipate, Spot the Tell |

`catalogue.js` carries each card’s keywords and each opponent’s natures, Armour, band, Terms and Spoil numbers as data. It carries no effect functions: those are still to write.

## The arithmetic behind the claims

No fight was simulated. What was checked, by script:

- **The eight enemies in the game** were run through their own move code at level 0 for rounds 1 to 6, 4000 fights each. Average blow: Footpad 7.6, Poacher 11.3, Reavers 13.2, Wight 8.9, Champion 9.5, Creditor 9.9, Headsman 11.2, Witchfinder 9.8. The new opponents are placed against these.
- **Bleed.** A Bleed of 6 takes 6, 9, then 10 Body over one, two and three attacks. So Gash (5 and 3 Bleed for 1 Effort) is worth about 9 over two attacks, against Strike’s 7 at once.
- **Spoil.** For each wind-up: its Spoil plus the enemy’s Guard that round, in plain Strikes. Early wind-ups cost 2 or 3 Strikes. The Hedge Knight’s needs 5 Strikes or one Hew, by design. The table is in [opponents.md](opponents.md).
- **Fear.** Counted against every opponent’s Body, break point and nature: 27 of 47 can be frightened; by stage 9 of 11, 10 of 15, 6 of 11, 2 of 10.
- **Card costs.** 65 of the 204 playable new cards cost nothing. That is too many: free cards empty the hand, and an empty hand has no Held or Unplayed decision in it. A real set should hold free cards to about one in six.
