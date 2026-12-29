# The duel, the kinds of cards, and four new schools

A design paper. Nothing here is in the game. The cards are in `cards-next.js`, the enemies in `foes-next.js`, and `check-next.js` checks both and plays them against each other in a trial copy of the engine (`engine-next.js`). The short version is `PITCH.md`.

---

## 1. The duel itself

### What is missing

The player plays 3 to 5 cards a round. Of the 84 enemies of today, 43 begin at 1 card a round and 41 at 2. Only 6 ever reach 3, from level 5 or later, and some bosses add a card at half Health. So the enemy will always have fewer actions, and giving it more cards is the wrong cure: five small enemy cards are five numbers to add up.

I measured how much thinking pays. Two bots met every enemy at level 4, or at the first level it appears if that is later: one looks for the best order of its cards, the other gains Guard until everything shown is blocked and then hits as hard as it can. Against the ordinary enemies of today, the thoughtful bot keeps **about 2 points of Health in 100** more than the plain one. Against the strong ones it is 6 to 7, against bosses 10.

What makes the difference is how many of an enemy’s cards depend on what you do (Reads you, Counter, Guard that is left over):

| Cards of that kind | Ordinary | Strong | Boss |
|---|---|---|---|
| None | 1 | 1 | 6 |
| One | 1 | 7 | 10 |
| Two or more | 9 (only 2 enemies) | 15 (4 enemies) | 16 (15 enemies) |

It is a tendency and not a law (correlation 0.41), and I chose which wordings count. But it says where to go: **one such card is hardly enough, two change the fight.**

**The rule I would write over every new enemy card: it asks one question about the round you are about to play, you can read the question on the card, and both answers cost something.** The five ways below do that. Each works for both sides.

### Way 1. The round has an order: Cuts in, and Stance

*An enemy card that Cuts in 2 happens right after the second card you play. Your own Stance is the reverse: a second effect on the last card you play.*

Thorgar shows Over the Side (Cuts in 2: you lose up to 8 Guard, then 7 damage) and The Second Boat (Cuts in 4: 9 damage). You hold Strike 7, Strike 7, Parry 9, Guard 7, and Brace 4.

| You play, in this order | Dealt | Lost |
|---|---|---|
| Parry, Guard, Strike, Brace | 7 | 4 |
| Strike, Strike, Parry, Brace | 14 | 7 |
| Parry, Strike, Strike, Brace | 14 | 11 |

The second and third lines are the same four cards. *Cost:* two words, a number on a card, and the enemy’s card must slide into the row of yours so that everybody sees when it comes.

### Way 2. The enemy answers: Stance and Answer

*Beside its card the enemy shows a Stance, which says what it will do, once, if you do a certain thing.* So an enemy with one card a round takes part in all of yours, and never more than once.

The Usher shows A Correction (9 damage) and stands in Manners: after the third card you play, you lose up to 10 Guard. You hold Strike 7, Lunge 9, Parry 9, Guard 7, and Brace 4.

| You play | Dealt | Lost |
|---|---|---|
| Parry, Strike, Lunge | 16 | 9 |
| Strike, Lunge, Brace, Parry | 16 | 0 |

The Brace is thrown to him on purpose. *Cost:* one more card on the enemy’s side, always visible. For that reason no enemy with a Stance plays 2 cards a round.

### Way 3. Attack as defence: Falters

*An attack that Falters 11 deals half its damage if the enemy has lost 11 Health this round.* Today only a Wind-up can be answered with an attack. This puts the same question on this round’s great attacks.

The Thresher shows Full Swing: 17 damage, Falters 11. Block with Guard, Parry, and a Strike: 7 dealt, 1 lost. Attack with Strike and Strike, then Parry: 14 dealt, the 17 becomes 8, nothing lost. But if the enemy has 5 Guard, the two Strikes take only 9, and the full 17 comes in. *Cost:* the lowest of the five. One number, and the preview shows the halved attack as soon as it is halved.

### Way 4. The enemy’s cards stay: Stays

*A card that Stays comes back every round until you do what it names.* This is how one card a round fills a table. The way out is not always “deal damage”: play 3 attack cards in one round, or 2 guard cards.

