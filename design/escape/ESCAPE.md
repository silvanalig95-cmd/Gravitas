# A broken enemy: it fights on by half, and may get away

What happens when an enemy reaches its breaking point. Built on 30 December, in place of the window that stopped the fight and asked for a ransom or a pursuit.

Why it was changed (the designer, shortened): the ransom was hardly ever wanted, because coin is not short and the trophy is; that an enemy can escape is right, and it should come out of the
fight itself; what each way brings has to be seen before it is chosen; and the cards the enemy had on the table must not simply be void while the fight is not over.

The code: `play/game/fight.js`, the part “A BROKEN ENEMY”. The tempers and gifts of the enemies: `design/cards/tempers.js`. The three ends and what they pay: `play/game/run.js`
(`stakes`, `SPARE`, `spareOf`, `fightOver`) and `play/game/gauntlet.js` (`SPARES`). The screen: `play/game/ui/fight-view.js` (`flightMarks`, `brokenActs`). Of the 119 enemies 57 can break.

## The rule

1. **It breaks at once.** An enemy breaks at the moment its Health is at or below its breaking point, also in the middle of your round. The fight goes on, and no window opens. Healed above
   the point, it is steady again.
2. **Broken, it does everything by half**, rounded up: damage, Guard it gains, Hex, Bleed, Fear, Health it heals or takes from you, coin it steals, stronger attacks it gives itself. This holds
   from the same moment, so the cards on the table show the lower numbers at once. An effect of 1 stays 1. A number that grows is halved once, as a whole.
   Not halved: Guard it has already, rounds and conditions, how often an attack strikes, effects without an amount (Weakened, Stalled, Burdens), and what it pays itself.
3. **One round of warning.** It cannot get away in the round in which it breaks. From the next round on a plate on its side shows the chance that it gets away when this round ends. The dice are
   thrown then, after its cards have taken effect.
4. **It plays by its temper**, not by its plan: one to three short rounds of its own cards, one after another, no Wind-ups.
5. **You can push the chance down**, and see it fall at once: by the Health you take from it in this round, by Bleed, by stalling it, by *Block the way* (1 Effort, once a round, open to everybody), and by
   cards, gear and followers that hold it. Fear makes it break sooner, and run faster.
6. **Three ends**, each of them a win:

| End | Coin | Trophy | Cards and gear of the fight | Besides |
|---|---|---|---|---|
| Slain | all | yes, if you have seen its Signature and it leaves one | yes | you take back the coin it took from you |
| It gets away | half | no | yes | on the map it goes to ground at another site and is met again, 1 level stronger |
| You let it go | none | no | yes | the fight ends at once, so its cards of this round do nothing; it gives you something by who it is; it never comes back |

A **last stand** is the exception: such an enemy never gets away, nothing it does is halved, and its cards give it no Guard. It plays the cards of its rows and no more, at every level.

What the screen shows: the first two plates of the enemy. One says *Broken: does all by half*, then *Gets away: 45%* (its explanation lists the parts), or *Last stand*. The other says *Trophy*, with the
card on hover, or *No trophy* and why. *Let the enemy go* carries what it brings on the button. Nothing on the screen can tell how the dice will fall: the forecast plays the end of the round without that throw.

## The numbers

`RULES.flight` in `fight.js`. The chance in 100 that it gets away when the round ends:

| Temper | First round | More for each round it has tried |
|---|---|---|
| Bolts | 85 | 15 |
| Behind its Guard (coward) | 75 | 15 |
| In order | 55 | 25 |
| Bargains | 40 | 15 |
| Last stand | never | |

| What moves it | By |
|---|---|
| Fear on the enemy | +2 for each, 20 at most |
| Health it lost this round | −1 for each |
| Bleed on the enemy | −2 for each, 16 at most |
| Stalled this round | −25 |
| Block the way | −20 |
| Nowhere to Run | −20 for the rest of the fight (upgraded −30) |
| Run It Down | −3 more for each Bleed on the enemy (upgraded −4) |
| The Catchpole, Gilt Spurs | −15, −10 |
| The Thief-Taker's Knot (rest of the fight), As He Runs (this round) | it cannot get away |

