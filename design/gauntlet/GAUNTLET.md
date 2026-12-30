# Gravitas — the Gauntlet

What could come next, as a proposal: `NEXT.md`.

The second way to play. Fight after fight, with things between them, and no map: the next thing happens by itself. You build your deck and your
character while you fight, it gets harder until you die, and a longer run scores more. The way to play with the map is called the Journey.

The rules are in `play/game/gauntlet.js`, a driver over `run.js`: whenever no sheet and no fight is open, `Gauntlet.step(S)` lays the next step.
All numbers stand in one table at the top of that file (`RULES`). The screens are in `play/game/ui/gauntlet-view.js` and `.css`, the checks and the
bot in `play/game/gauntlet.test.js`.

## The stretch

- A run is an endless chain of **stretches**. A stretch is set in one kind of place, which gives its picture, its enemies, its lord, and the
  events that fit it. It has 8 or 9 steps and ends with the fight against its lord.
- Step 1 is a fight, the last step is the lord, and the step before the lord is a camp. Between them stand 3 or 4 more fights, exactly one of
  them against a stronger enemy (not before step 3), and 2 or 3 steps of what the road brings.
- Never three fights in a row, and never two steps in a row without a fight; only the camp may follow one. 31 orders keep these rules. One is
  drawn for each stretch, never the same twice in a row.
- **What the road brings stays hidden** until you get there: the strip shows a question mark. It is a market, one keeper by the road, three doors,
  an event, or a job. You cannot count on a market, on an upgrade, or on the removal of a card. Only after two stretches without any
  seller does the next one hold one.
- You see from the start: which steps are fights, the enemy of the next fight, and the lord by name.
- **Places.** Stretches 1 and 2: heath and ferry, and the places that fit at any time (market town, pilgrim road, old road, standing stones).
  Stretches 3 and 4: garrison, fallen hall, battlefield and mine, and those that fit at any time. From stretch 5: ice road, catacomb, and all but
  the early ones. A place that belongs to the time is twice as likely. Never the same place twice in a row, nor one of the last two where there is a choice.
- **Lords.** The hardest lord of stretch 1 has stage 2, of stretches 2 and 3 stage 3. No lord comes again before every lord that fits has been met as often.
- What a stretch holds is drawn from the seed of the run and the number of the stretch, so the same seed deals the same chain, whatever you do.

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

| | Cards (1 of 3) | A full purse | Gear (1 of 2) | A lesson (a random card is upgraded) | A salve (a quarter of your Health) |
|---|---|---|---|---|---|
| A fight, of 11.1 | 4 | 2.5 | .8 | 1.4 | 1.4 |

- A stronger enemy pays cards (3.5), gear (4), or both (1.2). A lord pays cards, gear, coin, and a trophy.
- Two fights in a row may go without a card, a third may not.
- Coin is 38% of what the map pays for an ordinary enemy, 50% for a stronger one, 60% for a lord.
- A trophy comes with 30% of the ordinary fights and 60% of the stronger ones.
- The third lord opens a new school, and then every sixth lord does (6, 12, and so on), as on the map.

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

The nine rivals of the map (`design/world/living/WANDERERS.md`) may stand here as gatekeepers. Approved on 30 December, to be built once the designer has
judged the mode as it is, so that one thing changes at a time.

## The end

There is no end but death. The last screen says how many stretches you reached, how many lords you beat, and how many fights you won. The reckoning:
25 for a lord, 4 for a fight won, and 1 for every 10 coin earned.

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

The plain bot of `sim.js` (`node play/game/gauntlet.test.js --runs 16`), which plays each round sensibly and builds its deck without a plan. Before this round 98% of its runs got past
stretch 1, 72% past stretch 2, and 15% past stretch 4.

```
character     stretch: median  middle half  furthest  past 1st  past 2nd  past 4th  before lords  deck  level  fights  score
sworn         2                1 to 4       7         69%       50%       13%       77%           23    1.8    12.5    106
sellsword     3                3 to 4       5         94%       75%       6%        80%           24    2.2    15.1    129
penitent      1                1 to 3       4         50%       38%       0%        64%           18    0.9    8.3     62
huntsman      2                1 to 3       5         69%       50%       6%        78%           21    1.5    11.9    96
executioner   3                3 to 5       6         94%       94%       31%       83%           27    2.8    18.1    164
crone         2                2 to 3       4         75%       38%       0%        75%           21    1.4    10.1    82
sergeant      3                3 to 4       5         100%      81%       6%        76%           25    2.3    15.8    136
deserter      2                2 to 4       5         81%       38%       13%       74%           22    1.6    12.3    101
boundswalker  3                2 to 4       6         94%       69%       13%       77%           24    2.3    15.3    131
stonekeeper   3                2 to 3       4         75%       56%       0%        81%           21    1.5    11.1    91
all           3                2 to 3       7         80%       59%       9%        77%           23    1.8    13.1    110
Runs that end in stretch: 1: 32, 2: 34, 3: 55, 4: 25, 5: 11, 6: 2, 7: 1
Health before the lord of stretch 1: 79% of the maximum on average, a quarter of the runs below 70% (143 runs)
Health before the lord of stretch 2: 80% of the maximum on average, a quarter of the runs below 72% (111 runs)
Health before the lord of stretch 3: 71% of the maximum on average, a quarter of the runs below 54% (60 runs)
Health before the lord of stretch 4: 73% of the maximum on average, a quarter of the runs below 55% (22 runs)
Where they die: lord 63, fight 49, elite 48
Who kills: sergeant 11, revenant-knight 10, oathbreaker 9, drunkknight 8, siege-wright 7, preacher 5, reavers 5, captain 5, hedgeknight 5, crossbowmen 4, crows 4, resurrection 4, pitfighter 4, plaguecart 4
At the camp: Rest 198, Shed 60, Hone 35
At the markets of a run: healing 1.0, a follower 0.8, a removal 0.8, a gear 0.7, an upgrade 0.4, other 0.2, a card 0.2; 79 coin spent of 185 earned, 97 left at death
```
