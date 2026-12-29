# The duel, the kinds of cards, and five new schools

A design paper. Nothing here is in the game. The cards are in `cards-next.js`, the enemies in `foes-next.js`, and `check-next.js` checks both and plays them against each other in a trial copy of the engine (`engine-next.js`). The short version is `PITCH.md`.

**What changed in this version.** The designer answered the seven questions of the first version and asked for a true nature school.

| The designer’s decision | What it changed here | Where |
|---|---|---|
| From the second stage on, an ordinary enemy has 2 cards that depend on what you do | A second card for the 9 ordinary enemies of stage 2 that exist today: 3 needed one, 2 can have one, 4 need nothing | Section 4 |
| Stance, Falters, and Stays are built first | Nothing here. Another job builds them as a playtest. | Section 6 |
| Ally is a general kind of card | The rule of the word, the first beast Ally, and a list of what could become one | Section 2 |
| One Ally at a time, and one rare card that allows two | Room for One More, and a new rule for The Tithe Barn | Section 2 |
| The North Ring gets a new rule | Each side can take at most 10 Health from the other side in a round | Section 2 |
| Burning stays the price of magic, and a few of the strongest Spells cost something that lasts | Strike It Out and What the Fire Kept, and the Burden The Fire’s Share | Section 2 |
| The Company stays as it is | Nothing | Section 2 |
| A true nature school | The Hungry Gap: 20 cards, a starting character, 4 enemies, 2 trophies, 1 Burden, and a sixth word for enemies | Sections 3 and 4 |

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

It is a tendency and not a law (correlation 0.41), and I chose which wordings count. But it says where to go: **one such card is hardly enough, two change the fight.** The designer has made that the rule for every ordinary enemy from the second stage on.

**The rule I would write over every new enemy card: it asks one question about the round you are about to play, you can read the question on the card, and both answers cost something.** The six ways below do that. Each works for both sides.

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

The Thresher shows Full Swing: 17 damage, Falters 11. Block with Guard, Parry, and a Strike: 7 dealt, 1 lost. Attack with Strike and Strike, then Parry: 14 dealt, the 17 becomes 8, nothing lost. But if the enemy has 5 Guard, the two Strikes take only 9, and the full 17 comes in. *Cost:* the lowest of the six. One number, and the preview shows the halved attack as soon as it is halved.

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

### Way 6. An attack that wants to get through: Hunger and Fed

*Hunger is a number on a side. The first attack that side makes in a round deals 2 more for each Hunger, each card that gives it Guard gives 1 less for each, and a side that has Hunger gains 1 more when the round ends. A Fed line on an attack happens only if that attack takes Health.* It is the rule of the nature school, and the beasts play by the same rule. Only beasts and starving things have it.

The She-Wolf of Whin Down begins with 2 Hunger. Goes for the Throat deals 7. If it takes Health, she loses all Hunger and heals 1 for each. If it takes none, she gains 2 more. Round 1, it comes at 7 + 4 = 11.

| You | Round 1 | Round 2, Drags You Down (5) | Round 3, Goes for the Throat |
|---|---|---|---|
| Block it whole (11 Guard) | Nothing lost. Her Hunger goes to 5. | 5 + 10 = 15, and her Hunger goes to 7 | 7 + 14 = 21 |
| Let 3 through (8 Guard) | 3 lost. She heals 2, and her Hunger is 0. | 5, and her Hunger goes to 2 | 7 + 4 = 11 |

So a few Health now buy two light rounds, and she heals for them. The other side of it: a starved beast gains almost no Guard, and a short fight is over before the Hunger has grown. *Cost:* one number on each side, and the preview of every attack and guard card must show the changed figure. No new place on the field. *Danger:* a number that only rises is a clock and not a question. So every beast but the weakest has a card that ends its own Hunger.

### How to use them

- An enemy of the very start of a run may carry 1 of these words, or none. **From the second stage on, an ordinary enemy carries 2 cards that depend on what you do.** A strong one carries 2 words, a boss 3.
- The better answer must be possible with a starting deck.
- The gap between the good and the bad answer should be at least a third of the card. Smaller gaps are only small print. My first Billman pulled 6 Guard, and a player could ignore him. Now it is 12.
- What was made for a player and means nothing to an enemy: drawing, Effort, a cost, Held. Its own forms are: a Wind-up for “later”, a Stance for “if”, a card that Stays for “for the rest of the fight”, an Ally or a Ground for “beside you”.

---

## 2. Kinds of cards

Today a card is an attack, a guard, a trick, a curse, or a companion. I propose three new types and two lines that a card can carry.

