# Concordance: what the game already says about its world

Written by `design/world/make-concordance.js`. Do not edit by hand; run the script again.

Every proper name and every hint about the world that the content holds, with where it stands and the line it stands in. This is the evidence that `LORE.md` is drawn from; where the lore goes past it or against it, the lore says so.

Three sources, never mixed:

- **In the game**: `play/game/data/game.js`, what the build plays. 3828 names and lines read (101 enemies, 1083 cards of which 640 have a flavour line, 109 events, 12 kinds of land, 91 pieces of gear, 32 followers, 17 traits, 28 services). Rules text is not read: it says nothing about the world.
- **On the map**: the baked continent of seed 14 (`play/game/data/world-map.js`): 8 realms, 82 lands, 272 named sites, 37 named rivers, 6 lakes. Its names are dealt from tables in `play/game/world.js`; they were not written to mean anything, and the lore gives them their meaning afterwards.
- **In the catalogue only**: enemies, places, events, rewards and quests under `design/` that the build does not hold (1707 names and lines). They are ideas in store, not facts; names and one-line descriptions only.

## Contents

- **Faith**
  - Saints by name (161)
  - The Church’s people and offices (96)
  - What the Church does and keeps (136)
- **The dead**
  - Dead kings and their courts (32)
  - The dead that walk, and what is done about them (113)
- **The uncanny**
  - The Night Mother (8)
  - Witches, hexes, and the people who deal in them (28)
  - Other uncanny things (44)
- **The riders and the great ills**
  - The Pale Rider, the Famine, plague and pox (48)
- **Crown, law and lords**
  - Kings, lords and their officers (167)
  - Law, custom and oaths (84)
- **War**
  - The war, the levy and the garrisons (109)
  - Free companies, reavers and other armed bands (60)
- **The old days**
  - The old empire, and every count of years (80)
- **Money and work**
  - Coin, debt and trade (84)
- **The year**
  - Named days, seasons and weather (51)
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

*Reads as:* Three saints are named in the build: Orran, Hild and Wend, each only in the name of a place a land can bear. The map names five on its lands and seats (Cuthred, Edran, Velian twice, Ysmere, Sigeric) and builds village names on four more roots that are saints in the stock (Orran-, Hild-, Wend-, Aldric-). No saint has a story, a feast or a deed yet. Kings and saints share one stock of names: the three living kings (Tavian, Sigeric, Carveth) all bear a saint’s name.

**In the game**

- card Overreach, flavour: “Sigeric the Elder reached too far at the ford, and Aldricmark has a boy king.”
- card Walk It Off, flavour: “Saint Orran came on foot, and left the rest by the road.”
- card Everything You Have, flavour: “Old King Sigeric at the ford, when they told him to wait for the horse.”
- card Psalm, flavour: “The one for travellers. Saint Orran is said to have walked the land on it.”
- card Hold Up the Light, flavour: “As Saint Hild did, going down after the buried shift.”
- card Martyr’s Share, flavour: “They charge a penny at Ostrel to see the tree Saint Edran was tied to.”
- card Sanctuary, flavour: “Saint Wend’s law: no blood on this floor, whoever is following.”
- card Invocation, flavour: “The saint’s name first. Then the arm.”
- card Holy Day, flavour: “No blood may be shed on Saint Orran’s day. Ask Hendreth.”
- card Say Nothing, flavour: “King Carveth has not spoken for eight years. Orrangate listens.”
- card The Given Word, flavour: “Aldric’s oath is still the form: on his name, with a hand on iron.”
- card The Unbroken Word, flavour: “What eight wardens swore to Aldric held for a hundred and forty years.”
- card The Oldest Oath, flavour: “Eight wardens swore to Aldric at High Hall. Count who kept it.”
- card The Hunger, flavour: “It was a man once, at Saint Ysmere’s gate, in the famine year.”
- card Let It Break, flavour: “The dam at Wendness held forty years. Then somebody leaned on it.”
- card The Beck Rises, flavour: “At Wendness they sleep upstairs.”
- enemy card Answer in Kind (The Lost Soldier), flavour: “His last order from old King Sigeric, and nobody has changed it.”
- enemy card Remembered Drill (The Drunk Knight), flavour: “The drill of old King Sigeric’s household, which he was in until the ford.”
- enemy card Put It to the Torch (The Reavers), flavour: “What happened to the landings of Saint Cuthred’s Mile, one at a time.”
- enemy card The Reliquary Opens (The Bone-Saint), flavour: “Saint Elvine’s, at Stag Undercroft. It had been sealed with lead.”
- enemy card Blessing (The Pale Saint), flavour: “Two abbeys sell Saint Velian’s blessing. This is the first he has given himself.”
- enemy card Empty Bowl (The Famine), flavour: “What Saint Ysmere’s handed out at its gate in the famine year.”
- enemy card Ysmere’s Tears (The Weeping Saint), flavour: “Sold by the phial at Saint Ysmere’s.”
- enemy card A Place Among the Sisters (Hildeth of the Bleak Sisters), flavour: “They kept a place open. Hildeth was to fill it.”
- enemy The Relic-Thief, line: “He believes in Saint Velian, and more in what Hazel Priory will pay for a finger of him.”
- enemy The Pale Saint, line: “Two abbeys claim the body of Saint Velian. He has got up in one of them.”
- enemy The Pale Saint, when it turns: “The niche is empty for good now.”
- enemy The Weeping Saint, line: “The abbey sold its grain in the famine year. The statue in the porch has wept since that winter.”
- enemy The Weeping Saint, when it turns: “It has stopped weeping.”
- enemy The Lost Soldier, line: “Old King Sigeric set him here to hold the road, and was killed at the ford that day.”
- enemy Hildeth of the Bleak Sisters, line: “The Sisters were women once. She has been asked to make up the number.”
- enemy Hildeth of the Bleak Sisters, ending, slain: “Hildeth is dead. The Bleak Sisters are one short, as they were before.”
- enemy The Barrow-Wight, line: “One of the eleven kings Aldric beat. It was buried standing, and still expects tribute.”
- enemy The Choir Below, line: “They dug the silver out from under Saint Hild’s. The abbey sank at matins, which is still sung.”
- enemy The Bone-Saint, line: “Hollowness prayed to her for thirty years to make the earl lie down, and she has got up herself.”
- enemy The Bone-Saint, when it turns: “The reliquary stands open. It does not close again.”
- enemy The Keeper of the Fingers, line: “Hazel Priory counts Saint Velian’s fingers every feast. This year the count was wrong, and it was Brother Tatwine’s year.”
- enemy The Keeper of the Fingers, spoils, yielded: “He takes half your purse for the saint.”
- enemy The Keeper of the Fingers, ending, yield: “The Keeper of the Fingers takes half your purse for the saint, and counts it twice.”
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
- event The Pedlar’s Cart, text: “Ribbons, needles, three saints’ teeth, and a cart that will go nowhere today. He says that selling is walking, and he can walk.”
- gear Saint’s Finger, line: “There are eleven of Saint Velian’s fingers in the See alone. All genuine.”
- follower The Pedlar, line: “Ribbons, needles, and a saint’s tooth, if you are the sort who asks.”
- follower The Abbess of Saint Hild’s, line: “Her house went down a mine at matins, with the choir in it. She was away that morning.”
- follower The Hungry Child, line: “It was sitting at the gate of Saint Ysmere’s. It has not grown since, or stopped eating.”
- service The Martyrs’ Vault, line: “A relic behind a grille, kissed smooth. The lamp over it has never been let go out.”
- Names only, kind of land Pilgrim road, a name it can bear: The Way of Saint Orran; Hild’s Mile; Saint Wend’s Way; Martyrs’ Walk.
- Names only, kind of land Fallen hall, a name it can bear: The Hall at Dun Wend; Aldric’s Seat.
- Names only, kind of land Battlefield, a name it can bear: Wend Bridge Field.
- Names only, kind of land Ice road, a name it can bear: Hild’s Ice.
- Names only, kind of land Catacomb, a name it can bear: Saint Orran’s Undercroft; Hild’s Galleries.

**On the map**

- realm 3: “King Sigeric the Younger”
- Names: the Hild Seams (land 5); the Orrangate Shire (land 15); the Way of Saint Orran (land 29); Saint Cuthred’s Mile (land 30); Saint Edran’s Way (land 41); Saint Velian’s Way (land 51); Saint Velian’s Mile (land 57); Hild’s Ice (land 61); Hildness (site 10); Orranstead (site 37); Orranton (site 49); Wendhaven (site 51); Hildcote (site 54); Wendwick (site 67); Aldrictor (site 69); Aldricote (site 92); Saint Ysmere’s (site 107); Saint Sidran’s (site 148); Hild Stair (site 158); Orrangate (site 176); Hildbury (site 181); Hildstaithe (site 189); Orranden (site 194); Aldricport (site 222); Wendness (site 223); Wendbury (site 245); Aldricwell (site 251).

**In the catalogue only (not in the build; a store to pick from)**

- enemy The Thing in the Fen, line: “The peat of the Sedge Levels keeps everything, and it has kept this one since before Aldric.”
- kind of place Old capital, line: “Tavian’s banner and Sigeric’s on one wall, and the crown under neither.”
- kind of place Wayside shrine, line: “Saint Wend in a niche, a candle stub, and somebody’s unanswered prayer.”
- kind of place Penitents’ stair, line: “A thousand steps up to Saint Orran’s cell, cut by people who took pain for a currency.”
- kind of place Barrow field, line: “Eleven kings lost to Aldric, and lie under grass with everything but company.”
- state of a place A saint’s day, line: “The bones are out of the crypt and walking the bounds.”
- event Two Abbots and One Finger, line: “Both houses claim the saint. You are carrying the only part not in dispute.”
- event The Saint Among the Bones, line: “Six skulls on a shelf. One of them worked miracles. The labels have rotted.”
- event The Truce of Saint Orran, line: “One day in the year when no blood may be shed. It is today.”
- event The Saint Is Carried Out, line: “The way is clear. They bring the saint out, the first time in years.”
- gear Saint’s Reliquary, line: “Silver-gilt, with a window. Whatever is behind it has gone brown.”
- relic Painted Saint, line: “Lime-wood, life-size, with a face somebody loved.”
- relic The Saint’s Tongue, line: “Saint Orran’s, who brought the faith on foot. It has not corrupted, and now and then it speaks.”
- relic The Fen-King’s Ring, line: “Bog-gold, off one of the eleven kings Aldric beat. The finger it came from was still pointing.”
- relic Pilgrim Badges, line: “Lead, a penny each: Orran, Velian twice, Edran, Cuthred. Proof you went.”
- relic The Black Charter, line: “Aldric’s eight wardens put their names to it at High Hall. Every law since is a gloss.”
- follower The Palmer, line: “He has walked the Way of Saint Orran twice. Nothing has happened yet.”
- follower The Relic-Thief, line: “He can tell a saint’s bone from a pig’s. He sells both as saint.”
- follower The Abbess in Exile, line: “Her house was Saint Hild’s, which went down a mine. She was away that morning.”
- boon Blessed of the Road, line: “Saint Wend, in a niche at the landing, with no nose. He has seen everybody off.”
- boon Saint’s-Day Child, line: “Born on the feast. The saint has taken a mild interest ever since.”
- service Sanctuary, line: “Forty days, by Saint Wend’s law. Nobody has ever been let stay forty.”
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
- card Sour the Well, flavour: “The well at Bittermill went sour the year of the battle. They blame the Bishop.”
- card Blood for Blood, flavour: “Prior Thelan had thirty monks, and kept count on his own back.”
- card Miserere, flavour: “Hendreth has sung it for eight years to a bishop who is not listening.”
- card Rebuke, flavour: “The Bishop gave one to a king, and Hendreth has had no priest since.”
- card Dirge, flavour: “In Hendreth it is sung at night, by men no bishop ordained.”
- card Penance, flavour: “Three strokes, counted aloud. Prior Thelan no longer counts his.”
- card Lay On Hands, flavour: “The Grey Sisters of Thessane do it daily and call it nursing.”
- card The New Words, flavour: “The old hymns, with new words. The Deacon of Kiteminster sang them.”
- card Wear Him Down, flavour: “How the League fought the Bishop: it let him pay his army a second summer.”
- card Give Quarter, flavour: “Abbess Thalis buries both sides. It has made Candle Abbey very hard to burn.”
- enemy card The Scourging (The Road Preacher), flavour: “He preaches the New Words on any road the Bishop’s men are not watching.”
- enemy card Five Candles (The Acolytes), flavour: “Lit at the Scar Stones for a canon who had the key to the wrong cupboard.”
- enemy card Litany of Knives (The Flayed Prior), flavour: “Prior Thelan wrote it for his thirty monks at Grim Priory.”
- enemy card Absolve (The Grey Sister), flavour: “The Grey Sisters’ last office, which she now says first.”
- enemy card The Lash (The Flagellants), flavour: “The Barefoot of Bittermill forgive one another with it, having no priest.”
- enemy card Name the Caution (The Inquisitor), flavour: “Canon Ulvan asks everything twice, and writes down the difference.”
- enemy card The Verger’s Rod, flavour: “Oak, with a silver cap. It keeps order in the nave.”
- enemy card Pilgrim’s Staff, flavour: “Shod with iron, for the dogs. He says.”
- enemy The Ferryman, line: “He has rowed Yew Sound since before there was a bishop, and he remembers every fare.”
- enemy The Road Preacher, line: “The end is coming. He would like it noted that he said so first.”
- enemy The Flagellants, line: “Somebody’s sins spoiled the harvest. They have begun with their own and want company.”
- enemy The Flagellants, ending, slain: “The Flagellants are dead, and look no different for it.”
- enemy The Grey Sister, line: “She nursed for the Grey Sisters of Thessane until she saw how much quicker it could be.”
- enemy The Deacon and His Choir, line: “He buried the dead of Cross Mead for the Bishop, until he decided they were meant to rise.”
- enemy The Deacon and His Choir, when it turns: “The congregation joins in.”
- enemy The Deacon and His Choir, ending, slain: “The Deacon and His Choir are dead. The hymn stops in the middle of a word.”
- enemy The Flayed Prior, line: “Prior Thelan flogged his thirty monks until there were none left, and then he went on.”
- enemy The Flayed Prior, when it turns: “He stops counting the strokes.”
- enemy The Witchfinder, line: “He hanged three at Kedrene and charged the parish for four.”
- enemy The Witchfinder, when it turns: “He closes the book, because he knows the rest by heart.”
- enemy The Witchfinder, ending, slain: “The Witchfinder lies in the road. The book is still open.”
- enemy The Mad Hermit, line: “He has been arguing with something for eleven years. He is losing.”
- enemy The Hierophant, line: “He was a canon at Thessane, and had the key to the wrong cupboard.”
- enemy The Inquisitor’s Mute, line: “The Inquisition’s prisoners go down the Iron Adit in the morning. He works the winch.”
- enemy The Inquisitor’s Mute, when it turns: “He does not hurry. He simply stops stopping.”
- enemy The Sin-Eater, line: “In Hendreth no priest will bury anybody. He eats the bread off the corpse, for a penny.”
- enemy The Canon’s Man, line: “Canon Ulvan asks everything twice. So does the man he sends.”
- enemy The Canon’s Man, ending, slain: “The Canon’s Man is dead. The Canon will ask about it, twice.”
- enemy The Canon’s Man, ending, broke: “The Canon’s Man gathers his papers and goes to report.”
- enemy The Canon’s Man, ending, yield: “The Canon’s Man takes half your purse and writes down that you gave it freely.”
- enemy The False Pilgrim, line: “The cockle shell is real. He took it off a pilgrim.”
- enemy The False Pilgrim, ending, slain: “The False Pilgrim is dead. The shell goes back on the road.”
- enemy The False Pilgrim, ending, broke: “The False Pilgrim drops the staff and runs, faster than a penitent should.”
- enemy The False Pilgrim, ending, yield: “The False Pilgrim takes half your purse and gives you his blessing.”
- enemy The Confessor, line: “He will hear what you are afraid of. Then it is his.”
- enemy The Confessor, ending, slain: “The Confessor is dead. What he knew of you died with him.”
- enemy The Confessor, ending, broke: “The Confessor draws back. He keeps what he heard.”
- enemy The Confessor, ending, yield: “The Confessor takes half your purse as penance, and absolves you.”
- enemy The Keeper of the Fingers, ending, broke: “The Keeper of the Fingers opens the offering box. He will tell the prior the count was right.”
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
- event The Nuns in the Barn, line: “Six women in grey are singing matins in a barn. The seventh stops, and looks at you until you take your hat off.”
- gear Palmer’s Staff, line: “It has walked farther than you have. It complains less.”
- gear Palmer’s Staff, later: “You pass for a pilgrim”
- gear Flagellant’s Flail, line: “It has only ever been used on one man at a time.”
- gear Hair Shirt, later: “You pass for a penitent”
- gear Palmer’s Sandals, line: “Seven shrines in them already. The straps are newer than the soles.”
- gear Palmer’s Sandals, later: “You pass for a pilgrim”
- gear Sexton’s Shovel, line: “It has put more men in the ground than any sword here.”
- gear Pilgrim’s Weeds, line: “Grey wool and a tin shell. Stops nothing but questions.”
- gear Thelan’s Shirt, line: “The Flayed Prior of Grim Priory wore it on his bare back, straight after the whip.”
- gear Penitent’s Scourge, line: “Knotted by its owner, for its owner.”
- follower The Pilgrim, line: “He has been to the far shrine twice. Nothing has happened yet.”
- follower The Pilgrim, later: “_While this follower is with you:_ you count as a pilgrim in events”
- follower The Hedge-Priest, line: “No bishop ordained him. He says God did not wait for the paperwork.”
- follower The Sexton, line: “He knows where everyone is. It is a small parish, underneath.”
- follower The Abbess of Saint Hild’s, line: “Her house went down a mine at matins, with the choir in it. She was away that morning.”
- trait Unction, line: “The last rites, taken early. The priest said it could do no harm.”
- service The Shrine, an offer: “A sexton with no parish left”
- service The Hospice, an offer: “A pilgrim falls in with you”
- service The Station of the Stone, an offer: “Water from the monk”
- service The Station of the Stone, an offer: “The priest shuts his book”
- service The Station of the Stone, an offer: “An abbess without a house”
- service The Bone-Sorter, line: “An old lay brother with a ledger of who lies where. He has a shelf for anything.”
- Names only, school: The Penitent.
- Names only, card: The Pilgrim.


