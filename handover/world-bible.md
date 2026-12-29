# World bible of Gravitas: handover (paused, unfinished)

> The two map sheets this note mentions from the scratch folder (`realms.png`, `lands.png`) are kept in `design/world/maps/`.
> This note uses the old place names. The names that count stand in `design/world/NAMES.md` and on the map.


Paused by the designer to save budget. The evidence file and the map picture are done. **`LORE.md` and `NAMES.md` are not written: no line of either exists.** What was decided for them is in sections 6 to 9 below, as working decisions that the designer has not seen. This note is written for an agent who has none of the earlier conversation.

Rules that stay: change no file of the game (`play/`, `art/`, and the files that already existed under `design/`). Add only new files under `design/world/` (`make-concordance.js`, `concordance.md`, `LORE.md`, `NAMES.md`), this note, and pictures under the scratchpad folder `shots-lore/`. Run no git command that changes anything. Do not write to project memory.

## 1. The goal, as the brief gave it

Write the first draft of the **world bible**: the lore of the game's one fixed continent, drawn out of what the game already contains, for the designer to read, correct, and choose from.

The game: a dark-fantasy card roguelike. One character (attributes, gear, followers, traits, a deck from "schools") roams a large continent site by site; fights are card fights; the run has no end and gets harder until the character dies (enemies grow with what the player does. The rule of one level every 12 days, on which the premises below were written, is gone since 2026-12-29). Late-medieval northern Europe in feel: no machines; crossbows and catapults are fine. The dead walk, hexes work, saints matter.

The designer's words that the brief quoted:

- The tone: "this harsh, tough, declining dark-fantasy world"; writing "rough and raw, and maybe also serious", with room for sarcasm and dry humour; never silly, never comic.
- On the map: "there should now definitely be interactions with that as well. Missions that you do, and especially also lore, right? That is reflected through the events, through the map, through the cards, through the flavor."
- The most important constraint: "the creative side is just awkward in terms of writing. So this game shouldn't be about writing really at all. The writing should just be flavorful ... and descriptive", and rules texts dressed in prose "sound awkward".

What follows from that, in the brief's words: the lore is **not prose to be read in the game**. It is a reference of facts, names, quarrels, and one-line flavour that keeps everything consistent. Plain, concrete, short. Small human motives (debt, hunger, inheritance, grudges, faith, fear) over grand ones. No chosen ones, no "ancient evil awakens", no prophecy, no invented apostrophe-names, no capitalised abstractions. The supernatural is rare, local, and treated matter-of-factly by the people who live with it. "If a sentence could stand in any fantasy setting, cut it."

What the brief asked for:

1. **A concordance** (`design/world/make-concordance.js` writes `design/world/concordance.md`): every proper name and every hint about the world that the content already holds, each with where it stands and its line, grouped by subject. "This is the evidence; the lore must not contradict it without saying so."
2. **A survey of the continent**, as tables in the bible and one picture: per realm its lands with kind and biome, neighbours, coast and rivers, capital and other named towns, border lands and lands that belong to nobody, days between capitals (route helpers in `play/game/world.js`), where the five starting sites lie. Picture `shots-lore/realms.png` and a `-small` copy 1600 wide.
3. **`design/world/LORE.md`**, short enough to read in fifteen minutes:
   - The premise in ten lines (what the land is, what went wrong, why it keeps getting worse, without any fixed interval, why a lone character walks it). **Three different premises** for the decline, five lines each, all fitting the evidence; recommend one; write the rest to hold under the recommendation and mark what would change under the others.
   - The eight realms, one short block each: who rules and from where, what they want, whom they hate and why (so favour with one costs favour with another), what a traveller meets (tied to the kinds of its lands and their laws), what they would pay a stranger to do, how they are declining. And the lands that belong to nobody.
   - Faith and the dead: the Church as the cards and enemies show it, its saints placed on the map (which road is whose), what the dead are and want, what hexes and the Night Mother are. Facts and limits, not metaphysics.
   - A timeline of ten to fifteen dated lines, most within living memory.
   - People: fifteen to twenty named persons, one or two lines each.
   - Places: twenty named places from the real map, with ids, one line each.
   - How it reaches the player, as samples: twenty rumours as told in a town (one line each, naming real places), ten one-line descriptions of lands, ten flavour lines for existing cards or gear rewritten to carry the world (present line beside the new one), five enemy lines. "These are the test of the whole document: if they are not good, the bible is not good."
   - Hooks: per realm six errands in one line each naming real places; the pairs of realms whose favour is opposed; one thing per realm that could visibly change on the map as days pass.
   - Names: the generator's names that clash or read weakly, each with two replacements in the same Old English stock. Propose only.
   - Open choices for the designer: at most six, each with a recommendation and what it changes.
