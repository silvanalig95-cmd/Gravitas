# Enemies that keep up, and more to answer in a round

## Built: every enemy has a plan

Decided after play: against an enemy with 3 cards every round the fight was much better, more interesting, and more balanced. So no enemy of the
game draws from a deck any more, in the Journey and in the Gauntlet alike. Each of the 119 has a plan written by hand in
`design/cards/foe-scripts.js`, in the manner of Slay the Spire: a row of cards for each round, the rows in their order, others from half Health down.

- **2 or 3 cards a round**, 1 more from level 5 on, and later 1 more again (see below); more in the later stretches of the Gauntlet; 5 at most.
- **Hardly ever nothing but blows.** In 6642 rounds played by the test: 2.9 cards a round, an attack in 96%, Guard in 89%, an attack and something else in 90%.
- **The cards fit each other.** What an enemy lays on you in one round, it uses in another. Some rows answer you: many cards played in a round, coin in your purse, Health you lost.
- **The stronger the enemy, the rarer the cards.** Lords also play rare and legendary cards of your own schools.
- **Nothing is explained before the fight.** The sheet with the enemy's cards shows only what it has played. How it fights is told once you have met it.
- **Balanced by play.** `tune-foes.js` plays each enemy against real decks of four moments of a run and sets how much its attacks deal and how much Health it has. The aim is the share of
  your maximum Health a fight costs: an ordinary enemy 10%, 20%, 34% at levels 0, 3, 6; a gatekeeper 18%, 31%, 48%; a boss 26%, 41%, 58%. Level 10 has aims of its own (see below).
- **A broken enemy leaves its plan.** Once its Health is at its breaking point an enemy plays the rounds of its temper instead: one to three short rows of its own cards, no Wind-ups, written in `design/cards/tempers.js`.
  What it does is halved, and it tries to get away (`design/escape/ESCAPE.md`). Healed above the point, it goes back to its plan.
- A plan is checked by `play/game/plans.test.js`: the number of cards, the mix of a round, that each card exists and does something, that what grows is said, and that no round takes too much at once.

## Built: the second round of plans, in which a fight grows

What was asked: a strategy for each enemy with a beginning, a middle, and an end; a fight that gets harder the longer it lasts, above all against stronger enemies; as many
different cards as a plan needs; more cards a round as a run goes on, but never a round that simply kills; everything at the strength an enemy is meant to have.

### How a plan can grow

The grammar is written out at the top of `design/cards/foe-scripts.js`. What is new:

| Written | It means | What you see in that round |
|---|---|---|
| `+a`, `++a` in a row | a joins the row the second (third) time the enemy goes through its rounds, and stays | *From now on: stronger cards* |
| `a>b`, `a>b>c` in a row | a the first time, the stronger b the second time, c from the third time on | the same |
| `late: { from: 7, rows }` | from round 7 on the enemy plays other rounds, unless it is at half Health already | *From now on: other cards* |
| `rise: 7`, `rise: [6, 10]` | from that round on (from each of them) 1 card more a round, for the rest of the fight | *The enemy +1 card a round*, and a mark that stays: *The enemy plays 1 more card each round* |

- **Who grows.** Enemies of the first stage stand still. From the second stage on every ordinary enemy adds a card when its rounds begin again. Every stronger enemy does that, or changes its rounds late, or
  both. Lords have their second plan from half Health down as before, and 22 of 39 rise as well, three of these twice (the Year King, the Last Lord, the Hollow King).
- **A card can say it too.** War Cry, Help Comes, and the new *The King Wakes* need no grammar.
- Once you have met an enemy, the sentence about how it fights ends with what a long fight brings: “From round 7 of the fight on, the enemy plays 1 more card each round.”

### Cards a round over a run

`RULES.moreAt` and `RULES.stepCards` in `play/game/fight.js`. 2 or 3 cards as written, then by level:

| | first card more | second card more | by its level alone at most |
|---|---|---|---|
| ordinary | level 5 | level 10 | 4 |
| gatekeeper | level 5 | level 9 | 4 |
| lord | level 5 | level 8 | 5 |

