# Gravitas — the map is the game board

A run is played on one map that the player roams. This file is the contract between the parts: the generator, the painter, the content
dealer, and the run rules. Change it first, then the code. (The flow before the map, three roads from place to place, is gone from the code.
A run saved in it, version 1, cannot be continued: the title says so, and it is cleared when a new run begins.)

## What the player does

- **One continent, made beforehand.** For now there is one continent. The generator makes it once, from a seed we choose, and it is kept as a
  file: the same land, rivers, roads, towns, lands, and realms for every run and every player. What the sites hold is dealt anew for each
  run, with the exceptions that belong to the geography (towns, crossings, the seats of lords) and the lords with a seat of their own. A
  continent generated per run stays possible later: it is the same generator with another seed.
- The continent is large: some 2,000 to 2,600 sites, 60 to 80 moves from one coast to the other by the shortest way.
- A run begins on a quiet site of the continent. The player stands on a **site** and moves along a road to a neighbouring site. Arriving there
  resolves what the site is: a fight, an event, a service, a town, a cache, a crossing, a lord's stronghold. Then they choose again.
- Most sites are **unknown** (a question mark) until the player stands on them. Landmarks (towns, strongholds, crossings) are seen from
  afar. Everything else becomes known through play: rumours in towns, events, gear, followers, attributes.
- The continent is divided into **lands** of some 15 to 40 sites: Dun Heath, the Ironpale March. A land has
  a kind (one of the twelve: market-town, pilgrim-road, old-road, standing-stones, heath, ferry, garrison, fallen-hall, battlefield, mine,
  ice-road, catacomb), and with the kind its **law of the land**, its enemies, its events, its services, its lord, its picture and its
  fight ground. The law holds for every fight in that land.
- Lands belong to **realms** (a king, the Church, a league of towns, nobody). In this rework a realm is a name, a ruler, a border on the map,
  a faction, its **people** (the enemies you meet more often inside its border, see What a site holds), its **rivals**, and your **Favour**
  with it (see Errands and favour). Any further diplomacy between realms comes later and must not be blocked by anything built now.
- **Time.** Every move takes days (1 on a road, 2 on a track through forest, marsh or hills, 3 over a pass or by ferry). The world declines:
  every 12 days every enemy gains a level and prizes rise with them. Lands further from the start are also harder. So the run has no end
  and no safe corner: it is lost when Health reaches 0.
- **Healing is predictable.** On any site the player has dealt with they may make camp: heal a quarter of their maximum Health for 2 days.
  Towns have an inn and often a healer, for coin. The generator guarantees that a place to rest or be treated and a trader are never far.
- Sites the player has dealt with can be passed through freely (the days still pass).

## Words

| word | meaning |
|---|---|
| site | one stop on the map. Has a kind and belongs to a land. |
| edge | a way between two sites: road, track, path, bridge, ford, ferry, pass. Has a number of days. |
| land | a named, connected group of sites with one of the twelve kinds and its law. |
| realm | a ruler's territory: several lands. |
| biome | the ground of a cell: sea, ice, peaks, plain, farmland, forest, marsh, heath, hills, highland, waste, snow. |
| landmark | a site seen from afar: a town, a stronghold, a crossing. |

Site kinds: `start`, `fight`, `elite`, `lord`, `event`, `service`, `town`, `cache`, `crossing`.
`sub` narrows a kind: service → `healer` `rest` `smith` `trader` `trainer` `shrine`; town → `village` `town` `city`; crossing → `bridge`
`ford` `ferry` `pass`; event → `door` (one fixed outcome, shown once the site is known) or `choice`.

## The world's data (world.js, version 2)

Two steps, kept apart:

- `World.make(seed, { onProgress })` → the **geography** `G`: cells, sites with their place, land, realm, and ways, rivers, lakes, lands,
  realms, and the sites that are fixed by the geography (`town`, `crossing`, `lord`, with their names). Every other site has `kind: null`.
  It may take as long as it needs; it runs when we make the map, not when a run starts. `node play/game/make-world.js <seed>` writes `G` in
  a compact form to `play/game/data/world-map.js` (browser global `GravitasMap`), and `World.load(baked)` gives `G` back. What is written by
  hand on top of the generator, names and the lords with a seat of their own, stands in `HAND` in make-world.js by the seed, so that a new
  bake of the same seed gives the same map. It changes no id, no place, no way, and no distance (world.test.js checks that). The game loads
  that file, so the map does not depend on how a browser rounds its arithmetic, and a later change to the generator cannot alter a map
  that runs are saved on.
- `World.deal(G, runSeed)` → the run's world `W`: the same geography, with a `kind`, `sub`, `danger`, `prize`, and `seed` dealt for every
  site that the geography left open, and the `start`. Deterministic and quick (well under a second), so a saved run keeps only its run seed.
  The balance rules below are kept by the deal, for every run seed.

