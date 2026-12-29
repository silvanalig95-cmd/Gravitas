# Lore in the cards

Written on 29 December 2026, after the designer’s ruling that the decline has no single cause. It belongs to `LORE.md` (the bible) and `NAMES.md` (the register of names).

**What was done.** 318 flavour lines were added or rewritten so that they refer to the world: a place, a realm, a lord, a custom, or a past event of the bible. Every legendary and mythic card, every boss, and every gatekeeper now has such a line, and about a third of the ordinary cards and enemies.

| File | Lines changed | Of these, new where there was none |
|---|--:|--:|
| `design/cards/cards.js` | 118 | 45 |
| `design/cards/foes.js` | 112 (48 enemies, 64 of their cards) | 62 |
| `design/world/rewards.js` | 49 | 0 |
| `design/world/places.js` | 39 (13 places and states, 26 enemy lines brought in step with `foes.js`) | 0 |

**What was not touched.** No name, no id, no number, and no rules text. A script compared everything the four files export before and after: the 318 values that differ are all `flavour` or `line`, and each is one of the lines below. The build and the checks pass as before (wording 0 faults, fight 87 checks, run test, enemy check 0 faults).

**To veto a line:** name the thing. The old line stands beside it in section 3 and goes back with one edit.

**Three things the designer or another job has to decide**

1. **Gear in the game is read from `play/game/data/sheet.js`**, which this job did not own. The five legendary pieces there still carry their old lines. The new ones are in section 2, ready to copy.
2. **Three kinds of land in the build have a new line** (garrison, battlefield, ice road) in `design/world/places.js`. They reach the game only when `node play/game/data/make-places.js` is run. Tried in a copy: it changes these three lines in `play/game/data/places.js` and nothing else.
3. **The renames of section 1.** None was made.

## 1. Proposed renames

Nothing here was changed. A rename means a new picture prompt, so each is for the designer to take or leave. “Keep” means the present name already says what it is.

### 1.1 Legendary and mythic cards of the player

| Present name | Proposed name | Reason |
|---|---|---|
| Everything You Have | Sigeric at the Ford | The line is about the old king going in without his horse. The name could carry him. |
| The Thing in the Jar | The Jar from the Sedge Levels | Says where it was fished out. |
| Said Three Times | The Grimham Saying | The custom belongs to the villages that fear the Night Mother. |
| The Whole Office | The Office of Saint Hild’s | It is the office the drowned choir still sings under Cragseam. |
| The Still Hand | The Barber of Slate Camp | The steady hand belongs to the man who cut for nine days after Cross Mead. |
| Still Water | Widow Mere | A lake of the map that has stopped moving. |
| Dead on His Feet | Keep | The line takes it to Hoar Field. |
| The Butcher’s Bill | The Roll of Sable Lea | The list of the dead read out after the battle. |
| The Long Shadow | The Shadow at Redward | What the garrison saw the evening before it left. |
| Let One Go to Tell It | Osric’s Mercy | The reavers’ habit of leaving one man alive. |
| The Company’s Colours | The Free Company’s Red | The Company and its colour are fixed in the world. |
| They Would Die for You | Waltheof’s Nine | The nine men who still salute the Last Lord. |
| The Unbroken Word | The Wardens’ Oath | The oath of the eight wardens to Aldric. |
| I Know How This Ends | Hunwald’s Reckoning | The first alderman, who lent to three kings so that none would win. |
| An Open Book | Keep | The boy king is in the line. A name with him in it would be too long. |
| The Long Breath | Keep | An action. The line places it. |
| Never Twice in One Place | Aelfwyn’s Lesson | The line already names the teacher. |
| A Thousand Cuts | Leofric’s Wounds | The line already names the Earl. |
| The Red Ledger | The Red Ledger of Lychbridge | Tells it apart from the Black Ledger. |
| The Wall Remembers | Marrowall Remembers | The wall is on the map. |
| Let Him Break on It | The Ironwall Stand | How the Free Company holds its wall. |
| The Knife in the Dark | The Alderman’s Knife | How a seat comes free on the Council. |
| Past Caring, Requiem, Kept at Last, Nothing Is Beneath You | Keep | The lines tie them to Slate Camp, Candle Abbey, Ashstow, and the Bram Burn. |
| The Hunger | Keep | It has no name, which is the point of it. |
| The Black Ledger | The Ledger Under the Hill | It is the King Under the Hill’s book. |
| Absolution Bought | The Greymouth Indulgence | The See sells it. |
| The Borrowed Face | Keep | The thing that wore it is nameless. |
| The Thirteenth Hour | Keep | The line places it at Candlestow in the Long Night. |
| The Sin-Eater’s Bread | Keep | A custom of Brockmere, where no priest may shrive. |
| The Last Candle | Saint Werburh’s Candle | Hollowness burns one for her every night. |
| Borrowed Time | The Ferryman’s Patience | It is his to lend. |
| The Old Master’s Hand | Grimbald’s Hand | The sword-master of Larkwell. |
| The Book of Names | Oslac’s Register | The witchfinder’s book. |
| The Lost Banner | The Vigil’s Banner | The banner at the Ice Standard on Hoar Field. |
| The Notched Block | The Stagbridge Block | The headsman’s block in the yard at Stagbridge. |
| Blood Silver | Keep | A price, paid by any court. |
| The Banner-Bearer | The Raven-Bearer | He carried Yarrowmark’s raven at Sable Lea. |
| The Crown Speaks | Cenric’s Crown Speaks | The voice is the Barrow-King’s. |

### 1.2 Legendary and mythic prize cards

| Present name | Proposed name | Reason |
|---|---|---|
| Overhand of the Dead | The Door-Ward’s Overhand | The blow of the three knights at King Ormund’s doors. |
| The Reliquary Opens | Saint Werburh’s Reliquary | A thing with an owner. |
| Benediction of Bone | Werburh’s Blessing | The same saint. |
| Tribute | The Earl’s Rent | It is rent, and the earl is Cenric. |
| Empty Bowl | The Bowl from Saint Cyneburh’s | What the abbey handed out in the famine year. |
| Swallow | Keep | The Thing in the Fen has no name. |
| The Hymn Below | Matins at Cragseam | The office the abbey went down singing. |
| The Appointed Hour | The Hour at Arnbridge | Where the Rider last asked the way. |
| The Glass | The Rider’s Glass | Whose glass it is. |
| Trample | Keep | The Black Pilgrimage is a crowd. |
| The Sword You Carried, You Know the Walk | Keep | They belong to the player’s own dead. |
| By the Head | Ketil’s Price | The slaver of Ormness. |
| What the Keys Are For | The Keys of Oakgarth | The keep where the hostage is held. |
| Name the Caution | Theodred’s Second Question | The canon asks everything twice. |
| Draws His Knife | Edmer’s Knife | The verderer of Hazel Chase. |
| Where Things Sink | Tola’s Pool | The witch of Heronhithe. |
| The Vow | Eadgyth’s Vow | The Grave-Bride’s. |
| Every Bowl in the City | Siward’s Tenth | The Beggar King of Widowborough. |
| Rally the Camp | Morcar’s Sixty | The men who left Stoneward with him. |
| The Paid Blow | Hunith’s Commission | The assassin of Rookmarket. |
| Crownfall | Ormund’s Crown | The last high king’s. |
| The Light Still Follows | The Vigil’s Light | It came home from Hoar Field with the last of them. |
| Litany of Knives | Aldhelm’s Litany | The Flayed Prior wrote it. |
| The Fall | The Count at the Iron Adit | The Mute’s blow, counted aloud at the mine. The present name says nothing. |
| Throw Down the Gauntlet | Wigmund’s Gauntlet | The King’s Champion. |
| The Fall of the Axe | The Stagbridge Stroke | The city pays for it by the stroke. |
| Foreclose | The Hill King’s Writ | Sent from Chalk Barrow. |
| The Face You Wore, Wearing Your Coat, Returned with Thanks | Keep | Their owners have no names. |

