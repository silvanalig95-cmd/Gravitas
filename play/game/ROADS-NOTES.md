# Roads: working notes

Notes of the map job (road network, realm mode, life on the map), so that the work can be taken up by someone else at any point.
MAP.md is the contract; this file says what was decided on the way and why.

## Where things are

- `roads.js` (new): `Roads.lay(G0, { starts, tune, debug })` takes the geography of `World.make` and returns it with the ways laid anew and the
  open sites set anew. The ground, the towns, crossings and seats of lords keep their place, name, land and realm.
- `make-world.js`: `Make.laid(seed)` = roads laid, nothing by hand; `Make.continent(seed)` = `byHand(laid)`. `HAND[seed].roads` names the great roads.
- `world.js`: small edits only: `VERSION = 3`, the baked form of roads and ways, `roads` handed on by the deal, `'great'` at the end of `EDGE_KINDS`.
- `ui/map-roads.js` (new): everything the painter draws that is new (roads by class, crossings, relics, names of roads, realm mode, the sign of
  whose land you stand in, landmarks, life). `ui/map-view.js` only has hooks to it and works without it (it then draws every way as its own line).
- `world.test.js`: `geography(seed, G, laid)`; the rules of the network are in the block `if (laid)`.
- Save version 4 (`run.js`, `index.html`, `run.test.js`): a game saved on the old map names sites by ids that no longer exist.

## Decisions

1. **Cells are the grid of the roads.** A least-cost search over the cells (384 x 352), 16 directions, cost by ground (`TOIL`), slope, and
   nearness of water. Rivers of width 2 and more and the lines of crossings bar the way; a river is crossed only at the old bridges, fords,
   ferries and passes ("gates"), each with the line it had on the lattice.
2. **A new road runs along an old one**: cells with a road are cheaper by class (`EASE`), cells beside a road dearer, and a road is joined at a
   node rather than anywhere. This is what gives trunks and forks.
3. **Order of laying**: old straight roads as a hidden layer (cheap to follow, never drawn by themselves) → great roads city to city through
   the towns on the way → roads to towns, seats and crossings → places to begin (`greens`) → open sites (`settle`) → a few loops → `fill` (sites
   at forks, long legs split) → `ensure` (a start has 3 ways and no lord within 4 moves) → `mend` (no land torn) → `finish`.
4. **Old roads**: one straight line through every land of the kind `old-road`, along its long axis. A later road may follow it (flag `old` on
   the stretch); what nothing follows is kept as a relic (class 4), which no way runs over.
5. **Open sites**: drawn with weights (on a road, at a fork, round a town, at the edge of a wood, in clumps of chance), each with the room its
   country leaves it (`4.6 / sqrt(dense)`, never under `APART` = 2.3 cells). One pass in the order of the draw at the widest room at which the land
   fills. An earlier version filled at the widest room first and then narrowed it: that spread the sites evenly and looked computed.
   A few "far places" stand 5 cells and more from any road, each at the end of a path of its own.
6. **Every land keeps 12 to 45 sites** (the game needs room for the fights of a land). That is why the wild lands are thinner, not empty:
   the lands of the north are small. To make them emptier the ground would have to change, which is not allowed.
7. **Days** of a way: sum over its stretches of length / `SPEED[class]` (8.5, 6.5, 5, 3.6 cells a day) times (1 + `DRAG[class]` x how slow the
   ground is); a bridge costs nothing extra, a ford half a day, a ferry 1 to 1.3 days and its length, a pass by its length; rounded, 1 to 4.
8. **Kind of a way** (`edge.kind`): the crossing on it if there is one (ferry before pass before ford before bridge), else the class that most
   of its length has. `edge.main` is class 0 or 1.
9. **Stretches**: the net is cut at sites, forks, ends of crossings and changes of class. A way lists its stretches with a sign for the
   direction; its `pts` are assembled from them, so two ways that share a stretch share its points.
10. **Rules that changed** (world.test.js says so at each): ways per site 2.4 to 3.2 (was 2.7 to 3.4); dead ends 8 to 22% (was 3 to 12%);
    hubs over 3% (was 5%); under 1% of sites may have 7 to 9 ways (was none above 6); a bridge is a stretch of class 0 or 1 (was `main`);
    days are 1 to 4 by length and class (was a table by kind); healing never more than 14 days away (was 12: the island in the far north-east
    lies behind a sea ferry of 4 days).
11. **The painter smooths stretches that run on through a site or a fork as one line** and lets tracks and paths wander a little from the
    reckoned line (`WANDER`, at most .27 cell). The data is not changed by this.
12. **The measure of the painter** (`stride`) is `W.step` when the world has roads, so that the ground is drawn exactly as before.

## Decisions of part 2 (how it is drawn and used)

