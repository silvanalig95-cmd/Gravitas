# The card language

Cards and enemies are data that `fight.js` runs. The player and the enemy use the same language, so an enemy can hold a card the player could own. `fight.test.js` shows small working examples.

## A card

```js
strike: { name: 'Strike', type: 'attack', cost: 1, tier: 0, school: 'common', text: 'Deal {a7}.', fx: [['hit', 7]],
          up: { text: 'Deal {a10}.', fx: [['hit', 10]] } }
```

- `type`: attack, guard, curse, trick, companion, burden. `tier`: 0 common to 4 mythic. `cost`: 0 to 3, or `null` (cannot be played).
- `text`: numbers that grow with the character are written `{a7}` attack, `{g7}` Guard, `{h4}` Hex, `{c5}` companion, `{f6}` Fear. Fixed numbers are written `[4]`, keywords `**Bleed**`.
- `traits`: any of `held`, `once` (gone for the fight), `used` (gone for good), `oath`, `foul`, `litany`.
- `up`: only the fields that change.
- Optional: `unplayed` (effects if still in hand at the end of the round), `onDraw`, `thrown` (when Nerve throws it), `cheaper: [question, cost]`, `needs: question` with `needsText`.
- Enemy cards only: `wind: 'cardId'` (this card winds up, and that one is shown next round), `spoil: 10` (losing that much Body this round stops it), `counter: 2` (each hit on it costs you 2: a card that hits three times pays three times), `hidden: true` (never listed until seen).

## Effects: `fx` is a list

| Effect | Does |
|---|---|
| `['hit', n, {times, pierce, through, holy, dead2}]` | Deal n. `pierce` ignores Armour, `through` ignores Guard, `dead2` doubles against the Dead |
| `['guard', n]` `['keep']` `['guardNext', n]` | Guard now; Guard stays for the next round; Guard next round |
| `['hex', n]` `['hexTimes', k]` `['hexNow']` | Hex ticks every round through Guard |
| `['bleed', n]` `['bleedTimes', k]` `['bleedNow']` | Bleed is lost when the bleeder attacks, then halves |
| `['fear', n]` `['weak', rounds]` `['stall']` `['spoil']` | Fear raises the point where it breaks; Weakened attacks lose 6; Stall skips its round; Spoil stops a wind-up. An enemy card's own number (`spoil: n`) is the one at level 0; it is 1 higher for every 2 levels of the enemy (`RULES.spoilEvery`, `Fight.spoilAt`) |
| `['cut', n]` `['cutNext', n]` `['cutFight', n]` | The enemy's attacks lose n: this round, next round, for the fight |
| `['edge', n]` `['once', n]` `['onceNext', n]` `['guardOnce', n]` | All your attacks this round +n; your next attack +n; first attack next round +n; next guard card +n |
| `['heal', n]` `['pay', n]` `['coin', n]` `['nerve', n]` | Heal; lose Body; coin; Nerve |
| `['draw', n]` `['effort', n]` `['effortNext', n]` `['drawNext', n]` | Cards and Effort, now or next round |
| `['fetch', type, n]` `['again', type]` `['discard', n]` | Take a type from the draw pile; put the last of a type back on top; choose cards to discard |
| `['burden', id, lasting]` `['toss', id]` `['mend', id]` | Put a burden in the player's deck (for good if lasting); remove one from the hand for the fight; for good |
| `['breakGuard', n?]` `['breakNow']` `['doom', rounds, n]` | Remove its Guard; it breaks if it can, whatever its Health is; n damage after some rounds |
| `['litany', n]` `['turn', key, value]` `['power', key, n]` | See below |
| `['if', question, [then], [else]]` `['chance', p, [won], [lost]]` | |
| `['rage', n]` `['bonus', n]` `['pace', n]` `['addCard', id, n]` | Enemy only: rage counter; all its attacks +n for good; more cards a round; shuffle cards into its deck |
| `['calm', n?]` `['toll', n]` | Enemy only: takes n Fear off itself, or all of it; the first attack card you play next round also costs n Nerve |

`turn` keys (this round): `cap` (lose at most n Body), `spared` (a killing blow leaves 1), `untouched`, `hexOnHit`, `noHeal` (the enemy cannot heal), `noWound`, `salt` (Bleed does not halve), `blessed`.
`power` keys (rest of the fight): `edge`, `guard` (each round), `keep` (Guard never fades), `noGuard`, `bleedOnHit`, `caltrops`, `firstAttack` (first attack costs n less), `calm` (Effort when Nerve is spent), `scar` (Body lost before a Wound), `noYield`.

## Growing numbers

An enemy's count (`rage`) already holds the counted cards that lie to the left of the card in the same round, as long as they are not annulled. Guard of an enemy's card is fixed when the card is laid down, except for that count.

`[6, 'wounds', 4, 16]` is 6, plus 4 for each Wound, at most 16 more. Counters: `wounds`, `woundsHand`, `burdens`, `burdensHand`, `dreadHand`, `oaths`, `companionsHand`, `attacks`, `played`, `litany`, `nerve`, `missing` (Body lost), `round`, `gone` (rounds passed), `guard`, `theirGuard`, `theirHex`, `theirBleed`, `theirFear`, `reached` (Body taken this round), `lostBefore` (Health the enemy lost in the round before), `fallen` (members of a band who no longer stand), `held` (rounds held), `coin`, and for enemies `rage`, `men` (men left in a band).

## Questions

`'foeAttacks'`, `'foeIdle'`, `'foeWinding'`, `'foeNoGuard'`, `'foeHalf'`, `'foeBleeding'`, `'attacked'`, `'guarded'`, `'reached'`, `'lostLast'`, `'tookNoneLast'`, `'nerveSpent'`, `'firstRound'`, `'lastCard'`, `'woundHand'`, `'dreadHand'`, `'companionPlayed'`, `'companionHand'`, `'heavyPlayed'`, `'noAttack'`, `'onlyLitany'`, `'dead'`; for enemies `'youGuard'`, `'youNoGuard'`, `'youHurt'`, `'foeHurt'`. `'!x'` is not x, a list means all of them, `{ guard: 10 }` means a counter is at least 10, `{ body: 12 }` means your Body is 12 or less, `{ shows: 15 }` means it shows a blow of 15 or more.

## An enemy

```js
poacher: { name: 'The Poacher', stage: 0, line: '…', habit: '…', body: [40, 6], breakAt: 8, armour: 0, natures: [], pace: 1, grow: 1,
           deck: [['snapshot', 3], ['nock', 2], ['guard', 1]], opens: 'snapshot', yields: 'He takes half your purse.', signature: 'snapshot', trophy: 'poachersshot' }
```

`body: [base, per level]`. Every attack gains `grow` a level. `pace` cards are drawn and shown each round; `paceAt: 3` adds one from level 3. `natures`: `dead`, `bodiless`, `fearless`, `mindless`, `serves`. `band: 3` makes three men with one Body. A boss may change once: `turnAt: .5, turnLine: '…', turnFx: [['pace', 1]]`. `forbids: ['foul']` names a kind of card (a trait) that cannot be played in its fight.

Every enemy of the game also has a plan (`script`), which says what it plays in each round and how that grows; then `pace`, `paceAt`, `hand`, and the deck are not used. The grammar stands at the top of `design/cards/foe-scripts.js`, the built form in `fight.js` under THE PLAN OF AN ENEMY.

If a card needs something that is not here, leave its `fx` out and add `wants: 'what the engine would need'`.

## Rulings added after the first data was written

- **Shown numbers on companion cards.** `{a}` and `{g}` take the companion bonus (Presence) on a companion card, as `hit`, `guard` and `guardNext` do. `{h}` and `{f}` always take their own (Wits for Hex, Presence for Fear).
- **`power` adds.** Playing `['power', 'scar', 10]` twice gives 20, so a power card must be `once` (Once in a fight) unless stacking is meant.
- **`once` and `edge`** add to any hit, a companion's included. **`cut`** is one pool for the round. **`weak 1`** lasts this round only.
- **`startHand`** cards are put in the hand without running `onDraw`.
- **A card without a cost that is not a burden** is allowed: it works by staying in the hand (`unplayed`, Held).
- **Questions about the enemy** exist for `dead` only. Other natures and "enemy Body at or under n" would be new questions.
- **An enemy breaks at once, and the fight goes on.** The whole rule, the tempers and the numbers: `design/escape/ESCAPE.md`; the code: “A BROKEN ENEMY” in fight.js. `check` marks the enemy (`foe.broke` = the round) at the moment its Health is at or below `breaksAt(foe)`, also in the middle of your round. `brokenNow(foe)` answers it, `temperOf(foe)` says how it goes on, and an enemy healed above the point is steady again. As the player reads it: *At or below this Health the enemy breaks. A broken enemy does everything by half, and from the next round on it may get away when a round ends.*
- **Counter answers every hit.** In `OPS.hit` each hit of yours on an enemy with `foe.counter` costs you that much Health, unless `turn.noCounter` is set. A card with `times` or with two `hit` effects that both run pays once for each. (Before, a card paid once however often it hit.) `Fight.previewPlay(S, uid)` gives `me: [before, after]` (your own Health) and `counter` (the part of the loss that is Counter): the fight screen marks that loss on your bar while the card is under the pointer.
- **Everything a broken enemy does is halved, in one place.** Each effect of an enemy's card passes `run`, which halves its amount there (`dullFx`, rounded up, so 1 stays 1); an attack is halved once all that is added to it is counted (`foeBlow`). `DULL` in fight.js names every effect with an amount and where in the effect it stands: **a new effect for enemies with an amount must be added there.** Not halved: what the enemy pays itself, rounds, conditions, the number of hits, Burdens, Weakened, Stalled, and anything of a last stand. `dullText` does the same for the words on a card: it halves an amount in brackets that follows *gains, heals, takes, deals, you lose, Counter* and the like. A new wording needs to be one it knows, or its number on the card stays whole while the effect is halved; `plans.test.js` compares the two.
- **Getting away.** `Fight.flight(S)` gives the state of a broken enemy or null: `{ temper, stand, now, chance, next, held, parts }`. The dice are thrown in `endRound` alone (`runs`), after the enemy's cards and never in the round in which it broke. `preview` plays the end of the round without that throw, so nothing on the screen can tell how it will fall. `Fight.block(S)` is Block the way, `Fight.letGo(S)` lets the enemy go. The fight then ends `'slain'`, `'broke'` with `S.fight.escaped`, or `'broke'` with `S.fight.spared`. All numbers: `RULES.flight`.
- **Voice lines change nothing in a fight.** `design/cards/voices.js` holds what each enemy and each character says, by occasion (`start`, `hurt`, `blow`, `low`, `breaks`, `dies`, `wins`); `data/build.js` brings it in and checks it. fight.js picks the line that stands (`S.fight.voice.now = { who, text, why }`) from a seed of its own, never from the fight's dice: one line as the fight begins and one as it ends, in between at most one line every second round from each side, and no line twice. A text between two stars is a described sound, not speech; `silent: true` is an enemy that says nothing. What is seen when a boss changes (`turnLine`) stands in the boss's box in the same way, as a described moment, until the player's next step.
<!-- EXPANSION 3V begin -->
- **Voice lines: who says what, and when** (fight.js, "VOICE LINES"). Besides the seven occasions above there are:
  your first word to a rival or a pursuer by name (`rival`, `hunted`), to a lord or a keeper of the way (`lord`, `gate`), to the dead, a beast, something uncanny (`dead`, `beast`, `uncanny`), to one enemy alone (`to`), to an enemy that ran from you (`again`);
  your answer to its first word or to what it says in the middle of the fight (`answer`, `retort`); an attack of a fifth of your Health or more blocked completely (`blocked`), your Health at a fifth or less (`low`), a Burden drawn (`burden`), a rare card or one of your own signature cards played (`great`), an Ally that falls (`ally`);
  and the end: it broke (`breaks`), got away (`fled`), was let go (`letgo`), you yield (`yield`). An enemy has three more: `known` (a rival or pursuer who has met you), `again` (it ran from you), `spared` (you let one of its kind go).
  The more particular goes before the more general. No line comes twice in a fight, and none again in a run before 60 others were said. Lines of ours and lines out of old books take turns.
  Only `start`, `hurt`, `blow`, `wins`, and `dies` are needed: **a new character with these five has a word everywhere**, and stays silent on the smaller occasions until it has lines for them.
  Lines: `design/cards/voices.js` (the first ones), `voices-heroes.js` (more for the characters), `voices-books.js` (out of old books, each with its original), `voices-sources.js` (the works, for a list of credits: `DATA.voices.credits`).
  Checks: `voices-lines.test.js`; `data/voices-count.js` (how many lines there are for whom, and what stays silent); `data/voices-originals.py` (every original stands in its book).
