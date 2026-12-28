# Handover: small symbols, mechanic colours, and effect lines

State on 2026-12-28. The job was paused by the designer to save budget. Everything below is a draft for the designer to say yes or no to; nothing in the game (`play/`, `design/`, `art/`) was changed, and no git command that changes anything was run. This note is written so that an agent who has seen none of the earlier conversation can continue.

## 1. The goal

Design one family of small symbols for Gravitas: one for each school of cards and one for each mechanic worth a symbol, as drafts with alternatives. Later extended by the coordinator with: a colour for each mechanic, a short "effect line" form for what gear, traits, followers, services, event outcomes, and laws do, and a proposal for how texts would be marked in the data so that one renderer sets all of it.

### The designer's words

For the symbols (quoted in the brief):

> "I want to come up with small symbols that are recognizable and can stand next to the schools, definitely, but also I might try with the mechanics that makes them easier recognizable as well. It could be within the card description or in the card text right next to it."

For colours, numbers, and effect lines (the designer's remark as recorded in the coordinator session; the coordinator's addition to the brief was built on it):

> "what keywords should also be bold, right? And marked with their symbol. Colors could be color. Numbers could, for example, be colored if they increase or decrease. Or maybe hex has like a purple color that it's immediately recognizable at first sight, whenever it kind of fits. And for example, here, also what would make it perhaps even easier to understand if it's like kind of a drop bullet point, the different effects, or just listed below each other, instead of, you know, have it be like a continuous text. [...] I mean, as much as you can work with keywords, the better. And if keyword and number kind of explain what it does, that's already enough, and you don't necessarily have to write out a sentence, so to say. And if you have like a symbol colored one, even, that's perfect."

### The game's look (from the brief)

Dark-fantasy card roguelike in a harsh, declining late-medieval world: no machines, no modern things. Interface "bronze and slate": dark slate grounds, bronze and gold rules, bone-white text; Cinzel (titles), Spectral (text), Grenze Gotisch ExtraBold (numbers). Serious, firm, never comic, cute, or cartoon-like. Cards are dark with light text; keywords in card text are bold. Standing rules of the designer: symbols stand next to standard values; explanations appear on hover from names, values, or underlined terms; anything that explains a mechanic is worded plainly. (The same rules stand in the project memory notes `project_gravitas_design_pillars.md` and `project_gravitas_visual_direction.md`, which also record that the gold Effort diamonds are liked and that the Plate frame and toning level 2 were chosen.)

### Requirements of the brief

What to design:
1. Schools: every school the data has, and "common" if the data treats it as a group. Three candidates each that differ in idea, not in line weight. A school's symbol says what the school does or who its people are, in an object of that world, not an abstract shape.
2. Mechanics: decide which keywords earn a symbol (a symbol for everything is noise); say what stays words only and why. Two or three candidates for each chosen one. Where the kit already has a symbol, show it beside the candidates and say keep or replace.
3. One family: same grid, line weight, corner treatment, level of detail across schools, mechanics, and the kit's present symbols. State the construction rules.

Hard requirements:
- Vector: each symbol is an SVG path set on one square view box, one colour (`currentColor`), no gradients, no text, no bitmap. A mechanic's colour is applied from outside.
- Reads at 14 to 16 pixels high inside a line of Spectral text at about 17 pixels, at 20 to 24 on a marker plate or forecast chip, at 32 to 48 beside a school's name. Draw for the small size first; a symbol that needs 32 pixels to be understood fails.
- Distinct silhouettes: no two confused at 16 pixels. Test: render all at 16 pixels in one colour in a grid, look at the picture, list the pairs that come too close, redraw those.
- Of this world: medieval objects, plants, animals, marks of trade and devotion, heraldic simplicity. No modern pictogram conventions (gears, lightning bolts, hearts with a plus, recycle arrows, warning triangles), no emoji look, nothing taken from another game's symbol set.
- Serious: no faces with expressions, no skull-and-crossbones cliche where another object says it better.

Sheets asked for (1920 wide or wider, dark ground, each also as a `-small` copy 1600 wide that the agent reads itself): `01-schools`, `02-mechanics`, `03-in-text` (the central question: forms a to e for the same six real cards), `04-in-use`, `05-confusion`, `06-recommended`, and by the coordinator's addition `07-effect-lines`.

