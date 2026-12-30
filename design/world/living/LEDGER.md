# The ledger

Step 3 of the living land (`LIVING.md`, section 5). The Journal (key J) has grown into one book with six leaves. The rules are in
`play/game/ledger.js`, what anybody knows before a run begins in `play/game/data/ledger.js`, the screens in `play/game/ui/ledger-view.js`
and `.css`, the check in `play/game/ledger.test.js`. Where this file and the code differ, the code is right.

**The rule of the book: only what you have learned stands in it, with where and when you learned it.** Nothing in it decides anything in
the game, and it asks for no click that was not there before: J opens it where the Journal opened, on the same promises and the same map.

## The six leaves

| Leaf | What is on it |
|---|---|
| **Tidings** | The Journal as it was: your promises, who is after you, the leads (`WAYS.md`), and what realms do (`REALMS.md`), the live map with the way drawn, *Give it up*, ties, loads, Favour. New: every trouble you have heard of as a line of its own, with how old the word is. Chosen, it shows its stages, what comes next and by which day, what it does, and each time you had word of it. The map goes to it |
| **Realms** | The eight realms and their six old quarrels as a drawing. A line is red at war, broken while they muster, pale in a truce, dotted when you have heard nothing. Beside it the chosen realm: ruler, seat, your Favour, how strong it is and why, what it does (its lands at peace, lands won and lost, bounties, wardens, a price on you), its war stage by stage, its other troubles, its rivals, and how many of its lands, towns, and people you know |
| **People** | Rulers, people of note, lords, followers, keepers, strangers, and enemies that ran from you. Each has a mark: alive, no word for 20 days, dead, gone, or not known (a keeper whose town was sacked or emptied). Beside it the picture, and what you know, line by line |
| **Places** | Every place you know by name: how far, when you were last there, its market day, what it holds as you last saw it, what you left there (errands, wares, your price for a load), what is near it, and what happened there |
| **The chart** | The drawn chart of the continent. A land is inked once you have been in it. All else is blank; a place you know in a blank land stands there as a sign with its name. Your road is gold. Whole chart, this realm, this land, or drag and wheel |
| **Chronicle** | Before your time (what your realm tells, and what other realms tell once you have been in a town of theirs), this life by day, and what is still to come as far as you know |

When a run ends, the button *The ledger of this life* opens the Chronicle. The other leaves can be read there too, but for Tidings.

**Keys:** J opens and shuts, Left and Right turn the leaves, Up and Down go through a list, 1 to 3 choose a promise, Esc shuts. The Gauntlet
has no map and no ledger: J does nothing there.

## What a saved run keeps

`S.map.log`, a list of small lists `[day, kind, ids]`, written as things happen: where you came, what you learned of and from where, word of
a trouble, how a fight ended, whom you met, who joined or left, promises made, kept, and broken, which way an enemy ran, who came after you, the leads, what became of a land or of a realm and you, and what your followers did for you (kind `i`, `WORK.md`). The kinds are listed
at the head of `ledger.js`. After 40 to 60 days it is 2 to 3.5 KB of a save of 12 to 18 KB. All the rest is derived from it and from what
the run kept already.

`S.v` stays 5. A run saved before there was a ledger opens one when it is loaded: all it knew then reads "Known before day N", and its road on
the chart begins on that day. Nothing is kept between runs.

## How knowledge ages

- What you heard stays as you heard it, with its day, until better word comes. Better word is a higher grade (rumour, report, seen) or a
  later stage. Each stage then says when you were first told of it.
- **The age of a word** counts from the day the thing happened, not from the day you heard it, as on the map.
- **A rumour** names a realm and a direction, and no place.
- **What comes next** is a span of days, worked out from what the kind of trouble does. When the last of those days is past, it says "By now
  this is likely over", and leaves the Chronicle's list of what is to come.
- **People** are alive as of the last day you had word of them. For rulers that is any word from their realm, for the people of a realm your
  last day in a town of it, for a keeper your last visit. After 20 days (`TUNE.quiet`) the mark is hollow: no word.
- **Places** are shown as you saw them, with the day. What has changed since by the calendar (a new board, new wares) is said, not shown.

## Left out, and why

- **The table of earlier lives, and a chart bought or handed on** (both in the sketches): nothing is kept between runs.
- **Deaths by other hands** were left out here and came with step 7 (`DEATHS.md`): the dead stay among the people with their day, whoever follows a ruler stands after them with the rule that changed, and a quarrel
  that ended with a ruler is drawn as over. All of it once you were told or saw it. In the log they are the kind `i`.
- **The list of signs on the chart:** the signs are those of the map, and only what you know has one.
- **What every person thinks of you:** the game counts Favour by realm, not by person.
- **The chronicle on the end screen itself:** that screen is full. It has a button instead.

## Pictures

The chart is made of two pictures, written by `CHART_LEDGER=1 node design/world/maps/make-chart.js` into `play/game/img/chart/`: the ground
without a road, a sign, or a name (0.5 MB), and the frame with its ornaments (0.13 MB), both 3600 by 2533. Roads, signs, and names are drawn by
the page, because a finished chart would give away what you do not know. **Make them anew when the map changes.**

Seven rulers have prompts for a picture (`art/studio/data/prompts/rulers.json`, `figure/ruler-*`). Until they are painted a figure of the game
stands in, or the arms of the realm where none fits. The people of a realm show its arms, unless they are enemies of the game.
