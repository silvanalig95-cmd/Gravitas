# People on the road, and rival wanderers

Step 4 of the living land (`LIVING.md`, section 11, systems B and C): the design, and the catalogue of what was built. The rules are in
`play/game/wanderers.js`, the words and every number in `play/game/data/wanderers.js`, the rivals as enemies in `design/cards/rivals.js`, the
screens in `play/game/ui/wanderers-view.js`, the check in `play/game/wanderers.test.js`. Where this file and the data differ, the data is right.

## The idea in five lines

- Eighteen named people go about the land on business of their own. Their round follows the wars, the fevers, the hunger, the fairs, and each other.
- Four or five rivals of nine live as you do: they empty camps, take errands off boards, buy the one rare ware, are hurt, are outlawed, and die.
- You meet somebody by being where they are. A meeting is one sheet with at most four choices, each with its price and what it gives. One of them, or none.
- What you know of them is where each was last, and how old that word is. You can ride after one, wait in a town for one, or keep away.
- Nothing of it is aimed at you. The dice of the run place everybody once; after that nothing asks where you stand.

## A. How a meeting comes about

- **On the open road** (a site you have emptied, a crossing, an inn, a shrine) the meeting opens when you arrive, but only where the place itself asks nothing of
  you. Somebody who walked the same way in the same days is met at its end.
- **In a town** nothing opens by itself. A rectangle for each of at most two people says who is here and what can be done; on the map a sign below the strip says it too.
- **At a place an enemy still holds** nobody is met.
- **One thing for each stay.** You do one of the choices, and you part. "Walk on" is always free, and Escape does the same. Come again when they have moved, and all is offered anew.
- **To wait:** a town where somebody you have word of is expected within 6 days offers to wait, for 3 coin a night. If they do not come, it says so.
- **To ride together** (`ride`): the days are walked, no enemy stops you, and you stand where they were going. It is the safe way across a hard land, at their pace and to their goal.

## B. The eighteen

A mark on the map is a sign for each kind. *Foul* choices are closed to an Oathbound character.