- Why there: on the map, with every fight won, level 5 comes at about the 11th fight, level 8 at the 21st, and level 10 at the 27th; a lord is a level or two ahead of the others. So each step has some ten fights to itself, and lords take it first. The places come from this pace of a run; other levels were not played against each other.
- Why not earlier: with the same numbers a second step costs far more than a level does. At level 6 it takes an ordinary enemy from 38% to 52% of your Health, a gatekeeper from 53% to 69%, a lord from 66% to 79%.
- So it is paid for. From the second step on each attack deals less, set for each enemy by `tune-foes.js`, which now also plays level 10. The same plans at level 10, without the step (3 cards, the heavier attacks go on) and with it: an ordinary enemy costs 68% and 51%, a gatekeeper 84% and 77%, a lord 88% and 80%. The heaviest round of the fight falls from 20 to 15 damage, 22 to 19, and 23 to 20, and a fight lasts 1 to 2 rounds longer.
- The card that is added is no third blow: a round without an attack gets the attack, a round with two gets something else (`planMoreOf`).
- In the Gauntlet the stretch adds its cards on top, and 5 stays the most. The second step does not come there before stretch 7, where rounds are full already; it then adds nothing and takes nothing off the attacks (`planLevel`).

### The plans

Of 119 plans 100 are rewritten: every one from the second stage on, and six of the first stage, which needed little. A lord uses 9 to 15 different cards, 11.5 on average, a gatekeeper of the second stage 10; nothing limits the number any more. Nine cards were made for them:
*Dress the Ranks*, *Hemmed In*, and *Worn Down* for many enemies, *Given Back* (the One Who Wears Your Face), *The King Stirs* and *The King Wakes* (the Barrow-King), *They Get Up Again* (the Ashen Host),
*The River Comes In* (the Ferryman), and *The Three of Them* (the Standard-Bearer). They have prompts and no pictures yet. The idea of each lord stands in capitals behind its plan in `foe-scripts.js`; `foes.md` has every plan in words.

### The burst guard

`design/cards/burst.js` plays the first ten rounds of every enemy at each level from 0 to 12: left alone, brought below half Health, and struck the round before. The character has 20 Health, as the frailest has at the start (the Crone; the
others have 22 to 28), and Guard as an ordinary hand gives it: 12, from level 6 on 15, from level 10 on 18. Three things are refused: a round that takes 20 Health through that Guard; a blow announced the round before that takes 32; three attacks of 10 or more in one round.

- Of the old plans 399 of 1547 pairs of enemy and level broke the first rule (73 of 119 enemies), 11 the second, and 179 the third. None does now. `plans.test.js` checks it.
- `tune-foes.js` keeps to it: it lowers the attacks of an enemy at just the level where a round takes too much, and makes up for it with Health. `--guard` does only the first of these, in seconds.
- Announced blows of 13 enemies still take 20 to 29 at some level, the most from the Old Trade of the Captain Who Ploughs. You see them one round ahead.
- Not covered: rounds after the tenth, levels above 12, a character who has lost maximum Health, and one who begins the round wounded.

### The numbers

Share of your full Health a fight costs, and how often the plain bot dies, over all 119 enemies with 16 decks each (these are not the decks the tuner uses). 

| Health lost (bot dead), cards a round | level 0 | level 3 | level 6 | level 6, decks of the Journey | level 10, decks of the Journey |
|---|---|---|---|---|---|
| ordinary, before | 9% (0%), 2.1 | 17% (0%), 2.1 | 41% (10%), 3.1 | 61% (30%), 3.1 | 78% (59%), 3.1 |
| ordinary, now | 9% (0%), 2.1 | 18% (0%), 2.1 | 33% (5%), 3.1 | 52% (20%), 3.1 | 53% (25%), 4.0 |
| gatekeeper, before | 18% (0%), 2.2 | 31% (2%), 2.3 | 55% (19%), 3.3 | 77% (53%), 3.3 | 91% (81%), 3.2 |
| gatekeeper, now | 18% (1%), 2.2 | 30% (1%), 2.2 | 48% (13%), 3.2 | 72% (41%), 3.2 | 74% (51%), 4.0 |
| lord, before | 28% (5%), 2.3 | 39% (4%), 2.3 | 63% (31%), 3.3 | 85% (63%), 3.3 | 93% (86%), 3.3 |
| lord, now | 29% (6%), 2.3 | 42% (7%), 2.3 | 60% (26%), 3.4 | 84% (62%), 3.4 | 85% (70%), 4.3 |

