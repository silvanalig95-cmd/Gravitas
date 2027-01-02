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
- The first stretch of a run is always a common one. From the second on, about a third of them have a **shape** of their own (below), and nearly all the others something else that is new (*What is new in a stretch*).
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
  <!-- EXPANSION 6a (added line) --> A lord of the later stretches who has a seat only in an early place is met there late, and nobody else is: Lagvar Half-Tide at the ferry.
- **Lords.** The hardest lord of stretch 1 has stage 2, of stretches 2 and 3 stage 3. No lord comes again before every lord that fits has been met as often.
- What a stretch holds is drawn from the seed of the run and the number of the stretch, so the same seed deals the same chain, whatever you do. Four things
  follow what you do: the enemy or lord you passed by, the hardship and prize of a stake, and the cards you are offered.
  <!-- EXPANSION 6a (added line) --> So does whoever remembers you or is after you (THE PEOPLE OF THE ROAD, below). Where nobody does, the same seed deals the same people.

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

## What is new in a stretch

Every stretch is dealt as described above. On top of that `gauntlet.js` deals **at most one new thing for the whole stretch**, in the place of something that would have
been there: a shape, a rule, or a decision. One place decides it, the list `GAUNTLET_EXTRAS` (`EXTRAS` in `gauntlet.js`). The rules of everything in this chapter are in `play/game/x4e.js`,
its words and numbers in `play/game/data/x4e.js`, its sheets in `play/game/ui/x4e-view.js`, its test is `play/game/x4e.test.js`.

- In the first stretch of a run more than half have nothing new, and what is new there never lies on the first two fights or the first three steps.
- Later about 1 in 8 has nothing new, more than a third has a shape, a fifth a rule, a third a decision. Never the same thing twice in a row, and what you have met in this run comes more seldom.
- What is dealt follows the seed and the number of the stretch, never your deck. A decision looks at your deck and your Health only when you get there. If one side of it is plainly better or
  worthless, the step is what it would have been without it.
- Two smaller things do not count as the new thing, and never lie on the same step as it: another kind of pay (4 in 10 stretches) and something that happens on the way (half of them).

### How a file adds to it

`GAUNTLET_EXTRAS.push({ id, from, weight, fits(S), takes, deal(S, stretch) })`

| Field | What it is |
|---|---|
| `from` | the first stretch it may lie in |
| `weight` | how often it comes, against the weights of the others and of nothing (`RULES.extra`) |
| `fits(S)` | whether it may come now. It reads `S.g` alone, so the same seed deals the same run for every character |
| `takes` | the kind of step whose place it takes (`fight`, `elite`, `market`, `stall`, `job`, `doors`, `event`, `lord`), or null. A stretch without such a step does not get it |
| `deal(S, stretch)` | puts it there. `stretch` is `{ n, steps, step, dice }`, `step` the one it takes. `false`: it does not fit after all, and the next one is drawn. If it leaves `step` as it was and changes another one, that one counts as taken |
| `shape`, `order`, `fork` | not asked for, and only for shapes: the shape it is, two letters that must stand side by side in the order, and whether *Which land* may offer it |

`HOOK` in `gauntlet.js` lists the places where another file can lay something over the mode (before a step, the terms of a fight, its pay, its sheet, the camp, the market). A step with `new` belongs to
what was dealt, and nothing else is laid over it.

### Shapes, 6 more

| Shape | From | Rule |
|---|---|---|
| **The Wounded Lord** | 2 | The lord starts the last fight with 40% less Health. No camp. You may rest twice on the way (heal a fifth, or upgrade a card once), and each rest gives the lord 13% back |
| **Two Markets** | 2 | No camp, and two markets. At the second somebody sells Health, and one of the fights is sure to pay a salve |
| **The Worst First** | 2 | The stronger enemy stands at the beginning, or right after what the road brings. The ordinary ones are 1 level lower |
| **Three at the Gate** | 2 | Three enemies in a row, each with 45% less Health. Only the last one pays: the coin of three, 1 of 4 cards, and a salve |
| **The Fog** | 2 | You see neither the steps nor the lord. In round 1 of every fight you draw 1 more card |
| The lord on the road | 2 | Nobody tells you. In the middle of a common stretch you meet its lord. *Here and now*: the lord has 20% less Health, and you skip the steps that are left with their pay and their camp. *Not today*: the lord has 7 to 13 more Guard at the end |

None of them is longer without a chance to heal than the Night March and the Siege already are.

### Rules of a stretch, 12

The rule stands under the name of the stretch, on the sheet that begins it, and on the sheet of each fight.

