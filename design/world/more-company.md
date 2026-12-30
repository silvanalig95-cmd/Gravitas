# More company: followers and gear, second round

> Written on 29 December 2026, before the build. The game had 10 followers and 58 pieces of gear. The designer asked for more variety, above all in followers. This page is the brainstorm: more is written down than was built, and every row says whether it was built or cut, and why. The data in `play/game/data/sheet.js` counts where the two differ; `play/game/company.test.js` lists, for every thing built, where a run can get it.

## What the old ten do, and what was missing

- All ten bring one card. Three of them lower the risk of a camp. Nothing else outside a fight was in the rules: the `later` lines in the data were never run.
- A character leads 1 follower and 1 more for every 2 points of Presence: 1 for the Penitent and the Huntsman, 3 for the Sergeant. So every follower stands in the place of another one.
- Missing: followers that act on the road, in a camp, in a town, on the errand board, on prices, on Burdens; followers with a price or a risk; followers that change over time; animals other than the hound.

## The rules a follower or a piece of gear can now use

Each is a small named rule in `run.js` (section “the company”), and each has one sentence in the rules text.

| Rule | In words |
|---|---|
| a card | as before: a card of its own in your deck |
| a standing effect | a condition on every fight (the engine’s fight terms): the enemy starts with Hex, breaks sooner, you see its next cards |
| camp | more Health each night, a Burden lifted each night, no camp at all |
| the road | a way of 2 days or more takes 1 day fewer (over land, or only on a path, a ford or a pass), or every way takes 1 day; the kind of sites further off is known; what is behind a door is shown; no toll at a crossing |
| carrying | the Mule holds a second piece of Pack gear |
| towns | prices up or down, a town tells more, a kind of service refuses you, old gear is bought from you |
| errands | more coin for a promise kept, more days for a promise |
| a wage | after every 3rd fight you win, pay or the follower leaves |
| a share | coin from every fight you win goes to the follower |
| leaves | when you yield, when Guilt is added to your deck, when your Health is low at the end of a fight, when the work is done |
| two who do not travel together | when one joins, the other leaves |
| grows | after a stated deed, the follower’s card is upgraded, or the wage ends |
| a trophy | a named thing is given only by the enemy it belonged to, slain |
| used up | a Pack piece that is gone after it has worked once |
| not in every place | a hire that stands in one of two or three such places, so that a follower is met and not stocked |

## Followers

Tier: 0 Common, 1 Uncommon, 2 Rare, 3 Legendary, 4 Mythic. “Built” rows are in the game.

