# Your hand in it: deeds, loads, ties, and Renown

Step 2 of the living land (`LIVING.md`, sections 3, 4, and 11): the design, and the catalogue of what was built. The rules are in
`play/game/deeds.js`, the content and every number in `play/game/data/deeds.js`, the cards in `design/cards/hand.js`, the screens in
`play/game/ui/deeds-view.js`, the check in `play/game/deeds.test.js`. Where this file and the data differ, the data is right.

## The idea in five lines

- A trouble used to be weather. Now a town in it shows what you could do about it, beside its services, in the same form.
- Every deed shows its price, its gate, what you get, and **what it does to the trouble, before and after**.
- For each trouble there is a way to profit, a way to end it, a way to help one side, a way to help the people, and the way past.
- What you take on lies in your deck: a load you can spend in a fight, a tie that acts by its own logic.
- What others saw you do travels at a rider's pace, and changes what the next town and the next enemy do.

## A. Deeds

**A deed is a rectangle on the sheet of its place**: a town, or a gate that is shut. It comes before the services. A town shows at most
three deeds of its troubles and one of your name; those you can do come before those you cannot. A deed is done once for a trouble at a
place. After it the place is met again as it now stands, so there is no end to a deed but the sheet you came from. A fight won in a deed counts
for the growth of enemies as every won fight does.

**A gate** is an attribute, and reads "Presence 4: you 3, the Poor Knight 1". One lender at most, for 1 point: a follower or a piece of
gear that belongs to that attribute (`LENDERS`). Some gates are soft: who does not pass pays another price (coin, or a fight).

**Foul deeds** are marked so. An Oathbound character cannot do them.

### War

| Deed | Where, when | Price, gate | You get | The trouble | Whose deed it is, and why not always |
|---|---|---|---|---|---|
| **Take their coin** | A town of either realm at war | The tie *The Banner* | 8 coin for each fight won in the lands of the war. Favour +1 with that realm, −1 with its rivals | The town the host goes for falls 10 points more or less often. Before a city: the siege 2 days longer or shorter | Who fights in those lands anyway. Enemies there no longer break, so each fight is longer; the other side is closed to you |
| **Change sides** (Foul) | A town of the other side, with the Banner | *Turncoat* | 30 coin, and the Banner of this side. Renown −2 | 20 points, or 3 days | Who needs coin now and never had Fear in the deck |
| **Give the Banner back** | A town of your side, not on the day you took it | Favour −1 | You are rid of the Banner | None | Who lives by enemies that break |
| **Speak at the council** | A town or a city of either realm | 20 coin, 3 days. Presence 4 or Wits 4, or Renown 3 there | Favour +1 with both realms, Renown +2 | The war ends in 3 days | Who can be heard. It ends the Banner's pay and the price of arms too, and for three days your promises and every other trouble go on without you |
| **Carry word through the lines** | A besieged gate | Finesse 3: unseen. Else a fight | 1 of 3 cards, Favour +1, Renown +1 | The town falls 25 points less often, the siege is 3 days shorter | The quick |
| **Hold the gate** | A besieged gate | The days until the last assault, then a hard fight with no yielding: win, or stand 6 rounds. Might 3: the enemy plays no card in round 1 | 2 Health for each day of waiting, 1 of 3 pieces of gear, Favour +2, Renown +3 | The town stands, and the war ends | The strong, and the hurt who can still win one hard fight. Not under the Banner of the besiegers |
| **Open the gate** (Foul) | A besieged gate, not a city's | 30 coin, or Finesse 4 | 50 coin, 1 of 3 pieces of gear. *Guilt*, Favour −2, Renown −3. Under the Banner of the town: *Turncoat* too | The town falls today and lies in ruins: its services are gone for the run | Who needs it now and will not be back |
| **Bring down the captain** | A besieged gate | The Free Company's Captain and his four, a boss of the level of the land, with no yielding | Its trophy, 1 of 3 pieces of gear, Renown +4 | The war ends today | The grown character |

### Fever

