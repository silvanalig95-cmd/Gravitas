# How you travel, the leads, and who is after you

Step 5 of the living land (`LIVING.md`, section 12, ideas H, J, and I): the design, and the catalogue of what was built. The rules are in `play/game/ways.js`, the words and every
number in `play/game/data/ways.js` and `play/game/data/leads.js`, the pursuers as enemies in `design/cards/hunters.js`, the screens in `play/game/ui/ways-view.js`, the check in
`play/game/ways.test.js`. Where this file and the data differ, the data is right.

## The idea in five lines

- **A day is the coin all three are paid in.** A manner of travel buys or spends days, a lead costs days, a pursuer is so many days behind you.
- You march, as ever, with one click. Four other manners stand as signs above that button, for the time when a day, a fight, or your Health counts more.
- Somebody tells you of a place that is on no chart. Two steps lead there, off your road, and what is there no shop sells.
- What you did brings somebody after you, one at a time. The word names the deed. They follow your own trail, and only your days move them.
- You outrun them, hide, pay, kneel, or wait for them where the ground helps you. Each of the nine closes some of these doors, and says so.

## A. The manners

| Manner | Price | Gain | Where | It is right when |
|---|---|---|---|---|
| **At a march** | The days of the way | | Everywhere. The default | Nearly always |
| **Forced march** | *Footsore* in your deck. Three at most | 1 day less | Everywhere | An errand is one day too long, or somebody would stand before you at the end of the way |
| **By night** | 1 Nerve | A held place is passed unseen in 80 of 100 cases, a strong hold in 60, and 4 more for each point of Wits (95 at most). It stays held, and pays nothing. Some pursuers fall back | To a place that is held, or of which you know nothing; or with a pursuer whom the night puts off. Never to a lord | You are hurt and the way leads through an enemy |
| **With a caravan** | 4 coin a day, and 1 day more | You heal as in camp, a day of it for each day, a *Footsore* a day leaves your deck, and if you are fought at the end the guards deal 4 damage a round | From a town or a city, along a made road or over a bridge | You are hurt and have coin, and nobody is close behind |
| **Off the road** | 1 day more than by the road | You go round the place between, and most pursuers fall 2 days back | Over open country to a place two ways off, with no water, ice, or peak between. Wits 3, or the *Old Paths* | The place between is held and you cannot take it now |

*Footsore* is a Burden with a rule of its own: drawn, it takes 1 Effort for that round, and is set aside until the fight ends. A night in camp, a day on a cart, or a leech takes one away.
So a forced march is paid for in the next fight, not on the road.

The panel says every price and gain before you go, and with somebody behind you it says how far behind they will then be. The test holds that promise to the day.

## B. The leads

You hear of a place on the sheet of a town, an inn, a shrine, a healer, a smith, or a trader, from somebody on the road, or from an enemy who is dying. There is nothing to answer. The line
names who knows more, and where they are is marked (2 to 5 days off). They tell you for coin, for an attribute of 3, or for a day of your time. Then the place itself is marked: it lies beside a
site of the wild that exists, 2 to 6 days on, and you leave the road there for a day. At the end you choose one thing of two or three.

| The place | Who knows more | What you can do there |
|---|---|---|
| **The Drowned Bell** ° | A ferryman's widow | *Take the clapper*: a Legendary charm that weighs on every enemy. *Ring it*: the enemy starts your next 5 fights with 7 Fear, and all Nerve |
| **The Paymaster's Grave** ° | An old quartermaster | *Take the whole chest*: 120 coin, and somebody comes for it. *What nobody will miss*: 50. *Have the names read out*: Renown +3, Favour +2, 15 coin |
| **The Man on the Rock** | The brother with the loaf | 2 days, and 1 more Might, Wits, or Will, as you choose |
| **The Ship Under the Sand** ° | The one who swam | *Into the cabin*: 7 Health, and 1 of 3 Legendary pieces of gear. *Empty the hold*: 34 coin and two loads |
| **The Burnt College** ° | A scholar struck off the roll | *Read what is left*: a third school opens to you. *The book off the chain*: 1 of 3 Mythic cards, and Ill Luck |
| **The Barrow Nobody Opened** ° | The sheepwife | *Open it*: a fight, 1 of 3 Legendary pieces of gear, and he comes after you. *Set the stone right*: every Dread, Guilt, and Grave-Rot goes |
| **The Patrol That Did Not Come Back** | A soldier's wife | *Give them an order*: 5 damage at the end of each round in 6 fights. *Send them home*: Renown +2, Favour +2. *Sell them* (Foul): 70 coin, and somebody comes |
| **Saint Samarene's Water** | A woman who used to be blind | *Drink*: Maximum Health +8, and all your Health. *Wash*: every Wound goes, and 2 cards of your choice |
| **The Smith Who Went Away** | His old apprentice | 3 upgrades; or *True Edge*: each of your attacks deals 1 more |
| **The Smugglers' Stair** ° | A drover with one arm | *Old Paths*: off the road without Wits, and without the day more. *Sell them* (Foul): 65 coin, and somebody comes |
| **The House of the Deaf Sisters** | A man who no longer stammers | *Say it all*: 3 cards go, Burdens as well. *Stay*: 3 days, all your Health, maximum Nerve +1 |
| **The Grey Mare** | A ploughman with a bitten hand | *The Grey Mare*: a forced march leaves no Footsore. Presence 3 or Finesse 4, or 3 days |
| **The Oath Stone** | A bell-ringer | *Swear*: 1 of 3 Legendary Oath cards, maximum Nerve +1. *Ask to be let go*: every Broken Oath, Guilt, Shame, and Debt goes |
| **What the Old Lord Confessed** ° | A blind confessor | *Send it home*: Renown +3, Favour +3. *Sell it* (Foul): 85 coin. *Have the hunt called off*: nobody is after you any more |

