# Concordance: what the game already says about its world

Written by `design/world/make-concordance.js`. Do not edit by hand; run the script again.

Every proper name and every hint about the world that the content holds, with where it stands and the line it stands in. This is the evidence that `LORE.md` is drawn from; where the lore goes past it or against it, the lore says so.

Three sources, never mixed:

- **In the game**: `play/game/data/game.js`, what the build plays. 2341 names and lines read (59 enemies, 621 cards of which 154 have a flavour line, 83 events, 12 kinds of land, 59 pieces of gear, 10 followers, 13 traits, 28 services). Rules text is not read: it says nothing about the world.
- **On the map**: the baked continent of seed 14 (`play/game/data/world-map.js`): 8 realms, 82 lands, 272 named sites, 37 named rivers, 6 lakes. Its names are dealt from tables in `play/game/world.js`; they were not written to mean anything, and the lore gives them their meaning afterwards.
- **In the catalogue only**: enemies, places, events, rewards and quests under `design/` that the build does not hold (1808 names and lines). They are ideas in store, not facts; names and one-line descriptions only.

## Contents

- **Faith**
  - Saints by name (120)
  - The Church’s people and offices (55)
  - What the Church does and keeps (85)
- **The dead**
  - Dead kings and their courts (24)
  - The dead that walk, and what is done about them (80)
- **The uncanny**
  - The Night Mother (7)
  - Witches, hexes, and the people who deal in them (20)
  - Other uncanny things (36)
- **The riders and the great ills**
  - The Pale Rider, the Famine, plague and pox (36)
- **Crown, law and lords**
  - Kings, lords and their officers (100)
  - Law, custom and oaths (62)
- **War**
  - The war, the levy and the garrisons (67)
  - Free companies, reavers and other armed bands (36)
- **The old days**
  - The old empire, and every count of years (49)
- **Money and work**
  - Coin, debt and trade (53)
- **The year**
  - Named days, seasons and weather (33)
- **Beyond the map**
  - What lies outside the continent (4)
- **Registers**
  - Every enemy in the game
  - Named gear, followers and traits
  - Names a land can bear (the content’s own place names)
  - The map: realms, rulers, lands and their named sites
  - The map: roots the names are built on
  - The stock the map’s names are dealt from
  - What contradicts what

## Faith

### Saints by name

*Reads as:* Three saints are named in the build: Orran, Hild and Wend, each only in the name of a place a land can bear. The map names five on its lands and seats (Cuthred, Edmund, Wystan twice, Cyneburh, Sigeric) and builds village names on four more roots that are saints in the stock (Orran-, Hild-, Wend-, Aldric-). No saint has a story, a feast or a deed yet. Kings and saints share one stock of names: the three living kings (Oswin, Sigeric, Thurstan) all bear a saint’s name.

**In the game**

- card Martyr’s Share, flavour: “Every wound is a credit, somewhere.”
- enemy card Wystan Gets Up (The Pale Saint), flavour: “Two abbeys had his body. He got up in one of them.”
- enemy card Cyneburh’s Tears (The Weeping Saint), flavour: “Sold by the phial at Saint Cyneburh’s.”
- enemy The Relic-Thief, line: “He believes in the saint. He believes more in the price.”
- enemy The Pale Saint, line: “Two abbeys claim the body of Saint Wystan. He has got up in one of them.”
- enemy The Pale Saint, when it turns: “The niche is empty for good now.”
- enemy The Weeping Saint, line: “The abbey sold its grain in the famine year. The statue in the porch has wept since that winter.”
- enemy The Weeping Saint, when it turns: “It has stopped weeping.”
- enemy The Lost Soldier, line: “Old King Sigeric set him here to hold the road, and was killed at the ford that day.”
- enemy The Bone-Saint, line: “Hands still joined. Whatever it prays to has begun to answer.”
- enemy The Bone-Saint, when it turns: “The reliquary stands open. It does not close again.”
- kind of land Market town, a stop: “The Shrine: A saint, a beggar, a hand in your purse”
- kind of land Pilgrim road, a stop: “The Relic-Sellers’ Booths: A saint’s finger, probably”
- kind of land Mine, a stop: “The Adit Shrine: The miners’ saint: a blessing before the dark”
- kind of land Catacomb, a stop: “The Martyrs’ Vault: A relic touched: a Litany learned, Nerve restored”
- kind of land Catacomb, its way out: “The Saint’s Chamber”
- kind of land Catacomb, at parting: “Three buyers: A saint’s bone, and three people at the charnel door who want it.”
- event The Alms Box, line: “Oak, iron-bound, and nobody about. The saint above it is looking elsewhere.”
- event The Alms Box, choice “Put something in”: “The coin falls a long way. The saint gives two for one to the penitent.”
- event The Alms Box, choice “Leave it be”: “The saint goes on looking elsewhere.”
- event The Relic-Monger, line: “Three fingers of the same saint. He had large hands, it seems.”
- event The Relic-Monger, choice “Buy nothing”: “He wishes you the saint’s blessing, at no charge.”
- event The Saint’s Loan, line: “The bones are owed to the parish. The parish is twelve people now.”
- event A Door Sealed From This Side, line: “Lead in the cracks, and a saint’s name scratched over and over.”
- event The Weeping Saint in the Niche, line: “A saint in a niche, weeping. A queue. A friar with a bowl.”
- event The Weeping Saint in the Niche, text: “A saint in a niche, weeping. A queue. A friar with a bowl. The tears are real water. Where it comes from is the question nobody is asking.”
- service The Martyrs’ Vault, line: “A relic behind a grille, kissed smooth. The lamp over it has never been let go out.”
- Names only, kind of land Pilgrim road, a name it can bear: The Way of Saint Orran; Hild’s Mile; Saint Wend’s Way; Martyrs’ Walk.
- Names only, kind of land Fallen hall, a name it can bear: The Hall at Dun Wend; Aldric’s Seat.
- Names only, kind of land Battlefield, a name it can bear: Wend Bridge Field.
- Names only, kind of land Ice road, a name it can bear: Hild’s Ice.
- Names only, kind of land Catacomb, a name it can bear: Saint Orran’s Undercroft; Hild’s Galleries.

**On the map**

- realm 3: “King Sigeric the Younger”
- Names: the Hild Seams (land 5); the Orrangate Shire (land 15); the Way of Saint Orran (land 29); Saint Cuthred’s Mile (land 30); Saint Edmund’s Way (land 41); Saint Wystan’s Way (land 51); Saint Wystan’s Mile (land 57); Hild’s Ice (land 61); Hildness (site 150); Orranstead (site 477); Orranton (site 537); Wendhaven (site 562); Hildcote (site 600); Wendwick (site 684); Aldrictor (site 691); Aldricote (site 871); Saint Cyneburh’s (site 1015); Saint Sigeric’s (site 1393); Hild Stair (site 1491); Orrangate (site 1660); Hildbury (site 1701); Hildstaithe (site 1800); Orranden (site 1824); Aldricport (site 2050); Wendness (site 2058); Wendbury (site 2247); Aldricwell (site 2291).

**In the catalogue only (not in the build; a store to pick from)**

- kind of place Wayside shrine, line: “A saint in a niche, a candle stub, and somebody’s unanswered prayer.”
- state of a place A saint’s day, line: “The bones are out of the crypt and walking the bounds.”
- event Two Abbots and One Finger, line: “Both houses claim the saint. You are carrying the only part not in dispute.”
- event The Saint Among the Bones, line: “Six skulls on a shelf. One of them worked miracles. The labels have rotted.”
- event The Truce of Saint Orran, line: “One day in the year when no blood may be shed. It is today.”
- event The Saint Is Carried Out, line: “The way is clear. They bring the saint out, the first time in years.”
- gear Saint’s Finger, line: “There are eleven of these in the diocese. All genuine.”
- gear Saint’s Reliquary, line: “Silver-gilt, with a window. Whatever is behind it has gone brown.”
- relic Painted Saint, line: “Lime-wood, life-size, with a face somebody loved.”
- relic The Saint’s Tongue, line: “It has not corrupted. Now and then it has something to say.”
- follower The Relic-Thief, line: “He can tell a saint’s bone from a pig’s. He sells both as saint.”
- follower The Pedlar, line: “Ribbons, needles, and a saint’s tooth, if you are the sort who asks.”
- boon Blessed of the Road, line: “A wayside saint with no nose. He has seen everybody off.”
- boon Saint’s-Day Child, line: “Born on the feast. The saint has taken a mild interest ever since.”
- quest Three Waters, line: “River, sea, and marsh, in one flask. The saint was particular.”
- quest A Bell for the Saint, line: “The tower fell. The bell did not break. Somebody thinks that means something.”
- Names only, kind of place Old capital, a name it can bear: Old Wend.
- Names only, kind of place Tourney field, a name it can bear: Saint Aldric’s Meadow.
- Names only, kind of place Castle, a name it can bear: Castle Wend; Castle Aldric.
- Names only, kind of place Wayside shrine, a name it can bear: Saint Hild’s Niche; Saint Neot’s Spring; Saint Ivo at the Stile; The Roadside Martyr; Saint Osyth’s Candle; The Blind Saint.
- Names only, kind of place Hermitage, a name it can bear: Saint Cuth’s Cave.
- Names only, kind of place Abbey, a name it can bear: St. Orran’s; Wend Abbey; St. Hild’s; St. Aldric’s; St. Osyth’s; St. Sidwell’s.
- Names only, kind of place Cathedral close, a name it can bear: Wendminster Close; Saint Aldric’s Close; Hildminster; Orranminster.
- Names only, kind of place Penitents’ stair, a name it can bear: Saint Orran’s Stair; Hild’s Ladder; Martyr’s Climb; Aldric’s Thousand.
- Names only, kind of place Dead city, a name it can bear: Wendfall.
- Names only, kind of place Siege camp, a name it can bear: The Leaguer at Wend.
- Names only, kind of place Sacked town, a name it can bear: Burnt Wendbury.
- Names only, kind of place Cistern, a name it can bear: Saint Maren’s Well-House.
- Names only, kind of place Sunk abbey, a name it can bear: Saint Cuth’s under the Lake; Sunk Wend; Saint Eadgyth’s Below.
- Names only, kind of place Ford, a name it can bear: Saint Ivo’s Wade.
- Names only, kind of place Wreck, a name it can bear: The Good Hope of Wend.
- Names only, kind of place Leper house, a name it can bear: Saint Maren’s Lazar House; Saint Neot’s Without; Saint Sidwell’s Spital.
- Names only, kind of place Liberty, a name it can bear: The Liberty of Saint Wend; The Liberty of Saint Ivo.


### The Church’s people and offices

*Reads as:* A church with bishops (a hedge-priest is one “no bishop ordained”), abbesses, priors, deacons, friars, sextons, sacristans and lay brothers; an inquisition that keeps a mute; witchfinders paid by the head; flagellants and road preachers outside its walls. Pilgrims are common enough to pass for. In the game it is an abbess who keeps the hours, locks the penitent’s chain and hears confession (“She holds you to more, so she lifts more”), which the real Church never allowed. No pope, no council and no head of the Church is named anywhere.

**In the game**

- character The Penitent, line: “Whatever it was, he has not finished paying.”
- enemy card Litany of Knives (The Flayed Prior), flavour: “Prior Aldhelm wrote it for his thirty monks at Grim Priory.”
- enemy The Ferryman, line: “He has rowed Yew Sound since before there was a bishop, and he remembers every fare.”
- enemy The Road Preacher, line: “The end is coming. He would like it noted that he said so first.”
- enemy The Flagellants, line: “They have started on themselves and are looking for company.”
- enemy The Flagellants, ending, slain: “The Flagellants are dead, and look no different for it.”
- enemy The Grey Sister, line: “She nursed the dying until she saw how much quicker it could be.”
- enemy The Deacon and His Choir, line: “The old hymns, with new words.”
- enemy The Deacon and His Choir, when it turns: “The congregation joins in.”
- enemy The Deacon and His Choir, ending, slain: “The Deacon and His Choir are dead. The hymn stops in the middle of a word.”
- enemy The Flayed Prior, line: “Prior Aldhelm flogged his thirty monks until there were none left, and then he went on.”
- enemy The Flayed Prior, when it turns: “He stops counting the strokes.”
- enemy The Mad Hermit, line: “He has been arguing with something for eleven years. He is losing.”
- enemy The Hierophant, line: “He was a canon at Greymouth, and had the key to the wrong cupboard.”
- enemy The Inquisitor’s Mute, line: “The Inquisition’s prisoners go down the Iron Adit in the morning. He works the winch.”
- enemy The Inquisitor’s Mute, when it turns: “He does not hurry. He simply stops stopping.”
- kind of land Pilgrim road, line: “Everyone on it will be forgiven. Most are robbed first.”
- kind of land Pilgrim road, a stop: “The First Cross: An offering box and a monk with a tally”
- kind of land Pilgrim road, a stop: “The Penitents’ Camp: Flagellants, a preacher, somebody who wants company”
- kind of land Pilgrim road, a stop: “The Pilgrims’ Ford: Someone who cannot cross alone”
- kind of land Pilgrim road, a stop: “The Badge-Maker: A pilgrim’s badge: the doors it opens, the eyes it draws”
- kind of land Battlefield, a stop: “The Burial Party: Priests with shovels, short of hands”
- kind of land Catacomb, a stop: “The Bone-Sorter: An old lay brother who will shelve a card for you, for good”
- event Company on the Road, text: “A boy with a torch, a pilgrim with one shoe, and a man who keeps his sword arm free.”
- event Keep the Hours, line: “Seven offices a day, the first before light. They expect you at all.”
- event Keep the Hours, choice “Sing it as one sworn”: “You know the responses. The abbess lets you choose what is laid on the altar.”
- event Wear the Chain, line: “Eleven links, a collar, and a lock the abbess keeps the key to.”
- event Confession, line: “She has heard worse. She will not say from whom.”
- event Unlearning, line: “He asks what you would rather not know how to do.”
- event The Alms Box, choice “Put something in”: “The coin falls a long way. The saint gives two for one to the penitent.”
- event The Vigil of Arms, text: “One candle. The sacristan shows you where to kneel and takes the cushion away.”
- event The Saint’s Loan, choice “Swear to carry it to its parish”: “The sexton hands it over. He has your word, and he has written it down.”
- event The Long Night, choice “Wait for morning”: “It comes, after what the priests later agree was nine days.”
- event The Dog That Growls, line: “A witchfinder’s dog has stopped in the road and will not look away.”
- event The Dog That Growls, text: “A witchfinder’s dog has stopped in the road and will not look away. The witchfinder follows the dog’s eyes to you, and opens his book.”
- event The Weeping Saint in the Niche, line: “A saint in a niche, weeping. A queue. A friar with a bowl.”
- event The Weeping Saint in the Niche, text: “A saint in a niche, weeping. A queue. A friar with a bowl. The tears are real water. Where it comes from is the question nobody is asking.”
- gear Palmer’s Staff, line: “It has walked farther than you have. It complains less.”
- gear Palmer’s Staff, later: “You pass for a pilgrim”
- gear Flagellant’s Flail, line: “It has only ever been used on one man at a time.”
- gear Hair Shirt, later: “You pass for a penitent”
- gear Palmer’s Sandals, line: “Seven shrines in them already. The straps are newer than the soles.”
- gear Palmer’s Sandals, later: “You pass for a pilgrim”
- gear Sexton’s Shovel, line: “It has put more men in the ground than any sword here.”
- gear Penitent’s Scourge, line: “Knotted by its owner, for its owner.”
- follower The Pilgrim, line: “He has been to the far shrine twice. Nothing has happened yet.”
- follower The Pilgrim, later: “_While this follower is with you:_ you count as a pilgrim in events”
- follower The Hedge-Priest, line: “No bishop ordained him. He says God did not wait for the paperwork.”
- trait Unction, line: “The last rites, taken early. The priest said it could do no harm.”
- service The Hospice, an offer: “A pilgrim falls in with you”
- service The Station of the Stone, an offer: “Water from the monk”
- service The Station of the Stone, an offer: “The priest shuts his book”
- service The Bone-Sorter, line: “An old lay brother with a ledger of who lies where. He has a shelf for anything.”
- Names only, school: The Penitent.
- Names only, card: The Pilgrim.


### What the Church does and keeps

