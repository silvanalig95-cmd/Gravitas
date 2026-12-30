# Gravitas — the Gauntlet

What was proposed after it, which part of that is built (round 1), and what could come next: `NEXT.md`.

The second way to play. Fight after fight, with things between them, and no map: the next thing happens by itself. You build your deck and your
character while you fight, it gets harder until you die, and a longer run scores more. The way to play with the map is called the Journey.

The rules are in `play/game/gauntlet.js`, a driver over `run.js`: whenever no sheet and no fight is open, `Gauntlet.step(S)` lays the next step.
All numbers stand in one table at the top of that file (`RULES`). Which cards are offered, and in which ways, is in `play/game/draft.js` and `play/game/data/kin.js`. The screens are in `play/game/ui/gauntlet-view.js` and `.css`, the checks and the
bot in `play/game/gauntlet.test.js`.

## The stretch

- A run is an endless chain of **stretches**. A stretch is set in one kind of place, which gives its picture, its enemies, its lord, and the
  events that fit it. It has 7 to 9 steps and ends with the fight against its lord.
- The first stretch of a run is always a common one. From the second on, about half of them have a **shape** of their own (below).
- A common stretch: step 1 is a fight, the last step is the lord, and the step before the lord is a camp. Between them stand 3 or 4 more fights, exactly one of
  them against a stronger enemy (not before step 3), and 2 or 3 steps of what the road brings.
- Never three fights in a row, and never two steps in a row without a fight; only the camp may follow one. 31 orders of a common stretch keep these rules. One is
  drawn for each stretch, never the same twice in a row.
- **What the road brings stays hidden** until you get there: the strip shows a question mark. It is a market, one keeper by the road, three doors,
  an event, or a job. You cannot count on a market, on an upgrade, or on the removal of a card. Only after two stretches without any
  seller does the next one hold one.
- You see from the start: which steps are fights, the enemy of the next fight, and the lord by name.
- **Places.** Stretches 1 and 2: heath and ferry, and the places that fit at any time (market town, pilgrim road, old road, standing stones).
  Stretches 3 and 4: garrison, fallen hall, battlefield and mine, and those that fit at any time. From stretch 5: ice road, catacomb, and all but
  the early ones. A place that belongs to the time is twice as likely. Never the same place twice in a row, nor one of the last two where there is a choice.
- **Lords.** The hardest lord of stretch 1 has stage 2, of stretches 2 and 3 stage 3. No lord comes again before every lord that fits has been met as often.
- What a stretch holds is drawn from the seed of the run and the number of the stretch, so the same seed deals the same chain, whatever you do. Four things
  follow what you do: the enemy or lord you passed by, the hardship and prize of a stake, and the cards you are offered.

### Shapes of a stretch (`SHAPES`)

The name stands in the strip at the top and on the sheet that begins the stretch, with its rule. No shape comes twice in a row.

| Shape | From stretch | Rule | Steps |
|---|---|---|---|
| **The Hunt** | 2 | The lord meets you early and leaves after 3 rounds. The Health the lord loses there stays lost until the end (never more than 70% of it, and the lord never begins broken). On the Hunt no lord breaks. One who falls there is beaten: the stretch is over and pays as at its end | 8 |
| **The Siege** | 2 | Fight after fight. The camp lies in the middle, not on the night before the lord | 7 |
| **The Night March** | 2 | No camp, and nobody who sells. After each fight a short rest: heal a fifth of your maximum Health, or upgrade a card (once on the march), or march on. Each rest you use gives the lord 5 Guard and 3 more for each stretch at the start of the last fight | 9 |
| **Two Lords** | 2 | You choose which of two lords stands at the end. The other comes back two stretches later or more, 1 level higher | 8 or 9 |
| **The Empty Land** | 3 | Stronger enemies only, three of them, with much road between them. Each pays both cards and gear | 8 |

### Two ways on