### What the Church does and keeps

*Reads as:* Seven offices a day, the first before light (matins and compline are named). Confession, unction, vigils of arms, alms boxes, hospices, reliquaries, pilgrim badges, stations on a pilgrim road. Relics are bought, stolen and sold, and a saint’s bone finds “three buyers”. God is spoken of rarely and never named; the saints do the work. It is plainly a Latin Christianity of the fourteenth century with the names filed off.

**In the game**

- character The Bounds-Walker, line: “He knows where every parish ends. He has buried somebody on most of the lines.”
- card The Standard Still Stands, flavour: “The Vigil’s banner still stands on Hoar Field, frozen upright.”
- card Blood Tithe, flavour: “The See takes a tenth of everything. This is the other kind.”
- card Psalm, flavour: “The one for travellers. Saint Orran is said to have walked the land on it.”
- card Sermon, flavour: “Short, by Thessane’s standards: it ends before anyone is burned.”
- card Penance, flavour: “Three strokes, counted aloud. Prior Thelan no longer counts his.”
- card Amen, flavour: “So be it. The oldest word they know.”
- card Martyr’s Share, flavour: “They charge a penny at Ostrel to see the tree Saint Edran was tied to.”
- card Bless the Blade, flavour: “Water, a word, and the edge means it.”
- card Compline, flavour: “Said under the breath, it still counts.”
- card Lay On Hands, flavour: “The Grey Sisters of Thessane do it daily and call it nursing.”
- card Cast Out, flavour: “Named, and told to go.”
- card Sanctuary, flavour: “Saint Wend’s law: no blood on this floor, whoever is following.”
- card Requiem, flavour: “Read each morning at Candle Abbey, for the dead of Sable Lea.”
- card The Whole Office, flavour: “Sung seven times a day under Cragseam, by a choir that has not come up.”
- card Confess, flavour: “Said aloud, to anybody. It weighs the same but somewhere else.”
- card The New Words, flavour: “The old hymns, with new words. The Deacon of Kiteminster sang them.”
- card Stare, flavour: “The Mute of the Iron Adit does nothing else, and men confess.”
- card Vigil, flavour: “Kept by six hundred knights the night before Hoar Field.”
- card Give Quarter, flavour: “Abbess Thalis buries both sides. It has made Candle Abbey very hard to burn.”
- card Absolution Bought, flavour: “Thessane keeps a price list, and this was the dearest thing on it.”
- card The Marking Staff, flavour: “A notch for every parish. Three for every argument.”
- enemy card Hymn (The Deacon and His Choir), flavour: “The old hymns, with new words.”
- enemy card Hymn (The Deacon and His Choir), flavour: “Sung at Kiteminster to the old tunes, so that nobody notices at first.”
- enemy card Litany of Knives (The Flayed Prior), flavour: “He knows it by heart.”
- enemy card Shared Penance (The Flayed Prior), flavour: “Grim Priory took eleven novices in the spring.”
- enemy card Litany of Knives (The Flayed Prior), flavour: “Prior Thelan wrote it for his thirty monks at Grim Priory.”
- enemy card The Reliquary Opens (The Bone-Saint), flavour: “Saint Elvine’s, at Stag Undercroft. It had been sealed with lead.”
- enemy card Benediction of Bone (The Bone-Saint), flavour: “Hollowness asked her for a blessing for thirty years, and this is it.”
- enemy card The Judgement (The Lord’s Champion), flavour: “God has never yet been asked what he thought of it.”
- enemy card Absolve (The Grey Sister), flavour: “The Grey Sisters’ last office, which she now says first.”
- enemy card Blessing (The Pale Saint), flavour: “Two abbeys sell Saint Velian’s blessing. This is the first he has given himself.”
- enemy card Velian Gets Up (The Pale Saint), flavour: “Two abbeys had his body. He got up in one of them.”
- enemy card The Hymn Below (The Choir Below), flavour: “Matins, from under forty feet of water, at Cragseam.”
- enemy card Stone Hand (The Weeping Saint), flavour: “It held out a stone hand in the porch for thirty years while the abbey sold grain.”
- enemy card Oslac’s Iron (The Witchfinder), flavour: “Oslac carries his own iron, and the parish pays for the coals.”
- enemy card The Light Still Follows (The Fallen Paladin), flavour: “It followed the last of the Vigil home from Hoar Field, and it is still warm.”
- enemy card Alms for the Road, flavour: “His hand is in your purse before the blessing is done.”
- enemy card Altar Candlestick, flavour: “Latten, a yard long, and the candle still in it.”
- enemy card The Count Is Short (The Keeper of the Fingers), flavour: “Hazel Priory counts the saint’s fingers every feast. A count can come out right if it must.”
- enemy The Relic-Thief, line: “He believes in Saint Velian, and more in what Hazel Priory will pay for a finger of him.”
- enemy The Relic-Thief, spoils, slain: “The relic, to keep or to carry back, and coin.”
- enemy The Relic-Thief, spoils, broken: “The relic, and he swears it was for a sick child.”
- enemy The Relic-Thief, spoils, fled: “Nothing: if the fight ends on his third step, he is gone with it. The shrine remembers who let him go.”
- enemy The Deacon and His Choir, ending, slain: “The Deacon and His Choir are dead. The hymn stops in the middle of a word.”
- enemy The Pale Saint, line: “Two abbeys claim the body of Saint Velian. He has got up in one of them.”
- enemy The Weeping Saint, line: “The abbey sold its grain in the famine year. The statue in the porch has wept since that winter.”
- enemy The Witchfinder, line: “He hanged three at Kedrene and charged the parish for four.”
- enemy The Witchfinder, spoils, broken: “He does not break. He takes no confession but the last.”
- enemy The Fallen Paladin, line: “Six hundred of the Vigil went to Hoar Field. He walked home, and the light came with him.”
- enemy The Choir Below, line: “They dug the silver out from under Saint Hild’s. The abbey sank at matins, which is still sung.”
- enemy The Choir Below, spoils, slain: “Silence. And the abbey plate, which is under a great deal of water.”
- enemy The Choir Below, ending, slain: “The Choir Below falls silent. The water closes over the abbey.”
- enemy The Grave-Bride, line: “Eadgyth came to the Winter Minster to marry the earl’s son, and was walled in wearing the dress.”
- enemy The Bone-Saint, when it turns: “The reliquary stands open. It does not close again.”
- enemy The Bone-Saint, spoils, slain: “A finger-bone that is still warm: a relic. And silence in the catacomb.”
- enemy The False Pilgrim, spoils, slain: “A cockle shell, a staff, and other people’s alms.”
- enemy The False Pilgrim, spoils, broken: “Coin. He swears he is going to Thessane to confess it.”
- enemy The False Pilgrim, ending, yield: “The False Pilgrim takes half your purse and gives you his blessing.”
- enemy The Confessor, line: “He will hear what you are afraid of. Then it is his.”
- enemy The Confessor, ending, slain: “The Confessor is dead. What he knew of you died with him.”
- enemy The Confessor, ending, broke: “The Confessor draws back. He keeps what he heard.”
- enemy The Confessor, ending, yield: “The Confessor takes half your purse as penance, and absolves you.”
- enemy The Bell Under the Ice, line: “A minster went through the ice with its ringers. One of them is still at the rope.”
- enemy The Standard-Bearer, line: “One of the Vigil’s dead will not change sides. He has killed the same three men every night for nineteen years.”
- enemy The Standard-Bearer, spoils, slain: “The standard of the Vigil, frozen to its pole, and whatever a dead knight carries.”
- enemy The Keeper of the Fingers, line: “Hazel Priory counts Saint Velian’s fingers every feast. This year the count was wrong, and it was Brother Tatwine’s year.”
- enemy The Keeper of the Fingers, spoils, slain: “The key of the reliquary. Count what is in it before you tell anybody.”
- enemy Ceolwulf, line: “The one knight of the Vigil who walked home. He has not said how.”
- enemy Ceolwulf, spoils, slain: “A harness with the Vigil’s badge filed off. No ransom.”
- enemy Ceolwulf, ending, slain: “Ceolwulf is dead. Now none of the Vigil came home.”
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
- event The Nuns in the Barn, line: “Six women in grey are singing matins in a barn. The seventh stops, and looks at you until you take your hat off.”
- event The Nuns in the Barn, text: “Six women in grey are singing matins in a barn. The seventh stops, and looks at you until you take your hat off. Their house went down a mine, with the choir in it.”
- event The Child at the Gate, line: “A child sits at the abbey gate with a bowl. The bowl is clean. So is the ground around it, for a yard on every side.”
- event The Child at the Gate, text: “A child sits at the abbey gate with a bowl. The bowl is clean. So is the ground around it, for a yard on every side. The sisters feed it through the grille and do not come out.”
- event Fever in the Street, choice “Help him with the cart”: “The parish pays by the load. You do not ask what the cough is that you take away with you.”
- event The Abbey Wall, line: “A girl in a novice’s habit drops off the top of the abbey wall, lands badly, and asks which way the road goes.”
- event The Abbey Wall, text: “A girl in a novice’s habit drops off the top of the abbey wall, lands badly, and asks which way the road goes. She has a book under her arm that is not hers to take.”
- event The Churchyard, text: “An old man to his waist in a grave, and four more marked out with string. He says the parish has gone, and the work has not.”
- terms of a fight On Hallowed Ground, line: “Blood on these stones has to be answered for.”
- gear Palmer’s Sandals, line: “Seven shrines in them already. The straps are newer than the soles.”
- gear Rosary of Knots, line: “One knot for each time you did not run.”
- gear Hand of Glory, later: “_While you carry it:_ shrines are closed to you”
- gear Sword of the Order, line: “The Vigil ended at Hoar Field. The sword has not been told.”
- gear Thelan’s Shirt, line: “The Flayed Prior of Grim Priory wore it on his bare back, straight after the whip.”
- gear The Restless Boots, line: “Cut from the last man of the Black Pilgrimage, on the Way of Ashes. He was still walking.”
- gear Marking Staff, line: “A notch for every parish he has walked.”
- follower The Pilgrim, line: “He has been to the far shrine twice. Nothing has happened yet.”
- follower The Hedge-Priest, line: “No bishop ordained him. He says God did not wait for the paperwork.”
- follower The Sexton, line: “He knows where everyone is. It is a small parish, underneath.”
- follower The Runaway Novice, line: “She left the abbey over the wall. She kept the psalter.”
- follower The Abbess of Saint Hild’s, line: “Her house went down a mine at matins, with the choir in it. She was away that morning.”
- trait Unction, line: “The last rites, taken early. The priest said it could do no harm.”
- trait Witch-Named, later: “Shrines are closed to you > Each is closed until you pay [10] **coin** in penance there”
- service The Shrine, line: “There is a box by the altar. Nobody asks what goes into it.”
- service The Shrine, an offer: “Confess”
- service The Shrine, an offer: “Keep a short vigil”
- service The Shrine, an offer: “A blessing”
- service The Shrine, an offer: “A sexton with no parish left”
- service The Hospice, line: “A bed, bread, and your feet washed by somebody who does not ask your name.”
- service The Chapel of the House, line: “His lord lies here. Somebody still sweeps.”
- service The Martyrs’ Vault, line: “A relic behind a grille, kissed smooth. The lamp over it has never been let go out.”
- service The Martyrs’ Vault, an offer: “Touch the relic”
- Names only, card: Shrive; Last Rites.
- Names only, enemy card: A Stone, or a Blessing; Alms for the King.
- Names only, kind of land Pilgrim road, a name it can bear: The Long Penance; Martyrs’ Walk.
- Names only, kind of land Catacomb, a name it can bear: The Low Minster; The Quiet Parish.


## The dead

### Dead kings and their courts

*Reads as:* The content holds four dead kings and has never told them apart: the Barrow-King (buried with his court; the Pale Crown is his), the Barrow-Wight (“a king once”, still expecting tribute), the King Under the Hill (not haggled with in six hundred years), and the Hollow King (his mail was empty; “every barrow in the land faces” his seat, and “the heir before you gets up” from it). The map’s Barrow King, ruler of the Barrow Realm, is the first of them.

**In the game**

- card Bide Your Time, flavour: “The King Under the Hill has never called a debt in early.”
- card The Black Ledger, flavour: “The King Under the Hill keeps this one, and the dead are not crossed out of it.”
- card The Crown Under the Hill, flavour: “He lends his gold to anyone. The crown he never lent.”
- enemy card Tribute (The Barrow-King), flavour: “He still expects it.”
- enemy card Waltheof’s Order (The Last Lord), flavour: “Earl Waltheof has nine men and a county of ash, and they still salute.”
- enemy card Foreclose (The Creditor), flavour: “Sent from Chalk Barrow by the King Under the Hill.”
- enemy The Headsman, ending, slain: “The Headsman is down. Somebody will have to tell the heir.”
- enemy The Creditor, line: “The King Under the Hill wants his gold, and it need not be you who borrowed it.”
- enemy The Last Lord, line: “Earl Waltheof holds the Cinder Barrows, a county of ash, and holds it well.”
- enemy The Last Lord, when it turns: “He sends the household away. This part he does himself.”
- enemy The Last Lord, spoils, slain: “A county of ash, on paper. His seal opens every gate that is left.”
- enemy The Hollow King, line: “Ormund was the last high king. The crown is still on, and there is nothing under it.”
- enemy The Hollow King, when it turns: “The court rises with him.”
- enemy The Barrow-Wight, line: “One of the eleven kings Aldric beat. It was buried standing, and still expects tribute.”
- enemy The Barrow-Wight, ending, slain: “The Barrow-Wight lies down again, though not for ever.”
- enemy The Barrow-King, line: “Earl Cenric had his household walled in with him in the famine winter. They were not asked.”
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

- kind of place The Hollow Court, line: “King Ormund is two hundred years dead. Court is still held, and attendance is not optional.”
- kind of place The Hollow Court, after: “Beat the King and the Hollow Crown is on the floor. Whoever lifts it takes the law with them.”
- state of a place The lord is dead, line: “Three days dead, and the heirs have not finished counting.”
- event The Beggar King’s Court, line: “A cellar, a throne of crutches, and the best-informed man in the city.”
- event The Last Lord’s Muster, line: “A banner nobody has carried in thirty years is up over the gate.”
- service The Smith Under the Hill, line: “The smith under Chalk Barrow does not work iron. Iron, he says, has not suffered enough.”
- Names only, kind of place The Hollow Court, a name it can bear: The Hollow Court.


### The dead that walk, and what is done about them

*Reads as:* The dead walk, and it surprises nobody. They keep doing what they did: a knight keeps a watch for a lord two hundred years dead, a host walks out of a town burned with its gates barred, hanged men, a drowned man, a bride. They cannot bleed, take no fear and do not break. The living answer with burial, corpse roads, salt, sextons, and resurrection men who sell bodies to physicians. The catacombs hold “six hundred years of the faithful”, and a parish answers for a corpse found in it.

**In the game**

