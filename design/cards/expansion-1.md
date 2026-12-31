# Expansion 1: more cards for every school, and cards for everybody

The brief: new cards for all thirteen schools, "for more variety and interaction", and cards that belong to no school and that any character may find, in every rarity. This file holds the reasoning: what each school did and did not do before, every idea with what it is for, and what was cut and why. The cards themselves are in `cards.js` (blocks headed "expansion 1" at the end of each table), the rules they need in `play/game/fight.js` (one block at the end) and `play/game/EFFECTS.md` (section "Expansion 1").

How this file was made: the tables of built cards are printed from the built data, so that they cannot disagree with the game (name, tier, kind, cost, text, upgrade and flavour from `cards.js`; "what it is for" and "meets" from the notes that each new card carries there, `EXP1`). The analysis, the cut list and the notes are written by hand. The build came first and this file second, so the cut list is the list of ideas that fell during the build, not a list drawn up before it.

## What the expansion is after

The designer's complaint is that a round tends to be "play my attacks and my Guard". The cards below are picked to break that in five ways, and every card in the tables names the one it serves.

1. **Cards that stay in play.** One new keyword, **Lasting**: the card stays on the table and does something every round, and almost every one of them names what ends it ("leaves play at the end of a round in which you played no attack card"). The condition is the point: a Lasting card is a promise about how the following rounds will be played, and the round in which it is cheaper to break the promise is a real decision. 30 of the 126 cards are Lasting: one to three in every school, six among the cards of no school, and one mythic. No two share a condition within a school.
2. **Cards that answer what the enemy shows**: how many cards (Shoulder Through, Cover Up, Narrow Ground, The Head Sent Home), whether one attacks (Let Him Think, Walk It Down), a Wind-up (Bad Timing, Brace for It, While He Recovers), Guard and Armour (Take His Shield, Cut the Straps).
3. **Cards whose worth is timing, position and the state of the deck**: leftmost and rightmost card of the hand (Lead Hand, Late Cut), what was played just before (Give and Take, Back Off), the discard pile and the draw pile (Second Pass, Dregs, Try It Again, Antiphon, Think Ahead), the round of the fight (Outlast), the size of the deck (Travel Light).
4. **Cards that change the terms**: for a round (Holy Day, Narrow Ground) or for the fight (Shield First, Throw Down the Glove, Say Nothing, No Way Out, The New Words).
5. **Cards that touch what few cards touched**: Burdens (ten cards: Shoulder It, Lay It Down, Walk It Off, Pass It On, Look Too Long, Confess, Offer It Up, Keep Your Word, His Problem Now, The Marrowall Stone), Nerve as a price (Not Today, Set Your Jaw, Cold Fury), coin (Buy a Moment, Side Bet, Name Your Price, His Parole), followers and gear (Roll Call, Strength in Numbers, Tighten the Straps, Well-Worn Kit, Know Your Tools, Tools of the Trade), the enemy breaking and getting away (Nowhere to Run, Run It Down, As He Runs, The Thief-Taker's Knot), upgrades (Master's Hand).

Schools meet: every school has at least two new cards that are made for one particular other school, and the pairs follow the eight characters (each has two schools open) plus a few bridges between characters. The pairs are named in each school's section and gathered in the table "Where the schools meet".

Burdens are not made into a hidden advantage. The cards that pay for holding one begin below the ordinary rate for their cost and are capped: Keep Your Word gives 3 Guard less than Vow of the Shield with no Burden in the hand, 1 more with one, and stops at two; Pass It On gives the Hex of the plain card Hex with a Burden and half of it without. Offer It Up and His Problem Now cannot be played at all without one. The rest only undo the harm, and pay for that with a card, Health or a place in the deck (Confess, Shoulder It, Lay It Down, Walk It Off). Look Too Long goes the other way and takes a Dread on.

## The schools, one by one

Counts are common / uncommon / rare / legendary. "Before" is the school as it stood, "added" the new cards.

### Heavy: The Headsman’s Trade

Open to: The Executioner (with Fear).

- **Before:** 20 cards, 8 / 6 / 4 / 2. Kinds: 13 attack, 4 trick, 3 guard. Cost: 3 at 0, 5 at 1, 11 at 2, 1 at 3.
- **What it did:** One expensive attack a round, and cheap cards that pay after it (Follow Through, Brace the Haft, Backswing, Draw Breath). Rounds of preparing (Bide, Wind Up, Set Your Feet, The Long Breath). Two answers to a Wind-up (Breaker, Cut It Short). Held Blow is its one card about waiting.
- **What it could not do:** Anything against an enemy that plays several small cards a round, which its own description names as its weakness. Anything that stays in play. Any price but Effort. Any Fear, though the Executioner carries both schools. 13 of 20 cards are attacks and 11 cost 2, so a round was "the Heavy card, then what the last Effort buys".
- **Other schools and systems it touched:** Tempo, by the two Wind-up answers. Nothing else.
- **Added:** 8 cards, 2 / 3 / 2 / 1. Kinds: 4 attack, 4 trick. Cost: 2 at 0, 3 at 1, 3 at 2. The school now has 28 cards, 10 / 9 / 6 / 3.
- **What the new cards give it:** An answer to the many-card enemy (Shoulder Through). Health as a second purse (Put Your Back Into It, Spit Blood). A blow that frightens when it lands whole (Bone-Breaker). Effort moved from one round to the next (Save Your Strength). A round of the enemy bought with damage (Stagger). Two Lasting cards that pull opposite ways: Raised Axe wants an attack every round and so argues with Bide and Wind Up; The Champion's Pace gives a fourth Effort while a round has at most two cards, so every cheap card in the deck becomes a question.
- **Where it meets another school:** Blood: Put Your Back Into It, Spit Blood (and Second Effort from Blood). Fear: Bone-Breaker (and Take Your Time from Fear). Nerve reaches it with Dead Weight and Keep It Back.

| Name | School | Tier | Kind | Cost | Text | Upgraded | What it is for | Meets | Flavour |
|---|---|---|---|---|---|---|---|---|---|
| **Shoulder Through** | Heavy | common | attack | 2 | Deal 14. If the enemy shows 2 or more cards, deal 22 instead. | Deal 14. If the enemy shows 2 or more cards, deal 22 instead and draw 1 card. | An answer to the weakness the school names for itself: an enemy that plays several small cards a round. | what the enemy shows | Two of them in one doorway. Aim for the doorway. |
| **Put Your Back Into It** | Heavy | common | attack | 1 | **Blood** 3. Deal 14. This card counts as a **Heavy** card. | **Blood** 2. Deal 14. This card counts as a **Heavy** card. | A Heavy card paid in Health, not Effort: it switches on Follow Through, Brace the Haft and Backswing and leaves 2 Effort for a real Heavy card. | blood | Something tears. Keep swinging. |
| **Raised Axe** | Heavy | uncommon | trick | 1 | **Lasting**. At the start of each round, your first attack this round deals 5 more damage. Leaves play at the end of a round in which you played no attack card. | Costs 0 Effort. | Stays in play while you attack every round, so it argues with Bide, Wind Up and every other round of preparing. | Lasting | Easier to keep it up there than to lift it twice. |
| **Spit Blood** | Heavy | uncommon | trick | 0 | **Blood** 2. Next round you have 1 more Effort, and your first attack next round deals 4 more damage. | **Blood** 1. Next round you have 1 more Effort, and your first attack next round deals 4 more damage. | The school’s preparing round bought with Health. The next round is Raw as well, with 4 Effort to spend. | blood | Red on the snow, and then you get up. |
| **Bone-Breaker** | Heavy | uncommon | attack | 2 | Deal 16. If this attack makes the enemy lose 12 Health or more, the enemy gains 6 **Fear**. | Deal 18. If this attack makes the enemy lose 10 Health or more, the enemy gains 6 **Fear**. | One big blow that lands whole frightens. The enemy’s Guard decides it, so it is played after the Guard is gone. | fear | Everybody in the yard heard it go. |
| **Save Your Strength** | Heavy | rare | trick | 0 | Effort you do not spend this round is not lost. Next round you have that much more Effort (up to 2 more). | **Held**. Effort you do not spend this round is not lost. Next round you have that much more Effort (up to 2 more). | Gives nothing by itself. It moves Effort to the round that needs it: a round of one card, then a round of five Effort. | timing | The Marrowall men have gone three years unpaid. They ration everything. |
| **Stagger** | Heavy | rare | attack | 2 | **Once in a fight**. Deal 18. If your attacks have made the enemy lose 15 Health or more this round, the enemy is **Stalled** next round. | **Once in a fight**. Deal 18. If your attacks have made the enemy lose 12 Health or more this round, the enemy is **Stalled** next round. | A round of the enemy bought with damage, so the enemy’s Guard and Armour decide whether it works. Played last in a round. | the enemy’s next round | He is still standing. He has not been told yet. |
| **The Champion’s Pace** | Heavy | legendary | trick | 1 | **Lasting**. At the start of each round, gain 1 Effort. Leaves play at the end of a round in which you played 3 or more cards. | Costs 0 Effort. | Four Effort a round for a deck that plays two cards a round. The third card ends it, so every cheap card in the deck is now a question. | Lasting | Hadren, the King’s Champion, walks to his fights. They wait for him. |

### Quick: A Thousand Cuts

Open to: The Sellsword (with Foul).

- **Before:** 21 cards, 8 / 6 / 5 / 2. Kinds: 10 trick, 9 attack, 2 guard. Cost: 8 at 0, 12 at 1, 1 at 2.
- **What it did:** Many cheap attacks. Follow-up. Counts of the attacks and of the cards played this round (Third Cut, Spring Back, Find the Beat, Whirl, Never Twice in One Place). Draw. Two powers for the fight (Find the Rhythm, A Thousand Cuts).
- **What it could not do:** Every count began again each round: nothing rewarded keeping a pace over several rounds. Nothing cared where a card sits in the hand or what the deck looks like. Foul, the Sellsword's other school, was only "more cheap cards", and Bleed, which wants many small hits, had no card here.
- **Other schools and systems it touched:** None by name.
- **Added:** 7 cards, 2 / 2 / 2 / 1. Kinds: 5 attack, 2 trick. Cost: 2 at 0, 5 at 1. The school now has 28 cards, 10 / 8 / 7 / 3.
- **What the new cards give it:** Position in the hand (Lead Hand). The state of the deck (Second Pass). A pay-off for free cards (Add It Up). Bleed by many small hits (Paper Cuts, Sore Spot). A pace over rounds: Momentum grows while every round holds three attacks, and No Rest Between pays a round of four attacks with Effort and a card for the next.
- **Where it meets another school:** Foul: Add It Up (and Shank from Foul). Bleed: Paper Cuts, Sore Spot.

| Name | School | Tier | Kind | Cost | Text | Upgraded | What it is for | Meets | Flavour |
|---|---|---|---|---|---|---|---|---|---|
| **Lead Hand** | Quick | common | attack | 0 | Deal 2. If this is the leftmost card in your hand, deal 6 instead. | Deal 2. If this is the leftmost card in your hand, deal 6 instead and draw 1 card. | Cards to its left must be played first. A free attack that sets the order of the round. | position in the hand | The hand he is not watching. |
| **Paper Cuts** | Quick | common | attack | 1 | Deal 2 3 times. Each of these attacks that makes the enemy lose Health gives the enemy 1 **Bleed**. | Deal 2 4 times. Each of these attacks that makes the enemy lose Health gives the enemy 1 **Bleed**. | Three attacks for every count the school keeps, and Bleed for each one that gets through Guard and Armour. | bleed | None of them would kill a man. All of them might. |
| **Add It Up** | Quick | uncommon | attack | 1 | Deal 6, and 3 more for each card you have played this round that cost 0 Effort (up to 12 more). | Deal 8, and 3 more for each card you have played this round that cost 0 Effort (up to 15 more). | Pays for free cards. Foul has six of them, and Jab, Backhand and Third Cut count too. | foul | A sellsword’s arithmetic: nothing, nothing, nothing, and then the bill. |
| **Sore Spot** | Quick | uncommon | attack | 0 | Deal 3. If the enemy has **Bleed**, deal 3 3 times instead. | Deal 4. If the enemy has **Bleed**, deal 4 3 times instead. | One attack, or three once the enemy bleeds: for the counts this school keeps, and for every effect that happens on each attack. | bleed | The same place again. He knows, and it does not help. |
| **Momentum** | Quick | rare | trick | 1 | **Lasting**. At the start of each round, your attacks deal 1 more damage this round for each round this card has been in play (up to 4 more). Leaves play at the end of a round in which you made fewer than 3 attacks. | Costs 0 Effort. | Grows for as long as every round holds three attacks. A round of Guard throws it away. | Lasting | Stop once and you must learn it all again. |
| **Second Pass** | Quick | rare | attack | 1 | Deal 6, and 1 more for each card in your discard pile (up to 12 more). | Deal 8, and 1 more for each card in your discard pile (up to 14 more). | Strongest just before the discard pile is shuffled, weakest just after: a card whose worth is the state of the deck. | what is left in the deck | Everything you have already tried is still on the floor between you. |
| **No Rest Between** | Quick | legendary | trick | 1 | **Lasting**. At the start of each round, if you made 4 or more attacks last round, gain 1 Effort and draw 1 card. | Costs 0 Effort. | Each round of four attacks pays for the next one. The mirror of The Champion’s Pace, and no deck can keep both. | Lasting | Ordgar of Ormbrook rode the lists until nobody was left to unhorse. |

