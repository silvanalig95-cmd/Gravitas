# Gravitas — the map is the game board

A run is played on one map that the player roams. This file is the contract between the parts: the generator, the painter, the content
dealer, and the run rules. Change it first, then the code. (The flow before the map, three roads from place to place, is gone from the code.
A run saved in it, version 1, cannot be continued, and neither can one saved under the rules of version 2, where days made enemies stronger. The
title says so, and it is cleared when a new run begins.)

## What the player does

- **One continent, made beforehand.** For now there is one continent. The generator makes it once, from a seed we choose, and it is kept as a
  file: the same land, rivers, roads, towns, lands, and realms for every run and every player. What the sites hold is dealt anew for each
  run, with the exceptions that belong to the geography (towns, crossings, the seats of lords) and the lords with a seat of their own. A
  continent generated per run stays possible later: it is the same generator with another seed.
- The continent is large: some 2,000 to 2,600 sites, 60 to 80 moves from one coast to the other by the shortest way.
- A run begins at 1 of 10 places, all over the map. The title offers 3 of them, and leaves it to chance if the player does not choose
  (see Where a run begins). The player stands on a **site** and moves along a road to a neighbouring site. The ways
  are a network of roads (see Roads): great roads between the cities, roads to the towns, tracks and paths to everything else. Arriving there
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
- **Time.** Every move takes 1 to 4 days. The days follow the road: how long the way is, what class of road it is, the ground it crosses,
  and a ford, ferry or pass on it (see Roads, "Days"). Days matter for the
  promises held, for the troubles of the land and for who takes an emptied site (see The living land), and for nothing else: no enemy
  grows stronger because days pass.
- **How hard a fight is** depends on the grade of the land and on what the player has done, never on how far they have walked or in which
  direction (see How hard a fight is). It never stops rising, so the run has no end: it is lost when Health reaches 0.
- **Healing is predictable.** On any site the player has dealt with, except in a town, they may make camp for as many nights as they choose, at a
  risk that is stated (see Camp). Towns have an inn and often a healer, for coin and without risk. The generator guarantees that a place to
  rest or be treated and a trader are never far: outside the Deadly lands a town, an inn, or a healer lies within 5 moves of every site, half of
  them within 2 days, 9 in 10 within 6, none beyond 14
  (the island in the far north-east lies behind a sea ferry of 4 days).
- Sites the player has dealt with can be passed through freely (the days still pass).

## Words

| word | meaning |
|---|---|
| site | one stop on the map. Has a kind and belongs to a land. |
| edge | a way between two sites, along the roads: great road, road, track, path, or named after the crossing on it (bridge, ford, ferry, pass). Has a number of days. |
| stretch | one piece of road between two forks or sites, of one class. An edge is one stretch or several, end to end. |
| land | a named, connected group of sites with one of the twelve kinds and its law. |
| realm | a ruler's territory: several lands. |
| biome | the ground of a cell: sea, ice, peaks, plain, farmland, forest, marsh, heath, hills, highland, waste, snow. |
| landmark | a site seen from afar: a town, a stronghold, a crossing. |
| grade | how hard a land is, the same in every run: Quiet, Dangerous, or Deadly. The same three words and marks stand for a single fight. |
| growth | the levels every enemy has gained by what the player has done in this run. |

Site kinds: `start`, `fight`, `elite`, `lord`, `event`, `service`, `town`, `cache`, `crossing`.
`sub` narrows a kind: service → `healer` `rest` `smith` `trader` `trainer` `shrine`; town → `village` `town` `city`; crossing → `bridge`
`ford` `ferry` `pass`; event → `door` (one fixed outcome, shown once the site is known) or `choice`.

## The world's data (world.js, version 3)

Two steps, kept apart:

- `World.make(seed, { onProgress })` → the **geography** `G`: cells, sites with their place, land, realm, and ways, rivers, lakes, lands,
  realms, and the sites that are fixed by the geography (`town`, `crossing`, `lord`, with their names). Every other site has `kind: null`.
  It may take as long as it needs; it runs when we make the map, not when a run starts. `node play/game/make-world.js <seed>` writes `G` in
  a compact form to `play/game/data/world-map.js` (browser global `GravitasMap`), and `World.load(baked)` gives `G` back. What is written by
  hand on top of the generator (names of sites, lands, realms, rulers, rivers and lakes, as `design/world/renames.json` lists them; the lords with a seat of their own, the people and the rivals of realms, the grades of the lands, and the
  places where a run may begin) stands in `HAND` in make-world.js by the seed, so that a new bake of the same seed gives the same map. All of it is
  written by name, never by number, so that it still fits when sites are placed or numbered anew, and a name that is not on the map stops the
  bake. It changes no id, no place, no way, and no distance (world.test.js checks that). The game loads
  that file, so the map does not depend on how a browser rounds its arithmetic, and a later change to the generator cannot alter a map
  that runs are saved on.
- `World.deal(G, runSeed, { start })` → the run's world `W`: the same geography, with a `kind`, `sub`, `danger`, `prize`, and `seed` dealt for every
  site that the geography left open, and the `start` (the one asked for, or one of `G.starts` by the run seed). Deterministic and quick (well under a second), so a saved run keeps only its run seed and its start.
  The balance rules below are kept by the deal, for every run seed.

Nothing in `W` changes during a run; what the player knows and has done lives in the run.

```
W = { v: 3, seed, run, w, h,                                 // grid of cells, w wide and h high; cell (cx, cy) has index cy * w + cx; y grows southward
  cells: { elev, wet, temp: Float32Array(w*h) 0..1,    // height (sea below World.SEA), moisture, warmth
           biome: Uint8Array (index into World.BIOMES), land, realm: Int16Array (id or -1), river: Uint8Array (0 none, 1 stream, 2 river, 3 great river) },
  sites:  [{ id, x, y,                                  // id is the index; x, y in cell units (not whole numbers)
             biome, land, realm, kind, sub, name,       // name: its own for landmarks, else null
             landmark, danger (1..3), level (0, 2, or 4, by the grade of its land), prize (0..4), seed, edges: [edge ids] }],
  edges:  [{ id, a, b, kind, days (1..4), cls (0..3), main (cls <= 1),   // kind: 'great' 'road' 'track' 'path', or the crossing on it: 'ferry' 'pass' 'ford' 'bridge'
             segs: [±(stretch id + 1), ...],            // the stretches it runs along, from a to b; negative: that stretch backwards
             pts: [[x, y], ...] }],                     // the line from a to b: the points of its stretches, end to end
  roads:  [{ id, cls (0 great road, 1 road, 2 track, 3 path, 4 relic of an old road: no edge runs along it),
             kind (null, or 'bridge' 'ford' 'ferry' 'pass'), old (part of a straight road of the dead empire), name (or null), pts }],
  rivers: [{ pts: [[x, y], ...], width (1..3), name }], lakes: [{ pts, name }],
  lands:  [{ id, kind, name, biome, realm, sites: [ids], seat (site id of its lord's stronghold or chief town), grade (1 Quiet, 2 Dangerous, 3 Deadly), level, x, y (where its name goes), size }],
  realms: [{ id, name, ruler, faction, capital (site id), lands: [ids], tint (0..7) }],
  lords: { [site id of a seat]: enemy id },             // the lords with a seat of their own, in this run
  start } // site id
```

Helpers: `World.BIOMES`, `World.SITE_KINDS`, `World.SEA`, `World.neighbours(W, id) → [{ site, edge }]`, `World.within(W, id, steps) → [ids]`,
`World.route(W, a, b) → { sites, days }`, `World.GRADES`, `World.GRADE_LEVEL`, `World.offers(G, seed, n)` (the places to begin a player is
offered), `World.beginning(G, id)` (what lies near one of them).

Rules the generator keeps (world.test.js checks them over many seeds):
- geography makes sense: rivers run downhill from high ground to the sea or a lake; forests where it is wet, heath and waste where it is
  dry, snow and ice in the cold north, marsh on low wet ground, farmland round settlements, peaks and sea impassable;
- roads join the settlements by the cheapest way, cross rivers at bridges and fords, cross straits by ferry and ranges by passes
  (the rules of the network itself stand under Roads);
