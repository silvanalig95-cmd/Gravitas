# Names of Gravitas: the register

> Belongs to `LORE.md`, and was settled with it on 29 December 2026. There are no premise marks any more: every entry stands. A number in brackets is a site or a land of the map.

0. **How a name is made**: the sounds of the realms and of the layers of history, and the rules for a new name. Read it before inventing one.
1. **The register**: what may be used, and what is already taken. Look here before inventing a name.
2. **Bosses with a fixed seat.**
3. **Who refers to what**, made from the data.
4. **What stays generic.**

The proposals of the first draft (170 rows of names, lines, and picture subjects) are gone from this file. They were either taken into the game or replaced, and the lines in the data count. What was changed, and the renames still offered to the designer, stand in `lore-in-cards.md`.

## 0. How a name is made

The designer ruled, after the register was settled: names should not all be English words put together. A name may simply be a name, and mean nothing to the reader. So the names were made again, in a second layer over the generator’s. Every proper name of the game stands in `renames.json` with what it was called before, what it is called now or `keep`, the sound it follows, and the reason where one was needed. `node design/world/apply-renames.js` writes that table into every file that carries a name, bakes the map again, and lists every old name it still finds. This section is the rule for both.

**Four rules.**

1. **The kind of thing stays an English word, and the name is a name.** A vale, hundred, shire, liberty, march, straight, way, mile, keep, lodge, toll, abbey, crossing, ferry, kingdom, league, see is still called so, because the word tells the player what stands there. What is named in front of it means nothing in English: the Vale of Dorvel, Morvar Hundred, the Valosse Shire, Tirel Keep, Ourn Bridge, the Kingdom of Sevar.
2. **Each realm, and each layer of history, has a sound of its own**, so that a name says where it comes from and how old it is, and no line has to explain it. The sounds stand below. A new name is made in the sound of the place it belongs to, and of nothing else.
3. **English stays where it works.** A name keeps its English words where the meaning is a fact of the lore (Hollowness, Bittermill, Marrowall, the Lych Mile, the Way of Ashes), where a line or a rule leans on it (Candle Abbey, which is hard to burn; Slate Camp; Raven Stair), where a card or a boss is known by it (Tola of Heronhithe, the Deacon of Kiteminster), and where a thing is simply called what it is: a garrison, a toll, a mile-fort, a ford, a road, a standing stone, and all of nobody’s lands (Stoneward, Coldmuster, the Boar Mile-fort, the Dry Stones, the Corpse Road). Aldricmark and the Barrow Realm keep the high tongue whole. Titles, houses, and bands are English: the Barrow King, the House of the Stag, the Free Company, the Grey Sisters.
4. **A new name must pass all of these.**
   - It can be said at sight. Two or three syllables, one for the Old Folk. No apostrophe, no accent, no hyphen. It looks right in capitals.
   - It keeps its distance. It is compared with every other name of the game that is not an ordinary English word. Two names of six letters or more differ in at least three letters (added, dropped, or changed). Where one of the two has five letters or fewer, they differ in at least two: a name of one syllable cannot keep three away from all the others. No two names of one realm begin with the same four letters.
   - Three exceptions to the distance, all on purpose: Tavian, Tavrel, and Tavra are brother, brother, and sister, and share their first syllable as their old names did; a name built on a root that stays (Bram Crossing on the Bram, the Carrow Boat on the Carrow, Ormel beside Ormbrook) may stand close to it; and the high tongue is not measured against itself (Wulfric and Wulfstan are two names, as they always were).
   - It is not a well-known place, person, brand, or name out of another story. One was changed for that alone: the jarl who is Mardrek now.
   - It means nothing, and nothing rude, in English, German, French, Spanish, Italian, or Latin. Every new name was looked up in word lists of the six. Echoes are allowed where they are meant: the road names sound like the road-makers’ speech, and the See’s towns sound like a book.
   - It does not end like an English word for where a place lies: *-tor, -fell, -cliff, -law* (the map’s test then wants hills under it), *-fen, -holm, -ey* (marsh), *-mouth, -haven, -hithe, -staithe, -port, -ness, -mere, -water, -pool, -bourne, -wade, -brook, -mill* (water), *-bridge, -ford* (a bridge or a ford). `world.test.js` reads those endings on every town and village.
   - It is not comic, and it does not sound like a product.

**The sounds.** Three lines each: who, how it is built, and names that are in the game.

- **The Old Folk** (`old`). Whoever was here before the roads. Rivers, lakes, the crossings named after a river, and a few steadings in the fens and in nobody’s lands.
  One syllable, a dark vowel (o, u, a), shut hard: *-sk, -rn, -ld, -lm, -rm, -th, -nn, -ll*. Two syllables only on the roots that end in *-ow*.
  The Varsk, the Ourn, the Yeld, the Nesk, the Thorm, the Yorm, the Dolm, the Stenn, the Sorth, the Gralm, the Kuld; Skalm, Keth, Ganth, Naur, Yarth Heath, Thull Mere. Kept from before: Arn, Orm, Bram, Carrow, Marrow, Dun, Gall, Hale, Holl, Wend, Tola.
- **The road-makers, east** (`road-east`). Nobody knows whose the straight roads were. This is their speech as Sevar has worn it down: Sevar’s cities and towns, the king’s house, and three places in Aldricmark that are older than Aldric (Vesmar, Vindar, Varenth).
  Two syllables, the weight on the first. Stems of one closed syllable (*Dor-, Mor-, Tol-, Lum-, Ost-, Ves-, Tav-*), endings *-ar, -or, -el, -mar, -ard*. Men in *-an, -en, -el*, women in *-a*.
  Sevar, Dorvel, Morvar, Tolmar, Ostrel, Lucor, Tibar, Murel, Venard, Dunmar, Dravar, Bascor; Tavian, Tavrel, Tavra, Hadren, Tesra, Flaven, Othen, Orsen.
- **The road-makers, west** (`road-west`). The same speech as the League has worn it down: softer, and longer at the end.
  Two or three syllables, the weight on the last full one. Endings *-ane, -osse, -esse, -ent*; men also in *-ace*.
  Valosse, Marvane, Corsane, Loresse, Narvent, Lucrane, Isarne, Monosse, Embresse, Pelvent, Mauresse; Jorent, Melisent, Aubent, Dravent, Durace.
- **The road-makers’ count.** The three straight roads still carry the numbers they were given, worn down like everything else: the Nonar Straight, the Septar Street, the Tertane Straight. A fourth straight road would be numbered in the same way, and nothing else is.
- **The book tongue** (`church`). The Church came six hundred years ago with a book. Whoever takes vows takes a name out of it, a saint the Church has confirmed is called by one, and the See named its towns out of it.
  Soft, often three syllables. Places in *-ene, -ane, -is, -ore*. Men in *-an*, after Orran. Women in *-is, -ine, -ere*.
  Thessane, Ephane, Galatene, Kedrene, Lystrene, Smyrane, Laodis, Aurelis, Patmene, Clemere Abbey; Saints Orran, Velian, Edran, Sidran, Ysmere, Elvine; Domran, Ulvan, Thelan, Thalis, Odelis. Hild, Wend, and Cuthred are saints the people made, and kept the names they had.