| Kind | The rule | On the enemy’s side | On the screen | Why it is no clutter |
|---|---|---|---|---|
| **Spell** | It costs little or no Effort, and you pay by burning other cards of your hand, which are set aside until the fight ends. The Health it takes ignores Guard, Armour, and Allies, and grows with Wits. | The Page-Eater’s Spells take small, fixed amounts of Health past Guard, and set your cards aside. | You choose the card to burn, and it blackens and drops off the hand. A small count of burned cards beside the draw pile. | No new number. The price is something you already hold. |
| **Ally** | An Ally stands beside you with its own Health and does one thing each round before the enemy acts. Damage that your Guard does not stop hits the Ally before you. An Ally can be one of the dead, a beast, or a hired man. | The Drover’s dog stands in front of him: attacks hit the dog first, a Spell or Hex does not. | One small figure in front of you, with Health and its line. | Only 1 at a time, on each side. A new one replaces the old one. One rare card allows 2. |
| **Ground** | A Ground card stays on the field, and its rule holds for both sides. Only 1 lies at a time, so a new one replaces it, whoever lays it. | The Bramble-Wife lays hers again whenever it is gone. The Sow begins the fight on hers. | One card flat between the two, its picture faint across the floor. | One place on the field, never two. |
| **Stance** (a line, not a type) | The last card you play in a round is your Stance, and its Stance effect happens before the enemy acts. The Stance lines of the cards before it do nothing. | The enemy’s Stance carries an Answer, see Way 2. | The last card played stays in front of you, its Stance line lit. | Nothing lies on the table that was not just played. |
| **Fed** (a line, not a type) | A Fed line stands on an attack card. It happens once, right after the attack, if that attack took Health from the other side. An attack that Guard stops whole feeds nobody. | The beasts have Fed lines, see Way 6. | The line is dim until the attack has taken Health. Hunger is one number beside your Health. | One number. Nothing lies on the field. |

Two of the designer’s wishes need no new kind. **Curses** exist and are a school. **Enchantments for one side** exist as “for the rest of the fight” cards. What they lack is a face, so I would show them in a row above your Health and otherwise leave them.

### Ally is a general kind

An Ally is someone, or something, that stands beside you with Health of its own. The dead are the Allies of The Grave Levy, because they are cheap, patient, and meant to be used up. Other schools and other characters can have theirs.

- **One Ally at a time.** A new one replaces the old one.
- **One rare card allows two.** *Room for One More* (The Grave Levy, rare, 1 Effort, 0 when upgraded): Once in a fight. For the rest of the fight, you can have 2 Allies. Take an Ally card from your draw pile into your hand. With 2 Allies, damage hits the one that came first.
- **The Tithe Barn changed.** It allowed 3 Allies. Now: Once in a fight. For the rest of the fight, an Ally of yours that falls comes back with 7 Health when the next round begins. That was the rule of the rare card Nobody Stays Down, with 5 Health, which made way for Room for One More. So the legendary card answers the school’s question (he may fall) and does not fill the field.
- **The first beast Ally** is a trophy in this proposal. *Her Whelp* (from the She-Wolf of Whin Down, rare, 1 Effort): Ally with 6 Health. Each round: deal 2, and 1 more for each Hunger you have (up to 6 more).

What could become an Ally later:

| What exists | What it is today | As an Ally | My view |
|---|---|---|---|
| The Hound, the Huntsman’s own card | A Companion card: deal 5 and gain 5 Guard | A beast with about 6 Health that deals 4 each round and takes the first bite | The first to change, once Allies are built. A hound that can be hurt is a better card than one that cannot. |
| The Drover’s dog (an enemy Ally in this proposal) | It stands in front of the Drover | A trophy for the player | Easy, and the player has just seen how it works. |
| Hired Blade, Hired Spear, Levy Spearmen, Crossbowman | Companion cards that deal damage once | Hired men who stand for a few rounds and want their pay | Later, and as new cards. The Company stays as it is, so these cards keep their rule. |
| The Ox, The Squire, The Fool, and the other followers of the sheet | Companion cards tied to a follower | A follower who stands in the fight and can be hurt | Not now. A follower who can fall in a fight is a rule of the run, not of a card. |
| His Ram, The One Who Walks Behind | Allies in this proposal already | | No change. |

### Ground and the law of the place

The land already has a law. Ground is the same idea on the scale of a fight, so the two must not say the same thing. One did: The North Ring let the first card of each side happen twice, which is nearly the law of the Sunk Abbey.

**The North Ring, new rule:** *Ground: each side can take at most 10 Health from the other side in a round.* It is a legendary Ground that costs 0. Why this rule:

- It is a rule for both sides that hurts one of them more. It takes the top off Full Swing or a boss’s great attack. Against many small attacks it does nothing.
- It turns round on you. Your own great blow is capped as well, so you lay it to live through a heavy enemy and tear it up in the round you want to finish. That is the question of the school: when do I tear it up?
- It gives the weak schools of today a place to fight. A deck of small attacks, Hex, or Bleed hardly notices the limit.

In the trial, every Health a side loses in the round counts toward the 10, also what it pays itself. The game should decide that, see the open questions. *The Slow Rot* stays a cousin of the rising water in the Salt Marsh, but takes Health only from the side that has more.

### A price that lasts beyond the fight

Burning stays the price of every Spell. Three of the strongest also cost something that stays.