Round 2 against the Siege-Wright. The Ram deals 6 now and 2 more each round, and falls to 3 attack cards in one round. Beside it, The Mallet: 13 damage, Falters 9.

| You play | Dealt | Lost now | Next round |
|---|---|---|---|
| Guard, Parry, Strike | 7 | 3 | The Ram deals 8, then 10, then 12 |
| Strike, Strike, Lunge | 23 | 6 | The Ram is gone |

*Cost:* at most 1 such card for each enemy, or the table fills up with homework.

### Way 5. Every round is won or lost: the Upper Hand

*The side that took more Health from the other last round has the Upper Hand this round.* One mark, passed to and fro.

Round 3 against the Usher: 9 Guard and 5 damage. If you spend the round on drawing cards and lose 5, the enemy has the Upper Hand, and A Correction in round 4 deals 14 in place of 9: those 5 Health cost you 10. If you win the round, 16 dealt into 9 Guard, he is still at 9, but takes the Stance Manners. *Danger:* whoever wins keeps winning. So the enemy’s answer to losing is a rule of its own: he becomes more careful, not weaker. *Cost:* one mark, and one more thing to remember between rounds. This is the way I would add last.

### How to use them

- An ordinary enemy carries 1 or 2 of these words, a strong one 2, a boss 3.
- The better answer must be possible with a starting deck.
- The gap between the good and the bad answer should be at least a third of the card. Smaller gaps are only small print. My first Billman pulled 6 Guard, and a player could ignore him. Now it is 12.
- What was made for a player and means nothing to an enemy: drawing, Effort, a cost, Held. Its own forms are: a Wind-up for “later”, a Stance for “if”, a card that Stays for “for the rest of the fight”, an Ally or a Ground for “beside you”.

---

## 2. Kinds of cards

Today a card is an attack, a guard, a trick, a curse, or a companion. I propose three new types and one line that any card can carry.

| Kind | The rule | On the enemy’s side | On the screen | Why it is no clutter |
|---|---|---|---|---|
| **Spell** | It costs little or no Effort, and you pay by burning other cards of your hand, which are set aside until the fight ends. The Health it takes ignores Guard, Armour, and Allies, and grows with Wits. | The Page-Eater’s Spells take small, fixed amounts of Health past Guard, and set your cards aside. | You choose the card to burn, and it blackens and drops off the hand. A small count of burned cards beside the draw pile. | No new number. The price is something you already hold. |
| **Ally** | An Ally stands beside you with its own Health and does one thing each round before the enemy acts. Damage that your Guard does not stop hits the Ally before you. | The Drover’s dog stands in front of him: attacks hit the dog first, a Spell or Hex does not. | One small figure in front of you, with Health and its line. | Only 1 at a time, on each side. A new one replaces the old one. |
| **Ground** | A Ground card stays on the field, and its rule holds for both sides. Only 1 lies at a time, so a new one replaces it, whoever lays it. | The Bramble-Wife lays hers again whenever it is gone. The Sow begins the fight on hers. | One card flat between the two, its picture faint across the floor. | One place on the field, never two. |
| **Stance** (a line, not a type) | The last card you play in a round is your Stance, and its Stance effect happens before the enemy acts. The Stance lines of the cards before it do nothing. | The enemy’s Stance carries an Answer, see Way 2. | The last card played stays in front of you, its Stance line lit. | Nothing lies on the table that was not just played. |

Two of the designer’s wishes need no new kind. **Curses** exist and are a school. **Enchantments for one side** exist as “for the rest of the fight” cards; what they lack is a face, so I would show them in a row above your Health and otherwise leave them.

**Ground and the law of the place.** The land already has a law. Ground is the same idea on the scale of a fight, so the two must not say the same thing. One does: *The North Ring* (the first card each side plays happens twice) is nearly the law of the Sunk Abbey. *The Slow Rot* is a cousin of the rising water in the Salt Marsh, but takes Health only from the side that has more. The North Ring needs another rule, or the designer’s word that a card may bring that law elsewhere.

