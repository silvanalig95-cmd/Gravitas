# Expansion 2: a second direction for every school, cards of two schools, and cards for everybody

A proposal with a playtest. Nothing of it is in the game: `play/game/fight.js`, `design/cards/cards.js`, and the plans of the enemies are untouched.

| File | Holds |
|---|---|
| `cards-exp2.js` | the 145 cards of yours and 12 for enemies as data, in the shape of `design/cards/cards.js`, each with upgrade, flavour, and one line on its picture. `node design/cards/next/cards-exp2.js` prints the list |
| `engine-exp2.js` | the rules they need, as one block that is laid over `fight.js`, the six glossary entries, and the change to how cards are offered |
| `check-exp2.js` | plays every card plain and upgraded, holds each text against its effect, tries every rule as its sentence tells it, and lets bots draft and fight with and without the new cards |

The tables of cards below are printed from the data, so they cannot disagree with it. Numbers are the printed numbers, before the character's attributes.

| Cards of | common | uncommon | rare | legendary | mythic | together |
|---|---|---|---|---|---|---|
| the 15 schools | 30 | 26 | 16 | 15 | – | 87 |
| the 10 pairs of schools | – | 10 | 10 | 10 | – | 30 |
| no school | 7 | 9 | 7 | 2 | 2 | 27 |
| **together** | 37 | 45 | 33 | 27 | 2 | 144 |

With the Recruit, which is made by other cards, that is 145, and with 12 cards for enemies 157. By kind: 46 attack cards, 15 Guard cards, 63 tricks, 9 curses, 4 companions, 5 Rites, 2 beasts.

## How the schools were read

Two sources: the card list, and a bot. For the reading, the bot played every school as it stands today: the starting deck of a character who owns the school, 8 cards of it drawn at random, 1,800 fights at level 5 against every enemy of stages 1 and 2 and the gatekeepers, each with its plan. A regression then says what one copy of each card saves, in points of the share of Health lost in a fight ("+4" is 4 points less lost, for one copy in a deck of about 17). The error is about 0.7 points. So a difference of 1 says nothing and a difference of 3 says something.

What this bot cannot do matters as much. It plans within a round and values the next one roughly. It undervalues cards that prepare (Save Your Strength, every Rite), it never sets up a condition two rounds ahead, and Health lost is its only measure, so a card that costs Health or wins slowly looks worse than it is. Where I call a card unwanted, the bot rarely played it *and* the text gives the reason.

## The new words

Five words, in five of fifteen schools, and one more sentence for two words the game already has.

| Word | Rule | Why it is worth having | Meets |
|---|---|---|---|
| **Return** (Quick) | When you have played that many more cards this round, this card goes from your discard pile back into your hand, once each round, and costs 1 Effort less until the round ends. | Quick counted cards and never cared about their order. With Return the order is the puzzle: play the Return card early, then count. It draws nothing from the deck, so it cannot run through it. | Follow-up (the second time it is one), Foul (Cut and Gone), Stance (a returned card can be played last), Blessed (the mark comes back with it). **Reads you** cards that count your cards punish it. |
| **Forbidden** (Curse) | Each time the enemy plays a card of the kind that is Forbidden, the enemy first loses that much Health. Guard does not block it. | The only damage in the game that grows with what the enemy does. Enemies are about to play 3, 4, and 5 cards a round. This is the school's answer, and it asks you to read the row: which kind will come most often? | Known (Tempo sees next round, then forbids it), Hex (The Wheel at Skalm), a Rite that stands (Inside the Stones). A card that a Trap stopped or that you had put off is not played and pays nothing. |
| **Blessed** (Faith) | A Blessed card that attacks deals 3 more damage with its first attack. Any other Blessed card also gives you 3 Guard when you play it. A card can be Blessed more than once, and it stays Blessed until the fight ends. | Faith had growth that belongs to the round (Litany) and to nobody's card. A Blessing belongs to one card: which one do you make your best card? | Litany (most blessings are Litany cards), Return, Held (a Blessed card you can wait with), copies (a copy is Blessed too). |
| **Trap** (Bleed) | A Trap stays in play until what it waits for happens. Then it does what it says, before that card of the enemy takes effect, and goes to your discard pile. | It turns the enemy's row around: you want the attack to come. And it is set *before* you need it, which is a bet on next round. | Lasting (it lies in the same place on the table, so an enemy that tears down one tears down the other), Bleed, cards kept in the hand (Lie in Wait). |
| **Pledge** and **Kept** (Oath) | A Pledge is a promise about next round. If you have kept it when you end that round, the effect after “Kept” happens, before the enemy's cards take effect. If you break it, you lose 3 Health at once and the effect does not happen. | The Sworn's school spoke of oaths and never asked for one. A Pledge is made before you see your next hand and the enemy's next row. That is the whole tension. | It does not make a Broken Oath: a Pledge you break costs Health, not the deck. Word for Word counts the Pledges you kept. |
| **Wind-up** and **Spoil** on your cards (Heavy) | What it prepares happens at the start of next round, after the enemy has shown its cards. If you lose Spoil Health or more in the round in which you play it, it does not happen. | The player already knows both words from the other side of the table. Now the enemy can stop *you*, and Guard is suddenly part of an attack. | Cards that ask for an attack or a Heavy card do not see it until it lands. The enemy's new Guard stands in its way. |

No new word for ten schools, and why: **Heavy** takes two words the player already knows. **Blood** gets a plain sentence ("Win back up to 3 Health you lost this round or last round") that needs no name. **Nerve**, **Counter**, **Fear**, and **Company** get a new use for what they already make: the Effort and cards you hold back, Guard, Fear, and people. Their second direction is to *spend* it. **Foul** gets coin, **Tempo** moves cards the player can see, **Loft** has Stance, which only needed its opposite (the first card of the round), and **Rite** is young and has four words already. Company does get a small card of its own, the **Recruit**, which is a card and not a rule.

# The fifteen schools

The state of the schools today, measured before a new card was written. **Score** is what a fight costs (share of Health lost in 100, plus 1 for each round, plus 30 for a lost fight; lower is better), with 8 random cards of the school added to the character’s starting deck.

| School | Cards | Played by | Score | Fights won | Best card | Worst card |
|---|---|---|---|---|---|---|
| Loft | 20 | Bounds-Walker | 10 | 100 of 100 | Thrust and Stand (+0.8) | Grimbald’s Two Guards (−1.5) |
| Oath | 27 | Sworn | 15 | 100 of 100 | The Unbroken Word (+5.4) | Kept at Last (−3.7) |
| Company | 27 | Sergeant | 16 | 100 of 100 | All Together (+2.0) | The Company Stands To (−2.4) |
| Foul | 27 | Deserter | 16 | 100 of 100 | Play Dead (+4.1) | His Problem Now (−3.7) |
| Counter | 28 | Sworn | 18 | 99 of 100 | Give It Back (+2.7) | Roll With It (−2.5) |
| Quick | 28 | Sellsword | 20 | 100 of 100 | Never Twice in One Place (+3.7) | Momentum (−3.1) |
| Nerve | 27 | Huntsman | 23 | 100 of 100 | The Still Hand (+4.3) | Look It in the Eye (−3.7) |
| Heavy | 28 | Executioner | 24 | 100 of 100 | Ring His Bell (+4.3) | Save Your Strength (−3.8) |
| Faith | 28 | Penitent | 24 | 100 of 100 | Miserere (+4.0) | Offer It Up (−3.2) |
| Tempo | 28 | Crone | 26 | 99 of 100 | Wrong-Foot (+6.3) | Lead the Dance (−7.3) |
| Fear | 28 | Executioner | 29 | 97 of 100 | The Long Shadow (+7.8) | The Head Sent Home (−5.5) |
| Bleed | 27 | Huntsman | 29 | 98 of 100 | Meet the Charge (+4.8) | Walk It Down (−3.6) |
| Curse | 30 | Crone | 30 | 99 of 100 | Evil Eye (+9.6) | Lay It On (−5.0) |
| Rite | 19 | Stone-Keeper | 30 | 97 of 100 | Hide and Bark (+4.7) | Nothing Is Wasted (−4.3) |
| Blood | 29 | Penitent | 39 | 96 of 100 | Blood Price (+10.8) | Red Mist (−11.4) |

A score belongs to the character’s starting deck as much as to the school. With that said: the strongest schools are the ones with Guard in them, the weakest the ones that win slowly or pay Health. The spread within a school matters more than its place: Blood and Curse have the best and the worst cards of the game side by side, Loft and Company have neither.

In the tables: **Bot** is what one copy of the card saved in the last measurement, in points of Health lost, and in brackets how many of 100 old cards of the same school it beats. "Long" is the same against the enemies of the last two parts of the world and the bosses, at level 9. **Picture** is one line for the art prompt. The flavour lines are in the data (shown on hover only).

## Heavy

Open at the start to the Executioner. 28 cards: 17 attack, 8 trick, 3 Guard; 15 of them cost 2 or more.

- **What it does today.** One expensive attack a round, and cheap cards that pay after it. It works, and its best cards are the simple ones (Ring His Bell +4.3, Set Your Feet, Maul). A round has little to decide: the Heavy card, then what the last Effort buys. The enemy matters only as Guard in the way.
- **What nobody wants.** Save Your Strength (−3.8), Spit Blood (−3.5, played in 1 of 10 hands), Put Your Back Into It (−1.9), Wind Up (played in 1 of 4). All of them prepare a next round and give nothing now, and nothing in the school pays you for having prepared.
- **Second direction.** Wind-ups of your own. The player has met Wind-up and Spoil a hundred times as the enemy’s words. Here you prepare the great attack, everybody sees it, and the enemy can spoil it by hurting you. An attack school gets a reason to guard.
- **What the playtest changed.** The Great Bell of Dorvel was the weakest card of the school (−2.3): a legendary card that did nothing in the round you paid for it. It now deals 15 at once and 15 each round, and it ends at 10 Health lost and not at 8.

| Card | Tier, kind, cost | Text | Upgraded | Why it is there | Bot | Picture |
|---|---|---|---|---|---|---|
| **Draw It Back** | common, attack, 1 | **Wind-up**: at the start of next round, deal {a16}. **Spoil** [8]. | **Wind-up**: at the start of next round, deal {a16}. This attack ignores Guard. **Spoil** [8]. | The plainest Wind-up of your own: more damage than any common card of its cost, but a round late, and only if you guard yourself now. | −0.3 (46); long: −2.5 (43) | A man seen from the side with a long axe drawn far back behind his shoulder, the whole body turned like a spring. |
| **Plant the Haft** | common, guard, 1 | Gain {g7} Guard. If you have prepared a **Wind-up**, gain {g13} Guard instead. | Gain {g8} Guard. If you have prepared a **Wind-up**, gain {g13} Guard instead, and nothing can **Spoil** your **Wind-up** this round. | Guard that is worth most beside a Wind-up. Upgraded, it makes the Wind-up safe, so the round after a big enemy attack is no longer the wrong one. | +1.1 (71); long: +0.8 (64) | The butt of a poleaxe driven into mud, two hands behind it, a sword sliding off the shaft. |
| **Knock It Aside** | uncommon, attack, 2 | Deal {a17}. If your attacks have taken [14] Health or more from the enemy this round, the last card the enemy shows is not played. | Deal {a19}. If your attacks have taken [10] Health or more from the enemy this round, the last card the enemy shows is not played. | A Heavy card first or last? Last, after other attacks, it takes a card out of the enemy’s row. | +0.3 (61); long: +2.2 (68) | A maul sweeping a raised spear out of its line, the spearman pulled off his feet with it. |
| **Let It Fall** | uncommon, trick, 0 | What you have prepared with a **Wind-up** happens now. If you have prepared nothing, draw [1] card. | Draw [1] card. What you have prepared with a **Wind-up** happens now. | The other half of a Wind-up: the damage now, when it kills or when you will be Spoiled anyway. Never dead: it draws if nothing is prepared. | +0.2 (61); long: −0.7 (57) | A great axe at the top of its arc, the hands just opening on the shaft. |
| **Felling Stroke** | rare, attack, 2 | **Wind-up**: at the start of next round, deal {a38}. **Spoil** [10]. | **Wind-up**: at the start of next round, deal {a38}. **Spoil** [10]. If this **Wind-up** is **Spoiled**, this card goes back into your hand. | The biggest promise in the school. Upgraded, a Spoiled one costs you the Effort but not the card. | +0.3 (61); long: −0.1 (57) | A woodcutter’s stance before an armoured man instead of a tree, the axe at its highest point. |
| **The Great Bell of Dorvel** | legendary, attack, 2 | **Once in a fight**. Deal {a15}. **Wind-up**: at the start of each round from the next one on, deal {a15}. This ends when you lose [10] Health or more in a round (**Spoil** [10]). | **Once in a fight**. Deal {a15}. **Wind-up**: at the start of each round from the next one on, deal {a15}. This ends when you lose [14] Health or more in a round (**Spoil** [14]). | Rings at once and then every round. A bell that goes on ringing as long as you can keep every round under 10 Health lost. It makes an attack school care about Guard for a whole fight. | −1.9 (14); long: +3.5 (75) | A huge cracked bell in mid-swing in a stone tower, dust falling from the beams. |

## Quick

Open at the start to the Sellsword, the Bounds-Walker. 28 cards: 14 attack, 12 trick, 2 Guard; 10 cost nothing.

- **What it does today.** Many cheap attacks and counts of them. The counts are fun, and Never Twice in One Place (+3.7) and Third Cut (+2.3) do what the school promises. But a round has no order: every card is played, and it hardly matters when.
- **What nobody wants.** The cards that ask for a long pace: Momentum and No Rest Between (both −3.1), Add It Up (−2.9), Find the Rhythm (−2.1). They pay from the third round on, and a good Quick deck has won by the fifth. Inside His Reach (−2.3) answers Armour and Counter only.
- **Second direction.** Return. A card comes back after you have played some others, so the order of a round is a small puzzle: which card first, which two behind it, and what then with the card that came back?
- **What the playtest changed.** In Again, By the Same Door, and The Carrow Boat stood at −1.9, −2.3, and −3.1. The reason was the word itself: a card for 1 Effort that came back had to be paid again, and by then the Effort was gone. A card that returns now costs 1 less, and the two attack cards stand in the middle of the school (−0.1, −0.2). The Carrow Boat still did not (−1.8) and went from Return [2] to Return [1] (−1.1 since). Duck Under (+3.6) was too good for a free card and went from 4 Guard to 3.

