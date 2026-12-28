# Opponents

47 new opponents, beside the 8 in `play/road/fight.js`. Written from `catalogue.js` by `make.js`.

## How to read this

- **L** in a move is the enemy’s level, as in the game today: it rises with turns lived and roads travelled.
- **The problem** is the one thing that makes this fight a different question from the others. If an opponent has no line there worth reading, it should be cut.
- **Goaded** marks the move a Goad forces: the enemy’s plainest attack.
- Words such as Spoil, Band, Armour, Counter, the Dead, Bodiless and Terms are defined in [mechanics.md](mechanics.md). Most opponents here need at least one rule that is not in the game yet; the table at the end says which.
- Nothing here has been fought. The numbers are placed by comparison with the eight enemies in the game, using the table below.

## Scale

The average blow is what the enemy deals in a round at level 0 with no Guard against it. For the eight enemies in the game it is measured: their own move code, run for rounds 1 to 6 over 4000 fights each. For the new ones it is reckoned by hand from the move table, about three rounds in, weighing each move by how often it should come. It ignores everything interesting about the enemy and is only good for seeing that nobody is far out of line. A starting character has 20 to 26 Body, and a Wound comes at 7 lost in a round.

The new opponents sit a little under the old ones on raw blow, on purpose: each carries a rider (a burden, a theft, a clock) that the old ones mostly do not. Whether that trade is right is a question for play, not for this table.

| Opponent | Stage | Body at level 0 | Body a level | Average blow | Biggest blow | Rounds of its Body in Strikes (7) |
|---|---|---|---|---|---|---|
| *The Footpad* (in the game) | 1 | 24 | | 7.6 | 11 | 1.1 |
| *The Poacher* (in the game) | 1 | 40 | | 11.3 | 28 | 1.9 |
| *The Fair’s Champion* (in the game) | 2 | 46 | | 9.5 | 21 | 2.2 |
| *The Barrow-Wight* (in the game) | 2 | 44 | | 8.9 | 17 | 2.1 |
| *The Reavers* (in the game) | 2 | 70 | | 13.2 | 22 | 3.3 |
| *The Creditor* (in the game) | 3 | 60 | | 9.9 | 14 | 2.9 |
| *The Headsman* (in the game) | 3 | 64 | | 11.2 | 25 | 3.0 |
| *The Witchfinder* (in the game) | 3 | 58 | | 9.8 | 27 | 2.8 |
| The Starved Deserter | 1 | 26 | 5 | 5.0 | 8 | 1.2 |
| The Toll-Men | 1 | 30 | 6 | 6.3 | 10 | 1.4 |
| The Cutpurse and Her Brother | 1 | 28 | 5 | 6.0 | 10 | 1.3 |
| The Resurrection Men | 1 | 34 | 6 | 7.5 | 10 | 1.6 |
| The Hedge-Witch | 1 | 22 | 4 | 1.5 | 6 | 1.0 |
| The Bailiff’s Men | 1 | 36 | 6 | 5.0 | 8 | 1.7 |
| The Lost Soldier | 1 | 38 | 6 | 7.7 | 11 | 1.8 |
| The Drowned Man | 1 | 32 | 7 | 4.7 | 8 | 1.5 |
| The Beggar King’s Boys | 1 | 30 | 5 | 7.8 | 11 | 1.4 |
| The Road Preacher | 1 | 30 | 6 | 6.0 | 14 | 1.4 |
| The Drunk Knight | 1 | 40 | 8 | 8.0 | 16 | 1.9 |
| The Sergeant-at-Arms | 2 | 52 | 9 | 8.3 | 12 | 2.5 |
| The Hedge Knight | 2 | 60 | 10 | 9.5 | 24 | 2.9 |
| The Plague Cart | 2 | 44 | 8 | 6.8 | 9 | 2.1 |
| The Duellist | 2 | 46 | 8 | 6.8 | 13 | 2.2 |
| The Tax Farmer and His Guard | 2 | 58 | 9 | 6.0 | 10 | 2.8 |
| The Hanged Men | 2 | 54 | 9 | 6.3 | 10 | 2.6 |
| The Fen Lights | 2 | 30 | 6 | 4.0 | 8 | 1.4 |
| The Deacon and His Choir | 2 | 50 | 9 | 7.2 | 15 | 2.4 |
| The Pit’s Favourite | 2 | 56 | 9 | 7.5 | 11 | 2.7 |
| The Lord’s Champion | 2 | 60 | 10 | 11.5 | 26 | 2.9 |
| The Knife-Man | 2 | 44 | 8 | 7.5 | 12 | 2.1 |
| The Mad Hermit | 2 | 42 | 8 | 7.0 | 9 | 2.0 |
| The Black Fletcher | 2 | 40 | 7 | 7.0 | 16 | 1.9 |
| The Child on the Road | 2 | 36 | 8 | 10.6 | 20 | 1.7 |
| The Grey Sister | 2 | 46 | 8 | 6.7 | 11 | 2.2 |
| The Oath-Breaker | 3 | 78 | 13 | 9.5 | 15 | 3.7 |
| The Flayed Prior | 3 | 84 | 14 | 9.0 | 13 | 4.0 |
| The Thief-Taker | 3 | 70 | 13 | 9.9 | 22 | 3.3 |
| The Inquisitor’s Mute | 3 | 96 | 15 | 17.3 | 40 | 4.6 |
| The Barrow-King | 3 | 90 | 15 | 9.6 | 17 | 4.3 |
| The Jarl and His Hearth-Men | 3 | 100 | 14 | 12.5 | 18 | 4.8 |
| The One Who Wears Your Face | 3 | three times your greatest Body |  | 12.0 | 12 | 3.6 |
| The Pale Saint | 3 | 80 | 13 | 8.4 | 18 | 3.8 |
| The Champion of the Lists | 3 | 70 | 12 | 18.7 | 22 | 3.3 |
| The Night Mother | 3 | 72 | 13 | 9.0 | 12 | 3.4 |
| The Free Company’s Captain | 3 | 90 | 14 | 8.0 | 12 | 4.3 |
| The Ashen Host | 4 | 120 | 16 | 10.5 | 16 | 5.7 |
| The Hollow King | 4 | 130 | 18 | 9.5 | 19 | 6.2 |
| The Famine | 4 | 100 | 15 | 8.0 | 13 | 4.8 |
| The Thing in the Fen | 4 | 150 | 20 | 7.7 | 26 | 7.1 |
| The Last Lord | 4 | 120 | 16 | 12.0 | 20 | 5.7 |
| The Choir Below | 4 | 120 | 15 | 16.5 | 30 | 5.7 |
| The Pale Rider | 4 | 140 | 18 | 7.0 | 14 | 6.7 |
| The Weeping Saint | 4 | 110 | 15 | 8.5 | 16 | 5.2 |
| The Black Pilgrimage | 4 | beyond counting |  | 15.5 | 24 | 14.3 |
| Your Own Dead | 4 | four times the greatest Body of the last character you lost |  | 14.0 | 14 | 4.8 |