- **Outside of a fight** `voice-road.js` chooses the line (its head says who has the word and how often). It draws nothing from the run's dice. The run keeps `S.vox`: the last 60 lines, the last look, the line that stands. An older saved run gets it at the first look.
<!-- EXPANSION 3V end -->


## Stance, Falters, Stays

Three rules of the first playtest of `design/cards/next`. Each is told here as the player meets it, and then as the data writes it.

**Stance (your cards).** A card may have a second effect, written on its own line after the word Stance. That effect happens when you end the round, and only if this card is the last card you played in that round. It happens before the enemy's cards take effect, so Guard it gives blocks this round's attacks, and Health it takes from the enemy counts for this round. The Stance effects of the cards you played before it do not happen. A round in which you play no card has no Stance.

- `stance: [fx]` on a card, beside `fx`. The text names it: `'Gain {g7} Guard. Stance: gain {g4} more Guard.'` (in `design/cards/cards.js` the word is made bold when the data is built). An upgraded form writes `stance` again when the effect changes.
- New effects for it: `['more', n]` (the enemy's attacks deal n more this round), `['turn', 'firstOff']` (the enemy's first attack this round deals no damage), `['turn', 'reflect']` (the enemy's first attack this round hits the enemy instead of you).
- Powers: `['power', 'stance2', 2]` (the Stance effects of the last 2 cards you played happen), `['power', 'habit', 3]` with `['power', 'habitDraw', 1]` (each time a Stance effect happens: 3 Guard, and 1 more card next round).
- Counter `stances` (Stance effects that have happened in this fight), question `'stoodLast'` (a Stance effect happened last round).
- For the screens: `Fight.stance(S)` gives the last card and what ending the round now would do (`{ last, cards, guard, cut, off, back, lose, weak, once, guardNext, draw, effort }`). The event is `'stance'` with the card.

**Falters (enemy attacks).** "Falters 11" on an enemy's attack: if the enemy has lost 11 Health or more this round when the attack is made, the attack deals half its damage, rounded down. Every loss of Health in the round counts, whatever caused it. The count starts again each round. The half is taken first, and what makes the enemy deal less is taken off after it.

- `falter: 11` on an enemy card whose text begins `'**Falters** [11]. '`. `Fight.falters(S, card)` gives `{ need, lost, on }`. A faltered attack shows the half in `Fight.parts` as a part `from: 'falter'`.

**Stays until (enemy cards).** "Stays until you play 3 attack cards in a single round": the enemy plays this card every round, beside what the enemy would play anyway, until you play that many cards of that kind in a single round. The count starts again each round. When you reach it the card stops at once: it does nothing more that round, and it is not played again unless the enemy chooses it again later. It takes the place of a card the enemy would have drawn, so an enemy that has such a card plays 2 cards a round or more.

- `wind: '<its own id>'` with `until: { attackCards: 3 }` or `until: { guardCards: 2 }`. The text begins `'**Stays** until you play [3] attack cards in a single round. '`. A Wind-up that names itself and has a Spoil number (`wind: '<its own id>'`, `spoil: 8`: Grip, Knot in the Hair) is not a card that Stays: it is a Wind-up, stopped by Health taken, and the screen calls it Wind-up and Spoiled. The word Stays is this keyword alone.
- Counters `attackCards`, `guardCards` (cards of that type you played this round) and `stayed` (rounds this card has stayed, for a number that grows: `[4, 'stayed', 2, 10]`). `Fight.until(S, card)` gives `{ what, need, have, stayed }`. Stopping it is the event `'spoiled'`, as for a Wind-up.
- On the screen every card that comes next round stands apart under "Next round", and what ends it has one place, under that card: a meter and a few words, with the whole sentence under the pointer ("Play 3 attack cards this round and neither this round's effect nor next round's card happens. 1 of 3."). A Spoil number is shown the same way ("Deal 8 damage this round and this card is not played. 0 of 8.").

## Added with the third lot of enemies (design/cards/more-foes.md)

One block of added lines in `fight.js`, before `minds`. Nothing older was changed.

- **Counters** for a number: `landed` (the Health the enemy's attacks have taken from you so far this round; it is `foe.landed`, so on an enemy card it counts only what was dealt before that effect runs. Use it in a condition, `{ landed: 1 }`, and not as a number: the card would show “Now 0” until the round ends), `inHand` (the cards in your hand, the card that asks not counted: at the end of a round those you did not play, on your own card those beside it, the same before and after you play it), `laid` (the Hex and Fear on the enemy, added together, and on a card of yours its Bleed as well: an enemy pays its Bleed and halves it as it attacks, so on its own card the Bleed is left out, or the number shown before the round would not be the number dealt).
- **A rule of choice** may ask `youNerve` (you have Nerve), with its words in `WHEN`.
- **A condition for a card**, `answerChanged`: the enemy holds Rage and you have not attacked this round, or it holds none and you have. It is the one question of **Asked Again**, so that the card has one branch and the screen shows its Doubt once.
- `['wage', n]`: n of the coin the enemy has taken in this fight is pay and not loot, **gone for good**. `['coin', -n]` on an enemy card is written to `foe.took` and comes back only from a slain enemy (an enemy that breaks and leaves keeps it); `['coin', -n], ['wage', n]` takes the coin, shows “−n coin” on the fight screen as any taking does, and strikes it from `foe.took`. The card must say so ("You do not get that coin back, even if you slay the enemy").
- `most: n` on a card of yours: a deck holds at most n copies. Rewards and shops stop offering it (`fullOf` in run.js). It stands on every free card that draws 2 or more without a price or a condition.
- A card played this round (`playedIn`) is not shuffled back into the draw pile before the round ends, so free cards that draw cannot go round without end.
- `['quail', n]`: an enemy lays n Fear on itself, the number as written. `['fear', n]` always adds your own Fear bonus (gear, followers, Presence), which is right for your cards and would print a wrong number on an enemy's.
- **An enemy card that remembers the round before** has no counter of its own: `was.attacked` is the enemy's attack, not yours. The Canon's Man keeps your answer in `rage` (`Asked Once` adds 1 if you attacked, `Asked Again` compares with `answerChanged` and takes it off). The fight screen shows it under the enemy as “The enemy’s Rage: 1”. An enemy that does this must not use `rage` for anything else.
- **A card kept off the list.** `hidden: true` on an enemy card (it existed already) is what The False Pilgrim's knife uses: the card is in the deck and is not listed among the enemy's cards until it has been played once.
- **An enemy that ends the fight by its own card** uses `['leaves']`: the enemy is gone at once (it counts as got away; `['leaves', 'peace']` counts as let go, so it pays what an enemy pays that you let go). Like `['breakNow']`, which breaks the enemy whatever its Health is and lets the fight go on, it works only while the enemy has a breaking point (a `breakAt` above 0, which the term `noBreak` sets to 0: on a battlefield the bell and the bread do nothing). The Leper (third Bell) leaves; the Captain Who Ploughs (Break Bread) leaves in peace.

## Expansion 1

The cards of `design/cards/expansion-1.md`. Everything here lives in one block at the end of `fight.js` (headed `EXPANSION 1`); it adds to the tables above and wraps a few functions, and changes no line of them. `cards-exp1.test.js` plays every card of the expansion in both forms.

### A card that stays in play: `lasts`, and the keyword Lasting

A card whose data carries `lasts` does not go to the discard pile when it is played. It goes to `S.fight.inPlay` and carries `since`, the round it was played in. Its `fx` still happens when it is played. The text of such a card begins with the keyword **Lasting** (glossary: `lasting`) and says what makes it leave play.

| Field of `lasts` | Does |
|---|---|
| `each: fx` | Happens at the start of each round after the round in which the card was played, after the hand is drawn and the enemy's cards are shown |
| `after: fx` | Happens at the end of each round, after the enemy's cards were played and before the next round begins |
| `until: question` | Asked when a round ends, about the round that ended. True: the card leaves play |
| `unless: question` | Asked when a round ends. False: the card leaves play |
| `rounds: n` | The card leaves play after its effect has happened n times |
| `anchor: true` | While this card is in play, no other card of yours leaves play |
| `opens: true` | The card begins every fight in play (`since` 0), wherever it lies in the deck |

A card that leaves play goes to the discard pile, or is set aside for the fight if it is `once`. Effects in `each` and `after` that take Health from the enemy use `lose`, not `hit`: they are not attacks, do not trigger Counter and do not use up `once`. A growing number in `each` or `after` is printed with what it comes to now, like any other. The fight view lists the cards in play beside the character (two added lines in `marks()`, `ui/fight-view.js`).

### Other card fields

| Field | Does |
|---|---|
| `lights: question` | The card is lit in the hand when the question holds. For a condition that is not written as an `if` in `fx` (a card that needs something lights when it has it) |
| `stands: 'fight'` `'round'` `'next'` | When the card is played it is listed in `S.fight.standing` (`{ id, up, round }`: 0 for the fight, else the round it holds in), so that the view can show beside the character what still holds |
| `noWound: n` | On a card in the deck (The Marrowall Stone): no Wound is added to the deck in a fight. The maximum Health goes down by n in its place |
| `toTheEnd: true` | On a card in the deck (The Crown Under the Hill): in every fight the enemy does not break and the player cannot yield |

### Effects

| Effect | Does |
|---|---|
| `['hit', n, { then: fx, min: k }]` | After each of these attacks that takes k or more Health (1 where `min` is left out) from the enemy, `fx` happens |
| `['hexFlat', n]` | Hex to which Wits and gear add nothing: for a card in play that applies Hex every round |
| `['stand']` | The enemy cannot break in this fight |
| `['rend', n]` | The enemy's Armour goes down by n for the rest of the fight |
| `['drop']` | Where the enemy shows 2 or more cards, the last of them is not played this round. Not against the Mindless |
| `['stallNext']` `['readNext']` | The enemy is Stalled next round; next round counts as a round you have Read |
| `['bank', n]` | Effort left when the round ends, up to n, is added to the Effort of the next round (`fight.banked` holds how much was carried over, for the simulator's bot) |
| `['recall', what]` | Choose a card of the discard pile and take it into the hand. `what`: a type, `'litany'`, `'any'`, or `'spent'` (a card set aside in this fight). Never a Burden |
| `['holdOne']` | Choose a card of the hand. It counts as Held this round |
| `['stow']` | Choose a card of the hand. It goes on top of the draw pile |
| `['shed']` `['shed1']` | Every Burden in the hand is set aside for the fight, and a card is drawn for each (1 where there was none); one Burden is set aside |
| `['unburden']` | Choose a Burden in the hand, the draw pile, or the discard pile. It leaves the deck for the rest of the run. A Promise cannot be chosen |
| `['mulligan', more]` | The hand goes to the discard pile and as many cards are drawn, plus `more`. Nothing is Thrown |
| `['fetchBound', n]` | Take a Bound card from the draw pile; where there is none, draw n |
| `['slow', n, most]` | The enemy shows n cards fewer each round (at least 1) and the player plays no more than `most` cards a round, for the fight |
| `['keepAll', n]` | The hand is not discarded when a round ends in this fight; n is the size the hand is filled to, which the text names |
| `['payCoin', n]` | The player pays n coin. It is not coin the enemy took, so a win does not return it (`['coin', -n]` does come back on a win) |
| `['stealGuard', n]` | The enemy loses up to n Guard and the player gains as much |
| `['truce']` | The enemy's attacks deal no damage this round, and the player cannot play attack cards for the rest of it |

`turn` keys added: `heavy` (a Heavy card counts as played), `ordered` (Order effects happen without a Companion card), `boundCheap` (Bound cards cost n less), `thorns` (each enemy attack blocked completely costs the enemy n Health), `noEscape` (a broken enemy does not get away this round).
`power` keys added: `chase` (the chance of a broken enemy to get away, −n), `hobble` (that chance −n for each Bleed on the enemy), `noEscape` (the chance is 0), `ransom` (coin if you let the enemy go), `ransomFear` and `ransomCap` (the same coin for each Fear on it, and the most), `parole` (Nerve back if you let it go), `wager` (coin if the fight is won), `allLitany` (every card played counts as a Litany card), `bloodShare` (Health the player's own cards cost is also lost by the enemy), `oath2` (each Oath counts as n).

### Counters

`hand` (other cards in the hand), `theirCards` (cards the enemy shows), `drawPile`, `discardPile`, `lasting` (cards in play), `inplay` (rounds this card has been in play when its effect next happens), `lostNow` (Health lost this round), `wasLost` (Health lost last round), `followers`, `gear`, `deck`, `ups` (upgraded cards in the deck), `free` (cards played this round that cost no Effort), `companions` (Companion cards played this round), `nerveUsed` (Nerve spent in this fight), `left` (cards left in the hand when the last round ended), `attacksLast`, `aheadCards` (cards known for next round), `cleanRounds` (rounds of this fight without loss of Health), `companionsDiscard`, `kept` (rounds this card has been held). `oaths` now counts each Oath `oath2` times.

### Questions

`'afterAttack'`, `'afterGuard'` (the last card played this round), `'firstPlay'`, `'leftmost'`, `'rightmost'` (where this card lies in the hand), `'drawEmpty'`, `'spoiled'` (a prepared card was cancelled this round), `'ahead'` (next round is known), `'attackCard'`, `'guardCard'` (one was played this round), `'noLitany'`, `'noBound'`, `'foeArmoured'`, `'foeQuiet'` (the enemy shows no attack), `'lightDeck'` (15 cards or fewer), `'canLay'` (a Burden other than A Promise is in the hand), `'foeSatOut'` (the enemy did not attack last round), `'unhurt'` (no Health lost in this fight). `'read'` also holds in a round made Read by `readNext`, and `'companionPlayed'` under `ordered`.

### What happens outside the tables

- `flight`: the chance of a broken enemy to get away counts `chase`, `hobble` and `noEscape`.
- `finish`: an enemy you let go pays `ransom` and gives `parole`; a fight won pays `wager`.
- `give`: with a `noWound` card in the deck, a lasting Wound is not added.
- `cost`, `refusal`, `lit`, `if`: these set the card that a question is asked about, so that `leftmost`, `rightmost` and `kept` can answer for one card.
- `choose`: a choice of one card that is answered with no card at all takes the first card offered. A choice among cards that are not in the hand (`recall`) can come up when the hand is empty, and an answer made of cards of the hand is then empty.

## Expansion 2

The cards of `design/cards/expansion-2.js` (why each exists: `design/cards/next/EXPANSION-2.md`). The rules live in one block of `fight.js` headed `EXPANSION 2`, which adds to the tables and wraps `cost`, `play`, `hit`, `lose`, `settle`, `nextRound`, and the playing of the enemy's cards. `cards-exp2.test.js` plays every card and tries every rule as its sentence tells it.

### Words and fields of a card

| Word, field | Does |
|---|---|
| Wind-up of yours: `['windup', fx]` with `spoil: n` | `fx` happens when next round begins (`fight.prep`). If you lose n Health or more in the round in which you prepared it, whatever took it, it is Spoiled. `['windup', fx, { again: true }]` stays prepared and happens every round; `spoiled: 'hand'` brings the card back when it is Spoiled |
| Return: `returns: n` | When n more cards have been played this round, the card goes from the discard pile into the hand and costs 1 Effort less until the round ends. Once each round |
| Forbidden: `['forbid', kind, n, rounds, from]` | Each time the enemy plays a card of the kind (`attack`, `guard`, `other`, `all`), the enemy first loses n Health; Guard does not block it. `rounds`: 1 this round, 2 this and next, 99 the fight; `from: 1` begins next round (`fight.ban`). `['forbidOne', n, rounds]` lets you choose the kind |
| Blessed: `['bless', what, n]` | `what`: `choose`, `this`, `left` (the leftmost card), `hand`, `handGuard`. An attack card deals 3 more with its first attack for each blessing, any other card gives 3 Guard when played (`RULES.blessed`). It stays on that copy until the fight ends (`c.blest`) |
| Trap: `trap: { on, fx, back }` | The card stays in play until the enemy plays what it waits for, and `fx` happens before that card takes effect. `on`: `attack`, `notAttack`, `second` (the second card of the round), `{ hits: n }` (an attack of n or more). `back`: it returns to the hand and does not go to the discard pile |
| Pledge: `['pledge', what, n, fx]` | A promise about next round: `noAttack`, `noGuard`, `maxCards` (n). Kept: `fx` happens when you end that round. A card that breaks it costs 3 Health at once (`RULES.pledge`), and the Pledge is gone. The Oath is not broken by it |
| `schools: [a, b]` | A card of two schools: offered with weight 3 to a character who has both open, and with weight 0.8 to one who has only one of them (a card that does nothing without the other school only once the deck brings what it needs, `data/kin.js`) |
| `token: true` | Never offered, only made by other cards (the Recruit) |
| `onRite: fx` | On an Ally: happens when your Rite leaves the field |
| `firm: true` | On a Rite: it is not broken by the Health you lose |
| `hush: n` | While the card is in the deck: each card costs 1 Effort less, and no more than n cards can be played a round (Carveth's Silence) |
| `bristle: n` | On an enemy's Guard card: n more Guard for each attack card you play this round |

### Effects

| Effect | Does |
|---|---|
| `['fallNow']` | What you have prepared with a Wind-up happens now |
| `['winBack', n]` | Heals up to n Health, but only Health lost this round or last round |
| `['dropGuard', n]` | You lose n Guard (`'all'`, `'half'`). The counter `spentGuard` says how much it was |
| `['purse', most, back]` | You pay up to `most` coin; the counter `paidCoin` says how much. `back`: it comes back if you slay the enemy this round |
| `['price', blood, coin, fx]` | You choose what you pay: Health or coin |
| `['lastly', question, fx]` | `fx` when you end the round, if the question then holds |
| `['credit', min, fx]` | `fx` when you end the round, if your attacks took `min` Health or more in it |
| `['later', r, fx]` | `fx` when the r-th round from now begins (`fight.later`) |
| `['outOfTurn']` `['sameAgain']` `['unlearn']` | The enemy's cards of this round and next round change places; next round the enemy plays the same cards; a card you choose is not played again in this fight. The first two do nothing against the Mindless |
| `['steal', most]` | The last card the enemy shows is not played; if it is an attack, you make it instead, up to `most` damage |
| `['bareNext']` | The enemy begins next round without Guard |
| `['cancelIt']` | Within a Trap: the card that sprang it does nothing |
| `['conjure', id, n]` `['muster', n, up]` | n cards that last until the fight ends go into your hand; `muster` makes Recruits |
| `['hone', all]` `['twin', n]` | A card in your hand (or all) is upgraded for this fight; a card in your hand is copied for this fight, and the copy costs 1 less once |
| `['sift', n]` `['callTop', keep]` `['putBy']` | Look at the top n cards of the draw pile and take one, the others are discarded; name the kind of the top card; a card stays in the hand for next round and costs 1 less |
| `['setAside', fx]` `['throwAll', shed]` | Set aside a card of the hand; discard the whole hand (`shed`: Burdens are set aside) |
| `['fare', free, fx]` | A card of your hand leaves your deck for the rest of the run |
| `['shut', n]` | You can play n more cards this round |
| `['echo']` | The next attack or Guard card you play for 1 Effort or less happens twice |
| `['stanceNow']` `['firstFree']` `['backNext']` | The Stance of the last card you played happens now; the first card of next round costs nothing; this card comes back next round |
| `['giveUp', fx]` | Your Rite is broken, or your Ally falls, and `fx` happens |
| `['either', [[label, fx], …]]` | You choose one of several effects |

The enemy's cards use `['shakeOff']` (half of the Hex and the Bleed on the enemy goes), `['strip']` (the card of yours that has been in play longest goes to the discard pile), `['setBack', n]` (your Rite counts n rounds less), `['taxNext', n]` (your first card next round costs n more), `['blankNext']` (your first attack next round deals no damage), `['banYou', n]` (each attack card you play next round costs you n Health), `['grab']` (the leftmost card in your hand is set aside when the round ends).

<!-- EXPANSION 3O begin -->
### Added for the Ordeals

Questions `poor`: you have less than 10 coin; `alone`: nobody follows you (a companion of an Ordeal does not count as a follower). Fight terms: `openDraw` (so many more cards in your hand when the fight begins), `friend` (somebody at your side with cards of their own: `{ id, name, of, l, plays, learns, rest }`; see `MAP.md`, "The Ordeal"). An Ordeal may also turn a fight around with `leaveAfter`: whoever you hold must live that long, or must be beaten before (`data/stories/README.md`, `hold` and `late`).
<!-- EXPANSION 3O end -->

### What the page is told

Events: `prepared`, `windspoiled`, `forbid`, `forbidden` (the enemy pays: a `lose` follows), `blessed`, `pledge`, `pledgekept`, `pledgebroken`, `trap` (with `by`, the enemy's card), `return`, `lent`, `called`. State the page shows beside the numbers: `fight.prep`, `fight.pledges`, `fight.ban`, `fight.later`, `fight.debt`, `turn.banned`, `turn.blank`.

## Expansion 3: the repairs

The cards of `design/cards/expansion-3r.js` (what each is for now: `WHY` there). The rules live in one block of `fight.js` headed `EXPANSION 3R`.

| Effect, field, question, counter | Does |
|---|---|
| `['guardFlat', n]` | Guard to which Finesse adds nothing. An enemy that plays it has the Guard in the next round |
| `['mist', n, rounds]` | This round and the next ones your attacks deal n more, and your cards give no Guard (`fight.mist`) |
| `['doomGrows', r, n, step, most]` | Doom in r rounds, and `step` more for each Curse card you play before then, `most` more in all |
| `['recallLess', type, less]` `['fetchLess', type, n]` | You choose a card of the type from the discard pile, and it costs less the next time; n cards of the type come from the draw pile and cost 1 less |
| `['shedBurdens']` | The Burdens in your hand leave the fight |
| `['standTo']` | A Companion card from the draw pile, or a Recruit if there is none |
| `['stillHeld']` | Cards with an Unplayed effect stay in the hand when the round ends |
| `['coat', n, hex]` | The next n attacks of yours that take Health also give that much Hex (`pw.coat`, `pw.coatHex`) |
| `['gather', n]` | A card in play counts something for itself; the counter `gathered` reads it |
| `pw.butcher: n` | Each attack of yours that takes 7 Health or more (`RULES.butcherAt`) gives n Bleed |
| `pw.firstEdge: n` | From the next round on, your first attack of each round deals n more |
| `pw.onBreak: n` | When the enemy breaks, it loses n Health at once. Once |
| `pw.trail` | While the enemy Bleeds, it cannot get away |
| `lasts: { attack: [n, fx] }` | On a card in play: `fx` happens with your n-th attack of the round |
| `backTurned` | Question: the enemy is Open or Weakened |
| `effortLeft` `force` `stood` | Counters: Effort you have left; Heavy and Companion cards played this round; the rounds your Rite has stood |

The second laws of the lands are terms of the fight (`crowd`, `hours`, `slowed`, `watch`, `answer`, `bare`, `water`, `rise`, `wall`, `air`, `ice`, `hunger`): MAP.md, “The second law of each kind of land”.
<!-- EXPANSION 3A begin -->
## Expansion 3, part 1: The Long Winter

The cards and the eight enemies of `design/cards/expansion-3a.js`, the gear, followers and events of `data/x3a.js`. The rules live in one block of `fight.js` headed `EXPANSION 3A`. `x3a.test.js` plays every card in both forms and tries every law, every piece of gear and every event as its sentence tells it.

### Words and fields of a card

| Word, field | Does |
|---|---|
| **Frozen** (the only new keyword) | The card costs 1 Effort more until it is played (`c.frost`). A card is Frozen or it is not: it does not stack. `['freezeNext', n]`: the leftmost n cards of the hand become Frozen when next round begins. Burdens and cards that cost no fixed Effort are passed over. Gear with `kit.noFrost` prevents it |
| `lessPer: [counter, per]` | The card costs 1 Effort less for each `per` of the counter (Across the Ice, While It Is Still Warm) |
| `spoilBlow: n` | On an enemy's prepared card: it is Spoiled by one single hit that takes n Health or more, and by nothing else (n grows by 1 every `RULES.spoilEvery` levels) |
## Expansion 3, The Old Things

The cards, the enemies and The Drover are in `design/cards/expansion-3c.js`, the gear, followers and events in `data/x3c.js`. The rules live in one block of `fight.js` headed `EXPANSION 3C`, which adds to the tables and wraps `play`, `hit`, `lose`, `layDown`, `nextRound` and `finish`. `x3c.test.js` plays every card in both forms and tries the rule of every enemy; with `--cards`, `--question` and `--drover` it repeats the playtest.

### The eight enemies: `odd` on the enemy

What an enemy asks of you never stops the round. It has an answer that stands from the start, you may change it until the card that asks takes effect, and `X.preview` is right at every moment for the answer that stands. `X.offer(S)` gives the question and its answers, `X.pickOffer(S, key)` chooses, `X.oddity(S)` gives everything the page shows.

| `odd` | Rule |
|---|---|
| `well` | What You Leave (`so_leave`) heals the enemy 4 for each Effort you have not spent (`unspent`), and you have that much more Effort next round (`['saved', most]`) |
| `fat` | Asks for a Burden of your hand (`turn.give`); given, it leaves your deck for the run (`render`), and the later attacks grow with `rendered`. Not given, the card attacks |
| `shadow` | What You Did (`so_did`) repeats the last card you played this round (`fight.did`: what it dealt and what Guard it gave) |
| `counted` | `counts: true`: only every third card you play against it deals damage (`fight.tally`, kept from round to round; `recount` sets it to 0) |
| `bride` | `offers`: pairs of cards. You choose which of the two is played this round, until you play a card; the other is played next round in its upgraded form |
| `door` | The door opens one step further each round (`foe.ajar`; `ajar` opens it further). `X.goThrough(S)` ends the fight as `left`; where it leads is written in `MAP.md` |
| `mill` | `wheel`: four cards in a circle, one of them played each round. The wheel turns one step when a round begins and one step for each card you play; `turns: n` on a card of the enemy turns it n more |
| `names` | Buys 2 points of an attribute for `14 + 3 × level` coin (`buyName`); they come back when the fight ends |

### Fields of a card

`schools` as in Expansion 2. `thrice: n` with `thriceLess: m` (a power of the deck): the first card you play in each fight takes effect n times more, and you draw m cards fewer in its first round. `stands`: `round` or `fight`, the card is shown beside you while it holds. `needs`: a question that must hold to play it, `needsText` the reason given when it does not. `lights`: when the card lights up in the hand.

### Effects

| Effect | Does |
|---|---|
| `['keepHand']` | The hand is kept when the round ends |
| `['bankFire']` | You choose a card of the hand: it is set aside, comes back when next round begins, and costs nothing in that round (`fight.banked3`) |
| `['coal', n]` | You choose a card of the hand: it costs n less until the fight ends (`c.coal`) |
| `['warmHand', n]` | The cards in the hand cost n less this round (`c.warm = [round, n]`) |
| `['tithe', base, per, most]` | You choose a card of the hand; it is set aside; deals base damage, and per more for each Effort it cost |
| `['onlyFirst', n, always]` | The enemy plays only the first n cards it shows. Not against the Mindless, unless `always` |
| `['bleedEach', n]` | The enemy loses its Bleed in Health, and once more for each Companion card played this round, up to n more times |
| `['thin', n]` | Each card played after this one this round costs n Health |
| `['flatGuard', n]` | n Guard, to which attributes and gear add nothing |
| `['unveilNow']` | The hidden cards of the enemy are shown |
| `['veilNext', n]` `['eatMore', n]` `['onceNextMe', n]` | For the enemy: n more of its cards are hidden next round; it eats n more cards this round; your first attack next round deals n more (or less) |

Counters: `blockedLast` (what your Guard blocked last round), `lastBlow` (Health taken by the last hit), `quietRounds` (rounds in a row without an attack card), `bigHand`, `frozenHand`, `guardTaken`, `riteStood`, `eaten`. Questions: `noAttackLast`, `bigInHand`, `otherCostly`, `otherAny`, `foeStarved`, `foeTookNone`, `foeWholeLast`, `foeWalled`.

### The law of an enemy

`law: { name, text }` holds the words, a field of the enemy does the work, and `Fight.law(S)` tells the page what it comes to in this round (`{ name, text, short, now, hot, icon }`).

| Field | Enemy | Does |
|---|---|---|
| `starves: { need, by, most }` | The Masterless Dogs | They attacked and took less than `need` Health: their attacks deal `by` more. They took it: back to nothing |
| `freezes: n`, `noBleed` | The Frost at Arn | The leftmost n cards become Frozen each round; it cannot gain Bleed |
| `thaws: { wall, falls, per }` | The Thawed | Begins with `wall` Guard, loses `falls` of it a round, deals 1 more for each `per` that is missing |
| `eats: { most, cards }` | The Tithe-Beast | The last card of your round is set aside for the fight, if it lies in the discard pile; its printed cost is added to the enemy's attacks (up to `most`). After `cards` cards it eats no more, so that a long fight never takes your whole deck |
| `farOff: n` | The Sled | Attacks only every n-th round. In the others your attack and Companion cards deal half damage |
| `spoilBlow` on its cards | The Bear | See above |
| `hungers: { need }` | The She-Wolf | Her hunger adds to her attacks and grows; when she takes `need` Health in a round it ends, and she does not attack next round |
| `veils: [[round, n], …]`, `sunrise: n` | The Ninth Night | From that round on the last n cards it shows are hidden. The fight ends after round n and is won (`fight.outlasted`) |

**Hidden cards.** `k.veil` stands on a card the enemy shows: you know that it is there, and not what it is. The forecast (`preview`) leaves it out and says how many are hidden (`unseen`). To your cards it counts as an attack, so that no question gives it away. The first card is never hidden, and neither is one you have been told (`fight.ahead`). It is shown when it is played. The bots try their plays on a copy in which it is the enemy's plain attack.

### Gear that you use

`use: { text, fx, from }` on a piece of gear: a button on the fight screen, once in each fight, for no Effort. It is no card: nothing that counts cards counts it, and attributes add nothing. `from`: not before that round. `Fight.tools(S)` lists the gear with a button and says why one cannot be used, `Fight.useTool(S, id)` uses it, `fight.used[id]` is the round in which it was used. `sim.js` offers the buttons to the bots as the step `use:<id>`.

`use.each: 'round'`: the button is there again in every round (Locking Gauntlet). `use.needs`, `use.needsText`: a question that must hold, and what the button says when it does not. Questions made for it: `canHold` (there is a card in your hand that can be kept). `['herald']`: the enemy's attacks are not played this round, and you cannot play attack cards for the rest of it.

Values of a piece's `kit` that a fight reads besides those of the table: `kinds: n` (when you play the third kind of card in a round, n more Effort in the next), `lode: n` (the n rarest cards of your deck are in your first hand, and with them a Burden if the deck holds one). `node play/game/eight.test.js` checks the eight pieces these were made for.
<!-- EXPANSION 3A end -->
| `['fearFlat', n]` | n Fear, to which Presence adds nothing |
| `['turn', key, n]` with `crossed`, `cap`, `foeCap`, `floorHit`, `firstBlood` | A rule of this round: attack cards also give Guard and Guard cards also deal damage; the most Health you or the enemy can lose; the least any attack deals; the next of the two to lose Health loses n more |
| `['bareAll']` | Nobody has Guard this round, and nobody gains any |
| `['foeNow']` | The enemy's cards take effect now, before you go on |
| `['twiceIn', n]` | The n-th card you play after this one takes effect once more. What takes its place on the field does so once |
| `['warm']` | The cards you play after this one this round go to the top of the draw pile |
| `['mouth', n]` | Each card you play draws a card, up to n times |
| `['swapGuard', most]` | You and the enemy exchange Guard |
| `['plainRound']` | Only attack cards and Guard cards are played this round, by both sides |
| `['peace', n]` | No attack of either side deals damage for n rounds |
| `['dam', n, k, most]` | For n rounds your attacks deal nothing; then the enemy loses all of it at once and k times as much more, up to `most` |
| `['dogs', n, dmg]` | The last n Companion cards of the discard pile take effect again; for each one that is missing, one hit of dmg |
| `['allDown']` | Every Burden is set aside for the fight (`laidDown` counts them) |

New counters: `unspent`, `mirror`, `tally`, `tallyAll`, `ajar`, `wheeled`, `rendered`, `sold`, `sworn`, `bestAttr`, `paidThird`, `theirOdd`, `laidDown`. New questions: `onlyCard`, `thirdPlay`, `mirrorNone`, `renders`. Events for the page: `wheel`, `tally`, `ajar`, `again`, `swapped`, `sold`.
<!-- EXPANSION 3B begin -->
## Expansion 3, The Unburied

The cards and enemies of `design/cards/expansion-3b.js`, the gear, followers and events of `data/x3b.js`. The rules live in one block of `fight.js` headed `EXPANSION 3B`. `x3b.test.js` plays every card in both forms and tries the rule of every enemy.

| Field of a card | Does |
|---|---|
| `struck: fx` | On an Ally: happens each time an attack takes Health from it |
| `saves: true` | On an Ally: if you would die in a round in which it stood beside you, you keep 1 Health, the enemy's attacks deal no more damage to you this round, and the Ally is set aside |
| `lies: fx` | Happens at the start of each round while the card is in your discard pile |
| `lasts: { shuffled: fx }` | Happens each time the discard pile is shuffled into the draw pile |
| `lasts: { played: [type, fx] }` | Happens each time you play a card of that type |
| `lasts: { twoDeeds: true }` | Your Ally does what it does each round twice |
| `fleeting: true` | The card is gone when the round ends |

| Effect | Does |
|---|---|
| `['fearFlat', n]` | Fear to which Presence adds nothing |
| `['inter', fx]` | You choose a card of your discard pile. It is set aside, then `fx` happens |
| `['exhume', n, less, type]` | You take n cards of your choice from the discard pile into your hand, no Burdens. They cost `less` Effort less until the round ends |
| `['ontop']` `['takeTop']` | A card of your choice from the discard pile goes on top of the draw pile; the top card of the discard pile goes into your hand |
| `['copyDown', most]` | A copy of the card goes into the discard pile, for this fight, while there are fewer than `most` of it |
| `['copyLitany', n]` | You choose a Litany card in your hand. n copies of it go into your hand, for this fight |
| `['afterYou']` | The first attack card of the enemy this round deals no damage to you |
| `['power', 'foulHex', n]` `['power', 'nineNights', most]` | For the fight: each Foul card you play gives the enemy n Hex; at the end of each round the enemy gains 1 Hex for each 4 Fear on it, `most` at most |

| Field of an enemy | Does |
|---|---|
| `getsUp: { body, unless }` | The first time it falls it gets up with `body` Health, unless the blow that fells it takes `unless` Health or more |
| `rentBack: share` | It holds cards of yours (`['rent']` takes the top card of the discard pile, `fight.rent`). They come back when it loses that share of its maximum Health in one round (1 / 3: a third), and when the fight ends |
| `burdenHeal`, `burdenToll` | At the end of the round it heals for each Burden in your hand; it loses Health for each Burden you play and each that is set aside. `['sin', n]` puts a Sin of the Dead on top of your draw pile |
| `learns: n` | At half Health it keeps the n attack and Guard cards you have played most often (`fight.tally`) and plays them. The card `m_<id>` is made from yours when it is first asked for; no attack or Guard on it is higher than 12 |
| `voicesOf`, `soloOf` | Three cards with a `voice`. At two thirds and at one third of its Health you choose the voice that plays no more. The last one plays its other card |
| `gifts: true` | A Gift of the House goes into your hand each round. Each one used counts in `fight.gifts` and gives each of its attacks 2 more damage for the rest of the fight, 12 at most |

`['shroud', n]` covers n cards of your next hand for one round (`Fight.covered(S, card)`). `Fight.foeNotes(S)` gives the page what stands beside the enemy about its rule.

Gear reads these keys of `kit`: `eff`, `draw` (each round), `firstDraw` (round 1), `drain` (Health lost at the end of each round), `thirst` (Health lost in a round without an attack card), `noHeal`, `ownHex`, `litany` (at the start), `shuffleGuard`, `burdenGuard`, `allyBody`, `unbind` (at a shrine).
<!-- EXPANSION 3B end -->

<!-- EXPANSION 4E begin -->
## Expansion 4: the Gauntlet

What is new in a stretch of the Gauntlet (`design/gauntlet/GAUNTLET.md`): the rules in `x4e.js`, the words and numbers in `data/x4e.js`. The terms of a fight stand in one block of `fight.js` headed `EXPANSION 4E`. They may be given
to any fight, and hold for both sides unless it says otherwise.

| Term of a fight | Does |
|---|---|
| `blood: n` | The side that first takes Health with an attack deals n more with each attack from then on |
| `firstHit: n` `foeFirst: n` | The first attack of each side in a round deals n more; the second one is for the enemy alone |
| `later: n` | Every attack of a side after its first in a round deals n less |
| `still: n` | In the first n rounds no attack deals damage |
| `guardMore: n` | Every card that gives Guard gives n more |
| `foeMax: n` | The enemy lays down no more than n cards a round (beside `maxPlays`, which is yours) |
| `lessAt: [[from, to, n], ..]` | In these rounds the enemy plays n cards less, below 0: more |
| `breath: n` | A side that made no attack in a round deals n more with each attack in the next |
| `stands: true` | Each side keeps half of the Guard it has left when a round ends |
| `ashes: true` | The first card you play each round is set aside until the fight ends |
| `drawMore: n` `opens: [a, b]` | n more cards each round; a more in round 1 and b less in round 2 |
| `tide: n` | n more Effort in odd rounds, n less in even ones |
| `level: [low, high]` | No card of yours costs less or more |
| `patient: true` | The first card left in your hand stays there, and costs 1 less in the next round |
| `unburied: true` | Once, what would kill you leaves you with 1 Health (`fight.unburied`) |
| `woundPart: p` | The enemy starts without this part of its Health, never below 30% and never at the point where it breaks |
| `light: [ids]` | These cards cost 1 less the first time they are played |

| On a card of a run | Is |
|---|---|
| `mark: 'first'`, `mark: 'light'` | In your hand at the start of every fight; 1 Effort less the first time in a fight. (The third mark is `hold`, as elsewhere.) |
| `lent: n` | It goes back when the lord of stretch n is beaten |
| id `g4-f:<a>:<b>` | One card made of two (`+` after an id: that one was upgraded). It is made when it is first asked for, and again when a saved run is opened (`Run.ALSO.wake`) |

`run.js` asks `Run.ALSO` for what other files add: `fx` (an effect), `words` (what stands on an option for it), `fits` (which cards a sheet of your deck offers for its `why`), `sheets` (how a kind of sheet is answered), `stakes` (the coin of a win, at
the end of the reckoning), `draw` (which cards are offered), `wake`.
<!-- EXPANSION 4E end -->

<!-- EXPANSION 4B begin -->
## Expansion 4, part B: cards of two schools, cards without a school

The cards of `design/cards/expansion-4b.js`. The rules live in one block of `fight.js` headed `EXPANSION 4B`. `x4b.test.js` plays every card in both forms.

| Field of a card | Does |
|---|---|
| `pays: true` | On an Ally: while it stands, the Health your own cards cost you (`['pay', n]`) is lost by the Ally. It falls at 0, and what it could not pay is not charged. Such Health does not count in `ownBlood` |
| `lasts: { gone: fx, goneMost: n }` | Happens each time a card of yours is set aside while this card is in play, n times a round at most. A card marked Once in a fight and a Recruit are set aside when they are played |

| Effect | Does |
|---|---|
| `['power', 'philene', 1]` | For the fight: the first Litany card you play each round makes your Rite do at once what it does each round |
| `['power', 'lastWinter', n]` | Your cards cost n Effort less, and each card you play is set aside (a Rite, an Ally or a Lasting card once it leaves the field). When a round begins with fewer than 5 cards in the draw pile and the discard pile together, these cards return to the discard pile, and the effect ends |
| `['power', 'halvel', 1]` | For the fight: the first card you play each round that costs you 2 Effort or more takes effect twice. What counts is what you pay, not what is printed |

New counter: `ownBlood`, the Health your own cards have cost you in this fight.
<!-- EXPANSION 4B end -->

<!-- EXPANSION 5F begin -->
## Expansion 5, part F: seventy more cards of two schools

The cards of `design/cards/expansion-5f.js`. The rules live in `play/game/x5f.js`, which `fight.js` calls once (block `EXPANSION 5F`). `x5f.test.js` plays every card in both forms, with its condition met and not met.

| Pledge | Broken when |
|---|---|
| `['pledge', 'heavy', 0, fx]` | You end next round without having played a Heavy card |
| `['pledge', 'stance', 0, fx]` | The last card you play next round has no Stance effect that happens |
| `['keepPledges']` | No Pledge, an effect: every Pledge you have made is kept at once and is gone |

| Field of a card in play | Does |
|---|---|
| `lasts: { plays: { q, fx, most } }` | Each time you play a card and the question `q` then holds (`justHeavy`, `justLitany`, …): `fx`, so many times a round at most. Not for the card itself when it is laid down |
| `lasts: { clause: [per, most] }` | So much Hex on the enemy counts as 1 Oath in your deck, so many Oaths at most |
| `lasts: { prince: true }` | Health your own cards cost you does not keep you from being Unmarked |

| Effect | Does |
|---|---|
| `['power', 'bothPay']` | For the fight: a Pledge you break costs its Health and counts as kept all the same |
| `['power', 'notAsked']` | For the fight: what you play as a wolf breaks no Pledge, and does not count for one |
| `['cheapAttacks', n]` | The attack cards in your hand cost n Effort less this round |
| `['litanyFrom', counter, most, per]` | Counts as 1 Litany card played for each `per` of the counter (1 if it is left out), `most` at most |
| `lessPer: [counter, per, most]` | The third number is new: the most Effort the card can cost less |

New questions: `pledged` (a Pledge is to be kept this round), `anyPledge`, `keptNow` (one was kept this round; asked when the round ends), `justHeavy`, `justLitany` (the card just played), `heavyOnOpen` (a Heavy card just played while the enemy is Open or Weakened), `foeBledNow`, `unstruck` and `unstruckLast` (no attack of the enemy took Health this round, last round), `fewLast` (2 cards or fewer last round), `stanceLast` (a Stance effect happened last round), `noLitany`. New counters: `knownShown` (Known cards the enemy shows), `litanyHand`, `foulOther` (the other Foul cards played this round).
<!-- EXPANSION 5F end -->

<!-- EXPANSION 4F begin -->
## The run of the Gauntlet (expansion 4, part F)

The cards are in `design/cards/expansion-4f.js`, the rules of the run in `x4f.js` (`design/gauntlet/GAUNTLET.md`, THE RUN). What the fight itself has to know lives in one block of `fight.js` headed `EXPANSION 4F`. All of it are terms of the fight.

| Term | What it does |
|---|---|
| `plan` `{ id, script }` | In this fight the enemy of that id follows this plan |
| `quits` | The fight is over the moment the enemy breaks: the enemy gets away |
| `breaksBy` n | The enemy breaks at this part of its Health, where its own point is lower |
| `early` `{ effort, draw }` | So much more in round 1 |
| `late` `{ from, pace }` | From that round on the enemy plays so many more cards each round |
| `linger` n | Up to n Guard stay on both sides when a round ends |
| `firstLess` n | Your first attack each round deals n less damage |
| `firstDraw` n | So many cards more (or fewer) in round 1 |
| `rush` `{ to, pace }` | The enemy plays so many more cards each round, up to that round |
| `myHex` n | You start the fight with n Hex on you |

A card with `turnsInto` `{ to, n }` is not finished: after n plays in a run it becomes the other card. `r4m_<id>` is a card of yours in the hand of a rival, where it has no enemy wording (`foeText`) of its own.
<!-- EXPANSION 4F end -->

<!-- EXPANSION 4c begin -->
## Expansion 4, The Drowned Shore

The enemies of `design/cards/expansion-4c.js` and the gear of `data/x4c.js`. The rules live in one block of `fight.js` headed `EXPANSION 4c`. `x4c.test.js` tries the rule of every enemy and every new effect.

| Field of an enemy | Does |
|---|---|
| `lure: { find }` | In a round in which it shows two attacks or more, one of them is false (`k.lure`). Once it has lost `find` Health in the round (`foe.lureAt`), the false one is shown (`k.falseLight`) and is not played. Until then every forecast counts it as an attack |
| `nets: { stay, each, most }` | At the end of each round the card with the highest cost in your hand goes into the net (`fight.net`) for `stay` rounds, then it comes back into your hand for 0 Effort. Each of its attacks deals `each` more damage for each card in the net. No Burden is caught |
| `deep: { into, out }` | In a round in which you have played an attack card you are in the water: its attacks deal `into` more damage. In a round without one they deal `out` less |
| `folk: { start, come, most }` | So many villagers are there (`fight.folk`), and `come` more each round. Each of its attacks deals 1 more damage for each. Each hit of yours that takes Health sends 1 away |
| `breath: { full, back, hurt }` | Each card you play uses 1 breath (`fight.breath`); `back` comes back each round. Without breath each card costs you `hurt` Health |
| `rope: { need, bite }` | At the end of each round the rope goes 1 step to the side with more Guard left (`fight.rope`, above 0 to them). `need` steps to them: you lose `bite` Health and draw 1 card fewer. `need` steps to you: they lose `bite` Health and play 1 card only in the next round |
| `rolls: { per, most }` | Each of its attacks deals 1 more damage for each `per` Health it has lost this round |
| `stakes: { c3, c2, c1, each, from, every }`, `odd: 'stakes'` | It can lose `c3` Health a round while three stakes are in, then `c2`, then `c1`, then there is no limit. Once a round you may pull one out (`offer`, `pickOffer(S, 'pull')`); from round `from` on one comes out by itself every `every` rounds. Each of its attacks deals `each` more damage for each stake that is out |
| `wall: { wall, water }` | What Guard blocks, on either side, is taken off the wall (`fight.wall`). At the end of a round in which it stands at 0 both sides lose `water` Health, less the Guard they have left, and the wall is whole again |
| `tide: { by, from, more }` | In odd rounds every attack, yours and its own, deals `by` less damage, in even rounds `by` more. From round `from` on `more` is added to `by` |

| Effect | Does |
|---|---|
| `['falseOne']` | 1 attack of the enemy, chosen at random, is not played this round |
| `['haul', n]` | You choose a card in your draw pile. In n rounds it comes into your hand and costs 0 Effort in that round (`fight.haul`) |
| `['bothEdge', n]` | Until the round ends every attack deals n more damage, yours and the enemy's |
| `['breach']` | Both sides lose all their Guard. `breached` counts how much that was |
| `['foeStronger', n]` | The enemy's attacks deal n more damage for the rest of the fight |
| `['power', 'stake', n]` `['power', 'ebbflood', n]` | For the fight: n more Effort each round; in even rounds your attacks deal n more damage, in odd rounds your Guard cards give n more Guard |
| `['lureMore', n]` `['netMore', n]` `['folkMore', n]` `['breathTake', n]` `['mendWall', n]` `['tideMore', n]` | What the enemies above do to their own rule |

Counts: `netted`, `folk`, `breathGone`, `tookCoin`, `guardOver` (how much more Guard you have), `lostThisRound` (Health the enemy has lost this round), `breached`. Questions: `inWater`, `noBreath`, `ropeTheirs`, `loose` (2 stakes out or more; also in plans), `wallLow`, `flood` (an even round), `guardAhead`, `drawNotEmpty`.

Gear reads these keys of `kit`: `flood` and `ebb` (your attacks in even and in odd rounds), `dry` (so much Guard stays when a round begins), `tines` (each hit of an attack that hits more than once), `trap` (Guard for each card left in your hand), `leak` (Health lost for each card left in your hand), `gate` (every third round: so much Effort, and 2 cards).
<!-- EXPANSION 4c end -->

<!-- WOLFSKIN begin -->
## The Wolfskin

The cards and The Wolfcoat are in `design/cards/wolfskin.js`, what he says in `design/cards/wolfskin-voices.js`. The rules live in one block of `fight.js` headed `WOLFSKIN`. `wolfskin.test.js` plays both sides of every card in both forms; with `--forms`, `--cards` and `--decks` it repeats the playtest.

**The rule.** A fight begins in human form. **Change**: you take the other form, and every Wolfskin card in your hand and piles turns to its other side. In wolf form each of your attacks deals `RULES.wolfHit` more, and your cards give `RULES.wolfGuard` (three quarters) of their Guard, rounded up. At the end of each round you end as a wolf the **Claim** rises by `RULES.wolfClaim`. When you become a human again, and when the fight ends, you lose Health equal to the Claim (at the end of a fight 1 Health always stays), and it falls to 0. Whoever has a two-sided card in the deck may change once a round for `RULES.wolfPlate` Effort. Cards of other schools do not turn.

**Two entries for one card.** `<id>` is the human side and the only one a deck, a reward, or a shop ever holds; `<id>-wolf` is the wolf side (`side: 'wolf'`, `token: true`). Each names the other in `other`. In a fight the `id` of the card in your hand is the side that is up. When the fight ends every card has its human side up. `Fight.humanId(id)` gives the human side of either.

| State | Is |
|---|---|
| `fight.ws` | `{ wolf, claim, changes, taken, humanRounds, wolfRounds, begin, ease, half, all, skin, when, aside, plate }`. `taken`: the Health the Claim took in this fight. `ease`, `half`, `all`: what the next taking is spared. `skin`: `bear`, `raven` or `old`. `when`: promises for "when you next become a wolf". `aside`: cards that come back then |
| `fight.foe.wolf`, `fight.foe.claim` | The same for an enemy, see below |

| Field of a card | Does |
|---|---|
| `turns: fx` | Happens each time the card turns over in your hand |
| `lasts: { changed: fx }` | Happens each time you change |
| `lasts: { tenth: most, from }` | Counts 1 at the end of each round you end as a human. When you become a wolf it gives 1 Effort and 1 card for each, and leaves play |

| Effect | Does |
|---|---|
| `['change']` `['change', 'free']` `['change', 'keep']` | You change. `free`: the Claim takes nothing and falls to 0. `keep`: it takes nothing and stays |
| `['stay']` | You cannot change for the rest of this round |
| `['claim', n]` `['claim', 'none']` `['doubleClaim']` | The Claim rises by n (falls, below 0), falls to 0, doubles |
| `['begins', n]` | The Claim begins n higher when you next become a wolf |
| `['restClaim']` | It does not rise at the end of this round |
| `['ease', n]` `['easeHalf']` `['easeAll', n]` | The next time the Claim takes Health: n less, half, none, and the enemy loses n for each |
| `['payNow']` | The Claim takes its Health now, and you stay a wolf |
| `['when', q, fx]` | A promise. `wolf`: when you next become a wolf. `wolfNow`: if you become one later this round. `round`: if you change later this round |
| `['atEnd', q, fx, first]` | At the end of the round, if q holds; `first`: before the enemy's cards take effect |
| `['homeAtEnd']` | You become a human before the enemy's cards take effect |
| `['back']` | The card comes back into the hand if you change later this round |
| `['layBy', n, less]` | You choose up to n cards. They come back when you become a wolf and cost `less` less in that round |
| `['turnOne', less]` | You choose a two-sided card of the hand. It turns over until it is played or the round ends |
| `['lessSelf', n]` `['lessTurned']` `['cheapChange', n]` | This card, each card that turned over this round, the plate: costs less this round |
| `['bothNext']` `['backHuman']` | The next two-sided card this round also does what its other side does; comes back human side up |
| `['sate', n, per]` `['sateHex', n, base]` `['shedClaim', base, per, most]` | The Claim falls, and the enemy loses `per` for each, gains Hex, or you draw |
| `['skin', k]` | What you wear: `bear`, `raven`, `old` |
| `['power', k, n]` | `wsFull` your cards give their full Guard as a wolf. `wsGrown` 1 more damage for each Claim, n at most. `wsTrade` the enemy loses n for each Health the Claim takes. `wsRises` it loses n each time the Claim rises. `wsFree` the Claim takes nothing when the fight ends. `wsScab` Guard for Health lost on your turn. `wsNumb` Blood raises the Claim instead |

**Questions:** `wolf`, `human`, `changedNow` (this round), `freshChange` (this is the first card since you changed), `neverChanged`, `claimLow` (2 or less), `wolfStruck` and `manGuarded` (this round), `stoodFast`, `tookLastGuard`, `otherSkin`, `foeWolf`.
**Counters:** `claim`, `claimNow` and `claimAll` (Health it took this round, this fight), `turnedNow`, `changes`, `changesNow`, `humanRounds`, `wolfRounds`, `wsOthers`, `foeClaim`.

**An enemy that changes.** `['change']` in the `fx` of an enemy's card turns the enemy itself: `foe.wolf` is set, each of its attacks deals `RULES.wolfHit` more (its cards show it), and its `foe.claim` rises by 1 each round. When it changes back it loses that much Health, but never its last. `['change', 'free']` lets it off. `foeWolf` and `foeClaim` let a card or a condition of its plan ask for it.

**For the page:** `Fight.formOf(S)` gives everything the plate says, or `null`. `Fight.change(S)` uses the plate, `Fight.changeWhy(S)` says why it cannot be used, `Fight.changeCost(S)` what it costs. `Fight.previewChange(S, uid)` plays the change (without a uid: by the plate) on a copy and says what the Claim would take. `Fight.preview(S).claim` is what it takes at the end of this round. Events: `change` `{ who, wolf, claim }`, `claim` `{ n, claim }`, `turnover` `{ uid, both }`, and `lose` with `why: 'claim'`.
<!-- WOLFSKIN end -->

<!-- WOLFSKIN B begin -->
## The Wolfskin, part 2

What stands around the school: ten enemies (`design/cards/wolfskin-foes.js`), nine pieces of gear, three followers, traits, events, two strangers, a keeper, a town's day (`data/wolfskin-b.js`), an Ordeal (`data/stories/it-is-easy-to-put-on.js`), and a share for the Gauntlet (`data/x4e.js`, `data/x4f.js`, `design/cards/expansion-4f.js`). The rules of a fight live in one block of `fight.js` headed `WOLFSKIN B`, those of the map in one of `run.js`. `wolfskin-b.test.js` tries them.

**An enemy with two forms.** `FOES[id].shape = { beast, man, hit, claim, start, from, free }`: what its forms are called, what the other form adds to each of its attacks, by how much its Claim rises each round, the Claim it begins with, `from: 'beast'` where it begins in that form, `free` where the Claim takes nothing. `foe.wolf` is true while it is in its other form, whatever that is (a raven, a bear). `Fight.foeForm(S)` gives what the plate at its name says. Every number may be `[at level 0, more a level]`. Its second painting is `enemy/<id>-wolf`, or `enemy/<id>-man` where it begins as the animal; until it is painted the first one stays (`foeArt` in `ui/fight-view.js`, the list in `art/studio/data/make-assets.js`).

**What each of them asks.** `FOES[id].wf = { kind, .. }`. The law on the screen (`law`) is filled with the same numbers.

| Kind | Who | Numbers |
|---|---|---|
| `inside` | The Man With the Hair Inside | `owes`: what each attack card of yours that hits the wolf adds to its Claim |
| `twin` | Two Snakes and a Leaf | `heal`: what the weaker snake gets back at the end of a round. `foe.pair`: the Health of the two |
| `paw` | The Hunter With the Paw in His Bag | `more`, `less`: for his attacks, by whether you played more attack cards than others or are a wolf. `foe.looked` turns it round |
| `raven` | The Raven of Sable Lea | `need`: the Health you must lose in a round so that it comes down in the next |
| `soldier` | The Soldier of the Tomb Road | `pieces` of clothes, taken by cards that are no attacks, `each`: what a piece taken this round adds to his attacks |
| `skin` | A Skin With Nobody in It | `tight`: by how much your Claim rises while you wear it. It is `bodiless` for everybody who does not |
| `nine` | The Nine-Year Wolf | `again`: its Claim after it was fed. The third gift ends the fight |
| `evening` | Hrodir the Evening-Wolf | `most`, `each`: how far the fit goes and what each step adds. `tired`, `open`: less from him and more to him afterwards |
| `bodvik` | Bodvik, Who Sleeps Through It | `sleep`: what the man by the embers has left. `hide`: less from each hit on the bear. `back`: more from the bear when you go past it |
| `jarna` | Jarna, Who Comes at Midnight | `every`: midnight comes every so many rounds. `need`: the Health she must lose in that round, or a brother is gone. `tongue`: what the honey costs her |

**Cards they put into your hand** (`wf_meat`, `wf_past`, `wf_honey`): `['meat']` gives a card away and makes the enemy a human, `['past']` lets the attacks of the round take sleep and not Health, `['honey']` leaves you without Guard until the round ends.

**Effects of enemy cards.** `['skinOff']` makes you a human. `['likeYou']` gives the enemy the form you are in. `['clot']` ends its Bleed. `['snare', n]`: the second attack card you play in the next round costs you n Health. `['clothesBack', n]`, `['beam']` (the brothers give nothing in the next round), `['fitOn', n]`.

**Effects of cards of yours.** `['oweNext', n]` you lose n Health at the start of the next round. `['foeMoreNext', n]` each enemy attack of the next round deals n more. `['edgeLess', n]` your attacks deal n less in the next round. `['wear']` you are a wolf now, and may change by the plate. `['raise']` a card that is set aside comes back. `['giveUpOne', fx]` you give a card, and then this happens.

**Questions:** `oddRound`, `bledLately`, `hasFood`, `anySpent`. For the plan of an enemy (`card?name:card`): `wolf`, `tired`, `sits`, `looked`, `bare`, `alone`. **Counters:** `snakes`, `otherCards`, `setAside`.

**Terms of a fight,** for gear, traits and stretches: `wfHide` the first Claim that would take Health takes none, and the Guard of this piece ends. `wfCap` the Claim never rises above it. `wfSpear` more damage against a beast. `wfTorch` a beast begins with Fear. `wfCoat` attacks in odd rounds, Guard in even ones. `wfEvening` 1 less until round 3, n more from round 4. `wfRage` n more at half Health or less. `wfThird` you are a wolf in every third round. `wfSave` once, n Health in place of 0, and a wolf until the end (`fight.wfSaved`). `wfTides` attacks of both sides in odd rounds, Guard of both sides in even ones. `wfLate` what a blow would take is taken a round later (`Fight.wfOwed(S)`).

**On the map.** A follower's `wish.nights`: so many nights in camp, betrayed by a paid bed. A trait's `shut` (kinds of place that sell you nothing), `townHeal`, `lets` (Health for an enemy that got away or was let go). Gear with `saves.max`: what it costs after a fight in which it kept you alive. `school: 'wolf'` in an event's `need.card` and in `remove`.
<!-- WOLFSKIN B end -->

<!-- EXPANSION 5c begin -->
## The Bones

The cards and The Tallyman are in `design/cards/the-bones.js`, what he says in `design/cards/the-bones-voices.js`. The rules live in one block of `fight.js` headed `EXPANSION 5c`, what the bots know of them in one block of `sim.js` with the same heading. `the-bones.test.js` holds every card to the numbers in its own words; with `--heroes`, `--decks`, `--cards`, and `--throws` it measures.

**The rule.** Whoever has a card of the Bones in the deck throws `RULES.bones` (4) knucklebones at the start of each round, after the draw. Each shows 1, 3, 4, or 6; the side underneath is 7 less that number. **Spend** uses a bone up for this round, **Turn** lays it on its other side. **Venus**: all four sides lie there. **Dogs**: two or more ones. A spent bone counts for nothing: no pair, no Venus, no sum.
**Without a card**, once a round, one of two things: a bone is turned, or a bone is spent for `RULES.boneGuard` (1) Effort and gives its number in Guard. That is what the bones are worth to a deck with a single card of the Bones.
**The sides** fall equally often (`RULES.boneOdds`, here `[1, 1, 1, 1]`).
**Saved.** The bones are part of the fight (`fight.kb`) and have a chance of their own (`kb.seed`), made from the seed of the fight. A fight that is loaded throws what it would have thrown, and the cards drawn do not hang on the throws.
**At most** `RULES.bonesMost` (8) bones lie there at once.

| State | Is |
|---|---|
| `fight.kb.b` | The bones: `{ id, n, spent, keep, held, split, temp }`. `n` the side that lies up, `keep` not thrown again next round, `held` the round it was kept for, `split` shows both its sides and counts as 7, `temp` thrown in addition for this round |
| `fight.kb` | also `seed`, `ids`, `more` (bones more in each round), `sum` (the numbers of all bones spent in this fight), `count` (To Ninety-Nine, or `null`), `venus` and `venusAt` (rounds with a Venus, and the last one), `won` and `lost` (stakes), `still` and `ones` (the round in which nothing is thrown again, in which everything shows 1), `last` (the last stake: `{ round, id, kind, was, me, off, foe, won }`), `foe` (the enemy's bones: `{ at: round, l: [n, ..] }`) |
| `fight.turn.kb*` | of this round: `kbUsed` (`'turn'` or `'guard'`, the use without a card), `kbOff` (bones spent), `kbN` (the number of the bone a card is spending), `kbMute` (your attacks deal nothing) |
| `fight.wonBy` | `'bones'` where the fight was won by To Ninety-Nine or Throw for the Field. The enemy counts as slain |

| Field of a card | Does |
|---|---|
| `bones: true` | A card of another school that makes its holder throw (Out of the Bag) |
| `lasts: { house }` `lasts: { spent: fx }` | Only spent bones are thrown again · happens for each bone you spend |
| `venus: n` on a Rite | It counts n rounds more in each round in which you have a Venus |
| `throws: n` on an enemy's card | As it is laid down, n bones are thrown for the enemy. They lie there for the round, and everybody throws in such a fight, with or without a card of the Bones |
| `loads: { to, foul }` on an enemy's card | All of the enemy's bones show `to`, and `foul` instead while you hold a Foul card |

| Effect | Does |
|---|---|
| `['kbSpend', which, fx]` | You spend one bone, then fx. `which`: a side, a list of sides, `'low'` (1, 3), `'middle'` (3, 4), `'high'` (4, 6), or `null`. In fx the counter `bone` is its number |
| `['kbEvery', which, fx, null, once]` | Every bone that shows it is spent, fx for each, or once for all of them (`once`; then `threesNow` is how many there were) |
| `['kbAny', most, fx]` | As many as you like (`most` at the most, or `null`), fx for each |
| `['kbTurn', how, fx]` | `1`: one you choose, `'any'`: as many as you like, `'all'`, `'low'`: all that show 4 or 6, `'high'`: all that show 1 or 3. fx comes after it and sees the bones as they lie then |
| `['kbAgain', how, fx]` | Thrown again: `1`, `'any'`, `'all'` |
| `['kbKeep']` `['kbStill']` | One bone, or none at all, is thrown again next round |
| `['kbCup']` | All are thrown again, and you keep the old throw or the new one |
| `['kbMore', n, round]` | n bones more for the rest of the fight, or for this round |
| `['kbLay', 'one']` `['kbLay', 'all']` | You lay a bone, or each of them, on the side you like |
| `['kbSplit']` `['kbOnes']` | A bone splits · next round everything you throw shows 1 |
| `['kbStake', kind, won, lost]` | `'one'`: you throw a bone, and 4 or 6 wins. `'both'`: you and the enemy throw one, and yours wins if it is not lower. `'rose'`: one of your bones is thrown again and wins if it shows more than before. `'field'`: each throws 4, and the higher sum wins; `'field5'`: you throw 5 |
| `['kbMute']` `['kbHalf']` | Your attacks deal nothing for the rest of the round · you lose half your Health |
| `['kbCount', from]` `['kbWin']` | The count of To Ninety-Nine begins · you win the fight |
| `['power', 'kbFriend']` `['power', 'kbSteady']` | Two throws for each stake, and the better counts · 1 Nerve lays a bone as you like |

**Questions:** `bone`, `hasOne`, `hasThree`, `hasFour`, `hasSix`, `lowBone`, `midBone`, `pair`, `threeAlike`, `venus`, `dogs`, `bonesGone` (all spent), `kbWhole`, `boneRoom`, `stakeLost`, `bonesAhead` and `bonesBehind` (your sum against the enemy's throw), `never`.
**Counters:** `bones`, `boneSum`, `boneLow`, `boneHigh`, `boneKinds`, `ones`, `sixes`, `lows` (1 or 3), `threesNow`, `bone`, `bonesOff` (spent this round), `bonesSpent` (their sum in this fight), `venuses`, `stakesLost`, `theirBones`, `riteStood`.
An event or a piece of gear can use all of them where it has an `fx` or an `if`. They ask about your bones also where an enemy's card uses them.

**An enemy who throws.** His card says so with `throws`, and its effects ask how the two throws compare. What lies there when his card takes effect counts, so turning, laying, and throwing again still change it, and a bone you have spent is missing. The two cards of The Three-Fingered Player (`design/cards/expansion-5.md`) can be written like this:

```js
// Play Me for It: four bones are thrown for each of you. The higher throw takes 2 Effort from the other next round
{ throws: 4, fx: [['if', 'bonesAhead', [['effortNext', 2]], [['if', 'bonesBehind', [['effortNext', -2]]]]]] }   // an enemy with a plan has no Effort to lose: what it loses when your throw is higher is still to be decided
// Loaded, of Course: all his bones show 6, and 1 while you hold a Foul card
{ throws: 4, loads: { to: 6, foul: 1 }, fx: [['hit', [0, 'theirBones', 1]]] }
```

`Fight.bonesOf(S).foe` is the list of what he threw. Nothing draws it yet.

**For the page:** `Fight.bonesOf(S)` gives everything the row says, or `null`. `Fight.useBone(S, 'turn' | 'guard' | 'nerve', id)` is the use without a card, `Fight.boneWhy(S, what)` says why it is closed. `Fight.bonesFor(S, card)` lists the bones a card would use or that fulfil what it asks for. A question about bones is `fight.ask` with `ask.bones`: `'one'`, `'any'` (`ask.none`: no bone is an answer too), `'side'` (`ask.at`, and `ask.left` more after it), `'throw'` (each option has `throw: [[id, n], ..]`); the other options name their bones in `bones`, and `Fight.choose(S, [option.uid])` answers. `Fight.previewPick(S, uid)` is what an answer would do. `Fight.previewPlay` never tells how a throw will fall: it says `maybe`, and `upto` where a question would follow.
Events: `bones` `{ how: 'round' | 'again' | 'cup' | 'more' | 'foe', l: [{ id, n }] }`, `boneturn` `{ l: [{ id, from, to, turned }] }`, `boneoff` `{ id, n }`, `bonekeep` `{ id }`, `bonesplit` `{ id }`, `venus`, `dogs`, and `stake` `{ kind, me, foe, was, won }`.

**One for the Pot** is written and waits for a Kettle (The Alembic, school still): `WAITS.kb_pot` in `design/cards/the-bones.js`. Give `cards()` an api with `KETTLE: true` as soon as the school `still` and the effect `['brew', 'herb' | 'salt' | 'ash']` are there.
<!-- EXPANSION 5c end -->
<!-- EXPANSION 5b begin -->
## The Alembic

The cards and The Alchemist are in `design/cards/still-room.js`, what she says in `design/cards/still-room-voices.js`. The rules live in one block of `fight.js` headed `EXPANSION 5b`, the numbers in `RULES.kettle` (also `Fight.KETTLE`), the plate in `ui/kettle-view.js`. `still-room.test.js` plays every card in both forms; with `--heroes`, `--decks`, `--cards`, `--partner` and `--runs` it repeats the playtest.

**The rule.** Whoever has a card of The Alembic in the deck (or a piece of gear with `kettle: true` in its kit) has a **Kettle** with four places. Cards add ingredients: a **Herb** gives 6 Guard, a **Salt** deals 6 damage, an **Ash** gives the enemy 2 Hex. **Pour**: everything in the Kettle takes effect and is used up, first the Guard, then the Hex, then the damage. Once a round you may pour without a card for 1 Effort. At the end of each round a brew that is not empty steeps: each Herb and each Salt counts for 1 more, each Ash for 1 more after every second round, for four rounds at most. If you lose 8 Health or more in a round, the ingredient you added last spills. What is in the Kettle when the enemy is slain or broken goes into your **Flask** and is in the Kettle when the next fight begins.

What was decided where the design left it open: the count of rounds belongs to the whole brew, so an ingredient that is added late counts as much as the first one, and the count begins anew only when the Kettle is empty. What is added to a full Kettle is lost. The Salt of one Pour is one single hit and no attack: Guard and Armour meet it once, and nothing that helps attacks or Guard cards (attributes, Edge, Stance, Opening) adds to it. Weariness of the fight dulls it like every other effect. What comes out of the Flask begins to steep anew. The Flask works in the Gauntlet as in a journey. If you yield or leave, it is lost. The Kettle never has more than six places.

| State | Is |
|---|---|
| `fight.st` | `{ in, stood, cap, pours, spilt, over, from, last, again, never, once }`. `in`: `'herb'`, `'salt'`, `'ash'` in the order they were added. `stood`: rounds. `over`: how many ran over. `from`: how many came out of the Flask. `last`: the last Pour `{ n, herbs, salts, ashes, one, three, stood, guard, dmg, hex }`. `again`: what takes effect once more when the next round begins. `never`: nothing spills, and it stays from fight to fight. `once`: so many Pours in a fight |
| `fight.foe.st` | The same for an enemy who brews, see below |
| `fight.turn.stPoured` | Pours of this round, by a card or not |
| `me.flask` | `{ in: [...], stood }` or nothing. An event, a follower or a trait may set it between two fights, for instance `{ in: ['herb', 'herb'], stood: 0 }` |
| `me.kit.kettle` | True: you have a Kettle without a card of the school |

| Field of a card | Does |
|---|---|
| `lasts: { stHolds: n }` | While it is in play the Kettle has n more places |
| `lasts: { stSlow: n }` | The brew steeps n rounds more at the end of each round |
| `lasts: { stStay: 1 }` | Each time you pour, 1 ingredient of your choice is not used up |
| `lasts: { stRuns: n }` | What spills or runs over takes effect at once and counts for n more (an Ash for a third of n) |
| `lasts: { stFull: [a, b] }` | A full Kettle pours by itself when the round ends, before the enemy's cards; each Herb and Salt counts for a more, each Ash for b |
| `stNever: n` | The Kettle never spills, what is in it stays from fight to fight (it steeps anew in each), and it can be poured n times in a fight |

| Effect | Does |
|---|---|
| `['stAdd', kind, n]` | Adds n of `'herb'`, `'salt'`, `'ash'`, or `'random'` |
| `['stChoose', n, { not, each, inside, apart }]` | Adds n ingredients of your choice. `not`: kinds that are not offered. `each`: how many of the chosen kind. `inside`: only kinds that are in the Kettle. `apart`: each of them another kind |
| `['stMissing']` `['stFill']` | One of each kind that is not in it; fills it with what you choose |
| `['stPour', { only, herb, salt, ash, more, if, through, again, then }]` | Pours. `only`: `'choose'` or a kind, one ingredient, the rest stays. `herb`, `salt`, `ash`: each counts for so much more. `more: [a, b]`, `if`: a more for each Herb and Salt and b for each Ash, if the brew is `one` kind, all `three`, `fresh`, or `few` (2 or fewer). `through`: Guard does not block the damage. `again`: true or a question, the same brew takes effect once more when the next round begins. `then`: effects that follow |
| `['stSteep', n]` | The brew counts as if it had stood n rounds more |
| `['stSpill', n]` `['stEmpty']` `['stTake', kind]` | The last n spill; all of it is gone; one is taken out (without a kind: you choose) |
| `['stBottle']` | All of it goes into the Flask, whatever becomes of the fight |
| `['stLid']` `['stBank', n]` | Nothing spills this round; n rounds more at the end of this round, if you do not pour |
| `['stEase', n]` `['stRend', n]` | Each of the enemy's attacks deals n less this round; the enemy loses n Armour for the fight |
| `['stMend', n]` `['stFeed', n]` `['stLitany', n]` `['stSoup']` | n Wounds or Dreads are set aside for the fight; n Health for each follower; so many Litany cards; each Companion card played later this round adds an ingredient |
| `['power', 'stStone']` | For the rest of the fight each ingredient counts as all three kinds |

**Questions:** `stFull`, `stEmpty`, `stFresh` (it has not stood a round), `stOne`, `stThree`, `pouredThree` (the last Pour had all three).
**Counters:** `stIn`, `stHerbs`, `stSalts`, `stAshes`, `stKinds`, `stRoom` (free places), `stStood`, `stPours` (this fight), `stPoured` (this round), `stSpilt`, and of the last Pour `poured`, `pouredHerbs`, `pouredSalts`, `pouredAshes`.

**An enemy that brews.** The same effects in the `fx` of an enemy's card work on `foe.st`: `['stAdd', 'salt', 2]` adds, `['stPour']` pours (its Herbs give the enemy Guard, its Salts deal you damage that your Guard blocks, its Ashes give you Hex). Its brew steeps with yours. It loses the ingredient it added last in every round in which it loses `foe.st.spillAt` Health or more (8 if it is not set; 99: it never spills), so the player can spoil a brew by hitting hard. `stChoose` adds a random one for an enemy. `foe.st.stHolds`, `stSlow`, `stStay`, `stRuns` do for it what the Lasting cards do for you. All of these may stand in the data of the enemy, for instance `kettle: { in: ['ash'], spillAt: 99, stHolds: 2 }`; then it has its Kettle from the first round on. The questions and counters above read its own Kettle when an enemy's card or plan asks. Under the enemy a mark says what is in its Kettle and what it would do. For the Kettle of an enemy that stands at the seat of the player (Mother Quill, "The Kettle Is Hers"): a card of the enemy may take from yours with `S.fight.st.in`, which needs one new effect.

**For the page:** `Fight.kettleOf(S, at, who)` gives everything the plate says, or `null` (`at`: `[in, stood]`, the same for another brew; `who`: `'foe'`). `Fight.pour(S)` pours without a card, `Fight.pourWhy(S)` says why that cannot be done, `Fight.pourCost(S)` what it costs. `Fight.previewPour(S, uid)` plays the Pour (without a uid: the one beside the character) on a copy and says what both lose. The options of a question about ingredients carry `kettle: kind`; their `uid` is 1, 2, 3 for Herb, Salt, Ash. Events: `brew` `{ who, k, n }` or `{ over }`, `{ out }`, `{ empty }`; `pour` `{ who, by, n, guard, dmg, hex, stood }` or `{ again }`, `{ lost }`; `spill` `{ who, k }`; `steep` `{ who, n, stood }`; `flask` `{ n, end }`. Each of them carries `st: [in, stood]`, what is in the Kettle afterwards.
<!-- EXPANSION 5b end -->

## Expansion 6, part A: effects of a run that stand in for the map

Effects of `run.js`, not of a card. In the Gauntlet the table `TURNS` (`data/x6a.js`; `design/gauntlet/GAUNTLET.md`, THE PEOPLE OF THE ROAD) puts them in the place of an effect that needs the map. It is
asked for every offer and every option (`Gauntlet.X6A.turn(S, o)`), and changes the words with the effects. Never write one of these into the data of the Journey: write the effect of the map, and give the
table a row if it has none.

| Effect | Does | Stands in for |
|---|---|---|
| `['g6see', { steps }]` `['g6see', { lord: true }]` | Shows what waits at the hidden steps of this stretch (`steps: 2`: and of the next); tells how the lord fights | `reveal`, `law knews` |
| `['g6price', { pct, here }]` | Every price at this market (`here`), or at the next market or keeper, changes by `pct` hundredths | `law kfavour`, `law kword`, `law closing` |
| `['g6name', n]` | In the next 2 fights for each point: n above 0, the enemy starts with 4 Fear; below 0, with 6 Guard | `law krenown` |
| `['g6day', n]` | The lord of this stretch starts with 4 Guard more, and 2 more for each stretch | `law p4wait`, a day that passes |
| `['g6lord', { part }]` `['g6lord', { foresee }]` | The lord of this stretch starts with so much less Health; you see the cards of the first rounds | `w4law`, what a song or a company tells |
| `['g6home']` | Whoever is after you goes home | `law kbehind` |
| `['g6salt']` | No Dread is added to your deck until you have beaten a lord | `carry noDread` |
| `['g6pay', { trophy, tier, type, then }]` | You choose a trophy or a card and give it, and get `then` | `pay` of an offer, `law swap` |
| `['g6unload', load]` | A load leaves your deck | `pay: { k: 'load' }` |
| `['g6left', deed, a]` | A deed of the land you have left | `law lots` |
| `['g6off', how]` | There is no fight with whoever is after you | |
| `['g6took', kind, id, option, deed]` | Remembers whom you met and what you chose. Shows nothing | |

<!-- EXPANSION 5G begin -->
## Expansion 5, part G: cards of two schools

The cards of `design/cards/expansion-5g.js`. The rules live in `x5g.js`, which `fight.js` loads in its block `EXPANSION 5G`. `x5g.test.js` plays every card in both forms, with its conditions met and not met.

| Field of a card | Does |
|---|---|
| `aches: true` | The card counts the Health you lose while it is in your hand (counter `gathered`). Playing it begins the count anew |
| `heavy: fx` | On a Rite: happens each time you play a Heavy card while the Rite stands |
| `lasts: { heavy: fx }` | The same on a card in play |
| `lasts: { stance: fx }` | Happens each time a Stance effect happens, whether at the end of a round or at once |
| `twoStances: true` | On a Rite: while it stands, the Stance effects at the end of a round happen once more |

| Effect | Does |
|---|---|
| `['riteNow']` | Your Rite does at once what it does each round |
| `['holdType', type]` | The cards of that type in your hand count as Held this round |
| `['lastOnceMore', type]` | The last card you played this round takes effect again, if it is of that type |
| `['standAgain', n]` | The Ally that fell stands again with n Health, out of whatever pile its card lies in. Nothing happens if another Ally stands |
| `['dusk', q, fx]` | When the round ends, after the enemy’s cards: fx, if q then holds. The same as in expansion 5, part E; installed here only if it is missing |
| `['winBack', n]` | n may now be a number that grows, as in `['hit', …]` |
| `['power', 'alight', n]` | For the fight: each time you lose Health, the enemy gains as much Fear, n a round at most |
| `['power', 'goesBad', n]` | For the fight: each time the enemy loses Health to Bleed, it gains n Hex |
| `['power', 'tenYears', 1]` | For the fight: a Stance effect happens when the card is played, and not at the end of the round; each time you lose 1 Health |

New questions: `strikesNext` (among the cards the enemy will play next round, as you see them now, is an attack), `endedCurse` (the last card you played in the round before was a Curse card).
New counters: `knownShown` (Known cards the enemy shows), `leftThen` (other cards in your hand; on a Wind-up, the cards that were in it when you ended the round), `handOthers` (other cards in your hand), and `bledLast` and `litanyNow` if expansion 5, part E, is not there.
<!-- EXPANSION 5G end -->