*Reads as:* Seven offices a day, the first before light (matins and compline are named). Confession, unction, vigils of arms, alms boxes, hospices, reliquaries, pilgrim badges, stations on a pilgrim road. Relics are bought, stolen and sold, and a saint’s bone finds “three buyers”. God is spoken of rarely and never named; the saints do the work. It is plainly a Latin Christianity of the fourteenth century with the names filed off.

**In the game**

- card Penance, flavour: “Three strokes, and count them aloud.”
- card Amen, flavour: “So be it. The oldest word they know.”
- card Martyr’s Share, flavour: “Every wound is a credit, somewhere.”
- card Bless the Blade, flavour: “Water, a word, and the edge means it.”
- card Compline, flavour: “Said under the breath, it still counts.”
- card Lay On Hands, flavour: “It should not work. He did not ask why it did.”
- card Cast Out, flavour: “Named, and told to go.”
- card Sanctuary, flavour: “No blood on this floor. That is the whole law.”
- card Requiem, flavour: “Read each morning at Candle Abbey, for the dead of Sable Lea.”
- card The Whole Office, flavour: “Seven times a day, and once in the night.”
- card Vigil, flavour: “A night on your knees, awake, with the sword.”
- enemy card Hymn (The Deacon and His Choir), flavour: “The old hymns, with new words.”
- enemy card Litany of Knives (The Flayed Prior), flavour: “He knows it by heart.”
- enemy card Litany of Knives (The Flayed Prior), flavour: “Prior Aldhelm wrote it for his thirty monks at Grim Priory.”
- enemy card Wystan Gets Up (The Pale Saint), flavour: “Two abbeys had his body. He got up in one of them.”
- enemy The Relic-Thief, line: “He believes in the saint. He believes more in the price.”
- enemy The Relic-Thief, spoils, slain: “The relic, to keep or to carry back, and coin.”
- enemy The Relic-Thief, spoils, broken: “The relic, and he swears it was for a sick child.”
- enemy The Relic-Thief, spoils, fled: “Nothing: if the fight ends on his third step, he is gone with it. The shrine remembers who let him go.”
- enemy The Deacon and His Choir, line: “The old hymns, with new words.”
- enemy The Deacon and His Choir, ending, slain: “The Deacon and His Choir are dead. The hymn stops in the middle of a word.”
- enemy The Pale Saint, line: “Two abbeys claim the body of Saint Wystan. He has got up in one of them.”
- enemy The Weeping Saint, line: “The abbey sold its grain in the famine year. The statue in the porch has wept since that winter.”
- enemy The Choir Below, line: “The abbey sank. The singing did not stop.”
- enemy The Choir Below, spoils, slain: “Silence. And the abbey plate, which is under a great deal of water.”
- enemy The Choir Below, ending, slain: “The Choir Below falls silent. The water closes over the abbey.”
- enemy The Bone-Saint, when it turns: “The reliquary stands open. It does not close again.”
- enemy The Bone-Saint, spoils, slain: “A finger-bone that is still warm: a relic. And silence in the catacomb.”
- kind of land Market town, a stop: “The Shrine: A saint, a beggar, a hand in your purse”
- kind of land Pilgrim road, a stop: “The Hospice: A bed, bread, feet washed”
- kind of land Pilgrim road, a stop: “The Relic-Sellers’ Booths: A saint’s finger, probably”
- kind of land Pilgrim road, a stop: “The Badge-Maker: A pilgrim’s badge: the doors it opens, the eyes it draws”
- kind of land Pilgrim road, its way out: “The Shrine Steps”
- kind of land Pilgrim road, at parting: “The vigil: A night awake before the bones. No rest in it, and something sharpened by it.”
- kind of land Standing stones, a stop: “The Altar Stone: Something left on it, and something expected in return”
- kind of land Fallen hall, a stop: “The Chapel of the House: His lord’s tomb. A prayer said here: he omits the Salute at the next meeting”
- kind of land Mine, a stop: “The Adit Shrine: The miners’ saint: a blessing before the dark”
- kind of land Catacomb, line: “Six hundred years of the faithful, shelved, and not all of them resting.”
- kind of land Catacomb, a stop: “The Martyrs’ Vault: A relic touched: a Litany learned, Nerve restored”
- event Keep the Hours, line: “Seven offices a day, the first before light. They expect you at all.”
- event Keep the Hours, choice “Keep all seven”: “By compline you have stopped counting. Two things you carry are better for it.”
- event Keep the Hours, choice “Sing it as one sworn”: “You know the responses. The abbess lets you choose what is laid on the altar.”
- event Wear the Chain, choice “Kiss a link and pay the box”: “Cold iron, and the taste of other people’s penance.”
- event Confession, line: “She has heard worse. She will not say from whom.”
- event The Alms Box, line: “Oak, iron-bound, and nobody about. The saint above it is looking elsewhere.”
- event The Vigil of Arms, line: “A night on your knees with the blade on the altar.”
- event The Relic-Monger, line: “Three fingers of the same saint. He had large hands, it seems.”
- event The Relic-Monger, choice “Buy nothing”: “He wishes you the saint’s blessing, at no charge.”
- event The Saint’s Loan, line: “The bones are owed to the parish. The parish is twelve people now.”
- event The Unburied, choice “Have the pilgrim say the words”: “He knows the long form. It takes until dark, and something lifts.”
- event A Body in the Weir, text: “Caught on the miller’s sluice. The miller would like it not to be. By law the parish that finds a corpse answers for it. The miller explains this with his purse already out.”
- event A Body in the Weir, choice “Pole it over the weir for him”, said: “It is the next parish’s now.”
- event A Voice From the Shaft, choice “Haul him up”: “A relic-thief, grey with dust, and very glad of you.”
- terms of a fight On Hallowed Ground, line: “Blood on these stones has to be answered for.”
- gear Palmer’s Sandals, line: “Seven shrines in them already. The straps are newer than the soles.”
- gear Rosary of Knots, line: “One knot for each time you did not run.”
- gear Hand of Glory, later: “_While you carry it:_ shrines are closed to you”
- follower The Pilgrim, line: “He has been to the far shrine twice. Nothing has happened yet.”
- follower The Hedge-Priest, line: “No bishop ordained him. He says God did not wait for the paperwork.”
- trait Unction, line: “The last rites, taken early. The priest said it could do no harm.”
- trait Witch-Named, later: “Shrines are closed to you > Each is closed until you pay [10] **coin** in penance there”
- service The Shrine, line: “There is a box by the altar. Nobody asks what goes into it.”
- service The Shrine, an offer: “Confess”
- service The Shrine, an offer: “Keep a short vigil”
- service The Shrine, an offer: “A blessing”
- service The Hospice, line: “A bed, bread, and your feet washed by somebody who does not ask your name.”
- service The Chapel of the House, line: “His lord lies here. Somebody still sweeps.”
- service The Martyrs’ Vault, line: “A relic behind a grille, kissed smooth. The lamp over it has never been let go out.”
- service The Martyrs’ Vault, an offer: “Touch the relic”
- Names only, card: Blood Tithe; Psalm; Sermon; Shrive; Last Rites.
- Names only, enemy card: A Stone, or a Blessing; Shared Penance; The Reliquary Opens; Absolve; Blessing; The Hymn Below; Alms for the King.
- Names only, kind of land Pilgrim road, a name it can bear: The Long Penance; Martyrs’ Walk.
- Names only, kind of land Catacomb, a name it can bear: The Low Minster; The Quiet Parish.


## The dead

### Dead kings and their courts

*Reads as:* The content holds four dead kings and has never told them apart: the Barrow-King (buried with his court; the Pale Crown is his), the Barrow-Wight (“a king once”, still expecting tribute), the King Under the Hill (not haggled with in six hundred years), and the Hollow King (his mail was empty; “every barrow in the land faces” his seat, and “the heir before you gets up” from it). The map’s Barrow King, ruler of the Barrow Realm, is the first of them.

**In the game**

- enemy card Tribute (The Barrow-King), flavour: “He still expects it.”
- enemy The Barrow-Wight, line: “It was a king once. It still expects tribute.”
- enemy The Barrow-Wight, ending, slain: “The Barrow-Wight lies down again, though not for ever.”
- enemy The Barrow-King, line: “He was buried with his court. They were not asked.”
- enemy The Barrow-King, when it turns: “The court stands up.”
- enemy The Barrow-King, spoils, slain: “The Pale Crown, if the crown is why you came. Grave silver.”
- event The King Under the Hill Lends, line: “He has gold and no use for it. He has uses for you.”
- event The King Under the Hill Lends, choice “Take a great deal”: “He helps you carry it to the door. He is patient with debtors.”
- event The Hollow King’s Seat, line: “Every barrow in the land faces this chair.”
- event The Hollow King’s Seat, choice “Sit”: “It is cold, and it fits. From now on the living see it on you.”
- event The Hollow King’s Seat, choice “Stand before it and give your name”: “The heir before you gets up to hear it.”
- gear The Hollow Mail, line: “The Hollow King wore it. When they opened it, that was all there was.”

**On the map**

- realm 6: “the Barrow King”

**In the catalogue only (not in the build; a store to pick from)**

- enemy The Hollow King, line: “The crown is still on. There is nothing under it.”
- enemy The Last Lord, line: “He holds a county of ash, and holds it well.”
- enemy The Last Lord, spoils, slain: “A county of ash, on paper. His seal opens every gate that is left.”
- kind of place Barrow field, line: “Kings under grass, buried with everything but company.”
- kind of place The Hollow Court, line: “The king is dead. Court is still held, and attendance is not optional.”
- kind of place The Hollow Court, after: “Beat the King and the Hollow Crown is on the floor. Whoever lifts it takes the law with them.”
- state of a place The lord is dead, line: “Three days dead, and the heirs have not finished counting.”
- event The Beggar King’s Court, line: “A cellar, a throne of crutches, and the best-informed man in the city.”
- event The Last Lord’s Muster, line: “A banner nobody has carried in thirty years is up over the gate.”
- service The Smith Under the Hill, line: “He does not work iron. Iron, he says, has not suffered enough.”
- Names only, kind of place The Hollow Court, a name it can bear: The Hollow Court.


### The dead that walk, and what is done about them

*Reads as:* The dead walk, and it surprises nobody. They keep doing what they did: a knight keeps a watch for a lord two hundred years dead, a host walks out of a town burned with its gates barred, hanged men, a drowned man, a bride. They cannot bleed, take no fear and do not break. The living answer with burial, corpse roads, salt, sextons, and resurrection men who sell bodies to physicians. The catacombs hold “six hundred years of the faithful”, and a parish answers for a corpse found in it.

**In the game**

- card Ring the Bell, flavour: “The dead know that sound. They were buried to it.”
- card Requiem, flavour: “Read each morning at Candle Abbey, for the dead of Sable Lea.”
- card Vengeance, flavour: “It was sworn over a grave. Graves are patient.”
- enemy card Beckon (The Fen Lights), flavour: “Follow me, in the voice of whoever you last buried.”
- enemy card Bury (The Ashen Host), flavour: “There are more of them in the ground than standing.”
- enemy The Revenant Knight, line: “His lord is two hundred years dead. Nobody has relieved the watch.”
- enemy The Revenant Knight, when it turns: “He remembers the war.”
- enemy The Resurrection Men, line: “The physicians pay by the body, and are not particular about the date.”
- enemy The Resurrection Men, ending, slain: “The Resurrection Men are dead. The physicians will take delivery all the same.”
- enemy The Resurrection Men, ending, broke: “The Resurrection Men leave the cart and run.”
- enemy The Ashen Host, line: “Sorrowstow burned with its gates barred. They have seen that somebody lives there now.”
- enemy The Ashen Host, when it turns: “They fall. Then they get up, as people do who have somewhere to be.”
- enemy The Ashen Host, ending, slain: “The Ashen Host fall as ash. The gate stands open.”
- enemy The Fen Lights, line: “Follow me, they say, in the voice of whoever you last buried.”
- enemy The Drowned Man, line: “The fen gives back what it is given, in the end.”
- enemy The Barrow-Wight, line: “It was a king once. It still expects tribute.”
- enemy The Barrow-Wight, ending, slain: “The Barrow-Wight lies down again, though not for ever.”
- enemy The Choir Below, line: “The abbey sank. The singing did not stop.”
- enemy The Choir Below, when it turns: “The drowned bells join in.”
- enemy The Choir Below, ending, slain: “The Choir Below falls silent. The water closes over the abbey.”
- enemy The Hanged Men, line: “Three on one beam. Nobody cut them down, so they came down.”
- enemy The Hanged Men, ending, slain: “The Hanged Men lie still, and this time on the ground.”
- enemy The Grave-Bride, line: “Buried in the dress, a week before it was needed.”
- enemy The Grave-Bride, when it turns: “She has waited a week longer than anyone should.”
- enemy The Bone-Saint, line: “Hands still joined. Whatever it prays to has begun to answer.”
- enemy The Bone-Saint, when it turns: “The reliquary stands open. It does not close again.”
- enemy The Bone-Saint, spoils, slain: “A finger-bone that is still warm: a relic. And silence in the catacomb.”
- enemy The Barrow-King, line: “He was buried with his court. They were not asked.”
- enemy The Barrow-King, when it turns: “The court stands up.”
- enemy The Barrow-King, spoils, slain: “The Pale Crown, if the crown is why you came. Grave silver.”
- kind of land Old road, a stop: “The Roadside Graves: A burial party, short of a bearer”
- kind of land Ferry, a stop: “The Drowned Fare: A hand on the gunwale, from the wrong side”
- kind of land Fallen hall, a stop: “The Chapel of the House: His lord’s tomb. A prayer said here: he omits the Salute at the next meeting”
- kind of land Battlefield, a stop: “The Standard: Still upright, in a dead man’s hands”
- kind of land Battlefield, a stop: “The Burial Party: Priests with shovels, short of hands”
- kind of land Battlefield, a stop: “The Dead Knight’s Horse: Standing over him. It will not be led”
- kind of land Mine, a stop: “The Treadwheel: A day on the wheel drains a level: one fight below is against something half-drowned”
- kind of land Catacomb, line: “Six hundred years of the faithful, shelved, and not all of them resting.”
- kind of land Catacomb, a stop: “The Ossuary Wall: Rings still on the fingers”
- kind of land Catacomb, a stop: “The Collapsed Gallery: A noble’s tomb behind the fall. Shifting it is not quiet”
- kind of land Catacomb, a stop: “The Painted Crypt: A family, painted at dinner, watching the door”
- kind of land Catacomb, its gate: “The Charnel Door”
- kind of land Catacomb, at parting: “Three buyers: A saint’s bone, and three people at the charnel door who want it.”
- event A Dead Man’s Pack, line: “He sat down against it to rest. That was some days ago.”
- event A Dead Man’s Pack, choice “Bury him”: “A shallow grave and a short prayer. It is more than most get.”
- event A Bottle Going Round, choice “Drink until it is funny”, said: “You sleep like the dead and wake better than they do.”
- event Drill Until You Drop, line: “The sergeant has buried better men than you. He says so often.”
- event The Unburied, line: “A season in the open. The crows have finished; the rest is yours.”
- event The Unburied, choice “Bury them”, said: “One of them is not dead.”
- event A Door Sealed From This Side, choice “Listen at it first”: “Something inside is counting, slowly, in a voice with no breath in it.”
- event The Hollow King’s Seat, line: “Every barrow in the land faces this chair.”
- event The False Beacon, choice “Take a turn at the pole”, said: “One of the drowned comes in with the casks, and looks at you.”
- event What He Left, line: “A woman is going through a dead man’s pockets at the gate.”
- event What He Left, text: “A woman is going through a dead man’s pockets at the gate. She looks up, and does not ask whether it was you.”
- event A Chained Chest in the Ford, choice “Drag it to the bank and stamp on the hasp”, said: “Mud, and a drowned ledger.”
- event A Body in the Weir, text: “Caught on the miller’s sluice. The miller would like it not to be. By law the parish that finds a corpse answers for it. The miller explains this with his purse already out.”
- event Something Heavy in the Net, choice “Haul”, said: “It has hands. It uses them on the net.”
- event Something Heavy in the Net, choice “Buy a share unseen”, said: “It has hands. It uses them on the net.”
- event The Corpse Road, line: “The straight way is the one the coffins take. Nobody walks it at night.”
- event The Corpse Road, text: “The straight way is the one the coffins take. Nobody walks it at night. It runs dead straight between the hedges, and the hedges lean away from it.”
- event The Corpse Road, choice “Walk it with your eyes up”: “You see who is to be buried next, and how. It is worth knowing.”
- event A Grave With Your Name on It, line: “The stone is not old. The name on it is yours.”
- event The Hollow Wall, text: “A stretch of wall that rings hollow when your scabbard knocks it. New mortar over old stone, and the old stone is scratched from the inside.”
- event The Hollow Wall, choice “Break it open”: “A cache, and what was walled up with it. It had been trying to get out.”
- event The Corner of Your Eye, choice “Follow where it goes”: “It leads you to what it was guarding. Grave silver. It comes away with you.”
- event Fog on the Moor, choice “Follow the lights”, said: “They lead you true, and past a drowned cart nobody had found.”
- gear Barrow Blade, line: “Green with a rust that is not rust.”
- follower The Camp Follower, line: “She has buried two armies and sold the boots of both.”
- service The Chapel of the House, an offer: “A prayer at the tomb”
- service The Chapel of the House, an offer: “Leave the fear with the dead”
- service The Chapel of the House, an offer: “Lay something in the tomb”
- Names only, card: Grave-Rot.
- Names only, enemy card: Grave Song; Grave-Dust; Grave-Cold; Overhand of the Dead; Drowned Verse.
- Names only, kind of land Old road, a name it can bear: Dead Men’s Mile.
- Names only, kind of land Battlefield, a name it can bear: Carrion Lea.
- Names only, kind of land Catacomb, a name it can bear: Saint Orran’s Undercroft.