One ordinary fight of most stretches, or two, is a choice of two enemies on one sheet, with what each of them pays. The two never pay the same. The one you pass by
comes back in the place of an ordinary fight two steps on or later, or in the next stretch (always there, if you passed it by in the first): 1 level higher, and it pays twice as much (double coin; 2 of 4 cards; 2 of 3 pieces of gear;
2 upgrades; or half your maximum Health). Never the first fight of a run.

### Raise the stake

At 4 in 10 of the fights (from the fourth step of the run on, never at a choice of two) you may take on a hardship for a prize. Both are named before you decide.

- **Hardships**: 1 card less each round · 4 cards a round at most · the enemy starts with Guard · the enemy has about a seventh more Health · the enemy is 1 level higher · the enemy plays 1
  more card · a Dread in your deck · no healing until your next win. The game looks at your deck, and those it would mind come three times as often.
- **Prizes** by how many raised stakes you have won in a row: first a quarter of your Health, 2 maximum Health, a random upgrade, coin, or Nerve; then an upgrade or a removal of your choice, 3 maximum Health, or more coin; then a removal, an upgrade, or
  1 of 3 cards, Uncommon or better; from the fourth on gear, 1 of 3 cards, Rare or better, 4 maximum Health, or a removal and an upgrade.
- If you fight without raising it, or do not win, the row begins anew.

## Enemies

- They come from the pools of the place, as on the map. No enemy stands in a stretch twice, and an event of the stretch never leads to one of
  its enemies. An enemy you have not met comes before one you have. In stretch 1 the first two steps hold enemies of stage 1, the rest at most stage 2.
- The fallen hall has one enemy of its own, the Revenant Knight. He is its lord, and the others come from the old road and the battlefield.
- **Level.** Every fight adds 3 points, a beaten lord 8. 20 points raise all enemies by 1 level (on the map it is 12). A stronger enemy and a lord are 1
  level above the others. A fight you yielded adds its points too: else yielding would be the way to a weak lord.
- **Conditions** lie on a quarter of the ordinary fights in stretches 3 and 4, and from stretch 5 on 60% of them and 35% of the stronger ones. Never on a lord.

### More cards each round

Every enemy has a plan written by hand (`design/cards/foe-scripts.js`): 2 or 3 cards each round, from level 5 on one more, and a second one from level 8
(a lord), 9 (a stronger enemy), or 10 (the others). In the later stretches the Gauntlet adds to it:

| Stretch | 1 | 2 | 3 | 4 | 5 | 6 | 7 and later |
|---|---|---|---|---|---|---|---|
| An enemy | 0 | 0 | 0 | 1 | 1 | 1 | 2 |
| A stronger enemy | 0 | 0 | 1 | 1 | 1 | 2 | 2 |
| A lord | 0 | 0 | 1 | 1 | 2 | 2 | 2 |

- What is added comes from the last row of the enemy's plan, and turns a round into a better one: a round of blows gets Guard or a curse first, a round without a blow gets a blow.
- A round holds 5 cards at most. Each attack deals 1 less damage for 1 card more, and 2 less for 2 cards more.
- The two scales do not pile up. The second step by level does not come before stretch 7, where the stretch already adds 2 cards and a round is full. There it adds nothing, so it
  takes nothing off the attacks either (`planLevel` in `play/game/fight.js`).
- Nothing says in advance how many cards an enemy plays each round (the designer, 30 December). The sheet that announces a fight does not say how the enemy fights, unless you
  have met this enemy before.

## What a fight pays

Coin always, and then one of these, drawn for each fight when the stretch is dealt and shown on the sheet before the fight:

| | Cards | A full purse | Gear (1 of 2) | A lesson (a random card is upgraded) | A salve (a quarter of your Health) |
|---|---|---|---|---|---|
| A fight, of 9.8 | 4 | 2.4 | .8 | 1 | 1.6 |

