# Ordeals: how a story is written

One file for each story, `<id>.js`, with `module.exports = { … }` and nothing but plain data in it. The rules that play it are in `play/game/ordeal.js`; they name no story and hold no
sentence of one, so every text here can be exchanged without touching them. The page draws a story in one small panel, from `Run.ordealNow(S)`.

**To add a story:** copy `six-sacks.js` (for everybody) or `who-paid.js` (an opening), change it, then

```
node play/game/data/check-stories.js      what breaks the form, one line each
node play/game/data/build.js              puts it into data/game.js
node play/game/ordeal.test.js             plays every story
```

Nothing else has to be registered. A character with an `opening` of their own begins a run with it. A character without one begins with a story of the pool.

**The words.** One plain sentence for a goal, a fact, or a rule. Say what it means and what it does. No semicolons, no dashes, no exclamation marks. Numbers stand in brackets: `[3]`. Names of
cards, traits, and enemies stand in `**`. `line` is the place for one sentence of flavour, and it may stay empty.

**A longer text comes from a real work and stays close to it.** A step, a beat, a scene of `after`, and an end may each carry one `passage: { text, original, source }`: up to 90 words, the passage of the work that
they stay close to, and where it stands (work, translator, chapter, number at Project Gutenberg). The check refuses a passage without an original or a source. `{part}` works in `text`. The goal says what
to do in any case: nobody has to read a passage to know it.

## The head

| Key | What it is |
|---|---|
| `id` | The name of the file |
| `kind` | `opening` (belongs to a character), `run` (what this run left behind), `decline` (the world), `return` (somebody comes back or needs you), `inner` (a crisis: it is never offered as a choice, it happens). Two of a kind never come in a row |
| `hero` | Only for an opening: the id of the character, or a list |
| `later` | Only for an opening: the kind it counts as when it comes to somebody else, or later in a run. Without it, it stays with its characters and only begins a run |
| `again` | `true`: once every other story has been told, it may come again, with other places and another answer. For what can happen twice: a famine, a siege, a plague |
| `title` | Up to 28 characters |
| `asks` | One sentence: what the story asks of you. It is shown where you choose between two stories |
| `art` | The id of a picture (`event/<id>`), or nothing. A step and a beat may have their own. `a\|b`: `a` if it is painted, else `b`; only `a` is put on the Studio's list, and its prompt goes into `art/studio/data/prompts/` |
| `needs` | `{ when: conditions, trouble: ['harvest', …] }`: only then it comes; with `trouble` it happens to you where such a trouble is |
| `leaves`, `grows` | `leaves: 'annik'` says who is left over at the end. A story with `grows: ['annik']` may then grow out of it |
| `cast` | The places (below) |
| `truth` | `{ ask, of: { a: '…', b: '…', c: '…' } }`: one question and three answers. One is drawn at the beginning, and the page never gets it before it is known |
| `measure` | The one thing you watch (below) |
| `companion` | `{ id, name, of, plays, more }`: somebody who learns your cards with the trait `of` and plays `plays` of them in a fight; one more in the last fight from `more` cards on. `fixed: true`: only what the story teaches (`teach`), nothing from your deck |
| `facts` | Up to 3 sentences that are always shown. `{ say, if }` for one that is shown only sometimes |
| `rules` | What holds while the story lasts (below) |
| `round` | `{ at: ['a','b','c'], more: ['d'], need: 3 }`: places that each need so much of the store. `more` joins them once the flag `more` is set |
| `first`, `steps` | The way through the story (below) |
| `beats` | What comes on the road (below), 3 to 6 |
| `ends` | Three of them (below) |
| `after` | Beats that come after the end: `gone` (you come to a village that was abandoned), and every one that the effect `later` names |

**A part of `cast`:** `aunt: { place: 'town', days: [5, 7], from: 'court', apart: 2 }`. `days`: fewest and most days from where the story begins, or from the part `from`. `apart`: at least so many days from every
other part. Where the land has no such place, the days are stretched. A story of the pool whose parts cannot be filled does not come.
`place` is one of `town` (any), `village`, `city` (no village), `shrine`, `smith`, `healer`, `crossing`.

