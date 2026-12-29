# How rules are worded

Every text in the game is one of two kinds, and they are written differently.

- **Rules text** says what something does: a card, a keyword, a school, a law of a place, an enemy's habit, a piece of gear, a trait, a service, the option of an event. The player reads it to decide.
- **Flavour** is the line under a name, a quotation, the story of an event. It keeps the game's tone: rough, dry, serious. It never carries a rule.

They stand in separate fields (`text` and `flavour`, `law` and `line`). A sentence is one or the other. Where an old text mixes them, split it.

## Rules text

Write it so that a player who has never seen the word can act on it.

1. **Say what happens, when, and to whom**, in whole plain sentences. "If the enemy loses 10 Health or more this round, the prepared card is cancelled." Not: "Take that much from it in the round it winds up, and the card it is preparing never comes."
2. **No images, no asides, no cleverness.** "The enemy gains 4 Guard." Not: "Gain 4 Guard: he steps back." If the image is good, it goes in the flavour line.
3. **The reader is always the player.** "You" and "your" mean the player, on every card and in every explanation, also on an enemy's card.
4. **The enemy is "the enemy".** Never "he", "she", "it", "they", "him", "his", "its" for the enemy in rules text: repeat "the enemy" or "the enemy's". This holds for one enemy, a pair, and a band alike.
5. **One term for one thing**, with a capital: Health (never Body), Guard, Effort, Nerve, Hex, Bleed, Fear, Weakened, Wound, Burden. Only coin is written small, because it is a thing and not a rule. "Damage" is what an attack deals; "lose Health" is what happens to whoever is hit. An "attack" is a card that deals damage; do not call it a blow, a strike, a hit, or a shot in rules text.
6. **Numbers are digits.** "Up to 12 more", "for 2 rounds". Write a limit as "(up to 12 more)", not "to 12 more".
7. **Short sentences in the order things happen.** One effect, one sentence. A condition comes first: "If you played no Guard card this round, ..."
8. **No semicolons, no dashes joining clauses, no "and/or".** If a sentence needs one, it is two sentences.

### The two voices of a card

- **Your card** is an instruction to you: "Deal {a7}." "Gain {g6} Guard." "Draw 1 card."
- **An enemy's card** is read by you while the enemy plays it, so it states what the enemy does and what happens to you: "Deals {a12}." "The enemy gains 4 Guard." "You lose 2 Health." "You are **Winded**." Start a sentence with a verb ("Deals", "Gains") only when the enemy is plainly the one acting; otherwise name "The enemy".
- **A card both can play** (an enemy holds a card you could own) keeps `text` in your voice and carries a second field `foeText` in the enemy-card voice. The screens show `foeText` when the enemy plays it.

### Numbers on cards

- `{a7}` is a damage number, `{g6}` a Guard number, `{h3}` a Hex number, `{f2}` a Fear number, `{c4}` a Companion's healing. The game replaces them with what they are worth now and marks a changed number. Use them for every number the character or the fight can change. On an enemy's card, every damage number is `{a..}`.
- `[3]` is a number nothing changes (cards drawn, rounds, a limit, a cost).
- **A number that grows** (by Wounds, by Litany cards played, by rounds): write the rule with its starting number, and never the current total. The game adds "Now: 14." to the end of the card by itself, worked out by the rule that plays it.

### Keywords

- A keyword is bold: `**Held**`. Every bold word has an entry in `data/glossary.js`, and what the card does must agree with that entry. If a card does something no entry describes, write it out in plain words instead of using a bold word.
- A keyword that takes a number is followed by it: `**Spoil** [10]`, `**Litany** [2]`, `**Blood** [3]`.
- A keyword that is a property of the whole card stands first, as its own sentence: "**Ranged**. Deals {a8}."
- Fixed forms:
  - A wind-up card: "**Wind-up**: next round the enemy plays **Name of the prepared card**. **Spoil** [10]." followed by what the card itself does this round. Never "Held" on an enemy's card.
  - A wind-up card without a Spoil number says nothing about it. The glossary explains what the missing number means.
  - A ranged attack: "**Ranged**. Deals {a8}."
  - An effect that needs a target without Guard at the moment of the attack: "**Backstab**: deal {a11} instead." On an enemy's card: "**Backstab**: the enemy deals {a8} instead." If the Guard is looked at after the attack, write it out: "If you have no Guard left after this attack, ..."
  - An enemy's card that depends on what you do this round, or on whether you lost Health last round, begins with "**Reads you**." A card that only asks whether you have no Guard does not: it uses **Backstab**, or writes the condition out.
  - A condition on you: "You are **Winded**." "You are **Crowded**." (The glossary says what the word means. A card may add the meaning once in brackets if it has room.)