- A stronger enemy pays cards (3.5), gear (4), or both (1.2). A lord pays cards, gear, coin, and a trophy.
- Two fights in a row may go without a card, a third may not.
- Coin is 38% of what the map pays for an ordinary enemy, 50% for a stronger one, 60% for a lord.
- A trophy comes with 30% of the ordinary fights and 60% of the stronger ones.
- No lord opens a new school. Cards of every school can come instead.

### The draft (`draft.js`, `data/kin.js`)

- **Every school.** An offer draws from your own schools (1 each), the common cards (.6), and every other school (.12 before you hold a card of it, rising to 1 with the third card). At the start of a run about half of what is offered is of your own schools, 1 in 8 common, and a good third of others. So the
  offers follow what you take. A card of two schools comes only if both are yours, or stand in your deck with 2 cards each.
- **A card that needs something does not come alone.** `data/kin.js` names 21 things a deck can rest on (Bleed, Hex, Companions, Heavy cards, Litany, Oaths, Rites, and so on), which cards
  bring each of them, and which are worth nothing without it. Such a card of another school is offered alone only once your deck brings enough of what it needs. `node play/game/data/check-kin.js`
  checks that every card has been looked at; a new card is added there.
- **Oath and Foul never meet**, here and on the map: whoever has an Oath in the deck, or the Sworn Sword as a school, is offered no Foul card or school, and the reverse (`clashes` in `run.js`).
- **Three ways to lay out cards**, shown before the fight. The special ones never come twice in a row, and not with the first cards of a run or at a lord.

| Way | How often | What happens |
|---|---|---|
| 1 of 3 cards | 5 | As before |
| Three sets | 2.4 | 3 sets of 2 cards that belong together, one that brings something and one that uses it. You take a whole set, or nothing. One of the three always holds a card of your own schools |
| Three piles | 1.6 | 3 piles, 1 card in each at first. You look at one after another and take all of it, or leave it: then it grows by 1 card (5 at most). If you leave all three, you may take 1 card nobody has seen, a grade better on average. What you left lies there again the next time |

- What a set or a pile gives more than 1 card is a **debt** (1 for a set, .6 for each card more in a pile). Once it reaches 1, the next fight that would pay cards pays coin.
  So a stretch brings about as many cards as before.

### An enemy you let go

An enemy that has broken can be let go, as on the map (`design/escape/ESCAPE.md`). It then pays no coin and leaves no trophy, and gives one of these, by who it is. The button says which.

| On the map | Here |
|---|---|
| Sites near you are shown | The hidden steps of the stretch are shown, and how its lord fights. One that bargains also shows the next stretch |
| Favour with its realm | The same as sites; where nothing is hidden, a rest |
| A piece of gear (one that bargains: 1 of 2) | The same |
| 1 Renown | A random card of your deck is upgraded |
| A rest: a fifth of your maximum Health, and 1 Nerve | The same |

The job *Nobody Walks Away* is kept only by slaying the enemy. *Alive, If You Can* is kept if the enemy gets away or you let it go.

## Between the fights

Health does not come back by itself.

- **After a lord** you heal a quarter of your maximum Health and regain all your Nerve. The sheet that begins the next stretch shows it.
- **The camp**, the night before the lord. Rest is always there: heal 30% of your maximum Health and regain 1 Nerve. Beside it stand 2 of 7 other things, drawn
  for each stretch: upgrade a card, remove a card or a Burden, upgrade two random cards for a fifth of your Health,
  trade a card for 1 of 3 others, sell a card, throw dice for coin, or eat well (2 more maximum Health). So
  neither an upgrade nor a removal is certain. If you do not choose a card after all, the night is still yours.
