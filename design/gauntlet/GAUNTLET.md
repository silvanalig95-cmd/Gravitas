# Gravitas — the Gauntlet

The second way to play. Fight after fight, with things between them, and no map: the next thing happens by itself. You build your deck and your
character while you fight, it gets harder until you die, and a longer run scores more. The way to play with the map is called the Journey.

The rules are in `play/game/gauntlet.js`, a driver over `run.js`: whenever no sheet and no fight is open, `Gauntlet.step(S)` lays the next step.
All numbers stand in one table at the top of that file (`RULES`). The screens are in `play/game/ui/gauntlet-view.js` and `.css`, the checks and the
bot in `play/game/gauntlet.test.js`.

## The stretch

- A run is an endless chain of **stretches**. A stretch is set in one kind of place, which gives its picture, its enemies, its lord, and the
  events that fit it. It has 8 or 9 steps and ends with the fight against its lord. The first stretch always has 8.
- Step 1 is a fight, the last step is the lord, and the step before the lord is a camp. Between them stand 3 or 4 more fights, exactly one of
  them against a stronger enemy (not before step 3), 1 market (not before step 4, because there is no coin to spend earlier), and 1 or 2 steps
  of what the road brings.
- Never three fights in a row, and never two steps in a row without a fight; only the camp may follow one. 42 orders keep these rules. One is
  drawn for each stretch, never the same twice in a row.
- You see the whole stretch from its start: the kind of every step, the enemy of the next fight, and the lord by name.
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

The enemy plays more cards each round as the run goes on, so that its side grows in what it does and not only in Health.

| Stretch | 1 | 2 | 3 | 4 | 5 | 6 | 7 and later |
|---|---|---|---|---|---|---|---|
| An enemy | 0 | 0 | 1 | 1 | 2 | 2 | 3 |
| A stronger enemy | 0 | 1 | 1 | 2 | 2 | 3 | 3 |
| A lord | 0 | 1 | 2 | 2 | 3 | 3 | 4 |

- These are cards more than the enemy plays elsewhere, drawn from its deck beside the card it chooses. A round holds 5 at most.
- Each attack of the enemy deals less damage for it: 2, 3, 3, 4 less for 1, 2, 3, 4 cards more; 3, 4, 5, 5 less for an enemy that plays 1 card elsewhere.
- No card is shown three times in one round. A deck too small to vary the rounds is lent a second copy of its own cards, never of the Signature card or of a Wind-up.
- An enemy without a deck draws from its cards at hand, one of each, without its Signature card, its Wind-ups, and the cards that make it
  stronger for the rest of the fight. Most of these enemies play 2 or 3 cards and never more.
- The Revenant Knight and the Mute play one fixed chain of Wind-ups. They get no more cards.
- The sheet that announces a fight says how many cards the enemy plays each round.

## What a fight pays

As on the map (`Land.pays`): coin and 1 of 3 cards for a fight; more coin, better cards and a choice of gear for a stronger enemy; for a lord coin,
better cards, a trophy, and gear. The pay is that of a Quiet land in stretches 1 and 2, of a Dangerous one in 3 and 4, and of a Deadly one from 5
on, and the prize rises by 1 every 2 stretches (to 3). The third lord opens a new school, and then every sixth lord does (6, 12, and so on), as on the map.

## Between the fights

Health does not come back by itself.

- **After a lord** you heal a quarter of your maximum Health and regain all your Nerve. The sheet that begins the next stretch shows it.
- **The camp**, the night before the lord, is one of three things. Rest: heal 30% of your maximum Health and regain 1 Nerve. Hone: upgrade 1 card. Shed: remove 1
  card or 1 Burden. If you do not choose a card after all, the night is still yours. What followers and gear do for a night counts for Rest.
- **The market** is one sheet with 6 to 8 offers, put together from three services: one that trades, one that heals, one that works on your deck.
  It always holds gear (1 or 2), cards (2), a heal, an upgrade and the removal of a card, and with a Burden in your deck a way to be rid of it. What else the services have
  fills it up. No service stands at two markets in a row. Prices rise by a fifth with each stretch, to double at most. Coin that a follower or gear brings in a town comes here too.
- **What the road brings** is either three doors, of which you open one or none, or one event. The two take turns. The events fit the place, and none
  comes twice in a run. A fight an event leads to follows the level and the cards of the stretch.
- Gear that does something only on the map is not offered (`Run.D.mapOnly`, 8 pieces). The laws of the lands do not hold here: a stretch has conditions in their place.

## The end

There is no end but death. The last screen says how many stretches you reached, how many lords you beat, and how many fights you won. The reckoning:
25 for a lord, 4 for a fight won, and 1 for every 10 coin earned.

The run is saved after every step in a slot of its own, so a Journey and a Gauntlet can both be kept.

## What was tuned, and why

Measured with the plain bot of `sim.js` (`node play/game/gauntlet.test.js --runs 30 --jobs 3`; `--no-extra` leaves out the cards enemies play more).

- With one level for 12 points, a lord 1 level up and fixed prices, 95% got past stretch 1, 21% came further than stretch 4, and more than half of all coin was never spent. **Prices** now rise with the stretches.
- The **cards more each round** alone made stretch 2 a wall: 28% got past it. A slower growth alone did not pay for them, because the damage of a round is what kills. So each
  attack is lighter, and a level takes **20 points and not 12**. A lord stays 1 level up (2 was tried before the cards came in).