### Curse: The Evil Eye

Open to: The Crone (with Tempo).

- **Before:** 22 cards, 8 / 8 / 4 / 2. Kinds: 18 curse, 2 attack, 1 guard, 1 trick. Cost: 2 at 0, 16 at 1, 3 at 2, 1 at none.
- **What it did:** Hex in many shapes (flat, by condition, held, growing), three pay-offs (Tally, Blight, Name It), Weakened (Evil Eye, Hollow Words), Wither, Doom. Feed on It heals. Spite counts Burdens.
- **What it could not do:** Defence: 1 Guard card of 22. Any use of what the Crone's other school learns about the enemy. Anything about the deck or about time, but for Doom and the Witch-Knot. 16 of 22 cards cost 1, and a round was "the two or three Hex cards I drew".
- **Other schools and systems it touched:** Burdens (Spite). Faith reaches it with Dirge and Cast Out, Blood with Blood Tithe.
- **Added:** 8 cards, 2 / 3 / 2 / 1. Kinds: 7 curse, 1 guard. Cost: 8 at 1. The school now has 30 cards, 10 / 11 / 6 / 3.
- **What the new cards give it:** Hex paid for by knowing the enemy (Seen Coming, Old Acquaintance). A defence owed to the Hex already laid (Avert, The Lullaby). A curse that works while the hands stay off the steel (Hanging Curse: Open Vein and Tally end it). Burdens in both directions: Pass It On gets rid of one at the ordinary rate, Look Too Long takes one on for the strongest plain curse. A card worth most at one moment of the deck's turning (Dregs).
- **Where it meets another school:** Tempo: Seen Coming, Old Acquaintance (and Foretold, Bad Timing from Tempo). Burdens: Pass It On, Look Too Long.

| Name | School | Tier | Kind | Cost | Text | Upgraded | What it is for | Meets | Flavour |
|---|---|---|---|---|---|---|---|---|---|
| **Seen Coming** | Curse | common | curse | 1 | The enemy gains 2 **Hex**. **Read**: the enemy gains 4 **Hex** instead. | The enemy gains 2 **Hex**. **Read**: the enemy gains 4 **Hex** instead and you draw 1 card. | Hex that is paid for by knowing the enemy’s cards. | tempo | She had the words ready before he moved. |
| **Avert** | Curse | common | guard | 1 | Gain 7 Guard. If the enemy has 6 **Hex** or more, the enemy deals 4 less damage this round. | Gain 8 Guard. If the enemy has 4 **Hex** or more, the enemy deals 5 less damage this round. | The school had one Guard card. This one is worth more the further the curse has gone. | defence | Two fingers and a spit. It has stopped worse. |
| **Old Acquaintance** | Curse | uncommon | curse | 1 | The enemy gains 2 **Hex**, and 1 more for each different card of this enemy that is **Known** (up to 3 more). | The enemy gains 2 **Hex**, and 1 more for each different card of this enemy that is **Known** (up to 5 more). | Grows with every card of the enemy you have seen, in this fight or an earlier one. | tempo | You know its habits. That is most of a curse. |
| **Hanging Curse** | Curse | uncommon | curse | 1 | **Lasting**. At the start of each round, the enemy gains 1 **Hex**. Leaves play at the end of a round in which you played an attack card. | **Lasting**. The enemy gains 1 **Hex**. At the start of each round, the enemy gains 1 **Hex**. Leaves play at the end of a round in which you played an attack card. | A curse that keeps working while your hands stay off the steel. Open Vein and Tally end it. | Lasting | Said once, and left in the air over him. |
| **Pass It On** | Curse | uncommon | curse | 1 | A Burden of your choice in your hand is set aside until the fight ends, and the enemy gains 4 **Hex**. If you have no Burden in your hand, the enemy gains 2 **Hex**. | A Burden of your choice in your hand is set aside until the fight ends, and the enemy gains 5 **Hex**. If you have no Burden in your hand, the enemy gains 3 **Hex**. | Clears a Burden out of the hand for the fight and pays the ordinary rate for it, no more. | burdens | It was never yours to begin with. Now it is his. |
| **Dregs** | Curse | rare | curse | 1 | The enemy gains 2 **Hex**. If your draw pile is empty, the enemy gains 7 **Hex** instead. | Costs 0 Effort. | Worth most at one moment of the deck’s turning, which draw cards can bring about. | what is left in the deck | What is left in the cup was always going to be there. |
| **Look Too Long** | Curse | rare | curse | 1 | The enemy gains 6 **Hex**. A Dread is added to your discard pile for this fight. | The enemy gains 8 **Hex**. A Dread is added to your discard pile for this fight. | The strongest plain curse, at the price of a Burden. Spite, Pass It On and Wear It Openly can use the Dread, and every other deck simply carries it. | burdens | It looked back, which the old women said it would. |
| **The Lullaby** | Curse | legendary | curse | 1 | **Lasting**. At the start of each round, if the enemy has 8 **Hex** or more, the enemy is **Weakened** this round. | **Lasting**. At the start of each round, if the enemy has 6 **Hex** or more, the enemy is **Weakened** this round. | The defence the school never had, owed to the Hex already laid. The Mindless do not hear it. | Lasting | No spinning after dark. The Night Mother hums it anyway. |

### Blood: The Red Ledger

Open to: The Penitent (with Faith) and The Deserter (with Foul).

- **Before:** 22 cards, 8 / 6 / 6 / 2. Kinds: 9 trick, 9 attack, 3 guard, 1 curse. Cost: 8 at 0, 11 at 1, 3 at 2.
- **What it did:** Blood with a number pays Health for strong effects. Raw (lost Health last round). Wounds in the hand as fuel (Use the Pain, Old Scars, Pick the Scab, Cauterise, Share the Wound) and in the deck (Reckoning). Cards for low Health (Back to the Wall, Nothing Left to Lose). The Red Ledger heals it back.
- **What it could not do:** Raw looks at last round only, so the order of play inside a round did not matter. No steady engine made of Health. One curse. No card for a Heavy deck, though paying Health for a big blow is the same thought, and nothing from Faith's side, though the Penitent holds both.
- **Other schools and systems it touched:** Curse (Blood Tithe). Faith reaches it with Penance and Martyr's Share.
- **Added:** 7 cards, 2 / 2 / 2 / 1. Kinds: 4 trick, 1 attack, 1 guard, 1 curse. Cost: 2 at 0, 5 at 1. The school now has 29 cards, 10 / 8 / 8 / 3.
- **What the new cards give it:** This round, not last round (Taste of Iron: a Blood card played first switches it on; Write It in Red is played last). Guard that grows as Health falls (Bare Your Teeth). The second Heavy card of a round, bought with Health (Second Effort). An engine: Run Hot pays 2 Health a round for an Effort and ends only when a round has no attack card. Healing worth most late (Lick Your Wounds). Blood for Blood turns the school's own cost into the enemy's loss.
- **Where it meets another school:** Heavy: Second Effort (and Put Your Back Into It, Spit Blood from Heavy). Curse: Write It in Red. Faith reaches it with Mortify and Offer It Up, Foul with Spit in His Eye.

| Name | School | Tier | Kind | Cost | Text | Upgraded | What it is for | Meets | Flavour |
|---|---|---|---|---|---|---|---|---|---|
| **Taste of Iron** | Blood | common | attack | 1 | Deal 7. If you have lost Health this round, deal 12 instead. | Deal 7. If you have lost Health this round, deal 12 instead and gain 4 Guard. | Raw looks at last round. This looks at this one: a Blood card played first, or the enemy’s Counter, switches it on. | order of play | Your own, mostly. |
| **Bare Your Teeth** | Blood | common | guard | 1 | Gain 5 Guard, and 1 more for each 2 Health you are missing (up to 7 more). | Gain 6 Guard, and 1 more for each 2 Health you are missing (up to 9 more). | Guard that grows as Health falls, for a school that spends Health. | defence | Nothing guards like a man with little left to guard. |
| **Second Effort** | Blood | uncommon | trick | 0 | Can only be played if you have played a **Heavy** card this round. **Blood** 2. Gain 2 Effort. | Can only be played if you have played a **Heavy** card this round. **Blood** 1. Gain 2 Effort. | The second Heavy card of a round, bought with Health. | heavy | The first swing was strength. This one is spite. |
| **Write It in Red** | Blood | uncommon | curse | 1 | The enemy gains 2 **Hex**, and 1 more for each 2 Health you have lost this round (up to 4 more). | The enemy gains 3 **Hex**, and 1 more for each 2 Health you have lost this round (up to 5 more). | Hex for the Health your own cards have cost you this round. It is played last. | curse | The League keeps its books in ink. This one is older. |
| **Run Hot** | Blood | rare | trick | 0 | **Lasting**. At the start of each round, lose 2 Health and gain 1 Effort. Leaves play at the end of a round in which you played no attack card. | **Lasting**. Draw 1 card. At the start of each round, lose 2 Health and gain 1 Effort. Leaves play at the end of a round in which you played no attack card. | Four Effort every round and every round Raw, for 2 Health a round. It ends when you hold back for a round, and not before. | Lasting | You can stop whenever you like. You only have to stop. |
| **Lick Your Wounds** | Blood | rare | trick | 1 | **Once in a fight**. Heal 1 Health for each 2 Health you are missing (up to 8). | Costs 0 Effort. | Healing that is worth most late and low, where this school lives. | timing | Not a cure. Only less of it on the outside. |
| **Blood for Blood** | Blood | legendary | trick | 1 | **Once in a fight**. For the rest of the fight, each time one of your own cards costs you Health, the enemy loses as much Health. | Costs 0 Effort. | Every Blood cost becomes a loss the enemy’s Guard cannot stop, and counts towards a Spoil number. | the school’s own rule | Prior Thelan had thirty monks, and kept count on his own back. |

### Faith: The Penitent

Open to: The Penitent (with Blood).