- **Everybody you pay is a person.** The 49 keepers of the map (`design/world/living/KEEPERS.md`) stand here too, each with their own offers, temper and payment. What
  belongs to the map (news, Favour, errands) is replaced for each of them in `data/road.js`. Where the map's keeper asks for fresh news, the
  same person asks for Nerve here. The Mess Sergeant tells you how the lord of the stretch fights; the Chapman and the Bath-Keeper show you its hidden steps. Nobody comes again within five meetings, and who knows you asks 10% less.
  <!-- EXPANSION 3K (added lines) --> Of the 24 newer tempers, 18 are met here: those that need a map, a realm, Renown or somebody after you are not dealt, a Crooked keeper stands only by the road alone, and
  whoever has to sell Health never has a temper that could keep you from it.
- **The market** has 2 or 3 stands side by side, each with its keeper and 2 to 4 offers. A trader stands there in 85% of all markets, a healer in 60%, and one who
  works on your deck in 70%.
- **A keeper by the road** is one person alone, with the whole of their menu.
- **You can count on being healed.** Two stretches never pass without somebody who sells Health for coin (`RULES.sick`). Who it is, what it costs, and what else they
  want differ.
- **Prices** rise by a fifth with each stretch, to double at most. In a fifth of all places they are a quarter lower, and in a third of them a third higher; the sheet says so.
  Every upgrade and every removal you buy makes the next of its kind cost 9 coin more, for the whole run.
- **Three doors** and **events** as on the map. An event fits the place, and none comes twice in a run.
- **A job** comes from a person: 16 people hand them out (table below). Each has their own three kinds of job and their own two ways to pay. They offer two jobs, and you may walk
  on. Thirteen kinds: win the next fight in few rounds, or without losing much Health, or with coin at stake; slay the enemy, or let it live; fight one that is 2 levels
  higher, or that plays 1 card more; win, but not before a given round; win with no more than 3 cards played a round; win while your first attack each round costs you 2 Health; carry a sealed box with a Doubt in it to the lord; take
  money now and pay back more; beat the lord in few rounds. They pay coin, a card, gear, an upgrade, a removal, Health, or maximum Health. Whoever you let down never
  asks again; whoever you kept your word to pays 25% more coin. What you have promised stands in the strip at the top and on the sheet of the fight it is about.
- **A promise is a payment here too.** Some keepers take one instead of coin: it is a job for the next fight, and if it is broken, Guilt goes into your deck.
- Gear that does something only on the map is not offered (`Run.D.mapOnly`, 8 pieces). The laws of the lands do not hold here: a stretch has conditions in their place.

### Who hands out jobs (16)

| Person | Line | Kinds of job | Pays with |
|---|---|---|---|
| **The Carter** | He had a brother until Tuesday. He is not asking for money back. | slay, lord, harder | coin, gear |
| **The Steward** | He writes down what you promise, and the hour you promised it. | quick, lord, hold | coin, card |
| **The Dicer** | A purse in each hand. She asks which of them you are. | stake, bound, quick | coin |
| **The Lender** | He is not worried about the money. He knows where you are going. | loan, stake, box | coin |
| **The Carrier** | The lid is nailed down. He would rather you did not put your ear to it. | box, quick, loan | coin, gear |
| **The Goatherd** | Her son took the lord’s coat in the spring. She wants the boy. They can keep the coat. | spare, hold, penance | heal, remove |
| **The Friar** | He does not ask what you have done. He asks how much of it you can carry. | penance, spare, box | remove, max |
| **The Captain** | He needs the road open by morning, and has eleven men left to open it with. | harder, crowd, quick | gear, coin |
| **The Fencing-Mistress** | She watches your feet the whole time you talk. | bound, whole, quick | upgrade, card |
| **The Anatomist** | He pays for them whole. He is particular about the hands. | slay, whole, hold | max, heal |
| **The Singer** | She needs an ending, and she has seen how the others went. | lord, crowd, bound | card, coin |
| **The Envoy** | A seal, a clean collar, and nobody with him who can fight. | lord, spare, whole | gear, coin |
| **The Snarer** | She can show you where to stand. What you do there is your own affair. | hold, bound, slay | card, heal |
| **The Bannerman** | He has carried one flag for thirty years, and can no longer make it out. | crowd, harder, lord | upgrade, gear |
| **The Hangman** | He is paid by the head as well. He would rather you did this one. | slay, lord, penance | remove, coin |
| **The Bell-Ringer** | When she rings, they come. She means to ring once more and go home. | hold, whole, crowd | heal, remove |

