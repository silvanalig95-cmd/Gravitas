# More enemies: the third lot

What was counted, what was thought of, what was built and what was cut. The enemies themselves are in `foes.js` (the block "the third lot" at the end of `cards` and of `foes`), their lines in `voices.js`, their pools in `play/game/land.js`, `play/game/make-world.js` and `play/game/data/build.js`.

## 1. The pools as they were

69 enemies were in the build: 23 ordinary, 16 stronger, 32 lords (two of the "stronger" are lords that hold no way out and were demoted by the build).

Different enemies a player can meet, by the kind of the land (the land's own lists and `ALSO_*` in `land.js`; the realm's people come on top in about 1 fight of 3):

| kind of land | ordinary | stronger | lords | lands of this kind (Quiet / Dangerous / Deadly) |
|---|---|---|---|---|
| market-town | 7 | 5 | 7 | 8 / 3 / 1 |
| pilgrim-road | 6 | 3 | 8 | 7 / 2 / 0 |
| old-road | 8 | 3 | 8 | 4 / 8 / 2 |
| standing-stones | 6 | 3 | 8 | 0 / 3 / 2 |
| heath | 7 | 3 | 4 | 6 / 1 / 1 |
| ferry | 6 | 3 | 4 | 0 / 3 / 1 |
| garrison | 8 | 3 | 7 | 1 / 5 / 2 |
| fallen-hall | 1 | 1 | 1 | 0 / 0 / 3 (one enemy holds it by its law) |
| battlefield | 7 | 3 | 6 | 0 / 5 / 1 |
| mine | 6 | 5 | 5 | 0 / 3 / 1 |
| ice-road | 6 | 3 | 5 | 0 / 1 / 5 |
| catacomb | 6 | 4 | 7 | 0 / 0 / 3 |

By realm (its own people, ordinary and stronger):

| realm | ordinary | stronger |
|---|---|---|
| the Kingdom of Sevar (17 lands) | 3 | 3 |
| the League of Valosse (8) | 3 | 2 |
| the Varsk March (9) | 3 | 1 |
| the Realm of Aldricmark (10) | 3 | 2 |
| the Kingdom of Hendreth (8) | 3 | 2 |
| the See of Thessane (7) | 3 | 2 |
| the Barrow Realm (6) | 2 | 3 |
| the Reaver Coast (2) | 2 | 2 |

By grade (all lands of a grade taken together; then the smallest, the middle and the largest pool of one land):

| grade | lands | different ordinary | different stronger | ordinary in one land | stronger in one land |
|---|---|---|---|---|---|
| Quiet | 26 | 20 | 13 | 7 / 9 / 10 | 3 / 5 / 7 |
| Dangerous | 34 | 22 | 15 | 6 / 9 / 10 | 3 / 5 / 7 |
| Deadly | 22 | 23 | 16 | 1 / 8 / 9 | 1 / 4 / 7 |

The thin places, and so the first targets:

- ordinary pools of 6: pilgrim-road, standing-stones, ferry, mine, ice-road, catacomb;
- stronger pools of 3: pilgrim-road, old-road, standing-stones, heath, ferry, garrison, battlefield, ice-road;
- the Barrow Realm and the Reaver Coast with 2 ordinary people each, the Varsk March with 1 stronger;
- one beast in the whole game (the Winter Pack), and it is a lord's fight more often than not;
- nothing ordinary or stronger "that should not be" for the Dangerous and Deadly lands apart from the Knocker and the lights;
- of the 69 only 27 can break.

## 2. What an enemy of this lot has to be