| Who | Where they go | What you can do (price: what it gives) | The decision |
|---|---|---|---|
| **Pertel**, tax-farmer | Round the towns of one realm. The town he sits in charges you 15% more | *Pay your share*, 6 to 14 coin: usual prices again, Favour +1. *Ride guard on the chest*: 3 coin a day. *Take the chest* (Foul): a fight, 14 coin and 9 more for each town since the last city, up to six. Favour −1, Renown −1, and he is gone | His chest grows from town to town. Rob him late, if somebody is not there first, or be paid for walking beside it |
| **Quirene**, a relic on poles | From shrine to shrine; to a town with fever first | *Kneel*, 8 coin: 1 Burden goes. *Take a pole*: heal 3 a day, Favour +1. *Take the jaw* (Foul), Finesse 3: 46 coin, Guilt, Renown −2, Favour −1, and there is no procession after it | The cheapest cure for a Burden there is, or the most coin for a crime |
| **Roquesse**, free company | Where a war is; in quarters without one | *Hire two men*, 24 coin: 4 damage at the end of each round for 4 fights. *Buy their next month*, 38 coin: the town under attack falls 25 points less often, or its siege is 5 days shorter, Favour +1, Renown +1. *A day in their line*, 1 day and 6 Health: upgrade an attack card. *March with them*: 2 coin a day | Coin for strength now, or for a town that keeps its services |
| **Idumene**, physician | To a fever, else from healer to healer | *Let her look at you*, 11 coin: 16 Health and a Wound. *Drink the bitter one*, 7 Health, once: Maximum Health +5. *Pay for her next house*, 16 coin: a cordon 4 days shorter, Favour +1, Renown +1. *Carry her bag*: heal 4 a day | She is best where the fever is, and there you may not be let in |
| **Aldace**, judge | Round the large towns of one realm | *Charge a rival*, 10 coin: that rival is outlawed. *Have your name read clean*, 18 coin: up to 2 lost Favour back, Renown +1. *Take a warrant*: a hunt that pays 1.6 times. *Go with the court*: 2 coin a day | What the law does to a rival is done by others: the hangman, a headhunter, or you, who are then paid for it |
| **Drusk**, hangman | Where the judge has sat, some days after him | *A hand of the rope*, 11 coin: the enemy begins 3 fights with 5 Fear. *Do his work*, 1 day, 2 Nerve, Renown −1: 24 coin. *Pay for the one on the cart*, 20 coin: a follower, or an outlawed rival who then owes you | He hangs an outlaw he meets. Cut one down, or let it happen |
| **Minvel**, pedlar | To a fair, else from market to market | *The rare thing*: 64 coin on day 0, 2 less each day, never below 24. *Have him keep it*, 6 coin: 15 days at today's price. *Buy off the pack*, 20 coin: 1 of 3 cards, Uncommon or better. *Leave something*, 9 coin: remove a card | It gets cheaper every day, and rivals want it too |
| **Navesse**, players | To the next fair | *Stay for the play*, 4 coin and a day: all Nerve. *Give them your story*, 12 coin, after 3 won fights, once: Renown +2, and every town hears of you. *Ride in the cart*: 1 Nerve a day | A name bought for coin, which opens doors and brings challengers |
| **Hereswith**, widow | From town to town, asking | *Ask which way he went*: a place is marked. *Tell her where he lies*, once you have been there: 22 coin, Maximum Health +4, Renown +2, and she goes home. *Tell her that he lives* (Foul): 26 coin now, and Guilt. *Walk with her*: Renown +1 | More coin today for a lie, or a road to a grave |
| **Jorda**, rider | Between the cities and the last thing that happened, 2 days of road in a day | *Buy her a meal*, 6 coin: how up to 5 troubles stand within 45 days, and where up to 3 others are. *Take a letter*: a word to bring, for 1.7 times the pay. *Go through the bag* (Foul), Finesse 4: 18 coin and all her news, Favour −1 | The best news there is, from somebody who is hard to catch |
| **Borlock**, drover | Where bread is dear | *Roast an ox*, 13 coin: heal 12, 2 Nerve. *Buy the old mule*, 28 coin: a follower. *Drive the herd with him*: 3 coin a day, and the hunger where you bring it ends 4 days sooner | A slow road that feeds a land |
| **Oska**, crow-wife | Behind the wars | *Take your pick*, 24 coin: 1 of 3 pieces of gear. *Ask what she has seen*, 5 coin: who holds 3 places near here. *Drive her off* (Foul): 17 coin and 1 of 2 pieces of gear, Renown −2, and she is gone | Gear far below its price, where it is least safe to fetch it |
| **Wihtred**, says he is a king | From lord to lord. His chance grows with each: from 50 to 78 in 100 | *Lend him coin*, 25: 72 back in 14 to 20 days, or nothing. *Sit at his table*, a day: heal 12, 2 Nerve, Favour −1. *Sell him* (Foul): 32 coin, Renown −2, he hangs | The later you lend, the likelier it is paid, and the less of the run is left to use it |
| **Colern**, harper | From inn to inn | *The song of a lord*, 9 coin: who the nearest lord is, and in that fight you see the next round of cards. *The low verse*, 18 coin: 1 of 3 cards of Nerve, Fear, or Curse. *Sit up with him*, a day: 4 Nerve, heal 6 | Pays only if you do go to that lord |
| **Godgifu**, a lost town's people | From a town that was sacked or starved to the nearest gate that opens | *Give them bread*, 9 coin: Renown +1, Favour +1. *See them to the gate*: Renown +2. *Take in the orphan*: a follower. *Take what they saved* (Foul): 24 coin, Guilt, Renown −3 | She exists only when a town is lost |
| **Trenoss**, huntmaster | Wild country, seldom an inn | *Join the hunt*: the Hart or the Boar, with his hounds at 4 damage a round. *Buy a hound*, 20 coin. *Learn to read the ground*, a day: 6 places near here, and what 2 of them hold | A hard fight made easier, for its trophy |
| **Calixene**, witchfinder's clerk | Where people sicken or starve | *Give her a rival's name*: 14 coin, that rival is outlawed; Guilt, if it was not a thief. *Answer her questions*, 2 Nerve or Will 4: Favour +1. *Burn the book*: a fight, Renown +1, Favour −1, and every outlaw is free and owes you | The judge asks 10 coin for the same thing. She pays 14 for it, and it lies in your deck |
| **Vaul**, builder of bridges | From crossing to crossing, begging in the towns between | *Carry stone*, a day and 4 Health: the next crossing's guard lets you pass. *Give to the bridge*, 14 coin: Renown +1, Favour +1. *The dry way*, 4 coin: 5 places near here | A day now for a fight not fought |

**How they act on each other and on the troubles.** The hangman follows the judge. The judge and the clerk make outlaws, and the hangman, Ingeld, or you end them. The
physician mends a hurt rival she meets. Rivals buy the pedlar's rare thing. Company, physician, drover, crow-wife, players, clerk, and rider read the chronicle of the
troubles, so where one of them is heard of tells you what goes on there. Money given to the company, the physician, or the drover turns the trouble itself.

## C. The rivals

Four or five of nine are in a run. **They are played, not told:** each day each of them chooses work by taste (`style`), walks there on the same roads as you, does it with dice of
their own, and rests two to five days. At half their Health they go to a healer or an inn. What they do is done to the same map.

