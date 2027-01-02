# The Book of the Land

Makes the book of lore (`design/world/lore/*.md`) readable as a wiki: one article per person, house, place, thing, and order, with links between them, paintings of the game, a map, a table of years, and a search.

- `node build.js` writes the book of the game (`play/game/book/`, opened by `play/game/ui/book.js` from the title screen and the menu) and `out/page/`, the same book as a web page with its own small pictures.
- `node check.js` looks for dead links, lost paragraphs, and missing paintings; for relations that stand on one page only or do not fit the dates; for empty boxes; for sources whose line has moved; and for wanted paintings without a prompt.
- `edits.json`: words that were changed or left out for readers (notes among writers). `ledger.json`: which paragraph went where. `names.json`: words that link to an article. `pictures.json`: which painting an article shows, where its name does not say it.
- Run it again after every change of the lore. It needs python3 with Pillow (environment variable `PYTHON` for another one).
- `relations.json`: who is whose parent, child, wife, liege, pupil, killer, and so on, each with the file and line that says so. Nothing stands here that the lore does not say. `boxes.json`: the facts of the box beside an article (life, office, war, place), with their lines too. After a change of the lore, `node relate.js --lines` finds moved lines again.
- `relate.js` makes the boxes, the family lines, and the trees of the houses out of these two files; `lists.js` the lists and tables, the navigation at the foot of a page, the categories, and the front page of the day.
- `paintings.json`: the paintings made for the book alone, in the order of their worth, with the pages they belong to. Their prompts are in `art/studio/data/prompts/book.json`. A painting appears in its pages with the next build after it is in `art/final/manifest.js`; until then nothing stands in its place. To look at a place for a painting before it is painted: `BOOK_TEST="event/book-sable-lea=event/the-furrier" node build.js` sets another one there (build again without it afterwards).
- The web page is kept under 45 MB. It is at 44.4 MB now, so the 180 paintings for the book will need smaller pictures (`output.js`, the sizes of `pics`) or a higher limit in `check.js`.