- character The Crone, line: “Knows what the midwife buried.”
- character The Bounds-Walker, line: “He knows where every parish ends. He has buried somebody on most of the lines.”
- card Pact, flavour: “Made at Chalk Barrow, with the usual lender, on the usual terms.”
- card Hold Up the Light, flavour: “As Saint Hild did, going down after the buried shift.”
- card Ring the Bell, flavour: “The dead know that sound. They were buried to it.”
- card Requiem, flavour: “Read each morning at Candle Abbey, for the dead of Sable Lea.”
- card Dead on His Feet, flavour: “Nobody told the dead at Hoar Field either.”
- card What the Dead Remember, flavour: “They were afraid once. It can be brought back.”
- card Vengeance, flavour: “Sworn by the Countess over a coffin that was a head short.”
- card The Black Ledger, flavour: “The King Under the Hill keeps this one, and the dead are not crossed out of it.”
- card The Crown Under the Hill, flavour: “He lends his gold to anyone. The crown he never lent.”
- enemy card Grave-Cold (The Barrow-Wight), flavour: “The cold of the Cold Graves, which were farms once.”
- enemy card Verse (The Deacon and His Choir), flavour: “From the New Words: the dead who walk are the ones who were promised.”
- enemy card Overhand of the Dead (The Revenant Knight), flavour: “Two hundred years at one door, and it has not changed.”
- enemy card The Reliquary Opens (The Bone-Saint), flavour: “Saint Elvine’s, at Stag Undercroft. It had been sealed with lead.”
- enemy card Beckon (The Fen Lights), flavour: “Follow me, in the voice of whoever you last buried.”
- enemy card Bury (The Ashen Host), flavour: “There are more of them in the ground than standing.”
- enemy card March (The Ashen Host), flavour: “The dead of Meldar have seen the new roofs, and have started to walk.”
- enemy card Drowned Verse (The Choir Below), flavour: “The fourth level at Cragseam is under water. The verse comes from the fifth.”
- enemy card The Sword You Carried (Your Own Dead), flavour: “The last one to walk this road was not buried, and neither was this.”
- enemy card You Know the Walk (Your Own Dead), flavour: “The dead go on with what they were doing. This one was going where you are.”
- enemy card Foreclose (The Creditor), flavour: “Sent from Chalk Barrow by the King Under the Hill.”
- enemy card The Vow (The Grave-Bride), flavour: “Eadgyth made it to the earl’s son. He had her door walled up himself.”
- enemy card Corpse-Bread, flavour: “He offers you the crust. It has been on a dead man’s chest.”
- enemy card Elm Board (The Wych Elm of Kerrock), flavour: “Coffin wood. It has waited for somebody before.”
- enemy The Revenant Knight, line: “King Ormund set a knight at each of his three doors, and died without relieving them.”
- enemy The Revenant Knight, when it turns: “He remembers the war.”
- enemy The Resurrection Men, line: “The physicians of Valosse pay by the body and are not particular about the date.”
- enemy The Resurrection Men, ending, slain: “The Resurrection Men are dead. The physicians will take delivery all the same.”
- enemy The Resurrection Men, ending, broke: “The Resurrection Men leave the cart and run.”
- enemy The Deacon and His Choir, line: “He buried the dead of Cross Mead for the Bishop, until he decided they were meant to rise.”
- enemy The Ashen Host, line: “Meldar burned with its gates barred. They have seen that somebody lives there now.”
- enemy The Ashen Host, when it turns: “They fall. Then they get up, as people do who have somewhere to be.”
- enemy The Ashen Host, ending, slain: “The Ashen Host fall as ash. The gate stands open.”
- enemy The Fen Lights, line: “Follow me, they say, in the voice of whoever you last buried.”
- enemy The Last Lord, line: “Earl Waltheof holds the Cinder Barrows, a county of ash, and holds it well.”
- enemy The Drowned Man, line: “The fen gives back what it is given, in the end.”
- enemy The Barrow-Wight, line: “One of the eleven kings Aldric beat. It was buried standing, and still expects tribute.”
- enemy The Barrow-Wight, ending, slain: “The Barrow-Wight lies down again, though not for ever.”
- enemy The Choir Below, line: “They dug the silver out from under Saint Hild’s. The abbey sank at matins, which is still sung.”
- enemy The Choir Below, when it turns: “The drowned bells join in.”
- enemy The Choir Below, ending, slain: “The Choir Below falls silent. The water closes over the abbey.”
- enemy The Hanged Men, line: “Three sergeants who asked about their pay. Nobody cut them down, so they came down.”
- enemy The Hanged Men, ending, slain: “The Hanged Men lie still, and this time on the ground.”
- enemy The Grave-Bride, line: “Eadgyth came to the Winter Minster to marry the earl’s son, and was walled in wearing the dress.”
- enemy The Grave-Bride, when it turns: “She has waited a week longer than anyone should.”
- enemy The Bone-Saint, line: “Hollowness prayed to her for thirty years to make the earl lie down, and she has got up herself.”
- enemy The Bone-Saint, when it turns: “The reliquary stands open. It does not close again.”
- enemy The Bone-Saint, spoils, slain: “A finger-bone that is still warm: a relic. And silence in the catacomb.”
- enemy The Barrow-King, line: “Earl Cenric had his household walled in with him in the famine winter. They were not asked.”
- enemy The Barrow-King, when it turns: “The court stands up.”
- enemy The Barrow-King, spoils, slain: “The Pale Crown, if the crown is why you came. Grave silver.”
- enemy The Carrion Birds, line: “They have eaten well since Hoar Field, and are not particular about the order of things.”
- enemy The Carrion Birds, spoils, slain: “Nothing. They had it from the dead.”
- enemy The Carrion Birds, ending, slain: “The Carrion Birds are dead or gone. The field is quiet.”
- enemy The Sin-Eater, line: “In Hendreth no priest will bury anybody. He eats the bread off the corpse, for a penny.”
- enemy The Sin-Eater, spoils, slain: “A bag of pennies, each one taken off a corpse.”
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
- event The Churchyard, text: “An old man to his waist in a grave, and four more marked out with string. He says the parish has gone, and the work has not.”
- event The Churchyard, choice “Offer him the road”: “He finishes the grave first. Then he cleans the spade, and brings it.”
- event The Sleeper in the Chalk, line: “A barrow door stands open, and a lamp burns inside that nobody trimmed.”
- event The Sleeper in the Chalk, text: “A barrow door stands open, and a lamp burns inside that nobody trimmed. A table is laid, with a purse on it. The sleeper at its head wears a crown, and has not moved since the chalk was cut.”
- event A Stone for the Wall, line: “Masons on the wall walk, cutting stones for men who are not dead yet.”
- event A Stone for the Wall, text: “Masons on the wall walk, cutting stones for men who are not dead yet. The pay stopped at Marrowall and the wall did not. The foreman looks at you, then at the stone he has just finished.”
- gear Barrow Blade, line: “Green with a rust that is not rust.”
- gear Drowned Man’s Mail, line: “It has never dried. It will not start now.”
- gear The Restless Boots, line: “Cut from the last man of the Black Pilgrimage, on the Way of Ashes. He was still walking.”
- gear The Lender’s Coin, line: “From the mound at Chalk Barrow. The debt does not end when the borrower does.”
- follower The Camp Follower, line: “She has buried two armies and sold the boots of both.”
- service The Chapel of the House, an offer: “A prayer at the tomb”
- service The Chapel of the House, an offer: “Leave the fear with the dead”
- service The Chapel of the House, an offer: “Lay something in the tomb”
- Names only, card: Grave-Rot.
- Names only, enemy card: Grave Song; Grave-Dust.
- Names only, kind of land Old road, a name it can bear: Dead Men’s Mile.
- Names only, kind of land Battlefield, a name it can bear: Carrion Lea.
- Names only, kind of land Catacomb, a name it can bear: Saint Orran’s Undercroft.


## The uncanny

### The Night Mother

*Reads as:* One enemy and two pieces of gear. She is known in every village; the stories disagree and “all of them are true”. She spins (a distaff) and has teeth to spare. Nothing says what she is, where she lives, or what she wants.

**In the game**

- card The Lullaby, flavour: “No spinning after dark. The Night Mother hums it anyway.”
- enemy The Night Mother, line: “Every village in the Dry Stones has a story about her. They do not agree, and all are true.”
- enemy The Night Mother, when it turns: “The stories stop disagreeing.”
- gear The Night Mother’s Distaff, line: “She spins. Nobody asks what from.”
- gear The Night Mother’s Tooth, line: “She has others.”

**In the catalogue only (not in the build; a store to pick from)**

- relic The Midwife’s Knife, line: “It cut the cord for half of Skalm. The Night Mother wants the other half.”
- relic The Night Mother’s Thimble, line: “She mends. She is very good. She keeps a tally in knots.”
- quest The Night Mother’s Favour, line: “She mended you. She did say there would be something.”


### Witches, hexes, and the people who deal in them

*Reads as:* Hexes work and are a trade: a hedge-witch, acolytes in fives with candles, a hierophant who “read the wrong book properly”. Being named by a witch marks a person (Witch-Named). Charms are sold and work a little (a hag-stone, a hand of glory). The Church hunts it by the head and is not seen to win.

**In the game**

- card Evil Eye, flavour: “She only looked at him. He dropped the cup.”
- card Witch-Knot, flavour: “Tied and left on the table, it only gets tighter.”
- card Overlook, flavour: “Tola of Heronhithe never looks straight at what she means to sink.”
- card Old Acquaintance, flavour: “You know its habits. That is most of a curse.”
- card Hanging Curse, flavour: “Said once, and left in the air over him.”
- enemy card Entered Against You (The Summoner), flavour: “Item: one curse, spoken. Item: one threat, uttered.”
- enemy The Hedge-Witch, line: “She was here before the hedge.”
- enemy The Acolytes, line: “Five hoods, five candles. One of them is somebody’s daughter.”
- enemy The Acolytes, ending, slain: “The Acolytes are dead. One candle is still burning.”
- enemy The Hierophant, line: “He was a canon at Thessane, and had the key to the wrong cupboard.”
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
- follower The Cunning Woman, line: “She came out of the fen for you. She has not said why.”
- trait Witch-Named, line: “Somebody said it in the market. That is all it takes.”
- service The Keeper of the Ring, line: “She keeps the ring the way a shepherd keeps a hillside: by knowing it.”
- Names only, school: The Evil Eye.
- Names only, card: Ill-Wished; Fork the Curse.
- Names only, kind of land Standing stones, a name it can bear: The Hag’s Table.


### Other uncanny things

*Reads as:* Small, local, and told flatly: knockers in the mines who are owed a share; fen lights; a child on the road; a thing that wears your face; standing stones that “everybody knows not to count”; a night that lasts nine days and “has happened before”. None of it is explained, and none of it is rare enough to be news.

**In the game**

- card The Thirteenth Hour, flavour: “The bell at Candlestow struck thirteen. People got up and dressed.”
- card Ravens on the Stones, flavour: “They count the stones too. Their number is higher.”
- card Stand Inside, flavour: “Count the stones from inside. It comes out one more.”
- enemy card Throw Down the Gauntlet (The Lord’s Champion), flavour: “It lies on the stones until somebody answers it.”
- enemy card Hooves, flavour: “It rears, and it is taller than the stones.”
- enemy The Ferryman, line: “He has rowed Yew Sound since before there was a bishop, and he remembers every fare.”
- enemy The Acolytes, spoils, broken: “Coin. Two of them will be back at the stones.”
- enemy The Child on the Road, line: “Alone, crying, and a long way from any house.”
- enemy The Fen Lights, line: “Follow me, they say, in the voice of whoever you last buried.”
- enemy The Fen Lights, ending, slain: “The Fen Lights go out, one after another. The path is where it always was.”
- enemy The Bull at the Stones, line: “Led up for midsummer and tied to the tallest stone. Nobody came to do the rest.”
- enemy The Bull at the Stones, ending, slain: “The Bull at the Stones is dead. Midsummer has been kept after all.”
- enemy The Bull at the Stones, ending, broke: “The Bull at the Stones goes back to the tallest stone and stands there.”
- enemy The Hierophant, when it turns: “The stones begin to hum.”
- enemy The One Who Wears Your Face, line: “It came out of the Sedge Levels in your coat, and at Thorness they gave it your room.”
- enemy The One Who Wears Your Face, when it turns: “It stops copying and starts improving.”
- enemy The Knocker, line: “At Stormsump and at Scarlode it taps before a fall, once for every man who will be under it.”
- enemy The Knocker, when it turns: “It stops knocking and comes through the wall.”
- enemy The Captain of the Wall, when it turns: “He stops counting the stones aloud.”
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
- event The Mule at the Mill, text: “The miller is dead. His mule stands in the yard, still in harness, and nobody has fed it. The widow and the miller’s brother are arguing over the stones.”


## The riders and the great ills

### The Pale Rider, the Famine, plague and pox

*Reads as:* The Pale Rider is “not Death” but “one of the ones who ride ahead and make the arrangements”; the Famine “walks behind the bad harvests, tidying up”; a plague cart is “paid by the load”; the pox is an enemy. So the great ills have bodies and can be met on a road, and there are more riders than the one shown. “The famine year” is a fixed point in memory (a saint has wept since).

**In the game**

- card Blight, flavour: “It was in the rye round Arnbridge the summer after the Rider asked the way.”
- card The Hunger, flavour: “It was a man once, at Saint Ysmere’s gate, in the famine year.”
- enemy card Starved Flail (The Starved Deserter), flavour: “He swings like a man who has not eaten.”
- enemy card Starved Flail (The Starved Deserter), flavour: “Army issue, like the hunger behind it.”
- enemy card Quicklime (The Plague Cart), flavour: “By the shovel, with no ill will.”
- enemy card Quicklime (The Plague Cart), flavour: “Bought by the cartload at Marvane, for the plague that is not there.”
- enemy card Gnaw (The Famine), flavour: “There has not been a full barn north of the Sevar since the famine year.”
- enemy card Empty Bowl (The Famine), flavour: “What Saint Ysmere’s handed out at its gate in the famine year.”
- enemy card The Appointed Hour (The Pale Rider), flavour: “Not Death. One of the ones who ride ahead and make the arrangements.”
- enemy card The Appointed Hour (The Pale Rider), flavour: “He asked the way to Arnbridge. They were burying by the week’s end.”
- enemy card The Glass (The Pale Rider), flavour: “It ran out at Arnbridge on the third night, and he waited for it.”
- enemy card Lifts the Veil (The Grave-Bride), flavour: “She has worn it since the famine winter, behind a wall.”
- enemy The Weeping Saint, line: “The abbey sold its grain in the famine year. The statue in the porch has wept since that winter.”
- enemy The Starved Deserter, line: “He ran from the war, and then from the war’s rations.”
- enemy The Plague Cart, line: “Two carters, paid by the load, in a town whose council says there is no plague.”
- enemy The Plague Cart, spoils, broken: “They leave the cart. You may search it, at a price in Pox.”
- enemy The Pale Rider, line: “Not Death. One of the ones who ride ahead, and he was last seen asking the way to Arnbridge.”
- enemy The Pale Rider, when it turns: “He looks at the glass, and then at you.”
- enemy The Pale Rider, spoils, slain: “The glass, stopped. A mythic card, and nothing else: he carried nothing.”
- enemy The Pale Rider, terms: “The Appointed Hour. At the end of round 8, you lose 30 Health, and Guard does not block it.”
- enemy The Famine, line: “It has walked behind every bad harvest since the famine year, tidying up.”
- enemy The Famine, when it turns: “It has finished with the fields. It has started on you.”
- enemy The Famine, spoils, slain: “Nothing. The next place has grain again, and prices fall.”
- enemy The Barrow-King, line: “Earl Cenric had his household walled in with him in the famine winter. They were not asked.”
- enemy The Leper, line: “He rings the bell so that you can keep away. Most do.”
- enemy The Leper, ending, slain: “The Leper is dead. The bell lies in the road, and nobody will pick it up.”
- enemy The Leper, ending, broke: “The Leper goes on down the road, ringing.”
- event The Saint’s Loan, choice “Kiss it and put it back”: “The glass is cold. Something in you is not.”
- gear Leper’s Clapper, line: “Three boards on a cord. The road empties ahead of it.”
- follower The Plague Doctor, line: “The beak is stuffed with herbs. So, he believes, is the problem.”
- Names only, card: The Pox.
- Names only, kind of land Ice road, a name it can bear: The Glass Mile.

**On the map**

- Names: the Glass Mile (land 62).

**In the catalogue only (not in the build; a store to pick from)**

- enemy The Plague Doctor, line: “The Council pays Master Aubent by the day to say there is no plague in Marvane.”
- kind of place Leper house, line: “Outside the walls by law, and kinder than anything inside them.”
- kind of place Plague village, line: “The doors are marked, the well is sweet, and nobody is selling.”
- state of a place The plague is here, line: “Red crosses on the doors, and a cart that calls each morning.”
- state of a place Famine, line: “The dogs went first. Nobody asks about the cats.”
- event Carry the Litter, line: “Nobody touches a leper’s bearer. That is the fee, and the wage.”
- event The Shut House, line: “Boards on the door, a red cross, and a full strongbox by all accounts.”
- event The Pale Rider’s Game, line: “He has a board set up on a dead horse, and time.”
- chain of events The Rumour, link “What the Carters Say”: “They say the next town down the road will be shut for plague, or besieged, or burned, before the month is out. One of the three, named. The man telling it buys his own round.”
- chain of events The Rumour, link “It Is True”: “The stakes are up, or the gates are shut, or the smoke is rising. The law of this place is changed to match: quarantine, siege, or famine.”
- gear Plague Censer, line: “Rue, wormwood, and whatever else was in the pot.”
- gear Pot of Quicklime, line: “For mortar, for graves, and for one other thing.”
- boon Plague-Marked, line: “It took the rest of the house. It looked at you and moved on.”
- quest The Leper’s Letter, line: “From the lazar house, to my lord his brother. Handled, please note, with tongs.”
- quest Physic for the Plague Village, line: “They do not ask for a cure. They ask for it to hurt less.”


## Crown, law and lords

### Kings, lords and their officers

*Reads as:* There is a king whose name bailiffs use (“In the King’s Name”), a forest that is the lord’s, reeves, magistrates, a tax farmer who “bought the right to collect”, thief-takers, heralds, champions and tourneys. Lords are often dead and their oaths still run (“The oath outlived the lord”). No king, queen or lord is named in the game. The catalogue adds a Regent and a Bishop holding one old capital with “the crown under neither”, and a king’s forest with verderers.

**In the game**