| Name | Tier | In the fight | On the road and in towns | Costs or risks | Found | Line | |
|---|---|---|---|---|---|---|---|
| The Pack Mule | 0 | nothing | Carries a second piece of Pack gear | Bolts with its load if a fight ends with your Health at 5 or less | the farrier, the sledge camp; the event “The Mule at the Mill” (towns and holds) | It has carried three masters to market and one to the churchyard, at the same pace. | built |
| The Gutter Boy | 0 | Quick Fingers: coin and a card, once a fight | The first time you enter a village, a town or a city: 3 coin, and you are told the kind of 2 more sites. Grows: after the 4th such place his card is upgraded | Yield, and he is gone with 5 of your coin | the stalls (one stall in 2 has him); the event “A Boy on the Well” (towns) | Nine years old, or fourteen. He has never been asked. | built |
| The Sexton | 0 | Say the Words: Guard and 1 Nerve, once a fight | Each night in camp lifts 1 Dread or Doubt | Leaves if Guilt is added to your deck | the shrine (one in 3); the event “The Churchyard” (holy and ruined land, towns) | He knows where everyone is. It is a small parish, underneath. | built |
| The Alewife | 0 | Last Orders: a blow that Weakens | Each night in camp heals 3 more | Takes 2 coin from every fight you win | a place to rest (one in 3); the event “The Last Barrel” (towns, holds, war land) | She has thrown out bigger men than you, and she watered their beer first. | built |
| The Runaway Novice | 0 | The Psalter: Guard, and you see the enemy’s next cards | She can read: you see what is behind every door before you open it | No shrine sells you anything while she is with you | the hospice (one in 2); the event “The Abbey Wall” (holy land) | She left the abbey over the wall. She kept the psalter. | built |
| The Raven | 0 | Go for the Eyes: the enemy’s attacks lose damage this round | You know the kind of every site within 2 moves | None, but it is a place taken | the charcoal sled; the event “A Bird on the Gibbet” (war and ruined land) | It followed an army for the food and stayed for the conversation. | built |
| The Poacher’s Daughter | 1 | From the Trees: damage and Bleed | A path, a ford or a pass of 2 days or more takes 1 day fewer. Grows: after 6 fights won with her, her card is upgraded | None | the dew pond; the event “A Girl in the Wood” (wild land) | She can put an arrow through a wedding ring. She was asked not to. | built |
| The Pedlar | 1 | Something in the Pack: draw 2, once a fight | Buys the gear you replace for half its price; gear costs you a fifth less | None; he does not fight | the tinker (one in 2); the event “The Pedlar’s Cart” (any land) | Ribbons, needles, and a saint’s tooth, if you are the sort who asks. | built |
| The Journeyman Smith | 1 | nothing | After every 3rd fight you win, he upgrades 1 card for 4 coin | After 4 upgrades he leaves a master, and leaves you a weapon | the smith (one in 3); the event “The Journeyman’s Fire” (any land) | Three years on the road before the guild calls him master. This is the third. | built |
| The Straggler | 1 | Old Drill: damage and Guard | nothing | Runs with 10 of your coin if a fight ends with your Health at 8 or less | the muster field (one in 2); the event “A Man with No Company” (holds and war land) | He fell behind his company on purpose. He says the company fell behind first. | built (the old Deserter; the name is taken by a starting character) |
| The Plague Doctor | 1 | The Lancet: Bleed, and you heal | After every fight you win, 1 Wound is removed | A wage: 4 coin after every 3rd fight | the surgeon’s wagon; the event “Fever in the Street” (towns, war land) | The beak is stuffed with herbs. So, he believes, is the problem. | built |
| The Gleeman | 1 | A Verse About You: Fear on the enemy, Nerve for you | A promise kept pays 6 coin more and 1 Nerve | Yield, and he sings it: 1 Shame | the waystation, the landing stage; the event “A Singer at the Fire” (any land) | He is making a song about you. You were not consulted on the tune. | built |
| The Moneylender’s Bruiser | 1 | What Is Owed: a heavy blow | He comes with a loan: 30 coin and 2 Debt | Leaves the day no Debt is left in your deck | the tally-man’s hut; the event “The Lender’s Table” (towns, under the ground) | He is here to see that nothing happens to you. Until it is paid. | built |
| The Poor Knight | 2 | Lance Couched: a heavy blow, heavier in round 1 | nothing | Leaves if you yield or if Guilt is added. Grows: beat a lord with him and his card is upgraded | the armourer (one in 2); the event “The Tiltyard” (holds and towns) | No land, one horse, and a name he insists on in full. | built (the old Hedge Knight; that name is an enemy’s) |
| The Destrier | 2 | Under the Hooves: a blow and Fear | A way over land of 2 days or more takes 1 day fewer | Fodder: 3 coin after every 3rd fight, or it is sold. Does not travel with the Pack Mule | the farrier; the event “A Horse Nobody Rides” (war land, holds, wild land) | Bred to run at spears. Nobody has asked what it thinks of that. | built |
| The Cunning Woman | 2 | The enemy starts every fight with 4 Hex | nothing | Maximum Nerve 1 lower. No shrine sells to you. Does not travel with the Pilgrim, the Hedge-Priest or the Abbess | the lantern at the prow; the event “The Woman from the Fen” (water, wild and uncanny land) | She came out of the fen for you. She has not said why. | built (the old Bog Witch; that name is a lord’s) |
| The Catchpole | 2 | Every enemy that can break breaks 4 Health sooner (a lord that cannot break still cannot) | The chance of a broken enemy to get away is 15% lower | A wage: 5 coin after every 3rd fight. When he joins, the Straggler is taken in for 12 coin | the muster field (one in 2); the event “The Catchpole” (towns and holds) | Paid on delivery. He has never asked what happens after delivery. | built (the old Thief-Taker; that name is a lord’s) |
| The Quiet Woman | 2 | The Quiet Knife: a small blow through Guard. Against the lord of a land, the lord starts with 8 Hex and plays no card in round 1 | nothing | A wage: 8 coin after every 3rd fight, in advance of nothing | the sutler (one in 2); the event “A Woman at the Next Table” (towns, holds, outcast land) | You hired her in a crowd and could not afterwards describe her. | built |
| The Abbess of Saint Hild’s | 3 | Her Rule: Guard, and a Burden in your hand is set aside | No follower asks a wage or fodder. Shrines cost you half | Leaves if Guilt is added. Does not travel with the Hedge-Priest or the Cunning Woman | the station of the stone (one in 2); the event “The Nuns in the Barn” (holy, ruined and wild land) | Her house went down a mine at matins. She was away that morning. | built |
| The Hungry Child | 3 | nothing | After every 3rd fight you win it eats 1 card of your choice, a Burden included | With 10 cards or fewer it eats your Maximum Health instead: 2 each time. It does not leave | the event “The Child at the Gate” (holy, ruined and uncanny land) | It was sitting at the gate of Saint Ysmere’s. It has not grown since, or stopped eating. | built |
| The Pale Horse | 4 | The Pale Horse: Fear, and the enemy loses its round, once a fight | Every way takes 1 day | Healers and inns sell you nothing. No other animal stays | only from the Pale Rider, slain as the lord of a land | It asked nobody the way to Arnbridge. It knew. | built |
| The Sergeant of Stoneward (Brannok) | 3 | Numbers on Companion cards +2 | nothing | a wage | a garrison | Has cleared up other men’s mistakes since Hoar Field. | cut: only a number |
| The Banner-Bearer | 2 | nothing | 1 more follower | leaves if you yield | a muster | He has carried it through four defeats. He does not count those. | cut: a character with room for 1 could never take him. The idea went into gear (the Raven Banner, the Straw Crown) |
| The Hostage | 2 | In a fight against the lord of a land the enemy plays no card in round 1 | Beat the lord of a land with him: 45 coin, and he goes home | When he joins, your Favour with the realm you stand in falls by 1. Leaves if you yield | the event “A Boy in Good Boots” (holds, ruins, war land) | Somebody’s second son, in good boots. His house pays on delivery, and the realm knows who has him. | built (first cut as an errand that walks beside you; built as a follower who is paid for when a lord falls) |
| The Heretic Preacher | 1 | a card | a crowd in towns | shrines refuse you | a town | He has read the book himself. That was the first offence. | cut: too near the Hedge-Priest |
| The Charcoal-Burner | 1 | a card | the risk of a camp does not rise with the nights | waits outside towns | a forest | He has not spoken since Lammas. Nothing has needed saying. | cut: a fourth keeper of the watch |
| The Ox | 0 | nothing | carries | eats for two | a mill | He was told once to hold a door. They found him there in spring. | cut: the Mule does it |
| The Pensioner | 0 | a card | teaches, then stops | leaves when done | a garrison | Thirty years in the line. He has opinions about your footwork. | cut: the same arc as the Journeyman Smith |
| Light-Fingers | 1 | nothing | lifts 1 ware from a stall | taken if she fails | a town | She will give your purse back at the end. Most of it. | cut: needs a new action on the shop screen |
| The Duellist’s Second | 1 | nothing | shows a fight before you choose it | leaves over a Foul card | a town | He holds the coats, counts the paces, and writes to the widow. | cut: needs a sheet before the fight |
| The Hawk | 0 | a card | scouts | none | a mews | — | cut: a second bird, the Raven scouts |
| The Revenant Knight | 3 | the Dead wait a round | keeps every watch | lies down when his killer is dead | a fallen hall | He stood two hundred years at a door of King Ormund’s. You told him he could go. | cut: he is the lord of High Hall in the build |
| The Fallen Paladin (Ceolwulf) | 3 | a strong card | holy doors | drinks his wage | a road | The last of the Vigil. | cut: he is a lord in the build |
| The Grave-Bride (Eadgyth) | 4 | Fear on every enemy | no living follower stays | Maximum Health each land | the Winter Minster | A promise is a promise. | cut: she stands in enemy lines of the build |
| Sister Odelis | 3 | kills at half Health | heals in camp | ends you at 5 Health | Marvane | She found a quicker way. | cut: she is the Grey Sister, an enemy of the build |

