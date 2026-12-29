# Handover: paused work

Written on 2026-12-28, brought up to date on 2026-12-29. All work except the fight screen was paused on that day so it can be continued later by other agents. This file lists every open task, its state, and where its own note lies. Each note is meant to stand alone.

## How work is done in this repository

- Branch: `claude/nice-planck-k0m9te` only. No pull request unless the designer asks. The designer pushes pictures to the same branch from their PC (`art/final/`), so before every push: `git fetch origin claude/nice-planck-k0m9te && git merge --no-edit FETCH_HEAD`.
- When several agents edit the tree at once, commit by explicit path, never everything. To test or pack a clean state: `git archive HEAD | tar -x -C <scratch folder>`, copy the files under test over it, test there.
- The game: `play/game/`. Rules in `fight.js` and `run.js`, the map in `world.js`, `land.js`, `data/world-map.js`, screens in `ui/`. Data is built: sources in `design/cards/*.js` and `play/game/data/*.js`, then `node play/game/data/make-places.js` and `node play/game/data/build.js` write `play/game/data/game.js`.
- Checks: `node play/game/fight.test.js`, `run.test.js`, `world.test.js`, `land.test.js`; on a packed folder `screens.test.js <folder>` and `input.test.js <folder>`; `node design/cards/check-foes.js`; `node play/game/data/check-wording.js`; `node play/game/pack.js <folder>` then `node play/game/screens.test.js <folder>` (opens every enemy's fight screen in a browser).
- The playable for the designer is packed with `pack.js` and uploaded as an artifact ("Gravitas — first playable"). Only changed files are sent.
- The designer can also play from the synced repository: `Play Gravitas.cmd` in the root starts the Art Studio's local server with `--play` (Studio 0.4.2) and opens `http://127.0.0.1:8830/repo/play/game/index.html`, the game from `play/game` with the PNG files of `art/final` as they are. No packing and no upload are needed for that way; what is committed and synced is what runs. The web playable stays for playing without the PC.
- Finished pictures are kept as PNG in `art/final/` (471 pictures on 2026-12-29; the designer wants no lossy compression). The game opened from the repository shows these files as they are. **On the web the pictures live in the playable's picture store, not among its files.** One version of an artifact may hold 512 files and 256 MiB in all (one upload: 256 files, 64 MiB), and the lossless pictures are more than that. The artifact's picture store ("assets", capability `assets` declared on the playable) holds 5000 files and 1 GiB apart from that; a page loads a file of it from `/_blob/<id>`. So each picture is one lossless WebP file in the store (436 files, 277 MiB), and a version of the playable holds 26 files of code, fonts and lists (4 MB). How to bring the playable up to date: (1) pack a clean checkout: `node play/game/pack.js <folder>`; (2) `python3 play/game/pack-store.py <folder>` writes each PNG as lossless WebP, compares it point by point, and lists the pictures that `play/game/web-store.json` does not know yet in `<folder>.store/upload.json`, in parts of 25 files; with nothing new it finishes the folder at once; (3) upload each part with `upload_asset` (a helper can do it; the files under `<folder>.store/up/` are copies, because an upload refuses a file with two names); (4) the store's ids cannot be worked out from the files, so `python3 play/game/store-listing.py <session record files> > listing.json` reads the answers of the uploads out of the session's records (`~/.claude/projects/<project>/<session>.jsonl` and `<session>/subagents/`); `list_assets` gives the same pairs; (5) `python3 play/game/pack-store.py <folder> --list listing.json` enters the ids in `web-store.json` and, once every picture has one, writes `/_blob/<id>` as each picture's `file` in `art/final/manifest.js` and drops the PNG files from the folder; (6) send the folder with `publish_files`, only the changed files (or all 26 with mode `replace`); (7) commit `web-store.json`: it is the only record of what the store holds (sha256 of the PNG -> id). `ui/kit.js` (`final`) takes a `file` that begins with a slash as a full address. A repainted picture is a new file with a new id; the old one stays in the store until deleted (`pack-store.py --unused` names such ids; `delete_asset`). To check a pack before sending it, the artifact-emulator skill shows it in a copy of the real viewer with a stand-in of the store (at most 200 files a look; a picture left out falls back to its placeholder). The artifact is private to the designer; whether the store's pictures show for other people after sharing has not been tried. `play/game/pack-web.py` is the older way (pictures on lossless sheets among the page's own files; it works up to 256 MiB) and is kept for a place without a picture store. `pack.js` writes the 164 placeholder pictures into the single file `art/placeholders.js`.
- Design rules the designer has set are in the project memory notes (design pillars, visual direction, card design, art pipeline, enemy turns, rules-text wording, gathering small changes). Read them before designing anything. The shortest summary: a dark, declining medieval world without machines; decisions only, never real time; writing is short, dry, never comic; every explanation of a mechanic in plain descriptive words from the player's seat; cards must feel good to play; the designer judges looks from still pictures of alternatives.
- Agents working beside others: change only the files you own, run no git command that changes anything, write no memory notes, put screenshots in a scratch folder and name the few worth looking at.

## Rulings of 2026-12-29

The designer answered the open decisions. These replace what the notes below say where they differ.

- **Difficulty is not tied to the north.** Every area has its own flavour, history, and challenge, and a run can start in different places and still meet rising difficulty. The far north stays a hard area, one among several.
- **No fixed interval in the world.** Enemies still grow stronger over a run, but not by a named 12-day step, and nothing of the kind is part of the lore ("tally day" and "the Harrow" are out).
- **Camping** is one decision ("camp until healed enough"), and it has a risk or a cost, so that it cannot bring Health back to full after every fight for nothing.
- **Card pictures show the action** the name says. The designer sorts out bad pictures and paints them again; prompts of the bad ones are rewritten first.
- **Premise and the world's name are open.** Options given to the designer: old bargains (recommended), a great dying, a power that left, the long winter; names Swere, Ermengrund, the Fold, the Long Acre. Premise-bound lore lines in cards wait for the answer.

Done since: difficulty by land grade and by deeds, 10 start places with 3 offered per run, and the camp sheet (section "Difficulty, starts, and camp" below). In work on that day: the judging of all painted pictures and new prompts for the bad ones (files under `art/studio/data/`). Still to do after these: painted pictures for the 105 enemy cards that show placeholders (list them in `art/studio/data/make-assets.js`, share the picture where an enemy plays a card the player also has).

## Requests of 2026-12-29, second round

Written down as they came, so that any model can continue. Visual work first, because the designer has limited use of the stronger model.

1. **Cards, look (drafts first, as still pictures of alternatives).** More room for the painting; a taller picture where the effect is short, a larger text field where it is long. No inner border between the gold line and the painting (it may stay around the text field), no shadow at the painting's edge. The name banner looks good but costs picture space. Cost and type mark perhaps not on top of the picture. The text field must not be plain black: a pattern, a transition, or the grey of the name banner. Try full-art cards, for special cards or as the default.
2. **Cards, size.** Larger cards in the fight: first the hand, then the cards in the middle. Easier to read.
3. **Map, roads.** A real road network across the continent that follows terrain and joins the places, with kinds (main road, lesser road, trail) that may also change how far one gets in a day. The lines that show where one can go follow the roads. No straight links.
4. **Map, places.** Not spaced evenly. Places stand where a real place would (river, crossing, coast, pass), crowded here and empty there.
5. **Map, realms.** A map mode that shows the political borders and whose land it is; it must be plain in which realm the hero stands.
6. **Map, further ideas** for looks, interaction and immersion.
7. **More cards.** First bring designed cards that are not in the build yet up to today's rules (compare what changed in the design rules, no deep review). Then a separate job: new cards, new schools, new mechanics, for the player and for enemies.
8. The laws of the lands are "sometimes a bit weird"; left alone for now.

### State of these requests (29 December, late)

- **1, done.** The designer chose draft E, full art: the painting fills the whole card, a dark plate rises from the foot and is as tall as its words, cost and
  kind sit in the two upper corners. Code: `card()` in `ui/kit.js`, "FULL ART" in `ui/kit.css`. A landscape painting is cut around its subject
  (`data/card-focus.json`, one number per card; a card painted anew in 4:5 does not need it). New card pictures are painted 896 by 1120 (`style.json`,
  class `card`). In the playable.
- **2, done.** Sizes come from `layout()` in `ui/fight-view.js`.
- **3 to 6, done** (a633e4d). Roads are laid by cost over the ground in four classes (`play/game/roads.js`, drawn by `ui/map-roads.js`; notes in
  `play/game/ROADS-NOTES.md`, rules in `MAP.md`, "Roads"); sites lie dense along roads and round towns; realm mode on the map (key R). The ids of the
  sites changed: world data version 3, save version 4, an older save is told so on the title.
- **7, in work.** Two jobs: the port of about 200 designed cards and 5 characters (its own git worktree under `.claude/worktrees`, merge by hand: mind the two
  blocks before "write" in `data/build.js`), and the design of new schools, card kinds and mechanics (`design/cards/next/`, a pitch for the designer first).
- **All art in the Studio.** `make-assets.js` lists 949 pictures (2026-12-29), and every one has a prompt (`node art/studio/data/check-prompts.js`: 949 written, 0 missing, 0 faults; the 151 newer cards are in `prompts/cards-heavy.json`, `cards-curse.json`, `cards-nerve.json`, `cards-bleed.json`, `cards-fear.json`, `cards-company.json`, `cards-tempo.json`, `cards-mythic.json`). The Studio is at 0.4.2 (0.4.1: search by name across all groups, paint from a result row; 0.4.2: the start option `--play` behind `Play Gravitas.cmd`). 436 pictures are painted. Still to do in the game: show event scenes, people, sites and full screens (`Kit.picture('event', id)` and so on); the places job builds that. The web playable holds these pictures already (pictures lie in its picture store, see the top of this file).

Further requests of that evening:

9. **The fight as a duel.** The designer likes that a fight is attack against defence, and wants it as engaging, challenging and varied as possible. The enemy
   plays one or two cards a round, the player often many: keep the enemy's few actions weighty. New kinds of cards wanted: spells, primal nature, curses,
   follower cards that really bring someone into the fight, enchantments that stay on the field.
10. **Places that remember you.** Coming back to a place, a shop must still sell and a town's services must still be there. Review every kind of site and event:
    what can be repeated at once, what returns after some time (new goods, bandits back, something else going on), what is over for good, and how
    the map and the panel show it. After the difficulty job (same files: `run.js`, `land.js`, `ui/run-view.js`).
11. **Fleeing (low priority).** An enemy may escape, but the player needs a say: a chance, a roll, or something to do against it, and the option to let
    it go. After the port (same file: `fight.js`).

### State on 29 December, night

- **10, done** (02fcd98). What a return finds stands in `MAP.md`, "Coming back" (the clock is fights won, not days). The map panel and the sheets show a
  picture of the place (`site/<name>` for a named place, then `site/<kind>-<family>`, then `site/<kind>`, then `place/<land kind>`); events and
  services show `figure/<who>`. One symbol per kind of service or site: `Kit.kinds` in `ui/kit.js`. The choice of a character is `choice()` in
  `ui/run-view.js`, behind a front page `front()` that shows when `screen/title` is painted. The old `title()` body above them is dead code.
- **Place pictures.** `make-assets.js` now lists 1331 pictures: 382 new ones of class `scene` (272 named places, 110 pairs of kind and country). Their
  prompts are being written into `prompts/sites-by-land.json`, `sites-cities.json`, `sites-towns.json`, `sites-villages.json`, `sites-seats.json`,
  `sites-crossings.json`; `check-prompts.js` must end with 0 missing.
- **The enemy's card in a fight** (designer's notes on Knot in the Hair): the card of next round is always shown apart and headed "Played next round"; the
  screen's word "Stays" for a Wind-up that names itself goes, so that Stays means only the new keyword; no plate between the card and the sum row, the
  Spoil meter stands under the next-round card with one plain sentence; card words are set one mechanic to a block. Given to the playtest job (its
  worktree), which builds Stance, Falters and Stays in the same functions.
- **11, done** (99d7ed2). Voice lines: `design/cards/voices.js`, built into the data by `data/build.js`; the rule of the decision when an enemy would
  leave is in `EFFECTS.md` (let it go for the ransom, or go after it at a shown chance of 50% at the breaking point rising to 100% near 0 Health). Test:
  `node play/game/voices.test.js <packed folder>`.
- **Still running in a worktree under `.claude/worktrees`:** the playtest build (Stance, Falters, Stays, and the notes on the enemy's card above). It
  began before the map, the places and the voices were merged and edits `ui/fight-view.js`, `ui/kit.js`, `fight.js`: merge it by three-way merge against
  its base commit, as the others were, then run every test and `voices.test.js`.
- **The world's name** is set aside by the designer for later. The offers stand at the end of `design/world/LORE.md`; two further rounds were given in
  conversation (Latin names with a descriptive second name; the designer wants it opaque and ominous, a name people in the world may never use).
- **The nature school.** The designer on The Hungry Gap (`design/cards/next/PITCH.md`): it may stay as a school of its own, but it is not the nature
  school. That one is nature magic, tribal magic and druidism, dealings with animals, the forces of nature, primal attacks. A second proposal is being
  written to `design/cards/next/NATURE.md` and `nature-cards.js`. **After it no further new schools:** the work goes to playtesting and to more cards
  for the schools that exist.
- **The web playable** is behind the repository (no new map, no places work, 37 pictures missing in its store). The designer plays from the repository
  with `Play Gravitas.cmd`. Update it when the two running jobs are merged.

## State of each task

| Task | State | Note |
|---|---|---|
| Fight screen (toning, Plate frames, Tablet card border, rarity tiles, figure scaling, forecast order, the enemy's turn played out card by card) | **Done and committed** (a01033f, 6d17bc8) | section below |
| Errands and Favour on the map | **Done and committed** (4586cfc) | `handover/errands-and-favour.md` (background) |
| Symbols for schools and mechanics; effect lines | **Done and committed**. Drawings in `drafts/symbols/symbols.js`, written into the kit by `to-kit.js`; how texts are marked stands in `play/game/WORDING.md` | `handover/symbols-and-effect-lines.md` (background) |
| World bible; lore referenced in cards | First draft written: `design/world/LORE.md` and `NAMES.md`. Waits for the designer's choices (section 10 of `LORE.md`), then names and flavour go into the data and the picture prompts | `handover/world-bible.md` (background; the two files replace its working decisions) |
| Enemy rounds, answers to long turns, Backstab | **Done and committed** (a732dac, 4586cfc, b3c45ff) | section below |
| Art Studio 0.3.1 | **Done and committed**, in use by the designer | section below |
| Card picture prompts | Player cards **done** (121 pictures judged good, 108 rewritten); enemy cards, events, people, sites, screens in work | "State of these requests" above |
| Map follow-ups: fixed seats for named bosses, map names, removal of the old flow, thin pools | **Done and committed**; rules in `play/game/MAP.md` | section below: what is left |
| Gathered small notes | Open | section below |

## Fight screen (done)

Owner files: `play/game/ui/fight-view.js`, `fight-view.css`, `kit.js`, `kit.css`, `play/game/index.html`, `dev-fight.html`, `pack.js`. Committed so far: dark cards with a four-to-three picture, cleared stage, forecast row, enemy sheet on key E, Space ends the round (dd7a586).

In progress, in this order:
1. Toning level 2 baked into each picture; the Plate frame for people and places; tiles for gear and followers ruled in rarity colour (rule B in `drafts/frames/frames2.css`); stronger ground behind the stage; painted figures scale continuously with the window (checked at 1865×820, 1920×1080, 1536×864, 1366×768, 2560×1440).
2. Forecast row ordered: your Guard, what you lose in the middle, what the enemy deals. The designer asked for exactly this order.
3. Card border: frame 3, Tablet, from `drafts/frames/frames2.css`, as a swappable layer (`Kit.config({ frame: 'tablet' })`). The designer was shown six frames and did not object to the recommendation.
4. Afterwards: the enemy's turn played out card by card, so that enemies are seen to act (the designer: enemies "don't really feel like they're playing out something").

Steps 1 to 3 are committed (a01033f) and in the playable. Step 4 is in progress, together with blow, block and death on the Plate figure.

Left for the run screens (`play/game/ui/run-view.js`, not the fight job's file): use the new kit calls `Kit.tile(kind, id, { size, tier, name })` for gear and follower tiles and `Kit.plate(kind, id, w, h, { name })` for place banners, and use the `saves` object `index.html` passes in instead of the screen's own save store. The data holds no mythic gear, so mythic tiles were only checked with a forced tier.

## Enemy rounds (done; follow-ups)

All 69 enemies of the build but 3 play one card chosen from a small hand by a stated rule and draw the rest. Dead rounds fell from 4% to about 0.1%. Checks at the commit: `fight.test.js` 57 passed, `run.test.js` passed, `check-foes.js` 0 faults and 3 to look at.

The follow-ups are done as well (4586cfc): seven enemies answer a round of five or more cards, six late enemies draw one more card, no dead rounds, both of two Wind-ups follow through, Goad works on enemies without a deck. Rounds without an attack are 25% by a stricter count. Six enemies have none on purpose (Duellist, Oath-Breaker, Fen Lights, Mad Hermit, Mirror, Winter Pack). `foes.md` lists 78 of 252 rows outside their balance band.

## Art Studio (0.3.1 done)

`art/studio/`: a Windows program (`app/GravitasArtStudio.exe`) with a page at `http://127.0.0.1:8830` that sends prompts to the designer's ComfyUI, keeps, replaces and names pictures, and writes `art/final/`. Version 0.2.0 adds several pictures per thing (one per card), PNG pictures made again from their originals, the kind of picture of a card, a style strength setting, a filter for prompts changed since painting, and tolerant handling of a slow ComfyUI. Its tests pass on Linux against a stand-in ComfyUI; the Windows program itself and a real ComfyUI could not be run here. `art/studio/GUIDE.md` is the designer's manual.

**0.3, spare pictures** (done). A picture can be set aside as a spare, given to another card, or flagged "Make a card for this picture". Spares and their notes sync through git: `art/spare/<class>/<for-id>__<seed>` and the list `art/spare/spares.json` (every field is described in `art/studio/README.md`). After a sync, read that list: answer each `makeCard` wish by writing into `suggestions` (an existing card with a reason, or a new card with its rules), and touch no other field.

## Difficulty, starts, and camp (done)

The rules with all numbers stand in `play/game/MAP.md`: "How hard a fight is", "Where a run begins", "Camp". In short:

- Each of the 82 lands has a grade, the same in every run: Quiet (26), Dangerous (34), Deadly (22), written by hand and by name in `HAND[14].grades` of `play/game/make-world.js`. Picture: `design/world/maps/grades.png`. After a change: `node play/game/make-world.js`, then `node design/world/make-maps.js grades`.
- Enemies grow with what the player does (`GROWTH` in `run.js`), never with days. Boards change after every 3 won fights. No text names an interval or gives a reason in the story.
- 10 places to begin (`HAND[14].starts`, land and town; the site is found by `startBy`), 3 offered on the title.
- The camp is one sheet with a stated chance of an attack (`CAMP` in `run.js`).
- **The northern seats.** The cause of 0 to 5% for the Sworn and the Penitent was damage that Guard could not stop and that grew by 1 with each level: the Barrow-King's Tribute dealt it to everybody with fewer than 6 coin, and the Bone-Saint in 2 rounds of 3. The Sellsword only won because he kills in 3 rounds. Both now strike with blows that Guard stops. With the decks the bot really has after 12 won fights (level 9 in a Deadly land) it wins, in % for Sworn, Sellsword, Penitent: Barrow-King 48, 67, 29; Bone-Saint 17, 41, 20; Jarl 28, 41, 26. Tables: `node design/cards/make-foes.js` writes `design/cards/foes.md`.
- Still a wall, for all three heroes alike: the Last Lord (Iron Ring, Cinder Barrows, in the south) with 0 to 7%, and the Mute with 2 to 23%. Not touched.
- Tools: `node play/game/sim.js <runs>` plays whole runs. The bot camps below 60% Health where the risk is 35% or less, and enters a Deadly land only while hale and after 4 levels of growth (`CAMPS`, `WARY`). It never yields, so its share of deaths in camp is higher than a player's.
- Open: with days free of cost, a player who holds no promise can walk back to an inn after every fight, for coin alone. If that proves dull, inns could ask more with each stay.
- Saves of version 2 are refused like those of version 1, and the title says so.

## Map follow-ups

- **A realm fields its own people** (done). About 1 ordinary fight in 3, and 1 stronger enemy in 3, inside a realm is from its list; the realm's tooltip and the site panel say so with the names. Lists and rules: `play/game/MAP.md`, "The people of a realm". The build has no ordinary witch-hunter for the See of Greymouth; the Witchfinder is a boss and holds pilgrim-road seats.
- **Rival realms** (done). A kept promise raises Favour with one realm by 1 and lowers it with each rival by 1, never below −1. Six pairs, after `LORE.md` appendix B1.
- **More bosses** (done). 32 bosses are in the build, 16 with a fixed seat; 15 share the 63 free seats. New: the Champion of the Lists, the Headsman, the Creditor, the Witchfinder, the Host, the Hollow King, the Fallen Paladin, and with fixed seats Wigmund (Oakgarth) and Waltheof (the Iron Ring); the Black Fletcher is an ordinary enemy. Still only in the catalogue: `pilgrimage` and `bog-witch` (their seats are named in `HAND`), and the others with a `wants` line in `foes.js`.
- Open for the designer: whether the Creditor should have a seat of its own at Chalk Barrow (1678) and the Host one on Fallow Moor (left free for variety), and the proper names of the Hollow King and the Fallen Paladin, which wait for the premise.
- The Hollow King punishes lasting Burdens hard: at level 7 the bots win 97 to 100% with none in the deck and about half with 3 Wounds.
- On the fight screen an enemy without a finished picture has its name on one line, and a name of more than about 30 letters is cut off there. With a finished picture the name wraps. For that reason the build says “Ordgar, Champion of the Lists” and not “Ordgar of Ormbrook, Champion of the Lists”; the long name can go in once the picture is there.
- After a name on the map changes: `node design/world/make-concordance.js`, then `node design/world/make-maps.js realms` and `lands`.
- Followers without a pixel figure; generator extras; balance (the test bot dies in 8 of 8 runs).
- Ideas shown to the designer and not yet judged: a world that visibly declines on the map, a chronicle kept between runs, lords as givers of errands (opposed realms are built), trade, followers sent on errands, a holding.

## Gathered small notes

- `check-sheet.js` prints many complaints and is not looked after; missing placeholder pictures for the hound and several pieces of gear; stale design `.md` files; five `terms` texts in `foes.js` that the game does not show keep old wording.
- Figure prompts: heroes are painted facing left (mirrored on the stage for now); crops differ (the Revenant Knight is cut at the thighs).
- Lore draft: many lines end on a short dry second sentence; thin that out when the lines go into the game.
