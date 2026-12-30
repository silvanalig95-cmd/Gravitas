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
  open-handed **knows you** on a later day once you have paid there, and asks 10% less. A grasping keeper does not.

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

## Where it lives

| File | What it holds |
|---|---|
| `play/game/data/keepers.js` | The tempers, the offers of each trade, and the 49 keepers. |
| `play/game/data/days.js` | The week, and the days of a town: the 42 below, and 9 that follow a trouble (`DEEDS.md`). |
| `play/game/data/strangers.js` | The 30 strangers. |
| `play/game/keepers.js` | The rules: who keeps what, the safeguard, the prices, the new kinds of payment, later and wears off, the week, the day, strangers. It is laid over `run.js` by one marked block at the end of that file. |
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
