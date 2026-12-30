# A living land

A proposal for the map as a game of its own beside the fights. **Nothing here is built.** The figures come from a trial on the
real continent (`living-sim.js` in this folder, 540 recorded runs of the game's own bot). The stills are sketches, drawn as static
pages (appendix D).

## 0. Rulings of the owner, 29 December 2026

The owner read this proposal and said to go ahead, with the rulings below. **Where a ruling and a later section differ, the ruling
holds.** The sections that follow are kept as they were written, for their reasons and figures.

| # | Question (section 8) | Ruling |
|---|---|---|
| 1 | Clock | **Days.** |
| 2 | Where troubles begin | **Anywhere on the continent, by natural causes. Never aimed at the traveller.** A run may meet one, or none, or stand in the middle of one. |
| 3 | Stages fixed or rolled | **Rolled** (the owner was not sure, and found rolled the more interesting). Built as: the stages and their order are known, the day a stage ends is a span, and what a last stage ends in is a chance that is shown and that a deed moves. |
| 4 | Worst stage a grade harder | **Yes.** |
| 5 | Scars for good | **Yes, within a run.** |
| 6 | Renown | **Yes, a new number,** with uses. |
| 7 | Chart kept between runs | **No. Nothing is kept between runs:** every run begins anew, the world is as it was, and all is learned again. The chart is inked within one run only. |
| 8 | Unknown parts of the chart | Blank. |
| 9 | Marks on the map | Ink. |
| 10 | News | A rider's pace, told at inns too. **Far off, nothing is heard, or a faint rumour that grows clearer the nearer you come.** |

More rulings, which section 8 did not ask about:

- **Troubles are one part, not the whole.** The map is to grow further: more that happens, more that acts on each other, more to do.
- **A cleared site is not held again by the same enemy.** Today an enemy that broke and ran holds its site again after 6 won
  fights. That ends. An emptied site is a slot: after a time something else may take it, another enemy of the land or something
  that is no enemy at all, and what takes it follows from what goes on in that land.
- **A tie is a card that does something,** good or bad, with its own logic. It is never a plain card that only fills the deck.

**Approved later the same day:** everything in sections 11 and 12, to be built as proposed, with these three points.

- **No year of seasons.** A shorter cycle instead: a seven-day week, with a market day for each town and one holy day all share.
  It is built with the keepers.
- **The one who ran turns up elsewhere,** never at his old site. He is to be recognisable: a voice line of the "so we meet again"
  kind, and he may come back stronger. Built with step 1.
- **Keepers with a character** (section 12) are built as their own job, beside step 1.

**Rulings of 30 December 2026,** after steps 1 to 6 were built. The owner had not yet played them, so a verdict from play may still change these.

- **Every lord you kill sends somebody after you.** It stays as built (`WAYS.md`).
- **To sell a beaten lord's land to the rival may stay the best-paid answer** (`REALMS.md`). It costs 2 Favour, and a price on you may follow.
- **Rulers and lords may die without you:** rarely, by a cause that can be seen, and with consequences that can be seen.
- **Rivals race you for hunts only,** not for letters and loads: a letter taken by another reads as a theft (`WANDERERS.md`).
- **Rivals may stand in the Gauntlet,** but later (`design/gauntlet/GAUNTLET.md`).

**Order of the rest**, each after the one before it is merged: step 2 (Renown, loads, ties, the deeds); the ledger; people on the
road and rival wanderers; how you travel, leads, and who is after you; then a land at peace, realms that act, followers with work,
work in camp, and holdings.

**What ruling 2 costs, measured** (`living-sim.js --tune`, the same 540 recorded runs, troubles dealt anywhere):

| A new trouble somewhere | Runs that stand inside one | First news | First time inside |
|---|---|---|---|
| every 14 days (the pace of section 2) | 28% | day 37 | day 49 |
| every 3 days | 54% | day 27 | day 39 |
| every 1.5 days | 65% | day 23 | day 31 |

Aimed troubles gave 79%. So unaimed troubles need a land that is in trouble in many places at once, which is the premise of the
world. The build takes about one new trouble every 3 days as its start and tunes from there. Rumours carry the rest: a run that
meets no trouble still hears of several.

## 1. The idea on one screen

**The land plays its own hand, and shows it.** A few *troubles* run at any time: a war, a fever, a failed harvest, a fair. Each is a
short chain of stages with days. A trouble you know of shows its **next move and the day of it** on the map, as an enemy shows its
next card in a fight. You answer with days, coin, and what your character is. No new number on the character.

- **Days get a price.** Today a day costs nothing: 6 of the 540 recorded runs walked 1,200 days and never died. With troubles,
  where you spend the next ten days is a decision.
- **Troubles begin near your road.** One is under way when you set out. More run at once the longer you live: the open end.
- **Tidings.** You learn of a stage where there are people. News has an age and puts a mark on the map.
- **Your hand in it.** Seventeen deeds at places the map already has. Price and outcome are shown first. Attributes are gates, and
  followers and gear lend to them.
- **What you hold lies in your deck.** A side taken, a holding, an office: each is a *tie*, a bound card while it stands and a
  Burden when the world breaks it. Three at most.
- **One book, the ledger:** realms and wars, people alive and dead, places, the chart, the chronicle. Only what you have learned.

## 2. Troubles

Rules they share:

- A trouble is laid down whole on the day it begins. Nothing is rolled later. A deed of yours can turn a stage, and the map shows
  the new course.
- The first stage is mild and is the warning: prices only.
- A land a trouble stands in **carries its mark**: 1 fight in 3 there is against the trouble's people, and it may set a term of the
  fight. At the worst stage the land is **one grade harder** and pays as that grade.
- Each stage is one line of tidings and one mark. No pop-up.
- Cities never fall. Lone inns and healers are never touched.

| Trouble: stages, days | Changes | You can | Scar | In the fight | On the real map |
|---|---|---|---|---|---|
| **War** of two rivals: muster 8, march 6, siege 12, sack or relief | Town shut. Its land harder in the siege. Prices +15% | Take a side, carry word, hold or open the gate | A town in ruins, or under a new realm | The Levy, the Siege-Wright. *The Breach* | Hendreth before Galatene, Averan next |
| **Fever:** per town fever 8, cordon 10, then the next town, 6 at most | Healer dear, then gate shut | Pass the cordon, bring physic, stop the cart | A village empty | The Plague Cart, the Grey Sister. *After a Bad Night* | Marvane, Bittermill, Thornton |
| **Failed harvest**, 3 lands: dearth 14, hunger 18, flight 10 | Bread dear, villages shut, then a grade harder | Run grain, open a tithe barn | 1 village in 3 empty | The Famine, the Thresher. *Blood Price* | Thessane Fields, the Widow Glebe |
| **Hard winter:** frost 10, snow 20, thaw 8 | Passes shut. Camp heals nothing. Rivers bear | Cross the ice, guide a caravan | A pass shut for good | The Winter Pack, the Ice-Bound. *Knee-Deep* | Raven Stair. The Arn at Ravorn |
| **Flood:** rain 6, flood 12, mud 10 | Fords and ferries shut. Roads slower | Ferry people out, break a dyke | A bridge gone | The Drowned Man, the Fen Lights. *Knee-Deep* | The Sedge Levels, Yew Sound |
| **Rising** of a garrison: grumbling 8, mutiny 14 | A seat changes hands. Tolls on its roads | Bring the pay, lead them, hang one | A free company loose | The Starved Deserter, the Halberdiers. *Chained Together* | Flintpale, paid in pardons |
| **Witch-hunt:** preaching 8, finding 14, burning 6 | Healers shut. Some followers wanted | Hide someone, inform, be champion | A healer gone | The Witchfinder, the Confessor. *Trial by Combat* | Oslac, out of Kedrene |
| **The dead walk further:** sightings 10, the field moves 16 | The mark takes one more land. Camp risk doubled | Say the office, burn the mill | A land turns Deadly | The Hanged Men, the Ashen Host. *In the Dark* | The Fallow Furlongs to Thornton |
| **Reaver landing:** sails 5, raid 8 | A village burnt, a staithe shut | Light the beacon, ransom captives | A village in ruins | The Reavers, the Slaver. *Chained Together* | Ostrel, Saint Cuthred's Mile |
| **A ruler dies:** sick 10, two claims 20 | Favour there halved. Errands pay double | Carry the seal, back a claim | A new ruler in the ledger | The Lord's Champion, the Assassin | Tavian, childless at 58 |
| **Debts called in:** notice 10, distraint 14 | Traders shut. Gear sells at half | Buy the debt, beat the bailiffs | A town owned by the League | The Bailiff's Men, the Creditor. *Blood Price* | Orrangate owes Valosse |
| **Fair** (good): cried 16 ahead, open 10 | Wares 20% cheaper, more hires | Buy, sell trophies, fight for the prize | None. A trouble calls it off | The Fair's Champion. *The Chosen Ground* | Ephane |
| **Tournament** (good): cried 20 ahead, 5 days | Lists open at Might 3 or Finesse 3 | Enter, wager, find a patron | The winner is written down | The Champion of the Lists | Ormbrook, where Ordgar rides |
| **Feast of a saint** (good): cried 16 ahead, 8 days | Pilgrim road Quiet. A Burden lifted free | Walk it, guard pilgrims, steal the relic | None | The False Pilgrim, the Relic-Thief. *On Hallowed Ground* | Hazel Priory, Clemere Abbey |

The first build step holds four: war, fever, failed harvest, fair. The trial ran these.

**Pace, from the trial** (appendix A):

- A run of the bot lasts 63 days at the median (153 at the ninth tenth) and stands in 3 lands. Runs are local.
- So placement decides. Dealt anywhere, a run of 60 days stands inside 0.3 troubles. Dealt 3 to 10 days of road from the
  traveller, it knows of 4.1 and stands inside 1.9. I chose that.
- Pace: one under way on day 0, then one about every 14 days, the gaps shrinking. 2.5 run at day 30, 3.6 at day 100.
- News is 7 days old when first heard, at the median.
- All six rival pairs have fronts the roads reach, 28 in all.

## 3. What you can do on the map

Price and outcome are shown before you choose. No dice. A gate reads "Presence 4: you 3, the Poor Knight 1".

| Deed | Where | Cost, gate (lender) | Gives | Changes | Deck and fight |
|---|---|---|---|---|---|
| Take a side's coin | Town at war | A tie | 8 coin a fight won there | Favour +1, rival −1 | Tie *The Banner*. *Turncoat* if you change sides |
| Carry word through the lines | Besieged town | Days. Finesse 3 (the Gutter Boy), else a fight | A card, Favour +1 | Relief 4 days sooner | *Quietly* |
| Hold the gate | Siege, last day | A hard fight. Might 3 picks the ground | Favour +2, a trophy | The town stands | The Siege-Wright, *The Breach* |
| Open the gate | The same | 30 coin or Finesse 4 (the Quiet Woman) | First pick of the sack | The town falls today | Burden *Guilt* |
| Hunt the head | A trouble's seat, worst stage | A boss fight | A trophy | The trouble ends there | The Pale Rider, the Host, the Famine |
| Pass the cordon | Shut town | 15 coin or Will 3 (the Plague Doctor) | Its services, at double | | Ungated: *The Pox* |
| Bring physic | Healer to fever town | Days (the Herb-Wife counts double) | A card, Favour +1 | The village is not emptied | A promise card |
| Stop the cart | Road to the next town | A fight, by the day shown | Coin | The fever stops here | The Plague Cart |
| Run grain | Cheap town to hungry town | A Pack slot a load (the Pack Mule: 2 more) | 20 to 40 coin a load | Sold fair, Favour +1. Dear, −1 | A load is a dead card |
| Open the tithe barn | Abbey or seat | Presence 4 (Herald's Tabard), or its lord beaten | The Hungry Child may join | No village empties. Realm −1 | |
| Buy or sell tidings | An inn. A town that has not heard | 5 coin (the Raven: free). To sell, news under 5 days old | What a town 24 days off knows, or 5 to 10 coin | A warned town shuts its gate in time | |
| Buy a chart | Chart-maker, city | 15 coin (Road-Book: 1 free) | Every site's kind in one land | The land is inked | |
| Audience | A realm's seat | A gift or a trophy. Favour +1 or Presence 3 | A writ, a pardon, a teaching, or a commission | Favour as chosen | A teaching is a card of that realm |
| Speak at a council | Truce day | Presence 4 or Wits 4 | Favour with both | The war ends 10 days sooner | |
| Hold an office | Town, Favour +2 | A tie. 1 fight won in its land each 3 fights | 12 coin each 3 fights | The land's tolls end | Tie *The Warden's Staff*. *Shame* if you fail |
| Buy a holding | Town or village | 40 coin, or granted for a deed. A tie | 10 coin each 3 fights, free rest | It can burn with its town | Tie by kind. *Ashes* until rebuilt |
| Enter the lists | Fair or tournament | 10 coin. Might 3 or Finesse 3 | Prize gear, a patron | Favour +1 | The Champion of the Lists |

**A holding does not pay as an investment.** At price 60 and rent 15 each 10 days it paid back in 22% to 32% of runs of 60 to
120 days, and in almost none under 60 days, which is nearly half of all runs. So it pays in kind at once, costs 40 or is granted, and
pays rent by fights won.

## 4. Numbers and attributes outside the fight

| Attribute | Work on the map | Gates |
|---|---|---|
| Might | Force | Hold a gate, break a toll-bar, 1 more load |
| Finesse | Pass unseen | Siege lines, a gate by night |
| Wits | Read | The move after next, the far price, a council |
| Will | Endure | A fever town, a pass in snow |
| Presence | Be heard | An audience, a tithe barn, a council |

Gates are fixed and shown. One lender at most adds to a gate.

**Everything new to track:**

1. The troubles you know of, 2 to 4 at a time in the first 100 days: a mark, a stage, a next move, a day.
2. The day. It is on screen today and means little.
3. The age of a tiding.
4. Ties, 3 at most. They are cards.
5. Loads of grain. They use Pack slots.

No Renown, no food, no other goods.

## 5. The ledger and the chart

The Journal (key J) grows into **the ledger**, one book with six leaves: Tidings (with promises and ties), Realms (still 1),
People (2a), Places, Chart (3a, 3b), Chronicle (2b). Every entry says where and when it was learned. At the start it holds the
history anybody in your realm knows. The chronicle ends with what is to come, as far as you know.

**The chart.** A run inks 3 to 6 of 82 lands. So I propose the chart is **kept between runs**: a land walked in any life stays
inked. This life's road is gold. Older roads are faint and end in a cross. Sites are dealt anew each run, so discovery on the map
is untouched. Other uses: the road of the life on the death screen, the title screen filling in over lives, sheets as a
chart-maker's wares.

Unlearned parts, two treatments: **3a** blank, the coast unknown too. **3b** the whole land as a faint under-drawing.

The town sheet gets one block of tidings (still 4), and the lords it lists today move into the ledger. Map marks: **5a** ink on
the map, **5b** tinted lands, seals, and a short list.

## 6. What each part does to fights and cards

- **A mark** puts the trouble's people into 1 fight in 3 and may set a term beside the law of the land.
- **A worst stage** makes fights two levels harder and better paid.
- **The head of a trouble** is a boss with a trophy.
- **A tie** is a bound card, and a Burden when broken: *Turncoat*, *Ashes*, *Shame*.
- **A realm teaches** one card of its own at an audience.
- **Burdens the game has** get new sources: *The Pox*, *Debt*, *Guilt*.
- **A fair** sells cards cheaper and holds a prize fight.

## 7. Build order

| Step | Playable | Files | A saved run keeps | Size |
|---|---|---|---|---|
| **1. Troubles and tidings** | War, fever, failed harvest, fair. Marks, tidings in towns and inns, a list in the Journal. You watch and steer round | New `play/game/troubles.js`, `data/troubles.js`. `run.js` (clock, gates, prices, who is met, grade). `ui/map-view.js`, `ui/run-view.js`, styles. `sim.js`, `MAP.md`, tests | `troubles: { turned }`, `heard: { id: [stage, day] }`. The list is dealt again from seed and days. Save version 5 | Large, about 1,200 lines |
| **2. Your hand in it** | The war and fever deeds, grain, the head of a trouble. Ties | `data/events.js`, `data/places.js`, `run.js`, `design/cards` (about 8 cards, 4 Burdens) | `ties`, `loads` | Large |
| **3. Ledger and chart** | Six leaves, the chronicle, the chart inked, the chart at death | `ui/run-view.js`, new `ui/ledger.js`, `make-chart.js` (layers), people from `LORE.md` as data | `log: [[day, kind, ids]]`, `known`. Outside the run: `chart` | Medium |
| **4. Rulers, holdings, the rest** | Audiences, councils, offices, holdings, and the other ten troubles one at a time | As step 2 | `office`, `holding`, `writs` | Large, in slices |

Step 1 alone answers whether a land that moves is fun to walk through.

## 8. Open decisions

1. **Clock: days or won fights?** Days. They give travel a price, and the game has none today.
2. **Troubles near your road or anywhere?** Near. Anywhere, a run of 60 days stands inside 0.3 of them.
3. **Stages fixed and shown, or rolled?** Fixed and shown one stage ahead. It keeps your rule for doors and events.
4. **A worst stage a grade harder?** Yes. It is 7% of a run's days in the trial, and it sets loot against risk.
5. **Scars for good?** Yes, within a run. Cities, inns, and healers never fall, so a floor holds.
6. **Renown?** No. Favour and trophies already open doors.
7. **Chart kept between runs?** Yes. One life inks too little to fill a leaf.
8. **Chart blank (3a) or faint (3b)?** Blank. A faint land gives the shape away on day one, and the islands of ink look better.
9. **Marks as ink (5a) or tints and seals (5b)?** Ink, with the short list of 5b. The tints hide the land under them.
10. **News at a rider's pace, told at inns too?** Yes. At a walker's pace and in towns only it was 12 days old, not 7.

## 9. Five ideas I rejected

1. **A full simulation of every realm.** Most of it would never be seen: runs are local.
2. **Food as a resource.** Bookkeeping. Hunger is prices and shut villages instead.
3. **False rumours.** They punish reading. News is true and can be stale.
4. **Ruling a town.** Another game. A tie in the deck keeps the character at the centre.
5. **Troubles that heal when you help.** It breaks the premise. A deed saves one place and the land still declines.

## 10. The three largest risks

1. **Harder, shorter runs, unmeasured.** A run spends 43% of its days in a marked land. Places to rest within 6 days fall from 5.9
   to 4.2, and after day 100 from 6.3 to 3.3. The trial does not replay fights, so I do not know how much sooner runs end.
2. **More to read.** Tidings, marks, and a book are three new surfaces for an owner who wants fewer. The sketches hold to one line
   a stage and no pop-up. Only play shows whether four troubles at once are too many.
3. **The bot is not a player.** It does not listen, walks little, and dies early. Every figure on what a run meets rests on its
   roads. Step 1 needs a bot that heeds the marks.

---

## 11. More than troubles

Added 29 December 2026, after the owner's ruling that troubles are one part and not the whole. Seven more systems, each small by
itself, that act on each other and on the troubles. None is aimed at the traveller: each follows from what stands where.

| | System | What moves without you | What you do with it | What it does to fights and the deck |
|---|---|---|---|---|
| **A** | **Slots: who holds a place** | An emptied site waits, then the land fills it. Near a held camp, that camp's kin spread to it. In a land with a trouble, the trouble's people take it. In a land you have cleared, peaceful folk settle: a peddler, charcoal-burners, a hermit, a shrine, a realm's toll-post. A land with every camp emptied **is at peace**: a grade easier, wares cheaper. A land left alone drifts the other way | Clear a land for good, or leave a camp standing because its kin keep worse out. Hold a slot yourself (a holding) | The same enemy never holds its old site again. Who comes is known from the land, so it can be read ahead |
| **B** | **People on the road** | About forty named people have a place, and some a round: a tax-farmer on circuit, a relic carried in procession, a free company that goes where a war is, a physician who follows the fever. The enemy who broke and ran from you goes to ground in the next land, never at his old site | Meet them by being where they are. The ledger says where each was last seen and how old that is. Wait for one, ride after one, avoid one | The one who ran remembers you: he opens the next fight knowing one card of yours. A trophy missed can be had after all |
| **C** | **Rival wanderers** | Three to five others live as you do. They take errands, empty camps, claim bounties, and buy the one rare ware. The chronicle writes it down: “The Thief-Taker took the head at Skalm” | Race one, hire one, rob one, travel a stretch with one, or be glad of the camp one emptied | An errand ends because someone else did it, not because a clock ran out. A rival is a fight with a deck like a player's |
| **D** | **Realms that act** | A realm is as strong as the lands it holds in peace. It posts bounties, sets tolls, sends patrols that hold slots, and musters when a rival is weak. Troubles weaken it. A weak realm loses border lands to its rival or to the wild | Serve one, play two against each other, or profit where neither rules. At Favour −2 the bounty is on you | The law of the land changes with the realm that holds it. A patrol is a fight or a friend |
| **E** | **Renown** | Word of you travels as all news does: a rider's pace, and it goes stale. A town that has not heard of you treats you as nobody | Gained by deeds others saw: the head of a trouble, a town saved, the lists won. Lost, or turned to ill fame, by a gate opened or a side changed. It opens audiences where you have no Favour, makes hires cheaper, brings followers who ask to join | An enemy who has heard of you breaks sooner, or does not break at all if the tale is of what you do to those who yield. High Renown brings challengers |
| **F** | **Loads** | Prices differ by land and by trouble: hunger pays for grain, fever for physic, war for arms. Three goods, no more | Carry a load in a Pack slot from where it is cheap to where it is dear. The far price is news like any other, and can be stale | A load lies in the deck as a card that can be **spent in a fight**: grain heals, physic takes a Wound, arms add damage for a round. Spent, the load is gone. So it is never a dead card |
| **G** | **Followers with work** | A follower sent away is on the map as a person on the road (B), and can be met, delayed, or lost in a trouble | Send one to carry word, scout a land (it is inked and its news is fresh), run a load, or keep a holding. Away for the days shown, and out of your fights meanwhile | The deck is thinner while they are gone: their Companion cards leave with them |

**How they act on each other.** A war (trouble) weakens two realms (D), empties villages into slots (A) that deserters take, draws the
free company (B) and a rival wanderer after the pay (C), makes arms dear (F), and whoever ends it is talked of (E). None of these
lines is written as a story. Each system only reads the others' state.

**Ties do something** (ruling). Each tie is a card with its own effect, as the thing it stands for would have:

| Tie | Stands for | In the fight | Broken |
|---|---|---|---|
| *The Banner* | A side's coin | Gain Guard; more against that side's enemy. That enemy's people never yield to you | *Turncoat* |
| *The Warden's Staff* | An office | The enemy gains Fear; outlaws of your own land gain double | *Shame* |
| *The Deed* (mill, inn, or farm) | A holding | Unplayed, it heals a little at the fight's end: something to come home to | *Ashes* |
| *The Writ* | A realm's commission | Once in a fight, an enemy of that realm's own people breaks at once. Worthless elsewhere | Returned, no Burden |

**Order.** Step 1 takes A in its plain form (an emptied site is taken by someone else, by the state of its land). Step 2 adds E, F and
the ties. Step 3 is the ledger. Step 4 is B and C, which need the ledger to be read. Step 5 is D, G and holdings.

**Left out on purpose.** Food and upkeep (bookkeeping, no decision). More than three goods. A calendar of seasons: it would give the
year a rhythm (hunger in spring, war in summer, passes shut in winter), and it is cheap once troubles exist, but a median run is 63
days, so most runs would see two seasons. Worth a trial after step 1, not before.

## 12. Ideas gathered, not yet tried

Written down on 29 December 2026 at the owner's wish to gather ideas and choose a direction before anything is trialled. Nothing
here has been measured.

### More that the map screen could ask of you

| | Idea | The decision it adds | Reads from | Risk |
|---|---|---|---|---|
| **H** | **How you travel.** Each road is taken in a manner: at a march; a forced march (two days in one, and the Burden *Weary* for the next fight); by night (past a held site unseen, at a higher risk in camp); with a caravan (slow, safe, and it trades on the way); off the road (shorter, needs Wits or a guide, and may find what no road leads to) | Time against safety on every step, where today a step is a click | The day clock, troubles (a road shut, a pass in snow), followers (a guide) | One more choice per step: it must be a default with exceptions, not a question asked every time |
| **I** | **Who is after you.** A bounty, a wronged lord, or the kin of someone you killed sends a pursuer. The map shows him as so many days behind. Outrun him, hide in a city, pay him off, or wait for him on ground you choose, which sets a term of the fight in your favour | A clock that your own deeds started, and a fight whose ground you pick | Renown, Favour, people on the road (B) | Must follow from a deed the player remembers, or it reads as the game aiming at you |
| **J** | **Leads.** A rumour of a place that is on no chart: a hoard, a hermit who teaches, a lost shrine, a wreck. A lead is two or three steps, each learned somewhere (a dying man, a parish book, a drunk at an inn) and each pointing on. The last step puts the place on the map | Whether to leave your road for a thing that may be days away and may have been found by a rival first | Tidings, rival wanderers (C), Wits | Needs many leads, or the same hoard is found every run |
| **K** | **Work in camp.** A camp is one decision today. With followers it becomes a small allotment: one forages (Health), one keeps watch (the risk falls), one mends (a piece of gear), you train (a card is upgraded for the next fight only) | What an evening is spent on, and a use for followers who do little in a fight | Followers, the land (forage is poor in a hungry land) | A second screen at every camp; it must fit into the one camp sheet |
| **L** | **Seasons.** The year turns in four parts. Hunger comes in spring, armies march in summer, passes shut in winter, and fairs and feast days stand on days everybody knows | Planning a road against the calendar | Troubles | A median run sees two seasons; the fourth may never be met |

### Keepers with a character

Asked for on 29 December 2026: no two healers, smiths, or traders should be the same. Today a service is a kind with a fixed list
of offers, and every Leech is the same Leech.

**The idea.** A service at a place is **a person**, dealt for the run from a pool for that trade. A person has four things:

1. **A name and one line**, in the sound of the realm.
2. **A menu.** Three or four offers drawn from the trade's larger list (ten or so), and **one offer nobody else has**.
3. **A want.** What they take in payment. Coin is one of nine: a trophy; a card out of your deck; Health (blood, sweat); a Burden
   taken on (a debt, a promise); an errand (pay later, in kind); fresh news; a load; or nothing, for those the realm favours.
4. **A temper.** Grasping, fair, or open-handed: a word on the sheet, and the price follows it. A second visit is remembered.

| Trade | Some of the people | Their twist |
|---|---|---|
| Healer | The Leech | Good work for coin. Buys your blood |
| | The Herb-Wife | Takes no coin: wants a thing gathered on a heath, or a beast's trophy. Lifts *The Pox* |
| | The Bone-Setter | Only Wounds, and cheap. Each one closed costs Health now |
| | The Grey Sister | Free to a deck with no *Guilt* in it. Asks a promise instead |
| | The Field Surgeon | Cheaper the more Wounds you carry. The saw: every Wound, for Maximum Health |
| | The Quack | Half price. The Health comes after your next two fights. Sells a tonic: strength now, a Burden later |
| | The Bath-Keeper | Little Health, but Nerve, and all the news of the town for nothing |
| Smith | The Armourer | Guard cards and shields only, and better at them: an upgrade and a point of Guard |
| | The Bladesmith | Attack cards. Reforges a trophy weapon into gear |
| | The Old Master | Any card, one a visit, and he wants a trophy for it |
| | The Deserters' Forge | Sells cheap what was an army's. Buying there costs Favour with that realm |
| | The Tinker | Cheap. His work holds for six fights, then the card is as it was |
| Trader | The Pawnbroker | Buys anything. Lends coin against the Burden *Debt* |
| | The Relic-Monger | Rare wares for trophies, never coin |
| | The Fence | Half price, and one ware in three belongs to someone who will know it |
| | The Bookseller | A card for a card of the same rarity |
| | The Collector | Pays double for trophies of one kind |
| Inn | The Good House | Dear. More Health, and a rider's news |
| | The Thieves' Kitchen | Cheap. You wake five coin lighter and knowing every rumour in three lands |
| | The Hospice | Free for one night to a deck with no *Guilt* |

**Happenings.** A town has **a day**: market day, a hanging, a wedding, a press-gang, the tax being gathered, a preacher, a trial,
the morning after a fire. One line on the town's sheet, and it changes what the town offers that day or adds one choice. Forty or
so, drawn by realm, by kind of place, and by the troubles of the land, so a fever town has other days than a fair town.

**Strangers.** People who belong to no place and are met by luck, one town visit in four: the Pardoner (a Burden lifted, for coin),
the Card-Sharper (a wager), the Recruiting Sergeant, the Tooth-Puller, the Dog-Seller, the Story-Teller (tidings from far off), the
Relic-Pedlar. One offer each, and gone when you leave.

**What it costs.** The language of offers has prices in coin, Health, and Nerve today. Wants in cards, trophies, errands, and news
need new kinds of price, shown before the choice as every price is. The pools are content: about forty people, forty days, thirty
strangers. Risk: a healer who will not take coin when Health is what you need. So every town keeps at least one plain way to buy
Health for coin, and the twist is the second door.

## Appendix A. Figures from the trial

`node design/world/living/living-sim.js` on 540 recorded runs (9 characters, 60 seeds each), 3 seeded worlds a run.

**Runs of the bot `plain`**

| | quarter | half | three quarters | nine in ten |
|---|---|---|---|---|
| Days | 30 | 63 | 97 | 153 |
| Moves | 18 | 40 | 63 | 104 |
| Fights won | 6 | 12 | 18 | 23 |

In 10 days: 6.7 moves, 1.9 fights won, 1.6 nights in camp. 6.6 coin earned a day. A run stands in 3 lands (nine in ten: 6) of
1 realm (3), enters 4 settlements (9), and gets 13 days of road from its beginning (24). 6 runs did not end in 1,200 days.

**What a run meets, with the chosen numbers** (troubles begin 3 to 10 days of road from the traveller)

| A run of at least | begun | running | known | stood inside | settlements lost within 10 days | shut gates met |
|---|---|---|---|---|---|---|
| 30 days | 3.0 | 2.5 | 2.3 | 1.0 | 0.4 | 0.4 |
| 60 days | 5.0 | 2.8 | 4.1 | 1.9 | 1.4 | 1.3 |
| 100 days | 9.0 | 3.6 | 6.8 | 3.0 | 2.3 | 2.3 |
| 150 days | 15.0 | 4.6 | 9.3 | 4.2 | 4.3 | 3.1 |
| 250 days | 32.0 | 6.6 | 15.2 | 7.6 | 8.6 | 8.1 |

- 79% of all runs stand inside a trouble. Half of those do so by day 14. The first news after setting out comes on day 16.
- Of the troubles stood inside, 30% were walked into and 70% came to the land where the traveller already stood.
- News: 7 days old at first hearing (half), 11 (three quarters), 17 (nine in ten). A warning comes 8 days ahead.
- By kind: a fever is stood in most often (62% of those begun), then a failed harvest (30%), then a war (16%).
- Days in a marked land: 43% of a run. Days in a land at a worst stage: 7%.
- Places to rest or be treated within 6 days of road: 5.9 with every gate open, 4.2 with the troubles. One or none: on 6% of
  days, then 14%. After day 100: 6.3 falls to 3.3, and one or none rises from 6% to 22%.
- Fairs: 54% heard of, 33% heard of in time to walk there, 14% called off.

**The same, with one number changed**

| Variant | Known at 60 days | Stood inside at 60 days | News age, half |
|---|---|---|---|
| Chosen | 4.1 | 1.9 | 7 days |
| Troubles begin anywhere | 1.9 | 0.3 | 12 days |
| The frame as first given: 4 to 20 days off, news at a walker's pace, towns only, nothing under way on day 0 | 2.0 | 0.9 | 15 days |
| Troubles begin 4 to 20 days off | 3.6 | 0.9 | 9 days |
| News at a walker's pace | 3.8 | 1.9 | 11 days |
| Only settlements tell | 3.9 | 1.9 | 8 days |
| News at a walker's pace, and only settlements tell | 3.6 | 1.9 | 12 days |
| Nothing under way on day 0 | 3.3 | 1.7 | 7 days |

With the frame as first given, 31% of runs never heard of a trouble.

**The six wars**

| Pair | Ways over the border | Fronts | Road between the seats | Towns that can be struck |
|---|---|---|---|---|
| Sevar and Varsk | 5 | 6 | 35 days | Meldar, Aldricote, Crossby. Sirmel, Ardel, Tolmar |
| Sevar and Aldricmark | 9 | 6 | 29 days | Vindar, Vesmar, Thistleden. Keth, Malvor, Ostrel |
| Sevar and the Reaver Coast | 3 | 2 | 28 days | Garvik. Ostrel |
| The League and the See | 11 | 5 | 23 days | Galatene. Gildesse, Tesent, Quillane, Valosse |
| Hendreth and the See | 15 | 7 | 20 days | Brisane, Galatene. Thornton, Lannoss, Lostreth, Ludock, Marrowick |
| The See and the Barrow Realm | 4 | 2 | 45 days | Hollowness. Lystrene |

From the 10 beginnings the nearest front is 1, 2, 5, 5, 6, 7, 13, 16, 19, and 19 days of road away.

**A holding** (rent for each 10 days, 3 rents kept at most, bought in the first town the run can pay in)

| Price, rent | Runs of 60 to 120 days: paid back | Runs of 120 to 240 days: paid back |
|---|---|---|
| 60, 10 | 8% in its realm, 11% anywhere, 4% by fights | 47%, 67%, 39% |
| 60, 15 | 22%, 32%, 27% | 53%, 84%, 67% |
| 60, 20 | 37%, 54%, 47% | 61%, 88%, 86% |
| 40, 10 | 25%, 37%, 32% | 57%, 86%, 71% |
| 90, 15 | 7%, 7%, 3% | 44%, 60%, 31% |

"In its realm": rent is collected in a settlement of its realm. "Anywhere": in any settlement. "By fights": 1 rent for each
3 fights won, wherever you are. In runs under 60 days a holding of 60 coin was bought in 27% of runs and paid back in 0% to 4%.
With troubles running, a holding was lost in 3% to 10% of the runs that bought one.

## Appendix B. The numbers chosen, and why

| Number | Value | Why |
|---|---|---|
| Under way on day 0 | 1 trouble, begun 10 days before | Without it 16% of runs never learn of a trouble, and the first is stood in on day 24, not day 14 |
| Next beginnings | Day 10, then every 14 days, each gap 5% shorter, least 6 | 2 to 3 running in the first 60 days, where half of all runs end. A first gap of 12 gave 3.3 at day 60 and 4.6 at day 100 |
| Where | 3 to 10 days of road from the traveller. A fair 2 to 8 | A run gets 13 days of road from its beginning. At 4 to 20 days a run of 60 days stood inside 0.9, not 1.9 |
| War | Muster 8, march 6, siege 12. The road stays marked 14 days after | 26 days from the first tiding to the fall of a town: time to hear of it, 8 days of warning, and to walk there |
| Fever | Fever 8, cordon 10. Passes on after 7 days, from a city again after 12. Reach 6 days, 6 towns | A chain of about 39 days that crosses 2 or 3 lands |
| Failed harvest | Dearth 14, hunger 18, flight 10. 3 lands | The slow one: 42 days, so a grain run can be planned |
| Fair | Cried 16 days ahead, open 10 | Cried 12 ahead and open 8, 28% were heard of in time to walk there. Now 33% |
| News | 2 days of road a day. A village or an inn hears 12 days off, a town 24, a city 40. Told for 40 days | See the variants in appendix A |
| Seen | From 3 days of road | A column or smoke. It adds 0.4 known troubles in a run of 100 days |
| Comes again | 40 days after its end | Without it long runs ran out of troubles near them |

## Appendix C. What the model leaves out

- The traveller does not react. The bot was recorded in a world without troubles and walks the same roads here.
- No deed changes a trouble. Whether a town falls is set by the seed.
- Troubles do not act on each other, except that a fair is called off.
- Only war, fever, failed harvest, and fair are modelled.
- Fights are not replayed in harder lands. Length of run and coin are those of the game today.
- Sight is reckoned from the place of a stage, not from the border of a marked land. In the game the way into a marked land would
  show the mark first, as it shows the grade today.
- A holding is bought late, by a bot that also spends on other things.

## Appendix D. The stills

Sketches. Nothing in them is built. All show one moment: the Sergeant, day 40, at Averan in the See of Thessane. Hendreth besieges
Galatene, 3 days south, and the town falls on day 48. The fever of Marvane has reached Thornton and comes to Lannoss on day 46. A
feast is cried at Clemere Abbey for days 44 to 51.

| Still | Shows | Page in `drafts/living/` | File made by `shoot.js` |
|---|---|---|---|
| 1 | The ledger at the realms: who is at war with whom | `ledger-realms.html` | `01-ledger-realms.png` |
| 2a | The ledger at a person who is dead | `ledger-person.html` | `02a-ledger-person.png` |
| 2b | The ledger at the chronicle | `ledger-chronicle.html` | `02b-ledger-chronicle.png` |
| 3a | The chart, unlearned parts blank | `ledger-chart.html?t=a` | `03a-chart-blank.png` |
| 3b | The chart, unlearned parts faint | `ledger-chart.html?t=b` | `03b-chart-faint.png` |
| 4 | The sheet of a town with the tidings heard there | `town-tidings.html` | `04-town-tidings.png` |
| 5a | The map with a front, a fever, and a tiding: ink | `map-marks.html?t=a` | `05a-map-ink.png` |
| 5b | The same: tinted lands, seals, and a short list | `map-marks.html?t=b` | `05b-map-seals.png` |

`node drafts/living/shoot.js <folder>` renders them again at 1920 by 1080 (it needs Playwright).

What is real in them and what is drawn:

- **Real:** the map under 5a and 5b (`drafts/living/img/map-base.png`, a picture of the game taken from a packed build), the sheet
  of Averan in 4 (the game's own markup and styles), the chart (`design/world/maps/chart-preview.png`), the roads of the host and
  of the fever (real roads of the baked map), the six older roads on the chart (recorded runs of the bot), every name, and the
  days of road.
- **Drawn for the sketch:** every mark and tag, the upper block of the side panel and its three deeds, the block of tidings, the
  line about the war, and the whole ledger. The story of the moment is written by hand, with the stage lengths of appendix B. It
  is not an output of the trial.
- The counts on the leaves of the ledger and the lines about Oslac are examples.