## The uncanny

### The Night Mother

*Reads as:* One enemy and two pieces of gear. She is known in every village; the stories disagree and “all of them are true”. She spins (a distaff) and has teeth to spare. Nothing says what she is, where she lives, or what she wants.

**In the game**

- enemy The Night Mother, line: “Every village has a story about her. The stories do not agree, and all of them are true.”
- enemy The Night Mother, when it turns: “The stories stop disagreeing.”
- gear The Night Mother’s Distaff, line: “She spins. Nobody asks what from.”
- gear The Night Mother’s Tooth, line: “She has others.”

**In the catalogue only (not in the build; a store to pick from)**

- relic The Midwife’s Knife, line: “It cut the cord for half the valley. The Night Mother wants the rest.”
- relic The Night Mother’s Thimble, line: “She mends. She is very good. She keeps a tally in knots.”
- quest The Night Mother’s Favour, line: “She mended you. She did say there would be something.”


### Witches, hexes, and the people who deal in them

*Reads as:* Hexes work and are a trade: a hedge-witch, acolytes in fives with candles, a hierophant who “read the wrong book properly”. Being named by a witch marks a person (Witch-Named). Charms are sold and work a little (a hag-stone, a hand of glory). The Church hunts it by the head and is not seen to win.

**In the game**

- enemy The Hedge-Witch, line: “She was here before the hedge.”
- enemy The Acolytes, line: “Five hoods, five candles. One of them is somebody’s daughter.”
- enemy The Acolytes, ending, slain: “The Acolytes are dead. One candle is still burning.”
- enemy The Hierophant, line: “He was a canon at Greymouth, and had the key to the wrong cupboard.”
- enemy The Hierophant, when it turns: “The stones begin to hum.”
- enemy The Night Mother, spoils, slain: “What she kept in the jar. A legendary curse, or the lifting of every curse you carry.”
- enemy The Wildman, spoils, slain: “A tooth charm, and whatever he had kept from the last traveller.”
- kind of land Standing stones, a stop: “The Keeper of the Ring: A lesson that raises whichever attribute stands in the place of the one taught”
- kind of land Standing stones, a stop: “The Cult’s Fire: Hoods, candles, and a place left open in the circle”
- event Cards Laid Out, line: “She turns your own deck face up and tuts.”
- event The Witch-Bottle, line: “Pins, hair, a little of your own water, and the right word.”
- gear Hag-Fork, line: “Cut from a tree nobody would hang washing on.”
- gear Tooth Charm, line: “A wolf’s, the seller said. It is a dog’s.”
- gear Hag-Stone, line: “A stone with a hole worn through. Look, and regret it.”
- gear Hand of Glory, line: “A hanged man’s hand, pickled, with a candle of his own fat.”
- trait Witch-Named, line: “Somebody said it in the market. That is all it takes.”
- service The Keeper of the Ring, line: “She keeps the ring the way a shepherd keeps a hillside: by knowing it.”
- Names only, card: Ill-Wished; Fork the Curse.
- Names only, kind of land Standing stones, a name it can bear: The Hag’s Table.


### Other uncanny things

*Reads as:* Small, local, and told flatly: knockers in the mines who are owed a share; fen lights; a child on the road; a thing that wears your face; standing stones that “everybody knows not to count”; a night that lasts nine days and “has happened before”. None of it is explained, and none of it is rare enough to be news.

**In the game**

- enemy The Ferryman, line: “He has rowed Yew Sound since before there was a bishop, and he remembers every fare.”
- enemy The Acolytes, spoils, broken: “Coin. Two of them will be back at the stones.”
- enemy The Child on the Road, line: “Alone, crying, and a long way from any house.”
- enemy The Fen Lights, line: “Follow me, they say, in the voice of whoever you last buried.”
- enemy The Fen Lights, ending, slain: “The Fen Lights go out, one after another. The path is where it always was.”
- enemy The Hierophant, when it turns: “The stones begin to hum.”
- enemy The One Who Wears Your Face, line: “It came out of the Sedge Levels in your coat, and at Thorness they gave it your room.”
- enemy The One Who Wears Your Face, when it turns: “It stops copying and starts improving.”
- enemy The Knocker, line: “It taps before a fall, once for every man who will be under it.”
- enemy The Knocker, when it turns: “It stops knocking and comes through the wall.”
- enemy The Choir Below, line: “The abbey sank. The singing did not stop.”
- enemy The Bone-Saint, line: “Hands still joined. Whatever it prays to has begun to answer.”
- kind of land Standing stones, line: “Nobody knows who raised them. Everybody knows not to count them.”
- kind of land Standing stones, a stop: “The Thirteenth Stone: There were twelve when you came in”
- kind of land Ferry, line: “A rope, a flat boat, and a man who does not take coin.”
- kind of land Fallen hall, a stop: “The Minstrels’ Gallery: A tune, from nobody”
- event A Buyer of Bad Things, line: “He pays for what others pay to be rid of.”
- event The Knockers’ Share, line: “The miners leave a crust at every gallery mouth. Ask them why.”
- event The Drowning Stone, line: “A flat stone in black water. It takes weight, and gives some back.”
- event The Bone-Fire, line: “They burn what the year has finished with. It is not all bones.”
- event Hang It on the Oak, line: “Rags, shoes, a rusted sword. Each a thing somebody could carry no further.”
- event Sleep Inside the Ring, line: “Dry ground, no wind, and nobody local will go near it.”
- event The Well That Weighs, line: “Throw in what you can spare. It knows the difference.”
- event Follow the Lantern, line: “A light over the mere, patient as a hired guide.”
- event Follow the Lantern, choice “Follow it”: “Reeds, then water to the knee, then an island that is on no map.”
- event Follow the Lantern, choice “Follow it”, said: “You do not look at what holds the light.”
- event Follow the Lantern, choice “Follow it”, said: “You look, once, at what holds the light.”
- event The Long Night, line: “The sun does not come up. Old people say it has happened before.”
- event The Long Night, text: “The sun does not come up. Old people say it has happened before. Cocks crow at nothing. Somebody is ringing a church bell and has been for hours.”
- event A Stranger at Your Fire, line: “He asks to share your fire. The fire throws no shadow off him.”
- event A Stranger at Your Fire, text: “He asks to share your fire. The fire throws no shadow off him. He is courteous. He stands just outside the light until he is asked.”
- event A Grave With Your Name on It, line: “The stone is not old. The name on it is yours.”
- event The Corner of Your Eye, line: “Not there when you turn. Only you can see it.”
- event The Lamp Goes Out, line: “Not a draught. Something pinched the wick.”
- event Your Reflection Is Late, line: “In the pool, your reflection moves a moment after you do.”
- event The Thirteenth Stone, line: “Twelve stones on every map. You have counted thirteen, twice.”


## The riders and the great ills

### The Pale Rider, the Famine, plague and pox

*Reads as:* The Pale Rider is “not Death” but “one of the ones who ride ahead and make the arrangements”; the Famine “walks behind the bad harvests, tidying up”; a plague cart is “paid by the load”; the pox is an enemy. So the great ills have bodies and can be met on a road, and there are more riders than the one shown. “The famine year” is a fixed point in memory (a saint has wept since).

**In the game**

- enemy card Starved Flail (The Starved Deserter), flavour: “He swings like a man who has not eaten.”
- enemy card Quicklime (The Plague Cart), flavour: “By the shovel, with no ill will.”
- enemy card The Appointed Hour (The Pale Rider), flavour: “Not Death. One of the ones who ride ahead and make the arrangements.”
- enemy The Weeping Saint, line: “The abbey sold its grain in the famine year. The statue in the porch has wept since that winter.”
- enemy The Starved Deserter, line: “He ran from the war, and then from the war’s rations.”
- enemy The Plague Cart, line: “Two carters, paid by the load.”
- enemy The Plague Cart, spoils, broken: “They leave the cart. You may search it, at a price in Pox.”
- enemy The Pale Rider, line: “Not Death. One of the ones who ride ahead and make the arrangements.”
- enemy The Pale Rider, when it turns: “He looks at the glass, and then at you.”
- enemy The Pale Rider, spoils, slain: “The glass, stopped. A mythic card, and nothing else: he carried nothing.”
- enemy The Pale Rider, terms: “The Appointed Hour. At the end of round 8, you lose 30 Health, and Guard does not block it.”
- enemy The Famine, line: “It walks behind the bad harvests, tidying up.”
- enemy The Famine, when it turns: “It has finished with the fields. It has started on you.”
- enemy The Famine, spoils, slain: “Nothing. The next place has grain again, and prices fall.”
- event The Saint’s Loan, choice “Kiss it and put it back”: “The glass is cold. Something in you is not.”
- Names only, card: The Pox.
- Names only, enemy card: The Glass.
- Names only, kind of land Ice road, a name it can bear: The Glass Mile.

**On the map**

- Names: the Glass Mile (land 62).

**In the catalogue only (not in the build; a store to pick from)**

- enemy The Plague Doctor, line: “A beak full of herbs, and a rod to keep you at its length.”
- kind of place Leper house, line: “Outside the walls by law, and kinder than anything inside them.”
- kind of place Plague village, line: “The doors are marked, the well is sweet, and nobody is selling.”
- state of a place The plague is here, line: “Red crosses on the doors, and a cart that calls each morning.”
- state of a place Famine, line: “The dogs went first. Nobody asks about the cats.”
- event Carry the Litter, line: “Nobody touches a leper’s bearer. That is the fee, and the wage.”
- event The Shut House, line: “Boards on the door, a red cross, and a full strongbox by all accounts.”
- event The Pale Rider’s Game, line: “He has a board set up on a dead horse, and time.”
- chain of events The Rumour, link “What the Carters Say”: “They say the next town down the road will be shut for plague, or besieged, or burned, before the month is out. One of the three, named. The man telling it buys his own round.”
- chain of events The Rumour, link “It Is True”: “The stakes are up, or the gates are shut, or the smoke is rising. The law of this place is changed to match: quarantine, siege, or famine.”
- gear Leper’s Clapper, line: “Three boards on a cord. The road empties ahead of it.”
- gear Plague Censer, line: “Rue, wormwood, and whatever else was in the pot.”
- gear Pot of Quicklime, line: “For mortar, for graves, and for one other thing.”
- follower The Plague Doctor, line: “The beak is stuffed with herbs. So, he believes, is the problem.”
- boon Plague-Marked, line: “It took the rest of the house. It looked at you and moved on.”
- quest The Leper’s Letter, line: “From the lazar house, to my lord his brother. Handled, please note, with tongs.”
- quest Physic for the Plague Village, line: “They do not ask for a cure. They ask for it to hurt less.”


## Crown, law and lords

### Kings, lords and their officers

*Reads as:* There is a king whose name bailiffs use (“In the King’s Name”), a forest that is the lord’s, reeves, magistrates, a tax farmer who “bought the right to collect”, thief-takers, heralds, champions and tourneys. Lords are often dead and their oaths still run (“The oath outlived the lord”). No king, queen or lord is named in the game. The catalogue adds a Regent and a Bishop holding one old capital with “the crown under neither”, and a king’s forest with verderers.

**In the game**

- character The Sworn, line: “The oath outlived the lord.”
- card A Thousand Cuts, flavour: “Earl Leofric had thirty wounds at Sable Lea, and none was mortal.”
- card The Red Ledger, flavour: “The book is kept at Lychbridge. Three kings are in it.”
- card By My Oath, flavour: “The lord is dead. The oath did not notice.”
- enemy card Nock and Aim (The Poacher), flavour: “The forest is the lord’s. The bow is his.”
- enemy card Remembered Drill (The Drunk Knight), flavour: “He had a lord somewhere.”
- enemy card The Company’s Pay Chest (The Free Company’s Captain), flavour: “Three kings owe the Free Company. The captain still pays.”
- enemy The Revenant Knight, line: “His lord is two hundred years dead. Nobody has relieved the watch.”
- enemy The Bailiff’s Men, line: “They have a warrant. One of them can nearly read it.”
- enemy The Bailiff’s Men, spoils, slain: “Coin. A price on your head, and the Thief-Taker sets out.”
- enemy The Bailiff’s Men, ending, slain: “The Bailiff’s Men are dead. The warrant is still good.”
- enemy The Bailiff’s Men, ending, broke: “The Bailiff’s Men run. The report will say there were ten of you.”
- enemy The Tax Farmer and His Guard, line: “He bought the tolls for four years. This is the fourth, and he is short.”
- enemy The Tax Farmer and His Guard, ending, slain: “The Tax Farmer and His Guard are dead. The strongbox is open.”
- enemy The Tax Farmer and His Guard, ending, broke: “The guard is gone, and the Tax Farmer pays you to stop.”
- enemy The Reeve’s Champion, line: “Paid by the town to lose to nobody from out of it.”
- enemy The Reeve’s Champion, when it turns: “He stops fencing.”
- enemy The Thief-Taker, line: “He takes thieves for three courts, paid on delivery. The warrants do not say alive.”
- enemy The Thief-Taker, when it turns: “He stops trying to keep you whole.”
- enemy The Lost Soldier, line: “Old King Sigeric set him here to hold the road, and was killed at the ford that day.”
- enemy The Poacher, line: “The forest is the lord’s. The bow is his.”
- enemy The Drunk Knight, line: “He lost his lord at the ford and his horse at dice.”
- enemy The Free Company’s Captain, line: “Three kings hired him to hold Ironwall. He has written to all of them about the money.”
- enemy The Jarl and His Hearth-Men, line: “He took eleven ships up the Arn for one summer. That was two winters ago.”
- enemy The Jarl and His Hearth-Men, when it turns: “The men are down or gone. The Jarl takes up the axe himself.”
- enemy The Jarl and His Hearth-Men, ending, slain: “The Jarl and His Hearth-Men are dead. Not one of them stepped back.”
- enemy The Barrow-Wight, line: “It was a king once. It still expects tribute.”
- enemy The Barrow-King, spoils, slain: “The Pale Crown, if the crown is why you came. Grave silver.”
- kind of land Fallen hall, a stop: “The Chapel of the House: His lord’s tomb. A prayer said here: he omits the Salute at the next meeting”
- event The Debtor’s Stone, choice “Give your word in place of the coin”: “The magistrate takes it. He has seen your kind keep it.”
- event Drown the Paper, line: “Black water at the bottom of the workings. It has taken wills and bailiffs.”
- event You Saw It Done, choice “Tell the reeve”, said: “The reeve pays the informer’s rate and does not thank you.”
- event A Body in the Weir, choice “Fetch the reeve”: “The reeve pays the finder’s penny. The miller will remember you.”
- event Nobody in Particular, choice “Carry something heavy somewhere important”: “A steward who thinks he hired you writes you a pass.”
- event The Magistrate Needs a Witness, line: “He needs one more witness to something you did not see.”
- gear Herald’s Tabard, line: “A herald’s person is sacred. The tabard is all that says so.”
- gear The Thirteenth Key, line: “Twelve doors in the house. The steward counted twice.”
- service The Chapel of the House, line: “His lord lies here. Somebody still sweeps.”
- glossary Serves a lord, text: “A lawman or a man in a lord’s livery. Some cards work only against such enemies, and some never do.”
- Names only, enemy card: In the King’s Name; The Jarl’s Axe; Alms for the King.
- Names only, kind of land Old road, a name it can bear: The King’s Old Road.
- Names only, kind of land Mine, a name it can bear: The King’s Silver.