- character The Sworn, line: “The oath outlived the lord.”
- character The Stone-Keeper, line: “The Slate Circle has had a keeper longer than Sevar has had a king.”
- card Overreach, flavour: “Sigeric the Elder reached too far at the ford, and Aldricmark has a boy king.”
- card Patience, flavour: “The Council of Valosse has outwaited three kings so far.”
- card Cut and Cover, flavour: “Drilled on every wall the old kingdom paid for, and on a few since.”
- card The Thief-Taker’s Knot, flavour: “Mardrek works for whichever court pays. The knot is his own.”
- card Everything You Have, flavour: “Old King Sigeric at the ford, when they told him to wait for the horse.”
- card The Champion’s Pace, flavour: “Hadren, the King’s Champion, walks to his fights. They wait for him.”
- card A Thousand Cuts, flavour: “Earl Hargund had thirty wounds at Sable Lea, and none was mortal.”
- card The Red Ledger, flavour: “The book is kept at Valosse. Three kings are in it.”
- card Rebuke, flavour: “The Bishop gave one to a king, and Hendreth has had no priest since.”
- card Cold Eye, flavour: “How an alderman of Valosse looks at a king, and then at his collateral.”
- card Keep Your Counsel, flavour: “King Carveth has said nothing for eight years, and nobody has caught him out.”
- card Unblinking, flavour: “Talek says what the king means. The king watches him say it.”
- card Say Nothing, flavour: “King Carveth has not spoken for eight years. Orrangate listens.”
- card Give Nothing, flavour: “The Council’s answer to three kings, since the autumn the war stopped.”
- card Meet the Charge, flavour: “Done properly once, at Sable Lea, against the king’s horse.”
- card Rout, flavour: “At Sable Lea the king’s line went all at once, like a hedge in a flood.”
- card Make an Example, flavour: “Tavian kept Earl Hargund’s head and sent the rest home, to be understood.”
- card The Head Sent Home, flavour: “Earl Hargund came home from Sable Lea without it.”
- card Hired Spear, flavour: “Three years unpaid by one king or another, and glad of the change.”
- card Spend Them, flavour: “How King Tavian fought at Sable Lea, and why he is short of men at Marrowall.”
- card They Would Die for You, flavour: “Nine men still salute Earl Waltheof, and he knows each one’s mother by name.”
- card Vengeance, flavour: “Sworn by the Countess over a coffin that was a head short.”
- card Goad, flavour: “His mother, his lord, his sword arm. Pick one.”
- card I Know How This Ends, flavour: “Jorent said so in the first year of the war, and lent to all three kings.”
- card An Open Book, flavour: “The boy king at Brackmouth wants High Hall, and it is written all over him.”
- card Lead the Dance, flavour: “Wynflaed sold the horses. The boy king thinks he chose to stay.”
- card The Tax Farmer’s Seal, flavour: “Four men collect one toll. The seal is why Flaven collects first.”
- card The Year King’s Crown, flavour: “Antler and green holly. It fits whoever is next.”
- card By My Oath, flavour: “The lord is dead. The oath did not notice.”
- enemy card Answer in Kind (The Lost Soldier), flavour: “His last order from old King Sigeric, and nobody has changed it.”
- enemy card Nock and Aim (The Poacher), flavour: “The forest is the lord’s. The bow is his.”
- enemy card Remembered Drill (The Drunk Knight), flavour: “He had a lord somewhere.”
- enemy card Remembered Drill (The Drunk Knight), flavour: “The drill of old King Sigeric’s household, which he was in until the ford.”
- enemy card The Company’s Pay Chest (The Free Company’s Captain), flavour: “Three kings owe the Free Company. The captain still pays.”
- enemy card Salute (The Revenant Knight), flavour: “The salute of King Ormund’s household, which nobody living has been taught.”
- enemy card Tribute (The Barrow-King), flavour: “Due at Hollowness four times a year. Earl Cenric gives a receipt.”
- enemy card The Crown’s Weight (The Barrow-King), flavour: “An earl’s coronet, called a crown by everyone who pays him rent.”
- enemy card Crownfall (The Hollow King), flavour: “Ormund’s crown. Two kings have had copies made, to be ready.”
- enemy card Dread Decree (The Hollow King), flavour: “Nobody remembers the king, but they remember the seal.”
- enemy card Swallow (The Thing in the Fen), flavour: “The Sedge Levels took a king, a causeway, and a mill before this.”
- enemy card Waltheof’s Order (The Last Lord), flavour: “Earl Waltheof has nine men and a county of ash, and they still salute.”
- enemy card No Toll on This Side (The Toll-Breaker), flavour: “The king’s toll ends in the middle of Coldwater Bridge. Penda’s begins there.”
- enemy card What the Keys Are For (The Gaoler), flavour: “One of them is for the room at Bascor where the Countess’s boy sleeps.”
- enemy card The Vow (The Grave-Bride), flavour: “Eadgyth made it to the earl’s son. He had her door walled up himself.”
- enemy card Antlers, flavour: “Fourteen points, and none of them shed since the old king’s day.”
- enemy card Lay the Stone (The Captain of the Wall), flavour: “Marrowall is higher every year. Nobody has paid a mason since the old king.”
- enemy card The King’s Hart (The Year King), flavour: “Twelve points. Somebody has hung holly on them.”
- enemy card The Last Sheaf (The Year King), flavour: “Whoever cuts it is king next. Nobody hurries.”
- enemy The Revenant Knight, line: “King Ormund set a knight at each of his three doors, and died without relieving them.”
- enemy The Toll-Men, line: “A chain, three staves, and a toll that has been sold on twice since it was last the king’s.”
- enemy The Bailiff’s Men, line: “They have a warrant from a court that sells them. One of them can nearly read it.”
- enemy The Bailiff’s Men, spoils, slain: “Coin. A price on your head, and the Thief-Taker sets out.”
- enemy The Bailiff’s Men, ending, slain: “The Bailiff’s Men are dead. The warrant is still good.”
- enemy The Bailiff’s Men, ending, broke: “The Bailiff’s Men run. The report will say there were ten of you.”
- enemy The Tax Farmer and His Guard, line: “He bought four years of the king’s tolls. This is the fourth, and he is short.”
- enemy The Tax Farmer and His Guard, ending, slain: “The Tax Farmer and His Guard are dead. The strongbox is open.”
- enemy The Tax Farmer and His Guard, ending, broke: “The guard is gone, and the Tax Farmer pays you to stop.”
- enemy The Reeve’s Champion, line: “Trial by combat is still law in all eight realms, and every town keeps a man for it.”
- enemy The Reeve’s Champion, when it turns: “He stops fencing.”
- enemy The Thief-Taker, line: “He takes thieves for three courts, paid on delivery. The warrants do not say alive.”
- enemy The Thief-Taker, when it turns: “He stops trying to keep you whole.”
- enemy The Lord’s Champion, line: “He fights for King Tavian’s claim, in any yard, against anybody who doubts it.”
- enemy The Lord’s Champion, when it turns: “The lord nods. The champion stops being careful.”
- enemy The Lost Soldier, line: “Old King Sigeric set him here to hold the road, and was killed at the ford that day.”
- enemy The Reavers, line: “Sea-king Tavrel promised every crew land. These have come to look at theirs.”
- enemy The Oath-Breaker, line: “Valgar swore to the Earl to keep the gate of Meldar shut, and to the town to open it.”
- enemy The Last Lord, line: “Earl Waltheof holds the Cinder Barrows, a county of ash, and holds it well.”
- enemy The Last Lord, when it turns: “He sends the household away. This part he does himself.”
- enemy The Year King, line: “Crowned at midsummer to be killed at midsummer. He has asked for another year.”
- enemy The Year King, when it turns: “He takes the crown off and puts it on the ground between you.”
- enemy The Year King, spoils, slain: “Coin, a Rare card, and The Last Sheaf. And the crown, if his year was not out: see The Year King’s Crown.”
- enemy The Year King, ending, slain: “The Year King is dead, a little late. Somebody will be crowned at midsummer.”
- enemy The Poacher, line: “The forest is the lord’s. The bow is his.”
- enemy The Drunk Knight, line: “He lost his lord at the ford and his horse at dice.”
- enemy The Free Company’s Captain, line: “Three kings hired him to hold Ironwall. He has written to all of them about the money.”
- enemy The Jarl and His Hearth-Men, line: “He took eleven ships up the Arn for one summer. That was two winters ago.”
- enemy The Jarl and His Hearth-Men, when it turns: “The men are down or gone. The Jarl takes up the axe himself.”
- enemy The Jarl and His Hearth-Men, ending, slain: “The Jarl and His Hearth-Men are dead. Not one of them stepped back.”
- enemy The Hollow King, line: “Ormund was the last high king. The crown is still on, and there is nothing under it.”
- enemy The Barrow-Wight, line: “One of the eleven kings Aldric beat. It was buried standing, and still expects tribute.”
- enemy The Grave-Bride, line: “Eadgyth came to the Winter Minster to marry the earl’s son, and was walled in wearing the dress.”
- enemy The Bone-Saint, line: “Hollowness prayed to her for thirty years to make the earl lie down, and she has got up herself.”
- enemy The Barrow-King, line: “Earl Cenric had his household walled in with him in the famine winter. They were not asked.”
- enemy The Barrow-King, spoils, slain: “The Pale Crown, if the crown is why you came. Grave silver.”
- enemy The Rat King, line: “Thirty rats grown together at the tails. It has learned to walk one way.”
- enemy The Rat King, ending, slain: “The Rat King is dead. It comes apart into thirty that are not.”
- kind of land Garrison, line: “Some king built the wall, and no king has paid for it in three years.”
- kind of land Fallen hall, a stop: “The Chapel of the House: His lord’s tomb. A prayer said here: he omits the Salute at the next meeting”
- event The Debtor’s Stone, choice “Give your word in place of the coin”: “The magistrate takes it. He has seen your kind keep it.”
- event Drown the Paper, line: “Black water at the bottom of the workings. It has taken wills and bailiffs.”
- event You Saw It Done, choice “Tell the reeve”, said: “The reeve pays the informer’s rate and does not thank you.”
- event A Body in the Weir, choice “Fetch the reeve”: “The reeve pays the finder’s penny. The miller will remember you.”
- event Nobody in Particular, choice “Carry something heavy somewhere important”: “A steward who thinks he hired you writes you a pass.”
- event The Magistrate Needs a Witness, line: “He needs one more witness to something you did not see.”
- event The Thief-Taker’s Rope, line: “A rider comes on at a walk, and a man on a rope walks ahead of the horse.”
- gear Herald’s Tabard, line: “A herald’s person is sacred. The tabard is all that says so.”
- gear The Thirteenth Key, line: “Twelve doors in the house. The steward counted twice.”
- gear Bailiff’s Tipstaff, line: “The crown on the end is brass. It still counts.”
- gear The Raven Banner, line: “Lost with Earl Hargund at Sable Lea. The march would give a great deal to have it back, and has nothing to give.”
- gear Straw Crown, line: “The harvest king wears it for a day. Then the harvest is brought in.”
- gear Torc of the Ring-Giver, line: “Jarl Thrand gave rings while he had them. This is what he kept for himself.”
- gear The High Crown, line: “Ormund’s. Two kings have gone to war for the chair it goes with. Neither has sent a carpenter.”
- service The Armourer, an offer: “A knight without a lord”
- service The Chapel of the House, line: “His lord lies here. Somebody still sweeps.”
- glossary Serves a lord, text: “A lawman or a man in a lord’s livery. Some cards work only against such enemies, and some never do.”
- Names only, enemy card: In the King’s Name; The Jarl’s Axe; Alms for the King.
- Names only, kind of land Old road, a name it can bear: The King’s Old Road.
- Names only, kind of land Mine, a name it can bear: The King’s Silver.

**In the catalogue only (not in the build; a store to pick from)**

- enemy The Verderer, line: “Edmer knows every deer in Hazel Chase by sight, and now he knows you.”
- enemy The Verderer, spoils, slain: “The King’s warrant for the forest, and a horn that calls hounds.”
- enemy The Beggar King, spoils, broken: “The court scatters. He is still king tomorrow.”
- kind of place Village, line: “A church, a mill, a reeve, and a long memory for strangers.”
- kind of place Old capital, line: “Tavian’s banner and Sigeric’s on one wall, and the crown under neither.”
- kind of place Castle, line: “The lord is just. Ask anyone who is still here.”
- kind of place King’s forest, line: “Every deer in it belongs to a man who has never seen one.”
- kind of place Barrow field, line: “Eleven kings lost to Aldric, and lie under grass with everything but company.”
- kind of place The Hollow Court, line: “King Ormund is two hundred years dead. Court is still held, and attendance is not optional.”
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
- gear The Castellan’s Shield, line: “The third piece. He was buried without it, which was the insult intended.”
- relic Boundary Stone, line: “Where it stands, the old lord’s word still runs. So you keep moving it.”
- relic Dead Lord’s Banner, line: “Earl Hargund’s raven, lost at Sable Lea. His men will follow it. So will the men who killed him.”
- relic Thief-Taker’s Book, line: “Mardrek’s: names, marks, and what each of three courts will pay. Yours may be in it.”
- relic A Lady’s Letters, line: “Tied with a ribbon. Warm reading, for a cold house.”
- relic Unsigned Pardon, line: “King Tavian’s mercy, sold blank at Dorvel, with a gap where the sinner goes.”
- relic The Regent’s Signet, line: “Whoever wears it signs for the boy king. Wynflaed is asking where it went.”
- relic The Fen-King’s Ring, line: “Bog-gold, off one of the eleven kings Aldric beat. The finger it came from was still pointing.”
- relic The King’s Shilling, line: “Tavian’s head on one side. You took it, and that is all the law needs to know.”
- follower The Fool, line: “Licensed to say anything. The licence was issued by a lord now dead.”
- follower A Lord’s Hostage, line: “Twelve years old, well fed, and worth more than everything you own.”
- follower The Revenant Knight, line: “He stood two hundred years at a door of King Ormund’s. You told him he could go.”
- follower The Grave-Bride, line: “Eadgyth was promised to an earl’s son and walled in wearing the dress. A promise is a promise.”
- boon The King’s Touch, line: “A king laid hands on you for the evil. One of you was cured.”
- boon King’s Man, line: “You did the crown a service. The crown remembers, in its way.”
- boon The Tallyman’s Mark, line: “The Council of Valosse has cut you a stick. It hangs between two kings’.”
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
- card Blood Price, flavour: “The old law set it at forty shillings for a free man. It has gone up.”
- card Sanctuary, flavour: “Saint Wend’s law: no blood on this floor, whoever is following.”
- card Stand as Sworn, flavour: “The post is the oath. Leaving it is the other thing.”
- card Wear It Openly, flavour: “The brand, the scars, the thing that follows you.”
- card Roll Call, flavour: “Dravent’s clerk reads the names every morning. Fewer answer than are paid.”
- card The Given Word, flavour: “Aldric’s oath is still the form: on his name, with a hand on iron.”
- card Sworn Stroke, flavour: “Every promise kept is weight behind the edge.”
- card Vengeance, flavour: “Sworn by the Countess over a coffin that was a head short.”
- card Shield-Oath, flavour: “Sworn on the shield, so the shield stays up.”
- card The Unbroken Word, flavour: “What eight wardens swore to Aldric held for a hundred and forty years.”
- card Kept at Last, flavour: “Sworn to a dying man at Ashstow, and kept to his daughter.”
- card Vow of the Sword, flavour: “The oldest form of it. It has no clause about shields.”
- card The Oldest Oath, flavour: “Eight wardens swore to Aldric at High Hall. Count who kept it.”
- card Bribe, flavour: “In Sevar it is called a fee, and there is a clerk to write the receipt.”
- card The White Hind, flavour: “Three verderers have sworn to her. None has shot at her.”
- card By My Oath, flavour: “The lord is dead. The oath did not notice.”
- enemy card Beg Your Pardon (The Cutpurse and Her Brother), flavour: “He apologises. She is already gone.”
- enemy card Read the Warrant (The Bailiff’s Men), flavour: “One of them can nearly read it.”
- enemy card Read the Warrant (The Bailiff’s Men), flavour: “Sealed and signed by a court that sells them by the dozen.”
- enemy card Nock and Aim (The Poacher), flavour: “The forest is the lord’s. The bow is his.”
- enemy card Gallows Kick (The Hanged Men), flavour: “Heels first.”
- enemy card Break Guard (The Oath-Breaker), flavour: “He kept the gate at Meldar shut, as sworn. That was the oath he kept.”
- enemy card The Oath-Breaker’s Answer (The Oath-Breaker), flavour: “Valgar gave it at Meldar, when they asked him for the key.”
- enemy card The Brand (The Witchfinder), flavour: “He keeps it hot between questions.”
- enemy card The Vow (The Grave-Bride), flavour: “Eadgyth made it to the earl’s son. He had her door walled up himself.”
- enemy The Bailiff’s Men, line: “They have a warrant from a court that sells them. One of them can nearly read it.”
- enemy The Bailiff’s Men, spoils, slain: “Coin. A price on your head, and the Thief-Taker sets out.”
- enemy The Bailiff’s Men, ending, slain: “The Bailiff’s Men are dead. The warrant is still good.”
- enemy The Reeve’s Champion, line: “Trial by combat is still law in all eight realms, and every town keeps a man for it.”
- enemy The Thief-Taker, line: “He takes thieves for three courts, paid on delivery. The warrants do not say alive.”
- enemy The Thief-Taker, spoils, slain: “His warrants. One of them is yours, and one is worth money.”
- enemy The Lord’s Champion, line: “He fights for King Tavian’s claim, in any yard, against anybody who doubts it.”
- enemy The Lord’s Champion, when it turns: “The lord nods. The champion stops being careful.”
- enemy The Lord’s Champion, spoils, broken: “He does not break. The court would notice.”
- enemy The Oath-Breaker, line: “Valgar swore to the Earl to keep the gate of Meldar shut, and to the town to open it.”
- enemy The Oath-Breaker, when it turns: “He stops pretending there are rules.”
- enemy The Last Lord, spoils, yielded: “He takes your oath, if you have one to give, and the thing in your hand if you do not.”
- enemy The Poacher, line: “The forest is the lord’s. The bow is his.”
- enemy The Poacher, ending, slain: “The Poacher is dead. Somewhere there are brothers.”
- enemy The Poacher, ending, broke: “The Poacher throws down the bow.”
- enemy The Poacher, ending, yield: “The Poacher takes half your purse and your pride.”
- enemy The Hollow King, when it turns: “The court rises with him.”
- enemy The Barrow-King, when it turns: “The court stands up.”
- enemy The Summoner, line: “He writes down what you do to him. The court reads it back.”
- enemy The Summoner, spoils, slain: “The roll of the court, with a good many names on it.”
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
- event The Lender’s Table, choice “Borrow without the man”: “He lends less to a debtor nobody is minding. He writes the smaller sum in the same careful hand.”
- terms of a fight Blood Price, line: “Somebody has paid for this one dead, and he knows who.”
- terms of a fight Trial by Combat, line: “The court has heard both sides and would now like to see them.”
- gear Boundary Chain, line: “Forty links. It measured every field in the hundred, and moved a few.”
- follower The Poacher’s Daughter, line: “She can put an arrow through a wedding ring. She was asked not to.”
- trait Oathbound, line: “You swore, and you meant it. It has cost you since.”
- trait Branded, line: “A thief’s brand, where a glove will not cover it. Nobody stands close to it.”
- trait Vow of Silence, line: “You have not said a word since. It has not been missed.”
- service The Muster Field, an offer: “A catchpole between warrants”
- Names only, school: The Sworn Sword.
- Names only, card: Vow of the Shield; Broken Oath; Show the Brand.
- Names only, enemy card: Call the Court.
- Names only, kind of land Catacomb, a name it can bear: The Hundred Thousand.


