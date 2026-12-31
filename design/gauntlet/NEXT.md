# The Gauntlet: what comes next

**Round 1 is built** (30 December): cards of every school, three sets, three piles, kinds of stretch, two ways on, and raise the stake. How each of them works now stands in `GAUNTLET.md`; where it differs from the text below, `GAUNTLET.md` is right. 

**Built after it** (31 December): the three ways to win a card that were left in 2.2 (*Six on the table*, *The dear card*, *What he showed you*), *The lord makes ready* (3.4), and all decisions of part 9 except *The bet with the rival*. With them came rules for one stretch, six more shapes, small things on the way, and other kinds of pay. They stand in `GAUNTLET.md`, *What is new in a stretch*. What belongs to a whole run (part 4, *The beginning*, *The unfinished card*, the bet) is a work of its own.

How to make a run more varied, more exciting, and harder to foresee. It rests on two rounds of reading (about 30 games) and on a count of the game's own cards. Pictures of the main ideas, drawn with the game's own styles, lie in `next/`. `GAUNTLET.md` describes the mode as it is today.

## 1. What was missing before round 1

The Gauntlet varied its **content** well: enemies, conditions, jobs, keepers. It hardly varied its **structure**.

- Every stretch had the same curve: a fight first, a camp before the lord, the lord last.
- You never chose between two fights.
- Nothing outside your character lasts from one stretch to the next, and no event has a sequel (still so).
- A beaten lord changes numbers, not rules (still so).
- Cards came one way: 1 of 3, from your two schools and the common cards. That is about 150 of the 615 cards.

Other games have been told the same by their players. Hearthstone's Dungeon Run had new bosses and new decks on one unchanging order of steps, and its players called [the format stale](https://us.forums.blizzard.com/en/hearthstone/t/the-dungeon-run-format-is-stale-at-this-point/24458).

## 2. The draft

### 2.1 Cards of every school can come

The third school that opened after the third lord goes. In its place, every card offer may hold cards of any school.

| Place in an offer | Comes from |
|---|---|
| about half | your own two schools |
| about 1 in 7 | the common cards |
| the rest, about a third | any school |

- **The offers follow what you take.** Each card you take from a school makes that school come up more often. After about three, it comes up as often as your own. So a deck finds its direction through what you pick, without a page on which you choose one.
- **A card that needs a partner does not come alone.** Many cards only work where something else is there: *Follow the Blood* needs Bleed, *Flank* needs Companion cards, *Flint Edge* needs a Rite. Such a card of another school is offered alone only if your deck already holds 3 or more cards that bring what it needs. Otherwise it comes as part of a set (2.2).
- **Oath and Foul stay apart.** One Foul card played turns every Oath card into a Burden. Today a Sworn Sword is offered the Foul school in 470 of 2,000 choices of a third school, which is a trap and not a choice. This should be mended in the campaign too.
- **You can still be unlucky.** An offer may hold nothing for you. What the rules above prevent is an offer that looks useful and is not.

Before it was built, `node design/gauntlet/kinship.js` counted from the card data which school brings what and which asks for it. For the ten characters at the start of a run:

| | Cards |
|---|---|
| can be offered today | 147 to 155 |
| could be offered one at a time with every school open | 425 to 459 |
| only as part of a set, until the deck brings what they need | 133 to 159 |
| never (Foul for a deck of Oaths, and the reverse) | 32 or 33, for three characters |

What the same count says about the schools:

- **The Wall** goes with nearly everything, because Guard is the one thing most schools bring.
- **The Knife in the Dark** goes with The Terror, A Thousand Cuts, and The Reader. **The Headsman's Trade** goes with The Fencing Loft and The Red Ledger.
- **The Penitent, The Evil Eye, and The Stone Rite** mostly feed themselves (Litany, Hex, Rites). They have to come as sets.

The count reads the data by its words and is rough. What each card brings and needs is now written down by hand in `play/game/data/kin.js`.

### 2.2 More ways to win a card

No more cards than today, but not always in the same way. The strip shows which way it will be only shortly before.

