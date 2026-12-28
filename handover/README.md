# Handover: paused work

Written on 2026-12-28. All work except the fight screen was paused on that day so it can be continued later by other agents. This file lists every open task, its state, and where its own note lies. Each note is meant to stand alone.

## How work is done in this repository

- Branch: `claude/nice-planck-k0m9te` only. No pull request unless the designer asks. The designer pushes pictures to the same branch from their PC (`art/final/`), so before every push: `git fetch origin claude/nice-planck-k0m9te && git merge --no-edit FETCH_HEAD`.
- When several agents edit the tree at once, commit by explicit path, never everything. To test or pack a clean state: `git archive HEAD | tar -x -C <scratch folder>`, copy the files under test over it, test there.
- The game: `play/game/`. Rules in `fight.js` and `run.js`, the map in `world.js`, `land.js`, `data/world-map.js`, screens in `ui/`. Data is built: sources in `design/cards/*.js` and `play/game/data/*.js`, then `node play/game/data/make-places.js` and `node play/game/data/build.js` write `play/game/data/game.js`.
- Checks: `node play/game/fight.test.js`, `run.test.js`, `world.test.js`, `land.test.js`; `node design/cards/check-foes.js`; `node play/game/data/check-wording.js`; `node play/game/pack.js <folder>` then `node play/game/screens.test.js <folder>` (opens every enemy's fight screen in a browser).
- The playable for the designer is packed with `pack.js` and uploaded as an artifact ("Gravitas — first playable"). Only changed files are sent.
- Design rules the designer has set are in the project memory notes (design pillars, visual direction, card design, art pipeline, enemy turns, rules-text wording, gathering small changes). Read them before designing anything. The shortest summary: a dark, declining medieval world without machines; decisions only, never real time; writing is short, dry, never comic; every explanation of a mechanic in plain descriptive words from the player's seat; cards must feel good to play; the designer judges looks from still pictures of alternatives.
- Agents working beside others: change only the files you own, run no git command that changes anything, write no memory notes, put screenshots in a scratch folder and name the few worth looking at.

## State of each task

| Task | State | Note |
|---|---|---|
| Fight screen (toning, Plate frames, Tablet card border, rarity tiles, figure scaling, forecast order; then the enemy's turn played out card by card) | **Running**, not paused | section below |
| Errands and Favour on the map | Paused; rules written, screens not started, one test run fails; code kept as `handover/errands-wip.patch` | `handover/errands-and-favour.md` |
| Symbols for schools and mechanics; effect lines | Paused; drafts and seven sheets in `drafts/symbols/` (sheets in `drafts/symbols/sheets/`), not yet shown to the designer | `handover/symbols-and-effect-lines.md` |
| World bible; lore referenced in cards | Paused; the concordance of existing names is done, `LORE.md` and `NAMES.md` are not started, premises and ties exist only in the note | `handover/world-bible.md` |
| Enemy rounds (a hand and a rule per enemy) | **Done and committed** (a732dac); follow-ups open | section below |
| Art Studio 0.2.0 | **Done and committed** (59151dc); 0.3 not started | section below |
| Card picture prompts for the schools beyond the common cards | Not started, waits for a trial | section below |
| Map follow-ups | Open | section below |
| Gathered small notes | Open | section below |

## Fight screen (running)

Owner files: `play/game/ui/fight-view.js`, `fight-view.css`, `kit.js`, `kit.css`, `play/game/index.html`, `dev-fight.html`, `pack.js`. Committed so far: dark cards with a four-to-three picture, cleared stage, forecast row, enemy sheet on key E, Space ends the round (dd7a586).

In progress, in this order:
1. Toning level 2 baked into each picture; the Plate frame for people and places; tiles for gear and followers ruled in rarity colour (rule B in `drafts/frames/frames2.css`); stronger ground behind the stage; painted figures scale continuously with the window (checked at 1865×820, 1920×1080, 1536×864, 1366×768, 2560×1440).
2. Forecast row ordered: your Guard, what you lose in the middle, what the enemy deals. The designer asked for exactly this order.
3. Card border: frame 3, Tablet, from `drafts/frames/frames2.css`, as a swappable layer (`Kit.config({ frame: 'tablet' })`). The designer was shown six frames and did not object to the recommendation.
4. Afterwards: the enemy's turn played out card by card, so that enemies are seen to act (the designer: enemies "don't really feel like they're playing out something").

Steps 1 to 3 are committed (a01033f) and in the playable. Step 4 is in progress, together with blow, block and death on the Plate figure.

Left for the run screens (`play/game/ui/run-view.js`, not the fight job's file): use the new kit calls `Kit.tile(kind, id, { size, tier, name })` for gear and follower tiles and `Kit.plate(kind, id, w, h, { name })` for place banners, and use the `saves` object `index.html` passes in instead of the screen's own save store. The card's picture window is now 192×144 card units, still four to three. The data holds no mythic gear, so mythic tiles were only checked with a forced tier.

## Enemy rounds (done; follow-ups)

56 of 59 enemies play one card chosen from a small hand by a stated rule and draw the rest. Dead rounds fell from 4% to about 0.1%. Checks at the commit: `fight.test.js` 57 passed, `run.test.js` passed, `check-foes.js` 0 faults and 3 to look at.

Open:
- Rounds without an attack are 21%; the target was a quarter to a third.
- No enemy reacts to a long turn yet. The engine keeps no count of cards played in a round. In `fight.js`, `settle`: record `played: F.turn.played` in `F.was`; that switches on the condition `youLong`; then set `RECORDS_PLAYED` in `check-foes.js`. Rules tried and ready: levy `[['youLong','e_bristle'],'e_cudgel']`, sergeant `[['youLong','e_shieldwait'],'strike']`, men-at-arms `[['youLong','e_setspears'],'s_closegap']`, mirror `[['youLong','e_measure'],['drawnAttack','s_coat'],'strike']`, cult-hierophant `[['youLong','s_ring'],['even','e_blacken'],'s_unname']`. They make these enemies easier for short turns, so their Health needs retuning afterwards (`node play/game/sim.js turns`).
- The Inquisitor's Mute still has a dead round about one time in ten.
- Harder than before and worth a look: the Pale Saint (fresh level 3: won 48%, was 69%), the Toll-Men (about 2 more Health lost at every level), the Hedge Knight (long fights).
- Engine wishes from that work: a damage modifier per enemy (so more cards a round can be paid in numbers, not only Health); the attack test is static (a card with a hit in any branch counts as an attack); two wind-ups in one round keep one follow-up; a card that stays in play (Grip, Knot) takes the chosen slot for good; Goad cannot replace a chosen card; `drawnGuard` tests the card type; `Fight.mind` always says the enemy draws its other cards from its deck, which is untrue for one-card enemies.
- `design/cards/foes.md` is not regenerated (`make-foes.js`).
- `check-wording.js` reports one fault: the glossary text of Spoil holds a semicolon (`play/game/data/glossary.js`).

## Art Studio (0.2.0 done; 0.3 not started)

`art/studio/`: a Windows program (`app/GravitasArtStudio.exe`) with a page at `http://127.0.0.1:8830` that sends prompts to the designer's ComfyUI, keeps, replaces and names pictures, and writes `art/final/`. Version 0.2.0 adds several pictures per thing (one per card), PNG pictures made again from their originals, the kind of picture of a card, a style strength setting, a filter for prompts changed since painting, and tolerant handling of a slow ComfyUI. Its tests pass on Linux against a stand-in ComfyUI; the Windows program itself and a real ComfyUI could not be run here. `art/studio/GUIDE.md` is the designer's manual.

First things for the designer to check on Windows: the footer says 0.2.0; "Cards: Common" offers "Paint these again (34)"; the ComfyUI box never turns red while a picture paints; the band for making older pictures again appears.

The trial before more prompts are written: six cards (Strike, Guard, Hold Fast, Shove, Catch Your Breath, Second Wind) painted at style strength 1 and 0.8, to judge the new card prompts (twelve kinds of view, four to three; see `art/studio/data/WRITING.md`, section "Card pictures").

**0.3, spare pictures** (not started). The designer's words: "In the studio, I would also like to be able to select an image for a different card or open it up for different cards to be used. Let's say an image is generated for a card, but it doesn't make sense for that card specifically. It would look good on another one. I would like to flag it as such in the tool. Then other cards, maybe you can even give me suggestions where it would fit or could fit. Or even could go the other way around and have like a card generated for this specific art." Wanted: set a picture aside as spare; give a spare to another card; suggestions where a spare could fit; a list of spares for which a new card could be designed. Suggested build from the 0.2 work: `art/spare/<class>/<for-id>__<seed>.png` with a small list keyed by that name holding the picture's record; adopting copies the record under the new asset's key with `for` unchanged. Spares must sync through git, unlike originals.

## Card picture prompts beyond the common cards (not started)

`art/studio/data/prompts/cards-common.json` (52 prompts) is rewritten to the new rules. The other card files still follow the old rules; `node art/studio/data/check-prompts.js --shots` lists them. Rewrite them after the designer has judged the trial. Open questions for the designer after the trial: 36 of the 52 common cards show no person and none shows a blow in progress, which is in tension with the wish that a picture show what the card's name says; whether the "sign" kind of picture is liked. Nine kinds of view lack the words "plain corners and lower edge" in their frame sentence in `style.json`.

## Map follow-ups

- Remove the old roads-and-places flow from `run.js` and move `sim.js`, `check-events.js` and `screens.test.js` to the map.
- Followers without a pixel figure; generator extras; balance (the test bot dies in 8 of 8 runs).
- Camping costs only 2 days. The designer asked whether it has a downside. Proposal: errand deadlines make days matter; if that is not enough, supplies.
- Ideas shown to the designer and not yet judged: a world that visibly declines on the map, a chronicle kept between runs, opposed realms and lords as givers of errands, trade, followers sent on errands, a holding.

## Gathered small notes

- The keyword "Reads you" stays (44 enemy cards, about ten different conditions) with a plainer explanation; the four cards that only test "you have no Guard when this attack is made" (Shiv, Snatch, Ride Him Down, The Judgement Falls) get a keyword of their own. Working names: Opening, Unguarded. Decide the word together with the symbols.
- The enemy cards Weep, Weep On and Weep Still have so much text that it is set very small and covers most of the picture; they need shorter wording (`design/cards/foes.js`).
- Trophy cards `t_*`: wording check. Two different cards are both called "Broken Oath" (`brokenoath`, `broken`).
- `check-sheet.js`; kit symbols; missing placeholder pictures for the hound and four pieces of gear; the Pale Rider's `terms` text; stale design `.md` files; pronouns in `end.slain` and `end.broke`; thin enemy pools in some lands; towns too alike; repeated service names.
- Figure prompts: heroes are painted facing left (mirrored on the stage for now); crops differ (the Revenant Knight is cut at the thighs).
