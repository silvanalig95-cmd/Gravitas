# Handover: where the work stands

Written anew on 2026-12-29, late. The earlier text (paused jobs, requests of that day, one note per task) is in the git history of this file. This page
says how work is done here, what is built, what is open, and in which order it is to be done.

## How work is done in this repository

- **Branch** `claude/nice-planck-k0m9te` only. No pull request unless the designer asks. The designer pushes pictures to the same branch from their PC
  (`art/final/`), so before every push: `git fetch origin claude/nice-planck-k0m9te`, and merge `FETCH_HEAD` if it is ahead.
- **Several agents at once:** each works in its own git worktree, changes no git state, writes no memory notes, and leaves screenshots in a scratch folder.
  Its work comes back by a three-way merge against the commit it began from (`git merge-file -p --diff3 mine base theirs`), then the data is built anew,
  then every test runs. Commit by explicit path. `.claude/` is never committed. `art/final` and `art/spare` belong to the designer and the Studio.
- **Rules of design** are in the project's memory notes (design pillars, visual direction, card design, art pipeline, enemy turns, wording, naming,
  living map, the Gauntlet, gathering small changes). Read them before designing anything.
- **Notes from the designer** are gathered and done in batches, except bugs and what is marked as urgent.

## The game, by file (`play/game/`)

