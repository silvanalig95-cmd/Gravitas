# Followers with work, and work in camp

Step 7 of the living land (`LIVING.md`, section 11, system G, and section 12, K): the design, the numbers, and what was measured. The rules are in `play/game/work.js`, the words and every number in
`play/game/data/work.js`, the screens in `play/game/ui/work-view.js`, the check in `play/game/work.test.js`. Where this file and the data differ, the data is right. Holdings are not part of it.

## The idea in five lines

- **You send one follower away to do one thing.** Their Companion card leaves your deck, their gifts do not count, and they keep their place. Your fights are harder now, for something later.
- **Six kinds of work, and each follower is good at one of them.** Whoever is good at it runs half the risk and does it better. Gold signs say so, everywhere the same.
- **Two chances stand on every tile: to be taken, and to come late,** with what makes them on the pointer. What you know of the way counts: Deadly and Dangerous lands, troubles, held places, rough ways.
- **Whoever is taken is not gone.** You have 10 days to buy them back, to fight for them, or to let them go.
- **In camp each follower does one thing that night.** What they did last time is what they do. One click is one night, as before.

## A. The six kinds of work

| | What it does | For whoever is good at it | Risk, before the way |
|---|---|---|---|
| **Scout a land** | 5 days there. The kind of every site is known, you hear its news as of that day, and in your next 2 fights there you see what the enemy will play for 3 rounds | 3 days there. You know what waits at every site, and see it in 3 fights | 6 |
| **Carry goods** | A promise to bring something: kept, with half its coin. Or 1 of your loads is sold where the price is best | All its coin. All your loads of that kind | 7 |
| **Carry word** | A promise to bring word: kept, with half its coin. Or the next step of a lead: they ask whoever knows more, and the place is marked | All its coin | 4 |
| **Hold them up** | Whoever follows you falls 4 days further behind, on a day that is named | 7 days, which is mostly enough to lose your trail | 16 |
| **Go ahead** | In a town they wait up to 6 days for you: Health (a third of your maximum) and Nerve +1 when you come, and everything costs 15% less on that visit | Half of your maximum, and 30% less | 4 |
| **Get in first** | At a held place they wait up to 6 days: the enemy there plays no card in round 1 | The enemy starts with 6 Hex as well | 20 |

- **One follower at a time.** With two away the choice would be whom to leave at home, and the strip would become a list.
- **Go ahead** and **Get in first** give nothing unless you come: they are there one day after they could be, so you cannot send them and walk in beside them. Whoever arrives first finds them on the road, and they are simply back.
- **The return day is fixed when they leave,** and they find you wherever you are by then. That is a simplification (see the weak points).
- The way is the same as for you, by the same days. The longest way out is 9 days.
- Nothing is sent from a fight, a sheet, or while somebody is away. The Gauntlet has none of it.

**Who is good at what.** Scout: Hound, Torchbearer, Hound-Keeper, Raven, Poacher's Daughter, Cunning Woman, Pale Horse. Carry goods: Pack Mule, Pedlar, Journeyman Smith, Destrier. Carry word: Pilgrim, Herb-Wife,
Hedge-Priest, Gleeman, Abbess of Saint Hild's. Hold them up: Hired Blade, Levy Spearman, Moneylender's Bruiser, Poor Knight, Catchpole. Go ahead: Squire, Camp Follower, Alewife, Plague Doctor. Get in first: Gutter Boy,
Sexton, Runaway Novice, Quiet Woman. The Straggler does three things and none of them well. Beasts do one thing. The Hostage would not come back, the Hungry Child does not leave you, and a boy is not sent through a Deadly land.

**What comes home with them.** Away for 5 days or more, a follower brings something of their own: the Hired Blade 9 coin, the Hound Health, the Gleeman Renown, the Plague Doctor a load of physic, the Hedge-Priest takes
a Guilt out of your deck, the Cunning Woman puts Hex on your next enemy. And **after 2 works that were done** (the Squire and the Runaway Novice after 1) their Companion card is upgraded, as it is when you fight them free. So a follower
who is weak in a fight becomes stronger by being away from it.

## B. The two chances

**Taken** is the sum of the work's own risk, 9 for each Deadly land on the way, 3 for each Dangerous one, 6 for each trouble you have heard of in a land on the way, and 2 for each held place you know of (8 at most).
Half of that for whoever is good at the work. Never under 2 or over 60. **Late** (1 to 3 days) is 10, 4 for each rough way (20 at most), and 8 for each trouble, 45 at most.