- **The high tongue** (`high`). Aldric’s people, 340 years ago. Aldricmark speaks it, the dead of the Barrow Realm have not stopped, and knights, champions, and the old kingdom’s officers are named in it everywhere.
  The Old English names of two parts: *Aethel-, Wulf-, Leof-, Sige-, Ead-, Cuth-, Here-* with *-ric, -wine, -stan, -flaed, -gyth, -ward, -wulf*. Its places are English put together, and stay.
  Sigeric, Wynflaed, Waltheof, Leofwine, Cenric, Eadgyth, Ceolwulf, Hereward, Brihtnoth; Brackmouth, Harrowness, Hollowness, Boarwatch. New in it are only two castles called after their builders: Hunfrith Castle, Eadwulf Tower.
- **The north** (`north`). The March and its wall.
  Two syllables, the weight on the first, hard: *k, sk, g, rr*. Endings *-ask, -orn, -ek, -gar, -ar, -und*. Women in *-a*.
  Ravorn, Torrek, Durnask, Askorn, Nordask, Kestrek, Fendrek, Uldar, Ysgar, Eskar, Skerr; Kelda, Hargund, Valgar, Odrek, Brannok, Varnek, Mardrek. The March itself is called after a river of the Old Folk, the Varsk, which it has left. Meldar is an eastern name in the March: it was Sevar’s until eleven years ago.
- **The hills** (`hill`). Hendreth.
  Two syllables, on *l, r, n, th*. Endings *-ock, -eth, -oss, -ern, -eck*.
  Hendreth, Kelvern, Tolgoss, Bosvern, Menock, Dolreth, Lostreth, Kerrock, Porthoss, Meldreck, Rinnock; Carveth, Talek, Madrock.
- **The sea** (`sea`). The crews from over the water.
  Short and hard, one or two syllables, doubled consonants. Endings *-vik, -grim, -de, -and, -il, -on*.
  Thrand, Ketil, Hakon; Garvik, Skarde, Kolgrim, Brodd Lodge, Skeld Frith. Tavrel is not one of them: he is the king’s brother, and was named in the king’s house.
- **The Knocker-folk.** The people in the rock. They keep the given names of old miners: one or two syllables, shut with *-el, -en, -tz, -ke, -old*. They name no places: a gallery is called after the mine above it.
  Lippold, Hensel, Lutz, Nolte, Warnke, Rabold.
- **Plain speech** (`plain`). What a thing is called by those who use it. English, as before: Stoneward, Coldmuster, Marrowall, Redham, the Lych Mile, the Dry Stones, the Wych Chain, and every road.

**What changed, by kind.** 205 of the 517 names in the table were made again. With the high-tongue names of persons, which were never English words, a little under half of all names now mean nothing to the reader.

| Kind | New | Kept | Why the kept ones were kept |
|---|---|---|---|
| Realms | 5 | 3 | Aldricmark is the high tongue’s own. The Barrow Realm and the Reaver Coast are what others call them. |
| Rulers | 6 | 2 | Sigeric is Aldric’s blood by his own count. The Barrow King is a title. |
| Cities | 7 | 3 | Ormbrook and Orrangate stand on roots that stay. Brackmouth is in Aldricmark. |
| Towns | 26 | 18 | A root that stays (Orranstead, Wendhaven, Hildbury), Aldricmark, or a meaning that is the story (Bittermill, Hollowness, Redham). |
| Villages | 56 | 58 | The same, and about half were left as plain speech on purpose. |
| Seats | 32 | 50 | Garrisons, tolls, mile-forts, mines, and standards are called what they are. So is everything in nobody’s lands and in the Barrow Realm. |
| Crossings | 6 | 16 | A crossing is called after its river or after what it is. Seven of the kept ones are passes on the ice. |
| Lands | 19 | 63 | A land took a new name where it is called after a place, a person, or a road-maker’s road. The others describe the ground. |
| Rivers and lakes | 14 | 29 | The large ones went to the Old Folk. Burns and waters keep plain names. |
| Roads | 0 | 16 | The King’s Road, the Saltway, the Corpse Road: a road is called by those who walk it. |
| Persons and bosses | 34 | 37 | The high tongue: Aldricmark, knights, champions, the old kingdom. |
| Houses, bands, and other things | 0 | 17 | Titles, in English. |

**The ones met most**, for whoever reads an older note:

<!-- old-names:begin (this table quotes the old names on purpose: apply-renames.js leaves it alone) -->

| It was | It is |
|---|---|
| the Kingdom of Sorrowric, King Oswin II, Stagbridge | the Kingdom of Sevar, King Tavian II, Dorvel |
| the League of Lychbridge, Lychbridge, Kettlehaven | the League of Valosse, Valosse, Marvane |
| the Yarrowmark March, Countess Aethelflaed, Ravengate | the Varsk March, Countess Kelda, Ravorn |
| the Kingdom of Brockmere, King Thurstan the Silent | the Kingdom of Hendreth, King Carveth the Silent |
| the See of Greymouth, Prince-Bishop Wulfhere, Greymouth | the See of Thessane, Prince-Bishop Domran, Thessane |
| Sea-king Osric, Jarl Beorn | Sea-king Tavrel, Jarl Thrand |
| Widowborough, Hollowbridge | Morvar, Vesmar |
| Saint Wystan, Saint Cyneburh, Saint Werburh, Saint Edmund | Saint Velian, Saint Ysmere, Saint Elvine, Saint Edran |
| the Sorrow, the Yarrow | the Sevar, the Varsk |

<!-- old-names:end -->

**To add a name.** Decide whose it is, and take the sound from the list above. Take one of the free names at the end of section 1, or build one and hold it against rule 4. Add a row to `renames.json` (for a new thing, `old` is its name and `new` is `keep`), and a row to the register below. To change a name that is in the game, change `new` in its row and run `node design/world/apply-renames.js`: it changes every file, bakes the map, moves the picture key `site/<name>`, and prints what it could not reach. A sentence that leaned on the old meaning has to be put right by hand, and the row says so in `reason`.

**The player’s own name.** `character-names.json` holds, for each character, the names a player is offered: about a hundred each. They were written anew on 31 December 2026, because the old ones all sounded alike (nearly every name of the Sergeant ended in *-vent* or *-ace*). A list still has the colour of where its character comes from, but most names in it are real ones of the Middle Ages, of different lengths, beginnings, and endings: the Sworn from the north, the Sellsword from ports all over (Italian, Slavic, Iberian, northern), the Penitent with the names of Breton, Cornish, and Irish saints, the Huntsman in the high tongue, the Executioner from the towns of the Empire, the Crone with old village names, the Sergeant from the League with French and Occitan ones, the Deserter out of the book (Greek, Armenian, Georgian, Hebrew), the Bounds-Walker with Frankish and Frisian ones, the Stone-Keeper with names from the Baltic, Finland, Wales, and Ireland, the Drover from the hills with Scottish ones, the Relic-Carver with Latin and Italian ones, the Wolfcoat with names from Norway, Iceland, and Sweden, many of them with the wolf or the bear in them, the Tallyman with the names of old miners from the Harz and the Ore Mountains. A few carry a byname (Old Wat, Silent Urs). The names fit the painting and the voice of the character: twelve are men, the Crone and the Stone-Keeper are women. None is the name of somebody in the game, and none stands in two lists.