## War

### The war, the levy and the garrisons

*Reads as:* A war that is officially over and in practice not: a lost soldier whom “nobody told”, a levy on “day two hundred” of forty owed, deserters who ran “from the war’s rations”, a garrison that “stopped being paid”, a town “burned with the gates barred”, a sutler who has out-lasted four armies and a camp follower who has buried two. No line says who fought whom, or over what, or who won. A ford is remembered by those who were at it.

**In the game**

- character The Sergeant, line: “Twenty years of other men’s wars, and a voice to show for it.”
- character The Deserter, line: “He left before the end. So he saw the end coming.”
- card Overreach, flavour: “Sigeric the Elder reached too far at the ford, and Aldricmark has a boy king.”
- card Second Wind, flavour: “Found by the levy somewhere after day one hundred.”
- card Everything You Have, flavour: “Old King Sigeric at the ford, when they told him to wait for the horse.”
- card Sour the Well, flavour: “The well at Bittermill went sour the year of the battle. They blame the Bishop.”
- card Grit, flavour: “What the Redward garrison was paid in, the last two winters.”
- card Back to the Wall, flavour: “With the gates of Meldar barred behind them, the watch fought very well.”
- card Nothing Left to Lose, flavour: “Redham was founded by men like this, from five armies.”
- card Steady, flavour: “What the sergeant says at Stoneward, where there is nothing else to give out.”
- card Know When to Fold, flavour: “Wynflaed gave up Cragpale without a fight, and still has an army.”
- card Give Nothing, flavour: “The Council’s answer to three kings, since the autumn the war stopped.”
- card Wear Him Down, flavour: “How the League fought the Bishop: it let him pay his army a second summer.”
- card Old Wounds, flavour: “Everybody over twenty has one from the war, and it still tells the weather.”
- card The Long Shadow, flavour: “Seen on the ice below Redward, the evening before the garrison left.”
- card Camp Follower, flavour: “She came north with Tavian’s army and saw no reason to go home with it.”
- card Levy Spearmen, flavour: “Called to Coldmuster for forty days, some time ago.”
- card Crossbowman, flavour: “One bolt, well chosen. Then the long business of the windlass.”
- card Sergeant, flavour: “He does not shout. He has not needed to for years.”
- card Veteran, flavour: “He has stood in a line before. He has opinions about yours.”
- card Level the Pikes, flavour: “Nobody fences in the press. You lean.”
- card I Know How This Ends, flavour: “Jorent said so in the first year of the war, and lent to all three kings.”
- enemy card Starved Flail (The Starved Deserter), flavour: “Army issue, like the hunger behind it.”
- enemy card Called Up, Not Asked (The Levy), flavour: “Whoever is next gets sent.”
- enemy card Called Up, Not Asked (The Levy), flavour: “The Coldmuster levy was called for forty days. This is day two hundred.”
- enemy card Shield Rush (The Sergeant-at-Arms), flavour: “Taught at Stoneward by a sergeant who learned it backing away from Hoar Field.”
- enemy card Remembered Drill (The Drunk Knight), flavour: “The drill of old King Sigeric’s household, which he was in until the ford.”
- enemy card Ride Him Down (The Hedge Knight), flavour: “It worked on levies all through the war, and it works on travellers.”
- enemy card Behind the Pavise (The Black Fletcher), flavour: “Through the slot.”
- enemy card He Names Your Dead, flavour: “He has the names right. Nobody told him.”
- enemy The Revenant Knight, when it turns: “He remembers the war.”
- enemy The Lost Soldier, line: “Old King Sigeric set him here to hold the road, and was killed at the ford that day.”
- enemy The Lost Soldier, spoils, broken: “Only if frightened: he asks who won, and gives up the shield when you tell him.”
- enemy The Starved Deserter, line: “He ran from the war, and then from the war’s rations.”
- enemy The Levy, line: “Called up for forty days, some time last year.”
- enemy The Levy, spoils, slain: “Coin, and a spear nobody wants. Their village hears of it.”
- enemy The Levy, ending, slain: “The Levy are dead. A village will hear of it.”
- enemy The Levy, ending, broke: “The Levy throw down their spears and go home.”
- enemy The Hedge Knight, line: “The war took his land and left him a horse, a harness, and no reason to be civil.”
- enemy The Hedge Knight, spoils, slain: “His harness, and no ransom.”
- enemy The Ashen Host, line: “Meldar burned with its gates barred. They have seen that somebody lives there now.”
- enemy The Drunk Knight, line: “He lost his lord at the ford and his horse at dice.”
- enemy The Drunk Knight, spoils, slain: “A Mail Shirt, dented. No ransom.”
- enemy The Sergeant-at-Arms, line: “Twenty years of other men’s mistakes, the first of them at Hoar Field.”
- enemy The Men-at-Arms, line: “Paid, fed, armoured, and bored: there are not many left of whom all four are true.”
- enemy The Men-at-Arms, ending, slain: “The Men-at-Arms are dead. The harness is dented, and worth something.”
- enemy The Men-at-Arms, ending, broke: “The Men-at-Arms withdraw in good order. Nobody paid them for this.”
- enemy The Crossbowmen, line: “Two of them, spanning in turn. One is always loaded.”
- enemy The Crossbowmen, spoils, slain: “Coin, and a crossbow nobody has spanned.”
- enemy The Crossbowmen, ending, slain: “The Crossbowmen are dead. One bow is still spanned.”
- enemy The Crossbowmen, ending, broke: “The Crossbowmen leave the pavises and run.”
- enemy The Black Fletcher, spoils, broken: “He leaves the pavise. It is worth carrying.”
- enemy The Siege-Wright, line: “Paid by the wall. He has started on you while he waits.”
- enemy The Hanged Men, line: “Three sergeants who asked about their pay. Nobody cut them down, so they came down.”
- enemy The Three of Flintpale, line: “Three sergeants asked about the pay. They are still asking.”
- enemy The Captain of the Wall, spoils, slain: “The muster roll of Marrowall, most of it crossed through. No ransom.”
- enemy The Captain Who Ploughs, spoils, slain: “A plough, a sea-chest, and a field with nobody in it. No ransom.”
- enemy Ceolwulf, spoils, slain: “A harness with the Vigil’s badge filed off. No ransom.”
- enemy The Captain of the Chain, spoils, slain: “The key of the chain, and the harbour with it. No ransom.”
- kind of land Garrison, line: “Some king built the wall, and no king has paid for it in three years.”
- kind of land Garrison, a stop: “The Muster Field: Drill: a guard card, or Might”
- kind of land Garrison, a stop: “The Engine Park: A catapult to crew: a stone thrown at whatever bars the way out”
- kind of land Garrison, at parting: “Sharing by lot: The spoil of the breach is shared by lot. Soldiers’ luck.”
- kind of land Fallen hall, line: “The roof fell in. The watch was never stood down.”
- kind of land Fallen hall, at parting: “The watch relieved: He is down. He could be given rest, or relieved of his harness.”
- kind of land Battlefield, line: “It was a barley field before the war. The barley lost as well.”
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
- event A Man with No Company, choice “Tell the garrison where he sits”: “The serjeant pays you from a bag kept for it. They are back with him before dark.”
- event A Singer at the Fire, text: “A man with a small harp, a fire that is not his, and a song about a battle you were at. He has given your side the hill.”
- event A Horse Nobody Rides, line: “A war horse stands in the trampled corn, saddled, with one rein cut. Three men have tried to catch it.”
- event A Horse Nobody Rides, text: “A war horse stands in the trampled corn, saddled, with one rein cut. Three men have tried to catch it. One of them is still lying where it left him.”
- gear Great Sword of War, line: “Too long for a doorway. Fight outside.”
- gear Sergeant’s Halberd, line: “Three tools on one pole, and a use for each.”
- gear Linden Shield, line: “Made to be broken, like a promise at a siege.”
- gear The Standing Wall, line: “The Free Company’s great pavise. Forty years in the line, never once carried backward.”
- gear Deserter’s Boots, line: “Very little wear on the toes. A great deal on the heels.”
- gear War Horn, line: “It says one thing, and says it to everybody.”
- gear The High Crown, line: “Ormund’s. Two kings have gone to war for the chair it goes with. Neither has sent a carpenter.”
- gear The Red Ledger, line: “Every loan of the war is in it. Valosse would like it back before anybody reads the last page.”
- follower The Camp Follower, line: “She has buried two armies and sold the boots of both.”
- follower The Levy Spearman, line: “Forty days’ service owed. This is day two hundred.”
- follower The Raven, line: “It followed an army for the food and stayed for the conversation.”
- follower The Straggler, line: “He fell behind his company on purpose. He says the company fell behind first.”
- trait Shield-Trained, line: “Six weeks of a sergeant hitting your shield until you stopped flinching.”
- service The Sutler, line: “Broth, salve, and all of yesterday’s news.”
- service The Muster Field, line: “A sergeant, a field, and the same six movements until your arms do them alone.”
- service The Muster Field, an offer: “A levy man is spared to you”
- service The Farrier, an offer: “A war horse, its rider not coming back”
- Names only, enemy card: Levy a Fine.


### Free companies, reavers and other armed bands

*Reads as:* Soldiering is a trade (“War is a trade”): a Free Company with a captain, a pay chest, and a great pavise “forty years in the line”. Reavers “came up the river when the garrison stopped being paid”, and their jarl’s hearth-men are “the ones who stayed when the river froze”: so they came by river from a cold side, and a winter kept them. Below them: brigands, footpads, toll-men, the Beggar King’s boys.

**In the game**

- character The Sellsword, line: “Loyal while the purse is heavy.”
- card Half-Sword, flavour: “How the Free Company opens plate: one hand on the grip, one on the blade.”
- card Well-Worn Kit, flavour: “The Free Company buys nothing new. New has not been tried.”
- card Add It Up, flavour: “A sellsword’s arithmetic: nothing, nothing, nothing, and then the bill.”
- card Wait for the Opening, flavour: “The Free Company has waited three years at Ironwall for one.”
- card Let Him Break on It, flavour: “How the Free Company holds Ironwall: the others do the running.”
- card Hamstring, flavour: “The reavers do it to the plough oxen first, so that nobody follows.”
- card Let One Go to Tell It, flavour: “The reavers leave one man alive in each village, to spare themselves the next.”
- card Double Pay, flavour: “The Free Company’s rate for holding what the others ran from.”
- card The Company’s Colours, flavour: “Men will die for a rag on a pole, and the Free Company’s is red.”
- card The Company Stands To, flavour: “Dravent’s Free Company stands to at Ironwall every dawn, paid or not.”
- card Sand in the Eyes, flavour: “Fen Crossing sand is best, the reavers say: it has shell in it.”
- enemy card Push of Pike (The Free Company’s Captain), flavour: “The Free Company learned it guarding silver carts out of Hendreth.”
- enemy card The Company’s Pay Chest (The Free Company’s Captain), flavour: “Three kings owe the Free Company. The captain still pays.”
- enemy card Shield-Storm (The Jarl and His Hearth-Men), flavour: “Thrand’s hearth-men have had two winters on the ice to practise it.”
- enemy The Toll-Men, line: “A chain, three staves, and a toll that has been sold on twice since it was last the king’s.”
- enemy The Toll-Men, ending, slain: “The Toll-Men are dead. The chain lies in the road.”
- enemy The Toll-Men, ending, broke: “The Toll-Men drop the box and run. The road is free today.”
- enemy The Beggar King’s Boys, line: “Five of them. None over twelve.”
- enemy The Beggar King’s Boys, ending, slain: “The Beggar King’s Boys are dead. Somebody will have to tell the Beggar King.”
- enemy The Beggar King’s Boys, ending, broke: “The Beggar King’s Boys scatter. It is very quiet afterwards.”
- enemy The Footpad, line: “A knife and an apology.”
- enemy The Footpad, ending, slain: “The Footpad is dead in the ditch.”
- enemy The Footpad, ending, broke: “The Footpad runs, and will tell it differently.”
- enemy The Footpad, ending, yield: “The Footpad takes half your purse and wishes you a safe road.”
- enemy The Reavers, line: “Sea-king Tavrel promised every crew land. These have come to look at theirs.”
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
- enemy The Captain of the Wall, line: “Unpaid three years. The wall gets a stone for every man killed on it, and he lays them himself.”
- enemy The Captain of the Wall, when it turns: “He stops counting the stones aloud.”
- enemy The Captain of the Wall, ending, slain: “The Captain of the Wall is dead. Somebody else will have to lay his stone.”
- enemy The Captain of the Wall, ending, broke: “The Captain of the Wall opens the chest he kept back, and counts out your share.”
- enemy The Captain Who Ploughs, line: “He landed with forty men and a plough. The field belongs to somebody.”
- enemy The Captain Who Ploughs, when it turns: “He looks at the furrow, and then at you. His crew come up out of the barley.”
- enemy The Captain Who Ploughs, ending, slain: “The Captain Who Ploughs is dead in his own furrow.”
- enemy The Captain Who Ploughs, ending, broke: “The Captain Who Ploughs breaks the loaf in two and gives you the larger half. By dark the ship is gone.”
- enemy The Captain of the Chain, line: “Sigrid has told the crew that the island is theirs. The chain across the harbour is how she means to keep it.”
- enemy The Captain of the Chain, when it turns: “The chain goes up behind you. Nobody is leaving by water.”
- enemy The Captain of the Chain, ending, slain: “The Captain of the Chain is dead. The island is nobody’s again.”
- enemy The Captain of the Chain, ending, broke: “The Captain of the Chain has the chain let down, and pays you to go out under it.”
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

- character The Sergeant, line: “Twenty years of other men’s wars, and a voice to show for it.”
- card Know Your Tools, flavour: “Ten years with the same axe. It has stopped arguing.”
- card Save Your Strength, flavour: “The Marrowall men have gone three years unpaid. They ration everything.”
- card Wait for the Opening, flavour: “The Free Company has waited three years at Ironwall for one.”
- card Still Water, flavour: “Widow Mere has shown no ripple in three years, whatever the wind does.”
- card Hired Spear, flavour: “Three years unpaid by one king or another, and glad of the change.”
- card Vigil, flavour: “Kept by six hundred knights the night before Hoar Field.”
- card Here I Stand, flavour: “Hereward said it at the door of High Hall, two hundred years ago, and meant it.”
- card The Unbroken Word, flavour: “What eight wardens swore to Aldric held for a hundred and forty years.”
- card Good Habits, flavour: “Ten years of being hit on the same knuckle.”
- card The Hunger, flavour: “It was a man once, at Saint Ysmere’s gate, in the famine year.”
- card Let It Break, flavour: “The dam at Wendness held forty years. Then somebody leaned on it.”
- enemy card Called Up, Not Asked (The Levy), flavour: “The Coldmuster levy was called for forty days. This is day two hundred.”
- enemy card Overhand of the Dead (The Revenant Knight), flavour: “Two hundred years at one door, and it has not changed.”
- enemy card Benediction of Bone (The Bone-Saint), flavour: “Hollowness asked her for a blessing for thirty years, and this is it.”
- enemy card Gnaw (The Famine), flavour: “There has not been a full barn north of the Sevar since the famine year.”
- enemy card Empty Bowl (The Famine), flavour: “What Saint Ysmere’s handed out at its gate in the famine year.”
- enemy card The Cinder Banner (The Last Lord), flavour: “Nobody had carried it for thirty years, until it went up at Iron Ring in the spring.”
- enemy card Stone Hand (The Weeping Saint), flavour: “It held out a stone hand in the porch for thirty years while the abbey sold grain.”
- enemy card Lifts the Veil (The Grave-Bride), flavour: “She has worn it since the famine winter, behind a wall.”
- enemy card The Old Trade (The Captain Who Ploughs), flavour: “Forty years a reaver, and one spring a farmer.”
- enemy card Hoar Field (Ceolwulf), flavour: “Six hundred knights stayed on that field. He knows all their names but one.”
- enemy The Weeping Saint, line: “The abbey sold its grain in the famine year. The statue in the porch has wept since that winter.”
- enemy The Sergeant-at-Arms, line: “Twenty years of other men’s mistakes, the first of them at Hoar Field.”
- enemy The Fallen Paladin, line: “Six hundred of the Vigil went to Hoar Field. He walked home, and the light came with him.”
- enemy The Famine, line: “It has walked behind every bad harvest since the famine year, tidying up.”
- enemy The Bone-Saint, line: “Hollowness prayed to her for thirty years to make the earl lie down, and she has got up herself.”
- enemy The Captain of the Wall, line: “Unpaid three years. The wall gets a stone for every man killed on it, and he lays them himself.”
- kind of land Pilgrim road, its gate: “The First Milestone”
- kind of land Old road, line: “Built by an empire nobody remembers, and still the straightest thing for miles.”
- kind of land Old road, a stop: “The Milestone: A name scratched over a name scratched over a name”
- kind of land Old road, a stop: “The Signal Post: A fire laid ready, and nobody to light it”
- kind of land Old road, its way out: “The Last Milestone”
- kind of land Old road, at parting: “Under the milestone: Travellers leave under the last stone what they are tired of carrying.”
- kind of land Garrison, line: “Some king built the wall, and no king has paid for it in three years.”
- kind of land Battlefield, line: “It was a barley field before the war. The barley lost as well.”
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
- event The Journeyman’s Fire, text: “A young smith with a borrowed anvil and three years of road behind him. He shows you his hands before you have asked what he can do.”
- event The Ice Standard, text: “A banner stands upright in a field of old dead, stiff with frost. Six hundred lie round it where they stood. Nobody has taken it down in nineteen years, and nobody has been asked to.”
- gear The Standing Wall, line: “The Free Company’s great pavise. Forty years in the line, never once carried backward.”
- gear Road-Book, line: “The straight roads are older than the Church. Somebody drew them before anybody counted years.”
- follower The Levy Spearman, line: “Forty days’ service owed. This is day two hundred.”
- follower The Gutter Boy, line: “Nine years old, or fourteen. He has never been asked.”
- follower The Journeyman Smith, line: “Three years on the road before the guild calls him master. This is the third.”
- trait Drilled, line: “Twenty years of the same six orders.”
- service The Dew Pond, line: “Clay-lined, older than the sheep. The water is cold enough to count your teeth.”
- service The Charcoal Sled, line: “He has not spoken since Lammas. The fire says what needs saying.”
- Names only, kind of land Old road, a name it can bear: The Legion Road.