| Rule | |
|---|---|
| **The First to Bleed** | The first side to take Health with an attack deals 2 more with each attack for the rest of the fight |
| **Ashes** | The first card you play each round is set aside until the fight ends. You draw 1 more card each round |
| **Slow to Wake** | In rounds 1 and 2 the enemy plays 1 card less, from round 5 on 1 card more |
| **Ebb and Flood** | In rounds 1, 3, 5 you have 1 Effort more, in the rounds between them 1 less |
| **One Price for All** | No card costs less than 1 Effort, and none more than 2 |
| **Nothing Falls at Once** | When a round ends, each side keeps half of the Guard it has left |
| **Held Breath** | A side that makes no attack in a round deals 3 more with each attack in the next |
| **Nobody You Know** | Every card you are offered comes from a school that is not yours. Rare cards come more often |
| **Few and Finished** | 1 card fewer to choose from after a win, and every one of them upgraded |
| **Paid in Scars** | Before the lord a fight pays no coin of its own, but 1 coin for each Health it cost you, up to 20, 26, or 32 |
| **Turn and Turn About** | In rounds 1, 3, 5 every attack of either side deals 2 more, in the rounds between them every card that gives Guard gives 2 more, on both sides |
| **You Feel It Tomorrow** | What an attack would take from your Health or from the enemy’s is taken one round later, at the end of the round. Both sums stand at the name plates |

### Decisions, 12

| Decision | From | Takes the place of | The choices |
|---|---|---|---|
| **What you take from the dead** | 1 | the pay of a stronger enemy | its trophy · its gear · its purse (20, 28, or 36 coin). If the enemy was not slain: 1 of 3 cards |
| **How you begin** | 1 | the sheet of a fight that pays cards | *Call the enemy out*: 8 to 14 more coin, the enemy starts with 7 to 13 Guard · *Come from behind*: the enemy plays 1 card less in rounds 1 and 2, no coin, no trophy, 1 card less to choose from · *Walk up* |
| **Where you stand** | 2 | a condition | 2 of 6 grounds, each for both sides. The Bridge: 3 cards a round at most. The Slope: the first attack of a round deals 4 more. The Reeds: no attack deals damage in round 1. The Doorway: every attack after the first deals 2 less. The Stair: the enemy plays 1 card less and you draw 1 less, each round. The Low Wall: a card that gives Guard gives 3 more |
| **Who goes first** | 2 | two ordinary fights in a row | which of the two you fight first. The second begins at once, with 6 to 12 Guard |
| **One stand stays open** | 1 | a market | Three keepers, and low prices. Once you buy from one, the others are gone. Asked only if you can use and pay for something at two of them |
| **The guide** | 1 | a job | *The short way*: 1 fight fewer, the next enemy is a stronger one · *The long way*: 1 more thing on the road, the lord has 5 to 11 more Guard · *Alone* |
| **Two heaps** (I divide, you choose) | 1 | three doors | a card and a salve · a card and coin. From stretch 3 on there are four things, you see which one the other one wants, and you make the heaps |
| **The wounded man** | 1 | an event | your salve (15% of your Health): he takes 2 to 4 Health from the lord each round while you have half your Health · his purse: 14 to 24 coin and a Guilt · walk on |
| **Two roads** (Which land) | 2 | the sheet that begins a stretch, twice a run at most | two lands, each with its lord, its shape, and its number of fights |
| **What they call you** | 2 | the gear of a lord, three times a run at most | one of two names, a small rule for the rest of the run (below), beside the cards and the trophy |
| **What you leave behind** | 3 | the first fight | a card, Uncommon or better · 3 maximum Health · all your coin (20 at least) · or the gatekeeper, for the pay of a fight |
| **The lord makes ready** | 2 | nothing: three enemies of the stretch carry out an order each | The lord begins with 15% less Health, and has 3 of 5 preparations: Guard, more Health, 1 more card in round 1, a stronger first attack each round, 1 card less for you in round 1. Each is undone if you slay the enemy who carries it out. One you let go, or who gets away, has done it |

**The names.** *The Patient*: the first card left in your hand stays there and costs 1 less in the next round. *The Butcher*: an enemy you slay heals you by 4, one that gets away pays no coin. *The Open Hand*: an enemy
you let go heals you by 8, every other win pays 2 coin less. *The Early*: 2 more cards in round 1, 1 less in round 2. *The Dreaded*: every enemy starts with 3 Fear and 4 Guard. *The Close Fist*: prices a quarter
lower, 1 coin less for a win. *Twice Buried*: once in a stretch what would kill you leaves you with 1 Health, and your maximum Health falls by 4, once.

### Two more ways to win a card