It is never below 5 or above 95, unless a card says that the enemy cannot get away.

**The breaking point** of the 49 enemies that run or bargain lies higher than before, and grows with their Health at every level: 35 in 100 of their Health and four tenths of the old share, at most one half
(40 to 50 in 100, most between 43 and 47). Their Health is a tenth higher. Why: with the old points an enemy that broke had 5 to 10 Health left and was dead in the same round or the next, so neither the half nor the
chance was ever seen. How much Health is left when it breaks decides how often it gets away, far more than the chances do (see Measured). The eight that make a last stand keep their old numbers: whole, without Guard,
they are the harder part of the fight, and it should be short.
Fear raises the point to two thirds of the Health at most (it was one half).

**Lowered on 30 December.** With a deck of Fear cards every enemy of a trial broke, in round 2.4 on the average. Every breaking point is now 85% of the number written with the enemy (`BREAKS` in `design/cards/tempers.js`, laid on by `play/game/data/build.js`; a last stand keeps its number), and Fear raises it to 60% of the Health at most. In the same trial (96 fights a deck) the point begins at 35% of the Health instead of 41%, a deck of Fear breaks the enemy in round 2.6 to 2.8, and a plain deck needs 4.4 rounds instead of 3.9 and loses 5.8 Health instead of 4.3.

## What an enemy you let go gives

By who it is (`spare` in `tempers.js`). An enemy that bargains gives more. A gift that would bring nothing gives way to a lead, and that to a rest.

| Gift | On the map | One that bargains | In the Gauntlet |
|---|---|---|---|
| A lead | 2 sites near you are shown, with what they hold | 3 sites | the hidden steps of the stretch and how its lord fights; one that bargains also shows the next stretch |
| Favour | +1 with the realm you are in, −1 with its rivals | the same | a lead, or a rest |
| Gear | 1 piece | 1 of 2 | the same |
| A tale | Renown +1 | | a random card of your deck is upgraded |
| A rest | a fifth of your maximum Health, and 1 Nerve | the same | the same |

## The tempers

### Behind their Guard (10)

| Enemy | Rounds once broken | Let go, it gives | Health at level 0 | Breaks at |
|---|---|---|---|---|
| The Toll-Men | Guard + Jostle / Lock Shields + Cudgel / Bristle + Jostle | sites shown | 44 (was 40) | 20, 45% (was 10) |
| The Bailiff’s Men | Parry + Clap in Irons / Lock Shields + Levy a Fine / Parry + Cudgel | Favour | 40 (was 36) | 19, 48% (was 12) |
| The Resurrection Men | Brace + Cast the Net / Dirt in Your Face + Cast the Net / Brace + Cudgel | sites shown | 47 (was 43) | 21, 45% (was 10) |
| The Relic-Thief | Brace + Sway Aside / Fade + Dirt in Your Face / Sway Aside + Lift | sites shown | 42 (was 38) | 18, 43% (was 8) |
| The Grey Sister | Guard + Dirt in Your Face / Brace + Knit / Guard + Coated Edge | a rest | 33 (was 30) | 15, 45% (was 8) |
| The Plague Cart | Guard + Cudgel / Brace + Foul Breath / Guard + Quicklime | sites shown | 45 (was 41) | 22, 49% (was 14) |
| The Crossbowmen | Parry + Strew Caltrops / Lock Shields + Snap Shot / Parry + Dirt in Your Face | sites shown | 42 (was 38) | 19, 45% (was 10) |
| The Black Fletcher | Parry + Strew Caltrops / Guard + Snap Shot / Parry + Coated Edge | gear | 35 (was 32) | 17, 49% (was 10) |
| The Keeper of the Fingers | Guard + Jostle / The Count Is Short + In and Out / Guard + Hard Question | gear | 40 (was 36) | 18, 45% (was 8) |
| Ceolwulf | Parry + Fade / Shield-Arm + Strike / Bristle + In and Out | Renown | 42 (was 38) | 17, 40% (was 6) |

