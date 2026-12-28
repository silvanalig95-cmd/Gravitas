# The interface

Plain JS, CSS and HTML. No build step, no network: everything works from the file system.

| File | What it is |
| --- | --- |
| `kit.css`, `kit.js` | The kit, global `Kit`: the card, symbols, hover explanations, values, bars, buttons, sheets. Knows no screen. |
| `fight-view.css`, `fight-view.js` | The fight screen, global `FightView`. |
| `fonts/` | Cinzel (titles), Spectral (text) and Bitter ExtraBold (the numbers read at a glance: what a card costs, the Effort left), loaded by `kit.css`. All three are under the SIL Open Font License. |
| `../dev-fight.html` | A page with stand-in cards and enemies to try the fight screen. |

Load order: `fight.js`, then `kit.js`, then the screens. `kit.css` before the screens' own styles.

## Kit

Every function returns HTML as a string unless it says otherwise. Set the kit up once:

```js
Kit.config({ art: (kind, id) => address or null, state: () => S });
```

`art` is asked for `('card', id)` and `('figure', id)` and answers with the address of a picture, or `null`. A card or figure without a
picture, or whose picture fails to load, gets a plain face. `state` gives the game, so that a card opened from its name shows its numbers as
they are now.

### The card

`Kit.card(ref, S, opts)`: `ref` is a card id, a deck entry `{ id, up }`, or a bare definition. With `S` the numbers are worth what they are
worth now (`Fight.text`, `Fight.cost`); raised numbers are green, a cost that changed is green or red.

| Option | Meaning |
| --- | --- |
| `cls` | `playable`, `dim`, `costly`, `offered`, `struck` |
| `side: 'foe'` | An enemy's card: what it deals or guards stands in the corner instead of a cost |
| `tag`, `foot` | Plates on the top and bottom edge: a string, `{ html, cls }`, or a list of these. `cls: 'count'` for `×3` |
| `traits` | More words for the trait line: strings, or `{ label, tip }` |
| `cost`, `text` | Shown instead of the card's own |
| `tips: false` | No explanations from this card (a card inside an explanation, a card in flight) |
| `attrs`, `style`, `art` | Attributes and style for the wrapper; a picture address instead of the lookup |

Card data read by the kit: `name`, `type` (attack, guard, trick, curse, companion, burden), `tier` 0 to 4 (the gem and the colour of the
name; burdens have none), `cost`, `text`, `traits`, `art`, `up` (the upgraded card: a plus on the name, changed numbers in green). On
an enemy's cards the fight screen also reads `wind`, `spoil` and `counter`. In `text`, `**word**` is a bold keyword that explains itself,
`[7]` a number, `[9+]` a number raised in your favour, `[9!]` one changed against you.

Traits have a line of their own above the words, under the names in `Kit.TRAIT` (held, once, used, oath, foul, litany, opening). A trait
without a name there is not shown: add one with `Kit.TRAIT.mine = 'My Word'`. Where the words of a card say the trait again as a sentence
of its own (`**Oath**. Deal 10.`), that sentence is left out; a trait the words carry with a number (`**Litany** 2.`) stays in the words
and leaves the line.

Also: `Kit.back({ scale, n })` a card face down (with `n` a pile: empty at 0, stacked from 2), `Kit.mini(ref, S, { side })` a card as a
name plate that opens the card on hover, `Kit.cardInfo(ref, S, opts)` what a card shows as data, `Kit.setting(tier)` the gem setting.

### Symbols and words

- `Kit.icon(name, cls)`: an inline SVG that takes the colour of its text. Names are the keys of `Kit.icons` (body, guard, effort, nerve,
  coin, hex, bleed, fear, weak, armour, counter, wound, fight, trick, companion, burden, pile, law, hourglass, and more). Add to
  `Kit.icons` to have more.
- `Kit.glossary`: keyword → `{ name, kind, icon, text }` or just the text. `Kit.gloss(word)` looks one up. A page teaches the kit the
  words of its game with `Kit.learn(words)`: an object of key → `{ name, rule or text, icon, kind }` or key → text. A word the kit knows
  keeps its symbol and takes the new rule. With the game's data: `Kit.learn(DATA.keywords)`. Every bold word in the card texts of the
  present data has an explanation in the kit as it stands; `learn` makes the data's wording the one that is shown.
- On an enemy's card a word may mean another thing than on yours: **Held** there explains the wind-up.
- `Kit.rich(text, { tips })`: the card language as HTML. `Kit.term(key, label)`: an underlined word that explains itself.
- `Kit.TYPE`, `Kit.RARITY`, `Kit.TRAIT`: the names of types, rarities and traits.

### Hover explanations

An element explains itself when it carries `data-tip`. `Kit.tip(spec)` writes the attribute: ` <b${Kit.tip('guard')}>Guard</b>`.
`spec` is a glossary word, `'card:id'` (`'card:id+'` for the upgraded card), or `{ h, i, k, t, words, no, foot, card, side }`: a heading,
its icon, a kind, one or more paragraphs, glossary words to list, a refusal in red, a foot line, or a card to show whole.