**The name of a hunted enemy.** A hunt names its quarry (`ERRANDS.kinds.hunt` in `play/game/run.js`), and the name must fit what the enemy is. `as` gives every enemy of every kind of land a pattern: a man is a man’s name and a byname (*Benvel the Lame*), a woman a woman’s (*Melosse Red-Hand*), a band its leader’s (*Narfi’s Hounds*), the Church’s people their office (*Father Rufinan*, *Sister Galis*), the child on the road *the child they called …*, a beast what the country calls it (*the boar Old Tusk*, *Three-Toes and the pack*), the dead who they were (*the wight of King Beornstan*). `own` lists the enemies hunted under their own name: those that have one (Ceolwulf, the Grave-Bride) and those nobody would name (the Carrion Birds, the Lampreys). The name is drawn from `stock`, in the sound of the realm the site lies in: Sevar east, the League west, Varsk north, Aldricmark and the Barrow Realm the high tongue, Hendreth the hills, Thessane the Church, the Reaver Coast the sea. An enemy that brings its own sound keeps it everywhere: clergy are named in the Church’s sound, reavers in the sea’s, knights, officers, and the barrow dead in the high tongue. The stock holds 14 men’s and 10 women’s names for each sound, none of them in the register, in the player’s lists, or one letter from either; none is a ruler’s name. `run.test.js` fails if a new enemy is in neither list.

## 1. The register

“From” says where a name came from: **map** or **game** means it stood there before the bible was written, **new** means the bible made it up. Most of the new ones stand in the game by now, in a flavour line or as the `called` name of a boss. Section 3 shows which.

### The Kingdom of Sevar

| Name | What | Where | Known for | From |
|---|---|---|---|---|
| King Tavian II | person, ruler | Dorvel (1192) | Fifty-eight, childless. Has sold next year’s tolls. | map |
| The House of the Stag | house | Dorvel (1192) | Tavian, Tavrel, and Tavra. Heirs of King Ormund’s sister, as they tell it. | new |
| Tavra | person, abbess | Saint Ysmere’s (1015) | Sister of the king and the sea-king. Answers neither. | new |
| Odrek | person, hostage | Bascor (1247) | Twelve. Eats at Dorvel, and is locked in at Bascor, over the gaoler’s cells. | new |
| Hadren, the King’s Champion | person | Bascor (1247) | Fights for Tavian’s claim, in place of the army. | new |
| Offa | person, town champion | Dorvel (1192) | Paid by the year. The judges are local. | new |
| Tesra | person, duellist | Ormbrook (483) | Teaches over the fish market. | new |
| Ordgar | person, tourney knight | Ormbrook (483) | Forty tourneys, one loss. | new |
| Thurgar, the Ox | person, pit fighter | Dravar (1010) | Pulled the plough when the ox was sold. | new |
| Flaven | person, tax farmer | Tolmar (1054) | One of the four who bought the Rust Street. | new |
| Thelan | person, prior | Grim Priory (1918) | The Flayed Prior. Had thirty monks. | new |
| Othen the Lame | person, beggar king | Morvar (689) | Takes a tenth of every bowl. | new |
| Tola | person, witch | Heronhithe (475) | Sinks things for one family against another. | new |
| Grimbald | person, sword-master | Larkwell (1284) | His hands shake until he holds a sword. | new |
| Saint Edran | saint | Ostrel (1919) | Killed by sea-raiders. The tree is still shown. | map |
| Saint Sidran | saint, or a thief | Saint Sidran’s (1393) | Stole Saint Velian’s body from the abbey it lay in. | map |
| Saint Ysmere | saint | Saint Ysmere’s (1015) | Took land instead of a husband. Her statue weeps. | map |
| The King Under the Hill | a dead king | Chalk Barrow (1678) | Lends gold. Debtors go on paying after death. | game |

### The League of Valosse

| Name | What | Where | Known for | From |
|---|---|---|---|---|
| The Council of Valosse | twelve aldermen | Valosse (1361) | Lent to three kings, then stopped. Pays for the bodies its physicians cut. | map |
| Jorent | person, first alderman | Valosse (1361) | Keeps three kings’ letters. | new |
| The strong-room | place | Valosse (1361) | Twelve locks, an alderman to each, a crown in it. | new |
| The Red Ledger | relic, account book | Valosse (1361) | Every loan of the war is in it. | game |
| Melisent | person, assassin | Corsane (2128) | Paid in advance. | new |
| Aubent | person, plague doctor | Marvane (1879) | Hired to say there is no plague. | new |
| Sister Odelis | person, Grey Sister | Marvane (1879) | Nursed the plague houses until she found a quicker way. | new |
| Sable Mead | battle, 6 years ago | Sable Mead (land 50) | The towns’ side of the war over the tithe. | map |

### The Varsk March

| Name | What | Where | Known for | From |
|---|---|---|---|---|
| Countess Kelda | person, ruler | Ravorn (496) | Holds the wall with a levy that should have gone home. | map |
| Yngva | person, a follower | on the road | Has outlived nine captains, and wants to die in a fight with a lord. | new |
| Earl Hargund | person, dead | Sable Lea (land 25) | Would not strip the wall. Killed eleven years ago. | new |
| The House of the Raven | house | Ravorn (496) | Hargund, Kelda, and Odrek. The banner was lost with him. | new |
| Thalis | person, abbess | Candle Abbey (683) | Buries both sides without the fee. | new |
| Sable Lea | battle, 11 years ago | Sable Lea (land 25) | Varsk stayed free, and lost its earl. | map |
| Valgar | person, the Oath-Breaker | Meldar (393) | Swore two oaths about one gate. | new |
| The dead of Meldar | the Ashen Host | Stenorn Camp (390) | Three hundred, behind a barred gate. | game |
| The Coldmuster levy | company | Coldmuster (152) | Called for forty days. This is day two hundred. | game |
| Brannok | person, sergeant | Stoneward (1102) | Has cleared up other men’s mistakes since Hoar Field. | new |
| Varnek | person, outlaw chief | the Hawk Mile | Captain at Stoneward until he left with the gate money and sixty men. | new |
| Guthlac | person, hedge knight | Scarfell (413) | Had two farms. Both are the battlefield now. | new |

### The Realm of Aldricmark

| Name | What | Where | Known for | From |
|---|---|---|---|---|
| King Sigeric the Younger | person, ruler | Brackmouth (2228) | Fourteen. | map |
| Wynflaed | person, his mother | Brackmouth (2228) | Signs for him. Has sold the horses. | new |
| Sigeric the Elder | person, dead | the ford | Killed four years ago on the way to be crowned. | new |
| The House of the Eagle | house | Brackmouth (2228) | Aldric’s blood, by their own count. | new |
| The ford | battle, 4 years ago | on the Bram Burn, above Gallow Water | Sigeric would not wait for his horse. | new |
| Waltheof, the Last Lord | person, earl | Iron Ring (2194) | Nine men and a county of ash. | new |
| Leofwine | person, the Drunk Knight | Ashstow (1947) | Lost his horse there, at dice. | new |
| Edmer | person, verderer | Hazel Chase (land 45) | Knows the deer by sight. | new |
| Penda | person, toll-breaker | Coldwater Bridge (1819) | Has the other end of the bridge. | new |
| The Good Hope | ship | off Arness (2264) | Went aground by the light of a false lamp. | new |
| Saint Cuthred | saint, not confirmed | Sableminster (2235) | Let the coast off its tithe in a hungry year. | map |
| The Black Pilgrimage | company of the dead | Eagle Priory (2252) | Walks to a shrine that burned. | game |