### In order (12)

| Enemy | Rounds once broken | Let go, it gives | Health at level 0 | Breaks at |
|---|---|---|---|---|
| The Reeve’s Champion | Parry + Strike / Brace + Lunge / Parry + Stop-Hit | Favour | 46 (was 42) | 20, 43% (was 8) |
| The Reavers | Lock Shields + Strike / Brace + Gash / Lock Shields + All Hands | gear | 53 (was 48) | 24, 45% (was 12) |
| The Sergeant-at-Arms | Guard + Strike / Parry + Shield Rush / Brace + Strike | Favour | 34 (was 31) | 16, 47% (was 10) |
| The Men-at-Arms | Lock Shields + Strike / Guard + Close the Gap / Dress the Ranks + Swarm | Favour | 41 (was 37) | 19, 46% (was 10) |
| The Free Company’s Captain | Lock Shields + Strike / Stiffen + Lunge / Set Spears + Push of Pike | Favour | 42 (was 38) | 19, 45% (was 10) |
| The Halberdiers | Lock Shields + Strike / Brace + All at Once / Set Spears + The Hook | Favour | 46 (was 42) | 20, 43% (was 10) |
| The Canon’s Man | Guard + The Verger’s Rod / Hard Question + The Verger’s Rod / Brace + The Verger’s Rod | Favour | 46 (was 42) | 20, 43% (was 8) |
| Ingeld Landless | Guard + Strike / Brace + Paid by the Head / Shield-Arm + Strike | gear | 43 (was 39) | 18, 42% (was 6) |
| Faucane the Courteous | Parry + Lunge / Brace + In and Out / Guard + Get Inside | Renown | 36 (was 33) | 16, 44% (was 7) |
| Sister Basilene | Guard + Strike / Brace + The Verger’s Rod / Prayer + Strike | a rest | 42 (was 38) | 19, 45% (was 9) |
| Pravel and His Three | Lock Shields + Hired Spear / Guard + All at Once / Set Spears + Hired Spear | Favour | 48 (was 44) | 21, 44% (was 9) |
| Madoss and His Hounds | Lock Shields + Latch On / Brace + Bite / Hackles Up + Cudgel | Favour | 46 (was 42) | 20, 43% (was 9) |

### They bolt (10)

| Enemy | Rounds once broken | Let go, it gives | Health at level 0 | Breaks at |
|---|---|---|---|---|
| The Cutpurse and Her Brother | Lift + Strike / Snatch + Shiv | sites shown | 42 (was 38) | 19, 45% (was 9) |
| The Beggar King’s Boys | Snatch + Swarm / Rifle the Pack + Small Hands | sites shown | 44 (was 40) | 21, 48% (was 12) |
| The Knife-Man | Nick + Shiv / Gash + Shiv | sites shown | 37 (was 34) | 17, 46% (was 10) |
| The Footpad | Shiv + Snatch / Cut and Run + Shiv | sites shown | 36 (was 33) | 15, 42% (was 6) |
| The Starved Deserter | Strike + Snatch / Starved Flail + Snatch | sites shown | 46 (was 42) | 20, 43% (was 8) |
| The Levy | Swarm + Cudgel | Favour | 52 (was 47) | 26, 50% |
| The Poacher | Snap Shot + Strew Caltrops / Quick Shot + Strew Caltrops | sites shown | 48 (was 44) | 20, 42% (was 8) |
| The Winter Pack | Swarm + Bite / Blood Scent + Press the Hurt | a rest | 79 (was 72) | 36, 46% (was 20) |
| The Leper | Cudgel + Quicklime / The Touch + Quicklime | a rest | 40 (was 36) | 16, 40% (was 5) |
| Torga Snow-Foot | Left, Right + Snap Shot / Needlework + Strew Caltrops | sites shown | 42 (was 38) | 18, 43% (was 7) |