Beside 1 of 3 cards, three sets, and three piles, with a weight of .9 each. No special way comes twice in a row.

- **The dear card.** 1 card, a rarity better than you could expect, with a price you see: a Guilt, a Doubt, 4 or 5 maximum Health, or 2 cards of your own.
- **Six on the table** (from stretch 2). You take 1 card, then the lord takes 1, until each has 2. Under each card stands what it does in the lord's hand. The lord takes the one that would hurt you most, and plays the two
  against you in the last fight, one of them every third round. The second card you take is a debt, as with sets.
- *What the enemy showed you* was built and taken out again: it laid a card of yours beside a card of the enemy that did nearly the same, and nobody could see what the two had to do with each other.

### Other kinds of pay, 7

In 4 of 10 stretches one fight pays one of these in the place of cards, coin, gear, a lesson, or a salve. The sheet of the fight says which.

| | |
|---|---|
| **Two of your cards become one** | 2 cards, Common or Uncommon, become 1 that does what both do and costs what the dearer one costs |
| **A card becomes another** | 1 card becomes another of the same rarity, by chance, and is upgraded |
| **A mark on a card** | one of three, for the rest of the run. *First*: in your hand at the start of every fight. *Light*: 1 Effort less the first time in a fight. *Held*: it stays in your hand until you play it |
| **A card lent to you** | 1 of 3, Rare or better and upgraded. It goes back when the lord is beaten |
| **A card of the lord's own** | the trophy of the lord of this stretch, now. The lord then leaves none |
| **A card a second time** | a second one like a card of yours, Rare at most |
| **A card, but later** | 1 of 3 cards. It comes upgraded, after 2 more wins |

The names (above) and the coin for scars are two more.

### What happens on the way, 13

Before one step of every second stretch, unannounced. Five of them come from something you did in this run, and come more often than the others once you did it.

| | Remembers | The choices |
|---|---|---|
| **Something of yours** | a card you removed | take it back, upgraded · pay the child · 1 Nerve less |
| **Word has gone ahead** | a keeper by the road from whom you bought nothing | coin · Health |
| **The heir** | the last lord you slew | coin · your next enemy is 1 level higher |
| **A debt remembered** | a job you kept | heal · coin |
| **A debt remembered** | a job you lost | Health · coin |
| **The bridge is down** | | Health · your next enemy starts with Guard |
| **An open grave** | | coin and a Guilt · 1 Nerve |
| **A cart without a driver** | | heal · coin |
| **Fever** | | Health · 1 card less each round in your next fight |
| **The pack is wet** | | one of two of your cards is lost · keep both for Health |
| **An old soldier** | | one of two of your cards is upgraded, for Health · go on |
| **A dry barn** | | sleep now and not at the camp · go on |
| **Two of theirs** | | pay: your next enemy has a fifth less Health · take their purse: your next enemy has Guard · let them pass |

## Enemies

- They come from the pools of the place, as on the map. No enemy stands in a stretch twice, and an event of the stretch never leads to one of
  its enemies. An enemy you have not met comes before one you have. In stretch 1 the first two steps hold enemies of stage 1, the rest at most stage 2.
- The fallen hall has one enemy of its own, the Revenant Knight. He is its lord, and the others come from the old road and the battlefield.
- **Level.** Every fight adds 3 points, a beaten lord 8. 20 points raise all enemies by 1 level (on the map it is 12). A stronger enemy and a lord are 1
  level above the others. A fight you yielded adds its points too: else yielding would be the way to a weak lord.
- **Later stretches.** From stretch 4 on, every stretch adds 5 % Health to all enemies, and those who can break do so 8 % later, down to 40 % of their usual breaking point (`RULES.late` in `fight.js`). The box of the level says both numbers. Table: `design/BALANCE.md`.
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
| A fight, of 9.6 | 4 | 2.4 | .95 | .65 | 1.6 |

- A stronger enemy pays cards (3.5), gear (4), or both (1.2). A lord pays cards, gear, coin, and a trophy.
- Two fights in a row may go without a card, a third may not.
- Coin is 38% of what the map pays for an ordinary enemy, 50% for a stronger one, 60% for a lord.
- A trophy comes with 30% of the ordinary fights and 60% of the stronger ones.
- No lord opens a new school. Cards of every school can come instead.

### The draft (`draft.js`, `data/kin.js`)

- **Every school.** An offer draws from your own schools (1 each), the common cards (.6), and every other school (.12 before you hold a card of it, rising to 1 with the third card). At the start of a run about half of what is offered is of your own schools, 1 in 8 common, and a good third of others. So the
  offers follow what you take. A card of two schools comes most often if both are yours, or stand in your deck with 2 cards each, and now and then if one of them is yours.