## Gear

Slots: hand, off hand, worn, feet, charm, pack. Before this round the working pieces were, by slot and tier (Common, Uncommon, Rare, Legendary): hand 3/6/2/1, off hand 3/3/1/1, worn 2/5/2/1, feet 2/2/2/0, charm 2/3/3/0, pack 4/1/1/0, and no Mythic piece.

| Name | Slot | Tier | What it does | Drawback or condition | Found | Line | |
|---|---|---|---|---|---|---|---|
| Bailiff’s Tipstaff | hand | 1 | Every enemy that can break breaks 4 Health sooner | Your attacks deal 1 less | shops, caches and spoils | The crown on the end is brass. It still counts. | built |
| Sword of the Order | hand | 2 | The Sword Remembers: damage that grows with the Oath cards in your deck | Breaks if Guilt is added to your deck | shops, caches and spoils | The Vigil ended at Hoar Field. The sword has not been told. | built |
| The Headsman’s Axe | hand | 3 | No Second Stroke: a great blow against an enemy that does not attack | Guard from your cards 2 lower | the spoils of lords and the rarest caches | The Headsman of Dorvel’s. It was never meant for anyone who could move. | built |
| Even-Hand | hand | 4 | Attacks +3, Guard each round +4, and The Answer: a blow that triples if you lost Health last round | 2 less Effort in round 1: it has never struck first | only from the Revenant Knight, slain as the lord of a land | Swithun the Justiciar’s sword. It has never struck first, and never failed to answer. | built |
| Leper’s Clapper | off | 1 | No toll at a crossing. Camp risk 10 lower | Prices a quarter higher | shops, caches and spoils | Three boards on a cord. The road empties ahead of it. | built |
| Wisp-Jar | off | 2 | A light. At the start of every fight you see the enemy’s cards of rounds 1 to 3 | Maximum Nerve 1 lower | shops, caches and spoils | The light in it was going somewhere when it was caught. | built |
| Regicide’s Dirk | off | 2 | The Quiet Thrust. Against the lord of a land, the lord starts with 8 Hex | You cannot yield any fight | shops, caches and spoils | It has only ever been used once. Once was a great deal. | built |
| Fowler’s Net | off | 2 | Throw the Net: the enemy loses its Guard and its round, once a fight | none; it takes the off hand | shops, caches and spoils | Made for geese. Geese are stronger than they look. | built |
| The Raven Banner | off | 3 | With 2 followers or more: Companion numbers +3 and 2 Guard each round | Yield, and it is taken from you | the spoils of lords | Lost with Earl Hargund at Sable Lea. The march would give a great deal to have it back, and has nothing to give. | built |
| Traveller’s Cloak | worn | 0 | Each night in camp heals 2 more | no armour | shops, caches and spoils | Wool, grease, and the smell of every inn since. | built |
| Pilgrim’s Weeds | worn | 0 | No toll at a crossing. Shrines a quarter cheaper | no armour | the station of the stone (8 coin), shops, caches and spoils | Grey wool and a tin shell. Stops nothing but questions. | built |
| Winding Sheet | worn | 2 | 3 Guard each round. No Dread is added to your deck outside a fight | No healer sells you anything | shops, caches and spoils | It was cut for somebody. They may want it back. | built |
| Drowned Man’s Mail | worn | 2 | 5 Guard each round | Each ford, ferry or bridge you cross adds 1 Fen-Water | shops, caches and spoils | It has never dried. It will not start now. | built |
| Thelan’s Shirt | worn | 3 | With a Wound in your deck: attacks +3. Maximum Nerve +1 | Maximum Health 5 lower | only from the Flayed Prior, slain as the lord of a land | The Flayed Prior of Grim Priory wore it under the other one. He had thirty monks. | built |
| Fen Pattens | feet | 0 | A path, a ford or a pass of 2 days or more takes 1 day fewer | none | shops, caches and spoils | Boards strapped under the foot. Graceless, and dry. | built |
| Gilt Spurs | feet | 1 | The chance of a broken enemy to get away is 10% lower | Prices a tenth higher: a knight pays a knight’s price | shops, caches and spoils | Knighthood, by the pair, from a man who asked no questions. | built |
| The Restless Boots | feet | 3 | Every way takes 1 day. 1 more Effort in round 1 | You cannot make camp | the spoils of lords and the rarest caches | Cut from the last man of the Black Pilgrimage, on the Way of Ashes. He was still walking. | built |
| Brass Signet | charm | 0 | Prices a tenth lower | none | shops, caches and spoils | Some merchant’s. It still gets you served ahead of the queue. | built |
| Saint’s Finger | charm | 1 | The Eleventh Finger, a Litany. Shrines a quarter cheaper | none | shops, caches and spoils | There are eleven of Saint Velian’s fingers in the See alone. All genuine. | built |
| Straw Crown | charm | 2 | You lead 1 more follower | The lord of every land hits 1 harder and has 10 more Health | shops, caches and spoils | The harvest king wears it for a day. Then the harvest is brought in. | built |
| Torc of the Ring-Giver | charm | 3 | You lead 1 more follower. Companion numbers +1 | After every 3rd fight you win, 2 coin for each follower | only from the Jarl, slain as the lord of a land | Jarl Thrand gave rings while he had them. This is what he kept for himself. | built |
| The Lender’s Coin | charm | 3 | Borrowed Time, a Held card: in the round you play it you cannot die, and stay at 1 Health | 1 Debt when you take it (with 20 coin), and 1 more each time the card saves you | only at the Sighting Stone, for nothing, once | From the mound at Chalk Barrow. The debt does not end when the borrower does. | built |
| The High Crown | charm | 4 | You lead 1 more follower. Maximum Nerve +1. Companion numbers +2 | The lord of every land hits 2 harder and has 15 more Health. Yield, and it is taken | only from the Hollow King, slain as the lord of a land | Ormund’s. Two kings have gone to war for the chair it goes with. Neither has sent a carpenter. | built |
| Travel Bread | pack | 0 | When a fight ends with your Health at 8 or less: 10 Health | used up | shops, caches and spoils | Twice baked. You could shoe a horse with it. | built |
| Decoy Purse | pack | 0 | When you yield, the enemy takes 8 coin at most | used up | shops, caches and spoils | Eight coppers, a lead slug, and a prayer. | built |
| Hemlock Vial | pack | 1 | Hemlock: 9 Hex for no Effort | used up when played | shops, caches and spoils | Looks like parsley. That is most of its history. | built |
| Courier’s Satchel | pack | 1 | A promise kept pays 4 coin more. Every promise you make has 2 days more | none | shops, caches and spoils | Oiled leather, and a seal nobody has dared to break yet. | built |
| The Road-Book | pack | 2 | You know the kind of every site within 3 moves | none; it takes the pack | shops, caches and spoils | The straight roads are older than the Church. Somebody drew them before anybody counted years. | built |
| Strongbox | pack | 2 | When you yield, the enemy takes no coin | Camp risk 5 higher | shops, caches and spoils | Iron-bound, and it rattles. Everybody within a mile knows that sound. | built |
| The Red Ledger | pack | 3 | The first time you enter a village, a town or a city: 10 coin | 1 Debt in your deck after every 3rd fight you win | only from the Creditor, slain as the lord of a land | Every loan of the war is in it. Valosse would like it back before anybody reads the last page. | built |
| Sigeric’s Sandals | feet | 3 | 1 more promise, Maximum Nerve +2 | shrines hate you | lords | The monk who stole a saint and walked him east. | cut: the second half needs realms in a rule |
| Courier’s Boots | feet | 1 | more days for an errand | none | shops | — | cut: the Satchel does it, and days are already given by mounts |
| Morningstar | hand | 1 | Fear on a heavy blow | none | shops | It does not need to hit twice. | cut: needs a rule in the fight engine |
| Marcher’s Longbow, Quiver of Broadheads | hand, off | 1 | a second bow and its arrows | both hands | shops | — | cut: the bow would need its own keyword |
| Iron Hand | off | 2 | keep a card when you spend Nerve | Nerve 1 lower | shops | The smith who made it asked what happened to the first one. | cut: needs a rule in the fight engine |
| Smuggler’s Cloak, Lazar’s Robe, Death Mask | worn, charm | 1 | pass for somebody | — | shops | — | cut: “passing for” is not a rule yet; the Clapper and the Weeds carry what there is of it |
| Tally Sticks | pack | 1 | take a ware for a Debt | Debt | shops | A notch for what you owe. They keep the other half. | cut: needs an action on the shop screen |
| Prisoner’s Chain, Blank Writs, Gaoler’s Keys | pack | 1 | prisoners, laws, locks | — | shops | — | cut: each needs a rule of its own that only it would use |
| The Face-Glass | charm | 4 | the enemy’s move as a card in your hand | — | the fen | — | cut: needs a rule in the fight engine |
| Hand Gonne | hand | 2 | — | — | — | — | cut: no firearms |