| Card | Tier, kind, cost | Text | Upgraded | Why it is there | Bot | Picture |
|---|---|---|---|---|---|---|
| **In Again** | common, attack, 1 | Deal {a8}. **Return** [3]. | Deal {a8}. **Return** [2]. | The card that teaches Return: play it first and count two. | −0.6 (39); long: −0.8 (36) | A lean swordsman stepping back into reach with the point already low, his last footprint still wet. |
| **Flick** | common, attack, 0 | Deal {a4}. **Return** [3]. | Deal {a4}. **Return** [2]. | Free, small, and it comes back, so it is a Follow-up and a card played twice in a round. | −0.6 (39); long: −1.1 (32) | The tip of a thin blade crossing a cheek, a line of blood just starting. |
| **Duck Under** | uncommon, guard, 0 | Gain {g3} Guard. **Return** [3]. | Gain {g3} Guard. If this card has returned this round, gain {g8} Guard instead. **Return** [3]. | Guard for a school that has two Guard cards. Weak once, good twice. | +1.8 (93); long: +1.7 (68) | A fighter bent double under a swung mace, one hand on the ground. |
| **By the Same Door** | rare, attack, 1 | Deal {a8}, and [3] more for each time this card has returned in this fight (up to [15] more). **Return** [3]. | Deal {a8}, and [3] more for each time this card has returned in this fight (up to [15] more). **Return** [2]. | One card that grows as long as you keep finding the two cards after it. The deck is built around keeping the round long. | −0.6 (39); long: −3.9 (18) | The same gap in a shield seen for the third time, a sword point entering it, two older cuts beside it. |
| **The Carrow Boat** | legendary, trick, 1 | **Once in a fight**. For the rest of the fight, the first attack card you play each round has **Return** [1]. | Costs [0] Effort. | Any attack card becomes a Return card, and the second time is free. Which attack do you play first? | −1.1 (25); long: +0.4 (54) | A flat ferry in the middle of a grey river, its rope running to both banks, the ferryman looking back. |

## Curse

Open at the start to the Crone, the Stone-Keeper. 30 cards: 25 curse cards, 2 attack, 2 Guard, 1 trick.

- **What it does today.** Hex, and more Hex. It is the strongest slow plan in the game and the most single-minded one: 25 curse cards, and most of them raise one number. Its best cards are the ones that do something else (Evil Eye +9.6, Ward Sign +5.9, Hollow Words +4.8), which says what it lacks: a way to live until the Hex has worked.
- **What nobody wants.** Lay It On (−5.0), a common card for 2 Effort that is only Hex. Hanging Curse (−4.3). Doom (played in 1 of 17 hands).
- **Second direction.** Forbidden. The enemy pays Health for each card of a kind that it plays. That asks you to read the row instead of raising a number, it works from the first round, and it grows by itself when enemies play more cards.
- **What the playtest changed.** The Wheel at Skalm was weak twice (−1.9, −2.7), so I raised it, and that was a mistake: fights of the bot last three rounds, and this card is for ten. Played alone it then took 154 Health in six rounds, three times as much as the best rare curse. It now has Forbidden [4] and 1 Hex and takes 78. Name the Thing went from 6 to 7. Nothing with an Edge went from 4 to 5. Upgraded, No Door Shut draws a card and Name the Thing lasts a round longer, where both had only a larger number.

| Card | Tier, kind, cost | Text | Upgraded | Why it is there | Bot | Picture |
|---|---|---|---|---|---|---|
| **Nothing with an Edge** | common, curse, 1 | Attack cards are **Forbidden** [5] this round and next round. | Attack cards are **Forbidden** [5] this round and the next [2] rounds. | The first Forbidden card. Good against three small attacks, poor against one large one, which is the opposite of Guard. | −2.1 (27); long: −4.1 (23) | A chalk line across a threshold, a drawn knife over it, the hand holding the knife turning black at the fingers. |
| **No Door Shut** | common, curse, 0 | Guard cards are **Forbidden** [4] this round and next round. | Guard cards are **Forbidden** [4] this round and next round. Draw [1] card. | Curse had no answer to an enemy that hides behind Guard. This makes hiding cost Health. | +1.2 (60); long: +1.4 (70) | A shield with its straps rotted through, sliding from a soldier’s arm. |
| **Name the Thing** | uncommon, curse, 1 | Choose attack cards, Guard cards, or all other cards. Cards of that kind are **Forbidden** [7] this round and next round. | Choose attack cards, Guard cards, or all other cards. Cards of that kind are **Forbidden** [7] this round and the next [2] rounds. | Read the row and what you Know of the next one, then name the kind that will come most. | −0.9 (43); long: +0.4 (63) | An old woman’s finger over three objects on a cloth: a knife, a buckle and a coin. |
| **Read Out in the Square** | rare, curse, 1 | **Once in a fight**. For the rest of the fight, every card of the enemy is **Forbidden** [2]. | **Once in a fight**. For the rest of the fight, every card of the enemy is **Forbidden** [3]. | Small on every card, for the whole fight. Worth more the more cards an enemy plays, so it grows with the later game by itself. | −0.3 (53); long: −2.5 (30) | A crier unrolling a very long list on the steps of a market cross, one man in the crowd going pale. |
| **The Wheel at Skalm** | legendary, curse, 1 | **Once in a fight**. For the rest of the fight, attack cards are **Forbidden** [4], and each **Forbidden** card the enemy plays also gives the enemy [1] **Hex**. | Costs [0] Effort. | Joins the two halves of the school: what is Forbidden also brings Hex. | +3.6 (83); long: +3.0 (73) | A cartwheel on a post on a bare hill, frayed cords at its rim, turning with nobody near. |

## Blood

Open at the start to the Penitent, the Deserter. 29 cards: 13 trick, 10 attack, 4 Guard, 2 curse; 10 cost nothing.

- **What it does today.** Health as a second purse. Strong and dangerous: of all the schools the bot loses most fights with it (4 of 100). Blood Price (+10.8) and Red Ledger (+7.3) are the best cards of the game by its measure.
- **What nobody wants.** Three cards that are almost never played: Use the Pain (2 of 100 times it was drawn), Back to the Wall (4), Second Effort (11). Red Mist (−11.4) takes your Guard away for the fight; it reads as a dare and plays as a mistake. The school pays Health and has little that gives a reason to have paid.
- **Second direction.** Winning back. Health lost this round or last round can be won back, and only that. So a wound is an offer for two rounds: press on now and it was only lent. No new word: the sentence says it.
- **What the playtest changed.** Eye for Eye was a bad bargain (−4.3, −5.8), because you had to lose 13 Health for an ordinary attack. It now takes 3 Health for each one you lost, and costs no Effort. On Credit asked for 3 Health and 14 damage in the round, and the bot could not repay it; now it is 2 Health and 10 damage, and it draws a card. On Credit has come up to −0.7. Eye for Eye still stood at −3.2 with 2 Health for one, and part of that is the measure: it pays for lost Health, and Health lost is all the bot counts.

| Card | Tier, kind, cost | Text | Upgraded | Why it is there | Bot | Picture |
|---|---|---|---|---|---|---|
| **Bite Back** | common, attack, 1 | Deal {a8}. Win back up to [2] Health you lost this round or last round. | Deal {a8}. Win back up to [4] Health you lost this round or last round. | A blow that takes back a little of what the last one cost. | +0.2 (55); long: −5.8 (14) | A wounded man on one knee driving a dagger upward, his teeth red. |
| **On Credit** | uncommon, trick, 0 | **Blood** [2]. Gain [1] Effort and draw [1] card. If your attacks take [10] Health or more from the enemy this round, win back [2] Health when you end the round. | **Blood** [2]. Gain [1] Effort and draw [1] card. If your attacks take [10] Health or more from the enemy this round, win back [2] Health when you end the round and draw [1] more card next round. | Effort now, paid in Health, and the Health comes back if you make good use of the Effort in the same round. | −1.7 (24); long: +4.2 (79) | An open palm with a cut across it, blood running into the grip of a sword. |
| **Close the Wound** | uncommon, guard, 1 | Gain {g7} Guard. Win back up to [3] Health you lost this round or last round. | Gain {g7} Guard. Win back up to [5] Health you lost this round or last round. | Guard for a school with four Guard cards, and only useful soon after you were hurt. | +1.5 (79); long: −2.9 (28) | Fingers pressing a gash shut behind a raised shield, a needle held between the teeth. |
| **Eye for Eye** | rare, trick, 0 | When this round ends, the enemy loses [3] Health for each Health you have lost this round (up to [24]). | When this round ends, the enemy loses [3] Health for each Health you have lost this round (up to [24]). Then win back up to [4] of the Health you lost. | The more you let through, the more it does. A round in which you leave the Guard cards in your hand on purpose. | −1.8 (28); long: +1.7 (62) | Two fighters each with a hand over the same eye, facing one another, blades crossed low. |
| **The Barber of Cross Mead** | legendary, trick, 1 | **Once in a fight**. For the rest of the fight, each time an attack of yours takes [8] Health or more from the enemy, win back up to [2] Health you lost this round or last round. | **Once in a fight**. For the rest of the fight, each time an attack of yours takes [8] Health or more from the enemy, win back up to [4] Health you lost this round or last round. | Blood until now paid and rarely got anything back. This pays back for large attacks, not for many small ones. | +2.2 (81); long: +0.4 (55) | A barber with rolled sleeves among many wounded men in a barn, a razor in his hand, basins in a row. |

## Faith

Open at the start to the Penitent. 28 cards: 18 trick, 4 Guard, 4 attack, 2 curse.

- **What it does today.** Litany: the third verse in a round is worth waiting for. A clear puzzle in one round, and nothing that goes from one round to the next.
- **What nobody wants.** Offer It Up (played 1 of 100 times) needs a Wound and Cast Out (−2.6) a Dread, in a school that gets neither by itself. Penance (−3.1) pays Health for a longer Litany.
- **Second direction.** Blessed cards. A blessing stays on one card until the fight ends, and a card can carry several. You choose which card becomes your best one, and then you want to see it again.
- **What the playtest changed.** The Candle at Hollowness did nothing in its first round. It now blesses the leftmost card at once as well.

| Card | Tier, kind, cost | Text | Upgraded | Why it is there | Bot | Picture |
|---|---|---|---|---|---|---|
| **Lay a Hand on It** | common, trick, 0 | **Litany**. Choose a card in your hand. It becomes **Blessed**. | **Litany**. Choose a card in your hand. It becomes **Blessed** [2] times. | Which card in this hand should be your best for the rest of the fight? It counts as a verse as well. | +1.1 (79); long: +1.2 (54) | A priest’s thumb drawing a line of oil down the flat of a sword. |
| **Oil on the Iron** | common, attack, 1 | Deal {a8}. Then this card becomes **Blessed**. | Deal {a8}. Then this card becomes **Blessed** [2] times. | It gets better by being played, so you want it early and often, and you do not want to lose it. | −0.6 (46); long: −4.9 (11) | A sword held upright, oil running down it and catching light, an enemy blurred behind. |
| **Grace Before Meat** | uncommon, guard, 1 | Gain {g7} Guard. Every other Guard card in your hand becomes **Blessed**. | Gain {g7} Guard. Every other card in your hand becomes **Blessed**. | Asks you to hold Guard cards back for a round. Upgraded, every card in the hand is worth holding. | +0.1 (54); long: +0.1 (43) | Soldiers kneeling around a table of shields with bowed heads, bread between the shields. |
| **Benison** | rare, trick, 1 | **Litany**. Every card in your hand becomes **Blessed**. | Costs [0] Effort. | Played first it does more, but then there is less Effort to use what it did. | +1.5 (82); long: +0.9 (50) | A raised hand in a doorway full of light, everything on a table before it edged in gold. |
| **The Candle at Hollowness** | legendary, trick, 1 | **Lasting**. The leftmost card in your hand becomes **Blessed** [2] times, now and at the start of each round. Leaves play at the end of a round in which you lost [10] Health or more. | **Lasting**. The leftmost card in your hand becomes **Blessed** [3] times, now and at the start of each round. Leaves play at the end of a round in which you lost [10] Health or more. | The leftmost card is known in advance, so the hand itself is the decision. A bad round puts the candle out. | +0.9 (68); long: −0.2 (43) | One tall candle in a dark chapel, its flame bent as if someone had just walked past. |

## Nerve

Open at the start to the Huntsman. 27 cards: 14 trick, 7 Guard, 6 attack.

- **What it does today.** Nerve as a purse, Steel, and effects for a card you did not play. The richest school in ideas, but most of its cards are a single idea with no second card behind it.
- **What nobody wants.** Look It in the Eye (−3.7), Still Water (−3.5), Knucklebones (−3.2). The last one is an even chance with nothing to decide.
- **Second direction.** Holding back. One attack in a round and not three, Effort kept for the next round, cards kept in the hand on purpose, and a wager you can prepare for.
- **What the playtest changed.** Ice on the Arn was the worst new card of the first round (−5.7). The first form only made kept cards cheaper, and you kept too few. The second kept the whole hand and was then Say Nothing with a bonus. The third keeps the leftmost card, makes it cheaper, and does not cost you a draw.

| Card | Tier, kind, cost | Text | Upgraded | Why it is there | Bot | Picture |
|---|---|---|---|---|---|---|
| **Single Stroke** | common, attack, 1 | Deal {a9}. If this is the only attack card you play this round, the first attack you make next round deals [6] more damage. | Deal {a9}. If this is the only attack card you play this round, the first attack you make next round deals [10] more damage. | One attack this round for a better one next round. Fits a school that waits. | −0.2 (48); long: −2.9 (22) | A swordsman standing still after one cut, the blade lowered, his opponent already folding. |
| **Wait It Through** | common, guard, 1 | Gain {g8} Guard. Up to [1] Effort you do not use this round is kept for next round. | Gain {g8} Guard. Up to [2] Effort you do not use this round is kept for next round. | Guard now, Effort later. It makes a quiet round a plan. | −0.3 (44); long: −2.7 (26) | A man behind a tower shield with his eyes closed, arrows standing in the wood. |
| **Call the Card** | uncommon, trick, 0 | Say whether the top card of your draw pile is an attack card, a Guard card or another card, then turn it over. If you are right, take it into your hand and gain [1] Effort. If not, it goes to your discard pile. | Say whether the top card of your draw pile is an attack card, a Guard card or another card, then turn it over and take it into your hand. If you are right, gain [1] Effort. | A wager you can prepare for: count what is left in the draw pile. Upgraded you always get the card and only wager the Effort. | +0.9 (74); long: −1.6 (41) | A card held face down between two fingers over a drumhead, a second man watching the eyes and not the card. |
| **Not Until I Say** | rare, attack, 2 | Deal {a19}. If this is the only attack card you play this round, the attack of the enemy that would deal the most this round is not played. | **Held**. Deal {a19}. If this is the only attack card you play this round, the attack of the enemy that would deal the most this round is not played. | One attack this round, and it takes the enemy’s best attack with it. Every other attack card in the hand has to stay there. | +1.3 (74); long: +0.2 (59) | A woman with one arm raised to hold back a line of soldiers, her own sword already through the first man’s guard. |
| **Ice on the Arn** | legendary, trick, 1 | **Once in a fight**. For the rest of the fight, at the end of each round you keep the leftmost card in your hand, except Burdens. Each card you keep costs [1] Effort less, and for each you draw [1] more card next round. | **Once in a fight**. For the rest of the fight, at the end of each round you keep the leftmost [2] cards in your hand, except Burdens. Each card you keep costs [1] Effort less, and for each you draw [1] more card next round. | What you leave in your hand is an investment. You steer it by which cards you play, because only the leftmost stays. | −0.8 (41); long: +6.8 (93) | Longships locked in a frozen river, snow on the oars, one man walking away across the ice. |