### The Kingdom of Hendreth

| Name | What | Where | Known for | From |
|---|---|---|---|---|
| King Carveth the Silent | person, ruler | Orrangate (1660) | Has not spoken in eight years. | map |
| Talek | person, steward | Orrangate (1660) | Says what the king means. | new |
| The House of the Brock | house | Orrangate (1660) | Badge a badger. The crown is in pawn. | new |
| Saint Orran | saint | Orrangate (1660) | Brought the faith on foot. A truce holds on his day. | game |
| Saint Hild | saint of miners | Cragseam (1384) | Went down with a lamp after a buried shift. | game |
| Saint Hild’s abbey | place, lost | Cragseam (1384) | Undermined for its silver. Fell in nine years ago. | new |
| The Choir of Saint Hild’s | company of the dead | Cragseam (1384) | Still sings the office, under water. | game |
| The Fallow Furlongs | battle, 8 years ago | Bittermill (1649) | Fought on the holy truce day. Nobody was buried. | map |
| The Barefoot of Bittermill | band | Bittermill (1649) | No priest may forgive them, so they do it themselves. | new |

### The See of Thessane

| Name | What | Where | Known for | From |
|---|---|---|---|---|
| Prince-Bishop Domran | person, ruler | Thessane (971) | The only bishop left with an army. | map |
| The Grey Sisters | order | Thessane (971) | Nurses. | game |
| The Vigil | order of knights, ended | Hoar Field (land 63) | Six hundred went to Hoar Field. | new |
| Ceolwulf | person, knight of the Vigil | roams | The one who walked home. | new |
| The New Words | heresy | Kiteminster (943) | The dead who walk were promised to rise. Do not bury them. | new |
| Canon Ulvan | person, inquisitor | Thessane (971) | Asks twice. | new |
| Oslac | person, witchfinder | Kedrene (783) | Paid by the head. Bills for more heads than there were. | new |
| The Three of Flintpale | band of the dead | Flintpale (1375) | Sergeants who asked about the pay. | new |
| Saint Velian | saint | Hazel Priory (672) | An abbot in two graves. | map |
| The ferryman | person | Yew Sound | Takes a memory for a fare. | game |
| Cross Mead | battle, 6 years ago | Slate Camp (1085) | The Bishop’s side of the war over the tithe. | map |

### The Barrow Realm

| Name | What | Where | Known for | From |
|---|---|---|---|---|
| Cenric, the Barrow-King | person, dead | the Winter Minster (13) | An earl who still wants his rent. | new |
| His son | person, no name fixed | unknown | Had the door walled up. Not to be named without the designer. | new |
| Eadgyth, the Grave-Bride | person, dead | the Winter Minster (13) | Came to marry the son. | new |
| Saint Elvine | saint | Stag Undercroft (266) | The town prayed to her to make him lie down. | new |
| Hoar Field | battle, 19 years ago | Hoar Field (land 63) | The Bishop’s army went there and stayed. | map |
| The Vigil’s Banner | relic | the Ice Standard (235) | Frozen upright. | new |
| Hollowness | town | Hollowness (169) | Living tenants, thirty years at one rent. | map |

### The Reaver Coast

| Name | What | Where | Known for | From |
|---|---|---|---|---|
| Sea-king Tavrel | person, ruler | the Wych Chain (2084) | Tavian’s younger brother. | map |
| Jarl Thrand | person | the Frost Hearth (159) | Eleven ships, all of them in the ice. | new |
| Ketil | person, slaver | Ormness (2188) | Buys the prisoners nobody ransoms. | new |
| Tavrel’s Reavers | band | Fen Crossing (2009) | Half from Sevar, half from over the water. | game |

### Nobody’s lands

| Name | What | Where | Known for | From |
|---|---|---|---|---|
| Ormund, the Hollow King | person, dead | High Hall (1278) | The last high king. Two hundred years dead. | game |
| Aldric | saint and founder | High Hall (1278) | Beat eleven kings, three hundred and forty years ago. | game |
| The eight wardens | an oath | High Hall (1278) | Swore to Aldric. It held a hundred and forty years. | new |
| Hereward | person, dead knight | High Hall (1278) | Never relieved. | new |
| Brihtnoth | person, dead knight | Slatehall (1238) | The same. | new |
| Sighelm | person, dead knight | the Briar Hall (777) | The same. | new |
| The Free Company | company | Ironwall (1815) | Hired by three kings and paid by none. | game |
| Dravent | person, its captain | Ironwall (1815) | Writes about the money. | new |
| Redham | town | Redham (2379) | Founded by deserters. | map |

<!-- EXPANSION 4c begin -->
### The Drowned Shore (expansion 4, part 4C)

| Name | What | Where | Known for | From |
|---|---|---|---|---|
| Lagvar Half-Tide | person, sea-king, dead | Eel Landing (2391) | Went down with eleven ships. Comes in with the flood and goes out with the ebb. | new |
| Thold | person, dead | the bogs of the Hursts | Put under a hurdle with three stakes. | new |
| Ravensey | drowned village | off the Ash Reaches | The sea took it on a Sunday, with everybody in it. | new |
| The Lamps of Arness | wreckers | Arness (2264) | They hang a lamp where there is no harbour. The Good Hope steered by it. | new |
| The Grey Horse | a water horse | Thull Mere, in Hendreth | Its hooves point the wrong way. | new |
| The Long Woman | in the river | the Ourn, in the See | She holds people under. | new |
| The Dyke-Reeve | person, officer | Elderhithe (442) | Whoever will not mend the dyke is built into it. | new |
| The Widow’s Dowry | ship | on the sands | Sank with her crew still hauling. | new |
| Arnvid | person, pilot, dead | Ormness (2188) | His boots were found on the sand. | new |
| Dahoune | key of a sea-gate | Lagvar has it | The town behind the gate is gone. | new |
<!-- EXPANSION 4c end -->

### On the roads, belonging nowhere