| Part | Rules | Data | Screens | Read |
|---|---|---|---|---|
| The fight | `fight.js` | `design/cards/*.js` | `ui/fight-view.js`, `ui/fight-fx.js` (what a card does, played out on the battlefield; a blow runs a little way onto the picture it strikes), `ui/fight-shapes.js` (the things seen in it), `data/strokes.js` (which card has which animation: every new card needs a line), `ui/anims.js` (the list in which the player turns each of them on and off) | `EFFECTS.md`, `ui/README.md` |
| What every enemy does, round by round, and how it grows in a long fight | `fight.js` (THE PLAN OF AN ENEMY; cards a round by level: `RULES.moreAt`, `RULES.stepCards`) | `design/cards/foe-scripts.js` (the plans, by hand, with their grammar at the top), `design/cards/foe-hits.json` (written by `design/cards/tune-foes.js`) | `ui/fight-view.js` (`grownPlates`: what has just grown) | `design/cards/next/ENEMIES-AND-ROUND.md`, `design/cards/foes.md` (every plan in words) |
| A broken enemy: everything it does is halved, it plays by its temper and may get away, and the three ends of a fight (slain, got away, let go) | `fight.js` (A BROKEN ENEMY, `RULES.flight`), `run.js` (`SPARE`, `spareOf`, `stakes`), `gauntlet.js` (`SPARES`) | `design/cards/tempers.js` (temper, rounds, and gift of each enemy that can break) | `ui/fight-view.js` (`flightMarks`, `brokenActs`) | `design/escape/ESCAPE.md` |
| A round played card by card (on trial, off by default) | `fight.js` (TRIAL 2, `terms.exchange`, `RULES.exchange`, `RULES.exchangeHit`) | the same plans; measure with `tune-foes.js --look --exchange` | `ui/fight-view.js` (`foeActs`, `byCard`), the switch in the menu (`ui/run-view.js`) | `design/cards/next/ENEMIES-AND-ROUND.md` |
| The run, towns, errands, camp, laws | `run.js` | `data/sheet.js`, `data/events.js`, `data/places.js` | `ui/run-view.js`, `ui/place-view.js` (the screen of a town or a service), `ui/signs.js` (its large signs) | `MAP.md` |
| The map | `world.js`, `roads.js`, `land.js`, `make-world.js` | `data/world-map.js` | `ui/map-view.js`, `ui/map-roads.js` | `MAP.md`, `ROADS-NOTES.md` |
| The living land: wars, fevers, failed harvests, fairs, tidings, who takes an emptied site, the enemy that ran | `troubles.js` | `data/troubles.js` | `ui/living-view.js` | `MAP.md`, `design/world/living/LIVING.md` |
| Your hand in a trouble: deeds, loads, ties, Renown | `deeds.js` | `data/deeds.js`, `design/cards/hand.js` | `ui/deeds-view.js` | `MAP.md`, `design/world/living/DEEDS.md` |
| The ledger (key J): tidings and promises, realms, people, places, the chart, the chronicle; only what the player has learned | `ledger.js` (`S.map.log`) | `data/ledger.js`; the chart's pictures in `img/chart/` (`CHART_LEDGER=1 node design/world/maps/make-chart.js`, anew when the map changes) | `ui/ledger-view.js`, block THE LEDGER in `ui/run-view.js` | `MAP.md`, `design/world/living/LEDGER.md` |
| Keepers (both modes), the week, a town's day, strangers | `keepers.js` | `data/keepers.js`, `data/road.js` (what differs without a map, and who hands out jobs in the Gauntlet), `data/days.js`, `data/strangers.js` | block KEEPERS in `ui/run-view.js` | `design/world/living/KEEPERS.md` |
| The tempers of the keepers, and the 14 keepers, 12 strangers and 10 days that came with them (EXPANSION 3K) | `x3k.js` (called by `keepers.js`) | `data/x3k.js` (taken in at the end of keepers.js, strangers.js, days.js, road.js) | block KEEPERS in `ui/run-view.js` | `design/world/living/KEEPERS.md`, `MAP.md` |
| Expansion 3: the repairs (3R: 51 old cards, tougher enemies late in a run), The Long Winter (3A: Frozen cards, Pairs of gear), The Unburied (3B: Cursed gear, covered cards, the Relic-Carver), The Old Things (3C: enemies with a question, the Drover) | blocks “EXPANSION 3R/3A/3B/3C begin … end” in `fight.js`, `run.js`, `sim.js` | `data/x3r.js`, `x3a.js`, `x3b.js`, `x3c.js` (called by `data/build.js`); cards and enemies in `design/cards/expansion-3r.js`, `-3a.js`, `-3b.js`, `-3c.js` | the same blocks in `ui/fight-view.js`, `ui/run-view.js` | `EFFECTS.md`; tests `x3r`, `x3a`, `x3b`, `x3c`, `x3k` |
| People on the road, and rival wanderers: who is where on which day, meetings, what a rival does and does to your errands | `wanderers.js` (`S.map.road`) | `data/wanderers.js`; the rivals as enemies, with their cards, plans, and voices: `design/cards/rivals.js` | `ui/wanderers-view.js`, block THE ROAD in `ui/run-view.js` | `MAP.md`, `design/world/living/WANDERERS.md` |
| How you travel (march, forced, by night, caravan, off the road), the leads to places on no chart, and who is after you | `ways.js` (`S.map.ways`) | `data/ways.js`, `data/leads.js`; the nine pursuers as enemies, with their cards, plans, and voices, and the Burden Footsore: `design/cards/hunters.js` | `ui/ways-view.js`, block THE WAYS in `ui/run-view.js` | `MAP.md`, `design/world/living/WAYS.md` |
| Travel orders: a place further along the roads, walked to stop by stop with Space | `orders.js` (`S.map.order`) | none | `ui/orders-view.js`, block TRAVEL ORDERS in `ui/run-view.js` | `MAP.md` |
| A land at peace, the empty seat of a beaten lord, and what realms do (bounties, wardens, coin for a rival's post, borders given up, a price on you) | `realms.js` (`S.map.realms`) | `data/realms.js` | `ui/realms-view.js`, block THE REALMS in `ui/run-view.js` | `MAP.md`, `design/world/living/REALMS.md` |
| Rulers and lords who die without you: the causes and their odds, seven successions with a rule each, the weaker enemy in the seat of a dead lord | `deaths.js` (`S.map.deaths`) | `data/deaths.js` | `ui/deaths-view.js`, block THE DEATHS in `ui/run-view.js` | `MAP.md`, `design/world/living/DEATHS.md` |
| Followers with work (scout, carry goods or word, hold up a pursuer, go ahead, get in first), and what each does in camp | `work.js` (`S.map.work`) | `data/work.js` | `ui/work-view.js`, block THE WORK in `ui/run-view.js` | `MAP.md`, `design/world/living/WORK.md` |
| The Ordeal: one story at a time that drives the run, from the first day until death; its goals, choices, rules, ends, and the companion in a fight | `ordeal.js` (`S.map.ordeal`) | `data/stories/*.js` (one file for each story, `README.md` there says how one is written), `data/x3o.js` (traits and people), `design/cards/expansion-3o.js` | `ui/ordeal-view.js`, block ORDEAL in `ui/run-view.js` | `MAP.md`, `ui/README.md`, `design/world/living/DRIVES.md` |
| One sheet after a fight: the cards and the gear that wait behind a result are chosen on the result itself (`Run.choices(S)` lists them, `Run.answer(S, q, j)` takes one or none) | `run.js` | none | `ui/run-view.js` (the sheet `result`) | `ui/README.md` |
| Coin: what fights and errands pay is set by one pair of factors, `PURSE` in `run.js` (caches in `land.js`, jobs in `gauntlet.js`); prices are not touched by it | `run.js` | none | none | `MAP.md` |
| The Gauntlet: fights and drafting without the map | `gauntlet.js`, `draft.js` (which cards are offered, three sets, three piles) | as the run; `data/kin.js` (what a card brings and needs: every new card is added there) | `ui/gauntlet-view.js` | `design/gauntlet/GAUNTLET.md`, `NEXT.md` |
| What is heard: recorded effects and quiet ambience, chosen by the designer take by take (music is still set aside, see `aside` in the list); at most three effects sound at once, and what comes at the same time is turned down step by step | none | `sound/picked/manifest.js` and the takes beside it (written by the Studio's page **Sounds**); the list of sounds: `sound/sounds.json` | `ui/sound.js` (told by `hear()` in `ui/fight-view.js` and `ui/run-view.js`) | `sound/README.md` |
| Whose words these are: a line from a real work carries a small open book to hover, a line without one is ours | none | `from` and `works` in `data/game.js`, collected by `data/build.js` from the lines, the voices, and the stories | `ui/sources.js`, `ui/sources.css`, the sheet of works in `ui/run-view.js` | `ui/README.md` |
| Editions of cards: now and then a card, or an enemy's Signature card and its trophy, has a rare look and plays the same | `editions.js` | none | `ui/editions.js`, `ui/editions.css` | `ui/README.md` |
| Pictures in windows: always at the top right, a character whole in the golden frame, a place or an event larger and fading into the window | none | `data/focus.js`: where the figure stands in each painting of a person or a beast, so that no cut loses it; written by `node art/studio/figures/make.js` (after new paintings: `--list` names those not looked at yet, `find.py` looks) | `Kit.scene` and `aim` in `ui/kit.js` | `ui/README.md`, `art/studio/figures/README.md` |
| More than one line for one thing: our own short line, and beside it lines from works that people wrote, dealt by the seed of the run | `lines.js` | `design/writing/lines/*.json` (each with its original and its source; proved by `design/writing/library/check.py`) | the state is set in `ui/run-view.js` | `design/writing/LINES.md` |

Data is built: `node play/game/data/make-places.js`, then `node play/game/data/build.js` (writes `data/game.js`). The map: `node play/game/make-world.js`.
The Studio's list of pictures: `node art/studio/data/make-assets.js`. The catalogue of enemies: `node design/cards/make-foes.js` (writes `foes.md`).
A new or changed plan of an enemy: `node design/cards/tune-foes.js <its id>` sets its numbers (a minute; without `--look` it writes), then `data/build.js` again, then `plans.test.js`, which also refuses a round that takes too much at once (`design/cards/burst.js`; `tune-foes.js --guard` lowers the attacks until every enemy holds to it).

**Tests.** In `play/game/`: `fight`, `cards-exp1`, `cards-exp2`, `run` (argument 4), `land`, `world` (SEEDS=1 RUNS=40), `company`, `foes3`, `plans`, `troubles`, `deeds`, `keepers`,
`gauntlet`, `lines`, `escape` (the three ends of a fight and what each brings), `voices-lines` (what is said in and outside of fights), `ledger`, `wanderers`, `ways`, `realms`, `orders`, `deaths`, `work` `ordeal` (every story with every answer; `ordeal-view.test.js <folder>` walks them on the page), `sources` (whose words a line is, on the page), `plates` (nothing on the fight screen covers anything else), `windows` (every event and result as a window in the middle: whole on the screen, nothing cut) (each `.test.js`; `ledger`, `wanderers`, `ways`, `realms`, `orders`, `deaths`, and `work` with a folder also open their sheets on the page); on a folder with the game (packed by `pack.js`, or `play/game` itself): `screens`, `sheets`, `voices`, `input`; and `sound` (with test tones, no folder). `voices` can be run in three parts side by side
(`1600`, `1366`, `decide` after the folder). `voices` and `input` fail when the machine is busy: run them with little beside them. Checks: `data/check-events.js`, `data/check-rarity.js` (no rarer card plainly worse than a commoner one, no name twice), `data/check-strokes.js` (every card has its animation on the battlefield), `data/check-kin.js` (every card a player can own has been looked at in `data/kin.js`), `data/check-wording.js`, `design/cards/check-foes.js`
(long), `art/studio/data/check-prompts.js`, `design/world/apply-renames.js --check` (after every merge that brings names).

**To play.** The designer plays from the synced repository with `Play Gravitas.cmd`, and paints with `Start Gravitas Art Studio.cmd` (`art/studio/app`,
written only by `python3 art/studio/tools/publish.py`). The playable on the web is given up (the designer, 30 December: only the
synced copy is played). Do not bring it up to date.

## Open, in this order

0. **The Ordeals** (approved 30 December). Built: the engine, the screens, and sixteen stories, each after a real work: fourteen openings, three or four for every character, most of which may come to anybody later on, and two that come only later (Six sacks, It travels with you).
   Next: more stories of the pool (drafts in `design/world/living/stories/`; good sources that are not used yet: Bisclavaret by Marie de France, The Ancient Mariner, the hauntings in the Eyrbyggja saga); errands have left the towns (`ERRANDS.boards` and `ERRANDS.days` in `run.js`; `MAP.md`, Errands and favour).
   After that the same small form in the Gauntlet. The other rules that are planned are in `design/world/living/stories/`.
1. **The living map, holdings** (approved; `keep` in `data/work.js` is the prepared place for a follower who keeps one). Not to be built: a year
   of seasons, and anything kept between runs. The ledger (step 3), the people on the road with the rival wanderers (step 4), how you travel, the leads,
   and who is after you (step 5), a land at peace with realms that act (step 6), followers with work and work in camp, and rulers and lords who die without the player (step 7) are built: `LEDGER.md`, `WANDERERS.md`, `WAYS.md`, `REALMS.md`, `WORK.md`, `DEATHS.md`.
2. **Waiting for the designer's verdict after play:** the enemies' plans, the Gauntlet's scarcity and its round 1 (`design/gauntlet/NEXT.md`: kinds of stretch, two ways on, the stake, cards of every school), the round played card by card (a switch in the menu), and the deeds,
   loads, ties, and Renown of the living map (`DEEDS.md`; its open questions: fairs and sieges are rare, *Take their coin* is offered in nearly every war town, high Renown is seldom reached),
   the people on the road and the rivals (`WANDERERS.md`), the manners of travel, the leads, and the pursuers (`WAYS.md`), the empty seat, peace, and the acts of realms (`REALMS.md`), followers with work (`WORK.md`), and the deaths of rulers and lords (`DEATHS.md`): the open questions stand at their ends.
3. **Approved on 30 December** (`LIVING.md`, section 0): rivals in the
   Gauntlet, later, once the designer has judged the Gauntlet as it is.
4. **The leftovers of the lore.**
5. **The animations**: `dread` (about 46 cards) and `stand` (about 53 cards) come most often; a second form of each would help.

Set aside by the designer: the name of the world. Not wanted for now: further schools (more cards for the schools there are, and playtesting, come first).

## Known and not yet dealt with

- Expansion 2 (`design/cards/expansion-2.js`, `design/cards/next/EXPANSION-2.md`, `EFFECTS.md`) is built in: 145 cards, 12 enemy cards in 34 plans, six old cards rewritten. Its doubts stand at the end of its page: Hex that grows
- Expansion 3 is built in (table above). Its doubts, from bot fights only: the Steward of the Barrow-King depends strongly on whether his Gifts are taken (won 73, 50, or 77 of 100); he and the Empty Choir were not met in 960 bot fights; the Sled is hard at level 6; The Shortest Day and Out Across the Ice beat more than nine in ten old cards; The Midwinter Fire is rarely played; two copies of Nine Days’ Rations are a bad hand; Nowhere to Run, Roll With It, Unbroken, Show of Force, Hold the Line, and Unhurried may still be weak; under Bad air 11 to 18 of 100 enemies get away; the tempers Grieving, Trusting, and Superstitious are the least sure. Its pictures are not painted yet: prompts in `art/studio/data/prompts/x3*.json`.
  with the enemy's cards, a second Rite in the hand, and the three cards that change a boss's plan. Six more words exist since: Return, Forbidden, Blessed, Trap, Pledge, Kept.
- `ui/run-view.js`: the old `title()` body is dead code. `fight.js`: the term `ring` is unused.
- `design/world/make-places.js`, `make-rewards.js`, `make-cards.js`, and `data/check-sheet.js` print old complaints and are not looked after.
- The test bot can walk for hundreds of days without dying in about 1 run of 100, because a day costs nothing by itself.
- The Stone-Keeper, the Stone Rite's cards and enemies, the keepers, those who hand out jobs, the strangers, the people on the road, the rivals and the pursuers with their cards, and the leads (who knows more, and the places) have no painted pictures yet; their prompts are in the Studio.
- Balance, by the bots: the Stone-Keeper is weak late in the Gauntlet, the Penitent weak early; Unstained, Throw Down the Glove, and Unblinking may be
  too strong; Let It Break is weak.
- The Revenant Knight costs more Health than he should at level 0, where he is hardly ever met. On the map the bot dies about a fifth sooner than before the enemies had plans.

Background to older parts: `errands-and-favour.md`, `symbols-and-effect-lines.md`, and `world-bible.md` in this folder.
