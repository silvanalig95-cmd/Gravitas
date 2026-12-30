# Rulers and lords who die without you

Step 7 of the living land (`LIVING.md`, section 0, rulings of 30 December): the design, the numbers, and what was measured. The rules are in `play/game/deaths.js`, the words and every number in
`play/game/data/deaths.js`, the screens in `play/game/ui/deaths-view.js`, the check in `play/game/deaths.test.js`. Where this file and the data differ, the data is right.

## The idea in five lines

- **Nobody dies out of nowhere.** Each death follows from a *risk* with a cause, a last day, and odds. Whoever knows of the cause reads the odds beside it.
- **A risk is settled once, on its last day, by dice of the run's seed.** Where you are, what you opened, and how you cut your days change nothing. What you do about the trouble does.
- **Each of seven rulers has a successor of their own, and one rule that changes for the rest of the run.** Some rules help you, some cut both ways.
- **A dead lord leaves the seat to somebody weaker for 13 to 18 days.** Come in time and it is an easier fight for the same land, without the trophy. Come too late and there is another lord, or wardens.
- **You know only what you were told or saw.** A dead ruler you have not heard of still rules in your book, and the new rule holds for you from the day you know of it.

## A. What may cost a ruler their life

| Cause | When it is settled | Odds | What moves it |
|---|---|---|---|
| **Fever** in the capital, while its gate is shut | The day the gate opens, or the town is left empty | 2 in 5 | Physic for the town: 1 in 5. A fever that you end: never |
| **Siege** of the capital (a city, which never falls) | The day the siege ends | 1 in 5 | A letter through the lines: 1 in 10. A war that you end: never |
| **A war lost:** the ruler of the town that falls, or the ruler of the host if it holds. Not the Council, which does not ride | The day the siege ends | 15 in 100 | Whatever decides the siege decides which of the two is at risk. A war that you end: neither |
| **The land with the capital is lost:** you gave it away, or a war took it | 12 days after it was lost | 1 in 2 | It goes back to the realm before that day: never |
| **Nothing but a bad winter:** a ruler lies ill for 8 to 13 days | The last of those days | 1 in 2 | Nothing. About every 20 days there are 35 in 100 for one of the seven |

Only the first death of a ruler counts: whoever follows does not die in the same run. A year of seasons was ruled out, so "winter" is a word of the lore and not of the calendar.

## B. The seven successions

| Realm | Who dies | Without a ruler | Who follows | The one rule from then on |
|---|---|---|---|---|
| **Sevar** | King Tavian II | 10 days | His brother **Tavrel**, his heir by law, who burns the books of the court unread | **Favour** with Sevar changes no price and no board, and nobody pays for your head there. The quarrel with the Reaver Coast is over |
| **League of Valosse** | The Council, all but one | 4 | **Jorent**, first alderman, with twelve keys and three kings' letters | Each errand from a board of its towns pays 10 more coin |
| **Varsk March** | Countess Kelda | 12 | Her son **Odrek**, twelve, a hostage at Dorvel | No wardens on its roads, and nobody pays for your head there |
| **Aldricmark** | King Sigeric the Younger | 2 | His mother **Wynflaed**, now in her own name | A land of hers comes to peace once its lord is beaten and 2 camps are emptied, not 3 |
| **Hendreth** | King Carveth the Silent | 0 | **Talek**, the steward, who goes on saying what the king means | The quarrel with the See is over: Favour with one no longer lowers the other, and there is no more war between them |
| **See of Thessane** | Prince-Bishop Domran | 14 | Canon **Ulvan**, who bought the chair and has to earn it back | Each of its towns sells Favour +1 for 25 coin, once a visit |
| **Reaver Coast** | Sea-king Tavrel | 6 | His nine **captains**, who divide the ships | It pays bounties twice as often |

- **While nobody rules, the realm is 2 weaker** (`REALMS.md`, C). So it pays more bounties, sends fewer wardens, and may give up a border land. That is what the days between are for.
- **Tavrel stands in two rows.** If he inherits Sevar, his old coast loses no one: he is still its sea-king, and is at no risk there again. If he died on his coast first, his sister **Tavra** leaves
  her abbey for the crown of Sevar. The books burn all the same, but the quarrel with the coast goes on.