The aim at levels 0, 3, and 6 is unchanged (10, 20, 34%; 18, 31, 48%; 26, 41, 58%). A single enemy was 4.6 points away from it on average and is 2.4 away now; more than 10 points off were 38 of 357, now 2.

**The aim at level 10 is a choice, and it was changed once.** There was none before. First the old line was carried on (51, 71, 83%), but with the same kind of deck level 10 then cost less than level 6. So it was raised until it costs no less:
64, 80, and 88% with the tuner's Journey decks, which are weaker than those above.

Whole runs of the bot, 40 each: 10.0 fights a Journey before and 11.8 now (give or take 1); stretch 2.5 of the Gauntlet before and 2.4 now. Neither is a clear difference. The bot does not come to level 8 in the Gauntlet, so there the second step is checked by rule and not by play.

**A fight dragged out on purpose.** A defensive deck (9 of 11 cards are Guard), the enemy cannot fall, and each round the best Guard is played. Health lost a round in rounds 1 to 4, 5 to 8, and 9 to 12:

| Health lost a round | level 0 | level 3 | level 6 | level 10 |
|---|---|---|---|---|
| ordinary, first stage, before | 0.6, 1.0, 2.0 | 0.6, 1.0, 1.8 | 0.8, 1.4, 2.3 | 0.8, 1.4, 2.7 |
| ordinary, first stage, now | 0.6, 1.1, 1.8 | 0.6, 1.0, 1.9 | 0.6, 0.8, 1.4 | 0.6, 0.9, 1.2 |
| ordinary, later, before | 0.8, 2.0, 3.6 | 0.9, 2.3, 3.1 | 0.8, 1.5, 5.0 | 1.6, 4.7, 6.8 |
| ordinary, later, now | 0.6, 1.2, 2.6 | 1.0, 1.8, 3.5 | 0.7, 1.4, 2.1 | 1.0, 2.1, 2.6 |
| gatekeeper, before | 0.7, 1.7, 3.0 | 0.8, 1.7, 3.6 | 0.7, 1.5, 2.3 | 1.7, 3.2, 5.8 |
| gatekeeper, now | 0.6, 1.7, 5.1 | 0.7, 1.7, 5.7 | 0.6, 1.5, 4.3 | 0.8, 2.2, 5.0 |
| lord, before | 0.9, 1.6, 2.5 | 0.8, 1.7, 2.8 | 1.0, 2.0, 3.1 | 1.8, 3.7, 6.9 |
| lord, now | 0.8, 2.0, 5.0 | 0.9, 2.1, 5.3 | 1.2, 2.1, 4.0 | 1.3, 2.9, 4.7 |

- **Up to level 6 waiting is dearer against gatekeepers and lords**, and it is rounds 9 to 12 that make it so. Twelve rounds behind Guard cost 26 to 32 Health against a gatekeeper (18 to 24 before) and 30 to 33 against a lord (20 to 24 before).
- **At level 10 it is cheaper than before**, against everybody: 32 and 36 Health against 43 and 50. The attacks were made lighter there.
- **Against ordinary enemies it is no dearer at any level**, though from the second stage on they add a card.
- **A second measure says less.** With the same fixed Guard every round, whatever the enemy does, rounds 9 to 12 are clearly heavier only for lords at levels 0 and 3 (17.9 and 14.2 Health a round, 14.9 and 11.4 before). At level 6 lords and gatekeepers take a little less than before (10.6 and 10.7, before 11.4 and 11.3), but they start lower, so the rise within the fight is steeper.

What you should not read into these numbers: the bot plays much worse than you do, and its decks hardly get better between level 6 and level 13, so at level 10 it dies more often than not against anything but an ordinary enemy.

### Open

- **Nothing here has been played by a person yet.** The numbers say what a fight costs, not whether the second time round feels like a new threat or like more of the same.
- **At the edge.** The Year King at level 10 kills the bot in 16 of 16 fights (15 before). The Revenant Knight at level 0 costs 41% where 28% is aimed at (35% before): his attacks and his Health already stand at the lowest the tuner allows. The rival Gwinoss costs 56% at level 6 where 48% is aimed at (38% before). The hunter Tervesse is too soft at level 3: 20% where 31% is aimed at.
- **A defensive deck at level 10** is hit less hard than before, although the enemy plays more cards: the attacks were made lighter to pay for them. If waiting turns out to be too safe late in a run, `rise` should come a round or two earlier there, or bring attacks first.
- **Health at a step.** Some enemies have less Health at level 5 than at level 4 (the older tuning did this too). At the second step the tuner may take a tenth at most.
- **The first stage** stands still by intent. If it is dull after a few runs, a `+` in the last row of an enemy is the smallest change.