## Counter

Open at the start to the Sworn, the Sergeant. 28 cards: 16 Guard, 7 attack, 5 trick.

- **What it does today.** Guard that answers. Very even: from Give It Back (+2.7) to Roll With It (−2.5). The trouble is what remains: Guard you did not need is lost at the end of the round, and against an enemy that does not attack the school has nothing to say.
- **What nobody wants.** Roll With It (−2.5) and Shield Wall (−2.1).
- **Second direction.** Guard as something to spend. Lose it for damage, for Effort, for cards. The question becomes how much of it you dare to give up this round.
- **What the playtest changed.** Leave the Shield gave Effort only (−3.0). It now gives a card with each Effort.

| Card | Tier, kind, cost | Text | Upgraded | Why it is there | Bot | Picture |
|---|---|---|---|---|---|---|
| **Shoulder and Shield** | common, attack, 1 | Deal {a8}. If you have [6] Guard or more, lose [6] Guard and deal {a16} instead. | Deal {a9}. If you have [4] Guard or more, lose [4] Guard and deal {a17} instead. | Guard first, then half of it back as damage. How much Guard can you do without this round? | +0.1 (57); long: −3.0 (21) | A soldier with his full weight behind a round shield, the shield splintering on an enemy’s chest. |
| **Drop the Shield** | common, trick, 0 | Lose up to [9] Guard. Your next attack this round deals as much more damage as the Guard you lost. | Lose up to [9] Guard. Your next attack this round deals as much more damage as the Guard you lost. Draw [1] card. | Turns the Guard you do not need into the attack you do. The order of the round matters. | −0.3 (39); long: −2.9 (25) | A shield falling flat into mud while its owner takes the sword in both hands. |
| **Open the Wall** | uncommon, guard, 1 | Gain {g8} Guard. When this round ends, the enemy loses as much Health as you have Guard left (up to [10]). | Gain {g8} Guard. When this round ends, the enemy loses as much Health as you have Guard left (up to [18]). | Pays for Guard you did not need. Counter punished attacks. This punishes an enemy that holds back. | +1.6 (100); long: +1.1 (64) | A wall of shields opening in the middle, spears coming through the gap. |
| **Leave the Shield** | rare, trick, 0 | Lose all your Guard. For each [8] Guard you lost, gain [1] Effort and draw [1] card (up to [3] times). | Lose all your Guard. For each [5] Guard you lost, gain [1] Effort and draw [1] card (up to [3] times). | Everything you built, for Effort and cards. For the round after the enemy’s attack has been stopped in another way. | +0.3 (64); long: +2.4 (68) | A tower shield lying on the ground, a man already three strides past it. |
| **The Hinges of Redward** | legendary, attack, 2 | Lose all your Guard. Deal {a10}, and [2] more for each Guard you lost (up to [40] more). | Lose half of your Guard. Deal {a10}, and [4] more for each Guard you lost (up to [40] more). | All the Guard of a long defence in one attack. It is best with cards that keep Guard over the round. | +0.5 (68); long: −0.1 (43) | A great gate falling outward off its posts onto the men who came to storm it. |

## Bleed

Open at the start to the Huntsman. 27 cards: 12 trick, 11 attack, 4 Guard.

- **What it does today.** Bleed and range. Meet the Charge (+4.8) shows how good it is to answer what the enemy does. The rest is a number that rises and halves.
- **What nobody wants.** Walk It Down (−3.6), Butcher’s Eye (−2.7), Run It Down (−2.5), which only matters if the enemy runs, Open Him Up (−2.3).
- **Second direction.** Traps. Laid down now, they wait for something the enemy does. The Huntsman should be the one who wants the enemy to come.
- **What the playtest changed.** The Deadfall waited for the second card of a round and was often too late or hit a harmless card (−1.8). It then stopped the first attack card and took 6 Health, and became the best card of the school in long fights (+9.8) and the one the bot took every time. Now it stops the card and gives 3 Bleed. Wait by the Water and Drive the Quarry went up by one point or two.

| Card | Tier, kind, cost | Text | Upgraded | Why it is there | Bot | Picture |
|---|---|---|---|---|---|---|
| **Wire at the Ankle** | common, trick, 1 | **Trap**: when the enemy plays an attack card, the enemy deals [6] less damage this round and gains [4] **Bleed**. | **Trap**: when the enemy plays an attack card, the enemy deals [8] less damage this round and gains [6] **Bleed**. | The plain Trap: set it when you see no attack, and it waits for one. | +1.1 (78); long: −0.6 (33) | A thin wire between two saplings in wet grass, a boot about to meet it. |
| **Pitfall** | common, trick, 1 | **Trap**: when the enemy plays an attack that would deal [10] damage or more, the enemy loses [14] Health. | **Trap**: when the enemy plays an attack that would deal [8] damage or more, the enemy loses [17] Health. | For the enemy that makes one large attack. It waits out the small ones. | −2.5 (11); long: −2.0 (26) | A covered pit giving way under a charging man, branches flying up around him. |
| **Wait by the Water** | uncommon, trick, 1 | **Trap**: when the enemy plays a card that is not an attack card, the enemy gains [6] **Bleed**, and you have [1] more Effort next round. | **Trap**: when the enemy plays a card that is not an attack card, the enemy gains [6] **Bleed**, and next round you have [1] more Effort and draw [1] more card. | For the enemy that prepares and guards. No other card of the school wants a quiet enemy. | −2.2 (19); long: −1.6 (30) | A hunter lying flat among reeds, a drinking man’s reflection in the water before him. |
| **Drive the Quarry** | uncommon, attack, 1 | Deal {a12}. If you have a **Trap** in play, deal {a19} instead. | Deal {a12}. If you have a **Trap** in play, deal {a19} instead and draw [1] card. | Pays you for a Trap that has not sprung yet, so you hope the enemy waits. | −0.5 (37); long: −4.6 (11) | A hunter with a spear driving a fleeing man between two rows of stakes. |
| **The Deadfall** | rare, trick, 1 | **Trap**: when the enemy plays an attack card, that card does nothing, and the enemy gains [3] **Bleed**. | **Trap**: when the enemy plays an attack card, that card does nothing, and the enemy gains [3] **Bleed**. This card then goes back into your hand. | The first attack that comes is stopped, whichever it is, so you want the enemy’s small attacks gone from the row first. | +2.9 (89); long: +6.0 (93) | A heavy log held up by one notched stick on a forest path, seen from beneath. |
| **Edmer’s Snares** | legendary, trick, 1 | **Once in a fight**. For the rest of the fight, what your **Traps** do happens [2] times. A **Wire at the Ankle** is added to your hand. | **Once in a fight**. For the rest of the fight, what your **Traps** do happens [2] times. A **Wire at the Ankle** and a **Pitfall** are added to your hand. | Every Trap twice, and one to begin with. | +3.0 (89); long: +5.1 (85) | A forester with a maimed hand hanging wire loops on a branch, dozens already hung behind him. |

## Fear

Open at the start to the Executioner. 28 cards: 19 trick, 6 attack, 3 Guard.

- **What it does today.** Fear lowers the enemy’s attacks and brings the breaking point nearer. The Long Shadow (+7.8) and Say Your Name (+6.6) are far above the rest. Nearly every card raises one number, and against the Dead and the Fearless the number does nothing.
- **What nobody wants.** The Head Sent Home (−5.5), No Way Out (−4.6), Show of Force (−3.9), Unhurried (−3.7), Nowhere to Run (−3.5). Five of 28, the most of any school.
- **Second direction.** Fear as something to spend: a round of safety, a card out of the row, a great attack. Breaking the enemy or using the enemy’s Fear up is a real choice, because both want the same number.
- **What the playtest changed.** Stand There cost 5 Fear and could not be played in 56 of 100 hands. It costs 3 now and draws a card. Broken Already went from 18 to 20.

| Card | Tier, kind, cost | Text | Upgraded | Why it is there | Bot | Picture |
|---|---|---|---|---|---|---|
| **Back Down** | common, trick, 0 | The enemy loses [4] **Fear** and deals [10] less damage this round. | The enemy loses [4] **Fear** and deals [10] less damage this round. Draw [1] card. | Fear as coin: four of it buys a round of safety. Fear cards until now only counted up. | +0.2 (54); long: +4.8 (82) | A man lowering a raised axe, his eyes on something outside the picture. |
| **Into His Face** | common, attack, 1 | Deal {a9}. If the enemy has [6] **Fear** or more, the enemy is **Weakened** this round. | Deal {a10}. The enemy gains {f2} **Fear**. If the enemy has [6] **Fear** or more, the enemy is **Weakened** this round. | An attack that asks for six Fear and leaves it there. | +2.5 (93); long: −1.4 (57) | Two helmets almost touching, one man shouting, the other leaning away. |
| **Stand There** | uncommon, trick, 0 | The enemy loses [3] **Fear**. The last card the enemy shows is not played. Draw [1] card. | The enemy loses [3] **Fear**. The attack of the enemy that would deal the most this round is not played. Draw [1] card. | A card out of the enemy’s row for three Fear. | −1.7 (14); long: +1.2 (71) | A hooded man pointing at a spot on the ground, a soldier standing on it with his arms at his sides. |
| **No Good Choice** | uncommon, trick, 1 | The enemy gains {f4} **Fear**. If the enemy attacks next round, the enemy loses [8] Health as that round begins. If not, the enemy gains {f8} **Fear**. | The enemy gains {f4} **Fear**. If the enemy attacks next round, the enemy loses [13] Health as that round begins. If not, the enemy gains {f8} **Fear**. | Whatever the enemy has planned for next round, one half of this comes true. With a row you already know, you choose which. | −0.3 (54); long: −2.6 (43) | A man between two doorways, the same long shadow falling out of each. |
| **Broken Already** | rare, attack, 2 | Deal {a20}, and [2] more for each **Fear** on the enemy (up to [24] more). Then the enemy loses all **Fear**. | Deal {a20}, and [2] more for each **Fear** on the enemy (up to [24] more). Then the enemy loses half of all **Fear**. | All the Fear at once as damage. Break the enemy with Fear or spend it: you cannot have both. | −1.4 (18); long: −2.0 (50) | A kneeling man already bent forward, the axe behind him still on its way up. |
| **The Fourth Rope at Kedrene** | legendary, trick, 1 | **Once in a fight**. For the rest of the fight, each time a card of yours gives the enemy **Fear**, the enemy also loses that much Health. This happens to the Dead and the Fearless too. | **Once in a fight**. For the rest of the fight, each time a card of yours gives the enemy **Fear**, the enemy also loses that much Health. This happens to the Dead and the Fearless too. The enemy gains {f5} **Fear**. | Fear also takes Health, and it reaches the Dead and the Fearless, against whom half of the school was useless. | +0.3 (54); long: +0.5 (64) | A gallows with four ropes, three of them taut and out of sight, the fourth hanging empty. |

## Company

Open at the start to the Sergeant. 27 cards: 9 companions, 10 trick, 4 attack, 4 Guard.

- **What it does today.** Companion cards and a few cards that count them. Even and a little flat: from +2.0 to −2.4. A hand without a Companion card is a hand without a plan, and there are only nine of them.
- **What nobody wants.** The Company Stands To (−2.4), Hold the Line (−1.6).
- **Second direction.** People come, and people are used up. A Recruit is a small free Companion card that lasts one fight. Now there is always somebody to count, and somebody to give up.
- **What the playtest changed.** The Recruiting Drum gave its first Recruit a round later (−1.6). It gives one at once now. With the Others went from 8 to 9, and from 3 to 4 for each Companion card.

| Card | Tier, kind, cost | Text | Upgraded | Why it is there | Bot | Picture |
|---|---|---|---|---|---|---|
| **Recruit** | made by other cards, companion, 0 | **Once in a fight**. Deal {c4}. | **Once in a fight**. Deal {c4} and gain {c3} Guard. | Never offered. A small free Companion card made by others. | – | A boy in a helmet too large for him, holding a spear with both hands, others in line behind. |
| **Call Them Up** | common, companion, 1 | Gain {c6} Guard. A **Recruit** is added to your hand. | Gain {c6} Guard. [2] **Recruits** are added to your hand. | Guard and a free card for later this round. | +1.0 (81); long: +0.2 (48) | A sergeant at a table in a village street, a line of young men, a chest of helmets. |
| **With the Others** | common, attack, 1 | Deal {a9}, and [4] more for each Companion card you have played this round (up to [12] more). | Deal {a9}, and [5] more for each Companion card you have played this round (up to [20] more). | Last card of a round of people. | −2.7 (4); long: −5.1 (11) | A swordsman in the front of a wedge of spearmen, all stepping on the same foot. |
| **Open the Muster** | uncommon, trick, 1 | [3] **Recruits** are added to your hand. | [3] upgraded **Recruits** are added to your hand. | Three free Companion cards at once, for everything that counts Companion cards. Poor when played alone. | +1.4 (89); long: +0.3 (52) | A gate opening on a yard full of half-armed men turning their heads at once. |
| **Fill the Gap** | uncommon, trick, 0 | Choose a Companion card in your hand. It is set aside until the fight ends. Gain {g12} Guard. | Choose a Companion card in your hand. It is set aside until the fight ends. Gain {g12} Guard and draw [1] card. | Somebody steps forward and does not come back. A Recruit is the cheapest answer, a named companion the dearest. | −0.4 (26); long: −5.8 (4) | A break in a line of shields, a hand on a boy’s back pushing him into it. |
| **The Recruiting Drum** | rare, trick, 1 | **Lasting**. A **Recruit** is added to your hand now and at the start of each round. Leaves play at the end of a round in which you lost [10] Health or more. | **Lasting**. An upgraded **Recruit** is added to your hand now and at the start of each round. Leaves play at the end of a round in which you lost [10] Health or more. | A Recruit each round for as long as you do not lose too much Health in one. | +0.3 (59); long: +1.3 (63) | A drummer at a crossroads at dawn, figures coming toward him over the fields one by one. |
| **Roquesse’s Ninety Lances** | legendary, companion, 2 | Deal {c12}, and [4] more for each Companion card you have played in this fight (up to [40] more). | Deal {c16}, and [5] more for each Companion card you have played in this fight (up to [50] more). | The end of a long fight played with people. Every Recruit was one lance. | −1.5 (4); long: +3.9 (89) | A long line of lancers coming over a ridge at a trot, a woman at their head with her visor up. |