- **Before:** 20 cards, 8 / 6 / 4 / 2. Kinds: 10 trick, 4 guard, 4 attack, 2 curse. Cost: 3 at 0, 13 at 1, 4 at 2.
- **What it did:** Litany: numbers that grow with every Litany card played in the fight. Guard, healing, two pay-offs (Judgement, Requiem), tools against the Dead and the Bodiless (Ring the Bell, Bless the Blade, Cast Out). Penance pays Health, Martyr's Share counts Wounds, Amen rewards a round of Litany cards only.
- **What it could not do:** No card prepared another. Nothing touched the discard pile. Guilt silences the school and only Lay On Hands and Cast Out did anything about Burdens. In a deck of two schools every other card slows the count, so the school punished the very thing a character with two schools is meant to do.
- **Other schools and systems it touched:** Blood (Penance, Martyr's Share), Curse (Dirge, Cast Out).
- **Added:** 8 cards, 2 / 3 / 2 / 1. Kinds: 8 trick. Cost: 5 at 0, 3 at 1. The school now has 28 cards, 10 / 9 / 6 / 3.
- **What the new cards give it:** A free Litany card for 1 Health (Mortify). A card spent on the next attack (Invocation). Confess gives back the hand a Burden took, and is no Litany card, so Guilt does not stop it. A chant that goes on counting (Plainsong). A Wound made part of the office (Offer It Up). The verse said again (Antiphon). A truce that binds both sides (Holy Day). The New Words makes every card count as a Litany card, which turns a deck of two schools into one deck.
- **Where it meets another school:** Blood: Mortify, Offer It Up. Burdens: Confess. Every other school: The New Words.

| Name | School | Tier | Kind | Cost | Text | Upgraded | What it is for | Meets | Flavour |
|---|---|---|---|---|---|---|---|---|---|
| **Mortify** | Faith | common | trick | 0 | **Litany**. **Blood** 1. Draw 1 card. | **Litany**. **Blood** 1. Draw 2 cards. | A free Litany card for 1 Health. It makes the next round Raw. | blood | The Barefoot of Bittermill forgive one another with a rope’s end. |
| **Invocation** | Faith | common | trick | 0 | Your next attack this round deals 3 more damage. **Litany** 1. | Your next attack this round deals 3 more damage. **Litany** 1. Draw 1 card. | The school had no card that prepares another. This one is spent on the next attack, so it decides which attack that is. | order of play | The saint’s name first. Then the arm. |
| **Confess** | Faith | uncommon | trick | 0 | Every Burden in your hand is set aside until the fight ends. Draw 1 card for each. If you have no Burden in your hand, draw 1 card. | **Held**. Every Burden in your hand is set aside until the fight ends. Draw 1 card for each. If you have no Burden in your hand, draw 1 card. | Not a Litany card, so Guilt does not stop it. It gives back the hand a Burden took and nothing more. | burdens | Said aloud, to anybody. It weighs the same but somewhere else. |
| **Plainsong** | Faith | uncommon | trick | 1 | **Lasting**. **Litany**. At the start of each round, this card counts as 1 **Litany** card played. Leaves play at the end of a round in which you played no **Litany** card. | Costs 0 Effort. | A chant that goes on counting while every round has a Litany card in it. | Lasting | One note, held until the voice gives out. Then the next voice. |
| **Offer It Up** | Faith | uncommon | trick | 0 | **Litany**. Can only be played with a Wound in your hand. The Wound is set aside until the fight ends. This card counts as 2 **Litany** cards played. Heal 2 Health. | **Litany**. Can only be played with a Wound in your hand. The Wound is set aside until the fight ends. This card counts as 3 **Litany** cards played. Heal 2 Health. | A Wound in the hand becomes part of the Litany. Without a Wound it cannot be played at all. | blood | It hurt anyway. It may as well count. |
| **Antiphon** | Faith | rare | trick | 0 | **Litany**. Take a **Litany** card of your choice from your discard pile into your hand. | **Held**. **Litany**. Take a **Litany** card of your choice from your discard pile into your hand. | The verse you need, said again in the same pass of the deck. | the discard pile | One side of the choir asks. The other has heard it before. |
| **Holy Day** | Faith | rare | trick | 1 | **Litany**. **Once in a fight**. Can only be played if you have not attacked this round. The enemy’s attacks deal no damage to you this round. You cannot play attack cards for the rest of this round. | **Held**. **Litany**. **Once in a fight**. Can only be played if you have not attacked this round. The enemy’s attacks deal no damage to you this round. You cannot play attack cards for the rest of this round. | A truce that binds you as well. A deck of Litany Guard and tricks loses nothing by it, and a deck of attacks loses the round. | the terms of the round | No blood may be shed on Saint Orran’s day. Ask Hendreth. |
| **The New Words** | Faith | legendary | trick | 1 | **Once in a fight**. For the rest of the fight, every card you play counts as a **Litany** card. | Costs 0 Effort. | The Litany stops caring what is said. It makes a deck of two schools one deck. | every other school | The old hymns, with new words. The Deacon of Kiteminster sang them. |

### Nerve: Cold Nerve

Open to: The Huntsman (with Bleed).

- **Before:** 20 cards, 8 / 6 / 4 / 2. Kinds: 10 trick, 5 guard, 5 attack. Cost: 6 at 0, 13 at 1, 1 at none.
- **What it did:** Cards that are better left in the hand (Unplayed, Held). Thrown, when Nerve is spent. Steel on one card. Filters for the hand (Second Look). Iron Will counts Nerve and Resolve gives one. Still Water doubles Unplayed.
- **What it could not do:** Nerve was almost never a price printed on a card, and Nerve already spent was simply gone. Nothing for the deck that plays one big card a round, which is the deck that most often has cards left in the hand. Nothing that stays in play.
- **Other schools and systems it touched:** None by name.
- **Added:** 7 cards, 2 / 2 / 2 / 1. Kinds: 4 trick, 2 guard, 1 attack. Cost: 2 at 0, 5 at 1. The school now has 27 cards, 10 / 8 / 6 / 3.
- **What the new cards give it:** Guard for a full hand (Dead Weight). Any card kept for the round that can pay for it (Keep It Back). A second Steel card (Set Your Jaw). Nerve that is gone still counts (Cold Fury). Unblinking pays every round for what was left unplayed the round before. Not Today spends 1 Nerve to stop the enemy's highest attack. Say Nothing keeps the whole hand for the fight: the law of the ice road, brought to any fight.
- **Where it meets another school:** Heavy: Dead Weight, Keep It Back. Bleed reaches it with Stalk and Pick Your Moment.

| Name | School | Tier | Kind | Cost | Text | Upgraded | What it is for | Meets | Flavour |
|---|---|---|---|---|---|---|---|---|---|
| **Dead Weight** | Nerve | common | guard | 1 | Gain 5 Guard, and 2 more for each other card in your hand (up to 8 more). | Gain 7 Guard, and 2 more for each other card in your hand (up to 8 more). | Guard for a full hand: played first, and best in a deck that plays one card a round. | heavy | Everything you are not doing, held in front of you. |
| **Keep It Back** | Nerve | common | trick | 0 | Draw 1 card. Then choose a card in your hand. This round, that card counts as **Held**. | Draw 1 card and gain 3 Guard. Then choose a card in your hand. This round, that card counts as **Held**. | Any card kept for the round that can pay for it. | heavy | Not this round. He will keep. |
| **Set Your Jaw** | Nerve | uncommon | guard | 1 | Gain 8 Guard. **Steel**: this round you also cannot lose more than 5 Health. | Gain 8 Guard. **Steel**: this round you also cannot lose more than 3 Health. | The second card in the game with Steel: Nerve spent to live through one round. | Nerve | Teeth together. It keeps them in. |
| **Cold Fury** | Nerve | uncommon | attack | 1 | Deal 8, and 3 more for each Nerve you have spent in this fight (up to 9 more). | Deal 10, and 3 more for each Nerve you have spent in this fight (up to 12 more). | Nerve that is gone is not wasted: every point spent in the fight stays in this card. | Nerve | The shaking stopped a while ago. That is the worrying part. |
| **Unblinking** | Nerve | rare | trick | 1 | **Lasting**. At the start of each round, gain 2 Guard, and 2 more for each card that was in your hand when the last round ended (up to 6 more). | Costs 0 Effort. | Pays every round for what you left unplayed the round before. | Lasting | Talek says what the king means. The king watches him say it. |
| **Not Today** | Nerve | rare | trick | 0 | Can only be played if you have Nerve. Spend 1 Nerve. The enemy’s attack with the highest damage is not played this round. | **Held**. Can only be played if you have Nerve. Spend 1 Nerve. The enemy’s attack with the highest damage is not played this round. | Nerve as a price on a card. It counts as Nerve spent, for Cold Blood, Dead Calm and Cold Fury. | Nerve | You look at it until it thinks better. |
| **Say Nothing** | Nerve | legendary | trick | 1 | **Once in a fight**. For the rest of the fight, cards left in your hand are not discarded when a round ends. You hold 8 cards at most. | Costs 0 Effort. | Every card is Held. The law of the ice road, brought to any fight. | the terms of the fight | King Carveth has not spoken for eight years. Orrangate listens. |

### Counter: The Wall

Open to: The Sworn (with Oath) and The Sergeant (with Company).

- **Before:** 20 cards, 8 / 6 / 4 / 2. Kinds: 10 guard, 7 attack, 3 trick. Cost: 3 at 0, 13 at 1, 4 at 2.
- **What it did:** Guard, and more of it when the enemy attacks. Unmarked (attacked last round, lost nothing). Guard turned into damage (Shield Rim, Lead With the Shield, Give It Back). Guard that stays (Stay Behind It, Dig In, Lower Nothing, The Wall Remembers).
- **What it could not do:** It looked at the size of the enemy's attack (Match Him, Stop-Thrust) and never at the number of cards. It held no Oath, though the Sworn has both schools, and knew no Companion, though the Sergeant has both. Its fight-long cards were all "more Guard".
- **Other schools and systems it touched:** None by name.
- **Added:** 8 cards, 2 / 3 / 2 / 1. Kinds: 6 guard, 2 trick. Cost: 8 at 1. The school now has 28 cards, 10 / 9 / 6 / 3.
- **What the new cards give it:** Guard by the number of cards shown (Cover Up). A wall with a second man in it (Hold Them Off, Shields Together). An Oath card in this school (Stand as Sworn). Turn the Edge makes each attack that is blocked completely cost the enemy Health. Shield First trades attack for a standing wall. Shield Wall stays until the first Health is lost, and Never Struck First pays an Effort for every round the wall held.
- **Where it meets another school:** Company: Hold Them Off, Shields Together (and Veteran, Level the Pikes from the Company). Oath: Stand as Sworn (and Unstained, Not a Mark on You from the Oath).

| Name | School | Tier | Kind | Cost | Text | Upgraded | What it is for | Meets | Flavour |
|---|---|---|---|---|---|---|---|---|---|
| **Cover Up** | Counter | common | guard | 1 | Gain 3 Guard, and 4 more for each card the enemy shows (up to 12 more). | **Held**. Gain 3 Guard, and 4 more for each card the enemy shows (up to 12 more). | Poor against one card and good against three. | what the enemy shows | Count what is coming. Then be smaller than that. |
| **Hold Them Off** | Counter | common | guard | 1 | Gain 8 Guard. **Order**: the enemy also deals 4 less damage this round. | Gain 8 Guard. **Order**: the enemy also deals 4 less damage this round, and you draw 1 card. | A wall with a second man in it. Any follower switches it on. | company | Somebody else’s spear makes a fine fence. |
| **Shield Wall** | Counter | uncommon | guard | 1 | **Lasting**. Gain 3 Guard. At the start of each round, gain 3 Guard. Leaves play at the end of a round in which you lost Health. | **Lasting**. Gain 4 Guard. At the start of each round, gain 4 Guard. Leaves play at the end of a round in which you lost Health. | Guard every round for as long as nothing gets through. The first Health lost takes it down. | Lasting | Brannok’s men at Stoneward hold it like a door. |
| **Shields Together** | Counter | uncommon | guard | 1 | Gain 8 Guard, and 3 more for each Companion card you have played this round (up to 6 more). | Gain 9 Guard, and 3 more for each Companion card you have played this round (up to 9 more). | Counts the Companion cards of the round, so it is played after them. | company | Rim over rim. Nobody has to like his neighbour. |
| **Stand as Sworn** | Counter | uncommon | guard | 1 | **Oath**. Gain 9 Guard. **Unmarked**: gain 14 instead. | **Oath**. Gain 11 Guard. **Unmarked**: gain 17 instead. | An Oath in this school: it counts for every card that counts Oaths, and a Foul card breaks it. | oath | The post is the oath. Leaving it is the other thing. |
| **Turn the Edge** | Counter | rare | guard | 1 | Gain 6 Guard. This round, each attack of the enemy that your Guard blocks completely makes the enemy lose 4 Health. | Gain 8 Guard. This round, each attack of the enemy that your Guard blocks completely makes the enemy lose 5 Health. | Worth nothing against one great blow you cannot stop and a great deal against three small ones you can. | what the enemy shows | He hits the boss of the shield. His wrist learns something. |
| **Shield First** | Counter | rare | trick | 1 | **Once in a fight**. For the rest of the fight, you begin every round with 6 Guard, and your attacks deal 1 less damage. | Costs 0 Effort. | Trades your attacks for a standing wall. Give It Back and Lead With the Shield make the trade a good one. | the terms of the fight | Dig first. Decide what you are defending afterwards. |
| **Never Struck First** | Counter | legendary | trick | 1 | **Lasting**. At the start of each round, if you are **Unmarked**, gain 1 Effort. | Costs 0 Effort. | Every round the wall holds against an attack pays an Effort the round after. | Lasting | Swithun the justiciar never did. He was very rarely second. |

### Bleed: The Bleeder

Open to: The Huntsman (with Nerve).

- **Before:** 20 cards, 8 / 6 / 4 / 2. Kinds: 9 attack, 7 trick, 4 guard. Cost: 3 at 0, 13 at 1, 4 at 2.
- **What it did:** Bleed: the enemy loses it when it attacks, and it is then halved. Pay-offs for each Bleed (Twist the Blade, Follow the Blood, White as Tallow, Dead on His Feet). Guard by Bleed.
- **What it could not do:** Bleed sleeps in a round in which the enemy does not attack, and only Wait for It cared. Armour takes most from the school of small cuts and it had no answer. The Huntsman's other school is about waiting and no Bleed card waited. Nothing decided the chase when the enemy breaks.
- **Other schools and systems it touched:** None by name.
- **Added:** 7 cards, 2 / 2 / 2 / 1. Kinds: 5 trick, 2 attack. Cost: 1 at 0, 6 at 1. The school now has 27 cards, 10 / 8 / 6 / 3.
- **What the new cards give it:** A free card that is better left in the hand (Stalk) and a cut that grows while it is held (Pick Your Moment). Draw Him On makes the enemy attack. Blood Trail stays while one attack a round gets through. Run It Down lets Bleed decide whether a broken enemy gets away. Cut the Straps takes Armour off for the fight. Walk It Down ends the rounds of rest.
- **Where it meets another school:** Nerve: Stalk, Pick Your Moment. Tempo: Draw Him On. Quick reaches it with Paper Cuts and Sore Spot.

| Name | School | Tier | Kind | Cost | Text | Upgraded | What it is for | Meets | Flavour |
|---|---|---|---|---|---|---|---|---|---|
| **Stalk** | Bleed | common | trick | 0 | The enemy gains 2 **Bleed**. **Unplayed**: the enemy gains 3 **Bleed**. | **Held**. The enemy gains 2 **Bleed**. **Unplayed**: the enemy gains 3 **Bleed**. | A free card that is better left in the hand. It asks whether the round can spare the place. | nerve | You do nothing, and you watch what that does to it. |
| **Pick Your Moment** | Bleed | common | attack | 1 | **Held**. Deal 5. The enemy gains 1 **Bleed**, and 2 more for each round this card has been held (up to 6 more). | **Held**. Deal 7. The enemy gains 1 **Bleed**, and 2 more for each round this card has been held (up to 8 more). | A cut that gets worse the longer you wait with it, at the price of a card less each round. | nerve | The hide is thinnest behind the shoulder. It will turn. |
| **Draw Him On** | Bleed | uncommon | trick | 1 | **Goad** the enemy. The enemy gains 6 **Bleed**. | **Goad** the enemy. The enemy gains 6 **Bleed**. Draw 1 card. | Bleed costs the enemy Health only when the enemy attacks. This makes the enemy attack. | tempo | Show it your back. It cannot help itself. |
| **Blood Trail** | Bleed | uncommon | trick | 1 | **Lasting**. The enemy gains 2 **Bleed**. At the start of each round, the enemy gains 2 **Bleed**. Leaves play at the end of a round in which your attacks made the enemy lose no Health. | Costs 0 Effort. | Bleed every round for as long as one attack a round gets through. Guard and Armour end it. | Lasting | Bright spots on the bracken, closer together every mile. |
| **Run It Down** | Bleed | rare | trick | 1 | **Once in a fight**. The enemy gains 4 **Bleed**. For the rest of the fight, if the enemy breaks and you go after the enemy, your chance to slay the enemy is 3% higher for each **Bleed** on the enemy. | **Once in a fight**. The enemy gains 6 **Bleed**. For the rest of the fight, if the enemy breaks and you go after the enemy, your chance to slay the enemy is 4% higher for each **Bleed** on the enemy. | Bleed decides whether a broken enemy gets away. It is the huntsman’s way to a trophy. | the enemy breaking | Nothing that leaves a trail gets far in the Hawk Forest. |
| **Cut the Straps** | Bleed | rare | attack | 1 | Deal 5. If the enemy has **Armour**, the enemy loses 1 **Armour** for the rest of the fight. If the enemy has none, the enemy gains 4 **Bleed**. | Deal 7. If the enemy has **Armour**, the enemy loses 2 **Armour** for the rest of the fight. If the enemy has none, the enemy gains 5 **Bleed**. | The school of many small cuts loses most to Armour. This takes the Armour off for good. | the enemy’s Armour | Plate is only as good as the leather that holds it on. |
| **Walk It Down** | Bleed | legendary | trick | 1 | **Lasting**. At the end of each round in which the enemy showed no attack card, the enemy loses 1 Health for each **Bleed** on the enemy. | Costs 0 Effort. | Bleed did nothing in a round in which the enemy did not attack. Now there is no round in which the enemy may rest. | Lasting | In the Hawk Forest nobody chases a hurt thing. They walk behind. |

### Fear: The Terror

Open to: The Executioner (with Heavy).

- **Before:** 20 cards, 8 / 6 / 4 / 2. Kinds: 12 trick, 6 attack, 2 guard. Cost: 2 at 0, 16 at 1, 2 at 2.
- **What it did:** Fear raises the enemy's breaking point. Many ways to lay it, and cards that grow with it (Rout, Hold His Eye, His Knees Go, No Quarter, The Long Shadow). Offer Terms ends a fight. What the Dead Remember opens the Dead to it.
- **What it could not do:** It could not decide what happens after the break: a Fear deck breaks enemies early, an early break mostly gets away, and the school ended its fights with no trophy. Fear had one use only. 12 of 20 cards are tricks that say "the enemy gains Fear".
- **Other schools and systems it touched:** Burdens (Wear It Openly).
- **Added:** 8 cards, 2 / 3 / 2 / 1. Kinds: 7 trick, 1 guard. Cost: 8 at 1. The school now has 28 cards, 10 / 9 / 6 / 3.
- **What the new cards give it:** The preparing round of a Heavy deck spent on Fear as well (Take Your Time). Guard in a round that needs none, turned into Fear (Let Him Think). The door shut before the break (Nowhere to Run). Fear at once and every round after, for as long as you are not hurt badly (Unhurried). Companions counted (Show of Force). No Way Out turns the school over: the enemy cannot break and every 3 Fear is damage. Name Your Price is a reason to let a broken enemy go. The Head Sent Home takes a card from an enemy that plays several.
- **Where it meets another school:** Heavy: Take Your Time (and Bone-Breaker from Heavy). Company: Show of Force.

| Name | School | Tier | Kind | Cost | Text | Upgraded | What it is for | Meets | Flavour |
|---|---|---|---|---|---|---|---|---|---|
| **Take Your Time** | Fear | common | trick | 1 | The enemy gains 3 **Fear**. Your first attack next round deals 6 more damage. | The enemy gains 4 **Fear**. Your first attack next round deals 8 more damage. | The preparing round of a Heavy deck, spent on Fear as well. | heavy | You test the edge with your thumb where it can see. |
| **Let Him Think** | Fear | common | guard | 1 | Gain 7 Guard. If the enemy shows no attack this round, the enemy gains 4 **Fear**. | **Held**. Gain 7 Guard. If the enemy shows no attack this round, the enemy gains 4 **Fear**. | Guard in a round that needs none, turned into Fear. | what the enemy shows | Silence does the work. You only have to stand in it. |
| **Nowhere to Run** | Fear | uncommon | trick | 1 | The enemy gains 6 **Fear**. For the rest of the fight, if the enemy breaks and you go after the enemy, your chance to slay the enemy is 20% higher. | The enemy gains 7 **Fear**. For the rest of the fight, if the enemy breaks and you go after the enemy, your chance to slay the enemy is 30% higher. | A Fear deck breaks enemies early, and an enemy that breaks early mostly gets away. This closes the door first. | the enemy breaking | You stand in the gate. That is the whole of it. |
| **Unhurried** | Fear | uncommon | trick | 1 | **Lasting**. The enemy gains 2 **Fear**. At the start of each round, the enemy gains 2 **Fear**. Leaves play at the end of a round in which you lost 5 Health or more. | Costs 0 Effort. | Fear every round for as long as you are not seen to be hurt badly. It needs some Guard in front of it. | Lasting | The first rule of the trade: never be seen to hurry. |
| **Show of Force** | Fear | uncommon | trick | 1 | The enemy gains 6 **Fear**, and 2 more for each Companion card you have played this round (up to 6 more). | The enemy gains 7 **Fear**, and 2 more for each Companion card you have played this round (up to 8 more). | Counts the Companion cards of the round, so it is played after them. | company | One man is a threat. Four are an argument. |
| **No Way Out** | Fear | rare | trick | 1 | **Lasting**. The enemy cannot break in this fight. At the start of each round, your attacks deal 1 more damage this round for each 3 **Fear** on the enemy (up to 5 more). | Costs 0 Effort. | Turns the school over: Fear no longer ends the fight early, and every 3 Fear is 1 damage on every attack. | Lasting | A cornered thing fights badly. It also fights to the end. |
| **Name Your Price** | Fear | rare | trick | 1 | **Once in a fight**. The enemy gains 6 **Fear**. If the enemy breaks in this fight and you let the enemy go, you gain 1 coin for each 2 **Fear** on the enemy (up to 10 coin). | Costs 0 Effort. | A reason to let a broken enemy go, and to frighten it well past the point where it breaks. | coin | He will pay it. Look at him. |
| **The Head Sent Home** | Fear | legendary | trick | 1 | **Lasting**. At the start of each round, if the enemy has 10 **Fear** or more and shows 2 or more cards, the last card the enemy shows is not played this round. | **Lasting**. At the start of each round, if the enemy has 6 **Fear** or more and shows 2 or more cards, the last card the enemy shows is not played this round. | Fear that takes a card from the enemy every round. It answers the bands and the lords that play three. | Lasting | Earl Hargund came home from Sable Lea without it. |

### Company: The Company

Open to: The Sergeant (with Counter).

- **Before:** 20 cards, 8 / 6 / 4 / 2. Kinds: 7 trick, 6 companion, 4 guard, 3 attack. Cost: 6 at 0, 10 at 1, 4 at 2.
- **What it did:** Companion cards, a kind of their own that Presence strengthens. Order (after a Companion card this round). Finders (Whistle, On My Word, Hold the Line). Coin for men (Double Pay). Men spent (Spend Them, They Would Die for You).
- **What it could not do:** It counted Companion cards and never the followers who travel with you. A man played was gone until the deck turned. No man kept working over rounds. Unmarked and Guard, the Sergeant's other half, were not asked for.
- **Other schools and systems it touched:** Coin (Double Pay).
- **Added:** 7 cards, 2 / 2 / 2 / 1. Kinds: 3 trick, 3 companion, 1 attack. Cost: 1 at 0, 6 at 1. The school now has 27 cards, 10 / 8 / 6 / 3.
- **What the new cards give it:** A man called back from the discard pile (Call Him Back). A Companion who does twice the work when the wall held (Veteran). A Companion who stays in play (Man at Your Back). The attack of a wall (Level the Pikes). The followers themselves counted (Roll Call). Standing Orders makes Order effects certain while the line holds, and The Company Stands To brings a Companion card every round.
- **Where it meets another school:** Counter: Veteran, Level the Pikes (and Hold Them Off, Shields Together from Counter). Fear reaches it with Show of Force. Followers: Roll Call.

| Name | School | Tier | Kind | Cost | Text | Upgraded | What it is for | Meets | Flavour |
|---|---|---|---|---|---|---|---|---|---|
| **Call Him Back** | Company | common | trick | 0 | Take a Companion card of your choice from your discard pile into your hand. If there is none, draw 1 card. | **Held**. Take a Companion card of your choice from your discard pile into your hand. If there is none, draw 1 card. | The same man twice in one pass of the deck. Whistle finds the next one and this finds the last one. | the discard pile | He had not gone far. They never do before pay day. |
| **Veteran** | Company | common | companion | 1 | Gain 6 Guard. **Unmarked**: also deal 6. | Gain 8 Guard. **Unmarked**: also deal 8. | A man who does twice the work when the wall held last round. | counter | He has stood in a line before. He has opinions about yours. |
| **Man at Your Back** | Company | uncommon | companion | 1 | **Lasting**. At the start of each round, the enemy loses 3 Health. Leaves play at the end of a round in which you lost 5 Health or more. | Costs 0 Effort. | A Companion card that keeps working without being played again, for as long as you keep the enemy off. | Lasting | He stays while you look like winning. |
| **Level the Pikes** | Company | uncommon | attack | 1 | Deal 5, and 1 more for each 2 Guard you have (up to 8 more). **Order**: this attack ignores Guard. | Deal 7, and 1 more for each 2 Guard you have (up to 10 more). **Order**: this attack ignores Guard. | The attack of a wall: played after the Guard cards and after a Companion card. | counter | Nobody fences in the press. You lean. |
| **Roll Call** | Company | rare | companion | 1 | Deal 4 and gain 4 Guard, each 3 more for each follower with you (up to 6 more). | Deal 6 and gain 6 Guard, each 3 more for each follower with you (up to 9 more). | The first card that counts the followers themselves, not their cards. | followers | Dravent’s clerk reads the names every morning. Fewer answer than are paid. |
| **Standing Orders** | Company | rare | trick | 1 | **Lasting**. The **Order** effects of your cards happen even if you have played no Companion card this round. Leaves play at the end of a round in which you lost Health. | Costs 0 Effort. | Frees the round from playing a Companion card first, for as long as the line holds. | Lasting | Said once, at the gate, so nobody has to shout later. |
| **The Company Stands To** | Company | legendary | trick | 1 | **Lasting**. At the start of each round, take a Companion card from your draw pile into your hand. | Costs 0 Effort. | A sixth card every round, and always a Companion card. Every Order effect in the deck is then certain. | Lasting | Dravent’s Free Company stands to at Ironwall every dawn, paid or not. |

### Oath: The Sworn Sword

Open to: The Sworn (with Counter).

- **Before:** 20 cards, 8 / 6 / 4 / 2. Kinds: 7 trick, 7 guard, 6 attack. Cost: 3 at 0, 13 at 1, 4 at 2.
- **What it did:** Cards above their cost, which one Foul card breaks for the run. Counts of the Oaths in the deck. No yielding. Guard that stays. Give Quarter and Kept at Last.
- **What it could not do:** Only First Blow and Vengeance looked at how the fight is going. A deck of two schools holds half the Oaths, so every card that counts them punished the second school. A Promise, the one Burden the school's own story hands out, had no card. Nothing decided a break but Give Quarter.
- **Other schools and systems it touched:** Fear (Before Witnesses), Nerve as a stock (Give Quarter).
- **Added:** 7 cards, 2 / 2 / 2 / 1. Kinds: 4 trick, 2 guard, 1 attack. Cost: 7 at 1. The school now has 27 cards, 10 / 8 / 6 / 3.
- **What the new cards give it:** Strong for as long as nothing has got through (Unstained) and higher for every round the wall held (Not a Mark on You). Keep Your Word is glad of a Burden in the hand, at the ordinary rate. Vow of the Sword forbids the Guard cards the Vow of the Shield is made of. Throw Down the Glove raises both sides and forbids leaving. His Parole pays for mercy. The Oldest Oath counts each Oath twice.
- **Where it meets another school:** Counter: Unstained, Not a Mark on You (and Stand as Sworn from Counter). Burdens: Keep Your Word.

| Name | School | Tier | Kind | Cost | Text | Upgraded | What it is for | Meets | Flavour |
|---|---|---|---|---|---|---|---|---|---|
| **Unstained** | Oath | common | attack | 1 | **Oath**. Deal 9. If you have lost no Health in this fight, deal 14 instead. | **Oath**. Deal 11. If you have lost no Health in this fight, deal 17 instead. | Strong for as long as nothing at all has got through. The first Health lost ends it for the fight. | counter | A white surcoat is a boast. Keep it white. |
| **Keep Your Word** | Oath | common | guard | 1 | **Oath**. Gain 8 Guard, and 4 more for each Burden in your hand (up to 8 more). | **Oath**. Gain 10 Guard, and 4 more for each Burden in your hand (up to 12 more). | A Promise taken at an errand board is a Burden in the hand. This is the card that is glad of it. | burdens | What you promised is in your hand, in the way. |
| **Vow of the Sword** | Oath | uncommon | trick | 1 | **Oath**. **Lasting**. At the start of each round, your attacks deal 3 more damage this round. Leaves play at the end of a round in which you played a Guard card. | Costs 0 Effort. | The school’s other half: it forbids the Guard cards the Vow of the Shield is made of. | Lasting | The oldest form of it. It has no clause about shields. |
| **Not a Mark on You** | Oath | uncommon | guard | 1 | **Oath**. Gain 6 Guard, and 2 more for each round of this fight in which you lost no Health (up to 10 more). | **Oath**. Gain 8 Guard, and 2 more for each round of this fight in which you lost no Health (up to 12 more). | A wall that is higher for every round it has held. | counter | He looks for a wound on you, and finds none. |
| **Throw Down the Glove** | Oath | rare | trick | 1 | **Oath**. **Once in a fight**. For the rest of the fight, your attacks deal 4 more damage, each of the enemy’s attacks deals 2 more damage, and you cannot yield. | Costs 0 Effort. | Both sides hit harder and nobody may leave. It is good for the side that attacks more often. | the terms of the fight | Some still pick it up. Most kick it back. |
| **His Parole** | Oath | rare | trick | 1 | **Oath**. **Once in a fight**. Gain 6 Guard. If the enemy breaks in this fight and you let the enemy go, you gain 1 Nerve and 6 coin. | Costs 0 Effort. | Mercy that pays. It asks for the fight to end by breaking, with no trophy. | the enemy breaking | He gives his word. You find out what yours is worth. |
| **The Oldest Oath** | Oath | legendary | trick | 1 | **Oath**. **Once in a fight**. For the rest of the fight, each **Oath** in your deck counts as 2 **Oaths**. | Costs 0 Effort. | A deck of two schools holds half the Oaths. With this it counts as a deck of one. | the school’s own rule | Eight wardens swore to Aldric at High Hall. Count who kept it. |

### Foul: The Knife in the Dark

Open to: The Sellsword (with Quick) and The Deserter (with Blood).

- **Before:** 20 cards, 8 / 6 / 4 / 2. Kinds: 10 attack, 9 trick, 1 guard. Cost: 7 at 0, 12 at 1, 1 at 2.
- **What it did:** Free and cheap cards. Open (the enemy shows no attack). Weakened and less damage. Coin (Cut His Purse, Bribe). Stalled (Play Dead, Bribe). Hex by Coat the Blade. It breaks Oaths.
- **What it could not do:** It made Broken Oaths and had no use for a Burden. It could remove the enemy's Guard and not take it. It did nothing about a break. It met Quick only by being cheap and Blood not at all.
- **Other schools and systems it touched:** Curse (Coat the Blade), coin.
- **Added:** 7 cards, 2 / 2 / 2 / 1. Kinds: 5 trick, 2 attack. Cost: 3 at 0, 4 at 1. The school now has 27 cards, 10 / 8 / 6 / 3.
- **What the new cards give it:** Two free attacks, four when the enemy is Open (Shank). Spit in His Eye is two cards in one after a Blood card. Slow Poison stays for four rounds and counts towards a Spoil number. His Problem Now turns a Burden in the hand into a Weakened enemy. Take His Shield. As He Runs stops a break of this round from getting away. One More Trick brings a set-aside card back.
- **Where it meets another school:** Quick: Shank (and Add It Up from Quick). Blood: Spit in His Eye. Burdens: His Problem Now.

| Name | School | Tier | Kind | Cost | Text | Upgraded | What it is for | Meets | Flavour |
|---|---|---|---|---|---|---|---|---|---|
| **Shank** | Foul | common | attack | 0 | **Foul**. Deal 2 2 times. **Open**: deal 2 4 times instead. | **Foul**. Deal 3 2 times. **Open**: deal 3 4 times instead. | Two attacks for nothing, and four when the enemy is Open. It feeds every card that counts attacks. | quick | Quick, low, and more often than is polite. |
| **Spit in His Eye** | Foul | common | trick | 0 | **Foul**. The enemy deals 3 less damage this round. If you have lost Health this round, the enemy is also **Weakened** this round. | **Foul**. The enemy deals 5 less damage this round. If you have lost Health this round, the enemy is also **Weakened** this round. | Played after a Blood card it is two cards in one. | blood | Blood carries further than plain spit. |
| **Slow Poison** | Foul | uncommon | trick | 1 | **Foul**. **Lasting**. At the start of each round, the enemy loses 3 Health. Leaves play after 4 rounds. | **Foul**. **Lasting**. At the start of each round, the enemy loses 4 Health. Leaves play after 4 rounds. | Health the enemy loses at the start of a round counts towards a Spoil number of that round. | Lasting | Sold as rat-bane. The rats are not consulted. |
| **His Problem Now** | Foul | uncommon | trick | 0 | **Foul**. Can only be played with a Burden in your hand. A Burden of your choice in your hand is set aside until the fight ends, and the enemy is **Weakened** this round. | **Foul**. Can only be played with a Burden in your hand. A Burden of your choice in your hand is set aside until the fight ends, and the enemy is **Weakened** this round. Draw 1 card. | A Broken Oath is a Burden, and this school makes them. | burdens | You hand him your troubles. He takes them, being polite. |
| **Take His Shield** | Foul | rare | trick | 1 | **Foul**. Gain 4 Guard. The enemy loses up to 10 Guard. You gain as much Guard as the enemy lost. | Costs 0 Effort. | Worth little against a bare enemy and two cards against a shielded one. | the enemy’s Guard | It was only his while he was holding it. |
| **As He Runs** | Foul | rare | attack | 1 | **Foul**. Deal 10. If the enemy breaks this round and you go after the enemy, the enemy does not get away. | **Foul**. Deal 13. If the enemy breaks this round and you go after the enemy, the enemy does not get away. | The attack to finish a round with when the enemy is close to breaking. | the enemy breaking | The back is the largest part of a man. |
| **One More Trick** | Foul | legendary | trick | 1 | **Foul**. **Once in a fight**. Take a card of your choice that was set aside in this fight into your hand. | Costs 0 Effort. | A second use of a card that is Once in a fight, from any school. | cards set aside | Oslac hanged three at Kedrene and charged for four. |

### Tempo: The Reader

Open to: The Crone (with Curse).

- **Before:** 20 cards, 8 / 6 / 4 / 2. Kinds: 11 trick, 5 attack, 4 guard. Cost: 6 at 0, 13 at 1, 1 at 2.
- **What it did:** It sees what the enemy shows and will play (Read, Known) and answers by case: an attack, no attack, a Wind-up. Goad, Not Yet, Wrong-Foot. Draw.
- **What it could not do:** No curse, though it shares the Crone with Curse, so her two halves did not speak to each other. No order in its own deck. No reward for a Spoil. Read was a matter of this round only.
- **Other schools and systems it touched:** None by name.
- **Added:** 8 cards, 2 / 3 / 2 / 1. Kinds: 4 trick, 2 guard, 2 curse. Cost: 2 at 0, 6 at 1. The school now has 28 cards, 10 / 9 / 6 / 3.
- **What the new cards give it:** A card saved for the round that needs it (Think Ahead). Read planned a round ahead (Feel Him Out). Two Curse cards in this school (Foretold, Bad Timing). Study Him pays a card for every round you know something about. While He Recovers is the second half of a round that met a Spoil number. A Step Ahead guards two rounds. Lead the Dance makes the enemy attack every round and do little else.
- **Where it meets another school:** Curse: Foretold, Bad Timing (and Seen Coming, Old Acquaintance from Curse). Bleed reaches it with Draw Him On.

| Name | School | Tier | Kind | Cost | Text | Upgraded | What it is for | Meets | Flavour |
|---|---|---|---|---|---|---|---|---|---|
| **Think Ahead** | Tempo | common | trick | 0 | Draw 2 cards. Then put a card of your choice from your hand on top of your draw pile. | Draw 3 cards. Then put a card of your choice from your hand on top of your draw pile. | Sleight throws a card away. This saves one for the round that needs it. | what is left in the deck | This round is already lost or won. Think about the next. |
| **Feel Him Out** | Tempo | common | guard | 1 | Gain 6 Guard. Next round you have **Read**. | Gain 6 Guard. Draw 1 card. Next round you have **Read**. | Makes the next round Read whatever the enemy shows, so every Read effect can be planned a round ahead. | timing | The first exchange is for learning. Try to pay little for it. |
| **Foretold** | Tempo | uncommon | curse | 1 | The enemy gains 3 **Hex**. You see the cards the enemy will play next round. Those cards are **Known**. | The enemy gains 3 **Hex**. You see the cards the enemy will play in the next 2 rounds. Those cards are **Known**. | A Curse card in this school. What it shows is Known, which Old Acquaintance and every Read effect count. | curse | She said what it would do. Then it had to. |
| **Bad Timing** | Tempo | uncommon | curse | 1 | The enemy gains 2 **Hex**. If the enemy shows a **Wind-up** card, the enemy gains 5 **Hex** instead. | The enemy gains 3 **Hex**. If the enemy shows a **Wind-up** card, the enemy gains 6 **Hex** instead. | An answer to a Wind-up that needs no damage. | curse | The worst word at the worst moment. It is a craft. |
| **Study Him** | Tempo | uncommon | trick | 1 | **Lasting**. At the start of each round you have **Read**, draw 1 card. | Costs 0 Effort. | Pays a card for every round you know something about. It is weak against an enemy you meet for the first time. | Lasting | Every habit he has is a door left open. |
| **While He Recovers** | Tempo | rare | trick | 0 | Draw 1 card. If a card the enemy prepared was cancelled this round, also gain 2 Effort. | Draw 2 cards. If a card the enemy prepared was cancelled this round, also gain 2 Effort. | A card for nothing in any round, and a second half of the round for whoever met the Spoil number in the first half. | Wind-up and Spoil | All that weight in the air and nowhere to put it. |
| **A Step Ahead** | Tempo | rare | guard | 1 | Gain 8 Guard. If you see the cards the enemy will play next round, you begin next round with 8 Guard. | Gain 10 Guard. If you see the cards the enemy will play next round, you begin next round with 10 Guard. | Guard for two rounds once the next round is seen. Size Up and Foretold turn it on. | what the enemy will play | You stand where the blade was going to be, a little early. |
| **Lead the Dance** | Tempo | legendary | trick | 1 | **Lasting**. At the start of each round, **Goad** the enemy. The enemy deals 3 less damage this round. | Costs 0 Effort. | The enemy attacks every round and does little else: no Guard card, no Wind-up, no curse that a Goad can turn aside. | Lasting | Wynflaed sold the horses. The boy king thinks he chose to stay. |

## Cards of no school

**Before.** 32 cards: 18 common, 10 uncommon, 4 rare, no legendary. Attacks and Guard at the plain rate with one small rider each (Shove, Press, Bind, Finish It), four draw cards, one heal. They are the cards every character is offered beside the cards of its two schools. None of them could be built around, none was named, and none touched gear, followers, coin, upgrades, or any Burden but Dread (Unshaken).

**How school-less cards reach the player (unchanged).** `run.js` draws every offer of cards from one pool: the cards of the character's open schools and the cards of the pool `common`. Each card is weighed by the odds of its tier at that point of the run (early 70/26/4/0/0, mid 56/32/9/3/0, late 46/34/13/6/1, lifted by one tier for a boss reward), and a school-less card counts 0.6 of a school card of the same tier. So nothing had to be built: a school-less card of any tier is offered by the same rule as a school card of that tier, in fight rewards, at trainers and stalls, and in events that offer "a card". The new cards went into the same pool, in a block of their own.

**After.** 58 cards: 27 common, 18 uncommon, 10 rare, 3 legendary, which is the shape of a school (10, 9, 6, 3) written larger at the bottom. What that does to the offers, for a character with two schools open (figures from the pool as the game builds it):

| | Before | After |
|---|---|---|
| School-less cards by tier (common / uncommon / rare / legendary) | 18 / 10 / 4 / 0 | 27 / 18 / 10 / 3 |
| Share of a fight reward's cards that are school-less (early / mid / late) | 38.6% / 37.7% / 37.0% | 42.9% / 42.0% / 41.4% |
| Share among the commons shown | 40% | 45% |
| Share among the uncommons shown | 33% | 37% |
| Share among the rares shown | 23% | 33% |
| Share among the legendaries shown | 0% | 23% |

The weight of 0.6 was left alone, so the school-less share of all cards shown rises by about four points. If that is more than wanted, the weight is one number in `run.js` (0.5 brings the share back to where it was: 38.5%, 37.6%, 37.0%).

**What they are.** The commons and uncommons are the plain craft of fighting and of the road, each with one twist that makes it a choice: where it sits in the hand, what was played before it, what you carry, who travels with you, how long the fight has lasted. The rares are cards to build on from any character: a deck of what the character carries (Well-Worn Kit, Know Your Tools), a deck of cards in play (Hold the Field), a deck of upgrades (Master's Hand), a deck of few cards a round (Narrow Ground), a deck that sheds its Burdens (Lay It Down). The three legendaries are named and tied to the lore: Walk It Off (Saint Orran's road), The Thief-Taker's Knot (Mardrek), The Standard Still Stands (the Vigil's standard on the Hoar Field).