## On trial: a round played card by card

Built as a switch, off by default: *Menu*, then *Rounds*. It holds from the next fight on, in the Journey and in the Gauntlet.

- You play a card, then the enemy plays its next one, from left to right. When you end the round, the enemy plays what it has left. The next card of the enemy is marked *Next*, and what it has played is dimmed.
- The enemy gains Guard only when it plays the card that gives it, not when the round begins.
- Nerve spent and a Rite released are no cards, and the enemy does not answer them.

What the bot's fights say (`tune-foes.js --look --exchange`, every enemy, 5 decks each; the share of your maximum Health a fight costs at levels 0, 3, 6):

| | you, then the enemy | card by card, the same numbers | card by card, as built |
|---|---|---|---|
| ordinary | 9, 22, 26% | 24, 40, 41% | 16, 30, 41% |
| gatekeeper | 20, 38, 49% | 32, 44, 45% | 21, 31, 45% |
| boss | 32, 49, 60% | 37, 58, 57% | 26, 44, 57% |

With the same numbers it is much harder early on: one card of Guard is all you have when the first blow comes. So the enemy's attacks deal 2 less up to level 3 and 1 less at levels 4 and 5 (`RULES.exchangeHit`).
Fights are about half a round to a round shorter, as the enemy's Guard comes later. The order of your cards matters more, and what matters less is a long turn: from the third or fourth card on the enemy has nothing
left to answer with. If the trial is kept, that is the next thing to settle (for example, the enemy's cards spread over your turn, or one more card for a long turn).

# Ideas from before the plans

Nothing here is decided, except where a line says "being built". The question behind them: a deck with a few good
rewards plays about seven cards a round, and the enemy still plays one or two. The numbers can be balanced and the fight feels one-sided
all the same. So an enemy has to grow in what it does, and the round needs more moments in which it answers.

## How an enemy grows

1. **More cards a round.** *Being built for The Gauntlet.* Lords and strong enemies play one card more from the second stretch, everyone
   from the third, and so on up to five. Health and damage grow more slowly in return.
2. **The Answer.** The enemy answers after every fifth card you play in a round: it draws one more card and shows it at once. A small
   counter beside its cards says how many of your cards are left until then. Playing much is still strong, and it is now a decision.
   Later enemies answer after four cards, or after three.
3. **What they learn.** Between two stretches of The Gauntlet you are shown three cards, and you choose which of them every enemy ahead
   adds to its deck. You draft for yourself and against yourself.
4. **Arms that can be broken.** An enemy carries one or two things you can see: a tower shield, a censer, a whip. Each gives it something
   every round, and each breaks when one of your blows is large enough. This gives a Heavy deck a purpose of its own.
5. **Company.** A second enemy steps in at round three or four, announced from round one. The strongest effect of all, and the dearest:
   the fight screen has room for one opponent.

## More to answer in a round

6. **Parry.** Spoil exists only on a Wind-up. Large ordinary attacks could carry it too: make the enemy lose enough Health this round,
   and the blow does not land. Attack becomes a way to defend.
7. **The order of blows.** The enemy's cards already land from left to right. A few of your cards could be laid *between* two of them:
   Guard that stands only for the second blow and is worth twice as much, or a strike before the third.
8. **It goes first.** Some enemies land one marked card before you play anything. The mark is shown the round before, so Guard kept back
   from last round has a use.
9. **It has seen this before.** An enemy that watches what you open with: open two rounds in a row with the same kind of card, and it
   prepares for that kind in the third. The one who ran and turns up again starts the fight already knowing it.

## What I would try first

The Answer (2) on lords and in The Gauntlet, then Parry (6), then What they learn (3). The first closes the gap in cards directly and
costs one counter on the screen. The second uses a rule every player already knows. The third exists only in The Gauntlet and gives that
mode a decision the journey does not have. Company (5) and The order of blows (7) are larger work, and worth it only if these are not enough.

What each needs before it is kept: a trial with the simulator for all characters, with a plain deck and with one that draws a lot, and
the share of rounds in which the player had more than one sensible play.