**In the catalogue only (not in the build; a store to pick from)**

- enemy The Lord’s Champion, line: “God defends the right. The lord has made sure of God’s champion.”
- enemy The Last Lord, line: “He holds a county of ash, and holds it well.”
- enemy The Verderer, line: “He knows every deer by sight, and now he knows you.”
- enemy The Verderer, spoils, slain: “The King’s warrant for the forest, and a horn that calls hounds.”
- enemy The Beggar King, spoils, broken: “The court scatters. He is still king tomorrow.”
- kind of place Village, line: “A church, a mill, a reeve, and a long memory for strangers.”
- kind of place Old capital, line: “Two banners on one wall, and the crown under neither.”
- kind of place Castle, line: “The lord is just. Ask anyone who is still here.”
- kind of place King’s forest, line: “Every deer in it belongs to a man who has never seen one.”
- kind of place The Hollow Court, line: “The king is dead. Court is still held, and attendance is not optional.”
- kind of place The Hollow Court, after: “Beat the King and the Hollow Crown is on the floor. Whoever lifts it takes the law with them.”
- kind of place Liberty, line: “Forty acres where the king’s writ stops and the knife’s begins.”
- state of a place The lord is dead, line: “Three days dead, and the heirs have not finished counting.”
- event The Tithe Barn by Night, line: “The lord’s tenth, stacked to the rafters. The lord is elsewhere.”
- event The Milestone, line: “The old kings measured everything. It has not helped them.”
- event The Herald’s Baton, line: “White wood, a ribbon, and the notion that nobody strikes the bearer.”
- event A Hostage for Your Good Conduct, line: “The castellan trusts nobody he cannot lock up.”
- event The Last Lord’s Muster, line: “A banner nobody has carried in thirty years is up over the gate.”
- event The Verderer’s Line, line: “A post with a hand nailed to it. Beyond is the lord’s forest.”
- event Distraint, line: “A bailiff at the gate with a paper that has your Debt on it.”
- event The Castellan’s Hand, line: “His hand slopes left and he is mean with ink. The seal is harder.”
- event Steel Stays Sheathed, line: “The peace is on. Fists are not steel, the reeve has ruled.”
- event The Reeve’s Reckoning, line: “The town has been watching. Towns do.”
- event A Boon of the Lord, line: “He says to name it. He has plainly decided already what he will refuse.”
- event Burn It or Leave It, line: “The reeve’s man is waiting at the fence with a torch and a purse.”
- gear Bailiff’s Tipstaff, line: “The crown on the end is brass. It still counts.”
- gear The Castellan’s Shield, line: “The third piece. He was buried without it, which was the insult intended.”
- gear Torc of the Ring-Giver, line: “A lord gives rings. That is what a lord is.”
- gear Straw Crown, line: “The harvest king wears it for a day. Then the harvest is brought in.”
- relic Boundary Stone, line: “Where it stands, the old lord’s word still runs. So you keep moving it.”
- relic Dead Lord’s Banner, line: “His men will follow it. So will the men who killed him.”
- relic Thief-Taker’s Book, line: “Names, marks, and prices. Yours may be in it.”
- relic A Lady’s Letters, line: “Tied with a ribbon. Warm reading, for a cold house.”
- relic Unsigned Pardon, line: “The king’s mercy, with a gap where the sinner goes.”
- relic The Regent’s Signet, line: “Whoever wears it speaks for the crown. The Regent is asking where it went.”
- relic The Fen-King’s Ring, line: “Bog-gold. The finger it came off was still pointing.”
- relic The King’s Shilling, line: “You took it. That is all the law needs to know.”
- follower The Fool, line: “Licensed to say anything. The licence was issued by a lord now dead.”
- follower A Lord’s Hostage, line: “Twelve years old, well fed, and worth more than everything you own.”
- boon The King’s Touch, line: “A king laid hands on you for the evil. One of you was cured.”
- boon King’s Man, line: “You did the crown a service. The crown remembers, in its way.”
- service Sell Blood, line: “He says it is for a countess. It is always for a countess.”
- quest Die Owing Nothing, line: “Borrow like a lord. Pay like a peasant: in full.”
- quest The Dying Knight’s Sword, line: “Take it to my lord. Do not let it be picked up by those.”
- quest The Castellan’s Bounty, line: “He promised fifty. He was very warm about it, at the time.”
- quest The Oath-Breaker, line: “He has served four lords. Each of them is certain he was the last.”
- quest The Tax Farmer, line: “He bought the right to collect. He means to see a return.”
- quest The Leper’s Letter, line: “From the lazar house, to my lord his brother. Handled, please note, with tongs.”
- Names only, kind of place Wayside shrine, a name it can bear: Our Lady of the Ditch.
- Names only, kind of place King’s forest, a name it can bear: The King’s Chase; The Verderer’s Wood.
- Names only, kind of place Barrow field, a name it can bear: The Kings’ Sleep.
- Names only, kind of place Siege camp, a name it can bear: The King’s Lines; The Regent’s Leaguer.
- Names only, kind of place Cistern, a name it can bear: The Kings’ Cistern.
- Names only, kind of place Wreck, a name it can bear: The King’s Ransom.


### Law, custom and oaths

*Reads as:* A dead man found on the road is the parish’s to answer for. Debts are worked off at a Debtor’s Stone. Thieves are branded where a glove will not cover it; the forest and its deer are the lord’s; trial by combat stands, and a killing has a blood-price. Warrants, charters and seals matter, and are forged. An oath binds past the death of the man it was sworn to, and breaking one is the worst thing the game’s first character can do.

**In the game**

- character The Sworn, line: “The oath outlived the lord.”
- card Blood Price, flavour: “It can be done. Not for nothing.”
- card Sanctuary, flavour: “No blood on this floor. That is the whole law.”
- card Sworn Stroke, flavour: “Every promise kept is weight behind the edge.”
- card Vengeance, flavour: “It was sworn over a grave. Graves are patient.”
- card Shield-Oath, flavour: “Sworn on the shield, so the shield stays up.”
- card Kept at Last, flavour: “Sworn to a dying man at Ashstow, and kept to his daughter.”
- card By My Oath, flavour: “The lord is dead. The oath did not notice.”
- enemy card Beg Your Pardon (The Cutpurse and Her Brother), flavour: “He apologises. She is already gone.”
- enemy card Read the Warrant (The Bailiff’s Men), flavour: “One of them can nearly read it.”
- enemy card Nock and Aim (The Poacher), flavour: “The forest is the lord’s. The bow is his.”
- enemy card Gallows Kick (The Hanged Men), flavour: “Heels first.”
- enemy card The Oath-Breaker’s Answer (The Oath-Breaker), flavour: “Aelfgar gave it at Sorrowstow, when they asked him for the key.”
- enemy The Bailiff’s Men, line: “They have a warrant. One of them can nearly read it.”
- enemy The Bailiff’s Men, spoils, slain: “Coin. A price on your head, and the Thief-Taker sets out.”
- enemy The Bailiff’s Men, ending, slain: “The Bailiff’s Men are dead. The warrant is still good.”
- enemy The Thief-Taker, line: “He takes thieves for three courts, paid on delivery. The warrants do not say alive.”
- enemy The Thief-Taker, spoils, slain: “His warrants. One of them is yours, and one is worth money.”
- enemy The Oath-Breaker, line: “He kept every oath but one. Nobody remembers the others.”
- enemy The Oath-Breaker, when it turns: “He stops pretending there are rules.”
- enemy The Poacher, line: “The forest is the lord’s. The bow is his.”
- enemy The Poacher, ending, slain: “The Poacher is dead. Somewhere there are brothers.”
- enemy The Poacher, ending, broke: “The Poacher throws down the bow.”
- enemy The Poacher, ending, yield: “The Poacher takes half your purse and your pride.”
- enemy The Barrow-King, when it turns: “The court stands up.”
- kind of land Fallen hall, a stop: “The Muniment Room: Deeds: who owns this, and who says so”
- event A Buyer of Bad Things, choice “Sell him a Debt”: “He buys the paper. Your creditor has a new debtor, and you do not ask who.”
- event Draw From the Armoury, choice “Take it on your oath”: “He writes “sworn” where the price should go, and points at the wall you are to stand on.”
- event The Debtor’s Stone, line: “Stand on it bareheaded, say you cannot pay, and it is somebody else’s.”
- event The Debtor’s Stone, text: “A worn block in the market, a clerk with a list, and a crowd that came for this.”
- event The Debtor’s Stone, choice “Stand on the stone”: “You say the words. Somebody laughs. The clerk strikes you from the list.”
- event The Debtor’s Stone, choice “Pay one off like an honest fool”: “The clerk counts it twice. Nobody claps.”
- event You Saw It Done, line: “You watched a man do a thing he will hang for. He knows you watched.”
- event You Saw It Done, text: “You watched a man do a thing he will hang for. He knows you watched. He is standing very still, the way a man does who is deciding something.”
- event A Body in the Weir, text: “Caught on the miller’s sluice. The miller would like it not to be. By law the parish that finds a corpse answers for it. The miller explains this with his purse already out.”
- event That Is My Brother’s Sword, choice “Pay the blood-price”: “It is yours in law now, here and anywhere.”
- event That Is My Brother’s Sword, choice “Swear that you came by it clean”: “He takes an oath for what an oath is worth. From you, that is everything.”
- event Nobody in Particular, text: “The porter waves you in with the day-labourers. Nobody looks at your face. Somebody hands you a basket. Nobody asks whose man you are.”
- event Spilled Wine, line: “Your elbow, his wine, his sleeve. He is already taking off a glove.”
- event Spilled Wine, text: “Your elbow, his wine, his sleeve. He is already taking off a glove. The room has gone quiet in the way rooms do.”
- event Spilled Wine, choice “Send your second”, said: “Your second wins, and hands you the stake.”
- event Spilled Wine, choice “Send your second”, said: “Your second loses, politely, and limps for a week.”
- event The Magistrate Needs a Witness, line: “He needs one more witness to something you did not see.”
- event The Magistrate Needs a Witness, text: “He needs one more witness to something you did not see. The accused is in the dock already, and has the look of a man who knows the count.”
- event The Magistrate Needs a Witness, choice “Swear to what you saw, which was nothing”: “The court believes one of your kind. The man’s kin find you afterwards, with what they have.”
- event The Press, choice “Give them one of yours”: “The quota is met. You are paid the bounty for a recruit.”
- event The Deserters’ Court, choice “Guilty”: “They hang him and split his share with you.”
- event The Deserters’ Court, choice “Fine him, and keep the fine as the court’s fee”: “Both sides call it fair, which is rarer than justice.”
- terms of a fight Blood Price, line: “Somebody has paid for this one dead, and he knows who.”
- terms of a fight Trial by Combat, line: “The court has heard both sides and would now like to see them.”
- gear Boundary Chain, line: “Forty links. It measured every field in the hundred, and moved a few.”
- trait Oathbound, line: “You swore, and you meant it. It has cost you since.”
- trait Branded, line: “A thief’s brand, where a glove will not cover it. Nobody stands close to it.”
- trait Vow of Silence, line: “You have not said a word since. It has not been missed.”
- Names only, school: The Sworn Sword.
- Names only, card: Vow of the Shield; Broken Oath; Show the Brand.
- Names only, enemy card: Call the Court; The Brand; The Vow.
- Names only, kind of land Catacomb, a name it can bear: The Hundred Thousand.


## War

### The war, the levy and the garrisons

*Reads as:* A war that is officially over and in practice not: a lost soldier whom “nobody told”, a levy on “day two hundred” of forty owed, deserters who ran “from the war’s rations”, a garrison that “stopped being paid”, a town “burned with the gates barred”, a sutler who has out-lasted four armies and a camp follower who has buried two. No line says who fought whom, or over what, or who won. A ford is remembered by those who were at it.

**In the game**

- card Dig In, flavour: “A ditch, a stake, and patience. Ask any siege.”
- enemy card Hand-Gonne, flavour: “More noise than aim, and enough of both.”
- enemy card Called Up, Not Asked (The Levy), flavour: “Whoever is next gets sent.”
- enemy card Behind the Pavise (The Black Fletcher), flavour: “Through the slot.”
- enemy The Revenant Knight, line: “His lord is two hundred years dead. Nobody has relieved the watch.”
- enemy The Revenant Knight, when it turns: “He remembers the war.”
- enemy The Lost Soldier, line: “Old King Sigeric set him here to hold the road, and was killed at the ford that day.”
- enemy The Lost Soldier, spoils, broken: “Only if frightened: he asks who won, and gives up the shield when you tell him.”
- enemy The Starved Deserter, line: “He ran from the war, and then from the war’s rations.”
- enemy The Reavers, line: “They came up the river when the garrison stopped being paid.”
- enemy The Levy, line: “Called up, not asked.”
- enemy The Levy, spoils, slain: “Coin, and a spear nobody wants. Their village hears of it.”
- enemy The Levy, ending, slain: “The Levy are dead. A village will hear of it.”
- enemy The Levy, ending, broke: “The Levy throw down their spears and go home.”
- enemy The Hedge Knight, spoils, slain: “His harness, and no ransom.”
- enemy The Ashen Host, line: “Sorrowstow burned with its gates barred. They have seen that somebody lives there now.”
- enemy The Drunk Knight, line: “He lost his lord at the ford and his horse at dice.”
- enemy The Drunk Knight, spoils, slain: “A Mail Shirt, dented. No ransom.”
- enemy The Sergeant-at-Arms, line: “Twenty years of other men’s mistakes, the first of them at Hoar Field.”
- enemy The Men-at-Arms, line: “Paid, fed, armoured, and bored.”
- enemy The Men-at-Arms, ending, slain: “The Men-at-Arms are dead. The harness is dented, and worth something.”
- enemy The Men-at-Arms, ending, broke: “The Men-at-Arms withdraw in good order. Nobody paid them for this.”
- enemy The Crossbowmen, line: “Two of them, spanning in turn. One is always loaded.”
- enemy The Crossbowmen, spoils, slain: “Coin, and a crossbow nobody has spanned.”
- enemy The Crossbowmen, ending, slain: “The Crossbowmen are dead. One bow is still spanned.”
- enemy The Crossbowmen, ending, broke: “The Crossbowmen leave the pavises and run.”
- kind of land Garrison, line: “A wall of shields is only as brave as its worst man.”
- kind of land Garrison, a stop: “The Muster Field: Drill: a guard card, or Might”
- kind of land Garrison, a stop: “The Engine Park: A catapult to crew: a stone thrown at whatever bars the way out”
- kind of land Garrison, at parting: “Sharing by lot: The spoil of the breach is shared by lot. Soldiers’ luck.”
- kind of land Fallen hall, line: “The roof fell in. The watch was never stood down.”
- kind of land Fallen hall, at parting: “The watch relieved: He is down. He could be given rest, or relieved of his harness.”
- kind of land Battlefield, line: “Yesterday it was a barley field. The barley lost as well.”
- kind of land Battlefield, a stop: “The Prisoners’ Pen: Men worth a ransom, and one worth more loose”
- event Drill Until You Drop, line: “The sergeant has buried better men than you. He says so often.”
- event The Old Wound Teaches, line: “He has carried his since the ford. He shows you how to stand.”
- event The Old Wound Teaches, choice “Sit and listen”: “He tells you about the ford. It takes the whole jug.”
- event Wind the Great Sling, line: “Forty men on the ropes of a trebuchet, and a gap where one fell.”
- event Wind the Great Sling, choice “Take the dead man’s place”, said: “The master of engines notices, and shows you how weight is thrown.”
- event Wind the Great Sling, choice “Buy a share in the sack”, said: “The wall comes down by evening.”
- event Wind the Great Sling, choice “Buy a share in the sack”, said: “The wall stands. The tally stick is firewood.”
- event The Unburied, text: “Eleven, in a row, where a line stood and then did not.”
- event The Sutler’s Wagon, line: “Half now. The rest when somebody else has finished bleeding.”
- event The Sutler’s Wagon, text: “A tilt cart, a pot on the boil, and a woman who has out-lasted four armies.”
- event A Chained Chest in the Ford, line: “Chained shut, and too heavy to have floated there.”
- event The Ford Is Out, line: “Brown water where the ford was, with a fence post going by in it.”
- event The Ford Is Out, text: “Brown water where the ford was, with a fence post going by in it. A carter on the far bank shouts something. The river takes it.”
- event The Press, line: “A sergeant with a list, and a quota he has not met.”
- event The Press, text: “A sergeant with a list, and a quota he has not met. He looks at your shoulders, then at his list, and licks his pencil.”
- event The Press, choice “Give them one of yours”: “The quota is met. You are paid the bounty for a recruit.”
- event An Army Passes, line: “A column four hours long. You stand in the ditch and watch it.”
- event An Army Passes, text: “A column four hours long. You stand in the ditch and watch it. Foot, then wagons, then the engines in pieces, then the people who follow armies.”
- event An Army Passes, choice “Pick up what it drops”, said: “A straggler does look back.”
- event The Deserters’ Court, line: “They are trying one of their own, and want a stranger to judge.”
- gear Great Sword of War, line: “Too long for a doorway. Fight outside.”
- gear Sergeant’s Halberd, line: “Three tools on one pole, and a use for each.”
- gear Linden Shield, line: “Made to be broken, like a promise at a siege.”
- gear The Standing Wall, line: “The Free Company’s great pavise. Forty years in the line, never once carried backward.”
- gear Deserter’s Boots, line: “Very little wear on the toes. A great deal on the heels.”
- gear War Horn, line: “It says one thing, and says it to everybody.”
- follower The Camp Follower, line: “She has buried two armies and sold the boots of both.”
- follower The Levy Spearman, line: “Forty days’ service owed. This is day two hundred.”
- trait Shield-Trained, line: “Six weeks of a sergeant hitting your shield until you stopped flinching.”
- service The Sutler, line: “Broth, salve, and all of yesterday’s news.”
- service The Muster Field, line: “A sergeant, a field, and the same six movements until your arms do them alone.”
- service The Muster Field, an offer: “A levy man is spared to you”
- Names only, enemy card: Levy a Fine.