The last column is how many rounds it takes to bring the enemy down with nothing but three Strikes a round and no Might: a floor for how long the fight lasts, to hold against the average blow.

## Early road trouble

The first ten turns. Each teaches one rule by being it.

### The Starved Deserter

*He ran from the war, and then from the war’s rations.*

- **Body:** 26, and 5 more a level.
- **Ends:** breaks at 8 Body or less; takes a yield: He takes your food and a third of your purse.
- **Habit:** Hungrier every round: his attacks lose 1 for each round gone. What he snatches he keeps unless you beat him.
- **The problem:** The one enemy that gets weaker. Waiting him out behind Guard is a real plan, and the price is the coin he lifts while you wait.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Flail *(goaded)* | 9 + L − rounds gone |  | He swings like a man who has not eaten. |
| Snatch | 4 + L |  | He takes 3 coin from your purse. |
| Cower | — | 8 | No attack. |

- **Spoils:** What he took, and 2 coin. Broken and not slain: he will follow you for his keep, a Hired Blade with no hiring price.

### The Toll-Men

*A chain, three staves, and a toll that went up this morning.*

- **Body:** 30, and 6 more a level.
- **Ends:** breaks at 10 Body or less; takes a yield: You pay the toll: 5 coin.
- **Nature:** Band of 3, 10 Body each.
- **Habit:** Three men. Every 10 Body you take from them puts one down.
- **The problem:** A band at its simplest. Their attack is 4 for each man standing, so the first 10 you deal is also the best Guard you will play.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Staves *(goaded)* | 4 a man + L |  | All of them at once. |
| Bar the Way | 2 a man | 4 a man | They close up. |
| Whistle for Another | — |  | Wind-up. Spoil 8, or a fourth man joins: 10 Body and one more stave. |

- **Spoils:** The toll box: 6 coin. A Common card.

### The Cutpurse and Her Brother

*He apologises for bumping into you. She is already gone.*

- **Body:** 28, and 5 more a level.
- **Ends:** breaks at 9 Body or less; takes a yield: They take the whole purse.
- **Habit:** One jostles, one cuts. A Lift takes a card out of your hand for the rest of the fight.
- **The problem:** They steal cards, not Body. Whatever you most want to keep in your hand should be played first.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Jostle | 5 + L |  | Next round you draw 1 card fewer. |
| Lift | 3 |  | She takes a card from your hand at random, for this fight. |
| Knife *(goaded)* | 10 + L |  | When the talking fails. |

- **Spoils:** 5 coin, and what they had lifted from someone else: a Common card.

### The Resurrection Men

*The physicians pay by the body, and are not particular about the date.*

- **Body:** 34, and 6 more a level.
- **Ends:** breaks at 10 Body or less; takes a yield: They take half your purse, and look at you as if measuring.
- **Habit:** Dirt in your face means you do not see their next move.
- **The problem:** Every other round is fought blind. Guard for the worst, or gamble on the best.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Shovel *(goaded)* | 10 + L |  | The flat of it. |
| Dirt in Your Face | 4 |  | You do not see their next move. |
| Sack and Rope | 6 + L | 6 | They try to bag you. |

- **Spoils:** 4 coin, and something off the cart: a pot of salve, or linen.

### The Hedge-Witch

*She was here before the hedge.*

- **Body:** 22, and 4 more a level.
- **Ends:** does not break unless frightened; takes a yield: She takes a card from your deck, for good. Her choice.
- **Habit:** Each Ill Wish puts an Ill-Wished in your deck for this fight. She has almost no Body.
- **The problem:** A race against your own deck filling up. Anything kills her. The question is how many wishes you allow first.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Ill Wish | — |  | No attack. An Ill-Wished joins your deck for this fight. |
| Thorn *(goaded)* | 6 + L |  | A stick with opinions. |
| Bar the Door | — | 10 | No attack. |

- **Spoils:** A curse card to choose.

### The Bailiff’s Men

*They have a warrant. One of them can nearly read it.*

- **Body:** 36, and 6 more a level.
- **Ends:** breaks at 12 Body or less; takes a yield: A fine of 8 coin. If you cannot pay, the Brand.
- **Nature:** Serves a lord; Band of 3, 12 Body each.
- **Habit:** They want you in irons, not dead.
- **The problem:** Irons are a burden you can pay Effort to throw off, in a fight where yielding is cheap with a full purse and ruinous with an empty one.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Cudgels *(goaded)* | 3 a man + L |  | Not hard. Often. |
| Irons | 4 |  | An Irons joins your hand next round. |
| Read the Warrant | — | 9 | Wind-up. Spoil 9, or next round: Take Him, 16 + 2L. |

- **Spoils:** 6 coin. If you killed them: a price on your head, and the Thief-Taker sets out.

### The Lost Soldier

*Nobody told him it was over. Nobody would know who to tell.*

- **Body:** 38, and 6 more a level.
- **Ends:** does not break unless frightened; takes no yield.
- **Habit:** He does what you did. Spend more Effort attacking than guarding, and next round he attacks. Otherwise he waits behind his shield.
- **The problem:** You are fighting your own last round. A round spent guarding buys his shield; a round spent attacking buys his answer.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Stand To | 7 | 5 | The first round only. |
| Answer in Kind *(goaded)* | 8 + L, and 2 for each attack you made last round |  | Shown after you attacked. |
| Shield Up | 5 + L | 12 | Shown after you guarded. |