| Deed | Where, when | Price, gate | You get | The trouble | Whose deed it is, and why not always |
|---|---|---|---|---|---|
| **Pass the cordon** | A town shut by fever | 15 coin, or Will 3 | The town is open for this visit | None | Who needs a healer, or carries physic: it sells there at its dearest |
| **Bring physic** | A town in fever, or its shut gate | A load of physic. With the Herb-Wife you keep it | 1 of 3 cards, Favour +1, Renown +1 | The gate is shut 4 days less. A village is never left empty | A carrier. The same load sells for about 30 coin inside |
| **Stop the cart** | A town in fever, or its shut gate | The Plague Cart, 1 level stronger. Once in a fever | The coin and the cards of the fight, Renown +2 | The fever strikes no further town | The fighter. A fight against Bleed and Wounds |
| **Ride against the Pale Rider** | A shut gate, once the fever has moved on or from day 18 | The Pale Rider, a boss of the level of the land, with no yielding | Its trophy, 1 of 3 pieces of gear, Renown +4 | The fever ends in every town today | The grown character |

### Failed harvest

| Deed | Where, when | Price, gate | You get | The trouble | Whose deed it is, and why not always |
|---|---|---|---|---|---|
| **Share out your grain** | Any town or village of the hungry lands | A load of grain | 8 coin, Favour +1, Renown +1. A village that has shut its doors opens for this visit | 3 days less. This village is never left empty | A carrier. The same load sells for about 26 coin there (and then costs 1 Favour) |
| **Open the tithe barn** | A town of the hungry lands | Presence 4 | Renown +2. The Hungry Child joins you if there is room. Favour −1 | No village is left empty | Who can be heard, and does not live by the lord's Favour |
| **Stand before the barn** (Foul) | The same | A fight against the hungry | 25 coin beside the fight's, Favour +1, Renown −1 | Each village is left empty 1 in 3, after this 2 in 3 | Who serves whoever pays |
| **Drive out the Famine** | A town or a village, once the hungry are on the roads | The Famine, a boss of the level of the land, with no yielding | Its trophy, 1 of 3 pieces of gear, Renown +4 | The hunger ends today, and the lands are as hard as before | The grown character |

### Fair

| Deed | Where, when | Price, gate | You get | The trouble | Whose deed it is, and why not always |
|---|---|---|---|---|---|
| **Enter the lists** | The town of the fair | 10 coin. Might 3 or Finesse 3. A strong fight | 1 of 3 pieces of gear, Renown +2. A patron offers the tie *The Colours*, or 15 coin | None | The fighter |
| **Work the crowd** (Foul) | The same | Finesse 3 | 28 coin, Renown −1 | The fair closes 3 days sooner | The quick, who has bought what they came for |
| **Pay the criers** | The same, with a name above 0 | 10 coin | Every town has heard of you from today | None | The one with a name worth crying. Later deeds travel at a rider's pace again |

### A realm in trouble, and your name

| Deed | Where, when | Price, gate | You get | Why not always |
|---|---|---|---|---|
| **Take the Writ** | A town or city where a trouble stands | Favour +2 there, or Renown 3 there | The tie *The Writ*: win 2 fights in the lands of that realm within 20 days, then 24 coin and Favour +1 | It binds your road to one realm for a while |
| **A follower asks to join you** | A town that has heard of Renown 3, and again at 6 | Room for a follower | A follower, for nothing | It is dealt, not chosen, and takes the place of one you would choose |
| **A challenger** | A town that has heard of Renown 5; the next one after 8 won fights | A fight, 2 levels stronger | 1 of 2 pieces of gear, Renown +1 | Leaving the town without the fight costs 1 Renown |
| **They pay you to go** | A village that has heard of Renown −3 or less | You leave now | 12 coin | Its services are what you give up |

### Tidings, bought and sold

Two buttons in the block of tidings on a town's sheet, not rectangles, because they are about the block they stand in.

- **Buy tidings**, 5 coin: reports of up to 3 troubles from within 40 days of road (a town tells from within 18). With the Raven it costs nothing.
- **Sell tidings**: each trouble you saw with your own eyes in the last 5 days, and of which nothing is known here yet, pays 8 coin. A town
  that the host is marching on is warned by it, and falls 15 points less often. The button says so.

## B. Loads

A load is a card. You buy it on the market of a town, it lies in your deck, and in a fight you can spend it.

