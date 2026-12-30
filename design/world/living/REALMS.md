# A land at peace, the empty seat, and what realms do

Step 6 of the living land (`LIVING.md`, section 11, systems A and D): the design, the numbers, and what was measured. The rules are in `play/game/realms.js`, the words and every number in
`play/game/data/realms.js`, the screens in `play/game/ui/realms-view.js`, the check in `play/game/realms.test.js`. Where this file and the data differ, the data is right.

## The idea in five lines

- **A land comes to peace when its lord is beaten and three of its camps are empty.** The lord counts 2, each camp 1, and it is always there to read: "3 of 5".
- **The seat of a beaten lord is empty, and you say who gets the land:** its realm, a rival, its own folk, or nobody. Each answer is a rule for that land from then on, and moves the strength of the realms.
- **A realm is as strong as its lands and its troubles let it be,** from 1 to 6. A weak one pays bounties and gives up borders, a strong one sends wardens and asks tolls.
- **What a realm does follows from its own state and the day,** never from where you are. You hear of it in towns, or you see it on the road.
- **The one thing aimed at you is a price on your head,** at Favour −2, and it names the deed.

## A. A land at peace

| | |
|---|---|
| **It is reached** | At 5: the lord beaten 2, each camp or hold you emptied 1, up to 3. So it takes both. A camp that somebody holds again counts no more, once you know of it. One that a rival wanderer emptied, or whose enemy you paid to let you pass, never counted |
| **What it does** | Enemies are 2 levels weaker. Nobody attacks your camp. Services in its towns cost 20% less. Nobody asks a toll. Peaceful folk settle at the sites you empty (after 2 to 4 days, 65 in 100) |
| **What you get for it** | Favour +1 with its realm, Renown +1. The realm grows by 1 |
| **It lasts** | For the rest of the run. While a trouble makes the land harder, peace rests, and it comes back when the trouble ends |
| **It has none** | A hall that one enemy alone holds, and a land that nobody holds |

A lord and 3 camps do it, in any order. When the camps are done first, the sheet of the fight says that only its lord is left. (At first 5 camps without the lord did it as well. Then a land stood "at peace" on the map with a
living lord in its seat, and peace came to nearly everybody who fought near one town.) The number stands in the panel, above the map while you stand there, and on the sheet of each fight that moved it. An olive branch beside the name of a
land says that it is at peace.

**The land left alone** drifts by the rules of step 1 (an emptied site is taken by somebody else after a time). What is new: a land you leave to nobody drifts faster, and a weak realm loses its borders.

## B. The empty seat

The question comes when a lord has fallen, on a sheet of its own that cannot be closed (the bot comes to it in half of its runs). Which realm is the rival: the one it is at war with, else the nearest of its old
quarrels, else its nearest neighbour.

| | At once | From now on, in that land | Ahead | Strength |
|---|---|---|---|---|
| **To its realm** | Favour +2, and −1 with its rivals | Half the risk of a night in camp. Emptied sites stay empty. No toll. Services cost 20% more | It grows: more wardens, fewer bounties | It +1 |
| **To its rival** | 50, 70, or 90 coin by the grade of the land. Favour +1 with the rival, −2 with the owner | Emptied sites stay empty. No toll. Services cost 20% less. Its people are among your enemies | The border moves. At Favour −2 there is a price on you | Rival +1, owner −1 |
| **To its own folk** | Renown +2, Favour −1 with the owner | In its towns Health +10, once a day. A night in camp heals 3 more. Folk settle at emptied sites. No toll | The owner takes it back after 20 days, unless it is at peace by then | Owner −1 |
| **To nobody** | 20, 30, or 40 coin, and 1 of 3 pieces of gear | Its fights pay 50% more coin. A night in camp has 15% more risk. An emptied site is held again after 3 to 6 days. No peace | Another lord after 15 to 25 days, 2 levels stronger. Beat that one, and you are asked again | Owner −1 |

- The tile says every change of Favour before you take it, those with the rivals as well.
- Where the land is at peace already, nobody is not offered: there are three answers, and a tile says only what it adds to the peace.
- A land that belonged to nobody goes to the two nearest realms, for half the coin.
- A war that takes the land ends what you set. That is the only thing that does.
- **Room for the next step:** to hold the land yourself would be one more `id` in `SEAT` and `RULES`, in the place of the answer that fits least.

## C. How strong a realm is

5 with ten lands or more at the start, 4 with six or more, else 3. Then 1 less for each trouble on it (a war of its own, a failed harvest, a fever in a town of its own), 1 more or less for each land you gave or
took (2 less for the land its capital stands in), 1 more for each of its lands that came to peace. Never under 1 or over 6. The panel and the ledger show it as far as you know: a trouble you have not heard of is not counted there.