- **The Barrow King** is dead already and stays as he is. Something of his own would have been a second kind of event beside this one.
- **One rule each, and none of them twice.** Each is asked for in one place of the code, and each is a thing the player already plans with: price, board, wardens, peace, quarrels, Favour, bounties. No rule is only a loss.
  The burned books cut both ways: whoever had an enemy in Sevar is free of it, whoever had a friend there has lost one.
- **No new names.** All eight who may follow stood in the ledger or in the lore before. Canon Ulvan is the one who asks everything twice and writes it down the second time: he has now asked the price of the chair.

## C. How a lord falls

| Cause | Odds | What is seen before it |
|---|---|---|
| **Those under them.** The lord is short of coin, and the men talk after dark | 1 in 2, after 7 to 12 days | Told in towns, with a sign at the seat and the last day |
| **A war that goes over their land** | 1 in 4 when a siege ends | In the panel of that land, beside the other lines of the war |
| **A strong rival wanderer** who comes to the seat | 55 in 100 | Where the rival is, as far as you know |

**Then somebody weaker holds the seat**: a stronger enemy of that land, who is no boss, at one level less than the lord would have. The fight pays as such an enemy does, and leaves the trophy of that enemy, never the one of the dead lord.
The question over the empty seat (`REALMS.md`, B) comes as always, and for the peace of the land the lord counts as beaten from the day you know that they are dead.

**After 13 to 18 days** it is another lord of the same kind of land at full level (7 in 10), or wardens of the realm (3 in 10; never in the Varsk March, whose heir sends none, nor in a land that nobody holds). Wardens let you pass, and nobody fights for that seat any more: its realm keeps the land, and
the question over it does not come. That is the price of being late.

**To whom it does not happen**

- Whoever sits at a seat you have a promise on (a hunt, a letter, a find), or that you asked the harper about. So no promise is ever made empty, and none has to be ended.
- The lord of a seat you stand at, or could reach within a day, also while you are on the way.
- Whoever is dead already or has nobody under them who could think of it (dead, mindless, and bodiless enemies), the lord of a hall that one enemy alone holds, and the seat of a capital.
- A lord who has fallen already, and the lord of a land whose seat you gave away.

## D. What you know of it

- **Word goes by the rules of distance that hold already.** It travels 3 days of road a day. A dead *ruler* is heard of as far as rumours go (20 days of road in a village, 36 in a town, 56 in a city), because a king has
  a name. A dead *lord* only as far as reports go (10, 18, 28). Every town of a realm hears of its own ruler and its own lords.
- **You see it** when you stand in the capital, or in the land of the lord.
- **Told once.** It stands in the tidings of the town, then in the ledger. A tiding of a lord ends when somebody has sat there for 40 days, like all stale word.
- **The ledger:** the dead stay among the people with their day, whoever follows stands after them with the rule, the page of a realm has *Its ruler*, the page of a place has a line, the drawing of the realms shows a quarrel that is
  over, and the chronicle has both days and what is still to come.
- **The map:** a sign at the capital (ill until day N, nobody rules until day N, then the sign of the rule), and at a seat (not obeyed, weaker until day N, a new lord, wardens).
- **The sheets:** one line on the sheet of each town of that realm, one line on the gate of a seat. The names in the panel, in the strip, and in the list of the realms are those you know.
- **No sheet opens by itself.** The one new thing to click is the pardon, a tile among the others of a town.

## E. What was measured

280 runs of the bot on the same seeds, before and after (seeds 1 to 28, each of the ten characters):

| | Before | After |
|---|---|---|
| Fights in a run | 10.63 | 10.51 |
| Lords beaten | 0.56 | 0.58 |
| Coin at the end | 181 | 175 |
| Days (mean, middle) | 74, 47 | 73, 48 |

The differences are smaller than chance (one standard error is about 0.36 fights, 0.04 lords, 9 coin).

| Heard of | All runs | Runs that end before day 40 (119) | Day 40 to 70 (85) | Later (76) |
|---|---|---|---|---|
| A dead ruler | 26% | 1% | **29%** | 61% |
| A dead lord | 47% | 7% | **66%** | 89% |
| A lord who is not obeyed | 40% | | | |
| A ruler who lies ill | 5% | | | |