## Oath

Open at the start to the Sworn. 27 cards: 11 trick, 9 Guard, 7 attack.

- **What it does today.** Strong cards that break if you lose too much. The Unbroken Word (+5.4), Straight at Him (+3.2). The promise is made once, when you take the card, and after that it is only a risk. In play the school asks nothing of you.
- **What nobody wants.** Kept at Last (−3.7), No Step Back (−2.0), Unbroken (played in 1 of 5 hands).
- **Second direction.** Pledges. You promise something about next round, before you have seen your cards or the enemy’s, and you are paid if you keep it.
- **What the playtest changed.** The two common Pledges paid in the wrong coin: a round without attack cards was paid in Guard. Now Sworn to Stand pays in damage and Sworn to Strike in Guard. Three Nights’ Fast gave nothing at once and a rich round two rounds later (−3.3, then −3.9 with a milder promise). It is now the other way round: 2 Effort at once, and a round of two cards to pay for it. The bot still dislikes it: it takes the Effort whenever it can and never asks whether the next round can bear it.

| Card | Tier, kind, cost | Text | Upgraded | Why it is there | Bot | Picture |
|---|---|---|---|---|---|---|
| **Sworn to Stand** | common, guard, 1 | **Oath**. Gain {g9} Guard. **Pledge**: play no attack card next round. **Kept**: the enemy loses [13] Health. | **Oath**. Gain {g9} Guard. **Pledge**: play no attack card next round. **Kept**: the enemy loses [20] Health. | Good Guard now, and a promise that is easy when you see a hard round coming, and pays with damage you were not allowed to deal. | +0.8 (70); long: −0.1 (44) | A knight with his sword point-down in the earth and both hands on it, arrows around his feet. |
| **Sworn to Strike** | common, attack, 1 | **Oath**. Deal {a10}. **Pledge**: play no Guard card next round. **Kept**: gain {g13} Guard. | **Oath**. Deal {a10}. **Pledge**: play no Guard card next round. **Kept**: gain {g13} Guard, and your Guard is not removed when the next round begins. | The other promise: an attack now, no Guard cards next round, and Guard at the end of it. | −0.3 (52); long: −6.1 (7) | A shield hung on a branch, its owner walking away from it toward the fight with a bare arm. |
| **Bread and Water** | uncommon, trick, 0 | **Oath**. Draw [2] cards. **Pledge**: play no more than [2] cards next round. **Kept**: draw [2] more cards the round after. | **Oath**. Draw [2] cards. **Pledge**: play no more than [3] cards next round. **Kept**: draw [2] more cards the round after. | Two cards for nothing, and a short round afterwards. Made for the round before you only need two cards anyway. | −1.8 (7); long: −2.5 (26) | A heel of bread and a cup on a bare board, a fist closed beside them. |
| **Word for Word** | uncommon, attack, 2 | **Oath**. Deal {a21}, and [5] more for each **Pledge** you have kept in this fight (up to [20] more). | **Oath**. Deal {a21}, and [9] more for each **Pledge** you have kept in this fight (up to [36] more). | What your word has been worth in this fight. | +1.2 (78); long: +4.0 (85) | A knight speaking as he strikes, a clerk behind him following the lines with a finger. |
| **Three Nights’ Fast** | rare, trick, 0 | **Oath**. Gain [2] Effort. **Pledge**: play no more than [2] cards next round. **Kept**: draw [2] more cards the round after. | **Oath**. Gain [2] Effort. **Pledge**: play no more than [2] cards next round. **Kept**: the round after, you have [1] more Effort and draw [2] more cards. | Five Effort today, and two cards tomorrow. When is this round worth more than the next one? | −2.6 (0); long: −2.6 (26) | A man on his knees before a sword laid on a step, three burnt-down candles beside him. |
| **Valgar’s Two Oaths** | legendary, trick, 1 | **Oath**. **Once in a fight**. For the rest of the fight, when you end a round in which you played no attack card, gain {g10} Guard, and when you end a round in which you played no Guard card, the enemy loses [6] Health. | Costs [0] Effort. | Two standing offers. Guard cards and attack cards in the same round get neither. | +1.6 (85); long: +0.7 (52) | A knight in an open gateway facing out, a second shadow behind him facing in. |

## Foul

Open at the start to the Sellsword, the Deserter. 27 cards: 14 trick, 12 attack, 1 Guard; 10 cost nothing.

- **What it does today.** Dirty, cheap, and flexible. The Open condition is one of the best in the game. Play Dead (+4.1) and Bribe (+2.8) show the school at its best: neither is about damage.
- **What nobody wants.** His Problem Now (played 1 of 100 times), His Back (19 of 100: too little in the school makes the enemy Open), Coat the Blade (−2.3), Caltrops.
- **Second direction.** What belongs to somebody else: coin spent in the fight, and the enemy’s own cards turned against the enemy.

| Card | Tier, kind, cost | Text | Upgraded | Why it is there | Bot | Picture |
|---|---|---|---|---|---|---|
| **Elbow and Knee** | common, attack, 1 | **Foul**. Deal {a5} [2] times. | **Foul**. Deal {a5} [2] times. **Open**: deal {a5} [4] times instead. | Two attacks in one card, for everything that adds to each attack. | −0.4 (33); long: −0.7 (33) | Two men in a clinch, an elbow driven under a chin, a knee already rising. |
| **Somebody Always Pays** | uncommon, trick, 0 | **Foul**. Pay [4] coin. Gain [1] Effort. | **Foul**. Pay [4] coin. Gain [1] Effort and draw [1] card. | Coin as Effort. Coin is what you buy cards with in the next town, so every use has a price outside the fight. | +0.7 (67); long: −3.1 (22) | Coins changing hands under a table while a brawl goes on above it. |
| **Not His Turn** | uncommon, trick, 1 | **Foul**. The last card the enemy shows is not played. Draw [1] card. | **Foul**. The last card the enemy shows is not played. Draw [1] card. **Open**: draw [3] cards instead. | The last card of the row, whatever it is, and a card for you. | +0.5 (63); long: −0.1 (37) | A hand cutting a sword belt from behind, the scabbard dropping as its owner reaches for it. |
| **His Own Knife** | rare, trick, 1 | **Foul**. The last card the enemy shows is not played. If it is an attack card, deal as much damage as it would have dealt (up to [16]). | **Foul**. The last card the enemy shows is not played. If it is an attack card, deal as much damage as it would have dealt (up to [30]). | Best when the last card is the large attack. It takes it and gives it back. | −0.5 (33); long: −2.1 (30) | A wrist bent back so that the man’s own knife points at his own ribs. |
| **The Toll Box of Fen Crossing** | legendary, attack, 1 | **Foul**. Pay all your coin, but no more than [12]. Deal {a10}, and [2] more for each coin you paid. | **Foul**. Pay all your coin, but no more than [12]. Deal {a10}, and [2] more for each coin you paid. If this attack slays the enemy, you get the coin back. | All the coin you carry. Upgraded, the coin comes back if this is the last attack. | +2.1 (100); long: +0.4 (48) | An iron-bound money box swung by its chain at a man’s head, coins spilling from the lid. |

## Tempo

Open at the start to the Crone. 28 cards: 15 trick, 6 Guard, 5 attack, 2 curse.

- **What it does today.** Reading and Known cards. Wrong-Foot (+6.3) and The Gap in the Pattern (+3.9) are excellent. Since enemies play from plans, knowing them is worth more than when the school was made, and too few cards let you do something with it.
- **What nobody wants.** Lead the Dance (−7.3): the enemy attacks harder every round, and few cards of the school profit. Bad Timing (−3.6), Crowd Him (−3.0).
- **Second direction.** Touching the row itself: exchange two rounds, have one again, strike a card out for good.
- **What the playtest changed.** Out of Turn exchanged two rounds blindly for 1 Effort (−3.0). It costs nothing now, shows you both rounds, draws a card, and lets you leave the rounds as they are. The bot still uses it badly (−2.6 for a free card that replaces itself): it always pushes the harder round ahead of itself. In a person’s hand it is one of the cards I like best.

| Card | Tier, kind, cost | Text | Upgraded | Why it is there | Bot | Picture |
|---|---|---|---|---|---|---|
| **On the Beat** | common, attack, 2 | Deal {a17}. **Read**: the enemy is also **Weakened** this round. | Deal {a17}. **Read**: the enemy is also **Weakened** this round and next round. | The first common card of the school that costs 2. It rewards a right reading with a round of small attacks. | +0.2 (54); long: +7.2 (93) | A blade landing on a wrist at the exact moment the wrist begins to move. |
| **Give Him Time** | common, guard, 1 | Gain {g8} Guard. If the enemy shows a **Wind-up** card, or [3] or more cards, you have [1] more Effort next round. | Gain {g8} Guard. If the enemy shows a **Wind-up** card, or [3] or more cards, next round you have [1] more Effort and draw [1] more card. | Guard that pays when the enemy does much. A plan for the round after. | +0.7 (54); long: +1.4 (54) | A woman waiting behind her buckler with her weight on the back foot while a man gathers a huge swing. |
| **One Too Many** | uncommon, trick, 0 | If the enemy shows [3] or more cards, the last one is not played. If not, draw [1] card. | Draw [1] card. If the enemy shows [3] or more cards, the last one is not played. | Against wide rows. Against narrow ones only a card. | +0.3 (54); long: −5.4 (14) | A swordsman overbalanced at the end of a third cut, his opponent simply standing where the cut was not. |
| **Out of Turn** | uncommon, trick, 0 | You see the cards the enemy will play next round. Those cards are **Known**. Draw [1] card. Choose one: the enemy plays those cards now and this round’s cards next round, or nothing changes. | **Held**. You see the cards the enemy will play next round. Those cards are **Known**. Draw [1] card. Choose one: the enemy plays those cards now and this round’s cards next round, or nothing changes. | You see both rows and may exchange them. Have the hard round now, while you hold the Guard cards, or later. | −1.4 (25); long: −2.2 (29) | Two messengers passing on a bridge, each looking at the other’s letter. |
| **The Same Again** | rare, trick, 1 | Next round the enemy plays the same cards it shows this round. Those cards are **Known**. Gain {g6} Guard. | **Held**. Next round the enemy plays the same cards it shows this round. Those cards are **Known**. Gain {g6} Guard. | After a harmless row, one more harmless row. Upgraded you can keep it until such a row comes. | −1.2 (25); long: −5.9 (14) | A swordsman repeating a cut, his faint earlier self in the same pose behind him, a woman already standing aside. |
| **The Verse Colern Left Out** | legendary, trick, 1 | **Once in a fight**. Choose a card the enemy shows. The enemy does not play it in this fight again, from this round on. | **Once in a fight**. Choose a card the enemy shows. The enemy does not play it in this fight again, from this round on. Draw [2] cards. | One card less in the enemy’s plan, for good. Take the largest attack, or the card its plan rests on. | +1.7 (82); long: +5.0 (93) | A harper with his hand flat on the strings to silence them, the whole hall looking at him. |

## Loft

Open at the start to the Bounds-Walker. 20 cards: 9 attack, 7 Guard, 4 trick.

- **What it does today.** Stance: the last card of the round does more. By the bot’s measure the strongest school of all and the most even: no card stands out and none falls behind. The one thing it lacks is a reason to think about the beginning of a round.
- **What nobody wants.** Grimbald’s Two Guards (−1.5). High Guard and Nobody There were played in 1 of 4 hands.
- **Second direction.** The first card. Between a card that wants to be first and a card that wants to be last, the round has a shape. New cards are kept modest because the school is already strong.
- **What the playtest changed.** Both Feet was the weakest twice (−1.9, −1.7). It went from 6 to 8 and from 1 Effort to none.

| Card | Tier, kind, cost | Text | Upgraded | Why it is there | Bot | Picture |
|---|---|---|---|---|---|---|
| **First Intention** | common, attack, 1 | Deal {a8}. If this is the first card you play this round, deal {a13} instead. | Deal {a8}. If this is the first card you play this round, deal {a13} instead and draw [1] card. | The first card of a round. Stance is about the last. Between the two every card has a place. | −0.0 (55); long: −2.0 (10) | A fencer at full stretch in a lunge, the other’s sword still leaving its scabbard. |
| **Come to Guard** | common, guard, 1 | Gain {g8} Guard. If this is the first card you play this round, your next attack this round deals [5] more damage. | Gain {g8} Guard. If this is the first card you play this round, your next attack this round deals [9] more damage. | Begin with Guard and the attack after it is better. | +0.8 (85); long: −0.1 (55) | A fencing master setting himself in guard on a worn plank floor, chalk marks under his feet. |
| **Tap and Step** | common, attack, 0 | Deal {a3}. **Stance**: gain {g5} Guard. | Deal {a4}. **Stance**: gain {g9} Guard. | A free last card for a round that has no Effort left. | +0.1 (65); long: +0.2 (60) | Two blades touching at the tips, one fencer already moving out of the line. |
| **Second Intention** | uncommon, trick, 0 | The **Stance** effect of the last card you played this round happens now. | The **Stance** effect of the last card you played this round happens now. Draw [1] card. | The Stance of your last card happens now, and then you may go on. It lets you have two Stances in a round. | −0.1 (55); long: +0.3 (60) | A fencer’s feigned cut being parried while his true point comes in under the arm. |
| **From Below** | uncommon, attack, 1 | Deal {a9}. If the last card you played this round was a Guard card, deal {a8} again. | Deal {a9}. If the last card you played this round was a Guard card, deal {a8} again. **Stance**: gain {g5} Guard. | Guard, then this. The line of cards is the skill of the school. | +0.6 (80); long: +1.1 (65) | A sword rising from below knee height past the edge of a shield. |
| **Crooked Guard** | rare, guard, 1 | Gain {g9} Guard. **Stance**: the first card you play next round costs [0] Effort. | Gain {g13} Guard. **Stance**: the first card you play next round costs [0] Effort. | A dear card in the first place of next round. | −0.2 (30); long: −0.4 (45) | A fencer standing with the sword held oddly across the body, point down, looking entirely calm. |
| **Both Feet** | rare, trick, 0 | **Lasting**. At the start of each round: if your last card of the round before was an attack card, gain {g8} Guard. If it was a Guard card, your first attack this round deals [8] more damage. Leaves play at the end of a round in which you lost [10] Health or more. | **Lasting**. At the start of each round: if your last card of the round before was an attack card, gain {g8} Guard. If it was a Guard card, your first attack this round deals [8] more damage. Leaves play when the fight ends. | Attack last and Guard last pay in different coin, so the end of a round is a choice again. | −1.5 (0); long: −2.8 (5) | Close view of two worn boots on boards, one heel lifting, the other foot flat. |
| **Faucane Was Right** | legendary, attack, 2 | Deal {a20}. If this is the first card you play this round, deal {a32} instead. **Stance**: the attack of the enemy that would deal the most this round is not played. | Deal {a26}. If this is the first card you play this round, deal {a40} instead. **Stance**: the attack of the enemy that would deal the most this round is not played. | Strong first, and strong last. In a round of one card it is both. | +0.6 (80); long: +2.4 (85) | A duellist alone on a floor chalked with circles, a row of masters behind a rail, one of them slowly standing up. |