**Mythics.** The correction allowed "at most 1 mythic" for the school-less set. In this game a mythic is in no offer pool at all: the pool `mythic` is handed out only by name, and at the base nothing handed out any of the seven older mythics. Three were made, each with an event of its own that offers it at a price (The Sleeper in the Chalk, A Stone for the Wall, The Keeper's Seal). Each changes a rule for the whole run and is neither better nor worse than not having it: The Crown Under the Hill gives a fourth Effort and forbids every early end to a fight, The Marrowall Stone trades Wounds for maximum Health, The Tax Farmer's Seal pays coin for every draw and makes every enemy tougher. If only one is wanted, the Crown is the one to keep.

### The 26 cards of no school

| Name | School | Tier | Kind | Cost | Text | Upgraded | What it is for | Meets | Flavour |
|---|---|---|---|---|---|---|---|---|---|
| **Late Cut** | no school | common | attack | 1 | Deal 7. If this is the rightmost card in your hand, deal 11 instead. | Deal 7. If this is the rightmost card in your hand, deal 11 instead and draw 1 card. | Cards to its right are played first, or it is played as it is. | position in the hand | Let him finish. Then begin. |
| **Shoulder It** | no school | common | trick | 0 | Can only be played with a Burden in your hand. A Burden of your choice in your hand is set aside until the fight ends. Draw 2 cards. | Can only be played with a Burden in your hand. A Burden of your choice in your hand is set aside until the fight ends. Draw 3 cards. | Dead in a clean deck and two cards for nothing in a wounded one. It is taken when the deck is already hurt. | burdens | It does not get lighter. You get used to where it sits. |
| **Tighten the Straps** | no school | common | guard | 1 | Gain 6 Guard, and 1 more for each piece of gear you carry (up to 4 more). | Gain 8 Guard, and 1 more for each piece of gear you carry (up to 4 more). | Worse than Guard with empty hands and better than Parry with a full kit. | gear | Every buckle you own, one hole tighter. |
| **Buy a Moment** | no school | common | trick | 0 | Pay 2 coin. The enemy deals 6 less damage this round. | Pay 1 coin. The enemy deals 6 less damage this round. | Guard for coin, not for Effort. The coin is spent for good. | coin | A purse thrown at the feet makes most men look down. |
| **Give and Take** | no school | common | attack | 1 | Deal 7. If the last card you played this round was a Guard card, deal 11 instead. | Deal 7. If the last card you played this round was a Guard card, deal 11 instead and gain 4 Guard. | Pays for a round that guards and then attacks, in that order. | order of play | The shield goes first. The arm follows it. |
| **Back Off** | no school | common | guard | 1 | Gain 7 Guard. If the last card you played this round was an attack card, gain 11 Guard instead. | Gain 7 Guard. If the last card you played this round was an attack card, gain 11 Guard instead and draw 1 card. | The other half of Give and Take. A hand that holds both has one right order. | order of play | You hit him. Now be somewhere else. |
| **Down to the Last** | no school | common | trick | 1 | Draw 2 cards. If this is the last card in your hand, draw 3 cards instead. | Draw 2 cards. If this is the last card in your hand, draw 4 cards instead. | A second hand for a deck of cheap cards that empties its first. | timing | When there is nothing left to try, you think of something. |
| **Dress the Cut** | no school | common | trick | 1 | **Once in a fight**. **Lasting**. At the start of each round, heal 2 Health. Leaves play after 3 rounds. | **Once in a fight**. **Lasting**. At the start of each round, heal 2 Health. Leaves play after 4 rounds. | More than Second Wind heals, but over three rounds, and only if the fight lasts that long. | Lasting | Moss, a strip of shirt, and no time to do it well. |
| **Tools of the Trade** | no school | common | trick | 0 | Take a Bound card from your draw pile into your hand. If there is none, draw 1 card. | **Held**. Take a Bound card from your draw pile into your hand. If there is none, draw 1 card. | Finds the card your gear, your follower or your trait put in the deck. | gear and followers | Your own hammer. Your own hound. You know where they are. |
| **Try It Again** | no school | uncommon | trick | 0 | Take a card of your choice from your discard pile into your hand. It cannot be a Burden. | Take a card of your choice from your discard pile into your hand. It cannot be a Burden. Draw 1 card. | The card the round needs, if it has already been played once. | the discard pile | It nearly worked. That is a reason of a kind. |
| **Gather Yourself** | no school | uncommon | trick | 0 | Discard your hand. Then draw 1 card for each card you discarded, and 1 more. | Discard your hand. Then draw 1 card for each card you discarded, and 2 more. | What Nerve does, for Effort. Nothing is Thrown by it. | Nerve | Three breaths. Then the same fight, with better ideas. |
| **Outlast** | no school | uncommon | attack | 1 | Deal 6, and 1 more for each round of this fight that has passed (up to 8 more). | Deal 8, and 1 more for each round of this fight that has passed (up to 10 more). | Weak in the first rounds and the best plain attack in the game from the sixth. | timing | He was better than you an hour ago. |
| **Long Guard** | no school | uncommon | trick | 1 | **Lasting**. At the start of each round, the enemy deals 3 less damage this round. Leaves play at the end of a round in which you played 4 or more cards. | Costs 0 Effort. | A measured guard that a busy round gives up. | Lasting | Point out, feet still. It is dull, and it works. |
| **Side Bet** | no school | uncommon | trick | 0 | **Once in a fight**. Pay 3 coin. Draw 1 card. If you win this fight, you gain 7 coin. | **Once in a fight**. Pay 3 coin. Draw 1 card. If you win this fight, you gain 9 coin. | Coin for the trouble of drawing it: the card replaces itself. Yielding loses the stake. | coin | Somebody on the wall is always taking odds. |
| **Travel Light** | no school | uncommon | attack | 1 | Deal 7. If your deck holds 15 cards or fewer, deal 12 instead. | Deal 9. If your deck holds 15 cards or fewer, deal 15 instead. | A reason to refuse cards and to pay to have cards removed. | the deck | Everything you own, and none of it spare. |
| **Strength in Numbers** | no school | uncommon | guard | 1 | Gain 7 Guard, and 3 more for each follower with you (up to 6 more). | Gain 9 Guard, and 3 more for each follower with you (up to 9 more). | Guard for whoever travels with company, whatever schools are open. | followers | Somebody else to hit is a kind of armour. |
| **Brace for It** | no school | uncommon | guard | 1 | Gain 7 Guard. If the enemy shows a **Wind-up** card, you begin next round with 8 Guard. | Gain 9 Guard. If the enemy shows a **Wind-up** card, you begin next round with 10 Guard. | The answer to a Wind-up for a deck that cannot meet the Spoil number. | Wind-up | You can see it coming. So can your knees. |
| **Lay It Down** | no school | rare | trick | 1 | **Once in a fight**. Can only be played with a Burden in your hand that is not A Promise. A Burden of your choice in your hand, other than A Promise, is removed from your deck for the rest of the run. You lose 3 Health. | **Once in a fight**. Can only be played with a Burden in your hand that is not A Promise. A Burden of your choice in your hand, other than A Promise, is removed from your deck for the rest of the run. You lose 1 Health. | One Burden gone for good in each fight, for Health and for the luck of drawing both cards together. | burdens | Cut it out, burn it shut, and do not look. |
| **Well-Worn Kit** | no school | rare | trick | 1 | **Lasting**. At the start of each round, your attacks deal 1 more damage this round for each 2 pieces of gear you carry (up to 3 more). You also gain 1 Guard, and 1 more for each piece of gear you carry (up to 5 more). | Costs 0 Effort. | A deck built on what the character carries. With two pieces it is poor, and with six it is the best card in the deck. | gear | The Free Company buys nothing new. New has not been tried. |
| **Hold the Field** | no school | rare | attack | 1 | Deal 8, and 4 more for each of your cards in play (up to 12 more). | Deal 10, and 4 more for each of your cards in play (up to 16 more). | The attack of a deck that keeps cards in play, from whatever schools. | Lasting | What you have set up around you, he has to come through. |
| **Master’s Hand** | no school | rare | attack | 1 | Deal 8, and 1 more for each upgraded card in your deck (up to 10 more). | Deal 10, and 1 more for each upgraded card in your deck (up to 12 more). | A reason to spend coin at the trainer and not at the stall. | upgrades | Tesra of Ormbrook charges by the lesson. It shows. |
| **Narrow Ground** | no school | rare | trick | 2 | **Once in a fight**. Can only be played if the enemy shows 2 or more cards. For the rest of the fight, the enemy plays 1 card fewer each round, and you can play no more than 3 cards each round. | Costs 1 Effort. | An answer to enemies that play three cards a round. It is poison to a deck of many cheap cards. | the terms of the fight | A doorway, a ford, a stair. One at a time. |
| **Know Your Tools** | no school | rare | trick | 1 | **Lasting**. Your Bound cards cost 1 Effort less. Leaves play at the end of a round in which you played no Bound card. | Costs 0 Effort. | Makes the cards of gear, followers and traits the middle of the deck. | gear and followers | Ten years with the same axe. It has stopped arguing. |
| **Walk It Off** | no school | legendary | trick | 1 | **Lasting**. At the start of each round, if you have a Burden in your hand, 1 Burden in your hand is set aside until the fight ends and you draw 1 card. | Costs 0 Effort. | A deck full of Wounds and Guilt that plays as if it had none, once this is found each fight. | burdens | Saint Orran came on foot, and left the rest by the road. |
| **The Thief-Taker’s Knot** | no school | legendary | trick | 0 | **Once in a fight**. Draw 1 card. For the rest of the fight, if the enemy breaks and you go after the enemy, the enemy does not get away. If the enemy breaks and you let the enemy go, you gain 5 coin. | **Once in a fight**. Draw 1 card. For the rest of the fight, if the enemy breaks and you go after the enemy, the enemy does not get away. If the enemy breaks and you let the enemy go, you gain 8 coin. | Makes the end of every fight a free choice between a trophy and coin. | the enemy breaking | Mardrek works for whichever court pays. The knot is his own. |
| **The Standard Still Stands** | no school | legendary | trick | 1 | **Lasting**. While this card is in play, your other cards in play do not leave play. At the start of each round, gain 2 Guard. Leaves play at the end of a round in which you lost 8 Health or more. | Costs 0 Effort. | Every Lasting card in the deck loses its condition. The deck then has one thing to protect. | Lasting | The Vigil’s banner still stands on Hoar Field, frozen upright. |

### The three mythics

| Name | School | Tier | Kind | Cost | Text | Upgraded | What it is for | Meets | Flavour |
|---|---|---|---|---|---|---|---|---|---|
| **The Crown Under the Hill** | mythic | mythic | trick | 0 | **Lasting**. This card begins every fight in play. At the start of each round, gain 1 Effort. While this card is in your deck, no enemy breaks and you cannot yield. | **Lasting**. This card begins every fight in play. At the start of each round, gain 1 Effort and draw 1 card. While this card is in your deck, no enemy breaks and you cannot yield. | A fourth Effort for ever, and no fight that ends early. | the enemy breaking, yielding | He lends his gold to anyone. The crown he never lent. |
| **The Marrowall Stone** | mythic | mythic | trick | none | Cannot be played. While this card is in your deck, no Wound is added to your deck in a fight. Each time a Wound would be added, your maximum Health is 1 lower for the rest of the run instead. | Cannot be played. When you draw this card, gain 4 Guard. While this card is in your deck, no Wound is added to your deck in a fight. Each time a Wound would be added, your maximum Health is 1 lower for the rest of the run instead. | Wounds stop being cards and become a count that only goes one way. | burdens | Marrowall takes a stone for each man. This one was cut early. |
| **The Tax Farmer’s Seal** | mythic | mythic | trick | none | Cannot be played. When you draw this card, gain 3 coin. While this card is in your deck, every enemy has 6 more Health. | Cannot be played. When you draw this card, gain 5 coin. While this card is in your deck, every enemy has 6 more Health. | Makes coin a thing the fight produces, for the cards and services that spend it. | coin | Four men collect one toll. The seal is why Flaven collects first. |

## Where the schools meet

A card is listed here when it is made for one particular other school: it reads that school's keyword, counts its cards, or pays in its coin. The first eight pairs are the eight characters; the rest are bridges for a character that opens a third school on the road.

| Pair | Character | Cards |
|---|---|---|
| Bleed and Nerve | The Huntsman | Stalk (Bleed), Pick Your Moment (Bleed) |
| Blood and Faith | The Penitent | Mortify (Faith), Offer It Up (Faith) |
| Blood and Foul | The Deserter | Spit in His Eye (Foul) |
| Company and Counter | The Sergeant | Hold Them Off (Counter), Shields Together (Counter), Veteran (Company), Level the Pikes (Company) |
| Counter and Oath | The Sworn | Stand as Sworn (Counter), Unstained (Oath), Not a Mark on You (Oath) |
| Curse and Tempo | The Crone | Seen Coming (Curse), Old Acquaintance (Curse), Foretold (Tempo), Bad Timing (Tempo) |
| Fear and Heavy | The Executioner | Bone-Breaker (Heavy), Take Your Time (Fear) |
| Foul and Quick | The Sellsword | Add It Up (Quick), Shank (Foul) |
| Bleed and Quick |  | Paper Cuts (Quick), Sore Spot (Quick) |
| Bleed and Tempo |  | Draw Him On (Bleed) |
| Blood and Curse |  | Write It in Red (Blood) |
| Blood and Heavy |  | Put Your Back Into It (Heavy), Spit Blood (Heavy), Second Effort (Blood) |
| Company and Fear |  | Show of Force (Fear) |
| Heavy and Nerve |  | Dead Weight (Nerve), Keep It Back (Nerve) |

Per school, the cards of that school that are made for another one: Heavy 3, Quick 3, Curse 2, Blood 2, Faith 2, Nerve 2, Counter 3, Bleed 3, Fear 2, Company 2, Oath 2, Foul 2, Tempo 2. So every school has at least two cards of its own that are made for another school, and every school has one partner with which it shares at least two new cards. In ten schools both of those cards are its own. In Blood, Fear and Foul the two sit one on each side of the pair (Blood and Heavy share three, Fear and Heavy two, Foul and Quick two). The Deserter's pair, Blood and Foul, has one card that names the other school (Spit in His Eye) and one that meets it through Wounds: His Problem Now hands a Wound in the hand to the enemy, and Blood is the school that makes Wounds and also burns them (Use the Pain, Old Scars), so the same Wound has two buyers. Faith has The New Words beside its two, which meets every school.

## The one new keyword: Lasting

> **Lasting.** When you play this card, it stays in play. It does not go to your discard pile. What the card does happens at the start of each round after the round in which you played it, unless the card names another moment. The card says what makes it leave play.

- A card in play is listed beside your character with the card symbol ("In play: Name"), and its tooltip is the card itself with the round it came into play.
- A Lasting card that leaves play goes to the discard pile and can be played again when it is drawn. A Lasting card that is also Once in a fight is set aside when it leaves.
- The conditions were chosen so that each one forbids something the school would otherwise do without thinking: an attack card (Hanging Curse), a round without one (Raised Axe, Run Hot), a Guard card (Vow of the Sword), a third card (The Champion's Pace), a round of fewer than three attacks (Momentum), any Health lost (Shield Wall, Unhurried, Standing Orders).
- The Standard Still Stands is the one card that changes the rule: while it is in play, no other Lasting card leaves play by its condition.

No other keyword was added. Everything else is written with the words the game already had. The reserved words of the new schools in `design/cards/next/` are not used.

## What else the engine learned

All of it is in one block at the end of `play/game/fight.js` and is listed in `play/game/EFFECTS.md` under "Expansion 1": the fields of a card that stays in play, a few new effects (unspent Effort carried over, a card taken back from the discard pile or from the cards set aside, a card of the hand kept or put on top of the draw pile, a Burden set aside or removed, the enemy's Guard taken, coin paid for good), new questions a card may ask (what was played just before, the place of the card in the hand, an empty draw pile, how many cards the enemy shows) and new counts (cards in play, followers, gear, upgraded cards, Bound cards, Nerve spent, rounds without loss). The simulator's player values a card in play and picks sensibly when a card asks for a choice from the hand (`play/game/sim.js`, nine added lines).

## Where the new cards are met in play

- Every school card is in the offers of the characters that have its school, and every school-less card is in everybody's offers, by the rule described above.
- Five new events hand out the cards that should be found and not drawn from a pool: **The Sleeper in the Chalk** (The Crown Under the Hill), **A Stone for the Wall** (The Marrowall Stone), **The Keeper's Seal** (The Tax Farmer's Seal), **The Ice Standard** (The Standard Still Stands), **The Thief-Taker's Rope** (The Thief-Taker's Knot). Each has a second way through that pays in coin and a Burden, and a way to walk on.

## Cut, and why

| Idea | School | Tier | Kind | Cost | What it did | Why it was cut |
|---|---|---|---|---|---|---|
| A card that reads the law of the land | no school | uncommon | trick | 1 | Stronger in a land that has a law | The engine keeps laws and its own plumbing in one list (F.terms), so a card cannot ask "is there a law here" without a change to existing lines. Left for a later set. |
| Crack the Shell | Heavy | common | attack | 2 | The enemy loses all Guard, then a heavy blow | A dearer copy of Sunder. Bull Through already ignores Guard. |
| Lean on the Haft | Heavy | common | guard | 1 | Guard, and 1 more Effort next round | Bide with other numbers. |
| The Evil Hour | Curse | rare | curse | 1 | The enemy loses Health for each Hex, once | Name It under another name. |
| Turn It Back | Curse | uncommon | curse | 1 | Hex on you goes to the enemy | A piece of gear already puts this card (Fork the Curse) in the deck. |
| The Night Mother’s Thread | Curse | legendary | curse | 1 | One card of the enemy is taken out of its deck for the fight | Needs a change to how the enemy's deck is dealt, which another job is working in. The Lullaby took its place. |
| Reopen | Bleed | uncommon | attack | 1 | More Bleed for each Bleed already there | Twist the Blade. |
| Shield for Shield | Counter | rare | guard | 1 | Take the enemy's Guard | The same deed as Take His Shield, and it suits Foul better. One of the two had to go. |
| A second Brace, a second Vigil | Counter, Oath | common | guard | 1 | Guard, held | Numbers only. |
| A power that raises all your Guard | Counter | rare | trick | 1 | For the rest of the fight your cards give 2 more Guard | The numbers printed on the Guard cards would not show it, and WORDING.md requires that a card shows its current value. Shield First does the job with a start-of-round Guard. |
| Hidden Purse | Foul | uncommon | trick | 0 | Coin when the fight is won | Needs a hook in run.js, where another job is working. |
| Make It Right | Oath | rare | trick | 1 | A Broken Oath becomes an Oath again | Kept at Last does it, and a second card for so rare a case is one too many. |
| Palm It | Foul | common | trick | 0 | Keep a card for next round | Became Think Ahead in Tempo, where ordering the deck belongs. |
| Wait It Out | Nerve | uncommon | trick | 0 | Play nothing else this round, and have more Effort next round | The Long Breath with a condition. |
| Three more cards on the chance to slay | Fear, Bleed, Foul | mixed | trick | 1 | Chance to slay a breaking enemy raised | Three were kept (Nowhere to Run, Run It Down, As He Runs), each with its own way in. More would have made the chase a matter of card count. |
| A school-less card with Thrown | no school | common | trick | 0 | A small effect when you steel yourself | Thrown is what makes Nerve a school. Gather Yourself does what Nerve does without the word. |
| Clear Head | no school | common | trick | 0 | Draw 2 cards | Free draw with no question in it. Down to the Last asks for an empty hand. |
| Worry the Wound, first form | Quick | uncommon | attack | 0 | A small free attack, stronger against Bleed | A weaker Jab. Rebuilt as an attack that hits three times once the enemy bleeds, and renamed Sore Spot because an enemy card bears the old name. |
| Unstained, first form | Oath | common | attack | 1 | Stronger when Unmarked | Counter-Cut plus 2. Now asks that no Health was lost in the whole fight. |
| Not a Mark on You, first form | Oath | uncommon | guard | 1 | Guard, more if no Health was lost in this fight | The same condition as Unstained. Now counts the rounds without loss. |
| Man at Your Back as an attack each round | Company | uncommon | companion | 1 | Lasting: deals damage at the start of each round | A hit at the start of a round counted as an attack: it set off the enemy's Counter and fed every count of attacks. Now the enemy loses Health. |
| Well-Worn Kit as a power | no school | rare | trick | 1 | For the rest of the fight, more Guard for each piece of gear | No current value could be printed. Now a Lasting card that gives its Guard each round and prints the number. |
| An event that offers "a school-less card" | events |  |  |  | A choice of three school-less cards | The checker of events refuses a school filter named common, and the ordinary offers already hold these cards. |
| An event for Walk It Off | events |  |  |  | A pilgrim on Saint Orran's road gives the card | The card is in the ordinary offers. An event would have made a legendary too easy to aim for. |

Beside these, 26 upgrades were rewritten during the build. They had been the same card with bigger numbers, and the design rules allow that for two upgrades in five at most. They now change how the card is played: it costs nothing, it is Held, it draws a card, it gives a little Guard, or its condition is easier to meet.

### Left for later

- A card that is stronger under a law of the land, once laws can be told from the engine's own entries in the list of terms.
- Coin won at the end of a fight for something done in it (Hidden Purse), once run.js has a place for it.
- A card that takes one card out of the enemy's deck for the fight (The Night Mother's Thread).
- A power that raises a kind of number on all your cards, once the printing of cards can show it.
- Cards that name one follower or one piece of gear. The expansion only counts them, because the lists of followers and gear are growing in another job.