## Not built yet

Rounds 2 and 3 of `NEXT.md`, and the further decisions listed there.

The nine rivals of the map (`design/world/living/WANDERERS.md`) may stand here as gatekeepers. Approved on 30 December, to be built once the designer has
judged the mode as it is, so that one thing changes at a time.

## The end

There is no end but death. The last screen says how many stretches you reached, how many lords you beat, and how many fights you won. The reckoning:
25 for a lord, 4 for a fight won, and 1 for every 10 coin earned.

A run saved before the shapes came goes on: it is given what it lacks when it is loaded.

The run is saved after every step in a slot of its own, so a Journey and a Gauntlet can both be kept.

## What was tuned, and why

Played by hand, the first version was too streamlined and too easy: too many cards and upgrades, too much coin, all of it at fixed places, and from the third stretch on
a deck that crushed everything. So the round of changes above does four things.

- **Fewer cards, less coin.** Measured with a bot that buys (12 runs for each character):

| After stretch | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| Cards in the deck, before | 16.4 | 23.0 | 28.1 | 31.6 | 34.4 | 37.3 |
| Cards in the deck, now | 15.2 | 19.7 | 23.4 | 25.9 | 27.8 | 30.4 |
| Coin earned in the stretch, before | 87 | 112 | 146 | 163 | 229 | 206 |
| Coin earned in the stretch, now | 58 | 72 | 92 | 100 | 129 | 148 |

- **Nothing certain.** Markets, upgrades, and removals come when they come, prices differ, and what you buy often grows dearer.
- **Enemies with a plan.** See `design/cards/next/ENEMIES-AND-ROUND.md`. An enemy without a deck once stayed at 2 cards for ever; now everyone grows.
- **More to decide.** Jobs, keepers by the road, and seven nights.

### Round 1 of `NEXT.md` (30 December)

Shapes, two ways on, the stake, and cards of every school were not to make a run longer or shorter, richer or poorer, only less alike. Measured with the plain bot of `sim.js`, which plays each round sensibly
and builds its deck without a plan: 40 runs for each of the ten characters (`node play/game/gauntlet.test.js --runs 40 --jobs 2`). It fights the weaker of two enemies, raises the stake while it has more than 70% of its
Health (85% before a stronger enemy or a lord), and rests on a Night March when it is low.

| All ten characters | Before | Now |
|---|---|---|
| Median stretch a run ends in (middle half) | 3 (2 to 3) | 3 (2 to 4) |
| Past stretch 1, 2, 4 | 85%, 61%, 9% | 81%, 65%, 9% |
| Health before a lord | 83% | 80% |
| Cards in the deck at the end, fights, score | 23, 13.5, 106 | 23, 13.7, 109 |
| Coin earned in a run | 98 | 113 |
| Cards added to the deck that come from a school the character did not begin with | none | 44% |
| Different pairs of main schools among 14 runs of a character (those past stretch 2) | 1.6 | 5.3 |

"Before" is the state with the rules for a broken enemy (`design/escape/ESCAPE.md`) and without this round. Differences of 3 points in the shares or 4 in the score are within what chance does over 400 runs.

- **The stake.** At first it was a bad deal: who never raised scored 103, who raised while hale 98, who always raised 91. So two hardships are lighter, the first prizes are better, and a free upgrade after a fight is a little rarer.
  Now raising while hale and never raising end the same (109 and 109), and always raising a little lower (103 against 106, measured before the rules for a broken enemy came in). A bot that raises only where its deck does not mind the hardship raises 0.4 times a run and ends the same as well (110). So for the bots the stake is an even trade. What it is worth to a player who builds towards the prizes is open.