Already named in the game: The Company’s Pay Chest, Beorn’s Horn, The Oath-Breaker’s Answer, Wystan Gets Up, Ordgar’s Third Lance, The Cellars of Sorrowstow, Waltheof’s Order, The Cinder Banner, Cyneburh’s Tears, Oslac’s Iron.

### 1.3 Legendary and mythic gear, relics, followers, boons, and services

| Present name | Proposed name | Reason |
|---|---|---|
| The Headsman’s Axe | The Stagbridge Axe | The headsman has a city. |
| Sword of Justice | The Assize Sword | It is carried before the judge at Stagbridge. |
| Even-Hand | Swithun’s Even-Hand | The justiciar has a name now. |
| The Hollow Mail | Ormund’s Mail | The Hollow King is King Ormund. |
| Torc of the Ring-Giver | Beorn’s Torc | It comes from the Jarl. |
| The Thirteenth Key | The Thirteenth Key of Lychbridge | Twelve aldermen hold the other twelve. |
| Boundary Chain | The Stone Abbey Chain | The abbey that measured itself three farms richer. |
| The Night Mother’s Distaff, The Standing Wall, The Restless Boots, The Face-Glass | Keep | Each names its owner already. |
| Dead Lord’s Banner | Earl Leofric’s Banner | The raven of Yarrowmark, lost with him at Sable Lea. The Banner-Bearer carried it. |
| The Saint’s Tongue | Saint Orran’s Tongue | The saint who walked and preached. |
| The Regent’s Signet | Wynflaed’s Signet | She signs for the boy king. |
| The Midwife’s Knife | The Grimham Knife | The Night Mother’s country. |
| The Black Charter | Aldric’s Charter | The eight wardens signed it. |
| The Fen-King’s Ring, The Ferryman’s Coin | Keep | The lines tie them to Aldric’s eleven kings and to Yew Sound. |
| The Fallen Paladin (follower) | Brother Ceolwulf | The last of the Vigil. |
| The Revenant Knight (follower) | Brihtnoth of Slatehall | One of the three door-wards, relieved by the player. |
| The Grave-Bride (follower) | Eadgyth | Her name. |
| The Hungry Child | The Child from Saint Cyneburh’s Gate | Where it was found. |
| Master-Stroke | Ordgar’s Third Pass | Learned from the Champion of the Lists. |
| The Tallyman’s Mark | The Council’s Tally | The stick is cut at Lychbridge. (Tally sticks stay in the world. Only “tally day” is out.) |
| The Patience of Stones | The Patience of the Bleak Sisters | The stones are a land of the map. |
| Wolf’s-Head, The Smith Under the Hill | Keep | A sentence of law, and a smith who is already placed. |

### 1.4 Bosses and gatekeepers

The game shows a boss under its `called` name where it has one, so these can be given without touching `name` or a picture. Twenty-three bosses have one today (Offa, Ulfric, Aldhelm, Aelfgar, Waltheof, and the rest: `NAMES.md`, section 1). These are the ones without.

| Present name | Proposed `called` name | Reason |
|---|---|---|
| The Reavers | Osric’s Reavers | They are the Sea-king’s, or were. |
| The Revenant Knight | Hereward at High Hall, Brihtnoth at Slatehall, Sighelm at the Briar Hall | Three knights, one to each fallen hall, dealt by the seat. |
| The Knocker | The Knocker of Stormsump, of Scarlode | A kind of thing, named by its mine. |
| The Winter Pack | The Snow Gap Pack | Where they came through. |
| The Barrow-King | Cenric, the Barrow-King | The earl’s name. |
| The Night Mother | Keep | She is never explained, and never renamed. |
| The Hollow King | Ormund, the Hollow King | The last high king. |
| The Famine, The Pale Rider | Keep | Bodies on the road. A name would make them smaller. |
| The Fallen Paladin | Ceolwulf, the Last of the Vigil | The one who walked home from Hoar Field. |
| The Grave-Bride | Eadgyth, the Grave-Bride | Her name. |
| The Host | The Host of Fallow Moor | His house stands there, when it stands. |
| The One Who Wears Your Face | Keep | It has the player’s name. |
| The Pit’s Favourite | Thurgar, the Ox of Ashcroft | Only if he is met at Ashcroft. Elsewhere the name stays. |
| The Tax Farmer and His Guard | Dunstan of Weirstead and His Guard | One of the four who bought the Rust Street. Only there. |
| The Hanged Men | The Three of Flintpale | Three sergeants who asked about the pay. Only there. |
| The Grey Sister | Sister Aebbe | Of the plague houses of Kettlehaven. |
| The Flagellants | The Barefoot of Bittermill | In Brockmere. In the See they stay The Flagellants. |
| The Duellist | Aelfwyn of Ormbrook | Her line puts her at Ormbrook, and a legendary card already names her as its teacher. |
| The Sergeant-at-Arms | Saewine, Sergeant at Stoneward | Only at Stoneward. Elsewhere he keeps his rank and no name. |
| The Toll-Men, The Bailiff’s Men, The Barrow-Wight, The Lost Soldier, The Townsmen | Keep | Kinds, met in several realms. Their lines place them. |
| The Thing in the Fen | The Thing in the Sedge Levels | Catalogue. The fen has a name. |
| The Black Pilgrimage | The Black Pilgrimage of the Way of Ashes | Catalogue. Its road has a name. |
| The Slaver and His Crew | Ketil the Slaver and His Crew | Catalogue. |
| The Toll-Breaker | Penda, the Toll-Breaker | Catalogue. He has the far end of Coldwater Bridge. |
| The Gaoler | The Gaoler of Oakgarth | Catalogue. |
| The Inquisitor | Canon Theodred, the Inquisitor | Catalogue. |
| The Verderer | Edmer, Verderer of Hazel Chase | Catalogue. |
| The Bog-Witch | Tola of Heronhithe, the Bog-Witch | Catalogue. |
| The Beggar King | Siward the Lame, the Beggar King | Catalogue. |
| The Outlaw Chief | Morcar of the Hawk Mile | Catalogue. |
| The Plague Doctor | Master Botwulf of Kettlehaven | Catalogue. |
| The Assassin | Hunith of Rookmarket | Catalogue. |
| The Wrecked Crew | The Crew of the Good Hope | Catalogue. |
| Your Own Dead | Keep | Catalogue. It is the player’s. |

## 2. Lines for things in files this job did not own

`play/game/data/sheet.js`. The same lines were written into the catalogue (`design/world/rewards.js`).

| Thing | Line in the game today | Proposed |
|---|---|---|
| The Night Mother’s Distaff, legendary gear | She spins. Nobody asks what from. | She spins after dark. At Grimham nobody else does, and nobody asks what from. |
| The Standing Wall, legendary gear | The Free Company’s great pavise. Forty years in the line, never once carried backward. | *Keep.* It names the Company already. |
| The Hollow Mail, legendary gear | The Hollow King wore it. When they opened it, that was all there was. | King Ormund’s mail. When they opened it at High Hall to bury him, that was all there was. |
| The Thirteenth Key, legendary gear | Twelve doors in the house. The steward counted twice. | Twelve aldermen hold twelve keys to the strong-room at Lychbridge. This is not one of them. |
| Boundary Chain, legendary gear | Forty links. It measured every field in the hundred, and moved a few. | Forty links. Stone Abbey measured the Widow Glebe with it, and came out three farms ahead. |
| The Distaff, its card | *none* | Nobody at Grimham leaves a wheel standing in an empty house. |
| Plant the Wall, its card | *none* | The Free Company has planted it at Ironwall, and three kings have gone round. |
| Nothing Inside, its card | *none* | They opened it at High Hall to bury the king. Nobody was in it. |

