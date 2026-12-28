# Gravitas — the map is the game board

The rework decided on 2026-12-28. It replaces two things at once: the screen "Three roads lead on" and the little tree of steps inside a
place. Both become one map that the player roams. This file is the contract between the parts: the generator, the painter, the content
dealer, and the run rules. Change it first, then the code.

## What the player does

- **One continent, made beforehand.** For now there is one continent. The generator makes it once, from a seed we choose, and it is kept as a
  file: the same land, rivers, roads, towns, lands, and realms for every run and every player. What the sites hold is dealt anew for each
  run, with the exceptions that belong to the geography (towns, crossings, the seats of lords). A continent generated per run stays possible
  later: it is the same generator with another seed.
- The continent is large: some 2,000 to 2,600 sites, 60 to 80 moves from one coast to the other by the shortest way.
- A run begins on a quiet site of the continent. The player stands on a **site** and moves along a road to a neighbouring site. Arriving there
  resolves what the site is: a fight, an event, a service, a town, a cache, a crossing, a lord's stronghold. Then they choose again.
- Most sites are **unknown** (a question mark) until the player stands on them. Landmarks (towns, strongholds, crossings) are seen from
  afar. Everything else becomes known through play: rumours in towns, events, gear, followers, attributes.
- The continent is divided into **lands** of some 15 to 40 sites: Dun Heath, the Ironpale March. A land is what a "place" used to be: it has
  a kind (one of the twelve: market-town, pilgrim-road, old-road, standing-stones, heath, ferry, garrison, fallen-hall, battlefield, mine,
  ice-road, catacomb), and with the kind its **law of the land**, its enemies, its events, its services, its lord, its picture and its
  fight ground. The law holds for every fight in that land.
- Lands belong to **realms** (a king, the Church, a league of towns, nobody). In this rework a realm is a name, a ruler, a border on the map,
  and a faction. Standing with realms and diplomacy come later and must not be blocked by anything built now.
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
  a compact form to `play/game/data/world-map.js` (browser global `GravitasMap`), and `World.load(baked)` gives `G` back. The game loads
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

## What a site holds (land.js)

`Land.deal(W, site, DATA) → { kind, sub, title, foe?, event?, option?, services?, cache?, toll?, law }`. Pure and deterministic from
`site.seed`, so the map can show a known site exactly as it will be. It draws from the land's kind: the kind's enemies, lords, events, and
services in the game's data. `Land.law(W, site, DATA)` gives the law that holds there. `Land.summary(W, land, DATA)` says in plain words what
is typical of a land (its law, who fights there, what can be had), for the panel.

## What the run keeps (run.js, later)

`S.map = { seed, at, day, seen: { [siteId]: level }, done: { [siteId]: true } }` with knowledge levels 0 unseen, 1 a site is there,
2 kind known, 3 contents known, 4 dealt with. The rules own knowledge; the painter only draws what it is told.

## The painter (ui/map-view.js)

`MapView.mount(el, { W, at, know(site) → 0..4, describe(site) → panel content, status() → html, onTravel(site), onCamp() })` and
`view.set({ at })`, `view.refresh()`. It draws the land as an engraved map in the game's bronze and slate: ground by biome with drawn
signs (trees, reeds, hills, peaks, fields, drifts), rivers, coasts, roads by kind, borders of realms, names of lands and realms, sites by
what is known of them, and darkness over what has not been seen. It keeps nothing and decides nothing.

## Who owns what

| part | files |
|---|---|
| generator | `play/game/world.js`, `play/game/world.test.js`, `play/game/make-world.js`, `play/game/data/world-map.js` (made by it) |
| painter | `play/game/ui/map-view.js`, `play/game/ui/map-view.css`, `play/game/dev-map.html` |
| content dealer | `play/game/land.js`, `play/game/land.test.js` |
| run rules and screens | `play/game/run.js`, `play/game/ui/run-view.*`, `play/game/run.test.js` (after the generator and the dealer exist) |