| Name | What | Where | Known for | From |
|---|---|---|---|---|
| The Night Mother | not explained | around Skalm (824) | Nobody spins there after dark. | game |
| The Pale Rider | a body on the road | last at Arnbridge (698) | If he asks the way, tell him. His glass ran out there on the third night. | game |
| The Famine | the same | last at Saint Ysmere’s (1015) | It was given an empty bowl. | game |
| Mardrek, the Thief-Taker | person | three courts | Paid on delivery. | new |
| Swithun | person, justiciar, dead | the old king’s circuit | Never struck first. | new |
| The Hierophant | person, once a canon | the Scar Stones (1580) | Had the key to the wrong cupboard at Thessane. | game |
| Gundrask | a bear, or the man who wore it | the wood above Askorn (379) | It took four men to lift the hide off the wall. The Wolfskin | new |
| Kraddik | a cloak of feathers, or who wore it | the March | On the gate, then on the roof, and nobody saw him between. The Wolfskin | new |
| Beorflaed | person, seamstress | Aldricmark | Stitched eleven of them into their skins. The Wolfskin | new |
| Ulfgyth | person, or a white she-wolf | the Barrow Realm | Left the door open behind her. They set a place for her every winter. The Wolfskin | new |
| Murth | not explained | an old mound, nobody’s land | Its hide has no head. The Wolfskin | new |
| Hrodir | person, landowner | a hall on the coast | Good counsel by day. In the evening nobody comes to speak with him. The Wolfskin | new |
| Bodvik | person, a lord’s man | a hall in the north | Asleep by the embers while a bear fights in his lord’s front line. The Wolfskin | new |
| Jarna | person, a king’s mother, some say | a wood with a long stocks in it | Comes at midnight, and takes one brother a night. The Wolfskin | new |
| Thurvek | person, dead | not known | Dead three times. The girdle was cut off him the third time. The Wolfskin | new |
| Ulf | person | any inn, until supper | The best of company, until it is dark. The Wolfskin | new |
| Rauka | a wolf, or a dog | the road | Has stopped pretending. The Wolfskin | new |
| Ulverra | person, or the place where the pot was found | not known | Her black pot hung over no fire. It was hot when they found it. The Alembic | new |

### Names dealt by the seat

In the game as `called`. Where more than one man of a kind can be met in a run, each seat has its own.

| Name | What | Where | Known for |
|---|---|---|---|
| Offa, Orsen, Hygelac, Madrock, Durace | town champions (The Reeve’s Champion) | Dorvel, Ormbrook, Brackmouth, Orrangate, Marvane | Paid by the year. Trial by combat is still law in all eight realms. |
| Guthlac of Scarfell | hedge knight | Scarfell (413) | Had two farms. Both are the battlefield now. |
| Tilbert of Lucrane | hedge knight | Lucrane (612) | His lord sold the manor with him in it. |
| Wulfric of Thornton | hedge knight | Thornton (1463) | Fought on the holy day and has not been to a church since. |
| Brand of Larkham | hedge knight | Larkham (753) | A younger son with an older brother in good health. |
| Hakon the Short | hedge knight | came with the reavers | Did not like boats. |
| Leofwine, Aethelwin, Wulfstan | drunk knights | Ashstow (1947) for Leofwine | All three served Sigeric the Elder. Only Leofwine has a story. |
| Mardrek, Cuthbert, Eadwig | thief-takers | three courts | Paid on delivery. Only Mardrek has a story. |

### People on the road

They have a round of their own on the map (`play/game/wanderers.js`, step 4 of the living map), in every run. Where they begin is dealt with the run.

| Name | What | Where | Known for | From |
|---|---|---|---|---|
| Pertel | person, tax-farmer | a circuit of towns in one realm | Bought the taxes of a country for one year. It is a dry year. | new |
| Quirene | person, abbess with a relic | from shrine to shrine | Carries the jaw of Saint Velian, who lies whole in two graves already. | new |
| Roquesse | person, captain of a free company | wherever a war is | Ninety lances out of the League, paid to the end of the month. | new |
| Idumene | person, physician | wherever a fever is | Walks toward what others run from, and takes notes. | new |
| Aldace | person, judge | a circuit of towns | A doctor of both laws out of Valosse. Nobody’s cousin. | new |
| Drusk | person, hangman | a town behind the judge | Eats alone. | new |
| Minvel | person, pedlar | the next fair, else the markets | Has one thing under the ribbons that he does not call out. | new |
| Navesse | person, leader of a band of players | the next fair | One cart, five players, and eleven kings’ deaths by heart. | new |
| Hereswith | person, widow | from town to town | Her man marched to Hoar Field, and is not among the stones there. | new |
| Jorda | person, courier | between the cities and the latest news | Cannot read. That is why they trust her. | new |
| Borlock | person, drover | wherever bread is dear | Sixty head of red cattle, and a dog that does the work. | new |
| Oska | person, crow-wife | behind the wars | Shuts their eyes first. It is only manners. | new |
| Wihtred | person, pretender to a throne | from lord to lord | A dead king’s son, he says. The nose is right. | new |
| Colern | person, harper | from inn to inn | Knows how each lord fights. They made him sing it. | new |
| Godgifu | person, leads refugees | from a lost place to the nearest open gate | Forty people, nine carts, and a church bell. | new |
| Trenoss | person, master of hounds | wild country | Follows one beast. | new |
| Calixene | person, witchfinder’s clerk | wherever people sicken or starve | Paid by the page. | new |
| Vaul | person, builder of bridges | from crossing to crossing | Let a ferry go down once, with people in it. Nine bridges since. | new |
| Dudda | person, dead | a place some days from where Hereswith begins | Her man. Big, and he limped. | new |

### Rival wanderers

They live as the player does. Four or five of the nine are met in a run (`design/cards/rivals.js`).

| Name | What | Known for | From |
|---|---|---|---|
| Ingeld | person, landless knight | Had four farms and a mill in Aldricmark. Has the sword still. | new |
| Yrsa | person, robber | Gutted eels at nine on the Reaver Coast. Eel-Knife is a byname. | new |
| Faucane | person, duellist | Struck from the fencing guild at Valosse for being right. | new |
| Gwinoss | person, hedge-witch | Read at the college in Hendreth until they found out what. Black-Thread is a byname. | new |
| Basilene | person, nun without a house | Her house at Thessane burned. She did not wait for it to be built again. | new |
| Torga | person, hunter | Walked out of Varsk in midwinter. Snow-Foot is a byname. | new |
| Pravel | person, sergeant | Of Sevar, with three men left of sixty. | new |
| Hask | person, came out of a barrow | The Old Folk put him in. He came out on the third day, and not better. | new |
| Lamidor | person, everybody’s friend | Knows a shorter way, a better inn, and what you owe him for it. | new |

### Pursuers

They come after you for something you did, one at a time (`design/world/living/WAYS.md`, `design/cards/hunters.js`).

| Name | What | Known for | From |
|---|---|---|---|
| Harka | person, sworn to a blood debt | Shut her brother’s eyes, and has not shut her own since. Dry-Eye is a byname. | new |
| Madoss | person, master of three hounds | One man and three dogs on one rope. The dogs decide where it goes. | new |
| Bastane | person, bounty hunter | Has brought in forty and quarrelled with none of them. The Reasonable is what they call him. | new |
| Raedwulf | person, marshal of a dead lord | Nobody has told him to stop. | new |
| Tervesse | person, asks questions for the church and for whoever pays | Buys a cup at every inn, and lets people talk. | new |
| Ulden | person, notary | Collects on promises. Never early and never late. The Exact is a byname. | new |
| Uthe | person, dead, a chieftain of the Old Folk | Was at rest. Wants the thing back, or the peace. Cold-Hand is a byname. | new |
| Cynewulf | person, friar | Has walked after eleven sinners. Nine came back with him. The Barefoot is a byname. | new |

### Saints of a lead

| Name | What | Where | Known for | From |
|---|---|---|---|---|
| Saint Samarene | saint | a basin in the rock, on no chart | Her water gives back what was lost, mostly eyes. | new |

### Small facts that a card stated first