## 3. Every line that was changed

### 3.1 Cards of the player (`design/cards/cards.js`)

**Legendary and mythic** (31)

| Thing | Was | Is now |
|---|---|---|
| The Long Breath, Legendary | Six Effort, four cards. Choose them now. | Taken before the great bell at Stagbridge is rung, and before worse. |
| Everything You Have, Legendary | Nobody asks what you had left. | Old King Sigeric at the ford, when they told him to wait for the horse. |
| The Thing in the Jar, Legendary | It asks for nothing but a place at the table. | Fished out of the Sedge Levels and sold by a woman glad to see it go. |
| Said Three Times, Legendary | Once is a wish. Twice is a threat. | At Grimham a thing said three times after dark is held to have been heard. |
| The Whole Office, Legendary | Seven times a day, and once in the night. | Sung seven times a day under Cragseam, by a choir that has not come up. |
| The Still Hand, Legendary | Four Effort, four cards, for as long as you leave it alone. | The barber at Slate Camp cut for nine days after Cross Mead and never shook. |
| Still Water, Legendary | Nothing moves. Something is done. | Widow Mere has shown no ripple in three years, whatever the wind does. |
| Dead on His Feet, Legendary | He has not been told yet. | Nobody told the dead at Hoar Field either. |
| The Butcher’s Bill, Legendary | Itemised. Paid in full. | Four hundred from Widowborough alone, as it was read out after Sable Lea. |
| The Long Shadow, Legendary | What it was afraid of arrives. | Seen on the ice below Redward, the evening before the garrison left. |
| Let One Go to Tell It, Legendary | The story walks faster than you do. | The reavers leave one man alive in each village, to spare themselves the next. |
| The Company’s Colours, Legendary | Men will die for a rag on a pole. Use that. | Men will die for a rag on a pole, and the Free Company’s is red. |
| They Would Die for You, Legendary | One of them does, each time. | Nine men still salute Earl Waltheof, and he knows each one’s mother by name. |
| The Unbroken Word, Legendary | Eight promises, all of them kept, all at once. | What eight wardens swore to Aldric held for a hundred and forty years. |
| I Know How This Ends, Legendary | You have read this one. The ending is weak. | Hunwald said so in the first year of the war, and lent to all three kings. |
| An Open Book, Legendary | Large print. Short words. | The boy king at Brackmouth wants High Hall, and it is written all over him. |
| The Hunger, Mythic | It was a man once. It remembers being fed. | It was a man once, at Saint Cyneburh’s gate, in the famine year. |
| The Black Ledger, Mythic | Whatever you need. The interest is the same. | The King Under the Hill keeps this one, and the dead are not crossed out of it. |
| Absolution Bought, Mythic | Signed, sealed, and priced by the sin. | Greymouth keeps a price list, and this was the dearest thing on it. |
| The Borrowed Face, Mythic | It fits. That is the worst of it. | Left on a peg at Thorness by something that had finished with it. |
| The Thirteenth Hour, Mythic | The bell has twelve strokes. You have heard one more. | The bell at Candlestow struck it in the Long Night. People got dressed. |
| The Sin-Eater’s Bread, Mythic | Eaten off the chest of the dead, with their sins for salt. | In Brockmere no priest may shrive the dead, so somebody eats this instead. |
| The Last Candle, Mythic | While it burns, you are still somebody’s business. | Hollowness has burned one for Saint Werburh every night for thirty years. |
| Borrowed Time, Mythic | The ferryman can wait. He has said so. | The ferryman of Yew Sound can wait, and has said what it will cost. |
| The Old Master’s Hand, Mythic | He taught everything he knew, once, to nobody in particular. | Grimbald of Larkwell’s hands shake until there is a sword in them. |
| The Book of Names, Mythic | Yours is in it too. Everyone’s is. | Oslac’s register. All of Tallowstow is in it, and three of them twice. |
| The Lost Banner, Mythic | Six hundred men followed it. Some of them still do. | The Vigil’s, frozen upright on Hoar Field with six hundred men around it. |
| The Notched Block, Mythic | A notch for each. The block is running out of edge. | From the yard at Stagbridge, where they had to turn it over last year. |
| Blood Silver, Mythic | Thirty pieces. It spends like any other. | Thirty pieces, paid on delivery by any of three courts. |
| The Banner-Bearer, Legendary | He has never drawn the sword. He has never needed to. | He carried the raven at Sable Lea, and has never said where he left it. |
| The Crown Speaks, Legendary | It speaks. You are only where it stands. | It has Earl Cenric’s voice, and it is asking about the rent. |

**Ordinary** (87)