The coordinator's addition (my record of it, not word for word):
1. A colour for each mechanic that earns a symbol: a palette of about six to eight colours that hold on dark slate at text size, each with a meaning learned once; start from the custom properties in `kit.css` and say what changes; two mechanics may share a colour when the symbols differ; colour never carries meaning alone. Numbers: a number that changes something of the player's is shown with its sign and coloured by good or bad for the player (green better, red worse; "the enemy's attacks +4" is bad and red); a plain amount ("Deal 9") stays text colour, bold.
2. Sheet `07-effect-lines`: what gear, a trait, a follower, a service, an event choice's outcome, or a law does, as a short list, one effect per line: coloured symbol, bold keyword, signed number, as few plain words as needed. Ten real texts including the Night Mother's Tooth, three with a condition, two with an effect no keyword covers, one long law. Each (a) as today, (b) lines with full short phrases, (c) as terse as possible while exact. Be strict about exactness; say for each whether (c) is safe. Show the lines in real places. Say whether cards should follow the same line form.
3. A marking proposal: how texts are written in the data so that one renderer sets all of it; extend `rich()` in `kit.js` and `WORDING.md`, do not invent a second system; show three texts written in it.
4. Report: the palette with meanings, the recommended effect line, the marking proposal, a count of texts to rewrite per kind.
5. "Do not change the data or the kit; this is the specification the rewriting job and the kit's owner will work from."

Standing limits of the job: work in `/home/user/Gravitas`; sources in `drafts/symbols/`; run no git command that changes anything; do not write to project memory; change no file of the game.

## 2. What exists

### Sources, all in `drafts/symbols/` (untracked, durable)