| Spell | Rule | What stays |
|---|---|---|
| **Strike It Out** (rare, 1 Effort, 0 when upgraded) | Burn 1. Nothing that the enemy shows this round happens, and the enemy loses all Guard. | The Fire’s Share is added to your deck for the rest of the run. |
| **What the Fire Kept** (legendary, 1 Effort) | Take every card you have burned in this fight back into your hand. Gain 2 Effort. | The Fire’s Share is added to your deck for the rest of the run. |
| **The Book That Is Fed** (mythic, unchanged) | Burn 1. The enemy loses 12 Health, and 2 more for each card this book has eaten in the run. | The burned card leaves your deck for the rest of the run. |

Both changed Spells were made stronger for it. Strike It Out stopped only the largest attack before. What the Fire Kept took back the last 4 burned cards, once in a fight.

**The two new Burdens.** Neither has an upside.

- **The Fire’s Share.** *Cannot be played. Cannot be burned. When you draw this card, 1 other card in your hand is set aside until the fight ends, at random. A Burden is never set aside this way.* It is a harder cousin of Doubt, which only discards. A Spell cannot burn it, so the school that takes it cannot feed it to its own fire. In the test, 1 copy costs a deck of Spells 5 to 8 points of Health in 100 in every later fight, and 2 copies 16 to 18. Doubt costs a plain deck 6 to 7.
- **A Lean Year**, from *Eat the Seed Corn* of the nature school (rare, 0 Effort: gain 2 Effort and draw 1 card). *Cannot be played. If this card is in your hand when the round ends and no Fed line of yours has happened this round, lose 2 Health.* It has no upside, but it has an answer: eat in that round. In the test, 1 copy costs a deck of the nature school 3 to 5 points and a plain deck 11.

**Who makes use of Burdens, and who counters them.** The designer asked for both.

| | In the game today | New in this proposal |
|---|---|---|
| **Makes use of them** | Spite (The Evil Eye) and Wear It Openly (The Terror) grow with each Burden in your hand. Old Scars, Pick the Scab, and Reckoning (The Red Ledger) and Martyr’s Share (The Penitent) grow with Wounds. | Every Spell: a Burden is the card you can best do without, so a deck of Spells burns its Burdens first. Cautery heals 3 if the burned card is a Burden. The Book That Is Fed eats a Burden for good. |
| **Counters them** | Cauterise, Use the Pain, and Share the Wound set a Wound aside. Lay On Hands and Clean Linen remove one. The Barber-Surgeon, The Sin-Eater’s Bread. | Lick the Wound (the nature school): gain 8 Guard, and if you have a Wound in your hand, heal 3 Health and the Wound is set aside. A Fed line answers A Lean Year. |
| **Cannot be used or countered** | | The Fire’s Share cannot be burned. That is on purpose: one Burden should be nothing but a price. |

**Should The Company become the ally school? No, and the designer agrees.** Its Companion cards come out of the hand, do one thing, and are back in the discard pile, and its question is “do I play the companion first?” (Order). With Health and a place on the field, that question disappears, and the cards of every follower on the sheet would have to change as well. An Ally asks something else: do I spend Guard on him, or does he fall for me? A single card could join the two later, for example a Sergeant who counts an Ally as a Companion.

---

## 3. Schools

### The five that are worked out

| | The Fencing Loft | The Burnt Page (magic) | The Old Ground (places) | The Grave Levy (allies) | The Hungry Gap (nature) |
|---|---|---|---|---|---|
| **Its word** | *Stance*: the last card of the round has a second effect. | *Burn*: a Spell is paid for with other cards of your hand. | *Ground*: one rule on the field for both sides. | *Ally*: someone with Health of his own stands beside you. | *Hunger* and *Fed*: a number on you that sharpens and thins, and attacks that end it if they take Health. |
| **A turn** | You count backwards from the card you want to end on. | You look at five cards and decide which two will not come back. | You lay Ground Mist, throw a weak attack into it, and strike with the second. | You send him in, hold him up one round more, and throw him at the enemy when he is nearly gone. | You guard thin and go hungry for two rounds, then put your heaviest attack first and eat. |
| **The question no other school asks** | Which card comes last? | Which card can I do without, and how long will this fight last? | Does this rule cost me less than him, and when do I tear it up? | Do I spend Guard on him, or does he fall for me? | Do I eat now, or starve one more round for a larger meal? |
| **With** | A Thousand Cuts, The Wall | The Red Ledger (Wounds burn), The Evil Eye | The Headsman’s Trade, The Wall | The Evil Eye, The Terror | The Headsman’s Trade, The Terror |
| **Weak against** | Cards that Cut in, and a limit of cards | Long fights | Enemies with their own Ground, many small attacks | Several attacks a round, Hex | Much Guard or Armour, several attacks a round, Hex |
| **Grows with** | Finesse | Wits | Will | Presence | Might |
| **The engine needs** | very little | little, and a choice for the player | a place on the field and seven rules | the most | little: one number on each side |