| Way | What happens | Taken from |
|---|---|---|
| **One of three** | As today. It stays the most common way. | |
| **Three sets** (`next/sets.jpg`) | Three sets of 2 cards that belong together, one that brings something and one that uses it. You take a whole set or nothing. | Hearthstone's [Dungeon Run](https://hearthstone.wiki.gg/wiki/Dungeon_Run) offers 3 sets of 3 cards after each win; its [Arena](https://blizzardwatch.com/2025/05/30/hearthstone-revamps-arena/) opens with a legendary card and 3 that work with it |
| **Three piles** | Three piles lie face down, 1 card in each. Look at the first: take it all, or leave it, and 1 card is added to it. Then the second, then the third. Leave all three and you get the top card of the deck unseen. The piles you left are still there next time, and larger. | the [Winston draft](https://magic.wizards.com/en/news/feature/winston-draft-2005-03-25), which Richard Garfield made for two players of Magic |
| **Six on the table** (`next/share.jpg`) | You take 1 card, then the lord of the stretch takes 1, until each has 2. He plays his against you. Do you take what helps you, or what would hurt you? | the open Rochester draft of Magic ([described here](https://draftsim.com/mtg-draft-variants/)) |
| **The dear card** | One card, a grade rarer than you could expect, with a price you see: a Burden, some maximum Health, or 2 cards of your own. Take it or leave it. | |
| **What he showed you** | After some fights you may take one of the cards the enemy played in that fight. | |

Two more, for later:

- **The beginning.** Before the first fight you choose 1 of 3 beginnings. Each replaces 3 cards of your starting deck with 3 of one theme, some of them from another school. One character then begins in many ways.
- **The unfinished card.** A weak card that becomes a strong one after you have played it a number of times.

**A warning from others.** In 2017 Hearthstone made the first two Arena picks come from a small pool of cards that were meant to work together. Players disliked being pushed into a plan, and [it was dropped](https://www.pcgamer.com/hearthstone-to-drop-restrictive-arena-synergy-picks-system). So the offers here lean, and never force. Legends of Runeterra does it that way: its [Expeditions](https://outof.games/news/494-legends-of-runeterra-expeditions-review/) mix picks that follow your deck with wild picks that do not.

## 3. The road

### 3.1 Kinds of stretch (`next/kinds.jpg`)

About half of all stretches stay as they are, always including the first. The others have a shape of their own, named on the strip from the start: **The Hunt** (the lord meets you early, leaves after 3 rounds, and keeps his wounds), **The Siege** (fight after fight, no camp before the lord), **The Night March** (no camp; short rests that make the lord readier), **Two Lords** (you choose one, the other returns in a later stretch), **The Empty Land** (only stronger enemies and much road). The Hunt follows Hearthstone's [Tombs of Terror](https://hearthstone.wiki.gg/wiki/Tombs_of_Terror), where a boss keeps the damage you did to it.

### 3.2 Two ways on (`next/two-ways.jpg`)

About twice in a stretch you choose which of two fights comes next, and you see what each pays. The one you leave comes back later, 1 level higher, and pays twice as much. It is always a fight against a fight, never a fight against a rest. [Hades](https://www.quartertothree.com/fp/?p=51083) shows the prize on the door in the same way.

### 3.3 Raise the stake (`next/stake.jpg`)

Before some fights you may accept a hardship for a named prize. Take it in several fights in a row and the prizes get better; decline once and the row starts anew. The hardships are things like 1 card less a round, no healing after the fight, or an enemy that starts with Guard. At least one is chosen against your own deck, because otherwise you always take the one your deck does not feel. It follows [Ultimatum](https://www.pathofexile.com/ultimatum) in Path of Exile and the trials of [Monster Train](https://www.bluestacks.com/blog/game-guides/monster-train/mstn-beginners-guide-en.html).

### 3.4 The lord makes ready (`next/stake.jpg`, upper half)

You see what the lord prepares while you are on the road: Guard at the start, more Health, one card more in round 1. Some of it you can undo by a job or by beating the right enemy.

## 4. The run

- **Those you let go return.** The escape rework gives three ends to a fight. The one who got away comes back stronger; the one you let go may repay it.
- **One rival for the whole run**, the approved gatekeeper: met two or three times, and he builds a deck as you do. He can also sit across from you at *Six on the table*. [PokéRogue](https://wiki.pokerogue.net/trainers:rival) does this with one rival who grows along with you.
- **The Year.** One rule for the whole run, known from the start (a hungry year, a year of war), which turns into another after the third lord. [Battle Brothers](https://battlebrothersgame.com/dev-blog-92-late-game-crises/) has late crises of this kind.
- **Things to carry.** A card that does nothing in a fight but pays when you bring it to the lord. [Slay the Spire 2](https://slaythespire.wiki.gg/wiki/Slay_the_Spire_2:Spoils_Map) calls them quest cards.
- **A bargain after the lord.** Something strong at a price that falls on you later in the run.
- **Late hardships.** From the fifth stretch on, each brings a lasting hardship that a deed can lift.
- **The one who came before.** Your last character, with the deck that character died with, as an enemy. [NetHack](https://nethackwiki.com/wiki/Bones) has left the graves of dead characters for the next one to find for decades.

## 5. The order of building

| Round | What | Why then |
|---|---|---|
| **1** (built) | cards of every school; Three sets; Three piles; Kinds of stretch; Two ways on; Raise the stake | changes every run from the first stretch, and needs little that is new |
| **2** (the first four built) | Six on the table; The dear card; What he showed you; The lord makes ready; those you let go return; the rival; The Year; The beginning | needs the escape rework, and enemy wording for more cards: 40 of the 615 have it today |
| **3** | Things to carry; the bargain; late hardships; the unfinished card; the one who came before | matters in long runs. In the bots' runs the middle one ends around the third stretch, so most runs would not reach these yet |

Rules for all of it:

- **At most one new thing at a time.** One rule for the run, one for the stretch, one for the step. In Teamfight Tactics several such systems at once [paid out too much together](https://teamfighttactics.leagueoflegends.com/en-us/news/dev/dev-tft-inkborn-fables-learnings/), and surprises nobody could plan for were disliked.
- **Nothing is added on top.** Each new step takes the place of an old one, and the number of cards, upgrades, and removals in a stretch stays where the scarcity round put it. The bots measure it. The kinds of stretch are measured one by one: a stretch without a camp may be deadly for the weak characters.
- **How to tell whether it works.** Bots that prefer different things play each character. Counted are the mechanics their decks rest on at the end of the third stretch, and how far each kind of deck gets. If one kind of deck wins everywhere, the draft is wide only on paper.

## 6. How a run could go

A Sworn Sword. The first stretch is a Common Road. After the second fight three sets lie there: shields, spearmen, Bleed. You take Bleed. Now single Bleed cards come more often, and at the next offer *Blood on the Floor* turns up, which turns the enemy's Bleed into your Guard. Two ways on: the Hedge Knight now, or the Crossbowmen for gear. You take the knight, and the Crossbowmen will be back.

The second stretch is a Hunt. The lord stands before you at the third step, you give him wounds and Bleed for 3 rounds, and he is gone. Three piles by the road: the first you leave, the second you leave, in the third lies a card you do not want, and you draw blind. At the lord's gate you have raised the stake twice. The third prize would remove 2 cards. The hardship is 1 card less a round. You are at 11 Health.

## 7. Left out, and why

- **Enemies that secretly ease off when you do badly.** It rewards playing badly, and the same run would no longer unfold the same way twice.
- **Going straight to the lord to skip fights.** Fights are not optional here.
- **Laying out the whole road yourself.** It takes away what you do not know.

## 8. What was not checked

- Slay the Spire 2 is in Early Access, so its details may have changed.
- Pages of Griftlands and Inscryption could not be opened. *The unfinished card* and *What he showed you* therefore stand without a source.
- The shares in 2.1 were a first setting. The ones in use stand in `RULES` of `play/game/draft.js`.

## 9. More decisions with a few choices each

The next step still comes by itself. What the designer likes is a choice of two or three once it is there (30 December): each choice understood at a glance, each with a price, none of them right every time. So every idea here names its choices, what they cost, and what it takes the place of. All of them are built but the last, *The bet with the rival*. What was changed on the way stands below.

**Around a fight**

| Decision | The choices | Takes the place of |
|---|---|---|
| **What you take from the dead** | A stronger enemy is slain, and there is time for one thing: the trophy · the gear · the purse, with the coin of two fights | the fixed pay of that enemy |
| **How you begin** | *Call the enemy out*: the enemy starts with Guard, and pays more coin · *From behind*: the enemy plays 1 card less in round 1, and leaves no trophy · *Walk up*: as always | the sheet before some fights |
| **Where you stand** | Two grounds, and each holds for both sides. The bridge: nobody plays more than 3 cards a round. The slope: attacks for 2 Effort or more deal 4 more. The reeds: no attack hits in round 1 | a condition on the fight, which you now choose yourself |
| **Who goes first** | Two enemies stand there and you fight both, one after the other without a rest between them. You say who is first. The second one watches, and starts with Guard | two ordinary fights |

**On the road**

| Decision | The choices | Takes the place of |
|---|---|---|
| **One stand stays open** | It rains on the market, and only one of them waits for you: the healer · the smith · the trader | a market |
| **The guide** | *The short way*: one step fewer, and the next enemy is a stronger one · *The long way*: one more thing by the road, and the lord has more Guard · *Alone*: as it is | a job |
| **I divide, you choose** | Somebody helped you and wants a share. Cards, coin, and a salve lie in two heaps. You take one, and that person leaves with the other. In later stretches you divide and the other one chooses | three doors |
| **The wounded man** | *Give him your salve*: you lose Health, and he stands beside you in the fight against the lord · *Take his purse*: coin, and Guilt in your deck · *Walk on* | an event |

**For longer**

| Decision | The choices | Takes the place of |
|---|---|---|
| **Which land** | Two stretches to choose from, each with its lord and its shape. The other one is gone | the sheet that begins a stretch, once or twice a run |
| **What they call you** | After every second lord one of two names, each a small rule for the rest of the run. *The Patient*: a card you keep in your hand costs 1 less the next round, once a round. *The Butcher*: slaying an enemy heals 3, and a broken one pays nothing | a part of the lord's pay |
| **What you leave behind** | At the gate of a stretch somebody wants a toll: a card of your choice · 4 maximum Health · all your coin. Whoever pays nothing fights the gatekeeper | the first fight of a late stretch |
| **The bet with the rival** | Before the lord: who gets there with more Health, with fewer Burdens, or with more slain? You name what is counted, and the rival names the stake | a job, once the rival is built (round 2) |

**What to build first.** *What you take from the dead*, *One stand stays open*, and *How you begin*. They need no new kind of screen (the side by side of "Two ways on" carries them), they give nothing on top of what a stretch pays today, and each of them can be read in a few seconds. *Where you stand* is the most interesting one in a fight, and needs the most testing. 

**Limits.** At most one of these in a stretch, beside "Two ways on" and the stake. No choice is offered whose better side is plain from your deck: a healer against a smith is a question at half Health, and none at full Health, so the game looks at your state before it asks.

**What was changed when they were built** (31 December). The numbers in use stand in `GAUNTLET.md`.

- *How you begin*: from behind there is no coin either, and 1 card less to choose from. Without that price it was the better side for every hale deck.
- *Where you stand*: six grounds instead of three. The slope counts the first attack of a round and not attacks for 2 Effort, since many decks have no such card.
- *One stand stays open*: you see all three stands and their prices, and the first thing you buy decides who stays.
- *The wounded man*: he takes Health from the lord only while you have half of yours, so that the salve is not simply good.
- *What you leave behind*: 3 maximum Health and not 4. For the characters with 20 to 24 Health 4 was out of the question.
- *What they call you*: a name takes the place of the lord's gear. It comes after any lord from the second stretch on, three times a run at most.
- *I divide, you choose*: from the third stretch on you see what the other one wants.
- *The lord makes ready*: the lord begins with 15% less Health, so that three preparations, all carried out, are about what a lord is today, and undoing them is a gain.
- *Six on the table*: under each card stands what it does in the lord's hand. Without that line nobody could tell which card would hurt.
- *What the enemy showed you* did not hand over the card of the enemy, which has no words and no price for you, but the card of yours that does most nearly the same. In play the pair could not be understood, so it is out.