### They bargain (17)

| Enemy | Rounds once broken | Let go, it gives | Health at level 0 | Breaks at |
|---|---|---|---|---|
| The Tax Farmer and His Guard | Levy a Fine + Cudgel / Lock Shields + Lien / Rifle the Pack + Levy a Fine | gear | 46 (was 42) | 23, 50% (was 16) |
| The Fair’s Champion | Brace + Knee / Clinch + Dirt in Your Face / Brace + Wild Swing | gear | 48 (was 44) | 21, 44% (was 10) |
| The Hedge Knight | Parry + Strike / Visor Down + Dirt in Your Face / Brace + In and Out | gear | 46 (was 42) | 23, 50% (was 20) |
| The Drunk Knight | Dirt in Your Face + In and Out / Brace + Jostle / Brace + Harder Each Time | gear | 48 (was 44) | 22, 46% (was 12) |
| The Summoner | Guard + Levy a Fine / Hard Question + Strike / Guard + Clap in Irons | sites shown | 46 (was 42) | 20, 43% (was 8) |
| The Confessor | Guard + Go in Peace / Hard Question + Strike / Guard + Sap the Will | sites shown | 39 (was 35) | 17, 44% (was 8) |
| The Sin-Eater | Guard + Corpse-Bread / He Names Your Dead + Brace / Guard + Wish You Ill | a rest | 37 (was 34) | 16, 43% (was 8) |
| The False Pilgrim | Alms for the Road + Pilgrim’s Staff / Guard + Jostle / Brace + Shiv | sites shown | 37 (was 34) | 16, 43% (was 8) |
| The Captain of the Wall | Lock Shields + Cudgel / Brace + Strike / Set Spears + Dirt in Your Face | gear | 55 (was 50) | 25, 45% (was 12) |
| The Captain Who Ploughs | Brace + Strike / Bristle + Dirt in Your Face / Brace + Gash | gear | 59 (was 54) | 25, 42% (was 10) |
| The Captain of the Chain | Lock Shields + Snatch / Brace + Strike / Cast the Net + Swarm | gear | 57 (was 52) | 25, 44% (was 12) |
| Yrsa Eel-Knife | Brace + Nick / Sway Aside + Gash / Brace + Cornered | gear | 45 (was 41) | 19, 42% (was 8) |
| Gwinoss Black-Thread | Ward Sign + Open Vein / Brace + Tally / Ward Sign + Wish You Ill | sites shown | 46 (was 42) | 19, 41% (was 7) |
| Lamidor the Helpful | In and Out + Strew Caltrops / Behind Somebody Else + Knee / Sway Aside + Dirt in Your Face | sites shown | 44 (was 40) | 19, 43% (was 9) |
| Bastane the Reasonable | Brace + Strike / Cast the Net + Clap in Irons / Parry + Hemmed In | gear | 44 (was 40) | 19, 43% (was 9) |
| Tervesse of the Questions | Fade + Wish You Ill / Brace + Coated Edge / Hard Question + Strike | sites shown | 44 (was 40) | 19, 43% (was 8) |
| Ulden the Exact | Levy a Fine + Strike / Guard + Lien / Hard Question + Brace | Favour | 46 (was 42) | 20, 43% (was 9) |

### A last stand (8)

