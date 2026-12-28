# Quests

Generated from `quests.js` by `make-rewards.js`. Change the data, not this page.

60 long goals that span several places and change which roads the player wants. 6 are marked **best**.

| Kind | Quests | What it is |
|---|---|---|
| Ambitions | 15 | Chosen at the start, one to a run. A run-long aim with a measure the player can always see, and marks along the way that pay before the end does. |
| Oaths | 10 | Sworn to somebody, at a door or an unknown step. An oath is a rule you carry: it closes something you would otherwise do, and breaking it is always possible and never free. |
| Debts | 8 | What is owed, to you or by you. A debt has a sum, a date, and somebody who comes when the date passes. |
| Hunts | 8 | For a named enemy. Each hunt finds its quarry a different way: sightings, questions, bait, depth, a weakness to be learned, a race. |
| Pilgrimages and errands | 10 | Something carried, or somewhere reached, that needs certain kinds of place in a certain order. |
| Vendettas | 5 | Quests that hunt the player. Each has a trigger, a trail that shortens, a thing that happens when it runs out, and ways to end it. |
| Mythic quests | 4 | Four. Each is the only way to one mythic reward, and each asks for a way of playing before it gives the thing that rewards it. |

## How to make more

### The recipe

1. Start from the roads. Finish the sentence “while this is running, the player will choose a road they would not otherwise have chosen because…”. If it cannot be finished, it is an event and belongs in a door.
2. Choose the kind by who holds the initiative. The player chose it at the start: ambition. The player swore it to somebody: oath. A sum and a date: debt. A named enemy to be found: hunt. A thing or a place: pilgrimage or errand. Somebody else chose it: vendetta.
3. Name the giver and where they stand: a family of place and a kind of step. A giver the player can meet again (a kind of person, not one person) lets the quest be handed in anywhere of that family.
4. Write two to four steps, each with one condition from the list of conditions, as data. Use at least two different kinds of condition. One step should name a family of place; one should not.
5. Decide what it costs to carry, and make it one of four things: a burden card in the deck, a slot or a carrying count taken, a rule that closes something, a demand at each gate. A quest that costs nothing to carry is a reward with a delay.
6. Write the failure and the abandonment separately. Failing is what happens to you; abandoning is what you choose. The abandonment should tempt: keep the sword, sell the physic, read the letter.
7. Give the reward by id. Prefer a reward that the quest has already taught the player to use: the hunt for a bowman pays a bow; the quest of refusals pays the blessing of keeping.
8. For a hunt, choose a way of finding that no other hunt uses. For a vendetta, write all five parts of the trail: what begins it, what shortens it, what stalls it, what happens at nothing, what ends it.
9. Check it against two ambitions: does it help one and hinder another? A quest that suits every character suits none.
10. Say the hint aloud. It should tell the player what kind of trouble this is without telling them the sum.

### Tests

- The road test: over its length, does it make at least two road choices different from what they would have been?
- The carrying test: is the player reminded of it between steps, by a card drawn, a slot missed, a count on the screen?
- The temptation test: is there a moment where giving it up is the clever thing to do?
- The teaching test (mythic): does doing the quest feel like owning the reward?
- The length test: three to eight places. Longer, and it is an ambition; shorter, and it is a door.
- The stacking test: can it be carried beside an ambition and one other quest without the three wanting the same road, or none?

### Step conditions

Every step of every quest is one of these. The game needs to track only what is in the Fields column.

| Condition | Name | What it asks | Fields | Used |
|---|---|---|---|---|
| win | Win a fight | Beat a kind of enemy, in a way. | what (a foe, a nature, boss, gate, band), n, how (slay, break, any), with (a rule kept during the fight) | 19 |
| choose | Choose | A fork in the quest. Each branch names its own end. | between | 13 |
| deliver | Deliver | Bring a thing or a person to a family of place. | thing, to, late, on | 12 |
| never | Never | A deed that must not be done while the quest runs. | what, places | 9 |
| reach | Reach | Enter a place of a family, a number of times, or that many different families. | family, n, distinct, late (depth it must be at), on (places from where it was given) | 7 |
| carry | Carry | Have a thing with you for a number of places, or until it is delivered. | thing, places, slot (the slot or count it uses) | 7 |
| clock | Clock | A count that runs against the player. Used by vendettas and by errands with a date. | start, falls (what shortens it), stalls (what stops it), at0 (what happens) | 7 |
| find | Find | Take a clue where it is offered: a door, a deal, a venture’s find. | clue, at, n | 6 |
| refuse | Refuse | Turn down a thing the game offers: a door, a card, a service, a yield, a follower. | what, n | 5 |
| pay | Pay | Hand over coin, Body, a card, or a thing. | what, n, to | 5 |
| use | Use | Take a kind of step or use a key. | what (a service, a door kind, a key), n, at | 5 |
| law | Law | Live under laws: a number of different ones, or one kept or broken. | n, distinct, kept, broken, used (its grant) | 4 |
| leave | Leave by the way out | Finish a place of a family, having beaten its boss, perhaps under a condition. | family, n, with (a condition that must hold for the whole stay) | 3 |
| have | Have | Own a number of something at one moment. | what (coin, followers, relics, cards, Wounds, Debts), n, at (the moment it is counted) | 3 |
| keep | Keep | Keep a follower, a rule, or a piece of gear for a number of places. | what, places | 3 |
| count | Count | A running total reaches a number. Used by ambitions. | of, n | 3 |
| hold | Hold a burden | Keep a burden in the deck, or keep a number of them. | burden, n, places | 2 |
| arrive | Arrive in a state | Come to a place with a condition already true. | family, with | 2 |
| survive | Survive | Last a number of rounds, or a fight, under a rule. | rounds, with | 2 |
| deck | Deck | The fight deck is in a shape. | max, min, none (a kind of card it must not hold), places | 1 |

### What a quest can cost to carry

- A burden card in the deck (A Promise, Dread, Debt, Guilt, a named card such as The Commission)
- A gear slot taken by a quest thing (the sword, the lamp, the hair shirt, the ring)
- The carrying count (a heavy thing)
- A rule that picks your fights or your roads
- A rule that closes a kind of step (no deals, no leech, no followers)
- A demand at each gate (coin, a Guilt, a Dread)
- A count on the screen that falls
- A hunter added to the road
- Something not spent: coin held, Wounds kept, doors left

### Ways a hunt can find its quarry

| Way | Use |
|---|---|
| sightings | Used: the Black Fletcher. Leave places of one family; each gives a sighting. |
| questions | Used: the Oath-Breaker. Ask at a kind of service; answers add up. |
| bait | Used: the Tax Farmer. Carry what the quarry wants through the right gates. |
| depth and attrition | Used: the Jarl. The quarry waits at a depth; earlier fights weaken it. |
| a weakness to be learned | Used: the Flayed Prior. Two finds in two families make the fight possible. |
| a race | Used: the Knife-Man. Two counts, yours and his; the winner chooses the ground. |
| going deeper | Used: the Thing in the Fen. It comes only to those who take a venture to its end. |
| it comes to you | Used: the Grey Sister. Be in the state the quarry seeks. |
| a rival hunter | Unused. Somebody else is after the same quarry; whoever is slower finds a corpse and no reward. |
| a false trail | Unused. Three leads, one true; each costs a place to follow, and a reckoner or a hound tells which. |
| the quarry’s kin | Unused. Beat or spare three of his people; what you did to them decides how he meets you. |
| a season | Unused. He is in one family of place for four gates, then another; learn the round and be ahead of it. |
| an invitation | Unused. He will meet anyone with a reputation of the right kind; earn the reputation. |
| a price on your own head | Unused. Be hunted by the Thief-Taker until the quarry, a bounty-man, comes to collect. |

### A vendetta’s five parts

- What begins it: a deed, a thing carried, a reputation.
- What shortens the trail: gates, and something the player controls (rests, towns, a service used).
- What stalls it: a family of place the hunter will not enter, or a price paid.
- What happens at nothing: a fight added or a gate barred, and what losing it costs.
- What ends it: always at least one way that is not a fight.

### Quest ideas not yet used

- An oath sworn to an enemy you broke: he lets you live, and you owe him one fight at his side.
- A debt of salt: a village fed you; bring them a follower who can heal within 6 places.
- An errand with two masters: the same parcel is wanted in a hold and at a shrine, and each has been promised it.
- A pilgrimage walked backwards: holy place first, then the sin it was for.
- A hunt in which the quarry is a follower who left you with something of yours.
- A vendetta you can inherit: kill a man who was being hunted and his hunter takes you for him.
- An ambition measured in refusals of gear: finish with an empty slot for every tier you turned down.
- An oath to a place: come back to the same kind of place every fifth gate, or its law follows you as a curse.
- A debt owed to your own follower: back wages, with interest in what they will no longer do.
- A wager as a quest: stake a piece of gear with a stranger that you will beat a named boss within 5 places.
- A message that changes as it is carried: every place it passes through, somebody adds a line, and the reward depends on who.
- A quest given by a law: this place’s law is a task, and leaving with it undone is the breaking of it.
- A hunt for a thing, not a person: a bell, stolen, that rings in whichever place the thieves are.
- A penance set by a boss you could not beat: do this, and he will stand aside next time.
- A vendetta of the Dead that counts kills, not gates: every enemy you slay brings it one nearer.
- An ambition for two runs: what this character leaves undone, the next finds half finished.

### Which families the quests pull toward

| Family | Quests given there | Quests that need it |
|---|---|---|
| town | 18 | 14 |
| hold | 7 | 12 |
| holy | 8 | 16 |
| wild | 9 | 5 |
| ruin | 6 | 7 |
| war | 7 | 8 |
| under | 2 | 4 |
| water | 5 | 7 |
| uncanny | 5 | 2 |
| outcast | 13 | 9 |

