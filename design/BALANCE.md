# Balance: what was measured, and what was changed

State of 1 January 2027. The rule for every change: only what is clearly out of line is touched. A card that is merely a little better or worse than another stays as it is.

## How it was measured

1. **Random decks.** About 50,000 fights in two runs (10,297 before the Wolfskin and the new enemy decks, 40,116 after). Each fight has a random character, a deck of two schools with common cards, random gear, followers, and traits, and a random enemy of a fitting level. A regression then says how many points of Health, in per cent of the maximum, each thing adds or costs, with everything else held equal.
2. **Pairs.** 48 things that stood out were tested again in 22,049 pairs: the same character, deck, enemy, and dice, once with the thing and once with something else of its kind and rarity.
3. **Enemies.** Each is compared with the others of its rank (ordinary, gatekeeper, lord) at the same level. 30 that stood out in both runs were fought again 12,600 times, with their strength changed in steps, on the same decks and dice.

The numbers are points of Health kept at the end of a fight, in per cent of the maximum. A lost fight counts as 0.

### What the test player cannot judge

The fights are played by the simple test player of `play/game/sim.js`. It plays worse than a person, and in some things it is blind:

- It does not wait for the right round. Timing cards (Red Mist, A Dry Round, Let Them Come First, Shields Down) look weaker than they are.
- It sees only the fight. What pays outside of it (coin, healed Wounds, shorter ways) counts for nothing here.
- It hardly plans for rules of an enemy, such as putting on the skin at the right moment, or saving Effort for every third round.

So a low number for such a thing is no reason to change it.

## Result

- **Characters:** on average over borrowed decks all 13 lie within 5 points of each other (Deserter and Executioner +2.6, Wolfcoat, Penitent, and Stonekeeper −1.9). **Corrected on 1 January 2027: this does not hold for each character's own two schools.** There the gap is about 15 points: in 106 single fights each, the Health kept runs from 88% (Drover) and 88% (Bounds-Walker) down to 74% (Huntsman) and 73% (Penitent), and in whole Gauntlet runs the Crone, the Stone-Keeper, and the Relic-Carver win about half as many fights as the Sellsword. These numbers come from a test player that does not plan ahead, so they count against the schools that need planning. They are measured again with a better one before anything is changed.
- **Cards:** 33 of the 48 suspects are fine. The others have a reason: timing, a use outside the fight, or a price that is meant to hurt. One card was changed (below). The 114 cards of the Wolfskin lie within about 5 points of the average.
- **Gear:** armour is in general worth more in a fight than other gear, by 4 to 6 points. That is accepted: other gear helps outside of fights. Two pieces were changed.
- **Followers and traits:** no change. The low ones are loans, scars, and callings, which are meant to cost something.
- **Enemies:** most lie within 10 points of their rank. 28 were corrected.

## Changed

### Things of the player

| Thing | Before | Now | Measured before → now |
|---|---|---|---|
| The Hollow Mail (legendary, body) | 6 less maximum Health, adds Nothing Inside | also gives 5 Guard at the start of every round | −10.0 → +0.2 |
| The Hunger (mythic card) | 2 Effort for 2 Health, upgraded also draws 1 card | also draws 1 card, upgraded 2 cards | −4.5 → −2.3, upgraded → −0.8 |
| The Grey Horse's Bridle (uncommon, cursed) | 1 Health for every card left in hand | the first 2 cards left in hand cost nothing | −12.8 → −3.5 |

### Block the way

It takes 40% off the enemy's chance to get away, not 20% (the designer, 1 January: it should pay to invest the Effort). Measured on about 140 broken enemies for each row, the same fights each time:

| The way is blocked | Enemies that got away |
|---|---|
| hardly ever | 45% |
| every round, 20% off | 43% |
| every round, 30% off | 35% |
| every round, 40% off | 34% |
| every round, 50% off | 30% |

With 20% the Effort was wasted. 50% would leave little for the cards that hold an enemy (As He Runs, Nowhere to Run).

