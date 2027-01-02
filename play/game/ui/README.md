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
- The twelve laws of the land have a symbol each, named `law-<kind of land>` (`Kit.icon('law-ice-road')`): icicles, three shields, a war
  axe, a low sun, scales, a pick, a closed eye, a boat, a milestone, a helm, a wayside cross, two stones with the lintel slipped.
  `Kit.lawPaths[kind]` holds the same drawings as plain paths on a field of 16, for the map, which draws them on its canvas.
- `Kit.kind(name, cls)`: the sign of a kind of place or service (healer, rest, trader, smith, trainer, shrine, fight, elite, lord, cache,
  event, door, village, town, city, bridge, ford, ferry, pass, board, camp), in the tone the map gives that kind. `Kit.kinds` is the one
  table of these signs: the map draws from it, and the run screens set the sign beside the label of a service (“A healer”), into the
  tile of a row that shows nobody, beside each kind a line counts (“1 enemy and 1 cache”), and beside the name of a service in the map's
  panel. A new kind gets its sign there, and nowhere else.
- Rule words in the rules lines of the run screens (what a service holds, the text of an offer, the hint of an option, the rules of the
  camp) stand bold behind their symbol as on a card, once in a line: Health, Wounds, Nerve, Guard, Effort, coin, follower, gear, card,
  Favour, Burden (run-view.js, `KEYS` and `LINES`). A line of flavour is never marked.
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

**The box of a card** has two parts. Below the card (`.whole`) stand its kind, its rarity, and its flavour; beside it (`.side`) the explanations of its words, in as many columns as the screen has room for
(`columns`), first the word that is the card's own kind. A long explanation has a short form for this box: the fields `brief` and `foeBrief` in `data/glossary.js`. A new keyword whose text is longer than
two sentences needs a `brief`.

`Kit.tip.hide()` closes it; `Kit.tip.off = true` silences all of them (while something plays); `Kit.tip.wait` is the delay in ms;
`Kit.tip.use((spec, element) => html or null)` lets a page answer for specs of its own.

### Values, bars and parts

| Function | Gives |
| --- | --- |
| `Kit.val(icon, text, { label, tip, cls })` | A value with its symbol: `Kit.val('coin', 35)`. Explains itself if the icon is a glossary word |
| `Kit.bar(cur, max, { lose, hex, gain, mark, me })` | A bar. `lose`: a dark stretch about to go, `hex`: the part of it that Hex takes, purple, `gain`: what will be healed, light green. `mark`: a point on it. `me`: green |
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

The 200 pictures asked for last are kept in memory (`KEPT`, `forget()` in kit.js; `Kit.toning.kept` says how many there are). Older ones are let go and read again from the disk when they are needed: a long run shows many hundreds, and each costs one to five megabytes.

#### The place screen (place-view.js, place-view.css, signs.js)