- **Spoils:** His shield: a Buckler, or a Kite Shield from level 2. Or 5 coin.

### The Drowned Man

*The fen gives back what it is given, in the end.*

- **Body:** 32, and 7 more a level.
- **Ends:** never breaks; takes no yield.
- **Nature:** The Dead.
- **Habit:** Slow: it moves two rounds in three. What it drags down stays wet.
- **The problem:** Its Drag only matters if it reaches your Body, so it is the first enemy that asks you to block one particular blow and let the others through.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Reach *(goaded)* | 8 + L |  | Slow and certain. |
| Drag Down | 6 + L |  | If it reaches your Body, a Fen-Water joins your deck for this fight. |
| Sink | — |  | No attack. It heals 6. |

- **Spoils:** Whatever it drowned with: 3 coin, or a Common piece of gear.

### The Beggar King’s Boys

*Five of them. None over twelve.*

- **Body:** 30, and 5 more a level.
- **Ends:** breaks at 12 Body or less; takes a yield: They take 6 coin and the smallest thing in your pack.
- **Nature:** Band of 5, 6 Body each.
- **Habit:** They run when two are left.
- **The problem:** Bring them to nothing instead of letting them break, and a Guilt joins your deck. The only fight where hitting too hard is the mistake.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Stones *(goaded)* | 2 a boy + L |  | From three sides. |
| Swarm | 3 a boy |  | All over you. |
| Pick Pockets | 1 a boy |  | They take 1 coin for each boy. |

- **Spoils:** Your own coin back, and 3 more. Slain: nothing more, and Guilt.

### The Road Preacher

*The end is coming. He would like it noted that he said so first.*

- **Body:** 30, and 6 more a level.
- **Ends:** never breaks; takes no yield.
- **Nature:** Fearless.
- **Habit:** He scourges himself, and every scourging makes his blows 4 heavier.
- **The problem:** He spends his own Body to grow. Guard long enough and he does half your work; wait too long and one Lay On is a Wound.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Scourge Himself | — |  | No attack. He loses 4 Body. His attacks deal 4 more for the rest of the fight. |
| Sermon *(goaded)* | 6 + L + scourgings |  | With gestures. |
| Lay On | 10 + L + scourgings |  | With the book. |

- **Spoils:** His book: a Litany card to choose.

### The Drunk Knight

*He has a horse somewhere. He had a lord somewhere.*

- **Body:** 40, and 8 more a level.
- **Ends:** breaks at 12 Body or less; takes a yield: He takes half your purse and tells you about his wars.
- **Nature:** Armour 3.
- **Habit:** He sways, then swings. Armour 3.
- **The problem:** Armour takes 3 from every attack you make. Needlework does nothing to him; one Hew does nearly everything. The first enemy that tells you your deck has a shape.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Sway | — |  | No attack and no Guard. Next round: the Great Swing. |
| Great Swing | 16 + 2L |  | It would cut a door in half. |
| Mailed Fist *(goaded)* | 8 + L | 6 | Casual. |

- **Spoils:** Broken: 12 coin from his family, eventually. Slain: a Mail Shirt, dented. The ransom, or the mail. Not both.

## Mid threats

The middle of a life. Each punishes one habit.

### The Sergeant-at-Arms

*Twenty years of other men’s mistakes.*

- **Body:** 52, and 9 more a level.
- **Ends:** breaks at 10 Body or less; takes a yield: A fine of 10 coin.
- **Nature:** Serves a lord.
- **Habit:** On his shield rounds, every attack you make costs you 4 Body.
- **The problem:** Counter. There are rounds when attacking is simply wrong, unless you take the shield away first.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Mace *(goaded)* | 12 + L |  | No flourish. |
| Shield and Wait | — | 14 | No attack. Counter 4. |
| Shield Rush | 9 + L | 8 | The boss of it, in your teeth. |

- **Spoils:** 8 coin and a card, Common or Uncommon.

### The Hedge Knight

*Landless, lordless, and still better armed than you.*

- **Body:** 60, and 10 more a level.
- **Ends:** breaks at 20 Body or less; takes a yield: He takes your purse and the thing in your hand.
- **Nature:** Armour 4.
- **Habit:** Couches the lance, then rides it home. Armour 4. He yields early: he has done this before.
- **The problem:** You choose your spoils by how you end it. He is worth coin alive and steel dead, and No Quarter and Offer Terms are the two cards that let you choose. His Armour means seven Strikes will not spoil the lance and one Hew will.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Couch the Lance | — | 4 | Wind-up. Spoil 10, or next round: the Lance. |
| The Lance | 24 + 2L |  | Only after a wind-up. |
| Sword *(goaded)* | 11 + L |  | Workmanlike. |
| Visor Down | 6 | 12 | He waits for you to tire. |

- **Spoils:** Broken: 20 coin. Slain: his harness, and no ransom. The ransom, or the harness.

### The Plague Cart

*Two carters, paid by the load.*

- **Body:** 44, and 8 more a level.
- **Ends:** breaks at 14 Body or less; takes a yield: They let you pass. It costs nothing but the road.
- **Habit:** A Cough that reaches your Body leaves the Pox, and the Pox stays.
- **The problem:** The fight is easy and the bill comes later. Every round near the cart risks a burden that lasts until an infirmary, so speed is worth more than Body here.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Hook *(goaded)* | 9 + L |  | For moving what does not want moving. |
| Cough | 3 |  | If it reaches your Body, a Pox joins your deck, for good. |
| Quicklime | 6 |  | Next round you draw 1 card fewer. |

- **Spoils:** 9 coin taken from the dead, and whatever that does to your Name.

### The Duellist

*She has killed four men over a matter of precedence at a door.*

