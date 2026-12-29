# World bible of Gravitas: handover

> State on 29 December 2026: the bible is settled and its lines are in the cards. This note replaces the earlier one, which described a paused first draft with three premises. Written for somebody who has none of the earlier conversation.

## 1. What the designer decided

- The decline of the world is **not understood**. It comes in many forms, some in one region and some everywhere: famine, war, corruption, winter, and more. Nobody knows why. One has to go on, survive, and fight in a world that grows harsher.
- There is **no single cause and no answer.** The three premises of the first draft are gone, and so is every mark that depended on them.
- Difficulty is not tied to the north. Deadly lands lie in every part of the map.
- There is no named interval of days. “Tally day” and “the Harrow” are out of the world. Tally sticks, as things, stay.
- Legendary and mythic things carry proper names. Important opponents and bosses carry proper names.
- Cards, titles, flavour, and pictures refer to the map, its peoples, its geography, and its history.
- The writing: sparse. Plain words for anything that explains a rule. Flavour that is rough, raw, and serious, with room for dry humour, never comic, never ornate. The designer rejects text that reads as filler.

## 2. Where everything is

| File | What it is | State |
|---|---|---|
| `design/world/LORE.md` | The bible. Premise, what is going wrong (everywhere, by realm, by kind of land), what people say is the cause, the eight realms, nobody’s lands, faith and the dead, what happened, people, places, sample lines, rules for card writers. Appendices: survey of the map, hooks and errands, names changed on the map. Last section: names offered for the world. | Settled. |
| `design/world/NAMES.md` | The register of every name that is taken, the bosses with a fixed seat, and a table of which card refers to which name, made from the data. | In line with the bible. |
| `design/world/lore-in-cards.md` | For the designer: proposed renames (none made), the lines for files that were not this job’s, and every flavour line that was changed, old beside new. | New. |
| `design/world/concordance.md` | The evidence: every name and hint in the game, the map, and the catalogue. Written by `make-concordance.js`. | **Not made again.** It shows the lines as they stood before the change. `node design/world/make-concordance.js` rewrites it. |
| `design/world/maps/` | `realms.png`, `lands.png`, `grades.png`. | As before. |
| `design/cards/cards.js`, `design/cards/foes.js`, `design/world/rewards.js`, `design/world/places.js` | The data. Only the fields `flavour` and `line` were changed. | 318 lines changed. |

## 3. The bible in short

1. The land is getting worse in several ways at once, and nobody knows why. Six troubles reach everywhere: hunger, cold, the dead, want of pay and law, sickness, and old things on the roads.
2. Each realm has its own trouble. Sorrowric has sold its tolls and courts. The League has a fever that it denies and debts that nobody pays. Yarrowmark has the winter, and garrisons whose men are walking away. Aldricmark has a boy king and a burnt county. Brockmere is under interdict and its dead walk. The See fights heresy and sells pardons. The Barrow Realm is ruled by a dead earl who collects rent. The Reaver Coast’s host is coming apart, each captain taking land for himself.
3. Each kind of land has its trouble too: old roads where whoever has a chain takes the toll, pilgrim roads where the shrines sell and a saint now and then gets up, battlefields where nobody was buried, mines under water, halls with the roof in.
4. Nineteen speakers explain the decline (each court, the See, the New Words, the Council, soldiers, farmers, miners, witchfinders, old people, and others). Each explains its own corner, something speaks against each, and several pairs cannot both be true. The book never says who is right.
5. The world is called *the land* throughout, so that a name can be set in one place. Ten names are on offer in the last section.

Three years ago the war for the high throne stopped in one autumn, with no winner and no treaty. That year the League stopped lending, the harvest failed a third time, and the dead of the Fallow Furlongs walked. Each realm names a different one of the three as the reason.

## 4. What went into the cards

| File | Lines changed | What |
|---|--:|---|
| `design/cards/cards.js` | 118 | 31 legendary and mythic cards, 87 ordinary ones |
| `design/cards/foes.js` | 112 | 48 enemies (33 bosses, 10 gatekeepers, 5 ordinary) and 64 of their cards |
| `design/world/rewards.js` | 49 | 26 legendary and mythic things of the catalogue, 23 ordinary |
| `design/world/places.js` | 39 | 12 kinds of place, 1 state, and 26 enemy lines brought in step with `foes.js` |

In the built game (`play/game/data/game.js`) this is 203 changed values, all `flavour` or `line`.

How it was checked: a script took everything the four files export before and after, and compared. 318 values differ, all in a flavour field, each one intended. The build and the four checks (`check-wording.js`, `fight.test.js`, `run.test.js`, `check-foes.js`) give the same results as before the change.

## 5. Open, for the designer

1. **The world’s name.** Ten offers in the last section of `LORE.md`.
2. **The renames** in `lore-in-cards.md`, section 1. None was made, because pictures are painted to the names. For bosses a proper name can go into `called` without touching `name` or a picture: Ormund, Cenric, Ceolwulf, Eadgyth, and others.
3. **Any line can be struck.** The old one stands beside it in `lore-in-cards.md`, section 3.
4. **Whether the Hollow King is pinned to High Hall.** Today he is dealt to a free seat, so his line names no place.
5. **The hand-gonne** in `design/world/rewards.js` contradicts “no firearms”. It is in the catalogue only. Not touched.

## 6. Left for other jobs

- `play/game/data/sheet.js` holds the gear of the build. Its five legendary pieces keep their old lines, and three of their cards have none. Proposals: `lore-in-cards.md`, section 2.
- `node play/game/data/make-places.js` has to be run for three new lines of land (garrison, battlefield, ice road) to reach the game. Tried in a copy: it changes these three lines of `play/game/data/places.js` and nothing else.
- `concordance.md` should be made again (see section 2).
- Events (`design/world/events.js`) and quests were not part of this job. Some event texts may still speak the first draft’s language. Nobody has checked them against the settled bible.
- Picture prompts: where a new line names a person or a place, the picture may show it. No prompt was changed.

## 7. To go on writing

1. Look up the realm in `LORE.md`, section 4, or the kind of land in section 2.
2. Look in `NAMES.md`, section 3, how often the name is already used. More than ten things on one name is enough.
3. A new name goes into `NAMES.md` first, with what it is and where.
4. Write the line by the six rules of `LORE.md`, section 11. Then build and run the checks.

## 8. Pitfalls

- A line may say what somebody believes the cause is. No line may say what the cause is.
- Keep evidence and invention apart. The map’s names were dealt by a generator. The persons and past events were invented for the bible, and are fixed only because cards now refer to them.
- The catalogue under `design/` is partly stale. The build is the truth.
- Names in the data use the typographic apostrophe (’). Match with that.
- Sorrow Ferry (807) is a ferry in the data. Do not call it the ford.
- Never state a distance by hand. Use `World.route(G, a, b).days`.
- A boss that can be met in several lands needs a line that is true in all of them. Check its seats in `play/game/MAP.md` before naming a place in its line.
- `check-wording.js` does not read flavour lines. Nothing but a reader catches a bad one.