- An enemy without a deck was at first lent any plain card at hand. The Oath-Breaker then grew stronger every round and killed a fifth of all runs. Cards that make an enemy stronger for the rest of the fight are no longer lent.
- Healing (a quarter, 30%, 1 Nerve) stayed as it began.

The rules as they stand, 30 runs for each character, with the Stone Rite, the stronger coin thieves, and the limit on cards that draw for free:

```
character     stretch: median  middle half  furthest  past 1st  past 2nd  past 4th  before lords  deck  level  fights  score
sworn         3                2 to 4       5         100%      63%       13%       86%           26    2.2    15.4    149
sellsword     3                3 to 4       5         93%       87%       20%       85%           28    2.5    16.6    163
penitent      2                2 to 3       4         97%       40%       0%        80%           22    1.5    11.9    108
huntsman      3                2 to 4       6         97%       67%       13%       82%           25    2.2    15.1    146
executioner   4                3 to 4       7         100%      93%       17%       85%           29    2.9    18.2    185
crone         3                2 to 3       6         93%       57%       13%       82%           24    1.9    13.3    127
sergeant      4                3 to 5       7         100%      87%       27%       85%           29    3.0    19.2    194
deserter      3                2 to 4       6         100%      73%       7%        84%           26    2.2    15.1    143
boundswalker  4                3 to 5       6         100%      83%       40%       84%           28    3.0    19.0    193
stonekeeper   3                2 to 3       5         97%       67%       3%        85%           25    1.9    13.7    128
all           3                2 to 4       7         98%       72%       15%       84%           26    2.3    15.7    154
Runs that end in stretch: 1: 7, 2: 78, 3: 101, 4: 68, 5: 34, 6: 10, 7: 2
Health before the lord of stretch 1: 88% of the maximum on average, a quarter of the runs below 82% (296 runs)
Health before the lord of stretch 2: 84% of the maximum on average, a quarter of the runs below 75% (264 runs)
Health before the lord of stretch 3: 80% of the maximum on average, a quarter of the runs below 71% (162 runs)
Health before the lord of stretch 4: 79% of the maximum on average, a quarter of the runs below 72% (66 runs)
Where they die: lord 129, elite 91, fight 79, doors 1
Who kills: hedgeknight 31, oathbreaker 29, halberdiers 21, reavers 13, headsman 11, levy 8, trialchampion 8, thieftaker 8, ceolwulf 6, champion 6, pitfighter 6, siege-wright 6, charcoal-burner 6, preacher 6
At the camp: Hone 449, Rest 311, Shed 51
At the markets of a run: a removal 3.5, an upgrade 2.3, a gear 2.0, healing 1.8, a card 0.9, a follower 0.5, other 0.2; 210 coin spent of 383 earned, 159 left at death
```

The same without the cards that enemies play more (`--no-extra`; the slower growth is kept):

```
character     stretch: median  middle half  furthest  past 1st  past 2nd  past 4th  before lords  deck  level  fights  score
sworn         5                3 to 7       9         100%      93%       57%       85%           32    4.1    24.5    265
sellsword     5                4 to 6       9         97%       93%       57%       85%           33    4.1    24.5    264
penitent      3                3 to 4       10        100%      77%       17%       82%           27    2.6    16.5    168
huntsman      5                4 to 6       8         93%       93%       60%       85%           31    4.0    23.6    254
executioner   5                4 to 6       7         100%      100%      53%       84%           33    4.0    23.7    257
crone         3                2 to 5       6         90%       63%       27%       82%           26    2.3    15.4    154
sergeant      6                5 to 7       8         100%      100%      80%       87%           36    5.0    29.5    327
deserter      4                4 to 6       8         100%      90%       47%       85%           31    3.8    22.2    239
boundswalker  6                5 to 7       10        100%      97%       83%       84%           33    5.0    28.9    320
all           5                3 to 6       10        98%       90%       53%       85%           31    3.9    23.2    250
Runs that end in stretch: 1: 6, 2: 22, 3: 40, 4: 58, 5: 56, 6: 37, 7: 30, 8: 16, 9: 3, 10: 2
Health before the lord of stretch 1: 87% of the maximum on average, a quarter of the runs below 81% (265 runs)
Health before the lord of stretch 2: 86% of the maximum on average, a quarter of the runs below 80% (247 runs)
Health before the lord of stretch 3: 85% of the maximum on average, a quarter of the runs below 78% (211 runs)
Health before the lord of stretch 4: 84% of the maximum on average, a quarter of the runs below 75% (162 runs)
Where they die: fight 111, elite 97, lord 58, doors 3, event 1
Who kills: reavers 16, confessor 11, revenant-knight 11, ratking 11, levy 9, halberdiers 8, madhermit 8, resurrection 8, pitfighter 8, crossbowmen 8, crows 7, knifeman 7, ceolwulf 7, charcoal-burner 6
At the camp: Hone 617, Rest 420, Shed 40
At the markets of a run: a removal 5.5, an upgrade 3.6, healing 2.6, a gear 2.1, a card 0.9, a follower 0.8, other 0.2; 333 coin spent of 669 earned, 331 left at death
```