- **A card that needs something does not come alone.** `data/kin.js` names 21 things a deck can rest on (Bleed, Hex, Companions, Heavy cards, Litany, Oaths, Rites, and so on), which cards
  bring each of them, and which are worth nothing without it. Such a card of another school is offered alone only once your deck brings enough of what it needs. `node play/game/data/check-kin.js`
  checks that every card has been looked at; a new card is added there.
- **Oath and Foul never meet**, here and on the map: whoever has an Oath in the deck, or the Sworn Sword as a school, is offered no Foul card or school, and the reverse (`clashes` in `run.js`).
- **Ways to lay out cards**, shown before the fight: these three, and three more (*What is new in a stretch*). The special ones never come twice in a row, and not with the first cards of a run or at a lord.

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
- **Everybody you pay is a person.** The <!-- EXPANSION 6a: was 49 --> 74 keepers of the map (`design/world/living/KEEPERS.md`) stand here too, each with their own offers, temper and payment. What
  belongs to the map (news, Favour, errands) is replaced for each of them in `data/road.js`, and for everybody by one table (THE PEOPLE OF THE ROAD, below). Where the map's keeper asks for fresh news, the
  same person asks for Nerve here. The Mess Sergeant tells you how the lord of the stretch fights; the Chapman and the Bath-Keeper show you its hidden steps. Nobody comes again within five meetings, and who knows you asks 10% less.
  <!-- EXPANSION 3K, changed by 6a --> All 39 tempers are met here. Ten that spoke of the map, a realm, or Renown have a rule of their own (`data/x6a.js`, `TEMPERS`). A Crooked keeper stands only by the road alone, and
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
- <!-- changed by EXPANSION 6a --> Gear that did something only on the map does something else here, and the piece says what. The laws of the lands do not hold here: a stretch has conditions in their place.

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

<!-- EXPANSION 4F begin -->
## THE RUN

What lasts a whole run. The rules are in `play/game/x4f.js` (numbers: `RULES` at its top), the lists in `play/game/data/x4f.js`, the cards in
`design/cards/expansion-4f.js`, the sheets in `play/game/ui/x4f-view.js` and `.css`, the checks in `play/game/x4f.test.js`. Everything drawn by chance
is drawn from the seed of the run. A run saved before this part existed goes on without it.

- **The rival.** One of nine for the whole run, met once or twice in place of an ordinary fight, and once as the lord of stretch 4 or 5. Sets out
  with 1 card of a theme, has 1 more with each stretch, and takes 1 of the cards you leave in each stretch, after a wish of their own (told when you
  hover over the rival). The cards stand in the rounds of the enemy's own plan. First meeting: over when the rival has a quarter of all Health left. Second:
  the rival breaks at a quarter too, and can be slain. As a lord the rival does not break. Winning pays 1 of 3 cards out of that deck, upgraded at the end.
- **Those who come back.** An enemy who broke may come back in a later stretch by name, 1 level higher, with the coin of the last fight and one
  thing learned (Guard, not to break, or a card of yours). One you let go comes as an enemy or as a friend: a warning, a card, or a companion for the fight with the lord.
- **The Year.** One of eight rules for the whole run, told on the first sheet. It turns into another when stretch 4 begins.
- **The beginning.** Before the first step, 1 of 3: each puts 3 cards of one theme in the place of 3 Strikes and Guards. The first is of a school of your own.
- **Things to carry.** In place of an ordinary fight, from stretch 2 on: 2 of 6 loads, of which you may take 1. It lies in the deck and pays after the next lord, or after the second.
- **The bargain.** After about a third of the lords, 2 of 6. Its price is written beside it, and falls once. One at a time.
- **Hardships.** From stretch 5 on 1 with each stretch, at most 3 at a time. Each names the deed that lifts it.
- **Cards that are not finished.** 8 of them. After so many plays each becomes another card. An offer holds one now and then.
- **The bet.** Before about half of the lords while the rival lives: the rival tells how the fight with the last lord went, you name what is counted.
- **The one who came before.** The last character who died here after the first stretch, with the deck of that day, once, in place of an ordinary fight.

No two of ten runs in a row have the same rival and the same Year. What takes a place inside a stretch (those who come back, the things to carry, the one who came before) is an entry of `GAUNTLET_EXTRAS`, and a stretch has at most one of those. The rival is no entry of that list: `placeRival` in `x4f.js` puts the rival beside it, in place of an ordinary fight that nothing else has taken.
<!-- EXPANSION 4F end -->