| Load | In a fight (upgraded) | Price where nothing is wrong | Cheap in | Dear in | What a trouble does |
|---|---|---|---|---|---|
| **Grain** | Cost 1. Heal 9 (13) Health | 11 | Market towns, ferries, heaths | Mines, garrisons, ice roads, catacombs | Bread is dear +90%, hunger and flight +200% |
| **Physic** | Cost 0. Heal 3 (6). Bleed, Hex, and Weakened are removed, and 1 (2) Wound for the rest of the run | 15 | Pilgrim roads, standing stones, heaths | Battlefields, mines, garrisons | Fever in the town +80%, its gate shut +160% |
| **Arms** | Cost 0. Your attacks deal 5 (7) more damage this round | 18 | Garrisons, mines, old roads | Battlefields, fallen halls, pilgrim roads | War +40% in both realms, +90% where it stands |

- **Used up:** a load that is played is gone. **Unplayed** it gives 2 Guard, so it is never a dead card; it only takes the place of a better one.
- **The limit:** 1 load. 1 more with a piece of gear in the Pack slot, 1 more with Might 3, 1 more with the Pack Mule. The sheet says which you have.
- **The price** is one figure for all: the land's kind 40% less or more, the week up to 10% either way, a fair 25% less, and the troubles. Nothing is
  ever cheaper than half its usual price. A town pays 80% of its own price, so nothing is gained where it was bought; each load of a kind sold in a
  town takes 20% off the next one there for 10 days. A hover on the price names every part.
- **For sale** are one, two or three of the goods (village, town, city), dealt for the run. What a trouble has made scarce in a town is not sold there.
- **What is paid elsewhere** is known from your own visits, as it was on that day, and from tidings of a trouble, as it was on the day of the tiding. The
  market names the two best with how many days old the word is. It can be wrong by the time you are there. The panel of a town on the map says the same
  for the loads you carry.
- **Selling grain dear to the hungry** costs 1 Favour, once for each failed harvest. The row says so.
- **Why it is a decision:** a load is three things at once: a card for the fight you are about to lose, coin in another town, and the price of a deed
  (*Bring physic*, *Share out your grain*) or of a keeper's offer. It takes one of very few places, and it makes the deck thicker until it is spent.

## C. Ties

A tie is a card that is bound to you: no service removes it and nothing is paid with it. It can be upgraded. What it holds you to stands on the
character sheet and in the Journal. There are three, so a run never holds more than three.

| Tie | The card (upgraded) | What it holds you to | How it ends |
|---|---|---|---|
| **The Banner** | Cost 1, Guard card. Gain 8 (11) Guard. In the lands of its war your attacks deal 2 (3) more damage this round | In the lands of its war: 8 coin for each fight won, and no enemy breaks | With the war, or given back. Broken by changing sides or by opening the gate of the town it fights for: *Turncoat* |
| **The Writ** | Cost 1, once in a fight. Gain 5 (7) Guard, and the enemy gains 3 (5) Fear. In the lands of the realm that sealed it: 9 (13) Fear instead | 2 fights won in the lands of that realm within 20 days: 24 coin and Favour +1 | When it is done, or past its day, without a Burden |
| **The Colours** | Cost 0. Your next attack this round deals 4 (6) more damage. Against a gatekeeper or a boss: 9 (12) | 12 coin for each gatekeeper or boss you beat | When you yield a fight: it becomes a *Shame* |

***Turncoat*** (Burden): cannot be played. When you draw it, the enemy loses all Fear and gains 4 Guard. It hurts most who lives by Fear, and is cured
where every Burden is.

## D. Renown

One number, −5 to 10, beside coin on the strip, in the side panel and on the character sheet, with a wreath as its sign. The hover says what is told of
you, what the place you stand in has heard, what it does there, and what the next step up would do.

- **It is earned** by deeds that others saw, by each lord beaten (+2), by each errand kept (+1), and by a challenge met. It is lost by foul deeds, down to ill fame.
- **Word travels 3 days of road in a day**, as tidings do. Each deed is kept with its day and its place, and a town adds up only what has reached it. A
  place that has not heard treats you as nobody, in both senses: ill fame has to catch up with you too.