### Open questions

- Conditions on the law (kept, broken, used) need each law in the place catalogue to say what counts as breaking it and what its grant is.
- Vendettas replace the enemy at a gate. If gate enemies are fixed by the place, a vendetta should be an added fight in the stay.
- How many quests may be carried at once is not settled. The costs here assume an ambition and two others.
- Mythic quests are offered at an unknown step. How often is a tuning question: about one run in ten should see one offered.
- Several quests begin from a reward (the Ferryman’s Coin, the Thimble, the Grave-Scot, Father’s Coffin). The links are by id in both files.

## Ambitions (15)

Chosen at the start, one to a run. A run-long aim with a measure the player can always see, and marks along the way that pay before the end does.

### Every Kind of Ground

`every-kind-of-ground` · Common · any · given by Yourself (any, at start)

*See all of it before it goes. It is going.*

Shown as: A wanderer’s aim. Pays for new ground and never for staying.

Steps:

1. Set foot in all ten families of place. `reach` family=any; n=10; distinct=true

Measure: Families of place entered, to 10. Marks:

- At 4: **Blessed of the Road** (`blessed-of-the-road`)
- At 7: **Palmer’s Sandals** (`palmers-sandals`)
- At 10: **Vagabond’s Boots** (`vagabonds-boots`). And your greatest Body rises by 4.

- To carry: No burden. From the fourth mark on, entering a family you have already seen twice running costs 1 Nerve at the gate: you are restless.
- If it fails: Cannot be failed. It can be outlived: the uncanny and the places under the ground are seldom offered early.
- If abandoned: Ambitions are not abandoned.
- Reward: **Vagabond’s Boots** (`vagabonds-boots`, uncommon gear); Greatest Body rises by 4.
- The roads: Always the family not yet seen, whatever bars the road to it.

### Die Owing Nothing

`die-owing-nothing` · Uncommon · any · given by Yourself (any, at start) · needs town

*Borrow like a lord. Pay like a peasant: in full.*

Shown as: Take on debt and clear it, again and again. Pays in credit.

Steps:

1. Clear 6 Debts by paying them. A Debt lifted by any other means does not count. `count` of=Debts paid in coin; n=6

Measure: Debts paid, to 6. Marks:

- At 2: **Reckoner** (`reckoner`)
- At 4: **Moneylender’s Ring** (`moneylenders-ring`)
- At 6: You are known to pay: a loan puts no Debt in your deck, and falls due in coin after 4 places.

- To carry: Debts, by design: you must hold them to clear them.
- If it fails: If the Creditor’s men ever take gear from you in payment, the count returns to nothing.
- If abandoned: Ambitions are not abandoned.
- Reward: Loans put no Debt in your deck for the rest of the run.
- The roads: Towns twice over: once to borrow and once to settle. A road with no town on it for three places is a road for the Creditor.

### Clean Hands

`clean-hands` · Uncommon · any · given by Yourself (any, at start)

*Nobody dies. It is harder than it sounds, and it sounds hard.*

Shown as: Win by breaking, never by killing, and never foully. Pays in mercy.

Steps:

1. End 12 fights with the enemy broken or yielded, and alive. `win` what=any; n=12; how=break
2. Never play a Foul card. `never` what=A Foul card

Measure: Enemies broken and let live, to 12. Marks:

- At 4: **Merciful** (`merciful`)
- At 8: **Saint’s Reliquary** (`saints-reliquary`)
- At 12: **Anointed** (`anointed`). And every living enemy breaks 4 Body sooner.

- To carry: A rule: kill an enemy who had broken, or play a Foul card, and the ambition is lost.
- If it fails: On the first Foul card or the first broken man killed, the ambition is gone and a Shame joins your deck.
- If abandoned: Ambitions are not abandoned.
- Reward: **Anointed** (`anointed`, uncommon boon); Every living enemy breaks 4 Body sooner.
- The roads: Away from ruins, barrows and the uncanny: the Dead and the Fearless do not break, and a fight there adds nothing to the count.

### A Company of My Own

`a-company-of-my-own` · Uncommon · any · given by Yourself (any, at start) · needs town, war, outcast

*One sword is a beggar. Five is a lordship.*

Shown as: Gather followers and keep them through the worst. Pays in command.

Steps:

1. Beat a boss with 4 followers beside you. `have` what=followers; n=4; at=a boss fight won

Measure: Most followers beside you at a boss beaten, to 4. Marks:

- At 2: **Copper Torc** (`copper-torc`)
- At 3: **Shepherd’s Bell** (`shepherds-bell`)
- At 4: **Captain’s Voice** (`captains-voice`). And the Banner-Bearer offers to join.

- To carry: Wages, and Presence: you may keep 1 follower and 1 more for every 2 Presence, so the attribute must be bought.
- If it fails: Cannot be failed. Every follower who leaves over pay takes a mark’s worth of patience with them.
- If abandoned: Ambitions are not abandoned.
- Reward: **Captain’s Voice** (`captains-voice`, rare boon); **The Banner-Bearer** (`banner-bearer`, rare follower)
- The roads: Toward towns, camps and outcast places where people can be hired, and away from the places followers refuse: the uncanny, the holy, the walls.

### Lay Them Down

`lay-them-down` · Uncommon · any · given by Yourself (any, at start) · needs holy, war

*What you do not carry cannot be taken.*

Shown as: A small deck, kept small. Pays in precision.

Steps:

1. From the tenth place on, leave 3 places running with 8 cards or fewer in your deck. `deck` max=8; places=3

Measure: Cards in the fight deck (fewer is better), to 8. Marks:

- At 12: **Practised Hand** (`practised-hand`). At 12 cards or fewer.
- At 10: **Lodestone** (`lodestone`). At 10 or fewer.
- At 8: **Vow of the Narrow Road** (`vow-of-the-narrow-road`). At 8 or fewer, held for three places: the vow, without its ban on buying.

- To carry: Burdens count as cards. Every Wound is a step backwards.
- If it fails: Cannot be failed.
- If abandoned: Ambitions are not abandoned.
- Reward: **Vow of the Narrow Road** (`vow-of-the-narrow-road`, rare boon)
- The roads: Shrines for laying cards down, drill yards for cutting them, and leeches before anything else. Toll bridges that count the deck become cheap.

### The Collector

`the-collector` · Rare · any · given by Yourself (any, at start) · needs ruin, holy, under

*Old things, holy things, things with a history. Preferably somebody else’s.*

Shown as: Carry many relics at once. Pays in rarer finds.

Steps:

1. Carry 5 relics at one time. `have` what=relics; n=5; at=any gate

Measure: Relics carried at once, to 5. Marks:

- At 2: **Handcart** (`handcart`)
- At 3: **Smuggler’s Cloak** (`smugglers-cloak`)
- At 5: **The Thirteenth Key** (`the-thirteenth-key`)

- To carry: Every relic’s own cost, all at once: the heavy ones against your carrying count, the wanted ones each with a hunter.
- If it fails: Cannot be failed. Selling a relic lowers the count.
- If abandoned: Ambitions are not abandoned.
- Reward: **The Thirteenth Key** (`the-thirteenth-key`, legendary gear)
- The roads: Ruins, crypts and shrines for the finds; away from holds and cathedral closes, where the wanted things are looked for.

### A Name in Stone

`a-name-in-stone` · Uncommon · any · given by Yourself (any, at start) · needs holy

*A chantry, and a priest paid to say your name until Judgement.*

Shown as: Give a fortune to holy places. Pays after you would have liked.

Steps:

1. Give 150 coin, in all, at holy places. `pay` what=coin; n=150; to=holy places

Measure: Coin given at holy places, to 150. Marks:

- At 50: **Shriven** (`shriven`)
- At 100: **Saint’s Finger** (`saints-finger`)
- At 150: **Unction** (`unction`). Without its cost: your greatest Body may still rise.

- To carry: Coin given is coin not spent on gear, wages or mending.
- If it fails: Cannot be failed.
- If abandoned: Ambitions are not abandoned.
- Reward: **Unction** (`unction`, rare boon)
- The roads: A holy road whenever the purse is full, before a market can get at it.

### Scarred and Standing

`scarred-and-standing` · Rare · any · given by Yourself (any, at start) · needs war

*Let them count the holes. Then let them count who is still upright.*

Shown as: Win while badly hurt. Pays those who do not mend.

Steps:

1. Beat a boss with 5 Wounds in your deck. `have` what=Wounds; n=5; at=a boss fight won

Measure: Most Wounds in your deck at a boss beaten, to 5. Marks:

- At 2: **Field Surgeon’s Roll** (`field-surgeons-roll`)
- At 3: **Widow’s Ring** (`widows-ring`)
- At 5: **The Smith Under the Hill** (`the-wound-smith`). The Smith Under the Hill stands at your next place under the ground or uncanny.

- To carry: Wounds, by design. Five dead cards in a deck of fifteen.
- If it fails: Cannot be failed. It can kill you.
- If abandoned: Ambitions are not abandoned.
- Reward: **The Smith Under the Hill** (`the-wound-smith`, legendary service)
- The roads: Past every leech. Toward battlefields, where Wounds are cheap, and then toward a boss you can beat with a third of your hand dead.

### Knows the Law

`knows-the-law` · Uncommon · any · given by Yourself (any, at start)

*Every place has a rule. Every rule has a use.*

Shown as: Use the law of many places to your own profit. Pays in mastery of it.

Steps:

1. In 8 places with different laws, use what the law grants, or win a fight its terms had bent. `law` n=8; distinct=true; used=true

Measure: Different laws turned to your use, to 8. Marks:

- At 3: **Outrider’s Boots** (`outriders-boots`)
- At 5: **The Hungry Clerk** (`hungry-clerk`)
- At 8: **Boundary Chain** (`boundary-chain`)

- To carry: A rule: a law you break does not count, and takes one from the tally.
- If it fails: Cannot be failed.
- If abandoned: Ambitions are not abandoned.
- Reward: **Boundary Chain** (`boundary-chain`, legendary gear)
- The roads: The place whose law is new to you, and whose law you can see a use for. A law seen at the roads is worth more than a known enemy.

### The Wolf’s Head

`the-wolfs-head` · Rare · any · given by Yourself (any, at start) · needs town, hold, holy

*If they are going to hang you anyway.*

Shown as: Break the law of place after place and walk out. Ends outside every law there is.

Steps:

1. In 5 places, break the law (do what it forbids, or leave its levy unpaid) and still leave by the way out. `law` n=5; broken=true

Measure: Laws broken and walked away from, to 5. Marks:

- At 2: **Blank Writs** (`blank-writs`)
- At 3: **Unsigned Pardon** (`unsigned-pardon`). A way back, offered once. Use it and the ambition is over.
- At 5: **Wolf’s-Head** (`wolfs-head`)

- To carry: Each law broken brings the Thief-Taker’s trail a step nearer.
- If it fails: Sign the pardon in your own name and the ambition ends, with nothing more to pay.
- If abandoned: Ambitions are not abandoned; this one can be pardoned.
- Reward: **Wolf’s-Head** (`wolfs-head`, legendary boon)
- The roads: Places with laws that forbid and levy: towns, holds, cathedral closes. A wild place with a law that only helps is a wasted stay.

### Thirteen Curses

`thirteen-curses` · Uncommon · any · given by Yourself (any, at start) · needs uncanny, outcast

*Never lift a hand. Let them come apart by themselves.*

Shown as: Fell enemies by curse alone. Pays in the old trade.

Steps:

1. Fell 13 enemies whose last loss of Body was to Hex. `win` what=any; n=13; with=The felling loss is Hex

Measure: Enemies felled by Hex, to 13. Marks:

- At 4: **Hag-Fork** (`hag-fork`)
- At 8: **Small Words** (`small-words`)
- At 13: **The Night Mother’s Tooth** (`night-mothers-tooth`)

- To carry: From the first mark you are Witch-Named, with all that brings.
- If it fails: Cannot be failed.
- If abandoned: Ambitions are not abandoned.
- Reward: **The Night Mother’s Tooth** (`night-mothers-tooth`, rare gear)
- The roads: Toward hedge-witches and the thin places; away from cathedral closes, and from anything the Witchfinder might be boss of.

### The Six Natures

`the-six-natures` · Rare · any · given by Yourself (any, at start)

*One of everything that can stand at a way out.*

Shown as: Beat a boss of every nature. Pays in a blow nobody else has.

Steps:

1. Beat as bosses: one of the Dead, one Bodiless, one Fearless, one Mindless, a band, and one who Serves a lord. `win` what=boss; n=6; with=Six different natures

Measure: Natures beaten at a way out, to 6. Marks:

- At 2: **Grave Candle** (`grave-candle`)
- At 4: **Giant-Killer** (`giant-killer`)
- At 6: **Master-Stroke** (`master-stroke`)

- To carry: No burden. The deck has to answer six different questions.
- If it fails: Cannot be failed.
- If abandoned: Ambitions are not abandoned.
- Reward: **Master-Stroke** (`master-stroke`, legendary boon)
- The roads: By the boss, not the place: a road that shows its way-out enemy plainly is worth a danger more than one that hides it.

### The Butcher’s Bill

`butchers-bill` · Uncommon · any · given by Yourself (any, at start) · needs war

*Somebody will count them at the end. Give him something to do.*

Shown as: Kill, and keep killing. Pays in fear, and costs what fear costs.

Steps:

1. Kill 30 enemies. A man of a band counts as one. The broken and the ransomed count for nothing. `win` what=any; n=30; how=slay

Measure: Enemies killed, to 30. Marks:

- At 10: **Bloodstone** (`bloodstone`). And you are The Butcher, whether you like the name or not.
- At 20: **The Headsman** (`headsman`)
- At 30: **The Headsman’s Axe** (`headsmans-axe`)

- To carry: At the first mark the reputation The Butcher is yours for good: nobody accepts your yield again.
- If it fails: Cannot be failed.
- If abandoned: Ambitions are not abandoned.
- Reward: **The Headsman’s Axe** (`headsmans-axe`, legendary gear)
- The roads: Toward bands, where one fight is five kills, and battlefields. Away from towns under a peace, where nobody may die.

### Seven Shrines

`seven-shrines` · Common · any · given by Yourself (any, at start) · needs holy

*Seven, on foot. The eighth is said to be Heaven. Nobody has written back.*

Shown as: A pilgrim’s aim: holy ground, seven times. Pays in blessing.

Steps:

1. Leave 7 holy places by the way out. `leave` family=holy; n=7

Measure: Holy places left by the way out, to 7. Marks:

- At 2: **Prayer Beads** (`prayer-beads`)
- At 4: **Pilgrim Badges** (`pilgrim-badges`)
- At 7: **The King’s Touch** (`the-kings-touch`)

- To carry: No burden. Holy places are poor in coin and gear, and seven of them is a long thin road.
- If it fails: Cannot be failed.
- If abandoned: Ambitions are not abandoned.
- Reward: **The King’s Touch** (`the-kings-touch`, rare boon)
- The roads: A holy road whenever one is offered, whatever bars it. Pairs with the Pilgrim’s Vow, which makes the choice for you and pays you for it.

### The Narrow Way

`the-narrow-way` · Uncommon · any · given by Yourself (any, at start)

*Own nothing. Then try to take it from me.*

Shown as: Stay poor, on purpose, for a long road. Pays in what cannot be taxed.

Steps:

1. Pass 12 gates with 15 coin or less in your purse. `count` of=Gates passed with 15 coin or less; n=12

Measure: Gates passed poor, to 12. Marks:

- At 4: **Pilgrim’s Scrip** (`pilgrims-scrip`)
- At 8: **Vow of Poverty** (`vow-of-poverty`). Offered free; taking it is your choice.
- At 12: Your greatest Body rises by 6, and no law ever levies you again.

- To carry: A rule: coin must be spent or given before the gate. Wages, mending and upgrades all have to be bought at once, never saved for.
- If it fails: A gate passed rich does not undo the count. It only does not add to it.
- If abandoned: Ambitions are not abandoned.
- Reward: Greatest Body rises by 6. No levy is ever taken from you again.
- The roads: Places with something to spend on just before the gate, and laws that count the purse, which now find nothing in it.

## Oaths (10)

Sworn to somebody, at a door or an unknown step. An oath is a rule you carry: it closes something you would otherwise do, and breaking it is always possible and never free.

### The Dying Knight’s Sword

`the-dying-knights-sword` · Rare · mid · given by A knight dying on a field (war, ruin, at unknown) · needs hold

*“Take it to my lord. Do not let it be picked up by those.”*

Shown as: A good sword lent, a long road, and a choice at the end of it.

Steps:

1. Carry the Sword of the Order, in your hand slot, for at least 4 places. `carry` thing=sword-of-the-order; places=4; slot=hand
2. Play no Foul card while you bear it. `never` what=A Foul card
3. Lay it before his lord at a hold. Or do not. `choose` between=Give it up / Keep it

- To carry: The sword takes your hand slot: it is a better blade than most, and it is not yours. A Promise is in your deck until it is done.
- If it fails: Play a Foul card and the blade breaks: the oath is a Broken Oath in your deck.
- If abandoned: Keep the sword at the end: it is yours, and you are Forsworn.
- Reward: **Known Oathkeeper** (`known-oathkeeper`, uncommon boon); 30 coin; **The Squire** (`squire`, uncommon follower)
- The roads: Toward a hold four places on, by a road with no need of dirty work on it.

### The Oath of the Bridge

`oath-of-the-bridge` · Uncommon · any · given by A bridge-reeve with nobody left to ask (hold, water, at door)

*“Let no armed company cross. That is all. That is everything.”*

Shown as: Swear to stand against bands wherever you meet them. Pays in land.

Steps:

1. For 5 places, wherever a column offers a choice of fights and one of them is a band, take the band. `keep` what=Take the band when a band is offered; places=5
2. Beat 3 bands in that time. `win` what=band; n=3

- To carry: A rule that chooses your fights for you. A Promise in your deck.
- If it fails: Pass a band by and the oath is broken: a Broken Oath joins your deck.
- If abandoned: The same as failing.
- Reward: **Deed to Somewhere** (`deed-to-somewhere`, uncommon relic); **Blazoned Heater** (`blazoned-heater`, uncommon gear)
- The roads: Toward war and hold places if your deck eats bands; the oath is a poor one for a deck of single heavy blows.

### Silence, to the Abbess

`silence-to-the-abbess` · Uncommon · any · given by An abbess with something to hide (holy, at door)

*“You saw nothing in the infirmary. Say so by saying nothing.”*

Shown as: Hold your tongue through several places. A holy house will remember it.

Steps:

1. For 6 places take part in no deal, and let no follower speak for you. `never` what=A deal, or a speaker used; places=6

- To carry: A rule: every deal is closed to you, which closes the best prices and most hirings.
- If it fails: Speak, and the house hears of it: a Shame joins your deck, and holy services are closed to you for 3 places.
- If abandoned: The same as failing.
- Reward: **The Abbess in Exile** (`abbess-in-exile`, rare follower); **Saint’s-Day Child** (`saints-day-child`, uncommon boon)
- The roads: Away from markets and moneylenders, where everything is a deal; toward wild and ruined places, where nobody asks.