| Enemy | Rounds once broken | Let go, it gives | Health at level 0 | Breaks at |
|---|---|---|---|---|
| The Pit’s Favourite | Lunge + Knee / Harder Each Time + Knee / Lunge + Press the Hurt | Renown | 43 | 12, 28% |
| The Thresher | Short Swing + Cudgel / Full Swing | a rest | 42 | 9, 21% |
| The Bull at the Stones | Horn Left, Horn Right + Tusk / Horn Left, Horn Right + Cudgel | a rest | 40 | 8, 20% |
| The Last Lord | Great Blow + Strike / Command + Clean Stroke / Hew | Renown | 56 | 30, 54% |
| The Kinsman | For My Brother + Strike / Blind With It + Strike | Renown | 38 | 6, 16% |
| The Fevered Man | Fever’s Strength / Harder Each Time + The Fever Passes On | a rest | 36 | 6, 17% |
| Marshal Raedwulf | The Second Pass + Strike / Lunge + Hooves / Hew | Renown | 44 | 7, 16% |
| Cynewulf the Barefoot | The Other Cheek + The Verger’s Rod / Brimstone + Pilgrim’s Staff / The Verger’s Rod + Pilgrim’s Staff | Renown | 48 | 8, 17% |

## What else changed with it

- **Cards.** Run It Down, Nowhere to Run, The Thief-Taker's Knot, Name Your Price, His Parole, As He Runs, Offer Terms, The Crown Under the Hill, and the cards of enemies that leave of their own will
  (Further Off, The Bell, Break Bread, The Column Passes, He Must Release You) say what they do under the new rule. The Bell counts as got away, Break Bread as let go.
- **Gear and followers.** The Bailiff's Tipstaff still raises the breaking point. The Gilt Spurs and the Catchpole now hold the enemy instead of raising the point (Spurs) and the ransom (Catchpole).
- **The Gauntlet's jobs.** *Nobody Walks Away* (it was *No Ransom*) is kept by slaying, *Alive, If You Can* by the two other ends.
- **Laws.** Where no enemy breaks (the battlefield, the war), nothing of this happens.

## Measured

The bot of the campaign (`ONLY=careful node run.test.js --map --bots 192 --from 9000`: 192 runs a row, 1770 to 2040 fights, the same seeds for each row). The numbers of the rule were chosen on other seeds (from 5000 and from 7000), so this
table is a test of them and not the ground they were fitted to. *Weighs* is the bot as it is now: each round against a broken enemy it compares what the three ends would bring and what another round costs. *Always hunts* and
*always lets go* are the same bot with that question answered beforehand.

| | Health lost per fight | Rounds | Fights a run | Coin per fight | Slain | Got away | Let go | Of the broken: slain, got away, let go |
|---|---|---|---|---|---|---|---|---|
| Before | 5.6 | 4.0 | 9.2 | 18.5 | 51% | 5% | 33% | 29%, 9%, 62% |
| **Now, weighs** | 5.4 | 3.8 | 10.4 | 9.9 | 46% | 4% | 40% | 36%, 6%, 58% |
| Now, always hunts | 6.1 | 4.5 | 10.3 | 14.3 | 69% | 20% | 2% | 70%, 28%, 2% |
| Now, always lets go | 5.1 | 3.7 | 10.3 | 5.3 | 21% | 0 | 70% | 0, 0, 100% |
| Attacks alone halved, weighs | 5.4 | 3.9 | 10.6 | 9.9 | 45% | 5% | 40% | 34%, 8%, 58% |
| Attacks alone halved, always hunts | 6.3 | 4.4 | 10.5 | 13.5 | 66% | 22% | 2% | 66%, 31%, 3% |

(The rest of the fights: the player died, 9 or 10%, or the enemy withdrew. *Before*, "got away" is a pursuit that failed, and "let go" is the ransom.)