4. **A report**: the three premises in two lines each and the pick; the opposed pairs; the open choices; what in the existing content contradicts itself; the sample lines least satisfied with; the names to change; what was not done; where the draft is thin.

## 2. The later addition from the designer

"This should absolutely also be referenced then within cards. I mean titles and artworks and flavor text, etc. So naming characters and places and groups and whatnot. This should be definitely kept in mind for any new card design, especially for legendaries and stuff like that. The legendary and mythic things are definitely named, and opponents are named also. I mean, not all of them, but like important ones and boss ones, etc."

Three pieces of work the coordinator asked for from it. **None is started.**

1. **A naming register** (in `LORE.md` or beside it as `design/world/NAMES.md`): the proper names a card, a piece of gear, a follower or an enemy may use. Per entry: the name; what it is (person, house, order, company, place, battle, relic, saint, year or event); its realm or land; one line of what is known; whether it already stands in the game (map, event, card, enemy) or is new. Enough per realm to give a card writer a choice: rulers and houses, two or three notable dead, a saint or heresy, a company or order, a battle, a relic. Names follow the map; nothing contradicts `concordance.md`.
2. **A proposal table for what exists now**: every legendary and mythic card, every legendary and mythic piece of gear, every follower of those rarities, every boss and gatekeeper enemy (from `play/game/data/game.js` and the sources in `design/cards/`). Per row: present name; whether it is already a proper name tied to the world; a proposed tie (a new proper name, or the name kept with a named owner, place or event in its flavour line and its picture subject). Mark which ordinary enemies stay generic. No mechanics words: names, flavour lines, picture subjects only. Short, dry, never comic.
3. **Three short rules for card writers** at the end of `LORE.md`: how often a common card names something (the coordinator's view: rarely; plain names such as Strike stay plain); legendary and mythic things always carry a proper name; bosses and important enemies are named persons or groups, ordinary ones need not be.

Also asked: where the three premises would change a name or a tie, say which entries depend on the choice; and in the final report put the ten strongest ties first.

## 3. What exists

| File | State |
|---|---|
| `design/world/make-concordance.js` | Done. Runs clean: `node design/world/make-concordance.js` (add `--unfiled` to print the game's prose lines that fall under no subject). |
| `design/world/concordance.md` | Done, written by the script (about 1,350 lines). Do not edit by hand. |
| `/tmp/claude-0/s/798157045424/scratchpad/shots-lore/realms.png` (4192 by 2688) and `realms-small.png` (1600 wide) | Done and looked at: realms tinted and named, rulers, capitals, cities, rivers, lakes, nobody's lands, the five starts numbered, a legend with the table of days between capitals. |
| `/tmp/claude-0/s/798157045424/scratchpad/shots-lore/lands.png` and `lands-small.png` | An extra, not asked for: every land with its id, kind and ground, every named site with its id. Useful for reading the map. |
| `design/world/LORE.md` | **Does not exist.** |
| `design/world/NAMES.md` | **Does not exist.** |

The scratchpad can be cleared at any time. Scratch scripts in `/tmp/claude-0/s/798157045424/scratchpad/lore-work/`: `render-map.js` (`node render-map.js realms` or `lands`; a canvas page in Playwright from `/opt/node-tools/node_modules/playwright`, fonts from `play/game/ui/fonts/`), `survey.js` and its output `survey.txt` (all the survey numbers), dumps of the game's text. If they are gone: the realm colours were, in realm order, `#338ced #e24d8b #e76624 #00a888 #d28e05 #9887ef #0aac23 #eb6263` on ground `#0d1014`. Checked with the dataviz skill's `validate_palette.js`: every pair of realms that share a border passes; the eight colours as a whole set do not (eight hues cannot), so every realm is also named on the map and bordered in its full colour.

**How `concordance.md` is made.** The script reads three sources and keeps them apart: the game (`play/game/data/game.js`: names, flavour lines, event texts and choices, stops and gates of the twelve kinds of land, gear, followers, traits, services; no rules text), the map (`play/game/data/world-map.js` loaded through `World.load`, plus the name tables read out of the source of `play/game/world.js`), and the catalogue under `design/` (only what the build does not hold, names and one-line descriptions, marked as not fact). `SUBJECTS` in the script is a hand-kept list of subjects, each with patterns that file a line and a hand-written "Reads as" note. A thing whose name falls under a subject brings its own line along. After the subjects come registers: every enemy, named gear and followers and traits, the names a kind of land can bear, the map by realm and land with site ids, a table of the roots the map's names are built on, the stock the names are dealt from, and a hand-written list "What contradicts what". 432 of the game's 1,150 prose lines are filed; I read all the unfiled ones once and added patterns for what they held. Known flaws: the last subject ("What lies outside the continent") has one false hit (a catalogue line with "from across the street"); the file's opening says `LORE.md` is drawn from it, and that file is not there yet; after the last change of patterns I checked the output only in parts.

The game's tests were not run: nothing of the game was changed.

## 4. `LORE.md`: planned outline, and how far each section is

Nothing is written. "Decided" means the content is settled in sections 6 to 9 of this note and only needs writing down in the plain, short form the brief demands.

| Section | State |
|---|---|
| The premise in ten lines; three premises, five lines each; the pick | Decided (section 6) |
| The eight realms and nobody's lands, one block each | Decided in outline (section 7) |
| Faith and the dead; saints placed on the map; hexes; the Night Mother | Decided in outline (section 7) |
| Timeline | Decided (section 7) |
| People, 15 to 20 | Decided as a list (section 7) |
| Places, 20, with ids | Candidates chosen (section 7); lines not written |
| Samples: 20 rumours, 10 land lines, 10 rewritten flavour lines, 5 enemy lines | **Not started.** This is the test of the document. |
| Hooks: 6 errands a realm (48), opposed pairs, one map change a realm | Pairs and map changes decided (section 7); errands not written, only a few ideas per realm |
| Names: clashes and two replacements each | Clashes found (section 8); replacements not written |
| Open choices, at most six | Candidates listed (section 9) |
| Three rules for card writers | Not started |
| Appendix: survey tables | Numbers exist (section 5); tables not yet set as markdown. Plan: a small scratch script that prints them, pasted in as an appendix so the fifteen-minute read is not spent on tables. |

Plan for length: `LORE.md` holds the bible and the appendix; the naming register and the proposal table go to `NAMES.md`.

## 5. The survey, in numbers (all from `World.route` and the baked map)

Seed 14. 2,398 sites, 82 lands, 8 realms, 272 named sites. North is ice with no way through. Site ids below are from the map.

- **Kingdom of Sorrowric**, King Oswin II, Stagbridge (1192): 17 lands, 525 sites, the east. Cities Stagbridge, Widowborough (689), Ormbrook (483). Four pilgrim roads, two stone circles, one garrison (the Marrowall March, far north-east).
- **Free Towns of Marrowric**, the Council of Lychbridge, Lychbridge (1361): 8 lands, 231 sites, the west coast. Cities Lychbridge, Kettlehaven (1879). Four of its eight lands are old roads.
- **Yarrowmark March**, Countess Aethelflaed, Ravengate (496): 9 lands, 332 sites, an arc in the north. Three garrisons: North Wardlands (Coldmuster 152) and the Pale Marches (Redward 287) face a frozen interior that belongs to nobody; the Stoneward Pale (Stoneward 1102) faces the hills in the middle.
- **Realm of Aldricmark**, King Sigeric the Younger, Brackmouth (2228): 10 lands, 316 sites, the south. City Hollowbridge (2042). Two garrisons face the hills in the middle (Cragpale 1715, Cragmarch 1948).
- **Kingdom of Brockmere**, King Thurstan the Silent, Orrangate (1660): 8 lands, 286 sites, centre and south-west. A mine (the Hild Seams, Cragseam 1384) and two battlefields that both border the See.
- **See of Greymouth**, Prince-Bishop Wulfhere, Greymouth (971): 7 lands, 214 sites, west of centre. Holds Yew Sound (Boar Staithe 352, Mire Ferry 492), the only land border with the dead.
- **Barrow Realm**, the Pale King, the Winter Minster (13): 6 lands, 129 sites, a peninsula in the far north-west. It has an old road and one town, Hollowness (169).
- **Reaver Coast**, Sea-king Osric, the Wych Chain (2084): 2 lands, 39 sites, an island off the south-east and a toehold (Fen Crossing 2009) beside Widowgate (1919) on Saint Edmund's Way.
- **Nobody**: 15 lands, 326 sites. The hills in the middle (the Grim Wolds with High Hall 1278; Cinder Causeway with the Chalk Mile-fort 1281; Thorn Edge with Slatehall 1238; the Widow Teeth with the Scar Stones 1580; Cross Fell with Scarlode 1442; the Ironwall March with Ironwall 1815, a garrison land held by no realm). The frozen interior inside Yarrowmark's arc (five ice-road lands, the Cold Graves with Frostgate Vaults 59, the North Sisters). The Briar Weald between Marrowric and the See (the Hall at High 777). Two southern islands (Hawk Forest with Redham 2379, the Ash Reaches).

Ways across borders: nobody–Yarrowmark 22, nobody–Sorrowric 20, nobody–Aldricmark 20, Brockmere–Greymouth 13, Aldricmark–Brockmere 10, Marrowric–Greymouth 8, Sorrowric–Aldricmark 8, Sorrowric–Yarrowmark 6, Yarrowmark–Greymouth 5, Sorrowric–Reaver Coast 4, Marrowric–Brockmere 3, Greymouth–Barrow Realm 2.

Days between capitals (Sor Stagbridge, Mar Lychbridge, Yar Ravengate, Ald Brackmouth, Bro Orrangate, Gre Greymouth, Bar the Winter Minster, Rea the Wych Chain): Sor–Mar 74, Sor–Yar 37, Sor–Ald 31, Sor–Bro 50, Sor–Gre 56, Sor–Bar 104, Sor–Rea 27, Mar–Yar 38, Mar–Ald 52, Mar–Bro 27, Mar–Gre 20, Mar–Bar 59, Mar–Rea 76, Yar–Ald 58, Yar–Bro 36, Yar–Gre 20, Yar–Bar 68, Yar–Rea 60, Ald–Bro 25, Ald–Gre 45, Ald–Bar 91, Ald–Rea 25, Bro–Gre 20, Bro–Bar 66, Bro–Rea 49, Gre–Bar 48, Gre–Rea 69, Bar–Rea 115.

Starts: site 1804 (the Lych Mile, Brockmere; 5 days to Orrangate), 1776 (Saint Edmund's Way, Sorrowric; 14 to Stagbridge, 13 to the Wych Chain), 2353 (Hazel Chase, Aldricmark; 9 to Brackmouth), 1228 (Saint Wystan's Way, Sorrowric, at Gallow Water on the edge of Cinder Causeway; 26 to Stagbridge), 2231 (Saint Cuthred's Mile, Aldricmark; 4 to Brackmouth).

What the battlefields border (this is the base for "who fought whom"): Sable Lea (Yarrowmark) borders Sorrowric's Widowborough Hundred. The Fallow Furlongs and the Field of Weir (both Brockmere) border the See's Flintpale Watch, Fallow Hills and Widow Glebe. Cross Mead (the See) and Sable Mead (Marrowric) border each other. Hoar Field (Barrow Realm) borders the See's Yew Sound.

## 6. The three premises, and the one I lean to

All three fit the evidence. None is written up yet.

- **A. The unpaid kingdom (my pick).** The land was one kingdom with a high king at High Hall. Two hundred years ago the line ended and his wardens made themselves kings. Their last war ran twelve years and stopped three years ago for want of money, with no treaty. Nothing has been paid since: garrisons, levies, debts, burials. Each twelfth day is reckoning day (pay, rent, toll, interest), and each one comes up short in every realm at once, so more soldiers turn robber, better armed than the last, and more of the war's dead lie without the office said over them and get up. No safe corner, because every realm fought on credit. A lone character matters because every realm needs hands that are nobody's man: its own men are owed back pay, its neighbours' men are enemies. Fits the brief best: small human motives, the supernatural local and matter-of-fact.
- **B. The long winter and the ones who ride ahead.** The ice is coming south; harvests have failed since "the famine year"; the Pale Rider ("Not Death. One of the ones who ride ahead and make the arrangements") and the Famine are abroad because a great dying is being arranged. The twelve days are a turn of the Rider's glass. Well supported (the Long Night, the Road Preacher, the ice-road lords) but nearer to a cosmic cause than the designer asked for.
- **C. The dead king's claim.** The Barrow Realm grows: every unburied field declares for the Pale King, who is the old high line come back for its seat ("Every barrow in the land faces this chair"). Gives the map a moving front, but it is the nearest of the three to "ancient evil awakens", which the brief forbids.

What depends on the choice: under A the Pale King is a recent, small man (see section 7) and the Pale Rider and the Famine are rare omens with bodies. Under B the riders become the centre and need names, an order and places; entries that change: the Pale Rider, the Famine, the Plague Cart, the Pox, the Road Preacher, the Winter Pack, and the cards The Appointed Hour, The Glass, Empty Bowl, and in the catalogue The Thirteenth Hour and The Hunger. Under C the Barrow-King becomes the old high king or his heir; entries that change: the Barrow-King, the Hollow King, The Hollow Mail, the Pale Crown, The Hollow King's Seat, Crownfall, Tribute, the Grave-Bride, the Revenant Knights, the Barrow-Wights, Hoar Field.

A name for the twelve-day beat ("a reckoning") is my invention; twelve recurs in the content (twelve stones, twelve doors, a parish of twelve) but no such word does. Offer it as an open choice.

## 7. Working decisions for the lore (mine; unwritten; the designer has seen none)

Everything here goes past the evidence unless a quote is given. Mark it so when writing.

**The dead kings, told apart.** The content has four and the map a fifth, never distinguished (see section 8). Proposal: the King Under the Hill is the oldest (six hundred years; a lender; put him under Chalk Barrow, 1678). The Hollow King is the last high king, two hundred years dead, whose seat is High Hall (1278); "When they opened it, that was all there was." Barrow-wights are any old chief in any barrow. The Barrow-King and the map's Pale King are one: the earl of the north-west, who died in the famine winter about thirty years ago and had his household walled in with him at the Winter Minster ("He was buried with his court. They were not asked"); the Pale Crown is already his in the game. Hollowness is a town of living tenants who pay him rent.

**What the dead are (limits).** They keep doing what they did. Folk rule to state as fact with exceptions: the dead get up over something owed, to them or by them (a watch not relieved, pay, a wedding, an apology), or where nobody said the office over them; settle it and they lie down. This ties the dead to the game's debts and oaths without metaphysics.

**The war (call it the Heirs' War; people say "the war").** Oswin II of Sorrowric claimed the high seat. His northern march refused to strip its wall for him and became the Yarrowmark March (Sable Lea; Sorrowstow, 393, burned with its gates barred, which is where the Ashen Host comes from). Aldricmark claims the seat by blood from Aldric; its old king fell at "the ford" (put it on the Coldwater near Hollowbridge). Brockmere went for the See's mines in the Fallow Hills (the Fallow Furlongs, the Field of Weir) on a saint's truce day, and its king was shut out of the Church; he keeps a vow of silence until absolved (the by-name "the Silent"). The See and the Free Towns fought over tithe and witchfinders (Cross Mead, Sable Mead). Nobody won; a lost soldier still "asks who won".

**Realms, one line each.** Sorrowric: biggest, lives off pilgrims and sold tax farms, cannot pay its garrisons, wants its march and the high seat. Marrowric: towns on the old roads, lenders to every king, want debts paid and no tithe. Yarrowmark: a widow holding a wall with a levy kept past its forty days ("This is day two hundred"); her son is a hostage at Stagbridge. Aldricmark: a boy king run by his mother, wants a victory and High Hall. Brockmere: silver gone, king silent and unabsolved, crown in pawn at Lychbridge, no burials with the office, so its battlefields are the worst. The See: sells burial and pardon to pay soldiers, lost Hoar Field nineteen years ago, and its own saints are getting up (the Pale Saint, the Weeping Saint, the Bone-Saint). Barrow Realm: a dead earl who wants tribute, correct forms and recognition; it cannot make anything new and is running out of living tenants. Reaver Coast: Osric is Oswin's passed-over younger brother (the names alliterate, as real houses did) with ships from across the water; wants his inheritance. Nobody's lands: the burnt heart of the old kingdom; Ironwall is held by the Free Company as its own; the frozen interior holds a jarl whose ships froze in ("The ones who stayed when the river froze") on the Arn.

**Opposed pairs.** Strong: Sorrowric–Yarrowmark, Sorrowric–Aldricmark, Sorrowric–Reaver Coast, Brockmere–See, See–Marrowric, See–Barrow Realm. Lesser: Aldricmark–Reaver Coast, Brockmere–Marrowric (debt), Yarrowmark–See, Aldricmark–Brockmere (the passes).

**One visible change per realm as days pass.** Sorrowric: Saint Edmund's Way falls to the reavers site by site from Fen Crossing. Marrowric: Kettlehaven shut by plague, then towns up the Old Fern Road. Yarrowmark: the snow garrisons given up, the Pale Marches first. Aldricmark: the Cragpale Watch abandoned and the waste reaching the Vale of Brackmouth. Brockmere: the Fallow Furlongs go to the dead (the dead realm's colour appearing far from the peninsula). The See: Yew Sound lost, the dead on the mainland. Barrow Realm: Hollowness empties. Reaver Coast: the fleet breaks up and bands land along Aldricmark's coast.

**Saints on the map.** Orran: the walker, the land's chief saint; Orrangate and four villages bear his name; make the Lych Glebe (it holds Orranton) his road, and use the game's own "The Way of Saint Orran". Hild: the miners' saint and the lamp (the Hild Seams; "The miners' saint" at the Adit Shrine). Wend: crossings and sanctuary. Aldric: the saint-king, the founder, patron of oaths; Aldricmark is his mark. Wystan: two houses claim his body, Hazel Priory (672) in the See and Saint Sigeric's (1393) in Sorrowric (the catalogue's "Two Abbots and One Finger"); Sigeric was the man who carried him. Cuthred: Aldricmark's road to Sableminster. Edmund: killed by sea-raiders; his road now ends beside the reavers. Cyneburh: the abbess of the Red Abbeylands. There are nine pilgrim lands on the map; the Palmer's Sandals line "Seven shrines in them already" can count toward nine.

**The Church.** Bishops, abbesses (in the game an abbess hears confession), priors, an inquisition, witchfinders "paid by the head", flagellants and hedge-priests it does not control. Proposed names: the Grey Sisters (a nursing order of Greymouth; the enemy exists), the Vigil (the Church's sworn knights, broken at Hoar Field; from the event The Vigil of Arms), the New Words (the heresy of the Deacon's "old hymns, with new words": that the walking dead are the promised rising and should be welcomed, which threatens burial fees). Hexes: work, need a name or something of the person, can be lifted for a price. The Night Mother: leave unexplained; fix only what people do about her (a tooth on the sill, no spinning after dark).

**Timeline (count back from now; the content numbers no year).** About 600 years: the faith comes; the catacombs begin; the King Under the Hill is buried. About 340: Aldric makes one kingdom. 200: the Hollow King falls; the watch at the fallen halls begins; the Pale Saint last moves. 40: the Free Company is raised. 31: the famine year; a stone saint begins to weep. 30: the earl of the north-west is buried with his court and gets up. 19: Hoar Field. 15: Oswin II claims the high seat; the war begins. 11: Sable Lea; Sorrowstow burns. 8: the Fallow Furlongs, on the truce day. 6: Cross Mead and Sable Mead. 4: the ford. 3: the war stops unpaid; garrisons stop being paid; the reavers come. 2: the river freezes; the jarl's men stay. Last winter: the Long Night, nine days.

**People (names from the generator's own stock).** The eight rulers; Osric as Oswin's brother; their sister Osgyth, abbess of Saint Cyneburh's; the late Earl Leofric of the March and his son Eadred, hostage at Stagbridge; Sigeric the Elder (dead at the ford) and the queen-mother Wynflaed; Godwin, steward and voice of the silent king; Alderman Godric of the Council; the Pale King, in life Earl Cenric; Eadgyth, the Grave-Bride, walled in a week before her wedding (optional: the young Wulfhere was the groom, which makes Hoar Field personal; easy to cut); Captain Harold of the Free Company at Ironwall; Jarl Beorn; Abbess Leofrun of Candle Abbey (683), who buries the Sable Lea dead against the Bishop's order; Aelfgar, the Oath-Breaker, who barred the gate at Sorrowstow; and the existing ones kept without personal names: the Night Mother, the Pale Rider, the Hierophant (once a canon of Greymouth), the Flayed Prior (Grim Priory, 1918), the Deacon (Kiteminster, 943).

**Places for the list of twenty.** Stagbridge 1192, Widowborough 689, Marrowall 524, Sorrowstow 393, Ravengate 496, Coldmuster 152, Candle Abbey 683, High Hall 1278, the Chalk Mile-fort 1281, Ironwall 1815, Scarlode 1442, Orrangate 1660, Cragseam 1384, the Iron Adit 1319, Greymouth 971, Hazel Priory 672 and Saint Sigeric's 1393, Boar Staithe 352, Mire Ferry 492, Hollowness 169, the Winter Minster 13, the Ice Standard 235, Lychbridge 1361, Kettlehaven 1879, Brackmouth 2228, Hollowbridge 2042, Kettlepool 1865, Grim Priory 1918, Fen Crossing 2009, the Wych Chain 2084, Frostgate Vaults 59, Chalk Barrow 1678, Redham 2379.

## 8. Findings of the name audit (all are also in `concordance.md` under "What contradicts what")

- Sorrowric and Marrowric are one letter apart; and the Marrowall March is a land of Sorrowric, Marrowstaithe lies in nobody's Ash Reaches, Sorrowstow in Yarrowmark, Sorrowden and Sorrow Gate in Brockmere, Sorrowcombe in Aldricmark.
- River and realm do not match: the Yarrow runs to Stagbridge, capital of Sorrowric; the Yarrowmark March lies across the Sorrow; the Sorrow is Sorrowric's border, not its middle.
- "Pale" is worn by the Pale King (map), the Pale Rider, the Pale Saint and the Pale Crown (game), the Pale Marches (a Yarrowmark land), Palewatch and Palewater. The generator's stock for a dead realm's ruler also holds "the Barrow King", which matches the game's enemy: my recommendation is that the ruler be the Barrow-King.
- Five dead kings never told apart: Barrow-King, Barrow-Wight, King Under the Hill, Hollow King (game), Pale King (map).
- Saint Wystan has two roads in two realms (Saint Wystan's Way in Sorrowric, Saint Wystan's Mile in the See, 48 days apart). The seat called Saint Sigeric's stands in Sorrowric while a living King Sigeric rules next door. The three living kings all bear names from the saints' stock.
- Saints Orran, Hild and Wend, the only saints the game names, have no road on the map, only villages. The game's own place names for its kinds of land ("The Way of Saint Orran", "The King's Old Road", "The Legion Road", "Aldric's Seat") are a second stock that the map never uses.
- Names that read as faults of the tables: "the Hall at High", "the Snow Ice", "the Cold Ice", "the Winter Snows", "the Snow Whites", "White Frost".
- Not names, but contradictions to report: an empire "nobody remembers" beside exact counts of two hundred and six hundred years; one hand-gonne card in a world without machines; reavers who "came up the river" and "stayed when the river froze" while the Reaver Coast lies in the warm south-east, 72 days from the nearest ice; the dead holding a living town and a road to the See's landing; one coinage across eight hostile realms; the catalogue's "Old capital" with a Regent, which the map has no place for.
- The continent itself has no name. A candidate from the game's own stock of place names, where the root recurs in six of the twelve kinds: "the Harrow". An open choice.

## 9. For the naming addition: what the table must cover, and ties found so far

Rarity is `tier`: 0 Common, 1 Uncommon, 2 Rare, 3 Legendary, 4 Mythic. Enemy `role` is boss, gatekeeper or ordinary. In the build (`DATA` from `play/game/data/game.js`):

- 15 legendary cards: Never Twice in One Place, A Thousand Cuts, Past Caring, The Red Ledger, Requiem, The Whole Office, The Wall Remembers, Let Him Break on It, The Unbroken Word, Kept at Last, The Knife in the Dark, Nothing Is Beneath You, and three bound to gear (The Distaff, Plant the Wall, Nothing Inside).
- 42 prize cards of tier 3 or 4 (`kind: 'trophy'`, `of` names the enemy), three of them mythic: The Face You Wore, The Appointed Hour, The Sword You Carried. Twenty of the owners are enemies that exist only in the catalogue (ids such as `hollowking`, `lastlord`, `pilgrimage`, `yourdead`, `headsman`, `beggar-king`).
- 5 legendary pieces of gear: The Night Mother's Distaff, The Standing Wall, The Hollow Mail, The Thirteenth Key, Boundary Chain. No mythic gear. No follower above Uncommon.
- 23 bosses and 15 gatekeepers; 21 ordinary enemies. Which lands an enemy is lord or gate of: the `wayout` and `gate` lists of `DATA.places`.

In the catalogue only: 29 cards of tier 3 or 4 in `design/cards/cards.js` (13 mythic), 24 bosses and gatekeepers in `design/cards/foes.js`, and in `design/world/rewards.js` 6 pieces of gear, 7 relics and 4 followers of tier 3 or 4. About 170 rows in all; group prize cards under their enemy.

A point to settle before naming bosses: one kind of boss is lord of every land of its kind (one Revenant Knight for three fallen halls), and `play/game/MAP.md` says what a site holds is dealt anew each run. So either a boss is named by its seat (the Revenant Knight of Slatehall), or the builders pin a named boss to one land. Say which rows need pinning.

Strongest ties found so far (proposals):

1. The Ferryman ("a man who does not take coin") at Mire Ferry (492), the crossing to the dead peninsula.
2. The Barrow-King as the map's Pale King at the Winter Minster (13); the Pale Crown is already his.
3. The Hollow King's Seat and The Hollow Mail at High Hall (1278), the high king's hall.
4. The Free Company's Captain and The Standing Wall at Ironwall (1815), the garrison no realm holds.
5. The Ashen Host as the dead of Sorrowstow (393); its spoils are already "the keys of the gate they were barred behind"; the Oath-Breaker as the man who barred it.
6. The Pale Saint as Saint Wystan getting up at one of the two houses that claim him, which settles the quarrel the worst way.
7. The Weeping Saint at Saint Cyneburh's (1015), weeping "since the famine year".
8. The Choir Below ("The abbey sank") under the Hild Seams at Cragseam (1384): the only choir still singing in a kingdom shut out of the Church.
9. The Jarl and His Hearth-Men frozen in behind Yarrowmark's snow garrisons.
10. The Grave-Bride as the bride of the walled-in court.
11. The Inquisitor's Mute at the See's mine, the Iron Adit (1319); the Flayed Prior at Grim Priory (1918); the Deacon at Kiteminster (943).
12. The King Under the Hill under Chalk Barrow (1678).
13. The Thirteenth Key and the twelve aldermen of Lychbridge; Boundary Chain and one of the map's three Hundreds.
14. The catalogue's mythic card The Lost Banner ("Six hundred men followed it. Some of them still do") as the Ice Standard (235) at Hoar Field.

Ordinary enemies that should stay generic: footpads, cutpurses, poachers, deserters, the levy, toll-men, the plague cart and the like.

## 10. Not started

`LORE.md` as a file; all sample lines (rumours, land lines, rewritten flavour lines, enemy lines); the 48 errands; the replacements for clashing names; the survey tables as markdown; `NAMES.md` (register and proposal table); the three rules for card writers; the final report.

## 11. Order I would do the rest in

1. Read `concordance.md` (the "Reads as" notes and "What contradicts what" first), `play/game/MAP.md`, `play/game/WORDING.md`; look at `realms-small.png` if it is still there.
2. Write the sample lines first (rumours, land lines, flavour rewrites, enemy lines). If they do not sound right, the decisions in section 7 are wrong and should change before anything is built on them.
3. Write `LORE.md` top to bottom in the outline of section 4, with the survey as an appendix printed by a script.
4. Check by script that every "Name (id)" in `LORE.md` matches the map, and that every number of days comes from `World.route`.
5. Write `NAMES.md`: the register by realm, then the proposal table, marking the rows that depend on the premise.
6. Add the three rules for card writers to the end of `LORE.md`.
7. Report: the ten strongest ties first, then the items of the brief's report.

## 12. Pitfalls

- The designer rejects lore that reads as writing. Facts, names, quarrels, one line each. Dry is allowed; comic is not.
- Keep evidence and invention apart. Almost everything in section 7 is invention laid over a map whose names were dealt by a generator, not written to mean anything.
- The catalogue under `design/` is partly stale; the build is the truth.
- Names in the data use the typographic apostrophe (’). Match with that.
- Sorrow Ferry (807) is a ferry in the data; do not call it the ford without checking.
- Never state a distance by hand; use `World.route(G, a, b).days` or `World.days(G, from)`.
- `play/game/MAP.md` says standing with realms and diplomacy "come later and must not be blocked by anything built now": hooks and map changes are proposals only.
- Other work is going on in the repository: `art/studio/` has uncommitted changes that are not from this task, and the scratchpad folder `work/` belongs to other jobs.
- The "Reads as" notes and the list of contradictions in `make-concordance.js` describe the evidence. Do not let lore decisions leak into them.