13. **One new file for the painter** (`ui/map-roads.js`): `prepare(W, tools)` makes the lines once, `mount(env)` draws for one map. map-view.js
    calls it at fixed places of a frame: `under` (realm wash and firm borders) → its own `names` → `begin` (what lettering must keep clear of) →
    `realmNames` (realm mode) → `roads` → `marks` → `beside` (landmarks, milestones, names of roads) → `holds` (pennons) → its own `sites` → `alive`.
    Pennons are drawn before the signs so that no ring or pole lies over the name of a town.
14. **Knowledge of a stretch** follows the page's knowledge of sites: known once both sites of an edge along it are known, brighter when both
    are dealt with, lit when it is part of a way out of where the player stands. Nothing new is kept in the run.
15. **Ways over snow and ice** (tracks and paths with half their points or more on snow or ice) are drawn warmer and stronger with a dark
    casing: the pale line was lost on that ground.
16. **Names of roads** are lettered on an even bow through the two ends and the middle of a run, not along every small turn (letters closed
    up and gaped at kinks). Each known run of a road is lettered by itself; on a bend the name stands on the outer side; where the signs of
    sites stand thick on a road it stands over them. A run that leaves the bow by more than half a letter's height is not lettered.
17. **No lettering over lettering.** `names()` in map-view.js now also keeps the names of lands and realms off the names of sites (it takes the
    boxes of `drawnAround`), with 7 places tried instead of 5; a name that finds none is left out in that frame. To pay for it, a name is first
    held only against what lies within its own reach: that made the frame at "The realm" quicker than it was (2560 x 1440, everything known:
    24 ms before, 15 ms now). `map-tools/overlap.js` counts overlaps of lettering in a view; a land's faint name under the "?" of an unknown
    site is all it still finds.
18. **Realm mode**: wash `rgba(tint, .27)` over `P.realmShape(id)`, firm border, names by `letter` with the ruler beneath. A name is tried at
    four sizes: across its realm where it has room, else moved along its own line clear of the list of realms, else level in the part of the
    realm in sight; never with less of it on its own ground than its place by itself would have. Lands are lettered in realm mode only from
    "The land" inward. In a window up to 1500 px wide or 820 px high the list shows one line a realm (ruler and capital are on the map and
    in the hint of the line).
19. **The quiet border** of the ordinary view (painted into the ground by map-view.js) is dashes and dots where the world has roads: the
    dotted line it was reads as a path. The band of the realm's colour inside the border is as it was.
20. **Landmarks** are chosen by the kind of the land (`BY_KIND`) and the ground, never the same thing twice within 10 cells where the land has
    more than one, none on a road, a site or water. They are drawn 1.4 times the size of the first try: at 12 px they were not seen.
21. **What moves** is done by the stylesheet (clouds, birds, smoke: elements with animations); nothing is drawn again for it. Smoke stands
    over at most 24 known towns in sight, from "The land" inward. `life: false` leaves all of it out; reduced motion stills it.
22. **Small windows**: the hint of the keys is hidden up to 1560 px (the scale stands where it would run to); the scale has a dark backing.
23. **Where the name of a realm stands** (realm mode) is the cheapest of all the places tried, over all four sizes: a sign covered costs 3
    (a dot far out its width / 22), a smaller hand 8 × (1 − size), a step away from the natural place .4, a step along the line .2. It may
    never lie on lettering, on the player, the flag, or a site within reach. The place found is kept in the country's own measure while the
    map is dragged (a name does not swim) and looked for again only when it has no room there any more, after a move, or when the mode is
    switched; during a zoom it grows with the map.
24. **A river's or lake's name in the dark** is not held clear (`env.seen(x, y)` of map-view.js: the fog's own record): it is not to be
    seen there, and it kept the realm's name off free ground.
25. **Road names keep clear of landmarks and milestones** too (they are put with the painter's own obstacles as they are drawn).
26. **What is in the way of lettering lies in a grid** of 80 px over the view (`lay`, `mine`, `hit` in ui/map-roads.js). Before, every
    letter of every try was held against everything in sight: at 2560 × 1440 the names of the roads took 13 to 15 ms a frame at "The land"
    and "The realm" (on a busy machine); with the grid 2 to 3 ms. Widths of the letters are kept by road and size.

## Tools used on the way (outside the tree, in the scratchpad `map-tools/`)

`lay.js` (numbers of one laying), `draw.js` (a plain picture of the net), `deals.js` (deals and starts), `heal.js`, `shot.js` and `bench.js`
(pictures and times of the painter), `prof.js` (the time of each part of the road painter in a frame), `overlap.js` (lettering that lies over
lettering in a view), `trip.js` (a way chosen and travelled), `game.js` (the game itself, from the title to the map).
They are not part of the game.

## Open points

- Site ids changed with the roads: ids quoted in `design/world/NAMES.md` are stale.
- A few short parallel bits and small triangles of tracks near towns remain.
- `Roads.lay` was tried on seeds 14, 3, 7, 1 and 15838; only seed 14 has a HAND.