| Who | School | Taste | In a fight, the question the signature card asks |
|---|---|---|---|
| **Ingeld Landless** | Heavy | Camps, hunts, and the heads of outlaws. Now and then the seat of a lord | *Paid by the Head*: are you above half your Health? |
| **Yrsa Eel-Knife** | Bleed | Fairs and purses. Can be outlawed for it | *Purse or Skin*: do you carry 8 coin? |
| **Faucane the Courteous** | Counter | The rare thing, and fairs | *After You*: can you attack once, or not at all? |
| **Gwinoss Black-Thread** | Curse | Old places, errands, the rare thing | *Every Knot*: how many cards do you play? |
| **Sister Basilene** | Faith | Errands, nearly always | *Put It Down*: she holds back when you are hurt |
| **Torga Snow-Foot** | Quick | Camps in wild country | *When You Are at Ease*: were you unhurt last round? |
| **Pravel and His Three** | Company | War pay | *An Even Trade*: he pays with his own men |
| **Hask the Unburied** | Blood | The worst places, alone. Lords | *Owed to the Ground*: which half of his Health is left? |
| **Lamidor the Helpful** | Foul | Errands and fairs. Can be outlawed | *Let Me Help*: 1 Effort now, 9 Health later |

**What you can do with one**, at most four at a time:

| Choice | Price | What it gives | When |
|---|---|---|---|
| *Bind the wound* | 7 coin | They owe you: the next time you go on together it is free | Badly hurt |
| *Wager on who is first* | 15 coin | 30, if you win the fight at that place before them | They mean to empty a place, and you could be there in time |
| *Go on together* | 12 coin, 3 more a level; nothing if they owe you | For 4 fights 3 damage at the end of each round (1 more for each 2 levels), while you have half your Health or more | Not badly hurt, and no enemy of yours |
| *Learn a trick* | 14 or 23 coin | One card of their school, shown | The same |
| *Pay for what you did* | 14 coin | They mean you harm no longer | You robbed or charged them |
| *Fight* (Foul, Renown −1) | A fight at the level of the land | All they carry if they fall, half if they break. Against an outlaw, or somebody who means you harm, it is not Foul and costs no Renown; an outlaw who falls pays a bounty of 16 | Always. A hurt rival begins with that Health, but at least 55% |
| *Bury* / *Go through the pockets* | A day / nothing | 3 Nerve and Renown +1 / their coin and their trophy | You found one dead |

**The law of the land holds for these fights too.** On a battlefield nobody breaks, and the choice says only what you get if they fall. In the land of the Revenant Knight every fight is
against him: there no fight with anybody of the road can be chosen, and the choice says why.

**Who falls is dead for the run,** by your hand or another's, and is not met again as an enemy (`S.map.fallen`).

**A site a rival emptied** is empty when you come to it, see it from beside it, or hear of it in a town. It then waits like any emptied site, and the enemy who held it does
not come back. You get nothing for it, and nothing is in your way: that is the gift and the loss of it.

**An errand somebody else has done.** Only a hunt can be done by another: a letter or a load is in your pack. *What was decided:* the Promise leaves your deck, nothing
counts as broken, no Favour and no Renown is lost, and the pay is gone. If you have come to the place yourself, a third of the coin is left there for you. *Why:* you promised that it would be
done, and it is. The Broken Oath is for somebody whose word was worth nothing; you were only slower. A full loss without a word would feel like theft, and full pay would
make it pay to dawdle. The same holds when you give the errand up, or its days run out, after another has done it.

## D. What you know of them

Each is known by one row: seen, a report, or a rumour; the day, the place, who told you, and where they were bound. A village tells of 2, a town or an inn of 3, a city of 4: those near
in full, and one far off as a rumour without a place. Word goes at a rider's pace. Two deeds of rivals are told beside it, deaths first. On the map a sign stands
where somebody was when you last had word, paler each day, gone after 18. In the ledger they stand among the People with that row, what you did
with them, and what you know they did; the Chronicle has the same by day. `ledger.test.js` holds every line of both against what the run knows.

## E. What a run keeps

`S.map.road`, 1.5 to 2.5 kB after 40 to 60 days, most of it the rivals. Where the people are is never written down: it follows from the seed, the troubles, and the day. A run saved
before loads and gets its rivals on that day. `S.v` stays 5. The Gauntlet has none of it, and no pool deals a rival as an enemy.

## F. What was measured

The bot of `sim.js`, ten characters, 42 seeds, 420 runs before and after (mean and its uncertainty):