| File | What it is |
|---|---|
| `symbols.js` | The single source of the drawings. UMD module: `require()` in node gives `{ VIEW, SYMBOLS, svg, RULES, PALETTE, NUMBERS, SCHOOLS, TODAY_SCHOOL, MECHANICS, WORDS_ONLY }`; in the browser `window.Symbols`. 64 symbols on a `0 0 16 16` view box. `SYMBOLS[id]` has a name and paths; solids are filled with `fill-rule="evenodd"`, lines are `{ d, w }` stroked with `currentColor`, mitre joins, butt caps. `svg(id, size)` returns the markup. `SCHOOLS` has one entry per school (colour, today's kit mark, candidates, `pick`, keyword, why). `MECHANICS` has one entry per chosen mechanic (`id, word, name, count` as `[yours, trophies, enemies', burdens]`, `kit` = today's icon name, `colour` = palette key, `candidates`, `pick`, `verdict`, `why`, `also`). `PALETTE` and `NUMBERS` hold the colours; `WORDS_ONLY` the groups that get no symbol, with reasons; `RULES` the construction rules. |
| `sheet.html` | One page for all sheets: `sheet.html?n=1` to `?n=7`. Opens from the file system, no server. Links `play/game/ui/kit.css`, `drafts/frames/frames.css`, `sheets.css`; loads `glossary.js`, `game.js`, `kit.js`, `drafts/frames/frames.js`, `symbols.js`, `sheets.js`, `sheets-use.js`. |
| `sheets.css` | Styles of all sheets. |
| `sheets.js` | Shared helpers and sheets 1 (schools), 2 (mechanics), 5 (proof of distinctness, with the list `PAIRS`), 6 (recommended set). Exposes `window.SymbolSheets`. `cardText(text, form, used)` renders a card text in forms a to e; `cardH(card, opts)` builds a draft card with `Frames.card`. |
| `sheets-use.js` | Sheets 3 (in the words of a card; measures lines and cost, leaves them in `window.__cost3`), 4 (marker plates, forecast chips, tooltips, the enemy's small card), 7 (effect lines; `fx`/`fxLine` is a working renderer of the proposed marking; `TEN` holds the ten texts in forms a, b, c with the verdicts). |
| `export.js` | `node drafts/symbols/export.js [out-dir] [name ...]`. Playwright, `chromium.launch()` with no options. Waits for `html[data-ready="1"]`. Writes each sheet at device scale factor 2 (`<name>.png`, 3840 wide), a 1600-wide `<name>-small.png`, and for 03 to 07 a true-pixel `<name>-1x.png`. |

### Sheets

Written to `/tmp/claude-0/s/798157045424/scratchpad/shots-symbols/`. **That folder is a session scratchpad and is not durable.** To make the sheets again: `node drafts/symbols/export.js <some-folder>` from `/home/user/Gravitas` (about a minute; all seven exported without errors on the last run).

| Sheet | Shows |
|---|---|
| `01-schools` | Per school: name, what it does, today's mark, three candidates at 16 (bone and colour), 24, 48; then each candidate as a badge beside the school's name and on a card (at the foot beside the gem, and on a small plate at the head of the text panel). |
| `02-mechanics` | The palette with meanings and what changes from `kit.css`; the number rule; per mechanic the counts, the glossary line, today's kit icon, the candidates, keep or replace; what stays words only; the construction rules. |
| `03-in-text` | Six real cards (Guard, Gash, Through the Hole, Pick the Scab, Cut His Purse, Butcher's Work) at fight size in forms a to e, lines and cost under each; the wrap rule; the recommendation. |
| `04-in-use` | Marker plates (symbol in the plate's colour and in its own colour), forecast chips and warning lines, three tooltips, the enemy's card at 0.6 with chips beside it and at full size. |
| `05-confusion` | The 29 symbols of the recommended set at 16 pixels in one colour with names; shoulder to shoulder at 16 and 14; each drawn point for point at four times; the pairs that were looked at. |
| `06-recommended` | The sheet to say yes or no to: one per school and mechanic at 24 and 48 in its colour, and the palette. |
| `07-effect-lines` | Ten real texts in forms a, b, c with a verdict on c; the lines in a gear offer row, a tile's hover, an event's choices, a law's tooltip; three cards as sentences, as sentences one to a line, and as lines; the marking legend with three texts; the counts. |

I read every sheet after export (01, 02, 03, 05, 07 from the last export; 04 and 06 from the export before the last, after which only one chip's wording, one note, and a heading margin changed).

## 3. The recommended set so far

### Construction rules (in `RULES`)

- Grid: one square view box of 16 by 16 units; at 16 pixels one unit is one pixel, so edges lie on whole or half units.
- Field: the drawing keeps inside 1 to 15; centred by its mass.
- Solid first: a filled silhouette, detail cut out as a gap. No outline drawings (an outline thins to nothing at 14 pixels). This is the main change from the kit, whose `ICONS` are 24 by 24 stroke drawings (stroke 1.7, round caps).
- Line: where the thing itself is a line, 1.25 to 1.7 units wide.
- Gap: 1 unit or more; no part under 1.5 units across.
- Corners: cut, mitred; a curve only where the thing is round.
- Detail: one idea, at most three parts and one kind of cut.
- Colour: one, from outside, `currentColor`.
- Sizes: 16 pixels in a text line (0.95 em of 17-pixel Spectral), 20 to 24 on a plate or chip, 32 to 48 beside a school's name; the same path at every size.

### Schools (colours as the game has them in `run-view.css`)

| School | Pick (id) | Why | Other candidates |
|---|---|---|---|
| The Sworn Sword (oath, `#e6c887`) | planted sword (`s-oath-sword`) | The school is named for it; upright with a full guard, the opposite of the slanted dagger | oath hand, oath-ring |
| The Wall (counter, `#9db4d6`) | battlement (`s-wall-battlement`) | The clearest silhouette of the set at 16 pixels | shield wall, portcullis |
| A Thousand Cuts (quick, `#e58378`) | three cuts (`s-quick-cuts`) | Keeps the idea of today's mark as solid strokes | paired daggers, sickle |
| The Knife in the Dark (foul, `#b89ad8`) | rondel dagger, slanted (`s-foul-dagger`) | The school's name; the pair to the sword | empty cowl, rat |
| The Penitent (faith, `#e9e3d2`) | paternoster beads (`s-faith-beads`) | Each bead a prayer said, as the school counts Litany cards; today's bare cross is the oath sword at 16 pixels | knotted scourge, pilgrim's shell |
| The Red Ledger (blood, `#d0554b`) | bleeding bowl (`s-blood-bowl`) | Blood given on purpose; today's mark is a drop, and the drop is Bleed | tally, ledger and drop |
| No school (the 32 common cards, a pool in the data, `#c9a467`) | horseshoe (`s-common-horseshoe`) | What every road has; an arch is like nothing else in the set. Common cards may also stay unmarked | winged spear, nail |

On the card the mark at the foot beside the gem works; the plate at the head of the text panel crowds a long name.