## Rite

Open at the start to the Stone-Keeper. 19 cards: 6 Rites, 4 beasts, 4 attack, 3 trick, 2 Guard.

- **What it does today.** A Rite stands and must not be broken. A clear picture and a real question every round (release it or keep it?). Hide and Bark (+4.7), Stand Inside (+3.6). It is small, and since only one Rite can stand, a second Rite in the hand was a dead card in 43 to 52 of 100 cases.
- **What nobody wants.** Nothing Is Wasted (−4.3), The Beck Rises (−3.7), Fire in the Whin (−2.9), Black Sky (−2.5). The bot plans Rites badly, so the figures are too low for all of them.
- **Second direction.** Rites that may break and beasts that may fall. A Rite that is best when it is broken, a beast that pays when it falls, and a card that gives either up for cards, which also frees the place for the second Rite in your hand.
- **What the playtest changed.** Murrain, The Straw King, The Long Drought, and The Basin of Saint Samarene were raised, the Basin most (it ripens after 2 rounds and not 3). The Straw King is now clearly worse than Black Sky if it is left alone and better if it is broken. The long fights turned some of it round: The Bleak Sisters stood far above everything (+12.7) and lost a point each round and 8 of the 40 when ripe, The Wolf at the Edge was last (−7.8) and bites for 3 now, and Murrain gives one more Hex when it is released early.

| Card | Tier, kind, cost | Text | Upgraded | Why it is there | Bot | Picture |
|---|---|---|---|---|---|---|
| **The Straw King** | common, rite, 1 | Each round: deal [2] damage. **Released**: deal [4] damage. **Ripe** after [2] rounds: deal [14] damage instead. If this **Rite** is broken: the enemy loses [20] Health. | Each round: deal [2] damage. **Released**: deal [4] damage. **Ripe** after [2] rounds: deal [14] damage instead. If this **Rite** is broken: the enemy loses [20] Health and you have [1] more Effort next round. | The first Rite the enemy should not break. You may set it down and hope. | −3.3 (11); long: −2.8 (26) | A man-high figure of plaited straw with a crown of thorn, a spear stuck through it, field behind. |
| **The Black Ewe** | common, ally, 1 | **Ally** with {c6} Health. Each round: gain [2] Guard. When this **Ally** falls: you have [1] more Effort next round. | **Ally** with {c6} Health. Each round: gain [2] Guard. When this **Ally** falls: you have [1] more Effort next round and draw [2] more cards. | A beast to be given away. It stands in front of you and pays when it falls. | +3.3 (89); long: +4.6 (79) | One black ewe standing in front of a man in the rain, looking straight ahead. |
| **Flint Edge** | common, attack, 1 | Deal {a9}, and [2] more for each Rite of yours that has left the field in this fight (up to [8] more). | Deal {a10}, and [3] more for each Rite of yours that has left the field in this fight (up to [12] more). | An attack that remembers the Rites that have left the field, broken ones too. | −3.2 (11); long: −2.6 (32) | A knapped flint blade bound to antler, in a fist, a scratch of blood along the edge. |
| **The Wolf at the Edge** | uncommon, ally, 1 | **Ally** with {c6} Health. Each round: deal [3] damage. When a **Rite** of yours is released or broken: deal [9] damage. | **Ally** with {c6} Health. Each round: deal [3] damage. When a **Rite** of yours is released or broken: deal [15] damage. | Wants Rites to end. Many small Rites and not one long one. | +3.3 (89); long: −2.1 (37) | Two eyes and a grey muzzle at the edge of firelight, standing stones between. |
| **Give It to the Stones** | uncommon, trick, 0 | Choose: your **Rite** is broken, or your **Ally** falls. Draw [2] cards and gain [1] Effort. | Choose: your **Rite** is broken, or your **Ally** falls. Draw [3] cards and gain [1] Effort. | Gives up the Rite or the beast for cards, and does what breaking or falling does. | +2.8 (89); long: −1.7 (42) | A garland and a knife laid in the hollow of a standing stone, the hollow dark and wet. |
| **Set Them On** | uncommon, attack, 1 | Deal {a10}. Your **Ally** does at once what it does each round. | Deal {a10}. Your **Ally** does at once, [2] times, what it does each round. | An attack for the round in which your beast is healthy. | −0.0 (53); long: −3.1 (26) | A staff pointing forward, a beast leaving the ground beside it. |
| **The Long Drought** | rare, rite, 1 | Each round: the enemy’s attacks deal [1] less damage for the rest of the fight. **Released**: deal [8] damage. **Ripe** after [3] rounds: the enemy loses [26] Health instead. | Each round: the enemy’s attacks deal [1] less damage for the rest of the fight. **Released**: the enemy loses [12] Health. **Ripe** after [3] rounds: the enemy loses [34] Health instead. | Makes the enemy weaker for good, one a round. Released early it is only a little damage. | +0.1 (58); long: +1.1 (53) | Cracked ground to the horizon, one soldier on his knees over a dry well. |
| **The Bleak Sisters** | legendary, rite, 2 | Each round: deal [3] damage and gain [4] Guard. This **Rite** cannot be broken. **Released**: deal [10] damage. **Ripe** after [3] rounds: deal [32] damage instead. | Each round: deal [5] damage and gain [6] Guard. This **Rite** cannot be broken. **Released**: deal [10] damage. **Ripe** after [3] rounds: deal [32] damage instead. | A Rite that cannot be broken. Three rounds of a little, then all of it, if you let them stand. | +4.5 (95); long: +8.7 (95) | Three tall leaning stones on a moor in low light, their shadows not quite matching them. |

# Cards of two schools

30 cards: three for each of the ten pairs a character begins with, one uncommon, one rare, one legendary.

**What makes one.** A card of two schools must need both. *Cut and Gone* comes back (Quick) and is Foul. *Lie in Wait* is a Trap (Bleed) that counts the cards you kept (Nerve). A card that is only "a Quick card and a Foul card on one piece of paper" was cut.

**How they are offered.** A card of two schools is offered only to a character who has **both** schools open, in the places where the cards of an open school are offered (rewards, shops, the choice after a boss). Three reasons:

1. If one of the two were enough, half of the text would be dead for half of the players who see it: a Foul card that asks for Return in a deck without Quick.
2. It makes the character. The Sellsword and the Deserter both have Foul; now they no longer have the same Foul.
3. It gives the third school a second meaning. A Sellsword who opens Loft or Blood in the world gets the three cards of Loft and Quick or of Blood and Foul as well; one who opens Nerve does not. As more pairs are written (there are 105 possible ones, 10 exist), opening a school becomes a choice of pairs as well.

A card of two schools counts as a card of either school wherever the game asks for "a card of the school X" (an errand, a teacher, a shop of one school), but still only for a character with both.

**How often.** With the weight of an ordinary card they are too rare to notice: three among about seventy. Measured over 3,000 drafts of 12 rewards with 3 cards each:

| Weight | Cards of two schools seen in a run | Runs that see at least one |
|---|---|---|
| 1 (like any card) | 0.5 | 41 of 100 |
| 2 | 0.8 | 60 of 100 |
| **3 (proposed)** | **1.2** | **73 of 100** |

Weight 3 is what I propose for as long as a pair has three cards. With six cards for each pair it should go down to 2.

**How such a card looks.** The foot of a card shows the symbol of its school before the word for its kind. A card of two schools shows both symbols there, side by side, each with the hover text it has today. Nothing else changes: the colours of a card belong to its kind and its rarity, and they are full already. I drew all new cards with the game’s own card face and this one change: the two symbols read clearly, and the text of all 145 cards, plain and upgraded, and of the 12 enemy cards finds room. In the collection and its filters such a card should appear under both schools.

**In the data**: `school: 'oath', schools: ['oath', 'counter']`. Everything that only knows `school` keeps working.

### Oath and Counter: the Sworn

Both schools want a round in which nothing gets through. Counter makes such rounds, Oath is paid for them.

| Card | Tier, kind, cost | Text | Upgraded | Why it is there | Bot | Picture |
|---|---|---|---|---|---|---|
| **The Field Is Kept** | uncommon, guard, 1 | **Oath**. Gain {g10} Guard. **Unmarked**: the enemy loses [1] Health for each **Oath** in your deck (up to [10]). | **Oath**. Gain {g10} Guard. **Unmarked**: the enemy loses [2] Health for each **Oath** in your deck (up to [16]). | Oaths that stay unbroken, and a round without a loss, in one attack that is a Guard card. | +2.1 (89); long: +0.1 (53) | A knight alone in the middle of a trampled field, his shield whole, a ring of fallen weapons around him. |
| **Let Him Begin** | rare, guard, 1 | **Oath**. Gain {g11} Guard. **Pledge**: play no attack card next round. **Kept**: every attack the enemy makes that round hits the enemy instead of you. | **Oath**. **Held**. Gain {g11} Guard. **Pledge**: play no attack card next round. **Kept**: every attack the enemy makes that round hits the enemy instead of you. | A whole round of attacks turned back, for the promise not to attack in it. The enemy’s Wind-up is the dream. | −2.4 (9); long: +5.9 (91) | A knight with lowered hands, an enemy’s axe rebounding from his shield into its owner’s face. |
| **Raedwulf’s Orders** | legendary, trick, 1 | **Oath**. **Once in a fight**. For the rest of the fight, while you are **Unmarked**, the first **Oath** card you play each round costs [0] Effort. Gain {g8} Guard. | **Oath**. **Once in a fight**. For the rest of the fight, while you are **Unmarked**, the first [2] **Oath** cards you play each round cost [0] Effort. Gain {g8} Guard. | Free Oath cards for as long as nothing gets through. Counter provides the wall, Oath what stands behind it. | +0.3 (58); long: −1.5 (35) | An old marshal on a wall in worn armour, saluting an empty road. |

### Quick and Foul: the Sellsword

Quick brings the number of attacks, Foul the Open enemy and less damage from the enemy.

| Card | Tier, kind, cost | Text | Upgraded | Why it is there | Bot | Picture |
|---|---|---|---|---|---|---|
| **Cut and Gone** | uncommon, attack, 0 | **Foul**. Deal {a3}. The enemy deals [2] less damage this round. **Return** [3]. | **Foul**. Deal {a3}. The enemy deals [2] less damage this round. **Return** [2]. | A Foul card that comes back. Small damage and a little less from the enemy, two times a round. | −0.3 (44); long: −0.2 (43) | A hand with a short knife withdrawing round a corner, a man clutching the back of his leg. |
| **Look Over There** | rare, trick, 0 | **Foul**. The enemy deals [3] less damage this round. Once you have made [2] attacks this round, the enemy is **Open** this round. Draw [1] card. | **Foul**. The enemy deals [3] less damage this round. Once you have made [1] attack this round, the enemy is **Open** this round. Draw [1] card. | Quick’s many attacks make the enemy Open, and Foul’s Open cards come after them. Even without them the enemy hits less hard. | −1.1 (33); long: −0.5 (39) | A swordsman flicking his off hand to one side, his opponent’s eyes following it, a blade coming from the other. |
| **Yrsa’s Eel-Knife** | legendary, attack, 1 | **Foul**. Deal {a3} [4] times. Each of these attacks that makes the enemy lose Health makes the enemy deal [2] less damage this round. | **Foul**. Deal {a3} [6] times. Each of these attacks that makes the enemy lose Health makes the enemy deal [2] less damage this round. | Four small attacks, each of which takes something from the enemy’s. Guard on the enemy is what stops it. | +1.4 (71); long: +4.4 (93) | A fishwife’s long thin knife, four quick arcs of it caught in one movement. |

### Faith and Blood: the Penitent

Blood pays Health, and Faith counts it as a verse or puts it into a blessing.

| Card | Tier, kind, cost | Text | Upgraded | Why it is there | Bot | Picture |
|---|---|---|---|---|---|---|
| **Blood for the Altar** | uncommon, attack, 1 | **Blood** [3]. Deal {a14}. **Litany** [3]. | **Blood** [3]. Deal {a14}. **Litany** [3]. This card becomes **Blessed**. | Paid in Health, and larger for each Litany card played before it. Faith brings the round, Blood the first attack. | −1.1 (40); long: +0.4 (51) | A cut forearm over a stone altar, the other hand already swinging a flail. |
| **Reopened Hands** | rare, trick, 0 | **Blood** [2]. Choose a card in your hand. It becomes **Blessed** [4] times. | **Blood** [2]. Draw [1] card. Choose a card in your hand. It becomes **Blessed** [4] times. | One card Blessed four times over. Which, for the rest of the fight? | −0.6 (46); long: +1.0 (51) | Two open palms with fresh wounds in the middle, light coming through one of them. |
| **The Tears of Saint Ysmere** | legendary, trick, 1 | **Once in a fight**. For the rest of the fight, each time a card costs you **Blood**, you gain {g4} Guard, and it counts as [1] **Litany** card played. | Costs [0] Effort. | Blood costs less, and feeds Litany. The deck of both schools begins here. | +1.7 (77); long: +1.3 (65) | A stone saint with dark tears running down one cheek, a bowl on the floor half full. |

### Bleed and Nerve: the Huntsman