| Thing | Was | Is now |
|---|---|---|
| Lunge, Common | *none* | The first thing taught in the yard at Larkwell, and the last thing trusted. |
| Hold Fast, Common | *none* | Marrowall’s whole drill, in two words. |
| Shove, Common | *none* | On Marrowall there is one way down that is not a stair. |
| Overreach, Common | Free, on a round when nothing is coming back. | Sigeric the Elder reached too far at the ford, and Aldricmark has a boy king. |
| Catch Your Breath, Common | Two cards in one. Which one is the question. | Raven Stair has a ledge cut every forty steps, for exactly this. |
| Patience, Common | *none* | The Council of Lychbridge has outwaited three kings so far. |
| Second Wind, Common | *none* | Found by the levy somewhere after day one hundred. |
| Half-Sword, Uncommon | One hand on the grip, one on the blade. | How the Free Company opens plate: one hand on the grip, one on the blade. |
| Cut and Cover, Uncommon | The old drill. It is old because it works. | Drilled on every wall the old kingdom paid for, and on a few since. |
| Bulwark, Rare | Nothing clever about it. | Stoneward was built on the same principle, and is still there. |
| Hew, Common | *none* | Hawk Forest work, turned to another purpose. |
| Bide, Common | *none* | A word they use on the Redward March, for standing in snow until told. |
| All Your Weight, Common | *none* | Thurgar of Ashcroft pulled a plough this way, the year the ox was sold. |
| Maul, Common | *none* | Made at Stormsump for splitting ore, which stands still for it. |
| Wind Up, Common | You telegraph too. Pick a round when nobody is reading. | The pit men at Ashcroft swing like this, for the back rows. |
| Jab, Common | *none* | Ormbrook fencing: small, rude, and first. |
| Backhand, Common | *none* | As the tax farmers say: you collect again on the way back. |
| Keep Moving, Common | *none* | Nobody on the Rust Street stands still long enough to be counted. |
| Grudge, Uncommon | You remember what he did. Your hands remember better. | Yarrowmark has kept one for eleven years, and it is in good repair. |
| Murmur, Common | *none* | Nobody in the Dry Stones asks an old woman to speak up. |
| Ill Wish, Common | *none* | It costs nothing, which is why Brockmere is so rich in them. |
| Pins, Common | *none* | A name, a hair, or something he wore. The pins are the cheap part. |
| Ward Sign, Common | *none* | In Grimham the children learn it before they learn to count. |
| Hex, Uncommon | Said quietly. It does not need to be loud. | It holds until somebody is paid, and the Church charges more than she does. |
| Sour the Well, Uncommon | Nothing he drinks will help him now. | The well at Bittermill went sour the year of the battle. They blame the Bishop. |
| Blight, Rare | It spreads. That is all it knows how to do. | It was in the rye round Arnbridge the summer after the Rider asked the way. |
| Overlook, Rare | Its best defence is your curse. | Tola of Heronhithe never looks straight at what she means to sink. |
| Grit, Common | *none* | What the Redward garrison was paid in, the last two winters. |
| Blood Tithe, Common | *none* | The See takes a tenth of everything. This is the other kind. |
| Pact, Uncommon | Nobody asked what you promised. Nobody wants to know. | Made at Chalk Barrow, with the usual lender, on the usual terms. |
| Blood Price, Rare | It can be done. Not for nothing. | The old law set it at forty shillings for a free man. It has gone up. |
| Back to the Wall, Rare | Nowhere left to go but through him. | With the gates of Sorrowstow barred behind them, the watch fought very well. |
| Nothing Left to Lose, Rare | A man with nothing to lose swings like it. | Redham was founded by men like this, from five armies. |
| Psalm, Common | *none* | The one for travellers. Saint Orran is said to have walked the land on it. |
| Miserere, Common | *none* | Brockmere has sung it for eight years to a bishop who is not listening. |
| Rebuke, Common | *none* | The Bishop gave one to a king, and Brockmere has had no priest since. |
| Hold Up the Light, Common | *none* | As Saint Hild did, going down after the buried shift. |
| Dirge, Common | *none* | In Brockmere it is sung at night, by men no bishop ordained. |
| Sermon, Common | *none* | Short, by Greymouth’s standards: it ends before anyone is burned. |
| Penance, Uncommon | Three strokes, and count them aloud. | Three strokes and count them aloud, which Prior Aldhelm no longer does. |
| Martyr’s Share, Uncommon | Every wound is a credit, somewhere. | They charge a penny at Widowgate to see the tree Saint Edmund was tied to. |
| Lay On Hands, Rare | It should not work. He did not ask why it did. | The Grey Sisters of Greymouth do it daily and call it nursing. |
| Sanctuary, Rare | No blood on this floor. That is the whole law. | Saint Wend’s law: no blood on this floor, whoever is following. |
| Bide Your Time, Common | *none* | The King Under the Hill has never called a debt in early. |
| Wait for the Opening, Common | *none* | The Free Company has waited three years at Ironwall for one. |
| Steady, Common | *none* | What the sergeant says at Stoneward, where there is nothing else to give out. |
| Cold Eye, Common | *none* | How an alderman of Lychbridge looks at a king, and then at his collateral. |
| Know When to Fold, Uncommon | A bad hand, set down in good time. | Wynflaed gave up Cragpale without a fight, and still has an army. |
| Knucklebones, Uncommon | The bones do not care. That is their whole appeal. | Leofwine lost a warhorse on these at Ashstow, and still says they were honest. |
| Keep Your Counsel, Uncommon | What you do not say cannot be parried. | King Thurstan has said nothing for eight years, and nobody has caught him out. |
| Look It in the Eye, Rare | Seen close, it is smaller than they say. | Those at Arnbridge who gave him directions say he was civil about it. |
| Riposte, Common | *none* | Aelfwyn’s pupils learn the answer before the question. |
| Stand Square, Common | *none* | Cragmarch teaches this first, and for some of them it is the whole course. |
| Give Nothing, Common | *none* | The Council’s answer to three kings, since the autumn the war stopped. |
| Wear Him Down, Uncommon | Every blow he throws costs him. Let him spend. | How the League fought the Bishop: it let him pay his army a second summer. |
| Dig In, Rare | A ditch, a stake, and patience. Ask any siege. | Slate Camp was dug in a night before Cross Mead, and is a village now. |
| Old Wounds, Common | *none* | Everybody over twenty has one from the war, and it still tells the weather. |
| Hamstring, Common | *none* | The reavers do it to the plough oxen first, so that nobody follows. |
| Keep Your Distance, Common | *none* | What the guard at Kettlehaven is paid for, from the land side only. |
| Follow the Blood, Uncommon | He leaves a trail. Walk down it. | Ulfric has followed worse trails than this across three realms, for less. |
| Meet the Charge, Rare | Let him run onto it. | Done properly once, at Sable Lea, against the king’s horse. |
| Stare, Common | *none* | The Mute of the Iron Adit does nothing else, and men confess. |
| Rout, Common | *none* | At Sable Lea the king’s line went all at once, like a hedge in a flood. |
| No Quarter, Rare | They know the word. That is why you say it. | Not offered at the Fallow Furlongs, by either side, on a holy day. |
| Make an Example, Rare | The others are watching. Good. | Oswin kept Earl Leofric’s head and sent the rest home, to be understood. |
| Hired Spear, Common | *none* | Three years unpaid by one king or another, and glad of the change. |
| Camp Follower, Common | *none* | She came north with Oswin’s army and saw no reason to go home with it. |
| Levy Spearmen, Common | *none* | Called to Coldmuster for forty days, some time ago. |
| Double Pay, Uncommon | Loyalty has a rate. So does everything. | The Free Company’s rate for holding what the others ran from. |
| Spend Them, Rare | There are always more. That is the trouble with them. | How King Oswin fought at Sable Lea, and why he is short of men at Marrowall. |
| The Given Word, Common | *none* | Aldric’s oath is still the form: on his name, with a hand on iron. |
| Vigil, Uncommon | A night on your knees, awake, with the sword. | Kept by six hundred knights the night before Hoar Field. |
| Vengeance, Uncommon | It was sworn over a grave. Graves are patient. | Sworn by the Countess over a coffin that was a head short. |
| Here I Stand, Rare | This ground. No other. Come and move me. | Hereward said it at the door of High Hall, two hundred years ago, and meant it. |
| Give Quarter, Rare | Mercy is cheaper than the last six rounds. | Abbess Mildred buries both sides. It has made Candle Abbey very hard to burn. |
| Sand in the Eyes, Common | *none* | Fen Crossing sand is best, the reavers say: it has shell in it. |
| Boot Knife, Common | *none* | Lychbridge fashion. The aldermen call theirs a letter-opener. |
| Keep Him Talking, Common | *none* | Ask him about his back pay. |
| Play Dead, Rare | The hard part is the breathing. | Half of those who lived through Cross Mead lived through it like this. |
| Bribe, Rare | Everyone has a price. His is six. | In Sorrowric it is called a fee, and there is a clerk to write the receipt. |
| Seen It Before, Common | *none* | Every hedge knight from Scarfell to Larkham opens the same way. |
| Bait, Common | *none* | A full purse, shown once, on the Rust Street. |
| The Gap in the Pattern, Rare | He does it every third stroke. Everyone does something. | Ordgar of Ormbrook drops his shoulder on the third pass, and has lost once. |
| Kiss the Knuckle, Uncommon | A finger bone, worn smooth by frightened lips. | Saint Wystan’s, the seller swore. Hazel Priory counts its own every feast. |
| Holy Water, Uncommon | Blessed by a bishop, or so the seller swore. | Blessed at Greymouth, or so the seller swore, three realms from Greymouth. |
| Barrow-Chill, Uncommon | Something cold came home with you. | Something came home with you from the Cold Graves, and sits nearest the fire. |
| What Is Owed, Rare | The debt is real. So is the lender. | The King Under the Hill does not send reminders. He sends a man. |

### 3.2 Enemies (`design/cards/foes.js`)

**Bosses** (33)