Legendary cards that change how you play: *Grimbald’s Two Guards* (the last two Stances count), *Three Winters’ Reading* (cards in place of missing Effort), *The Barley at Bittermill* (your Ground no longer holds for you), *The Tithe Barn* (your Allies get up again), *Wolfbourne Winter* (your Hunger thins the enemy’s Guard, and no longer yours).

The Old Ground was called the nature school in the first version. It is the school of places and of the rule that lies on them. The Hungry Gap is the nature school: weather, beasts, and what an empty belly does to a man.

### The nature school: three mechanics, and the one I chose

Each of the three is a decision in every round, and none is in the game or in the first version.

**1. Hunger and Fed (recommended).** Hunger is a number on you. Your first attack each round deals 2 more for each Hunger, each card that gives you Guard gives 1 less for each, and it rises by 1 at the end of every round. An attack with a Fed line ends it, if that attack takes Health: most Fed lines turn all your Hunger into Guard, Health, or cards. Each round you decide whether to eat now or to starve another round for more, and which attack goes first.

**2. Fallow.** A card with a Fallow line is stronger next round for each Effort you leave unspent this round. A field that rests bears more. Each round you decide how much to leave. *Why not:* it pays you for doing less, in a game whose pleasure is playing cards. It stands close to Cold Nerve, which also rewards holding back. And a round in which you play 1 card is dull, however good the next one is.

**3. The turning sky.** A dial with four weathers (still, wind, rain, frost) turns one step every round, for both sides, and each card has a line for one weather. Some cards turn the dial on or back. Each round you decide whether to play a card in the wrong weather or hold it. *Why not:* it is a rule on the field for both sides, which is what Ground is, and the land has its law besides. It asks you to learn a wheel by heart. It is the easiest of the three to make pretty and the hardest to make felt.

A fourth, a seedbed where cards lie face down and ripen, fell out early: it is a row of things on the field, like Allies, and it is the Sapper’s Laid again.

**Why Hunger.**

- It is physical and needs nothing on the field. A man who has not eaten hits harder first and holds his shield worse. Nothing glows.
- It is the same rule for a man and for a beast. So the enemies of the wild use the player’s own school against him, and the player can read them at once.
- It makes the enemy’s Guard matter in a new way. An attack that Guard stops whole feeds nobody. So a wall that only delays other decks starves this one.
- It makes the order of a round matter without the word Stance. The first attack carries all the Hunger. A guard card before the meal is thin, the same card after the meal is whole.
- It is unlike its three neighbours in the hand. **Hex** and **Bleed** sit on the enemy and work while you wait, so their decks stack and stall. Hunger sits on you, helps and harms at once, and only your own attack ends it. **Ground** is a rule you lay and both live under. Hunger lies nowhere, belongs to one side, and moves every round by itself.

**A turn.** You have 3 Hunger and 3 Effort. The enemy shows 14 damage and has 5 Guard. You hold A Mouthful (deal 8, Fed: lose all your Hunger and gain 3 Guard for each), Go Without (gain 9 Guard, then gain 1 Hunger), Strike 7, and Guard 7.

| You play, in this order | Dealt | Lost | Your Hunger next round |
|---|---|---|---|
| A Mouthful, Go Without, Strike | 9 + 7 = 16 | 0, behind 18 Guard | 2 |
| Go Without, A Mouthful, Strike | 11 + 7 = 18 | 0, behind 18 Guard | 0 |
| Go Without, Guard, Strike | 10 | 5, behind 9 Guard | 5 |

The first two lines are the same three cards. The third line starves on: it costs 5 Health now, and next round the first attack deals 10 more and A Mouthful would be worth 15 Guard.

### The Hungry Gap, card by card

The hungry gap is the weeks in late spring when last year’s store is eaten and nothing new is ripe. 20 cards: 8 common, 6 uncommon, 4 rare, 2 legendary. The upgraded forms are in `cards-next.js`.

