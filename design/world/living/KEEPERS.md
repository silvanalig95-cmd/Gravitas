# Keepers with a character: what was built

This is the catalogue of the part of the living world that LIVING.md describes in section 12 under "Keepers with a character": the people who keep
the services, the week, the day of a town, and strangers. It lists every keeper, day and stranger with what makes each one a decision, and says
how the rules work, where they live, and what is left for the owner to decide.

The content is in three data files, `play/game/data/keepers.js`, `days.js` and `strangers.js`. The rules are in `play/game/keepers.js`. The check is
`play/game/keepers.test.js`. The tables below are written from the data; where the two differ, the data is right.

## How it works

**A keeper is a person dealt for the run.** Each service of a town, and each lone healer, smith, trader, trainer, shrine or place to rest on the map,
is kept by one of 49 people. Who it is follows from the run's seed and the place, so a second visit and a saved run find the same person. A keeper has:

- **a name and a line.** The given name is drawn from the names of the realm the place lies in ("Tulva the Herbalist", "Yrsek the Leech"). Two keepers
  of one town never share a given name.
- **a menu of three to five offers:** offers of the trade, the keeper's own versions of them, one or two drawn from the trade's longer list, and
  **one offer nobody else has**.
- **a want:** what the keeper takes in payment. One line on the sheet says it, with its symbol.
- **a temper,** in one word on the sheet: **grasping** (asks 20% more coin), **fair**, or **open-handed** (asks 15% less). A keeper who is fair or
  open-handed **knows you** on a later day once you have paid there, and asks 10% less. A grasping keeper does not. (24 more tempers since: see "More tempers" below.)

**What a keeper may take in payment.** Coin, Health and Nerve are prices the game had. These are new, and each is shown before the choice, in the
place where the coin stands:

| Price | What happens | Symbol |
|---|---|---|
| A trophy | You choose 1 trophy from your deck. It stays with the keeper for the rest of the run. Some ask a Rare one or better. | the trophy star |
| A card of yours | You choose 1 card from your deck (some ask an attack card, or one of the same rarity as the ware or better). It stays there. | a card |
| Fresh news | You carry news from the last town you left, for 7 days. It is not news in the town it comes from. One keeper takes it, and then it is told. | the rumour sign |
| A Debt | A Debt is added to your deck. | a Burden |
| A load | You give up a load of the good that is named (`DEEDS.md`). Six keepers have such an offer. | a sack |
| A promise | You take on an errand of that place, at no pay, and A Promise is added to your deck. The offer names where to and in how many days. | the promise flag |
| Nothing, for the favoured | Free while your Favour with the realm is +2 or more; otherwise its coin price. | a tick |
| Nothing, for the guiltless | Free while there is no Guilt in your deck; otherwise its coin price. | a tick |

Three more things change a price: a price that **falls with each Wound** in your deck (the Field Surgeon), wares **at half price** of which 1 in 3
leaves **Guilt** (the Fence), and the **day** (below). What is paid with something else costs no coin.

**Four small rules were built for the twists,** because the game lacked them:

- **Later.** An effect that arrives after you have won 1 or 2 more fights (the Quack's bottle, his tonic's Wound, the Mountebank's remedy). The sheet
  of that fight says that it has come. A fight at your camp does not count.
- **Wears off.** An upgrade that holds for 6 fights and is then gone (the Hedge-Smith, the Grinder). The sheet of the sixth fight says so.
- **Favour moved by an offer.** A keeper's or a stranger's offer can raise or lower your Favour with the realm (the Deserter's stores, the
  Letter-Writer).
- **News.** Leaving any town gives you fresh news for 7 days. It is a thing to pay with, and some keepers and strangers give it.

**The safeguard.** A twist is a second door, never the only one. Wherever a place sold Health for coin before, it still does; and every village,
town and city that sold an upgrade or the removal of a card for coin still does. Two things keep it so. A keeper who never takes coin for the
plain work (marked ² below) is not dealt where that would close the only door for it: another keeper is dealt in that place. And where the keeper dealt simply
lacks the plain offer, the plain offer the service had is put on that keeper's menu at its old price, untouched by the temper. The check walks
every place of 40 worlds for this.

**Neighbours differ.** All keepers of a run are dealt at once, and a person who already keeps the same trade at a near place is far less likely to be
dealt again: the nearest places count most, and the rule fades out at six places away (`APART` in `keepers.js`). Of the last three people you met in a
trade, the next one is the same in about 10 cases of 100 (before: 21 to 37, by trade), and in 5 for smiths and 3 for trainers. It holds for runs begun after
the rule came in (`S.map.folk`); older runs keep the people they had, and do not meet the seven who came later (`since: 2`).

**The Gauntlet has the same people.** Without a map there is no news, no Favour and no errand, so `data/road.js` says for each keeper what stands in their
place there: another payment, another offer, or nothing to change. See `design/gauntlet/GAUNTLET.md`.

**The week.** A week has 7 days, and the day of the week stands beside the day on the map and on a town's sheet. **Sunday is the holy day
everywhere:** shrines ask 50% less, smiths and traders 25% more. **Every town has its market day,** one other day of the week and always the same:
traders ask 20% less, places to rest 20% more. Both are known ahead: the map's panel says when a known town's market is.

**The day of a town.** On arrival at most one thing holds in a town: the market or the holy day by the week, or, about one visit in four, one
of 40 other days met by luck (a hanging, a wedding, the tax being gathered). A day is **one line on the town's sheet**. It changes prices that day,
or it adds **one choice**, which stands among the town's services as a rectangle of its own. No sheet opens for it. The choice can be taken once.
Which days a town can have depends on its realm, the kind of its land, and whether it is a village, a town or a city.

**Strangers.** In about one town visit in four somebody stands in the town who belongs to no place: one person, one offer, one rectangle on the
town's sheet. When you leave the town the stranger is gone. A stranger keeps one name for the whole run, so the Pardoner you met in the north
is the same man in the south.

**What the screen shows.** A town's sheet shows its board, its services, the choice of its day and a stranger as rectangles side by side, three
to a row (two where there are two or four), everything in a rectangle on its middle axis: the kind, the name, the line, what can be had there
one thing to a line with its symbol, what the keeper takes where it is not coin, and the way in at the foot. A keeper's sheet shows the keeper's
name and picture, the line, the temper, the want, and at most five offers.

## The keepers (49)

² marks a keeper who never sells the plain work of the trade for coin. Such a keeper is never the only door for Health anywhere, nor for an
upgrade or a removal in a village, town or city. A lone shrine or a lone trainer may be kept by one: about half of the lone shrines take coin.
"Where" names the realms by their sound (north, east, west, hill, church, high, sea), the kinds of land, and the kind of place (lone, village, town, city).

### Healers (9)

| Keeper | Line | Temper | Takes | The twist | The offer nobody else has | Where |
|---|---|---|---|---|---|---|
| **The Leech** | Paid first. He has buried the ones who meant to pay after. | grasping or fair | Takes coin. | Good work for coin, and he buys what he sells: your blood, twice a visit, at a better price than anyone. | *Bled into his jars* (no coin): Health -5; Coin +9 | anywhere |
| **The Herbalist** ² | She takes no coin. Coin does not grow back. | fair | Takes trophies, never coin. | Never coin. Her strong work costs a trophy out of your deck. Her small work costs a promise. | *What the heath gives* (a trophy): Removes 1 Burden of your choice from your deck | more often: heath, standing-stones, hill, village |
| **The Bone-Setter** ² | He does one thing. You will hear it done. | fair or open-handed | Takes coin. | Only Wounds, at less than half the price, and each one costs Health now. He sells no Health. | *An old break, broken again* (10 coin): Health -10; Maximum Health +4; Health +4 | anywhere |
| **The Grey Sister** | She washes your feet first. Then she looks at you. | open-handed | Free to a deck with no Guilt. | Her bed and her infirmary cost nothing while there is no Guilt in your deck. Her best work costs a promise. | *She asks one thing of you* (a promise): A Promise in your deck +1; Health up to your maximum; Nerve up to your maximum | more often: church, pilgrim-road, catacomb |
| **The Field Surgeon** | He has done this four hundred times, mostly in the dark. | grasping or fair or open-handed | Takes coin. | The more Wounds you carry, the less he asks for each thing. And he has the saw. | *The saw* (22 coin): Removes every Wound from your deck; Maximum Health -2 | more often: battlefield, garrison, north, fallen-hall |
| **The Quack** | Half the price of a leech. He would like you to dwell on that. | fair or open-handed | Takes coin. | Half price. His Health comes after you have won 2 more fights, his pills work half the time, and his tonic is paid for later. | *The tonic* (5 coin): Health +14; After you win 2 more fights: Wound in your deck +1 | more often: market-town, town, city |
| **The Bath-Keeper** | Hot water, a hard brush, and everything the town said this week. | grasping or fair or open-handed | Takes coin. | Little Health, but Nerve, and Dread washed off. What the bath-house says costs nothing: fresh news to pay another keeper with, and sites on the map. | *What the bath-house says* (no coin): Costs no coin; You carry fresh News; 3 unknown sites within 6 moves are shown on the map | more often: town, city, west. never: lone |
| **The Barber** | He bleeds, shaves, and draws teeth, with the one hand. | grasping or fair or open-handed | Takes coin. | Cheap and rough. He bleeds the Dread out of you for nothing, and a pulled tooth leaves you stronger. | *A rotten tooth drawn* (6 coin): Health -5; Maximum Health +3; Health +3 | more often: town, village |
| **The Midwife** | She has seen worse come out of people. | fair or open-handed | Takes fresh News for her best work. | She takes coin for small things. Her best work is paid with fresh news from another town. | *She sits up with you* (fresh news): Guilt in your deck -1; Nerve +1 | more often: village, hill, east |

### Places to rest (8)

| Keeper | Line | Temper | Takes | The twist | The offer nobody else has | Where |
|---|---|---|---|---|---|---|
| **The Innkeeper** | Clean straw, a lock on the door, and a price that says so. | grasping or fair | Takes coin. | Dear, and worth it: more Health than any other bed. The rider at the next table knows the road ahead. | *The rider at the next table* (6 coin): 4 unknown sites within 8 moves are shown on the map; You are told what 2 of them hold | more often: city, town, west. never: lone |
| **The Kitchen-Keeper** | Nobody here will rob you while you are awake. | fair | Takes coin. | The cheapest bed there is. You wake 5 coin lighter, and you know what every thief in three lands knows. | *Sleep among them* (2 coin): Health +14; Coin -5, taken while you sleep; 5 unknown sites within 9 moves are shown on the map | more often: city, town, market-town, ferry. never: village |
| **The Almoner** | A pallet, a blanket, and a look at your hands. | open-handed | Free to a deck with no Guilt. | A night costs nothing while there is no Guilt in your deck. With no coin at all, you can work for your keep and pay in Nerve. | *Split wood for your keep* (no coin): Costs no coin; Nerve -1; Health +10 | more often: church, pilgrim-road, village |
| **The Widow** | She lets the room her husband died in. She says so at the door. | fair or open-handed | Takes fresh News for the good room. | Fresh news buys the good room. The other room is free, and you do not sleep in it alone. | *The room he died in* (no coin): Costs no coin; Health +16; Dread in your deck +1 | more often: village, high, north |
| **The Ostler** | He likes the horses better. He has met the riders. | grasping or fair or open-handed | Takes coin. | A cheap bed over the stable, and he sells what the stable holds: a mule, and a dog that needs a master. | *A mule nobody came back for* (9 coin): The Pack Mule joins you as a follower | more often: old-road, market-town, east, lone |
| **The Brewster** | Her ale is thin and her tally is exact. | grasping or fair | Sells on the slate, for a Debt. | She sells on the slate. A bed and a full cup for no coin, and a Debt in your deck. | *On the slate* (no coin): Costs no coin; Health +14; Nerve +1; Debt in your deck +1 | more often: village, town, hill |
| **The Guest-Master** | The rule says every guest is received as a saint. He has read the rule. | fair | Takes a card of yours for a cell. | No coin for a cell: you leave an attack card at the gate, and it stays there. | *Sit the night office* (no coin): Costs no coin; Health -3; Guilt in your deck -1; Dread in your deck -1 | more often: church, pilgrim-road, catacomb |
| **The Mess Sergeant** | He feeds whoever the roll says. He will look for you on the roll. | grasping or fair | Free with Favour +2 in this realm. | A ration and a bunk cost nothing with Favour +2 or more in this realm. Yesterday’s orders show where the enemy stands. | *Yesterday’s orders* (5 coin): 3 sites held by enemies within 6 moves are shown on the map | more often: garrison, battlefield, north, high |

### Smiths (7)

| Keeper | Line | Temper | Takes | The twist | The offer nobody else has | Where |
|---|---|---|---|---|---|---|
| **The Armourer** | He raps your chest with a knuckle, listens, and names a price. | grasping or fair | Takes coin. | Guard cards and armour only. His best work upgrades a Guard card and raises your maximum Health. | *Fitted to you* (30 coin): Upgrade 1 Guard card of your choice; Maximum Health +2; Health +2 | more often: garrison, city, high |
| **The Bladesmith** | He has made one good sword. He is still looking at it. | fair or grasping | Takes a trophy for his best work. | Attack cards and blades for coin. For a trophy he forges it into a weapon: 1 of 2 Rare pieces for the hand. | *Reforged* (a trophy): You may take 1 of 2 Rare or Legendary pieces of gear for the Hand slot | more often: east, city, town |
| **The Old Master** | His hands shake until he picks up the hammer. | fair | Takes trophies for his own work. | His journeyman works for coin, dear. The master works on any card, 2 at once, and only for a trophy. | *Two heats, one day* (a trophy): Upgrade 2 cards of your choice | more often: hill, high, village, lone |
| **The Army Smith** | The king’s stamp is filed off everything, including him. | fair or open-handed | Cheap. His stores cost you Favour. | Army work at half price. The stores he ran with are nearly free, and cost you Favour with this realm. | *Stores with the stamp filed off* (6 coin): You may take 1 of 3 pieces of gear; Your Favour with this realm -1 | more often: garrison, battlefield, north, lone. never: city |
| **The Hedge-Smith** | No guild would have him. His prices say so. | fair or open-handed | Takes coin. | Cheap, and it shows. His edge is an upgrade that holds for 6 fights and then is gone. | *A quick edge* (7 coin): Upgrade 1 card of your choice (The upgrade holds for 6 fights) | more often: lone, village, old-road, heath. never: city |
| **The Nailer** | She buys iron by weight and does not ask what it was. | grasping or fair | Takes coin. | She buys cards: an attack card out of your deck for 5 coin, as often as you like. | *Sold for nails* (no coin): Removes 1 attack card of your choice from your deck for the rest of the run; Coin +5 | more often: mine, hill, town |
| **The Smith’s Widow** | She kept the forge. The guild has not yet said whether she may. | fair or open-handed | Takes a promise for a night’s work. | Fair prices. For a promise she works through the night: 2 upgrades for no coin. | *She works through the night* (a promise): A Promise in your deck +1; Upgrade 2 cards of your choice | more often: town, west, east. never: lone |

### Traders (10)

| Keeper | Line | Temper | Takes | The twist | The offer nobody else has | Where |
|---|---|---|---|---|---|---|
| **The Pawnbroker** | Three balls over the door, and a weight for every kind of grief. | grasping | Buys cards. Lends against a Debt. | He buys any card out of your deck for 6 coin, and lends 25 coin against a Debt. | *A loan* (no coin): Coin +25; Debt in your deck +1 | more often: city, town, west. never: lone |
| **The Relic-Monger** ² | Everything on the cloth belonged to a saint. Some saints were very large. | fair | Takes trophies, never coin. | Rare wares, and never for coin: every one costs a trophy out of your deck. | *Bone of a saint, he says* (a trophy): Maximum Nerve +1; Nerve +1 | more often: pilgrim-road, church, catacomb |
| **The Fence** | Half price. She does not say half of what. | fair | Takes coin. | Every ware at half price. 1 in 3 belongs to somebody who will know it: Guilt in your deck. She pays well for a trophy. | *No questions either way* (a trophy): Coin +28 | more often: city, market-town, ferry, sea. never: village |
| **The Bookseller** ² | He will not sell a book. He will part with one, if another comes in. | fair | Takes a card for a card. | No coin. A card of his for a card out of your deck of the same rarity or better. | *The book he keeps under the table* (a card): You may add 1 of 3 Rare cards to your deck | more often: church, city, west. never: lone, village |
| **The Collector** | A cabinet with forty drawers. He will show you thirty-nine. | fair or open-handed | Buys trophies, and pays well. | He buys trophies: 22 coin for any, 48 for a Rare one or better. His curios are for coin. | *For the fortieth drawer* (a trophy): Coin +48 | more often: city, high, west. never: lone, village |
| **The Chapman** | A pack, a staff, and the news of nine parishes, some of it true. | fair or open-handed | Pays coin for fresh News. | Cheap wares, and he buys fresh news from another town: 10 coin, and he shows you the road in return. | *He pays for the road’s talk* (fresh news): Coin +10; 2 unknown sites within 6 moves are shown on the map | more often: lone, village, old-road, heath |
| **The Factor** | She sells for a house in Valosse and writes down everything, including you. | grasping or fair | Sells for coin, or for a Debt. | Good wares for coin. On the book they cost no coin: a Debt in your deck for each. | *A letter of credit* (no coin): Coin +40; Debt in your deck +2 | more often: west, city, market-town, ferry. never: lone |
| **The Storekeeper** | Everything is counted. Some of it is counted twice and sold once. | grasping or fair | Issues free with Favour +2. | Army stores for coin. With Favour +2 or more in this realm, 1 piece is issued to you for nothing. | *Issued, not sold* (30 coin): You may take 1 of 2 pieces of gear | more often: garrison, battlefield, north, high. never: village |
| **The Barrow-Digger** | He is always the first to a field, once it is quiet. | fair or open-handed | Takes coin. | Cheap, and tied shut: his bundles hold gear of any rarity up to Rare, and now and then what clings to it. He takes a Dread off you for coin, since he sleeps well. | *Dig with him, one night* (12 coin): Dread in your deck +1; You may take 1 of 3 Rare pieces of gear | more often: lone, battlefield, catacomb, heath, fallen-hall, village. never: city |
| **The Packwoman** | She has nothing with her worth having. She can get it. | fair or grasping | Takes coin. | You pay now, and it finds you later: better wares than the place could have, 2 or 3 won fights from now. | *Ordered from the coast* (30 coin): After you win 3 more fights: you may take 1 of 3 Rare pieces of gear | more often: lone, village, old-road, ferry, north, sea |

### Trainers (7)

| Keeper | Line | Temper | Takes | The twist | The offer nobody else has | Where |
|---|---|---|---|---|---|---|
| **The Fencing Master** | He corrects your feet before he asks your name. | grasping or fair | Takes coin. | Dear and exact. Only he sells a Rare attack card of your choice. | *The master’s own cut* (30 coin): You may add 1 of 3 Rare attack cards to your deck | more often: city, west, east |
| **The Old Soldier** | He teaches for his supper, and for somebody to tell it to. | fair or open-handed | Takes fresh News for a lesson. | Fresh news from another town buys a lesson. For coin he teaches one thing nobody else does: how to stand. | *How to stand* (30 coin): Finesse +1 | more often: village, lone, north, high |
| **The Drill Sergeant** ² | He has never been paid to be liked. | fair | Takes no coin. It costs you Health. | No coin for anything. Every lesson is paid in Health. | *Until you drop* (no coin): Costs no coin; Health -12; Might +1 | more often: garrison, battlefield, north |
| **The Poor Knight** | A good horse once, a good name once. He still has the seat. | fair | Takes a trophy for a knight’s teaching. | He drills you for coin. What a knight knows he teaches only to somebody who has taken a trophy. | *How to be looked at* (a trophy): Presence +1 | more often: high, east, old-road, lone |
| **The Prize-Fighter** | She has stood against every man in four parishes. Two of them got up. | fair or open-handed | Takes coin. | She teaches for coin. Or stand a round with her: a test of Might, with coin and a lesson if you pass and Health if you fail. | *A round in the ring* (4 coin): With Might 3 or more: Coin +10, and Upgrade 1 attack card of your choice; With less: Health -7 | more often: market-town, town, village, sea |
| **The Juggler** | She has your purse in her hand while she explains how it is done. | fair or open-handed | Takes a card for a trick. | She deals in tricks: a trick card of hers for any card of yours. For coin she teaches you to watch the other hand. | *Watch the other hand* (30 coin): Wits +1 | more often: market-town, village, town, west, sea, ferry |
| **The Old Headsman** | Thirty years, and never a second stroke. He would rather have been a cooper. | fair | He teaches for Nerve, not for coin. | He teaches the one stroke. Attack cards are upgraded for Nerve or for a Dread in your deck. A cooper’s work he does for coin. | *What he sees at night* (no coin): Dread in your deck +1; Upgrade 2 attack cards of your choice | more often: garrison, town, city, church, east, lone |

### Shrines (8)

| Keeper | Line | Temper | Takes | The twist | The offer nobody else has | Where |
|---|---|---|---|---|---|---|
| **The Parish Priest** | He knows what everyone here has done. He marries them anyway. | fair or open-handed or grasping | Takes coin. | The plain work of a church, for coin. Named at his altar, your Nerve is whole again. | *Named at the altar* (9 coin): Nerve up to your maximum | more often: village, town, lone |
| **The Anchoress** | Walled in forty years. She hears it all through a hole the size of a hand. | fair | Takes fresh News, never coin. | No coin passes the hole in her wall. She prays a Burden off you for fresh news, and tells you what she has heard for nothing. | *What she has heard* (no coin): Costs no coin; 4 unknown sites within 10 moves are shown on the map | more often: church, pilgrim-road, city. never: lone |
| **The Sacristan** | He has the keys to everything, and a brother-in-law who buys candlesticks. | fair | Takes coin. | Everything cheap, and it weighs on you. He looks away while you leave a card for 5 coin, or while you open the poor box. | *The poor box, unlocked* (no coin): Coin +18; Guilt in your deck +1 | more often: town, city, west. never: lone |
| **The Penitent Brother** ² | He will show you his back if you ask. Do not ask. | fair | Takes no coin. It costs you Health. | No coin. Guilt and Dread are scourged off for Health. Take another’s penance on yourself, and the realm thinks better of you. | *Take another’s penance* (no coin): Costs no coin; Guilt in your deck +1; Your Favour with this realm +1 | more often: church, hill, pilgrim-road |
| **The Hermit** ² | Coin is no use to him. He would like the company to end. | fair | Takes no coin. His talk costs Nerve. | No coin. He takes a card off you, or shows you how to hold one, and each costs a point of Nerve to sit through. | *A winter with nobody* (no coin): Costs no coin; Health -8; Maximum Nerve +1; Nerve +1 | more often: heath, standing-stones, ice-road. never: city, town |
| **The Well-Keeper** | Throw it in. The water has never minded, and it has never promised. | fair or open-handed | Takes coin. | Everything for a third of the price, and it works half of the time. You may try as often as you have coin. | *The deep end* (9 coin): 1 in 3: your maximum Nerve +1, and Nerve +1; 2 in 3: nothing | more often: lone, village, heath, pilgrim-road, hill, east. never: city |
| **The Fossor** | He digs them ahead of time now. It saves waiting. | fair or grasping | Takes coin. | What he buries stays down: 2 cards at once for less than two graves. Or he digs yours ahead, and you live a little differently afterwards. | *Yours, dug ahead* (10 coin): Maximum Health +4; Health +4; Dread in your deck +1 | more often: lone, village, catacomb, battlefield, church, north |
| **The Stone-Wife** ² | She feeds the stone. She does not say what it eats when nobody comes. | fair | The stone takes a card, never coin. | No coin. A card goes into the ground and an older one comes out: cards of the Stone Rite, better the more you give. | *Something you will not get back* (a card): You may add 1 of 3 Stone Rite cards to your deck, Rare or better | more often: standing-stones, heath, hill, north, lone, ice-road. never: city, town |

## The days of a town (42)

| Day | The line on the town's sheet | What it changes | Where |
|---|---|---|---|
| **Market day** (known ahead) | The square is full by first light, and loud by second. | Traders ask 20% less today. Places to rest ask 20% more. | every town, by the week |
| **The holy day** (known ahead) | The bells go at dawn. Nobody is selling anything, officially. | Shrines ask 50% less today. Smiths and traders ask 25% more. | every town, by the week |
| **A hanging** | They hang a man at noon. The pie-seller has come early. | One choice, *Buy a length of the rope* (6 coin): Dread in your deck -1; Nerve +1 | only town, city |
| **A wedding** | Somebody’s daughter, somebody’s field. There is drink for anyone standing near. | One choice, *Drink to them* (no coin): Costs no coin; Health +6 | anywhere |
| **The press-gang** | A sergeant and six men are counting heads at the gate. | One choice, *Take their coin, and slip away after* (no coin): Coin +14; Dread in your deck +1; Your Favour with this realm -1 | more often: north, east, garrison, battlefield |
| **The tax is gathered** | The tallyman has a table in the square, and two men behind it. | Every service asks 15% more today. One choice, *Pay what is asked of strangers* (12 coin): Your Favour with this realm +1 | anywhere |
| **A preacher** | A barefoot man is shouting at the church door. The priest has shut it. | One choice, *Listen to the end* (no coin): Costs no coin; Removes every Guilt from your deck; Dread in your deck +1 | anywhere |
| **A trial** | The reeve sits under the oak. The accused has been told how it ends. | One choice, *Swear to what you did not see* (no coin): Coin +12; Guilt in your deck +1 | anywhere |
| **The morning after a fire** | Half a street is ash. They are still pulling at it with hooks. | Places to rest ask 40% more today. One choice, *Pull at the ash with them* (no coin): Costs no coin; Health -5; Your Favour with this realm +1 | only town, city, village |
| **Hiring day** | Men stand in a row with a straw in their hats. | Taking on a follower costs 30% less today. | anywhere |
| **A muster** | Every man with a spear is in the field behind the church, being counted badly. | Trainers ask 25% less today. Smiths ask 25% more. | more often: north, high, garrison |
| **A burying** | They carry one of their own to the yard. The shops shut until it is done. It is done. | One choice, *Walk behind the bier* (no coin): Costs no coin; Dread in your deck -1 | anywhere |
| **A marked door** | One door in the street has a cross on it. Everyone walks on the other side. | Healers ask 30% more today. One choice, *Carry water to the marked house* (no coin): Costs no coin; Your Favour with this realm +1; 25 in 100: Wound in your deck +1 | anywhere |
| **New ale** | The alewives have hung out the bush. Tomorrow nobody will work. | Places to rest ask 20% less today. One choice, *Drink with them* (3 coin): Health +4; Nerve +1 | anywhere |
| **The drove is in** | Four hundred head of cattle are in the street, and their drovers are in the inn. | Places to rest ask 30% more today. Traders ask 10% less. | more often: old-road, market-town, heath |
| **Players in the yard** | A cart in the inn yard is a stage tonight. The Devil is a tall man in a sack. | One choice, *Stay for the play* (3 coin): Nerve +1 | only town, city |
| **The wrestling** | Two parishes settle it once a year, by throwing each other in the mud. | One choice, *Stand in the ring* (no coin): With Might 3 or more: Coin +12; With less: Health -6 | only village, town |
| **The guild dines** | The masters eat behind shut doors. The journeymen mind the shops, and know it. | Smiths ask 20% less today. | only city, town |
| **The watch is doubled** | Something was seen on the road. There are spears at the gate, and nobody will say what. | One choice, *Ask the captain what was seen* (4 coin): 3 sites held by enemies within 6 moves are shown on the map | anywhere |
| **Quarter day** | Rents fall due. Half the town is in the alehouse, explaining. | One choice, *Lend at the alehouse door* (no coin): Coin -10; After you win 2 more fights: Coin +17 | only town, city |
| **The well is fouled** | A dog was found in the well. Until it is cleaned they drink ale, and call it a hardship. | One choice, *Go down the rope and clear it* (no coin): Costs no coin; Health -6; Coin +12 | only village, town |
| **A man in the stocks** | A baker, for short weight. There is a basket of what the town thinks of him. | One choice, *Buy his bread, since nobody will* (2 coin): Health +8 | anywhere |
| **A cockfight** | Behind the tannery. The reeve’s bird is the red one, and it is doing well. | One choice, *Put coin on the other bird* (6 coin): 40 in 100: Coin +18; 60 in 100: nothing | anywhere |
| **A stranger died at the inn** | He came in last night, paid for two, and did not get up. His pack is still upstairs. | One choice, *Buy his pack unopened* (12 coin): You may take 1 of 2 pieces of gear | anywhere |
| **A relic is shown** | They have the saint’s finger out on a cloth. It is the fourth finger this year. | One choice, *Kiss the glass* (5 coin): Nerve +1; Dread in your deck -1 | only church, pilgrim-road, catacomb, east, hill, town, city. more often: church, pilgrim-road |
| **The witchfinder is in town** | Oslac’s man has a room at the inn, and a list. | Healers ask 30% more today. One choice, *Give him a name* (no coin): Coin +15; Guilt in your deck +1 | only church |
| **They are singing it** | The heresy is sung in the square to an old tune, and the watch is humming. | One choice, *Sing with them* (no coin): Costs no coin; Removes every Dread from your deck; Nerve +1; Your Favour with this realm -1 | only church |
| **No bell** | The church is nailed shut by the Bishop’s order. They bury their own, at night. | Shrines ask 50% more today. One choice, *Dig with them after dark* (no coin): Costs no coin; Dread in your deck +1; Your Favour with this realm +1 | only hill |
| **Pay day at the mine** | The shift came up with silver in its pockets, and nowhere far to carry it. | Traders and places to rest ask 20% more today. One choice, *Dice with the shift* (no coin): 50 in 100: Coin +10; 50 in 100: Coin -8 | only hill, mine |
| **The levy is called** | One man from every hearth, for the wall. The lot is drawn at noon. | One choice, *Draw the lot for a widow’s son* (no coin): 50 in 100: Coin +20; 50 in 100: Dread in your deck +1, and Health -6 | only north |
| **The garrison is not paid** | The third month without pay. The men are selling what the king gave them. | Smiths and traders ask 25% less today. | only north, high, garrison, battlefield |
| **Sails off the bar** | Three sails stood off the bar at dawn. The carts are already loaded. | Traders ask 30% less today. Places to rest ask 20% less. | only sea, ferry |
| **A ransom day** | Ketil’s men have brought six back in a boat. Five families have the silver. | One choice, *Pay for the sixth* (15 coin): Guilt in your deck -1; Your Favour with this realm +1 | only sea |
| **Debts are called** | The League’s clerks have a table at the gate, and a ledger with room in it. | One choice, *Settle one at the table* (5 coin): Debt in your deck -1 | only west |
| **The king’s men ride through** | Forty horse, and a clerk who writes down who cheered. | One choice, *Cheer where the clerk can see* (no coin): Costs no coin; Nerve -1; Your Favour with this realm +1 | only east |
| **Salt on every step** | Something came down the street last night and tried the latches. | Places to rest ask 30% more today. One choice, *Buy salt for your own step* (4 coin): Dread is not added to your deck until you have left the next land you enter | only high, catacomb, fallen-hall |
| **The pilgrims are in** | Two hundred came in off the road at dusk. Every bed is let twice. | Places to rest ask 40% more today. Shrines ask 25% more. One choice, *Sell your place in a bed* (no coin): Costs no coin; Health -4; Coin +9 | only pilgrim-road, church, catacomb |
| **The ice holds** | They have set stalls out on the river. Somebody goes through it every year. | Traders ask 15% less today. One choice, *Walk out to the far stalls* (8 coin): 75 in 100: you may take 1 of 2 pieces of gear; 25 in 100: Health -8 | only ice-road, north |
| **The boat is over** | The ferry came in full. For one day everything here has a price in two coinages. | Traders ask 15% less today. | only ferry |
| **The tax farmer’s house burns** | Flaven’s man left by the back wall. The front of his house is in the street. | One choice, *Take what lies in the street* (no coin): Coin +16; Your Favour with this realm -1 | only east, market-town |
| **Beating the bounds** | The parish walks its edge and beats a boy at every stone, so that he remembers. | One choice, *Walk the bounds with them* (2 coin): 3 unknown sites within 4 moves are shown on the map | only village |
| **A horse fair** | Every beast is sound in wind and limb. The sellers say so with one hand on a limb. | One choice, *Buy the bay with the kind eye* (20 coin): 70 in 100: The Destrier joins you as a follower; 30 in 100: The Pack Mule joins you as a follower | only town, city, old-road, heath. more often: old-road, heath |

## Strangers (30)

| Stranger | Line | The one offer | Where |
|---|---|---|---|
| **The Pardoner** | He sells forgiveness by the sheet, and has never run short. | *A pardon, sealed* (12 coin): Removes 1 Burden of your choice from your deck | anywhere |
| **The Sharper** | Three cups and a pea. He is very patient with beginners. | *Find the pea* (8 coin): With Wits 3 or more: Coin +16; With less: nothing | anywhere |
| **The Recruiting Sergeant** | He buys the drink, and then explains what you have agreed to. | *Take the king’s coin* (a promise): A Promise in your deck +1; Coin +16 | more often: north, east, high |
| **The Tooth-Drawer** | He shows you the last one he drew. It is the size of a thumb. | *Have it out* (4 coin): Health -4; Maximum Health +2; Health +2 | anywhere |
| **The Dog-Seller** | She has one left. She says it chose you. | *The one that is left* (8 coin): The Stray Hound joins you as a follower | anywhere |
| **The Teller** | He has been everywhere twice, and remembers it differently each time. | *Far tidings* (5 coin): 6 unknown sites within 12 moves are shown on the map | anywhere |
| **The Relic-Pedlar** | A tray of saints, in pieces. He will not say which pieces. | *A finger of Saint Velian* (9 coin): 50 in 100: you get Saint’s Finger (It goes into your Charm slot); 50 in 100: nothing | more often: church, pilgrim-road |
| **The Rat-Catcher** | He carries his trade on a pole. It has been dead a while. | *A night’s ratting with him* (no coin): Costs no coin; Health -3; Coin +9 | anywhere |
| **The Spae-Wife** | She reads hands. She holds yours a little too long. | *What is coming* (7 coin): Your next fight: the enemy plays no card in round 1 | anywhere |
| **The Mountebank** | A stage on a cart, a boy with a drum, and a bottle that cures all of it. | *The sovereign remedy* (6 coin): After you win 1 more fight: Health +15 | anywhere |
| **The Ballad-Seller** | She sings the news for a farthing. Most of it rhymes. | *The newest one* (3 coin): You carry fresh News; Nerve +1 | anywhere |
| **The Letter-Writer** | A board on his knees and ink to the elbow. He writes what you cannot. | *A letter to the reeve* (12 coin): Your Favour with this realm +1 | anywhere |
| **The Landless Knight** | He would rather fight beside you than beg. He has done both. | *Show him what you have killed* (a trophy): The Poor Knight joins you as a follower | more often: high, east |
| **The Horse-Coper** | Sound in wind and limb, he says, with one hand over a limb. | *The grey, as seen* (18 coin): 70 in 100: The Destrier joins you as a follower; 30 in 100: The Pack Mule joins you as a follower | anywhere |
| **The Pressed Man** | He wants rid of what the king gave him, before somebody asks where it came from. | *The king’s issue, cheap* (8 coin): You may take 1 of 2 pieces of gear; Your Favour with this realm -1 | more often: north, garrison, battlefield |
| **The Palmer** | Back from the far shrine with a shell in his hat, and nothing else. | *Give him your bread* (no coin): Costs no coin; Health -4; Guilt in your deck -1; Dread in your deck -1 | more often: church, pilgrim-road |
| **The Lender’s Man** | He lends at the church door, where it is not allowed. | *Borrow at the door* (no coin): Coin +20; Debt in your deck +1 | more often: west |
| **The Leech-Gatherer** | She wades for them bare-legged and sells them by the dozen. | *Leeches, put on* (4 coin): Health -3; Wound in your deck -1 | anywhere |
| **The Grinder** | A wheel on a barrow. He puts an edge on anything, the talk included. | *An edge off the wheel* (6 coin): Upgrade 1 attack card of your choice (The upgrade holds for 6 fights) | anywhere |
| **The Blind Beggar** | He hears a purse at twenty paces. He says so, to be fair. | *A coin in the bowl* (2 coin): You carry fresh News; 2 unknown sites within 5 moves are shown on the map | anywhere |
| **The Unfrocked Priest** | No church will have him. He does the same work in a ditch, cheaper. | *Shriven in a ditch* (5 coin): Removes every Guilt from your deck | more often: hill, church |
| **The Runaway** | She asks for the road to the next town, and somebody on it. | *Let her walk with you* (no coin): Costs no coin; The Runaway Novice joins you as a follower; Your Favour with this realm -1 | more often: church |
| **The Fowler** | The bird talks. He will not say who taught it those words. | *The bird that talks* (8 coin): The Raven joins you as a follower | anywhere |
| **The Gravedigger** | He sells what the dead have stopped using. | *Grave goods* (5 coin): You may add 1 of 3 cards to your deck; Guilt in your deck +1 | anywhere |
| **The Champion** | A silver mark to anyone who stands three falls. He still has the mark. | *Stand three falls* (4 coin): With Might 4 or more: Coin +22; With less: Health -6 | anywhere |
| **The Herald** | He cries the king’s will at every cross, and sells what he hears between them. | *What he hears between* (6 coin): 2 seats of lords within 14 moves are shown on the map; You are told what they hold | anywhere |
| **The Road-Mender** | He has filled the same hole for eleven years. He knows where the others are. | *The short way* (4 coin): 3 crossings within 10 moves are shown on the map | anywhere |
| **The Orphan** | She has followed you since the gate. She has not asked for anything yet. | *Let her come* (no coin): Costs no coin; The Hungry Child joins you as a follower | anywhere |
| **The Chained Man** | He walks in irons he forged himself. He will tell you why, if you let him. | *Carry his chain a mile* (no coin): Costs no coin; Health -7; Maximum Health +3; Health +3 | anywhere |
| **The Bee-Wife** | Honey for the cut, wax for the boot, and a sting for the price. | *Honey on the cut* (4 coin): Health +9 | anywhere |

<!-- EXPANSION 3K begin (written from play/game/data/x3k.js) -->
## More tempers, and the people who came with them

A temper used to move a price up or down and nothing else. 24 more were added. Each has one line of rules on the keeper's sheet, and most of them
ask something of you: come here first, come with a trophy, come wounded, take a second thing, leave today and come back tomorrow.

- **Who has which.** Each keeper has two to four of these tempers that suit the person (`MOODS`), and the three old ones, which are dealt about once in
  five times (`OLD` in `play/game/x3k.js`). The same keeper is a different person to deal with in another run. No town has two people of one temper
  where another one fits. A temper is dealt only where it has something to act on: a smuggler sells wares, a jealous keeper has a rival in town.
- **What the sheet shows.** The line under the name is the rule, and after it what it does to you now, with the number of now: "Now 20% less: 2 Wounds in
  your deck." The usual price stands struck through beside the changed one. A second way to pay is one small button under the usual one.
- **The safeguard holds.** A temper marked "can keep you from it" below is never given to whoever is the only plain door to Health at a place, or, in a
  town, to an upgrade or a removal. The plain offer that the safeguard puts on a menu keeps its old price under every temper.
- **Old runs** (`S.map.folk` below 3) keep the people and the three tempers they had.

| Temper | The rule, as the sheet says it | Suits | |
|---|---|---|---|
| **Proud** | Asks 10% less. Each visit without a purchase adds 10%, 30% at most. | Widow, Guest-Master, Armourer, Bladesmith, Old Master, Fencing Master, Poor Knight, Bell-Founder, Chart-Maker, Dancing-Master | map only |
| **Haggler** | The first thing today costs 20% more, each further one 20% less. | Leech, Quack, Barber, Ostler, Nailer, Pawnbroker, Chapman, Packwoman, Juggler, Fossor, Baker, Auctioneer, Letter-Cutter |  |
| **In a hurry** | Sells you 1 thing a day, at half price. | Bone-Setter, Field Surgeon, Mess Sergeant, Army Smith, Hedge-Smith, Nailer, Old Headsman, Bell-Founder, Auctioneer, Sin-Eater | can keep you from it |
| **Drinker** | The price is different every day, up to 40% less or more. | Field Surgeon, Brewster, Collector, Barrow-Digger, Old Soldier, Prize-Fighter, Cockpit-Keeper | can keep you from it; map only |
| **Gambler** | You may toss for a thing: nothing to pay, or double. | Quack, Barber, Kitchen-Keeper, Ostler, Army Smith, Fence, Barrow-Digger, Poor Knight, Prize-Fighter, Juggler, Well-Keeper, Cockpit-Keeper, Chart-Maker, Chess-Player |  |
| **Trusting** | Once, a Debt pays for up to 20 coin of a price. | Grey Sister, Midwife, Almoner, Widow, Hedge-Smith, Smith’s Widow, Factor, Old Soldier, Poor Knight, Parish Priest, Well-Keeper, Stone-Wife, Apothecary, Infirmarer, Copyist, Sanctuary-Keeper |  |
| **War-Worn** | Asks 10% less for each Wound in your deck, up to 30%. | Bone-Setter, Field Surgeon, Mess Sergeant, Storekeeper, Old Soldier, Old Headsman, Fossor, Infirmarer |  |
| **Devout** | 20% less with a Litany card in your deck, 20% more with a Foul one. | Grey Sister, Almoner, Guest-Master, Old Headsman, Parish Priest, Anchoress, Sacristan, Penitent Brother, Infirmarer, Bell-Founder, Copyist, Sanctuary-Keeper |  |
| **Jealous** | 15% less if you buy here first today, 15% more if not. | Innkeeper, Nailer, Smith’s Widow, Collector, Factor, Fencing Master, Apothecary, Goldsmith, Chart-Maker, Chess-Player |  |
| **Loyal** | 10% less or more for each point of your Favour here. | Ostler, Mess Sergeant, Armourer, Factor, Storekeeper, Parish Priest, Sanctuary-Keeper | can keep you from it; map only |
| **Unimpressed** | Sells only 2 things until your Renown is 3, then everything 20% less. | Kitchen-Keeper, Bladesmith, Old Master, Fence, Fencing Master, Prize-Fighter, Cockpit-Keeper, Chess-Player | can keep you from it; map only |
| **Covetous** | A trophy pays for up to 25 coin of a price. | Bladesmith, Pawnbroker, Collector, Poor Knight, Sacristan, Goldsmith, Sanctuary-Keeper |  |
| **Grieving** | Gives you 1 thing for nothing. The next day somebody else works here. | Herbalist, Midwife, Widow, Relic-Monger, Bookseller, Drill Sergeant, Penitent Brother, Hermit, Stone-Wife, Sin-Eater, Letter-Cutter | can keep you from it; map only |
| **Talkative** | Asks 15% more. With each thing you buy, 1 unknown site is shown. *On the road:* Asks 15% more. Buy something, and the hidden steps of this stretch are shown. | Herbalist, Quack, Bath-Keeper, Barber, Innkeeper, Brewster, Relic-Monger, Bookseller, Chapman, Packwoman, Juggler, Anchoress, Hermit, Chart-Maker, Dancing-Master |  |
| **Crooked** | Asks 25% less. 1 thing here brings a Debt. Wits 3 shows which. | Quack, Kitchen-Keeper, Pawnbroker, Fence, Storekeeper, Juggler, Sacristan, Cockpit-Keeper, Auctioneer | in the Gauntlet at lone stalls only |
| **Smuggler** | Wares are 1 rarity better. Each brings whoever is after you 1 day closer. | Army Smith, Fence, Chapman, Barrow-Digger, Packwoman | map only |
| **Neighbourly** | Buy here, and the others in this town ask 15% less today. | Herbalist, Grey Sister, Bath-Keeper, Midwife, Brewster, Relic-Monger, Bookseller, Chapman, Drill Sergeant, Parish Priest, Anchoress, Penitent Brother, Well-Keeper, Infirmarer, Baker |  |
| **Forgetful** | You may take each thing twice. The second time costs half. | Almoner, Guest-Master, Old Master, Storekeeper, Fossor, Apothecary, Baker, Copyist |  |
| **Slow** | Asks 25% less. You get it after your next won fight. | Armourer, Bladesmith, Old Master, Hedge-Smith, Bell-Founder, Copyist, Letter-Cutter | can keep you from it |
| **Rough** | 6 Health pays for up to 10 coin of a price. | Army Smith, Hedge-Smith, Nailer, Drill Sergeant, Prize-Fighter, Sin-Eater |  |
| **Shrewd** | Asks 20% less, and 5% more for each 20 coin you carry. | Leech, Smith’s Widow, Pawnbroker, Factor, Sacristan, Apothecary, Goldsmith | can keep you from it |
| **Snobbish** | 15% less if you wear Rare gear or better, 20% more if not. | Leech, Innkeeper, Armourer, Collector, Fencing Master, Goldsmith, Auctioneer, Dancing-Master |  |
| **Sociable** | 10% less for each follower with you, 15% more without one. | Bath-Keeper, Innkeeper, Kitchen-Keeper, Ostler, Brewster, Mess Sergeant, Packwoman, Old Soldier, Baker, Dancing-Master, Letter-Cutter |  |
| **Superstitious** | An even number of cards in your deck: 20% less. An odd one: 20% more. | Bone-Setter, Midwife, Widow, Barrow-Digger, Old Headsman, Hermit, Well-Keeper, Fossor, Stone-Wife, Chess-Player, Sin-Eater |  |

### 14 more keepers

| Keeper | Trade | Line | The offer nobody else has | Tempers |
|---|---|---|---|---|
| **The Apothecary** | Healer | Eat and drink with measure, and defy the doctors. He sells to everybody else. | *Three doses of poppy* (16 coin): Your next 3 fights: you start with Guard +10 | shrewd, jealous, forgetful, trusting |
| **The Infirmarer** | Healer | A man who studies revenge keeps his own wounds green. | *A pair of hands for the ward* (1 follower): Health and Nerve up to your maximum; Removes every Wound from your deck | devout, war-worn, trusting, neighbourly |
| **The Baker** | Rest | Many worry about flour who have bread enough. She lets you sleep by the oven. | *Bread for the road* (12 coin): After each of your next 5 won fights: Health +4 | neighbourly, haggler, forgetful, sociable |
| **The Cockpit-Keeper** | Rest | A cock is brave on his own dunghill. He has room at the inn for people as well. | *A bet on yourself* (12 coin): You win your next fight with half your Health or more: Coin +30; Else: nothing | gambler, drinker, unimpressed, crooked |
| **The Goldsmith** | Smith | Men may buy gold too dear. He buys it back. | *Melted down* (1 piece of gear): Coin: half the price of the piece | shrewd, snobbish, covetous, jealous |
| **The Bell-Founder** | Smith | The bell always says what the fool is thinking. | *Two into one* (24 coin): Removes 2 cards of your choice from your deck; You may add 1 of 3 Rare cards to your deck | slow, devout, proud, in a hurry |
| **The Copyist** | Trader | Of making many books there is no end. She has stopped looking for it. | *A fair copy* (26 coin): You get a second copy of 1 Common or Uncommon card in your deck | forgetful, slow, trusting, devout |
| **The Chart-Maker** | Trader | Half of it she has walked. She will not say which half. | *The sheet for these parts* (14 coin): Every town and every service within 8 moves is shown on the map | talkative, proud, gambler, jealous |
| **The Auctioneer** | Trader | If a man knew what would be dear, he would need to trade for only one year. | *The last lot* (all your coin, at least 40): You may take 1 of 3 Rare pieces of gear | haggler, in a hurry, snobbish, crooked |
| **The Dancing-Master** | Trainer | The next time you dance, watch whom you take by the hand. | *Weight on the other foot* (12 coin): Finesse +1; 1 other attribute of your choice -1 | snobbish, talkative, proud, sociable |
| **The Chess-Player** | Trainer | She lost once. She will show you the position. | *Mate in three* (14 coin): Your next 3 fights: you see the enemy’s cards for the next 3 rounds | unimpressed, superstitious, gambler, jealous |
| **The Sin-Eater** | Shrine | She eats it off your chest with bread and salt. She has put on weight. | *Bread and salt* (6 coin): Health +5 for each Burden in your deck; The Burdens stay | superstitious, in a hurry, rough, grieving |
| **The Sanctuary-Keeper** | Shrine | Nearest to the church, farthest from God. He has the key. | *He never saw you* (10 coin): Whoever is after you falls 3 days behind | devout, covetous, trusting, loyal |
| **The Letter-Cutter** | Shrine | Gravestones tell the truth for about forty years. He charges by the letter. | *Your name on the wall* (24 coin): Renown +1 | slow, grieving, sociable, haggler |

### 12 more strangers

| Stranger | Line | The one offer |
|---|---|---|
| **The Oath-Helper** | He will swear that you were never there. For more he brings eleven friends. | *Eleven friends* (14 coin): Your Favour with this realm +2; Guilt in your deck +1 |
| **The Surgeon’s Pupil** | He pays to look, and draws what he sees. His hands shake. | *Let him look* (no coin): Coin +6 for each Wound in your deck; The Wounds stay |
| **The Town Gossip** | She knows who waters the ale. They all know that she knows. | *A word from her* (6 coin): Every keeper in this town asks 15% less today |
| **The Young Heir** | Death at one door, and the heir at the other. He came in with a bottle. | *Toss him for it* (no coin): 50 in 100: your coin is doubled, by 40 at most; 50 in 100: you lose as much |
| **The Sword-Swallower** | Nobody in the first row is eating. | *Hold the hilt for her* (no coin): With Will 3 or more: Nerve up to your maximum; With less: Dread in your deck +1 |
| **The Wandering Scholar** | He wears yellow, knows the black art, and owes the inn for a week. | *A bout behind the inn* (no coin): With Finesse 3 or more: Upgrade 1 card of your choice; With less: Health -6 |
| **The Marriage-Broker** | There are many fair words in the making of a marriage, and few when the dowry is paid. | *Be her rich cousin for an hour* (no coin): With Presence 3 or more: Coin +16; With less: Nerve -1 |
| **The Poppy-Seller** | Poppy eases pain and brings on sleep. It does not say when to stop. | *A night without dreams* (5 coin): Health +20; Your next fight: you draw only 4 cards a round |
| **The Crimp** | He asks which of your people can row. | *Sell him one of yours* (no coin): 1 follower of your choice leaves you; Coin +24; Guilt in your deck +1 |
| **The Twice-Struck Man** | Lightning has found him twice. People do not stand next to him. | *Take his hand* (no coin): Upgrade 2 random cards; 1 random card is removed from your deck |
| **The Mask-Maker** | She makes them from memory. | *A face for the road* (10 coin): Your next 2 fights: the enemy starts with 6 Fear |
| **The Exile** | Many aunts, many uncles, many kin, and few friends. He asks if you have been past his house. | *Tell him how it is at home* (fresh news): You may take 1 of 2 pieces of gear for the Charm slot, Uncommon or Rare |

### 10 more days of a town

| Day | Line | What it does |
|---|---|---|
| **The prices are cried** | Counting often makes good friends. The crier reads every price aloud, and the shops hate him. | No keeper’s temper counts today. Everybody asks the usual price. |
| **A sale by the candle** | All the winning is in the first buying. They bid until the candle is out. | The first thing you buy from a keeper of this town today costs 30% less. |
| **Wolf heads are paid** | When the cattle come down from the hills, the wolves come down too, to earn their living. | One choice, *Show what you have killed* (a trophy): Coin +30 |
| **Bread at the church door** | Fools make feasts, and wise men eat them. | One choice, *Stand in the line* (no coin): Health +10; If you carry 25 coin or more: Guilt in your deck +1 |
| **A pig is on trial** | Show me the man, and I will show you the law. The pig has a lawyer. | One choice, *Speak for the pig* (no coin): With Presence 3 or more: your Favour with this realm +1; With less: Nerve -1 |
| **The boy bishop** | A boy of ten is bishop until sunset. He has forbidden lessons. | Shrines ask 50% less today. Trainers ask 30% more. |
| **Dark at noon** | It was dark at noon for as long as a psalm takes. The cocks crowed twice. | Shrines ask 40% more today. Everybody else asks 15% less. One choice, *Ring the bell with them* (no coin): Costs no coin; Health -3; Dread in your deck -1 |
| **The smiths strike for a wager** | A good piece of steel is worth a penny. Today it is worth a crowd. | Smiths ask 25% less today. One choice, *Take the third hammer* (no coin): With Might 3 or more: Upgrade 1 random card; With less: Health -5 |
| **The old company dines** | Fourteen places are laid. Five of them are taken. | One choice, *Sit with them* (no coin): Health +6 for each Wound in your deck; The Wounds stay |
| **Two houses are out** | They have fought over a ditch since their grandfathers. The ditch is dry. | Healers ask 25% more today. One choice, *Stand between them* (no coin): Costs no coin; Health -8; Renown +1 |

### Lines that people wrote

| Who | The line in the game | The original | The work |
|---|---|---|---|
| Apothecary | Eat and drink with measure, and defy the doctors. He sells to everybody else. | Eat and drink measurely, and defie the mediciners. | A Collection of Scotch Proverbs, 1663 (gutenberg.org/ebooks/7018) |
| Infirmarer | A man who studies revenge keeps his own wounds green. | This is certain, that a man that studieth revenge, keeps his own wounds green, which otherwise would heal, and do well. | Francis Bacon, Essays: Of Revenge (gutenberg.org/ebooks/575) |
| Baker | Many worry about flour who have bread enough. She lets you sleep by the oven. | Many cares for meal that has baken bread enough. | A Collection of Scotch Proverbs, 1663 (gutenberg.org/ebooks/7018) |
| Cockpit-Keeper | A cock is brave on his own dunghill. He has room at the inn for people as well. | A Cock is crouse upon his own midding. | A Collection of Scotch Proverbs, 1663 (gutenberg.org/ebooks/7018) |
| Goldsmith | Men may buy gold too dear. He buys it back. | Men may buy Gold over dear. | A Collection of Scotch Proverbs, 1663 (gutenberg.org/ebooks/7018) |
| Bell-Founder | The bell always says what the fool is thinking. | As the fool thinks ay the bell clinks. | A Collection of Scotch Proverbs, 1663 (gutenberg.org/ebooks/7018) |
| Copyist | Of making many books there is no end. She has stopped looking for it. | of making many books there is no end; | King James Bible, Ecclesiastes 12:12 (gutenberg.org/ebooks/10) |
| Auctioneer | If a man knew what would be dear, he would need to trade for only one year. | If a man knew what would be dear, he would be but Merchant for a year. | A Collection of Scotch Proverbs, 1663 (gutenberg.org/ebooks/7018) |
| Dancing-Master | The next time you dance, watch whom you take by the hand. | The next time ye dance, wit whom ye take by the hand. | A Collection of Scotch Proverbs, 1663 (gutenberg.org/ebooks/7018) |
| Sanctuary-Keeper | Nearest to the church, farthest from God. He has the key. | Neirest to the Kirk, farthest fra God. | A Collection of Scotch Proverbs, 1663 (gutenberg.org/ebooks/7018) |
| Letter-Cutter | Gravestones tell the truth for about forty years. He charges by the letter. | Gravestones tell truth scarce forty years. | Sir Thomas Browne, Hydriotaphia, 1658 (gutenberg.org/ebooks/586) |
| Young Heir | Death at one door, and the heir at the other. He came in with a bottle. | Dead at the one door, and heirship at the other. | A Collection of Scotch Proverbs, 1663 (gutenberg.org/ebooks/7018) |
| Wandering Scholar | He wears yellow, knows the black art, and owes the inn for a week. | These are beggars or adventurers who wear yellow garments, come from Venusberg, know the black art, and are called rambling scholars. | The Book of Vagabonds and Beggars, translated by J. C. Hotten, 1860 (gutenberg.org/ebooks/46287) |
| Marriage-Broker | There are many fair words in the making of a marriage, and few when the dowry is paid. | There are many fair words in the marriage making, but few in the tochergood paying. | A Collection of Scotch Proverbs, 1663 (gutenberg.org/ebooks/7018) |
| Poppy-Seller | Poppy eases pain and brings on sleep. It does not say when to stop. | Poppy seeds, ease pain, provoke sleep. | Nicholas Culpeper, The Complete Herbal, 1653 (gutenberg.org/ebooks/49513) |
| Exile | Many aunts, many uncles, many kin, and few friends. He asks if you have been past his house. | Many Aunts, many Eames, many kin, and few friends. | A Collection of Scotch Proverbs, 1663 (gutenberg.org/ebooks/7018) |
| The prices are cried | Counting often makes good friends. The crier reads every price aloud, and the shops hate him. | Oft counting makes good friends. | A Collection of Scotch Proverbs, 1663 (gutenberg.org/ebooks/7018) |
| A sale by the candle | All the winning is in the first buying. They bid until the candle is out. | All the winning is in the first buying. | A Collection of Scotch Proverbs, 1663 (gutenberg.org/ebooks/7018) |
| Wolf heads are paid | When the cattle come down from the hills, the wolves come down too, to earn their living. | When the cattle come down from the hills the wolves come down also to get their livelihood. | The Master of Game, about 1410 (gutenberg.org/ebooks/43452) |
| Bread at the church door | Fools make feasts, and wise men eat them. | Fools make feasts, and wise men eat them. | A Collection of Scotch Proverbs, 1663 (gutenberg.org/ebooks/7018) |
| A pig is on trial | Show me the man, and I will show you the law. The pig has a lawyer. | Shew me the man, and I will shew you the Law. | A Collection of Scotch Proverbs, 1663 (gutenberg.org/ebooks/7018) |
| The smiths strike for a wager | A good piece of steel is worth a penny. Today it is worth a crowd. | A good piece steil is worth a penny. | A Collection of Scotch Proverbs, 1663 (gutenberg.org/ebooks/7018) |
<!-- EXPANSION 3K end -->

<!-- EXPANSION 4D begin (written from play/game/data/x4d.js) -->
## People who remember

A temper says what a keeper is like. A memory says what they know of you. A keeper has one temper, and at most one memory at a time: both are one flag and one
line of rules on the sheet, one under the other. The memory's line is said in the place where the keeper's usual line stands, so the sheet does not grow.

- **Healing is never refused.** No temper, memory, or day of this part keeps Health or the removal of a Wound from you (`cures` in the block EXPANSION 4D of
  `play/game/keepers.js`), and none of them charges Nerve for it. In a land where every service takes a card, none of them makes healing dearer, because it would ask for a rarer card. `x4d.test.js` tries every pair of them.
- **When it is settled.** On the map, when you come in, for that day. In the Gauntlet it is read from what is kept, and only the memories of a deal count there.
  A memory that has done what it does stays on the sheet until you leave, dimmed.
- **One at a time.** The first of the list below that fits. Those that belong to a town (lost, helped) are settled once for the town, not once for each keeper.
- **A second price stands only once.** A keeper whose temper already names a second way to pay does not take spoils as well.
- **Old runs** (`S.map.folk` below 4) keep the people, the tempers, the strangers, and the days they had, and nobody in them remembers anything new.

### 12 tempers that change how you deal

| Temper | The rule, as the sheet says it | Suits | |
|---|---|---|---|
| **Patient** | Asks 15% more. Each visit without a purchase takes 15% off, down to 30% less. | Bone-Setter, Grey Sister, Quack, Widow, Ostler, Guest-Master, Smith’s Widow, Pawnbroker, Chapman, Packwoman, Anchoress, Penitent Brother, Hermit, Apothecary, Chart-Maker, Gaoler’s Wife, Old-Clothes Man, Bedesman | map only |
| **Single-Minded** | Healing aside, sells only the dearest thing: for half the price, or for an Uncommon card. | Bladesmith, Old Master, Nailer, Bookseller, Collector, Fencing Master, Prize-Fighter, Old Headsman, Goldsmith, Auctioneer, One-Legged Master | can keep you from it, never from healing |
| **Curious** | Pays 8 coin to keep 1 Rare card of yours until you win a fight. | Herbalist, Bladesmith, Bookseller, Collector, Old Soldier, Juggler, Sacristan, Hermit, Stone-Wife, Copyist, Chess-Player, Cutler |  |
| **Merciful** | Sells only healing, until your Health is at half or less. Then everything costs 30% less. | Almoner, Guest-Master, Storekeeper, Old Soldier, Parish Priest, Anchoress, Penitent Brother, Infirmarer, Sin-Eater, Sanctuary-Keeper, Scar-Wife | can keep you from it, never from healing |
| **Ambitious** | Sells healing, and the dearest thing first. After that, the rest costs 40% less today. | Armourer, Relic-Monger, Chapman, Factor, Packwoman, Bell-Founder, Chart-Maker, Auctioneer, Hiring Clerk | can keep you from it, never from healing |
| **Obliging** | You pay half now and half in the next town. If you cannot, you get a Debt. | Leech, Bone-Setter, Grey Sister, Field Surgeon, Bath-Keeper, Midwife, Innkeeper, Almoner, Widow, Brewster, Mess Sergeant, Hedge-Smith, Pawnbroker, Factor, Fossor, Apothecary, Infirmarer, Baker, Sin-Eater, Horse-Doctor, Cookshop-Keeper, Hiring Clerk | map only |
| **Carefree** | If your coin is short, all of it pays, as long as it covers half the price. | Quack, Bath-Keeper, Barber, Kitchen-Keeper, Ostler, Army Smith, Relic-Monger, Fence, Poor Knight, Juggler, Baker, Cockpit-Keeper, Drummer |  |
| **Vain** | 1 Renown of yours pays for up to 15 coin of a price. | Innkeeper, Armourer, Bladesmith, Fencing Master, Poor Knight, Sacristan, Goldsmith, Dancing-Master, Sanctuary-Keeper, Letter-Cutter, Bedesman | map only |
| **Unhurried** | Half the price, if you wait 2 days for it. | Leech, Old Master, Hedge-Smith, Barrow-Digger, Old Headsman, Well-Keeper, Copyist, Chess-Player, Letter-Cutter, Gaoler’s Wife, Cutler | map only |
| **Even-Handed** | A card as rare pays half the price of a card, and gear half that of gear. | Army Smith, Pawnbroker, Fence, Bookseller, Chapman, Storekeeper, Barrow-Digger, Copyist, Old-Clothes Man |  |
| **Thorough** | Asks 70% more for work on your cards, and does it twice. | Armourer, Old Master, Smith’s Widow, Drill Sergeant, Parish Priest, Fossor, Bell-Founder, Scar-Wife, One-Legged Master | can keep you from it, never from healing |
| **Sharp-Tongued** | Asks 35% less. Each thing you buy costs 1 Nerve as well, except healing. | Field Surgeon, Barber, Midwife, Kitchen-Keeper, Brewster, Mess Sergeant, Nailer, Fencing Master, Drill Sergeant, Prize-Fighter, Cockpit-Keeper, Dancing-Master, Horse-Doctor, Cookshop-Keeper, Drummer | can keep you from it, never from healing |

### 8 memories

| Flag | The rule, as the sheet says it | When | What the keeper says (one of three) |
|---|---|---|---|
| **Lost One of Theirs** | The first thing you buy in this town costs 25% more. Then it is forgiven. | A follower joined you in this town, and is with you no more (not when they are away at work). | You may seize goods for a debt, but not for unkindness. / You went out of here with one of ours. You have come back without. / The mother lives two doors down. Keep your voice low. |
| **Helped Here** | 1 thing of up to 12 coin costs nothing, once in this town. | You did one of the good deeds of a town here (`DEEDS.md`). | Give and take makes good friends. / You did not have to do that. Take something. / They still talk about it at the well. |
| **Killed the Lord** | With the first thing you buy, 2 unknown sites near you are shown. | The lord of this land is beaten. | All the keys of the country do not hang at one belt. / Nobody has come for the rent since. / We took his arms down from the gate the same night. |
| **Came Back Poor** | Everything costs 25% less while you carry less than 15 coin. | You left with 40 coin or more the last time, and come with 12 or less. | An empty purse makes a shy buyer. / You had a full purse the last time. It happens. / Sit down first. We will talk about the money after that. |
| **Sold Spoils** | A trophy pays for up to 12 coin of a price. | You paid this keeper with a trophy, a piece of gear, or a load. | An ill-won penny brings down a pound. / I had no trouble selling the last one. Do you have another? / I did not ask then, and I am not asking now. |
| **Hard Bargain** | The first thing you buy costs 15% more. | The temper took 25% or more off what you bought the last time, or you won the toss, or came to a haggler’s second price. | Honey is bought dear when you lick it off a thorn. / I have thought about our last price since. / You had the better of me once. |
| **Paid Well** | The first thing you buy costs 15% less. | You paid 25 coin or more for one thing, or 15% more than its usual price. | Goodwill should be taken as part of the payment. / You did not argue the last time. I noticed. / I keep the good ones under the table, for people like you. |
| **Bought Nothing** | What only this keeper sells, you get after you have bought something else. | You left twice in a row without buying anything. | They buy cheap who bring nothing home. / You again. Looking costs nothing, as you know. / You had everything in your hands the last time, and put it all back. |

"Came back rich" is no memory: the temper Shrewd already asks more of a full purse.

### 10 more keepers

| Keeper | Trade | Line | The offer nobody else has | Tempers |
|---|---|---|---|---|
| **The Scar-Wife** | Healer | A bad wound may heal. A bad name will kill you. | *It will hold now* (16 coin): 1 Wound in your deck becomes Old Scar | war-worn, merciful, rough, thorough |
| **The Horse-Doctor** | Healer | A short horse is soon rubbed down. He makes no other difference between patients. | *What he gives a horse* (11 coin): Health: half of what you are missing | sharp-tongued, in a hurry, haggler, obliging |
| **The Cookshop-Keeper** | Rest | Hungry men think the cook lazy. She lets them think it. | *A pot for the whole table* (7 coin): Health +4, and +4 for each follower with you | sociable, obliging, neighbourly, sharp-tongued |
| **The Gaoler’s Wife** | Rest | Slow to bed, slow out of it. She lets the empty cells, and leaves the door open. | *Two nights in the end cell* (no coin): Costs no coin; 2 days pass; Health +12 | patient, crooked, trusting, unhurried |
| **The Cutler** | Smith | He asks what it is used for. Then he asks to keep it a while. | *Left on the wheel* (9 coin): 1 card of your choice leaves your deck until you have won 2 fights; It comes back upgraded | unhurried, slow, curious, proud |
| **The Old-Clothes Man** | Trader | A new pair of breeches shames an old coat. He buys the coat. | *Yours for one of his* (10 coin): 1 piece of your gear is gone; You may take 1 of 3 pieces for the same slot, as rare or 1 rarity better | even-handed, haggler, crooked, patient |
| **The Hiring Clerk** | Trader | Everybody in the book can be had. She writes down who comes back. | *One out of the book* (6 coin): 1 follower of yours stays here; You may take on 1 of 3 others | ambitious, shrewd, sociable, obliging |
| **The One-Legged Master** | Trainer | He lost the leg to a beginner. He teaches beginners. | *Learned again, properly* (20 coin): 1 card of your choice leaves your deck; You may add 1 of 3 cards of the same rarity and type, upgraded | single-minded, thorough, unimpressed, war-worn |
| **The Drummer** | Trainer | She beat the retreat once. Nobody has asked her about it a second time. | *On the first beat* (18 coin): 1 card of your choice is in your hand at the start of every fight | sharp-tongued, carefree, drinker, jealous |
| **The Bedesman** | Shrine | He is paid to pray for the dead. For lords he takes a longer candle. | *A candle for each lord* (10 coin): Maximum Health +1 for each lord you have beaten, 4 at most | devout, vain, patient, grieving |

### 10 strangers with a choice, and 5 second meetings

Before you open them, the list of the town shows a name and one line. Opened, there are two or three things to do with them. You choose one, and the others stay in
their places, closed. Some come again: at least 4 days later, in another town, once, and only after the choice named here.

| Stranger | Line | What can be done |
|---|---|---|
| **The Man With a Box** | He has been told not to open it, and not to put it down. His arms are tired. | *Keep it for him* (no coin): Coin +5; Nerve -1; He may come back for it<br>*Break the seal* (no coin): 50 in 100: Coin +16; 50 in 100: Wound in your deck +1 |
| **The Man With a Door** | The house has burned down. He has the door on his back, and has not found a place for it. | *Money for a wall* (9 coin): Your Favour with this realm +1; He may remember it<br>*Carry it a mile for him* (no coin): Health -5; Nerve +1; He may remember it |
| **The Star-Reader** | We can cut a person’s coat, she says, but not their fate. She has taken bets on yours. | *Bet against her* (12 coin): If you meet her again: Coin +26<br>*Ask what she sees* (8 coin): Your next 3 fights: you see the enemy’s cards for the next 2 rounds |
| **The Hunted Man** | Hanging goes by luck, he says. He asks which of the gates is not watched. | *Show him the gate* (no coin): Your Favour with this realm -1; He may remember it<br>*Show him to the watch* (no coin): Coin +12; Guilt in your deck +1; He has a brother |
| **The Substitute** | He serves other people’s sentences. He has been hanged for a grocer, though not completely. | *He carries it for you* (9 coin): Guilt in your deck -1<br>*He carries everything* (9 coin): Removes every Guilt and every Shame from your deck; Your Renown -1 |
| **The Needle-Man** | He draws under the skin, with soot and a bone needle. None of it comes off. | *A bear on the shoulder* (6 coin): Might +1; Maximum Health -4<br>*An eye in the palm* (6 coin): Wits +1; Maximum Health -4<br>*A nail over the heart* (6 coin): Will +1; Maximum Health -4 |
| **The Buyer of Years** | She pays for years. She has been thirty for as long as the innkeeper can remember. | *Sell her some* (no coin): Maximum Health -4; Coin +18<br>*Buy some back* (28 coin): Maximum Health +4; Health +4 |
| **The Executor** | Death and marriage make settling day. He reads out the will of a man you killed, and you are in it. | *Take what he left you* (no coin): You may take 1 of 2 Uncommon pieces of gear; Guilt in your deck +1<br>*Pay for his stone* (14 coin): Renown +1; Guilt in your deck -1, if you have one |
| **The Fight-Book Writer** | She draws how people kill each other, with notes in the margin. She has room for one more page. | *Show her yours* (no coin): 1 upgraded card of your choice loses its upgrade; Coin +14<br>*Buy a page of hers* (15 coin): You may add 1 of 3 Uncommon attack cards to your deck |
| **The Lazar** | He rings before he speaks. It is eleven years since anybody shook his hand. | *Shake his hand* (no coin): Health -4; Nerve +2<br>*Put coin in the bowl* (4 coin): Nerve +1 |
| **The Man With a Box** (again, after *Keep it for him*) | He is glad to see you, and gladder to see the box. He looks at the seal first. | *Give it back* (no coin): Coin +12; Nerve +1<br>*Say that it was stolen* (no coin): You may take 1 of 2 Rare pieces of gear; Guilt in your deck +1 |
| **The Man With a Door** (again) | There is a house round the door now. It has one room, and he offers it to you. | *Sleep there* (no coin): Health +14; Nerve +1<br>*Drink to the house* (no coin): Removes 1 Burden of your choice from your deck |
| **The Star-Reader** (again, after *Bet against her*) | You are not dead. She counts it out without a word, and then asks you to sit. | *Take the money* (no coin): Coin +26<br>*Take her word instead* (no coin): Your next 4 fights: the enemy starts with 5 Fear |
| **The Hunted Man** (again, after *Show him the gate*) | He has a clean shirt and a horse. He does not say where they are from. | *Take a share* (no coin): You may take 1 of 3 Uncommon pieces of gear<br>*Tell him to go home* (no coin): Renown +1 |
| **The Brother of the Hanged** (again, after *Show him to the watch*) | You showed his brother to the watch. He has walked a long way to look at you. | *Pay him what a brother costs* (16 coin): Guilt in your deck -1, if you have one<br>*Let him hit you* (no coin): Health -9 |

### 6 more days of a town

| Day | Line | What it does |
|---|---|---|
| **Barter day** | The mint has not paid the garrison, and nobody trusts a new penny. | Every keeper is Even-Handed today: a card as rare pays half the price of a card, and gear half that of gear. |
| **The day of the dice** | Once a year the law on gaming is not read out. Everybody has noticed. | Every keeper is a Gambler today: you may toss for a thing, and pay nothing or double. |
| **Pardon day** | A fault once denied is committed twice. Today people prefer to say it aloud. | Nobody here holds anything against you today. One choice, *Say it aloud* (no coin): Removes 1 Guilt or 1 Shame from your deck; Your Renown -1 |
| **The early bell** | The gate closes at noon for a burial. People buy with one eye on the tower. | Every service asks 15% less today. You can buy 2 things in this town today, and healing is not counted. |
| **Masters’ day** | Each trade puts its best piece in the window, and looks at the windows of the others. | What only one keeper sells costs 30% less today. |
| **The shutters are down** | Somebody important is dying in the big house. The town is keeping quiet for him. | Healers, shrines and places to rest ask 20% less today. Smiths and traders sell only what nobody else sells. |

### 5 followers who want something

The wish stands on the plate of the follower: in the side strip the word *Wish*, as long as it is open, and on the sheet of the character what it is. They are met on the map only.

| Follower | Rarity | Line | The rule | The card |
|---|---|---|---|---|
| **The Goose-Girl** | Common | She has never seen a house with stairs. | Adds Every Goose at Once to your deck; Wish: to see a city; You enter a city with her: her card is upgraded, and your maximum Nerve +1; You fight a lord before that: she goes home after the fight | *Every Goose at Once*: Deal 2 4 times. Upgraded: Deal 2 5 times. The enemy deals 2 less damage this round. |
| **The Unpaid Crossbowman** | Uncommon | He that pays last never pays twice. He has heard that one. | Adds On Account to your deck; Wish: the 24 coin he is owed. You can pay him wherever there is a place to rest; You pay him: his card is upgraded, and the damage of each of your attacks +1; You win a fight and carry 60 coin or more before that: he takes 24 coin and leaves you | *On Account*: Deal 12. This attack ignores Armour. Upgraded: Deal 16. This attack ignores Armour. |
| **The Barefoot Friar** | Uncommon | He preached to a wolf once. It heard him out. | Adds He Speaks to It First to your deck; Wish: that you slay no beast; 2 beasts got away or were let go: his card is upgraded, and Maximum Health +4; You slay a beast before that: he leaves you, Guilt in your deck +1 | *He Speaks to It First*: The enemy deals 5 less damage this round. Draw 1 card. Upgraded: The enemy deals 7 less damage this round. Draw 2 cards. |
| **The Younger Son** | Rare | Many a dog will die before he inherits. | Adds His Father’s Sword to your deck; Wish: a Rare piece of your gear or better. You can give it to him at a smith’s or a trader’s; You give it to him: his card is upgraded, and Guard at the start of every round +3; You carry 3 such pieces after a won fight, and he has none: he leaves you with 1 of them | *His Father’s Sword*: Deal 8. Gain 5 Guard. Upgraded: Deal 11. Gain 7 Guard. |
| **Yngva** | Legendary | She has outlived nine captains, two husbands, and every song about her. | Adds Yngva’s Shield to your deck; Wish: to die in a fight with a lord; Your Health would fall to 0 in such a fight: she dies in your place, and your Health is 15; You yield in any fight: she leaves you, Shame in your deck +1 | *Yngva’s Shield*: Held. Gain 15 Guard. Your Guard is not removed when the next round begins. Upgraded: Held. Gain 20 Guard. Your Guard is not removed when the next round begins. |

### Lines that people wrote

| Who | The line in the game | The original | The work |
|---|---|---|---|
| Lost One of Theirs | You may seize goods for a debt, but not for unkindness. | Ye may puind for debt, but not for unkindnesse. | A Collection of Scotch Proverbs, 1663 (gutenberg.org/ebooks/7018) |
| Helped Here | Give and take makes good friends. | Giff, gaff, makes good friends. | A Collection of Scotch Proverbs, 1663 (gutenberg.org/ebooks/7018) |
| Killed the Lord | All the keys of the country do not hang at one belt. | All the Keys of the Countrey hangs not at one Belt. | A Collection of Scotch Proverbs, 1663 (gutenberg.org/ebooks/7018) |
| Came Back Poor | An empty purse makes a shy buyer. | A teem purse makes a bleat merchant. | A Collection of Scotch Proverbs, 1663 (gutenberg.org/ebooks/7018) |
| Sold Spoils | An ill-won penny brings down a pound. | An ill win penny will cast down a pound. | A Collection of Scotch Proverbs, 1663 (gutenberg.org/ebooks/7018) |
| Hard Bargain | Honey is bought dear when you lick it off a thorn. | It is dear bought honey that is lickt off a thorn. | A Collection of Scotch Proverbs, 1663 (gutenberg.org/ebooks/7018) |
| Paid Well | Goodwill should be taken as part of the payment. | Good-will should be tane in part of payment. | A Collection of Scotch Proverbs, 1663 (gutenberg.org/ebooks/7018) |
| Bought Nothing | They buy cheap who bring nothing home. | They buy good cheap that brings nothing hame. | A Collection of Scotch Proverbs, 1663 (gutenberg.org/ebooks/7018) |
| Scar-Wife | A bad wound may heal. A bad name will kill you. | A bad wound may heal, but a bad name will kill. | Alexander Hislop, The Proverbs of Scotland (gutenberg.org/ebooks/26150) |
| Horse-Doctor | A short horse is soon rubbed down. He makes no other difference between patients. | a short Horse is soon wispt. | A Collection of Scotch Proverbs, 1663 (gutenberg.org/ebooks/7018) |
| Cookshop-Keeper | Hungry men think the cook lazy. She lets them think it. | Hungry men think the cook lazy. | Thomas Preston, A Dictionary of English Proverbs (gutenberg.org/ebooks/39281) |
| Gaoler’s Wife | Slow to bed, slow out of it. She lets the empty cells, and leaves the door open. | Laith to bed, laith out of it. | A Collection of Scotch Proverbs, 1663 (gutenberg.org/ebooks/7018) |
| Old-Clothes Man | A new pair of breeches shames an old coat. He buys the coat. | A new pair o’ breeks will cast down an auld coat. | Alexander Hislop, The Proverbs of Scotland (gutenberg.org/ebooks/26150) |
| Star-Reader | We can cut a person’s coat, she says, but not their fate. She has taken bets on yours. | We can shape their wylie-coat, but no their weird. | Alexander Hislop, The Proverbs of Scotland (gutenberg.org/ebooks/26150) |
| Hunted Man | Hanging goes by luck, he says. He asks which of the gates is not watched. | Hanging gangs by hap. | A Collection of Scotch Proverbs, 1663 (gutenberg.org/ebooks/7018) |
| Executor | Death and marriage make settling day. He reads out the will of a man you killed, and you are in it. | Dead and marriage makes Term-day. | A Collection of Scotch Proverbs, 1663 (gutenberg.org/ebooks/7018) |
| Pardon day | A fault once denied is committed twice. Today people prefer to say it aloud. | A fault once denied is twice committed. | Thomas Preston, A Dictionary of English Proverbs (gutenberg.org/ebooks/39281) |
| The Unpaid Crossbowman | He that pays last never pays twice. He has heard that one. | He that pays last never pays twice. | Thomas Preston, A Dictionary of English Proverbs (gutenberg.org/ebooks/39281) |
| The Younger Son | Many a dog will die before he inherits. | Mony a dog will dee ere you fa’ heir. | Alexander Hislop, The Proverbs of Scotland (gutenberg.org/ebooks/26150) |
<!-- EXPANSION 4D end -->

## Where it lives

| File | What it holds |
|---|---|
| `play/game/data/keepers.js` | The tempers, the offers of each trade, and the 49 keepers. |
| `play/game/data/days.js` | The week, and the days of a town: the 42 below, and 9 that follow a trouble (`DEEDS.md`). |
| `play/game/data/strangers.js` | The 30 strangers. |
| `play/game/keepers.js` | The rules: who keeps what, the safeguard, the prices, the new kinds of payment, later and wears off, the week, the day, strangers. It is laid over `run.js` by one marked block at the end of that file. |
| `play/game/data/x4d.js`, `play/game/x4d.test.js` | EXPANSION 4D: 12 tempers, 8 memories, 10 keepers, 10 strangers with a choice and their second meetings, 6 days, 5 followers with a wish. The rules are in the blocks EXPANSION 4D of `keepers.js` (tempers, memories, strangers, days) and `run.js` (wishes), and one line of `fight.js`. |
| `play/game/keepers.test.js` | The check: the same seed gives the same keeper, the safeguard over 40 worlds, every offer read and paid, each kind of price, the week, every day and stranger, an older save. |
| `art/studio/data/prompts/keepers.json`, `strangers.json` | A prompt for the picture of every keeper, every stranger, and the 16 people who hand out jobs in the Gauntlet (95). |

One function works out what a keeper asks: `priceOf` in `keepers.js`. One function there says what the state of the land is (`landState`, with
`landShift` for prices): both answer "nothing" today, and are where war, hunger or a fair in the land are to be read from.

## Pictures

Every keeper and stranger is listed in the Art Studio, in the groups Keepers and Strangers, with a prompt, as a person seen from the waist up (the
Studio's class for people one meets). Until a picture is painted the game shows the picture of a figure it already has in that person's place.

## Where this departs from LIVING.md, and why

- **Names.** Six of the people and houses named in LIVING.md carry other titles here, because the game already has something of that name or because a
  keeper is a person and not a house: the Herb-Wife is the Herbalist, the Tinker is the Hedge-Smith, the Deserters' Forge is kept by the Army
  Smith (the Deserter is a character one can play), the Good House by the Innkeeper (the Host is an enemy), the Thieves' Kitchen by the
  Kitchen-Keeper, the Hospice by the Almoner. The Grey Sister keeps her name although an enemy bears it: both are of the Grey Sisters of Thessane.
- **The Armourer** raises maximum Health with his best work, where LIVING.md gives "a point of Guard": a card that is better by one point for
  good is a rule of its own, and a large one.
- **The Collector** pays by how rare a trophy is (22 coin, or 48 for a Rare one or better), not double for one kind of trophy.
- **The Old Master** has a journeyman who works for coin, dear, so that the plain door stands in his own forge. The master himself works only for a trophy.
- **The Army Smith** costs Favour only for the stores he ran with, not for every sale.
- **"A load" as a price** is not a kind of its own. It is the promise: an errand of that place, at no pay, which may be a load to carry.
- **The holy day** halves what shrines ask. It does not make them free.
- **Days that follow the troubles of the land** wait for the troubles: `landState` answers "nothing" today, and a day can name a state in `more` or `only`.
- **A keeper in a land with a ferryman's fare** (where the land's law takes its price for everything) asks what the land asks. The want is not shown there.
- **The land's own services** (a place that exists once, like the Quartermaster of a garrison land) have no keeper. They are already one of a kind.
- **The weekdays** have their plain names, Sunday to Saturday. No names were made up for them.

## Left for the owner to decide

1. **The names of the weekdays.** Plain ones now. Names of the world's own would need the owner's ear, and seven more words to learn.
2. **Pictures of people.** The 72 are listed as the Studio lists everybody one meets: from the waist up. If keepers should be painted as whole
   figures, it is one word per entry in `art/studio/data/make-assets.js`, and the prompts' wording of the pose.
3. **A portrait on the town's sheet.** The rectangles of a town show no faces, to keep five or more of them readable. The face is on the keeper's own sheet.
4. **How often.** A stranger in one visit in four, a day met by luck in about one in four, the market one day in seven, the holy day one in seven. All are single numbers (`ODDS`, `LUCK`).
5. **How hard the tempers bite.** +20% and -15%, and 10% off for a keeper who knows you.