| | Before | After |
|---|---|---|
| Fights in a run | 10.15 ± 0.30 | 9.50 ± 0.29 |
| Lords | 0.28 ± 0.02 | 0.25 ± 0.02 |
| Coin | 252 ± 9 | 236 ± 9 |
| Moves, mean and median | 55.2 ± 6.2, 26 | 50.6 ± 5.1, 24 |

Each difference alone is within chance (about 1 to 1.6 times its uncertainty). All of them point the same way, and there is a cause: in a run you learn of 3.5 sites that a
rival emptied before you. Read it as a real loss of a few percent of fights and coin, too small to prove with 420 runs.

**How often you meet somebody**, in the 148 of these runs that had 20 to 40 moves:

| | People | Rivals | Runs with any |
|---|---|---|---|
| Somebody is where you are | 3.1 | 1.6 | 93% |
| You speak with them | 1.0 | 0.6 | 75% |
| You take one of their choices (the bot is shy) | 0.4 | 0.1 | 35% |
| You learn that a rival emptied a site (you stand in it, beside it, or are told) | | 3.8 | 97% |

That is somebody beside your road 1.7 times in ten moves, and a sheet 0.55 times. A bot that goes after people speaks with 3.8 of them instead
of 1.5, and takes 1.35 choices.

**Rivals**: 4.4 in a run, 0.4 dead when a run of that length ends. Of 540 rivals over 120 lands, 43 were dead by day 40 and 89 by day 70, most at a camp, 11 at a lord. Hask alone is 33 of
those 89, as he should be: he takes any fight.

**The fights** (`tune-foes.js --look`; Health lost in percent of yours, in brackets how often you die). Rivals with 40 decks a level, the others with 10 to 20:

| | Level 0 | Level 3 | Level 6 | Enemy cards a round |
|---|---|---|---|---|
| Ordinary enemies | 8 (0) | 20 (0) | 28 (2) | 2.1, 2.1, 3.1 |
| Gatekeepers | 18 (0) | 29 (1) | 48 (12) | 2.4, 2.4, 3.4 |
| **Rivals** | **18 (0)** | **28 (1)** | **47 (9)** | **2.0, 2.0, 3.0** |
| Bosses | 28 (4) | 45 (8) | 59 (23) | 2.3, 2.3, 3.3 |

Single rivals lie between 15 and 24 at level 0, 23 and 37 at level 3, 44 and 52 at level 6. Gwinoss is the dearest at levels 0 and 3. `check-foes.js`: 9 enemies, 9 with a plan,
0 faults, no dead rounds.

## G. What was left out, and why

- **About forty people** (`LIVING.md`): eighteen with a round, a price, and a reason each. A second twenty would be the same rounds with other names.
- **People who come to you.** A pursuer, a summons, or a thief at your camp would be aimed at you. "Who is after you" is a later step, and follows from your deeds.
- **The one who ran from you** stays with `troubles.js`. He is an enemy at a place and not somebody on the road, and it is not told twice.
- **Rivals as enemies in the Gauntlet or in the pools of the land.** They are persons with a life on the map. Dealt from a pool, one could stand in two places.
- **Rivals at lords.** They seldom go, and never win: only you bring a lord down.
- **A rival as a full follower** with cards in your deck. He would take the place a real follower has, and you would grieve for a purchase.
- **Travelling with a rival to his goal.** *Go on together* gives what it is wanted for, help in the next fights, without tying your road.

## H. Weak points, and questions for the designer

Weak points:

- **Pictures.** 36 are not painted. Until then everybody borrows a figure of the same trade, and in the fight stands the drawn placeholder.
- **A race for an errand is seldom seen.** Only hunts can be done by another, and the bot takes hardly any errands, so it happened in 2% of its runs. The rule is tested, its frequency for a person is not known.
- **What the bot does not do**: it does not wait for anybody, does not wager, and does not take the loan. These are covered by tests of the rules, not by play.
- **Godgifu** appears only where a town was lost, and so in few runs.
- **Rivals only ever take away sites**, and what they leave is a third of the coin at the place itself. Somebody who plays slowly will feel it more than the bot does.
- **A town with somebody in it** has a longer sheet than one without.
- **A walker in a test who is healed after every step** ends with nothing but Wounds in hand, and then no fight of theirs ends. That is why `troubles.test.js` takes the Wounds away as well.

Questions:

1. You learn of an emptied site about 1.4 times in ten moves. Is that right, or should rivals be rarer and each loss larger?
2. May rivals ever stand in the Gauntlet? They are left out, though as enemies they would fit there as gatekeepers.
3. Should rivals also race you for letters and loads? Now only for hunts, because a letter taken by another reads as a theft from you.
4. Hask dies in about half his runs. Is that the joke at his cost you want, or should he last longer?