| | Bounty | Wardens | Else |
|---|---|---|---|
| **Weak** (1 or 2) | 55 in 100 | none | May give up a border land |
| **Steady** (3 or 4) | 35 | 35 | At 3 a border may still go, seldom |
| **Strong** (5 or 6) | 15 | 60 | Takes the border lands of a weak rival (from 4 on) |

The dice are thrown for each land every 16 days, and what comes of it lasts 13. A land at peace, or one whose seat you gave away, has neither.

## D. The five acts

| | What it is | What you can do |
|---|---|---|
| **A bounty** | 12, 16, or 20 coin and Favour +1 for whoever empties a camp by a day. Told in the towns of that land and beside it | Empty it in time, for the coin and for peace. Or leave it |
| **Wardens on the road** | They hold a site on a road and have driven off its enemy. A toll of 6, 9, or 12 coin, twice that at Favour −2 | **Pay.** Or **say your name** (Favour 1, or Renown 3 where they have heard of it): no toll, Health +8, Nerve +1. Or **ride with them**: a fight at a camp up to 3 days off, they deal 4 damage a round while you have half your Health, coin, Favour +1. Or **fight them**: Favour −1, and somebody may come after you. Or turn back, or go round |
| **Coin for a post** | A rival of the realm whose wardens stand there pays 14, 18, or 22 coin and Favour +1 to whoever breaks it | Serve one against the other |
| **A border given up** | A weak realm leaves a land on its border on a day that is named 10 to 14 days ahead. A strong rival takes it, or nobody does | Bring it to peace in time, and it stays. Or profit from what comes |
| **A price on you** | At Favour −2, for a deed that is named. In the lands of that realm somebody comes for it, one after the other, by the rules of `WAYS.md` | Pay a fine of 30 coin in its towns (Favour +1), stay out of its lands, or fight |

Musters and wars stay what they are in `troubles.js`. A war weakens both realms that wage it, and that is how the two hang together.

**When a land changes hands** (by your answer, by a border given up, or by a war), the borders on the map, the people among the enemies, tolls, Favour, and the ledger go by the new holder, from the day you know of it.

## E. What a run keeps

`S.map.realms`, made when first needed: the lands at peace, the answers over a seat, who holds what else, the acts you know of and what came of them, and the deeds with a price on them. All else follows from the seed, the
day, and the chronicle of the troubles. A run saved before loads without it, and `S.v` stays 5. The Gauntlet has none of it. The ledger's log takes a line for each thing you did or were told
(kind `d`), and `ledger.test.js` holds each line against what the run knows, with acts nobody told you of, borders that moved unheard, and troubles you do not know of.

## F. What was measured

**Measured last, with the rule as it is now** (its lord and 3 camps): 280 runs of the bot (10 characters, seeds 1 to 28) against the game before this step on the same seeds. The bot was also taught to go for the lord
of a land once 3 camps are empty and it is hale.

| | Before the step | Now | The same run, now less before |
|---|---|---|---|
| Lords beaten in a run | 0.26 | 0.56 | +0.30 ±0.04 |
| Fights | 11.2 | 10.6 | −0.5 ±0.4 |
| Coin at the end | 184 | 181 | −3 ±11 |
| Moves, median | | 30 | |

Peace came in 128 of the 280 runs (46%), in 14 of them to two lands or more, first on day 28 (median; a quarter by day 17, three quarters by day 40). An empty seat was asked about in 137 runs (49%). Of the 92 runs of 20 to 40
moves, 52 knew a peace and 54 an empty seat. So peace is rarer than it was and the question over a seat far more common: it is asked before the peace as a rule, so that nobody is among its answers.

**Measured before that, when 5 camps without the lord did it as well.** The rest of this section is from then; what it says of coin, wardens, bounties and the four answers holds, since those rules did not change.

420 runs of the bot (`sim.js`: 10 characters, 42 seeds) on the game before this step and after it, on the same seeds. ± is one standard error.

| | Before | After | The same run, after less before |
|---|---|---|---|
| Fights in a run | 12.2 (median 12) | 12.5 (median 12) | +0.3 ±0.4 |
| Lords beaten | 0.25 | 0.30 | +0.05 ±0.03 |
| Coin at the end | 194 (median 160) | 212 (median 169) | +18 ±10 |
| Moves, median | 38 | 41 | |
| Days, median | 61 | 63 | |
| Save, bytes | 20,750 | 21,180, of it 565 for the realms | +430 ±590 |