### The Widow’s Oath

`the-widows-oath` · Uncommon · any · given by A widow (town, outcast, at door)

*“Not his money. Not his apology. His hands.”*

Shown as: Swear to kill a named kind of man, and bring proof. She pays in the one thing she has left.

Steps:

1. Find the Reavers, or the Toll-Men, whichever she names, and kill them. Broken is not enough. `win` what=A named band; n=1; how=slay
2. Bring proof back to any town. `deliver` thing=Proof of the killing; to=town

- To carry: A Promise in your deck. The proof, once you have it, draws flies: followers’ wages are 1 coin more while you carry it.
- If it fails: Take their ransom, or let them yield, and she knows: an Ill-Wished joins your deck.
- If abandoned: A Broken Oath.
- Reward: **Widow’s Ring** (`widows-ring`, rare gear)
- The roads: Toward coasts for the Reavers or bridges for the Toll-Men, and then back to a town. The ring she gives is a strange thing to want.

### The Blood-Oath

`the-blood-oath` · Rare · any · given by An outlaw chief you have beaten and let live (outcast, wild, at boss)

*“Never give a man to the law. Any man. For any reason.”*

Shown as: Swear the outlaws’ oath. A band at your back, and a door closed for good.

Steps:

1. For 8 places: hand nobody to the law, take no bounty, ransom no prisoner to a hold, give no name. `never` what=Giving anyone to the law; places=8

- To carry: A rule that closes the Thief-Taker’s Book, the Prisoner’s Chain, and every levy waived by naming somebody.
- If it fails: Break it and the Brothers are told: their vendetta begins with its trail already half run.
- If abandoned: The same as failing.
- Reward: **The Outlaw Chief** (`outlaw-chief`, rare follower); **The Beggar King’s Mark** (`beggar-kings-mark`, uncommon relic)
- The roads: Away from holds and their bounties. The oath is cheap for a character who was never going to be the law’s friend.

### The Oath to the Witch (best)

`the-oath-to-the-witch` · Rare · any · given by A hedge-witch (uncanny, wild, at service) · needs war, water, holy

*“Three things. I will know if you cheat. I always know.”*

Shown as: Fetch three things from three kinds of place. She pays in her own company, or a tooth.

Steps:

1. A length of rope that has hanged a man: from a war place, or a gallows. `find` clue=Hanged man’s rope; at=war
2. Water from a drowned village: from a water place or a ruin. `find` clue=Drowned water; at=water ruin
3. A lie told to a priest and believed: at a holy place, in a deal or a confession. `use` what=A deceit at a shrine; at=holy
4. Bring all three to any hedge-witch. `deliver` thing=The three things; to=uncanny wild outcast

- To carry: Each thing found is a Dread in your deck until it is handed over.
- If it fails: No date. But she asks at every uncanny place, and each time you come empty-handed the price rises: one more Dread.
- If abandoned: Two Ill-Wished join your deck.
- Reward: **The Bog Witch** (`bog-witch`, rare follower); **The Night Mother’s Tooth** (`night-mothers-tooth`, rare gear)
- The roads: A battlefield, a coast, a shrine, in any order, and then back to the thin places. Three families you might not otherwise have chosen.

### Forty Days’ Service

`forty-days-service` · Common · any · given by A castellan short of men (hold, at service) · needs hold, war

*Forty days, by the old custom. The custom did not say which forty.*

Shown as: Take a lord’s pay and go where his wars are. Honest money, and no choice of road.

Steps:

1. For 4 places, whenever a hold or a war road is offered, take it. `keep` what=Take the hold or war road when offered; places=4
2. Win every boss fight in that time without yielding. `never` what=Yielding; places=4

- To carry: A rule that picks your roads. He pays 8 coin at every gate while you serve.
- If it fails: Pass one by and you are a deserter: a Dread, and the Sergeant-at-Arms at your next hold or war gate.
- If abandoned: The same as failing.
- Reward: **King’s Man** (`kings-man`, uncommon boon); **Blazoned Heater** (`blazoned-heater`, uncommon gear)
- The roads: His roads, for four places. Worth swearing only when the roads already point that way.

### The Penitent’s Oath

`the-penitents-oath` · Uncommon · any · given by A confessor (holy, at service) · needs holy

*“Three shrines, in the shirt, no physician. God will see to the rest.”*

Shown as: A hard walk in a hair shirt, to be rid of what you did.

Steps:

1. Reach 3 holy places wearing the Hair Shirt. `reach` family=holy; n=3
2. Use no leech and no salve on the way. `never` what=A leech’s service, or salve

- To carry: The Hair Shirt takes your body slot until it is done: your armour goes in the pack or stays behind.
- If it fails: Take it off and a Shame joins your deck.
- If abandoned: The same as failing.
- Reward: **Shriven** (`shriven`, common boon); Greatest Body rises by 3, and the Hair Shirt is yours to keep or burn.
- The roads: Three holy roads, unarmoured and unmended. The oath is offered only to those with a Guilt to lose.

### The Foundling’s Promise

`the-foundlings-promise` · Uncommon · any · given by A dying woman, or the child herself (outcast, war, town, at unknown) · needs holy, town

*“Somewhere with a door that shuts. That is all she asked.”*

Shown as: Take a child somewhere safe. She will change what you are allowed to walk into.

Steps:

1. Keep the Foundling with you, alive, for 5 places. `keep` what=foundling; places=5
2. Leave her at a holy place or a town that is not under plague, siege, or a curse. `deliver` thing=foundling; to=holy town

- To carry: She takes a follower’s place. Every war place and every place under the ground she sees puts a Dread in your deck. A Promise sits there too.
- If it fails: Lose her and two Guilts join your deck.
- If abandoned: Leave her anywhere else: a Broken Oath, and the place remembers.
- Reward: **Known Oathkeeper** (`known-oathkeeper`, uncommon boon); She stays. Her card stays in your deck, upgraded, with no follower’s place used: she taught you to watch your back.
- The roads: Away from battlefields and mines for five places, and toward a quiet town or an abbey at the end.

### The Truce-Oath

`the-truce-oath` · Rare · any · given by Two heralds, each sure you are the other’s (wild, war, hold, at unknown) · needs hold

*Two houses, forty years, and nobody left who remembers the pig.*

Shown as: Carry terms between two houses and kill nobody’s man on the way.

Steps:

1. For 5 places, kill nobody who Serves a lord: break them or yield. `never` what=Killing one who Serves a lord; places=5
2. Bring the terms to a hold. `deliver` thing=The terms of truce; to=hold

- To carry: A rule that makes every liveried enemy a fight to be won by breaking. A Promise in your deck.
- If it fails: Kill one and both houses blame you: for the rest of the run, everyone who Serves a lord is one level higher.
- If abandoned: A Broken Oath, and the houses go on as before.
- Reward: 40 coin; **Herald’s Tabard** (`heralds-tabard`, rare gear)
- The roads: Holds and war camps are full of liveried men: the road there is harder under the oath, and it is where the oath must end.

## Debts (8)

What is owed, to you or by you. A debt has a sum, a date, and somebody who comes when the date passes.

### The Creditor’s Loan

`the-creditors-loan` · Common · any · given by A moneylender (town, at service) · needs town

*The first payment is easy. That is how you know it is a trap.*

Shown as: Coin now. It grows while you are looking elsewhere.

Steps:

1. Hold the Debt. Every 3 places it is unpaid, another Debt joins it. `hold` burden=Debt; n=1; places=3
2. Pay 12 coin a Debt, at any moneylender. `pay` what=coin; n=12; to=A moneylender in a town

- To carry: A Debt in your deck, and another every third place.
- If it fails: At 4 Debts the Creditor’s Men take up your trail. At 3, a man with a notched stick may offer another arrangement.
- If abandoned: A debt is not abandoned. It is only left to grow.
- Reward: 25 coin; Cleared in full within 6 places: the same house lends you 40 next time, for one Debt.
- The roads: A town within three places, and another within six. The loan is cheapest for a character already heading back to walls.

### The Wergild

`the-wergild` · Uncommon · any · given by The kin of a man you killed (town, outcast, wild, at gate) · needs town, outcast

*He had a mother. They all do. This one can count.*

Shown as: You killed somebody’s son. There is a price, and people to collect it.

Steps:

1. Pay 40 coin at a town or an outcast place within 6 places. Or work it off. `choose` between=Pay 40 coin / Serve the kin for one place: they choose your next road / Refuse

- To carry: A Guilt joins your deck at every second gate until it is settled.
- If it fails: After 6 places, or on refusing, the Brothers take up your trail.
- If abandoned: The same as failing.
- Reward: The Guilts it gave are lifted, and you are Merciful if you paid in coin.; **Merciful** (`merciful`, uncommon boon)
- The roads: Back toward people, with 40 coin you would rather have spent. It falls on killers, and not on those who break their enemies.

### A Life Owed

`a-life-owed` · Rare · any · given by Whoever pulled you out (any, at unknown)

*“I will ask one thing. Not today.”*

Shown as: Somebody saved you. Some day he names what for.

Steps:

1. Carry A Promise until he comes for it: at a gate, 3 to 6 places on. `hold` burden=A Promise; n=1
2. He names three things. Give one. `choose` between=Your costliest piece of gear / Fight the boss of this place in his stead, one level higher / Take his burden: a Deep Wound, for good

- To carry: A Promise in your deck, and not knowing which gate.
- If it fails: Refuse all three: a Broken Oath, and you are Forsworn.
- If abandoned: The same as failing.
- Reward: You are alive: he saved you at 0 Body, once, before any of this.; **Known Oathkeeper** (`known-oathkeeper`, uncommon boon)
- The roads: It does not steer you. It makes you keep one good thing in reserve, and wonder at every gate.