- **Body:** 46, and 8 more a level.
- **Ends:** does not break unless frightened; takes no yield.
- **Terms:** To first blood. Whoever loses 10 or more Body in one round has lost. Nobody dies.
- **Habit:** She watches what you do and answers it. Play two attack cards in a round, and next round she parries.
- **The problem:** Both of you lose by taking 10 in a round, so the fight is one clean exchange that you set up over several rounds.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Salute | — | 6 | The first round only. No attack. |
| Lunge *(goaded)* | 13 + L |  | The whole arm. |
| Parry and Answer | — | 12 | Shown after a round in which you played two or more attack cards. Counter 6. |
| Stop-Hit | 8 + L | 8 | A warning. |

- **Spoils:** Her stake: 12 coin, 2 Name, and a card from Counter-fighting. If you lose: your stake, and a Shame.

### The Tax Farmer and His Guard

*He bought the right to collect. He intends to see a return.*

- **Body:** 58, and 9 more a level.
- **Ends:** breaks at 16 Body or less; takes a yield: You pay the tax: 10 coin, at any moment in the fight.
- **Nature:** Serves a lord; Band of 3, 14 Body each.
- **Habit:** Three halberds and a man with a strongbox. When the guards are down, he pays you to stop.
- **The problem:** The prize leaks. Each time he Counts the Coin unspoiled, 4 coin leaves the strongbox for somewhere safer. Tempo is money, to the coin.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Halberds *(goaded)* | 4 a guard + L |  | Reach, and no hurry. |
| Close Ranks | 2 a guard | 5 a guard | Around the box. |
| Count the Coin | — |  | Wind-up. Spoil 10, or 4 coin leaves your spoils. |

- **Spoils:** The strongbox: 24 coin, less what he sent away. The Watch notes your face.

### The Hanged Men

*Three on one beam. Nobody cut them down, so they came down.*

- **Body:** 54, and 9 more a level.
- **Ends:** never breaks; takes no yield.
- **Nature:** The Dead; Band of 3, 18 Body each.
- **Habit:** When one is put down, the others kick 4 harder.
- **The problem:** A band turned inside out: thinning it makes it worse. End all three in one round, or accept what the last one becomes.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Kick *(goaded)* | 3 a man + L + 4 for each one down |  | Heels first. |
| The Rope | 5 |  | Next round you draw 1 card fewer. |
| Swing | — | 8 | No attack. |

- **Spoils:** 5 coin from their pockets, and a Rare card that one of them died knowing.

### The Fen Lights

*Follow me, they say, in the voice of whoever you last buried.*

- **Body:** 30, and 6 more a level.
- **Ends:** never breaks; takes no yield.
- **Nature:** Bodiless; Fearless.
- **Habit:** When it Beckons, you lose 2 Body at the end of the round for every card still in your hand. Guard does not stop it.
- **The problem:** Steel is halved, and unplayed cards hurt: Wounds, Dread and Held cards all count. It wants your hand empty, the opposite of what half this catalogue teaches.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Beckon | — |  | No attack. Lose 2 Body for each card left in your hand when the round ends. |
| Flare *(goaded)* | 8 + L |  | Close, suddenly. |
| Gutter | — |  | No attack. It heals 5. |

- **Spoils:** Nothing you can carry. A sight of the land two roads on, and 1 Name.

### The Deacon and His Choir

*The old hymns, with new words.*

- **Body:** 50, and 9 more a level.
- **Ends:** never breaks; takes no yield.
- **Nature:** Fearless.
- **Habit:** Every Verse left unspoiled makes every later Hymn 5 heavier.
- **The problem:** A wind-up every other round. Spoiling is a tax you pay again and again, or a debt you let grow and then have to block.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Verse | — | 6 | Wind-up. Spoil 10, or his Hymns deal 5 more for the rest of the fight. |
| Hymn *(goaded)* | 10 + L + 5 for each Verse |  | All together now. |
| Collection | 6 |  | They take 4 coin. |

- **Spoils:** The plate: 8 coin. A Litany card, if you can stand to take it.

### The Pit’s Favourite

*He has a name. The crowd gave him a better one.*

- **Body:** 56, and 9 more a level.
- **Ends:** breaks at 12 Body or less; takes a yield: You lose your stake.
- **Terms:** The crowd. Deal 12 or more in a round and they are yours: 1 more Effort next round. Gain more Guard than you deal damage in a round and they are his: his attacks deal 3 more for the rest of the fight. A Foul card counts as 12 dealt.
- **Habit:** He plays to the crowd, and so must you.
- **The problem:** A third party scores the fight. Turtling is punished for good, and dirty fighting is applauded.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Hook *(goaded)* | 11 + L |  | The crowd likes the sound. |
| Headbutt | 8 + L |  | Next round you draw 1 card fewer. |
| Play to the Crowd | — |  | No attack. His next attack deals 6 more. |

- **Spoils:** The purse: 14 coin, 2 Name.

### The Lord’s Champion

*God defends the right. The lord has made sure of God’s champion.*

- **Body:** 60, and 10 more a level.
- **Ends:** does not break unless frightened; takes no yield.
- **Nature:** Serves a lord; Armour 2.
- **Terms:** Before the court. Play a Foul card and you have lost, and are Branded. No yield. Oath cards deal or block 3 more.
- **Habit:** Measures you, hews, and every fourth round gives the court what it came for.
- **The problem:** The rules of the place reach into your deck. A dirty deck has dead cards here; an honest one is paid for its honesty, for once.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Measure You | 6 | 10 | He is in no hurry. |
| Hew *(goaded)* | 15 + L |  | Plain and heavy. |
| The Judgement | — | 8 | Wind-up. Spoil 16, or next round: 26 + 2L. |
| The Judgement Falls | 26 + 2L |  | Only after a wind-up. |

- **Spoils:** The verdict: whatever you were accused of is forgotten. 4 Name.

### The Knife-Man

*Small, quiet, and standing closer than he was.*

- **Body:** 44, and 8 more a level.
- **Ends:** breaks at 10 Body or less; takes a yield: He takes whatever you were carrying out.
- **Habit:** A Slash that reaches your Body leaves you Bleeding.
- **The problem:** Bleeding is a burden with a price on it: 1 Effort to bind it, or 2 Body every time it comes round. He turns your Effort against your Body.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Slash *(goaded)* | 9 + L |  | If it reaches your Body, a Bleeding joins your deck for this fight. |
| Feint and Stick | 6 + L, twice |  | Two blows. Guard stops them in turn. |
| Fade | — | 10 | No attack. |