| Thing | Was | Is now |
|---|---|---|
| The Hedge Knight | Landless, lordless, and still better armed than you. | The war took his land and left him a horse, a harness, and no reason to be civil. |
| The Reavers | They came up the river when the garrison stopped being paid. | Sea-king Osric promised every crew land. These have come to look at theirs. |
| The Reeve’s Champion | Paid by the town to lose to nobody from out of it. | Trial by combat is still law in all eight realms, and every town keeps a man for it. |
| The Deacon and His Choir | The old hymns, with new words. | He buried the dead of Cross Mead for the Bishop, until he decided they were meant to rise. |
| The Revenant Knight | His lord is two hundred years dead. Nobody has relieved the watch. | King Ormund set a knight at each of his three doors, and died without relieving them. |
| The Knocker | It taps before a fall, once for every man who will be under it. | At Stormsump and at Scarlode it taps before a fall, once for every man who will be under it. |
| The Winter Pack | Grey, thin, and in no hurry at all. | They came south through Snow Gap the winter the fires at Redward went out, and are in no hurry. |
| The Bone-Saint | Hands still joined. Whatever it prays to has begun to answer. | Hollowness prayed to her for thirty years to make the earl lie down, and she has got up herself. |
| The Barrow-King | He was buried with his court. They were not asked. | Earl Cenric had his household walled in with him in the famine winter. They were not asked. |
| The Oath-Breaker | He kept every oath but one. Nobody remembers the others. | Aelfgar swore to the Earl to keep the gate of Sorrowstow shut, and to the town to open it. |
| The Champion of the Lists | He has won forty tourneys and lost one, and he blames the horse. | Ordgar of Ormbrook has won forty tourneys and lost one, and he blames the horse. |
| The Night Mother | Every village has a story about her. The stories do not agree, and all of them are true. | Every village in the Dry Stones has a story about her. They do not agree, and all are true. |
| The Hollow King | The crown is still on, and there is nothing under it. | Ormund was the last high king. The crown is still on, and there is nothing under it. |
| The Famine | It walks behind the bad harvests, tidying up. | It has walked behind every bad harvest since the famine year, tidying up. |
| The Last Lord | He holds a county of ash, and holds it well. | Earl Waltheof holds the Cinder Barrows, a county of ash, and holds it well. |
| The Choir Below | The abbey sank. The singing did not stop. | They dug the silver out from under Saint Hild’s. The abbey sank at matins, which is still sung. |
| The Pale Rider | Not Death. One of the ones who ride ahead and make the arrangements. | Not Death. One of the ones who ride ahead, and he was last seen asking the way to Arnbridge. |
| The Headsman | He is paid by the stroke, and the city has asked why it takes him three. | He is paid by the stroke, and Stagbridge has asked why it takes him three. |
| The Fallen Paladin | The light still follows him, and it has stopped approving. | Six hundred of the Vigil went to Hoar Field. He walked home, and the light came with him. |
| The Grave-Bride | Buried in the dress, a week before it was needed. | Eadgyth came to the Winter Minster to marry the earl’s son, and was walled in wearing the dress. |
| The Thing in the Fen | The peat keeps everything. It kept this too long. | The peat of the Sedge Levels keeps everything, and it has kept this one since before Aldric. |
| The Black Pilgrimage | Ten thousand penitents, walking to a shrine that burned a century ago. | Ten thousand penitents on the Way of Ashes, walking to a shrine that burned a century ago. |
| Your Own Dead | You know the walk. You know the sword. | Whoever walked this road before you was not buried. You know the walk, and the sword. |
| The Slaver and His Crew | He pays for the living, by the head, and never asks whose. | Ketil buys the prisoners nobody will ransom, and pays for them on the quay at Ormness. |
| The Toll-Breaker | He collects on the far bank, where there is no toll. | Penda has the far end of Coldwater Bridge, where there is no toll, and collects it. |
| The Gaoler | Every key on the ring fits something better left shut. | He keeps the cells under Oakgarth, and every key on his ring fits something better left shut. |
| The Inquisitor | He only asks questions. The answers are your affair. | Canon Theodred of Greymouth only asks questions, and asks each of them twice. |
| The Verderer | He knows every deer by sight, and now he knows you. | Edmer knows every deer in Hazel Chase by sight, and now he knows you. |
| The Bog-Witch | She does not curse. She puts things where they sink. | Tola of Heronhithe does not curse. She puts things where they sink, for one family or another. |
| The Beggar King | He taxes every bowl in the city and has never held one. | Siward the Lame takes a tenth of every bowl in Widowborough and has never held one. |
| The Outlaw Chief | He leads because nobody has yet beaten him before the others. | Morcar was a captain at Stoneward until he walked out with the gate money and sixty men. |
| The Plague Doctor | A beak full of herbs, and a rod to keep you at its length. | The Council pays Master Botwulf by the day to say there is no plague in Kettlehaven. |
| The Assassin | Somebody paid in advance. She is thorough about earning it. | Hunith of Rookmarket is paid in advance, by aldermen, and has never had a complaint. |

**Gatekeepers** (10)

| Thing | Was | Is now |
|---|---|---|
| The Toll-Men | A chain, three staves, and a toll that went up this morning. | A chain, three staves, and a toll that has been sold on twice since it was last the king’s. |
| The Bailiff’s Men | They have a warrant. One of them can nearly read it. | They have a warrant from a court that sells them. One of them can nearly read it. |
| The Pit’s Favourite | When the ox was sold, he pulled his father’s plough himself. | In a bad year the ox was sold, and he pulled the plough himself until the pit paid better. |
| The Barrow-Wight | It was a king once. It still expects tribute. | One of the eleven kings Aldric beat. It was buried standing, and still expects tribute. |
| The Tax Farmer and His Guard | He bought the tolls for four years. This is the fourth, and he is short. | He bought four years of the king’s tolls. This is the fourth, and he is short. |
| The Hanged Men | Three on one beam. Nobody cut them down, so they came down. | Three sergeants who asked about their pay. Nobody cut them down, so they came down. |
| The Grey Sister | She nursed the dying until she saw how much quicker it could be. | She nursed for the Grey Sisters of Greymouth until she saw how much quicker it could be. |
| The Flagellants | They have started on themselves and are looking for company. | Somebody’s sins spoiled the harvest. They have begun with their own and want company. |
| The Wrecked Crew | Half-drowned, robbed of a ship, and looking at your lamp. | The crew of the Good Hope, aground off Arness by a false light, and looking at your lamp. |
| The Townsmen | Decent people, with torches, doing what decent people do in a crowd. | Decent people, with torches, in a year when every town has somebody to blame. |

**Ordinary enemies** (5)

| Thing | Was | Is now |
|---|---|---|
| The Resurrection Men | The physicians pay by the body, and are not particular about the date. | The physicians of Lychbridge pay by the body and are not particular about the date. |
| The Levy | Called up, not asked. | Called up for forty days, some time last year. |
| The Relic-Thief | He believes in the saint. He believes more in the price. | He believes in Saint Wystan, and more in what Hazel Priory will pay for a finger of him. |
| The Men-at-Arms | Paid, fed, armoured, and bored. | Paid, fed, armoured, and bored: there are not many left of whom all four are true. |
| The Plague Cart | Two carters, paid by the load. | Two carters, paid by the load, in a town whose council says there is no plague. |

**Legendary and mythic prize cards** (23)