### The Tithe in Arrears

`the-tithe-in-arrears` · Common · any · given by A deacon at a holy gate (holy, at gate) · needs holy

*A tenth, to God. He has sent a man with a ledger.*

Shown as: The church’s tenth of everything you earn, and what happens when it mounts.

Steps:

1. A tenth of all coin you gain is owed, and the sum is shown. Pay it down at any holy place. `pay` what=coin; n=a tenth of gains; to=holy
2. Clear it at 3 holy places running. `leave` family=holy; n=3; with=Nothing owed, three places running

- To carry: The tally. Every holy road passed over adds 5 coin to it.
- If it fails: At 40 coin owed, the Deacon and His Choir bar your next holy or town gate, and holy services are closed until it is paid.
- If abandoned: You may simply never go near a church again. The tally keeps rising.
- Reward: **Shriven** (`shriven`, common boon); **Pilgrim Badges** (`pilgrim-badges`, common relic)
- The roads: Holy roads at a steady beat, paid small and often; or none at all, ever, and a deck that can beat a choir.

### The Ferryman’s Fare (best)

`the-ferrymans-fare` · Legendary · any · given by The Ferryman (water, at gate) · needs water

*One passenger short. He has counted the boat twice.*

Shown as: You were meant to cross and did not. He waits at every water.

Steps:

1. He is the enemy at the gate of every water place. He can be broken and never killed. `reach` family=water; n=1
2. Pay the fare. `choose` between=A follower, left with him / 5 from your greatest Body / Another in your place: kill the boss of a water place within 4 places

- To carry: Every water road now has the same thing barring it, a level higher each time.
- If it fails: There is no date. Avoid water for the rest of your life if you can.
- If abandoned: Not possible.
- Reward: He nods. The Dead do nothing in the first round against you, for the rest of the run: you have paid your way among them.
- The roads: Away from every coast, crossing and marsh, until you are ready to pay. Begun by the Ferryman’s Coin, when it is used.

### The Castellan’s Bounty

`the-castellans-bounty` · Uncommon · any · given by A castellan, for an outlaw you brought down (hold, at service) · needs hold

*He promised fifty. He was very warm about it, at the time.*

Shown as: A debt owed to you, for once. Collecting it is its own work.

Steps:

1. Return to any hold within 6 places. `reach` family=hold; n=1; on=6
2. Collect. He will try to pay less. `choose` between=Take 25 coin and his thanks / Take a post: King’s Man, and no coin / Press the claim: fight his Champion before the court for all 50 and a piece from his armoury

- To carry: Nothing to carry. A debt owed to you weighs nothing, which is why they are so seldom paid.
- If it fails: After 6 places he is dead or replaced, and the new man has never heard of you.
- If abandoned: It lapses.
- Reward: 50 coin; **King’s Man** (`kings-man`, uncommon boon); **Plate of Proof** (`plate-of-proof`, rare gear)
- The roads: A hold within six places. Given only to those who beat an outlaw boss while a hold’s bounty stood on him.

### The Company’s Advance

`the-companys-advance` · Uncommon · any · given by A Free Company’s recruiter (war, at service) · needs war, hold

*Thirty now, thirty when it is done. The second thirty is theoretical.*

Shown as: Mercenary pay in advance, and the fighting that goes with it.

Steps:

1. Wear the Company’s Colours. `carry` thing=companys-colours; places=8
2. Win 3 of the Company’s fights, in war places, within 8 places. `win` what=The extra fight the Colours add in a war place; n=3

- To carry: The Colours, and one more fight in every war place you enter.
- If it fails: After 8 places short of three, you have taken pay and run: the Company’s men bar your next two gates.
- If abandoned: The same as failing. Returning the 30 coin to any war camp buys you out clean.
- Reward: 30 coin; **The Free Lance** (`free-lance`, uncommon follower)
- The roads: War, three times in eight places. Good pay for a deck that likes a long stay, and ruinous for one that is already hurt.

### The Night Mother’s Favour

`the-night-mothers-favour` · Legendary · mid · given by The Night Mother (uncanny, outcast, at unknown)

*She mended you. She did say there would be something.*

Shown as: She has been keeping count of the thread. Now she names the price.

Steps:

1. Within 3 places of her calling, give her one of three things. `choose` between=A follower: she takes them, and they do not look back / The card you have played most this run / Seven nights: 7 Dread, joining your deck one a gate

- To carry: Until you choose, a Dread at every gate that is not counted toward the seven.
- If it fails: Three places with no answer and she comes herself: the Night Mother is the boss of your next place, one level higher, and the Thimble is gone.
- If abandoned: The same as failing.
- Reward: The Thimble goes on mending, and the count starts again from nothing.; **The Night Mother’s Thimble** (`night-mothers-thimble`, rare relic)
- The roads: It does not steer the road. It makes you look at your followers and your best card and decide what you can do without. Begun by her Thimble at five stitches.

## Hunts (8)

For a named enemy. Each hunt finds its quarry a different way: sightings, questions, bait, depth, a weakness to be learned, a race.

### The Black Fletcher

`hunt-the-black-fletcher` · Uncommon · any · given by Foresters who have stopped going out (wild, town, at door) · needs wild

*You never see him. You find where he stood, and one more arrow.*

Shown as: A killer in the woods, found by sightings. Pays in his bow.

The trail (sightings): Every wild place you leave by the way out gives one sighting. At three he is the boss of your next wild place.

Steps:

1. Leave 3 wild places by the way out. `leave` family=wild; n=3
2. Beat the Black Fletcher at the way out of the next. `win` what=The Black Fletcher; n=1

- To carry: He is hunting you too. In every wild place before the last, the enemy at the gate starts with a shot already loosed: you begin 4 Body down.
- If it fails: No date. Lose to him and the sightings begin again from nothing.
- If abandoned: Leave the woods alone for 5 places and the trail is cold.
- Reward: **Marcher’s Longbow** (`marchers-longbow`, uncommon gear); **Quiver of Broadheads** (`quiver-of-broadheads`, uncommon gear); 25 coin
- The roads: Wild, four times. A shield or a pavise turns the hunt from a slow bleed into a walk.

### The Oath-Breaker

`hunt-the-oath-breaker` · Rare · mid · given by A dead lord’s squire (hold, war, at door) · needs hold

*He has served four lords. Each of them is certain he was the last.*

Shown as: A turncoat who must be asked after at every castle. What you do when you find him is the question.

The trail (questions): He is asked after in holds: a deal with the garrison at each. Two holds’ worth of answers and he stands at the gate of the third.

Steps:

1. Ask after him at 2 holds. `find` clue=Where he serves now; at=hold; n=2
2. Meet him at the gate of the next hold. `win` what=The Oath-Breaker; n=1
3. He yields at once and offers 30 coin. Decide. `choose` between=Take the ransom: the hunt has failed / Kill him / Take him alive, on a chain, to the squire’s hold

- To carry: Each asking costs a favour or 6 coin in the deal, and tells the garrison who is asking.
- If it fails: Take the ransom and the squire hears: a Shame, and no hold on this side of the country hires you.
- If abandoned: Nothing but the squire’s opinion.
- Reward: **Sword of the Order** (`sword-of-the-order`, rare gear); **Known Oathkeeper** (`known-oathkeeper`, uncommon boon)
- The roads: Three holds. Taking him alive needs a Prisoner’s Chain and two more places of keeping him, and pays both rewards; killing him pays the first only.

### The Tax Farmer

`hunt-the-tax-farmer` · Uncommon · any · given by A village that has been collected from twice (town, outcast, at door) · needs town

*He bought the right to collect. He means to see a return.*

Shown as: He comes to money. Carry enough of it through the right gates.

The trail (bait): He cannot be found; he finds wealth. Pass 2 town gates with 60 coin or more, or with his Tax Roll, and he is the boss of the second town.

Steps:

1. Arrive at 2 town gates carrying 60 coin or more. `arrive` family=town; with=60 coin or more, or the Tax Roll; n=2
2. Beat the Tax Farmer. `win` what=The Tax Farmer; n=1

- To carry: Sixty coin you may not spend, through two towns full of things to spend it on, and whatever the law of each town levies on a full purse.
- If it fails: Drop below 60 and he loses interest: begin again.
- If abandoned: Spend the money.
- Reward: **The Tax Roll** (`tax-roll`, uncommon relic); 40 coin; **Friend of the Commons** (`friend-of-the-commons`, uncommon boon)
- The roads: Two towns, rich, and past every stall in them. Take the Roll and keep the coin, or give the coin back to the village and be their friend: not both.

### The Jarl and His Hearth-Men

`hunt-the-jarl` · Legendary · mid · given by What is left of a burned village (water, town, at door) · needs water

*He comes with the tide and leaves with the church plate.*

Shown as: A sea-king, met only on the coast and only late. Every raider you beat first is one fewer beside him.

The trail (depth and attrition): He is the boss of any water place at late depth. Before that, each reaver boss you beat in a water place takes one hearth-man from his band, up to 3.

Steps:

1. Beat reaver bosses in water places: each one thins his band. `win` what=A reaver boss in a water place; n=3
2. Reach a water place at late depth and beat the Jarl. `win` what=The Jarl and His Hearth-Men; n=1

- To carry: Nothing in the deck. The cost is the coast: three or four water places, with what water places do to mail and to lungs.
- If it fails: Lose to him and he takes a follower for the oar-bench.
- If abandoned: Stay inland.
- Reward: **Torc of the Ring-Giver** (`torc-of-the-ring-giver`, legendary gear); **Shield of the Hearth-Men** (`shield-of-the-hearth-men`, rare gear)
- The roads: The coast, early and often, so that the last fight is against a smaller band. You may also go late and unprepared, and meet all of them.