° A rival may be after it too. Whoever knows more says which rival, and by when. If they are first, you find a cold fire, and whoever beats that rival takes it back.

A run holds 2 to 4 leads, at most two at a time, the first from the second move on. Which ones, and in which order, follows from the seed.

## C. Who is after you

**What brings somebody.** The lord of a land killed, a rival killed, a relic taken, a grave or a hoard opened, somebody sold: always. A town turned over: 7 in 10. A promise broken: 6 in 10. Something Foul done to
somebody on the road: 5 in 10. A Foul choice in an encounter: 3 in 10. A strong enemy killed who had kin, or a man of the church: 2 in 10. Beasts and the dead have no kin. After one
is over nobody new comes for 10 days, and nobody comes twice.

**How they move.** They start 6 to 8 days behind, on your own trail. A march leaves the distance as it is, a day you stay is a day they gain, a day you save is a day you gain. At 11 days they have lost you.
You have word of them in the next town, inn, or shrine, or when they are 4 days behind. Until then nothing says that anybody comes.

| Who | Comes for | How they follow | What stops them | In the fight, the signature card asks |
|---|---|---|---|---|
| **Harka Dry-Eye**, sister of somebody you killed | Kin, a rival | Never sleeps: a day nearer for every 3 days, walking or not. Never loses you | Only the fight. She has 2% less Health for each day on your trail, 30% at most, so a long chase is in your favour | *No Sleep Till Then*: how many Burdens do you carry? |
| **Madoss and His Hounds** | Kin, a Foul deed, a hoard, somebody sold | A day nearer for every 4. Night and open country do not help | Each ford, ferry, or bridge: 2 days. Coin. A city, not a town | *Giving Tongue*: do you bleed? |
| **Bastane the Reasonable**, bounty hunter | The same, and a rival | A day nearer for every 4 | Coin, and not much. Night: a day. A room in a town | *Worth More Alive*: are you below half your Health? |
| **Marshal Raedwulf** | A lord | Rides: on roads a day nearer for every 2 | Any other way: he falls a day back. The border of the realm, and the word says how far that is | *The Second Pass*: did you gain Guard? |
| **Tervesse of the Questions** | A Foul deed, a rival, a hoard | A day nearer at each town and inn you enter | 8 days without one, and she has lost you. Night: a day. Coin | *I Asked About You*: have you Nerve left? |
| **The Dead Lord's Household**, five of them | A lord | Come no nearer while you travel | Each path: a day. Their bread lasts 26 days. A narrow place holds them up twice as long | *At His Table*: how many of them still stand? |
| **Ulden the Exact**, notary | A promise | A day nearer for every 5 | What your word was worth, and 1 coin more each day | *What You Kept Back*: how many cards did you leave in your hand? |
| **Uthe Cold-Hand**, dead | A grave | Walks in the dark: a night in camp brings him 2 days nearer | A way by night puts 2 days between you. Enters no town and no shrine. A priest lays him down again for 12 coin and 2 Maximum Health | *You Left It Open*: is there a Burden in your hand? |
| **Cynewulf the Barefoot** | The church | A day nearer for every 5, and no manner of travel helps | Kneeling: 14 Health and a Guilt. To kill him costs Renown and Favour | *The Other Cheek*: can you hold your hand still? |

**What you can do**, at most four things side by side:

- **Go on.** Always free. The manners of the next way say what it does to the distance.
- **Wait for them**, at a place you have dealt with, or before the gate of a town. It says how many days, and at which level you will fight. You sleep little: half of what a night in camp heals. What the ground gives:
  a crossing: the enemy plays nothing in the first round · a shrine: 5 Fear · a place you emptied: 4 Guard at the start of every round · forest or marsh: 15% less Health · hills, highland, peaks, or snow: you see 3 rounds
  of cards · elsewhere: nothing.