| Thing | Was | Is now |
|---|---|---|
| Overhand of the Dead, Legendary | *none* | Two hundred years at one door, and it has not changed. |
| The Reliquary Opens, Legendary | *none* | Saint Werburh’s, at Stag Undercroft. It had been sealed with lead. |
| Benediction of Bone, Legendary | *none* | Hollowness asked her for a blessing for thirty years, and this is it. |
| Tribute, Legendary | *none* | Due at Hollowness four times a year. Earl Cenric gives a receipt. |
| Empty Bowl, Legendary | *none* | What Saint Cyneburh’s handed out at its gate in the famine year. |
| Swallow, Legendary | *none* | The Sedge Levels took a king, a causeway, and a mill before this. |
| The Hymn Below, Legendary | *none* | Matins, from under forty feet of water, at Cragseam. |
| The Appointed Hour, Mythic | *none* | He asked the way to Arnbridge. They were burying by the week’s end. |
| The Glass, Legendary | *none* | It ran out at Arnbridge on the third night, and he waited for it. |
| Trample, Legendary | *none* | The Way of Ashes is a foot lower than the fields on either side. |
| The Sword You Carried, Mythic | *none* | The last one to walk this road was not buried, and neither was this. |
| You Know the Walk, Legendary | *none* | The dead go on with what they were doing. This one was going where you are. |
| By the Head, Legendary | *none* | Ketil’s price on the quay at Ormness, for anyone nobody has ransomed. |
| What the Keys Are For, Legendary | *none* | One of them is for the room at Oakgarth where the Countess’s boy sleeps. |
| Name the Caution, Legendary | *none* | Canon Theodred asks everything twice, and writes down the difference. |
| Draws His Knife, Legendary | *none* | Edmer of Hazel Chase has skinned more than deer with it. |
| Where Things Sink, Legendary | *none* | Tola knows a pool at Heronhithe that has never given anything back. |
| The Vow, Legendary | *none* | Eadgyth’s, to the earl’s son, who had the door walled up himself. |
| Every Bowl in the City, Legendary | *none* | A tenth of each, in Widowborough, to Siward the Lame. |
| Rally the Camp, Legendary | *none* | Sixty men left Stoneward behind Morcar, and none of them has gone back. |
| The Paid Blow, Legendary | *none* | Paid for at Rookmarket, in advance, by somebody with a seat to fill. |
| Crownfall, Legendary | No head has held it long, and no smith will melt it. | Ormund’s crown. Two kings have had copies made, to be ready. |
| The Light Still Follows, Legendary | It is warm, and it does not ask whose side you took. | It followed the last of the Vigil home from Hoar Field, and it is still warm. |

**Ordinary prize cards** (41)

| Thing | Was | Is now |
|---|---|---|
| Starved Flail, Uncommon | *none* | Army issue, like the hunger behind it. |
| Whistle for Another, Uncommon | *none* | Four men bought the one toll, so there is always another within call. |
| Sack and Rope, Rare | *none* | Tools of a trade that Brockmere, having no burials, has made easy. |
| Knot in the Hair, Rare | *none* | Combing will not shift it. In the Dry Stones they cut the hair and burn it. |
| Read the Warrant, Uncommon | *none* | Sealed and signed by a court that sells them by the dozen. |
| Answer in Kind, Uncommon | *none* | His last order from old King Sigeric, and nobody has changed it. |
| The Scourging, Rare | *none* | He preaches the New Words on any road the Bishop’s men are not watching. |
| Called Up, Not Asked, Uncommon | *none* | The Coldmuster levy was called for forty days. This is day two hundred. |
| Play to the Crowd, Rare | *none* | The pit at Ashcroft seats four hundred and has never once been quiet. |
| Shield Rush, Uncommon | *none* | Taught at Stoneward by a sergeant who learned it backing away from Hoar Field. |
| Five Candles, Rare | *none* | Lit at the Scar Stones for a canon who had the key to the wrong cupboard. |
| Grave-Cold, Uncommon | *none* | The cold of the Cold Graves, which were farms once. |
| Remembered Drill, Rare | *none* | The drill of old King Sigeric’s household, which he was in until the ford. |
| Ride Him Down, Rare | *none* | It worked on levies all through the war, and it works on travellers. |
| Put It to the Torch, Rare | *none* | What happened to the landings of Saint Cuthred’s Mile, one at a time. |
| To First Blood, Rare | *none* | By the old law first blood settles it, which the towns’ champions read broadly. |
| Verse, Rare | *none* | From the New Words: the dead who walk are the ones who were promised. |
| Hymn, Rare | *none* | Sung at Kiteminster to the old tunes, so that nobody notices at first. |
| Shared Penance, Rare | *none* | Grim Priory took eleven novices in the spring. |
| Unname, Rare | *none* | Read from a book that Greymouth keeps locked up, and for good reason. |
| Count the Fare, Rare | *none* | He takes no coin on Yew Sound. A wedding day will do, or a face. |
| Push of Pike, Rare | *none* | The Free Company learned it guarding silver carts out of Brockmere. |
| Salute, Rare | *none* | The salute of King Ormund’s household, which nobody living has been taught. |
| One Knock, Rare | *none* | One knock is a warning. Leave the crust at the adit and go home. |
| Shield-Storm, Rare | *none* | Beorn’s hearth-men have had two winters on the ice to practise it. |
| The Crown’s Weight, Rare | *none* | An earl’s coronet, called a crown by everyone who pays him rent. |
| Quicklime, Uncommon | *none* | Bought by the cartload at Kettlehaven, for the plague that is not there. |
| Absolve, Rare | *none* | The Grey Sisters’ last office, which she now says first. |
| Break Guard, Rare | *none* | He kept the gate at Sorrowstow shut, as sworn. That was the oath he kept. |
| Close the Trap, Rare | *none* | Three courts pay on delivery, and none of them asks how. |
| Blessing, Rare | *none* | Two abbeys sell Saint Wystan’s blessing. This is the first he has given himself. |
| Brew, Rare | *none* | Nobody at Grimham will say what goes in it, though several have brought some. |
| March, Rare | *none* | The dead of Sorrowstow have seen the new roofs, and have started to walk. |
| Gnaw, Rare | *none* | There has not been a full barn north of the Sorrow since the famine year. |
| Drowned Verse, Rare | *none* | The fourth level at Cragseam is under water. The verse comes from the fifth. |
| Stone Hand, Rare | *none* | It held out a stone hand in the porch for thirty years while the abbey sold grain. |
| The Slaver’s Net, Rare | *none* | Made for herring at Ormness, and used now for what pays better. |
| No Toll on This Side, Rare | *none* | The king’s toll ends in the middle of Coldwater Bridge. Penda’s begins there. |
| The Lash, Rare | *none* | The Barefoot of Bittermill forgive one another with it, having no priest. |
| Lifts the Veil, Rare | *none* | She has worn it since the famine winter, behind a wall. |
| At the Rod’s Length, Rare | *none* | A yard long, as the Council of Lychbridge measures a safe distance. |

### 3.3 Gear, relics, followers, boons, and services of the catalogue (`design/world/rewards.js`)

**Legendary and mythic** (26)

