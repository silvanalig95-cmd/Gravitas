# The Book of the Land

Makes the book of lore (`design/world/lore/*.md`) readable as a wiki: one article per person, house, place, thing, and order, with links between them, paintings of the game, a map, a table of years, and a search.

- `node build.js` writes the book of the game (`play/game/book/`, opened by `play/game/ui/book.js` from the title screen and the menu) and `out/page/`, the same book as a web page with its own small pictures.
- `node check.js` looks for dead links, lost paragraphs, and missing paintings.
- `edits.json`: words that were changed or left out for readers (notes among writers). `ledger.json`: which paragraph went where. `names.json`: words that link to an article. `pictures.json`: which painting an article shows, where its name does not say it.
- Run it again after every change of the lore. It needs python3 with Pillow (environment variable `PYTHON` for another one).