Each stands in a flavour line (`lore-in-cards.md`, section 4). If the line is struck, the fact goes with it.

| Fact | Where |
|---|---|
| Widow Mere has shown no ripple for three years. | Widow Mere, a lake of the map |
| A barber cut for nine days after Cross Mead and never shook. | Slate Camp (1085) |
| The great bell. The headsman’s block in the yard, turned over last year. The market cross where outlaws are cried. | Dorvel (1192) |
| The pit seats four hundred. | Dravar (1010) |
| The bell struck thirteen in the Long Night. | Candlestow (885) |
| A candle is burned for Saint Elvine every night. The rent is due four times a year. | Hollowness (169) |
| The reavers leave one man alive in each village. | the Reaver Coast |
| Varsk met the king’s horse and broke his line. Four hundred of Morvar died. | Sable Lea (land 25) |
| The well went sour the year of the battle. | Bittermill (1649) |
| Blight in the rye, the summer after the Rider came. | Arnbridge (698) |
| The road is trodden a foot lower than the fields. | the Way of Ashes (land 39) |
| Saint Orran’s cell, at the top of a thousand steps. | not on the map yet |
| The dead sell what they died with, one night a year, on the ice. | below the Winter Minster (13) |
| The stones were women once. | the Bleak Sisters (land 33), as told at Keth (1821) |
| The abbey measured the glebe with a chain and came out three farms ahead. | Clemere Abbey (976) |
| The gaoler’s cells. | Bascor (1247) |
| The physicians who buy bodies. | Valosse (1361) |
| The old blood price for a free man: forty shillings. | everywhere |
| The abbess in exile was of Saint Hild’s, and was away the morning it fell. | Cragseam (1384) |

**Free names, not yet given to anybody.** Take from here, then add the person above and a row in `renames.json`. Each was held against rule 4 of section 0. *The Old Folk:* none left. *The road-makers, east:* Halvel. *The road-makers, west:* none left. *The book tongue:* none left. *The north:* Jarna. *The hills:* none left. *The sea:* Skorvald, Hrodir, Thurvek. *The high tongue, men:* none left. *The high tongue, women:* none left. *Reavers, from over the water:* Thorgar, Ulf. *Badges in use:* stag (Sevar), raven (Varsk), eagle (Aldricmark), badger (Hendreth), boar (the Barrow-King). The eight men’s names of the first list (Eadwig, Wulfstan, Madrock, Orsen, Aethelwin, Hygelac, Cuthbert, Durace) are taken now, see above.

<!-- EXPANSION 4B begin -->
**Taken from that list by the cards of expansion 4, part B** (`design/cards/expansion-4b.js`):

| Name | What | Known for | From |
|---|---|---|---|
| Skorvald | person, of the crews | Fought with an axe, and had more cuts than anybody. Skorvald Had Paid Already. | new |
| Saint Philene | person, saint | Went to break the stones, and sang among them instead. Saint Philene Among the Stones. | new |
| Halvel | place, a bridge | Two bridges, one built on the back of the other. The Twice-Built Bridge of Halvel. | new |
| Polrethan | place, a village in Hendreth | A hut above it has a loom that nobody owns. The Loom at Polrethan. | new |
<!-- EXPANSION 4B end -->

<!-- EXPANSION 5F begin -->
**New names, on the cards of expansion 5, part F** (`design/cards/expansion-5f.js`):

| Name | What | Known for | From |
|---|---|---|---|
| Eyvar | person, a blood sister | When her sworn brother broke his word, she paid his share as well as her own. Eyvar Paid for Both. | new |
| Gamli | person, a giant | Was told to let nobody through a pass, and sits there. Gamli in the Pass. | new |
| Melorane | person, a dancing master of the League | Made the star of six swords that holds without a nail. The Six Swords of Melorane. | new |
| The Noon Bell | bell, of Valosse | The tower there has no bell. The Council had it taken down in 548, after the riot that began at the noon stroke (`lore/realm-valosse.md`). The Noon Bell of Valosse. | the lore |
<!-- EXPANSION 5F end -->
<!-- EXPANSION 5G begin -->
**Given away by the cards of expansion 5, part G** (`design/cards/expansion-5g.js`). Halvard and Thesk come from that list, Brynka is new, in the sound of the north:

| Name | What | Known for | From |
|---|---|---|---|
| Halvard | a battering ram | Has an iron man’s face, and has never said no. The Ram Called Halvard. | new |
| Thesk | place, a standing stone of the Old Folk | Was raised by one. Nobody believes it. The Stone at Thesk. | new |
| Brynka | person, a mother | Had thirteen, and buried the smallest on a Tuesday. Brynka’s Thirteenth. | new |
<!-- EXPANSION 5G end -->

## 2. Bosses with a fixed seat

A named person has to be found where the rumours say. These bosses hold the seat named here in every run and are met nowhere else, and every town of their realm knows them. The list the map is baked with is `HAND` in `play/game/make-world.js`. For a boss that is in the catalogue only, the seat is kept there already and takes effect when the boss is built. The lord of every other land is dealt anew each run from a list for its kind of land. In the game the bosses still have their plain names.

| Boss | Seat | Kind of land | In the build |
|---|---|---|---|
| The Ferryman of Yew Sound | Emene Staithe (352) | ferry | yes |
| The Deacon of Kiteminster and His Choir | Kiteminster (943) | pilgrim road | yes |
| Thelan, the Flayed Prior | Grim Priory (1918) | pilgrim road | yes |
| Saint Velian, the Pale Saint | Hazel Priory (672) or Saint Sidran’s (1393), dealt anew each run | pilgrim road | yes |
| Saint Ysmere, the Weeping Saint | Saint Ysmere’s (1015) | pilgrim road | yes |
| The Ashen Host of Meldar | Stenorn Camp (390) | battlefield | yes |
| The Hierophant of the Scar Stones | The Scar Stones (1580) | standing stones | yes |
| The Night Mother | The Slate Circle (762) | standing stones | yes |
| Dravent, the Free Company’s Captain | Ironwall (1815) | garrison | yes |
| Jarl Thrand and His Hearth-Men | The Frost Hearth (159) | ice road | yes |
| The Mute of the Iron Adit | The Iron Adit (1319) | mine | yes |
| The Choir of Saint Hild’s | Cragseam (1384) | mine | yes |
| Saint Elvine, the Bone-Saint | Stag Undercroft (266) | catacomb | yes |
| Cenric, the Barrow-King | The Winter Minster (13) | catacomb | yes |
| Hadren, the King’s Champion | Bascor (1247) | market town | yes |
| Ormund, the Hollow King | none: dealt to a free seat each run | battlefield, ice road | in the build as The Hollow King. His line names him and no place |
| Waltheof, the Last Lord | Iron Ring (2194) | standing stones | yes |
| The Black Pilgrimage of the Way of Ashes | Eagle Priory (2252) | pilgrim road | catalogue only |
| Tola of Heronhithe, the Bog-Witch | Heronhithe (475) | ferry | catalogue only |

High Hall could hold two: Hereward at the door, who is its lord in the build, and Ormund in the chair. Whether the Hollow King is pinned there is the designer’s to decide. Until then his line is written to be true at any seat.

## 3. Who refers to what