| Thing | Was | Is now |
|---|---|---|
| The Headsman’s Axe (gear), Legendary | It was never meant for anyone who could move. | The Headsman of Stagbridge’s. It was never meant for anyone who could move. |
| The Night Mother’s Distaff (gear), Legendary | She spins. Nobody asks what from. | She spins after dark. At Grimham nobody else does, and nobody asks what from. |
| Sword of Justice (gear), Legendary | Blunt at the tip. It was never made to thrust. | Carried before the assize at Stagbridge, blunt at the tip. It was never made to thrust. |
| Even-Hand (gear), Mythic | The Justiciar’s sword. It has never struck first, and never failed to answer. | Swithun the Justiciar’s sword. It has never struck first, and never failed to answer. |
| The Hollow Mail (gear), Legendary | The Hollow King wore it. When they opened it, that was all there was. | King Ormund’s mail. When they opened it at High Hall to bury him, that was all there was. |
| The Restless Boots (gear), Legendary | Cut from the last man of the Black Pilgrimage. He was still walking. | Cut from the last man of the Black Pilgrimage, on the Way of Ashes. He was still walking. |
| Torc of the Ring-Giver (gear), Legendary | A lord gives rings. That is what a lord is. | Jarl Beorn gave rings while he had them. This is what he kept for himself. |
| The Face-Glass (gear), Mythic | The One Who Wears Your Face carried a mirror. Now you know why. | It carried a glass out of the Sedge Levels, to practise. Thorness thought it vain. |
| The Thirteenth Key (gear), Legendary | Twelve doors in the house. The steward counted twice. | Twelve aldermen hold twelve keys to the strong-room at Lychbridge. This is not one of them. |
| Boundary Chain (gear), Legendary | Forty links. It measured every field in the hundred, and moved a few. | Forty links. Stone Abbey measured the Widow Glebe with it, and came out three farms ahead. |
| Dead Lord’s Banner (relic), Legendary | His men will follow it. So will the men who killed him. | Earl Leofric’s raven, lost at Sable Lea. His men will follow it. So will the men who killed him. |
| The Saint’s Tongue (relic), Legendary | It has not corrupted. Now and then it has something to say. | Saint Orran’s, who brought the faith on foot. It has not corrupted, and now and then it speaks. |
| The Regent’s Signet (relic), Legendary | Whoever wears it speaks for the crown. The Regent is asking where it went. | Whoever wears it signs for the boy king. Wynflaed is asking where it went. |
| The Fen-King’s Ring (relic), Legendary | Bog-gold. The finger it came off was still pointing. | Bog-gold, off one of the eleven kings Aldric beat. The finger it came from was still pointing. |
| The Midwife’s Knife (relic), Mythic | It cut the cord for half the valley. The Night Mother wants the rest. | It cut the cord for half of Grimham. The Night Mother wants the other half. |
| The Ferryman’s Coin (relic), Legendary | You were given it for the crossing. You have not crossed. | Given for the crossing of Yew Sound, by a ferryman who takes no coin. You have not crossed. |
| The Black Charter (relic), Mythic | The first law, older than the realm. Every later law is a gloss. | Aldric’s eight wardens put their names to it at High Hall. Every law since is a gloss. |
| The Fallen Paladin (follower), Legendary | He still says the office every dawn. Nobody is listening. He knows. | The last of the Vigil. He still says the office every dawn, to nobody, and he knows it. |
| The Revenant Knight (follower), Legendary | He got up for one reason. He will lie down when it is done. | He stood two hundred years at a door of King Ormund’s. You told him he could go. |
| The Grave-Bride (follower), Mythic | She was promised, and buried in the dress. A promise is a promise. | Eadgyth was promised to an earl’s son and walled in wearing the dress. A promise is a promise. |
| The Hungry Child (follower), Legendary | It was sitting by the road. It has not grown, or stopped eating. | It was sitting at the gate of Saint Cyneburh’s. It has not grown since, or stopped eating. |
| Master-Stroke (boon), Legendary | One blow, practised until it is the only thing you are sure of. | Ordgar of Ormbrook’s third pass, practised until it is the only thing you are sure of. |
| Wolf’s-Head (boon), Legendary | Outside the law. Anyone may kill you, as they might a wolf. | Cried at the market cross in Stagbridge: anyone may kill you now, as they might a wolf. |
| The Tallyman’s Mark (boon), Legendary | Every account in the realm, kept on one stick. He has cut your notch. | The Council of Lychbridge has cut you a stick. It hangs between two kings’. |
| The Patience of Stones (boon), Mythic | The stones on the heath were men once, who learned to wait. | The Bleak Sisters were women once, they say at Ravenden, who learned to wait. |
| The Smith Under the Hill (service), Legendary | He does not work iron. Iron, he says, has not suffered enough. | The smith under Chalk Barrow does not work iron. Iron, he says, has not suffered enough. |

**Ordinary** (23)

| Thing | Was | Is now |
|---|---|---|
| Sword of the Order (gear), Rare | The order is gone. The sword has not been told. | The Vigil ended at Hoar Field. The sword has not been told. |
| Barrow Blade (gear), Uncommon | Green with a rust that is not rust. | Out of a mound in the Cold Graves. Green with a rust that is not rust. |
| Saint’s Finger (gear), Uncommon | There are eleven of these in the diocese. All genuine. | There are eleven of Saint Wystan’s fingers in the See alone. All genuine. |
| The Tax Roll (relic), Uncommon | Every hearth in the shire, and what each can be made to bear. | Every hearth in the Vale of Stagbridge, and what each can be made to bear. |
| Thief-Taker’s Book (relic), Uncommon | Names, marks, and prices. Yours may be in it. | Ulfric’s: names, marks, and what each of three courts will pay. Yours may be in it. |
| The Abbot’s Seal Matrix (relic), Rare | Bronze, the size of a plum. It has forgiven more men than the abbot. | Grim Priory’s seal, bronze, the size of a plum. It has forgiven more men than the Prior. |
| The Pretender’s Head (relic), Rare | In a sack, in salt. Half the country will pay to be sure. | Somebody who claimed High Hall, in a sack, in salt. Two courts will pay to be sure. |
| The Witchfinder’s List (relic), Uncommon | Forty names. Some of them have even done something. | Oslac’s forty names for next year. Some of them have even done something. |
| The Company’s Pay Chest (relic), Rare | Three months’ pay for two hundred men. They are counting the days too. | Three months’ pay for the Free Company at Ironwall. They are counting the days too. |
| Unsigned Pardon (relic), Uncommon | The king’s mercy, with a gap where the sinner goes. | King Oswin’s mercy, sold blank at Stagbridge, with a gap where the sinner goes. |
| Letter of Credit (relic), Uncommon | A banker’s promise. Good wherever the banker is still believed. | On the Council of Lychbridge. Good wherever the Council is still believed. |
| The Beggar King’s Mark (relic), Uncommon | A chalk sign on your coat. Every beggar in the realm can read it. | Siward’s chalk on your coat. Every beggar from Widowborough to the coast can read it. |
| Pilgrim Badges (relic), Common | Lead, a penny each, one from every shrine. Proof you went. | Lead, a penny each: Orran, Wystan twice, Edmund, Cuthred. Proof you went. |
| Share in a Ship (relic), Rare | A twelfth of a cog you have never seen. She is said sound. | A twelfth of the Good Hope, out of Brackmouth. She is said sound. |
| Deed to Somewhere (relic), Uncommon | A tollhouse, three fields, and a mill. You have never been there. | A tollhouse, three fields, and a mill, in the Fallow Furlongs. You have never been there. |
| The King’s Shilling (relic), Common | You took it. That is all the law needs to know. | Oswin’s head on one side. You took it, and that is all the law needs to know. |
| The Palmer (follower), Uncommon | He has been to the far shrine twice. Nothing has happened yet. | He has walked the Way of Saint Orran twice. Nothing has happened yet. |
| The Hedge-Priest (follower), Uncommon | No bishop ordained him. He says God did not wait for the paperwork. | He buries people in Brockmere, where no ordained man may. He is never short of work. |
| The Abbess in Exile (follower), Rare | Her house was dissolved. She was not. | Her house was Saint Hild’s, which went down a mine. She was away that morning. |
| The Hungry Clerk (follower), Rare | He knows every law in the realm, and has eaten well under none. | He knows the law of all eight realms, and has eaten well under none. |
| Blessed of the Road (boon), Common | A wayside saint with no nose. He has seen everybody off. | Saint Wend, in a niche at the landing, with no nose. He has seen everybody off. |
| Sanctuary (service), Uncommon | Forty days by the old law. Nobody has ever been let stay forty. | Forty days, by Saint Wend’s law. Nobody has ever been let stay forty. |
| Buy a Name (service), Uncommon | A dead man’s papers. He died of something that is not catching. | A dead man’s papers, out of Kettlehaven. He died of something that is not catching. |

### 3.4 Places (`design/world/places.js`)

**Kinds of place and states** (13)