- **Cost.** For the player who weighs the average fight costs a little less than before (4%). A player who hunts every broken enemy pays 9% more Health and half a round.
- **The trophy.** With a trophy to be had, a player who always hunts takes it in 70 of 100 fights against an enemy that broke; without the last stands, which cannot get away, in 67. It falls with the level: 77 up to level 2, 60 from level 3 on.
- **The choice.** With a trophy to be had the weighing bot lets 35% go (24% up to level 2, 49% from level 3 on), without one 71%. This says how the bot values things (`WORTH` in `sim.js`), not that it is right. What the runs came to does not
  tell the three ways apart: the score of a run is 107 for weighing, 105 for hunting, 99 for letting go, and 104 before, and with 192 runs a row a difference below about 13 can be chance. On the seeds from 7000 it was 96, 91, 96, and 96.
  So no way is clearly the best one. (The bots' own score line counts a run that is still alive at the end as 0. These numbers count it whole.)
- **Everything by half, or the attacks alone.** For the player who weighs the two cannot be told apart. For the hunter everything by half is a little cheaper (9% more Health than before instead of 13%) and a little surer: 70 trophies in 100 instead of 66, which alone could be chance, but the single fights below show the same (77 slain instead of 71). The last blow meets half the Guard.
- **Coin.** A run earns 193 coin instead of 245 where the bot weighs (the difference lies between 22 and 84), 232 where it hunts, 138 where it always lets go.
- **Block the way does little on the average.** With its effect switched off the hunter took as many trophies (81 of 100 against 82, measured before the breaking points were raised). It counts in the single round in which the chance is thrown.

What moves the hunter's share is how much Health the enemy has left when it breaks, and hardly the chances: with breaking points between 30 and 50 in 100 of its Health he took the trophy in 82 of 100 fights, and with 10 points more on every
chance still in 80; with points between 36 and 60 in 63 of 100, but only 42 from level 3 on. Higher points do not make the fight dearer, because the enemy does everything by half for longer.

Single fights (`sim.js`: each of the 57 enemies against ten characters at levels 0, 3, and 6; 1710 fights a row):

| | Health lost | Rounds | Of the broken: slain, got away, let go |
|---|---|---|---|
| Before | 6.2 | 4.1 | 0, 0, 100% (the old bot always let go here) |
| **Now, weighs** | 4.3 | 3.5 | 20%, 3%, 77% |
| Now, always hunts | 7.4 | 4.4 | 77%, 20%, 3% |
| Attacks alone halved, always hunts | 7.6 | 4.5 | 71%, 25%, 3% |

A hunt costs 3.1 Health after the break and lasts 1.1 rounds. By temper, slain and got away: cowards 61% and 39%, bolts 70% and 29%, in order 80% and 20%, bargains 84% and 10%, last stands 89% and none (the rest is let go).
Half the Guard is still worth something to a coward: it gets away more often than any other. With its Guard whole (attacks alone halved) it would be 52%. A last stand costs the most after the break, 4.9 Health.

No round kills a character at full Health: `design/cards/burst.js` for the plans, and a check of its own in `plans.test.js` for the rounds of a broken enemy, at levels 0 to 12.

## Left open

- **The half-way change of an enemy's plan is seldom seen now.** Many enemies change to other rounds at half Health, and break between 50 and 40 in 100, so often in the same round. Lords that can break lose the most by this (the Captains of the Wall, of the
  Chain, and Who Ploughs). Either their point goes down again, or the change comes earlier (`turnAt`, at three fifths of their Health).
- **Coin.** An enemy you let go pays none, so a player who weighs has about a fifth less coin over a run, and one who always lets go four tenths less. Prices were not touched.
- **Block the way.** It changes little on the average (see Measured). If it should weigh more, let it lower the chance by more than 20, or keep the enemy for that round.
- **Deeper lands.** From level 3 on the trophy is harder to get (60 in 100 for the bot that always hunts), because more Health is left when an enemy breaks there.
- **Enemies that broke only through a card of yours** (Fear on the Dead, with the card that allows it) have no temper of their own: they bolt, and give a rest.
- **The tuner reads lower.** `tune-foes.js` plays with the bot that weighs, and that bot often lets a broken enemy go, so enemies that can break now lie under their aims (the Sergeant 12, 24, 19, 55 in 100 of your Health
  against aims of 18, 31, 48, 80). Do not let it raise their attacks for that alone: a player who hunts pays the difference.
- **A card that heals the enemy above its point** makes the enemy steady for the effects that stand behind the healing on the same card.