## Proper names

Legendary and mythic cards, and a few flavour lines, take their names from `design/world/LORE.md` as they stand. Another job is giving the world new names, and these are the ones it has to carry over in the new cards, their flavour lines, the five events and the picture prompts (`art/studio/data/prompts/cards-exp1-*.json`, `events-exp1.json`):

Tesra, Ormbrook, Saint Orran, Mardrek the Thief-Taker, the Vigil, the Hoar Field, the Free Company, Marrowall, Hadren the King's Champion, Ordgar, the Night Mother, the League, Prior Thelan, the Barefoot of Bittermill, Hendreth, the Deacon of Kiteminster, the New Words, Talek, King Carveth, Orrangate, Brannok, Stoneward, Swithun, the Hawk Forest, Earl Hargund, Sable Lea, Dravent, Ironwall, Aldric, the High Hall, Oslac, Kedrene, Wynflaed, Chalk Barrow, the King Under the Hill, Flaven the tax farmer.

## Balance

Measured with the simulator's own bot (`sim.js`, the plain bot) over whole runs on the map: 240 runs for each character and each column, the same seeds in every column. The figure is the mean number of fights a run lasts; the median number of moves on the map is given beside it. One standard error of a mean is about 0.5 fights, so a difference between two columns of less than about 5% is not told apart from chance for one character.