One question the player has not been asked by anybody else, readable from the cards it shows. The questions already taken, so that nothing here is a second coat of paint: no Guard (Backstab, many), whether you attack (Rush, the Town's Salute), how often you attack (Answer in Kind, Stop-Hit), how many cards you play (Take Your Measure), whether your attacks reach Health (Fade, Returned with Thanks), whether you lost Health last round (Press the Hurt), your half Health (Go for the Throat), Wounds and Burdens in your deck (Blood Scent, Grave Song), coin thresholds (Stand and Deliver), a number that falls each round (Starved Flail), a band that weakens as it falls and one that grows worse (Gallows Kick), counted cards (Brimstone), a wind-up to spoil (many), a step further off (the Relic-Thief), a date nobody told you (the Appointed Hour).

## 3. Every idea

Grade: where it can be met. Q Quiet, Dg Dangerous, Dd Deadly; "not Q" is the build's `notEarly`.

### Built: ordinary

| id | name | kind | grade | where met | the question | signature | how it breaks | line |
|---|---|---|---|---|---|---|---|---|
| boar | The Boar | beast | any | heath, old road, standing stones | Where do you stop? Above half its Health it is a pig. At half or less every round is its worst card. | The Wounded Charge | does not: a beast dies | It was rooting for acorns. You are standing on them. |
| crows | The Carrion Birds | beasts, several | any | battlefield, heath, ice road; people of the Barrow Realm | How hurt did you come here? Peck grows with the Health you are missing, and after any round in which you lost Health they go for the eyes. | Eyes First | do not | They have eaten well since Hoar Field, and are not particular about the order of things. |
| icebound | The Ice-Bound | dead | any (ice roads are Dangerous and Deadly) | ice road; people of the Barrow Realm | Can you empty your hand? It takes 2 Health for every card still in it when the round ends, past any Guard. | The Cold Gets In | does not | He sat down to rest on the Winter Road. He has had his rest. |
| fevered | The Fevered Man | sick | any | ferry, market town, old road; people of the League | Do you have to touch him at all? He loses Health by himself, more each round, and hurting him gives you the fever. | Fever’s Strength | at 6 Health: he sits down in the road. Ransom 2 coin, all he has | Marvane shut its gate on the land side. He was on the wrong side of it. |
| sineater | The Sin-Eater | outcast | any | standing stones, catacomb, pilgrim road; people of Hendreth | What is in your hand that you cannot play? His attack and his healing count the Burdens in it. | I Take It on Me | at 8: yields, and takes your yield | In Hendreth no priest will bury anybody. He eats the bread off the corpse, for a penny. |
| kinsman | The Kinsman | avenger | any | old road, heath; people of the Reaver Coast | How many have you killed on this road? His attack counts the different enemies you have slain. Those you let go count against it. | For My Brother | at 6: he runs. He takes no yield | You would not know the face. He knows yours. |
| canonsman | The Canon’s Man | Church, serves | any | pilgrim road, catacomb; people of the See | Can you give the same answer twice? He asks in pairs of rounds. Attack in both or in neither. | Asked Again | at 8: yields, takes your yield | Canon Ulvan asks everything twice. So does the man he sends. |
| summoner | The Summoner | Church court, serves | any | standing stones, pilgrim road | What have you laid on him? Each Hex and Fear on him is written down and comes back as damage. | Entered Against You | at 8: yields, takes your yield | He writes down what you do to him. The court reads it back. |
| leper | The Leper | sick | any | pilgrim road, old road, ferry | Will you leave him alone? Unhurt he rings his bell, and the third ring ends the fight. Hurt, he lays hands on you. | The Touch | by his own card (the third ring), or at 5. Ransom 1 coin, from the bowl | He rings the bell so that you can keep away. Most do. |
| ratking | The Rat King | thing | not Q | catacomb, mine, market town | How fast can you end it? Every third round more come up, and it plays 1 card more for the rest of the fight. | More Come Up | does not | Thirty rats grown together at the tails. It has learned to walk one way. |
| lampreys | The Lampreys | beasts, several | any (ferries and mines are Dangerous and Deadly) | ferry, mine | Pay the Bleed or carry it? Each attack card you play costs you your Bleed and halves it. What you still carry feeds them. | Drink | do not | Blind, and as long as your arm. The flooded levels are full of them. |
| falsepilgrim | The False Pilgrim | liar | any | pilgrim road, old road, market town | Will you keep a Guard for a beggar? One card of his is not on the list until he has played it. | The Knife Under the Cloak | at 8: yields, takes your yield | The cockle shell is real. He took it off a pilgrim. |

### Built: stronger

| id | name | kind | grade | where met | the question | signature | how it breaks | line |
|---|---|---|---|---|---|---|---|---|
| hart | The Hart | thing | not Q | standing stones, heath, ice road | Can you kill it at one go? Each time it loses Health it gets up again: it heals 12, then 8, then 4. | It Gets Up | does not | The verderers of three reigns have each killed it once. |
| halberdiers | The Halberdiers | band of 3, serve | any | garrison, battlefield, old road; people of Sevar and of the Varsk March | Can you break the count? One, Two and Three are a chain of Wind-ups, each heavier. Enough Health lost in the round stops it, and they begin at One. | By the Count: Three | at 10: they ground their halberds. They take your yield | They know three movements. Nobody has needed the fourth. |
| confessor | The Confessor | Church, serves | any | pilgrim road, market town, catacomb; people of the See | What is your Nerve worth to you? His attack deals more for each Nerve you still hold. Spend it and he has little. | What You Fear | at 8: yields, takes your yield | He will hear what you are afraid of. Then it is his. |
| weirthing | The Thing in the Weir | thing | not Q | ferry, mine | Can you block all of it? It heals 6 when its attack takes any Health from you, and loses 4 when it takes none. | It Drinks | does not | The eel-men stopped clearing that weir the year the baskets came up full of hair. |
| icebell | The Bell Under the Ice | thing, mindless | not Q | ice road, ferry, catacomb | What use is Guard? Every toll is Health you lose two rounds later, whatever you hold. Only breaking the ice ends it. | The Toll | does not | A minster went through the ice with its ringers. One of them is still at the rope. |

### Built: named

| id | name | kind | grade | where met | the question | signature | how it breaks | line |
|---|---|---|---|---|---|---|---|---|
| vigilbearer | The Standard-Bearer | lord, dead | Dg | fixed seat: the Ice Standard (Hoar Field) | Three rounds, three things not to do. He kills the same three men each night: the one who attacked, the one with no Guard, the one who did too little. | The First Man | does not (and nobody breaks on a battlefield) | One of the Vigil’s dead will not change sides. He has killed the same three men every night for nineteen years. |
| flintthree | The Three of Flintpale | lord, dead, band of 3 | Dg | fixed seat: Flintpale | Will you pay the dead? In a round in which you do not attack, 6 coin lays one of them down, and the coin does not come back. | The Arrears | does not | Three sergeants asked about the pay. They are still asking. |
| wallcaptain | The Captain of the Wall (Raedwulf) | lord, band of 5 | Dg | fixed seat: Marrowall | When do you strike hardest? Each man who falls is a stone on the wall: the fewer stand, the more Guard he has. | Lay the Stone | at 12: ransom 25 coin, out of the chest he kept | Unpaid three years. The wall gets a stone for every man killed on it, and he lays them himself. |
| ploughcaptain | The Captain Who Ploughs (Sweyn) | lord, reaver | Q | fixed seat: Sableminster (Saint Cuthred’s Mile) | His thanks, or the trophy? Hurt, he offers bread: do not attack that round and the fight is over. Attack, and The Old Trade comes. | The Old Trade | by his own card (Break Bread), or at 10. Ransom 15 coin | He landed with forty men and a plough. The field belongs to somebody. |
| chaincaptain | The Captain of the Chain (Sigrid) | lord, band of 4 | Dg | fixed seat: the Wych Chain | What did you bring? Ship-Toll deals more for each 5 coin you carry. Come poor, or let them rob you first. | Ship-Toll | at 12: ransom 30 coin | Sigrid has told the crew that the island is theirs. The chain across the harbour is how she means to keep it. |
| fingerkeeper | The Keeper of the Fingers (Brother Tatwine) | named stronger, Church | any | pilgrim road | Do you keep a Nerve back? After The Count Is Short your first attack card of the next round costs 1 Nerve. | The Count Is Short | at 8: ransom 10 coin, from the offering box | Hazel Priory counts Saint Velian’s fingers every feast. This year the count was wrong, and it was his year. |
| ceolwulf | Ceolwulf | named stronger, knight | any | heath, old road | Can you hurt him every round? Each round your attacks reach his Health his Fear grows. Each round they do not, he steadies. | Hoar Field | by Fear: at 6 Health and whatever Fear lies on him, to half his Health. Ransom 20 coin | The one knight of the Vigil who walked home. He has not said how. |

### Thought of and cut

| idea | what it was | why it is not built |
|---|---|---|
| The Bear | a great blow every third round | a Wind-up enemy with fur: the Champion and the Drunk Knight ask it already |
| A second wolf pack | a pack as one enemy | the Winter Pack is that enemy, and its two questions are good |
| The Stag that leaves | walks off after four rounds | leaving after a number of rounds is a term of the land, not of an enemy, and a fight nobody wins pays nothing |
| The Go-Between | offers a deal in the middle of the fight | it is the Captain Who Ploughs: one enemy with that offer is a story, two are a mechanism |
| The Snatch-Thief | robs you and runs | the Relic-Thief is this fight already (A Step Further Off), and coin an enemy takes comes back on every win |
| The Press Gang | Irons and nets | the Bailiff’s Men and the Slaver |
| The Sexton | a wall of Counter | the Sergeant with a spade |
| The Pardoner | sells you the win for coin | a win that is bought pays more than it costs: the fight coin and the ransom together are above any fair price |
| The Black Dog | a date on which you lose Health | a small Appointed Hour, and the Bell Under the Ice asks the better form of it |
| The Last Watch of Redward | starving garrison, worse the fewer stand | the Hanged Men’s Gallows Kick is exactly this. Redward stays free for a better idea |
| The Starvelings | they pay Health to strike | the Flagellants |
| The Gleaners | take cards out of your hand | at the end of a round the hand is thrown away anyway. A card taken then is no loss |
| The Wreckers | a false light | the Fen Lights beckon already |
| The Riderless Destrier, the adders, the harpooner | beasts and a spear | no question of their own |
| A summoner who punishes Trick or Curse cards by their kind | counts cards of one kind you play | the engine does not count played cards by kind, and counting them would mean changing the line that plays a card. The Summoner counts what lies on him, which is the same lesson |
| Canon Ulvan himself | a lord who asks twice | he is somebody the player may want to talk to. His man carries the rule |
| A cap on the Health an enemy can lose in a round | for the Standard-Bearer | the screen has no marker for it, and a blow that is partly thrown away without a sign is hidden harm from the other side |
| The Tallow Man, the Gallows Tree | things that should not be | pictures without a rule |

## 4. What the engine needed

Three counters, one condition for a rule of choice, one condition for a card, and two effects, all in one added block in `fight.js` and described in `play/game/EFFECTS.md`:

- `landed`: the Health the enemy's attacks have taken from you so far this round, for a condition (It Drinks). As a number on a card it would read 0 until the round ends, so the card asks only whether it is any;
- `inHand`: the cards in your hand, the card that asks not counted (The Cold Gets In);
- `laid`: the Hex and Fear on the enemy together, and on a card of yours its Bleed too (Entered Against You). An enemy pays its Bleed and halves it as it attacks, so the number its own card showed would be stale;
- `youNerve` for a rule of choice: you have Nerve (the Confessor);
- `answerChanged` for a card: the enemy holds Rage and you have not attacked this round, or it holds none and you have (Asked Again);
- `wage`: coin the enemy has taken that does not come back with a win. It stands after the taking itself, which the screen shows as any taking (The Arrears);
- `quail`: Fear an enemy lays on itself, the number as written. The existing `fear` adds what your gear and followers add to Fear, which is right for your cards and wrong for an enemy frightening itself (Hoar Field).

Nothing here uses Stance, Falters or Stays.

## 5. How they were tuned

Each of the 24 was run in `play/game/sim.js` (`foes 24 --grown`) against all eight characters at levels 0, 2, 4, 6 and 8 and set beside the spread of the 69 older enemies of its role at the same level. Four were left outside the middle of that spread on purpose:

- the Leper sits at the bottom of the ordinary band. He is the enemy who is harmless unless hurt, and what he costs is the Pox and the choice;
- the Carrion Birds are low in the simulator, which sends every character in at full Health. Each 3 Health you are missing when you meet them is 1 more damage on every Peck;
- the Ice-Bound and the Confessor are high in the simulator, whose player neither empties a hand on purpose nor spends Nerve. Both numbers are the cost of not answering the question.

## 6. The pools afterwards

Counted the same way as in section 1, with the 24 built (93 enemies: 34 ordinary, 22 stronger, 37 lords; 41 can break, of the 24 new ones 14).

| kind of land | ordinary | stronger |
|---|---|---|
| market-town | 10 | 6 |
| pilgrim-road | 11 | 5 |
| old-road | 13 | 5 |
| standing-stones | 9 | 4 |
| heath | 10 | 5 |
| ferry | 9 | 5 |
| garrison | 8 | 4 |
| fallen-hall | 1 | 1 |
| battlefield | 8 | 4 |
| mine | 8 | 6 |
| ice-road | 8 | 5 |
| catacomb | 9 | 6 |

| realm | ordinary people | stronger people |
|---|---|---|
| the Kingdom of Sevar | 3 | 4 |
| the League of Valosse | 4 | 2 |
| the Varsk March | 3 | 2 |
| the Realm of Aldricmark | 3 | 2 |
| the Kingdom of Hendreth | 4 | 2 |
| the See of Thessane | 4 | 3 |
| the Barrow Realm | 4 | 3 |
| the Reaver Coast | 3 | 2 |

A realm holds 7 people at most (`world.test.js`), so the See got the Canon's Man and the Confessor and not the Summoner and the Keeper of the Fingers as well, and the Barrow Realm the Ice-Bound and the Carrion Birds and not the Hart. Those three are met by the kind of land alone.

| grade | different ordinary | different stronger | ordinary in one land (least / middle / most) | stronger in one land |
|---|---|---|---|---|
| Quiet | 30 | 17 | 8 / 12 / 17 | 4 / 7 / 8 |
| Dangerous | 34 | 22 | 8 / 12 / 15 | 4 / 7 / 9 |
| Deadly | 35 | 22 | 1 / 9 / 14 | 1 / 6 / 9 |

The 1 is the Fallen Hall, which its law gives to the Revenant Knight alone. The garrison and the battlefield stay the thinnest for ordinary enemies (8): their law (3 cards a round; nobody breaks) makes most of this lot wrong there, and a soldier who is only another soldier was not worth building.
