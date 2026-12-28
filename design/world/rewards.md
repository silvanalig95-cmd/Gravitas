# Rewards

Generated from `rewards.js` by `make-rewards.js`. Change the data, not this page.

Everything the character can gain that is not a card reward: 316 entries. 80 common, 147 uncommon, 62 rare, 21 legendary, 6 mythic. 32 are marked **best**: the ones to build first.

| Kind | Entries | Common | Uncommon | Rare | Legendary | Mythic |
|---|---|---|---|---|---|---|
| Gear | 123 | 33 | 55 | 24 | 9 | 2 |
| Relics | 60 | 15 | 25 | 13 | 5 | 2 |
| Followers | 45 | 10 | 22 | 9 | 3 | 1 |
| Boons, scars and traits | 54 | 11 | 29 | 10 | 3 | 1 |
| Services | 34 | 11 | 16 | 6 | 1 | 0 |

Contents: [How to make more](#how-to-make-more) · [Gear](#gear) · [Relics](#relics) · [Followers](#followers) · [Boons, scars and traits](#boons-scars-and-traits) · [Services](#services)

## How to make more

This section is the method. The entries below it are what the method produced; it should produce the next three hundred as well.

### What a point is worth

The prototypes’ numbers, so that a new entry can be priced.

- 1 Effort buys about 7: Strike deals 7, Guard blocks 7. 0 Effort buys about 4 (Brace). 2 Effort buys about 18 (Hew). A round is 3 Effort, so about 21 points; a fight is about five rounds, so about 100.
- 1 Nerve is a whole new hand: worth about 1 Effort when the hand was bad, nothing when it was good.
- A Wound is a dead draw: about a fifth of a round each time it comes up, and 6 coin to mend. A burden that cannot be mended is worth about 12 coin of harm.
- Coin: a fight pays 10 to 30. Healing is 12 Body for 5 coin. A card laid down is 9 coin, a card upgraded 12, a card copied 30.
- One level of enemy is about 5 to 9 more Body on it and 1 to 2 more on every blow: worth about 8 Body to you over a fight.
- A follower’s wages over a ten-place run are 20 to 40 coin: a companion card may sit a point or two above the plain rate because it is being paid for twice.

### The power budget, tier by tier

| Tier | Colour | Allowed to be worth | Rule | Price | A follower’s wages | Examples |
|---|---|---|---|---|---|---|
| Common | grey | About 2 points a round (10 a fight), or one ward against one named harm, or one key. | May be a plain number. No drawback. Should still say something about who carries it: a key, a family of place, a slot it competes for. | 6 to 9 coin | 0 to 3 coin a place | Arming Sword: attacks deal 1 more. Kettle Helm: Wounded at 8, not 7. |
| Uncommon | blue | About 4 points a round while its condition holds (20 a fight), with the condition true about half the time; or one use in each place of something that changes a choice. | Must read something (a card type, a burden, a keyword, Nerve, a follower, the law, the enemy’s move). A small drawback is allowed and not required. | 14 to 22 coin | 1 to 4 coin a place, or a fifth of spoils | Marked Ring: three types in a round, 1 more Effort next round. Outrider’s Boots: see each law at the roads. |
| Rare | gold | About 1 Effort a round when it is on (35 a fight). | Must be off about a third of the time, or carry a standing cost worth about half of what it gives. A player should sometimes leave it on the stall. | 38 to 44 coin | 5 to 10 coin a place, or a third of spoils | Plate of Proof: every attack loses 3, and you draw 4. Lodestone: your card opens every fight, and so does a burden. |
| Legendary | ember | About 2 Effort a round, or one rule of the fight or of the road bent for the rest of the run. | Named, and one copy in a run. Comes from a boss, a parting, or a quest. Its cost can be managed and never removed: a hunter, a clock you can see, a slot that will not open again. A long run should meet one or two. | Not on an ordinary stall. A fence asks 80 to 90 and gives 40. | No coin: a demand that steers the roads | The Hollow Mail: no Wound ever again, and 1 greatest Body gone each time. Wolf’s-Head: no law binds or shelters you. |
| Mythic | black opal and royal purple | Not counted in points. It replaces a rule, and the rest of the run is built round it. | One of a kind, about one entry in fifty. A name people in the world would know. Its cost cannot be bought off or outrun. Never a bigger number on a common effect: if it can be described as “like X but more”, it is a legendary. | Never priced | No coin: a clock on the run itself | Even-Hand: every attack is a guard and every guard an attack, and it never strikes first. The Black Charter: carry a law with you. |

Share of the catalogue: mythic is 1 entry in 53, legendary 1 in 15.

### Costs already used to pay for rare and better

Pick one the entry’s neighbours have not used.

- Closes a slot, or makes a piece impossible to take off
- Counts an attribute lower, or as 0
- A named hunter who rises a level each time
- A burden at every gate, or every third
- A visible count that ends in a fight
- A smaller hand, or one card fewer in the first round
- Void for good on a Foul card
- A family of place closed, or made worse
- Followers leave, cost more, or will not join
- Greatest Body, a point at a time
- Less Nerve to hold
- Heavy: it eats the carrying count
- It helps the enemy too (both sides lose Guard, both are warned)
- It only works in answer (never in a round where the enemy does not attack)
- A place loses a step, or gains a fight
- The law stops sheltering you

### The recipe

1. Start from a decision, not a noun. Write the sentence “with this, the player will now want to…” and finish it. If the end of the sentence is “hit harder”, it is a common or it is nothing.
2. Choose what it reads. Open the taxonomy table and take a row with a low count: the rarest readings (the law, the roads, how a fight ends, another piece of gear) make the entries people remember.
3. Choose what it does. Avoid the commonest pairings in the table (a keyword read into a number; a place read into a ward).
4. Set the tier from the budget. Over budget: add one cost from the list of costs, or move it up a tier. Under budget: give it a key, or let it read a second thing.
5. Give it somebody. Who made it, who wants it back, who would be ashamed to be seen with it: that sets fits, source, and from, and for a relic it chooses the twist.
6. Write the hint first: kinds of gain and risk, no numbers. If the hint is dull, the entry is dull. Then the rules text with real numbers, then one line of flavour, fourteen words at most.
7. If it adds a card: the card must be worth a place in the deck. A conditional card is fine; when its condition holds it should clearly beat the plain rate. Write its upgraded form at once, and make the upgrade a change in how it plays (a cost, a keyword, a drawback removed) before it is a bigger number.
8. Name two other entries, in any catalogue, that it gets better or worse beside. If there are none, it is an island: rewrite it.
9. Run the tests below. Then put it down for a day and cut it if you cannot remember what it did.

### Tests every entry should pass

- The number test: describe it aloud without using a number. If nothing is left, it is “+N to something”, and twenty of those count as one entry.
- The road test: does carrying it make any of three roads more or less attractive? The best entries do.
- The refusal test (rare and up): can you describe a character who should leave it lying? If not, add a cost.
- The key test: is there a plain word in it (light, dig, pilgrim, writ) that a door or a law could ask for?
- The second-copy test: would two of them be twice as good? Then it is a number. Would two be pointless, or dangerous? Then it is a rule, and probably better.
- The table test: can the hint be said across a table in one breath?
- The grief test (followers): is there a moment when the player would be sorry to lose them, and a thing the player might do anyway?

### By kind

**Gear**

- Pick the slot by what it must compete with, not by what the thing is: a lantern in the off hand costs a shield.
- A two-handed weapon closes the off hand; that is a cost, so it may sit a little over budget.
- Goods are a count and a deed: say how many, and what one use does.
- Sets are three pieces at most, and each piece must be worth wearing alone.

**Relics**

- Write what it gives. Then choose the twist and write the cost as a separate sentence: heavy (the carrying count), wanted (who, and what they do at which gate), cursed (the one more thing it does), owed (to whom, and when the account falls due).
- A wanted relic names a hunter from the opponents list and a family of place where the hunter is strong.
- A heavy relic should be worth a follower who carries, or the handcart.
- An owed relic should have a way to settle the account that is itself a small quest.

**Followers**

- Four parts, always: a card (or two for rare and up), a deed outside fights, a demand, a breaking point.
- The deed outside fights should be a key or a sight: something a door, a law, or the roads can use.
- The demand is seldom only coin. Coin and a place they will not go; no coin and a share; no coin and a rule.
- The breaking point is a thing the player might really want to do. “Leaves if you die” is not a breaking point.
- Give one in five an ending that is not a quarrel: they graduate, go home, lie down, are delivered. A parting is a good source for a legendary.

**Boons, scars and traits**

- A blessing can be lost by a named deed. A training cannot be lost. A reputation cuts two ways and is read by places. A scar takes something and gives something of a different kind. A vow closes an option the player would otherwise use and pays at a steady rate.
- Reputations should name the family of place that loves them and the one that hates them.
- A scar is best when what it takes changes what the player sees (the number on a move, a face at the roads) and not only a number on the sheet.

**Services**

- State the price exactly. A free service always has a snag worth about what the coin would have been.
- Every service is one of the resolution kinds: a price, a deal, a wager, a check, a choice. Most are a price; the memorable ones are not.
- For deck work, say which cards it can touch (a type, a keyword, a cost) so that no one service does everything.
- For burdens, prefer moving and changing to deleting: somebody else should end up holding it.

### Taxonomy: what the entries do

Counted from the `mech` tags. An entry may do more than one thing.

| Mechanism | What it is | All | Gear | Relic | Follower | Boon | Service |
|---|---|---|---|---|---|---|---|
| cost | Carries a standing cost that cannot be bought off | 124 | 37 | 29 | 9 | 36 | 13 |
| trade | Changes prices, wages, or what things sell for | 74 | 11 | 25 | 13 | 14 | 11 |
| card | Puts a card in the fight deck while carried | 63 | 16 | 0 | 45 | 2 | 0 |
| burden | Adds, moves, feeds on, or lifts burdens | 55 | 12 | 19 | 6 | 7 | 11 |
| ward | Stops one named harm | 44 | 24 | 6 | 2 | 9 | 3 |
| number | A plain number: more damage, more Guard, more Body | 40 | 24 | 7 | 0 | 9 | 0 |
| door | Opens an option that was closed, or adds one | 37 | 18 | 5 | 10 | 3 | 1 |
| rule | Changes a rule of the fight (hand, Effort, what a card type may do) | 34 | 15 | 5 | 4 | 10 | 0 |
| hunted | Brings somebody after you | 34 | 4 | 21 | 3 | 4 | 2 |
| convert | Turns one resource into another (Body, Nerve, coin, burdens, Guard) | 32 | 11 | 6 | 4 | 4 | 7 |
| charge | Has a number of uses and then is gone or must be mended | 29 | 14 | 11 | 0 | 1 | 3 |
| trigger | When X happens in a fight, Y follows | 28 | 18 | 4 | 0 | 4 | 2 |
| deckwork | Cuts, copies, changes, or improves cards in the fight deck | 28 | 0 | 4 | 2 | 5 | 17 |
| road | Changes the roads offered or the shape of a stay | 28 | 6 | 10 | 7 | 3 | 2 |
| sight | Shows what was hidden (roads, moves, doors, odds) | 25 | 5 | 5 | 11 | 3 | 1 |
| grow | Grows or decays over the run | 24 | 1 | 11 | 7 | 5 | 0 |
| law | Bends, breaks, carries, or reads the law of the place | 21 | 8 | 5 | 4 | 2 | 2 |
| ender | Changes how a fight ends or what its ending pays | 20 | 10 | 1 | 4 | 5 | 0 |

### Taxonomy: what the entries read

Counted from the `reads` tags. From uncommon up, every entry reads at least one thing. The short rows are where the next entries should come from.

| Reads | What it is | All | Gear | Relic | Follower | Boon | Service |
|---|---|---|---|---|---|---|---|
| place | The family or the state of the place you are in | 82 | 21 | 27 | 19 | 13 | 2 |
| burden | Burdens in the deck or the hand (Wound, Debt, Dread and their kin) | 76 | 21 | 19 | 12 | 13 | 11 |
| keyword | A fight keyword (Spoil, Fear, Bleed, Held, Unplayed, Foul, Oath, Litany, Thrown, Counter, Armour, Stall, Foresight) | 51 | 26 | 2 | 10 | 10 | 3 |
| nature | What the enemy is (the Dead, Bodiless, Fearless, Mindless, Serves a lord, a band) | 44 | 14 | 8 | 13 | 8 | 1 |
| coin | The purse: its size, or spending from it | 44 | 7 | 12 | 6 | 6 | 13 |
| deck | The shape of the fight deck: its size, costs, copies | 39 | 12 | 3 | 4 | 6 | 14 |
| type | A card type (attack, guard, trick, curse, companion) | 34 | 14 | 2 | 6 | 7 | 5 |
| intent | What the enemy shows: its move this round, or the next | 30 | 19 | 2 | 6 | 3 | 0 |
| follower | Followers: having them, their cards, their leaving | 29 | 7 | 10 | 5 | 5 | 2 |
| road | The three roads and what they show | 29 | 7 | 11 | 5 | 4 | 2 |
| body | Body: how much is left, or the greatest | 24 | 6 | 2 | 6 | 4 | 6 |
| ending | How a fight ends: slain, broken, yielded, ransomed | 22 | 8 | 3 | 4 | 7 | 0 |
| law | The law of the place | 20 | 8 | 5 | 4 | 2 | 1 |
| nerve | Nerve: having it, spending it, lacking it | 19 | 8 | 2 | 1 | 7 | 1 |
| gear | Other gear, or a set | 14 | 2 | 1 | 2 | 4 | 5 |
| none | Nothing: a plain number | 11 | 11 | 0 | 0 | 0 | 0 |
| attr | One of the five attributes | 10 | 4 | 3 | 1 | 0 | 2 |
| quest | An ambition, an oath, a debt, a hunt | 6 | 0 | 0 | 3 | 2 | 1 |

Commonest pairings (reads → does), to be avoided in new entries: burden → burden (45), coin → trade (33), place → trade (31), place → cost (30), burden → cost (30), keyword → cost (25), place → hunted (22), burden → trade (22), deck → cost (21), burden → ward (21), deck → deckwork (21), place → door (20).

Of 306 possible pairings, 249 are used. 50 are used exactly once.

### Where rewards come from

| Source | Meaning | Entries |
|---|---|---|
| spoils | Spoils of an ordinary fight | 105 |
| boss | Taken from the boss of a place, at the way out | 64 |
| door | Behind one of three doors | 120 |
| shop | Bought at a stall, a smith, or a fence | 81 |
| service | Given or done at a single-service step | 96 |
| unknown | Found in an unknown step | 42 |
| venture | A find in a venture | 36 |
| quest | The reward of a quest | 33 |
| start | May be chosen at the start of a run | 15 |

### Where rewards fit

| Family | Entries that name it | Of which rare or better |
|---|---|---|
| town | 129 | 23 |
| hold | 91 | 31 |
| holy | 70 | 17 |
| wild | 57 | 14 |
| ruin | 44 | 18 |
| war | 99 | 31 |
| under | 22 | 4 |
| water | 18 | 10 |
| uncanny | 42 | 21 |
| outcast | 75 | 18 |
| any | 30 | 11 |

### Keys

Plain words a door, an event, or a law can ask for. Carrying an entry with the key opens what asks.

| Key | Meaning | Carried by |
|---|---|---|
| light | A light that lasts | Firebrand, Hooded Lantern, Wisp-Jar, Grave Candle, Bundle of Torches, The Torchbearer, The Candle-Bearer |
| dig | Can dig | Sexton’s Shovel, The Sexton, Vow to Bury the Dead |
| force | Can break a thing open | Woodsman’s Axe, Crowbar, The Ram’s Head, The Ox, Siege-Craft |
| climb | Can climb or cross a gap | Miner’s Crampons, Grapnel |
| lock | Can open a lock | Gaoler’s Keys, The Thirteenth Key, Light-Fingers |
| read | Can read and reckon | Tally Sticks, Boundary Chain, Chest of Books, The Tax Roll, Thief-Taker’s Book, The Witchfinder’s List, Map of the Old Road, Counting-House Ledger, Letter of Credit, The Black Charter, The Runaway Novice, The Abbess in Exile, The Hungry Clerk, Lettered, Reckoner, Illuminate |
| writ | Carries a writ, a seal, or a pardon | Herald’s Tabard, Blank Writs, A Lady’s Letters, The Abbot’s Seal Matrix, Unsigned Pardon, Bundle of Indulgences, The Regent’s Signet, Letter of Credit, Indenture, Dead Man’s Last Letter, Guild Papers, Deed to Somewhere, The Black Charter, The Hungry Clerk, Forge a Writ |
| hidden | Hides what is carried | Regicide’s Dirk, Smuggler’s Cloak, Lazar’s Robe, Death Mask, Relic-Thief’s Sack, The Quiet Woman |
| blade | A cutting edge to hand | Arming Sword, Woodsman’s Axe, Butcher’s Falchion, Great Sword of War, Misericord, Barrow Blade, Sword of the Order, Even-Hand, Belt Dagger, Regicide’s Dirk, The Midwife’s Knife |
| pilgrim | Passes for a pilgrim | Palmer’s Staff, Hermit’s Staff, Pilgrim’s Weeds, Palmer’s Sandals, Pilgrim’s Scrip, Pilgrim Badges, The Runaway Novice, The Palmer, Barefoot Vow, Pilgrim’s Vow |
| penitent | Passes for a penitent | Flagellant’s Flail, Hair Shirt, Sin-Eater’s Bowl, The Flagellant, Flayed Back, Vow of Poverty, Barefoot Vow, Fasting Vow |
| leper | Passes for a leper | Leper’s Clapper, Lazar’s Robe, Plague-Marked |
| knight | Passes for a knight | Sword of the Order, Blazoned Heater, The Castellan’s Shield, Gilt Spurs, The Hedge Knight, A Lord’s Hostage, The Revenant Knight |
| lawman | Passes for an officer of somebody’s law | Bailiff’s Tipstaff, Sword of Justice, Even-Hand, The Tax Roll, Thief-Taker’s Book, The Witchfinder’s List, The Regent’s Signet, The Black Charter, King’s Man |
| outlaw | Known to outlaws as one of theirs | The Beggar King’s Mark, The Outlaw Chief, Forsworn, Wolf’s-Head |
| dead | The Dead take you for their own | Winding Sheet, The Revenant Knight, The Grave-Bride |
| holy | Carries something a shrine wants | Saint’s Finger, Saint’s Reliquary, Altar Stone, Parish Bell, Painted Saint, The Saint’s Tongue, The Abbot’s Seal Matrix, Stolen Chalice, The Bishop’s Crozier, Weeping Icon, The Hedge-Priest, The Relic-Thief, The Fallen Paladin, The Abbess in Exile |
| poison | Carries poison | Hemlock Vial, The Quiet Woman |
| healer | Can dress a wound | Field Surgeon’s Roll, The Camp Follower, The Herb-Wife, The Plague Doctor, The Bog Witch, Leechcraft |
| speaker | Somebody who can speak for you | The Saint’s Tongue, Liar’s Tongue, The Alewife, The Free Lance, The Hedge-Priest, The Fool, The Heretic Preacher, The Duellist’s Second, The Hedge Knight, The Abbess in Exile, A Lord’s Hostage, The Hungry Clerk, Known Oathkeeper |
| bearer | Somebody who can carry | Handcart, The Ox, The Squire, The Pedlar, The Banner-Bearer, The Fallen Paladin |
| thief | Somebody who can steal | Hand of Glory, Relic-Thief’s Sack, The Gutter Boy, Light-Fingers, The Relic-Thief |
| scout | Somebody who goes ahead | Outrider’s Boots, The Stray Hound, The Hound-Keeper, The Poacher’s Daughter, The Deserter, The Outlaw Chief |
| shot | Can strike at a distance | Ash Spear, Hunting Bow, Marcher’s Longbow, Arbalest, Hand Gonne, Brace of Javelins, The Poacher’s Daughter |
| noise | Can be heard a mile off | Hand Gonne, Leper’s Clapper, War Horn, Parish Bell, The Ram’s Head, The Drowned Bell, The Fool |
| fire | Can set a fire | Hand Gonne, Firebrand, Bundle of Torches, Keg of Lamp Oil, The Charcoal-Burner |
| witch | Knows the old trade | Hag-Fork, The Night Mother’s Distaff, Hag-Stone, Hand of Glory, The Night Mother’s Tooth, Witch-Bottle, Poppet, Black Candle, Gallows-Mandrake, The Fen-King’s Ring, The Midwife’s Knife, The Herb-Wife, The Candle-Bearer, The Bog Witch, Small Words, Witch-Named, Take It Off You |
| coinless | Carries no coin | Vow of Poverty |

### Upgrading cards

Every card has one upgraded form, and a card is upgraded once (Master-Stroke is the single exception in the list).

How to write the upgraded form:

1. First choice: change the cost (2 to 1, 1 to 0, or free under a condition).
2. Second: add a keyword that changes when it is played (Held, Litany, Thrown).
3. Third: remove the drawback or widen the condition.
4. Last: a bigger number, and then by about a third, not by one.
5. Never let the upgrade remove the decision the card asked for.

The roads to an upgrade in this catalogue:

| Entry | Kind | The road |
|---|---|---|
| Temper | service | Coin, at a smith: attacks and guards |
| Illuminate | service | Coin or patience, at a scribe: tricks and curses |
| Keep Vigil | service | A night without rest, at a shrine: Oaths, Litanies, companions |
| The Master’s Bout | service | Body, in a yard: a card you played in your last fight |
| Steep | service | Free, at a witch: and another card is soured |
| Melt Down | service | A piece of gear, at a smith: two cards |
| School a Follower | service | Wages, anywhere with a teacher: a follower’s card |
| Palimpsest | service | Moves an upgrade from one card to another |
| Field Anvil | relic | A relic: one upgrade a place, in place of resting |
| The Journeyman Smith | follower | A follower: one upgrade every second place, five in all |
| Practised Hand | boon | A training: the card you played six times in a place |
| Vow of the Narrow Road | boon | A vow: one upgrade for every card reward refused |
| Anointed | boon | A blessing: every Oath counts as upgraded, until a Foul card |
| Master-Stroke | boon | A legendary training: one card upgraded twice |
| Indenture | relic | A relic: free the bound follower and their cards are upgraded |
| Blood-Brother | boon | A vow: the sworn follower’s cards are upgraded |

### Effect ideas not yet used

50 ideas that no entry above uses.

**Gear**

- A cloak under which the first card you play in a fight counts as every type at once.
- A closed helm that hides your state: enemies whose moves read your Wounds, your Body or your purse cannot read them.
- A weapon that takes a notch for each different nature it has killed, and deals 1 more for each notch.
- A shield that sends shot back: a shot or thrown move it stops entirely is dealt to the enemy.
- Boots that walk a place backwards: the boss stands at the gate at the gate’s level, and the gate enemy at the way out at the boss’s.
- A charm that feeds on broken enemies: when one breaks, gain Guard equal to the Fear that was on it, kept into the next fight.
- A weapon whose card is a different card in every family of place.
- A ring that makes every Unplayed effect happen twice.
- A scaling ladder in the pack: in a hold you come in at the second step, and the gate enemy is met later from behind, with no Guard.
- A sand-glass charm: Weariness comes at round 5 for both sides, and for the enemy it is a lost move.
- A staff-sling that reads Nerve: every Nerve you spend also deals 5.
- A livery coat: you count as one of the band you are fighting until you first strike, and it loses its first round.
- A scold’s bridle: put on a broken enemy, he cannot give warning, and the next fight in the place starts with the enemy unready.
- A boss’s own card as spoils: in place of his gear, take the move he beat you with into your deck, with an upgraded form of its own.

**Relics**

- A caged finch: under the ground every unknown step is shown, until the air kills it and a Dread joins your deck.
- A millstone: twice heavy, and worth 90 coin to the first town at late depth that has lost its mill.
- A chess set: before each boss, a game played as a wager shows two of his moves, or loses you a piece of gear.
- A saint’s foot that chooses your road for you, and heals you at every gate you did not choose.
- A sealed letter you are paid, at the tenth gate, for never having opened; every gate before it offers a reason to.
- The hangman’s ledger: the crown pays 2 coin for every enemy killed and nothing for any spared.
- A jar of leeches: Bleed put on you by an enemy heals you at the end of the fight in place of harming you during it.
- A map with a hole burned in it: one family of place is never offered again, and another is offered twice as often.
- Half a tally stick: somebody in the realm owes you. Find the other half at a stall and collect.
- A skep of bees on your back: heavy, honey at every rest, and any enemy that closes with you takes 2.
- A mangonel’s throwing arm: heavy, worth 40 coin in any siege camp, and one stone’s worth of ruin to a hold’s boss if you carry it to his wall.

**Followers**

- The twin of an enemy you killed, who does not know it was you. Their card grows every place. So does what they have worked out.
- A hangman’s widow who knows every knot: Irons never hold, and she leaves if you hand anybody to the law.
- One who speaks with the Dead: against a Dead enemy the first round may be a deal in place of a round of fighting.
- A wet-nurse with somebody’s heir: every hold reacts to the child, one way or the other, and you do not know which until the gate.
- A mute bell-ringer whose card can be played only in a round where it is the single card you play, and is worth three.
- A debtor working off what he owes you: free, weak, better every place, and gone when the sum is worked off unless you forgive it first.
- A rival who travels with you and takes the door you did not. At some gate, one of you bars the other’s road.
- Two men and a small mangonel: a companion card that winds up as an enemy does, and lands next round for a great deal.

**Boons, scars and traits**

- A reputation that holds only in the family of place where it was earned, and counts double there.
- A second ambition, carried beside the first: finish one and the other becomes a Broken Oath.
- Moon-eyed: under the ground you see the enemy’s next two moves; in daylight, none in the first round.
- A vow never to strike first: 5 Guard at the start of every round until the enemy has attacked, and no attack card before then.
- Either-handed: the first card of a round costs 1 less if its type differs from the first card of the round before.
- Excommunicate: holy places are closed to you, and no law of an uncanny place binds you.
- A scar placed by the blow that made it: one attribute counts 2 higher and another 1 lower, decided by what the enemy was doing.
- A blessing that passes to whoever kills you: something for the next run to hunt.
- A favour owed by a boss you spared: once, in a later boss fight, his own card is in your hand.

**Services**

- A ransom-broker: sell a prisoner now for less, or buy back a follower who was taken.
- A map-maker: pay to see the roads after next, two choices ahead.
- A condemned man who, for 10 coin to his widow, takes one of your burdens to the gallows with him.
- A confessor who never lifts a burden and always changes it: Guilt for Dread, Dread for Debt, Debt for a Promise.
- A brander: burn a reputation in as a scar. It can never be lost, and counts double.
- A broker who buys an upgrade back off a card for half its price.
- An armourer’s fitting: move one piece of gear to a different slot, at a cost to what it does.
- A bone-setter who breaks a scar back into a Wound, which a leech can then mend.

### The glossary the entries lean on

- **place.** A place, or a stay: everything from the fight at the gate to the boss at the way out. “At each gate” means once per place, on arriving.
- **boss.** The harder fight at the way out of a place. Every place ends with one.
- **danger.** One danger, or one level, is one enemy level as fight.js counts it.
- **depth.** Early is places 1 to 4 of a run, mid is 5 to 10, late is 11 and after. A reward’s depth is when it may first be offered.
- **heavy.** You can carry one heavy thing, and one more for every 2 Might. A follower who carries takes one off your count. For each heavy thing over the count you draw 1 card fewer in the first round of every fight.
- **wages.** Followers are paid at each gate. Unpaid, a follower’s cards cost 1 more Effort for that place; unpaid at two gates running, they leave.
- **limit.** You may keep 1 follower, and 1 more for every 2 Presence (world.js).
- **absent.** An absent follower waits outside: their cards are out of the deck and what they do outside fights is not done.
- **odds.** A step of odds is 15 in the hundred, on any check.
- **upgrade.** Every card has an upgraded form, given in `up`. A card can be upgraded once. Signature cards (from gear, followers and traits) can be upgraded like any other, and the upgrade stays with the thing or the person.
- **worth.** No card here is too weak for a place in the deck. The going rate is about 4 for nothing, 7 for 1 Effort, 16 to 18 for 2. A card may be conditional; when its condition holds it clearly beats that rate.
- **goods.** Goods are a stock in the pack: a number of uses, each a Used up card or a deed outside a fight. The pack slot holds one tool; goods ride with it.
- **twoHands.** A two-handed weapon closes the off-hand slot while it is carried.
- **keys.** A key is a plain word (light, dig, pilgrim, writ) that a door, an event, or a law may ask for. Carrying the thing opens what asks.
- **lawVerbs.** For rewards, a law does one or more of four things: it forbids (a card type, a deed), it levies (coin, Body, a card, at the gate or the way out), it grants (a clause you may use once in the stay), or it bends fights (how they end, how long they last). A reward that speaks of the law names which of these it touches.
- **cardTier.** The five tiers are for rewards. A card’s own tier is still the catalogue’s: 0 Common, 1 Uncommon, 2 Rare, 3 Burden; a legendary or mythic reward’s card is filed Rare until cards have higher tiers. Burden cards that a reward adds have an upgraded form too.
- **legendary.** A legendary is named, and there is one copy in a run. It comes mainly from bosses, partings and quests. A long run should meet one or two. Its cost can be managed, never removed.
- **mythic.** A mythic is one of a kind and changes how the rest of the run is played. About one entry in fifty. It is never sold, and its cost cannot be bought off.

### Open questions

- The law of the place is read through four verbs (forbids, levies, grants, bends fights). The place catalogue’s laws are richer than that; each reward that names the law should be checked against the laws as written.
- Helms, gauntlets and cloaks are filed under body and off hand, with altSlot naming the slot they would move to if head, hands and back are split off.
- Depth bands and “one danger” are defined in RULES because no prototype defines them yet.
- Renown (the Name stat of the last playable) is not used here: reputations do its work.
- Kept Guard (The Standing Wall, Arming Doublet) and steady upgrade engines (Field Anvil, the Journeyman Smith, Practised Hand) are the likeliest things to break the numbers.
- A few entries move a fight without removing one (Herald’s Tabard, War Horn). They were written to respect the rule that combat is not optional; they should be the first tested against it.
- Legendary and mythic pieces have no rank picture: the art manifest stops at rare.

## Gear

Worn or carried in a slot. One thing to a slot, so every piece is a choice against the piece it replaces.

### Hand (27)

- **Arming Sword** · Common · 8 coin · picture `arming-sword` · `arming-sword`  
  *Nobody ever wrote a song about one. Nobody needed to.*  
  Your attacks deal 1 more.  
  Shown as: A plain blade: a little more from every blow.  
  Fits any · any · from spoils, shop, start · reads none · does number · keys blade
- **Woodsman’s Axe** · Common · 7 coin · picture `hand-axe` · `woodsmans-axe`  
  *It has opened more doors than any key in the parish.*  
  The first attack you play in each fight deals 5 more. Breaks a door, a chest, or a palisade where one stands in the way.  
  Shown as: One good opening blow, and a way through wood.  
  Fits wild, town, outcast · any · from spoils, shop · reads none · does number, door · keys force, blade
- **Nailed Cudgel** · Common · 6 coin · picture `cudgel` · `nailed-cudgel`  
  *Carpentry, of a kind.*  
  Your attacks that cost 0 deal 2 more.  
  Shown as: Makes the cheap blows count.  
  Fits town, outcast, wild · early · from spoils · reads deck · does number
- **Ash Spear** · Common · 8 coin · picture `spear` · `ash-spear`  
  *The first one to arrive is the only one that matters.*  
  In the first round of every fight your attacks deal 3 more.  
  Shown as: Strong at the start of a fight, plain after.  
  Fits war, hold, wild · any · from spoils, shop · reads none · does number · keys shot
- **Palmer’s Staff** · Common · 7 coin · picture `pilgrim-staff` · `palmers-staff`  
  *It has walked farther than you have. It complains less.*  
  Your guard cards block 1 more. You pass for a pilgrim.  
  Shown as: A little shelter, and a pilgrim’s welcome.  
  Fits holy, wild · any · from door, shop, start · reads none · does number, door · keys pilgrim
- **Thresher’s Flail** · Common · 8 coin · picture `flail` · `threshers-flail`  
  *Made for wheat. Wheat does not duck.*  
  Your attacks that cost 2 or more deal 2 more.  
  Shown as: Rewards the heavy blows.  
  Fits town, war, outcast · any · from spoils · reads deck · does number
- **Hunting Bow** · Common · 9 coin · two-handed · picture `longbow` · `hunting-bow`  
  *It was a deer’s problem before it was anybody else’s.*  
  Takes both hands. Adds Loose to your deck.  
  Card: **Loose** (attack, 1 Effort). Deal 7. In the first round of a fight, deal 11 instead. *Upgraded:* Deal 7. In the first round of a fight, deal 11 instead and it costs 0.  
  Shown as: A shot before they close. Takes both hands.  
  Fits wild · any · from spoils, shop, door · reads none · does card · keys shot
- **Rust Mace** · Common · 8 coin · picture `mace` · `rust-mace`  
  *The rust is somebody else’s.*  
  Your attacks ignore 2 Armour.  
  Shown as: Good against anything that came dressed for it.  
  Fits war, ruin, hold · any · from spoils, venture · reads keyword · does number
- **Butcher’s Falchion** · Uncommon · 18 coin · picture `falchion` · `butchers-falchion`  
  *A trade tool. The trade changed.*  
  Whenever the enemy loses Body to Bleed, you gain that much Guard.  
  Shown as: Turns their bleeding into your shelter.  
  Fits town, war, outcast · any · from spoils, shop · reads keyword · does trigger, convert · keys blade
- **Great Sword of War** · Uncommon · 20 coin · two-handed · picture `greatsword` · `great-sword-of-war`  
  *Too long for a doorway. Fight outside.*  
  Takes both hands. When the first card you play in a round is an attack that costs 2 or more, it deals 6 more.  
  Shown as: Open the round with a heavy blow and it lands heavier. Takes both hands.  
  Fits war, hold · mid · from spoils, boss, shop · reads deck, type · does trigger · keys blade
- **Morningstar** · Uncommon · 18 coin · picture `morningstar` · `morningstar`  
  *It does not need to hit twice. They watch it the second time.*  
  When a single attack of yours takes 10 or more from the enemy’s Body, the enemy gains 3 Fear.  
  Shown as: One hard blow and they start counting the cost.  
  Fits war, hold · any · from spoils, shop · reads keyword · does trigger
- **Marcher’s Longbow** · Uncommon · 20 coin · two-handed · picture `longbow` · `marchers-longbow`  
  *Drawn to the ear by someone who had been told who to expect.*  
  Takes both hands. Adds Marked Shot to your deck.  
  Card: **Marked Shot** (attack, 1 Effort). Deal 7. If the road showed you this enemy plainly, deal 12 instead. *Upgraded:* Deal 8, or 13 if the road showed you this enemy plainly. Held.  
  Shown as: Pays you for choosing a road where the enemy was shown.  
  Fits wild, war, hold · any · from spoils, boss, shop · reads road · does card · keys shot
- **Hag-Fork** · Uncommon · 18 coin · picture `hex-staff` · `hag-fork`  
  *Cut from a tree nobody would hang washing on.*  
  Your curse cards give 1 more Hex. While the enemy has 8 or more Hex, your guard cards block 3 more.  
  Shown as: Curses bite deeper, and a well-cursed enemy is easier to hold off.  
  Fits uncanny, wild, outcast · any · from spoils, door · reads type · does number, trigger · keys witch
- **Bailiff’s Tipstaff** · Uncommon · 16 coin · picture `cudgel` · `bailiffs-tipstaff`  
  *The crown on the end is brass. It still counts.*  
  You cannot slay with it: an enemy that would die is left at 1 Body and breaks. A broken enemy pays 5 coin more. The Dead and the Fearless do not break, and your attacks deal 2 less to them.  
  Shown as: Nobody dies, everybody pays. Useless against what cannot be frightened.  
  Fits town, hold · any · from spoils, shop (The Bailiff’s Men) · reads ending, nature · does ender, trade · keys lawman
- **Misericord** · Uncommon · 16 coin · picture `stiletto` · `misericord`  
  *Mercy, in the old sense: quick.*  
  Adds Mercy Stroke to your deck.  
  Card: **Mercy Stroke** (attack, 0 Effort). Deal 5. An enemy with no Guard and 12 Body or less is slain. *Upgraded:* Deal 5. An enemy with no Guard and 16 Body or less is slain. Held.  
  Shown as: A finishing stroke for an enemy already failing.  
  Fits any · any · from spoils, shop · reads body · does card, ender · keys blade
- **Barrow Blade** · Uncommon · 22 coin · picture `arming-sword` · `barrow-blade`  
  *Green with a rust that is not rust.*  
  Your attacks deal 2 more, and 4 more to the Dead. When you enter a holy place, lose 1 Nerve.  
  Shown as: A grave-blade: the Dead feel it. So does consecrated ground.  
  Fits ruin, under, uncanny · any · from venture, boss · reads nature, place · does number, cost · keys blade
- **Sergeant’s Halberd** · Uncommon · 20 coin · two-handed · picture `halberd` · `sergeants-halberd`  
  *Three tools on one pole, and a use for each.*  
  Takes both hands. Adds Hook the Leg to your deck.  
  Card: **Hook the Leg** (attack, 1 Effort). Deal 6. If the enemy is winding up, the number to Spoil falls by 6. *Upgraded:* Deal 6. If the enemy is winding up, the number to Spoil falls by 8 and you draw 1 card.  
  Shown as: Makes a wind-up easier to spoil. Takes both hands.  
  Fits hold, war · any · from spoils, shop (The Sergeant-at-Arms) · reads keyword, intent · does card
- **Hermit’s Staff** · Uncommon · 16 coin · picture `pilgrim-staff` · `hermits-staff`  
  *He hit nobody with it for thirty years. It was a near thing.*  
  In a round where you play no attack, your guard cards block 3 more and each Litany card grows by 1 more.  
  Shown as: Rewards a round spent without striking.  
  Fits holy, wild · any · from door, spoils (The Mad Hermit) · reads type, keyword · does trigger · keys pilgrim
- **Long Spear** · Uncommon · 18 coin · picture `spear` · `long-spear`  
  *Twice the reach, half the argument.*  
  Counter on an enemy’s move costs you 2 less Body for each attack. In the first round the enemy’s attack loses 3.  
  Shown as: Keeps a dangerous enemy at the far end.  
  Fits war, hold, wild · any · from spoils, shop · reads keyword, intent · does ward, number
- **Arbalest** · Rare · 42 coin · two-handed · picture `crossbow` · `arbalest`  
  *A winch, a hook, and a long minute of your life.*  
  Takes both hands. Adds Quarrel to your deck.  
  Card: **Quarrel** (attack, 2 Effort). Deal 16, through Guard and Armour. Then it must be spanned: it goes to the bottom of your deck, not the discard. *Upgraded:* Deal 16, through Guard and Armour. It goes to your discard like any other card.  
  Shown as: A bolt that nothing stops, and a long wait for the next.  
  Fits hold, war · mid · from shop, boss · reads keyword, deck · does card, cost · keys shot
- **Hand Gonne** · Rare · 44 coin · `hand-gonne`  
  *An iron pot on a stick. The priest calls it the devil’s, from afar.*  
  Adds Give Fire to your deck. After a fight where it was fired, the next enemy in this place has heard it and starts with 6 Guard.  
  Card: **Give Fire** (attack, 2 Effort). Once in a fight. Deal 14, through Guard and Armour, and the enemy gains 5 Fear. One time in four it only smokes: the Fear lands, the shot does not. *Upgraded:* Once in a fight. Deal 14, through Guard and Armour, and the enemy gains 5 Fear. In the first round it never fails.  
  Shown as: Thunder that frightens more than it kills, and tells the country you are here.  
  Fits war, hold, town · late · from shop, boss · reads keyword, nature · does card, cost · keys shot, noise, fire  
  Note: The one powder weapon in the list. It is crude, unreliable, and loud, and should stay that way.
- **Sword of the Order** · Rare · 40 coin · picture `arming-sword` · `sword-of-the-order`  
  *The order is gone. The sword has not been told.*  
  Your Oath cards deal 3 more and block 3 more. If you play a Foul card, the blade breaks and is gone.  
  Shown as: Makes a sworn deck stronger, and will not survive one dishonest blow.  
  Fits holy, hold, ruin · mid · from boss, quest, door · reads keyword · does number, cost · keys knight, blade
- **Flagellant’s Flail** · Rare · 38 coin · picture `flail` · `flagellants-flail`  
  *It has only ever been used on one man at a time.*  
  Your attacks deal 4 more. At the end of each round, lose 2 Body for each attack card Unplayed in your hand.  
  Shown as: A great deal more from every blow, and a price for every blow withheld.  
  Fits holy, outcast · any · from spoils, door · reads keyword, type · does number, cost · keys penitent
- **The Headsman’s Axe** · Legendary · 80 coin · two-handed · picture `great-axe` · `headsmans-axe`  
  *It was never meant for anyone who could move.*  
  Takes both hands. Your attacks count double toward Spoil. When you spoil a move, you have 1 more Effort next round. Your guard cards block 2 less.  
  Shown as: Built to stop a wind-up dead. Poor at anything else.  
  Fits town, hold, war · mid · from boss (The Headsman) · reads keyword, intent · does rule, trigger, cost
- **The Night Mother’s Distaff** (best) · Legendary · 80 coin · picture `hex-staff` · `night-mothers-distaff`  
  *She spins. Nobody asks what from.*  
  At the end of each round the enemy gains 2 Hex for each burden in your hand. Your attacks deal 2 less.  
  Shown as: Your burdens become their curse. A poor thing to hit with.  
  Fits uncanny, outcast · mid · from boss (The Night Mother) · reads burden · does trigger, burden, cost · keys witch
- **Sword of Justice** · Legendary · 85 coin · two-handed · picture `greatsword` · `sword-of-justice`  
  *Blunt at the tip. It was never made to thrust.*  
  Takes both hands. Any attack of yours that lands on an enemy at or below a third of its greatest Body slays it. Your attacks that cost 0 deal nothing. Nobody it slays pays a ransom.  
  Shown as: Ends a failing enemy at a stroke. No use for quick work, and it takes no prisoners.  
  Fits town, hold · late · from boss · reads body, ending, deck · does ender, cost · keys lawman
- **Even-Hand** (best) · Mythic · not sold · picture `arming-sword` · `even-hand`  
  *The Justiciar’s sword. It has never struck first, and never failed to answer.*  
  Any attack card may be played as a guard for the same number, and any guard card as an attack. You cannot play a card as an attack in a round where the enemy shows no attack.  
  Shown as: Every blow is a shield and every shield a blow. It only answers; it never begins.  
  Fits any · late · from quest · reads type, intent · does rule, cost · keys lawman, blade · quest `the-justiciars-circuit`  
  Note: Mythic. It doubles the worth of every attack and guard in the deck, and takes away every round the enemy spends winding up, cursing, or calling. Spoil builds cannot use it; counter-fighters become something else.

### Off hand (20)

- **Round Shield** · Common · 8 coin · picture `round-shield` · `round-shield`  
  *Lime-wood and a boss. It asks only to be between you and it.*  
  Start every fight with 5 Guard.  
  Shown as: Shelter for the first exchange.  
  Fits any · any · from spoils, shop, start · reads none · does number
- **Belt Dagger** · Common · 6 coin · picture `dagger` · `belt-dagger`  
  *Everybody has one. That is rather the point.*  
  In a round where you play both an attack and a guard, your attacks deal 2 more.  
  Shown as: A little extra for fighting with both hands.  
  Fits any · any · from spoils, shop · reads type · does number · keys blade
- **Mail Mitten** · Common · 8 coin · would move to hands · picture `gauntlet` · `mail-mitten`  
  *You can catch a blade in it. Once is usually enough.*  
  The first time in each fight that your Guard stops an attack entirely, the enemy’s next attack loses 4: you had hold of the blade.  
  Shown as: A full block spoils the blow that follows it.  
  Fits war, hold · any · from spoils, shop · reads intent · does trigger
- **Firebrand** · Common · 6 coin · picture `torch` · `firebrand`  
  *Light, heat, and a short argument.*  
  A light that lasts. Adds Brand in the Face to your deck.  
  Card: **Brand in the Face** (trick, 1 Effort). Gain 5 Guard. The enemy gains 1 Fear, or 4 if it is one of the Dead. *Upgraded:* Gain 5 Guard. The enemy gains 1 Fear, or 4 if it is one of the Dead. Costs 0.  
  Shown as: Light to see by, and something the Dead back away from.  
  Fits under, ruin, wild · any · from shop, door, spoils · reads nature · does card, door · keys light, fire
- **Mantlet** · Common · 9 coin · picture `pavise` · `mantlet`  
  *A door with a handle. It has stopped better men than its owner.*  
  Adds Behind the Boards to your deck.  
  Card: **Behind the Boards** (guard, 1 Effort). Gain 8 Guard. Held. *Upgraded:* Gain 8 Guard. Held. Half of the Guard left when the round ends stays with you.  
  Shown as: A wall you can keep ready in your hand.  
  Fits war, hold · any · from spoils, shop · reads keyword · does card
- **Blazoned Heater** · Uncommon · 20 coin · picture `heater-shield` · `blazoned-heater`  
  *Somebody’s arms. People look twice before asking whose.*  
  Your guard cards block 2 more. Enemies who Serve a lord know the arms: they break 4 Body sooner. You pass for a knight until somebody asks you to prove it.  
  Shown as: A good shield, and a borrowed name on the front of it.  
  Fits hold, war, town · any · from spoils, boss, shop (The Hedge Knight) · reads nature · does number, ender, door · keys knight
- **Locking Gauntlet** (best) · Uncommon · 20 coin · would move to hands · picture `gauntlet` · `locking-gauntlet`  
  *It does not let go. You may, when it lets you.*  
  At the end of each round, one card of your choice stays in your hand as if it were Held (you draw one fewer next round).  
  Shown as: Keep the card you need for the round you need it.  
  Fits hold, war · any · from shop, boss, spoils · reads keyword, deck · does rule
- **Quiver of Broadheads** · Uncommon · 16 coin · picture `quiver` · `quiver-of-broadheads`  
  *Barbed. Taking one out is the surgeon’s problem.*  
  The card of a bow or a crossbow in your hand slot gives 4 Bleed when it lands on Body. With no bow it is only arrows: worth 8 coin.  
  Shown as: Makes a bow’s shot bleed. Nothing without the bow.  
  Fits wild, war · any · from spoils, shop · reads gear, keyword · does trigger
- **Linden Shield** · Uncommon · 14 coin · picture `round-shield` · `linden-shield`  
  *Made to be broken, like a promise at a siege.*  
  Once: when a round’s losses would Wound you, the shield takes all of that round’s harm and splits. A smith mends it for 6 coin.  
  Shown as: Saves you once from the worst round of a fight, then needs a smith.  
  Fits any · any · from shop, spoils · reads burden · does ward, charge
- **Spiked Buckler** · Uncommon · 18 coin · picture `buckler` · `spiked-buckler`  
  *A small shield with an opinion.*  
  When your Guard stops an enemy attack entirely, deal 4 to the enemy.  
  Shown as: A full block hits back.  
  Fits town, war, outcast · any · from spoils, shop (The Duellist) · reads intent · does trigger
- **Siege Pavise** · Uncommon · 22 coin · heavy · picture `pavise` · `siege-pavise`  
  *You do not carry it. You stand it up and live behind it.*  
  Heavy. Start every round with 4 Guard. Enemy moves that are shot or thrown deal half.  
  Shown as: A wall to stand behind. It weighs what a wall weighs.  
  Fits war, hold · any · from shop, spoils · reads intent · does number, ward, cost
- **Leper’s Clapper** · Uncommon · 14 coin · picture `bell` · `lepers-clapper`  
  *Three boards on a cord. The road empties ahead of it.*  
  You pass for a leper. A levy at a gate is waived: nobody will search you or count your purse. Prices in town are a quarter more. Outcast places treat you as their own.  
  Shown as: Nobody lays a hand on you, and nobody wants your custom either.  
  Fits outcast, town · any · from door, spoils · reads law, place · does law, trade, door · keys leper, noise
- **Brace of Javelins** · Uncommon · 16 coin · picture `spear` · `brace-of-javelins`  
  *Three. You will want four.*  
  Adds Javelin to your deck.  
  Card: **Javelin** (attack, 1 Effort). Deal 7. Thrown: deal 7. *Upgraded:* Deal 7. Thrown: deal 7, and it comes back to your new hand.  
  Shown as: A throw that also flies when you steel yourself.  
  Fits war, wild, water · any · from spoils, shop · reads nerve, keyword · does card · keys shot
- **Hooded Lantern** · Uncommon · 16 coin · picture `lantern` · `hooded-lantern`  
  *Shut, it shows nothing. That is what it is for.*  
  A light that lasts, and takes a hand. Where a column offers a choice of fights, you see the first move of each before you choose.  
  Shown as: Light, and a look at each fight on offer before you pick one.  
  Fits under, ruin, town · any · from shop, door · reads intent · does sight, door · keys light
- **Regicide’s Dirk** · Rare · 40 coin · picture `dagger` · `regicides-dirk`  
  *It has only ever been used once. Once was a great deal.*  
  Adds The Quiet Knife to your deck. Enemies who Serve a lord will not accept your yield.  
  Card: **The Quiet Knife** (attack, 0 Effort). Foul. Once in a fight. Deal 6. If the enemy shows no attack this round, deal 18 instead. *Upgraded:* Foul. Once in a fight. Deal 6, or 18 if the enemy shows no attack this round. Held.  
  Shown as: A murderer’s stroke for an enemy looking elsewhere. Sworn men must not see you use it.  
  Fits town, hold · mid · from boss, door (The Knife-Man) · reads intent, keyword, nature · does card, cost · keys blade, hidden
- **The Castellan’s Shield** · Rare · 42 coin · picture `heater-shield` · `the-castellans-shield`  
  *The third piece. He was buried without it, which was the insult intended.*  
  Your guard cards block 2 more. Start every round with 3 Guard for each of the Castellan’s pieces you wear (blade, harness, shield). His men want it back: in hold places, enemies who Serve a lord are one level higher.  
  Shown as: Part of a set that grows with each piece. Garrisons know it on sight.  
  Fits hold, ruin · mid · from boss, venture · reads gear, nature · does number, hunted · keys knight
- **Iron Hand** · Rare · 38 coin · would move to hands · picture `gauntlet` · `iron-hand`  
  *The smith who made it asked what happened to the first one.*  
  When you spend Nerve, keep one card of your choice from the hand you throw away. Your Nerve holds 1 less.  
  Shown as: Steel yourself without losing the one card that matters. Less Nerve to do it with.  
  Fits war, hold, town · any · from shop, boss · reads nerve · does rule, cost
- **Shield of the Hearth-Men** · Rare · 40 coin · picture `round-shield` · `shield-of-the-hearth-men`  
  *Painted with a hall that burned. They stood in front of it.*  
  Each companion card you play gives you 4 Guard. When a follower leaves you or dies, add a Dread to your deck.  
  Shown as: Your people shelter you when they act. Losing one of them stays with you.  
  Fits war, wild, water · mid · from boss (The Jarl and His Hearth-Men) · reads follower, type · does trigger, burden
- **Wisp-Jar** · Rare · 38 coin · picture `lantern` · `wisp-jar`  
  *The light in it was going somewhere when it was caught.*  
  A light that lasts. You have Foresight: you see the enemy’s next move as well as this one. A Dread joins your deck at the start of every fight and leaves when it ends. Ventures hold one more False Trail.  
  Shown as: Shows you what the enemy will do next. The light itself is not on your side.  
  Fits uncanny, water, wild · mid · from boss, venture (The Fen Lights) · reads intent, keyword · does sight, burden, cost · keys light
- **The Standing Wall** · Legendary · 90 coin · heavy · picture `pavise` · `the-standing-wall`  
  *The Free Company’s great pavise. Forty years in the line, never once carried backward.*  
  Your Guard is not lost when a round ends. You may play only one attack card a round. The Company wants it back: at every third gate, the Company’s men bar the road in place of whoever would have.  
  Shown as: Shelter that stays, round after round. You strike once a round, and the Company is coming for it.  
  Fits any · late · from boss (The Free Company’s Captain) · reads type · does rule, cost, hunted  
  Note: Legendary. Kept Guard is the riskiest rule in the list: it makes long fights safe. The one-attack limit and Weariness from round 7 are what hold it. It is also heavy.

### Body (20)

- **Gambeson** · Common · 8 coin · picture `gambeson` · `gambeson`  
  *Thirty layers of linen and other people’s sweat.*  
  Your greatest Body is 3 higher.  
  Shown as: A little more of you to lose.  
  Fits any · any · from spoils, shop, start · reads none · does number
- **Kettle Helm** · Common · 8 coin · would move to head · picture `kettle-helm` · `kettle-helm`  
  *It also boils water. Not at the same time.*  
  You are Wounded at 8 Body lost in a round, not 7.  
  Shown as: Harder to Wound.  
  Fits war, hold · any · from spoils, shop · reads burden · does ward
- **Traveller’s Cloak** · Common · 6 coin · would move to back · picture `cloak` · `travellers-cloak`  
  *Wool, grease, and the smell of every inn since.*  
  Whenever you rest, heal 2 more. A False Trail in a venture costs you nothing the first time: you have slept in worse.  
  Shown as: Better rest, and harder to lead astray.  
  Fits wild, water, town · any · from shop, spoils, start · reads none · does number, ward
- **Mail Coif** · Common · 9 coin · would move to head · picture `mail-coif` · `mail-coif`  
  *Nobody looks clever in one. Everybody looks alive.*  
  The first enemy attack in each fight loses 4.  
  Shown as: Blunts the opening blow.  
  Fits war, hold · any · from spoils, shop · reads intent · does ward
- **Pilgrim’s Weeds** · Common · 6 coin · `pilgrims-weeds`  
  *Grey wool and a tin shell. Stops nothing but questions.*  
  You pass for a pilgrim. Holy places take no levy from you at the gate. It is no armour at all.  
  Shown as: Opens holy doors. Turns no blades.  
  Fits holy · any · from door, shop · reads law, place · does door, law · keys pilgrim
- **Brigandine** · Uncommon · 20 coin · picture `cuirass` · `brigandine`  
  *Plates riveted inside velvet. The velvet was a mistake.*  
  Start every round with 2 Guard, or 5 if you played no attack last round.  
  Shown as: Rewards a patient round with a safer one.  
  Fits war, hold, town · any · from shop, spoils · reads type · does trigger
- **Arming Doublet** · Uncommon · 18 coin · picture `gambeson` · `arming-doublet`  
  *Laced so tight you stand up straight whether you mean to or not.*  
  When a round ends, keep up to 4 of the Guard you have left.  
  Shown as: A little of your shelter carries over.  
  Fits hold, war, town · any · from shop, spoils · reads type · does rule
- **Smuggler’s Cloak** · Uncommon · 16 coin · would move to back · picture `cloak` · `smugglers-cloak`  
  *More pockets inside than a cloak has any honest need of.*  
  One thing you carry is hidden: a wanted relic of your choice is not looked for, and any levy counted on what you carry misses 10 coin.  
  Shown as: Hides one thing from the law and from whoever wants it.  
  Fits town, water, outcast · any · from shop, door · reads law · does law, ward · keys hidden
- **Great Helm** · Uncommon · 20 coin · would move to head · picture `great-helm` · `great-helm`  
  *A bucket with a slit. The world goes away, with most of the blows.*  
  You are Wounded at 10 Body lost in a round, not 7. In the first round of every fight you do not see the enemy’s move.  
  Shown as: Very hard to Wound. You go into every fight half blind.  
  Fits war, hold · any · from spoils, shop · reads intent, burden · does ward, cost
- **Faceless Barbute** · Uncommon · 18 coin · would move to head · picture `barbute` · `faceless-barbute`  
  *There is a man in there. He would rather you were not sure.*  
  Your cards that give Fear give 2 more. In a deal your Presence counts 1 lower: nobody bargains with a face they cannot see.  
  Shown as: More frightening in a fight. Harder to trust across a table.  
  Fits war, outcast · any · from spoils, shop · reads keyword, attr · does number, cost
- **Munition Plate** · Uncommon · 22 coin · picture `cuirass` · `munition-plate`  
  *Made by the hundred for men of no particular shape.*  
  Every enemy attack of 6 or less loses 3. Anything heavier comes through whole.  
  Shown as: Turns the small blows and none of the big ones.  
  Fits war, hold · any · from spoils, shop · reads intent, nature · does ward
- **Sapper’s Helm** · Uncommon · 16 coin · would move to head · picture `kettle-helm` · `sappers-helm`  
  *Wide brim. Things fall on sappers.*  
  Rockfall in a venture does not hurt you. In under places you start every fight with 4 Guard. Enemy moves that are shot, thrown or dropped lose 4.  
  Shown as: Made for the mine and the wall-foot.  
  Fits under, war · any · from spoils, shop, venture · reads place, intent · does ward, number
- **Hair Shirt** · Uncommon · 14 coin · `hair-shirt`  
  *Goat hair, worn inward. The itching is the point.*  
  At the start of every fight lose 2 Body and gain 1 Nerve, even above what your Nerve holds. You pass for a penitent.  
  Shown as: Pays for Nerve with skin, every fight.  
  Fits holy, outcast · any · from door, service · reads nerve, body · does convert, door · keys penitent
- **Lazar’s Robe** · Uncommon · 14 coin · picture `cloak` · `lazars-robe`  
  *Nobody has ever checked what is under one.*  
  You pass for a leper. Enemy attacks lose 5 in the first round: nobody wants to close. No new follower will join you while you wear it, and town services with hands in them (leech, barber, bathhouse) are closed.  
  Shown as: Keeps everyone at arm’s length. Everyone.  
  Fits outcast · any · from door, spoils · reads follower, place, intent · does ward, cost, door · keys leper, hidden
- **Plate of Proof** · Rare · 44 coin · picture `cuirass` · `plate-of-proof`  
  *The dent is the armourer’s promise: he shot it himself.*  
  Every enemy attack loses 3. You draw 4 cards a round, not 5.  
  Shown as: Turns a great deal. You fight slower inside it.  
  Fits hold, war · mid · from boss, shop (The Lord’s Champion) · reads deck, intent · does ward, cost
- **Drowned Man’s Mail** · Rare · 38 coin · picture `mail-shirt` · `drowned-mans-mail`  
  *It has never dried. It will not start now.*  
  Start every round with 4 Guard. Whenever you enter a water place, a Fen-Water joins your deck.  
  Shown as: Strong mail that remembers where it was found.  
  Fits water, ruin · any · from boss, venture (The Drowned Man) · reads place · does number, burden
- **Herald’s Tabard** (best) · Rare · 40 coin · `heralds-tabard`  
  *A herald’s person is sacred. The tabard is all that says so.*  
  Once in each place you may put off the fight at the gate: you are let in under the herald’s peace, and that enemy stands beside the boss at the way out, one after the other with no rest between. If you ever play a Foul card, the tabard is void for good.  
  Shown as: Walk through the gate unfought, and pay for it at the way out.  
  Fits hold, war, town · mid · from boss, door · reads law, keyword · does road, law, cost · keys writ  
  Note: It moves a fight, it does not remove one. The place is entered at full strength and left against two enemies in a row.
- **Thorn Jack** · Rare · 38 coin · picture `gambeson` · `thorn-jack`  
  *Quilted with blackthorn. It is not kind in either direction.*  
  Whenever an enemy attack takes Body from you, the enemy gains 3 Bleed. Whenever you rest or are mended you heal 2 less.  
  Shown as: Whoever hurts you bleeds for it. It does not come off kindly.  
  Fits wild, uncanny, outcast · any · from spoils, door · reads keyword, intent · does trigger, cost
- **Winding Sheet** · Rare · 40 coin · would move to back · picture `cloak` · `winding-sheet`  
  *It was cut for somebody. They may want it back.*  
  Dread cannot join your deck. The Dead take you for their own: they do nothing in the first round. No leech will treat you, and your Presence counts 1 lower for how many followers you may keep.  
  Shown as: Nothing frightens you, and the Dead hesitate. The living keep their distance.  
  Fits ruin, under, uncanny · mid · from venture, boss · reads burden, nature, follower · does ward, cost · keys dead
- **The Hollow Mail** (best) · Legendary · not sold · picture `mail-shirt` · `the-hollow-mail`  
  *The Hollow King wore it. When they opened it, that was all there was.*  
  You cannot be Wounded. Each time you would be, your greatest Body falls by 1 instead, for good. It cannot be taken off.  
  Shown as: No Wound will ever touch you again. Something else is taken each time, and it does not come off.  
  Fits any · late · from boss (The Hollow King) · reads burden, body · does rule, convert, cost  
  Note: Legendary. The deck stays clean for the rest of the run and the body slot is closed for the rest of the run. About one point of greatest Body a hard fight: a slow death in place of a cluttered one.

### Feet (12)

- **Riding Boots** · Common · 8 coin · picture `boots` · `riding-boots`  
  *The horse is gone. The boots still expect one.*  
  When you yield, you lose a quarter of your purse, not half.  
  Shown as: Cheaper to walk away.  
  Fits any · any · from spoils, shop, start · reads ending · does ender, trade
- **Hobnailed Boots** · Common · 7 coin · picture `boots` · `hobnailed-boots`  
  *You can hear them coming. So can the caltrops.*  
  A Snare in a venture costs you nothing the first time. Caltrops Underfoot cannot join your deck.  
  Shown as: Sure footing where the ground has been prepared.  
  Fits war, under, wild · any · from spoils, shop · reads burden · does ward
- **Fen Pattens** · Common · 6 coin · `fen-pattens`  
  *Boards strapped under the foot. Graceless, and dry.*  
  Fen-Water cannot join your deck. In water places you may leave a venture after any card at no cost.  
  Shown as: Dry feet and a safe way back, where there is water.  
  Fits water, wild · any · from shop, door · reads burden, place · does ward
- **Outrider’s Boots** (best) · Uncommon · 20 coin · picture `boots` · `outriders-boots`  
  *Worn by a man paid to know what was over the hill.*  
  At the roads you see the law of each place before you choose.  
  Shown as: Know the law of a place before you walk into it.  
  Fits any · any · from spoils, shop, boss · reads law, road · does sight, law · keys scout
- **Duellist’s Pumps** · Uncommon · 18 coin · picture `boots` · `duellists-pumps`  
  *Thin soles. You feel the ground, and everything on it.*  
  Each card you play in a round after the third gives you 3 Guard. You are Wounded at 6 Body lost in a round, not 7.  
  Shown as: Shelter for a busy round. Nothing between you and a hard one.  
  Fits town, hold · any · from spoils, shop (The Duellist) · reads deck, burden · does trigger, cost
- **Gilt Spurs** · Uncommon · 22 coin · picture `boots` · `gilt-spurs`  
  *Knighthood, by the pair, from a man who asked no questions.*  
  You pass for a knight. Knights and champions offer you Terms: to first blood, the fight ends when either side has lost half its Body, and the loser pays 15 coin. Prices in town are a quarter more: they think you can pay.  
  Shown as: Men of rank treat you as one of them. So do the shopkeepers.  
  Fits hold, war, town · any · from spoils, shop (The Drunk Knight) · reads nature, keyword · does ender, door, trade · keys knight
- **Vagabond’s Boots** · Uncommon · 18 coin · picture `boots` · `vagabonds-boots`  
  *Resoled so often that nothing of the first pair is left.*  
  If you took no Wound in a place, a fourth road is offered when you leave it.  
  Shown as: Leave a place unhurt and the country opens a little wider.  
  Fits wild, outcast, town · any · from spoils, door · reads burden, road · does road
- **Miner’s Crampons** · Uncommon · 16 coin · picture `boots` · `miners-crampons`  
  *Iron teeth. The mountain has bigger ones.*  
  Once in each venture, turn a hazard you have just turned face down again and put it under the deck. You can climb what others cannot.  
  Shown as: One step back from a bad find, and a way up sheer ground.  
  Fits under, wild · any · from shop, venture · reads place · does ward, door, charge · keys climb
- **Palmer’s Sandals** · Uncommon · 16 coin · `palmers-sandals`  
  *Seven shrines in them already. The straps are newer than the soles.*  
  The first time in a run you enter each family of place, gain 1 Nerve and heal 4.  
  Shown as: Rewards new ground: every kind of place pays once.  
  Fits holy · any · from door, service, quest · reads place, road · does trigger, road · keys pilgrim
- **Deserter’s Boots** · Rare · 38 coin · picture `boots` · `deserters-boots`  
  *Very little wear on the toes. A great deal on the heels.*  
  You may yield to any enemy, even one that takes no yield, for half your purse. Each time you do, a Dread joins your deck.  
  Shown as: There is always a way out. You will not think well of yourself.  
  Fits war, wild · any · from spoils, boss (The Starved Deserter) · reads ending, coin · does ender, burden, cost
- **Hare-Skin Shoes** · Rare · 40 coin · `hare-skin-shoes`  
  *A hare runs fastest the first hundred paces. Then it is a meal.*  
  You have 2 more Effort in the first round of every fight and 1 less in the second.  
  Shown as: A furious first round and a winded second.  
  Fits wild, uncanny · any · from door, venture · reads deck · does rule, cost
- **The Restless Boots** · Legendary · not sold · picture `boots` · `the-restless-boots`  
  *Cut from the last man of the Black Pilgrimage. He was still walking.*  
  Five roads are offered, not three: the two extra lie farther off and are one danger higher. Every place loses its last place to go before the way out. They cannot be taken off while you have Nerve left.  
  Shown as: The whole country lies open to you, and you cannot stay anywhere long.  
  Fits any · late · from boss (The Black Pilgrimage) · reads road, nerve · does road, cost  
  Note: Legendary. More choice of place and less of each place: fewer doors and services per fight, so it starves a run that lives on shops and feeds one that lives on spoils and quests.

### Charm (24)

- **Tooth Charm** · Common · 7 coin · picture `tooth-charm` · `tooth-charm`  
  *A wolf’s, the seller said. It is a dog’s.*  
  Once in each fight, when a Dread is in your hand, throw it away and draw another card.  
  Shown as: Something to hold when the fright comes up.  
  Fits any · any · from spoils, shop, start · reads burden · does ward
- **Prayer Beads** · Common · 7 coin · picture `prayer-beads` · `prayer-beads`  
  *Worn smooth on one side by a thumb that was not yours.*  
  At a shrine, the first thing you ask costs 3 coin less. Once in each place, when you could rest you may pray instead: gain 1 Nerve.  
  Shown as: Cheaper shrines, and Nerve in place of sleep.  
  Fits holy · any · from shop, door, spoils · reads nerve, place · does trade, convert
- **Grave Candle** · Common · 6 coin · picture `candle` · `grave-candle`  
  *Tallow from a churchyard. Burns low and does not gutter.*  
  The Dead deal 2 less to you. It gives a light that lasts for one place, once, and is then a stub.  
  Shown as: A small comfort against the Dead, and one place’s worth of light.  
  Fits ruin, under, holy · any · from shop, venture · reads nature · does ward, charge · keys light
- **Brass Signet** · Common · 8 coin · picture `signet-ring` · `brass-signet`  
  *Some merchant’s. It still gets you served ahead of the queue.*  
  What you sell fetches half its price, not a third.  
  Shown as: Better prices when you sell.  
  Fits town · any · from spoils, shop · reads coin · does trade
- **Bent Penny** · Common · 6 coin · picture `purse` · `bent-penny`  
  *Bent for luck by someone who then lost it.*  
  Once in each place, improve one check by a step of odds after you have seen the odds.  
  Shown as: One nudge of luck in every place.  
  Fits any · any · from spoils, unknown, start · reads none · does ward, charge
- **Copper Torc** · Common · 8 coin · picture `torc` · `copper-torc`  
  *Green on the neck by evening. They follow you anyway.*  
  Each follower’s wages are 1 coin less at every gate.  
  Shown as: Cheaper company.  
  Fits wild, war, water · any · from spoils, shop · reads follower · does trade
- **Marked Ring** (best) · Uncommon · 20 coin · picture `rune-ring` · `marked-ring`  
  *Three marks. Nobody living reads them the same way.*  
  If you play cards of three different types in a round, you have 1 more Effort next round.  
  Shown as: Pays you for doing three different things in a round.  
  Fits uncanny, ruin · any · from venture, shop, boss · reads type, deck · does trigger, rule
- **Hag-Stone** · Uncommon · 16 coin · picture `amulet` · `hag-stone`  
  *A stone with a hole worn through. Look, and regret it.*  
  At the roads, choose one road whose enemy is only hinted: it is shown plainly.  
  Shown as: See what waits at one gate before you choose.  
  Fits wild, water, uncanny · any · from door, venture · reads road · does sight · keys witch
- **Saint’s Finger** · Uncommon · 18 coin · picture `finger-bone` · `saints-finger`  
  *There are eleven of these in the diocese. All genuine.*  
  Your first Litany card in each fight counts one Litany as already said. Any shrine will take it for 15 coin or a blessing.  
  Shown as: Starts your prayers one step along. A shrine will pay for it.  
  Fits holy · any · from door, venture, spoils · reads keyword · does number, trade · keys holy
- **Plague Censer** · Uncommon · 18 coin · picture `censer` · `plague-censer`  
  *Rue, wormwood, and whatever else was in the pot.*  
  Adds Swing the Censer to your deck.  
  Card: **Swing the Censer** (trick, 1 Effort). Gain 5 Guard. The enemy gains 2 Hex. A Bodiless enemy loses 6 Body as well. *Upgraded:* Gain 5 Guard. The enemy gains 2 Hex. A Bodiless enemy loses 6 Body as well. Costs 0 if you have played a curse this round.  
  Shown as: Smoke that shelters you and sickens them.  
  Fits holy, outcast, town · any · from spoils, shop (The Plague Cart) · reads nature, type · does card
- **Death Mask** · Uncommon · 20 coin · picture `death-mask` · `death-mask`  
  *Wax, taken from a better face than yours.*  
  Once in each place, take an option that a trait, a scar or a reputation of yours has closed.  
  Shown as: For one moment in each place, you are somebody else.  
  Fits town, ruin, holy · any · from shop, venture · reads attr, place · does door, charge · keys hidden
- **Knucklebone Charm** · Uncommon · 16 coin · picture `finger-bone` · `knucklebone-charm`  
  *A gambler’s. He is not using it.*  
  Whenever one of your cards turns on an even chance, try it twice and take the better. In a wager, once in each place, you may take your stake back after the first throw.  
  Shown as: Luck leans your way, in the fight and at the table.  
  Fits outcast, town · any · from spoils, door · reads deck · does ward  
  Note: Reads chance cards: The Foundling, The Fool, Give Fire.
- **Reaver’s Torc** · Uncommon · 20 coin · picture `torc` · `reavers-torc`  
  *Twisted silver. Every strand was somebody’s.*  
  When an enemy breaks, you gain 2 Nerve, not 1, and 4 more coin. Enemies who Serve a lord know the work and will not accept your yield.  
  Shown as: Breaking an enemy pays twice. The law will not let you walk away.  
  Fits water, war, wild · any · from spoils, boss (The Reavers) · reads ending, nature, nerve · does ender, cost
- **Moneylender’s Ring** · Uncommon · 18 coin · picture `signet-ring` · `moneylenders-ring`  
  *It opens purses. Not all of them willingly.*  
  When you draw a Debt, you may pay 4 coin: the Debt is out of this fight and you draw another card.  
  Shown as: Coin makes your debts stay quiet for a fight.  
  Fits town · any · from spoils, shop (The Creditor) · reads burden, coin · does convert, burden
- **Shepherd’s Bell** · Uncommon · 16 coin · picture `bell` · `shepherds-bell`  
  *They come when it rings. They always have.*  
  At the start of every fight, one companion card of your choice is in your first hand.  
  Shown as: Your follower is there when the fight opens.  
  Fits wild, holy · any · from door, shop · reads follower, type · does rule
- **Rosary of Knots** · Uncommon · 18 coin · picture `prayer-beads` · `rosary-of-knots`  
  *One knot for each time you did not run.*  
  Each time you spend Nerve, tie a knot. At 5 knots, lift one burden of your choice from your deck and untie them all.  
  Shown as: Every Nerve you spend works toward shedding a burden.  
  Fits holy, outcast · any · from door, service · reads nerve, burden · does grow, burden
- **Widow’s Ring** · Rare · 38 coin · picture `signet-ring` · `widows-ring`  
  *Too small for your finger. It goes on anyway.*  
  While 3 or more Wounds are in your deck you have 1 more Effort every round. It will not come off while you carry any Wound.  
  Shown as: The more hurt you carry, the harder you fight. It likes you hurt.  
  Fits war, outcast, ruin · any · from door, boss · reads burden · does rule, cost
- **Hand of Glory** · Rare · 42 coin · picture `candle` · `hand-of-glory`  
  *A hanged man’s hand, pickled, with a candle of his own fat.*  
  Once in a fight, light it: the enemy is Stalled and does nothing this round. No use on the Dead, the Bodiless or the Mindless. Shrines are closed to you while you carry it.  
  Shown as: Stops a living enemy for one round. No holy house will have you.  
  Fits outcast, uncanny, war · mid · from door, venture · reads keyword, nature, place · does trigger, cost · keys witch, thief
- **Saint’s Reliquary** · Rare · 40 coin · picture `reliquary` · `saints-reliquary`  
  *Silver-gilt, with a window. Whatever is behind it has gone brown.*  
  After any fight you end without killing (the enemy broke or yielded), heal 5. Every holy place asks for it at the gate: refuse, and its services are closed to you for the stay.  
  Shown as: Mercy heals you. Every shrine thinks it belongs on their altar.  
  Fits holy, ruin · mid · from venture, boss, quest · reads ending, place · does ender, convert, hunted · keys holy
- **The Night Mother’s Tooth** · Rare · 38 coin · picture `tooth-charm` · `night-mothers-tooth`  
  *She has others.*  
  You may pay for any curse card with 3 Body in place of its Effort. Body paid this way counts toward a Wound like any other loss.  
  Shown as: Curse as often as you can bleed for it, and mind the bleeding.  
  Fits uncanny, outcast · mid · from boss, door (The Hedge-Witch) · reads type, body, burden · does convert, rule, cost · keys witch
- **Lodestone** (best) · Rare · 42 coin · picture `amulet` · `lodestone`  
  *It points at what you want. It also points at what wants you.*  
  Name one card in your deck: it is in your first hand of every fight. The stone chooses too: if you carry any burden, one is in your first hand with it.  
  Shown as: The card you choose opens every fight. So does one you would not have chosen.  
  Fits under, uncanny, water · any · from venture, door · reads deck, burden · does rule, cost
- **Straw Crown** · Rare · 38 coin · picture `crown` · `straw-crown`  
  *The harvest king wears it for a day. Then the harvest is brought in.*  
  Your Presence counts 2 higher. At the gates of town and hold places the enemy is one level higher: somebody always wants to be the one who knocked it off.  
  Shown as: People follow a crown, even this one. People also aim at it.  
  Fits town, outcast, wild · any · from door, unknown · reads attr, place · does number, hunted
- **Torc of the Ring-Giver** · Legendary · 80 coin · picture `torc` · `torc-of-the-ring-giver`  
  *A lord gives rings. That is what a lord is.*  
  You may keep 1 more follower. At each gate every follower expects a gift of 3 coin beyond wages; one who gets none plays their cards at 1 more Effort for the stay.  
  Shown as: A larger company, and a company that expects to be kept.  
  Fits war, water, hold · mid · from boss (The Jarl and His Hearth-Men) · reads follower, coin · does rule, trade, cost
- **The Face-Glass** (best) · Mythic · not sold · `the-face-glass`  
  *The One Who Wears Your Face carried a mirror. Now you know why.*  
  Every round, a copy of the move the enemy shows is a card in your hand: it costs 1 Effort and does to the enemy what the move would do to you. Your Presence counts as 0.  
  Shown as: Whatever they mean to do to you, you may do to them first. Nobody is sure any longer who you are.  
  Fits any · late · from boss (The One Who Wears Your Face) · reads intent, attr · does rule, card, cost  
  Note: Mythic. The stronger the enemy, the better the mirror, so it scales with depth by itself. Presence 0 means one follower at most, no Fear bonus, and weak companions: it is a solitary item.

### Pack (20)

- **Sexton’s Shovel** · Common · 7 coin · picture `shovel` · `sextons-shovel`  
  *It has put more men in the ground than any sword here.*  
  You can dig. Adds Flat of the Spade to your deck.  
  Card: **Flat of the Spade** (attack, 1 Effort). Deal 5 and gain 3 Guard. *Upgraded:* Deal 5 and gain 5 Guard. If the enemy is one of the Dead, it does not act on its Bleed or Guard this round: it is put back down.  
  Shown as: Digs where digging pays, and serves in a pinch.  
  Fits ruin, holy, under · any · from shop, spoils (The Resurrection Men) · reads none · does card, door · keys dig
- **Crowbar** · Common · 7 coin · picture `crowbar` · `crowbar`  
  *The rich man’s lock and the poor man’s key.*  
  You can break a thing open. Adds Pry to your deck.  
  Card: **Pry** (trick, 1 Effort). The enemy loses all its Guard. Deal 5. *Upgraded:* The enemy loses all its Guard and 2 Armour for the fight. Deal 5.  
  Shown as: Opens what is shut, including a guard.  
  Fits town, under, ruin · any · from shop, spoils · reads none · does card, door · keys force
- **Decoy Purse** · Common · 8 coin · picture `purse` · `decoy-purse`  
  *Eight coppers, a lead slug, and a prayer.*  
  Once: when you yield, or are robbed, or pay a levy to men who did not ask politely, they take the decoy and nothing more. Refill it at any shop for 8 coin.  
  Shown as: The next man who takes your purse takes the wrong one.  
  Fits town, outcast, wild · any · from shop · reads coin, ending · does ward, charge
- **Bundle of Torches** · Common · 6 coin · goods 3 · picture `torch` · `bundle-of-torches`  
  *Pitch and rag. The dark is patient; these are not.*  
  Goods, 3. Burn one on entering a place for a light that lasts the whole stay. In under and ruin places, a lit place hides nothing: every unknown step is shown as what it is.  
  Shown as: Light for a place at a time. In the dark places it shows you what is waiting.  
  Fits under, ruin · any · from shop · reads place · does sight, charge, door · keys light, fire
- **Poppy Milk** · Common · 9 coin · goods 2 · picture `flask` · `poppy-milk`  
  *It does not mend anything. You stop minding.*  
  Goods, 2. Each is a card in your deck.  
  Card: **Poppy Milk** (trick, 0 Effort). Used up. Every Wound and Dread in your hand is out of this fight. Draw 2 cards. Next round you draw 1 fewer. *Upgraded:* Used up. Every Wound and Dread in your hand is out of this fight. Draw 2 cards.  
  Shown as: Silences a hurt for one fight. Slow afterwards.  
  Fits town, outcast, holy · any · from shop, service · reads burden · does card, burden, charge
- **Travel Bread** · Common · 6 coin · goods 4 · `travel-bread`  
  *Twice baked. You could shoe a horse with it.*  
  Goods, 4. Eat one between any two steps: heal 4. One loaf settles one follower’s wages at a gate.  
  Shown as: Small healing on the move, or a meal in place of pay.  
  Fits any · any · from shop, start · reads follower · does convert, charge
- **Grapnel** (best) · Uncommon · 20 coin · picture `grapnel` · `grapnel`  
  *Three hooks and forty feet of somebody’s bell-rope.*  
  You can climb. Once in each place, at three doors, spend 1 Nerve to take a second door before the others close.  
  Shown as: Two doors where others get one, for a little Nerve.  
  Fits any · any · from shop, spoils, venture · reads nerve · does door, convert · keys climb
- **Gaoler’s Keys** · Uncommon · 18 coin · picture `key` · `gaolers-keys`  
  *Forty keys. Thirty-nine of them are to remind you which one matters.*  
  You can open a lock. Irons cannot hold you: discard an Irons card when you draw it and draw another. Where someone is held, you may let them out.  
  Shown as: Opens locks, your own included.  
  Fits hold, town, under · any · from spoils, boss (The Thief-Taker) · reads burden · does ward, door · keys lock
- **Hemlock Vial** · Uncommon · 16 coin · goods 2 · picture `poison` · `hemlock-vial`  
  *Looks like parsley. That is most of its history.*  
  Goods, 2. At any step where food or drink is served, spend one: the next enemy you fight in this place starts with 8 Hex. A Foul deed: every Oath in your deck is broken.  
  Shown as: Wins a fight at the table before it starts. No sworn man does this.  
  Fits town, hold, outcast · any · from shop, door · reads keyword, place · does trigger, charge, cost · keys poison
- **Field Surgeon’s Roll** · Uncommon · 18 coin · picture `salve-jar` · `field-surgeons-roll`  
  *Saw, probe, needle, gag. In that order of use.*  
  When a fight has Wounded you, you may pay 4 Body after it: the Wound never joins your deck. You can dress a wound for others.  
  Shown as: Trade Body now for a cleaner deck later.  
  Fits war, town · any · from shop, spoils · reads burden, body · does convert, burden · keys healer
- **Prisoner’s Chain** · Uncommon · 16 coin · picture `rope-and-irons` · `prisoners-chain`  
  *Ten feet of it. He walks at the far end, thinking of his family.*  
  When an enemy breaks, you may take him along: The Prisoner joins your deck. At the next town or hold he is ransomed for 12 coin and twice his level. If you lose a fight or yield while you hold him, he is gone.  
  Card: **The Prisoner** (burden, 1 Effort). A dead card while it sits in your hand. Pay 1 Effort to push him in front of you: gain 6 Guard. A Foul deed. *Upgraded:* A dead card while it sits in your hand. Push him in front of you for no Effort: gain 6 Guard. A Foul deed.  
  Shown as: A broken enemy is worth more alive, if you can get him to market.  
  Fits war, hold, wild · any · from shop, spoils (The Thief-Taker) · reads ending, place · does ender, burden, road
- **Blank Writs** · Uncommon · 20 coin · goods 2 · picture `deed` · `blank-writs`  
  *Sealed and signed. The middle is left to the bearer’s conscience.*  
  Goods, 2. Spend one at a gate: the law of the place does not bind you until you have taken your first step past the gate fight.  
  Shown as: One step inside a place before its law notices you.  
  Fits town, hold · any · from shop, door · reads law · does law, charge · keys writ
- **Tally Sticks** · Uncommon · 14 coin · `tally-sticks`  
  *A notch for what you owe. They keep the other half.*  
  Once in each place, take something priced at 15 coin or less without paying: a Debt joins your deck.  
  Shown as: Buy now. The reckoning goes in your deck.  
  Fits town, outcast · any · from shop, service · reads coin, burden · does convert, burden, trade · keys read
- **Pilgrim’s Scrip** · Uncommon · 16 coin · picture `purse` · `pilgrims-scrip`  
  *Custom says no robber may open an alms-bag. Custom is sometimes observed.*  
  Holds up to 20 coin apart from your purse. It is not counted by any levy and not lost when you yield. It can be spent only at holy places, and on wages.  
  Shown as: A second purse nobody may touch, and you may barely touch either.  
  Fits holy · any · from door, shop · reads coin, law, place · does ward, law · keys pilgrim
- **Witch-Bottle** · Uncommon · 18 coin · picture `potion` · `witch-bottle`  
  *Pins, hair, and room for what you would rather not keep.*  
  The next 3 burdens that would join your deck go into the bottle instead. Full, it becomes The Stopped Bottle, a card in your deck, until it is thrown or a hedge-witch empties it for 10 coin.  
  Card: **The Stopped Bottle** (trick, 1 Effort). Used up. The enemy gains 9 Hex. It is in your deck only once the bottle is full. *Upgraded:* Used up. The enemy gains 9 Hex, and its next attack loses 6.  
  Shown as: Catches the next few burdens. Then it has to go somewhere.  
  Fits uncanny, outcast, wild · any · from door, service · reads burden · does ward, burden, charge · keys witch
- **Pot of Quicklime** · Uncommon · 16 coin · goods 2 · `pot-of-quicklime`  
  *For mortar, for graves, and for one other thing.*  
  Goods, 2. Each is a card in your deck.  
  Card: **Quicklime** (trick, 1 Effort). Foul. Used up. The enemy’s attacks lose 6 this round and next. The Dead and the Bodiless have no eyes to burn. *Upgraded:* Foul. Used up. The enemy’s attacks lose 6 this round and next, and it cannot wind up next round.  
  Shown as: Blinds an enemy for a round or two. Nobody calls it fair.  
  Fits war, town, under · any · from shop, spoils · reads intent, keyword · does card, charge
- **War Horn** · Rare · 40 coin · picture `hunting-horn` · `war-horn`  
  *It says one thing, and says it to everybody.*  
  Once in each place, sound it at the gate: the boss comes to the gate, and you fight both together as a band of two. Win, and there is no fight at the way out and both pay spoils.  
  Shown as: Call the whole place out at once and have the rest of it in peace.  
  Fits war, hold, wild · mid · from boss, spoils · reads place · does road, cost · keys noise  
  Note: Merges two fights into one hard one at full strength. The stay keeps its length; the worst of it moves to the front.
- **Relic-Thief’s Sack** · Rare · 38 coin · picture `purse` · `relic-thiefs-sack`  
  *Lined with lead, in case what is inside objects.*  
  Once in each place, at a shop or a service, take one thing without paying. A Foul deed: every Oath in your deck is broken, and the boss of this place is one level higher, for word travels.  
  Shown as: Anything on the counter, for nothing. Word gets to the way out before you do.  
  Fits town, holy, ruin · mid · from spoils, door · reads keyword, place · does trade, cost · keys thief, hidden
- **The Thirteenth Key** (best) · Legendary · 85 coin · picture `key` · `the-thirteenth-key`  
  *Twelve doors in the house. The steward counted twice.*  
  Once in each place, at three doors, a fourth stands open: it is drawn from a later depth than this one and carries no hint. Take it, and the boss of this place is one level higher.  
  Shown as: A door that should not be there, with no word of what is behind it.  
  Fits ruin, under, uncanny, hold · mid · from boss, quest · reads place · does door, cost · keys lock · quest `the-collector`
- **Boundary Chain** (best) · Legendary · 80 coin · `boundary-chain`  
  *Forty links. It measured every field in the hundred, and moved a few.*  
  At the roads, exchange the laws of two of the places on offer before you choose. Three uses, a link for each.  
  Shown as: Move a law from one place to another before you walk in.  
  Fits town, hold, wild · mid · from boss, quest · reads law, road · does law, charge · keys read · quest `knows-the-law`

## Relics

Carried outside the slots, and they change the whole run. Nothing here is free to carry: each is heavy, wanted, cursed, or owed.

### Heavy (14)

- **Strongbox** · Common · picture `purse` · `strongbox`  
  *Iron bands, two locks, and nothing of yours has ever been safer.*  
  Coin in the box is not lost when you yield, and is not taken by robbery.  
  Heavy: Heavy. A levy still counts it: the law can read a strongbox as well as anyone.  
  Shown as: Keeps your coin through a defeat.  
  Fits town, hold · any · from shop, spoils · reads coin, ending · does ward, cost
- **Abbey Cask** · Common · picture `flask` · `abbey-cask`  
  *The brothers brewed it strong so that God might be nearer.*  
  Eight measures. Broach it at a gate: every follower’s wages are settled for that place. Or drink alone: gain 1 Nerve.  
  Heavy: Heavy until it is empty. Then it is a barrel.  
  Shown as: Pays your people in ale, or steadies you.  
  Fits holy, town · any · from door, shop · reads follower, nerve · does trade, convert, charge, cost
- **Handcart** · Common · `handcart`  
  *One wheel squeals. You will know the note in your sleep.*  
  The cart carries two heavy things for you.  
  Heavy: It is not heavy itself, but it does not go everywhere: under places are closed to you while you push it, a crossing costs 5 coin more, and if you yield, the cart and all that is on it stays behind.  
  Shown as: Lets you carry what you could not. Closes the narrow roads.  
  Fits town, war · any · from shop · reads road, gear · does rule, road, cost · keys bearer
- **Parish Bell** · Uncommon · picture `bell` · `parish-bell`  
  *Cast to be heard in four villages. Three of them are gone.*  
  Once in each place, ring it before a fight: one of the Dead or the Bodiless starts 10 Body down. The living are only warned: they start with 5 Guard.  
  Heavy: Heavy. Whatever you ring it for, everything in the place has heard.  
  Shown as: Breaks the unquiet before the fight begins. Warns everyone else.  
  Fits holy, ruin, uncanny · any · from venture, door · reads nature · does trigger, cost · keys noise, holy
- **Boundary Stone** (best) · Uncommon · `boundary-stone`  
  *Where it stands, the old lord’s word still runs. So you keep moving it.*  
  When you leave a place you may carry its law one step on: the fight at the next gate is fought under the old law, not the new.  
  Heavy: Heavy. You must decide at the way out, before the next place’s law is fully known.  
  Shown as: Take a law you liked one fight farther.  
  Fits wild, hold, town · any · from door, venture · reads law · does law, cost
- **Painted Saint** · Uncommon · `painted-saint`  
  *Lime-wood, life-size, with a face somebody loved.*  
  The first Wound you would take in each place goes into her instead. Three Wounds and she splits: firewood.  
  Heavy: Heavy. A shrine will give a blessing for her whole, and nothing for her cracked.  
  Shown as: She takes your first Wound in each place, three times.  
  Fits holy, ruin · any · from venture, door · reads burden · does ward, charge, cost · keys holy
- **Keg of Lamp Oil** · Uncommon · picture `flask` · `keg-of-lamp-oil`  
  *It wants to be a fire. Everything does, underneath.*  
  Three measures. At three doors, burn one door: it is gone for good and another is drawn in its place. Or pour one before a boss who stands on timber or thatch: it starts 10 Body down.  
  Heavy: Heavy. A door burned stays burned: if this kind of place is met again, that door is not in it.  
  Shown as: Burn a choice you do not want and see what replaces it.  
  Fits town, under, hold · any · from shop, spoils · reads place · does door, charge, cost · keys fire
- **Chest of Books** · Uncommon · picture `chained-book` · `chest-of-books`  
  *Chained shut. Somebody thought they were worth stealing.*  
  Each time you rest, read. After three rests you have learned something: take one of two training boons. Then the chest is empty of use, and a scribe gives 20 coin for it.  
  Heavy: Heavy for as long as it takes you to rest three times.  
  Shown as: Carry it long enough and it teaches you something.  
  Fits holy, town, ruin · any · from venture, door · reads attr · does grow, cost · keys read
- **Seed-Corn** · Uncommon · `seed-corn`  
  *Next year, in a sack. Everyone you pass does the same sum.*  
  Sell it in any town for 12 coin, and 4 more for every place you have carried it, up to 60. Or eat it: heal 10, and it is gone.  
  Heavy: Heavy. From mid depth on, starving men bar the gate wherever you carry it into outcast or war places.  
  Shown as: Worth more the farther you carry it, to you and to everyone watching.  
  Fits town, wild · early · from door, spoils · reads road, place · does grow, trade, cost
- **The Ram’s Head** · Uncommon · `rams-head`  
  *The iron end of a battering ram. The rest was somebody’s roof-tree.*  
  You can break anything open. At the gate of a hold or a ruin, the enemy starts with no Guard and cannot gain any in the first round.  
  Heavy: Heavy. It takes two to swing: without a follower it is only a key for doors.  
  Shown as: Opens gates the hard way.  
  Fits war, hold, ruin · any · from spoils, door · reads place, follower · does trigger, door, cost · keys force, noise
- **Field Anvil** · Rare · `field-anvil`  
  *A hundredweight of iron, and the one honest thing you own.*  
  Once in each place, at any step where you could rest, work instead: upgrade one card in your deck.  
  Heavy: Heavy. The work takes the rest: you heal nothing at that step.  
  Shown as: Better cards in place of sleep. It weighs what it weighs.  
  Fits war, town, hold · mid · from boss, shop · reads deck · does deckwork, convert, cost  
  Note: An upgrade a place is the strongest steady engine in the list. It is paid for in healing and in the carrying.
- **Altar Stone** · Rare · `altar-stone`  
  *A slab the width of two hands, with five crosses cut in it.*  
  Set it down at any place to go, in place of what the step offered: that step is a shrine, with a shrine’s services at a shrine’s prices.  
  Heavy: Heavy. Holy places take 10 coin at the gate from anyone carrying an altar without a bishop’s leave.  
  Shown as: A shrine wherever you need one. The church would like a word.  
  Fits holy, ruin · mid · from venture, boss · reads place · does door, road, cost · keys holy
- **Father’s Coffin** · Rare · `fathers-coffin`  
  *Elm, tarred at the seams. He asked for one thing.*  
  He is watching: gain 1 Nerve at every gate, and Guilt cannot join your deck.  
  Heavy: Heavy, and no follower will carry it for you. The Resurrection Men know what a sealed coffin is worth: they bar a road at every fourth gate.  
  Shown as: A weight that steadies you. Others have plans for it.  
  Fits town, outcast, war · any · from start · reads nerve, burden, follower · does convert, ward, hunted, cost · quest `bones-home`
- **Dead Lord’s Banner** · Legendary · `dead-lords-banner`  
  *His men will follow it. So will the men who killed him.*  
  Your companion cards deal 2 more and block 2 more, and you may keep 1 more follower.  
  Heavy: Heavy unless a follower bears it. Enemies who Serve a lord are one level higher everywhere: one side or the other, they all know whose it was.  
  Shown as: A banner to gather people under, and a mark for every liveried man.  
  Fits war, hold, ruin · mid · from boss (The Last Lord) · reads follower, nature · does number, rule, hunted, cost

### Wanted (15)

- **A Lady’s Letters** · Common · picture `deed` · `a-ladys-letters`  
  *Tied with a ribbon. Warm reading, for a cold house.*  
  One use. Sell them to her husband at a hold for 30 coin, give them back to her in a town for 15 coin and a favour, or burn them at a shrine and lift one Guilt or Shame.  
  Wanted: Wanted by both of them. At every hold gate you are searched and they are found, unless they are hidden.  
  Shown as: Three people would pay for these, each for a different reason.  
  Fits town, hold · any · from spoils, door, unknown · reads place, burden · does trade, burden, charge · keys writ
- **Stolen Chalice** · Common · picture `reliquary` · `stolen-chalice`  
  *Silver. It tastes of whatever you deserve.*  
  Whenever you rest, drink from it: heal 4 more. A fence gives 25 coin for it; a shrine gives a blessing for its return.  
  Wanted: Wanted by the parish it came from. Every third time you drink, a Guilt joins your deck.  
  Shown as: Better rest, on stolen silver.  
  Fits holy, town, outcast · any · from spoils, door (The Resurrection Men) · reads burden · does number, burden, trade · keys holy
- **Bundle of Indulgences** · Common · picture `deed` · `bundle-of-indulgences`  
  *Forty days off Purgatory, each. Buy five and loiter.*  
  Six slips. Spend one to lift a Guilt or a Shame, or to settle a follower who has just watched you do the thing they will not watch. Pilgrims give 4 coin a slip.  
  Wanted: Wanted by the Road Preacher, who calls it theft from God: while you hold any, he is the enemy at the gate of every pilgrim road.  
  Shown as: Small forgiveness, by the sheet.  
  Fits holy, town · any · from spoils, shop, door · reads burden, follower · does burden, charge, hunted · keys writ
- **The Tax Roll** · Uncommon · picture `chained-book` · `tax-roll`  
  *Every hearth in the shire, and what each can be made to bear.*  
  At the gate of any town you may collect: gain 12 coin, and prices in that town are a quarter more for you.  
  Wanted: Wanted by the Tax Farmer. After your third collection he comes for it himself, as the boss of the next town or hold.  
  Shown as: Coin at every town gate, until the man it belongs to finds you.  
  Fits town, hold · any · from spoils, boss (The Tax Farmer) · reads place, coin · does trade, hunted, grow · keys read, lawman
- **Thief-Taker’s Book** · Uncommon · picture `chained-book` · `thief-takers-book`  
  *Names, marks, and prices. Yours may be in it.*  
  Any footpad, cutpurse, poacher, deserter or outlaw you break and do not kill is worth 8 coin at the next town or hold.  
  Wanted: Wanted by everyone in it. In outcast places every enemy is one level higher while you carry it.  
  Shown as: Pays you for bringing thieves in alive. Thieves take that personally.  
  Fits town, hold · any · from boss (The Thief-Taker) · reads ending, place, nature · does ender, trade, hunted · keys lawman, read
- **The Witchfinder’s List** · Uncommon · picture `deed` · `witchfinders-list`  
  *Forty names. Some of them have even done something.*  
  Any hedge-witch, herb-wife or cunning man will do one service for nothing to be struck off it. Or give a name to a lawman at a gate: the levy there is waived, and a Guilt joins your deck.  
  Wanted: Wanted by the Witchfinder. He bars the road at the first uncanny or outcast place after you strike a third name.  
  Shown as: A list people will pay to be off, and one man will kill to get back.  
  Fits uncanny, outcast, town · any · from spoils, boss (The Witchfinder) · reads law, burden, place · does trade, law, hunted · keys read, lawman
- **Map of the Old Road** · Uncommon · picture `deed` · `map-of-the-old-road`  
  *Drawn when the milestones still had numbers on them.*  
  At the roads, a fourth road is always offered, and it is always a ruin.  
  Wanted: Wanted by the Resurrection Men, who follow you in: every venture in a ruin holds one more Watch.  
  Shown as: Always a way to the ruins. You will not be the only one digging.  
  Fits ruin, under · any · from venture, door · reads road, place · does road, hunted · keys read
- **Unsigned Pardon** · Uncommon · picture `deed` · `unsigned-pardon`  
  *The king’s mercy, with a gap where the sinner goes.*  
  One use. Write your own name: lose one reputation or brand of your choice. Write a follower’s: the thing they would leave you over no longer applies. Or sell it to any outlaw for 30 coin.  
  Wanted: Wanted by anyone who knows you have it. Until it is used, lose a fight or yield and it is taken first.  
  Shown as: One clean slate, for you or somebody else.  
  Fits town, hold, outcast · any · from boss, door, quest · reads follower, attr · does door, trade, charge · keys writ
- **Counting-House Ledger** · Uncommon · picture `chained-book` · `counting-house-ledger`  
  *Who owes whom. It is the most dangerous book in the town.*  
  At each town gate, call in a stranger’s debt: gain 8 coin. Once in every three places, strike out a line of your own: remove one Debt from your deck.  
  Wanted: Wanted by the Creditor. Each line struck brings his men one place nearer; at three they bar a gate.  
  Shown as: Other men’s debts pay you. Your own can be made to vanish, for a while.  
  Fits town · any · from boss, spoils (The Creditor) · reads burden, coin, place · does trade, burden, hunted · keys read
- **The Abbot’s Seal Matrix** · Rare · picture `forged-seal` · `abbots-seal-matrix`  
  *Bronze, the size of a plum. It has forgiven more men than the abbot.*  
  At any step where you could rest, you may seal an indulgence in place of resting: sell it at the next town for 10 coin, or keep it and spend it to lift a Guilt or a Shame.  
  Wanted: Wanted by the abbey. If it is seen at a holy place, that place’s services are closed to you and its boss is one level higher.  
  Shown as: Forgiveness by the sheet, for sale or for yourself. The abbey has noticed the trade.  
  Fits holy, town · mid · from boss, door (The Flayed Prior) · reads burden, place · does convert, burden, hunted · keys writ, holy
- **The Pretender’s Head** · Rare · `pretenders-head`  
  *In a sack, in salt. Half the country will pay to be sure.*  
  Carry it to a hold at late depth: 70 coin, and the reputation King’s Man.  
  Wanted: Wanted by the other half. Every band you fight has one more man, and a Dread joins your deck at every third gate.  
  Shown as: A fortune at the far end of a long road, and company all the way.  
  Fits war, hold · mid · from boss, unknown · reads road, nature · does road, hunted, burden
- **The Company’s Pay Chest** · Rare · picture `purse` · `companys-pay-chest`  
  *Three months’ pay for two hundred men. They are counting the days too.*  
  It holds 80 coin. Take what you like, when you like.  
  Wanted: Wanted by the Free Company, and heavy. For every 20 coin taken, the next band you meet in a war or hold place has one more man. Carry what is left to the Captain and he calls it square.  
  Shown as: A great deal of money that two hundred armed men consider theirs.  
  Fits war, hold · mid · from venture, unknown · reads coin, nature, place · does trade, hunted, grow
- **The Bishop’s Crozier** · Rare · picture `pilgrim-staff` · `bishops-crozier`  
  *A shepherd’s crook, in ivory and gilt. The sheep can tell the difference.*  
  In holy places you are obeyed: services cost half and the law’s levy is waived.  
  Wanted: Wanted by the Bishop. Outside holy ground it is a stolen stick: in towns, enemies who Serve a lord are one level higher.  
  Shown as: Holy ground is yours to command. Everywhere else it is evidence.  
  Fits holy · mid · from boss (The Deacon and His Choir) · reads place, law, nature · does trade, law, hunted · keys holy
- **The Saint’s Tongue** · Legendary · picture `reliquary` · `saints-tongue`  
  *It has not corrupted. Now and then it has something to say.*  
  In any deal your Presence counts 2 higher. Once in each place it will name what an unknown step truly is.  
  Wanted: Wanted by the cathedral. At every holy place the enemy at the gate is one level higher and has come for the tongue; lose to them and it is gone.  
  Shown as: It speaks for you and tells you true. The church is hunting it.  
  Fits holy, ruin · mid · from venture, boss · reads attr, place · does sight, number, hunted · keys holy, speaker
- **The Regent’s Signet** (best) · Legendary · picture `signet-ring` · `the-regents-signet`  
  *Whoever wears it speaks for the crown. The Regent is asking where it went.*  
  In town and hold places nothing has a price: every shop and service is yours for the showing of the ring.  
  Wanted: Each thing taken adds 1 to the Reckoning, which you can see. At 4, and at every 3 after, the Thief-Taker bars your next gate, a level higher each time. He cannot be bought, and he does not stop.  
  Shown as: Everything in the realm, free, on the Regent’s account. The account is being kept.  
  Fits town, hold · late · from boss (The Lord’s Champion) · reads coin, place · does trade, hunted, grow, cost · keys writ, lawman  
  Note: Legendary. Coin stops mattering in two families of place, so the run is steered toward them, and every free thing is a visible step toward a fight that keeps getting worse.

### Cursed (16)

- **The Thirteenth Coin** · Common · picture `purse` · `thirteenth-coin`  
  *Twelve were paid over. This one came back.*  
  Spend it on any price of 13 coin or less. It is in your purse again at the next gate.  
  Cursed: Cursed. Each time it comes back, an Evil Luck joins your deck. It cannot be given, lost, or left behind.  
  Shown as: A coin you can spend again and again. It minds being spent.  
  Fits any · any · from unknown, door, spoils · reads coin, burden · does trade, burden, cost
- **Empty Collar** · Common · `empty-collar`  
  *Good leather, a brass tag, no dog. Something keeps to heel all the same.*  
  While you have no follower, you start every fight with 4 Guard.  
  Cursed: Cursed. It does not care for company: while you carry it, every companion card costs 1 more in the first round.  
  Shown as: Something guards you when you walk alone.  
  Fits wild, ruin, uncanny · any · from unknown, venture · reads follower · does number, cost
- **Unlucky Horseshoe** · Common · `unlucky-horseshoe`  
  *Hung points down. The luck ran out, and it had to go somewhere.*  
  When an enemy shows a two-faced move, you choose which face it makes. Its even chances fall your way.  
  Cursed: Cursed. The luck is theirs you are spending, and yours pays for it: every check you make is a step of odds worse.  
  Shown as: The enemy’s luck becomes yours. Your own goes elsewhere.  
  Fits wild, town · any · from unknown, spoils · reads intent, keyword · does rule, cost
- **Soldier’s Die** · Common · `soldiers-die`  
  *Bone, with the six worn nearly smooth. He threw it before every fight.*  
  A die is thrown for every fight. On 5 or 6 you have 1 more Effort in the first round. Where a column offers a choice of fights, you see each throw before you choose.  
  Cursed: Cursed. On 1 or 2 the enemy starts with 4 Guard. You cannot refuse the throw.  
  Shown as: Luck before every fight, good or bad, and sometimes a look at it first.  
  Fits war, outcast · any · from spoils, unknown · reads intent · does trigger, sight, cost
- **Poppet** · Uncommon · `poppet`  
  *Rag, wax, and a lock of hair you do not remember losing.*  
  The next 3 Wounds you would take go into the doll.  
  Cursed: Cursed. When it holds 3, the next Wound opens it: all 4 join your deck at once. A hedge-witch will unpick it, empty, for 12 coin.  
  Shown as: Takes your Wounds for you. Keeps count.  
  Fits uncanny, outcast · any · from door, service · reads burden · does ward, burden, charge · keys witch
- **Weeping Icon** · Uncommon · `weeping-icon`  
  *She weeps for what is coming. She is never wrong and never specific.*  
  At the roads, the icon weeps toward the place whose boss is the strongest of those offered.  
  Cursed: Cursed. Walk into the place she wept for and a Dread joins your deck at its gate: you were told.  
  Shown as: Warns you which road ends worst. Punishes you for not listening.  
  Fits holy, ruin · any · from venture, door · reads road, burden · does sight, burden · keys holy
- **Laughing Skull** · Uncommon · `laughing-skull`  
  *It knows. It thinks it is funny that you do not.*  
  Once in each place, ask it about one door: the hint is replaced by exactly what is behind it.  
  Cursed: Cursed. It laughs at the answer: a Doubt joins your deck for the next fight.  
  Shown as: The truth about one door. It enjoys telling you.  
  Fits ruin, under, uncanny · any · from venture, door · reads place · does sight, burden
- **Sin-Eater’s Bowl** (best) · Uncommon · `sin-eaters-bowl`  
  *Bread and salt off a dead man’s chest. Somebody has to.*  
  Your Guilt and Shame cards may be played for 1 Effort: the enemy gains 5 Hex. At any town or outcast gate you may eat a stranger’s sins: gain 8 coin and a Guilt.  
  Cursed: Cursed. What you eat stays eaten: no shrine will lift a Guilt from you while you carry the bowl.  
  Shown as: Other people’s sins, for pay, and a use for them in a fight.  
  Fits outcast, town, holy · any · from door, service · reads burden · does convert, burden, trade · keys penitent
- **Black Candle** · Uncommon · picture `candle` · `black-candle`  
  *It burns downward. The shadows lean in to look.*  
  Five burnings. Light it at the roads: all the roads are taken away and drawn again.  
  Cursed: Cursed. Whatever it shows you is one danger higher than it would have been.  
  Shown as: Do not like the roads? Ask again. The answer is always a little worse.  
  Fits uncanny, outcast · any · from door, shop · reads road · does road, charge, cost · keys witch
- **Gallows-Mandrake** · Uncommon · `gallows-mandrake`  
  *It grows where a hanged man dripped. It has his voice.*  
  Once in each place, in a fight, wring it: the enemy gains 8 Fear.  
  Cursed: Cursed. You hear it too: a Dread joins your deck each time. A hedge-witch gives 20 coin for it, and asks no questions she wants answered.  
  Shown as: A scream that breaks an enemy’s nerve, and some of yours.  
  Fits war, uncanny, outcast · any · from venture, door · reads keyword · does trigger, burden · keys witch
- **The Drowned Bell** · Rare · picture `bell` · `drowned-bell`  
  *It rang for forty years under the water, for nobody.*  
  Once in a fight, ring it: all Guard is lost, yours and the enemy’s, and neither of you can gain Guard for the rest of the round.  
  Cursed: Cursed. In water places the drowned hear it: the next enemy there is one level higher.  
  Shown as: Strips every shelter from both sides for a round.  
  Fits water, ruin · mid · from venture, boss (The Drowned Man) · reads type, place · does rule, hunted · keys noise
- **Bloodstone** · Rare · picture `amulet` · `bloodstone`  
  *Dark, with red in it. More red than last week.*  
  It takes a mark for each enemy you kill. Your attacks deal 1 more for every 3 marks, up to 5 more.  
  Cursed: Cursed. Leave a place having killed nobody and it drinks from you: lose 1 Body for every 2 marks. Ransoms and mercies starve it.  
  Shown as: Grows with every kill. Goes hungry when you are kind.  
  Fits war, uncanny, ruin · any · from boss, venture · reads ending · does grow, number, cost
- **Stopped Hourglass** · Rare · `stopped-hourglass`  
  *The sand hangs in the neck. Turn it and it runs upward.*  
  Once in each place, undo what you have just done at a door, a check, or a wager, and do it again from the start.  
  Cursed: Cursed. Each turning takes 1 from your greatest Body. The hour comes from somewhere.  
  Shown as: One thing in each place can be done over. It costs you time you were going to need.  
  Fits uncanny, ruin · mid · from venture, unknown · reads body, place · does door, convert, cost
- **Liar’s Tongue** · Rare · `liars-tongue`  
  *Dried, on a cord. Its owner talked his way out of everything but that.*  
  In a deal, one promise you make weighs double on the scale, and you need not keep it: no Promise and no Broken Oath comes of it.  
  Cursed: Cursed. Your people hear you too. Each time you use it, every follower’s wages rise by 1 coin for the rest of the run.  
  Shown as: A promise that costs nothing, except with those who know you.  
  Fits town, outcast · any · from door, spoils · reads follower, coin · does trade, cost, grow · keys speaker
- **The Fen-King’s Ring** · Legendary · picture `rune-ring` · `fen-kings-ring`  
  *Bog-gold. The finger it came off was still pointing.*  
  The first Hex you put on each enemy counts twice.  
  Cursed: Cursed. A Fen-Water joins your deck at every third gate, and no service will lift Fen-Water from you while you wear it.  
  Shown as: Your curses land twice as hard at first. The fen comes with you.  
  Fits water, wild, uncanny · mid · from boss (The Thing in the Fen) · reads type, burden · does number, burden, cost · keys witch
- **The Midwife’s Knife** (best) · Mythic · picture `dagger` · `the-midwifes-knife`  
  *It cut the cord for half the valley. The Night Mother wants the rest.*  
  Whenever you are offered a card as a reward, you may cut one card from your deck instead, for good.  
  Cursed: Cursed. Every card cut goes to the Night Mother, and you can see her count. At 7 she comes as the boss of your next place, and plays every one of them against you.  
  Shown as: Cut away anything you do not want to be. Somebody is collecting the pieces.  
  Fits any · mid · from boss (The Night Mother) · reads deck · does deckwork, hunted, grow, cost · keys blade, witch  
  Note: Mythic. Free removal at every card reward, and a boss built out of your own discards. What you choose to cut decides how bad the reckoning is: seven burdens make her nearly harmless, seven good cards do not.

### Owed (15)

- **Widow’s Purse** · Common · picture `purse` · `widows-purse`  
  *She said: take it to my sister. She did not say: count it.*  
  It holds 30 coin, and you may spend it.  
  Owed: Owed. Hand 30 coin to her sister at a town or a holy place within 6 places and you are blessed. Fail, and two Guilts join your deck.  
  Shown as: Thirty coin now, and a promise with a date on it.  
  Fits town, outcast · early · from unknown, door · reads coin, burden, road · does trade, burden, road
- **Grave-Scot** · Common · picture `purse` · `grave-scot`  
  *Two pennies for a dead man’s eyes. He is waiting on them.*  
  While you carry the pennies, the Dead do nothing in the first round of a fight. Lay them on his grave at a ruin or a holy place: lift every Dread from your deck.  
  Owed: Owed to the dead. Spend them (they are 10 coin) and he gets up to ask why.  
  Shown as: The Dead give you a moment’s grace while you carry a dead man’s due.  
  Fits ruin, holy · any · from unknown, door · reads nature, burden, place · does ward, burden, hunted · quest `what-came-out-of-the-barrow`
- **Pilgrim Badges** · Common · `pilgrim-badges`  
  *Lead, a penny each, one from every shrine. Proof you went.*  
  Every holy place adds a badge. At each town gate, people give 1 coin in alms for each badge you wear.  
  Owed: Owed to the road. Pass over a holy road when one is offered and two badges fall off in the night.  
  Shown as: Alms that grow with every shrine, so long as you never pass one by.  
  Fits holy · any · from door, service, start · reads road, place · does grow, trade, road · keys pilgrim
- **Dead Man’s Last Letter** · Common · picture `deed` · `dead-mans-last-letter`  
  *He pressed it into your hand. Then his hand was no use to him.*  
  Carry it to a town at least 3 places on: 20 coin from whoever it was for.  
  Owed: Owed. You may open it instead: the next three sets of roads show their gate enemies plainly, and a Guilt joins your deck.  
  Shown as: A letter worth money delivered, and worth something else read.  
  Fits war, wild · early · from spoils, unknown · reads road, burden · does trade, sight, burden · keys writ
- **The King’s Shilling** · Common · picture `purse` · `kings-shilling`  
  *You took it. That is all the law needs to know.*  
  Gain 10 coin now. Fights in war places pay you 6 coin more.  
  Owed: Owed service. Pass over a war road when one is offered and you are a deserter: a Dread joins your deck, and the Sergeant-at-Arms is the enemy at your next hold or war gate.  
  Shown as: Soldier’s pay, and a soldier’s obligations.  
  Fits war, hold, town · early · from door, service, start · reads road, place · does trade, road, hunted
- **The Company’s Colours** · Uncommon · `companys-colours`  
  *A strip of their red on your arm. A contract, not a favour.*  
  In war places the Company’s men stand with you: you start every fight there with 6 Guard, and a Levy Spearman will join you for no wages.  
  Owed: Owed. You have taken their side: in every war place one more fight stands in your stay, against whoever they are fighting.  
  Shown as: Friends on every battlefield, and a share of their work.  
  Fits war, hold · any · from door, service · reads place, follower · does number, road, cost
- **Letter of Credit** · Uncommon · picture `deed` · `letter-of-credit`  
  *A banker’s promise. Good wherever the banker is still believed.*  
  Good for 50 coin at shops and services in any town.  
  Owed: Owed. Every time you draw on it, for any sum, a Debt joins your deck. From late depth the house has failed and it is paper.  
  Shown as: Money you do not have, wherever there is a town. Each use is a debt.  
  Fits town · any · from door, service · reads coin, burden, place · does trade, burden, charge · keys writ, read
- **Indenture** · Uncommon · picture `deed` · `indenture`  
  *Seven years of a man, on one sheet, cut along a wavy line.*  
  Name one follower: they take no wages and cannot leave you, whatever they see.  
  Owed: Owed to them. After 7 places the term is served and they walk away, with their cards. Tear it up before then and they stay of their own will: their cards are upgraded and they still take no wages.  
  Shown as: A follower who must stay, until you choose what kind of master you are.  
  Fits town, hold · any · from shop, door · reads follower · does trade, deckwork, charge · keys writ
- **The Beggar King’s Mark** · Uncommon · `beggar-kings-mark`  
  *A chalk sign on your coat. Every beggar in the realm can read it.*  
  No footpad, cutpurse or beggar will bar your way in a town: the fight at a town gate is always against a lawman. The Gutter Boy joins for no wages.  
  Owed: Owed. His boys take a tenth of your purse at every town gate, and count it in front of you.  
  Shown as: The streets leave you alone, for a cut.  
  Fits town, outcast · any · from door, boss (The Beggar King’s Boys) · reads nature, coin, place · does rule, trade, cost · keys outlaw
- **Guild Papers** · Uncommon · picture `deed` · `guild-papers`  
  *Journeyman, in good standing, dues paid to Michaelmas.*  
  Smiths charge you half, and a smith will do two things for you at one visit.  
  Owed: Owed dues: 5 coin at every town gate. Miss two and the papers are void and a Shame joins your deck.  
  Shown as: The smiths treat you as one of their own, while you keep up the dues.  
  Fits town · any · from service, door · reads coin, place, deck · does trade, deckwork, cost · keys writ
- **Deed to Somewhere** · Uncommon · picture `deed` · `deed-to-somewhere`  
  *A tollhouse, three fields, and a mill. You have never been there.*  
  Hold places take no levy from you, and your tenants send 6 coin to every hold you pass through.  
  Owed: Owed, by somebody else’s reading. At every third hold, a claimant bars the gate with a better lawyer and a worse temper.  
  Shown as: A landholder’s welcome, and a landholder’s lawsuit.  
  Fits hold, town · any · from door, quest · reads law, place · does trade, law, hunted · keys writ
- **Share in a Ship** · Rare · picture `deed` · `share-in-a-ship`  
  *A twelfth of a cog you have never seen. She is said sound.*  
  At every water place, collect your share: 5 coin, and 3 more for every place since you last collected.  
  Owed: Owed to the other eleven. Go 8 places without touching water and you are struck from the book.  
  Shown as: Money waiting at every coast and crossing, if you keep coming back.  
  Fits water, town · mid · from door, quest · reads road, place, coin · does grow, trade, road
- **The Night Mother’s Thimble** · Rare · `night-mothers-thimble`  
  *She mends. She is very good. She keeps a tally in knots.*  
  At every gate, one Wound is lifted from your deck.  
  Owed: Owed. Each mending is a stitch. At 5 stitches she calls the debt in.  
  Shown as: Your Wounds close at every gate. Somebody is keeping count of the thread.  
  Fits uncanny, outcast · mid · from door, service (The Night Mother) · reads burden · does burden, grow, hunted · quest `the-night-mothers-favour`
- **The Ferryman’s Coin** (best) · Legendary · picture `purse` · `ferrymans-coin`  
  *You were given it for the crossing. You have not crossed.*  
  When you would die, you do not: you stand at 5 Body and the fight goes on. The coin is gone.  
  Owed: Owed. From that moment the Ferryman is short one passenger, and comes for the fare.  
  Shown as: One death refused. The one who was to carry you notices.  
  Fits water, ruin, uncanny · mid · from boss, unknown (The Drowned Man) · reads body · does ward, hunted, charge · quest `the-ferrymans-fare`
- **The Black Charter** (best) · Mythic · picture `chained-book` · `the-black-charter`  
  *The first law, older than the realm. Every later law is a gloss.*  
  You carry a law. When you leave a place you may write its law into the Charter, over the last. In any place, at the gate, you may invoke the Charter: its law holds for your stay in place of the local one.  
  Owed: Owed to the realm. Every invocation adds a Debt to your deck that no moneylender will touch: only the Last Assize can clear them.  
  Shown as: Carry one law with you and lay it down wherever you choose. The realm bills you each time.  
  Fits any · late · from quest · reads law, burden · does law, burden, cost · keys writ, read, lawman · quest `the-last-assize`  
  Note: Mythic. The law of the place is the game’s best idea; this is the one reward that lets the player own it. A deck built around one law can have that law everywhere, and pays in dead cards.

## Followers

People who travel with you. Each puts a card or two in the fight deck, does something outside fights, and has a price or a line they will not watch you cross.

### Common followers (10)

- **The Torchbearer** · Common · picture `torchbearer` · `torchbearer`  
  *He holds the light and looks at the floor. Wise, on both counts.*  
  A light that lasts, with no hand of yours spent on it. In a venture you may look at one more card.  
  Asks: 2 coin at each gate.  
  Leaves: He will not go into an uncanny place: he waits outside, and is absent for the stay.  
  Card: **Hold the Light** (companion, 0 Effort). Gain 3 Guard. You have Foresight this round. *Upgraded:* Gain 3 Guard. You have Foresight this round and next.  
  Shown as: Light, and a glimpse of what the enemy does next.  
  Fits under, ruin, town · any · from service, door · reads intent, place · does card, sight, door · keys light
- **The Camp Follower** · Common · picture `camp-follower` · `camp-follower`  
  *She has buried two armies and sold the boots of both.*  
  Whenever you rest, heal 3 more. She strips the field: every fight pays 2 coin more.  
  Asks: 2 coin at each gate.  
  Leaves: She is not a charity: arrive at a gate with an empty purse and she leaves, with whatever she was carrying for you.  
  Card: **Bind It Up** (companion, 1 Effort). Heal 4 and gain 3 Guard. *Upgraded:* Heal 4 and gain 3 Guard. Costs 0 if you lost Body last round.  
  Shown as: Mending, and a little more out of every fight.  
  Fits war, outcast · any · from door, service · reads body, coin · does card, trade, convert · keys healer
- **The Levy Spearman** · Common · picture `levy-spearman` · `levy-spearman`  
  *Forty days’ service owed. This is day two hundred.*  
  He stands watch: you rest in full even where the law or the state of a place would spoil it.  
  Asks: 2 coin at each gate. At every town he asks to go home; refuse, and his card costs 1 more until the next town.  
  Leaves: He runs if you lose more than half your Body in one fight, and does not come back.  
  Card: **Set Spears** (companion, 1 Effort). Gain 6 Guard. If the enemy attacks this round, deal 4. *Upgraded:* Gain 6 Guard. If the enemy attacks this round, deal 4. Held.  
  Shown as: A spear set against a charge, and a safe night’s sleep.  
  Fits war, hold, town · any · from door, spoils · reads intent, law · does card, law, ward
- **The Stray Hound** (best) · Common · `stray-hound`  
  *Nobody’s dog. He has decided the matter is closed.*  
  He smells what is waiting: an unknown step that hides a fight is shown as a fight. In wild places he hunts: heal 2 at every step.  
  Asks: No wages. He eats what you eat.  
  Leaves: Once, when you would take a Wound, he takes it for you and is gone. You choose when. You will remember choosing.  
  Card: **The Hound** (companion, 1 Effort, already in the card catalogue). Deal 5 and gain 5 Guard. *Upgraded:* Deal 5 and gain 5 Guard. Costs 0 while a Wound is in your hand.  
  Shown as: A dog at your side who knows an ambush, and would die for you if asked.  
  Fits wild, outcast, war · any · from unknown, door · reads burden, place · does card, sight, ward · keys scout
- **The Gutter Boy** · Common · picture `cutpurse` · `gutter-boy`  
  *Nine years old, or fourteen. He has never been asked.*  
  In a town he reads the beggars’ signs: one unknown step is shown for what it is. At every town gate he comes back with 3 coin and no explanation.  
  Asks: 1 coin at each gate, and food.  
  Leaves: He will not be left outside. Make him wait at any gate and he is gone, with 5 coin of yours.  
  Card: **Underfoot** (companion, 0 Effort). The enemy’s attack loses 3 this round. If it shows no attack, gain 3 coin instead. *Upgraded:* The enemy’s attack loses 3 this round, and you draw 1 card. If it shows no attack, gain 3 coin instead.  
  Shown as: Small, quick, and at home in any town.  
  Fits town, outcast · any · from door, unknown · reads intent, place · does card, sight, trade · keys thief
- **The Sexton** · Common · `sexton`  
  *He knows where everyone is. It is a small parish, underneath.*  
  He can dig. At every ruin and every holy place he says the words over somebody: lift one Dread from your deck.  
  Asks: 2 coin at each gate.  
  Leaves: He will not watch a grave robbed. Open a barrow or a crypt for what is in it and he leaves you there.  
  Card: **Lay to Rest** (companion, 1 Effort). Deal 6. One of the Dead takes 10 instead, and loses its Guard. *Upgraded:* Deal 6. One of the Dead takes 10 instead, loses its Guard, and this costs 0.  
  Shown as: Good against the Dead, and good for your sleep. He has rules about graves.  
  Fits holy, ruin, town · any · from door, service · reads nature, burden, place · does card, burden, door · keys dig
- **The Alewife** · Common · `alewife`  
  *She has thrown out bigger men than you, and she watered their beer first.*  
  Every other follower’s wages are 1 coin less. In any town she hears the talk: the law of one place on the next roads is shown.  
  Asks: No wages. She takes 2 coin from the spoils of every fight.  
  Leaves: If your other followers go unpaid, she goes with them.  
  Card: **A Stiff Measure** (companion, 0 Effort). Once in a fight. Gain 4 Guard and 1 Nerve. Next round you draw 1 fewer. *Upgraded:* Once in a fight. Gain 4 Guard and 1 Nerve.  
  Shown as: Courage by the cup, cheaper company, and the gossip of every town.  
  Fits town, outcast · any · from service, door · reads nerve, follower, law · does card, trade, sight · keys speaker
- **The Runaway Novice** · Common · picture `pilgrim` · `runaway-novice`  
  *She left the abbey over the wall. She kept the psalter.*  
  She can read, and reads to you: a scribe’s reading of any writ or letter costs nothing. Holy doors open to her habit.  
  Asks: No wages.  
  Leaves: The abbey wants her back. At every holy gate, give her up for 10 coin and a blessing, or keep her and find the services there closed. Play a second Foul card in front of her and she walks back by herself.  
  Card: **Half a Psalm** (companion, 1 Effort). Gain 5 Guard and heal 2. Litany 2. *Upgraded:* Gain 5 Guard and heal 2. Litany 2. Costs 0 if it is the first card you play this round.  
  Shown as: A prayer that builds, and somebody who can read. The abbey is looking for her.  
  Fits holy, town · any · from unknown, door · reads keyword, place · does card, door, hunted · keys read, pilgrim
- **The Pensioner** · Common · picture `man-at-arms` · `pensioner`  
  *Thirty years in the line. He has opinions about your footwork.*  
  He teaches as he walks. After 6 places he has taught you what he knows and stops at the next town: take one of two training boons.  
  Asks: 1 coin at each gate. Leave a place without having rested and his card costs 1 more in the next.  
  Leaves: He leaves when the six places are done, and not before. Nothing you do shocks him.  
  Card: **Old Drill** (companion, 1 Effort). Gain 7 Guard. Your next attack this round deals 3 more. *Upgraded:* Gain 7 Guard. Every attack you play this round deals 3 more.  
  Shown as: An old soldier’s guard, and a lesson at the end of the road.  
  Fits war, hold, town · any · from door, service · reads type · does card, grow  
  Note: A follower with an end: the deck loses his card and the character keeps a boon.
- **The Ox** · Common · picture `bruiser` · `the-ox`  
  *He was told once to hold a door. They found him there in spring.*  
  He carries two heavy things for you, and breaks open whatever needs it.  
  Asks: 3 coin at each gate. He eats for two: travel bread will not settle him.  
  Leaves: Unpaid once, he goes: he does not understand twice. He will not cross open water on anything smaller than a bridge.  
  Card: **The Ox** (companion, 2 Effort, already in the card catalogue). Deal 13 and gain 5 Guard. *Upgraded:* Deal 13 and gain 8 Guard. Held.  
  Shown as: Carries what you cannot and hits what you point at.  
  Fits town, war, outcast · any · from service, door · reads gear · does card, rule, door · keys bearer, force

### Uncommon followers (22)

- **The Squire** · Uncommon · picture `squire` · `squire`  
  *Fifteen, and certain you are a better man than you are.*  
  He carries one spare piece of gear, and you may change it for what you wear between any two steps.  
  Asks: No wages. He wants knighthood: win 5 boss fights without a Foul card and he is dubbed by somebody, and goes, leaving you his shield.  
  Leaves: He leaves at once if you play a Foul card, or yield to a man of no rank.  
  Card: **The Squire** (companion, 1 Effort, already in the card catalogue). Gain 6 Guard. The next attack you play this round costs 1 less. *Upgraded:* Gain 6 Guard. The next attack you play this round costs 1 less and deals 3 more.  
  Shown as: Arms you, shields you, believes in you. Do not disappoint him.  
  Fits hold, war · any · from door, quest · reads keyword, gear, type · does card, rule, grow · keys bearer
- **The Free Lance** · Uncommon · picture `hired-blade` · `free-lance`  
  *His sword is for hire. So, he points out, is yours.*  
  He speaks soldier: in a deal with armed men, his word is one weight on your side of the scale.  
  Asks: 4 coin at each gate, in advance.  
  Leaves: Against a boss who can pay (a tax farmer, a creditor, a lord’s man), pay him 8 coin more before the fight or he sits it out.  
  Card: **Hired Blade** (companion, 1 Effort, already in the card catalogue). Deal 9. Paid by the week. *Upgraded:* Deal 9. If you have 30 coin or more, deal 13: he fights better for a rich master.  
  Shown as: A good blade, honestly for sale.  
  Fits war, hold, town · any · from service, door · reads coin, nature · does card, trade · keys speaker
- **The Palmer** · Uncommon · picture `pilgrim` · `palmer`  
  *He has been to the far shrine twice. Nothing has happened yet.*  
  You pass for a pilgrim in his company. At the roads, a holy place shows its law and all its hints.  
  Asks: No wages. He must reach holy ground: go 4 places without a holy one and he walks on alone.  
  Leaves: He leaves if you rob a shrine, deal with a witch, or carry a hanged man’s hand.  
  Card: **The Pilgrim** (companion, 1 Effort, already in the card catalogue). Heal 3 and gain 3 Guard. *Upgraded:* Heal 3 and gain 3 Guard. Litany 2.  
  Shown as: A healer of small hurts who knows every shrine on the road.  
  Fits holy, wild · any · from door, unknown · reads road, place · does card, sight, road · keys pilgrim
- **The Hedge-Priest** · Uncommon · picture `hedge-priest` · `hedge-priest`  
  *No bishop ordained him. He says God did not wait for the paperwork.*  
  At any step where you rest he will hear you: lift one Guilt for 5 coin. He buries whoever you kill, which some places count in your favour.  
  Asks: 3 coin at each gate, for the poor. He does give it to the poor.  
  Leaves: He leaves if you make a pact, or kill an enemy who had yielded.  
  Card: **Shrive** (companion, 1 Effort). Gain 6 Guard. Every Guilt, Shame and Dread in your hand is out of this fight. *Upgraded:* Gain 6 Guard. Every Guilt, Shame and Dread in your hand is out of this fight, and you draw a card for each.  
  Shown as: Clears your conscience in a fight and after one.  
  Fits holy, outcast, wild · any · from door, service · reads burden · does card, burden · keys holy, speaker
- **The Hound-Keeper** · Uncommon · picture `hound-keeper` · `hound-keeper`  
  *He talks to the dogs. The dogs are the better conversation.*  
  His dogs find a trail: on a hunt, the place your quarry is in is marked at the roads. In wild places every unknown step is shown.  
  Asks: 3 coin at each gate, and meat for three.  
  Leaves: Go 5 places without a wild one and he takes the dogs home. If the Stray Hound dies for you in his sight, he goes that night.  
  Card: **Loose the Dogs** (companion, 1 Effort). Deal 4 twice. If the enemy has Bleed, deal 4 a third time. *Upgraded:* Deal 4 three times. If the enemy has Bleed, it cannot gain Guard this round.  
  Shown as: Dogs in the fight and on the trail.  
  Fits wild, hold · any · from service, door · reads keyword, quest, place · does card, sight, road · keys scout
- **The Fool** · Uncommon · `fool`  
  *Licensed to say anything. The licence was issued by a lord now dead.*  
  In a hold he may say what nobody else may: in a deal with men of rank, one insult costs you nothing and one truth weighs double.  
  Asks: 2 coin at each gate.  
  Leaves: He cannot be quiet. Where the law forbids speech or noise he must wait outside. He will not stay with anyone who cannot laugh: at 3 Dread in your deck, he goes.  
  Card: **The Fool** (companion, 0 Effort, already in the card catalogue). The enemy’s attack loses 4 this round. An even chance: it loses 8 instead. *Upgraded:* The enemy’s attack loses 4 this round, an even chance of 8, and you draw 1 card.  
  Shown as: Spoils a blow by luck, and says the unsayable at a high table.  
  Fits hold, town · any · from door, unknown · reads intent, law, burden · does card, trade · keys speaker, noise
- **The Poacher’s Daughter** · Uncommon · `poachers-daughter`  
  *She can put an arrow through a wedding ring. She was asked not to.*  
  In wild places she hunts: heal 4 whenever you rest there, and a wild road shows its gate enemy plainly.  
  Asks: 2 coin at each gate.  
  Leaves: Her father hanged at a castle gate: she will not pass one, and waits outside every hold. Hand any poacher to the law and she is gone in the night, with your bow.  
  Card: **The Poacher’s Daughter** (companion, 1 Effort, already in the card catalogue). Deal 6. If the enemy is winding up, deal 12 instead. *Upgraded:* Deal 6, or 12 if the enemy is winding up. Costs 0 in the first round.  
  Shown as: A shot for a wind-up, meat in the wild, and a grudge against castles.  
  Fits wild · any · from door, spoils (The Poacher) · reads intent, keyword, place · does card, sight, convert · keys shot, scout
- **Light-Fingers** · Uncommon · picture `cutpurse` · `light-fingers`  
  *She will give your purse back at the end. Most of it.*  
  Once in each place she will lift one thing from a stall, common or uncommon: a check, odds shown. She can open a lock.  
  Asks: No wages. A fifth of the coin from every fight is hers.  
  Leaves: If the lift fails she is taken: pay 15 coin or lose her. She will not steal on holy ground, and thinks less of you for asking.  
  Card: **Light-Fingers** (companion, 0 Effort, already in the card catalogue). Draw 1 card. If this fight is won, gain 3 coin. *Upgraded:* Draw 2 cards. If this fight is won, gain 3 coin.  
  Shown as: Quick hands in a fight, quicker in a market.  
  Fits town, outcast · any · from door, spoils (The Cutpurse and Her Brother) · reads deck, coin · does card, trade, door · keys thief, lock
- **The Herb-Wife** · Uncommon · picture `herbwife` · `herb-wife`  
  *She knows what cures. It is the same list as what kills, differently measured.*  
  She can dress a wound. In every wild place she fills a pot of salve. Hedge-witches charge you 3 coin less: professional courtesy.  
  Asks: 2 coin at each gate.  
  Leaves: Give a name to a witchfinder, or carry his list with no name struck from it, and she is gone before he can read hers.  
  Card: **The Herb-Wife** (companion, 1 Effort, already in the card catalogue). The enemy gains 3 Hex. She takes her due: lose 1 Body. *Upgraded:* The enemy gains 5 Hex. She takes nothing.  
  Card: **Poultice** (companion, 0 Effort). Once in a fight. Heal 3, or 6 if a Wound is in your hand. *Upgraded:* Once in a fight. Heal 3, or 6 if a Wound is in your hand, and that Wound is out of this fight.  
  Shown as: A curse, a cure, and a friend in the old trade.  
  Fits wild, outcast, uncanny · any · from door, service · reads burden, type, place · does card, convert, trade · keys healer, witch
- **The Deserter** · Uncommon · picture `deserter` · `deserter`  
  *He ran once. He has been explaining it ever since, mostly to himself.*  
  He knows where armies are: at the roads, a war place shows its law and its boss.  
  Asks: 2 coin at each gate.  
  Leaves: In a fight where you fall below a third of your Body, his card is out for the rest of it. Holds hang deserters: he waits outside them unless you can hide him.  
  Card: **He Knows the Drill** (companion, 1 Effort). Deal 7. Against a soldier or anyone who Serves a lord, deal 10 and ignore Armour. *Upgraded:* Deal 7, or 10 and ignore Armour against a soldier or anyone who Serves a lord. Costs 0 in the first round.  
  Shown as: Knows soldiers, inside and out. Knows the way to the rear as well.  
  Fits war, wild · any · from spoils, door (The Starved Deserter) · reads nature, road, body · does card, sight · keys scout
- **The Charcoal-Burner** · Uncommon · picture `charcoal-burner` · `charcoal-burner`  
  *He has not spoken since Lammas. Nothing has needed saying.*  
  He can make a camp anywhere: in wild places, once in the stay, use any three-door step as a rest instead. He can set a fire.  
  Asks: 1 coin at each gate.  
  Leaves: He does not go inside walls. He waits outside every town and hold, and if you spend three places running within walls he is not there when you come out.  
  Card: **Bank the Fire** (companion, 1 Effort). Gain 5 Guard now and 5 Guard at the start of next round. *Upgraded:* Gain 6 Guard now and 6 at the start of next round. Held.  
  Shown as: Slow, sure shelter, and a fire wherever you need one.  
  Fits wild · any · from door, unknown · reads place · does card, door, road · keys fire
- **The Flagellant** · Uncommon · picture `flagellant` · `flagellant`  
  *He is sorry for everything. He would like you to be.*  
  You pass for a penitent beside him. At any rest he will scourge a sin out of you: a Guilt becomes a Wound, which a leech can mend.  
  Asks: No wages.  
  Leaves: He will not watch you buy comfort. Rest twice in one place, or pay for a bed, and he walks on.  
  Card: **Mortify** (companion, 0 Effort). Lose 2 Body. Gain 1 Effort, and the enemy gains 2 Fear. *Upgraded:* Lose 2 Body. Gain 1 Effort, draw 1 card, and the enemy gains 2 Fear.  
  Shown as: Effort for blood, and a way to turn guilt into something a leech understands.  
  Fits holy, outcast · any · from door, spoils · reads body, burden · does card, convert, burden · keys penitent
- **The Heretic Preacher** · Uncommon · picture `heretic-preacher` · `heretic-preacher`  
  *He has read the book himself. That was the first offence.*  
  He draws a crowd. In town and outcast places a three-door step shows four doors.  
  Asks: No wages.  
  Leaves: He leaves if you take a blessing or pay a shrine for anything. While he walks with you, the enemy at every holy gate is one level higher.  
  Card: **The Word Against** (companion, 1 Effort). The enemy gains 4 Hex. One who Serves a lord or the church gains 4 Fear as well. *Upgraded:* The enemy gains 4 Hex, and 4 Fear if it Serves a lord or the church. Costs 0 if you have played a curse or a Litany this round.  
  Shown as: A tongue that curses the mighty and opens doors among the poor.  
  Fits outcast, town · any · from door, spoils (The Road Preacher) · reads nature, place, type · does card, door, hunted · keys speaker
- **The Plague Doctor** · Uncommon · picture `plague-doctor` · `plague-doctor`  
  *The beak is stuffed with herbs. So, he believes, is the problem.*  
  He can dress a wound. At any rest he cures The Pox or Grave-Rot for 6 coin.  
  Asks: 3 coin at each gate.  
  Leaves: He follows the sickness. When a plague road or a leper road is among those offered, take it or pay him 8 coin to pass it by. Refuse both and he goes there without you.  
  Card: **Fumigate** (companion, 1 Effort). Heal 4. A Pox, a Grave-Rot or a Bleeding in your hand is out of this fight. *Upgraded:* Heal 4. A Pox, a Grave-Rot or a Bleeding in your hand is out of this fight, and you draw 1 card.  
  Shown as: Physic for the sicknesses nobody else will touch. He chooses some of your roads.  
  Fits outcast, town · any · from door, service (The Plague Cart) · reads burden, road · does card, burden, road · keys healer
- **The Journeyman Smith** (best) · Uncommon · picture `smith` · `journeyman-smith`  
  *Three years on the road before the guild calls him master. This is three.*  
  He mends gear for nothing. At every second place, when you rest, he upgrades one card in your deck.  
  Asks: 4 coin at each gate.  
  Leaves: After 5 upgrades his masterpiece is done: he leaves at the next town a master, and gives you one uncommon weapon of three.  
  Card: **Hammer Hand** (companion, 1 Effort). Deal 7. The enemy loses 2 Armour for the rest of the fight. *Upgraded:* Deal 7. The enemy loses 3 Armour for the rest of the fight, and its Guard this round.  
  Shown as: A smith on the road with you: better cards, mended gear, and a parting gift.  
  Fits town, hold, war · any · from service, door · reads deck, keyword · does card, deckwork, grow
- **The Relic-Thief** · Uncommon · picture `relic-thief` · `relic-thief`  
  *He can tell a saint’s bone from a pig’s. He sells both as saint.*  
  He knows what a thing is: you are told a relic’s cost before you take it. Ventures in holy places and ruins hold one more find.  
  Asks: No wages. Half of whatever any relic sells for.  
  Leaves: Go 4 places without a ruin or a holy place and he leaves at night, with the holiest thing you own.  
  Card: **From the Altar** (companion, 1 Effort). Deal 6. Against the Dead, the Bodiless and the Fearless, gain 6 Guard as well. *Upgraded:* Deal 6 and gain 6 Guard. Against the Dead, the Bodiless and the Fearless, it costs 0.  
  Shown as: An eye for relics and a hand for taking them.  
  Fits holy, ruin · any · from door, spoils · reads nature, place · does card, sight, road · keys thief, holy
- **The Candle-Bearer** · Uncommon · picture `cult-acolyte` · `candle-bearer`  
  *She carries a light for something. She has never said for what.*  
  In uncanny places a three-door step shows four doors, and she knows the old trade.  
  Asks: No wages. In every uncanny place she names one door, and you take it.  
  Leaves: She waits outside holy ground, and leaves if you accept a blessing.  
  Card: **Say the Other Words** (companion, 1 Effort). The enemy gains 6 Hex. A Dread joins your discard for this fight. *Upgraded:* The enemy gains 6 Hex.  
  Shown as: A strong curse with a chill in it, and more doors where the world is thin.  
  Fits uncanny, ruin · any · from door, unknown · reads place, type · does card, door, cost · keys witch, light
- **The Moneylender’s Bruiser** · Uncommon · picture `bruiser` · `moneylenders-bruiser`  
  *He is here to see that nothing happens to you. Until it is paid.*  
  In a deal, a threat with him behind it weighs double.  
  Asks: No wages while a Debt is in your deck: the lender pays him.  
  Leaves: He leaves the day your last Debt is cleared. At 4 Debts he stops protecting the investment: his card is out of your deck, and he is in the fight when the Creditor comes.  
  Card: **Collect** (companion, 1 Effort). Deal 8. If the enemy breaks this round, gain 5 coin. *Upgraded:* Deal 8. If the enemy breaks at any time after this is played, gain 5 coin.  
  Shown as: Muscle on loan, for as long as you owe.  
  Fits town · any · from service (The Creditor) · reads burden, ending · does card, trade, cost
- **The Duellist’s Second** · Uncommon · picture `duelist` · `duellists-second`  
  *He holds the coats, counts the paces, and writes to the widow.*  
  He arranges things. In town and hold places, one fight in the stay may be made a formal meeting: the enemy and its first two moves are shown before you choose it.  
  Asks: 3 coin at each gate.  
  Leaves: Play a Foul card under Terms he has called and he leaves the field, and the fight goes on to the death.  
  Card: **Call the Terms** (companion, 0 Effort). Once in a fight. Gain 4 Guard. Against one living enemy who is not a boss, name Terms: to first blood, the fight ends when either side has lost half its greatest Body. *Upgraded:* Once in a fight. Gain 8 Guard. Against one living enemy who is not a boss, name Terms: to first blood.  
  Shown as: Makes a fight shorter and more polite, and tells you who you are meeting.  
  Fits town, hold · any · from door, spoils (The Duellist) · reads keyword, nature · does card, ender, sight · keys speaker
- **The Gleeman** · Uncommon · `gleeman`  
  *He is making a song about you. You were not consulted on the tune.*  
  He sings for supper: 3 coin at every town gate. Your reputations travel ahead of you: each one counts double, for good and ill.  
  Asks: 2 coin at each gate.  
  Leaves: He sings what happened. Yield, and a Shame joins your deck. Yield twice and he finds a better subject.  
  Card: **The Ballad of You** (companion, 1 Effort). Gain 5 Guard. The enemy gains 1 Fear for each boss you have beaten this run, up to 6. *Upgraded:* Gain 5 Guard. The enemy gains 1 Fear for each boss you have beaten this run, up to 6. Costs 0.  
  Shown as: A song that grows with your name, and carries it.  
  Fits town, hold · any · from service, door · reads ending, attr · does card, grow, trade
- **The Pedlar** · Uncommon · `pedlar`  
  *Ribbons, needles, and a saint’s tooth, if you are the sort who asks.*  
  A stall that walks with you: at any rest you may buy from two common goods. What you sell fetches half its price. Your goods hold 2 more of each.  
  Asks: No wages. He trades on his own account.  
  Leaves: He will not go to a war place or under the ground: he waits outside. Yield while he stands by you and he counts himself robbed, and goes.  
  Card: **Something in the Pack** (companion, 0 Effort). Draw 1 card. If it is a burden, discard it and draw another. *Upgraded:* Draw 2 cards. Discard any burdens drawn and draw again for each.  
  Shown as: A shop on legs, and a hand that finds the right thing.  
  Fits town, wild · any · from door, service · reads burden, deck, coin · does card, trade · keys bearer
- **The Foundling** · Uncommon · `foundling`  
  *She does not say where she came from. She counts the exits.*  
  She goes where you cannot: once in each place she opens a door that is barred from the other side. People soften: in a deal with common folk, she is one weight on your side.  
  Asks: 1 coin at each gate, and food.  
  Leaves: Every war place and every place under the ground that she sees puts a Dread in your deck: her nights, not yours. Leave her somewhere safe and she stays there.  
  Card: **The Foundling** (companion, 0 Effort, already in the card catalogue). Draw 1 card and gain 2 Guard. She watches your back. *Upgraded:* Draw 1 card and gain 2 Guard, or 6 Guard if a Wound is in your deck.  
  Shown as: Small enough to get through, and a reason for strangers to be kind.  
  Fits town, outcast, war · any · from unknown, door · reads place, burden · does card, door, burden · quest `the-foundlings-promise`

### Rare followers (9)

- **The Banner-Bearer** · Rare · picture `sergeant` · `banner-bearer`  
  *He has carried it through four defeats. He does not count those.*  
  You may keep 1 more follower. A follower who would leave over wages stays one more place. He bears a banner for you: it is not heavy while he lives.  
  Asks: 6 coin at each gate.  
  Leaves: He leaves if you yield. He has stood under worse.  
  Card: **The Banner-Bearer** (companion, 1 Effort, already in the card catalogue). The enemy gains 5 Fear. Your other companions’ cards cost 1 less this round. *Upgraded:* The enemy gains 5 Fear. Your other companions’ cards cost 1 less this round. Held.  
  Shown as: A standard to rally to: more company, and cheaper to command.  
  Fits war, hold · mid · from door, boss · reads follower, keyword, ending · does card, rule · keys bearer
- **The Hedge Knight** · Rare · picture `hedge-knight` · `hedge-knight`  
  *No land, one horse, and a name he insists on in full.*  
  You are in a knight’s company: men of rank will speak with you, and knights offer Terms before they fight you.  
  Asks: A third of the coin from every boss.  
  Leaves: Play a Foul card and he rides off. His shield stays in your deck as a Broken Oath.  
  Card: **Lance Couched** (companion, 2 Effort). Deal 16. In the first round, deal 22. *Upgraded:* Deal 16. In the first round, deal 22 and it costs 1.  
  Card: **His Shield Before You** (companion, 1 Effort). Oath. Gain 9 Guard. *Upgraded:* Oath. Gain 9 Guard. Held.  
  Shown as: A charge to open a fight and a sworn shield, for a man who keeps to the rules.  
  Fits hold, war · mid · from spoils, door (The Hedge Knight) · reads keyword, nature · does card, ender, cost · keys knight, speaker
- **The Headsman** · Rare · picture `executioner` · `headsman`  
  *He takes the hood off to eat. People prefer it on.*  
  After the first enemy you kill in a place, he hangs it at the gate: every other living enemy there breaks 4 Body sooner.  
  Asks: 8 coin at each gate, and 2 coin a head.  
  Leaves: He is paid by the piece. Let three enemies running live (broken, yielded, ransomed) and he looks for a master with more work.  
  Card: **The Block** (companion, 2 Effort). Deal 12. An enemy at half its Body or less takes 20 instead. *Upgraded:* Deal 12, or 20 to an enemy at half its Body or less. Then it costs 1.  
  Shown as: A finishing stroke, and an example made for the rest of the place.  
  Fits town, hold, war · mid · from service, door (The Headsman) · reads body, ending · does card, ender, cost
- **The Quiet Woman** · Rare · picture `assassin` · `assassin`  
  *You hired her in a crowd and could not afterwards describe her.*  
  Before the boss of a place, pay her 15 coin: he starts the fight at three quarters of his Body. Something in his supper.  
  Asks: 10 coin at each gate.  
  Leaves: Unpaid once, she leaves. The next gate is barred by the Knife-Man, who has been told you are behind with a bill.  
  Card: **Not There** (companion, 0 Effort). Foul. Once in a fight. Deal 10. If nothing has yet struck the enemy this fight, deal 20. *Upgraded:* Foul. Once in a fight. Deal 10, or 20 if nothing has yet struck the enemy this fight. Held.  
  Shown as: The first blow of a fight, before it is one. Expensive, and not forgiving of arrears.  
  Fits town, hold, outcast · mid · from service, door · reads keyword, coin · does card, ender, hunted · keys poison, hidden
- **The Bog Witch** · Rare · picture `bog-witch` · `bog-witch`  
  *She came out of the fen for you. She has not said why.*  
  She does a hedge-witch’s work at any rest, at half the price. An uncanny place shows its law at the roads.  
  Asks: No coin. In every place she takes the first card you are offered as a reward: you get nothing from that fight.  
  Leaves: She waits outside holy ground. Yield to a witchfinder, or lose to one, and she burns.  
  Card: **Ill-Wish** (companion, 1 Effort). The enemy gains 6 Hex. *Upgraded:* The enemy gains 6 Hex and loses its Guard.  
  Card: **Take This Instead** (companion, 0 Effort). Once in a fight. Put a burden from your hand on the enemy: it loses 6 Body, and the burden is out of this fight. With no burden in hand: deal 4. *Upgraded:* Put a burden from your hand on the enemy: it loses 6 Body, and the burden is out of this fight. With no burden in hand: deal 4.  
  Shown as: Curses, and a way to hand your burdens to somebody else. She is paid in what you might have learned.  
  Fits uncanny, water, wild · mid · from door, quest · reads burden, type, place · does card, burden, trade, cost · keys witch, healer
- **The Abbess in Exile** · Rare · picture `abbess` · `abbess-in-exile`  
  *Her house was dissolved. She was not.*  
  She keeps a household: every follower’s wages are halved, and nobody leaves over pay. She speaks for you in holy places and in holds, and can read.  
  Asks: No wages. She sets a rule: no Foul card may be added to your deck, and you rest at every holy place you enter.  
  Leaves: Break the rule and she leaves, and takes with her any follower who came from holy ground.  
  Card: **Rule of the House** (companion, 1 Effort). Gain 7 Guard. Litany 3. *Upgraded:* Gain 7 Guard. Litany 3. Held.  
  Shown as: Order: cheaper, steadier company, under a rule you must keep too.  
  Fits holy, hold · mid · from door, quest · reads follower, keyword, place · does card, trade, cost · keys speaker, read, holy
- **The Outlaw Chief** · Rare · picture `outlaw-chief` · `outlaw-chief`  
  *Forty men would die for him. He has checked.*  
  In wild and outcast places you pay no levy, and a three-door step shows four doors. Outlaws know you for one of theirs.  
  Asks: A third of the coin from every fight.  
  Leaves: He waits outside towns and holds, and while he rides with you the law looks harder. Carry 100 coin or more and one morning he has taken half and gone.  
  Card: **My Lads** (companion, 2 Effort). Deal 5 three times. *Upgraded:* Deal 5 three times. Costs 1 against an enemy who stands alone.  
  Card: **Out of the Trees** (companion, 0 Effort). Once in a fight, in the first round only. Deal 8, and the enemy loses its Guard. *Upgraded:* Once in a fight. Deal 8, and the enemy loses its Guard.  
  Shown as: A band at your back in the greenwood. Do not get rich in front of him.  
  Fits wild, outcast · mid · from boss, door · reads place, nature, coin · does card, door, law, cost · keys outlaw, scout
- **A Lord’s Hostage** · Rare · `a-lords-hostage`  
  *Twelve years old, well fed, and worth more than everything you own.*  
  Holds receive you as a guest: no levy, and one service there costs nothing. Deliver him to a hold at least 5 places on: 60 coin.  
  Asks: 5 coin at each gate: he is kept as befits him.  
  Leaves: Leave him outside any gate and he is gone by morning. Lose a fight with him beside you and his father’s men come for you.  
  Card: **Not Before the Boy** (companion, 0 Effort). Once in a fight. An enemy who Serves a lord is Stalled this round. Against anyone else: gain 4 Guard. *Upgraded:* Once in a fight. An enemy who Serves a lord is Stalled this round. Against anyone else: gain 8 Guard.  
  Shown as: A shield no liveried man will strike, and a ransom at the end of the road.  
  Fits hold, war · mid · from boss, unknown · reads nature, place, road · does card, law, trade, road · keys speaker, knight
- **The Hungry Clerk** (best) · Rare · picture `magistrate` · `hungry-clerk`  
  *He knows every law in the realm, and has eaten well under none.*  
  He reads the law of every place at the gate and finds the gap in it: once in each stay, one clause of the law does not bind you.  
  Asks: 5 coin at each gate, and he eats like two men.  
  Leaves: He will take any paying post. At a town with a scribe, give him 10 coin to stay or watch him go.  
  Card: **Point of Law** (companion, 1 Effort). The enemy’s attack loses 5 this round. A lawman or anyone who Serves a lord is Stalled instead. *Upgraded:* The enemy’s attack loses 5 this round, and you draw 1 card. A lawman or anyone who Serves a lord is Stalled instead.  
  Shown as: Somebody who has read the small print of every place you walk into.  
  Fits town, hold, holy · mid · from service, door · reads law, nature, intent · does card, law · keys read, writ, speaker

### Legendary followers (3)

- **The Fallen Paladin** (best) · Legendary · picture `fallen-paladin` · `fallen-paladin`  
  *He still says the office every dawn. Nobody is listening. He knows.*  
  Holy things still know him: he may carry an altar or a relic past any gate with no levy, and he names the nature of any enemy among the Dead before you meet it.  
  Asks: 5 coin at each gate. It goes on drink.  
  Leaves: Keep an oath to its end with him beside you and he is restored: his card is upgraded and he takes no more pay. Break one and he is gone, and a Doubt stays.  
  Card: **What Is Left of the Vow** (companion, 1 Effort). Deal 6 and gain 6 Guard. If a Guilt, a Shame or a Broken Oath is in your hand, deal 10 and gain 10. *Upgraded:* Deal 6 and gain 6 Guard, or 10 and 10 with a Guilt, a Shame or a Broken Oath in your hand. Then it costs 0.  
  Shown as: Fights best beside someone as stained as he is. He can be mended, or finished.  
  Fits holy, ruin, war · mid · from unknown, door · reads burden, quest, nature · does card, grow, sight · keys holy, bearer
- **The Revenant Knight** · Legendary · picture `revenant-knight` · `revenant-knight`  
  *He got up for one reason. He will lie down when it is done.*  
  The Dead take you for his squire: Dead enemies do nothing in the first round. He needs no pay, no food, and no sleep.  
  Asks: He hunts the one who killed him, a boss he names when he joins. At every set of roads he points; go another way and a Dread joins your deck.  
  Leaves: When his killer is dead he lies down where he stands, and leaves you his sword. He waits outside holy ground.  
  Card: **He Does Not Tire** (companion, 1 Effort). Deal 8 and gain 4 Guard. From round 5 on it costs 0. *Upgraded:* Deal 8 and gain 4 Guard. From round 3 on it costs 0.  
  Shown as: A dead man who fights longer than the living, on his way to one particular fight.  
  Fits ruin, war, uncanny · mid · from venture, unknown · reads nature, road, quest · does card, road, grow · keys dead, knight
- **The Hungry Child** (best) · Legendary · `the-hungry-child`  
  *It was sitting by the road. It has not grown, or stopped eating.*  
  At every gate it eats one card from your deck, for good. You choose which, burdens included. If you will not choose, it does.  
  Asks: It is always hungry. Once your deck holds 10 cards or fewer, it starts on you: 1 from your greatest Body at every gate.  
  Leaves: It does not leave, and nothing you do troubles it. Town and holy doors close when they see it: three-door steps there show two doors. No other follower will walk beside it.  
  Card: **It Looks at Them** (companion, 1 Effort). Gain 5 Guard. The enemy gains 1 Fear for each card the Child has eaten, up to 10. *Upgraded:* Gain 5 Guard. The enemy gains 1 Fear for each card the Child has eaten, up to 10. Even the Fearless take half.  
  Shown as: It eats what you do not want to carry. One day there will be nothing left that you do not want.  
  Fits uncanny, wild, outcast · mid · from unknown · reads deck, body, place, follower · does card, deckwork, grow, cost  
  Note: Legendary. Removal at every gate, burdens included, is the cleanest deck the game allows. It is paid for in doors, in company, and at the end in Body.

### Mythic followers (1)

- **The Grave-Bride** (best) · Mythic · picture `grave-bride` · `the-grave-bride`  
  *She was promised, and buried in the dress. A promise is a promise.*  
  The Dead know whose you are: Dead enemies do nothing for the first two rounds, and every living enemy starts with 4 Fear. She needs nothing.  
  Asks: You are hers. No living follower will join you or stay. At every gate she takes 1 from your greatest Body: it is cold where she is.  
  Leaves: She does not leave. On holy ground she waits at the gate, and you go in without her cards and with a Dread for the stay.  
  Card: **Her Hand in Yours** (companion, 0 Effort). Lose 3 Body. The enemy loses 9 Body, and no Guard stops it. *Upgraded:* Lose 2 Body. The enemy loses 9 Body, and no Guard stops it.  
  Card: **Till Death** (companion, 2 Effort). Once in a fight. Gain 10 Guard. If you would die this round, you stand at 1 Body instead. *Upgraded:* Once in a fight. Gain 10 Guard. If you would die this round, you stand at 1 Body instead. Held.  
  Shown as: A wife among the dead: they will not touch you, and the living will not come near. She is cold to hold.  
  Fits any · mid · from quest · reads nature, body, follower · does card, rule, cost · keys dead · quest `the-wedding-road`  
  Note: Mythic. A clock on the run (greatest Body falls every place) in exchange for the strongest pair of companion cards in the list and near-immunity to one family of enemy.

## Boons, scars and traits

Lasting changes to the character that are not things: blessings, training, reputations, injuries that also give something, vows.

### Blessings (10)

- **Shriven** · Common · `shriven`  
  *Clean, for now. It is the “for now” that costs.*  
  Lift every Guilt and Shame from your deck. The next 2 that would join it do not.  
  Shown as: A clean conscience, and a little room to dirty it.  
  Fits holy · any · from service, door · reads burden · does burden, ward, charge
- **Blessed of the Road** · Common · `blessed-of-the-road`  
  *A wayside saint with no nose. He has seen everybody off.*  
  Whenever the place you enter is of a different family from the last, gain 1 Nerve at the gate.  
  Shown as: Nerve for a traveller who keeps changing ground.  
  Fits holy, wild · any · from door, service · reads road, place, nerve · does trigger, road
- **Grace at Table** · Common · `grace-at-table`  
  *Bread broken with somebody goes farther.*  
  Whenever you rest, heal 2 more for each follower with you, up to 6.  
  Shown as: Rest is better in company.  
  Fits holy, town · any · from service, door · reads follower · does number
- **Anointed** · Uncommon · `anointed`  
  *Oil on the forehead. It does not wash off. Other things do.*  
  Every Oath card in your deck counts as upgraded. Play a Foul card and the blessing is gone for good.  
  Shown as: Your sworn cards are better than they were, while you stay clean.  
  Fits holy, hold · any · from service, quest · reads keyword · does deckwork, cost  
  Note: An upgrade that is conditional and can be lost: one of the ways to upgrade that is not a purchase.
- **Bell-Blessed** · Uncommon · `bell-blessed`  
  *Baptised under the great bell. It still hums in your teeth.*  
  Your attacks are not halved against the Bodiless. Take any service from a witch and the blessing leaves you.  
  Shown as: Your steel bites what has no body. The old trade is closed to you.  
  Fits holy · any · from service, door · reads nature · does rule, cost
- **Born in a Caul** · Uncommon · `born-in-a-caul`  
  *Your mother kept it in a jar. Sailors offered her silver.*  
  The first hazard you turn in any venture does nothing. Fen-Water cannot join your deck. A hedge-witch gives 30 coin for the caul, and the blessing goes with it.  
  Shown as: Luck against the first mischance, and proof against drowning. Worth money to the wrong people.  
  Fits water, uncanny · any · from start, unknown · reads burden · does ward, trade
- **Saint’s-Day Child** · Uncommon · `saints-day-child`  
  *Born on the feast. The saint has taken a mild interest ever since.*  
  Your guard cards count as Litany cards when later Litany cards are reckoned.  
  Shown as: Every guard you play is a line of the prayer.  
  Fits holy · any · from start, service · reads keyword, type · does rule
- **Unction** · Rare · `unction`  
  *The last rites, taken early. The priest said it could do no harm.*  
  The first time in each place that you fall below a quarter of your Body, heal 8. Your greatest Body can never rise again.  
  Shown as: Something catches you once in every place. You have been signed off as finished.  
  Fits holy, outcast · mid · from service · reads body · does ward, cost
- **The King’s Touch** · Rare · `the-kings-touch`  
  *A king laid hands on you for the evil. One of you was cured.*  
  The Pox and Grave-Rot cannot join your deck. In outcast places the sick come to be touched: gain 6 coin in alms at the gate. Kill anyone who Serves a lord and it is gone.  
  Shown as: Proof against sickness, and the sick will pay to stand near you. It is the king’s, and can be withdrawn.  
  Fits outcast, hold · mid · from quest, service · reads burden, place, ending · does ward, trade, cost
- **The Patience of Stones** (best) · Mythic · `the-patience-of-stones`  
  *The stones on the heath were men once, who learned to wait.*  
  When a round ends you keep every card in your hand, and draw only up to five. Burdens are kept too: a burden in your hand stays there until the fight is over.  
  Shown as: Nothing in your hand is ever lost. Nothing in your hand ever leaves, either.  
  Fits any · late · from quest · reads deck, burden, keyword · does rule, cost · quest `the-patience-of-stones`  
  Note: Mythic. Every card is Held, with no draw penalty. The cost is that every burden drawn shrinks the hand for the rest of the fight, so a clean deck is everything and Nerve becomes the only way to clear a clogged hand.

### Training (12)

- **Shield-Trained** · Common · `shield-trained`  
  *Six weeks of a sergeant hitting your shield until you stopped flinching.*  
  Your guard cards block 1 more, or 2 more while you carry a shield in the off hand.  
  Shown as: Better guards, best behind a shield.  
  Fits war, hold · any · from service, door · reads gear, type · does number
- **Long Point** · Common · `long-point`  
  *The first lesson: be where his sword is not, and yours is.*  
  In a round where the enemy shows an attack, your first attack deals 3 more.  
  Shown as: Strike harder into an attack.  
  Fits town, hold, war · any · from service, door · reads intent · does number
- **Lettered** · Common · `lettered`  
  *You can read. It has made you no happier.*  
  You can read and reckon. Scribes charge you 5 coin less, and you know what a sealed letter says before you carry it.  
  Shown as: Reading opens doors, and letters.  
  Fits holy, town · any · from service, start · reads coin · does door, trade, sight · keys read
- **Leechcraft** · Uncommon · `leechcraft`  
  *A season with the barber. You know now what is inside people.*  
  You can dress a wound. Once in each place, at a rest, lift one Wound that you took in this place.  
  Shown as: Mend your own fresh Wounds, once a place.  
  Fits town, war, outcast · any · from service · reads burden · does burden · keys healer
- **Reckoner** · Uncommon · `reckoner`  
  *You know what a thing is worth, which is seldom what is asked.*  
  In a deal you see what each thing weighs on the scale before you load it. A lender’s terms are shown in full before you sign.  
  Shown as: See the true weights in any bargain.  
  Fits town · any · from service, door · reads coin · does sight, trade · keys read
- **Small Words** · Uncommon · `small-words`  
  *The old woman taught you to say it under your breath, and wait.*  
  Your curse cards are Held.  
  Shown as: Keep a curse in hand until the moment for it.  
  Fits uncanny, outcast · any · from service, door · reads type, keyword · does rule · keys witch
- **Read the Stance** · Uncommon · `read-the-stance`  
  *The shoulder goes first. It always does.*  
  You have Foresight in the first round of every fight, and you always know which face of a two-faced move is coming.  
  Shown as: Know the enemy’s second move before your first.  
  Fits town, hold, war · any · from service, spoils (The Duellist) · reads intent, keyword · does sight
- **Practised Hand** (best) · Uncommon · `practised-hand`  
  *Do a thing six times and the seventh does itself.*  
  A tally is kept of the cards you play in each place. Leave by the way out having played one card 6 times or more, and that card is upgraded.  
  Shown as: The card you lean on hardest in a place comes out of it better.  
  Fits any · any · from service, door, quest · reads deck · does deckwork, grow  
  Note: Upgrade by use. A thin deck earns it every place; a fat one must choose what to practise.
- **Siege-Craft** · Uncommon · `siege-craft`  
  *You have served a trebuchet. You know what a wall is afraid of.*  
  You can break a thing open. Before the boss of a war or hold place you may hire the engines: pay 10 coin and he starts 10 Body down. Rockfall in a venture costs you nothing.  
  Shown as: The engineer’s eye: walls, gates and the men behind them.  
  Fits war, hold · any · from service, spoils · reads place, coin · does trigger, ward, door · keys force
- **Second Wind** · Rare · `second-wind`  
  *There is always a little more. Finding it costs.*  
  The first time in each fight that you spend Nerve, gain 1 Effort. Your Nerve holds 1 less.  
  Shown as: Steeling yourself buys Effort, once a fight. Less Nerve to spend.  
  Fits war, wild · mid · from service, boss · reads nerve · does convert, cost
- **Captain’s Voice** · Rare · `captains-voice`  
  *They do not obey the words. They obey the certainty.*  
  Once in each round, if you have played no attack, your first companion card costs 0. If you have no follower, lose 1 Nerve at every gate: there is nobody to be certain at.  
  Shown as: Lead, and your people act for nothing. It needs somebody to lead.  
  Fits war, hold · mid · from service, boss · reads follower, type, nerve · does rule, cost
- **Master-Stroke** · Legendary · `master-stroke`  
  *One blow, practised until it is the only thing you are sure of.*  
  Name one upgraded attack in your deck: it is upgraded again, and costs 1 less. It is the only card you may ever upgrade twice. If it leaves your deck, the training goes with it.  
  Shown as: One card, taken further than any card should go.  
  Fits hold, town, war · mid · from quest, boss (The Champion of the Lists) · reads deck, type · does deckwork, cost  
  Note: Legendary. A second upgrade, once a run, on one card. A 2-cost attack becomes a 1-cost attack, a 1-cost a free one.

### Reputations (11)

- **Forsworn** · Common · `forsworn`  
  *You swore, and then you did the other thing.*  
  Nobody takes your promise in a deal, and no Oath card can join your deck. Your Foul cards deal 2 more: there is nothing left to be careful of. Outlaws know you for one of theirs.  
  Shown as: No word to give, and nothing to hold you back.  
  Fits any · any · from quest, unknown · reads keyword · does number, door, cost · keys outlaw
- **Grave-Robber** · Common · `grave-robber`  
  *The dead have no use for it. This is your whole theology.*  
  Ventures in ruins and under the ground hold one more find. Shrines charge you 5 coin more. The Dead are one level higher: they have been told.  
  Shown as: More from the graves, less from the church, and the Dead know your face.  
  Fits ruin, under · any · from venture, quest · reads place, nature · does trade, hunted
- **Known Oathkeeper** · Uncommon · `known-oathkeeper`  
  *Your word is good. People keep testing whether it still is.*  
  In a deal, your promise weighs double. A Promise in your hand may be discarded for nothing when drawn. Break any oath and this becomes Forsworn.  
  Shown as: Your promises are worth something, and weigh less on you.  
  Fits any · any · from quest · reads burden, quest · does trade, burden, cost · keys speaker
- **Giant-Killer** · Uncommon · `giant-killer`  
  *It was bigger than you. They tell it bigger still.*  
  Any enemy whose greatest Body is more than twice yours starts the fight with 5 Fear.  
  Shown as: The big ones have heard of you.  
  Fits any · mid · from boss, quest · reads body, keyword · does trigger
- **Friend of the Commons** · Uncommon · `friend-of-the-commons`  
  *They will hide you in the hayloft. They will not fight for you.*  
  Prices in town and outcast places are a quarter less. Common folk under arms (levies, deserters, starving men) break 4 Body sooner. Every hold takes 5 coin more from you at the gate.  
  Shown as: The poor are on your side. The castles have noticed.  
  Fits town, outcast · any · from quest, door · reads place, nature, coin · does trade, ender, cost
- **King’s Man** · Uncommon · `kings-man`  
  *You did the crown a service. The crown remembers, in its way.*  
  Hold places take no levy from you. Anyone who Serves a lord takes your yield for a quarter of your purse. In outcast places every enemy is one level higher.  
  Shown as: The law is gentle with you. The lawless are not.  
  Fits hold, town · any · from quest, boss · reads nature, place, ending, law · does law, ender, hunted · keys lawman
- **The Butcher** · Uncommon · `the-butcher`  
  *They yielded. You went on.*  
  Living enemies break 5 Body sooner: they have heard what you do. No enemy will ever accept your yield, and no follower from holy ground will join you.  
  Shown as: Men break sooner in front of you. Nobody will show you the mercy you did not.  
  Fits war · any · from quest, spoils · reads ending · does ender, cost
- **Merciful** · Uncommon · `merciful`  
  *Word gets round that you can be surrendered to.*  
  A broken enemy pays 5 coin more. When you break an enemy without killing it, the next living enemy in the same place breaks 3 Body sooner. Kill an enemy who had broken, and it is gone.  
  Shown as: Sparing one makes the next quicker to give in.  
  Fits any · any · from quest, spoils · reads ending · does ender, trade, cost
- **Witch-Named** · Uncommon · `witch-named`  
  *Somebody said it in the market. That is all it takes.*  
  Your curse cards give 1 more Hex, and hedge-witches charge you half. Shrines are closed to you until you pay 10 coin in penance at each. The Witchfinder’s trail starts a step nearer.  
  Shown as: The old trade welcomes you. The church has opened a file.  
  Fits uncanny, outcast, town · any · from unknown, quest · reads type, place · does number, trade, hunted · keys witch
- **Twice-Bought** · Uncommon · `twice-bought`  
  *Everybody knows your price. Some of them are the enemy.*  
  A hired enemy (a sellsword, a toll-man, a bruiser, the Free Company) may be bought off in the middle of a fight: pay 1 coin for every 2 Body it has left, and it walks. It counts as broken and leaves no spoils. Your own followers’ wages are 1 coin more.  
  Shown as: Hired men can be outbid in the middle of the work. So, they assume, can you.  
  Fits war, town · any · from quest, spoils · reads coin, nature, ending · does ender, trade, cost
- **Wolf’s-Head** (best) · Legendary · `wolfs-head`  
  *Outside the law. Anyone may kill you, as they might a wolf.*  
  The law of the place neither binds you nor protects you: nothing it forbids is forbidden to you, nothing it levies is taken, and nothing it grants is yours. The enemy at every town and hold gate is a lawman, one level higher.  
  Shown as: No law holds you anywhere. No law shelters you either, and every officer has your description.  
  Fits any · mid · from quest, boss (The Thief-Taker) · reads law, place, nature · does law, hunted, cost · keys outlaw · quest `the-wolfs-head`  
  Note: Legendary. Turns off the game’s best mechanic for one character, in both directions. Half the laws help; an outlaw loses those too.

### Scars (10)

- **Lame Leg** · Common · `lame-leg`  
  *It tells you when rain is coming. It tells you a great deal.*  
  You cannot yield: there is no running on it. You are Wounded at 9 Body lost in a round, not 7.  
  Shown as: Harder to Wound. No way out of a fight but through.  
  Fits war, wild · any · from spoils, unknown · reads ending, burden · does ward, cost
- **Flayed Back** · Common · `flayed-back`  
  *Forty less one. You counted. There was nothing else to do.*  
  Your greatest Body is 2 lower. The first Dread that would join your deck in each place does not. You pass for a penitent.  
  Shown as: A little less of you, and a little less left to fear.  
  Fits hold, holy, town · any · from unknown, spoils · reads burden, body · does ward, cost · keys penitent
- **One Eye** · Uncommon · `one-eye`  
  *You see half of everything. The half coming at you.*  
  You see what kind of move the enemy shows, but not its number. Your attacks deal 2 more, and your cards that give Fear give 2 more.  
  Shown as: You hit harder and frighten more, and never quite know how hard they will hit back.  
  Fits war · any · from spoils, unknown · reads intent, keyword · does number, cost
- **Burned Hand** · Uncommon · `burned-hand`  
  *It will not close properly. It opens well enough.*  
  No card is ever Held for you. Thrown effects happen twice.  
  Shown as: You cannot keep a card back. What you throw away, you throw hard.  
  Fits war, town · any · from spoils, unknown · reads keyword, nerve · does rule, cost
- **Rope-Scarred** · Uncommon · `rope-scarred`  
  *They cut you down too soon. Or not soon enough.*  
  While you are at 8 Body or less you have 1 more Effort. Lawmen know the mark: prices in town are a quarter more.  
  Shown as: Dangerous when nearly dead. Marked for anyone who looks at your neck.  
  Fits town, hold · any · from unknown, quest · reads body · does rule, trade, cost
- **Plague-Marked** · Uncommon · `plague-marked`  
  *It took the rest of the house. It looked at you and moved on.*  
  The Pox cannot join your deck, and sickness in a place does nothing to you. You pass for a leper whether you wish to or not: every follower’s wages are 1 coin more.  
  Shown as: The sickness has had its try. People keep their distance all the same.  
  Fits outcast, town · any · from unknown, door · reads burden, follower, place · does ward, trade, cost · keys leper
- **Grey Overnight** · Uncommon · `grey-overnight`  
  *You saw it. Your hair knew before you did.*  
  Your Nerve holds 1 more. You cannot rest in ruins or in uncanny places: you do not sleep there.  
  Shown as: More Nerve. No sleep where the world is thin.  
  Fits uncanny, ruin, under · any · from venture, unknown · reads nerve, place · does number, cost
- **Old Arrow** (best) · Rare · `old-arrow`  
  *The head is still in there. The leech said leave it. Mostly right.*  
  Old Arrow is in your deck for good: nothing lifts it.  
  Card: **Old Arrow** (burden, cannot be played). Cannot be played. While it is in your hand, your first attack this round deals 6 more. Unplayed: lose 1 Body. *Upgraded:* Cannot be played. While it is in your hand, every attack this round deals 4 more. Unplayed: lose 1 Body.  
  Shown as: A wound that never leaves, and reminds you how to hit.  
  Fits war, wild · any · from spoils, unknown · reads burden, type · does card, burden, cost
- **Skull-Cracked** · Rare · `skull-cracked`  
  *There is a soft place now. Sometimes the light comes in through it.*  
  At the start of every round, one card in your hand, chosen by chance, costs 0. You forget faces: an enemy shown plainly at the roads is only hinted to you.  
  Shown as: Each round something comes free. You no longer recognise who is waiting.  
  Fits war · mid · from spoils, unknown · reads deck, road · does rule, cost
- **Lost Fingers** · Rare · `lost-fingers`  
  *Three, from the sword hand. You learned to do everything the other way.*  
  Your hand slot takes off-hand gear only: you may carry two off-hand pieces. No weapon’s card may join your deck from the hand slot.  
  Shown as: Two shields, or a shield and a lantern, or two knives. Never a sword again.  
  Fits war, town · mid · from spoils, unknown · reads gear · does rule, cost

### Vows (10)

- **Fasting Vow** · Common · `fasting-vow`  
  *Hunger sharpens. Ask anything with ribs.*  
  Food heals you nothing: no bread, no board, no feast. Gain 1 Nerve at every gate.  
  Shown as: Nerve at every gate, and nothing from any table.  
  Fits holy, outcast · any · from service · reads nerve · does convert, cost · keys penitent
- **Vow of Poverty** · Uncommon · `vow-of-poverty`  
  *Give it away. It was only ever lent.*  
  At every gate, give away all but 15 coin. Each time you give 10 or more, your greatest Body rises by 1. Shrine services cost you nothing.  
  Shown as: A light purse, free shrines, and a body that hardens with every gift.  
  Fits holy · any · from service · reads coin, place · does convert, trade, cost · keys coinless, penitent
- **Vow of Silence** · Uncommon · `vow-of-silence`  
  *You have not said a word since. It has not been missed.*  
  You take no part in a deal, and your companion cards cost 1 more: nobody can be told anything. Each Litany card grows by 1 more, and your Nerve holds 1 more.  
  Shown as: Stronger prayer and steadier nerve. You cannot bargain or command.  
  Fits holy · any · from service · reads keyword, follower, nerve · does number, cost
- **Vow of Vengeance** · Uncommon · `vow-of-vengeance`  
  *You said the name aloud. Now it is a debt.*  
  Sworn against the last enemy who Wounded you. Against that enemy and its kind you have 1 more Effort in the first round. Until it is dead, every rest heals 3 less. When it dies: your greatest Body rises by 2 and your Nerve holds 1 more.  
  Shown as: An edge against one enemy, poor sleep until it is dead, and a reward when it is.  
  Fits any · any · from service, unknown · reads quest, nature · does rule, grow, cost
- **Barefoot Vow** · Uncommon · `barefoot-vow`  
  *You will feel every mile. That is what the miles are for.*  
  Your feet slot stays empty. At every holy place take one of two blessings for nothing. The first time you enter each family of place, your greatest Body rises by 1.  
  Shown as: No boots, a blessing at every shrine, and strength from every new kind of ground.  
  Fits holy · any · from service · reads gear, place, road · does grow, road, cost · keys pilgrim, penitent
- **Vow to Bury the Dead** · Uncommon · `vow-to-bury-the-dead`  
  *Everybody you kill, you owe a hole.*  
  After any fight in which you killed, bury them: pay 2 coin or lose 2 Body. Guilt cannot join your deck for a killing. The Dead rest easier near you: they start every fight 5 Body down.  
  Shown as: A small price on every kill, a clear conscience, and quieter graves.  
  Fits holy, ruin, war · any · from service · reads ending, burden, nature · does ward, trigger, cost · keys dig
- **Pilgrim’s Vow** · Uncommon · `pilgrims-vow`  
  *You said you would go. Out loud, in front of a priest.*  
  When a holy road is offered you must take it. At every holy place you reach, your greatest Body rises by 2 and one burden is lifted. Pass a holy road by and the vow is a Broken Oath in your deck.  
  Shown as: Holy ground makes you whole, and you may never walk past it.  
  Fits holy · any · from service · reads road, place, burden · does road, grow, burden, cost · keys pilgrim
- **Vow of the Open Hand** · Rare · `vow-of-the-open-hand`  
  *No iron. The founder managed. The founder was, admittedly, martyred.*  
  Your hand slot stays empty. Your attacks that cost 0 deal 4 more and your guard cards block 2 more. Adds Open Hand to your deck.  
  Card: **Open Hand** (attack, 0 Effort). Oath. Deal 7. *Upgraded:* Oath. Deal 7. Held.  
  Shown as: Fight with nothing in your hand, and be better at it than they expect.  
  Fits holy · mid · from service, quest · reads gear, deck · does card, number, cost
- **Blood-Brother** · Rare · `blood-brother`  
  *Two cut palms. It heals to a white line, on both of you.*  
  Sworn to one follower: they take no wages and never leave, and their cards are upgraded. If they die or are lost, two Guilts join your deck and you take the Vow of Vengeance against whoever did it.  
  Shown as: One follower becomes kin. Losing them will cost what losing kin costs.  
  Fits any · mid · from service, unknown · reads follower · does deckwork, trade, burden, cost
- **Vow of the Narrow Road** (best) · Rare · `vow-of-the-narrow-road`  
  *Fewer things, done better. The order had eleven members at its height.*  
  Whenever you are offered a card as a reward and take none, upgrade one card in your deck. You may buy no card, from anyone, for the rest of the run.  
  Shown as: Every card refused makes one you have better.  
  Fits holy, hold · any · from service, quest · reads deck · does deckwork, cost  
  Note: Upgrade by refusal. The deck stops growing and starts sharpening.

### Pacts (1)

- **The Tallyman’s Mark** (best) · Legendary · `the-tallymans-mark`  
  *Every account in the realm, kept on one stick. He has cut your notch.*  
  Whenever you draw a Debt, gain 1 Effort. A Debt joins your deck at every gate, and nothing lifts a Debt from you any more.  
  Shown as: Your debts work for you. There is another one at every gate, and none of them can ever be paid.  
  Fits town, outcast, uncanny · mid · from service, unknown · reads burden · does convert, burden, grow, cost · quest `the-creditors-loan`  
  Note: Legendary. Debt becomes fuel: each one is a dead card that pays an Effort. The deck fattens by a card a place for the rest of the run, and at 7 Debts the Creditor comes.

## Services

What somebody at a step will do for you, at a price. This is where the fight deck is cut, changed and improved, and where burdens are shed.

### Smith (5)

- **Temper** · Common · price · `temper`  
  *Heat, hammer, water. He will not be hurried, and charges as if he were.*  
  Upgrade one attack or guard card in your deck.  
  Price: 12 coin, and 4 more for each card he has tempered for you this run.  
  Shown as: A better blow or a better guard, for coin.  
  Fits town, hold, war · any · from service · reads deck, type, coin · does deckwork, trade
- **Reforge** · Uncommon · choice · `reforge`  
  *He looks at it a long while. “I can make something of this.”*  
  Name one attack or guard card. He shows three others of the same type and tier: take one in its place. An upgraded card stays upgraded.  
  Price: 10 coin.  
  The catch: The card you named is gone whether or not you like the three.  
  Shown as: Trade a card you are tired of for one of three like it.  
  Fits town, hold · any · from service · reads deck, type · does deckwork
- **Lighten** · Uncommon · price · `lighten`  
  *Fuller the blade, thin the rim. Less of it, so more of you.*  
  One card that costs 2 Effort costs 1 from now on. Its numbers fall by a third, rounded down.  
  Price: 15 coin.  
  The catch: It is a different card afterwards, and cannot be made heavy again.  
  Shown as: A heavy card made quick, and weaker for it.  
  Fits town, hold, war · any · from service · reads deck · does deckwork, cost  
  Note: Hew at 18 for 2 becomes 12 for 1: above the plain rate, and it changes what a round can hold.
- **Melt Down** · Uncommon · price · `melt-down`  
  *Everything is iron in the end. He tells you so while he works.*  
  He melts the piece and works the metal into your kit: upgrade two cards. A weapon upgrades attacks, armour or a shield upgrades guards, a charm or a tool upgrades tricks or curses.  
  Price: One piece of your gear, of uncommon tier or better. No coin.  
  The catch: The gear is gone, with its card if it had one.  
  Shown as: Turn a piece of gear you have outgrown into two better cards.  
  Fits town, war · any · from service · reads gear, deck · does deckwork, convert
- **The Smith Under the Hill** (best) · Legendary · deal · `the-wound-smith`  
  *He does not work iron. Iron, he says, has not suffered enough.*  
  He draws every Wound out of your deck and forges them into Scar-Iron, a hand weapon: your attacks deal 1 more for each Wound that went into it. He keeps one card from your deck as his fee; in the deal you may load the scale to steer which.  
  Price: Every Wound in your deck, and one card of his choosing.  
  The catch: He takes the fee first. Scar-Iron cannot be sold, mended, or melted down, and takes the hand slot until you die.  
  Shown as: Every Wound you carry, hammered into a blade. He chooses his own payment.  
  Fits under, uncanny, ruin · mid · from service · reads burden, deck · does burden, convert, deckwork, cost  
  Note: Legendary. He stands once in a run. A character carrying six Wounds walks out with a clean deck and a weapon better than any on a stall; a careful character has nothing to sell him.

### Leech (4)

- **Bleed and Bind** · Common · price · `bleed-and-bind`  
  *He washes his hands afterwards. It is a start.*  
  Lift one Wound from your deck for 6 coin. Or be dressed for 5 coin: heal 12.  
  Price: 6 coin a Wound. 5 coin to be dressed.  
  Shown as: Wounds closed and Body mended, at the usual rates.  
  Fits town, war, outcast, holy · any · from service · reads burden, body, coin · does burden, trade
- **Sell Blood** · Common · price · `sell-blood`  
  *He says it is for a countess. It is always for a countess.*  
  Gain 10 coin for each cupping.  
  Price: 5 Body a cupping, twice at most.  
  The catch: Body lost this way cannot be healed until you leave the place.  
  Shown as: Coin for blood, at a fair rate if you can spare it.  
  Fits town, outcast · any · from service · reads body, coin · does convert
- **The Saw** · Uncommon · price · `the-saw`  
  *He gives you a strap to bite. He has a drawer full of straps.*  
  Lift every Wound, Deep Wound, Bleeding and Grave-Rot from your deck at one sitting.  
  Price: 10 coin, and what he takes off.  
  The catch: Your greatest Body falls by 4, and you leave with a scar: Lame Leg or Lost Fingers, his choice.  
  Shown as: Everything that is wrong with you, gone at once. He keeps a part.  
  Fits war, town, outcast · any · from service · reads burden, body · does burden, cost
- **Poppy and Rest** · Uncommon · price · `poppy-and-rest`  
  *You will sleep. Things will happen. You will not be at them.*  
  Heal to your greatest Body and gain 1 Nerve.  
  Price: 8 coin, and a day.  
  The catch: You sleep through the next place to go in this stay: that step is lost, whatever it held.  
  Shown as: Whole again, and a step of the place gone while you slept.  
  Fits town, outcast, holy · any · from service · reads body, place · does convert, road, cost

### Shrine (5)

- **Lay It Down** · Common · price · `lay-it-down`  
  *There is a box by the altar. Nobody asks what goes into it.*  
  Remove one card from your deck for good. Not a burden: the shrine has other rites for those.  
  Price: 9 coin, and 4 more for each card you have laid down this run.  
  Shown as: Leave a card behind you, for a rising price.  
  Fits holy · any · from service · reads deck, coin · does deckwork, trade
- **Keep Vigil** · Uncommon · choice · `keep-vigil`  
  *Stone floor, one candle, and your own company until dawn.*  
  Upgrade one Oath, Litany or companion card. Or lift one Dread.  
  Price: A night on your knees: no coin.  
  The catch: You do not rest: you heal nothing here, and start the next fight with 1 Nerve less.  
  Shown as: A night of prayer for a better card or a quieter mind. You will be tired.  
  Fits holy · any · from service · reads keyword, nerve, burden · does deckwork, burden, cost
- **Consecrate** · Uncommon · price · `consecrate`  
  *Oil, a word, and a cross scratched where it will not show.*  
  One card in your deck gains Litany 2. Not a Foul card.  
  Price: 15 coin.  
  The catch: A consecrated card that is played in the same round as a Foul card is a dead card for the rest of that fight.  
  Shown as: Make one of your cards part of the prayer.  
  Fits holy · any · from service · reads keyword, deck · does deckwork, cost
- **Sanctuary** · Uncommon · price · `sanctuary`  
  *Forty days by the old law. Nobody has ever been let stay forty.*  
  Whoever hunts you loses the trail: a vendetta’s clock is set back to its start, and no hunter bars a gate in this place.  
  Price: 15 coin to the house, and your weapon left at the door for the stay.  
  The catch: Your hand-slot weapon and its card are out of your deck until the way out.  
  Shown as: Shake a pursuer, for a while, by going unarmed.  
  Fits holy · any · from service · reads quest, gear · does ward, law, cost
- **Renounce** · Rare · price · `renounce`  
  *They make you name each thing. It takes longer than you would like.*  
  Every Foul card leaves your deck. Take one Oath card of two for each, up to 3. If you are Forsworn, you are no longer.  
  Price: 20 coin, and you say it in front of everybody.  
  The catch: A Shame joins your deck. Add a Foul card again in this run and every Oath in your deck breaks on the spot.  
  Shown as: Give up the dirty work and be sworn in its place.  
  Fits holy · mid · from service · reads keyword · does deckwork, burden, cost

### Scribe (4)

- **Illuminate** · Common · price · `illuminate`  
  *Gold leaf on the capital. Nothing added to the meaning, everything to the effect.*  
  Upgrade one trick or curse card.  
  Price: 12 coin, or nothing if you can read and do the dull part yourself.  
  The catch: Doing it yourself takes the step: if you had a choice of services here, you take no other.  
  Shown as: A better trick or a sharper curse, for coin or for patience.  
  Fits town, holy · any · from service · reads type, deck · does deckwork, trade · keys read
- **Forge a Writ** · Uncommon · check · `forge-a-writ`  
  *He practises the signature on a scrap first. Then he eats the scrap.*  
  For the next 3 places you carry a writ: any levy the law of a place takes at the gate is waived. The odds that it passes are shown; Wits and a real seal to copy each improve them a step.  
  Price: 15 coin, and how good it is depends on him.  
  The catch: Where it fails, the enemy at that gate is a lawman, one level higher, and the writ is gone.  
  Shown as: Paper that gets you past the gate-tax, if it is good enough.  
  Fits town · any · from service · reads law, attr · does law, charge · keys writ
- **Copy Fair** · Rare · price · `copy-fair`  
  *His hand is better than the original’s. He will say so.*  
  Add a copy of one card in your deck to your deck. Not a signature card, and not a card you already hold two of.  
  Price: 30 coin; 45 for a rare card.  
  Shown as: A second copy of a card you rely on.  
  Fits town, holy · any · from service · reads deck, coin · does deckwork, trade
- **Palimpsest** · Rare · price · `palimpsest`  
  *Scrape it, pumice it, write again. The old words show if you tilt it.*  
  Move an upgrade from one card in your deck to another of the same type.  
  Price: 8 coin.  
  The catch: The card it came from is scraped thin: it cannot be upgraded again.  
  Shown as: Take the improvement off one card and put it on a better one.  
  Fits holy, town · mid · from service · reads deck, type · does deckwork, cost

### Moneylender (5)

- **A Loan** · Common · price · `a-loan`  
  *He is delighted to help. It is the delight that should worry you.*  
  Gain 25 coin and a Debt. A second loan at the same table: 20 coin more, and a second Debt.  
  Price: A Debt in your deck for each loan.  
  The catch: At 4 Debts in your deck his men come looking.  
  Shown as: Coin now, a dead card until it is paid.  
  Fits town · any · from service · reads coin, burden · does convert, burden, hunted
- **Settle Up** · Common · price · `settle-up`  
  *He counts it twice, and is sorry to see you go.*  
  Remove one Debt from your deck for each 12 coin paid. Clearing the last one sets back the Creditor’s trail to its start.  
  Price: 12 coin a Debt.  
  Shown as: Pay off what is in your deck, a Debt at a time.  
  Fits town · any · from service · reads burden, coin · does burden, trade
- **Pawn** · Common · price · `pawn`  
  *A ticket, a shelf, and a date written very small.*  
  He gives you three fifths of its price in coin. Any moneylender in any town will give it back for four fifths, within 5 places.  
  Price: One piece of gear or one relic, left with him.  
  The catch: After 5 places it is sold. A wanted relic he will not touch.  
  Shown as: Coin today for something you can buy back, if you are quick.  
  Fits town · any · from service · reads gear, coin, road · does trade, road
- **Consolidate** · Uncommon · deal · `consolidate`  
  *Many small debts are a worry. One large one is a relationship.*  
  Every Debt in your deck is folded into one card, The Great Debt. In the deal, what you load (coin, a pledge of gear, a promise) lowers what it takes each time it is drawn.  
  Price: A fee of 5 coin, and what the scale decides.  
  The catch: The Great Debt can be cleared only all at once: 10 coin for each Debt that went into it.  
  Card: **The Great Debt** (burden, cannot be played). Cannot be played. When drawn, pay 1 coin for each Debt folded into it, or lose 1 Effort this round. *Upgraded:* Cannot be played. When drawn, pay 1 coin for every 2 Debts folded into it, or lose 1 Effort this round.  
  Shown as: Many dead cards become one. It is a heavier one.  
  Fits town · any · from service · reads burden, coin · does burden, deckwork
- **Stand Surety** · Uncommon · price · `stand-surety`  
  *Somebody else’s debt, your name under it. What could that cost?*  
  Carry a stranger’s Debt in your deck for 5 places. If they pay, as most do, it leaves your deck and you keep the fee.  
  Price: He pays you 15 coin.  
  The catch: One time in four they run. The Debt is yours then, and so are the men who were looking for them.  
  Shown as: Paid to carry another man’s debt. He will probably honour it.  
  Fits town, outcast · any · from service · reads burden, coin · does burden, trade, hunted

### Fence (2)

- **No Questions** · Common · price · `no-questions`  
  *He does not ask where it came from. He already knows.*  
  Sell gear and relics at half their price, not a third. A wanted relic sold here stops being your problem. He has one piece for sale unseen, uncommon or rare, at 20 coin: you learn what it is when you have paid.  
  Price: He buys at half price, and pays full price for anything wanted.  
  The catch: What you sell here cannot be bought back anywhere.  
  Shown as: A better price for anything, and the only buyer for what is being looked for.  
  Fits town, outcast · any · from service · reads coin, gear · does trade, ward
- **Buy a Name** · Uncommon · price · `buy-a-name`  
  *A dead man’s papers. He died of something that is not catching.*  
  Lose one reputation or brand of your choice. Or, for the next 3 places, pass for a knight, a pilgrim, or an officer of the law.  
  Price: 25 coin.  
  The catch: The gleeman, if you keep one, will not sing the new name. A hunter already on your trail is not fooled.  
  Shown as: Be somebody else, on paper, for long enough.  
  Fits town, outcast · any · from service · reads attr · does door, charge

### Hedge-witch (5)

- **Take It Off You** · Common · choice · `take-it-off-you`  
  *She holds out a hand. “Give it here. Somebody has it coming.”*  
  Lift one burden of any kind from your deck. Pay with 3 Body, or offer her two cards from your deck: she keeps one.  
  Price: No coin. 3 Body, or a card.  
  The catch: She uses what she takes. The next enemy you meet in an uncanny place starts with that burden’s worth of Guard: 6.  
  Shown as: Any burden, gone. She wants paying in something other than money.  
  Fits uncanny, outcast, wild · any · from service · reads burden, body, deck · does burden, convert · keys witch
- **A Charm Against** · Common · price · `a-charm-against`  
  *She asks what is in there. You had better know.*  
  Name a nature: the Dead, the Bodiless, the Fearless, or those who Serve a lord. For the rest of this place, every enemy of that nature starts with 6 Hex.  
  Price: 8 coin.  
  The catch: Name wrong and the 8 coin bought a bag of feathers.  
  Shown as: Protection against one kind of enemy, if you know what kind is coming.  
  Fits uncanny, wild, outcast · any · from service · reads nature, road · does trigger, sight
- **Steep** · Uncommon · price · `steep`  
  *Into the pot with it. Something comes out stronger. Something always pays.*  
  Upgrade any one card in your deck. Another card, chosen by chance from the same type, is soured: it costs 1 more Effort for the rest of the run.  
  Price: No coin.  
  The catch: With only one card of that type in your deck, there is nothing to sour, and she takes 6 Body.  
  Shown as: A free upgrade, paid for by a card you did not choose.  
  Fits uncanny, wild · any · from service · reads deck, type · does deckwork, cost
- **Pass It On** · Rare · choice · `pass-it-on`  
  *A burden cannot be destroyed. It can be handed over. Decide who you dislike.*  
  Move one burden out of your deck. Onto a follower: their card costs 1 more from now on. Onto the next enemy you fight: it starts with 6 Hex, and a Guilt joins your deck.  
  Price: 8 coin, and somebody to give it to.  
  The catch: A follower who is given a second burden leaves, and takes neither back.  
  Shown as: Your burden becomes somebody else’s. You choose whose.  
  Fits uncanny, outcast · mid · from service · reads burden, follower · does burden, cost
- **Unknot** · Rare · price · `unknot`  
  *Every curse is a knot in something. She has small strong fingers.*  
  One cursed relic you carry loses its cost for the next 3 places, and keeps what it gives.  
  Price: 12 coin.  
  The catch: When the three places are done the curse comes back with what it missed: its cost is taken twice at the next gate.  
  Shown as: A cursed thing made quiet, for a while.  
  Fits uncanny, outcast · mid · from service · reads gear · does ward, cost, charge

### Camp and road (4)

- **The Master’s Bout** · Uncommon · wager · `the-masters-bout`  
  *He teaches the way he was taught. He points to the scar.*  
  Stake 6 Body and name a card you played in your last fight: it is upgraded. Stake 12 and name two.  
  Price: 6 Body a bout: he does not pull his blows.  
  The catch: Body lost here can Wound you like any other: 12 at once does.  
  Shown as: Learn a card better, at the cost of a beating.  
  Fits war, hold, town · any · from service · reads body, deck · does deckwork, convert
- **The Siege-Master** · Uncommon · price · `the-siege-master`  
  *He pats the trebuchet the way another man pats a horse.*  
  Before the boss of this place: for 30 coin a stone goes over the wall first, and he starts at three quarters of his Body with no Guard in the first round. For 12 coin, fire-pots: he starts with 6 Fear.  
  Price: 30 coin for the stone, 12 for the fire-pots.  
  The catch: Only where a boss stands behind a wall or a line: hold and war places.  
  Shown as: Soften the last fight of a place before you walk into it.  
  Fits war, hold · any · from service · reads place, coin · does trigger, trade
- **School a Follower** · Uncommon · price · `school-a-follower`  
  *A week with a sergeant, a priest, or a thief, as the case requires.*  
  Upgrade one follower’s card.  
  Price: Three times that follower’s wages. 8 coin for one who takes none.  
  The catch: A follower who has been schooled knows their worth: their wages rise by 1 coin.  
  Shown as: A better companion, who knows it.  
  Fits war, town, hold, holy · any · from service · reads follower, coin · does deckwork, trade
- **The Drill Yard** (best) · Rare · wager · `the-drill-yard`  
  *Fight without it. If you do not miss it, you never needed it.*  
  Name one card: it is sealed out of your deck for the rest of this place. Beat the boss without taking a Wound and it is gone for good.  
  Price: No coin. You stake the fight.  
  The catch: Take a Wound from the boss and the card comes back, and stays: it can never be removed.  
  Shown as: Cut a card for nothing, by proving you can win without it.  
  Fits war, hold · mid · from service · reads deck, burden · does deckwork, cost