### Mechanics

The cut: a keyword earns a symbol if it is a counted value on a fighter, in the purse, or in the forecast (a plate or a chip), or a kind of card, or a thing that happens on 40 or more cards. Counts are cards carrying the word: yours / trophies / enemies' / burdens = total (621 cards in all).

| Mechanic | Cards | Colour | Pick (id) | Kit today | Other candidates |
|---|---|---|---|---|---|
| Attack, damage | 96/65/163/3 = 327 | blood | crossed swords (`attack-swords`) | keep the idea, redrawn solid | bearded axe |
| Guard | 83/53/105/1 = 242 | steel | heater shield (`guard-shield`) | keep the idea | bordured shield |
| Health | 31/26/42/5 = 104 | blood | heart (`health-heart`) | keep the idea | candle |
| Maximum Health | marker, gear | blood | heart inside its rule (`health-whole`) | replace `max` (a heart with a plus) | |
| Effort | 35 | gold | lozenge (`effort-lozenge`) | keep; `effort-void` is its spent state | |
| Nerve | 5 | ember | flame (`nerve-flame`) | keep the idea | firebrand |
| Coin | 28 | gold | cross penny (`coin-penny`) | replace (ring in a ring) | purse, rimmed penny |
| Hex (also the Curse card) | 26 | violet | evil eye (`hex-eye`) | keep the idea | witch-mark |
| Bleed | 8 | blood | drop (`bleed-drop`) | keep the idea | two drops |
| Fear | 11 | bone | raven (`fear-crow`) | replace (today Fear and the skull are one drawing) | gibbet, death's head |
| Weakened | 8 | violet | wilted flower (`weak-stalk`) | replace (double chevron) | broken sword |
| Armour | 11 | steel | helm (`armour-helm`) | replace (a shirt) | mail shirt |
| Counter | 5 | blood | urchin (`counter-urchin`) | replace (opposed arrows) | briar, adder |
| Wound | 23 | blood | stitched gash (`wound-gash`) | keep the idea | broken bone |
| Burden (and every named Burden) | 7, and 23 burden cards | ash | market weight (`burden-weight`) | keep the idea; the kit draws Might with the same path, Might needs its own | shackle |
| Wind-up (also Stalled) | 51 | ash | hourglass (`windup-hourglass`) | keep the idea | raised maul, drawn bow |
| Spoil | 50 | ash | broken hourglass (`spoil-glass`) | replace `none` (struck-out circle) | snapped rope |
| Litany | 28 | bone | the Penitent's beads (`s-faith-beads`) | replace (open book) | |
| Trick (kind of card) | 186 cards | bronze | key (`trick-key`) | replace (lozenge in a lozenge, too near Effort) | mummer's mask |
| Companion (kind of card) | 10 cards | sage | two in cowls (`companion-cowls`) | replace (two busts) | hound |
| Card (Draw 72, Discard 41, Crowded 14) | | ash | card with a lozenge hole (`card`) | keep the idea | |
| Breaking point | marker | bone | banner (`banner`) | keep the idea | |
| Death, Doom | marker | bone | death's head (`skull`) | keep the idea, no longer used for Fear | |

A school's own keyword takes the school's mark in the school's colour: Oath (23 cards), Foul (23), Litany (28), Blood (7), Unmarked (4), Follow-up (4).

Words only, with the reason (in `WORDS_ONLY`): properties of the whole card (Once in a fight 59, Held 20, Ranged 10, Used up, Begins in hand, Bound, Heavy, Signature, Stays: they stand on the trait line); conditions (Reads you 44, Unplayed 7, Open 5, Raw 3, Thrown 2: a symbol can name a thing, not "if"); Crowded and Winded (shown as the card mark and the lozenge with -1); verbs (Draw, Discard, Heal 49, Set aside 13); named Burdens (Dread 16, Guilt 5, Doubt 2 and others take the weight and keep their name); what an enemy is; words of the journey.

### Pairs looked at (`PAIRS` in `sheets.js`)

Too close and fixed: stitched gash and briar (Counter takes the urchin); three cuts and tally (the Red Ledger takes the bowl); cross penny and witch-mark (Hex keeps the eye; a round shield for Guard was dropped); key and shackle (Burden keeps the weight); today's sword and bare cross (the Penitent takes the beads). Holds: drop and bowl, sword and dagger, heart and shield, flame and drop, lozenge and card, raven and hound, dagger and key. Close on purpose: hourglass and broken hourglass. Watch: stitched gash and crossed swords (both red, both crossing strokes; the closest pair left).