- **Hide in a town**, for a day more than they are behind, 3 coin a day. You heal as in camp. Not from everybody.
- **Pay**, where there is somebody who would carry it. Half as dear again once they stand before you.
- **If they catch you**, the sheet cannot be closed. At the end of a way the enemy starts with 8 Guard. Where you stayed or slept, the ground there counts for you.
- **If you pay nothing and win**, a pursuer pays what a fight of the land pays, and one trophy card.

## D. How the three hang together

- With somebody behind you, each manner says what it does to them, and each pursuer turns another manner into the right one: the night for Uthe and Bastane, the paths and the open country for Raedwulf, the water for
  Madoss, no inn for Tervesse, none at all for Cynewulf.
- A lead costs two detours, a day off the road, and often a day of work. With somebody 4 days behind you that is a real question. The day off the road itself shakes most of them, but not Madoss or Cynewulf.
- Three ends change the other two: the Grey Mare (forced marches for nothing), the Old Paths (the open country for anybody), the old lord's letter (the hunt called off). Four ends bring somebody after you, and say so.

## E. What a run keeps

`S.map.ways`: made when first needed, about half a kB in most runs and little over 1 kB at most. A run saved before loads without it, and `S.v` stays 5. The Gauntlet has none of it, and no pool deals a pursuer as an enemy. What you were told is in the ledger's log: the pursuer and
the leads stand at the head of Tidings, those who came stand among the People, and what came of all of it in the Chronicle. `ledger.test.js` holds each line against what the run knows.

## F. What was measured

The bot of `sim.js`, ten characters, 42 seeds, 420 runs before and after on the same seeds (mean and its uncertainty):

| | Before | After | Difference, run against run |
|---|---|---|---|
| Fights in a run | 9.98 ± 0.32 | 11.21 ± 0.30 | +1.23 ± 0.38 |
| Lords | 0.33 ± 0.03 | 0.32 ± 0.03 | −0.01 ± 0.03 |
| Coin | 155 ± 6 | 171 ± 7 | +16 ± 8 |
| Moves, median and mean | 23, 87 ± 30 | 37, 46 ± 3 | |
| Days, median and mean | 36, 105 ± 32 | 57, 67 ± 3 | |

(The means of moves and days before hang on a few runs without an end, so read the medians.)

**Fights and coin are not within chance: a run has about one fight in eight more.** The cause was looked for by taking parts away on the same seeds. Without pursuers it stays (11.24 fights), without the prizes of the leads
it stays (11.41), without the walk to the leads half of it goes (10.70), without any of this it is nearly gone (10.30). It is the walk: whoever follows a lead goes about 14 moves more through ordinary country before they
stand before a lord. Coin for each fight is the same (15.5 before, 15.3 after). The prizes give back about as many lords as that walk costs. So nothing was tuned against it: a run is longer, not easier.

**How often**, in the 136 of these runs that had 20 to 40 moves:

| | |
|---|---|
| Runs with a lead | all 136, with 2.3 leads in a run |
| Runs that reached the end of a lead | 123 (90%) |
| Runs with a pursuer | 68 (50%) |

Over all 420 runs a run heard of 2.3 leads, had 2.05 places marked, and ended 1.72. In 22 cases a rival was first. There were 0.56 pursuers in a run: 74 for a lord, 31 for a choice in an encounter, 27 for kin, 24 for a rival, 22 for a
grave, 16 for a hoard, 13 for a man of the church, 10 each for a promise and a Foul deed on the road, 10 for the rest.

**What becomes of a pursuer** (208 that ended): 115 slain, 31 paid, 23 broken in the fight, 21 lost the trail, 11 heard nothing of you for 8 days, 4 turned back at a border, 2 went home, 1 laid to rest. A bot that uses its answers
was caught on the way 9 times in 420 runs. One that does nothing at all about them was caught by 70 of 128: 24 times at the end of a march, else while it stayed somewhere for days or slept in a camp (19 of them by Uthe).

**Is waiting always best?** 88 states with the word on the sheet, each answer played on for 15 moves by the bot, twice. To keep ahead was clearly best in 48, to wait in 36, to kneel in 2, to pay in 1. Hurt, those who waited lived more often than those who went on (44% and
28%). Against Harka and Uthe going on is better most of the time, against Madoss, Tervesse, and Cynewulf waiting is.

**Which manner is best?** 146 steps of bot runs, each open manner played on for 8 moves, three times. "Best" means clearly better than the march:

| What lies ahead | March | Forced | By night | Caravan |
|---|---|---|---|---|
| Nothing in the way (40) | 31 | 8 | 1 | |
| Hurt, a held place ahead (38) | 20 | 7 | **11** | |
| Hale, a held place ahead (40) | 22 | 10 | 8 | |
| Hurt, nothing held (16) | 14 | 2 | | |
| Hale, in a town with a made road (11) | 9 | 0 | | 2 |