- a land is connected, has between 12 and 45 sites, and its kind fits its ground (a mine in hills, a ferry land on water, an ice road in the
  cold, a market town's land round a city on good ground);
- what is in a land follows its kind and the place: town sites and services in and round settlements, fights and wild events in the
  outback, a lord's seat in every land that has a lord;
- balance: from any site, a `rest` or `healer` or a town lies within 5 moves and a trader within 8; fights (with elites) are 40 to 50% of
  the sites of a land, and no way from the start to a third land avoids every fight;
- the start is an empty site in a land that is easy by its kind, with 3 to 5 ways out (roads.js sets such a site by the town of every start that the hand
  names), no elite or lord within 3 moves. The generator finds 4 to
  8 such sites in different parts of the continent (`G.starts`); on the baked continent they are chosen by hand;
- a land has a grade. The generator gives it by the kind of land (`KIND_GRADE`); on the baked continent it is written by hand.

## How hard a fight is

**Level of an enemy = growth + grade of the land + what the site adds.**

| part | levels |
|---|---|
| grade of the land | Quiet 0, Dangerous 2, Deadly 4 (`GRADE_LEVEL` in world.js) |
| the site | a stronger enemy 1, a lord 1, the enemy of a hunt 1 more, a lord of a mine 1 for every level of it you have won |
| growth | 1 for every 12 points (`GROWTH` in run.js): a won fight gives 3 points, a beaten lord 8, an event, a cache, or a crossing 1 |

- Walking, waiting, camping, buying, towns, services, fights yielded, and fights at a camp add nothing. Growth never stops and has no upper end.
- The player sees the number in three places: the line of the day in the panel ("All enemies are 2 levels stronger than at the start."), the tooltip
  of an enemy's level, which adds up the parts, and the journal, with the points and the rule. `Run.strength(S)` and `Run.levelOf(S, id)` give them.
- **Harder lands pay better.** `prize` of a site rises with the grade; `pays` in land.js turns it into coin, the rarity of the cards, and the gear. A lord
  pays by the grade alone (`LORD_PAYS`): 22, 28, or 34 coin and 4 for each level (every fight pays eight tenths of what the tables say: `PURSE` in `run.js`), better cards, and in a Deadly land 4 cards and 3 pieces of gear to choose
  from. `GRADE_TEXT` in land.js is the one place where the grades are explained; the panel, the legend, and the journal use it.
- What is met goes by the grade as well: `lateOnly` bosses and events of the late band only in Deadly lands, `notEarly` ones in all but the Quiet.

**The grades** are written by hand (`HAND[14].grades` in make-world.js), after LORE.md and the kinds of land. Of 82 lands 26 are Quiet, 34 Dangerous,
22 Deadly. `design/world/maps/grades.png` shows them (`node design/world/make-maps.js grades`). They are a patchwork, and world.test.js checks it: every
quarter of the map and every realm of 3 lands or more has all three, each Quiet land borders a harder one, from 9 lands in 10 every grade
lies within 2 borders, and the north has more than twice the share of Deadly lands, with Quiet ones round its towns.

## Where a run begins

10 places, one in or beside every realm where living people rule, and one in the Barrow Realm. They are written as a land and a town
(`HAND[14].starts`); `startBy` in make-world.js finds the site by the rule in `START`: in that land, 3 to 5 ways out, 4 moves or more from
the seat of a lord, 3 kinds of land or more within 8 moves, and of these the one nearest to the town. The land must be Quiet, or the bake stops.

| land | realm | town |
|---|---|---|
| the Lych Mile | the Kingdom of Hendreth | Bosvern, 1 day |
| Saint Edran’s Way | the Kingdom of Sevar, beside the Reaver Coast | Orranden, 1 day |
| Hazel Chase | the Realm of Aldricmark | Sableby, 1 day |
| Saint Velian’s Way | the Kingdom of Sevar | Larkwell, 1 day |
| Saint Cuthred’s Mile | the Realm of Aldricmark | Widowick, 1 day |
| the Ravorn Liberty | the Varsk March | Uldar, 1 day |
| the Boar Street | the Barrow Realm | Hollowness, 2 days |
| the Valosse Shire | the League of Valosse | Pontane, 1 day |
| Thessane Fields | the See of Thessane | Thessane, 1 day |
| Ormbrook Fields | the Kingdom of Sevar, the north-east | Dunmar, 1 day |

The title offers 3 of them, of 3 realms, new ones each time, beside "Leave it to chance", which is chosen until the player chooses otherwise. From every
one of them the first 10 moves offer 7 fights or more without entering a harder land.

## Camp

"Make camp" opens one sheet (`Run.campPlan`): a row for 1 night, 2 nights, and so on until Health and Nerve are full, with the Health and Nerve you will have, the
days, and the chance of an attack over all those nights. One choice, one result (`Run.camp(S, nights)`).

- A night takes 1 day and heals 1/5 of maximum Health and 1 Nerve (`CAMP` in run.js).
- The risk of a night is 10% in a Quiet land, 20% in a Dangerous one, 30% in a Deadly one, and 5% more for every night already spent at that site. The run keeps the
  nights of each site (`S.map.slept`), so coming back does not start anew. It is never more than 90%.
- Who keeps watch lowers it, each night: the Stray Hound and the Hound-Keeper by 5%, the Torchbearer and the Hooded Lantern by 3% (`kit.watch` in `data/sheet.js`).
- An attack ends the camp in the night it comes. You keep what the nights before healed, and fight an ordinary enemy of the land or its realm (`Land.raiders`) at the level of
  the land. A win pays 4 coin and 1 for each level (eight tenths of it: `PURSE`), no card, no gear, and no trophy, and adds no growth. An enemy you let go still gives what it gives (`spareOf` in run.js). Yielding costs half your coin, as in any fight.
- No camp in a town: the inn is there for that. No camp with full Health and Nerve, and none while a sheet or a fight is open.
- The page warns in the row of a night if the last day of a promise would pass in it.
- The numbers were set with bots (150 runs each) that never camp, or camp below 40, 60, 80, or 100% of their Health. Mean score, Sworn: 119, 160, 150, 125, 145. Sellsword: 98, 113, 123, 118, 125.
  Penitent: 62, 87, 86, 81, 75. So never to camp is clearly worst, and to camp for a scratch gains no score. It does bring about twice as many lords, and half of all
  deaths then come in camp. With a risk of 8, 16, and 24% camping always was the best, so the risk may not be lower than it is.

## Roads (roads.js)

`Roads.lay(G0, { starts })` is a step of the bake: `make-world.js` hands it the continent of `World.make` and writes what it returns.
It keeps the ground and every site with a kind (towns, crossings, seats of lords) with its place, name, land and realm, and keeps the
bridges, fords, ferries and passes: they are the only places where a way crosses a river, water, ice or peaks. It lays every other way
anew and sets the open sites (kind null) anew. Site ids are therefore not those of `World.make`; `HAND` finds everything by name.
The generator alone (`World.make`, any seed) still gives a playable lattice, each of its ways one stretch.

- **Classes.** `great` (0): between the cities, by way of the towns nearly on the line. `road` (1): to the other towns, the villages
  and the strongholds. `track` (2) and `path` (3): to the open sites, a path where the ground is rough (forest, marsh, hills, highland,
  waste, snow). A cell that carries a road is cheaper for the next one, so roads gather into trunks and fork.
- **Old roads.** Through every land of the kind old-road runs a straight road of the dead empire. Where living roads use it, it is a
  stretch like any other (`old: true`). The rest is a relic (`cls: 4`): drawn, and travelled by no edge.
- **Sites where they happen to be.** Open sites are drawn by a weight: thick by towns, on roads, at forks and at the edge of woods, thin
  in waste, snow, marsh and high country. No two sites stand nearer than `Roads.APART` (2.3 cells), so that their signs do not overlap
  at the two near zooms. A fork need not have a site: an edge then runs through it along two stretches.
- **Edges.** Every edge joins two sites along the stretches between them (`segs`), and `pts` are the points of those stretches, so
  two edges that share a stretch share its points. Of two ways between the same two sites the quicker is kept.
- **Days.** A stretch takes its length in cells divided by the speed of its class, `Roads.SPEED = [8.5, 6.5, 5, 3.6]` cells a day on
  open ground, and more on slow ground (forest, marsh, hills, highland, waste, snow; a made road feels the ground less than a path).
  A bridge takes only its length; a ford half a day more; a ferry 1 to 2 days and more with its length; a pass its length at 2.3 to 3.2
  cells a day. The days of an edge are the sum over its stretches, rounded, and at least 1 and at most 4. So a great road carries
  about twice as far in a day as a path, and a longer good way can be quicker than a shorter bad one.
- **Names.** `HAND[seed].roads` in make-world.js names 10 to 16 roads: `[town, town, ..., name]`; every stretch of great road or road
  on the quickest made way from each town to the next takes the name, unless it has one already.

Rules of the network (world.test.js, on the baked continent):
- every edge runs from site to site along stretches; shared stretches have the same points; no stretch crosses another; every stretch
  that is not a relic is travelled by some edge;
- all four classes have ways; the great roads join the cities; every town has a made road;
- legs between neighbours differ widely (the longest more than 5 times the shortest); the wild is more thinly set than the fields;
- at least 80% of the ways take 1 or 2 days and none more than 4; the continent is 60 to 85 moves across by the shortest way;
- a site has 2.4 to 3.2 ways on average (2.7 to 3.4 on the lattice), 8 to 22% of the sites are dead ends (3 to 12%), over 3% are hubs
  (5%), under 1% have 7 to 9 ways and none more (none above 6). The old numbers were those of an even grid.
- healing: outside the Deadly lands a town, an inn or a healer lies within 5 moves, within 6 days in 9 cases of 10, and never more
  than 14 days off (12 on the lattice: the island in the far north-east now lies behind a sea ferry of 4 days).
- the painter's lines (ui/map-roads.js) are held against the same data: `MapRoads.DAY` equals `Roads.SPEED`.

## Lords

- **Every land has one lord**, met at its seat (a `lord` site). `G.lords = [{ foe, seats }]` names the lords with a seat of their own
  (`HAND` in make-world.js, after `design/world/NAMES.md`, section 2). Such a lord holds that seat in every run and is met nowhere else, also
  where the kind of land would never deal it. 16 of the 32 bosses of the build have one. With two seats, the deal of the run chooses one. The seats of all other lands are dealt from the lords of the kind (`wayout` in places.js and `ALSO_LORDS` in land.js), without
  the lords who have a seat of their own. A lord named in `HAND` that the build does not know yet leaves the seat to the dealer.
- **The free seats** (63 a run, beside the 3 fallen halls) are shared by 15 bosses. A run holds on average about 9 seats of the Hedge Knight and of the Drunk Knight, 7 of
  the Oath-Breaker and of the Thief-Taker, 5 of the Headsman and of the Famine, 3 to 4 of the Champion of the Lists, the Reeve's Champion, the Creditor, and the Host, 1 to 2 of the Fallen
  Paladin, the Hollow King, and the Pale Rider, and fewer than 1 of the Witchfinder and of the Mirror.
- **Marks.** A boss may be marked in build.js: `lateOnly` holds a free seat only in a Deadly land (the Pale Rider, the Hollow King, the Fallen
  Paladin), `notEarly` in none that is Quiet (the Champion of the Lists, the Creditor, the Witchfinder, the Host). `stands` in land.js asks, for lords
  and for the people of a realm alike. world.test.js checks that at least 12 bosses share the free seats and that none holds more than 1 in 5.
- **The gate.** You never fall into the fight against a lord. At the seat you stand at the gate first (`gate` in run.js): a sheet says who
  holds the seat and at what level the fight would be today, and you go in or turn back. Turning back costs no day more, and the seat stays.
  A lord is 1 level above the other enemies of its land, so a lord in a Quiet land is fair early, and one in a Deadly land is for a grown deck.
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

### Stronger enemies take the place of simple ones (expansion 3)

An enemy's data says its stage: 1 for a beginner's enemy, 2 and 3 for harder ones. From level `FADE.from` (3) on, an ordinary or stronger enemy of stage 1
gives its place to one of stage 2 or 3, more often with each level, up to level `FADE.full` (9), where 1 in 10 keeps it. The level is that of the site
with everything the enemies have grown. Each site draws one number for this, so a site never goes back, and the replacements of a land are taken along
one row, so that the same one does not come twice before the others have come.

Who comes: the enemies of the land's own row (`K.fight`, `K.elite`) of stage 2 or 3. **A new enemy needs nothing more than its stage and its place in
`ALSO_FIGHTS` or `ALSO_ELITES`.** Where a land has fewer than `LATE.fill` of its own, `LATE.fight` lends it others, and they drop out by themselves as new
ones are added. From level `LATE.gate` on, a stronger enemy of stage 2 may also hold an ordinary fight. `LATE.guard` names who holds a crossing then, and
`LATE.folk` who joins the people of a trouble. Hunts, the people of a realm, and those who come to an emptied site go by the same rule (`thin`).

What a site holds is fixed when you learn it: run.js keeps in `S.map.fix[siteId]` by how many levels the enemies had grown on that day (`fixAt`), so the
enemy you were told of is the one you meet, only stronger.

### The people of a realm

Inside a realm about 1 ordinary fight in 3, and about 1 stronger enemy in 3, is one of the realm's own people. The lists are `HAND.people` in
make-world.js and are baked into the map as `realms[i].people`. A list names ordinary and stronger enemies of the game, and each is dealt only
at a site of its own role.

| realm | its people |
|---|---|
| the Kingdom of Sevar | the Toll-Men, the Bailiff's Men, the Tax Farmer, the Men-at-Arms, the Crossbowmen, the Starved Deserter |
| the League of Valosse | the Toll-Men, the Bailiff's Men, the Knife-Man, the Cutpurses, the Black Fletcher |
| the Varsk March | the Sergeant, the Levy, the Starved Deserter, the Crossbowmen |
| the Realm of Aldricmark | the Lost Soldier, the Pit Fighter, the Men-at-Arms, the Poacher, the Footpad |
| the Kingdom of Hendreth | the Flagellants, the Hanged Men, the Resurrection Men, the Mad Hermit, the Starved Deserter |
| the See of Thessane | the Flagellants, the Grey Sister, the Preacher, the Relic-Thief, the Men-at-Arms |
| the Barrow Realm | the Barrow-Wight, the Hanged Men, the Grave-Bride, the Drowned, the Fen Lights |
| the Reaver Coast | the Reavers, the Toll-Men, the Starved Deserter, the Knife-Man |

- `peopleAt` in land.js decides after the land has dealt its own enemy, with dice of their own (`draw(seed, 'people')`). So the condition and
  the ground of the fight stay what they were, and a site asked twice answers the same.
- `PEOPLE` (1 in 3) counts what the land deals anyway: the realm adds only what is missing, and a land that deals more keeps it.
- Left alone: lords, fixed seats, a land held by one enemy (the fallen hall), and land that belongs to nobody. An enemy that is `lateOnly` or
  `notEarly` stands aside where the grade is too low.
- The page says it in the tooltip of the realm's name, and in the panel of a site at which you do not stand: "About 1 fight in 3 in this realm is
  against its own people: ...". `Run.sight(S, id).people` gives the ids.

## Errands and favour (run.js: ERRANDS, FAVOUR)

**Towns have no board** (since 30 December). What drives a run is its Ordeal (`ordeal.js`); a town is for healing, buying, and what people tell. Two switches in `ERRANDS` say so:
`boards: false` (no board in any town, and nothing a town says speaks of one) and `days: false` (a promise has no last day: it is never late, and only you can break it). What stays:

- **A promise as a price.** A few keepers, strangers, and people on the road ask one of you. It is an errand of the four kinds below, lies in the deck as A Promise, is kept at its place, and is
  broken when you give it up, lose or yield the hunt, or keep what you found. `errandView().last` and `.left` are null, and the map's flag reads "A promise".
- **Favour from fights.** Every `FAVOUR.wins` (4) fights won in the lands of a realm raise your Favour there by 1. Fights against its own people do not count, and neither do fights in camp or
  ones you did not win. `S.map.cleared` holds the count per realm; the count still missing stands in the hover of Favour. It rises by a kept promise as before.
- **`named`** (kit of followers and gear): coin when your Favour with a realm rises, by whatever cause (Courier's Satchel, The Gleeman). It took the place of `errand` and `slack`.
- The League's new ruler (THE DEATHS) pays 4 coin more for each fight won on its land (`deathsPays`), where he paid more for errands.

All that follows on boards and last days describes the machinery behind the two switches. The tests that hold it (`run`, `ledger`, `deeds`, `wanderers`, `work`, `deaths`) turn them on for themselves.

A town had a **board** with 2, 3, or 4 errands (village, town, city), dealt anew after every 3 won fights (`ERRANDS.anew`), wherever they were won. The board says how many
are still to win. It has dice of its own, so the same run, town, and period give the same board. An errand taken is a **promise**: the card A Promise (a Burden) lies in the deck until it is kept or broken. You
hold at most 3.

| kind | what is asked | the usual shortest way | time given | kept when |
|---|---|---|---|---|
| Carry | a thing to a named town, seat, or crossing | 4 to 12 days | × 1.7 | you arrive |
| Bring word | word to a named seat or a garrison | 3 to 10 days | × 1.4 | you arrive |
| Hunt | a named enemy at a marked site near by, 1 level above the others of that site | 2 to 9 days | × 1.75 | you win the fight |
| Find | a lost thing at 1 of 3 marked sites that lie close together | 4 to 12 days over all 3 | × 1.4 | you choose to give it back |

- Every errand gets 2 days on top, for 2 nights of camp (`rest`). 1 offer in 5 is of a long way, 13 to 24 days (`far`). A way of 13 days or more pays
  a Rare card (`long`), a shorter one an Uncommon card: 1 of 3, or none.
- **The shortest way** never leads through the seat of a lord who still holds it. A Find is reckoned over all 3 sites. A site you have been
  to, or whose holding you know, is out of the search, so knowledge shortens it.
- **Kept**: coin, the card in the place of A Promise, Favour +1, and 10 points of score. **Broken** (the last day passes, a hunt is lost or
  yielded, you give the errand up, or you keep what you found): A Promise becomes a Broken Oath, and Favour −1.
- **Favour** with a realm runs from −3 to +3. From +2, services in its towns cost 15% less and its boards hold 1 more errand. From −2,
  services cost 25% more, and a board holds 1 errand without coin and without a card (`amends`), which is the way back.
- **Rivals.** Six pairs of realms pull against each other (`HAND.rivals` in make-world.js, after appendix B1 of LORE.md): Sevar with
  Varsk, Aldricmark, and the Reaver Coast; the See of Thessane with Hendreth, the League, and the Barrow Realm. When your Favour with a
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
- The page: the board from the town's sheet, the journal (key J), flags with the days left, the 3 sites of a Find ringed, and
  the way of the chosen promise drawn on the map as a firm line. No land is outlined: an outline reads as a way. While an errand is being chosen (the board, the ledger) the map shows
  that one alone, as near as it fits: the rest is dimmed, the sites of a Find carry letters with the days to each (the same letters stand in the text beside the map, and the pointer
  on one draws the way to it), and every other errand shows only its number. `Run.boardOf`, `Run.errands`, `Run.favourOf`, `Run.wayTo` give the page every number and sentence.

## Coming back (run.js: RETURN, returnOf, returnHere)

A place keeps what the player did there. Nothing is used up by leaving, and nothing comes back by leaving and arriving. What a place
offers comes back by the count of fights won (`S.map.won`), never by days, because days cost nothing by themselves, and so walking to an
inn after every fight gains nothing. One thing alone goes by days: who takes a site the player has emptied (see The living land).

| Kind of site | What a return finds |
| --- | --- |
| Town, city, village | Open for good. What was taken or bought stays so. New offers in every service after 3 won fights (`ERRANDS.anew`). What the town knows is told once. |
| Healer, place to rest | An offer that restores Health is taken once, and says "Taken. Back after you win N more fights." It is back with the new offers. |
| Trader, smith, trainer, shrine | A ware is bought once ("Bought."). New wares or offers after 3 won fights. |
| A service standing alone | The same as a service in a town. |
| Site held by enemies (fight, stronger enemy) | Won: the enemy is slain, got away, or was let go. The site is emptied, and **the same enemy never holds it again**. After 8 to 14 days someone else may: another enemy, peaceful folk, or nobody (see The living land, "An emptied site"). Nothing comes while the player stands on it. In a land whose law names its one enemy the site stays empty. Yielded or bought off: the enemy never left. |
| Lord's seat | The lord is beaten once. The seat stays empty. |
| Cache | Emptied once. Nothing is left. |
| Crossing | Free to cross for the rest of the run. |
| Event, door | Happens once. A door left shut can still be opened while one stands there. |
| Camp | No site: the nights slept at a site are counted (`slept`), as before. |

The run keeps `stock: { [siteId]: period }` (the period of 3 won fights in which a place last dealt its offers; entering it in a later
period deals them anew). `busy.news` names what is new on this visit. What becomes of an emptied site is kept in `slots` and `ran`
(see The living land). A save without them loads with none.

`Run.returnOf(S, site)` gives `{ state, text, rule, n }` for a site dealt with, `null` otherwise. `state`: `over` (nothing more happens
there), `open` (a town or service, as it was left), `new` (new offers or a new board wait), `quiet` (emptied: someone else may take it,
or has and the player has not heard of it), `back` (held again, and the player knows by whom). `text` is the one line a screen shows
("New offers after you win 3 more fights.", "Empty. After some days someone else may hold this site.",
"Held again: The Starved Deserter.", "Nobody has taken this site. It stays empty."); `rule` explains it on hover. `Run.returnHere(S, key?)` is the same for the town, or the one service, the player stands in. The result of a fight
won at a site says in one line what becomes of the site, and where the enemy ran if it got away (`ret`).

On the map a site dealt with shows its state (`state(site)` of the painter): grey with a tick when it is over, grey with three dots when
it is emptied, a bright stud when something new waits or someone else holds it, and its plain sign while a town or service is open.

## The living land (troubles.js, data/troubles.js, ui/living-view.js)

Step 1 of `design/world/living/LIVING.md` (its section 0 holds the owner's rulings). The land changes with the days of a run, by causes
of its own. Nothing is kept between runs. Every number below is in `data/troubles.js` (`TUNE`, `SLOTS`).

**Troubles.** Four kinds: war, fever, failed harvest, fair. One is 10 days old when a run begins; the next begins on day 4, and then one
every 2 days, somewhere on the continent. The kinds are dealt like cards from a bag of seven: one fever, one failed harvest, two wars, three fairs. **Where the traveller
stands is never asked**: two walks on one seed see the same troubles on the same days (`troubles.test.js`). At most 2 wars at a time; a
town, a land, or a pair of realms is left alone for 40 days after its trouble ends.

| Kind | Where it begins | Stages, in this order (days) | What it does | What may last for the rest of the run |
| --- | --- | --- | --- | --- |
| War | A front between two rival realms | Muster 6 to 10 · march 4 to 8 · siege 11 to 18 · then a second town (march, siege) if the first fell · truce | Services in the towns of both realms cost 15% more. In the lands of the march 1 fight in 3 is against the host. A besieged town is shut, and its land is one grade harder. | The town falls: 1 in 2 (the second town: 35 in 100). A fallen town is sacked (in ruins), or its land passes to the realm that took it: 1 in 2 each. A city never falls. |
| Fever | A town | Fever 6 to 10 · gate shut 8 to 12 · passed. After 5 to 9 days it reaches the nearest town within 6 days of road; at most 6 towns | Services in a town with fever cost 25% more. Then its gate is shut. In its land 1 fight in 3 is against the fever's people. | A village is left empty: 35 in 100. |
| Failed harvest | Up to 3 neighbouring farming lands of one realm | Bread is dear 11 to 17 · hunger 14 to 22 · flight 8 to 12 · over | Services in their towns and villages cost 20% more. In the hunger the villages shut their doors and 1 fight in 3 is against the hungry. In the flight those lands are one grade harder. | A village is left empty: 1 in 3. |
| Fair | A town, not one whose land has a trouble | Cried 16 days ahead · open 16 to 24 · over | Services in that town cost 20% less. In its land 1 fight in 3 is against the people of the fair. | Nothing. |

- **The trouble's people** are enemies the game already has (`KINDS[kind].people`, by the role of the site). In a land named by a law as
  having one enemy, and at a lord's seat, nothing changes.
- **One grade harder** is the step of the land's grade (Quiet to Dangerous: 2 levels; Dangerous to Deadly: 2 levels; a Deadly land stays
  as it is), and a fight there pays as the harder grade. A land is never more than one grade harder: where the worst stages of two
  troubles would meet in one land, the earlier trouble has it. `Run.levelOf` names the step among the parts of an enemy's level.
- **A shut town** is met at its gate: no services, no tidings, and the town is not dealt with, so the player may come back.
  **A town in ruins or a village left empty** is dealt with for good, and a camp may be made there. Cities never fall, and an inn or a
  healer that stands alone is never touched.
- **Rolled, not laid down whole.** The order of the stages is fixed and shown. How long a stage lasts is a span, and how the last stage
  ends is a chance; both are rolled from the seed of the run and the number of the trouble (`chronicle(W, seed)`; each trouble has 48
  numbers of its own, and each roll its own place among them). A saved run keeps no roll and no course. It does keep which set of numbers
  it began with (`S.map.tune`; `BEGUN` in `data/troubles.js`), so that a change of the pace or the lengths moves no war of a run that is under way.
- **The hook for later steps:** `Run.Troubles.turn(S, id, { len: { stage: days }, odds: { chance: +/- }, end: { chance: true | false } })`
  sets the length of a stage, shifts a chance, or decides it, for one trouble. It is kept in `S.map.troubles.turned`. No other trouble
  moves when one is turned: who is left alone, and for how long, goes by the course each trouble had before anyone turned it. The deeds
  of the player call it (see “Your hand in a trouble”).

**Tidings.** What the player knows of a trouble has three grades.

| Grade | How it is got | What it gives |
| --- | --- | --- |
| Rumour | A place tells it from further off | The kind, a rough direction, and whose lands. No place, and no mark on the map. |
| Report | A place tells it from near by | The place, the stage, how many days old the word is, and what comes next with its numbers. A mark on the map. |
| Sight | The player stands in a land of the trouble | The same, exact and of today. |

News travels 3 days of road in a day and is no longer told when it is 40 days old. A village or an inn that stands alone gives a report
from within 10 days of road and a rumour from within 20; a town 18 and 36; a city 28 and 56. Further off nothing is heard: a place tells
about 3 of the 9 troubles that are abroad at one time. Tidings are told
in one block on the sheet of the town, the village or the inn (at most 4 lines, the new and the near first), and all of them stand in the
ledger under Tidings, each with where and on what day it was learned. One symbol stands for each kind wherever it is named: a banner
(war), a bell (fever), a sickle (failed harvest), a pavilion (fair). The panel of the map says what a known trouble does in the land of
the chosen site, and the legend names the four symbols.

**An emptied site.** A fight or a stronger enemy's site that the player has won is a slot. **The enemy that held it never holds it
again**, whether it was slain or ran. After 8 to 14 days, and 2 more for every other emptied site of the same land, the land settles it
once: while a trouble stands in the land its people take it (80 in 100); else another enemy that belongs to the land takes it (45 in
100, and 8 less for every other emptied site of the land), or peaceful folk open a place to rest, a healer, a trader or a shrine there
(20 in 100, and 4 more for each), or nobody comes. Nothing comes to the site the player stands on. The player learns of it by coming
there, or as a tiding in a town, a village or an inn within 8 days of road. A site that folk have settled is a service from then on. A
lord's seat is no slot.

**An enemy that got away** goes to ground after 3 to 7 days at another fight site: one of the three nearest in the same land or in a
neighbouring land that is no harder, never its old site, never a lord's seat. A site nobody has dealt with comes first, and the enemy
that held it is displaced; else an emptied site nobody has taken. If none is free the enemy is gone. Met again it is the same enemy with
the same deck and trophy, 1 level above what that site gives; its name says "who ran from you", and it opens the fight with a line of
its own for that moment (`AGAIN` in `data/troubles.js`; the line stands where every voice line stands). Slain, it is gone for good. It
may get away again, and comes back at most twice in a run. An enemy you let go never comes back, and one that makes a last stand never gets away. The sheet of the won fight says which way it ran, and toward which land if it
left this one. A town, a village or an inn within 8 days of road tells where it was seen.

**What the run keeps** (all in `S.map`; a run without them loads with none): `troubles: { turned }` · `heard: { [troubleId]: [grade,
event, day learned, site where] }` · `slots: { [siteId]: { d: day emptied, n: times emptied, w: wait, was: [enemies that held it],
by: who took it (absent: not settled yet · 0: nobody · { f: enemy, t: trouble, r: runner } · { s: service }), at: day settled, k: known } }`
· `ran: [{ f: enemy, from, d, w, to, at, n: returns, x: gone, k: known }]` · `lay: { sites: { [siteId]: service }, lands: { [landId]:
realm } }`, the changes of the world the player knows of. `Run.world(S)` is the dealt world with `lay` laid over it; `Run.worldDealt(S)`
is the world as it was dealt.

**Calls** (`Run.Troubles`): `chron(S)` the troubles up to today · `see(S)` · `tell(S, site)` · `rowOf(S, row, from)` and `journal(S)`
for the screens · `landNews(S, land)` · `gateNews(S, site)` · `marks(S)` for the map · `closed(S, site)` · `price(S, site, n)` ·
`gradeOf(S, land)` · `tick(S)` · `turn(S, id, change)`. `sim.js` plays whole runs in this world; its bot passes by a town it knows to be
shut or lost.

## Your hand in a trouble (deeds.js, data/deeds.js, ui/deeds-view.js)

Step 2 of `design/world/living/LIVING.md`. The catalogue with every deed, load, tie and use of Renown, its numbers, and why it is a
decision: `design/world/living/DEEDS.md`. The cards are in `design/cards/hand.js`. Added by one marked block at the end of `run.js` (THE HAND),
which lays `deeds.js` over `next`, `fits`, `push`, `fightOver`, `openFight`, the terms of a fight and `pass`.

**Deeds.** What can be done stands on the sheet of the place: a town, or a gate that is shut. `Run.deeds(S)` gives the offers of the open
sheet: `{ id, kind, icon, hue, label, name, line, text: [lines], moves: [{ what, was, now, good }], price, cost, gate, foe, foul, off }`. `moves` is the trouble
before and after. `Run.deed(S, id)` pays, lets the days pass, opens the fight if there is one, and turns the trouble; then a sheet
(`kind: 'result'` with `deed`) says what came of it, and the place is met again as it now stands. `Run.deedsAt(S, site)` names what could be
done at a place the player has only heard of, for the panel of the map. A deed is done once for a trouble at a place.

**How a deed turns a trouble** (`Run.Troubles.turn`). Besides `len`, `odds` and `end` a change may hold `add: { stage: +/- days }`, `min: { stage:
days }` (the days that have passed already: a stage is never cut below them), `stop: day` (a fever strikes no further town after it), and
`over: day` (the whole trouble ends on that day). What the player is told of a stage or a chance (`nextOf`) goes by the turned numbers.

**Gates.** An attribute with at most one lender (`LENDERS`: followers and gear, 1 point). `Run.gateOf(S, { presence: 4 })` gives the rows and
the text “Presence 4: you 3, the Poor Knight 1”. A soft gate asks another price of who does not pass it.

**Loads.** `Run.openMarket(S)` opens the market of the town, `Run.market(S)` its three rows (buy, sell, the reasons for the price, what is
known of other towns and how old the word is), `Run.trade(S, good, sell)` buys or sells one. `Run.loadPrice` and `Run.loadPays` give the
price of any place on any day. `Run.loadLimit(S)` gives the limit with its reasons. A load is a card with `load: 'grain' | 'physic' | 'arms'` and the trait **Used up**.

**Ties.** A card with `tie: 'banner' | 'writ' | 'colours'`. `Run.ties(S)` says what each holds you to. A tie whose card is gone is gone.

**Renown.** `Run.renown(S)` is the sum of what is told of you; `Run.heard(S, site)` is what a place has heard: each deed is kept with its day
and its place, and word of it goes 3 days of road in a day. `Run.renownView(S)` is the hover. `Run.fame(S, n, what, out)` adds to it.

**What the run keeps:** `S.map.hand = { ties, done, fame, seen, sold, pass, wait, told, joined, chall, shun }`, made when first needed. A save without it
loads with none, and the save version stays 5.

## The ledger (ledger.js, data/ledger.js, ui/ledger-view.js)

What the player has learned, in six leaves; the design is `design/world/living/LEDGER.md`. Added by one marked block at the end of `run.js` (THE
LEDGER), which lays `ledger.js` over the functions that change a run and writes down after each what is new. It decides nothing in the game.

`Run.ledger`: `tidings(S)`, `realms(S)`, `people(S)`, `person(S, id)`, `places(S)`, `place(S, id)`, `near(S, id)`, `chart(S)`, `chronicle(S)`,
`counts(S)`. Each returns plain data with its sentences made, and reads only: `ledger.test.js` holds every line against what the run truly
knows. `sync(S)` writes the log. The log is `S.map.log`, a list of `[day, kind, ids]`; the kinds are listed at the head of `ledger.js`. A run saved
without one gets it in `Run.tidy(S)`. **What is new in the game and may be learned belongs in the log only if nothing kept says it already.**

## What the run keeps (run.js)

`S.map = { run, start, at, day, seen: { [siteId]: level }, done: { [siteId]: true }, grown (points of growth), won (fights), slept: { [siteId]: nights } }` with knowledge levels 0 unseen, 1 a site is there,
2 kind known, 3 contents known, 4 dealt with. Besides these: `errands` (the promises held), `favour` (`{ [realmId]: n }`), and `boards`
(`{ [townId]: { p: period, offers, amends } }`). A saved run is `v: 5` and refers to sites and lands by id, never by name, so a change of
names does not touch it. A change of the sites does: when the roads were laid the ids changed, the world became version 3 and the save
version 4. With the living land the save became version 5, because the world of a run now changes with its days and a run begun before
has none of it. An older save is told so on the title (index.html: `NOW`, `BEFORE`). A save without the three loads with none. `laws` is said under “The second law of each kind of land”, `fix` under “Stronger enemies take the place of simple ones”. `stock` is said under “Coming back”; `troubles`, `heard`, `slots`, `ran` and `lay` under “The living land”; `hand` under “Your hand in a trouble”; `log` under “The ledger”; `road` under “People on the road”; `ways` under “How you travel”; `realms` under “A land at peace”; `work` under “Followers with work”; `deaths` under “Rulers and lords who die without you”. The rules own knowledge; the painter only draws what it is told.
`Run.newRun` without a world gives a character with no map (`phase: 'bare'`): every sheet can be laid for it by name (`Run.open`), and the
simulator and the checks use it. `sim.js` plays whole runs on the map (`node play/game/sim.js runs`), and `data/check-events.js` takes every
option of every event at a site of a land where the event fits.

## The painter (ui/map-view.js)

`MapView.mount(el, { W, at, know(site) → 0..4, describe(site) → panel content, status() → html, onTravel(site), onCamp() })` and
`view.set({ at })`, `view.refresh()`. Optional: `errands()` → the promises to mark, `cover()` → what lies over the map's top left corner, `grades` → what each grade means, for the legend. Three
marks under the name of a land show its grade. It draws the land as an engraved map in the game's bronze and slate: ground by biome with drawn
signs (trees, reeds, hills, peaks, fields, drifts), rivers, coasts, roads by kind, borders of realms, names of lands and realms, sites by
what is known of them, and darkness over what has not been seen. It keeps nothing and decides nothing. The flag of a promise stands beside
its goal on the side where it covers least: never the sign and the name of the goal where another side is free, and as little as can be of
the sites around it and of the player's marker (`drawnAround`, `flagBox`).

**Roads and realms (ui/map-roads.js, loaded before map-view.js).** `MapRoads.prepare(W, tools)` makes the lines once: every stretch
smoothed as part of the road it belongs to, every way put together from its stretches (so the lit ways out and the marker's journey run
exactly along the road), the runs of the named roads, the landmarks and milestones. `MapRoads.mount(env)` draws them for one map:
- a great road is a double line with a pale bed, a road one firm line, a track dashed, a path dotted (warmer and stronger over snow and
  ice), a ferry dots in the colour of water; bridge, ford, pass and ferry have their marks; a relic is two faint broken lines;
- a stretch is drawn once the two sites of an edge along it are known, and brighter when both are dealt with; a way out of a known site
  into the dark is a stub that fades (the rules of knowledge are those of the page, as before);
- names of roads are lettered along the known runs of them, on an even bow beside the line, from the zoom "The realm" inward, clear of
  signs, landmarks and other lettering;
- small drawings beside the roads by the kind of land (gallows, standing stones, wayside cross, roofless chapel, burnt mill, cairn,
  barrow, broken tower, adit, stakes, broken column) and milestones on great roads. They are drawn only, and hold nothing;
- "You stand in": the realm, its ruler and your Favour there (the page's `realmRows`), always in sight; "You cross into" for a moment
  when a move ends in another realm; a scale, "A day's journey" on a great road and on a path, at the present zoom;
- **realm mode** (button "Realms", key R, `view.realms(on)`, option `realmMode`): every realm washed in its colour with a firm border,
  its name and ruler lettered across it (never on other lettering, on the player or a site within reach; the place is kept while the map
  is dragged), a pennon in its colour on every town the player knows of and a larger one on its capital, and
  the list of the realms. In the ordinary view the border is a fine line of dashes and dots with a band of the realm's colour inside;
- what moves: shadows of clouds, two flights of birds, smoke over known towns. They are elements moved by the stylesheet, nothing is
  drawn again for them; `life: false` leaves them out, and with reduced motion clouds and birds are gone and the smoke stands still.
No lettering on the map lies over other lettering: names of lands and realms keep clear of the names of sites, and the names of roads
and the large names of realm mode keep clear of all of it. Without `MapRoads`, or for a world without `roads`, map-view.js draws the
ways as it did before.


Optional as well, given at mount or set later on the view: `state(site)` → what has become of a site dealt with (see “Coming back”);
`dress(side, site)` → the page sets its own signs into the panel after it is written. `describe(site)` may give `banner`: the html of a
picture of the place. It lies behind the name of the site, always: across the whole head of the panel, clear in its upper half and
fading downward into the panel; the head is taller for it (a fifth of the window's height, between 156px and 228px) and the name stands at its foot, low, where the picture fades into the panel. The small line
stands close over the name, without a frame, in a light tone with a dark halo; the symbol is centred on the block of line, name and kind.
Height and fades are four variables on `.mv-side` in map-view.css (`--mv-pic-h`, `--mv-pic-o`, `--mv-pic-side`, `--mv-pic-down`). Without a picture the head is as it was.
Which picture a place shows is the page's matter (`ui/README.md`, “Pictures of places, people and screens”). In the game the signs of the
kinds are the kit's (`Kit.kinds`), so the map and every list show one shape for one kind; the shapes in map-view.js stay for a page
without the kit.

## Who owns what

| part | files |
|---|---|
| generator | `play/game/world.js`, `play/game/roads.js`, `play/game/world.test.js`, `play/game/make-world.js`, `play/game/data/world-map.js` (made by it) |
| painter | `play/game/ui/map-view.js`, `play/game/ui/map-roads.js`, `play/game/ui/map-view.css`, `play/game/dev-map.html` |
| content dealer | `play/game/land.js`, `play/game/land.test.js` |
| run rules and screens | `play/game/run.js`, `play/game/ui/run-view.*`, `play/game/run.test.js` (after the generator and the dealer exist) |

## The company on the map (run.js: “the company”)

Followers and gear of the second round change the map rules at fixed places, each through one small function: the days of a way (`daysOf`: The Destrier on a long way, The Poacher’s Daughter and the Fen Pattens on a path, a ford or a pass, The Pale Horse and The Restless Boots on every way), what is known of the sites ahead (`KNOW.carried`: The Raven, the Road-Book), tolls (`coToll`: the Leper’s Clapper, the Pilgrim’s Weeds), camp (`coNoCamp`: The Restless Boots; `coNight`: The Sexton; `kit.camp`: The Alewife, the Traveller’s Cloak; `kit.lure`: the Strongbox), the first visit to a village, a town or a city (`coTown`: The Gutter Boy, The Red Ledger), doors (`kit.doors`: The Runaway Novice), errands (`coKept`, `coSlack`: The Gleeman, the Courier’s Satchel), and the prices of services (`coPrice`, `coShut`). The fields they read are listed in WORLD.md under “The second company”.

<!-- EXPANSION 3B begin -->
### Cursed gear (run.js: EXPANSION 3B, data/x3b.js)

A piece with `cursed: true` cannot be taken off, and no other piece goes into its slot: `drawGear` offers none for it, `takeGear` and `buy` refuse one, and a named piece that an event gives is left behind. Its text says so before it is taken. **Every shrine frees you of it for 12 coin** (`company.FREED`), and so does every market of the Gauntlet; the Lych-Gate Key makes it cost nothing. The piece is then gone. The event The Woman Who Takes Rings frees you as well, and pays 15 coin. When you put on a cursed piece, the nearest place with a shrine is shown on your map (level 2), and the piece says its name and how many days away it is (`Run.nearShrine`). Effects and needs for events: `['uncurse']`, `need: { cursed: true }`.
<!-- EXPANSION 3B end -->

## The law of the land (run.js: LAND, lawNow)

Each of the twelve kinds of land has one law, and its lord one clause that twists it. `data/places.js` holds the words: `lawName`, `law`
(in full), `lawShort` (for the panel and the list of laws), `twist` (the lord's clause in full), and what each does inside a fight in one
line: `lawFight`, `twistFight`, `twistFightElse` (null where it does nothing in a fight). `LAND[kind]` in run.js is what plays them.

Two laws were made anew:

- **Answered in kind** (pilgrim road). Each of your attacks deals 3 more damage, and each attack card you play costs you 1 Health (never
  your last). The lord is under the same law: his attacks deal 3 more, and each attack card he plays costs him 3 Health. Terms of the
  fight: `edge`, `penance`, `foePenance` (fight.js). `LAND['pilgrim-road']` holds the numbers (`edge`, `cost`, `lordCost`; `once: true`
  makes only the first attack card of a round cost Health).
- **Nothing where it was** (standing stones). At the start of every round 1 card in your hand costs 1 Effort less and 1 other costs 1
  more, for that round. Against the lord 2 cards cost more. Term of the fight: `drift` (fight.js; the card carries `shift`). When the lord
  is beaten, the ring offers to move 1 point from the attribute where you have least to the one where you have most.

### The second law of each kind of land (expansion 3)

Every kind of land has two laws. The words of the second stand in `data/x3r.js` (`LAWS2`), and `make-places.js` lays them into `data/places.js` as
`places[kind].second`, with the same fields as the first. The key of a law is the kind for the first and `<kind>-2` for the second: in `LAND` (run.js),
among the symbols (`law-<kind>-2`, ui/kit.js), and in the rows of land.js where the enemies differ (only the fallen hall).

When a run begins, `dealLaws` decides by the run's seed which lands are under their second law: half of the lands of each kind. The list of their ids is
kept in `S.map.laws`, and `worldOf` lays it on the world as `W.second`, so that land.js and the map see it. A run saved before has no such list: all its
lands keep the first law. `Run.LAWS.second` (`'half'`, `'none'`, `'all'`) is a switch for tests.

Whoever shows or uses a law asks one of these, never `LAND[land.kind]` or `places[land.kind]` by itself: `Run.lawKey(S, land)`, `Run.ruleOf(S, land)`
(the hooks), `Run.lawPlace(land of a sight)` (the words), `Run.lawNow(S)` (what it says now). A sight and a standing carry `land.second`.

| Land | Second law | Term of the fight (fight.js, “the second laws of the lands”) | Against the lord |
|---|---|---|---|
| Market town | Paid by the crowd | `crowd: [3, 5, 5]` coin, Guard, rounds | 10 Guard |
| Pilgrim road | The hours are rung | `hours: [3, 5]` every n-th round, less damage | 8 |
| Old road | Lying in wait | by turns `idle: 1` and `slowed: [2, 2]`; `vars.fought` counts | always `slowed: [1, 2]` |
| Standing stones | The stones answer | `answer: 2` every n-th round | every round |
| Heath | No cover | `bare: 2` | 3 |
| Ferry | High water | `water: [3, 2]` Guard, Health | 4 Health |
| Garrison | Double watch | `watch: 1`, and gear to trade after a win | `watch: 2`, `slowed: [-1, 0]` |
| Fallen hall | Nobody stays down | `rise: [1/4, 1/4]` your part, the enemy's part | does not hold |
| Battlefield | Backs to the wall | `wall: [12, 2]` Guard, damage | 3 |
| Mine | Bad air | `air: [6, 8]` from round, Health; `leaveAfter: 6` | 6 each round, no end |
| Ice road | The fifth crack | `ice: [5, 12]` cracks, Health | the lord loses 6 |
| Catacomb | The old hunger | `hunger: [3, 3]` you, the enemy | the lord 5 |

The choice after the lord is that of the first law, except at the ferry and in the mine, where the first speaks of what the first law counted.

A run saved under the earlier laws still loads: what the stations of the pilgrim road had counted stays in the land's `vars` and is not
read, and 2 attributes left exchanged by the standing stones (`vars.swap`) change back once, when that land is next entered or left.

`Run.lawNow(S)` says what the law of the land you stand in does at this moment, for the screens: `{ kind, icon, name, land, short, text,
twist, fight, lord, tally, keys, lordDown, boss }`. `fight` is the law's line for the fight under way (on the map: for every fight of the
land), `lord` the lord's clause in the fight against him, `tally` the counts the law keeps (`{ label, n, of, unit, now, note, bar }`), and
`keys` the terms of the fight that the law has set. How the screens show it: ui/README.md, "The law of the land on the map screens".


## People on the road, and rival wanderers (wanderers.js, data/wanderers.js, ui/wanderers-view.js)

Step 4 of `design/world/living/LIVING.md` (systems B and C). The catalogue with every person, rival, choice, and number, and what was measured:
`design/world/living/WANDERERS.md`. The rivals as enemies are in `design/cards/rivals.js`. Added by one marked block at the end of `run.js` (THE ROAD, between THE
HAND and THE LEDGER), which lays `wanderers.js` over `travel`, `pass`, `next`, `openFight`, `fightOver`, `meet`, `offerOff`, `errandView`, `breakErrand`, `favourPrice`, and the terms of a fight.

**People are reckoned, not kept.** Where each of the 18 is on a day follows from the seed, the chronicle of the troubles, and the rule of their round (`GO`: circuit,
fever, war, fair, bread, …). Only the seat they begin from is dealt near the start of the run; after that nothing asks where the player stands. `Run.roadWhere(S, id, day)`.

**Rivals are kept, because they are played.** `tick` lets each of the 4 or 5 live each day that passes: choose a piece of work, walk there, do it with dice of
their own, be hurt, rest, die. What they do is real: an emptied site is empty (and then waits like any emptied site: SLOTS in `troubles.js`), an errand off a board
is off it, the pedlar's rare thing is sold, a grave stays a grave.

**What you know** is one row for each of them (`k`: seen, report, or rumour; when, where, learned where, bound for). You learn it by standing before them, in a town
(`tells`: up to 2, 3, or 4 lines by its size, at a rider's pace), or from the rider. `Run.roadKnown(S)` gives the ledger its rows, `Run.roadMarks(S)` the map its signs.

**A meeting** is the sheet `road`. It opens by itself only where the place asks nothing else of you, and never in a town: there a rectangle says who is here, and on
the map a sign below the strip. `Run.roadHere(S)`, `Run.roadOpen(S, id)`, `Run.roadMeeting(S, id)`, `Run.roadOptions(S, id)` (at most 4, in the form of the deeds),
`Run.roadDo(S, choice)`. One thing for each meeting; `Run.next(S)` walks on, always free. `Run.roadWait(S, id)` waits in a town for somebody who is expected there.

**An errand somebody else has done** (`another`): the Promise leaves the deck, nothing counts as broken, no Favour is lost. The pay is gone; at the place itself a
third of the coin is left. The same holds if you give it up or run out of days after it was done.

**What the run keeps:** `S.map.road`, made when first needed (the fields are named at the head of `wanderers.js`), 1.5 to 2.5 kB after 40 to 60 days. A save without it loads with
none, and the save version stays 5. The Gauntlet has none of it, and no pool deals a rival as an enemy (`rival: true`).

## How you travel, the leads, and who is after you (ways.js, data/ways.js, data/leads.js, ui/ways-view.js)

Step 5 of `design/world/living/LIVING.md` (section 12, ideas H, J, and I). The catalogue with every number, and what was measured: `design/world/living/WAYS.md`. The pursuers
as enemies are in `design/cards/hunters.js`. Added by one marked block at the end of `run.js` (THE WAYS, between THE ROAD and THE LEDGER), which lays `ways.js` over `travel`, `ways`,
`daysOf`, `meet`, `advance`, `next`, `openFight`, `termsFor`, `fightOver`, `breakErrand`, `camp`, `choose`, `deed`, and `roadDo`.

**A manner** is set for one place, holds for the next way there, and is then forgotten: `Run.manners(S, site)` gives those that make sense, the march first, each with
`{ id, days, cost: [lines], gain: [lines], price, apart, off }`; `Run.setManner(S, site, id)`; then `Run.travel` as ever. Whoever sets none marches, and nothing is different from before.
`apart` says how many days behind you a pursuer will then be. A place that no way leads to has the one manner `off` where the open country lets you go round the site between.

**Who is after you.** `cause(S, key, words)` is called where a deed ends (a fight that was won, a Foul choice, a broken promise, the end of a lead). The pursuer is kept as so many days of
road behind you (`h.g`), on your own trail: a march leaves the distance, a day you stay is a day they gain, a day you save is a day you gain. What each of them does beside
that is a few fields in `HUNTERS` (`gain`, `road`, `water`, `path`, `camp`, `night`, `inn`, `quiet`, `border`, `paid`, `never`, `steady`, `scent`). They are brought up to date only when your days pass. You know nothing
of them before the word comes: `Run.hunter(S)` is null until then. The sheet is `hunt` (`Run.huntOpen`, `Run.huntAnswers(S)`, `Run.huntDo(S, id)`); once they stand before you it cannot be
closed. Waiting for them ends in a fight on the ground of the place where you waited (`GROUNDS`, `Run.ground(S, site)`), whose terms are said before.

**A lead** is told on the sheet of a place (a line, nothing to answer), names somebody who knows more, and that one marks the place. The place lies beside a site of the wild that exists
(`spot`); standing there, you can leave the road for it, for a day. Which leads a run may tell, in which order, and how many (2 to 4) follow from the seed. A rival who is after the
same place walks like any rival; whoever comes late can take it back from them. `Run.leads(S)`, `Run.leadOpen(S, id)`, `Run.leadSheet(S, id)`, `Run.leadDo(S, option)`.

**What the run keeps:** `S.map.ways`, made when first needed (the fields are named at the head of `ways.js`), about half a kB, at most a little over 1 kB. A save without it loads with none, and the
save version stays 5. The Gauntlet has none of it, and no pool deals a pursuer as an enemy.

## Travel orders (orders.js, ui/orders-view.js)

A place further along the roads than the next one can be chosen on the map, or from a promise in the ledger, and walked to stop by stop. Asked for on 30 December, with two conditions: it is not
instantly there, and no event is skipped.

- **An order is one place kept in the run** (`S.map.order = { to, calm }`). Every leg is one ordinary `travel()` to a neighbouring site, and the player sets out on each themselves: *Space*, or *Go on* on the plate at
  the foot of the map. So it costs the days, the risks, the fights, and the events of the same way by hand. `orders.test.js` walks each order twice, by order and by hand, and compares the whole run after every leg.
- **The way** is the one with the fewest days for this character. Where the player knows of held places on it, and another way has fewer of them, a second button offers that one. It never leads through the seat of a
  lord who holds it. It is reckoned anew at every stop, so it follows a player who is thrown back.
- **It ends** at the place, whatever is met there, and by a step by hand to a site that is not on the way. *Stop here* takes it back.
- **A sheet with one button** that asks nothing is closed by *Space* or *Enter* too, but not in its first third of a second, so that a key meant for the last sheet does not close the next one unread.
- What the panel says of held places is what the player knows. `LIVING.held()` writes down that they know as it answers, so neither the orders nor the panel of `ways.js` ask it before the arrival (`seemsHeld`).

## A land at peace, the empty seat, and what realms do (realms.js, data/realms.js, ui/realms-view.js)

Step 6 of `design/world/living/LIVING.md` (section 11, systems A and D). Every number, the reasons, and what was measured: `design/world/living/REALMS.md`. Added by one marked block at the
end of `run.js` (THE REALMS, between THE WAYS and THE LEDGER), which lays `realms.js` over `pass`, `travel`, `meet`, `next`, `openFight`, `termsFor`, `fightOver`, `breakErrand`, `nightRisk`,
`returnOf`, `levelOf`, and `campPlan` (and `nightly` asks `Run.nightHeal`), and over `deal`, `up`, `price`, `priceWhy`, `tell`, `rowOf`, and `journal` of the living land.

**Who holds a land.** `Run.landHolder(S, land, day)` is the truth: the realm of the map, then in the order of the days what wars (`TROUBLES.heldAt`), realms, and you have changed; −1 is nobody.
The map, the fights, tolls, and Favour go by what you know: `known()` writes the change into `S.map.lay.lands`, as a war does, on the day you stand there or are told. The borders are drawn from that.

**Peace.** `Run.landPeace(S, land)` gives what the page shows: `{ n, need, lord, camps, of, peace, broken, given, rule, ruleName, lines, peaceLines, then, acts, wild }`. It takes its lord (2) and `of` = 3 camps (1 each). A camp counts once you emptied it (not a rival, `S.map.road.m`), until
you know that somebody holds it again. `Run.landForce(S, land)` gives what holds there: `{ peace, a, pct, safe, half, camp, pays, cut, heal, night }`. Peace is reached in `fightOver` or by an answer over the
seat, holds for the run, and rests while a trouble makes the land harder.

**The empty seat.** `siteStep` asks `Run.seatAsk(S)` when a lord has fallen. The sheet `seat` cannot be closed: `Run.seatView(S)`, `Run.seatAnswers(S, land)` (`{ id, now, from, all, then, moves, favour, coin }`),
`Run.seatDo(S, 'crown' | 'rival' | 'folk' | 'none')`. To hold a land yourself (holdings) would be a fifth `id` in `SEAT` and `RULES`, and a branch in `force`, `rule`, and `due`.

**What a realm does** is worked out from the seed, the day, and its strength on that day (`Run.realmStrength(S, realm, day)`), never from where you are: `Run.realmsNow(S, land)` for bounties and
wardens, `Run.realmsLeaves(S)` for borders given up. Nothing of it is kept until you are told or see it (`learn`). `Run.realmActs(S)` lists what you know of. Wardens are met on the
sheet `post`: `Run.postView(S)`, `Run.postAnswers(S)`, `Run.postDo(S, 'pay' | 'known' | 'ride' | 'fight' | 'back')`. Their site is no camp: to break them counts nothing for peace.

**A price on you.** `moveFavour` tells `Run.realmsFavour` when your Favour falls. At −2 the deed is kept, and in the lands of that realm somebody comes for it through `Run.waysCause(S, 'price', …)`: one
at a time, like every pursuer. `Run.realmFine(S)` and `Run.payFine(S)` in its towns.

**What the run keeps:** `S.map.realms`, made when first needed (the fields are named at the head of `realms.js`), 0.2 kB on average, under 1 kB at most. A save without it loads with none, and the save version stays 5.
The Gauntlet has none of it.

## Rulers and lords who die without you (deaths.js, data/deaths.js, ui/deaths-view.js)

Step 7 of `design/world/living/LIVING.md`. Every number, the seven successions, the reasons, and what was measured: `design/world/living/DEATHS.md`. Added by one marked block at the end of `run.js` (THE DEATHS, between
THE REALMS and THE LEDGER), which lays `deaths.js` over `travel`, `meet`, `fightOver`, `returnOf`, `levelOf`, `lordsKnown`, and `landPeace`, and over `deal`, `world`, `tell`, `rowOf`, `journal`, `landNews`, and `gate` of the living land.

**A risk** (`Run.deathRisks(S)`) is `{ key, of: 'ruler' | 'lord', cause, from, to, p, void }`, worked out from the troubles, from who holds the land of a capital, and from the seed. `pass` settles what is due (`deathsSettle`), once, by dice
of the seed and the key. A trouble that a deed ends makes its risks void, and `turned.add` (physic, a letter through the lines) halves the odds.

**What you know** and how it is are two things here too. `S.map.deaths.r` and `.l` say who is dead, `.k` what you were told or saw. `Run.rulerNow(S, realm)`, `Run.lordDead(S, land)`, `Run.deathMarks(S)`, and the world of the run
(`realms[i].ruler`, `.rivals`) give only what is known. Read those from a page or from the ledger, never `.r` or `.l`.

**The seven rules** are each asked for in one place: `favourStruck` (run.js: `favourDoes`, read by `favourOf`, `favourPrice`, and the keepers who serve friends of the realm for nothing), `deathsBoard` (run.js, `laidOn`), `deathsOdds` (realms.js, wardens and bounties), `deathsCamps` (realms.js, peace), `rivals` of the known world
(quarrels), `pardon` and `buyPardon` (a tile in a town), `deathsNoPrice` (realms.js, a price on you). While nobody rules, `deathsParts` takes 2 from the strength of the realm.

**The seat of a dead lord** is dealt by `deal`: until day `u` a stand-in (`f`), then another lord (`n`) or wardens (`n: 0`, the site counts as done). `Run.landPeace` counts a dead lord as beaten.

**What the run keeps:** `S.map.deaths`, made when the first days pass (the fields are named at the head of `deaths.js`), 0.6 kB on average, under 1.6 kB in runs of up to 120 days. A run saved before counts from the day it is loaded: what was over by then harmed nobody. The save
version stays 5. The Gauntlet has none of it.

## Followers with work, and work in camp (work.js, data/work.js, ui/work-view.js)

Step 7 of `design/world/living/LIVING.md` (section 11, system G, and section 12, K). Every number, the reasons, and what was measured: `design/world/living/WORK.md`. Added by one marked block at the
end of `run.js` (THE WORK, between THE REALMS and THE LEDGER), which lays `work.js` over `pass`, `travel`, `openFight`, `termsFor`, `fightOver`, `nightRisk`, `camp`, and `favourPrice`, and over
`Run.campPlan` and `Run.nightHeal`. `room` counts whoever is away, `apply` and `needs` do not let them join a second time (`Run.workNo`), and `ways.js` has `Run.leadAsk` for a lead that somebody else asks after.

**Away from you.** `Run.workHands(S)` lists who could be sent and what each is good for. `Run.workOffers(S, who, site)` gives a tile for each thing there is to do now, with a place chosen on the map or
without: `{ key, k, title, text, days, back, from, until, risk, parts, late, lateParts, own, learns, off }`. `Run.sendWork(S, who, key, site)` sends them. `Run.awayOf(S)` says how they stand
(`out`, `there`, `back`, `held`), until which day, and where on the way they are by now. Six kinds: `scout`, `carry`, `word`, `delay`, `ahead`, `in`. A seventh, `keep` (to keep a holding), stands in the data
with its symbol and `later: true`, and no rule offers it: it needs a branch in `targets`, `offer`, and `gains`.

**What becomes of them** is one throw from the seed, the day they left, who, and what: under the first chance they are taken, under both together they come 1 to 3 days late. It is looked at when a day passes. News of
them is laid on the sheet that is open anyway, else into the strip. Whoever is taken is held for 10 days: `Run.workCall(S)`, `Run.workAnswer(S, 'pay' | 'leave')`, or a won fight at the site where they are held.

**In camp.** `Run.campPlan(S)` has `work`, one row for each follower, and `byWork`, what it adds up to. `Run.campSet(S, who, id)` changes what one of them does; what was chosen last stays. What a night leaves for the
next fight (a card that counts as upgraded, damage, Guard, Hex, Fear) is kept until that fight: `Run.workNext(S)`. In a fight it is the term `trained`, beside the terms there were.

**What the run keeps:** `S.map.work`, made when first needed (the fields are named at the head of `work.js`), under 1 kB. A save without it loads with none, and the save version stays 5. The Gauntlet has none of it.

## The Ordeal (ordeal.js, data/stories/)

A run may have an Ordeal: one story at a time, from the first day until death. The concept is `design/world/living/DRIVES.md`, the form of a story `data/stories/README.md`. `newRun(seed, hero, { ordeal: true })`, or
`{ ordeal: { recent: [ids] } }` with the stories of the last three runs, begins one; without that, nothing of this happens. The block EXPANSION 3O at the end of `run.js` lays the rules over `advance`, `travel`, `daysOf`, `camp`, `meet`, `next`, `openFight`, `termsFor`, `fightOver`, and `sight`.

**For the player.** A story asks one thing at a time: a goal at a place, which is on the map from the start. It never runs out. At the goal, and now and then on the way, up to three choices stand open, each with
everything it costs and does. While the story lasts, its rules hold. It has one question with three possible answers: one is drawn when the story begins, clues on the road rule out the others, and whoever knows it
before arriving begins the last fight with 2 more cards. One measure shows how it stands, and every change to it has a name. An end leaves a mark for the rest of the run. After it come 2 to 4 quiet moves. Then you
choose between two stories (always after an opening, and after an end that you decided yourself), or one happens to you, or one grows out of the last. No story comes twice in a run, until everything has been told: then one with `again` may (a famine), with other places and another answer. An opening with `later` may come to anybody later in a run. Two of a kind never come in a row and none of the last
three runs comes again, as long as the pool has another.

**For the page.** Nothing opens by itself. `ordealNow(S)` says what to show: `{ id, title, goal, where, facts, choices, ask, holds, over, art, line, passage }` (`passage`: `{ text, original, source }`, up to 90 words from a real work, or null), with `rules`, `truth`, `measure`, and `log` for a hover; `ordealDo(S, i)` takes choice `i`;
`ordealOff(S)` says why nothing can be taken now. Where `holds` is true, `travel` and `camp` answer false until the player has chosen: that is so for every decision, except where none of its choices can be paid (`leave: 'none'`) and where a step says that you may come back with more (`leave: 'later'`). `ordealAsks(S)` lists the sites where a decision waits. `ordealMarks(S)` lists the marks for the character's sheet, `ordealIds(S)` the stories of this run, and
`ordealOn(S, { late: true, recent })` begins the Ordeals of a run that was saved before there were any. What the page gets never differs with an answer that is still hidden (`ordeal.test.js` plays every answer against the others).

**A companion** (`terms.friend` in `fight.js`) has cards of their own beside your deck. `Fight.friendPlay(S, i)` plays one for no Effort, `Fight.friendNo(S, i)` says why not, `fight.friend` holds their cards; events `friend` and `friendlearns`.
Rules of an enemy that forbid you a kind of card do not hold for them.

**What the run keeps:** `S.map.ordeal` (the fields are named at the head of `ordeal.js`), about 1 kB. A save without it loads with none, and the save version stays 5. A saved run whose story has been
changed or taken out since lets that story go, and the next one comes. The Gauntlet has none.

## Keepers, the week, a town's day, strangers (keepers.js)

Added by one marked block at the end of `run.js`, which lays `keepers.js` over `push`, `shopSheet`, `offersOf`, `buy`, `next`, `fits`, `pickCard`, `fightOver` and `sight`. The catalogue and the rules in full: `design/world/living/KEEPERS.md`.

- **A keeper** keeps each service of a town and each lone healer, smith, trader, trainer, shrine and place to rest (`data/keepers.js`: `KEPT` says which services, `KEEPERS` who). The dice are `mix32(mix32(run, site), hash(service))`: the same run and place give the same person, temper, name and menu. `Run.keeperAt(S, site, service)`, `Run.menuOf(S, site, service)`.
- **The safeguard** (`siteKeepers`): where a place sold Health for coin it still does, and a town that sold an upgrade or a removal for coin still does. `Run.staples(S, site)` gives `{ need, have, keepers }`.
- **The price** of an offer is worked out in one function, `priceOf`: the keeper's temper, the second visit, what is free, the day of the town, and the state of the land (`landShift`: today what your name does to the cost of a follower, `deeds.js`). `offersOf` gives an offer `cost: { k, text }` where it is paid with something that is not coin (`pay` on the offer: trophy, card, news, debt, errand, load), and `usual` where the day moved its price.
- **The week:** `Run.weekOf(S, site)` gives `{ n, name, holy, market: { n, name, away } }`. The day of a town and a stranger are rolled on arrival from the run, the town and the day, and kept in `S.map.keep.day[site]` and `S.map.keep.str[site]`; a town's sheet carries them as `week`, `day` and `stranger`. `Run.townOffer(S, 'day' | 'stranger')` reads the one choice, `Run.townDo` takes it, `Run.townSet` sets them for a check.
<!-- EXPANSION 3K begin -->
- **The tempers** (`x3k.js`, words and numbers in `data/x3k.js`): `keepers.js` calls it wherever it says `TK`. A temper can move a price (`pctOf`, inside `priceOf`), put a thing out of reach (`limit`), give it (`gift`), offer a second way to pay (`offer.way = { name, tip, off }`, taken by `Run.keepWay(S, j)`), mark a thing (`offer.mark`), or do something after a purchase (`bought`). `Run.temperNow(S, keeper)` gives what it does to you at this moment: `{ pct, text }`. `offer.usual` is the price before the temper, `offer.why` says what moved it. Which keeper has which temper is dealt by `settle`, for runs with `S.map.folk` of 3; a temper marked `hard` never falls to the only plain door to Health, or in a town to an upgrade or a removal.
- **What holds in your next fights** (the Apothecary, the Baker, the Chess-Player, the Mask-Maker): `S.map.keep.prep`, read by `termsFor` and counted down in `fightOver`. New `law` effects of offers: `kprep`, `kper`, `kword`, `kstake`, `kdole`, `klose`, `krenown`, `kbehind`, `kahead`, `kless`, `kmelt`, `kcopy` (x3k.js, `DE`).
- `S.map.keep` also holds `mood`, `gone`, `prep`, `sold`, `word` (the head of x3k.js says what each is). A save without them loads.
<!-- EXPANSION 3K end -->
- **What the run keeps:** `S.map.keep = { paid, menus, later, news, day, str }`, made when first needed. A save without it loads: the places get their keepers at the next visit.

<!-- EXPANSION 3A begin -->
## The Long Winter: what a run remembers, gear that grows, a lord you outlast (run.js: EXPANSION 3A, data/x3a.js)

- **Memory.** After each fight the enemy is noted in `S.past = { slain, spared, away, outlasted }` (lists of ids, the latest last). An event may carry `recalls: [{ how, who, text, options }]`: `how` is one of these lists, `who` is `living`, `beast`, `lord`, or the id of an enemy. If the run has such an enemy, the event shows this text and these options in place of its own, with the name of the enemy for `{foe}`. Each event uses a memory once (`S.past.told`). It works the same in the Gauntlet. `check-events.js` checks these options as it does all others.
- **Gear that grows:** `gains: { on, kit | terms, most, what }`. `on`: `won` (every fight won), `strong` (a gatekeeper or a lord), `lord` (a lord slain). Each time adds `kit` to what the gear gives, or `terms` to the start of every fight, up to `most` times. The number stands in `S.me.co[id].gained`: it is kept if the gear is taken off.
- **A lord you outlast.** `fight.outlasted` counts as a win over the lord: his seat is free, half the coin is paid, 1 piece of gear is offered and no trophy. A Lantern of the Ninth Night comes only from slaying it.
- **The Bear-Leader** (`tames: { foe, card }`): once The Bear That Slipped Its Chain is slain, before or after he joins, his card becomes the Ally card The Bear (`S.me.co['bear-leader'].tamed`). **The Skinner** (`hides: n`) pays for each beast slain. **The Sled Driver** shortens rough ways as other gear does (`kit.rough`).
- **Where the enemies stand:** in the marked block of `land.js` (ALSO_FIGHTS, ALSO_ELITES, ALSO_LORDS), and never in a land that is Quiet (`build.js`, NOT_EARLY).
<!-- EXPANSION 3A end -->
## Pairs of gear, and the Door in the Field (run.js: “EXPANSION 3C”, data/x3c.js)

- **A pair** is two pieces of gear that belonged to the same dead person. `pair` on each names the other, and `both` on one of them holds what the two do together (`kit`, `terms`, `card`). Each works alone. While you wear both, `both` counts once: `refresh` adds the `kit` and the card, `coTerms` the terms of a fight. While you wear one, the other is 3 times as likely wherever gear is drawn (`PARTNER`, `drawGear`). `R.pairOf(S, id)` gives the other piece and whether you wear it, `R.pairsOf(S)` the pairs you wear whole. `['gears', { pair: true }]` offers only pieces of a pair.
- **The Door in the Field** is an enemy through which you can leave the fight. The fight then pays nothing. **On the map** `doorLeads` reads the sites near you that are no fight and that you have not finished, the nearest first: the further the door stands open, the farther away it leads. You arrive there at once, no day passes, and the door still stands where it was. The sites seen through it are known afterwards, however the fight ends. **In the Gauntlet**, where there is no map, it leads past the next step of the road, and from the fifth step it stands open past the next two; never past a camp, a rest, a hunt or a lord. The fight page says on the button where it leads.

<!-- EXPANSION 4c begin -->
## The Drowned Shore: events that lead to other events, and a law that changes (run.js: EXPANSION 4c, data/x4c.js)

- `['w4did', key, event]`: the run remembers `key` in `S.past.w4`. The event named after it is put on a list (`S.past.w4next`) and takes the place of the next event at an unknown site that suits the land you are in, unless you had been told what waits there. So what you did comes back while it still matters. In the Gauntlet nothing is moved: there an event remembers only if it is dealt.
- `recalls` knows a new `how`: `'w4'`, with the key as `who`. Each event uses a memory once.
- `['w4law']`: the other law of the land you are in holds from now on (`S.map.laws`). What the old law had counted is forgotten. Both effects are shown on an option as a symbol with a word (`gives`: `{ k: 'law', sym, tag, text }`). `need: { otherLaw: true }` closes the option where a land has only one law.
- `kinds: ['ferry']` on an event: it is dealt in these kinds of land only, and never in the Gauntlet.
- Followers: `swims { ways, n, fx }` leaves after n ways over water, and `fx` is what he leaves you. `lays { n, max }`: after n of the dead slain with her, her card is upgraded and your maximum Health rises by `max`.
- Lagvar Half-Tide holds the seat at Eel Landing in the Ash Reaches. The other nine are listed in `land.js`, most of them for ferry land.
<!-- EXPANSION 4c end -->