Made from the data on 29 December 2026: every flavour line of `design/cards/cards.js`, `design/cards/foes.js` (enemies and prize cards), `design/world/rewards.js`, and `design/world/places.js` was searched for the names of the register. 307 of 857 lines refer to one. Look here before using a name again: a name with ten things on it has enough. The lines themselves, old and new, and the proposed renames are in `lore-in-cards.md`.

**Sevar**

| Name | Things whose line refers to it |
|---|---|
| King Tavian II | 8: Make an Example, Camp Follower, Spend Them, Throw Down the Gauntlet, The Lord’s Champion (enemy), Unsigned Pardon (relic), The King’s Shilling (relic), Old capital (place) |
| Dorvel (1192) | 10: The Long Breath, The Notched Block, Throw Down the Gauntlet, The Fall of the Axe, The Headsman (enemy), The Headsman’s Axe (gear), Sword of Justice (gear), The Tax Roll (relic), Unsigned Pardon (relic), Wolf’s-Head (boon) |
| Marrowall (524) | 4: Hold Fast, Shove, The Wall Remembers, Spend Them |
| The Rust Street, and the sold tolls | 6: Backhand, Keep Moving, Bait, Whistle for Another, The Toll-Men (enemy), The Tax Farmer and His Guard (enemy) |
| Ormbrook (483): Tesra, Ordgar | 8: Jab, Never Twice in One Place, Riposte, The Gap in the Pattern, Ordgar’s Third Lance, The Duellist (enemy), The Champion of the Lists (enemy), Master-Stroke (boon) |
| Dravar (1010) and its pit | 3: All Your Weight, Wind Up, Play to the Crowd |
| Grim Priory (1918), Prior Thelan | 5: Penance, Shared Penance, Litany of Knives, The Flayed Prior (enemy), The Abbot’s Seal Matrix (relic) |
| Saint Ysmere’s (1015) | 4: The Hunger, Empty Bowl, Ysmere’s Tears, The Hungry Child (follower) |
| Skalm (824), the Dry Stones | 9: Murmur, Ward Sign, Said Three Times, Knot in the Hair, She Forbids, Brew, The Night Mother (enemy), The Night Mother’s Distaff (gear), The Midwife’s Knife (relic) |
| The Sedge Levels, Thorness, Heronhithe, Tola | 11: Overlook, The Thing in the Jar, The Borrowed Face, The Face You Wore, Wearing Your Coat, Swallow, Where Things Sink, The One Who Wears Your Face (enemy), The Thing in the Fen (enemy), The Bog-Witch (enemy), The Face-Glass (gear) |
| Arnbridge (698) | 5: Blight, Look It in the Eye, The Appointed Hour, The Glass, The Pale Rider (enemy) |
| Kiteminster (943), Candlestow (885) | 2: The Thirteenth Hour, Hymn |
| Morvar (689), Othen the Lame | 4: The Butcher’s Bill, Every Bowl in the City, The Beggar King (enemy), The Beggar King’s Mark (relic) |
| Ostrel (1919), Saint Edran | 2: Martyr’s Share, Pilgrim Badges (relic) |
| Larkwell (1284), Grimbald | 2: Lunge, The Old Master’s Hand |
| Stormsump (606) | 2: Maul, The Knocker (enemy) |
| Bascor (1247): Hadren, the hostage | 2: What the Keys Are For, The Gaoler (enemy) |
| Chalk Barrow (1678), the King Under the Hill | 7: Pact, Bide Your Time, The Black Ledger, What Is Owed, Foreclose, The Creditor (enemy), The Smith Under the Hill (service) |
| Fallow Moor (40), the Host’s house | 3: Returned with Thanks, The Host (enemy), The house that was not there (place) |
| The Bleak Sisters (33), Keth | 1: The Patience of Stones (boon) |

**The League**

| Name | Things whose line refers to it |
|---|---|
| The Council of Valosse, Jorent | 14: Patience, The Red Ledger, Cold Eye, Give Nothing, Boot Knife, The Knife in the Dark, I Know How This Ends, At the Rod’s Length, The Resurrection Men (enemy), The Plague Doctor (enemy), The Assassin (enemy), The Thirteenth Key (gear), Letter of Credit (relic), The Tallyman’s Mark (boon) |
| Marvane (1879), the fever, Master Aubent | 5: Keep Your Distance, Quicklime, The Plague Cart (enemy), The Plague Doctor (enemy), Buy a Name (service) |
| Corsane (2128), Melisent | 2: The Paid Blow, The Assassin (enemy) |

**Varsk**

| Name | Things whose line refers to it |
|---|---|
| Countess Kelda, Earl Hargund, Odrek | 6: Grudge, A Thousand Cuts, Make an Example, Vengeance, What the Keys Are For, Dead Lord’s Banner (relic) |
| Sable Lea (land 25) | 8: A Thousand Cuts, Requiem, Meet the Charge, The Butcher’s Bill, Rout, Spend Them, The Banner-Bearer, Dead Lord’s Banner (relic) |
| Meldar (393), Valgar | 6: Back to the Wall, Break Guard, The Oath-Breaker’s Answer, March, The Oath-Breaker (enemy), The Ashen Host (enemy) |
| Candle Abbey (683), Abbess Thalis | 2: Requiem, Give Quarter |
| Redward (287), Snow Gap (284) | 4: Bide, Grit, The Long Shadow, The Winter Pack (enemy) |
| Coldmuster (152) and the levy | 3: Levy Spearmen, Called Up, Not Asked, The Levy (enemy) |
| Stoneward (1102), Varnek | 5: Bulwark, Steady, Shield Rush, Rally the Camp, The Outlaw Chief (enemy) |

**Aldricmark**

| Name | Things whose line refers to it |
|---|---|
| The two Sigerics, Wynflaed, Brackmouth | 10: Overreach, Everything You Have, Know When to Fold, An Open Book, Answer in Kind, Remembered Drill, The Lost Soldier (enemy), The Regent’s Signet (relic), Share in a Ship (relic), Old capital (place) |
| The ford on the Bram Burn | 6: Overreach, Everything You Have, Nothing Is Beneath You, Remembered Drill, The Lost Soldier (enemy), The Drunk Knight (enemy) |
| Earl Waltheof, Iron Ring, the Cinder Barrows | 4: They Would Die for You, Waltheof’s Order, The Cinder Banner, The Last Lord (enemy) |
| Ashstow (1947), Leofwine | 2: Knucklebones, Kept at Last |
| Cragpale (1715), Cragmarch (1948) | 2: Know When to Fold, Stand Square |
| The Way of Ashes, the Black Pilgrimage | 4: Trample, The Black Pilgrimage (enemy), The Restless Boots (gear), The Black Pilgrimage (state) |
| Hazel Chase, Edmer | 2: Draws His Knife, The Verderer (enemy) |
| Coldwater Bridge (1819), Penda | 2: No Toll on This Side, The Toll-Breaker (enemy) |
| Arness (2264), the Good Hope | 2: The Wrecked Crew (enemy), Share in a Ship (relic) |
| Saint Cuthred’s Mile (30) | 2: Put It to the Torch, Pilgrim Badges (relic) |

**Hendreth**