- **Spoils:** 7 coin and a card from Dirty fighting.

### The Mad Hermit

*He has been arguing with something for eleven years. He is losing.*

- **Body:** 42, and 8 more a level.
- **Ends:** never breaks; takes no yield.
- **Nature:** Fearless.
- **Habit:** He shows two moves and makes one of them, on an even chance.
- **The problem:** Two-faced moves. You plan for both or you gamble, and Nerve is the wrong tool: the uncertainty is his, not your hand’s.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| A Stone, or a Blessing | 14 + L, or none |  | An even chance: a stone, or he heals you 3. |
| The Staff, or a Howl *(goaded)* | 9 + L, or none |  | An even chance: the staff, or a Dread joins your deck. |
| An Embrace, or Sleep | 18 + 2L, or none |  | An even chance: he crushes you, or he sleeps. |

- **Spoils:** Whatever he was guarding: a charm, Uncommon.

### The Black Fletcher

*He does not need to be near you. He would prefer not to be.*

- **Body:** 40, and 7 more a level.
- **Ends:** breaks at 10 Body or less; takes a yield: He takes half your purse, from a distance.
- **Habit:** Behind his pavise two rounds in three. He steps out to span the bow.
- **The problem:** A window. One round in three is worth attacking, so the fight pays for everything that carries strength across rounds: Bide, Wind Up, Held Blow.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Bolt | 16 + 2L | 14 | From behind the pavise. |
| Behind the Pavise *(goaded)* | 5 | 14 | He waits. |
| Span the Bow | — |  | No attack, no Guard. Wind-up. Spoil 12, or his next Bolt deals 6 more. |

- **Spoils:** A crossbow you cannot use and can sell: 10 coin.

### The Child on the Road

*Alone, crying, and a long way from any house.*

- **Body:** 36, and 8 more a level.
- **Ends:** never breaks; takes no yield.
- **Nature:** Fearless.
- **Habit:** It weeps for three rounds. Take Body from it while it weeps, and a Guilt joins your deck. Every round it weeps, what comes after is 4 worse.
- **The problem:** Hurt a crying child and carry it for good, or stand there while it grows. A Goad ends the weeping early without the Guilt.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Weep | — |  | The first three rounds. No attack. Its later attacks deal 4 more. |
| The Turn *(goaded)* | 12 + L + 4 for each round wept |  | It was never a child. |
| Bite | 9 + L + 4 for each round wept |  | It heals 4. |

- **Spoils:** Nothing. 2 Name, if a village was near enough to hear of it.

### The Grey Sister

*She nursed the dying until she saw how much quicker it could be.*

- **Body:** 46, and 8 more a level.
- **Ends:** breaks at 8 Body or less; takes a yield: She takes a pot of salve, or 5 coin.
- **Habit:** Every third round she Absolves herself: all her Hex, Bleed and Fear are gone.
- **The problem:** She wipes the slate on a visible beat. Slow builds must spend themselves between Absolutions, or carry Name It.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Knife *(goaded)* | 11 + L |  | She knows where. |
| Mercy-Stroke | 7 + L, and 6 more if you have a Wound in your hand |  | She finishes what others started. |
| Absolve | — | 6 | No attack. Her Hex, Bleed and Fear are gone. |

- **Spoils:** Her bag: 2 pots of salve, 4 coin.

## Elite and pursuer class

Things that come looking for you, or that sit at the end of an ambition.

### The Oath-Breaker

*He kept every oath but one. Nobody remembers the others.*

- **Body:** 78, and 13 more a level.
- **Ends:** does not break unless frightened; takes no yield.
- **Nature:** Armour 3.
- **Habit:** Every guard card you play gives his attacks 1 more for the rest of the fight.
- **The problem:** He feeds on caution. The Wall, the safest deck in the game, is the worst one to bring.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Turncoat’s Cut *(goaded)* | 12 + L + 1 for each guard card you have played |  | He learned it from better men. |
| Break Guard | 8 + L |  | Your Guard is gone before it lands, kept Guard as well. |
| Sneer | — | 10 | No attack. |

- **Spoils:** His sword, Rare. He was Sworn once, and it shows in the steel.

### The Flayed Prior

*He took the skin off as an example. Then he kept going.*

- **Body:** 84, and 14 more a level.
- **Ends:** never breaks; takes no yield.
- **Nature:** Fearless.
- **Habit:** Penance takes 6 Body from both of you, and Guard stops none of it.
- **The problem:** He trades Body one for one, with four times your Body. A Goad turns a Penance into a blow you can block.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Penance | — |  | No attack. You each lose 6 Body. |
| Lash *(goaded)* | 11 + L |  | Knotted. |
| Litany of Knives | 7 + L + 2 for each round gone |  | He knows it by heart. |

- **Spoils:** His scourge, and a Rare Litany card.

### The Thief-Taker

*Paid on delivery. Condition not specified.*

- **Body:** 70, and 13 more a level.
- **Ends:** does not break unless frightened; takes a yield: He takes you in: all your coin, and the thing in your hand.
- **Nature:** Serves a lord.
- **Habit:** He has been where you were going. The fight begins with 2 Caltrops Underfoot in your deck.
- **The problem:** A pursuer who starts the fight before it starts. If Take Alive reaches your Body, the fight ends as a yield whether you offered one or not.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Net | 5 + L |  | An Irons joins your hand next round. |
| Cudgel *(goaded)* | 13 + L |  | To soften the goods. |
| Close the Trap | — | 8 | Wind-up. Spoil 14, or next round: Take Alive. |
| Take Alive | 22 + 2L |  | Only after a wind-up. If it reaches your Body, you are taken. |

- **Spoils:** 12 coin, 4 Name, a Rare card. For a while nobody is being paid to find you.
- **Note:** A fourth pursuer, for the Branded.

### The Inquisitor’s Mute

*He does not ask the questions. He is what happens after them.*