- **Before**: the game as it stood, with its own engine and bot.
- **Old pool**: the engine and the bot of this expansion, but no new card is ever offered. It shows that the added engine lines and the taught bot change nothing by themselves: every character is within 3% of *Before*.
- **Run 1, Run 2, Final**: the new cards in the offers, after the build, after the first tuning and after the second.

| Character | Before | Old pool | Run 1 | Run 2 | Final | Final against Before | Final against Old pool | Median moves: Before, Final |
|---|---|---|---|---|---|---|---|---|
| The Sworn | 15.7 | 15.4 | 12.7 (−19.2%) | 13.7 (−12.7%) | 13.9 ±0.6 | −11.2% | −9.5% | 40, 35 |
| The Sellsword | 14.7 | 14.4 | 13.5 (−8.0%) | 13.8 (−6.0%) | 14.4 ±0.5 | −2.1% | +0.1% | 37, 33 |
| The Crone | 12.3 | 12.4 | 11.1 (−9.6%) | 11.1 (−9.6%) | 11.2 ±0.4 | −9.0% | −9.9% | 28, 25 |
| The Deserter | 14.5 | 14.4 | 13.2 (−9.2%) | 13.3 (−8.1%) | 13.6 ±0.5 | −6.4% | −5.5% | 35, 32 |
| The Penitent | 12.0 | 11.7 | 11.1 (−7.2%) | 11.9 (−1.1%) | 11.7 ±0.4 | −2.8% | −0.6% | 26, 26 |
| The Executioner | 17.2 | 17.3 | 14.9 (−13.0%) | 15.7 (−8.7%) | 15.9 ±0.5 | −7.6% | −8.3% | 46, 42 |
| The Sergeant | 17.1 | 17.0 | 16.3 (−4.9%) | 16.8 (−2.1%) | 16.8 ±0.6 | −2.0% | −1.2% | 44, 43 |
| The Huntsman | 14.4 | 14.0 | 12.5 (−12.8%) | 12.7 (−11.5%) | 12.8 ±0.5 | −10.9% | −8.5% | 37, 32 |

