# The list of pictures

`assets/build-list.js` reads the game's data and writes a list of every picture Gravitas needs: one entry per picture, with a name that never changes, a class, a line to draw from, a size, and fields the studio can keep its notes in.

The data it reads is still being written. The counts below are what it found on 28 December 2026 at 14:19 UTC. They moved several times during that day, as the card set, the enemies and the first build's files were being written; run the script for today's.

## 1. Running it

```
node art/pipeline/assets/build-list.js              read the data, write assets/list/assets.json and assets.csv
node art/pipeline/assets/build-list.js --check      read and count, write nothing
node art/pipeline/assets/build-list.js --set play   only the first build's data (play/game/data)
node art/pipeline/assets/build-list.js --set design only the design catalogue (design/)
node art/pipeline/assets/build-list.js --root <the game's folder> --out <a folder>
```

It needs node and nothing else, reads only, and writes only into `--out` (by default `assets/list/`). A file that is missing or does not load is skipped with a message, and the rest is still listed. It stops with an error only when it finds no data file at all.

It was run here, on this repository, many times while the data changed under it. It has not been run on Windows.

### Pointing it at other data

Everything that says where the data lies is at the top of the script:

- `SOURCES`: one line per data file, with the list it belongs to (`design` or `play`) and the reader that understands it. Where two files describe the same picture, the file named first wins. Today the cards come from `design/cards/cards.js`; the older `design/combat/catalogue.js` is read for its enemies, and for its cards only if `cards.js` gives none.
- `PLAY_EXPORTS`: for the first build's data (`play/game/data/*.js`; files named `make-`, `check-`, `build-` or `test-` are scripts and are not run), which export holds which class: `PLACES`, `CARDS`, `GEAR`, `FOLLOWERS`, `SERVICES` and so on. An export the script does not know is named in a note and skipped, so a new file shows up at once.
- `CLASSES`: the sizes.

Two small files beside the script are written by hand and win over the data:

- `assets/subjects.json`: subject lines, by the picture's id.
- `assets/extra.json`: pictures that no data file lists (today: the player's own figure from the drafts, marked as an open question).

## 2. What an entry holds

```json
{
  "id": "card-strike",
  "class": "card",
  "key": "strike",
  "name": "Strike",
  "subject": "Strike: One sword, point up.",
  "subject_from": "placeholder",
  "needs_subject": false,
  "aspect": "1:1", "width": 1024, "height": 1024,
  "need": "sure",
  "in_build": false,
  "placeholder": "cards/strike.png",
  "context": { "type": "attack", "school": "common", "tier": 0, "cost": 1, "text": "Deal {a7}.", "side": "player" },
  "source": ["design/cards/cards.js"],
  "status": { "state": "todo", "style": null, "file": null, "seed": null, "note": null }
}
```

| Field | Meaning |
|---|---|
| `id` | `<class>-<key>`, in small letters, digits and hyphens. It never changes once listed and becomes the start of every file name of the picture, as a row's name does in Rimfolk Studio. A fight background is `ground-<key>`; a hazard picture is `event-hazard-<key>`. |
| `class` | `card`, `figure`, `follower`, `item`, `place` (the wide banner), `background` (the fight background), `event`. |
| `key` | The id in the game's data. |
| `subject` | The line to draw from. |
| `subject_from` | Where that line came from: `written` (by hand, in `subjects.json`), `placeholder` (the `shows` line of the placeholder picture with the same id in `art/manifest.json`), `borrowed` (the game shows another thing's placeholder for this one today: a draft to correct), `line` (name and flavour line: a hint, not a picture), `name` (the name alone). |
| `needs_subject` | `true` until a drawable line exists: everything but `written` and `placeholder`. |
| `aspect`, `width`, `height` | The shape, and the size ComfyUI is asked for. The size the game shows and the size to keep are per class, in `classes` at the head of the list. |
| `need` | `sure`: the screens of the drafts show such a picture. `open`: whether it is wanted is a decision still to take; `open` holds the question. |
| `in_build` | Whether the first build's data names it. |
| `placeholder` | The placeholder picture it has today, if any. |
| `context` | What the data says that a subject line or a tint can use: a card's type, school and tier, a place's family, an enemy's stage, an event's group. |
| `source` | The files that named it. |
| `status` | For the studio: `state` (`todo`, `painted`, `accepted`, `again`, `left-out`), the `style` and `seed` of the accepted picture, its `file`, a `note`. Writing the list again keeps these. |

The status fields are a note, not the truth. As in Rimfolk Studio, the truth should be the files: a picture is painted when a file that starts with its id lies in the library, and accepted when it lies in the game's art folder. A studio should be able to rebuild every `status` from the files and should never trust the list over them.

`assets.csv` holds the same list in the shape of a Rimfolk batch list (`name, class, subject, width, height, need, in_build, needs_subject, state, title`).

If a picture leaves the data while the studio has work on it, the script says so and leaves the files alone.

## 3. What it finds today

| Class | All | Sure | Open | Named by the first build | What they are |
|---|---|---|---|---|---|
| card | 642 | 329 | 313 | 49 | 329 player cards, 19 of them burdens (`design/cards/cards.js`); open: 212 enemy cards (`design/cards/foes.js`) and 101 cards that come with gear or a follower (52 in `cards.js`, 49 in the first build's `sheet.js`; these look like the same cards under two sets of ids) |
| figure | 119 | 118 | 1 | 71 | 80 enemies; 38 people who stand at doors, stalls and wells (named by `who`; 7 of them have no placeholder yet); open: the player's own figure |
| follower | 48 | 48 | 0 | 10 | followers from the rewards and from the first build |
| item | 256 | 202 | 54 | 61 | 124 pieces of gear, 60 relics, 18 things that events show; open: 54 boons |
| place | 56 | 56 | 0 | 12 | one wide banner per kind of place |
| background | 56 | 56 | 0 | 12 | one fight background per kind of place |
| event | 378 | 10 | 368 | 8 | 10 hazard pictures that events show today; open: 292 events, 16 chains, 60 quests |
| **together** | **1555** | **819** | **736** | **223** | |

So the pictures the drafts certainly call for number about **820**; the open questions of section 6 decide about up to 736 more.

The first build's data (`play/game/data`) holds places, gear, followers, services and the first events so far, and not yet its cards or enemies. Read alone (`--set play`), it names 170 pictures. One of its exports (`TERMS` in `events.js`) is not known to the script yet and is reported as skipped.

Of the 819 sure pictures, 152 have a subject line one can draw from today (the placeholder pictures' own descriptions). 166 have a borrowed one to correct, and 501 have a flavour line or only a name. Writing those lines is the largest piece of work before the main run (section 5).

## 4. From subject line to prompt

The recipe is the one the style search already uses, so that what is judged there is what is painted later:

```
prompt = style words (before the subject)
       + the frame of the class, with the subject line set into it
       + the line about the world (figures, followers, places, backgrounds, events only)
       + style words (after the subject), with the picture's two colours set in
negative = the style's negative words (only for a model that takes them)
```

The style words and the negative words come from the chosen entry of `style-search/styles.json`. The frames and the world line are in `style-search/subjects.json` under `classes`; they are meant to become the frames of the main run unchanged, once the sheets show they work. Only the subject line and the two colours differ from picture to picture.

### What each class needs

| Class | Shape, size asked of ComfyUI | Shown in the game (drafts) | Framing | Behind the subject |
|---|---|---|---|---|
| card | 1:1, 1024 x 1024 | 192 x 192, in the window at the top of the card; its lower part fades into the dark where the name stands | One thing, upright, straight on, in the middle, large, in the upper two thirds. Never a scene, never a close-up of part of a thing. | Plain; the lower third empty or dark, because the card's own fade covers it. |
| figure | 3:4, 864 x 1152 | about 96 x 128 in an arched niche on the road and door cards, larger for the player's own figure and on the fight screen | Whole figure, head to foot, standing, facing the viewer or (in a silhouette style) turned so that the outline tells who it is. A little room above the head: the arch cuts the corners. | Plain, no scenery: the place is a separate picture behind the figure. |
| follower | as a figure | as a figure | As a figure. One picture per follower, shown wherever the follower appears. | Plain. |
| item | 1:1, 1024 x 1024 | 96 x 96 | One object, upright, straight on, not tilted, nobody holding it. Simple enough for 96 pixels: this is the smallest picture of the game. | Plain. |
| place | 12:5, 1536 x 640 | about 364 x 150 on a road card and 728 x 300 at the head of a place | A wide strip without people: a low horizon, much sky, few large shapes. | The picture is the background. |
| background | 12:5, 1536 x 640 | the fight screen's stage, about 1600 x 560 behind both figures, under a veil that darkens it towards the foot and the sides | The same place as its banner, seen like a stage: the middle open and empty, the things of the place at the far sides and in the distance, the lower third plain and dark. | The picture is the background. |
| event | 3:2, 1216 x 832 (a guess: no draft shows one) | not drawn in the drafts | A few small whole figures seen from a little way off, one thing happening. | A place, simply. |

The sizes are close to one megapixel, which every model of the search paints natively, and divide by 16. `keep` in the list is the size to store, at least twice the shown size, for sharp screens; the pictures are scaled down when they are taken into the game. The shown sizes were measured on the draft screens (`drafts/table/`), taking them as drawn at double size, and the stage's from `drafts/table/style.css`; they should be checked against the build. The fight background has the banner's shape, since the stage is a wide strip: whether one picture per place can serve as both is open decision 11.

### Tints: kind of card, school, rarity

The style words have two places for colour: `{ground}` (the colour behind the subject, or the general cast) and `{accent}` (the one stronger colour). A small fixed table fills them, so that no colour is ever chosen per picture:

| What decides | Fills | Proposal |
|---|---|---|
| The **type** of a card | `{ground}` | attack: deep blood red. guard: cold steel blue. trick: dull ochre. curse: sickly violet. companion: moss green. burden: ash grey. (The drafts already use red, blue and violet for the first, second and fourth.) |
| The **school** of a card | `{accent}` | One accent per school, chosen from a short list (pale gold, bone white, ember, pale blue, pale green, dull red), so that a school can be told at a glance within a type. With seventeen schools in the data today the accents must repeat; that is fine as long as two schools of one type do not share one. |
| The **family** of a place | `{ground}` for its banner and its fight background | town: dusk violet. hold: cold grey. holy: old gold. wild: moss green. ruin: ash. war: smoke red. under: black-brown. water: slate blue. uncanny: sick green. outcast: sallow yellow. |
| An enemy's **stage**, an item's **slot** | nothing | Figures and items keep one neutral pair (a dark bronze ground, a dull gold accent), so that they sit on any place. |

**Rarity should not tint the picture.** The card already shows rarity by its gem, in five colours (grey, blue, gold, ember, black opal on royal purple), and a rarity colour in the picture would fight the colour of the type. It would also mean repainting whenever a card moves a tier during balancing. If rarity is to be felt in the art, let it be by richness and not by colour: for the two highest tiers, a second accent or a finer subject line. That is a choice of the subject line, not of the recipe.

The table lives in data (a file `tints.json` beside the list, not written yet), so that a change repaints by rule.

## 5. Writing the subject lines

A subject line says what is to be seen, plainly, in one phrase that can follow "The picture shows one thing only:" or "A full-length standing figure ...:". Rules, drawn from what the designer said about the placeholders:

- One thing per card and per item, upright and straight. "A plain longsword, point up", not "a warrior swinging a sword".
- A card shows a thing, not a deed: an emblem for the card's idea. Shove: an open gauntlet, palm out.
- A figure is described from head to foot: what it wears, what it holds in which hand, how it stands. No close-ups, no action poses.
- A beast stands in profile, whole.
- A place is named by three or four large things and its hour and weather, without people.
- No names of the game in the line ("Coldbury", "the Sworn"): a model knows none of them.

The placeholder pictures' descriptions already follow these rules: they were written for pictures of exactly this plain kind. For the rest, the practical way is a pass in the repository, class by class: draft the lines from each entry's name, text and `context`, write them into `assets/subjects.json`, and give the designer one sheet per class to read through and correct. The script then marks them `written`.

## 6. Open decisions

Each is a `need: "open"` in the list, with the question in the entry.

1. **Enemy cards (212).** The enemy shows the cards it plays. Does each get its own picture, the picture of the nearest player card, or one plain back per kind?
2. **Cards that come with gear or a follower (101, or about 50 if the two sets of ids are the same cards).** Their own picture, or the picture of the thing or person they come with?
3. **Events (292), chains (16), quests (60).** The drafts show the person at the door (`who`) or a thing (`art`), never a scene: of the 286 events of the design catalogue, 173 name one or both, and 113 name neither and get the question mark of the drafts. Do events get scenes of their own, only the 113, or none? This is the largest open number, and the dearest class to paint well.
4. **Boons (54).** Blessings, scars, vows, training, reputation: an emblem each, one per kind of boon (six), or none?
5. **The player's own figure.** The drafts show "The Sworn"; no data file lists the characters one can play.
6. **Enemies that borrow a picture.** Many enemies show another figure's placeholder today (the Footpad is drawn as the Cutpurse). The list gives each enemy its own picture. Is that wanted, or do some share on purpose?
7. **A follower who also stands at a door** is listed twice (`follower-...` and `figure-...`). One picture can serve both; the list does not yet say which pairs are the same person.
8. **Items in three ranks.** The placeholders draw each item three times (common, uncommon, rare). The list has one picture per item and leaves rank to the frame.
9. **States of a place (26)**, such as the plague: the data describes them as marks on the road card, not as pictures, so they are not listed. Should a place under a state get a second banner?
10. **Locations inside a place (406).** Not listed: the drafts show the person there, not the spot.
11. **Banner and fight background: one picture per place, or two?** They have the same shape now. Two frames exist because a banner wants a low horizon and a stage wants an empty middle; one picture that does both would halve 112 pictures to 56. Also open: the shape of event pictures (section 4).
12. **Where accepted pictures go.** The simplest rule keeps today's ids: an accepted picture replaces the placeholder of the same id in `art/` and in `art/manifest.json`, so the game needs no change. Enemies and items that borrow a placeholder today then need their own manifest entries.

## 7. What this is not yet

The list builder is the first of the three parts a studio needs. The painting script for the full list and the step that takes accepted pictures into the game are described in `RIMFOLK-STUDIO-NOTES.md` (section 11, option C) and are not written: they wait for the choice of style and model, which `STYLE-SEARCH.md` is for.