| Card | Rarity, type, Effort | Rule |
|---|---|---|
| A Mouthful | common attack, 1 | Deal 8. Fed: lose all your Hunger and gain 3 Guard for each Hunger lost. |
| Go Without | common guard, 1 | Gain 9 Guard. Then gain 1 Hunger. |
| Lean and Quick | common attack, 0 | Gain 1 Hunger. Deal 3. |
| Snap | common attack, 0 | Deal 4. Fed: draw 1 card. |
| Scraps | common attack, 0 | Deal 3. Fed: lose up to 2 Hunger and gain 3 Guard for each Hunger lost. |
| Winter Coat | common guard, 1 | Gain 8 Guard. Hunger does not lessen this Guard. |
| Break Cover | common attack, 2 | The enemy loses up to 8 Guard. Deal 16. Fed: draw 1 card. |
| Empty Since Morning | common trick, 0 | Gain 2 Hunger. Draw 1 card. |
| Carrion | uncommon trick, 0 | Draw 1 card. Lose up to 2 Hunger, and draw 1 more card for each Hunger lost. |
| Marrow | uncommon attack, 1 | Deal 8. Fed: lose all your Hunger and heal 1 Health for each Hunger lost (up to 4). |
| A Taste of It | uncommon attack, 1 | Deal 5, 2 times. Fed: gain 1 Hunger and draw 1 card. |
| Lick the Wound | uncommon guard, 1 | Gain 8 Guard. If you have a Wound in your hand, heal 3 Health, and the Wound is set aside until the fight ends. |
| Bare Teeth | uncommon curse, 1 | The enemy gains 4 Fear, and 2 more for each Hunger you have (up to 8 more). The enemy deals 4 less damage this round. |
| Stand Over the Kill | uncommon guard, 1 | Gain 8 Guard. If a Fed line of yours has happened this round, gain 14 instead. |
| Gorge | rare attack, 2 | Deal 18, and 3 more for each Hunger you have (up to 15 more). Fed: lose all your Hunger. |
| Meat in the Belly | rare trick, 0 | Once in a fight. Draw 1 card. For the rest of the fight, the first time each round that a Fed line makes you lose Hunger, gain 1 Effort. |
| Nothing Left to Take | rare guard, 1 | Gain 6 Guard, and 3 more for each Hunger you have (up to 15 more). Hunger does not lessen this Guard. |
| Eat the Seed Corn | rare trick, 0 | Gain 2 Effort and draw 1 card. A Lean Year is added to your deck for the rest of the run. |
| Wolfbourne Winter | legendary trick, 1 | Once in a fight. For the rest of the fight, your Hunger does not lessen the Guard you gain. It lessens the Guard that the enemy gains from cards. |
| Edmer’s Deer | legendary attack, 2 | Deal 22. Fed: lose all your Hunger. For each Hunger lost, gain 4 Guard and heal 1 Health. |

How the cards divide the work. Four make you hungry (Go Without, Lean and Quick, Empty Since Morning, A Taste of It), and so does time. Six eat (A Mouthful, Scraps, Marrow, Gorge, Edmer’s Deer, and Carrion, which eats without an attack and is the way out when the enemy’s Guard starves you). Three pay you for staying hungry (Bare Teeth, Nothing Left to Take, Gorge), and Winter Coat is the guard card that Hunger cannot thin. Two rare cards pull apart: Meat in the Belly wants a small meal every round, Gorge wants one great one. Every card does something with 0 Hunger, so each is decent alone.

**The starting character: The Wolf’s-Head.** *Edmer missed one deer. Now any man may kill him like a wolf.* An outlaw of Hazel Chase. 24 Health, 3 coin, Might 4. Schools: The Hungry Gap and The Headsman’s Trade. He begins with 4 Strikes, 3 Guards, Go Without, Hew, and his own card *What the Snare Caught* (attack, 1 Effort): Deal 6. Fed: lose all your Hunger and gain 3 Guard for each Hunger lost. If you lost no Hunger, draw 1 card. Weak against much Guard or Armour, several attacks a round while he is hungry, and Hex.

### Nine that lost

| Idea | Its rule | Why it lost |
|---|---|---|
| The Sapper | *Laid 8*: the effect comes next round, unless you lose 8 Health first. | The best of the first six, and the mirror of Spoil. But a Stance and a held Ground already ask you to plan a round ahead. First in line if a sixth school is wanted. |
| The Debtor | *Owed 6*: lose 6 Health at the end of next round, unless Guard stops it. | A good price, but it feels like The Red Ledger with a delay. Better as the drawback of a few cards. |
| The Hermit | *Bare*: happens if your draw pile is empty. | It rewards counting, and punishes every card you are offered, which works against a game of finding cards. |
| Turnabout | Happens if the card before was of another type. | True too often to be a decision. What was good in it went into the Loft. |
| The Gravedigger | Take cards back from the discard pile. | Common in the genre, and it needs a window to choose from in every turn. |
| The Gaoler | *Shackled*: an enemy card costs the enemy something. | The enemy has one card a round. Taking it away is the opposite of a duel. |
| Fallow (nature) | Stronger next round for each Effort left unspent. | It pays you for doing less, and stands close to Cold Nerve. |
| The turning sky (nature) | A dial of four weathers turns every round, and each card has its weather. | A rule on the field for both sides is Ground, and it asks you to learn a wheel. |
| The seedbed (nature) | Cards lie face down on the field and ripen. | A row of things on the field, and the Sapper’s Laid again. |

---

## 4. What enemies can do that is new