| Thing | Was | Is now |
|---|---|---|
| Old capital, Legendary | Two banners on one wall, and the crown under neither. | Oswin’s banner and Sigeric’s on one wall, and the crown under neither. |
| Penitents’ stair, Legendary | A thousand steps, cut by people who took pain for a currency. | A thousand steps up to Saint Orran’s cell, cut by people who took pain for a currency. |
| The house that was not there, Legendary | It was not on this road yesterday. Dinner is laid for you. | It was not on Fallow Moor yesterday. Every window is lit, and dinner is laid for you. |
| The Hollow Court, Mythic | The king is dead. Court is still held, and attendance is not optional. | King Ormund is two hundred years dead. Court is still held, and attendance is not optional. |
| The Dead Men’s Fair, Mythic | One night a year the dead sell what they died with. | One night a year, on the ice below the Winter Minster, the dead sell what they died with. |
| Garrison, Common | A wall of shields is only as brave as its worst man. | Some king built the wall, and no king has paid for it in three years. |
| Battlefield, Common | Yesterday it was a barley field. The barley lost as well. | It was a barley field before the war. The barley lost as well. |
| Ice road, Uncommon | The lake is the road until spring, and spring has a say. | The water is the road until the thaw, and the thaw is later every year. |
| Toll bridge, Common | One way across, and a man paid to count what crosses. | One way across, and a man who bought the right to count what crosses. |
| Wayside shrine, Common | A saint in a niche, a candle stub, and somebody’s unanswered prayer. | Saint Wend in a niche, a candle stub, and somebody’s unanswered prayer. |
| Barrow field, Common | Kings under grass, buried with everything but company. | Eleven kings lost to Aldric, and lie under grass with everything but company. |
| Burnt land, Common | Somebody’s army went through. It does not much matter whose. | Four armies went through in the war. It does not much matter which was last. |
| The Black Pilgrimage, Mythic | Ten thousand penitents, and the place is in their way. | Ten thousand penitents bound for the Way of Ashes, and the place is in their way. |

**Enemy lines as first proposed in this file, brought in step with `foes.js`** (26). No new wording: each is the line the enemy has in `foes.js` now.

| Thing | Was | Is now |
|---|---|---|
| The Reeve’s Champion | Paid by the town to lose to nobody from out of it. | Trial by combat is still law in all eight realms, and every town keeps a man for it. |
| The Slaver and His Crew | He pays for the living, by the head, and never asks whose. | Ketil buys the prisoners nobody will ransom, and pays for them on the quay at Ormness. |
| The Toll-Breaker | He collects on the far bank, where there is no toll. | Penda has the far end of Coldwater Bridge, where there is no toll, and collects it. |
| The Men-at-Arms | Paid, fed, armoured, and bored. | Paid, fed, armoured, and bored: there are not many left of whom all four are true. |
| The Levy | Called up, not asked. | Called up for forty days, some time last year. |
| The Gaoler | Every key on the ring fits something better left shut. | He keeps the cells under Oakgarth, and every key on his ring fits something better left shut. |
| The Relic-Thief | He believes in the saint. He believes more in the price. | He believes in Saint Wystan, and more in what Hazel Priory will pay for a finger of him. |
| The Flagellants | They have started on themselves and are looking for company. | Somebody’s sins spoiled the harvest. They have begun with their own and want company. |
| The Inquisitor | He only asks questions. The answers are your affair. | Canon Theodred of Greymouth only asks questions, and asks each of them twice. |
| The Fallen Paladin | The light still follows him. It has stopped approving. | Six hundred of the Vigil went to Hoar Field. He walked home, and the light came with him. |
| The Verderer | He knows every deer by sight, and now he knows you. | Edmer knows every deer in Hazel Chase by sight, and now he knows you. |
| The Bog-Witch | She does not curse. She puts things where they sink. | Tola of Heronhithe does not curse. She puts things where they sink, for one family or another. |
| The Winter Pack | Grey, thin, and in no hurry at all. | They came south through Snow Gap the winter the fires at Redward went out, and are in no hurry. |
| The Revenant Knight | His lord is two hundred years dead. Nobody has relieved the watch. | King Ormund set a knight at each of his three doors, and died without relieving them. |
| The Grave-Bride | Buried in the dress, a week before it was needed. | Eadgyth came to the Winter Minster to marry the earl’s son, and was walled in wearing the dress. |
| The Knocker | A light where no miner is, and a tapping that counts. | At Stormsump and at Scarlode it taps before a fall, once for every man who will be under it. |
| The Beggar King | He taxes every bowl in the city and has never held one. | Siward the Lame takes a tenth of every bowl in Widowborough and has never held one. |
| The Bone-Saint | Hands still joined. Whatever it prays to has begun to answer. | Hollowness prayed to her for thirty years to make the earl lie down, and she has got up herself. |
| The Ferryman | He remembers every fare. He has had the time. | He has rowed Yew Sound since before there was a bishop, and he remembers every fare. |
| The Wrecked Crew | Half-drowned, robbed of a ship, and looking at your lamp. | The crew of the Good Hope, aground off Arness by a false light, and looking at your lamp. |
| The Hierophant | A bone mask, and behind it someone who read the wrong book properly. | He was a canon at Greymouth, and had the key to the wrong cupboard. |
| The Host | He is delighted you could come. He is always delighted. | Every window of his house on Fallow Moor is lit, and nobody local has been in it twice. |
| The Outlaw Chief | He leads because nobody has yet beaten him before the others. | Morcar was a captain at Stoneward until he walked out with the gate money and sixty men. |
| The Plague Doctor | A beak full of herbs, and a rod to keep you at its length. | The Council pays Master Botwulf by the day to say there is no plague in Kettlehaven. |
| The Townsmen | Decent people, with torches, doing what decent people do in a crowd. | Decent people, with torches, in a year when every town has somebody to blame. |
| The Assassin | Somebody paid in advance. She is thorough about earning it. | Hunith of Rookmarket is paid in advance, by aldermen, and has never had a complaint. |

## 4. Small facts that a card stated first

The bible stays the reference, so these are repeated in `NAMES.md`. Strike a line here and the fact goes with it.

- Widow Mere has shown no ripple for three years (Still Water).
- A barber cut for nine days at Slate Camp after Cross Mead (The Still Hand).
- The great bell at Stagbridge (The Long Breath). The block in the yard there was turned over last year (The Notched Block). Outlaws are cried at its market cross (Wolf’s-Head).
- The pit at Ashcroft seats four hundred (Play to the Crowd).
- The bell at Candlestow struck thirteen in the Long Night (The Thirteenth Hour).
- Hollowness burns a candle for Saint Werburh every night (The Last Candle). Its rent is due four times a year (Tribute).
- Sixty men left Stoneward with Morcar (Rally the Camp, The Outlaw Chief).
- The reavers leave one man alive in each village (Let One Go to Tell It).
- Yarrowmark met the king’s horse at Sable Lea and broke his line. Four hundred of Widowborough died there (Meet the Charge, Rout, The Butcher’s Bill).
- The well at Bittermill went sour the year of the battle (Sour the Well).
- There was blight in the rye round Arnbridge the summer after the Rider came. His glass ran out there on the third night (Blight, The Glass).
- The Way of Ashes is trodden a foot lower than the fields (Trample).
- Saint Orran’s cell stands at the top of a thousand steps. It is not on the map yet (Penitents’ stair).
- The dead sell their goods one night a year on the ice below the Winter Minster (The Dead Men’s Fair).
- The Bleak Sisters were women once, as Ravenden tells it (The Patience of Stones).
- Stone Abbey measured the Widow Glebe with a chain and came out three farms ahead (Boundary Chain).
- The Good Hope, out of Brackmouth, went aground off Arness by a false light (The Wrecked Crew, Share in a Ship).
- The gaoler’s cells are under Oakgarth, where the Countess’s boy is locked in at night (The Gaoler, What the Keys Are For).
- The abbess in exile was of Saint Hild’s, and was away the morning it fell (The Abbess in Exile).
- The physicians who buy bodies are at Lychbridge (The Resurrection Men).
- The old blood price for a free man was forty shillings (Blood Price).