<!-- WOLFSKIN B begin -->
**What came with The Wolfskin.** One more of nearly every kind, for every character: the rules *Turn and Turn About* and *You Feel It Tomorrow* (the terms `wfTides` and `wfLate`, in the block WOLFSKIN B of `fight.js`), on the way *A coat with two sides*
(for the next fight: the first attack of each side in a round deals 4 more, or Guard cards give 3 more on both sides, or 5, 7, 9 coin), the beginning *Bodvik’s Other Shirt* (three two-sided cards), the bargain *Your Wounds, in Good Hands* (you heal up to 7 of what each fight
cost you, and the next lord has as much more Health), and the unfinished card *A Dog, or Something Like One* (7 plays), which attacks in one round and guards in the next and becomes *Rauka*.
<!-- WOLFSKIN B end -->

<!-- EXPANSION 6a begin -->
## THE PEOPLE OF THE ROAD

Everything the Journey has comes up here as well: as it is, or in a second form, or not at all with a reason. The rules are in `play/game/x6a.js`, the words, numbers, and tables in
`play/game/data/x6a.js`. Strangers, days, people, pursuers, followers, and gear are read from the lists of the Journey, so whoever is new there is met here too.

**Nothing makes a stretch longer.** What comes in takes the place of something: a stranger that of an event, doors, a job, or a keeper by the road; a pursuer that of an ordinary fight. A day, and a
stranger beside the market, lie on the sheet of the market. There are at most 2 meetings in a stretch. In a run begun without what lasts a whole run (`plain`) there is none of it.

A rare event is likelier here than on the map (`TIER_W` in `gauntlet.js`):
a run of the Gauntlet draws an event or two of the road where a run of the Journey draws dozens, and with the map's weights the rarest would come up less than once in 15,000 stretches.
Every window has a way on: where all its choices are closed, `lay()` adds *Go on*.

| What | How many | How it comes here | How often (40 runs of 8 stretches) |
|---|---|---|---|
| Strangers | 60 | As a step of the road, or beside a market. Two who have one thing each to offer stand on one sheet, and you have time for one. Five remember what you did: they come in a later stretch, before anybody else | about 1 in 2 stretches |
| People of the road | 18 | A step of the road, with what they ask and give. Whoever you helped gives you one thing for nothing the next time. Whoever you wronged wants it back with more, or your word for it, or a fight | 1 in 4 to 5 stretches |
| Who wants to come along | 10 | A follower who has heard of you, for coin | 1 in 30 stretches |
| The seat of a lord | 4 choices | In the stretch after the lord: whom you leave the land to | 1 in 15 stretches |
| The end of a land | 12 | In the stretch after the lord, in the place of the seat: the last choice each kind of land has in the Journey | 1 in 15 stretches |
| Wardens on the road | 4 choices | A rope across the road: pay, say your name (after 3 lords), ride with them, or fight. Nobody walks past | 1 in 30 stretches |
| Your name | 2 | A challenger (after 2 lords), or a town that pays you to go (after 2 Foul deeds) | 1 in 50 stretches |
| A day at the market | 68 | Its name and its rule stand under the name of the market, its offer above the stands | half of the markets |
| Pursuers | 9 | Somebody you killed had kin, a promise was broken, a grave was opened. You are told once. In one of the next two stretches he or she stands in the place of a fight | every second run that gives a cause |

### Somebody is after you

What sends somebody: a lord, a kin, a rival, or a holy man you killed; a promise or a debt you did not keep; a Foul choice; a hand laid on the dead or on what is holy. The chance is small for each
deed (`RULES.hunt.p`), never two at a time, and 2 stretches lie between one and the next. Each of the nine has a way around the fight beside the fight: coin for those who take it, more with their level;
a beating for Cynewulf; for Uthe, a grave that is closed again; and for the three who take no coin something harder (Will or Presence 4 and a point of Nerve, or 10 Health). Whoever you pay
does not come back. A win pays 1 trophy more.

### The table of translations (`TURNS`)

One table for strangers, days, people, keepers, services, events, and doors. The sheet says what happens here, never what would happen on the map.

