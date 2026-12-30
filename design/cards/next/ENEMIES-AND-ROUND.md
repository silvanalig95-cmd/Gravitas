# Enemies that keep up, and more to answer in a round

## Built: every enemy has a plan

Decided after play: against an enemy with 3 cards every round the fight was much better, more interesting, and more balanced. So no enemy of the
game draws from a deck any more, in the Journey and in the Gauntlet alike. Each of the 101 has a plan written by hand in
`design/cards/foe-scripts.js`, in the manner of Slay the Spire: a row of cards for each round, the rows in their order, others from half Health down.

- **2 or 3 cards a round**, 1 more from level 5 on, more in the later stretches of the Gauntlet, 5 at most.
- **Hardly ever nothing but blows.** In 5598 rounds played by the test: 2.8 cards a round, an attack in 95%, Guard in 88%, an attack and something else in 88%.
- **The cards fit each other.** What an enemy lays on you in one round, it uses in another. Some rows answer you: many cards played in a round, coin in your purse, Health you lost.
- **The stronger the enemy, the rarer the cards.** Lords also play rare and legendary cards of your own schools.
- **Nothing is explained before the fight.** The sheet with the enemy's cards shows only what it has played. How it fights is told once you have met it.
- **Balanced by play.** `tune-foes.js` plays each enemy against real decks of three moments of a run and sets how much its attacks deal and how much Health it has. The aim is the share of
  your maximum Health a fight costs: an ordinary enemy 10%, 20%, 34% at levels 0, 3, 6; a gatekeeper 18%, 31%, 48%; a boss 26%, 41%, 58%.
- A plan is checked by `play/game/plans.test.js`: the number of cards, the mix of a round, that each card exists and does something.

## On trial: a round played card by card

Built as a switch, off by default: *Menu*, then *Rounds*. It holds from the next fight on, in the Journey and in the Gauntlet.

- You play a card, then the enemy plays its next one, from left to right. When you end the round, the enemy plays what it has left. The next card of the enemy is marked *Next*, and what it has played is dimmed.
- The enemy gains Guard only when it plays the card that gives it, not when the round begins.
- Nerve spent and a Rite released are no cards, and the enemy does not answer them.

What the bot's fights say (`tune-foes.js --look --exchange`, every enemy, 5 decks each; the share of your maximum Health a fight costs at levels 0, 3, 6):

| | you, then the enemy | card by card, the same numbers | card by card, as built |
|---|---|---|---|
| ordinary | 9, 22, 26% | 24, 40, 41% | 16, 30, 41% |
| gatekeeper | 20, 38, 49% | 32, 44, 45% | 21, 31, 45% |
| boss | 32, 49, 60% | 37, 58, 57% | 26, 44, 57% |

With the same numbers it is much harder early on: one card of Guard is all you have when the first blow comes. So the enemy's attacks deal 2 less up to level 3 and 1 less at levels 4 and 5 (`RULES.exchangeHit`).
Fights are about half a round to a round shorter, as the enemy's Guard comes later. The order of your cards matters more, and what matters less is a long turn: from the third or fourth card on the enemy has nothing
left to answer with. If the trial is kept, that is the next thing to settle (for example, the enemy's cards spread over your turn, or one more card for a long turn).

# Ideas from before the plans

Nothing here is decided, except where a line says "being built". The question behind them: a deck with a few good
rewards plays about seven cards a round, and the enemy still plays one or two. The numbers can be balanced and the fight feels one-sided
all the same. So an enemy has to grow in what it does, and the round needs more moments in which it answers.

## How an enemy grows

1. **More cards a round.** *Being built for The Gauntlet.* Lords and strong enemies play one card more from the second stretch, everyone
   from the third, and so on up to five. Health and damage grow more slowly in return.
2. **The Answer.** The enemy answers after every fifth card you play in a round: it draws one more card and shows it at once. A small
   counter beside its cards says how many of your cards are left until then. Playing much is still strong, and it is now a decision.
   Later enemies answer after four cards, or after three.
3. **What they learn.** Between two stretches of The Gauntlet you are shown three cards, and you choose which of them every enemy ahead
   adds to its deck. You draft for yourself and against yourself.
4. **Arms that can be broken.** An enemy carries one or two things you can see: a tower shield, a censer, a whip. Each gives it something
   every round, and each breaks when one of your blows is large enough. This gives a Heavy deck a purpose of its own.
5. **Company.** A second enemy steps in at round three or four, announced from round one. The strongest effect of all, and the dearest:
   the fight screen has room for one opponent.

## More to answer in a round

6. **Parry.** Spoil exists only on a Wind-up. Large ordinary attacks could carry it too: make the enemy lose enough Health this round,
   and the blow does not land. Attack becomes a way to defend.
7. **The order of blows.** The enemy's cards already land from left to right. A few of your cards could be laid *between* two of them:
   Guard that stands only for the second blow and is worth twice as much, or a strike before the third.
8. **It goes first.** Some enemies land one marked card before you play anything. The mark is shown the round before, so Guard kept back
   from last round has a use.
9. **It has seen this before.** An enemy that watches what you open with: open two rounds in a row with the same kind of card, and it
   prepares for that kind in the third. The one who ran and turns up again starts the fight already knowing it.

## What I would try first

The Answer (2) on lords and in The Gauntlet, then Parry (6), then What they learn (3). The first closes the gap in cards directly and
costs one counter on the screen. The second uses a rule every player already knows. The third exists only in The Gauntlet and gives that
mode a decision the journey does not have. Company (5) and The order of blows (7) are larger work, and worth it only if these are not enough.

What each needs before it is kept: a trial with the simulator for all characters, with a plain deck and with one that draws a lot, and
the share of rounds in which the player had more than one sensible play.