**In every sentence:** `{aunt}` the name of the place, `{aunt.days}` "6 days", `{aunt.land}` its land, `{here}` where you stand, `{measure}` the measure as a number, `{answer}` the answer or "Not known yet.",
`{least}` the place of the round that got the least, `{learned.annik}` the cards a companion has learned.

## The measure

| `form` | What it is | Its keys |
|---|---|---|
| `person` | Somebody with Health | `name, unit, from, most, zero` |
| `store` | Something that shrinks | the same |
| `collection` | The cards a companion has learned | `name, unit` |
| `scales` | Two sides that fill | `name, sides: ['For you', 'Against you']` |

`units`: the plural, where it is not `unit` with an s. `zero` names the end that comes when it is at 0. Every change has a name, and the player can read all of them: that is why `measure`, `sell`, and `weigh` do not pass the check without one.

## Rules while it lasts

| Key | What it does |
|---|---|
| `say` | The sentence for the player. Every rule needs one. A rule may be a sentence only |
| `days: 1` | Each road takes so many days more (while its `if` holds) |
| `terms: { … }` | Holds in every fight except the last (the terms of a fight: `EFFECTS.md`) |
| `on: 'camp'`, `fx` | After each camp |
| `on: 'yield'`, `fx` | Each time you yield |
| `on: 'win'`, `fx` | Each fight you win |
| `on: 'town'`, `fx` | Each time you come to a town |
| `on: 'road'`, `fx` | Each time you come to a place that is no town |
| `on: 'renown'`, `fx` | Once for each Renown you gain |
| `on: ['road', 'town']` | Several moments at once |
| `if` | Conditions for `fx` and `terms` |

## Steps

A step is a goal at a place. It stands until it is done, and never runs out.

**Every decision is answered** (since 1 January). A step with choices at its place, a beat, and the choice between two Ordeals hold the character: the window has no way out, and you can neither travel nor camp until you
have chosen. The map says it before you go there. Two ways are left open. Where none of the choices can be paid, you may go on: a beat is then over, and a step waits for you. And a step with `later` lets you come back with more.

| Key | What it is |
|---|---|
| `goal` | One sentence: what to do |
| `at` | A part, a list of parts (any of them), or `'least'` |
| `done` | With a list of parts: `{ smith: 'flag:iron' }`. While this holds, that place is no longer a goal. A step that you stay in has itself as `next` |
| `choices` | Up to 3. They are open while you stand at the place. Without choices, arriving is enough |
| `later` | While this holds, you may come back to the place with more, and the decision does not hold you: `'at=cross,measure<3'`. Only for a step that says so in its goal |
| `next` | Where it goes on: a step, `'end'`, `'end:<id>'`, or one for each answer: `{ father: 'debt', aunt: 'guards', wrong: 'merchant' }` |
| `tells: true` | Here the answer is told. Beats that always come and have not come yet come first |
| `each: true` | The step of a `round`: it stands until every place was asked, or the store is empty |
| `facts`, `art`, `line` | As in the head. Facts of the story and of the step together: 3 |
| `passage` | `{ text, original, source }`: a longer text from a real work (above) |