**Should The Company become the ally school? No.** I read all 20 cards. Its Companion cards come out of the hand, do one thing, and are back in the discard pile, and its question is “do I play the companion first?” (Order). With Health and a place on the field, that question disappears, and the cards of every follower on the sheet would have to change as well. The ally school asks something else: do I spend Guard on him, or does he fall for me? So the Allies are the dead, who are cheap, patient, and meant to be used up. A single card could join the two later, for example a Sergeant who counts an Ally as a Companion.

---

## 3. Schools

### The four that are worked out

| | The Fencing Loft | The Burnt Page (magic) | The Old Ground (nature) | The Grave Levy (allies) |
|---|---|---|---|---|
| **Its word** | *Stance*: the last card of the round has a second effect. | *Burn*: a Spell is paid for with other cards of your hand. | *Ground*: one rule on the field for both sides. | *Ally*: someone with Health of his own stands beside you. |
| **A turn** | You count backwards from the card you want to end on. | You look at five cards and decide which two will not come back. | You lay Ground Mist, throw a weak attack into it, and strike with the second. | You send him in, hold him up one round more, and throw him at the enemy when he is nearly gone. |
| **The question no other school asks** | Which card comes last? | Which card can I do without, and how long will this fight last? | Does this rule cost me less than him, and when do I tear it up? | Do I spend Guard on him, or does he fall for me? |
| **With** | A Thousand Cuts, The Wall | The Red Ledger (Wounds burn), The Evil Eye | The Headsman’s Trade, The Wall | The Evil Eye, The Terror |
| **Weak against** | Cards that Cut in, and a limit of cards | Long fights | Enemies with their own Ground, many small attacks | Several attacks a round, Hex |
| **Grows with** | Finesse | Wits | Will | Presence |
| **The engine needs** | very little | little, and a choice for the player | a place on the field and seven rules | the most |

Legendary cards that change how you play: *Grimbald’s Two Guards* (the last two Stances count), *Three Winters’ Reading* (cards in place of missing Effort), *The Barley at Bittermill* (your Ground no longer holds for you), *The Tithe Barn* (three Allies).

### Six that lost

| Idea | Its rule | Why it lost |
|---|---|---|
| The Sapper | *Laid 8*: the effect comes next round, unless you lose 8 Health first. | The best of the six, and the mirror of Spoil. But a Stance and a held Ground already ask you to plan a round ahead. First in line if a fifth school is wanted. |
| The Debtor | *Owed 6*: lose 6 Health at the end of next round, unless Guard stops it. | A good price, but it feels like The Red Ledger with a delay. Better as the drawback of a few cards. |
| The Hermit | *Bare*: happens if your draw pile is empty. | It rewards counting, and punishes every card you are offered, which works against a game of finding cards. |
| Turnabout | Happens if the card before was of another type. | True too often to be a decision. What was good in it went into the Loft. |
| The Gravedigger | Take cards back from the discard pile. | Common in the genre, and it needs a window to choose from in every turn. |
| The Gaoler | *Shackled*: an enemy card costs the enemy something. | The enemy has one card a round. Taking it away is the opposite of a duel. |

---

## 4. What enemies can do that is new

| Mechanic | The answer it opens | Verdict |
|---|---|---|
| **Falters** | Attack as defence | **In.** The best return for the least work. |
| **Stays** | Take a poor round early to avoid a worse one later | **In.** Half of it is in the engine. |
| **Answer** | Play the card you can spare first, or stop one short | **In.** The strongest measured effect, on the Usher and Wulfrun. The Billman, who has only this and one card a round, shows none. |
| **Cuts in** | Decide what must stand before the second card | **In.** It only works if the early card also changes something (your Guard, his Guard). My first version only dealt damage, and “Guard first” answered every one. |
| **Upper Hand** | Win the round by 1 | **In, last.** |
| Seized: the enemy takes a card of yours and holds it until you take 10 Health in one round | Fight for your own card | Out. A good boss trick for one enemy. As a rule it punishes a deck with one great card. |
| Decree: a rule announced one round ahead for the whole next round | Prepare this round | Out. The laws of places, Ground, and Stance do this already. |
| Props: a boss’s card falls away if you have dealt with a site near his seat | Choose your road | Out for now, though it is the only one that uses the map. It needs work in the run and not in the fight, and it easily becomes a list of errands. I would try it on one boss. |