| Name | Things whose line refers to it |
|---|---|
| King Carveth, the interdict | 9: Ill Wish, Miserere, Rebuke, Dirge, Keep Your Counsel, The Sin-Eater’s Bread, Sack and Rope, Push of Pike, The Hedge-Priest (follower) |
| Bittermill (1649), the Barefoot | 2: Sour the Well, The Lash |
| The Fallow Furlongs (28) | 2: No Quarter, Deed to Somewhere (relic) |
| Cragseam (1384), Saint Hild | 6: Hold Up the Light, The Whole Office, The Hymn Below, Drowned Verse, The Choir Below (enemy), The Abbess in Exile (follower) |
| Raven Stair (2100) | 1: Catch Your Breath |
| Saint Orran | 5: Psalm, The Saint’s Tongue (relic), Pilgrim Badges (relic), The Palmer (follower), Penitents’ stair (place) |

**The See**

| Name | Things whose line refers to it |
|---|---|
| Thessane, the Bishop, the See | 14: Sour the Well, Rebuke, Sermon, Lay On Hands, Wear Him Down, Absolution Bought, Holy Water, The Scourging, Unname, The Deacon and His Choir (enemy), The Hierophant (enemy), The Grey Sister (enemy), The Inquisitor (enemy), Saint’s Finger (gear) |
| Oslac, Kedrene (783) | 4: The Book of Names, Oslac’s Iron, The Witchfinder (enemy), The Witchfinder’s List (relic) |
| Canon Ulvan | 2: Name the Caution, The Inquisitor (enemy) |
| The Vigil, Hoar Field (63) | 9: Dead on His Feet, Vigil, The Lost Banner, Shield Rush, The Light Still Follows, The Sergeant-at-Arms (enemy), The Fallen Paladin (enemy), Sword of the Order (gear), The Fallen Paladin (follower) |
| The New Words | 2: The Scourging, Verse |
| Saint Velian, Hazel Priory (672) | 6: Kiss the Knuckle, Blessing, The Relic-Thief (enemy), The Pale Saint (enemy), Saint’s Finger (gear), Pilgrim Badges (relic) |
| The Iron Adit (1319), the Mute | 3: Stare, The Fall, The Inquisitor’s Mute (enemy) |
| Slate Camp (1085), Cross Mead | 5: Past Caring, The Still Hand, Dig In, Play Dead, The Deacon and His Choir (enemy) |
| Yew Sound, the ferryman | 4: Borrowed Time, Count the Fare, The Ferryman (enemy), The Ferryman’s Coin (relic) |
| The Grey Sisters | 3: Lay On Hands, Absolve, The Grey Sister (enemy) |
| Clemere Abbey (976), the Widow Glebe | 1: Boundary Chain (gear) |

**The Barrow Realm**

| Name | Things whose line refers to it |
|---|---|
| Earl Cenric, the Winter Minster (13) | 5: The Crown Speaks, Tribute, The Barrow-King (enemy), The Grave-Bride (enemy), The Dead Men’s Fair (place) |
| Eadgyth | 3: The Vow, The Grave-Bride (enemy), The Grave-Bride (follower) |
| Hollowness (169) | 4: The Last Candle, Benediction of Bone, Tribute, The Bone-Saint (enemy) |
| Saint Elvine, Stag Undercroft (266) | 2: The Last Candle, The Reliquary Opens |

**The Reaver Coast**

| Name | Things whose line refers to it |
|---|---|
| Sea-king Tavrel and the reavers | 4: Hamstring, Let One Go to Tell It, Sand in the Eyes, The Reavers (enemy) |
| Jarl Thrand, the Arn | 4: Shield-Storm, Thrand’s Horn, The Jarl and His Hearth-Men (enemy), Torc of the Ring-Giver (gear) |
| Ormness (2188), Ketil | 3: The Slaver’s Net, By the Head, The Slaver and His Crew (enemy) |
| Fen Crossing (2009) | 1: Sand in the Eyes |

**Nobody’s lands, and the roads**

| Name | Things whose line refers to it |
|---|---|
| King Ormund, High Hall (1278), the three door-wards | 11: Here I Stand, An Open Book, Salute, Crownfall, The Revenant Knight (enemy), The Hollow King (enemy), The Hollow Mail (gear), The Pretender’s Head (relic), The Black Charter (relic), The Revenant Knight (follower), The Hollow Court (place) |
| Aldric, the eight wardens, the eleven kings | 7: The Given Word, The Unbroken Word, The Barrow-Wight (enemy), The Thing in the Fen (enemy), The Fen-King’s Ring (relic), The Black Charter (relic), Barrow field (place) |
| The Free Company, Ironwall (1815) | 10: Half-Sword, Wait for the Opening, Let Him Break on It, Double Pay, The Company’s Colours, Push of Pike, The Company’s Pay Chest, The Free Company’s Captain (enemy), The Standing Wall (gear), The Company’s Pay Chest (relic) |
| The Scar Stones (1580) | 1: Five Candles |
| Redham (2379) | 1: Nothing Left to Lose |
| Scarlode (1442) | 1: The Knocker (enemy) |
| The Cold Graves (land 1) | 3: Barrow-Chill, Grave-Cold, Barrow Blade (gear) |
| Hawk Forest (land 32) | 1: Hew |
| The Night Mother | 1: The Midwife’s Knife (relic) |
| The Pale Rider | 1: Blight |
| Mardrek, three courts | 4: Follow the Blood, Blood Silver, The Thief-Taker (enemy), Thief-Taker’s Book (relic) |
| Swithun the Justiciar | 1: Even-Hand (gear) |
| Saint Wend | 4: Sanctuary, Blessed of the Road (boon), Sanctuary (service), Wayside shrine (place) |
| Widow Mere | 1: Still Water |

**Past events**

| Name | Things whose line refers to it |
|---|---|
| The famine year (31 years ago) | 7: The Hunger, Gnaw, Empty Bowl, Lifts the Veil, The Barrow-King (enemy), The Famine (enemy), The Weeping Saint (enemy) |
| The war and its end | 7: Give Nothing, Old Wounds, I Know How This Ends, Ride Him Down, The Starved Deserter (enemy), Burnt land (place), Battlefield (place) |
| The Long Night (last winter) | 1: The Thirteenth Hour |

Not yet on any line: Abbess Tavra, Talek the steward, Brannok, Flaven, Sister Odelis, Raven Stair apart from one card, Redham apart from one card, and most towns of the League. These are free for the next batch.

## 4. What stays generic

**Ordinary enemies in the build** (22), names as they are: The Cutpurse and Her Brother, The Beggar King’s Boys, The Knife-Man, The Fair’s Champion, The Footpad, The Road Preacher, The Resurrection Men, The Relic-Thief, The Starved Deserter, The Plague Cart, The Levy, The Hedge-Witch, The Acolytes, The Mad Hermit, The Child on the Road, The Fen Lights, The Poacher, The Drowned Man, The Men-at-Arms, The Crossbowmen, The Black Fletcher, The Wildman.

They may come *from* somewhere in their line, in a rumour, or in an event (*the levy from Coldmuster*), but the enemy itself has no personal name. The Beggar King’s Boys belong to Othen of Morvar without saying so.

**Ordinary cards and common gear** keep plain names. About one of their lines in three may refer to the world (`LORE.md`, section 11).