**In the catalogue only (not in the build; a store to pick from)**

- enemy The Black Pilgrimage, line: “Ten thousand penitents on the Way of Ashes, walking to a shrine that burned a century ago.”
- kind of place Hermitage, line: “One cell, one man, and thirty years of saying nothing.”
- kind of place The Hollow Court, line: “King Ormund is two hundred years dead. Court is still held, and attendance is not optional.”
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
- relic The Drowned Bell, line: “It rang for forty years under the water, for nobody.”
- relic Indenture, line: “Seven years of a man, on one sheet, cut along a wavy line.”
- follower The Pensioner, line: “Thirty years in the line. He has opinions about your footwork.”
- follower The Charcoal-Burner, line: “He has not spoken since Lammas. Nothing has needed saying.”
- follower The Revenant Knight, line: “He stood two hundred years at a door of King Ormund’s. You told him he could go.”
- quest The Truce-Oath, line: “Two houses, forty years, and nobody left who remembers the pig.”
- quest Carry the Light, line: “Lit at the mother house a hundred years ago. Do not be the one.”
- quest The Justiciar’s Circuit, line: “He rode the circuit forty years and never struck first. Somebody must finish it.”
- quest The Last Assize, line: “The court has not sat in a hundred years. The bench is still warm.”


## Money and work

### Coin, debt and trade

*Reads as:* One money everywhere, called coin; silver, pennies and farthings are spoken of. Debt has its own school of cards (the Red Ledger), its own stone, and collectors who bought the right. Named trades: salt pans, mines with knockers, charcoal, tolls, counting-houses, fairs. Physicians pay for bodies; a witchfinder is paid by the head; a plague cart by the load. Nobody in the content is rich.

**In the game**

- card Pact, flavour: “Made at Chalk Barrow, with the usual lender, on the usual terms.”
- card Blood Price, flavour: “The old law set it at forty shillings for a free man. It has gone up.”
- card The Red Ledger, flavour: “The book is kept at Valosse. Three kings are in it.”
- card Martyr’s Share, flavour: “They charge a penny at Ostrel to see the tree Saint Edran was tied to.”
- card Bide Your Time, flavour: “The King Under the Hill has never called a debt in early.”
- card The Black Ledger, flavour: “The King Under the Hill keeps this one, and the dead are not crossed out of it.”
- card The Crown Under the Hill, flavour: “He lends his gold to anyone. The crown he never lent.”
- enemy card Push of Pike (The Free Company’s Captain), flavour: “The Free Company learned it guarding silver carts out of Hendreth.”
- enemy card By the Head (The Slaver and His Crew), flavour: “You are worth more whole.”
- enemy card By the Head (The Slaver and His Crew), flavour: “Ketil’s price on the quay at Ormness, for anyone nobody has ransomed.”
- enemy card The Verger’s Rod, flavour: “Oak, with a silver cap. It keeps order in the nave.”
- enemy card Mattock, flavour: “He bought it with silver that was somebody’s chalice.”
- enemy card The Debt Is Called (Hildeth of the Bleak Sisters), flavour: “They do not move. Something comes all the same.”
- enemy The Thief-Taker, line: “He takes thieves for three courts, paid on delivery. The warrants do not say alive.”
- enemy The Thief-Taker, spoils, broken: “He does not break. He is paid on delivery.”
- enemy The Resurrection Men, line: “The physicians of Valosse pay by the body and are not particular about the date.”
- enemy The Plague Cart, line: “Two carters, paid by the load, in a town whose council says there is no plague.”
- enemy The Creditor, line: “The King Under the Hill wants his gold, and it need not be you who borrowed it.”
- enemy The Creditor, when it turns: “It opens the older book.”
- enemy The Creditor, ending, slain: “The ledger closes, and nobody is left holding it. For a while, the page with your name is blank.”
- enemy The Charcoal-Burner, line: “He sits up nine nights with a fire. He can sit up with you.”
- enemy The Free Company’s Captain, spoils, broken: “The pay chest. One of them will follow you, for wages.”
- enemy The Choir Below, line: “They dug the silver out from under Saint Hild’s. The abbey sank at matins, which is still sung.”
- enemy The Barrow-King, spoils, slain: “The Pale Crown, if the crown is why you came. Grave silver.”
- enemy The Sin-Eater, line: “In Hendreth no priest will bury anybody. He eats the bread off the corpse, for a penny.”
- enemy The Sin-Eater, spoils, slain: “A bag of pennies, each one taken off a corpse.”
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
- event The Lender’s Table, line: “A table in the street, a ledger, a scale. The man behind it lends. The man behind him collects.”
- event The Lender’s Table, text: “A table in the street, a ledger, a scale. The man behind it lends. The man behind him collects. Both of them have already looked at your boots.”
- event The Lender’s Table, choice “Walk past the table”: “The lender does not look up. The other one does.”
- event Fever in the Street, choice “Help him with the cart”: “The parish pays by the load. You do not ask what the cough is that you take away with you.”
- event The Pedlar’s Cart, line: “A cart with a broken wheel, and a man sitting on the shaft as if he had chosen the spot.”
- event The Keeper’s Seal, choice “Take the strongbox”: “It is mostly clipped pennies. He watches you count them.”
- gear Traveller’s Cloak, line: “Wool, grease, and the smell of every inn since.”
- gear Pilgrim’s Weeds, line: “Grey wool and a tin shell. Stops nothing but questions.”
- gear Brass Signet, line: “Some merchant’s. It still gets you served ahead of the queue.”
- gear The Lender’s Coin, line: “From the mound at Chalk Barrow. The debt does not end when the borrower does.”
- gear The Red Ledger, line: “Every loan of the war is in it. Valosse would like it back before anybody reads the last page.”
- follower The Pedlar, line: “Ribbons, needles, and a saint’s tooth, if you are the sort who asks.”
- follower The Journeyman Smith, line: “Three years on the road before the guild calls him master. This is the third.”
- follower The Catchpole, line: “Paid on delivery. He has never asked what happens after delivery.”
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

- card The Standard Still Stands, flavour: “The Vigil’s banner still stands on Hoar Field, frozen upright.”
- card I Know How This Ends, flavour: “Jorent said so in the first year of the war, and lent to all three kings.”
- card The Thirteenth Hour, flavour: “The bell at Candlestow struck thirteen. People got up and dressed.”
- enemy card Lifts the Veil (The Grave-Bride), flavour: “She has worn it since the famine winter, behind a wall.”
- enemy card Frozen Grip, flavour: “The hand does not close. It does not need to.”
- enemy card The Count Is Short (The Keeper of the Fingers), flavour: “Hazel Priory counts the saint’s fingers every feast. A count can come out right if it must.”
- enemy The Flagellants, line: “Somebody’s sins spoiled the harvest. They have begun with their own and want company.”
- enemy The Weeping Saint, line: “The abbey sold its grain in the famine year. The statue in the porch has wept since that winter.”
- enemy The Bull at the Stones, line: “Led up for midsummer and tied to the tallest stone. Nobody came to do the rest.”
- enemy The Bull at the Stones, ending, slain: “The Bull at the Stones is dead. Midsummer has been kept after all.”
- enemy The Year King, line: “Crowned at midsummer to be killed at midsummer. He has asked for another year.”
- enemy The Year King, ending, slain: “The Year King is dead, a little late. Somebody will be crowned at midsummer.”
- enemy The Winter Pack, line: “They came south through Snow Gap the winter the fires at Redward went out, and are in no hurry.”
- enemy The Winter Pack, when it turns: “They have tasted you. The circle closes.”
- enemy The Winter Pack, spoils, broken: “Two pelts. The rest will find you again before the snow goes.”
- enemy The Winter Pack, ending, slain: “The Winter Pack is dead. The wood is quiet.”
- enemy The Winter Pack, ending, broke: “What is left of the Winter Pack goes back into the trees.”
- enemy The Famine, line: “It has walked behind every bad harvest since the famine year, tidying up.”
- enemy The Grave-Bride, line: “Eadgyth came to the Winter Minster to marry the earl’s son, and was walled in wearing the dress.”
- enemy The Barrow-King, line: “Earl Cenric had his household walled in with him in the famine winter. They were not asked.”
- enemy The Ice-Bound, line: “He sat down to rest on the Winter Road. He has had his rest.”
- enemy The Ice-Bound, spoils, slain: “What a traveller carried on the Winter Road, frozen into his coat.”
- enemy The Standard-Bearer, spoils, slain: “The standard of the Vigil, frozen to its pole, and whatever a dead knight carries.”
- enemy The Keeper of the Fingers, line: “Hazel Priory counts Saint Velian’s fingers every feast. This year the count was wrong, and it was Brother Tatwine’s year.”
- kind of land Ice road, line: “The water is the road until the thaw, and the thaw is later every year.”
- kind of land Ice road, a stop: “The Sledge Camp: Furs, a winter cloak, gear from across the water”
- kind of land Ice road, a stop: “The Ice-Bound Ship: Frozen in since the first frost, with her crew’s winter stores”
- kind of land Ice road, a stop: “The Frozen Traveller: Sitting up, pack still on, a letter in his hand”
- event The Bone-Fire, line: “They burn what the year has finished with. It is not all bones.”
- event The Long Night, line: “The sun does not come up. Old people say it has happened before.”
- event The Long Night, text: “The sun does not come up. Old people say it has happened before. Cocks crow at nothing. Somebody is ringing a church bell and has been for hours.”
- event A Chained Chest in the Ford, text: “Chained shut, and too heavy to have floated there. Somebody meant to come back for it. The river has other plans by spring.”
- event A Chained Chest in the Ford, choice “Leave it for the river”: “By spring it will be somebody else’s puzzle.”
- event Ice on the Mere, choice “Cross”, said: “Light feet. You pass a pack frozen to the ice, and its owner under it.”
- event The Ice Standard, choice “Search the dead around it”: “Rings, a buckle, a purse frozen shut. The banner does not turn to watch you.”
- gear Straw Crown, line: “The harvest king wears it for a day. Then the harvest is brought in.”
- service The Sledge Camp, line: “Furs, a winter cloak, and things from across the water that nobody here can name.”
- service The Charcoal Sled, line: “He has not spoken since Lammas. The fire says what needs saying.”
- Names only, kind of land Ice road, a name it can bear: The Winter Road; The Frozen Sound.

**In the catalogue only (not in the build; a store to pick from)**

- kind of place The Dead Men’s Fair, line: “One night a year, on the ice below the Winter Minster, the dead sell what they died with.”
- state of a place A feast day, line: “Bells since dawn, and the watch drunk by noon.”
- state of a place A hard winter, line: “The wells are iron. The crows have stopped bothering to fly.”
- state of a place Harvest home, line: “The one week of the year when there is enough.”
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
| The Bailiff’s Men | 1 | They have a warrant from a court that sells them. One of them can nearly read it. |
| The Beggar King’s Boys | 1 | Five of them. None over twelve. |
| The Boar | 1 | It was rooting for acorns. You are standing on them. |
| The Bull at the Stones | 1 | Led up for midsummer and tied to the tallest stone. Nobody came to do the rest. |
| The Carrion Birds | 1 | They have eaten well since Hoar Field, and are not particular about the order of things. |
| The Charcoal-Burner | 1 | He sits up nine nights with a fire. He can sit up with you. |
| The Cutpurse and Her Brother | 1 | He apologises for bumping into you. She is already gone. |
| The Drowned Man | 1 | The fen gives back what it is given, in the end. |
| The Drunk Knight | 1 | He lost his lord at the ford and his horse at dice. |
| The Fair’s Champion | 1 | Undefeated, the banner says. The banner is new. |
| The False Pilgrim | 1 | The cockle shell is real. He took it off a pilgrim. |
| The Fevered Man | 1 | Marvane shut its gate on the land side. He was on the wrong side of it. |
| The Footpad | 1 | A knife and an apology. |
| The Hedge-Witch | 1 | She was here before the hedge. |
| The Leper | 1 | He rings the bell so that you can keep away. Most do. |
| The Levy | 1 | Called up for forty days, some time last year. |
| The Lost Soldier | 1 | Old King Sigeric set him here to hold the road, and was killed at the ford that day. |
| The Poacher | 1 | The forest is the lord’s. The bow is his. |
| The Relic-Thief | 1 | He believes in Saint Velian, and more in what Hazel Priory will pay for a finger of him. |
| The Resurrection Men | 1 | The physicians of Valosse pay by the body and are not particular about the date. |
| The Road Preacher | 1 | The end is coming. He would like it noted that he said so first. |
| The Starved Deserter | 1 | He ran from the war, and then from the war’s rations. |
| The Thresher | 1 | There is nothing left to thresh. He has kept his hand in. |
| The Toll-Men | 1 | A chain, three staves, and a toll that has been sold on twice since it was last the king’s. |
| The Wildman | 1 | Somebody’s son once. The wood has him now. |
| Ceolwulf | 2 | The one knight of the Vigil who walked home. He has not said how. |
| Hildeth of the Bleak Sisters | 2 | The Sisters were women once. She has been asked to make up the number. |
| The Acolytes | 2 | Five hoods, five candles. One of them is somebody’s daughter. |
| The Barrow-Wight | 2 | One of the eleven kings Aldric beat. It was buried standing, and still expects tribute. |
| The Black Fletcher | 2 | He has never needed to be near anybody to earn his pay. |
| The Canon’s Man | 2 | Canon Ulvan asks everything twice. So does the man he sends. |
| The Captain Who Ploughs | 2 | He landed with forty men and a plough. The field belongs to somebody. |
| The Child on the Road | 2 | Alone, crying, and a long way from any house. |
| The Confessor | 2 | He will hear what you are afraid of. Then it is his. |
| The Crossbowmen | 2 | Two of them, spanning in turn. One is always loaded. |
| The Deacon and His Choir | 2 | He buried the dead of Cross Mead for the Bishop, until he decided they were meant to rise. |
| The Duellist | 2 | She has killed four men at Ormbrook over who goes first through a door. |
| The Fen Lights | 2 | Follow me, they say, in the voice of whoever you last buried. |
| The Ferryman | 2 | He has rowed Yew Sound since before there was a bishop, and he remembers every fare. |
| The Flagellants | 2 | Somebody’s sins spoiled the harvest. They have begun with their own and want company. |
| The Grey Sister | 2 | She nursed for the Grey Sisters of Thessane until she saw how much quicker it could be. |
| The Halberdiers | 2 | They know three movements. Nobody has needed the fourth. |
| The Hanged Men | 2 | Three sergeants who asked about their pay. Nobody cut them down, so they came down. |
| The Hedge Knight | 2 | The war took his land and left him a horse, a harness, and no reason to be civil. |
| The Ice-Bound | 2 | He sat down to rest on the Winter Road. He has had his rest. |
| The Keeper of the Fingers | 2 | Hazel Priory counts Saint Velian’s fingers every feast. This year the count was wrong, and it was Brother Tatwine’s year. |
| The Kinsman | 2 | You would not know the face. He knows yours. |
| The Knife-Man | 2 | Small, quiet, and standing closer than he was. |
| The Knocker | 2 | At Stormsump and at Scarlode it taps before a fall, once for every man who will be under it. |
| The Lampreys | 2 | Blind, and as long as your arm. The flooded levels are full of them. |
| The Lord’s Champion | 2 | He fights for King Tavian’s claim, in any yard, against anybody who doubts it. |
| The Mad Hermit | 2 | He has been arguing with something for eleven years. He is losing. |
| The Men-at-Arms | 2 | Paid, fed, armoured, and bored: there are not many left of whom all four are true. |
| The Pit’s Favourite | 2 | In a bad year the ox was sold, and he pulled the plough himself until the pit paid better. |
| The Plague Cart | 2 | Two carters, paid by the load, in a town whose council says there is no plague. |
| The Reavers | 2 | Sea-king Tavrel promised every crew land. These have come to look at theirs. |
| The Reeve’s Champion | 2 | Trial by combat is still law in all eight realms, and every town keeps a man for it. |
| The Sergeant-at-Arms | 2 | Twenty years of other men’s mistakes, the first of them at Hoar Field. |
| The Siege-Wright | 2 | Paid by the wall. He has started on you while he waits. |
| The Sin-Eater | 2 | In Hendreth no priest will bury anybody. He eats the bread off the corpse, for a penny. |
| The Summoner | 2 | He writes down what you do to him. The court reads it back. |
| The Tax Farmer and His Guard | 2 | He bought four years of the king’s tolls. This is the fourth, and he is short. |
| The Wych Elm of Kerrock | 2 | It has dropped a limb on four reeves. Kerrock has stopped appointing them. |
| The Barrow-King | 3 | Earl Cenric had his household walled in with him in the famine winter. They were not asked. |
| The Bell Under the Ice | 3 | A minster went through the ice with its ringers. One of them is still at the rope. |
| The Captain of the Chain | 3 | Sigrid has told the crew that the island is theirs. The chain across the harbour is how she means to keep it. |
| The Captain of the Wall | 3 | Unpaid three years. The wall gets a stone for every man killed on it, and he lays them himself. |
| The Champion of the Lists | 3 | Ordgar of Ormbrook has won forty tourneys and lost one, and he blames the horse. |
| The Creditor | 3 | The King Under the Hill wants his gold, and it need not be you who borrowed it. |
| The Fallen Paladin | 3 | Six hundred of the Vigil went to Hoar Field. He walked home, and the light came with him. |
| The Flayed Prior | 3 | Prior Thelan flogged his thirty monks until there were none left, and then he went on. |
| The Free Company’s Captain | 3 | Three kings hired him to hold Ironwall. He has written to all of them about the money. |
| The Grave-Bride | 3 | Eadgyth came to the Winter Minster to marry the earl’s son, and was walled in wearing the dress. |
| The Hart | 3 | The verderers of three reigns have each killed it once. |
| The Headsman | 3 | He is paid by the stroke, and Dorvel has asked why it takes him three. |
| The Hierophant | 3 | He was a canon at Thessane, and had the key to the wrong cupboard. |
| The Host | 3 | Every window of his house on Fallow Moor is lit, and nobody local has been in it twice. |
| The Inquisitor’s Mute | 3 | The Inquisition’s prisoners go down the Iron Adit in the morning. He works the winch. |
| The Jarl and His Hearth-Men | 3 | He took eleven ships up the Arn for one summer. That was two winters ago. |
| The Night Mother | 3 | Every village in the Dry Stones has a story about her. They do not agree, and all are true. |
| The Oath-Breaker | 3 | Valgar swore to the Earl to keep the gate of Meldar shut, and to the town to open it. |
| The One Who Wears Your Face | 3 | It came out of the Sedge Levels in your coat, and at Thorness they gave it your room. |
| The Pale Saint | 3 | Two abbeys claim the body of Saint Velian. He has got up in one of them. |
| The Rat King | 3 | Thirty rats grown together at the tails. It has learned to walk one way. |
| The Revenant Knight | 3 | King Ormund set a knight at each of his three doors, and died without relieving them. |
| The Standard-Bearer | 3 | One of the Vigil’s dead will not change sides. He has killed the same three men every night for nineteen years. |
| The Thief-Taker | 3 | He takes thieves for three courts, paid on delivery. The warrants do not say alive. |
| The Thing in the Weir | 3 | The eel-men stopped clearing that weir the year the baskets came up full of hair. |
| The Three of Flintpale | 3 | Three sergeants asked about the pay. They are still asking. |
| The Winter Pack | 3 | They came south through Snow Gap the winter the fires at Redward went out, and are in no hurry. |
| The Witchfinder | 3 | He hanged three at Kedrene and charged the parish for four. |
| The Year King | 3 | Crowned at midsummer to be killed at midsummer. He has asked for another year. |
| Wulfrun of the Low Gate | 3 | Marrowall has never fallen. She has not been asked how. |
| The Ashen Host | 4 | Meldar burned with its gates barred. They have seen that somebody lives there now. |
| The Bone-Saint | 4 | Hollowness prayed to her for thirty years to make the earl lie down, and she has got up herself. |
| The Choir Below | 4 | They dug the silver out from under Saint Hild’s. The abbey sank at matins, which is still sung. |
| The Famine | 4 | It has walked behind every bad harvest since the famine year, tidying up. |
| The Hollow King | 4 | Ormund was the last high king. The crown is still on, and there is nothing under it. |
| The Last Lord | 4 | Earl Waltheof holds the Cinder Barrows, a county of ash, and holds it well. |
| The Pale Rider | 4 | Not Death. One of the ones who ride ahead, and he was last seen asking the way to Arnbridge. |
| The Weeping Saint | 4 | The abbey sold its grain in the famine year. The statue in the porch has wept since that winter. |