## 4. The colours

On the panel `#20252d`; contrast in brackets. In `PALETTE` of `symbols.js`.

| Name | Value | Meaning | Takes it | Against `kit.css` |
|---|---|---|---|---|
| blood | `#dc6a5e` (4.6) | The body and what harms it | Attack, Health, Maximum Health, Bleed, Counter, Wound | One red for three: `#d77b72` on the heart, `--badd #c5544c` (3.5, too dark at text size), `--k-attack #c8746a` |
| steel | `#8aa3c6` (6.0) | What stands between you and the attack | Guard, Armour | `--k-guard`, unchanged |
| violet | `#b384e0` (5.4) | What is laid on a fighter and stays | Hex, Weakened | `--hex`, which exists but is not on the symbols (they take `--k-curse #a08ac6`); Weakened moves here from ochre `#b9aa7e` |
| gold | `#e3bd62` (8.6) | What you spend | Effort, Coin | `#e3bd62` on coin, `--acc2 #e6c887` on Effort: one gold |
| ember | `#e59a55` (6.7) | What burns in a fighter | Nerve | unchanged |
| bone | `#d9d3c2` (10.3) | Death, and the fear of it | Fear, Litany, Breaking point, Doom | `#c9c3b4`, a little lighter |
| ash | `#a3a8b0` (6.4) | Dead weight and waiting | Burden, Wind-up, Spoil, Card | `--k-burden #9a9da4`, a little lighter; Wind-up and Spoil have no colour today |
| sage | `#7daa8a` (5.9) | Those who stand with you | Companion only | `--k-companion`, unchanged |
| bronze | `#b39d6e` (5.8) | A Trick, as a kind of card | the corner mark of a Trick card only | `--k-trick`, unchanged |

Numbers (`NUMBERS`): a change to something of the player's is printed with its sign, `#a6dca8` when it is better for the player and `#f0a6a6` when worse, whatever the sign (kit `--good`, `--bad`, kept for numbers alone; no symbol takes them). A plain amount is `#efe2c6`, bold.

Open point: the schools keep the game's colours. Two are red (A Thousand Cuts, the Red Ledger), and the Red Ledger's `#d0554b` stands at 3.7 to 1 on the panel; at text size it should become the palette's blood.

## 5. Symbols in a card's text

Recommended: **form c** (the symbol after the number, the word kept and bold: "Gain 7 [shield] Guard"; the swords after a damage number, where no word stood), with form d (word dropped) only where there is no room: chips, plates, the smallest cards.