- **Body:** 96, and 15 more a level.
- **Ends:** never breaks; takes no yield.
- **Nature:** Fearless; Mindless.
- **Habit:** Raises the maul for two rounds, and on the third it falls. He does nothing else.
- **The problem:** One blow, on a count you can see from the first round. Take 30 from his Body across the two rounds of raising and it does not fall. He cannot be goaded, fooled or Weakened.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Raise | 6 + L |  | A shove with the haft. Wind-up over two rounds. Spoil 30 across both. |
| The Fall | 40 + 3L |  | Every third round, unless spoiled. |

- **Spoils:** 6 coin. He carried nothing else, and his master will hear of it.

### The Barrow-King

*He was buried with his court. They were not asked.*

- **Body:** 90, and 15 more a level.
- **Ends:** never breaks; takes no yield.
- **Nature:** The Dead.
- **Habit:** He still expects tribute, and takes it in coin or in Body.
- **The problem:** He taxes your purse in the middle of the fight. Coin is a second Body here, and a poor traveller fights a harder king.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Tribute | — |  | No attack. Pay 6 coin, or lose 12 Body when the round ends. Guard does not stop it. |
| Royal Grasp *(goaded)* | 14 + L + 1 for each round gone |  | He takes what is his. |
| Call the Thanes | — | 16 | No attack. 8 Guard next round as well. |
| The Crown’s Weight | 8 |  | 2 Dread join your deck. |

- **Spoils:** The Pale Crown, if the crown is why you came. 20 coin of grave silver.

### The Jarl and His Hearth-Men

*The ones who stayed when the river froze.*

- **Body:** 100, and 14 more a level.
- **Ends:** breaks at 12 Body or less; takes no yield.
- **Nature:** Band of 4, 15 Body each.
- **Habit:** Four hearth-men, then the Jarl with 40 Body of his own. Fear works on the men only: with enough of it they leave him at 40.
- **The problem:** Two fights in one Body. Fear can end the first half early; nothing but steel ends the second.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Shield-Storm *(goaded)* | 4 a man + 6 + L |  | The whole line, leaning. |
| Horn | — | 3 a man | Wind-up. Spoil 12, or two men come back: 30 Body. |
| The Jarl’s Axe | 18 + 2L |  | Only when two men or fewer stand. |

- **Spoils:** 18 coin, 5 Name, a Reaver’s Falchion.

### The One Who Wears Your Face

*It came out of the fen wearing your coat.*

- **Body:** three times your greatest Body.
- **Ends:** never breaks; takes no yield.
- **Nature:** Fearless.
- **Habit:** Each round it shows two cards from a copy of your own deck, and plays them at you.
- **The problem:** Your deck is its moveset. Your attacks become its attacks, your guards its Guard, and your Wounds and Debts make it stumble. The leaner and sharper you are, the worse it is. The one fight where burdens are armour.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Two of your cards | what your cards deal |  | Attack cards hit you for their number. Guard cards give it Guard. A curse puts a Dread in your deck. A burden does nothing. |

- **Spoils:** A second copy of any one card you hold.

### The Pale Saint

*It has not moved from the niche in two hundred years. It has moved now.*

- **Body:** 80, and 13 more a level.
- **Ends:** never breaks; takes no yield.
- **Nature:** Fearless.
- **Habit:** When it is Blessed, the Hex on it becomes Guard for the round, and half its Hex is gone.
- **The problem:** The answer to the curse build. Hex feeds its Guard, so the Evil Eye must strike before the Blessing or bring Sunder.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Blessing | — | its Hex | No attack. Its Hex becomes Guard this round. Half its Hex is gone. |
| Rod *(goaded)* | 12 + L |  | Spare not. |
| Benediction | — | 8 | No attack. It heals 8. |
| Lay Low | 18 + 2L |  | For the proud. |

- **Spoils:** A Saint’s Knuckle. Whoever was praying to it will want a word.

### The Champion of the Lists

*Forty tourneys. One loss, which he will explain.*

- **Body:** 70, and 12 more a level.
- **Ends:** does not break unless frightened; takes no yield.
- **Nature:** Armour 3.
- **Terms:** Three passes. The fight lasts three rounds, all three shown from the start. Whoever has lost less Body wins. Nobody dies: a blow that would kill leaves you at 1 Body, beaten, with a Wound.
- **Habit:** Three lances, each heavier than the last.
- **The problem:** A fight of fixed length with full sight of it. No luck in his moves at all: nine Effort, fifteen cards, three known blows. The nearest thing in the game to a chess problem.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| First Lance | 16 + 2L |  | To see how you sit. |
| Second Lance | 18 + 2L | 6 | He sets his shield. |
| Third Lance | 22 + 2L |  | For the gallery. |

- **Spoils:** His ransom: 25 coin, 5 Name. If you lose: the thing in your hand, and a Shame.

### The Night Mother

*Every village has a story about her. The stories do not agree, and all of them are true.*

- **Body:** 72, and 13 more a level.
- **Ends:** does not break unless frightened; takes no yield.
- **Habit:** Every round she forbids something: attacks, or guards, or tricks and curses cost 1 more that round. It is shown with her move.
- **The problem:** A tax on one kind of card each round. A deck that is all one thing has rounds where it can barely play.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Nails *(goaded)* | 12 + L |  | Long ones. |
| Brew | — |  | No attack. 2 Ill-Wished join your deck for this fight. |
| Shriek | 8 |  | A Dread joins your deck. |

- **Spoils:** A Rare curse, and Evil Luck unless you were civil about it.

### The Free Company’s Captain

*War is a trade. He is a tradesman.*

- **Body:** 90, and 14 more a level.
- **Ends:** breaks at 20 Body or less; takes a yield: You pay them off: 15 coin, at any moment in the fight.
- **Nature:** Band of 5, 12 Body each.
- **Habit:** Disciplined: Fear on them counts half. If you have a Hired Blade, the Captain outbids you, and that card is out of this fight.
- **The problem:** He fights you with money. Your hired man changes sides for the afternoon, and the cheapest way through may be your own purse.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Push of Pike *(goaded)* | 3 a man + L |  | In step. |
| Hedge | 2 a man | 3 a man | Counter 3. |
| Double Pay | — |  | Wind-up. Spoil 12, or their attacks deal 3 more for the rest of the fight. |