| What a place has heard | What it does |
|---|---|
| 2 or more | Taking on a follower costs 25% less |
| 3 or more | A council hears you, a realm trusts you with its Writ, and someone asks to join you |
| Every 3 | The breaking point of enemies in that land is 1 Health higher, up to 3 |
| 5 or more | Challengers come |
| 6 or more | Someone asks to join you, a second time |
| −2 or less | Taking on a follower costs 25% more, and enemies in that land do not break |
| −3 or less | Villages pay you to leave |

## E. The keepers and the days

- **The state of the land reaches the keepers** through the hooks they had (`landState`, `landShift`): `t-war`, `t-fever`, `t-hunger`, `t-fair` for a town, and
  what a follower costs there by your name.
- **Nine days follow a trouble** (`data/days.js`): *The carts come back*, *Dead men's kit*, *They bring everything in* (war); *The bell does not stop*, *They
  burn the bedding* (fever); *A grain cart was stopped*, *Bark in the bread* (hunger); *The bear is loose*, *The hiring row* (fair). They are met nowhere else.
- **Six keepers take a load** for an offer of their own: the Grey Sister takes physic; the Mess Sergeant, the Almoner, and the Parish Priest take grain; the Old
  Master and the Drill Sergeant take arms.

## What was changed after the first measuring

The tables below are from before these changes.

- **Sieges and fairs come more often.** A trouble begins every 2 days, not 3, out of a bag with two wars and three fairs beside one fever and one failed harvest. Up to 3
  wars may run at once, not 2. A siege lasts 11 to 18 days (before: 9 to 15), a fair 16 to 24 (before: 8 to 12). On a given day 20% of the lands are marked by a trouble, before 16%.
- ***Take their coin* is offered in half of the towns at war.** Which ones is fixed for each war of a run.
- **Renown grows faster:** a beaten lord gives 2, not 1, and a kept errand gives 1.

Measured with 80 and 90 short runs a side (standard error of the fights 0.7): the bot that seeks deeds stood before a besieged gate 18 times in 100 runs (before: 1 in 100 in this
sample, 5 in 100 in the large one below) and at an open fair 7 times (before: 0, and 4), and reached Renown 3 in 17% of its runs (before: 3%). The number of fights in a run did not
change beyond chance. The bot keeps no errands, so what those add is not in these numbers.

## What was measured

The plain bot of `sim.js`, ten characters, seeds 1 to 120, on the same seeds before and after this step (1200 runs each side), and 450 runs of a bot that walks
to the places where it knows something can be done (`Sim.seek(true)`, seeds 1 to 45), because the plain bot keeps away from shut gates.

| | Before | After | |
|---|---|---|---|
| Fights in a run | 14.15 | 13.76 | −2.7%, with a standard error of 2.2% |
| Lords beaten in a run | 0.55 | 0.50 | |
| Coin at the end | 262 | 251 | |

By character the change runs from +1.9% (the Sworn) to −8.7% (the Penitent) and −8.0% (the Executioner). One standard error of a single character is 6 to 7%, so
120 runs do not tell whether those two really lose. The bot that seeks deeds fights 14.86 times a run; without this step the plain bot fights 14.44 times on
the same seeds.

**Deeds**: how often one was on a sheet, could be done, and was done. The bot takes a deed it can pay for half the time (a Foul one in four, a fight only
while it is not hurt, a boss only while it is hale and has grown), so "done" says how often a deed is within reach, not how good it is.

