# Gravitas placeholder art

Small pictures drawn by code in the shadow-play style: dark shapes, two tones of edge light, a lit backdrop, and nothing much drawn at the feet. They are stand-ins until real art exists. Nothing here is wired into the game.

Open `index.html` for the contact sheet (size and rank buttons at the top). `contact-sheet.png` is a screenshot of it at 2×.

## What is here

| Folder | Count | Size | Notes |
| --- | --- | --- | --- |
| `figures/` | 48 | 96 × 128 | People: road, soldiery, faiths, the dead, wild, town, followers. Arched niche backdrop. |
| `items/common/`, `items/uncommon/`, `items/rare/` | 63 things × 3 ranks | 96 × 96 | The same thing in each folder; only the tile colour changes. |
| `cards/` | 56 | 96 × 96 | One emblem for each kind of combat card, on a rayed disc in the colour of its type. |
| `misc/` | 10 | 96 × 96 | Hazard and venture signs on a grey tile. |

`manifest.json` lists every picture: file, size, id, group, set, display name, and one line on what it shows. Items also carry `rank` and `suggested` (the rank the thing seems to suit).

Show them with `image-rendering: pixelated` at whole multiples (2× or 3×).

Card emblems that match a card already in `play/road/fight.js` use that card's id as the file name (`strike`, `hew`, `vein`, `bones`, `hound` and so on). The rest are spares for the catalogue: `maul`, `volley`, `bleed`, `judgement`, `shield-wall`, `last-stand`, `caltrops`, `smoke`, `snare`, `goad`, `torch`, `spoil`, `held`, `poison`, `prayer`, `curse`, `fear`, `weariness`, `brand`, `vow`.

## Rebuilding

Needs Node and Playwright with Chromium.

```
node src/build.js                      # everything: PNGs, manifest.json, index.html
node src/build.js --look g=figures     # draw one group to src/look.png without writing pictures
node src/build.js g=cards only=strike,hew
```

- `src/gen.js`, `pix.js`, `dark-cast.js`, `shadow.js`: the renderer and the first cast, copied unchanged from `drafts/`.
- `src/kit.js`: parts for people (bodies, heads, arm poses, held things) and the extra colours (ranks, card types).
- `src/figures.js`, `items.js`, `emblems.js`: the pictures, as lists of shapes. Add one by adding an entry.
- `src/build.html`: draws everything in a browser page. `src/build.js` exports it. `src/sheet.js` writes `index.html`.

To change the colour of a card emblem, change its type (second argument) in `emblems.js`. To change a figure's backdrop colour, change the first argument of `B(...)` in its entry.

## Weakest pictures

Judged at 2× and 1×. These pass as placeholders but are the first to replace.

- **People:** `wildman` and `drowned-man` are mostly dark and lean on their caption. `bruiser` (folded arms read as a blur). `camp-follower` (the pack can read as a tall hat). `crossbowman` (the bow sits at knee height). `plague-doctor` (the beak is a pale wedge and easy to miss). `squire` is only slightly smaller than a grown man.
- **Things:** `finger-bone`, `purse` (reads as a sack), `forged-seal`, `lockpicks` (thin lines), `pavise`, `chained-book` (busy).
- **Card emblems:** `wound` (the stitched cut can read as a mouth), `curse` (lead tablet and nail), `prayer`, `caltrops`, `weariness`, `blight` (thin branches).
- **Signs:** `pit`, `bad-water`.

## Left out or changed because it did not look serious

- No animals anywhere. The Hound is a collar and chain; the hound-keeper holds a leash and an empty collar.
- No close-ups, half-lengths or angled things.
- A shield wall of three round shields read as a row of eyes; it is three long shields now.
- Debt as an upturned purse read as a red fist; it is a ball and chain now.
- A skull chalked on the well was a blob; it is a plain cross now.
- The executioner's hood had bright eye holes that looked cartoonish; they are dark now.