### Free companies, reavers and other armed bands

*Reads as:* Soldiering is a trade (“War is a trade”): a Free Company with a captain, a pay chest, and a great pavise “forty years in the line”. Reavers “came up the river when the garrison stopped being paid”, and their jarl’s hearth-men are “the ones who stayed when the river froze”: so they came by river from a cold side, and a winter kept them. Below them: brigands, footpads, toll-men, the Beggar King’s boys.

**In the game**

- character The Sellsword, line: “Loyal while the purse is heavy.”
- card Let Him Break on It, flavour: “How the Free Company holds Ironwall: the others do the running.”
- enemy card The Company’s Pay Chest (The Free Company’s Captain), flavour: “Three kings owe the Free Company. The captain still pays.”
- enemy The Toll-Men, line: “A chain, three staves, and a toll that went up this morning.”
- enemy The Toll-Men, ending, slain: “The Toll-Men are dead. The chain lies in the road.”
- enemy The Toll-Men, ending, broke: “The Toll-Men drop the box and run. The road is free today.”
- enemy The Beggar King’s Boys, line: “Five of them. None over twelve.”
- enemy The Beggar King’s Boys, ending, slain: “The Beggar King’s Boys are dead. Somebody will have to tell the Beggar King.”
- enemy The Beggar King’s Boys, ending, broke: “The Beggar King’s Boys scatter. It is very quiet afterwards.”
- enemy The Footpad, line: “A knife and an apology.”
- enemy The Footpad, ending, slain: “The Footpad is dead in the ditch.”
- enemy The Footpad, ending, broke: “The Footpad runs, and will tell it differently.”
- enemy The Footpad, ending, yield: “The Footpad takes half your purse and wishes you a safe road.”
- enemy The Reavers, line: “They came up the river when the garrison stopped being paid.”
- enemy The Reavers, when it turns: “The chief shoulders through what is left of them.”
- enemy The Reavers, spoils, broken: “Coin. The river is full of boats going the other way.”
- enemy The Reavers, ending, slain: “The Reavers are dead to the last man.”
- enemy The Reavers, ending, broke: “What is left of the crew runs for the river.”
- enemy The Free Company’s Captain, line: “Three kings hired him to hold Ironwall. He has written to all of them about the money.”
- enemy The Free Company’s Captain, when it turns: “He calls up the reserve, and pays them in front of you.”
- enemy The Free Company’s Captain, ending, slain: “The Captain and the company are dead. The pay chest is yours.”
- enemy The Jarl and His Hearth-Men, line: “He took eleven ships up the Arn for one summer. That was two winters ago.”
- enemy The Jarl and His Hearth-Men, when it turns: “The men are down or gone. The Jarl takes up the axe himself.”
- enemy The Jarl and His Hearth-Men, spoils, slain: “Coin, a name, a Reaver’s Falchion.”
- enemy The Jarl and His Hearth-Men, ending, slain: “The Jarl and His Hearth-Men are dead. Not one of them stepped back.”
- kind of land Garrison, a stop: “The Captain’s Tent: Pay for a fight nobody else wants”
- kind of land Battlefield, at parting: “The victor’s harness: A captain’s whole harness, and time to change into it.”
- event The False Beacon, line: “A lantern on a pole, swung where the harbour light should be.”
- event Riders Behind, line: “Dust on the road behind, and it is keeping your pace.”
- event The Deserters’ Court, choice “Look in the pot”: “It was the captain. They have a new captain by morning, who pays his debts.”
- gear Shield of the Hearth-Men, line: “Painted with a hall that burned. They stood in front of it.”
- gear The Standing Wall, line: “The Free Company’s great pavise. Forty years in the line, never once carried backward.”
- gear The Standing Wall, later: “The Company wants it back > Its men bar your way in every third land”
- follower The Hired Blade, line: “His sword is for hire. So, he points out, is yours.”
- trait Captain’s Voice, line: “They do not obey the words. They obey the certainty.”
- Names only, card: The Hired Blade.


## The old days

### The old empire, and every count of years

*Reads as:* Three depths of time. Six hundred years: the catacombs begin to fill; the King Under the Hill is last haggled with. Two hundred years: a lord dies whose knight still stands watch; a saint stops moving in its niche. Living memory: forty years of a free company, “the famine year”, the war. Before all of it, an empire “nobody remembers” that built the straight roads (“The Legion Road”; mile-forts on the map). In the catalogue a black pilgrimage walks to a shrine “that burned a century ago”.

**In the game**

- enemy The Revenant Knight, line: “His lord is two hundred years dead. Nobody has relieved the watch.”
- enemy The Weeping Saint, line: “The abbey sold its grain in the famine year. The statue in the porch has wept since that winter.”
- enemy The Sergeant-at-Arms, line: “Twenty years of other men’s mistakes, the first of them at Hoar Field.”
- kind of land Pilgrim road, its gate: “The First Milestone”
- kind of land Old road, line: “Built by an empire nobody remembers, and still the straightest thing for miles.”
- kind of land Old road, a stop: “The Milestone: A name scratched over a name scratched over a name”
- kind of land Old road, a stop: “The Signal Post: A fire laid ready, and nobody to light it”
- kind of land Old road, its way out: “The Last Milestone”
- kind of land Old road, at parting: “Under the milestone: Travellers leave under the last stone what they are tired of carrying.”
- kind of land Mine, a stop: “The Old Workings: A gallery older than the mine”
- kind of land Catacomb, line: “Six hundred years of the faithful, shelved, and not all of them resting.”
- event Company on the Road, line: “Three at a milestone, each with a reason not to walk alone.”
- event The Mosaic Floor, line: “Gold tesserae, each the size of a tooth. Somebody has started already.”
- event The Mosaic Floor, choice “Lift three with careful hands”: “A knife point, a slow twist. The old masons set them to come out that way.”
- event The King Under the Hill Lends, choice “Name your own terms”: “He has not been haggled with in six hundred years. He seems to enjoy it.”
- event A Door Sealed From This Side, line: “Lead in the cracks, and a saint’s name scratched over and over.”
- event The Long Night, line: “The sun does not come up. Old people say it has happened before.”
- event The Long Night, text: “The sun does not come up. Old people say it has happened before. Cocks crow at nothing. Somebody is ringing a church bell and has been for hours.”
- event A Man Holding His Belly In, line: “Sitting against a milestone, holding himself together with both hands.”
- event A Man Holding His Belly In, text: “Sitting against a milestone, holding himself together with both hands. He asks if you have anything. He means anything at all.”
- gear The Standing Wall, line: “The Free Company’s great pavise. Forty years in the line, never once carried backward.”
- follower The Levy Spearman, line: “Forty days’ service owed. This is day two hundred.”
- service The Dew Pond, line: “Clay-lined, older than the sheep. The water is cold enough to count your teeth.”
- service The Charcoal Sled, line: “He has not spoken since Lammas. The fire says what needs saying.”
- Names only, kind of land Old road, a name it can bear: The Legion Road.

**In the catalogue only (not in the build; a store to pick from)**

- enemy The Black Pilgrimage, line: “Ten thousand penitents, walking to a shrine that burned a century ago.”
- kind of place Hermitage, line: “One cell, one man, and thirty years of saying nothing.”
- event The Bride Who Waits, line: “Dressed for a wedding sixty years gone. She asks if you brought it.”
- event The Milestone, line: “The old kings measured everything. It has not helped them.”
- event The Fair of Lost Things, line: “It sets up once a generation. Every stall sells something of yours.”
- event The Last Lord’s Muster, line: “A banner nobody has carried in thirty years is up over the gate.”
- event Over the Wall, line: “Sixty feet of somebody’s grandfather’s masonry, and a lit window at the top.”
- event Shoot for the Silver Arrow, line: “Sixty archers, one prize, and a forester nobody has beaten in nine years.”
- event Before Witnesses, line: “Two hundred people who will each tell it differently, and all tell it.”
- chain of events The Curse Carried, link “The One Who Made It”: “A woman in a hut made of doors. She made the curse for a faithless husband forty years ago and has been waiting to see how far it would walk.”
- chain of events The Knight’s Unfinished Quarrel, link “The Man Named”: “He sits at the high table. He is older than the letter makes him, and has a daughter on each side.”
- gear Hermit’s Staff, line: “He hit nobody with it for thirty years. It was a near thing.”
- relic The Company’s Pay Chest, line: “Three months’ pay for two hundred men. They are counting the days too.”
- relic The Drowned Bell, line: “It rang for forty years under the water, for nobody.”
- relic Indenture, line: “Seven years of a man, on one sheet, cut along a wavy line.”
- relic The Black Charter, line: “The first law, older than the realm. Every later law is a gloss.”
- follower The Gutter Boy, line: “Nine years old, or fourteen. He has never been asked.”
- follower The Pensioner, line: “Thirty years in the line. He has opinions about your footwork.”
- follower The Charcoal-Burner, line: “He has not spoken since Lammas. Nothing has needed saying.”
- follower The Journeyman Smith, line: “Three years on the road before the guild calls him master. This is three.”
- quest The Truce-Oath, line: “Two houses, forty years, and nobody left who remembers the pig.”
- quest Carry the Light, line: “Lit at the mother house a hundred years ago. Do not be the one.”
- quest The Justiciar’s Circuit, line: “He rode the circuit forty years and never struck first. Somebody must finish it.”
- quest The Last Assize, line: “The court has not sat in a hundred years. The bench is still warm.”


## Money and work

### Coin, debt and trade

*Reads as:* One money everywhere, called coin; silver, pennies and farthings are spoken of. Debt has its own school of cards (the Red Ledger), its own stone, and collectors who bought the right. Named trades: salt pans, mines with knockers, charcoal, tolls, counting-houses, fairs. Physicians pay for bodies; a witchfinder is paid by the head; a plague cart by the load. Nobody in the content is rich.

**In the game**

- card The Red Ledger, flavour: “The book is kept at Lychbridge. Three kings are in it.”
- card Martyr’s Share, flavour: “Every wound is a credit, somewhere.”
- enemy card By the Head (The Slaver and His Crew), flavour: “You are worth more whole.”
- enemy The Thief-Taker, line: “He takes thieves for three courts, paid on delivery. The warrants do not say alive.”
- enemy The Thief-Taker, spoils, broken: “He does not break. He is paid on delivery.”
- enemy The Resurrection Men, line: “The physicians pay by the body, and are not particular about the date.”
- enemy The Plague Cart, line: “Two carters, paid by the load.”
- enemy The Free Company’s Captain, spoils, broken: “The pay chest. One of them will follow you, for wages.”
- enemy The Barrow-King, spoils, slain: “The Pale Crown, if the crown is why you came. Grave silver.”
- kind of land Market town, a stop: “The Guildhall Vault: What the guilds lock up, and who watches it”
- kind of land Market town, a stop: “The Counting-House: A loan, a debt bought, a ledger altered”
- kind of land Old road, a stop: “The Tinker: Gear mended, small wares, a blade ground”
- kind of land Old road, a stop: “The Stone Bridge: Still standing. Somebody takes credit for that”
- kind of land Garrison, a stop: “The Quartermaster: Shields, spears, mail, sold by weight”
- kind of land Mine, line: “The silver ran out. The digging did not.”
- kind of land Mine, a stop: “The Tally-Man’s Hut: Lamp oil, rope, a pick. He buys ore and asks nothing”
- kind of land Mine, at parting: “The assay: The seam’s silver could be coin, or it could be an edge.”
- kind of land Ice road, a stop: “The Charcoal Sled: A warm hour: in your next fight you draw 5, as anywhere”
- event Terms From the One Who Ran, choice “Send the boy back with your answer”: “He comes over by dusk, for a first wage and no questions.”
- event A Fire Left Burning, choice “Wait for whoever lit it”, said: “A pedlar, glad of company. He unrolls his pack.”
- event A Quarrel Not Yours, line: “Two men, one debt, and one of them looking round for a second.”
- event A Buyer of Bad Things, choice “Sell him a Debt”: “He buys the paper. Your creditor has a new debtor, and you do not ask who.”
- event The Smith Who Is Owed, line: “He does not want your coin. He wants his apprentice back, breathing.”
- event The Smith Who Is Owed, text: “The boy was taken for a debt that was not his. The men who took him are still in the yard.”
- event Draw From the Armoury, text: “Racks to the rafters, and a ledger chained to the desk as if it were the valuable thing.”
- event The Alms Box, choice “Empty it”: “It is counted every evening by a brother who knows it to the farthing.”
- event Wind the Great Sling, choice “Buy a share in the sack”, said: “The wall stands. The tally stick is firewood.”
- event The Mosaic Floor, line: “Gold tesserae, each the size of a tooth. Somebody has started already.”
- event The King Under the Hill Lends, line: “He has gold and no use for it. He has uses for you.”
- event The King Under the Hill Lends, text: “The gold is heaped where he can see it. He does not blink, having nothing to blink with.”
- event The Knockers’ Share, choice “Knock back, in their count”: “Three, then three. They answer from the left wall, and the left wall is silver.”
- event Work the Seam, line: “Silver, they say. The props say otherwise.”
- event Drown the Paper, choice “Drown it”, said: “A man with a tally stick is waiting at the top.”
- event The Wildman’s Barter, line: “He has no use for coin. He bit one once.”
- event The Fishwife’s Credit, line: “She gives credit to anyone. She has six sons.”
- event Rake the Pans, line: “Salt is worth more than the men who rake it.”
- event Rake the Pans, choice “Rake for two”: “The overseer gives you the long rake and the wage that goes with it.”
- event A Chained Chest in the Ford, choice “Drag it to the bank and stamp on the hasp”, said: “Mud, and a drowned ledger.”
- event A Body in the Weir, choice “Fetch the reeve”: “The reeve pays the finder’s penny. The miller will remember you.”
- event The Ford Is Out, choice “Carry a merchant’s bales over on your back”: “Three trips. He pays by the bale and watches every one.”
- event The Deserters’ Court, choice “Look in the pot”: “It was the captain. They have a new captain by morning, who pays his debts.”
- event The Dog That Growls, choice “Run”: “He is paid by the head. He comes after yours.”
- event The Corpse Road, choice “Walk it as one of their own”: “They know their own. Nothing looks up. Somebody left silver on a stile for the bearers.”
- event The Corner of Your Eye, choice “Follow where it goes”: “It leads you to what it was guarding. Grave silver. It comes away with you.”
- service The Stalls, line: “Everything has a price. Most of it has had several.”
- service The Armourer, line: “Sold by weight. He keeps a thumb on the scale.”
- service The Tinker, line: “He mends what he can and sells what he cannot.”
- service The Charcoal Sled, line: “He has not spoken since Lammas. The fire says what needs saying.”
- service The Tally-Man’s Hut, line: “Lamp oil, rope, a pick. He buys ore and asks nothing, which is its own kind of question.”
- service The Bone-Sorter, line: “An old lay brother with a ledger of who lies where. He has a shelf for anything.”
- Names only, school: The Red Ledger.
- Names only, kind of land Ferry, a name it can bear: The Last Penny.
- Names only, kind of land Mine, a name it can bear: The King’s Silver.