| In the Journey | Here |
|---|---|
| Sites of the map are shown | The hidden steps of this stretch are shown, and those of the next from 3 sites on. Seats of lords, and sites held by enemies: you are told how the lord of this stretch fights |
| You carry fresh news | The hidden steps of this stretch are shown |
| The favour of a realm rises or falls | Every price at one market or keeper is 30% lower for 1 point, and 50% lower for 2. At a market it is this one, else the next. For a point lost every price at the next one is 30% higher |
| Every keeper of this town asks less today | Every price at this market is lower, or at the next one |
| Your Renown rises or falls | In your next 2 fights for each point, the enemy starts with 4 Fear. For a point lost, the enemy starts with 6 Guard |
| A load of goods to carry | The same load: a card in your deck. It can be used up in a fight, sold to a trader, or brought to a keeper who asks for it |
| No Dread is added to your deck until you have left the next land | No Dread is added to your deck until you have beaten a lord |
| The next enemy that bars your way lets you pass | The enemy in your next fight plays no card in round 1 |
| Days pass | The lord of this stretch gains Guard for the last fight: 4 in the first two stretches, 6 in the next two, then 8 |
| Whoever is after you falls days behind | Whoever is after you goes home |
| The other law of the land holds | The lord of this stretch starts the fight with less Health |
| A shop opens with 3 things at half price | Every price at the next market or keeper is 50% lower |
| You leave a card under the stone and take one of those there | The same |
| The lots of a garrison are drawn | The same |
| You may take all 3 pieces of a harness | You may take 1 of the 3 |

What an offer is paid with, and when it is free:

| In the Journey | Here |
|---|---|
| Fresh news | 1 Nerve: you tell what you have seen |
| A promise: an errand of the town | A promise about your next fight. Broken, it adds 1 Guilt to your deck |
| A load of goods | The same. The offer is there when you carry such a load |
| Nothing, while the realm favours you | Nothing, while you carry a job |

What gear, followers, and traits do all the time (`KIT`):

| In the Journey | Here |
|---|---|
| The risk of an attack in camp is lower or higher | A rest in camp heals more Health, or less |
| Paths, fords, and passes take a day fewer | You start every fight with 3 Guard |
| Ways over land take a day fewer | You draw 1 card more in round 1 of the fight with a lord |
| Every way takes 1 day | You draw 1 card more in round 1 of every fight |
| No toll at a crossing | The first enemy of each stretch starts with 3 Fear |
| Coin when the favour of a realm rises | Coin when you keep a job or a promise |
| You carry a light | You see what waits at the next hidden step of the road |
| The law of a mine | Left out: that law does not hold here |
| You can go off the road | You see what waits at the next hidden step of the road |
| You know the kind of every site near you | You see what waits at every hidden step of the road |
| Something for you when you first enter a town | The same when you come to a market |
| You are told of sites there | The hidden steps of this stretch are shown |
| He grows with the towns you enter | He grows with the markets you come to |
| Fen-Water for every ford, ferry, and bridge | Fen-Water at the start of each stretch |
| After 3 crossings he brings something up | After 6 steps of the road without a fight |
| You cannot make camp | You cannot rest in camp. The other things can be done there |
| The favour of the realm falls when he joins you | Every price at the next market or keeper is 30% higher |
| She goes home after the first lord you fight | After the third |
| A city you enter with her | A market of a city |

Ten tempers have a rule of their own here (`TEMPERS`), four memories of a keeper as well (`MEMORIES`). A keeper who asked for a day's wait asks for 2 won fights.

### What else is new at a keeper's

- **Somebody for hire** now and then lies among the offers: the ten people of `HIRES4`, in the place of something that was drawn.
- **A load.** A trader sometimes sells one (3 in 10), and buys the one you carry. Six keepers have an offer that is paid with a load. It is on the menu when you carry one.
- **A pardon** at a shrine, while somebody is after you: 26 coin, and the pursuer goes home.
- **Wishes** of the six followers of expansion 4D can be granted: a market of a city, three nights in camp, a pay at a keeper's, a piece of gear, two beasts let go, a lord.

### What stays out, and why (`OUT`)

- **Crossings.** A toll, a guard, or a ford at the border of two lands. Here the next step is given. In their place stand the man with the ledger (*What you leave behind*, above) and the rope of the wardens.
- **Caches.** A place of the map that is found and dug up. Gear and coin without a price: here somebody guards them.
- **The board of errands.** The errands of a town lead to another place. Here somebody on the road has a job for you.
- **Trade in goods.** Goods are bought in one land and sold in another. Here a trader now and then has a load, and another one buys it.
- **The travellers who race you.** The 9 travellers of the map, who race you to a place. Here one rival holds cards against you for the whole run (x4f.js).
- **The acts of the realms.** A bounty, a raid, a border given up, and a price on your head hold at a place of the map until a day. Here a job pays for a fight, and somebody may come after you.
- **The Writ.** A commission: fights in one realm by a day. Here it is a job.
- **Whoever opens a gate for you** at a deed of a land: with the states of a land, part 6b.
- **Camping where you like**, and the risk of it. Here the camp is a step of the stretch.
- **The work of followers**: part 6b.
- **War, fever, hunger, and a fair**, and what can be done about them: part 6b.
- **Four followers**: each comes with an Ordeal.
- **Eight pieces of gear** that no run of the Journey can draw either (their `wants` is not built).
- **One thing the Pedlar does**: he keeps a thing for you for 15 days. There are no days here, and he is not met twice with the same ware.
- **Two offers of a trade that no keeper has**, in the Journey either.