Bleed grows from what you do not do. Every card left in the hand is patience that hurts the enemy.

| Card | Tier, kind, cost | Text | Upgraded | Why it is there | Bot | Picture |
|---|---|---|---|---|---|---|
| **Lie in Wait** | uncommon, trick, 1 | **Trap**: when the enemy plays an attack card, the enemy gains [6] **Bleed**, and [2] more for each card still in your hand (up to [8] more). | **Trap**: when the enemy plays an attack card, the enemy gains [6] **Bleed**, and [3] more for each card still in your hand (up to [12] more). | A Trap that is worth more the fewer cards you play. Nerve keeps the hand, Bleed collects. | −0.8 (37); long: −3.0 (20) | A hunter under leaves with only the eyes and an arrowhead visible. |
| **Steady the Hand** | rare, attack, 1 | Deal {a7}. The enemy gains [3] **Bleed**. **Steel**: the **Bleed** on the enemy is then doubled. | Deal {a7}. The enemy gains [6] **Bleed**. **Steel**: the **Bleed** on the enemy is then doubled. | Keep the Nerve for it, and the Bleed on the enemy is doubled. | +1.0 (63); long: +2.1 (69) | A hand with a skinning knife, perfectly still, against a throat that is not. |
| **Torga’s Long Watch** | legendary, trick, 1 | **Once in a fight**. For the rest of the fight, when you end a round, the enemy gains [2] **Bleed**, and [2] more for each card still in your hand (up to [8] more). | **Once in a fight**. For the rest of the fight, when you end a round, the enemy gains [3] **Bleed**, and [3] more for each card still in your hand (up to [12] more). | Every card you do not play is Bleed. How little can you do this round and live? | −0.2 (44); long: −0.1 (48) | A woman in white furs sitting on a snowfield above a pass, barely to be told from the snow. |

### Heavy and Fear: the Executioner

One great attack before witnesses.

| Card | Tier, kind, cost | Text | Upgraded | Why it is there | Bot | Picture |
|---|---|---|---|---|---|---|
| **Where All Can See** | uncommon, attack, 2 | Deal {a20}. The enemy gains {f5} **Fear**. | Deal {a20}. The enemy gains {f5} **Fear**. If this attack makes the enemy lose [16] Health or more, the enemy gains {f10} **Fear** instead. | One Heavy card and a crowd to see it. | −1.0 (29); long: −2.8 (36) | A headsman on a scaffold with the axe raised to its full height, a crowd seen from behind him. |
| **The Axe on the Block** | rare, attack, 2 | The enemy gains {f8} **Fear**. **Wind-up**: at the start of next round, deal {a31}. **Spoil** [10]. | The enemy gains {f12} **Fear**. **Wind-up**: at the start of next round, deal {a31}. **Spoil** [10]. | Fear now and the axe next round. If you are hurt, only the Fear is left. | +0.0 (52); long: −1.4 (52) | An axe standing in a stained block, empty scaffold, a man being led up the steps in the background. |
| **Drusk Eats Alone** | legendary, attack, 2 | Deal {a30}. If the enemy is then at the breaking point or below it, the enemy is slain. | The enemy gains {f6} **Fear**. Deal {a30}. If the enemy is then at the breaking point or below it, the enemy is slain. | Below the breaking point the enemy would give up. This one does not let the enemy. | +1.0 (64); long: +2.3 (73) | A large man at an inn table laid for one, every other bench empty, a coil of rope beside his bowl. |

### Curse and Tempo: the Crone

Knowing what comes, and making it costly.

| Card | Tier, kind, cost | Text | Upgraded | Why it is there | Bot | Picture |
|---|---|---|---|---|---|---|
| **Named Beforehand** | uncommon, curse, 0 | You see the cards the enemy will play next round. Those cards are **Known**. Choose attack cards, Guard cards, or all other cards. Cards of that kind are **Forbidden** [6] next round. | You see the cards the enemy will play next round. Those cards are **Known**. Choose attack cards, Guard cards, or all other cards. Cards of that kind are **Forbidden** [6] next round. Draw [1] card. | See the next round, then forbid it. The two halves of the Crone in one card. | +0.4 (50); long: −0.2 (46) | An old woman writing by candlelight, the thing she writes already happening in the window behind her. |
| **An Hour Behind** | rare, curse, 1 | The enemy gains [1] **Hex** for each [2] damage of the attack that would deal the most this round (up to [6]). That attack is played next round instead. | The enemy gains [1] **Hex** for each damage of the attack that would deal the most this round (up to [10]). That attack is played next round instead. | The best attack waits a round and pays Hex for it. You will have to meet it, only later. | +2.3 (72); long: +3.3 (69) | A swordsman mid-stroke at an empty place, a crow on his shoulder, a sundial with no shadow. |
| **Calixene, Paid by the Page** | legendary, curse, 1 | **Once in a fight**. The enemy gains {h3} **Hex**. For the rest of the fight, you see the cards the enemy will play next round. Those cards are **Known**. Each time the enemy plays a **Known** card, the enemy gains [1] **Hex**. | **Once in a fight**. Every card of this enemy is **Known**. The enemy gains {h3} **Hex**. For the rest of the fight, you see the cards the enemy will play next round, and each time the enemy plays a **Known** card, the enemy gains [1] **Hex**. | You always know, and knowing is a curse. | −2.6 (26); long: −2.3 (25) | A clerk with ink to the elbows among towers of written pages, writing without looking up. |

### Company and Counter: the Sergeant

The shield line: while nothing gets through, people come to stand in it.

| Card | Tier, kind, cost | Text | Upgraded | Why it is there | Bot | Picture |
|---|---|---|---|---|---|---|
| **Shield-Bearer** | uncommon, companion, 1 | Gain {c9} Guard. **Unmarked**: a **Recruit** is added to your hand. | Gain {c9} Guard. **Unmarked**: [2] **Recruits** are added to your hand. | Hold, and somebody comes to stand beside you. | −0.6 (31); long: −1.0 (41) | A broad man holding a great shield over someone smaller, both of them looking out past its rim. |
| **Step Out of the Line** | rare, trick, 0 | Lose [6] Guard. [2] **Recruits** are added to your hand. Your attacks deal [3] more damage this round. | Lose [3] Guard. [2] **Recruits** are added to your hand. Your attacks deal [3] more damage this round. | Guard given up for two people and a round of attacks. | +0.1 (49); long: +0.7 (56) | A shield line breaking into a run, shields swinging aside, spears levelled. |
| **Pravel’s Three Men** | legendary, companion, 1 | Deal {c5} [3] times. **Unmarked**: also gain {c5} Guard [3] times. | Deal {c7} [3] times. **Unmarked**: also gain {c7} Guard [3] times. | Three men who guard you as long as nothing has got through. | +0.5 (56); long: +5.4 (93) | A sergeant and three scarred veterans walking abreast down an empty road. |

### Blood and Foul: the Deserter

Anything to get away alive: Health or coin for one unfair round.

| Card | Tier, kind, cost | Text | Upgraded | Why it is there | Bot | Picture |
|---|---|---|---|---|---|---|
| **Blood in His Eyes** | uncommon, attack, 0 | **Foul**. **Blood** [2]. Deal {a8}. The enemy is **Weakened** this round. | **Foul**. **Blood** [2]. Deal {a8}. The enemy is **Weakened** this round and next round. | Two Health for a strong free attack and a Weakened enemy. | −1.1 (23); long: +2.5 (81) | A man flinging a handful of his own blood into another’s face, a blade in the other hand. |
| **Down on One Knee** | rare, trick, 0 | **Foul**. The enemy is **Open** this round. Draw [1] card. If you lost Health last round, draw [2] cards instead. | **Foul**. **Held**. The enemy is **Open** this round. Draw [1] card. If you lost Health last round, draw [2] cards instead. | Open is what Foul waits for. Being hurt last round makes it better, so a bad round opens a good one. | −0.8 (25); long: −0.6 (33) | A bleeding man sunk on one knee, head bowed, a knife held flat behind his thigh. |
| **Varnek’s Gate Money** | legendary, trick, 0 | **Foul**. **Once in a fight**. Choose one: **Blood** [6], or pay [8] coin. Gain [3] Effort and draw [2] cards. | **Foul**. **Once in a fight**. Choose one: **Blood** [4], or pay [5] coin. Gain [3] Effort and draw [2] cards. | A great round, paid in Health or in coin. Which can you spare? | +1.9 (89); long: +3.6 (85) | A gate standing open at night, a bag of coin on a rope being drawn up over the wall beside it. |

### Loft and Quick: the Bounds-Walker

Loft wants the last card, Quick wants many. These three ask for both in one round.

| Card | Tier, kind, cost | Text | Upgraded | Why it is there | Bot | Picture |
|---|---|---|---|---|---|---|
| **Cut and Recover** | uncommon, attack, 1 | Deal {a7}. **Follow-up**: deal {a5} again. **Stance**: gain {g6} Guard. | Deal {a7}. **Follow-up**: deal {a5} [2] more times. **Stance**: gain {g6} Guard. | Wants to be second for the attack and last for the Guard, so it wants a round of exactly the right length. | +1.5 (90); long: +1.2 (65) | A swordswoman at the end of a cut with the blade already returning to guard, two arcs in the air. |
| **The Passing Step** | rare, attack, 0 | Deal {a6}. **Stance**: this card goes back into your hand at the start of next round. | Deal {a6}. **Stance**: gain {g5} Guard, and this card goes back into your hand at the start of next round. | Played last it is there again next round. Played earlier it is only 6 damage. | +1.1 (83); long: +1.1 (65) | A fencer passing close beside his opponent, both blades crossing behind his back. |
| **The Floor at Valosse** | legendary, trick, 1 | **Once in a fight**. For the rest of the fight, in each round in which you have played [3] or more cards, the **Stance** effects of all the cards you played that round happen when you end it. | Costs [0] Effort. | In a long round every Stance counts, not only the last. It turns the rule of the school over. | −2.6 (2); long: −1.1 (30) | An empty fencing hall from above, circles worn into the floor, one pair of fresh footprints crossing all of them. |

### Rite and Curse: the Stone-Keeper

The Rite stands and the Hex grows. The enemy has to break the Rite, and attacks are what the curse is laid on.

| Card | Tier, kind, cost | Text | Upgraded | Why it is there | Bot | Picture |
|---|---|---|---|---|---|---|
| **Murrain** | uncommon, rite, 1 | Each round: the enemy gains [2] **Hex**. **Released**: the enemy gains [4] **Hex**. **Ripe** after [2] rounds: the enemy gains [7] **Hex** instead. | Each round: the enemy gains [3] **Hex**. **Released**: the enemy gains [4] **Hex**. **Ripe** after [2] rounds: the enemy gains [7] **Hex** instead. | A Rite for Hex. It ripens fast. | −1.3 (39); long: −7.4 (5) | Cattle lying still in a fogged pasture, a man leaning on the fence with grey hands. |
| **Inside the Stones** | rare, curse, 1 | **Once in a fight**. The enemy gains {h3} **Hex**. For the rest of the fight, while a **Rite** of yours stands, attack cards are **Forbidden** [4]. | **Once in a fight**. The enemy gains {h3} **Hex**. For the rest of the fight, while a **Rite** of yours stands, attack cards are **Forbidden** [7]. | As long as a Rite stands the enemy pays for each attack card, and attacks are what breaks Rites. | +1.4 (63); long: +5.1 (89) | A swordsman inside a ring of stones, his blade glowing dull red, his face turned from the heat. |
| **The Basin of Saint Samarene** | legendary, rite, 1 | Each round: the enemy gains [3] **Hex**. **Released**: the enemy loses as much Health as the enemy has **Hex**. **Ripe** after [2] rounds: the enemy loses [3] Health for each **Hex** on the enemy (up to [60]) instead. | Each round: the enemy gains [4] **Hex**. **Released**: the enemy loses as much Health as the enemy has **Hex**. **Ripe** after [2] rounds: the enemy loses [3] Health for each **Hex** on the enemy (up to [60]) instead. | A Hex deck’s one great end. Two rounds during which it must not be broken. | −0.1 (53); long: +0.3 (53) | A stone basin of black water in a circle of stones, a face in the water that is not above it. |

# General cards, without a school

25 cards, 7 common, 9 uncommon, 7 rare, 2 legendary, and 2 mythic below. The 58 general cards of today are good helpers: draw, Guard, a plain attack, Burdens, gear. Few of them make you think about a deck. Rally, Master’s Hand, Clean Stroke, Cut and Cover, and Quick Hands are the best. Nobody wants the cards for a Burden in the hand (Lay It Down, Shoulder It: played 2 to 9 of 100 times), Down to the Last (−4.2), Know Your Tools (−3), Side Bet, or Narrow Ground (played in 1 of 5 hands).

So these are cards with one effect of their own. None uses a school’s word, and each asks one question that any deck can answer in its own way.