### Effects in lines

A thing that always holds or that is settled at once (gear, a trait, a follower, a service, the outcome of an option, a law, a condition on a fight) is written in lines, one effect a line. A card is an act with an order: it stays in sentences.

- A line names the keyword first, then in the fewest words whose and when, and its number last: `**Hex** your cards apply [+2]`. No full stop. Lines are parted by `\n`.
- Leave out words only as long as the line cannot be read in a second way. Always say which cards, whose attacks, how long, what a price is, and that something is a choice ("you may").
- A condition stands at the head of its line and ends with a colon: `_With Might 3 or more:_ **Health** [-4] instead`. A line that depends on the one above begins with `> `.
- What no keyword covers is a short plain sentence on a line of its own, without a full stop.

**Signs.** A change to something that lasts, or a gain or a loss, has its sign inside the brackets. `[+2]` is green and `[-4]` is red. Where more is worse for the player or less is better, add `!`: "The enemy's attacks `[+4!]`", "Costs `[-1!]` **Effort**". A plain amount has no sign: `[9]`. No sign on a card: "Deal", "Gain", and "Lose" say it.

**What the screen does by itself.** Never write a symbol, a colour, or a line break for any of this.

- A keyword stands behind its symbol, in the symbol's colour (`icon` and `colour` of its entry in `data/glossary.js`; an entry without `colour` has none in a text). In a line, the first keyword's symbol stands before the line.
- On a card, the plain words Guard, Health, Effort, Nerve, coin, and Wound are set as keywords, and crossed swords follow a damage number. A number, its symbol, and its word are never parted.
- A card of two or three sentences has each on its own line. Where there is no room, the symbols go first and then the line breaks.
- A number the fight has changed is green where it is better for the player and red where it is worse, on an enemy's card too.
- The mark of a card's school stands at the card's foot.

## Explanations (keywords, schools, laws, habits)

- An explanation answers, in this order: what it is, what it does, what follows from it for the player.
- A school is described by what its cards do and what it needs to work, not by a mood. "Litany cards get stronger with every Litany card you have already played in the fight. The school is weak in a short fight and strong in a long one."
- A law of a place states its rule as a rule: what changes, for how long, and what it costs or gives.
- An errand is asked by a town and **taken**. Taking it makes a **promise**, which is **kept** or **broken**. Say "errand" for what is asked and "promise" for what the player owes. Never "quest", "mission", or "contract". An offer states what to do, where, by which day, how many days the shortest way takes, what it pays, and what breaking the promise costs, before the player takes it. **Favour** is written with its sign: +1, 0, −2.
- An enemy's habit says what the enemy does that differs from other enemies, and what the player can do about it.
- An enemy that falls to its breaking point **breaks**. The player then **lets the enemy go** or **goes after the enemy**; an enemy that is gone after is **slain** or **gets away**. A chance is always written as a number with a percent sign. Never "flee", "escape", "pursue" or "chase" in a text the player reads.
- A voice line (`design/cards/voices.js`) is what a character says in a fight. It is the one kind of text that is not written from the player's seat: it is the speaker's own, at most about twelve words, and states no number and no rule. A sound or a gesture of something that cannot speak is set between two stars and shown in italics.

## What never changes when a text is reworded

- The effect. A reworded card does exactly what its `fx` does. If the old text and the `fx` disagree, the `fx` is right and the text is corrected, and the disagreement is reported.
- Names of cards, enemies, places, and gear, and all flavour lines, unless they contain a rule.