### For whoever adds something

`node play/game/full-set.test.js` takes every list of the data and proves that each entry, and each offer, can come up here. Something new fails it until it has its way in. Then either its effects are already
in the table, or the table gets a row, or `OUT` gets a line with the reason. `node play/game/x6a.test.js` tests what is told in this chapter.
<!-- EXPANSION 6a end -->

<!-- EXPANSION 6b begin -->
## THE STORIES AND THE STATES OF THE MAP

The Ordeals, the leads, the states of a land, what can be done about them, and the work of followers are those of the map, read from the same data: `data/stories/`, `data/leads.js`, `data/troubles.js`, `data/deeds.js`, `data/work.js`. What is added to one of these lists
comes into the Gauntlet by itself. The rules are in `play/game/x6b.js` (the Ordeals) and `play/game/x6b-land.js` (the rest), all numbers and all second wordings in `play/game/data/x6b.js`, the windows in `play/game/ui/x6b-view.js` and `.css`. `x6b.test.js` plays every story to each of its
ends, and `full-set-6b.js` checks that everything of these lists comes up or stands there with the reason why not. Everything lies in the place of a step of the same kind. No stretch gets longer by it, and every sheet can be saved.

**An Ordeal.** The first begins in the first stretch of half of all runs and in the second of the others, and four times out of five it is a story of this character. The next one begins two stretches after the end of the last, and you choose one of two. It lasts 2 to 4 stretches, 2.4 on average. One in eight is over within a stretch, and 3 of 100 take longer than four.
- Its places stand on the strip with a golden flag, in the place of an event, a door, a job, a keeper, or a fight. A place that is far away on the map comes later. Where its last enemy is a boss, he may be the lord of the stretch.
- What happens on its road comes in the place of an event, at most twice in a stretch, or before you camp, or in the place of a fight. A scene without which the story is not understood comes before a fight where the road has no other place for it, once in a stretch. An Ordeal has 2 or 3 such scenes, and 5 or 6 windows from its beginning to its end.
- It has to be answered. "Walk on" is there only where you can pay for none of the choices, or where a step says that you may come back with more.
- An enemy you let go tells you something: once in a stretch one wrong answer to the question of the story is ruled out.
- Its rule is about how you fight and trade: not to kill, not to let anybody go, to win within 4 rounds, to buy little. What it did stands on the next sheet. The strip shows its picture and its number, the sheet of a fight its rule.
- Nothing that was read comes up again: passages, rules, and what was learned are shown once, and again only by hovering over its picture on the strip.
- The words that differ from the map are the field `g` in a story (`play/game/data/stories/README.md`).

**A lead.** Somebody who sells, somebody with a job, or a man who dies tells you of a place (never more than one at a time, never one twice in a run). Two steps or more later stands somebody who knows more, and who wants coin, time, or something you can do. Then the place itself, with two or three things to do there.

**The states of a land.** Each is a rule of one stretch, from the second on. All together they come in about 13 of 100 stretches, each of the first four in about 3. Its people stand among the enemies. What a clever player has of it:

| State | What it costs | What it gives |
|---|---|---|
| War | Prices 15% higher. An enemy who gets away warns the lord: he has 5 or more Guard | Each enemy you slay leaves you arms: your attacks deal 1 more in this stretch, up to 2 |
| Fever | Prices 25% higher. After the 4th round each round costs 2 Health, up to 12 | Each enemy has 20% less Health. A quick deck walks through |
| Hunger | Prices 20% higher. A rest heals half. Whoever breaks pays no coin | Enemies who can break do so at 35% of their Health. A slow deck gets its cards without long fights |
| The Fair | Half of your coin is gone when you camp | A market with prices 20% lower, and every fight can be raised. Spend all of it |
| The Empty Seat | The lord is 2 levels higher and does not break, if anybody took the seat | Whoever broke last before the camp is the lord. You choose whom you meet, and what you have seen of the cards |

At one step of a land with a state, and in 7 of 10 sieges, stand two of the deeds of the map: one of them is always open to you. Most cost coin or a fight, pay at once, and end the state. To go on costs nothing.

