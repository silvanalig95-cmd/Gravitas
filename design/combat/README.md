# Combat catalogue

A first, wide pass over what the card fight could hold: rules, cards, opponents and builds. It is written against the fight as it stands in `play/road/fight.js`, and every proposal either plays in that system or names the rule it adds.

**Nothing here has been played.** Numbers are set by comparison with the cards and enemies already in the game. Where something rests on arithmetic, [mechanics.md](mechanics.md) says what was reckoned. Treat every number as a first guess and every design as a candidate.

## What is here

| File | Holds |
|---|---|
| [mechanics.md](mechanics.md) | 17 rules worth adding (6 core, 11 second wave), 10 cut or parked, how the character sheet enters the fight, and what `fight.js` would need |
| [cards.md](cards.md) | 218 new cards in 17 groups, 35 of them marked as the ones to build first |
| [opponents.md](opponents.md) | 47 new opponents in four stages, with a scale table against the eight in the game |
| [builds.md](builds.md) | 14 builds, what beats each, and ten two-card mixtures |
| `catalogue.js` | The cards and opponents as plain data. Loads in node (`require`) and in a page (global `Catalogue`). It holds text, numbers and keywords, and no effect code. |
| `make.js` | Writes `cards.md` and `opponents.md` from `catalogue.js`. Run `node design/combat/make.js` after changing the data. |

Read mechanics.md first. The cards and opponents lean on its words.

## The short version

The fight today asks one question each round: how much of this blow do I block? The catalogue tries to make it ask more, in four ways.

1. **The shown move gets more answers.** A wind-up can be spoiled in the round it is shown. Bleed pays only when the enemy swings. A Goad changes the move itself.
2. **The hand gets a memory.** Held cards stay. Unplayed cards do something for being left alone. Leftover cards stop being waste.
3. **A fight can end more than one way.** Fear raises the point at which an enemy breaks, and some enemies are worth coin alive and steel dead.
4. **The character is in the deck.** Every piece of gear, follower and trait can be a card. Oaths are cards that break for good the first time you fight dirty.

## What I think is strongest

- **Unplayed.** Catch Your Breath is 5 Guard now or 1 Effort next round. It needs no new state and gives every leftover card a job.
- **Spoil.** The game already has four enemies that wind up. One number on the move turns a warning into a bid.
- **Signature cards.** It answers the wish that gear, followers and traits be a core part of play, in the fight’s own terms. A shield becomes Shield Bash.
- **Foul against Oaths.** The most efficient cards in the catalogue cost you your best ones, for ever, at the moment you most want to play them.
- **Burdens with a way out.** Shame leaves when you beat someone you could have yielded to. A Promise becomes a Rare card when you keep it. A Scar is a dead card that guards the Wound line. The revised Debt can be paid mid-fight.
- **Opponents that are a question, not a number.** The Lost Soldier does what you did last round. The Child on the Road weeps while it grows. The Champion of the Lists is three known blows and nine Effort. The One Who Wears Your Face plays your deck, and your burdens are its stumbles. Your Own Dead brings the deck of the life you lost.

## What is risky

These are the things most likely to be wrong, in rough order of how much they matter.

1. **Bonuses count on every hit.** The game adds Might and the weapon’s number to each hit, as Twin Cut does now. Needlework (2, four times) with 3 added is 20 for 1 Effort. Either bonuses count once a card, or quick attacks are the best build in the game. Settle this before building any multi-hit card.
2. **Kept Guard.** Here I Stand, Dig In and Vigil together may make a deck that never loses Body.
3. **Doubling.** Twist the Blade doubles Bleed for nothing. Blight and What Is Owed both double Hex. Judgement is 60 at ten Litany cards. Each needs counting in play.
4. **Too many free cards.** 65 of the 204 playable cards cost nothing. Free cards empty the hand, and the Held and Unplayed decisions need cards left in it. Many of these should cost 1.
5. **Fear dies late.** It works on 27 of 47 opponents, but on 2 of the 10 late horrors. The late list needs more that can be frightened.
6. **Burden overload.** Seventeen new burdens and fifteen opponents that hand them out. A hand of five dead cards is no decision. mechanics.md proposes a cap of two in a drawn hand; that cap is itself untested.
7. **Deck bloat from gear.** Six slots, three followers and a trait could force ten cards into a twelve-card deck.
8. **Foul may simply be better.** Its only cost is Oaths. If Oath cards are not tempting, there is no choice.
9. **Hex spoils wind-ups for free.** A curse deck with enough Hex cancels small wind-ups without playing a card.

## What is filler

Be ready to cut these. They are here for coverage, not because they are good.

- **Cards.** Most of Plain steel past the three Unplayed and Held teachers. The “deal a little, or more if a condition holds” attacks repeat one shape too often: 25 of the 65 attacks. Several signature cards are a number with a name (Trust the Mail, Whetted Edge, Light Feet).
- **Opponents.** The Resurrection Men and the Mad Hermit lean on hidden or doubled moves, which work against the fight’s best feature. The Plague Cart’s fight is dull; only its bill is interesting. The Knife-Man is one burden. The Deacon and the Choir Below are the same idea at two sizes: keep one. The Toll-Men, the Bailiff’s Men and the Tax Farmer are three bands of officials: keep two.
- **Rules.** Two-faced moves, Weariness, Stall and the Mindless nature are the first to go. Bleed is the weakest of the six core rules.

## A first slice to play

If one playtest is built from this, I would take:

- **Rules:** Spoil, Held and Unplayed, Fear with Ransom, signature cards. Four rules; Bleed and Foul can wait a round.
- **Cards:** the marked ones that need only those rules, about 25, plus signatures for the gear already in the game.
- **Opponents:** the Starved Deserter, the Lost Soldier, the Hedge-Witch and the Black Fletcher need nothing but Spoil and their own habit. Add Spoil numbers to the Poacher, the Champion, the Headsman and the Reavers, who already wind up. Then the Hedge Knight, for Ransom, once Armour is in.

## For whoever builds from this

- `catalogue.js` exports `KEYWORDS`, `GROUPS`, `CARDS`, `FOES`, `EXISTING`, `RETAG` and `KNOWN`. A card has `id, name, type, tier, cost, group, text, scales, keywords, best, needs, flavour, note` and the flags `spent, chance, held, foul, oath, litany, usedUp`. `type` and `tier` use the game’s own values; `cost: null` means it cannot be played. `scales` names which bonus the number should take (`atk`, `grd`, `hex`, `comp`, `fear`).
- An opponent has `body: [at level 0, a level]`, `breakAt`, `yields`, `natures`, `armour`, `band`, `terms`, `ransom`, and `moves`. A move has the attack as the game would word it (`atk`, with L for level), the same blow as a plain number at level 0 (`a0`, reckoned by hand), `guard`, `spoil`, `counter`, how often it should come (`w`), and whether a Goad forces it (`plain`).
- No new card id or name clashes with one in `fight.js`; this was checked by script.
- Three proposals change things already in the game: Low Blow would become Foul, the existing Oath card would count as an Oath, and Courier’s Boots would give a card in place of a flat bonus. `RETAG` lists the first two, and marks the four followers in the game as signature cards.
- Pack goods need somewhere to live. The pack slot holds one tool; goods would be a stock, as salve is now.
- The text uses the game’s wording: “Deal N.”, “Gain N Guard.”, “The enemy gains N Hex.”, “Once in a fight.”