Both are one throw from the seed of the run, the day they left, who, and what. No page can change it, and sending somebody else is another throw. Over 2400 throws for each of four kinds of work, both came as often as was shown (within 3 in 100).

**Taken** means held at the nearest enemies' camp, or at the place itself where they got in. The strip turns red. Three answers, on a sheet that only you open:

| | Price | What it gives |
|---|---|---|
| **Pay** | 12, 18, 26, or 36 coin, by their rarity, from wherever you are | They are back today |
| **Go there and fight** | The way, and the fight | They are free, and their card is upgraded |
| **Leave them** | The follower | Their place is free |

After 10 days they are gone. A promise they carried is always yours again, with the day it had.

## C. Work in camp

One row for each follower stands above the nights on the one camp sheet. The numbers of the nights follow at once. Without followers the sheet is what it was.

| | Anybody who can | Whoever is good at it |
|---|---|---|
| **Forage** | Health +2 more each night (+1 in a land where the harvest failed) | +4 |
| **Keep watch** | 5% less risk each night | 9% less |
| **Mend** | One Footsore, Dread, or Fenwater leaves your deck | A Wound or a Pox as well |
| **Train you** | One card counts as upgraded in your next fight | Two cards. Select it again for others |
| **What fits one follower alone** | Squire: 6 Guard. Smith: 1 more damage with each attack. Cunning Woman: 4 Hex. Quiet Woman: 4 Fear. All in your next fight. Gleeman: Nerve +1. Raven: one site near you. Catchpole: whoever attacks the camp plays no card in round 1. The Pilgrim, the Hedge-Priest, the Novice, and the Abbess pray: a Guilt, a Doubt, or a Dread leaves your deck | |

A follower has three things to choose from at most, mostly two. Mending and praying work once a camp, not once a night. A watch counts as a lantern does: before a land halves the risk, and not at all in a land at peace, where the button says 0%. A camp that is attacked in its first night gives none of it.

## D. What a run keeps

`S.map.work`, made when first needed: who is away with their two chances, their day, and what they carry; how many works each has done; what each does in camp; what the last camp left for the next fight; the lands that were scouted;
and a few lines that are still to be said or written down. Under 1 kB. A run saved before loads without it, and `S.v` stays 5. The ledger's log has the kind `wk` for it, and `ledger.test.js` holds each line against what the run knows:
what the throw will be is not shown anywhere, only how likely it is.

## E. What was measured

300 runs of the bot (`sim.js`: 10 characters, seeds 1 to 30) on the game before this step and after it, on the same seeds. ± is one standard error. *Never* and *always* are the same bot, told to send nobody at all, or
whoever can go, to whatever comes first, each time it could; both work in camp.

| | Before | Now | The same run, now less before | Never sends | Always sends |
|---|---|---|---|---|---|
| Fights in a run | 11.0 (median 11) | 11.2 (median 11) | +0.1 ±0.3 | 11.3 | 11.0 |
| Lords beaten | 0.57 | 0.59 | +0.01 ±0.03 | 0.63 | 0.61 |
| Coin at the end | 191 (median 160) | 190 (median 153) | −1 ±8 | 199 | 179 |
| Moves, median | 31 | 31 | | 31 | 32 |
| Days, median | 47 | 48 | | 47 | 47 |
| Save, bytes | 17,520 | 17,980, of it 68 for this step | +460 ±430 | 17,820 | 18,970 |

**For the bot, sending gains nothing on average.** Whoever never sends does as well, or a little better: always sending against never is −0.3 ±0.3 fights and −20 ±9 coin, most of it paid for followers who were held (the
bot always buys them back). So nobody has to send, and nobody should send without a reason. The bot with its simple reasons sent 389 times in 300 runs: 152 to carry word, 85 to scout, 70 ahead, 53 with goods, 25 to get in
first, 4 to hold somebody up. 27 were taken and 25 of them bought back (the run ended for the other 2). 58 came late. 9 of 25 who were to get in first were met too early, because the bot does not wait.

**The same state, each answer.** 182 states from played runs (up to day 80), 23 of them looked at twice, where somebody could be sent. From each, every kind of work that was offered and "nobody" were played on 3 times with the same dice, for 15 moves
or until death. Nobody else was sent afterwards. After the answer less after "nobody":