| Card | Tier, kind, cost | Text | Upgraded | Why it is there | Bot | Picture |
|---|---|---|---|---|---|---|
| **Make Up Your Mind** | common, trick, 1 | Choose one: deal {a9}, or gain {g9} Guard. | Choose one: deal {a11}, or gain {g11} Guard, or draw [3] cards. | Never the wrong card and never the best one. | +1.8 (79); long: −1.5 (38) | A fighter at the instant before moving, sword in one hand, shield in the other, weight on neither foot. |
| **The Last of Your Strength** | common, attack, 0 | Deal {a4}. If you have no Effort left, deal {a9} instead. | Deal {a4}. If you have no Effort left, deal {a9} instead and draw [1] card. | Free, and good only when you have nothing left. So it is played last. | −1.4 (32); long: −6.2 (13) | An exhausted man on his feet by will alone, both arms round the hilt, bringing it down once more. |
| **Hold Your Breath** | common, guard, 1 | Gain {g14} Guard. You cannot play another card this round. | Gain {g14} Guard. You can play only [1] more card this round. | Much Guard for the whole rest of the round. Play what you want to play first. | +1.4 (69); long: −3.5 (20) | A man under dark water with his eyes open, the legs of searching soldiers above him. |
| **Turn Out the Pack** | common, trick, 0 | Look at the top [3] cards of your draw pile. Take [1] into your hand. The others go to your discard pile. | Look at the top [5] cards of your draw pile. Take [1] into your hand. The others go to your discard pile. | The best of three. The other two are gone until the pile is turned. | −1.4 (31); long: −2.2 (39) | The contents of a soldier’s pack spread on a cloak, a hand closing on one thing. |
| **Worn to the Hand** | common, attack, 1 | Deal {a9}, and [4] more for each time you have played this card in this fight (up to [16] more). | Deal {a9}, and [7] more for each time you have played this card in this fight (up to [28] more). | A plain attack that is a good one by the third time. Thin decks and long fights. | −1.3 (27); long: −3.6 (26) | Close view of a sword grip worn into the shape of a hand, the hand about to close on it. |
| **Whet the Edge** | common, trick, 1 | Gain {g7} Guard. Choose a card in your hand. It is upgraded until the fight ends. | Gain {g7} Guard. Every card in your hand is upgraded until the fight ends. | Which card do you want to see better, for this fight? Upgraded, the whole hand. | −0.6 (36); long: −6.8 (10) | A whetstone drawn along a blade by lamplight, a thread of water running off. |
| **Slow Bruise** | common, attack, 1 | Deal {a8}. When next round ends, the enemy loses [6] Health. | Deal {a8}. When next round ends, the enemy loses [12] Health. | Half of it comes late. Bad against an enemy nearly beaten, good on the first round. | −1.5 (29); long: −2.2 (31) | A man walking on after a hit to the ribs, one hand just beginning to move to his side. |
| **Once More** | uncommon, trick, 1 | The next attack card or Guard card you play this round that costs [1] Effort or less happens [2] times. | Costs [0] Effort. | The cheapest card twice. It asks what in your deck deserves that. | +0.6 (59); long: +3.6 (76) | The same soldier twice in one yard, the second a half step behind the first, both in the same cut. |
| **All You Are Holding** | uncommon, attack, 1 | Discard your hand. Deal {a5}, and [4] more for each card you discarded (up to [20] more). | Discard your hand. Deal {a5}, and [4] more for each card you discarded (up to [20] more). Burdens discarded this way are set aside until the fight ends. | The hand as fuel. Upgraded, it is also a way to be rid of Wounds for a fight. | −0.0 (46); long: −2.7 (29) | A man hurling everything within reach across a room, a lamp and a pot already in the air. |
| **Kick the Stool Away** | uncommon, attack, 1 | Deal {a8}. The enemy begins next round without Guard. | Deal {a12}. The enemy begins next round without Guard. | The enemy’s Guard is what makes a good hand bad. Played a round before your best attack. | +1.5 (72); long: +1.9 (55) | A boot sending a stool from under a man, his shield flying wide as he goes down. |
| **Put By** | uncommon, trick, 0 | Choose a card in your hand. If you do not play it this round, it stays in your hand. The next time you play it, it costs [1] Effort less. | Draw [1] card. Choose a card in your hand. If you do not play it this round, it stays in your hand. The next time you play it, it costs [1] Effort less. | Not now, but next round and cheaper. | +1.4 (71); long: −1.7 (39) | A wrapped bundle being lowered under a lifted floorboard. |
| **Too Many Plans** | uncommon, trick, 0 | Draw [3] cards. You can play only [2] more cards this round. | Draw [3] cards. You can play only [3] more cards this round. | Three new cards, and room for two. | −2.0 (23); long: −2.3 (33) | A captain over a table covered in maps, three aides each pointing at a different one. |
| **Close Quarters** | uncommon, trick, 0 | This round, no single attack deals more than [6] damage, neither yours nor the enemy’s. Draw [1] card. | **Held**. This round, no single attack deals more than [6] damage, neither yours nor the enemy’s. Draw [1] card. | Nobody makes a large attack this round. Many small ones pass. For a round with a Wind-up in it. | −1.1 (33); long: −3.6 (20) | Two men jammed in a narrow stairwell, their long weapons useless against the walls. |
| **Burn the Straw** | uncommon, trick, 1 | **Once in a fight**. For the rest of the fight, at the end of each round the enemy loses [7] Health, and if you have played no Guard card in that round, you lose [2] Health. | **Once in a fight**. For the rest of the fight, at the end of each round the enemy loses [10] Health, and if you have played no Guard card in that round, you lose [2] Health. | The fight gets a clock. In every round you ask whether a Guard card is worth 2 Health to you. | −3.0 (13); long: +4.2 (71) | Burning straw spreading across the floor of a barn between two fighters who both keep fighting. |
| **Two Fronts** | uncommon, guard, 1 | Gain {g6} Guard, and [4] more for each attack card the enemy shows (up to [12] more). | Gain {g6} Guard, and [6] more for each attack card the enemy shows (up to [18] more). | Guard against wide rows of attacks, which the late enemies have. | +1.4 (69); long: −1.4 (34) | A woman between two attackers, a shield toward one and a sword toward the other. |
| **The Long Baggage Train** | uncommon, attack, 1 | Deal {a4}, and [1] more for each [2] cards in your deck (up to [14] more). | Deal {a8}, and [1] more for each [2] cards in your deck (up to [14] more). | The first card that likes a large deck. Everybody tells you to stay thin. | +0.6 (57); long: +1.3 (56) | An endless line of wagons through a pass, the last of them running loose downhill at a rider. |
| **Two of a Kind** | rare, trick, 1 | Choose a card in your hand. A copy of it is added to your hand for this fight, and the copy costs [1] Effort less the first time you play it. | Choose a card in your hand. [2] copies of it are added to your hand for this fight, and each copy costs [1] Effort less the first time you play it. | A copy of the best card you hold, for this fight. | −1.6 (23); long: −1.3 (38) | Two identical swords on a cloth, one casting no shadow. |
| **As Good as He Gives** | rare, attack, 1 | Deal {a3}, and as much more as the enemy’s strongest attack this round would deal (up to [12] more). | Deal {a3}, and as much more as the enemy’s strongest attack this round would deal (up to [12] more). Gain {g6} Guard. | The larger the enemy’s attack, the larger yours. Best in the round in which you would rather guard. | +2.8 (90); long: +4.9 (86) | A slight fighter meeting a giant’s blow with an identical blow, both axes biting together. |
| **Sown in Autumn** | rare, trick, 1 | In the round after next, you have [2] more Effort and draw [3] more cards. | Next round, you have [2] more Effort and draw [3] more cards. | Nothing for two rounds, then a great one. You know its date, so you can plan for it. | −0.3 (43); long: +1.7 (54) | A sower on dark ploughed land under a low sky, a battlefield’s smoke far off. |
| **Lighter by One** | rare, trick, 0 | **Once in a fight**. Choose a card in your hand. It is set aside until the fight ends. For the rest of the fight, you draw [1] more card each round. | **Once in a fight**. Choose a card in your hand. It is set aside until the fight ends. For the rest of the fight, you draw [1] more card each round. Draw [2] cards. | Give up one card for a sixth card each round. | +0.8 (61); long: +7.3 (92) | A pack dropped in the road, its owner already far ahead and upright. |
| **One of Each** | rare, trick, 0 | Can only be played after an attack card, a Guard card and one other card this round. Gain [2] Effort and draw [2] cards. | **Held**. Can only be played after an attack card, a Guard card and one other card this round. Gain [2] Effort and draw [2] cards. | Play one attack, one Guard, one other, and the round begins again. | −1.4 (25); long: −1.3 (45) | A sword, a shield and a cup laid in a row on a blanket, exactly straight. |
| **Overcommit** | rare, attack, 2 | Deal {a32}. You have [1] less Effort next round. | Deal {a32}. If your attacks have taken less than [24] Health from the enemy this round, you have [1] less Effort next round. | The largest attack a character without a school can make. The next round has to live with it. | +0.1 (51); long: +1.6 (52) | A knight thrown so far forward by his own stroke that both feet have left the ground. |
| **Dead at Noon** | rare, guard, 1 | Health that attacks would take from you this round is not lost now. You lose it when next round ends, if the fight is not over. | Health that attacks would take from you this round is not lost now. You lose it when next round ends, if the fight is not over. Draw [1] card. | The loss comes a round later. If the fight is over by then, it does not come at all. | −0.9 (36); long: −5.2 (14) | A man fighting on with three arrows through him and no sign of having noticed. |
| **Quarter Day at Hollowness** | legendary, trick, 1 | **Lasting**. Every [4]th card you play while this card is in play costs [0] Effort. Leaves play when the fight ends. | **Lasting**. Every [3]rd card you play while this card is in play costs [0] Effort. Leaves play when the fight ends. | Count to four and make the fourth the dearest. | −1.4 (36); long: +5.1 (88) | A queue of tenants before a clerk’s table, the fourth being waved through, the box shut. |
| **The Tertane Straight** | legendary, trick, 1 | **Lasting**. Shuffle your discard pile into your draw pile. Each time your discard pile is shuffled into your draw pile while this card is in play, this time too, gain [2] Effort and draw [2] cards. Leaves play when the fight ends. | **Lasting**. Shuffle your discard pile into your draw pile. Each time your discard pile is shuffled into your draw pile while this card is in play, this time too, gain [3] Effort and draw [3] cards. Leaves play when the fight ends. | A thin deck turns over fast. Played with a full discard pile it pays for itself at once, played early it pays more often. | +0.5 (54); long: +8.8 (98) | A paved road running straight into the sea and rising from the water in the distance. |

### Mythic

Both change more than a fight. The Ferryman’s Fare costs a card of the run. Carveth’s Silence works by lying in the deck, like The Last Candle or The Old Master’s Hand, and it changes how every round of the run is played.

| Card | Tier, kind, cost | Text | Upgraded | Why it is there | Bot | Picture |
|---|---|---|---|---|---|---|
| **The Ferryman’s Fare** | mythic, trick, 0 | **Held**. **Once in a fight**. Choose a card of the highest rarity in your hand. It leaves your deck for the rest of the run. Gain [3] Effort and draw [3] cards. | **Held**. **Once in a fight**. Choose a card in your hand. It leaves your deck for the rest of the run. Gain [3] Effort and draw [3] cards. | One round that wins a fight, for a card you will not see again. The only card that asks for the run and not the fight. | +2.9 (90); long: +3.5 (76) | A hooded ferryman holding out an open hand, in it something small that glows and cannot be made out. |
| **Carveth’s Silence** | mythic, trick, 1 | While this card is in your deck, each card costs [1] Effort less, and you can play no more than [4] cards a round. Gain {g8} Guard. | While this card is in your deck, each card costs [1] Effort less, and you can play no more than [4] cards a round. Gain {g8} Guard. Draw [2] cards. | It changes the whole deck by lying in it: everything is cheaper, and four cards are the end of every round. | +1.9 (74); long: +1.3 (60) | A bare cell with a man facing the wall, the outside of its door polished by leaning heads. |

# Cards for enemies

12 cards, not 20. The game already punishes many cards (Take Your Measure, The Ring Turns), few cards (The Third Man, Beckon), and healing, so I left those out. What was missing:

- **answers** to what never met one: Lasting cards and Traps (Tear It Down), Hex and Bleed (Shake It Off), a Rite that is not simply broken (Kick Over the Stones), many small attacks (Hedge of Points), one great attack (Not Where He Stood);
- **pressure that grows**, so that a long fight gets harder in a way you can see coming: Warming to It, Old Score, Long Memory;
- **cards that make wide rows fair**: Second Rank is a Guard card that gets better the more cards the enemy shows. A strong enemy with 4 or 5 cards in a round should have one of these, one that changes the terms (Into the Mire, By Order), and at most two attacks.

An answer belongs in one row of a plan, and never in every row: a deck should be slowed by it once and know when. "Effect" is what one such card does in the place of another of its kind in a real plan, in points of Health lost by drafted decks at level 6 (100 fights each, with the error in brackets).

| Card | Kind | Text | Who should hold it | What it asks of you | Effect | Picture |
|---|---|---|---|---|---|---|
| **Tear It Down** | trick | The enemy gains {g5} Guard. The card of yours that has been in play the longest goes to your discard pile. | Reavers, besiegers, the Justiciar’s men: against Lasting cards and Traps. For a stage 2 plan in the third row, not before. | Lasting cards and Traps have no enemy so far. Known from the row, so you can still use what will go. | −0.9 (± 0.5) | A soldier pulling a standard down by its cloth. |
| **Hedge of Points** | guard | **Reads you**. The enemy gains {g6} Guard, and [3] more each time you play an attack card this round. | The Brock, pikemen, hedge knights: against many small attack cards. | Many small attacks are a mistake this round. The Guard is given while you play. | −0.0 (± 0.6) | A block of pikes tightening as a sword reaches in. |
| **Shake It Off** | trick | The enemy gains {g6} Guard. The enemy loses half of the enemy’s **Hex** and half of the enemy’s **Bleed**. | Champions and beasts of stage 3: a second answer to slow decks, once every fourth round at the most. | Hex and Bleed never met an answer. Half, so the slow deck is slowed and not dead. | −0.5 (± 0.6) | A great hound shaking black water from its coat. |
| **Kick Over the Stones** | attack | Deals {a7}. Your **Rite** counts [2] rounds less. | Church men and Kingsmen: it puts a Rite back without breaking it. | A Rite is set back and not lost. | −0.1 (± 0.7) | An armoured boot sending a small cairn flying. |
| **Into the Mire** | trick | The enemy gains {g5} Guard. Next round, the first card you play costs [1] Effort more. | Fen and marsh enemies: a tax you can plan for by playing a free card first. | A tax on the first card. A free card pays it. | +0.3 (± 0.7) | A leg sunk to the knee in black mud, a hand pulling at it. |
| **Not Where He Stood** | attack | Deals {a6}. The first attack you make next round deals no damage. | Duellists, thieves, ghosts: against one large attack. A small attack first is the answer. | Play a small attack first. | +1.0 (± 0.7) | A sword through an empty cloak, a figure at the edge of the picture. |
| **Out of Your Hand** | attack | **Reads you**. Deals {a4}. The leftmost card still in your hand when the round ends is set aside until the fight ends. | Thieves and monks: a round in which you want to play everything, or to leave the right card at the left. | Either play everything, or leave the right card at the left. | −1.1 (± 0.8) | A quick hand taking a dagger from an open belt. |
| **Long Memory** | attack | Deals {a5}, and [1] more for each [2] Health the enemy lost last round (up to [10] more). | Strong single enemies of stages 2 to 4: the round after your great round needs Guard. | The round after your best one needs Guard. | −0.2 (± 0.8) | A scarred man touching a fresh cut while drawing his arm back. |
| **Warming to It** | attack | Deals {a5}, and [3] more for each time the enemy has already played Warming to It in this fight (up to [12] more). | Bosses and champions: the plain way to make a long fight harder, beside a Guard card in the same row. | Makes a long fight harder, and you can see by how much. | −0.7 (± 0.7) | A big man rolling his shoulders between strokes, a heap of broken shields before him. |
| **By Order** | trick | The enemy gains {g4} Guard. Next round, each attack card you play costs you [2] Health. | The Justiciar, the witchfinder, the Deacon: what is Forbidden, turned on you. | A price on attack cards, told a round ahead: one large attack and not three. | +2.5 (± 0.8) | A mailed fist nailing a notice to a door. |
| **Second Rank** | guard | The enemy gains {g4} Guard, and [3] more for each other card the enemy shows (up to [12] more). | Bands and strong enemies that play 4 or 5 cards a round: the Guard that belongs into a wide row in the place of another attack. | Guard for wide rows, so that a row of four or five cards is not four attacks. | +0.7 (± 0.9) | Two rows of shields, the second above the first. |
| **Old Score** | attack | Deals {a6}. From round [6] on, the enemy deals {a6} [2] times instead. | Any enemy of stage 3 and 4 with a plan of 4 rows: it tells you when the fight turns. | Says from the first round when the fight turns. | −0.5 (± 0.7) | Two notches cut into an axe handle, a thumb on the second. |