## After the build

What changed between this brainstorm and the game, and why. The tables above say what was built.

- **Twenty-two followers and thirty pieces of gear were built.** The game now has 32 followers and 89 pieces of gear. By slot and tier (common, uncommon, rare, legendary, mythic): hand 3, 8, 3, 2, 1; off hand 3, 5, 4, 2, 0; worn 4, 5, 5, 2, 0; feet 3, 4, 2, 1, 0; charm 3, 5, 5, 2, 1; pack 6, 4, 3, 3, 0.
- **The Hostage came back.** He was cut as an errand that walks beside you. He was built as a follower who costs Favour when taken, stops a lord's first round, and is paid for when a lord falls.
- **A follower to hire is not in every such place.** With a hire in each of the common services of a town, every inn had an alewife and every service sheet had six rows. The hires at the stalls, the shrine, the place to rest, the hospice, the tinker, the smith, the muster field, the armourer, the sutler and the station of the stone stand in one of two or one of three such places, drawn anew whenever the place lays out new offers. Each of these followers also has an event of its own.
- **Every meeting is a choice for a full company too.** Twenty-one events were written, one for each follower that is met and not won. In the first runs a character with no room left (the Penitent and the Huntsman lead one follower) got nothing from most of them, and fell behind. Six of the events were given a fourth option that asks for no room: sacks to carry at the mill, a smaller loan without the lender's man, a hold the catchpole teaches, a pass at the tiltyard post, a share for seeing nothing, the saddlebags of the horse nobody rides.
- **The Cunning Woman gives 4 Hex, not 3.** In the bot's runs she was the one follower whose runs ended below the average: half a character's Nerve and every shrine was too much to pay for 3.
- **Three hires were moved.** The bone-sorter, the house chapel and the martyrs' vault stand on no map today, so the Sexton went to the shrine and the Abbess to the station of the stone.
- **A higher breaking point reaches only an enemy that can break.** The fight engine's term would have let every lord break. The Catchpole and the Bailiff's Tipstaff say so in their text.
- **The Lender's Coin became a card.** “When you would die, you do not” needs a rule the fight engine does not have; a Held card that keeps you at 1 Health for one round does the same with what is there, and the Debt is added when it saves you.
- **The Courier's Satchel gives days, not a third promise.** The number of promises a character may hold belongs to the errand rules, which were not touched.
- **The Red Ledger charges interest.** Two Debts carried from the first day made it a piece nobody would pick up; one Debt after every third fight won makes it a loan that has to be outrun.
- **Knowledge counts at once.** The Raven and the Road-Book show the sites around you the moment they are taken, not after the next move.
- **Ferries are not rough land.** Fen Pattens and the Poacher's Daughter shorten a path, a ford or a pass; a ferry is a boat.
- **Names.** The Deserter became The Straggler and the Hedge Knight The Poor Knight (both names belong to a character or an enemy), the Thief-Taker The Catchpole and the Bog Witch The Cunning Woman (both are lords).

How far the eight characters get with and without these things, and what the bot took in its runs, is in the report of the job. `node play/game/company.test.js` checks every rule (`LIST=1` prints where each thing can come from).