## The year

### Named days, seasons and weather

*Reads as:* The year runs by the Church’s feasts (only Lammas is named) and by harvest and winter. Rivers freeze hard enough to hold ships. The north is ice with roads across it. No year is numbered anywhere in the content and no month is named.

**In the game**

- enemy The Weeping Saint, line: “The abbey sold its grain in the famine year. The statue in the porch has wept since that winter.”
- enemy The Winter Pack, line: “Grey, thin, and in no hurry at all.”
- enemy The Winter Pack, when it turns: “They have tasted you. The circle closes.”
- enemy The Winter Pack, spoils, broken: “Two pelts. The rest will find you again before the snow goes.”
- enemy The Winter Pack, ending, slain: “The Winter Pack is dead. The wood is quiet.”
- enemy The Winter Pack, ending, broke: “What is left of the Winter Pack goes back into the trees.”
- enemy The Famine, line: “It walks behind the bad harvests, tidying up.”
- kind of land Ice road, line: “The lake is the road until spring, and spring has a say.”
- kind of land Ice road, a stop: “The Sledge Camp: Furs, a winter cloak, gear from across the water”
- kind of land Ice road, a stop: “The Ice-Bound Ship: Frozen in since the first frost, with her crew’s winter stores”
- kind of land Ice road, a stop: “The Frozen Traveller: Sitting up, pack still on, a letter in his hand”
- event The Bone-Fire, line: “They burn what the year has finished with. It is not all bones.”
- event The Long Night, line: “The sun does not come up. Old people say it has happened before.”
- event The Long Night, text: “The sun does not come up. Old people say it has happened before. Cocks crow at nothing. Somebody is ringing a church bell and has been for hours.”
- event A Chained Chest in the Ford, text: “Chained shut, and too heavy to have floated there. Somebody meant to come back for it. The river has other plans by spring.”
- event A Chained Chest in the Ford, choice “Leave it for the river”: “By spring it will be somebody else’s puzzle.”
- event Ice on the Mere, choice “Cross”, said: “Light feet. You pass a pack frozen to the ice, and its owner under it.”
- service The Sledge Camp, line: “Furs, a winter cloak, and things from across the water that nobody here can name.”
- service The Charcoal Sled, line: “He has not spoken since Lammas. The fire says what needs saying.”
- Names only, kind of land Ice road, a name it can bear: The Winter Road; The Frozen Sound.

**In the catalogue only (not in the build; a store to pick from)**

- kind of place The Dead Men’s Fair, line: “One night a year the dead sell what they died with.”
- state of a place A feast day, line: “Bells since dawn, and the watch drunk by noon.”
- state of a place A hard winter, line: “The wells are iron. The crows have stopped bothering to fly.”
- state of a place Harvest home, line: “The one week of the year when there is enough.”
- gear Straw Crown, line: “The harvest king wears it for a day. Then the harvest is brought in.”
- relic Guild Papers, line: “Journeyman, in good standing, dues paid to Michaelmas.”
- follower The Charcoal-Burner, line: “He has not spoken since Lammas. Nothing has needed saying.”
- boon Saint’s-Day Child, line: “Born on the feast. The saint has taken a mild interest ever since.”
- boon Vow of Poverty, line: “Give it away. It was only ever lent.”
- quest The Thing in the Fen, line: “The fen-folk leave it a goat at midsummer. They have run out of goats.”
- Names only, kind of place Wolf-wood, a name it can bear: The Winter Wood.
- Names only, kind of place Siege camp, a name it can bear: The Third Winter Camp.


## Beyond the map

### What lies outside the continent

*Reads as:* Almost nothing, and that is itself a fact: the world of the game is this one land. Three hints of an elsewhere: a sledge camp sells “things from across the water that nobody here can name”; a pilgrim “has been to the far shrine twice”; raiders “use the ice as you do”. The reavers came from somewhere. No other country is named.

**In the game**

- kind of land Ice road, a stop: “The Sledge Camp: Furs, a winter cloak, gear from across the water”
- follower The Pilgrim, line: “He has been to the far shrine twice. Nothing has happened yet.”
- service The Sledge Camp, line: “Furs, a winter cloak, and things from across the water that nobody here can name.”

**In the catalogue only (not in the build; a store to pick from)**

- state of a place Occupied, line: “Foreign banners, and a curfew nobody will explain.”


## Registers

### Every enemy in the game

| Enemy | Level | Its line |
|---|---|---|
| The Bailiff’s Men | 1 | They have a warrant. One of them can nearly read it. |
| The Beggar King’s Boys | 1 | Five of them. None over twelve. |
| The Cutpurse and Her Brother | 1 | He apologises for bumping into you. She is already gone. |
| The Drowned Man | 1 | The fen gives back what it is given, in the end. |
| The Drunk Knight | 1 | He lost his lord at the ford and his horse at dice. |
| The Fair’s Champion | 1 | Undefeated, the banner says. The banner is new. |
| The Footpad | 1 | A knife and an apology. |
| The Hedge-Witch | 1 | She was here before the hedge. |
| The Levy | 1 | Called up, not asked. |
| The Lost Soldier | 1 | Old King Sigeric set him here to hold the road, and was killed at the ford that day. |
| The Poacher | 1 | The forest is the lord’s. The bow is his. |
| The Relic-Thief | 1 | He believes in the saint. He believes more in the price. |
| The Resurrection Men | 1 | The physicians pay by the body, and are not particular about the date. |
| The Road Preacher | 1 | The end is coming. He would like it noted that he said so first. |
| The Starved Deserter | 1 | He ran from the war, and then from the war’s rations. |
| The Toll-Men | 1 | A chain, three staves, and a toll that went up this morning. |
| The Wildman | 1 | Somebody’s son once. The wood has him now. |
| The Acolytes | 2 | Five hoods, five candles. One of them is somebody’s daughter. |
| The Barrow-Wight | 2 | It was a king once. It still expects tribute. |
| The Child on the Road | 2 | Alone, crying, and a long way from any house. |
| The Crossbowmen | 2 | Two of them, spanning in turn. One is always loaded. |
| The Deacon and His Choir | 2 | The old hymns, with new words. |
| The Duellist | 2 | She has killed four men at Ormbrook over who goes first through a door. |
| The Fen Lights | 2 | Follow me, they say, in the voice of whoever you last buried. |
| The Ferryman | 2 | He has rowed Yew Sound since before there was a bishop, and he remembers every fare. |
| The Flagellants | 2 | They have started on themselves and are looking for company. |
| The Grey Sister | 2 | She nursed the dying until she saw how much quicker it could be. |
| The Hanged Men | 2 | Three on one beam. Nobody cut them down, so they came down. |
| The Hedge Knight | 2 | Landless, lordless, and still better armed than you. |
| The Knife-Man | 2 | Small, quiet, and standing closer than he was. |
| The Knocker | 2 | It taps before a fall, once for every man who will be under it. |
| The Mad Hermit | 2 | He has been arguing with something for eleven years. He is losing. |
| The Men-at-Arms | 2 | Paid, fed, armoured, and bored. |
| The Pit’s Favourite | 2 | When the ox was sold, he pulled his father’s plough himself. |
| The Plague Cart | 2 | Two carters, paid by the load. |
| The Reavers | 2 | They came up the river when the garrison stopped being paid. |
| The Reeve’s Champion | 2 | Paid by the town to lose to nobody from out of it. |
| The Sergeant-at-Arms | 2 | Twenty years of other men’s mistakes, the first of them at Hoar Field. |
| The Tax Farmer and His Guard | 2 | He bought the tolls for four years. This is the fourth, and he is short. |
| The Barrow-King | 3 | He was buried with his court. They were not asked. |
| The Flayed Prior | 3 | Prior Aldhelm flogged his thirty monks until there were none left, and then he went on. |
| The Free Company’s Captain | 3 | Three kings hired him to hold Ironwall. He has written to all of them about the money. |
| The Grave-Bride | 3 | Buried in the dress, a week before it was needed. |
| The Hierophant | 3 | He was a canon at Greymouth, and had the key to the wrong cupboard. |
| The Inquisitor’s Mute | 3 | The Inquisition’s prisoners go down the Iron Adit in the morning. He works the winch. |
| The Jarl and His Hearth-Men | 3 | He took eleven ships up the Arn for one summer. That was two winters ago. |
| The Night Mother | 3 | Every village has a story about her. The stories do not agree, and all of them are true. |
| The Oath-Breaker | 3 | He kept every oath but one. Nobody remembers the others. |
| The One Who Wears Your Face | 3 | It came out of the Sedge Levels in your coat, and at Thorness they gave it your room. |
| The Pale Saint | 3 | Two abbeys claim the body of Saint Wystan. He has got up in one of them. |
| The Revenant Knight | 3 | His lord is two hundred years dead. Nobody has relieved the watch. |
| The Thief-Taker | 3 | He takes thieves for three courts, paid on delivery. The warrants do not say alive. |
| The Winter Pack | 3 | Grey, thin, and in no hurry at all. |
| The Ashen Host | 4 | Sorrowstow burned with its gates barred. They have seen that somebody lives there now. |
| The Bone-Saint | 4 | Hands still joined. Whatever it prays to has begun to answer. |
| The Choir Below | 4 | The abbey sank. The singing did not stop. |
| The Famine | 4 | It walks behind the bad harvests, tidying up. |
| The Pale Rider | 4 | Not Death. One of the ones who ride ahead and make the arrangements. |
| The Weeping Saint | 4 | The abbey sold its grain in the famine year. The statue in the porch has wept since that winter. |

In the catalogue only (25): The Lord’s Champion (“God defends the right. The lord has made sure of God’s champion.”); The Black Fletcher (“He does not need to be near you. He would prefer not to be.”); The Champion of the Lists (“Forty tourneys. One loss, which he will explain.”); The Hollow King (“The crown is still on. There is nothing under it.”); The Thing in the Fen (“The peat keeps everything. It kept this too long.”); The Last Lord (“He holds a county of ash, and holds it well.”); The Black Pilgrimage (“Ten thousand penitents, walking to a shrine that burned a century ago.”); Your Own Dead (“You know the walk. You know the sword.”); The Creditor (“It remembers what you owe.”); The Headsman (“Paid by the stroke.”); The Witchfinder (“He has a book, and your name is in it.”); The Slaver and His Crew (“He pays for the living, by the head, and never asks whose.”); The Toll-Breaker (“He collects on the far bank, where there is no toll.”); The Gaoler (“Every key on the ring fits something better left shut.”); The Inquisitor (“He only asks questions. The answers are your affair.”); The Fallen Paladin (“The light still follows him. It has stopped approving.”); The Verderer (“He knows every deer by sight, and now he knows you.”); The Bog-Witch (“She does not curse. She puts things where they sink.”); The Beggar King (“He taxes every bowl in the city and has never held one.”); The Wrecked Crew (“Half-drowned, robbed of a ship, and looking at your lamp.”); The Host (“He is delighted you could come. He is always delighted.”); The Outlaw Chief (“He leads because nobody has yet beaten him before the others.”); The Plague Doctor (“A beak full of herbs, and a rod to keep you at its length.”); The Townsmen (“Decent people, with torches, doing what decent people do in a crowd.”); The Assassin (“Somebody paid in advance. She is thorough about earning it.”).

### Named gear, followers and traits

Gear whose name is a proper name or names an owner; every follower; every trait.

- gear Palmer’s Staff: “It has walked farther than you have. It complains less.” Later: You pass for a pilgrim
- gear Butcher’s Falchion: “A trade tool. The trade changed.”
- gear Sergeant’s Halberd: “Three tools on one pole, and a use for each.” Later: Takes both hands
- gear Flagellant’s Flail: “It has only ever been used on one man at a time.”
- gear The Night Mother’s Distaff: “She spins. Nobody asks what from.”
- gear The Standing Wall: “The Free Company’s great pavise. Forty years in the line, never once carried backward.” Later: The Company wants it back
> Its men bar your way in every third land
- gear The Hollow Mail: “The Hollow King wore it. When they opened it, that was all there was.” Later: It cannot be taken off
_For each **Wound** it stops:_ **Maximum Health** for the rest of the run [-1]
- gear Duellist’s Pumps: “Thin soles. You feel the ground, and everything on it.”
- gear Palmer’s Sandals: “Seven shrines in them already. The straps are newer than the soles.” Later: You pass for a pilgrim
- gear Deserter’s Boots: “Very little wear on the toes. A great deal on the heels.”
- gear Shepherd’s Bell: “They come when it rings. They always have.”
- gear Widow’s Ring: “Too small for your finger. It goes on anyway.”
- gear The Night Mother’s Tooth: “She has others.”
- gear Sexton’s Shovel: “It has put more men in the ground than any sword here.” Later: You can dig
- gear Field Surgeon’s Roll: “Saw, probe, needle, gag. In that order of use.”
- gear Herald’s Tabard: “A herald’s person is sacred. The tabard is all that says so.”
- gear Outrider’s Boots: “Worn by a man paid to know what was over the hill.”
- gear The Thirteenth Key: “Twelve doors in the house. The steward counted twice.”
- gear Penitent’s Scourge: “Knotted by its owner, for its owner.”
- follower The Hired Blade: “His sword is for hire. So, he points out, is yours.”
- follower The Stray Hound: “Nobody’s dog. He has decided the matter is closed.”
- follower The Pilgrim: “He has been to the far shrine twice. Nothing has happened yet.”
- follower The Squire: “Fifteen, and certain you are a better man than you are.”
- follower The Torchbearer: “He holds the light and looks at the floor. Wise, on both counts.”
- follower The Camp Follower: “She has buried two armies and sold the boots of both.”
- follower The Levy Spearman: “Forty days’ service owed. This is day two hundred.”
- follower The Herb-Wife: “She knows what cures. It is the same list as what kills, differently measured.”
- follower The Hedge-Priest: “No bishop ordained him. He says God did not wait for the paperwork.”
- follower The Hound-Keeper: “He talks to the dogs. The dogs are the better conversation.”
- trait Oathbound: “You swore, and you meant it. It has cost you since.”
- trait Branded: “A thief’s brand, where a glove will not cover it. Nobody stands close to it.”
- trait Shield-Trained: “Six weeks of a sergeant hitting your shield until you stopped flinching.”
- trait Long Point: “The first lesson: be where his sword is not, and yours is.”
- trait Leechcraft: “A season with the barber. You know now what is inside people.”
- trait Captain’s Voice: “They do not obey the words. They obey the certainty.”
- trait Unction: “The last rites, taken early. The priest said it could do no harm.”
- trait Witch-Named: “Somebody said it in the market. That is all it takes.”
- trait Vow of Silence: “You have not said a word since. It has not been missed.”
- trait One Eye: “You see half of everything. The half coming at you.”
- trait Old Arrow: “The head is still in there. The leech said leave it. Mostly right.”
- trait Rope-Scarred: “They cut you down too soon. Or not soon enough.”
- trait For Hire: “Loyal while the purse is heavy.”

### Names a land can bear (the content’s own place names)

Each kind of land carries ten names in the game data. The map does not use them (it deals its own, below), so these two stocks of place names stand side by side. Names in the first stock that hold a saint, a king or a claim about the past are facts the lore must either use or drop.