| Deed | Plain: met | could | done | Seeking: met | could | done |
|---|---|---|---|---|---|---|
| Take their coin | 1047 | 1047 | 495 | 722 | 722 | 283 |
| Speak at the council | 600 | 125 | 54 | 425 | 155 | 54 |
| Give the Banner back | 333 | 333 | 54 | 234 | 234 | 52 |
| Change sides | 15 | 13 | 4 | 2 | 2 | 0 |
| Carry word through the lines | 1 | 1 | 1 | 23 | 23 | 6 |
| Hold the gate | 1 | 1 | 0 | 23 | 23 | 1 |
| Open the gate | 1 | 1 | 0 | 21 | 18 | 3 |
| Bring down the captain | 1 | 1 | 0 | 23 | 23 | 0 |
| Pass the cordon | 4 | 4 | 0 | 334 | 314 | 163 |
| Bring physic | 54 | 11 | 2 | 703 | 98 | 25 |
| Stop the cart | 40 | 40 | 15 | 461 | 461 | 152 |
| Ride against the Pale Rider | 4 | 4 | 0 | 314 | 314 | 2 |
| Share out your grain | 301 | 13 | 3 | 717 | 37 | 21 |
| Open the tithe barn | 105 | 31 | 11 | 100 | 18 | 4 |
| Stand before the barn | 91 | 88 | 21 | 109 | 101 | 17 |
| Drive out the Famine | 53 | 53 | 2 | 195 | 195 | 1 |
| Enter the lists | 6 | 3 | 0 | 20 | 14 | 5 |
| Work the crowd | 5 | 1 | 0 | 14 | 5 | 3 |
| Pay the criers | 2 | 2 | 2 | 21 | 21 | 3 |
| Take the Writ | 364 | 56 | 17 | 364 | 105 | 41 |
| Someone asks to join | 87 | 54 | 24 | 258 | 89 | 38 |
| A challenger | 11 | 11 | 2 | 46 | 46 | 13 |

Why some are rare:

- **The gates** (siege, cordon): the plain bot walks round a shut gate. The siege itself is rare: 23 besieged gates in 450 seeking runs, against 331 shut by fever.
- **The four bosses**: only a hale and grown character dares them. Fought by the bot with the deck it had after 8 or more fights, it wins against the captain in 33 of
  47, against the Famine in 17, and against the Pale Rider in 14.
- **Bring physic, Share out your grain**: the bot does not plan a load for a deed. A player who reads the tidings can.
- **The fair**: about 9 open in 110 days on the whole continent, for about 10 days each.

**Loads**: the bot buys 0.92 in a run, for 11 coin on average, and only where it is no dearer than usual or where it knows of a better price. Of 397 bought in 400 runs
it played 244 in a fight, sold 68, gave 11 for a deed or to a keeper, and had 74 left when it died. A load sold brought 4 coin more than it had cost (physic
3, arms 5, grain 3), 6 with the bot that seeks deeds. So trade alone makes nobody rich, and a good price is a find. A bot that plays every load at the first gain plays
85% of them and fights 13.97 times a run, not 13.76: a load helps, and does not carry a run.

**Ties**: the Banner was taken 499 times, brought pay for 116 fights (928 coin), and was broken 4 times. The bot does not stay in the lands of a war on purpose, so for it the
Banner is worth 2 coin; who fights there anyway gets 8 for each. Of 17 Writs 12 were kept, of 41 with the seeking bot 27.

**Tidings**: bought 620 times (0.5 in a run), sold 101 times for 872 coin.

**Renown**: the highest in a run is 0 in 55% of the plain runs, 1 in 33%, 2 in 8%, 3 or more in 4%. In runs of 20 fights and more its mean is 1.3; with the
bot that seeks deeds 3.0, and 47% of those runs reach 3. Only 14 of 1200 plain runs fell below 0. So ill fame is a road one chooses, and a name is made by who
goes where the trouble is.

## What was changed against the proposal, and what is left out

- **Run grain** is no deed of its own: buying, carrying, selling dear, and sharing out are what a load does, on the market and in *Share out your grain*.
- **One load in the first place, not three.** The proposal gave each Pack slot a load. With 2 or more from the start the bot always carried; with 1 there is
  something to give up.
- **The head of a siege is the Free Company's Captain**, not the Host as the proposal says: the Host of this game is a man who keeps a lit house and poisons
  the cup, and no army. The two are about as hard for a grown character of the bot (33 and 34 fights won of 47).
- **No gate of Health before a boss.** What is fought, its level, and that one cannot yield is said; whether to dare it is the player's to judge.
- **A load is no dead card** (section 3 of `LIVING.md` had it as one; the ruling in section 0 came later).
- **The council ends the war** and does not only shorten it. A shorter war could not be seen from the road.
- **Who is killed in a deed is dead.** The captain, the Famine, and the Pale Rider head no later trouble of that run, and a stronghold that was dealt to one of them has another lord
  (`S.map.fallen`). It also holds the other way: who fell in his own stronghold cannot be fought in a deed.
- Left out for later, as asked: audiences, charts, offices as a system, holdings.