Mean over the eight characters: -6.5% against *Before*, -5.4% against *Old pool*.

**Reading it.** With the new cards in the offers every character gets a little less far in the bot's hands: 2% to 11% fewer fights against *Before*, 6.5% in the mean. The Sworn and the Huntsman sit at the edge of the bound of a tenth; a second sample of 240 runs each on other seeds is given below. The differences between the characters are not larger than chance allows (one standard error of a difference is about 5%), so the honest reading is one common effect of about 5% to 6%, not a ranking of characters.

**A second sample for the two at the edge.** 240 more runs each on other seeds, with the old pool and with the new one, on the same engine and bot: the Sworn 15.7 against 14.9 fights (−5.4%), the Huntsman 13.6 against 13.0 (−4.3%). Both samples together, 480 runs a side: the Sworn −7.4%, the Huntsman −6.4%. So the two figures above 10% in the table are the common effect and some chance, and no character is moved by more than a tenth.

**Why the bot loses a little.** Not through the engine or the bot (column *Old pool*), and not through one bad card. The expansion is, by intent, cards that are not "an attack" or "Guard": 34% of the new cards hurt the enemy by themselves, against 47% of the old ones; 19% are attack cards, against 34%. The simulator's bot takes cards by rarity alone and plans one round ahead. A card that sets something up, answers one kind of enemy, or needs a partner in the deck is worth less to that bot than a plain attack of the same tier, whatever a player makes of it. Measured in duels (the starting deck with two copies of one card added, against twelve enemies), the old cards of a tier score about 15 points higher than the new ones in the bot's hands; walls and tricks of the old set score as low as the new walls and tricks do. About one card in five that the bot takes is a new one (2.3 per run).