# The playtest

About 127,000 fights, all with `check-exp2.js`. It uses the real fight engine with the block of rules laid over it, the real enemies with their written plans, and the game’s own bot, taught to value what the new rules make (a Trap that lies in wait, a Pledge, a blessing, Effort next round). The same bot plays the old cards.

1. **Every card among its own** (`--cards <hero> <school>`): decks with 4 new and 4 old cards of a school drawn at random, 700 to 1,500 fights at level 5, then a regression: what does one copy save? Three rounds of it, with changes after each. Fights last about three rounds here, and the bot wins 99 of 100. The error is about 1 point.
2. **The same in long fights** (`… 9 <file> hard`): level 9, the enemies of the last two parts of the world and all bosses, 400 to 700 fights for a school, 3 to 7 rounds each, 74 to 99 of 100 won. The error is about 2 points.
3. **One card alone** (`--alone`): played in round 1, and then nothing for six rounds. What has the enemy lost by then? It finds what grows too fast, which the bot does not see.
4. **Drafting** (`--draft`): every character drafts 12 times out of three, 100 times from the game as it is and 100 times with the new cards, always takes the card with the better mark (or none), and then plays three fights at level 6 with each deck.
5. **Enemy cards** (`--foes`): each of them put in the place of a card of its kind in real plans, 100 fights each with and without, against the drafted decks.
6. **Everything at once** (`--fuzz`): all 119 enemies, bosses too, against decks of nothing but new cards, with enemy cards added to half of the plans. No fault.

## What it says

**The new cards stand in the middle of the old ones.** A new card beats on average 52 of 100 old cards of its school in short fights and 49 of 100 in long ones. In long fights the rarities stand in order: common 37, uncommon 45, rare 52, legendary 68. In short fights they do not (50, 53, 44, 61): rare cards of this expansion mostly ask for a condition or a second round, and a fight of three rounds does not give them one.

**Drafted decks lose a little less Health with them, and the bot does not prefer them.**

| Character | Health lost, today | with the new cards | Rounds, today | with them | New cards in 100 taken |
|---|---|---|---|---|---|
| The Sworn | 9.1% | 9.1% | 4.0 | 3.8 | 24 |
| The Sellsword | 12.0% | 10.0% | 3.0 | 3.1 | 18 |
| The Penitent | 16.5% | 17.0% | 4.5 | 4.9 | 17 |
| The Huntsman | 13.1% | 11.4% | 4.1 | 3.8 | 17 |
| The Executioner | 15.6% | 13.9% | 3.9 | 3.9 | 21 |
| The Crone | 14.1% | 13.4% | 4.5 | 4.3 | 19 |
| The Sergeant | 12.8% | 10.4% | 5.1 | 4.3 | 23 |
| The Deserter | 11.3% | 10.5% | 3.4 | 3.3 | 19 |
| The Bounds-Walker | 8.4% | 8.2% | 3.4 | 3.3 | 25 |
| The Stone-Keeper | 13.6% | 16.4% | 4.9 | 4.6 | 22 |

When offered, the bot takes 34 of 100 old cards, 28 of 100 new ones, and 24 of 100 of two schools. The error of a line is about 1 point.

**The Stone-Keeper loses, and not because of a new card.** I let the bot see the new cards and never take one: the loss was the same (16.5%). The Stone-Keeper lives on three old cards that are far better than the rest (Evil Eye +8.8, Hide and Bark +6.9, Hollow Words +6.7), and in a larger pool they turn up less often. Every expansion will do this to a character whose school has a few great cards and many poor ones. The cure is not in the new cards but in the old ones: lower Evil Eye, and raise or cut the weak ones.

**What stands out at the top**, in short and long fights: The Bleak Sisters, Pravel’s Three Men, Varnek’s Gate Money, Edmer’s Snares, The Verse Colern Left Out (all legendary), and two rare cards, The Deadfall and As Good as He Gives. The bot took the last two nearly every time. I would watch these two first.

**What stands at the bottom** in both: With the Others, Both Feet, Lie in Wait. By their numbers they are good (Both Feet is 8 Guard or 8 damage each round for no Effort). The bot does not plan for them.

**What the bot never takes** in a draft: 29 of the new cards that it saw often enough. It takes by one mark and wants nothing for a plan, so this list repeats the marks. It is still a warning for the free cards that only replace themselves (Out of Turn, Turn Out the Pack, Too Many Plans), for the Pledges that limit the next round (Bread and Water, Three Nights’ Fast), and for Lie in Wait and Wait by the Water.

**Cards for enemies** change a fight by 1 point at most in the place of the card they replace, so they can be written into plans without making them harder. The exception is By Order (+2.5, and +4.1 when it also gave 6 Guard): the bot attacks anyway and pays.

## What was changed because of it

The changes to school cards stand with each school. The others:

- **Return** itself: a returned card now costs 1 Effort less. With the full price again, all three Return cards for 1 Effort were among the six weakest of Quick.
- **Cards of two schools.** Look Over There was the worst card of its school (−4.7): three attacks needed, and then no card left to use the opening. It needs two now, draws a card, and takes 3 off the enemy’s damage. Yrsa’s Eel-Knife (+4.8, better than every old Quick card) went from 4 damage to 3 for each attack, Cut and Gone from 4 to 3. Let Him Begin turned back only the first attack (−3.0); now it turns back all of the round, and gives 11 Guard and not 7. Reopened Hands went from Blood [3] and 3 blessings to Blood [2] and 4 (−4.3 before). Torga’s Long Watch gives Bleed even with an empty hand. Calixene did nothing unless you brought your own way to see the next round (−2.5, −1.9); now the card brings it. With 2 Hex for each Known card, as I had it for a while, it took 128 Health in six rounds without another card; it is 1 again (78). An Hour Behind and Inside the Stones were the two best rare ones and lost a little. The Floor at Valosse (−3.2 among the cards of its pair) asked for 4 cards in a round and asks for 3. Step Out of the Line could hardly be played (95 of 100 hands had too little Guard) and costs 6 Guard, not 8. Down on One Knee was last or nearly last three times (−2.5 to −2.8), whatever Health it cost; it costs none now and draws a second card if you were hurt in the round before.
- **General cards.** Overcommit was the strongest of all (+3.0 to +5.9): from 36 damage to 32. As Good as He Gives was taken by the bot every time it was offered; from 5 and up to 16 more it went in two steps to 3 and up to 12 more. The Long Baggage Train and Kick the Stool Away lost 1 or 2 damage. Close Quarters (−3.1) costs nothing now. Burn the Straw (−4.2 to −4.9) took 1 Health from you every round, and Health is what a run is about; now a round with a Guard card costs nothing. The Tertane Straight (−1.7 to −3.9) waited too long for the first turn of the pile; now it turns the pile itself. One of Each and Lighter by One were raised, and Worn to the Hand, the worst of the common ones in long fights (−10.9), grows by 4 and not by 2. Quarter Day at Hollowness was tried for no Effort and was then the best general card of all in long fights (+11.8), so it costs 1 again. Two of a Kind now makes a copy that is cheaper the first time.
- **Carveth’s Silence** allowed 3 cards a round and was the worst card of all (−2.7 to −6.5). It allows 4 now.
- **A fault the bot found:** a card that lets you choose from your hand and then draws can leave you choosing a card that is no longer there (a Doubt drawn in between throws a card away). In every new card the drawing comes first, and the checker refuses the other order.

## What was cut or never built

- Enemy cards that punish many or few cards played: four exist.
- "Shield for Shield", "Turn It Back", "Reopen", "Wait It Out", "Lean on the Haft" and others that expansion 1 had already cut for good reasons.
- A second new word for Nerve ("Wager"): one card has a wager, and one card needs no word.
- Traps that make an enemy card cost something, or that steal it: too much text for a card that lies on the table for rounds.
- Cards of two schools for pairs that no character begins with. The rule for the offer is ready for them.
- Eight more enemy cards that were only larger numbers.

# How to merge it

1. `engine-exp2.js` → `ADD` goes into `play/game/fight.js` before `const api = {`. It wraps `cost`, `play`, `hit`, `lose`, `endRound`, `nextRound`, and the playing of the enemy’s cards. The wrappers can later be folded into the functions they wrap. The other job has changed `fight.js` since this worktree was made (plans that grow with the rounds). The block was laid over that newer state as well, as it stood in the main checkout at the end of this job: all checks pass, and 238 fights against every enemy ran without a fault. The measurements are from the older state, in which enemies play fewer cards late in a fight. Forbidden and all that counts the enemy’s cards will be a little stronger in the newer one.
2. New fields for the list `ENGINE` in `design/cards/cards.js`: `FIELDS` in engine-exp2.js (`returns`, `spoil`, `trap`, `onRite`, `firm`, `schools`, `token`, `hush`, `bristle`).
3. The glossary: `KEYWORDS` (Return, Forbidden, Blessed, Trap, Pledge, Kept), and the longer lines for Wind-up and Spoil in `ALSO`.
4. The offer: `twoSchools()` in engine-exp2.js shows the two places in `run.js` (`inSchool` and the weight in `drawCards`). `gauntlet.js`, the shops, and the collection must be looked through for a bare `K.school ===`.
5. The face: `schoolMark` in `play/game/ui/kit.js` draws one symbol from `K.school`. For `K.schools` it draws two: rename the function to `schoolMark1` and add `const schoolMark = (K, t) => K.schools ? K.schools.map(s => schoolMark1(Object.assign({}, K, { school: s }), t)).join('') : schoolMark1(K, t);`. Tried, it is all that is needed.
6. The fight page needs a place for: Traps (with the Lasting cards), your own Wind-up with the Spoil number beside your Health, what is Forbidden this round (on the enemy’s side, on the card of that kind), a mark for blessings on a card, and open Pledges with their end. Engine events: `trap`, `return`, `forbidden`, `power` with `k: 'later'`, and the lists `F.prep`, `F.ban`, `F.pledges`, `c.blest`.
7. Enemy cards go into the pools and plans by hand, one row at a time, and then `tune-foes.js`.
8. The words "you begin with", tours, and the school pages (`plays`, `with`) need a sentence each for the second direction.
9. The pictures: one line for each card is in the tables and in `PIC` in cards-exp2.js.

# Found on the way

- A Held card that has been held keeps its count after it was played: `c.held` is never set back. Drawn again later in the same fight, Held Blow, Witch-Knot, Vigil, Wait for the Opening, and Pick Your Moment begin with the rounds of last time. If this is not intended, it is one line in `play`.
- Six cards of today are played in fewer than 10 of 100 cases: Offer It Up, His Problem Now, Use the Pain, Lay It Down, Back to the Wall, Shoulder It. Five of them ask for a Burden in the hand. They should lose the condition or be cut.
- Black Sky and other Rites are dead cards while a Rite stands (43 to 52 of 100 hands). Give It to the Stones helps. A better cure would be to let a new Rite release the one that stands.
- Caltrops (Foul) does what Forbidden does and could use the word.

# What is doubtful

- **The bot is a narrow judge.** It wins nearly every fight at level 5, in about three rounds, and is measured by the Health it loses. So it likes everything that lowers damage now, and undervalues everything that prepares, wins faster, or only matters in a long fight. The four kinds of new cards it dislikes are exactly these: Rites, cards that hold back, Bleed without Guard, and cards for the whole fight. A person should play them before anybody raises them further.
- **Bosses.** The long measurement has the bosses in it, but only 400 to 700 fights for a school, so its error is about 2 points. All new cards were also played against all 119 enemies to see that nothing breaks. The Verse Colern Left Out, The Same Again, and Out of Turn change a written plan, and a boss’s plan is a story. They should be tried by hand against each boss.
- **Together.** Every card was measured among 8 cards, not in a deck built around it. The combinations I looked at and find safe: Return with free cards (once each round, so no loop), One of Each twice in a round (a deck holds 2), The Tertane Straight in thin decks of free cards (a card played this round is never shuffled back in the same round, so no loop can run; the longest round I could make had 19 cards in a deck of 16 built for it, with or without the card). The one I would watch: Edmer’s Snares with The Deadfall upgraded, which comes back to the hand each time and stops one attack every round for 1 Effort.
- **Hex that grows with the enemy’s cards.** Hex on an enemy stays for the whole fight, so everything that adds Hex each round grows like a square. The Wheel at Skalm and Read Out in the Square together give 1 Hex for each card of the enemy, Calixene another one. With 4 cards a round that is 8 Hex a round from three cards. That is what a Crone dreams of, and perhaps too much against a boss with 5 cards in a round. If so, let each of them count only the first three cards of a round.
- **Heavy** is still a school of large numbers. Its Wind-ups play well for a person and did little for the bot.
- **Loft** got the smallest second direction on purpose. It is the strongest school already.
- **Text length.** Out of Turn, Call the Card, and Both Feet are long. If a card has to go for its text, these are first.

# What the designer should decide

1. **A Pledge you break** costs 3 Health and nothing more. Should it break the Oath as well? That would fit the word better and make every Pledge a danger to the deck. I think it would make people avoid them.
2. **Return costs 1 less.** Without it the word is weak, with it Quick gets free second attacks. It is one number in one place.
3. **Two-school cards at weight 3**: most runs see one or two. More would make the pair the main thing about a character.
4. **Carveth’s Silence** (four cards a round, for the whole run) and **The Ferryman’s Fare** (a card leaves the run). Are these prices you want in the game?
5. **The unwanted old cards** named above, about 20. This expansion does not touch them. I would rewrite the six that are never played before adding the new ones.
6. **Which enemies get the 12 cards**, and from which stage. The table proposes holders; the plans belong to the other job.
7. **Third school.** Should the page on which a third school is opened say which pairs it brings?