Coin is a little higher. It comes from bounties (286 paid in 420 runs) and from seats that were sold. Lords are within chance, or barely over it: a land at peace makes them 2 levels weaker.

**Peace.** 266 of 420 runs (63%) brought a land to peace, 69 of them two or more. The first came at move 22 (median; a quarter by move 12, three quarters by move 30), on day 33. A bot that passes by all of
this has it in 45% of its runs, one that sets its mind on the land it stands in and does not leave in 65%. At 6 instead of 5 (tried in an earlier round) it came about ten days later and in a seventh fewer runs, and the runs were no longer or shorter for it.

**What realms do.** In the 126 runs that lasted 20 to 40 moves, the bot learned of 2.9 acts in each run (none in 8 of the runs) and answered 0.8 (in 77 runs, mostly a bounty). Peace came in 67 of them, a seat was
empty in 17, and a land changed hands in 19. In all 420 runs: 250 changes of hands in 151 runs, 145 meetings with wardens (46 said their name, 48 rode, 28 paid, 11 fought and won, 12 turned back), a price on the bot 15 times.

**The empty seat.** 53 seats from played runs, each answer played on 4 times from the same state, until death:

| | Best for a long life | Fights after it | Coin gained after it |
|---|---|---|---|
| To its realm | 28% | 7.1 | 145 |
| To its rival | 27% | 7.3 | 213 |
| To its own folk | 35% | 7.1 | 144 |
| To nobody | 10%, or 31% of the 18 seats where it was offered | 7.8 | 244 |

No answer is ahead by more than chance. The rival pays most in 32 of the 53. Whoever is hurt loses by leaving the land to nobody (−1.8 ±1.1 fights), whoever is hale gains a little. Whoever has little Favour with the owner does best
with the folk, whoever has much can afford to sell. Before the numbers of `crown` were cut (its camps were safe) it was the best answer in nearly half of all seats.

**Sheets on a journey** (`count.js`): with 6 seeds 1.37 for each move by themselves (before: 1.32) and 1.08 after a click (1.14). With 18 seeds 1.26 (before: 1.34) and 1.04 (1.16). So the difference is chance: the seat and the wardens
together come once in about a hundred moves.

## G. What was left out, and why

- **A muster when a rival is weak.** That would be a second kind of war. Wars begin by the rules of `troubles.js`; a weak rival is answered by a border that moves.
- **Patrols that walk.** Wardens stand. A patrol that comes to you would be aimed at you, or would look like it.
- **A number for how a land drifts.** A second count beside "3 of 5" would be bookkeeping. A land left alone is seen in its sites, and in a border given up.
- **Taxes, tribute, a share of a land's coin.** That belongs to holdings.
- **Rulers who die.** Built afterwards as a step of its own: `DEATHS.md`.
- **A sheet when a land comes to peace.** It is a band on the sheet of the fight or of the answer. The question over a seat is the only new sheet that opens by itself, with the wardens you walk into.
- **Acts in a land whose seat you gave.** Your answer is the rule there, and a toll beside it would contradict it.

## H. Weak points, and questions for the designer

Weak points:

- **Pictures.** 9 are not painted (an empty seat, the wardens of 8 realms). Until then the seat shows the place of the lord, and the wardens show a figure of their realm.
- **Peace needs its lord,** and a lord is a hard fight. Whoever never dares one never sees a land at peace, nor the question over a seat.
- **Wardens are met in about one run in three.** They stand where the dice of the realm put them, and that is mostly somewhere else.
- **A price on you is rare for the bot,** because it never makes an enemy of a realm on purpose. The rule is tested, how it feels for a person is not known.
- **The bot hardly ever leaves a land to nobody.** That another lord comes was played 3 times in 420 runs, and otherwise only by the test.
- **A ruler whose capital stands in a land you sold** rules on for 12 days, and then lives or dies of it, 1 in 2 (`DEATHS.md`). Whoever lives goes on ruling, and nobody says from where.
- **A border given up** is mostly read about: 37 were told in 420 runs, and seldom could anything be done about it in time.

Questions:

1. Settled: peace needs the lord beaten and 3 camps emptied (it was 5 of anything).
2. Settled on 30 December: to sell the land to the rival may stay the best-paid answer, at 2 Favour.
3. A land left to nobody gets another lord after 15 to 25 days. May the new lord be somebody who ran from you?
4. Musters stay with the wars of `troubles.js`. Should a weak realm be attacked more often there?
5. Answered in part by `DEATHS.md`: 12 days after a realm has lost the land of its capital its ruler dies of it, 1 in 2, and the answers over the seat say so beforehand. The other half stays open: a ruler who lives has no new seat yet.