**What was tuned after Run 1** (cards that were dead, or under the plain rate, without the partner they are made for):
Show of Force (Fear 3 and 3 for each Companion card, now 6 and 2 for each); Unhurried (left play on any Health lost, now on 5 or more; and it gives its Fear at once as well); Nowhere to Run (Fear 4, now 6); Let Him Think (Guard 6, now 7); Shield First (attacks 2 less, now 1 less); While He Recovers (could only be played after a cancelled card, now draws a card in any round and gives its Effort after one); Name Your Price (now also gives Fear 6); His Parole (now also gives Guard 6); Hold Them Off (Guard 7, now 8); Shields Together (6 and up to 9 more, now 8 and up to 6 more); Tighten the Straps (5, now 6); Strength in Numbers (6, now 7); Vow of the Sword (2 more damage, now 3); Raised Axe (4 more damage, now 5); Sore Spot (2, now 3 for each of its attacks); Cold Fury (6, now 8); Try It Again (cost 1, now 0; upgraded it also draws a card); Hold the Field (7, now 8); The Thief-Taker's Knot (cost 1, now 0; it draws a card; upgraded 8 coin).

**What was tuned after Run 2** (cards that sat under the rate of old cards of the same kind in the fight itself, and cards that cost a place in the hand): the Fear cards above were raised once more, because Bellow, a common, gives Fear 4 and takes 4 damage off the round for the same Effort; Side Bet and The Thief-Taker's Knot draw a card, so neither is a dead draw; Gather Yourself costs 0 (upgraded: one more card); Take His Shield gives Guard 4 against a bare enemy; Add It Up deals 6 before it counts (was 5); Blood Trail gives its Bleed at once as well.

**What the bot was taught** (`sim.js`, added lines; a deck of old cards is played exactly as before, which the identical duels and the column *Old pool* show):
- A card in play is worth the rounds it still has, more the more of the enemy is left, so the bot plays to keep it in play; Run Hot counts only while Health is plentiful and No Way Out only once the Fear is there. What a card makes hold for the fight, a round made Read, an enemy Stalled next round and Effort carried over count as well.
- A choice among the cards of the hand (Keep It Back, Think Ahead) is answered with the best card it cannot pay for now.
- Taking cards: the bot still takes the rarest card shown, but passes over a new card while its deck cannot use it: 26 cards have such a need (a follower, gear, Burdens, Companion cards, Lasting cards, and so on). Two cards it never takes: Spit Blood (it cannot weigh Health now against Effort next round) and Narrow Ground (it cannot know which enemies it will meet).

**No card stands out.** Over the 1920 runs of the last column: new school cards are taken as often as old ones of the tier where the bot is not taught to pass them over (common 20% against 21%, uncommon 23% against 29%, rare 59% against 68%, legendary 70% against 95%); the most taken new cards of a tier (uncommon: Old Acquaintance 39%; rare: A Step Ahead, While He Recovers, Holy Day, Run It Down, all 75% to 76%) are at the rate rares have, because the bot takes by rarity. Runs that took a new card lasted as long as runs that took an old one of the tier (common 17.8 fights against 17.1, uncommon 15.9 against 16.4, rare 19.0 against 19.2, legendary 19.0 against 18.8). In the duels three new cards score far above their tier in the bot's hands and should be watched in play: Unstained, Throw Down the Glove and Unblinking.

**Two rules changed in the main tree while this was measured** and are not in these runs: an enemy now breaks when the round is ended, not in the middle of your turn; and Counter now answers every hit, not every card. The second makes the three new cards that attack several times (Paper Cuts, Sore Spot, Shank) and Momentum weaker against the enemies that show Counter. No new card stops Counter.

**What would close the rest of the gap**, if it is wanted: one or two plain attack cards more in each school of this set; or a lower weight for school-less cards in the offers (the 0.6 in `run.js`; 0.5 gives school-less cards the share of the offers they had before); or leave it, since a player who chooses cards with the deck in mind loses less than a bot that chooses by rarity.