**A choice:** `{ say, does: ['…'], fx: [[…]], fight: { … }, to: 'step', if, out, need, foul }`.
`does` says in one to three sentences everything that happens; the check compares it with `fx`, `fight`, and `to`. A choice that cannot be paid is shown closed, with the reason.
`to` leads on as `next` does; the first end whose condition holds comes with `'end'`. In a beat, a choice without `to` leaves the step as it is.
`fight: { foe, name, lvl, terms, last, each: { per: 'lost', term: 'extraBody', n: 8 }, win: fx, yield: fx }`: `lvl` is added to the level enemies have now. `last`: the last fight; nobody yields, and later stories are harder.
`each`: `n` of a term for each one of a condition word, or a list of such. `{ per: 'flag', of: 'wolfsbane', term, n }` counts a flag. `win` and `yield` are effects. Where you yield, the step stays, unless `yield` is given.
`terms` may carry `name`, `rule`, and `what: 'rule of this fight'`: the fight then shows them in place of the engine's words. `{rounds}` in `rule` is the number of rounds after which the enemy leaves.
`hold: { lost: 'end:dead', said, dead }`: whoever you fight must still live when the rounds of `terms.leaveAfter` are over. Then you have won, and it goes on with `to`. If you slay them, it goes on with `lost`. It needs `noBreak`, and it pays nothing (`hold-him-fast.js`).
`late: { to: 'end:inside', said }`: the other way round. Whoever you fight must be beaten before those rounds are over. If they are not, it goes on with `late.to` (`the-wall-that-falls.js`).
`terms.deck: '<companion>'`: the enemy fights with what the companion learned from you.

## Beats

A small thing on the road: one sentence and 2 or 3 choices. Those with `always` come (2 at most), and 2 of the others are drawn.

| Key | What it is |
|---|---|
| `when` | `start`: at once. `night`: after a night in camp, or after 3 moves. `camp`: after a night in camp. `town`: in a town. `road`: anywhere else. `half`: half of the way to the first goal is done. `near`: the goal is a day away. `fight`: after a fight you won |
| `always` | It always comes |
| `must` | One choice must cost nothing, so that it can always be answered (see “Every decision is answered”) |
| `any` | It may also come after the answer was told |
| `if` | Conditions |
| `goal`, `choices`, `art`, `line`, `passage` | As in a step |

A choice with the effect `clue` needs `out: { father: 'wrong', aunt: 'wrong', wrong: 'father' }`: which wrong answer is ruled out, for each answer that may be the true one. Whichever is true, the
clues of a story must be able to rule out both wrong ones. A clue that would only repeat another rules out the other wrong answer, and once the answer is
known no more clues are offered.

## Effects (`fx`)

| Effect | What it does |
|---|---|
| `['clue']` | Rules out the wrong answer that `out` names |
| `['answer']` | The answer is known |
| `['measure', n, 'name']` | Changes a person or a store by n; `'all'` empties it |
| `['weigh', 'a', 'name']` | Puts something on side `a` or `b` of the scales |
| `['sell', n, coin, 'name']` | n (or `'all'`) of the store go, for so much coin each |
| `['give', n, enough, part]` | n of the store go to this place of the round. `enough`: it is content with so many. `part`: another place than the one you stand in |
| `['learn', { from: 'deck', n, how }]` | You choose n cards of your deck that the companion learns. `from: 'school'`: from the school instead. `how`: "in Vindar" |
| `['forget', n]` | You choose n of the last cards the companion learned |
| `['rests', n]` | The companion plays no card in your next n fights |
| `['harder', n]` | The last fight is n levels harder |
| `['flag', 'name', value]` | Remembers something. `watch`: nothing is stolen at night. `more`: the round has its other places too |
| `['later', 'id', [8, 12]]` | The scene `id` of `after` comes in 8 to 12 moves |
| `['hunted', 'foul', { did: 'confessed to a murder' }]` | Somebody comes after you, for a cause of `data/ways.js` |
| `['joins', 'annik', n]` | The companion becomes a follower and plays n cards in a fight |
| `['shut', part]` | The villages of that land are shut to you |
| `['teach', card, 'in Vindar']` | The companion learns this card, whatever its kind |
| `['empty', part]` | This place is abandoned for the rest of the run. With a scene `after.gone`, that scene comes when you see it again |
| `['coin', n]` `['body', n]` `['heal', n]` `['nerve', n]` `['max', n]` | Coin, Health (`body` for a loss), Nerve, maximum Health |
| `['burden', id]` `['mend', id, n]` | A Burden goes into your deck, or out of it |
| `['card', id]` `['cards', { … }]` `['upgrade', { n }]` `['remove', { n }]` | A card, a choice of cards, an upgrade, a card out of your deck |
| `['gear', id]` `['gears', { … }]` | Gear, or a choice of it |
| `['trait', id]` `['untrait', id]` | A trait, with its card, comes or goes |
| `['follower', id]` | Somebody joins you, if you have room |
| `['reveal', n]` | n unknown sites are shown |

