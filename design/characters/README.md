# The characters of the Gauntlet

One character for every pair of schools that may stand together and has nobody with a story of their own. They can be chosen in the Gauntlet only; the characters with a story (`design/cards/cards.js`, ORIGINS) can be chosen in both modes.

- `list-1.js`, `list-2.js`, `list-3.js`: who they are. Two schools, name, people, Health, coin, attributes, the line under the name, how they look, a card of each school, and the four or five things of which the player chooses one at the start.
- `items.js`: the same pools for the characters with a story.
- `hallmarks.js`: what each character always begins with, beside the thing the player chooses. Everyone of The Sworn Sword has Oathbound; most others have a trait of their own (`own-<character>`), written there with its rule. `play/game/marks.test.js` tries each.
- `names.js`, `places.js`: personal names, where they come from, whose lines out of old books fit them, the painting that stands in until theirs is painted, the wolf they become.
- `lines-1.txt` to `lines-3.txt`: what they say in a fight, and their exchanges with single enemies.
- `talks-story.txt`, `talks-kinds.txt`, `talks.js`: exchanges of the characters with a story, and exchanges between a kind of character and a kind of enemy.
- `wolves-own.js`: the wolves of those who have The Wolfskin. All others share sixteen wolves (`characters.js`, WOLVES); who becomes which one stands in `places.js`.
- `characters.js`: joins all of it. `play/game/data/build.js` brings it into the game as `data.pairs` and `data.voices`.
- `make-prompts.js`: writes `art/studio/data/prompts/characters.json`.
- `check.js`: one character per pair, sums of attributes, things and enemies that exist, lines that can be said.

Oath and Foul never stand together: one Foul card played turns every Oath card of the deck into a Broken Oath for the rest of the run.

After a change: `node play/game/data/build.js`, `node design/characters/make-prompts.js`, `node art/studio/data/make-assets.js`, `node design/characters/check.js`.

A new school needs: one character for each school it may stand with (a line in a `list-*.js`, lines in a `lines-*.txt`, a thing of their own in `hallmarks.js`), and nothing else here.

## Exchanges in a fight

`fight.js`, EXCHANGES: a personal exchange opens the fight with that enemy the first time in a run. One by kind opens about one fight in three, each once in a run. The first line stands at the start, each further one comes with the player's next step. An enemy that breaks, or the end of the fight, cuts it off.