### Enemies

The strength of an enemy stands in `design/cards/foe-hits.json`: `hit` shifts the damage of its attacks, `tough` multiplies its Health. Not aimed at the middle on purpose: an enemy that was hard stays among the harder ones of its rank.

**An attack never begins below 1.** What `hit` takes from an enemy's attacks is given back where the smallest number printed on a card would fall below 1 (`lifted` in `play/game/fight.js`, tested in `plans.test.js`). Without this, 21 enemies had attacks that dealt 0 at some levels. What makes an enemy stronger in the fight counts first. What makes it weaker comes after, so that Weakened, a broken enemy, or a law such as the tide may still take an attack to 0.

| Enemy | Rank | Damage of each attack | Health | Measured before → now | Fights won by the test player |
|---|---|---|---|---|---|
| A Skin With Nobody in It | ordinary | −2 | −16 % | −27.9 → −9.2 | 92 % → 99 % |
| The Sled Without Horses | ordinary | −1 | −10 % | −20.7 → −9.7 | 90 % → 89 % |
| What the Thaw Gave Back | ordinary | −1 | −9 % | −14.6 → −0.5 | 88 % → 95 % |
| The Frost on the Arn | ordinary | −1 | −9 % | −14.1 → +0.6 | 92 % → 99 % |
| The Second Shadow | ordinary | −1 | −10 % | −11.4 → −6.9 | 94 % → 94 % |
| The Soldier of the Tomb Road | ordinary | −1 | −5 % | −10.5 → −4.5 | 91 % → 94 % |
| Marshal Raedwulf | gatekeeper | −2 | −10 % | −20.6 → −11.2 | 83 % → 95 % |
| Thold Under the Hurdle | gatekeeper | −1 | −10 % | −18.7 → −3.6 | 78 % → 89 % |
| The She-Wolf of Whin Down | gatekeeper | −1 | −10 % | −16.1 → −7.6 | 94 % → 96 % |
| The Twice-Buried Knight | gatekeeper | −1 | −10 % | −14.3 → −9.4 | 95 % → 97 % |
| The Inquisitor’s Mute | lord | −1 | −9 % | −23.0 → −15.5 | 72 % → 79 % |
| The Ashen Host | lord | −1 | −15 % | −21.6 → −8.1 | 59 % → 74 % |
| The Ninth Night | lord | −1 | −5 % | −19.7 → −7.2 | 63 % → 85 % |
| Lagvar Half-Tide | lord | −1 | −16 % | −19.5 → −3.6 | 57 % → 76 % |
| The Oath-Breaker | lord | −1 | −5 % | −15.9 → −6.1 | 70 % → 79 % |
| The Pale Rider | lord | −1 | −5 % | −15.1 → −6.0 | 64 % → 72 % |
| The Thief-Taker | lord | −1 | −10 % | −15.1 → −10.6 | 79 % → 80 % |
| The Captain of the Wall | lord | −1 | −5 % | −14.6 → −13.8 | 79 % → 82 % |
| The Witchfinder | lord | −1 | −5 % | −12.4 → −8.2 | 71 % → 78 % |
| Jarna, Who Comes at Midnight | lord | −1 | −5 % | −11.3 → −5.9 | 75 % → 79 % |
| The Creditor | lord | as before | +8 % | +9.4 → +6.5 | 92 % → 84 % |
| The Fallen Paladin | lord | as before | +15 % | +10.7 → +8.8 | 86 % → 83 % |
| The Headsman | lord | as before | +20 % | +11.5 → +2.1 | 95 % → 85 % |
| The Weeping Saint | lord | as before | +25 % | +12.6 → +1.6 | 94 % → 83 % |
| The One Who Wears Your Face | lord | as before | +25 % | +14.9 → +6.1 | 93 % → 87 % |
| The Barrow-King | lord | as before | +20 % | +16.8 → +2.3 | 90 % → 80 % |
| The Drunk Knight | lord | as before | +20 % | +18.7 → +13.2 | 98 % → 96 % |
| The Last Lord | lord | as before | +35 % | +19.5 → +7.3 | 97 % → 85 % |

