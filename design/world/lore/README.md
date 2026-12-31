# The great book of the land

The history, peoples, houses, persons, places, faith, customs, and quarrels of the world of Gravitas, as a reference for whoever writes cards, events, Ordeals, keepers, enemies, gear, and laws. It is meant for the writers. Nothing in it has to be shown to a player as it stands.

It builds on `../LORE.md` (what holds) and `../NAMES.md` (how things are called). Where this book and `LORE.md` differ, `LORE.md` is right, and the place belongs in [[conflicts]]. Where the book and the map differ, the map is right.

## Where to look

| You need | Read |
|---|---|
| something to make a card, event, or enemy out of, now | [[hooks]]: more than 250 seeds, sorted by what they are for |
| what is going on in the land, who wants what, and what happens next | [[tensions]] |
| what happened when, and what people were doing that year | [[history]]: a table of years, the ages, a list of small dated things, the years that have a name, the last sixty years one by one, the nine days of the Long Night |
| a realm from the inside: rule, money, law, army, lords, towns, how people live, whispers | [[realm-sevar]] · [[realm-valosse]] · [[realm-varsk]] · [[realm-aldricmark]] · [[realm-hendreth]] · [[realm-thessane]] · [[realm-barrow]] · [[realm-reavers]] · [[nobodys-lands]] |
| a battle, a siege, a treaty, a debt out of a war | [[wars-and-treaties]] |
| who is descended from whom, and who has a claim to what | [[houses]] |
| a person: years, face, wants, secrets, debts | [[persons]] |
| an ordinary person of a certain country, now: ninety of them, and names that are still free | the chapters *Ten people without a title* and *Names to use* in the realm files |
| what people know of the character whom a player leads | [[persons#Those whom one can be]] |
| a guild, order, company, sect, or band, and how it treats a stranger | [[factions]] |
| saints, heresies, hexes, prayers, and how the dead behave | [[faith-and-the-dead]] |
| beasts, spirits, wights, wells, stones | [[old-things]] |
| what a thing costs, what one eats, how one swears, how a trial goes | [[life]] |
| how far it is, who carries what, what is dear where | [[trade-and-roads]] |
| what one sees first on arriving at any place that has a name on the map | [[places]] |
| the story behind a piece of gear, or a thing worth stealing | [[relics-and-things]] |
| whether a name exists, and where | [[register]] |

## The marks

- `[known]` stands in the game or in `LORE.md`. It may not be changed here.
- `[true]` is new and holds from now on. **A paragraph without a mark is `[true]`.**
- `[told]` is what people say. It may be false, and other people say something else. Use it in the mouth of the person who would say it.
- `[open]` is left open on purpose. No text answers it.

A reference such as `[[persons#Kelda]]` leads to the heading *Kelda* in `persons.md`. A line that begins with *Pattern:* names the piece of real history on which a chapter is modelled. It is for the writer only.

## Six rules

1. **Nobody knows why the land is getting worse.** This book gives everything a cause that a person of the land could name, except that. No text says it, and none hints that somebody is behind it. There is no cure.
2. **What people believe may contradict itself.** Say who believes it.
3. **No cause, person, or place comes alone.** Take one more thing from the section that you are using than you need, a name, a price, a custom, and it will hang together with the rest.
4. **The lord of a seat is dealt anew in every run.** The book therefore names only the family that has a right to a seat ([[houses#Lesser houses worth knowing]]). The great persons (kings, bishops, captains) are the same in every run.
5. **The living map has the last word.** [[tensions]] says what would happen if nobody interfered. If a war breaks out elsewhere in a run, the text has to be able to bear it. The safest are things that have already happened.
6. **The world has no name, Cenric’s son has none either, and the Night Mother is not explained.**

## Quotations

Every quoted law, prayer, saying, and song is adapted from a real old work, whose author and translator are out of copyright, and the source stands beside it. A new text needs a new quotation or its own plain words. No line may be invented and set in quotation marks as if it were old. Where somebody of the book speaks in quotation marks without a source, that is a person’s own remark and not a quotation from a work.

## When something is changed or added

1. Write it into the file to which it belongs, with its mark. New dates go into the table in [[history]] if the whole land knows of them.
2. Enter new names in [[register]].
3. Run `nice -n 10 node design/world/lore/check.js`. It checks that each reference leads somewhere, that nobody acts before his birth or after his death, that every name is in the register, and that every place is on the map. With `--names` it lists new names that are close to others.
4. If it contradicts the game, enter it in [[conflicts]]. Do not change the game from here.

`places.md` was written with the help of the map’s list of names. If the map gets new names, `check.js` says which are missing.