| Mechanic | The answer it opens | Verdict |
|---|---|---|
| **Falters** | Attack as defence | **In.** The best return for the least work. |
| **Stays** | Take a poor round early to avoid a worse one later | **In.** Half of it is in the engine. |
| **Answer** | Play the card you can spare first, or stop one short | **In.** The strongest measured effect, on the Usher and Wulfrun. The Billman, who has only this and one card a round, shows none. |
| **Cuts in** | Decide what must stand before the second card | **In.** It only works if the early card also changes something (your Guard, his Guard). My first version only dealt damage, and “Guard first” answered every one. |
| **Upper Hand** | Win the round by 1 | **In, last.** |
| **Hunger and Fed** | Block the attack whole and face a hungrier beast, or let a little through and feed it | **In, for beasts only.** It comes with the nature school at no extra cost. It works on the She-Wolf. On the dogs it is only a clock. |
| Seized: the enemy takes a card of yours and holds it until you take 10 Health in one round | Fight for your own card | Out. A good boss trick for one enemy. As a rule it punishes a deck with one great card. |
| Decree: a rule announced one round ahead for the whole next round | Prepare this round | Out. The laws of places, Ground, and Stance do this already. |
| Props: a boss’s card falls away if you have dealt with a site near his seat | Choose your road | Out for now, though it is the only one that uses the map. It needs work in the run and not in the fight, and it easily becomes a list of errands. I would try it on one boss. |

The sixteen enemies:

| Enemy | Mechanics | Lands |
|---|---|---|
| The Thresher | Falters, Upper Hand | battlefield, heath, old road |
| The Drover and His Dog | Ally, Cuts in, Falters | old road, heath, market town |
| The Billman | Answer | garrison, battlefield |
| The Quay Brawler | Cuts in, Upper Hand | market town, ferry |
| The Charcoal-Burner | Stays | heath, mine |
| **The Masterless Dogs** | Hunger and Fed | heath, old road, battlefield |
| **The Bear That Slipped Its Chain**, stage 2 | Hunger and Fed, Falters | old road, heath, market town |
| The Usher of the Loft, strong | Answer, Upper Hand | market town, garrison |
| The Bramble-Wife, strong | Ground, Stays, Falters | standing stones, heath |
| The Siege-Wright, strong | Stays, Falters | garrison, mine, battlefield |
| The Page-Eater, strong | Cuts in, Spells, Falters | catacomb, pilgrim road |
| **The She-Wolf of Whin Down**, strong | Hunger and Fed, Upper Hand | heath, ice road, standing stones |
| **The Murrain Herd**, strong | Stays, Falters, and the answer to Fed | heath, old road, battlefield |
| Thorgar of the Long Keel, boss | Cuts in, Upper Hand, Falters | ice road, ferry |
| Wulfrun of the Low Gate, boss | Answer, Stays, Falters | garrison |
| The Sow of Hazel Chase, boss | Ground, Falters, Stays | heath, standing stones |

### The four enemies of the wild

**The Masterless Dogs** (ordinary, start of a run). *The village died. Nobody told the dogs to stop guarding it.* 42 Health, 1 card a round. They begin with 1 Hunger and nothing feeds them, so their first attack is 2 heavier every round. At Your Heels (6) and From Three Sides (8) have the line “Fed: the enemy gains 1 Hunger”, so each bite you let through makes it worse. Back Off and Come Round gives them 9 Guard, less their Hunger, and deals 4. They teach the rule: block the small bites whole, and end it.

**The Bear That Slipped Its Chain** (ordinary, stage 2). *It danced at Lychbridge fair for nine summers. It has stopped.* 46 Health, begins with 2 Hunger. Takes Hold (6): Fed, the enemy loses all Hunger and heals 1 for each. If it takes no Health, the enemy gains 3 Hunger. The Great Swipe (12, Falters 10) comes the round after and carries whatever Hunger is left. Rears Up: 10 Guard, then 1 Hunger. Two cards that depend on you, as the rule for stage 2 asks: block Takes Hold whole only if you can take 10 Health from the bear next round.

**The She-Wolf of Whin Down** (strong). *Her ribs show. Something of hers is waiting in the gorse.* 38 Health, begins with 2 Hunger. Goes for the Throat (7) in every odd round: Fed, she loses all Hunger and heals 1 for each, and if it takes no Health she gains 2. In the even rounds Drags You Down (5, then 1 Hunger), or Circles You (9 Guard, then 1 Hunger) if she has the Upper Hand. The table under Way 6 is her fight. Trophy: **Her Whelp**, the first beast Ally.

**The Murrain Herd** (strong). *Nobody owns them now. Nobody would eat them either.* Sick cattle, 40 Health. Sick Blood stays for the whole fight: each attack card of yours that takes Health from the enemy gives you 1 Hex. The Press of Them (4, or 7 if you have Hex), They Run (11, Falters 9), Milling (10 Guard and 3). It is the answer to Fed: here the Health you take is what harms you. Attack with few cards and large ones, or with a Spell, Bleed, or an Ally, which are no attack cards. Trophy: **Sick Blood** (guard, rare, 1 Effort): Gain 7 Guard. This round, each attack of the enemy that takes Health from you gives the enemy 3 Hex.

Hunger would also suit two bosses of today, The Winter Pack and The Famine. I changed neither.

### Ordinary enemies from the second stage on: a second card

22 ordinary enemies exist today. 13 belong to the start of a run and may stay simple. 9 belong to stage 2, and none to a later stage. For each of the 9 I counted the cards that depend on what you do.