In the catalogue only (15): The Thing in the Fen (“The peat of the Sedge Levels keeps everything, and it has kept this one since before Aldric.”); The Black Pilgrimage (“Ten thousand penitents on the Way of Ashes, walking to a shrine that burned a century ago.”); Your Own Dead (“Whoever walked this road before you was not buried. You know the walk, and the sword.”); The Slaver and His Crew (“Ketil buys the prisoners nobody will ransom, and pays for them on the quay at Ormness.”); The Toll-Breaker (“Penda has the far end of Coldwater Bridge, where there is no toll, and collects it.”); The Gaoler (“He keeps the cells under Bascor, and every key on his ring fits something better left shut.”); The Inquisitor (“Canon Ulvan of Thessane only asks questions, and asks each of them twice.”); The Verderer (“Edmer knows every deer in Hazel Chase by sight, and now he knows you.”); The Bog-Witch (“Tola of Heronhithe does not curse. She puts things where they sink, for one family or another.”); The Beggar King (“Othen the Lame takes a tenth of every bowl in Morvar and has never held one.”); The Wrecked Crew (“The crew of the Good Hope, aground off Arness by a false light, and looking at your lamp.”); The Outlaw Chief (“Varnek was a captain at Stoneward until he walked out with the gate money and sixty men.”); The Plague Doctor (“The Council pays Master Aubent by the day to say there is no plague in Marvane.”); The Townsmen (“Decent people, with torches, in a year when every town has somebody to blame.”); The Assassin (“Melisent of Corsane is paid in advance, by aldermen, and has never had a complaint.”).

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
- gear Bailiff’s Tipstaff: “The crown on the end is brass. It still counts.”
- gear The Headsman’s Axe: “The Headsman of Dorvel’s. It was never meant for anyone who could move.”
- gear Leper’s Clapper: “Three boards on a cord. The road empties ahead of it.”
- gear Regicide’s Dirk: “It has only ever been used once. Once was a great deal.”
- gear Fowler’s Net: “Made for geese. Geese are stronger than they look.”
- gear The Raven Banner: “Lost with Earl Hargund at Sable Lea. The march would give a great deal to have it back, and has nothing to give.”
- gear Traveller’s Cloak: “Wool, grease, and the smell of every inn since.”
- gear Pilgrim’s Weeds: “Grey wool and a tin shell. Stops nothing but questions.”
- gear Drowned Man’s Mail: “It has never dried. It will not start now.”
- gear Thelan’s Shirt: “The Flayed Prior of Grim Priory wore it on his bare back, straight after the whip.”
- gear The Restless Boots: “Cut from the last man of the Black Pilgrimage, on the Way of Ashes. He was still walking.”
- gear Saint’s Finger: “There are eleven of Saint Velian’s fingers in the See alone. All genuine.”
- gear The Lender’s Coin: “From the mound at Chalk Barrow. The debt does not end when the borrower does.”
- gear The High Crown: “Ormund’s. Two kings have gone to war for the chair it goes with. Neither has sent a carpenter.”
- gear Courier’s Satchel: “Oiled leather, and a seal nobody has dared to break yet.”
- gear The Red Ledger: “Every loan of the war is in it. Valosse would like it back before anybody reads the last page.”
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
- follower The Pack Mule: “It has carried three masters to market and one to the churchyard, at the same pace.”
- follower The Gutter Boy: “Nine years old, or fourteen. He has never been asked.”
- follower The Sexton: “He knows where everyone is. It is a small parish, underneath.”
- follower The Alewife: “She has thrown out bigger men than you, and she watered their beer first.”
- follower The Runaway Novice: “She left the abbey over the wall. She kept the psalter.”
- follower The Raven: “It followed an army for the food and stayed for the conversation.”
- follower The Poacher’s Daughter: “She can put an arrow through a wedding ring. She was asked not to.”
- follower The Pedlar: “Ribbons, needles, and a saint’s tooth, if you are the sort who asks.”
- follower The Journeyman Smith: “Three years on the road before the guild calls him master. This is the third.”
- follower The Straggler: “He fell behind his company on purpose. He says the company fell behind first.”
- follower The Plague Doctor: “The beak is stuffed with herbs. So, he believes, is the problem.”
- follower The Gleeman: “He is making a song about you. You were not consulted on the tune.”
- follower The Moneylender’s Bruiser: “He is here to see that nothing happens to you. Until it is paid.”
- follower The Poor Knight: “No land, one horse, and a name he insists on in full.”
- follower The Destrier: “Bred to run at spears. Nobody has asked what it thinks of that.”
- follower The Cunning Woman: “She came out of the fen for you. She has not said why.”
- follower The Catchpole: “Paid on delivery. He has never asked what happens after delivery.”
- follower The Quiet Woman: “You hired her in a crowd and could not afterwards describe her.”
- follower The Hostage: “Somebody’s second son, in good boots. His house pays on delivery, and the realm knows who has him.”
- follower The Abbess of Saint Hild’s: “Her house went down a mine at matins, with the choir in it. She was away that morning.”
- follower The Hungry Child: “It was sitting at the gate of Saint Ysmere’s. It has not grown since, or stopped eating.”
- follower The Pale Horse: “It asked nobody the way to Arnbridge. It knew.”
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
- trait The Hood: “Nobody has ever asked him to take it off.”
- trait The Sight: “She has watched this before, from further off.”
- trait Drilled: “Twenty years of the same six orders.”
- trait Scarred: “This? This is not the worst one.”

### Names a land can bear (the content’s own place names)

Each kind of land carries ten names in the game data. The map does not use them (it deals its own, below), so these two stocks of place names stand side by side. Names in the first stock that hold a saint, a king or a claim about the past are facts the lore must either use or drop.

- **Market town** (“Everything is for sale, and some of it is real.”): Coldbury, Ravorn, Wolfmarket, Dunbury, Greygate, Ashbury, Kettlemere, Stonemarket, Corsane, Elderbury. Gate: The Gate. Way out: The Way Out.
- **Pilgrim road** (“Everyone on it will be forgiven. Most are robbed first.”): The Way of Saint Orran, The Barefoot Road, Hild’s Mile, The Long Penance, The Road of Crutches, Saint Wend’s Way, The Shriving Road, The Candle Road, The Way of Ashes, Martyrs’ Walk. Gate: The First Milestone. Way out: The Shrine Steps.
- **Old road** (“Built by an empire nobody remembers, and still the straightest thing for miles.”): The Legion Road, The King’s Old Road, The Paved Way, Dead Men’s Mile, The Stone Street, The Long Straight, The Elder Way, The Salt Road, Carters’ Bane, The Grey Street. Gate: The Paved Mile. Way out: The Last Milestone.
- **Standing stones** (“Nobody knows who raised them. Everybody knows not to count them.”): The Nine Sisters, The Crone’s Teeth, The Dancers, Harrow Ring, The Thirteen, The Wedding Party, Rookstones, The Hag’s Table, The Counting Stones, The Silent Men. Gate: The Outer Ditch. Way out: The Centre.
- **Heath** (“Nothing taller than a sheep for a day’s walk in any direction.”): Harrow Heath, Crowdown, The Long Common, Witherdown, Furzeholm, Dun Heath, Gorse Common, Yarrow Down, Rookdown, Bitter Heath. Gate: The Heath Road. Way out: The Far Stone.
- **Ferry** (“A rope, a flat boat, and a man who does not take coin.”): The Grey Ferry, Widow’s Crossing, The Chain Ferry at Dun, Sorrow Water Ferry, The Last Penny, Eelpool Ferry, The Slow Boat, Black Water Crossing, The Rope Ferry, Mirewater Ferry. Gate: The Near Landing. Way out: The Far Landing.
- **Garrison** (“Some king built the wall, and no king has paid for it in three years.”): Marchgarth, Coldmuster, Ironpale, The Long Pale, Spearhold, Wardstone, Mustergate, Harrowmarch, Greymuster, Stakewall. Gate: The Picket. Way out: The Breach in the Wall.
- **Fallen hall** (“The roof fell in. The watch was never stood down.”): Harrowhall, The Hall at Dun Wend, Roofless Carrow, Greymantle Hall, The Hall of the Last Watch, Thornhall, Aldric’s Seat, Witherhall, The Empty Dais. Gate: The Porch. Way out: The Dais.
- **Battlefield** (“It was a barley field before the war. The barley lost as well.”): Harrowfield, The Red Furlong, Crow’s Table, Sorrowfield, The Field of Rooks, Wend Bridge Field, Ravenmead, The Lost Morning, Bitterfield, Carrion Lea. Gate: The Field’s Edge. Way out: The Hill of the Standard.
- **Mine** (“The silver ran out. The digging did not.”): Greyseam, The Widow Lode, Ironsump, Harrow Delf, The King’s Silver, Deep Kettle, Coldlode, The Black Adit, Marrow Delf, Rustgrove. Gate: The Adit. Way out: The Way Up.
- **Ice road** (“The water is the road until the thaw, and the thaw is later every year.”): The Winter Road, The White Crossing, Hild’s Ice, The Frozen Sound, The Long White, Coldwater Road, The Glass Mile, The Grey Ice, Marrowfrost Road, The Silent Crossing. Gate: The Shore Ice. Way out: The Far Shore.
- **Catacomb** (“Six hundred years of the faithful, shelved, and not all of them resting.”): The Long Sleep, Saint Orran’s Undercroft, The Bone Streets, The Low Minster, The Hundred Thousand, Marrowgate Vaults, The Quiet Parish, The Under-Close, Hild’s Galleries. Gate: The Charnel Door. Way out: The Saint’s Chamber.

### The map: realms, rulers, lands and their named sites

**The Kingdom of Sevar** · King Tavian II · faction crown · capital Dorvel (127)

- the Varsk Delfs (land 6, mine, hills): seat Stormsump (56); Fallowcroft (46, village)
- the Sedge Levels (land 8, ferry, marsh): seat Heronhithe (36); Elderhithe (32, village), Thorness (50, village)
- the Vale of Dorvel (land 14, market town, plain): seat Bascor (132); Dravar (105, village), Dorvel (127, city), Rustel (133, village)
- Morvar Hundred (land 16, market town, forest): seat Tirel Keep (60); Bram Crossing (35, ferry), Sirmel (44, village), Witherden (61, village), Morvar (68, city), Aldrictor (69, village), Ardel (93, village)
- Ormbrook Fields (land 23, market town, forest): seat Brevor (39); Gallham (30, village), Ormbrook (38, city), Nemar (55, village)
- Yarth Heath (land 24, heath, plain): seat Hostar Lodge (74); Arnbridge (70, town), Larkham (73, village), Ormby (94, village)
- Red Abbeylands (land 31, pilgrim road, plain): seat Saint Ysmere’s (107); Kettlethorpe (87, village), Lucor (108, town), Oldhithe (128, village), Tibar (140, town)
- the Bleak Sisters (land 33, standing stones, waste): seat Chalk Barrow (177); Keth (193, village)
- the Rust Street (land 35, old road, waste): seat Ulmor Toll (116); Murel (98, town), Tolmar (115, town)
- the Marrowall March (land 36, garrison, plain): seat Marrowall (47); Hoar Crossing (9, pass), the Carrow Boat (14, ferry), Hartcombe (40, village), Wendhaven (51, town), Lumar (71, village)
- the Nonar Straight (land 38, old road, forest): seat the Boar Mile-fort (45); Ormel (33, village), Orranstead (37, town), Tessel (62, village)
- Fallow Moor (land 40, heath, plain): seat Pandrel Lodge (149); Hartden (126, village), Gallowick (131, village), Weirstow (150, town), Dunton (160, village)
- Saint Edran’s Way (land 41, pilgrim road, plain): seat Grim Priory (205); Venard (178, town), Orranden (194, village), Malvor (204, village), Ostrel (206, town)
- Saint Velian’s Way (land 51, pilgrim road, heath): seat Saint Sidran’s (148); Larkwell (138, town), Tallowby (139, village)
- Dry Common (land 53, heath, heath): seat Narbor Steading (106)
- Calsen Way (land 55, pilgrim road, heath): seat Kiteminster (99); Candlestow (95, town), Sableham (104, village)
- the Dry Stones (land 76, standing stones, heath): seat the Slate Circle (75); Hildcote (54, village), Dunmar (76, town), Skalm (86, village)

**The League of Valosse** · the Council of Valosse · faction league · capital Valosse (143)