Before and now were measured on different random decks, 140 and 220 fights each, so each number may be off by 2 to 3 points. “Damage” and “Health” are the change against the enemy's own earlier strength.

Enemies that were too easy got more Health and no stronger attacks. Stronger attacks would break the rule that no round takes a character from full Health to dead (`plans.test.js`).

## Changing by hand (The Wolfskin, 2 January)

Changing form by hand cost 2 Effort out of 3 and was almost never worth it. The same 50 fights, with the same decks and the same dice:

| Cost by hand | Health kept | Won | Rounds | Damage a round | Changes by hand in a fight |
|---|---|---|---|---|---|
| 2 Effort (before) | 76.3 % | 98 % | 4.5 | 22.6 | 0.68 |
| **1 Effort (now)** | **80.0 %** | 100 % | 4.0 | 25.0 | 1.48 |
| 0 Effort | 83.9 % | 100 % | 3.5 | 29.0 | 2.24 |

The difference between the first two rows is +3.7 points, give or take 2.6. The school had been about 5 points behind the others, so this brings it close to them. What made changing cheaper before is now free: the raven's skin, and both Belt cards for the rest of the round. Guard in wolf form had been raised from 50 % to 75 % the day before.

## When an enemy breaks, and how long it holds out (2 January)

Enemies that can run broke too early, and late in a Gauntlet they died too quickly. Three changes, and none to Fear cards:

- The default breaking point of everybody who can run is a fifth lower (`BREAKS` in `design/cards/tempers.js`, .85 to .68): in the middle at 30 % of their Health, before at 37 %. Last stands stay where they were (about 20 %).
- From stretch 4 of a Gauntlet on, every stretch adds 5 % Health to all enemies and takes 8 % off the breaking point, down to 40 % of the default at the lowest (`RULES.late` in `play/game/fight.js`).
- Fear still raises the breaking point by 1 each, up to 60 % of the enemy's Health.

| Stretch | Health in the middle, before | now | Breaks at, before | now |
|---|---|---|---|---|
| 1 | 42 | 42 | 37 % | 30 % |
| 3 | 57 | 57 | 37 % | 30 % |
| 4 | 65 | 68 | 37 % | 28 % |
| 6 | 79 | 91 | 37 % | 23 % |
| 8 | 93 | 116 | 37 % | 18 % |
| 10 | 107 | 144 | 37 % | 13 % |

Measured on 206 fights with every one of the thirteen characters, levels 1 to 9, each fought twice from the same seed, once with the old and once with the new breaking point (without the extra Health of later stretches): the player keeps 79.0% of their Health instead of 80.8% (−1.8 ± 1.5), a fight lasts 4.0 rounds instead of 3.7, and it ends with a broken enemy in 39% of the cases instead of 50%. At level 9 the difference is −4.7 ± 3.8, and the Executioner, who lives on Fear, loses the most (86.3 to 81.0, −5.4 ± 4.8), which is to be watched in the next comparison.

## Looked at and left alone

- **Coffin Nail** (−13) is cursed, and **the Moneylender's Bruiser** (−10) is the price of a loan.
- **The Thing in the Jar** (legendary) and **the Steward's Nineteen Keys** (mythic) are ahead by 5 to 7, as their rarity promises. **Brihtnoth's Helm** (uncommon, +5.5) is armour, and the best of its rarity.
- **The Tenant in Arrears** can end a fight holding all of your cards, if you never take a third of its Health in one round. That is rare and has a way out.
- **Kinsman, crossbowmen, changeling, sin-eater** (+8 to +9) are on the easy side. An ordinary fight may be easy now and then.

## To measure again

After a content update, the same steps: random decks over everything, pairs for what stands out, steps of strength for enemies. `design/cards/tune-foes.js` sets a new enemy's first strength; do not run it over enemies that were corrected by hand here, because its targets are older.