- Cost, measured: over the 363 cards a player can hold, set in a column as wide as a card's text, c adds a line to 48 cards, b to 11, d to 23 (and d takes a line off 23). On the six sample cards c adds 3 lines. A line more is 17 points of picture less at the card's own size.
- Rule: a number, its symbol, and its word never part at a line end (`white-space: nowrap` on the piece); the symbol is 0.95 em with a fifth of a letter's space each side.
- b marks only today's bold words and leaves Guard, Health, and damage without a mark; d makes a new player learn five symbols before the first card can be read; e costs a row on every card and is not "in the text".
- Nothing in the data is rewritten for c. The renderer must treat Guard, Health, Effort, Nerve, coin, Wound as keywords (they are plain words in card text today) and place the swords after a `{aN}` token.
- At 0.6 size (the enemy's small card) a symbol is 8 pixels: what the card does belongs beside it as chips at full size.

## 6. Effect lines

Recommended: **form b**. One effect a line; the symbol in a column of its own; the keyword bold; the fewest words that say whose and when; the signed number last. A line with no keyword gets a small neutral mark and stays a short sentence. A condition stands at the head of its line in muted italic; a line that depends on the one above is set in under it.

Example (the Night Mother's Tooth), form b:

    [eye]    Hex your cards apply +2
    [flower] Weakened you apply +2 stronger
    [heart]  Maximum Health -4

Verdict on form c (as terse as possible) for the ten texts on the sheet: safe for three (Plate of Proof, Marked Ring, the event choice "Take the purse and let him be"); safe in part for four (One Eye, Oathbound, the Torchbearer, the service "Carry the stone"); not safe for three (the Night Mother's Tooth: "Hex +2 applied" reads as an effect of its own and "Weakened +2" as rounds, not strength; Herald's Tabard: loses "you may" and "without healing in between"; the Mine's law "Deeper": loses the choice, the lord's exception, and what yielding costs). c fails in the same three ways: it drops who or which ("Guard cards" for "cards that give Guard"), what the number counts, and the price or the choice.

Cards: should stay short sentences, set one sentence to a line where the card has three sentences or fewer, with the symbols of form c. A piece of gear is a standing fact; a card is an act with an order ("deal 9; if you hold a Wound, 17 instead") and two voices ("Deal 7" on yours, "Deals 7" and "You gain 2 Hex" on the enemy's), which `WORDING.md` fixes and a bare line cannot carry.

## 7. The marking proposal (extends `Kit.rich()` and `WORDING.md`)

`rich()` today: `**keyword**` bold with its explanation; `[7]` a number; `[9+]` raised; `[5-]` and `[5!]` lowered; `[9^]`; `\n` a line break; the data tokens `{a7}` `{g6}` `{h3}` `{f2}` `{c4}`. All of that keeps its meaning. Added:

| Written | Sets |
|---|---|
| `**Keyword**` | As today. New: the renderer puts the keyword's symbol in its colour at the head of the line (first keyword of an effect line) or before the word (in a sentence). Symbol and colour come from the glossary entry (`icon`, and a new field `colour`); no text ever carries a symbol. A bold card name gets the card mark. |
| `[+2]` `[-4]` | A change to something of the player's: the sign is printed; plus is green, minus is red. |
| `[+4!]` `[-1!]` | The same the other way round: a plus that is bad for the player ("the enemy's attacks +4"), a minus that is good ("a card's cost -1"). The sign leads, so it does not collide with today's trailing `[5-]` and `[5!]`. |
| `[9]` | A plain amount: bold, text colour. |
| `\n` | One effect, one line. `rich()` already makes it a break; a new `Kit.lines()` makes each line a row with its symbol in the first column. |
| `> ` at the head of a line | A sub-line under the line above. |
| `_If you have Might 3 or more:_` | A condition at the head of the line it governs: muted italic, never parted from its line. |

Three texts written in it:

    **Hex** your cards apply [+2]\n**Weakened** you apply [+2] stronger\n**Maximum Health** [-4]

    Costs no coin\n**Health** [-8]\n> _With Might 3 or more:_ **Health** [-4] instead\n**Maximum Health** [+4]\n**Health** [+4]

    Deal {a9}.\n_If you have a **Wound** in your hand:_ deal {a17} instead and lose [-2] **Health**.

For `WORDING.md`: add the line form for standing effects (order: keyword, whose and when, signed number last; one effect a line; the condition first, which rule 7 already asks); the sign rule for numbers; that the value words are keywords. Found on the way: rule 5 writes "Coin" with a capital, the data writes "coin".

## 8. Texts that would have to be rewritten (counted from `play/game/data/game.js`)

| Kind | Texts | Note |
|---|---|---|
| Gear | 59 | 31 sentence shapes; 46 texts are made only of 11 shapes that repeat ("Adds ... to your deck." 33 times), so a table converts them |
| Traits | 13 | 7 by table |
| Followers | 10, and 7 `later` lines | 7 by table |
| Offers of services | 90 | 34 shapes; 79 by table |
| Outcomes of event choices | 260 of 329 options | 142 shapes; 194 by table |
| Laws of places | 12, with 12 `lawShort` and 12 `twist` | by hand: 49 sentences, none repeats |
| Conditions on a fight (`DATA.terms`) | 12 | by hand |
| Cards | 0 of 621 if they stay sentences | the renderer does it: a value word that is not bold, or a damage number, stands on 167 of 207 of your cards, 108 of 134 trophies, 221 of 258 enemy cards, 13 of 22 burdens. 291 of your cards have two or more sentences, 13 have four or more; `foeText` on 9. |

## 9. What is half done

Drawings I am not satisfied with, in the recommended set:
- Weakened: the wilted flower is a clean hook at 16 pixels but its meaning has to be learned; the broken sword is a jumble at 16.
- Wound: the stitched gash is a slanted mark with ticks at 16 pixels and the closest to the crossed swords.
- Coin: the cross penny reads as a plus in a circle at 16 pixels; the purse is the clearer object.
- Fear: the raven reads as a bird, not as fear, until learned.
- Counter: the urchin may be judged a little cute.
- Companion: two cowls are two lumps at 16 pixels.

Weak among the candidates only: oath hand (blocky), rat, winged spear (a spade at 16), pilgrim's shell, mail shirt, adder (the letter S), broken bone (comic), shackle, snapped rope (a dashed line), hound.

Also half done: the gear tiles on sheet 07 are empty squares (no gear-slot symbols were drawn); sheets use the draft frames with a placeholder picture; the places on sheet 07 are sketches of the game's panels, not the screens.

## 10. What is not started

- The designer's yes or no on sheet 06, on form c for card text, and on form b for effect lines. No report has gone to the designer yet; this note holds its content.
- Symbols for the attributes (Might, Finesse, Wits, Will, Presence), for gear slots and services, and the kit's utility symbols (pile, tick, hidden, law, up, down, road, rest and so on). Might must get a path of its own.
- Symbols on the trait line of a card (Held, Once in a fight: left as words on purpose).
- Anything in `kit.js`, `kit.css`, the glossary, the data, or `WORDING.md`. No test in the running game.
- A decision on the school colours (two reds, the Red Ledger's contrast).

## 11. The order I would do the rest in

1. Export the sheets again and put 06, 05, 03, and 07 before the designer; get the three decisions of section 10.
2. Redraw what the designer rejects, and the weak ones of section 9 (Weakened and Wound first); run sheet 05 again and read it at true pixel size.
3. Agree the marking of section 7 with whoever owns the kit; then move the drawings into `kit.js` (`ICONS` from `symbols.js`, the 16-unit view box, filled), the colours into `kit.css`, `icon` and `colour` into the glossary, and extend `rich()` with `Kit.lines()`.
4. Write the additions to `WORDING.md`.
5. Rewrite the texts by kind: the table-driven ones first (gear, services, event outcomes), then traits and followers, then laws and fight conditions by hand. Hold every rewritten line against form a for exactness.
6. Attribute, gear-slot, and utility symbols in the same family.

## 12. Pitfalls

- Class names: the sheet loads `kit.css` and `frames.css`, whose rules catch common names. Sheet classes that collided were given a `y` prefix (ywho, ymini, ycnt, ytight, yset, ynote, yfl, ybig, ystage, yfc, yfx, ylead, ysub, yover, yin, yo). Do not name a new class who, mini, cnt, tight, set, note, fl, big, stage, fc, fx, lead, sub, over, in, o, mk, warn.
- Do not link `play/game/ui/fight-view.css` in a sheet: its root `.gv` is absolute and clips, and everything inside collapses on top of itself. The marker plate and the warning line are copied into `sheets.css` as `.ymk` and `.ywarn`.
- In the browser `game.js` sets `window.GameData = { DATA }`, the glossary `window.GravitasGlossary.GLOSSARY`, the kit `window.Kit`, the frames `window.Frames`. In node `require('play/game/data/game.js')` gives `{ DATA, install }`.
- `DATA.events` is keyed by index, not by id: find one with `Object.values(DATA.events).find(e => e.id === ...)`. Gear, traits, followers, places, cards are keyed by id.
- A script error in a sheet shows in the export only as a 60-second timeout on `data-ready`; open the page with a `pageerror` listener to see it.
- A draft card is made with `Frames.card({ ..., text: '' })` and its empty `<div class="c-text"></div>` is replaced by the sheet's own markup. The card is 216 by 304 with 13.5-pixel text; the fight draws it a quarter larger (text about 17 pixels). The kit's `lenOf` picks a text size class from the plain length (28 characters a line).
- The drawings were computed by hand in scratch scripts that are gone with the scratchpad; `symbols.js` is the only source. To look at one drawing, use sheet 05 (it draws each at 16 pixels, shown four times as large) or call `Symbols.svg(id, size)`.
- `git status` shows many changed files under `art/studio/` and elsewhere: they belong to other jobs, not to this one. This job only added `drafts/symbols/` and this note.
- The kit's present faults that the set answers, for whoever merges: `might` and `burden` share one path; `fear` and `skull` are one drawing; the hourglass serves Wind-up, Stalled, and Stays; Doom has no glossary entry; `trick` is near `effort`.