### The Flayed Prior

`hunt-the-flayed-prior` · Legendary · mid · given by A novice who got out (holy, town, at unknown) · needs town, under, holy, ruin

*They took his skin and he kept walking. He has been collecting ever since.*

Shown as: He cannot be beaten as he is. Two things must be found first, in two kinds of place.

The trail (a weakness to be learned): He is Fearless and does not break. With his true name (a scribe, in a town) he can be broken. With his skin (a find in a venture under the ground) he starts at half his Body.

Steps:

1. Learn his name from a scribe. `find` clue=The Prior’s name in religion; at=town
2. Find his skin in a crypt or a catacomb. `find` clue=The Prior’s skin; at=under ruin
3. Meet him as boss of a holy place or a ruin. `win` what=The Flayed Prior; n=1

- To carry: The skin is a Dread in your deck while you carry it, and no follower from holy ground will walk beside it.
- If it fails: Meet him with neither and he is what he is: Fearless, whole, and one level higher for your presumption.
- If abandoned: Burn the skin at a shrine: the Dread is lifted and he is nobody’s problem but the next traveller’s.
- Reward: **The Abbot’s Seal Matrix** (`abbots-seal-matrix`, rare relic); **The Bishop’s Crozier** (`bishops-crozier`, rare relic)
- The roads: A town for the name, a place under the ground for the skin, then holy ground or a ruin to find him. You may go with one of the two and take the harder fight.

### The Knife-Man

`hunt-the-knife-man` · Rare · any · given by A merchant he missed (town, at door) · needs town, outcast

*You are looking for him. He has known for a week.*

Shown as: A race: he is hunting you while you hunt him. Whoever finds the other first chooses the ground.

The trail (a race): Two counts to three. Yours rises in a town or an outcast place when you pay an informer 6 coin or keep a thief. His rises at every other gate.

Steps:

1. Gain 3 steps on him before he gains 3 on you. `clock` start=0; rises=An informer paid in a town or outcast place, or a thief among your followers; against=Every gate where yours did not rise; at0=Whoever reaches 3 chooses the ground
2. Beat the Knife-Man. `win` what=The Knife-Man; n=1

- To carry: Six coin a place, and your road bent toward people. If he wins the race he is the enemy at your gate, and you begin that fight 8 Body down with a Bleeding in your deck.
- If it fails: Lose to him and he takes his fee from your purse: half.
- If abandoned: He does not abandon it. Once begun, it ends in a fight.
- Reward: **Regicide’s Dirk** (`regicides-dirk`, rare gear); 30 coin
- The roads: Towns and thieves’ fairs, three times, quickly. Two places in the wild and he is ahead of you.

### The Thing in the Fen

`hunt-the-thing-in-the-fen` · Legendary · mid · given by Fen-folk (water, wild, at door) · needs water, wild

*The fen-folk leave it a goat at midsummer. They have run out of goats.*

Shown as: It will not come to the edge. Go all the way in, more than once.

The trail (going deeper): It comes only to those who stay. In two water or marsh places, take a venture to its last card. In the third such place it is the boss.

Steps:

1. Twice, in a water or wild place, turn a venture’s last card. `use` what=A venture taken to its end; n=2; at=water wild
2. Beat the Thing in the Fen at the next. `win` what=The Thing in the Fen; n=1

- To carry: A venture’s deck taken to the bottom means every hazard in it. A Fen-Water joins your deck each time.
- If it fails: Lose to it and you are let go, on its terms: 2 Fen-Water, for good.
- If abandoned: Keep to dry ground for 4 places.
- Reward: **The Fen-King’s Ring** (`fen-kings-ring`, legendary relic); **Wisp-Jar** (`wisp-jar`, rare gear)
- The roads: Water and marsh, three times, and deep each time. Fire is its weakness: a Firebrand or a Keg of Lamp Oil is worth carrying in for it.

### The Grey Sister

`hunt-the-grey-sister` · Rare · any · given by A plague village (outcast, at door) · needs outcast, holy

*She goes where the dying are. To find her, be one of them.*

Shown as: She is always on the road you did not take. She comes only to the hurt.

The trail (she comes to you): At every set of roads one is marked with her sign. Arrive there whole and she has moved on. Arrive with 2 or more Wounds in your deck and she is the boss.

Steps:

1. Come to a marked place with 2 or more Wounds in your deck. `arrive` family=any; with=2 or more Wounds in the deck, at a place under her sign
2. Beat the Grey Sister, and choose. `choose` between=Kill her: the village’s price / Break her and let her work: every Wound in your deck is lifted, and the village curses you

- To carry: Two Wounds kept on purpose, past every leech, into a boss fight.
- If it fails: Lose to her and she tends you: you wake at the next gate with a Pox.
- If abandoned: Get mended. She will not come to the well.
- Reward: **Plague Censer** (`plague-censer`, uncommon gear); **Unction** (`unction`, rare boon); 20 coin
- The roads: Her sign, hurt. A road toward a leech is a road away from her.

## Pilgrimages and errands (10)

Something carried, or somewhere reached, that needs certain kinds of place in a certain order.

### Three Waters

`three-waters` · Common · any · given by A shrine-keeper (holy, at service) · needs water, holy

*River, sea, and marsh, in one flask. The saint was particular.*

Shown as: Fetch water from three kinds of shore and pour it out on holy ground.

Steps:

1. Fill the flask at 3 water places. `reach` family=water; n=3
2. Pour it at a holy place. `deliver` thing=The flask of three waters; to=holy

- To carry: The flask rides with your goods and may not be drunk. Lose a fight and it is spilled: begin again.
- If it fails: Spilled on any defeat or yield.
- If abandoned: Drink it: heal 6. That is all it was to you.
- Reward: **Born in a Caul** (`born-in-a-caul`, uncommon boon); One burden of your choice is lifted.
- The roads: Water, three times, then holy ground. Every yield you might have taken on the way becomes expensive.

### Carry the Light

`carry-the-light` · Uncommon · any · given by A sacristan (holy, at door) · needs holy

*Lit at the mother house a hundred years ago. Do not be the one.*

Shown as: A flame, carried in your off hand, across four places.

Steps:

1. Carry the lamp in your off hand for 4 places. `carry` thing=The lamp; places=4; slot=off
2. It gutters whenever a round costs you 7 Body or more. Three gutters and it is out. `never` what=Three rounds of 7 or more Body lost
3. Set it on the altar of a holy place at least 4 places on. `deliver` thing=The lamp; to=holy; on=4

- To carry: Your off-hand slot is the lamp: no shield, for four places, on an errand that punishes being hit. It is a light that lasts.
- If it fails: It goes out: a Guilt, and the mother house is told.
- If abandoned: Put it down: the same as letting it go out.
- Reward: **Bell-Blessed** (`bell-blessed`, uncommon boon); **Saint’s-Day Child** (`saints-day-child`, uncommon boon)
- The roads: Four gentle places and a shrine at the end: away from war and from anything that hits in big single blows.

### The Salt Run

`the-salt-run` · Common · any · given by A salt-boiler (water, at service) · needs water, wild, under, outcast

*Worth nothing on the beach. Worth a pig, forty miles inland.*

Shown as: Buy cheap on the coast and sell dear inland. The longer the carry, the better the price.

Steps:

1. Buy a sack of salt at a water place for 10 coin. `pay` what=coin; n=10; to=A salt-boiler
2. Sell it in a wild, outcast or under place: 25 coin, and 5 more for each place carried, up to 45. `deliver` thing=A sack of salt; to=wild outcast under
3. Make three runs. `count` of=Salt runs completed; n=3

- To carry: The sack is heavy. While you carry it, the enemy at every gate has heard there is salt on the road: one level higher.
- If it fails: Yield with it and it is gone.
- If abandoned: Eat a great deal of salt.
- Reward: 35 coin; **Share in a Ship** (`share-in-a-ship`, rare relic)
- The roads: Coast, inland, coast, inland: a loop where most roads are a line. Sell at the first chance for little, or hold on for the full price.

### The Stations of the Hanged

`stations-of-the-hanged` · Rare · any · given by A hedge-priest (holy, outcast, war, at door) · needs war, town, hold

*Three trees. Cut them down and put them under. Nobody else is going to.*

Shown as: Three gallows in three kinds of place, and three faces you will not forget.

Steps:

1. Cut down a hanged man at a war place, a town, and a hold. `use` what=The gallows, where a place has one; n=3; at=war town hold
2. Bury all three at a holy place or a ruin. `deliver` thing=Three hanged men; to=holy ruin

- To carry: Each face is a Dread in your deck until they are buried. In a hold, cutting a man down is against somebody’s law.
- If it fails: No date. Three Dread until it is done.
- If abandoned: Leave them at the roadside: the Dread stays, for good.
- Reward: Every Dread is lifted, and the Hanged Men never bar your way again.; **Grave-Scot** (`grave-scot`, common relic); **Vow to Bury the Dead** (`vow-to-bury-the-dead`, uncommon boon)
- The roads: A battlefield, a town and a castle, each with its gallows, then a churchyard. A Sexton halves the work.

### The Leper’s Letter

`the-lepers-letter` · Uncommon · any · given by A leper who was somebody (outcast, at door) · needs hold

*From the lazar house, to my lord his brother. Handled, please note, with tongs.*

Shown as: A letter nobody wants to touch, for a lord who may not want it read.

Steps:

1. Carry the letter to a hold. `deliver` thing=The leper’s letter; to=hold
2. Hand it over sealed. Or, if you can read, do not. `choose` between=Deliver it sealed / Read it first, and name your price