- **Market town** (“Everything is for sale, and some of it is real.”): Coldbury, Ravengate, Wolfmarket, Dunbury, Greygate, Ashbury, Kettlemere, Stonemarket, Rookmarket, Elderbury. Gate: The Gate. Way out: The Way Out.
- **Pilgrim road** (“Everyone on it will be forgiven. Most are robbed first.”): The Way of Saint Orran, The Barefoot Road, Hild’s Mile, The Long Penance, The Road of Crutches, Saint Wend’s Way, The Shriving Road, The Candle Road, The Way of Ashes, Martyrs’ Walk. Gate: The First Milestone. Way out: The Shrine Steps.
- **Old road** (“Built by an empire nobody remembers, and still the straightest thing for miles.”): The Legion Road, The King’s Old Road, The Paved Way, Dead Men’s Mile, The Stone Street, The Long Straight, The Elder Way, The Salt Road, Carters’ Bane, The Grey Street. Gate: The Paved Mile. Way out: The Last Milestone.
- **Standing stones** (“Nobody knows who raised them. Everybody knows not to count them.”): The Nine Sisters, The Crone’s Teeth, The Dancers, Harrow Ring, The Thirteen, The Wedding Party, Rookstones, The Hag’s Table, The Counting Stones, The Silent Men. Gate: The Outer Ditch. Way out: The Centre.
- **Heath** (“Nothing taller than a sheep for a day’s walk in any direction.”): Harrow Heath, Crowdown, The Long Common, Witherdown, Furzeholm, Dun Heath, Gorse Common, Yarrow Down, Rookdown, Bitter Heath. Gate: The Heath Road. Way out: The Far Stone.
- **Ferry** (“A rope, a flat boat, and a man who does not take coin.”): The Grey Ferry, Widow’s Crossing, The Chain Ferry at Dun, Sorrow Water Ferry, The Last Penny, Eelpool Ferry, The Slow Boat, Black Water Crossing, The Rope Ferry, Mirewater Ferry. Gate: The Near Landing. Way out: The Far Landing.
- **Garrison** (“A wall of shields is only as brave as its worst man.”): Marchgarth, Coldmuster, Ironpale, The Long Pale, Spearhold, Wardstone, Mustergate, Harrowmarch, Greymuster, Stakewall. Gate: The Picket. Way out: The Breach in the Wall.
- **Fallen hall** (“The roof fell in. The watch was never stood down.”): Harrowhall, The Hall at Dun Wend, Roofless Carrow, Greymantle Hall, The Hall of the Last Watch, Thornhall, Aldric’s Seat, Witherhall, The Empty Dais. Gate: The Porch. Way out: The Dais.
- **Battlefield** (“Yesterday it was a barley field. The barley lost as well.”): Harrowfield, The Red Furlong, Crow’s Table, Sorrowfield, The Field of Rooks, Wend Bridge Field, Ravenmead, The Lost Morning, Bitterfield, Carrion Lea. Gate: The Field’s Edge. Way out: The Hill of the Standard.
- **Mine** (“The silver ran out. The digging did not.”): Greyseam, The Widow Lode, Ironsump, Harrow Delf, The King’s Silver, Deep Kettle, Coldlode, The Black Adit, Marrow Delf, Rustgrove. Gate: The Adit. Way out: The Way Up.
- **Ice road** (“The lake is the road until spring, and spring has a say.”): The Winter Road, The White Crossing, Hild’s Ice, The Frozen Sound, The Long White, Coldwater Road, The Glass Mile, The Grey Ice, Marrowfrost Road, The Silent Crossing. Gate: The Shore Ice. Way out: The Far Shore.
- **Catacomb** (“Six hundred years of the faithful, shelved, and not all of them resting.”): The Long Sleep, Saint Orran’s Undercroft, The Bone Streets, The Low Minster, The Hundred Thousand, Marrowgate Vaults, The Quiet Parish, The Under-Close, Hild’s Galleries. Gate: The Charnel Door. Way out: The Saint’s Chamber.

### The map: realms, rulers, lands and their named sites

**The Kingdom of Sorrowric** · King Oswin II · faction crown · capital Stagbridge (1192)

- the Yarrow Delfs (land 6, mine, hills): seat Stormsump (606); Fallowcroft (521, village)
- the Sedge Levels (land 8, ferry, marsh): seat Heronhithe (475); Elderhithe (442, village), Thorness (546, village)
- the Vale of Stagbridge (land 14, market town, plain): seat Oakgarth (1247); Ashcroft (1010, village), Stagbridge (1192, city), Cragcote (1249, village)
- Widowborough Hundred (land 16, market town, forest): seat Tarn Keep (639); Withy Crossing (470, ferry), Bitterby (506, village), Witherden (641, village), Widowborough (689, city), Aldrictor (691, village), Lychstead (874, village)
- Ormbrook Fields (land 23, market town, forest): seat Reedgarth (485); Gallham (424, village), Ormbrook (483, city), Redwick (603, village)
- Grey Heath (land 24, heath, plain): seat Red Lodge (754); Arnbridge (698, town), Larkham (753, village), Ormby (881, village)
- Red Abbeylands (land 31, pilgrim road, plain): seat Saint Cyneburh’s (1015); Kettlethorpe (831, village), Brackwell (1017, town), Oldhithe (1199, village), Greyhithe (1306, town)
- the Bleak Sisters (land 33, standing stones, waste): seat Chalk Barrow (1678); Ravenden (1821, village)
- the Rust Street (land 35, old road, waste): seat Kite Toll (1057); Sablewick (937, town), Weirstead (1054, town)
- the Marrowall March (land 36, garrison, plain): seat Marrowall (524); Hoar Crossing (137, pass), the Wych Boat (198, ferry), Hartcombe (489, village), Wendhaven (562, town), Mourness (714, village)
- the Wych Straight (land 38, old road, forest): seat the Boar Mile-fort (514); Lychness (448, village), Orranstead (477, town), Yarrowstead (649, village)
- Fallow Moor (land 40, heath, plain): seat Scar Lodge (1402); Hartden (1189, village), Gallowick (1241, village), Weirstow (1404, town), Dunton (1543, village)
- Saint Edmund’s Way (land 41, pilgrim road, plain): seat Grim Priory (1918); Mournstead (1682, town), Orranden (1824, village), Bitterton (1914, village), Widowgate (1919, town)
- Saint Wystan’s Way (land 51, pilgrim road, heath): seat Saint Sigeric’s (1393); Larkwell (1284, town), Tallowby (1287, village)
- Dry Common (land 53, heath, heath): seat Storm Steading (1012)
- Gorsecross Way (land 55, pilgrim road, heath): seat Kiteminster (943); Candlestow (885, town), Sableham (1006, village)
- the Dry Stones (land 76, standing stones, heath): seat the Slate Circle (762); Hildcote (600, village), Nethercross (765, town), Grimham (824, village)

**The League of Lychbridge** · the Council of Lychbridge · faction league · capital Lychbridge (1361)

- Kettlehaven Hundred (land 19, market town, forest): seat Bracken Castle (1831); Arnthorpe (1694, village), Netherwick (1876, village), Kettlehaven (1879, city)
- the Lychbridge Shire (land 20, market town, forest): seat Storm Keep (1258); Greycombe (1255, village), Lychbridge (1361, city), Ashstead (1364, village)
- the Fern Mile (land 27, old road, forest): seat Fern Tower (1546); Wolfton (1591, village)
- the Old Oak Road (land 43, old road, forest): seat Eaglewatch (773); Withercombe (565, village), Longwell (612, town), Thistlehithe (772, village)
- the Old Fern Road (land 44, old road, forest): seat Hawk Toll (1459); Ironden (1411, village), Blackcross (1552, town), Crossham (1555, village), Mournwade (1691, village)
- Sable Mead (land 50, battlefield, hills): seat Stormfield (1081); Thistlewick (1020, village), Candlewell (1139, town)
- the Briar Straight (land 52, old road, forest): seat the Yew Mile-fort (2090); Gallowthorpe (2012, village), Aldricport (2050, village), Rookmarket (2128, town), Aldricwell (2291, town), Oak Crossing (2327, ferry)
- Yarrowstow Fields (land 79, market town, forest): seat Elm Castle (1641); Crowton (1549, village), Raventhorpe (1732, village), Yarrowstow (1781, town)

**The Yarrowmark March** · Countess Aethelflaed · faction march · capital Ravengate (496)

- the Ravengate Liberty (land 21, market town, forest): seat Slatehold (407); Rime Gate (364, pass), Crosscroft (428, village), Oldby (463, village), Ravengate (496, city)
- Sable Lea (land 25, battlefield, plain): seat Stone Camp (390); Sorrowstow (393, town), Scarfell (413, village), Alderby (504, village)
- the Way of Saint Orran (land 29, pilgrim road, plain): seat Candle Abbey (683); Orranton (537, town), Marrowthorpe (579, village), Wendwick (684, village), Blackthorpe (799, village), Hartbrook (801, town)
- the Stoneward Pale (land 42, garrison, heath): seat Stoneward (1102); Greyham (981, town), Brockwick (1107, village)
- the Birch Street (land 58, old road, forest): seat White Toll (271); Longhithe (379, town)
- the Hawk Mile (land 59, old road, forest): seat the Flint Mile-fort (678); Harrowcote (625, village), Blackstaithe (675, town), Brockstead (859, village), Brockby (985, village)
- North Wardlands (land 60, garrison, snow): seat Coldmuster (152); Hildness (150, town)
- Whin Down (land 69, heath, heath): seat Broom Steading (929); Crossby (805, village), Sorrow Ferry (807, ferry), Aldricote (871, village)
- the Redward March (land 70, garrison, snow): seat Redward (287)

**The Realm of Aldricmark** · King Sigeric the Younger · faction crown · capital Brackmouth (2228)

- the Hollowbridge Liberty (land 17, market town, plain): seat Gorse Castle (2080); Thistleden (2005, village), Hollowbridge (2042, city), Blackwick (2151, village), Elderden (2154, village)
- the Vale of Brackmouth (land 22, market town, plain): seat Broomhold (2258); Widowick (2202, village), Brackmouth (2228, city), Gorsecombe (2286, village), Longhaven (2304, village)
- Saint Cuthred’s Mile (land 30, pilgrim road, plain): seat Sableminster (2235); Halecote (2148, village), Dunstaithe (2212, village), Rookbury (2233, town), Harrowness (2238, town), Arness (2264, village)
- the Way of Ashes (land 39, pilgrim road, plain): seat Eagle Priory (2252); Bramstead (2300, town), Elderwick (2340, village)
- Hazel Chase (land 45, heath, forest): seat Gall Steading (2297); Sableby (2352, village)
- the Cross Marches (land 48, garrison, hills): seat Cragmarch (1948); Ashstow (1947, town), Halethorpe (2031, village)
- Salt Causeway (land 56, old road, waste): seat Bone Tower (1998); Coldwater Bridge (1819, bridge), Kettlepool (1865, town)
- Cinder Barrows (land 74, standing stones, waste): seat Iron Ring (2194)
- the Old Boar Road (land 75, old road, forest): seat Birch Tower (2293); Wendbury (2247, town), Bramton (2295, village), Candleton (2313, village)
- the Cragpale Watch (land 77, garrison, hills): seat Cragpale (1715)

**The Kingdom of Brockmere** · King Thurstan the Silent · faction crown · capital Orrangate (1660)

- the Hild Seams (land 5, mine, hills): seat Cragseam (1384); Eaglefell (1426, village)
- the Orrangate Shire (land 15, market town, plain): seat Longhold (1613); Aldercombe (1566, village), Grimcombe (1569, village), Orrangate (1660, city), Witherstaithe (1797, village), Hildstaithe (1800, village)
- Lychbury Hundred (land 26, market town, forest): seat High Keep (2064); Fallowick (1894, village), Lychbury (2022, town), Eelden (2025, village), Raven Stair (2100, pass), Carrowthorpe (2133, village)
- the Fallow Furlongs (land 28, battlefield, plain): seat Stagmead (1603); Thornton (1463, village), Harton (1466, village), Marrowick (1559, village), Bittermill (1649, town), Ormden (1744, village)
- the Wych Hursts (land 34, heath, forest): seat Elm Tower (1929); Thornby (1882, village), Yarrowthorpe (1977, village), Brackstead (2015, village), Wendness (2058, village)
- Hale Causeway (land 37, old road, plain): seat Withywatch (1841); Hildbury (1701, town), Crosscombe (1839, village), Crowham (1936, village), Grimworth (1980, town)
- the Lych Mile (land 54, old road, hills): seat Tarnwatch (1712); Flintcombe (1616, village), Carrowton (1709, village), Brockton (1805, town), Lych Gate (1853, pass)
- the Field of Weir (land 66, battlefield, hills): seat the Tarn Standard (1379); Lych Stair (1161, pass), Tallowton (1423, village), Tarndown (1564, village)

**The See of Greymouth** · Prince-Bishop Wulfhere · faction church · capital Greymouth (971)

- the Fallow Hills (land 4, mine, hills): seat the Iron Adit (1319)
- Yew Sound (land 9, ferry, forest): seat Boar Staithe (352); Mire Ferry (492, ferry)
- Greymouth Fields (land 18, market town, plain): seat Eaglegarth (1028); Grimby (906, village), Greymouth (971, city), Kettle Bridge (1032, bridge), Thistleham (1090, village), Stagham (1154, village)
- the Widow Glebe (land 47, pilgrim road, plain): seat Stone Abbey (976); Ravenhaven (791, town), Weircroft (850, village), Crowport (855, village), Fallowby (1034, village), Harrowcroft (1036, village)
- the Flintpale Watch (land 49, garrison, hills): seat Flintpale (1375); Fallowton (1214, village), Netherstow (1323, town)
- Saint Wystan’s Mile (land 57, pilgrim road, forest): seat Hazel Priory (672); Hollowgate (527, town), Netherport (620, village), Wolfwick (722, village), Tallowstow (783, town)
- Cross Mead (land 72, battlefield, hills): seat Slate Camp (1085); Carrowham (842, village), Gallowcombe (1026, village), Old Gap (1084, pass)

**The Barrow Realm** · the Barrow King · faction dead · capital the Winter Minster (13)

- Frost Hollows (land 0, catacomb, snow): seat the Winter Minster (13); the White Ice (23, pass)
- the Bracken Lows (land 2, catacomb, forest): seat Stag Undercroft (266)
- Hild’s Ice (land 61, ice road, snow): seat Hoar Holdfast (38)
- Hoar Field (land 63, battlefield, snow): seat the Ice Standard (235)
- the Boar Street (land 64, old road, forest): seat Boarwatch (231); Hollowness (169, town)
- the Winter Road (land 68, ice road, snow): seat North Watch (115)

**The Reaver Coast** · Sea-king Osric · faction reavers · capital the Wych Chain (2084)

- the Briar Shore (land 10, ferry, forest): seat the Wych Chain (2084); Fen Crossing (2009, ferry), Oldwick (2123, village)
- Elm Frith (land 46, heath, forest): seat Fern Lodge (2215); Ormness (2188, town), Witherstead (2243, village), Harrowden (2269, village)

**Lands that belong to nobody**

- the Cold Graves (land 1, catacomb, snow): seat Frostgate Vaults (59)
- Cross Fell (land 3, mine, hills): seat Scarlode (1442); Hild Stair (1491, pass)
- the Ash Reaches (land 7, ferry, plain): seat Eel Landing (2391); Wolfham (2366, village), the Mourn Boat (2381, ferry), Marrowstaithe (2383, village), Holl Ferry (2392, ferry)
- the Grim Wolds (land 11, fallen hall, hills): seat High Hall (1278); Stag Stair (1526, pass)
- the Briar Weald (land 12, fallen hall, forest): seat the Briar Hall (777)
- Thorn Edge (land 13, fallen hall, hills): seat Slatehall (1238)
- Hawk Forest (land 32, heath, forest): seat Holl Steading (2362); Hollowcote (2312, village), Gallport (2344, village), Larkstead (2359, village), Redham (2379, town), Alderton (2386, village)
- the Glass Mile (land 62, ice road, snow): seat the Rime Hearth (107)
- the Hoar Floes (land 65, ice road, snow): seat Snow Watch (250); Snow Gap (284, pass)
- Cinder Causeway (land 67, old road, waste): seat the Chalk Mile-fort (1281)
- the Ironwall March (land 71, garrison, hills): seat Ironwall (1815)
- the Widow Teeth (land 73, standing stones, hills): seat the Scar Stones (1580)
- the North Sisters (land 78, standing stones, snow): seat North Ring (246)
- the Stonebourne Ice (land 80, ice road, snow): seat Winter Holdfast (49); Ice Crossing (24, pass), Rime Crossing (33, pass)
- the Arn Ice (land 81, ice road, snow): seat the Frost Hearth (159)