A town, a village, a gate, and a lone service open as one sheet with a list on the left and the open thing beside it (`PlaceView.make(env)`; block THE PLACE in
`run-view.js`). Each row of the list has a large sign, one for each kind of place, and one short line; "In this town" stands apart from "Only today". The first
thing one would come for is open at once, and a click, the arrow keys, or a number opens another.
- **Where you can have nothing the row is dimmed and says why** (`lacking`, `.pl-row.none`): *You cannot pay*, *Nothing for you*, or *Taken*. It can still be opened. An offer you cannot pay is dimmed as well.
- What is a trade shows its offers at once, cards for sale first. **What is a unique meeting shows only its line**: its choices come with the click.
- **A painting is flavour here and never takes room from what is offered** (the designer's rule). Whoever it is stands in the top right corner of the open
  thing, as in every other window (`face()`, `Kit.scene`, below), its right edge in line with the offers; the scroll bar runs in the margin beside both. What is offered begins below at full width. The town's own painting stands behind its name, at the head of the left column, and runs out into the sheet (`.pl-soft.town`). Every person
  and every service, in a town or on the road, is drawn this one way.
- Everything lies in one of the two columns: at the end of the left one stand the facts about the town (new offers, the weekday, Favour), or what you just got, and the way out.
- **`signs.js`** draws the signs: gilt figures on dark enamel, for sizes from 40 pixels up. `Signs.html(kind, size)`. In a line of text the plain symbols of the kit stay (`Kit.icon`).
- Tidings are the first thing shown and lie behind the button at the foot. The drafts and the choices: `design/place/`.

#### The picture of a window (`Kit.scene`, `sceneFit` in run-view.js, section THE PICTURE OF A WINDOW in run-view.css)

One look for every window that shows somebody or somewhere (the designer's choice, 31 December). The picture is always at the top right, whatever the window is: an event, what came of it, a meeting,
a lead, a pursuer, the empty seat, a keeper, a stranger.
- **Somebody** (`enemy`, `hero`, `figure`, `follower`) stands whole in the golden frame (`.k-scene.who`): nothing is cut off, and nothing lies over it.
- **A place or an event** (`.k-scene.wide`) fills the corner, up to 700px wide, and runs out into the window at the left and at the foot. It may be cut there.
- `Kit.scene(of, key)` gives the markup, or nothing where nothing is painted. The window reads the height from `--sh` (a frame) and `--wh` (a place); the words and the offers keep clear of it by themselves.
- `sceneFit` lowers the picture by exactly what the window is too tall for the screen. Somebody stays in view down to 100px (84px over cards and gear). A place that would become a band lower than 200px lies beside the words only (`.flat`),
  and is left out only where even that is too much (`.none`).
- `windows.test.js` opens every event with its result and measures all of this at three sizes.

#### A stretch of the Gauntlet begins (gauntlet-view.js, `startSheet`)

The window belongs to the land: its painting in the corner, its name, what is particular about the stretch. The lord at the far end stands at the foot with a small picture and the words *Waits at the end*.
Only the window of the next fight (`.gfight`) has a large framed enemy at the left: the two must never look alike, or a new player takes the lord for the next fight (the designer, 31 December).

#### One painting for a whole run (`Kit.lookAt`)

Where several paintings of one thing exist, `Kit.lookAt(S)` tells the kit which run is on the table, and every picture is chosen by the run's fixed mark (`S.map.run`, `S.g.seed`), never by `S.seed`, which
changes with every roll of the dice. So the enemy announced is the enemy fought. `looks.test.js` guards it.

#### A card in the hand must be chosen (fight-view.js, `askHtml`)

While the rules wait for a card of the hand (discard it, upgrade it, put it back ...), the rest of the table goes dark (`.gv-hush`), the cards that may be chosen are lit, and a bar in the middle says what to
choose and holds the button (`.gv-ask`, also Space). A chosen card stands higher and says what happens to it.

#### What happens on the road: a window in the middle (run-view.js, `modal`)

An event on the map, and what comes of a choice, open in the middle of the screen over a darkened map, so that it is plain that something waits for an answer. Only the page of the Ordeal stands beside
the map (`.rv.onmap.beside`), because it asks for nothing.

- From the top: where it happens, the title, two or three sentences; the picture at the right; the choices side by side. What came of the choice opens where the event stood: the same upper edge, the same width,
  the same picture (`.after`, `ui.evat`).
- A requirement stands once, as its badge: the line `Needs …` of the hint is left out.
- A won fight with its spoils, the end of a lord, doors, and everything in the Gauntlet keep their sheet.
- The menu names the works our borrowed lines are from: **Whose words these are** (`worksSheet`, from `DATA.works`, which `data/build.js` fills from the lines in use).

#### Pictures of places, people and screens (run-view.js)

A painted picture is shown where one exists (`Kit.final(name, key)`), and nothing is put in its place where none does: no empty box, and
no room kept.

- A place, in the map's side panel under the name of the site and at the head of the sheet of a town or service: the first that is painted
  of `site/<name of the place>` (a place that is one of a kind: `site/ormbrook`, the name without a leading “the”, in small letters, every
  other sign a hyphen), `site/<kind>-<family of land>` (`site/healer-holy`), `site/<kind>` (`site/healer`), and for a site whose kind is
  not known, an event, or a site that was emptied, the country alone: `place/<kind of land>`. The key is the site's id, so a place keeps
  its picture where there are several. The list of these pictures is written by `art/studio/data/make-assets.js`.
- A person, on the sheet of an event (`who`), of a service, on a door and in the row of a service in a town: `figure/<id>` in the Plate
  frame (`Kit.plate('figure', id)`), the placeholder figure otherwise.
- Where a painting of a person or a beast is cut to a smaller field, its figure stays in view (`aim` and `hold` in `kit.js`): `GRAVITAS_FOCUS`
  (`data/focus.js`, made by `art/studio/figures/make.js`) says for each painting where its figure stands. A figure that fits stands in the middle of the
  field, of one that does not the head and the upper part are shown. A picture without a mark is cut as before, a little above the middle.
- An Ally's card shows who fights for you: its painting is moved up until the figure stands above the words (`.fig` in `kit.css`, in every edition).
- A full screen lies before its picture, toned and darkened as the ground of a fight: `screen/title` (the title, and the wait for the
  map), `screen/heroes` (the choice of a character), `screen/death` (the end of a run), `screen/victory` (behind the sheets that follow a
  lord's fall). Where `screen/title` is painted the game opens with the title alone (the name, “Take the road”), and the choice of a
  character follows; without it the game opens with the choice.
- The choice of a character: the characters as small tiles on the left, the painting of the one chosen in the middle (upright, two to
  three, two thirds of the height of the window), and on the right what one compares, with the same places for the same things for every
  character. A click on a tile chooses, and so do the left and right arrows.
- The character's own name: on the choice screen the heading is `<name> the Sergeant`, and the name in it is a field as wide as its
  text. A fitting name is suggested (`heroes[id].names`, from `design/world/character-names.json`), *Another name* gives another, the
  player may write their own (letters, spaces, hyphens, apostrophes; 16 signs), and an empty field is no name. `Run.newRun(seed, hero,
  { given })` keeps it as `me.given`, with `me.what` (“The Sergeant”) and `me.name` (“Varo the Sergeant”). Where room is short (the
  strip, the side panel) the name stands large and what the character is small after it; the fight shows the name alone.

### Fitting a screen

`Kit.fit(box, { w, h, minW, minH })` returns `{ w, h, z }`: the size to lay out in and the scale to draw at. A box larger than the design
gives the screen the room; from one and a half times the design it is drawn larger in half steps; a smaller box shrinks the whole screen.
Give the result to `Kit.scaled(root, fit)`, which sets the width, the height, and the scale of the screen's root (below). `Kit.zoom` is the last scale.

### Drawing the screen at another size (`K.fit`, `K.scaled`)

A screen is laid out at its design size and drawn larger or smaller to fill the window. `K.fit` says the size and the factor, and **`K.scaled(element, fit)` applies them: use it for every root, never
`transform: scale()` by hand.** It sets the CSS property `zoom`, where the browser has it. With `transform`, Firefox first rounds a thin line to whole pixels of the screen and then shrinks the finished picture: at a
Windows scaling of 125% a golden border lost a side here and there, mostly the right one. With `zoom` every line is rounded at the size it is really drawn. `zoom` does not change what
`getBoundingClientRect` says in pixels of the window, so what is measured is still divided by the factor.

## FightView

```js
Fight.begin(S, foeId, level, terms);
const view = FightView.mount(element, S, {
  onEnd: how => { /* 'slain', 'broke', 'yield', 'dead', 'left': the engine's S.fight.done */ },
  art: (kind, id) => address or null,      // as for Kit.config
  you: { name, fig },                      // your name and figure id
  place: { name, art, src, w, h, dusk },   // the place and its background picture: a picture id for art('place', id), or an address
  terms: { name, rule },                   // a condition on this fight in words; without it the screen words S.fight.terms itself
  law: () => Run.lawNow(S),                // the law of the land in this fight (see below); left out, the screen asks the run itself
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

- **The head of the fight** is one bar across the screen, made like the tray at its foot (`.gv-top.lawtop`): the round and the land at the left, the law of the land in the middle, the
  buttons at the right. The law needs no hovering: its sign (`Kit.icon('law-<kind>')`), its name above one line on what it does in this fight (`lawFight` in `data/places.js`), and at
  its right the count it keeps with what the count means (Wake and its next step, the level of the mine, the round of three against the Revenant Knight, the Guard brought in on the old
  road, the Health paid on the pilgrim road). In the fight against the lord of the land the lord's clause (`twistFight`) makes a second row, names and rules in columns (`.gv-law.n2`).
  Where the clause changes the law itself (the ice road, the standing stones, the fallen hall) only the clause stands there. A law that does nothing in the fight shows nothing; the bar
  stays. The data is `Run.lawNow(S)`: `{ icon, name, land, fight, lord, tally: [{ label, n, of, note }], keys, boss }`. A fight that the run did not open (no `S.ctx`, as on the trial
  page) shows no law unless `o.law` gives one. The bar is 50 high, 42 in a low window (`.tight`), and never reaches the words over the enemy's cards. It carries the class `lawtop` (not
  `law`, which is the kit's framed block). A long law stands a little left of the middle rather than losing a word.
- Under "Answered in kind" each attack card in your hand carries the Health it costs you (a red plate with a heart on its upper edge):
  the top bar gets the class `pen1` to `pen3` from `terms.penance`, and fight-view.css draws the plate on `.card.t-attack`.
- **The terms of this fight** stand in the head bar too, beside the law (`termsHtml`): a condition of the site ("The chosen ground"), or terms that no land has set. The terms the law has set
  (`lawNow().keys`) are left out. `fitTop` sets a full bar closer in four steps (`f1` to `f4`) before a word would be cut. No block stands beside your figure any more.
- **What the round brings besides damage** (`effects`, `.fxs`) stands on small plates beside the enemy's Guard: sign, number, one word (`+3 Rage`). What concerns you stands left of it, what concerns the
  enemy right, and the pointer on a plate says the whole sentence (`fxTip`). What the numbers in the middle already show (your Guard blocks it, the Health you lose) is not said again. `fitFx` keeps the
  plates off the Effort row and the piles.
- **One upper line** (`rowTop` in `layout`): both paintings, the plates of your Rite and Ally, and the enemy's cards begin at the same height. `plates.test.js` measures it, and that nothing covers anything.
- The forecast (what the round would cost you) is shown in full where it stays clear of the hand. Otherwise the coming rounds become
  one underlined line that opens the list, and after that the words say only what the numbers do not.
- A name longer than its place is set smaller.
- **The enemy's row always fits, and no card lies on another** (`foeRow`, constants in `ROW`). The row may use all the ground from your picture (or the
  plates of your Rite and Ally) to the enemy's picture. It leaves the middle first. Only then are cards drawn smaller: those of next round before those of
  this one, and their columns narrower. Room beside the enemy's picture is kept free for what it says, as long as that costs the cards next to nothing.
- A voice line always stands in a box beside the speaker's picture (`voiceBox`): in the first free spot from the picture's head down, never above the
  picture or across it. In a round without a free spot it lies on the enemy's pile or on the small cards of next round. It goes by itself after 4 to 8.5
  seconds, longer for longer lines (`SAY`), and does not come back. While the pointer is on it, it stays (`held`), so that its source can be read.

**Voice lines.** The rules choose what is said (`S.fight.voice.now`, see `fight.js` and `design/cards/voices.js`); the screen only shows it:
speech in quotation marks, a described sound or moment in italics (a boss's `turnLine` comes this way; the older box for it lay outside
the window and is retired). The box takes no clicks, is hidden while an action plays out, and goes after a few
seconds, or with the player's next action or the next line. Over the sheet that ends the fight it lies above the veil so that the last word can be read. `FightView.voices.on` says whether lines are shown and `FightView.voices.set(true | false)` changes it (kept in the
browser under `gravitas.voices`); the game's menu has the switch.

<!-- EXPANSION 3V begin -->
**A line that is heard** (`voices.js`, `window.GameVoice`). A line is spoken when it appears, if the Studio's list `sound/voices/manifest.js` has a recording of it;
everything else is only read. The recording is found by who speaks and by the mark of the text, so a changed text is silent until it is recorded anew. One voice at
a time: a newer line waits up to 2.5 seconds for the older one; if that is not enough, a line that opens or ends a fight, or is said near death, takes the word, and any other is only read. The box
follows the voice: it stands while its line is spoken, also when the fight has gone on. A line that has left the screen may finish. Recordings are played by the browser's own
player and not by `sound.js`, because a page opened from a folder may play a file and may not read it.

**Music** (`music.js`, `window.GameMusic`). `sound.js` tells it where the player is (`look`: title, road, fight, great, gauntlet, death) and how loud it may be. A piece is
played to its end; in its last eight seconds it goes softly down while the next one comes up, so the music neither pauses nor stops short (`LAP`). Where a file has silence
before or after the music, `ENDS` says so (made by `data/music-ends.py`; run it after a piece has been added). Off, skip, and a window out of sight let it go softly too. On the road neither a town nor an event nor an ordinary fight changes it; a great fight (a lord, a pursuer) and the end of a run do,
with a slow change from one to the other. The files are played by an audio element, so that a page opened from a folder can play them too.

**Playing now** (`playing.js`, `window.GamePlaying`), below the levels: the piece of music and the ambience that are heard, with composer and time, and three buttons: skip,
mark for review, flag for removal. What is flagged is not heard again in this sitting. The marks are sent to the Studio (`POST /api/sound/mark`, from version 0.8.0 on);
without it the two buttons are grey and say why.

**Sound levels** (`sound.js`, `panel`): All, Effects, Ambience, Music, Voices, always in this order; a kind without a recording is greyed and says "none yet". The panel opens with S, with
the button in the corner, and from the menu, also in a fight, where the fight hears no keys meanwhile. While a voice is heard, ambience and music keep their level.

**A line outside of a fight** (run-view.js, the block EXPANSION 3V; `voice-road.css`; chosen by `../voice-road.js`). One line in one fixed place, without a box: in the panel at the
right, beside your character's picture, where the word "Schools" stands otherwise, and on the map under the strip with your name. It lies over no picture and no number, takes no clicks,
and goes after you have moved on twice; what is said about a place goes as soon as you leave it. **A line must fit the moment** (the designer, 1 January): the war is spoken of only where it is fought, hunger only where people
starve, and a remark about the place you came to waits while a window asks something of you (the Ordeal's too), and is said when it is closed. A line that stands in a run when it is loaded is read, and not spoken again. A follower never speaks in your character's place: beside a sheet the line is a
speech bubble to the left of the panel (`.rv-bub`) whose tip points at the follower's tile (`.fslot.speaks`, lit). It lies over as few buttons as it can, and goes after 9 seconds (not while the pointer is on it, nor while it is being spoken). On the map,
where no follower is shown, the follower's picture and name stand before the line (`.rv-strip > .rv-line.fol`). A line has room for 66 letters. On the screen where you choose a character, one line stands after
that character's description. The switch "Voice lines" in the menu covers all of them.
<!-- EXPANSION 3V end -->

**What a round would do to a Health bar** (`K.bar`'s `lose`, `hex`, `gain`; the designer, 1 January). Three parts stand on the bar, each in its full length, none taken off another: light green for what would be
healed, purple for what Hex would take, dark red for every other loss. The bar's own colour and the green together end at the Health that is left after the round; what is lost stands beyond that. Beside the number stands the
same in words: "6 + (the sign of Hex) 17 to lose", "6 to gain", and where the bar is short only the numbers. Attacks take their part of a short bar first, and Hex what is left, as in the round itself. Both sides read
`Fight.forecast(S)`: it is `preview`, and where you would die in the round it counts on to the round's end as if you stood (`whatIf`), because Hex is taken after the attacks; `end` still says "dead". Yours are `lost`, `meHex`, `meHeal` (`taken` is the
one less the other) and `meWhy` (what takes your Health, by its cause); the enemy's come from `Fight.ahead(S)`. Where you cannot see the enemy's cards, only Hex is shown.
Every healing must be told (`say(S, 'heal', …)`), or neither the forecast nor the playing out of the round knows of it.
In the middle row, "you lose" is the whole loss. What of it comes from Hex stands on a purple plate of its own beside it, other causes (Bleed, Doom, the Claim) on one further plate; its box lists them all.

**The number on an enemy's card is what the card comes to.** An attack shows what it will deal by the forecast. Guard shows what the card gave, for it stands from the moment the card is laid down (`c.laid`, `c.gave`). A counted card (`['rage', 1]`) already
counts for the cards to its right in the same round; where you annul it, they lose what it gave them, on the card and in the enemy's Guard (`recount` in fight.js).

**A broken enemy** (`design/escape/ESCAPE.md`). No window opens. All of it stands where such things stand already:

- The mark on the enemy's Health bar stays, and the words under it change from "Breaks at N" to "Broken". Its explanation lists the three ends
  with what each brings (`breakTip`, `endRows`).
- Two plates come first among the enemy's plates (`flightMarks`). The first: *Broken: does all by half* in the round in which it breaks, *Gets
  away: 45%* from the next round on, with the parts of the chance on hover (`flightRows`, from `Fight.flight`), or *Last stand*. The second:
  *Trophy*, with the card itself on hover, or *No trophy* with the reason. Where the row has no room the short words stand.
- Halved numbers are shown as every other changed number is: in green on the card, in "The enemy deals", in "You lose", and on the plates of the
  round. On hover the reckoning has the line "Broken: half".
- Two actions stand at the right under *Steel yourself* (`brokenActs`): *Block the way* (key B; only while the enemy can get away) and *Let the enemy
  go*, with what it brings written on the button and in full on hover. The buttons then stand closer together (`.gv-acts.low`).
- The explanation of the trophy never covers a character's picture: `clear` in a `data-tip` names what must stay free.

The stage is a dark one. A background picture that is bright is brought down to dusk, each part by how bright the picture is around it:
a dark picture stays as it is and keeps its lights. `place.dusk: false` leaves a picture untouched.

The card an enemy plays next round stands apart at the far end of the row, smaller, under the heading "Next round": every Wind-up has one,
and so has a card that prepares itself again (a Wind-up whose `wind` is its own id, and a card that **Stays**). What ends such a card has one
place for all of them, under that card: a meter and one plain sentence (`spoilHtml`), for a Spoil number ("Deal 8 damage this round and this
card is not played. 0 of 8.") and for a card that Stays ("Play 3 attack cards this round and ... 1 of 3."). Where reaching the number also
cancels what the card does this round, the sentence says so; it reads that from the card's effects, not from its name. Nothing is placed
between an enemy's card and the sum of the round. The tag on a card's top edge reads Wind-up, Stays (the keyword alone), or
"Falters 11 · 6 taken"; a card that was ended reads Spoiled, or Stopped for a card that Stays.

The words of a card: a text of several mechanics that does not stand as lines of single sentences is set in blocks with a gap between them,
one mechanic each (`blocksOf` and `cardWords` in `kit.js`, the class `blk`). A new block begins at a sentence that begins with a keyword, and
at a sentence that does not refer back to the one before ("Then ...", "If not, ...", "... instead", "This attack ..." refer back). Where a
card's text keeps a mechanic apart from its explanation, change the order of the sentences in the card's source.

<!-- WOLFSKIN begin -->
**Your form** (The Wolfskin; the rules are the block WOLFSKIN in `fight.js`, and `Fight.formOf(S)` is what the page draws; the block WOLFSKIN in `fight-view.js` and in `fight-view.css`).
Whoever has a two-sided card in the deck has one more plate beside the character, `.gv-form`: the form, the Claim, what coming back would cost now, and the button “Change: 2 Effort” (`data-do="change"`,
key W). Hovering the button or a card that changes you shows on the Health bar what the Claim would take (`Fight.previewChange`). When you change, the two-sided cards in the hand turn over once
(`turnOver`, the entry `turn` in `anims.js`), and the character shows `hero/<id>-wolf` where that picture is painted.
A card with two sides carries a small half disc in its type line (`.c-two`); `makes()` in `kit.js` puts its other side beside it on hovering, with the numbers of the form that shows that side. A wolf
side that is not painted yet shows the painting of its human side.
<!-- WOLFSKIN end -->

<!-- EXPANSION 5c begin -->
**The bones** (The Bones; the rules are the block EXPANSION 5c in `fight.js`, and `Fight.bonesOf(S)` is what the page draws; the block EXPANSION 5c in `fight-view.js`).
Whoever throws has a row of bones to the right of the Effort, on the same line: a small label (“Venus” or “Dogs”), the bones, the sum where a card in the hand asks for it, the count of To Ninety-Nine
(“61 / 99”), and the last stake. The drawing is in `bones-view.js` and nowhere else: `BonesView.html(o)` draws the row from one plain object, `BonesView.size(o)` says how large it will be, `BonesView.dice(list)`
draws a few small bones inside a button, and `BonesView.move(row, event, rect)` plays one event on the bones that lie there. To give the bones another look, replace these four; the rest asks for nothing else.

    html({ bones: [{ id, n, sides, spent, lit, can, sel, keep, split, temp }], name: 'Venus' | 'Dogs' | '', sum, count, of, stake, choose, tips })

`lit`: the card under the pointer would use it. `can`: it may be clicked now. `sel`: it is chosen. Up to 8 bones lie there (`BonesView.MOST`); from six on they stand closer, and the Effort moves to the left.
A bone you click outside of a question opens its small box: turn it, or spend it for Guard (once a round), and with A Steady Hand lay it as you like. While a card asks, its bones are the buttons: `one` answers
at once, `any` marks them and the button answers (Space), `side` is asked at the bone it is about, `throw` shows both throws. Number keys choose, Esc takes back. Hovering an answer shows it on both bars.
The entry `bones` in `anims.js` switches the movement of a throw and a turn off.
<!-- EXPANSION 5c end -->
<!-- EXPANSION 5b begin -->
**The Kettle** (The Alembic; the rules are the block EXPANSION 5b in `fight.js`, and `Fight.kettleOf(S)` is what the page knows). The plate is drawn in `ui/kettle-view.js` and styled in `ui/kettle-view.css`, and nowhere else:
`KettleView.kettleHtml(o)` makes the plate from one plain object (its fields stand at the head of the file), `KettleView.kettleSize(W, alone)` says how wide it is. The block EXPANSION 5b in `fight-view.js` makes that object (`kettleView`), puts the
plate into the column of the plates, and listens to it: the button `data-do="pour"` and the key P pour. Alone in the column the plate is narrow; beside a form, a Rite, an Ally or a companion with cards it carries the class `lying` and lies down.
While a round plays, the plate shows what each event says is in the Kettle (`V.kettle`). The pointer on the button, or on a card that pours, shows on the enemy's Health bar what the Pour takes, and on your own what it would save you at the end of
the round (`Fight.previewPour`). A question about ingredients shows a large button for each with its sign and what it counts for now; the keys 1, 2, 3 choose. The Kettle of an enemy who brews is a mark under that enemy. What is in the Flask stands
on the last sheet of a fight and, between fights, under your Nerve (`flaskRow` in `run-view.js`).
<!-- EXPANSION 5b end -->

**A Rite and an Ally on your side** (The Stone Rite; the rules are the block "RITES AND ALLIES" in `fight.js`, and `Fight.field(S)` is what
the screen reads). Each has a plate of its own in a column right of your figure, from the top line of the enemy's cards down to above the
round's sum (`.gv-plates`; the enemy's row gives way to the right, as it does for a long row). The plate of a Rite reads without a pointer: its name, stones for the rounds it has counted with "Ripe in 2 rounds" or RIPE, what it does each round, what releasing it does now, what
it will do when Ripe, one line that says what this round does to it (stands and counts, is Ripe when the round ends, or **breaks**: that line
is red and comes from the forecast, `Fight.preview(S).field`), and the Release control. The control is a button, not a card: a click or the
key `R`; it is gold when the Rite is Ripe, plain when it can be released early, and dimmed with the reason under it when the Rite is not Ripe
and the enemy attacks this round. Hovering over it shows on the enemy's bar what releasing would do. The plate of an Ally has its name, its
Health as a number and a bar with what this round takes from it ("−2", "falls"), and what it does each round. When the Rite would break, the
round's sum also carries the chip "Your Rite breaks"; the Guard that a Rite or an Ally gives when the round ends stands on your Guard token
as "+4", as the Guard of a Stance does, so that the row adds up. Both plates carry the card's painting as large as the room allows (`fieldPics`): an Ally alone over the
whole width of its plate, else small beside its words; a Rite beside its name and rows. The picture is the first thing to go where the room is short, and there is none
where the card is not painted yet. When what your Guard leaves falls on your Ally, the round's sum says "Your Ally takes the rest". Where the column is short, the plates are set closer (`tight`), then lose
their last lines (`tiny`), and the law of the place, if it would stand in their way, is set in its short form.
On the enemy's side nothing new is placed: an enemy's Ally is a card that Stays, with its Health on the card's tag ("Ally · 6 / 8") and no
second card under "Next round"; an enemy's Rite is a card that Stays, with "Ripe in 2 rounds" on its tag, and in its last round the
card it turns into stands under "Next round" with the usual meter ("0 of 12 damage stops it"; the pointer on it says the rest: this card is then not
played).

## The trial page

`dev-fight.html` picks an enemy, a level, a deck, a law and a place, and runs fights in a loop. In the address: `foe`, `lvl`, `deck`,
`terms`, `place`, `seed`, `body`, `fast=1`, `go=1` (start at once), `gallery=1` (every card and part of the kit on one page). `window.DEV` holds the state
and the view.

Also in the address of the trial page: `hero` (the character: `hero=boundswalker`), `add` (cards added to the deck: `add=lo_high,lo_low*2`), `hand`
(cards of the deck that are drawn first), `first` (the cards the enemy shows first), `fhand` and `mind` (the cards the enemy has at hand, and how it
chooses), `met=1`, `lay`. The top of the page's source lists every key. The page lists every character and every enemy of the game, so a new one
needs nothing done here.

**A fight to try on the game page.** The trial page is not part of the packed game. The game page itself takes a fight by its address:
`index.html?try=<enemy id>&hero=<character id>&lvl=<0 to 9>&add=<card ids>` puts a new character straight into a fight with that enemy. Nothing
of it is saved, and the run kept on the device is left as it is. After the fight the character stands on a map of its own.

The first playtest of Stance, Falters and Stays (`play/game/EFFECTS.md`), the Bounds-Walker with 5 more cards of The Fencing Loft:

- `?try=thresher&hero=boundswalker&lvl=1&add=lo_high,lo_low,lo_plough,lo_recover,lo_door` (Falters: Full Swing in every round with an even number)
- `?try=charcoal-burner&hero=boundswalker&lvl=1&add=lo_high,lo_low,lo_plough,lo_recover,lo_door` (Stays until 2 attack cards)
- `?try=siege-wright&hero=boundswalker&lvl=2&add=lo_high,lo_low,lo_plough,lo_recover,lo_door` (Stays until 3 attack cards, and Falters)
- `?try=wulfrun&hero=boundswalker&lvl=3&add=lo_high,lo_low,lo_plough,lo_recover,lo_door` (Falters, and Stays until 2 Guard cards)

On the trial page the same fights are `dev-fight.html?foe=thresher&hero=boundswalker&lvl=1&add=…&go=1`.

## The second company on the screens (run-view.js, map-view.js)

- **Seven slots.** With The Pack Mule there is a seventh slot, “Mule”. The panel and the character sheet list the slots that are there (`Run.slotsOf`); on the sheet seven slots are drawn a little smaller so that they stay in one row (`.cinv.seven`).
- **What a new piece does to the old ones.** The line under a piece on offer and in its hover text comes from `Run.swapOf`: “It replaces X”, or, with a Mule, “X goes to the Mule, and Y is left behind”.
- **A note of the run under a hover text.** A follower with you and a piece you carry show one line on where they stand: fights until the wage, places entered, upgrades done (`Run.company.note`).
- **A price that is not the usual one** is struck through with the usual price beside it, as favour does it; its hover text names each thing that moves it.
- **A follower who left** stands in the list of what happened with the mark “Left you”.
- **Days of a way.** The map panel and the map show the days a way takes this character (`mapView.days = e => Run.daysOf(S, e)`), so a mount or a guide is seen before the way is chosen.
- **A service with six offers** draws its rows closer (`.rv-sheet.shop:has(.offers > .offer:nth-child(6))`), so the sheet fits a 1920x1080 window; at 1600x900 it scrolls, as a service with five offers and a choice of cards already did.

## One sheet after a fight (run-view.js, the sheet `result`; run-view.css, `.joined`)

What a win brings stands on one sheet: coin and the rest at the top, then the cards to choose from, then the gear. Both choices are made there, in any order, and the last answer closes the sheet.

- `Run.choices(S)` gives the choices that wait behind the result (at most one of cards without a price and one of gear). `Run.answer(S, q, j)` takes the j-th thing of the q-th choice, or none of it with `null`.
  What was taken is listed at the top at once.
- A choice with a price, more than 5 cards, or more than 3 pieces of gear keeps its own sheet.
- It must fit without scrolling at 1366x768 (`sheets.test.js` measures it at 1534x862 and 1366x768).
- What the result says in sentences stands beside its tiles (`came()`, `.rv-came`), in two columns where there are more than a few, and the head never gives up height (`flex: none`), so that no sentence runs into the spoils.
- Cards and gear stand one above the other. Where the window is too low for that, they stand side by side (`.abreast`), and only then a little smaller (`joinFit`): the first step that holds everything is taken.

## The Gauntlet's own sheets (gauntlet-view.js, gauntlet-view.css)

- **Two enemies side by side** (`waysSheet`, and `startSheet` with two lords; `.gtwo`, `.gway`): the picture, the level, the name, the condition, what a win pays, and one button for each. A job stands under both. No key chooses for you
  on a sheet with two buttons.
- **The stake** (`stakeBox`; `.graise`): the hardship in red and the prize in green, side by side under what the fight pays, with four marks for the stakes won in a row. "Fight as it is" is the quiet button.
- **Three sets and three piles** (`draftSheet`; `.gdraft`): what the fight brought stands in one line at the top, the cards under it, a trophy as a last column beside them. One sheet for all of it, and its height stays the same: what you took is marked "In your deck" where it lay, the rest
  is dimmed, and the sheet closes with the last choice (`S.modal.took` keeps what is needed to draw it). Under the mouse a card of a set is a quarter larger. After a pile of unseen cards the card is shown before the road goes on (`ui.gheld`).
- `run-view.js` draws the result of every other fight (`.joined`). `modal()` here takes over only where the sheet holds sets or piles.
- The strip names the shape of the stretch beside its number, with its rule on hover. A short rest is a smaller, dashed mark; a choice of two enemies is a double mark.
- **What is new in a stretch** (`x4e-view.js`, `x4e-view.css`; `GauntletNew.lay(v, H)`, called from `gauntlet-view.js` as `N4`). A decision is one sheet with its choices side by side (`turn`; `.gturn`, `.g4c`): sign and name, one effect a line with green or red at its left, the cards or the coin, one button each.
  A toll sets them one under the other (`.g4way`). How you begin and where you stand are columns on the sheet of the fight itself (`picks`). What you take from the dead, a name, and the dear card stand under the result of the fight in the place of the draft (`part`), the six cards on the table too (`.g4table`,
  with what each does in the lord's hand under it). Their height stays the same after a click. The rule of a stretch stands beside its number in the strip, on the first sheet, and on the sheet of each fight; the names they call you are signs in the strip.

- **The people of the road** (`x6a-view.js`, `x6a-view.css`; `X6AView.lay(v)`, `.modal`, `.band`, `.today`, `.ways`, called from `gauntlet-view.js` as `V6A`). Every meeting is the sheet of an event (`modal`), with the person whole at the right and the place in the window where there is no person.
  Two strangers on one sheet stand side by side, each over their own offer (`.gpair.g6two`). A market says its day in one line under its name (`today`); a day with an offer, or a stranger, is a band above the stands (`band`), with the offer as a button. The ways around a pursuer are buttons on the sheet of the fight (`ways`).
  In a run of the Gauntlet the words of gear, followers, and traits are read through `KIT` (`lay` puts a getter on them), so every place that shows them says what they do here.

- **The market and everybody who sells** (`marketSheet`, `marketFit`, `brief` in `gauntlet-view.js`; `.gmk` in `gauntlet-view.css`): a sheet has up to five stands with cards, gear, followers, and deeds, and
  nothing may be left out to make room. So there is a list of layouts from roomy to tight (`M4`: one stand with cards, several, or none), and `marketFit` takes the first in which the sheet does not
  have to scroll, or the one that scrolls least. An offer is one row: sign, name, what it does, price, button. The buttons of neighbours stand on one line, because the text above them takes the room that is left over.
- **The strip at the top gives way**: its signs shrink from 36 to 21 pixels, and the name of the stretch goes on two lines, before anything lies over anything else.

### The choice of a character (pairs-view.js, pairs-view.css; the Journey's own choice stays in run-view.js)

`pairs-view.js` draws the Gauntlet's choice: the schools to choose two of at the left, the painting in the middle, and at the right name, line, quote, Health and coin, schools, attributes, the first cards as coloured
chips, **Always begins with** (`H.always`) and **Choose one more** (`H.items`, three to five). A school that does not go with the chosen one is dimmed and says why on hover. `data-do`: `school:<id>`, `item:<id>`,
`anybody` (chance), `allopen` / `allshut` (the window with every character), `alls:<school>`, `allf:<other|fresh>`, `begin`.

### Markets (stands-view.js, stands-view.css)

A market is a list of its people at the left and one of them open at the right. Each row shows the large sign of the trade, the name, and one small plate for each offer with its kind and price; an offer you cannot have
is dimmed, and a person with nothing for you is grey and says so (*You cannot pay*, *Nothing for you*, *Nothing left*, *Gone*). The stranger, a day with offers, and a place you hear of stand below under *Here today*.
`data-do`: `stand:<key>` opens, `buy:<offer>` takes. Nothing scrolls at 1534x862, 1534x740, and 1366x657 (measured on 33 stored markets).

## The law of the land on the map screens (map-view.js, run-view.js)

- **On the map.** The symbol of its law stands before the name of every land (map-view.js, the block "the laws of the lands", which lies
  over `letter()` and `names()`). "Laws" beside "Realms" (key L, `view.laws(on)`, `view.lawMode`) marks every land the player knows of
  with the symbol of its law in a disc, also far out where no land is named, and lists the laws at the right: symbol, name, kind of
  land, one line. The list shows the law you stand under, and in a window under 1000 high it is set closer so that all twelve stand in it
  without scrolling (the scale of a day's journey gives way to it). Laws and Realms are not on at the same time. The words come from
  `o.lawWords` or `view.lawWords` (`{ kind: { name, lawName, lawShort } }`), else from `Run.D.places`.
- **On a way.** In the panel's list of ways, a way into a land under another law carries that law's symbol and "Law changes: <name>".
- **On arrival.** When the land you enter has another law than the land you left, the block of the law in the panel is framed in gold and
  says "A different law holds here", and the law in the strip is set in gold, for as long as you stand at the site where you entered
  (run-view.js, `lawFresh`). No sheet opens.
- **Counts.** The block of the law in the panel holds what the law counts (`Run.lawNow(S).tally`): Wake with what it does now and when
  the next step comes, the Health the Revenant Knight has left as a bar and the fights so far, the deepest level of the mine, the price
  to skip the next fight in a market town, the Guard and the piles kept on the old road, the cards paid as fares.
- **Where you stand.** The strip has one block for it: "You stand in", the land, its law with its symbol (the whole law opens from it),
  and the realm with its colour, its ruler, and your Favour. Side by side where the strip has room beside the panel; one under the other
  (land, law, realm and Favour; the ruler opens from the name of the realm) where it has not. The map's own "You stand in" box
  (`.mv-where`, map-roads.js) is not shown in the game (`.rv-map .mv-where` in run-view.css); the crossing of a border is still said
  for a moment in the middle of the map.


## The living land on the screens (living-view.js, living-view.css)

The rules are in `../troubles.js`, the numbers and words in `../data/troubles.js`, and `../MAP.md` ("The living land") says what they do. `living-view.js` draws all of it. `run-view.js` and `map-view.js` call into it from one marked block each; nothing here opens a sheet of its own.

- **One symbol for each kind of trouble**, wherever it is named: a banner (war), a bell (fever), a sickle (failed harvest), a pavilion (fair). They are icons of the Kit (`t-war`, `t-fever`, `t-harvest`, `t-fair`; also `t-word` for tidings, `t-gate` for a shut gate, `t-site` for news of a site), drawn filled, in the colour of their kind (`--t-war`, `--t-fever`, `--t-dearth`, `--t-good`).
- **Tidings on a sheet** (`LivingView.sheet`). A town, a village and an inn that stands alone carry one block, “Tidings heard here”, above their services: at most 4 lines (`Run.Troubles.lines`), the new and the near first, each with how far and how old. A rumour stands in italics and names no place. What comes next is not on the sheet: it is in the hover text of the line and in the ledger.
- **The Journal** (`LivingView.journal`; the leaf Tidings of the ledger has taken its place, see below) has a section “Tidings” above “Favour”: every tiding, marked Rumour, Report or Seen, with where and on what day it was learned, and for a report or a sighting what comes next with its numbers.
- **A shut town** is a sheet of the usual kind (“What happened”) with the symbol of its trouble over the title. So is a town in ruins and a village left empty.
- **The panel of the map** (`LivingView.describe`) adds one note for each trouble the player knows of in the land of the chosen site: its stage, what it does there, and what comes next. A land known to be one grade harder shows that grade, and “usually …” under it (`mapView.landNow`).
- **Ink on the map** (`LivingView.ink`, called by the map after its own overlay as `view.ink(env)`): for every trouble known by report or by sight, a ring at each place it holds (spiked: a siege · dotted outer ring: a gate shut · dashed: fever, a fair · a cross: in ruins or empty · a banner: taken), a dashed road with an arrow for a host on the march, and one label with the symbol, the stage and how old the word is. Far out the label is the symbol alone. A rumour draws nothing.
- **The legend** gains the four symbols (`view.legendMore`).
- **A world laid over another.** When the player learns that folk have settled a site or that a land has changed hands, `Run.world(S)` is another object and the map is mounted again. `prepare()` in `map-view.js` takes what was prepared for the same ground, so this is quick when only sites changed; when a land changed hands the borders are prepared anew.

## Your hand in a trouble on the screens (deeds-view.js, deeds-view.css)

The rules are in `../deeds.js`, the words and numbers in `../data/deeds.js`. `deeds-view.js` draws all of it; `run-view.js` calls into it from one marked block (THE HAND). Every rectangle is the `.tshop` of a town's sheet, so the deeds stand among the services in the same form.

- **A deed** (`.tshop.dv`): the kind with the sign of its trouble, the name, one line of flavour, what it does one thing to a line, a box with the trouble **before and after** (`.dv-m`: the old value struck through, the new one green or red), the gate with a tick or a bar, the price, the button with its verb, and under a button that cannot be pressed the reason. Deeds stand before the services. With 7 rectangles or more a town has four to a row (`.kt.four`, 1240px wide).
- **A shut gate** keeps its sheet (“What happened”) and gains its deeds as rectangles; the button beneath says “Turn back”.
- **The outcome** is the usual result sheet with the sign of the deed over the title and the same box of before and after.
- **The market** is one rectangle in the town (what is for sale, what is paid for the loads you carry) and one sheet behind it: a column for each good, with its card, the price to buy, the price paid, and the best known prices elsewhere with their distance and age. A price carries its reasons in the hover.
- **Tidings** are bought and sold with two small buttons at the foot of the block of tidings.
- **Renown** stands beside coin, deck and Burdens on the strip, in the side panel, and on the character sheet (`.dv-four`), with the wreath as its sign. The hover (`renown()`) says what is told of you, what this place has heard, what that does, and what the next step up would do (`next`).
- **Ties and loads** have their own sections on the character sheet; the ties also stand in the Journal.
- **The map's panel** adds “What you could do there” for a town where a known trouble stands, and what a town paid for the loads you carry.
- New symbols (`DeedsView.SYM`): `renown`, `load`, `tie`, `ld-grain`, `ld-physic`, `ld-arms`.

## The ledger on the screens (ledger-view.js, ledger-view.css)

The rules are in `../ledger.js`; the design is `design/world/living/LEDGER.md`. `run-view.js` calls into it from one marked block (THE LEDGER).

- **Two sheets, one book.** The leaf Tidings is the Journal's own sheet (`ui.sheet = 'journal'`) in a new dress: the live map stands in the middle, held in
  the book by the margins of the plan mode and marked `.mv-booked`. The other five are `ui.sheet = 'ledger'` with `ui.leaf`. Actions: `leaf:<name>`, `ledger:shut`,
  `ledger:chronicle` (from the end of a run), `lgt:` a tiding, `lgr:` a realm, `lgp:` a person, `lgs:` a place, `lgv:whole|realm|land` the chart.
- **Every leaf** has the same head (title, tabs, the way out) and one alignment to a field. A list has its rows in `[data-row]`: Up and Down go through them.
  A day stands in a column of its own, the number in `--numf`; your own deeds are gold, a rumour is in italics.
- **The chart** is one canvas (`.lg-cv`). The two pictures of `img/chart/` are unpacked in idle time after a run is shown, so that the first opening is quick.
  Ground is drawn, cut to the lands you have been in (`maskOf`, soft at its edge), then the roads you know, your road, signs, names (none on another), and the frame.
- **Portraits:** `portrait(o)`. A person without a picture has the arms of the realm.

## People on the road and rivals on the screens (wanderers-view.js, wanderers-view.css)

The rules are in `../wanderers.js`; the design is `design/world/living/WANDERERS.md`. `run-view.js` calls into it from one marked block (THE ROAD).

- **A meeting** (`.wv-meet`): the picture at the right (`Kit.scene`); the kind with its sign, the name (its tip says what their round is), one line, what
  they say, and what can be seen of them (Health, how they stand to you, how long they stay, where they go). Below, at most four rectangles in the form of the deeds.
  "Walk on" is always there and always free, and Escape does the same.
- **A town** has a rectangle for each of at most two people who are here (`.wv-here`), with the signs of what can be done, and one small button to wait for somebody
  who is expected. The block of tidings has the part "On the road".
- **The map** (`ink`): a sign beside the place where somebody was when you last had word, paler with the days and gone after 18; the panel of a place says who, when,
  and where they were bound. Below the strip stand small signs (`.wv-chips`): who is here, who goes with you, a wager that is open.
- **Pictures:** `figure/road-<id>`, for a rival `enemy/r-<id>`; until one is painted, the picture that stands in (`look`), and then the drawn figure (`stand`).
- **Signs:** 18 for the kinds of people (`w-toll`, `w-relic`, …) and one for every rival (`w-rival`).

## How you travel, the leads, and who is after you on the screens (ways-view.js, ways-view.css)

The rules are in `../ways.js`; the design is `design/world/living/WAYS.md`. `run-view.js` calls into it from one marked block (THE WAYS).

- **The row of manners** (`.wy-how`) stands above the button that travels, in the panel of the chosen way: one sign for each manner that makes sense there, with its days. The march is lit. A
  click, or the key M, lights another; below stand its price (red) and its gain (green), one line each. Enter and a second click on the site travel as before. With somebody behind you
  the last line says how far behind they will then be.
- **Off the road:** a site that no way leads to, but that can be reached over the open country, has the row with this one sign, and a button of its own (Enter).
- **Who is after you** (`.wy-hunt`) has the frame of a meeting on the road: picture, what they are, your deed with its day, how they follow, and at most four rectangles. On the map a line in
  their colour runs along your own trail to where they are, with the days beside it; below the strip a small sign opens the sheet again.
- **A lead** (`.wy-lead`): whoever knows more stands in the frame at the right; the place itself runs into the window from the same corner (`Kit.scene`). What was told stands on the sheet
  where you heard it (`.wy-told`), with nothing to answer. On the map the sign of a lead stands beside whoever knows more, and later at the place itself, tied to its site by a dotted line.
- **Pictures:** `enemy/h-<id>`, `figure/lead-<id>`, `place/lead-<id>`; until one is painted, the picture that stands in (`look`, `stand`, `art`), and then the drawn figure.
- **Signs:** `m-march`, `m-forced`, `m-night`, `m-cart`, `m-off`; `g-narrow`, `g-holy`, `g-hold`, `g-cover`, `g-height`, `g-open` for the ground; `lead` and `hunter`.

## A land at peace, the empty seat, and what realms do on the screens (realms-view.js, realms-view.css)

The rules are in `../realms.js`; the design is `design/world/living/REALMS.md`. `run-view.js` calls into it from one marked block (THE REALMS), `map-view.js` for the sign of a land (`view.landMark`),
`ledger-view.js` for the page of a realm (`RealmsView.leaf`).

- **The empty seat** (`.rl-seat`) has the form of the end of a lead: the seat runs into the window from the top right corner. Three or four rectangles, each in the same three parts: *At once*,
  *From now on* (the whole rule on the pointer), *Ahead*, and below them how the strength of the realms moves. It cannot be closed. On a low screen (860 pixels) the head gives way.
- **Wardens** (`.rl-post`) stand at the left like a meeting on the road, with four rectangles, and *Turn back* (Escape).
- **A band** (`.rl-band`) on the sheet of a fight or of an answer says what it did for the land: so many of five, or the rule that holds from now on. There is no sheet of its own for it.
- **One measure** for peace, for strength, and nowhere else: lozenges, so many of so many (`marks`).
- **The panel** has a row for Strength, for Peace, for whoever holds the land by your answer, and for each act at the place you look at. Below the strip a sign says what holds where you stand.
- **On the map** the olive branch beside the name of a land says that it is at peace; a sign beside a site is an act you know of, with its coin or its last day. The whole continent shows lands only.
- **Signs:** `r-peace` (peace), `r-crown`, `r-rival`, `r-folk`, `r-wild` (who holds a land), `r-lord` (the seat), `r-bounty`, `r-post`, `r-raid`, `r-leave`, `r-price` (the acts).
- **Pictures:** `place/empty-seat`, `figure/wardens-<realm>`; until they are painted, the seat of that land and the soldier who stands in front.

## Rulers and lords who die without you on the screens (deaths-view.js, deaths-view.css)

The rules are in `../deaths.js`; the design is `design/world/living/DEATHS.md`. `run-view.js` calls into it from one marked block (THE DEATHS), `ledger-view.js` for the page of a realm (`DeathsView.leaf`). No sheet of its own.

- **A line** (`.dl-line`) on the sheet of each town of a realm whose ruler died: who, on which day, who rules now, and the sign of the rule with the rule on the pointer.
- **The pardon** is a tile among the others of a town (`pardon:buy`), left out where Favour is full.
- **On the map** a round sign with a small plate stands at the lower left of a capital or a seat. Under the strip a chip says that the lord of the land you stand in is dead.
- **Signs:** `d-crown` (a ruler is dead), `d-ill`, `d-lord` (a lord is dead), `d-knife` (not obeyed), and one for each of the seven rules: `d-books`, `d-letters`, `d-norope`, `d-plough`, `d-candle`, `d-seal`, `d-ships`.
- **Pictures:** `figure/heir-<id>`; until they are painted, the figure named by `stand` in `data/deaths.js`.

## Followers with work, and work in camp, on the screens (work-view.js, work-view.css)

The rules are in `../work.js`; the design is `design/world/living/WORK.md`. `run-view.js` calls into it from one marked block (THE WORK). Nothing of it opens by itself: both sheets are the page's own (`ui.sheet`
`send` and `held`), and opening them changes nothing in the run.

- **Send a follower** (`.wk`, key F, the button in the panel of a chosen place, and *Send one away* on the character sheet). Above, whoever is with you, each with the six signs of work in the same order: gold for
  what they are good at, plain for what they can do, faint for what they do not. Below, side by side, what the chosen one can do now: what it gives, what they bring of their own, the day, *Taken* and *Late* with
  what makes them on the pointer. The place that was chosen comes first.
- **Somebody is held** (`.wk-held`): pay, go there and fight, or leave them. It opens from the red sign in the strip and nowhere else.
- **The strip** has one sign for whoever is away, with the day, and one for what the last camp left for the next fight.
- **On the map** the sign of the work stands where they are by now, with the day (the name is in the strip: only one is ever away).
- **Among the followers** (panel and character sheet) whoever is away is dimmed, with the sign of their work.
- **In camp** (`.wk-eve`, above the nights): one row for each follower with a button for each thing they can do. What is lit is done tonight, and the numbers of the nights below follow it at once.
- **Signs:** `k-scout`, `k-carry`, `k-word`, `k-delay`, `k-ahead`, `k-in`, `k-keep` (prepared); `c-forage`, `c-watch`, `c-mend`, `c-train`, `c-whet`, `c-strap`, `c-song`, `c-snare`, `c-pray`, `c-brew`, `c-stalk` in camp.

## Keepers, the week and a town's day on the screens (run-view.js, the block KEEPERS)

One marked block at the end of `start()` in `run-view.js` and one at the end of `run-view.css` lay this over `tile()`, `offer()`, `townSheet()`, `modal()`, `status()`, `describe()` and `act()`. The rules are in `play/game/keepers.js`.

- **A town's sheet** shows its services, the choice of its day and a stranger as rectangles side by side (`.tshops > .tshop`): three to a row, two where there are two or four, the last row centred, everything on the rectangle's middle axis. The sheet is 1120px wide (900px with two to a row). Head and foot stay while the rectangles scroll; where more rectangles wait below, "More below" stands beside Leave (CSS only, `animation-timeline: scroll()`). A sheet of a run without keepers (an older save) keeps the rows it had.
- **What a rectangle lists** comes from `HAS` (one line per thing a service sells: its symbol and the keyword in bold) and, where a keeper takes something that is not coin, one line from the keeper's `wants` with the symbol from `WANT`.
- **A keeper's sheet** is the service sheet with the keeper's name, the picture `figure/keeper-<id>` once it is painted (until then the figure in `stand`), and one line: the temper (a term with its explanation), the want with its symbol, and "Knows you."
- **The temper** (EXPANSION 3K): after the word stands its one line of rules, then what it does to you now (`R.temperNow`, `.know`, green or red), then the want where it is not plain coin. `offer.way` is a second, smaller button under the usual one (`.kway`, `data-do="kway:<n>"`); `offer.mark` is a red line under the price (`.kmark`).
- **What a keeper remembers** (EXPANSION 4D): `R.memoryNow(S, keeper)` is a second flag with one line of rules under the temper (`.kmem`; `.bad` red, `.used` dimmed once it has done what it does), and what the keeper says of it stands in the place of the usual line, so the sheet does not grow. `X.told4` on a town's sheet holds what happened as you came in (half a price paid, a wish fulfilled), one `.favline.told4` each.
- **A stranger with more than one option** (EXPANSION 4D): `R.townOffers(S, 'stranger')` gives all of them, `data-do="ktake:stranger:<n>"` takes one. They stand in one rectangle (`.tshop.opts > .topt`), and after the choice the others stay in their places with "You chose otherwise."
- **A wish** (EXPANSION 4D): on the side strip the tile of the follower says *Wish* as long as it is open (`.wmark`); on the sheet of the character `R.wishShort(S, id)` stands under the name (`.wish`). The whole rule and how far it is are on the pointer.
- **A price that is not coin** stands where the coin stands: `offer.cost = { k, text }`, with the symbol of `WANT[k]` (trophy, card, news, debt, promise, health, nerve, free).
- **The week:** the weekday stands after "Day N." on the map (`.rvm-wd`) and at the head of a town's sheet (`.tday`), each with the explanation of the week; what the map says of a known town has the row "Market day".
- New symbols: `K.kinds.today` (the hourglass) and `K.kinds.stranger`. New display items of the kind `law`: `klater`, `kfavour`, `knews`, `kwear`.
## The Ordeal on the screens (ordeal-view.js, ordeal-view.css, the block ORDEAL in run-view.js)

- What a story says stands in three places: the **plate** under the character at the left (name, what to do, how far, the one thing you watch), a **window** in the middle, and the **panel**
  at the right, where the map says what a place is.
- **The window opens by itself wherever something is asked of you or told** (the designer, 31 December: in the panel it was not clear that you have to act, and the game seemed frozen). It is
  large when an Ordeal is dealt: at the start of a run, when the next one begins, and when you choose between two (`dealt()`; the painting whole, the passage, what to do, and what holds
  while it lasts). It is smaller for a decision, for a scene that comes with a new step, and for the end (`asked()`); then your character stays in view beside it, for what a choice costs. The
  smaller one also comes with a step that brings a rule you have not read yet, and shows that rule ("From now on"). **Nothing that was read comes again by itself** (the designer, 1 January: after each event of the Ordeal the
  opening stood there once more): `S.map.ordeal.seen` remembers the large one, and `S.map.ordeal.read` every scene and rule that was shown, in short marks. After an event of the Ordeal, and when a run is loaded, only the plate changes.
- **The panel opens only when you select the plate**: what you know, the rules, the question with the answers that are left, and what happened. Escape and the button close it. Otherwise only the plate changes.
- **A decision has no way out** (the designer, 1 January: "i don't think i should be able to skip such events"): where `holds` is true, no button and no key closes the window, and you neither travel nor camp. In a town that can be
  entered, its foot offers the town first (`footOf()`), so that you may heal and buy before you choose. Where `leave` says that nothing can be paid, or that the step waits for more, one button leads on. The map's panel says
  "A decision waits here" before you go (`ordealAsks`).
- **On the map** a gold flag with the days stands at each place to go to, and the way to the nearest is drawn. Marks of promises stay (a flag that reads "A promise"), but only one way is lit.
- **On the character's sheet** the section "Ordeals" lists what is over, with its end and the day. The rule of an end stands there only where no trait of that name says it already.
- **A companion** in a fight has a plate of their own (`.gv-friend`), with their cards. A click plays one, for no Effort.
- `art` may name several pictures (`ordeal-the-burning|the-bone-fire`): the first that is painted is shown, whole, across the window. The Studio lists only the first name.
- `node play/game/ordeal-view.test.js <game folder> [1534x862]` walks the stories with the mouse on three screen sizes and measures every decision: nothing over anything, nothing cut off, every click does what it says.
  It ends fights behind the page's back; therefore it calls `GAME.closeFight()` after that.

## Editions of cards (editions.js, ui/editions.js, ui/editions.css)

Now and then a card has a rare look, as other card games print golden and shiny cards. It changes nothing about how the card plays. In the game it is called a **special edition**.

The designer's rules (30 December): they come every now and then, never so often that a hand looks like a rainbow; most are earned in special moments and not found by luck; and every chance stays the same for the whole run, whatever you own already.

- Which card has one is a rule (`editions.js`, no page; the numbers stand in `RULES`):
  - **By luck**: one in 55 cards offered (rewards, shops, spoils). One in 16 enemies and one in 5 lords carry one on their Signature card, and the trophy keeps it. So about one fight in eight shows one, with the enemy or among the cards offered after it.
  - **By the last blow**: your card that kills the enemy in the last fight of an Ordeal always becomes one, and a card that kills a lord does in 1 of 3 cases (`F.blow` in `fight.js`, `Editions.blow`). An enemy that dies of Bleed at the end of a round, or by a companion's card, leaves none.
  - **By events**: an upgrade may carry a look (`['upgrade', { n: 1, ed: 'blood' }]`), and so may a card that is given (`['card', id, { ed: 'gilded' }]`). The option names the look. Today: the Quenching Trough, the Bone-Fire, the Vigil of Arms, the Sleeper in the Chalk, the Ice Standard, and the Thief-Taker's Rope.
  - **By a stranger**: the Limner in a town paints over a card of your choice (`['edition', { n: 1 }]`; each card is shown in the look it would get).
  A run of about 30 fights ends with one to three of them in a deck of 20 to 28 cards.
  Which of the ten it is, is chance alone: every card can have every look, at the same odds. The dice are read from the run's seed and never move it: a run deals the same cards with or without editions.
- The mark is on the one card you hold: `{ id, up, ed: 'gilded' }`. It is kept through the upgrade, the shop, the fight, and the save. Whoever copies a card must copy `ed`. A Burden has none.
- The looks: Gilded, Moonlit, Blood print, Woodcut, Oil sheen, Full painting, Beryl, Negative print, Gold dust, Shattered. The painting is changed once, when it is drawn (`EditionLook.paint`, blend modes alone: no reading of points, no filters);
  the border and the words get their colours from `.fF.ed-<id>`; the moving light lies in two layers over the painting (`.ed-a` goes by itself, `.ed-b` crosses once when the pointer comes).
- In the other nine editions the stones of the rarity do not hang under the line as on a plain card, they are inlaid in the border: its two lines part before each stone, run round it at an even distance, and close again (`EditionLook.layers(ed, K).frame(tier)` draws the outer line, `.stones(tier)` the inner one and the stones; where each stone lies stands in `SET`). A stone lies exactly in the middle between the two lines, or its setting looks tilted. The edition tints the stones a little (`--tint`, `--tn` in `ui/editions.css`); in Shattered the great stone is cracked.
- Full painting is the one edition with a frame of its own (`EditionLook.layers(ed, K).frame`): a briar cast in old gold on black iron, whose thorns reach a little over the painting (`ui/frame-full-0.png` to `-4.png`, one for each rarity, with its stones, round which the inner edge of the metal runs; computed as a relief by `design/cards/make-frame.py`), and the painting ends at its inner edge. Behind the words one layer takes only what is brighter than itself down to its own tone (`mix-blend-mode: darken`), and a plain shade lies over it. So a white painting is darkened much, a dark one hardly, and no list of how bright each painting is has to be kept.
- **Each edition has a movement of its own** (`MOVES` in `ui/editions.js`, `.ed-m` in `ui/editions.css`), which is always there and calm. It stays within the painting or glints in one place: nothing travels round the border of a card, because the eye would follow it. Gilded has a band of warm light and glints of gold; Moonlit has mist and stars; Blood has a heartbeat and drops that run; Woodcut has the flicker of a candle; Oil Slick has colours that flow; Full Painting has motes and light on its thorns; Beryl is a cut stone of green and blue, whose facets show the painting a little moved, and which glint here and there; Negative has a slit through which the painting is seen as it was painted; Gold Dust has leaves of gold that fall; Shattered has shards that catch the light one after another. **Nothing on a card answers the pointer**: a light that followed it was taken out again, because it lay over the painting (the designer, 1 January).
- Only `transform` and `opacity` move. A card drawn anew goes on where it was (`--et`). The menu can turn it off ("Special cards shimmer"), and it stands still where the system asks for little movement (on Windows: animation effects turned off).
- A new edition: a line in `LIST` (`editions.js`), a painting in `P` (`ui/editions.js`), its colours in `ui/editions.css`. `node editions.test.js <game folder>` checks how often they come, that the words stand where they stand on a plain card, and that all of them stop when turned off.

## Whose words a line is (sources.js, sources.css)

The designer (30 December) wants to see where a borrowed line comes from, and to know what is written for the game and what is not.

- **A borrowed line looks like any other** (the designer, 31 December: the source must not be written out at once). Only a small open book stands behind it, everywhere; the pointer on it opens
  a box with the work, its author, and the words of the original, or "Word for word as in the original". In the box of a card or a piece of gear nothing can be pointed at: there the book
  shows at once, and the work's name appears beside it after about a second. **A line without a book was written for the game.**
- No screen has to do anything for it. `data/build.js` writes `from` (the words → the number of the work, the original where it differs, the verse), and `sources.js` finds these words on the page after a screen is drawn and before it is measured.
- The enemy's or your own speech stays as long as the pointer rests on its mark.
- The menu's sheet "Whose words these are" links every work.
- How a title and an author are shown stands in `design/writing/library/credits.json`, where the library's own wording is too long.
- `node play/game/sources.test.js <game folder> [1534x862]`: every borrowed line has its mark once, none of ours has one, and the box names the work and stays on the screen.

## Attacks and effects on the battlefield (data/strokes.js, fight-shapes.js, fight-fx.js)

What a card does is played out on the battlefield, between the card and the frame of the one it is meant for, and it is played as what the card is: a sword
swings, an axe stays in the wood, an arrow sticks, a shield is raised, a book is opened, a pack of rats climbs the frame. One such animation is a *stroke*.

- **Which card has which stroke** is in `play/game/data/strokes.js`: one line for each stroke with the ids of its cards, written by hand from the card's name,
  text, type, and picture. The main thing the card does decides. `HITS` names the blow of a card that can hit although its own stroke is no blow (a Guard card that
  strikes back); `AT_SELF` and `AT_OTHER` name the cards whose stroke shows on the other side than is usual for its kind; `WITH` names the thing that is seen where a stroke knows several
  (a raised axe or a raised lance, a fist or a boot, a man, a boar, a stag, or a ram that charges). A card without a line gets a stroke by `rule()`, from its name, type, and data.
- **The kinds.** Blows: weapons, the body, beasts. They leave steel, splinters, dust, and blood, and they do not glow. Spells: fire, lightning, light, hex, dread, cold, roots, water,
  spirits, poison, blood. They may glow. Defences, skills, and states (Hex, Bleed, Fear, a Guard that breaks, and so on, which belong to an effect and not to a card).
- **A new card:** add its id to a line of `TABLE`. **A new stroke:** a function in `S` of `fight-fx.js`, its name in `SORT` of `strokes.js`, and, where no sound has the same name, a
  line in `STROKE` of `sound.js`. Things that are seen (a sword, a bell, a wolf's head) are painted once in `fight-shapes.js` and then only copied.
  `tone()` there turns every one of them into worn, nearly black metal, wood, or hide; bright, clean colours and hard outlines look comic beside the
  paintings. The same holds for blood (thin dark drops), cuts (a thin line), and the air behind a swing (a soft sweep, no drawn lines of speed).
- **`node play/game/data/check-strokes.js`** fails when a card has no line, when a line names no card or no stroke, when a card can hit and has no blow, and when a stroke lasts longer than
  its limit. It prints the number of cards of each stroke; with `list`, their names too.
- **When it plays** (`fight-view.js`). `showOwn()` plays the stroke of the card once, before its first effect, unless the card strikes: then `step()` plays it with each hit. A card that
  only defends shows none. An effect with a stroke of its own (Hex, Bleed, Fear, healing) shows it only if the card has shown nothing yet.
- **The picture stays the picture.** A blow lands a little way inside the picture it strikes, over the edge that faces the battlefield (`INTO`, a share of
  the picture's width), and fades out before it reaches the figure (`REACH`). Light, threads, and flames around a frame (everything wrapped in `outside()`)
  never show within it. `frame()` draws the blows, takes them off the pictures again but for that strip, and then draws the rest with both pictures cut out,
  so no stroke can break the rule. A fallen fighter's picture only fades in its frame.
- **Calm** (the user's rule, 30 December). Attacks keep their strokes; everything else holds back. A card plays one stroke at most. Guard gained shows none on
  either side: its number counts up. No words or numbers pop up over the table: what changed is read where it stands (the bars, the sum, the plates).
  Health lost to Bleed or Hex at the end of a round shows on the bar only.
- **The player decides** (`anims.js`, `anims.css`). “Animations in a fight” in the menu, the crossed swords in the corner of a fight, or the key `A` open a list of all of
  them, in groups, each with a switch, the number of its cards, and a small table that plays it when the pointer is on it. On top stands what was shown last in this fight. Whole groups
  and everything can be turned on or off, and “Copy the list” gives the choice as text. `Anims.on(id)` is asked before anything plays: the strokes by their name in `strokes.js`, and nine
  things the pictures and cards do (`MOVES`: shake, push, flash, stop, edge, rich, pulse, glow, fly). Kept in the browser as `gravitas.anims`, only what differs from how it is delivered: the
  strokes of defences are off (`OFF`). **A new stroke needs a name in `NAMES`** (`check-strokes.js` fails without one).
- An effect never holds up the game. The number shows when the blow lands (about a tenth of a second after it leaves the card); what comes after
  that goes on while the next card is played. Several blows of one card follow each other faster than the first. `LONGEST` limits how long a stroke may last, by rarity:
  700, 800, 900, 1050, and 1200 ms; `play()` cuts what would be longer.
- One canvas, over the cards and also over the card that was just played, under the numbers. It is drawn only while something moves. No filter, no blur, no shadow; soft light, smoke, and every
  thing that is seen are small pictures made once and copied.
- Rarity: the rarer the card, the larger the stroke and the more there is of it (arrows, spears, spirits, dust). From rare on the card lights up in the colour of its rarity; a legendary
  blow comes again as an echo and breaks the ground, and a legendary spell sends waves over it; a mythic card adds earth and stones that are thrown up, or rings around the frame.
  An enemy's Signature card counts as rare, that of a boss as legendary.
- Where the system asks for reduced motion there are none of these.