**The work of followers.** The camp offers three things. If you have followers, one of them does one of the three (in a third of the camps two of them do, where there are two). You rest for half then. Before a lord a follower may also leave you: for a look at the next land, to get in first, to go ahead and buy. Then you meet the lord
without that follower, and the card that belongs to him is gone for that fight. He is back when the next stretch begins.

**What an effect of the map is here** (`HERE` in `data/x6b.js`, the one table for leads, deeds, and work):

| On the map | Here |
|---|---|
| A day | The lord starts with more Guard: 2, and 2 more for each grade of the stretch |
| Favour | At the next market or keeper everything costs 30% less, or 50% less for two points. A point lost: as much more |
| Renown | The enemy starts your next 2 fights with 4 Fear, or your next 4 for two points. A point lost: with 6 Guard |
| What holds for some fights | It holds for 4 at most |
| Coin, maximum Health | Half |
| All your Health | Half of your maximum Health |
| Several cards to remove or to upgrade | One fewer |
| A load | Its price in coin. Nothing where the follower who knows how is with you |
| Foul, or a hunter | Somebody of those who hunt you stands in the next stretch in the place of a fight, 1 level higher |
| Traits that speak of roads | `TRAITS`: *Old Paths* shows the hidden steps, *The Grey Mare* keeps the enemy from a card in round 1 of the first fight of each stretch, *Rearguard* leads one more follower |

**What stays on the map:** seven deeds that need a realm, a town gate, or how well known you are; watching a camp, except when an Ordeal asks for it; keeping a holding. The reasons are in `OUT`.
<!-- EXPANSION 6b end -->

## Not built yet

What belongs to a whole run (parts 4 and 5 of `NEXT.md`), unless it is told elsewhere in this file.

The nine rivals of the map (`design/world/living/WANDERERS.md`) may stand here as gatekeepers. Approved on 30 December, to be built once the designer has
judged the mode as it is, so that one thing changes at a time. <!-- EXPANSION 4F --> Built with THE RUN, above: each of them can be the rival of a run.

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

### What is new in a stretch (31 December)

It was to change what a stretch is like, not what it pays. So the ordinary lesson is dealt more seldom (.65 against 1) and gear a little oftener (.95 against .8), because three of the new kinds of pay
and two of the things on the way bring upgrades. The five older shapes have a higher weight than the new ones, because there are more things beside them now, and a stretch without a market has to stay as common as it was.

What a stretch pays, over 960 runs of five stretches each before and after, 80 for each of the twelve characters, every run with a seed of its own (the fights are won with a drawn loss of Health, so that every run gets as far):

| A stretch | Before | Now | |
|---|---|---|---|
| Cards | 3.99 | 4.07 | +2% |
| Upgrades | .91 | .93 | +2% |
| Removals | .37 | .39 | +4% |
| Coin earned | 76.4 | 76.6 | 0% |
| Health healed | 23.1 | 23.3 | +1% |
| Gear | 1.65 | 1.61 | -3% |
| Coin spent | 29.4 | 32.9 | +12% |
| Burdens | .12 | .15 | +27% |

One standard error is .5 for cards, coin and healing, 3 for upgrades and removals. More is spent because some of the new things cost coin.

How far runs come, with real fights (the plain bot, seeds 1 to 25 for each character, 300 runs before and after):

| | Before | Now |
|---|---|---|
| Mean stretch a run ends in | 3.08 | 3.03 |
| Past stretch 1, 2, 4 | 83%, 61%, 15% | 81%, 60%, 14% |
| Score | 119 | 116 |
| Fights a stretch, Health lost in them | 5.11, 16.6 | 5.13, 16.7 |

```
mean stretch   before  now              before  now               before  now
sworn          2.8     2.2   executioner  3.6     3.4   boundswalker  3.8     3.9
sellsword      3.6     3.5   crone        2.5     3.1   stonekeeper   2.8     2.4
penitent       2.3     2.1   sergeant     3.7     3.6   drover        4.0     4.1
huntsman       2.7     2.5   deserter     3.0     3.2   reliccarver   2.3     2.3
```

With 25 runs for each character a difference below .8 is chance.

How often each thing comes, in 100 stretches after the first: nothing new 13. The Night March 5.7, The Siege 4.6, The Hunt 4.4, The Empty Land 3.4, Two Lords 3.0. The Fog 2.8, The Wounded Lord 2.7, the lord on the road 2.7,
Three at the Gate 2.6, The Worst First 2.5, Two Markets 2.0. The ten rules .9 (Few and Finished, which gives many upgrades) to 2.6 each, 20 together. The decisions 1.1 to 4.8 each, 31 together.
Something happens on the way in 54 of 100 stretches, another kind of pay lies in 36 (4.0 to 5.5 for each kind).