Rivers: the Sorrow, Murkwater, the Hazelbourne, the Wolfbourne, Mirewater, the Kettle, the Yarrow, the Hale Burn, Palewater, Coldwater, Stillwater, the Crowbourne, the Dun, the Rook Burn, the Lark, the Marrow, the Ashbourne, the Arn, the Bram Burn, the Eel, the Alderbourne, the Weir, the Dun Burn, the Gall, the Ling Burn, the Flintbourne, the Stonebourne, Rustwater, Bitterwater, the Carrow, the Bram, the Heronbourne, the Elderbourne, the Brack Burn, Redwater, the Rook, the Hale. Lakes: Old Mere, Tallow Water, Widow Mere, Gallow Water, Thorn Mere, Mourn Mere.

The five places a run begins: site 1804 in the Lych Mile (Kingdom of Brockmere); site 1776 in Saint Edmund’s Way (Kingdom of Sorrowric); site 2353 in Hazel Chase (Realm of Aldricmark); site 1228 in Saint Wystan’s Way (Kingdom of Sorrowric); site 2231 in Saint Cuthred’s Mile (Realm of Aldricmark).

### The map: roots the names are built on

How many names on the map (realms, lands, named sites, rivers, lakes) are built on each root. A root that carries a realm and also a dozen villages elsewhere is where names clash.

| Root | Names | Where |
|---|---|---|
| Cross | 13 | Cross Fell (land), the Cross Marches (land), Cross Mead (land), Ice Crossing, Rime Crossing, Hoar Crossing, Crosscroft, Withy Crossing, Crossby, Crossham, Crosscombe, Fen Crossing, Oak Crossing |
| Lych | 10 | the League of Lychbridge (realm), the Lychbridge Shire (land), Lychbury Hundred (land), the Lych Mile (land), Lychness, Lychstead, Lych Stair, Lychbridge, Lych Gate, Lychbury |
| Old | 8 | the Old Oak Road (land), the Old Fern Road (land), the Old Boar Road (land), Oldby, Old Gap, Oldhithe, Oldwick, Old Mere (lake) |
| Stone | 8 | the Stoneward Pale (land), the Dry Stones (land), the Stonebourne Ice (land), Stone Camp, Stone Abbey, Stoneward, the Scar Stones, the Stonebourne (river) |
| Fallow | 7 | the Fallow Hills (land), the Fallow Furlongs (land), Fallow Moor (land), Fallowcroft, Fallowby, Fallowton, Fallowick |
| Grey | 7 | the See of Greymouth (realm), Greymouth Fields (land), Grey Heath (land), Greymouth, Greyham, Greycombe, Greyhithe |
| Hild | 7 | the Hild Seams (land), Hild’s Ice (land), Hildness, Hildcote, Hild Stair, Hildbury, Hildstaithe |
| Yarrow | 7 | the Yarrowmark March (realm), the Yarrow Delfs (land), Yarrowstow Fields (land), Yarrowstead, Yarrowstow, Yarrowthorpe, the Yarrow (river) |
| Red | 7 | Red Abbeylands (land), the Redward March (land), Redward, Redwick, Red Lodge, Redham, Redwater (river) |
| Widow | 7 | Widowborough Hundred (land), the Widow Glebe (land), the Widow Teeth (land), Widowborough, Widowgate, Widowick, Widow Mere (lake) |
| Ash | 6 | the Ash Reaches (land), the Way of Ashes (land), Ashcroft, Ashstead, Ashstow, the Ashbourne (river) |
| Grim | 6 | the Grim Wolds (land), Grimham, Grimby, Grimcombe, Grim Priory, Grimworth |
| Kettle | 6 | Kettlehaven Hundred (land), Kettlethorpe, Kettle Bridge, Kettlepool, Kettlehaven, the Kettle (river) |
| Marrow | 6 | the Marrowall March (land), Marrowall, Marrowthorpe, Marrowick, Marrowstaithe, the Marrow (river) |
| Orran | 6 | the Orrangate Shire (land), the Way of Saint Orran (land), Orranstead, Orranton, Orrangate, Orranden |
| Raven | 6 | the Ravengate Liberty (land), Ravengate, Ravenhaven, Raventhorpe, Ravenden, Raven Stair |
| Stag | 6 | the Vale of Stagbridge (land), Stag Undercroft, Stagham, Stagbridge, Stag Stair, Stagmead |
| Sable | 6 | Sable Lea (land), Sable Mead (land), Sablewick, Sableham, Sableminster, Sableby |
| Hollow | 6 | Frost Hollows (land), the Hollowbridge Liberty (land), Hollowness, Hollowgate, Hollowbridge, Hollowcote |
| Ice | 6 | Hild’s Ice (land), the Stonebourne Ice (land), the Arn Ice (land), the White Ice, Ice Crossing, the Ice Standard |
| Arn | 5 | the Arn Ice (land), Arnbridge, Arnthorpe, Arness, the Arn (river) |
| Brack | 5 | the Vale of Brackmouth (land), Brackwell, Brackstead, Brackmouth, the Brack Burn (river) |
| Brock | 5 | the Kingdom of Brockmere (realm), Brockstead, Brockby, Brockwick, Brockton |
| Hale | 5 | Hale Causeway (land), Halethorpe, Halecote, the Hale Burn (river), the Hale (river) |
| Mourn | 5 | Mourness, Mournstead, Mournwade, the Mourn Boat, Mourn Mere (lake) |
| Thorn | 5 | Thorn Edge (land), Thorness, Thornton, Thornby, Thorn Mere (lake) |
| Aldric | 5 | the Realm of Aldricmark (realm), Aldrictor, Aldricote, Aldricport, Aldricwell |
| Weir | 5 | the Field of Weir (land), Weircroft, Weirstead, Weirstow, the Weir (river) |
| Orm | 5 | Ormbrook Fields (land), Ormbrook, Ormby, Ormden, Ormness |
| Boar | 5 | the Boar Street (land), the Old Boar Road (land), Boarwatch, Boar Staithe, the Boar Mile-fort |
| Flint | 5 | the Flintpale Watch (land), the Flint Mile-fort, Flintpale, Flintcombe, the Flintbourne (river) |
| Iron | 5 | the Ironwall March (land), the Iron Adit, Ironden, Ironwall, Iron Ring |
| Crag | 5 | the Cragpale Watch (land), Cragcote, Cragseam, Cragpale, Cragmarch |
| Alder | 4 | Alderby, Aldercombe, Alderton, the Alderbourne (river) |
| Black | 4 | Blackstaithe, Blackthorpe, Blackcross, Blackwick |
| Bitter | 4 | Bitterby, Bittermill, Bitterton, Bitterwater (river) |
| Bram | 4 | Bramton, Bramstead, the Bram Burn (river), the Bram (river) |
| Carrow | 4 | Carrowham, Carrowton, Carrowthorpe, the Carrow (river) |
| Crow | 4 | Crowport, Crowton, Crowham, the Crowbourne (river) |
| Dun | 4 | Dunton, Dunstaithe, the Dun (river), the Dun Burn (river) |
| Elder | 4 | Elderhithe, Elderden, Elderwick, the Elderbourne (river) |
| Gall | 4 | Gallham, Gall Steading, Gallport, the Gall (river) |
| Harrow | 4 | Harrowcote, Harrowcroft, Harrowness, Harrowden |
| Hart | 4 | Hartcombe, Hartbrook, Hartden, Harton |
| Lark | 4 | Larkham, Larkwell, Larkstead, the Lark (river) |
| Nether | 4 | Netherport, Nethercross, Netherstow, Netherwick |
| Rook | 4 | Rookmarket, Rookbury, the Rook Burn (river), the Rook (river) |
| Sorrow | 4 | the Kingdom of Sorrowric (realm), Sorrowstow, Sorrow Ferry, the Sorrow (river) |
| Tallow | 4 | Tallowstow, Tallowby, Tallowton, Tallow Water (lake) |
| Wend | 4 | Wendhaven, Wendwick, Wendness, Wendbury |
| Wither | 4 | Withercombe, Witherden, Witherstaithe, Witherstead |
| Wolf | 4 | Wolfwick, Wolfton, Wolfham, the Wolfbourne (river) |
| Gallow | 4 | Gallowcombe, Gallowick, Gallowthorpe, Gallow Water (lake) |
| Candle | 4 | Candle Abbey, Candlestow, Candlewell, Candleton |
| Thistle | 4 | Thistlehithe, Thistlewick, Thistleham, Thistleden |
| Long | 4 | Longhithe, Longwell, Longhold, Longhaven |
| Wych | 4 | the Wych Hursts (land), the Wych Straight (land), the Wych Boat, the Wych Chain |
| Briar | 4 | the Briar Shore (land), the Briar Weald (land), the Briar Straight (land), the Briar Hall |
| Fern | 4 | the Fern Mile (land), the Old Fern Road (land), Fern Tower, Fern Lodge |
| Slate | 4 | Slatehold, the Slate Circle, Slate Camp, Slatehall |
| Tarn | 4 | Tarn Keep, the Tarn Standard, Tarndown, Tarnwatch |
| Storm | 4 | Stormsump, Storm Steading, Stormfield, Storm Keep |
| Eagle | 4 | Eaglewatch, Eaglegarth, Eaglefell, Eagle Priory |
| Scar | 4 | Scarfell, Scar Lodge, Scarlode, the Scar Stones |
| Hoar | 4 | Hoar Field (land), the Hoar Floes (land), Hoar Holdfast, Hoar Crossing |
| Cold | 4 | the Cold Graves (land), Coldmuster, Coldwater Bridge, Coldwater (river) |
| North | 4 | North Wardlands (land), the North Sisters (land), North Watch, North Ring |

“Pale”, “Hollow”, “Grey”, “Old”, “Red” and “Black” are also words the content uses for people and things (the Pale Rider, the Pale Saint, the Pale Crown, the Hollow King, the Grey Sister, the Red Ledger): Pale on the map: the Stoneward Pale, Palewater. Hollow on the map: Frost Hollows, the Hollowbridge Liberty, Hollowness, Hollowgate, Hollowbridge, Hollowcote. Grey on the map: the See of Greymouth, Greymouth Fields, Grey Heath, Greymouth, Greyham, Greycombe, Greyhithe.

### The stock the map’s names are dealt from

From `play/game/world.js`. Another seed, or another deal, draws from the same lists; a name that is to mean something must be fixed there or in the baked map.

- Saints: Orran, Hild, Wend, Ormund, Cuthred, Osgyth, Aldhelm, Werburh, Edmund, Oswin, Mildred, Cyneburh, Wystan, Godric, Eadgyth, Leofric, Sigeric, Hereward, Wynflaed, Thurstan.
- Men: Aldric, Osric, Edric, Godric, Leofric, Wulfhere, Sigeric, Hereward, Aelfgar, Cuthred, Oswin, Edmund, Harold, Thurstan, Wystan, Cenric, Beorn, Eadred, Ulfric, Godwin. Women: Hild, Eadgyth, Aelfwyn, Mildred, Wynflaed, Osgyth, Cyneburh, Aethelflaed, Godgifu, Leofrun.
- By-names of rulers: the Grey, the Elder, the Stern, the Lame, the Pious, Ironhand, the Younger, the Silent, II, III, IV.
- Faction crown: realm names the Kingdom of (a region), the Crown of (a region), the Realm of (a region); rulers King (a man), Queen (a woman).
- Faction church: realm names the See of (its capital), the Abbey Lands of Saint (a saint), the Holy See of (its capital); rulers Archbishop (a man), the Abbess (a woman), Prince-Bishop (a man).
- Faction league: realm names the League of (its capital), the (a region) League, the Free Towns of (a region); rulers the Council of (its capital), Alderman (a man) of (its capital), the Burghers of (its capital).
- Faction march: realm names the (a region) March, the Marches of (a region), the (a region) Marches; rulers Margrave (a man), the Lord Warden (a man), Earl (a man), Countess (a woman).
- Faction reavers: realm names the Reaver Coast, the (a region) Reavers, the Wrack Coast, the Sea-kings of (a region); rulers Sea-king (a man), the Reaver-lord (a man), Jarl (a man).
- Faction dead: realm names the Hollow Kingdom, the Barrow Realm, the Kingdom Under the Hill, the Pale Marches; rulers the Pale King, the Barrow King, the Unburied Earl, the Queen Under the Hill.
- Faction none: realm names the Free Dales of (a region); rulers no lord.
- Names that are both a saint’s and a person’s in these lists: Hild, Cuthred, Osgyth, Edmund, Oswin, Mildred, Cyneburh, Wystan, Godric, Eadgyth, Leofric, Sigeric, Hereward, Wynflaed, Thurstan. On this map: King Oswin II, King Sigeric the Younger, King Thurstan the Silent bear a saint’s name; Saint Sigeric’s (site 1393) and King Sigeric the Younger share one.

### What contradicts what

Found while filing. None is fatal; each is a choice the lore has to make.

- Four dead kings, never told apart in the game: Barrow-King (“buried with his court”, spoils “The Pale Crown”), Barrow-Wight (“It was a king once”), King Under the Hill (event), the Hollow King (gear The Hollow Mail; event The Hollow King’s Seat). The map’s Barrow King, ruler of the Barrow Realm, is the game’s Barrow-King, who holds the Winter Minster in every run. Only the hyphen differs.
- “Pale” is worn by three unrelated things: the Pale Rider (an enemy, “not Death”), the Pale Saint (an enemy), and the Pale Crown (spoils). The map no longer uses the word; the generator could, on another seed.
- An empire “nobody remembers” (kind of land Old road) beside exact counts of six hundred and two hundred years (Catacomb; King Under the Hill; Revenant Knight; Pale Saint). Either somebody remembers, or the counts are the Church’s and the empire is older than the Church’s books.
- A hand-gonne (enemy card of the Tax Farmer’s guard, “More noise than aim”) in a world set as “no machines; crossbows and catapults are fine”. One card; black powder exists nowhere else.
- Two stocks of place names that never meet: the game’s kinds of land carry names such as “The Way of Saint Orran”, “Saint Wend’s Way”, “The King’s Old Road”, “The Legion Road”, “Aldric’s Seat”; the generator names every land from its own tables and uses none of them. Five were put on the map by hand: the Way of Saint Orran (land 29), the Way of Ashes (39), Hild’s Ice (61), the Glass Mile (62), the Winter Road (68). Saint Wend still has no road of his own, only villages (Wendhaven and others).
- Saint Wystan has two roads in two realms: Saint Wystan’s Way (land in Sorrowric) and Saint Wystan’s Mile (land in the See of Greymouth), 48 days apart by the quickest way.
- The seat called Saint Sigeric’s stands on Saint Wystan’s Way, in the kingdom of King Oswin, while the living King Sigeric rules the neighbour. The seat called Saint Cyneburh’s stands in Red Abbeylands.
- River and realm do not match: the Yarrow runs to Stagbridge, capital of Sorrowric; the Yarrowmark March lies north-west across the Sorrow. The Sorrow is the border of Sorrowric, not its middle.
- The reavers “came up the river when the garrison stopped being paid” and their hearth-men are “the ones who stayed when the river froze” (game); on the map the Reaver Coast is an island in the warm south-east with a toehold on Saint Edmund’s Way, and the nearest ice is 72 days’ travel from its capital.
- The Barrow Realm has “the Winter Minster” as its capital (a catacomb seat) and one living-looking town, Hollowness, with a road to the See’s landing at Boar Staithe: the dead hold a town and a trade road.
- The catalogue’s “Old capital” (“Two banners on one wall, and the crown under neither”: a Regent and a Bishop) has no place on the map: no capital is shared, and no realm is ruled by a regent.
- One coinage is assumed everywhere (prices in “coin”) across eight realms that are at odds, the dead among them.

---

459 of the 1191 lines of prose in the game are filed under at least one subject above. The other 732 name nothing and state nothing about the world beyond the moment they describe (run the script with `--unfiled` to print them).