Nothing in `W` changes during a run; what the player knows and has done lives in the run.

```
W = { v: 2, seed, run, w, h,                                 // grid of cells, w wide and h high; cell (cx, cy) has index cy * w + cx; y grows southward
  cells: { elev, wet, temp: Float32Array(w*h) 0..1,    // height (sea below World.SEA), moisture, warmth
           biome: Uint8Array (index into World.BIOMES), land, realm: Int16Array (id or -1), river: Uint8Array (0 none, 1 stream, 2 river, 3 great river) },
  sites:  [{ id, x, y,                                  // id is the index; x, y in cell units (not whole numbers)
             biome, land, realm, kind, sub, name,       // name: its own for landmarks, else null
             landmark, danger (1..3), level (0.., from distance to the start), prize (0..4), seed, edges: [edge ids] }],
  edges:  [{ id, a, b, kind, days, pts: [[x, y], ...] }],   // pts: the line to draw, from a to b
  rivers: [{ pts: [[x, y], ...], width (1..3), name }], lakes: [{ pts, name }],
  lands:  [{ id, kind, name, biome, realm, sites: [ids], seat (site id of its lord's stronghold or chief town), level, x, y (where its name goes), size }],
  realms: [{ id, name, ruler, faction, capital (site id), lands: [ids], tint (0..7) }],
  lords: { [site id of a seat]: enemy id },             // the lords with a seat of their own, in this run
  start } // site id
```

Helpers: `World.BIOMES`, `World.SITE_KINDS`, `World.SEA`, `World.neighbours(W, id) → [{ site, edge }]`, `World.within(W, id, steps) → [ids]`,
`World.route(W, a, b) → { sites, days }`, `World.use(DATA.places)` to learn the twelve kinds and their names.

Rules the generator keeps (world.test.js checks them over many seeds):
- geography makes sense: rivers run downhill from high ground to the sea or a lake; forests where it is wet, heath and waste where it is
  dry, snow and ice in the cold north, marsh on low wet ground, farmland round settlements, peaks and sea impassable;
- roads join the settlements by the cheapest way, cross rivers at bridges and fords, cross straits by ferry and ranges by passes;
- a land is connected, has between 12 and 45 sites, and its kind fits its ground (a mine in hills, a ferry land on water, an ice road in the
  cold, a market town's land round a city on good ground);
- what is in a land follows its kind and the place: town sites and services in and round settlements, fights and wild events in the
  outback, a lord's seat in every land that has a lord;
- balance: from any site, a `rest` or `healer` or a town lies within 5 moves and a trader within 8; fights (with elites) are 40 to 50% of
  the sites of a land, and no way from the start to a third land avoids every fight;
- the start is a quiet site in a mild land, with 3 to 5 ways out, no elite or lord within 3 moves. The geography names 4 to 8 such sites
  in different parts of the continent (`G.starts`), and the deal chooses one, so that runs do not all begin in the same corner;
- difficulty rises outward: `level` grows with distance from the start, and the late kinds (ice-road, catacomb) lie far out.

## Lords

- **Every land has one lord**, met at its seat (a `lord` site). `G.lords = [{ foe, seats }]` names the lords with a seat of their own
  (`HAND` in make-world.js, after `design/world/NAMES.md`, section 2). Such a lord holds that seat in every run and is met nowhere else, also
  where the kind of land would never deal it. 16 of the 32 bosses of the build have one. With two seats, the deal of the run chooses one, and not one at level 0 while the other lies
  further off. The seats of all other lands are dealt from the lords of the kind (`wayout` in places.js and `ALSO_LORDS` in land.js), without
  the lords who have a seat of their own. A lord named in `HAND` that the build does not know yet leaves the seat to the dealer.
- **The free seats** (63 a run, beside the 3 fallen halls) are shared by 15 bosses: the Hedge Knight, the Drunk Knight, the Oath-Breaker, and the
  Thief-Taker hold 6 to 9 each, the Champion of the Lists 6, the Creditor, the Headsman, the Famine, and the Host about 4 each, and the Witchfinder, the
  Reeve's Champion, the Fallen Paladin, the Hollow King, the Pale Rider, and the Mirror less than 3 each.
- **Grades.** A boss may be marked in build.js: `lateOnly` holds a free seat only from level 7 on (the Pale Rider, the Hollow King, the Fallen
  Paladin), `notEarly` only from level 3 on (the Champion of the Lists, the Creditor, the Witchfinder, the Host). `stands` in land.js asks, for lords
  and for the people of a realm alike. world.test.js checks that at least 12 bosses share the free seats and that none holds more than 1 in 5.
- **The gate.** You never fall into the fight against a lord. At the seat you stand at the gate first (`gate` in run.js): a sheet says who
  holds the seat and at what level the fight would be today, and you go in or turn back. Turning back costs no day more, and the seat stays.
  A lord close to a start is fair for that reason, and because its level is that of its site: `level` 0 to 9 by the distance from the
  start of the run, and 1 more for every 12 days.
- **Who tells of them.** Everybody in a realm knows its fixed lords: every town of the seat's realm tells of them, and the 4 towns
  nearest to the seat in moves (`KNOW.lords`), because some seats lie in nobody's land. Entering such a town raises the seat to level 3
  (`Run.lordsKnown` gives the page name, seat, land, level today, days, and the seats of other lords on the way, where no way avoids them).
- A seat is counted as before: 1 lord beaten, 25 points, and the enemy's trophy. The 2 mythic lords (the Mirror, the Pale Rider) have no
  seat of their own and are dealt to about 2 seats a run together.
- A hunt never names a lord.

## What a site holds (land.js)

`Land.deal(W, site, DATA) → { kind, sub, title, foe?, event?, option?, services?, cache?, toll?, law }`. Pure and deterministic from
`site.seed`, so the map can show a known site exactly as it will be. It draws from the land's kind: the kind's enemies, lords, events, and
services in the game's data. No kind of land may have fewer than 6 ordinary enemies and 3 stronger ones (the fallen hall is the exception: its
law is one enemy). Where the catalogue gives fewer, `ALSO_FIGHTS` and `ALSO_ELITES` add enemies that fit. A common service (the healer, the
inn, the smith of any town) has several names in `NAMES`, dealt by the seed of the site, and no name belongs to two services. `Land.law(W, site, DATA)` gives the law that holds there. `Land.summary(W, land, DATA)` says in plain words what
is typical of a land (its law, who fights there, what can be had), for the panel.