- Marvane Hundred (land 19, market town, forest): seat Carvosse Castle (195); Arnthorpe (180, village), Monosse (200, village), Marvane (201, city)
- the Valosse Shire (land 20, market town, forest): seat Belesse Keep (135); Pontane (134, village), Valosse (143, city), Tesent (144, village)
- the Fern Mile (land 27, old road, forest): seat Stavane Tower (161); Wolfton (170, village)
- the Old Oak Road (land 43, old road, forest): seat Pelvent (78); Rosvent (52, village), Lucrane (57, town), Cambrosse (77, village)
- the Old Fern Road (land 44, old road, forest): seat Durosse Toll (155); Gildesse (151, village), Narvent (163, town), Quillane (164, village), Limane (179, village)
- Sable Mead (land 50, battlefield, hills): seat Mauresse (117); Vauclent (109, village), Loresse (123, town)
- the Tertane Straight (land 52, old road, forest): seat the Yew Mile-fort (227); Esclane (216, village), Aldricport (222, village), Corsane (230, town), Aldricwell (251, town), Marrow Crossing (259, ferry)
- Isarne Fields (land 79, market town, forest): seat Juvane Castle (174); Fontesse (162, village), Embresse (185, village), Isarne (187, town)

**The Varsk March** · Countess Kelda · faction march · capital Ravorn (42)

- the Ravorn Liberty (land 21, market town, forest): seat Ysgar (28); Rime Gate (24, pass), Uldar (31, village), Oldby (34, village), Ravorn (42, city)
- Sable Lea (land 25, battlefield, plain): seat Stenorn Camp (26); Meldar (27, town), Scarfell (29, village), Kestrek (43, village)
- the Way of Saint Orran (land 29, pilgrim road, plain): seat Candle Abbey (66); Orranton (49, town), Marrowthorpe (53, village), Wendwick (67, village), Fendrek (82, village), Torrek (83, town)
- the Stoneward Pale (land 42, garrison, heath): seat Stoneward (121); Nordask (102, town), Eskar (122, village)
- the Septar Street (land 58, old road, forest): seat Volsk Toll (20); Askorn (25, town)
- the Hawk Mile (land 59, old road, forest): seat the Flint Mile-fort (65); Harrowcote (59, village), Durnask (64, town), Skerr (91, village), Urgar (103, village)
- North Wardlands (land 60, garrison, snow): seat Coldmuster (11); Hildness (10, town)
- Whin Down (land 69, heath, heath): seat Orask Steading (97); Crossby (84, village), Sevar Ferry (85, ferry), Aldricote (92, village)
- the Redward March (land 70, garrison, snow): seat Redward (22)

**The Realm of Aldricmark** · King Sigeric the Younger · faction crown · capital Brackmouth (240)

- the Vesmar Liberty (land 17, market town, plain): seat Hunfrith Castle (225); Thistleden (214, village), Vesmar (221, city), Blackwick (233, village), Elderden (234, village)
- the Vale of Brackmouth (land 22, market town, plain): seat Broomhold (247); Widowick (237, village), Brackmouth (240, city), Gorsecombe (250, village), Longhaven (256, village)
- Saint Cuthred’s Mile (land 30, pilgrim road, plain): seat Sableminster (242); Halecote (232, village), Dunstaithe (238, village), Varenth (241, town), Harrowness (243, town), Arness (248, village)
- the Way of Ashes (land 39, pilgrim road, plain): seat Eagle Priory (246); Bramstead (255, town), Elderwick (260, village)
- Hazel Chase (land 45, heath, forest): seat Gall Steading (254); Sableby (262, village)
- the Cross Marches (land 48, garrison, hills): seat Cragmarch (210); Ashstow (209, town), Halethorpe (220, village)
- Salt Causeway (land 56, old road, waste): seat Bone Tower (213); Coldwater Bridge (192, bridge), Vindar (199, town)
- Cinder Barrows (land 74, standing stones, waste): seat Iron Ring (236)
- the Old Boar Road (land 75, old road, forest): seat Eadwulf Tower (252); Wendbury (245, town), Bramton (253, village), Candleton (258, village)
- the Cragpale Watch (land 77, garrison, hills): seat Cragpale (184)

**The Kingdom of Hendreth** · King Carveth the Silent · faction crown · capital Orrangate (176)

- the Hild Seams (land 5, mine, hills): seat Cragseam (147); Menock (153, village)
- the Orrangate Shire (land 15, market town, plain): seat Meldreck (172); Dolreth (167, village), Ruthern (168, village), Orrangate (176, city), Rosmeth (188, village), Hildstaithe (189, village)
- Kelvern Hundred (land 26, market town, forest): seat Halreck Keep (224); Rinnock (203, village), Kelvern (218, town), Eelden (219, village), Raven Stair (228, pass), Carrowthorpe (231, village)
- the Fallow Furlongs (land 28, battlefield, plain): seat Porthoss (171); Thornton (156, village), Lannoss (157, village), Marrowick (165, village), Bittermill (175, town), Ormden (186, village)
- the Wych Hursts (land 34, heath, forest): seat Pendrock Tower (207); Bennoch (202, village), Nanreth (211, village), Kerrock (217, village), Wendness (223, village)
- Hale Causeway (land 37, old road, plain): seat Kervoss (197); Hildbury (181, town), Cudreth (196, village), Tegreth (208, village), Tolgoss (212, town)
- the Lych Mile (land 54, old road, hills): seat Ulvoss (183); Melloss (173, village), Carrowton (182, village), Bosvern (190, town), Lych Gate (198, pass)
- the Field of Weir (land 66, battlefield, hills): seat the Tarn Standard (146); Lych Stair (125, pass), Ludock (152, village), Lostreth (166, village)

**The See of Thessane** · Prince-Bishop Domran · faction church · capital Thessane (100)

- the Fallow Hills (land 4, mine, hills): seat the Iron Adit (141)
- Yew Sound (land 9, ferry, forest): seat Emene Staithe (23); Yeld Ferry (41, ferry)
- Thessane Fields (land 18, market town, plain): seat Patmene (111); Laodis (96, village), Thessane (100, city), Ourn Bridge (112, bridge), Aurelis (120, village), Averan (124, village)
- the Widow Glebe (land 47, pilgrim road, plain): seat Clemere Abbey (101); Ephane (81, town), Zenore (89, village), Crowport (90, village), Cyprene (113, village), Brisane (114, village)
- the Flintpale Watch (land 49, garrison, hills): seat Flintpale (145); Fallowton (129, village), Galatene (142, town)
- Saint Velian’s Mile (land 57, pilgrim road, forest): seat Hazel Priory (63); Lystrene (48, town), Smyrane (58, village), Ombrine (72, village), Kedrene (80, town)
- Cross Mead (land 72, battlefield, hills): seat Slate Camp (119); Carrowham (88, village), Gallowcombe (110, village), Old Gap (118, pass)

**The Barrow Realm** · the Barrow King · faction dead · capital the Winter Minster (0)

- Frost Hollows (land 0, catacomb, snow): seat the Winter Minster (0); the White Ice (1, pass)
- the Bracken Lows (land 2, catacomb, forest): seat Stag Undercroft (19)
- Hild’s Ice (land 61, ice road, snow): seat Hoar Holdfast (4)
- Hoar Field (land 63, battlefield, snow): seat the Ice Standard (16)
- the Boar Street (land 64, old road, forest): seat Boarwatch (15); Hollowness (13, town)
- the Winter Road (land 68, ice road, snow): seat North Watch (8)

**The Reaver Coast** · Sea-king Tavrel · faction reavers · capital the Wych Chain (226)

- the Briar Shore (land 10, ferry, forest): seat the Wych Chain (226); Fen Crossing (215, ferry), Garvik (229, village)
- Skeld Frith (land 46, heath, forest): seat Brodd Lodge (239); Ormness (235, town), Skarde (244, village), Kolgrim (249, village)

**Lands that belong to nobody**

- the Cold Graves (land 1, catacomb, snow): seat Frostgate Vaults (6)
- Cross Fell (land 3, mine, hills): seat Scarlode (154); Hild Stair (158, pass)
- the Ash Reaches (land 7, ferry, plain): seat Eel Landing (270); Wolfham (265, village), the Mourn Boat (267, ferry), Marrowstaithe (268, village), Holl Ferry (271, ferry)
- the Grim Wolds (land 11, fallen hall, hills): seat High Hall (136); Stag Stair (159, pass)
- the Briar Weald (land 12, fallen hall, forest): seat the Briar Hall (79)
- Thorn Edge (land 13, fallen hall, hills): seat Slatehall (130)
- Hawk Forest (land 32, heath, forest): seat Holl Steading (264); Ganth (257, village), Gallport (261, village), Naur (263, village), Redham (266, town), Alderton (269, village)
- the Glass Mile (land 62, ice road, snow): seat the Rime Hearth (7)
- the Hoar Floes (land 65, ice road, snow): seat Snow Watch (18); Snow Gap (21, pass)
- Cinder Causeway (land 67, old road, waste): seat the Chalk Mile-fort (137)
- the Ironwall March (land 71, garrison, hills): seat Ironwall (191)
- the Widow Teeth (land 73, standing stones, hills): seat the Scar Stones (169)
- the North Sisters (land 78, standing stones, snow): seat North Ring (17)
- the Stonebourne Ice (land 80, ice road, snow): seat Winter Holdfast (5); Ice Crossing (2, pass), Rime Crossing (3, pass)
- the Arn Ice (land 81, ice road, snow): seat the Frost Hearth (12)

Rivers: the Sevar, the Kuld, the Nesk, the Wolfbourne, Mirewater, the Ourn, the Varsk, the Hale Burn, Palewater, Coldwater, the Gralm, the Yeld, the Dun, the Rook Burn, the Thorm, the Marrow, the Yorm, the Arn, the Bram Burn, the Eel, the Orm, the Weir, the Dun Burn, the Gall, the Ling Burn, the Dolm, the Stonebourne, Rustwater, Bitterwater, the Carrow, the Bram, the Stenn, the Sorth, the Brack Burn, Redwater, the Rook, the Hale. Lakes: Old Mere, Tallow Water, Widow Mere, Gallow Water, Thull Mere, Mourn Mere.

The five places a run begins: site 1683 in the Lych Mile (Kingdom of Hendreth); site 405 in Saint Edran’s Way (Kingdom of Sevar); site 1476 in Hazel Chase (Realm of Aldricmark); site 275 in Saint Velian’s Way (Kingdom of Sevar); site 276 in Saint Cuthred’s Mile (Realm of Aldricmark); site 2219 in the Ravorn Liberty (Varsk March); site 278 in the Boar Street (Barrow Realm); site 810 in the Valosse Shire (League of Valosse); site 757 in Thessane Fields (See of Thessane); site 281 in Ormbrook Fields (Kingdom of Sevar).

### The map: roots the names are built on

How many names on the map (realms, lands, named sites, rivers, lakes) are built on each root. A root that carries a realm and also a dozen villages elsewhere is where names clash.

| Root | Names | Where |
|---|---|---|
| Cross | 10 | Cross Fell (land), the Cross Marches (land), Cross Mead (land), Ice Crossing, Rime Crossing, Hoar Crossing, Bram Crossing, Crossby, Fen Crossing, Marrow Crossing |
| Hild | 7 | the Hild Seams (land), Hild’s Ice (land), Hildness, Hildcote, Hild Stair, Hildbury, Hildstaithe |
| Marrow | 7 | the Marrowall March (land), Marrowall, Marrowthorpe, Marrowick, Marrow Crossing, Marrowstaithe, the Marrow (river) |
| Orm | 7 | Ormbrook Fields (land), Ormel, Ormbrook, Ormby, Ormden, Ormness, the Orm (river) |
| Old | 7 | the Old Oak Road (land), the Old Fern Road (land), the Old Boar Road (land), Oldby, Old Gap, Oldhithe, Old Mere (lake) |
| Orran | 6 | the Orrangate Shire (land), the Way of Saint Orran (land), Orranstead, Orranton, Orrangate, Orranden |
| Stone | 6 | the Stoneward Pale (land), the Dry Stones (land), the Stonebourne Ice (land), Stoneward, the Scar Stones, the Stonebourne (river) |
| Ice | 6 | Hild’s Ice (land), the Stonebourne Ice (land), the Arn Ice (land), the White Ice, Ice Crossing, the Ice Standard |
| Arn | 5 | the Arn Ice (land), Arnbridge, Arnthorpe, Arness, the Arn (river) |
| Bram | 5 | Bram Crossing, Bramton, Bramstead, the Bram Burn (river), the Bram (river) |
| Carrow | 5 | the Carrow Boat, Carrowham, Carrowton, Carrowthorpe, the Carrow (river) |
| Dun | 5 | Dunmar, Dunton, Dunstaithe, the Dun (river), the Dun Burn (river) |
| Fallow | 5 | the Fallow Hills (land), the Fallow Furlongs (land), Fallow Moor (land), Fallowcroft, Fallowton |
| Hale | 5 | Hale Causeway (land), Halethorpe, Halecote, the Hale Burn (river), the Hale (river) |
| Aldric | 5 | the Realm of Aldricmark (realm), Aldrictor, Aldricote, Aldricport, Aldricwell |
| Sable | 5 | Sable Lea (land), Sable Mead (land), Sableham, Sableminster, Sableby |
| Red | 5 | Red Abbeylands (land), the Redward March (land), Redward, Redham, Redwater (river) |
| Gall | 4 | Gallham, Gall Steading, Gallport, the Gall (river) |
| Wend | 4 | Wendhaven, Wendwick, Wendness, Wendbury |
| Widow | 4 | the Widow Glebe (land), the Widow Teeth (land), Widowick, Widow Mere (lake) |
| Boar | 4 | the Boar Street (land), the Old Boar Road (land), Boarwatch, the Boar Mile-fort |
| Iron | 4 | the Ironwall March (land), the Iron Adit, Ironwall, Iron Ring |
| Crag | 4 | the Cragpale Watch (land), Cragseam, Cragpale, Cragmarch |
| Hoar | 4 | Hoar Field (land), the Hoar Floes (land), Hoar Holdfast, Hoar Crossing |
| Cold | 4 | the Cold Graves (land), Coldmuster, Coldwater Bridge, Coldwater (river) |
| North | 4 | North Wardlands (land), the North Sisters (land), North Watch, North Ring |

“Pale”, “Hollow”, “Grey”, “Old”, “Red” and “Black” are also words the content uses for people and things (the Pale Rider, the Pale Saint, the Pale Crown, the Hollow King, the Grey Sister, the Red Ledger): Pale on the map: the Stoneward Pale, Palewater. Hollow on the map: Frost Hollows, Hollowness. Grey on the map: none.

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
- Names that are both a saint’s and a person’s in these lists: Hild, Cuthred, Osgyth, Edmund, Oswin, Mildred, Cyneburh, Wystan, Godric, Eadgyth, Leofric, Sigeric, Hereward, Wynflaed, Thurstan. On this map: King Sigeric the Younger bear a saint’s name; Saint Sidran’s (site 1393) and King Sigeric the Younger share one.

### What contradicts what

Found while filing. None is fatal; each is a choice the lore has to make.

- Four dead kings, never told apart in the game: Barrow-King (“buried with his court”, spoils “The Pale Crown”), Barrow-Wight (“It was a king once”), King Under the Hill (event), the Hollow King (gear The Hollow Mail; event The Hollow King’s Seat). The map’s Barrow King, ruler of the Barrow Realm, is the game’s Barrow-King, who holds the Winter Minster in every run. Only the hyphen differs.
- “Pale” is worn by three unrelated things: the Pale Rider (an enemy, “not Death”), the Pale Saint (an enemy), and the Pale Crown (spoils). The map no longer uses the word; the generator could, on another seed.
- An empire “nobody remembers” (kind of land Old road) beside exact counts of six hundred and two hundred years (Catacomb; King Under the Hill; Revenant Knight; Pale Saint). Either somebody remembers, or the counts are the Church’s and the empire is older than the Church’s books.
- A hand-gonne (enemy card of the Tax Farmer’s guard, “More noise than aim”) in a world set as “no machines; crossbows and catapults are fine”. One card; black powder exists nowhere else.
- Two stocks of place names that never meet: the game’s kinds of land carry names such as “The Way of Saint Orran”, “Saint Wend’s Way”, “The King’s Old Road”, “The Legion Road”, “Aldric’s Seat”; the generator names every land from its own tables and uses none of them. Five were put on the map by hand: the Way of Saint Orran (land 29), the Way of Ashes (39), Hild’s Ice (61), the Glass Mile (62), the Winter Road (68). Saint Wend still has no road of his own, only villages (Wendhaven and others).
- Saint Velian has two roads in two realms: Saint Velian’s Way (land in Sevar) and Saint Velian’s Mile (land in the See of Thessane), 42 days apart by the quickest way.
- The seat called Saint Sidran’s stands on Saint Velian’s Way, in the kingdom of King Tavian, while the living King Sigeric rules the neighbour. The seat called Saint Ysmere’s stands in Red Abbeylands.
- River and realm do not match: the Varsk runs to Dorvel, capital of Sevar; the Varsk March lies north-west across the Sevar. The Sevar is the border of Sevar, not its middle.
- The reavers “came up the river when the garrison stopped being paid” and their hearth-men are “the ones who stayed when the river froze” (game); on the map the Reaver Coast is an island in the warm south-east with a toehold on Saint Edran’s Way, and the nearest ice is 55 days’ travel from its capital.
- The Barrow Realm has “the Winter Minster” as its capital (a catacomb seat) and one living-looking town, Hollowness, with a road to the See’s landing at Emene Staithe: the dead hold a town and a trade road.
- The catalogue’s “Old capital” (“Two banners on one wall, and the crown under neither”: a Regent and a Bishop) has no place on the map: no capital is shared, and no realm is ruled by a regent.
- One coinage is assumed everywhere (prices in “coin”) across eight realms that are at odds, the dead among them.

---

784 of the 2050 lines of prose in the game are filed under at least one subject above. The other 1266 name nothing and state nothing about the world beyond the moment they describe (run the script with `--unfiled` to print them).
