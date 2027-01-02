# The Gauntlet as a run of five stretches

Decided by the designer on 2 January: a run has a set length of about five stretches and ends with a final boss, and a few things are kept from
run to run. The reason given: "when you constantly get cards, I don't know how much sense it makes to keep going infinitely". This file says what
that means for the rules. What a stretch is made of stays as it is in `GAUNTLET.md`.

## 1. The shape of a run

| Stretch | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| What it is for | You find a direction | You hold on to it | The deck works, the rival holds it against you | Everything you have is needed | What is missing is found, or not |
| Places | early | mid | mid | late | late, the ground of the final boss |
| Ends with | a lord | a lord | a lord, or the rival | a lord, or the rival | **the final boss** |
| After it | extra Effort, 1 of 3 | word reaches the last one | extra Effort, 1 of 3 | word reaches the last one | the end |

- 7 to 9 steps in each stretch, as now: about 38 steps, 27 of them fights.
- The Year turns when stretch 3 begins. Hardships come in stretches 4 and 5, one each. Things to carry come from stretch 1 on, because they must pay before the end.
- The bargain stands after lords 1 to 3 in two cases of five. In stretch 5 there is none: nothing would fall due.
- No theme, no lord, and no scene twice in one run.

## 2. The final boss

- **Known from the first sheet** by name, picture, and one line. Not how this enemy fights: that stays closed until you have met it, as with everyone else.
- **Three parts.** The Health bar is divided in three. When a part is empty, the rest of that blow is lost, the boss takes its next form, and half of your
  Hex and Bleed falls off. So no single blow ends the fight, and a deck that only hits hard once has to do it three times.
- **Each form has a plan and a rule of its own**, shown in the ribbon from the moment it holds. The third is the hardest and the shortest.
- It never breaks. A win by another road (Seven Nails, The Last Page, and so on) ends the form it stands in, and not the fight.
- Six to begin with, all painted already: The Hollow King, The Pale Rider, The Choir Below, The Ninth Night, The Weeping Saint, The Ashen Host. Whoever is the
  final boss of a run is not a lord in it. Bosses made for this alone follow with the next enemies (stage 5d).

**Word reaches the last one.** After lords 2 and 4 you choose between two roads. Each gives you something now, and gives the final boss something for the last
fight. Both are written out in full. The choices stand beside the boss's name for the rest of the run.

## 3. How hard it gets

Enemies grow in three ways at once, and all three are set for five stretches from one table, together with your Effort (`x5e`).

| Stretch | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| Your Effort each round, on average | 3.0 | 3.5 | 3.8 | 4.3 | 4.7 |
| Cards more each round: an enemy | 0 | 0 | 1 | 1 | 2 |
| a stronger enemy | 0 | 1 | 1 | 2 | 2 |
| a lord | 0 | 1 | 1 | 2 | 2 |
| Grade (pay, enemies, events) | 1 | 2 | 2 | 3 | 3 |
| Hardest lord (stage) | 2 | 3 | 3 | 4 | the final boss |

- Levels: a fight adds 3 points and a lord 8, as now; how many points make a level is set by measuring, not by guessing.
- **Aim:** the test player that plays with care wins about 4 runs in 10 on the first grade of difficulty, and no character fewer than 1 in 4 or more than 6 in 10.
  About 1 run in 8 should end in stretch 1 or 2, and about 1 in 4 at the final boss.
- The deck has 26 to 30 cards at the end. Removals and upgrades are not made more frequent: scarcity was asked for.

## 4. What is kept from run to run

Rule: nothing that can be had today is locked. What is kept changes looks, beginnings, and difficulty. It does not make a character plainly stronger.

1. **The kept card.** After a won run you choose one card of the winning deck and one of three special looks for it. From then on that card comes in that look
   in every run, with every character. Ten looks exist. Others, which cannot be found in a run, come with higher winters (below).
2. **Keepsakes.** After the first win with a character, one keepsake, chosen from three. You take one along when you begin. Each opens a choice, and none adds a number:
   begin with one card of a deck that has won in place of a Strike; choose between two final bosses; choose the Year from two; swap the second starting thing
   once; see the lords of all five stretches at the beginning; keep one offer of cards open until the next market; let the rival be one you know; begin
   with the two beginnings you did not take laid out again after the first lord.
3. **Winters.** The grades of difficulty, ten of them, one opened by each win at the last one, for all characters together. Each adds one rule to those before it.
4. **The record.** On the selection screen each character shows whether they have won, and at which winter. Under "All characters" you see all pairs at once.
5. **A lost run** leaves what it leaves today: the one who came before, who may stand on your road with the deck of that day.

**Going on.** After a win you may walk on into a sixth stretch and further, with the enemies growing as they do today. Nothing more is won there but the number.

It is kept in the browser, like the saved run: on the computer where you play. A button writes it out as a line of text and reads it in again, for a second computer.

## 5. What is built where

| Part | Files |
|---|---|
| Length, tables, end, going on | `play/game/gauntlet.js` (`RULES.five`), `x4f.js`, `themes.js`, `scenes.js`, `x5e.js` |
| Final bosses | `design/cards/finals.js`, `play/game/finals.js`, `finals.test.js`, block FINALS in `fight.js` |
| What is kept | `play/game/kept.js`, `data/kept.js`, `ui/kept-view.js` and `.css`, `kept.test.js` |

A run saved before this goes on without an end, as it began (`S.g.len` is missing).