| Enemy of today | Depends on you today | Second card | Its rule | It goes |
|---|---|---|---|---|
| The Acolytes | 1: Coated Edge | **The Circle Closes** | Cuts in 3. You gain 2 Hex. | In place of 1 Swarm in the deck |
| The Mad Hermit | none | **Does What You Did**, and **Throws Stones** | Deals 3, and 2 more for each card you played in the round before (up to 10 more). And: Stays until you play 2 guard cards in one round. Deals 5. | In place of 1 “A Stone, or a Blessing” and 1 “An Embrace, or Sleep”. His even chances stay. |
| The Fen Lights | 1: Beckon | **Further In** | Stays until you play 2 guard cards in one round. You lose 2 Health, and 1 more for each round this card has stayed (up to 4 more). Guard does not block this. | A fourth card of the cycle, after Through You |
| The Men-at-Arms | 2: Close the Gap, Set Spears | *optional:* **The Third Man** | Cuts in 4. Deals 8. | In place of 1 All at Once |
| The Crossbowmen | 2: Span the Bow, Shiv | *optional:* **Second Rank Looses** | Ranged. Falters 8. Deals 11. | In place of 1 Snap Shot |
| The Child on the Road | 2: Weep, Bite | nothing | | |
| The Plague Cart | 2: Bring Out Your Dead, Foul Breath | nothing | | |
| The Knife-Man | 4 | nothing | | |
| The Black Fletcher | 2: Coated Edge, and a Wind-up you can see 2 rounds ahead | nothing | | |

The second cards use Cuts in, Stays, and Falters, and the Hermit’s first card is a mirror of your own last round, which is new. The check plays each of them once in the trial engine. None has been in a test fight inside its enemy’s deck, because that would mean changing the game’s data.

The new ordinary enemies. The Bear is of stage 2 and has 2 such cards. The other six are of the start of a run. The Thresher, the Drover, and the Quay Brawler have 2 all the same. The Billman, the Charcoal-Burner, and the Dogs have 1, which the rule allows there. If one of them is moved to stage 2, it needs a second.

---

## 5. What the duels showed, and what they do not show

I corrected the cards and enemies on one set of fights. The figures below come from two fresh sets (`--seed ash`, `--seed birch`), after the last correction. Where two figures stand, they are the two sets.

**The schools**

- **Four new schools are as strong as the better old ones, the fifth is not.** Decks of 10 plain cards and 8 cards of one school, level 4, six enemies, 384 fights each. Health kept, in points of 100: Grave Levy 77 and 80, Burnt Page 77 and 79, Fencing Loft 77 and 76, Hungry Gap 75 and 75, Old Ground 65 and 67. The thirteen old schools run from 54 (The Red Ledger) to 80 (The Sworn Sword). The Hungry Gap sits beside The Reader, The Knife in the Dark, and The Headsman’s Trade, and its fights are short (3.9 to 4.0 rounds). The Old Ground sits with A Thousand Cuts and Cold Nerve.
- **The changed cards did not move their schools.** The Grave Levy and The Burnt Page stand where they stood. Room for One More and The Tithe Barn are worth little in a deck of 8 chance cards (−2 each), because they need Ally cards beside them. The North Ring is worth nothing to the bot (0), which never plans a round around it. Strike It Out is the best card of its school in the fight in which it is played (+4 to +8), which is what its price is for.

**The Hungry Gap, in the way the first version checked the others**

- **By hand against the rates.** The check sets every card against the rate for its Effort and rarity in `cards.js` (9 for 1 Effort at common, 20 for 2, and so on), at its worst and at its best. None of the 20 cards is flagged as far over or under. Two cards of the first draft were replaced on the way: Gleaning by Scraps, and Never Full by Meat in the Belly.
- **Card by card.** Two copies of one card added to the plain 10: from −3 to +8 points. The commons run from −2 (Empty Since Morning) to +7 (Scraps). Eat the Seed Corn (+7 and +8) and Nothing Left to Take (+8) lead. The Grave Levy runs from −3 to +10 in the same test, The Old Ground from −1 to +20.
- **Is “eat now or starve on” a decision?** A deck of the plain 10 and 8 cards of the school (2 Go Without, 2 A Mouthful, Lean and Quick, Empty Since Morning, Scraps, Marrow), 384 fights for each line. The bots differ only in how much they think their own Hunger is worth.

| The bot | Meals a fight | Hunger a meal | Health kept |
|---|---|---|---|
| eats at the first chance | 1.9 | 2.0 | 74 and 74 |
| counts 1 Hunger as 1 Health | 1.7 to 1.8 | 2.4 to 2.5 | 77 and 78 |
| counts it as 2 | 1.4 | 2.6 | 77 and 77 |
| counts it as 4, and hoards | 0.9 | 3.0 to 3.1 | 74 and 74 |

  Eating too soon and eating too late both cost 3 to 4 points, and the best line is in between. The same 18 cards without the school keep 53 to 54. A like deck of The Burnt Page keeps 81.