The rule of the house: give `data-tip` only to card names, bold keywords, values with a symbol and underlined terms. Never to a panel, a
picture or any large area, or something is always opening somewhere.

`Kit.tip.hide()` closes it; `Kit.tip.off = true` silences all of them (while something plays); `Kit.tip.wait` is the delay in ms;
`Kit.tip.use((spec, element) => html or null)` lets a page answer for specs of its own.

### Values, bars and parts

| Function | Gives |
| --- | --- |
| `Kit.val(icon, text, { label, tip, cls })` | A value with its symbol: `Kit.val('coin', 35)`. Explains itself if the icon is a glossary word |
| `Kit.bar(cur, max, { lose, mark, me })` | A bar. `lose`: a hatched stretch about to go. `mark`: a point on it. `me`: green |
| `Kit.pips(n, max, { icon })`, `Kit.gems(n, max, { small })` | Counted things: dots, symbols, or Effort stones |
| `Kit.shield(n, opts)`, `Kit.lozenge(n, opts)` | Guard in its shield, Effort in its lozenge |
| `Kit.chip(icon, html, { tip, cls })` | A small plate for a status or a nature (`cls: 'tagc'` for a word alone) |
| `Kit.btn(label, { quiet, off, attrs, cls })` | A button |
| `Kit.sheet({ title, sub, body, foot, close, style, cls })` | A sheet over the screen. What carries `data-close` in it is for the page to act on |
| `Kit.signed(n)`, `Kit.esc(s)` | `+3` / `−3`; text made safe for HTML |

### Pictures

Pixel pictures are drawn on a canvas at a whole multiple of their size without smoothing; where the size on screen is not a whole
multiple, the next whole multiple is drawn and fitted. `Kit.pix(src, w, h, mul, cls)` is such a picture, `Kit.figure(id, mul, opts)` a
standing figure of 96 × 128 points. Pictures added to the page are painted by themselves; call `Kit.paint(element)` after changing sizes
by hand.

### Fitting a screen

`Kit.fit(box, { w, h, minW, minH })` returns `{ w, h, z }`: the size to lay out in and the scale to draw at. A box larger than the design
gives the screen the room; from one and a half times the design it is drawn larger in half steps; a smaller box shrinks the whole screen.
Style the screen's root with the width, the height and `transform: scale(z)`. `Kit.zoom` is the last scale.

## FightView

```js
Fight.begin(S, foeId, level, terms);
const view = FightView.mount(element, S, {
  onEnd: how => { /* 'slain', 'broke', 'yield', 'dead', 'left': the engine's S.fight.done */ },
  art: (kind, id) => address or null,      // as for Kit.config
  you: { name, fig },                      // your name and figure id
  place: { name, art, src, w, h, dusk },   // the place and its background picture: a picture id for art('place', id), or an address
  terms: { name, rule },                   // the law of the place in words; without it the screen words S.fight.terms itself
  fast: false                              // no animation
});
```

The screen fills `element`, draws the fight in `S.fight` and plays it through the engine. The state is always the engine's: every action
is animated from `S.fight.ev` and then drawn again from the truth. When the player leaves the finished fight the screen takes itself
away and then calls `onEnd(how)`; calling `view.destroy()` again does no harm.

`view` has `render()` (draw again after the state was changed from outside), `destroy()`, `skip()`, `busy` (something is playing) and
`fast` (may be set).

Input is locked while something plays; a click, Space, Enter or Esc skips it. `prefers-reduced-motion` turns animation off. Keys: `1` to `9` play a
card, `E` or the space bar ends the round, `N` steels yourself, `Esc` closes a sheet.

Things that give way when there is no room, so that nothing lies across anything else:

- The law of the place stands in full where there is room above your figure; otherwise only its name stands there and the text opens
  from it.
- The forecast (what the round would cost you) is shown in full where it stays clear of the hand. Otherwise the coming rounds become
  one underlined line that opens the list, and after that the words say only what the numbers do not.
- A name longer than its place is set smaller.

The stage is a dark one. A background picture that is bright is brought down to dusk, each part by how bright the picture is around it:
a dark picture stays as it is and keeps its lights. `place.dusk: false` leaves a picture untouched.

An enemy's card that winds up carries a plate with what it brings and how much of its spoil number has been taken this round; a card
whose `wind` is its own id reads **Stays**.

## The trial page

`dev-fight.html` picks an enemy, a level, a deck, a law and a place, and runs fights in a loop. In the address: `foe`, `lvl`, `deck`,
`terms`, `place`, `seed`, `body`, `fast=1`, `go=1` (start at once), `gallery=1` (every card and part of the kit on one page). `window.DEV` holds the state
and the view.