- **Spoils:** The pay chest: 22 coin. Broken: one of them will follow you, for wages.

## Late horrors

What is left when the turn count is high. Each one takes away something the deck relies on.

### The Ashen Host

*The town burned with the gates barred. They would like to discuss it.*

- **Body:** 120, and 16 more a level.
- **Ends:** never breaks; takes no yield.
- **Nature:** The Dead; Band of 8, 15 Body each.
- **Habit:** Eight of the burned dead. The first time they fall, they rise again at 40 Body, unless a Litany card struck the last blow.
- **The problem:** A band that does not break and does not stay down. Faith ends it once; everyone else kills it twice.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| March *(goaded)* | 2 a man + 4 + L |  | They do not hurry. |
| Bury | 10 |  | 2 Dread join your deck. |
| Close Up | — | 2 a man | No attack. |

- **Spoils:** 5 Name. Ash.

### The Hollow King

*The crown is still on. There is nothing under it.*

- **Body:** 130, and 18 more a level.
- **Ends:** never breaks; takes no yield.
- **Nature:** The Dead.
- **Habit:** Crownfall deals 3 more for every Dread and every Wound in your deck.
- **The problem:** He is as strong as you are burdened. The Red Ledger dies here; Cast Out and Unshaken are worth a Rare each.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Dread Decree | — |  | No attack. 2 Dread join your deck. |
| Crownfall *(goaded)* | 10 + L, and 3 for each Dread and Wound in your deck |  | It was always going to fall on someone. |
| Hollow Court | — | 14 | No attack. He heals 8. |

- **Spoils:** A Rare piece of gear from the hoard, 30 coin, 6 Name.

### The Famine

*It walks behind the bad harvests, tidying up.*

- **Body:** 100, and 15 more a level.
- **Ends:** never breaks; takes no yield.
- **Nature:** Bodiless; Fearless.
- **Habit:** Every second round your hand is one card smaller, for the rest of the fight.
- **The problem:** A clock on your hand, not on your Body. By the seventh round you draw two cards. Held cards do not shrink.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Gnaw *(goaded)* | 9 + L + 1 for each round gone |  | Patient. |
| Empty Bowl | — |  | No attack. A card of your choice in your hand is out of this fight. |
| Thin Wind | 6 | 8 | It goes through you. |

- **Spoils:** It leaves. That is the spoil. 6 Name.

### The Thing in the Fen

*The peat keeps everything. It kept this too long.*

- **Body:** 150, and 20 more a level.
- **Ends:** never breaks; takes no yield.
- **Nature:** Fearless; Mindless; Armour 5.
- **Habit:** It swallows the best card in your hand and keeps it until it is dead. Armour 5.
- **The problem:** Armour 5, and a habit of eating your answer. Whatever your deck leans on, it should have two of.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Swallow | 8 |  | It takes the highest card in your hand, by tier, until it is slain. |
| Wallow | — |  | No attack. It heals 10. |
| Heave | — |  | Wind-up. Spoil 18, or next round: 26 + 2L. |
| The Heave Lands | 26 + 2L |  | Only after a wind-up. |
| Mire | 10 + L |  | 2 Fen-Water join your deck. |

- **Spoils:** What it swallowed before you: two Rare cards to choose between, and your own back.

### The Last Lord

*He holds a county of ash, and holds it well.*

- **Body:** 120, and 16 more a level.
- **Ends:** breaks at 30 Body or less; takes a yield: He takes your oath, if you have one to give, and the thing in your hand if you do not.
- **Nature:** Armour 3.
- **Habit:** When he Commands, you must spend 1 Nerve next round before you may play attack cards.
- **The problem:** A tax in Nerve for the right to hit him. Fear works on him, and his Standard takes it off again.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Command | — | 12 | No attack. Next round, attack cards cannot be played unless you spend 1 Nerve. |
| King’s Stroke *(goaded)* | 20 + 2L |  | He has had practice. |
| The Standard | 8 |  | His attacks deal 2 more for the rest of the fight. His Fear is gone. |

- **Spoils:** Broken: 60 coin and 8 Name. Slain: his sword, and every keep hears of it. The ransom, or the sword.

### The Choir Below

*The abbey sank. The singing did not stop.*

- **Body:** 120, and 15 more a level.
- **Ends:** never breaks; takes no yield.
- **Nature:** Fearless; Band of 10, 12 Body each.
- **Habit:** Three Verses, then the Hymn. Each Verse round in which you take 14 from them delays the Hymn by a round. Each singer down takes 4 from it.
- **The problem:** A blow you can delay and shrink but never cancel. Kill enough of the choir before the last Verse and the Hymn is survivable; kill none, and it is 45.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Verse | 1 a singer + 4 |  | Wind-up. Spoil 14 to delay the Hymn a round. |
| The Hymn | 45, less 4 for each singer down |  | Then they begin again. |

- **Spoils:** 7 Name, and silence.

### The Pale Rider

*Not Death. One of the ones who ride ahead and make the arrangements.*

- **Body:** 140, and 18 more a level.
- **Ends:** never breaks; takes no yield.
- **Nature:** Fearless; Mindless.
- **Terms:** The appointed hour. At the end of round 9, you die.
- **Habit:** He guards more than he strikes. He does not need to win, only to last.
- **The problem:** A hard clock, shown from the first round. Everything slow in your deck is dead weight, and nothing delays the hour.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Pass By | — | 16 | No attack. |
| Scythe | 14 + L |  | Unhurried. |
| The Glass | — |  | Wind-up. Spoil 15, or the hour comes one round sooner. |

- **Spoils:** One more life than you were owed: your greatest Body rises by 5. 10 Name.

### The Weeping Saint

*The stone has wept since the famine year. Now it has stood up.*

