# Where the figure stands in a painting

A painting of a person is two wide to three high; the game shows it whole where it can, and cut to a smaller field in other places (the plates of
the map, a tile of a choice, the fight). So that a cut never loses the head, and never shows the ground beside the person, the game knows for each
painting where its figure stands (`play/game/data/focus.js`). An Ally's card uses the same mark: its painting is moved up until the beast stands
above the words.

- `find.py` looks at paintings with a small, free model and writes what it sees to `found.json`.
- `by-hand.json` holds the figures that were set by eye, because the model saw none or a wrong one: hooded figures, kings on thrones, the Rat King.
  They go before what was found.
- `make.js` picks the figure of each painting and writes the game's file. `--list` names the paintings nobody has looked at yet.

After new paintings have come in:

    node art/studio/figures/make.js --list | python3 -I art/studio/figures/find.py <folder of the model>
    node art/studio/figures/make.js

Each entry carries the mark `t` that `art/final/manifest.js` gives the file. A picture painted anew has another mark, so an old entry never holds for
it: until it is looked at, it is cut as before (a little above the middle).