### The people of a realm

Inside a realm about 1 ordinary fight in 3, and about 1 stronger enemy in 3, is one of the realm's own people. The lists are `HAND.people` in
make-world.js and are baked into the map as `realms[i].people`. A list names ordinary and stronger enemies of the game, and each is dealt only
at a site of its own role.

| realm | its people |
|---|---|
| the Kingdom of Sorrowric | the Toll-Men, the Bailiff's Men, the Tax Farmer, the Men-at-Arms, the Crossbowmen, the Starved Deserter |
| the League of Lychbridge | the Toll-Men, the Bailiff's Men, the Knife-Man, the Cutpurses, the Black Fletcher |
| the Yarrowmark March | the Sergeant, the Levy, the Starved Deserter, the Crossbowmen |
| the Realm of Aldricmark | the Lost Soldier, the Pit Fighter, the Men-at-Arms, the Poacher, the Footpad |
| the Kingdom of Brockmere | the Flagellants, the Hanged Men, the Resurrection Men, the Mad Hermit, the Starved Deserter |
| the See of Greymouth | the Flagellants, the Grey Sister, the Preacher, the Relic-Thief, the Men-at-Arms |
| the Barrow Realm | the Barrow-Wight, the Hanged Men, the Grave-Bride, the Drowned, the Fen Lights |
| the Reaver Coast | the Reavers, the Toll-Men, the Starved Deserter, the Knife-Man |

- `peopleAt` in land.js decides after the land has dealt its own enemy, with dice of their own (`draw(seed, 'people')`). So the condition and
  the ground of the fight stay what they were, and a site asked twice answers the same.
- `PEOPLE` (1 in 3) counts what the land deals anyway: the realm adds only what is missing, and a land that deals more keeps it.
- Left alone: lords, fixed seats, a land held by one enemy (the fallen hall), and land that belongs to nobody. An enemy that is `lateOnly` or
  `notEarly` stands aside where the level is too low.
- The page says it in the tooltip of the realm's name, and in the panel of a site at which you do not stand: "About 1 fight in 3 in this realm is
  against its own people: ...". `Run.sight(S, id).people` gives the ids.

## Errands and favour (run.js: ERRANDS, FAVOUR)

A town has a **board** with 2, 3, or 4 errands (village, town, city), dealt anew every 12 days by dice of its own, so the same run, town, and
period give the same board. An errand taken is a **promise**: the card A Promise (a Burden) lies in the deck until it is kept or broken. You
hold at most 3.

| kind | what is asked | the usual shortest way | time given | kept when |
|---|---|---|---|---|
| Carry | a thing to a named town, seat, or crossing | 4 to 12 days | × 1.7 | you arrive |
| Bring word | word to a named seat or a garrison | 3 to 10 days | × 1.4 | you arrive |
| Hunt | a named enemy at a marked site near by, 1 level above the others of that site | 2 to 9 days | × 1.75 | you win the fight |
| Find | a lost thing at 1 of 3 marked sites that lie close together | 4 to 12 days over all 3 | × 1.4 | you choose to give it back |