The single cases are noisy, so read the averages: hurt before a held place, 63% live on by night, 57% at a march, 45% at a forced march. Hale, 89, 81, and 70%, for 16 coin less and nearly one fight less. The forced march is the worse choice wherever nobody is behind you,
and the right one in the case it is made for: of 24 times somebody would have stood before a bot that only marches, a forced march would have saved it 23 times, a way by night 9 times.

How often each is offered: forced march always, by night on 32 of 100 steps, a caravan on 5. From 99 of 100 places the land lets you go round some place between, and on 17 of 100 steps the bot's characters had the Wits or the guide for it.

**The fights** (Health lost in percent of yours, in brackets how often you die):

| | Level 0 | Level 3 | Level 6 | Enemy cards a round |
|---|---|---|---|---|
| Ordinary enemies | 8 (0) | 20 (0) | 28 (2) | 2.1, 2.1, 3.1 |
| Gatekeepers | 18 (0) | 29 (1) | 48 (12) | 2.4, 2.4, 3.4 |
| Rivals | 18 (0) | 28 (1) | 47 (9) | 2.0, 2.0, 3.0 |
| **Pursuers** | **17 (1)** | **32 (2)** | **47 (15)** | **2.0, 2.0, 3.0** |
| Bosses | 28 (4) | 45 (8) | 59 (23) | 2.3, 2.3, 3.3 |

Single pursuers lie between 13 and 21 at level 0, 28 and 37 at level 3, 44 and 52 at level 6. These are fights without ground and without the Guard of somebody who caught you. `check-foes.js`: 9 enemies, 9 with a plan, 0 faults, no dead rounds.

### Sheets on a journey

The same bot on the same 36 runs, the sheets that came up by themselves (after a step or after closing another) and those the player asked for with a click, for each step on the map:

| | By itself | After a click |
|---|---|---|
| Before the living map | 1.31 | 0.98 |
| After the deeds (step 2) | 1.39 | 1.05 |
| After the people on the road (step 4) | 1.47 | 1.15 |
| Now | 1.32 | 1.14 |

So the five steps have added no interruptions worth naming: what is new stands on sheets that were open anyway, or waits for a click. Whoever adds the next step should keep it so.

## G. What was left out, and why

- **A bounty with a number that grows** (`LIVING.md`: 40, 80, 200 coin). It is one more thing to keep count of, and one more pursuer at a time is the rule. Deed and pursuer hang together directly instead.
- **Three steps for a lead.** Two, and the first is only a line on a sheet you had open anyway. A third made a lead last a third of a run of usual length, and nothing in it was a new decision.
- **A pursuer at a place of your choice as a site on the map.** You choose the ground by standing on it. A second screen for laying an ambush would be a pop-up without a further decision.
- **Danger of a camp at night on a forced march, storms, fatigue as a value of its own.** All of that would be bookkeeping. *Footsore* is a card and speaks for itself.
- **A caravan that is robbed.** The guards are the reason one pays; an event on the way would take back what was bought.
- **Kin for every ordinary enemy.** Somebody would always be behind you, and the deed would not be remembered.
- **New places on the map.** A lead lies beside a site that exists. Geography, roads, and the baked map are unchanged.

## H. Weak points, and questions for the designer

Weak points:

- **Pictures.** 48 are not painted. Until then the pursuers, those who know more, and the places borrow one that fits.
- **A pursuer in half of the runs** is much, though each follows from a deed the word names. A third come for a lord, and to kill a lord is the aim of the game.
- **A forced march on an errand's last day** never came up in 120 runs of a bot that takes promises. The rule is tested, its frequency for a person is not known. It earns its place against a pursuer.
- **The caravan** was measured on few steps, and there it was seldom better than walking. It is comfort for coin when you are hurt and leave a town. If people pass it by, make it cheaper before anything else.
- **Off the road** needs Wits 3 or the Old Paths. Whoever has neither sees it shut nearly everywhere, with the reason, and the bot could use it on 17 steps of 100.
- **Longer runs.** The median run is 14 moves longer for a player who follows every lead, as the bot does.
- **What the bot does not do:** it nearly always waits or goes on, hides in a town only when hurt, and knows no way round a town with Tervesse behind it. These are covered by tests of the rules.

Questions:

1. Should the lord of a land always send somebody, or only every second one? By reckoning, not measured, that would bring pursuers from half of the runs to about four in ten.
2. Whoever is after you comes once and is then gone for good, dead or not. Should one you only broke or outran come back once, stronger?
3. May the ends that give a rule for the rest of the run (*True Edge*, *Old Paths*, *The Grey Mare*) stand beside gear as they do, or should each take a place among the traits you can lose?
4. Leads are always true. Should one in a run be a lie, told for coin?