- **Body:** 110, and 15 more a level.
- **Ends:** never breaks; takes no yield.
- **Nature:** Fearless; Mindless.
- **Habit:** Whatever Body it loses beyond 15 in one round, you lose as well.
- **The problem:** A ceiling on every round. Heavy blows and big finishes hurt their owner; steady Hex and Bleed are the only safe tools.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Tears | — |  | No attack. An Ill-Wished joins your deck for this fight. |
| Stone Hand | 16 + 2L |  | It has had a long time to think about where. |
| Stillness | — | 10 | No attack. |

- **Spoils:** A Rare charm, and the abbey’s thanks or its fury.

### The Black Pilgrimage

*Ten thousand penitents, walking to a shrine that burned a century ago.*

- **Body:** beyond counting.
- **Ends:** does not break unless frightened; takes no yield.
- **Terms:** Hold the bridge. Live through 7 rounds, or put 40 Fear on them, and they turn aside. They cannot be killed: there are always more.
- **Habit:** They press harder every round: 2 more each time.
- **The problem:** A fight you cannot win by killing. Guard, Fear and time are the only tools.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Press *(goaded)* | 10 + 2 for each round gone |  | The front rank has no choice. |
| Trample | 16 + 2 for each round gone |  | Every third round. |
| Wail | 6 |  | A Dread joins your deck. |

- **Spoils:** The crossing is yours, and the town behind you knows who held it: 8 Name.

### Your Own Dead

*You know the walk. You know the sword.*

- **Body:** four times the greatest Body of the last character you lost.
- **Ends:** never breaks; takes no yield.
- **Nature:** The Dead.
- **Habit:** It carries the deck of your last life, and plays two of its cards at you each round.
- **The problem:** The better your last life went, the worse this fight is, and the better its spoils. The run before this one is an enemy in this one.

| Move | Attack | Guard | What it does |
|---|---|---|---|
| Two cards of the dead | what those cards deal |  | As The One Who Wears Your Face, but from the deck you died with. |

- **Spoils:** One card from that deck, and the best thing it was carrying.
- **Note:** After NetHack’s bones files. Needs the last life’s deck and gear saved when a character dies.

## Wind-ups, and what it costs to spoil them

To spoil a wind-up you must get through the Guard the enemy holds that round and then take the Spoil number from its Body. The last column is how many plain Strikes (7 each, less Armour, no Might) that is at level 0. Three is a whole round of Effort for a starting character; more than three means the wind-up cannot be spoiled without better cards, saved Effort, or a build made for it.

| Opponent | Wind-up | Spoil | Guard that round | Armour | Strikes needed |
|---|---|---|---|---|---|
| The Toll-Men | Whistle for Another | 8 | 0 |  | 2 |
| The Bailiff’s Men | Read the Warrant | 9 | 9 |  | 3 |
| The Hedge Knight | Couch the Lance | 10 | 4 | 4 | 5 |
| The Tax Farmer and His Guard | Count the Coin | 10 | 0 |  | 2 |
| The Deacon and His Choir | Verse | 10 | 6 |  | 3 |
| The Lord’s Champion | The Judgement | 16 | 8 | 2 | 5 |
| The Black Fletcher | Span the Bow | 12 | 0 |  | 2 |
| The Thief-Taker | Close the Trap | 14 | 8 |  | 4 |
| The Inquisitor’s Mute | Raise | 30 over two rounds | 0 each round |  | 5 over two rounds |
| The Jarl and His Hearth-Men | Horn | 12 | 12 |  | 4 |
| The Free Company’s Captain | Double Pay | 12 | 0 |  | 2 |
| The Thing in the Fen | Heave | 18 | 0 | 5 | 9 |
| The Choir Below | Verse | 14 | 0 |  | 2 |
| The Pale Rider | The Glass | 15 | 0 |  | 3 |

## What each opponent needs that the game does not have yet

| Opponent | Needs |
|---|---|
| The Starved Deserter | nothing but its own habit |
| The Toll-Men | Band, Spoil |
| The Cutpurse and Her Brother | nothing but its own habit |
| The Resurrection Men | nothing but its own habit |
| The Hedge-Witch | nothing but its own habit |
| The Bailiff’s Men | Serves a lord, Band, Spoil |
| The Lost Soldier | nothing but its own habit |
| The Drowned Man | The Dead |
| The Beggar King’s Boys | Band |
| The Road Preacher | Fearless |
| The Drunk Knight | Armour, Ransom |
| The Sergeant-at-Arms | Serves a lord, Counter |
| The Hedge Knight | Armour, Ransom, Spoil |
| The Plague Cart | nothing but its own habit |
| The Duellist | Terms, Counter |
| The Tax Farmer and His Guard | Serves a lord, Band, Spoil |
| The Hanged Men | The Dead, Band |
| The Fen Lights | Bodiless, Fearless |
| The Deacon and His Choir | Fearless, Spoil |
| The Pit’s Favourite | Terms |
| The Lord’s Champion | Serves a lord, Armour, Terms, Spoil |
| The Knife-Man | nothing but its own habit |
| The Mad Hermit | Fearless, Two-faced moves |
| The Black Fletcher | Spoil |
| The Child on the Road | Fearless |
| The Grey Sister | nothing but its own habit |
| The Oath-Breaker | Armour |
| The Flayed Prior | Fearless |
| The Thief-Taker | Serves a lord, Spoil |
| The Inquisitor’s Mute | Fearless, Mindless, Spoil |
| The Barrow-King | The Dead |
| The Jarl and His Hearth-Men | Band, Spoil |
| The One Who Wears Your Face | Fearless |
| The Pale Saint | Fearless |
| The Champion of the Lists | Armour, Terms |
| The Night Mother | nothing but its own habit |
| The Free Company’s Captain | Band, Spoil, Counter |
| The Ashen Host | The Dead, Band |
| The Hollow King | The Dead |
| The Famine | Bodiless, Fearless |
| The Thing in the Fen | Fearless, Mindless, Armour, Spoil |
| The Last Lord | Armour, Ransom |
| The Choir Below | Fearless, Band, Spoil |
| The Pale Rider | Fearless, Mindless, Terms, Spoil |
| The Weeping Saint | Fearless, Mindless |
| The Black Pilgrimage | Terms |
| Your Own Dead | The Dead |
