# The place screen: drafts (30 December 2026)

Asked for: everything in a field left-bound, a large sign for each kind of place, recognizable without reading; pictures are flavour and must not take room from information; what is a trade shows its offers, what is a unique meeting shows only a line of flavour and opens its choices on the click.

- `A-large-sign.jpg`: offers in words, the sign at 132 pixels.
- `B-prices.jpg`: each offer as a tile with symbol, word, and price.
- `C-row-of-signs.jpg`: signs at 156 pixels, offers as symbols alone.
- `D-list-and-counter.jpg`: a list on the left, the open place beside it; no second sheet.
- `signs.jpg`: ten signs in two treatments. `signs.js` holds the drawings, `tone.js` the treatment, `stills2.js` lays the drafts over the real game (paths point to a scratch folder).

In all four: the whole field is the button, "In this city" stands apart from "Only today", coin and Health are no longer repeated in the head (the character panel shows them), tidings move behind a button at the foot.

**Chosen: D** (30 December 2026), with two changes the user asked for: the signs in the style of the interface and not of the paintings (gilt on dark enamel, `play/game/ui/signs.js`), and a picture of whoever it is at the right of the open place. Built: `play/game/ui/place-view.js`; how it works stands in `play/game/ui/README.md`, The place screen.

## Second round, 30 December: the picture costs no room

After playing the built screen the designer found the portrait and the town's painting too large and in the way of the offers, the facts above the panels out of
line, and the frames uneven. Three layouts, photographed on the real page:

- `round2-a-small-framed.jpg`: a small framed picture in the top right corner of the open thing.
- `round2-b-strip-on-top.jpg`: the town as a low strip across the top, people running out into the sheet.
- `round2-c-*.jpg`: the town's painting behind its name, people running out into the sheet, the facts at the end of the left column. **Built.**