- **Hunger alone is not a gift.** Meat in the Belly once began with “gain 2 Hunger”. Two copies in a deck with nothing to eat cost 3 to 9 points. But Hunger that comes for nothing is another matter: when A Lean Year still read “when you draw this card, gain 1 Hunger”, a plain deck kept 2 to 3 points *more* with it than without, because its slow fights ended 2 rounds sooner. So that Burden was no price, and I rewrote it. It is the one figure that makes me want a person to play this before the numbers are fixed, see the open questions.
- **The Wolf’s-Head** keeps 96 points in the test of starting characters, in which the eleven run from 81 to 97, and ends a fight in 2.0 rounds, as the Sellsword and the Executioner do.

**The two Burdens**

| Deck | Without | With 1 copy | With 2 |
|---|---|---|---|
| The Burnt Page, with The Fire’s Share | 81 | 73 and 76 | 65 and 63 |
| Plain, with The Fire’s Share | 53 and 54 | 45 and 47 | |
| Plain, with Doubt, for comparison | 53 and 54 | 46 and 48 | |
| The Hungry Gap, with A Lean Year | 77 and 78 | 74 and 73 | 70 and 68 |
| Plain, with A Lean Year | 53 and 54 | 42 and 43 | |

**The enemies**

- **Most are inside the bands of `foes.js`.** The Dogs, the Bear, and the She-Wolf are inside at levels 0, 4, and 8 on both sets. The Murrain Herd costs 28 to 29 points at level 0, where the band ends at 24. I left it there for the reason I left the Bramble-Wife: the bot’s first deck is all small attacks and pays for each. From the first version, three are still outside: the Drover (levels 0 and 4) and the Billman (level 4) cost 1 to 7 points too much, and the Brawler dies a little too fast at level 8. Wulfrun ends a tenth of a round early at level 8 on one set.
- **Corrected on the way.** The Dogs were over in two rounds, so they gained Health and begin hungry. The first Bear and She-Wolf healed 2 for each Hunger, and a bot that ignored their Hunger did better at every level. So the healing is 1, and an attack that takes no Health makes them hungrier at once.
- **Careful play.** Health a careful bot keeps beyond a plain one, new enemies against those of today: ordinary 0.4 (today 2.1), strong 8.9 (today 6.7), bosses 12.0 (today 10.1). Of the wild ones: the Murrain Herd 12, the She-Wolf 9, the Bear 1, the Dogs −4. Careful play ends an ordinary fight 0.9 rounds sooner, against 0.3 today.
- **Feed the beast or starve it?** Against the She-Wolf the answer changes with the length of the fight. At level 0, a bot that ignores her Hunger loses 13 to 16 points and one that feeds her on purpose 19. At levels 4 and 8 it is the other way round: 24 to 29 against 21 to 26. That is what a decision looks like. Against the Bear, feeding on purpose never paid (up to 7 points worse), because the bot nearly always makes The Great Swipe falter. The Bear needs a person’s hands, or another round of work.
- **What follows from that.** The words alone do not make an enemy deep. The Usher and Wulfrun change their Stance by a rule you can read, and their cards pull against each other. The She-Wolf has that, the Dogs do not and are not meant to. Men-at-Arms, an ordinary enemy of today, reach 17 inside the same band, so a small budget of Health is no excuse. I would build the Usher and the She-Wolf first and rework the Billman, Thorgar, and the Bear after them.
- The bots look one round ahead, never use Nerve, and do not enjoy anything. A school about waiting for a larger meal is the one a one-round bot judges worst. Whether it is fun, only a person can say.

## 6. What the engine needs, smallest first

`engine-next.js` holds all of it as one block that wraps the functions of `fight.js`. It is a trial, and in three places it decides for the player where the game would have to ask.

1. **Falters, Upper Hand:** a line each, and a line in the preview.
2. **Stance, more ways out for Stays, the damage of a Spell:** a field and a few lines each. Stance, Falters, and Stays are being built now as a playtest.
3. **Hunger and Fed:** a number on each side. One line where an attack is worked out (the first of the round is heavier, and did it take Health?), one where Guard is gained, one when the round ends. The preview of every attack and guard card must show the changed figure. No new place on the field, no choice for the player, no pictures. It is the cheapest whole school to build, so I would build it second.
4. **Burn:** the choice in the hand exists for discarding. It must come before the card is paid for.
5. **The lasting Burdens:** “is added to your deck for the rest of the run” exists. New are a Burden that cannot be burned, one that sets a card aside for the fight, and one that asks whether a Fed line has happened.
6. **Cuts in, Answer:** run a card in the middle of the round, and show it there. The generated sentences about an enemy’s rule need the Stance as well.
7. **Ground:** a place on the field, a saved state, seven rules that every number on every card must count. The North Ring’s limit is the seventh, and sits where Health is lost.
8. **Ally:** a figure, Health, a place in the path of every attack, for both sides, and pictures. Two Allies need a second place and an order in which they are hit.
9. **The two mythics:** things the run must remember between fights.