The twelve enemies:

| Enemy | Mechanics | Lands |
|---|---|---|
| The Thresher | Falters, Upper Hand | battlefield, heath, old road |
| The Drover and His Dog | Ally, Cuts in, Falters | old road, heath, market town |
| The Billman | Answer | garrison, battlefield |
| The Quay Brawler | Cuts in, Upper Hand | market town, ferry |
| The Charcoal-Burner | Stays | heath, mine |
| The Usher of the Loft, strong | Answer, Upper Hand | market town, garrison |
| The Bramble-Wife, strong | Ground, Stays, Falters | standing stones, heath |
| The Siege-Wright, strong | Stays, Falters | garrison, mine, battlefield |
| The Page-Eater, strong | Cuts in, Spells, Falters | catacomb, pilgrim road |
| Thorgar of the Long Keel, boss | Cuts in, Upper Hand, Falters | ice road, ferry |
| Wulfrun of the Low Gate, boss | Answer, Stays, Falters | garrison |
| The Sow of Hazel Chase, boss | Ground, Falters, Stays | heath, standing stones |

---

## 5. What the duels showed, and what they do not show

I corrected the cards and enemies on one set of fights. The figures below come from two fresh sets (`--seed ash`, `--seed birch`), after the last correction.

- **Three new schools are as strong as the best old ones, the fourth is not.** Decks of 10 plain cards and 8 cards of one school, level 4, six enemies, 384 fights each. Health kept: Grave Levy 78, Burnt Page 78, Fencing Loft 77, Old Ground 66. The thirteen old schools run from 55 (blood) to 79 (oath). I would raise nothing in the first three. The Old Ground sits with quick, nerve, and fear.
- **Corrected on the way.** Every Ally lost Health or strength, because two copies added 11 to 15 points to a deck, against at most about 10 for an old Common card. Some still add about 10. Briars and The Slow Rot gained some Guard. Strike It Out burns 1 card and not 2. Thorgar was far too hard and lost Health, damage, and healing.
- **Most enemies are inside the bands of `foes.js`.** Four are not. The Drover (levels 0 and 4) and the Billman (level 4) cost 1 to 5 points more than they should. The Brawler dies a little too fast at level 8. The Bramble-Wife costs too much at level 0, because the bot’s first deck is all cheap attacks and pays her hedge for each. I left her there.
- **The new enemies do not yet reward careful play more than the old ones do.** Ordinary 1 (old: 2), strong 8 (old: 6 to 7), bosses 8 to 11 (old: 10). Two carry nearly all of it: the Usher (24) and Wulfrun (28). The Billman (−4) and Thorgar (−5) punish the bot that thinks one round ahead. What is better is the pace: careful play ends an ordinary fight 1 round sooner, against 0.3 today.
- **What follows from that.** The words alone do not make an enemy deep. The Usher and Wulfrun change their Stance by a rule you can read, and their cards and Stances pull against each other. Men-at-Arms, an ordinary enemy of today, reach 18 inside the same band, so a small budget of Health is no excuse. I would build the Usher first and rework the Billman and Thorgar after him.
- The bots look one round ahead, never use Nerve, and do not enjoy anything. Whether it is fun, only a person can say.

## 6. What the engine needs, smallest first

`engine-next.js` holds all of it as one block that wraps the functions of `fight.js`. It is a trial, and in two places it decides for the player where the game would have to ask.

1. **Falters, Upper Hand:** a line each, and a line in the preview.
2. **Stance, more ways out for Stays, the damage of a Spell:** a field and a few lines each.
3. **Burn:** the choice in the hand exists for discarding. It must come before the card is paid for.
4. **Cuts in, Answer:** run a card in the middle of the round, and show it there. The generated sentences about an enemy’s rule need the Stance as well.
5. **Ground:** a place on the field, a saved state, seven rules that every number on every card must count.
6. **Ally:** a figure, Health, a place in the path of every attack, for both sides, and pictures.
7. **The two mythics:** things the run must remember between fights.