- Every errand gets 2 days on top, for 1 camp (`rest`). 1 offer in 5 is of a long way, 13 to 24 days (`far`). A way of 13 days or more pays
  a Rare card (`long`), a shorter one an Uncommon card: 1 of 3, or none.
- **The shortest way** never leads through the seat of a lord who still holds it. A Find is reckoned over all 3 sites. A site you have been
  to, or whose holding you know, is out of the search, so knowledge shortens it.
- **Kept**: coin, the card in the place of A Promise, Favour +1, and 10 points of score. **Broken** (the last day passes, a hunt is lost or
  yielded, you give the errand up, or you keep what you found): A Promise becomes a Broken Oath, and Favour −1.
- **Favour** with a realm runs from −3 to +3. From +2, services in its towns cost 15% less and its boards hold 1 more errand. From −2,
  services cost 25% more, and a board holds 1 errand without coin and without a card (`amends`), which is the way back.
- **Rivals.** Six pairs of realms pull against each other (`HAND.rivals` in make-world.js, after appendix B1 of LORE.md): Sorrowric with
  Yarrowmark, Aldricmark, and the Reaver Coast; the See of Greymouth with Brockmere, the League, and the Barrow Realm. When your Favour with a
  realm rises by a kept promise, your Favour with each of its rivals falls by 1, but never below −1 in this way (`FAVOUR.rival`). Only a broken
  promise goes lower, and it pleases no rival. Where your Favour is already +3 it does not rise, and no rival is hurt.
- What a promise does to your Favour is said before you take it (`errandView().favours`: on the board, and on the errand's own sheet), in the
  journal beside each realm's name (`favourOf().rivals`), and on the sheet of the kept promise (`favour` items of `out`).
- **The marks stay fair with rivals.** Worse prices begin at −2, which rivals alone cannot reach. In a model of 6 promises a run the share of
  runs that ever stand at −2 or lower rises from 6% to 14% for a player who keeps 4 promises in 5, and from 0% to 3% for one who keeps 19 in 20.
  Favour changes prices and boards only. It makes no enemy stronger.
- The numbers were set with bots: `node play/game/run.test.js --map --bots 400`. A careful bot that takes only what lies on its way should
  come out 10 to 25% ahead in coin and cards of the same bot without errands, and one that takes everything should do worse than the careful one. `TUNE='{…}'`
  tries other numbers.
- The page: the board from the town's sheet, the journal (key J), flags with the days left, the 3 sites of a Find and its land outlined, and
  the way of the chosen promise drawn on the map. `Run.boardOf`, `Run.errands`, `Run.favourOf`, `Run.wayTo` give the page every number and sentence.

## What the run keeps (run.js)

`S.map = { seed, at, day, seen: { [siteId]: level }, done: { [siteId]: true } }` with knowledge levels 0 unseen, 1 a site is there,
2 kind known, 3 contents known, 4 dealt with. Besides these: `errands` (the promises held), `favour` (`{ [realmId]: n }`), and `boards`
(`{ [townId]: { p: period, offers, amends } }`). A saved run is `v: 2` and refers to sites and lands by id, never by name, so a change of
names does not touch it. A save without the three loads with none. The rules own knowledge; the painter only draws what it is told.
`Run.newRun` without a world gives a character with no map (`phase: 'bare'`): every sheet can be laid for it by name (`Run.open`), and the
simulator and the checks use it. `sim.js` plays whole runs on the map (`node play/game/sim.js runs`), and `data/check-events.js` takes every
option of every event at a site of a land where the event fits.

## The painter (ui/map-view.js)

`MapView.mount(el, { W, at, know(site) → 0..4, describe(site) → panel content, status() → html, onTravel(site), onCamp() })` and
`view.set({ at })`, `view.refresh()`. Optional: `errands()` → the promises to mark, `cover()` → what lies over the map's top left corner. It draws the land as an engraved map in the game's bronze and slate: ground by biome with drawn
signs (trees, reeds, hills, peaks, fields, drifts), rivers, coasts, roads by kind, borders of realms, names of lands and realms, sites by
what is known of them, and darkness over what has not been seen. It keeps nothing and decides nothing. The flag of a promise stands beside
its goal on the side where it covers least: never the sign and the name of the goal where another side is free, and as little as can be of
the sites around it and of the player's marker (`drawnAround`, `flagBox`).

## Who owns what

| part | files |
|---|---|
| generator | `play/game/world.js`, `play/game/world.test.js`, `play/game/make-world.js`, `play/game/data/world-map.js` (made by it) |
| painter | `play/game/ui/map-view.js`, `play/game/ui/map-view.css`, `play/game/dev-map.html` |
| content dealer | `play/game/land.js`, `play/game/land.test.js` |
| run rules and screens | `play/game/run.js`, `play/game/ui/run-view.*`, `play/game/run.test.js` (after the generator and the dealer exist) |