- To carry: While you carry it, you pass for a leper: nobody searches you, and nobody in a town will sell to you at the ordinary price.
- If it fails: Lose it and the leper never knows. You do.
- If abandoned: A Guilt.
- Reward: 30 coin; **King’s Man** (`kings-man`, uncommon boon)
- The roads: A hold, by any road. Read it and the price is 50 coin, no reputation, and that lord’s men a level higher for the rest of the run.

### Beat the Bounds

`beat-the-bounds` · Uncommon · any · given by A reeve (town, at door) · needs wild, water, ruin, town

*Walk the parish edge with the stone, so the parish knows where it stops.*

Shown as: Carry a village’s boundary stone round three kinds of country and bring it home.

Steps:

1. Carry the Boundary Stone through a wild place, a water place, and a ruin, in any order. `reach` family=wild water ruin; n=3; distinct=true
2. Bring it back to a town. `deliver` thing=boundary-stone; to=town

- To carry: The Boundary Stone is heavy. It also does what it does: the old law walks one fight into each new place.
- If it fails: Lose the stone and the village loses a field to its neighbour.
- If abandoned: Keep the stone: it is a good relic, and you are no longer welcome there.
- Reward: 20 coin; **Friend of the Commons** (`friend-of-the-commons`, uncommon boon); Or keep the Boundary Stone, with their blessing, and take no coin.
- The roads: Three named families and home again: four places chosen for you, with a law in your pack that you may come to like.

### A Bell for the Saint

`a-bell-for-the-saint` · Uncommon · any · given by The last three parishioners (ruin, town, at door) · needs holy

*The tower fell. The bell did not break. Somebody thinks that means something.*

Shown as: Haul a bell to a shrine that has none. It is useful on the way, and loud.

Steps:

1. Carry the Parish Bell at least 3 places. `carry` thing=parish-bell; places=3
2. Hang it at a holy place. `deliver` thing=parish-bell; to=holy; on=3

- To carry: The Parish Bell is heavy, and you may ring it as its owner would.
- If it fails: Lose it on a yield.
- If abandoned: Keep it: a Guilt, and a useful bell.
- Reward: **Shriven** (`shriven`, common boon); 25 coin; **Grace at Table** (`grace-at-table`, common boon)
- The roads: Three places with a hundredweight of bronze, then holy ground. Ruins and the uncanny on the way are where the bell earns its keep.

### Physic for the Plague Village (best)

`physic-for-the-plague-village` · Uncommon · any · given by A boy sent out through the cordon (outcast, town, wild, at unknown) · needs town, outcast

*They do not ask for a cure. They ask for it to hurt less.*

Shown as: Medicine, a village, and a count of the living that falls every place you take.

Steps:

1. Get physic: 15 coin from a leech in a town, or for nothing from a Herb-Wife who walks with you. `pay` what=coin; n=15; to=A leech
2. Bring it to an outcast place before the count runs out. `clock` start=9; falls=2 for every gate you pass; stalls=Nothing; at0=There is nobody left to give it to
3. Hand it over. `deliver` thing=Physic; to=outcast

- To carry: The count, where you can see it: nine living, two fewer at each gate.
- If it fails: At nothing, a Guilt, and the physic is yours.
- If abandoned: A rich house in any town gives 40 coin for it. Two Guilts.
- Reward: 3 coin for each of the living, and for 5 or more: the Plague Doctor joins you.; **The Plague Doctor** (`plague-doctor`, uncommon follower); **Friend of the Commons** (`friend-of-the-commons`, uncommon boon)
- The roads: A town and then an outcast place, in four gates at most. Every other road is somebody’s grandmother.

### Bones Home

`bones-home` · Rare · early · given by Your father, some time ago (town, outcast, war, at start) · needs ruin, holy

*He wanted to lie with his people. His people are a long way off.*

Shown as: A coffin, a long road, and men who dig things up for a living.

Steps:

1. Carry Father’s Coffin at least 5 places. `carry` thing=fathers-coffin; places=5
2. Reach a ruin or a holy place at mid depth or later. `reach` family=ruin holy; n=1; late=mid
3. Bury him: dig it yourself, or pay a sexton 6 coin. `use` what=The key “dig”, or 6 coin; at=ruin holy

- To carry: Father’s Coffin is heavy, and no follower will carry it. The Resurrection Men bar a road at every fourth gate.
- If it fails: Lose a fight to the Resurrection Men and he is gone: two Guilts, for good.
- If abandoned: Bury him anywhere: one Guilt, and he does not rest.
- Reward: Your Nerve holds 1 more for the rest of the run, and every Guilt is lifted.; **Grace at Table** (`grace-at-table`, common boon)
- The roads: Slow and heavy toward the far ruins. It can be taken at the start in place of nothing: a quest to carry beside an ambition.

### A Stone for Every Cairn

`a-stone-for-every-cairn` · Uncommon · any · given by Nobody. The first cairn (wild, ruin, at unknown) · needs wild, ruin

*Add one and walk on. That is the whole of the rite.*

Shown as: Five cairns, five stones. Each one costs you something you could have had.

Steps:

1. In 5 wild places or ruins, give up one place to go: lay a stone and take nothing. `refuse` what=A whole place-to-go step, in a wild place or a ruin; n=5

- To carry: Nothing is carried. The cost is five steps with nothing taken from them.
- If it fails: Cannot be failed.
- If abandoned: Stop adding stones.
- Reward: **Vagabond’s Boots** (`vagabonds-boots`, uncommon gear); **Blessed of the Road** (`blessed-of-the-road`, common boon)
- The roads: Wild places and ruins, five of them, each one a door poorer. A first taste of what the stones on the heath will ask for.

## Vendettas (5)

Quests that hunt the player. Each has a trigger, a trail that shortens, a thing that happens when it runs out, and ways to end it.

### The Thief-Taker

`the-thief-taker` · Uncommon · any · given by The law, once you have given it cause (town, hold, at gate)

*He is paid by the head. He has priced yours.*

Shown as: The law’s own hunter. Quick in towns, lost in the woods.

The trail (a trail): 
- Begins: A brand, a theft from a stall, a broken law of a town or a hold, the Relic-Thief’s Sack, the Regent’s Signet.
- Shortens: 1 at every gate; 2 at the gate of a town or a hold.
- Stalls: Wild, outcast and under places: the trail does not shorten there.
- At nothing: He bars your next gate in place of whoever would have, one level above the place. Then the trail starts again at 3.
- Ends: Beat him twice. Or sign an Unsigned Pardon. Sanctuary sets the trail back to its start; a bought name sets it back by 2.
- Length: 4

Steps:

1. The trail runs out. `clock` start=4; falls=Gates; twice as fast in towns and holds; stalls=Wild, outcast, under; at0=He bars the gate
2. Beat him twice to end it. `win` what=The Thief-Taker; n=2

- To carry: The count, shown beside the roads. Lose to him and you wake in Irons at a hold, with half your purse gone.
- If it fails: There is no failing. There is being caught.
- If abandoned: He does not abandon it.
- Reward: **Thief-Taker’s Book** (`thief-takers-book`, uncommon relic); **Gaoler’s Keys** (`gaolers-keys`, uncommon gear)
- The roads: Away from walls. A hunted character lives in the woods and the thieves’ fairs, and comes to town only when the count is long.

### The Brothers

`the-brothers` · Uncommon · any · given by The kin of the dead (town, outcast, wild, at gate)

*Three of them. The eldest does the talking. There is not much talking.*

Shown as: Kin of somebody you killed. They come one at a time, and each is worse.

The trail (a trail): 
- Begins: A wergild left unpaid, a blood-oath broken, a yielded man killed in front of his own.
- Shortens: 1 at every gate.
- Stalls: They will not follow into holds or holy places.
- At nothing: One brother stands as one more fight in your next town, outcast or wild place. Then the trail starts again at 3, and the next brother is a level higher.
- Ends: Kill all three. Or pay the wergild, which rises by half for each brother dead. Or let a speaker make the peace: a deal, with your Guilt on their side of the scale.
- Length: 3

Steps:

1. The trail runs out, three times. `clock` start=3; falls=Gates; stalls=Hold, holy; at0=A brother, as an added fight
2. Kill three brothers, or settle. `choose` between=Kill all three / Pay the wergild / Make peace in a deal

- To carry: An added fight every few places. Each brother you kill puts a Guilt in your deck: he had cause.
- If it fails: Lose to one and he takes a hand’s worth: the scar Lost Fingers.
- If abandoned: They do not abandon it.
- Reward: Peace. If you paid or made peace: the Guilts are lifted.; **Merciful** (`merciful`, uncommon boon)
- The roads: Into castles and churches to rest, and out of them only with a plan. Paying early is cheap; pride is 20 coin a brother.

### The Witchfinder

`the-witchfinder` · Rare · any · given by The church, once you are spoken of (uncanny, outcast, holy, at gate)

*He has never yet failed to find one. He takes that as proof.*

Shown as: He follows the old trade. He would rather have a name than a fight.

The trail (a trail): 
- Begins: Being Witch-Named, keeping a witch among your followers, or a third service bought from a hedge-witch.
- Shortens: 1 at every gate; 2 more whenever you use a witch’s service.
- Stalls: Nothing stalls him. A Bishop’s Crozier turns him away for good.
- At nothing: He is the boss of your next town or holy place, and before the fight he puts the Question.
- Ends: Beat him. Or give him a name: a Herb-Wife, a Bog Witch or a Candle-Bearer who walks with you is handed over, and he goes.
- Length: 5

Steps:

1. The trail runs out. `clock` start=5; falls=Gates; faster with every witch’s service; stalls=Nothing; at0=He is the boss, and puts the Question
2. Answer the Question. `choose` between=Give him a follower who knows the old trade / Fight

- To carry: The count. Every hedge-witch’s service now has a second price.
- If it fails: Lose to him: you are Branded, and take the scar Burned Hand.
- If abandoned: He does not abandon it.
- Reward: **The Witchfinder’s List** (`witchfinders-list`, uncommon relic); If you gave a name: two Guilts, and the trail never starts again.
- The roads: Away from towns and cathedral closes when the count is short. The witches you need are the reason he is coming.

### What Came Out of the Barrow (best)

`what-came-out-of-the-barrow` · Rare · any · given by Whoever was under the mound (ruin, under, at unknown)

*You took something. It has got up to ask for it.*

Shown as: It follows by night. Every time you sleep, it is nearer.

The trail (a trail that counts rests): 
- Begins: Grave goods taken from a barrow, a crown dug up, the Grave-Scot spent.
- Shortens: 1 every time you rest. Gates do not matter to it.
- Stalls: Not resting.
- At nothing: At your next rest it is there in place of the rest: a Barrow-Wight, or the Barrow-King for a crown. Killed, it lies still for 4 rests and rises a level higher.
- Ends: Give back what you took, at any ruin. Or have it buried properly: a sexton, the Grave-Scot, and a vigil at a shrine.
- Length: 3

Steps:

1. The trail runs out: it counts your rests. `clock` start=3; falls=Each rest; stalls=Not resting; at0=It comes in place of the rest
2. End it. `choose` between=Give back what you took / Bury it properly / Kill it every time it rises

- To carry: Every rest is a step toward a fight with something that does not break, at the moment you most wanted to sleep.
- If it fails: Lose to it and it takes back what was taken, and a Grave-Rot is left in your deck.
- If abandoned: It does not abandon it.
- Reward: Sleep. And if it was buried properly: every Dread is lifted.
- The roads: It does not care where you go. It changes how often you rest, which changes everything else: a character who cannot sleep needs leeches and salve, and coin for both.

### The Creditor’s Men

`the-creditors-men` · Common · any · given by The Creditor (town, at gate)

*They are very polite. They have brought a cart.*

Shown as: What comes when the debts are let stand. They take goods, not blood.

The trail (a trail): 
- Begins: Four Debts in your deck, or a loan left unpaid for 9 places.
- Shortens: 1 at every gate; 2 at a town gate.
- Stalls: Paying any Debt stalls it for one place.
- At nothing: The Bailiff’s Men bar your next gate. Lose, and they take your costliest gear, a piece for each Debt, and those Debts are cleared. Win, and the costs are added: one more Debt, and next time the Creditor comes himself, as a boss.
- Ends: Settle every Debt. Or beat the Creditor and take his ledger. Or take the Tallyman’s Mark, when it is offered, and never be free of debt again.
- Length: 3

Steps:

1. The trail runs out. `clock` start=3; falls=Gates; faster in towns; stalls=A Debt paid; at0=The Bailiff’s Men bar the gate
2. End it. `choose` between=Settle every Debt / Beat the Creditor / Take the Tallyman’s Mark

- To carry: The count, and the Debts that began it.
- If it fails: Losing is one of the ways it ends: lighter of gear, and clear.
- If abandoned: It ends when the books balance.
- Reward: **Counting-House Ledger** (`counting-house-ledger`, uncommon relic); **The Tallyman’s Mark** (`the-tallymans-mark`, legendary boon)
- The roads: Toward a town with coin to settle, or away from towns until you have it. Losing on purpose, in your worst gear, is a plan.

## Mythic quests (4)

Four. Each is the only way to one mythic reward, and each asks for a way of playing before it gives the thing that rewards it.

### The Wedding Road (best)

`the-wedding-road` · Mythic · mid · given by A ring in a barrow (ruin, uncanny, under, at unknown) · needs town, holy, hold, ruin

*A ring on a finger-bone. You put it on to see if it fitted.*

Shown as: A dead woman’s betrothal, and three gifts she is owed. She does not share.

Steps:

1. Wear the Bride’s Ring: it takes your charm slot and will not come off. `carry` thing=The Bride’s Ring; slot=charm
2. Bring three gifts from the living: one bought in a town for 20 coin or more, one blessed at a holy place, one taken from the boss of a hold. `find` clue=A wedding gift; at=town holy hold; n=3
3. Refuse every follower who offers, and part with those you have before the third gift. `refuse` what=Any follower; n=all
4. Come to a ruin at late depth. The guests are the Ashen Host: stand 6 rounds among them without striking one. `survive` rounds=6; with=No attack card played

- To carry: Your charm slot is the ring. She walks behind you: a Dread joins your deck at every gate. Each gift is heavy with what it means: one of your carrying count each.
- If it fails: Strike a guest and the wedding is a fight: the Ashen Host, whole, and the ring burns off. She is gone.
- If abandoned: A hedge-witch cuts the ring off for 20 coin. The Jilted is the boss of your next ruin or place under the ground, and she plays the Grave-Bride’s own cards.
- Reward: **The Grave-Bride** (`the-grave-bride`, mythic follower)
- The roads: A town, a shrine and a castle, alone, with a Dread at each gate; then the far ruins. Everything that needs a follower is closed for the length of it.
- Note: The quest teaches the reward: by the end the character already walks alone with a deck full of Dread, which is what the Grave-Bride asks for good.

### The Justiciar’s Circuit

`the-justiciars-circuit` · Mythic · mid · given by A justiciar’s clerk, with the commission and no judge (town, hold, at door) · needs town, hold, outcast

*He rode the circuit forty years and never struck first. Somebody must finish it.*

Shown as: Ride a dead judge’s round: three places, taken exactly as their law lays down, and never the first blow.

Steps:

1. Leave a town, a hold and an outcast place by the way out, having neither broken their law nor used what it grants. `law` n=3; kept=true; used=false; families=town hold outcast
2. In each, hear the case: one of the three doors is the case, and you must take it. `use` what=The case, in place of a free choice of door; n=3
3. On the circuit, play no attack in any fight until the enemy has attacked. `never` what=The first blow
4. At a hold at late depth, stand before the court against the Lord’s Champion, and play no Foul card. `win` what=The Lord’s Champion; n=1; with=Before the court: no Foul card

- To carry: The Commission is a card in your deck: a dead card, and while it is in your hand you can play no Foul card at all. Three places where the law’s grant is refused and one door in each is chosen for you.
- If it fails: Break a law, use its favour, or strike first: the circuit is void. The Commission becomes a Broken Oath.
- If abandoned: The same as failing. The clerk finds somebody else, eventually.
- Reward: **Even-Hand** (`even-hand`, mythic gear)
- The roads: Three named families and then a late hold, each entered knowing you will take the law exactly as written. A law seen at the roads matters more than the enemy.
- Note: Never striking first is how Even-Hand plays. The quest is a trial of the sword before the sword is given.

### The Patience of Stones (best)

`the-patience-of-stones` · Mythic · any · given by The stones on the heath (uncanny, at unknown) · needs uncanny

*Nothing happens. That is the offer.*

Shown as: Stand among the stones and learn to wait. Everything it asks for is something left undone.

Steps:

1. At three-door steps in 3 different places, take no door. `refuse` what=All three doors; n=3
2. In 3 fights, let a whole round pass having played no card. `refuse` what=A round of a fight: play nothing; n=3
3. Three times, pass by a service that would lift a burden you carry. `refuse` what=A burden lifted; n=3
4. Return to an uncanny place. Against its boss, play no attack for the first 5 rounds. `survive` rounds=5; with=No attack card played

- To carry: Nothing is added to your deck. The price is paid as you go: three doors, three rounds, three mendings, and five rounds of a boss fight.
- If it fails: Cannot be failed. A step undone is only not yet done.
- If abandoned: Walk away. The stones do not mind. That is rather the point of them.
- Reward: **The Patience of Stones** (`the-patience-of-stones`, mythic boon)
- The roads: No family is asked for but the uncanny, twice. It bends every choice a little: which door to give up, which fight can spare a round, which burden to keep.
- Note: A quest made only of refusals: the opposite of every other quest in the list, and the cheapest to begin.

### The Last Assize

`the-last-assize` · Mythic · late · given by An empty court in a dead city (ruin, town, at unknown) · needs ruin, hold, outcast, under

*The court has not sat in a hundred years. The bench is still warm.*

Shown as: Gather the law of the realm, piece by piece, and bring it before a court that no longer exists.

Steps:

1. Leave 7 places by the way out, each under a different law. `law` n=7; distinct=true
2. Bring three witnesses: a lawman broken and let live, an outlaw boss spared, and one of the Dead laid to rest. `win` what=One who Serves a lord (break), an outcast boss (break), one of the Dead (slay); n=3
3. Carry the unsealed Charter for 3 places. `carry` thing=The unsealed Charter; places=3
4. At a ruin at late depth the court sits. Fight the Last Lord under any one law you have lived under: you choose which. `win` what=The Last Lord; n=1; with=A law of your choosing

- To carry: It needs somebody who can read. The unsealed Charter is heavy, and wanted: while you carry it the Thief-Taker’s trail shortens twice as fast.
- If it fails: Lose before the court: the Charter burns, and you are Wolf’s-Head.
- If abandoned: A fence gives 40 coin for it blank. You are Forsworn.
- Reward: **The Black Charter** (`the-black-charter`, mythic relic)
- The roads: Seven different laws means seven different kinds of place: never the same law twice. Then three places hunted, and the far ruins.
- Note: The last fight is fought under a law the player picks, which is the Black Charter’s whole power, used once before it is owned.