| Cause | Happened in 280 runs | Heard of |
|---|---|---|
| Ruler: a war lost | 129 | 46 |
| Ruler: a bad winter | 121 | 41 |
| Ruler: fever | 78 | 17 |
| Ruler: siege of the capital | 17 | 0 |
| Ruler: the capital's land lost | 11 | 6 |
| Lord: those under them | 859 | 290 |
| Lord: a war | 412 | 51 |
| Lord: a rival | 8 | 3 |

A few very long runs hold most of what happened: half of all runs end before day 48.

**Whether the odds are kept** (`deaths.test.js`, 80 worlds of 90 days): of rulers at risk by a war 56 of 438 died, by fever 42 of 111, by winter 51 of 109, by siege 7 of 28.

**Sheets on a journey** (`count.js`): with 24 seeds 1.22 for each move by themselves and 0.96 after a click, the same as before. With 6 seeds 1.12 and 0.90 (before: 1.11 and 0.89), which is a handful of sheets in 301 moves.

**The save:** 0.6 kB on average, under 1.6 kB in every run of up to 120 days, 5.5 kB in the longest of the 280 (over 1000 days).

## F. What was changed on the way

- **More of the unrest near the start.** The slots of "not obeyed" were dealt over the whole continent at first, and most of those lords died where nobody the player met could know it. Now two of three fall on seats within 20 days of road of
  the place the run began at. They still do not look at where you are, so nothing is aimed at you.
- **A lord is told of as far as reports go.** At first it was 13 days of road from anywhere. But the head of the tidings says "within 10 days" in a village, and a line below it said 13.
- **Word of a seat marks it on the map.** The leak test found the name of a seat in the tidings that the map did not know.
- **A lord who died unheard of stays a lord in the book.** At first a tiding ("not obeyed until day 41") vanished on the day the lord fell to somebody else, and that gave it away.

## G. What was left out, and why

- **A deed to murder a ruler.** Ruled out.
- **The second death of a realm.** Two successions in one realm would need twice the words, for one run in some hundred.
- **A quarrel over the crown, with sides to take.** That is a trouble of its own, with stages and deeds. The three bids for the chair of the See would be the first to try.
- **Something for the player in each capital at a burial.** Nothing opens by itself, and a sheet that nobody opens is wasted work.
- **Keepers, townsfolk, and rivals.** Rivals die by their own rules (`WANDERERS.md`). A keeper is a person the player comes back to, and that is another decision.
- **Followers who hear of the death of their ruler.** That belongs to the step on followers.

## H. Weak points, and questions for the designer

Weak points:

- **The stand-in is seldom fought by the bot.** 12 were beaten in time in 280 runs, and 2 pardons were bought. It goes there only when hale and within 6 moves. Whether 13 to 18 days feel like a chance or like a taunt has to be played.
- **Rare causes stay rare.** A rival killed 8 lords in 280 runs, a lost capital cost 11 rulers, the siege of a capital 17. They are checked by the test, and hardly seen in play.
- **A short run hears of nothing.** Before day 40 almost nobody has died and been heard of.
- **Talek's and Wynflaed's rules are quiet ones.** A player who has no Favour with the See, or who never makes peace, does not notice them.
- **Pictures.** The 8 who follow are not painted (prompts: `art/studio/data/prompts/deaths.json`). Until then a figure of the game stands in.
- **"15 in 100"** stands beside "2 in 5" and "1 in 4". The project writes odds that are no simple fraction like that, but it reads worse.

Questions:

1. Wardens in the seat of a dead lord let you pass for good. Should you be able to drive them out, at the price of Favour?
2. Should whoever follows a dead lord sometimes be the enemy who ran from you?
3. The burned books of Sevar also free you from a price on your head there. Is that a way out you want to have?
4. The pardon costs 25 coin everywhere. Should it cost more in a run that has much coin, or each time?
5. A ruler whose capital you gave away has 1 in 2 to die of it. That is the one death a player brings about on purpose. Is it too close to a murder?