- **Two ways on.** Always taking the weaker enemy or always the one with more coin ends about the same (101 and 96, measured before the same change).
- **The first stretch.** An enemy you passed by there comes back in the second stretch and not at once: 1 level more was too much for a starting deck. The first stretch is still a little deadlier than before.

```
character     stretch: median  middle half  furthest  past 1st  past 2nd  past 4th  before lords  deck  level  fights  score
sworn         3                1 to 3       5         70%       57%       3%        80%           22    1.4    11.5    85
sellsword     3                3 to 4       10        90%       80%       13%       81%           26    2.5    16.3    135
penitent      2                1 to 3       7         68%       33%       3%        75%           19    1.2    9.4     68
huntsman      3                2 to 3       6         83%       68%       5%        81%           24    1.9    13.4    105
executioner   3                3 to 4       9         98%       95%       18%       84%           27    2.9    18.2    152
crone         2                2 to 3       6         78%       43%       5%        71%           21    1.4    10.5    82
sergeant      3                3 to 5       8         93%       83%       25%       84%           27    2.9    18.3    154
deserter      3                2 to 4       6         85%       70%       8%        80%           24    2.0    13.9    110
boundswalker  3                3 to 4       6         95%       85%       13%       81%           26    2.5    16.6    137
stonekeeper   1                1 to 3       4         50%       35%       0%        79%           19    0.9    8.8     61
reliccarver   2                1 to 3       8         68%       38%       5%        77%           20    1.4    10.8    82
all           3                2 to 4       10        81%       65%       9%        80%           23    2.0    13.7    109
Runs that end in stretch: 1: 77, 2: 64, 3: 151, 4: 72, 5: 17, 6: 10, 7: 5, 8: 2, 9: 1, 10: 1
Health before the lord of stretch 1: 84% of the maximum on average, a quarter of the runs below 75% (365 runs)
Health before the lord of stretch 2: 79% of the maximum on average, a quarter of the runs below 70% (283 runs)
Health before the lord of stretch 3: 77% of the maximum on average, a quarter of the runs below 64% (168 runs)
Health before the lord of stretch 4: 76% of the maximum on average, a quarter of the runs below 62% (54 runs)
Where they die: lord 163, elite 136, fight 89, hunt 8, doors 4
At the camp: Rest 351, Shed 146, Hone 101
Gained in stretch 1, 2, 3, 4 by those who lived through it: cards 4.7, 4.4, 3.8, 3.1; upgrades 0.8, 1.4, 1.7, 1.7; removals 0.7, 0.7, 0.7, 0.5; coin 30.9, 48.8, 62.5, 57.3
plain  805 stretches   ended here 29%   those who came through: Health 81%, cards 4.5, upgrades 1.2, removals 0.7, coin 43.4
hunt   57 stretches    ended here 46%   those who came through: Health 87%, cards 3.5, upgrades 0.9, removals 0.6, coin 41.7
siege  90 stretches    ended here 44%   those who came through: Health 71%, cards 4.4, upgrades 0.8, removals 0.9, coin 56.2
night  88 stretches    ended here 34%   those who came through: Health 70%, cards 3.3, upgrades 1.7, removals 0.1, coin 49.6
two    72 stretches    ended here 56%   those who came through: Health 79%, cards 4.0, upgrades 1.0, removals 1.0, coin 59.8
empty  49 stretches    ended here 69%   those who came through: Health 81%, cards 3.3, upgrades 0.8, removals 0.7, coin 71.3
The stake: offered 2.8 times a run, raised 1.5 times
At the markets of a run: healing 0.6, a removal 0.5, an upgrade 0.4, a gear 0.4, a follower 0.3, a card 0.2, other 0.1; 37 coin spent of 113 earned, 64 left at death
```

The row of The Relic-Carver was measured later than the others, with the enemies, cards, and gear of The Unburied in the game (40 runs, `--hero reliccarver`). He is not in the row "all".