| | States | Fights | Coin | Still alive | Better, worse than nobody |
|---|---|---|---|---|---|
| Scout a land | 22 | −0.1 ±0.3 | −10 ±8 | −0.11 ±0.07 | 32%, 59% |
| Carry goods: a load | 37 | +0.1 ±0.2 | +16 ±7 | 0.00 ±0.05 | 57%, 43% |
| Carry goods: a promise | 35 | +1.6 ±0.5 | +50 ±14 | −0.04 ±0.09 | 69%, 31% |
| Carry word: a promise | 37 | +0.5 ±0.4 | +6 ±12 | −0.01 ±0.06 | 65%, 32% |
| Carry word: a lead | 25 | −0.2 ±0.2 | −2 ±7 | −0.01 ±0.04 | 40%, 52% |
| Hold them up | 14 | −0.5 ±0.3 | −6 ±6 | −0.10 ±0.06 | 29%, 64% |
| Go ahead, while hurt | 28 | −0.4 ±0.3 | −18 ±9 | +0.02 ±0.05 | 54%, 46% |
| Get in first | 25 | −0.5 ±0.3 | −23 ±13 | −0.01 ±0.06 | 44%, 56% |

- **No answer is the best nearly always.** Nobody was best in 77 of the 205 looks. With 2.4 answers in each on average, chance would give about 85.
- **Sent blindly, a follower costs about what they bring.** That was the aim: the gain has to come from choosing the day, and here nobody chose. What scouting, a lead, or a bed are worth to somebody who plans by them, a bot cannot say.
- **A promise to bring goods is the strongest,** and the bot makes it look stronger than it is: with nobody sent it walks there itself, and has fewer fights on the way in 15 moves. It is worth a second look when people have played.
- *Go ahead* first gave a quarter of your Health, and 40% when they are good at it. Over 44 states it was worse than nobody in 59%. It gives a third and a half now.

**In camp.** 29 states with a camp ahead, each kind of work done in every camp for 15 moves, 3 times: what the bot does (watch where the risk is 15% or more, else forage) was best in 16, always watching in 9, all others together in 4.
None was better than another by more than chance, and a fixed habit is seldom the best.

**Sheets that open by themselves:** 1.11 before, 1.13 now for each move (36 runs). A follower who comes home opens none. What opens is the sheet with cards for a promise that was kept, as it always did.

**The save:** a run that is under way keeps 100 to 330 bytes for all of it, and the test holds it under 900.

## F. What was left out, and why

- **Following a rival.** You would know where they are, and there is nothing to decide by it that a tavern does not already tell. Holding up a pursuer stayed, because it does.
- **A penalty for leaving somebody behind** (Renown, a Burden, the others leaving). It would be one more line on the sheet and would change no answer: the follower is the price.
- **Two away at once.** See A.
- **Food, wages, and tiredness on the way.** Bookkeeping.
- **Meeting your own follower on the road.** They have a place on the map, but only for the eye. A meeting would be a sheet with nothing to answer.
- **A sheet when they come home.** It is a line on the sheet that is open anyway, or in the strip. Only a promise that was kept has its cards to choose from, on the sheet it always had.
- **Mending gear** (from the idea in `LIVING.md`). Gear does not wear in this game. What is mended is your deck.

**Keep a holding** is prepared as a seventh kind of work (`keep` in `KINDS`, with its symbol): no rule offers it, and nothing shows it.

## G. Weak points, and questions for the designer

Weak points:

- **They find you wherever you are.** The day of return is fixed when they leave, by the way from where you stood. A follower who had to look for you would be truer, and the day on the tile would be a guess.
- **You hear at once when somebody is late or taken,** however far away that is. "Far away you hear nothing" holds everywhere else. Without it you would wait for somebody who is not coming, and 10 days to answer would mean nothing.
- **You pay from anywhere.** A boy takes the coin. Having to go there would make paying and fighting the same errand.
- **Holding up a pursuer is rare,** because a pursuer is. The rule is tested; how often a person will need it is not known.
- **The bot takes no promises from boards,** so promises that a follower carries are hardly in the 300 runs. They were measured from states where a promise had been taken (see E), and are tested.
- **Losing Presence while somebody is away** can leave you with too few places when they come back. Then you are asked who leaves, as in other cases.
- **The bot has no use for it.** Sending is worth as much as not sending, over all runs. The gains are in a promise or goods that are carried, in a lord that is prepared, in a trail that is lost: they need a plan.
- **No person has played it.** Whether you miss the card in a fight is a feeling, and no bot has it.

Questions:

1. One away at a time. Should a third or fourth place for followers (Presence) allow a second?
2. A Companion card is upgraded after 2 works. Too soon, or right? It is the one gain that stays.
3. Is 12 to 36 coin the right price for somebody who is held, or should it rise with the realm that holds them?
4. In camp everybody works at no cost of their own. Should a night of work for the next fight (train, Guard, damage) cost that night's healing instead?
5. When holdings come: does whoever keeps one hold a follower's place, or free it?