## Conditions (`if`, `when`)

`word`, `word:of`, `word=3`, `word>=3`, `word<3`; `!` in front turns one around; with a comma, all must hold.

| Word | What it is |
|---|---|
| `measure` | The measure as a number (scales: side a less side b) |
| `side:a` | How much lies on one side of the scales |
| `truth=aunt` | The answer. Only where it has been told: the check cannot see that for you |
| `known`, `knew` | The answer is known; it was known before it was told |
| `flag:name` | What `flag` remembered, also `flag:name>=2` |
| `served`, `lost` | How many places of the round got enough, or too little |
| `at=a` | You stand at this part |
| `coin`, `health` | Your coin; your Health in percent |
| `followers`, `room` | How many follow you; how many more could |
| `trait:id`, `hero:id` | You have the trait; you are this character |
| `watch` | A follower keeps watch in camp, or the flag `watch` is set |
| `learnable` | How many cards of your deck the companion could still learn |
| `alive:foe` | This rival of the road is alive |

## The Gauntlet (`g`)

The same story is told in the Gauntlet, where there is no map (`../../x6b.js`, `design/gauntlet/GAUNTLET.md`). Its places lie on the road: one stands in the place of a step of this stretch or of a later one. Its scenes, choices, answers,
and ends are the same. Only what speaks of days, of roads, or of entering a town needs a second form.

`g: { … }` on anything that is written as `{ … }` (a rule, a step, a choice, an end, the head): what stands in it is laid over the first form. `g: false`: this does not exist in the Gauntlet. A rule that has nothing but `g` exists only there.
`{chapel}, {chapel.days} away` becomes `{chapel}, in the next stretch` by itself, and "on the map" nothing of this is seen.

| Key | What it is |
|---|---|
| `on` | There are more moments in the Gauntlet: `slain` (you killed the enemy), `let` (it broke, and you let it go), `long` (the fight lasted longer than 4 rounds), `strong` (a stronger enemy is killed), `trade` (each time you paid for something at a market or a keeper), `stretch` (a new stretch begins). `town` is a market, a keeper, or somebody with a job. `road` is every other step without a fight, `renown` a stronger enemy or a lord you beat. `camp`, `win`, and `yield` are the same |
| `once: true` | A rule that counts once in each stretch |
| `most: 3` | Of a step with several places: so many of them come at first, the last of `at` always as the last one. If you have not enough by then, more of them come |
| `later` | As on the map. Without it, no decision can be put off: "Walk on" is offered only where not one of the choices can be paid |

A rule should be a reason to fight or to trade differently, and not a tax on walking. `check-stories.js` reads both forms. In the Gauntlet's it also refuses a rule, a choice, or a change that speaks of days, towns, inns, or the map.

## Ends

`closed: { when: 'measure<3', title, name, rule, life, changes: ['…'], fx: [[…]] }`. Three of them. The conditions must leave no gap and fit no two ends at once; `when: 'named'` is an end that only a choice
(`to: 'end:closed'`) or `zero` reaches. `changes`: up to 3 sentences on what is different from now on. `name`, `rule`: the lasting mark on the character. `life`: one line for the story of their life.
`passage`: as in a step. `none: true`: no place of the round got anything, whatever was given. A follower, a trait, or a card that only an end gives stands in `play/game/data/x3o.js` and `design/cards/expansion-3o.js`, or in `x4a.js` and `expansion-4a.js` beside them.
A card's `flavour` in quotation marks is a line of the story's work: the game then shows the work when the card is hovered. `said`: the original, where the line was modernised.
**No deadline**: a story never fails because days have passed. What presses is something that is used up (strength, water, words), and there is always a way to win some of it back.
